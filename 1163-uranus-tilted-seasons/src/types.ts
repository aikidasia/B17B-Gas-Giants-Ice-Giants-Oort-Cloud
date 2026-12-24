export type GameScreen = 'title' | 'playing' | 'gameover';

export type ViewMode = 'orbit' | 'closeup';

export type ActiveTool = 'tracer' | 'methane' | 'solar' | 'mantle';

export type ProbeType = 'methane' | 'solar' | 'mantle';

export type SeasonPhaseId =
  | 'north_summer'
  | 'spring_equinox'
  | 'south_summer'
  | 'autumn_equinox';

export type ConceptId =
  | 'axial_tilt'
  | 'polar_seasons'
  | 'corkscrew_field'
  | 'solar_wind'
  | 'dark_rings'
  | 'probe_methane'
  | 'probe_solar'
  | 'probe_mantle'
  | 'mission_complete';

export interface ZoneTelemetry {
  illumination: number; // 0 to 1
  tempC: number;
  stateLabel: string;
}

export interface OrbitalTelemetry {
  orbitalYear: number; // 0..84
  orbitalAngle: number; // radians
  spinAngle: number; // radians (17.24 hr rotation visualized)
  seasonId: SeasonPhaseId;
  seasonName: string;
  north: ZoneTelemetry;
  equator: ZoneTelemetry;
  south: ZoneTelemetry;
}

export interface MagSensor {
  id: number;
  // Offset in Uranus-local unscaled coordinates (radius units)
  localAngle: number;
  localDist: number;
  phaseOffset: number;
  pulse: number;
}

export interface TracedFieldArc {
  id: number;
  hemisphere: number; // +1 or -1
  shellRadius: number;
  azimuth: number;
  strength: number;
}

export interface LaunchedProbe {
  id: number;
  type: ProbeType;
  progress: number; // 0..1 flight, >=1 orbiting/scanning
  orbitAngle: number;
  orbitRadius: number;
  startX: number;
  startY: number;
  scanPulse: number;
  completed: boolean;
}

export interface VocabTerm {
  term: string;
  definition: string;
}

export interface ConceptCardData {
  id: ConceptId;
  kicker: string;
  title: string;
  body: string;
  callout: string;
  vocab: VocabTerm[];
}

export interface TutorialStepData {
  step: number;
  total: number;
  kicker: string;
  title: string;
  body: string;
  callout: string;
  vocab: VocabTerm[];
  actionLabel: string;
}

export interface MissionProgress {
  score: number;
  magMappedPct: number;
  sensorsDeployed: number;
  seasonsLogged: SeasonPhaseId[];
  ringScannerUsed: boolean;
  probesUnlocked: Record<ProbeType, boolean>;
  probesLaunched: Record<ProbeType, boolean>;
  conceptsSeen: ConceptId[];
  tutorialDone: boolean;
  missionCompleteShown: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  player: {
    activeTool: ActiveTool;
    viewMode: ViewMode;
    ringScanner: boolean;
    orbitalYear: number;
    magMappedPct: number;
    probesLaunchedCount: number;
    seasonsLoggedCount: number;
  };
  paused: boolean;
  speedMultiplier: number;
  seasonId: SeasonPhaseId;
  tutorialStep: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  jumpToYear(year: number): void;
  setViewMode(mode: ViewMode): void;
  toggleRings(): void;
  deploySensorAt(offsetX: number, offsetY: number): void;
  launchProbe(type: ProbeType): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
