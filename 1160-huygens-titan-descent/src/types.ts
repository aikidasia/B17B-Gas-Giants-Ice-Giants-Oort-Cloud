export type MissionScreen = 'title' | 'tutorial' | 'playing' | 'penetrometer' | 'gameover';

export type ChuteStage = 'none' | 'drogue' | 'main' | 'stabilizer';

export interface ChuteWindow {
  stage: Exclude<ChuteStage, 'none'>;
  label: string;
  minAltKm: number;
  maxAltKm: number;
  idealAltKm: number;
  targetSpeedMs: number;
  hint: string;
}

export interface ScienceCard {
  id: string;
  kicker: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
  realWorldNote: string;
}

export type SurfaceMaterial = 'ice_cobble' | 'methane_sand' | 'hydrocarbon_mud';

export interface PenetrometerSample {
  id: string;
  material: SurfaceMaterial;
  label: string;
  hint: string;
  explanation: string;
  peakAmplitude: number;
  ringFrequency: number;
  decayRate: number;
  secondaryBump: number;
}

export interface MissionStats {
  altitudeKm: number;
  verticalSpeedMs: number;
  dataLinkPct: number;
  avgDataLinkPct: number;
  score: number;
  chuteStage: ChuteStage;
  chuteTimings: Record<string, 'perfect' | 'good' | 'late' | 'early'>;
  inversionActive: boolean;
  sensorScrambled: boolean;
  sensorMatchQuality: number; // 0..1
  temperatureC: number;
  pressureBar: number;
  missionClockMinutes: number; // 0 to 147 min (2.5h compressed)
  penetrometerCorrect: number;
  penetrometerTotal: number;
  touchdownSpeedMs: number;
  landingGrade: string;
}

export interface SavedRecords {
  schemaVersion: number;
  bestScore: number;
  bestGrade: string;
  missionsCompleted: number;
  tutorialSeen: boolean;
}

export interface GameHandle {
  state: {
    screen: MissionScreen;
    score: number;
    lives: number;
    altitudeKm: number;
    chuteStage: ChuteStage;
    dataLinkPct: number;
    paused: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  deployChute(): void;
  setSensorValue(val: number): void;
  recalibrateSensor(): void;
  skipToTouchdown(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
