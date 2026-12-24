import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { PersistentSave } from '../types';

const SAVE_KEY = 'photon_pulse_voyage_v1';

const DEFAULT_SAVE: PersistentSave = {
  schemaVersion: 1,
  highScore: 0,
  unlockedMilestones: ['sun'],
  bestCompletedCount: 0,
};

export async function loadVoyageSave(): Promise<PersistentSave> {
  try {
    const raw = await loadState<Partial<PersistentSave>>(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE, unlockedMilestones: [...DEFAULT_SAVE.unlockedMilestones] };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      unlockedMilestones: Array.isArray(raw.unlockedMilestones)
        ? Array.from(new Set(['sun', ...raw.unlockedMilestones.filter((x) => typeof x === 'string')]))
        : ['sun'],
      bestCompletedCount: Number.isFinite(raw.bestCompletedCount)
        ? Math.max(0, Number(raw.bestCompletedCount))
        : 0,
    };
  } catch {
    return { ...DEFAULT_SAVE, unlockedMilestones: [...DEFAULT_SAVE.unlockedMilestones] };
  }
}

export async function saveVoyageProgress(data: PersistentSave): Promise<void> {
  try {
    await saveState(SAVE_KEY, data);
  } catch {
    // Ignore storage quota / host errors gracefully
  }
}
