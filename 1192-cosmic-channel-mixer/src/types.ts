export type ScreenState = 'title' | 'playing' | 'gameover';
export type ColorMode = 'true' | 'false';
export type PlanetId = 'jupiter' | 'uranus' | 'neptune';
export type FilterId = 'red' | 'green' | 'blue' | 'uv' | 'methane' | 'ir';

export interface FilterChannelConfig {
  id: FilterId;
  label: string;
  wavelength: string;
  shortCode: string;
  swatchColor: string;
  /** RGB tint weights in True Color mode */
  trueColorTint: [number, number, number];
  /** RGB tint weights in False-Color Science mode */
  falseColorTint: [number, number, number];
  /** Optimal X/Y alignment offset in pixels (always 0, 0 in planet space) */
  targetOffsetX: number;
  targetOffsetY: number;
  /** Starting uncalibrated spacecraft drift offset in pixels */
  initialOffsetX: number;
  initialOffsetY: number;
  /** Optimal exposure gain (1.0 = calibrated) */
  targetExposure: number;
  /** Starting uncalibrated exposure drift */
  initialExposure: number;
  /** Kid-friendly plain-language summary */
  plainExplanation: string;
  /** Real spacecraft science context */
  scienceDetail: string;
}

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  body: string;
  tip: string;
}

export interface TriviaCard {
  planetId: PlanetId;
  title: string;
  subtitle: string;
  imagePath: string;
  facts: string[];
  realWorldNote: string;
}

export interface MissionConfig {
  id: PlanetId;
  index: number;
  planetName: string;
  subtitle: string;
  probeName: string;
  /** Starting color mode when mission loads */
  initialMode: ColorMode;
  /** Mode required to achieve full 100% scientific calibration */
  targetMode: ColorMode;
  objectiveText: string;
  channels: FilterChannelConfig[];
  introConcept: ConceptCard;
  trivia: TriviaCard;
  trueGlowColor: string;
  falseGlowColor: string;
}

export interface ChannelState {
  id: FilterId;
  enabled: boolean;
  offsetX: number;
  offsetY: number;
  exposure: number;
  locked: boolean;
  accuracy: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestAccuracy: Record<PlanetId, number>;
  completedMissions: PlanetId[];
  unlockedTrivia: PlanetId[];
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  highScore: number;
  lives: number;
  missionIndex: number;
  missionId: PlanetId;
  mode: ColorMode;
  accuracy: number;
  blinking: boolean;
  selectedChannelId: FilterId;
  tutorialStep: number;
  completedMissions: PlanetId[];
  unlockedTrivia: PlanetId[];
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(index: number): void;
  autoCalibrateForTest(): void;
  submitCalibration(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
