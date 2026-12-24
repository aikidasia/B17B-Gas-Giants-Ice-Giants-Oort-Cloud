export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export type LayerId = 'crust' | 'ocean' | 'ice_hp' | 'mantle' | 'core';

export type ShieldMode = 'balanced' | 'probe' | 'core';

export type WaypointKind =
  | 'aurora_north'
  | 'aurora_south'
  | 'magnetopause'
  | 'ocean_radar'
  | 'flare_crest';

export type FlarePhase = 'calm' | 'warning' | 'active';

export interface Vector2 {
  x: number;
  y: number;
}

export interface ProbeState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  thrusting: boolean;
  stabilizing: boolean;
  integrity: number; // 0..100
  trail: Vector2[];
  scanningWaypointId: string | null;
}

export interface Waypoint {
  id: string;
  kind: WaypointKind;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  radius: number;
  progress: number; // 0..1
  dataReward: number;
  scoreReward: number;
  color: string;
  isBonus?: boolean;
  expiresAt?: number;
}

export interface FlareParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  hue: number;
}

export interface Star {
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  size: number;
  twinklePhase: number;
  twinkleSpeed: number;
  brightness: number;
}

export interface InteriorState {
  radioactiveDecay: number; // 0..100 player slider
  tidalFriction: number; // 0..100 player slider
  coreTemp: number; // 0..100 (optimal 42..68)
  coreSpin: number; // 0..1
  magneticField: number; // 0..100
  auroraIntensity: number; // 0..1
  status: 'optimal' | 'cold' | 'hot';
  tidalCyclePhase: number;
  imbalanceTimer: number;
}

export interface FlareState {
  phase: FlarePhase;
  timer: number; // seconds remaining in current phase
  intensity: number; // 0..1
  surgeCount: number;
  waveOffset: number;
}

export interface MissionProgress {
  phase: 1 | 2 | 3;
  phaseTitle: string;
  phaseGoal: string;
  scienceData: number;
  targetData: number;
  waypointsCompleted: number;
  flaresSurvived: number;
  discoveredLayers: LayerId[];
}

export interface PopupCard {
  id: string;
  badge: string;
  title: string;
  body: string;
  realWorldNote?: string;
  stepIndex?: number;
  totalSteps?: number;
  isTutorial?: boolean;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  stabilize: boolean;
  pointerTarget: Vector2 | null; // world coordinates relative to Ganymede center
  pointerActive: boolean;
}

export interface GameState {
  screen: GameScreen;
  paused: boolean;
  time: number;
  score: number;
  highScore: number;
  shieldMode: ShieldMode;
  interior: InteriorState;
  probe: ProbeState;
  waypoints: Waypoint[];
  flare: FlareState;
  mission: MissionProgress;
  selectedLayer: LayerId | null;
  activePopup: PopupCard | null;
  seenPopups: string[];
  tutorialStep: number; // -1 when done/skipped
  statusBanner: string;
  bannerTone: 'info' | 'warn' | 'alert' | 'success';
  bannerTimer: number;
  // Screen shake & visual pulses
  edgeGlowPulse: number;
  damageFlash: number;
  scanBeamTarget: Vector2 | null;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  missionsCompleted: number;
  tutorialCompleted: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: { x: number; y: number; vx: number; vy: number; integrity: number };
    scienceData: number;
    phase: number;
    magneticField: number;
    coreTemp: number;
    flarePhase: FlarePhase;
    shieldMode: ShieldMode;
    paused: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerFlare(): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
