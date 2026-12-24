export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export type ViewMode = 'orbital' | 'surface' | 'split';

export type HazardType =
  | 'crustal_fissure'
  | 'radiation_surge'
  | 'signal_reboot'
  | 'resonance_shift'
  | 'plume_surge';

export type ConceptId =
  | 'laplace_resonance'
  | 'tidal_flexing'
  | 'volcanic_plumes'
  | 'plasma_torus'
  | 'crustal_fissure'
  | 'radiation_surge'
  | 'signal_reboot'
  | 'resonance_shift'
  | 'plume_surge';

export interface EducationConcept {
  id: ConceptId;
  category: string;
  title: string;
  summary: string;
  realWorldScience: string;
}

export interface TutorialStep {
  id: string;
  stepLabel: string;
  title: string;
  instruction: string;
  hint: string;
  checkComplete?: (state: SimulationState) => boolean;
}

export interface MissionPhase {
  index: number;
  name: string;
  threshold: number; // Research progress % to enter this phase
  toolUnlocked: string;
  objectiveText: string;
  conceptToTrigger?: ConceptId;
}

export interface VolcanoNode {
  id: string;
  name: string;
  angleRad: number; // position around Io's surface disk
  radiusFrac: number; // 0..0.85 from center
  baseActivity: number; // 0.6..1.2
  plumeHeightKm: number; // dynamic 0..380 km
  surging: boolean;
  evacuated: boolean;
}

export interface ActiveHazard {
  type: HazardType;
  title: string;
  description: string;
  timeRemaining: number;
  maxTime: number;
  // Hazard-specific state:
  targetFreqMHz?: number;
  currentFreqMHz?: number;
  targetVolcanoId?: string;
  shieldThreshold?: number;
  fissureAngleRad?: number;
  resolved: boolean;
}

export interface SimulationState {
  screen: GameScreen;
  viewMode: ViewMode;
  sandboxMode: boolean;
  paused: boolean;
  timeScale: number;

  // Player-tuned orbital parameters
  eccentricity: number; // 0.000 to 0.012 (real Io ~ 0.0041)
  resonancePull: number; // 0 to 100 (%)
  targetEccMin: number;
  targetEccMax: number;
  targetResMin: number;
  targetResMax: number;

  // Orbital mechanics (radians)
  simTimeDays: number;
  ioAngle: number;
  europaAngle: number;
  ganymedeAngle: number;
  probeAngle: number;
  conjunctionStrength: number; // 0..1 spikes when Io aligns with Europa/Ganymede

  // Derived geophysics
  tidalFlexMeters: number; // 0..125 m
  tidalHeatingTW: number; // terawatts (real Io ~100 TW)
  magmaPressure: number; // 0..100%
  activeVolcanoes: number; // 0..420
  maxPlumeKm: number; // 0..380 km
  plasmaTorusIntensity: number; // 0..1
  auroraIntensity: number; // 0..1
  inOptimalZone: boolean;

  // Probe & Mission progression
  shieldPower: number; // 0..100
  shieldBoosted: boolean;
  probeIntegrity: number; // 0..100
  signalStrength: number; // 0..100
  researchProgress: number; // 0..100
  score: number;
  phaseIndex: number; // 0..4
  hazardsResolved: number;
  peakFlexMeters: number;
  peakPlumeKm: number;

  // Volcanoes & Hazards
  volcanoes: VolcanoNode[];
  activeHazard: ActiveHazard | null;
  hazardCooldown: number;

  // Education & Onboarding
  tutorialActive: boolean;
  tutorialStepIndex: number;
  seenConcepts: ConceptId[];
  pendingConcept: ConceptId | null;
  glossaryOpen: boolean;

  // Last toast feedback
  lastEventMessage: string;
  lastEventNonce: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    phase: number;
    researchProgress: number;
    tidalFlexMeters: number;
    maxPlumeKm: number;
    activeVolcanoes: number;
    viewMode: ViewMode;
    activeHazard: HazardType | null;
    player: {
      probeIntegrity: number;
      eccentricity: number;
      resonancePull: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  setView(mode: ViewMode): void;
  triggerHazard(type: HazardType): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
