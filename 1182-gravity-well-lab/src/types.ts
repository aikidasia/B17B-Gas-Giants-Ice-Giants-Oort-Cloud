export type ScreenState = 'title' | 'playing';

export type ProbePhase = 'ready' | 'ascending' | 'sliding_back' | 'escaped' | 'captured';

export interface WorldData {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  surfaceGravityG: number;      // in Earth g (e.g. 1.000 for Earth)
  escapeVelocityKmS: number;    // in km/s (e.g. 11.19 for Earth, 59.5 for Jupiter)
  densityGCm3: number;          // in g/cm³
  radiusKm: number;             // mean radius in km
  /** Normalized funnel depth [0.08..1.0] for readable 2D comparison */
  depthNorm: number;
  /** Normalized funnel neck width [0.55..1.45] reflecting density/radius profile */
  neckNorm: number;
  /** Funnel wall steepness exponent */
  steepness: number;
  /** Primary neon wireframe color */
  color: string;
  /** Secondary planet core accent */
  coreColor: string;
  /** Slider upper bound in km/s */
  maxSliderKmS: number;
  /** Plain-English analogy for K-12 students */
  analogy: string;
  /** Real-world mission/science fact */
  scienceFact: string;
  /** Optional concept card id triggered when first visiting this world */
  conceptTrigger?: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface FunnelMetrics {
  cx: number;
  rimY: number;
  depthPx: number;
  neckPx: number;
  coreRadius: number;
  centerY: number;
  steepness: number;
  halfSpanX: number;
}

export interface TrajectoryPreview {
  willEscape: boolean;
  ratio: number;
  efficiency: number;          // 0..1 (1 = perfect 100% fuel efficiency)
  efficiencyLabel: string;     // 'SUB-ESCAPE' | 'OPTIMAL FUEL' | 'GOOD FUEL' | 'EXCESS FUEL'
  ascentPoints: Point2D[];     // Launch path up to apex or out to space
  slideBackPoints: Point2D[];  // Slide-back path along funnel to center (if sub-escape)
  apexPoint: Point2D;
  escapeCrossPoint: Point2D | null;
}

export interface ProbeState {
  phase: ProbePhase;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angleRad: number;
  progress: number;            // 0..1 along current path segment
  speedNorm: number;
  trail: Point2D[];
  launchVelocityKmS: number;
  launchAngleDeg: number;
  willEscape: boolean;
  efficiency: number;
  ascentPath: Point2D[];
  slideBackPath: Point2D[];
  apexPoint: Point2D;
  resultTimer: number;
}

export interface MissionResult {
  worldId: string;
  escaped: boolean;
  launchVelocityKmS: number;
  escapeVelocityKmS: number;
  efficiency: number;          // 0..1
  basePoints: number;
  efficiencyBonus: number;
  totalPoints: number;
  rank: 'S' | 'A' | 'B' | 'C' | 'FAIL';
  summary: string;
}

export interface WorldProgress {
  escaped: boolean;
  bestEfficiency: number;      // 0..1
  bestScore: number;
  attempts: number;
}

export interface SaveData {
  schemaVersion: number;
  totalScore: number;
  highScore: number;
  completedTutorial: boolean;
  seenConcepts: string[];
  worldProgress: Record<string, WorldProgress>;
  selectedWorldId: string;
}

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  plainSummary: string;
  keyTakeaway: string;
  realWorldNote: string;
}

export interface GlossaryTerm {
  term: string;
  unit?: string;
  definition: string;
  example: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    highScore: number;
    lives: number;
    worldId: string;
    worldIndex: number;
    worldsMastered: number;
    compareWorldId: string | null;
    launchVelocityKmS: number;
    launchAngleDeg: number;
    willEscape: boolean;
    probePhase: ProbePhase;
    tutorialStep: number;
    activeConceptId: string | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectWorld(worldId: string): void;
  setLaunchParams(velocityKmS: number, angleDeg?: number): void;
  launch(): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
