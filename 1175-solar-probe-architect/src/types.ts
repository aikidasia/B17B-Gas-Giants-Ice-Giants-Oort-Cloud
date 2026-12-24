export type ComponentCategory = 'power' | 'protection' | 'comms' | 'science';

export type HazardId =
  | 'thick_clouds'
  | 'extreme_heat'
  | 'dim_sunlight'
  | 'deep_space_comms'
  | 'intense_radiation'
  | 'subsurface_ice'
  | 'extreme_cold'
  | 'thick_atmosphere';

export type ComponentId =
  | 'core'
  | 'solar_array'
  | 'rtg_battery'
  | 'fuel_cell'
  | 'sunshield'
  | 'rad_vault'
  | 'cryo_insulation'
  | 'med_antenna'
  | 'high_gain_dish'
  | 'spectrometer'
  | 'magnetometer'
  | 'sar_radar'
  | 'ice_radar'
  | 'nuclear_drone'
  | 'plasma_detector';

export interface ProbeComponentDef {
  id: ComponentId;
  name: string;
  shortName: string;
  category: ComponentCategory | 'core';
  massKg: number;
  /** Positive = power generated (at 1.0 AU if solarScaled), Negative = power consumed */
  powerW: number;
  solarScaled?: boolean;
  /** Comms tier: 1 = inner solar system, 2 = deep space */
  commsTier?: 1 | 2;
  /** Hazard mitigated by this component */
  mitigates?: HazardId;
  accentColor: string;
  badgeText: string;
  /** Plain-language K-12 explanation */
  kidSummary: string;
  /** Detailed educational explanation */
  howItWorks: string;
  /** Real-world NASA/ESA/JAXA mission example */
  realWorldMission: string;
  realWorldFact: string;
}

export interface HazardDef {
  id: HazardId;
  name: string;
  icon: string;
  color: string;
  kidSummary: string;
  solutionHint: string;
  realWorldNote: string;
}

export interface MissionBrief {
  id: string;
  index: number; // 1..10
  title: string;
  targetBody: string;
  distanceAU: string;
  /** Multiplier for solar_array output (1.0 at Earth/Moon, 2.5 at Mercury, 0.01 at Saturn) */
  solarFactor: number;
  maxMassKg: number;
  requiredCommsTier: 1 | 2;
  requiredComponents: ComponentId[];
  hazards: HazardId[];
  /** Newly introduced concepts on this mission that auto-trigger a friendly popup once */
  introducesConcepts: string[];
  briefSummary: string;
  engineeringTip: string;
  realMissionName: string;
  realMissionSummary: string;
  planetVisual: {
    primary: string;
    secondary: string;
    atmosphere: string;
    hasRings?: boolean;
    ringColor?: string;
    hazardFx: 'none' | 'clouds' | 'heat' | 'dust' | 'radiation' | 'ice' | 'rings' | 'haze' | 'cold';
  };
}

export interface PlacedModule {
  row: number;
  col: number;
  componentId: ComponentId;
  placedAt: number;
}

export interface ProbeTelemetry {
  totalMassKg: number;
  maxMassKg: number;
  powerGeneratedW: number;
  powerConsumedW: number;
  netPowerW: number;
  massOk: boolean;
  powerOk: boolean;
  commsTier: 0 | 1 | 2;
  commsOk: boolean;
  missingRequired: ComponentId[];
  unmitigatedHazards: HazardId[];
  moduleCount: number;
  readyForLaunch: boolean;
}

export interface MissionResultRecord {
  completed: boolean;
  bestScore: number;
  stars: number; // 1..3
  bestMassKg: number;
}

export interface SaveData {
  schemaVersion: number;
  currentMissionIndex: number;
  tutorialCompleted: boolean;
  seenConcepts: string[];
  results: Record<string, MissionResultRecord>;
  totalScore: number;
}

export interface DryRunCheck {
  label: string;
  passed: boolean;
  detail: string;
  category: 'mass' | 'power' | 'comms' | 'hazard' | 'science';
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    missionIndex: number;
    missionId: string;
    moduleCount: number;
    totalMassKg: number;
    netPowerW: number;
    readyForLaunch: boolean;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission?(index: number): void;
  placeComponent?(row: number, col: number, id: ComponentId): boolean;
  runDryRun?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
