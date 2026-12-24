import { RadarEngine } from './core/engine';
import { RadarRenderer } from './render/radarRenderer';
import { HudController } from './ui/hudController';
import { degToRad } from './core/physics';

async function bootstrap(): Promise<void> {
  // Wait for offline @font-face Chakra Petch fonts so Canvas text renders cleanly
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.getElementById('radar-canvas') as HTMLCanvasElement | null;
  const stage = document.getElementById('radar-stage');
  if (!canvas || !stage) {
    throw new Error('Missing #radar-canvas or #radar-stage');
  }

  const engine = new RadarEngine();
  const renderer = new RadarRenderer(canvas, engine);
  new HudController(engine);

  // Preload audio and saved progress asynchronously
  void engine.audio.preload();
  void engine.initStorage();

  // Responsive canvas sizing
  const handleResize = (): void => {
    const rect = stage.getBoundingClientRect();
    renderer.resize(rect.width, rect.height);
  };
  handleResize();
  window.addEventListener('resize', handleResize);
  const ro = new ResizeObserver(handleResize);
  ro.observe(stage);

  // Pointer & touch interaction on the radar canvas
  const isNearGravityHandle = (xAu: number, yAu: number): boolean => {
    if (engine.activeTool !== 'gravity' && !engine.gravityWell.enabled) return false;
    const rad = degToRad(engine.gravityWell.angleDeg);
    const gx = Math.cos(rad) * engine.gravityWell.distanceAu;
    const gy = Math.sin(rad) * engine.gravityWell.distanceAu;
    return Math.hypot(xAu - gx, yAu - gy) < 75;
  };

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    engine.audio.unlockAndStartBgm();
    const au = renderer.screenToAu(e.clientX, e.clientY);

    if (engine.screen === 'playing' && !engine.activeModalConceptId) {
      if (engine.activeTool === 'gravity' && (isNearGravityHandle(au.x, au.y) || Math.hypot(au.x, au.y) >= 240)) {
        engine.draggingGravity = true;
        canvas.setPointerCapture(e.pointerId);
        engine.setGravityWellFromPoint(au.x, au.y, true);
        return;
      }
      engine.handleRadarTap(au.x, au.y);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const au = renderer.screenToAu(e.clientX, e.clientY);
    engine.hoveredAu = au;
    if (engine.draggingGravity) {
      engine.setGravityWellFromPoint(au.x, au.y, false);
    }
  });

  const endDrag = (): void => {
    engine.draggingGravity = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', () => {
    engine.hoveredAu = null;
  });

  // Keyboard shortcuts (Enter/Space/Escape for modal dismissal, 1-4 for tools)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      if (engine.activeModalConceptId) {
        e.preventDefault();
        engine.dismissModal();
        return;
      }
    }
    if (engine.screen === 'playing' && !engine.activeModalConceptId) {
      if (e.key === '1') engine.setTool('scan');
      if (e.key === '2') engine.setTool('gravity');
      if (e.key === '3') engine.setTool('bias');
      if (e.key === '4') engine.setTool('rubin');
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return engine.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        engine.step(dt);
      }
      renderer.render();
    },
    pause() {
      engine.paused = true;
      engine.emitState();
    },
    resume() {
      engine.paused = false;
      engine.emitState();
    },
    startGuided() {
      engine.startGuided();
    },
    startSandbox() {
      engine.startSandbox();
    },
    setTool(tool) {
      engine.setTool(tool);
    },
    dismissModal() {
      engine.dismissModal();
    },
  };

  // Main 60fps animation loop
  let lastTime = performance.now();
  const frame = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    engine.step(dt);
    renderer.render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void bootstrap();
