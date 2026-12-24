import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import {
  DEFAULT_SAVE,
  IDEAL_MAX_SPEED_MS,
  IDEAL_MIN_SPEED_MS,
  MISSIONS,
  SAFE_IMPACT_SPEED_MS,
  SPECTROMETER_UPGRADES,
} from './data';
import { KuiperScene } from './scenes/KuiperScene';
import type {
  GameHandle,
  MissionConfig,
  OutcomeKind,
  SaveData,
  ScreenState,
  SpectrometerUpgrade,
} from './types';
import { GameUI } from './ui';

const SAVE_KEY = 'kuiper_snowman_save_v1';

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw as Partial<SaveData>;
  const up = r.upgrades && typeof r.upgrades === 'object' ? r.upgrades : DEFAULT_SAVE.upgrades;
  return {
    schemaVersion: 1,
    scienceData: Number.isFinite(r.scienceData) ? Math.max(0, Number(r.scienceData)) : 0,
    unlockedMission: Number.isFinite(r.unlockedMission)
      ? Math.max(1, Math.min(MISSIONS.length, Number(r.unlockedMission)))
      : 1,
    clearedMissions: Array.isArray(r.clearedMissions)
      ? r.clearedMissions.filter((n) => Number.isFinite(n))
      : [],
    upgrades: {
      trajectory: Boolean(up.trajectory),
      composition: Boolean(up.composition),
      vectors: Boolean(up.vectors),
    },
    seenConcepts: Array.isArray(r.seenConcepts) ? [...r.seenConcepts] : [],
    muted: Boolean(r.muted),
  };
}

async function bootstrap(): Promise<void> {
  // Wait for bundled OFL fonts before rendering canvas text
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const rawSave = await loadState<SaveData | null>(SAVE_KEY, null);
  const save: SaveData = hydrateSave(rawSave);
  const audio = new GameAudio(save.muted);

  let screen: ScreenState = 'title';
  let currentMissionIdx = 0;
  let velocityMs = MISSIONS[0].defaultVelocity;
  let angleDeg = MISSIONS[0].defaultAngleDeg;
  let tutorialStep = 0; // 1 = lower velocity, 2 = press launch, 3 = done
  let sceneReady = false;
  let outcomeTimeout: number | null = null;

  const scene = new KuiperScene();

  const getCurrentMission = (): MissionConfig => MISSIONS[currentMissionIdx];

  const persistSave = (): void => {
    void saveState(SAVE_KEY, save);
  };

  registerAutoSave(() => ({ [SAVE_KEY]: save }), { intervalMs: 12000 });

  const ui = new GameUI({
    onStart: () => {
      if (!sceneReady) return;
      void audio.initOnGesture();
      audio.play('click');
      screen = 'playing';
      scene.setScreenState('playing');
      ui.showGameplay();
      loadMissionById(1, true);
    },
    onVelocityChange: (v: number) => {
      void audio.initOnGesture();
      velocityMs = Math.round(Phaser.Math.Clamp(v, 0.2, 5.0) * 10) / 10;
      scene.setLaunchParams(velocityMs, angleDeg);
      const snap = scene.getSnapshot();
      ui.syncControls(velocityMs, angleDeg, snap.phase);

      // Advance interactive tutorial step 1 -> step 2 when player tunes into green zone
      if (
        tutorialStep === 1 &&
        getCurrentMission().id === 1 &&
        snap.predictedOutcome === 'hit' &&
        snap.predictedImpactMs < SAFE_IMPACT_SPEED_MS
      ) {
        tutorialStep = 2;
        ui.updateTutorial(tutorialStep);
        audio.play('scan', { volume: 0.45 });
      }
    },
    onAngleChange: (deg: number) => {
      void audio.initOnGesture();
      angleDeg = Math.round(Phaser.Math.Clamp(deg, -45, 45));
      scene.setLaunchParams(velocityMs, angleDeg);
      ui.syncControls(velocityMs, angleDeg, scene.getSnapshot().phase);
    },
    onLaunch: () => {
      void audio.initOnGesture();
      triggerLaunch();
    },
    onRetry: () => {
      void audio.initOnGesture();
      audio.play('click');
      resetCurrentMission();
    },
    onNextMission: () => {
      void audio.initOnGesture();
      audio.play('click');
      const nextIdx = (currentMissionIdx + 1) % MISSIONS.length;
      loadMissionById(MISSIONS[nextIdx].id, true);
    },
    onSelectMission: (id: number) => {
      void audio.initOnGesture();
      audio.play('click');
      loadMissionById(id, true);
    },
    onBuyUpgrade: (id: SpectrometerUpgrade['id']) => {
      void audio.initOnGesture();
      const up = SPECTROMETER_UPGRADES.find((u) => u.id === id);
      if (!up || save.upgrades[id] || save.scienceData < up.cost) return;
      save.scienceData -= up.cost;
      save.upgrades[id] = true;
      audio.play('scan');
      persistSave();
      ui.updateSaveDisplays(save, getCurrentMission().id);
      scene.recomputePrediction();
    },
    onToggleMute: () => {
      void audio.initOnGesture();
      save.muted = audio.toggleMute();
      persistSave();
      ui.updateSaveDisplays(save, getCurrentMission().id);
    },
    onDialogueDismissed: () => {
      audio.play('click');
      // Start interactive tutorial wizard after Mission 1 intro dialogue
      if (getCurrentMission().id === 1 && tutorialStep === 0 && !save.clearedMissions.includes(1)) {
        tutorialStep = 1;
        ui.updateTutorial(tutorialStep);
      }
    },
  });

  ui.setReady(false);

  const loadMissionById = (id: number, showConceptIfNew: boolean): void => {
    if (outcomeTimeout !== null) {
      window.clearTimeout(outcomeTimeout);
      outcomeTimeout = null;
    }
    const idx = MISSIONS.findIndex((m) => m.id === id);
    currentMissionIdx = idx >= 0 ? idx : 0;
    const m = getCurrentMission();
    velocityMs = m.defaultVelocity;
    angleDeg = m.defaultAngleDeg;

    ui.hideAllModals();
    ui.setMissionHeader(m, save);
    scene.loadMission(m, velocityMs, angleDeg);
    ui.syncControls(velocityMs, angleDeg, 'aiming');

    if (m.id !== 1) {
      tutorialStep = 3;
      ui.updateTutorial(0);
    } else if (!save.clearedMissions.includes(1)) {
      tutorialStep = 0;
      ui.updateTutorial(0);
    }

    if (showConceptIfNew && !save.seenConcepts.includes(m.conceptId)) {
      save.seenConcepts.push(m.conceptId);
      persistSave();
      ui.showConceptDialogue(m.conceptId);
    } else if (m.id === 1 && !save.clearedMissions.includes(1)) {
      tutorialStep = 1;
      ui.updateTutorial(tutorialStep);
    }
  };

  const resetCurrentMission = (): void => {
    if (outcomeTimeout !== null) {
      window.clearTimeout(outcomeTimeout);
      outcomeTimeout = null;
    }
    ui.hideOutcome();
    scene.resetMissionRun();
    ui.syncControls(velocityMs, angleDeg, 'aiming');
  };

  const triggerLaunch = (): void => {
    if (ui.isAnyModalOpen()) return;
    if (!scene.launch()) return;
    audio.play('launch');
    if (tutorialStep === 1 || tutorialStep === 2) {
      tutorialStep = 3;
      ui.updateTutorial(0);
    }
    ui.syncControls(velocityMs, angleDeg, 'flying');
  };

  scene.configure(
    {
      onSceneReady: () => {
        sceneReady = true;
        ui.setReady(true);
        ui.showTitle();
      },
      onFirstPointerGesture: () => {
        void audio.initOnGesture();
      },
      onDragAngle: (deg: number) => {
        angleDeg = deg;
        scene.setLaunchParams(velocityMs, angleDeg);
        ui.syncControls(velocityMs, angleDeg, scene.getSnapshot().phase);
      },
      onTelemetryTick: (phase, liveSpeedMs, inDust, prediction) => {
        ui.updateTelemetry(
          phase,
          liveSpeedMs,
          inDust,
          prediction,
          save.upgrades.trajectory
        );
      },
      onOutcome: (kind: OutcomeKind, impactSpeedMs: number) => {
        const m = getCurrentMission();
        let earned = 0;

        if (kind === 'merged') {
          audio.play('merge');
          const firstClear = !save.clearedMissions.includes(m.id);
          const idealBonus =
            impactSpeedMs >= IDEAL_MIN_SPEED_MS && impactSpeedMs <= IDEAL_MAX_SPEED_MS ? 15 : 0;
          earned = firstClear ? m.scienceReward + idealBonus : Math.round((m.scienceReward + idealBonus) * 0.35);
          save.scienceData += earned;
          if (firstClear) {
            save.clearedMissions.push(m.id);
          }
          if (m.id + 1 > save.unlockedMission && m.id < MISSIONS.length) {
            save.unlockedMission = m.id + 1;
          }
          persistSave();
          ui.updateSaveDisplays(save, m.id);
          navigator.vibrate?.(18);
        } else if (kind === 'shattered') {
          audio.play('shatter');
          navigator.vibrate?.([25, 30, 25]);
        } else {
          audio.play('orbit');
        }

        const delayMs = kind === 'merged' ? 850 : 950;
        outcomeTimeout = window.setTimeout(() => {
          outcomeTimeout = null;
          ui.showOutcome(
            kind,
            impactSpeedMs,
            earned,
            m,
            m.id === MISSIONS.length
          );
        }, delayMs);
      },
    },
    save
  );

  // Keyboard shortcuts
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (screen === 'title') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        document.getElementById('btn-start')?.click();
      }
      return;
    }

    if (e.code === 'KeyM') {
      save.muted = audio.toggleMute();
      persistSave();
      ui.updateSaveDisplays(save, getCurrentMission().id);
      return;
    }

    if (e.code === 'KeyR') {
      resetCurrentMission();
      return;
    }

    if (e.code === 'Space' || e.code === 'Enter') {
      if (ui.isAnyModalOpen()) {
        const dOk = document.getElementById('btn-dialogue-ok') as HTMLButtonElement | null;
        if (!document.getElementById('dialogue-modal')?.classList.contains('hidden')) {
          e.preventDefault();
          dOk?.click();
        }
        return;
      }
      e.preventDefault();
      triggerLaunch();
      return;
    }

    if (scene.getSnapshot().phase !== 'aiming' || ui.isAnyModalOpen()) return;

    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      velocityMs = Math.round(Phaser.Math.Clamp(velocityMs + 0.1, 0.2, 5.0) * 10) / 10;
      scene.setLaunchParams(velocityMs, angleDeg);
      ui.syncControls(velocityMs, angleDeg, 'aiming');
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      velocityMs = Math.round(Phaser.Math.Clamp(velocityMs - 0.1, 0.2, 5.0) * 10) / 10;
      scene.setLaunchParams(velocityMs, angleDeg);
      ui.syncControls(velocityMs, angleDeg, 'aiming');
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      angleDeg = Math.round(Phaser.Math.Clamp(angleDeg + 2, -45, 45));
      scene.setLaunchParams(velocityMs, angleDeg);
      ui.syncControls(velocityMs, angleDeg, 'aiming');
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      angleDeg = Math.round(Phaser.Math.Clamp(angleDeg - 2, -45, 45));
      scene.setLaunchParams(velocityMs, angleDeg);
      ui.syncControls(velocityMs, angleDeg, 'aiming');
    }
  });

  // Boot Phaser 4 with responsive Scale.RESIZE and trilinear mipmapping
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050508',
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

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const handle: GameHandle = {
    get state() {
      const snap = scene.getSnapshot();
      return {
        screen,
        score: save.scienceData,
        lives: 3,
        missionId: getCurrentMission().id,
        phase: snap.phase,
        velocityMs,
        angleDeg,
        predictedImpactMs: snap.predictedImpactMs,
        predictedOutcome: snap.predictedOutcome,
        tutorialStep,
        player: snap.player,
      };
    },
    sim(seconds: number) {
      scene.advanceSimulation(seconds);
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    launch() {
      triggerLaunch();
    },
    retry() {
      resetCurrentMission();
    },
    setVelocity(v: number) {
      velocityMs = Math.round(Phaser.Math.Clamp(v, 0.2, 5.0) * 10) / 10;
      scene.setLaunchParams(velocityMs, angleDeg);
      ui.syncControls(velocityMs, angleDeg, scene.getSnapshot().phase);
    },
    setAngle(deg: number) {
      angleDeg = Math.round(Phaser.Math.Clamp(deg, -45, 45));
      scene.setLaunchParams(velocityMs, angleDeg);
      ui.syncControls(velocityMs, angleDeg, scene.getSnapshot().phase);
    },
    loadMission(id: number) {
      loadMissionById(id, false);
    },
    dismissDialogue() {
      ui.hideDialogue();
    },
  };

  window.game = handle;
}

void bootstrap();
