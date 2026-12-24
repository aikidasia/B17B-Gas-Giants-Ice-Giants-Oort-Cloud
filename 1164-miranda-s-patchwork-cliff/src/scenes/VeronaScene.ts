import Phaser from 'phaser';
import {
  CLIFF_HEIGHT_KM,
  MIRANDA_GRAVITY_MS2,
  MISSIONS,
  TIME_SCALE,
} from '../data/missions';
import type {
  EvidenceNodeDef,
  GameScreen,
  GameStateSnapshot,
  MissionConfig,
  RunTelemetry,
} from '../types';
import type { SurveyAudio } from '../systems/audio';

const RIM_Y = 240;
const PX_PER_KM = 200; // 20 km = 4000 px
const PX_PER_METER = PX_PER_KM / 1000; // 0.2 px/m
const FLOOR_Y = RIM_Y + CLIFF_HEIGHT_KM * PX_PER_KM; // 4240
const CLIFF_EDGE_X = 215;
const CORRIDOR_MIN_X = 248;
const CORRIDOR_MAX_X = 760;

interface ActiveBeacon {
  def: EvidenceNodeDef;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
  scanned: boolean;
  worldX: number;
  worldY: number;
}

interface ActiveShrapnel {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  radius: number;
}

interface PingWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface CryoVent {
  y: number;
  width: number;
  pushVx: number;
  phase: number;
}

export interface SceneCallbacks {
  onScreenChange: (screen: GameScreen) => void;
  onTelemetryUpdate: (snap: {
    missionId: number;
    depthKm: number;
    simDropSeconds: number;
    velocityMs: number;
    beaconsScanned: number;
    beaconsTotal: number;
    shields: number;
  }) => void;
  onTriggerConcept: (conceptId: string) => void;
  onToast: (msg: string) => void;
  onRunFinished: (telemetry: RunTelemetry) => void;
  onAimChanged: (angleDeg: number, powerMs: number) => void;
}

export class VeronaScene extends Phaser.Scene {
  private audio!: SurveyAudio;
  private cb!: SceneCallbacks;

  private screen: GameScreen = 'title';
  private paused = false;
  private currentMission: MissionConfig = MISSIONS[0];

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private cliffGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private trailGfx!: Phaser.GameObjects.Graphics;
  private aimGfx!: Phaser.GameObjects.Graphics;
  private geologist!: Phaser.GameObjects.Image;
  private probe!: Phaser.GameObjects.Image;
  private altFloatingText!: Phaser.GameObjects.Text;
  private depthLabels: Phaser.GameObjects.Text[] = [];

  // Entities
  private beacons: ActiveBeacon[] = [];
  private shrapnel: ActiveShrapnel[] = [];
  private pingWaves: PingWave[] = [];
  private cryoVents: CryoVent[] = [];
  private trailPoints: Array<{ x: number; y: number; speed: number }> = [];
  private dustParticles: Array<{ x: number; y: number; vy: number; size: number; alpha: number }> = [];

  // Aiming & Physics state
  private launchAngleDeg = -10;
  private launchPowerMs = 32;
  private isDraggingAim = false;
  private probeX = CLIFF_EDGE_X + 26;
  private probeY = RIM_Y - 26;
  private vxMs = 0;
  private vyMs = 0;
  private simDropSeconds = 0;
  private maxDepthKm = 0;
  private peakVelocityMs = 0;
  private shields = 3;
  private shrapnelHits = 0;
  private invulnTimer = 0;
  private shrapnelSpawnTimer = 0;
  private pingCooldown = 0;
  private titleTime = 0;
  private score = 0;

  // Input state
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };
  private touchSteerLeft = false;
  private touchSteerRight = false;
  private activePointerSteerX: number | null = null;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  // Concept milestone flags per run
  private triggeredDepthConcept = false;
  private triggeredChevronConcept = false;

  constructor() {
    super({ key: 'VeronaScene' });
  }

  public bindExternal(audio: SurveyAudio, callbacks: SceneCallbacks): void {
    this.audio = audio;
    this.cb = callbacks;
  }

  public preload(): void {
    this.load.image('miranda_sky', 'assets/backgrounds/miranda_sky.png');
    this.load.image('geologist', 'assets/sprites/geologist.png');
    this.load.image('probe', 'assets/sprites/probe.png');
    this.load.image('ice_shrapnel', 'assets/sprites/ice_shrapnel.png');
    this.load.image('evidence_beacon', 'assets/sprites/evidence_beacon.png');
  }

  public create(): void {
    this.resetRuntimeState();

    // Background fixed to camera
    this.bgImage = this.add.image(0, 0, 'miranda_sky').setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(0);

    // World camera bounds (allow slight negative top margin for portrait phone HUD clearance)
    this.cameras.main.setBounds(0, -160, 1200, FLOOR_Y + 420);

    // Graphics layers
    this.cliffGfx = this.add.graphics().setDepth(2);
    this.drawVeronaRupesCliff();

    // Geologist & launch pad on the 0.0 km cliff rim
    this.geologist = this.add
      .image(CLIFF_EDGE_X - 68, RIM_Y + 2, 'geologist')
      .setOrigin(0.5, 1)
      .setScale(0.42)
      .setDepth(5);

    this.aimGfx = this.add.graphics().setDepth(6);
    this.trailGfx = this.add.graphics().setDepth(7);
    this.fxGfx = this.add.graphics().setDepth(9);

    // Survey probe
    this.probe = this.add
      .image(this.probeX, this.probeY, 'probe')
      .setOrigin(0.5, 0.5)
      .setScale(0.24)
      .setDepth(8);

    this.altFloatingText = this.add
      .text(this.probeX + 42, this.probeY - 12, '0.0 km', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#7ee8fa',
        stroke: '#071321',
        strokeThickness: 4,
      })
      .setDepth(10);

    // Ambient ice dust particles in screen space
    this.dustParticles = [];
    for (let i = 0; i < 36; i++) {
      this.dustParticles.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        vy: 12 + Math.random() * 24,
        size: 1.5 + Math.random() * 2,
        alpha: 0.2 + Math.random() * 0.45,
      });
    }

    // Keyboard bindings
    if (this.input.keyboard) {
      this.keys = {
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };
    }

    // Pointer interaction for slingshot aiming or direct steering
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.paused) return;
      if (this.screen === 'aiming') {
        this.isDraggingAim = true;
        this.updateAimFromPointer(pointer);
      } else if (this.screen === 'falling') {
        this.activePointerSteerX = pointer.worldX;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.paused) return;
      if (this.screen === 'aiming' && this.isDraggingAim && pointer.isDown) {
        this.updateAimFromPointer(pointer);
      } else if (this.screen === 'falling' && pointer.isDown) {
        this.activePointerSteerX = pointer.worldX;
      }
    });

    this.input.on('pointerup', () => {
      this.isDraggingAim = false;
      this.activePointerSteerX = null;
    });

    // Responsive layout
    this.layoutViewport(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Start in title showcase view
    this.setScreen('title');
    this.positionCameraForRim();
  }

  private resetRuntimeState(): void {
    this.beacons = [];
    this.shrapnel = [];
    this.pingWaves = [];
    this.cryoVents = [];
    this.trailPoints = [];
    this.depthLabels = [];
    this.isDraggingAim = false;
    this.touchSteerLeft = false;
    this.touchSteerRight = false;
    this.activePointerSteerX = null;
    this.paused = false;
    this.invulnTimer = 0;
    this.pingCooldown = 0;
  }

  private layoutViewport(width: number, height: number): void {
    if (!this.bgImage || !this.cameras?.main) return;
    const scaleX = width / this.bgImage.width;
    const scaleY = height / this.bgImage.height;
    const coverScale = Math.max(scaleX, scaleY) * 1.04;
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);

    // Adjust zoom gracefully on portrait phones so the cliff & corridor both remain clearly visible
    const isNarrow = width < 560;
    const zoom = isNarrow ? Math.max(0.62, width / 640) : Math.min(1.08, Math.max(0.82, width / 1120));
    this.cameras.main.setZoom(zoom);
  }

  private drawVeronaRupesCliff(): void {
    const g = this.cliffGfx;
    g.clear();
    for (const lbl of this.depthLabels) lbl.destroy();
    this.depthLabels = [];

    // 1. Main deep slate-blue cliff silhouette along the left wall
    g.fillStyle(0x0d1e33, 1);
    g.beginPath();
    g.moveTo(0, RIM_Y);
    g.lineTo(CLIFF_EDGE_X, RIM_Y);

    // Jagged dramatic vertical face from RIM_Y to FLOOR_Y
    const edgePoints: Array<{ x: number; y: number }> = [{ x: CLIFF_EDGE_X, y: RIM_Y }];
    const segments = 52;
    for (let i = 1; i <= segments; i++) {
      const t = i / segments;
      const y = RIM_Y + t * (FLOOR_Y - RIM_Y);
      const zig = Math.sin(i * 1.9) * 18 + Math.cos(i * 0.7) * 10;
      const x = CLIFF_EDGE_X - 10 + zig - (t > 0.9 ? (t - 0.9) * 60 : 0);
      edgePoints.push({ x, y });
      g.lineTo(x, y);
    }
    g.lineTo(0, FLOOR_Y + 260);
    g.closePath();
    g.fillPath();

    // 2. Geometric icy-teal & pale-cyan CHEVRON geological strata bands embedded in the cliff
    const strataColors = [0x14334d, 0x1b4968, 0x102840, 0x225d82];
    for (let band = 0; band < 28; band++) {
      const yTop = RIM_Y + 60 + band * 142;
      const col = strataColors[band % strataColors.length];
      g.fillStyle(col, 0.85);
      g.beginPath();
      g.moveTo(0, yTop);
      g.lineTo(95, yTop + 46); // chevron V apex
      g.lineTo(CLIFF_EDGE_X - 18, yTop - 6);
      g.lineTo(CLIFF_EDGE_X - 18, yTop + 52);
      g.lineTo(95, yTop + 104);
      g.lineTo(0, yTop + 58);
      g.closePath();
      g.fillPath();

      // Crisp pale cyan fault highlight line along every second chevron
      if (band % 2 === 0) {
        g.lineStyle(2, 0x7ee8fa, 0.32);
        g.beginPath();
        g.moveTo(0, yTop + 2);
        g.lineTo(95, yTop + 48);
        g.lineTo(CLIFF_EDGE_X - 20, yTop - 4);
        g.strokePath();
      }
    }

    // 3. Rim top ice shelf & bright cyan edge highlight
    g.lineStyle(4, 0x7ee8fa, 0.85);
    g.beginPath();
    g.moveTo(0, RIM_Y);
    for (const pt of edgePoints) {
      g.lineTo(pt.x, pt.y);
    }
    g.strokePath();

    // 4. Launch tripod station on cliff rim
    g.lineStyle(3, 0x9ec5df, 1);
    g.strokeLineShape(new Phaser.Geom.Line(CLIFF_EDGE_X - 30, RIM_Y, CLIFF_EDGE_X - 14, RIM_Y - 26));
    g.strokeLineShape(new Phaser.Geom.Line(CLIFF_EDGE_X - 2, RIM_Y, CLIFF_EDGE_X - 14, RIM_Y - 26));
    g.fillStyle(0x38bdf8, 1);
    g.fillCircle(CLIFF_EDGE_X - 14, RIM_Y - 28, 5);

    // 5. Distant background cliff silhouettes on the far right (depth parallax feel)
    g.fillStyle(0x0c1b2e, 0.55);
    g.beginPath();
    g.moveTo(920, FLOOR_Y + 260);
    g.lineTo(920, RIM_Y + 480);
    g.lineTo(1010, RIM_Y + 340);
    g.lineTo(1110, RIM_Y + 520);
    g.lineTo(1200, RIM_Y + 280);
    g.lineTo(1200, FLOOR_Y + 260);
    g.closePath();
    g.fillPath();

    // 6. Canyon Floor at 20.0 km
    g.fillStyle(0x112740, 1);
    g.fillRect(0, FLOOR_Y, 1200, 260);
    // Chevron ice floor facets
    g.fillStyle(0x1c4566, 0.9);
    for (let fx = 160; fx < 1060; fx += 140) {
      g.fillTriangle(fx, FLOOR_Y, fx + 70, FLOOR_Y + 38, fx + 140, FLOOR_Y);
    }
    g.lineStyle(4, 0x34d399, 0.95);
    g.strokeLineShape(new Phaser.Geom.Line(CLIFF_EDGE_X - 20, FLOOR_Y, 920, FLOOR_Y));

    // Landing target beacon strip on the 20-km floor
    g.fillStyle(0x34d399, 0.16);
    g.fillRect(240, FLOOR_Y - 14, 540, 14);

    // 7. Depth ruler markings every 2.0 km
    for (let km = 0; km <= 20; km += 2) {
      const y = RIM_Y + km * PX_PER_KM;
      g.lineStyle(2, 0x7ee8fa, km === 20 ? 0.95 : 0.45);
      g.strokeLineShape(new Phaser.Geom.Line(CLIFF_EDGE_X - 38, y, CLIFF_EDGE_X - 8, y));
      const txt = this.add
        .text(
          CLIFF_EDGE_X - 46,
          km === 0 ? y + 18 : y,
          km === 0 ? '0.0 km RIM' : km === 20 ? '20.0 km FLOOR' : `${km}.0 km`,
          {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: km === 0 || km === 20 ? '13px' : '12px',
            fontStyle: 'bold',
            color: km === 20 ? '#34d399' : '#9ec5df',
          },
        )
        .setOrigin(1, 0.5)
        .setDepth(4);
      this.depthLabels.push(txt);
    }
  }

  public startMission(missionId: number): void {
    const found = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
    this.currentMission = found;

    // Clear previous run entities
    for (const b of this.beacons) {
      b.sprite.destroy();
      b.ring.destroy();
      b.label.destroy();
    }
    this.beacons = [];
    for (const s of this.shrapnel) {
      s.sprite.destroy();
    }
    this.shrapnel = [];
    this.pingWaves = [];
    this.trailPoints = [];
    this.cryoVents = [];

    // Spawn mission evidence beacons along the cliff
    for (const node of found.evidenceNodes) {
      const wx = CLIFF_EDGE_X + node.offsetX;
      const wy = RIM_Y + node.depthKm * PX_PER_KM;
      const ring = this.add.circle(wx, wy, 44, 0xfbbf24, 0.1).setStrokeStyle(2, 0xfbbf24, 0.65).setDepth(5);
      const sprite = this.add.image(wx, wy, 'evidence_beacon').setScale(0.24).setDepth(6);
      const label = this.add
        .text(wx + 38, wy, `${node.label}\n(${node.depthKm.toFixed(1)} km)`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#fde68a',
          stroke: '#081526',
          strokeThickness: 4,
        })
        .setOrigin(0, 0.5)
        .setDepth(6);
      this.beacons.push({
        def: node,
        sprite,
        ring,
        label,
        scanned: false,
        worldX: wx,
        worldY: wy,
      });
    }

    // Optional cryo-vents for Mission 3
    if (found.hasCryoVents) {
      const ventDepths = [5.2, 9.6, 13.8, 16.5];
      for (let i = 0; i < ventDepths.length; i++) {
        this.cryoVents.push({
          y: RIM_Y + ventDepths[i] * PX_PER_KM,
          width: 380,
          pushVx: i % 2 === 0 ? 115 : -85,
          phase: i * 1.4,
        });
      }
    }

    // Reset probe & telemetry
    this.probeX = CLIFF_EDGE_X + 26;
    this.probeY = RIM_Y - 26;
    this.vxMs = 0;
    this.vyMs = 0;
    this.simDropSeconds = 0;
    this.maxDepthKm = 0;
    this.peakVelocityMs = 0;
    this.shields = 3;
    this.shrapnelHits = 0;
    this.invulnTimer = 0;
    this.shrapnelSpawnTimer = 0.8;
    this.pingCooldown = 0;
    this.triggeredDepthConcept = false;
    this.triggeredChevronConcept = false;

    this.probe
      .setPosition(this.probeX, this.probeY)
      .setRotation(Phaser.Math.DegToRad(this.launchAngleDeg))
      .clearTint()
      .setTintMode(Phaser.TintModes.MULTIPLY);

    this.setScreen('aiming');
    this.positionCameraForRim();
    this.emitTelemetry();
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    this.cb?.onScreenChange(screen);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public setAim(angleDeg: number, powerMs: number): void {
    this.launchAngleDeg = Phaser.Math.Clamp(angleDeg, -35, 30);
    this.launchPowerMs = Phaser.Math.Clamp(powerMs, 15, 60);
  }

  public setTouchSteer(dir: 'left' | 'right', active: boolean): void {
    if (dir === 'left') this.touchSteerLeft = active;
    if (dir === 'right') this.touchSteerRight = active;
  }

  public launchProbe(): void {
    if (this.screen !== 'aiming' || this.paused) return;
    const rad = Phaser.Math.DegToRad(this.launchAngleDeg);
    this.vxMs = Math.cos(rad) * this.launchPowerMs;
    this.vyMs = Math.sin(rad) * this.launchPowerMs;
    this.trailPoints = [{ x: this.probeX, y: this.probeY, speed: this.launchPowerMs }];
    this.audio?.play('launch', { volume: 0.7 });
    this.setScreen('falling');
    this.cb?.onTriggerConcept('low_gravity');
  }

  public fireLaserPing(): void {
    if (this.screen !== 'falling' || this.paused || this.pingCooldown > 0) return;
    this.pingCooldown = 0.55;
    this.audio?.play('ping', { volume: 0.65 });
    this.pingWaves.push({
      x: this.probeX,
      y: this.probeY,
      radius: 18,
      maxRadius: 210,
      alpha: 0.95,
    });

    // Check nearby beacons within 195 px
    let scannedAny = false;
    for (const b of this.beacons) {
      if (b.scanned) continue;
      const dist = Phaser.Math.Distance.Between(this.probeX, this.probeY, b.worldX, b.worldY);
      if (dist <= 195) {
        this.scanBeacon(b);
        scannedAny = true;
      }
    }
    if (!scannedAny) {
      const remKm = Math.max(0, CLIFF_HEIGHT_KM - this.getCurrentDepthKm());
      this.cb?.onToast(`Laser Altimeter Ping: ${remKm.toFixed(2)} km to canyon floor`);
    }
  }

  private scanBeacon(b: ActiveBeacon): void {
    b.scanned = true;
    b.sprite.setTint(0x34d399);
    b.ring.setStrokeStyle(3, 0x34d399, 0.9).setFillStyle(0x34d399, 0.22);
    b.label.setColor('#6ee7b7').setText(`✓ ${b.def.label}`);
    this.score += 250;
    this.audio?.play('collect', { volume: 0.7 });
    this.cb?.onToast(`Scanned: ${b.def.label} — ${b.def.clueText}`);
    if (navigator.vibrate) navigator.vibrate(15);

    if (!this.triggeredChevronConcept) {
      this.triggeredChevronConcept = true;
      this.cb?.onTriggerConcept('coronae_chevrons');
    }
    this.emitTelemetry();
  }

  private updateAimFromPointer(pointer: Phaser.Input.Pointer): void {
    const dx = Math.max(20, pointer.worldX - this.probeX);
    const dy = pointer.worldY - this.probeY;
    const angle = Phaser.Math.Clamp(Phaser.Math.RadToDeg(Math.atan2(dy, dx)), -35, 30);
    const dist = Math.hypot(dx, dy);
    const power = Phaser.Math.Clamp(Math.round(dist * 0.22), 15, 60);
    this.launchAngleDeg = Math.round(angle);
    this.launchPowerMs = power;
    this.cb?.onAimChanged(this.launchAngleDeg, this.launchPowerMs);
  }

  private positionCameraForRim(): void {
    const cam = this.cameras.main;
    const targetX = 360 - cam.width / (2 * cam.zoom);
    cam.scrollX = Math.max(0, targetX);
    cam.scrollY = cam.width < 560 ? -120 : 0;
  }

  public update(_time: number, delta: number): void {
    const dtReal = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dtReal);
  }

  public stepSimulation(dtReal: number): void {
    if (dtReal <= 0) return;
    this.titleTime += dtReal;

    // Gentle ambient dust always drifts
    for (const p of this.dustParticles) {
      p.y += p.vy * dtReal;
      if (p.y > 920) {
        p.y = -10;
        p.x = Math.random() * 1400;
      }
    }

    if (this.screen === 'title') {
      this.probe.setPosition(CLIFF_EDGE_X + 26, RIM_Y - 26 + Math.sin(this.titleTime * 2.2) * 5);
      this.probe.setRotation(Math.sin(this.titleTime * 1.3) * 0.06);
      this.altFloatingText.setPosition(this.probe.x + 36, this.probe.y - 12).setText('20.0 km DROP');
      this.renderVisualEffects();
      return;
    }

    if (this.paused) {
      this.renderVisualEffects();
      return;
    }

    if (this.screen === 'aiming') {
      this.handleAimKeyboard(dtReal);
      this.probe.setPosition(this.probeX, this.probeY);
      this.probe.setRotation(Phaser.Math.DegToRad(this.launchAngleDeg));
      this.altFloatingText.setPosition(this.probeX + 36, this.probeY - 14).setText('0.0 km RIM');
      this.renderAimPreview();
      this.renderVisualEffects();
      return;
    }

    if (this.screen === 'falling') {
      this.aimGfx.clear();
      this.stepFreefall(dtReal);
      this.renderVisualEffects();
    }
  }

  private handleAimKeyboard(dtReal: number): void {
    if (!this.keys) return;
    let changed = false;
    if (this.keys.up.isDown) {
      this.launchAngleDeg = Phaser.Math.Clamp(this.launchAngleDeg - 32 * dtReal, -35, 30);
      changed = true;
    }
    if (this.keys.down.isDown) {
      this.launchAngleDeg = Phaser.Math.Clamp(this.launchAngleDeg + 32 * dtReal, -35, 30);
      changed = true;
    }
    if (this.keys.right.isDown || this.keys.d.isDown) {
      this.launchPowerMs = Phaser.Math.Clamp(this.launchPowerMs + 28 * dtReal, 15, 60);
      changed = true;
    }
    if (this.keys.left.isDown || this.keys.a.isDown) {
      this.launchPowerMs = Phaser.Math.Clamp(this.launchPowerMs - 28 * dtReal, 15, 60);
      changed = true;
    }
    if (changed) {
      this.cb?.onAimChanged(Math.round(this.launchAngleDeg), Math.round(this.launchPowerMs));
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.space) || Phaser.Input.Keyboard.JustDown(this.keys.enter)) {
      this.launchProbe();
    }
  }

  private stepFreefall(dtReal: number): void {
    const dtSim = dtReal * TIME_SCALE;
    this.simDropSeconds += dtSim;
    if (this.pingCooldown > 0) this.pingCooldown = Math.max(0, this.pingCooldown - dtReal);
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dtReal);
      if (this.invulnTimer <= 0) {
        this.probe.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // 1. Physics: Miranda low-gravity vertical acceleration (0.079 m/s^2)
    this.vyMs += MIRANDA_GRAVITY_MS2 * dtSim;
    // Gentle stabilizer damping on initial horizontal launch impulse so probe stays in survey corridor
    this.vxMs *= Math.exp(-0.9 * dtReal);

    // 2. Player micro-thruster horizontal steering (keyboard, touch buttons, pointer drag, or hardware gamepad)
    let steerInput = 0;
    if (this.keys?.left.isDown || this.keys?.a.isDown || this.touchSteerLeft) steerInput -= 1;
    if (this.keys?.right.isDown || this.keys?.d.isDown || this.touchSteerRight) steerInput += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.2) steerInput += pad.axes[0];
      if (pad.buttons[0]?.pressed) this.fireLaserPing();
    }

    if (this.activePointerSteerX !== null && steerInput === 0) {
      const diff = this.activePointerSteerX - this.probeX;
      if (Math.abs(diff) > 14) {
        steerInput = Phaser.Math.Clamp(diff / 90, -1, 1);
      }
    }

    if (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.space)) {
      this.fireLaserPing();
    }

    const thrusterPxPerSec = steerInput * 240;
    if (Math.abs(steerInput) > 0.3) {
      this.audio?.play('thruster', { volume: 0.25, rate: 0.95 + Math.random() * 0.15 });
    }

    // Cryo-vents push sideways in Mission 3
    let ventPushPx = 0;
    for (const v of this.cryoVents) {
      v.phase += dtReal * 3;
      if (Math.abs(this.probeY - v.y) < 55 && this.probeX < CLIFF_EDGE_X + v.width) {
        ventPushPx += v.pushVx;
      }
    }

    // Integrate position
    const dxPx = this.vxMs * dtSim * PX_PER_METER + (thrusterPxPerSec + ventPushPx) * dtReal;
    const dyPx = this.vyMs * dtSim * PX_PER_METER;
    this.probeX = Phaser.Math.Clamp(this.probeX + dxPx, CORRIDOR_MIN_X, CORRIDOR_MAX_X);
    this.probeY += dyPx;

    // Velocity & depth metrics
    const speedMs = Math.hypot(this.vxMs, this.vyMs);
    if (speedMs > this.peakVelocityMs) this.peakVelocityMs = speedMs;
    const depthKm = this.getCurrentDepthKm();
    if (depthKm > this.maxDepthKm) this.maxDepthKm = depthKm;

    // Trigger Laser Altimeter concept at 3.2 km if not yet shown
    if (!this.triggeredDepthConcept && depthKm >= 3.2) {
      this.triggeredDepthConcept = true;
      this.cb?.onTriggerConcept('laser_altimeter');
    }

    // Update probe transform (tilt smoothly toward descent direction)
    const targetRot = Phaser.Math.Clamp(Math.atan2(dyPx, Math.max(25, dxPx + 95)), -0.5, 1.15);
    this.probe.setPosition(this.probeX, this.probeY);
    this.probe.setRotation(Phaser.Math.Linear(this.probe.rotation, targetRot, Math.min(1, dtReal * 8)));

    // Speed trail history
    this.trailPoints.push({ x: this.probeX, y: this.probeY, speed: speedMs });
    if (this.trailPoints.length > 34) this.trailPoints.shift();

    // Camera smoothly tracks probe downward
    const cam = this.cameras.main;
    const targetScrollY = Phaser.Math.Clamp(this.probeY - cam.height * 0.34, 0, FLOOR_Y + 260 - cam.height);
    const targetScrollX = Phaser.Math.Clamp(this.probeX - cam.width * 0.48, 0, Math.max(0, 1100 - cam.width));
    cam.scrollY = Phaser.Math.Linear(cam.scrollY, targetScrollY, Math.min(1, dtReal * 7));
    cam.scrollX = Phaser.Math.Linear(cam.scrollX, targetScrollX, Math.min(1, dtReal * 4));

    // Floating altimeter readout beside probe
    this.altFloatingText
      .setPosition(this.probeX + 38, this.probeY - 14)
      .setText(`${depthKm.toFixed(1)} km\n${speedMs.toFixed(1)} m/s`);

    // 3. Auto-scan beacons on close pass
    for (const b of this.beacons) {
      b.sprite.rotation += dtReal * 0.6;
      if (b.scanned) continue;
      const dist = Phaser.Math.Distance.Between(this.probeX, this.probeY, b.worldX, b.worldY);
      if (dist <= 62) {
        this.scanBeacon(b);
      }
    }

    // 4. Spawn & update Ice Shrapnel hazards
    this.shrapnelSpawnTimer -= dtReal;
    if (this.shrapnelSpawnTimer <= 0 && depthKm < 19.0) {
      this.shrapnelSpawnTimer = 1 / this.currentMission.shrapnelRate;
      this.spawnShrapnel();
    }

    for (let i = this.shrapnel.length - 1; i >= 0; i--) {
      const s = this.shrapnel[i];
      s.sprite.x += s.vx * dtReal;
      s.sprite.y += s.vy * dtReal;
      s.sprite.rotation += s.rotSpeed * dtReal;

      // Hit check with probe
      if (this.invulnTimer <= 0) {
        const hitDist = Phaser.Math.Distance.Between(this.probeX, this.probeY, s.sprite.x, s.sprite.y);
        if (hitDist < s.radius + 22) {
          this.handleShrapnelHit(s, i);
          continue;
        }
      }

      if (s.sprite.y > this.probeY + 700 || s.sprite.y > FLOOR_Y) {
        s.sprite.destroy();
        this.shrapnel.splice(i, 1);
      }
    }

    // 5. Update Ping sonar waves
    for (let i = this.pingWaves.length - 1; i >= 0; i--) {
      const w = this.pingWaves[i];
      w.radius += 340 * dtReal;
      w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);
      if (w.radius >= w.maxRadius) {
        this.pingWaves.splice(i, 1);
      }
    }

    // 6. Check 20-km Canyon Floor Landing
    if (this.probeY >= FLOOR_Y - 16) {
      this.probeY = FLOOR_Y - 16;
      this.probe.setPosition(this.probeX, this.probeY);
      this.maxDepthKm = CLIFF_HEIGHT_KM;
      this.finishRun(true);
      return;
    }

    this.emitTelemetry();
  }

  private spawnShrapnel(): void {
    const cam = this.cameras.main;
    const spawnX = Phaser.Math.Between(CORRIDOR_MIN_X + 8, Math.min(CORRIDOR_MAX_X - 20, this.probeX + 260));
    const spawnY = Math.max(RIM_Y + 40, cam.scrollY - 60);
    const scale = 0.16 + Math.random() * 0.1;
    const sprite = this.add.image(spawnX, spawnY, 'ice_shrapnel').setScale(scale).setDepth(7);
    this.shrapnel.push({
      sprite,
      vx: Phaser.Math.FloatBetween(-28, 36),
      vy: this.currentMission.shrapnelSpeed + Math.random() * 75,
      rotSpeed: Phaser.Math.FloatBetween(-2.6, 2.6),
      radius: 20 + scale * 40,
    });
  }

  private handleShrapnelHit(s: ActiveShrapnel, index: number): void {
    s.sprite.destroy();
    this.shrapnel.splice(index, 1);
    this.shields = Math.max(0, this.shields - 1);
    this.shrapnelHits += 1;
    this.invulnTimer = 1.25;
    this.probe.setTint(0xf87171).setTintMode(Phaser.TintModes.FILL);
    this.cameras.main.shake(220, 0.012);
    this.audio?.play('hit', { volume: 0.75 });
    if (navigator.vibrate) navigator.vibrate([25, 30, 25]);
    this.cb?.onToast(`Ice Shrapnel Impact! Hull Shields: ${this.shields} / 3`);
    this.emitTelemetry();

    if (this.shields <= 0) {
      this.finishRun(false);
    }
  }

  private finishRun(completedFloor: boolean): void {
    const scannedCount = this.beacons.filter((b) => b.scanned).length;
    const depthBonus = Math.round(this.maxDepthKm * 25);
    const floorBonus = completedFloor ? 400 : 0;
    const shieldBonus = this.shields * 100;
    this.score = scannedCount * 250 + depthBonus + floorBonus + shieldBonus;

    this.audio?.play(completedFloor ? 'journal' : 'hit', { volume: 0.7 });
    this.setScreen(completedFloor ? 'puzzle' : 'gameover');

    this.cb?.onRunFinished({
      missionId: this.currentMission.id,
      missionTitle: this.currentMission.title,
      maxDepthKm: Math.min(CLIFF_HEIGHT_KM, Number(this.maxDepthKm.toFixed(2))),
      simDropSeconds: Math.round(this.simDropSeconds),
      peakVelocityMs: Number(this.peakVelocityMs.toFixed(1)),
      beaconsScanned: scannedCount,
      beaconsTotal: this.beacons.length,
      shrapnelHits: this.shrapnelHits,
      completedFloor,
      puzzleScore: 0,
      puzzleTotal: this.currentMission.puzzleQuestions.length,
      score: this.score,
    });
  }

  private renderAimPreview(): void {
    const g = this.aimGfx;
    g.clear();
    const rad = Phaser.Math.DegToRad(this.launchAngleDeg);
    let sx = this.probeX;
    let sy = this.probeY;
    let vx = Math.cos(rad) * this.launchPowerMs;
    let vy = Math.sin(rad) * this.launchPowerMs;

    const dtStep = 0.08;
    const dtSim = dtStep * TIME_SCALE;
    for (let i = 0; i < 24; i++) {
      vy += MIRANDA_GRAVITY_MS2 * dtSim;
      vx *= Math.exp(-0.9 * dtStep);
      sx += vx * dtSim * PX_PER_METER;
      sy += vy * dtSim * PX_PER_METER;
      const alpha = Math.max(0.15, 0.9 - i * 0.032);
      g.fillStyle(0x7ee8fa, alpha);
      g.fillCircle(sx, sy, Math.max(2.5, 5.5 - i * 0.12));
    }
  }

  private renderVisualEffects(): void {
    // 1. Glowing Speed Trail
    const tg = this.trailGfx;
    tg.clear();
    if (this.trailPoints.length >= 2) {
      for (let i = 1; i < this.trailPoints.length; i++) {
        const p0 = this.trailPoints[i - 1];
        const p1 = this.trailPoints[i];
        const frac = i / this.trailPoints.length;
        const speedNorm = Phaser.Math.Clamp(p1.speed / 48, 0.38, 1);
        const color = speedNorm > 0.72 ? 0xfbbf24 : 0x38bdf8;
        tg.lineStyle(3 + frac * 10 * speedNorm, color, frac * 0.65);
        tg.strokeLineShape(new Phaser.Geom.Line(p0.x, p0.y, p1.x, p1.y));
        tg.lineStyle(1.5 + frac * 4, 0xe0faff, frac * 0.9);
        tg.strokeLineShape(new Phaser.Geom.Line(p0.x, p0.y, p1.x, p1.y));
      }
    }

    // 2. Live Laser Altimeter beam, Ping rings, Cryo-vents, and Ambient Dust
    const fg = this.fxGfx;
    fg.clear();

    if (this.screen === 'falling' || this.screen === 'title') {
      const beamStartX = this.probe.x;
      const beamStartY = this.probe.y + 18;
      const beamEndY = this.screen === 'title' ? RIM_Y + 420 : FLOOR_Y;
      fg.lineStyle(2, 0x38bdf8, 0.45);
      fg.strokeLineShape(new Phaser.Geom.Line(beamStartX, beamStartY, beamStartX, beamEndY));
      fg.fillStyle(0x7ee8fa, 0.85);
      fg.fillCircle(beamStartX, beamEndY, 5 + Math.sin(this.titleTime * 8) * 1.5);
    }

    // Ping sonar waves
    for (const w of this.pingWaves) {
      fg.lineStyle(3, 0x7ee8fa, w.alpha);
      fg.strokeCircle(w.x, w.y, w.radius);
      fg.lineStyle(1.5, 0xfbbf24, w.alpha * 0.65);
      fg.strokeCircle(w.x, w.y, w.radius * 0.78);
    }

    // Cryo-vents (Mission 3)
    for (const v of this.cryoVents) {
      const pulse = 0.25 + 0.15 * Math.sin(v.phase);
      fg.fillStyle(0x7ee8fa, pulse);
      fg.fillRect(CLIFF_EDGE_X - 6, v.y - 24, v.width, 48);
      fg.lineStyle(2, 0xe0faff, pulse + 0.2);
      fg.strokeLineShape(new Phaser.Geom.Line(CLIFF_EDGE_X, v.y, CLIFF_EDGE_X + v.width * 0.9, v.y));
    }

    // Subtle icy dust specks in world view
    const cam = this.cameras.main;
    for (const p of this.dustParticles) {
      fg.fillStyle(0xcff8ff, p.alpha * 0.5);
      fg.fillCircle(cam.scrollX + (p.x % Math.max(400, cam.width)), cam.scrollY + (p.y % Math.max(400, cam.height)), p.size);
    }
  }

  private getCurrentDepthKm(): number {
    return Phaser.Math.Clamp((this.probeY - RIM_Y) / PX_PER_KM, 0, CLIFF_HEIGHT_KM);
  }

  private emitTelemetry(): void {
    this.cb?.onTelemetryUpdate({
      missionId: this.currentMission.id,
      depthKm: this.getCurrentDepthKm(),
      simDropSeconds: this.simDropSeconds,
      velocityMs: Math.hypot(this.vxMs, this.vyMs),
      beaconsScanned: this.beacons.filter((b) => b.scanned).length,
      beaconsTotal: this.beacons.length,
      shields: this.shields,
    });
  }

  public getStateSnapshot(): GameStateSnapshot {
    const normalizedScreen: 'title' | 'playing' | 'gameover' =
      this.screen === 'title' ? 'title' : this.screen === 'gameover' ? 'gameover' : 'playing';
    return {
      screen: normalizedScreen,
      phase: this.screen,
      score: this.score,
      lives: this.shields,
      missionId: this.currentMission.id,
      depthKm: Number(this.getCurrentDepthKm().toFixed(2)),
      simDropSeconds: Math.round(this.simDropSeconds),
      velocityMs: Number(Math.hypot(this.vxMs, this.vyMs).toFixed(1)),
      beaconsScanned: this.beacons.filter((b) => b.scanned).length,
      player: { x: Math.round(this.probeX), y: Math.round(this.probeY) },
    };
  }
}
