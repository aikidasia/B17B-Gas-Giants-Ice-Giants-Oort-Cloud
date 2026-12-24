export type GameScreen = 'title' | 'playing' | 'gameover';
export type MissionPhase = 'plot' | 'scan' | 'intercept' | 'complete' | 'failed';
export type OrbitClass = 'bound' | 'interstellar';
export type PaintThemeId = 'cyan' | 'amber' | 'violet' | 'emerald';

export interface PaintTheme {
  id: PaintThemeId;
  name: string;
  description: string;
  unlockScore: number;
  cssClass: string;
  primaryHex: number;
  secondaryHex: number;
  gridHex: number;
  hyperbolaHex: number;
  ellipseHex: number;
  swatchColor: string;
  swatchSecondary: string;
}

export interface SpectralChannel {
  label: string;
  percent: number;
  color: string;
}

export interface HypothesisOption {
  id: string;
  title: string;
  detail: string;
  isCorrect: boolean;
  isPartial?: boolean;
  feedback: string;
}

export interface MissionData {
  id: string;
  code: string;
  name: string;
  year: string;
  spriteKey: 'oumuamua' | 'borisov' | 'meteoroid';
  orbitClass: OrbitClass;
  eccentricity: number;
  perihelionAU: number;
  omegaRad: number;
  direction: 1 | -1;
  tumbleRate: number;
  hasComa: boolean;
  hasNonGravPush: boolean;
  scanSubtitle: string;
  anomalyBadge: string;
  spectrum: SpectralChannel[];
  hypothesisQuestion: string;
  hypotheses: HypothesisOption[];
  unlockLogIds: string[];
  summaryText: string;
  meteoroidCount: number;
  targetSpeedFactor: number;
}

export interface ExplainerCard {
  id: string;
  badge: string;
  title: string;
  body: string;
  analogy: string;
  formula?: string;
}

export interface EncyclopediaEntry {
  id: string;
  category: string;
  title: string;
  summary: string;
  realWorld: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  missionsCompleted: number;
  unlockedLogs: string[];
  unlockedPaints: PaintThemeId[];
  activePaint: PaintThemeId;
  seenExplainers: string[];
  tutorialDone: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    phase: MissionPhase;
    missionIndex: number;
    missionName: string;
    score: number;
    highScore: number;
    lives: number;
    player: { x: number; y: number; vx: number; vy: number; boost: number };
    target: { x: number; y: number; rAU: number; speedKmS: number };
    plotMatchPct: number;
    activePaint: PaintThemeId;
    unlockedLogsCount: number;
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
