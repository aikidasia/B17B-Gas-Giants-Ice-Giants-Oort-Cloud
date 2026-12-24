export type GameScreen = 'title' | 'playing' | 'gameover';
export type GameMode = 'tutorial' | 'challenge' | 'sandbox';

export type RatioId = '1:1' | '5:4' | '4:3' | '3:2' | '8:5' | '2:1' | '4:1';

export interface TuningForkDef {
  id: RatioId;
  label: string;
  numerator: number;
  denominator: number;
  /** Frequency multiplier relative to root note (C4 = 261.63 Hz) */
  freqRatio: number;
  /** Orbital angular speed multiplier relative to base orbit */
  speedMultiplier: number;
  intervalName: string;
  shortInterval: string;
  color: number;
  hexColor: string;
  unlockedByDefault: boolean;
  plainExplanation: string;
}

export interface BodyTemplate {
  id: string;
  name: string;
  spriteKey: string;
  orbitRadiusFactor: number; // fraction of max orrery radius (0.28..0.92)
  eccentricity?: number; // >0 for Pluto's crossing ellipse!
  ellipseRotation?: number;
  sizeFactor: number; // relative visual diameter
  targetRatio: RatioId;
  initialRatio: RatioId | 'chaotic';
  initialChaoticSpeed?: number;
  initialAngle: number;
  accentColor: number;
  lockedInitially?: boolean;
}

export interface StageDef {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  centerSprite: string;
  centerName: string;
  bpm: number;
  durationSec: number;
  targetStability: number;
  requiredLockHits: number;
  unlockForkId: RatioId | null;
  introLessonId: string;
  bodies: BodyTemplate[];
}

export interface PopupLesson {
  id: string;
  kicker: string;
  title: string;
  emblem: string;
  bodyHtml: string;
  calloutHtml: string;
  buttonLabel: string;
}

export interface OrbitalBodyState {
  id: string;
  name: string;
  spriteKey: string;
  orbitRadiusFactor: number;
  eccentricity: number;
  ellipseRotation: number;
  sizeFactor: number;
  accentColor: number;
  targetRatio: RatioId;
  assignedRatio: RatioId | 'chaotic';
  angularSpeed: number; // radians per second (normalized to BPM)
  angle: number;
  prevAngle: number;
  stability: number; // 0..100
  lockHits: number;
  requiredHits: number;
  locked: boolean;
  ejected: boolean;
  ejectX: number;
  ejectY: number;
  ejectVx: number;
  ejectVy: number;
  pulseGlow: number; // 0..1 flash on hit/conjunction
  errorFlash: number; // 0..1 red static flash on miss
  wobblePhase: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  tutorialCompleted: boolean;
  highestStageCleared: number;
  unlockedForks: RatioId[];
  seenLessons: string[];
}

export interface HudSnapshot {
  screen: GameScreen;
  mode: GameMode;
  stageIndex: number;
  stageTitle: string;
  stageSubtitle: string;
  stability: number;
  score: number;
  combo: number;
  timeRemaining: number;
  bpm: number;
  selectedFork: RatioId;
  selectedBodyId: string | null;
  unlockedForks: RatioId[];
  tutorialStep: number;
  tutorialProgress: number;
  tutorialGoal: number;
  coachStepText: string;
  coachBodyText: string;
  sandboxAutoPlay: boolean;
  sandboxChaos: boolean;
  bodyCount: number;
  muted: boolean;
  modalOpen: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    mode: GameMode;
    score: number;
    lives: number;
    stability: number;
    combo: number;
    stageIndex: number;
    tutorialStep: number;
    modalOpen: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMode(mode: GameMode, stageIndex?: number): void;
  triggerBeatTap(bodyId?: string): string;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
