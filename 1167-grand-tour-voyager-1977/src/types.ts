export type PlanetId = 'earth' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';
export type LegTarget = 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'interstellar';
export type SubsystemId = 'cameras' | 'science' | 'transmitter' | 'heater';
export type ScreenState = 'title' | 'playing' | 'gameover';

export interface PlanetConfig {
  id: PlanetId;
  name: string;
  au: number;
  worldRadius: number;
  periodYears: number;
  flybyYear: number;
  flybyAngleRad: number;
  soiRadius: number;
  spriteKey: string;
  displaySize: number;
  colorHex: number;
  accentCss: string;
  gravityBoostKmS: number;
  discoveries: string[];
}

export interface SubsystemsState {
  cameras: boolean;
  science: boolean;
  transmitter: boolean;
  heater: boolean;
}

export interface RadioPulse {
  id: number;
  originX: number;
  originY: number;
  progress: number; // 0 -> 1
  durationSec: number; // visual travel time in real seconds
  lightDelayMin: number; // real astronomical light-time delay in minutes
  sciencePayload: number;
  discoveries: string[];
}

export interface EducationalCard {
  id: string;
  tag: string;
  title: string;
  body: string;
  glossaryTerm: string;
  glossaryText: string;
  realWorldText: string;
}

export interface MissionSnapshot {
  screen: ScreenState;
  launched: boolean;
  missionYear: number;
  distanceAU: number;
  speedKmS: number;
  peakSpeedKmS: number;
  score: number;
  highScore: number;
  timeWarp: number;
  targetLeg: LegTarget;
  visitedPlanets: PlanetId[];
  rtgAvailableW: number;
  rtgUsedW: number;
  brownout: boolean;
  coldPenalty: boolean;
  subsystems: SubsystemsState;
  tapePercent: number;
  pendingDiscoveries: string[];
  lightDelayMin: number;
  activePulses: number;
  inSoiOf: PlanetId | null;
  trajectoryLocked: boolean;
  aimAngleDeg: number;
  aimThrustPct: number;
  cameraMode: 'overview' | 'follow';
  voyagerX: number;
  voyagerY: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: { x: number; y: number; au: number; speedKmS: number; targetLeg: LegTarget };
    missionYear: number;
    launched: boolean;
    rtgAvailableW: number;
    rtgUsedW: number;
    tapePercent: number;
    visitedCount: number;
    modalOpen: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  autoAimAndLaunch(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
