export type WorldId = 'earth' | 'jupiter' | 'saturn' | 'uranus' | 'mars';

export type GasType = 'O2_N2' | 'H2' | 'CO2';

export type FieldGeometry = 'dipole' | 'tilted_offset' | 'crustal_patches';

export type SpectrumView = 'mix' | 'uv';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface VocabEntry {
  term: string;
  definition: string;
}

export interface WorldConfig {
  id: WorldId;
  name: string;
  badge: string;
  subtitle: string;
  targetGas: GasType;
  targetField: FieldGeometry;
  targetTiltDeg: number;
  tiltToleranceDeg: number;
  defaultTiltDeg: number;
  wavelengthLabel: string;
  shieldStrength: number; // 0..1 baseline deflector strength
  planetColors: {
    coreLight: string;
    coreMid: string;
    coreDark: string;
    atmosphere: string;
    accent: string;
  };
  auroraColors: {
    primary: string;
    secondary: string;
    uvPrimary: string;
    uvSecondary: string;
  };
  hasRings?: boolean;
  ringTiltRad?: number;
  hasIoTorus?: boolean;
  conceptIntro?: {
    kicker: string;
    title: string;
    body: string;
    vocab: VocabEntry[];
  };
  sciencePopup: {
    title: string;
    summary: string;
    realWorldToolTitle: string;
    realWorldToolText: string;
    vocab: VocabEntry[];
  };
}

export interface TutorialStep {
  id: number;
  sectionId: 'sec-gas' | 'sec-field' | 'sec-tilt' | 'sec-shield';
  title: string;
  body: string;
}

export interface SaveData {
  schemaVersion: number;
  synthesizedWorlds: WorldId[];
  seenConcepts: string[];
  tutorialCompleted: boolean;
  score: number;
  activeWorld: WorldId;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  player: {
    activeWorld: WorldId;
    selectedGas: GasType;
    selectedField: FieldGeometry;
    tiltDeg: number;
    resonance: number;
    shieldStability: number;
    gustTested: boolean;
    spectrumView: SpectrumView;
    synthesizedCount: number;
    synthesizedWorlds: WorldId[];
    tutorialStep: number;
    tutorialCompleted: boolean;
    readyToSynthesize: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectWorld(id: WorldId): void;
  triggerGust(): void;
  synthesizeCurrent(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
