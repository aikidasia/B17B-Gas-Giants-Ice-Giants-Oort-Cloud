import { deleteState, loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { atlasAudio } from './audio';
import {
  buildGentleHint,
  CHAPTERS,
  GLOSSARY,
  WORLDS,
  WORLDS_BY_ID,
} from './data/solarSystem';
import { OrreryCanvas, type OrreryZoom } from './render/orreryCanvas';
import { getPlanetSprite } from './render/planetArtist';
import type { AtlasSaveData, GameScreen, ViewMode, WorldData } from './types';

const SAVE_KEY = 'cosmic_atlas_save_v1';

const DEFAULT_SAVE: AtlasSaveData = {
  schemaVersion: 1,
  solvedIds: [],
  currentChapterIndex: 0,
  score: 0,
  bestScore: 0,
  streak: 0,
  attempts: 0,
  correctMatches: 0,
  tutorialSeen: false,
  seenChapterConcepts: [],
};

function shuffleArray<T>(items: T[], seedInput: number): T[] {
  const arr = [...items];
  let seed = seedInput || 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

class CosmicAtlasApp {
  private orrery: OrreryCanvas;
  private save: AtlasSaveData = structuredClone(DEFAULT_SAVE);

  private screen: GameScreen = 'title';
  private viewMode: ViewMode = 'atlas';
  private selectedWorldId: string | null = null;
  private selectedCardId: string | null = null;
  private modalOpen: string | null = null;
  private lastMatchedWorldId: string | null = null;
  private shuffledCardOrder: Record<number, string[]> = {};

  private zoomIndex = 0;
  private readonly zoomModes: OrreryZoom[] = ['full', 'inner', 'outer'];
  private speedIndex = 0;
  private readonly speedModes = [1, 2, 0.5];

  private rafId = 0;
  private lastTimestamp = 0;
  private isTouchDevice = false;

  // DOM elements
  private elTitleScreen!: HTMLElement;
  private elTopHud!: HTMLElement;
  private elAtlasWorkspace!: HTMLElement;
  private elOrreryHud!: HTMLElement;
  private elModalBackdrop!: HTMLElement;
  private elModalContent!: HTMLElement;

  private elBtnStartNew!: HTMLButtonElement;
  private elBtnContinue!: HTMLButtonElement;
  private elHudChapter!: HTMLElement;
  private elHudProgress!: HTMLElement;
  private elHudScore!: HTMLElement;
  private elBtnModeAtlas!: HTMLButtonElement;
  private elBtnModeOrrery!: HTMLButtonElement;
  private elBtnMute!: HTMLButtonElement;

  private elChapterBadge!: HTMLElement;
  private elChapterInstruction!: HTMLElement;
  private elChapterDots!: HTMLElement;
  private elFeedbackBanner!: HTMLElement;
  private elFeedbackIcon!: HTMLElement;
  private elFeedbackText!: HTMLElement;
  private elBtnFeedbackInspect!: HTMLButtonElement;

  private elWorldsRemaining!: HTMLElement;
  private elWorldsList!: HTMLElement;
  private elCardsList!: HTMLElement;

  private elBtnOrreryPlay!: HTMLButtonElement;
  private elBtnOrrerySpeed!: HTMLButtonElement;
  private elBtnOrreryZoom!: HTMLButtonElement;
  private elOrrerySolvedDock!: HTMLElement;

  constructor() {
    const canvas = document.getElementById('orrery-canvas') as HTMLCanvasElement;
    this.orrery = new OrreryCanvas(canvas, (worldId) => {
      atlasAudio.playSfx('ui_click');
      this.openWorldPosterModal(worldId);
    });

    this.isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.cacheDom();
    this.bindUiEvents();
    this.registerWindowHandle();
  }

  async init(): Promise<void> {
    // Preload fonts and audio without blocking initial render
    void atlasAudio.preload();
    await this.hydrateSave();

    // Pre-generate deterministic card shuffles per chapter
    for (const ch of CHAPTERS) {
      this.shuffledCardOrder[ch.id] = shuffleArray(ch.worldIds, ch.id * 9173 + 42);
    }

    // Show Continue button if player has saved progress
    if (this.save.solvedIds.length > 0 && this.save.solvedIds.length < WORLDS.length) {
      this.elBtnContinue.classList.remove('hidden');
      this.elBtnContinue.textContent = `Continue Atlas (${this.save.solvedIds.length}/18)`;
    }

    const titleHint = document.getElementById('title-hint');
    if (titleHint && this.isTouchDevice) {
      titleHint.textContent = 'Tap a world portrait, then tap its matching physical fingerprint card.';
    }

    this.orrery.setSolvedIds(this.save.solvedIds);
    this.updateMuteButton();

    registerAutoSave(
      () => ({ [SAVE_KEY]: this.save }),
      { intervalMs: 12000 }
    );

    window.addEventListener('resize', () => this.orrery.resize());
    this.startLoop();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<AtlasSaveData> | null>(SAVE_KEY, null);
      if (raw && typeof raw === 'object') {
        const validIds = Array.isArray(raw.solvedIds)
          ? raw.solvedIds.filter((id) => typeof id === 'string' && Boolean(WORLDS_BY_ID[id]))
          : [];
        const chapterIdx =
          Number.isFinite(raw.currentChapterIndex) &&
          raw.currentChapterIndex! >= 0 &&
          raw.currentChapterIndex! < CHAPTERS.length
            ? raw.currentChapterIndex!
            : 0;
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          solvedIds: Array.from(new Set(validIds)),
          currentChapterIndex: chapterIdx,
          score: Number.isFinite(raw.score) ? raw.score! : 0,
          bestScore: Number.isFinite(raw.bestScore) ? raw.bestScore! : 0,
          streak: Number.isFinite(raw.streak) ? raw.streak! : 0,
          attempts: Number.isFinite(raw.attempts) ? raw.attempts! : 0,
          correctMatches: Number.isFinite(raw.correctMatches) ? raw.correctMatches! : 0,
          seenChapterConcepts: Array.isArray(raw.seenChapterConcepts)
            ? raw.seenChapterConcepts.filter((n) => Number.isFinite(n))
            : [],
        };
      }
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }
  }

  private persistSave(): void {
    this.save.bestScore = Math.max(this.save.bestScore, this.save.score);
    void saveState(SAVE_KEY, this.save);
  }

  private cacheDom(): void {
    this.elTitleScreen = document.getElementById('title-screen')!;
    this.elTopHud = document.getElementById('top-hud')!;
    this.elAtlasWorkspace = document.getElementById('atlas-workspace')!;
    this.elOrreryHud = document.getElementById('orrery-hud')!;
    this.elModalBackdrop = document.getElementById('modal-backdrop')!;
    this.elModalContent = document.getElementById('modal-content')!;

    this.elBtnStartNew = document.getElementById('btn-start-new') as HTMLButtonElement;
    this.elBtnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
    this.elHudChapter = document.getElementById('hud-chapter-label')!;
    this.elHudProgress = document.getElementById('hud-progress-count')!;
    this.elHudScore = document.getElementById('hud-score')!;
    this.elBtnModeAtlas = document.getElementById('btn-mode-atlas') as HTMLButtonElement;
    this.elBtnModeOrrery = document.getElementById('btn-mode-orrery') as HTMLButtonElement;
    this.elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.elChapterBadge = document.getElementById('chapter-badge')!;
    this.elChapterInstruction = document.getElementById('chapter-instruction')!;
    this.elChapterDots = document.getElementById('chapter-dots')!;
    this.elFeedbackBanner = document.getElementById('feedback-banner')!;
    this.elFeedbackIcon = document.getElementById('feedback-icon')!;
    this.elFeedbackText = document.getElementById('feedback-text')!;
    this.elBtnFeedbackInspect = document.getElementById('btn-feedback-inspect') as HTMLButtonElement;

    this.elWorldsRemaining = document.getElementById('worlds-remaining-label')!;
    this.elWorldsList = document.getElementById('worlds-list')!;
    this.elCardsList = document.getElementById('cards-list')!;

    this.elBtnOrreryPlay = document.getElementById('btn-orrery-play') as HTMLButtonElement;
    this.elBtnOrrerySpeed = document.getElementById('btn-orrery-speed') as HTMLButtonElement;
    this.elBtnOrreryZoom = document.getElementById('btn-orrery-zoom') as HTMLButtonElement;
    this.elOrrerySolvedDock = document.getElementById('orrery-solved-dock')!;
  }

  private bindUiEvents(): void {
    this.elBtnStartNew.addEventListener('click', () => {
      atlasAudio.unlockAndStartBgm();
      atlasAudio.playSfx('ui_click');
      this.startNewExpedition();
    });

    this.elBtnContinue.addEventListener('click', () => {
      atlasAudio.unlockAndStartBgm();
      atlasAudio.playSfx('ui_click');
      this.enterPlayingScreen(false);
    });

    this.elBtnModeAtlas.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.setViewMode('atlas');
    });

    this.elBtnModeOrrery.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.setViewMode('orrery');
    });

    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.openGlossaryModal();
    });

    document.getElementById('btn-guide')!.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.openTutorialModal(1);
    });

    document.getElementById('btn-chapter-concept')!.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.openChapterConceptModal(this.currentChapter().id);
    });

    this.elBtnMute.addEventListener('click', () => {
      atlasAudio.toggleMute();
      this.updateMuteButton();
    });

    this.elBtnFeedbackInspect.addEventListener('click', () => {
      if (this.lastMatchedWorldId) {
        atlasAudio.playSfx('ui_click');
        this.openWorldPosterModal(this.lastMatchedWorldId);
      }
    });

    this.elBtnOrreryPlay.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      const next = !this.orrery.isPaused();
      this.orrery.setPaused(next);
      this.elBtnOrreryPlay.textContent = next ? 'Resume Orbits' : 'Pause Orbits';
    });

    this.elBtnOrrerySpeed.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.speedIndex = (this.speedIndex + 1) % this.speedModes.length;
      const mult = this.speedModes[this.speedIndex];
      this.orrery.setSpeedMultiplier(mult);
      this.elBtnOrrerySpeed.textContent = `Speed: ${mult}×`;
    });

    this.elBtnOrreryZoom.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.zoomIndex = (this.zoomIndex + 1) % this.zoomModes.length;
      const z = this.zoomModes[this.zoomIndex];
      this.orrery.setZoomMode(z);
      const label = z === 'full' ? 'Full' : z === 'inner' ? 'Inner' : 'Outer';
      this.elBtnOrreryZoom.textContent = `View: ${label}`;
    });

    this.elModalBackdrop.addEventListener('click', (ev) => {
      if (ev.target === this.elModalBackdrop) {
        this.closeModal();
      }
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && this.modalOpen) {
        this.closeModal();
        return;
      }
      if (ev.key === 'm' || ev.key === 'M') {
        atlasAudio.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.screen === 'playing' && !this.modalOpen && this.viewMode === 'atlas') {
        const ch = this.currentChapter();
        const unsolvedWorlds = ch.worldIds.filter((id) => !this.save.solvedIds.includes(id));
        if (unsolvedWorlds.length === 0) return;

        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' || ev.key === 'd' || ev.key === 'D' || ev.key === 's' || ev.key === 'S') {
          const idx = this.selectedWorldId ? unsolvedWorlds.indexOf(this.selectedWorldId) : -1;
          const next = unsolvedWorlds[(idx + 1) % unsolvedWorlds.length];
          this.handleWorldSelect(next);
        } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' || ev.key === 'a' || ev.key === 'A' || ev.key === 'w' || ev.key === 'W') {
          const idx = this.selectedWorldId ? unsolvedWorlds.indexOf(this.selectedWorldId) : 0;
          const prev = unsolvedWorlds[(idx - 1 + unsolvedWorlds.length) % unsolvedWorlds.length];
          this.handleWorldSelect(prev);
        } else if (ev.key === ' ' || ev.key === 'Enter') {
          if (!this.selectedWorldId) {
            this.handleWorldSelect(unsolvedWorlds[0]);
          } else {
            const cardOrder = (this.shuffledCardOrder[ch.id] ?? ch.worldIds).filter(
              (id) => !this.save.solvedIds.includes(id)
            );
            if (cardOrder.length > 0) {
              this.handleCardSelect(cardOrder[0]);
            }
          }
        }
      }
    });
  }

  private updateMuteButton(): void {
    const muted = atlasAudio.isMuted();
    this.elBtnMute.textContent = muted ? '♪ Off' : '♪ On';
    this.elBtnMute.setAttribute('aria-pressed', String(muted));
  }

  private currentChapter() {
    return CHAPTERS[this.save.currentChapterIndex] ?? CHAPTERS[0];
  }

  private startNewExpedition(): void {
    const prevBest = this.save.bestScore;
    this.save = {
      ...structuredClone(DEFAULT_SAVE),
      bestScore: prevBest,
    };
    void deleteState(SAVE_KEY);
    this.orrery.setSolvedIds([]);
    this.enterPlayingScreen(true);
  }

  private enterPlayingScreen(isFreshRun: boolean): void {
    this.screen = this.save.solvedIds.length >= WORLDS.length ? 'gameover' : 'playing';
    this.elTitleScreen.classList.add('hidden');
    this.elTopHud.classList.remove('hidden');
    this.selectedWorldId = null;
    this.selectedCardId = null;
    this.setViewMode(this.screen === 'gameover' ? 'orrery' : 'atlas');
    this.renderHud();
    this.renderMatchingBoard();

    if (isFreshRun && !this.save.tutorialSeen) {
      this.save.tutorialSeen = true;
      this.save.seenChapterConcepts.push(1);
      this.persistSave();
      this.showFeedback(
        'hint',
        '<strong>Master Cartographer Tutorial:</strong> Tap a <strong>World</strong> on the left, then tap its matching <strong>Physical Fingerprint</strong> (Density in g/cm³, Rings, Atmosphere, Geology) on the right. Water = 1.00 g/cm³ — start with the 4 Inner Rocky Worlds!',
        false
      );
    } else {
      this.hideFeedback();
    }
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
    const isOrrery = mode === 'orrery';
    this.elBtnModeAtlas.classList.toggle('active', !isOrrery);
    this.elBtnModeOrrery.classList.toggle('active', isOrrery);
    this.elBtnModeAtlas.setAttribute('aria-selected', String(!isOrrery));
    this.elBtnModeOrrery.setAttribute('aria-selected', String(isOrrery));

    this.elAtlasWorkspace.classList.toggle('hidden', isOrrery);
    this.elOrreryHud.classList.toggle('hidden', !isOrrery);
    this.orrery.setInteractive(isOrrery);

    if (isOrrery) {
      this.renderOrreryDock();
    }
  }

  private renderHud(): void {
    const ch = this.currentChapter();
    this.elHudChapter.textContent = ch.title;
    this.elHudProgress.textContent = `${this.save.solvedIds.length} / ${WORLDS.length}`;
    this.elHudScore.textContent = String(this.save.score);
  }

  private renderMatchingBoard(): void {
    const ch = this.currentChapter();
    this.elChapterBadge.textContent = ch.badge;
    this.elChapterBadge.style.background = ch.accentColor;

    const solvedSet = new Set(this.save.solvedIds);
    const remaining = ch.worldIds.filter((id) => !solvedSet.has(id)).length;
    this.elWorldsRemaining.textContent =
      remaining === 0 ? 'Chapter complete!' : `${remaining} remaining`;

    if (ch.isWarmup) {
      this.elChapterInstruction.textContent =
        'Warmup: Match the 4 inner rocky worlds by density & atmosphere to unlock the outer Solar System.';
    } else {
      this.elChapterInstruction.textContent =
        'Select a world portrait, then select its matching physical fingerprint card.';
    }

    // Chapter progression indicators
    this.elChapterDots.innerHTML = '';
    CHAPTERS.forEach((c, idx) => {
      const allSolved = c.worldIds.every((id) => solvedSet.has(id));
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `chapter-dot ${idx === this.save.currentChapterIndex ? 'current' : ''} ${allSolved ? 'done' : ''}`;
      dot.textContent = `Ch ${c.id}`;
      dot.title = c.title;
      // Allow switching between unlocked chapters (warmup must be completed before Ch 2+)
      const warmupDone = CHAPTERS[0].worldIds.every((id) => solvedSet.has(id));
      const unlocked = idx === 0 || warmupDone;
      dot.disabled = !unlocked;
      if (!unlocked) dot.style.opacity = '0.45';
      dot.addEventListener('click', () => {
        if (!unlocked) return;
        atlasAudio.playSfx('ui_click');
        this.save.currentChapterIndex = idx;
        this.selectedWorldId = null;
        this.selectedCardId = null;
        this.hideFeedback();
        this.renderHud();
        this.renderMatchingBoard();
        if (!this.save.seenChapterConcepts.includes(c.id)) {
          this.openChapterConceptModal(c.id);
        }
      });
      this.elChapterDots.appendChild(dot);
    });

    // Render World Medallion Tiles
    this.elWorldsList.innerHTML = '';
    for (const worldId of ch.worldIds) {
      const world = WORLDS_BY_ID[worldId];
      const isSolved = solvedSet.has(worldId);
      const isSelected = this.selectedWorldId === worldId;

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `world-tile ${isSelected ? 'selected' : ''} ${isSolved ? 'solved' : ''}`;
      tile.dataset.worldId = worldId;

      const spriteWrap = document.createElement('div');
      spriteWrap.className = 'world-sprite-wrap';
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = 128;
      spriteCanvas.height = 128;
      const sctx = spriteCanvas.getContext('2d');
      if (sctx) {
        sctx.drawImage(getPlanetSprite(worldId, 128), 0, 0);
      }
      spriteWrap.appendChild(spriteCanvas);

      const nameEl = document.createElement('div');
      nameEl.className = 'world-tile-name';
      nameEl.textContent = world.name;

      const subEl = document.createElement('div');
      subEl.className = 'world-tile-sub';
      subEl.textContent = isSolved ? `${world.density.toFixed(2)} g/cm³` : world.zoneLabel;

      tile.appendChild(spriteWrap);
      tile.appendChild(nameEl);
      tile.appendChild(subEl);

      if (isSolved) {
        const stamp = document.createElement('div');
        stamp.className = 'solved-stamp';
        stamp.textContent = '✓ Inspect';
        tile.appendChild(stamp);
      }

      tile.addEventListener('click', () => this.handleWorldSelect(worldId));
      this.elWorldsList.appendChild(tile);
    }

    // Render Shuffled Fingerprint Cards
    this.elCardsList.innerHTML = '';
    const cardIds = this.shuffledCardOrder[ch.id] ?? ch.worldIds;
    for (const cardId of cardIds) {
      const world = WORLDS_BY_ID[cardId];
      const isSolved = solvedSet.has(cardId);
      const isSelected = this.selectedCardId === cardId;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `fp-card ${isSelected ? 'selected' : ''} ${isSolved ? 'solved' : ''}`;
      card.dataset.cardId = cardId;
      card.disabled = isSolved;

      const pct = Math.min(100, Math.round((world.density / 5.6) * 100));
      card.innerHTML = `
        <div class="fp-density-row">
          <span class="fp-density-val">${world.density.toFixed(2)} g/cm³</span>
          <span class="fp-label-tag">${isSolved ? `✓ ${world.name}` : 'Fingerprint'}</span>
        </div>
        <div class="density-bar-track" title="Density compared to liquid water (white mark = 1.00 g/cm³)">
          <div class="density-bar-fill" style="width:${pct}%"></div>
          <div class="density-water-mark"></div>
        </div>
        <div class="fp-row"><strong>Rings:</strong>${world.rings}</div>
        <div class="fp-row"><strong>Atmosphere:</strong>${world.atmosphere}</div>
        <div class="fp-row"><strong>Geology:</strong>${world.geology}</div>
      `;

      card.addEventListener('click', () => this.handleCardSelect(cardId));
      this.elCardsList.appendChild(card);
    }
  }

  private handleWorldSelect(worldId: string): void {
    const solvedSet = new Set(this.save.solvedIds);
    if (solvedSet.has(worldId)) {
      atlasAudio.playSfx('ui_click');
      this.openWorldPosterModal(worldId);
      return;
    }

    atlasAudio.playSfx('card_snap');
    this.selectedWorldId = this.selectedWorldId === worldId ? null : worldId;
    if (this.selectedWorldId && this.selectedCardId) {
      this.evaluateMatch(this.selectedWorldId, this.selectedCardId);
    } else {
      this.renderMatchingBoard();
    }
  }

  private handleCardSelect(cardId: string): void {
    if (this.save.solvedIds.includes(cardId)) return;

    atlasAudio.playSfx('card_snap', 1.08);
    this.selectedCardId = this.selectedCardId === cardId ? null : cardId;
    if (this.selectedWorldId && this.selectedCardId) {
      this.evaluateMatch(this.selectedWorldId, this.selectedCardId);
    } else {
      this.renderMatchingBoard();
    }
  }

  private evaluateMatch(worldId: string, cardId: string): void {
    this.save.attempts += 1;
    const world = WORLDS_BY_ID[worldId];
    const card = WORLDS_BY_ID[cardId];

    if (worldId === cardId) {
      // CORRECT MATCH!
      this.save.solvedIds.push(worldId);
      this.save.correctMatches += 1;
      this.save.streak += 1;
      const points = 100 + Math.min(this.save.streak - 1, 5) * 25;
      this.save.score += points;
      this.lastMatchedWorldId = worldId;

      this.selectedWorldId = null;
      this.selectedCardId = null;

      this.orrery.setSolvedIds(this.save.solvedIds);
      this.orrery.triggerWorldUnlockBurst(worldId);
      this.persistSave();

      if (this.save.solvedIds.length >= WORLDS.length) {
        atlasAudio.playSfx('orrery_fanfare');
      } else {
        atlasAudio.playSfx('match_correct');
      }

      this.showFeedback(
        'success',
        `<strong>${world.name} cataloged!</strong> (+${points} pts) — ${world.densityNote}. Added to your rotating Orrery!`,
        true
      );

      this.renderHud();
      this.renderMatchingBoard();
      this.checkChapterOrGameCompletion();
    } else {
      // GENTLE SCIENTIFIC RETRY HINT
      this.save.streak = 0;
      this.selectedCardId = null;
      atlasAudio.playSfx('hint_gentle');

      const clue = buildGentleHint(world, card);
      this.showFeedback('hint', `<strong>Cartographer’s Clue:</strong> ${clue}`, false);
      this.renderMatchingBoard();
    }
  }

  private checkChapterOrGameCompletion(): void {
    const solvedSet = new Set(this.save.solvedIds);
    const ch = this.currentChapter();

    // All 18 worlds solved!
    if (this.save.solvedIds.length >= WORLDS.length) {
      this.screen = 'gameover';
      this.setViewMode('orrery');
      this.openGrandCompletionModal();
      return;
    }

    // Current chapter finished? Advance to next chapter!
    const chapterComplete = ch.worldIds.every((id) => solvedSet.has(id));
    if (chapterComplete) {
      const nextIdx = CHAPTERS.findIndex(
        (c) => !c.worldIds.every((id) => solvedSet.has(id))
      );
      if (nextIdx !== -1 && nextIdx !== this.save.currentChapterIndex) {
        atlasAudio.playSfx('zone_unlock');
        this.save.currentChapterIndex = nextIdx;
        this.persistSave();
        this.renderHud();
        this.renderMatchingBoard();
        this.openChapterUnlockModal(ch.title, CHAPTERS[nextIdx].id);
      }
    }
  }

  private showFeedback(type: 'success' | 'hint', html: string, showInspect: boolean): void {
    this.elFeedbackBanner.classList.remove('hidden', 'success', 'hint');
    this.elFeedbackBanner.classList.add(type);
    this.elFeedbackIcon.textContent = type === 'success' ? '✦' : '💡';
    this.elFeedbackText.innerHTML = html;
    this.elBtnFeedbackInspect.classList.toggle('hidden', !showInspect);
  }

  private hideFeedback(): void {
    this.elFeedbackBanner.classList.add('hidden');
  }

  private renderOrreryDock(): void {
    this.elOrrerySolvedDock.innerHTML = '';
    if (this.save.solvedIds.length === 0) {
      const msg = document.createElement('span');
      msg.className = 'tray-meta';
      msg.textContent = 'Catalog worlds in Atlas Match to assemble them into your rotating Orrery!';
      this.elOrrerySolvedDock.appendChild(msg);
      return;
    }

    for (const id of this.save.solvedIds) {
      const w = WORLDS_BY_ID[id];
      if (!w) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-world-btn';
      btn.textContent = w.name.replace(' (Moon)', '');
      btn.addEventListener('click', () => {
        atlasAudio.playSfx('ui_click');
        this.orrery.setFocusedWorld(w.id);
        this.openWorldPosterModal(w.id);
      });
      this.elOrrerySolvedDock.appendChild(btn);
    }
  }

  // =========================================================================
  // MODALS: TUTORIAL, CONCEPT BRIEFING, MUSEUM POSTER, GLOSSARY, VICTORY
  // =========================================================================

  private openModal(kind: string, html: string): void {
    this.modalOpen = kind;
    this.elModalContent.innerHTML = html;
    this.elModalBackdrop.classList.remove('hidden');
    this.elTopHud.classList.add('modal-hidden');
    this.elAtlasWorkspace.classList.add('modal-hidden');
    this.elOrreryHud.classList.add('modal-hidden');
  }

  private closeModal(): void {
    this.modalOpen = null;
    this.elModalBackdrop.classList.add('hidden');
    this.elTopHud.classList.remove('modal-hidden');
    this.elAtlasWorkspace.classList.remove('modal-hidden');
    this.elOrreryHud.classList.remove('modal-hidden');
    this.orrery.setFocusedWorld(null);
  }

  private openTutorialModal(step: 1 | 2): void {
    if (step === 1) {
      this.openModal(
        'tutorial',
        `
        <div class="modal-header">
          <div>
            <p class="eyebrow">CARTOGRAPHER ORIENTATION • STEP 1 OF 2</p>
            <h2 class="modal-title">Welcome, Master Solar System Cartographer</h2>
          </div>
        </div>
        <p class="modal-body">
          Your mission is to unite <strong>all 8 Planets and 10 Flagship Moons</strong> into one rotating <strong>Solar System Orrery</strong>. Every world leaves a unique <em>Physical Fingerprint</em>:
        </p>
        <div class="poster-specs">
          <div class="spec-cell">
            <span class="spec-label">1. Density (g/cm³)</span>
            <span class="spec-value">How tightly packed a world is. Liquid water is <strong>1.00 g/cm³</strong>!</span>
          </div>
          <div class="spec-cell">
            <span class="spec-label">2. Ring System</span>
            <span class="spec-value">Icy bands, dusty arcs, or moon-fed rings like Saturn’s E-Ring.</span>
          </div>
          <div class="spec-cell">
            <span class="spec-label">3. Primary Atmosphere</span>
            <span class="spec-value">From airless rock to crushing CO₂, golden methane haze, or hydrogen gas.</span>
          </div>
          <div class="spec-cell">
            <span class="spec-label">4. Geologic Signature</span>
            <span class="spec-value">Craters, sulfur volcanoes, cracked ocean ice, or giant cliffs.</span>
          </div>
        </div>
        <div class="modal-actions">
          <button id="tut-next" class="btn-primary" type="button">Next: How to Match →</button>
        </div>
        `
      );
      document.getElementById('tut-next')?.addEventListener('click', () => {
        atlasAudio.playSfx('ui_click');
        this.openTutorialModal(2);
      });
    } else {
      this.openModal(
        'tutorial',
        `
        <div class="modal-header">
          <div>
            <p class="eyebrow">CARTOGRAPHER ORIENTATION • STEP 2 OF 2</p>
            <h2 class="modal-title">Warmup First, Then the Whole System</h2>
          </div>
        </div>
        <p class="modal-body">
          <strong>1. Tap a World</strong> on the left, then <strong>tap its matching Physical Fingerprint Card</strong> on the right.<br/><br/>
          <strong>2. No harsh penalties:</strong> If a pair doesn’t match, you’ll get a targeted scientific clue to help you deduce the right world.<br/><br/>
          <strong>3. Start with the 4 Inner Rocky Worlds</strong> (Mercury, Venus, Earth, Mars) to unlock the Frost Line, Gas & Ice Giants, Ocean Moons, and Kuiper Fossils!
        </p>
        <div class="modal-fact-box">
          <strong>Tip:</strong> Switch to <strong>Orrery Map</strong> anytime to watch your solved worlds orbit the Sun and tap any world to inspect its Museum Poster Card.
        </div>
        <div class="modal-actions">
          <button id="tut-back" class="btn-secondary" type="button">← Back</button>
          <button id="tut-done" class="btn-primary" type="button">Start Rocky Warmup</button>
        </div>
        `
      );
      document.getElementById('tut-back')?.addEventListener('click', () => {
        atlasAudio.playSfx('ui_click');
        this.openTutorialModal(1);
      });
      document.getElementById('tut-done')?.addEventListener('click', () => {
        atlasAudio.playSfx('ui_click');
        this.save.tutorialSeen = true;
        this.persistSave();
        this.closeModal();
        const ch = this.currentChapter();
        if (!this.save.seenChapterConcepts.includes(ch.id)) {
          this.openChapterConceptModal(ch.id);
        }
      });
    }
  }

  private openChapterUnlockModal(completedTitle: string, nextChapterId: number): void {
    const nextCh = CHAPTERS.find((c) => c.id === nextChapterId) ?? CHAPTERS[1];
    this.openModal(
      'chapter-unlock',
      `
      <div class="modal-header">
        <div>
          <p class="eyebrow">ZONE UNLOCKED • ${completedTitle.toUpperCase()}</p>
          <h2 class="modal-title">${nextCh.conceptTitle}</h2>
          <p class="modal-subtitle">${nextCh.conceptSubtitle}</p>
        </div>
      </div>
      <p class="modal-body">${nextCh.conceptBody}</p>
      <div class="modal-fact-box"><strong>Key Insight:</strong> ${nextCh.conceptKeyFact}</div>
      <div class="modal-actions">
        <button id="btn-peek-orrery" class="btn-secondary" type="button">View Orrery</button>
        <button id="btn-begin-next-ch" class="btn-primary" type="button">Begin ${nextCh.title}</button>
      </div>
      `
    );
    if (!this.save.seenChapterConcepts.includes(nextCh.id)) {
      this.save.seenChapterConcepts.push(nextCh.id);
      this.persistSave();
    }
    document.getElementById('btn-peek-orrery')?.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.closeModal();
      this.setViewMode('orrery');
    });
    document.getElementById('btn-begin-next-ch')?.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.closeModal();
    });
  }

  private openChapterConceptModal(chapterId: number): void {
    const ch = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
    if (!this.save.seenChapterConcepts.includes(ch.id)) {
      this.save.seenChapterConcepts.push(ch.id);
      this.persistSave();
    }

    const termCards = ch.conceptTerms
      .map((tid) => GLOSSARY.find((g) => g.id === tid))
      .filter(Boolean)
      .map(
        (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g!.term}</div>
          <div class="glossary-def">${g!.shortDef}</div>
          <div class="glossary-analogy">${g!.analogy}</div>
        </div>
      `
      )
      .join('');

    this.openModal(
      'concept',
      `
      <div class="modal-header">
        <div>
          <p class="eyebrow">${ch.title.toUpperCase()}</p>
          <h2 class="modal-title">${ch.conceptTitle}</h2>
          <p class="modal-subtitle">${ch.conceptSubtitle}</p>
        </div>
      </div>
      <p class="modal-body">${ch.conceptBody}</p>
      <div class="modal-fact-box"><strong>Real-World Scale:</strong> ${ch.conceptKeyFact}</div>
      <div class="glossary-grid">${termCards}</div>
      <div class="modal-actions">
        <button id="btn-close-concept" class="btn-primary" type="button">Ready to Chart</button>
      </div>
      `
    );
    document.getElementById('btn-close-concept')?.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.closeModal();
    });
  }

  openWorldPosterModal(worldId: string): void {
    const w: WorldData | undefined = WORLDS_BY_ID[worldId];
    if (!w) return;

    this.openModal(
      'poster',
      `
      <div class="poster-hero">
        <canvas id="poster-world-canvas" class="poster-hero-canvas" width="200" height="200"></canvas>
        <div>
          <p class="eyebrow">${w.zoneLabel.toUpperCase()} • ${w.distanceLabel.toUpperCase()}</p>
          <h2 class="modal-title">${w.name}</h2>
          <p class="modal-subtitle">${w.subtitle}</p>
        </div>
      </div>
      <div class="poster-specs">
        <div class="spec-cell">
          <span class="spec-label">Real-World Density</span>
          <span class="spec-value"><strong>${w.density.toFixed(2)} g/cm³</strong> — ${w.densityNote}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">Mean Radius</span>
          <span class="spec-value"><strong>${w.radiusKm.toLocaleString()} km</strong> (${w.kind === 'planet' ? 'Planet' : 'Flagship Moon'})</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">Ring System</span>
          <span class="spec-value">${w.rings}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">Primary Atmosphere</span>
          <span class="spec-value">${w.atmosphere}</span>
        </div>
      </div>
      <div class="modal-fact-box">
        <strong>Geologic Signature:</strong> ${w.geology}
      </div>
      <p class="modal-body">
        <strong>System Connection:</strong> ${w.systemLink}<br/><br/>
        <strong>Real-World Exploration:</strong> ${w.missionNote}
      </p>
      <div class="modal-actions">
        <button id="btn-close-poster" class="btn-primary" type="button">Return to Atlas</button>
      </div>
      `
    );

    const canvas = document.getElementById('poster-world-canvas') as HTMLCanvasElement | null;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(getPlanetSprite(w.id, 200), 0, 0);
      }
    }

    document.getElementById('btn-close-poster')?.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.closeModal();
    });
  }

  private openGlossaryModal(): void {
    const itemsHtml = GLOSSARY.map(
      (g) => `
      <div class="glossary-item">
        <div class="glossary-term" style="color:${g.accentColor}">${g.term}</div>
        <div class="glossary-def">${g.shortDef}</div>
        <div class="glossary-analogy">Everyday Analogy: ${g.analogy}</div>
      </div>
    `
    ).join('');

    this.openModal(
      'glossary',
      `
      <div class="modal-header">
        <div>
          <p class="eyebrow">PLAIN-LANGUAGE FIELD GLOSSARY</p>
          <h2 class="modal-title">How Our Solar System Connects</h2>
        </div>
      </div>
      <div class="glossary-grid">${itemsHtml}</div>
      <div class="modal-actions">
        <button id="btn-close-glossary" class="btn-primary" type="button">Close Glossary</button>
      </div>
      `
    );
    document.getElementById('btn-close-glossary')?.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.closeModal();
    });
  }

  private openGrandCompletionModal(): void {
    const accuracy =
      this.save.attempts > 0
        ? Math.round((this.save.correctMatches / this.save.attempts) * 100)
        : 100;
    const rank =
      accuracy >= 90
        ? 'Grand Master Cartographer'
        : accuracy >= 75
          ? 'Senior Planetary Astronomer'
          : 'Solar System Explorer';

    this.openModal(
      'victory',
      `
      <div class="modal-header">
        <div>
          <p class="eyebrow">GRAND COMPARATIVE ATLAS COMPLETE • 18 / 18 WORLDS</p>
          <h2 class="modal-title">The Solar System United!</h2>
          <p class="modal-subtitle">Rank Earned: ${rank}</p>
        </div>
      </div>
      <p class="modal-body">
        You have cataloged every planet and flagship moon—connecting <strong>Solar Wind</strong> inside the <strong>Frost Line</strong>, <strong>Jovian Shepherding</strong>, <strong>Tidal-Heated Ocean Moons</strong>, and frozen <strong>Kuiper Fossils</strong> into one rotating cosmic portrait!
      </p>
      <div class="poster-specs">
        <div class="spec-cell">
          <span class="spec-label">Final Score</span>
          <span class="spec-value"><strong>${this.save.score}</strong> (Best: ${this.save.bestScore})</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">Matching Accuracy</span>
          <span class="spec-value"><strong>${accuracy}%</strong> (${this.save.correctMatches} / ${this.save.attempts} tries)</span>
        </div>
      </div>
      <div class="modal-actions">
        <button id="btn-play-again" class="btn-secondary" type="button">Play Again</button>
        <button id="btn-explore-orrery" class="btn-primary" type="button">Explore Rotating Orrery</button>
      </div>
      `
    );

    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.closeModal();
      this.startNewExpedition();
    });
    document.getElementById('btn-explore-orrery')?.addEventListener('click', () => {
      atlasAudio.playSfx('ui_click');
      this.closeModal();
      this.setViewMode('orrery');
    });
  }

  // =========================================================================
  // 60FPS ANIMATION LOOP & WINDOW.GAME HANDLE
  // =========================================================================

  private startLoop(): void {
    const tick = (ts: number) => {
      const dt = this.lastTimestamp ? (ts - this.lastTimestamp) / 1000 : 1 / 60;
      this.lastTimestamp = ts;
      this.orrery.step(dt);
      this.orrery.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private registerWindowHandle(): void {
    const app = this;
    window.game = {
      get state() {
        const ch = app.currentChapter();
        return {
          screen: app.screen,
          viewMode: app.viewMode,
          score: app.save.score,
          bestScore: app.save.bestScore,
          lives: 3,
          streak: app.save.streak,
          solvedCount: app.save.solvedIds.length,
          totalWorlds: WORLDS.length,
          chapter: ch.id,
          chapterTitle: ch.title,
          selectedWorldId: app.selectedWorldId,
          selectedCardId: app.selectedCardId,
          modalOpen: app.modalOpen,
          player: { x: 0, y: 0, rank: 'Cartographer' },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.orrery.step(dt);
        }
        app.orrery.render();
      },
      pause() {
        app.orrery.setPaused(true);
      },
      resume() {
        app.orrery.setPaused(false);
      },
      startNewGame() {
        app.startNewExpedition();
      },
      solveCurrentWorld(worldId?: string) {
        const ch = app.currentChapter();
        const target =
          worldId ?? ch.worldIds.find((id) => !app.save.solvedIds.includes(id));
        if (!target || app.save.solvedIds.includes(target)) return false;
        app.evaluateMatch(target, target);
        return true;
      },
      setViewMode(mode: ViewMode) {
        app.setViewMode(mode);
      },
      inspectWorld(worldId: string) {
        app.openWorldPosterModal(worldId);
      },
    };
  }
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if font API is unavailable
  }
  const app = new CosmicAtlasApp();
  await app.init();
}

void boot();
