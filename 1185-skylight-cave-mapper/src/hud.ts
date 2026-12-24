import { MISSIONS, SCIENCE_CARDS, TUTORIAL_STEPS } from './missions';
import type { GameStateSnapshot, MissionId, ScienceConceptId } from './types';

export interface HudCallbacks {
  onSelectMission(id: MissionId): void;
  onStartMission(id: MissionId): void;
  onToggleMute(): boolean;
  onOpenGuide(): void;
  onCloseScience(): void;
  onSkipTutorial(): void;
  onScanPress(): void;
  onScanRelease(): void;
  onDropNode(): void;
  onWinchInput(dir: number): void;
  onTouchMove(x: number, y: number): void;
  onResultPrimary(): void;
  onResultMenu(): void;
}

export class HudController {
  private cb: HudCallbacks;
  private selectedMission: MissionId = 'moon';
  private isCoarse = window.matchMedia('(pointer: coarse)').matches;

  // DOM refs
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private siteNameEl = document.getElementById('hud-site-name')!;
  private objectiveEl = document.getElementById('hud-objective')!;
  private depthEl = document.getElementById('hud-depth')!;
  private coverageEl = document.getElementById('hud-coverage')!;
  private stabilityEl = document.getElementById('hud-stability')!;
  private tensionValEl = document.getElementById('hud-tension-val')!;
  private tensionBarEl = document.getElementById('hud-tension-bar')!;
  private batteryValEl = document.getElementById('hud-battery-val')!;
  private batteryBarEl = document.getElementById('hud-battery-bar')!;
  private nodesValEl = document.getElementById('hud-nodes-val')!;
  private alertEl = document.getElementById('alert-banner')!;

  private tutorialStrip = document.getElementById('tutorial-strip')!;
  private tutLabelEl = document.getElementById('tut-step-label')!;
  private tutTextEl = document.getElementById('tut-step-text')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;

  private scienceOverlay = document.getElementById('science-overlay')!;
  private scienceTag = document.getElementById('science-tag')!;
  private scienceTitle = document.getElementById('science-title')!;
  private scienceBody = document.getElementById('science-body')!;
  private scienceFact = document.getElementById('science-fact')!;

  private resultOverlay = document.getElementById('result-overlay')!;
  private resultKicker = document.getElementById('result-kicker')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultSummary = document.getElementById('result-summary')!;
  private resCoverage = document.getElementById('res-coverage')!;
  private resStability = document.getElementById('res-stability')!;
  private resScore = document.getElementById('res-score')!;
  private btnResultPrimary = document.getElementById('btn-result-primary') as HTMLButtonElement;

  private touchPad = document.getElementById('touch-pad')!;
  private touchKnob = document.getElementById('touch-knob')!;
  private touchWinch = document.getElementById('touch-winch')!;

  private activeTouchId: number | null = null;

  constructor(cb: HudCallbacks) {
    this.cb = cb;
    this.bindEvents();
  }

  private bindEvents(): void {
    // Mission select cards
    document.querySelectorAll<HTMLButtonElement>('.mission-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.mission as MissionId;
        if (!id) return;
        this.setSelectedMission(id);
        this.cb.onSelectMission(id);
      });
    });

    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.cb.onStartMission(this.selectedMission);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
    });

    this.btnGuide.addEventListener('click', () => {
      this.cb.onOpenGuide();
    });

    document.getElementById('btn-science-ok')!.addEventListener('click', () => {
      this.hideScienceCard();
      this.cb.onCloseScience();
    });

    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.tutorialStrip.classList.add('hidden');
      this.cb.onSkipTutorial();
    });

    // Scan button (supports click tap and press-and-hold for stability scan)
    const btnScan = document.getElementById('btn-scan')!;
    btnScan.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btnScan.classList.add('active');
      this.cb.onScanPress();
    });
    const endScan = () => {
      btnScan.classList.remove('active');
      this.cb.onScanRelease();
    };
    btnScan.addEventListener('pointerup', endScan);
    btnScan.addEventListener('pointerleave', endScan);
    btnScan.addEventListener('pointercancel', endScan);

    // Drop Power Node button
    document.getElementById('btn-node')!.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.cb.onDropNode();
    });

    // Mobile winch buttons
    const bindWinchBtn = (id: string, dir: number) => {
      const el = document.getElementById(id)!;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.classList.add('active');
        this.cb.onWinchInput(dir);
      });
      const stop = () => {
        el.classList.remove('active');
        this.cb.onWinchInput(0);
      };
      el.addEventListener('pointerup', stop);
      el.addEventListener('pointerleave', stop);
      el.addEventListener('pointercancel', stop);
    };
    bindWinchBtn('btn-reel-up', 1);
    bindWinchBtn('btn-reel-down', -1);

    // Mobile virtual joystick pad
    this.touchPad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.activeTouchId = e.pointerId;
      this.touchPad.setPointerCapture(e.pointerId);
      this.updateTouchKnob(e.clientX, e.clientY);
    });
    this.touchPad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.activeTouchId) return;
      this.updateTouchKnob(e.clientX, e.clientY);
    });
    const endPad = (e: PointerEvent) => {
      if (e.pointerId !== this.activeTouchId) return;
      this.activeTouchId = null;
      this.touchKnob.style.transform = 'translate(0px, 0px)';
      this.cb.onTouchMove(0, 0);
    };
    this.touchPad.addEventListener('pointerup', endPad);
    this.touchPad.addEventListener('pointercancel', endPad);

    // Result buttons
    this.btnResultPrimary.addEventListener('click', () => {
      this.cb.onResultPrimary();
    });
    document.getElementById('btn-result-menu')!.addEventListener('click', () => {
      this.cb.onResultMenu();
    });
  }

  private updateTouchKnob(clientX: number, clientY: number): void {
    const rect = this.touchPad.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    this.touchKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.cb.onTouchMove(dx / maxR, dy / maxR);
  }

  setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.setAttribute('data-gate', 'ready');
    this.btnStart.textContent = 'Launch Expedition';
  }

  setSelectedMission(id: MissionId): void {
    this.selectedMission = id;
    document.querySelectorAll<HTMLButtonElement>('.mission-option').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.mission === id);
    });
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.resultOverlay.classList.add('hidden');
    this.scienceOverlay.classList.add('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.tutorialStrip.classList.add('hidden');
    this.alertEl.classList.remove('visible');
    this.touchPad.classList.remove('active-touch');
    this.touchWinch.classList.remove('active-touch');
  }

  showPlaying(missionId: MissionId): void {
    this.titleOverlay.classList.add('hidden');
    this.resultOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
    this.siteNameEl.textContent = MISSIONS[missionId].siteLabel;
    this.touchPad.classList.add('active-touch');
    this.touchWinch.classList.add('active-touch');
  }

  updateTutorial(stepIndex: number | null): void {
    if (stepIndex === null || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialStrip.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutLabelEl.textContent = step.label;
    this.tutTextEl.textContent = this.isCoarse ? step.touchText : step.desktopText;
    this.tutorialStrip.classList.remove('hidden');
  }

  showScienceCard(conceptId: ScienceConceptId): void {
    const card = SCIENCE_CARDS[conceptId];
    if (!card) return;
    this.scienceTag.textContent = `Field Guide • ${card.category}`;
    this.scienceTitle.textContent = card.title;
    this.scienceBody.textContent = card.body;
    this.scienceFact.textContent = card.realWorldFact;
    this.scienceOverlay.classList.remove('hidden');
  }

  hideScienceCard(): void {
    this.scienceOverlay.classList.add('hidden');
  }

  showResult(opts: {
    victory: boolean;
    mission: MissionId;
    coverage: number;
    stabilityDone: number;
    stabilityTotal: number;
    score: number;
    reason?: string;
  }): void {
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.tutorialStrip.classList.add('hidden');
    this.touchPad.classList.remove('active-touch');
    this.touchWinch.classList.remove('active-touch');

    if (opts.victory) {
      this.resultKicker.textContent = 'Expedition Success';
      this.resultTitle.textContent = `${MISSIONS[opts.mission].name} Mapped!`;
      this.resultSummary.textContent =
        'Your tethered rover returned safely to the surface lander with a verified 3D LiDAR lava tube map ready for future astronaut habitat planning.';
      this.btnResultPrimary.textContent = opts.mission === 'moon' ? 'Deploy to Mars (Arsia Mons)' : 'Replay Mission';
    } else {
      this.resultKicker.textContent = 'Tether Failure';
      this.resultTitle.textContent = 'Tether Cable Snapped!';
      this.resultSummary.textContent =
        opts.reason || 'Tether tension reached 100%. Ease off speed around ledges and dodge falling debris to keep the cable safe.';
      this.btnResultPrimary.textContent = 'Retry From Checkpoint';
    }

    this.resCoverage.textContent = `${opts.coverage}%`;
    this.resStability.textContent = `${opts.stabilityDone}/${opts.stabilityTotal}`;
    this.resScore.textContent = `${opts.score}`;
    this.resultOverlay.classList.remove('hidden');
  }

  updateHud(state: GameStateSnapshot): void {
    this.objectiveEl.textContent = state.objective;
    this.depthEl.textContent = `${state.depth.toFixed(1)}m`;
    this.coverageEl.textContent = `${state.coverage}% / ${state.targetCoverage}%`;
    this.coverageEl.classList.toggle('done', state.coverage >= state.targetCoverage);

    this.stabilityEl.textContent = `${state.stabilityDone}/${state.stabilityTotal}`;
    this.stabilityEl.classList.toggle('done', state.stabilityDone >= state.stabilityTotal);

    const t = Math.round(state.tension);
    this.tensionValEl.textContent = `${t}%`;
    this.tensionBarEl.style.width = `${t}%`;
    this.tensionBarEl.className = 'meter-fill ' + (t >= 70 ? 'tension-crit' : t >= 42 ? 'tension-warn' : 'tension-ok');

    const b = Math.round(state.battery);
    this.batteryValEl.textContent = `${b}%`;
    this.batteryBarEl.style.width = `${b}%`;
    this.batteryBarEl.className = 'meter-fill ' + (b <= 25 ? 'battery-low' : 'battery-ok');

    this.nodesValEl.textContent = `${state.nodesLeft}`;

    // Contextual alert banner
    let alertMsg = '';
    let alertClass = '';
    if (state.tension >= 70) {
      alertMsg = 'WARNING: High Tether Tension! Pause or reel slowly to ease cable.';
      alertClass = 'danger';
    } else if (state.inStabilityZone) {
      const pct = Math.round(state.stabilityProgress * 100);
      alertMsg =
        pct > 0
          ? `Scanning Roof Stability... ${pct}%`
          : this.isCoarse
          ? 'HOLD LiDAR Scan to verify lava tube roof stability!'
          : 'HOLD E (or LiDAR Scan) to verify lava tube roof stability!';
      alertClass = '';
    } else if (state.inMagneticPocket) {
      alertMsg = 'MAGNETIC POCKET: Sensor interference & increased power drain!';
      alertClass = 'mag';
    } else if (state.nearPowerNode) {
      alertMsg = 'POWER NODE LINKED: Recharging battery & stabilizing tether';
      alertClass = '';
    } else if (state.battery <= 22) {
      alertMsg = 'LOW POWER: Drop a Power Node (F) or return to a placed node!';
      alertClass = 'warn';
    } else if (state.readyToReturn) {
      alertMsg = 'All cave data collected! Hold SPACE / Reel Up to return to the surface lander.';
      alertClass = '';
    }

    if (alertMsg) {
      this.alertEl.textContent = alertMsg;
      this.alertEl.className = `visible ${alertClass}`;
    } else {
      this.alertEl.classList.remove('visible');
    }
  }
}
