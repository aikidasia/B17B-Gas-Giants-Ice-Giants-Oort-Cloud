export type ProbeId = 'voyager1' | 'voyager2';

export type ScreenState = 'title' | 'playing' | 'gameover';

export type ZoneId =
  | 'solar_wind'
  | 'termination_shock'
  | 'heliosheath'
  | 'heliopause'
  | 'interstellar';

export type TutorialStep =
  | 'repair_antenna'
  | 'pitch_calibration'
  | 'shield_test'
  | 'complete';

export interface ProbeConfig {
  id: ProbeId;
  name: string;
  spriteKey: string;
  crossingYear: number;
  startAu: number;
  terminationShockAu: number;
  heliopauseAu: number;
  endAu: number;
  hasDirectPlasmaSensor: boolean;
  accentColor: number;
  accentHex: string;
}

export interface TelemetrySample {
  distanceAu: number;
  zone: ZoneId;
  zoneLabel: string;
  solarWindKmS: number;
  plasmaDensityCm3: number;
  plasmaFreqKhz: number;
  cosmicRayCtsS: number;
  turbulence: number;
  boundaryWindow: 'none' | 'termination_shock' | 'heliopause';
}

export interface EducationalConcept {
  id: string;
  badge: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDefinition: string;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  probe: ProbeId;
  score: number;
  lives: number;
  integrity: number;
  distanceAu: number;
  zone: ZoneId;
  tutorialStep: TutorialStep;
  shieldActive: boolean;
  shieldEnergy: number;
  terminationShockLogged: boolean;
  heliopauseLogged: boolean;
  popupOpen: boolean;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
  };
  telemetry: TelemetrySample;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(probe?: ProbeId): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
