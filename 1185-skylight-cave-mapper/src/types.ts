export type MissionId = 'moon' | 'mars';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type ScienceConceptId =
  | 'skylight'
  | 'basalt'
  | 'lidar'
  | 'tension'
  | 'magnetic'
  | 'power_node'
  | 'stability';

export interface ScienceCard {
  id: ScienceConceptId;
  category: string;
  title: string;
  body: string;
  realWorldFact: string;
}

export interface StabilityZoneConfig {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  radius: number;
}

export interface MagneticPocketConfig {
  x: number;
  y: number;
  z: number;
  radius: number;
}

export interface MissionConfig {
  id: MissionId;
  name: string;
  siteLabel: string;
  gravityScale: number;
  shaftDepth: number;
  shaftRadius: number;
  cavernLength: number;
  cavernWidth: number;
  cavernHeight: number;
  targetCoverage: number;
  startingNodes: number;
  debrisInterval: number;
  skyZenith: string;
  skyHorizon: string;
  skyGround: string;
  fogColor: string;
  fogDensity: number;
  rockTint: string;
  sunColor: string;
  hemiSky: string;
  hemiGround: string;
  stabilityZones: StabilityZoneConfig[];
  magneticPockets: MagneticPocketConfig[];
}

export interface TutorialStep {
  id: string;
  label: string;
  desktopText: string;
  touchText: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  mission: MissionId;
  score: number;
  lives: number;
  depth: number;
  tension: number;
  battery: number;
  coverage: number;
  targetCoverage: number;
  stabilityDone: number;
  stabilityTotal: number;
  nodesLeft: number;
  objective: string;
  readyToReturn: boolean;
  inStabilityZone: boolean;
  stabilityProgress: number;
  inMagneticPocket: boolean;
  nearPowerNode: boolean;
  paused: boolean;
  player: { x: number; y: number; z: number };
}

export interface SaveProgress {
  schemaVersion: number;
  completedMissions: MissionId[];
  highScore: number;
  seenConcepts: ScienceConceptId[];
  tutorialCompleted: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(id?: MissionId): void;
  triggerScan(): void;
  dropPowerNode(): void;
  teleportToZone(index: number): void;
  teleportToSurface(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
