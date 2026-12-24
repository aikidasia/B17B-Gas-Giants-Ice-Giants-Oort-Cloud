import { GLOSSARY_ENTRIES } from './missions';
import { renderCertificateChart } from './renderer';
import type { AtmosphericLayer, LayerMeasurement, MissionStage, WizardStep } from './types';

export interface UiCallbacks {
  onStart: () => void;
  onFilterChange: (val: number) => void;
  onSpecChange: (val: number) => void;
  onLockClick: () => void;
  onWizardNext: () => void;
  onNextStage: () => void;
  onTogglePace: () => void;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onCloseGuide: () => void;
  onReplaySaturn: () => void;
  onReplayPluto: () => void;
  onPlayAgain: () => void;
}

export class SounderUI {
  private hudPlanetLabel = document.getElementById('hud-planet-label')!;
  private hudStageName = document.getElementById('hud-stage-name')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudLayers = document.getElementById('hud-layers')!;
  private objectiveDot = document.getElementById('objective-dot')!;
  private objectiveText = document.getElementById('objective-text')!;

  private sliderFilter = document.getElementById('slider-filter') as HTMLInputElement;
  private sliderSpec = document.getElementById('slider-spec') as HTMLInputElement;
  private readoutFilter = document.getElementById('readout-filter')!;
  private readoutSpec = document.getElementById('readout-spec')!;
  private meterFilter = document.getElementById('meter-filter')!;
  private meterSpec = document.getElementById('meter-spec')!;
  private btnLock = document.getElementById('btn-lock') as HTMLButtonElement;
  private controlHint = document.getElementById('control-hint')!;

  private btnPace = document.getElementById('btn-pace') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;

  private modalTitle = document.getElementById('modal-title')!;
  private modalWizard = document.getElementById('modal-wizard')!;
  private wizardBadge = document.getElementById('wizard-badge')!;
  private wizardTitle = document.getElementById('wizard-title')!;
  private wizardBody = document.getElementById('wizard-body')!;
  private wizardCallout = document.getElementById('wizard-callout')!;
  private wizardSteps = document.getElementById('wizard-steps')!;
  private btnWizardNext = document.getElementById('btn-wizard-next') as HTMLButtonElement;

  private modalGuide = document.getElementById('modal-guide')!;
  private glossaryList = document.getElementById('glossary-list')!;

  private modalStageClear = document.getElementById('modal-stage-clear')!;
  private clearBadge = document.getElementById('clear-badge')!;
  private clearTitle = document.getElementById('clear-title')!;
  private clearBody = document.getElementById('clear-body')!;
  private clearStats = document.getElementById('clear-stats')!;
  private clearNextHint = document.getElementById('clear-next-hint')!;
  private btnNextStage = document.getElementById('btn-next-stage') as HTMLButtonElement;

  private modalCertificate = document.getElementById('modal-certificate')!;
  private certGrade = document.getElementById('cert-grade')!;
  private certStats = document.getElementById('cert-stats')!;
  private certChart = document.getElementById('cert-chart') as HTMLCanvasElement;
  private certTakeaway = document.getElementById('cert-takeaway')!;

  private consoleDock = document.getElementById('console-dock')!;
  private objectiveStrip = document.getElementById('objective-strip')!;

  constructor(cb: UiCallbacks) {
    // Device-aware control hint
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.controlHint.textContent = 'Drag sliders or tap −/+ · Tap LOCK';
    }

    // Populate Science Field Guide glossary
    this.glossaryList.innerHTML = GLOSSARY_ENTRIES.map(
      (entry) =>
        `<div class="glossary-item"><div class="glossary-term">${entry.term}</div><div class="glossary-def">${entry.def}</div></div>`
    ).join('');

    document.getElementById('btn-start')!.addEventListener('click', (e) => {
      e.stopPropagation();
      cb.onStart();
    });
    this.modalTitle.addEventListener('click', () => cb.onStart());
    this.btnLock.addEventListener('click', () => cb.onLockClick());
    this.btnWizardNext.addEventListener('click', () => cb.onWizardNext());
    this.btnNextStage.addEventListener('click', () => cb.onNextStage());
    this.btnPace.addEventListener('click', () => cb.onTogglePace());
    this.btnMute.addEventListener('click', () => cb.onToggleMute());
    this.btnGuide.addEventListener('click', () => cb.onOpenGuide());
    document.getElementById('btn-guide-close')!.addEventListener('click', () => cb.onCloseGuide());

    document.getElementById('btn-replay-saturn')!.addEventListener('click', () => cb.onReplaySaturn());
    document.getElementById('btn-replay-pluto')!.addEventListener('click', () => cb.onReplayPluto());
    document.getElementById('btn-play-again')!.addEventListener('click', () => cb.onPlayAgain());

    this.sliderFilter.addEventListener('input', () => cb.onFilterChange(parseFloat(this.sliderFilter.value)));
    this.sliderSpec.addEventListener('input', () => cb.onSpecChange(parseFloat(this.sliderSpec.value)));

    document.getElementById('filter-minus')!.addEventListener('click', () => {
      const next = Math.max(0, parseFloat(this.sliderFilter.value) - 4);
      this.sliderFilter.value = String(next);
      cb.onFilterChange(next);
    });
    document.getElementById('filter-plus')!.addEventListener('click', () => {
      const next = Math.min(100, parseFloat(this.sliderFilter.value) + 4);
      this.sliderFilter.value = String(next);
      cb.onFilterChange(next);
    });
    document.getElementById('spec-minus')!.addEventListener('click', () => {
      const next = Math.max(0, parseFloat(this.sliderSpec.value) - 4);
      this.sliderSpec.value = String(next);
      cb.onSpecChange(next);
    });
    document.getElementById('spec-plus')!.addEventListener('click', () => {
      const next = Math.min(100, parseFloat(this.sliderSpec.value) + 4);
      this.sliderSpec.value = String(next);
      cb.onSpecChange(next);
    });
  }

  getSafeInsets(): { top: number; bottom: number } {
    const objRect = this.objectiveStrip.getBoundingClientRect();
    const dockRect = this.consoleDock.getBoundingClientRect();
    const top = Math.max(88, Math.ceil(objRect.bottom + 8));
    const bottom = Math.max(114, Math.ceil(window.innerHeight - dockRect.top + 8));
    return { top, bottom };
  }

  setTitleVisible(visible: boolean): void {
    this.modalTitle.classList.toggle('hidden', !visible);
  }

  setWizard(step: WizardStep | null, index = 0, total = 1): void {
    if (!step) {
      this.modalWizard.classList.add('hidden');
      return;
    }
    this.wizardBadge.textContent = step.badge;
    this.wizardTitle.textContent = step.title;
    this.wizardBody.textContent = step.body;
    this.wizardCallout.textContent = step.callout;
    this.wizardSteps.textContent = total > 1 ? `Step ${index + 1} of ${total}` : 'Interactive Concept Guide';
    this.btnWizardNext.textContent = index + 1 < total ? 'NEXT' : 'GOT IT';
    this.modalWizard.classList.remove('hidden');
  }

  setGuideVisible(visible: boolean): void {
    this.modalGuide.classList.toggle('hidden', !visible);
  }

  setStageClear(stage: MissionStage | null, stageMeasurements: LayerMeasurement[], isFinal: boolean): void {
    if (!stage) {
      this.modalStageClear.classList.add('hidden');
      return;
    }
    const avgAcc =
      stageMeasurements.length > 0
        ? Math.round(stageMeasurements.reduce((s, m) => s + m.accuracyPct, 0) / stageMeasurements.length)
        : 100;
    const minT = Math.round(Math.min(...stageMeasurements.map((m) => m.measuredTempK)));
    const maxT = Math.round(Math.max(...stageMeasurements.map((m) => m.measuredTempK)));
    const ringReading = stageMeasurements.find((m) => m.ringDensityLabel);

    this.clearBadge.textContent = `${stage.planet.name.toUpperCase()} SOUNDING COMPLETE`;
    this.clearTitle.textContent = stage.title;
    this.clearBody.textContent = stage.summaryText;
    this.clearStats.innerHTML = `
      <div class="cert-stat"><div class="cert-stat-label">SIGNAL ACCURACY</div><div class="cert-stat-val" style="color:var(--emerald)">${avgAcc}%</div></div>
      <div class="cert-stat"><div class="cert-stat-label">TEMP RANGE</div><div class="cert-stat-val">${minT} K – ${maxT} K</div></div>
      <div class="cert-stat"><div class="cert-stat-label">${ringReading ? 'RING / HAZE' : 'LAYERS LOCKED'}</div><div class="cert-stat-val" style="color:var(--cyan)">${ringReading ? ringReading.ringDensityLabel : `${stageMeasurements.length} / ${stage.layers.length}`}</div></div>
    `;
    this.clearNextHint.textContent = isFinal ? 'All worlds profiled — ready for certificate!' : 'Proceed to next occultation pass';
    this.btnNextStage.textContent = isFinal ? 'VIEW CERTIFICATE' : 'NEXT TARGET';
    this.modalStageClear.classList.remove('hidden');
  }

  setCertificate(visible: boolean, measurements: LayerMeasurement[], score: number): void {
    if (!visible) {
      this.modalCertificate.classList.add('hidden');
      return;
    }
    const avgAcc =
      measurements.length > 0
        ? Math.round(measurements.reduce((s, m) => s + m.accuracyPct, 0) / measurements.length)
        : 95;
    const grade = avgAcc >= 93 ? 'GRADE S · CHIEF SCIENTIST' : avgAcc >= 84 ? 'GRADE A · LEAD INVESTIGATOR' : 'GRADE B · RADIO ANALYST';
    this.certGrade.textContent = grade;

    const saturnPts = measurements.filter((m) => m.planetId === 'saturn');
    const plutoPts = measurements.filter((m) => m.planetId === 'pluto');
    const peakThermal = measurements.find((m) => m.phenomenon === 'thermal_spike');
    const denseRing = measurements.find((m) => m.ringParticleCm && m.ringParticleCm >= 20);

    const saturnBasePressure = saturnPts.length > 0 ? '85 mbar (Tropopause)' : '—';
    const plutoSurfacePressure = plutoPts.length > 0 ? '11 μbar (42 K Frost)' : '—';
    const ringSummary = denseRing
      ? `${denseRing.ringParticleCm} cm ice (${denseRing.ringDensityLabel})`
      : '28–64 cm ice chunks';
    const thermalSummary = peakThermal ? `${Math.round(peakThermal.measuredTempK)} K (${peakThermal.layerName})` : '168 K Warm Band';

    this.certStats.innerHTML = `
      <div class="cert-stat"><div class="cert-stat-label">MISSION SCORE</div><div class="cert-stat-val" style="color:var(--emerald)">${score.toLocaleString()}</div></div>
      <div class="cert-stat"><div class="cert-stat-label">INVERSION ACCURACY</div><div class="cert-stat-val" style="color:var(--cyan)">${avgAcc}%</div></div>
      <div class="cert-stat"><div class="cert-stat-label">SATURN PRESSURE</div><div class="cert-stat-val">${saturnBasePressure}</div></div>
      <div class="cert-stat"><div class="cert-stat-label">PLUTO SURFACE</div><div class="cert-stat-val">${plutoSurfacePressure}</div></div>
      <div class="cert-stat"><div class="cert-stat-label">ICY RING DENSITY</div><div class="cert-stat-val" style="color:#bfeaff">${ringSummary}</div></div>
      <div class="cert-stat"><div class="cert-stat-label">THERMAL SPIKE PEAK</div><div class="cert-stat-val" style="color:var(--coral)">${thermalSummary}</div></div>
    `;

    this.certTakeaway.innerHTML =
      `<strong>What You Discovered:</strong> By tracking how radio waves bend, scatter off icy ring chunks, and surge in warm gas layers, you measured both Saturn’s dense gas-giant atmosphere and Pluto’s ultra-thin 11-microbar nitrogen sky—using the exact radio-occultation method real planetary missions use!`;

    renderCertificateChart(this.certChart, measurements);
    this.modalCertificate.classList.remove('hidden');
  }

  updateHud(params: {
    stage: MissionStage;
    totalStages: number;
    score: number;
    layersLocked: number;
    layer: AtmosphericLayer;
    filterValue: number;
    specValue: number;
    filterMatch: number;
    specMatch: number;
    signalLockReady: boolean;
    lockProgress: number;
    slowMo: boolean;
    muted: boolean;
  }): void {
    this.hudPlanetLabel.textContent = `MISSION ${params.stage.index + 1} / ${params.totalStages}`;
    this.hudStageName.textContent = params.stage.shortName;
    this.hudScore.textContent = params.score.toLocaleString();
    this.hudLayers.textContent = `${params.layersLocked} / ${params.stage.layers.length}`;

    // Keep sliders synced when keyboard/gamepad changes them
    if (document.activeElement !== this.sliderFilter) {
      this.sliderFilter.value = params.filterValue.toFixed(1);
    }
    if (document.activeElement !== this.sliderSpec) {
      this.sliderSpec.value = params.specValue.toFixed(1);
    }

    const filterPct = Math.round(params.filterMatch * 100);
    const specPct = Math.round(params.specMatch * 100);
    const estTempK = Math.round(
      params.stage.planet.minTempK + (params.specValue / 100) * (params.stage.planet.maxTempK - params.stage.planet.minTempK)
    );

    this.readoutFilter.textContent = filterPct >= 86 ? 'CLEAR (LOCKED)' : `Noise: ${100 - filterPct}%`;
    this.readoutFilter.style.color = filterPct >= 86 ? 'var(--emerald)' : filterPct >= 60 ? 'var(--amber)' : 'var(--coral)';
    this.meterFilter.style.width = `${filterPct}%`;
    this.meterFilter.style.backgroundColor = filterPct >= 86 ? '#34f5a3' : filterPct >= 60 ? '#f5b942' : '#38d9f5';

    this.readoutSpec.textContent = `${estTempK} K · ${specPct}% Match`;
    this.readoutSpec.style.color = specPct >= 86 ? 'var(--emerald)' : specPct >= 60 ? 'var(--amber)' : 'var(--text-main)';
    this.meterSpec.style.width = `${specPct}%`;
    this.meterSpec.style.backgroundColor = specPct >= 86 ? '#34f5a3' : '#38d9f5';

    // Objective banner
    this.objectiveDot.className = 'status-dot';
    if (params.signalLockReady) {
      this.objectiveDot.classList.add('locked');
      this.objectiveText.textContent = `SIGNAL ALIGNED! Press LOCK SAMPLE to record ${params.layer.name} (${params.layer.pressureLabel}).`;
    } else if (params.layer.phenomenon === 'thermal_spike') {
      this.objectiveDot.classList.add('thermal');
      this.objectiveText.textContent = params.layer.objectiveHint;
    } else if (params.layer.phenomenon === 'ring_scatter') {
      this.objectiveDot.classList.add('warn');
      this.objectiveText.textContent = params.layer.objectiveHint;
    } else {
      this.objectiveText.textContent = params.layer.objectiveHint;
    }

    // Lock button state
    this.btnLock.classList.toggle('ready', params.signalLockReady);
    if (params.signalLockReady) {
      this.btnLock.textContent = `LOCK SAMPLE (${Math.round(params.lockProgress * 100)}%)`;
    } else if (filterPct < 86) {
      this.btnLock.textContent = 'TUNE FILTER';
    } else {
      this.btnLock.textContent = 'MATCH WAVE';
    }

    // Pace & Mute buttons
    this.btnPace.textContent = params.slowMo ? '0.5×' : '1.0×';
    this.btnPace.classList.toggle('active', params.slowMo);
    this.btnMute.textContent = params.muted ? 'MUTED' : 'SFX ON';
  }
}
