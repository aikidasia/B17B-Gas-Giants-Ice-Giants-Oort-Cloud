import {
  CHUTE_WINDOWS,
  PENETROMETER_SAMPLES,
  SCIENCE_CARDS,
  TUTORIAL_STEPS,
} from './scienceContent';
import type {
  ChuteStage,
  MissionStats,
  PenetrometerSample,
  SavedRecords,
  ScienceCard,
  SurfaceMaterial,
} from './types';

export interface UICallbacks {
  onStartClicked: () => void;
  onTutorialComplete: () => void;
  onScienceContinue: () => void;
  onDeployChute: () => void;
  onSensorChange: (value: number) => void;
  onRecalibrate: () => void;
  onToggleMute: () => boolean;
  onOpenGuide: () => void;
  onPenetrometerAnswer: (correct: boolean) => void;
  onPenetrometerComplete: () => void;
  onReplay: () => void;
}

export class UIManager {
  private cb: UICallbacks;
  private isTouchDevice: boolean;

  // Title
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-mission') as HTMLButtonElement;
  private titleRecord = document.getElementById('title-record')!;

  // HUD
  private hudOverlay = document.getElementById('hud-overlay')!;
  private hudAlt = document.getElementById('hud-altitude')!;
  private hudSpeed = document.getElementById('hud-speed')!;
  private hudLinkText = document.getElementById('hud-link-text')!;
  private hudLinkBar = document.getElementById('hud-link-bar')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudTime = document.getElementById('hud-time')!;
  private hudAlert = document.getElementById('hud-alert')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;

  // Chute panel
  private chuteStatusTag = document.getElementById('chute-status-tag')!;
  private chuteHint = document.getElementById('chute-hint')!;
  private btnDeployChute = document.getElementById('btn-deploy-chute') as HTMLButtonElement;
  private pillDrogue = document.getElementById('pill-drogue')!;
  private pillMain = document.getElementById('pill-main')!;
  private pillStabilizer = document.getElementById('pill-stabilizer')!;

  // Sensor panel
  private sensorPanel = document.getElementById('sensor-panel')!;
  private sensorLockBadge = document.getElementById('sensor-lock-badge')!;
  private sensorCanvas = document.getElementById('sensor-canvas') as HTMLCanvasElement;
  private sensorCtx: CanvasRenderingContext2D;
  private sensorSlider = document.getElementById('sensor-slider') as HTMLInputElement;
  private sensorReadout = document.getElementById('sensor-readout')!;
  private btnRecalibrate = document.getElementById('btn-recalibrate') as HTMLButtonElement;

  // Tutorial modal
  private tutModal = document.getElementById('tutorial-modal')!;
  private tutKicker = document.getElementById('tut-step-kicker')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutVocab = document.getElementById('tut-vocab')!;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private tutStepIndex = 0;

  // Science pop-up modal
  private sciModal = document.getElementById('science-modal')!;
  private sciKicker = document.getElementById('sci-kicker')!;
  private sciTitle = document.getElementById('sci-title')!;
  private sciBody = document.getElementById('sci-body')!;
  private sciVocab = document.getElementById('sci-vocab')!;
  private sciRealWorld = document.getElementById('sci-realworld')!;
  private btnSciContinue = document.getElementById('btn-sci-continue') as HTMLButtonElement;

  // Penetrometer modal
  private penModal = document.getElementById('penetrometer-modal')!;
  private penKicker = document.getElementById('pen-kicker')!;
  private penCanvas = document.getElementById('penetrometer-canvas') as HTMLCanvasElement;
  private penCtx: CanvasRenderingContext2D;
  private penHint = document.getElementById('pen-hint')!;
  private penFeedback = document.getElementById('pen-feedback')!;
  private penButtons: HTMLButtonElement[];
  private penIndex = 0;
  private penAnimTime = 0;
  private penLocked = false;

  // Summary modal
  private sumModal = document.getElementById('summary-modal')!;
  private sumTitle = document.getElementById('sum-title')!;
  private sumScore = document.getElementById('sum-score')!;
  private sumGrade = document.getElementById('sum-grade')!;
  private sumSpeed = document.getElementById('sum-speed')!;
  private sumLink = document.getElementById('sum-link')!;
  private sumPen = document.getElementById('sum-pen')!;
  private sumDebrief = document.getElementById('sum-debrief')!;
  private sumBest = document.getElementById('sum-best')!;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  private alertTimer = 0;

  constructor(callbacks: UICallbacks) {
    this.cb = callbacks;
    this.isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.sensorCtx = this.sensorCanvas.getContext('2d')!;
    this.penCtx = this.penCanvas.getContext('2d')!;
    this.penButtons = Array.from(
      this.penModal.querySelectorAll<HTMLButtonElement>('.pen-choice-btn')
    );

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStartClicked());
    this.btnDeployChute.addEventListener('click', () => this.cb.onDeployChute());
    this.sensorSlider.addEventListener('input', () => {
      this.cb.onSensorChange(Number(this.sensorSlider.value));
    });
    this.btnRecalibrate.addEventListener('click', () => this.cb.onRecalibrate());
    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.updateMuteLabel(muted);
    });
    this.btnGlossary.addEventListener('click', () => this.cb.onOpenGuide());

    this.btnTutSkip.addEventListener('click', () => {
      this.tutModal.classList.add('hidden');
      this.cb.onTutorialComplete();
    });
    this.btnTutNext.addEventListener('click', () => {
      if (this.tutStepIndex < TUTORIAL_STEPS.length - 1) {
        this.tutStepIndex += 1;
        this.renderTutorialStep();
      } else {
        this.tutModal.classList.add('hidden');
        this.cb.onTutorialComplete();
      }
    });

    this.btnSciContinue.addEventListener('click', () => {
      this.sciModal.classList.add('hidden');
      this.cb.onScienceContinue();
    });

    this.penButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.penLocked) return;
        const choice = btn.dataset.choice as SurfaceMaterial;
        this.handlePenetrometerChoice(choice, btn);
      });
    });

    this.btnReplay.addEventListener('click', () => {
      this.sumModal.classList.add('hidden');
      this.cb.onReplay();
    });
  }

  setReadyForStart(records: SavedRecords, muted: boolean): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Descent';
    this.updateMuteLabel(muted);
    if (records.missionsCompleted > 0) {
      this.titleRecord.classList.remove('hidden');
      this.titleRecord.textContent = `Best Research Score: ${records.bestScore} pts (Grade ${records.bestGrade || 'A'}) • Missions: ${records.missionsCompleted}`;
    }
  }

  updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudOverlay.classList.add('hidden');
    this.tutModal.classList.add('hidden');
    this.sciModal.classList.add('hidden');
    this.penModal.classList.add('hidden');
    this.sumModal.classList.add('hidden');
  }

  showTutorial(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudOverlay.classList.add('hidden');
    this.tutStepIndex = 0;
    this.renderTutorialStep();
    this.tutModal.classList.remove('hidden');
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutStepIndex];
    this.tutKicker.textContent = step.kicker;
    this.tutTitle.textContent = step.title;
    let body = step.body;
    if (this.isTouchDevice) {
      body = body
        .replace('(or press SPACE)', 'at the bottom-left')
        .replace('(or press UP/DOWN / W/S)', 'with your thumb')
        .replace('(or R)', 'button');
    }
    this.tutBody.textContent = body;
    this.tutVocab.innerHTML = `<span class="vocab-term">${step.vocabTerm}:</span> ${step.vocabDef}`;
    this.btnTutNext.textContent =
      this.tutStepIndex === TUTORIAL_STEPS.length - 1 ? 'Begin Descent!' : 'Next Step →';
  }

  showGameplayHUD(): void {
    this.titleOverlay.classList.add('hidden');
    this.tutModal.classList.add('hidden');
    this.sciModal.classList.add('hidden');
    this.penModal.classList.add('hidden');
    this.sumModal.classList.add('hidden');
    this.hudOverlay.classList.remove('hidden');
  }

  showScienceCard(card: ScienceCard): void {
    this.hudOverlay.classList.add('hidden');
    this.sciKicker.textContent = card.kicker;
    this.sciTitle.textContent = card.title;
    this.sciBody.textContent = card.body;
    this.sciVocab.innerHTML = `<span class="vocab-term">${card.vocabTerm}:</span> ${card.vocabDef}`;
    this.sciRealWorld.textContent = card.realWorldNote;
    this.sciModal.classList.remove('hidden');
  }

  isModalOpen(): boolean {
    return (
      !this.tutModal.classList.contains('hidden') ||
      !this.sciModal.classList.contains('hidden') ||
      !this.penModal.classList.contains('hidden') ||
      !this.sumModal.classList.contains('hidden')
    );
  }

  dismissActiveScienceCard(): boolean {
    if (!this.sciModal.classList.contains('hidden')) {
      this.sciModal.classList.add('hidden');
      this.cb.onScienceContinue();
      return true;
    }
    if (!this.tutModal.classList.contains('hidden')) {
      this.btnTutNext.click();
      return true;
    }
    return false;
  }

  showAlert(message: string, isInversion = false, durationSec = 2.6): void {
    this.hudAlert.textContent = message;
    this.hudAlert.classList.toggle('alert-inversion', isInversion);
    this.hudAlert.classList.remove('hidden');
    this.alertTimer = durationSec;
  }

  syncSliderValue(val: number): void {
    this.sensorSlider.value = String(Math.round(val));
  }

  updateHUD(
    stats: MissionStats,
    targetWaveVal: number,
    playerWaveVal: number,
    wavePhase: number,
    dtSec: number
  ): void {
    // Alert decay
    if (this.alertTimer > 0) {
      this.alertTimer -= dtSec;
      if (this.alertTimer <= 0) {
        this.hudAlert.classList.add('hidden');
      }
    }

    // Top telemetry strip
    this.hudAlt.textContent = `${stats.altitudeKm.toFixed(1)} km`;
    this.hudSpeed.textContent = `${Math.round(stats.verticalSpeedMs)} m/s`;
    const linkPct = Math.round(stats.dataLinkPct);
    this.hudLinkText.textContent = `${linkPct}%`;
    this.hudLinkBar.style.width = `${linkPct}%`;
    this.hudLinkBar.style.backgroundColor =
      linkPct >= 65 ? '#6ee7a0' : linkPct >= 35 ? '#fbbf24' : '#f87171';
    this.hudScore.textContent = `${Math.round(stats.score)} pts`;

    const totalMin = Math.floor(stats.missionClockMinutes);
    const hrs = Math.floor(totalMin / 60);
    const mins = totalMin % 60;
    this.hudTime.textContent = `${hrs}h ${String(mins).padStart(2, '0')}m`;

    // Parachute Staging panel
    this.updateChutePanel(stats.chuteStage, stats.altitudeKm);

    // Sensor panel
    this.sensorReadout.textContent = `${Math.round(stats.temperatureC)}°C`;
    this.sensorPanel.classList.toggle('scrambled', stats.sensorScrambled);
    if (stats.sensorScrambled) {
      this.sensorLockBadge.textContent = 'INVERSION!';
      this.sensorLockBadge.style.color = '#e879f9';
      this.btnRecalibrate.classList.remove('hidden');
      this.btnRecalibrate.textContent = this.isTouchDevice
        ? 'Recalibrate Sensor'
        : 'Recalibrate Sensor [R]';
    } else if (stats.sensorMatchQuality >= 0.72) {
      this.sensorLockBadge.textContent = 'LOCKED ✓';
      this.sensorLockBadge.style.color = '#6ee7a0';
      this.btnRecalibrate.classList.add('hidden');
    } else {
      this.sensorLockBadge.textContent = 'TUNE GRAPH';
      this.sensorLockBadge.style.color = '#fbbf24';
      this.btnRecalibrate.classList.add('hidden');
    }

    this.drawSensorWaveform(targetWaveVal, playerWaveVal, wavePhase, stats.sensorScrambled);
  }

  private updateChutePanel(currentStage: ChuteStage, altKm: number): void {
    const order: ChuteStage[] = ['none', 'drogue', 'main', 'stabilizer'];
    const idx = order.indexOf(currentStage);

    this.pillDrogue.className = `stage-pill ${idx >= 1 ? 'done' : 'next'}`;
    this.pillMain.className = `stage-pill ${idx >= 2 ? 'done' : idx === 1 ? 'next' : ''}`;
    this.pillStabilizer.className = `stage-pill ${idx >= 3 ? 'done' : idx === 2 ? 'next' : ''}`;

    const nextWindow = CHUTE_WINDOWS[idx];
    const keyHint = this.isTouchDevice ? '' : ' [Space]';

    if (!nextWindow) {
      this.chuteStatusTag.textContent = 'ALL DEPLOYED';
      this.chuteStatusTag.style.color = '#6ee7a0';
      this.chuteHint.textContent = 'Stabilizer canopy steady for soft touchdown on ice cobbles.';
      this.btnDeployChute.disabled = true;
      this.btnDeployChute.classList.remove('btn-ready');
      this.btnDeployChute.textContent = 'Final Descent Active';
      return;
    }

    const inWindow = altKm <= nextWindow.maxAltKm && altKm >= nextWindow.minAltKm;
    const tooHigh = altKm > nextWindow.maxAltKm;
    this.btnDeployChute.disabled = false;

    if (inWindow) {
      this.chuteStatusTag.textContent = 'OPTIMAL WINDOW';
      this.chuteStatusTag.style.color = '#6ee7a0';
      this.chuteHint.textContent = `In target zone (${nextWindow.maxAltKm}–${nextWindow.minAltKm} km)! Deploy now!`;
      this.btnDeployChute.classList.add('btn-ready');
      this.btnDeployChute.textContent = `Deploy ${nextWindow.label}${keyHint}`;
    } else if (tooHigh) {
      this.chuteStatusTag.textContent = `WAIT (${nextWindow.maxAltKm} km)`;
      this.chuteStatusTag.style.color = '#fbbf24';
      this.chuteHint.textContent = nextWindow.hint;
      this.btnDeployChute.classList.remove('btn-ready');
      this.btnDeployChute.textContent = `Arm ${nextWindow.label}${keyHint}`;
    } else {
      this.chuteStatusTag.textContent = 'OVERDUE!';
      this.chuteStatusTag.style.color = '#f87171';
      this.chuteHint.textContent = `Below ${nextWindow.minAltKm} km — deploy immediately!`;
      this.btnDeployChute.classList.add('btn-ready');
      this.btnDeployChute.textContent = `Deploy ${nextWindow.label} NOW!`;
    }
  }

  private drawSensorWaveform(
    targetVal: number,
    playerVal: number,
    phase: number,
    scrambled: boolean
  ): void {
    const ctx = this.sensorCtx;
    const w = this.sensorCanvas.width;
    const h = this.sensorCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Faint telemetry grid
    ctx.strokeStyle = 'rgba(244, 162, 76, 0.14)';
    ctx.lineWidth = 1;
    for (let y = 16; y < h; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 36; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const drawCurve = (val: number, color: string, width: number, noiseAmp: number) => {
      const centerY = h - 10 - (val / 100) * (h - 20);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const nx = x / w;
        let y =
          centerY +
          Math.sin(nx * Math.PI * 3.5 + phase) * 8 +
          Math.cos(nx * Math.PI * 1.8 - phase * 0.6) * 4;
        if (noiseAmp > 0) {
          y += Math.sin(x * 0.7 + phase * 11) * noiseAmp;
        }
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    // Target atmospheric profile (amber)
    drawCurve(targetVal, scrambled ? '#c084fc' : '#f4a24c', 3, scrambled ? 11 : 0);

    // Player tuner curve (cool ice blue)
    drawCurve(playerVal, '#8ecae6', 2.5, scrambled ? 3 : 0);
  }

  // Penetrometer Lab Phase
  startPenetrometerLab(): void {
    this.penIndex = 0;
    this.penAnimTime = 0;
    this.penLocked = false;
    this.loadPenetrometerSample();
    this.penModal.classList.remove('hidden');
  }

  private loadPenetrometerSample(): void {
    const sample = PENETROMETER_SAMPLES[this.penIndex];
    this.penKicker.textContent = `Touchdown! • Penetrometer Lab (Sample ${this.penIndex + 1} of ${PENETROMETER_SAMPLES.length})`;
    this.penHint.innerHTML = `<span class="vocab-term">${sample.label}:</span> ${sample.hint}`;
    this.penFeedback.textContent = '';
    this.penLocked = false;
    this.penButtons.forEach((b) => {
      b.classList.remove('correct', 'wrong');
      b.disabled = false;
    });
  }

  private handlePenetrometerChoice(choice: SurfaceMaterial, btn: HTMLButtonElement): void {
    const sample = PENETROMETER_SAMPLES[this.penIndex];
    const isCorrect = choice === sample.material;
    this.penLocked = true;
    this.cb.onPenetrometerAnswer(isCorrect);

    if (isCorrect) {
      btn.classList.add('correct');
      this.penFeedback.style.color = '#6ee7a0';
      this.penFeedback.textContent = sample.explanation;
    } else {
      btn.classList.add('wrong');
      const rightBtn = this.penButtons.find((b) => b.dataset.choice === sample.material);
      rightBtn?.classList.add('correct');
      this.penFeedback.style.color = '#fbbf24';
      this.penFeedback.textContent = `Close! ${sample.explanation}`;
    }

    window.setTimeout(() => {
      this.penIndex += 1;
      if (this.penIndex < PENETROMETER_SAMPLES.length) {
        this.loadPenetrometerSample();
      } else {
        this.penModal.classList.add('hidden');
        this.cb.onPenetrometerComplete();
      }
    }, 1850);
  }

  updatePenetrometerAnimation(dtSec: number): void {
    if (this.penModal.classList.contains('hidden')) return;
    const sample: PenetrometerSample | undefined = PENETROMETER_SAMPLES[this.penIndex];
    if (!sample) return;

    this.penAnimTime += dtSec;
    const ctx = this.penCtx;
    const w = this.penCanvas.width;
    const h = this.penCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Baseline & grid
    ctx.strokeStyle = 'rgba(142, 202, 230, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w, h * 0.72);
    ctx.stroke();

    // Animated impact pulse
    const cycle = (this.penAnimTime * 0.75) % 1.0;
    const baseline = h * 0.72;
    ctx.strokeStyle = '#8ecae6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const t = x / w;
      const dt = t - 0.12;
      let val = 0;
      if (dt > 0) {
        const primary =
          sample.peakAmplitude *
          Math.exp(-dt * sample.decayRate * 4.2) *
          Math.sin(dt * sample.ringFrequency * Math.PI);
        const cushion =
          sample.secondaryBump *
          Math.exp(-Math.pow((dt - 0.28) / 0.14, 2));
        val = primary + cushion;
      }
      // Subtle live shimmer pulse
      const reveal = t <= Math.min(1, cycle * 1.4 + 0.35) ? 1 : 0.22;
      const y = baseline - val * (h * 0.56) * reveal;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Axis label
    ctx.fillStyle = '#d6bca3';
    ctx.font = '12px "Space Mono", monospace';
    ctx.fillText('FORCE (N)', 10, 18);
    ctx.fillText('IMPACT TIME (ms) →', w - 148, h - 10);
  }

  showSummary(stats: MissionStats, records: SavedRecords): void {
    this.hudOverlay.classList.add('hidden');
    this.penModal.classList.add('hidden');
    this.sciModal.classList.add('hidden');

    this.sumTitle.textContent =
      stats.landingGrade === 'S' || stats.landingGrade === 'A'
        ? 'Historic Touchdown on Titan!'
        : 'Touchdown Complete — Surface Data Recovered!';
    this.sumScore.textContent = `${Math.round(stats.score)} pts`;
    this.sumGrade.textContent = stats.landingGrade;
    this.sumSpeed.textContent = `${stats.touchdownSpeedMs.toFixed(1)} m/s`;
    this.sumLink.textContent = `${Math.round(stats.avgDataLinkPct)}%`;
    this.sumPen.textContent = `${stats.penetrometerCorrect} / ${stats.penetrometerTotal}`;

    this.sumDebrief.textContent =
      `Your descent mosaic unlocked Titan’s landing zone! Even at -179°C, liquid methane rain carves tree-like dendritic channels through water-ice hills, washing smooth rounded water-ice cobbles onto damp methane-soaked sand near dark hydrocarbon seas.`;
    this.sumBest.textContent = `Personal Best: ${records.bestScore} pts • Missions Flown: ${records.missionsCompleted}`;
    this.sumModal.classList.remove('hidden');
  }

  getGlossaryCard(): ScienceCard {
    return SCIENCE_CARDS.stabilizer_channels;
  }
}
