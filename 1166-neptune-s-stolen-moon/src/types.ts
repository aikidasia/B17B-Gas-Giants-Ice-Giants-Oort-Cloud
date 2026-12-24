export type GamePhase = 'capture' | 'surface' | 'tidal';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface UpgradeState {
  sensorLevel: number; // 0 = base, 1 = Long-Range Radar, 2 = Deep Cryo-Scanner
  solarLevel: number;  // 0 = base, 1 = Unfurled Solar Sails, 2 = Quantum Photon Sails
}

export interface SaveData {
  schemaVersion: number;
  dataPoints: number;
  score: number;
  highScore: number;
  captureCompleted: boolean;
  streaksScannedTotal: number;
  rocheReached: boolean;
  unlockedChapters: number[];
  seenConcepts: string[];
  tutorialCompleted: boolean;
  upgrades: UpgradeState;
}

export interface ChapterInfo {
  id: number;
  title: string;
  subtitle: string;
  body: string;
  keyTerm: string;
  termDefinition: string;
}

export interface ConceptDialog {
  id: string;
  badge: string;
  title: string;
  body: string;
  term: string;
  definition: string;
}

export interface GlossaryTerm {
  term: string;
  plain: string;
}

export interface UpgradeItem {
  key: 'sensorLevel' | 'solarLevel';
  level: number;
  name: string;
  cost: number;
  description: string;
  realWorldNote: string;
}

export interface GameHandleState {
  screen: ScreenMode;
  phase: GamePhase;
  score: number;
  dataPoints: number;
  lives: number;
  hull: number;
  energy: number;
  streaksScanned: number;
  streaksTarget: number;
  chaptersUnlocked: number;
  captureCompleted: boolean;
  rocheReached: boolean;
  modalOpen: boolean;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  switchPhase(phase: GamePhase): void;
  dismissModal(): void;
  launchBinary(angleDeg?: number, speed?: number): void;
  runTidalProjection(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
