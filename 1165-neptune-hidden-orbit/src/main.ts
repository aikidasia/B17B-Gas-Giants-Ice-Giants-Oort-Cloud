import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ObservatoryAudio } from './audio';
import { ObservatoryScene } from './scenes/ObservatoryScene';
import { UIController } from './ui';
import type { GamePhase } from './types';

async function bootstrap(): Promise<void> {
  // Wait for local OFL fonts so Canvas/Phaser typography renders cleanly on first frame
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if FontFaceSet rejects
  }

  const audio = new ObservatoryAudio();
  void audio.init();

  const savedBest = await loadState<number>('neptune_best_score', 0);
  const scene = new ObservatoryScene();

  const ui = new UIController({
    onStartExpedition: () => {
      audio.unlockAndStartBgm();
      audio.playChalkTap();
      ui.showTitle(false);
      scene.startExpedition();
      if (!scene.simState.tutorialCompleted) {
        ui.showTutorial();
      }
    },
    onReset: () => {
      audio.unlockAndStartBgm();
      ui.hideAllModals();
      scene.setPaused(false);
      scene.initNewSimulation(true, scene.simState.bestScore);
      ui.showToast('New orbital simulation generated! Inspect 3 cyan wiggles.');
    },
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      return audio.toggleMute();
    },
    onLongitudeChange: (deg) => {
      audio.unlockAndStartBgm();
      scene.setPredictedLongitude(deg);
    },
    onMassChange: (mass) => {
      audio.unlockAndStartBgm();
      scene.setPredictedMass(mass);
    },
    onLockPrediction: () => {
      audio.unlockAndStartBgm();
      scene.lockPrediction();
    },
    onPanTelescope: (dlon, dlat) => {
      audio.unlockAndStartBgm();
      scene.panTelescope(dlon, dlat);
    },
    onCapturePlanet: () => {
      audio.unlockAndStartBgm();
      scene.captureTelescopeTarget();
    },
    onEnterPhase3: () => {
      audio.unlockAndStartBgm();
      audio.playChalkTap();
      scene.setPaused(false);
      scene.setPhase(3);
    },
    onProbeScan: () => {
      audio.unlockAndStartBgm();
      scene.performProbeScan();
    },
    onPlayAgain: () => {
      audio.unlockAndStartBgm();
      audio.playChalkTap();
      ui.hideAllModals();
      scene.setPaused(false);
      scene.initNewSimulation(true, scene.simState.bestScore);
      ui.showToast('Fresh hidden orbit calculated! Ready for a new discovery.');
    },
    onTutorialDone: () => {
      scene.simState.tutorialCompleted = true;
      scene.setPaused(false);
    },
    onConceptDismissed: () => {
      scene.setPaused(false);
    },
    onUiClick: () => {
      audio.unlockAndStartBgm();
      audio.playChalkTap();
    },
  });

  ui.setMuteIcon(audio.isMuted());

  scene.bindHooks({
    audio,
    onStateChanged: (state, signalLabel) => {
      ui.syncState(state, signalLabel);
    },
    onTriggerConcept: (concept) => {
      scene.setPaused(true);
      audio.playChalkTap();
      ui.showConcept(concept);
    },
    onToast: (message) => {
      ui.showToast(message);
    },
    onDiscoveryComplete: (state) => {
      scene.setPaused(true);
      void saveState('neptune_best_score', state.bestScore);
      ui.showDiscoveryReveal(state);
    },
    onExpeditionVictory: (state) => {
      scene.setPaused(true);
      void saveState('neptune_best_score', state.bestScore);
      ui.showVictory(state);
    },
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0A1628',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  };

  const phaserGame = new Phaser.Game(config);

  // Wait until scene finishes create() before syncing saved best score & exposing window.game
  phaserGame.events.once('ready', () => {
    const waitForScene = (): void => {
      if (scene.simState) {
        scene.setBestScore(savedBest);
        ui.syncState(scene.simState);
        ui.showTitle(true);

        registerAutoSave(
          () => ({
            neptune_best_score: scene.simState.bestScore,
          }),
          { intervalMs: 15000 },
        );

        window.game = {
          get state() {
            return scene.simState;
          },
          sim(seconds: number) {
            scene.simStep(seconds);
          },
          pause() {
            scene.setPaused(true);
          },
          resume() {
            scene.setPaused(false);
          },
          startExpedition() {
            audio.unlockAndStartBgm();
            ui.showTitle(false);
            scene.startExpedition();
            scene.simState.tutorialCompleted = true;
            scene.setPaused(false);
          },
          resetSimulation() {
            ui.hideAllModals();
            scene.setPaused(false);
            scene.initNewSimulation(true, scene.simState.bestScore);
          },
          setPhase(phase: GamePhase) {
            ui.hideAllModals();
            ui.showTitle(false);
            scene.simState.screen = 'playing';
            scene.setPaused(false);
            scene.setPhase(phase);
          },
        };
      } else {
        requestAnimationFrame(waitForScene);
      }
    };
    waitForScene();
  });

  // Allow Enter / Space to start from title screen cleanly
  window.addEventListener('keydown', (e) => {
    if (scene.simState?.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      audio.unlockAndStartBgm();
      audio.playChalkTap();
      ui.showTitle(false);
      scene.startExpedition();
      if (!scene.simState.tutorialCompleted) {
        ui.showTutorial();
      }
    }
  });
}

void bootstrap();
