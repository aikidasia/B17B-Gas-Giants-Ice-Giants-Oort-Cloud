import EventEmitter from 'eventemitter3';
import {
  ActiveHazard,
  ConceptId,
  HazardType,
  SimulationState,
  ViewMode,
} from '../types';
import {
  createInitialVolcanoes,
  MISSION_PHASES,
  TUTORIAL_STEPS,
} from '../data/education';

export interface SimEvents {
  stateChanged: (state: SimulationState) => void;
  hazardStarted: (hazard: ActiveHazard) => void;
  hazardResolved: (type: HazardType) => void;
  hazardFailed: (type: HazardType) => void;
  phaseAdvanced: (phaseIndex: number) => void;
  conceptTriggered: (conceptId: ConceptId) => void;
  eruptionPulse: () => void;
  shieldBoosted: () => void;
  victory: () => void;
  gameover: () => void;
}

const HAZARD_ROTATION: HazardType[] = [
  'crustal_fissure',
  'radiation_surge',
  'signal_reboot',
  'resonance_shift',
  'plume_surge',
];

export class SimulationEngine extends EventEmitter<SimEvents> {
  public state: SimulationState;
  private hazardCycleIdx = 0;
  private eruptionAudioCooldown = 0;

  constructor() {
    super();
    this.state = this.createInitialState();
  }

  private createInitialState(): SimulationState {
    return {
      screen: 'title',
      viewMode: 'orbital',
      sandboxMode: false,
      paused: false,
      timeScale: 1,

      eccentricity: 0.0022, // Starts slightly below target so player tunes into optimal 0.0036..0.0052
      resonancePull: 48, // Target 65..88%
      targetEccMin: 0.0036,
      targetEccMax: 0.0054,
      targetResMin: 65,
      targetResMax: 88,

      simTimeDays: 0,
      ioAngle: 0.35,
      europaAngle: 2.25,
      ganymedeAngle: 4.35,
      probeAngle: 1.4,
      conjunctionStrength: 0,

      tidalFlexMeters: 42,
      tidalHeatingTW: 44,
      magmaPressure: 46,
      activeVolcanoes: 180,
      maxPlumeKm: 135,
      plasmaTorusIntensity: 0.42,
      auroraIntensity: 0.45,
      inOptimalZone: false,

      shieldPower: 40,
      shieldBoosted: false,
      probeIntegrity: 100,
      signalStrength: 100,
      researchProgress: 0,
      score: 0,
      phaseIndex: 0,
      hazardsResolved: 0,
      peakFlexMeters: 0,
      peakPlumeKm: 0,

      volcanoes: createInitialVolcanoes(),
      activeHazard: null,
      hazardCooldown: 11,

      tutorialActive: false,
      tutorialStepIndex: 0,
      seenConcepts: [],
      pendingConcept: null,
      glossaryOpen: false,

      lastEventMessage: '',
      lastEventNonce: 0,
    };
  }

  public startMission(skipTutorial = false): void {
    const prevSeen = [...this.state.seenConcepts];
    this.state = this.createInitialState();
    this.state.screen = 'playing';
    this.state.seenConcepts = prevSeen;
    this.state.tutorialActive = !skipTutorial;
    this.state.tutorialStepIndex = 0;
    this.hazardCycleIdx = 0;
    this.recomputeGeophysics(0);
    this.emit('stateChanged', this.state);
  }

  public restartMission(): void {
    this.state = this.createInitialState();
    this.state.screen = 'playing';
    this.state.tutorialActive = false;
    this.state.eccentricity = 0.0042;
    this.state.resonancePull = 76;
    this.hazardCycleIdx = 0;
    this.recomputeGeophysics(0);
    this.emit('stateChanged', this.state);
  }

  public continueSandbox(): void {
    this.state.screen = 'playing';
    this.state.sandboxMode = true;
    this.state.paused = false;
    this.postToast('Sandbox Mode Active — Experiment freely with Io’s orbit!');
    this.emit('stateChanged', this.state);
  }

  public setViewMode(mode: ViewMode): void {
    this.state.viewMode = mode;
    if (mode === 'surface' || mode === 'split') {
      this.maybeTriggerConcept('tidal_flexing');
    }
    this.checkTutorialAutoAdvance();
    this.emit('stateChanged', this.state);
  }

  public setEccentricity(val: number): void {
    this.state.eccentricity = Math.max(0.0, Math.min(0.012, val));
    this.recomputeGeophysics(0);
    this.checkResonanceShiftResolution();
    this.checkTutorialAutoAdvance();
    this.emit('stateChanged', this.state);
  }

  public setResonancePull(val: number): void {
    this.state.resonancePull = Math.max(0, Math.min(100, val));
    this.recomputeGeophysics(0);
    this.checkResonanceShiftResolution();
    this.checkTutorialAutoAdvance();
    this.emit('stateChanged', this.state);
  }

  public setTimeScale(scale: number): void {
    this.state.timeScale = scale;
    this.state.paused = scale === 0;
    this.emit('stateChanged', this.state);
  }

  public togglePause(): void {
    this.state.paused = !this.state.paused;
    this.emit('stateChanged', this.state);
  }

  public openGlossary(open: boolean): void {
    this.state.glossaryOpen = open;
    this.emit('stateChanged', this.state);
  }

  public dismissConcept(): void {
    this.state.pendingConcept = null;
    this.emit('stateChanged', this.state);
  }

  public advanceTutorial(): void {
    if (!this.state.tutorialActive) return;
    if (this.state.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
      this.state.tutorialStepIndex += 1;
    } else {
      this.state.tutorialActive = false;
      this.postToast('Observatory Online! Keep Io in the green tidal zone.');
      this.maybeTriggerConcept('laplace_resonance');
    }
    this.emit('stateChanged', this.state);
  }

  public skipTutorial(): void {
    this.state.tutorialActive = false;
    // Gently nudge into a good starting orbit if still untouched
    if (!this.state.inOptimalZone) {
      this.state.eccentricity = 0.0042;
      this.state.resonancePull = 76;
      this.recomputeGeophysics(0);
    }
    this.postToast('Tutorial Skipped — Full Geophysicist Controls Active');
    this.emit('stateChanged', this.state);
  }

  private checkTutorialAutoAdvance(): void {
    if (!this.state.tutorialActive) return;
    const step = TUTORIAL_STEPS[this.state.tutorialStepIndex];
    if (step?.checkComplete && step.checkComplete(this.state)) {
      this.state.tutorialStepIndex += 1;
      if (this.state.tutorialStepIndex >= TUTORIAL_STEPS.length) {
        this.state.tutorialActive = false;
      }
    }
  }

  private maybeTriggerConcept(id: ConceptId): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.tutorialActive) return;
    if (this.state.seenConcepts.includes(id)) return;
    this.state.seenConcepts.push(id);
    this.state.pendingConcept = id;
    this.emit('conceptTriggered', id);
  }

  // --- Hazard Player Actions ---

  public ventCrustalFissure(): boolean {
    const h = this.state.activeHazard;
    if (!h || h.type !== 'crustal_fissure' || h.resolved) return false;
    this.resolveActiveHazard('Crustal fissure vented! Magma pressure stabilized.');
    return true;
  }

  public toggleShieldBoost(active?: boolean): void {
    const next = active !== undefined ? active : !this.state.shieldBoosted;
    this.state.shieldBoosted = next;
    if (next) {
      this.emit('shieldBoosted');
    }
    this.emit('stateChanged', this.state);
  }

  public setSignalFrequency(freqMHz: number): void {
    const h = this.state.activeHazard;
    if (!h || h.type !== 'signal_reboot' || h.resolved) return;
    h.currentFreqMHz = freqMHz;
    const target = h.targetFreqMHz ?? 180;
    const diff = Math.abs(freqMHz - target);
    this.state.signalStrength = Math.max(12, Math.round(100 - diff * 1.4));
    if (diff <= 5) {
      this.resolveActiveHazard(`Telemetry locked at ${target} MHz!`);
    } else {
      this.emit('stateChanged', this.state);
    }
  }

  public triggerPlumeEvacuation(): boolean {
    const h = this.state.activeHazard;
    if (!h || h.type !== 'plume_surge' || h.resolved) return false;
    for (const v of this.state.volcanoes) {
      if (v.surging) {
        v.evacuated = true;
        v.surging = false;
      }
    }
    this.resolveActiveHazard('Evacuation alert sent! Orbital drones cleared the 300 km plume.');
    return true;
  }

  private checkResonanceShiftResolution(): void {
    const h = this.state.activeHazard;
    if (!h || h.type !== 'resonance_shift' || h.resolved) return;
    if (this.state.inOptimalZone) {
      this.resolveActiveHazard('Laplace resonance re-locked! Tidal flexing nominal.');
    }
  }

  private resolveActiveHazard(message: string): void {
    const h = this.state.activeHazard;
    if (!h) return;
    const type = h.type;
    h.resolved = true;
    this.state.activeHazard = null;
    this.state.hazardsResolved += 1;
    this.state.score += 250;
    this.state.researchProgress = Math.min(100, this.state.researchProgress + 7.5);
    this.state.signalStrength = 100;
    this.state.shieldBoosted = false;
    this.state.hazardCooldown = 14;
    this.postToast(message);
    this.emit('hazardResolved', type);
    this.checkPhaseAndVictory();
    this.emit('stateChanged', this.state);
  }

  public triggerHazard(type: HazardType): void {
    if (this.state.screen !== 'playing') return;
    // Reset any prior surge flags
    for (const v of this.state.volcanoes) {
      v.surging = false;
      v.evacuated = false;
    }

    let hazard: ActiveHazard;
    switch (type) {
      case 'crustal_fissure':
        hazard = {
          type,
          title: 'Crustal Fissure Detected',
          description:
            'Sudden magma vents cracked open Io’s crust! Vent magma pressure before seismic shockwaves damage sensors.',
          timeRemaining: 16,
          maxTime: 16,
          fissureAngleRad: (Math.random() - 0.5) * Math.PI * 1.4,
          resolved: false,
        };
        this.emit('eruptionPulse');
        break;

      case 'radiation_surge':
        hazard = {
          type,
          title: 'Jovian Radiation Surge',
          description:
            'High-energy particles from Jupiter’s magnetosphere are spiking! Boost electromagnetic shields above 80%.',
          timeRemaining: 15,
          maxTime: 15,
          shieldThreshold: 80,
          resolved: false,
        };
        break;

      case 'signal_reboot': {
        const targetFreq = 135 + Math.floor(Math.random() * 90); // 135..225 MHz
        const startFreq = targetFreq > 180 ? 125 : 230;
        this.state.signalStrength = 22;
        hazard = {
          type,
          title: 'Plasma Torus Signal Loss',
          description: `Charged sulfur ions scrambled comms! Tune the frequency slider to ${targetFreq} MHz (±5 MHz) to lock the satellite link.`,
          timeRemaining: 18,
          maxTime: 18,
          targetFreqMHz: targetFreq,
          currentFreqMHz: startFreq,
          resolved: false,
        };
        break;
      }

      case 'resonance_shift': {
        // Shift target band slightly and nudge player sliders out of zone
        const shiftHigh = this.state.eccentricity < 0.0055;
        this.state.targetEccMin = shiftHigh ? 0.0052 : 0.0032;
        this.state.targetEccMax = shiftHigh ? 0.0072 : 0.0050;
        this.state.targetResMin = shiftHigh ? 70 : 58;
        this.state.targetResMax = shiftHigh ? 92 : 80;
        this.state.eccentricity = shiftHigh ? 0.0024 : 0.0082;
        this.state.resonancePull = shiftHigh ? 45 : 94;
        this.recomputeGeophysics(0);
        hazard = {
          type,
          title: 'Laplace Resonance Shift',
          description:
            'A strong Europa-Ganymede tug shifted Jupiter’s pull! Re-tune Eccentricity and Resonance Pull into the new green zone.',
          timeRemaining: 18,
          maxTime: 18,
          resolved: false,
        };
        break;
      }

      case 'plume_surge': {
        const chosen = this.state.volcanoes[Math.floor(Math.random() * this.state.volcanoes.length)];
        chosen.surging = true;
        chosen.evacuated = false;
        hazard = {
          type,
          title: `Mega-Plume Surge: ${chosen.name}`,
          description: `${chosen.name}’s umbrella plume just doubled past 300 km! Send an urgent Evacuation Alert to clear orbital drones.`,
          timeRemaining: 15,
          maxTime: 15,
          targetVolcanoId: chosen.id,
          resolved: false,
        };
        this.emit('eruptionPulse');
        break;
      }
    }

    this.state.activeHazard = hazard;
    this.maybeTriggerConcept(type);
    this.emit('hazardStarted', hazard);
    this.emit('stateChanged', this.state);
  }

  public postToast(message: string): void {
    this.state.lastEventMessage = message;
    this.state.lastEventNonce += 1;
  }

  public step(dtSeconds: number): void {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
    if (dt <= 0) return;

    // Even on title screen, animate the Jovian orbital dance gently!
    if (this.state.screen === 'title') {
      this.advanceOrbits(dt * 0.65);
      this.recomputeGeophysics(dt);
      return;
    }

    if (this.state.screen !== 'playing') return;
    if (this.state.paused || this.state.pendingConcept || this.state.glossaryOpen) return;

    const scaledDt = dt * this.state.timeScale;
    this.advanceOrbits(scaledDt);
    this.recomputeGeophysics(scaledDt);

    if (this.eruptionAudioCooldown > 0) {
      this.eruptionAudioCooldown -= dt;
    }

    // Shield charging / draining
    if (this.state.shieldBoosted) {
      this.state.shieldPower = Math.min(100, this.state.shieldPower + 38 * dt);
    } else {
      this.state.shieldPower = Math.max(25, this.state.shieldPower - 14 * dt);
    }

    // Research progress & score accrual (when tutorial isn't blocking)
    if (!this.state.tutorialActive) {
      const linkFactor = this.state.signalStrength / 100;
      const zoneBonus = this.state.inOptimalZone ? 2.4 : 0.45;
      const gain = zoneBonus * linkFactor * scaledDt;
      if (!this.state.sandboxMode) {
        this.state.researchProgress = Math.min(100, this.state.researchProgress + gain);
      }
      this.state.score += Math.round(gain * 18);

      // Update active hazard or schedule next one
      if (this.state.activeHazard) {
        this.updateActiveHazard(dt);
      } else {
        this.state.hazardCooldown -= dt;
        if (this.state.hazardCooldown <= 0) {
          const nextType = HAZARD_ROTATION[this.hazardCycleIdx % HAZARD_ROTATION.length];
          this.hazardCycleIdx += 1;
          this.triggerHazard(nextType);
        }
      }

      this.checkPhaseAndVictory();
    }

    this.emit('stateChanged', this.state);
  }

  private advanceOrbits(dt: number): void {
    // True 1:2:4 Laplace resonance angular velocities
    // Io completes 1 orbit (1.769 Earth days) every ~8 seconds at 1x speed
    const ioOmega = (Math.PI * 2) / 8.0;
    const europaOmega = ioOmega / 2.0;
    const ganymedeOmega = ioOmega / 4.0;

    this.state.simTimeDays += dt * (1.769 / 8.0);
    this.state.ioAngle = (this.state.ioAngle + ioOmega * dt) % (Math.PI * 2);
    this.state.europaAngle = (this.state.europaAngle + europaOmega * dt) % (Math.PI * 2);
    this.state.ganymedeAngle = (this.state.ganymedeAngle + ganymedeOmega * dt) % (Math.PI * 2);
    this.state.probeAngle = (this.state.probeAngle + ioOmega * 1.35 * dt) % (Math.PI * 2);

    // Measure Io-Europa and Io-Ganymede conjunction alignment (0..1)
    const dIE = Math.abs(Math.cos((this.state.ioAngle - this.state.europaAngle) / 2));
    const dIG = Math.abs(Math.cos((this.state.ioAngle - this.state.ganymedeAngle) / 2));
    const rawAlign = Math.max(Math.pow(dIE, 10), Math.pow(dIG, 10));
    this.state.conjunctionStrength = rawAlign * (this.state.resonancePull / 100);
  }

  private recomputeGeophysics(dt: number): void {
    const eccNorm = this.state.eccentricity / 0.0041; // 1.0 = real Io
    const resFactor = 0.25 + 0.95 * (this.state.resonancePull / 100);

    // Tidal flexing peaks near 100m at real Io eccentricity + strong resonance
    const orbitalPulse = 0.85 + 0.15 * Math.cos(this.state.ioAngle);
    const flex = Math.min(130, Math.max(2, 82 * eccNorm * resFactor * orbitalPulse));
    this.state.tidalFlexMeters = Math.round(flex * 10) / 10;
    if (this.state.tidalFlexMeters > this.state.peakFlexMeters) {
      this.state.peakFlexMeters = this.state.tidalFlexMeters;
    }

    // Tidal heating (terawatts) & magma pressure
    const heating = Math.min(220, Math.max(4, 92 * eccNorm * resFactor));
    this.state.tidalHeatingTW = Math.round(heating);
    const fissureSpike = this.state.activeHazard?.type === 'crustal_fissure' ? 24 : 0;
    this.state.magmaPressure = Math.min(100, Math.round(heating * 0.62 + fissureSpike));

    // Active volcanoes scale up to 400+ in optimal tidal heating
    const targetVolc = Math.min(420, Math.max(12, Math.round(heating * 3.85)));
    this.state.activeVolcanoes = targetVolc;

    // Update umbrella plumes on each named volcano
    let maxPlume = 0;
    for (const v of this.state.volcanoes) {
      const surgeMult = v.surging ? 1.95 : 1.0;
      const wave = 0.92 + 0.08 * Math.sin(this.state.simTimeDays * 8 + v.angleRad * 3);
      const km = Math.min(380, Math.round(185 * (heating / 100) * v.baseActivity * surgeMult * wave));
      v.plumeHeightKm = Math.max(15, km);
      if (v.plumeHeightKm > maxPlume) maxPlume = v.plumeHeightKm;
    }
    this.state.maxPlumeKm = maxPlume;
    if (maxPlume > this.state.peakPlumeKm) {
      this.state.peakPlumeKm = maxPlume;
    }

    // Plasma torus & Jupiter auroras fed by volcanic sulfur outgassing
    const torusTarget = Math.min(1, Math.max(0.12, maxPlume / 260));
    const lerpRate = dt > 0 ? Math.min(1, dt * 1.5) : 1;
    this.state.plasmaTorusIntensity += (torusTarget - this.state.plasmaTorusIntensity) * lerpRate;
    this.state.auroraIntensity = Math.min(
      1,
      this.state.plasmaTorusIntensity * (0.85 + 0.25 * this.state.conjunctionStrength)
    );

    // Check optimal zone
    this.state.inOptimalZone =
      this.state.eccentricity >= this.state.targetEccMin &&
      this.state.eccentricity <= this.state.targetEccMax &&
      this.state.resonancePull >= this.state.targetResMin &&
      this.state.resonancePull <= this.state.targetResMax;
  }

  private updateActiveHazard(dt: number): void {
    const h = this.state.activeHazard;
    if (!h) return;

    h.timeRemaining = Math.max(0, h.timeRemaining - dt);

    // Radiation surge auto-resolves once shield power crosses threshold
    if (h.type === 'radiation_surge' && this.state.shieldPower >= (h.shieldThreshold ?? 80)) {
      this.resolveActiveHazard('Electromagnetic shields held! Radiation surge deflected.');
      return;
    }

    // Resonance shift auto-resolves if tuned into zone
    if (h.type === 'resonance_shift' && this.state.inOptimalZone) {
      this.resolveActiveHazard('Orbital resonance recalibrated!');
      return;
    }

    if (h.timeRemaining <= 0) {
      const failedType = h.type;
      this.state.activeHazard = null;
      this.state.hazardCooldown = 12;
      this.state.signalStrength = 100;
      this.state.shieldBoosted = false;
      for (const v of this.state.volcanoes) {
        v.surging = false;
      }

      if (!this.state.sandboxMode) {
        this.state.probeIntegrity = Math.max(0, this.state.probeIntegrity - 22);
      }
      this.postToast(`Hazard Impact! Probe Integrity dropped to ${this.state.probeIntegrity}%`);
      this.emit('hazardFailed', failedType);

      if (this.state.probeIntegrity <= 0 && !this.state.sandboxMode) {
        this.state.screen = 'gameover';
        this.emit('gameover');
      }
    }
  }

  private checkPhaseAndVictory(): void {
    if (this.state.sandboxMode) return;

    let newPhase = 0;
    for (let i = MISSION_PHASES.length - 1; i >= 0; i--) {
      if (this.state.researchProgress >= MISSION_PHASES[i].threshold) {
        newPhase = i;
        break;
      }
    }

    if (newPhase > this.state.phaseIndex) {
      this.state.phaseIndex = newPhase;
      const phase = MISSION_PHASES[newPhase];
      this.postToast(`Unlocked: ${phase.toolUnlocked}!`);
      if (phase.conceptToTrigger) {
        this.maybeTriggerConcept(phase.conceptToTrigger);
      }
      this.emit('phaseAdvanced', newPhase);
    }

    if (this.state.researchProgress >= 100 && this.state.screen === 'playing') {
      this.state.screen = 'victory';
      this.state.activeHazard = null;
      this.state.score += 1000 + this.state.probeIntegrity * 10;
      this.emit('victory');
    }
  }
}
