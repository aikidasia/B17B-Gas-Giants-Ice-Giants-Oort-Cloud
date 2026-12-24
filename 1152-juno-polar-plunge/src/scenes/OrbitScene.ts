import Phaser from 'phaser';
import { PHASE_NAMES } from '../data/education';
import type {
  ConceptId,
  HudSnapshot,
  InstrumentId,
  InstrumentState,
  ScienceNode,
  ScienceNodeKind,
  ScreenState,
} from '../types';
import type { AudioSystem } from '../systems/audio';
import type { UISystem } from '../systems/ui';

interface ScanWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
}

interface TorusParticle {
  side: -1 | 1;
  offsetAngle: number;
  orbitR: number;
  speed: number;
  size: number;
  color: number;
}

const JUPITER_RADIUS = 132;
const MIN_ORBIT_R = 148;      // Deep cutaway skim (-15,000 km metallic H2 scan depth)
const MAX_ORBIT_R = 338;      // High safe outer orbit
const BELT_INNER_R = 194;     // Safe polar plunge gap sits between 148 and 194!
const BELT_OUTER_R = 286;
const BELT_LAT_LIMIT = 0.48;  // |sin(angle)| < 0.48 is equatorial belt zone
const TOTAL_MISSION_NODES = 12;

export class OrbitScene extends Phaser.Scene {
  private audio!: AudioSystem;
  private ui!: UISystem;

  // Visual layers
  private bgSprite!: Phaser.GameObjects.Image;
  private jupiterSprite!: Phaser.GameObjects.Image;
  private junoSprite!: Phaser.GameObjects.Image;
  private fieldGfx!: Phaser.GameObjects.Graphics;
  private beltGfx!: Phaser.GameObjects.Graphics;
  private auroraGfx!: Phaser.GameObjects.Graphics;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private nodeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private labelObjects: Phaser.GameObjects.Text[] = [];

  // Game State
  private screenState: ScreenState = 'title';
  private paused = false;
  private endlessMode = false;
  private simTime = 0;

  // Juno Orbital Kinematics
  private orbitAngle = -Math.PI / 2; // Start above North Pole
  private orbitRadius = 248;
  private targetRadius = 248;
  private radialVel = 0;
  private junoX = 0;
  private junoY = -248;
  private thrustInput: -1 | 0 | 1 = 0;
  private keyboardThrust: -1 | 0 | 1 = 0;
  private dragActive = false;
  private dragStartDist = 0;
  private dragStartTargetR = 248;

  // Mission Telemetry & Systems
  private score = 0;
  private hull = 100;
  private radiation = 0;
  private nextSpikeThreshold = 42;
  private nodesMapped = 0;
  private phase = 1;
  private puzzlesSolved = 0;
  private overchargeSec = 0;
  private scanCooldown = 0;
  private thrusterSfxTimer = 0;
  private radSfxTimer = 0;
  private hudSyncTimer = 0;
  private safeGapStreak = 0;

  private instruments: InstrumentState = {
    magnetometer: true,
    gravity: true,
    thrusters: true,
  };

  private discovered = new Set<ConceptId>();
  private scienceNodes: ScienceNode[] = [];
  private scanWaves: ScanWave[] = [];
  private callouts: FloatingCallout[] = [];
  private torusParticles: TorusParticle[] = [];

  // Keyboard
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    W: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    R: Phaser.Input.Keyboard.Key;
    L: Phaser.Input.Keyboard.Key;
    M: Phaser.Input.Keyboard.Key;
  };
  private prevGamepadScan = false;
  private prevGamepadRepair = false;

  // Bound resize handler for clean teardown
  private onResizeBound = (gameSize: Phaser.Structs.Size) => {
    this.layoutCamera(gameSize.width, gameSize.height);
  };

  constructor() {
    super({ key: 'OrbitScene' });
  }

  public bindExternalSystems(audio: AudioSystem, ui: UISystem): void {
    this.audio = audio;
    this.ui = ui;
  }

  preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_bg.png');
    this.load.image('jupiter', 'assets/sprites/jupiter_cutaway.png');
    this.load.image('juno', 'assets/sprites/juno_probe.png');
  }

  create(): void {
    // Reset per-run state cleanly
    this.screenState = 'title';
    this.paused = false;
    this.endlessMode = false;
    this.simTime = 0;
    this.labelObjects = [];
    this.scanWaves = [];
    this.callouts = [];
    this.scienceNodes = [];

    // 1. Background image centered on world origin
    this.bgSprite = this.add.image(0, 0, 'space_bg').setDepth(0);

    // 2. Dipole Magnetic Field Lines (behind Jupiter)
    this.fieldGfx = this.add.graphics().setDepth(2);

    // 3. Polar X-Ray Auroras (behind/rim of poles)
    this.auroraGfx = this.add.graphics().setDepth(3);

    // 4. Jupiter Cutaway Centerpiece
    this.jupiterSprite = this.add.image(0, 0, 'jupiter').setDepth(4);
    const jupiterScale = (JUPITER_RADIUS * 2) / 512;
    this.jupiterSprite.setScale(jupiterScale);

    // 5. Equatorial Radiation Torus Rings
    this.beltGfx = this.add.graphics().setDepth(5);

    // 6. Orbital Trajectory Preview & Depth Rings
    this.orbitGfx = this.add.graphics().setDepth(6);

    // 7. Science Targets
    this.nodeGfx = this.add.graphics().setDepth(7);

    // 8. Juno Spacecraft
    this.junoSprite = this.add.image(0, -this.orbitRadius, 'juno').setDepth(9);
    this.junoSprite.setScale(58 / 256);

    // 9. Scan Rings, Thruster Plumes & Sparks
    this.fxGfx = this.add.graphics().setDepth(10);

    // Subtle in-world labels on the cutaway diagram
    this.createWorldLabels();

    // Seed glowing torus particles
    this.torusParticles = [];
    const beltColors = [0xff3b9a, 0xffb020, 0x38e2ff, 0xc084fc];
    for (let i = 0; i < 64; i++) {
      this.torusParticles.push({
        side: i % 2 === 0 ? 1 : -1,
        offsetAngle: Math.random() * Math.PI * 2,
        orbitR: 0.2 + Math.random() * 0.8,
        speed: (0.9 + Math.random() * 1.4) * (i % 2 === 0 ? 1 : -1),
        size: 1.8 + Math.random() * 2.6,
        color: beltColors[i % beltColors.length],
      });
    }

    // Input setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        R: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
        L: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L),
        M: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      };
    }

    // Direct drag-inward / drag-outward steering on canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.paused) return;
      void this.audio.unlockAndStartBgm();
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.dragActive = true;
      this.dragStartDist = Math.hypot(worldPt.x, worldPt.y);
      this.dragStartTargetR = this.targetRadius;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragActive || this.screenState !== 'playing' || this.paused) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const curDist = Math.hypot(worldPt.x, worldPt.y);
      const delta = (curDist - this.dragStartDist) * 0.9;
      this.targetRadius = Phaser.Math.Clamp(this.dragStartTargetR + delta, MIN_ORBIT_R, MAX_ORBIT_R);
    });

    const endDrag = () => {
      this.dragActive = false;
    };
    this.input.on('pointerup', endDrag);
    this.input.on('pointerupoutside', endDrag);

    // Responsive camera layout
    this.layoutCamera(this.scale.width, this.scale.height);
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResizeBound);
    });

    // Draw initial frame immediately for title screen backdrop
    this.updateJunoPosition();
    this.renderSceneLayers();
    this.ui.showTitle();
  }

  private createWorldLabels(): void {
    const style: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#8df5ff',
      stroke: '#050817',
      strokeThickness: 3,
      align: 'center',
    };

    const makeLabel = (x: number, y: number, text: string, color = '#8df5ff') => {
      const t = this.add
        .text(x, y, text, { ...style, color })
        .setOrigin(0.5)
        .setDepth(8)
        .setAlpha(0.82);
      this.labelObjects.push(t);
      return t;
    };

    makeLabel(0, -172, 'NORTH X-RAY AURORA', '#67e8f9');
    makeLabel(0, 172, 'SOUTH X-RAY AURORA', '#67e8f9');
    makeLabel(-242, 0, 'RADIATION\nTORUS', '#ff80c0');
    makeLabel(242, 0, 'RADIATION\nTORUS', '#ff80c0');
    makeLabel(46, -42, 'METALLIC H₂\nDYNAMO', '#a5f3fc');
    makeLabel(168, 22, 'SAFE\nGAP', '#2ef2a5');
    makeLabel(-168, 22, 'SAFE\nGAP', '#2ef2a5');
  }

  private layoutCamera(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    cam.centerOn(0, 0);

    // Fit a 740x740 world stage nicely inside any aspect ratio (desktop, editor pane, portrait/landscape phone)
    const minDim = Math.min(width, height);
    const zoom = Phaser.Math.Clamp(minDim / 730, 0.48, 1.35);
    cam.setZoom(zoom);

    // Scale background to cover full viewport at current zoom
    if (this.bgSprite) {
      const worldW = width / zoom;
      const worldH = height / zoom;
      const scaleX = worldW / 2048;
      const scaleY = worldH / 1024;
      this.bgSprite.setScale(Math.max(scaleX, scaleY) * 1.05);
    }
  }

  // Public API called by UI & window.game
  public startNewMission(skipTutorial = false): void {
    this.screenState = 'playing';
    this.endlessMode = false;
    this.score = 0;
    this.hull = 100;
    this.radiation = 0;
    this.nextSpikeThreshold = 42;
    this.nodesMapped = 0;
    this.phase = 1;
    this.puzzlesSolved = 0;
    this.overchargeSec = 0;
    this.scanCooldown = 0;
    this.safeGapStreak = 0;

    this.orbitAngle = -Math.PI / 2 - 0.15;
    this.orbitRadius = 246;
    this.targetRadius = 246;
    this.radialVel = 0;

    this.instruments = {
      magnetometer: true,
      gravity: true,
      thrusters: true,
    };
    this.discovered.clear();
    this.scanWaves = [];
    this.clearCallouts();
    this.spawnPhaseNodes(1);

    this.ui.showGameplayHud();
    this.syncHud();

    if (!skipTutorial) {
      this.ui.openTutorial(0);
    }
  }

  public enableEndlessMode(): void {
    this.endlessMode = true;
    this.screenState = 'playing';
    this.hull = Math.max(this.hull, 65);
    this.spawnPhaseNodes(3);
    this.syncHud();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public setTouchThrust(dir: -1 | 0 | 1): void {
    this.thrustInput = dir;
  }

  public triggerScan(): void {
    if (this.screenState !== 'playing' || this.paused) return;
    if (this.scanCooldown > 0) return;

    this.scanCooldown = 0.45;
    this.audio.play('scan', { jitter: 0.06 });

    const baseRange = this.instruments.magnetometer ? 86 : 54;
    const scanRange = this.overchargeSec > 0 ? baseRange * 1.32 : baseRange;

    this.scanWaves.push({
      x: this.junoX,
      y: this.junoY,
      radius: 14,
      maxRadius: scanRange,
      alpha: 0.95,
      color: this.overchargeSec > 0 ? 0x2ef2a5 : 0x38e2ff,
    });

    let mappedAny = false;
    for (const node of this.scienceNodes) {
      if (node.scanned) continue;
      const nx = Math.cos(node.angle) * node.radius;
      const ny = Math.sin(node.angle) * node.radius;
      const dist = Math.hypot(nx - this.junoX, ny - this.junoY);
      if (dist <= scanRange) {
        this.completeNodeScan(node, nx, ny);
        mappedAny = true;
      }
    }

    if (!mappedAny) {
      this.spawnCallout(this.junoX, this.junoY - 24, 'PING · NO TARGET IN RANGE', '#9eb9d9');
    }
  }

  private completeNodeScan(node: ScienceNode, nx: number, ny: number): void {
    node.scanned = true;
    node.scanProgress = 1;
    this.nodesMapped += 1;

    let mult = this.overchargeSec > 0 ? 2 : 1;
    if (!this.instruments.gravity && node.kind === 'gravity') {
      mult *= 0.6;
    }
    const gained = Math.round(node.value * mult);
    this.score += gained;

    if (node.kind === 'aurora') {
      this.audio.play('aurora');
      this.unlockConcept('polar_auroras');
    } else if (node.kind === 'dynamo') {
      this.audio.play('discovery');
      this.unlockConcept('metallic_hydrogen');
    } else {
      this.audio.play('discovery');
      this.unlockConcept('fuzzy_core');
    }

    if (this.nodesMapped >= 3) {
      this.unlockConcept('magnetosphere');
    }

    this.spawnCallout(nx, ny - 18, `+${gained} DATA · ${node.label}`, '#2ef2a5');
    if (navigator.vibrate) {
      navigator.vibrate(15);
    }

    // Check phase progression / mission victory
    const remaining = this.scienceNodes.filter((n) => !n.scanned).length;
    if (remaining === 0) {
      if (!this.endlessMode && this.nodesMapped >= TOTAL_MISSION_NODES) {
        this.screenState = 'gameover';
        this.syncHud();
        this.ui.showEndScreen(true, this.buildHudSnapshot());
        return;
      }
      this.phase = Math.min(3, this.phase + 1);
      this.spawnPhaseNodes(this.phase);
      this.spawnCallout(0, -195, PHASE_NAMES[this.phase], '#38e2ff');
    }

    this.syncHud();
  }

  public requestOpenPuzzle(preferred?: InstrumentId): void {
    if (this.screenState !== 'playing') return;
    const degradedList: InstrumentId[] = [];
    if (!this.instruments.magnetometer) degradedList.push('magnetometer');
    if (!this.instruments.gravity) degradedList.push('gravity');
    if (!this.instruments.thrusters) degradedList.push('thrusters');

    const target =
      preferred && !this.instruments[preferred]
        ? preferred
        : degradedList[0] ?? preferred ?? 'magnetometer';

    this.unlockConcept('circuit_vault');
    this.ui.openCircuitPuzzle(target, this.phase);
  }

  public onPuzzleSolved(instrument: InstrumentId): void {
    this.instruments[instrument] = true;
    this.puzzlesSolved += 1;
    this.score += 150;
    this.hull = Math.min(100, this.hull + 16);
    this.radiation = Math.max(0, this.radiation - 35);
    this.overchargeSec = 10.0;
    this.spawnCallout(this.junoX, this.junoY - 26, '⚡ OVERCHARGE +150 DATA!', '#2ef2a5');
    this.syncHud();
  }

  private unlockConcept(id: ConceptId): void {
    if (this.discovered.has(id)) return;
    this.discovered.add(id);
    // Show K-12 educational popup if no other modal is currently open
    if (!this.ui.isModalOpen() && this.screenState === 'playing') {
      this.ui.showDiscovery(id);
    }
    this.syncHud();
  }

  private spawnPhaseNodes(phase: number): void {
    const specs: Array<{ kind: ScienceNodeKind; angle: number; radius: number; label: string; value: number }> =
      phase === 1
        ? [
            { kind: 'aurora', angle: -Math.PI / 2 + 0.22, radius: 174, label: 'NORTH X-RAY AURORA', value: 110 },
            { kind: 'aurora', angle: Math.PI / 2 - 0.18, radius: 174, label: 'SOUTH X-RAY AURORA', value: 110 },
            { kind: 'dynamo', angle: 0.12, radius: 168, label: 'METALLIC H₂ DYNAMO', value: 140 },
            { kind: 'dynamo', angle: Math.PI - 0.14, radius: 168, label: 'DYNAMO FLUX NODE', value: 140 },
          ]
        : phase === 2
        ? [
            { kind: 'dynamo', angle: -0.08, radius: 162, label: 'EQUATORIAL DYNAMO', value: 160 },
            { kind: 'gravity', angle: Math.PI + 0.06, radius: 160, label: 'GRAVITY ANOMALY', value: 170 },
            { kind: 'aurora', angle: -Math.PI / 2 - 0.22, radius: 166, label: 'POLAR STORM RIBBON', value: 130 },
            { kind: 'gravity', angle: Math.PI / 2 + 0.2, radius: 168, label: 'SOUTH GRAVITY WELL', value: 150 },
          ]
        : [
            { kind: 'gravity', angle: 0.04, radius: 156, label: '15,000 KM FUZZY CORE', value: 210 },
            { kind: 'dynamo', angle: Math.PI - 0.05, radius: 156, label: 'DEEP DYNAMO CURRENT', value: 200 },
            { kind: 'aurora', angle: -Math.PI / 2 + 0.1, radius: 160, label: 'X-RAY AURORA CORE', value: 175 },
            { kind: 'gravity', angle: Math.PI / 2 - 0.08, radius: 158, label: 'CORE MASS HARMONIC', value: 210 },
          ];

    this.scienceNodes = specs.map((s, idx) => ({
      id: `p${phase}_n${idx}_${Date.now()}`,
      kind: s.kind,
      angle: s.angle,
      radius: s.radius,
      scanned: false,
      scanProgress: 0,
      pulsePhase: idx * 1.4,
      label: s.label,
      value: s.value,
    }));
  }

  private isPointInRadiationBelt(angle: number, radius: number): boolean {
    return Math.abs(Math.sin(angle)) < BELT_LAT_LIMIT && radius >= BELT_INNER_R && radius <= BELT_OUTER_R;
  }

  private isPointInSafeGap(angle: number, radius: number): boolean {
    return Math.abs(Math.sin(angle)) < BELT_LAT_LIMIT && radius < BELT_INNER_R;
  }

  // Deterministic simulation tick (used by both Phaser update and window.game.sim)
  public stepSimulation(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.simTime += clampedDt;

    // Gentle ambient orbit on title screen
    if (this.screenState === 'title') {
      this.orbitAngle += clampedDt * 0.42;
      this.orbitRadius = 225 + Math.sin(this.simTime * 0.7) * 42;
      this.updateJunoPosition();
      this.renderSceneLayers();
      return;
    }

    if (this.screenState !== 'playing' || this.paused) {
      this.renderSceneLayers();
      return;
    }

    // Cooldowns & Overcharge
    if (this.scanCooldown > 0) this.scanCooldown = Math.max(0, this.scanCooldown - clampedDt);
    if (this.overchargeSec > 0) this.overchargeSec = Math.max(0, this.overchargeSec - clampedDt);
    if (this.thrusterSfxTimer > 0) this.thrusterSfxTimer = Math.max(0, this.thrusterSfxTimer - clampedDt);
    if (this.radSfxTimer > 0) this.radSfxTimer = Math.max(0, this.radSfxTimer - clampedDt);

    // Combine keyboard + touch + gamepad thrust
    const activeThrust = this.keyboardThrust !== 0 ? this.keyboardThrust : this.thrustInput;
    const thrustRate = this.instruments.thrusters ? 135 : 80;

    if (activeThrust !== 0) {
      this.targetRadius = Phaser.Math.Clamp(
        this.targetRadius + activeThrust * thrustRate * clampedDt,
        MIN_ORBIT_R,
        MAX_ORBIT_R
      );
      if (this.thrusterSfxTimer <= 0) {
        this.audio.play('thruster', { volume: 0.35, jitter: 0.08 });
        this.thrusterSfxTimer = 0.24;
      }
    }

    // Smooth radial spring toward targetRadius
    const springK = this.instruments.thrusters ? 7.5 : 4.2;
    const diff = this.targetRadius - this.orbitRadius;
    this.radialVel += diff * springK * clampedDt;
    this.radialVel *= Math.pow(0.08, clampedDt);
    this.orbitRadius = Phaser.Math.Clamp(this.orbitRadius + this.radialVel * clampedDt, MIN_ORBIT_R, MAX_ORBIT_R);

    // Kepler-inspired angular speed (faster when diving deep near Jupiter!)
    const speedFactor = Math.pow(235 / this.orbitRadius, 1.15);
    const angularSpeed = 0.56 * speedFactor;
    this.orbitAngle += angularSpeed * clampedDt;
    this.updateJunoPosition();

    // Radiation Belt & Safe Plunge Gap checks
    const inBelt = this.isPointInRadiationBelt(this.orbitAngle, this.orbitRadius);
    const inGap = this.isPointInSafeGap(this.orbitAngle, this.orbitRadius);

    if (inBelt) {
      this.safeGapStreak = 0;
      const shieldMult = this.overchargeSec > 0 ? 0.2 : 1.0;
      this.radiation = Math.min(100, this.radiation + 26 * shieldMult * clampedDt);
      this.hull = Math.max(0, this.hull - 11.5 * shieldMult * clampedDt);

      if (this.radSfxTimer <= 0) {
        this.audio.play('radiation', { volume: 0.55, jitter: 0.1 });
        this.radSfxTimer = 0.38;
      }

      if (!this.discovered.has('radiation_belts') && this.radiation > 18) {
        this.unlockConcept('radiation_belts');
      }

      // Trigger instrument degradation on radiation spike thresholds
      if (this.radiation >= this.nextSpikeThreshold && this.overchargeSec <= 0) {
        this.triggerRadiationSpike();
        this.nextSpikeThreshold = Math.min(95, this.nextSpikeThreshold + 28);
      }
    } else {
      // Cool down radiation when clear of the belts
      this.radiation = Math.max(0, this.radiation - 9.5 * clampedDt);
      if (this.radiation < 25) {
        this.nextSpikeThreshold = 42;
      }
      if (inGap) {
        this.safeGapStreak += clampedDt;
        if (this.safeGapStreak > 1.2 && !this.discovered.has('radiation_belts')) {
          this.unlockConcept('radiation_belts');
        }
      }
    }

    // Check Hull Failure
    if (this.hull <= 0) {
      this.hull = 0;
      this.screenState = 'gameover';
      this.syncHud();
      this.ui.showEndScreen(false, this.buildHudSnapshot());
      return;
    }

    // Update Scan Waves
    for (let i = this.scanWaves.length - 1; i >= 0; i--) {
      const w = this.scanWaves[i];
      w.radius += 260 * clampedDt;
      w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);
      if (w.radius >= w.maxRadius) {
        this.scanWaves.splice(i, 1);
      }
    }

    // Update Floating Callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life += clampedDt;
      c.y += c.vy * clampedDt;
      c.text.setPosition(c.x, c.y);
      c.text.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
      if (c.life >= c.maxLife) {
        c.text.destroy();
        this.callouts.splice(i, 1);
      }
    }

    // Update HUD at ~12 Hz for smooth readouts without DOM thrashing
    this.hudSyncTimer += clampedDt;
    if (this.hudSyncTimer >= 0.08) {
      this.hudSyncTimer = 0;
      this.syncHud();
    }

    this.renderSceneLayers();
  }

  private triggerRadiationSpike(): void {
    const candidates: InstrumentId[] = [];
    if (this.instruments.magnetometer) candidates.push('magnetometer');
    if (this.instruments.gravity) candidates.push('gravity');
    if (this.instruments.thrusters) candidates.push('thrusters');
    if (candidates.length === 0) return;

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    this.instruments[chosen] = false;
    this.cameras.main.shake(220, 0.008);
    this.spawnCallout(this.junoX, this.junoY - 26, `⚡ RADIATION SPIKE! ${chosen.toUpperCase()} DEGRADED`, '#ff3b9a');
    this.syncHud();
  }

  private updateJunoPosition(): void {
    this.junoX = Math.cos(this.orbitAngle) * this.orbitRadius;
    this.junoY = Math.sin(this.orbitAngle) * this.orbitRadius;
    this.junoSprite.setPosition(this.junoX, this.junoY);
    // Tangent direction of counterclockwise orbit
    this.junoSprite.setRotation(this.orbitAngle + Math.PI / 2);
  }

  private spawnCallout(x: number, y: number, msg: string, color: string): void {
    const text = this.add
      .text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color,
        stroke: '#050817',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(12);
    this.callouts.push({ x, y, vy: -26, text, life: 0, maxLife: 1.55 });
  }

  private clearCallouts(): void {
    this.callouts.forEach((c) => c.text.destroy());
    this.callouts = [];
  }

  private renderSceneLayers(): void {
    this.drawMagneticFieldLines();
    this.drawPolarAuroras();
    this.drawRadiationBelts();
    this.drawOrbitPreview();
    this.drawScienceNodes();
    this.drawEffects();
  }

  private drawMagneticFieldLines(): void {
    const g = this.fieldGfx;
    g.clear();
    const mapRatio = Math.min(1, this.nodesMapped / TOTAL_MISSION_NODES);
    const baseAlpha = 0.24 + mapRatio * 0.36;

    const shells = [195, 255, 325, 395];
    for (let s = 0; s < shells.length; s++) {
      const L = shells[s];
      const pulse = 0.75 + 0.25 * Math.sin(this.simTime * 1.8 - s * 0.9);
      const color = s % 2 === 0 ? 0x38e2ff : 0x6366f1;
      g.lineStyle(1.4 + mapRatio * 0.8, color, baseAlpha * pulse);

      for (const side of [-1, 1]) {
        g.beginPath();
        const steps = 36;
        for (let i = 0; i <= steps; i++) {
          const lat = -Math.PI / 2 + (Math.PI * i) / steps;
          const r = L * Math.cos(lat) * Math.cos(lat);
          if (r < JUPITER_RADIUS * 0.86) continue;
          const x = side * r * Math.cos(lat);
          const y = r * Math.sin(lat);
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.strokePath();
      }
    }
  }

  private drawPolarAuroras(): void {
    const g = this.auroraGfx;
    g.clear();
    const poles = [-1, 1];
    const ribbonColors = [0x38e2ff, 0x2ef2a5, 0xa855f7];

    for (const pole of poles) {
      for (let layer = 0; layer < 3; layer++) {
        const alpha = 0.26 + 0.14 * Math.sin(this.simTime * 3.1 + layer * 1.7 + pole);
        g.lineStyle(4.5 - layer, ribbonColors[layer], alpha);
        g.beginPath();
        const spread = 0.42 + layer * 0.08;
        const steps = 20;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const a = pole * (Math.PI / 2) + (t - 0.5) * spread * 2;
          const wave = Math.sin(t * Math.PI * 3 + this.simTime * 4.2 + layer) * 6;
          const r = JUPITER_RADIUS + 8 + layer * 8 + wave * Math.sin(t * Math.PI);
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.strokePath();
      }
    }
  }

  private drawRadiationBelts(): void {
    const g = this.beltGfx;
    g.clear();

    const pulse = 0.82 + 0.18 * Math.sin(this.simTime * 3.5);
    const centerR = (BELT_INNER_R + BELT_OUTER_R) / 2;
    const halfThick = (BELT_OUTER_R - BELT_INNER_R) / 2;

    // Draw left and right glowing equatorial radiation torus lobes
    for (const side of [-1, 1]) {
      const cx = side * centerR;
      // Outer magenta-amber glow
      g.fillStyle(0xff3b9a, 0.16 * pulse);
      g.fillEllipse(cx, 0, halfThick * 2.15, 195);

      g.fillStyle(0xffb020, 0.18 * pulse);
      g.fillEllipse(cx, 0, halfThick * 1.45, 138);

      g.lineStyle(2, 0xff3b9a, 0.52 * pulse);
      g.strokeEllipse(cx, 0, halfThick * 2.05, 188);

      g.lineStyle(1.4, 0xffb020, 0.45);
      g.strokeEllipse(cx, 0, halfThick * 1.25, 120);
    }

    // Subtle translucent equatorial ring band connecting the torus across Jupiter
    g.lineStyle(1.5, 0xff3b9a, 0.24);
    g.strokeEllipse(0, 0, BELT_OUTER_R * 2, 54);
    g.lineStyle(1.2, 0x38e2ff, 0.22);
    g.strokeEllipse(0, 0, BELT_INNER_R * 2, 34);

    // Swirling charged particles inside the torus lobes
    for (const p of this.torusParticles) {
      const a = p.offsetAngle + this.simTime * p.speed;
      const cx = p.side * centerR + Math.cos(a) * halfThick * 0.85 * p.orbitR;
      const cy = Math.sin(a) * 84 * p.orbitR;
      g.fillStyle(p.color, 0.72);
      g.fillCircle(cx, cy, p.size);
    }
  }

  private drawOrbitPreview(): void {
    const g = this.orbitGfx;
    g.clear();

    // Subtle safe-plunge corridor ring
    g.lineStyle(1.2, 0x2ef2a5, 0.24);
    g.strokeCircle(0, 0, (MIN_ORBIT_R + BELT_INNER_R) / 2);

    // Dashed predicted trajectory arc ahead of Juno (~105 degrees)
    const segments = 26;
    const arcSpan = 1.85;
    for (let i = 0; i < segments; i += 2) {
      const a1 = this.orbitAngle + (i / segments) * arcSpan;
      const a2 = this.orbitAngle + ((i + 1) / segments) * arcSpan;
      const r1 = Phaser.Math.Linear(this.orbitRadius, this.targetRadius, Math.min(1, i / 8));
      const r2 = Phaser.Math.Linear(this.orbitRadius, this.targetRadius, Math.min(1, (i + 1) / 8));

      const danger = this.isPointInRadiationBelt(a1, r1);
      const color = danger ? 0xff3b9a : this.overchargeSec > 0 ? 0x2ef2a5 : 0x38e2ff;
      const alpha = (1 - i / segments) * 0.85;
      g.lineStyle(danger ? 3.2 : 2.2, color, alpha);
      g.beginPath();
      g.moveTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
      g.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2);
      g.strokePath();
    }
  }

  private drawScienceNodes(): void {
    const g = this.nodeGfx;
    g.clear();
    if (this.screenState === 'title') return;

    for (const node of this.scienceNodes) {
      if (node.scanned) continue;
      const nx = Math.cos(node.angle) * node.radius;
      const ny = Math.sin(node.angle) * node.radius;
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 4.2 + node.pulsePhase);

      const color =
        node.kind === 'aurora' ? 0x2ef2a5 : node.kind === 'dynamo' ? 0x38e2ff : 0xfbbf24;

      // Outer expanding beacon ring
      g.lineStyle(2, color, 0.35 + 0.45 * (1 - pulse));
      g.strokeCircle(nx, ny, 12 + pulse * 14);

      // Inner diamond/core
      g.fillStyle(color, 0.9);
      g.fillCircle(nx, ny, 6.5);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(nx, ny, 2.8);

      // Highlight if Juno is within scan range
      const scanRange = (this.instruments.magnetometer ? 86 : 54) * (this.overchargeSec > 0 ? 1.32 : 1);
      if (Math.hypot(nx - this.junoX, ny - this.junoY) <= scanRange) {
        g.lineStyle(2.5, 0xffffff, 0.85);
        g.strokeCircle(nx, ny, 21);
      }
    }
  }

  private drawEffects(): void {
    const g = this.fxGfx;
    g.clear();

    // Expanding Magnetometer scan rings
    for (const w of this.scanWaves) {
      g.lineStyle(3, w.color, w.alpha);
      g.strokeCircle(w.x, w.y, w.radius);
      g.fillStyle(w.color, w.alpha * 0.14);
      g.fillCircle(w.x, w.y, w.radius);
    }

    // Overcharge protective cyan shield around Juno
    if (this.overchargeSec > 0 && this.screenState === 'playing') {
      const pulse = 0.65 + 0.35 * Math.sin(this.simTime * 10);
      g.lineStyle(2.5, 0x2ef2a5, 0.75 * pulse);
      g.strokeCircle(this.junoX, this.junoY, 34);
      g.fillStyle(0x38e2ff, 0.12 * pulse);
      g.fillCircle(this.junoX, this.junoY, 34);
    }

    // Radiation sparks if inside equatorial belt
    if (this.screenState === 'playing' && this.isPointInRadiationBelt(this.orbitAngle, this.orbitRadius)) {
      g.lineStyle(2, 0xff3b9a, 0.85);
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * Math.PI * 2;
        g.beginPath();
        g.moveTo(this.junoX, this.junoY);
        g.lineTo(this.junoX + Math.cos(a) * 28, this.junoY + Math.sin(a) * 28);
        g.strokePath();
      }
    }

    // Thruster exhaust plume when adjusting orbit
    const activeThrust = this.keyboardThrust !== 0 ? this.keyboardThrust : this.thrustInput;
    if (this.screenState === 'playing' && activeThrust !== 0) {
      // Plume points opposite radial thrust
      const plumeAngle = activeThrust < 0 ? this.orbitAngle : this.orbitAngle + Math.PI;
      const px = this.junoX + Math.cos(plumeAngle) * 26;
      const py = this.junoY + Math.sin(plumeAngle) * 26;
      g.lineStyle(4, 0x38e2ff, 0.85);
      g.beginPath();
      g.moveTo(this.junoX, this.junoY);
      g.lineTo(px, py);
      g.strokePath();
    }
  }

  private pollGamepad(): void {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const axisY = pad.axes?.[1] ?? 0;
    if (axisY < -0.35 || pad.buttons?.[12]?.pressed) {
      this.keyboardThrust = 1;
    } else if (axisY > 0.35 || pad.buttons?.[13]?.pressed) {
      this.keyboardThrust = -1;
    }

    const scanBtn = Boolean(pad.buttons?.[0]?.pressed);
    if (scanBtn && !this.prevGamepadScan) {
      this.triggerScan();
    }
    this.prevGamepadScan = scanBtn;

    const repairBtn = Boolean(pad.buttons?.[1]?.pressed || pad.buttons?.[2]?.pressed);
    if (repairBtn && !this.prevGamepadRepair) {
      this.requestOpenPuzzle();
    }
    this.prevGamepadRepair = repairBtn;
  }

  update(_time: number, delta: number): void {
    // Poll keyboard controls
    this.keyboardThrust = 0;
    if (this.screenState === 'playing' && !this.paused && this.cursors && this.keys) {
      if (this.cursors.up.isDown || this.keys.W.isDown) {
        this.keyboardThrust = 1;
      } else if (this.cursors.down.isDown || this.keys.S.isDown) {
        this.keyboardThrust = -1;
      }

      if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
        void this.audio.unlockAndStartBgm();
        this.triggerScan();
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
        this.requestOpenPuzzle();
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.L)) {
        this.ui.openMissionLog();
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.M)) {
        this.audio.toggleMute();
      }
      this.pollGamepad();
    }

    this.stepSimulation(delta / 1000);
  }

  public buildHudSnapshot(): HudSnapshot {
    // Convert orbitRadius (148..338) to intuitive Depth/Altitude (-15,000 km cutaway depth up to +42,000 km altitude)
    const norm = (this.orbitRadius - MIN_ORBIT_R) / (MAX_ORBIT_R - MIN_ORBIT_R);
    const depthKm = -15000 + norm * 57000;
    const velocityKms = 34 + (1 - norm) * 24.5; // ~58.5 km/s at perijove (real Juno!)

    return {
      screen: this.screenState,
      score: this.score,
      hull: this.hull,
      radiation: this.radiation,
      mapProgress: Math.min(100, (this.nodesMapped / TOTAL_MISSION_NODES) * 100),
      nodesMapped: this.nodesMapped,
      totalNodes: TOTAL_MISSION_NODES,
      phase: this.phase,
      phaseName: PHASE_NAMES[this.phase] ?? PHASE_NAMES[3],
      depthKm,
      velocityKms,
      instruments: { ...this.instruments },
      overchargeSec: this.overchargeSec,
      puzzlesSolved: this.puzzlesSolved,
      discoveredConcepts: Array.from(this.discovered),
      inRadiationBelt: this.isPointInRadiationBelt(this.orbitAngle, this.orbitRadius),
      inSafePlungeGap: this.isPointInSafeGap(this.orbitAngle, this.orbitRadius),
    };
  }

  private syncHud(): void {
    if (this.ui) {
      this.ui.updateHud(this.buildHudSnapshot());
    }
  }

  public getDebugState() {
    const snap = this.buildHudSnapshot();
    return {
      screen: this.screenState,
      score: this.score,
      lives: Math.ceil(this.hull / 25),
      player: {
        x: Math.round(this.junoX),
        y: Math.round(this.junoY),
        radius: Math.round(this.orbitRadius),
        angle: Number(this.orbitAngle.toFixed(2)),
      },
      hull: Math.round(this.hull),
      radiation: Math.round(this.radiation),
      mapProgress: Math.round(snap.mapProgress),
      phase: this.phase,
      puzzlesSolved: this.puzzlesSolved,
      discoveredCount: this.discovered.size,
    };
  }
}
