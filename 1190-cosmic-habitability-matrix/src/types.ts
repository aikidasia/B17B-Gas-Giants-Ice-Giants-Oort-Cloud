export type WorldId = 'mars' | 'europa' | 'enceladus' | 'titan' | 'venus';

export type ProbeTypeId =
  | 'orbiter'
  | 'lander'
  | 'spectrometer'
  | 'radar'
  | 'rtg_lab'
  | 'cryo_sub';

export type ConceptId =
  | 'solvent'
  | 'chnops'
  | 'energy_gradient'
  | 'transit_window'
  | 'spectroscopy'
  | 'peer_review'
  | 'radiation_shielding'
  | 'ice_radar'
  | 'tidal_heating'
  | 'extremophiles';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type AccessDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface HabitabilityScores {
  solvent: number;
  chnops: number;
  energy: number;
}

export interface WorldConfig {
  id: WorldId;
  name: string;
  subtitle: string;
  spritePath: string;
  accessDifficulty: AccessDifficulty;
  transitYears: number;
  hazardChance: number;
  hazardName: string;
  hazardDesc: string;
  trueScores: HabitabilityScores;
  initialEstimates: HabitabilityScores;
  solventNote: string;
  chnopsNote: string;
  energyNote: string;
  pros: string[];
  cons: string[];
  accentColor: string;
}

export interface ProbeConfig {
  id: ProbeTypeId;
  name: string;
  venusName?: string;
  cost: number; // in $M
  repRequired: number;
  confidencePerYear: number;
  solventBoost: number;
  chnopsBoost: number;
  energyBoost: number;
  bonusWorlds: WorldId[];
  hazardImmune?: boolean;
  shortTag: string;
  description: string;
  unlockConcept?: ConceptId;
}

export interface ActiveProbe {
  uid: string;
  typeId: ProbeTypeId;
  worldId: WorldId;
  launchYear: number;
  transitRemaining: number;
  status: 'transit' | 'active' | 'damaged';
  damagedYears: number;
}

export interface BreakthroughDef {
  id: string;
  worldId: WorldId;
  title: string;
  summary: string;
  minConfidence: number;
  requiredProbe?: ProbeTypeId;
  repReward: number;
  scoreReward: number;
  budgetBonus: number;
}

export interface WorldState {
  id: WorldId;
  confidence: number; // 0..100
  discovered: HabitabilityScores;
  probes: ActiveProbe[];
  publishedBreakthroughs: string[];
  readyBreakthroughs: string[];
  activeHazard: string | null;
}

export interface ConceptDef {
  id: ConceptId;
  term: string;
  plainDefinition: string;
  whyItMatters: string;
  realWorldExample: string;
}

export interface TutorialStep {
  kicker: string;
  title: string;
  body: string;
  tip: string;
}

export interface YearReport {
  yearCompleted: number;
  arrivals: string[];
  dataHighlights: string[];
  newBreakthroughs: string[];
  hazards: string[];
  nextBudget: number;
}

export interface GameState {
  screen: ScreenMode;
  year: number;
  maxYears: number;
  budget: number; // $M available this year
  reputation: number; // 0..100
  score: number;
  bestScore: number;
  selectedWorldId: WorldId;
  worlds: Record<WorldId, WorldState>;
  tutorialOpen: boolean;
  tutorialStep: number;
  tutorialCompleted: boolean;
  seenConcepts: ConceptId[];
  activeConceptPopup: ConceptId | null;
  yearReport: YearReport | null;
  glossaryOpen: boolean;
  muted: boolean;
  totalProbesLaunched: number;
  totalBreakthroughs: number;
  hazardsSurvived: number;
  hasSavedCampaign: boolean;
  toastText: string | null;
}

export interface SavePayload {
  schemaVersion: number;
  year: number;
  budget: number;
  reputation: number;
  score: number;
  selectedWorldId: WorldId;
  worlds: Record<WorldId, WorldState>;
  tutorialCompleted: boolean;
  seenConcepts: ConceptId[];
  totalProbesLaunched: number;
  totalBreakthroughs: number;
  hazardsSurvived: number;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    year: number;
    budget: number;
    reputation: number;
    selectedWorldId: WorldId;
    player: { world: WorldId; year: number; budget: number; reputation: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(skipTutorial?: boolean): void;
  advanceYear(): void;
  deployProbe(worldId: WorldId, probeId: ProbeTypeId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
