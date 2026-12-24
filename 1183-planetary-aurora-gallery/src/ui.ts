import { AuroraSimulation } from './simulation';
import {
  EARTH_TUTORIAL_STEPS,
  FIELD_LABELS,
  GAS_PALETTES,
  GLOSSARY_ENTRIES,
  WORLD_ORDER,
  WORLDS,
} from './data/worlds';
import {
  initAudioOnGesture,
  isMuted,
  playBloom,
  playClick,
  playLock,
  playMismatch,
  playRipple,
  pulseResonanceHum,
  toggleMute,
} from './audio';
import { FieldGeometry, GasType, VocabEntry, WorldId } from './types';

interface ModalConfig {
  kicker: string;
  title: string;
  body: string;
  realWorldTitle?: string;
  realWorldText?: string;
  vocab?: VocabEntry[];
  primaryLabel: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export class AuroraUI {
  private sim: AuroraSimulation;

  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private btnStart = document.getElementById('btn-start-gallery') as HTMLButtonElement;
  private hudRoot = document.getElementById('hud-root') as HTMLDivElement;
  private worldTabsEl = document.getElementById('world-tabs') as HTMLDivElement;
  private progressEl = document.getElementById('gallery-progress') as HTMLDivElement;
  private btnUvLens = document.getElementById('btn-uv-lens') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private hudWorldName = document.getElementById('hud-world-name') as HTMLSpanElement;
  private hudWorldBadge = document.getElementById('hud-world-badge') as HTMLSpanElement;
  private hudWorldSub = document.getElementById('hud-world-sub') as HTMLParagraphElement;

  private tutorialCard = document.getElementById('tutorial-card') as HTMLDivElement;
  private tutorialStepPill = document.getElementById('tutorial-step-pill') as HTMLSpanElement;
  private tutorialTitle = document.getElementById('tutorial-title') as HTMLHeadingElement;
  private tutorialBody = document.getElementById('tutorial-body') as HTMLParagraphElement;
  private btnTutorialSkip = document.getElementById('btn-tutorial-skip') as HTMLButtonElement;

  private secGas = document.getElementById('sec-gas') as HTMLElement;
  private secField = document.getElementById('sec-field') as HTMLElement;
  private secTilt = document.getElementById('sec-tilt') as HTMLElement;
  private secShield = document.getElementById('sec-shield') as HTMLElement;

  private badgeGas = document.getElementById('badge-gas') as HTMLSpanElement;
  private badgeField = document.getElementById('badge-field') as HTMLSpanElement;
  private badgeTilt = document.getElementById('badge-tilt') as HTMLSpanElement;
  private badgeShield = document.getElementById('badge-shield') as HTMLSpanElement;

  private gasButtons: HTMLButtonElement[];
  private fieldButtons: HTMLButtonElement[];
  private tiltSlider = document.getElementById('tilt-slider') as HTMLInputElement;
  private btnTiltMinus = document.getElementById('btn-tilt-minus') as HTMLButtonElement;
  private btnTiltPlus = document.getElementById('btn-tilt-plus') as HTMLButtonElement;
  private tiltDegVal = document.getElementById('tilt-deg-val') as HTMLSpanElement;
  private resonancePct = document.getElementById('resonance-pct') as HTMLSpanElement;

  private shieldBarFill = document.getElementById('shield-bar-fill') as HTMLDivElement;
  private btnTestGust = document.getElementById('btn-test-gust') as HTMLButtonElement;
  private btnSynthesize = document.getElementById('btn-synthesize') as HTMLButtonElement;
  private consoleHint = document.getElementById('console-hint') as HTMLParagraphElement;

  private modalBackdrop = document.getElementById('modal-backdrop') as HTMLDivElement;
  private modalKicker = document.getElementById('modal-kicker') as HTMLDivElement;
  private modalTitle = document.getElementById('modal-title') as HTMLHeadingElement;
  private modalBody = document.getElementById('modal-body') as HTMLParagraphElement;
  private modalRealworldBox = document.getElementById('modal-realworld-box') as HTMLDivElement;
  private modalRealworldTitle = document.getElementById('modal-realworld-title') as HTMLDivElement;
  private modalRealworldText = document.getElementById('modal-realworld-text') as HTMLParagraphElement;
  private modalVocabList = document.getElementById('modal-vocab-list') as HTMLDivElement;
  private modalActions = document.getElementById('modal-actions') as HTMLDivElement;

  private tabButtons = new Map<WorldId, HTMLButtonElement>();
  private sciencePopupTimer: number | null = null;

  constructor(sim: AuroraSimulation) {
    this.sim = sim;
    this.gasButtons = Array.from(document.querySelectorAll('#gas-choices .choice-btn'));
    this.fieldButtons = Array.from(document.querySelectorAll('#field-choices .choice-btn'));

    this.buildWorldTabs();
    this.bindEvents();
    this.sim.onChange(() => this.sync());
    this.sync();
  }

  setHasSavedProgress(hasProgress: boolean): void {
    this.btnStart.textContent = hasProgress ? 'CONTINUE GALLERY' : 'ENTER GALLERY';
  }

  private buildWorldTabs(): void {
    this.worldTabsEl.innerHTML = '';
    for (const id of WORLD_ORDER) {
      const w = WORLDS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-tab';
      btn.dataset.world = id;
      btn.innerHTML = `<span class="status-dot"></span><span>${w.name}</span>`;
      btn.addEventListener('click', () => {
        void initAudioOnGesture();
        playClick();
        this.switchWorld(id);
      });
      this.worldTabsEl.appendChild(btn);
      this.tabButtons.set(id, btn);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      void initAudioOnGesture();
      playClick();
      this.sim.enterGallery();
    });

    this.btnUvLens.addEventListener('click', () => {
      void initAudioOnGesture();
      playClick();
      this.sim.toggleSpectrumView();
    });

    this.btnGuide.addEventListener('click', () => {
      void initAudioOnGesture();
      playClick();
      this.openGlossaryModal();
    });

    this.btnMute.addEventListener('click', () => {
      void initAudioOnGesture();
      toggleMute();
      this.updateMuteButton();
    });

    this.btnTutorialSkip.addEventListener('click', () => {
      playClick();
      this.sim.skipTutorial();
    });

    for (const btn of this.gasButtons) {
      btn.addEventListener('click', () => {
        void initAudioOnGesture();
        const gas = btn.dataset.gas as GasType;
        const matched = this.sim.setGas(gas);
        if (matched) playLock();
        else playMismatch();
      });
    }

    for (const btn of this.fieldButtons) {
      btn.addEventListener('click', () => {
        void initAudioOnGesture();
        const field = btn.dataset.field as FieldGeometry;
        const matched = this.sim.setField(field);
        if (matched) playLock();
        else playMismatch();
      });
    }

    this.tiltSlider.addEventListener('input', () => {
      void initAudioOnGesture();
      const val = Number(this.tiltSlider.value);
      const { lockedNow, resonance } = this.sim.setTilt(val);
      pulseResonanceHum(resonance);
      if (lockedNow) playLock();
    });

    this.btnTiltMinus.addEventListener('click', () => {
      void initAudioOnGesture();
      const { lockedNow, resonance } = this.sim.setTilt(this.sim.tiltDeg - 1);
      pulseResonanceHum(resonance);
      if (lockedNow) playLock();
      else playClick();
    });

    this.btnTiltPlus.addEventListener('click', () => {
      void initAudioOnGesture();
      const { lockedNow, resonance } = this.sim.setTilt(this.sim.tiltDeg + 1);
      pulseResonanceHum(resonance);
      if (lockedNow) playLock();
      else playClick();
    });

    this.btnTestGust.addEventListener('click', () => {
      void initAudioOnGesture();
      playRipple();
      this.sim.triggerSolarGust();
      navigator.vibrate?.(18);
    });

    this.btnSynthesize.addEventListener('click', () => {
      void initAudioOnGesture();
      this.attemptSynthesize();
    });
  }

  switchWorld(id: WorldId): void {
    if (this.sciencePopupTimer !== null) {
      window.clearTimeout(this.sciencePopupTimer);
      this.sciencePopupTimer = null;
    }
    const { showConcept } = this.sim.selectWorld(id);
    if (showConcept) {
      const intro = WORLDS[id].conceptIntro;
      if (intro) {
        this.showModal({
          kicker: intro.kicker,
          title: intro.title,
          body: intro.body,
          vocab: intro.vocab,
          primaryLabel: `Explore ${WORLDS[id].name}`,
        });
      }
    }
  }

  attemptSynthesize(): boolean {
    const result = this.sim.synthesizeCurrentWorld();
    if (!result.success) {
      playMismatch();
      return false;
    }
    playBloom();
    navigator.vibrate?.([20, 40, 25]);

    const world = this.sim.world;
    if (this.sciencePopupTimer !== null) {
      window.clearTimeout(this.sciencePopupTimer);
    }

    // Let the radiant Spectrum Bloom play for a moment before opening the Science Discovery pop-up
    this.sciencePopupTimer = window.setTimeout(() => {
      this.sciencePopupTimer = null;
      const nextUnsynthesized = WORLD_ORDER.find((w) => !this.sim.synthesizedWorlds.has(w));
      const allDone = this.sim.synthesizedWorlds.size === WORLD_ORDER.length;

      this.showModal({
        kicker: allDone
          ? '★ Master Space-Weather Artist — Gallery Complete!'
          : `✦ Spectrum Bloom · ${world.name} Synthesized!`,
        title: world.sciencePopup.title,
        body: world.sciencePopup.summary,
        realWorldTitle: world.sciencePopup.realWorldToolTitle,
        realWorldText: world.sciencePopup.realWorldToolText,
        vocab: world.sciencePopup.vocab,
        primaryLabel: nextUnsynthesized ? `Next: ${WORLDS[nextUnsynthesized].name} →` : 'Keep Exploring Gallery',
        onPrimary: () => {
          if (nextUnsynthesized) {
            this.switchWorld(nextUnsynthesized);
          }
        },
        secondaryLabel: nextUnsynthesized ? 'Stay Here' : undefined,
      });
    }, 950);

    return true;
  }

  private openGlossaryModal(): void {
    this.showModal({
      kicker: 'K–12 Space-Weather Field Guide',
      title: 'Aurora Science Glossary',
      body: 'Plain-language definitions of the space-weather physics powering auroras across Earth, Jupiter, Saturn, Uranus, and Mars.',
      vocab: GLOSSARY_ENTRIES,
      primaryLabel: 'Close Guide',
    });
  }

  private showModal(cfg: ModalConfig): void {
    this.modalKicker.textContent = cfg.kicker;
    this.modalTitle.textContent = cfg.title;
    this.modalBody.textContent = cfg.body;

    if (cfg.realWorldTitle && cfg.realWorldText) {
      this.modalRealworldTitle.textContent = cfg.realWorldTitle;
      this.modalRealworldText.textContent = cfg.realWorldText;
      this.modalRealworldBox.classList.remove('hidden');
    } else {
      this.modalRealworldBox.classList.add('hidden');
    }

    if (cfg.vocab && cfg.vocab.length > 0) {
      this.modalVocabList.innerHTML = '';
      for (const item of cfg.vocab) {
        const div = document.createElement('div');
        div.className = 'vocab-item';
        div.innerHTML = `<strong>${item.term}:</strong> ${item.definition}`;
        this.modalVocabList.appendChild(div);
      }
      this.modalVocabList.classList.remove('hidden');
    } else {
      this.modalVocabList.classList.add('hidden');
    }

    this.modalActions.innerHTML = '';
    if (cfg.secondaryLabel) {
      const secBtn = document.createElement('button');
      secBtn.type = 'button';
      secBtn.className = 'modal-btn';
      secBtn.textContent = cfg.secondaryLabel;
      secBtn.addEventListener('click', () => {
        playClick();
        this.closeModal();
        cfg.onSecondary?.();
      });
      this.modalActions.appendChild(secBtn);
    }

    const priBtn = document.createElement('button');
    priBtn.type = 'button';
    priBtn.className = 'modal-btn primary';
    priBtn.textContent = cfg.primaryLabel;
    priBtn.addEventListener('click', () => {
      playClick();
      this.closeModal();
      cfg.onPrimary?.();
    });
    this.modalActions.appendChild(priBtn);

    this.modalBackdrop.classList.remove('hidden');
  }

  closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = isMuted() ? 'Audio: Off' : 'Audio: On';
  }

  /** Fast per-frame UI sync for animated gauge readout */
  syncLiveGauge(): void {
    const pct = Math.round(this.sim.shieldStability * 100);
    this.shieldBarFill.style.width = `${pct}%`;
  }

  sync(): void {
    const isTitle = this.sim.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudRoot.classList.toggle('hidden', isTitle);

    const w = this.sim.world;
    this.hudWorldName.textContent = w.name;
    this.hudWorldBadge.textContent = w.badge;
    this.hudWorldSub.textContent = w.subtitle;

    // Progress & Tabs
    const count = this.sim.synthesizedWorlds.size;
    this.progressEl.textContent = `★ ${count} / ${WORLD_ORDER.length}`;
    for (const [id, btn] of this.tabButtons.entries()) {
      btn.classList.toggle('active', id === this.sim.activeWorld);
      btn.classList.toggle('done', this.sim.synthesizedWorlds.has(id));
    }

    // UV Lens button
    const isUv = this.sim.spectrumView === 'uv';
    this.btnUvLens.textContent = isUv ? 'UV Lens: Pure UV' : 'UV Lens: Mix';
    this.btnUvLens.classList.toggle('uv-active', isUv);
    this.updateMuteButton();

    // Gas buttons
    const gasOk = this.sim.isGasMatched();
    for (const btn of this.gasButtons) {
      btn.classList.toggle('selected', btn.dataset.gas === this.sim.selectedGas);
    }
    this.secGas.classList.toggle('matched', gasOk);
    this.badgeGas.textContent = gasOk ? 'Matched ✓' : 'Check Gas';
    this.badgeGas.className = `match-badge ${gasOk ? 'ok' : 'warn'}`;

    // Field buttons
    const fieldOk = this.sim.isFieldMatched();
    for (const btn of this.fieldButtons) {
      btn.classList.toggle('selected', btn.dataset.field === this.sim.selectedField);
    }
    this.secField.classList.toggle('matched', fieldOk);
    this.badgeField.textContent = fieldOk ? 'Matched ✓' : 'Check Field';
    this.badgeField.className = `match-badge ${fieldOk ? 'ok' : 'warn'}`;

    // Tilt slider & resonance
    const tiltOk = this.sim.isTiltMatched();
    const resonance = Math.round(this.sim.getResonance() * 100);
    this.tiltSlider.value = String(this.sim.tiltDeg);
    this.tiltDegVal.textContent = `${this.sim.tiltDeg}°`;
    this.resonancePct.textContent = `Resonance: ${resonance}%`;
    this.secTilt.classList.toggle('matched', tiltOk);
    this.badgeTilt.textContent = tiltOk ? 'Locked ✓' : `Target ~${w.targetTiltDeg}°`;
    this.badgeTilt.className = `match-badge ${tiltOk ? 'ok' : 'warn'}`;

    // Shield stability & synthesize CTA
    this.syncLiveGauge();
    const gustOk = this.sim.gustTestedForWorld;
    this.secShield.classList.toggle('matched', gustOk && this.sim.isAllParametersMatched());
    this.badgeShield.textContent = gustOk
      ? `Stability ${Math.round(this.sim.shieldStability * 100)}% ✓`
      : 'Test Gust';
    this.badgeShield.className = `match-badge ${gustOk ? 'ok' : 'warn'}`;

    const canSynthesize = this.sim.isAllParametersMatched();
    this.btnSynthesize.classList.toggle('ready', canSynthesize);
    this.btnSynthesize.textContent = this.sim.synthesizedWorlds.has(w.id)
      ? '✦ Replay Bloom'
      : '✦ Synthesize';

    // Helpful dynamic hint
    if (!gasOk) {
      this.consoleHint.textContent = `Hint: ${w.name}’s sky is made of ${GAS_PALETTES[w.targetGas].label}.`;
    } else if (!fieldOk) {
      this.consoleHint.textContent = `Hint: ${w.name} uses a ${FIELD_LABELS[w.targetField]}.`;
    } else if (!tiltOk) {
      const dir = this.sim.tiltDeg < w.targetTiltDeg ? 'higher' : 'lower';
      this.consoleHint.textContent = `Dial the Resonance Slider ${dir} toward ${w.targetTiltDeg}° to lock the wave.`;
    } else if (!gustOk) {
      this.consoleHint.textContent = 'Tap ⚡ Test Solar Gust to watch the magnetic deflector ripple!';
    } else {
      this.consoleHint.textContent = 'Resonance locked! Tap ✦ Synthesize to trigger the Spectrum Bloom.';
    }

    // Tutorial Wizard Card (on Earth until completed)
    const showTutorial = !this.sim.tutorialCompleted && this.sim.activeWorld === 'earth' && this.sim.tutorialStep < 4;
    this.tutorialCard.classList.toggle('hidden', !showTutorial);

    this.secGas.classList.remove('highlight-step');
    this.secField.classList.remove('highlight-step');
    this.secTilt.classList.remove('highlight-step');
    this.secShield.classList.remove('highlight-step');

    if (showTutorial) {
      const step = EARTH_TUTORIAL_STEPS[this.sim.tutorialStep] ?? EARTH_TUTORIAL_STEPS[0];
      this.tutorialStepPill.textContent = `Tutorial · Step ${step.id + 1} of 4`;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      const highlightEl = document.getElementById(step.sectionId);
      highlightEl?.classList.add('highlight-step');
    }
  }
}
