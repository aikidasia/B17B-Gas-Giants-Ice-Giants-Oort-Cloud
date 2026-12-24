import Phaser from 'phaser';
import { OrbitScene } from './scenes/OrbitScene';
import { GameHandle } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const container = document.getElementById('game-container')!;
  const orbitScene = new OrbitScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050b1a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [orbitScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const handle: GameHandle = {
    get state() {
      return orbitScene.getSnapshot();
    },
    sim(seconds: number) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0.0001) {
        const dt = Math.min(step, remaining);
        orbitScene.stepSimulation(dt);
        remaining -= dt;
      }
    },
    pause() {
      orbitScene.setPaused(true);
    },
    resume() {
      orbitScene.setPaused(false);
    },
    startMission() {
      orbitScene.startMission();
    },
    skipTutorial() {
      orbitScene.skipTutorial();
    },
    triggerFlareNow() {
      orbitScene.triggerFlareNow();
    },
  };

  window.game = handle;
}

void boot();
