export type GameScreen = 'title' | 'playing' | 'gameover';

export type GamePhase = 1 | 2 | 3;

export type ConceptId =
  | 'orbital_residuals'
  | 'gravitational_perturbation'
  | 'triangulation'
  | 'supersonic_winds'
  | 'great_dark_spot';

export interface ResidualPoint {
  id: number;
  year: number;
  angleDeg: number;
  residualArcsec: number;
  pullDirectionDeg: number;
  inspected: boolean;
  label: string;
}

export interface WindBand {
  id: number;
  name: string;
  latMin: number; // -1 (north) to +1 (south) normalized on planet disc
  latMax: number;
  speedKmh: number;
  direction: 1 | -1; // -1 = retrograde westward, 1 = prograde eastward
  measured: boolean;
  fact: string;
}

export interface DarkSpotEntity {
  id: number;
  normX: number; // -0.65 to 0.65 relative to Neptune radius
  normY: number; // -0.55 to 0.55
  driftSpeed: number;
  scanned: boolean;
  lifePhase: number;
  name: string;
}

export interface SimulationState {
  screen: GameScreen;
  phase: GamePhase;
  score: number;
  bestScore: number;
  lives: number;
  // True hidden Neptune parameters (randomized each new simulation)
  trueLongitudeDeg: number;
  trueMassEarth: number;
  // Phase 1 player estimates
  predictedLongitudeDeg: number;
  predictedMassEarth: number;
  fitPercent: number;
  inspectedCount: number;
  totalWiggles: number;
  // Phase 2 telescope
  telescopeLonDeg: number;
  telescopeLatOffset: number; // -1 to +1
  neptuneFound: boolean;
  angularErrorDeg: number;
  // Phase 3 atmosphere
  probeX: number; // normalized -1..1 on Neptune disc
  probeY: number;
  bandsMeasured: number;
  spotsScanned: number;
  currentBandName: string;
  currentWindKmh: number;
  // Tracking
  tutorialCompleted: boolean;
  seenConcepts: ConceptId[];
  player: {
    longitude: number;
    mass: number;
    probeX: number;
    probeY: number;
  };
}

export interface GameHandle {
  state: SimulationState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startExpedition(): void;
  resetSimulation(): void;
  setPhase(phase: GamePhase): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
