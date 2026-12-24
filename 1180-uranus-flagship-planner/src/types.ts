export type ScreenState = 'title' | 'playing' | 'gameover';

export type GameMode = 'campaign' | 'puzzle';

export type CampaignPhase =
  | 'tutorial_welcome'
  | 'tutorial_window'
  | 'tutorial_rtg'
  | 'launch_planning'
  | 'cruise_jupiter'
  | 'jupiter_slingshot'
  | 'cruise_uranus'
  | 'uranus_probe'
  | 'uranus_moons'
  | 'mission_complete';

export interface LaunchWindowOption {
  id: string;
  year: number;
  name: string;
  tag: string;
  travelYears: number;
  deltaVCost: number;
  startingRtgWatts: number;
  jupiterAngleDeg: number;
  earthAngleDeg: number;
  uranusAngleDeg: number;
  recommended: boolean;
  summary: string;
}

export interface EducationalConcept {
  id: string;
  term: string;
  tag: string;
  title: string;
  plainExplanation: string;
  realWorldNote: string;
}

export interface ChoiceEffect {
  battery?: number;
  deltaV?: number;
  rtgBonus?: number;
  health?: number;
  telemetry?: number;
  score?: number;
}

export interface ChoiceOption {
  id: string;
  label: string;
  description: string;
  badges: Array<{ text: string; tone: 'pos' | 'neg' | 'gold' }>;
  effect: ChoiceEffect;
  outcomeToast: string;
}

export interface CruiseEventCard {
  id: string;
  leg: 'jupiter' | 'uranus';
  triggerProgress: number; // 0..1 within that leg
  title: string;
  description: string;
  options: ChoiceOption[];
}

export interface ManeuverPuzzle {
  id: string;
  index: number;
  title: string;
  view: 'solar' | 'uranus';
  goalText: string;
  hintText: string;
  paramALabel: string;
  paramAMin: number;
  paramAMax: number;
  paramADefault: number;
  paramAUnit: string;
  paramBLabel: string;
  paramBMin: number;
  paramBMax: number;
  paramBDefault: number;
  paramBUnit: string;
  targetA: number;
  targetB: number;
  tolA: number;
  tolB: number;
  successNote: string;
}

export interface PowerAllocation {
  navPropulsion: number; // watts
  science: number;       // watts
  heaters: number;       // watts
}

export interface MissionSnapshot {
  screen: ScreenState;
  mode: GameMode;
  phase: CampaignPhase;
  year: number;
  score: number;
  bestScore: number;
  telemetryGb: number;
  rtgWatts: number;
  rtgMaxWatts: number;
  batteryPct: number;
  deltaV: number;
  deltaVMax: number;
  healthPct: number;
  speedMultiplier: number; // 0 = paused, 1 = normal, 2 = fast
  selectedWindowId: string;
  powerAlloc: PowerAllocation;
  netPowerWatts: number;
  legProgress: number; // 0..1 along current leg
  slingshotCorridor: 'close' | 'balanced' | 'wide';
  slingshotPhase: number; // 0..1 oscillating alignment gauge
  graphsUnlocked: boolean;
  probeDataPct: number;
  probeDeployed: boolean;
  probeFinished: boolean;
  probeProgress: number; // 0..1 descent into Uranus
  orbiterAngle: number; // radians in Uranus local view
  mirandaAngle: number;
  arielAngle: number;
  relayAligned: boolean;
  mirandaDone: boolean;
  arielDone: boolean;
  activeMoonFlyby: 'none' | 'miranda' | 'ariel';
  moonFlybyProgress: number;
  activeConcept: EducationalConcept | null;
  activeChoiceCard: CruiseEventCard | null;
  completedPuzzles: string[];
  activePuzzleIndex: number;
  puzzleParamA: number;
  puzzleParamB: number;
  puzzleResult: 'idle' | 'testing' | 'success' | 'miss';
  puzzleTestProgress: number;
  milestones: {
    launch: boolean;
    jupiter: boolean;
    uranus: boolean;
    probe: boolean;
    moons: boolean;
  };
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    phase: CampaignPhase;
    mode: GameMode;
    year: number;
    telemetryGb: number;
    graphsUnlocked: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startCampaign(): void;
  openLab(): void;
  skipToPhase(phase: CampaignPhase): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
