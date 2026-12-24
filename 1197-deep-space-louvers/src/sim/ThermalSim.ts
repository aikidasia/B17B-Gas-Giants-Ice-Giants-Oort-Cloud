import EventEmitter from 'eventemitter3';
import {
  CONCEPT_CARDS,
  CRITICAL_MAX_TEMP,
  CRITICAL_MIN_TEMP,
  MISSION_PHASES,
  OPTIMAL_MAX_TEMP,
  OPTIMAL_MIN_TEMP
} from '../data/education';
import {
  BayId,
  BayState,
  ConceptCard,
  EngineeringReport,
  FaultState,
  GameScreen,
  MissionPhaseEvent,
  PhaseConfig,
  PhaseId,
  RhuState,
  TutorialProgress
} from '../types';

export const BAY_IDS: BayId[] = ['computer', 'science', 'comms'];

export interface SimEvents {
  concept: (card: ConceptCard) => void;
  fault: (fault: FaultState) => void;
  faultResolved: (bayId: BayId) => void;
  phaseChanged: (phase: PhaseConfig) => void;
  warning: (bayId: BayId, kind: 'cold' | 'hot') => void;
  gameover: (report: EngineeringReport) => void;
  stateChanged: () => void;
}

export class ThermalSim extends EventEmitter<SimEvents> {
  public screen: GameScreen = 'title';
  public phaseIndex = 0;
  public phaseTime = 0;
  public totalElapsed = 0;

  public bays: Record<BayId, BayState>;
  public rhus: RhuState[];
  public battery = 100;
  public integrity = 100;
  public heatmapEnabled = false;
  public louverMoves = 0;
  public faultsFixed = 0;

  public optimalBaySeconds = 0;
  public totalBaySeconds = 0;
  public score = 0;

  public tutorial: TutorialProgress = {
    adjustedLouver: false,
    movedRhu: false,
    toggledHeatmap: false,
    usedBoost: false
  };

  public modalOpen = false;
  public userPaused = false;
  public activeConcept: ConceptCard | null = null;
  public activeDiagnosticBay: BayId | null = null;

  private shownConcepts = new Set<string>();
  private faultSpawnedForPhase = new Set<PhaseId>();
  private warningCooldown = 0;
  private sensorDriftClock = 0;

  constructor() {
    super();
    this.bays = this.createInitialBays();
    this.rhus = this.createInitialRhus();
  }

  private createInitialBays(): Record<BayId, BayState> {
    return {
      computer: {
        id: 'computer',
        name: 'Flight Computer Bay',
        shortName: 'FLIGHT CPU',
        temp: 18.5,
        displayedTemp: 18.5,
        louverStep: 2,
        louverAngle: 0.5,
        boostTimer: 0,
        baseHeat: 3.1,
        eventHeatDelta: 0,
        fault: null
      },
      science: {
        id: 'science',
        name: 'Science Instrument Bay',
        shortName: 'SCIENCE',
        temp: 15.0,
        displayedTemp: 15.0,
        louverStep: 1,
        louverAngle: 0.25,
        boostTimer: 0,
        baseHeat: 2.3,
        eventHeatDelta: 0,
        fault: null
      },
      comms: {
        id: 'comms',
        name: 'Comms & Propulsion Bay',
        shortName: 'COMMS/PROP',
        temp: 17.5,
        displayedTemp: 17.5,
        louverStep: 2,
        louverAngle: 0.5,
        boostTimer: 0,
        baseHeat: 2.7,
        eventHeatDelta: 0,
        fault: null
      }
    };
  }

  private createInitialRhus(): RhuState[] {
    return [
      { id: 'rhu-1', label: 'RHU-1', bayId: 'computer' },
      { id: 'rhu-2', label: 'RHU-2', bayId: null },
      { id: 'rhu-3', label: 'RHU-3', bayId: null }
    ];
  }

  public get currentPhase(): PhaseConfig {
    return MISSION_PHASES[Math.min(this.phaseIndex, MISSION_PHASES.length - 1)];
  }

  public get phaseProgress(): number {
    if (this.currentPhase.id === 'tutorial') {
      const done =
        (this.tutorial.adjustedLouver ? 1 : 0) +
        (this.tutorial.movedRhu ? 1 : 0) +
        (this.tutorial.toggledHeatmap ? 1 : 0) +
        (this.tutorial.usedBoost ? 1 : 0);
      return done / 4;
    }
    return Math.min(1, this.phaseTime / this.currentPhase.durationSec);
  }

  public get distanceAu(): number {
    const p = this.currentPhase;
    return p.startAu + (p.endAu - p.startAu) * this.phaseProgress;
  }

  public get activeEvent(): MissionPhaseEvent | null {
    const r = this.phaseProgress;
    for (const ev of this.currentPhase.events) {
      if (r >= ev.startRatio && r <= ev.endRatio) return ev;
    }
    return null;
  }

  public get ambientTemp(): number {
    const ev = this.activeEvent;
    return this.currentPhase.baseAmbientTemp + (ev ? ev.ambientDelta : 0);
  }

  public get activeFault(): FaultState | null {
    for (const id of BAY_IDS) {
      if (this.bays[id].fault && !this.bays[id].fault!.resolved) {
        return this.bays[id].fault!;
      }
    }
    return null;
  }

  public get isRunning(): boolean {
    return this.screen === 'playing' && !this.modalOpen && !this.userPaused;
  }

  public startMission(skipTutorial = false): void {
    this.screen = 'playing';
    this.phaseIndex = skipTutorial ? 1 : 0;
    this.phaseTime = 0;
    this.totalElapsed = 0;
    this.bays = this.createInitialBays();
    this.rhus = this.createInitialRhus();
    this.battery = 100;
    this.integrity = 100;
    this.heatmapEnabled = false;
    this.louverMoves = 0;
    this.faultsFixed = 0;
    this.optimalBaySeconds = 0;
    this.totalBaySeconds = 0;
    this.score = 0;
    this.modalOpen = false;
    this.userPaused = false;
    this.activeConcept = null;
    this.activeDiagnosticBay = null;
    this.shownConcepts.clear();
    this.faultSpawnedForPhase.clear();
    this.warningCooldown = 0;
    this.tutorial = {
      adjustedLouver: false,
      movedRhu: false,
      toggledHeatmap: false,
      usedBoost: false
    };

    if (!skipTutorial) {
      // Set Science bay slightly chilly so moving an RHU feels immediately helpful
      this.bays.science.temp = 12.2;
      this.bays.computer.temp = 21.8;
    }

    this.emit('phaseChanged', this.currentPhase);
    this.triggerConcept(this.currentPhase.introConceptId);
    this.emit('stateChanged');
  }

  public skipTutorial(): void {
    if (this.currentPhase.id !== 'tutorial') return;
    this.advancePhase();
  }

  public triggerConcept(conceptId: string): void {
    if (this.shownConcepts.has(conceptId)) return;
    const card = CONCEPT_CARDS[conceptId];
    if (!card) return;
    this.shownConcepts.add(conceptId);
    this.activeConcept = card;
    this.modalOpen = true;
    this.emit('concept', card);
  }

  public dismissConcept(): void {
    const prevId = this.activeConcept?.id;
    this.activeConcept = null;
    this.modalOpen = this.activeDiagnosticBay !== null;
    // Chain the louvers/RHU explanation right after vacuum_thermos during tutorial
    if (prevId === 'vacuum_thermos' && this.currentPhase.id === 'tutorial') {
      this.triggerConcept('louvers_rhu');
      return;
    }
    this.emit('stateChanged');
  }

  public openDiagnostic(bayId: BayId): void {
    const f = this.bays[bayId].fault;
    if (!f || f.resolved) return;
    this.activeDiagnosticBay = bayId;
    this.modalOpen = true;
    this.emit('stateChanged');
  }

  public closeDiagnostic(): void {
    this.activeDiagnosticBay = null;
    this.modalOpen = this.activeConcept !== null;
    this.emit('stateChanged');
  }

  public advanceDiagnosticStep(): boolean {
    if (!this.activeDiagnosticBay) return false;
    const bay = this.bays[this.activeDiagnosticBay];
    const fault = bay.fault;
    if (!fault || fault.resolved) return false;

    fault.stepIndex += 1;
    if (fault.stepIndex >= 3) {
      fault.resolved = true;
      bay.fault = null;
      this.faultsFixed += 1;
      this.score += 250;
      const fixedBay = bay.id;
      this.activeDiagnosticBay = null;
      this.modalOpen = this.activeConcept !== null;
      this.emit('faultResolved', fixedBay);
      this.emit('stateChanged');
      return true;
    }
    this.emit('stateChanged');
    return false;
  }

  public getRhuCount(bayId: BayId): number {
    let count = 0;
    for (const r of this.rhus) {
      if (r.bayId === bayId) count++;
    }
    return count;
  }

  public adjustLouver(bayId: BayId, delta: number): boolean {
    if (this.screen !== 'playing') return false;
    const bay = this.bays[bayId];
    if (bay.fault && bay.fault.type === 'jammed_louver' && !bay.fault.resolved) {
      this.openDiagnostic(bayId);
      return false;
    }
    const next = Math.max(0, Math.min(4, bay.louverStep + delta));
    if (next === bay.louverStep) return false;
    bay.louverStep = next;
    if (this.currentPhase.id !== 'tutorial') {
      this.louverMoves += 1;
    } else {
      this.tutorial.adjustedLouver = true;
      this.checkTutorialComplete();
    }
    this.emit('stateChanged');
    return true;
  }

  public setLouver(bayId: BayId, step: number): boolean {
    const bay = this.bays[bayId];
    return this.adjustLouver(bayId, step - bay.louverStep);
  }

  public moveRhu(rhuId: string, targetBay: BayId | null): boolean {
    if (this.screen !== 'playing') return false;
    const rhu = this.rhus.find((r) => r.id === rhuId);
    if (!rhu) return false;
    if (rhu.bayId === targetBay) return false;
    rhu.bayId = targetBay;
    if (this.currentPhase.id === 'tutorial' && targetBay !== null) {
      this.tutorial.movedRhu = true;
      this.checkTutorialComplete();
    }
    this.emit('stateChanged');
    return true;
  }

  public toggleHeatmap(): boolean {
    this.heatmapEnabled = !this.heatmapEnabled;
    if (this.screen === 'playing' && this.currentPhase.id === 'tutorial' && this.heatmapEnabled) {
      this.tutorial.toggledHeatmap = true;
      this.checkTutorialComplete();
    }
    this.emit('stateChanged');
    return this.heatmapEnabled;
  }

  public activateBoost(bayId: BayId): boolean {
    if (this.screen !== 'playing') return false;
    if (this.battery < 20) return false;
    const bay = this.bays[bayId];
    if (bay.boostTimer > 2) return false;

    this.battery = Math.max(0, this.battery - 20);
    bay.boostTimer = 7.0;
    if (this.currentPhase.id === 'tutorial') {
      this.tutorial.usedBoost = true;
      this.checkTutorialComplete();
    }
    this.emit('stateChanged');
    return true;
  }

  public togglePause(): boolean {
    if (this.screen !== 'playing') return false;
    this.userPaused = !this.userPaused;
    this.emit('stateChanged');
    return this.userPaused;
  }

  private checkTutorialComplete(): void {
    if (this.currentPhase.id !== 'tutorial') return;
    const t = this.tutorial;
    if (t.adjustedLouver && t.movedRhu && t.toggledHeatmap && t.usedBoost) {
      // Refund tutorial battery & reset wear before real mission begins
      this.battery = 100;
      this.louverMoves = 0;
      this.integrity = 100;
      this.advancePhase();
    }
  }

  private advancePhase(): void {
    this.phaseIndex += 1;
    this.phaseTime = 0;

    if (this.phaseIndex >= MISSION_PHASES.length) {
      this.finishMission(true);
      return;
    }

    // Gently stabilize bay temperatures slightly between mission legs
    for (const id of BAY_IDS) {
      const b = this.bays[id];
      b.fault = null;
      b.boostTimer = 0;
      b.temp = Math.max(12, Math.min(23, b.temp));
      b.displayedTemp = b.temp;
    }

    this.emit('phaseChanged', this.currentPhase);
    this.triggerConcept(this.currentPhase.introConceptId);
    this.emit('stateChanged');
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);

    // Always smoothly animate louver blade angles even if paused lightly
    for (const id of BAY_IDS) {
      const bay = this.bays[id];
      const targetAngle = bay.louverStep / 4;
      bay.louverAngle += (targetAngle - bay.louverAngle) * Math.min(1, clampedDt * 9);
    }

    if (!this.isRunning) return;

    this.totalElapsed += clampedDt;
    this.sensorDriftClock += clampedDt;
    if (this.warningCooldown > 0) this.warningCooldown -= clampedDt;

    const phase = this.currentPhase;
    if (phase.id !== 'tutorial') {
      this.phaseTime += clampedDt;
    }

    // Check scripted event concepts
    const ev = this.activeEvent;
    if (ev && ev.conceptId && !this.shownConcepts.has(ev.conceptId)) {
      this.triggerConcept(ev.conceptId);
    }

    // Check scripted fault trigger
    if (
      phase.faultTrigger &&
      !this.faultSpawnedForPhase.has(phase.id) &&
      this.phaseProgress >= phase.faultTrigger.atRatio
    ) {
      this.faultSpawnedForPhase.add(phase.id);
      const { bayId, type } = phase.faultTrigger;
      const fault: FaultState = {
        type,
        bayId,
        stepIndex: 0,
        resolved: false
      };
      this.bays[bayId].fault = fault;
      this.emit('fault', fault);
    }

    // Thermal physics update for each bay
    const amb = this.ambientTemp;
    let criticalThisFrame = false;

    for (const id of BAY_IDS) {
      const bay = this.bays[id];
      const rhuCount = this.getRhuCount(id);

      if (bay.boostTimer > 0) {
        bay.boostTimer = Math.max(0, bay.boostTimer - clampedDt);
      }

      const evDelta = ev?.bayHeatDeltas[id] ?? 0;
      bay.eventHeatDelta = evDelta;

      // Heat inputs (°C/s equivalent before thermal mass)
      const rhuHeat = rhuCount * 1.45;
      const boostHeat = bay.boostTimer > 0 ? 4.2 : 0;
      const heatIn = bay.baseHeat + rhuHeat + boostHeat + evDelta;

      // Vacuum insulation: MLI gold foil keeps passive leak tiny;
      // motorized louvers radiate heat proportionally to openness and delta-T to deep space.
      const tempAboveSpace = Math.max(20, bay.temp - amb);
      const mliLeak = tempAboveSpace * 0.0052;
      const louverRadiation = bay.louverAngle * tempAboveSpace * 0.022;

      const thermalMass = 2.6;
      const dT = (heatIn - mliLeak - louverRadiation) / thermalMass;

      bay.temp = Math.max(-40, Math.min(65, bay.temp + dT * clampedDt));

      // During tutorial, clamp gently so players can explore safely without failing
      if (phase.id === 'tutorial') {
        bay.temp = Math.max(7, Math.min(28, bay.temp));
      }

      // Displayed temperature wobbles if thermistor sensor drift fault is active
      if (bay.fault && bay.fault.type === 'sensor_drift' && !bay.fault.resolved) {
        bay.displayedTemp = bay.temp + Math.sin(this.sensorDriftClock * 5.2) * 9.5;
      } else {
        bay.displayedTemp = bay.temp;
      }

      // Scoring & integrity tracking (non-tutorial phases)
      if (phase.id !== 'tutorial') {
        this.totalBaySeconds += clampedDt;
        if (bay.temp >= OPTIMAL_MIN_TEMP && bay.temp <= OPTIMAL_MAX_TEMP) {
          this.optimalBaySeconds += clampedDt;
          this.score += clampedDt * 8;
        } else if (bay.temp < CRITICAL_MIN_TEMP || bay.temp > CRITICAL_MAX_TEMP) {
          criticalThisFrame = true;
          this.integrity = Math.max(0, this.integrity - clampedDt * 3.8);
          if (this.warningCooldown <= 0) {
            this.warningCooldown = 3.2;
            this.emit('warning', id, bay.temp < CRITICAL_MIN_TEMP ? 'cold' : 'hot');
          }
        }
      }
    }

    if (!criticalThisFrame && phase.id !== 'tutorial' && this.integrity < 100) {
      // Tiny self-stabilization when all bays are out of critical danger
      this.integrity = Math.min(100, this.integrity + clampedDt * 0.35);
    }

    if (this.integrity <= 0) {
      this.finishMission(false);
      return;
    }

    if (phase.id !== 'tutorial' && this.phaseTime >= phase.durationSec) {
      this.advancePhase();
    }
  }

  public computeReport(victory: boolean): EngineeringReport {
    const optimalPercent =
      this.totalBaySeconds > 0
        ? Math.round((this.optimalBaySeconds / this.totalBaySeconds) * 100)
        : 100;
    const batteryPercent = Math.round(this.battery);
    // Ideal louver moves over 3 phases is <= 24; excess reduces efficiency slightly
    const louverEfficiency = Math.max(0, Math.min(100, 100 - Math.max(0, this.louverMoves - 22) * 2.5));

    const composite =
      optimalPercent * 0.5 + batteryPercent * 0.25 + louverEfficiency * 0.25 + (victory ? 0 : -35);

    let grade: EngineeringReport['grade'] = 'C';
    if (victory && composite >= 88) grade = 'S';
    else if (victory && composite >= 76) grade = 'A';
    else if (victory && composite >= 62) grade = 'B';
    else if (victory) grade = 'C';
    else grade = 'D';

    const finalScore = Math.round(
      this.score + batteryPercent * 6 + louverEfficiency * 5 + (victory ? 500 : 0)
    );

    const summary = victory
      ? grade === 'S'
        ? 'Master Deep-Space Thermal Engineer!'
        : grade === 'A'
          ? 'Stellar Outer-System Thermal Control!'
          : 'Pluto Flyby Data Successfully Returned!'
      : 'Thermal Limits Exceeded — Safe Mode Engaged';

    const detail = victory
      ? `You guided the probe across 40 AU to Pluto while keeping electronics in the 10–25°C safe zone ${optimalPercent}% of the mission with ${batteryPercent}% reserve power left.`
      : 'Extreme temperatures triggered spacecraft safe mode. Try closing louvers sooner during eclipses and routing RHUs to cold bays!';

    return {
      victory,
      grade,
      score: finalScore,
      optimalPercent,
      louverMoves: this.louverMoves,
      batteryPercent,
      faultsFixed: this.faultsFixed,
      summary,
      detail
    };
  }

  private finishMission(victory: boolean): void {
    this.screen = 'gameover';
    this.modalOpen = true;
    const report = this.computeReport(victory);
    this.score = report.score;
    this.emit('gameover', report);
    this.emit('stateChanged');
  }
}
