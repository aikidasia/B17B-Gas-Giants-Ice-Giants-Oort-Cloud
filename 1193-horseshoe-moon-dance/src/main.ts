import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState } from '@pillowfort/web-kit/platform';
import { OrbitalSimulation } from './orbitalSim';
import { OrbitalScene } from './scenes/OrbitalScene';
import { UIController } from './uiController';

const STORAGE_KEY = 'horseshoe_moon_dance_v1';

async function bootstrap(): Promise<void> {
  // Wait for offline ChakraPetch font before creating canvas text
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font API rejects
    }
  }

  const saved = await loadState<{ bestSwaps?: number }>(STORAGE_KEY, { bestSwaps: 0 });
  const sim = new OrbitalSimulation(saved.bestSwaps ?? 0);

  const audio = createAudio({
    bgmVolume: 0.35,
    sfxVolume: 0.7,
    muteStorageKey: 'horseshoe_moon_dance_muted',
  });

  // Preload BGM and SFX buffers (playback begins strictly after first user gesture)
  void audio.load({
    bgm: 'assets/audio/ambient_space.mp3',
    swap: 'assets/audio/swap_chime.wav',
    alert: 'assets/audio/alert_ping.wav',
    nudge: 'assets/audio/nudge_whoosh.wav',
    click: 'assets/audio/ui_click.wav',
    impact: 'assets/audio/asteroid_hit.wav',
    lost: 'assets/audio/orbit_lost.wav',
  });

  const ui = new UIController(sim, audio);
  const orbitalScene = new OrbitalScene();
  orbitalScene.bindSimulation(sim, () => ui.unlockAudio());

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#060b18',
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
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Sync lightweight live telemetry at animation frame rate
  let lastTs = performance.now();
  const hudLoop = (now: number) => {
    const dt = Math.min((now - lastTs) / 1000, 0.1);
    lastTs = now;
    ui.tickFrame(dt);
    requestAnimationFrame(hudLoop);
  };
  requestAnimationFrame(hudLoop);

  // Expose deterministic debug/state handle for automated playtesting
  window.game = {
    get state() {
      const m = sim.getMoon(sim.selectedMoon);
      return {
        screen: sim.screen,
        score: sim.score,
        lives: sim.screen === 'gameover' ? 0 : 1,
        simYears: Number(sim.simYears.toFixed(2)),
        cleanSwaps: sim.cleanSwaps,
        energy: Math.round(sim.energy),
        massRatio: sim.massRatio,
        timeScale: sim.timeScale,
        asteroidActive: sim.asteroid.active,
        player: {
          x: Number((Math.cos(m.theta) * (1 + m.dr)).toFixed(3)),
          y: Number((Math.sin(m.theta) * (1 + m.dr)).toFixed(3)),
          selectedMoon: sim.selectedMoon,
        },
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        sim.step(step);
      }
      ui.tickFrame(seconds);
      ui.syncUI();
    },
    pause() {
      sim.setTimeScale(0);
    },
    resume() {
      if (sim.timeScale === 0) sim.setTimeScale(1);
    },
    triggerAsteroidNow() {
      sim.spawnRogueAsteroid();
    },
  };
}

void bootstrap();
