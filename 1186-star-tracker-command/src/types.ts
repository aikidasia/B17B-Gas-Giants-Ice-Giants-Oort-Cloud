export type ScreenState = 'title' | 'playing' | 'mission_complete' | 'gameover';

export type AttitudeStatus = 'UNCALIBRATED' | 'LOCKED' | 'DRIFTING';

export type ConceptId =
  | 'star_tracker'
  | 'arcseconds'
  | 'reaction_wheels'
  | 'desaturation'
  | 'optical_glare'
  | 'science_capture';

export interface Star {
  id: string;
  yaw: number;      // degrees [-95, 95]
  pitch: number;    // degrees [-65, 65]
  mag: number;      // visual magnitude (1.0 brightest .. 5.5 dimmest)
  color: string;
  name?: string;
  constellationId?: string;
}

export interface CatalogConstellation {
  id: string;
  name: string;
  code: string;
  starIds: [string, string, string];
  centerYaw: number;
  centerPitch: number;
  description: string;
  /** Normalized 2D triangle coordinates in [0..1] for catalog reference card SVG */
  previewPoints: Array<{ x: number; y: number }>;
}

export interface TargetMoon {
  id: string;
  name: string;
  subtitle: string;
  spriteKey: 'moon_icy' | 'moon_amber';
  yaw: number;
  pitch: number;
  angularRadius: number; // degrees
  captureProgress: number; // 0..1
  captured: boolean;
  orbitSpeedYaw: number;   // deg/s
  orbitSpeedPitch: number; // deg/s
}

export interface GlareEvent {
  active: boolean;
  yaw: number;
  pitch: number;
  radiusDeg: number;
  vx: number; // deg/s
  vy: number; // deg/s
  intensity: number; // 0..1
  name: string;
}

export interface MissionConfig {
  id: number;
  code: string;
  title: string;
  briefing: string;
  isTutorial: boolean;
  startYaw: number;
  startPitch: number;
  startWheelX: number;
  startWheelY: number;
  disturbanceTorqueX: number; // %/s external solar pressure
  disturbanceTorqueY: number;
  hasGlare: boolean;
  glareStartYaw: number;
  glareStartPitch: number;
  glareVx: number;
  glareVy: number;
  glareRadius: number;
  requiredConstellationId?: string;
  targets: Array<{
    id: string;
    name: string;
    subtitle: string;
    spriteKey: 'moon_icy' | 'moon_amber';
    yaw: number;
    pitch: number;
    angularRadius: number;
    orbitSpeedYaw: number;
    orbitSpeedPitch: number;
  }>;
}

export interface ConceptEntry {
  id: ConceptId;
  title: string;
  badge: string;
  summary: string;
  plainExplanation: string;
  realWorldFact: string;
}

export interface SaveData {
  schemaVersion: number;
  highestMissionUnlocked: number;
  bestScore: number;
  seenConcepts: ConceptId[];
  completedMissions: number[];
}

export interface TutorialStepInfo {
  step: number; // 0: match stars, 1: slew to moon, 2: capture moon, 3: desat wheel, 4: done
  title: string;
  instruction: string;
  highlightElement?: 'canvas' | 'wheels' | 'desat' | 'catalog';
}

export interface SimInput {
  torqueX: number; // -1..1 (desired spacecraft yaw right/left -> wheel counter-spins)
  torqueY: number; // -1..1 (desired spacecraft pitch up/down -> wheel counter-spins)
  desat: boolean;
  holdRate: boolean;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  missionId: number;
  missionTitle: string;
  yaw: number;
  pitch: number;
  yawRate: number;
  pitchRate: number;
  wheelX: number;
  wheelY: number;
  fuel: number;
  attitudeStatus: AttitudeStatus;
  arcsecondError: number;
  selectedStarIds: string[];
  lockedConstellationId: string | null;
  targetsCaptured: number;
  targetsTotal: number;
  glareActive: boolean;
  glareWashingReticle: boolean;
  tutorialStep: number;
  paused: boolean;
  player: {
    x: number;
    y: number;
    yaw: number;
    pitch: number;
    fuel: number;
    wheelX: number;
    wheelY: number;
    attitudeStatus: AttitudeStatus;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(missionId?: number): void;
  selectStar(starId: string): void;
  triggerDesat(seconds?: number): void;
  setTorque(tx: number, ty: number): void;
  dismissConcept(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
