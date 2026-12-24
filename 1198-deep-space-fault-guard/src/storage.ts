import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { ConceptId, SaveData } from './types';
import { CONCEPT_ORDER } from './education';

const SAVE_KEY = 'dsfg_profile_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestScience: 0,
  tutorialCompleted: false,
  seenConcepts: [],
};

export async function loadProfile(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  const validConcepts = Array.isArray(raw?.seenConcepts)
    ? raw.seenConcepts.filter((c): c is ConceptId => CONCEPT_ORDER.includes(c as ConceptId))
    : [];
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Math.floor(raw.highScore!)) : 0,
    bestScience: Number.isFinite(raw?.bestScience)
      ? Math.max(0, Math.min(100, Math.floor(raw.bestScience!)))
      : 0,
    tutorialCompleted: Boolean(raw?.tutorialCompleted),
    seenConcepts: validConcepts,
  };
}

export async function saveProfile(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function attachAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12000 });
}
