import { createAudio } from '@pillowfort/web-kit/audio';
import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import {
  computeFunnelMetrics,
  computeTrajectoryPreview,
  evaluateLaunch,
  getLaunchOrigin,
  samplePolyline,
} from './physics';
import { GravityWellRenderer, Particle } from './renderer';
import {
  FunnelMetrics,
  Point2D,
  ProbeState,
  SaveData,
  ScreenState,
  TrajectoryPreview,
  WorldData,
} from './types';
import { LabUI } from './ui';
import { CONCEPT_CARDS, getWorldById, WORLDS } from './worlds';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  totalScore: 0,
  highScore: 0,
  completedTutorial: false,
  seenConcepts: [],
  worldProgress: {},
  selectedWorldId: 'comet67p',
};

const SAVE_KEY = 'gravity_well_lab_save';

class GravityWellApp {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer = new GravityWellRenderer();
  private ui: LabUI;
  private audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.65,
    muteStorageKey: 'gravity_well_lab_muted',
    defaultSfxMinGapMs: 45,
  });

  private screen: ScreenState = 'title';
  private paused = false;
  private audioStarted = false;
  private width = 1280;
  private height = 720;
  private isCompact = false;
  private time = 0;
  private lastRafMs = 0;

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private currentWorld: WorldData = WORLDS[0];
  private compareWorld: WorldData | null = null;
  private metrics: FunnelMetrics;
  private compareMetrics: FunnelMetrics | null = null;

  private launchVelocityKmS = 0.0006; // starts slightly below escape on Comet 67P so player discovers green lock
  private launchAngleDeg = 58;
  private wasEscapeLocked = false;
  private preview: TrajectoryPreview;
  private probe: ProbeState;
  private particles: Particle[] = [];
  private escapeFlash = 0;

  private isDraggingAim = false;
  private dragPointer: Point2D | null = null;

  private tutorialStep = 0; // 0 = inactive, 1..3 = active onboarding steps
  private activeConceptId: string | null = null;
  private pendingConceptQueue: string[] = [];

  private gamepadCooldown = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    this.canvas = document.getElementById('sim-canvas') as HTMLCanvasElement;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D canvas context');
    this.ctx = ctx;

    this.metrics = computeFunnelMetrics(this.currentWorld, this.width, this.height, false);
    this.preview = computeTrajectoryPreview(
      this.currentWorld,
      this.metrics,
      this.launchVelocityKmS,
      this.launchAngleDeg,
    );
    this.probe = this.createReadyProbe();

    this.ui = new LabUI({
      onStart: () => this.startMission(),
      onSelectWorld: (id) => this.selectWorld(id, true),
      onCompareWorld: (id) => this.setCompareWorld(id),
      onVelocityChange: (v) => this.setLaunchParams(v, this.launchAngleDeg),
      onAngleChange: (a) => this.setLaunchParams(this.launchVelocityKmS, a),
      onLaunch: () => this.launchProbe(),
      onNextWorld: () => this.selectNextWorld(),
      onToggleMute: () => this.toggleMute(),
      onSkipTutorial: () => this.completeTutorial(),
      onReplayTutorial: () => this.startTutorial(),
      onDismissConcept: () => this.onConceptDismissed(),
      onUiClick: () => this.playSfx('click'),
    });

    this.handleResize();
    this.bindInputs();
    this.registerWindowGame();
    this.preloadAssetsAndSave();

    this.lastRafMs = performance.now();
    requestAnimationFrame((now) => this.loop(now));
  }

  private async preloadAssetsAndSave(): Promise<void> {
    // Wait for offline fonts so canvas telemetry uses Space Mono cleanly
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.catch(() => {});
    }

    // Load audio tracks (decoded lazily after first user gesture unlock)
    this.audio
      .load({
        bgm: 'assets/audio/space_ambient.mp3',
        click: 'assets/audio/sfx_click.wav',
        lock: 'assets/audio/sfx_lock.wav',
        launch: 'assets/audio/sfx_launch.wav',
        escape: 'assets/audio/sfx_escape.wav',
        capture: 'assets/audio/sfx_capture.wav',
        switch: 'assets/audio/sfx_switch.wav',
      })
      .catch(() => {});

    // Hydrate persistent progress defensively
    try {
      const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          totalScore: Number.isFinite(loaded.totalScore) ? Number(loaded.totalScore) : 0,
          highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
          completedTutorial: Boolean(loaded.completedTutorial),
          seenConcepts: Array.isArray(loaded.seenConcepts) ? [...loaded.seenConcepts] : [],
          worldProgress:
            loaded.worldProgress && typeof loaded.worldProgress === 'object'
              ? { ...loaded.worldProgress }
              : {},
          selectedWorldId:
            typeof loaded.selectedWorldId === 'string' &&
            WORLDS.some((w) => w.id === loaded.selectedWorldId)
              ? loaded.selectedWorldId
              : DEFAULT_SAVE.selectedWorldId,
        };
      }
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }

    this.ui.updateScore(this.save.totalScore);
    this.ui.updateMuteButton(this.audio.isMuted());

    // On title screen, showcase Saturn's iconic funnel behind the title overlay
    this.currentWorld = getWorldById('saturn');
    this.launchVelocityKmS = this.currentWorld.escapeVelocityKmS * 1.05;
    this.recomputeGeometry();

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [SAVE_KEY]: this.save,
        high_score: this.save.highScore,
      }),
      { intervalMs: 12000 },
    );

    window.addEventListener('beforeunload', () => {
      this.unsubscribeAutoSave?.();
    });
  }

  private unlockAudioOnce(): void {
    if (this.audioStarted) return;
    this.audioStarted = true;
    this.audio.unlock();
    this.audio.playBgm('bgm', { loop: true, fadeMs: 900 });
    this.ui.updateMuteButton(this.audio.isMuted());
  }

  private playSfx(key: string, rate = 1): void {
    if (!this.audioStarted) return;
    this.audio.playSfx(key, { rate });
  }

  private toggleMute(): void {
    this.unlockAudioOnce();
    const muted = this.audio.toggleMute();
    this.ui.updateMuteButton(muted);
  }

  private startMission(): void {
    this.unlockAudioOnce();
    this.playSfx('click');
    this.screen = 'playing';
    this.ui.showGameplay();

    // Start on Comet 67P for new players (or last selected world for returning players)
    const startId = this.save.completedTutorial ? this.save.selectedWorldId : 'comet67p';
    this.selectWorld(startId, false);

    if (!this.save.completedTutorial) {
      this.startTutorial();
    }
  }

  private startTutorial(): void {
    this.tutorialStep = 1;
    this.ui.updateTutorial(1);
    // Start slightly below escape velocity so the player actively experiences turning the arc green
    this.setLaunchParams(this.currentWorld.escapeVelocityKmS * 0.65, 58, false);
  }

  private completeTutorial(): void {
    this.tutorialStep = 0;
    this.save.completedTutorial = true;
    this.ui.updateTutorial(0);
    this.persistSave();
  }

  private createReadyProbe(): ProbeState {
    const origin = getLaunchOrigin(this.metrics);
    return {
      phase: 'ready',
      x: origin.x,
      y: origin.y,
      vx: 0,
      vy: 0,
      angleRad: -(this.launchAngleDeg * Math.PI) / 180,
      progress: 0,
      speedNorm: 0,
      trail: [],
      launchVelocityKmS: this.launchVelocityKmS,
      launchAngleDeg: this.launchAngleDeg,
      willEscape: this.preview.willEscape,
      efficiency: this.preview.efficiency,
      ascentPath: [],
      slideBackPath: [],
      apexPoint: origin,
      resultTimer: 0,
    };
  }

  public selectWorld(worldId: string, playAudio = true): void {
    const world = getWorldById(worldId);
    this.currentWorld = world;
    this.save.selectedWorldId = world.id;
    if (playAudio) this.playSfx('switch');

    // Clear compare if comparing against self
    if (this.compareWorld?.id === world.id) {
      this.compareWorld = null;
      this.compareMetrics = null;
      this.ui.updateCompareState(null);
    }

    // Default velocity to ~68% of escape velocity so player actively dials into green lock
    this.launchVelocityKmS = Number((world.escapeVelocityKmS * 0.68).toFixed(5));
    this.wasEscapeLocked = false;
    this.ui.hideResult();
    this.particles = [];
    this.recomputeGeometry();
    this.probe = this.createReadyProbe();

    this.ui.updateWorld(
      world,
      this.launchVelocityKmS,
      this.launchAngleDeg,
      this.save.worldProgress,
    );
    this.ui.updateTelemetry(this.launchVelocityKmS, this.launchAngleDeg, this.preview, true);

    if (this.tutorialStep === 3) {
      this.completeTutorial();
    }

    // Trigger world-specific educational concept card on first visit
    if (this.screen === 'playing' && world.conceptTrigger) {
      this.triggerConceptIfNew(world.conceptTrigger);
    }
  }

  private selectNextWorld(): void {
    const idx = WORLDS.findIndex((w) => w.id === this.currentWorld.id);
    const nextIdx = (idx + 1) % WORLDS.length;
    this.selectWorld(WORLDS[nextIdx].id, true);
  }

  private setCompareWorld(worldId: string | null): void {
    if (!worldId || worldId === this.currentWorld.id) {
      this.compareWorld = null;
      this.compareMetrics = null;
    } else {
      this.compareWorld = getWorldById(worldId);
      this.compareMetrics = computeFunnelMetrics(
        this.compareWorld,
        this.width,
        this.height,
        this.isCompact,
      );
      if (this.screen === 'playing') {
        this.triggerConceptIfNew('density_vs_mass');
      }
      if (this.tutorialStep === 3) {
        this.completeTutorial();
      }
    }
    this.ui.updateCompareState(this.compareWorld?.id ?? null);
  }

  public setLaunchParams(velocityKmS: number, angleDeg?: number, playLockSfx = true): void {
    const minV = this.currentWorld.maxSliderKmS * 0.04;
    this.launchVelocityKmS = Math.max(minV, Math.min(this.currentWorld.maxSliderKmS, velocityKmS));
    if (angleDeg !== undefined) {
      this.launchAngleDeg = Math.max(25, Math.min(85, angleDeg));
    }

    // If probe already finished a previous run, reset it cleanly to launch pad
    if (this.probe.phase === 'escaped' || this.probe.phase === 'captured') {
      this.probe = this.createReadyProbe();
      this.ui.hideResult();
    }

    this.preview = computeTrajectoryPreview(
      this.currentWorld,
      this.metrics,
      this.launchVelocityKmS,
      this.launchAngleDeg,
    );

    if (this.probe.phase === 'ready') {
      this.probe.launchVelocityKmS = this.launchVelocityKmS;
      this.probe.launchAngleDeg = this.launchAngleDeg;
      this.probe.willEscape = this.preview.willEscape;
      this.probe.efficiency = this.preview.efficiency;
    }

    // Play crisp harmonic lock-in chime when crossing from sub-escape -> glowing green!
    if (playLockSfx && this.preview.willEscape && !this.wasEscapeLocked) {
      this.playSfx('lock');
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.ui.updateTutorial(2);
      }
    }
    this.wasEscapeLocked = this.preview.willEscape;

    this.ui.updateTelemetry(
      this.launchVelocityKmS,
      this.launchAngleDeg,
      this.preview,
      this.probe.phase === 'ready',
    );
  }

  public launchProbe(): void {
    if (this.screen !== 'playing') return;
    if (this.probe.phase === 'ascending' || this.probe.phase === 'sliding_back') return;

    this.unlockAudioOnce();
    this.ui.hideResult();
    this.playSfx('launch');

    // Re-sync preview before launch
    this.preview = computeTrajectoryPreview(
      this.currentWorld,
      this.metrics,
      this.launchVelocityKmS,
      this.launchAngleDeg,
    );

    const origin = getLaunchOrigin(this.metrics);
    this.probe = {
      phase: 'ascending',
      x: origin.x,
      y: origin.y,
      vx: 0,
      vy: 0,
      angleRad: -(this.launchAngleDeg * Math.PI) / 180,
      progress: 0,
      speedNorm: 1,
      trail: [{ x: origin.x, y: origin.y }],
      launchVelocityKmS: this.launchVelocityKmS,
      launchAngleDeg: this.launchAngleDeg,
      willEscape: this.preview.willEscape,
      efficiency: this.preview.efficiency,
      ascentPath: [...this.preview.ascentPoints],
      slideBackPath: [...this.preview.slideBackPoints],
      apexPoint: { ...this.preview.apexPoint },
      resultTimer: 0,
    };

    // Launch ignition burst particles
    this.spawnBurst(origin.x, origin.y, this.preview.willEscape ? '#2dff9a' : '#ff9f43', 16);
    if (navigator.vibrate) {
      navigator.vibrate(15);
    }

    this.ui.updateTelemetry(this.launchVelocityKmS, this.launchAngleDeg, this.preview, false);
  }

  private onFlightComplete(escaped: boolean): void {
    const result = evaluateLaunch(this.currentWorld, this.probe.launchVelocityKmS);
    const prev = this.save.worldProgress[this.currentWorld.id] ?? {
      escaped: false,
      bestEfficiency: 0,
      bestScore: 0,
      attempts: 0,
    };

    prev.attempts += 1;
    if (escaped) {
      this.playSfx('escape');
      this.escapeFlash = 1.0;
      this.spawnBurst(this.probe.x, this.probe.y, '#2dff9a', 28);

      const scoreGain = Math.max(0, result.totalPoints - prev.bestScore);
      prev.escaped = true;
      prev.bestEfficiency = Math.max(prev.bestEfficiency, result.efficiency);
      prev.bestScore = Math.max(prev.bestScore, result.totalPoints);
      this.save.totalScore += scoreGain;
      this.save.highScore = Math.max(this.save.highScore, this.save.totalScore);

      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.ui.updateTutorial(3);
      }
      this.triggerConceptIfNew('escape_velocity');
      if (result.efficiencyBonus > 0) {
        this.triggerConceptIfNew('fuel_efficiency');
      }
    } else {
      this.playSfx('capture');
      this.spawnBurst(this.probe.x, this.probe.y, '#ff5e57', 14);
      this.triggerConceptIfNew('gravity_capture');
    }

    this.save.worldProgress[this.currentWorld.id] = prev;
    this.ui.updateScore(this.save.totalScore);
    this.ui.updateWorldSelectorStates(this.currentWorld.id, this.save.worldProgress);
    this.ui.showResult(result);
    this.ui.updateTelemetry(this.launchVelocityKmS, this.launchAngleDeg, this.preview, true);
    this.persistSave();
  }

  private triggerConceptIfNew(conceptId: string): void {
    if (this.save.seenConcepts.includes(conceptId)) return;
    if (!CONCEPT_CARDS[conceptId]) return;
    if (this.activeConceptId === conceptId || this.pendingConceptQueue.includes(conceptId)) return;

    this.pendingConceptQueue.push(conceptId);
    if (!this.activeConceptId) {
      this.showNextQueuedConcept();
    }
  }

  private showNextQueuedConcept(): void {
    const nextId = this.pendingConceptQueue.shift();
    if (!nextId) return;
    const card = CONCEPT_CARDS[nextId];
    if (!card) return;
    this.activeConceptId = nextId;
    this.save.seenConcepts.push(nextId);
    this.ui.showConceptCard(card);
    this.persistSave();
  }

  private onConceptDismissed(): void {
    this.activeConceptId = null;
    if (this.pendingConceptQueue.length > 0) {
      this.showNextQueuedConcept();
    }
  }

  private persistSave(): void {
    saveState(SAVE_KEY, this.save).catch(() => {});
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        size: 2 + Math.random() * 2.8,
        color,
      });
    }
  }

  private recomputeGeometry(): void {
    this.metrics = computeFunnelMetrics(
      this.currentWorld,
      this.width,
      this.height,
      this.isCompact,
    );
    this.compareMetrics = this.compareWorld
      ? computeFunnelMetrics(this.compareWorld, this.width, this.height, this.isCompact)
      : null;
    this.preview = computeTrajectoryPreview(
      this.currentWorld,
      this.metrics,
      this.launchVelocityKmS,
      this.launchAngleDeg,
    );
    if (this.probe && this.probe.phase === 'ready') {
      const origin = getLaunchOrigin(this.metrics);
      this.probe.x = origin.x;
      this.probe.y = origin.y;
    }
  }

  private handleResize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.isCompact = this.width < 760 || this.height < 520;

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.recomputeGeometry();
  }

  private bindInputs(): void {
    window.addEventListener('resize', () => this.handleResize());

    // Direct canvas drag-to-aim (mouse + touch)
    const updateAimFromPointer = (clientX: number, clientY: number) => {
      if (this.screen !== 'playing' || this.ui.isAnyModalOpen()) return;
      if (this.probe.phase === 'ascending' || this.probe.phase === 'sliding_back') return;

      const origin = getLaunchOrigin(this.metrics);
      const dx = Math.max(12, clientX - origin.x);
      const dy = Math.max(12, origin.y - clientY);
      const dist = Math.hypot(dx, dy);
      const angleDeg = Math.max(25, Math.min(85, (Math.atan2(dy, dx) * 180) / Math.PI));

      // Map drag distance [24px .. 240px] to velocity range
      const norm = Math.max(0.05, Math.min(1, (dist - 16) / Math.min(240, this.width * 0.34)));
      const vel = norm * this.currentWorld.maxSliderKmS;
      this.dragPointer = { x: clientX, y: clientY };
      this.setLaunchParams(vel, angleDeg);
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.unlockAudioOnce();
      if (this.screen !== 'playing' || this.ui.isAnyModalOpen()) return;
      this.isDraggingAim = true;
      this.canvas.setPointerCapture(e.pointerId);
      updateAimFromPointer(e.clientX, e.clientY);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDraggingAim) return;
      updateAimFromPointer(e.clientX, e.clientY);
    });

    const endDrag = () => {
      this.isDraggingAim = false;
      this.dragPointer = null;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      this.unlockAudioOnce();

      if (this.screen === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.startMission();
        }
        return;
      }

      if (e.code === 'Escape') {
        if (this.ui.isAnyModalOpen()) {
          this.ui.closeAllModals();
          this.onConceptDismissed();
        }
        return;
      }

      if (this.ui.isAnyModalOpen()) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.ui.closeAllModals();
          this.onConceptDismissed();
        }
        return;
      }

      const stepV = this.currentWorld.maxSliderKmS * 0.03;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        this.setLaunchParams(this.launchVelocityKmS + stepV);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        this.setLaunchParams(this.launchVelocityKmS - stepV);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        this.setLaunchParams(this.launchVelocityKmS, this.launchAngleDeg + 2);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        this.setLaunchParams(this.launchVelocityKmS, this.launchAngleDeg - 2);
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.launchProbe();
      } else if (e.code === 'KeyE') {
        this.selectNextWorld();
      } else if (e.code === 'KeyQ') {
        const idx = WORLDS.findIndex((w) => w.id === this.currentWorld.id);
        const prevIdx = (idx - 1 + WORLDS.length) % WORLDS.length;
        this.selectWorld(WORLDS[prevIdx].id, true);
      }
    });
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.ui.isAnyModalOpen()) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    const deadzone = 0.2;
    const axisY = Math.abs(pad.axes[1] ?? 0) > deadzone ? -(pad.axes[1] ?? 0) : 0;
    const axisX = Math.abs(pad.axes[0] ?? 0) > deadzone ? pad.axes[0] ?? 0 : 0;

    if (axisY !== 0 || axisX !== 0) {
      const dv = axisY * this.currentWorld.maxSliderKmS * 0.65 * dt;
      const da = -axisX * 45 * dt;
      this.setLaunchParams(this.launchVelocityKmS + dv, this.launchAngleDeg + da);
    }

    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    if (this.gamepadCooldown <= 0) {
      if (pad.buttons[0]?.pressed) {
        this.launchProbe();
        this.gamepadCooldown = 0.35;
      } else if (pad.buttons[5]?.pressed) {
        this.selectNextWorld();
        this.gamepadCooldown = 0.25;
      } else if (pad.buttons[4]?.pressed) {
        const idx = WORLDS.findIndex((w) => w.id === this.currentWorld.id);
        this.selectWorld(WORLDS[(idx - 1 + WORLDS.length) % WORLDS.length].id, true);
        this.gamepadCooldown = 0.25;
      }
    }
  }

  public stepSimulation(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;
    this.escapeFlash = Math.max(0, this.escapeFlash - clampedDt * 1.9);

    this.pollGamepad(clampedDt);

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= clampedDt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update probe flight
    if (this.probe.phase === 'ascending') {
      const duration = this.probe.willEscape ? 1.15 : 0.85;
      this.probe.progress += clampedDt / duration;

      // Ease out slightly on sub-escape ascent so probe visibly slows down at apex
      const tSample = this.probe.willEscape
        ? Math.min(1, this.probe.progress)
        : 1 - Math.pow(1 - Math.min(1, this.probe.progress), 1.85);

      const sample = samplePolyline(this.probe.ascentPath, tSample);
      this.probe.x = sample.x;
      this.probe.y = sample.y;
      this.probe.angleRad = sample.angleRad;
      this.probe.trail.push({ x: sample.x, y: sample.y });
      if (this.probe.trail.length > 44) this.probe.trail.shift();

      // Emit thruster exhaust particles
      if (Math.random() < 0.75) {
        this.particles.push({
          x: sample.x - Math.cos(sample.angleRad) * 8,
          y: sample.y - Math.sin(sample.angleRad) * 8,
          vx: -Math.cos(sample.angleRad) * 55 + (Math.random() - 0.5) * 24,
          vy: -Math.sin(sample.angleRad) * 55 + (Math.random() - 0.5) * 24,
          life: 0.25 + Math.random() * 0.2,
          maxLife: 0.45,
          size: 2.2,
          color: this.probe.willEscape ? '#2dff9a' : '#ff9f43',
        });
      }

      if (this.probe.progress >= 1) {
        if (this.probe.willEscape) {
          this.probe.phase = 'escaped';
          this.onFlightComplete(true);
        } else {
          // Transition smoothly into sliding back down the funnel to center!
          this.probe.phase = 'sliding_back';
          this.probe.progress = 0;
        }
      }
    } else if (this.probe.phase === 'sliding_back') {
      const slideDuration = 0.9;
      this.probe.progress += clampedDt / slideDuration;
      // Accelerate back down into the gravity well center
      const tEase = Math.pow(Math.min(1, this.probe.progress), 1.45);
      const sample = samplePolyline(this.probe.slideBackPath, tEase);
      this.probe.x = sample.x;
      this.probe.y = sample.y;
      this.probe.angleRad = sample.angleRad;
      this.probe.trail.push({ x: sample.x, y: sample.y });
      if (this.probe.trail.length > 44) this.probe.trail.shift();

      if (this.probe.progress >= 1) {
        const origin = getLaunchOrigin(this.metrics);
        this.probe.x = origin.x;
        this.probe.y = origin.y;
        this.probe.phase = 'captured';
        this.onFlightComplete(false);
      }
    }

    // Gentle idle animation on title screen
    if (this.screen === 'title') {
      const origin = getLaunchOrigin(this.metrics);
      this.probe.x = origin.x;
      this.probe.y = origin.y;
      this.launchAngleDeg = 55 + Math.sin(this.time * 0.7) * 8;
      this.preview = computeTrajectoryPreview(
        this.currentWorld,
        this.metrics,
        this.launchVelocityKmS,
        this.launchAngleDeg,
      );
    }
  }

  private renderFrame(): void {
    this.renderer.render(this.ctx, {
      width: this.width,
      height: this.height,
      isCompact: this.isCompact,
      time: this.time,
      world: this.currentWorld,
      metrics: this.metrics,
      compareWorld: this.compareWorld,
      compareMetrics: this.compareMetrics,
      preview: this.preview,
      probe: this.probe,
      particles: this.particles,
      isDraggingAim: this.isDraggingAim,
      dragPointer: this.dragPointer,
      escapeFlash: this.escapeFlash,
    });
  }

  private loop(nowMs: number): void {
    const dt = Math.max(0, (nowMs - this.lastRafMs) / 1000);
    this.lastRafMs = nowMs;

    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.renderFrame();
    this.syncWindowState();

    requestAnimationFrame((t) => this.loop(t));
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const masteredCount = Object.values(this.save.worldProgress).filter((p) => p.escaped).length;
    const worldIndex = WORLDS.findIndex((w) => w.id === this.currentWorld.id);
    window.game.state = {
      screen: this.screen,
      score: this.save.totalScore,
      highScore: this.save.highScore,
      lives: 3,
      worldId: this.currentWorld.id,
      worldIndex,
      worldsMastered: masteredCount,
      compareWorldId: this.compareWorld?.id ?? null,
      launchVelocityKmS: this.launchVelocityKmS,
      launchAngleDeg: this.launchAngleDeg,
      willEscape: this.preview.willEscape,
      probePhase: this.probe.phase,
      tutorialStep: this.tutorialStep,
      activeConceptId: this.activeConceptId,
      player: { x: Math.round(this.probe.x), y: Math.round(this.probe.y) },
    };
  }

  private registerWindowGame(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: 0,
        highScore: 0,
        lives: 3,
        worldId: this.currentWorld.id,
        worldIndex: 0,
        worldsMastered: 0,
        compareWorldId: null,
        launchVelocityKmS: this.launchVelocityKmS,
        launchAngleDeg: this.launchAngleDeg,
        willEscape: this.preview.willEscape,
        probePhase: this.probe.phase,
        tutorialStep: this.tutorialStep,
        activeConceptId: null,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.renderFrame();
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastRafMs = performance.now();
      },
      selectWorld: (id: string) => {
        this.selectWorld(id, false);
        this.renderFrame();
        this.syncWindowState();
      },
      setLaunchParams: (v: number, a?: number) => {
        this.setLaunchParams(v, a, false);
        this.renderFrame();
        this.syncWindowState();
      },
      launch: () => {
        this.launchProbe();
        this.syncWindowState();
      },
      dismissModal: () => {
        this.ui.closeAllModals();
        this.onConceptDismissed();
        this.syncWindowState();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new GravityWellApp();
});
