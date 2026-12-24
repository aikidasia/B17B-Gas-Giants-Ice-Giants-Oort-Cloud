import { AuroraSimulation } from './simulation';
import { AuroraRenderer } from './renderer';
import { AuroraUI } from './ui';
import { initAudioOnGesture, playClick, playRipple, pulseResonanceHum } from './audio';
import { WORLD_ORDER } from './data/worlds';
import { WorldId } from './types';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('aurora-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #aurora-canvas element');
  }

  // Wait for custom Chakra Petch fonts before drawing canvas HUD labels
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const sim = new AuroraSimulation();
  const renderer = new AuroraRenderer(canvas);
  const ui = new AuroraUI(sim);

  renderer.resize();

  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // Hydrate saved progress asynchronously
  sim.hydrateSave().then((hasSaved) => {
    ui.setHasSavedProgress(hasSaved);
  });

  // Keyboard shortcuts for desktop & accessibility
  window.addEventListener('keydown', (e) => {
    if (sim.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        void initAudioOnGesture();
        playClick();
        sim.enterGallery();
      }
      return;
    }

    if (e.key === 'Escape') {
      ui.closeModal();
      return;
    }

    if (e.key === 'ArrowLeft') {
      const { resonance } = sim.setTilt(sim.tiltDeg - 2);
      pulseResonanceHum(resonance);
    } else if (e.key === 'ArrowRight') {
      const { resonance } = sim.setTilt(sim.tiltDeg + 2);
      pulseResonanceHum(resonance);
    } else if (e.key === ' ' || e.key.toLowerCase() === 'g') {
      e.preventDefault();
      playRipple();
      sim.triggerSolarGust();
    } else if (e.key === 'Enter') {
      ui.attemptSynthesize();
    } else if (e.key >= '1' && e.key <= '5') {
      const idx = Number(e.key) - 1;
      const targetWorld = WORLD_ORDER[idx];
      if (targetWorld) {
        playClick();
        ui.switchWorld(targetWorld);
      }
    }
  });

  // Hardware gamepad polling (optional smooth tilt + gust + synthesize)
  let prevGamepadButtons: boolean[] = [];
  function pollGamepad(dt: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad || sim.screen !== 'playing') return;

    const axisX = pad.axes[0] ?? 0;
    if (Math.abs(axisX) > 0.25) {
      const delta = axisX * 28 * dt;
      sim.setTilt(sim.tiltDeg + (delta > 0 ? Math.ceil(delta) : Math.floor(delta)));
    }

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed) && !prevGamepadButtons[idx];
    if (pressed(0)) {
      playRipple();
      sim.triggerSolarGust();
    }
    if (pressed(1)) {
      ui.attemptSynthesize();
    }
    prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  // Expose deterministic window.game handle for automated playtesting & inspection
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const stepSize = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepSize, remaining);
        sim.step(dt);
        remaining -= dt;
      }
      ui.syncLiveGauge();
      renderer.render(sim);
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    selectWorld(id: WorldId) {
      ui.switchWorld(id);
    },
    triggerGust() {
      sim.triggerSolarGust();
    },
    synthesizeCurrent() {
      return ui.attemptSynthesize();
    },
  };

  // Main animation loop
  let lastTs = performance.now();
  function frame(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    pollGamepad(dt);
    sim.step(dt);
    ui.syncLiveGauge();
    renderer.render(sim);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

void bootstrap();
