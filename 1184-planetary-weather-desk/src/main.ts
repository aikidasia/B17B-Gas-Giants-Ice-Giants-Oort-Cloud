import Phaser from 'phaser';
import { WeatherRadarScene } from './scenes/WeatherRadarScene';
import { GameController } from './systems/gameController';

async function boot(): Promise<void> {
  // Wait for curated offline OFL fonts before rendering canvas/UI typography
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with fallback font if needed
    }
  }

  const radarScene = new WeatherRadarScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#071124',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [radarScene]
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

  const controller = new GameController(radarScene);
  window.game = controller.getHandle();
}

boot();
