import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { GameAudio } from './systems/audio';
import { MissionStorage } from './systems/storage';
import { HudController } from './ui/hud';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => any } })?.renderNodes;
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
  // Wait briefly for offline @font-face fonts to be ready before rendering
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]);
  }

  const audio = new GameAudio();
  const storage = new MissionStorage();
  await storage.load();
  storage.startAutoSave();
  void audio.preload();

  const gameScene = new GameScene();

  const hud = new HudController({
    onStartMission: () => gameScene.startCampaignOrContinue(),
    onSelectDive: (diveId) => {
      audio.unlockAndStartBgm();
      audio.playUiClick();
      gameScene.prepareDive(diveId);
    },
    onLaunchDive: () => gameScene.launchCurrentDive(),
    onConceptDismiss: () => gameScene.onConceptDismissed(),
    onReplayDive: () => gameScene.replayCurrentDive(),
    onNextDive: () => gameScene.nextDiveOrTitle(),
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      return audio.toggleMute();
    },
    onUnlockAll: () => {
      audio.playUiClick();
      storage.enableClassroomUnlock();
      hud.syncSaveData(storage.data, gameScene.currentDiveIndex + 1);
    },
    onPauseForModal: (paused) => gameScene.setModalPaused(paused),
    onTouchDishDelta: (dir) => gameScene.setTouchDishDir(dir)
  });

  hud.updateMuteLabel(audio.isMuted());
  gameScene.injectServices(audio, storage, hud);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060916',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance'
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat
    },
    scene: [gameScene]
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting & state inspection
  window.game = {
    get state() {
      const mapScreen: import('./types').ScreenState = gameScene.screenState;
      return {
        screen: mapScreen,
        score: Math.round(gameScene.score),
        lives: gameScene.hull > 0 ? 1 : 0,
        dive: gameScene.currentDiveIndex + 1,
        hull: Math.round(gameScene.hull),
        science: Math.round(gameScene.scienceConfidence),
        progress: Number(gameScene.progress.toFixed(3)),
        player: {
          x: Math.round((gameScene as any).craftX ?? 0),
          y: Math.round((gameScene as any).craftY ?? 0),
          dishAngleDeg: Math.round(Phaser.Math.RadToDeg((gameScene as any).dishAngleRad ?? 0))
        }
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        gameScene.stepSimulation(step);
      }
    },
    pause() {
      gameScene.setModalPaused(true);
    },
    resume() {
      gameScene.setModalPaused(false);
    },
    startDive(diveId: number) {
      gameScene.prepareDive(diveId);
    }
  };
}

void boot();
