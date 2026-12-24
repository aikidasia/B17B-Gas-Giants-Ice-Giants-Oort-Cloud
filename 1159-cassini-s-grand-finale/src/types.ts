export type ScreenState = 'title' | 'aiming' | 'playing' | 'briefing' | 'complete' | 'gameover';

export interface DiveConfig {
  id: number;
  title: string;
  subtitle: string;
  gapRatio: number;         // Fraction of viewport height open between D-ring and Saturn clouds
  durationSec: number;      // Target corridor flight duration in seconds
  scrollSpeed: number;      // Horizontal dust/corridor speed (px/sec at baseline)
  dustInterval: number;     // Seconds between ring-dust particle spawns
  dustSpeedMult: number;    // Speed multiplier for incoming dust chunks
  curveAmp: number;         // Corridor vertical wave amplitude (fraction of viewport height)
  curveFreq: number;        // Spatial frequency of corridor undulation
  stormCount: number;       // Number of shiftable magnetic storm bands during this dive
  stormIntensity: number;   // Telemetry jitter & attitude drift strength (0..1)
  isFinale?: boolean;       // Dive 22 intentional plunge into Saturn
  conceptId?: string;       // Educational pop-up triggered at dive start
}

export interface EducationalConcept {
  id: string;
  kicker: string;
  title: string;
  body: string;
  realWorld: string;
  term: string;
  shortDef: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedDive: number;
  completedDives: number[];
  seenConcepts: string[];
  bestScore: number;
  cumulativeMassSamples: number;
  classroomUnlocked: boolean;
}

export interface TelemetrySnapshot {
  diveId: number;
  diveTitle: string;
  hull: number;
  scienceConfidence: number;
  progress: number;         // 0..1
  needleAngleDeg: number;   // -75..+75
  gaugeStatus: 'STANDBY' | 'LOCKED' | 'ACQUIRING' | 'STORM JITTER' | 'DANGER';
  inStorm: boolean;
  dustDeflected: number;
  score: number;
  cumulativeMassText: string;
  tutorialStep: number;
  tutorialText: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    dive: number;
    hull: number;
    science: number;
    progress: number;
    player: { x: number; y: number; dishAngleDeg: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startDive(diveId: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
