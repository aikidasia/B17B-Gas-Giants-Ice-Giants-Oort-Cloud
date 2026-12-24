import {
  ConceptCard,
  MissionResult,
  TrajectoryPreview,
  WorldData,
  WorldProgress,
} from './types';
import {
  formatGravity,
  formatSpeed,
  GLOSSARY_TERMS,
  WORLDS,
} from './worlds';

export interface UICallbacks {
  onStart: () => void;
  onSelectWorld: (worldId: string) => void;
  onCompareWorld: (worldId: string | null) => void;
  onVelocityChange: (velocityKmS: number) => void;
  onAngleChange: (angleDeg: number) => void;
  onLaunch: () => void;
  onNextWorld: () => void;
  onToggleMute: () => void;
  onSkipTutorial: () => void;
  onReplayTutorial: () => void;
  onDismissConcept: () => void;
  onUiClick: () => void;
}

export class LabUI {
  private titleOverlay = document.getElementById('title-overlay')!;
  private hudRoot = document.getElementById('hud-root')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleHint = document.getElementById('title-controls-hint')!;

  private worldNameEl = document.getElementById('hud-world-name')!;
  private worldCatEl = document.getElementById('hud-world-category')!;
  private worldAnalogyEl = document.getElementById('hud-world-analogy')!;

  private statGravityEl = document.getElementById('stat-gravity')!;
  private statEscapeEl = document.getElementById('stat-escape')!;
  private statDensityEl = document.getElementById('stat-density')!;
  private statScoreEl = document.getElementById('stat-score')!;
  private statMasteredEl = document.getElementById('stat-mastered')!;

  private btnCompare = document.getElementById('btn-compare') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private compareBar = document.getElementById('compare-bar')!;
  private comparePresetsEl = document.getElementById('compare-presets')!;
  private btnCompareClear = document.getElementById('btn-compare-clear') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepPill = document.getElementById('tutorial-step-pill')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private btnTutorialSkip = document.getElementById('btn-tutorial-skip') as HTMLButtonElement;

  private resultBanner = document.getElementById('result-banner')!;
  private resultRankEl = document.getElementById('result-rank')!;
  private resultHeadlineEl = document.getElementById('result-headline')!;
  private resultPointsEl = document.getElementById('result-points')!;
  private resultSummaryEl = document.getElementById('result-summary')!;
  private btnResultNext = document.getElementById('btn-result-next') as HTMLButtonElement;

  private worldListEl = document.getElementById('world-selector-list')!;
  private sliderVelocity = document.getElementById('slider-velocity') as HTMLInputElement;
  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private valVelocityEl = document.getElementById('val-velocity')!;
  private valAngleEl = document.getElementById('val-angle')!;
  private thresholdStatusEl = document.getElementById('threshold-status')!;
  private valEfficiencyEl = document.getElementById('val-efficiency')!;
  private btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptSummary = document.getElementById('concept-summary')!;
  private conceptTakeaway = document.getElementById('concept-takeaway')!;
  private conceptRealworld = document.getElementById('concept-realworld')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;
  private btnGlossaryDone = document.getElementById('btn-glossary-done') as HTMLButtonElement;
  private btnReplayTutorial = document.getElementById('btn-replay-tutorial') as HTMLButtonElement;

  private worldButtons = new Map<string, HTMLButtonElement>();
  private compareButtons = new Map<string, HTMLButtonElement>();
  private compareOpen = false;
  private callbacks: UICallbacks;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.initDeviceCopy();
    this.buildWorldSelector();
    this.buildComparePresets();
    this.buildGlossary();
    this.bindEvents();
  }

  private initDeviceCopy(): void {
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) {
      this.titleHint.textContent =
        'Drag on the funnel or slide controls to aim · Tap LAUNCH PROBE';
    }
  }

  private buildWorldSelector(): void {
    this.worldListEl.innerHTML = '';
    for (const w of WORLDS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-btn';
      btn.dataset.worldId = w.id;
      btn.innerHTML = `
        <div class="world-btn-top">
          <span class="world-btn-name">${w.name}</span>
          <span class="world-btn-check" aria-hidden="true"></span>
        </div>
        <span class="world-btn-vesc">${formatSpeed(w.escapeVelocityKmS)}</span>
      `;
      btn.addEventListener('click', () => {
        this.callbacks.onSelectWorld(w.id);
      });
      this.worldListEl.appendChild(btn);
      this.worldButtons.set(w.id, btn);
    }
  }

  private buildComparePresets(): void {
    this.comparePresetsEl.innerHTML = '';
    // Highlight the most instructive comparison worlds (plus full freedom via quick pills)
    const featuredIds = ['comet67p', 'moon', 'mercury', 'mars', 'earth', 'uranus', 'saturn', 'jupiter'];
    for (const id of featuredIds) {
      const w = WORLDS.find((item) => item.id === id);
      if (!w) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-mini';
      btn.textContent = w.name;
      btn.addEventListener('click', () => {
        this.callbacks.onUiClick();
        this.callbacks.onCompareWorld(w.id);
      });
      this.comparePresetsEl.appendChild(btn);
      this.compareButtons.set(w.id, btn);
    }
  }

  private buildGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of GLOSSARY_TERMS) {
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.innerHTML = `
        <div class="glossary-term-row">
          <span class="glossary-term">${entry.term}</span>
          ${entry.unit ? `<span class="glossary-unit">${entry.unit}</span>` : ''}
        </div>
        <div class="glossary-def">${entry.definition}</div>
        <div class="glossary-ex">Example: ${entry.example}</div>
      `;
      this.glossaryList.appendChild(item);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.callbacks.onStart();
    });

    this.sliderVelocity.addEventListener('input', () => {
      this.callbacks.onVelocityChange(parseFloat(this.sliderVelocity.value));
    });

    this.sliderAngle.addEventListener('input', () => {
      this.callbacks.onAngleChange(parseFloat(this.sliderAngle.value));
    });

    this.btnLaunch.addEventListener('click', () => {
      this.callbacks.onLaunch();
    });

    this.btnResultNext.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onNextWorld();
    });

    this.btnCompare.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.compareOpen = !this.compareOpen;
      this.compareBar.classList.toggle('hidden', !this.compareOpen);
      this.btnCompare.classList.toggle('active', this.compareOpen);
      if (!this.compareOpen) {
        this.callbacks.onCompareWorld(null);
      }
    });

    this.btnCompareClear.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.compareOpen = false;
      this.compareBar.classList.add('hidden');
      this.btnCompare.classList.remove('active');
      this.callbacks.onCompareWorld(null);
    });

    this.btnGlossary.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.glossaryModal.classList.remove('hidden');
    });

    const closeGlossary = () => {
      this.callbacks.onUiClick();
      this.glossaryModal.classList.add('hidden');
    };
    this.btnGlossaryClose.addEventListener('click', closeGlossary);
    this.btnGlossaryDone.addEventListener('click', closeGlossary);

    this.btnReplayTutorial.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.glossaryModal.classList.add('hidden');
      this.callbacks.onReplayTutorial();
    });

    this.btnMute.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });

    this.btnTutorialSkip.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onSkipTutorial();
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.hideConceptCard();
      this.callbacks.onDismissConcept();
    });
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
  }

  public updateWorld(
    world: WorldData,
    velocityKmS: number,
    angleDeg: number,
    progressMap: Record<string, WorldProgress>,
  ): void {
    this.worldNameEl.textContent = world.name;
    this.worldCatEl.textContent = world.category;
    this.worldAnalogyEl.textContent = world.analogy;

    this.statGravityEl.textContent = formatGravity(world.surfaceGravityG);
    this.statEscapeEl.textContent = formatSpeed(world.escapeVelocityKmS);
    this.statDensityEl.textContent = `${world.densityGCm3.toFixed(2)} g/cm³`;

    // Configure slider scale to match this world's escape velocity smoothly
    const minV = world.maxSliderKmS * 0.04;
    const step = world.maxSliderKmS / 250;
    this.sliderVelocity.min = String(minV);
    this.sliderVelocity.max = String(world.maxSliderKmS);
    this.sliderVelocity.step = String(step);
    this.sliderVelocity.value = String(velocityKmS);
    this.sliderAngle.value = String(Math.round(angleDeg));

    this.updateWorldSelectorStates(world.id, progressMap);
  }

  public updateWorldSelectorStates(
    activeWorldId: string,
    progressMap: Record<string, WorldProgress>,
  ): void {
    let mastered = 0;
    for (const w of WORLDS) {
      const btn = this.worldButtons.get(w.id);
      if (!btn) continue;
      const prog = progressMap[w.id];
      const isMastered = Boolean(prog?.escaped);
      if (isMastered) mastered++;
      btn.classList.toggle('active', w.id === activeWorldId);
      btn.classList.toggle('mastered', isMastered);
      const checkEl = btn.querySelector('.world-btn-check');
      if (checkEl) {
        checkEl.textContent = isMastered ? '★' : '';
      }
    }
    this.statMasteredEl.textContent = `${mastered} / ${WORLDS.length}`;
  }

  public updateCompareState(compareWorldId: string | null): void {
    for (const [id, btn] of this.compareButtons.entries()) {
      btn.classList.toggle('active', id === compareWorldId);
    }
    this.btnCompare.classList.toggle('active', this.compareOpen || compareWorldId !== null);
  }

  public updateTelemetry(
    velocityKmS: number,
    angleDeg: number,
    preview: TrajectoryPreview,
    canLaunch: boolean,
  ): void {
    this.sliderVelocity.value = String(velocityKmS);
    this.sliderAngle.value = String(Math.round(angleDeg));
    this.valVelocityEl.textContent = formatSpeed(velocityKmS);
    this.valAngleEl.textContent = `${Math.round(angleDeg)}°`;

    this.sliderVelocity.classList.toggle('escape-ready', preview.willEscape);
    this.thresholdStatusEl.classList.toggle('ready', preview.willEscape);
    this.thresholdStatusEl.textContent = preview.willEscape
      ? `● ${preview.efficiencyLabel}`
      : `○ ${Math.round(preview.ratio * 100)}% OF ESCAPE`;

    this.valEfficiencyEl.textContent = preview.willEscape
      ? `Fuel Eff: ${Math.round(preview.efficiency * 100)}%`
      : 'Fuel Eff: —';

    this.btnLaunch.disabled = !canLaunch;
    this.btnLaunch.textContent = canLaunch ? 'LAUNCH PROBE' : 'IN FLIGHT...';
  }

  public updateScore(score: number): void {
    this.statScoreEl.textContent = score.toLocaleString();
  }

  public updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public updateTutorial(step: number): void {
    if (step <= 0 || step > 3) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    this.tutorialBanner.classList.remove('hidden');
    this.tutorialStepPill.textContent = `STEP ${step} / 3`;
    if (step === 1) {
      this.tutorialText.textContent =
        'Adjust Launch Velocity (slider or drag on the funnel) until the trajectory arc shifts to GLOWING GREEN.';
    } else if (step === 2) {
      this.tutorialText.textContent =
        'Green arc locked! Press LAUNCH PROBE (or SPACE) to blast out of the gravity well and earn a Fuel Efficiency bonus.';
    } else {
      this.tutorialText.textContent =
        'Great launch! Now pick another world below (try Mercury, Saturn, or Jupiter) or click COMPARE to overlay two funnels.';
    }
  }

  public showResult(result: MissionResult): void {
    this.resultBanner.classList.remove('hidden');
    this.resultBanner.classList.toggle('fail', !result.escaped);
    this.resultRankEl.textContent = result.escaped ? result.rank : 'FALL';
    this.resultHeadlineEl.textContent = result.escaped
      ? 'ESCAPE VELOCITY ACHIEVED!'
      : 'CAPTURED BY GRAVITY WELL';
    this.resultPointsEl.textContent = result.escaped
      ? `+${result.basePoints} Escape · +${result.efficiencyBonus} Fuel Efficiency Bonus (${result.totalPoints} pts)`
      : 'Probe slid back to the funnel center — add more velocity!';
    this.resultSummaryEl.textContent = result.summary;
    this.btnResultNext.classList.toggle('hidden', !result.escaped);
  }

  public hideResult(): void {
    this.resultBanner.classList.add('hidden');
  }

  public showConceptCard(card: ConceptCard): void {
    this.conceptBadge.textContent = card.badge;
    this.conceptTitle.textContent = card.title;
    this.conceptSummary.textContent = card.plainSummary;
    this.conceptTakeaway.textContent = card.keyTakeaway;
    this.conceptRealworld.textContent = card.realWorldNote;
    this.conceptModal.classList.remove('hidden');
  }

  public hideConceptCard(): void {
    this.conceptModal.classList.add('hidden');
  }

  public isAnyModalOpen(): boolean {
    return (
      !this.conceptModal.classList.contains('hidden') ||
      !this.glossaryModal.classList.contains('hidden')
    );
  }

  public closeAllModals(): void {
    this.conceptModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
  }
}
