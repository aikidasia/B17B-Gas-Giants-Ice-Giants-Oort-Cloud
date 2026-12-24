export type ScreenState = 'title' | 'playing' | 'stage_clear' | 'certificate' | 'gameover';

export type PhenomenonType = 'haze' | 'ring_scatter' | 'thermal_spike' | 'deep_refraction';

export interface WizardStep {
  badge: string;
  title: string;
  body: string;
  callout: string;
}

export interface AtmosphericLayer {
  id: string;
  name: string;
  altitudeKm: number;
  temperatureK: number;
  pressureLabel: string;
  pressureMbar: number;
  phenomenon: PhenomenonType;
  /** Target Baseline Filter value (0..100) where cosmic noise is minimized */
  targetFilter: number;
  /** Target Spectral Spectrometer value (0..100) that aligns model curve to refraction dip */
  targetSpec: number;
  /** Base refraction bending strength (0..1) */
  bendStrength: number;
  /** Ring/haze scatter amplitude flutter intensity (0..1) */
  scatterIntensity: number;
  /** Thermal spike upward frequency surge intensity (0..1) */
  thermalIntensity: number;
  /** Ring particle size in cm (when phenomenon is ring_scatter) */
  ringParticleCm?: number;
  /** Ring optical depth / density label */
  ringDensityLabel?: string;
  /** Optional wizard concept key to trigger when entering this layer for the first time */
  conceptKey?: string;
  /** Short plain-language hint shown in the live objective strip */
  objectiveHint: string;
}

export interface PlanetTheme {
  id: 'saturn' | 'pluto';
  name: string;
  coreColor: string;
  limbColor: string;
  hazeInner: string;
  hazeOuter: string;
  hasRings: boolean;
  ringColor: string;
  maxAltitudeKm: number;
  minTempK: number;
  maxTempK: number;
}

export interface MissionStage {
  index: number;
  id: string;
  title: string;
  shortName: string;
  planet: PlanetTheme;
  introConceptKey: string;
  summaryText: string;
  layers: AtmosphericLayer[];
}

export interface LayerMeasurement {
  stageId: string;
  planetId: 'saturn' | 'pluto';
  layerId: string;
  layerName: string;
  altitudeKm: number;
  measuredTempK: number;
  trueTempK: number;
  pressureLabel: string;
  pressureMbar: number;
  accuracyPct: number;
  phenomenon: PhenomenonType;
  ringParticleCm?: number;
  ringDensityLabel?: string;
}

export interface SavedProfile {
  bestScore: number;
  bestAccuracy: number;
  campaignsCompleted: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  stageIndex: number;
  stageName: string;
  layerIndex: number;
  layersLockedInStage: number;
  totalLayersInStage: number;
  probeProgress: number;
  filterValue: number;
  specValue: number;
  filterMatch: number;
  specMatch: number;
  signalLockReady: boolean;
  wizardOpen: boolean;
  player: {
    x: number;
    y: number;
    altitudeKm: number;
    temperatureK: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(stageIndex?: number): void;
  dismissWizard(): void;
  lockCurrentLayer(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
