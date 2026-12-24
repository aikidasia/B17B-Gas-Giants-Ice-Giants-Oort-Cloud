import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio/soundEngine';
import { TUTORIAL_STEPS } from './data/education';
import { CanvasRenderer } from './render/canvasRenderer';
import {
  createInitialState,
  hitTestLayer,
  setShieldMode,
  startNewMission,
  stepSimulation,
  triggerSolarFlareNow,
  type SimCallbacks,
} from './sim/simulation';
import type { GameState, InputState, SaveData, ShieldMode } from './types';
import { HudManager } from './ui/hudManager';

const SAVE_KEY = 'ganymede_save_v1';
const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  missionsCompleted: 0,
  tutorialCompleted: false,
};

async function bootstrap(): Promise<void> {
  // Wait for bundled offline fonts before rendering Canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #game-canvas element');
  }

  const renderer = new CanvasRenderer(canvas);
  const sound = new SoundEngine();
  void sound.preload();

  // Hydrate persistent save data safely
  let saveData: SaveData = { ...DEFAULT_SAVE };
  try {
    const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    saveData = {
      ...DEFAULT_SAVE,
      ...loaded,
      highScore: Number.isFinite(loaded?.highScore) ? Number(loaded.highScore) : 0,
      missionsCompleted: Number.isFinite(loaded?.missionsCompleted)
        ? Number(loaded.missionsCompleted)
        : 0,
      tutorialCompleted: Boolean(loaded?.tutorialCompleted),
    };
  } catch {
    saveData = { ...DEFAULT_SAVE };
  }

  const state: GameState = createInitialState(saveData.highScore);
  const input: InputState = {
    up: false,
    down: false,
    left: false,
    right: false,
    stabilize: false,
    pointerTarget: null,
    pointerActive: false,
  };

  let wasPausedBeforeGlossary = false;
  let lastSavedVictory = false;

  const persistProgress = (): void => {
    saveData.highScore = Math.max(saveData.highScore, state.highScore);
    void saveState(SAVE_KEY, saveData);
  };

  const simCallbacks: SimCallbacks = {
    onDataPing: (progress) => sound.playDataPing(progress),
    onWaypointComplete: () => {
      sound.playWaypointComplete();
      navigator.vibrate?.(15);
      persistProgress();
    },
    onRadioAlert: () => {
      sound.playRadioAlert();
      navigator.vibrate?.([25, 40, 25]);
    },
    onThruster: () => sound.playThrusterPulse(),
    onCoreWarning: () => sound.playCoreWarning(),
    onPhaseComplete: () => {
      sound.playPhaseComplete();
      if (state.screen === 'victory' && !lastSavedVictory) {
        lastSavedVictory = true;
        saveData.missionsCompleted += 1;
        persistProgress();
      }
    },
    onPopupOpened: () => sound.playClick(),
  };

  const hud = new HudManager({
    onStartMission: () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      lastSavedVictory = false;
      startNewMission(state, !saveData.tutorialCompleted);
      hud.sync(state);
    },
    onRetryMission: () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      lastSavedVictory = false;
      startNewMission(state, false);
      hud.sync(state);
    },
    onDecayChange: (val) => {
      sound.unlockAndStartBgm();
      state.interior.radioactiveDecay = val;
    },
    onTidalChange: (val) => {
      sound.unlockAndStartBgm();
      state.interior.tidalFriction = val;
    },
    onShieldChange: (mode: ShieldMode) => {
      sound.unlockAndStartBgm();
      sound.playShieldReroute();
      setShieldMode(state, mode);
    },
    onStabilizeStart: () => {
      sound.unlockAndStartBgm();
      input.stabilize = true;
    },
    onStabilizeEnd: () => {
      input.stabilize = false;
    },
    onToggleMute: () => {
      const muted = sound.toggleMute();
      if (!muted) sound.playClick();
      return muted;
    },
    onPopupNext: () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      if (state.activePopup?.isTutorial) {
        const nextIdx = state.tutorialStep + 1;
        if (nextIdx < TUTORIAL_STEPS.length) {
          state.tutorialStep = nextIdx;
          state.activePopup = TUTORIAL_STEPS[nextIdx];
        } else {
          state.tutorialStep = -1;
          state.activePopup = null;
          state.paused = false;
          saveData.tutorialCompleted = true;
          persistProgress();
        }
      } else {
        state.activePopup = null;
        state.paused = false;
      }
      hud.sync(state);
    },
    onPopupSkip: () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      state.tutorialStep = -1;
      state.activePopup = null;
      state.paused = false;
      saveData.tutorialCompleted = true;
      persistProgress();
      hud.sync(state);
    },
    onOpenTutorial: () => {
      sound.unlockAndStartBgm();
      sound.playClick();
      state.tutorialStep = 0;
      state.activePopup = TUTORIAL_STEPS[0];
      hud.sync(state);
    },
    onCloseLayerInspector: () => {
      sound.playClick();
      state.selectedLayer = null;
      hud.sync(state);
    },
    onGlossaryToggle: (open) => {
      sound.unlockAndStartBgm();
      sound.playClick();
      if (open) {
        wasPausedBeforeGlossary = state.paused;
        if (state.screen === 'playing') state.paused = true;
      } else if (state.screen === 'playing' && !state.activePopup) {
        state.paused = wasPausedBeforeGlossary;
      }
    },
  });

  hud.syncMuteIcon(sound.isMuted());

  // Auto-save on tab close / periodic
  const unsubscribeAutoSave = registerAutoSave(
    () => ({
      [SAVE_KEY]: {
        ...saveData,
        highScore: Math.max(saveData.highScore, state.highScore),
      },
    }),
    { intervalMs: 12000 },
  );

  // Resize handling
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);
  renderer.resize();

  // Keyboard controls
  const onKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      e.preventDefault();
    }
    sound.unlockAndStartBgm();

    if (key === 'w' || key === 'arrowup') input.up = true;
    if (key === 's' || key === 'arrowdown') input.down = true;
    if (key === 'a' || key === 'arrowleft') input.left = true;
    if (key === 'd' || key === 'arrowright') input.right = true;
    if (key === ' ') input.stabilize = true;

    if (state.screen === 'playing' && !state.paused) {
      if (key === '1') {
        setShieldMode(state, 'balanced');
        sound.playShieldReroute();
      } else if (key === '2') {
        setShieldMode(state, 'probe');
        sound.playShieldReroute();
      } else if (key === '3') {
        setShieldMode(state, 'core');
        sound.playShieldReroute();
      } else if (key === 'e') {
        const order: ShieldMode[] = ['balanced', 'probe', 'core'];
        const next = order[(order.indexOf(state.shieldMode) + 1) % order.length];
        setShieldMode(state, next);
        sound.playShieldReroute();
      }
    }

    if (key === 'escape' && hud.isGlossaryOpen()) {
      hud.setGlossaryOpen(false);
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (key === 'w' || key === 'arrowup') input.up = false;
    if (key === 's' || key === 'arrowdown') input.down = false;
    if (key === 'a' || key === 'arrowleft') input.left = false;
    if (key === 'd' || key === 'arrowright') input.right = false;
    if (key === ' ') input.stabilize = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Direct canvas pointer/touch controls: tap Ganymede to inspect layers, or drag in space to steer probe!
  let activePointerId: number | null = null;

  canvas.addEventListener('pointerdown', (e: PointerEvent) => {
    sound.unlockAndStartBgm();
    if (state.screen !== 'playing' || state.paused) return;

    const world = renderer.screenToWorld(e.clientX, e.clientY);
    const layer = hitTestLayer(world.x, world.y);
    if (layer) {
      sound.playClick();
      state.selectedLayer = state.selectedLayer === layer ? null : layer;
      if (!state.mission.discoveredLayers.includes(layer)) {
        state.mission.discoveredLayers.push(layer);
        state.score += 35;
      }
      hud.sync(state);
      return;
    }

    // Otherwise engage direct orbital thruster steering toward pointer
    activePointerId = e.pointerId;
    canvas.setPointerCapture?.(e.pointerId);
    input.pointerActive = true;
    input.pointerTarget = world;
  });

  canvas.addEventListener('pointermove', (e: PointerEvent) => {
    if (activePointerId !== null && e.pointerId === activePointerId) {
      input.pointerTarget = renderer.screenToWorld(e.clientX, e.clientY);
    }
  });

  const endPointer = (e: PointerEvent) => {
    if (activePointerId !== null && e.pointerId === activePointerId) {
      activePointerId = null;
      input.pointerActive = false;
      input.pointerTarget = null;
    }
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  // Hardware gamepad polling helper
  const pollGamepad = (): void => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads && pads[0];
    if (!gp || state.screen !== 'playing' || state.paused) return;
    const dead = 0.25;
    const lx = gp.axes[0] ?? 0;
    const ly = gp.axes[1] ?? 0;
    if (Math.abs(lx) > dead || Math.abs(ly) > dead) {
      input.pointerActive = true;
      input.pointerTarget = {
        x: state.probe.x + lx * 120,
        y: state.probe.y + ly * 120,
      };
    } else if (activePointerId === null) {
      input.pointerActive = false;
    }
    if (gp.buttons[0]?.pressed) {
      input.stabilize = true;
    }
  };

  // Expose deterministic window.game handle for pf-inspect / pf-playtest
  const syncWindowGame = (): void => {
    window.game = {
      state: {
        screen: state.screen,
        score: state.score,
        lives: Math.max(0, Math.ceil(state.probe.integrity / 34)),
        player: {
          x: Math.round(state.probe.x),
          y: Math.round(state.probe.y),
          vx: Math.round(state.probe.vx),
          vy: Math.round(state.probe.vy),
          integrity: Math.round(state.probe.integrity),
        },
        scienceData: state.mission.scienceData,
        phase: state.mission.phase,
        magneticField: Math.round(state.interior.magneticField),
        coreTemp: Math.round(state.interior.coreTemp),
        flarePhase: state.flare.phase,
        shieldMode: state.shieldMode,
        paused: state.paused,
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(state, stepDt, input, simCallbacks);
        }
        renderer.render(state, 0.016);
        hud.sync(state);
        syncWindowGame();
      },
      pause() {
        state.paused = true;
        hud.sync(state);
      },
      resume() {
        state.paused = false;
        hud.sync(state);
      },
      triggerFlare() {
        triggerSolarFlareNow(state, simCallbacks);
        hud.sync(state);
      },
      skipTutorial() {
        state.tutorialStep = -1;
        state.activePopup = null;
        state.paused = false;
        hud.sync(state);
      },
    };
  };

  syncWindowGame();
  hud.sync(state);

  // Main animation loop
  let lastTs = performance.now();
  const loop = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    pollGamepad();
    stepSimulation(state, dt, input, simCallbacks);
    renderer.render(state, dt);
    hud.sync(state);
    syncWindowGame();

    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  window.addEventListener('beforeunload', () => {
    unsubscribeAutoSave();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    sound.dispose();
  });
}

void bootstrap();
