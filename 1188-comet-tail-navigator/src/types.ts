export type GameScreen = 'title' | 'playing' | 'gameover';

export type OrbitalPhase = 'inbound' | 'perihelion' | 'outbound' | 'aphelion';

export type ConceptId =
  | 'ion_tail'
  | 'dust_tail'
  | 'solar_wind'
  | 'photon_pressure'
  | 'coma_spectra'
  | 'perihelion'
  | 'outbound_tails'
  | 'solar_flare';

export interface ScienceConcept {
  id: ConceptId;
  tag: string;
  title: string;
  plainExplanation: string;
  realWorldConnection: string;
}

export interface SpectrumMolecule {
  formula: string;
  name: string;
  color: number;
  fact: string;
}

export interface TutorialStepInfo {
  step: number;
  total: number;
  title: string;
  body: string;
  showLaunchButton: boolean;
}

export interface FlareState {
  phase: 'idle' | 'warning' | 'wave';
  timer: number;
  waveRadius: number;
  maxRadius: number;
  hasHitComet: boolean;
}

export interface PuzzleState {
  active: boolean;
  timeRemaining: number;
  totalTime: number;
  lockProgress: number; // 0..1 (needs 2.5s of >=80% alignment)
  completedThisOrbit: boolean;
}

export interface SavedProfile {
  schemaVersion: number;
  highScore: number;
  bestSpectra: number;
  completedMissions: number;
}

export interface GameSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  integrity: number;
  orbit: number;
  maxOrbits: number;
  phase: OrbitalPhase;
  accuracy: number;
  ionAccuracy: number;
  dustAccuracy: number;
  spectraCollected: number;
  puzzlesCompleted: number;
  tutorialStep: number; // 0 = done, 1..4 = active tutorial
  flarePhase: FlareState['phase'];
  puzzleActive: boolean;
  pausedByModal: boolean;
  player: {
    x: number;
    y: number;
    ionAngle: number;
    dustAngle: number;
    targetIonAngle: number;
    targetDustAngle: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  skipTutorial(): void;
  triggerFlareNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
