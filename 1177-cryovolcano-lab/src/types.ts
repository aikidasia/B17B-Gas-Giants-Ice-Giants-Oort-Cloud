export type WorldId = 'ceres' | 'pluto' | 'enceladus';

export type ConceptId =
  | 'cryovolcanism'
  | 'eutectic'
  | 'expansion'
  | 'frost_lock'
  | 'cold_flash'
  | 'ice_quake'
  | 'gravity_shift';

export type TechId =
  | 'heated_conduit'
  | 'advanced_drill'
  | 'alloy_tanks'
  | 'cryo_aegis'
  | 'nanofoam_seal';

export interface WorldConfig {
  id: WorldId;
  name: string;
  volcanoName: string;
  subtitle: string;
  gravityMs2: number;
  crustTempC: number;
  targetPressureMpa: number;
  idealAmmoniaMin: number;
  idealAmmoniaMax: number;
  idealSaltMin: number;
  idealSaltMax: number;
  coldFlashIntervalSec: number;
  quakeIntervalSec: number;
  bgKey: string;
  surfaceColor: number;
  bedrockTopColor: number;
  bedrockMidColor: number;
  bedrockDeepColor: number;
  accentColor: number;
  baseRpReward: number;
  volcanoShape: 'dome' | 'shield' | 'ridge';
}

export interface TechUpgrade {
  id: TechId;
  name: string;
  costRp: number;
  description: string;
  shortBonus: string;
}

export interface ConceptEntry {
  id: ConceptId;
  tag: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface MixState {
  water: number;   // 40..95
  ammonia: number; // 0..45
  salt: number;    // 0..25
}

export interface Fracture {
  id: number;
  side: 'left' | 'right';
  normY: number; // 0..1 along chamber/conduit cutaway
  severity: number; // 0.6..1.2
  age: number;
}

export interface EruptionSummary {
  worldId: WorldId;
  volcanoName: string;
  plumeHeightKm: number;
  mixEfficiencyPct: number;
  rpEarned: number;
  pressureMpa: number;
  note: string;
}

export interface SaveData {
  schemaVersion: number;
  researchPoints: number;
  totalEruptions: number;
  highScore: number;
  unlockedTech: TechId[];
  seenConcepts: ConceptId[];
  tutorialCompleted: boolean;
  completedWorlds: WorldId[];
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  worldId: WorldId;
  researchPoints: number;
  totalEruptions: number;
  pressureMpa: number;
  targetPressureMpa: number;
  chamberFill: number;
  frostLock: number;
  isFrostLocked: boolean;
  pumpLevel: number;
  coldFlashActive: boolean;
  thermalShieldActive: boolean;
  activeFractures: number;
  erupting: boolean;
  tutorialStep: number;
  player: {
    water: number;
    ammonia: number;
    salt: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  selectWorld(id: WorldId): void;
  setMix(water: number, ammonia: number, salt: number): void;
  setPump(level: number): void;
  activateShield(): void;
  triggerEruption(): void;
  patchAllFractures(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
