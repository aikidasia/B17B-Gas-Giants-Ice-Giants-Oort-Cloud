import EventEmitter from 'eventemitter3';
import { MISSIONS, TUTORIAL_STEPS } from './content';
import type {
  ExplanationContent,
  ScreenState,
  SimParams,
  SimStateSnapshot,
  StormState,
  TutorialCheckContext,
  ViewMode
} from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function bandScore(val: number, low: number, high: number, falloff: number): number {
  if (val >= low && val <= high) return 100;
  const dist = val < low ? low - val : val - high;
  return clamp(100 - (dist / falloff) * 100, 12, 100);
}

export class JovianSimulation extends EventEmitter {
  public screen: ScreenState = 'title';
  public view: ViewMode = 'equatorial';
  public paused = false;
  public score = 0;

  public params: SimParams = {
    coriolis: 55,
    heatUpwelling: 55,
    cloudAltitude: 52
  };

  public stormState: StormState = 'stable';
  public stability = 82;
  public jetStability = 86;
  public grsStability = 84;
  public polarStability = 80;

  public twinOffset = 0; // 0..1
  public grsScale = 1.0; // 0.36..1.12
  public grsSpinRate = 1.0;
  public polarDrift = 0.08; // 0..1

  public pressureReboundFlash = 0;
  public reignitionFlash = 0;
  public surgeFlash = 0;

  public otherViewAlert = false;
  public otherViewAlertReason = '';
  public statusMessage = 'Jet streams steady — Great Red Spot spinning cleanly.';
  public statusLevel: 'ok' | 'surge' | 'dormant' = 'ok';

  public tutorialActive = false;
  public tutorialStep = 0;
  public tutorialCtx: TutorialCheckContext = {
    params: this.params,
    view: this.view,
    coriolisMoved: false,
    heatMoved: false,
    altitudeMoved: false,
    polarVisited: false
  };

  public missionIndex = 0;
  public missionHoldTime = 0;
  public missionElapsed = 0;
  public allMissionsComplete = false;
  private missionVisitedPolar = false;
  private scriptedEventFired = false;

  public elapsed = 0;
  public mergesCompleted = 0;
  public reignitionsCompleted = 0;

  // Tracking rapid altitude shifts for Pressure Rebound
  private altitudeHistory: Array<{ t: number; v: number }> = [];
  private reboundCooldown = 0;
  private overheatTimer = 0;
  private overcompressTimer = 0;
  private starveTimer = 0;
  private randomEventTimer = 11;
  private polarDisturbance = 0;

  // Track which auto-explanations have already been shown
  private shownExplanations = new Set<ExplanationContent['id']>();

  public startGame(skipTutorial = false): void {
    this.screen = 'playing';
    this.view = 'equatorial';
    this.paused = false;
    this.score = 0;
    this.missionIndex = 0;
    this.missionHoldTime = 0;
    this.missionElapsed = 0;
    this.missionVisitedPolar = false;
    this.scriptedEventFired = false;
    this.allMissionsComplete = false;
    this.stormState = 'stable';
    this.twinOffset = 0;
    this.grsScale = 1.0;
    this.polarDrift = 0.08;
    this.polarDisturbance = 0;
    this.overheatTimer = 0;
    this.overcompressTimer = 0;
    this.starveTimer = 0;
    this.reboundCooldown = 0;
    this.altitudeHistory = [];

    if (skipTutorial) {
      this.tutorialActive = false;
      this.params = { coriolis: 55, heatUpwelling: 55, cloudAltitude: 52 };
    } else {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      // Start slightly off-balance so the player sees sliders make a real visual difference
      this.params = { coriolis: 30, heatUpwelling: 34, cloudAltitude: 28 };
      this.tutorialCtx = {
        params: this.params,
        view: this.view,
        coriolisMoved: false,
        heatMoved: false,
        altitudeMoved: false,
        polarVisited: false
      };
    }

    this.emit('state-changed', this.getSnapshot());
  }

  public replayTutorial(): void {
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.view = 'equatorial';
    this.params = { coriolis: 30, heatUpwelling: 34, cloudAltitude: 28 };
    this.tutorialCtx = {
      params: this.params,
      view: this.view,
      coriolisMoved: false,
      heatMoved: false,
      altitudeMoved: false,
      polarVisited: false
    };
    this.emit('state-changed', this.getSnapshot());
  }

  public skipTutorial(): void {
    this.tutorialActive = false;
    this.params = { coriolis: 55, heatUpwelling: 55, cloudAltitude: 52 };
    this.missionHoldTime = 0;
    this.missionElapsed = 0;
    this.emit('state-changed', this.getSnapshot());
  }

  public advanceTutorial(): void {
    if (!this.tutorialActive) return;
    if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
      this.tutorialStep += 1;
      this.emit('state-changed', this.getSnapshot());
    } else {
      this.tutorialActive = false;
      this.view = 'equatorial';
      this.missionHoldTime = 0;
      this.missionElapsed = 0;
      this.emit('state-changed', this.getSnapshot());
    }
  }

  public setView(nextView: ViewMode): void {
    if (this.view === nextView) return;
    this.view = nextView;
    this.tutorialCtx.view = nextView;
    if (nextView === 'polar') {
      this.tutorialCtx.polarVisited = true;
      this.missionVisitedPolar = true;
      this.polarDisturbance = Math.max(0, this.polarDisturbance - 0.15);
      this.maybeTriggerExplanation('polar_octagon');
    }
    this.updateOtherViewAlert();
    this.emit('view-changed', nextView);
    this.emit('state-changed', this.getSnapshot());
  }

  public setParams(partial: Partial<SimParams>): void {
    const prevAlt = this.params.cloudAltitude;

    if (typeof partial.coriolis === 'number') {
      this.params.coriolis = clamp(Math.round(partial.coriolis), 0, 100);
      this.tutorialCtx.coriolisMoved = true;
    }
    if (typeof partial.heatUpwelling === 'number') {
      this.params.heatUpwelling = clamp(Math.round(partial.heatUpwelling), 0, 100);
      this.tutorialCtx.heatMoved = true;
    }
    if (typeof partial.cloudAltitude === 'number') {
      this.params.cloudAltitude = clamp(Math.round(partial.cloudAltitude), 0, 100);
      this.tutorialCtx.altitudeMoved = true;
    }

    this.tutorialCtx.params = this.params;

    // Detect rapid Ammonia-Cloud Altitude shift for Pressure Rebound
    if (typeof partial.cloudAltitude === 'number' && this.params.cloudAltitude !== prevAlt) {
      this.altitudeHistory.push({ t: this.elapsed, v: this.params.cloudAltitude });
      this.altitudeHistory = this.altitudeHistory.filter((p) => this.elapsed - p.t <= 0.65);
      if (this.reboundCooldown <= 0 && this.altitudeHistory.length >= 2) {
        let minV = 100;
        let maxV = 0;
        for (const p of this.altitudeHistory) {
          if (p.v < minV) minV = p.v;
          if (p.v > maxV) maxV = p.v;
        }
        if (maxV - minV >= 22) {
          this.firePressureRebound();
        }
      }
    }

    this.emit('state-changed', this.getSnapshot());
  }

  private firePressureRebound(): void {
    this.reboundCooldown = 1.1;
    this.pressureReboundFlash = 1.0;
    this.altitudeHistory = [];
    this.emit('sfx', 'pressure-rebound');

    if (this.stormState === 'split') {
      // Squeeze split twin vortexes back together!
      this.stormState = 'stable';
      this.twinOffset = 0;
      this.mergesCompleted += 1;
      this.score += 150;
      this.emit('sfx', 'merge-success');
      this.emit('toast', 'Pressure Rebound merged the twin vortexes!');
    } else if (this.stormState === 'stable' && this.params.cloudAltitude >= 82 && !this.tutorialActive) {
      // Over-compressing a healthy storm triggers Vortex Collapse!
      this.triggerVortexCollapse();
    }
  }

  public triggerThermalSurge(): void {
    if (this.stormState === 'split') return;
    this.stormState = 'split';
    this.surgeFlash = 1.0;
    this.twinOffset = Math.max(this.twinOffset, 0.35);
    this.emit('sfx', 'thermal-surge');
    this.maybeTriggerExplanation('thermal_surge');
    this.updateOtherViewAlert();
    this.emit('state-changed', this.getSnapshot());
  }

  public triggerVortexCollapse(): void {
    if (this.stormState === 'dormant') return;
    this.stormState = 'dormant';
    this.twinOffset = 0;
    this.emit('sfx', 'vortex-collapse');
    this.maybeTriggerExplanation('vortex_collapse');
    this.updateOtherViewAlert();
    this.emit('state-changed', this.getSnapshot());
  }

  public triggerReignition(): void {
    this.reignitionFlash = 1.0;
    this.emit('sfx', 'reignite');

    if (this.stormState === 'dormant') {
      this.stormState = 'stable';
      this.starveTimer = 0;
      this.overcompressTimer = 0;
      this.reignitionsCompleted += 1;
      this.score += 150;
      // Nudge heat upwelling slightly into a healthy baseline if completely starved
      if (this.params.heatUpwelling < 35) {
        this.params.heatUpwelling = 52;
      }
      if (this.params.cloudAltitude > 80) {
        this.params.cloudAltitude = 54;
      }
      this.emit('toast', 'Thermal Re-ignition restarted the Great Red Spot!');
    } else if (this.stormState === 'stable' && this.params.heatUpwelling > 85 && !this.tutorialActive) {
      // Overheating a healthy storm with extra pulse can cause a thermal surge
      this.triggerThermalSurge();
    }

    this.updateOtherViewAlert();
    this.emit('state-changed', this.getSnapshot());
  }

  public advanceMission(): void {
    if (this.missionIndex < MISSIONS.length - 1) {
      this.missionIndex += 1;
      this.missionHoldTime = 0;
      this.missionElapsed = 0;
      this.missionVisitedPolar = this.view === 'polar';
      this.scriptedEventFired = false;
      this.paused = false;
    } else {
      this.allMissionsComplete = true;
      this.paused = false;
    }
    this.emit('state-changed', this.getSnapshot());
  }

  private maybeTriggerExplanation(id: ExplanationContent['id']): void {
    if (this.shownExplanations.has(id)) return;
    if (this.screen !== 'playing') return;
    this.shownExplanations.add(id);
    this.paused = true;
    this.emit('show-explanation', id);
  }

  public step(dt: number): void {
    const safeDt = clamp(dt, 0, 0.1);
    this.elapsed += safeDt;

    // Decay visual effect flashes even when paused/title
    this.pressureReboundFlash = Math.max(0, this.pressureReboundFlash - safeDt * 1.4);
    this.reignitionFlash = Math.max(0, this.reignitionFlash - safeDt * 1.2);
    this.surgeFlash = Math.max(0, this.surgeFlash - safeDt * 0.9);
    this.reboundCooldown = Math.max(0, this.reboundCooldown - safeDt);

    if (this.screen !== 'playing' || this.paused) {
      // Keep ambient visual targets smooth on title screen
      this.twinOffset += (0 - this.twinOffset) * Math.min(1, safeDt * 3);
      this.grsScale += (1.0 - this.grsScale) * Math.min(1, safeDt * 3);
      this.grsSpinRate = 1.0;
      return;
    }

    // 1. Update storm state kinematics
    const targetTwin = this.stormState === 'split' ? 1.0 : 0.0;
    this.twinOffset += (targetTwin - this.twinOffset) * Math.min(1, safeDt * 3.2);

    const targetScale =
      this.stormState === 'dormant'
        ? 0.38
        : this.stormState === 'split'
          ? 0.72
          : 0.9 + (this.params.heatUpwelling / 100) * 0.2;
    this.grsScale += (targetScale - this.grsScale) * Math.min(1, safeDt * 2.8);

    const targetSpin =
      this.stormState === 'dormant'
        ? 0.08
        : 0.55 + (this.params.coriolis / 100) * 0.85 + (this.params.heatUpwelling / 100) * 0.35;
    this.grsSpinRate += (targetSpin - this.grsSpinRate) * Math.min(1, safeDt * 3.0);

    // 2. Polar Octagon drift physics
    const coriolisIdeal = bandScore(this.params.coriolis, 42, 68, 42);
    const heatIdeal = bandScore(this.params.heatUpwelling, 42, 68, 42);
    const altIdeal = bandScore(this.params.cloudAltitude, 38, 66, 42);

    const targetPolarDrift = clamp(
      (100 - coriolisIdeal) / 100 * 0.85 + this.polarDisturbance * 0.55,
      0,
      1
    );
    this.polarDrift += (targetPolarDrift - this.polarDrift) * Math.min(1, safeDt * 2.5);

    if (this.view === 'polar' && coriolisIdeal >= 80) {
      this.polarDisturbance = Math.max(0, this.polarDisturbance - safeDt * 0.25);
    }

    // 3. Risk timers (only active outside tutorial)
    if (!this.tutorialActive) {
      // Excessive heat -> Thermal Surge
      if (this.params.heatUpwelling >= 86 && this.stormState === 'stable') {
        this.overheatTimer += safeDt;
        if (this.overheatTimer >= 3.2) {
          this.overheatTimer = 0;
          this.triggerThermalSurge();
        }
      } else {
        this.overheatTimer = Math.max(0, this.overheatTimer - safeDt * 1.5);
      }

      // Over-compression or heat starvation -> Vortex Collapse
      if (this.params.cloudAltitude >= 88 && this.stormState === 'stable') {
        this.overcompressTimer += safeDt;
        if (this.overcompressTimer >= 3.5) {
          this.overcompressTimer = 0;
          this.triggerVortexCollapse();
        }
      } else {
        this.overcompressTimer = Math.max(0, this.overcompressTimer - safeDt * 1.5);
      }

      if (this.params.heatUpwelling <= 14 && this.stormState === 'stable') {
        this.starveTimer += safeDt;
        if (this.starveTimer >= 3.8) {
          this.starveTimer = 0;
          this.triggerVortexCollapse();
        }
      } else {
        this.starveTimer = Math.max(0, this.starveTimer - safeDt * 1.5);
      }

      // Mission scripted & random weather events
      const mission = MISSIONS[this.missionIndex];
      this.missionElapsed += safeDt;

      if (!this.allMissionsComplete && !this.scriptedEventFired) {
        if (mission.scriptedSurgeAt && this.missionElapsed >= mission.scriptedSurgeAt) {
          this.scriptedEventFired = true;
          this.triggerThermalSurge();
        } else if (mission.scriptedCollapseAt && this.missionElapsed >= mission.scriptedCollapseAt) {
          this.scriptedEventFired = true;
          this.triggerVortexCollapse();
        }
      }

      if (mission.enableRandomEvents || this.allMissionsComplete) {
        this.randomEventTimer -= safeDt;
        if (this.randomEventTimer <= 0) {
          this.randomEventTimer = 14 + (this.elapsed % 7);
          if (this.stormState === 'stable') {
            if (Math.floor(this.elapsed) % 3 === 0) {
              this.polarDisturbance = Math.min(0.85, this.polarDisturbance + 0.55);
            } else {
              this.triggerThermalSurge();
            }
          }
        }
      }
    }

    // 4. Stability scoring
    const targetJet = coriolisIdeal * 0.7 + altIdeal * 0.3;
    const grsPenalty =
      this.stormState === 'split' ? 42 : this.stormState === 'dormant' ? 54 : 0;
    const targetGrs = clamp(heatIdeal * 0.55 + altIdeal * 0.45 - grsPenalty, 8, 100);
    const targetPolar = clamp(
      coriolisIdeal * 0.65 + heatIdeal * 0.35 - this.polarDisturbance * 38,
      10,
      100
    );

    this.jetStability += (targetJet - this.jetStability) * Math.min(1, safeDt * 4);
    this.grsStability += (targetGrs - this.grsStability) * Math.min(1, safeDt * 4);
    this.polarStability += (targetPolar - this.polarStability) * Math.min(1, safeDt * 4);
    this.stability = Math.round(
      this.jetStability * 0.35 + this.grsStability * 0.35 + this.polarStability * 0.3
    );

    // 5. Status messages & Other-view alerts
    this.updateStatusAndAlerts();

    // 6. Mission progress & telemetry score
    if (!this.tutorialActive) {
      if (this.stability >= 70) {
        this.score += safeDt * 8;
      }
      if (!this.allMissionsComplete) {
        const mission = MISSIONS[this.missionIndex];
        const polarOk = !mission.requirePolarVisit || this.missionVisitedPolar;
        const stormOk = this.stormState === 'stable';
        if (this.stability >= mission.targetStability && polarOk && stormOk) {
          this.missionHoldTime += safeDt;
          if (this.missionHoldTime >= mission.holdDuration) {
            this.score += 300;
            this.paused = true;
            this.emit('sfx', 'mission-complete');
            this.emit('mission-complete', mission);
          }
        } else {
          this.missionHoldTime = Math.max(0, this.missionHoldTime - safeDt * 0.45);
        }
      }
    }
  }

  private updateStatusAndAlerts(): void {
    if (this.stormState === 'split') {
      this.statusLevel = 'surge';
      this.statusMessage =
        'Thermal Surge! Great Red Spot split — rapidly shift Ammonia Altitude for Pressure Rebound!';
    } else if (this.stormState === 'dormant') {
      this.statusLevel = 'dormant';
      this.statusMessage =
        'Vortex Collapse! Storm shrank into a dormant eye — press ⚡ Thermal Re-ignition!';
    } else if (this.params.coriolis < 38) {
      this.statusLevel = 'dormant';
      this.statusMessage = 'Coriolis Spin too low — bands blurring and polar octagon drifting apart.';
    } else if (this.params.coriolis > 74) {
      this.statusLevel = 'surge';
      this.statusMessage = 'High Coriolis shear — jet streams turbulent; lower Coriolis Spin slightly.';
    } else if (this.params.heatUpwelling > 82) {
      this.statusLevel = 'surge';
      this.statusMessage = 'Internal Heat very high — Thermal Surge risk! Reduce Heat Upwelling.';
    } else if (this.params.cloudAltitude > 84) {
      this.statusLevel = 'dormant';
      this.statusMessage = 'Cloud deck over-compressed — Vortex Collapse risk! Lower Ammonia Altitude.';
    } else if (this.polarDisturbance > 0.3) {
      this.statusLevel = 'dormant';
      this.statusMessage = 'Polar Octagon wobble detected — switch to Polar View to inspect & stabilize!';
    } else {
      this.statusLevel = 'ok';
      this.statusMessage = 'Jet streams counter-flowing smoothly — Great Red Spot & Polar Octagon balanced.';
    }

    this.updateOtherViewAlert();
  }

  private updateOtherViewAlert(): void {
    if (this.view === 'polar' && this.stormState !== 'stable') {
      this.otherViewAlert = true;
      this.otherViewAlertReason =
        this.stormState === 'split' ? 'Thermal Surge in Equatorial View!' : 'Vortex Collapse in Equatorial View!';
    } else if (this.view === 'equatorial' && (this.polarStability < 62 || this.polarDisturbance > 0.3)) {
      this.otherViewAlert = true;
      this.otherViewAlertReason = 'Polar Octagon drifting!';
    } else {
      this.otherViewAlert = false;
      this.otherViewAlertReason = '';
    }
  }

  public getSnapshot(): SimStateSnapshot {
    const mission = MISSIONS[this.missionIndex];
    return {
      screen: this.screen,
      view: this.view,
      paused: this.paused,
      score: Math.floor(this.score),
      missionIndex: this.missionIndex,
      missionProgress: this.allMissionsComplete
        ? 1
        : clamp(this.missionHoldTime / mission.holdDuration, 0, 1),
      allMissionsComplete: this.allMissionsComplete,
      params: { ...this.params },
      stormState: this.stormState,
      stability: this.stability,
      jetStability: Math.round(this.jetStability),
      grsStability: Math.round(this.grsStability),
      polarStability: Math.round(this.polarStability),
      twinOffset: this.twinOffset,
      grsScale: this.grsScale,
      grsSpinRate: this.grsSpinRate,
      polarDrift: this.polarDrift,
      pressureReboundFlash: this.pressureReboundFlash,
      reignitionFlash: this.reignitionFlash,
      surgeFlash: this.surgeFlash,
      otherViewAlert: this.otherViewAlert,
      otherViewAlertReason: this.otherViewAlertReason,
      statusMessage: this.statusMessage,
      statusLevel: this.statusLevel,
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      elapsed: this.elapsed,
      mergesCompleted: this.mergesCompleted,
      reignitionsCompleted: this.reignitionsCompleted
    };
  }
}
