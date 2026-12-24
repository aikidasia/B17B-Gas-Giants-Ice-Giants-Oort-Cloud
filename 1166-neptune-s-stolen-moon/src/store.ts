import EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { GamePhase, SaveData, ScreenMode, UpgradeItem } from './types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  dataPoints: 40, // Small starter grant so players see Lab economy immediately
  score: 0,
  highScore: 0,
  captureCompleted: false,
  streaksScannedTotal: 0,
  rocheReached: false,
  unlockedChapters: [],
  seenConcepts: [],
  tutorialCompleted: false,
  upgrades: {
    sensorLevel: 0,
    solarLevel: 0,
  },
};

export interface StoreEvents {
  stateChanged: () => void;
  phaseChanged: (phase: GamePhase) => void;
  chapterUnlocked: (chapterId: number) => void;
  conceptTriggered: (conceptId: string) => void;
  toast: (message: string) => void;
  surfaceTelemetry: (hull: number, energy: number, streaks: number, target: number) => void;
  captureStatus: (msg: string) => void;
  tidalTelemetry: (distanceKm: number, yearsByr: number, stressPct: number, shattered: boolean) => void;
}

class GameStore extends EventEmitter<StoreEvents> {
  public screen: ScreenMode = 'title';
  public phase: GamePhase = 'capture';
  public save: SaveData = structuredClone(DEFAULT_SAVE);
  public modalOpen = false;

  // Live telemetry for HUD + window.game.state
  public hull = 100;
  public energy = 100;
  public streaksScanned = 0;
  public streaksTarget = 5;
  public playerPos = { x: 0, y: 0, vx: 0, vy: 0 };

  private unsubscribeAutoSave: (() => void) | null = null;

  public async hydrate(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>('triton_save_v1', DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      const upgrades = raw.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : DEFAULT_SAVE.upgrades;
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        dataPoints: Number.isFinite(raw.dataPoints) ? Math.max(0, Number(raw.dataPoints)) : DEFAULT_SAVE.dataPoints,
        score: Number.isFinite(raw.score) ? Math.max(0, Number(raw.score)) : DEFAULT_SAVE.score,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : DEFAULT_SAVE.highScore,
        streaksScannedTotal: Number.isFinite(raw.streaksScannedTotal)
          ? Math.max(0, Number(raw.streaksScannedTotal))
          : 0,
        unlockedChapters: Array.isArray(raw.unlockedChapters) ? raw.unlockedChapters.filter(Number.isFinite) : [],
        seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === 'string') : [],
        upgrades: {
          sensorLevel: Number.isFinite(upgrades.sensorLevel) ? Math.min(2, Math.max(0, Number(upgrades.sensorLevel))) : 0,
          solarLevel: Number.isFinite(upgrades.solarLevel) ? Math.min(2, Math.max(0, Number(upgrades.solarLevel))) : 0,
        },
      };
    }

    if (!this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave = registerAutoSave(() => this.save, {
        intervalMs: 12000,
        key: 'triton_save_v1',
      });
    }
    this.emit('stateChanged');
  }

  public persist(): void {
    this.save.highScore = Math.max(this.save.highScore, this.save.score);
    void saveState('triton_save_v1', this.save);
  }

  public addReward(data: number, score: number): void {
    this.save.dataPoints += data;
    this.save.score += score;
    this.save.highScore = Math.max(this.save.highScore, this.save.score);
    this.persist();
    this.emit('stateChanged');
  }

  public unlockChapter(chapterId: number): boolean {
    if (this.save.unlockedChapters.includes(chapterId)) {
      return false;
    }
    this.save.unlockedChapters.push(chapterId);
    this.save.unlockedChapters.sort((a, b) => a - b);
    this.persist();
    this.emit('stateChanged');
    this.emit('chapterUnlocked', chapterId);
    return true;
  }

  public triggerConceptOnce(conceptId: string): void {
    if (this.save.seenConcepts.includes(conceptId)) return;
    this.save.seenConcepts.push(conceptId);
    this.persist();
    this.emit('conceptTriggered', conceptId);
  }

  public purchaseUpgrade(item: UpgradeItem): boolean {
    const current = this.save.upgrades[item.key];
    if (current >= item.level || this.save.dataPoints < item.cost) {
      return false;
    }
    this.save.dataPoints -= item.cost;
    this.save.upgrades[item.key] = item.level;
    this.save.score += 75;
    this.persist();
    this.emit('stateChanged');
    this.emit('toast', `Equipped ${item.name}!`);
    return true;
  }

  public setPhase(phase: GamePhase): void {
    this.phase = phase;
    this.emit('phaseChanged', phase);
    this.emit('stateChanged');
  }

  public setScreen(screen: ScreenMode): void {
    this.screen = screen;
    this.emit('stateChanged');
  }
}

export const gameStore = new GameStore();
