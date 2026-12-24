export type MissionId = 'europa' | 'titan' | 'uranus' | 'voyager';

export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export interface GlossaryTerm {
  id: string;
  term: string;
  shortLabel: string;
  definition: string;
  realWorld: string;
}

export interface BadgeDef {
  id: string;
  icon: string;
  name: string;
  description: string;
}

export interface TutorialStep {
  title: string;
  eyebrow: string;
  body: string;
  realWorld: string;
  highlightMission?: MissionId | 'dsn';
}

export interface ConceptPopup {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface EuropaState {
  science: number;
  health: number;
  rtg: number;
  orbitAngle: number;
  innerOrbit: boolean;
  plumeAngle: number;
  radBeltAngle: number;
  radSpikeActive: boolean;
  gravWindowAngle: number;
  gravWindowActive: boolean;
  gravWindowTimer: number;
  radarPulseTimer: number;
  inPlume: boolean;
  inRadiation: boolean;
  complete: boolean;
}

export interface TitanSite {
  id: number;
  name: string;
  nx: number; // normalized 0..1
  ny: number;
  sampled: number; // 0..100
}

export interface TitanState {
  science: number;
  health: number;
  rtg: number;
  x: number; // normalized 0..1
  y: number;
  targetSite: number;
  flying: boolean;
  windAngle: number;
  windStrength: number; // 0..1
  squallActive: boolean;
  sites: TitanSite[];
  complete: boolean;
}

export interface UranusState {
  science: number;
  health: number; // heat shield integrity
  rtg: number;
  altitude: number; // 100 (upper haze) -> 0 (deep storm)
  entryAngle: number; // -1 (too shallow) .. 0 (optimal) .. +1 (too steep)
  targetCorridorCenter: number;
  chuteDeployed: boolean;
  chuteCooldown: number;
  heatLevel: number; // 0..1
  packetPulseTimer: number;
  complete: boolean;
}

export interface VoyagerState {
  science: number;
  health: number; // signal lock integrity
  rtg: number;
  targetFreq: number; // 0..1
  dishFreq: number; // 0..1
  driftVel: number;
  aligned: boolean;
  lockPulseTimer: number;
  complete: boolean;
}

export interface CrisisEvent {
  id: string;
  type: 'solar_storm' | 'rad_spike' | 'methane_squall' | 'signal_fade';
  title: string;
  eyebrow: string;
  description: string;
  realWorld: string;
  mission: MissionId | 'all';
  timeLeft: number;
  duration: number;
  nodes: { label: string; cleared: boolean }[];
  resolved: boolean;
}

export interface SimulationState {
  screen: GameScreen;
  paused: boolean;
  elapsed: number;
  score: number;
  highScore: number;
  dsnTotal: number;
  dsnAssigned: Record<MissionId, number>;
  europa: EuropaState;
  titan: TitanState;
  uranus: UranusState;
  voyager: VoyagerState;
  activeCrisis: CrisisEvent | null;
  crisisCooldown: number;
  gravAssistsHit: number;
  crisesResolved: number;
  unlockedBadges: string[];
  seenConcepts: string[];
  logMessage: string;
  failReason: string;
  tutorialActive: boolean;
  tutorialStep: number;
}

export interface ViewportRect {
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    tourProgress: number;
    dsnFree: number;
    paused: boolean;
    activeCrisis: string | null;
    badges: string[];
    player: {
      europaScience: number;
      titanScience: number;
      uranusScience: number;
      voyagerScience: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(skipTutorial?: boolean): void;
  assignDish(mission: MissionId, delta: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
