export type Sculptor = 'impacts' | 'volcanism' | 'tectonics' | 'erosion';

export type WorldId =
  | 'moon'
  | 'mars'
  | 'venus'
  | 'mercury'
  | 'io'
  | 'europa'
  | 'titan'
  | 'earth';

export type SensorMode = 'optical' | 'radar';

export type FeatureKind =
  | 'crater_rays'
  | 'central_peak_crater'
  | 'multi_ring_basin'
  | 'shield_volcano'
  | 'caldera_pit'
  | 'lava_channels'
  | 'cryovolcano_dome'
  | 'rift_valley'
  | 'fault_scarp'
  | 'graben_trough'
  | 'ridge_belt'
  | 'braided_river'
  | 'wind_dunes'
  | 'yardangs'
  | 'methane_delta';

export type GameScreen =
  | 'title'
  | 'playing'
  | 'deduction'
  | 'gameover'
  | 'victory';

export interface SculptorMeta {
  id: Sculptor;
  label: string;
  keyHint: string;
  color: string;
  bgTint: string;
  shortHint: string;
}

export interface WorldSpec {
  id: WorldId;
  name: string;
  shiftNumber: number;
  tagline: string;
  material: string;
  atmosphere: string;
  cloudObscured: boolean;
  dominantSculptors: Sculptor[];
  palette: {
    base: string;
    mid: string;
    high: string;
    shadow: string;
    accent: string;
    cloud?: string;
    cloudSwirl?: string;
  };
  tileTemplates: TileTemplate[];
  deductionClue: string;
  realWorldFact: string;
  planetColor: string;
  planetBand: string;
}

export interface TileTemplate {
  featureKind: FeatureKind;
  dominantSculptor: Sculptor;
  secondarySculptor?: Sculptor;
  title: string;
  clueTag: string;
  correctiveTip: string;
  elevationProfile: number[]; // 16 normalized values in [0, 1]
  cloudObscured?: boolean;
}

export interface TerrainTile {
  id: number;
  worldId: WorldId;
  featureKind: FeatureKind;
  dominantSculptor: Sculptor;
  secondarySculptor?: Sculptor;
  title: string;
  clueTag: string;
  correctiveTip: string;
  elevationProfile: number[];
  cloudObscured: boolean;
  seed: number;
  // Belt normalized progress [0 = spawn left, 1 = end right]
  progress: number;
  // Screen-space rendered rect (updated each frame for hit-testing & drag)
  screenX: number;
  screenY: number;
  screenSize: number;
  // Dragging state
  isDragging: boolean;
  dragX: number;
  dragY: number;
  // Sorting animation
  sortingState: 'belt' | 'sorted_correct' | 'sorted_wrong' | 'missed';
  sortTargetX: number;
  sortTargetY: number;
  sortAnimTime: number;
  sortColor: string;
}

export interface GlossaryEntry {
  term: string;
  sculptor: Sculptor | 'tool';
  definition: string;
  example: string;
}

export interface ConceptPopup {
  id: string;
  badge: string;
  title: string;
  body: string;
  tip: string;
  vocabTerm?: string;
  vocabDef?: string;
}

export interface ShiftEvidence {
  counts: Record<Sculptor, number>;
  material: string;
  atmosphere: string;
  sampleNotes: string[];
}

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  discoveredWorlds: WorldId[];
  tutorialCompleted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  streak: number;
  bestStreak: number;
  shiftIndex: number; // 0..7
  totalShifts: number;
  worldId: WorldId;
  tilesSortedInShift: number;
  tilesRequiredInShift: number;
  correctCount: number;
  totalAttempts: number;
  sensorMode: SensorMode;
  radarUnlocked: boolean;
  reliefUnlocked: boolean;
  reliefActive: boolean;
  isPaused: boolean;
  activePopup: ConceptPopup | null;
  tutorialStep: number; // 0 = inactive, 1..3 = interactive steps
  player: {
    activeTileId: number | null;
    activeTileSculptor: Sculptor | null;
    beltSpeed: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(skipTutorial?: boolean): void;
  sortActiveTile(sculptor: Sculptor): boolean;
  selectWorldDeduction(worldId: WorldId): boolean;
  setSensorMode(mode: SensorMode): void;
  toggleReliefScanner(): void;
  dismissPopup(): void;
  openGlossary(): void;
  closeGlossary(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
