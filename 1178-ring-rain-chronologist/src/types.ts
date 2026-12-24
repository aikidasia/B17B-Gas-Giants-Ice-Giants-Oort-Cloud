export type PlanetId = 'saturn' | 'jupiter' | 'uranus' | 'neptune';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type BalanceZone = 'eroding' | 'golden' | 'overloaded';

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  body: string;
  keyTerm: string;
  keyTermDef: string;
  factStat: string;
}

export interface PlanetConfig {
  id: PlanetId;
  name: string;
  subtitle: string;
  index: number;
  // Visuals
  bodyColors: [string, string, string];
  bandColor: string;
  atmosphereGlow: string;
  auroraColor: string;
  ringInnerColor: string;
  ringOuterColor: string;
  ringGlowColor: string;
  magneticArcColor: string;
  axialTiltDeg: number; // Visual tilt of ring & magnetic poles
  ringEccentricity: number; // Y/X ratio of ellipse
  hasClumpyArcs?: boolean; // Neptune's Adams ring arcs
  // Gameplay balance
  startMass: number; // 0..100
  baseErosionPerSec: number; // Ring mass lost per second
  rainTonsPerSec: number; // Real-world spectrometer readout
  ringBrightnessLabel: string;
  ringAgeLabel: string;
  lifespanRangeLabel: string;
  goalMyr: number; // Millions of years in Golden Window to complete
  myrPerSecGolden: number; // Myr gained per second in Golden Window
  moonletInterval: number;
  debrisInterval: number;
  debrisSpeed: number;
  moonletSpeed: number;
  magneticSurgePeriod: number; // 0 if none, >0 for periodic surges
  // Educational
  introCard: ConceptCard;
  summaryFact: string;
  lifespanBarPct: number; // For comparative lifespan chart (0..100)
}

export interface IceMoonlet {
  id: number;
  x: number; // Normalized world coords around planet center (0,0), radius ~ 1.0 = edge of playfield
  y: number;
  vx: number;
  vy: number;
  radius: number;
  massGain: number;
  captured: boolean;
  dragged: boolean;
  isComet: boolean;
  pulsePhase: number;
  trail: Array<{ x: number; y: number }>;
  tutorialTarget?: boolean;
}

export interface SpaceDebris {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  spin: number;
  vertices: Array<{ a: number; r: number }>;
  deflected: boolean;
  alpha: number;
  tutorialTarget?: boolean;
}

export interface RainParticle {
  arcIndex: number; // Which magnetic field line
  t: number; // 0 (ring) -> 1 (pole)
  speed: number;
  size: number;
  northPole: boolean;
  alpha: number;
}

export interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

export interface FloatingLabel {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedPlanets: PlanetId[];
  completedPlanets: PlanetId[];
  bestScore: number;
  tutorialDone: boolean;
  seenConcepts: string[];
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  player: { x: number; y: number };
  planet: PlanetId;
  ringMass: number;
  balanceZone: BalanceZone;
  lifespanMyr: number;
  goalMyr: number;
  timeLapse: boolean;
  paused: boolean;
  tutorialStep: number;
  activeCardId: string | null;
  planetComplete: boolean;
  unlockedPlanets: PlanetId[];
  completedPlanets: PlanetId[];
  moonletsCount: number;
  debrisCount: number;
  shepherdReady: number; // 0..1
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectPlanet(id: PlanetId): void;
  skipTutorial(): void;
  dismissCard(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
