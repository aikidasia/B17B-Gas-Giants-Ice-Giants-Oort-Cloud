import Phaser from 'phaser';
import { RadarScene } from './scenes/RadarScene';
import { UIController } from './ui';
import { hydrateSave, getSave, startAutoSave } from './storage';
import { initAudio } from './audio';

async function boot(): Promise<void> {
  // Wait for custom offline ChakraPetch font if available
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  await hydrateSave();
  startAutoSave();
  void initAudio();

  const radarScene = new RadarScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050a14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [radarScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        radarScene.paused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        radarScene.paused = false;
      });
    }
  });

  const ui = new UIController();
  ui.mount();

  // Expose typed window.game handle for deterministic testing & inspection
  window.game = {
    get state() {
      const save = getSave();
      return {
        screen: radarScene.screen,
        phase: radarScene.phase,
        missionIndex: radarScene.missionIndex,
        missionName: radarScene.currentMission.name,
        score: radarScene.score,
        highScore: radarScene.highScore,
        lives: radarScene.probeShields,
        player: {
          x: Number(radarScene.probeXAU.toFixed(3)),
          y: Number(radarScene.probeYAU.toFixed(3)),
          vx: Number(radarScene.probeVxAU.toFixed(3)),
          vy: Number(radarScene.probeVyAU.toFixed(3)),
          boost: Number(radarScene.boostEnergy.toFixed(2)),
        },
        target: {
          x: Number(radarScene.targetXAU.toFixed(3)),
          y: Number(radarScene.targetYAU.toFixed(3)),
          rAU: Number(radarScene.targetRAU.toFixed(3)),
          speedKmS: Number(radarScene.targetSpeedKmS.toFixed(1)),
        },
        plotMatchPct: radarScene.plotMatchPct,
        activePaint: save.activePaint,
        unlockedLogsCount: save.unlockedLogs.length,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        radarScene.stepSimulation(dt);
      }
    },
    pause() {
      radarScene.paused = true;
    },
    resume() {
      radarScene.paused = false;
    },
  };
}

void boot();
