import Phaser from 'phaser';
import { MissionAudio } from './audio';
import { OrbitalMapScene } from './scenes/OrbitalMapScene';
import { MissionEngine } from './simulation/MissionEngine';
import type { CampaignPhase, GameHandle } from './types';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Continue even if font readiness API rejects
  }

  const engine = new MissionEngine();
  const audio = new MissionAudio();
  void audio.preload();

  const mapScene = new OrbitalMapScene();
  mapScene.bindEngine(engine);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050c18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [mapScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  new HudController(engine, audio);

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      const s = engine.getSnapshot();
      return {
        screen: s.screen,
        score: s.score,
        lives: s.healthPct,
        phase: s.phase,
        mode: s.mode,
        year: s.year,
        telemetryGb: s.telemetryGb,
        graphsUnlocked: s.graphsUnlocked,
        player: mapScene.getShipPosition(),
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 20));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        engine.step(dt);
      }
    },
    pause() {
      engine.pause();
    },
    resume() {
      engine.resume();
    },
    startCampaign() {
      engine.startNewCampaign(false);
    },
    openLab() {
      engine.openManeuverLab(0);
    },
    skipToPhase(phase: CampaignPhase) {
      engine.skipToPhase(phase);
    },
  };

  window.game = handle;
}

void boot();
