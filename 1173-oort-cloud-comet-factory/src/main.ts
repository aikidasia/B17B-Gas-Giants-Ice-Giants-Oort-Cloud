import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { OrbitalSimulation } from './simulation';
import { ObservatoryRenderer } from './renderer';
import { ObservatoryAudio } from './audio';
import { ObservatoryUI } from './ui';
import { GameHandle, SavedProgress } from './types';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  seenConcepts: [],
  completedMissions: [],
  muted: false,
};

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #sim-canvas element');
  }

  const sim = new OrbitalSimulation();
  const renderer = new ObservatoryRenderer(canvas);
  const audio = new ObservatoryAudio();
  const ui = new ObservatoryUI(sim, renderer, audio);

  // Wire SFX events from simulation
  sim.on('sfx', (name: string) => {
    audio.playSfx(name as Parameters<ObservatoryAudio['playSfx']>[0]);
  });

  // Load saved progress & audio in background
  audio.init();
  const saved = await loadState<SavedProgress>('oort_factory_save', DEFAULT_SAVE);
  if (saved && typeof saved === 'object') {
    if (saved.muted) {
      audio.setMuted(true);
      ui.syncMuteButton();
    }
    if (Array.isArray(saved.completedMissions)) {
      for (const m of saved.completedMissions) sim.completedMissions.add(m);
    }
  }

  const buildSaveSnapshot = (): SavedProgress => ({
    schemaVersion: 1,
    highScore: Math.max(saved?.highScore ?? 0, sim.score),
    seenConcepts: Array.from(sim.seenConcepts),
    completedMissions: Array.from(sim.completedMissions),
    muted: audio.isMuted(),
  });

  sim.on('mission', () => {
    saveState('oort_factory_save', buildSaveSnapshot());
  });

  registerAutoSave(() => buildSaveSnapshot(), {
    intervalMs: 15000,
    key: 'oort_factory_save',
  });

  // Canvas pointer interaction: click/drag on Oort Cloud to launch a Passing Star, or click a comet to track it
  let isDraggingStar = false;
  let dragStartPos = { x: 0, y: 0 };

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndStartBgm();
    if (sim.screen !== 'playing' || sim.pausedByModal) return;

    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    // First check if tapping an active comet
    const hitComet = renderer.findCometAtScreen(sim, sx, sy);
    if (hitComet) {
      sim.selectComet(hitComet.id);
      audio.playSfx('ui_click');
      if (hitComet.rAU < 18 && renderer.targetZoom < 0.5) {
        ui.setViewPreset('inner');
      }
      return;
    }

    // Otherwise start aiming a Passing Star
    isDraggingStar = true;
    dragStartPos = { x: sx, y: sy };
    renderer.aimStart = { x: sx, y: sy };
    renderer.aimCurrent = { x: sx, y: sy };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDraggingStar) return;
    const rect = canvas.getBoundingClientRect();
    renderer.aimCurrent = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  });

  const finishPointerDrag = (e: PointerEvent) => {
    if (!isDraggingStar) return;
    isDraggingStar = false;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    renderer.aimStart = null;
    renderer.aimCurrent = null;

    const { angle } = renderer.screenToAngleAndRadius(dragStartPos.x, dragStartPos.y);
    const dragDx = sx - dragStartPos.x;
    const dragDy = sy - dragStartPos.y;
    // Use cross product to determine clockwise vs counter-clockwise star pass direction
    const { cx, cy } = renderer.getCenter();
    const cross = (dragStartPos.x - cx) * dragDy - (dragStartPos.y - cy) * dragDx;

    if (renderer.targetZoom > 0.65) {
      ui.setViewPreset('outer');
    }
    sim.triggerPassingStar(angle, cross);
  };

  canvas.addEventListener('pointerup', finishPointerDrag);
  canvas.addEventListener('pointercancel', () => {
    isDraggingStar = false;
    renderer.aimStart = null;
    renderer.aimCurrent = null;
  });

  // Mouse wheel smooth zoom between Outer Oort Cloud (0) and Inner System (1)
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (sim.screen !== 'playing' || sim.pausedByModal) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.14 : -0.14;
      const next = Math.max(0, Math.min(1, renderer.targetZoom + delta));
      renderer.setTargetZoom(next);
      if (next >= 0.75) {
        sim.notifyInnerViewOpened();
      }
    },
    { passive: false }
  );

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (sim.hasUnshieldedFlare()) {
        sim.shieldTelemetry();
      } else {
        sim.setTimeWarp(sim.timeWarp === 0 ? 100 : 0);
      }
    } else if (e.key === '1') {
      sim.setTimeWarp(1);
    } else if (e.key === '2') {
      sim.setTimeWarp(10);
    } else if (e.key === '3') {
      sim.setTimeWarp(100);
    } else if (e.key === '4') {
      sim.setTimeWarp(1000);
    } else if (e.key === 'r' || e.key === 'R') {
      if (sim.hasUnshieldedFlare()) sim.shieldTelemetry();
    } else if (e.key === 'v' || e.key === 'V') {
      ui.setViewPreset(renderer.targetZoom < 0.5 ? 'inner' : 'outer');
    } else if (e.key === 's' || e.key === 'S') {
      if (!sim.pausedByModal) sim.triggerPassingStar();
    }
  });

  // Resize listener
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      return {
        screen: sim.screen,
        score: sim.score,
        lives: Math.round(sim.signalIntegrity),
        player: {
          activeComets: sim.activeComets.length,
          selectedCometId: sim.selectedCometId,
          viewZoom: Number(renderer.viewZoom.toFixed(3)),
          timeWarp: sim.timeWarp,
          simYears: Math.floor(sim.simYears),
          signalIntegrity: Math.round(sim.signalIntegrity),
          tutorialStep: sim.tutorialStep,
          flareActive: sim.hasUnshieldedFlare(),
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
        renderer.render(sim, dt);
      }
      ui.refreshAll();
    },
    pause() {
      sim.setTimeWarp(0);
    },
    resume() {
      if (sim.timeWarp === 0) sim.setTimeWarp(100);
    },
    triggerPassingStar(angleRad?: number) {
      sim.triggerPassingStar(angleRad);
    },
    triggerGalacticTide() {
      sim.triggerGalacticTide();
    },
    triggerSolarFlare() {
      sim.triggerSolarFlare();
    },
    shieldTelemetry() {
      sim.shieldTelemetry();
    },
    setTimeWarp(warp: number) {
      sim.setTimeWarp(warp);
    },
    setViewZoom(zoom: number) {
      renderer.setTargetZoom(zoom);
      if (zoom >= 0.75) sim.notifyInnerViewOpened();
    },
  };
  window.game = handle;

  // Main animation loop
  let lastTime = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    sim.step(dt);
    renderer.render(sim, dt);
    ui.tick(now);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

bootstrap().catch((err) => {
  console.error('Failed to initialize Oort Cloud Comet Factory:', err);
});
