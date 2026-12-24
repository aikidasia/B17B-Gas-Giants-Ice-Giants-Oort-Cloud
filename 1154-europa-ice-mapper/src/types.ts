export type GameScreen = 'title' | 'playing' | 'gameover';
export type FlightPhase = 'plan' | 'flying' | 'summary' | 'failed';

export interface OrbitPlan {
  approachAngleDeg: number; // 0..359
  periapsisKm: number;      // 140..760 km above Europa's surface
}

export interface ThinIcePocket {
  id: string;
  name: string;
  angleDeg: number;       // Longitude around Europa (0..359)
  thicknessKm: number;    // < 10 km (e.g., 4.2 to 9.4 km)
  oceanDepthKm: number;   // ~95 to 115 km
  hasPlume: boolean;
  discovered: boolean;
  plumeSampled: boolean;
  description: string;
}

export interface ActivePlume {
  pocketId: string;
  angleDeg: number;
  heightWorld: number;
  active: boolean;
  phase: number;
  sampledThisFlyby: boolean;
}

export interface UpgradeLevels {
  swath: number;      // 0..3 (wider radar beam + range)
  power: number;      // 0..3 (faster recharge + bonus science)
  shielding: number;  // 0..3 (slower radiation + less path perturbation)
}

export interface EduPopupDef {
  id: string;
  tag: string;
  title: string;
  body: string;
  fact: string;
}

export interface FlybyRecord {
  flybyNumber: number;
  approachAngleDeg: number;
  periapsisKm: number;
  scienceEarned: number;
  peakRadiation: number;
  pocketsFound: number;
  plumesSampled: number;
}

export interface SaveData {
  schemaVersion: number;
  flybyNumber: number;
  score: number;
  scienceData: number;
  discoveredPocketIds: string[];
  sampledPlumeIds: string[];
  mappedBins: number[]; // 72 longitude bins (5 deg each), 0 or 1
  upgrades: UpgradeLevels;
  seenPopups: string[];
  completedPetals: Array<{ angleDeg: number; periapsisKm: number }>;
  highScore: number;
}

export interface TelemetrySnapshot {
  screen: GameScreen;
  phase: FlightPhase;
  flybyNumber: number;
  maxFlybys: number;
  sectorName: string;
  score: number;
  scienceData: number;
  mappedPercent: number;
  radiation: number; // 0..100
  inRadiationZone: boolean;
  perturbationMag: number;
  altitudeKm: number;
  lastIceKm: number | null;
  radarCooldownRatio: number; // 0 = ready, 1 = just fired
  pocketsFoundCount: number;
  totalPockets: number;
  plumesSampledCount: number;
  timeWarp: number;
  plan: OrbitPlan;
  predictedRisk: 'LOW' | 'MODERATE' | 'HIGH';
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    phase: FlightPhase;
    score: number;
    lives: number;
    flybyNumber: number;
    radiation: number;
    mappedPercent: number;
    pocketsFound: number;
    plumesSampled: number;
    player: { x: number; y: number; vx: number; vy: number; altitudeKm: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  launchFlyby(): void;
  fireRadar(): boolean;
  setPlan(angleDeg: number, periapsisKm: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
