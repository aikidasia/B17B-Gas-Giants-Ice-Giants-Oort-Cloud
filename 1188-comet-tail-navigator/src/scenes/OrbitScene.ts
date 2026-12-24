import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from '../audioManager';
import {
  advanceOrbitAngle,
  alignmentPercent,
  angleDiff,
  CometKinematics,
  computeOrbitGeometry,
  evaluateCometKinematics,
  getOrbitPoint,
  OrbitGeometry,
  wrapAngleSigned,
} from '../orbitPhysics';
import { COMA_MOLECULES, SCIENCE_CONCEPTS } from '../scienceData';
import {
  ConceptId,
  FlareState,
  GameScreen,
  GameSnapshot,
  OrbitalPhase,
  PuzzleState,
  SavedProfile,
  SpectrumMolecule,
  TutorialStepInfo,
} from '../types';
import { UIManager } from '../uiManager';

interface TailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'ion' | 'dust';
}

interface SolarWindStreak {
  angle: number;
  dist: number;
  speed: number;
  length: number;
  alpha: number;
}

interface SpectrumNode {
  id: number;
  orbitE: number;
  radialOffset: number;
  molecule: SpectrumMolecule;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
  collected: boolean;
  scanCharge: number; // 0..1 when auto-scanning via locked tails
  pulsePhase: number;
}

interface FloatingText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

const DEFAULT_PROFILE: SavedProfile = {
  schemaVersion: 1,
  highScore: 0,
  bestSpectra: 0,
  completedMissions: 0,
};

const MAX_ORBITS = 3;

export class OrbitScene extends Phaser.Scene {
  private audio!: GameAudio;
  private ui!: UIManager;

  private geom!: OrbitGeometry;
  private bgImage!: Phaser.GameObjects.Image;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private windGfx!: Phaser.GameObjects.Graphics;
  private flareGfx!: Phaser.GameObjects.Graphics;
  private tailGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private uiCanvasGfx!: Phaser.GameObjects.Graphics;

  private sunSprite!: Phaser.GameObjects.Image;
  private cometSprite!: Phaser.GameObjects.Image;

  private periLabel!: Phaser.GameObjects.Text;
  private apheLabel!: Phaser.GameObjects.Text;
  private motionLabel!: Phaser.GameObjects.Text;
  private ionHandleLabel!: Phaser.GameObjects.Text;
  private dustHandleLabel!: Phaser.GameObjects.Text;

  // Game State
  private screen: GameScreen = 'title';
  private pausedByModal = false;
  private manualPaused = false;
  private score = 0;
  private profile: SavedProfile = { ...DEFAULT_PROFILE };
  private integrity = 100;
  private orbitNumber = 1;
  private prevOrbitE = Math.PI * 0.42;
  private orbitE = Math.PI * 0.42; // Starts on Inbound approach (top-right moving toward left perihelion)
  private prevPhase: OrbitalPhase = 'inbound';
  private simTime = 0;
  private solarWindGustOffset = 0;

  // Player-controlled tail angles (radians)
  private playerIonAngle = 0;
  private playerDustAngle = 0;
  private activeDrag: 'ion' | 'dust' | null = null;
  private ionHandlePos = { x: 0, y: 0 };
  private dustHandlePos = { x: 0, y: 0 };
  private ionLockedPrev = false;
  private dustLockedPrev = false;

  // Interactive Tutorial (0 = inactive/complete, 1..4 = active steps)
  private tutorialStep = 0;
  private tutorialHoldTimer = 0;

  // Educational Concepts unlocked & queue
  private seenConcepts = new Set<ConceptId>();
  private conceptQueue: ConceptId[] = [];
  private activeConcept: ConceptId | null = null;

  // Spectra collectibles
  private spectraNodes: SpectrumNode[] = [];
  private nextSpectrumId = 1;
  private collectedMolecules: SpectrumMolecule[] = [];
  private spectraCollected = 0;

  // Perihelion Timed Vector Puzzle
  private puzzle: PuzzleState = {
    active: false,
    timeRemaining: 0,
    totalTime: 14,
    lockProgress: 0,
    completedThisOrbit: false,
  };
  private puzzlesCompleted = 0;

  // Magnetic Solar Flare
  private flare: FlareState = {
    phase: 'idle',
    timer: 14,
    waveRadius: 0,
    maxRadius: 900,
    hasHitComet: false,
  };

  // Particles & ambient streaks
  private particles: TailParticle[] = [];
  private windStreaks: SolarWindStreak[] = [];
  private floatingTexts: FloatingText[] = [];
  private particleEmitAccum = 0;
  private hudSyncAccum = 0;
  private scoreTickAccum = 0;

  // Keyboard cursors
  private keys!: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    j: Phaser.Input.Keyboard.Key;
    l: Phaser.Input.Keyboard.Key;
  };

  private lastKinematics!: CometKinematics;

  constructor() {
    super({ key: 'OrbitScene' });
  }

  init(): void {
    this.screen = 'title';
    this.pausedByModal = false;
    this.manualPaused = false;
    this.activeDrag = null;
    this.particles = [];
    this.floatingTexts = [];
    this.spectraNodes = [];
    this.collectedMolecules = [];
    this.seenConcepts.clear();
    this.conceptQueue = [];
    this.activeConcept = null;
  }

  preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_bg.png');
    this.load.image('sun', 'assets/sprites/sun.png');
    this.load.image('comet_nucleus', 'assets/sprites/comet_nucleus.png');
    this.load.image('spectrum_sample', 'assets/sprites/spectrum_sample.png');
  }

  create(): void {
    this.audio = new GameAudio();
    void this.audio.preload();

    this.ui = new UIManager({
      onStart: () => this.startMission(),
      onSkipTutorial: () => this.skipTutorial(),
      onFinishTutorial: () => this.finishTutorial(),
      onDismissConcept: () => this.dismissConceptModal(),
      onToggleGuide: (open) => this.toggleFieldGuide(open),
      onToggleMute: () => this.audio.toggleMute(),
      onRestart: () => this.startMission(),
    });
    this.ui.setMutedState(this.audio.isMuted());

    // Load saved profile asynchronously
    void loadState<SavedProfile>('comet_profile_v1', DEFAULT_PROFILE).then((saved) => {
      if (saved && typeof saved === 'object') {
        this.profile = {
          schemaVersion: 1,
          highScore: Number.isFinite(saved.highScore) ? saved.highScore : 0,
          bestSpectra: Number.isFinite(saved.bestSpectra) ? saved.bestSpectra : 0,
          completedMissions: Number.isFinite(saved.completedMissions) ? saved.completedMissions : 0,
        };
        if (this.screen === 'title') {
          this.ui.showTitle(this.profile.highScore);
        }
      }
    });

    // Background image
    this.bgImage = this.add.image(0, 0, 'space_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Layered Graphics objects
    this.windGfx = this.add.graphics().setDepth(1);
    this.orbitGfx = this.add.graphics().setDepth(2);
    this.flareGfx = this.add.graphics().setDepth(3);
    this.tailGfx = this.add.graphics().setDepth(4);
    this.particleGfx = this.add.graphics().setDepth(5);

    // Sprites
    this.sunSprite = this.add.image(0, 0, 'sun').setDepth(6);
    this.cometSprite = this.add.image(0, 0, 'comet_nucleus').setDepth(9);

    // Interactive vector handle graphics & canvas labels
    this.uiCanvasGfx = this.add.graphics().setDepth(10);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      color: '#cfe7ff',
      stroke: '#040a18',
      strokeThickness: 3,
    };

    this.periLabel = this.add.text(0, 0, 'PERIHELION', {
      ...labelStyle,
      color: '#ffcb66',
    }).setOrigin(0.5, 0).setDepth(7);

    this.apheLabel = this.add.text(0, 0, 'APHELION', {
      ...labelStyle,
      color: '#88b4e6',
    }).setOrigin(0.5, 0).setDepth(7);

    this.motionLabel = this.add.text(0, 0, 'MOTION', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#9ef5c7',
      stroke: '#040a18',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.ionHandleLabel = this.add.text(0, 0, 'ION', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#e8fbff',
      stroke: '#06203c',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5).setDepth(11);

    this.dustHandleLabel = this.add.text(0, 0, 'DUST', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#fff6df',
      stroke: '#3a2204',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5).setDepth(11);

    // Initialize ambient solar wind streaks
    this.initWindStreaks();

    // Keyboard bindings
    if (this.input.keyboard) {
      this.keys = {
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        j: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J),
        l: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L),
      };
    }

    // Direct Pointer / Touch Drag Controls
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.handlePointerDown(pointer));
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => this.handlePointerMove(pointer));
    this.input.on('pointerup', () => {
      this.activeDrag = null;
    });

    // Responsive Layout
    this.applyLayout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    // Initialize attract-mode kinematics on title screen
    this.lastKinematics = evaluateCometKinematics(this.geom, this.orbitE, 0);
    this.playerIonAngle = this.lastKinematics.targetIonAngle;
    this.playerDustAngle = this.lastKinematics.targetDustAngle;

    this.ui.showTitle(this.profile.highScore);
    this.renderFrame();
  }

  private initWindStreaks(): void {
    this.windStreaks = [];
    for (let i = 0; i < 36; i++) {
      this.windStreaks.push({
        angle: (i / 36) * Math.PI * 2 + (Math.random() - 0.5) * 0.14,
        dist: 45 + Math.random() * 520,
        speed: 55 + Math.random() * 55,
        length: 18 + Math.random() * 26,
        alpha: 0.12 + Math.random() * 0.16,
      });
    }
  }

  private applyLayout(width: number, height: number): void {
    this.geom = computeOrbitGeometry(width, height);

    // Cover background cleanly
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Position Sun
    this.sunSprite
      .setPosition(this.geom.sunX, this.geom.sunY)
      .setScale(0.36 * this.geom.scale);

    // Comet base scale
    this.cometSprite.setScale(0.22 * this.geom.scale);

    // Perihelion & Aphelion labels
    this.periLabel.setPosition(this.geom.perihelionX, this.geom.perihelionY + 26 * this.geom.scale);
    this.apheLabel.setPosition(this.geom.aphelionX, this.geom.aphelionY + 22 * this.geom.scale);

    this.flare.maxRadius = Math.hypot(width, height) * 0.85;

    // Reposition active spectra nodes to match new orbit geometry
    for (const node of this.spectraNodes) {
      if (!node.collected) {
        const pt = this.getSpectrumPosition(node);
        node.sprite.setPosition(pt.x, pt.y).setScale(0.15 * this.geom.scale);
        node.ring.setPosition(pt.x, pt.y);
        node.label.setPosition(pt.x, pt.y + 22 * this.geom.scale);
      }
    }
  }

  // ---- Public Control API (also wired to window.game) ----

  public startMission(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('click');

    this.screen = 'playing';
    this.pausedByModal = false;
    this.manualPaused = false;
    this.score = 0;
    this.integrity = 100;
    this.orbitNumber = 1;
    this.orbitE = Math.PI * 0.45; // Inbound approach
    this.prevOrbitE = this.orbitE;
    this.prevPhase = 'inbound';
    this.simTime = 0;
    this.solarWindGustOffset = 0;
    this.spectraCollected = 0;
    this.collectedMolecules = [];
    this.puzzlesCompleted = 0;
    this.particles = [];
    this.clearSpectraNodes();
    this.seenConcepts.clear();
    this.conceptQueue = [];
    this.activeConcept = null;

    this.puzzle = {
      active: false,
      timeRemaining: 0,
      totalTime: 14,
      lockProgress: 0,
      completedThisOrbit: false,
    };

    this.flare = {
      phase: 'idle',
      timer: 16,
      waveRadius: 0,
      maxRadius: Math.hypot(this.geom.width, this.geom.height) * 0.85,
      hasHitComet: false,
    };

    this.lastKinematics = evaluateCometKinematics(this.geom, this.orbitE, 0);

    // Start Interactive Tutorial Step 1 with both handles clearly visible inside the viewport
    this.tutorialStep = 1;
    this.tutorialHoldTimer = 0;
    this.playerIonAngle = wrapAngleSigned(this.lastKinematics.targetIonAngle + 0.72);
    this.playerDustAngle = wrapAngleSigned(this.lastKinematics.targetDustAngle + 0.95);
    this.ionLockedPrev = false;
    this.dustLockedPrev = false;

    this.ui.showPlaying();
    this.ui.showTutorialStep(this.getTutorialStepInfo(1));
    this.syncHUD();
  }

  public skipTutorial(): void {
    this.audio.playSfx('click');
    this.finishTutorial();
  }

  private finishTutorial(): void {
    this.tutorialStep = 0;
    this.ui.showTutorialStep(null);
    this.seenConcepts.add('ion_tail');
    this.seenConcepts.add('dust_tail');
    this.seenConcepts.add('solar_wind');
    this.seenConcepts.add('photon_pressure');
    this.spawnOrbitSpectra();
    this.syncHUD();
  }

  public triggerFlareNow(): void {
    if (this.screen !== 'playing') return;
    this.flare.phase = 'warning';
    this.flare.timer = 2.4;
    this.flare.waveRadius = 35 * this.geom.scale;
    this.flare.hasHitComet = false;
    this.audio.playSfx('flare_warn');
    this.queueConcept('solar_flare');
  }

  public setPaused(paused: boolean): void {
    this.manualPaused = paused;
  }

  private toggleFieldGuide(open: boolean): void {
    this.audio.playSfx('click');
    if (open) {
      this.pausedByModal = true;
      this.ui.showFieldGuide(Array.from(this.seenConcepts), this.collectedMolecules);
    } else {
      this.ui.hideFieldGuide();
      this.pausedByModal = this.activeConcept !== null;
    }
  }

  private queueConcept(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    this.conceptQueue.push(id);
    if (!this.activeConcept && this.screen === 'playing') {
      this.showNextConcept();
    }
  }

  private showNextConcept(): void {
    if (this.conceptQueue.length === 0) {
      this.activeConcept = null;
      this.pausedByModal = false;
      return;
    }
    const nextId = this.conceptQueue.shift()!;
    this.activeConcept = nextId;
    this.pausedByModal = true;
    this.ui.showConceptModal(SCIENCE_CONCEPTS[nextId]);
  }

  private dismissConceptModal(): void {
    this.audio.playSfx('click');
    this.ui.hideConceptModal();
    this.activeConcept = null;
    this.showNextConcept();
  }

  private getTutorialStepInfo(step: number): TutorialStepInfo {
    switch (step) {
      case 1:
        return {
          step: 1,
          total: 4,
          title: 'Step 1: Aim the Blue Ion Tail',
          body: 'Fast solar wind blows charged blue gas straight away from the Sun. Drag the glowing Blue ION ring (or press A / D) onto the dotted cyan guide line!',
          showLaunchButton: false,
        };
      case 2:
        return {
          step: 2,
          total: 4,
          title: 'Step 2: Curve the Golden Dust Tail',
          body: 'Gentle sunlight (photon pressure) pushes heavier dust away from the Sun, curving slightly behind the comet’s path. Drag the Gold DUST ring (or ← / →) onto the golden arc!',
          showLaunchButton: false,
        };
      case 3:
        return {
          step: 3,
          total: 4,
          title: 'Step 3: Scan Coma Spectra',
          body: 'Glowing crystal prisms hold chemical fingerprints from the comet’s icy coma! Tap/click the floating crystal—or hold both tails locked—to scan it.',
          showLaunchButton: false,
        };
      default:
        return {
          step: 4,
          total: 4,
          title: 'Step 4: Ready for Perihelion!',
          body: 'Keep both tails pointed away from the Sun through Perihelion puzzles, watch them point AHEAD on the outbound leg, and realign fast after Magnetic Solar Flares!',
          showLaunchButton: true,
        };
    }
  }

  // ---- Input Handling ----

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.screen !== 'playing' || this.pausedByModal) return;
    this.audio.unlockAndStartBgm();

    const px = pointer.x;
    const py = pointer.y;

    // 1. Check if clicking/tapping a floating Coma Spectrum crystal
    for (const node of this.spectraNodes) {
      if (node.collected) continue;
      const dist = Phaser.Math.Distance.Between(px, py, node.sprite.x, node.sprite.y);
      if (dist <= 44) {
        this.collectSpectrum(node);
        return;
      }
    }

    // 2. Grab nearest tail vector handle (generous 56px hit zone for touch)
    const dIon = Phaser.Math.Distance.Between(px, py, this.ionHandlePos.x, this.ionHandlePos.y);
    const dDust = Phaser.Math.Distance.Between(px, py, this.dustHandlePos.x, this.dustHandlePos.y);
    const grabRadius = 64;

    if (dIon <= grabRadius || dDust <= grabRadius) {
      this.activeDrag = dIon <= dDust ? 'ion' : 'dust';
      this.updateDragAngle(px, py);
      return;
    }

    // 3. Fallback: if player drags anywhere near the comet, pick the closest handle angle
    const dComet = Phaser.Math.Distance.Between(px, py, this.lastKinematics.x, this.lastKinematics.y);
    if (dComet <= 220 * this.geom.scale) {
      const ptrAngle = Math.atan2(py - this.lastKinematics.y, px - this.lastKinematics.x);
      const errIon = Math.abs(angleDiff(ptrAngle, this.playerIonAngle));
      const errDust = Math.abs(angleDiff(ptrAngle, this.playerDustAngle));
      this.activeDrag = errIon <= errDust ? 'ion' : 'dust';
      this.updateDragAngle(px, py);
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.activeDrag || !pointer.isDown || this.screen !== 'playing' || this.pausedByModal) return;
    this.updateDragAngle(pointer.x, pointer.y);
  }

  private updateDragAngle(px: number, py: number): void {
    const angle = Math.atan2(py - this.lastKinematics.y, px - this.lastKinematics.x);
    if (this.activeDrag === 'ion') {
      this.playerIonAngle = wrapAngleSigned(angle);
    } else if (this.activeDrag === 'dust') {
      this.playerDustAngle = wrapAngleSigned(angle);
    }
  }

  private pollKeyboardAndGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.pausedByModal) return;
    const rotSpeed = 2.45; // rad/s

    if (this.keys) {
      if (this.keys.a.isDown || this.keys.q.isDown) {
        this.playerIonAngle = wrapAngleSigned(this.playerIonAngle - rotSpeed * dt);
      }
      if (this.keys.d.isDown || this.keys.e.isDown) {
        this.playerIonAngle = wrapAngleSigned(this.playerIonAngle + rotSpeed * dt);
      }
      if (this.keys.left.isDown || this.keys.j.isDown) {
        this.playerDustAngle = wrapAngleSigned(this.playerDustAngle - rotSpeed * dt);
      }
      if (this.keys.right.isDown || this.keys.l.isDown) {
        this.playerDustAngle = wrapAngleSigned(this.playerDustAngle + rotSpeed * dt);
      }
    }

    // Hardware gamepad support (Left Stick aims Ion, Right Stick aims Dust)
    if (typeof navigator !== 'undefined' && navigator.getGamepads) {
      const pads = navigator.getGamepads();
      const pad = pads && pads[0];
      if (pad) {
        const lx = pad.axes[0] ?? 0;
        const ly = pad.axes[1] ?? 0;
        if (Math.hypot(lx, ly) > 0.35) {
          this.playerIonAngle = Math.atan2(ly, lx);
        }
        const rx = pad.axes[2] ?? 0;
        const ry = pad.axes[3] ?? 0;
        if (Math.hypot(rx, ry) > 0.35) {
          this.playerDustAngle = Math.atan2(ry, rx);
        }
      }
    }
  }

  // ---- Main Loop & Deterministic Simulation Step ----

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (dt <= 0) return;

    // Always animate ambient solar wind & Sun rotation even on title screen
    this.sunSprite.rotation += dt * 0.12;
    this.cometSprite.rotation += dt * 0.35;
    this.updateWindStreaks(dt);
    this.updateFloatingTexts(dt);

    if (this.screen === 'title') {
      // Live attract-mode orbit on title screen!
      this.simTime += dt;
      this.orbitE = advanceOrbitAngle(this.orbitE, dt, 0.22);
      this.lastKinematics = evaluateCometKinematics(this.geom, this.orbitE, 0);
      this.playerIonAngle = this.lastKinematics.targetIonAngle;
      this.playerDustAngle = this.lastKinematics.targetDustAngle;
      this.emitAndUpdateParticles(dt, 100, 100);
      this.renderFrame();
      return;
    }

    if (this.screen !== 'playing' || this.pausedByModal || this.manualPaused) {
      this.renderFrame();
      return;
    }

    this.pollKeyboardAndGamepad(dt);
    this.simTime += dt;

    // Gentle dynamic solar wind gust oscillation (stronger on higher orbits & perihelion)
    const gustAmp = this.tutorialStep > 0 ? 0 : 0.08 + (this.orbitNumber - 1) * 0.04;
    this.solarWindGustOffset = Math.sin(this.simTime * 0.95) * gustAmp;

    // Advance comet along elliptical orbit (paused during interactive tutorial steps 1..4)
    if (this.tutorialStep === 0) {
      const baseSpeed = 0.145 + (this.orbitNumber - 1) * 0.025;
      this.prevOrbitE = this.orbitE;
      this.orbitE = advanceOrbitAngle(this.orbitE, dt, baseSpeed);
    }

    this.lastKinematics = evaluateCometKinematics(this.geom, this.orbitE, this.solarWindGustOffset);

    const ionAcc = alignmentPercent(this.playerIonAngle, this.lastKinematics.targetIonAngle);
    const dustAcc = alignmentPercent(this.playerDustAngle, this.lastKinematics.targetDustAngle);
    const avgAcc = Math.round((ionAcc + dustAcc) * 0.5);

    // Lock-in chime feedback
    const ionLocked = ionAcc >= 82;
    const dustLocked = dustAcc >= 82;
    if ((ionLocked && !this.ionLockedPrev) || (dustLocked && !this.dustLockedPrev)) {
      this.audio.playSfx('lock', { volume: 0.55, jitter: 0.05 });
    }
    this.ionLockedPrev = ionLocked;
    this.dustLockedPrev = dustLocked;

    // Handle Tutorial Progression
    if (this.tutorialStep > 0) {
      this.updateTutorial(dt, ionAcc, dustAcc);
    } else {
      this.updateOrbitProgression(dt, avgAcc);
      this.updatePerihelionPuzzle(dt, avgAcc);
      this.updateSolarFlare(dt);
      this.updateSpectraNodes(dt, avgAcc);

      // Score & Integrity tick
      this.scoreTickAccum += dt;
      if (this.scoreTickAccum >= 0.25) {
        this.scoreTickAccum -= 0.25;
        if (avgAcc >= 78) {
          this.score += Math.round(4 + (avgAcc - 75) * 0.35);
          this.integrity = Math.min(100, this.integrity + 0.35);
        } else if (avgAcc < 45) {
          const drain = this.flare.phase === 'wave' ? 3.2 : this.puzzle.active ? 2.4 : 1.1;
          this.integrity = Math.max(0, this.integrity - drain);
          if (this.integrity <= 0) {
            this.endMission(false);
            return;
          }
        }
      }
    }

    this.emitAndUpdateParticles(dt, ionAcc, dustAcc);
    this.renderFrame();

    // Sync DOM HUD at ~15 Hz
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.066) {
      this.hudSyncAccum = 0;
      this.syncHUD();
    }
  }

  private updateTutorial(dt: number, ionAcc: number, dustAcc: number): void {
    if (this.tutorialStep === 1) {
      if (ionAcc >= 80) {
        this.tutorialHoldTimer += dt;
        if (this.tutorialHoldTimer >= 0.45) {
          this.tutorialStep = 2;
          this.tutorialHoldTimer = 0;
          this.audio.playSfx('puzzle_win', { volume: 0.5 });
          this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 34, 'ION TAIL LOCKED!', '#5ce1ff');
          this.ui.showTutorialStep(this.getTutorialStepInfo(2));
        }
      } else {
        this.tutorialHoldTimer = 0;
      }
    } else if (this.tutorialStep === 2) {
      if (dustAcc >= 80) {
        this.tutorialHoldTimer += dt;
        if (this.tutorialHoldTimer >= 0.45) {
          this.tutorialStep = 3;
          this.tutorialHoldTimer = 0;
          this.audio.playSfx('puzzle_win', { volume: 0.5 });
          this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 34, 'DUST ARC LOCKED!', '#ffcb66');
          this.spawnTutorialSpectrum();
          this.ui.showTutorialStep(this.getTutorialStepInfo(3));
        }
      } else {
        this.tutorialHoldTimer = 0;
      }
    } else if (this.tutorialStep === 3) {
      this.updateSpectraNodes(dt, Math.round((ionAcc + dustAcc) * 0.5));
      if (this.spectraCollected >= 1) {
        this.tutorialStep = 4;
        this.ui.showTutorialStep(this.getTutorialStepInfo(4));
      }
    }
  }

  private updateOrbitProgression(_dt: number, _avgAcc: number): void {
    const phase = this.lastKinematics.phase;

    // Detect crossing aphelion (E wraps from > 5.5 back to < 1.0) -> Completed an Orbit!
    if (this.prevOrbitE > 5.4 && this.orbitE < 1.0) {
      this.score += 300;
      this.integrity = Math.min(100, this.integrity + 20);
      this.audio.playSfx('puzzle_win');
      this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 36, `ORBIT ${this.orbitNumber} COMPLETE! +300`, '#5ef2a5');

      if (this.orbitNumber >= MAX_ORBITS) {
        this.endMission(true);
        return;
      }
      this.orbitNumber++;
      this.puzzle.completedThisOrbit = false;
      this.spawnOrbitSpectra();
    }

    // Trigger phase-based educational pop-ups & Perihelion Timed Vector Puzzle
    if (phase !== this.prevPhase) {
      if (phase === 'perihelion') {
        this.queueConcept('perihelion');
        if (!this.puzzle.completedThisOrbit) {
          this.startPerihelionPuzzle();
        }
      } else if (phase === 'outbound') {
        this.queueConcept('outbound_tails');
      }
      this.prevPhase = phase;
    }
  }

  private startPerihelionPuzzle(): void {
    this.puzzle = {
      active: true,
      totalTime: Math.max(10, 14 - (this.orbitNumber - 1) * 1.5),
      timeRemaining: Math.max(10, 14 - (this.orbitNumber - 1) * 1.5),
      lockProgress: 0,
      completedThisOrbit: false,
    };
  }

  private updatePerihelionPuzzle(dt: number, avgAcc: number): void {
    if (!this.puzzle.active) return;

    this.puzzle.timeRemaining -= dt;
    if (avgAcc >= 80) {
      this.puzzle.lockProgress = Math.min(1, this.puzzle.lockProgress + dt / 2.4);
    } else {
      this.puzzle.lockProgress = Math.max(0, this.puzzle.lockProgress - dt * 0.25);
    }

    if (this.puzzle.lockProgress >= 1) {
      this.puzzle.active = false;
      this.puzzle.completedThisOrbit = true;
      this.puzzlesCompleted++;
      this.score += 250;
      this.integrity = Math.min(100, this.integrity + 15);
      this.audio.playSfx('puzzle_win');
      this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 42, 'PERIHELION CALIBRATED! +250', '#ffcb66');
      return;
    }

    if (this.puzzle.timeRemaining <= 0) {
      this.puzzle.active = false;
      this.puzzle.completedThisOrbit = true;
      this.integrity = Math.max(10, this.integrity - 12);
      this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 42, 'PERIHELION WINDOW MISSED', '#ff5b7f');
    }
  }

  private updateSolarFlare(dt: number): void {
    if (this.flare.phase === 'idle') {
      this.flare.timer -= dt;
      if (this.flare.timer <= 0) {
        this.flare.phase = 'warning';
        this.flare.timer = 2.6;
        this.flare.waveRadius = 35 * this.geom.scale;
        this.flare.hasHitComet = false;
        this.audio.playSfx('flare_warn');
        this.queueConcept('solar_flare');
      }
    } else if (this.flare.phase === 'warning') {
      this.flare.timer -= dt;
      if (this.flare.timer <= 0) {
        this.flare.phase = 'wave';
        this.flare.waveRadius = 40 * this.geom.scale;
        this.audio.playSfx('flare_hit');
      }
    } else if (this.flare.phase === 'wave') {
      const waveSpeed = 340 * this.geom.scale;
      this.flare.waveRadius += waveSpeed * dt;

      // Check impact against comet distance from Sun
      const cometDist = Phaser.Math.Distance.Between(
        this.geom.sunX,
        this.geom.sunY,
        this.lastKinematics.x,
        this.lastKinematics.y
      );
      if (!this.flare.hasHitComet && this.flare.waveRadius >= cometDist) {
        this.flare.hasHitComet = true;
        // Scramble both tail vectors dramatically!
        const dir = Math.random() < 0.5 ? 1 : -1;
        const ionKick = dir * (0.78 + Math.random() * 0.45);
        const dustKick = -dir * (0.65 + Math.random() * 0.42);
        this.playerIonAngle = wrapAngleSigned(this.playerIonAngle + ionKick);
        this.playerDustAngle = wrapAngleSigned(this.playerDustAngle + dustKick);
        this.cameras.main.shake(260, 0.008);
        this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 36, 'FLARE PUSHBACK! REALIGN!', '#ff5b7f');
      }

      if (this.flare.waveRadius >= this.flare.maxRadius) {
        this.flare.phase = 'idle';
        // Next flare comes sooner on higher orbits
        this.flare.timer = Math.max(11, 19 - (this.orbitNumber - 1) * 3);
      }
    }
  }

  // ---- Coma Spectra Collectibles ----

  private clearSpectraNodes(): void {
    for (const node of this.spectraNodes) {
      node.sprite.destroy();
      node.ring.destroy();
      node.label.destroy();
    }
    this.spectraNodes = [];
  }

  private spawnTutorialSpectrum(): void {
    this.clearSpectraNodes();
    this.createSpectrumNode(this.orbitE + 0.18, 44 * this.geom.scale, COMA_MOLECULES[0]);
  }

  private spawnOrbitSpectra(): void {
    this.clearSpectraNodes();
    const angles = [Math.PI * 0.65, Math.PI * 0.96, Math.PI * 1.38, Math.PI * 1.74, Math.PI * 0.22];
    for (let i = 0; i < angles.length; i++) {
      const mol = COMA_MOLECULES[(this.orbitNumber * 2 + i) % COMA_MOLECULES.length];
      const offset = -(18 + (i % 2) * 14) * this.geom.scale;
      this.createSpectrumNode(angles[i], offset, mol);
    }
  }

  private createSpectrumNode(orbitE: number, radialOffset: number, molecule: SpectrumMolecule): void {
    const id = this.nextSpectrumId++;
    const stubNode = { orbitE, radialOffset };
    const pt = this.getSpectrumPosition(stubNode);

    const ring = this.add
      .circle(pt.x, pt.y, 24 * this.geom.scale, molecule.color, 0.14)
      .setStrokeStyle(2, molecule.color, 0.85)
      .setDepth(6);

    const sprite = this.add
      .image(pt.x, pt.y, 'spectrum_sample')
      .setScale(0.15 * this.geom.scale)
      .setDepth(7);

    const label = this.add
      .text(pt.x, pt.y + 22 * this.geom.scale, molecule.formula, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fff3cf',
        stroke: '#040a18',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(8);

    this.spectraNodes.push({
      id,
      orbitE,
      radialOffset,
      molecule,
      sprite,
      ring,
      label,
      collected: false,
      scanCharge: 0,
      pulsePhase: Math.random() * Math.PI * 2,
    });
  }

  private getSpectrumPosition(node: { orbitE: number; radialOffset: number }): { x: number; y: number } {
    const pt = getOrbitPoint(this.geom, node.orbitE);
    const antiAngle = Math.atan2(pt.y - this.geom.sunY, pt.x - this.geom.sunX);
    return {
      x: pt.x + Math.cos(antiAngle) * node.radialOffset,
      y: pt.y + Math.sin(antiAngle) * node.radialOffset,
    };
  }

  private updateSpectraNodes(dt: number, avgAcc: number): void {
    for (const node of this.spectraNodes) {
      if (node.collected) continue;
      node.pulsePhase += dt * 3.2;
      const pulse = 1 + Math.sin(node.pulsePhase) * 0.12;
      node.ring.setScale(pulse);
      node.sprite.setScale(0.15 * this.geom.scale * (0.95 + Math.sin(node.pulsePhase) * 0.06));

      // Auto-scan if comet is near AND tails are well aligned (>= 75%)
      const dist = Phaser.Math.Distance.Between(
        this.lastKinematics.x,
        this.lastKinematics.y,
        node.sprite.x,
        node.sprite.y
      );
      if (dist <= 130 * this.geom.scale && avgAcc >= 75) {
        node.scanCharge += dt * 1.65;
        if (node.scanCharge >= 1) {
          this.collectSpectrum(node);
        }
      }
    }
  }

  private collectSpectrum(node: SpectrumNode): void {
    if (node.collected) return;
    node.collected = true;
    this.spectraCollected++;
    this.collectedMolecules.push(node.molecule);
    this.score += 120;
    this.integrity = Math.min(100, this.integrity + 8);
    this.audio.playSfx('spectra');

    this.spawnFloatingText(
      node.sprite.x,
      node.sprite.y - 14,
      `${node.molecule.formula} ${node.molecule.name} +120`,
      '#ffcb66'
    );

    node.sprite.destroy();
    node.ring.destroy();
    node.label.destroy();

    if (this.tutorialStep === 0 && !this.seenConcepts.has('coma_spectra')) {
      this.queueConcept('coma_spectra');
    }
    this.syncHUD();
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const text = this.add
      .text(x, y, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#040a18',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(14);
    this.floatingTexts.push({ text, vy: -28, life: 0, maxLife: 1.45 });
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.text.y += ft.vy * dt;
      ft.text.setAlpha(Math.max(0, 1 - ft.life / ft.maxLife));
      if (ft.life >= ft.maxLife) {
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private endMission(victory: boolean): void {
    this.screen = 'gameover';
    this.activeDrag = null;
    this.puzzle.active = false;
    this.flare.phase = 'idle';

    const newBest = Math.max(this.profile.highScore, this.score);
    this.profile = {
      schemaVersion: 1,
      highScore: newBest,
      bestSpectra: Math.max(this.profile.bestSpectra, this.spectraCollected),
      completedMissions: this.profile.completedMissions + (victory ? 1 : 0),
    };
    void saveState('comet_profile_v1', this.profile);

    if (victory) {
      this.audio.playSfx('puzzle_win');
    } else {
      this.audio.playSfx('flare_hit');
    }

    this.ui.showGameOver(victory, this.getSnapshot());
  }

  // ---- Particles & Wind Streaks ----

  private updateWindStreaks(dt: number): void {
    const maxDist = Math.hypot(this.geom.width, this.geom.height) * 0.65;
    for (const s of this.windStreaks) {
      s.dist += s.speed * dt;
      if (s.dist > maxDist) {
        s.dist = 38 * this.geom.scale;
        s.angle = Math.random() * Math.PI * 2;
      }
    }
  }

  private emitAndUpdateParticles(dt: number, ionAcc: number, dustAcc: number): void {
    const k = this.lastKinematics;
    const tailLen = 116 * this.geom.scale * k.tailLengthFactor;

    this.particleEmitAccum += dt;
    const emitInterval = 0.022;
    while (this.particleEmitAccum >= emitInterval) {
      this.particleEmitAccum -= emitInterval;

      // Straight Blue Ion Tail particles (fast!)
      const ionSpread = (Math.random() - 0.5) * 0.09;
      const ionSpd = (180 + Math.random() * 110) * this.geom.scale;
      this.particles.push({
        x: k.x + (Math.random() - 0.5) * 6,
        y: k.y + (Math.random() - 0.5) * 6,
        vx: Math.cos(this.playerIonAngle + ionSpread) * ionSpd,
        vy: Math.sin(this.playerIonAngle + ionSpread) * ionSpd,
        life: 0,
        maxLife: (tailLen / ionSpd) * (0.75 + Math.random() * 0.45),
        size: (ionAcc >= 80 ? 3.2 : 2.3) * this.geom.scale,
        kind: 'ion',
      });

      // Curved Golden Dust Tail particles (slower, wider fan!)
      const dustSpread = (Math.random() - 0.5) * 0.22;
      const dustSpd = (95 + Math.random() * 65) * this.geom.scale;
      this.particles.push({
        x: k.x + (Math.random() - 0.5) * 8,
        y: k.y + (Math.random() - 0.5) * 8,
        vx: Math.cos(this.playerDustAngle + dustSpread) * dustSpd,
        vy: Math.sin(this.playerDustAngle + dustSpread) * dustSpd,
        life: 0,
        maxLife: (tailLen * 0.9 / dustSpd) * (0.7 + Math.random() * 0.45),
        size: (dustAcc >= 80 ? 3.6 : 2.5) * this.geom.scale,
        kind: 'dust',
      });
    }

    // Cap particle pool for smooth 60fps on phones
    if (this.particles.length > 260) {
      this.particles.splice(0, this.particles.length - 260);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'dust') {
        // Gentle orbital lag drift on dust grains
        p.vx -= k.vx * 18 * dt;
        p.vy -= k.vy * 18 * dt;
      }
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  // ---- Rendering ----

  private renderFrame(): void {
    const g = this.geom;
    const k = this.lastKinematics;

    this.cometSprite.setPosition(k.x, k.y);

    // 1. Radial Solar Wind Flow Streaks (makes outward push from Sun unmistakable!)
    this.windGfx.clear();
    for (const s of this.windStreaks) {
      const x1 = g.sunX + Math.cos(s.angle) * s.dist;
      const y1 = g.sunY + Math.sin(s.angle) * s.dist;
      const x2 = g.sunX + Math.cos(s.angle) * (s.dist + s.length * g.scale);
      const y2 = g.sunY + Math.sin(s.angle) * (s.dist + s.length * g.scale);
      this.windGfx.lineStyle(1.4, 0x6fd9ff, s.alpha);
      this.windGfx.beginPath();
      this.windGfx.moveTo(x1, y1);
      this.windGfx.lineTo(x2, y2);
      this.windGfx.strokePath();
    }

    // 2. Elliptical Orbit Path + Sun Corona Glow + Perihelion/Aphelion Markers
    this.orbitGfx.clear();
    // Soft Sun outer aura
    const pulse = 1 + Math.sin(this.simTime * 2.5) * 0.06;
    this.orbitGfx.fillStyle(0xffaa33, 0.11);
    this.orbitGfx.fillCircle(g.sunX, g.sunY, 68 * g.scale * pulse);
    this.orbitGfx.fillStyle(0xffd275, 0.16);
    this.orbitGfx.fillCircle(g.sunX, g.sunY, 46 * g.scale * pulse);

    // Crisp luminous elliptical orbit track
    this.orbitGfx.lineStyle(2, 0x4ea8ff, 0.36);
    this.orbitGfx.strokeEllipse(g.cx, g.cy, g.a * 2, g.b * 2);

    // Perihelion & Aphelion milestone dots
    this.orbitGfx.fillStyle(0xffcb66, 0.95);
    this.orbitGfx.fillCircle(g.perihelionX, g.perihelionY, 5 * g.scale);
    this.orbitGfx.fillStyle(0x7cb8ff, 0.75);
    this.orbitGfx.fillCircle(g.aphelionX, g.aphelionY, 4 * g.scale);

    // Subtle radial line from Sun to Comet so anti-sunward geometry is crystal clear!
    this.orbitGfx.lineStyle(1.2, 0xffd275, 0.22);
    this.orbitGfx.beginPath();
    this.orbitGfx.moveTo(g.sunX, g.sunY);
    this.orbitGfx.lineTo(k.x, k.y);
    this.orbitGfx.strokePath();

    // 3. Magnetic Solar Flare Visuals
    this.flareGfx.clear();
    if (this.flare.phase === 'warning') {
      const warnPulse = 0.5 + 0.5 * Math.sin(this.simTime * 16);
      this.flareGfx.lineStyle(4, 0xff5b7f, 0.45 + warnPulse * 0.45);
      this.flareGfx.strokeCircle(g.sunX, g.sunY, (52 + warnPulse * 18) * g.scale);
      this.flareGfx.fillStyle(0xff5b7f, 0.14 + warnPulse * 0.12);
      this.flareGfx.fillCircle(g.sunX, g.sunY, 58 * g.scale);
    } else if (this.flare.phase === 'wave') {
      this.flareGfx.lineStyle(6, 0xff5b7f, 0.78);
      this.flareGfx.strokeCircle(g.sunX, g.sunY, this.flare.waveRadius);
      this.flareGfx.lineStyle(14, 0xff8a4c, 0.25);
      this.flareGfx.strokeCircle(g.sunX, g.sunY, Math.max(10, this.flare.waveRadius - 8));
    }

    // 4. Twin Comet Tails + Target Guide Vectors
    this.tailGfx.clear();
    const tailLen = 116 * g.scale * k.tailLengthFactor;
    const ionAcc = alignmentPercent(this.playerIonAngle, k.targetIonAngle);
    const dustAcc = alignmentPercent(this.playerDustAngle, k.targetDustAngle);

    // Draw Target Guide Lines during active play (stronger in tutorial, subtler in later orbits)
    if (this.screen === 'playing') {
      const guideAlpha = this.tutorialStep > 0 ? 0.78 : Math.max(0.28, 0.55 - (this.orbitNumber - 1) * 0.1);
      // Target Ion straight dotted guide
      this.drawDashedLine(
        this.tailGfx,
        k.x,
        k.y,
        k.x + Math.cos(k.targetIonAngle) * tailLen,
        k.y + Math.sin(k.targetIonAngle) * tailLen,
        0x5ce1ff,
        guideAlpha,
        2
      );
      // Target Dust curved dotted guide
      this.drawDashedDustArc(this.tailGfx, k.x, k.y, k.targetDustAngle, tailLen * 0.92, k.vx, k.vy, 0xffcb66, guideAlpha);
    }

    // Draw Player's Straight Blue Ion Tail
    const ionEndX = k.x + Math.cos(this.playerIonAngle) * tailLen;
    const ionEndY = k.y + Math.sin(this.playerIonAngle) * tailLen;
    this.ionHandlePos.x = ionEndX;
    this.ionHandlePos.y = ionEndY;

    const ionGlowAlpha = ionAcc >= 80 ? 0.55 : 0.28;
    // Outer plasma glow wedge
    this.drawIonBeam(this.tailGfx, k.x, k.y, this.playerIonAngle, tailLen, 16 * g.scale, 0x2aa8ff, ionGlowAlpha * 0.55);
    // Inner bright plasma core
    this.drawIonBeam(this.tailGfx, k.x, k.y, this.playerIonAngle, tailLen * 0.96, 6 * g.scale, 0x9cf2ff, ionGlowAlpha + 0.3);

    // Draw Player's Curved Golden Dust Tail
    const dustLen = tailLen * 0.92;
    const dustTip = this.drawDustArc(
      this.tailGfx,
      k.x,
      k.y,
      this.playerDustAngle,
      dustLen,
      k.vx,
      k.vy,
      dustAcc >= 80 ? 0.58 : 0.3
    );
    this.dustHandlePos.x = dustTip.x;
    this.dustHandlePos.y = dustTip.y;

    // 5. Render Particles
    this.particleGfx.clear();
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      const color = p.kind === 'ion' ? 0x7beeff : 0xffd070;
      this.particleGfx.fillStyle(color, alpha * 0.85);
      this.particleGfx.fillCircle(p.x, p.y, p.size * (0.4 + alpha * 0.6));
    }

    // 6. Render Interactive Vector Handles & Comet Motion Direction Arrow
    this.uiCanvasGfx.clear();

    // Comet Motion Arrow (clearly shows comet velocity vector!)
    const arrowDist = 42 * g.scale;
    const ax1 = k.x + k.vx * (22 * g.scale);
    const ay1 = k.y + k.vy * (22 * g.scale);
    const ax2 = k.x + k.vx * arrowDist;
    const ay2 = k.y + k.vy * arrowDist;
    this.uiCanvasGfx.lineStyle(2.5, 0x5ef2a5, 0.9);
    this.uiCanvasGfx.beginPath();
    this.uiCanvasGfx.moveTo(ax1, ay1);
    this.uiCanvasGfx.lineTo(ax2, ay2);
    this.uiCanvasGfx.strokePath();
    // Arrowhead
    const headLen = 8 * g.scale;
    this.uiCanvasGfx.fillStyle(0x5ef2a5, 0.95);
    this.uiCanvasGfx.fillTriangle(
      ax2 + Math.cos(k.motionAngle) * 5,
      ay2 + Math.sin(k.motionAngle) * 5,
      ax2 + Math.cos(k.motionAngle + 2.5) * headLen,
      ay2 + Math.sin(k.motionAngle + 2.5) * headLen,
      ax2 + Math.cos(k.motionAngle - 2.5) * headLen,
      ay2 + Math.sin(k.motionAngle - 2.5) * headLen
    );
    this.motionLabel
      .setPosition(ax2 + k.vx * 18, ay2 + k.vy * 14)
      .setVisible(this.screen === 'playing');

    // Interactive Grab Handles (visible during gameplay)
    const showHandles = this.screen === 'playing';
    this.ionHandleLabel.setVisible(showHandles);
    this.dustHandleLabel.setVisible(showHandles);

    if (showHandles) {
      const handleR = (this.activeDrag === 'ion' ? 22 : 19) * Math.max(0.85, g.scale);
      const ionColor = ionAcc >= 80 ? 0x5ef2a5 : 0x5ce1ff;
      this.uiCanvasGfx.fillStyle(0x061c36, 0.85);
      this.uiCanvasGfx.fillCircle(this.ionHandlePos.x, this.ionHandlePos.y, handleR);
      this.uiCanvasGfx.lineStyle(3, ionColor, 0.98);
      this.uiCanvasGfx.strokeCircle(this.ionHandlePos.x, this.ionHandlePos.y, handleR);
      this.ionHandleLabel.setPosition(this.ionHandlePos.x, this.ionHandlePos.y);

      const dustR = (this.activeDrag === 'dust' ? 22 : 19) * Math.max(0.85, g.scale);
      const dustColor = dustAcc >= 80 ? 0x5ef2a5 : 0xffcb66;
      this.uiCanvasGfx.fillStyle(0x2d1b05, 0.85);
      this.uiCanvasGfx.fillCircle(this.dustHandlePos.x, this.dustHandlePos.y, dustR);
      this.uiCanvasGfx.lineStyle(3, dustColor, 0.98);
      this.uiCanvasGfx.strokeCircle(this.dustHandlePos.x, this.dustHandlePos.y, dustR);
      this.dustHandleLabel.setPosition(this.dustHandlePos.x, this.dustHandlePos.y);
    }
  }

  private drawIonBeam(
    gfx: Phaser.GameObjects.Graphics,
    sx: number,
    sy: number,
    angle: number,
    length: number,
    halfWidth: number,
    color: number,
    alpha: number
  ): void {
    const nx = -Math.sin(angle);
    const ny = Math.cos(angle);
    const ex = sx + Math.cos(angle) * length;
    const ey = sy + Math.sin(angle) * length;

    gfx.fillStyle(color, alpha);
    gfx.beginPath();
    gfx.moveTo(sx + nx * (halfWidth * 0.35), sy + ny * (halfWidth * 0.35));
    gfx.lineTo(ex + nx * halfWidth, ey + ny * halfWidth);
    gfx.lineTo(ex - nx * halfWidth, ey - ny * halfWidth);
    gfx.lineTo(sx - nx * (halfWidth * 0.35), sy - ny * (halfWidth * 0.35));
    gfx.closePath();
    gfx.fillPath();
  }

  private drawDustArc(
    gfx: Phaser.GameObjects.Graphics,
    sx: number,
    sy: number,
    angle: number,
    length: number,
    vx: number,
    vy: number,
    alpha: number
  ): { x: number; y: number } {
    const endX = sx + Math.cos(angle) * length;
    const endY = sy + Math.sin(angle) * length;
    // Control point curves gently back opposite velocity vector to create a natural dust fan!
    const ctrlX = sx + Math.cos(angle) * (length * 0.52) - vx * (length * 0.14);
    const ctrlY = sy + Math.sin(angle) * (length * 0.52) - vy * (length * 0.14);

    const steps = 14;
    const leftPts: { x: number; y: number }[] = [];
    const rightPts: { x: number; y: number }[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * sx + 2 * mt * t * ctrlX + t * t * endX;
      const y = mt * mt * sy + 2 * mt * t * ctrlY + t * t * endY;
      // Tangent
      const dtx = 2 * mt * (ctrlX - sx) + 2 * t * (endX - ctrlX);
      const dty = 2 * mt * (ctrlY - sy) + 2 * t * (endY - ctrlY);
      const len = Math.hypot(dtx, dty) || 1;
      const nx = -dty / len;
      const ny = dtx / len;
      const w = (4 + t * 22) * this.geom.scale;
      leftPts.push({ x: x + nx * w, y: y + ny * w });
      rightPts.push({ x: x - nx * w, y: y - ny * w });
    }

    // Outer warm amber fan
    gfx.fillStyle(0xffb845, alpha * 0.55);
    gfx.beginPath();
    gfx.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i <= steps; i++) gfx.lineTo(leftPts[i].x, leftPts[i].y);
    for (let i = steps; i >= 0; i--) gfx.lineTo(rightPts[i].x, rightPts[i].y);
    gfx.closePath();
    gfx.fillPath();

    // Inner golden core stroke
    gfx.lineStyle(5 * this.geom.scale, 0xffe094, alpha + 0.25);
    gfx.beginPath();
    gfx.moveTo(sx, sy);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      gfx.lineTo(
        mt * mt * sx + 2 * mt * t * ctrlX + t * t * endX,
        mt * mt * sy + 2 * mt * t * ctrlY + t * t * endY
      );
    }
    gfx.strokePath();

    return { x: endX, y: endY };
  }

  private drawDashedLine(
    gfx: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    alpha: number,
    width: number
  ): void {
    const dist = Phaser.Math.Distance.Between(x1, y1, x2, y2);
    const dashLen = 8;
    const gapLen = 7;
    const dx = (x2 - x1) / (dist || 1);
    const dy = (y2 - y1) / (dist || 1);

    gfx.lineStyle(width, color, alpha);
    for (let d = 14; d < dist; d += dashLen + gapLen) {
      const end = Math.min(d + dashLen, dist);
      gfx.beginPath();
      gfx.moveTo(x1 + dx * d, y1 + dy * d);
      gfx.lineTo(x1 + dx * end, y1 + dy * end);
      gfx.strokePath();
    }
    // Small target ring at tip
    gfx.lineStyle(2, color, alpha);
    gfx.strokeCircle(x2, y2, 13 * this.geom.scale);
  }

  private drawDashedDustArc(
    gfx: Phaser.GameObjects.Graphics,
    sx: number,
    sy: number,
    angle: number,
    length: number,
    vx: number,
    vy: number,
    color: number,
    alpha: number
  ): void {
    const endX = sx + Math.cos(angle) * length;
    const endY = sy + Math.sin(angle) * length;
    const ctrlX = sx + Math.cos(angle) * (length * 0.52) - vx * (length * 0.14);
    const ctrlY = sy + Math.sin(angle) * (length * 0.52) - vy * (length * 0.14);

    gfx.lineStyle(2, color, alpha);
    const segs = 14;
    for (let i = 1; i < segs; i += 2) {
      const t0 = i / segs;
      const t1 = Math.min(1, (i + 1) / segs);
      const p0x = (1 - t0) * (1 - t0) * sx + 2 * (1 - t0) * t0 * ctrlX + t0 * t0 * endX;
      const p0y = (1 - t0) * (1 - t0) * sy + 2 * (1 - t0) * t0 * ctrlY + t0 * t0 * endY;
      const p1x = (1 - t1) * (1 - t1) * sx + 2 * (1 - t1) * t1 * ctrlX + t1 * t1 * endX;
      const p1y = (1 - t1) * (1 - t1) * sy + 2 * (1 - t1) * t1 * ctrlY + t1 * t1 * endY;
      gfx.beginPath();
      gfx.moveTo(p0x, p0y);
      gfx.lineTo(p1x, p1y);
      gfx.strokePath();
    }
    gfx.strokeCircle(endX, endY, 13 * this.geom.scale);
  }

  private syncHUD(): void {
    this.ui.updateHUD(this.getSnapshot(), this.puzzle);
  }

  public getSnapshot(): GameSnapshot {
    const k = this.lastKinematics ?? evaluateCometKinematics(this.geom, this.orbitE, 0);
    const ionAcc = alignmentPercent(this.playerIonAngle, k.targetIonAngle);
    const dustAcc = alignmentPercent(this.playerDustAngle, k.targetDustAngle);
    const avgAcc = Math.round((ionAcc + dustAcc) * 0.5);

    return {
      screen: this.screen,
      score: this.score,
      highScore: Math.max(this.profile.highScore, this.score),
      lives: Math.ceil(this.integrity / 34),
      integrity: Math.round(this.integrity),
      orbit: this.orbitNumber,
      maxOrbits: MAX_ORBITS,
      phase: k.phase,
      accuracy: avgAcc,
      ionAccuracy: ionAcc,
      dustAccuracy: dustAcc,
      spectraCollected: this.spectraCollected,
      puzzlesCompleted: this.puzzlesCompleted,
      tutorialStep: this.tutorialStep,
      flarePhase: this.flare.phase,
      puzzleActive: this.puzzle.active,
      pausedByModal: this.pausedByModal,
      player: {
        x: Math.round(k.x),
        y: Math.round(k.y),
        ionAngle: Number(this.playerIonAngle.toFixed(3)),
        dustAngle: Number(this.playerDustAngle.toFixed(3)),
        targetIonAngle: Number(k.targetIonAngle.toFixed(3)),
        targetDustAngle: Number(k.targetDustAngle.toFixed(3)),
      },
    };
  }
}
