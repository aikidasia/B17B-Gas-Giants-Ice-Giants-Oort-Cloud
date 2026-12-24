import EventEmitter from 'eventemitter3';
import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { GameAudio } from '../audio/sfx';
import {
  CONCEPT_POPUPS,
  SCULPTORS,
  SCULPTOR_ORDER,
  WORLDS,
  WORLD_BY_ID,
} from '../data/geologyData';
import { drawTerrainTileCard } from '../render/tileRenderer';
import type {
  ConceptPopup,
  GameScreen,
  GameStateSnapshot,
  SavedProgress,
  Sculptor,
  SensorMode,
  ShiftEvidence,
  TerrainTile,
  WorldId,
  WorldSpec,
} from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingBanner {
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  discoveredWorlds: [],
  tutorialCompleted: false,
};

export interface GameEvents {
  stateChanged: (state: GameStateSnapshot) => void;
  feedbackToast: (payload: {
    kind: 'correct' | 'wrong' | 'info';
    title: string;
    detail: string;
  }) => void;
  deductionReady: (payload: {
    world: WorldSpec;
    candidates: WorldSpec[];
    evidence: ShiftEvidence;
  }) => void;
  deductionResult: (payload: {
    correct: boolean;
    chosen: WorldSpec;
    actual: WorldSpec;
    bonus: number;
  }) => void;
  glossaryToggle: (open: boolean) => void;
}

export class OrbitalTerrainGame extends EventEmitter<GameEvents> {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  public readonly audio: GameAudio;

  private bgImage: HTMLImageElement | null = null;
  private rafId = 0;
  private lastTimestamp = 0;
  private elapsedTime = 0;
  private conveyorOffset = 0;
  private tickAccumulator = 0;

  // Layout metrics in CSS px
  private viewW = 1280;
  private viewH = 720;
  private beltY = 340;
  private beltH = 220;
  private beltLeft = 60;
  private beltRight = 1220;
  private tileSize = 160;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private highScore = 0;
  private lives = 4;
  private readonly maxLives = 4;
  private streak = 0;
  private bestStreak = 0;
  private shiftIndex = 0;
  private tilesSortedInShift = 0;
  private tilesRequiredInShift = 5;
  private correctCount = 0;
  private totalAttempts = 0;

  private sensorMode: SensorMode = 'optical';
  private radarUnlocked = false;
  private reliefUnlocked = false;
  private reliefActive = false;
  private isPaused = false;
  private glossaryOpen = false;
  private activePopup: ConceptPopup | null = null;
  private shownPopups = new Set<string>();
  private tutorialStep = 0;
  private discoveredWorlds = new Set<WorldId>();
  private tutorialCompleted = false;

  // Active tiles & shift queue
  private nextTileId = 1;
  private tiles: TerrainTile[] = [];
  private spawnTimer = 0;
  private tileQueueIndex = 0;
  private shiftEvidence: ShiftEvidence = this.createEmptyEvidence('moon');
  private deductionCandidates: WorldSpec[] = [];

  // Visual juice
  private particles: Particle[] = [];
  private banners: FloatingBanner[] = [];
  private screenFlash = { color: '#22c55e', alpha: 0 };

  // Pointer drag state
  private draggingTileId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;

  // Gamepad edge detection
  private prevGamepadButtons: boolean[] = [];

  // Auto-save cleanup
  private unsubAutoSave: (() => void) | null = null;
  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement) {
    super();
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.audio = new GameAudio();

    this.resizeHandler = () => this.handleResize();
    window.addEventListener('resize', this.resizeHandler);
    this.bindCanvasPointer();
    this.handleResize();
    this.loadBackdrop();
    this.spawnTitleShowcaseTiles();
  }

  public async init(): Promise<void> {
    await this.audio.preload();
    const saved = await loadState<SavedProgress>('orbital_terrain_save', DEFAULT_SAVE);
    if (saved && typeof saved === 'object') {
      this.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
      this.bestStreak = Number.isFinite(saved.bestStreak) ? saved.bestStreak : 0;
      this.tutorialCompleted = Boolean(saved.tutorialCompleted);
      if (Array.isArray(saved.discoveredWorlds)) {
        saved.discoveredWorlds.forEach((w) => {
          if (WORLD_BY_ID[w]) this.discoveredWorlds.add(w);
        });
      }
    }

    this.unsubAutoSave = registerAutoSave(
      () => ({
        orbital_terrain_save: this.buildSaveSnapshot(),
      }),
      { intervalMs: 12000 }
    );

    this.emitState();
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private buildSaveSnapshot(): SavedProgress {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.highScore, this.score),
      bestStreak: Math.max(this.bestStreak, this.streak),
      discoveredWorlds: Array.from(this.discoveredWorlds),
      tutorialCompleted: this.tutorialCompleted,
    };
  }

  private persistProgress(): void {
    this.highScore = Math.max(this.highScore, this.score);
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    saveState('orbital_terrain_save', this.buildSaveSnapshot()).catch(() => {});
  }

  private loadBackdrop(): void {
    const img = new Image();
    img.src = 'assets/bg_orbital_lab.png';
    img.onload = () => {
      this.bgImage = img;
    };
  }

  private handleResize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = Math.max(320, window.innerWidth);
    this.viewH = Math.max(320, window.innerHeight);
    this.canvas.width = Math.round(this.viewW * dpr);
    this.canvas.height = Math.round(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isPortrait = this.viewH > this.viewW;
    const isShort = this.viewH < 500;
    const topSafe = isShort ? 58 : isPortrait ? 92 : 76;
    const bottomSafe = isShort ? 118 : isPortrait ? 198 : 162;
    const availH = Math.max(120, this.viewH - topSafe - bottomSafe);

    this.beltY = topSafe + availH * 0.5;
    this.tileSize = Math.round(
      Math.max(108, Math.min(184, availH * 0.78, this.viewW * (isPortrait ? 0.42 : 0.22)))
    );
    this.beltH = Math.round(this.tileSize * 1.18);
    this.beltLeft = Math.max(18, Math.round(this.viewW * 0.04));
    this.beltRight = this.viewW - this.beltLeft;
  }

  private bindCanvasPointer(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing' || this.isPaused || this.activePopup || this.glossaryOpen) {
        return;
      }
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      // Hit test frontmost belt tiles
      const beltTiles = this.getActiveBeltTiles();
      for (const tile of beltTiles) {
        const half = tile.screenSize * 0.52;
        if (
          px >= tile.screenX - half &&
          px <= tile.screenX + half &&
          py >= tile.screenY - half &&
          py <= tile.screenY + half
        ) {
          tile.isDragging = true;
          tile.dragX = px;
          tile.dragY = py;
          this.draggingTileId = tile.id;
          this.dragStartX = px;
          this.dragStartY = py;
          this.canvas.setPointerCapture(e.pointerId);
          this.audio.playUiClick();
          return;
        }
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.draggingTileId === null) return;
      const tile = this.tiles.find((t) => t.id === this.draggingTileId);
      if (!tile) return;
      const rect = this.canvas.getBoundingClientRect();
      tile.dragX = e.clientX - rect.left;
      tile.dragY = e.clientY - rect.top;
    });

    const endDrag = (e: PointerEvent) => {
      if (this.draggingTileId === null) return;
      const tile = this.tiles.find((t) => t.id === this.draggingTileId);
      this.draggingTileId = null;
      if (!tile) return;
      tile.isDragging = false;

      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      // Check if dropped onto one of the four bottom gate zones (or flicked downward)
      const dy = py - this.dragStartY;
      const dropZoneY = this.beltY + this.beltH * 0.45;
      if (py >= dropZoneY || dy > 55) {
        const idx = Math.max(
          0,
          Math.min(3, Math.floor((px / Math.max(1, this.viewW)) * 4))
        );
        const chosen = SCULPTOR_ORDER[idx];
        this.sortSpecificTile(tile, chosen);
      }
    };

    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  private spawnTitleShowcaseTiles(): void {
    this.tiles = [];
    const sampleWorlds: WorldId[] = ['moon', 'mars', 'europa', 'earth'];
    sampleWorlds.forEach((wid, i) => {
      const world = WORLD_BY_ID[wid];
      const tpl = world.tileTemplates[0];
      this.tiles.push({
        id: this.nextTileId++,
        worldId: wid,
        featureKind: tpl.featureKind,
        dominantSculptor: tpl.dominantSculptor,
        secondarySculptor: tpl.secondarySculptor,
        title: tpl.title,
        clueTag: tpl.clueTag,
        correctiveTip: tpl.correctiveTip,
        elevationProfile: tpl.elevationProfile,
        cloudObscured: false,
        seed: 100 + i * 73,
        progress: 0.14 + i * 0.25,
        screenX: 0,
        screenY: this.beltY,
        screenSize: this.tileSize,
        isDragging: false,
        dragX: 0,
        dragY: 0,
        sortingState: 'belt',
        sortTargetX: 0,
        sortTargetY: 0,
        sortAnimTime: 0,
        sortColor: '#38bdf8',
      });
    });
  }

  private createEmptyEvidence(worldId: WorldId): ShiftEvidence {
    const world = WORLD_BY_ID[worldId];
    return {
      counts: { impacts: 0, volcanism: 0, tectonics: 0, erosion: 0 },
      material: world.material,
      atmosphere: world.atmosphere,
      sampleNotes: [],
    };
  }

  public getCurrentWorld(): WorldSpec {
    return WORLDS[Math.min(this.shiftIndex, WORLDS.length - 1)];
  }

  public getBeltSpeed(): number {
    // Normalized progress per second (1.0 = full belt traversal)
    // Gentle on Shift 1 (especially during tutorial), ramps briskly by Shift 8
    if (this.tutorialStep > 0) return 0.022;
    return 0.048 + this.shiftIndex * 0.0075;
  }

  public startGame(skipTutorial = false): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();

    this.screen = 'playing';
    this.score = 0;
    this.lives = this.maxLives;
    this.streak = 0;
    this.shiftIndex = 0;
    this.correctCount = 0;
    this.totalAttempts = 0;
    this.sensorMode = 'optical';
    this.radarUnlocked = false;
    this.reliefUnlocked = false;
    this.reliefActive = false;
    this.isPaused = false;
    this.glossaryOpen = false;
    this.shownPopups.clear();
    this.particles = [];
    this.banners = [];

    this.setupShift(0);

    if (!skipTutorial && !this.tutorialCompleted) {
      this.tutorialStep = 1;
      this.showConceptPopup('tutorial_welcome');
    } else {
      this.tutorialStep = 0;
      this.activePopup = null;
    }

    this.emitState();
  }

  private setupShift(index: number): void {
    this.shiftIndex = index;
    const world = this.getCurrentWorld();
    this.tiles = [];
    this.tilesSortedInShift = 0;
    this.tilesRequiredInShift = index === 0 ? 4 : index < 3 ? 5 : 6;
    this.tileQueueIndex = 0;
    this.spawnTimer = 0.25;
    this.shiftEvidence = this.createEmptyEvidence(world.id);

    // Progressive tool unlocks & automatic concept popups
    if (index >= 1 && !this.reliefUnlocked) {
      this.reliefUnlocked = true;
      this.reliefActive = true;
      this.showConceptPopup('relief_scanner');
    }
    if (index >= 2 && !this.radarUnlocked) {
      this.radarUnlocked = true;
      this.sensorMode = 'optical'; // Let player experience toggling Radar!
      this.showConceptPopup('radar_mode');
    }
    if (index === 4) {
      this.showConceptPopup('overlapping_features');
    }

    // Spawn the first tile immediately so the belt is never empty
    this.spawnNextTile(0.18);
  }

  private showConceptPopup(key: string): void {
    if (this.shownPopups.has(key)) return;
    const pop = CONCEPT_POPUPS[key];
    if (!pop) return;
    this.shownPopups.add(key);
    this.activePopup = pop;
    this.emitState();
  }

  public dismissPopup(): void {
    if (!this.activePopup) return;
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.activePopup = null;
    this.emitState();
  }

  public skipTutorial(): void {
    this.tutorialStep = 0;
    this.tutorialCompleted = true;
    this.activePopup = null;
    this.persistProgress();
    this.emitState();
  }

  public setSensorMode(mode: SensorMode): void {
    this.audio.unlockAndStartBgm();
    if (mode === 'radar' && !this.radarUnlocked) return;
    if (this.sensorMode === mode) return;
    this.sensorMode = mode;
    this.audio.playToolToggle(mode === 'radar');
    this.emitState();
  }

  public toggleReliefScanner(): void {
    this.audio.unlockAndStartBgm();
    if (!this.reliefUnlocked) return;
    this.reliefActive = !this.reliefActive;
    this.audio.playToolToggle(this.reliefActive);
    this.emitState();
  }

  public pause(): void {
    if (this.screen !== 'playing') return;
    this.isPaused = true;
    this.emitState();
  }

  public resume(): void {
    this.isPaused = false;
    this.emitState();
  }

  public openGlossary(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.glossaryOpen = true;
    this.emit('glossaryToggle', true);
    this.emitState();
  }

  public closeGlossary(): void {
    this.audio.playUiClick();
    this.glossaryOpen = false;
    this.emit('glossaryToggle', false);
    this.emitState();
  }

  public getDiscoveredWorlds(): WorldId[] {
    return Array.from(this.discoveredWorlds);
  }

  private spawnNextTile(initialProgress = 0.04): void {
    const world = this.getCurrentWorld();
    const templates = world.tileTemplates;
    const tpl = templates[this.tileQueueIndex % templates.length];
    this.tileQueueIndex++;

    const tile: TerrainTile = {
      id: this.nextTileId++,
      worldId: world.id,
      featureKind: tpl.featureKind,
      dominantSculptor: tpl.dominantSculptor,
      secondarySculptor: tpl.secondarySculptor,
      title: tpl.title,
      clueTag: tpl.clueTag,
      correctiveTip: tpl.correctiveTip,
      elevationProfile: tpl.elevationProfile,
      cloudObscured: Boolean(tpl.cloudObscured ?? world.cloudObscured),
      seed: 1000 + this.nextTileId * 97 + this.shiftIndex * 31,
      progress: initialProgress,
      screenX: this.beltLeft,
      screenY: this.beltY,
      screenSize: this.tileSize,
      isDragging: false,
      dragX: 0,
      dragY: 0,
      sortingState: 'belt',
      sortTargetX: 0,
      sortTargetY: 0,
      sortAnimTime: 0,
      sortColor: '#38bdf8',
    };
    this.tiles.push(tile);
  }

  private getActiveBeltTiles(): TerrainTile[] {
    return this.tiles
      .filter((t) => t.sortingState === 'belt')
      .sort((a, b) => b.progress - a.progress);
  }

  public sortActiveTile(sculptor: Sculptor): boolean {
    this.audio.unlockAndStartBgm();
    if (this.screen !== 'playing' || this.isPaused || this.activePopup || this.glossaryOpen) {
      return false;
    }
    const beltTiles = this.getActiveBeltTiles();
    if (beltTiles.length === 0) return false;
    return this.sortSpecificTile(beltTiles[0], sculptor);
  }

  private sortSpecificTile(tile: TerrainTile, chosen: Sculptor): boolean {
    if (tile.sortingState !== 'belt') return false;

    const gateIdx = SCULPTOR_ORDER.indexOf(chosen);
    tile.sortTargetX = ((gateIdx + 0.5) / 4) * this.viewW;
    tile.sortTargetY = this.viewH - 72;
    tile.sortAnimTime = 0;

    this.totalAttempts++;
    this.audio.playGateSnap(chosen);

    const isCorrect = tile.dominantSculptor === chosen;
    const actualMeta = SCULPTORS[tile.dominantSculptor];

    if (isCorrect) {
      tile.sortingState = 'sorted_correct';
      tile.sortColor = '#22c55e';
      this.streak++;
      this.correctCount++;
      this.tilesSortedInShift++;

      const speedBonus = Math.round((1 - tile.progress) * 40);
      const streakBonus = Math.min(this.streak, 6) * 20;
      const pts = 100 + speedBonus + streakBonus;
      this.score += pts;

      this.shiftEvidence.counts[tile.dominantSculptor]++;
      if (!this.shiftEvidence.sampleNotes.includes(tile.title)) {
        this.shiftEvidence.sampleNotes.push(tile.title);
      }

      this.audio.playCorrect(this.streak);
      this.triggerFlash('#22c55e', 0.16);
      this.spawnParticles(tile.screenX, tile.screenY, actualMeta.color, 18);
      this.banners.push({
        x: Math.max(120, Math.min(this.viewW - 120, tile.screenX)),
        y: this.beltY - this.beltH * 0.5 - 24,
        text: `+${pts}  ${actualMeta.label.toUpperCase()}!`,
        subtext: tile.title,
        color: '#4ade80',
        life: 0,
        maxLife: 1.15,
      });

      this.emit('feedbackToast', {
        kind: 'correct',
        title: `Matched: ${tile.title} → ${actualMeta.label}`,
        detail: tile.clueTag,
      });

      if (navigator.vibrate) {
        try {
          navigator.vibrate(14);
        } catch {
          // ignore
        }
      }

      // Advance tutorial step on first correct sort
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      } else if (this.tutorialStep === 2 && this.tilesSortedInShift >= 2) {
        this.tutorialStep = 0;
        this.tutorialCompleted = true;
      }

      this.persistProgress();

      // Check if shift sorting goal reached -> Mystery World Deduction!
      if (this.tilesSortedInShift >= this.tilesRequiredInShift) {
        this.enterWorldDeduction();
      }
    } else {
      tile.sortingState = 'sorted_wrong';
      tile.sortColor = '#ef4444';
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);

      this.audio.playWrong();
      this.triggerFlash('#ef4444', 0.22);
      this.spawnParticles(tile.screenX, tile.screenY, '#ef4444', 14);
      this.banners.push({
        x: tile.screenX,
        y: tile.screenY - this.tileSize * 0.45,
        text: `ACTUAL: ${actualMeta.label.toUpperCase()}`,
        subtext: tile.title,
        color: '#f87171',
        life: 0,
        maxLife: 1.5,
      });

      this.emit('feedbackToast', {
        kind: 'wrong',
        title: `Not ${SCULPTORS[chosen].label} — That’s ${actualMeta.label}!`,
        detail: tile.correctiveTip,
      });

      if (this.lives <= 0) {
        this.triggerGameOver();
      }
    }

    // Keep belt populated if shift still active
    if (this.screen === 'playing' && this.getActiveBeltTiles().length === 0) {
      this.spawnTimer = Math.min(this.spawnTimer, 0.35);
    }

    this.emitState();
    return isCorrect;
  }

  private enterWorldDeduction(): void {
    this.screen = 'deduction';
    this.tutorialStep = 0;
    this.tutorialCompleted = true;
    const actual = this.getCurrentWorld();

    // Pick 3 plausible distractor worlds deterministically mixed with actual
    const others = WORLDS.filter((w) => w.id !== actual.id);
    const shuffled = [...others].sort((a, b) => {
      const ha = (a.shiftNumber * 37 + this.shiftIndex * 13) % 19;
      const hb = (b.shiftNumber * 37 + this.shiftIndex * 13) % 19;
      return ha - hb;
    });
    this.deductionCandidates = [actual, ...shuffled.slice(0, 3)].sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    this.emit('deductionReady', {
      world: actual,
      candidates: this.deductionCandidates,
      evidence: this.shiftEvidence,
    });
    this.emitState();
  }

  public selectWorldDeduction(worldId: WorldId): boolean {
    if (this.screen !== 'deduction') return false;
    const actual = this.getCurrentWorld();
    const chosen = WORLD_BY_ID[worldId] ?? actual;
    const correct = chosen.id === actual.id;

    this.discoveredWorlds.add(actual.id);
    const bonus = correct ? 350 + this.shiftIndex * 50 : 100;
    this.score += bonus;
    this.audio.playWorldDeduced(correct);
    this.persistProgress();

    this.emit('deductionResult', {
      correct,
      chosen,
      actual,
      bonus,
    });
    this.emitState();
    return correct;
  }

  public advanceToNextShift(): void {
    this.audio.playUiClick();
    if (this.shiftIndex + 1 >= WORLDS.length) {
      this.screen = 'victory';
      this.persistProgress();
      this.emitState();
      return;
    }
    this.screen = 'playing';
    // Restore 1 shield integrity between shifts as a reward
    this.lives = Math.min(this.maxLives, this.lives + 1);
    this.setupShift(this.shiftIndex + 1);
    this.emitState();
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.persistProgress();
    this.emitState();
  }

  private triggerFlash(color: string, alpha: number): void {
    this.screenFlash.color = color;
    this.screenFlash.alpha = alpha;
  }

  private spawnParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 70 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }

  private pollGamepad(): void {
    if (this.screen !== 'playing' || this.isPaused || this.activePopup || this.glossaryOpen) {
      return;
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
    const justPressed = (idx: number) =>
      Boolean(pressed[idx] && !this.prevGamepadButtons[idx]);

    // Standard ABXY -> 4 sorting gates
    if (justPressed(0)) this.sortActiveTile('impacts');
    else if (justPressed(1)) this.sortActiveTile('volcanism');
    else if (justPressed(2)) this.sortActiveTile('tectonics');
    else if (justPressed(3)) this.sortActiveTile('erosion');
    else if (justPressed(4) && this.radarUnlocked) {
      this.setSensorMode(this.sensorMode === 'optical' ? 'radar' : 'optical');
    } else if (justPressed(5) && this.reliefUnlocked) {
      this.toggleReliefScanner();
    }

    this.prevGamepadButtons = pressed;
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTimestamp) / 1000));
    this.lastTimestamp = ts;
    this.pollGamepad();
    this.step(dt);
    this.render();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.step(dt);
    }
    this.render();
  }

  private step(dt: number): void {
    this.elapsedTime += dt;

    // Update particles & floating banners even when paused/modal
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      if (p.life >= p.maxLife) this.particles.splice(i, 1);
    }

    for (let i = this.banners.length - 1; i >= 0; i--) {
      const b = this.banners[i];
      b.life += dt;
      b.y -= 28 * dt;
      if (b.life >= b.maxLife) this.banners.splice(i, 1);
    }

    if (this.screenFlash.alpha > 0) {
      this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - dt * 0.9);
    }

    // Title screen live animated conveyor showcase
    if (this.screen === 'title') {
      this.conveyorOffset = (this.conveyorOffset + dt * 44) % 48;
      for (const tile of this.tiles) {
        tile.progress += dt * 0.045;
        if (tile.progress > 1.08) tile.progress = -0.08;
      }
      return;
    }

    if (this.screen !== 'playing' || this.isPaused || this.activePopup || this.glossaryOpen) {
      return;
    }

    const speed = this.getBeltSpeed();
    this.conveyorOffset = (this.conveyorOffset + dt * speed * (this.beltRight - this.beltLeft)) % 48;

    this.tickAccumulator += dt;
    if (this.tickAccumulator >= 0.72) {
      this.tickAccumulator = 0;
      this.audio.playConveyorTick();
    }

    // Spawn pacing: ensure comfortable non-overlapping spacing between tiles
    this.spawnTimer -= dt;
    const beltTiles = this.getActiveBeltTiles();
    const leftmost = beltTiles.reduce((min, t) => Math.min(min, t.progress), 1);
    const minSpacing = Math.max(0.28, (this.tileSize * 1.28) / Math.max(300, this.beltRight - this.beltLeft));
    if (this.spawnTimer <= 0 && beltTiles.length < 3 && leftmost > minSpacing) {
      this.spawnNextTile(0.03);
      this.spawnTimer = Math.max(1.3, 2.7 - this.shiftIndex * 0.16);
    }

    // Advance tiles
    for (let i = this.tiles.length - 1; i >= 0; i--) {
      const tile = this.tiles[i];
      if (tile.sortingState === 'belt') {
        if (!tile.isDragging) {
          tile.progress += speed * dt;
        }
        if (tile.progress >= 0.97) {
          // Missed tile reached the end of the belt!
          tile.sortingState = 'missed';
          tile.sortAnimTime = 0;
          this.streak = 0;
          this.totalAttempts++;
          this.lives = Math.max(0, this.lives - 1);
          this.audio.playWrong();
          this.triggerFlash('#ef4444', 0.24);
          this.emit('feedbackToast', {
            kind: 'wrong',
            title: `Missed Tile: ${tile.title}`,
            detail: `Belonged in ${SCULPTORS[tile.dominantSculptor].label}. ${tile.correctiveTip}`,
          });
          if (this.lives <= 0) {
            this.triggerGameOver();
          }
          this.emitState();
        }
      } else {
        tile.sortAnimTime += dt;
        if (tile.sortAnimTime >= 0.42) {
          this.tiles.splice(i, 1);
        }
      }
    }
  }

  private render(): void {
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;

    // 1. Deep orbital lab backdrop
    ctx.fillStyle = '#070d19';
    ctx.fillRect(0, 0, w, h);

    if (this.bgImage) {
      const imgRatio = this.bgImage.width / this.bgImage.height;
      const viewRatio = w / h;
      let dw = w;
      let dh = h;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dh = w / imgRatio;
        dy = (h - dh) * 0.5;
      } else {
        dw = h * imgRatio;
        dx = (w - dw) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = 0.48;
      ctx.drawImage(this.bgImage, dx, dy, dw, dh);
      ctx.restore();
    }

    // Subtle dark vignette for crisp foreground contrast
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.15, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(7, 13, 25, 0.12)');
    vig.addColorStop(1, 'rgba(4, 8, 16, 0.78)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 2. Conveyor Belt Assembly
    this.renderConveyorBelt(ctx);

    // 3. Terrain Tiles on Belt
    const activeTarget = this.getActiveBeltTiles()[0] ?? null;
    const travelSpan = this.beltRight - this.beltLeft - this.tileSize * 0.5;

    for (const tile of this.tiles) {
      let cx = this.beltLeft + this.tileSize * 0.25 + tile.progress * travelSpan;
      let cy = this.beltY;
      let drawSize = this.tileSize;
      let alpha = 1;

      if (tile.isDragging) {
        cx = tile.dragX;
        cy = tile.dragY;
        drawSize = this.tileSize * 1.06;
      } else if (tile.sortingState === 'sorted_correct' || tile.sortingState === 'sorted_wrong') {
        const t = Math.min(1, tile.sortAnimTime / 0.42);
        const ease = 1 - Math.pow(1 - t, 3);
        cx = cx + (tile.sortTargetX - cx) * ease;
        cy = cy + (tile.sortTargetY - cy) * ease;
        drawSize = this.tileSize * (1 - ease * 0.35);
        alpha = 1 - ease * 0.85;
      } else if (tile.sortingState === 'missed') {
        const t = Math.min(1, tile.sortAnimTime / 0.42);
        cx += t * 80;
        alpha = 1 - t;
      }

      tile.screenX = cx;
      tile.screenY = cy;
      tile.screenSize = drawSize;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      drawTerrainTileCard(
        ctx,
        tile,
        cx,
        cy,
        drawSize,
        this.screen === 'title' ? 'optical' : this.sensorMode,
        this.screen === 'playing' && this.reliefActive,
        this.screen === 'playing' && activeTarget?.id === tile.id,
        this.elapsedTime
      );
      ctx.restore();
    }

    // 4. Urgency Warning Indicator when front tile nears end of belt
    if (this.screen === 'playing' && activeTarget && activeTarget.progress > 0.72) {
      const urgency = Math.min(1, (activeTarget.progress - 0.72) / 0.25);
      const pulse = 0.5 + Math.sin(this.elapsedTime * 14) * 0.5;
      ctx.save();
      ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + urgency * pulse * 0.3})`;
      ctx.fillRect(this.beltRight - 36, this.beltY - this.beltH * 0.5, 36, this.beltH);
      ctx.restore();
    }

    // 5. Particles
    for (const p of this.particles) {
      const a = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Floating Score/Feedback Banners
    for (const b of this.banners) {
      const a = Math.max(0, 1 - b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.font = '700 18px "Chakra Petch", sans-serif';
      ctx.fillStyle = 'rgba(7, 13, 25, 0.85)';
      ctx.fillText(b.text, b.x + 1, b.y + 1);
      ctx.fillStyle = b.color;
      ctx.fillText(b.text, b.x, b.y);
      if (b.subtext) {
        ctx.font = '600 12px "Space Mono", monospace';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(b.subtext, b.x, b.y + 18);
      }
      ctx.restore();
    }

    // 7. Screen Feedback Flash
    if (this.screenFlash.alpha > 0) {
      ctx.save();
      ctx.fillStyle = this.screenFlash.color;
      ctx.globalAlpha = this.screenFlash.alpha;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  private renderConveyorBelt(ctx: CanvasRenderingContext2D): void {
    const left = this.beltLeft;
    const right = this.beltRight;
    const width = right - left;
    const top = this.beltY - this.beltH * 0.5;

    ctx.save();

    // Belt outer metallic frame
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(left - 8, top - 12, width + 16, this.beltH + 24, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Belt track surface
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, top, width, this.beltH, 8);
    ctx.clip();

    const beltGrad = ctx.createLinearGradient(0, top, 0, top + this.beltH);
    beltGrad.addColorStop(0, '#0f172a');
    beltGrad.addColorStop(0.5, '#1e293b');
    beltGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = beltGrad;
    ctx.fillRect(left, top, width, this.beltH);

    // Moving belt slats & directional chevrons
    const step = 48;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 2;
    for (let x = left - step + this.conveyorOffset; x < right + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + this.beltH);
      ctx.stroke();

      // Subtle directional chevron
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.moveTo(x + 14, this.beltY - 12);
      ctx.lineTo(x + 24, this.beltY);
      ctx.lineTo(x + 14, this.beltY + 12);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    }

    // End-of-belt hazard stripes on right edge
    const hazardW = 28;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
    ctx.fillRect(right - hazardW, top, hazardW, this.beltH);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(right - hazardW, top);
    ctx.lineTo(right - hazardW, top + this.beltH);
    ctx.stroke();

    ctx.restore(); // end belt clip

    // Top & bottom rail telemetry labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('ORBITAL FEED INTAKE ▸', left + 8, top - 5);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f87171';
    ctx.fillText('SORT DEADLINE ▸', right - 8, top - 5);

    ctx.restore();
  }

  public getStateSnapshot(): GameStateSnapshot {
    const active = this.getActiveBeltTiles()[0] ?? null;
    const world = this.getCurrentWorld();
    return {
      screen: this.screen,
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      lives: this.lives,
      maxLives: this.maxLives,
      streak: this.streak,
      bestStreak: Math.max(this.bestStreak, this.streak),
      shiftIndex: this.shiftIndex,
      totalShifts: WORLDS.length,
      worldId: world.id,
      tilesSortedInShift: this.tilesSortedInShift,
      tilesRequiredInShift: this.tilesRequiredInShift,
      correctCount: this.correctCount,
      totalAttempts: this.totalAttempts,
      sensorMode: this.sensorMode,
      radarUnlocked: this.radarUnlocked,
      reliefUnlocked: this.reliefUnlocked,
      reliefActive: this.reliefActive,
      isPaused: this.isPaused,
      activePopup: this.activePopup,
      tutorialStep: this.tutorialStep,
      player: {
        activeTileId: active?.id ?? null,
        activeTileSculptor: active?.dominantSculptor ?? null,
        beltSpeed: this.getBeltSpeed(),
      },
    };
  }

  private emitState(): void {
    this.emit('stateChanged', this.getStateSnapshot());
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resizeHandler);
    this.unsubAutoSave?.();
    this.audio.manager.dispose();
  }
}
