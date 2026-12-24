export type GameScreen = 'title' | 'playing' | 'gameover';

export type GameMode = 'guided' | 'sandbox';

export type ActiveTool = 'scan' | 'gravity' | 'bias' | 'rubin';

export type MissionId = 1 | 2 | 3 | 4;

export interface EtnoOrbit {
  id: string;
  name: string;
  /** Semi-major axis in AU (e.g. 250 - 550) */
  semiMajorAu: number;
  /** Eccentricity (0.5 - 0.85) */
  eccentricity: number;
  /** Longitude of perihelion in radians (0 = +X right, counter-clockwise) */
  basePerihelionRad: number;
  /** Current simulated perihelion angle in radians (shifts under gravity well) */
  currentPerihelionRad: number;
  /** Current orbital anomaly angle along the ellipse (radians) */
  meanAnomalyRad: number;
  /** Orbital angular speed for gentle visual motion */
  orbitSpeed: number;
  /** Whether player has mapped this ETNO yet */
  mapped: boolean;
  /** 0..1 animation progress for instant star-chart orbit mapping */
  mapProgress: number;
  /** Short educational fact shown when mapped */
  fact: string;
  color: string;
}

export type BlipKind = 'etno' | 'asteroid' | 'static';

export interface RadarBlip {
  id: string;
  kind: BlipKind;
  /** World coordinates in AU (-650..650) */
  xAu: number;
  yAu: number;
  vxAu: number;
  vyAu: number;
  /** Associated ETNO id if kind === 'etno' */
  etnoId?: string;
  age: number;
  maxAge: number;
  resolved: boolean;
  pulsePhase: number;
}

export interface FloatingTag {
  id: string;
  xAu: number;
  yAu: number;
  text: string;
  color: string;
  age: number;
  maxAge: number;
}

export interface GravityWellState {
  enabled: boolean;
  /** Distance from Sun in AU (350..650) */
  distanceAu: number;
  /** Angle in degrees (0..360) */
  angleDeg: number;
  /** Mass in Earth masses (5..10) */
  massEarths: number;
  /** Computed alignment score 0..100 */
  alignmentScore: number;
  /** Whether the user has locked in their gravity prediction */
  lockedIn: boolean;
}

export interface SurveyCone {
  id: string;
  name: string;
  centerDeg: number;
  halfWidthDeg: number;
  maxAu: number;
  audited: boolean;
  summary: string;
}

export interface SkyBiasState {
  overlayVisible: boolean;
  simulationRun: boolean;
  /** Simulated random-sky objects for visual audit */
  simulatedPoints: Array<{ xAu: number; yAu: number; insideCone: boolean }>;
  cones: SurveyCone[];
  /** Percentage of clustering explained by bias alone (e.g. 28%) */
  biasExplainedPct: number;
}

export interface SearchSector {
  id: string;
  ringIndex: number; // 0 = 350-450 AU, 1 = 450-550 AU, 2 = 550-650 AU
  wedgeIndex: number; // 0..7 (45 deg each)
  innerAu: number;
  outerAu: number;
  startDeg: number;
  endDeg: number;
  scanned: boolean;
  scanAnim: number; // 0..1
  signalStrength: number; // 0..1
  hasPlanetNine: boolean;
}

export interface RubinSurveyState {
  active: boolean;
  budgetRemaining: number;
  maxBudget: number;
  sectors: SearchSector[];
  planetNineFound: boolean;
  planetNineAu: { x: number; y: number; dist: number; angleDeg: number };
  lastScanMessage: string;
}

export interface ConceptCard {
  id: string;
  term: string;
  badge: string;
  summary: string;
  realWorldLink: string;
  tryThis?: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  missionsCompleted: number;
  bestRank: string;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  mode: GameMode;
  mission: MissionId;
  activeTool: ActiveTool;
  score: number;
  highScore: number;
  mappedCount: number;
  totalEtnos: number;
  filteredNoiseCount: number;
  alignmentScore: number;
  biasAuditedCount: number;
  biasSimRun: boolean;
  rubinBudget: number;
  planetNineFound: boolean;
  paused: boolean;
  activeModalConceptId: string | null;
  player: { x: number; y: number };
  lives: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGuided(): void;
  startSandbox(): void;
  setTool(tool: ActiveTool): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
