export type Classification = 'planet' | 'dwarf_planet' | 'small_body' | 'moon';

export type MiniLabType = 'haumea_spin' | 'sedna_orbit' | null;

export interface IauCriteria {
  orbitsSun: boolean;
  isRound: boolean;
  clearedOrbit: boolean;
}

export interface Specimen {
  id: string;
  code: string;
  name: string;
  spriteKey: string;
  tier: 1 | 2 | 3;
  region: string;
  distanceAu: string;
  diameterKm: string;
  orbitPeriod: string;
  shapeLabel: string;
  laneLabel: string;
  clue: string;
  funFact: string;
  criteria: IauCriteria;
  classification: Classification;
  stampLabel: string;
  rewardRep: number;
  hasDebrisLane: boolean;
  orbitsHostBody?: string;
  accentColor: number;
  accentHex: string;
  conceptTrigger?: string;
  miniLab?: MiniLabType;
}

export interface ConceptEntry {
  id: string;
  term: string;
  kicker: string;
  summary: string;
  analogy: string;
}

export interface TierInfo {
  tier: 1 | 2 | 3;
  title: string;
  shortName: string;
  description: string;
}

export interface SaveData {
  schemaVersion: number;
  reputation: number;
  catalogedIds: string[];
  seenConcepts: string[];
  completedLabs: string[];
  tutorialDone: boolean;
  currentIndex: number;
  correctFirstTry: number;
  totalAttempts: number;
}

export type GameScreen = 'title' | 'playing' | 'minilab' | 'complete';

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    tier: number;
    currentSpecimenId: string | null;
    catalogedCount: number;
    totalSpecimens: number;
    activeLab: MiniLabType;
    player: { x: number; y: number; reputation: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(skipTutorial?: boolean): void;
  openMiniLab(lab: Exclude<MiniLabType, null>): void;
  completeCurrentLab(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
