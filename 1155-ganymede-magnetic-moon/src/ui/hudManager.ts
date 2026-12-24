import { GLOSSARY_TERMS, LAYER_INFO, TUTORIAL_STEPS } from '../data/education';
import type { GameState, LayerId, ShieldMode } from '../types';

export interface HudCallbacks {
  onStartMission: () => void;
  onRetryMission: () => void;
  onDecayChange: (val: number) => void;
  onTidalChange: (val: number) => void;
  onShieldChange: (mode: ShieldMode) => void;
  onStabilizeStart: () => void;
  onStabilizeEnd: () => void;
  onToggleMute: () => boolean;
  onPopupNext: () => void;
  onPopupSkip: () => void;
  onOpenTutorial: () => void;
  onCloseLayerInspector: () => void;
  onGlossaryToggle: (open: boolean) => void;
}

export class HudManager {
  private cb: HudCallbacks;
  private glossaryOpen = false;
  private lastPopupId: string | null = null;
  private lastScreen: string = '';
  private lastLayer: LayerId | null = null;
  private isCoarsePointer = false;

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private endOverlay: HTMLElement;
  private popupOverlay: HTMLElement;
  private glossaryOverlay: HTMLElement;
  private layerCard: HTMLElement;

  private phaseBadge: HTMLElement;
  private phaseGoalEl: HTMLElement;
  private dataBarFill: HTMLElement;
  private dataText: HTMLElement;
  private scoreText: HTMLElement;
  private integrityVal: HTMLElement;
  private integrityBar: HTMLElement;
  private magVal: HTMLElement;
  private magBar: HTMLElement;
  private statusBanner: HTMLElement;
  private controlsHint: HTMLElement;

  private decaySlider: HTMLInputElement;
  private decayVal: HTMLElement;
  private tidalSlider: HTMLInputElement;
  private tidalVal: HTMLElement;
  private coreTempMarker: HTMLElement;
  private coreTempVal: HTMLElement;
  private coreStatusPill: HTMLElement;

  private shieldBtns: Record<ShieldMode, HTMLButtonElement>;
  private shieldDock: HTMLElement;
  private stabilizeBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;

  private popupBadge: HTMLElement;
  private popupTitle: HTMLElement;
  private popupBody: HTMLElement;
  private popupNote: HTMLElement;
  private popupNextBtn: HTMLButtonElement;
  private popupSkipBtn: HTMLButtonElement;

  private layerName: HTMLElement;
  private layerDepth: HTMLElement;
  private layerSummary: HTMLElement;
  private layerFact: HTMLElement;
  private layerSwatch: HTMLElement;

  private endTitle: HTMLElement;
  private endSubtitle: HTMLElement;
  private endStats: HTMLElement;

  constructor(cb: HudCallbacks) {
    this.cb = cb;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;

    const el = <T extends HTMLElement>(id: string): T => {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing DOM element #${id}`);
      return node as T;
    };

    this.titleOverlay = el('title-overlay');
    this.hudRoot = el('hud-root');
    this.endOverlay = el('end-overlay');
    this.popupOverlay = el('popup-overlay');
    this.glossaryOverlay = el('glossary-overlay');
    this.layerCard = el('layer-card');

    this.phaseBadge = el('hud-phase-badge');
    this.phaseGoalEl = el('hud-phase-goal');
    this.dataBarFill = el('hud-data-fill');
    this.dataText = el('hud-data-text');
    this.scoreText = el('hud-score-text');
    this.integrityVal = el('hud-integrity-val');
    this.integrityBar = el('hud-integrity-bar');
    this.magVal = el('hud-mag-val');
    this.magBar = el('hud-mag-bar');
    this.statusBanner = el('hud-banner');
    this.controlsHint = el('hud-controls-hint');

    this.decaySlider = el<HTMLInputElement>('slider-decay');
    this.decayVal = el('val-decay');
    this.tidalSlider = el<HTMLInputElement>('slider-tidal');
    this.tidalVal = el('val-tidal');
    this.coreTempMarker = el('core-temp-marker');
    this.coreTempVal = el('core-temp-val');
    this.coreStatusPill = el('core-status-pill');

    this.shieldBtns = {
      balanced: el<HTMLButtonElement>('shield-balanced'),
      probe: el<HTMLButtonElement>('shield-probe'),
      core: el<HTMLButtonElement>('shield-core'),
    };
    this.shieldDock = el('shield-dock');
    this.stabilizeBtn = el<HTMLButtonElement>('btn-stabilize');
    this.muteBtn = el<HTMLButtonElement>('btn-mute');

    this.popupBadge = el('popup-badge');
    this.popupTitle = el('popup-title');
    this.popupBody = el('popup-body');
    this.popupNote = el('popup-note');
    this.popupNextBtn = el<HTMLButtonElement>('btn-popup-next');
    this.popupSkipBtn = el<HTMLButtonElement>('btn-popup-skip');

    this.layerName = el('layer-name');
    this.layerDepth = el('layer-depth');
    this.layerSummary = el('layer-summary');
    this.layerFact = el('layer-fact');
    this.layerSwatch = el('layer-swatch');

    this.endTitle = el('end-title');
    this.endSubtitle = el('end-subtitle');
    this.endStats = el('end-stats');

    this.populateGlossary();
    this.bindEvents();
    this.updateControlsHint();
  }

  private populateGlossary(): void {
    const list = document.getElementById('glossary-list');
    if (!list) return;
    list.innerHTML = '';
    for (const item of GLOSSARY_TERMS) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.innerHTML = `
        <div class="glossary-item-head">
          <span class="glossary-term">${item.term}</span>
          <span class="glossary-cat cat-${item.category.toLowerCase().replace(/\s+/g, '-')}">${item.category}</span>
        </div>
        <p class="glossary-def">${item.definition}</p>
      `;
      list.appendChild(card);
    }
  }

  private updateControlsHint(): void {
    if (this.isCoarsePointer) {
      this.controlsHint.textContent = 'Drag space to steer • Tap Ganymede layers to inspect';
    } else {
      this.controlsHint.textContent = 'WASD / Arrows or Drag to steer • SPACE: Stabilize • Click layers to inspect';
    }
  }

  private bindEvents(): void {
    document.getElementById('btn-launch')?.addEventListener('click', () => {
      this.cb.onStartMission();
    });

    document.getElementById('btn-title-glossary')?.addEventListener('click', () => {
      this.setGlossaryOpen(true);
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.setGlossaryOpen(true);
    });

    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.setGlossaryOpen(false);
    });

    document.getElementById('btn-help')?.addEventListener('click', () => {
      this.cb.onOpenTutorial();
    });

    document.getElementById('btn-retry')?.addEventListener('click', () => {
      this.cb.onRetryMission();
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.syncMuteIcon(muted);
    });

    this.decaySlider.addEventListener('input', () => {
      const v = Number(this.decaySlider.value);
      this.cb.onDecayChange(v);
    });

    this.tidalSlider.addEventListener('input', () => {
      const v = Number(this.tidalSlider.value);
      this.cb.onTidalChange(v);
    });

    (['balanced', 'probe', 'core'] as ShieldMode[]).forEach((mode) => {
      this.shieldBtns[mode].addEventListener('click', () => {
        this.cb.onShieldChange(mode);
      });
    });

    // Stabilize Orbit hold button (pointer + touch friendly)
    const startStab = (e: Event) => {
      e.preventDefault();
      this.cb.onStabilizeStart();
      this.stabilizeBtn.classList.add('active');
    };
    const endStab = () => {
      this.cb.onStabilizeEnd();
      this.stabilizeBtn.classList.remove('active');
    };
    this.stabilizeBtn.addEventListener('pointerdown', startStab);
    window.addEventListener('pointerup', endStab);
    window.addEventListener('pointercancel', endStab);

    this.popupNextBtn.addEventListener('click', () => {
      this.cb.onPopupNext();
    });
    this.popupSkipBtn.addEventListener('click', () => {
      this.cb.onPopupSkip();
    });

    document.getElementById('btn-layer-close')?.addEventListener('click', () => {
      this.cb.onCloseLayerInspector();
    });
  }

  public setGlossaryOpen(open: boolean): void {
    this.glossaryOpen = open;
    this.glossaryOverlay.classList.toggle('hidden', !open);
    if (this.lastScreen === 'playing') {
      this.hudRoot.classList.toggle('hidden', open);
    }
    this.cb.onGlossaryToggle(open);
  }

  public isGlossaryOpen(): boolean {
    return this.glossaryOpen;
  }

  public syncMuteIcon(muted: boolean): void {
    this.muteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.muteBtn.classList.toggle('muted', muted);
  }

  public sync(state: GameState): void {
    // 1. Screen transitions
    if (state.screen !== this.lastScreen) {
      this.lastScreen = state.screen;
      this.titleOverlay.classList.toggle('hidden', state.screen !== 'title');
      const isEnd = state.screen === 'victory' || state.screen === 'gameover';
      this.hudRoot.classList.toggle('hidden', state.screen === 'title' || isEnd || this.glossaryOpen);
      this.endOverlay.classList.toggle('hidden', !isEnd);

      if (isEnd) {
        if (state.screen === 'victory') {
          this.endTitle.textContent = 'ORBITAL SURVEY COMPLETE!';
          this.endTitle.className = 'end-title victory';
          this.endSubtitle.textContent =
            'You balanced Ganymede’s molten-iron dynamo, mapped its hidden subsurface ocean, and guided the JUICE orbiter safely through Jupiter’s magnetic storms!';
        } else {
          this.endTitle.textContent = 'PROBE HULL COMPROMISED';
          this.endTitle.className = 'end-title gameover';
          this.endSubtitle.textContent =
            'Intense radiation or low-altitude ice impact disabled the orbiter. Reroute shields to "Probe" during Solar Flare Surges and keep Core Temp in the green zone!';
        }
        this.endStats.innerHTML = `
          <div class="end-stat"><span>Science Data</span><strong>${state.mission.scienceData} MB</strong></div>
          <div class="end-stat"><span>Mission Score</span><strong>${state.score}</strong></div>
          <div class="end-stat"><span>Best Score</span><strong>${state.highScore}</strong></div>
          <div class="end-stat"><span>Zones Scanned</span><strong>${state.mission.waypointsCompleted}</strong></div>
        `;
      }
    }

    if (state.screen === 'title') return;

    // 2. Top HUD telemetry
    this.phaseBadge.textContent = `PHASE ${state.mission.phase}/3`;
    this.phaseGoalEl.textContent = state.mission.phaseGoal;
    const dataPct = Math.min(100, (state.mission.scienceData / state.mission.targetData) * 100);
    this.dataBarFill.style.width = `${dataPct.toFixed(1)}%`;
    this.dataText.textContent = `${state.mission.scienceData} / ${state.mission.targetData}`;
    this.scoreText.textContent = `${state.score}`;

    const integ = Math.round(state.probe.integrity);
    this.integrityVal.textContent = `${integ}%`;
    this.integrityBar.style.width = `${integ}%`;
    this.integrityBar.className = `mini-bar-fill ${integ < 35 ? 'danger' : integ < 65 ? 'warn' : 'ok'}`;

    const mag = Math.round(state.interior.magneticField);
    this.magVal.textContent = `${mag}%`;
    this.magBar.style.width = `${mag}%`;
    this.magBar.className = `mini-bar-fill ${mag < 35 ? 'danger' : 'cyan'}`;

    // Status Banner (hidden while coach card is open to avoid clutter on compact screens)
    if (state.activePopup) {
      this.statusBanner.className = 'hud-banner hidden';
    } else if (state.bannerTimer > 0 && state.statusBanner) {
      this.statusBanner.textContent = state.statusBanner;
      this.statusBanner.className = `hud-banner tone-${state.bannerTone}`;
    } else if (state.flare.phase === 'warning') {
      this.statusBanner.textContent = `SOLAR FLARE IN ${Math.ceil(state.flare.timer)}s — REROUTE SHIELDS!`;
      this.statusBanner.className = 'hud-banner tone-alert';
    } else if (state.flare.phase === 'active') {
      this.statusBanner.textContent = `SOLAR FLARE SURGE (${Math.ceil(state.flare.timer)}s) — SHIELD: ${state.shieldMode.toUpperCase()}`;
      this.statusBanner.className = 'hud-banner tone-alert';
    } else {
      this.statusBanner.className = 'hud-banner hidden';
    }

    // 3. Interior Core Controls
    if (document.activeElement !== this.decaySlider) {
      this.decaySlider.value = String(Math.round(state.interior.radioactiveDecay));
    }
    this.decayVal.textContent = `${Math.round(state.interior.radioactiveDecay)}%`;

    if (document.activeElement !== this.tidalSlider) {
      this.tidalSlider.value = String(Math.round(state.interior.tidalFriction));
    }
    this.tidalVal.textContent = `${Math.round(state.interior.tidalFriction)}%`;

    const temp = Math.round(state.interior.coreTemp);
    this.coreTempVal.textContent = `${temp}°`;
    this.coreTempMarker.style.left = `${Math.max(2, Math.min(98, temp))}%`;
    if (state.interior.status === 'optimal') {
      this.coreStatusPill.textContent = 'OPTIMAL';
      this.coreStatusPill.className = 'status-pill optimal';
    } else if (state.interior.status === 'cold') {
      this.coreStatusPill.textContent = 'COOLING';
      this.coreStatusPill.className = 'status-pill cold';
    } else {
      this.coreStatusPill.textContent = 'OVERHEAT';
      this.coreStatusPill.className = 'status-pill hot';
    }

    // 4. Shield Reroute buttons
    (['balanced', 'probe', 'core'] as ShieldMode[]).forEach((m) => {
      this.shieldBtns[m].classList.toggle('selected', state.shieldMode === m);
    });
    this.shieldDock.classList.toggle('flare-alert', state.flare.phase !== 'calm');
    this.stabilizeBtn.classList.toggle('active', state.probe.stabilizing);

    // 5. Layer Inspector Card
    if (state.selectedLayer !== this.lastLayer) {
      this.lastLayer = state.selectedLayer;
      if (state.selectedLayer) {
        const info = LAYER_INFO[state.selectedLayer];
        this.layerSwatch.style.background = info.color;
        this.layerName.textContent = info.name;
        this.layerDepth.textContent = info.depthLabel;
        this.layerSummary.textContent = info.summary;
        this.layerFact.textContent = info.funFact;
        this.layerCard.classList.remove('hidden');
      } else {
        this.layerCard.classList.add('hidden');
      }
    }

    // 6. Educational Pop-Up Wizard
    const popupId = state.activePopup?.id ?? null;
    if (popupId !== this.lastPopupId) {
      this.lastPopupId = popupId;
      if (state.activePopup) {
        const p = state.activePopup;
        this.popupBadge.textContent = p.badge;
        this.popupTitle.textContent = p.title;
        this.popupBody.textContent = p.body;
        if (p.realWorldNote) {
          this.popupNote.textContent = p.realWorldNote;
          this.popupNote.classList.remove('hidden');
        } else {
          this.popupNote.classList.add('hidden');
        }
        if (p.isTutorial) {
          const isLast = (p.stepIndex ?? 1) >= TUTORIAL_STEPS.length;
          this.popupNextBtn.textContent = isLast ? 'Start Orbiting' : 'Next Tip →';
          this.popupSkipBtn.classList.remove('hidden');
        } else {
          this.popupNextBtn.textContent = 'Got It';
          this.popupSkipBtn.classList.add('hidden');
        }
        this.popupOverlay.classList.remove('hidden');
      } else {
        this.popupOverlay.classList.add('hidden');
      }
    }
  }
}
