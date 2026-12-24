export type GameMode = 'convection' | 'barycenter' | 'atmosphere';
export type ScreenState = 'title' | 'playing' | 'gameover';

export interface FieldLog {
  id: string;
  title: string;
  mode: GameMode;
  unlockHint: string;
  fact: string;
  vocabTerm: string;
  vocabDef: string;
}

export interface ConceptBriefing {
  id: string;
  kicker: string;
  title: string;
  body: string;
  term: string;
  definition: string;
  buttonLabel: string;
}

export interface TutorialStep {
  kicker: string;
  title: string;
  body: string;
  term: string;
  definition: string;
}

export interface ConvectionCell {
  id: number;
  cx: number; // normalized [-1, 1] inside heart
  cy: number;
  radius: number;
  vertices: Array<{ x: number; y: number }>;
  stability: number; // 0..100
  stabilized: boolean;
  phase: number;
  tempK: number;
}

export interface MountainBlock {
  id: number;
  name: string;
  x: number; // normalized [-1, 1] inside heart
  y: number;
  vx: number;
  vy: number;
  scale: number;
  rot: number;
  dragging: boolean;
}

export interface ConvectionState {
  heatFlux: number;       // 0..100 (optimal 48..78)
  iceDepth: number;       // 0..100 (optimal 45..80)
  sublimation: number;    // 0..100 (optimal 30..65)
  health: number;         // 0..100
  freezeProgress: number; // 0..100 (100 => Glacial Freeze)
  rayleighNumber: number; // display value
  stabilizedCount: number;
  selectedCellId: number;
  mountainInspected: boolean;
  cells: ConvectionCell[];
  mountains: MountainBlock[];
}

export interface BarycenterState {
  distanceKm: number;     // 6000..30000 (real: 19591)
  massRatioPct: number;   // 1..35 (real: 12.2)
  barycenterKm: number;   // computed distance from Pluto center
  outsidePluto: boolean;  // barycenterKm > 1188
  orbitAngle: number;
  surveyLocked: boolean;
  draggingCharon: boolean;
}

export interface AtmosphereLayer {
  id: string;
  name: string;
  altMin: number;
  altMax: number;
  uvMin: number;
  uvMax: number;
  color: string;
  decoded: boolean;
  scanProgress: number; // 0..100
  summary: string;
}

export interface AtmosphereState {
  altitudeKm: number;     // 0..200
  uvFilterNm: number;     // 150..450
  activeLayerId: string | null;
  layers: AtmosphereLayer[];
}

export interface SaveData {
  schemaVersion: number;
  unlockedLogs: string[];
  seenBriefings: string[];
  tutorialCompleted: boolean;
  highScore: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    mode: GameMode;
    score: number;
    lives: number;
    player: {
      mode: GameMode;
      heatFlux: number;
      iceDepth: number;
      stabilizedCells: number;
      unlockedLogs: number;
      freezeProgress: number;
      barycenterOutside: boolean;
      decodedLayers: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setMode(mode: GameMode): void;
  triggerFreezeTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
