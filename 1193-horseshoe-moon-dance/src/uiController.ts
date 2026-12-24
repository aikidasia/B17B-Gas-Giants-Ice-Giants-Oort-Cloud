import type { AudioManager } from '@pillowfort/web-kit/audio';
import { saveState } from '@pillowfort/web-kit/platform';
import { CONCEPT_POPUPS, GLOSSARY_ORDER, TUTORIAL_STEPS } from './education';
import { OrbitalSimulation } from './orbitalSim';
import type { ConceptId, MoonId, OrbitLostReason } from './types';

const STORAGE_KEY = 'horseshoe_moon_dance_v1';

export class UIController {
  private sim: OrbitalSimulation;
  private audio: AudioManager;
  private audioStarted = false;
  private lastBannerText = '';
  private bannerTimer = 0;

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private alertBanner = document.getElementById('alert-banner')!;
  private tutorialCard = document.getElementById('tutorial-card')!;
  private conceptModal = document.getElementById('concept-modal')!;
  private glossaryModal = document.getElementById('glossary-modal')!;
  private gameoverModal = document.getElementById('gameover-modal')!;

  private statYears = document.getElementById('stat-years')!;
  private statSwaps = document.getElementById('stat-swaps')!;
  private statEnergyText = document.getElementById('stat-energy-text')!;
  private energyBarFill = document.getElementById('energy-bar-fill')!;
  private laneStatusText = document.getElementById('lane-status-text')!;

  private massSlider = document.getElementById('mass-ratio-slider') as HTMLInputElement;
  private massReadout = document.getElementById('mass-ratio-readout')!;
  private selectedMoonBadge = document.getElementById('selected-moon-badge')!;
  private btnSelectJanus = document.getElementById('btn-select-janus')!;
  private btnSelectEpimetheus = document.getElementById('btn-select-epimetheus')!;
  private btnNudgeIn = document.getElementById('btn-nudge-in') as HTMLButtonElement;
  private btnNudgeOut = document.getElementById('btn-nudge-out') as HTMLButtonElement;
  private btnNudgeStabilize = document.getElementById('btn-nudge-stabilize') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute')!;
  private nudgeHintLine = document.getElementById('nudge-hint-line')!;

  private speedButtons: Record<number, HTMLElement> = {
    0: document.getElementById('btn-speed-0')!,
    1: document.getElementById('btn-speed-1')!,
    2: document.getElementById('btn-speed-2')!,
    4: document.getElementById('btn-speed-4')!,
  };

  constructor(sim: OrbitalSimulation, audio: AudioManager) {
    this.sim = sim;
    this.audio = audio;

    this.populateGlossary();
    this.bindControls();
    this.bindSimEvents();
    this.adaptTouchCopy();
    this.syncUI();
  }

  public unlockAudio(): void {
    this.audio.unlock();
    if (!this.audioStarted) {
      this.audioStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  private playClick(): void {
    this.unlockAudio();
    this.audio.playSfx('click', { volume: 0.45, minGapMs: 40 });
  }

  private adaptTouchCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.nudgeHintLine.textContent =
        'Tip: Drag directly from a moon to aim a nudge, or tap buttons.';
    }
  }

  private populateGlossary(): void {
    const list = document.getElementById('glossary-list')!;
    list.innerHTML = GLOSSARY_ORDER.map((id) => {
      const c = CONCEPT_POPUPS[id];
      return `
        <div class="glossary-item">
          <div class="glossary-term">${c.glossaryTerm}</div>
          <div class="glossary-def">${c.glossaryShort}</div>
        </div>
      `;
    }).join('');
  }

  private bindControls(): void {
    // Title screen buttons
    document.getElementById('btn-start-game')!.addEventListener('click', () => {
      this.playClick();
      this.startGame(true);
    });

    document.getElementById('btn-start-sandbox')!.addEventListener('click', () => {
      this.playClick();
      this.startGame(false);
    });

    // Tutorial wizard buttons
    document.getElementById('btn-tut-next')!.addEventListener('click', () => {
      this.playClick();
      if (this.sim.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.sim.tutorialStep += 1;
      } else {
        this.sim.tutorialStep = -1;
      }
      this.syncUI();
    });

    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.playClick();
      this.sim.tutorialStep = -1;
      this.syncUI();
    });

    // Concept pop-up close
    document.getElementById('btn-concept-close')!.addEventListener('click', () => {
      this.playClick();
      this.sim.dismissConcept();
      this.syncUI();
    });

    // Glossary modal
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.playClick();
      this.sim.pausedForModal = true;
      this.glossaryModal.classList.remove('hidden');
    });

    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.playClick();
      this.glossaryModal.classList.add('hidden');
      if (!this.sim.activeConcept) {
        this.sim.pausedForModal = false;
      }
    });

    // Speed buttons
    for (const scale of [0, 1, 2, 4]) {
      this.speedButtons[scale].addEventListener('click', () => {
        this.playClick();
        this.sim.setTimeScale(scale);
        this.syncUI();
      });
    }

    // Mute toggle
    this.btnMute.addEventListener('click', () => {
      this.unlockAudio();
      this.audio.toggleMute();
      this.syncMuteLabel();
    });

    // Mass ratio slider & presets
    this.massSlider.addEventListener('input', () => {
      this.unlockAudio();
      this.sim.setMassRatio(parseFloat(this.massSlider.value), false);
      this.syncUI();
    });

    this.massSlider.addEventListener('change', () => {
      this.playClick();
      this.sim.setMassRatio(parseFloat(this.massSlider.value), true);
      this.syncUI();
    });

    document.querySelectorAll<HTMLButtonElement>('[data-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.playClick();
        const ratio = parseFloat(btn.dataset.ratio || '4');
        this.sim.setMassRatio(ratio, true);
        this.syncUI();
      });
    });

    // Moon selection & Nudge buttons
    this.btnSelectJanus.addEventListener('click', () => {
      this.playClick();
      this.sim.selectMoon('janus');
      this.syncUI();
    });

    this.btnSelectEpimetheus.addEventListener('click', () => {
      this.playClick();
      this.sim.selectMoon('epimetheus');
      this.syncUI();
    });

    this.btnNudgeIn.addEventListener('click', () => {
      this.unlockAudio();
      this.sim.applyDirectionalNudge(this.sim.selectedMoon, -0.075);
      this.syncUI();
    });

    this.btnNudgeOut.addEventListener('click', () => {
      this.unlockAudio();
      this.sim.applyDirectionalNudge(this.sim.selectedMoon, 0.075);
      this.syncUI();
    });

    this.btnNudgeStabilize.addEventListener('click', () => {
      this.unlockAudio();
      this.sim.applyStabilizeNudge(this.sim.selectedMoon);
      this.syncUI();
    });

    // Game Over Retry
    document.getElementById('btn-retry-game')!.addEventListener('click', () => {
      this.playClick();
      this.gameoverModal.classList.add('hidden');
      this.sim.reset('playing', true);
      this.sim.tutorialStep = -1;
      this.syncUI();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.playClick();
        this.startGame(true);
        return;
      }
      if (this.sim.screen === 'gameover' && (e.key === 'Enter' || e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        this.playClick();
        this.gameoverModal.classList.add('hidden');
        this.sim.reset('playing', true);
        this.syncUI();
        return;
      }
      if (this.sim.screen !== 'playing') return;

      if (this.sim.activeConcept && (e.key === 'Enter' || e.key === 'Escape')) {
        this.sim.dismissConcept();
        this.syncUI();
        return;
      }

      if (this.sim.pausedForModal) return;

      if (e.key === '1') this.sim.setTimeScale(1);
      else if (e.key === '2') this.sim.setTimeScale(2);
      else if (e.key === '3' || e.key === '4') this.sim.setTimeScale(4);
      else if (e.key === '0' || e.key === 'p' || e.key === 'P') {
        this.sim.setTimeScale(this.sim.timeScale === 0 ? 1 : 0);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        this.sim.selectMoon(this.sim.selectedMoon === 'janus' ? 'epimetheus' : 'janus');
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.unlockAudio();
        this.sim.applyDirectionalNudge(this.sim.selectedMoon, 0.075);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.unlockAudio();
        this.sim.applyDirectionalNudge(this.sim.selectedMoon, -0.075);
      } else if (e.key === ' ') {
        e.preventDefault();
        this.unlockAudio();
        this.sim.applyStabilizeNudge(this.sim.selectedMoon);
      }
      this.syncUI();
    });
  }

  private bindSimEvents(): void {
    this.sim.on('swap', (swaps: number, energyGain: number) => {
      this.audio.playSfx('swap', { volume: 0.65 });
      this.showBanner(`Clean Lane Swap #${swaps}! +${energyGain} Orbital Energy`, true, 2.4);
      void saveState(STORAGE_KEY, { bestSwaps: this.sim.bestSwaps });
    });

    this.sim.on('asteroidWarning', (targetMoon: MoonId) => {
      this.audio.playSfx('alert', { volume: 0.6 });
      const name = targetMoon === 'janus' ? 'Janus' : 'Epimetheus';
      this.showBanner(`WARNING: Rogue Asteroid approaching ${name}!`, false, 3.6);
    });

    this.sim.on('asteroidImpact', (targetMoon: MoonId) => {
      this.audio.playSfx('impact', { volume: 0.7 });
      const name = targetMoon === 'janus' ? 'Janus' : 'Epimetheus';
      this.showBanner(`${name} knocked off course! Use Orbital Energy to nudge it back!`, false, 3.5);
      navigator.vibrate?.(25);
    });

    this.sim.on('nudge', () => {
      this.audio.playSfx('nudge', { volume: 0.6, minGapMs: 80 });
      navigator.vibrate?.(12);
    });

    this.sim.on('concept', (conceptId: ConceptId) => {
      this.openConceptModal(conceptId);
    });

    this.sim.on('orbitLost', (reason: OrbitLostReason, moonName: string) => {
      this.audio.playSfx('lost', { volume: 0.7 });
      this.openGameOverModal(reason, moonName);
      void saveState(STORAGE_KEY, { bestSwaps: this.sim.bestSwaps });
    });

    this.sim.on('stateChanged', () => {
      this.syncUI();
    });
  }

  public startGame(withTutorial: boolean): void {
    this.unlockAudio();
    this.titleOverlay.classList.add('hidden');
    this.gameoverModal.classList.add('hidden');
    this.sim.reset('playing', !withTutorial);
    this.sim.tutorialStep = withTutorial ? 0 : -1;
    this.syncUI();
  }

  private showBanner(text: string, isSwap: boolean, durationSec: number): void {
    this.lastBannerText = text;
    this.bannerTimer = durationSec;
    this.alertBanner.textContent = text;
    this.alertBanner.classList.toggle('swap-banner', isSwap);
    this.alertBanner.classList.remove('hidden');
  }

  private openConceptModal(conceptId: ConceptId): void {
    const data = CONCEPT_POPUPS[conceptId];
    document.getElementById('concept-tag')!.textContent = data.tag;
    document.getElementById('concept-title')!.textContent = data.title;
    document.getElementById('concept-body')!.textContent = data.body;
    document.getElementById('concept-fact')!.textContent = data.fact;
    this.conceptModal.classList.remove('hidden');
  }

  private openGameOverModal(reason: OrbitLostReason, moonName: string): void {
    const titleEl = document.getElementById('gameover-title')!;
    const reasonEl = document.getElementById('gameover-reason')!;
    const tipEl = document.getElementById('gameover-tip')!;

    if (reason === 'collision') {
      titleEl.textContent = 'Moons Collided!';
      reasonEl.textContent =
        'Janus and Epimetheus approached each other too fast after a gravitational perturbation and crossed inside their safe swap distance.';
      tipEl.textContent =
        'Choreographer Tip: After a rogue asteroid strikes, spend Orbital Energy to nudge the knocked moon back onto its glowing horseshoe corridor before the next 4-year swap!';
    } else {
      titleEl.textContent = `${moonName} Drifted Out of Resonance!`;
      reasonEl.textContent = `${moonName} drifted too far outside Saturn's shared co-orbital horseshoe zone, breaking the 1:1 orbital dance.`;
      tipEl.textContent =
        'Choreographer Tip: Watch for the pulsing warning ring and green ideal-track dot on a perturbed moon—use Stabilize or drag toward the dot!';
    }

    document.getElementById('go-years')!.textContent = this.sim.simYears.toFixed(1);
    document.getElementById('go-swaps')!.textContent = String(this.sim.cleanSwaps);
    document.getElementById('go-best')!.textContent = String(this.sim.bestSwaps);
    this.gameoverModal.classList.remove('hidden');
  }

  private syncMuteLabel(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    this.btnMute.classList.toggle('active', !muted);
  }

  public tickFrame(dt: number): void {
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0 && !this.sim.asteroid.active) {
        this.alertBanner.classList.add('hidden');
        this.lastBannerText = '';
      }
    }

    if (this.sim.screen === 'playing') {
      this.statYears.textContent = this.sim.simYears.toFixed(1);
      this.statSwaps.textContent = String(this.sim.cleanSwaps);
      const energyInt = Math.floor(this.sim.energy);
      this.statEnergyText.textContent = `${energyInt} / ${this.sim.maxEnergy}`;
      this.energyBarFill.style.width = `${(this.sim.energy / this.sim.maxEnergy) * 100}%`;

      const janusInner = this.sim.janus.dr < this.sim.epimetheus.dr;
      this.laneStatusText.textContent = janusInner
        ? 'Janus Inner · Epimetheus Outer'
        : 'Epimetheus Inner · Janus Outer';

      this.btnNudgeIn.disabled = this.sim.energy < 12;
      this.btnNudgeOut.disabled = this.sim.energy < 12;
      this.btnNudgeStabilize.disabled = this.sim.energy < 18;
    }
  }

  public syncUI(): void {
    const isPlaying = this.sim.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', this.sim.screen !== 'title');
    this.hudTop.classList.toggle('hidden', !isPlaying);
    this.hudBottom.classList.toggle('hidden', !isPlaying || this.sim.tutorialStep >= 0);

    // Tutorial card
    if (isPlaying && this.sim.tutorialStep >= 0 && this.sim.tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[this.sim.tutorialStep];
      document.getElementById('tut-step-badge')!.textContent = step.badge;
      document.getElementById('tut-title')!.textContent = step.title;
      document.getElementById('tut-body')!.textContent = step.body;
      document.getElementById('tut-hint')!.textContent = step.hint;
      document.getElementById('btn-tut-next')!.textContent = step.cta;
      this.tutorialCard.classList.remove('hidden');
    } else {
      this.tutorialCard.classList.add('hidden');
    }

    // Concept modal
    if (!this.sim.activeConcept) {
      this.conceptModal.classList.add('hidden');
    }

    // Speed buttons
    for (const scale of [0, 1, 2, 4]) {
      this.speedButtons[scale].classList.toggle('active', this.sim.timeScale === scale);
    }

    // Mass ratio slider & presets
    this.massSlider.value = String(this.sim.massRatio);
    this.massReadout.textContent = `${this.sim.massRatio.toFixed(1)} : 1`;
    document.querySelectorAll<HTMLButtonElement>('[data-ratio]').forEach((btn) => {
      const r = parseFloat(btn.dataset.ratio || '4');
      btn.classList.toggle('active', Math.abs(r - this.sim.massRatio) < 0.05);
    });

    // Selected moon buttons
    const targetName = this.sim.selectedMoon === 'janus' ? 'Janus' : 'Epimetheus';
    this.selectedMoonBadge.textContent = `Target: ${targetName}`;
    this.selectedMoonBadge.style.color =
      this.sim.selectedMoon === 'janus' ? 'var(--cyan)' : 'var(--gold)';
    this.btnSelectJanus.classList.toggle('active', this.sim.selectedMoon === 'janus');
    this.btnSelectEpimetheus.classList.toggle('active', this.sim.selectedMoon === 'epimetheus');

    this.syncMuteLabel();
  }
}
