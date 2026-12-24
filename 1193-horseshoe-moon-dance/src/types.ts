export type MoonId = 'janus' | 'epimetheus';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type OrbitLostReason = 'collision' | 'escape' | null;

export type ConceptId =
  | 'rotating_frame'
  | 'lane_swap'
  | 'mass_ratio'
  | 'perturbation'
  | 'energy_nudge';

export interface MoonState {
  id: MoonId;
  name: string;
  /** Radial offset from shared reference orbit R0 = 1.0 (negative = inner, positive = outer) */
  dr: number;
  /** Radial velocity in rotating frame (for perturbation wobble & thruster impulse) */
  vr: number;
  /** Angle in rotating frame (radians) */
  theta: number;
  /** Current ideal radial offset for clean horseshoe */
  idealDr: number;
  /** Perturbation error magnitude (0 = clean, >0.05 = needs nudge) */
  offTrackError: number;
  /** Trail of recent polar points for glowing horseshoe ribbon */
  trail: Array<{ r: number; theta: number }>;
  /** Recent nudge flash timer (seconds) */
  nudgeFlash: number;
}

export interface RogueAsteroidState {
  active: boolean;
  phase: 'warning' | 'flyby';
  targetMoon: MoonId;
  /** Countdown seconds until closest approach */
  timeToImpact: number;
  /** Total flyby progress [0, 1] */
  progress: number;
  /** Current normalized world coords (R0 = 1.0) */
  x: number;
  y: number;
  /** Start & end normalized trajectory coords for dashed warning line */
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  /** Closest-approach point */
  impactX: number;
  impactY: number;
  /** Whether the perturbation impulse has already been applied */
  impulseApplied: boolean;
  /** Direction of radial knock (+1 outward, -1 inward) */
  knockDir: number;
}

export interface SimSnapshot {
  screen: ScreenMode;
  simYears: number;
  cleanSwaps: number;
  bestSwaps: number;
  score: number;
  energy: number;
  maxEnergy: number;
  massRatio: number; // m_Janus / m_Epimetheus
  timeScale: number; // 0, 1, 2, 4
  selectedMoon: MoonId;
  janusInner: boolean;
  swapFlashTimer: number;
  orbitLostReason: OrbitLostReason;
  lostMoonName: string;
  tutorialStep: number; // -1 = inactive, 0..2 = active step
  activeConcept: ConceptId | null;
  janus: MoonState;
  epimetheus: MoonState;
  asteroid: RogueAsteroidState;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    simYears: number;
    cleanSwaps: number;
    energy: number;
    massRatio: number;
    timeScale: number;
    asteroidActive: boolean;
    player: { x: number; y: number; selectedMoon: MoonId };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerAsteroidNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
