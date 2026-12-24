import Phaser from 'phaser';
import { gameAudio } from './audio';
import { BootScene } from './scenes/BootScene';
import { CaptureScene } from './scenes/CaptureScene';
import { SurfaceScene } from './scenes/SurfaceScene';
import { TidalScene } from './scenes/TidalScene';
import { gameStore } from './store';
import type { GameHandle, GamePhase } from './types';
import { GameUI } from './ui';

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

async function bootstrap(): Promise<void> {
  // Wait for local @font-face fonts so Phaser Canvas/WebGL text renders cleanly
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  await gameStore.hydrate();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0B1538',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
        g.canvas?.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      },
    },
    scene: [BootScene, CaptureScene, SurfaceScene, TidalScene],
  });

  const getCaptureScene = () => game.scene.getScene('CaptureScene') as CaptureScene | null;
  const getSurfaceScene = () => game.scene.getScene('SurfaceScene') as SurfaceScene | null;
  const getTidalScene = () => game.scene.getScene('TidalScene') as TidalScene | null;

  const sceneKeyForPhase = (phase: GamePhase): string => {
    if (phase === 'capture') return 'CaptureScene';
    if (phase === 'surface') return 'SurfaceScene';
    return 'TidalScene';
  };

  let ui!: GameUI;

  const switchPhase = (phase: GamePhase): void => {
    const targetKey = sceneKeyForPhase(phase);
    const activeKeys = ['CaptureScene', 'SurfaceScene', 'TidalScene'];
    for (const k of activeKeys) {
      if (k !== targetKey && game.scene.isActive(k)) {
        game.scene.stop(k);
      }
    }
    if (!game.scene.isActive(targetKey)) {
      game.scene.start(targetKey);
    }
    gameStore.setPhase(phase);

    if (phase === 'capture') {
      gameStore.triggerConceptOnce('capture_intro');
    } else if (phase === 'surface') {
      gameStore.triggerConceptOnce('surface_intro');
    } else if (phase === 'tidal') {
      gameStore.triggerConceptOnce('tidal_intro');
    }
  };

  const startMission = (): void => {
    gameAudio.unlockAndStartBgm();
    gameStore.setScreen('playing');
    ui.showTitle(false);
    ui.renderPhaseUI(gameStore.phase);

    if (!gameStore.save.tutorialCompleted) {
      ui.startTutorial();
    } else {
      gameStore.triggerConceptOnce('capture_intro');
    }
  };

  ui = new GameUI({
    onStartMission: startMission,
    onSwitchPhase: switchPhase,
    onCaptureAimChange: (angleDeg, speed) => {
      getCaptureScene()?.setAimParams(angleDeg, speed);
    },
    onLaunchBinary: () => {
      getCaptureScene()?.launchBinary();
    },
    onResetCapture: () => {
      getCaptureScene()?.resetBinary();
    },
    onToggleHint: () => {
      return getCaptureScene()?.toggleHint() ?? false;
    },
    onTouchBoostChange: (held) => {
      const s = getSurfaceScene();
      if (s) s.touchBoostHeld = held;
    },
    onTidalParamsChange: (drag, timeScale) => {
      getTidalScene()?.setParams(drag, timeScale);
    },
    onToggleTidalRun: () => {
      return getTidalScene()?.toggleRunning() ?? false;
    },
    onResetTidal: () => {
      getTidalScene()?.resetOrbit();
    },
  });

  // Sync sliders when user drags aim vector directly on canvas
  gameStore.on('stateChanged', () => {
    const cap = getCaptureScene();
    if (cap && gameStore.phase === 'capture') {
      ui.syncCaptureSliders(cap.angleDeg, cap.launchSpeed);
    }
  });

  // Keyboard shortcuts (Space/Enter to launch in Phase 1, Escape to close modals)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && gameStore.modalOpen) {
      ui.closeModal();
    } else if ((e.code === 'Enter' || e.code === 'Space') && gameStore.screen === 'playing' && !gameStore.modalOpen) {
      if (gameStore.phase === 'capture') {
        e.preventDefault();
        getCaptureScene()?.launchBinary();
      }
    }
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      return {
        screen: gameStore.screen,
        phase: gameStore.phase,
        score: gameStore.save.score,
        dataPoints: gameStore.save.dataPoints,
        lives: 3,
        hull: gameStore.hull,
        energy: gameStore.energy,
        streaksScanned: gameStore.streaksScanned,
        streaksTarget: gameStore.streaksTarget,
        chaptersUnlocked: gameStore.save.unlockedChapters.length,
        captureCompleted: gameStore.save.captureCompleted,
        rocheReached: gameStore.save.rocheReached,
        modalOpen: gameStore.modalOpen,
        player: { ...gameStore.playerPos },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        if (gameStore.phase === 'capture' && game.scene.isActive('CaptureScene')) {
          getCaptureScene()?.stepSim(dt);
        } else if (gameStore.phase === 'surface' && game.scene.isActive('SurfaceScene')) {
          getSurfaceScene()?.stepSim(dt);
        } else if (gameStore.phase === 'tidal' && game.scene.isActive('TidalScene')) {
          getTidalScene()?.stepSim(dt);
        }
      }
    },
    pause() {
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    },
    startMission,
    switchPhase,
    dismissModal() {
      ui.closeModal();
    },
    launchBinary(angleDeg?: number, speed?: number) {
      const cap = getCaptureScene();
      if (!cap) return;
      if (typeof angleDeg === 'number' && typeof speed === 'number') {
        cap.setAimParams(angleDeg, speed);
        ui.syncCaptureSliders(angleDeg, speed);
      }
      cap.launchBinary();
    },
    runTidalProjection() {
      getTidalScene()?.startProjection();
    },
  };

  window.game = handle;
}

void bootstrap();
