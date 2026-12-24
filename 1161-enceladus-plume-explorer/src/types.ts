export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export interface Vec2 {
  x: number;
  y: number;
}

export interface TigerStripeDef {
  id: string;
  name: string;
  subtitle: string;
  points: Vec2[];
}

export interface ThermalAnomalyDef {
  id: string;
  stripeId: string;
  name: string;
  x: number;
  y: number;
  tempKelvin: number;
  fluxMw: number;
}

export interface CryoVentDef {
  id: string;
  stripeId: string;
  name: string;
  x: number;
  y: number;
  plumeRadius: number;
  h2Richness: number;
  saltRichness: number;
  turbulencePeriod: number;
}

export interface DiscoveryTopic {
  id: string;
  kicker: string;
  title: string;
  plainDefinition: string;
  realWorldConnection: string;
  shortGlossary: string;
}

export interface TutorialStepDef {
  id: string;
  desktopText: string;
  touchText: string;
}

export interface ProbeState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  energy: number;
  thermal: number;
  hull: number;
  spectrometerHigh: boolean;
  overheatTimer: number;
  ventCooldown: number;
  invulnTimer: number;
}

export interface MissionProgress {
  anomaliesMapped: number;
  totalAnomalies: number;
  h2Percent: number;
  saltsPercent: number;
  eRingPercent: number;
  score: number;
  habitabilityIndex: number;
  activeZone: string;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  missionsCompleted: number;
  discoveredTopics: string[];
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: {
      x: number;
      y: number;
      energy: number;
      thermal: number;
      hull: number;
      spectrometerHigh: boolean;
    };
    progress: MissionProgress;
    tutorialStep: number;
    paused: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  toggleSpectrometer(): void;
  triggerOverload(): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
