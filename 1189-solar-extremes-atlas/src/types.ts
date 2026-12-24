export type WorldId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'moon'
  | 'pluto'
  | 'ceres'
  | 'triton';

export interface WorldInfo {
  id: WorldId;
  name: string;
  category: string;
  sprite: string;
  accent: string;
  shortTag: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  analogy: string;
}

export interface DimensionCard {
  worldId: WorldId;
  clue: string;
  exactValue: number;
  displayValue: string;
  gaugeRatio: number; // 0.05 to 1.0 visual gauge fill
  funFact: string;
}

export type DiagramType =
  | 'greenhouse'
  | 'density'
  | 'rotation'
  | 'mountain'
  | 'canyon'
  | 'gravity'
  | 'pressure'
  | 'orbit'
  | 'tilt'
  | 'escape';

export interface CausalMechanism {
  title: string;
  subtitle: string;
  diagramType: DiagramType;
  scientistNotes: string; // supports [[termId|Label]] glossary tags
  realWorldConnection: string;
}

export interface DimensionConfig {
  id: string;
  index: number; // 1..10
  title: string;
  question: string;
  lowLabel: string;
  highLabel: string;
  unit: string;
  curatorTool: string;
  introPopup: {
    kicker: string;
    title: string;
    body: string; // supports [[termId|Label]]
    tip: string;
  };
  cards: DimensionCard[];
  mechanism: CausalMechanism;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface SaveState {
  schemaVersion: number;
  unlockedDimensions: string[];
  seenIntros: string[];
  tutorialCompleted: boolean;
  score: number;
  streak: number;
  bestStreak: number;
  energy: number;
  currentDimensionIndex: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: {
      dimensionIndex: number;
      dimensionId: string;
      unlockedCount: number;
      streak: number;
      energy: number;
      tutorialStep: number;
      placedCount: number;
      requiredCount: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  openDossier(): void;
  selectDimension(index: number): void;
  autoSolveCurrent(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
