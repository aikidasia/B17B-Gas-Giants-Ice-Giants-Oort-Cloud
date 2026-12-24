import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { MISSIONS } from './missions';
import { PlanetCompositor } from './planetRenderer';
import { GLOSSARY, MISSION1_TUTORIAL_STEPS } from './tutorial';
import type {
  ChannelState,
  ColorMode,
  ConceptCard,
  FilterId,
  GameStateSnapshot,
  MissionConfig,
  PlanetId,
  SaveData,
  ScreenState,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestAccuracy: { jupiter: 0, uranus: 0, neptune: 0 },
  completedMissions: [],
  unlockedTrivia: [],
};

const MAX_OFFSET = 20;
const LOCK_POS_TOL = 2.4;
const LOCK_EXP_TOL = 0.08;

class CosmicChannelMixer {
  private audio = new LabAudio();
  private compositor = new PlanetCompositor();
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: ScreenState = 'title';
  private missionIndex = 0;
  private mode: ColorMode = 'true';
  private channels: ChannelState[] = [];
  private selectedChannelId: FilterId = 'red';
  private blinking = false;
  private showReticle = true;
  private overallAccuracy = 0;
  private score = 0;
  private tutorialStep = 0; // 0..3 active on Mission 1, -1 dismissed
  private shownConcepts = new Set<string>();
  private paused = false;

  // Drag-to-align state
  private dragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOrigOffX = 0;
  private dragOrigOffY = 0;

  // DOM references
  private topBar = document.getElementById('top-bar')!;
  private missionTabs = document.getElementById('mission-tabs')!;
  private modeTrueBtn = document.getElementById('mode-true-btn') as HTMLButtonElement;
  private modeFalseBtn = document.getElementById('mode-false-btn') as HTMLButtonElement;
  private modeHelpBtn = document.getElementById('mode-help-btn') as HTMLButtonElement;
  private accuracyValueEl = document.getElementById('accuracy-value')!;
  private scoreValueEl = document.getElementById('score-value')!;
  private triviaCountEl = document.getElementById('trivia-count')!;
  private triviaGalleryBtn = document.getElementById('trivia-gallery-btn') as HTMLButtonElement;
  private muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

  private workspaceEl = document.getElementById('workspace')!;
  private canvas = document.getElementById('planet-canvas') as HTMLCanvasElement;
  private vpTopHud = document.getElementById('vp-top-hud')!;
  private vpBottomHud = document.getElementById('vp-bottom-hud')!;
  private vpPlanetName = document.getElementById('vp-planet-name')!;
  private vpPlanetSub = document.getElementById('vp-planet-sub')!;
  private vpModeTag = document.getElementById('vp-mode-tag')!;
  private vpDragHint = document.getElementById('vp-drag-hint')!;
  private blinkBtn = document.getElementById('blink-btn') as HTMLButtonElement;
  private reticleBtn = document.getElementById('reticle-btn') as HTMLButtonElement;
  private resetMissionBtn = document.getElementById('reset-mission-btn') as HTMLButtonElement;

  private channelRack = document.getElementById('channel-rack')!;
  private rackObjective = document.getElementById('rack-objective')!;
  private rackHelpBtn = document.getElementById('rack-help-btn') as HTMLButtonElement;
  private channelList = document.getElementById('channel-list')!;
  private accuracyBarLabel = document.getElementById('accuracy-bar-label')!;
  private accuracyFill = document.getElementById('accuracy-fill')!;
  private calibrateBtn = document.getElementById('calibrate-btn') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutHint = document.getElementById('tut-hint')!;
  private tutNextBtn = document.getElementById('tut-next-btn') as HTMLButtonElement;
  private tutSkipBtn = document.getElementById('tut-skip-btn') as HTMLButtonElement;

  private titleOverlay = document.getElementById('title-overlay')!;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptTip = document.getElementById('concept-tip')!;
  private conceptCloseBtn = document.getElementById('concept-close-btn') as HTMLButtonElement;

  private resultModal = document.getElementById('result-modal')!;
  private resultBadge = document.getElementById('result-badge')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultAccuracy = document.getElementById('result-accuracy')!;
  private resultPoints = document.getElementById('result-points')!;
  private resultRating = document.getElementById('result-rating')!;
  private resultTriviaBox = document.getElementById('result-trivia-box')!;
  private resultTriviaImg = document.getElementById('result-trivia-img') as HTMLImageElement;
  private resultTriviaTitle = document.getElementById('result-trivia-title')!;
  private resultTriviaFacts = document.getElementById('result-trivia-facts')!;
  private resultTriviaNote = document.getElementById('result-trivia-note')!;
  private resultNudge = document.getElementById('result-nudge')!;
  private resultRetryBtn = document.getElementById('result-retry-btn') as HTMLButtonElement;
  private resultNextBtn = document.getElementById('result-next-btn') as HTMLButtonElement;

  private galleryModal = document.getElementById('gallery-modal')!;
  private galleryBadge = document.getElementById('gallery-badge')!;
  private galleryTitle = document.getElementById('gallery-title')!;
  private gallerySummary = document.getElementById('gallery-summary')!;
  private galleryGrid = document.getElementById('gallery-grid')!;
  private galleryCloseBtn = document.getElementById('gallery-close-btn') as HTMLButtonElement;
  private galleryRestartBtn = document.getElementById('gallery-restart-btn') as HTMLButtonElement;

  private lastRafTime = 0;
  private gamepadCooldown = 0;

  async init(): Promise<void> {
    await this.hydrateSave();
    this.audio.init().catch(() => {});
    this.bindEvents();
    this.workspaceEl.classList.add('title-mode');
    this.vpTopHud.classList.add('hidden');
    this.vpBottomHud.classList.add('hidden');
    this.loadMission(0, false);
    this.handleResize();
    this.exposeWindowGame();

    registerAutoSave(() => ({
      cosmic_channel_mixer_save: this.saveData,
      high_score: Math.max(this.saveData.highScore, this.score),
    }), { intervalMs: 10000 });

    this.lastRafTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>('cosmic_channel_mixer_save', DEFAULT_SAVE);
      const best = raw?.bestAccuracy ?? ({} as Record<PlanetId, number>);
      this.saveData = {
        schemaVersion: 1,
        highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
        bestAccuracy: {
          jupiter: Number.isFinite(best.jupiter) ? best.jupiter : 0,
          uranus: Number.isFinite(best.uranus) ? best.uranus : 0,
          neptune: Number.isFinite(best.neptune) ? best.neptune : 0,
        },
        completedMissions: Array.isArray(raw?.completedMissions) ? raw.completedMissions : [],
        unlockedTrivia: Array.isArray(raw?.unlockedTrivia) ? raw.unlockedTrivia : [],
      };
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }
    this.updateTriviaBadge();
  }

  private persistSave(): void {
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    saveState('cosmic_channel_mixer_save', this.saveData).catch(() => {});
    saveState('high_score', this.saveData.highScore).catch(() => {});
  }

  private getCurrentMission(): MissionConfig {
    return MISSIONS[this.missionIndex] ?? MISSIONS[0];
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    this.startBtn.addEventListener('click', () => this.startGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) this.startGame();
    });

    this.modeTrueBtn.addEventListener('click', () => this.setMode('true'));
    this.modeFalseBtn.addEventListener('click', () => this.setMode('false'));
    this.modeHelpBtn.addEventListener('click', () => {
      this.audio.playPopup();
      this.openConceptModal(this.mode === 'true' ? GLOSSARY.false_color : GLOSSARY.true_color);
    });

    this.rackHelpBtn.addEventListener('click', () => {
      this.audio.playPopup();
      this.openConceptModal(GLOSSARY.drift);
    });

    this.blinkBtn.addEventListener('click', () => this.toggleBlink());
    this.reticleBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.showReticle = !this.showReticle;
      this.reticleBtn.classList.toggle('active', this.showReticle);
    });
    this.resetMissionBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.loadMission(this.missionIndex, false);
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? 'Muted' : 'SFX On';
    });

    this.triviaGalleryBtn.addEventListener('click', () => {
      this.audio.playPopup();
      this.openGalleryModal(false);
    });

    this.calibrateBtn.addEventListener('click', () => this.submitCalibration());

    this.tutNextBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.advanceTutorial();
    });
    this.tutSkipBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.tutorialStep = -1;
      this.renderTutorial();
    });

    this.conceptCloseBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.conceptModal.classList.add('hidden');
    });

    this.resultRetryBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.resultModal.classList.add('hidden');
    });

    this.resultNextBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.resultModal.classList.add('hidden');
      if (this.missionIndex < MISSIONS.length - 1) {
        this.loadMission(this.missionIndex + 1, true);
      } else {
        this.screen = 'gameover';
        this.openGalleryModal(true);
      }
    });

    this.galleryCloseBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.galleryModal.classList.add('hidden');
      if (this.screen === 'gameover') {
        this.screen = 'playing';
      }
    });

    this.galleryRestartBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.galleryModal.classList.add('hidden');
      this.score = 0;
      this.scoreValueEl.textContent = '0';
      this.screen = 'playing';
      this.loadMission(0, false);
    });

    // Direct drag-to-align on planetary canvas
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing' || this.blinking) return;
      const ch = this.channels.find((c) => c.id === this.selectedChannelId);
      if (!ch || !ch.enabled) return;
      this.dragging = true;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragOrigOffX = ch.offsetX;
      this.dragOrigOffY = ch.offsetY;
      this.canvas.classList.add('dragging');
      this.canvas.setPointerCapture(e.pointerId);
      this.audio.unlockAndStartBgm();
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const ch = this.channels.find((c) => c.id === this.selectedChannelId);
      if (!ch) return;
      const rect = this.canvas.getBoundingClientRect();
      const drawSize = Math.min(rect.width, rect.height) * 0.8;
      const scale = 256 / Math.max(120, drawSize);
      const nx = Math.round(this.clamp(this.dragOrigOffX + (e.clientX - this.dragStartX) * scale, -MAX_OFFSET, MAX_OFFSET));
      const ny = Math.round(this.clamp(this.dragOrigOffY + (e.clientY - this.dragStartY) * scale, -MAX_OFFSET, MAX_OFFSET));
      if (nx !== ch.offsetX || ny !== ch.offsetY) {
        ch.offsetX = nx;
        ch.offsetY = ny;
        this.audio.playSliderTick();
        this.onChannelChanged(ch.id);
      }
    });

    const endDrag = () => {
      this.dragging = false;
      this.canvas.classList.remove('dragging');
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      if (!this.conceptModal.classList.contains('hidden') && (e.key === 'Escape' || e.key === 'Enter')) {
        this.conceptModal.classList.add('hidden');
        return;
      }
      if (e.key === 'b' || e.key === 'B') {
        this.toggleBlink();
      } else if (e.key === 'm' || e.key === 'M') {
        this.setMode(this.mode === 'true' ? 'false' : 'true');
      } else if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        const m = this.getCurrentMission();
        if (m.channels[idx]) {
          this.selectChannel(m.channels[idx].id);
        }
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        const ch = this.channels.find((c) => c.id === this.selectedChannelId);
        if (!ch || !ch.enabled) return;
        e.preventDefault();
        if (e.key === 'ArrowLeft') ch.offsetX = this.clamp(ch.offsetX - 1, -MAX_OFFSET, MAX_OFFSET);
        if (e.key === 'ArrowRight') ch.offsetX = this.clamp(ch.offsetX + 1, -MAX_OFFSET, MAX_OFFSET);
        if (e.key === 'ArrowUp') ch.offsetY = this.clamp(ch.offsetY - 1, -MAX_OFFSET, MAX_OFFSET);
        if (e.key === 'ArrowDown') ch.offsetY = this.clamp(ch.offsetY + 1, -MAX_OFFSET, MAX_OFFSET);
        this.audio.playSliderTick();
        this.onChannelChanged(ch.id);
      }
    });

    // Update drag hint for touch vs desktop
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.vpDragHint.textContent = 'Drag planet with finger to align channel';
    }
  }

  private startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.workspaceEl.classList.remove('title-mode');
    this.vpTopHud.classList.remove('hidden');
    this.vpBottomHud.classList.remove('hidden');
    this.topBar.classList.remove('hidden');
    this.channelRack.classList.remove('hidden');
    this.handleResize();
    this.tutorialStep = 0;
    this.renderTutorial();
  }

  loadMission(index: number, showConceptPopup = true): void {
    this.missionIndex = Math.max(0, Math.min(MISSIONS.length - 1, index));
    const mission = this.getCurrentMission();
    this.mode = mission.initialMode;
    this.blinking = false;
    this.blinkBtn.classList.remove('blinking');
    this.blinkBtn.textContent = 'Compare / Blink';

    this.channels = mission.channels.map((cfg) => ({
      id: cfg.id,
      enabled: true,
      offsetX: cfg.initialOffsetX,
      offsetY: cfg.initialOffsetY,
      exposure: cfg.initialExposure,
      locked: false,
      accuracy: 0,
    }));
    this.selectedChannelId = mission.channels[0].id;

    this.vpPlanetName.textContent = mission.planetName;
    this.vpPlanetSub.textContent = mission.subtitle;
    this.rackObjective.textContent = mission.objectiveText;

    this.renderMissionTabs();
    this.renderModeUI();
    this.buildChannelCards();
    this.recomputeAccuracy(false);

    if (this.missionIndex === 0 && this.screen === 'playing' && this.tutorialStep >= 0) {
      this.renderTutorial();
    } else {
      this.tutorialBanner.classList.add('hidden');
      this.clearTutorialHighlights();
    }

    if (showConceptPopup && this.screen === 'playing' && !this.shownConcepts.has(mission.introConcept.id)) {
      this.shownConcepts.add(mission.introConcept.id);
      this.audio.playPopup();
      this.openConceptModal(mission.introConcept);
    }
  }

  private renderMissionTabs(): void {
    this.missionTabs.innerHTML = '';
    MISSIONS.forEach((m, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mission-tab';
      if (idx === this.missionIndex) btn.classList.add('active');
      if (this.saveData.completedMissions.includes(m.id)) btn.classList.add('done');
      btn.textContent = `${idx + 1}. ${m.planetName}`;
      btn.addEventListener('click', () => {
        this.audio.playClick();
        this.loadMission(idx, true);
      });
      this.missionTabs.appendChild(btn);
    });
  }

  private setMode(next: ColorMode): void {
    if (this.mode === next) return;
    this.audio.playClick();
    this.mode = next;
    this.renderModeUI();
    this.recomputeAccuracy(false);
  }

  private renderModeUI(): void {
    const mission = this.getCurrentMission();
    this.modeTrueBtn.classList.toggle('active', this.mode === 'true');
    this.modeFalseBtn.classList.toggle('active', this.mode === 'false');

    // Gently hint False-Color Science on Uranus when still in True Color
    const needsFalseHint = mission.targetMode === 'false' && this.mode === 'true';
    this.modeFalseBtn.classList.toggle('pulse-hint', needsFalseHint);

    if (this.blinking) {
      this.vpModeTag.textContent = 'RAW PROBE FRAMES';
      this.vpModeTag.className = 'vp-mode-tag blink-mode';
    } else if (this.mode === 'true') {
      this.vpModeTag.textContent = 'TRUE COLOR';
      this.vpModeTag.className = 'vp-mode-tag';
    } else {
      this.vpModeTag.textContent = 'FALSE-COLOR SCIENCE';
      this.vpModeTag.className = 'vp-mode-tag false-mode';
    }
  }

  private toggleBlink(): void {
    this.audio.playBlink();
    this.blinking = !this.blinking;
    this.blinkBtn.classList.toggle('blinking', this.blinking);
    this.blinkBtn.textContent = this.blinking ? 'Viewing Raw (Blink)' : 'Compare / Blink';
    this.renderModeUI();
  }

  private buildChannelCards(): void {
    const mission = this.getCurrentMission();
    this.channelList.innerHTML = '';

    mission.channels.forEach((cfg) => {
      const st = this.channels.find((c) => c.id === cfg.id)!;
      const card = document.createElement('div');
      card.className = 'channel-card';
      card.dataset.channelId = cfg.id;
      if (cfg.id === this.selectedChannelId) card.classList.add('selected');

      card.innerHTML = `
        <div class="ch-top">
          <canvas class="ch-thumb" width="56" height="56"></canvas>
          <div class="ch-meta">
            <div class="ch-name-row">
              <span class="ch-swatch" style="background:${cfg.swatchColor}"></span>
              <span class="ch-label">${cfg.label}</span>
              <span class="ch-wave">${cfg.wavelength}</span>
            </div>
            <div class="ch-status-row">
              <span class="ch-badge" data-role="badge">DRIFTING</span>
            </div>
          </div>
          <div class="ch-actions">
            <button type="button" class="icon-help-btn" data-role="info" title="About ${cfg.label}">?</button>
            <button type="button" class="ch-toggle" data-role="toggle">ON</button>
          </div>
        </div>
        <div class="slider-group align-group">
          <div class="slider-row">
            <span class="slider-label">X Drift</span>
            <input type="range" min="${-MAX_OFFSET}" max="${MAX_OFFSET}" step="1" value="${st.offsetX}" data-role="ox" aria-label="${cfg.label} X Drift" />
            <span class="slider-val" data-role="ox-val">${st.offsetX} px</span>
          </div>
          <div class="slider-row">
            <span class="slider-label">Y Drift</span>
            <input type="range" min="${-MAX_OFFSET}" max="${MAX_OFFSET}" step="1" value="${st.offsetY}" data-role="oy" aria-label="${cfg.label} Y Drift" />
            <span class="slider-val" data-role="oy-val">${st.offsetY} px</span>
          </div>
        </div>
        <div class="slider-group exposure-group">
          <div class="slider-row">
            <span class="slider-label">Exposure</span>
            <input type="range" min="0.45" max="1.60" step="0.02" value="${st.exposure.toFixed(2)}" data-role="exp" aria-label="${cfg.label} Exposure" />
            <span class="slider-val" data-role="exp-val">${st.exposure.toFixed(2)}×</span>
          </div>
        </div>
      `;

      // Render real grayscale raw probe thumbnail
      const thumb = card.querySelector('.ch-thumb') as HTMLCanvasElement;
      this.compositor.renderChannelThumbnail(thumb, mission.id, cfg.id);

      // Select card on header click
      card.querySelector('.ch-top')!.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        this.audio.playClick();
        this.selectChannel(cfg.id);
      });

      // Info button
      card.querySelector('[data-role="info"]')!.addEventListener('click', () => {
        this.audio.playPopup();
        this.openConceptModal({
          id: `filter_${cfg.id}`,
          badge: `${cfg.wavelength.toUpperCase()} FILTER`,
          title: cfg.label,
          body: cfg.plainExplanation,
          tip: cfg.scienceDetail,
        });
      });

      // Toggle ON/OFF
      card.querySelector('[data-role="toggle"]')!.addEventListener('click', () => {
        this.audio.playClick();
        st.enabled = !st.enabled;
        this.onChannelChanged(cfg.id);
      });

      // Sliders
      const oxInput = card.querySelector('[data-role="ox"]') as HTMLInputElement;
      const oyInput = card.querySelector('[data-role="oy"]') as HTMLInputElement;
      const expInput = card.querySelector('[data-role="exp"]') as HTMLInputElement;

      oxInput.addEventListener('input', () => {
        this.selectChannel(cfg.id, false);
        st.offsetX = Number(oxInput.value);
        this.audio.playSliderTick();
        this.onChannelChanged(cfg.id);
      });

      oyInput.addEventListener('input', () => {
        this.selectChannel(cfg.id, false);
        st.offsetY = Number(oyInput.value);
        this.audio.playSliderTick();
        this.onChannelChanged(cfg.id);
      });

      expInput.addEventListener('input', () => {
        this.selectChannel(cfg.id, false);
        st.exposure = Number(expInput.value);
        this.audio.playSliderTick();
        this.onChannelChanged(cfg.id);
      });

      this.channelList.appendChild(card);
    });

    this.syncChannelCardsUI();
  }

  private selectChannel(id: FilterId, updateTut = true): void {
    this.selectedChannelId = id;
    this.channelList.querySelectorAll('.channel-card').forEach((el) => {
      el.classList.toggle('selected', (el as HTMLElement).dataset.channelId === id);
    });
    if (updateTut && this.tutorialStep >= 0 && this.missionIndex === 0) {
      this.renderTutorial();
    }
  }

  private onChannelChanged(id: FilterId): void {
    this.recomputeAccuracy(true, id);
    this.syncChannelCardsUI();

    // Auto-progress tutorial steps organically when player performs the action
    if (this.missionIndex === 0 && this.tutorialStep >= 0) {
      const sel = this.channels.find((c) => c.id === this.selectedChannelId);
      if (this.tutorialStep === 1 && sel && Math.hypot(sel.offsetX, sel.offsetY) <= LOCK_POS_TOL) {
        this.tutorialStep = 2;
        this.renderTutorial();
      } else if (this.tutorialStep === 2 && sel && sel.locked) {
        this.tutorialStep = 3;
        this.renderTutorial();
      }
    }
  }

  private recomputeAccuracy(playLockSound: boolean, changedId?: FilterId): void {
    const mission = this.getCurrentMission();
    let totalScore = 0;

    for (const cfg of mission.channels) {
      const st = this.channels.find((c) => c.id === cfg.id)!;
      if (!st.enabled) {
        st.accuracy = 0;
        st.locked = false;
        continue;
      }

      const posErr = Math.hypot(st.offsetX - cfg.targetOffsetX, st.offsetY - cfg.targetOffsetY);
      const expErr = Math.abs(st.exposure - cfg.targetExposure);

      const posScore = Math.max(0, 1 - posErr / 18);
      const expScore = Math.max(0, 1 - expErr / 0.52);
      const chAcc = Math.round((posScore * 0.62 + expScore * 0.38) * 100);
      st.accuracy = chAcc;

      const wasLocked = st.locked;
      st.locked = posErr <= LOCK_POS_TOL && expErr <= LOCK_EXP_TOL;
      if (st.locked && !wasLocked && playLockSound && (!changedId || changedId === cfg.id)) {
        this.audio.playLock();
        this.compositor.triggerLockPulse(cfg.swatchColor);
      }

      totalScore += chAcc;
    }

    let avg = totalScore / Math.max(1, mission.channels.length);

    // If mission requires False-Color Science mode, cap accuracy at 68% while still in True Color
    if (mission.targetMode === 'false' && this.mode !== 'false') {
      avg = Math.min(avg, 68);
    }

    this.overallAccuracy = Math.round(avg);
    this.accuracyValueEl.textContent = `${this.overallAccuracy}%`;
    this.accuracyValueEl.classList.toggle('gold', this.overallAccuracy >= 90);
    this.accuracyFill.style.width = `${this.overallAccuracy}%`;

    if (mission.targetMode === 'false' && this.mode !== 'false') {
      this.accuracyBarLabel.textContent = `${this.overallAccuracy}% · Switch to False-Color Science!`;
    } else if (this.overallAccuracy >= 90) {
      this.accuracyBarLabel.textContent = `${this.overallAccuracy}% · GOLD CALIBRATION READY!`;
    } else if (this.overallAccuracy >= 75) {
      this.accuracyBarLabel.textContent = `${this.overallAccuracy}% · Ready (90%+ unlocks Trivia)`;
    } else {
      this.accuracyBarLabel.textContent = `${this.overallAccuracy}% (Need 75% · Gold 90%+)`;
    }

    this.calibrateBtn.disabled = this.overallAccuracy < 75;
  }

  private syncChannelCardsUI(): void {
    const mission = this.getCurrentMission();
    for (const cfg of mission.channels) {
      const st = this.channels.find((c) => c.id === cfg.id)!;
      const card = this.channelList.querySelector(`[data-channel-id="${cfg.id}"]`) as HTMLElement | null;
      if (!card) continue;

      card.classList.toggle('locked', st.locked);
      card.classList.toggle('disabled', !st.enabled);

      const toggleBtn = card.querySelector('[data-role="toggle"]') as HTMLButtonElement;
      toggleBtn.textContent = st.enabled ? 'ON' : 'OFF';
      toggleBtn.classList.toggle('off', !st.enabled);

      const badge = card.querySelector('[data-role="badge"]') as HTMLElement;
      if (!st.enabled) {
        badge.textContent = 'OFF';
        badge.classList.remove('locked');
      } else if (st.locked) {
        badge.textContent = 'LOCKED ✓';
        badge.classList.add('locked');
      } else {
        const expErr = st.exposure - cfg.targetExposure;
        const posErr = Math.hypot(st.offsetX, st.offsetY);
        if (posErr > LOCK_POS_TOL) {
          badge.textContent = `DRIFT ${Math.round(posErr)}px`;
        } else if (expErr < -LOCK_EXP_TOL) {
          badge.textContent = 'UNDEREXPOSED';
        } else if (expErr > LOCK_EXP_TOL) {
          badge.textContent = 'OVEREXPOSED';
        } else {
          badge.textContent = `${st.accuracy}%`;
        }
        badge.classList.remove('locked');
      }

      const oxInput = card.querySelector('[data-role="ox"]') as HTMLInputElement;
      const oyInput = card.querySelector('[data-role="oy"]') as HTMLInputElement;
      const expInput = card.querySelector('[data-role="exp"]') as HTMLInputElement;
      const oxVal = card.querySelector('[data-role="ox-val"]') as HTMLElement;
      const oyVal = card.querySelector('[data-role="oy-val"]') as HTMLElement;
      const expVal = card.querySelector('[data-role="exp-val"]') as HTMLElement;

      oxInput.value = String(st.offsetX);
      oyInput.value = String(st.offsetY);
      expInput.value = st.exposure.toFixed(2);
      oxVal.textContent = `${st.offsetX > 0 ? '+' : ''}${st.offsetX} px`;
      oyVal.textContent = `${st.offsetY > 0 ? '+' : ''}${st.offsetY} px`;
      expVal.textContent = `${st.exposure.toFixed(2)}×`;

      oxVal.classList.toggle('ok', Math.abs(st.offsetX) <= LOCK_POS_TOL);
      oyVal.classList.toggle('ok', Math.abs(st.offsetY) <= LOCK_POS_TOL);
      expVal.classList.toggle('ok', Math.abs(st.exposure - cfg.targetExposure) <= LOCK_EXP_TOL);
    }
  }

  private clearTutorialHighlights(): void {
    document.querySelectorAll('.tut-highlight').forEach((el) => el.classList.remove('tut-highlight'));
  }

  private renderTutorial(): void {
    this.clearTutorialHighlights();
    if (this.screen !== 'playing' || this.missionIndex !== 0 || this.tutorialStep < 0 || this.tutorialStep >= MISSION1_TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    const step = MISSION1_TUTORIAL_STEPS[this.tutorialStep];
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutHint.textContent = step.actionHint;
    this.tutNextBtn.textContent = this.tutorialStep === MISSION1_TUTORIAL_STEPS.length - 1 ? 'Done' : 'Next';
    this.tutorialBanner.classList.remove('hidden');

    const target = document.querySelector(step.highlightSelector);
    if (target) target.classList.add('tut-highlight');
  }

  private advanceTutorial(): void {
    if (this.tutorialStep < MISSION1_TUTORIAL_STEPS.length - 1) {
      this.tutorialStep++;
    } else {
      this.tutorialStep = -1;
    }
    this.renderTutorial();
  }

  private openConceptModal(card: ConceptCard): void {
    this.conceptBadge.textContent = card.badge;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.textContent = card.body;
    this.conceptTip.textContent = `Lab Tip: ${card.tip}`;
    this.conceptModal.classList.remove('hidden');
  }

  submitCalibration(): void {
    if (this.overallAccuracy < 75) return;
    const mission = this.getCurrentMission();
    this.audio.playChime();
    this.compositor.triggerLockPulse('#4ef2a1');

    if (this.missionIndex === 0) {
      this.tutorialStep = -1;
      this.renderTutorial();
    }

    const isGold = this.overallAccuracy >= 90;
    const basePoints = this.overallAccuracy * 10;
    const goldBonus = isGold ? 350 : 0;
    const earned = basePoints + goldBonus;
    this.score += earned;
    this.scoreValueEl.textContent = this.score.toLocaleString();

    if (!this.saveData.completedMissions.includes(mission.id)) {
      this.saveData.completedMissions.push(mission.id);
    }
    this.saveData.bestAccuracy[mission.id] = Math.max(
      this.saveData.bestAccuracy[mission.id] || 0,
      this.overallAccuracy,
    );
    if (isGold && !this.saveData.unlockedTrivia.includes(mission.id)) {
      this.saveData.unlockedTrivia.push(mission.id);
    }
    this.persistSave();
    this.renderMissionTabs();
    this.updateTriviaBadge();

    // Populate Result Modal
    this.resultBadge.textContent = isGold ? 'GOLD CALIBRATION ACHIEVED' : 'CALIBRATION COMPLETE';
    this.resultTitle.textContent = `${mission.planetName} Calibrated!`;
    this.resultAccuracy.textContent = `${this.overallAccuracy}%`;
    this.resultPoints.textContent = `+${earned.toLocaleString()}`;
    this.resultRating.textContent = isGold ? 'GOLD ★' : 'PASS';

    if (isGold) {
      this.resultTriviaImg.src = mission.trivia.imagePath;
      this.resultTriviaTitle.textContent = mission.trivia.title;
      this.resultTriviaFacts.innerHTML = mission.trivia.facts.map((f) => `<li>${f}</li>`).join('');
      this.resultTriviaNote.textContent = mission.trivia.realWorldNote;
      this.resultTriviaBox.classList.remove('hidden');
      this.resultNudge.classList.add('hidden');
    } else {
      this.resultTriviaBox.classList.add('hidden');
      this.resultNudge.classList.remove('hidden');
    }

    this.resultNextBtn.textContent =
      this.missionIndex < MISSIONS.length - 1
        ? `Next: ${MISSIONS[this.missionIndex + 1].planetName}`
        : 'View Observatory Report';

    this.resultModal.classList.remove('hidden');
  }

  private openGalleryModal(isFinalReport: boolean): void {
    const unlockedCount = this.saveData.unlockedTrivia.length;
    this.galleryBadge.textContent = isFinalReport ? 'ALL MISSIONS COMPLETE' : 'OBSERVATORY ARCHIVE';
    this.galleryTitle.textContent = isFinalReport
      ? `Observatory Report · Score ${this.score.toLocaleString()}`
      : 'Unlocked Planetary Science Trivia';
    this.gallerySummary.textContent = isFinalReport
      ? `Outstanding work, Planetary Scientist! You calibrated gas giant filter channels across the outer Solar System and unlocked ${unlockedCount} of 3 Science Trivia Cards.`
      : `Earn 90%+ Gold Calibration on each planet to unlock its illustrated atmospheric chemistry fact card (${unlockedCount}/3 unlocked).`;

    this.galleryGrid.innerHTML = '';
    for (const m of MISSIONS) {
      const unlocked = this.saveData.unlockedTrivia.includes(m.id);
      const best = this.saveData.bestAccuracy[m.id] || 0;
      const item = document.createElement('div');
      item.className = `gallery-item ${unlocked ? '' : 'locked'}`;
      item.innerHTML = unlocked
        ? `<img src="${m.trivia.imagePath}" alt="${m.planetName} illustration" />
           <div class="gallery-item-body">
             <h4>${m.planetName}: ${m.trivia.title}</h4>
             <p>${m.trivia.facts[0]}</p>
             <p style="color:var(--accent-green);margin:4px 0 0;">Best Accuracy: ${best}%</p>
           </div>`
        : `<div class="gallery-item-body" style="padding:18px 12px;">
             <h4>${m.planetName} (Locked)</h4>
             <p>Calibrate ${m.planetName} to 90%+ accuracy to unlock this atmospheric science card.</p>
             <p style="color:var(--text-dim);margin:4px 0 0;">Best Accuracy: ${best}%</p>
           </div>`;
      this.galleryGrid.appendChild(item);
    }

    this.galleryRestartBtn.classList.toggle('hidden', !isFinalReport);
    this.galleryModal.classList.remove('hidden');
  }

  private updateTriviaBadge(): void {
    this.triviaCountEl.textContent = `${this.saveData.unlockedTrivia.length}/${MISSIONS.length}`;
  }

  private handleResize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads[0];
    if (!gp) return;

    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    if (this.gamepadCooldown > 0) return;

    const ch = this.channels.find((c) => c.id === this.selectedChannelId);
    if (!ch) return;

    const ax = gp.axes[0] ?? 0;
    const ay = gp.axes[1] ?? 0;
    if (Math.abs(ax) > 0.35 || Math.abs(ay) > 0.35) {
      ch.offsetX = this.clamp(ch.offsetX + (ax > 0.35 ? 1 : ax < -0.35 ? -1 : 0), -MAX_OFFSET, MAX_OFFSET);
      ch.offsetY = this.clamp(ch.offsetY + (ay > 0.35 ? 1 : ay < -0.35 ? -1 : 0), -MAX_OFFSET, MAX_OFFSET);
      this.onChannelChanged(ch.id);
      this.gamepadCooldown = 0.08;
    } else if (gp.buttons[0]?.pressed && this.overallAccuracy >= 75) {
      this.submitCalibration();
      this.gamepadCooldown = 0.35;
    } else if (gp.buttons[2]?.pressed) {
      this.toggleBlink();
      this.gamepadCooldown = 0.25;
    }
  }

  private stepSimulation(dt: number): void {
    this.compositor.step(dt);
    this.pollGamepad(dt);
    this.compositor.renderViewport(
      this.canvas,
      this.getCurrentMission(),
      this.channels,
      this.mode,
      this.blinking,
      this.selectedChannelId,
      this.overallAccuracy,
      this.showReticle && this.screen === 'playing',
    );
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastRafTime) / 1000));
    this.lastRafTime = now;
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    requestAnimationFrame((t) => this.loop(t));
  }

  private clamp(v: number, min: number, max: number): number {
    return v < min ? min : v > max ? max : v;
  }

  private getSnapshot(): GameStateSnapshot {
    const m = this.getCurrentMission();
    const sel = this.channels.find((c) => c.id === this.selectedChannelId);
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.saveData.highScore,
      lives: 3,
      missionIndex: this.missionIndex,
      missionId: m.id,
      mode: this.mode,
      accuracy: this.overallAccuracy,
      blinking: this.blinking,
      selectedChannelId: this.selectedChannelId,
      tutorialStep: this.tutorialStep,
      completedMissions: [...this.saveData.completedMissions],
      unlockedTrivia: [...this.saveData.unlockedTrivia],
      player: { x: sel?.offsetX ?? 0, y: sel?.offsetY ?? 0 },
    };
  }

  private exposeWindowGame(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(1 / 60);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startMission(index: number) {
        if (self.screen === 'title') self.startGame();
        self.loadMission(index, false);
      },
      autoCalibrateForTest() {
        const m = self.getCurrentMission();
        self.mode = m.targetMode;
        self.renderModeUI();
        for (const cfg of m.channels) {
          const st = self.channels.find((c) => c.id === cfg.id);
          if (st) {
            st.enabled = true;
            st.offsetX = cfg.targetOffsetX;
            st.offsetY = cfg.targetOffsetY;
            st.exposure = cfg.targetExposure;
          }
        }
        self.recomputeAccuracy(true);
        self.syncChannelCardsUI();
      },
      submitCalibration() {
        self.submitCalibration();
      },
    };
  }
}

document.fonts?.ready.finally(() => {
  const app = new CosmicChannelMixer();
  app.init();
});
