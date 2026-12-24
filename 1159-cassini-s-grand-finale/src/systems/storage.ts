import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData } from '../types';

const SAVE_KEY = 'cassini_grand_finale_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedDive: 1,
  completedDives: [],
  seenConcepts: [],
  bestScore: 0,
  cumulativeMassSamples: 0,
  classroomUnlocked: false
};

export class MissionStorage {
  public data: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  public async load(): Promise<SaveData> {
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    const completed = Array.isArray(raw?.completedDives)
      ? raw.completedDives.filter((n) => Number.isFinite(n) && n >= 1 && n <= 22)
      : [];
    const seen = Array.isArray(raw?.seenConcepts)
      ? raw.seenConcepts.filter((s) => typeof s === 'string')
      : [];
    this.data = {
      schemaVersion: 1,
      unlockedDive: Number.isFinite(raw?.unlockedDive)
        ? Math.max(1, Math.min(22, Math.floor(raw.unlockedDive as number)))
        : 1,
      completedDives: Array.from(new Set(completed)).sort((a, b) => a - b),
      seenConcepts: Array.from(new Set(seen)),
      bestScore: Number.isFinite(raw?.bestScore) ? Math.max(0, Math.floor(raw.bestScore as number)) : 0,
      cumulativeMassSamples: Number.isFinite(raw?.cumulativeMassSamples)
        ? Math.max(0, Math.floor(raw.cumulativeMassSamples as number))
        : completed.length,
      classroomUnlocked: Boolean(raw?.classroomUnlocked)
    };
    return this.data;
  }

  public startAutoSave(): void {
    if (this.unsubscribeAutoSave) return;
    this.unsubscribeAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.data }), {
      intervalMs: 12000
    });
  }

  public async persist(): Promise<void> {
    await saveState(SAVE_KEY, this.data);
  }

  public markConceptSeen(conceptId: string): void {
    if (!this.data.seenConcepts.includes(conceptId)) {
      this.data.seenConcepts.push(conceptId);
      void this.persist();
    }
  }

  public recordDiveComplete(diveId: number, score: number): void {
    if (!this.data.completedDives.includes(diveId)) {
      this.data.completedDives.push(diveId);
      this.data.completedDives.sort((a, b) => a - b);
    }
    this.data.unlockedDive = Math.max(this.data.unlockedDive, Math.min(22, diveId + 1));
    this.data.bestScore = Math.max(this.data.bestScore, Math.round(score));
    this.data.cumulativeMassSamples = Math.max(this.data.cumulativeMassSamples, this.data.completedDives.length);
    void this.persist();
  }

  public enableClassroomUnlock(): void {
    this.data.classroomUnlocked = true;
    this.data.unlockedDive = 22;
    void this.persist();
  }
}
