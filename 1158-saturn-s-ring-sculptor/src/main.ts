import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio';
import { RingRenderer } from './renderer';
import { RingSimulation } from './simulation';
import { MOON_CATALOG, RING_GAPS, type MoonId } from './types';
import { UIController } from './ui';

interface SavedProgress {
  highScore: number;
  bestMissionStep: number;
}

const DEFAULT_SAVE: SavedProgress = {
  highScore: 0,
  bestMissionStep: 1,
};

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts to load before first canvas text draw
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 400)),
    ]);
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Missing #game-canvas');

  const sound = new SoundEngine();
  sound.preload();

  const sim = new RingSimulation();
  const renderer = new RingRenderer(canvas);
  const ui = new UIController(sim, sound);

  // Hydrate persistent high score via platform storage
  try {
    const saved = await loadState<SavedProgress>('saturn_ring_sculptor_v1', DEFAULT_SAVE);
    if (saved && typeof saved === 'object') {
      sim.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
    }
  } catch {
    // Ignore storage failures
  }

  const unsubscribeAutoSave = registerAutoSave(
    () => ({
      saturn_ring_sculptor_v1: {
        highScore: Math.max(sim.highScore, sim.score),
        bestMissionStep: sim.missionStep,
      },
    }),
    { intervalMs: 15000 },
  );

  sim.on('missionAdvanced', () => {
    saveState('saturn_ring_sculptor_v1', {
      highScore: Math.max(sim.highScore, sim.score),
      bestMissionStep: sim.missionStep,
    }).catch(() => {});
  });

  // Pointer interaction: click/tap to place or select a shepherd moon, drag to sculpt radial orbit
  let activePointerId: number | null = null;
  let draggingMoon: MoonId | null = null;

  const findMoonNear = (clientX: number, clientY: number): MoonId | null => {
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    let best: MoonId | null = null;
    let bestDist = 30; // Generous 30px touch grab radius

    for (const def of MOON_CATALOG) {
      const m = sim.moons[def.id];
      if (!m.placed) continue;
      const pos = renderer.polarToScreen(m.r, m.theta);
      const d = Math.hypot(px - pos.x, py - pos.y);
      if (d < bestDist) {
        bestDist = d;
        best = def.id;
      }
    }
    return best;
  };

  canvas.addEventListener('pointerdown', (ev) => {
    if (sim.screen !== 'playing' || ui.isModalOpen()) return;
    sound.unlockAndStartBgm();

    const hitMoon = findMoonNear(ev.clientX, ev.clientY);
    activePointerId = ev.pointerId;
    canvas.setPointerCapture?.(ev.pointerId);

    if (hitMoon) {
      // If moon is ready for a Golden Ripple and tapped cleanly, release it or start dragging
      sim.selectedMoon = hitMoon;
      draggingMoon = hitMoon;
      renderer.draggingMoonId = hitMoon;
      ui.renderMoonDock();
      return;
    }

    const { r, theta } = renderer.screenToPolar(ev.clientX, ev.clientY);
    if (r >= 0.28 && r <= 0.96) {
      const placed = sim.placeMoonAt(sim.selectedMoon, r, theta, false);
      if (placed) {
        draggingMoon = sim.selectedMoon;
        renderer.draggingMoonId = sim.selectedMoon;
      }
    }
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (sim.screen !== 'playing') return;
    const { r, theta } = renderer.screenToPolar(ev.clientX, ev.clientY);

    // Highlight hovered gap
    let hovered: string | null = null;
    for (const gap of RING_GAPS) {
      if (r >= gap.innerR - 0.015 && r <= gap.outerR + 0.015) {
        hovered = gap.id;
        break;
      }
    }
    renderer.hoveredGapId = hovered;

    if (draggingMoon && activePointerId === ev.pointerId) {
      sim.placeMoonAt(draggingMoon, r, theta, true);
    }
  });

  const endDrag = (ev: PointerEvent) => {
    if (activePointerId !== ev.pointerId) return;
    activePointerId = null;
    draggingMoon = null;
    renderer.draggingMoonId = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Keyboard shortcuts for desktop & accessibility
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && ui.isModalOpen()) {
      ui.dismissConceptModal();
      return;
    }
    if (sim.screen !== 'playing') {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        sound.unlockAndStartBgm();
        ui.startGame(false);
      }
      return;
    }
    if (ev.key === '1' && sim.isMoonUnlocked('pan')) {
      sim.selectedMoon = 'pan';
      ui.renderMoonDock();
    } else if (ev.key === '2' && sim.isMoonUnlocked('daphnis')) {
      sim.selectedMoon = 'daphnis';
      ui.renderMoonDock();
    } else if (ev.key === '3' && sim.isMoonUnlocked('prometheus')) {
      sim.selectedMoon = 'prometheus';
      ui.renderMoonDock();
    } else if (ev.key === ' ' && !ui.isModalOpen()) {
      ev.preventDefault();
      sim.triggerResonance();
    } else if (ev.key.toLowerCase() === 'm') {
      sound.toggleMute();
    } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
      const m = sim.moons[sim.selectedMoon];
      if (m.placed) {
        const delta = ev.key === 'ArrowUp' ? 0.008 : -0.008;
        sim.placeMoonAt(sim.selectedMoon, m.r + delta, m.theta, true);
      }
    }
  });

  // Responsive viewport resize
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // Expose deterministic window.game handle for playtesting & inspection
  const syncGameState = () => {
    const tel = sim.getTelemetry();
    const placedCount = Object.values(sim.moons).filter((m) => m.placed).length;
    window.game!.state.screen = sim.screen;
    window.game!.state.score = sim.score;
    window.game!.state.lives = 3;
    window.game!.state.player.selectedMoon = sim.selectedMoon;
    window.game!.state.player.placedMoons = placedCount;
    window.game!.state.player.ripplesTriggered = sim.ripplesTriggered;
    window.game!.state.player.calibrations = sim.calibrationsCompleted;
    window.game!.state.missionStep = sim.missionStep;
    window.game!.state.sandboxMode = sim.sandboxMode;
    window.game!.state.dustPct = tel.dustPct;
    window.game!.state.estimatedAgeMyr = tel.estimatedAgeMyr;
    window.game!.state.waveHeightKm = tel.waveHeightKm;
  };

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      player: {
        selectedMoon: 'pan',
        placedMoons: 0,
        ripplesTriggered: 0,
        calibrations: 0,
      },
      missionStep: 1,
      sandboxMode: false,
      dustPct: 18,
      estimatedAgeMyr: 216,
      waveHeightKm: 0,
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      renderer.render(sim);
      ui.refreshTelemetry();
      syncGameState();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    placeMoonAt(id: MoonId, r: number, theta: number) {
      const ok = sim.placeMoonAt(id, r, theta, false);
      syncGameState();
      return ok;
    },
    triggerResonance(id?: MoonId) {
      const ok = sim.triggerResonance(id);
      syncGameState();
      return ok;
    },
    calibrateAge(myr: number) {
      const res = sim.calibrateAge(myr);
      syncGameState();
      return { ok: res.ok, expectedMyr: res.expectedMyr };
    },
  };

  // Main 60fps animation loop
  let lastTs = performance.now();
  let hudTimer = 0;

  const frame = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    // Optional hardware gamepad radial nudge & trigger support
    if (sim.screen === 'playing' && navigator.getGamepads) {
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (pad) {
        const m = sim.moons[sim.selectedMoon];
        if (m.placed && Math.abs(pad.axes[1]) > 0.25) {
          sim.placeMoonAt(sim.selectedMoon, m.r - pad.axes[1] * 0.08 * dt, m.theta, true);
        }
        if (pad.buttons[0]?.pressed) {
          sim.triggerResonance();
        }
      }
    }

    sim.step(dt);
    renderer.render(sim);

    hudTimer += dt;
    if (hudTimer >= 0.15) {
      hudTimer = 0;
      ui.refreshTelemetry();
      syncGameState();
    }

    requestAnimationFrame(frame);
  };

  syncGameState();
  requestAnimationFrame(frame);

  window.addEventListener('beforeunload', () => {
    window.removeEventListener('resize', onResize);
    unsubscribeAutoSave();
    sound.dispose();
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start Saturn Ring Sculptor:', err);
});
