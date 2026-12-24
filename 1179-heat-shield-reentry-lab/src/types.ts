export type PlanetId = 'earth' | 'mars' | 'titan' | 'venus' | 'jupiter';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type SimPhase = 'prep' | 'flight' | 'replay' | 'report';

export type MissionOutcome =
  | 'pending'
  | 'safe_landing'
  | 'skip_out'
  | 'burn_up'
  | 'structural_g'
  | 'impact_fast';

export type BadgeId =
  | 'mission_cleared'
  | 'corridor_ace'
  | 'thermal_survivor'
  | 'minimalist_shield';

export type ConceptId =
  | 'entry_corridor'
  | 'bow_shock'
  | 'ablation'
  | 'g_force'
  | 'skip_reentry'
  | 'radiative_heating';

export interface AtmosphereBand {
  name: string;
  minAltKm: number;
  maxAltKm: number;
  color: string;
  labelColor: string;
}

export interface PlanetConfig {
  id: PlanetId;
  name: string;
  subtitle: string;
  difficulty: string;
  briefing: string;
  realWorldNote: string;
  radiusKm: number;
  surfaceGravity: number; // m/s^2
  rho0: number; // kg/m^3 at 0 km reference
  scaleHeightKm: number; // km
  entryAltKm: number; // km
  deployAltKm: number; // km where chute/signal succeeds
  maxDeploySpeedMs: number; // m/s max speed for safe chute deploy
  entrySpeedKmS: number; // km/s
  angleMinDeg: number; // steepest (most negative), e.g. -14
  angleMaxDeg: number; // shallowest (least negative), e.g. -2
  angleDefaultDeg: number;
  corridorHintMinDeg: number; // steeper bound of visual target band
  corridorHintMaxDeg: number; // shallower bound of visual target band
  shieldMinMm: number;
  shieldMaxMm: number;
  shieldDefaultMm: number;
  minimalistShieldMm: number; // threshold for Minimalist Shield badge
  baseMassKg: number;
  shieldAreaM2: number;
  cd: number;
  liftToDrag: number;
  maxG: number; // structural G limit
  convectiveCoeff: number; // tuned Sutton-Graves coefficient
  radiativeCoeff: number; // tuned radiative heating multiplier (Venus/Jupiter)
  ablationHeatJPerKg: number; // effective heat of ablation
  shieldDensityKgM3: number;
  successLabel: string;
  surfaceColor: string;
  surfaceEdgeColor: string;
  horizonGlow: string;
  bands: AtmosphereBand[];
}

export interface TelemetryFrame {
  t: number; // seconds
  altKm: number;
  speedKmS: number;
  gammaDeg: number;
  thetaRad: number;
  gLoad: number;
  heatFluxMW: number;
  surfaceTempK: number;
  shieldMm: number;
  shieldPct: number;
  plasmaIntensity: number; // 0..1+
  radiativeRatio: number; // 0..1 (shifts plasma toward violet/cyan)
  chuteDeployed: boolean;
}

export interface MissionReport {
  planetId: PlanetId;
  outcome: MissionOutcome;
  outcomeTitle: string;
  outcomeExplanation: string;
  entryAngleDeg: number;
  initialShieldMm: number;
  finalShieldMm: number;
  finalShieldPct: number;
  shieldMassAblatedKg: number;
  peakG: number;
  peakTempK: number;
  peakHeatFluxMW: number;
  peakHeatTimeS: number;
  peakGTimeS: number;
  flightDurationS: number;
  badgesEarned: BadgeId[];
  scoreAwarded: number;
  newlyUnlockedPlanet: PlanetId | null;
}

export interface SaveData {
  schemaVersion: number;
  completedPlanets: PlanetId[];
  badgesByPlanet: Partial<Record<PlanetId, BadgeId[]>>;
  bestScoreByPlanet: Partial<Record<PlanetId, number>>;
  seenConcepts: ConceptId[];
  tutorialCompleted: boolean;
  sandboxUnlockAll: boolean;
  totalScore: number;
}

export interface GameHandleState {
  screen: GameScreen;
  phase: SimPhase;
  score: number;
  lives: number;
  planetId: PlanetId;
  entryAngleDeg: number;
  shieldMm: number;
  timeScale: number;
  paused: boolean;
  outcome: MissionOutcome;
  player: {
    altKm: number;
    speedKmS: number;
    gLoad: number;
    shieldPct: number;
    surfaceTempK: number;
    gammaDeg: number;
  };
  completedCount: number;
  tutorialOpen: boolean;
  activeConcept: ConceptId | null;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  selectPlanet(id: PlanetId): void;
  setConfig(angleDeg: number, shieldMm: number): void;
  launch(): void;
  startReplay(): void;
  resetPrep(): void;
  dismissOverlay(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
