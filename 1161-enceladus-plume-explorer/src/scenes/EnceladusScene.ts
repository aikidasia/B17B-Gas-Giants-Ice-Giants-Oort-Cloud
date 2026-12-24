import Phaser from 'phaser';
import {
  CRYO_VENTS,
  DISCOVERY_TOPICS,
  PROBE_START,
  THERMAL_ANOMALIES,
  TIGER_STRIPES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../data/enceladusData';
import type { AudioSystem } from '../systems/AudioSystem';
import type { SaveSystem } from '../systems/SaveSystem';
import type {
  CryoVentDef,
  GameScreen,
  MissionProgress,
  ProbeState,
  ThermalAnomalyDef,
} from '../types';
import type { HudController } from '../ui/HudController';

interface AnomalyRuntime {
  def: ThermalAnomalyDef;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  progress: number; // 0..1
  mapped: boolean;
}

interface VentRuntime {
  def: CryoVentDef;
  sprite: Phaser.GameObjects.Image;
  surgeTimer: number;
  surgeActive: number; // >0 when turbulence surge is active
  surgeAngle: number;
  crystalSpawnTimer: number;
  plumePulsePhase: number;
}

interface CrystalRuntime {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
  glintPhase: number;
  radius: number;
}

interface PlumeMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

export interface SceneServices {
  audio: AudioSystem;
  save: SaveSystem;
  hud: HudController;
}

export class EnceladusScene extends Phaser.Scene {
  private services!: SceneServices;

  private screen: GameScreen = 'title';
  private paused = false;
  private victoryShown = false;

  // World display objects
  private iceTile!: Phaser.GameObjects.TileSprite;
  private stripeGfx!: Phaser.GameObjects.Graphics;
  private plumeGfx!: Phaser.GameObjects.Graphics;
  private worldFxGfx!: Phaser.GameObjects.Graphics;
  private hudCanvasGfx!: Phaser.GameObjects.Graphics;
  private probeSprite!: Phaser.GameObjects.Image;

  private anomalies: AnomalyRuntime[] = [];
  private vents: VentRuntime[] = [];
  private crystals: CrystalRuntime[] = [];
  private motes: PlumeMote[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private callouts: FloatingCallout[] = [];

  // Probe & mission state
  private probe!: ProbeState;
  private progress!: MissionProgress;
  private discoveredThisRun = new Set<string>();
  private tutorialStep = 0; // 0..3, -1 when done
  private simTime = 0;
  private hudSyncAccum = 0;
  private sampleChimeAccum = 0;
  private thrusterSfxAccum = 0;
  private screenShakeTimer = 0;
  private screenShakeIntensity = 0;

  // Input state
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
  };
  private pointerDown = false;
  private pointerWorldX = PROBE_START.x;
  private pointerWorldY = PROBE_START.y;
  private gamepadSpecPrev = false;
  private gamepadVentPrev = false;

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'EnceladusScene' });
  }

  setServices(services: SceneServices): void {
    this.services = services;
  }

  preload(): void {
    if (!this.textures.exists('ice_tile')) {
      this.load.image('ice_tile', 'assets/backgrounds/enceladus_ice_tile.png');
    }
    if (!this.textures.exists('probe')) {
      this.load.image('probe', 'assets/sprites/probe.png');
    }
    if (!this.textures.exists('vent_geyser')) {
      this.load.image('vent_geyser', 'assets/sprites/vent_geyser.png');
    }
    if (!this.textures.exists('silica_crystal')) {
      this.load.image('silica_crystal', 'assets/sprites/silica_crystal.png');
    }
    if (!this.textures.exists('thermal_node')) {
      this.load.image('thermal_node', 'assets/sprites/thermal_node.png');
    }
  }

  create(): void {
    this.resetRunState();

    // World bounds
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // 1. Seamless icy south-polar surface TileSprite
    this.iceTile = this.add
      .tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 'ice_tile')
      .setDepth(0);

    // 2. Glowing turquoise Tiger Stripes tectonic fractures
    this.stripeGfx = this.add.graphics().setDepth(2);
    this.drawTigerStripes();

    // 3. Plume canopies & turbulence graphics layer (under probe)
    this.plumeGfx = this.add.graphics().setDepth(5);

    // 4. Thermal Anomaly Nodes (8 along the 4 Tiger Stripes)
    this.anomalies = THERMAL_ANOMALIES.map((def) => {
      const sprite = this.add
        .image(def.x, def.y, 'thermal_node')
        .setScale(0.36)
        .setDepth(4);
      const label = this.add
        .text(def.x, def.y + 52, `${def.name}\n${def.tempKelvin} K`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#053147',
          backgroundColor: 'rgba(232, 251, 255, 0.82)',
          padding: { x: 6, y: 3 },
          align: 'center',
        })
        .setOrigin(0.5, 0)
        .setDepth(6);
      return { def, sprite, label, progress: 0, mapped: false };
    });

    // 5. Cryovolcanic Plume Vents (6 active vents)
    this.vents = CRYO_VENTS.map((def, idx) => {
      const sprite = this.add
        .image(def.x, def.y, 'vent_geyser')
        .setScale(0.46)
        .setDepth(4);
      return {
        def,
        sprite,
        surgeTimer: 2.2 + idx * 0.9,
        surgeActive: 0,
        surgeAngle: (idx * Math.PI) / 3,
        crystalSpawnTimer: 1.5 + idx * 0.5,
        plumePulsePhase: idx * 1.1,
      };
    });

    // 6. Research Probe sprite
    this.probeSprite = this.add
      .image(this.probe.x, this.probe.y, 'probe')
      .setScale(0.34)
      .setDepth(12);

    // 7. World VFX overlay (spectrometer beam, scan rings, thruster trails, glints, shockwaves)
    this.worldFxGfx = this.add.graphics().setDepth(14);

    // 8. Screen-space vector canvas layer (minimap + off-screen directional pointer)
    this.hudCanvasGfx = this.add.graphics().setScrollFactor(0).setDepth(30);

    // Seed initial ambient plume motes & a few drifting silica crystals so world looks alive immediately
    this.seedInitialPlumeParticles();

    // Camera follow
    this.cameras.main.centerOn(this.probe.x, this.probe.y);
    this.cameras.main.startFollow(this.probeSprite, true, 0.09, 0.09);

    // Setup input
    this.setupInputs();

    // Responsive layout
    this.applyResponsiveLayout(this.scale.gameSize);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.applyResponsiveLayout(gameSize);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
    });

    // Sync HUD
    if (this.services?.hud) {
      this.services.hud.setScreen(this.screen);
      this.services.hud.updateTelemetry(this.probe, this.progress);
    }
  }

  private resetRunState(): void {
    this.paused = false;
    this.victoryShown = false;
    this.simTime = 0;
    this.hudSyncAccum = 0;
    this.sampleChimeAccum = 0;
    this.thrusterSfxAccum = 0;
    this.screenShakeTimer = 0;
    this.tutorialStep = 0;
    this.pointerDown = false;
    this.pointerWorldX = PROBE_START.x;
    this.pointerWorldY = PROBE_START.y;
    this.discoveredThisRun.clear();

    // Clear any lingering runtime arrays
    for (const c of this.crystals) c.sprite.destroy();
    this.crystals = [];
    for (const f of this.callouts) f.text.destroy();
    this.callouts = [];
    this.motes = [];
    this.shockwaves = [];

    this.probe = {
      x: PROBE_START.x,
      y: PROBE_START.y,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      energy: 100,
      thermal: 12,
      hull: 100,
      spectrometerHigh: false,
      overheatTimer: 0,
      ventCooldown: 0,
      invulnTimer: 0,
    };

    this.progress = {
      anomaliesMapped: 0,
      totalAnomalies: THERMAL_ANOMALIES.length,
      h2Percent: 0,
      saltsPercent: 0,
      eRingPercent: 0,
      score: 0,
      habitabilityIndex: 0,
      activeZone: 'South Polar Ice Plain',
    };
  }

  private drawTigerStripes(): void {
    const g = this.stripeGfx;
    g.clear();

    for (const stripe of TIGER_STRIPES) {
      const pts = stripe.points;
      const curve = new Phaser.Curves.Spline(pts.map((p) => new Phaser.Math.Vector2(p.x, p.y)));
      const sampled = curve.getPoints(44);

      // Outer radiant turquoise geothermal aura
      g.lineStyle(54, 0x00e5df, 0.14);
      g.beginPath();
      g.moveTo(sampled[0].x, sampled[0].y);
      for (let i = 1; i < sampled.length; i++) g.lineTo(sampled[i].x, sampled[i].y);
      g.strokePath();

      // Mid glowing cyan tectonic canyon
      g.lineStyle(26, 0x00c8d8, 0.34);
      g.beginPath();
      g.moveTo(sampled[0].x, sampled[0].y);
      for (let i = 1; i < sampled.length; i++) g.lineTo(sampled[i].x, sampled[i].y);
      g.strokePath();

      // Crisp deep teal fissure edge
      g.lineStyle(11, 0x008fa8, 0.65);
      g.beginPath();
      g.moveTo(sampled[0].x, sampled[0].y);
      for (let i = 1; i < sampled.length; i++) g.lineTo(sampled[i].x, sampled[i].y);
      g.strokePath();

      // Dazzling bright cyan-white inner cryovolcanic seam
      g.lineStyle(3.5, 0xc8ffff, 0.92);
      g.beginPath();
      g.moveTo(sampled[0].x, sampled[0].y);
      for (let i = 1; i < sampled.length; i++) g.lineTo(sampled[i].x, sampled[i].y);
      g.strokePath();

      // Label each Tiger Stripe directly on the ice map
      const midPt = sampled[Math.floor(sampled.length * 0.14)];
      this.add
        .text(midPt.x, midPt.y + 34, stripe.name.toUpperCase(), {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#006a80',
          backgroundColor: 'rgba(244, 252, 255, 0.78)',
          padding: { x: 7, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(3);
    }
  }

  private seedInitialPlumeParticles(): void {
    for (const vent of this.vents) {
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * vent.def.plumeRadius * 0.8;
        this.motes.push({
          x: vent.def.x + Math.cos(ang) * dist,
          y: vent.def.y + Math.sin(ang) * dist,
          vx: Math.cos(ang) * (20 + Math.random() * 42),
          vy: Math.sin(ang) * (20 + Math.random() * 42),
          size: 3 + Math.random() * 6,
          alpha: 0.45 + Math.random() * 0.4,
          life: Math.random() * 1.6,
          maxLife: 1.8 + Math.random() * 1.1,
          color: i % 3 === 0 ? 0xffffff : i % 3 === 1 ? 0x3ef7f0 : 0x8ef9ff,
        });
      }
    }
  }

  private setupInputs(): void {
    if (this.input.keyboard) {
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        m: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      };

      this.keys.shift.on('down', () => {
        if (this.screen === 'playing' && !this.paused) this.toggleSpectrometer();
      });
      this.keys.e.on('down', () => {
        if (this.screen === 'playing' && !this.paused) this.toggleSpectrometer();
      });
      this.keys.space.on('down', () => {
        if (this.screen === 'playing' && !this.paused) this.triggerOverloadVent();
      });
      this.keys.m.on('down', () => {
        if (this.services) {
          const muted = this.services.audio.toggleMute();
          this.services.hud.setMuteLabel(muted);
        }
      });
    }

    // Touch / Mouse drag steering anywhere on the playfield
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      this.services?.audio.unlockAndStartBgm();
      this.pointerDown = true;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = wp.x;
      this.pointerWorldY = wp.y;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDown || this.screen !== 'playing' || this.paused) return;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = wp.x;
      this.pointerWorldY = wp.y;
    });

    this.input.on('pointerup', () => {
      this.pointerDown = false;
    });
  }

  private applyResponsiveLayout(gameSize: Phaser.Structs.Size): void {
    const w = Math.max(320, gameSize.width);
    const h = Math.max(320, gameSize.height);
    const minDim = Math.min(w, h);
    // Keep world framing comfortable across portrait phone (390x844), landscape phone (844x390), and desktop (1280x720)
    const zoom = Phaser.Math.Clamp(minDim / 680, 0.72, 1.08);
    this.cameras.main.setZoom(zoom);
  }

  // ---------- PUBLIC CONTROL API ----------

  startMission(): void {
    this.services?.audio.unlockAndStartBgm();
    if (this.screen === 'gameover' || this.screen === 'victory') {
      this.scene.restart();
      this.screen = 'playing';
      return;
    }
    this.screen = 'playing';
    this.paused = false;
    this.services?.hud.setScreen('playing');
    this.services?.hud.updateTutorial(this.tutorialStep);
    this.services?.hud.updateTelemetry(this.probe, this.progress);
  }

  restartMission(): void {
    this.services?.audio.unlockAndStartBgm();
    this.screen = 'playing';
    this.scene.restart();
    // After restart create() runs and syncs HUD to 'playing'
    this.time.delayedCall(0, () => {
      this.services?.hud.setScreen('playing');
      this.services?.hud.updateTutorial(this.tutorialStep);
    });
  }

  keepExploring(): void {
    this.paused = false;
    this.screen = 'playing';
    this.services?.hud.hideEndModal();
  }

  skipTutorial(): void {
    this.tutorialStep = -1;
    this.services?.hud.updateTutorial(-1);
  }

  setPaused(value: boolean): void {
    this.paused = value;
  }

  toggleSpectrometer(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (!this.probe.spectrometerHigh && this.probe.energy < 10) {
      this.spawnCallout(this.probe.x, this.probe.y - 34, 'LOW ENERGY!', '#ff9d3b');
      return;
    }
    this.probe.spectrometerHigh = !this.probe.spectrometerHigh;
    this.services?.audio.playSpecToggle(this.probe.spectrometerHigh);
    this.spawnCallout(
      this.probe.x,
      this.probe.y - 36,
      this.probe.spectrometerHigh ? 'HIGH-SPEED SPEC ON (2.6×)' : 'SPEC: STANDARD',
      this.probe.spectrometerHigh ? '#00e5df' : '#bfefff',
    );
  }

  triggerOverloadVent(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.probe.ventCooldown > 0 || this.probe.overheatTimer > 0) return;
    if (this.probe.thermal < 28) {
      this.spawnCallout(this.probe.x, this.probe.y - 36, 'HEAT BELOW 28%', '#bfefff');
      return;
    }

    const heatVented = Math.min(this.probe.thermal, 58);
    this.probe.thermal = Math.max(8, this.probe.thermal - heatVented);
    const energyGain = Math.round(heatVented * 0.42);
    this.probe.energy = Math.min(100, this.probe.energy + energyGain);
    this.probe.ventCooldown = 3.2;

    this.services?.audio.playOverloadVent();
    this.triggerShake(0.28, 7);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(25);
    }

    // Expanding cryogenic shockwave that shatters nearby silica crystals!
    this.shockwaves.push({
      x: this.probe.x,
      y: this.probe.y,
      radius: 26,
      maxRadius: 230,
      alpha: 0.95,
      color: 0x00f5ee,
    });

    let cleared = 0;
    for (let i = this.crystals.length - 1; i >= 0; i--) {
      const c = this.crystals[i];
      const d = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, c.x, c.y);
      if (d < 235) {
        c.sprite.destroy();
        this.crystals.splice(i, 1);
        cleared++;
      }
    }

    const msg =
      cleared > 0
        ? `OVERLOAD VENT! +${energyGain}% PWR • ${cleared} SHARDS CLEARED`
        : `OVERLOAD VENT! -${Math.round(heatVented)}% HEAT • +${energyGain}% PWR`;
    this.spawnCallout(this.probe.x, this.probe.y - 42, msg, '#00f5ee');

    this.progress.score += 35 + cleared * 25;

    if (this.tutorialStep === 3) {
      this.tutorialStep = -1;
      this.services?.hud.updateTutorial(-1);
      this.spawnCallout(this.probe.x, this.probe.y - 72, 'TUTORIAL COMPLETE!', '#ffca57');
    }
  }

  getSnapshotState() {
    return {
      screen: this.screen,
      score: Math.round(this.progress?.score ?? 0),
      lives: Math.ceil((this.probe?.hull ?? 100) / 34),
      player: {
        x: Math.round(this.probe?.x ?? PROBE_START.x),
        y: Math.round(this.probe?.y ?? PROBE_START.y),
        energy: Math.round(this.probe?.energy ?? 100),
        thermal: Math.round(this.probe?.thermal ?? 12),
        hull: Math.round(this.probe?.hull ?? 100),
        spectrometerHigh: Boolean(this.probe?.spectrometerHigh),
      },
      progress: { ...(this.progress ?? {}) },
      tutorialStep: this.tutorialStep,
      paused: this.paused,
    };
  }

  // ---------- MAIN LOOP & DETERMINISTIC STEP ----------

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  stepSimulation(dt: number): void {
    if (dt <= 0) return;

    // On Title screen, gently orbit the camera and animate plumes so the live world shimmers!
    if (this.screen === 'title') {
      this.simTime += dt;
      this.updateVentsAndPlumes(dt, false);
      this.updateMotesAndShockwaves(dt);
      this.probeSprite.setPosition(
        PROBE_START.x + Math.cos(this.simTime * 0.45) * 85,
        PROBE_START.y - 110 + Math.sin(this.simTime * 0.65) * 45,
      );
      this.probeSprite.setRotation(Math.sin(this.simTime * 0.45) * 0.25);
      this.renderDynamicWorldFx();
      return;
    }

    if (this.paused || this.screen === 'gameover') {
      this.renderDynamicWorldFx();
      return;
    }

    this.simTime += dt;

    this.updateProbeFlight(dt);
    this.updateAnomalies(dt);
    this.updateVentsAndPlumes(dt, true);
    this.updateCrystals(dt);
    this.updateMotesAndShockwaves(dt);
    this.updateCallouts(dt);
    this.updateHabitabilityScore();

    if (this.screenShakeTimer > 0) {
      this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
      const sx = (Math.random() - 0.5) * this.screenShakeIntensity * 2;
      const sy = (Math.random() - 0.5) * this.screenShakeIntensity * 2;
      this.cameras.main.setFollowOffset(sx, sy);
    } else {
      this.cameras.main.setFollowOffset(0, 0);
    }

    this.renderDynamicWorldFx();
    this.renderMinimapAndPointers();

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.06) {
      this.hudSyncAccum = 0;
      this.services?.hud.updateTelemetry(this.probe, this.progress);
    }
  }

  private updateProbeFlight(dt: number): void {
    // Cooldowns & timers
    if (this.probe.ventCooldown > 0) this.probe.ventCooldown = Math.max(0, this.probe.ventCooldown - dt);
    if (this.probe.invulnTimer > 0) this.probe.invulnTimer = Math.max(0, this.probe.invulnTimer - dt);

    if (this.probe.overheatTimer > 0) {
      this.probe.overheatTimer = Math.max(0, this.probe.overheatTimer - dt);
      this.probe.thermal = Math.max(45, this.probe.thermal - 24 * dt);
      this.probe.vx *= Math.pow(0.25, dt);
      this.probe.vy *= Math.pow(0.25, dt);
      this.probe.x = Phaser.Math.Clamp(this.probe.x + this.probe.vx * dt, 70, WORLD_WIDTH - 70);
      this.probe.y = Phaser.Math.Clamp(this.probe.y + this.probe.vy * dt, 70, WORLD_HEIGHT - 70);
      this.probeSprite.setPosition(this.probe.x, this.probe.y);
      return;
    }

    let ix = 0;
    let iy = 0;

    if (this.keys) {
      if (this.keys.left.isDown || this.keys.a.isDown) ix -= 1;
      if (this.keys.right.isDown || this.keys.d.isDown) ix += 1;
      if (this.keys.up.isDown || this.keys.w.isDown) iy -= 1;
      if (this.keys.down.isDown || this.keys.s.isDown) iy += 1;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      const gx = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0] : 0;
      const gy = Math.abs(pad.axes[1] ?? 0) > 0.18 ? pad.axes[1] : 0;
      if (gx !== 0 || gy !== 0) {
        ix = gx;
        iy = gy;
      }
      const specBtn = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
      if (specBtn && !this.gamepadSpecPrev) this.toggleSpectrometer();
      this.gamepadSpecPrev = specBtn;

      const ventBtn = Boolean(pad.buttons[1]?.pressed || pad.buttons[3]?.pressed);
      if (ventBtn && !this.gamepadVentPrev) this.triggerOverloadVent();
      this.gamepadVentPrev = ventBtn;
    }

    // Touch / Mouse drag steering when no directional key is held
    if (ix === 0 && iy === 0 && this.pointerDown) {
      const dx = this.pointerWorldX - this.probe.x;
      const dy = this.pointerWorldY - this.probe.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 18) {
        const strength = Math.min(1, dist / 110);
        ix = (dx / dist) * strength;
        iy = (dy / dist) * strength;
      }
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
    }

    const thrustAccel = this.probe.energy > 5 ? 690 : 390;
    this.probe.vx += ix * thrustAccel * dt;
    this.probe.vy += iy * thrustAccel * dt;

    // Gentle orbital drag
    const drag = Math.pow(0.11, dt);
    this.probe.vx *= drag;
    this.probe.vy *= drag;

    const maxSpeed = 330;
    const speed = Math.hypot(this.probe.vx, this.probe.vy);
    if (speed > maxSpeed) {
      this.probe.vx = (this.probe.vx / speed) * maxSpeed;
      this.probe.vy = (this.probe.vy / speed) * maxSpeed;
    }

    this.probe.x = Phaser.Math.Clamp(this.probe.x + this.probe.vx * dt, 70, WORLD_WIDTH - 70);
    this.probe.y = Phaser.Math.Clamp(this.probe.y + this.probe.vy * dt, 70, WORLD_HEIGHT - 70);

    // Smooth probe rotation toward velocity or thrust
    if (mag > 0.08) {
      const targetAngle = Math.atan2(iy, ix);
      this.probe.angle = Phaser.Math.Angle.RotateTo(this.probe.angle, targetAngle, 7.5 * dt);
      this.thrusterSfxAccum += dt;
      if (this.thrusterSfxAccum > 0.34) {
        this.thrusterSfxAccum = 0;
        this.services?.audio.playThrusterPulse();
      }
      // Emit subtle thruster ion trail
      if (Math.random() < 0.65) {
        const backX = this.probe.x - Math.cos(this.probe.angle) * 30;
        const backY = this.probe.y - Math.sin(this.probe.angle) * 30;
        this.motes.push({
          x: backX + (Math.random() - 0.5) * 8,
          y: backY + (Math.random() - 0.5) * 8,
          vx: -Math.cos(this.probe.angle) * 90 + (Math.random() - 0.5) * 20,
          vy: -Math.sin(this.probe.angle) * 90 + (Math.random() - 0.5) * 20,
          size: 3.5,
          alpha: 0.75,
          life: 0,
          maxLife: 0.35,
          color: 0x00f5ee,
        });
      }
    }

    // Sprite faces upward (-PI/2), so offset rotation by +PI/2
    this.probeSprite.setPosition(this.probe.x, this.probe.y);
    this.probeSprite.setRotation(this.probe.angle + Math.PI / 2);

    // Energy & Thermal baseline dynamics
    if (this.probe.spectrometerHigh) {
      this.probe.energy = Math.max(0, this.probe.energy - 8.5 * dt);
      this.probe.thermal = Math.min(100, this.probe.thermal + 10.5 * dt);
      if (this.probe.energy <= 1) {
        this.probe.spectrometerHigh = false;
        this.spawnCallout(this.probe.x, this.probe.y - 34, 'ENERGY LOW: SPEC STANDARD', '#ffca57');
      }
    } else {
      // RTG / solar trickle recharge when in standard mode
      this.probe.energy = Math.min(100, this.probe.energy + 6.5 * dt);
      this.probe.thermal = Math.max(10, this.probe.thermal - 6.8 * dt);
    }

    // Check high thermal warning & discovery
    if (this.probe.thermal >= 62) {
      this.triggerDiscovery('system_overload');
    }
    if (this.probe.thermal >= 99.5) {
      this.probe.overheatTimer = 2.4;
      this.probe.spectrometerHigh = false;
      this.probe.energy = Math.max(0, this.probe.energy - 16);
      this.probe.hull = Math.max(1, this.probe.hull - 8);
      this.services?.audio.playOverheatAlarm();
      this.triggerShake(0.35, 9);
      this.spawnCallout(this.probe.x, this.probe.y - 44, 'OVERHEAT STALL! VENT EARLY!', '#ff5e73');
    }

    // Tutorial Step 0 completion: probe moves close to first anomaly
    if (this.tutorialStep === 0 && this.anomalies.length > 0) {
      const first = this.anomalies[0];
      const d = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, first.def.x, first.def.y);
      if (d < 135) {
        this.tutorialStep = 1;
        this.services?.hud.updateTutorial(1);
      }
    }
  }

  private updateAnomalies(dt: number): void {
    let nearestStripeName = 'South Polar Ice Plain';
    let nearestDist = 290;

    for (const an of this.anomalies) {
      const d = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, an.def.x, an.def.y);
      if (d < nearestDist) {
        nearestDist = d;
        const stripe = TIGER_STRIPES.find((s) => s.id === an.def.stripeId);
        nearestStripeName = stripe ? `${stripe.name} • ${an.def.name}` : an.def.name;
      }

      // Gentle pulse
      const pulse = 0.35 + Math.sin(this.simTime * 3.1 + an.def.x * 0.01) * 0.025;
      an.sprite.setScale(an.mapped ? 0.32 : pulse);

      if (!an.mapped && d < 118) {
        // Auto-lock Infrared Thermal Mapper
        const scanRate = this.probe.spectrometerHigh ? 0.72 : 0.52;
        an.progress = Math.min(1, an.progress + scanRate * dt);
        if (an.progress >= 1) {
          an.mapped = true;
          an.sprite.setTint(0x66fff8);
          an.label.setText(`${an.def.name}\nMAPPED (${an.def.tempKelvin} K)`);
          this.progress.anomaliesMapped += 1;
          this.progress.score += 180;
          this.probe.energy = Math.min(100, this.probe.energy + 18);
          this.probe.hull = Math.min(100, this.probe.hull + 8);

          this.services?.audio.playScanComplete();
          this.shockwaves.push({
            x: an.def.x,
            y: an.def.y,
            radius: 20,
            maxRadius: 150,
            alpha: 0.85,
            color: 0xffca57,
          });
          this.spawnCallout(an.def.x, an.def.y - 44, `ANOMALY MAPPED! +180`, '#ffca57');

          if (this.tutorialStep <= 1 && this.tutorialStep >= 0) {
            this.tutorialStep = 2;
            this.services?.hud.updateTutorial(2);
          }

          this.triggerDiscovery('tiger_stripes');
        }
      }
    }

    this.progress.activeZone = nearestStripeName;
  }

  private updateVentsAndPlumes(dt: number, interactive: boolean): void {
    let insideAnyPlume = false;

    for (const vent of this.vents) {
      vent.plumePulsePhase += dt * 2.4;
      vent.sprite.setRotation(vent.sprite.rotation + 0.25 * dt);

      // Spawn glowing turquoise plume motes
      if (this.motes.length < 220 && Math.random() < 0.72) {
        const ang = Math.random() * Math.PI * 2;
        const speed = 28 + Math.random() * 68;
        this.motes.push({
          x: vent.def.x + (Math.random() - 0.5) * 26,
          y: vent.def.y + (Math.random() - 0.5) * 26,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          size: 3.5 + Math.random() * 6.5,
          alpha: 0.58,
          life: 0,
          maxLife: 1.5 + Math.random() * 0.9,
          color: Math.random() < 0.35 ? 0xffffff : 0x00efe8,
        });
      }

      if (!interactive) continue;

      // Thermal turbulence cycle
      vent.surgeTimer -= dt;
      if (vent.surgeTimer <= 0) {
        vent.surgeTimer = vent.def.turbulencePeriod + Math.random() * 2.0;
        vent.surgeActive = 1.85;
        vent.surgeAngle = Math.atan2(this.probe.y - vent.def.y, this.probe.x - vent.def.x) + (Math.random() - 0.5) * 1.1;
        this.shockwaves.push({
          x: vent.def.x,
          y: vent.def.y,
          radius: 18,
          maxRadius: vent.def.plumeRadius * 1.15,
          alpha: 0.65,
          color: 0x00d9ff,
        });
      }
      if (vent.surgeActive > 0) {
        vent.surgeActive = Math.max(0, vent.surgeActive - dt);
      }

      // Eject Silica Crystal shards with sparkle glints when probe is in the general region
      const distToProbe = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, vent.def.x, vent.def.y);
      vent.crystalSpawnTimer -= dt;
      if (vent.crystalSpawnTimer <= 0 && distToProbe < 720 && this.crystals.length < 18) {
        vent.crystalSpawnTimer = 2.2 + Math.random() * 1.8;
        this.spawnSilicaCrystal(vent);
      }

      // Check if probe is flying directly through this active plume
      if (distToProbe <= vent.def.plumeRadius) {
        insideAnyPlume = true;
        this.progress.activeZone = `PLUME: ${vent.def.name}`;

        const mult = this.probe.spectrometerHigh ? 2.6 : 1.0;
        const proximity = 0.65 + 0.35 * (1 - distToProbe / vent.def.plumeRadius);

        const h2Gain = 6.2 * vent.def.h2Richness * mult * proximity * dt;
        const saltGain = 5.6 * vent.def.saltRichness * mult * proximity * dt;
        const eringGain = 6.5 * mult * proximity * dt;

        this.progress.h2Percent = Math.min(100, this.progress.h2Percent + h2Gain);
        this.progress.saltsPercent = Math.min(100, this.progress.saltsPercent + saltGain);
        this.progress.eRingPercent = Math.min(100, this.progress.eRingPercent + eringGain);
        this.progress.score += (h2Gain + saltGain + eringGain) * 3.5;

        // Warm plume adds thermal load
        this.probe.thermal = Math.min(100, this.probe.thermal + (this.probe.spectrometerHigh ? 11.5 : 5.2) * dt);

        this.sampleChimeAccum += dt;
        if (this.sampleChimeAccum >= (this.probe.spectrometerHigh ? 0.34 : 0.62)) {
          this.sampleChimeAccum = 0;
          this.services?.audio.playSampleChime(this.probe.spectrometerHigh);
          const tag = this.probe.spectrometerHigh ? '+H₂  +SALTS  (2.6×)' : '+H₂  +SALTS';
          this.spawnCallout(this.probe.x + (Math.random() - 0.5) * 32, this.probe.y - 34, tag, '#00f5ee');
        }

        // Apply Thermal Turbulence gust if active
        if (vent.surgeActive > 0) {
          const pushForce = 390;
          this.probe.vx += Math.cos(vent.surgeAngle) * pushForce * dt;
          this.probe.vy += Math.sin(vent.surgeAngle) * pushForce * dt;
          this.services?.audio.playTurbulence();
          this.triggerDiscovery('thermal_turbulence');
        }

        // Trigger educational discoveries & tutorial progression
        this.triggerDiscovery('mass_spectrometer');
        if (this.progress.h2Percent >= 25) this.triggerDiscovery('molecular_h2');
        if (this.progress.eRingPercent >= 40) this.triggerDiscovery('saturn_ering');

        if (this.tutorialStep === 2 && this.progress.h2Percent >= 12) {
          this.tutorialStep = 3;
          this.services?.hud.updateTutorial(3);
        }
      }
    }

    // Slight passive hull self-repair when cruising safely outside plumes with good energy
    if (!insideAnyPlume && this.probe.energy > 60 && this.probe.hull < 100 && this.probe.hull > 0) {
      this.probe.hull = Math.min(100, this.probe.hull + 1.2 * dt);
    }
  }

  private spawnSilicaCrystal(vent: VentRuntime): void {
    const ang = Math.random() * Math.PI * 2;
    const speed = 58 + Math.random() * 58;
    const x = vent.def.x + Math.cos(ang) * 28;
    const y = vent.def.y + Math.sin(ang) * 28;
    const sprite = this.add.image(x, y, 'silica_crystal').setScale(0.21).setDepth(10);

    this.crystals.push({
      sprite,
      x,
      y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.4),
      life: 0,
      maxLife: 4.8 + Math.random() * 2.2,
      glintPhase: Math.random() * Math.PI * 2,
      radius: 22,
    });
  }

  private updateCrystals(dt: number): void {
    for (let i = this.crystals.length - 1; i >= 0; i--) {
      const c = this.crystals[i];
      c.life += dt;
      c.glintPhase += dt * 7.5;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.sprite.setPosition(c.x, c.y);
      c.sprite.setRotation(c.sprite.rotation + c.rotSpeed * dt);

      // Fade out near end of drift
      const remain = c.maxLife - c.life;
      if (remain < 0.8) {
        c.sprite.setAlpha(Math.max(0, remain / 0.8));
      }

      const d = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, c.x, c.y);
      if (d < 165) {
        this.triggerDiscovery('silica_crystals');
      }

      // Collision check against probe core body
      if (d < c.radius + 22 && this.probe.invulnTimer <= 0) {
        this.probe.hull = Math.max(0, this.probe.hull - 18);
        this.probe.invulnTimer = 1.05;

        // Knockback
        const ang = Math.atan2(this.probe.y - c.y, this.probe.x - c.x);
        this.probe.vx = Math.cos(ang) * 260;
        this.probe.vy = Math.sin(ang) * 260;

        this.services?.audio.playCrystalHit();
        this.triggerShake(0.28, 10);
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([20, 30, 20]);
        }

        // Phaser 4 fill tint flash (never setTintFill)
        this.probeSprite.setTint(0xff5e73).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(150, () => {
          if (this.probeSprite && this.probeSprite.active) {
            this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
          }
        });

        this.spawnCallout(this.probe.x, this.probe.y - 40, 'SILICA IMPACT! -18% HULL', '#ff5e73');

        c.sprite.destroy();
        this.crystals.splice(i, 1);

        if (this.probe.hull <= 0) {
          this.handleMissionEnd(false);
        }
        continue;
      }

      if (c.life >= c.maxLife) {
        c.sprite.destroy();
        this.crystals.splice(i, 1);
      }
    }
  }

  private updateMotesAndShockwaves(dt: number): void {
    for (let i = this.motes.length - 1; i >= 0; i--) {
      const m = this.motes[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.maxLife) {
        this.motes.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const r = this.shockwaves[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 6.5) + 95 * dt;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  private updateCallouts(dt: number): void {
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const f = this.callouts[i];
      f.life += dt;
      f.text.y += f.vy * dt;
      f.text.setAlpha(Math.max(0, 1 - f.life / f.maxLife));
      if (f.life >= f.maxLife) {
        f.text.destroy();
        this.callouts.splice(i, 1);
      }
    }
  }

  private updateHabitabilityScore(): void {
    const anomRatio = this.progress.anomaliesMapped / this.progress.totalAnomalies;
    const h2Ratio = this.progress.h2Percent / 100;
    const saltRatio = this.progress.saltsPercent / 100;
    const eringRatio = this.progress.eRingPercent / 100;
    this.progress.habitabilityIndex = Math.round(
      ((anomRatio + h2Ratio + saltRatio + eringRatio) / 4) * 100,
    );

    if (
      !this.victoryShown &&
      this.progress.anomaliesMapped >= this.progress.totalAnomalies &&
      this.progress.h2Percent >= 100 &&
      this.progress.saltsPercent >= 100 &&
      this.progress.eRingPercent >= 100
    ) {
      this.victoryShown = true;
      this.handleMissionEnd(true);
    }
  }

  private handleMissionEnd(victory: boolean): void {
    this.screen = victory ? 'victory' : 'gameover';
    this.paused = true;
    const finalScore = Math.round(this.progress.score + (victory ? 500 : 0));
    this.progress.score = finalScore;

    if (victory) {
      this.services?.audio.playMissionComplete();
    }

    this.services?.save.recordMissionResult(finalScore, victory).then(() => {
      const best = this.services.save.getData().bestScore;
      this.services.hud.setBestScore(best, this.services.save.getData().missionsCompleted);
    });

    const bestNow = Math.max(finalScore, this.services?.save.getData().bestScore ?? 0);
    this.services?.hud.showEndModal(victory, this.progress, bestNow);
  }

  private triggerDiscovery(topicId: string): void {
    if (this.discoveredThisRun.has(topicId)) return;
    const topic = DISCOVERY_TOPICS[topicId];
    if (!topic) return;

    this.discoveredThisRun.add(topicId);
    this.services?.save.recordDiscovery(topicId);

    // Pause gently and show K-12 explanation dialogue
    this.paused = true;
    this.pointerDown = false;
    this.services?.hud.showDiscovery(topic);
  }

  private triggerShake(duration: number, intensity: number): void {
    this.screenShakeTimer = Math.max(this.screenShakeTimer, duration);
    this.screenShakeIntensity = Math.max(this.screenShakeIntensity, intensity);
  }

  private spawnCallout(x: number, y: number, text: string, color: string): void {
    if (this.callouts.length > 14) {
      const oldest = this.callouts.shift();
      oldest?.text.destroy();
    }
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color,
        stroke: '#041c30',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(22);
    this.callouts.push({ text: t, vy: -34, life: 0, maxLife: 1.25 });
  }

  // ---------- VECTOR VFX & MINIMAP RENDERING ----------

  private renderDynamicWorldFx(): void {
    const pg = this.plumeGfx;
    pg.clear();

    // 1. Billowing glowing turquoise plume canopies & turbulence wind ribbons
    for (const vent of this.vents) {
      const r = vent.def.plumeRadius * (0.94 + Math.sin(vent.plumePulsePhase) * 0.06);
      pg.fillStyle(0x00e5df, 0.13);
      pg.fillCircle(vent.def.x, vent.def.y, r);
      pg.fillStyle(0x4bf9ff, 0.16);
      pg.fillCircle(vent.def.x, vent.def.y, r * 0.65);
      pg.lineStyle(2, 0x00e5df, 0.42);
      pg.strokeCircle(vent.def.x, vent.def.y, r);

      // Turbulence surge telegraph ribbons
      if (vent.surgeActive > 0) {
        pg.lineStyle(3, 0x00ffff, 0.65);
        for (let k = -1; k <= 1; k++) {
          const offset = k * 34;
          const perp = vent.surgeAngle + Math.PI / 2;
          const sx = vent.def.x + Math.cos(perp) * offset;
          const sy = vent.def.y + Math.sin(perp) * offset;
          const ex = sx + Math.cos(vent.surgeAngle) * (r * 0.85);
          const ey = sy + Math.sin(vent.surgeAngle) * (r * 0.85);
          pg.lineBetween(sx, sy, ex, ey);
        }
      }
    }

    // Plume motes
    for (const m of this.motes) {
      const a = m.alpha * (1 - m.life / m.maxLife);
      pg.fillStyle(m.color, a);
      pg.fillCircle(m.x, m.y, m.size);
    }

    // 2. Foreground VFX: Thermal anomaly scan arcs, spectrometer cone, crystal glints, shockwaves
    const fx = this.worldFxGfx;
    fx.clear();

    // Anomaly scan rings & progress arcs
    for (const an of this.anomalies) {
      if (!an.mapped) {
        const ringR = 54 + Math.sin(this.simTime * 3.4) * 5;
        fx.lineStyle(2.5, 0xffca57, 0.7);
        fx.strokeCircle(an.def.x, an.def.y, ringR);

        if (an.progress > 0) {
          fx.lineStyle(5, 0x00f5ee, 0.95);
          fx.beginPath();
          fx.arc(
            an.def.x,
            an.def.y,
            64,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * an.progress,
            false,
          );
          fx.strokePath();
        }
      } else {
        fx.lineStyle(2, 0x00e5df, 0.45);
        fx.strokeCircle(an.def.x, an.def.y, 48);
      }
    }

    // Silica crystal diamond sparkle glints (visual cue so players spot hazards clearly!)
    for (const c of this.crystals) {
      const sparkle = 0.5 + 0.5 * Math.sin(c.glintPhase);
      if (sparkle > 0.25) {
        const len = 10 + sparkle * 14;
        fx.lineStyle(2.2, 0xffffff, 0.85 * sparkle);
        fx.lineBetween(c.x - len, c.y, c.x + len, c.y);
        fx.lineBetween(c.x, c.y - len, c.x, c.y + len);
        fx.lineStyle(1.5, 0x5ffbf1, 0.7 * sparkle);
        fx.lineBetween(c.x - len * 0.6, c.y - len * 0.6, c.x + len * 0.6, c.y + len * 0.6);
        fx.lineBetween(c.x - len * 0.6, c.y + len * 0.6, c.x + len * 0.6, c.y - len * 0.6);
      }
    }

    // Mass Spectrometer intake cone in front of probe
    if (this.screen === 'playing') {
      const coneLen = this.probe.spectrometerHigh ? 105 : 62;
      const coneSpread = this.probe.spectrometerHigh ? 0.48 : 0.3;
      const tipX = this.probe.x + Math.cos(this.probe.angle) * 26;
      const tipY = this.probe.y + Math.sin(this.probe.angle) * 26;
      const leftX = tipX + Math.cos(this.probe.angle - coneSpread) * coneLen;
      const leftY = tipY + Math.sin(this.probe.angle - coneSpread) * coneLen;
      const rightX = tipX + Math.cos(this.probe.angle + coneSpread) * coneLen;
      const rightY = tipY + Math.sin(this.probe.angle + coneSpread) * coneLen;

      fx.fillStyle(0x00f5ee, this.probe.spectrometerHigh ? 0.24 : 0.11);
      fx.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
      fx.lineStyle(this.probe.spectrometerHigh ? 2.5 : 1.5, 0x7afffb, this.probe.spectrometerHigh ? 0.78 : 0.38);
      fx.lineBetween(tipX, tipY, leftX, leftY);
      fx.lineBetween(tipX, tipY, rightX, rightY);

      // Drag waypoint ring when steering by touch/mouse
      if (this.pointerDown) {
        fx.lineStyle(2, 0x00e5df, 0.7);
        fx.strokeCircle(this.pointerWorldX, this.pointerWorldY, 16 + Math.sin(this.simTime * 8) * 3);
      }
    }

    // Shockwaves (Overload Vent & Anomaly Mapped pulses)
    for (const r of this.shockwaves) {
      fx.lineStyle(4, r.color, r.alpha);
      fx.strokeCircle(r.x, r.y, r.radius);
      fx.fillStyle(r.color, r.alpha * 0.14);
      fx.fillCircle(r.x, r.y, r.radius);
    }
  }

  private renderMinimapAndPointers(): void {
    const g = this.hudCanvasGfx;
    g.clear();
    if (this.screen !== 'playing') return;

    const viewW = this.scale.width;
    const viewH = this.scale.height;

    // 1. Directional guide arrow toward nearest unmapped anomaly (or plume in tutorial step 2)
    let targetX: number | null = null;
    let targetY: number | null = null;
    let targetColor = 0xffca57;

    if (this.tutorialStep === 2) {
      const vent = this.vents[0];
      targetX = vent.def.x;
      targetY = vent.def.y;
      targetColor = 0x00f5ee;
    } else {
      let bestDist = Infinity;
      for (const an of this.anomalies) {
        if (an.mapped) continue;
        const d = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, an.def.x, an.def.y);
        if (d < bestDist) {
          bestDist = d;
          targetX = an.def.x;
          targetY = an.def.y;
        }
      }
    }

    if (targetX !== null && targetY !== null) {
      const dist = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, targetX, targetY);
      if (dist > 260) {
        const ang = Math.atan2(targetY - this.probe.y, targetX - this.probe.x);
        const orbitR = Math.min(viewW, viewH) * 0.28;
        const cx = viewW / 2 + Math.cos(ang) * orbitR;
        const cy = viewH / 2 + Math.sin(ang) * orbitR;
        const tipX = cx + Math.cos(ang) * 14;
        const tipY = cy + Math.sin(ang) * 14;
        const lX = cx + Math.cos(ang + 2.4) * 10;
        const lY = cy + Math.sin(ang + 2.4) * 10;
        const rX = cx + Math.cos(ang - 2.4) * 10;
        const rY = cy + Math.sin(ang - 2.4) * 10;
        g.fillStyle(targetColor, 0.92);
        g.fillTriangle(tipX, tipY, lX, lY, rX, rY);
      }
    }

    // 2. Compact South-Pole Vector Minimap (bottom-left on desktop, hidden on very narrow portrait phones to keep clean)
    if (viewW >= 540 && viewH >= 420) {
      const mapW = 148;
      const mapH = 110;
      const mx = 16;
      const my = viewH - mapH - 98;

      g.fillStyle(0x07192c, 0.8);
      g.fillRoundedRect(mx, my, mapW, mapH, 10);
      g.lineStyle(1.5, 0x00e5df, 0.55);
      g.strokeRoundedRect(mx, my, mapW, mapH, 10);

      // Stripes on minimap
      g.lineStyle(2, 0x00d8df, 0.55);
      for (const stripe of TIGER_STRIPES) {
        const p0 = stripe.points[0];
        const pLast = stripe.points[stripe.points.length - 1];
        g.lineBetween(
          mx + (p0.x / WORLD_WIDTH) * mapW,
          my + (p0.y / WORLD_HEIGHT) * mapH,
          mx + (pLast.x / WORLD_WIDTH) * mapW,
          my + (pLast.y / WORLD_HEIGHT) * mapH,
        );
      }

      // Anomalies on minimap
      for (const an of this.anomalies) {
        const ax = mx + (an.def.x / WORLD_WIDTH) * mapW;
        const ay = my + (an.def.y / WORLD_HEIGHT) * mapH;
        g.fillStyle(an.mapped ? 0x00f5ee : 0xffca57, 1);
        g.fillCircle(ax, ay, an.mapped ? 2.5 : 3.5);
      }

      // Probe dot on minimap
      const px = mx + (this.probe.x / WORLD_WIDTH) * mapW;
      const py = my + (this.probe.y / WORLD_HEIGHT) * mapH;
      g.fillStyle(0xffffff, 1);
      g.fillCircle(px, py, 4);
      g.lineStyle(1.5, 0x00f5ee, 1);
      g.strokeCircle(px, py, 6);
    }
  }
}
