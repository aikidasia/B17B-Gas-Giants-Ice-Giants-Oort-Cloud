import Phaser from 'phaser';
import { GrandTourScene } from './scenes/GrandTourScene';
import { MissionAudio } from './systems/audio';
import { HudController } from './systems/hud';
import { OrbitalSimulation } from './systems/simulation';

async function boot(): Promise<void> {
  // Wait for local offline fonts before rendering Canvas/WebGL text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font loading throws in headless environments
    }
  }

  const sim = new OrbitalSimulation();
  const audio = new MissionAudio();
  void audio.init();

  const hud = new HudController(sim, audio);
  const scene = new GrandTourScene();
  scene.setDependencies(sim, () => {
    hud.enableStartButton();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b1026',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'default',
    },
    scene: [scene],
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

  // Expose deterministic window.game handle for playtesting & verification
  window.game = {
    get state() {
      const s = sim.getSnapshot();
      return {
        screen: s.screen,
        score: s.score,
        lives: 1,
        player: {
          x: Math.round(s.voyagerX * 10) / 10,
          y: Math.round(s.voyagerY * 10) / 10,
          au: Math.round(s.distanceAU * 100) / 100,
          speedKmS: s.speedKmS,
          targetLeg: s.targetLeg,
        },
        missionYear: Math.round(s.missionYear * 100) / 100,
        launched: s.launched,
        rtgAvailableW: s.rtgAvailableW,
        rtgUsedW: s.rtgUsedW,
        tapePercent: Math.round(s.tapePercent),
        visitedCount: s.visitedPlanets.length,
        modalOpen: hud.isModalOpen(),
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      scene.syncVisuals(0.016);
    },
    pause() {
      sim.setTimeWarp(0);
    },
    resume() {
      sim.setTimeWarp(5);
    },
    startMission() {
      hud.startMission(true);
    },
    autoAimAndLaunch() {
      if (hud.isModalOpen()) hud.closeModal();
      sim.applyJplAutoAim();
      hud.syncSlidersFromSim();
      sim.executeBurn();
      scene.syncVisuals(0.016);
    },
  };
}

void boot();
