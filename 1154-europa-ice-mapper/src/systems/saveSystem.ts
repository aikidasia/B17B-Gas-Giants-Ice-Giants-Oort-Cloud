import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { MAPPED_BIN_COUNT } from '../data/missionData';
import { SaveData } from '../types';

const SAVE_KEY = 'europa_ice_mapper_save_v1';
const HIGH_SCORE_KEY = 'europa_ice_mapper_high_score';

export function createDefaultSave(): SaveData {
  return {
    schemaVersion: 1,
    flybyNumber: 1,
    score: 0,
    scienceData: 0,
    discoveredPocketIds: [],
    sampledPlumeIds: [],
    mappedBins: new Array(MAPPED_BIN_COUNT).fill(0),
    upgrades: { swath: 0, power: 0, shielding: 0 },
    seenPopups: [],
    completedPetals: [],
    highScore: 0,
  };
}

export async function loadMissionSave(): Promise<{ save: SaveData; hasExistingRun: boolean }> {
  const def = createDefaultSave();
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  const storedHigh = await loadState<number>(HIGH_SCORE_KEY, 0);
  const safeHigh = Number.isFinite(storedHigh) ? Math.max(0, storedHigh) : 0;

  if (!raw || typeof raw !== 'object') {
    def.highScore = safeHigh;
    return { save: def, hasExistingRun: false };
  }

  const bins = Array.isArray(raw.mappedBins) && raw.mappedBins.length === MAPPED_BIN_COUNT
    ? raw.mappedBins.map((v) => (v ? 1 : 0))
    : def.mappedBins;

  const upg = raw.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : def.upgrades;
  const clampLvl = (n: unknown) =>
    Number.isFinite(n) ? Math.max(0, Math.min(3, Math.floor(Number(n)))) : 0;

  const save: SaveData = {
    schemaVersion: 1,
    flybyNumber: Number.isFinite(raw.flybyNumber)
      ? Math.max(1, Math.min(49, Math.floor(Number(raw.flybyNumber))))
      : 1,
    score: Number.isFinite(raw.score) ? Math.max(0, Math.floor(Number(raw.score))) : 0,
    scienceData: Number.isFinite(raw.scienceData)
      ? Math.max(0, Math.floor(Number(raw.scienceData)))
      : 0,
    discoveredPocketIds: Array.isArray(raw.discoveredPocketIds)
      ? raw.discoveredPocketIds.filter((s): s is string => typeof s === 'string')
      : [],
    sampledPlumeIds: Array.isArray(raw.sampledPlumeIds)
      ? raw.sampledPlumeIds.filter((s): s is string => typeof s === 'string')
      : [],
    mappedBins: bins,
    upgrades: {
      swath: clampLvl(upg.swath),
      power: clampLvl(upg.power),
      shielding: clampLvl(upg.shielding),
    },
    seenPopups: Array.isArray(raw.seenPopups)
      ? raw.seenPopups.filter((s): s is string => typeof s === 'string')
      : [],
    completedPetals: Array.isArray(raw.completedPetals)
      ? raw.completedPetals
          .filter(
            (p): p is { angleDeg: number; periapsisKm: number } =>
              Boolean(p) && Number.isFinite(p.angleDeg) && Number.isFinite(p.periapsisKm)
          )
          .slice(0, 49)
      : [],
    highScore: Math.max(safeHigh, Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0),
  };

  const hasExistingRun = save.flybyNumber > 1 || save.score > 0 || save.discoveredPocketIds.length > 0;
  return { save, hasExistingRun };
}

export async function saveMissionCheckpoint(save: SaveData): Promise<void> {
  const high = Math.max(save.highScore, save.score);
  save.highScore = high;
  await Promise.all([
    saveState(SAVE_KEY, save),
    saveState(HIGH_SCORE_KEY, high),
  ]);
}

export async function clearMissionRun(): Promise<void> {
  await deleteState(SAVE_KEY);
}

export function bindMissionAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(
    () => {
      const snap = getSnapshot();
      return {
        [SAVE_KEY]: snap,
        [HIGH_SCORE_KEY]: Math.max(snap.highScore, snap.score),
      };
    },
    { intervalMs: 12000 }
  );
}
