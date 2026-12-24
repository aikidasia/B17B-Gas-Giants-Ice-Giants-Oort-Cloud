import Phaser from 'phaser';
import { OrbitalScene } from './scenes/OrbitalScene';
import { AudioSystem } from './systems/audioSystem';
import { bindMissionAutoSave, loadMissionSave } from './systems/saveSystem';
import { GameHandle } from './types';
import { HudController } from './ui/hudController';

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before rendering canvas/HUD text
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback gracefully if fonts API rejects
    }
  }

  const audio = new AudioSystem();
  void audio.preload();

  const { save, hasExistingRun } = await loadMissionSave();

  const orbitalScene = new OrbitalScene();
  orbitalScene.configure(audio, save);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#050b16',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [orbitalScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        orbitalScene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        orbitalScene.setPaused(false);
      });
    }
  });

  const hud = new HudController(orbitalScene, audio, hasExistingRun);

  // Register periodic + tab-close auto-save
  bindMissionAutoSave(() => orbitalScene.getSaveSnapshot());

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      const snap = orbitalScene.getTelemetrySnapshot();
      return {
        screen: snap.screen,
        phase: snap.phase,
        score: snap.score,
        lives: snap.radiation >= 100 ? 0 : 1,
        flybyNumber: snap.flybyNumber,
        radiation: snap.radiation,
        mappedPercent: snap.mappedPercent,
        pocketsFound: snap.pocketsFoundCount,
        plumesSampled: snap.plumesSampledCount,
        player: orbitalScene.getPlayerDebug(),
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        orbitalScene.stepSimulation(step);
      }
    },
    pause() {
      orbitalScene.setPaused(true);
    },
    resume() {
      orbitalScene.setPaused(false);
    },
    startMission() {
      document.getElementById('title-screen')?.classList.add('hidden');
      document.getElementById('ui-root')?.classList.remove('hidden');
      orbitalScene.startMission(false);
    },
    launchFlyby() {
      orbitalScene.launchFlyby();
    },
    fireRadar() {
      return orbitalScene.fireRadar();
    },
    setPlan(angleDeg: number, periapsisKm: number) {
      orbitalScene.setPlan(angleDeg, periapsisKm);
    },
  };

  window.game = handle;

  // Clean up HUD gamepad loop if page unloads
  window.addEventListener('beforeunload', () => {
    hud.dispose();
  });
}

void boot();
