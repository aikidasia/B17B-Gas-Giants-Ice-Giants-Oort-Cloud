export type MoonId = 'iapetus' | 'mimas' | 'hyperion';

export type BinId = 'dust_ice' | 'impact_ocean' | 'chaotic_tumble';

export type ToolId = 'spectroscopy' | 'tidal_sensor' | 'thermal_imager';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface SpecimenClue {
  id: string;
  moonId: MoonId;
  correctBin: BinId;
  shortLabel: string;
  observation: string;
  spectroReadout: string;
  tidalReadout: string;
  thermalReadout: string;
}

export interface MoonProfile {
  id: MoonId;
  name: string;
  nickname: string;
  spriteKey: string;
  correctBin: BinId;
  accentHex: string;
  accentNum: number;
  summary: string;
  realScience: string;
  vocabTerm: string;
  vocabDefinition: string;
  rewindHint: string;
}

export interface BinConfig {
  id: BinId;
  moonId: MoonId;
  title: string;
  shortTitle: string;
  subtitle: string;
  shortcutKey: string;
  colorHex: string;
  colorNum: number;
  darkBgNum: number;
  iconSymbol: string;
}

export interface DetectiveTool {
  id: ToolId;
  name: string;
  shortName: string;
  unlockSorts: number;
  icon: string;
  realWorldSummary: string;
  inGameEffect: string;
  vocabTerm: string;
  vocabDefinition: string;
}

export interface VocabularyEntry {
  term: string;
  plainDefinition: string;
  moonTag: string;
}

export interface DetectiveRank {
  title: string;
  minScore: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  totalSorted: number;
  discoveredMoons: MoonId[];
}

export interface HudSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  sortedCount: number;
  shiftGoal: number;
  endlessMode: boolean;
  rankTitle: string;
  unlockedTools: ToolId[];
  tutorialStep: number; // 0 = done, 1..3 = active steps
  muted: boolean;
  isCoarsePointer: boolean;
  paused: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    streak: number;
    multiplier: number;
    sortedCount: number;
    tutorialStep: number;
    activeSpecimens: number;
    unlockedTools: ToolId[];
    player: { x: number; y: number; rank: string };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  sortFrontTo(binId: BinId): boolean;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
