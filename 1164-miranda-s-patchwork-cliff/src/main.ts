import Phaser from 'phaser';
import { VeronaScene } from './scenes/VeronaScene';
import { SurveyAudio } from './systems/audio';
import { attachAutoSave, hydrateSave } from './systems/storage';
import { OverlayManager } from './ui/OverlayManager';
import type { SaveData } from './types';

async function bootstrap(): Promise<void> {
  // Ensure offline Chakra Petch font is ready before canvas text draws
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const saveData: SaveData = await hydrateSave();
  const audio = new SurveyAudio();
  void audio.preload();

  const veronaScene = new VeronaScene();
  let overlay!: OverlayManager;

  overlay = new OverlayManager(audio, saveData, {
    onStartMission: (missionId) => {
      veronaScene.startMission(missionId);
    },
    onLaunch: () => {
      veronaScene.launchProbe();
    },
    onAimSlider: (angleDeg, powerMs) => {
      veronaScene.setAim(angleDeg, powerMs);
    },
    onPing: () => {
      veronaScene.fireLaserPing();
    },
    onSteer: (dir, active) => {
      veronaScene.setTouchSteer(dir, active);
    },
    onPauseChange: (paused) => {
      veronaScene.setPaused(paused);
    },
  });

  veronaScene.bindExternal(audio, {
    onScreenChange: (screen) => overlay.setScreen(screen),
    onTelemetryUpdate: (snap) => overlay.updateTelemetry(snap),
    onTriggerConcept: (conceptId) => overlay.triggerConceptIfNew(conceptId),
    onToast: (msg) => overlay.showToast(msg),
    onRunFinished: (telemetry) => overlay.handleRunFinished(telemetry),
    onAimChanged: (angleDeg, powerMs) => overlay.syncAimSliders(angleDeg, powerMs),
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#091321',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [veronaScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    veronaScene.setPaused(true);
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    veronaScene.setPaused(false);
  });

  // Periodic & tab-close auto-save
  attachAutoSave(() => saveData);

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      return veronaScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        veronaScene.stepSimulation(dt);
      }
    },
    pause() {
      veronaScene.setPaused(true);
    },
    resume() {
      veronaScene.setPaused(false);
    },
    startMission(missionId: number) {
      veronaScene.startMission(missionId);
    },
  };
}

void bootstrap();
