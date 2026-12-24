import {
  GLOSSARY_ENTRIES,
  SCULPTORS,
  SCULPTOR_ORDER,
  WORLDS,
} from '../data/geologyData';
import type { OrbitalTerrainGame } from '../engine/game';
import type {
  ConceptPopup,
  GameStateSnapshot,
  Sculptor,
  ShiftEvidence,
  WorldSpec,
} from '../types';

const SCULPTOR_SVG: Record<Sculptor, string> = {
  impacts: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/></svg>`,
  volcanism: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19l6-11h6l6 11H3z"/><path d="M9 8c0-2 1.5-3 3-3s3 1 3 3"/><path d="M12 5V2"/></svg>`,
  tectonics: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16l6-5 3 4 5-7 6 5"/><path d="M2 20h20"/><path d="M9 7l3-4 3 4"/></svg>`,
  erosion: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 8c3-2 6 2 9 0s6 2 11 0"/><path d="M2 13c3-2 6 2 9 0s6 2 11 0"/><path d="M2 18c3-2 6 2 9 0s6 2 11 0"/></svg>`,
};

export class HudController {
  private game: OrbitalTerrainGame;
  private isCoarse = false;
  private toastTimer: number | null = null;
  private glossaryTab: 'glossary' | 'worlds' = 'glossary';
  private lastPopupId: string | null = null;

  // DOM refs
  private elTitleOverlay!: HTMLElement;
  private elTitleBest!: HTMLElement;
  private elTopHud!: HTMLElement;
  private elBottomDock!: HTMLElement;
  private elShiftBadge!: HTMLElement;
  private elProgressText!: HTMLElement;
  private elProgressFill!: HTMLElement;
  private elScoreVal!: HTMLElement;
  private elStreakVal!: HTMLElement;
  private elLivesWrap!: HTMLElement;
  private elMuteBtn!: HTMLButtonElement;
  private elPauseBtn!: HTMLButtonElement;
  private elOpticalBtn!: HTMLButtonElement;
  private elRadarBtn!: HTMLButtonElement;
  private elReliefBtn!: HTMLButtonElement;
  private elSensorClue!: HTMLElement;
  private elTutorialStrip!: HTMLElement;
  private elToast!: HTMLElement;
  private elPopupModal!: HTMLElement;
  private elDeductionModal!: HTMLElement;
  private elGlossaryModal!: HTMLElement;
  private elEndModal!: HTMLElement;
  private elPauseModal!: HTMLElement;

  constructor(game: OrbitalTerrainGame) {
    this.game = game;
    this.isCoarse = window.matchMedia('(pointer: coarse)').matches;
    this.cacheElements();
    this.buildGateButtons();
    this.bindControls();
    this.bindGameEvents();
    this.bindKeyboard();
  }

  private cacheElements(): void {
    const q = <T extends HTMLElement>(id: string) =>
      document.getElementById(id) as T;
    this.elTitleOverlay = q('titleOverlay');
    this.elTitleBest = q('titleBestScore');
    this.elTopHud = q('topHud');
    this.elBottomDock = q('bottomDock');
    this.elShiftBadge = q('hudShiftBadge');
    this.elProgressText = q('hudProgressText');
    this.elProgressFill = q('hudProgressFill');
    this.elScoreVal = q('hudScoreVal');
    this.elStreakVal = q('hudStreakVal');
    this.elLivesWrap = q('hudLivesWrap');
    this.elMuteBtn = q('btnMute');
    this.elPauseBtn = q('btnPause');
    this.elOpticalBtn = q('btnOptical');
    this.elRadarBtn = q('btnRadar');
    this.elReliefBtn = q('btnRelief');
    this.elSensorClue = q('sensorClueText');
    this.elTutorialStrip = q('tutorialStrip');
    this.elToast = q('feedbackToast');
    this.elPopupModal = q('popupModal');
    this.elDeductionModal = q('deductionModal');
    this.elGlossaryModal = q('glossaryModal');
    this.elEndModal = q('endModal');
    this.elPauseModal = q('pauseModal');
  }

  private buildGateButtons(): void {
    const grid = document.getElementById('gatesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    SCULPTOR_ORDER.forEach((sc) => {
      const meta = SCULPTORS[sc];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `gate-btn gate-${sc}`;
      btn.dataset.sculptor = sc;
      btn.style.setProperty('--gate-color', meta.color);
      btn.style.setProperty('--gate-tint', meta.bgTint);
      btn.innerHTML = `
        <span class="gate-icon">${SCULPTOR_SVG[sc]}</span>
        <span class="gate-copy">
          <span class="gate-label">${meta.label}</span>
          <span class="gate-hint">${meta.shortHint}</span>
        </span>
        <span class="gate-key">${this.isCoarse ? 'TAP' : meta.keyHint}</span>
      `;
      btn.addEventListener('click', () => {
        this.game.sortActiveTile(sc);
        btn.classList.remove('gate-pulse');
        void btn.offsetWidth;
        btn.classList.add('gate-pulse');
      });
      grid.appendChild(btn);
    });
  }

  private bindControls(): void {
    document.getElementById('btnStartShift')?.addEventListener('click', () => {
      this.game.startGame(false);
    });
    document.getElementById('btnTitleGlossary')?.addEventListener('click', () => {
      this.game.openGlossary();
    });
    document.getElementById('btnHudGlossary')?.addEventListener('click', () => {
      this.game.openGlossary();
    });
    this.elMuteBtn.addEventListener('click', () => {
      const muted = this.game.audio.toggleMute();
      this.updateMuteIcon(muted);
    });
    this.elPauseBtn.addEventListener('click', () => {
      const st = this.game.getStateSnapshot();
      if (st.isPaused) this.game.resume();
      else this.game.pause();
    });
    document.getElementById('btnResumeGame')?.addEventListener('click', () => {
      this.game.resume();
    });
    document.getElementById('btnRestartFromPause')?.addEventListener('click', () => {
      this.game.startGame(true);
    });

    this.elOpticalBtn.addEventListener('click', () => {
      this.game.setSensorMode('optical');
    });
    this.elRadarBtn.addEventListener('click', () => {
      this.game.setSensorMode('radar');
    });
    this.elReliefBtn.addEventListener('click', () => {
      this.game.toggleReliefScanner();
    });

    document.getElementById('btnCloseGlossary')?.addEventListener('click', () => {
      this.game.closeGlossary();
    });
    document.getElementById('tabGlossaryTerms')?.addEventListener('click', () => {
      this.glossaryTab = 'glossary';
      this.renderGlossaryContent();
    });
    document.getElementById('tabGlossaryWorlds')?.addEventListener('click', () => {
      this.glossaryTab = 'worlds';
      this.renderGlossaryContent();
    });

    document.getElementById('btnPlayAgain')?.addEventListener('click', () => {
      this.game.startGame(true);
    });
    document.getElementById('btnEndGlossary')?.addEventListener('click', () => {
      this.game.openGlossary();
    });
  }

  private bindGameEvents(): void {
    this.game.on('stateChanged', (state) => this.syncState(state));
    this.game.on('feedbackToast', (payload) => this.showToast(payload));
    this.game.on('deductionReady', (payload) => this.renderDeductionModal(payload));
    this.game.on('deductionResult', (payload) => this.renderDeductionResult(payload));
    this.game.on('glossaryToggle', (open) => {
      if (open) {
        this.renderGlossaryContent();
        this.elGlossaryModal.classList.remove('hidden');
      } else {
        this.elGlossaryModal.classList.add('hidden');
      }
    });
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      const st = this.game.getStateSnapshot();
      if (e.key === 'Escape') {
        if (!this.elGlossaryModal.classList.contains('hidden')) {
          this.game.closeGlossary();
          return;
        }
        if (st.activePopup) {
          this.game.dismissPopup();
          return;
        }
        if (st.screen === 'playing') {
          if (st.isPaused) this.game.resume();
          else this.game.pause();
        }
        return;
      }

      if (st.activePopup && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.game.dismissPopup();
        return;
      }

      if (st.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.game.startGame(false);
        return;
      }

      if (st.screen !== 'playing' || st.isPaused || st.activePopup) return;

      if (e.key === '1') this.game.sortActiveTile('impacts');
      else if (e.key === '2') this.game.sortActiveTile('volcanism');
      else if (e.key === '3') this.game.sortActiveTile('tectonics');
      else if (e.key === '4') this.game.sortActiveTile('erosion');
      else if (e.key === 'o' || e.key === 'O') this.game.setSensorMode('optical');
      else if (e.key === 'r' || e.key === 'R') this.game.setSensorMode('radar');
      else if (e.key === 'e' || e.key === 'E') this.game.toggleReliefScanner();
      else if (e.key === 'g' || e.key === 'G') this.game.openGlossary();
    });
  }

  private updateMuteIcon(muted: boolean): void {
    this.elMuteBtn.innerHTML = muted
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    this.elMuteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  }

  private syncState(state: GameStateSnapshot): void {
    // Title overlay visibility
    const onTitle = state.screen === 'title';
    this.elTitleOverlay.classList.toggle('hidden', !onTitle);
    this.elTopHud.classList.toggle('hidden', onTitle);
    this.elBottomDock.classList.toggle('hidden', state.screen !== 'playing');

    this.elTitleBest.textContent =
      state.highScore > 0 ? `BEST SCORE: ${state.highScore.toLocaleString()}` : '8 SOLAR SYSTEM WORLDS';

    // Top HUD values
    this.elShiftBadge.textContent = `SHIFT ${state.shiftIndex + 1}/${state.totalShifts} • MYSTERY WORLD`;
    this.elProgressText.textContent = `${state.tilesSortedInShift}/${state.tilesRequiredInShift} TILES`;
    const pct = Math.min(
      100,
      Math.round((state.tilesSortedInShift / Math.max(1, state.tilesRequiredInShift)) * 100)
    );
    this.elProgressFill.style.width = `${pct}%`;

    this.elScoreVal.textContent = state.score.toLocaleString();
    this.elStreakVal.textContent = state.streak > 1 ? `×${state.streak}` : '—';

    // Shield integrity hearts
    this.elLivesWrap.innerHTML = '';
    for (let i = 0; i < state.maxLives; i++) {
      const pip = document.createElement('span');
      pip.className = i < state.lives ? 'life-pip active' : 'life-pip lost';
      pip.textContent = '◆';
      this.elLivesWrap.appendChild(pip);
    }

    this.updateMuteIcon(this.game.audio.isMuted());

    // Sensor tool buttons
    this.elOpticalBtn.classList.toggle('active', state.sensorMode === 'optical');
    this.elRadarBtn.classList.toggle('active', state.sensorMode === 'radar');
    this.elRadarBtn.disabled = !state.radarUnlocked;
    this.elRadarBtn.classList.toggle('locked', !state.radarUnlocked);

    const world = this.game.getCurrentWorld();
    const needsRadar = world.cloudObscured && state.sensorMode === 'optical' && state.radarUnlocked;
    this.elRadarBtn.classList.toggle('attention', needsRadar);

    this.elReliefBtn.classList.toggle('active', state.reliefActive);
    this.elReliefBtn.disabled = !state.reliefUnlocked;
    this.elReliefBtn.classList.toggle('locked', !state.reliefUnlocked);

    // Live sensor telemetry clue
    this.elSensorClue.textContent = `SURFACE: ${world.material}  •  ATMO: ${world.atmosphere}`;

    // Tutorial inline hint banner
    if (state.screen === 'playing' && state.tutorialStep > 0 && !state.activePopup) {
      this.elTutorialStrip.classList.remove('hidden');
      const sc = state.player.activeTileSculptor;
      if (state.tutorialStep === 1 && sc) {
        const meta = SCULPTORS[sc];
        this.elTutorialStrip.innerHTML = `<strong>TUTORIAL:</strong> Look at the highlighted tile—sort it into <span style="color:${meta.color};font-weight:700">${meta.label.toUpperCase()}</span> (${this.isCoarse ? 'tap the gate below or drag the tile down' : `press [${meta.keyHint}] or click ${meta.label}`}).`;
      } else {
        this.elTutorialStrip.innerHTML = `<strong>TUTORIAL:</strong> Great work! Sort the remaining tiles to gather clues and deduce this Mystery World.`;
      }
    } else {
      this.elTutorialStrip.classList.add('hidden');
    }

    // Concept Popup Modal
    if (state.activePopup) {
      if (this.lastPopupId !== state.activePopup.id) {
        this.lastPopupId = state.activePopup.id;
        this.renderConceptPopup(state.activePopup, state.tutorialStep > 0);
      }
      this.elPopupModal.classList.remove('hidden');
    } else {
      this.lastPopupId = null;
      this.elPopupModal.classList.add('hidden');
    }

    // Pause modal
    this.elPauseModal.classList.toggle(
      'hidden',
      !(state.screen === 'playing' && state.isPaused && !state.activePopup)
    );

    // Deduction modal visibility
    this.elDeductionModal.classList.toggle('hidden', state.screen !== 'deduction');

    // End / Victory modal
    if (state.screen === 'gameover' || state.screen === 'victory') {
      this.renderEndModal(state);
      this.elEndModal.classList.remove('hidden');
    } else {
      this.elEndModal.classList.add('hidden');
    }
  }

  private renderConceptPopup(popup: ConceptPopup, isTutorial: boolean): void {
    const vocabHtml =
      popup.vocabTerm && popup.vocabDef
        ? `<div class="vocab-box">
             <div class="vocab-label">FIELD GUIDE VOCABULARY • ${popup.vocabTerm}</div>
             <div class="vocab-def">${popup.vocabDef}</div>
           </div>`
        : '';

    this.elPopupModal.innerHTML = `
      <div class="modal-card concept-card">
        <div class="modal-badge">${popup.badge}</div>
        <h2 class="modal-title">${popup.title}</h2>
        <p class="modal-body">${popup.body}</p>
        <div class="modal-tip"><strong>TIP:</strong> ${popup.tip}</div>
        ${vocabHtml}
        <div class="modal-actions">
          ${isTutorial ? '<button type="button" id="btnSkipTutorial" class="btn-secondary">Skip Tutorial</button>' : ''}
          <button type="button" id="btnDismissPopup" class="btn-primary">Got It — Continue ▸</button>
        </div>
      </div>
    `;

    document.getElementById('btnDismissPopup')?.addEventListener('click', () => {
      this.game.dismissPopup();
    });
    document.getElementById('btnSkipTutorial')?.addEventListener('click', () => {
      this.game.skipTutorial();
    });
  }

  private showToast(payload: {
    kind: 'correct' | 'wrong' | 'info';
    title: string;
    detail: string;
  }): void {
    this.elToast.className = `feedback-toast toast-${payload.kind}`;
    this.elToast.innerHTML = `
      <div class="toast-title">${payload.title}</div>
      <div class="toast-detail">${payload.detail}</div>
    `;
    this.elToast.classList.remove('hidden');

    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.elToast.classList.add('hidden');
    }, payload.kind === 'wrong' ? 4200 : 2400);
  }

  private renderDeductionModal(payload: {
    world: WorldSpec;
    candidates: WorldSpec[];
    evidence: ShiftEvidence;
  }): void {
    const { candidates, evidence } = payload;
    const barsHtml = SCULPTOR_ORDER.map((sc) => {
      const m = SCULPTORS[sc];
      const count = evidence.counts[sc];
      return `<span class="ev-chip" style="border-color:${m.color};color:${m.color}">${m.label}: <strong>${count}</strong></span>`;
    }).join('');

    const cardsHtml = candidates
      .map(
        (c) => `
      <button type="button" class="world-choice-btn" data-world="${c.id}">
        <span class="planet-orb" style="background:radial-gradient(circle at 32% 32%, ${c.planetColor}, ${c.planetBand} 70%, #0f172a)"></span>
        <span class="world-choice-info">
          <span class="world-choice-name">${c.name}</span>
          <span class="world-choice-meta">${c.material}</span>
          <span class="world-choice-clue">${c.tagline}</span>
        </span>
      </button>
    `
      )
      .join('');

    this.elDeductionModal.innerHTML = `
      <div class="modal-card deduction-card">
        <div class="modal-badge">SHIFT COMPLETE • MYSTERY WORLD DEDUCTION</div>
        <h2 class="modal-title">Which Solar System World Did You Map?</h2>
        <div class="evidence-panel">
          <div class="ev-row"><strong>Surface:</strong> ${evidence.material} &nbsp;|&nbsp; <strong>Atmosphere:</strong> ${evidence.atmosphere}</div>
          <div class="ev-chips">${barsHtml}</div>
        </div>
        <div class="world-choice-grid">${cardsHtml}</div>
      </div>
    `;

    this.elDeductionModal.querySelectorAll<HTMLButtonElement>('.world-choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wid = btn.dataset.world as WorldSpec['id'];
        this.game.selectWorldDeduction(wid);
      });
    });
  }

  private renderDeductionResult(payload: {
    correct: boolean;
    chosen: WorldSpec;
    actual: WorldSpec;
    bonus: number;
  }): void {
    const { correct, actual, bonus } = payload;
    const isLast = actual.shiftNumber >= WORLDS.length;

    this.elDeductionModal.innerHTML = `
      <div class="modal-card deduction-card">
        <div class="modal-badge ${correct ? 'badge-good' : 'badge-warn'}">
          ${correct ? `✓ WORLD DECODED  +${bonus} PTS` : `WORLD IDENTIFIED  +${bonus} PTS`}
        </div>
        <div class="reveal-header">
          <span class="planet-orb orb-lg" style="background:radial-gradient(circle at 32% 32%, ${actual.planetColor}, ${actual.planetBand} 70%, #0f172a)"></span>
          <div>
            <h2 class="modal-title" style="margin:0">${actual.name}</h2>
            <div class="reveal-tagline">${actual.tagline}</div>
          </div>
        </div>
        <p class="modal-body">${actual.deductionClue}</p>
        <div class="vocab-box">
          <div class="vocab-label">REAL-WORLD PLANETARY SCIENCE</div>
          <div class="vocab-def">${actual.realWorldFact}</div>
        </div>
        <div class="modal-actions">
          <button type="button" id="btnNextShift" class="btn-primary">
            ${isLast ? 'Finish Expedition ▸' : `Launch Shift ${actual.shiftNumber + 1} ▸`}
          </button>
        </div>
      </div>
    `;

    document.getElementById('btnNextShift')?.addEventListener('click', () => {
      this.game.advanceToNextShift();
    });
  }

  private renderGlossaryContent(): void {
    const body = document.getElementById('glossaryBody');
    const tabTerms = document.getElementById('tabGlossaryTerms');
    const tabWorlds = document.getElementById('tabGlossaryWorlds');
    if (!body || !tabTerms || !tabWorlds) return;

    tabTerms.classList.toggle('active', this.glossaryTab === 'glossary');
    tabWorlds.classList.toggle('active', this.glossaryTab === 'worlds');

    if (this.glossaryTab === 'glossary') {
      body.innerHTML = GLOSSARY_ENTRIES.map((g) => {
        const badgeColor =
          g.sculptor === 'tool' ? '#38bdf8' : SCULPTORS[g.sculptor].color;
        const badgeLabel =
          g.sculptor === 'tool' ? 'INSTRUMENT' : SCULPTORS[g.sculptor].label.toUpperCase();
        return `
          <div class="glossary-item">
            <div class="glossary-item-head">
              <strong>${g.term}</strong>
              <span class="glossary-tag" style="color:${badgeColor};border-color:${badgeColor}">${badgeLabel}</span>
            </div>
            <p class="glossary-def">${g.definition}</p>
            <div class="glossary-ex"><em>Example:</em> ${g.example}</div>
          </div>
        `;
      }).join('');
    } else {
      const discovered = new Set(this.game.getDiscoveredWorlds());
      body.innerHTML = WORLDS.map((w) => {
        const unlocked = discovered.has(w.id);
        const sculpts = w.dominantSculptors
          .map((s) => SCULPTORS[s].label)
          .join(' • ');
        return `
          <div class="glossary-item ${unlocked ? '' : 'world-locked'}">
            <div class="glossary-item-head">
              <span class="world-row-title">
                <span class="planet-orb orb-sm" style="background:radial-gradient(circle at 32% 32%, ${w.planetColor}, ${w.planetBand} 70%, #0f172a)"></span>
                <strong>Shift ${w.shiftNumber}: ${unlocked ? w.name : 'Undiscovered World'}</strong>
              </span>
              <span class="glossary-tag">${unlocked ? 'DECODED' : 'LOCKED'}</span>
            </div>
            <p class="glossary-def">${unlocked ? w.deductionClue : 'Complete this orbital shift to unlock full planetary telemetry.'}</p>
            ${unlocked ? `<div class="glossary-ex"><strong>Dominant Sculptors:</strong> ${sculpts} &nbsp;|&nbsp; <strong>Surface:</strong> ${w.material}</div>` : ''}
          </div>
        `;
      }).join('');
    }
  }

  private renderEndModal(state: GameStateSnapshot): void {
    const isVictory = state.screen === 'victory';
    const acc =
      state.totalAttempts > 0
        ? Math.round((state.correctCount / state.totalAttempts) * 100)
        : 0;
    const titleEl = document.getElementById('endModalTitle');
    const badgeEl = document.getElementById('endModalBadge');
    const statsEl = document.getElementById('endModalStats');
    if (titleEl) {
      titleEl.textContent = isVictory
        ? 'Solar System Survey Complete!'
        : 'Orbital Shift Ended';
    }
    if (badgeEl) {
      badgeEl.textContent = isVictory
        ? 'ALL 8 WORLDS DECODED'
        : `REACHED SHIFT ${state.shiftIndex + 1} OF ${state.totalShifts}`;
    }
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="stat-tile"><span class="stat-k">SCORE</span><span class="stat-v">${state.score.toLocaleString()}</span></div>
        <div class="stat-tile"><span class="stat-k">BEST</span><span class="stat-v">${state.highScore.toLocaleString()}</span></div>
        <div class="stat-tile"><span class="stat-k">ACCURACY</span><span class="stat-v">${acc}%</span></div>
        <div class="stat-tile"><span class="stat-k">BEST STREAK</span><span class="stat-v">×${state.bestStreak}</span></div>
      `;
    }
  }
}
