import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { CosmosScene } from './scenes/CosmosScene';
import { HudController } from './ui/HudController';
import { SPECIMENS } from './data/specimens';
import { bindAutoSave, loadProgress } from './storage';
import { MiniLabType } from './types';

async function boot(): Promise<void> {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Continue even if fonts API is unavailable
  }

  const saved = await loadProgress();
  const bus = new EventEmitter();
  const cosmosScene = new CosmosScene();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060a14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance'
    },
    scene: [cosmosScene]
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Pass event bus into CosmosScene when scene starts
  game.scene.start('CosmosScene', { bus });

  let hud: HudController | null = null;
  let unsubscribeAutoSave: (() => void) | null = null;

  bus.once('scene:ready', () => {
    hud = new HudController(cosmosScene, bus, saved);
    unsubscribeAutoSave = bindAutoSave(() => hud!.getSaveSnapshot());

    // Expose deterministic window.game handle for playtesting
    window.game = {
      get state() {
        const snap = hud!.getSaveSnapshot();
        const curSp = hud!.getCurrentSpecimen();
        const screen = hud!.getScreen();
        const mappedScreen: 'title' | 'playing' | 'gameover' =
          screen === 'complete' ? 'gameover' : screen === 'minilab' ? 'playing' : screen;
        return {
          screen: mappedScreen,
          score: snap.reputation,
          lives: 3,
          tier: curSp ? curSp.tier : 3,
          currentSpecimenId: curSp ? curSp.id : null,
          catalogedCount: snap.catalogedIds.length,
          totalSpecimens: SPECIMENS.length,
          activeLab: hud!.getActiveLab(),
          player: {
            x: Math.round(cosmosScene.scale.width * 0.5),
            y: Math.round(cosmosScene.scale.height * 0.5),
            reputation: snap.reputation
          }
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          cosmosScene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause('CosmosScene');
      },
      resume() {
        game.scene.resume('CosmosScene');
      },
      startGame(skipTutorial = false) {
        hud?.startNewOrResume(false, skipTutorial);
      },
      openMiniLab(lab: Exclude<MiniLabType, null>) {
        hud?.openMiniLab(lab);
      },
      completeCurrentLab() {
        hud?.completeActiveLabNow();
      }
    };
  });

  window.addEventListener('beforeunload', () => {
    unsubscribeAutoSave?.();
  });
}

void boot();
