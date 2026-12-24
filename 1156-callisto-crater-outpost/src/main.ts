import Phaser from 'phaser';
import { GameAudio } from './audio';
import { OutpostScene } from './scenes/OutpostScene';
import { OutpostSimulation } from './sim';
import type { ModuleType, ShuttleDestinationId } from './types';
import { HUDController } from './ui';

async function bootstrap(): Promise<void> {
  // Ensure offline ChakraPetch font is ready before Phaser draws canvas labels
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font readiness fallback
    }
  }

  const sim = new OutpostSimulation();
  const audio = new GameAudio();
  void audio.init();

  sim.on('sfx', (key) => audio.play(key));

  const outpostScene = new OutpostScene();
  outpostScene.setSimulation(sim);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#050b16',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [outpostScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  new HUDController(sim, audio);

  // Expose deterministic window.game handle for testing & inspection
  const buildPublicState = () => {
    const snap = sim.getSnapshot();
    const hub = snap.modules.find((m) => m.type === 'hub');
    return {
      screen: snap.screen,
      score: Math.round(snap.research * 10),
      lives: Math.max(1, Math.round(snap.integrity / 25)),
      research: Math.round(snap.research * 10) / 10,
      ice: Math.round(snap.ice * 10) / 10,
      battery: Math.round(snap.battery * 10) / 10,
      powerOutage: snap.powerOutage,
      stormPhase: snap.stormPhase,
      lockdownActive: snap.lockdownActive,
      moduleCount: snap.modules.length,
      shuttleCount: snap.shuttles.length,
      player: { x: hub ? hub.col : 4, y: hub ? hub.row : 3 },
    };
  };

  window.game = {
    get state() {
      return buildPublicState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 10));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.setSpeed(0);
    },
    resume() {
      sim.setSpeed(1);
    },
    startMission() {
      audio.unlockAndStartBgm();
      sim.startMission();
    },
    resetMission() {
      sim.resetWorld('playing');
    },
    triggerStorm() {
      sim.triggerStormNow();
    },
    placeModule(type: ModuleType, col: number, row: number) {
      return sim.placeModule(type, col, row);
    },
    launchShuttle(dest: ShuttleDestinationId) {
      return sim.launchShuttle(dest);
    },
    toggleLockdown() {
      sim.toggleLockdown();
    },
  };
}

void bootstrap();
