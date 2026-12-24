import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { DIMENSIONS } from './data/dimensions';
import { GLOSSARY, GLOSSARY_LIST, renderGlossaryHTML } from './data/glossary';
import { WORLDS } from './data/worlds';
import { renderMechanismDiagram } from './diagrams';
import { AtlasAudio } from './audio';
import { CosmosBackdrop } from './backdrop';
import { DimensionCard, DimensionConfig, GameHandle, GameScreen, SaveState, WorldId } from './types';

const SAVE_KEY = 'solar_extremes_atlas_v1';

const DEFAULT_SAVE: SaveState = {
  schemaVersion: 1,
  unlockedDimensions: [],
  seenIntros: [],
  tutorialCompleted: false,
  score: 0,
  streak: 0,
  bestStreak: 0,
  energy: 100,
  currentDimensionIndex: 0,
};

function shuffleCards(cards: DimensionCard[]): DimensionCard[] {
  const arr = [...cards];
  // Deterministic-feeling shuffle that guarantees it doesn't start already solved
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const alreadySorted = arr.every((c, idx) => idx === 0 || arr[idx - 1].exactValue <= c.exactValue);
  if (alreadySorted && arr.length >= 2) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

export class SolarExtremesGame {
  private audio: AtlasAudio;
  private backdrop: CosmosBackdrop;
  private save: SaveState = structuredClone(DEFAULT_SAVE);
  private screen: GameScreen = 'title';
  private paused = false;

  // Current round state
  private currentDimIdx = 0;
  private trayOrder: WorldId[] = [];
  private slots: (WorldId | null)[] = [];
  private lockedSlots: boolean[] = [];
  private wrongSlots: boolean[] = [];
  private revealed = false;
  private selectedCardId: WorldId | null = null;
  private tutorialStep = 0; // 0 = off, 1 = pick/drag first card, 2 = place rest, 3 = weigh

  // Drag state
  private draggingId: WorldId | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;
  private dragGhostEl: HTMLElement | null = null;
  private dragSourceSlot: number | null = null;

  // Toast timer
  private toastTimer = 0;
  private dossierTab: 'records' | 'glossary' = 'records';
  private unsubscribeAutoSave: (() => void) | null = null;

  // Cached DOM refs
  private el = {
    titleScreen: document.getElementById('title-screen')!,
    titleUnlockedCount: document.getElementById('title-unlocked-count')!,
    titleControlHint: document.getElementById('title-control-hint')!,
    btnStart: document.getElementById('btn-start') as HTMLButtonElement,
    btnTitleDossier: document.getElementById('btn-title-dossier') as HTMLButtonElement,

    gameShell: document.getElementById('game-shell')!,
    btnDimPicker: document.getElementById('btn-dim-picker') as HTMLButtonElement,
    hudDimIndex: document.getElementById('hud-dim-index')!,
    hudDimTitle: document.getElementById('hud-dim-title')!,
    hudEnergyVal: document.getElementById('hud-energy-val')!,
    hudEnergyFill: document.getElementById('hud-energy-fill')!,
    hudScore: document.getElementById('hud-score')!,
    hudStreak: document.getElementById('hud-streak')!,
    hudStreakChip: document.getElementById('hud-streak-chip')!,
    btnDossier: document.getElementById('btn-dossier') as HTMLButtonElement,
    hudDossierCount: document.getElementById('hud-dossier-count')!,
    btnMute: document.getElementById('btn-mute') as HTMLButtonElement,

    tutorialBanner: document.getElementById('tutorial-banner')!,
    tutorialStepTag: document.getElementById('tutorial-step-tag')!,
    tutorialText: document.getElementById('tutorial-text')!,
    btnSkipTutorial: document.getElementById('btn-skip-tutorial') as HTMLButtonElement,

    dimCategoryTag: document.getElementById('dim-category-tag')!,
    dimToolTag: document.getElementById('dim-tool-tag')!,
    dimQuestion: document.getElementById('dim-question')!,
    btnConceptInfo: document.getElementById('btn-concept-info') as HTMLButtonElement,

    specLowLabel: document.getElementById('spec-low-label')!,
    specStatusText: document.getElementById('spec-status-text')!,
    specHighLabel: document.getElementById('spec-high-label')!,
    fulcrumBeam: document.getElementById('fulcrum-beam')!,
    slotsRow: document.getElementById('slots-row')!,

    btnHint: document.getElementById('btn-hint') as HTMLButtonElement,
    btnWeigh: document.getElementById('btn-weigh') as HTMLButtonElement,
    btnClear: document.getElementById('btn-clear') as HTMLButtonElement,
    trayInstruction: document.getElementById('tray-instruction')!,
    cardTray: document.getElementById('card-tray')!,

    dimPickerModal: document.getElementById('dim-picker-modal')!,
    dimPickerGrid: document.getElementById('dim-picker-grid')!,
    btnClosePicker: document.getElementById('btn-close-picker') as HTMLButtonElement,

    conceptModal: document.getElementById('concept-modal')!,
    conceptKicker: document.getElementById('concept-kicker')!,
    conceptTitle: document.getElementById('concept-title')!,
    conceptBody: document.getElementById('concept-body')!,
    conceptTip: document.getElementById('concept-tip')!,
    btnConceptOk: document.getElementById('btn-concept-ok') as HTMLButtonElement,

    unlockModal: document.getElementById('unlock-modal')!,
    unlockTitle: document.getElementById('unlock-title')!,
    unlockSubtitle: document.getElementById('unlock-subtitle')!,
    unlockEnergyBadge: document.getElementById('unlock-energy-badge')!,
    unlockDiagramBox: document.getElementById('unlock-diagram-box')!,
    unlockNotes: document.getElementById('unlock-notes')!,
    unlockRealworld: document.getElementById('unlock-realworld')!,
    unlockRecordsStrip: document.getElementById('unlock-records-strip')!,
    btnUnlockDossier: document.getElementById('btn-unlock-dossier') as HTMLButtonElement,
    btnUnlockNext: document.getElementById('btn-unlock-next') as HTMLButtonElement,

    dossierModal: document.getElementById('dossier-modal')!,
    dossierTabCount: document.getElementById('dossier-tab-count')!,
    tabRecords: document.getElementById('tab-records') as HTMLButtonElement,
    tabGlossary: document.getElementById('tab-glossary') as HTMLButtonElement,
    dossierBody: document.getElementById('dossier-body')!,
    btnCloseDossier: document.getElementById('btn-close-dossier') as HTMLButtonElement,

    victoryModal: document.getElementById('victory-modal')!,
    victoryScore: document.getElementById('victory-score')!,
    victoryStreak: document.getElementById('victory-streak')!,
    btnVictoryDossier: document.getElementById('btn-victory-dossier') as HTMLButtonElement,
    btnVictoryReplay: document.getElementById('btn-victory-replay') as HTMLButtonElement,

    glossaryPopover: document.getElementById('glossary-popover')!,
    glossaryPopTerm: document.getElementById('glossary-pop-term')!,
    glossaryPopDef: document.getElementById('glossary-pop-def')!,
    glossaryPopAnalogy: document.getElementById('glossary-pop-analogy')!,
    glossaryPopClose: document.getElementById('glossary-pop-close') as HTMLButtonElement,

    toast: document.getElementById('toast')!,
  };

  constructor() {
    const canvas = document.getElementById('cosmos-canvas') as HTMLCanvasElement;
    this.backdrop = new CosmosBackdrop(canvas);
    this.audio = new AtlasAudio();
    this.bindEvents();
    this.updateDeviceCopy();
    this.backdrop.start();
    this.registerWindowHandle();
  }

  public async init(): Promise<void> {
    await this.hydrateSave();
    this.updateMuteButton();
    this.el.titleUnlockedCount.textContent = String(this.save.unlockedDimensions.length);
    if (this.save.unlockedDimensions.length > 0) {
      this.el.btnStart.textContent = 'CONTINUE CURATING';
    }
    this.unsubscribeAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.save }), {
      intervalMs: 12000,
    });
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveState> | null>(SAVE_KEY, null);
      if (raw && typeof raw === 'object') {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          unlockedDimensions: Array.isArray(raw.unlockedDimensions) ? raw.unlockedDimensions : [],
          seenIntros: Array.isArray(raw.seenIntros) ? raw.seenIntros : [],
          score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
          streak: Number.isFinite(raw.streak) ? Number(raw.streak) : 0,
          bestStreak: Number.isFinite(raw.bestStreak) ? Number(raw.bestStreak) : 0,
          energy: Number.isFinite(raw.energy) ? Math.max(20, Math.min(100, Number(raw.energy))) : 100,
          currentDimensionIndex:
            Number.isFinite(raw.currentDimensionIndex) &&
            Number(raw.currentDimensionIndex) >= 0 &&
            Number(raw.currentDimensionIndex) < DIMENSIONS.length
              ? Number(raw.currentDimensionIndex)
              : 0,
        };
      }
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }
  }

  private persistSave(): void {
    saveState(SAVE_KEY, this.save).catch(() => {});
  }

  private updateDeviceCopy(): void {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) {
      this.el.titleControlHint.textContent = 'Drag cards or tap to select & place on the fulcrum';
      this.el.trayInstruction.textContent = 'Drag a card or tap to select, then tap a slot';
    }
  }

  private bindEvents(): void {
    // First gesture audio unlock
    const unlockOnce = () => {
      this.audio.unlockAndStart().catch(() => {});
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    // Title actions
    this.el.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStart().catch(() => {});
      this.audio.playClick();
      this.startGame();
    });

    this.el.btnTitleDossier.addEventListener('click', () => {
      this.audio.unlockAndStart().catch(() => {});
      this.audio.playClick();
      this.openDossier();
    });

    // HUD controls
    this.el.btnDimPicker.addEventListener('click', () => {
      this.audio.playClick();
      this.openDimPicker();
    });
    this.el.btnClosePicker.addEventListener('click', () => {
      this.audio.playClick();
      this.el.dimPickerModal.classList.add('hidden');
    });
    this.el.btnDossier.addEventListener('click', () => {
      this.audio.playClick();
      this.openDossier();
    });
    this.el.btnCloseDossier.addEventListener('click', () => {
      this.audio.playClick();
      this.el.dossierModal.classList.add('hidden');
    });
    this.el.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStart().catch(() => {});
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    // Concept Brief
    this.el.btnConceptInfo.addEventListener('click', () => {
      this.audio.playClick();
      this.showConceptModal(this.getCurrentDim());
    });
    this.el.btnConceptOk.addEventListener('click', () => {
      this.audio.playClick();
      this.el.conceptModal.classList.add('hidden');
    });

    // Tutorial skip
    this.el.btnSkipTutorial.addEventListener('click', () => {
      this.audio.playClick();
      this.save.tutorialCompleted = true;
      this.tutorialStep = 0;
      this.el.tutorialBanner.classList.add('hidden');
      this.persistSave();
    });

    // Arena Action Bar
    this.el.btnHint.addEventListener('click', () => this.useScanHint());
    this.el.btnWeigh.addEventListener('click', () => this.weighHypothesis());
    this.el.btnClear.addEventListener('click', () => {
      this.audio.playClick();
      this.clearUnlockedSlots();
    });

    // Unlock modal
    this.el.btnUnlockDossier.addEventListener('click', () => {
      this.audio.playClick();
      this.el.unlockModal.classList.add('hidden');
      this.openDossier();
    });
    this.el.btnUnlockNext.addEventListener('click', () => {
      this.audio.playClick();
      this.el.unlockModal.classList.add('hidden');
      this.advanceToNextDimension();
    });

    // Dossier tabs
    this.el.tabRecords.addEventListener('click', () => {
      this.audio.playClick();
      this.dossierTab = 'records';
      this.renderDossier();
    });
    this.el.tabGlossary.addEventListener('click', () => {
      this.audio.playClick();
      this.dossierTab = 'glossary';
      this.renderDossier();
    });

    // Victory modal
    this.el.btnVictoryDossier.addEventListener('click', () => {
      this.audio.playClick();
      this.el.victoryModal.classList.add('hidden');
      this.openDossier();
    });
    this.el.btnVictoryReplay.addEventListener('click', () => {
      this.audio.playClick();
      this.el.victoryModal.classList.add('hidden');
      this.screen = 'playing';
      this.loadDimension(0, false);
    });

    // Glossary term delegated clicks (works in intro modal, unlock modal, dossier)
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const btn = target.closest('.glossary-term') as HTMLElement | null;
      if (btn) {
        e.stopPropagation();
        const termId = btn.dataset.term;
        if (termId && GLOSSARY[termId]) {
          this.audio.playClick();
          this.showGlossaryPopover(termId, btn);
        }
        return;
      }
      if (
        !this.el.glossaryPopover.classList.contains('hidden') &&
        !target.closest('#glossary-popover')
      ) {
        this.el.glossaryPopover.classList.add('hidden');
      }
    });

    this.el.glossaryPopClose.addEventListener('click', () => {
      this.el.glossaryPopover.classList.add('hidden');
    });

    // Pointer drag listeners on window
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);

    // Keyboard shortcuts (Escape closes popovers/modals, Arrows/WASD select card, Space/Enter places or weighs)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.el.glossaryPopover.classList.add('hidden');
        this.el.dimPickerModal.classList.add('hidden');
        this.el.dossierModal.classList.add('hidden');
        this.el.conceptModal.classList.add('hidden');
        return;
      }

      if (this.screen !== 'playing') return;

      const modalOpen =
        !this.el.conceptModal.classList.contains('hidden') ||
        !this.el.unlockModal.classList.contains('hidden') ||
        !this.el.dossierModal.classList.contains('hidden') ||
        !this.el.dimPickerModal.classList.contains('hidden');

      if (modalOpen) {
        if ((e.key === 'Enter' || e.key === ' ') && !this.el.conceptModal.classList.contains('hidden')) {
          e.preventDefault();
          this.el.conceptModal.classList.add('hidden');
        }
        return;
      }

      if (this.revealed) return;

      const unplaced = this.trayOrder.filter((id) => !this.slots.includes(id));

      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        if (unplaced.length > 0) {
          const curIdx = this.selectedCardId ? unplaced.indexOf(this.selectedCardId) : -1;
          this.selectedCardId = unplaced[(curIdx + 1) % unplaced.length];
          this.audio.playPickup();
          this.renderArena();
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        if (unplaced.length > 0) {
          const curIdx = this.selectedCardId ? unplaced.indexOf(this.selectedCardId) : 0;
          this.selectedCardId = unplaced[(curIdx - 1 + unplaced.length) % unplaced.length];
          this.audio.playPickup();
          this.renderArena();
        }
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!this.el.btnWeigh.disabled) {
          this.weighHypothesis();
        } else {
          const cardToPlace = this.selectedCardId ?? unplaced[0];
          const openSlot = this.slots.findIndex((s) => s === null);
          if (cardToPlace && openSlot !== -1) {
            this.placeCardInSlot(cardToPlace, openSlot);
          }
        }
      }
    });
  }

  public startGame(): void {
    this.screen = 'playing';
    this.el.titleScreen.classList.add('hidden');
    this.el.gameShell.classList.remove('hidden');

    // Find first unsolved dimension, or saved index
    const firstUnsolved = DIMENSIONS.findIndex((d) => !this.save.unlockedDimensions.includes(d.id));
    const startIdx = firstUnsolved >= 0 ? firstUnsolved : this.save.currentDimensionIndex;
    // On Dimension 1, the interactive tutorial banner guides the player immediately without blocking the arena
    this.loadDimension(startIdx, startIdx > 0);
  }

  private getCurrentDim(): DimensionConfig {
    return DIMENSIONS[this.currentDimIdx];
  }

  public loadDimension(index: number, triggerIntro: boolean): void {
    this.currentDimIdx = Math.max(0, Math.min(DIMENSIONS.length - 1, index));
    this.save.currentDimensionIndex = this.currentDimIdx;
    const dim = this.getCurrentDim();

    this.trayOrder = shuffleCards(dim.cards).map((c) => c.worldId);
    this.slots = new Array(dim.cards.length).fill(null);
    this.lockedSlots = new Array(dim.cards.length).fill(false);
    this.wrongSlots = new Array(dim.cards.length).fill(false);
    this.revealed = false;
    this.selectedCardId = null;

    this.el.fulcrumBeam.classList.remove('balanced', 'error-shake');
    this.el.fulcrumBeam.style.transform = 'rotate(0deg)';

    // Interactive Tutorial on Dimension 1 for first-time players
    if (!this.save.tutorialCompleted && this.currentDimIdx === 0) {
      this.tutorialStep = 1;
      this.updateTutorialBanner();
    } else {
      this.tutorialStep = 0;
      this.el.tutorialBanner.classList.add('hidden');
    }

    this.renderHud();
    this.renderArena();

    if (triggerIntro && !this.save.seenIntros.includes(dim.id)) {
      this.save.seenIntros.push(dim.id);
      this.persistSave();
      this.showConceptModal(dim);
    }
  }

  private updateTutorialBanner(): void {
    if (this.tutorialStep <= 0 || this.save.tutorialCompleted) {
      this.el.tutorialBanner.classList.add('hidden');
      return;
    }
    this.el.tutorialBanner.classList.remove('hidden');
    this.el.tutorialStepTag.textContent = `TUTORIAL ${this.tutorialStep}/3`;
    if (this.tutorialStep === 1) {
      this.el.tutorialText.innerHTML = renderGlossaryHTML(
        'Step 1: Drag a planet card (or tap it, then tap a slot) onto the Fulcrum! Tip: check for [[greenhouse_effect|Greenhouse Effect]] clues.'
      );
    } else if (this.tutorialStep === 2) {
      this.el.tutorialText.textContent =
        'Step 2: Great! Read each clue and place the remaining cards from Coldest (Slot 1) to Hottest (Slot 3).';
    } else if (this.tutorialStep === 3) {
      this.el.tutorialText.textContent =
        'Step 3: All slots filled! Press "Weigh & Verify" to test your physics hypothesis and unlock the causal mechanism.';
    }
  }

  private advanceTutorialProgress(): void {
    if (this.tutorialStep <= 0 || this.save.tutorialCompleted) return;
    const placed = this.slots.filter(Boolean).length;
    if (placed >= this.slots.length) {
      this.tutorialStep = 3;
    } else if (placed >= 1) {
      this.tutorialStep = 2;
    } else {
      this.tutorialStep = 1;
    }
    this.updateTutorialBanner();
  }

  private renderHud(): void {
    const dim = this.getCurrentDim();
    this.el.hudDimIndex.textContent = `${String(dim.index).padStart(2, '0')}/${DIMENSIONS.length}`;
    this.el.hudDimTitle.textContent = dim.title;
    this.el.hudScore.textContent = String(this.save.score);
    this.el.hudStreak.textContent = String(this.save.streak);
    this.el.hudStreakChip.classList.toggle('hot', this.save.streak >= 2);
    this.el.hudEnergyVal.textContent = `${Math.round(this.save.energy)}%`;
    this.el.hudEnergyFill.style.width = `${Math.max(0, Math.min(100, this.save.energy))}%`;
    this.el.hudEnergyFill.classList.toggle('low', this.save.energy <= 30);
    this.el.hudDossierCount.textContent = `${this.save.unlockedDimensions.length}/${DIMENSIONS.length}`;
    this.el.titleUnlockedCount.textContent = String(this.save.unlockedDimensions.length);
  }

  private renderArena(): void {
    const dim = this.getCurrentDim();
    this.el.dimCategoryTag.textContent = `DIMENSION ${dim.index} OF ${DIMENSIONS.length}`;
    this.el.dimToolTag.textContent = `TOOL: ${dim.curatorTool.toUpperCase()}`;
    this.el.dimQuestion.textContent = dim.question;
    this.el.specLowLabel.textContent = `◀ ${dim.lowLabel}`;
    this.el.specHighLabel.textContent = `${dim.highLabel} ▶`;

    const placedCount = this.slots.filter(Boolean).length;
    this.el.specStatusText.textContent = this.revealed
      ? 'Balanced! Exact physical records unlocked'
      : placedCount === this.slots.length
        ? 'Scale ready — press Weigh & Verify!'
        : `Placed ${placedCount} of ${this.slots.length} worlds`;

    // Render fulcrum slots
    this.el.slotsRow.style.setProperty('--slot-count', String(dim.cards.length));
    this.el.slotsRow.innerHTML = '';

    this.slots.forEach((worldId, slotIdx) => {
      const slotEl = document.createElement('div');
      slotEl.className = 'fulcrum-slot';
      slotEl.dataset.slotIndex = String(slotIdx);
      if (worldId) slotEl.classList.add('filled');
      if (this.lockedSlots[slotIdx]) slotEl.classList.add('locked-correct');
      if (this.wrongSlots[slotIdx]) slotEl.classList.add('wrong-slot');
      if (this.selectedCardId && !this.lockedSlots[slotIdx]) {
        slotEl.classList.add('target-ready');
      }

      const rankBadge = document.createElement('span');
      rankBadge.className = 'slot-rank-badge';
      rankBadge.textContent = `#${slotIdx + 1}`;
      slotEl.appendChild(rankBadge);

      if (worldId) {
        const cardData = dim.cards.find((c) => c.worldId === worldId)!;
        slotEl.appendChild(this.buildCardElement(cardData, slotIdx, this.lockedSlots[slotIdx]));
      } else {
        const empty = document.createElement('div');
        empty.className = 'slot-empty-hint';
        empty.textContent =
          slotIdx === 0
            ? dim.lowLabel
            : slotIdx === this.slots.length - 1
              ? dim.highLabel
              : `Rank #${slotIdx + 1}`;
        slotEl.appendChild(empty);
      }

      slotEl.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.glossary-term')) return;
        this.handleSlotClick(slotIdx);
      });

      this.el.slotsRow.appendChild(slotEl);
    });

    // Render unplaced tray
    this.el.cardTray.innerHTML = '';
    const unplaced = this.trayOrder.filter((id) => !this.slots.includes(id));
    if (unplaced.length === 0) {
      const doneMsg = document.createElement('div');
      doneMsg.className = 'tray-empty-msg';
      doneMsg.textContent = this.revealed
        ? '✦ All records verified on the Balance Scale Fulcrum!'
        : '✦ All cards placed! Press WEIGH & VERIFY to test your sorting.';
      this.el.cardTray.appendChild(doneMsg);
    } else {
      for (const id of unplaced) {
        const cardData = dim.cards.find((c) => c.worldId === id)!;
        this.el.cardTray.appendChild(this.buildCardElement(cardData, null, false));
      }
    }

    // Update buttons
    this.el.btnWeigh.disabled = this.revealed || placedCount < this.slots.length;
    this.el.btnHint.disabled = this.revealed || this.save.energy < 20;
    this.el.btnClear.disabled = this.revealed || placedCount === 0;

    this.updateBeamTilt();
  }

  private buildCardElement(
    cardData: DimensionCard,
    slotIndex: number | null,
    isLocked: boolean
  ): HTMLElement {
    const world = WORLDS[cardData.worldId];
    const cardEl = document.createElement('div');
    cardEl.className = 'planet-card';
    cardEl.dataset.worldId = cardData.worldId;
    if (this.selectedCardId === cardData.worldId) cardEl.classList.add('selected');
    if (isLocked || this.revealed) cardEl.classList.add('locked');

    const showVal = this.revealed || isLocked;
    const fillPct = showVal ? Math.round(cardData.gaugeRatio * 100) : 14;

    cardEl.innerHTML = `
      ${isLocked ? '<span class="card-lock-badge">✓ LOCKED</span>' : ''}
      <div class="card-top">
        <img class="card-sprite" src="${world.sprite}" alt="${world.name}" draggable="false" />
        <div class="card-identity">
          <div class="card-name">${world.name}</div>
          <div class="card-type">${world.category}</div>
        </div>
      </div>
      <div class="card-clue">${showVal ? cardData.funFact : cardData.clue}</div>
      <div class="card-gauge-wrap">
        <div class="card-gauge-head">
          <span>${showVal ? 'MEASURED' : 'TELEMETRY'}</span>
          <span class="card-gauge-val">${showVal ? cardData.displayValue : '???'}</span>
        </div>
        <div class="card-gauge-track">
          <div class="card-gauge-fill ${showVal ? 'revealed' : ''}" style="width: ${fillPct}%"></div>
        </div>
      </div>
    `;

    if (!isLocked && !this.revealed) {
      cardEl.addEventListener('pointerdown', (e) => this.onCardPointerDown(e, cardData.worldId, slotIndex));
    }

    return cardEl;
  }

  private updateBeamTilt(): void {
    if (this.revealed) {
      this.el.fulcrumBeam.style.transform = 'rotate(0deg)';
      this.el.fulcrumBeam.classList.add('balanced');
      return;
    }
    const n = this.slots.length;
    const mid = (n - 1) / 2;
    let torque = 0;
    this.slots.forEach((id, idx) => {
      if (id) {
        torque += idx - mid;
      }
    });
    const deg = Math.max(-4.5, Math.min(4.5, torque * 1.4));
    this.el.fulcrumBeam.style.transform = `rotate(${deg.toFixed(2)}deg)`;
  }

  // ===== Pointer Drag-and-Drop + Click-to-Select =====
  private onCardPointerDown(e: PointerEvent, worldId: WorldId, sourceSlot: number | null): void {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();

    this.draggingId = worldId;
    this.dragSourceSlot = sourceSlot;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = false;
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.draggingId) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
      this.dragMoved = true;
      this.selectedCardId = null;
      this.audio.playPickup();
      this.createDragGhost(this.draggingId, e.clientX, e.clientY);
      const sourceEl = document.querySelector(
        `.planet-card[data-world-id="${this.draggingId}"]`
      ) as HTMLElement | null;
      sourceEl?.classList.add('dragging-source');
    }

    if (this.dragMoved && this.dragGhostEl) {
      this.dragGhostEl.style.left = `${e.clientX}px`;
      this.dragGhostEl.style.top = `${e.clientY}px`;
      this.highlightHoveredSlot(e.clientX, e.clientY);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.draggingId) return;
    const draggedId = this.draggingId;
    const sourceSlot = this.dragSourceSlot;
    const wasDrag = this.dragMoved;

    this.draggingId = null;
    this.dragSourceSlot = null;
    this.dragMoved = false;

    if (this.dragGhostEl) {
      this.dragGhostEl.remove();
      this.dragGhostEl = null;
    }
    document.querySelectorAll('.fulcrum-slot.drag-over').forEach((s) => s.classList.remove('drag-over'));

    if (wasDrag) {
      const dropSlot = this.findSlotAtPoint(e.clientX, e.clientY);
      if (dropSlot !== null && !this.lockedSlots[dropSlot]) {
        this.placeCardInSlot(draggedId, dropSlot);
      } else if (sourceSlot !== null && this.isPointOverTray(e.clientX, e.clientY)) {
        this.slots[sourceSlot] = null;
        this.wrongSlots[sourceSlot] = false;
        this.audio.playTilt();
        this.advanceTutorialProgress();
        this.renderArena();
      } else {
        this.renderArena();
      }
    } else {
      // Treat as a clean click/tap to select or swap
      this.handleCardTap(draggedId, sourceSlot);
    }
  };

  private createDragGhost(worldId: WorldId, x: number, y: number): void {
    const dim = this.getCurrentDim();
    const cardData = dim.cards.find((c) => c.worldId === worldId);
    if (!cardData) return;
    const ghost = this.buildCardElement(cardData, null, false);
    ghost.classList.add('drag-ghost');
    ghost.style.left = `${x}px`;
    ghost.style.top = `${y}px`;
    document.body.appendChild(ghost);
    this.dragGhostEl = ghost;
  }

  private findSlotAtPoint(x: number, y: number): number | null {
    const slotEls = document.querySelectorAll<HTMLElement>('.fulcrum-slot');
    for (const el of slotEls) {
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        return Number(el.dataset.slotIndex);
      }
    }
    return null;
  }

  private isPointOverTray(x: number, y: number): boolean {
    const r = this.el.cardTray.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  private highlightHoveredSlot(x: number, y: number): void {
    const hovered = this.findSlotAtPoint(x, y);
    document.querySelectorAll<HTMLElement>('.fulcrum-slot').forEach((el) => {
      const idx = Number(el.dataset.slotIndex);
      el.classList.toggle('drag-over', hovered === idx && !this.lockedSlots[idx]);
    });
  }

  private handleCardTap(worldId: WorldId, sourceSlot: number | null): void {
    if (this.selectedCardId === worldId) {
      // Tapping an already-selected card in a slot returns it to tray; otherwise deselects
      if (sourceSlot !== null && !this.lockedSlots[sourceSlot]) {
        this.slots[sourceSlot] = null;
        this.wrongSlots[sourceSlot] = false;
        this.audio.playTilt();
      }
      this.selectedCardId = null;
      this.advanceTutorialProgress();
      this.renderArena();
      return;
    }

    if (this.selectedCardId && sourceSlot !== null && !this.lockedSlots[sourceSlot]) {
      // Swap selected card into this slot
      this.placeCardInSlot(this.selectedCardId, sourceSlot);
      return;
    }

    this.selectedCardId = worldId;
    this.audio.playPickup();
    this.renderArena();
  }

  private handleSlotClick(slotIdx: number): void {
    if (this.revealed || this.lockedSlots[slotIdx]) return;
    if (this.selectedCardId) {
      this.placeCardInSlot(this.selectedCardId, slotIdx);
    }
  }

  private placeCardInSlot(worldId: WorldId, targetSlot: number): void {
    if (this.lockedSlots[targetSlot]) return;

    const prevSlot = this.slots.indexOf(worldId);
    const displaced = this.slots[targetSlot];

    if (prevSlot !== -1) {
      this.slots[prevSlot] = displaced ?? null;
      this.wrongSlots[prevSlot] = false;
    }
    this.slots[targetSlot] = worldId;
    this.wrongSlots[targetSlot] = false;
    this.selectedCardId = null;

    this.audio.playPlace(targetSlot);
    navigator.vibrate?.(12);
    this.advanceTutorialProgress();
    this.renderArena();
  }

  private clearUnlockedSlots(): void {
    for (let i = 0; i < this.slots.length; i++) {
      if (!this.lockedSlots[i]) {
        this.slots[i] = null;
        this.wrongSlots[i] = false;
      }
    }
    this.selectedCardId = null;
    this.advanceTutorialProgress();
    this.renderArena();
  }

  // ===== Scan Hint Tool =====
  private useScanHint(): void {
    if (this.revealed) return;
    if (this.save.energy < 20) {
      this.showToast('Not enough Curator Energy (need 20⚡)', 'error');
      return;
    }
    const dim = this.getCurrentDim();
    const sortedIds = [...dim.cards]
      .sort((a, b) => a.exactValue - b.exactValue)
      .map((c) => c.worldId);

    // Find first unlocked slot that isn't already right
    let targetIdx = sortedIds.findIndex(
      (id, idx) => !this.lockedSlots[idx] && this.slots[idx] !== id
    );
    if (targetIdx === -1) {
      targetIdx = this.lockedSlots.findIndex((locked) => !locked);
    }
    if (targetIdx === -1) return;

    const correctId = sortedIds[targetIdx];
    // Move whatever was in targetIdx out, and move correctId from wherever it was
    const prevIdx = this.slots.indexOf(correctId);
    const displaced = this.slots[targetIdx];
    if (prevIdx !== -1 && prevIdx !== targetIdx) {
      this.slots[prevIdx] = displaced ?? null;
    }
    this.slots[targetIdx] = correctId;
    this.lockedSlots[targetIdx] = true;
    this.wrongSlots[targetIdx] = false;
    this.save.energy = Math.max(0, this.save.energy - 20);
    this.selectedCardId = null;

    this.audio.playHint();
    this.showToast(
      `${dim.curatorTool} locked ${WORLDS[correctId].name} at Rank #${targetIdx + 1}!`,
      'success'
    );
    this.advanceTutorialProgress();
    this.renderHud();
    this.renderArena();
    this.persistSave();
  }

  // ===== Weigh & Verify =====
  private weighHypothesis(): void {
    if (this.revealed || this.slots.some((s) => s === null)) return;
    const dim = this.getCurrentDim();
    const expectedIds = [...dim.cards]
      .sort((a, b) => a.exactValue - b.exactValue)
      .map((c) => c.worldId);

    let allCorrect = true;
    let rightCount = 0;
    this.slots.forEach((id, idx) => {
      if (id === expectedIds[idx]) {
        this.lockedSlots[idx] = true;
        this.wrongSlots[idx] = false;
        rightCount++;
      } else {
        this.wrongSlots[idx] = true;
        allCorrect = false;
      }
    });

    if (allCorrect) {
      this.onDimensionSolved(dim);
    } else {
      // Gentle energy drain, keep correct cards locked to encourage learning!
      this.save.streak = 0;
      this.save.energy = Math.max(15, this.save.energy - 12);
      this.audio.playWrong();
      navigator.vibrate?.([20, 40, 20]);

      this.el.fulcrumBeam.classList.remove('error-shake');
      void this.el.fulcrumBeam.offsetWidth;
      this.el.fulcrumBeam.classList.add('error-shake');

      this.showToast(
        rightCount > 0
          ? `${rightCount} world${rightCount > 1 ? 's' : ''} locked in! Swap the red-bordered cards and weigh again.`
          : 'Not balanced yet — check the clues and swap the highlighted cards!',
        'error'
      );
      this.renderHud();
      this.renderArena();
      this.persistSave();
    }
  }

  private onDimensionSolved(dim: DimensionConfig): void {
    this.revealed = true;
    const isFirstUnlock = !this.save.unlockedDimensions.includes(dim.id);
    if (isFirstUnlock) {
      this.save.unlockedDimensions.push(dim.id);
    }

    this.save.streak += 1;
    this.save.bestStreak = Math.max(this.save.bestStreak, this.save.streak);

    const energyGain = isFirstUnlock ? 30 : 15;
    this.save.energy = Math.min(100, this.save.energy + energyGain);

    const points = (isFirstUnlock ? 250 : 100) + this.save.streak * 25;
    this.save.score += points;

    if (!this.save.tutorialCompleted && this.currentDimIdx === 0) {
      this.save.tutorialCompleted = true;
      this.tutorialStep = 0;
      this.el.tutorialBanner.classList.add('hidden');
    }

    this.audio.playCorrect();
    this.backdrop.burst(undefined, undefined, '#10B981', 36);
    navigator.vibrate?.(25);

    this.renderHud();
    this.renderArena();
    this.persistSave();

    // Open Causal Mechanism Unlock modal after a brief visual celebration beat
    setTimeout(() => {
      this.audio.playUnlock();
      this.showUnlockModal(dim, energyGain);
    }, 620);
  }

  private showUnlockModal(dim: DimensionConfig, energyGain: number): void {
    this.el.unlockTitle.textContent = dim.mechanism.title;
    this.el.unlockSubtitle.textContent = dim.mechanism.subtitle;
    this.el.unlockEnergyBadge.textContent = `+${energyGain}⚡ ENERGY`;
    this.el.unlockDiagramBox.innerHTML = renderMechanismDiagram(dim.mechanism.diagramType);
    this.el.unlockNotes.innerHTML = renderGlossaryHTML(dim.mechanism.scientistNotes);
    this.el.unlockRealworld.innerHTML = renderGlossaryHTML(dim.mechanism.realWorldConnection);

    const sorted = [...dim.cards].sort((a, b) => a.exactValue - b.exactValue);
    this.el.unlockRecordsStrip.innerHTML = sorted
      .map((c, idx) => {
        const w = WORLDS[c.worldId];
        return `<div class="record-mini-card">
          <img src="${w.sprite}" alt="${w.name}" />
          <div>
            <div class="record-mini-name">#${idx + 1} ${w.name}</div>
            <div class="record-mini-val">${c.displayValue}</div>
          </div>
        </div>`;
      })
      .join('');

    const allUnlocked = this.save.unlockedDimensions.length >= DIMENSIONS.length;
    this.el.btnUnlockNext.textContent = allUnlocked
      ? 'CLAIM CURATOR RANK ★'
      : 'NEXT DIMENSION ▶';

    this.el.unlockModal.classList.remove('hidden');
  }

  private advanceToNextDimension(): void {
    if (this.save.unlockedDimensions.length >= DIMENSIONS.length) {
      this.showVictoryModal();
      return;
    }
    // Jump to next unsolved dimension
    for (let offset = 1; offset <= DIMENSIONS.length; offset++) {
      const idx = (this.currentDimIdx + offset) % DIMENSIONS.length;
      if (!this.save.unlockedDimensions.includes(DIMENSIONS[idx].id)) {
        this.loadDimension(idx, true);
        return;
      }
    }
    this.loadDimension((this.currentDimIdx + 1) % DIMENSIONS.length, true);
  }

  private showVictoryModal(): void {
    this.screen = 'gameover';
    this.el.victoryScore.textContent = String(this.save.score);
    this.el.victoryStreak.textContent = String(this.save.bestStreak);
    this.el.victoryModal.classList.remove('hidden');
    this.backdrop.burst(undefined, undefined, '#F59E0B', 48);
  }

  // ===== Pop-Up Explanation Dialogue =====
  private showConceptModal(dim: DimensionConfig): void {
    this.el.conceptKicker.textContent = dim.introPopup.kicker;
    this.el.conceptTitle.textContent = dim.introPopup.title;
    this.el.conceptBody.innerHTML = renderGlossaryHTML(dim.introPopup.body);
    this.el.conceptTip.textContent = `Curator Tip: ${dim.introPopup.tip}`;
    this.el.conceptModal.classList.remove('hidden');
  }

  // ===== Dimension Picker =====
  private openDimPicker(): void {
    this.el.dimPickerGrid.innerHTML = '';
    DIMENSIONS.forEach((dim, idx) => {
      const solved = this.save.unlockedDimensions.includes(dim.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dim-pick-btn';
      if (idx === this.currentDimIdx) btn.classList.add('active');
      if (solved) btn.classList.add('solved');
      btn.innerHTML = `
        <div>
          <div class="dim-pick-num">DIMENSION ${String(dim.index).padStart(2, '0')}</div>
          <div class="dim-pick-name">${dim.title}</div>
        </div>
        <span class="dim-pick-status">${solved ? '✓ UNLOCKED' : 'OPEN'}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.playClick();
        this.el.dimPickerModal.classList.add('hidden');
        this.loadDimension(idx, true);
      });
      this.el.dimPickerGrid.appendChild(btn);
    });
    this.el.dimPickerModal.classList.remove('hidden');
  }

  // ===== Atlas Dossier =====
  public openDossier(): void {
    this.renderDossier();
    this.el.dossierModal.classList.remove('hidden');
  }

  private renderDossier(): void {
    this.el.dossierTabCount.textContent = String(this.save.unlockedDimensions.length);
    this.el.tabRecords.classList.toggle('active', this.dossierTab === 'records');
    this.el.tabGlossary.classList.toggle('active', this.dossierTab === 'glossary');

    if (this.dossierTab === 'glossary') {
      this.el.dossierBody.innerHTML = GLOSSARY_LIST.map(
        (g) => `<div class="dossier-entry">
          <div class="dossier-entry-title accent-cyan">${g.term}</div>
          <div class="dossier-entry-text">${g.definition}</div>
          <div class="glossary-pop-analogy">Analogy: ${g.analogy}</div>
        </div>`
      ).join('');
      return;
    }

    this.el.dossierBody.innerHTML = DIMENSIONS.map((dim) => {
      const unlocked = this.save.unlockedDimensions.includes(dim.id);
      if (!unlocked) {
        return `<div class="dossier-entry locked">
          <div class="dossier-entry-head">
            <span class="dossier-entry-num">DIMENSION ${String(dim.index).padStart(2, '0')}</span>
            <span class="dossier-entry-num">LOCKED</span>
          </div>
          <div class="dossier-entry-title">${dim.title}</div>
          <div class="dossier-entry-text">Sort this dimension on the Balance Scale Fulcrum to unlock its causal mechanism and scientist notes.</div>
        </div>`;
      }
      const sorted = [...dim.cards].sort((a, b) => a.exactValue - b.exactValue);
      const top = sorted[sorted.length - 1];
      const low = sorted[0];
      return `<div class="dossier-entry">
        <div class="dossier-entry-head">
          <span class="dossier-entry-num">DIMENSION ${String(dim.index).padStart(2, '0')}</span>
          <span class="dossier-entry-num accent-emerald">✓ VERIFIED</span>
        </div>
        <div class="dossier-entry-title">${dim.title}</div>
        <div class="dossier-entry-mech">${dim.mechanism.title}</div>
        ${renderMechanismDiagram(dim.mechanism.diagramType)}
        <div class="dossier-entry-text"><strong>Extremes:</strong> ${WORLDS[low.worldId].name} (${low.displayValue}) → ${WORLDS[top.worldId].name} (${top.displayValue})</div>
        <div class="dossier-entry-text">${renderGlossaryHTML(dim.mechanism.scientistNotes)}</div>
        <div class="glossary-pop-analogy"><strong>Real World:</strong> ${dim.mechanism.realWorldConnection}</div>
      </div>`;
    }).join('');
  }

  // ===== Glossary Popover =====
  private showGlossaryPopover(termId: string, anchor: HTMLElement): void {
    const entry = GLOSSARY[termId];
    if (!entry) return;
    this.el.glossaryPopTerm.textContent = entry.term;
    this.el.glossaryPopDef.textContent = entry.definition;
    this.el.glossaryPopAnalogy.textContent = `Real-Life Analogy: ${entry.analogy}`;

    const pop = this.el.glossaryPopover;
    pop.classList.remove('hidden');

    const rect = anchor.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const left = Math.max(
      12,
      Math.min(window.innerWidth - popRect.width - 12, rect.left + rect.width / 2 - popRect.width / 2)
    );
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow > popRect.height + 16
        ? rect.bottom + 8
        : Math.max(12, rect.top - popRect.height - 8);

    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  private showToast(msg: string, variant: 'info' | 'success' | 'error' = 'info'): void {
    window.clearTimeout(this.toastTimer);
    this.el.toast.textContent = msg;
    this.el.toast.className = `toast ${variant}`;
    this.toastTimer = window.setTimeout(() => {
      this.el.toast.classList.add('hidden');
    }, 3000);
  }

  private updateMuteButton(): void {
    this.el.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  public autoSolveCurrent(): void {
    if (this.screen !== 'playing') this.startGame();
    this.el.conceptModal.classList.add('hidden');
    const dim = this.getCurrentDim();
    const sorted = [...dim.cards].sort((a, b) => a.exactValue - b.exactValue);
    this.slots = sorted.map((c) => c.worldId);
    this.renderArena();
    this.weighHypothesis();
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        const dim = self.getCurrentDim();
        return {
          screen: self.screen,
          score: self.save.score,
          lives: Math.max(1, Math.ceil(self.save.energy / 20)),
          player: {
            dimensionIndex: self.currentDimIdx,
            dimensionId: dim.id,
            unlockedCount: self.save.unlockedDimensions.length,
            streak: self.save.streak,
            energy: self.save.energy,
            tutorialStep: self.tutorialStep,
            placedCount: self.slots.filter(Boolean).length,
            requiredCount: self.slots.length,
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.backdrop.step(dt);
        }
        self.backdrop.render();
      },
      pause() {
        self.paused = true;
        self.backdrop.setPaused(true);
      },
      resume() {
        self.paused = false;
        self.backdrop.setPaused(false);
      },
      startGame() {
        self.startGame();
      },
      openDossier() {
        self.openDossier();
      },
      selectDimension(index: number) {
        self.loadDimension(index, false);
      },
      autoSolveCurrent() {
        self.autoSolveCurrent();
      },
    };
    window.game = handle;
  }

  public dispose(): void {
    this.unsubscribeAutoSave?.();
    this.backdrop.dispose();
    this.audio.dispose();
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }
}
