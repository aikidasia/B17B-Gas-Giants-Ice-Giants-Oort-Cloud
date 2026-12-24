import { DIAGNOSTIC_SCRIPTS, GLOSSARY_TERMS } from '../data/education';
import { SoundManager } from '../audio/SoundManager';
import { ThermalSim } from '../sim/ThermalSim';
import { BayId, ConceptCard, EngineeringReport } from '../types';

export class HudController {
  private sim: ThermalSim;
  private sound: SoundManager;

  // DOM Elements
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private eventBanner = document.getElementById('event-banner')!;
  private bannerTag = document.getElementById('banner-tag')!;
  private bannerText = document.getElementById('banner-text')!;
  private btnSkipTutorial = document.getElementById('btn-skip-tutorial')!;

  private hudPhase = document.getElementById('hud-phase')!;
  private hudDistance = document.getElementById('hud-distance')!;
  private hudAmbient = document.getElementById('hud-ambient')!;
  private hudProgressLabel = document.getElementById('hud-progress-label')!;
  private hudProgressFill = document.getElementById('hud-progress-fill')!;

  private btnDiagnostic = document.getElementById('btn-diagnostic')!;
  private btnHeatmap = document.getElementById('btn-heatmap')!;
  private btnGlossary = document.getElementById('btn-glossary')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnPause = document.getElementById('btn-pause')!;

  private batteryCells = document.getElementById('battery-cells')!;
  private hudBatteryPct = document.getElementById('hud-battery-pct')!;
  private hudIntegrity = document.getElementById('hud-integrity')!;
  private hudMoves = document.getElementById('hud-moves')!;
  private hudScore = document.getElementById('hud-score')!;

  private boostBtns: Record<BayId, HTMLButtonElement> = {
    computer: document.getElementById('btn-boost-computer') as HTMLButtonElement,
    science: document.getElementById('btn-boost-science') as HTMLButtonElement,
    comms: document.getElementById('btn-boost-comms') as HTMLButtonElement
  };

  private overlayTitle = document.getElementById('overlay-title')!;
  private overlayConcept = document.getElementById('overlay-concept')!;
  private conceptEyebrow = document.getElementById('concept-eyebrow')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptTakeaway = document.getElementById('concept-takeaway')!;

  private overlayDiagnostic = document.getElementById('overlay-diagnostic')!;
  private diagTitle = document.getElementById('diag-title')!;
  private diagDesc = document.getElementById('diag-desc')!;
  private diagSteps = document.getElementById('diag-steps')!;

  private overlayGlossary = document.getElementById('overlay-glossary')!;
  private glossaryList = document.getElementById('glossary-list')!;

  private overlayDebrief = document.getElementById('overlay-debrief')!;
  private debriefEyebrow = document.getElementById('debrief-eyebrow')!;
  private debriefTitle = document.getElementById('debrief-title')!;
  private debriefGrade = document.getElementById('debrief-grade')!;
  private debriefSummary = document.getElementById('debrief-summary')!;
  private debriefSub = document.getElementById('debrief-sub')!;
  private metricOptimal = document.getElementById('metric-optimal')!;
  private metricMoves = document.getElementById('metric-moves')!;
  private metricBattery = document.getElementById('metric-battery')!;
  private metricScore = document.getElementById('metric-score')!;

  private glossaryOpen = false;
  private rafId = 0;

  constructor(sim: ThermalSim, sound: SoundManager) {
    this.sim = sim;
    this.sound = sound;
    this.populateGlossary();
    this.bindEvents();
    this.bindSimEvents();
    this.startUiSyncLoop();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
      (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.def}</div>
        </div>
      `
    ).join('');
  }

  private bindEvents(): void {
    document.getElementById('btn-start-tutorial')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('ui', 0.8);
      this.overlayTitle.classList.add('hidden');
      this.sim.startMission(false);
    });

    document.getElementById('btn-start-direct')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('ui', 0.8);
      this.overlayTitle.classList.add('hidden');
      this.sim.startMission(true);
    });

    this.btnSkipTutorial.addEventListener('click', () => {
      this.sound.play('ui', 0.7);
      this.sim.skipTutorial();
    });

    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.sound.play('ui', 0.7);
      this.overlayConcept.classList.add('hidden');
      this.sim.dismissConcept();
    });

    this.btnHeatmap.addEventListener('click', () => {
      this.sound.play('ui', 0.75, 1.1);
      this.sim.toggleHeatmap();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.sound.play('ui', 0.7);
      this.glossaryOpen = true;
      this.sim.modalOpen = true;
      this.overlayGlossary.classList.remove('hidden');
    });

    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.sound.play('ui', 0.7);
      this.glossaryOpen = false;
      this.overlayGlossary.classList.add('hidden');
      this.sim.modalOpen = this.sim.activeConcept !== null || this.sim.activeDiagnosticBay !== null;
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    this.btnPause.addEventListener('click', () => {
      this.sound.play('ui', 0.65);
      const paused = this.sim.togglePause();
      this.btnPause.textContent = paused ? '▶' : '⏸';
      this.btnPause.classList.toggle('active', paused);
    });

    this.btnDiagnostic.addEventListener('click', () => {
      const f = this.sim.activeFault;
      if (f) {
        this.sound.play('ui', 0.75);
        this.sim.openDiagnostic(f.bayId);
      }
    });

    document.getElementById('btn-diag-close')!.addEventListener('click', () => {
      this.sound.play('ui', 0.6);
      this.overlayDiagnostic.classList.add('hidden');
      this.sim.closeDiagnostic();
    });

    (['computer', 'science', 'comms'] as BayId[]).forEach((bayId) => {
      this.boostBtns[bayId].addEventListener('click', () => {
        if (this.sim.activateBoost(bayId)) {
          this.sound.play('boost', 0.85);
        }
      });
    });

    document.getElementById('btn-replay')!.addEventListener('click', () => {
      this.sound.play('ui', 0.8);
      this.overlayDebrief.classList.add('hidden');
      this.sim.startMission(false);
    });
  }

  private bindSimEvents(): void {
    this.sim.on('concept', (card: ConceptCard) => {
      this.showConcept(card);
    });

    this.sim.on('phaseChanged', (phase) => {
      if (phase.id !== 'tutorial') {
        this.sound.play('phase_done', 0.8);
      }
      this.syncNow();
    });

    this.sim.on('fault', () => {
      this.sound.play('warning', 0.9);
      this.syncNow();
    });

    this.sim.on('faultResolved', () => {
      this.sound.play('repair_done', 0.9);
      this.overlayDiagnostic.classList.add('hidden');
      this.syncNow();
    });

    this.sim.on('warning', () => {
      this.sound.play('warning', 0.75);
    });

    this.sim.on('gameover', (report: EngineeringReport) => {
      this.sound.play(report.victory ? 'phase_done' : 'warning', 0.9);
      this.showDebrief(report);
    });

    this.sim.on('stateChanged', () => {
      this.syncNow();
    });
  }

  private showConcept(card: ConceptCard): void {
    this.conceptEyebrow.textContent = card.eyebrow;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.innerHTML = card.body;
    this.conceptTakeaway.innerHTML = card.takeaway;
    this.overlayConcept.classList.remove('hidden');
  }

  private renderDiagnosticModal(): void {
    const bayId = this.sim.activeDiagnosticBay;
    if (!bayId) {
      this.overlayDiagnostic.classList.add('hidden');
      return;
    }
    const bay = this.sim.bays[bayId];
    const fault = bay.fault;
    if (!fault || fault.resolved) {
      this.overlayDiagnostic.classList.add('hidden');
      return;
    }

    const script = DIAGNOSTIC_SCRIPTS[fault.type];
    this.diagTitle.textContent = `${script.title} (${bay.shortName})`;
    this.diagDesc.textContent = script.description;

    this.diagSteps.innerHTML = '';
    script.steps.forEach((st, idx) => {
      const done = idx < fault.stepIndex;
      const active = idx === fault.stepIndex;
      const div = document.createElement('div');
      div.className = `diag-step${done ? ' done' : active ? ' active' : ''}`;
      div.innerHTML = `
        <div class="diag-step-text">
          <span class="diag-step-num">${st.label}</span>
          ${st.detail}
        </div>
      `;
      if (active) {
        const btn = document.createElement('button');
        btn.className = 'btn-primary';
        btn.style.minHeight = '38px';
        btn.style.padding = '8px 14px';
        btn.style.fontSize = '13px';
        btn.textContent = st.actionLabel;
        btn.addEventListener('click', () => {
          this.sound.play('repair_step', 0.85);
          this.sim.advanceDiagnosticStep();
        });
        div.appendChild(btn);
      } else if (done) {
        const tag = document.createElement('span');
        tag.style.color = '#34d399';
        tag.style.fontWeight = '700';
        tag.textContent = '✓ DONE';
        div.appendChild(tag);
      }
      this.diagSteps.appendChild(div);
    });

    this.overlayDiagnostic.classList.remove('hidden');
  }

  private showDebrief(report: EngineeringReport): void {
    this.debriefEyebrow.textContent = report.victory
      ? 'PLUTO ENCOUNTER COMPLETE • 40 AU'
      : 'THERMAL SAFE MODE TRIGGERED';
    this.debriefTitle.textContent = report.victory ? 'Engineering Rating Report' : 'Mission Scrubbed';
    this.debriefGrade.textContent = report.grade;
    this.debriefSummary.textContent = report.summary;
    this.debriefSub.textContent = report.detail;
    this.metricOptimal.textContent = `${report.optimalPercent}%`;
    this.metricMoves.textContent = `${report.louverMoves}`;
    this.metricBattery.textContent = `${report.batteryPercent}%`;
    this.metricScore.textContent = `${report.score}`;
    this.overlayDebrief.classList.remove('hidden');
  }

  public dismissAllModals(): void {
    if (!this.overlayConcept.classList.contains('hidden')) {
      this.overlayConcept.classList.add('hidden');
      this.sim.dismissConcept();
    }
    if (!this.overlayGlossary.classList.contains('hidden')) {
      this.glossaryOpen = false;
      this.overlayGlossary.classList.add('hidden');
      this.sim.modalOpen = this.sim.activeConcept !== null || this.sim.activeDiagnosticBay !== null;
    }
  }

  public syncNow(): void {
    const playing = this.sim.screen === 'playing';
    this.hudTop.classList.toggle('hidden', !playing);
    this.hudBottom.classList.toggle('hidden', !playing);
    this.overlayTitle.classList.toggle('hidden', this.sim.screen !== 'title');

    if (!playing) {
      this.eventBanner.classList.add('hidden');
      return;
    }

    const phase = this.sim.currentPhase;
    const pct = Math.round(this.sim.phaseProgress * 100);
    this.hudPhase.textContent = phase.shortName;
    this.hudDistance.textContent = `${this.sim.distanceAu.toFixed(1)} AU`;
    this.hudAmbient.textContent = `${Math.round(this.sim.ambientTemp)}°C`;
    this.hudProgressLabel.textContent =
      phase.id === 'tutorial' ? `Tasks ${Math.round(this.sim.phaseProgress * 4)}/4` : `Progress ${pct}%`;
    this.hudProgressFill.style.width = `${pct}%`;

    // Heatmap button state
    this.btnHeatmap.classList.toggle('active', this.sim.heatmapEnabled);
    this.btnMute.textContent = this.sound.isMuted() ? '🔇' : '🔊';

    // Diagnostic alert button
    const activeFault = this.sim.activeFault;
    this.btnDiagnostic.classList.toggle('hidden', !activeFault);

    if (this.sim.activeDiagnosticBay && !this.glossaryOpen) {
      this.renderDiagnosticModal();
    }

    // Event or Tutorial Banner
    if (phase.id === 'tutorial') {
      const t = this.sim.tutorial;
      let nextStep = 'All checks complete! Launching to Jupiter...';
      if (!t.adjustedLouver) {
        nextStep = 'Step 1/4: Click − CLOSE or + OPEN on any bay to adjust its thermal louvers.';
      } else if (!t.movedRhu) {
        nextStep = 'Step 2/4: Drag a glowing RHU capsule from the Dock into a bay (or tap RHU then tap a bay).';
      } else if (!t.toggledHeatmap) {
        nextStep = 'Step 3/4: Tap "🌡 Heatmap" in the top bar to inspect color-coded thermal zones.';
      } else if (!t.usedBoost) {
        nextStep = 'Step 4/4: Tap any "⚡ Heat" Reserve Power Cell button below to test an emergency boost!';
      }
      this.eventBanner.className = 'interactive';
      this.bannerTag.textContent = 'TUTORIAL';
      this.bannerText.textContent = nextStep;
      this.btnSkipTutorial.classList.remove('hidden');
    } else if (this.sim.activeEvent) {
      const ev = this.sim.activeEvent;
      this.eventBanner.className = `interactive${ev.tone === 'cold' ? ' event-cold' : ev.tone === 'hot' ? ' event-hot' : ''}`;
      this.bannerTag.textContent = ev.tag;
      this.bannerText.textContent = ev.label;
      this.btnSkipTutorial.classList.add('hidden');
    } else {
      this.eventBanner.className = 'interactive';
      this.bannerTag.textContent = phase.shortName.toUpperCase();
      this.bannerText.textContent = 'Keep all 3 bays inside 10–25°C. Minimize louver adjustments to earn an S-rank!';
      this.btnSkipTutorial.classList.add('hidden');
    }

    // Battery reserve cells (5 cells = 20% each)
    const filledCount = Math.round(this.sim.battery / 20);
    const cells = this.batteryCells.children;
    for (let i = 0; i < cells.length; i++) {
      cells[i].className = `b-cell${i < filledCount ? (filledCount <= 2 ? ' low' : ' filled') : ''}`;
    }
    this.hudBatteryPct.textContent = `${Math.round(this.sim.battery)}%`;
    this.hudBatteryPct.className = `tele-val ${this.sim.battery <= 40 ? 'danger' : 'emerald'}`;

    const canBoost = this.sim.battery >= 20 && !this.sim.modalOpen;
    (['computer', 'science', 'comms'] as BayId[]).forEach((id) => {
      this.boostBtns[id].disabled = !canBoost || this.sim.bays[id].boostTimer > 2;
    });

    this.hudIntegrity.textContent = `${Math.round(this.sim.integrity)}%`;
    this.hudIntegrity.className = `tele-val ${this.sim.integrity < 50 ? 'danger' : 'emerald'}`;
    this.hudMoves.textContent = `${this.sim.louverMoves}`;
    this.hudScore.textContent = `${Math.round(this.sim.score)}`;
  }

  private startUiSyncLoop(): void {
    let lastSync = 0;
    const tick = (now: number) => {
      if (now - lastSync >= 120) {
        lastSync = now;
        this.syncNow();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
  }
}
