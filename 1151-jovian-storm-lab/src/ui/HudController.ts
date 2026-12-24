import type { AudioController } from '../audio';
import { EXPLANATIONS, MISSIONS, TUTORIAL_STEPS, VOCABULARY } from '../content';
import type { JovianSimulation } from '../simulation';
import type { ExplanationContent, MissionScenario, SimStateSnapshot } from '../types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing HUD element #${id}`);
  return el as T;
}

export class HudController {
  private sim: JovianSimulation;
  private audio: AudioController;

  // DOM refs
  private titleOverlay = byId<HTMLDivElement>('title-overlay');
  private hudLayer = byId<HTMLDivElement>('hud-layer');
  private btnStartTutorial = byId<HTMLButtonElement>('btn-start-tutorial');
  private btnStartDirect = byId<HTMLButtonElement>('btn-start-direct');

  private missionBadge = byId<HTMLSpanElement>('mission-badge');
  private scoreReadout = byId<HTMLSpanElement>('score-readout');
  private missionTitle = byId<HTMLDivElement>('mission-title');
  private missionDesc = byId<HTMLDivElement>('mission-desc');
  private missionProgressFill = byId<HTMLDivElement>('mission-progress-fill');

  private btnViewEq = byId<HTMLButtonElement>('btn-view-eq');
  private btnViewPolar = byId<HTMLButtonElement>('btn-view-polar');
  private alertEq = byId<HTMLSpanElement>('alert-eq');
  private alertPolar = byId<HTMLSpanElement>('alert-polar');

  private stabilityValue = byId<HTMLSpanElement>('stability-value');
  private stabilityBarFill = byId<HTMLDivElement>('stability-bar-fill');
  private subJets = byId<HTMLSpanElement>('sub-jets');
  private subGrs = byId<HTMLSpanElement>('sub-grs');
  private subPolar = byId<HTMLSpanElement>('sub-polar');

  private statusBanner = byId<HTMLDivElement>('status-banner');
  private statusText = byId<HTMLSpanElement>('status-text');

  private btnGlossary = byId<HTMLButtonElement>('btn-glossary');
  private btnTutorial = byId<HTMLButtonElement>('btn-tutorial');
  private btnMute = byId<HTMLButtonElement>('btn-mute');
  private muteGlyph = byId<HTMLSpanElement>('mute-glyph');

  // Tutorial card
  private tutorialCard = byId<HTMLElement>('tutorial-card');
  private tutorialStepLabel = byId<HTMLSpanElement>('tutorial-step-label');
  private tutorialTitle = byId<HTMLHeadingElement>('tutorial-title');
  private tutorialBody = byId<HTMLParagraphElement>('tutorial-body');
  private tutorialTask = byId<HTMLDivElement>('tutorial-task');
  private btnTutorialSkip = byId<HTMLButtonElement>('btn-tutorial-skip');
  private btnTutorialNext = byId<HTMLButtonElement>('btn-tutorial-next');

  // Sliders & controls
  private ctrlCardCoriolis = byId<HTMLDivElement>('ctrl-card-coriolis');
  private ctrlCardHeat = byId<HTMLDivElement>('ctrl-card-heat');
  private ctrlCardAltitude = byId<HTMLDivElement>('ctrl-card-altitude');
  private sliderCoriolis = byId<HTMLInputElement>('slider-coriolis');
  private sliderHeat = byId<HTMLInputElement>('slider-heat');
  private sliderAltitude = byId<HTMLInputElement>('slider-altitude');
  private valCoriolis = byId<HTMLSpanElement>('val-coriolis');
  private valHeat = byId<HTMLSpanElement>('val-heat');
  private valAltitude = byId<HTMLSpanElement>('val-altitude');
  private btnReignite = byId<HTMLButtonElement>('btn-reignite');
  private reboundPill = byId<HTMLSpanElement>('rebound-pill');

  // Explanation modal
  private expModal = byId<HTMLDivElement>('explanation-modal');
  private expTag = byId<HTMLDivElement>('exp-tag');
  private expTitle = byId<HTMLHeadingElement>('exp-title');
  private expBody = byId<HTMLParagraphElement>('exp-body');
  private expActionTip = byId<HTMLDivElement>('exp-action-tip');
  private expFact = byId<HTMLDivElement>('exp-fact');
  private btnExpClose = byId<HTMLButtonElement>('btn-exp-close');

  // Vocab popover
  private vocabPopover = byId<HTMLDivElement>('vocab-popover');
  private vocabPopTerm = byId<HTMLSpanElement>('vocab-pop-term');
  private vocabPopDef = byId<HTMLParagraphElement>('vocab-pop-def');
  private vocabPopFact = byId<HTMLDivElement>('vocab-pop-fact');
  private btnVocabClose = byId<HTMLButtonElement>('btn-vocab-close');

  // Glossary modal
  private glossaryModal = byId<HTMLDivElement>('glossary-modal');
  private glossaryList = byId<HTMLDivElement>('glossary-list');
  private btnGlossaryClose = byId<HTMLButtonElement>('btn-glossary-close');

  // Mission complete modal
  private missionModal = byId<HTMLDivElement>('mission-modal');
  private missionModalTitle = byId<HTMLHeadingElement>('mission-modal-title');
  private missionModalBody = byId<HTMLParagraphElement>('mission-modal-body');
  private missionModalFact = byId<HTMLDivElement>('mission-modal-fact');
  private btnMissionNext = byId<HTMLButtonElement>('btn-mission-next');

  private rafSyncId = 0;

  constructor(sim: JovianSimulation, audio: AudioController) {
    this.sim = sim;
    this.audio = audio;
    this.populateGlossary();
    this.bindDomEvents();
    this.bindSimEvents();
    this.syncFromSnapshot(this.sim.getSnapshot());
    this.startUiLoop();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of Object.values(VOCABULARY)) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.innerHTML = `<h3>${entry.term}</h3><p>${entry.definition}</p><div class="g-fact">${entry.fact}</div>`;
      this.glossaryList.appendChild(card);
    }
  }

  private bindDomEvents(): void {
    const startWith = (skipTutorial: boolean) => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.sim.startGame(skipTutorial);
    };

    this.btnStartTutorial.addEventListener('click', () => startWith(false));
    this.btnStartDirect.addEventListener('click', () => startWith(true));

    this.btnViewEq.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.sim.setView('equatorial');
    });

    this.btnViewPolar.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.sim.setView('polar');
    });

    this.sliderCoriolis.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const v = Number(this.sliderCoriolis.value);
      this.audio.playSliderTick(v);
      this.sim.setParams({ coriolis: v });
    });

    this.sliderHeat.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const v = Number(this.sliderHeat.value);
      this.audio.playSliderTick(v);
      this.sim.setParams({ heatUpwelling: v });
    });

    this.sliderAltitude.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const v = Number(this.sliderAltitude.value);
      this.audio.playSliderTick(v);
      this.sim.setParams({ cloudAltitude: v });
    });

    this.btnReignite.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.triggerReignition();
    });

    this.btnTutorialSkip.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.skipTutorial();
    });

    this.btnTutorialNext.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.advanceTutorial();
    });

    this.btnTutorial.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.replayTutorial();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.muteGlyph.textContent = muted ? '🔇' : '🔊';
    });

    this.btnExpClose.addEventListener('click', () => {
      this.audio.playClick();
      this.expModal.classList.add('hidden');
      this.sim.paused = false;
    });

    this.btnMissionNext.addEventListener('click', () => {
      this.audio.playClick();
      this.missionModal.classList.add('hidden');
      this.sim.advanceMission();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.paused = true;
      this.glossaryModal.classList.remove('hidden');
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playClick();
      this.glossaryModal.classList.add('hidden');
      this.sim.paused = false;
    });

    this.btnVocabClose.addEventListener('click', () => {
      this.audio.playClick();
      this.vocabPopover.classList.add('hidden');
    });

    document.querySelectorAll<HTMLButtonElement>('.vocab-badge').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        const key = btn.dataset.vocab;
        if (key && VOCABULARY[key]) {
          const entry = VOCABULARY[key];
          this.vocabPopTerm.textContent = entry.term;
          this.vocabPopDef.textContent = entry.definition;
          this.vocabPopFact.textContent = entry.fact;
          this.vocabPopover.classList.remove('hidden');
        }
      });
    });

    // Keyboard shortcuts for accessibility & quick playtesting
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen !== 'playing') {
        if (e.key === 'Enter' || e.key === ' ') {
          startWith(false);
        }
        return;
      }
      if (e.key === '1') this.sim.setView('equatorial');
      if (e.key === '2') this.sim.setView('polar');
      if (e.key === 'r' || e.key === 'R') this.sim.triggerReignition();
      if (e.key === 'Escape') {
        this.vocabPopover.classList.add('hidden');
        if (!this.glossaryModal.classList.contains('hidden')) {
          this.glossaryModal.classList.add('hidden');
          this.sim.paused = false;
        }
      }
    });
  }

  private bindSimEvents(): void {
    this.sim.on('state-changed', (snap: SimStateSnapshot) => {
      this.syncFromSnapshot(snap);
    });

    this.sim.on('sfx', (name: string) => {
      switch (name) {
        case 'thermal-surge':
          this.audio.playThermalSurge();
          break;
        case 'pressure-rebound':
          this.audio.playPressureRebound();
          break;
        case 'merge-success':
          this.audio.playMergeSuccess();
          break;
        case 'vortex-collapse':
          this.audio.playVortexCollapse();
          break;
        case 'reignite':
          this.audio.playReignite();
          break;
        case 'mission-complete':
          this.audio.playMissionComplete();
          break;
      }
    });

    this.sim.on('show-explanation', (id: ExplanationContent['id']) => {
      const exp = EXPLANATIONS[id];
      if (!exp) return;
      this.expTag.textContent = exp.tag;
      this.expTitle.textContent = exp.title;
      this.expBody.textContent = exp.body;
      this.expActionTip.textContent = exp.actionTip;
      this.expFact.textContent = exp.fact;
      this.expModal.classList.remove('hidden');
    });

    this.sim.on('mission-complete', (mission: MissionScenario) => {
      this.missionModalTitle.textContent = `${mission.title} Complete!`;
      this.missionModalBody.textContent = mission.completeBody;
      this.missionModalFact.textContent = mission.completeFact;
      const isLast = mission.id >= MISSIONS.length;
      this.btnMissionNext.textContent = isLast ? 'Enter Open Lab Mode →' : `Start Mission ${mission.id + 1} →`;
      this.missionModal.classList.remove('hidden');
    });
  }

  private startUiLoop(): void {
    const tick = () => {
      if (this.sim.screen === 'playing') {
        this.syncFromSnapshot(this.sim.getSnapshot());
      }
      this.rafSyncId = requestAnimationFrame(tick);
    };
    this.rafSyncId = requestAnimationFrame(tick);
  }

  public syncFromSnapshot(snap: SimStateSnapshot): void {
    const isPlaying = snap.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', isPlaying);
    this.hudLayer.classList.toggle('hidden', !isPlaying);
    this.muteGlyph.textContent = this.audio.isMuted() ? '🔇' : '🔊';

    if (!isPlaying) return;

    // Mission panel
    const mission = MISSIONS[snap.missionIndex];
    this.missionBadge.textContent = snap.allMissionsComplete
      ? 'OPEN LAB MODE'
      : `MISSION ${mission.id}/${MISSIONS.length}`;
    this.scoreReadout.textContent = `${snap.score} PTS`;
    this.missionTitle.textContent = snap.allMissionsComplete
      ? 'Free Planetary Research'
      : mission.title;
    this.missionDesc.textContent = snap.allMissionsComplete
      ? 'Experiment with Jupiter\'s jet streams, storms & polar octagon!'
      : mission.shortDesc;
    this.missionProgressFill.style.width = `${Math.round(snap.missionProgress * 100)}%`;

    // View switcher & other-view mini-indicator
    const isEq = snap.view === 'equatorial';
    this.btnViewEq.classList.toggle('active', isEq);
    this.btnViewEq.setAttribute('aria-selected', String(isEq));
    this.btnViewPolar.classList.toggle('active', !isEq);
    this.btnViewPolar.setAttribute('aria-selected', String(!isEq));

    this.alertEq.classList.toggle('hidden', !(snap.otherViewAlert && !isEq));
    this.alertPolar.classList.toggle('hidden', !(snap.otherViewAlert && isEq));

    // Stability readout
    this.stabilityValue.textContent = `${snap.stability}%`;
    this.stabilityValue.style.color =
      snap.stability >= 75 ? '#4fe39d' : snap.stability >= 50 ? '#f2a649' : '#ff5e5b';
    this.stabilityBarFill.style.width = `${snap.stability}%`;
    this.subJets.textContent = `Jets ${snap.jetStability}%`;
    this.subGrs.textContent = `Red Spot ${snap.grsStability}%`;
    this.subPolar.textContent = `Polar ${snap.polarStability}%`;

    // Status banner
    this.statusText.textContent = snap.statusMessage;
    this.statusBanner.classList.toggle('alert-surge', snap.statusLevel === 'surge');
    this.statusBanner.classList.toggle('alert-dormant', snap.statusLevel === 'dormant');

    // Sync sliders (avoid stomping active drag)
    if (document.activeElement !== this.sliderCoriolis) {
      this.sliderCoriolis.value = String(snap.params.coriolis);
    }
    if (document.activeElement !== this.sliderHeat) {
      this.sliderHeat.value = String(snap.params.heatUpwelling);
    }
    if (document.activeElement !== this.sliderAltitude) {
      this.sliderAltitude.value = String(snap.params.cloudAltitude);
    }
    this.valCoriolis.textContent = `${snap.params.coriolis}%`;
    this.valHeat.textContent = `${snap.params.heatUpwelling}%`;
    this.valAltitude.textContent = `${snap.params.cloudAltitude}%`;

    // Urgent pulse on Thermal Re-ignition when dormant
    this.btnReignite.classList.toggle('urgent', snap.stormState === 'dormant');

    // Pressure Rebound pill feedback
    const reboundActive = snap.pressureReboundFlash > 0.1;
    this.reboundPill.classList.toggle('fired', reboundActive);
    this.reboundPill.textContent = reboundActive
      ? '⚡ Pressure Rebound Fired!'
      : snap.stormState === 'split'
        ? 'Slide fast to merge twins!'
        : 'Shift fast: Pressure Rebound';

    // Interactive Tutorial Card
    this.tutorialCard.classList.toggle('hidden', !snap.tutorialActive);
    this.ctrlCardCoriolis.classList.remove('highlight');
    this.ctrlCardHeat.classList.remove('highlight');
    this.ctrlCardAltitude.classList.remove('highlight');

    if (snap.tutorialActive) {
      const step = TUTORIAL_STEPS[snap.tutorialStep];
      const done = step.isComplete(this.sim.tutorialCtx);
      this.tutorialStepLabel.textContent = `TUTORIAL ${snap.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      this.tutorialTask.textContent = done ? `✓ ${step.taskText}` : step.taskText;
      this.tutorialTask.classList.toggle('done', done);
      this.btnTutorialNext.textContent =
        snap.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Mission 1 →' : 'Next Step →';

      if (step.highlightControl === 'coriolis') this.ctrlCardCoriolis.classList.add('highlight');
      if (step.highlightControl === 'heat') this.ctrlCardHeat.classList.add('highlight');
      if (step.highlightControl === 'altitude') this.ctrlCardAltitude.classList.add('highlight');
    }
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafSyncId);
  }
}
