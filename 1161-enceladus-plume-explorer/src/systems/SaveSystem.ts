import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type { SaveData } from '../types';

const STORAGE_KEY = 'enceladus_explorer_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  missionsCompleted: 0,
  discoveredTopics: [],
};

export class SaveSystem {
  private data: SaveData = { ...DEFAULT_SAVE, discoveredTopics: [] };

  async load(): Promise<SaveData> {
    const raw = await loadState<Partial<SaveData>>(STORAGE_KEY, DEFAULT_SAVE);
    const bestScore =
      typeof raw?.bestScore === 'number' && Number.isFinite(raw.bestScore)
        ? Math.max(0, Math.round(raw.bestScore))
        : 0;
    const missionsCompleted =
      typeof raw?.missionsCompleted === 'number' && Number.isFinite(raw.missionsCompleted)
        ? Math.max(0, Math.round(raw.missionsCompleted))
        : 0;
    const discoveredTopics = Array.isArray(raw?.discoveredTopics)
      ? raw.discoveredTopics.filter((id): id is string => typeof id === 'string')
      : [];

    this.data = {
      schemaVersion: 1,
      bestScore,
      missionsCompleted,
      discoveredTopics: Array.from(new Set(discoveredTopics)),
    };
    return this.data;
  }

  getData(): SaveData {
    return this.data;
  }

  async recordDiscovery(topicId: string): Promise<void> {
    if (this.data.discoveredTopics.includes(topicId)) return;
    this.data.discoveredTopics.push(topicId);
    await saveState(STORAGE_KEY, this.data);
  }

  async recordMissionResult(score: number, completed: boolean): Promise<void> {
    const rounded = Math.max(0, Math.round(score));
    let changed = false;
    if (rounded > this.data.bestScore) {
      this.data.bestScore = rounded;
      changed = true;
    }
    if (completed) {
      this.data.missionsCompleted += 1;
      changed = true;
    }
    if (changed) {
      await saveState(STORAGE_KEY, this.data);
    }
  }
}
