import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  CRUISE_EVENT_CARDS,
  EDUCATIONAL_CONCEPTS,
  LAUNCH_WINDOWS,
  MANEUVER_PUZZLES,
} from '../data/missionData';
import type {
  CampaignPhase,
  ChoiceOption,
  CruiseEventCard,
  EducationalConcept,
  GameMode,
  LaunchWindowOption,
  ManeuverPuzzle,
  MissionSnapshot,
  PowerAllocation,
  ScreenState,
} from '../types';

const BEST_SCORE_KEY = 'uranus_flagship_best_score_v1';

export class MissionEngine extends EventEmitter {
  private screen: ScreenState = 'title';
  private mode: GameMode = 'campaign';
  private phase: CampaignPhase = 'tutorial_welcome';
  private year = 2031.0;
  private startYear = 2031.0;
  private score = 0;
  private bestScore = 0;
  private telemetryGb = 0;

  private rtgBaseWatts = 420;
  private rtgBonusWatts = 0;
  private rtgWatts = 420;
  private batteryPct = 92;
  private deltaV = 1480;
  private deltaVMax = 1600;
  private healthPct = 100;

  private speedMultiplier = 1;
  private pausedByUser = false;
  private selectedWindowId = LAUNCH_WINDOWS[0].id;
  private powerAlloc: PowerAllocation = {
    navPropulsion: 130,
    science: 110,
    heaters: 120,
  };

  private legProgress = 0;
  private slingshotCorridor: 'close' | 'balanced' | 'wide' = 'balanced';
  private slingshotPhase = 0.25;
  private slingshotDir = 1;

  private graphsUnlocked = false;
  private probeDataPct = 0;
  private probeDeployed = false;
  private probeFinished = false;
  private probeProgress = 0;
  private orbiterAngle = -Math.PI * 0.65;
  private mirandaAngle = 0.4;
  private arielAngle = 2.5;

  private mirandaDone = false;
  private arielDone = false;
  private activeMoonFlyby: 'none' | 'miranda' | 'ariel' = 'none';
  private moonFlybyProgress = 0;
  private moonFlybyBonus = 0;

  private seenConcepts = new Set<string>();
  private activeConcept: EducationalConcept | null = null;
  private triggeredCards = new Set<string>();
  private activeChoiceCard: CruiseEventCard | null = null;

  private completedPuzzles = new Set<string>();
  private activePuzzleIndex = 0;
  private puzzleParamA = MANEUVER_PUZZLES[0].paramADefault;
  private puzzleParamB = MANEUVER_PUZZLES[0].paramBDefault;
  private puzzleResult: 'idle' | 'testing' | 'success' | 'miss' = 'idle';
  private puzzleTestProgress = 0;

  private milestones = {
    launch: false,
    jupiter: false,
    uranus: false,
    probe: false,
    moons: false,
  };

  constructor() {
    super();
    void this.hydrateBestScore();
  }

  private async hydrateBestScore(): Promise<void> {
    const saved = await loadState<number>(BEST_SCORE_KEY, 0);
    if (Number.isFinite(saved) && saved > this.bestScore) {
      this.bestScore = Math.round(saved);
      this.emitState();
    }
  }

  private persistBestScore(): void {
    if (this.score > this.bestScore) {
      this.bestScore = Math.round(this.score);
      void saveState(BEST_SCORE_KEY, this.bestScore);
    }
  }

  public getSelectedWindow(): LaunchWindowOption {
    return LAUNCH_WINDOWS.find((w) => w.id === this.selectedWindowId) ?? LAUNCH_WINDOWS[0];
  }

  public getActivePuzzle(): ManeuverPuzzle {
    return MANEUVER_PUZZLES[this.activePuzzleIndex] ?? MANEUVER_PUZZLES[0];
  }

  public getNetPowerWatts(): number {
    const used =
      this.powerAlloc.navPropulsion + this.powerAlloc.science + this.powerAlloc.heaters;
    return Math.round(this.rtgWatts - used);
  }

  public isRelayAligned(): boolean {
    // Sweet spot when orbiterAngle (normalized -PI..PI) is in upper-right cone near Uranus entry point (-0.95..-0.15 rad)
    let a = ((this.orbiterAngle + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (a < -Math.PI) a += Math.PI * 2;
    return a >= -1.15 && a <= 0.05;
  }

  public getSnapshot(): MissionSnapshot {
    return {
      screen: this.screen,
      mode: this.mode,
      phase: this.phase,
      year: Number(this.year.toFixed(1)),
      score: Math.round(this.score),
      bestScore: this.bestScore,
      telemetryGb: Math.round(this.telemetryGb),
      rtgWatts: Math.round(this.rtgWatts),
      rtgMaxWatts: 450,
      batteryPct: Math.round(this.batteryPct),
      deltaV: Math.round(this.deltaV),
      deltaVMax: this.deltaVMax,
      healthPct: Math.round(this.healthPct),
      speedMultiplier: this.pausedByUser ? 0 : this.speedMultiplier,
      selectedWindowId: this.selectedWindowId,
      powerAlloc: { ...this.powerAlloc },
      netPowerWatts: this.getNetPowerWatts(),
      legProgress: this.legProgress,
      slingshotCorridor: this.slingshotCorridor,
      slingshotPhase: this.slingshotPhase,
      graphsUnlocked: this.graphsUnlocked,
      probeDataPct: Math.round(this.probeDataPct),
      probeDeployed: this.probeDeployed,
      probeFinished: this.probeFinished,
      probeProgress: this.probeProgress,
      orbiterAngle: this.orbiterAngle,
      mirandaAngle: this.mirandaAngle,
      arielAngle: this.arielAngle,
      relayAligned: this.isRelayAligned(),
      mirandaDone: this.mirandaDone,
      arielDone: this.arielDone,
      activeMoonFlyby: this.activeMoonFlyby,
      moonFlybyProgress: this.moonFlybyProgress,
      activeConcept: this.activeConcept,
      activeChoiceCard: this.activeChoiceCard,
      completedPuzzles: Array.from(this.completedPuzzles),
      activePuzzleIndex: this.activePuzzleIndex,
      puzzleParamA: this.puzzleParamA,
      puzzleParamB: this.puzzleParamB,
      puzzleResult: this.puzzleResult,
      puzzleTestProgress: this.puzzleTestProgress,
      milestones: { ...this.milestones },
    };
  }

  public emitState(): void {
    this.emit('state', this.getSnapshot());
  }

  public startNewCampaign(skipTutorial = false): void {
    this.screen = 'playing';
    this.mode = 'campaign';
    this.phase = skipTutorial ? 'launch_planning' : 'tutorial_welcome';
    this.selectedWindowId = LAUNCH_WINDOWS[0].id;
    const win = this.getSelectedWindow();
    this.year = win.year;
    this.startYear = win.year;
    this.score = 0;
    this.telemetryGb = 0;
    this.rtgBaseWatts = win.startingRtgWatts;
    this.rtgBonusWatts = 0;
    this.rtgWatts = win.startingRtgWatts;
    this.batteryPct = 92;
    this.deltaV = 1480;
    this.healthPct = 100;
    this.speedMultiplier = 1;
    this.pausedByUser = false;
    this.powerAlloc = { navPropulsion: 130, science: 110, heaters: 120 };
    this.legProgress = 0;
    this.slingshotCorridor = 'balanced';
    this.slingshotPhase = 0.25;
    this.graphsUnlocked = false;
    this.probeDataPct = 0;
    this.probeDeployed = false;
    this.probeFinished = false;
    this.probeProgress = 0;
    this.orbiterAngle = -Math.PI * 0.65;
    this.mirandaDone = false;
    this.arielDone = false;
    this.activeMoonFlyby = 'none';
    this.moonFlybyProgress = 0;
    this.triggeredCards.clear();
    this.activeChoiceCard = null;
    this.activeConcept = null;
    this.milestones = {
      launch: false,
      jupiter: false,
      uranus: false,
      probe: false,
      moons: false,
    };

    this.emit('sfx', 'beep');
    this.emitState();
  }

  public cycleLaunchWindow(dir: number): void {
    const idx = LAUNCH_WINDOWS.findIndex((w) => w.id === this.selectedWindowId);
    const next = (idx + dir + LAUNCH_WINDOWS.length) % LAUNCH_WINDOWS.length;
    this.selectLaunchWindow(LAUNCH_WINDOWS[next].id);
  }

  public triggerPrimaryAction(): void {
    if (this.activeConcept) {
      this.dismissConcept();
      return;
    }
    if (this.activeChoiceCard) {
      this.resolveChoiceOption(this.activeChoiceCard.options[0].id);
      return;
    }
    if (this.mode === 'puzzle') {
      this.testPuzzleBurn();
      return;
    }
    switch (this.phase) {
      case 'tutorial_welcome':
      case 'tutorial_window':
      case 'tutorial_rtg':
        this.advanceTutorialStep();
        break;
      case 'launch_planning':
        this.launchFlagship();
        break;
      case 'jupiter_slingshot':
        this.executeJupiterSlingshot();
        break;
      case 'uranus_probe':
        if (!this.probeDeployed) this.releaseAtmosphericProbe();
        else if (this.probeFinished) this.proceedToMoonTour();
        break;
      case 'uranus_moons':
        if (!this.mirandaDone) this.startMoonFlyby('miranda', 'standard');
        else if (!this.arielDone) this.startMoonFlyby('ariel', 'standard');
        break;
    }
  }

  public openManeuverLab(puzzleIndex = 0): void {
    this.screen = 'playing';
    this.mode = 'puzzle';
    this.selectPuzzle(puzzleIndex);
    this.emit('sfx', 'beep');
    this.emitState();
  }

  public returnToCampaign(): void {
    this.mode = 'campaign';
    if (this.screen === 'title') {
      this.startNewCampaign(false);
      return;
    }
    this.emit('sfx', 'click');
    this.emitState();
  }

  public selectPuzzle(index: number): void {
    const clamped = Math.max(0, Math.min(MANEUVER_PUZZLES.length - 1, index));
    this.activePuzzleIndex = clamped;
    const p = this.getActivePuzzle();
    this.puzzleParamA = p.paramADefault;
    this.puzzleParamB = p.paramBDefault;
    this.puzzleResult = 'idle';
    this.puzzleTestProgress = 0;
    this.emitState();
  }

  public setPuzzleParams(a: number, b: number): void {
    this.puzzleParamA = a;
    this.puzzleParamB = b;
    if (this.puzzleResult !== 'idle') {
      this.puzzleResult = 'idle';
      this.puzzleTestProgress = 0;
    }
    this.emitState();
  }

  public testPuzzleBurn(): void {
    this.puzzleResult = 'testing';
    this.puzzleTestProgress = 0;
    this.emit('sfx', 'launch');
    this.emitState();
  }

  public triggerConcept(conceptId: string, force = false): void {
    const c = EDUCATIONAL_CONCEPTS[conceptId];
    if (!c) return;
    if (!force && this.seenConcepts.has(conceptId)) return;
    this.seenConcepts.add(conceptId);
    this.activeConcept = c;
    this.emit('sfx', 'card');
    this.emitState();
  }

  public dismissConcept(): void {
    this.activeConcept = null;
    this.emit('sfx', 'click');
    this.emitState();
  }

  public advanceTutorialStep(): void {
    if (this.phase === 'tutorial_welcome') {
      this.phase = 'tutorial_window';
      this.triggerConcept('launch_window');
    } else if (this.phase === 'tutorial_window') {
      this.phase = 'tutorial_rtg';
      this.triggerConcept('rtg_power');
    } else if (this.phase === 'tutorial_rtg') {
      this.phase = 'launch_planning';
      this.emit('toast', 'Guided Dry Run complete! Ready for 2030s Launch.');
      this.emit('sfx', 'milestone');
    }
    this.emitState();
  }

  public selectLaunchWindow(windowId: string): void {
    const win = LAUNCH_WINDOWS.find((w) => w.id === windowId);
    if (!win) return;
    this.selectedWindowId = win.id;
    this.year = win.year;
    this.startYear = win.year;
    this.rtgBaseWatts = win.startingRtgWatts;
    this.rtgWatts = win.startingRtgWatts + this.rtgBonusWatts;
    this.emit('sfx', 'click');
    this.emitState();
  }

  public setPowerAllocation(key: keyof PowerAllocation, watts: number): void {
    this.powerAlloc[key] = Math.max(40, Math.min(220, Math.round(watts)));
    this.emitState();
  }

  public setSpeed(mult: number): void {
    if (mult === 0) {
      this.pausedByUser = true;
    } else {
      this.pausedByUser = false;
      this.speedMultiplier = mult;
    }
    this.emit('sfx', 'click');
    this.emitState();
  }

  public pause(): void {
    this.pausedByUser = true;
    this.emitState();
  }

  public resume(): void {
    this.pausedByUser = false;
    this.emitState();
  }

  public launchFlagship(): void {
    const win = this.getSelectedWindow();
    this.deltaV = Math.max(200, this.deltaV - win.deltaVCost);
    this.milestones.launch = true;
    this.score += win.recommended ? 220 : 150;
    this.telemetryGb += 25;
    this.legProgress = 0;
    this.phase = 'cruise_jupiter';
    this.emit('sfx', 'launch');
    this.emit('toast', `Liftoff (${win.year})! Bound for Jupiter Gravity Assist.`);
    this.triggerConcept('cruise_events');
    this.persistBestScore();
    this.emitState();
  }

  public resolveChoiceOption(optionId: string): void {
    if (!this.activeChoiceCard) return;
    const opt: ChoiceOption | undefined = this.activeChoiceCard.options.find(
      (o) => o.id === optionId
    );
    if (!opt) return;

    const fx = opt.effect;
    if (fx.battery) this.batteryPct = Math.max(8, Math.min(100, this.batteryPct + fx.battery));
    if (fx.deltaV) this.deltaV = Math.max(100, Math.min(this.deltaVMax, this.deltaV + fx.deltaV));
    if (fx.rtgBonus) this.rtgBonusWatts += fx.rtgBonus;
    if (fx.health) this.healthPct = Math.max(25, Math.min(100, this.healthPct + fx.health));
    if (fx.telemetry) this.telemetryGb += fx.telemetry;
    if (fx.score) this.score += fx.score;

    this.recomputeRtgWatts();
    this.activeChoiceCard = null;
    this.emit('sfx', 'beep');
    this.emit('toast', opt.outcomeToast);
    this.persistBestScore();
    this.emitState();
  }

  public setSlingshotCorridor(corridor: 'close' | 'balanced' | 'wide'): void {
    this.slingshotCorridor = corridor;
    this.emit('sfx', 'click');
    this.emitState();
  }

  public executeJupiterSlingshot(): void {
    if (this.phase !== 'jupiter_slingshot') return;
    const distFromSweetSpot = Math.abs(this.slingshotPhase - 0.5);
    const perfect = distFromSweetSpot <= 0.16;

    let dvBonus = 0;
    let healthDelta = 0;
    let scoreAdd = 200;

    if (this.slingshotCorridor === 'close') {
      dvBonus = perfect ? 160 : 90;
      healthDelta = perfect ? -2 : -8;
      scoreAdd = perfect ? 340 : 220;
    } else if (this.slingshotCorridor === 'balanced') {
      dvBonus = perfect ? 110 : 60;
      healthDelta = 0;
      scoreAdd = perfect ? 290 : 200;
    } else {
      dvBonus = 40;
      healthDelta = 2;
      scoreAdd = 175;
    }

    this.deltaV = Math.min(this.deltaVMax, this.deltaV + dvBonus);
    this.healthPct = Math.max(30, Math.min(100, this.healthPct + healthDelta));
    this.telemetryGb += perfect ? 65 : 40;
    this.score += scoreAdd;
    this.milestones.jupiter = true;
    this.legProgress = 0;
    this.phase = 'cruise_uranus';

    this.emit('sfx', 'slingshot');
    this.emit(
      'toast',
      perfect
        ? `Precision Jupiter Slingshot! +${dvBonus} m/s saved, heading to Uranus!`
        : `Jupiter Gravity Assist complete (+${dvBonus} m/s saved)!`
    );
    this.persistBestScore();
    this.emitState();
  }

  public releaseAtmosphericProbe(): void {
    if (this.phase !== 'uranus_probe' || this.probeDeployed) return;
    this.probeDeployed = true;
    this.probeProgress = 0;
    this.probeDataPct = 0;
    this.emit('sfx', 'probe');
    this.emit('toast', 'Atmospheric Probe released! Keep orbiter relay locked!');
    this.emitState();
  }

  public proceedToMoonTour(): void {
    if (this.phase !== 'uranus_probe' || !this.probeFinished) return;
    this.phase = 'uranus_moons';
    this.triggerConcept('icy_moons');
    this.emit('sfx', 'beep');
    this.emitState();
  }

  public startMoonFlyby(moon: 'miranda' | 'ariel', altitude: 'low' | 'standard'): void {
    if (this.phase !== 'uranus_moons' || this.activeMoonFlyby !== 'none') return;
    if (moon === 'miranda' && this.mirandaDone) return;
    if (moon === 'ariel' && this.arielDone) return;

    const dvCost = altitude === 'low' ? 140 : 80;
    const batCost = altitude === 'low' ? 16 : 9;
    this.deltaV = Math.max(40, this.deltaV - dvCost);
    this.batteryPct = Math.max(10, this.batteryPct - batCost);
    this.activeMoonFlyby = moon;
    this.moonFlybyProgress = 0;
    this.moonFlybyBonus = altitude === 'low' ? 160 : 105;

    this.emit('sfx', 'slingshot');
    this.emit(
      'toast',
      `Executing ${altitude === 'low' ? 'Low-Altitude' : 'Standard'} ${
        moon === 'miranda' ? 'Miranda' : 'Ariel'
      } Flyby!`
    );
    this.emitState();
  }

  public skipToPhase(targetPhase: CampaignPhase): void {
    this.screen = 'playing';
    this.mode = 'campaign';
    this.activeConcept = null;
    this.activeChoiceCard = null;
    this.phase = targetPhase;
    if (targetPhase === 'cruise_jupiter') {
      this.milestones.launch = true;
      this.year = 2032.8;
      this.legProgress = 0.45;
    } else if (targetPhase === 'jupiter_slingshot') {
      this.milestones.launch = true;
      this.year = 2035.1;
      this.legProgress = 1;
    } else if (targetPhase === 'cruise_uranus') {
      this.milestones.launch = true;
      this.milestones.jupiter = true;
      this.year = 2039.2;
      this.legProgress = 0.5;
    } else if (targetPhase === 'uranus_probe') {
      this.milestones.launch = true;
      this.milestones.jupiter = true;
      this.milestones.uranus = true;
      this.graphsUnlocked = true;
      this.telemetryGb = Math.max(this.telemetryGb, 220);
      this.year = 2043.6;
    } else if (targetPhase === 'uranus_moons') {
      this.milestones.launch = true;
      this.milestones.jupiter = true;
      this.milestones.uranus = true;
      this.milestones.probe = true;
      this.graphsUnlocked = true;
      this.probeFinished = true;
      this.probeDataPct = 94;
      this.telemetryGb = Math.max(this.telemetryGb, 380);
      this.year = 2044.1;
    } else if (targetPhase === 'mission_complete') {
      this.milestones = { launch: true, jupiter: true, uranus: true, probe: true, moons: true };
      this.graphsUnlocked = true;
      this.telemetryGb = Math.max(this.telemetryGb, 640);
      this.score = Math.max(this.score, 1480);
      this.year = 2044.5;
      this.screen = 'gameover';
    }
    this.recomputeRtgWatts();
    this.emitState();
  }

  private recomputeRtgWatts(): void {
    const elapsedYears = Math.max(0, this.year - this.startYear);
    // Realistic Plutonium-238 decay scaled for tangible 13-year gameplay (~420W -> ~345W)
    const decayFactor = Math.pow(0.5, elapsedYears / 46);
    this.rtgWatts = Math.max(260, this.rtgBaseWatts * decayFactor + this.rtgBonusWatts);
  }

  public step(dtSeconds: number): void {
    const dt = Math.max(0, Math.min(0.25, dtSeconds));

    // Gentle orbital motion even on title screen
    this.mirandaAngle += dt * 0.42;
    this.arielAngle += dt * 0.24;

    if (this.screen !== 'playing') return;

    // Puzzle mode testing animation
    if (this.mode === 'puzzle') {
      if (this.puzzleResult === 'testing') {
        this.puzzleTestProgress += dt * 0.65;
        if (this.puzzleTestProgress >= 1) {
          this.puzzleTestProgress = 1;
          const p = this.getActivePuzzle();
          const okA = Math.abs(this.puzzleParamA - p.targetA) <= p.tolA;
          const okB = Math.abs(this.puzzleParamB - p.targetB) <= p.tolB;
          if (okA && okB) {
            this.puzzleResult = 'success';
            if (!this.completedPuzzles.has(p.id)) {
              this.completedPuzzles.add(p.id);
              this.telemetryGb += 45;
              this.score += 180;
              this.persistBestScore();
            }
            this.emit('sfx', 'milestone');
            this.emit('toast', `${p.title} Solved! +45 Gb Telemetry`);
          } else {
            this.puzzleResult = 'miss';
            this.emit('sfx', 'alert');
            this.emit('toast', 'Trajectory missed the target gate — adjust sliders and retry!');
          }
          this.emitState();
        }
      }
      return;
    }

    // Pause simulation when an educational popup or choice card is open
    if (this.activeConcept || this.activeChoiceCard) return;

    // Slingshot oscillating alignment indicator
    if (this.phase === 'jupiter_slingshot') {
      this.slingshotPhase += dt * 0.46 * this.slingshotDir;
      if (this.slingshotPhase >= 1) {
        this.slingshotPhase = 1;
        this.slingshotDir = -1;
      } else if (this.slingshotPhase <= 0) {
        this.slingshotPhase = 0;
        this.slingshotDir = 1;
      }
      this.emitState();
      return;
    }

    // Uranus local view: orbiter orbits Uranus continuously
    if (this.phase === 'uranus_probe' || this.phase === 'uranus_moons') {
      this.orbiterAngle += dt * 0.58;
      if (this.phase === 'uranus_probe' && this.probeDeployed && !this.probeFinished) {
        this.probeProgress += dt * 0.22;
        const aligned = this.isRelayAligned();
        const dataRate = aligned ? 26 : 9;
        this.probeDataPct = Math.min(100, this.probeDataPct + dt * dataRate);
        this.telemetryGb += dt * (aligned ? 34 : 11);
        if (this.probeProgress >= 1) {
          this.probeProgress = 1;
          this.probeFinished = true;
          this.milestones.probe = true;
          const bonusScore = Math.round(this.probeDataPct * 3.2);
          this.score += bonusScore;
          this.emit('sfx', 'milestone');
          this.emit(
            'toast',
            `Probe descent complete! ${Math.round(this.probeDataPct)}% atmospheric data relayed!`
          );
          this.persistBestScore();
        }
      }

      if (this.phase === 'uranus_moons' && this.activeMoonFlyby !== 'none') {
        this.moonFlybyProgress += dt * 0.34;
        if (this.moonFlybyProgress >= 1) {
          const moon = this.activeMoonFlyby;
          this.activeMoonFlyby = 'none';
          this.moonFlybyProgress = 0;
          if (moon === 'miranda') this.mirandaDone = true;
          if (moon === 'ariel') this.arielDone = true;
          this.telemetryGb += this.moonFlybyBonus;
          this.score += this.moonFlybyBonus * 2;
          this.year += 0.2;
          this.recomputeRtgWatts();
          this.emit('sfx', 'milestone');
          this.emit(
            'toast',
            `${moon === 'miranda' ? 'Miranda' : 'Ariel'} flyby complete! +${this.moonFlybyBonus} Gb science!`
          );

          if (this.mirandaDone && this.arielDone) {
            this.milestones.moons = true;
            this.phase = 'mission_complete';
            this.screen = 'gameover';
            this.score += Math.round(this.batteryPct * 2 + this.healthPct * 3);
            this.persistBestScore();
            this.emit('sfx', 'milestone');
          }
        }
      }
      this.emitState();
      return;
    }

    // Cruise phases
    if (this.phase === 'cruise_jupiter' || this.phase === 'cruise_uranus') {
      if (this.pausedByUser) return;
      const win = this.getSelectedWindow();
      const legDurationSimSec = this.phase === 'cruise_jupiter' ? 11.5 : 15.0;
      const legYears =
        this.phase === 'cruise_jupiter' ? win.travelYears * 0.32 : win.travelYears * 0.68;

      const stepProg = (dt * this.speedMultiplier) / legDurationSimSec;
      this.legProgress = Math.min(1, this.legProgress + stepProg);
      this.year += stepProg * legYears;
      this.recomputeRtgWatts();

      // Battery charge/discharge from RTG power budget
      const netW = this.getNetPowerWatts();
      this.batteryPct = Math.max(
        5,
        Math.min(100, this.batteryPct + (netW * 0.045) * dt * this.speedMultiplier)
      );
      // Science allocation generates passive cruise telemetry if battery > 12%
      if (this.batteryPct > 12) {
        this.telemetryGb += (this.powerAlloc.science / 100) * 2.2 * dt * this.speedMultiplier;
      } else {
        this.healthPct = Math.max(25, this.healthPct - 2.2 * dt * this.speedMultiplier);
      }

      // Check cruise choice cards
      const legKey = this.phase === 'cruise_jupiter' ? 'jupiter' : 'uranus';
      for (const card of CRUISE_EVENT_CARDS) {
        if (
          card.leg === legKey &&
          !this.triggeredCards.has(card.id) &&
          this.legProgress >= card.triggerProgress
        ) {
          this.triggeredCards.add(card.id);
          this.activeChoiceCard = card;
          this.emit('sfx', 'alert');
          this.emitState();
          return;
        }
      }

      // Check leg completion
      if (this.legProgress >= 1) {
        if (this.phase === 'cruise_jupiter') {
          this.phase = 'jupiter_slingshot';
          this.triggerConcept('gravity_assist');
          this.emit('toast', 'Approaching Jupiter! Prepare Gravity Assist Slingshot.');
        } else {
          this.phase = 'uranus_probe';
          this.milestones.uranus = true;
          this.graphsUnlocked = true;
          this.telemetryGb += 120;
          this.score += 360;
          this.persistBestScore();
          this.emit('sfx', 'milestone');
          this.emit(
            'toast',
            'Uranus Orbit Achieved! +120 Gb Telemetry Boost — Atmospheric Graphs UNLOCKED!'
          );
          this.triggerConcept('atmospheric_probe');
        }
      }
      this.emitState();
    }
  }
}
