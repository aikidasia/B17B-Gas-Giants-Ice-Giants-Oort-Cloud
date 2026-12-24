import EventEmitter from 'eventemitter3';
import { PROBE_CONFIGS } from '../data/missionData';
import { EducationalConcept, GameStateSnapshot, ProbeId, TutorialStep } from '../types';

export interface HudEvents {
  startMission: (probe: ProbeId) => void;
  selectProbe: (probe: ProbeId) => void;
  toggleShield: (active: boolean) => void;
  logBoundary: () => void;
  repairAntenna: () => void;
  pitchSliderChanged: (khz: number) => void;
  confirmPitchTest: () => void;
  skipTutorial: () => void;
  dismissPopup: () => void;
  toggleMute: () => void;
  togglePitchAudio: () => void;
  replayMission: (probe: ProbeId) => void;
}

export class HudController extends EventEmitter<HudEvents> {
  private selectedProbe: ProbeId = 'voyager1';
  private isCoarsePointer = false;

  // DOM references
  private overlayTitle: HTMLElement;
  private overlayEdu: HTMLElement;
  private overlayDebrief: HTMLElement;
  private topHud: HTMLElement;
  private bottomDeck: HTMLElement;
  private calDock: HTMLElement;
  private statusToast: HTMLElement;

  private hudProbe: HTMLElement;
  private hudAu: HTMLElement;
  private hudZone: HTMLElement;
  private hudScore: HTMLElement;
  private hudIntegrity: HTMLElement;
  private btnPitchAudio: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private cardOscilloscope: HTMLElement;
  private cardCounters: HTMLElement;
  private oscCanvas: HTMLCanvasElement;
  private oscCtx: CanvasRenderingContext2D | null;
  private oscFreqLabel: HTMLElement;
  private counterModeLabel: HTMLElement;
  private valGcr: HTMLElement;
  private barGcr: HTMLElement;
  private lblSolar: HTMLElement;
  private valSolar: HTMLElement;
  private barSolar: HTMLElement;

  private btnShield: HTMLButtonElement;
  private shieldHint: HTMLElement;
  private barShield: HTMLElement;
  private btnLog: HTMLButtonElement;
  private btnLogLabel: HTMLElement;
  private logHint: HTMLElement;

  private calStepTag: HTMLElement;
  private calTitle: HTMLElement;
  private calDesc: HTMLElement;
  private calControls: HTMLElement;

  private eduBadge: HTMLElement;
  private eduTitle: HTMLElement;
  private eduBody: HTMLElement;
  private eduVocab: HTMLElement;

  private debriefKicker: HTMLElement;
  private debriefTitle: HTMLElement;
  private debriefSummary: HTMLElement;
  private statScore: HTMLElement;
  private statCrossings: HTMLElement;
  private statMaxAu: HTMLElement;
  private btnSwitchProbe: HTMLButtonElement;

  private renderedTutorialStep: TutorialStep | null = null;
  private toastTimer: number | null = null;
  private oscPhase = 0;
  private pitchSliderValue = 0.42;
  private pitchCalibrated = false;

  constructor() {
    super();

    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;

    this.overlayTitle = document.getElementById('overlay-title')!;
    this.overlayEdu = document.getElementById('overlay-edu')!;
    this.overlayDebrief = document.getElementById('overlay-debrief')!;
    this.topHud = document.getElementById('top-hud')!;
    this.bottomDeck = document.getElementById('bottom-deck')!;
    this.calDock = document.getElementById('calibration-dock')!;
    this.statusToast = document.getElementById('status-toast')!;

    this.hudProbe = document.getElementById('hud-probe')!;
    this.hudAu = document.getElementById('hud-au')!;
    this.hudZone = document.getElementById('hud-zone')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudIntegrity = document.getElementById('hud-integrity')!;
    this.btnPitchAudio = document.getElementById('btn-pitch-audio') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.cardOscilloscope = document.getElementById('card-oscilloscope')!;
    this.cardCounters = document.getElementById('card-counters')!;
    this.oscCanvas = document.getElementById('oscilloscope-canvas') as HTMLCanvasElement;
    this.oscCtx = this.oscCanvas.getContext('2d');
    this.oscFreqLabel = document.getElementById('osc-freq-label')!;
    this.counterModeLabel = document.getElementById('counter-mode-label')!;
    this.valGcr = document.getElementById('val-gcr')!;
    this.barGcr = document.getElementById('bar-gcr')!;
    this.lblSolar = document.getElementById('lbl-solar')!;
    this.valSolar = document.getElementById('val-solar')!;
    this.barSolar = document.getElementById('bar-solar')!;

    this.btnShield = document.getElementById('btn-shield') as HTMLButtonElement;
    this.shieldHint = document.getElementById('shield-hint')!;
    this.barShield = document.getElementById('bar-shield')!;
    this.btnLog = document.getElementById('btn-log') as HTMLButtonElement;
    this.btnLogLabel = document.getElementById('btn-log-label')!;
    this.logHint = document.getElementById('log-hint')!;

    this.calStepTag = document.getElementById('cal-step-tag')!;
    this.calTitle = document.getElementById('cal-title')!;
    this.calDesc = document.getElementById('cal-desc')!;
    this.calControls = document.getElementById('cal-controls')!;

    this.eduBadge = document.getElementById('edu-badge')!;
    this.eduTitle = document.getElementById('edu-title')!;
    this.eduBody = document.getElementById('edu-body')!;
    this.eduVocab = document.getElementById('edu-vocab')!;

    this.debriefKicker = document.getElementById('debrief-kicker')!;
    this.debriefTitle = document.getElementById('debrief-title')!;
    this.debriefSummary = document.getElementById('debrief-summary')!;
    this.statScore = document.getElementById('stat-score')!;
    this.statCrossings = document.getElementById('stat-crossings')!;
    this.statMaxAu = document.getElementById('stat-max-au')!;
    this.btnSwitchProbe = document.getElementById('btn-switch-probe') as HTMLButtonElement;

    this.bindEvents();
    this.applyDeviceCopy();
  }

  private applyDeviceCopy(): void {
    const titleHint = document.getElementById('title-controls-hint');
    if (this.isCoarsePointer) {
      if (titleHint) {
        titleHint.textContent = 'Drag Space to Steer • Tap Mag Shield • Tap Log Boundary';
      }
      this.shieldHint.textContent = 'TAP TO TOGGLE';
    } else {
      if (titleHint) {
        titleHint.textContent = 'WASD / Arrows or Drag to Steer • Space for Shield • E to Log Boundary';
      }
      this.shieldHint.textContent = 'HOLD / TAP SPACE';
    }
  }

  private bindEvents(): void {
    // Probe selector
    const opt1 = document.getElementById('opt-voyager1')!;
    const opt2 = document.getElementById('opt-voyager2')!;
    const selectProbe = (probe: ProbeId) => {
      this.selectedProbe = probe;
      opt1.classList.toggle('selected', probe === 'voyager1');
      opt2.classList.toggle('selected', probe === 'voyager2');
      this.emit('selectProbe', probe);
    };
    opt1.addEventListener('click', () => selectProbe('voyager1'));
    opt2.addEventListener('click', () => selectProbe('voyager2'));

    // Start Mission
    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.emit('startMission', this.selectedProbe);
    });

    // Audio toggles
    this.btnPitchAudio.addEventListener('click', () => {
      this.emit('togglePitchAudio');
    });
    this.btnMute.addEventListener('click', () => {
      this.emit('toggleMute');
    });

    // Skip Tutorial
    document.getElementById('btn-skip-tutorial')!.addEventListener('click', () => {
      this.emit('skipTutorial');
    });

    // Shield button (click/tap toggles shield cleanly for both touch and mouse)
    this.btnShield.addEventListener('click', () => {
      const next = !this.btnShield.classList.contains('shield-active');
      this.emit('toggleShield', next);
    });

    // Log Boundary button
    this.btnLog.addEventListener('click', () => {
      if (!this.btnLog.disabled) {
        this.emit('logBoundary');
      }
    });

    // Educational Continue
    document.getElementById('btn-edu-continue')!.addEventListener('click', () => {
      this.emit('dismissPopup');
    });

    // Debrief actions
    this.btnSwitchProbe.addEventListener('click', () => {
      const other: ProbeId = this.selectedProbe === 'voyager1' ? 'voyager2' : 'voyager1';
      this.selectedProbe = other;
      this.emit('replayMission', other);
    });

    document.getElementById('btn-replay')!.addEventListener('click', () => {
      this.emit('replayMission', this.selectedProbe);
    });
  }

  public setAudioLabels(muted: boolean, pitchOn: boolean): void {
    this.btnMute.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    this.btnPitchAudio.textContent = pitchOn ? 'WAVE AUDIO: ON' : 'WAVE AUDIO: OFF';
  }

  public showToast(message: string, durationMs = 2100): void {
    // Do not overlap the Calibration Wizard dock while onboarding is visible
    if (!this.calDock.classList.contains('hidden')) {
      this.statusToast.classList.remove('visible');
      return;
    }
    this.statusToast.textContent = message;
    this.statusToast.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.statusToast.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  public showEducationalPopup(concept: EducationalConcept): void {
    this.eduBadge.textContent = concept.badge;
    this.eduTitle.textContent = concept.title;
    this.eduBody.textContent = concept.body;
    this.eduVocab.innerHTML = `<strong>${concept.vocabTerm}:</strong> ${concept.vocabDefinition}`;
    this.overlayEdu.classList.remove('hidden');
  }

  public hideEducationalPopup(): void {
    this.overlayEdu.classList.add('hidden');
  }

  public showDebrief(state: GameStateSnapshot, victory: boolean): void {
    const cfg = PROBE_CONFIGS[state.probe];
    const crossings =
      (state.terminationShockLogged ? 1 : 0) + (state.heliopauseLogged ? 1 : 0);
    const otherName = state.probe === 'voyager1' ? 'Voyager 2 (2018)' : 'Voyager 1 (2012)';

    this.debriefKicker.textContent = victory
      ? `${cfg.name} • ${cfg.crossingYear} INTERSTELLAR CROSSING`
      : `${cfg.name} • SIGNAL LOST`;
    this.debriefTitle.textContent = victory ? 'BEYOND THE SOLAR BUBBLE!' : 'TELEMETRY INTERRUPTED';
    this.debriefSummary.textContent = victory
      ? `Outstanding heliospheric physics! ${cfg.name} crossed the Termination Shock (${cfg.terminationShockAu.toFixed(1)} AU) and Heliopause (${cfg.heliopauseAu.toFixed(1)} AU), confirming cold, dense interstellar plasma beyond the Sun's magnetic shield.`
      : `Heliosheath turbulence overwhelmed ${cfg.name}'s telemetry dish. Use your Magnetic Deflection Shield during plasma gusts and weave around swirling eddies!`;

    this.statScore.textContent = String(Math.round(state.score));
    this.statCrossings.textContent = `${crossings} / 2`;
    this.statMaxAu.textContent = `${state.distanceAu.toFixed(1)} AU`;
    this.btnSwitchProbe.textContent = `Fly ${otherName}`;

    this.overlayDebrief.classList.remove('hidden');
  }

  public updateFromState(state: GameStateSnapshot, dt: number): void {
    const isTitle = state.screen === 'title';
    const isPlaying = state.screen === 'playing';
    const isGameOver = state.screen === 'gameover';

    this.overlayTitle.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', !isPlaying);
    this.bottomDeck.classList.toggle('hidden', !isPlaying);
    if (!isGameOver) {
      this.overlayDebrief.classList.add('hidden');
    }

    if (!isPlaying) {
      this.calDock.classList.add('hidden');
      return;
    }

    const cfg = PROBE_CONFIGS[state.probe];
    const t = state.telemetry;

    // Top HUD
    this.hudProbe.textContent = cfg.name;
    this.hudAu.textContent = `${t.distanceAu.toFixed(1)} AU`;
    this.hudScore.textContent = String(Math.round(state.score));

    this.hudZone.textContent = t.zoneLabel;
    this.hudZone.className = 'zone-pill';
    if (t.zone === 'termination_shock') this.hudZone.classList.add('shock');
    else if (t.zone === 'heliosheath') this.hudZone.classList.add('sheath');
    else if (t.zone === 'heliopause' || t.zone === 'interstellar') this.hudZone.classList.add('heliopause');

    this.hudIntegrity.style.width = `${Math.max(0, Math.min(100, state.integrity))}%`;
    if (state.integrity < 35) {
      this.hudIntegrity.style.background = 'linear-gradient(90deg, #ff5d7a, #ff9d3b)';
    } else {
      this.hudIntegrity.style.background = 'linear-gradient(90deg, var(--emerald), var(--cyan))';
    }

    // Progressive unlock visual state during tutorial
    const oscUnlocked = state.tutorialStep !== 'repair_antenna';
    const countersUnlocked =
      state.tutorialStep === 'shield_test' || state.tutorialStep === 'complete';
    this.cardOscilloscope.classList.toggle('locked', !oscUnlocked);
    this.cardCounters.classList.toggle('locked', !countersUnlocked);

    // Calibration Wizard UI
    if (state.tutorialStep !== 'complete' && !state.popupOpen) {
      this.calDock.classList.remove('hidden');
      if (this.renderedTutorialStep !== state.tutorialStep) {
        this.renderTutorialStep(state.tutorialStep);
        this.renderedTutorialStep = state.tutorialStep;
      }
    } else {
      this.calDock.classList.add('hidden');
      if (state.tutorialStep === 'complete') {
        this.renderedTutorialStep = 'complete';
      }
    }

    // Oscilloscope & counters
    const displayFreq =
      state.tutorialStep === 'pitch_calibration'
        ? this.pitchSliderValue
        : t.plasmaFreqKhz;

    if (!oscUnlocked) {
      this.oscFreqLabel.textContent = 'SENSOR OFFLINE';
    } else if (state.tutorialStep === 'pitch_calibration') {
      this.oscFreqLabel.textContent = `TEST ${displayFreq.toFixed(2)} kHz`;
    } else {
      this.oscFreqLabel.textContent = `${displayFreq.toFixed(2)} kHz • ${t.plasmaDensityCm3.toFixed(3)} cm⁻³`;
    }

    this.drawOscilloscope(oscUnlocked, displayFreq, t.turbulence, t.zone, dt);

    // Cosmic Rays & Solar Wind
    if (!countersUnlocked) {
      this.counterModeLabel.textContent = 'CALIBRATING...';
      this.valGcr.textContent = '-- cts/s';
      this.barGcr.style.width = '4%';
      this.valSolar.textContent = '-- km/s';
      this.barSolar.style.width = '4%';
    } else {
      this.counterModeLabel.textContent = cfg.hasDirectPlasmaSensor
        ? 'PLS + PWS ACTIVE'
        : 'PWS + GCR ACTIVE';
      this.valGcr.textContent = `${Math.round(t.cosmicRayCtsS)} cts/s`;
      this.barGcr.style.width = `${Math.min(100, (t.cosmicRayCtsS / 220) * 100)}%`;

      if (cfg.hasDirectPlasmaSensor) {
        this.lblSolar.textContent = 'Solar Wind (PLS)';
        this.valSolar.textContent = `${Math.round(t.solarWindKmS)} km/s`;
      } else {
        this.lblSolar.textContent = 'Solar Wind (Est)';
        this.valSolar.textContent = `${Math.round(t.solarWindKmS)} km/s`;
      }
      this.barSolar.style.width = `${Math.min(100, (t.solarWindKmS / 440) * 100)}%`;
    }

    // Shield Button
    this.btnShield.classList.toggle('shield-active', state.shieldActive);
    this.barShield.style.width = `${Math.max(0, Math.min(100, state.shieldEnergy))}%`;
    this.btnShield.disabled =
      state.tutorialStep === 'repair_antenna' || state.tutorialStep === 'pitch_calibration';

    // Log Boundary Button
    const canLogTs =
      t.boundaryWindow === 'termination_shock' &&
      !state.terminationShockLogged &&
      state.tutorialStep === 'complete';
    const canLogHp =
      t.boundaryWindow === 'heliopause' &&
      !state.heliopauseLogged &&
      state.tutorialStep === 'complete';

    if (canLogTs) {
      this.btnLog.disabled = false;
      this.btnLog.classList.add('log-ready');
      this.btnLogLabel.textContent = 'LOG SHOCK!';
      this.logHint.textContent = this.isCoarsePointer ? 'TAP NOW!' : 'PRESS E / CLICK';
    } else if (canLogHp) {
      this.btnLog.disabled = false;
      this.btnLog.classList.add('log-ready');
      this.btnLogLabel.textContent = 'LOG HELIOPAUSE!';
      this.logHint.textContent = this.isCoarsePointer ? 'TAP NOW!' : 'PRESS E / CLICK';
    } else {
      this.btnLog.disabled = true;
      this.btnLog.classList.remove('log-ready');
      this.btnLogLabel.textContent = 'LOG BOUNDARY';
      if (state.terminationShockLogged && state.heliopauseLogged) {
        this.logHint.textContent = 'ALL LOGGED ✓';
      } else if (state.terminationShockLogged) {
        this.logHint.textContent = 'SEEK HELIOPAUSE';
      } else {
        this.logHint.textContent = 'MONITOR GAUGES';
      }
    }
  }

  private renderTutorialStep(step: TutorialStep): void {
    this.calControls.innerHTML = '';

    if (step === 'repair_antenna') {
      this.calStepTag.textContent = 'CALIBRATION 1 / 3 • SENSOR REPAIR';
      this.calTitle.textContent = 'Repair Plasma-Wave Antenna (PWS)';
      this.calDesc.textContent =
        'Tap the pulsing golden ring on Voyager (or click Repair Antenna below) to bring the Plasma-Wave Oscilloscope online.';

      const btn = document.createElement('button');
      btn.className = 'primary-cta';
      btn.style.minWidth = '175px';
      btn.style.minHeight = '44px';
      btn.style.fontSize = '14px';
      btn.style.padding = '8px 18px';
      btn.textContent = 'Repair Antenna';
      btn.addEventListener('click', () => this.emit('repairAntenna'));
      this.calControls.appendChild(btn);
    } else if (step === 'pitch_calibration') {
      this.pitchSliderValue = 0.45;
      this.pitchCalibrated = false;
      this.calStepTag.textContent = 'CALIBRATION 2 / 3 • AUDIO PITCH SHIFT';
      this.calTitle.textContent = 'Test Plasma-Wave Audio Pitch';
      this.calDesc.textContent =
        'Slide right above 2.0 kHz to hear how thin solar wind (low hum) jumps to a high whistle in dense interstellar plasma!';

      const wrap = document.createElement('div');
      wrap.className = 'pitch-slider-wrap';

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '0.35';
      slider.max = '2.75';
      slider.step = '0.05';
      slider.value = String(this.pitchSliderValue);

      const labels = document.createElement('div');
      labels.className = 'pitch-readout-row';
      labels.innerHTML = '<span>Solar Wind (0.4 kHz)</span><span id="cal-pitch-val">0.45 kHz</span><span>Interstellar (2.5 kHz)</span>';

      const confirmBtn = document.createElement('button');
      confirmBtn.className = 'primary-cta';
      confirmBtn.style.minWidth = '155px';
      confirmBtn.style.minHeight = '44px';
      confirmBtn.style.fontSize = '14px';
      confirmBtn.style.padding = '8px 16px';
      confirmBtn.textContent = 'Lock Pitch';

      slider.addEventListener('input', () => {
        const val = parseFloat(slider.value);
        this.pitchSliderValue = val;
        const readout = document.getElementById('cal-pitch-val');
        if (readout) readout.textContent = `${val.toFixed(2)} kHz`;
        this.emit('pitchSliderChanged', val);
        if (val >= 2.0) {
          this.pitchCalibrated = true;
          confirmBtn.textContent = 'Confirm Lock ✓';
        }
      });

      confirmBtn.addEventListener('click', () => {
        if (!this.pitchCalibrated) {
          this.pitchSliderValue = 2.4;
          slider.value = '2.4';
          this.emit('pitchSliderChanged', 2.4);
          this.pitchCalibrated = true;
        }
        this.emit('confirmPitchTest');
      });

      wrap.appendChild(slider);
      wrap.appendChild(labels);
      this.calControls.appendChild(wrap);
      this.calControls.appendChild(confirmBtn);
    } else if (step === 'shield_test') {
      this.calStepTag.textContent = 'CALIBRATION 3 / 3 • MAGNETIC SHIELD';
      this.calTitle.textContent = 'Test Magnetic Deflection Shield';
      this.calDesc.textContent =
        'High-energy particles incoming! Activate MAG SHIELD (press Space or tap the Mag Shield button) to deflect the test plasma burst.';
    }
  }

  private drawOscilloscope(
    unlocked: boolean,
    freqKhz: number,
    turbulence: number,
    zone: string,
    dt: number
  ): void {
    const ctx = this.oscCtx;
    if (!ctx) return;

    const w = this.oscCanvas.width;
    const h = this.oscCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle oscilloscope grid
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    for (let x = 0; x < w; x += 42) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    ctx.stroke();

    if (!unlocked) {
      ctx.strokeStyle = 'rgba(255, 93, 122, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      return;
    }

    this.oscPhase += dt * (4.5 + freqKhz * 4.2);

    // Choose luminous waveform color by zone / frequency
    let strokeColor = '#38e8ff';
    if (freqKhz >= 1.8 || zone === 'heliopause' || zone === 'interstellar') {
      strokeColor = '#c98aff';
    } else if (zone === 'termination_shock' || zone === 'heliosheath') {
      strokeColor = '#ffcb57';
    }

    const cycles = 2.2 + freqKhz * 5.2;
    const amp = h * (0.28 + Math.min(0.14, turbulence * 0.14));

    ctx.save();
    ctx.shadowColor = strokeColor;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();

    for (let x = 0; x <= w; x += 3) {
      const nx = x / w;
      const envelope = Math.sin(nx * Math.PI);
      const mainWave = Math.sin(nx * Math.PI * 2 * cycles - this.oscPhase);
      const harmonic =
        Math.sin(nx * Math.PI * 2 * cycles * 2.1 + this.oscPhase * 1.4) *
        (0.15 + turbulence * 0.45);
      const y = h / 2 + (mainWave + harmonic) * amp * (0.45 + 0.55 * envelope);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
