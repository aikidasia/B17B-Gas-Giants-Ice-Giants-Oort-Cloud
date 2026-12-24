import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { FORK_ORDER, TUNING_FORKS } from '../data/resonances';
import { RatioId, SaveData } from '../types';

const SAVE_KEY = 'orbital_resonance_save_v1';

export function createDefaultSave(): SaveData {
  const defaultForks = FORK_ORDER.filter((id) => TUNING_FORKS[id].unlockedByDefault);
  return {
    schemaVersion: 1,
    highScore: 0,
    tutorialCompleted: false,
    highestStageCleared: -1,
    unlockedForks: defaultForks,
    seenLessons: [],
  };
}

export async function hydrateSave(): Promise<SaveData> {
  const fallback = createDefaultSave();
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, fallback);
  if (!raw || typeof raw !== 'object') return fallback;

  const validForks = Array.isArray(raw.unlockedForks)
    ? (raw.unlockedForks.filter((f): f is RatioId => f in TUNING_FORKS) as RatioId[])
    : fallback.unlockedForks;

  // Ensure default forks are always present
  const mergedForks = Array.from(new Set([...fallback.unlockedForks, ...validForks]));

  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    tutorialCompleted: Boolean(raw.tutorialCompleted),
    highestStageCleared: Number.isFinite(raw.highestStageCleared)
      ? Math.max(-1, Number(raw.highestStageCleared))
      : -1,
    unlockedForks: mergedForks,
    seenLessons: Array.isArray(raw.seenLessons)
      ? raw.seenLessons.filter((s): s is string => typeof s === 'string')
      : [],
  };
}

export async function persistSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(
    () => ({
      [SAVE_KEY]: getSnapshot(),
    }),
    { intervalMs: 12000 }
  );
}
