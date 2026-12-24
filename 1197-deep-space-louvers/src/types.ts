export type GameScreen = 'title' | 'playing' | 'paused' | 'gameover';
export type BayId = 'computer' | 'science' | 'comms';
export type PhaseId = 'tutorial' | 'jupiter' | 'hibernation' | 'pluto';
export type FaultType = 'jammed_louver' | 'sensor_drift';

export interface BayState {
  id: BayId;
  name: string;
  shortName: string;
  temp: number;           // Actual internal temperature in °C
  displayedTemp: number;  // Shown temperature (drifts during sensor_drift fault)
  louverStep: number;     // 0 (closed) to 4 (100% open)
  louverAngle: number;    // Smoothed 0..1 visual angle
  boostTimer: number;     // Remaining seconds of reserve battery heater boost
  baseHeat: number;       // Steady electronics + RTG heat (W-equivalent)
  eventHeatDelta: number; // Extra heat from science bursts or eclipse chill
  fault: FaultState | null;
}

export interface RhuState {
  id: string;
  label: string;
  bayId: BayId | null; // null = parked in RTG Dock
}

export interface FaultState {
  type: FaultType;
  bayId: BayId;
  stepIndex: number; // 0..2
  resolved: boolean;
}

export interface ConceptCard {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  takeaway: string;
}

export interface DiagnosticScript {
  type: FaultType;
  title: string;
  description: string;
  steps: {
    label: string;
    detail: string;
    actionLabel: string;
  }[];
}

export interface MissionPhaseEvent {
  startRatio: number; // 0..1 of phase duration
  endRatio: number;
  tag: string;
  label: string;
  tone: 'neutral' | 'cold' | 'hot';
  ambientDelta: number;
  bayHeatDeltas: Partial<Record<BayId, number>>;
  conceptId?: string;
}

export interface PhaseConfig {
  id: PhaseId;
  name: string;
  shortName: string;
  durationSec: number;
  startAu: number;
  endAu: number;
  baseAmbientTemp: number;
  introConceptId: string;
  events: MissionPhaseEvent[];
  faultTrigger?: {
    atRatio: number;
    bayId: BayId;
    type: FaultType;
  };
}

export interface TutorialProgress {
  adjustedLouver: boolean;
  movedRhu: boolean;
  toggledHeatmap: boolean;
  usedBoost: boolean;
}

export interface EngineeringReport {
  victory: boolean;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  score: number;
  optimalPercent: number;
  louverMoves: number;
  batteryPercent: number;
  faultsFixed: number;
  summary: string;
  detail: string;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    phase: PhaseId;
    phaseProgress: number;
    distanceAu: number;
    ambientTemp: number;
    battery: number;
    integrity: number;
    heatmap: boolean;
    louverMoves: number;
    bays: Record<BayId, { temp: number; louverStep: number; rhuCount: number; fault: FaultType | null }>;
    player: { x: number; y: number };
    lives: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(skipTutorial?: boolean): void;
  setLouver(bayId: BayId, step: number): void;
  moveRhu(rhuId: string, bayId: BayId | null): void;
  toggleHeatmap(): void;
  activateBoost(bayId: BayId): boolean;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
