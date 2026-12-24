import { CONCEPT_CARDS, GLOSSARY_ITEMS, TUTORIAL_STEPS } from './education';
import type { ConceptId, SimulationState } from './types';

export interface UICallbacks {
  onStartExpedition: () => void;
  onReset: () => void;
  onToggleMute: () => boolean;
  onLongitudeChange: (deg: number) => void;
  onMassChange: (mass: number) => void;
  onLockPrediction: () => void;
  onPanTelescope: (dlon: number, dlat: number) => void;
  onCapturePlanet: () => void;
  onEnterPhase3: () => void;
  onProbeScan: () => void;
  onPlayAgain: () => void;
  onTutorialDone: () => void;
  onConceptDismissed: () => void;
  onUiClick: () => void;
}

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing UI element #${id}`);
  return node as T;
}

export class UIController {
  private readonly cb: UICallbacks;
  private tutorialIndex = 0;
  private toastTimer: number | null = null;

  // Cached DOM refs
  private readonly titleOverlay = el<HTMLDivElement>('title-overlay');
  private readonly hudTop = el<HTMLDivElement>('hud-top');
  private readonly hudBottom = el<HTMLDivElement>('hud-bottom');
  private readonly phaseKicker = el<HTMLDivElement>('hud-phase-kicker');
  private readonly phaseTitle = el<HTMLDivElement>('hud-phase-title');
  private readonly phaseObjective = el<HTMLDivElement>('hud-phase-objective');
  private readonly hudScore = el<HTMLElement>('hud-score');
  private readonly btnMute = el<HTMLButtonElement>('btn-mute');
  private readonly toastBanner = el<HTMLDivElement>('toast-banner');

  // Docks
  private readonly dockPhase1 = el<HTMLDivElement>('dock-phase1');
  private readonly dockPhase2 = el<HTMLDivElement>('dock-phase2');
  private readonly dockPhase3 = el<HTMLDivElement>('dock-phase3');

  // Phase 1 controls
  private readonly sliderLon = el<HTMLInputElement>('slider-longitude');
  private readonly valLon = el<HTMLSpanElement>('val-longitude');
  private readonly sliderMass = el<HTMLInputElement>('slider-mass');
  private readonly valMass = el<HTMLSpanElement>('val-mass');
  private readonly valFit = el<HTMLSpanElement>('val-fit');
  private readonly fitBarFill = el<HTMLDivElement>('fit-bar-fill');
  private readonly chkWiggles = el<HTMLSpanElement>('chk-wiggles');
  private readonly chkAlign = el<HTMLSpanElement>('chk-align');
  private readonly chkLock = el<HTMLSpanElement>('chk-lock');
  private readonly btnLock = el<HTMLButtonElement>('btn-lock-prediction');

  // Phase 2 controls
  private readonly telPredicted = el<HTMLSpanElement>('tel-predicted');
  private readonly telAim = el<HTMLSpanElement>('tel-aim');
  private readonly telSignal = el<HTMLSpanElement>('tel-signal');

  // Phase 3 controls
  private readonly atmoBand = el<HTMLSpanElement>('atmo-band');
  private readonly atmoSpeed = el<HTMLSpanElement>('atmo-speed');
  private readonly atmoBandsCount = el<HTMLSpanElement>('atmo-bands-count');
  private readonly atmoSpotsCount = el<HTMLSpanElement>('atmo-spots-count');

  // Modals
  private readonly tutorialModal = el<HTMLDivElement>('tutorial-modal');
  private readonly tutBadge = el<HTMLDivElement>('tut-badge');
  private readonly tutTitle = el<HTMLHeadingElement>('tut-title');
  private readonly tutBody = el<HTMLParagraphElement>('tut-body');
  private readonly tutVocab = el<HTMLDivElement>('tut-vocab');
  private readonly tutDots = el<HTMLDivElement>('tut-dots');
  private readonly btnTutNext = el<HTMLButtonElement>('btn-tut-next');

  private readonly conceptModal = el<HTMLDivElement>('concept-modal');
  private readonly conceptBadge = el<HTMLDivElement>('concept-badge');
  private readonly conceptTitle = el<HTMLHeadingElement>('concept-title');
  private readonly conceptBody = el<HTMLParagraphElement>('concept-body');
  private readonly conceptVocab = el<HTMLDivElement>('concept-vocab');

  private readonly discoveryModal = el<HTMLDivElement>('discovery-modal');
  private readonly discPredLon = el<HTMLDivElement>('disc-pred-lon');
  private readonly discTrueLon = el<HTMLDivElement>('disc-true-lon');
  private readonly discError = el<HTMLDivElement>('disc-error');
  private readonly discMass = el<HTMLDivElement>('disc-mass');

  private readonly victoryModal = el<HTMLDivElement>('victory-modal');
  private readonly vicScore = el<HTMLDivElement>('vic-score');
  private readonly vicBest = el<HTMLDivElement>('vic-best');
  private readonly vicBands = el<HTMLDivElement>('vic-bands');
  private readonly vicSpots = el<HTMLDivElement>('vic-spots');

  private readonly glossaryModal = el<HTMLDivElement>('glossary-modal');
  private readonly glossaryList = el<HTMLDivElement>('glossary-list');

  constructor(cb: UICallbacks) {
    this.cb = cb;
    this.buildGlossary();
    this.bindEvents();
  }

  private buildGlossary(): void {
    this.glossaryList.innerHTML = GLOSSARY_ITEMS.map(
      (item) => `
        <div class="glossary-item">
          <h3>${item.term}</h3>
          <p>${item.definition}</p>
        </div>
      `,
    ).join('');
  }

  private bindEvents(): void {
    el<HTMLButtonElement>('btn-start-game').addEventListener('click', () => {
      this.cb.onStartExpedition();
    });

    el<HTMLButtonElement>('btn-reset').addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onReset();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMuteIcon(muted);
    });

    el<HTMLButtonElement>('btn-glossary').addEventListener('click', () => {
      this.cb.onUiClick();
      this.setHudVisible(false);
      this.glossaryModal.classList.remove('hidden');
    });

    el<HTMLButtonElement>('btn-glossary-close').addEventListener('click', () => {
      this.cb.onUiClick();
      this.glossaryModal.classList.add('hidden');
      this.setHudVisible(true);
    });

    // Phase 1 inputs
    this.sliderLon.addEventListener('input', () => {
      this.cb.onLongitudeChange(Number(this.sliderLon.value));
    });
    el<HTMLButtonElement>('btn-lon-minus').addEventListener('click', () => {
      const next = (Number(this.sliderLon.value) - 3 + 360) % 360;
      this.cb.onLongitudeChange(next);
    });
    el<HTMLButtonElement>('btn-lon-plus').addEventListener('click', () => {
      const next = (Number(this.sliderLon.value) + 3) % 360;
      this.cb.onLongitudeChange(next);
    });

    this.sliderMass.addEventListener('input', () => {
      this.cb.onMassChange(Number(this.sliderMass.value));
    });
    el<HTMLButtonElement>('btn-mass-minus').addEventListener('click', () => {
      this.cb.onMassChange(Math.max(5, Number(this.sliderMass.value) - 1));
    });
    el<HTMLButtonElement>('btn-mass-plus').addEventListener('click', () => {
      this.cb.onMassChange(Math.min(30, Number(this.sliderMass.value) + 1));
    });

    this.btnLock.addEventListener('click', () => {
      this.cb.onLockPrediction();
    });

    // Phase 2 controls
    el<HTMLButtonElement>('btn-pan-left').addEventListener('click', () => this.cb.onPanTelescope(-2.5, 0));
    el<HTMLButtonElement>('btn-pan-right').addEventListener('click', () => this.cb.onPanTelescope(2.5, 0));
    el<HTMLButtonElement>('btn-pan-up').addEventListener('click', () => this.cb.onPanTelescope(0, -0.14));
    el<HTMLButtonElement>('btn-pan-down').addEventListener('click', () => this.cb.onPanTelescope(0, 0.14));
    el<HTMLButtonElement>('btn-capture-planet').addEventListener('click', () => this.cb.onCapturePlanet());

    // Discovery modal -> Phase 3
    el<HTMLButtonElement>('btn-enter-phase3').addEventListener('click', () => {
      this.discoveryModal.classList.add('hidden');
      this.cb.onEnterPhase3();
    });

    // Phase 3 scan
    el<HTMLButtonElement>('btn-probe-scan').addEventListener('click', () => this.cb.onProbeScan());

    // Victory -> Play again
    el<HTMLButtonElement>('btn-play-again').addEventListener('click', () => {
      this.victoryModal.classList.add('hidden');
      this.cb.onPlayAgain();
    });

    // Tutorial wizard
    this.btnTutNext.addEventListener('click', () => {
      this.cb.onUiClick();
      if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialIndex++;
        this.renderTutorialStep();
      } else {
        this.tutorialModal.classList.add('hidden');
        this.cb.onTutorialDone();
      }
    });

    el<HTMLButtonElement>('btn-tut-skip').addEventListener('click', () => {
      this.cb.onUiClick();
      this.tutorialModal.classList.add('hidden');
      this.cb.onTutorialDone();
    });

    // Concept modal
    el<HTMLButtonElement>('btn-concept-ok').addEventListener('click', () => {
      this.cb.onUiClick();
      this.conceptModal.classList.add('hidden');
      this.cb.onConceptDismissed();
    });
  }

  setMuteIcon(muted: boolean): void {
    this.btnMute.textContent = muted ? '♪ OFF' : '♪ ON';
  }

  private setHudVisible(visible: boolean): void {
    this.hudTop.classList.toggle('hidden', !visible);
    this.hudBottom.classList.toggle('hidden', !visible);
  }

  isFullscreenModalOpen(): boolean {
    return (
      !this.conceptModal.classList.contains('hidden') ||
      !this.discoveryModal.classList.contains('hidden') ||
      !this.victoryModal.classList.contains('hidden') ||
      !this.glossaryModal.classList.contains('hidden')
    );
  }

  showTitle(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    this.setHudVisible(!visible);
  }

  showTutorial(): void {
    this.tutorialIndex = 0;
    this.renderTutorialStep();
    this.tutorialModal.classList.remove('hidden');
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    this.tutBadge.textContent = step.badge;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutVocab.innerHTML = step.vocab;
    this.btnTutNext.textContent =
      this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? 'Got it!' : 'Next →';
    this.tutDots.innerHTML = TUTORIAL_STEPS.map(
      (_, i) => `<span class="step-dot ${i === this.tutorialIndex ? 'active' : ''}"></span>`,
    ).join('');
  }

  showConcept(conceptId: ConceptId): void {
    const card = CONCEPT_CARDS[conceptId];
    this.conceptBadge.textContent = card.badge;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.textContent = card.body;
    this.conceptVocab.innerHTML = card.vocab;
    this.setHudVisible(false);
    this.conceptModal.classList.remove('hidden');
  }

  showDiscoveryReveal(state: SimulationState): void {
    this.discPredLon.textContent = `${Math.round(state.predictedLongitudeDeg)}°`;
    this.discTrueLon.textContent = `${Math.round(state.trueLongitudeDeg)}°`;
    this.discError.textContent =
      state.angularErrorDeg <= 1.5
        ? `${state.angularErrorDeg.toFixed(1)}° off — Bullseye!`
        : `${state.angularErrorDeg.toFixed(1)}° off — Found!`;
    this.discMass.textContent = `${state.predictedMassEarth} M⊕ (True: ${state.trueMassEarth} M⊕)`;
    this.setHudVisible(false);
    this.discoveryModal.classList.remove('hidden');
  }

  showVictory(state: SimulationState): void {
    this.vicScore.textContent = state.score.toLocaleString();
    this.vicBest.textContent = state.bestScore.toLocaleString();
    this.vicBands.textContent = `${state.bandsMeasured} / 3`;
    this.vicSpots.textContent = `${state.spotsScanned} / 2`;
    this.setHudVisible(false);
    this.victoryModal.classList.remove('hidden');
  }

  hideAllModals(): void {
    this.tutorialModal.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.discoveryModal.classList.add('hidden');
    this.victoryModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
  }

  showToast(message: string, durationMs = 2600): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
      this.toastTimer = null;
    }, durationMs);
  }

  syncState(state: SimulationState, signalLabel?: string): void {
    this.hudScore.textContent = String(state.score);

    const showHud = state.screen !== 'title' && !this.isFullscreenModalOpen();
    this.setHudVisible(showHud);

    this.dockPhase1.classList.toggle('hidden', state.phase !== 1);
    this.dockPhase2.classList.toggle('hidden', state.phase !== 2);
    this.dockPhase3.classList.toggle('hidden', state.phase !== 3);

    if (state.phase === 1) {
      this.phaseKicker.textContent = 'PHASE 1 OF 3 • ASTROMETRY PLOTTER';
      this.phaseTitle.textContent = 'Orbital Residual Analysis';
      if (state.inspectedCount < 3) {
        this.phaseObjective.textContent = `Tap/click ${3 - state.inspectedCount} more glowing cyan wiggle(s) on Uranus’s orbit.`;
      } else if (state.fitPercent < 85) {
        this.phaseObjective.textContent = 'Drag the brass astrolabe ring & adjust Mass until Gravity Fit exceeds 85%.';
      } else {
        this.phaseObjective.textContent = 'Strong match! Click "Lock Prediction" to aim the observatory telescope.';
      }

      const lonInt = Math.round(((state.predictedLongitudeDeg % 360) + 360) % 360);
      this.sliderLon.value = String(lonInt);
      this.valLon.textContent = `${lonInt}°`;
      this.sliderMass.value = String(Math.round(state.predictedMassEarth));
      this.valMass.textContent = `${Math.round(state.predictedMassEarth)} M⊕`;
      this.valFit.textContent = `${Math.round(state.fitPercent)}%`;
      this.fitBarFill.style.width = `${Math.max(4, Math.min(100, state.fitPercent))}%`;

      const wigglesDone = state.inspectedCount >= 3;
      const alignDone = state.fitPercent >= 85;
      this.chkWiggles.textContent = `${wigglesDone ? '✓' : '○'} Inspect 3 Orbital Wiggles (${Math.min(state.inspectedCount, 3)}/3)`;
      this.chkWiggles.classList.toggle('done', wigglesDone);
      this.chkAlign.textContent = `${alignDone ? '✓' : '○'} Align Astrolabe & Mass (${Math.round(state.fitPercent)}%)`;
      this.chkAlign.classList.toggle('done', alignDone);
      this.chkLock.classList.toggle('done', false);
    } else if (state.phase === 2) {
      this.phaseKicker.textContent = 'PHASE 2 OF 3 • OBSERVATORY TELESCOPE';
      this.phaseTitle.textContent = 'First-Night Sky Search';
      this.phaseObjective.textContent = 'Drag the sky or use arrows to center the steady cobalt-blue planet, then click Capture.';

      this.telPredicted.textContent = `${Math.round(state.predictedLongitudeDeg)}°`;
      this.telAim.textContent = `${(((state.telescopeLonDeg % 360) + 360) % 360).toFixed(1)}°`;
      if (signalLabel) {
        this.telSignal.textContent = signalLabel;
      }
    } else {
      this.phaseKicker.textContent = 'PHASE 3 OF 3 • ATMOSPHERIC RADAR';
      this.phaseTitle.textContent = 'Neptune Wind & Storm Explorer';
      this.phaseObjective.textContent = 'Move the brass probe across 3 wind bands & 2 Great Dark Spots, then click Scan Reading.';

      this.atmoBand.textContent = state.currentBandName;
      this.atmoSpeed.textContent = `${state.currentWindKmh.toLocaleString()} km/h`;
      this.atmoBandsCount.textContent = `${state.bandsMeasured} / 3`;
      this.atmoSpotsCount.textContent = `${state.spotsScanned} / 2`;
    }
  }
}
