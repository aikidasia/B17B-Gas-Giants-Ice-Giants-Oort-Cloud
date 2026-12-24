export type ViewMode = 'equatorial' | 'polar';
export type ScreenState = 'title' | 'playing' | 'victory';
export type StormState = 'stable' | 'split' | 'dormant';

export interface SimParams {
  /** 0-100: planetary rotation shear (optimal ~42-68) */
  coriolis: number;
  /** 0-100: internal convective heat upwelling (optimal ~42-68) */
  heatUpwelling: number;
  /** 0-100: ammonia-cloud deck altitude/pressure (optimal ~38-66) */
  cloudAltitude: number;
}

export interface VocabEntry {
  id: string;
  term: string;
  definition: string;
  fact: string;
}

export interface ExplanationContent {
  id: 'polar_octagon' | 'thermal_surge' | 'vortex_collapse';
  tag: string;
  title: string;
  body: string;
  actionTip: string;
  fact: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  taskText: string;
  highlightControl?: 'coriolis' | 'heat' | 'altitude' | 'view';
  isComplete: (ctx: TutorialCheckContext) => boolean;
}

export interface TutorialCheckContext {
  params: SimParams;
  view: ViewMode;
  coriolisMoved: boolean;
  heatMoved: boolean;
  altitudeMoved: boolean;
  polarVisited: boolean;
}

export interface MissionScenario {
  id: number;
  title: string;
  shortDesc: string;
  targetStability: number;
  holdDuration: number;
  requirePolarVisit?: boolean;
  scriptedSurgeAt?: number;
  scriptedCollapseAt?: number;
  enableRandomEvents?: boolean;
  completeBody: string;
  completeFact: string;
}

export interface SimStateSnapshot {
  screen: ScreenState;
  view: ViewMode;
  paused: boolean;
  score: number;
  missionIndex: number;
  missionProgress: number; // 0..1
  allMissionsComplete: boolean;
  params: SimParams;
  stormState: StormState;
  stability: number; // 0..100
  jetStability: number; // 0..100
  grsStability: number; // 0..100
  polarStability: number; // 0..100
  twinOffset: number; // 0 = merged, 1 = fully split
  grsScale: number; // 0.35..1.15
  grsSpinRate: number;
  polarDrift: number; // 0 = crisp octagon, 1 = scattered
  pressureReboundFlash: number; // 0..1
  reignitionFlash: number; // 0..1
  surgeFlash: number; // 0..1
  otherViewAlert: boolean;
  otherViewAlertReason: string;
  statusMessage: string;
  statusLevel: 'ok' | 'surge' | 'dormant';
  tutorialActive: boolean;
  tutorialStep: number;
  elapsed: number;
  mergesCompleted: number;
  reignitionsCompleted: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    view: ViewMode;
    stormState: StormState;
    stability: number;
    missionIndex: number;
    tutorialActive: boolean;
    params: SimParams;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(skipTutorial?: boolean): void;
  setView(view: ViewMode): void;
  setParams(partial: Partial<SimParams>): void;
  triggerReignition(): void;
  triggerThermalSurge(): void;
  triggerVortexCollapse(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
