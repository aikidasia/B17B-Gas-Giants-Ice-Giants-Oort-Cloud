export type WorldZone =
  | 'inner-rocky'
  | 'gas-giant'
  | 'ice-giant'
  | 'ocean-volcanic-moon'
  | 'ringed-moon'
  | 'kuiper-fossil';

export interface WorldData {
  id: string;
  name: string;
  subtitle: string;
  chapterId: number;
  kind: 'planet' | 'moon';
  parentId?: string; // for moons
  zone: WorldZone;
  zoneLabel: string;
  // Physical fingerprint (shown on matching cards)
  density: number; // g/cm³
  densityNote: string;
  rings: string;
  atmosphere: string;
  geology: string;
  // Additional museum-poster data (shown on info card)
  radiusKm: number;
  distanceLabel: string;
  systemLink: string; // connects to solar wind, frost line, Jovian shepherding, tidal heating, Kuiper fossils
  missionNote: string;
  accentColor: string;
  // Orrery orbital layout (stylized museum-poster proportions so all worlds are clickable)
  orbitRing: number; // 1..9 for planets/kuiper; moon index for moons
  orbitSpeed: number; // radians per second (negative = retrograde, e.g. Triton)
  initialAngle: number; // radians
  visualRadius: number; // base display radius on orrery
}

export interface ChapterData {
  id: number;
  title: string;
  badge: string;
  isWarmup?: boolean;
  worldIds: string[];
  conceptTitle: string;
  conceptSubtitle: string;
  conceptBody: string;
  conceptKeyFact: string;
  conceptTerms: string[]; // glossary term IDs highlighted in this chapter
  accentColor: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  pronunciation?: string;
  shortDef: string;
  analogy: string;
  accentColor: string;
}

export type GameScreen = 'title' | 'playing' | 'gameover';
export type ViewMode = 'atlas' | 'orrery';

export interface AtlasSaveData {
  schemaVersion: number;
  solvedIds: string[];
  currentChapterIndex: number;
  score: number;
  bestScore: number;
  streak: number;
  attempts: number;
  correctMatches: number;
  tutorialSeen: boolean;
  seenChapterConcepts: number[];
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    viewMode: ViewMode;
    score: number;
    bestScore: number;
    lives: number;
    streak: number;
    solvedCount: number;
    totalWorlds: number;
    chapter: number;
    chapterTitle: string;
    selectedWorldId: string | null;
    selectedCardId: string | null;
    modalOpen: string | null;
    player: { x: number; y: number; rank: string };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  solveCurrentWorld?(worldId?: string): boolean;
  setViewMode?(mode: ViewMode): void;
  inspectWorld?(worldId: string): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
