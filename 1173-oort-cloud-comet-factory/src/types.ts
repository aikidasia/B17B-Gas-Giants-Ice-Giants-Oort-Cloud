export type GameScreen = 'title' | 'playing' | 'gameover';

export type ConceptId =
  | 'oort_cloud'
  | 'gravitational_nudge'
  | 'frost_line_tails'
  | 'jupiter_slingshot'
  | 'solar_flare'
  | 'galactic_tide';

export type MissionId =
  | 'nudge_first'
  | 'twin_tails'
  | 'perihelion_swing'
  | 'jupiter_gravity'
  | 'shield_flare'
  | 'galactic_shower';

export type TailState = 'Dormant' | 'Sublimating' | 'Twin Tails' | 'Peak Perihelion';

export type OrbitClass = 'Long-Period' | 'Jupiter-Captured' | 'Hyperbolic Ejected';

export interface DormantNucleus {
  id: number;
  rAU: number;         // 2,500 to 98,000 AU
  angle: number;       // radians
  angularSpeed: number;
  size: number;
  brightness: number;
  layerZ: number;      // -1..1 for 2D spherical shell depth feel
  nudged: boolean;
}

export interface TrailPoint {
  x: number; // AU
  y: number; // AU
}

export interface ActiveComet {
  id: string;
  x: number; // AU
  y: number; // AU
  vx: number; // AU / sim-year
  vy: number; // AU / sim-year
  rAU: number;
  perihelionAU: number;
  minRecordedAU: number;
  eccentricity: number;
  periodYears: number | null; // null if hyperbolic
  orbitClass: OrbitClass;
  tailState: TailState;
  tailIntensity: number; // 0..1
  ionBuffet: number;     // 0..1 when hit by solar flare
  trail: TrailPoint[];
  dustTrail: TrailPoint[];
  hasCrossedFrostLine: boolean;
  hasPassedPerihelion: boolean;
  jupiterInteraction: 'none' | 'captured' | 'ejected';
  ageSimYears: number;
  alive: boolean;
  colorHue: number;
}

export interface Planet {
  name: string;
  orbitAU: number;
  angle: number;
  angularSpeed: number; // rad / sim-year
  radiusPx: number;
  color: string;
  glowColor: string;
  mu: number; // gravitational parameter in AU^3 / sim-year^2 (only significant for Jupiter)
  isJupiter?: boolean;
}

export interface PassingStar {
  id: number;
  name: string;
  x: number; // AU
  y: number; // AU
  vx: number; // AU / real-sec (scaled visually & physically)
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  influenceAU: number;
  nudgedCount: number;
  pulsePhase: number;
}

export interface GalacticTideWave {
  id: number;
  angle: number;
  progress: number; // 0..1
}

export interface SolarFlareWave {
  id: number;
  radiusAU: number;
  maxRadiusAU: number;
  speedAU: number;
  active: boolean;
  shielded: boolean;
  intensity: number;
}

export interface TelemetryLogEntry {
  id: number;
  yearLabel: string;
  message: string;
  tone: 'cyan' | 'gold' | 'flare' | 'violet';
}

export interface ConceptDefinition {
  id: ConceptId;
  tag: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
}

export interface MissionDefinition {
  id: MissionId;
  title: string;
  points: number;
}

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  seenConcepts: ConceptId[];
  completedMissions: MissionId[];
  muted: boolean;
}

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  lives: number;
  player: {
    activeComets: number;
    selectedCometId: string | null;
    viewZoom: number;
    timeWarp: number;
    simYears: number;
    signalIntegrity: number;
    tutorialStep: number;
    flareActive: boolean;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerPassingStar(angleRad?: number): void;
  triggerGalacticTide(): void;
  triggerSolarFlare(): void;
  shieldTelemetry(): void;
  setTimeWarp(warp: number): void;
  setViewZoom(zoom: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
