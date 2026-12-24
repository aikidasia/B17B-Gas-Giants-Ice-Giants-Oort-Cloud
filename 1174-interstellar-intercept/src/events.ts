import EventEmitter from 'eventemitter3';
import type { MissionData, MissionPhase, OrbitClass, PaintThemeId } from './types';

export interface GameEvents {
  'ui:startGame': () => void;
  'ui:plotChanged': (e: number, q: number) => void;
  'ui:lockOrbit': (selectedClass: OrbitClass) => void;
  'ui:runScan': () => void;
  'ui:hypothesisPassed': (bonusPoints: number) => void;
  'ui:triggerBoost': () => void;
  'ui:nextMission': () => void;
  'ui:retryIntercept': () => void;
  'ui:setPaint': (paintId: PaintThemeId) => void;
  'ui:setPaused': (paused: boolean) => void;

  'game:missionLoaded': (mission: MissionData, index: number) => void;
  'game:phaseChanged': (phase: MissionPhase) => void;
  'game:scoreChanged': (score: number, highScore: number) => void;
  'game:plotTelemetry': (matchPct: number, speedKmS: number, e: number, q: number) => void;
  'game:interceptTelemetry': (data: {
    shields: number;
    maxShields: number;
    distAU: number;
    escapeSec: number;
    lockPct: number;
    boostPct: number;
  }) => void;
  'game:missionResult': (data: {
    success: boolean;
    scoreGained: number;
    newlyUnlockedLogs: string[];
    newlyUnlockedPaints: PaintThemeId[];
    reason: string;
  }) => void;
}

export const gameEvents = new EventEmitter<GameEvents>();
