import { BADGES, CONCEPTS, TUTORIAL_STEPS } from './education';
import { computeTotalMassKg } from './physics';
import { PLANET_ORDER, PLANETS } from './planets';
import {
  ConceptId,
  MissionReport,
  PlanetConfig,
  PlanetId,
  SaveData,
  SimPhase,
  TelemetryFrame,
} from './types';

export interface UICallbacks {
  onStartGame: () => void;
  onSelectPlanet: (id: PlanetId) => void;
  onAngleChange: (angleDeg: number) => void;
  onShieldChange: (shieldMm: number) => void;
  onLaunch: () => void;
  onTimeScale: (scale: number) => void;
  onTogglePause: () => void;
  onAbortToPrep: () => void;
  onStartReplay: () => void;
  onFinishReplay: () => void;
  onRetryMission: () => void;
  onNextPlanet: (id: PlanetId) => void;
  onToggleMute: () => void;
  onTutorialComplete: () => void;
  onConceptDismiss: () => void;
  onToggleSandbox: () => void;
}

export class LabUI {
  private cb: UICallbacks;
  private tutorialStep = 0;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private topBar = document.getElementById('top-bar')!;
  private prepPanel = document.getElementById('prep-panel')!;
  private flightHud = document.getElementById('flight-hud')!;
  private reportModal = document.getElementById('report-modal')!;
  private tutorialModal = document.getElementById('tutorial-modal')!;
  private conceptModal = document.getElementById('concept-modal')!;
  private missionModal = document.getElementById('mission-modal')!;

  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private sliderShield = document.getElementById('slider-shield') as HTMLInputElement;
  private valAngle = document.getElementById('val-angle')!;
  private valShield = document.getElementById('val-shield')!;
  private hintAngleStatus = document.getElementById('hint-angle-status')!;
  private hintShieldMass = document.getElementById('hint-shield-mass')!;

  private btnSpeed1x = document.getElementById('btn-speed-1x')!;
  private btnSpeed2x = document.getElementById('btn-speed-2x')!;
  private btnPause = document.getElementById('btn-pause')!;
  private btnMute = document.getElementById('btn-mute')!;
  private flightTimeBtns = document.getElementById('flight-time-btns')!;
  private replayControls = document.getElementById('replay-controls')!;

  private nextPlanetId: PlanetId | null = null;

  constructor(callbacks: UICallbacks) {
    this.cb = callbacks;
    this.bindEvents();
    this.renderGlossary();
  }

  private bindEvents(): void {
    document.getElementById('btn-start')!.addEventListener('click', () => this.cb.onStartGame());

    this.sliderAngle.addEventListener('input', () => {
      this.cb.onAngleChange(parseFloat(this.sliderAngle.value));
    });
    document.getElementById('btn-angle-dec')!.addEventListener('click', () => {
      const next = Math.max(
        parseFloat(this.sliderAngle.min),
        Math.round((parseFloat(this.sliderAngle.value) - 0.2) * 10) / 10,
      );
      this.sliderAngle.value = String(next);
      this.cb.onAngleChange(next);
    });
    document.getElementById('btn-angle-inc')!.addEventListener('click', () => {
      const next = Math.min(
        parseFloat(this.sliderAngle.max),
        Math.round((parseFloat(this.sliderAngle.value) + 0.2) * 10) / 10,
      );
      this.sliderAngle.value = String(next);
      this.cb.onAngleChange(next);
    });

    this.sliderShield.addEventListener('input', () => {
      this.cb.onShieldChange(parseFloat(this.sliderShield.value));
    });
    document.getElementById('btn-shield-dec')!.addEventListener('click', () => {
      const next = Math.max(
        parseFloat(this.sliderShield.min),
        Math.round(parseFloat(this.sliderShield.value) - 4),
      );
      this.sliderShield.value = String(next);
      this.cb.onShieldChange(next);
    });
    document.getElementById('btn-shield-inc')!.addEventListener('click', () => {
      const next = Math.min(
        parseFloat(this.sliderShield.max),
        Math.round(parseFloat(this.sliderShield.value) + 4),
      );
      this.sliderShield.value = String(next);
      this.cb.onShieldChange(next);
    });

    document.getElementById('btn-launch')!.addEventListener('click', () => this.cb.onLaunch());
    this.btnSpeed1x.addEventListener('click', () => this.cb.onTimeScale(1));
    this.btnSpeed2x.addEventListener('click', () => this.cb.onTimeScale(2));
    this.btnPause.addEventListener('click', () => this.cb.onTogglePause());
    document.getElementById('btn-abort')!.addEventListener('click', () => this.cb.onAbortToPrep());

    document.getElementById('btn-replay-restart')!.addEventListener('click', () => this.cb.onStartReplay());
    document.getElementById('btn-replay-done')!.addEventListener('click', () => this.cb.onFinishReplay());

    document.getElementById('btn-rep-replay')!.addEventListener('click', () => this.cb.onStartReplay());
    document.getElementById('btn-rep-retry')!.addEventListener('click', () => this.cb.onRetryMission());
    document.getElementById('btn-rep-next')!.addEventListener('click', () => {
      if (this.nextPlanetId) this.cb.onNextPlanet(this.nextPlanetId);
    });

    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());

    // Tutorial buttons
    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.hideTutorial();
      this.cb.onTutorialComplete();
    });
    document.getElementById('btn-tut-next')!.addEventListener('click', () => {
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
        this.renderTutorialStep();
      } else {
        this.hideTutorial();
        this.cb.onTutorialComplete();
      }
    });

    // Concept pop-up
    document.getElementById('btn-con-ok')!.addEventListener('click', () => {
      this.hideConcept();
      this.cb.onConceptDismiss();
    });

    // Mission / Glossary modal
    document.getElementById('btn-missions')!.addEventListener('click', () => {
      this.openMissionModal('missions');
    });
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.openMissionModal('glossary');
    });
    document.getElementById('btn-modal-close')!.addEventListener('click', () => {
      this.missionModal.classList.add('hidden');
    });
    document.getElementById('tab-missions')!.addEventListener('click', () => {
      this.switchModalTab('missions');
    });
    document.getElementById('tab-glossary')!.addEventListener('click', () => {
      this.switchModalTab('glossary');
    });
    document.getElementById('btn-replay-tutorial')!.addEventListener('click', () => {
      this.missionModal.classList.add('hidden');
      this.showTutorial();
    });
    document.getElementById('btn-sandbox-toggle')!.addEventListener('click', () => {
      this.cb.onToggleSandbox();
    });
  }

  setScreen(isTitle: boolean, phase: SimPhase): void {
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topBar.classList.toggle('hidden', isTitle);
    this.prepPanel.classList.toggle('hidden', isTitle || phase !== 'prep');
    this.flightHud.classList.toggle('hidden', isTitle || (phase !== 'flight' && phase !== 'replay'));
    this.reportModal.classList.toggle('hidden', isTitle || phase !== 'report');

    this.flightTimeBtns.classList.toggle('hidden', phase !== 'flight');
    this.replayControls.classList.toggle('hidden', phase !== 'replay');
  }

  syncPrepUI(planet: PlanetConfig, angleDeg: number, shieldMm: number, totalScore: number): void {
    document.getElementById('hud-planet-name')!.textContent = planet.name.toUpperCase();
    document.getElementById('hud-planet-speed')!.textContent = `${planet.entrySpeedKmS.toFixed(1)} km/s`;
    document.getElementById('hud-score')!.textContent = `SCORE ${totalScore.toLocaleString()}`;

    document.getElementById('prep-mission-title')!.textContent = `${planet.name} · ${planet.subtitle}`;
    document.getElementById('prep-mission-brief')!.textContent = planet.briefing;
    document.getElementById('prep-planet-meta')!.textContent =
      `ENTRY ${planet.entrySpeedKmS} km/s · LIMIT ${planet.maxG} g · g₀ ${planet.surfaceGravity} m/s²`;

    this.sliderAngle.min = String(planet.angleMinDeg);
    this.sliderAngle.max = String(planet.angleMaxDeg);
    this.sliderAngle.value = String(angleDeg);
    this.valAngle.textContent = `${angleDeg.toFixed(1)}°`;

    if (angleDeg > planet.corridorHintMaxDeg) {
      this.hintAngleStatus.textContent = 'SHALLOW · SKIP-OUT RISK';
      this.hintAngleStatus.className = 'status-tag status-warn';
    } else if (angleDeg < planet.corridorHintMinDeg) {
      this.hintAngleStatus.textContent = 'STEEP · HIGH HEAT / G';
      this.hintAngleStatus.className = 'status-tag status-danger';
    } else {
      this.hintAngleStatus.textContent = 'IN TARGET CORRIDOR';
      this.hintAngleStatus.className = 'status-tag status-ok';
    }

    this.sliderShield.min = String(planet.shieldMinMm);
    this.sliderShield.max = String(planet.shieldMaxMm);
    this.sliderShield.value = String(shieldMm);
    this.valShield.textContent = `${Math.round(shieldMm)} mm`;

    const totalMass = Math.round(computeTotalMassKg(planet, shieldMm));
    this.hintShieldMass.textContent = `TOTAL MASS: ${totalMass} kg`;
  }

  updateFlightHUD(
    planet: PlanetConfig,
    frame: TelemetryFrame,
    timeScale: number,
    paused: boolean,
  ): void {
    document.getElementById('g-alt')!.textContent = `${frame.altKm.toFixed(1)} km`;
    document.getElementById('g-vel')!.textContent = `${frame.speedKmS.toFixed(2)} km/s`;
    document.getElementById('g-load')!.textContent = `${frame.gLoad.toFixed(1)} g`;
    document.getElementById('g-shield')!.textContent = `${Math.max(0, Math.round(frame.shieldPct))}%`;

    const tempK = Math.round(frame.surfaceTempK);
    const tempC = Math.round(frame.surfaceTempK - 273.15);
    document.getElementById('g-temp')!.textContent = `${tempK.toLocaleString()} K`;
    document.getElementById('g-temp-c')!.textContent = `${tempC.toLocaleString()} °C`;

    const gRatio = Math.min(100, (frame.gLoad / planet.maxG) * 100);
    const barG = document.getElementById('bar-g')!;
    barG.style.width = `${gRatio}%`;
    barG.className = `gauge-fill ${gRatio > 80 ? 'red' : gRatio > 55 ? 'amber' : 'cyan'}`;

    const barShield = document.getElementById('bar-shield')!;
    barShield.style.width = `${Math.max(0, Math.min(100, frame.shieldPct))}%`;
    barShield.className = `gauge-fill ${
      frame.shieldPct < 22 ? 'red' : frame.shieldPct < 50 ? 'amber' : 'green'
    }`;

    const mins = Math.floor(frame.t / 60);
    const secs = Math.floor(frame.t % 60);
    document.getElementById('g-met')!.textContent =
      `T+ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    this.btnSpeed1x.classList.toggle('active', !paused && timeScale === 1);
    this.btnSpeed2x.classList.toggle('active', !paused && timeScale === 2);
    this.btnPause.classList.toggle('active', paused);
    this.btnPause.textContent = paused ? 'RESUME' : 'PAUSE';
  }

  showReport(report: MissionReport, save: SaveData): void {
    const isSuccess = report.outcome === 'safe_landing';
    const statusBar = document.getElementById('rep-status-bar')!;
    statusBar.textContent = isSuccess ? 'MISSION SUCCESS · TELEMETRY VERIFIED' : 'ENTRY ANOMALY · TELEMETRY LOG';
    statusBar.className = `report-status-bar ${isSuccess ? 'success' : 'fail'}`;

    document.getElementById('rep-title')!.textContent = report.outcomeTitle;
    document.getElementById('rep-explanation')!.textContent = report.outcomeExplanation;
    document.getElementById('rep-peak-g')!.textContent = `${report.peakG.toFixed(1)} g`;
    document.getElementById('rep-peak-temp')!.textContent =
      `${Math.round(report.peakTempK).toLocaleString()} K`;
    document.getElementById('rep-peak-flux')!.textContent = `${report.peakHeatFluxMW.toFixed(1)} MW/m²`;
    document.getElementById('rep-ablated')!.textContent = `${report.shieldMassAblatedKg.toFixed(1)} kg`;
    document.getElementById('rep-shield-rem')!.textContent = `${Math.round(report.finalShieldPct)}%`;
    document.getElementById('rep-score')!.textContent = `+${report.scoreAwarded}`;

    const badgesRow = document.getElementById('rep-badges-row')!;
    badgesRow.innerHTML = '';
    if (report.badgesEarned.length === 0) {
      badgesRow.innerHTML =
        '<span class="micro-note">No mastery badges this run—adjust angle or shield and retry!</span>';
    } else {
      for (const bid of report.badgesEarned) {
        const info = BADGES[bid];
        const el = document.createElement('div');
        el.className = 'badge-pill';
        el.title = info.description;
        el.textContent = `${info.icon} ${info.name}`;
        badgesRow.appendChild(el);
      }
    }

    const unlockBanner = document.getElementById('rep-unlock-banner')!;
    const idx = PLANET_ORDER.indexOf(report.planetId);
    const nextId = idx + 1 < PLANET_ORDER.length ? PLANET_ORDER[idx + 1] : null;
    const nextUnlocked =
      nextId !== null &&
      (save.sandboxUnlockAll ||
        save.completedPlanets.includes(report.planetId) ||
        report.newlyUnlockedPlanet === nextId);

    if (report.newlyUnlockedPlanet) {
      unlockBanner.textContent = `NEW MISSION UNLOCKED: ${PLANETS[report.newlyUnlockedPlanet].name.toUpperCase()} (${PLANETS[report.newlyUnlockedPlanet].entrySpeedKmS} km/s)`;
      unlockBanner.classList.remove('hidden');
    } else {
      unlockBanner.classList.add('hidden');
    }

    const btnNext = document.getElementById('btn-rep-next')!;
    if (isSuccess && nextId && nextUnlocked) {
      this.nextPlanetId = nextId;
      btnNext.textContent = `NEXT: ${PLANETS[nextId].name.toUpperCase()} →`;
      btnNext.classList.remove('hidden');
    } else {
      this.nextPlanetId = null;
      btnNext.classList.add('hidden');
    }
  }

  renderMissionCards(currentId: PlanetId, save: SaveData): void {
    const grid = document.getElementById('mission-cards-grid')!;
    grid.innerHTML = '';

    const sandboxBtn = document.getElementById('btn-sandbox-toggle')!;
    sandboxBtn.textContent = `UNLOCK ALL: ${save.sandboxUnlockAll ? 'ON' : 'OFF'}`;
    sandboxBtn.classList.toggle('active', save.sandboxUnlockAll);

    PLANET_ORDER.forEach((id, index) => {
      const p = PLANETS[id];
      const unlocked =
        index === 0 ||
        save.sandboxUnlockAll ||
        save.completedPlanets.includes(PLANET_ORDER[index - 1]) ||
        save.completedPlanets.includes(id);
      const badges = save.badgesByPlanet[id] ?? [];

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `mission-card${id === currentId ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
      card.disabled = !unlocked;
      card.innerHTML = `
        <div class="mission-card-top">
          <span>${p.name}</span>
          <span>${unlocked ? (badges.length > 0 ? '★'.repeat(badges.length) : 'READY') : 'LOCKED'}</span>
        </div>
        <div class="mission-card-sub">${p.subtitle} · ${p.entrySpeedKmS} km/s</div>
        <div class="mission-card-meta">${p.difficulty} · Max ${p.maxG} g</div>
      `;
      if (unlocked) {
        card.addEventListener('click', () => {
          this.missionModal.classList.add('hidden');
          this.cb.onSelectPlanet(id);
        });
      }
      grid.appendChild(card);
    });
  }

  private renderGlossary(): void {
    const list = document.getElementById('panel-glossary')!;
    list.innerHTML = '';
    for (const c of Object.values(CONCEPTS)) {
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.innerHTML = `
        <h3>${c.title} — ${c.tagline}</h3>
        <p>${c.explanation}</p>
        <p style="margin-top:6px;color:#9aeaff;"><strong>Real-World Science:</strong> ${c.realLife}</p>
      `;
      list.appendChild(item);
    }
  }

  showTutorial(): void {
    this.tutorialStep = 0;
    this.renderTutorialStep();
    this.tutorialModal.classList.remove('hidden');
  }

  hideTutorial(): void {
    this.tutorialModal.classList.add('hidden');
    document.getElementById('ctrl-angle-block')?.classList.remove('tutorial-pulse');
    document.getElementById('ctrl-shield-block')?.classList.remove('tutorial-pulse');
  }

  isTutorialOpen(): boolean {
    return !this.tutorialModal.classList.contains('hidden');
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialStep];
    document.getElementById('tut-step-counter')!.textContent =
      `ENGINEERING BRIEFING · STEP ${this.tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
    document.getElementById('tut-title')!.textContent = step.title;
    document.getElementById('tut-body')!.textContent = step.body;
    document.getElementById('tut-tip')!.textContent = `TIP: ${step.tip}`;
    document.getElementById('btn-tut-next')!.textContent =
      this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'START MISSION' : 'NEXT →';

    document
      .getElementById('ctrl-angle-block')
      ?.classList.toggle('tutorial-pulse', step.highlight === 'angle');
    document
      .getElementById('ctrl-shield-block')
      ?.classList.toggle('tutorial-pulse', step.highlight === 'shield');
  }

  showConcept(id: ConceptId): void {
    const c = CONCEPTS[id];
    document.getElementById('con-title')!.textContent = c.title;
    document.getElementById('con-tagline')!.textContent = c.tagline;
    document.getElementById('con-body')!.textContent = c.explanation;
    document.getElementById('con-reallife')!.textContent = `Real-World Science: ${c.realLife}`;
    this.conceptModal.classList.remove('hidden');
  }

  hideConcept(): void {
    this.conceptModal.classList.add('hidden');
  }

  isConceptOpen(): boolean {
    return !this.conceptModal.classList.contains('hidden');
  }

  openMissionModal(tab: 'missions' | 'glossary'): void {
    this.switchModalTab(tab);
    this.missionModal.classList.remove('hidden');
  }

  closeMissionModal(): void {
    this.missionModal.classList.add('hidden');
  }

  private switchModalTab(tab: 'missions' | 'glossary'): void {
    const isMissions = tab === 'missions';
    document.getElementById('mission-modal-heading')!.textContent = isMissions
      ? 'PLANETARY MISSIONS'
      : 'AEROTHERMODYNAMICS GLOSSARY';
    document.getElementById('tab-missions')!.classList.toggle('active', isMissions);
    document.getElementById('tab-glossary')!.classList.toggle('active', !isMissions);
    document.getElementById('panel-missions')!.classList.toggle('hidden', !isMissions);
    document.getElementById('panel-glossary')!.classList.toggle('hidden', isMissions);
  }

  updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }
}
