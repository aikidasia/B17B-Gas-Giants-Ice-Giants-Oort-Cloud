import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio';
import { CONCEPT_WIZARDS, MISSION_STAGES } from './missions';
import { SounderRenderer } from './renderer';
import type {
  GameStateSnapshot,
  LayerMeasurement,
  SavedProfile,
  ScreenState,
  WizardStep,
} from './types';
import { SounderUI } from './ui';

const SAVE_KEY = 'radio_sky_sounder_profile_v1';

class RadioSkySounderGame {
  private renderer: SounderRenderer;
  private ui: SounderUI;
  private audio: SoundEngine;

  private screen: ScreenState = 'title';
  private stageIndex = 0;
  private layerIndex = 0;
  private score = 0;
  private probeProgress = 0;
  private time = 0;
  private paused = false;
  private slowMo = false;
  private flashTimer = 0;

  private filterValue = 50;
  private specValue = 50;
  private lockHoldTime = 0;

  private measurements: LayerMeasurement[] = [];
  private seenConcepts = new Set<string>();
  private activeWizard: WizardStep[] | null = null;
  private activeWizardIndex = 0;
  private guideOpen = false;

  private keysHeld = new Set<string>();
  private savedProfile: SavedProfile = {
    bestScore: 0,
    bestAccuracy: 0,
    campaignsCompleted: 0,
  };
  private lastRafTime = 0;
  private rafId = 0;
  private stopAutoSave: (() => void) | null = null;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new SounderRenderer(canvas);
    this.audio = new SoundEngine();

    this.ui = new SounderUI({
      onStart: () => this.startCampaign(0),
      onFilterChange: (v) => {
        this.filterValue = this.clamp(v, 0, 100);
        this.audio.playFilterSweep(this.filterValue / 100);
      },
      onSpecChange: (v) => {
        this.specValue = this.clamp(v, 0, 100);
        this.audio.playFilterSweep(this.specValue / 100);
      },
      onLockClick: () => this.tryLockLayer(true),
      onWizardNext: () => this.advanceWizard(),
      onNextStage: () => this.proceedAfterStageClear(),
      onTogglePace: () => {
        this.audio.playUiClick();
        this.slowMo = !this.slowMo;
      },
      onToggleMute: () => {
        void this.audio.initAndUnlock();
        this.audio.toggleMute();
      },
      onOpenGuide: () => {
        this.audio.playUiClick();
        this.guideOpen = true;
        this.ui.setGuideVisible(true);
      },
      onCloseGuide: () => {
        this.audio.playUiClick();
        this.guideOpen = false;
        this.ui.setGuideVisible(false);
      },
      onReplaySaturn: () => this.startCampaign(0),
      onReplayPluto: () => this.startCampaign(2),
      onPlayAgain: () => this.startCampaign(0),
    });

    this.bindInputs();
    this.registerWindowHandle();
    void this.hydrateSave();

    this.stopAutoSave = registerAutoSave(() => this.savedProfile, {
      intervalMs: 30000,
      key: SAVE_KEY,
    });

    window.addEventListener('resize', () => this.renderer.resize());

    // Wait for offline fonts if available, then start render loop immediately
    this.lastRafTime = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private async hydrateSave(): Promise<void> {
    this.savedProfile = await loadState<SavedProfile>(SAVE_KEY, {
      bestScore: 0,
      bestAccuracy: 0,
      campaignsCompleted: 0,
    });
  }

  private bindInputs(): void {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.keysHeld.add(e.code);

      if (e.code === 'KeyM') {
        void this.audio.initAndUnlock();
        this.audio.toggleMute();
        return;
      }

      if (e.code === 'Space' || e.code === 'Enter') {
        if (this.screen === 'title') {
          this.startCampaign(0);
        } else if (this.guideOpen) {
          this.guideOpen = false;
          this.ui.setGuideVisible(false);
        } else if (this.activeWizard) {
          this.advanceWizard();
        } else if (this.screen === 'stage_clear') {
          this.proceedAfterStageClear();
        } else if (this.screen === 'playing') {
          this.tryLockLayer(true);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysHeld.delete(e.code);
    });
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.renderFrame();
        if (window.game) {
          window.game.state = this.buildSnapshot();
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startMission: (stageIdx = 0) => {
        this.startCampaign(stageIdx);
        if (window.game) window.game.state = this.buildSnapshot();
      },
      dismissWizard: () => {
        this.activeWizard = null;
        this.ui.setWizard(null);
        if (window.game) window.game.state = this.buildSnapshot();
      },
      lockCurrentLayer: () => {
        const layer = this.currentLayer();
        this.filterValue = layer.targetFilter;
        this.specValue = layer.targetSpec;
        this.tryLockLayer(true);
        if (window.game) window.game.state = this.buildSnapshot();
      },
    };
  }

  private startCampaign(startStageIndex: number): void {
    void this.audio.initAndUnlock();
    this.audio.playUiClick();

    this.ui.setTitleVisible(false);
    this.ui.setCertificate(false, this.measurements, this.score);
    this.ui.setStageClear(null, [], false);
    this.guideOpen = false;
    this.ui.setGuideVisible(false);

    if (startStageIndex === 0) {
      this.score = 0;
      this.measurements = [];
    }

    this.enterStage(startStageIndex);
  }

  private enterStage(index: number): void {
    this.stageIndex = Math.max(0, Math.min(MISSION_STAGES.length - 1, index));
    this.layerIndex = 0;
    this.probeProgress = 0;
    this.lockHoldTime = 0;
    this.screen = 'playing';

    const stage = this.currentStage();
    this.resetSlidersForLayer(stage.layers[0]);

    // Trigger stage intro concept wizard (if not yet shown, or always for tutorial on Stage 0)
    if (stage.introConceptKey && !this.seenConcepts.has(stage.introConceptKey)) {
      this.triggerConceptWizard(stage.introConceptKey);
    } else if (stage.layers[0].conceptKey && !this.seenConcepts.has(stage.layers[0].conceptKey)) {
      this.triggerConceptWizard(stage.layers[0].conceptKey);
    }
  }

  private resetSlidersForLayer(layer: { targetFilter: number; targetSpec: number }): void {
    // Offset initial sliders noticeably from target so player actively tunes each layer
    this.filterValue = layer.targetFilter > 50 ? 18 : 82;
    this.specValue = layer.targetSpec > 50 ? 22 : 78;
    this.lockHoldTime = 0;
  }

  private triggerConceptWizard(key: string): void {
    const steps = CONCEPT_WIZARDS[key];
    if (!steps || steps.length === 0) return;
    this.seenConcepts.add(key);
    this.activeWizard = steps;
    this.activeWizardIndex = 0;
    this.ui.setWizard(steps[0], 0, steps.length);
  }

  private advanceWizard(): void {
    this.audio.playUiClick();
    if (!this.activeWizard) return;
    this.activeWizardIndex++;
    if (this.activeWizardIndex < this.activeWizard.length) {
      this.ui.setWizard(this.activeWizard[this.activeWizardIndex], this.activeWizardIndex, this.activeWizard.length);
    } else {
      this.activeWizard = null;
      this.ui.setWizard(null);

      // If we just closed the opening intro_tutorial, trigger the first layer's tool wizard (baseline_filter)
      const layer = this.currentLayer();
      if (layer.conceptKey && !this.seenConcepts.has(layer.conceptKey)) {
        this.triggerConceptWizard(layer.conceptKey);
      }
    }
  }

  private currentStage() {
    return MISSION_STAGES[this.stageIndex];
  }

  private currentLayer() {
    const stage = this.currentStage();
    return stage.layers[Math.min(this.layerIndex, stage.layers.length - 1)];
  }

  private computeMatches(): { filterMatch: number; specMatch: number; noiseLevel: number; ready: boolean } {
    const layer = this.currentLayer();
    const filterDist = Math.abs(this.filterValue - layer.targetFilter);
    const specDist = Math.abs(this.specValue - layer.targetSpec);

    const filterMatch = this.clamp(1 - filterDist / 45, 0, 1);
    const specMatch = this.clamp(1 - specDist / 42, 0, 1);
    const noiseLevel = this.clamp(filterDist / 38, 0, 1);
    const ready = filterDist <= 7.5 && specDist <= 7.5;
    return { filterMatch, specMatch, noiseLevel, ready };
  }

  private tryLockLayer(manualTrigger: boolean): void {
    if (this.screen !== 'playing' || this.activeWizard || this.guideOpen) return;
    const { filterMatch, specMatch, ready } = this.computeMatches();

    // Allow manual lock when reasonably close (>= 78% on both) or exact lock
    if (!ready && !(manualTrigger && filterMatch >= 0.78 && specMatch >= 0.78)) {
      return;
    }

    const stage = this.currentStage();
    const layer = this.currentLayer();
    const accuracyPct = Math.round(((filterMatch + specMatch) / 2) * 100);
    const planet = stage.planet;
    const rawMeasuredTemp = planet.minTempK + (this.specValue / 100) * (planet.maxTempK - planet.minTempK);
    // Blend gently toward trueTempK when locked closely so scientific profile stays realistic
    const measuredTempK = rawMeasuredTemp * 0.3 + layer.temperatureK * 0.7;

    // Replace existing measurement for same layer if replaying
    this.measurements = this.measurements.filter((m) => m.layerId !== layer.id);
    this.measurements.push({
      stageId: stage.id,
      planetId: planet.id,
      layerId: layer.id,
      layerName: layer.name,
      altitudeKm: layer.altitudeKm,
      measuredTempK,
      trueTempK: layer.temperatureK,
      pressureLabel: layer.pressureLabel,
      pressureMbar: layer.pressureMbar,
      accuracyPct,
      phenomenon: layer.phenomenon,
      ringParticleCm: layer.ringParticleCm,
      ringDensityLabel: layer.ringDensityLabel,
    });

    this.score += Math.round(250 + accuracyPct * 5);
    this.flashTimer = 1.0;
    this.lockHoldTime = 0;
    this.audio.playLayerLock();

    if (this.layerIndex + 1 < stage.layers.length) {
      this.layerIndex++;
      const nextLayer = this.currentLayer();
      this.resetSlidersForLayer(nextLayer);
      if (nextLayer.phenomenon === 'thermal_spike') {
        this.audio.playThermalShimmer();
      }
      if (nextLayer.conceptKey && !this.seenConcepts.has(nextLayer.conceptKey)) {
        this.triggerConceptWizard(nextLayer.conceptKey);
      }
    } else {
      // Stage complete!
      this.screen = 'stage_clear';
      const stageMeas = this.measurements.filter((m) => m.stageId === stage.id);
      const isFinal = this.stageIndex + 1 >= MISSION_STAGES.length;
      this.ui.setStageClear(stage, stageMeas, isFinal);
    }
  }

  private proceedAfterStageClear(): void {
    this.audio.playUiClick();
    this.ui.setStageClear(null, [], false);
    if (this.stageIndex + 1 < MISSION_STAGES.length) {
      this.enterStage(this.stageIndex + 1);
    } else {
      this.showCertificate();
    }
  }

  private showCertificate(): void {
    this.screen = 'certificate';
    this.audio.playCertificateFanfare();
    this.ui.setCertificate(true, this.measurements, this.score);

    const avgAcc =
      this.measurements.length > 0
        ? Math.round(this.measurements.reduce((s, m) => s + m.accuracyPct, 0) / this.measurements.length)
        : 95;
    this.savedProfile = {
      bestScore: Math.max(this.savedProfile.bestScore, this.score),
      bestAccuracy: Math.max(this.savedProfile.bestAccuracy, avgAcc),
      campaignsCompleted: this.savedProfile.campaignsCompleted + 1,
    };
    void saveState(SAVE_KEY, this.savedProfile);
  }

  private pollKeyboardAndGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.activeWizard || this.guideOpen) return;

    const rate = this.slowMo ? 34 : 56;
    let dFilter = 0;
    let dSpec = 0;

    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) dFilter += 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) dFilter -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) dSpec += 1;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) dSpec -= 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads?.() ?? [];
    for (const pad of pads) {
      if (!pad) continue;
      const axX = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0] : 0;
      const axY = Math.abs(pad.axes[1] ?? 0) > 0.18 ? -pad.axes[1] : 0;
      dSpec += axX;
      dFilter += axY;
      if (pad.buttons[0]?.pressed) {
        this.tryLockLayer(true);
      }
    }

    if (dFilter !== 0) {
      this.filterValue = this.clamp(this.filterValue + dFilter * rate * dt, 0, 100);
    }
    if (dSpec !== 0) {
      this.specValue = this.clamp(this.specValue + dSpec * rate * dt, 0, 100);
    }
  }

  private step(dt: number): void {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    const timeScale = this.slowMo ? 0.55 : 1.0;
    this.time += clampedDt * timeScale;

    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - clampedDt * 2.4);
    }

    if (this.paused) return;

    this.pollKeyboardAndGamepad(clampedDt);

    const activePlaying = this.screen === 'playing' && !this.activeWizard && !this.guideOpen;
    const { filterMatch, specMatch, noiseLevel, ready } = this.computeMatches();
    const layer = this.currentLayer();

    if (activePlaying) {
      // Smoothly move probe progress toward current layer's band
      const stage = this.currentStage();
      const targetProgress = (this.layerIndex + 0.5) / stage.layers.length;
      this.probeProgress += (targetProgress - this.probeProgress) * Math.min(1, clampedDt * 2.5);

      // Auto-lock when player holds aligned signal steadily for 1.15s
      if (ready) {
        this.lockHoldTime = Math.min(1.15, this.lockHoldTime + clampedDt);
        if (this.lockHoldTime >= 1.15) {
          this.tryLockLayer(false);
        }
      } else {
        this.lockHoldTime = Math.max(0, this.lockHoldTime - clampedDt * 1.6);
      }
    }

    this.audio.updateTelemetryAudio({
      active: activePlaying,
      noiseLevel,
      scatterLevel: layer.scatterIntensity,
      thermalLevel: layer.thermalIntensity,
      lockQuality: (filterMatch + specMatch) / 2,
      bendStrength: layer.bendStrength,
    });
  }

  private renderFrame(): void {
    const stage = this.currentStage();
    const layer = this.currentLayer();
    const { filterMatch, specMatch, noiseLevel, ready } = this.computeMatches();
    const lockProgress = this.clamp(this.lockHoldTime / 1.15, 0, 1);
    const insets = this.ui.getSafeInsets();

    this.renderer.render({
      time: this.time,
      stage,
      layer,
      layerIndex: this.layerIndex,
      probeProgress: this.probeProgress,
      filterValue: this.filterValue,
      specValue: this.specValue,
      noiseLevel,
      specMatch,
      lockProgress,
      signalLockReady: ready,
      measurements: this.measurements,
      flashTimer: this.flashTimer,
      topInset: insets.top,
      bottomInset: insets.bottom,
    });

    const stageLockedCount = this.measurements.filter((m) => m.stageId === stage.id).length;
    this.ui.updateHud({
      stage,
      totalStages: MISSION_STAGES.length,
      score: this.score,
      layersLocked: stageLockedCount,
      layer,
      filterValue: this.filterValue,
      specValue: this.specValue,
      filterMatch,
      specMatch,
      signalLockReady: ready,
      lockProgress,
      slowMo: this.slowMo,
      muted: this.audio.isMuted(),
    });
  }

  private buildSnapshot(): GameStateSnapshot {
    const stage = this.currentStage();
    const layer = this.currentLayer();
    const { filterMatch, specMatch, ready } = this.computeMatches();
    const pos = this.renderer.getProbePosition();
    const stageLockedCount = this.measurements.filter((m) => m.stageId === stage.id).length;

    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      stageIndex: this.stageIndex,
      stageName: stage.shortName,
      layerIndex: this.layerIndex,
      layersLockedInStage: stageLockedCount,
      totalLayersInStage: stage.layers.length,
      probeProgress: this.probeProgress,
      filterValue: this.filterValue,
      specValue: this.specValue,
      filterMatch,
      specMatch,
      signalLockReady: ready,
      wizardOpen: this.activeWizard !== null,
      player: {
        x: Math.round(pos.x),
        y: Math.round(pos.y),
        altitudeKm: layer.altitudeKm,
        temperatureK: layer.temperatureK,
      },
    };
  }

  private loop(ts: number): void {
    const dt = (ts - this.lastRafTime) / 1000;
    this.lastRafTime = ts;

    this.step(dt);
    this.renderFrame();

    if (window.game) {
      window.game.state = this.buildSnapshot();
    }

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private clamp(v: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, v));
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.stopAutoSave?.();
    this.audio.dispose();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  void document.fonts?.ready;
  new RadioSkySounderGame();
});
