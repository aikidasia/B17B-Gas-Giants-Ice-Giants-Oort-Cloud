import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { PaintThemeId, SaveData } from './types';
import { PAINT_THEMES } from './data';

const STORAGE_KEY = 'interstellar_intercept_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  missionsCompleted: 0,
  unlockedLogs: [],
  unlockedPaints: ['cyan'],
  activePaint: 'cyan',
  seenExplainers: [],
  tutorialDone: false,
};

let currentSave: SaveData = structuredClone(DEFAULT_SAVE);

export async function hydrateSave(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData>>(STORAGE_KEY, DEFAULT_SAVE);
    const validPaints = Array.isArray(raw.unlockedPaints)
      ? raw.unlockedPaints.filter((p): p is PaintThemeId => p in PAINT_THEMES)
      : ['cyan' as PaintThemeId];
    if (!validPaints.includes('cyan')) validPaints.unshift('cyan');

    const activePaint: PaintThemeId =
      raw.activePaint && raw.activePaint in PAINT_THEMES && validPaints.includes(raw.activePaint)
        ? raw.activePaint
        : 'cyan';

    currentSave = {
      ...structuredClone(DEFAULT_SAVE),
      ...raw,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, raw.highScore!) : 0,
      missionsCompleted: Number.isFinite(raw.missionsCompleted)
        ? Math.max(0, raw.missionsCompleted!)
        : 0,
      unlockedLogs: Array.isArray(raw.unlockedLogs) ? [...new Set(raw.unlockedLogs)] : [],
      unlockedPaints: [...new Set(validPaints)],
      activePaint,
      seenExplainers: Array.isArray(raw.seenExplainers) ? [...new Set(raw.seenExplainers)] : [],
      tutorialDone: Boolean(raw.tutorialDone),
    };
  } catch {
    currentSave = structuredClone(DEFAULT_SAVE);
  }
  return currentSave;
}

export function getSave(): SaveData {
  return currentSave;
}

export function persistSave(patch?: Partial<SaveData>): void {
  if (patch) {
    currentSave = { ...currentSave, ...patch };
  }
  void saveState(STORAGE_KEY, currentSave).catch(() => {});
}

export function startAutoSave(): () => void {
  return registerAutoSave(() => ({ [STORAGE_KEY]: currentSave }), {
    intervalMs: 12000,
    key: STORAGE_KEY,
  });
}
