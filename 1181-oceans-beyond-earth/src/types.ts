export type WorldId =
  | 'earth'
  | 'enceladus'
  | 'europa'
  | 'ganymede'
  | 'callisto'
  | 'titan'
  | 'pluto';

export type LabMode = 'volume' | 'depth' | 'habitability';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface SonarHotspot {
  id: string;
  depthKm: number;
  label: string;
  detail: string;
  glossaryTermId?: string;
}

export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface WorldData {
  id: WorldId;
  order: number;
  name: string;
  parentBody: string;
  tagline: string;
  spritePath: string;
  accentColor: string;
  diameterKm: number;
  /** Target liquid water volume in multiples of Earth's oceans */
  waterVolumeEarthX: number;
  waterRangeLabel: string;
  /** Sphere increment unit when stacking water spheres */
  sphereStepX: number;
  /** Larger quick-stack increment if applicable */
  sphereBigStepX?: number;
  /** Plain-language summary of where the water hides */
  waterSummary: string;
  /** Real-world spacecraft/instrument workflow note */
  instrumentNote: string;
  /** Depth & Pressure cross-section model */
  iceShellKm: number;
  oceanDepthKm: number;
  highPressureIceKm: number;
  maxDepthKm: number;
  maxPressureMpa: number;
  earthAtmEquivalent: string;
  pressureAnalogy: string;
  temperatureRange: string;
  seafloorContact: boolean;
  seafloorSummary: string;
  hotspots: SonarHotspot[];
  /** Habitability metrics (Energy + Water) */
  energySources: string[];
  waterScore: number; // 0-40
  energyScore: number; // 0-40
  chemistryScore: number; // 0-20
  habitabilityScore: number; // 0-100
  habitabilityNote: string;
  /** Quiz to unlock the next world */
  quiz: QuizQuestion[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  shortDef: string;
  kidFriendlyAnalogy: string;
}

export interface ConceptPopup {
  id: string;
  kicker: string;
  title: string;
  body: string;
  analogy: string;
  realWorldTool: string;
}

export interface TutorialStep {
  title: string;
  kicker: string;
  body: string;
  highlightMode?: LabMode;
  actionHint: string;
}

export interface WorldProgress {
  stackedWaterX: number;
  volumeLogged: boolean;
  discoveredHotspots: string[];
  depthScanned: boolean;
  quizPassed: boolean;
}

export interface SaveData {
  schemaVersion: number;
  unlockedWorlds: WorldId[];
  activeWorld: WorldId;
  activeMode: LabMode;
  worldProgress: Record<WorldId, WorldProgress>;
  seenConcepts: string[];
  tutorialDone: boolean;
  userRanking: WorldId[];
  rankingVerified: boolean;
  score: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: {
      activeWorld: WorldId;
      activeMode: LabMode;
      unlockedCount: number;
      loggedVolumes: number;
      scannedDepths: number;
      quizzesPassed: number;
      probeDepthKm: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
