import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import { SpaceCanvas } from './canvas';
import { TUTORIAL_STEPS, WORLD_ORDER, WORLDS } from './data';
import {
  advanceYear,
  buildSavePayload,
  createInitialState,
  deployProbe,
  hydrateStateFromSave,
  publishBreakthrough,
  repairProbe,
} from './simulation';
import type { ConceptId, GameState, ProbeTypeId, SavePayload, WorldId } from './types';
import { GameUI } from './ui';

const SAVE_KEY = 'chm_campaign_v1';
const BEST_KEY = 'chm_best_score';

async function bootstrap(): Promise<void> {
  const canvasEl = document.getElementById('bg-canvas') as HTMLCanvasElement | null;
  const rootEl = document.getElementById('app-root');
  if (!canvasEl || !rootEl) return;

  // Wait briefly for offline @font-face fonts so typography renders crisply
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 400)),
    ]);
  } catch {
    // Ignore font readiness errors
  }

  const audio = new SoundController();
  const spaceCanvas = new SpaceCanvas(canvasEl);

  const savedBest = await loadState<number>(BEST_KEY, 0);
  const savedCampaign = await loadState<SavePayload | null>(SAVE_KEY, null);
  const hasSaved = Boolean(savedCampaign && typeof savedCampaign === 'object' && Number.isFinite(savedCampaign.year));

  let state: GameState = createInitialState(
    Number.isFinite(savedBest) ? savedBest : 0,
    hasSaved
  );
  state.muted = audio.isMuted();

  let paused = false;
  let toastTimer: number | null = null;

  const showToast = (msg: string): void => {
    state.toastText = msg;
    renderAll();
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      state.toastText = null;
      renderAll();
    }, 2400);
  };

  const persistProgress = (): void => {
    void saveState(BEST_KEY, state.bestScore);
    if (state.screen === 'playing') {
      void saveState(SAVE_KEY, buildSavePayload(state));
      state.hasSavedCampaign = true;
    } else if (state.screen === 'gameover') {
      void deleteState(SAVE_KEY);
      state.hasSavedCampaign = false;
    }
  };

  const unlockAudio = (): void => {
    void audio.unlockAndStartBgm();
  };

  const startNewGame = (skipTutorial = false): void => {
    unlockAudio();
    audio.play('launch');
    void deleteState(SAVE_KEY);
    state = createInitialState(state.bestScore, false);
    state.muted = audio.isMuted();
    state.screen = 'playing';
    state.tutorialOpen = !skipTutorial;
    state.tutorialStep = 0;
    state.tutorialCompleted = skipTutorial;
    spaceCanvas.setMode('playing');
    persistProgress();
    renderAll();
  };

  const continueSaved = (): void => {
    unlockAudio();
    audio.play('click');
    if (savedCampaign) {
      state = hydrateStateFromSave(savedCampaign, state.bestScore, audio.isMuted());
      spaceCanvas.setMode('playing');
      renderAll();
    } else {
      startNewGame(false);
    }
  };

  const handleDeployProbe = (worldId: WorldId, probeId: ProbeTypeId): boolean => {
    unlockAudio();
    const res = deployProbe(state, worldId, probeId);
    if (!res.ok) {
      audio.play('hazard');
      showToast(res.reason ?? 'Cannot deploy probe');
      return false;
    }
    audio.play('launch');
    const wIdx = WORLD_ORDER.indexOf(worldId);
    spaceCanvas.triggerLaunchFx(wIdx, WORLDS[worldId].accentColor);
    persistProgress();
    showToast(`Launched mission to ${WORLDS[worldId].name}!`);
    return true;
  };

  const handleAdvanceYear = (): void => {
    unlockAudio();
    if (state.screen !== 'playing') return;
    const result = advanceYear(state);
    if (result.ended) {
      audio.play('victory');
      spaceCanvas.setMode('gameover');
      spaceCanvas.triggerBurst('#34d399', 48);
    } else if (result.hazardHit) {
      audio.play('hazard');
      spaceCanvas.triggerBurst('#fb7185', 22);
    } else if (result.breakthroughUnlocked) {
      audio.play('breakthrough');
      spaceCanvas.triggerBurst('#22d3ee', 32);
    } else {
      audio.play('advance');
    }
    persistProgress();
    renderAll();
  };

  const ui = new GameUI(rootEl, {
    onStartNew: (skipTutorial) => startNewGame(Boolean(skipTutorial)),
    onContinueSaved: () => continueSaved(),
    onSelectWorld: (id) => {
      unlockAudio();
      audio.play('click');
      state.selectedWorldId = id;
      renderAll();
    },
    onDeployProbe: (wid, pid) => {
      handleDeployProbe(wid, pid);
    },
    onRepairProbe: (wid, uid) => {
      unlockAudio();
      const res = repairProbe(state, wid, uid);
      if (!res.ok) {
        audio.play('hazard');
        showToast(res.reason ?? 'Repair failed');
        return;
      }
      audio.play('repair');
      persistProgress();
      showToast(`Probe repaired at ${WORLDS[wid].name}!`);
    },
    onPublishBreakthrough: (wid, btId) => {
      unlockAudio();
      const res = publishBreakthrough(state, wid, btId);
      if (!res.ok) return;
      audio.play('breakthrough');
      spaceCanvas.triggerBurst('#34d399', 36);
      persistProgress();
      showToast(`Published! +${res.repGained} Rep, +$${res.budgetGained}M`);
    },
    onAdvanceYear: () => handleAdvanceYear(),
    onCloseReport: () => {
      unlockAudio();
      audio.play('click');
      state.yearReport = null;
      renderAll();
    },
    onTutorialStep: (delta) => {
      unlockAudio();
      audio.play('click');
      state.tutorialStep = Math.max(
        0,
        Math.min(TUTORIAL_STEPS.length - 1, state.tutorialStep + delta)
      );
      renderAll();
    },
    onCloseTutorial: () => {
      unlockAudio();
      audio.play('click');
      state.tutorialOpen = false;
      state.tutorialCompleted = true;
      persistProgress();
      renderAll();
    },
    onOpenTutorial: () => {
      unlockAudio();
      audio.play('click');
      state.tutorialStep = 0;
      state.tutorialOpen = true;
      renderAll();
    },
    onOpenConcept: (cid: ConceptId) => {
      unlockAudio();
      audio.play('click');
      state.activeConceptPopup = cid;
      renderAll();
    },
    onCloseConcept: () => {
      unlockAudio();
      audio.play('click');
      state.activeConceptPopup = null;
      renderAll();
    },
    onToggleGlossary: (open) => {
      unlockAudio();
      audio.play('click');
      state.glossaryOpen = open;
      if (open) state.activeConceptPopup = null;
      renderAll();
    },
    onToggleMute: () => {
      unlockAudio();
      state.muted = audio.toggleMute();
      renderAll();
    },
  });

  const syncWindowHandle = (): void => {
    window.game = {
      state: {
        screen: state.screen,
        score: state.score,
        lives: Math.max(0, state.maxYears - state.year + 1),
        year: state.year,
        budget: state.budget,
        reputation: state.reputation,
        selectedWorldId: state.selectedWorldId,
        player: {
          world: state.selectedWorldId,
          year: state.year,
          budget: state.budget,
          reputation: state.reputation,
        },
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          spaceCanvas.step(dt);
        }
        spaceCanvas.render();
      },
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
      },
      startNewGame(skipTutorial = false) {
        startNewGame(skipTutorial);
      },
      advanceYear() {
        handleAdvanceYear();
      },
      deployProbe(worldId: WorldId, probeId: ProbeTypeId) {
        return handleDeployProbe(worldId, probeId);
      },
    };
  };

  const renderAll = (): void => {
    ui.render(state);
    syncWindowHandle();
  };

  // Register periodic & tab-close auto-save
  registerAutoSave(
    () => {
      const payload: Record<string, unknown> = { [BEST_KEY]: state.bestScore };
      if (state.screen === 'playing') {
        payload[SAVE_KEY] = buildSavePayload(state);
      }
      return payload;
    },
    { intervalMs: 12000 }
  );

  // Keyboard shortcuts for desktop accessibility & responsive navigation
  window.addEventListener('keydown', (e) => {
    if (state.screen !== 'playing') return;
    const modalOpen =
      Boolean(state.activeConceptPopup) ||
      Boolean(state.yearReport) ||
      state.glossaryOpen;

    if (e.key === 'Escape' && (modalOpen || state.tutorialOpen)) {
      state.tutorialOpen = false;
      state.activeConceptPopup = null;
      state.yearReport = null;
      state.glossaryOpen = false;
      renderAll();
      return;
    }

    if (modalOpen) return;

    const cycleWorld = (delta: number): void => {
      const curIdx = WORLD_ORDER.indexOf(state.selectedWorldId);
      const nextIdx = (curIdx + delta + WORLD_ORDER.length) % WORLD_ORDER.length;
      state.selectedWorldId = WORLD_ORDER[nextIdx];
      audio.play('click');
      spaceCanvas.triggerBurst(WORLDS[state.selectedWorldId].accentColor, 14);
      renderAll();
    };

    if (e.key >= '1' && e.key <= '5') {
      const idx = Number(e.key) - 1;
      state.selectedWorldId = WORLD_ORDER[idx];
      audio.play('click');
      spaceCanvas.triggerBurst(WORLDS[state.selectedWorldId].accentColor, 14);
      renderAll();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      cycleWorld(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      cycleWorld(-1);
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (state.tutorialOpen) {
        e.preventDefault();
        if (state.tutorialStep < TUTORIAL_STEPS.length - 1) {
          state.tutorialStep += 1;
        } else {
          state.tutorialOpen = false;
          state.tutorialCompleted = true;
        }
        audio.play('click');
        renderAll();
      }
    } else if (e.key === 'g' || e.key === 'G') {
      state.glossaryOpen = true;
      audio.play('click');
      renderAll();
    } else if (e.key === 'm' || e.key === 'M') {
      state.muted = audio.toggleMute();
      renderAll();
    }
  });

  // First-gesture audio unlock anywhere
  window.addEventListener('pointerdown', unlockAudio, { once: true });

  // Initial render
  spaceCanvas.setMode('title');
  renderAll();

  // Main animation loop
  let lastTime = performance.now();
  const loop = (now: number): void => {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    if (!paused) {
      spaceCanvas.step(dt);
    }
    spaceCanvas.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

void bootstrap();
