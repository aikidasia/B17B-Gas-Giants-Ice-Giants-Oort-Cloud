export type GameScreen = 'title' | 'playing' | 'gameover';
export type GameMode = 'campaign' | 'sandbox';
export type ViewMode = 'split' | 'top' | 'side';

export interface SimParams {
  spinRate: number;   // 10..100 (RPM scale)
  shear: number;      // 10..100 (% differential velocity)
  viscosity: number;  // 10..100 (cP damping scale)
}

export interface WaveAnalysis {
  rawMode: number;          // continuous wavenumber estimate (2.0..9.0)
  detectedSides: number;    // nearest integer polygon (3..8) or 0 if circular/chaotic
  targetSides: number | null;
  coherence: number;        // 0..1 wave sharpness/stability
  matchScore: number;       // 0..1 alignment with active target (or integer mode in sandbox)
  amplitude: number;        // 0..1 normalized radial wave amplitude
  turbulence: number;       // 0..1 chaotic noise when viscosity is too low for shear
  rossbyNumber: number;     // Ro ≈ shear / spin
  reynoldsNumber: number;   // Re ≈ shear / viscosity (scaled)
  ekmanNumber: number;      // Ek ≈ viscosity / spin
  lockProgress: number;     // 0..1 fills when matchScore >= threshold
  isLocked: boolean;
  hint: string;
}

export interface FieldNote {
  id: string;
  milestoneId: string;
  sides: number;
  title: string;
  subtitle: string;
  summary: string;
  realWorldFact: string;
  labConnection: string;
}

export interface ConceptCard {
  id: string;
  term: string;
  plainDefinition: string;
  whyItMatters: string;
  tryThis: string;
}

export interface MilestoneConfig {
  id: string;
  index: number;
  shortLabel: string;
  title: string;
  atmosphereLabel: string;
  targetSides: number;
  targetParams: SimParams;
  startParams: SimParams;
  tolerance: {
    spin: number;
    shear: number;
    viscosity: number;
  };
  conceptId: string;
  fieldNote: FieldNote;
}

export interface TutorialStep {
  kicker: string;
  title: string;
  body: string;
  calloutTitle: string;
  calloutText: string;
}

export interface SaveData {
  schemaVersion: number;
  completedMilestones: string[];
  seenConcepts: string[];
  tutorialSeen: boolean;
  highScore: number;
  lastMilestoneIndex: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    mode: GameMode;
    viewMode: ViewMode;
    score: number;
    lives: number;
    milestoneIndex: number;
    targetSides: number | null;
    detectedSides: number;
    coherence: number;
    matchScore: number;
    lockProgress: number;
    isLocked: boolean;
    completedMilestones: string[];
    params: SimParams;
    player: { x: number; y: number; active: boolean };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setParams(partial: Partial<SimParams>): void;
  startCampaign(skipTutorial?: boolean): void;
  startSandbox(): void;
  selectMilestone(index: number): void;
  setViewMode(view: ViewMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
