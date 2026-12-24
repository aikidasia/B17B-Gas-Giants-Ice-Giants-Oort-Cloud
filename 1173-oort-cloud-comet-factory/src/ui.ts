import { CONCEPT_ORDER, CONCEPTS, getTutorialStepText, MISSIONS } from './education';
import { ConceptId } from './types';
import { OrbitalSimulation } from './simulation';
import { ObservatoryRenderer } from './renderer';
import { ObservatoryAudio } from './audio';

type TelemetryTab = 'comets' | 'goals' | 'log';

export class ObservatoryUI {
  private sim: OrbitalSimulation;
  private renderer: ObservatoryRenderer;
  private audio: ObservatoryAudio;

  private activeTab: TelemetryTab = 'comets';
  private telemetryOpen: boolean;
  private isTouch = window.matchMedia('(pointer: coarse)').matches;

  // DOM Elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start')!;
  private hudYear = document.getElementById('hud-year')!;
  private hudComets = document.getElementById('hud-comets')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudSignalFill = document.getElementById('hud-signal-fill')!;
  private btnGuide = document.getElementById('btn-guide')!;
  private btnTelemetry = document.getElementById('btn-telemetry')!;
  private btnCloseTelemetry = document.getElementById('btn-close-telemetry')!;
  private btnMute = document.getElementById('btn-mute')!;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutStepBadge = document.getElementById('tut-step-badge')!;
  private tutText = document.getElementById('tut-text')!;
  private flareBanner = document.getElementById('flare-banner')!;
  private btnShield = document.getElementById('btn-shield')!;

  private telemetryPanel = document.getElementById('telemetry-panel')!;
  private telemetryBody = document.getElementById('telemetry-body')!;
  private tabComets = document.getElementById('tab-comets')!;
  private tabGoals = document.getElementById('tab-goals')!;
  private tabLog = document.getElementById('tab-log')!;

  private btnPassingStar = document.getElementById('btn-passing-star')!;
  private btnGalacticTide = document.getElementById('btn-galactic-tide')!;
  private btnViewOuter = document.getElementById('btn-view-outer')!;
  private btnViewInner = document.getElementById('btn-view-inner')!;
  private warpButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.warp-btn'));

  private conceptBackdrop = document.getElementById('concept-backdrop')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptVocab = document.getElementById('concept-vocab')!;
  private btnConceptOk = document.getElementById('btn-concept-ok')!;

  private guideBackdrop = document.getElementById('guide-backdrop')!;
  private guideList = document.getElementById('guide-list')!;
  private btnGuideClose = document.getElementById('btn-guide-close')!;

  private lastHudTick = 0;

  constructor(sim: OrbitalSimulation, renderer: ObservatoryRenderer, audio: ObservatoryAudio) {
    this.sim = sim;
    this.renderer = renderer;
    this.audio = audio;

    // Default telemetry open on wide desktop, collapsed on mobile/narrow viewports
    this.telemetryOpen = window.innerWidth >= 960;
    this.applyTelemetryVisibility();
    this.bindEvents();
    this.syncMuteButton();
    this.refreshAll();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('ui_click');
      document.body.classList.remove('on-title');
      this.titleOverlay.classList.add('hidden');
      this.sim.startGame();
      this.refreshAll();
    });

    this.btnPassingStar.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.renderer.targetZoom > 0.5) {
        this.setViewPreset('outer');
      }
      this.sim.triggerPassingStar();
    });

    this.btnGalacticTide.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.renderer.targetZoom > 0.5) {
        this.setViewPreset('outer');
      }
      this.sim.triggerGalacticTide();
    });

    this.btnViewOuter.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.setViewPreset('outer');
    });

    this.btnViewInner.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.setViewPreset('inner');
    });

    for (const btn of this.warpButtons) {
      btn.addEventListener('click', () => {
        this.audio.playSfx('ui_click');
        const warp = Number(btn.dataset.warp ?? '1');
        this.sim.setTimeWarp(warp);
        this.syncWarpButtons();
      });
    }

    this.btnShield.addEventListener('click', () => {
      this.sim.shieldTelemetry();
    });

    this.btnTelemetry.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.telemetryOpen = !this.telemetryOpen;
      this.applyTelemetryVisibility();
      if (this.telemetryOpen) this.renderTelemetryBody();
    });

    this.btnCloseTelemetry.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.telemetryOpen = false;
      this.applyTelemetryVisibility();
    });

    this.tabComets.addEventListener('click', () => this.switchTab('comets'));
    this.tabGoals.addEventListener('click', () => this.switchTab('goals'));
    this.tabLog.addEventListener('click', () => this.switchTab('log'));

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.conceptBackdrop.classList.add('hidden');
      document.body.classList.remove('modal-open');
      this.sim.dismissConceptModal();
      this.refreshAll();
    });

    this.btnGuide.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.openFieldGuide();
    });

    this.btnGuideClose.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.guideBackdrop.classList.add('hidden');
      document.body.classList.remove('modal-open');
      this.sim.dismissConceptModal();
    });

    // Simulation events
    this.sim.on('concept', (id: ConceptId) => {
      this.showConceptModal(id);
    });

    this.sim.on('stateChanged', () => {
      this.refreshAll();
    });

    this.sim.on('log', () => {
      if (this.telemetryOpen && this.activeTab === 'log') {
        this.renderTelemetryBody();
      }
    });
  }

  setViewPreset(preset: 'outer' | 'inner'): void {
    if (preset === 'outer') {
      this.renderer.setTargetZoom(0);
      this.btnViewOuter.classList.add('active');
      this.btnViewInner.classList.remove('active');
    } else {
      this.renderer.setTargetZoom(1);
      this.btnViewInner.classList.add('active');
      this.btnViewOuter.classList.remove('active');
      this.sim.notifyInnerViewOpened();
    }
  }

  private switchTab(tab: TelemetryTab): void {
    this.audio.playSfx('ui_click');
    this.activeTab = tab;
    this.tabComets.classList.toggle('active', tab === 'comets');
    this.tabGoals.classList.toggle('active', tab === 'goals');
    this.tabLog.classList.toggle('active', tab === 'log');
    this.renderTelemetryBody();
  }

  private applyTelemetryVisibility(): void {
    this.telemetryPanel.classList.toggle('collapsed', !this.telemetryOpen);
    this.btnTelemetry.classList.toggle('active', this.telemetryOpen);
  }

  syncMuteButton(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'Muted' : 'Sound On';
  }

  syncWarpButtons(): void {
    for (const btn of this.warpButtons) {
      const warp = Number(btn.dataset.warp ?? '1');
      btn.classList.toggle('active', warp === this.sim.timeWarp);
    }
  }

  showConceptModal(id: ConceptId): void {
    const def = CONCEPTS[id];
    if (!def) return;
    this.conceptTag.textContent = def.tag;
    this.conceptTitle.textContent = def.title;
    this.conceptBody.textContent = def.body;
    this.conceptVocab.innerHTML = `<strong>Key Term — ${def.vocabTerm}:</strong> ${def.vocabDef}`;
    document.body.classList.add('modal-open');
    this.conceptBackdrop.classList.remove('hidden');
  }

  private openFieldGuide(): void {
    this.sim.pausedByModal = true;
    this.guideList.innerHTML = CONCEPT_ORDER.map((id) => {
      const c = CONCEPTS[id];
      const unlocked = this.sim.seenConcepts.has(id);
      return `
        <div class="guide-item ${unlocked ? '' : 'locked'}">
          <h4>${c.title} ${unlocked ? '' : '(Undiscovered)'}</h4>
          <p>${c.body}</p>
          <p style="margin-top:6px;color:#ffd479;"><strong>${c.vocabTerm}:</strong> ${c.vocabDef}</p>
        </div>
      `;
    }).join('');
    document.body.classList.add('modal-open');
    this.guideBackdrop.classList.remove('hidden');
  }

  refreshAll(): void {
    this.syncWarpButtons();
    this.updateTopHud();
    this.updateBanners();
    if (this.telemetryOpen) {
      this.renderTelemetryBody();
    }
  }

  tick(nowMs: number): void {
    if (nowMs - this.lastHudTick < 140) return;
    this.lastHudTick = nowMs;
    this.updateTopHud();
    this.updateBanners();
    if (this.telemetryOpen && this.activeTab === 'comets') {
      this.renderTelemetryBody();
    }
  }

  private updateTopHud(): void {
    this.hudYear.textContent = this.sim.formatSimYear();
    this.hudComets.textContent = String(this.sim.activeComets.length);
    this.hudScore.textContent = String(this.sim.score);

    const sig = Math.round(this.sim.signalIntegrity);
    this.hudSignalFill.style.width = `${sig}%`;
    if (sig < 50) {
      this.hudSignalFill.style.background = 'linear-gradient(90deg, #ff5e47, #ffb347)';
    } else if (sig < 80) {
      this.hudSignalFill.style.background = 'linear-gradient(90deg, #ffb347, #ffd479)';
    } else {
      this.hudSignalFill.style.background = 'linear-gradient(90deg, #5ef2b6, #5ce1ff)';
    }

    // Sync view preset active highlight if user zoomed manually via scroll wheel
    if (this.renderer.targetZoom >= 0.55) {
      this.btnViewInner.classList.add('active');
      this.btnViewOuter.classList.remove('active');
    } else {
      this.btnViewOuter.classList.add('active');
      this.btnViewInner.classList.remove('active');
    }
  }

  private updateBanners(): void {
    const showFlare = this.sim.screen === 'playing' && this.sim.hasUnshieldedFlare();
    this.flareBanner.classList.toggle('hidden', !showFlare);

    if (this.sim.screen !== 'playing' || showFlare) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    const tut = getTutorialStepText(this.sim.tutorialStep, this.isTouch);
    if (tut) {
      this.tutStepBadge.textContent = tut.badge;
      this.tutText.innerHTML = tut.html;
      this.tutorialBanner.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }

  private renderTelemetryBody(): void {
    if (this.activeTab === 'comets') {
      if (this.sim.activeComets.length === 0) {
        this.telemetryBody.innerHTML = `
          <div class="log-entry">
            No diving comets tracked yet. Trigger a <strong>Passing Star</strong> or <strong>Galactic Tide</strong> to perturb iceballs from the Oort Cloud!
          </div>
        `;
        return;
      }

      this.telemetryBody.innerHTML = this.sim.activeComets
        .map((c) => {
          const selected = c.id === this.sim.selectedCometId;
          const distStr = c.rAU >= 100 ? `${Math.round(c.rAU).toLocaleString()} AU` : `${c.rAU.toFixed(2)} AU`;
          const periodStr =
            c.periodYears === null
              ? 'Escape Path'
              : c.periodYears >= 1000
                ? `${(c.periodYears / 1000).toFixed(1)}k yr`
                : `${c.periodYears.toFixed(1)} yr`;
          const badgeClass =
            c.jupiterInteraction !== 'none'
              ? 'slingshot'
              : c.tailIntensity > 0.25
                ? 'tail'
                : '';

          return `
            <div class="comet-card ${selected ? 'selected' : ''}" data-comet-id="${c.id}">
              <div class="comet-card-head">
                <span class="comet-name">${c.id}</span>
                <span class="comet-badge ${badgeClass}">${c.tailState}</span>
              </div>
              <div class="metric-grid">
                <div class="metric-cell"><span>Distance</span>${distStr}</div>
                <div class="metric-cell"><span>Perihelion</span>${c.perihelionAU.toFixed(2)} AU</div>
                <div class="metric-cell"><span>Eccentricity</span>e = ${c.eccentricity.toFixed(3)}</div>
                <div class="metric-cell"><span>Orbit Period</span>${periodStr}</div>
              </div>
            </div>
          `;
        })
        .join('');

      // Wire click-to-focus on comet cards
      for (const card of Array.from(this.telemetryBody.querySelectorAll<HTMLElement>('.comet-card'))) {
        card.addEventListener('click', () => {
          const id = card.dataset.cometId ?? null;
          this.sim.selectComet(id);
          const comet = this.sim.activeComets.find((c) => c.id === id);
          if (comet) {
            this.setViewPreset(comet.rAU < 18 ? 'inner' : 'outer');
          }
          this.audio.playSfx('ui_click');
        });
      }
      return;
    }

    if (this.activeTab === 'goals') {
      this.telemetryBody.innerHTML = MISSIONS.map((m) => {
        const done = this.sim.completedMissions.has(m.id);
        return `
          <div class="goal-item ${done ? 'done' : ''}">
            <span class="goal-check">${done ? '✓' : ''}</span>
            <div>
              <div>${m.title}</div>
              <div style="font-family:var(--font-mono);font-size:10px;color:#ffd479;margin-top:2px;">+${m.points} pts</div>
            </div>
          </div>
        `;
      }).join('');
      return;
    }

    // Log tab
    if (this.sim.logs.length === 0) {
      this.telemetryBody.innerHTML = `<div class="log-entry">Awaiting observatory telemetry...</div>`;
      return;
    }

    this.telemetryBody.innerHTML = this.sim.logs
      .map(
        (entry) => `
        <div class="log-entry ${entry.tone}">
          <span class="log-time">${entry.yearLabel}</span>
          ${entry.message}
        </div>
      `
      )
      .join('');
  }
}
