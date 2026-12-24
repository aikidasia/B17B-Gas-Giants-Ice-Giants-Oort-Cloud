import Phaser from 'phaser';
import { VoyageScene } from './scenes/VoyageScene';
import { sfx } from './systems/sfx';
import { CarrierBand } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (n: string) => unknown } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          u0: number;
          v0: number;
          u1: number;
          v1: number;
          source?: { glTexture?: { wrapS: number; wrapT: number } };
        };
        uvMatrix: { quad: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx, go, el) {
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
  // Ensure offline Chakra Petch font is ready before canvas text draws
  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Fallback cleanly if fonts API unavailable
  }

  // Start loading deep-space ambient music in parallel
  void sfx.init();

  const voyageScene = new VoyageScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#040814',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance',
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
        const canvas = g.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
          });
        }
      },
    },
    scene: [voyageScene],
  });

  // Expose deterministic debug & playtest handle
  window.game = {
    get state() {
      return voyageScene.getSnapshot();
    },
    sim(seconds: number) {
      voyageScene.sim(seconds);
    },
    pause() {
      voyageScene.setExternalPause(true);
    },
    resume() {
      voyageScene.setExternalPause(false);
    },
    start() {
      voyageScene.startNewVoyage();
    },
    triggerAction() {
      voyageScene.triggerPrimaryAction();
    },
    setBand(band: CarrierBand) {
      voyageScene.setBand(band);
    },
    jumpToMilestone(index: number) {
      voyageScene.jumpToMilestone(index);
    },
  };

  void game;
}

void boot();
