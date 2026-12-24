import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  CONCEPT_CARDS,
  formatPressure,
  formatTemp,
  GLOSSARY_ENTRIES,
  MOLECULE_ORDER,
  MOLECULES,
  sliderToPressBar,
  sliderToTempK,
  WORLDS
} from '../data/solarData';
import { WeatherRadarScene } from '../scenes/WeatherRadarScene';
import {
  GameHandle,
  GameStateSnapshot,
  HostExpression,
  MoleculeId,
  SaveData,
  WorldSpec
} from '../types';
import { getPhaseZone, PhaseDiagramRenderer } from './phaseDiagram';

const SAVE_KEY = 'planetary_weather_desk_v1';

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  unlockedWorlds: 1,
  completedShifts: 0,
  seenConcepts: []
};

export class GameController {
  private radarScene: WeatherRadarScene;
  private diagram: PhaseDiagramRenderer;
  private audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.68,
    muteStorageKey: 'pwd_muted_v1',
    defaultSfxMinGapMs: 45
  });

  private saveData: SaveData = { ...DEFAULT_SAVE };
  private audioLoaded = false;
  private audioStarted = false;

  // Core game state
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private score = 0;
  private lives = 3;
  private streak = 0;
  private bestStreak = 0;
  private worldIndex = 0;
  private selectedMolecule: MoleculeId | null = null;
  private tempPct = 50;
  private pressPct = 50;
  private timeRemaining = 45;
  private elapsedSec = 0;
  private forecastsCorrect = 0;
  private forecastsAttempted = 0;

  // Tutorial state (steps 1..4 on Earth)
  private tutorialActive = false;
  private tutorialStep = 0;

  // Pressure spike scheduling
  private spikesRemaining = 0;
  private nextSpikeAt = 0;
  private spikeActive = false;
  private spikeTimer = 0;
  private spikeDriftDir = 1;

  // UI modal / toast state
  private modalOpen = false;
  private waitingForNextWorld = false;
  private wasLockedIn = false;

  // DOM references
  private elTitleOverlay = document.getElementById('title-overlay')!;
  private elConceptOverlay = document.getElementById('concept-overlay')!;
  private elGlossaryOverlay = document.getElementById('glossary-overlay')!;
  private elSummaryOverlay = document.getElementById('summary-overlay')!;
  private elResultToast = document.getElementById('result-toast')!;
  private elTutorialBanner = document.getElementById('tutorial-banner')!;
  private elSpikeAlert = document.getElementById('spike-alert')!;

  private elHudWorld = document.getElementById('hud-world')!;
  private elHudTimer = document.getElementById('hud-timer')!;
  private elHudScore = document.getElementById('hud-score')!;
  private elHudStreak = document.getElementById('hud-streak')!;

  private elWorldName = document.getElementById('world-name')!;
  private elWorldTag = document.getElementById('world-tag')!;
  private elWorldPhenom = document.getElementById('world-phenomenon')!;
  private elTelePress = document.getElementById('tele-pressure')!;
  private elTeleTemp = document.getElementById('tele-temp')!;
  private elHostText = document.getElementById('host-text')!;
  private elHostSprite = document.getElementById('host-sprite')!;
  private elTickerText = document.getElementById('ticker-text')!;

  private elMoleculeGrid = document.getElementById('molecule-grid')!;
  private elStatusMol = document.getElementById('status-molecule')!;
  private elStatusPhase = document.getElementById('status-phase')!;
  private elStatusLock = document.getElementById('status-lock')!;
  private elDiagramHint = document.getElementById('diagram-hint')!;

  private elSliderPress = document.getElementById('slider-pressure') as HTMLInputElement;
  private elSliderTemp = document.getElementById('slider-temp') as HTMLInputElement;
  private elValPress = document.getElementById('val-pressure')!;
  private elValTemp = document.getElementById('val-temp')!;
  private elCardPress = document.getElementById('card-pressure')!;
  private elCardTemp = document.getElementById('card-temp')!;

  private elBroadcastBtn = document.getElementById('broadcast-btn') as HTMLButtonElement;
  private elMuteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

  private elSecMolecules = document.getElementById('sec-molecules')!;
  private elSecDiagram = document.getElementById('sec-diagram')!;
  private elSecGauges = document.getElementById('sec-gauges')!;

  private molButtons: Map<MoleculeId, HTMLButtonElement> = new Map();
  private rafId = 0;
  private lastFrameMs = 0;

  constructor(radarScene: WeatherRadarScene) {
    this.radarScene = radarScene;

    const phaseCanvas = document.getElementById('phase-canvas') as HTMLCanvasElement;
    this.diagram = new PhaseDiagramRenderer(phaseCanvas, (p, t) => {
      if (this.screen !== 'playing' || this.modalOpen || this.waitingForNextWorld) return;
      this.setGauges(p, t);
    });

    document.body.classList.add('screen-title');
    this.buildMoleculeButtons();
    this.buildGlossary();
    this.bindUIEvents();
    this.loadPersistence();
    this.preloadAudio();
    this.refreshUI();
    this.startLoop();
  }

  private async loadPersistence(): Promise<void> {
    try {
      const loaded = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
      this.saveData = { ...DEFAULT_SAVE, ...loaded };
    } catch {
      this.saveData = { ...DEFAULT_SAVE };
    }
  }

  private async persist(): Promise<void> {
    try {
      await saveState(SAVE_KEY, this.saveData);
    } catch {
      // ignore storage errors
    }
  }

  private preloadAudio(): void {
    this.audio
      .load({
        bgm: 'assets/audio/weather_desk_bgm.mp3',
        click: 'assets/audio/sfx_click.wav',
        tick: 'assets/audio/sfx_tick.wav',
        select: 'assets/audio/sfx_select.wav',
        success: 'assets/audio/sfx_success.wav',
        error: 'assets/audio/sfx_error.wav',
        spike: 'assets/audio/sfx_spike.wav',
        victory: 'assets/audio/sfx_victory.wav',
        lock: 'assets/audio/sfx_lock.wav'
      })
      .then(() => {
        this.audioLoaded = true;
        if (this.audioStarted && !this.audio.isMuted()) {
          this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
        }
      })
      .catch(() => {
        // audio optional fallback
      });
  }

  private ensureAudioUnlocked(): void {
    this.audio.unlock();
    if (!this.audioStarted) {
      this.audioStarted = true;
      if (this.audioLoaded && !this.audio.isMuted()) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 500 });
      }
    }
    this.updateMuteLabel();
  }

  private updateMuteLabel(): void {
    this.elMuteBtn.textContent = this.audio.isMuted() ? 'MUTE' : 'SFX';
  }

  private buildMoleculeButtons(): void {
    this.elMoleculeGrid.innerHTML = '';
    for (const id of MOLECULE_ORDER) {
      const m = MOLECULES[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mol-btn';
      btn.dataset.mol = id;
      btn.innerHTML = `<span class="mol-formula">${m.formula}</span><span class="mol-name">${m.shortName}</span>`;
      btn.addEventListener('click', () => {
        this.ensureAudioUnlocked();
        this.selectMolecule(id);
      });
      this.elMoleculeGrid.appendChild(btn);
      this.molButtons.set(id, btn);
    }
  }

  private buildGlossary(): void {
    const list = document.getElementById('glossary-list')!;
    list.innerHTML = GLOSSARY_ENTRIES.map(
      (g) => `<div class="glossary-item"><strong>${g.term}</strong><p>${g.def}</p></div>`
    ).join('');
  }

  private bindUIEvents(): void {
    // Title screen Start buttons
    document.getElementById('btn-start-shift')!.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('click');
      this.startShift(false);
    });

    document.getElementById('btn-start-skip-tut')!.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('click');
      this.startShift(true);
    });

    // Sliders
    this.elSliderPress.addEventListener('input', () => {
      this.ensureAudioUnlocked();
      this.setGauges(parseFloat(this.elSliderPress.value), this.tempPct);
    });

    this.elSliderTemp.addEventListener('input', () => {
      this.ensureAudioUnlocked();
      this.setGauges(this.pressPct, parseFloat(this.elSliderTemp.value));
    });

    // Broadcast Forecast button
    this.elBroadcastBtn.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.submitForecast();
    });

    // Tutorial skip
    document.getElementById('tut-skip-btn')!.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('click');
      this.tutorialActive = false;
      this.tutorialStep = 0;
      this.elTutorialBanner.classList.remove('active');
      this.clearTutorialHighlights();
      this.refreshUI();
    });

    // Concept modal OK
    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('click');
      this.dismissModal();
    });

    // Next world button on result toast
    document.getElementById('btn-next-world')!.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('click');
      this.nextWorld();
    });

    // Glossary open/close
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('click');
      this.modalOpen = true;
      this.elGlossaryOverlay.classList.remove('hidden');
    });

    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('click');
      this.elGlossaryOverlay.classList.add('hidden');
      this.modalOpen = !this.elConceptOverlay.classList.contains('hidden');
    });

    // Mute toggle
    this.elMuteBtn.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.toggleMute();
      if (!this.audio.isMuted() && this.audioLoaded) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 300 });
      }
      this.updateMuteLabel();
    });

    // Play again button
    document.getElementById('btn-play-again')!.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('click');
      this.startShift(true);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.ensureAudioUnlocked();
        this.startShift(false);
        return;
      }
      if (this.modalOpen && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        e.preventDefault();
        this.dismissModal();
        return;
      }
      if (this.waitingForNextWorld && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.nextWorld();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key >= '1' && e.key <= '6') {
        const idx = parseInt(e.key, 10) - 1;
        if (MOLECULE_ORDER[idx]) {
          this.ensureAudioUnlocked();
          this.selectMolecule(MOLECULE_ORDER[idx]);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.setGauges(Math.min(100, this.pressPct + 2.5), this.tempPct);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.setGauges(Math.max(0, this.pressPct - 2.5), this.tempPct);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.setGauges(this.pressPct, Math.min(100, this.tempPct + 2.5));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.setGauges(this.pressPct, Math.max(0, this.tempPct - 2.5));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.submitForecast();
      }
    });

    // Re-align Phaser radar globe on window resize
    window.addEventListener('resize', () => {
      this.radarScene.updateLayout();
      this.diagram.resize();
    });
  }

  public startShift(skipTutorial = false): void {
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.bestStreak = 0;
    this.forecastsCorrect = 0;
    this.forecastsAttempted = 0;
    this.worldIndex = 0;
    this.tutorialActive = !skipTutorial;
    this.tutorialStep = skipTutorial ? 0 : 1;

    this.elTitleOverlay.classList.add('hidden');
    document.body.classList.remove('screen-title');
    this.elSummaryOverlay.classList.add('hidden');
    this.elResultToast.classList.remove('active');
    this.elGlossaryOverlay.classList.add('hidden');
    this.elConceptOverlay.classList.add('hidden');
    this.modalOpen = false;
    this.waitingForNextWorld = false;

    this.loadWorld(0, !skipTutorial);
    requestAnimationFrame(() => this.radarScene.updateLayout());
  }

  private get currentWorld(): WorldSpec {
    return WORLDS[this.worldIndex] || WORLDS[0];
  }

  private loadWorld(index: number, showInitialConcept = true): void {
    this.worldIndex = index;
    const world = this.currentWorld;

    this.selectedMolecule = null;
    this.tempPct = world.startTempPct;
    this.pressPct = world.startPressPct;
    this.timeRemaining = world.deadlineSec;
    this.waitingForNextWorld = false;
    this.wasLockedIn = false;

    // Schedule sudden pressure spikes
    this.spikesRemaining = this.tutorialActive ? 0 : world.spikeCount;
    this.spikeActive = false;
    this.spikeTimer = 0;
    this.nextSpikeAt =
      this.spikesRemaining > 0 ? Math.max(8, world.deadlineSec * 0.25) : 9999;

    this.elSpikeAlert.classList.remove('active');
    this.elCardPress.classList.remove('spike-active');
    this.elResultToast.classList.remove('active');

    this.radarScene.setWorld(world);
    this.setHostExpression(1);
    this.elHostText.textContent = world.hostClue;
    this.elTickerText.textContent = world.tickerLine;

    if (this.tutorialActive && index === 0) {
      this.tutorialStep = 1;
      this.updateTutorialUI();
    } else {
      this.elTutorialBanner.classList.remove('active');
      this.clearTutorialHighlights();
    }

    // Trigger K-12 explanation dialogue automatically for new world concepts
    if (showInitialConcept && world.conceptCardId) {
      const card = CONCEPT_CARDS[world.conceptCardId];
      if (card) {
        this.openConceptCard(card.id);
      }
    }

    this.refreshUI();
  }

  private openConceptCard(cardId: string): void {
    const card = CONCEPT_CARDS[cardId];
    if (!card) return;
    this.modalOpen = true;
    document.getElementById('concept-badge')!.textContent = card.badge;
    document.getElementById('concept-title')!.textContent = card.title;
    document.getElementById('concept-body')!.textContent = card.body;
    document.getElementById('concept-vocab')!.textContent = card.vocab;
    const spr = document.getElementById('concept-host-sprite')!;
    spr.style.backgroundPosition = `${(card.expression / 3) * 100}% 0`;
    this.elConceptOverlay.classList.remove('hidden');

    if (!this.saveData.seenConcepts.includes(cardId)) {
      this.saveData.seenConcepts.push(cardId);
      this.persist();
    }
  }

  public dismissModal(): void {
    this.elConceptOverlay.classList.add('hidden');
    this.elGlossaryOverlay.classList.add('hidden');
    this.modalOpen = false;
    this.refreshUI();
  }

  public selectMolecule(id: MoleculeId): void {
    if (this.screen !== 'playing' || this.waitingForNextWorld) return;
    this.selectedMolecule = id;
    const isRight = id === this.currentWorld.moleculeId;

    this.audio.playSfx(isRight ? 'select' : 'click');

    if (isRight) {
      this.setHostExpression(1);
      this.elHostText.textContent = `${MOLECULES[id].name} matched! Now tune Pressure and Temperature into the glowing target condensation zone!`;
      if (this.tutorialActive && this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.updateTutorialUI();
      }
    } else {
      this.setHostExpression(0);
      this.elHostText.textContent = `Hmm, ${MOLECULES[id].name} won't rain at ${this.currentWorld.name}'s conditions (${this.currentWorld.cloudPressLabel}, ${this.currentWorld.cloudTempLabel}). Try another molecule!`;
    }

    this.checkLockInFeedback();
    this.refreshUI();
  }

  public setGauges(pressPct: number, tempPct: number): void {
    if (this.screen !== 'playing' || this.waitingForNextWorld) return;
    const prevP = this.pressPct;
    const prevT = this.tempPct;
    this.pressPct = Math.max(0, Math.min(100, pressPct));
    this.tempPct = Math.max(0, Math.min(100, tempPct));

    if (Math.abs(prevP - this.pressPct) >= 2 || Math.abs(prevT - this.tempPct) >= 2) {
      this.audio.playSfx('tick', { volume: 0.35, minGapMs: 70 });
    }

    // Advance tutorial step 2 -> 3 once player moves a slider with Water selected
    if (
      this.tutorialActive &&
      this.tutorialStep === 2 &&
      this.selectedMolecule === this.currentWorld.moleculeId
    ) {
      this.tutorialStep = 3;
      this.updateTutorialUI();
    }

    // Advance tutorial step 3 -> 4 when locked in!
    if (this.tutorialActive && this.tutorialStep === 3 && this.isLockedIn()) {
      this.tutorialStep = 4;
      this.updateTutorialUI();
    }

    this.checkLockInFeedback();
    this.refreshUI();
  }

  private checkLockInFeedback(): void {
    const locked = this.isLockedIn();
    if (locked && !this.wasLockedIn) {
      this.audio.playSfx('lock');
      if (this.spikeActive) {
        this.spikeActive = false;
        this.elSpikeAlert.classList.remove('active');
        this.elCardPress.classList.remove('spike-active');
        this.setHostExpression(3);
        this.elHostText.textContent = 'Pressure stabilized! Hit ON AIR: ISSUE FORECAST now!';
      }
    }
    this.wasLockedIn = locked;
  }

  private isLockedIn(): boolean {
    const world = this.currentWorld;
    if (this.selectedMolecule !== world.moleculeId) return false;
    const dx = this.tempPct - world.targetTempPct;
    const dy = this.pressPct - world.targetPressPct;
    return Math.hypot(dx, dy) <= world.tolerancePct;
  }

  private isPressureLocked(): boolean {
    const world = this.currentWorld;
    return (
      this.selectedMolecule === world.moleculeId &&
      Math.abs(this.pressPct - world.targetPressPct) <= world.tolerancePct
    );
  }

  private isTempLocked(): boolean {
    const world = this.currentWorld;
    return (
      this.selectedMolecule === world.moleculeId &&
      Math.abs(this.tempPct - world.targetTempPct) <= world.tolerancePct
    );
  }

  public submitForecast(): void {
    if (this.screen !== 'playing' || this.modalOpen || this.waitingForNextWorld) return;
    const world = this.currentWorld;

    if (!this.selectedMolecule) {
      this.audio.playSfx('error');
      this.setHostExpression(2);
      this.elHostText.textContent = 'Pick a condensable rain molecule first before going On Air!';
      return;
    }

    if (this.selectedMolecule !== world.moleculeId) {
      this.audio.playSfx('error');
      this.streak = 0;
      this.setHostExpression(2);
      this.elHostText.textContent = `Wrong molecule! Check ${world.name}'s clues: ${world.phenomenon}.`;
      this.refreshUI();
      return;
    }

    if (!this.isLockedIn()) {
      this.audio.playSfx('error');
      this.setHostExpression(2);
      this.elHostText.textContent =
        'Almost there! Adjust both Pressure and Temperature sliders until the crosshair sits inside the glowing Target Zone.';
      return;
    }

    // Accurate Forecast!
    this.forecastsAttempted += 1;
    this.forecastsCorrect += 1;
    this.streak += 1;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;

    const timeBonus = Math.round(this.timeRemaining * 15);
    const streakBonus = this.streak * 100;
    const roundPoints = 500 + timeBonus + streakBonus;
    this.score += roundPoints;

    this.audio.playSfx('success');
    this.radarScene.triggerSuccessBurst();
    this.setHostExpression(3);
    this.elHostText.textContent = world.successFact;

    if (this.tutorialActive) {
      this.tutorialActive = false;
      this.tutorialStep = 0;
      this.elTutorialBanner.classList.remove('active');
      this.clearTutorialHighlights();
    }

    this.showResultToast(
      true,
      `${world.name} FORECAST LIVE!`,
      world.successFact,
      `+${roundPoints} PTS  •  TIME BONUS +${timeBonus}  •  STREAK x${this.streak}`
    );
    this.refreshUI();
  }

  private handleDeadlineExpired(): void {
    const world = this.currentWorld;
    this.forecastsAttempted += 1;
    this.streak = 0;
    this.audio.playSfx('error');
    this.setHostExpression(2);

    this.showResultToast(
      false,
      `${world.name} DEADLINE MISSED`,
      `The forecast window closed! ${world.name}'s rain molecule is ${MOLECULES[world.moleculeId].name} (${MOLECULES[world.moleculeId].formula}) at ${world.cloudPressLabel}, ${world.cloudTempLabel}.`,
      `STREAK RESET • MOVING TO NEXT WORLD`
    );
    this.refreshUI();
  }

  private showResultToast(
    success: boolean,
    headline: string,
    fact: string,
    scoreLine: string
  ): void {
    this.waitingForNextWorld = true;
    this.elResultToast.classList.toggle('miss', !success);
    document.getElementById('result-headline')!.textContent = headline;
    document.getElementById('result-fact')!.textContent = fact;
    document.getElementById('result-score-row')!.textContent = scoreLine;
    const btn = document.getElementById('btn-next-world')!;
    btn.textContent =
      this.worldIndex >= WORLDS.length - 1 ? 'VIEW SHIFT SUMMARY →' : 'NEXT WORLD →';
    this.elResultToast.classList.add('active');
  }

  public nextWorld(): void {
    if (!this.waitingForNextWorld) return;
    this.elResultToast.classList.remove('active');
    this.waitingForNextWorld = false;

    if (this.worldIndex >= WORLDS.length - 1) {
      this.finishShift();
    } else {
      const nextIdx = this.worldIndex + 1;
      if (nextIdx + 1 > this.saveData.unlockedWorlds) {
        this.saveData.unlockedWorlds = nextIdx + 1;
      }
      this.loadWorld(nextIdx, true);
    }
  }

  private finishShift(): void {
    this.screen = 'gameover';
    this.audio.playSfx('victory');

    const acc =
      this.forecastsAttempted > 0
        ? Math.round((this.forecastsCorrect / this.forecastsAttempted) * 100)
        : 100;

    let rank = 'JUNIOR WEATHER TRAINEE';
    if (acc >= 95 && this.score >= 5500) rank = 'S+ CHIEF SOLAR METEOROLOGIST';
    else if (acc >= 75) rank = 'A LEAD PLANETARY FORECASTER';
    else if (acc >= 50) rank = 'B FIELD METEOROLOGIST';

    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
    }
    this.saveData.completedShifts += 1;
    this.persist();

    document.getElementById('summary-rank-badge')!.textContent = rank;
    document.getElementById('sum-score')!.textContent = String(this.score);
    document.getElementById('sum-acc')!.textContent = `${acc}%`;
    document.getElementById('sum-streak')!.textContent = String(this.bestStreak);
    document.getElementById('summary-sub')!.textContent =
      `You broadcasted ${this.forecastsCorrect}/${WORLDS.length} accurate planetary forecasts across the Solar System! Best Score: ${this.saveData.highScore}`;

    this.elSummaryOverlay.classList.remove('hidden');
    this.refreshUI();
  }

  private triggerPressureSpike(): void {
    this.spikesRemaining -= 1;
    this.spikeActive = true;
    this.spikeTimer = 5.5;
    this.spikeDriftDir = this.pressPct > 50 ? -1 : 1;

    // Jolt pressure gauge off-target!
    const jolt = this.spikeDriftDir * (24 + Math.random() * 10);
    this.pressPct = Math.max(4, Math.min(96, this.pressPct + jolt));

    this.audio.playSfx('spike');
    this.radarScene.triggerSpikeAlert();
    this.setHostExpression(2);
    this.elHostText.textContent =
      'Whoa! Sudden Pressure Spike! Storm turbulence knocked our barometer off-target—slide Pressure back into the zone!';
    this.elSpikeAlert.classList.add('active');
    this.elCardPress.classList.add('spike-active');
    this.wasLockedIn = false;
    this.refreshUI();
  }

  private updateTutorialUI(): void {
    this.clearTutorialHighlights();
    if (!this.tutorialActive) {
      this.elTutorialBanner.classList.remove('active');
      requestAnimationFrame(() => this.radarScene.updateLayout());
      return;
    }

    this.elTutorialBanner.classList.add('active');
    requestAnimationFrame(() => this.radarScene.updateLayout());
    const badge = document.getElementById('tut-step-badge')!;
    const copy = document.getElementById('tut-copy')!;

    if (this.tutorialStep === 1) {
      badge.textContent = 'TUTORIAL 1/4';
      copy.innerHTML =
        'Step 1: Select <strong>Water (H2O)</strong> in the Rain Molecule panel to load Earth\'s Phase Diagram.';
      this.elSecMolecules.classList.add('tutorial-focus');
    } else if (this.tutorialStep === 2) {
      badge.textContent = 'TUTORIAL 2/4';
      copy.innerHTML =
        'Step 2: Great! Look at the <strong>Phase Diagram</strong>—drag the <strong>Pressure</strong> &amp; <strong>Temperature</strong> sliders (or tap the chart) toward the pulsing Target Zone.';
      this.elSecDiagram.classList.add('tutorial-focus');
      this.elSecGauges.classList.add('tutorial-focus');
    } else if (this.tutorialStep === 3) {
      badge.textContent = 'TUTORIAL 3/4';
      copy.innerHTML =
        'Step 3: Keep tuning until the white probe dot sits inside the glowing <strong>Target Zone</strong> and turns emerald green!';
      this.elSecGauges.classList.add('tutorial-focus');
    } else if (this.tutorialStep === 4) {
      badge.textContent = 'TUTORIAL 4/4';
      copy.innerHTML =
        'Step 4: Locked in! Click <strong>ON AIR: ISSUE FORECAST</strong> to broadcast Earth\'s weather report!';
    }
  }

  private clearTutorialHighlights(): void {
    this.elSecMolecules.classList.remove('tutorial-focus');
    this.elSecDiagram.classList.remove('tutorial-focus');
    this.elSecGauges.classList.remove('tutorial-focus');
  }

  private setHostExpression(expr: HostExpression): void {
    // Avatar width adapts via CSS, use percentage background-position cleanly:
    // 4 frames => 0%, 33.333%, 66.666%, 100%
    const pct = (expr / 3) * 100;
    this.elHostSprite.style.backgroundPosition = `${pct}% 0`;
  }

  public step(dt: number): void {
    this.elapsedSec += dt;

    if (
      this.screen === 'playing' &&
      !this.paused &&
      !this.modalOpen &&
      !this.waitingForNextWorld
    ) {
      // Tutorial pauses the countdown so students can learn stress-free
      if (!this.tutorialActive) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);

        // Trigger scheduled sudden pressure spikes
        const elapsedRound = this.currentWorld.deadlineSec - this.timeRemaining;
        if (this.spikesRemaining > 0 && elapsedRound >= this.nextSpikeAt) {
          this.triggerPressureSpike();
          this.nextSpikeAt = elapsedRound + 14;
        }

        // Brief turbulence drift during an active pressure spike
        if (this.spikeActive) {
          this.spikeTimer -= dt;
          if (this.spikeTimer <= 0) {
            this.spikeActive = false;
            this.elSpikeAlert.classList.remove('active');
            this.elCardPress.classList.remove('spike-active');
          }
        }

        if (this.timeRemaining <= 0) {
          this.handleDeadlineExpired();
        }
      }
    }

    this.renderFrame();
  }

  private renderFrame(): void {
    // Update timer display smoothly
    const tCeil = Math.ceil(this.timeRemaining);
    this.elHudTimer.textContent = this.tutorialActive ? 'TUT' : `${tCeil}s`;
    this.elHudTimer.classList.toggle('timer-warn', !this.tutorialActive && tCeil <= 15 && tCeil > 7);
    this.elHudTimer.classList.toggle('timer-crit', !this.tutorialActive && tCeil <= 7);

    // Render interactive Phase Diagram canvas
    const mol = this.selectedMolecule ? MOLECULES[this.selectedMolecule] : null;
    this.diagram.render({
      molecule: mol,
      world: this.currentWorld,
      tempPct: this.tempPct,
      pressPct: this.pressPct,
      isMoleculeCorrect: this.selectedMolecule === this.currentWorld.moleculeId,
      isLockedIn: this.isLockedIn(),
      spikeActive: this.spikeActive,
      timeSec: this.elapsedSec
    });
  }

  private refreshUI(): void {
    const world = this.currentWorld;
    const mol = this.selectedMolecule ? MOLECULES[this.selectedMolecule] : null;
    const isMolRight = this.selectedMolecule === world.moleculeId;
    const locked = this.isLockedIn();

    this.elHudWorld.textContent = `${this.worldIndex + 1}/${WORLDS.length}`;
    this.elHudScore.textContent = String(this.score);
    this.elHudStreak.textContent = String(this.streak);

    this.elWorldName.textContent = world.name;
    this.elWorldTag.textContent = world.subtitle;
    this.elWorldPhenom.textContent = world.phenomenon;
    this.elTelePress.textContent = world.cloudPressLabel;
    this.elTeleTemp.textContent = world.cloudTempLabel;

    // Molecule buttons state
    for (const [id, btn] of this.molButtons) {
      btn.classList.toggle('selected', id === this.selectedMolecule && !isMolRight);
      btn.classList.toggle('matched', id === this.selectedMolecule && isMolRight);
    }

    // Molecule status badge
    if (!mol) {
      this.elStatusMol.textContent = 'Select Molecule';
      this.elStatusMol.className = 'sec-status';
    } else if (isMolRight) {
      this.elStatusMol.textContent = `✓ ${mol.name} Matched`;
      this.elStatusMol.className = 'sec-status ok';
    } else {
      this.elStatusMol.textContent = `✗ Wrong for ${world.name}`;
      this.elStatusMol.className = 'sec-status bad';
    }

    // Phase zone badge & gauge readouts
    this.elSliderPress.value = String(this.pressPct);
    this.elSliderTemp.value = String(this.tempPct);

    if (mol) {
      const zone = getPhaseZone(mol, this.tempPct, this.pressPct);
      this.elStatusPhase.textContent = `Phase: ${zone}`;
      this.elStatusPhase.className = 'sec-status ok';

      const bar = sliderToPressBar(mol, this.pressPct);
      const k = sliderToTempK(mol, this.tempPct);
      this.elValPress.textContent = formatPressure(bar);
      this.elValTemp.textContent = formatTemp(k);
      this.elDiagramHint.textContent = mol.kidSummary;
    } else {
      this.elStatusPhase.textContent = 'Zone: --';
      this.elStatusPhase.className = 'sec-status';
      this.elValPress.textContent = '-- bar';
      this.elValTemp.textContent = '-- K';
      this.elDiagramHint.textContent =
        'Pick a rain molecule above to view its Solid, Liquid, Gas, and Supercritical zones.';
    }

    this.elCardPress.classList.toggle('locked', this.isPressureLocked());
    this.elCardTemp.classList.toggle('locked', this.isTempLocked());

    if (locked) {
      this.elStatusLock.textContent = '✓ LOCKED ON TARGET';
      this.elStatusLock.className = 'sec-status ok';
    } else if (this.spikeActive) {
      this.elStatusLock.textContent = '⚠ PRESSURE SPIKE!';
      this.elStatusLock.className = 'sec-status bad';
    } else if (isMolRight) {
      this.elStatusLock.textContent = 'Align Crosshair';
      this.elStatusLock.className = 'sec-status warn';
    } else {
      this.elStatusLock.textContent = 'Match Molecule First';
      this.elStatusLock.className = 'sec-status';
    }

    this.elBroadcastBtn.classList.toggle('ready-glow', locked);
    this.elBroadcastBtn.textContent = locked
      ? '● ON AIR: BROADCAST FORECAST!'
      : 'ON AIR: ISSUE FORECAST';

    this.renderFrame();
  }

  private startLoop(): void {
    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.step(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public getHandle(): GameHandle {
    const self = this;
    return {
      get state(): GameStateSnapshot {
        return {
          screen: self.screen,
          score: self.score,
          lives: self.lives,
          streak: self.streak,
          bestStreak: self.bestStreak,
          worldIndex: self.worldIndex,
          worldId: self.currentWorld.id,
          selectedMolecule: self.selectedMolecule,
          tempPct: self.tempPct,
          pressPct: self.pressPct,
          timeRemaining: Number(self.timeRemaining.toFixed(2)),
          tutorialActive: self.tutorialActive,
          tutorialStep: self.tutorialStep,
          spikeActive: self.spikeActive,
          modalOpen: self.modalOpen,
          lockedIn: self.isLockedIn(),
          forecastsCorrect: self.forecastsCorrect,
          forecastsAttempted: self.forecastsAttempted,
          player: {
            x: self.tempPct,
            y: self.pressPct,
            ready: self.isLockedIn()
          }
        };
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
          self.radarScene.stepSimulation(dt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startShift(skipTutorial?: boolean): void {
        self.startShift(skipTutorial);
      },
      selectMolecule(id: MoleculeId): void {
        self.selectMolecule(id);
      },
      setGauges(pressPct: number, tempPct: number): void {
        self.setGauges(pressPct, tempPct);
      },
      submitForecast(): void {
        self.submitForecast();
      },
      dismissModal(): void {
        self.dismissModal();
      },
      nextWorld(): void {
        self.nextWorld();
      }
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.audio.dispose();
  }
}
