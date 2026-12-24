import Phaser from 'phaser';
import { SoundManager } from './audio/SoundManager';
import { SpacecraftScene } from './scenes/SpacecraftScene';
import { ThermalSim } from './sim/ThermalSim';
import { BayId, GameHandle } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Continue even if font readiness rejects in headless environments
  }

  const sim = new ThermalSim();
  const soundMgr = new SoundManager();
  soundMgr.preload().catch(() => {
    // Audio preload failures are non-fatal
  });

  const hud = new HudController(sim, soundMgr);

  const container = document.getElementById('game-container')!;
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060b16',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [SpacecraftScene]
  };

  const game = new Phaser.Game(config);
  game.scene.start('SpacecraftScene', { sim, soundMgr });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const handle: GameHandle = {
    get state() {
      return {
        screen: sim.screen,
        score: Math.round(sim.score),
        phase: sim.currentPhase.id,
        phaseProgress: Number(sim.phaseProgress.toFixed(3)),
        distanceAu: Number(sim.distanceAu.toFixed(2)),
        ambientTemp: Math.round(sim.ambientTemp),
        battery: Math.round(sim.battery),
        integrity: Math.round(sim.integrity),
        heatmap: sim.heatmapEnabled,
        louverMoves: sim.louverMoves,
        bays: {
          computer: {
            temp: Number(sim.bays.computer.temp.toFixed(1)),
            louverStep: sim.bays.computer.louverStep,
            rhuCount: sim.getRhuCount('computer'),
            fault: sim.bays.computer.fault?.type ?? null
          },
          science: {
            temp: Number(sim.bays.science.temp.toFixed(1)),
            louverStep: sim.bays.science.louverStep,
            rhuCount: sim.getRhuCount('science'),
            fault: sim.bays.science.fault?.type ?? null
          },
          comms: {
            temp: Number(sim.bays.comms.temp.toFixed(1)),
            louverStep: sim.bays.comms.louverStep,
            rhuCount: sim.getRhuCount('comms'),
            fault: sim.bays.comms.fault?.type ?? null
          }
        },
        player: { x: 0, y: 0 },
        lives: Math.ceil(sim.integrity / 34)
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      hud.syncNow();
    },
    pause() {
      sim.userPaused = true;
      hud.syncNow();
    },
    resume() {
      sim.userPaused = false;
      hud.syncNow();
    },
    startMission(skipTutorial = false) {
      sim.startMission(skipTutorial);
      hud.syncNow();
    },
    setLouver(bayId: BayId, step: number) {
      sim.setLouver(bayId, step);
      hud.syncNow();
    },
    moveRhu(rhuId: string, bayId: BayId | null) {
      sim.moveRhu(rhuId, bayId);
      hud.syncNow();
    },
    toggleHeatmap() {
      sim.toggleHeatmap();
      hud.syncNow();
    },
    activateBoost(bayId: BayId) {
      const ok = sim.activateBoost(bayId);
      hud.syncNow();
      return ok;
    },
    dismissModal() {
      hud.dismissAllModals();
      hud.syncNow();
    }
  };

  window.game = handle;
}

bootstrap();
