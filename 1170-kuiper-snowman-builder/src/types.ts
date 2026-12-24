export type ScreenState = 'title' | 'playing' | 'gameover';

export type SimPhase = 'aiming' | 'flying' | 'merged' | 'shattered' | 'orbiting' | 'missed';

export type OutcomeKind = 'merged' | 'shattered' | 'orbiting' | 'missed';

export interface Vec2 {
  x: number;
  y: number;
}

export interface DustCloudZone {
  x: number;
  y: number;
  radius: number;
  drag: number; // damping coefficient per second
  label: string;
}

export interface MissionConfig {
  id: number;
  stage: 1 | 2 | 3;
  stageLabel: string;
  title: string;
  objective: string;
  conceptId: string;
  // Normalized world coordinates (virtual space: roughly -460..460 x -250..250)
  smallStart: Vec2;
  targetPos: Vec2;
  smallRadius: number;
  targetRadius: number;
  gravityStrength: number; // GM in world units^3 / s^2
  solarWind: Vec2; // acceleration in m/s per second (converted in physics)
  dustClouds: DustCloudZone[];
  defaultVelocity: number; // m/s
  defaultAngleDeg: number; // degrees relative to +X (positive = up on screen)
  composition: {
    waterIcePct: number;
    methanolIcePct: number;
    tholinsPct: number;
  };
  scienceReward: number;
  scienceFact: string;
}

export interface ConceptDialogue {
  id: string;
  kicker: string;
  title: string;
  body: string;
  glossaryTerm: string;
  glossaryDef: string;
}

export interface SpectrometerUpgrade {
  id: 'trajectory' | 'composition' | 'vectors';
  name: string;
  cost: number;
  description: string;
}

export interface TrajectoryPrediction {
  points: Vec2[];
  outcome: 'hit' | 'orbit' | 'miss';
  impactSpeedMs: number;
  minDist: number;
  hitPoint: Vec2 | null;
}

export interface SaveData {
  schemaVersion: number;
  scienceData: number;
  unlockedMission: number;
  clearedMissions: number[];
  upgrades: {
    trajectory: boolean;
    composition: boolean;
    vectors: boolean;
  };
  seenConcepts: string[];
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    missionId: number;
    phase: SimPhase;
    velocityMs: number;
    angleDeg: number;
    predictedImpactMs: number;
    predictedOutcome: string;
    tutorialStep: number;
    player: {
      x: number;
      y: number;
      vx: number;
      vy: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  launch(): void;
  retry(): void;
  setVelocity(v: number): void;
  setAngle(deg: number): void;
  loadMission(id: number): void;
  dismissDialogue(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
