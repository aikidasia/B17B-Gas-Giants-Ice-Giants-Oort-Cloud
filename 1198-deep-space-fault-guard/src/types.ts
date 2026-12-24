export type GameScreen = 'title' | 'playing' | 'gameover';
export type GameMode = 'tutorial' | 'mission' | 'sandbox';
export type ChannelId = 'A' | 'B' | 'C';
export type ConceptId = 'bit_flip' | 'tmr' | 'majority_voter' | 'watchdog' | 'safe_mode';

export interface CircuitConfig {
  voterEnabled: boolean;
  autoScrubEnabled: boolean;
  watchdogEnabled: boolean;
  autoEarthLockEnabled: boolean;
}

export interface ChannelState {
  id: ChannelId;
  corrupted: boolean;
  bits: string;
  scrubTimer: number;
  hitFlash: number;
}

export interface SafeModeState {
  active: boolean;
  antennaLocked: boolean;
  antennaAngle: number;
  targetAngle: number;
  rebootProgress: number; // 0 to 1
  reason: string;
}

export interface TelemetrySnapshot {
  bitsA: string;
  bitsB: string;
  bitsC: string;
  corruptedA: boolean;
  corruptedB: boolean;
  corruptedC: boolean;
  voteOutput: string;
  voteStatus: 'clean' | 'masked' | 'critical' | 'bypassed';
  voteDetail: string;
}

export interface RunStats {
  score: number;
  science: number; // 0 to 100
  integrity: number; // 0 to 100
  bitFlipsOutvoted: number;
  manualScrubs: number;
  cleanReboots: number;
  phase: number; // 1, 2, 3
  victory: boolean;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestScience: number;
  tutorialCompleted: boolean;
  seenConcepts: ConceptId[];
}

export interface ConceptEntry {
  id: ConceptId;
  shortLabel: string;
  tag: string;
  title: string;
  body: string;
  howItWorks: string;
  realWorld: string;
}

export interface TutorialStepDef {
  index: number;
  tag: string;
  body: string;
  conceptToShow?: ConceptId;
  actionButtonLabel?: string;
  highlightToggle?: keyof CircuitConfig;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    mode: GameMode;
    score: number;
    lives: number;
    science: number;
    integrity: number;
    safeMode: boolean;
    tutorialStep: number;
    player: { x: number; y: number };
    config: CircuitConfig;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMode(mode: GameMode): void;
  injectBitFlip(channel: ChannelId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
