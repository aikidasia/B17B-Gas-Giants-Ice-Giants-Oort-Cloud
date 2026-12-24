import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import { CONCEPT_BRIEFINGS, FIELD_LOGS, TUTORIAL_STEPS } from './data/education';
import {
  createInitialAtmosphereState,
  getAlignedLayer,
  handleAtmospherePointer,
  renderAtmosphereScene,
  stepAtmosphere,
} from './sim/atmosphere';
import {
  createInitialBarycenterState,
  handleBarycenterPointerDown,
  handleBarycenterPointerMove,
  handleBarycenterPointerUp,
  isRealSurveyCalibrated,
  PLUTO_RADIUS_KM,
  REAL_CHARON_DIST_KM,
  REAL_MASS_RATIO_PCT,
  renderBarycenterScene,
  stepBarycenter,
} from './sim/barycenter';
import {
  ConvectionCallbacks,
  createInitialConvectionState,
  handleConvectionPointerDown,
  handleConvectionPointerMove,
  handleConvectionPointerUp,
  renderConvectionScene,
  stepConvection,
  ViewportRect,
} from './sim/convection';
import {
  AtmosphereState,
  BarycenterState,
  ConceptBriefing,
  ConvectionState,
  GameMode,
  SaveData,
  ScreenState,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLogs: [],
  seenBriefings: [],
  tutorialCompleted: false,
  highScore: 0,
};

interface LoadedImages {
  space?: HTMLImageElement;
  pluto?: HTMLImageElement;
  charon?: HTMLImageElement;
  mountain?: HTMLImageElement;
}

class PlutoHeartApp {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound = new SoundController();
  private images: LoadedImages = {};

  private screen: ScreenState = 'title';
  private mode: GameMode = 'convection';
  private paused = false;
  private modalOpen = false;
  private simTime = 0;
  private lastRafMs = 0;
  private viewW = window.innerWidth;
  private viewH = window.innerHeight;
  private pointerDown = false;

  private convection: ConvectionState = createInitialConvectionState();
  private barycenter: BarycenterState = createInitialBarycenterState();
  private atmosphere: AtmosphereState = createInitialAtmosphereState();

  private unlockedLogs = new Set<string>();
  private seenBriefings = new Set<string>();
  private tutorialCompleted = false;
  private tutorialIndex = 0;
  private highScore = 0;
  private toastTimer: number | null = null;
  private dockNeedsRebuild = true;

  // DOM references
  private uiRoot = document.getElementById('ui-root') as HTMLDivElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private topHud = document.getElementById('top-hud') as HTMLDivElement;
  private workspaceRow = document.getElementById('workspace-row') as HTMLDivElement;
  private hudModeTitle = document.getElementById('hud-mode-title') as HTMLDivElement;
  private hudLogCount = document.getElementById('hud-log-count') as HTMLSpanElement;
  private statusLabel = document.getElementById('status-label') as HTMLDivElement;
  private statusText = document.getElementById('status-text') as HTMLDivElement;
  private tutorialDockBar = document.getElementById('tutorial-dock-bar') as HTMLDivElement;
  private tutorialTermChip = document.getElementById('tutorial-term-chip') as HTMLSpanElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private controlDock = document.getElementById('control-dock') as HTMLElement;
  private badgeToast = document.getElementById('badge-toast') as HTMLDivElement;
  private toastTitle = document.getElementById('toast-title') as HTMLDivElement;
  private btnLogs = document.getElementById('btn-logs') as HTMLButtonElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private conceptModal = document.getElementById('concept-modal') as HTMLDivElement;
  private cmKicker = document.getElementById('cm-kicker') as HTMLDivElement;
  private cmTitle = document.getElementById('cm-title') as HTMLHeadingElement;
  private cmBody = document.getElementById('cm-body') as HTMLDivElement;
  private cmGlossary = document.getElementById('cm-glossary') as HTMLDivElement;
  private cmTerm = document.getElementById('cm-term') as HTMLDivElement;
  private cmDef = document.getElementById('cm-def') as HTMLDivElement;
  private cmFooter = document.getElementById('cm-footer') as HTMLDivElement;

  private logsModal = document.getElementById('logs-modal') as HTMLDivElement;
  private journalCount = document.getElementById('journal-count') as HTMLSpanElement;
  private logList = document.getElementById('log-list') as HTMLDivElement;
  private btnCloseLogs = document.getElementById('btn-close-logs') as HTMLButtonElement;

  private freezeModal = document.getElementById('freeze-modal') as HTMLDivElement;
  private freezeReasonEl = document.getElementById('freeze-reason') as HTMLDivElement;
  private btnRestartFreeze = document.getElementById('btn-restart-freeze') as HTMLButtonElement;

  private modeTabs: NodeListOf<HTMLButtonElement>;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const context = this.canvas.getContext('2d');
    if (!context) throw new Error('Could not acquire 2D canvas context');
    this.ctx = context;
    this.modeTabs = document.querySelectorAll('.mode-tab') as NodeListOf<HTMLButtonElement>;

    this.loadImages();
    this.bindEvents();
    this.handleResize();
    this.exposeWindowGame();
    this.hydrateSave();

    // Update touch hint on coarse pointer devices
    const hint = document.getElementById('title-input-hint');
    if (hint && window.matchMedia('(pointer: coarse)').matches) {
      hint.textContent = 'Touch-Ready • Drag Mountains, Charon & Haze Scanner';
    }

    document.fonts?.ready.catch(() => undefined);
    this.lastRafMs = performance.now();
    requestAnimationFrame(this.loop);
  }

  private loadImages(): void {
    const loadImg = (src: string, key: keyof LoadedImages) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        this.images[key] = img;
      };
    };
    loadImg('assets/backgrounds/deep_space.png', 'space');
    loadImg('assets/sprites/pluto_globe.png', 'pluto');
    loadImg('assets/sprites/charon_moon.png', 'charon');
    loadImg('assets/sprites/ice_mountain.png', 'mountain');
  }

  private async hydrateSave(): Promise<void> {
    try {
      const saved = await loadState<SaveData>('pluto_heart_save_v1', DEFAULT_SAVE);
      if (saved && typeof saved === 'object') {
        if (Array.isArray(saved.unlockedLogs)) {
          for (const id of saved.unlockedLogs) this.unlockedLogs.add(id);
        }
        if (Array.isArray(saved.seenBriefings)) {
          for (const id of saved.seenBriefings) this.seenBriefings.add(id);
        }
        this.tutorialCompleted = Boolean(saved.tutorialCompleted);
        this.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
        this.updateLogCountUI();
      }
    } catch {
      // Ignore storage errors gracefully
    }

    registerAutoSave(
      () => ({
        pluto_heart_save_v1: this.buildSaveSnapshot(),
      }),
      { intervalMs: 12000 }
    );
  }

  private buildSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      unlockedLogs: Array.from(this.unlockedLogs),
      seenBriefings: Array.from(this.seenBriefings),
      tutorialCompleted: this.tutorialCompleted,
      highScore: Math.max(this.highScore, this.computeScore()),
    };
  }

  private persistSave(): void {
    saveState('pluto_heart_save_v1', this.buildSaveSnapshot()).catch(() => undefined);
  }

  private computeScore(): number {
    const logPts = this.unlockedLogs.size * 150;
    const cellPts = this.convection.stabilizedCount * 40;
    const baryPts = this.barycenter.surveyLocked ? 200 : this.barycenter.outsidePluto ? 75 : 0;
    const atmPts = this.atmosphere.layers.filter((l) => l.decoded).length * 80;
    return logPts + cellPts + baryPts + atmPts;
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    this.startBtn.addEventListener('click', () => {
      this.startExpedition();
    });

    // Allow tapping anywhere on title overlay to start cleanly
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.startExpedition();
      }
    });

    this.modeTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode as GameMode;
        if (nextMode) {
          this.sound.playClick();
          this.setMode(nextMode);
        }
      });
    });

    this.btnLogs.addEventListener('click', () => {
      this.sound.playClick();
      this.openJournalModal();
    });

    this.btnCloseLogs.addEventListener('click', () => {
      this.sound.playClick();
      this.closeJournalModal();
    });

    this.btnHelp.addEventListener('click', () => {
      this.sound.playClick();
      const briefing = CONCEPT_BRIEFINGS[this.mode];
      if (briefing) this.openConceptBriefing(briefing);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
      if (!muted) this.sound.playClick();
    });

    this.btnRestartFreeze.addEventListener('click', () => {
      this.sound.playClick();
      this.restartAfterFreeze();
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.sound.playClick();
      this.completeTutorial();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.sound.playClick();
      if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialIndex += 1;
        this.renderDockedTutorial();
      } else {
        this.completeTutorial();
      }
    });

    // Pointer interactions on canvas
    this.canvas.addEventListener('pointerdown', (e) => this.onCanvasPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onCanvasPointerMove(e));
    window.addEventListener('pointerup', () => this.onCanvasPointerUp());
    window.addEventListener('pointercancel', () => this.onCanvasPointerUp());

    // Keyboard shortcuts + Arrow/WASD live slider tuning
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startExpedition();
        return;
      }
      if (this.screen !== 'playing' || this.modalOpen) return;
      const key = e.key.toLowerCase();
      if (key === '1') this.setMode('convection');
      else if (key === '2') this.setMode('barycenter');
      else if (key === '3') this.setMode('atmosphere');
      else if (key === 'm') {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
      } else if (key === 'j') {
        this.openJournalModal();
      } else if (key === 'arrowright' || key === 'd') {
        this.nudgePrimaryControl(1, 0);
      } else if (key === 'arrowleft' || key === 'a') {
        this.nudgePrimaryControl(-1, 0);
      } else if (key === 'arrowup' || key === 'w') {
        this.nudgePrimaryControl(0, 1);
      } else if (key === 'arrowdown' || key === 's') {
        this.nudgePrimaryControl(0, -1);
      }
    });
  }

  private setModalOpen(open: boolean): void {
    this.modalOpen = open;
    this.uiRoot.classList.toggle('modal-hidden', open);
    if (open) {
      this.badgeToast.classList.remove('show');
    }
  }

  private nudgePrimaryControl(dx: number, dy: number): void {
    this.sound.playTick();
    if (this.mode === 'convection') {
      if (dx !== 0) {
        this.convection.heatFlux = Math.max(0, Math.min(100, this.convection.heatFlux + dx * 4));
        const sl = document.getElementById('sl-heat') as HTMLInputElement | null;
        if (sl) sl.value = String(Math.round(this.convection.heatFlux));
      }
      if (dy !== 0) {
        this.convection.iceDepth = Math.max(5, Math.min(100, this.convection.iceDepth + dy * 4));
        const sl = document.getElementById('sl-depth') as HTMLInputElement | null;
        if (sl) sl.value = String(Math.round(this.convection.iceDepth));
      }
    } else if (this.mode === 'barycenter') {
      if (dx !== 0) {
        this.barycenter.distanceKm = Math.max(6000, Math.min(30000, this.barycenter.distanceKm + dx * 800));
        const sl = document.getElementById('sl-dist') as HTMLInputElement | null;
        if (sl) sl.value = String(Math.round(this.barycenter.distanceKm));
      }
      if (dy !== 0) {
        this.barycenter.massRatioPct = Math.max(1, Math.min(30, this.barycenter.massRatioPct + dy * 1.0));
        const sl = document.getElementById('sl-mass') as HTMLInputElement | null;
        if (sl) sl.value = String(this.barycenter.massRatioPct.toFixed(1));
      }
    } else if (this.mode === 'atmosphere') {
      if (dy !== 0) {
        this.atmosphere.altitudeKm = Math.max(0, Math.min(200, this.atmosphere.altitudeKm + dy * 8));
        const sl = document.getElementById('sl-alt') as HTMLInputElement | null;
        if (sl) sl.value = String(Math.round(this.atmosphere.altitudeKm));
      }
      if (dx !== 0) {
        this.atmosphere.uvFilterNm = Math.max(150, Math.min(450, this.atmosphere.uvFilterNm + dx * 12));
        const sl = document.getElementById('sl-uv') as HTMLInputElement | null;
        if (sl) sl.value = String(Math.round(this.atmosphere.uvFilterNm));
      }
    }
    this.syncWindowState();
  }

  private handleResize(): void {
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(this.viewW * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.viewH * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private getSimViewport(): ViewportRect {
    if (this.screen === 'title') {
      return { x: 0, y: 0, w: this.viewW, h: this.viewH };
    }
    const isPortrait = this.viewW <= 680 || this.viewH > this.viewW;
    if (isPortrait) {
      const topPad = 68;
      const bottomDock = Math.min(this.viewH * 0.42, 310);
      return {
        x: 8,
        y: topPad,
        w: Math.max(200, this.viewW - 16),
        h: Math.max(200, this.viewH - topPad - bottomDock),
      };
    }
    const dockW = this.viewW <= 820 ? 286 : 330;
    const topPad = 66;
    return {
      x: 16,
      y: topPad,
      w: Math.max(280, this.viewW - dockW - 24),
      h: Math.max(260, this.viewH - topPad - 24),
    };
  }

  private startExpedition(): void {
    if (this.screen !== 'title') return;
    this.sound.initAndUnlock().then(() => {
      this.btnMute.textContent = this.sound.isMuted() ? 'MUTED' : 'SFX ON';
      this.sound.playClick();
    });

    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.add('active');
    this.topHud.classList.add('visible');
    this.workspaceRow.classList.add('visible');
    this.dockNeedsRebuild = true;
    this.rebuildControlDock();
    this.updateLogCountUI();
    this.syncWindowState();

    // Launch non-blocking docked interactive tutorial so live gameplay starts immediately
    if (!this.tutorialCompleted) {
      this.tutorialIndex = 0;
      this.renderDockedTutorial();
    }
  }

  public setMode(nextMode: GameMode): void {
    this.mode = nextMode;
    this.modeTabs.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === nextMode);
    });

    const titles: Record<GameMode, string> = {
      convection: 'Convection Cells',
      barycenter: 'Charon Barycenter',
      atmosphere: 'Blue Tholin Haze',
    };
    this.hudModeTitle.textContent = titles[nextMode];
    this.dockNeedsRebuild = true;
    this.rebuildControlDock();
    this.syncWindowState();

    // Automatically trigger approachable K-12 explanation dialogue on first visit to a new system
    if (this.screen === 'playing' && !this.seenBriefings.has(nextMode)) {
      this.seenBriefings.add(nextMode);
      this.persistSave();
      const briefing = CONCEPT_BRIEFINGS[nextMode];
      if (briefing) this.openConceptBriefing(briefing);
    }
  }

  private renderDockedTutorial(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    if (!step) {
      this.completeTutorial();
      return;
    }
    this.statusLabel.textContent = step.kicker.toUpperCase();
    this.statusText.textContent = `${step.title} — ${step.body}`;
    this.tutorialTermChip.textContent = `Term: ${step.term}`;
    this.btnTutNext.textContent = this.tutorialIndex < TUTORIAL_STEPS.length - 1 ? 'Next →' : 'Got It!';
    this.tutorialDockBar.style.display = 'flex';
  }

  private completeTutorial(): void {
    this.tutorialCompleted = true;
    this.seenBriefings.add('convection');
    this.tutorialDockBar.style.display = 'none';
    this.persistSave();
  }

  private openConceptBriefing(briefing: ConceptBriefing): void {
    this.setModalOpen(true);
    this.cmKicker.textContent = briefing.kicker;
    this.cmTitle.textContent = briefing.title;
    this.cmBody.textContent = briefing.body;
    this.cmGlossary.style.display = 'block';
    this.cmTerm.textContent = `Key Term: ${briefing.term}`;
    this.cmDef.textContent = briefing.definition;

    this.cmFooter.innerHTML = '';
    const okBtn = document.createElement('button');
    okBtn.className = 'action-btn';
    okBtn.type = 'button';
    okBtn.textContent = briefing.buttonLabel;
    okBtn.onclick = () => {
      this.sound.playClick();
      this.setModalOpen(false);
      this.conceptModal.classList.remove('open');
    };
    this.cmFooter.appendChild(okBtn);
    this.conceptModal.classList.add('open');
  }

  private openJournalModal(): void {
    this.setModalOpen(true);
    this.journalCount.textContent = `${this.unlockedLogs.size} / ${FIELD_LOGS.length}`;
    this.logList.innerHTML = '';

    for (const log of FIELD_LOGS) {
      const unlocked = this.unlockedLogs.has(log.id);
      const item = document.createElement('div');
      item.className = `log-item ${unlocked ? 'unlocked' : 'locked'}`;
      item.innerHTML = `
        <div class="log-item-head">
          <div class="log-item-title">${unlocked ? '★ ' : 'LOCKED: '}${log.title}</div>
          <div class="log-item-badge">${unlocked ? 'UNLOCKED' : 'LOCKED'}</div>
        </div>
        <div class="log-item-fact">
          ${
            unlocked
              ? `${log.fact}<br><strong style="color:var(--rim-pale)">${log.vocabTerm}:</strong> ${log.vocabDef}`
              : `<em>How to unlock:</em> ${log.unlockHint}`
          }
        </div>
      `;
      this.logList.appendChild(item);
    }

    this.logsModal.classList.add('open');
  }

  private closeJournalModal(): void {
    this.setModalOpen(false);
    this.logsModal.classList.remove('open');
  }

  private unlockLog(logId: string): void {
    if (this.unlockedLogs.has(logId)) return;
    const log = FIELD_LOGS.find((l) => l.id === logId);
    if (!log) return;

    this.unlockedLogs.add(logId);
    this.updateLogCountUI();
    this.sound.playDocentChime();
    this.showBadgeToast(log.title);
    this.persistSave();
    this.syncWindowState();
  }

  private showBadgeToast(title: string): void {
    if (this.modalOpen) return;
    this.toastTitle.textContent = title;
    this.badgeToast.classList.add('show');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.badgeToast.classList.remove('show');
    }, 3600);
  }

  private updateLogCountUI(): void {
    this.hudLogCount.textContent = `${this.unlockedLogs.size}/${FIELD_LOGS.length}`;
  }

  private triggerGlacialFreeze(reason: string): void {
    if (this.screen === 'gameover') return;
    this.screen = 'gameover';
    this.setModalOpen(true);
    this.freezeReasonEl.textContent = reason;
    this.freezeModal.classList.add('open');
    this.sound.playFreezeAlert();
    this.syncWindowState();
  }

  private restartAfterFreeze(): void {
    this.freezeModal.classList.remove('open');
    this.setModalOpen(false);
    this.screen = 'playing';
    this.convection = createInitialConvectionState();
    this.mode = 'convection';
    this.setMode('convection');
    this.syncWindowState();
  }

  // Build instrument controls for the currently active mode
  private rebuildControlDock(): void {
    if (!this.dockNeedsRebuild) return;
    this.dockNeedsRebuild = false;

    if (this.mode === 'convection') {
      this.controlDock.innerHTML = `
        <div class="dock-header">
          <h2>Convection Controls</h2>
          <span class="dock-tag" id="dock-cells-tag">0 / 7 CELLS</span>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Internal Heat Flux</span>
            <span class="slider-val" id="val-heat">${this.convection.heatFlux} mW/m²</span>
          </div>
          <input id="sl-heat" class="sci-slider" type="range" min="0" max="100" value="${this.convection.heatFlux}" />
          <div class="slider-hint">Sweet spot: 48–78. Below 18 risks Glacial Freeze!</div>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Nitrogen Ice Depth</span>
            <span class="slider-val" id="val-depth">${(this.convection.iceDepth * 0.08).toFixed(1)} km</span>
          </div>
          <input id="sl-depth" class="sci-slider" type="range" min="5" max="100" value="${this.convection.iceDepth}" />
          <div class="slider-hint">Thick soft N₂ ice (3.6–6.4 km) overturns cleanly.</div>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Surface Sublimation</span>
            <span class="slider-val" id="val-sub">${this.convection.sublimation} µm/yr</span>
          </div>
          <input id="sl-sub" class="sci-slider" type="range" min="0" max="100" value="${this.convection.sublimation}" />
          <div class="slider-hint">Moderate frost cycle (30–65) keeps cell tops active.</div>
        </div>

        <div class="meter-box">
          <div class="meter-row">
            <span>Convection Health</span>
            <span id="val-health">72%</span>
          </div>
          <div class="meter-bar-bg"><div class="meter-bar-fill" id="bar-health"></div></div>

          <div class="meter-row" style="margin-top:4px;">
            <span>Glacial Freeze Risk</span>
            <span id="val-freeze">0%</span>
          </div>
          <div class="meter-bar-bg"><div class="meter-bar-fill" id="bar-freeze"></div></div>

          <div class="meter-row" style="margin-top:4px; color: var(--text-muted);">
            <span>Rayleigh Number</span>
            <span id="val-ra">Ra 1450</span>
          </div>
        </div>
      `;

      const slHeat = document.getElementById('sl-heat') as HTMLInputElement;
      const slDepth = document.getElementById('sl-depth') as HTMLInputElement;
      const slSub = document.getElementById('sl-sub') as HTMLInputElement;

      slHeat.addEventListener('input', () => {
        this.convection.heatFlux = Number(slHeat.value);
        this.sound.playTick();
      });
      slDepth.addEventListener('input', () => {
        this.convection.iceDepth = Number(slDepth.value);
        this.sound.playTick();
      });
      slSub.addEventListener('input', () => {
        this.convection.sublimation = Number(slSub.value);
        this.sound.playTick();
      });
    } else if (this.mode === 'barycenter') {
      this.controlDock.innerHTML = `
        <div class="dock-header">
          <h2>Barycenter Mapper</h2>
          <span class="dock-tag" id="dock-bary-tag">INSIDE</span>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Charon Orbital Distance</span>
            <span class="slider-val" id="val-dist">${Math.round(this.barycenter.distanceKm).toLocaleString()} km</span>
          </div>
          <input id="sl-dist" class="sci-slider" type="range" min="6000" max="30000" step="100" value="${this.barycenter.distanceKm}" />
          <div class="slider-hint">Real Pluto–Charon distance: ~19,591 km (or drag Charon!).</div>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Charon / Pluto Mass Ratio</span>
            <span class="slider-val" id="val-mass">${this.barycenter.massRatioPct.toFixed(1)}%</span>
          </div>
          <input id="sl-mass" class="sci-slider" type="range" min="1" max="30" step="0.2" value="${this.barycenter.massRatioPct}" />
          <div class="slider-hint">Real Charon mass ratio: 12.2% (Earth’s Moon is only 1.2%!).</div>
        </div>

        <div class="meter-box">
          <div class="meter-row">
            <span>Barycenter Offset</span>
            <span id="val-bary-km">0 km</span>
          </div>
          <div class="meter-row" style="color: var(--text-muted);">
            <span>Pluto Radius</span>
            <span>${PLUTO_RADIUS_KM.toLocaleString()} km</span>
          </div>
          <div class="meter-row" style="margin-top:2px;">
            <span>System Type</span>
            <span id="val-sys-type" style="color:var(--warn-amber);">Standard Moon</span>
          </div>
        </div>

        <button class="action-btn" id="btn-lock-survey" type="button">Lock Real Orbital Survey</button>
        <button class="action-btn secondary" id="btn-snap-real" type="button">Load Real Pluto–Charon Data</button>
      `;

      const slDist = document.getElementById('sl-dist') as HTMLInputElement;
      const slMass = document.getElementById('sl-mass') as HTMLInputElement;
      const btnLock = document.getElementById('btn-lock-survey') as HTMLButtonElement;
      const btnSnap = document.getElementById('btn-snap-real') as HTMLButtonElement;

      slDist.addEventListener('input', () => {
        this.barycenter.distanceKm = Number(slDist.value);
        this.sound.playTick();
      });
      slMass.addEventListener('input', () => {
        this.barycenter.massRatioPct = Number(slMass.value);
        this.sound.playTick();
      });
      btnSnap.addEventListener('click', () => {
        this.sound.playClick();
        this.barycenter.distanceKm = REAL_CHARON_DIST_KM;
        this.barycenter.massRatioPct = REAL_MASS_RATIO_PCT;
        slDist.value = String(REAL_CHARON_DIST_KM);
        slMass.value = String(REAL_MASS_RATIO_PCT);
      });
      btnLock.addEventListener('click', () => {
        if (isRealSurveyCalibrated(this.barycenter)) {
          this.barycenter.surveyLocked = true;
          this.sound.playScanLock();
          this.unlockLog('log_barycenter_outside');
          this.unlockLog('log_tidal_lock');
        } else {
          this.sound.playClick();
        }
      });
    } else if (this.mode === 'atmosphere') {
      this.controlDock.innerHTML = `
        <div class="dock-header">
          <h2>Tholin Haze Decoder</h2>
          <span class="dock-tag" id="dock-atm-tag">0 / 3 LAYERS</span>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Altitude Scanner</span>
            <span class="slider-val" id="val-alt">${Math.round(this.atmosphere.altitudeKm)} km</span>
          </div>
          <input id="sl-alt" class="sci-slider" type="range" min="0" max="200" value="${this.atmosphere.altitudeKm}" />
          <div class="slider-hint">Drag directly on Pluto’s sky or slide to scan 0–200 km.</div>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">UV Scattering Filter</span>
            <span class="slider-val" id="val-uv">${Math.round(this.atmosphere.uvFilterNm)} nm</span>
          </div>
          <input id="sl-uv" class="sci-slider" type="range" min="150" max="450" value="${this.atmosphere.uvFilterNm}" />
          <div class="slider-hint">Tune UV wavelength: Troposphere ~380nm, Tholins ~260nm, Exosphere ~190nm.</div>
        </div>

        <div class="layer-pills" id="layer-pills">
          ${this.atmosphere.layers
            .map(
              (l) => `
            <div class="layer-pill ${l.decoded ? 'decoded' : ''}" id="lp-${l.id}">
              <span>${l.name}</span>
              <span class="lp-status" id="lps-${l.id}">${l.decoded ? 'DECODED' : '0%'}</span>
            </div>`
            )
            .join('')}
        </div>
      `;

      const slAlt = document.getElementById('sl-alt') as HTMLInputElement;
      const slUv = document.getElementById('sl-uv') as HTMLInputElement;
      slAlt.addEventListener('input', () => {
        this.atmosphere.altitudeKm = Number(slAlt.value);
        this.sound.playTick();
      });
      slUv.addEventListener('input', () => {
        this.atmosphere.uvFilterNm = Number(slUv.value);
        this.sound.playTick();
      });
    }

    this.updateDockTelemetry();
  }

  private updateDockTelemetry(): void {
    if (this.screen !== 'playing') return;

    if (this.mode === 'convection') {
      const cellsTag = document.getElementById('dock-cells-tag');
      const valHeat = document.getElementById('val-heat');
      const valDepth = document.getElementById('val-depth');
      const valSub = document.getElementById('val-sub');
      const valHealth = document.getElementById('val-health');
      const barHealth = document.getElementById('bar-health');
      const valFreeze = document.getElementById('val-freeze');
      const barFreeze = document.getElementById('bar-freeze');
      const valRa = document.getElementById('val-ra');

      if (cellsTag) cellsTag.textContent = `${this.convection.stabilizedCount} / ${this.convection.cells.length} CELLS`;
      if (valHeat) valHeat.textContent = `${Math.round(this.convection.heatFlux)} mW/m²`;
      if (valDepth) valDepth.textContent = `${(this.convection.iceDepth * 0.08).toFixed(1)} km`;
      if (valSub) valSub.textContent = `${Math.round(this.convection.sublimation)} µm/yr`;

      const h = Math.round(this.convection.health);
      if (valHealth) valHealth.textContent = `${h}%`;
      if (barHealth) {
        barHealth.style.width = `${h}%`;
        barHealth.style.background = h >= 66 ? 'var(--ok-green)' : h >= 35 ? 'var(--warn-amber)' : 'var(--danger-red)';
      }

      const f = Math.round(this.convection.freezeProgress);
      if (valFreeze) valFreeze.textContent = `${f}%`;
      if (barFreeze) {
        barFreeze.style.width = `${f}%`;
        barFreeze.style.background = f > 55 ? 'var(--danger-ice)' : 'var(--rim-blue)';
      }

      if (valRa) valRa.textContent = `Ra ${Math.round(this.convection.rayleighNumber)}`;

      this.statusLabel.textContent = f > 20 ? '⚠ THERMAL WARNING' : 'SPUTNIK PLANITIA MISSION';
      this.statusText.textContent =
        f > 20
          ? 'Heat flux is too low! Raise Internal Heat Flux above 45 to stop a Glacial Freeze.'
          : this.convection.stabilizedCount < this.convection.cells.length
          ? 'Keep Convection Health above 66% to stabilize all 7 cells. Try dragging a floating water-ice mountain!'
          : 'All 7 nitrogen cells stabilized! Switch to Barycenter or Blue Haze tabs to finish your Field Logs.';
    } else if (this.mode === 'barycenter') {
      const slDist = document.getElementById('sl-dist') as HTMLInputElement | null;
      if (slDist && this.barycenter.draggingCharon) {
        slDist.value = String(Math.round(this.barycenter.distanceKm));
      }
      const tag = document.getElementById('dock-bary-tag');
      const valDist = document.getElementById('val-dist');
      const valMass = document.getElementById('val-mass');
      const valBaryKm = document.getElementById('val-bary-km');
      const valSys = document.getElementById('val-sys-type');
      const btnLock = document.getElementById('btn-lock-survey') as HTMLButtonElement | null;

      if (tag) {
        tag.textContent = this.barycenter.outsidePluto ? 'OUTSIDE PLUTO!' : 'INSIDE PLUTO';
        tag.style.color = this.barycenter.outsidePluto ? 'var(--ok-green)' : 'var(--warn-amber)';
      }
      if (valDist) valDist.textContent = `${Math.round(this.barycenter.distanceKm).toLocaleString()} km`;
      if (valMass) valMass.textContent = `${this.barycenter.massRatioPct.toFixed(1)}%`;
      if (valBaryKm) valBaryKm.textContent = `${Math.round(this.barycenter.barycenterKm).toLocaleString()} km`;
      if (valSys) {
        valSys.textContent = this.barycenter.outsidePluto ? 'Binary Planet System ★' : 'Standard Planet–Moon';
        valSys.style.color = this.barycenter.outsidePluto ? 'var(--ok-green)' : 'var(--warn-amber)';
      }
      if (btnLock) {
        const calibrated = isRealSurveyCalibrated(this.barycenter);
        btnLock.disabled = !calibrated || this.barycenter.surveyLocked;
        btnLock.textContent = this.barycenter.surveyLocked
          ? '✓ Orbital Survey Locked'
          : calibrated
          ? 'Lock Real Orbital Survey ★'
          : 'Tune Near ~19,600 km & ~12%';
      }

      this.statusLabel.textContent = 'BINARY ORBITAL SURVEY';
      this.statusText.textContent = this.barycenter.outsidePluto
        ? 'The barycenter lies OUTSIDE Pluto’s 1,188 km surface! Match ~19,600 km & 12.2% mass to lock the survey.'
        : 'Increase Charon’s distance or mass ratio to pull the barycenter outside Pluto’s surface!';
    } else if (this.mode === 'atmosphere') {
      const slAlt = document.getElementById('sl-alt') as HTMLInputElement | null;
      if (slAlt && this.pointerDown) {
        slAlt.value = String(Math.round(this.atmosphere.altitudeKm));
      }
      const decodedCount = this.atmosphere.layers.filter((l) => l.decoded).length;
      const tag = document.getElementById('dock-atm-tag');
      const valAlt = document.getElementById('val-alt');
      const valUv = document.getElementById('val-uv');

      if (tag) tag.textContent = `${decodedCount} / ${this.atmosphere.layers.length} LAYERS`;
      if (valAlt) valAlt.textContent = `${Math.round(this.atmosphere.altitudeKm)} km`;
      if (valUv) valUv.textContent = `${Math.round(this.atmosphere.uvFilterNm)} nm`;

      for (const l of this.atmosphere.layers) {
        const pill = document.getElementById(`lp-${l.id}`);
        const st = document.getElementById(`lps-${l.id}`);
        if (pill) pill.classList.toggle('decoded', l.decoded);
        if (st) st.textContent = l.decoded ? 'DECODED ✓' : `${Math.round(l.scanProgress)}%`;
      }

      const aligned = getAlignedLayer(this.atmosphere);
      this.statusLabel.textContent = 'UV HAZE SPECTROMETER';
      this.statusText.textContent = aligned
        ? `Signal locked on ${aligned.name}! ${aligned.summary}`
        : 'Slide Altitude & UV Filter (or drag on the blue sky) to lock onto each atmospheric layer.';
    }
  }

  private onCanvasPointerDown(e: PointerEvent): void {
    if (this.screen !== 'playing' || this.modalOpen) return;
    this.pointerDown = true;
    const rect = this.canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const vp = this.getSimViewport();

    if (this.mode === 'convection') {
      const hit = handleConvectionPointerDown(px, py, vp, this.convection, this.getConvectionCallbacks());
      if (hit) this.sound.playClick();
    } else if (this.mode === 'barycenter') {
      const hit = handleBarycenterPointerDown(px, py, vp, this.barycenter);
      if (hit) this.sound.playClick();
    } else if (this.mode === 'atmosphere') {
      if (px >= vp.x && px <= vp.x + vp.w && py >= vp.y && py <= vp.y + vp.h) {
        handleAtmospherePointer(py, vp, this.atmosphere);
        this.sound.playTick();
      }
    }
  }

  private onCanvasPointerMove(e: PointerEvent): void {
    if (!this.pointerDown || this.screen !== 'playing' || this.modalOpen) return;
    const rect = this.canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const vp = this.getSimViewport();

    if (this.mode === 'convection') {
      handleConvectionPointerMove(px, py, vp, this.convection);
    } else if (this.mode === 'barycenter') {
      handleBarycenterPointerMove(px, py, vp, this.barycenter);
    } else if (this.mode === 'atmosphere') {
      handleAtmospherePointer(py, vp, this.atmosphere);
    }
  }

  private onCanvasPointerUp(): void {
    this.pointerDown = false;
    handleConvectionPointerUp(this.convection);
    handleBarycenterPointerUp(this.barycenter);
  }

  private getConvectionCallbacks(): ConvectionCallbacks {
    return {
      onUnlockLog: (id) => this.unlockLog(id),
      onMountainFirstDrag: () => {
        if (!this.seenBriefings.has('mountains')) {
          this.seenBriefings.add('mountains');
          this.persistSave();
          this.openConceptBriefing(CONCEPT_BRIEFINGS.mountains);
        }
      },
      onGlacialFreeze: (reason) => this.triggerGlacialFreeze(reason),
    };
  }

  public step(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.simTime += clampedDt;

    const isActivelyPlaying = this.screen === 'playing' && !this.modalOpen && !this.paused;

    if (this.screen === 'title' || this.mode === 'convection') {
      stepConvection(
        this.convection,
        clampedDt,
        this.simTime,
        this.getConvectionCallbacks(),
        isActivelyPlaying
      );
    }
    if (this.screen === 'playing' && this.mode === 'barycenter' && !this.modalOpen && !this.paused) {
      stepBarycenter(this.barycenter, clampedDt, (id) => this.unlockLog(id));
    }
    if (this.screen === 'playing' && this.mode === 'atmosphere' && !this.modalOpen && !this.paused) {
      stepAtmosphere(this.atmosphere, clampedDt, (layer, allDecoded) => {
        this.sound.playScanLock();
        if (layer.id === 'tholin_haze') {
          this.unlockLog('log_blue_haze');
        }
        if (allDecoded) {
          this.unlockLog('log_rust_snow');
        }
      });
    }

    this.updateDockTelemetry();
    this.syncWindowState();
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    // Deep space background (#070B14)
    ctx.fillStyle = '#070B14';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    if (this.images.space && this.images.space.complete && this.images.space.naturalWidth > 0) {
      const img = this.images.space;
      const scale = Math.max(this.viewW / img.naturalWidth, this.viewH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.globalAlpha = 0.88;
      ctx.drawImage(img, (this.viewW - dw) / 2, (this.viewH - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    }

    const vp = this.getSimViewport();

    if (this.screen === 'title') {
      // Live animated Pluto hero in center + distant Charon orbiting softly
      renderConvectionScene(ctx, vp, this.convection, this.simTime, this.images, true);
      if (this.images.charon && this.images.charon.complete && this.images.charon.naturalWidth > 0) {
        const orbitR = Math.min(this.viewW, this.viewH) * 0.42;
        const cx = this.viewW * 0.5 + Math.cos(this.simTime * 0.25) * orbitR * 1.15;
        const cy = this.viewH * 0.5 + Math.sin(this.simTime * 0.25) * orbitR * 0.48;
        const size = Math.max(36, Math.min(this.viewW, this.viewH) * 0.085);
        ctx.drawImage(this.images.charon, cx - size / 2, cy - size / 2, size, size);
      }
      return;
    }

    if (this.mode === 'convection') {
      renderConvectionScene(ctx, vp, this.convection, this.simTime, this.images, false);
    } else if (this.mode === 'barycenter') {
      renderBarycenterScene(ctx, vp, this.barycenter, this.images);
    } else if (this.mode === 'atmosphere') {
      renderAtmosphereScene(ctx, vp, this.atmosphere, this.simTime);
    }
  }

  private loop = (nowMs: number): void => {
    const dt = (nowMs - this.lastRafMs) / 1000;
    this.lastRafMs = nowMs;
    this.step(dt);
    this.render();
    requestAnimationFrame(this.loop);
  };

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.mode = this.mode;
    window.game.state.score = this.computeScore();
    window.game.state.lives = this.screen === 'gameover' ? 0 : 1;
    window.game.state.player = {
      mode: this.mode,
      heatFlux: Math.round(this.convection.heatFlux),
      iceDepth: Math.round(this.convection.iceDepth),
      stabilizedCells: this.convection.stabilizedCount,
      unlockedLogs: this.unlockedLogs.size,
      freezeProgress: Math.round(this.convection.freezeProgress),
      barycenterOutside: this.barycenter.outsidePluto,
      decodedLayers: this.atmosphere.layers.filter((l) => l.decoded).length,
    };
  }

  private exposeWindowGame(): void {
    window.game = {
      state: {
        screen: this.screen,
        mode: this.mode,
        score: 0,
        lives: 1,
        player: {
          mode: this.mode,
          heatFlux: Math.round(this.convection.heatFlux),
          iceDepth: Math.round(this.convection.iceDepth),
          stabilizedCells: 0,
          unlockedLogs: 0,
          freezeProgress: 0,
          barycenterOutside: false,
          decodedLayers: 0,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.render();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      setMode: (mode: GameMode) => {
        this.setMode(mode);
        this.render();
      },
      triggerFreezeTest: () => {
        this.convection.heatFlux = 5;
        this.convection.freezeProgress = 99;
        this.step(0.2);
        this.render();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new PlutoHeartApp();
});
