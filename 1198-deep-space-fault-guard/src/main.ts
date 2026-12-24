import Phaser from 'phaser';
import { SoundController } from './audio';
import { TUTORIAL_STEPS } from './education';
import { AvionicsScene } from './scenes/AvionicsScene';
import { attachAutoSave, DEFAULT_SAVE, loadProfile, saveProfile } from './storage';
import { ChannelId, CircuitConfig, ConceptId, GameMode, RunStats, SaveData } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback fonts if browser rejects
    }
  }

  let profile: SaveData = { ...DEFAULT_SAVE };
  try {
    profile = await loadProfile();
  } catch {
    profile = { ...DEFAULT_SAVE };
  }

  const soundCtrl = new SoundController();
  const scene = new AvionicsScene();
  let hud!: HudController;

  const syncAllUi = (): void => {
    hud.setScreen(scene.screen, scene.mode);
    hud.updateModePill(scene.mode, scene.safeMode.active, scene.stats.phase);
    hud.updateStats(scene.stats);
    hud.updateTelemetry(scene.lastTelemetry);

    const highlightToggle =
      scene.mode === 'tutorial' && !scene.tutorialFinished
        ? TUTORIAL_STEPS[scene.tutorialStep]?.highlightToggle
        : undefined;
    hud.updateConfig(scene.config, highlightToggle);
    hud.updateTutorial(
      scene.screen === 'playing' && scene.mode === 'tutorial',
      scene.tutorialStep,
      scene.tutorialFinished,
    );
    hud.updateSafeMode(scene.safeMode, scene.config.autoEarthLockEnabled);
    syncWindowHandle();
  };

  const triggerConcept = (concept: ConceptId): void => {
    if (profile.seenConcepts.includes(concept)) return;
    profile.seenConcepts.push(concept);
    void saveProfile(profile);
    scene.simPaused = true;
    hud.showConceptModal(concept, false);
    syncWindowHandle();
  };

  hud = new HudController({
    onStartMode: (mode: GameMode) => {
      soundCtrl.startBgm();
      scene.startMode(mode);
      syncAllUi();
    },
    onToggleConfig: (key: keyof CircuitConfig) => {
      if (scene.screen !== 'playing' || scene.simPaused) return;
      scene.toggleConfig(key);
    },
    onInjectFlip: (ch: ChannelId) => {
      soundCtrl.unlock();
      scene.injectBitFlip(ch);
    },
    onInjectDualStorm: () => {
      soundCtrl.unlock();
      scene.injectDualStorm();
    },
    onForceSafeMode: () => {
      soundCtrl.unlock();
      scene.triggerSafeMode('MANUAL LAB SAFE-MODE TEST');
    },
    onEarthLockClick: () => {
      soundCtrl.unlock();
      scene.lockEarthAntenna();
    },
    onToggleMute: () => {
      return soundCtrl.toggleMute();
    },
    onSkipTutorial: () => {
      scene.startMode('mission');
      syncAllUi();
    },
    onTutorialAction: () => {
      if (scene.tutorialFinished) {
        scene.startMode('mission');
        syncAllUi();
      }
    },
    onConceptClosed: () => {
      scene.simPaused = false;
      syncWindowHandle();
    },
    onOpenConcepts: () => {
      soundCtrl.unlock();
      scene.simPaused = true;
      hud.showConceptModal('bit_flip', true);
      syncWindowHandle();
    },
    onReturnTitle: () => {
      scene.returnToTitle();
      syncAllUi();
    },
    onPlayClick: () => {
      soundCtrl.unlock();
      soundCtrl.playUiClick();
    },
  });

  hud.setHighScore(profile.highScore);
  hud.setMutedState(soundCtrl.isMuted());

  scene.bindExternal(soundCtrl, {
    onStateChanged: syncAllUi,
    onTriggerConcept: triggerConcept,
    onGameOver: (stats: RunStats) => {
      if (stats.score > profile.highScore) {
        profile.highScore = Math.floor(stats.score);
      }
      if (stats.science > profile.bestScience) {
        profile.bestScience = Math.floor(stats.science);
      }
      hud.setHighScore(profile.highScore);
      void saveProfile(profile);
      hud.showEndScreen(stats);
    },
    onTutorialCompleted: () => {
      profile.tutorialCompleted = true;
      void saveProfile(profile);
    },
  });

  attachAutoSave(() => profile);

  // Unlock audio on first gesture anywhere
  const firstUnlock = (): void => {
    soundCtrl.unlock();
    window.removeEventListener('pointerdown', firstUnlock);
    window.removeEventListener('keydown', firstUnlock);
  };
  window.addEventListener('pointerdown', firstUnlock, { passive: true });
  window.addEventListener('keydown', firstUnlock, { passive: true });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#070b14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // WebGL context loss resilience
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        scene.simPaused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        scene.simPaused = false;
      });
    }
  });

  function syncWindowHandle(): void {
    window.game = {
      state: {
        screen: scene.screen,
        mode: scene.mode,
        score: Math.floor(scene.stats.score),
        lives: Math.max(0, Math.ceil(scene.stats.integrity / 25)),
        science: Math.round(scene.stats.science),
        integrity: Math.round(scene.stats.integrity),
        safeMode: scene.safeMode.active,
        tutorialStep: scene.tutorialStep,
        player: { x: 0, y: 0 },
        config: { ...scene.config },
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.simStep(dt);
        }
        syncAllUi();
      },
      pause(): void {
        scene.simPaused = true;
      },
      resume(): void {
        scene.simPaused = false;
      },
      startMode(mode: GameMode): void {
        scene.startMode(mode);
        syncAllUi();
      },
      injectBitFlip(ch: ChannelId): void {
        scene.injectBitFlip(ch);
      },
    };
  }

  syncWindowHandle();
}

void bootstrap();
