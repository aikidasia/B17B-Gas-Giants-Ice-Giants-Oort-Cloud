export type MoleculeId =
  | 'water'
  | 'sulfuric_acid'
  | 'co2'
  | 'methane'
  | 'ammonia'
  | 'liquid_carbon';

export type WorldId =
  | 'earth'
  | 'mars'
  | 'venus'
  | 'titan'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export type PhaseZone = 'SOLID' | 'LIQUID' | 'GAS' | 'SUPERCRITICAL';

export type HostExpression = 0 | 1 | 2 | 3; // 0: neutral, 1: excited/talking, 2: alert/shocked, 3: celebrating

export interface MoleculeSpec {
  id: MoleculeId;
  name: string;
  formula: string;
  shortName: string;
  color: string;
  /** Chart temperature axis bounds (Kelvin) */
  minTempK: number;
  maxTempK: number;
  /** Chart log10(pressure in bar) bounds */
  minLogP: number;
  maxLogP: number;
  /** Triple point in normalized [0..1] chart coordinates (x = temp, y = pressure where 0 is bottom, 1 is top) */
  tripleX: number;
  tripleY: number;
  /** Critical point in normalized [0..1] chart coordinates */
  criticalX: number;
  criticalY: number;
  /** Melting slope tilt (positive = normal, negative = water-like) */
  meltTilt: number;
  /** Plain-English K-12 description */
  kidSummary: string;
}

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  body: string;
  vocab: string;
  expression: HostExpression;
}

export interface WorldSpec {
  id: WorldId;
  name: string;
  subtitle: string;
  spriteKey: string;
  spriteScale: number;
  accentColor: string;
  radarTint: number;
  moleculeId: MoleculeId;
  /** Target gauge values in [0..100] slider space for this world's condensation zone */
  targetTempPct: number;
  targetPressPct: number;
  /** Acceptable radius in slider units for a locked-in forecast */
  tolerancePct: number;
  /** Initial starting slider values */
  startTempPct: number;
  startPressPct: number;
  /** Display telemetry strings shown in the incoming satellite readout */
  cloudPressLabel: string;
  cloudTempLabel: string;
  /** Phenomenon description and broadcast clue */
  phenomenon: string;
  hostClue: string;
  tickerLine: string;
  successFact: string;
  /** Time limit in seconds */
  deadlineSec: number;
  /** Number of sudden pressure spikes during this forecast */
  spikeCount: number;
  /** Weather particle style for Phaser radar */
  weatherEffect:
    | 'water_rain'
    | 'dust_dryice'
    | 'acid_virga'
    | 'methane_monsoon'
    | 'ammonia_mushball'
    | 'helium_hex'
    | 'uranus_diamond'
    | 'neptune_supersonic';
  /** Optional concept card shown when arriving at this world for the first time */
  conceptCardId?: string;
}

export interface SaveData {
  highScore: number;
  unlockedWorlds: number;
  completedShifts: number;
  seenConcepts: string[];
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  worldIndex: number;
  worldId: WorldId;
  selectedMolecule: MoleculeId | null;
  tempPct: number;
  pressPct: number;
  timeRemaining: number;
  tutorialActive: boolean;
  tutorialStep: number;
  spikeActive: boolean;
  modalOpen: boolean;
  lockedIn: boolean;
  forecastsCorrect: number;
  forecastsAttempted: number;
  player: {
    x: number;
    y: number;
    ready: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(skipTutorial?: boolean): void;
  selectMolecule(id: MoleculeId): void;
  setGauges(pressPct: number, tempPct: number): void;
  submitForecast(): void;
  dismissModal(): void;
  nextWorld(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
