import { SimulationEngine } from '../systems/simulation';
import { SoundController } from '../systems/audio';
import {
  EDUCATION_CONCEPTS,
  MISSION_PHASES,
  TUTORIAL_STEPS,
} from '../data/education';
import { ConceptId, SimulationState, ViewMode } from '../types';

export class HudController {
  private root: HTMLElement;
  private toastEl: HTMLElement;
  private sim: SimulationEngine;
  private sound: SoundController;

  // Persistent DOM refs
  private titleOverlay!: HTMLElement;
  private topHud!: HTMLElement;
  private midHud!: HTMLElement;
  private bottomHud!: HTMLElement;
  private modalHost!: HTMLElement;

  // Dynamic elements updated on state change
  private phaseLabelEl!: HTMLElement;
  private progressPctEl!: HTMLElement;
  private progressFillEl!: HTMLElement;
  private valFlexEl!: HTMLElement;
  private valVolcEl!: HTMLElement;
  private valPlumeEl!: HTMLElement;
  private valIntegrityEl!: HTMLElement;
  private objectiveChipEl!: HTMLElement;
  private hazardContainerEl!: HTMLElement;
  private tutorialContainerEl!: HTMLElement;

  private eccSlider!: HTMLInputElement;
  private eccValEl!: HTMLElement;
  private eccTargetEl!: HTMLElement;
  private resSlider!: HTMLInputElement;
  private resValEl!: HTMLElement;
  private resTargetEl!: HTMLElement;
  private controlDeckEl!: HTMLElement;

  private viewBtns: Record<ViewMode, HTMLButtonElement> = {} as Record<ViewMode, HTMLButtonElement>;
  private timeBtns: Record<number, HTMLButtonElement> = {} as Record<number, HTMLButtonElement>;
  private muteBtn!: HTMLButtonElement;

  private lastToastNonce = 0;
  private toastTimeout: number | null = null;
  private renderedHazardKey = '';
  private renderedModalKey = '';
  private renderedTutorialKey = '';
  private deckCollapsed = false;

  constructor(sim: SimulationEngine, sound: SoundController) {
    this.sim = sim;
    this.sound = sound;
    this.root = document.getElementById('ui-root') as HTMLElement;

    this.buildSkeleton();
    this.bindEvents();
    this.render(this.sim.state);
  }

  private buildSkeleton(): void {
    this.root.innerHTML = '';

    // 1. Title Overlay (dismisses cleanly on first click/tap)
    this.titleOverlay = document.createElement('div');
    this.titleOverlay.className = 'title-overlay';
    this.titleOverlay.innerHTML = `
      <div class="title-card">
        <div class="title-badge">Jovian Geophysics Observatory</div>
        <h1 class="title-heading">IO: VOLCANIC RESONANCE</h1>
        <p class="title-subtitle">
          Step into the role of a tidal-volcanism geophysicist. Tune Jupiter’s 1:2:4 Laplace orbital resonance, flex Io’s solid rock crust by 100 meters, and monitor 400 active sulfur volcanoes!
        </p>
        <div class="title-pills">
          <span class="title-pill">1:2:4 Laplace Resonance</span>
          <span class="title-pill">100m Rock Tides</span>
          <span class="title-pill">300 km Sulfur Plumes</span>
          <span class="title-pill">Plasma Torus &amp; Auroras</span>
        </div>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button id="btn-launch-mission" class="btn-primary">Launch Mission</button>
        </div>
      </div>
    `;

    // 2. Top HUD
    this.topHud = document.createElement('div');
    this.topHud.className = 'top-hud hidden';
    this.topHud.innerHTML = `
      <div class="hud-group interactive">
        <div class="mission-block">
          <div class="mission-title-row">
            <span id="hud-phase-label">Phase 1: Resonance Calibration</span>
            <span id="hud-progress-pct">0%</span>
          </div>
          <div class="progress-track">
            <div id="hud-progress-fill" class="progress-fill"></div>
          </div>
        </div>
        <div class="telemetry-metrics">
          <div class="metric">
            <span class="metric-label">Crust Flex</span>
            <span id="val-flex" class="metric-val warn">42 m</span>
          </div>
          <div class="metric">
            <span class="metric-label">Volcanoes</span>
            <span id="val-volc" class="metric-val hot">180</span>
          </div>
          <div class="metric">
            <span class="metric-label">Max Plume</span>
            <span id="val-plume" class="metric-val plasma">135 km</span>
          </div>
          <div class="metric">
            <span class="metric-label">Probe</span>
            <span id="val-integrity" class="metric-val good">100%</span>
          </div>
        </div>
      </div>
      <div class="hud-group interactive view-bar">
        <button id="btn-view-orbital" class="btn-secondary active" title="Orbital Resonance View (1)">Orbit</button>
        <button id="btn-view-surface" class="btn-secondary" title="Io Crust & Plumes View (2)">Io Crust</button>
        <button id="btn-view-split" class="btn-secondary" title="Split Dual View (3)">Split</button>
        <button id="btn-glossary" class="btn-secondary" title="K-12 Science Field Guide">Guide</button>
        <button id="btn-mute" class="btn-secondary" title="Toggle Audio">SFX: ON</button>
      </div>
    `;

    // 3. Mid HUD (Objective chip, Toast Banner, Active Hazard Banner, Tutorial Card)
    this.midHud = document.createElement('div');
    this.midHud.className = 'mid-hud hidden';
    this.midHud.innerHTML = `
      <div id="objective-chip" class="objective-chip"></div>
      <div id="toast-banner" class="toast-banner"></div>
      <div id="hazard-container" class="interactive" style="width:100%; display:flex; justify-content:center;"></div>
      <div id="tutorial-container" class="interactive" style="width:100%; display:flex; justify-content:center;"></div>
    `;
    this.toastEl = this.midHud.querySelector('#toast-banner') as HTMLElement;

    // 4. Bottom Control Deck
    this.bottomHud = document.createElement('div');
    this.bottomHud.className = 'bottom-hud hidden';
    this.bottomHud.innerHTML = `
      <div id="control-deck" class="control-deck interactive">
        <button id="btn-toggle-deck" class="btn-secondary deck-toggle-btn">Controls</button>
        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-label">Orbital Eccentricity (e)</span>
            <span id="ecc-val" class="slider-value">0.0022</span>
          </div>
          <div class="slider-wrap">
            <div id="ecc-target" class="target-zone-bar"></div>
            <input id="ecc-slider" type="range" min="0" max="0.012" step="0.0001" value="0.0022" />
          </div>
        </div>
        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-label">Laplace Resonance Pull</span>
            <span id="res-val" class="slider-value">48%</span>
          </div>
          <div class="slider-wrap">
            <div id="res-target" class="target-zone-bar"></div>
            <input id="res-slider" type="range" min="0" max="100" step="1" value="48" />
          </div>
        </div>
        <div class="time-controls">
          <button id="btn-t-0" class="btn-secondary" title="Pause (Space)">Pause</button>
          <button id="btn-t-05" class="btn-secondary">0.5×</button>
          <button id="btn-t-1" class="btn-secondary active">1×</button>
          <button id="btn-t-2" class="btn-secondary">2×</button>
        </div>
      </div>
    `;

    // 5. Modal Host (Concept Pop-Ups, Glossary, Victory/GameOver)
    this.modalHost = document.createElement('div');
    this.modalHost.className = 'hidden';

    this.root.appendChild(this.titleOverlay);
    this.root.appendChild(this.topHud);
    this.root.appendChild(this.midHud);
    this.root.appendChild(this.bottomHud);
    this.root.appendChild(this.modalHost);

    // Grab refs
    this.phaseLabelEl = this.topHud.querySelector('#hud-phase-label') as HTMLElement;
    this.progressPctEl = this.topHud.querySelector('#hud-progress-pct') as HTMLElement;
    this.progressFillEl = this.topHud.querySelector('#hud-progress-fill') as HTMLElement;
    this.valFlexEl = this.topHud.querySelector('#val-flex') as HTMLElement;
    this.valVolcEl = this.topHud.querySelector('#val-volc') as HTMLElement;
    this.valPlumeEl = this.topHud.querySelector('#val-plume') as HTMLElement;
    this.valIntegrityEl = this.topHud.querySelector('#val-integrity') as HTMLElement;

    this.objectiveChipEl = this.midHud.querySelector('#objective-chip') as HTMLElement;
    this.hazardContainerEl = this.midHud.querySelector('#hazard-container') as HTMLElement;
    this.tutorialContainerEl = this.midHud.querySelector('#tutorial-container') as HTMLElement;

    this.controlDeckEl = this.bottomHud.querySelector('#control-deck') as HTMLElement;
    this.eccSlider = this.bottomHud.querySelector('#ecc-slider') as HTMLInputElement;
    this.eccValEl = this.bottomHud.querySelector('#ecc-val') as HTMLElement;
    this.eccTargetEl = this.bottomHud.querySelector('#ecc-target') as HTMLElement;
    this.resSlider = this.bottomHud.querySelector('#res-slider') as HTMLInputElement;
    this.resValEl = this.bottomHud.querySelector('#res-val') as HTMLElement;
    this.resTargetEl = this.bottomHud.querySelector('#res-target') as HTMLElement;

    this.viewBtns = {
      orbital: this.topHud.querySelector('#btn-view-orbital') as HTMLButtonElement,
      surface: this.topHud.querySelector('#btn-view-surface') as HTMLButtonElement,
      split: this.topHud.querySelector('#btn-view-split') as HTMLButtonElement,
    };

    this.timeBtns = {
      0: this.bottomHud.querySelector('#btn-t-0') as HTMLButtonElement,
      0.5: this.bottomHud.querySelector('#btn-t-05') as HTMLButtonElement,
      1: this.bottomHud.querySelector('#btn-t-1') as HTMLButtonElement,
      2: this.bottomHud.querySelector('#btn-t-2') as HTMLButtonElement,
    };

    this.muteBtn = this.topHud.querySelector('#btn-mute') as HTMLButtonElement;
  }

  private bindEvents(): void {
    const launchBtn = this.titleOverlay.querySelector('#btn-launch-mission') as HTMLButtonElement;
    launchBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playSuccess();
      this.sim.startMission(false);
    });

    this.viewBtns.orbital.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.setViewMode('orbital');
    });
    this.viewBtns.surface.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.setViewMode('surface');
    });
    this.viewBtns.split.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.setViewMode('split');
    });

    (this.topHud.querySelector('#btn-glossary') as HTMLButtonElement).addEventListener('click', () => {
      this.sound.playClick();
      this.sim.openGlossary(!this.sim.state.glossaryOpen);
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.muteBtn.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    });

    this.eccSlider.addEventListener('input', () => {
      this.sim.setEccentricity(parseFloat(this.eccSlider.value));
    });
    this.resSlider.addEventListener('input', () => {
      this.sim.setResonancePull(parseFloat(this.resSlider.value));
    });

    for (const scale of [0, 0.5, 1, 2]) {
      this.timeBtns[scale].addEventListener('click', () => {
        this.sound.playClick();
        this.sim.setTimeScale(scale);
      });
    }

    const deckToggle = this.bottomHud.querySelector('#btn-toggle-deck') as HTMLButtonElement;
    deckToggle.addEventListener('click', () => {
      this.deckCollapsed = !this.deckCollapsed;
      this.controlDeckEl.classList.toggle('collapsed', this.deckCollapsed);
      deckToggle.textContent = this.deckCollapsed ? 'Show Controls' : 'Hide Controls';
    });

    this.sim.on('stateChanged', (s) => this.render(s));
  }

  public render(state: SimulationState): void {
    const isTitle = state.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.midHud.classList.toggle('hidden', isTitle);
    this.bottomHud.classList.toggle('hidden', isTitle);

    if (isTitle) {
      this.modalHost.classList.add('hidden');
      return;
    }

    // Toast notification
    if (state.lastEventNonce !== this.lastToastNonce && state.lastEventMessage) {
      this.lastToastNonce = state.lastEventNonce;
      this.showToast(state.lastEventMessage);
    }

    // Top HUD readouts
    const phase = MISSION_PHASES[state.phaseIndex] ?? MISSION_PHASES[0];
    this.phaseLabelEl.textContent = state.sandboxMode ? 'Free Sandbox Mode' : phase.name;
    const pct = Math.round(state.researchProgress);
    this.progressPctEl.textContent = state.sandboxMode ? `Score ${state.score}` : `${pct}%`;
    this.progressFillEl.style.width = `${state.sandboxMode ? 100 : pct}%`;

    this.valFlexEl.textContent = `${state.tidalFlexMeters.toFixed(0)} m`;
    this.valVolcEl.textContent = `${state.activeVolcanoes}`;
    this.valPlumeEl.textContent = `${state.maxPlumeKm} km`;
    this.valIntegrityEl.textContent = `${state.probeIntegrity}%`;
    this.valIntegrityEl.className = `metric-val ${
      state.probeIntegrity > 60 ? 'good' : state.probeIntegrity > 30 ? 'warn' : 'hot'
    }`;

    // View buttons
    (['orbital', 'surface', 'split'] as ViewMode[]).forEach((m) => {
      this.viewBtns[m].classList.toggle('active', state.viewMode === m);
    });

    // Time buttons
    ([0, 0.5, 1, 2] as const).forEach((t) => {
      const isActive = t === 0 ? state.paused : !state.paused && state.timeScale === t;
      this.timeBtns[t].classList.toggle('active', isActive);
    });

    this.muteBtn.textContent = this.sound.isMuted() ? 'SFX: OFF' : 'SFX: ON';

    // Sliders & green target zone bars
    if (document.activeElement !== this.eccSlider) {
      this.eccSlider.value = state.eccentricity.toFixed(4);
    }
    this.eccValEl.textContent = state.eccentricity.toFixed(4);
    const eccMinPct = (state.targetEccMin / 0.012) * 100;
    const eccMaxPct = (state.targetEccMax / 0.012) * 100;
    this.eccTargetEl.style.left = `${eccMinPct}%`;
    this.eccTargetEl.style.width = `${Math.max(4, eccMaxPct - eccMinPct)}%`;

    if (document.activeElement !== this.resSlider) {
      this.resSlider.value = String(Math.round(state.resonancePull));
    }
    this.resValEl.textContent = `${Math.round(state.resonancePull)}%`;
    this.resTargetEl.style.left = `${state.targetResMin}%`;
    this.resTargetEl.style.width = `${Math.max(4, state.targetResMax - state.targetResMin)}%`;

    // Objective chip
    if (state.activeHazard) {
      this.objectiveChipEl.classList.add('hidden');
    } else {
      this.objectiveChipEl.classList.remove('hidden');
      const zoneStatus = state.inOptimalZone
        ? '<strong style="color:#4ade80">OPTIMAL TIDAL ZONE</strong>'
        : '<strong style="color:#f4d03f">TUNE SLIDERS TO GREEN ZONE</strong>';
      this.objectiveChipEl.innerHTML = `${zoneStatus} • ${phase.objectiveText}`;
    }

    // Active Hazard Banner
    this.renderHazardBanner(state);

    // Tutorial Card
    this.renderTutorial(state);

    // Modals (Concept / Glossary / Victory / GameOver)
    this.renderModals(state);
  }

  private renderHazardBanner(state: SimulationState): void {
    const h = state.activeHazard;
    if (!h) {
      if (this.renderedHazardKey !== '') {
        this.renderedHazardKey = '';
        this.hazardContainerEl.innerHTML = '';
      }
      return;
    }

    const key = `${h.type}:${h.targetFreqMHz ?? 0}:${h.targetVolcanoId ?? ''}`;
    if (this.renderedHazardKey !== key) {
      this.renderedHazardKey = key;
      let actionHtml = '';
      if (h.type === 'crustal_fissure') {
        actionHtml = `<button id="btn-haz-vent" class="btn-hazard">Vent Magma Pressure</button>`;
      } else if (h.type === 'radiation_surge') {
        actionHtml = `
          <button id="btn-haz-shield" class="btn-hazard">Boost Shields</button>
          <span id="haz-shield-readout" class="freq-readout">Shield: ${Math.round(state.shieldPower)}% / ${h.shieldThreshold}%</span>
        `;
      } else if (h.type === 'signal_reboot') {
        actionHtml = `
          <div class="freq-tuner">
            <input id="haz-freq-slider" type="range" min="120" max="240" step="1" value="${h.currentFreqMHz ?? 150}" />
            <span id="haz-freq-readout" class="freq-readout">${h.currentFreqMHz ?? 150} / ${h.targetFreqMHz} MHz</span>
          </div>
        `;
      } else if (h.type === 'resonance_shift') {
        actionHtml = `<span class="freq-readout" style="color:#f4d03f">Tune bottom Eccentricity &amp; Resonance sliders into green bands!</span>`;
      } else if (h.type === 'plume_surge') {
        actionHtml = `<button id="btn-haz-evac" class="btn-hazard">Issue Plume Evacuation Alert</button>`;
      }

      this.hazardContainerEl.innerHTML = `
        <div class="hazard-banner">
          <div class="hazard-header">
            <span class="hazard-title">⚠ ${h.title}</span>
            <span id="haz-timer" class="hazard-timer">${h.timeRemaining.toFixed(1)}s</span>
          </div>
          <div class="hazard-desc">${h.description}</div>
          <div class="hazard-actions">${actionHtml}</div>
        </div>
      `;

      const ventBtn = this.hazardContainerEl.querySelector('#btn-haz-vent');
      ventBtn?.addEventListener('click', () => this.sim.ventCrustalFissure());

      const shieldBtn = this.hazardContainerEl.querySelector('#btn-haz-shield');
      shieldBtn?.addEventListener('click', () => this.sim.toggleShieldBoost(true));

      const evacBtn = this.hazardContainerEl.querySelector('#btn-haz-evac');
      evacBtn?.addEventListener('click', () => this.sim.triggerPlumeEvacuation());

      const freqSlider = this.hazardContainerEl.querySelector('#haz-freq-slider') as HTMLInputElement | null;
      freqSlider?.addEventListener('input', () => {
        this.sim.setSignalFrequency(parseFloat(freqSlider.value));
      });
    }

    // Live updates inside hazard banner
    const timerEl = this.hazardContainerEl.querySelector('#haz-timer');
    if (timerEl) timerEl.textContent = `${h.timeRemaining.toFixed(1)}s`;

    const shieldReadout = this.hazardContainerEl.querySelector('#haz-shield-readout');
    if (shieldReadout) {
      shieldReadout.textContent = `Shield: ${Math.round(state.shieldPower)}% / ${h.shieldThreshold ?? 80}%`;
    }

    const freqReadout = this.hazardContainerEl.querySelector('#haz-freq-readout');
    if (freqReadout) {
      freqReadout.textContent = `${Math.round(h.currentFreqMHz ?? 150)} / ${h.targetFreqMHz} MHz`;
    }
  }

  private renderTutorial(state: SimulationState): void {
    if (!state.tutorialActive || state.screen !== 'playing') {
      if (this.renderedTutorialKey !== '') {
        this.renderedTutorialKey = '';
        this.tutorialContainerEl.innerHTML = '';
      }
      return;
    }

    const step = TUTORIAL_STEPS[state.tutorialStepIndex];
    const key = step ? step.id : '';
    if (this.renderedTutorialKey === key) return;
    this.renderedTutorialKey = key;

    const isLast = state.tutorialStepIndex >= TUTORIAL_STEPS.length - 1;
    this.tutorialContainerEl.innerHTML = `
      <div class="tutorial-card">
        <div class="tutorial-head">
          <span class="tutorial-step">${step.stepLabel}</span>
          <button id="btn-tut-skip" class="btn-secondary" style="min-height:30px; padding:4px 10px; font-size:12px;">Skip</button>
        </div>
        <div style="font-weight:700; font-size:16px; color:#f4d03f; margin-bottom:4px;">${step.title}</div>
        <div class="tutorial-text">${step.instruction}</div>
        <div class="tutorial-actions">
          <span style="font-size:12px; color:#b8e8ff;">${step.hint}</span>
          <button id="btn-tut-next" class="btn-primary" style="min-height:38px; padding:7px 18px; font-size:14px;">${isLast ? 'Begin Research' : 'Next'}</button>
        </div>
      </div>
    `;

    this.tutorialContainerEl.querySelector('#btn-tut-next')?.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.advanceTutorial();
    });
    this.tutorialContainerEl.querySelector('#btn-tut-skip')?.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.skipTutorial();
    });
  }

  private renderModals(state: SimulationState): void {
    let modalKey = '';
    if (state.screen === 'victory') modalKey = 'victory';
    else if (state.screen === 'gameover') modalKey = 'gameover';
    else if (state.glossaryOpen) modalKey = 'glossary';
    else if (state.pendingConcept) modalKey = `concept:${state.pendingConcept}`;

    if (modalKey === '') {
      if (this.renderedModalKey !== '') {
        this.renderedModalKey = '';
        this.modalHost.className = 'hidden';
        this.modalHost.innerHTML = '';
      }
      return;
    }

    if (this.renderedModalKey === modalKey) return;
    this.renderedModalKey = modalKey;
    this.modalHost.className = 'modal-backdrop';

    if (state.screen === 'victory') {
      this.modalHost.innerHTML = `
        <div class="modal-card">
          <div class="modal-tag">Mission Accomplished</div>
          <h2 class="modal-title">Master Geophysicist Certified!</h2>
          <p class="modal-body">
            You successfully mapped Io’s 1:2:4 Laplace resonance, measured 100-meter solid rock tides, tracked 300 km sulfur plumes, and protected the probe through Jupiter’s harsh plasma torus!
          </p>
          <div class="stats-grid">
            <div class="stat-box"><div class="label">Research Score</div><div class="value">${state.score}</div></div>
            <div class="stat-box"><div class="label">Hazards Resolved</div><div class="value">${state.hazardsResolved}</div></div>
            <div class="stat-box"><div class="label">Peak Crust Flex</div><div class="value">${state.peakFlexMeters.toFixed(0)} m</div></div>
            <div class="stat-box"><div class="label">Peak Plume</div><div class="value">${state.peakPlumeKm} km</div></div>
          </div>
          <div class="modal-footer">
            <button id="btn-sandbox" class="btn-secondary">Continue Sandbox</button>
            <button id="btn-replay" class="btn-primary" style="font-size:15px; padding:10px 20px;">Play Again</button>
          </div>
        </div>
      `;
      this.modalHost.querySelector('#btn-sandbox')?.addEventListener('click', () => {
        this.sound.playClick();
        this.sim.continueSandbox();
      });
      this.modalHost.querySelector('#btn-replay')?.addEventListener('click', () => {
        this.sound.playSuccess();
        this.sim.restartMission();
      });
      return;
    }

    if (state.screen === 'gameover') {
      this.modalHost.innerHTML = `
        <div class="modal-card" style="border-color:#ff4757;">
          <div class="modal-tag" style="color:#ff6b6b;">Telemetry Lost</div>
          <h2 class="modal-title" style="color:#ff6b6b;">Research Probe Offline</h2>
          <p class="modal-body">
            Jupiter’s intense radiation and Io’s volcanic hazards overwhelmed the observatory probe. Recalibrate your instruments and launch a fresh survey!
          </p>
          <div class="stats-grid">
            <div class="stat-box"><div class="label">Research Data</div><div class="value">${Math.round(state.researchProgress)}%</div></div>
            <div class="stat-box"><div class="label">Hazards Resolved</div><div class="value">${state.hazardsResolved}</div></div>
          </div>
          <div class="modal-footer">
            <button id="btn-retry" class="btn-primary" style="font-size:15px; padding:10px 22px;">Relaunch Probe</button>
          </div>
        </div>
      `;
      this.modalHost.querySelector('#btn-retry')?.addEventListener('click', () => {
        this.sound.playSuccess();
        this.sim.restartMission();
      });
      return;
    }

    if (state.glossaryOpen) {
      const items = (Object.keys(EDUCATION_CONCEPTS) as ConceptId[])
        .map((id) => {
          const c = EDUCATION_CONCEPTS[id];
          return `
            <div class="glossary-item">
              <h4>${c.title}</h4>
              <p>${c.summary}</p>
            </div>
          `;
        })
        .join('');
      this.modalHost.innerHTML = `
        <div class="modal-card">
          <div class="modal-tag">K–12 Science Field Guide</div>
          <h2 class="modal-title">Io Geophysics Glossary</h2>
          <div class="glossary-list">${items}</div>
          <div class="modal-footer">
            <button id="btn-close-glossary" class="btn-primary" style="font-size:15px; padding:10px 22px;">Back to Observatory</button>
          </div>
        </div>
      `;
      this.modalHost.querySelector('#btn-close-glossary')?.addEventListener('click', () => {
        this.sound.playClick();
        this.sim.openGlossary(false);
      });
      return;
    }

    if (state.pendingConcept) {
      const concept = EDUCATION_CONCEPTS[state.pendingConcept];
      this.modalHost.innerHTML = `
        <div class="modal-card">
          <div class="modal-tag">Science Discovery • ${concept.category}</div>
          <h2 class="modal-title">${concept.title}</h2>
          <p class="modal-body">${concept.summary}</p>
          <div class="modal-science-box">
            <strong>Real-World Science:</strong> ${concept.realWorldScience}
          </div>
          <div class="modal-footer">
            <button id="btn-dismiss-concept" class="btn-primary" style="font-size:15px; padding:10px 22px;">Got It!</button>
          </div>
        </div>
      `;
      this.modalHost.querySelector('#btn-dismiss-concept')?.addEventListener('click', () => {
        this.sound.playClick();
        this.sim.dismissConcept();
      });
    }
  }

  private showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 3200);
  }
}
