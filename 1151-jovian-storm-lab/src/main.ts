import Phaser from 'phaser';
import { AudioController } from './audio';
import { JovianScene } from './scenes/JovianScene';
import { JovianSimulation } from './simulation';
import type { GameHandle, SimParams, ViewMode } from './types';
import { HudController } from './ui/HudController';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const sim = new JovianSimulation();
  const audio = new AudioController();
  void audio.init();

  const scene = new JovianScene();
  scene.bindSimulation(sim);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-container',
    backgroundColor: '#120d16',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat
    },
    scene: [scene]
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    sim.paused = true;
  });
  phaserGame.canvas?.addEventListener('webglcontextrestored', () => {
    sim.paused = false;
  });

  const hud = new HudController(sim, audio);

  // Register deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      const snap = sim.getSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: snap.stormState === 'dormant' ? 1 : 3,
        view: snap.view,
        stormState: snap.stormState,
        stability: snap.stability,
        missionIndex: snap.missionIndex,
        tutorialActive: snap.tutorialActive,
        params: snap.params,
        player: { x: 0.5, y: 0.5 }
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      if (scene.sys?.isActive()) {
        scene.renderFrame(0.016);
      }
      hud.syncFromSnapshot(sim.getSnapshot());
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame(skipTutorial = false) {
      sim.startGame(skipTutorial);
      hud.syncFromSnapshot(sim.getSnapshot());
    },
    setView(view: ViewMode) {
      sim.setView(view);
      hud.syncFromSnapshot(sim.getSnapshot());
    },
    setParams(partial: Partial<SimParams>) {
      sim.setParams(partial);
      hud.syncFromSnapshot(sim.getSnapshot());
    },
    triggerReignition() {
      sim.triggerReignition();
      hud.syncFromSnapshot(sim.getSnapshot());
    },
    triggerThermalSurge() {
      sim.triggerThermalSurge();
      hud.syncFromSnapshot(sim.getSnapshot());
    },
    triggerVortexCollapse() {
      sim.triggerVortexCollapse();
      hud.syncFromSnapshot(sim.getSnapshot());
    }
  };

  window.game = handle;
}

void boot();
