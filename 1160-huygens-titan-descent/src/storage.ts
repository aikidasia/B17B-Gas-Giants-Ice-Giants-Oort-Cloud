import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type { SavedRecords } from './types';

const STORAGE_KEY = 'huygens_titan_records';

export const DEFAULT_RECORDS: SavedRecords = {
  schemaVersion: 1,
  bestScore: 0,
  bestGrade: '',
  missionsCompleted: 0,
  tutorialSeen: false,
};

export async function loadMissionRecords(): Promise<SavedRecords> {
  const raw = await loadState<Partial<SavedRecords>>(STORAGE_KEY, DEFAULT_RECORDS);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_RECORDS };
  }
  return {
    ...DEFAULT_RECORDS,
    ...raw,
    bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
    missionsCompleted: Number.isFinite(raw.missionsCompleted) ? Number(raw.missionsCompleted) : 0,
    bestGrade: typeof raw.bestGrade === 'string' ? raw.bestGrade : '',
    tutorialSeen: Boolean(raw.tutorialSeen),
  };
}

export async function saveMissionRecords(records: SavedRecords): Promise<void> {
  await saveState(STORAGE_KEY, records);
}
