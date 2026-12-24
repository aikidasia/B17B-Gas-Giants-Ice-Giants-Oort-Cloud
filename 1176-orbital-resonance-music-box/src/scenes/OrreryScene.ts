import Phaser from 'phaser';
import { HarmonySynth } from '../audio/HarmonySynth';
import { CHALLENGE_STAGES, FORK_ORDER, POPUP_LESSONS, TUNING_FORKS } from '../data/resonances';
import { bindAutoSave, createDefaultSave, hydrateSave, persistSave } from '../systems/Storage';
import {
  BodyTemplate,
  GameMode,
  GameScreen,
  HudSnapshot,
  OrbitalBodyState,
  RatioId,
  SaveData,
  StageDef,
} from '../types';
import { OverlayController } from '../ui/OverlayController';

interface ConjunctionFlash {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: number;
  alpha: number;
}

interface FloatingFeedback {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  obj: Phaser.GameObjects.Text;
}

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

const SANDBOX_SPRITES = [
  'planet_neptune',
  'planet_pluto',
  'moon_io',
  'moon_europa',
  'moon_ganymede',
  'planet_trappist',
];

export class OrreryScene extends Phaser.Scene {
  private synth!: HarmonySynth;
  private overlay!: OverlayController;
  private saveData: SaveData = createDefaultSave();
  private unsubscribeAutoSave: (() => void) | null = null;

  // Game state
  private screen: GameScreen = 'title';
  private mode: GameMode = 'tutorial';
  private stageIndex = 0;
  private currentStage: StageDef = CHALLENGE_STAGES[0];
  private paused = false;

  // Simulation state
  private bodies: OrbitalBodyState[] = [];
  private stability = 72;
  private score = 0;
  private combo = 0;
  private timeRemaining = 55;
  private bpm = 78;
  private beatPhase = 0; // 0..1 per beat; 0.0 / 1.0 = center apex crossing!
  private beatIndex = 0;
  private simTime = 0;
  private staticRedIntensity = 0; // 0..1 red static glitch on wave ring when beat missed
  private waveBrightness = 0.78; // 0..1 brightness of central wave ring

  // Selection & tuning
  private selectedFork: RatioId = '3:2';
  private selectedBodyId: string | null = null;

  // Tutorial state
  private tutorialStep = 0; // 0: tap Neptune x3, 1: tune Pluto to 3:2, 2: tap Pluto x3, 3: done
  private tutorialProgress = 0;
  private tutorialGoal = 3;

  // Sandbox state
  private sandboxAutoPlay = true;
  private sandboxChaos = false;

  // Visuals
  private bgImage!: Phaser.GameObjects.Image;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private waveGfx!: Phaser.GameObjects.Graphics;
  private pendulumGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private centerSprite!: Phaser.GameObjects.Image;
  private bodySprites: Map<string, Phaser.GameObjects.Image> = new Map();
  private bodyLabels: Map<string, Phaser.GameObjects.Text> = new Map();
  private pendulumLabel!: Phaser.GameObjects.Text;
  private conjunctionFlashes: ConjunctionFlash[] = [];
  private ripples: RippleRing[] = [];
  private floatingTexts: FloatingFeedback[] = [];

  // Layout geometry (recomputed on resize)
  private cx = 640;
  private cy = 360;
  private maxOrbitRadius = 220;
  private pendPivotX = 1140;
  private pendPivotY = 170;
  private pendLength = 210;

  // Input & gamepad
  private prevGamepadButtons = false;
  private hudThrottle = 0;
  private stageFinished = false;

  constructor() {
    super({ key: 'OrreryScene' });
  }

  init(): void {
    this.screen = 'title';
    this.mode = 'tutorial';
    this.stageIndex = 0;
    this.paused = false;
    this.stageFinished = false;
    this.bodies = [];
    this.bodySprites.clear();
    this.bodyLabels.clear();
    this.conjunctionFlashes = [];
    this.ripples = [];
    this.floatingTexts = [];
  }

  preload(): void {
    this.load.image('cosmic_bg', 'assets/backgrounds/cosmic_orrery_bg.png');
    this.load.image('sun_star', 'assets/sprites/sun_star.png');
    this.load.image('planet_neptune', 'assets/sprites/planet_neptune.png');
    this.load.image('planet_pluto', 'assets/sprites/planet_pluto.png');
    this.load.image('planet_jupiter', 'assets/sprites/planet_jupiter.png');
    this.load.image('moon_io', 'assets/sprites/moon_io.png');
    this.load.image('moon_europa', 'assets/sprites/moon_europa.png');
    this.load.image('moon_ganymede', 'assets/sprites/moon_ganymede.png');
    this.load.image('planet_trappist', 'assets/sprites/planet_trappist.png');
    this.load.image('tuning_fork', 'assets/sprites/tuning_fork.png');
  }

  create(): void {
    this.synth = new HarmonySynth();
    void this.synth.preload();

    this.overlay = new OverlayController({
      onStartMode: (mode, idx) => this.startMode(mode, idx ?? 0),
      onSelectFork: (fork) => this.handleSelectFork(fork),
      onBeatTap: () => this.triggerBeatTap(),
      onReturnHome: () => this.returnToTitle(),
      onToggleMute: () => {
        this.synth.unlock();
        this.synth.toggleMute();
        this.pushHud();
      },
      onModalClosed: () => {
        this.paused = false;
        this.pushHud();
      },
      onSandboxAddBody: () => this.sandboxAddBody(),
      onSandboxRemoveBody: () => this.sandboxRemoveBody(),
      onSandboxToggleAutoPlay: () => {
        this.synth.unlock();
        this.sandboxAutoPlay = !this.sandboxAutoPlay;
        this.pushHud();
      },
      onSandboxToggleChaos: () => {
        this.synth.unlock();
        this.sandboxChaos = !this.sandboxChaos;
        this.applySandboxChaos();
        this.pushHud();
      },
      onSandboxAdjustBpm: (delta) => {
        this.bpm = Phaser.Math.Clamp(this.bpm + delta, 56, 128);
        this.syncBodyAngularSpeeds();
        this.pushHud();
      },
      onPreviewFork: (fork) => {
        this.synth.playChordPreview(fork);
      },
    });

    // Background image
    this.bgImage = this.add.image(0, 0, 'cosmic_bg').setOrigin(0.5).setDepth(0);

    // Layered vector graphics for glowing orbits, oscilloscope wave ring, pendulum, and VFX
    this.orbitGfx = this.add.graphics().setDepth(2);
    this.waveGfx = this.add.graphics().setDepth(4);
    this.fxGfx = this.add.graphics().setDepth(6);
    this.pendulumGfx = this.add.graphics().setDepth(12);

    // Central star/planet sprite
    this.centerSprite = this.add.image(0, 0, 'sun_star').setOrigin(0.5).setDepth(8);

    this.pendulumLabel = this.add
      .text(0, 0, 'BEAT PENDULUM', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#f0c975',
        stroke: '#070b18',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(13);

    // Responsive layout
    this.updateLayout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Pointer interaction on the canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.synth.unlock();
      if (this.screen !== 'playing' || this.paused || this.overlay.isModalOpen()) return;
      this.handleCanvasTap(pointer.x, pointer.y);
    });

    // Keyboard shortcuts
    const handlePrimaryKey = () => {
      this.synth.unlock();
      if (this.screen === 'title') {
        this.startMode('tutorial', 0);
        return;
      }
      if (this.overlay.isModalOpen()) {
        this.overlay.closeModal();
        return;
      }
      if (this.screen === 'playing' && !this.paused) {
        this.triggerBeatTap();
      }
    };
    this.input.keyboard?.on('keydown-SPACE', handlePrimaryKey);
    this.input.keyboard?.on('keydown-ENTER', handlePrimaryKey);

    for (let i = 1; i <= 5; i++) {
      this.input.keyboard?.on(`keydown-${i}`, () => {
        this.synth.unlock();
        if (this.screen !== 'playing' || this.paused || this.overlay.isModalOpen()) return;
        const body = this.bodies[i - 1];
        if (body && !body.ejected) {
          this.selectedBodyId = body.id;
          this.triggerBeatTap(body.id);
        }
      });
    }

    // Load save & bind auto-save
    void hydrateSave().then((loaded) => {
      this.saveData = loaded;
      this.overlay.updateTitleStats(this.saveData);
      this.pushHud();
    });
    this.unsubscribeAutoSave = bindAutoSave(() => this.saveData);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // Boot into live animated Neptune-Pluto title showcase!
    this.setupTitleShowcase();
    this.registerWindowGame();
    this.pushHud();
  }

  private registerWindowGame(): void {
    window.game = {
      state: {
        screen: this.screen,
        mode: this.mode,
        score: this.score,
        lives: this.stability > 0 ? 1 : 0,
        stability: this.stability,
        combo: this.combo,
        stageIndex: this.stageIndex,
        tutorialStep: this.tutorialStep,
        modalOpen: this.overlay.isModalOpen(),
        player: { x: this.cx, y: this.cy },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.renderScene();
        this.syncWindowGameState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startMode: (mode: GameMode, stageIdx = 0) => {
        this.startMode(mode, stageIdx);
      },
      triggerBeatTap: (bodyId?: string) => this.triggerBeatTap(bodyId),
      dismissModal: () => {
        this.overlay.closeModal();
      },
    };
  }

  private syncWindowGameState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.mode = this.mode;
    window.game.state.score = this.score;
    window.game.state.lives = this.stability > 0 ? 1 : 0;
    window.game.state.stability = Math.round(this.stability);
    window.game.state.combo = this.combo;
    window.game.state.stageIndex = this.stageIndex;
    window.game.state.tutorialStep = this.tutorialStep;
    window.game.state.modalOpen = this.overlay.isModalOpen();
    window.game.state.player = { x: Math.round(this.cx), y: Math.round(this.cy) };
  }

  private updateLayout(w: number, h: number): void {
    const isPortrait = h > w * 1.05;
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    if (isPortrait) {
      this.cx = w * 0.48;
      this.cy = h * 0.45;
      this.maxOrbitRadius = Math.min(w * 0.41, h * 0.24);
      // Place swinging pendulum on right edge with full swing clearance
      this.pendPivotX = w - Math.max(66, w * 0.17);
      this.pendPivotY = h * 0.18;
      this.pendLength = Math.min(108, h * 0.13);
    } else {
      // Reserve right strip for the swinging cosmic pendulum
      const pendMargin = Math.min(145, w * 0.13);
      this.cx = (w - pendMargin * 0.65) * 0.5;
      this.cy = h * 0.48;
      this.maxOrbitRadius = Math.min((w - pendMargin * 1.4) * 0.42, h * 0.34);
      this.pendPivotX = w - pendMargin * 0.58;
      this.pendPivotY = Math.max(110, h * 0.24);
      this.pendLength = Math.min(220, h * 0.38);
    }

    const starSize = Math.max(54, this.maxOrbitRadius * 0.36);
    this.centerSprite.setPosition(this.cx, this.cy).setDisplaySize(starSize, starSize);

    this.pendulumLabel.setPosition(this.pendPivotX, this.pendPivotY - 18);
  }

  private setupTitleShowcase(): void {
    this.screen = 'title';
    this.currentStage = CHALLENGE_STAGES[0];
    this.bpm = 74;
    this.stability = 88;
    this.waveBrightness = 0.9;
    this.staticRedIntensity = 0;
    this.centerSprite.setTexture('sun_star');

    // Showcase Neptune & Pluto locked in 3:2 harmony on title screen
    const showcaseTemplates: BodyTemplate[] = CHALLENGE_STAGES[0].bodies.map((b) => ({
      ...b,
      initialRatio: b.targetRatio,
      lockedInitially: true,
    }));
    this.buildBodiesFromTemplates(showcaseTemplates, 3);
  }

  returnToTitle(): void {
    this.paused = false;
    this.stageFinished = false;
    this.setupTitleShowcase();
    this.synth.updateHarmonicPad([], 0, false);
    this.overlay.updateTitleStats(this.saveData);
    this.pushHud();
    this.syncWindowGameState();
  }

  startMode(mode: GameMode, stageIdx = 0): void {
    this.synth.unlock();
    this.mode = mode;
    this.screen = 'playing';
    this.paused = false;
    this.stageFinished = false;
    this.score = 0;
    this.combo = 0;
    this.staticRedIntensity = 0;
    this.beatPhase = 0;
    this.beatIndex = 0;

    if (mode === 'tutorial') {
      this.stageIndex = 0;
      this.currentStage = CHALLENGE_STAGES[0];
      this.bpm = 72; // gentle teaching tempo
      this.stability = 72;
      this.tutorialStep = 0;
      this.tutorialProgress = 0;
      this.tutorialGoal = 3;
      this.selectedFork = '3:2';
      this.centerSprite.setTexture(this.currentStage.centerSprite);
      this.buildBodiesFromTemplates(this.currentStage.bodies, 3);
      this.selectedBodyId = 'neptune';

      // Show introductory pop-up explaining Orbital Resonance!
      this.paused = true;
      this.overlay.showLessonModal(POPUP_LESSONS.resonance_basics, () => {
        this.markLessonSeen('resonance_basics');
      });
    } else if (mode === 'challenge') {
      this.stageIndex = Phaser.Math.Clamp(stageIdx, 0, CHALLENGE_STAGES.length - 1);
      this.currentStage = CHALLENGE_STAGES[this.stageIndex];
      this.bpm = this.currentStage.bpm;
      this.timeRemaining = this.currentStage.durationSec;
      this.stability = 68;
      this.centerSprite.setTexture(this.currentStage.centerSprite);
      this.buildBodiesFromTemplates(
        this.currentStage.bodies,
        this.currentStage.requiredLockHits
      );
      const firstUnlockedBody = this.bodies.find((b) => !b.locked);
      this.selectedBodyId = firstUnlockedBody?.id ?? this.bodies[0]?.id ?? null;
      this.selectedFork = firstUnlockedBody?.targetRatio ?? '3:2';

      // Trigger guided pop-up explanation for this system if new
      const lesson = POPUP_LESSONS[this.currentStage.introLessonId];
      if (lesson && !this.saveData.seenLessons.includes(lesson.id)) {
        this.paused = true;
        this.overlay.showLessonModal(lesson, () => {
          this.markLessonSeen(lesson.id);
        });
      }
    } else {
      // Cosmic Sandbox
      this.stageIndex = 0;
      this.bpm = 82;
      this.stability = 95;
      this.sandboxAutoPlay = true;
      this.sandboxChaos = false;
      this.selectedFork = '3:2';
      this.centerSprite.setTexture('sun_star');
      this.buildBodiesFromTemplates(
        [
          {
            id: 'sb_1',
            name: 'Anchor',
            spriteKey: 'planet_neptune',
            orbitRadiusFactor: 0.44,
            sizeFactor: 0.92,
            targetRatio: '1:1',
            initialRatio: '1:1',
            initialAngle: 0,
            accentColor: 0x67e8f9,
            lockedInitially: true,
          },
          {
            id: 'sb_2',
            name: 'Harmony II',
            spriteKey: 'planet_pluto',
            orbitRadiusFactor: 0.66,
            eccentricity: 0.28,
            ellipseRotation: 0.2,
            sizeFactor: 0.78,
            targetRatio: '3:2',
            initialRatio: '3:2',
            initialAngle: Math.PI * 0.6,
            accentColor: 0xf0c975,
            lockedInitially: true,
          },
          {
            id: 'sb_3',
            name: 'Harmony III',
            spriteKey: 'moon_europa',
            orbitRadiusFactor: 0.86,
            sizeFactor: 0.76,
            targetRatio: '5:4',
            initialRatio: '5:4',
            initialAngle: Math.PI * 1.3,
            accentColor: 0xf472b6,
            lockedInitially: true,
          },
        ],
        1
      );
      this.selectedBodyId = 'sb_2';
    }

    this.pushHud();
    this.syncWindowGameState();
  }

  private markLessonSeen(lessonId: string): void {
    if (!this.saveData.seenLessons.includes(lessonId)) {
      this.saveData.seenLessons.push(lessonId);
      void persistSave(this.saveData);
    }
  }

  private buildBodiesFromTemplates(templates: BodyTemplate[], requiredHits: number): void {
    // Clean up existing sprites and labels
    for (const spr of this.bodySprites.values()) spr.destroy();
    for (const lbl of this.bodyLabels.values()) lbl.destroy();
    this.bodySprites.clear();
    this.bodyLabels.clear();

    const baseOmega = this.getBaseAngularSpeed();

    this.bodies = templates.map((tpl) => {
      const assigned = tpl.initialRatio;
      const speedMult =
        assigned === 'chaotic'
          ? tpl.initialChaoticSpeed ?? 0.77
          : TUNING_FORKS[assigned].speedMultiplier;

      const body: OrbitalBodyState = {
        id: tpl.id,
        name: tpl.name,
        spriteKey: tpl.spriteKey,
        orbitRadiusFactor: tpl.orbitRadiusFactor,
        eccentricity: tpl.eccentricity ?? 0,
        ellipseRotation: tpl.ellipseRotation ?? 0,
        sizeFactor: tpl.sizeFactor,
        accentColor: tpl.accentColor,
        targetRatio: tpl.targetRatio,
        assignedRatio: assigned,
        angularSpeed: baseOmega * speedMult,
        angle: tpl.initialAngle,
        prevAngle: tpl.initialAngle,
        stability: tpl.lockedInitially ? 92 : 52,
        lockHits: tpl.lockedInitially ? requiredHits : 0,
        requiredHits,
        locked: Boolean(tpl.lockedInitially),
        ejected: false,
        ejectX: 0,
        ejectY: 0,
        ejectVx: 0,
        ejectVy: 0,
        pulseGlow: 0,
        errorFlash: 0,
        wobblePhase: Math.random() * Math.PI * 2,
      };

      const sprite = this.add.image(this.cx, this.cy, body.spriteKey).setOrigin(0.5).setDepth(10);
      this.bodySprites.set(body.id, sprite);

      const label = this.add
        .text(this.cx, this.cy, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#f8fafc',
          backgroundColor: 'rgba(7,11,24,0.72)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(11);
      this.bodyLabels.set(body.id, label);

      return body;
    });
  }

  private getBaseAngularSpeed(): number {
    // 1 beat = (60 / bpm) seconds; base orbit makes 1 full lap every 4 beats
    return (Math.PI * 2) / ((60 / this.bpm) * 4);
  }

  private syncBodyAngularSpeeds(): void {
    const baseOmega = this.getBaseAngularSpeed();
    for (const b of this.bodies) {
      if (b.assignedRatio === 'chaotic') {
        b.angularSpeed = baseOmega * 0.79;
      } else {
        b.angularSpeed = baseOmega * TUNING_FORKS[b.assignedRatio].speedMultiplier;
      }
    }
  }

  private getBodyPosition(b: OrbitalBodyState): { x: number; y: number } {
    if (b.ejected) {
      return { x: b.ejectX, y: b.ejectY };
    }
    const a = b.orbitRadiusFactor * this.maxOrbitRadius;
    const e = b.eccentricity;
    const semiMinor = a * Math.sqrt(Math.max(0.2, 1 - e * e));
    const focalOffset = a * e;

    // Slight radial wobble when chaotic / untuned
    const wobble =
      b.assignedRatio === 'chaotic'
        ? Math.sin(b.wobblePhase * 5.2) * 7 + Math.cos(b.wobblePhase * 8.1) * 3.5
        : 0;

    const localX = Math.cos(b.angle) * (a + wobble) - focalOffset;
    const localY = Math.sin(b.angle) * (semiMinor + wobble);

    const cosR = Math.cos(b.ellipseRotation);
    const sinR = Math.sin(b.ellipseRotation);

    return {
      x: this.cx + localX * cosR - localY * sinR,
      y: this.cy + localX * sinR + localY * cosR,
    };
  }

  private handleSelectFork(fork: RatioId): void {
    this.synth.unlock();
    this.selectedFork = fork;
    this.synth.playChordPreview(fork);

    // If a body is currently selected, immediately tune it!
    const target = this.bodies.find((b) => b.id === this.selectedBodyId && !b.ejected);
    if (target) {
      this.applyForkToBody(target, fork);
    }
    this.pushHud();
  }

  private applyForkToBody(body: OrbitalBodyState, fork: RatioId): void {
    const baseOmega = this.getBaseAngularSpeed();
    const forkDef = TUNING_FORKS[fork];

    if (this.mode === 'sandbox') {
      body.assignedRatio = fork;
      body.targetRatio = fork;
      body.angularSpeed = baseOmega * forkDef.speedMultiplier;
      body.locked = true;
      body.pulseGlow = 1;
      const pos = this.getBodyPosition(body);
      this.spawnRipple(pos.x, pos.y, forkDef.color, 64);
      this.spawnFloatingText(pos.x, pos.y - 26, `${fork} ${forkDef.shortInterval}`, forkDef.hexColor);
      return;
    }

    // Tutorial or Challenge
    if (body.locked) return;

    body.assignedRatio = fork;
    body.angularSpeed = baseOmega * forkDef.speedMultiplier;
    body.pulseGlow = 0.85;
    const pos = this.getBodyPosition(body);
    this.spawnRipple(pos.x, pos.y, forkDef.color, 58);

    if (fork === body.targetRatio) {
      this.spawnFloatingText(pos.x, pos.y - 28, `Tuned ${fork}! Tap on Beat!`, '#67e8f9');
      if (this.mode === 'tutorial' && this.tutorialStep === 1 && body.id === 'pluto') {
        this.tutorialStep = 2;
        this.tutorialProgress = 0;
        this.tutorialGoal = 3;
        this.selectedBodyId = 'pluto';
        // Introduce integer ratios -> musical chords popup
        if (!this.saveData.seenLessons.includes('integer_ratios')) {
          this.paused = true;
          this.overlay.showLessonModal(POPUP_LESSONS.integer_ratios, () => {
            this.markLessonSeen('integer_ratios');
          });
        }
      }
    } else {
      this.spawnFloatingText(
        pos.x,
        pos.y - 28,
        `Needs ${body.targetRatio} Fork`,
        '#fbbf24'
      );
    }
  }

  private handleCanvasTap(px: number, py: number): void {
    // Check if player tapped a planet/moon (generous 48px touch radius)
    let closestBody: OrbitalBodyState | null = null;
    let closestDist = 56;
    for (const b of this.bodies) {
      if (b.ejected) continue;
      const pos = this.getBodyPosition(b);
      const d = Phaser.Math.Distance.Between(px, py, pos.x, pos.y);
      if (d < closestDist) {
        closestDist = d;
        closestBody = b;
      }
    }

    if (closestBody) {
      this.selectedBodyId = closestBody.id;

      // In Sandbox, tapping a body assigns the selected fork and chimes it
      if (this.mode === 'sandbox') {
        if (closestBody.assignedRatio !== this.selectedFork) {
          this.applyForkToBody(closestBody, this.selectedFork);
        } else {
          const pos = this.getBodyPosition(closestBody);
          const def = TUNING_FORKS[this.selectedFork];
          closestBody.pulseGlow = 1;
          this.synth.playHarmonyChime(this.selectedFork, 'perfect');
          this.spawnRipple(pos.x, pos.y, def.color, 72);
        }
        this.pushHud();
        return;
      }

      // In Tutorial step 1, tapping Pluto with 3:2 selected tunes Pluto immediately
      if (
        !closestBody.locked &&
        closestBody.assignedRatio !== closestBody.targetRatio &&
        this.selectedFork === closestBody.targetRatio
      ) {
        this.applyForkToBody(closestBody, this.selectedFork);
        this.pushHud();
        return;
      }

      // Otherwise treat the tap as a rhythm beat tap on that body!
      this.triggerBeatTap(closestBody.id);
      return;
    }

    // Tapping open space or pendulum also counts as a beat tap on the active body
    this.triggerBeatTap();
  }

  /**
   * Evaluates rhythm timing against the swinging cosmic pendulum's center crossing
   * (beatPhase near 0.0 or 1.0).
   */
  triggerBeatTap(explicitBodyId?: string): string {
    if (this.screen !== 'playing' || this.paused || this.stageFinished) return 'ignored';
    this.synth.unlock();

    // Distance to nearest beat apex (0.0 = exact center crossing)
    const distToBeat = Math.min(this.beatPhase, 1 - this.beatPhase);

    // Choose target body
    let body =
      this.bodies.find((b) => b.id === explicitBodyId && !b.ejected) ??
      this.bodies.find((b) => b.id === this.selectedBodyId && !b.ejected) ??
      this.bodies.find((b) => !b.locked && !b.ejected) ??
      this.bodies[0];

    if (!body) return 'none';

    // In Challenge/Tutorial, if the body isn't tuned to its target ratio yet, auto-tune if selected fork matches
    if (
      this.mode !== 'sandbox' &&
      !body.locked &&
      body.assignedRatio !== body.targetRatio &&
      this.selectedFork === body.targetRatio
    ) {
      this.applyForkToBody(body, this.selectedFork);
    }

    const pos = this.getBodyPosition(body);
    const ratioForSound: RatioId =
      body.assignedRatio === 'chaotic' ? '1:1' : body.assignedRatio;

    // Generous, kid-friendly rhythm windows:
    // Perfect <= 0.16 of beat, Good <= 0.30 of beat, else Miss
    if (distToBeat <= 0.16) {
      return this.resolveBeatHit(body, pos, ratioForSound, 'perfect');
    } else if (distToBeat <= 0.31) {
      return this.resolveBeatHit(body, pos, ratioForSound, 'good');
    } else {
      // Missed beat -> red static ripple on wave ring & brightness drop!
      this.combo = 0;
      this.staticRedIntensity = 1.0;
      this.waveBrightness = Math.max(0.22, this.waveBrightness - 0.32);
      body.errorFlash = 1.0;

      if (this.mode === 'challenge') {
        this.stability = Math.max(0, this.stability - 8);
      } else if (this.mode === 'tutorial') {
        this.stability = Math.max(35, this.stability - 4);
      }

      this.synth.playDiscordantClash('miss');
      this.spawnRipple(pos.x, pos.y, 0xfb7185, 62);
      this.spawnFloatingText(pos.x, pos.y - 26, 'Off Beat!', '#fb7185');
      this.pushHud();
      this.syncWindowGameState();
      return 'miss';
    }
  }

  private resolveBeatHit(
    body: OrbitalBodyState,
    pos: { x: number; y: number },
    ratioForSound: RatioId,
    quality: 'perfect' | 'good'
  ): string {
    const isTunedCorrectly =
      this.mode === 'sandbox' || body.assignedRatio === body.targetRatio;

    if (!isTunedCorrectly) {
      // Tapped on beat, but wrong tuning fork is on this planet!
      this.staticRedIntensity = 0.7;
      body.errorFlash = 0.9;
      this.synth.playDiscordantClash('miss');
      this.spawnFloatingText(
        pos.x,
        pos.y - 28,
        `Pick ${body.targetRatio} Fork First!`,
        '#fbbf24'
      );
      return 'wrong_ratio';
    }

    this.combo += 1;
    const isPerfect = quality === 'perfect';
    const pts = (isPerfect ? 120 : 75) + Math.min(100, this.combo * 15);
    this.score += pts;
    this.stability = Math.min(100, this.stability + (isPerfect ? 7.5 : 4.5));
    this.waveBrightness = Math.min(1.0, this.waveBrightness + 0.18);
    this.staticRedIntensity = Math.max(0, this.staticRedIntensity - 0.4);
    body.pulseGlow = 1.0;
    body.stability = Math.min(100, body.stability + 18);

    this.synth.playHarmonyChime(ratioForSound, quality);
    this.spawnRipple(pos.x, pos.y, isPerfect ? 0xf0c975 : 0x67e8f9, isPerfect ? 86 : 64);
    this.spawnFloatingText(
      pos.x,
      pos.y - 28,
      isPerfect ? `PERFECT! +${pts}` : `GOOD! +${pts}`,
      isPerfect ? '#f0c975' : '#67e8f9'
    );

    // Tutorial progression
    if (this.mode === 'tutorial') {
      if (this.tutorialStep === 0 && body.id === 'neptune') {
        this.tutorialProgress += 1;
        if (this.tutorialProgress >= this.tutorialGoal) {
          this.tutorialStep = 1;
          this.tutorialProgress = 0;
          this.selectedBodyId = 'pluto';
          this.selectedFork = '3:2';
        }
      } else if (this.tutorialStep === 2 && body.id === 'pluto') {
        this.tutorialProgress += 1;
        body.lockHits = this.tutorialProgress;
        if (this.tutorialProgress >= this.tutorialGoal) {
          body.locked = true;
          this.tutorialStep = 3;
          this.completeTutorial();
        }
      }
    } else if (this.mode === 'challenge') {
      if (!body.locked) {
        body.lockHits += 1;
        if (body.lockHits >= body.requiredHits) {
          body.locked = true;
          this.spawnFloatingText(pos.x, pos.y - 46, `${body.name} LOCKED!`, '#6ee7b7');
          // Auto-select next unlocked body for smooth flow
          const nextBody = this.bodies.find((b) => !b.locked && !b.ejected);
          if (nextBody) {
            this.selectedBodyId = nextBody.id;
            if (this.saveData.unlockedForks.includes(nextBody.targetRatio)) {
              this.selectedFork = nextBody.targetRatio;
            }
          }
        }
      }
      this.checkChallengeWin();
    }

    this.pushHud();
    this.syncWindowGameState();
    return quality;
  }

  private completeTutorial(): void {
    this.stageFinished = true;
    this.saveData.tutorialCompleted = true;
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    void persistSave(this.saveData);
    this.synth.playVictoryFanfare();

    this.paused = true;
    this.overlay.showStageClearModal({
      title: 'Neptune & Pluto Locked (3:2)!',
      score: this.score,
      unlockedFork: null,
      hasNextStage: true,
      onNext: () => this.startMode('challenge', 0),
      onSandbox: () => this.startMode('sandbox', 0),
      onMenu: () => this.returnToTitle(),
    });
  }

  private checkChallengeWin(): void {
    if (this.stageFinished) return;
    const allLocked = this.bodies.every((b) => b.locked && !b.ejected);
    if (!allLocked) return;

    this.stageFinished = true;
    const timeBonus = Math.round(this.timeRemaining * 15);
    this.score += timeBonus;
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.highestStageCleared = Math.max(
      this.saveData.highestStageCleared,
      this.stageIndex
    );

    let newlyUnlocked: RatioId | null = null;
    if (
      this.currentStage.unlockForkId &&
      !this.saveData.unlockedForks.includes(this.currentStage.unlockForkId)
    ) {
      newlyUnlocked = this.currentStage.unlockForkId;
      this.saveData.unlockedForks.push(newlyUnlocked);
    }

    void persistSave(this.saveData);
    this.synth.playVictoryFanfare();

    const hasNext = this.stageIndex + 1 < CHALLENGE_STAGES.length;
    this.paused = true;
    this.overlay.showStageClearModal({
      title: `${this.currentStage.title} Harmonized!`,
      score: this.score,
      unlockedFork: newlyUnlocked,
      hasNextStage: hasNext,
      onNext: () => this.startMode('challenge', this.stageIndex + 1),
      onSandbox: () => this.startMode('sandbox', 0),
      onMenu: () => this.returnToTitle(),
    });
  }

  private triggerEjectionGameOver(reason: string): void {
    if (this.stageFinished) return;
    this.stageFinished = true;
    this.screen = 'gameover';
    this.staticRedIntensity = 1.0;
    this.waveBrightness = 0.2;
    this.synth.playDiscordantClash('eject');
    this.synth.updateHarmonicPad([], 0, false);

    // Eject any unlocked body dramatically
    const target = this.bodies.find((b) => !b.locked) ?? this.bodies[this.bodies.length - 1];
    if (target && !target.ejected) {
      const pos = this.getBodyPosition(target);
      target.ejected = true;
      target.ejectX = pos.x;
      target.ejectY = pos.y;
      const dx = pos.x - this.cx;
      const dy = pos.y - this.cy;
      const len = Math.max(1, Math.hypot(dx, dy));
      target.ejectVx = (dx / len) * 240 - (dy / len) * 140;
      target.ejectVy = (dy / len) * 240 + (dx / len) * 140;
    }

    this.paused = true;
    this.overlay.showGameOverModal({
      reason,
      score: this.score,
      onRetry: () => this.startMode(this.mode, this.stageIndex),
      onMenu: () => this.returnToTitle(),
    });
    this.pushHud();
    this.syncWindowGameState();
  }

  // ---------------- Sandbox Controls ----------------
  private sandboxAddBody(): void {
    if (this.bodies.length >= 5) return;
    this.synth.unlock();
    const idx = this.bodies.length;
    const ratioChoices: RatioId[] = ['3:2', '2:1', '4:3', '5:4', '8:5'];
    const ratio = ratioChoices[idx % ratioChoices.length];
    const forkDef = TUNING_FORKS[ratio];
    const baseOmega = this.getBaseAngularSpeed();

    const id = `sb_${Date.now()}_${idx}`;
    const spriteKey = SANDBOX_SPRITES[idx % SANDBOX_SPRITES.length];
    const newBody: OrbitalBodyState = {
      id,
      name: `World ${idx + 1}`,
      spriteKey,
      orbitRadiusFactor: 0.34 + idx * 0.145,
      eccentricity: idx === 1 ? 0.24 : 0,
      ellipseRotation: idx * 0.5,
      sizeFactor: 0.78,
      accentColor: forkDef.color,
      targetRatio: ratio,
      assignedRatio: this.sandboxChaos ? 'chaotic' : ratio,
      angularSpeed: baseOmega * (this.sandboxChaos ? 0.81 : forkDef.speedMultiplier),
      angle: idx * 1.1,
      prevAngle: idx * 1.1,
      stability: 95,
      lockHits: 1,
      requiredHits: 1,
      locked: !this.sandboxChaos,
      ejected: false,
      ejectX: 0,
      ejectY: 0,
      ejectVx: 0,
      ejectVy: 0,
      pulseGlow: 1,
      errorFlash: 0,
      wobblePhase: 0,
    };

    this.bodies.push(newBody);
    const sprite = this.add.image(this.cx, this.cy, spriteKey).setOrigin(0.5).setDepth(10);
    this.bodySprites.set(id, sprite);
    const label = this.add
      .text(this.cx, this.cy, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#f8fafc',
        backgroundColor: 'rgba(7,11,24,0.72)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(11);
    this.bodyLabels.set(id, label);
    this.selectedBodyId = id;
    this.synth.playChordPreview(ratio);
    this.pushHud();
  }

  private sandboxRemoveBody(): void {
    if (this.bodies.length <= 1) return;
    const removed = this.bodies.pop();
    if (!removed) return;
    this.bodySprites.get(removed.id)?.destroy();
    this.bodyLabels.get(removed.id)?.destroy();
    this.bodySprites.delete(removed.id);
    this.bodyLabels.delete(removed.id);
    if (this.selectedBodyId === removed.id) {
      this.selectedBodyId = this.bodies[this.bodies.length - 1]?.id ?? null;
    }
    this.pushHud();
  }

  private applySandboxChaos(): void {
    const baseOmega = this.getBaseAngularSpeed();
    for (let i = 1; i < this.bodies.length; i++) {
      const b = this.bodies[i];
      if (this.sandboxChaos) {
        b.assignedRatio = 'chaotic';
        b.angularSpeed = baseOmega * (0.71 + i * 0.17);
        b.locked = false;
      } else {
        b.assignedRatio = b.targetRatio;
        b.angularSpeed = baseOmega * TUNING_FORKS[b.targetRatio].speedMultiplier;
        b.locked = true;
      }
    }
    if (this.sandboxChaos) {
      this.staticRedIntensity = 0.85;
      this.stability = 32;
      this.synth.playDiscordantClash('miss');
    } else {
      this.staticRedIntensity = 0;
      this.stability = 95;
      this.synth.playHarmonyChime('3:2', 'perfect');
    }
  }

  // ---------------- Main Loop ----------------
  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.pollHardwareGamepad();

    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.renderScene();

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.1) {
      this.hudThrottle = 0;
      this.pushHud();
      this.syncWindowGameState();
    }
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    let pressed = false;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed) {
        pressed = true;
        break;
      }
    }
    if (pressed && !this.prevGamepadButtons) {
      this.synth.unlock();
      if (this.overlay.isModalOpen()) {
        this.overlay.closeModal();
      } else if (this.screen === 'playing' && !this.paused) {
        this.triggerBeatTap();
      }
    }
    this.prevGamepadButtons = pressed;
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Advance beat pendulum clock
    const beatsPerSec = this.bpm / 60;
    const prevPhase = this.beatPhase;
    this.beatPhase = (this.beatPhase + dt * beatsPerSec) % 1;

    // Detect exact beat crossing (phase wraps 1 -> 0)
    if (this.beatPhase < prevPhase) {
      this.beatIndex += 1;
      if (this.screen === 'playing') {
        this.synth.playPendulumTick(this.beatIndex % 4 === 0);
        if (this.mode === 'sandbox' && this.sandboxAutoPlay) {
          if (this.sandboxChaos) {
            this.staticRedIntensity = 0.65;
            this.synth.playDiscordantClash('miss');
          } else {
            const b = this.bodies[this.beatIndex % this.bodies.length];
            if (b && b.assignedRatio !== 'chaotic') {
              b.pulseGlow = 0.9;
              this.synth.playHarmonyChime(b.assignedRatio, 'conjunction');
              const pos = this.getBodyPosition(b);
              this.spawnRipple(pos.x, pos.y, TUNING_FORKS[b.assignedRatio].color, 54);
            }
          }
        }
      }
    }

    // Decay visual effects
    this.staticRedIntensity = Math.max(0, this.staticRedIntensity - dt * 1.45);
    const targetBright = this.sandboxChaos
      ? 0.35
      : 0.35 + (this.stability / 100) * 0.65;
    this.waveBrightness += (targetBright - this.waveBrightness) * Math.min(1, dt * 4);

    // Advance celestial bodies
    let chaoticCount = 0;
    for (const b of this.bodies) {
      if (b.ejected) {
        b.ejectX += b.ejectVx * dt;
        b.ejectY += b.ejectVy * dt;
        continue;
      }
      b.prevAngle = b.angle;
      b.angle = (b.angle + b.angularSpeed * dt) % (Math.PI * 2);
      b.wobblePhase += dt;
      b.pulseGlow = Math.max(0, b.pulseGlow - dt * 2.2);
      b.errorFlash = Math.max(0, b.errorFlash - dt * 2.6);
      if (b.assignedRatio === 'chaotic') chaoticCount += 1;
    }

    // Check planetary conjunctions (when two locked bodies cross the same radial angle)
    for (let i = 0; i < this.bodies.length; i++) {
      for (let j = i + 1; j < this.bodies.length; j++) {
        const a = this.bodies[i];
        const b = this.bodies[j];
        if (a.ejected || b.ejected || a.assignedRatio === 'chaotic' || b.assignedRatio === 'chaotic') {
          continue;
        }
        const diff = Math.abs(Phaser.Math.Angle.Wrap(a.angle - b.angle));
        if (diff < 0.06 && Math.abs(Phaser.Math.Angle.Wrap(a.prevAngle - b.prevAngle)) >= 0.06) {
          const p1 = this.getBodyPosition(a);
          const p2 = this.getBodyPosition(b);
          this.conjunctionFlashes.push({
            x1: p1.x,
            y1: p1.y,
            x2: p2.x,
            y2: p2.y,
            color: 0xf0c975,
            alpha: 0.95,
          });
          if (this.screen === 'playing') {
            this.synth.playHarmonyChime(b.assignedRatio, 'conjunction');
          }
        }
      }
    }

    // Challenge mode stability drain & countdown (paused while reading explanation modals)
    if (
      this.screen === 'playing' &&
      this.mode === 'challenge' &&
      !this.stageFinished &&
      !this.paused &&
      !this.overlay.isModalOpen()
    ) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      // Chaotic (untuned) worlds drain stability noticeably; tuned unlocked worlds drain very gently
      const drainRate = chaoticCount * 1.65 + (this.bodies.some((b) => !b.locked) ? 0.7 : 0);
      this.stability = Math.max(0, this.stability - drainRate * dt);
      if (chaoticCount > 0) {
        this.staticRedIntensity = Math.max(this.staticRedIntensity, 0.22);
      }

      if (this.stability <= 0) {
        this.triggerEjectionGameOver(
          'Stability collapsed from chaotic gravitational tugs, ejecting an unstable world!'
        );
      } else if (this.timeRemaining <= 0) {
        this.triggerEjectionGameOver(
          'Time ran out before every orbital resonance could be locked!'
        );
      }
    }

    // Update sustained orchestral harmonic pad
    if (this.screen === 'playing') {
      const activeRatios: RatioId[] = this.bodies
        .filter((b) => !b.ejected && b.assignedRatio !== 'chaotic')
        .map((b) => b.assignedRatio as RatioId);
      this.synth.updateHarmonicPad(activeRatios, this.stability / 100, !this.sandboxChaos);
    } else {
      this.synth.updateHarmonicPad([], 0, false);
    }

    // Update VFX lists
    for (let i = this.conjunctionFlashes.length - 1; i >= 0; i--) {
      this.conjunctionFlashes[i].alpha -= dt * 1.6;
      if (this.conjunctionFlashes[i].alpha <= 0) this.conjunctionFlashes.splice(i, 1);
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 7);
      r.alpha -= dt * 1.9;
      if (r.alpha <= 0) this.ripples.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= dt * 28;
      ft.obj.setPosition(ft.x, ft.y).setAlpha(Math.max(0, ft.life / ft.maxLife));
      if (ft.life <= 0) {
        ft.obj.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  // ---------------- Rendering ----------------
  private renderScene(): void {
    this.orbitGfx.clear();
    this.waveGfx.clear();
    this.fxGfx.clear();
    this.pendulumGfx.clear();

    // Gentle rotation on central star
    this.centerSprite.setRotation(this.simTime * 0.14);

    this.drawOrbitalPaths();
    this.drawMusicalWaveRing();
    this.drawBodies();
    this.drawConjunctionsAndRipples();

    // Show swinging cosmic pendulum during gameplay (and softly on title)
    const showPendulum = this.screen === 'playing';
    this.pendulumLabel.setVisible(showPendulum);
    if (showPendulum) {
      this.drawCosmicPendulum();
    }
  }

  private drawOrbitalPaths(): void {
    for (const b of this.bodies) {
      if (b.ejected) continue;
      const a = b.orbitRadiusFactor * this.maxOrbitRadius;
      const e = b.eccentricity;
      const semiMinor = a * Math.sqrt(Math.max(0.2, 1 - e * e));
      const focalOffset = a * e;
      const cosR = Math.cos(b.ellipseRotation);
      const sinR = Math.sin(b.ellipseRotation);

      const isChaotic = b.assignedRatio === 'chaotic';
      const isSelected = b.id === this.selectedBodyId && this.screen === 'playing';
      const ringColor = isChaotic
        ? 0xfb7185
        : b.locked
          ? b.accentColor
          : 0x94a3b8;
      const alpha = isSelected ? 0.72 : b.locked ? 0.48 : 0.34;

      // Outer glow pass
      this.orbitGfx.lineStyle(isSelected ? 5 : 3.5, ringColor, alpha * 0.32);
      this.strokeEllipsePath(a, semiMinor, focalOffset, cosR, sinR, isChaotic);

      // Crisp inner ring
      this.orbitGfx.lineStyle(isSelected ? 2 : 1.4, ringColor, alpha);
      this.strokeEllipsePath(a, semiMinor, focalOffset, cosR, sinR, isChaotic);
    }
  }

  private strokeEllipsePath(
    a: number,
    b: number,
    focalOffset: number,
    cosR: number,
    sinR: number,
    jitter: boolean
  ): void {
    const segs = 72;
    this.orbitGfx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const th = (i / segs) * Math.PI * 2;
      const j = jitter ? Math.sin(th * 9 + this.simTime * 11) * 3.5 : 0;
      const lx = Math.cos(th) * (a + j) - focalOffset;
      const ly = Math.sin(th) * (b + j);
      const wx = this.cx + lx * cosR - ly * sinR;
      const wy = this.cy + lx * sinR + ly * cosR;
      if (i === 0) this.orbitGfx.moveTo(wx, wy);
      else this.orbitGfx.lineTo(wx, wy);
    }
    this.orbitGfx.closePath();
    this.orbitGfx.strokePath();
  }

  /**
   * Central Musical Wave-Ring Oscilloscope!
   * Glows brighter & smoother as stability increases; ripples with jagged red static
   * and drops in brightness when a beat is missed or orbits are chaotic.
   */
  private drawMusicalWaveRing(): void {
    const baseR = this.maxOrbitRadius * 0.255;
    const segments = 128;
    const redAmt = this.staticRedIntensity;
    const bright = this.waveBrightness;

    // Collect harmonic frequencies from active non-chaotic bodies
    const harmonics: Array<{ freq: number; amp: number; phase: number }> = [];
    for (const b of this.bodies) {
      if (b.ejected) continue;
      if (b.assignedRatio !== 'chaotic') {
        const def = TUNING_FORKS[b.assignedRatio];
        harmonics.push({
          freq: Math.round(def.numerator * 2),
          amp: (b.locked ? 7.5 : 4.2) * bright,
          phase: this.simTime * (1.8 + def.freqRatio),
        });
      }
    }
    if (harmonics.length === 0) {
      harmonics.push({ freq: 4, amp: 4 * bright, phase: this.simTime * 2 });
    }

    // Color blends between radiant gold/cyan and harsh crimson red static
    const mainColor = redAmt > 0.35 ? 0xfb7185 : bright > 0.72 ? 0xf0c975 : 0x67e8f9;
    const glowColor = redAmt > 0.35 ? 0xf43f5e : 0x38bdf8;
    const mainAlpha = Phaser.Math.Clamp(0.28 + bright * 0.72, 0.22, 1.0);

    // Draw outer soft halo + crisp core waveform
    for (let pass = 0; pass < 2; pass++) {
      const isHalo = pass === 0;
      this.waveGfx.lineStyle(
        isHalo ? 7 : 2.4,
        isHalo ? glowColor : mainColor,
        isHalo ? mainAlpha * 0.28 : mainAlpha
      );
      this.waveGfx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        let offset = 0;
        for (const h of harmonics) {
          offset += Math.sin(theta * h.freq - h.phase) * h.amp;
        }
        // Jagged red static interference on missed beat / chaos
        if (redAmt > 0.05) {
          const staticSpike =
            Math.sin(theta * 29 + this.simTime * 42) *
            Math.cos(theta * 17 - this.simTime * 31) *
            16 *
            redAmt;
          offset += staticSpike;
        }
        // Subtle beat pulse on the wave ring
        const beatBump = Math.exp(-Math.min(this.beatPhase, 1 - this.beatPhase) * 10) * 4 * bright;
        const r = baseR + offset * 0.55 + beatBump;
        const x = this.cx + Math.cos(theta) * r;
        const y = this.cy + Math.sin(theta) * r;
        if (i === 0) this.waveGfx.moveTo(x, y);
        else this.waveGfx.lineTo(x, y);
      }
      this.waveGfx.closePath();
      this.waveGfx.strokePath();
    }
  }

  private drawBodies(): void {
    const distToBeat = Math.min(this.beatPhase, 1 - this.beatPhase);
    const beatCueProgress = 1 - this.beatPhase; // shrinks toward 0 right on the beat

    for (const b of this.bodies) {
      const sprite = this.bodySprites.get(b.id);
      const label = this.bodyLabels.get(b.id);
      if (!sprite || !label) continue;

      const pos = this.getBodyPosition(b);
      const diameter = Math.max(30, this.maxOrbitRadius * 0.19 * b.sizeFactor);
      const pulseScale = 1 + b.pulseGlow * 0.22;
      sprite.setPosition(pos.x, pos.y).setDisplaySize(diameter * pulseScale, diameter * pulseScale);

      if (b.errorFlash > 0.1) {
        sprite.setTint(0xfb7185).setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }

      // Contracting golden beat-target ring around active/selected body during gameplay
      const isTutorialTarget =
        this.mode === 'tutorial' &&
        ((this.tutorialStep === 0 && b.id === 'neptune') ||
          (this.tutorialStep >= 1 && b.id === 'pluto'));
      const isSelected = b.id === this.selectedBodyId;

      if (this.screen === 'playing' && !b.ejected && (isSelected || isTutorialTarget || !b.locked)) {
        const ringR = diameter * 0.56 + beatCueProgress * 26;
        const inWindow = distToBeat <= 0.18;
        const cueColor =
          b.assignedRatio === 'chaotic' && this.mode !== 'sandbox'
            ? 0xfb7185
            : inWindow
              ? 0xf0c975
              : 0x67e8f9;
        this.fxGfx.lineStyle(inWindow ? 3 : 1.8, cueColor, inWindow ? 0.95 : 0.45);
        this.fxGfx.strokeCircle(pos.x, pos.y, ringR);
      }

      // Crisp ratio badge below planet
      if (b.ejected) {
        label.setVisible(false);
      } else {
        label.setVisible(true);
        let badge = b.name;
        if (this.screen === 'playing') {
          if (b.assignedRatio === 'chaotic') {
            badge = `${b.name} • Needs ${b.targetRatio}`;
            label.setColor('#fb7185');
          } else if (b.locked) {
            badge = `${b.name} ${b.assignedRatio}`;
            label.setColor('#6ee7b7');
          } else {
            badge = `${b.name} ${b.assignedRatio} (${b.lockHits}/${b.requiredHits})`;
            label.setColor('#f0c975');
          }
        } else {
          badge = `${b.name} ${b.targetRatio}`;
          label.setColor('#cbd5e1');
        }
        label.setText(badge).setPosition(pos.x, pos.y + diameter * 0.56 + 3);
      }
    }
  }

  /**
   * Swinging Cosmic Pendulum at the edge of the screen.
   * Angle = maxAngle * sin(beatPhase * PI) -> crosses center (0 rad) right on every beat!
   */
  private drawCosmicPendulum(): void {
    const px = this.pendPivotX;
    const py = this.pendPivotY;
    const L = this.pendLength;
    const maxAngle = 0.44;
    // Alternate swing direction each beat so motion is a smooth continuous pendulum!
    const dir = this.beatIndex % 2 === 0 ? 1 : -1;
    const angle = dir * maxAngle * Math.sin(this.beatPhase * Math.PI);

    const bobX = px + Math.sin(angle) * L;
    const bobY = py + Math.cos(angle) * L;
    const gateX = px;
    const gateY = py + L;

    const distToBeat = Math.min(this.beatPhase, 1 - this.beatPhase);
    const inSweetSpot = distToBeat <= 0.16;

    // Subtle brass arc track
    this.pendulumGfx.lineStyle(2, 0xf0c975, 0.25);
    this.pendulumGfx.beginPath();
    this.pendulumGfx.arc(px, py, L, Math.PI * 0.5 - maxAngle, Math.PI * 0.5 + maxAngle, false);
    this.pendulumGfx.strokePath();

    // Sweet-spot Beat Gate at center apex
    const gateColor = this.staticRedIntensity > 0.4 ? 0xfb7185 : inSweetSpot ? 0xf0c975 : 0x67e8f9;
    this.pendulumGfx.lineStyle(inSweetSpot ? 3.5 : 2, gateColor, inSweetSpot ? 0.95 : 0.55);
    this.pendulumGfx.strokeCircle(gateX, gateY, inSweetSpot ? 17 : 13);
    if (inSweetSpot) {
      this.pendulumGfx.fillStyle(0xf0c975, 0.28);
      this.pendulumGfx.fillCircle(gateX, gateY, 22);
    }

    // Pivot finial
    this.pendulumGfx.fillStyle(0xf0c975, 0.95);
    this.pendulumGfx.fillCircle(px, py, 6);

    // Pendulum rod
    this.pendulumGfx.lineStyle(2.5, 0xf0c975, 0.8);
    this.pendulumGfx.beginPath();
    this.pendulumGfx.moveTo(px, py);
    this.pendulumGfx.lineTo(bobX, bobY);
    this.pendulumGfx.strokePath();

    // Luminous crystal bob
    this.pendulumGfx.fillStyle(gateColor, 0.3);
    this.pendulumGfx.fillCircle(bobX, bobY, 16);
    this.pendulumGfx.fillStyle(0xf8fafc, 0.95);
    this.pendulumGfx.fillCircle(bobX, bobY, 8);
    this.pendulumGfx.lineStyle(2, 0xf0c975, 1);
    this.pendulumGfx.strokeCircle(bobX, bobY, 10);
  }

  private drawConjunctionsAndRipples(): void {
    for (const c of this.conjunctionFlashes) {
      this.fxGfx.lineStyle(2.5, c.color, c.alpha);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(c.x1, c.y1);
      this.fxGfx.lineTo(c.x2, c.y2);
      this.fxGfx.strokePath();
    }
    for (const r of this.ripples) {
      this.fxGfx.lineStyle(2.5, r.color, r.alpha);
      this.fxGfx.strokeCircle(r.x, r.y, r.radius);
    }
  }

  private spawnRipple(x: number, y: number, color: number, maxRadius: number): void {
    this.ripples.push({ x, y, radius: 14, maxRadius, color, alpha: 0.9 });
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const obj = this.add
      .text(x, y, text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color,
        stroke: '#070b18',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(16);
    this.floatingTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0, obj });
  }

  private getCoachCopy(): { step: string; body: string } {
    if (this.mode === 'tutorial') {
      if (this.tutorialStep === 0) {
        return {
          step: `Tutorial Step 1 of 3 (${this.tutorialProgress}/${this.tutorialGoal})`,
          body: 'Tap Neptune (or press Space) right as the Cosmic Pendulum swings through the gold ring!',
        };
      }
      if (this.tutorialStep === 1) {
        return {
          step: 'Tutorial Step 2 of 3',
          body: 'Pluto is wobbling! Click the 3:2 Tuning Fork below, then tap Pluto to tune its orbit.',
        };
      }
      if (this.tutorialStep === 2) {
        return {
          step: `Tutorial Step 3 of 3 (${this.tutorialProgress}/${this.tutorialGoal})`,
          body: 'Now tap Pluto on beat 3 times to lock the 3:2 Perfect Fifth chord!',
        };
      }
      return {
        step: 'Tutorial Complete',
        body: 'Neptune and Pluto are locked in a peaceful 3:2 orbital resonance!',
      };
    }

    if (this.mode === 'sandbox') {
      return {
        step: 'Cosmic Sandbox',
        body: 'Tap any planet to select it, then pick any Integer Ratio tuning fork below to hear its musical chord.',
      };
    }

    // Challenge mode helpful live cue
    const nextUnlocked = this.bodies.find((b) => !b.locked && !b.ejected);
    if (nextUnlocked && nextUnlocked.assignedRatio !== nextUnlocked.targetRatio) {
      return {
        step: `Stage ${this.stageIndex + 1} of ${CHALLENGE_STAGES.length}`,
        body: `Select the ${nextUnlocked.targetRatio} Tuning Fork and tap ${nextUnlocked.name} to stop its chaotic wobble!`,
      };
    }
    if (nextUnlocked) {
      return {
        step: `Stage ${this.stageIndex + 1} of ${CHALLENGE_STAGES.length}`,
        body: `Tap ${nextUnlocked.name} on beat (${nextUnlocked.lockHits}/${nextUnlocked.requiredHits}) to lock its ${nextUnlocked.targetRatio} harmony!`,
      };
    }
    return { step: '', body: '' };
  }

  private pushHud(): void {
    const coach = this.getCoachCopy();
    const stageTitle =
      this.mode === 'sandbox'
        ? 'Cosmic Sandbox'
        : this.mode === 'tutorial'
          ? 'Guided Tutorial: Neptune & Pluto'
          : this.currentStage.title;
    const stageSubtitle =
      this.mode === 'sandbox'
        ? `Free Composition • ${this.bpm} BPM`
        : this.currentStage.subtitle;

    const snap: HudSnapshot = {
      screen: this.screen,
      mode: this.mode,
      stageIndex: this.stageIndex,
      stageTitle,
      stageSubtitle,
      stability: this.stability,
      score: this.score,
      combo: this.combo,
      timeRemaining: this.timeRemaining,
      bpm: this.bpm,
      selectedFork: this.selectedFork,
      selectedBodyId: this.selectedBodyId,
      unlockedForks: this.saveData.unlockedForks,
      tutorialStep: this.tutorialStep,
      tutorialProgress: this.tutorialProgress,
      tutorialGoal: this.tutorialGoal,
      coachStepText: coach.step,
      coachBodyText: coach.body,
      sandboxAutoPlay: this.sandboxAutoPlay,
      sandboxChaos: this.sandboxChaos,
      bodyCount: this.bodies.length,
      muted: this.synth.isMuted(),
      modalOpen: this.overlay.isModalOpen(),
    };
    this.overlay.renderHud(snap);
  }
}
