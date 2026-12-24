import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { JournalEntry, SaveData } from '../types';

const SAVE_KEY = 'miranda_survey_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedTutorial: false,
  seenConcepts: [],
  unlockedMission: 1,
  highScore: 0,
  journal: [],
};

export async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  return {
    schemaVersion: 1,
    completedTutorial: Boolean(raw.completedTutorial),
    seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === 'string') : [],
    unlockedMission:
      Number.isFinite(raw.unlockedMission) && (raw.unlockedMission as number) >= 1
        ? Math.min(3, Math.floor(raw.unlockedMission as number))
        : 1,
    highScore: Number.isFinite(raw.highScore) && (raw.highScore as number) >= 0 ? Math.floor(raw.highScore as number) : 0,
    journal: Array.isArray(raw.journal) ? (raw.journal as JournalEntry[]).slice(0, 30) : [],
  };
}

export async function persistSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function attachAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });
}
