import Phaser from 'phaser';
import { AudioSystem } from './systems/audio';
import { UISystem } from './systems/ui';
import { OrbitScene } from './scenes/OrbitScene';
import type { InstrumentId } from './types';

async function bootstrap(): Promise<void> {
  // Wait for offline OFL fonts so Canvas/WebGL labels render crisply
  if (document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed with fallback fonts if needed
    }
  }

  const audio = new AudioSystem();
  const ui = new UISystem(audio);
  const orbitScene = new OrbitScene();
  orbitScene.bindExternalSystems(audio, ui);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#050817',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [orbitScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        orbitScene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        orbitScene.setPaused(ui.isModalOpen());
      });
    }
  });

  // Wire UI events to OrbitScene
  ui.on('start', ({ skipTutorial }: { skipTutorial: boolean }) => {
    orbitScene.startNewMission(skipTutorial);
  });

  ui.on('restart', () => {
    orbitScene.startNewMission(true);
  });

  ui.on('continueEndless', () => {
    orbitScene.enableEndlessMode();
  });

  ui.on('thrust', ({ dir }: { dir: -1 | 0 | 1 }) => {
    orbitScene.setTouchThrust(dir);
  });

  ui.on('scan', () => {
    orbitScene.triggerScan();
  });

  ui.on('openPuzzle', ({ instrument }: { instrument?: InstrumentId }) => {
    orbitScene.requestOpenPuzzle(instrument);
  });

  ui.on('puzzleSolved', ({ instrument }: { instrument: InstrumentId }) => {
    orbitScene.onPuzzleSolved(instrument);
  });

  ui.on('pauseChange', ({ paused }: { paused: boolean }) => {
    orbitScene.setPaused(paused);
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return orbitScene.getDebugState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        orbitScene.stepSimulation(dt);
      }
    },
    pause() {
      orbitScene.setPaused(true);
    },
    resume() {
      orbitScene.setPaused(false);
    },
    startMission(skipTutorial = true) {
      orbitScene.startNewMission(skipTutorial);
    },
    openPuzzle(inst?: InstrumentId) {
      orbitScene.requestOpenPuzzle(inst);
    },
    triggerScan() {
      orbitScene.triggerScan();
    },
  };
}

void bootstrap();
