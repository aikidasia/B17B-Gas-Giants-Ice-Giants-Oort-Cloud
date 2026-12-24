export type GameScreen = 'title' | 'tutorial' | 'aiming' | 'falling' | 'puzzle' | 'journal' | 'gameover';

export type TheoryId = 'upwelling' | 'shatter';

export interface ConceptCard {
  id: string;
  eyebrow: string;
  title: string;
  plainDefinition: string;
  realWorldLink: string;
  termBadge: string;
}

export interface EvidenceNodeDef {
  id: string;
  depthKm: number; // 0..20
  offsetX: number; // horizontal distance from cliff face in px
  label: string;
  clueText: string;
  favorsTheory: TheoryId;
}

export interface TheoryPuzzleQuestion {
  id: string;
  evidenceTitle: string;
  observation: string;
  correctTheory: TheoryId;
  explanation: string;
}

export interface MissionConfig {
  id: number;
  title: string;
  subtitle: string;
  briefing: string;
  targetDepthKm: number;
  shrapnelRate: number; // spawns per real second
  shrapnelSpeed: number; // px/s
  hasCryoVents: boolean;
  evidenceNodes: EvidenceNodeDef[];
  puzzleQuestions: TheoryPuzzleQuestion[];
}

export interface RunTelemetry {
  missionId: number;
  missionTitle: string;
  maxDepthKm: number;
  simDropSeconds: number;
  peakVelocityMs: number;
  beaconsScanned: number;
  beaconsTotal: number;
  shrapnelHits: number;
  completedFloor: boolean;
  puzzleScore: number;
  puzzleTotal: number;
  score: number;
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  missionId: number;
  missionTitle: string;
  maxDepthKm: number;
  simDropSeconds: number;
  peakVelocityMs: number;
  beaconsScanned: number;
  beaconsTotal: number;
  theoryConclusion: string;
  score: number;
}

export interface SaveData {
  schemaVersion: number;
  completedTutorial: boolean;
  seenConcepts: string[];
  unlockedMission: number; // 1..3
  highScore: number;
  journal: JournalEntry[];
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: GameScreen;
  score: number;
  lives: number;
  missionId: number;
  depthKm: number;
  simDropSeconds: number;
  velocityMs: number;
  beaconsScanned: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(missionId: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
