export type ScreenState = 'title' | 'playing' | 'gameover';

export type InstrumentId = 'magnetometer' | 'gravity' | 'thrusters';

export type ScienceNodeKind = 'aurora' | 'dynamo' | 'gravity';

export type ConceptId =
  | 'metallic_hydrogen'
  | 'magnetosphere'
  | 'radiation_belts'
  | 'polar_auroras'
  | 'fuzzy_core'
  | 'circuit_vault';

export interface ScienceNode {
  id: string;
  kind: ScienceNodeKind;
  angle: number;        // Radians around Jupiter (0 = right equator, -PI/2 = North Pole, PI/2 = South Pole)
  radius: number;       // World units from Jupiter center
  scanned: boolean;
  scanProgress: number; // 0..1
  pulsePhase: number;
  label: string;
  value: number;
}

export interface InstrumentState {
  magnetometer: boolean; // true = nominal, false = degraded
  gravity: boolean;
  thrusters: boolean;
}

export interface HudSnapshot {
  screen: ScreenState;
  score: number;
  hull: number;          // 0..100
  radiation: number;     // 0..100
  mapProgress: number;   // 0..100
  nodesMapped: number;
  totalNodes: number;
  phase: number;         // 1..3
  phaseName: string;
  depthKm: number;       // Positive = altitude above clouds, Negative = cutaway scan depth down to -15000 km
  velocityKms: number;
  instruments: InstrumentState;
  overchargeSec: number;
  puzzlesSolved: number;
  discoveredConcepts: ConceptId[];
  inRadiationBelt: boolean;
  inSafePlungeGap: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: { x: number; y: number; radius: number; angle: number };
    hull: number;
    radiation: number;
    mapProgress: number;
    phase: number;
    puzzlesSolved: number;
    discoveredCount: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(skipTutorial?: boolean): void;
  openPuzzle(inst?: InstrumentId): void;
  triggerScan(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
