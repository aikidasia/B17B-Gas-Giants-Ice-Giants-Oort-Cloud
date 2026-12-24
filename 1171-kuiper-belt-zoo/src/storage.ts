import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState
} from '@pillowfort/web-kit/platform';
import { SaveData } from './types';

const SAVE_KEY = 'kuiper_zoo_save_v1';
const HIGH_SCORE_KEY = 'high_score';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  reputation: 0,
  catalogedIds: [],
  seenConcepts: [],
  completedLabs: [],
  tutorialDone: false,
  currentIndex: 0,
  correctFirstTry: 0,
  totalAttempts: 0
};

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  return {
    ...DEFAULT_SAVE,
    ...raw,
    reputation: Number.isFinite(raw.reputation) ? Math.max(0, raw.reputation!) : 0,
    currentIndex: Number.isFinite(raw.currentIndex) ? Math.max(0, raw.currentIndex!) : 0,
    correctFirstTry: Number.isFinite(raw.correctFirstTry) ? Math.max(0, raw.correctFirstTry!) : 0,
    totalAttempts: Number.isFinite(raw.totalAttempts) ? Math.max(0, raw.totalAttempts!) : 0,
    catalogedIds: Array.isArray(raw.catalogedIds) ? raw.catalogedIds : [],
    seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
    completedLabs: Array.isArray(raw.completedLabs) ? raw.completedLabs : [],
    tutorialDone: Boolean(raw.tutorialDone)
  };
}

export async function persistProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
  const prevBest = await loadState<number>(HIGH_SCORE_KEY, 0);
  if (data.reputation > prevBest) {
    await saveState(HIGH_SCORE_KEY, data.reputation);
  }
}

export async function clearProgress(): Promise<void> {
  await deleteState(SAVE_KEY);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: SAVE_KEY
  });
}
