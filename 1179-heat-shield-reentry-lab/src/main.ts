import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import {
  buildMissionReport,
  createFlightSimulation,
  FlightSimulation,
  predictTrajectoryArc,
  PreviewPoint,
  stepFlightSimulation,
} from './physics';
import { PLANET_ORDER, PLANETS } from './planets';
import { ReentryRenderer } from './renderer';
import {
  ConceptId,
  GameScreen,
  MissionReport,
  PlanetId,
  SaveData,
  SimPhase,
  TelemetryFrame,
} from './types';
import { LabUI } from './ui';

const SAVE_KEY = 'heatshield_reentry_lab_v1';
const SIM_BASE_RATE = 14.0; // sim seconds per real second at 1x
const REPLAY_SPEED_RATIO = 0.35; // slow-motion replay speed relative to 1x playback

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedPlanets: [],
  badgesByPlanet: {},
  bestScoreByPlanet: {},
  seenConcepts: [],
  tutorialCompleted: false,
  sandboxUnlockAll: false,
  totalScore: 0,
};

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SAVE);
  const obj = raw as Partial<SaveData>;
  const validPlanets = new Set<PlanetId>(PLANET_ORDER);
  const completedPlanets = Array.isArray(obj.completedPlanets)
    ? obj.completedPlanets.filter((p): p is PlanetId => validPlanets.has(p as PlanetId))
    : [];
  return {
    ...structuredClone(DEFAULT_SAVE),
    ...obj,
    completedPlanets,
    badgesByPlanet:
      obj.badgesByPlanet && typeof obj.badgesByPlanet === 'object' ? obj.badgesByPlanet : {},
    bestScoreByPlanet:
      obj.bestScoreByPlanet && typeof obj.bestScoreByPlanet === 'object'
        ? obj.bestScoreByPlanet
        : {},
    seenConcepts: Array.isArray(obj.seenConcepts) ? obj.seenConcepts : [],
    tutorialCompleted: Boolean(obj.tutorialCompleted),
    sandboxUnlockAll: Boolean(obj.sandboxUnlockAll),
    totalScore: Number.isFinite(obj.totalScore) ? Number(obj.totalScore) : 0,
  };
}

class ReentryLabGame {
  private renderer: ReentryRenderer;
  private audio: LabAudio;
  private ui: LabUI;

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private screen: GameScreen = 'title';
  private phase: SimPhase = 'prep';
  private planetId: PlanetId = 'earth';
  private entryAngleDeg = PLANETS.earth.angleDefaultDeg;
  private shieldMm = PLANETS.earth.shieldDefaultMm;
  private timeScale = 1;
  private paused = false;

  private sim: FlightSimulation | null = null;
  private previewPoints: PreviewPoint[] = [];
  private lastReport: MissionReport | null = null;

  // Replay state
  private replayTimeS = 0;
  private replayFrame: TelemetryFrame | null = null;
  private replayTrail: TelemetryFrame[] = [];
  private peakHeatFrame: TelemetryFrame | null = null;
  private peakGFrame: TelemetryFrame | null = null;

  // Concept pop-up queue
  private activeConcept: ConceptId | null = null;
  private chuteSoundPlayed = false;

  private titleDemoTime = 0;
  private lastRafMs = 0;

  constructor() {
    const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement;
    this.renderer = new ReentryRenderer(canvas);
    this.audio = new LabAudio();

    this.ui = new LabUI({
      onStartGame: () => this.startGame(),
      onSelectPlanet: (id) => this.selectPlanet(id),
      onAngleChange: (deg) => this.setAngle(deg),
      onShieldChange: (mm) => this.setShield(mm),
      onLaunch: () => this.launch(),
      onTimeScale: (scale) => this.setTimeScale(scale),
      onTogglePause: () => this.togglePause(),
      onAbortToPrep: () => this.resetToPrep(),
      onStartReplay: () => this.startReplay(),
      onFinishReplay: () => this.finishReplayToReport(),
      onRetryMission: () => this.resetToPrep(),
      onNextPlanet: (id) => this.selectPlanet(id),
      onToggleMute: () => this.toggleMute(),
      onTutorialComplete: () => this.completeTutorial(),
      onConceptDismiss: () => this.dismissConcept(),
      onToggleSandbox: () => this.toggleSandbox(),
    });

    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));

    this.updatePreview();
    this.syncAllUI();
    this.exposeWindowGame();
  }

  async init(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback fonts will still render cleanly
    }

    const loaded = await loadState<unknown>(SAVE_KEY, DEFAULT_SAVE);
    this.save = hydrateSave(loaded);
    this.syncAllUI();

    registerAutoSave(() => this.save, { key: SAVE_KEY, intervalMs: 12000 });

    await this.audio.init();
    this.ui.updateMuteButton(this.audio.isMuted());

    this.lastRafMs = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startGame();
      return;
    }
    if (this.screen !== 'playing') return;

    if (e.key === 'm' || e.key === 'M') {
      this.toggleMute();
    } else if (this.phase === 'prep' && (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A')) {
      e.preventDefault();
      this.setAngle(Math.round((this.entryAngleDeg - 0.3) * 10) / 10);
    } else if (this.phase === 'prep' && (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D')) {
      e.preventDefault();
      this.setAngle(Math.round((this.entryAngleDeg + 0.3) * 10) / 10);
    } else if (this.phase === 'prep' && (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W')) {
      e.preventDefault();
      this.setShield(Math.round(this.shieldMm + 4));
    } else if (this.phase === 'prep' && (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      this.setShield(Math.round(this.shieldMm - 4));
    } else if (e.key === ' ' && this.phase === 'prep') {
      e.preventDefault();
      this.completeTutorial();
      this.launch();
    } else if (e.key === ' ' && this.phase === 'flight' && !this.activeConcept) {
      e.preventDefault();
      this.togglePause();
    } else if (e.key === '1' && this.phase === 'flight') {
      this.setTimeScale(1);
    } else if (e.key === '2' && this.phase === 'flight') {
      this.setTimeScale(2);
    } else if ((e.key === 'r' || e.key === 'R') && (this.phase === 'flight' || this.phase === 'report')) {
      this.resetToPrep();
    }
  }

  startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick(740);
    this.screen = 'playing';
    this.phase = 'prep';
    this.syncAllUI();
    if (!this.save.tutorialCompleted) {
      this.ui.showTutorial();
    }
  }

  selectPlanet(id: PlanetId): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick(640);
    this.planetId = id;
    const p = PLANETS[id];
    this.entryAngleDeg = p.angleDefaultDeg;
    this.shieldMm = p.shieldDefaultMm;
    this.phase = 'prep';
    this.screen = 'playing';
    this.sim = null;
    this.lastReport = null;
    this.paused = false;
    this.renderer.clearParticles();
    this.audio.updatePlasmaAudio(0, 0, false);
    this.updatePreview();
    this.syncAllUI();
  }

  setAngle(angleDeg: number): void {
    const p = PLANETS[this.planetId];
    this.entryAngleDeg = Math.max(p.angleMinDeg, Math.min(p.angleMaxDeg, angleDeg));
    this.updatePreview();
    this.ui.syncPrepUI(p, this.entryAngleDeg, this.shieldMm, this.save.totalScore);
  }

  setShield(shieldMm: number): void {
    const p = PLANETS[this.planetId];
    this.shieldMm = Math.max(p.shieldMinMm, Math.min(p.shieldMaxMm, shieldMm));
    this.updatePreview();
    this.ui.syncPrepUI(p, this.entryAngleDeg, this.shieldMm, this.save.totalScore);
  }

  launch(): void {
    this.audio.unlockAndStartBgm();
    this.ui.hideTutorial();
    this.ui.closeMissionModal();

    const p = PLANETS[this.planetId];
    this.sim = createFlightSimulation(p, this.entryAngleDeg, this.shieldMm);
    this.phase = 'flight';
    this.screen = 'playing';
    this.paused = false;
    this.timeScale = 1;
    this.chuteSoundPlayed = false;
    this.renderer.clearParticles();
    this.audio.playLaunch();
    this.syncAllUI();
  }

  setTimeScale(scale: number): void {
    this.timeScale = scale;
    this.paused = false;
    this.audio.playClick(scale === 2 ? 840 : 660);
  }

  togglePause(): void {
    this.paused = !this.paused;
    this.audio.playClick(540);
    if (this.paused) {
      this.audio.updatePlasmaAudio(0, 0, false);
    }
  }

  resetToPrep(): void {
    this.audio.playClick(560);
    this.phase = 'prep';
    this.screen = 'playing';
    this.paused = false;
    this.activeConcept = null;
    this.ui.hideConcept();
    this.renderer.clearParticles();
    this.audio.updatePlasmaAudio(0, 0, false);
    this.updatePreview();
    this.syncAllUI();
  }

  startReplay(): void {
    if (!this.sim || this.sim.frames.length < 2) return;
    this.audio.playClick(720);
    this.phase = 'replay';
    this.screen = 'playing';
    this.paused = false;
    this.replayTimeS = 0;
    this.replayTrail = [this.sim.frames[0]];
    this.replayFrame = this.sim.frames[0];
    this.renderer.clearParticles();

    // Find peak heat and peak G frames for replay callouts
    let pHeat = this.sim.frames[0];
    let pG = this.sim.frames[0];
    for (const f of this.sim.frames) {
      if (f.surfaceTempK > pHeat.surfaceTempK) pHeat = f;
      if (f.gLoad > pG.gLoad) pG = f;
    }
    this.peakHeatFrame = pHeat;
    this.peakGFrame = pG;
    this.syncAllUI();
  }

  finishReplayToReport(): void {
    this.audio.playClick(620);
    this.audio.updatePlasmaAudio(0, 0, false);
    this.phase = 'report';
    this.screen = 'gameover';
    this.syncAllUI();
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.ui.updateMuteButton(muted);
  }

  private completeTutorial(): void {
    this.save.tutorialCompleted = true;
    void saveState(SAVE_KEY, this.save);
  }

  private dismissConcept(): void {
    this.activeConcept = null;
    this.paused = false;
    this.audio.playClick(720);
  }

  private toggleSandbox(): void {
    this.save.sandboxUnlockAll = !this.save.sandboxUnlockAll;
    this.audio.playClick(700);
    this.ui.renderMissionCards(this.planetId, this.save);
    void saveState(SAVE_KEY, this.save);
  }

  private maybeTriggerConcept(id: ConceptId): void {
    if (this.activeConcept || this.save.seenConcepts.includes(id)) return;
    this.save.seenConcepts.push(id);
    this.activeConcept = id;
    this.paused = true;
    this.audio.updatePlasmaAudio(0, 0, false);
    this.ui.showConcept(id);
    void saveState(SAVE_KEY, this.save);
  }

  private updatePreview(): void {
    const p = PLANETS[this.planetId];
    const res = predictTrajectoryArc(p, this.entryAngleDeg, this.shieldMm);
    this.previewPoints = res.points;
  }

  private syncAllUI(): void {
    const p = PLANETS[this.planetId];
    this.ui.setScreen(this.screen === 'title', this.phase);
    this.ui.syncPrepUI(p, this.entryAngleDeg, this.shieldMm, this.save.totalScore);
    this.ui.renderMissionCards(this.planetId, this.save);
    if (this.phase === 'report' && this.lastReport) {
      this.ui.showReport(this.lastReport, this.save);
    }
  }

  private onMissionResolved(): void {
    if (!this.sim) return;
    this.audio.updatePlasmaAudio(0, 0, false);

    if (this.sim.outcome === 'safe_landing') {
      this.audio.playSuccess();
    } else {
      this.audio.playFail();
      if (this.sim.outcome === 'burn_up' || this.sim.outcome === 'structural_g') {
        const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement;
        this.renderer.spawnBreakupBurst(canvas.clientWidth * 0.55, canvas.clientHeight * 0.55);
      }
      if (this.sim.outcome === 'skip_out') {
        // Trigger skip reentry concept explanation when first encountered
        if (!this.save.seenConcepts.includes('skip_reentry')) {
          this.save.seenConcepts.push('skip_reentry');
        }
      }
    }

    const report = buildMissionReport(this.sim, this.save.completedPlanets);
    this.lastReport = report;

    // Persist progress & badges
    if (report.outcome === 'safe_landing') {
      if (!this.save.completedPlanets.includes(report.planetId)) {
        this.save.completedPlanets.push(report.planetId);
      }
      const existingBadges = new Set(this.save.badgesByPlanet[report.planetId] ?? []);
      for (const b of report.badgesEarned) existingBadges.add(b);
      this.save.badgesByPlanet[report.planetId] = Array.from(existingBadges);
    }

    const prevBest = this.save.bestScoreByPlanet[report.planetId] ?? 0;
    if (report.scoreAwarded > prevBest) {
      this.save.totalScore += report.scoreAwarded - prevBest;
      this.save.bestScoreByPlanet[report.planetId] = report.scoreAwarded;
    }

    void saveState(SAVE_KEY, this.save);

    this.phase = 'report';
    this.screen = 'gameover';
    this.syncAllUI();
  }

  step(dtReal: number): void {
    const dt = Math.min(0.05, Math.max(0.001, dtReal));

    if (this.screen === 'title') {
      this.titleDemoTime += dt;
    } else if (this.phase === 'flight' && this.sim && !this.paused) {
      const dtSim = dt * SIM_BASE_RATE * this.timeScale;
      const prevChute = this.sim.chuteDeployed;
      stepFlightSimulation(this.sim, dtSim);

      const frame = this.sim.frames[this.sim.frames.length - 1];
      const p = this.sim.planet;

      // Audio feedback
      const gNorm = frame.gLoad / p.maxG;
      this.audio.updatePlasmaAudio(frame.plasmaIntensity, gNorm, !frame.chuteDeployed);

      if (!prevChute && this.sim.chuteDeployed && !this.chuteSoundPlayed) {
        this.chuteSoundPlayed = true;
        this.audio.playChuteDeploy();
      }
      if (gNorm > 0.78 || frame.shieldPct < 20) {
        this.audio.playWarning(gNorm > 0.9 || frame.shieldPct < 10);
      }

      // Contextual K-12 concept pop-ups (only once per concept)
      if (frame.plasmaIntensity > 0.28) {
        this.maybeTriggerConcept('bow_shock');
      } else if (frame.shieldPct < 96) {
        this.maybeTriggerConcept('ablation');
      } else if (frame.gLoad > 5.5) {
        this.maybeTriggerConcept('g_force');
      } else if (frame.surfaceTempK > 5800 && frame.radiativeRatio > 0.35) {
        this.maybeTriggerConcept('radiative_heating');
      }

      this.ui.updateFlightHUD(p, frame, this.timeScale, this.paused);

      if (this.sim.outcome !== 'pending') {
        this.onMissionResolved();
      }
    } else if (this.phase === 'replay' && this.sim && !this.paused) {
      const frames = this.sim.frames;
      const totalT = frames[frames.length - 1].t;
      this.replayTimeS += dt * SIM_BASE_RATE * REPLAY_SPEED_RATIO;

      if (this.replayTimeS >= totalT) {
        this.replayTimeS = totalT;
        this.replayFrame = frames[frames.length - 1];
        this.replayTrail = frames;
        this.audio.updatePlasmaAudio(0, 0, false);
        this.ui.updateFlightHUD(this.sim.planet, this.replayFrame, 1, false);
      } else {
        let idx = 0;
        while (idx < frames.length - 1 && frames[idx + 1].t <= this.replayTimeS) {
          idx++;
        }
        this.replayFrame = frames[idx];
        this.replayTrail = frames.slice(0, idx + 1);
        const gNorm = this.replayFrame.gLoad / this.sim.planet.maxG;
        this.audio.updatePlasmaAudio(
          this.replayFrame.plasmaIntensity * 0.7,
          gNorm * 0.7,
          !this.replayFrame.chuteDeployed,
        );
        this.ui.updateFlightHUD(this.sim.planet, this.replayFrame, 1, false);
      }
    }

    this.renderer.render(
      {
        planet: PLANETS[this.planetId],
        phase: this.phase,
        entryAngleDeg: this.entryAngleDeg,
        shieldMm: this.shieldMm,
        sim: this.sim,
        previewPoints: this.previewPoints,
        replayFrame: this.replayFrame,
        replayTrail: this.replayTrail,
        peakHeatFrame: this.peakHeatFrame,
        peakGFrame: this.peakGFrame,
        titleDemoTime: this.titleDemoTime,
        isTitle: this.screen === 'title',
      },
      dt,
    );
  }

  private loop(nowMs: number): void {
    const dt = (nowMs - this.lastRafMs) / 1000;
    this.lastRafMs = nowMs;
    this.step(dt);
    requestAnimationFrame((t) => this.loop(t));
  }

  private exposeWindowGame(): void {
    const self = this;
    window.game = {
      get state() {
        const p = PLANETS[self.planetId];
        const frame =
          self.phase === 'replay'
            ? self.replayFrame
            : self.sim && self.sim.frames.length > 0
              ? self.sim.frames[self.sim.frames.length - 1]
              : null;
        return {
          screen: self.screen,
          phase: self.phase,
          score: self.save.totalScore,
          lives: frame ? Math.max(0, Math.round(frame.shieldPct)) : 100,
          planetId: self.planetId,
          entryAngleDeg: self.entryAngleDeg,
          shieldMm: self.shieldMm,
          timeScale: self.timeScale,
          paused: self.paused,
          outcome: self.sim?.outcome ?? 'pending',
          player: {
            altKm: frame ? frame.altKm : p.entryAltKm,
            speedKmS: frame ? frame.speedKmS : p.entrySpeedKmS,
            gLoad: frame ? frame.gLoad : 0,
            shieldPct: frame ? frame.shieldPct : 100,
            surfaceTempK: frame ? frame.surfaceTempK : 260,
            gammaDeg: frame ? frame.gammaDeg : self.entryAngleDeg,
          },
          completedCount: self.save.completedPlanets.length,
          tutorialOpen: self.ui.isTutorialOpen(),
          activeConcept: self.activeConcept,
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(stepDt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startMission() {
        self.startGame();
      },
      selectPlanet(id: PlanetId) {
        self.selectPlanet(id);
      },
      setConfig(angleDeg: number, shieldMm: number) {
        self.setAngle(angleDeg);
        self.setShield(shieldMm);
      },
      launch() {
        self.launch();
      },
      startReplay() {
        self.startReplay();
      },
      resetPrep() {
        self.resetToPrep();
      },
      dismissOverlay() {
        self.ui.hideTutorial();
        self.completeTutorial();
        if (self.activeConcept) {
          self.ui.hideConcept();
          self.dismissConcept();
        }
      },
    };
  }
}

const game = new ReentryLabGame();
void game.init();
