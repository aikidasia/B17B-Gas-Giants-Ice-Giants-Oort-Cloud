export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type VoyagePhase =
  | 'title'
  | 'tutorial'
  | 'concept_popup'
  | 'transit'
  | 'calibrating'
  | 'dossier'
  | 'retry'
  | 'victory';

export type CarrierBand = 0 | 1 | 2; // 0 = L-Band (Top), 1 = X-Band (Mid), 2 = Ka-Band (Bottom)

export interface GlossaryItem {
  term: string;
  plainDefinition: string;
}

export interface MilestoneData {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  lightTimeLabel: string;
  lightTimeMinutes: number;
  auDistance: string;
  kmDistance: string;
  spriteKey: string;
  spritePath: string;
  accentColor: string;
  displayScale: number;
  /** Transit distance units from previous milestone */
  legDistance: number;
  /** Calibration settings */
  syncHitsRequired: number;
  needleSpeed: number; // cycles per second across [0, 1]
  targetWidth: number; // fraction of bar [0.14 .. 0.30]
  requireBandLock: boolean;
  /** Educational Dossier Content */
  probeName: string;
  probeAgency: string;
  probeFact: string;
  scienceHighlight: string;
  realWorldConnection: string;
  glossary: GlossaryItem;
}

export interface ConceptPopupData {
  id: string;
  badge: string;
  title: string;
  summary: string;
  keyTerm: string;
  keyTermMeaning: string;
  tip: string;
}

export interface PersistentSave {
  schemaVersion: number;
  highScore: number;
  unlockedMilestones: string[];
  bestCompletedCount: number;
}

export interface CalibrationState {
  active: boolean;
  milestoneIndex: number;
  needlePos: number; // 0..1
  needleDir: 1 | -1;
  targetStart: number; // 0..1
  targetEnd: number; // 0..1
  requiredBand: CarrierBand;
  requireBandLock: boolean;
  hitsCompleted: number;
  hitsRequired: number;
  misses: number;
  maxMisses: number;
  snrDb: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: VoyagePhase;
  score: number;
  legScore: number;
  highScore: number;
  lives: number;
  fuel: number; // 0..100
  speedFactor: number; // 0..1.5
  milestoneIndex: number;
  milestoneName: string;
  legProgress: number; // 0..1
  currentLightTimeMin: number;
  currentAu: number;
  dsnUnlocked: boolean;
  snrDb: number;
  player: {
    x: number;
    y: number;
    band: CarrierBand;
    boosting: boolean;
  };
  calibration: CalibrationState;
  unlockedCount: number;
  totalMilestones: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  triggerAction(): void;
  setBand(band: CarrierBand): void;
  jumpToMilestone(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
