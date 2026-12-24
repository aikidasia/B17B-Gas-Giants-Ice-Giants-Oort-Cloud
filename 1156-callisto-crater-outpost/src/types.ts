export type ModuleType =
  | 'hub'
  | 'power'
  | 'battery'
  | 'drill'
  | 'shelter'
  | 'pad'
  | 'lab';

export type TileTerrain = 'basin' | 'ice_rim' | 'ridge' | 'pit';

export type StormPhase = 'calm' | 'warning' | 'storm';

export type ShuttleDestinationId = 'ganymede' | 'europa';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type PopupEventId =
  | 'first_sample_upload'
  | 'first_storm_warning'
  | 'first_power_outage'
  | 'first_shuttle_launch'
  | 'first_europa_launch';

export interface ModuleConfig {
  id: ModuleType;
  name: string;
  shortName: string;
  spriteKey: string;
  costIce: number;
  upgradeCostIce: number;
  powerGen: number;
  powerUse: number;
  batteryCap: number;
  iceRate: number;
  sampleRate: number;
  labUploadSpeed: number;
  shieldRating: number;
  buildable: boolean;
  summary: string;
  realWorldNote: string;
}

export interface ShuttleDestination {
  id: ShuttleDestinationId;
  name: string;
  orbitRadiusNorm: number; // 0..1 for SVG orbital map
  deltaVLabel: string;
  fuelCostIce: number;
  durationSec: number;
  researchReward: number;
  sampleReward: number;
  radiationMsvDay: number;
  summary: string;
  scienceFact: string;
}

export interface GridTile {
  col: number;
  row: number;
  terrain: TileTerrain;
  moduleId: string | null;
}

export interface PlacedModule {
  id: string;
  type: ModuleType;
  col: number;
  row: number;
  level: 1 | 2;
  builtAtSec: number;
}

export interface ActiveShuttle {
  id: string;
  padId: string;
  padCol: number;
  padRow: number;
  destination: ShuttleDestinationId;
  elapsedSec: number;
  durationSec: number;
  phase: 'outbound' | 'collecting' | 'returning';
}

export interface TutorialStep {
  id: string;
  title: string;
  instruction: string;
  tip: string;
  highlightModule?: ModuleType;
}

export interface PopupContent {
  id: PopupEventId;
  badge: string;
  title: string;
  body: string;
  realWorldTip: string;
  terms: string[];
}

export interface GlossaryEntry {
  id: string;
  term: string;
  category: 'Orbital Mechanics' | 'Callisto Geology' | 'Outpost Engineering' | 'Space Weather';
  plainDefinition: string;
  realWorldLink: string;
}

export interface MissionStats {
  missionDays: number;
  modulesBuilt: number;
  modulesUpgraded: number;
  shuttlesGanymede: number;
  shuttlesEuropa: number;
  sampleUploads: number;
  stormsSurvived: number;
  outageSeconds: number;
}

export interface GameSnapshot {
  screen: ScreenMode;
  simTimeSec: number;
  missionDays: number;
  speed: 0 | 1 | 2;
  pausedByModal: boolean;

  // Resources
  ice: number;
  battery: number;
  maxBattery: number;
  powerGen: number;
  powerUse: number;
  netPower: number;
  sampleBuffer: number; // 0..100
  research: number; // 0..100
  integrity: number; // 0..100
  shieldRating: number; // 0..100

  // States
  powerOutage: boolean;
  lockdownActive: boolean;
  stormPhase: StormPhase;
  stormTimerSec: number;
  stormCount: number;

  // World
  cols: number;
  rows: number;
  tiles: GridTile[];
  modules: PlacedModule[];
  shuttles: ActiveShuttle[];
  selectedBuild: ModuleType | null;
  selectedTile: { col: number; row: number } | null;

  // Educational
  tutorialActive: boolean;
  tutorialStepIndex: number;
  activePopup: PopupEventId | null;
  stats: MissionStats;
  victory: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    research: number;
    ice: number;
    battery: number;
    powerOutage: boolean;
    stormPhase: StormPhase;
    lockdownActive: boolean;
    moduleCount: number;
    shuttleCount: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  resetMission(): void;
  triggerStorm(): void;
  placeModule(type: ModuleType, col: number, row: number): boolean;
  launchShuttle(dest: ShuttleDestinationId): boolean;
  toggleLockdown(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
