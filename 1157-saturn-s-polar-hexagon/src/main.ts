import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio/labAudio';
import { CONCEPTS, MILESTONES } from './data/campaign';
import { TankRenderer } from './render/tankRenderer';
import { FluidTankSim } from './sim/fluidSim';
import type { GameMode, GameScreen, SaveData, SimParams, ViewMode, WaveAnalysis } from './types';
import { LabUi } from './ui/labUi';

const SAVE_KEY = 'saturn_polar_hexagon_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedMilestones: [],
  seenConcepts: [],
  tutorialSeen: false,
  highScore: 0,
  lastMilestoneIndex: 0
};

class SaturnHexagonApp {
  private canvas: HTMLCanvasElement;
  private sim: FluidTankSim;
  private renderer: TankRenderer;
  private audio: LabAudio;
  private ui: LabUi;

  private screen: GameScreen = 'title';
  private mode: GameMode = 'campaign';
  private viewMode: ViewMode = 'split';
  private milestoneIndex = 0;
  private score = 0;
  private paused = false;
  private modalOpen = false;
  private lastAnalysis: WaveAnalysis;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);

  private rafId = 0;
  private lastTimestamp = 0;
  private pendingRevealTimer: number | null = null;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error('Missing #sim-canvas');
    this.canvas = canvas;

    this.sim = new FluidTankSim(860);
    this.renderer = new TankRenderer(canvas);
    this.audio = new LabAudio();

    // Start title backdrop showcasing Saturn's iconic 6-sided polar hexagon
    this.sim.setParams({ spinRate: 68, shear: 70, viscosity: 30 });
    this.lastAnalysis = this.sim.analyze();

    this.ui = new LabUi({
      onStartCampaign: () => this.startCampaign(false),
      onStartSandbox: () => this.startSandbox(),
      onSelectMilestone: (idx) => this.selectMilestone(idx, true),
      onSelectSandbox: () => this.startSandbox(),
      onSliderChange: (partial) => this.handleSliderInput(partial),
      onViewChange: (view) => this.setViewMode(view),
      onToggleMute: () => {
        this.audio.unlockAndStart();
        const muted = this.audio.toggleMute();
        this.ui.setMuteIcon(muted);
      },
      onTutorialComplete: () => {
        this.saveData.tutorialSeen = true;
        this.persistSave();
        this.maybeShowMilestoneConcept(this.milestoneIndex);
      },
      onAdvanceNextMilestone: () => {
        const nextIdx = Math.min(MILESTONES.length - 1, this.milestoneIndex + 1);
        this.selectMilestone(nextIdx, true);
      },
      onModalToggle: (open) => {
        this.modalOpen = open;
      },
      onPlayClick: () => {
        this.audio.unlockAndStart();
        this.audio.playClick();
      }
    });

    this.sim.setOnLock((sides) => this.handleWaveLocked(sides));
    this.ui.setMuteIcon(this.audio.isMuted());

    this.bindGlobalListeners();
    this.registerWindowHandle();
    void this.hydrateSave();

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          completedMilestones: Array.isArray(loaded.completedMilestones)
            ? loaded.completedMilestones.filter((id) => typeof id === 'string')
            : [],
          seenConcepts: Array.isArray(loaded.seenConcepts)
            ? loaded.seenConcepts.filter((id) => typeof id === 'string')
            : [],
          tutorialSeen: Boolean(loaded.tutorialSeen),
          highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
          lastMilestoneIndex: Number.isFinite(loaded.lastMilestoneIndex)
            ? Math.max(0, Math.min(MILESTONES.length - 1, Number(loaded.lastMilestoneIndex)))
            : 0
        };
        this.score = this.saveData.completedMilestones.length * 250;
      }
    } catch {
      // Fallback safely to defaults
    }

    this.unsubscribeAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.saveData }), {
      intervalMs: 12000
    });
  }

  private persistSave(): void {
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    void saveState(SAVE_KEY, this.saveData);
  }

  private bindGlobalListeners(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startCampaign(false);
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === 'Escape' && this.ui.isModalOpen()) {
        this.ui.closeModal();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        this.audio.unlockAndStart();
        this.ui.setMuteIcon(this.audio.toggleMute());
      } else if (e.key === '1') {
        this.setViewMode('split');
      } else if (e.key === '2') {
        this.setViewMode('top');
      } else if (e.key === '3') {
        this.setViewMode('side');
      } else if (e.key === 'ArrowRight') {
        this.handleSliderInput({ spinRate: this.sim.params.spinRate + 2 });
      } else if (e.key === 'ArrowLeft') {
        this.handleSliderInput({ spinRate: this.sim.params.spinRate - 2 });
      } else if (e.key === 'ArrowUp') {
        this.handleSliderInput({ shear: this.sim.params.shear + 2 });
      } else if (e.key === 'ArrowDown') {
        this.handleSliderInput({ shear: this.sim.params.shear - 2 });
      }
    });

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    window.addEventListener('beforeunload', () => {
      if (this.unsubscribeAutoSave) this.unsubscribeAutoSave();
      cancelAnimationFrame(this.rafId);
    });
  }

  public startCampaign(skipTutorial = false): void {
    this.audio.unlockAndStart();
    this.audio.playClick();
    this.screen = 'playing';
    this.mode = 'campaign';
    this.ui.showTitle(false);

    // Pick first incomplete milestone, or 0
    const firstIncomplete = MILESTONES.findIndex(
      (m) => !this.saveData.completedMilestones.includes(m.id)
    );
    const startIdx = firstIncomplete >= 0 ? firstIncomplete : 0;
    this.selectMilestone(startIdx, false);

    if (!skipTutorial && !this.saveData.tutorialSeen) {
      this.audio.playPopup();
      this.ui.openTutorial(0);
    } else if (!skipTutorial) {
      this.maybeShowMilestoneConcept(startIdx);
    }
  }

  public startSandbox(): void {
    this.audio.unlockAndStart();
    this.audio.playClick();
    this.screen = 'playing';
    this.mode = 'sandbox';
    this.ui.showTitle(false);
    this.ui.closeModal();
    this.clearPendingReveal();

    this.sim.setTarget(null, true);
    this.sim.setParams({ spinRate: 68, shear: 70, viscosity: 30 });
    this.ui.syncSliders(this.sim.params);
    this.ui.updateMissionHeader('sandbox', this.milestoneIndex, this.saveData.completedMilestones);
  }

  public selectMilestone(index: number, showConceptIfNew = true): void {
    const clamped = Math.max(0, Math.min(MILESTONES.length - 1, index));
    this.mode = 'campaign';
    this.milestoneIndex = clamped;
    this.saveData.lastMilestoneIndex = clamped;
    this.clearPendingReveal();

    const m = MILESTONES[clamped];
    this.sim.setTarget(m, false);
    this.sim.setParams(m.startParams);
    this.ui.syncSliders(this.sim.params);
    this.ui.updateMissionHeader('campaign', clamped, this.saveData.completedMilestones);

    if (showConceptIfNew) {
      this.maybeShowMilestoneConcept(clamped);
    }
  }

  private maybeShowMilestoneConcept(index: number): void {
    const m = MILESTONES[index];
    if (!m) return;
    if (this.saveData.seenConcepts.includes(m.conceptId)) return;
    const concept = CONCEPTS[m.conceptId];
    if (!concept) return;

    this.saveData.seenConcepts.push(m.conceptId);
    this.persistSave();
    this.audio.playPopup();
    this.ui.openConceptPopup(concept);
  }

  public setViewMode(view: ViewMode): void {
    this.viewMode = view;
    this.ui.setViewMode(view);
  }

  private handleSliderInput(partial: Partial<SimParams>): void {
    this.audio.unlockAndStart();
    this.sim.setParams(partial);
    this.ui.syncSliders(this.sim.params);
    const norm =
      (partial.spinRate ?? partial.shear ?? partial.viscosity ?? 50) / 100;
    this.audio.playTick(norm);
  }

  private handleWaveLocked(sides: number): void {
    this.audio.playLockIn();
    this.audio.playRipple();

    if (navigator.vibrate) {
      try {
        navigator.vibrate(25);
      } catch {
        // Ignore on unsupported devices
      }
    }

    if (this.mode === 'sandbox') {
      this.score += 50;
      this.persistSave();
      return;
    }

    const m = MILESTONES[this.milestoneIndex];
    if (!m) return;

    const alreadyDone = this.saveData.completedMilestones.includes(m.id);
    if (!alreadyDone) {
      this.saveData.completedMilestones.push(m.id);
      this.score += 250;
      this.persistSave();
    }

    this.ui.updateMissionHeader('campaign', this.milestoneIndex, this.saveData.completedMilestones);

    // Let the golden ripple shimmer across the tank before opening the Field Note reveal
    this.clearPendingReveal();
    this.pendingRevealTimer = window.setTimeout(() => {
      this.pendingRevealTimer = null;
      if (this.screen !== 'playing' || this.mode !== 'campaign') return;
      this.audio.playMilestone();
      const hasNext = this.milestoneIndex < MILESTONES.length - 1;
      const allDone = this.saveData.completedMilestones.length >= MILESTONES.length;
      this.ui.openFieldNoteReveal(m.fieldNote, hasNext, allDone);
    }, 900);
  }

  private clearPendingReveal(): void {
    if (this.pendingRevealTimer !== null) {
      window.clearTimeout(this.pendingRevealTimer);
      this.pendingRevealTimer = null;
    }
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (!pad || this.screen !== 'playing' || this.modalOpen) return;

    const deadzone = 0.22;
    const lx = Math.abs(pad.axes[0] || 0) > deadzone ? pad.axes[0] : 0;
    const ly = Math.abs(pad.axes[1] || 0) > deadzone ? -pad.axes[1] : 0;
    const rx = Math.abs(pad.axes[2] || 0) > deadzone ? pad.axes[2] : 0;

    if (lx !== 0 || ly !== 0 || rx !== 0) {
      this.sim.setParams({
        spinRate: this.sim.params.spinRate + lx * 38 * dt,
        shear: this.sim.params.shear + ly * 38 * dt,
        viscosity: this.sim.params.viscosity + rx * 38 * dt
      });
      this.ui.syncSliders(this.sim.params);
    }
  }

  private stepSimulation(dt: number): void {
    const allowLocking = this.screen === 'playing' && !this.modalOpen;
    this.lastAnalysis = this.sim.step(dt, allowLocking);

    if (this.screen === 'playing') {
      this.ui.updateTelemetry(this.lastAnalysis);
    }
    this.audio.updateFluidHum(
      this.sim.params.spinRate,
      this.lastAnalysis.coherence,
      this.screen === 'playing' && !this.paused && !this.modalOpen
    );
  }

  private renderFrame(): void {
    const insets = this.screen === 'playing'
      ? this.ui.getSafeInsets()
      : { top: 16, bottom: 16, left: 16, right: 16 };
    this.renderer.render(
      this.sim,
      this.lastAnalysis,
      this.viewMode,
      insets,
      this.screen === 'title'
    );
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTimestamp) / 1000));
    this.lastTimestamp = ts;

    if (!this.paused) {
      this.pollGamepad(dt);
      this.stepSimulation(dt);
    }
    this.renderFrame();
    this.syncWindowState();

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const st = window.game.state;
    st.screen = this.screen;
    st.mode = this.mode;
    st.viewMode = this.viewMode;
    st.score = this.score;
    st.milestoneIndex = this.milestoneIndex;
    st.targetSides = this.lastAnalysis.targetSides;
    st.detectedSides = this.lastAnalysis.detectedSides;
    st.coherence = Number(this.lastAnalysis.coherence.toFixed(3));
    st.matchScore = Number(this.lastAnalysis.matchScore.toFixed(3));
    st.lockProgress = Number(this.lastAnalysis.lockProgress.toFixed(3));
    st.isLocked = this.lastAnalysis.isLocked;
    st.completedMilestones = [...this.saveData.completedMilestones];
    st.params = { ...this.sim.params };
    st.player.active = this.screen === 'playing';
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        mode: this.mode,
        viewMode: this.viewMode,
        score: this.score,
        lives: 3,
        milestoneIndex: this.milestoneIndex,
        targetSides: null,
        detectedSides: 6,
        coherence: 0.9,
        matchScore: 0.9,
        lockProgress: 0,
        isLocked: false,
        completedMilestones: [],
        params: { ...this.sim.params },
        player: { x: 0, y: 0, active: false }
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
        this.renderFrame();
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      setParams: (partial: Partial<SimParams>) => {
        this.sim.setParams(partial);
        this.ui.syncSliders(this.sim.params);
        this.lastAnalysis = this.sim.analyze();
        if (this.screen === 'playing') this.ui.updateTelemetry(this.lastAnalysis);
        this.renderFrame();
        this.syncWindowState();
      },
      startCampaign: (skipTutorial = true) => {
        this.startCampaign(skipTutorial);
        this.renderFrame();
        this.syncWindowState();
      },
      startSandbox: () => {
        this.startSandbox();
        this.renderFrame();
        this.syncWindowState();
      },
      selectMilestone: (index: number) => {
        this.selectMilestone(index, false);
        this.renderFrame();
        this.syncWindowState();
      },
      setViewMode: (view: ViewMode) => {
        this.setViewMode(view);
        this.renderFrame();
        this.syncWindowState();
      }
    };
  }
}

document.fonts.ready.finally(() => {
  new SaturnHexagonApp();
});
