import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { CommandAudio } from './audio';
import { CommandDeckScene } from './scene';
import { GrandTourSimulation } from './simulation';
import { CommandDeckUI } from './ui';
import type { MissionId } from './types';

interface PersistedData {
  highScore: number;
  unlockedBadges: string[];
}

const DEFAULT_PERSIST: PersistedData = {
  highScore: 0,
  unlockedBadges: []
};

function boot(): void {
  const audio = new CommandAudio();
  void audio.init();

  const sim = new GrandTourSimulation(0, []);

  const persistNow = () => {
    void saveState<PersistedData>('grand_tour_records', {
      highScore: Math.max(sim.state.highScore, sim.state.score),
      unlockedBadges: [...sim.state.unlockedBadges]
    });
  };

  const ui = new CommandDeckUI(sim, audio, persistNow);

  // Hydrate persisted records asynchronously without blocking Start CTA or boot
  void loadState<PersistedData>('grand_tour_records', DEFAULT_PERSIST).then((saved) => {
    if (saved && Number.isFinite(saved.highScore)) {
      sim.state.highScore = Math.max(sim.state.highScore, saved.highScore);
    }
    if (saved && Array.isArray(saved.unlockedBadges)) {
      for (const b of saved.unlockedBadges) {
        if (!sim.state.unlockedBadges.includes(b)) {
          sim.state.unlockedBadges.push(b);
        }
      }
    }
    ui.sync();
  });

  registerAutoSave(
    () => ({
      grand_tour_records: {
        highScore: Math.max(sim.state.highScore, sim.state.score),
        unlockedBadges: [...sim.state.unlockedBadges]
      }
    }),
    { intervalMs: 12000 }
  );

  const scene = new CommandDeckScene();
  scene.bindDependencies(sim, () => ui.getViewportRects());

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-canvas-host',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050a18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [scene]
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

  // Smooth HUD sync loop
  const syncLoop = () => {
    ui.sync();
    window.requestAnimationFrame(syncLoop);
  };
  window.requestAnimationFrame(syncLoop);

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      const s = sim.state;
      const aliveProbes = (['europa', 'titan', 'uranus', 'voyager'] as MissionId[]).filter(
        (m) => s[m].health > 0
      ).length;
      return {
        screen: s.screen === 'victory' ? 'gameover' : s.screen,
        score: s.score,
        lives: aliveProbes,
        tourProgress: sim.getTourProgress(),
        dsnFree: sim.getDsnFree(),
        paused: s.paused,
        activeCrisis: s.activeCrisis ? s.activeCrisis.type : null,
        badges: [...s.unlockedBadges],
        player: {
          europaScience: Math.round(s.europa.science),
          titanScience: Math.round(s.titan.science),
          uranusScience: Math.round(s.uranus.science),
          voyagerScience: Math.round(s.voyager.science)
        }
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      const wasPaused = sim.state.paused;
      sim.state.paused = false;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      sim.state.paused = wasPaused;
      ui.sync();
    },
    pause() {
      sim.state.paused = true;
      ui.sync();
    },
    resume() {
      sim.state.paused = false;
      ui.sync();
    },
    startMission(skipTutorial = true) {
      ui.startMissionFlow(skipTutorial);
    },
    assignDish(mission: MissionId, delta: number) {
      sim.assignDish(mission, delta);
      ui.sync();
    }
  };
}

void boot();
