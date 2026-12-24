import Phaser from 'phaser';
import { EnceladusScene } from './scenes/EnceladusScene';
import { AudioSystem } from './systems/AudioSystem';
import { SaveSystem } from './systems/SaveSystem';
import { HudController } from './ui/HudController';

/**
 * Phaser 4 TileSprite hardware-repeat patch to prevent 1-2px mipmap seams
 * when LINEAR_MIPMAP_LINEAR filtering is active on power-of-two repeating tiles.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })?.renderNodes;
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

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => setTimeout(resolve, 600)),
  ]);
}

async function boot(): Promise<void> {
  await waitForFonts();

  const audio = new AudioSystem();
  const save = new SaveSystem();

  // Preload audio and save data in parallel
  const [, saveData] = await Promise.all([audio.preload(), save.load()]);

  const scene = new EnceladusScene();

  const hud = new HudController({
    onLaunch: () => {
      audio.unlockAndStartBgm();
      scene.startMission();
    },
    onToggleSpec: () => {
      audio.unlockAndStartBgm();
      scene.toggleSpectrometer();
    },
    onTriggerVent: () => {
      audio.unlockAndStartBgm();
      scene.triggerOverloadVent();
    },
    onToggleMute: () => audio.toggleMute(),
    onSkipTutorial: () => scene.skipTutorial(),
    onDismissDiscovery: () => {
      hud.hideDiscovery();
      scene.setPaused(false);
    },
    onOpenGuide: () => {
      scene.setPaused(true);
      const snap = scene.getSnapshotState();
      hud.showGuide(snap.progress, save.getData().discoveredTopics);
    },
    onCloseGuide: () => {
      hud.hideGuide();
      scene.setPaused(false);
    },
    onNewMission: () => {
      hud.hideEndModal();
      scene.restartMission();
    },
    onKeepExploring: () => {
      scene.keepExploring();
    },
    onUiClick: () => audio.playUiClick(),
  });

  hud.setMuteLabel(audio.isMuted());
  hud.setBestScore(saveData.bestScore, saveData.missionsCompleted);
  scene.setServices({ audio, save, hud });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#dff4fc',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
    callbacks: {
      postBoot: (game: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
  };

  new Phaser.Game(config);

  // Expose deterministic handle for playtesting & debugging
  window.game = {
    get state() {
      return scene.getSnapshotState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startMission() {
      hud.setScreen('playing');
      scene.startMission();
    },
    toggleSpectrometer() {
      scene.toggleSpectrometer();
    },
    triggerOverload() {
      scene.triggerOverloadVent();
    },
    dismissModal() {
      hud.hideDiscovery();
      hud.hideGuide();
      scene.setPaused(false);
    },
  };
}

boot();
