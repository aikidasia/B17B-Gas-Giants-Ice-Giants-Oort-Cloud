import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  CONCEPT_WIZARDS,
  FIELD_GUIDE_CARDS,
  INTRO_TUTORIAL_STEPS,
} from '../data/education';
import {
  formatLightDelay,
  formatMissionDate,
  LAUNCH_YEAR,
  PLANET_BY_ID,
} from '../data/solarSystem';
import { EducationalCard, MissionSnapshot, SubsystemId } from '../types';
import { MissionAudio } from './audio';
import { OrbitalSimulation } from './simulation';

export class HudController {
  private sim: OrbitalSimulation;
  private audio: MissionAudio;

  // Overlays
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiLayer = document.getElementById('ui-layer')!;
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private victoryOverlay = document.getElementById('victory-overlay')!;
  private toastContainer = document.getElementById('toast-container')!;

  // Buttons
  private btnLaunchMission = document.getElementById('btn-launch-mission') as HTMLButtonElement;
  private btnCamMode = document.getElementById('btn-cam-mode') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnExecuteBurn = document.getElementById('btn-execute-burn') as HTMLButtonElement;
  private btnAutoAim = document.getElementById('btn-auto-aim') as HTMLButtonElement;
  private btnTransmit = document.getElementById('btn-transmit') as HTMLButtonElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  // Telemetry values
  private hudDate = document.getElementById('hud-date')!;
  private hudAu = document.getElementById('hud-au')!;
  private hudSpeed = document.getElementById('hud-speed')!;
  private hudScore = document.getElementById('hud-score')!;

  // Nav controls
  private navCardTitle = document.getElementById('nav-card-title')!;
  private navLockBadge = document.getElementById('nav-lock-badge')!;
  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private sliderThrust = document.getElementById('slider-thrust') as HTMLInputElement;
  private valAngle = document.getElementById('val-angle')!;
  private valThrust = document.getElementById('val-thrust')!;

  // RTG Power
  private rtgStatusBadge = document.getElementById('rtg-status-badge')!;
  private rtgMeterFill = document.getElementById('rtg-meter-fill')!;
  private powerSwitches = Array.from(document.querySelectorAll<HTMLButtonElement>('.power-switch'));

  // Tape & DSN
  private tapeBadge = document.getElementById('tape-badge')!;
  private tapeMeterFill = document.getElementById('tape-meter-fill')!;
  private hudLightDelay = document.getElementById('hud-light-delay')!;
  private hudDsnState = document.getElementById('hud-dsn-state')!;

  // Speed buttons & mobile tabs
  private speedBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.speed-btn'));
  private mobileTabBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#deck-mobile-tabs button'));
  private deckCards = Array.from(document.querySelectorAll<HTMLElement>('.deck-card'));

  // Modal state
  private modalTag = document.getElementById('modal-tag')!;
  private modalTitle = document.getElementById('modal-title')!;
  private modalBody = document.getElementById('modal-body')!;
  private modalGlossaryTerm = document.getElementById('modal-glossary-term')!;
  private modalGlossaryText = document.getElementById('modal-glossary-text')!;
  private modalRealWorldText = document.getElementById('modal-realworld-text')!;
  private modalDots = document.getElementById('modal-dots')!;
  private btnModalPrev = document.getElementById('btn-modal-prev') as HTMLButtonElement;
  private btnModalNext = document.getElementById('btn-modal-next') as HTMLButtonElement;

  // Inline onboarding bar (never overlaps bottom HUD controls!)
  private onboardingBar = document.getElementById('onboarding-bar')!;
  private obTag = document.getElementById('ob-tag')!;
  private obTitle = document.getElementById('ob-title')!;
  private obBody = document.getElementById('ob-body')!;
  private obGlossary = document.getElementById('ob-glossary')!;
  private obDots = document.getElementById('ob-dots')!;
  private btnObSkip = document.getElementById('btn-ob-skip') as HTMLButtonElement;
  private btnObNext = document.getElementById('btn-ob-next') as HTMLButtonElement;
  private obIndex = 0;

  private activeModalCards: EducationalCard[] = [];
  private activeModalIndex = 0;
  private introShownOnce = false;
  private hudRafId = 0;

  constructor(sim: OrbitalSimulation, audio: MissionAudio) {
    this.sim = sim;
    this.audio = audio;

    this.bindDomEvents();
    this.bindSimEvents();
    this.hydrateSavedHighScore();
    this.startHudLoop();
  }

  public isModalOpen(): boolean {
    return !this.modalBackdrop.classList.contains('hidden');
  }

  public enableStartButton(): void {
    this.btnLaunchMission.disabled = false;
  }

  private async hydrateSavedHighScore(): Promise<void> {
    try {
      const saved = await loadState<number>('voyager1977_high_score', 0);
      if (Number.isFinite(saved) && saved > this.sim.highScore) {
        this.sim.highScore = saved;
      }
    } catch {
      // Ignore storage fallback error
    }
  }

  private persistHighScore(): void {
    void saveState('voyager1977_high_score', this.sim.highScore);
  }

  public startMission(skipIntro = false): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick(740);
    this.titleOverlay.classList.add('hidden');
    this.victoryOverlay.classList.add('hidden');
    this.modalBackdrop.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
    this.sim.reset(true);
    this.syncSlidersFromSim();

    if (!skipIntro && !this.introShownOnce) {
      this.introShownOnce = true;
      this.openOnboardingBar();
    } else {
      this.onboardingBar.classList.add('hidden');
    }
  }

  private openOnboardingBar(): void {
    this.obIndex = 0;
    this.onboardingBar.classList.remove('hidden');
    this.renderOnboardingStep();
  }

  private renderOnboardingStep(): void {
    const card = INTRO_TUTORIAL_STEPS[this.obIndex];
    if (!card) return;
    this.obTag.textContent = card.tag;
    this.obTitle.textContent = card.title;
    this.obBody.textContent = card.body;
    this.obGlossary.textContent = `${card.glossaryTerm}: ${card.glossaryText}`;
    this.btnObNext.textContent =
      this.obIndex === INTRO_TUTORIAL_STEPS.length - 1 ? 'Start Tour!' : 'Next →';
    this.obDots.innerHTML = '';
    INTRO_TUTORIAL_STEPS.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = `step-dot${idx === this.obIndex ? ' active' : ''}`;
      this.obDots.appendChild(dot);
    });
  }

  private bindDomEvents(): void {
    this.btnLaunchMission.addEventListener('click', () => this.startMission(false));

    this.btnPlayAgain.addEventListener('click', () => {
      this.audio.playClick(740);
      this.startMission(true);
    });

    this.btnReset.addEventListener('click', () => {
      this.audio.playClick(520);
      this.victoryOverlay.classList.add('hidden');
      this.closeModal();
      this.sim.reset(true);
      this.syncSlidersFromSim();
      this.showToast('↺ Mission Reset to August 1977 Launch Window', 'gold');
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    });

    this.btnCamMode.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.cameraMode = this.sim.cameraMode === 'overview' ? 'follow' : 'overview';
      this.btnCamMode.innerHTML =
        this.sim.cameraMode === 'overview'
          ? '◎ <span class="btn-txt">Overview</span>'
          : '✦ <span class="btn-txt">Follow</span>';
      this.btnCamMode.classList.toggle('active', this.sim.cameraMode === 'follow');
    });

    this.btnGuide.addEventListener('click', () => {
      this.audio.playClick();
      this.openModalSequence(FIELD_GUIDE_CARDS);
    });

    // Trajectory sliders
    this.sliderAngle.addEventListener('input', () => {
      this.sim.setAim(parseFloat(this.sliderAngle.value), parseFloat(this.sliderThrust.value));
    });
    this.sliderThrust.addEventListener('input', () => {
      this.sim.setAim(parseFloat(this.sliderAngle.value), parseFloat(this.sliderThrust.value));
    });

    this.btnAutoAim.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick(880);
      this.sim.applyJplAutoAim();
      this.syncSlidersFromSim();
      const targetName =
        this.sim.targetLeg === 'interstellar'
          ? 'Interstellar Escape'
          : PLANET_BY_ID[this.sim.targetLeg].name;
      this.showToast(`🎯 JPL Solution Computed for ${targetName}!`, 'green');
    });

    this.btnExecuteBurn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.executeBurn();
    });

    // Time warp buttons
    this.speedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick(600);
        const spd = parseFloat(btn.dataset.speed || '1');
        this.sim.setTimeWarp(spd);
      });
    });

    // RTG Power switches
    this.powerSwitches.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        const sys = btn.dataset.sys as SubsystemId;
        const nextOn = this.sim.toggleSubsystem(sys);
        this.audio.playSwitch(nextOn);
      });
    });

    // DSN Playback button
    this.btnTransmit.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.triggerDsnTransmission();
    });

    // Mobile tab switcher
    this.mobileTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playClick(700);
        const targetId = btn.dataset.tab!;
        this.mobileTabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        this.deckCards.forEach((c) => c.classList.toggle('mobile-active', c.id === targetId));
      });
    });

    // Modal navigation
    this.btnModalPrev.addEventListener('click', () => {
      this.audio.playClick(540);
      if (this.activeModalIndex > 0) {
        this.activeModalIndex--;
        this.renderModalCard();
      }
    });
    this.btnModalNext.addEventListener('click', () => {
      this.audio.playClick(720);
      if (this.activeModalIndex < this.activeModalCards.length - 1) {
        this.activeModalIndex++;
        this.renderModalCard();
      } else {
        this.closeModal();
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen !== 'playing') return;
      if (this.isModalOpen()) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          this.btnModalNext.click();
        }
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        this.sim.setTimeWarp(this.sim.timeWarp === 0 ? 5 : 0);
      } else if (e.key === '1') {
        this.sim.setTimeWarp(1);
      } else if (e.key === '2') {
        this.sim.setTimeWarp(5);
      } else if (e.key === '3') {
        this.sim.setTimeWarp(20);
      } else if (e.key === '4') {
        this.sim.setTimeWarp(100);
      } else if (e.key === 't' || e.key === 'T') {
        this.sim.triggerDsnTransmission();
      } else if (e.key === 'c' || e.key === 'C') {
        this.btnCamMode.click();
      } else if (e.key === 'm' || e.key === 'M') {
        this.btnMute.click();
      }
    });
  }

  private bindSimEvents(): void {
    this.sim.on('toast', (msg, tone) => this.showToast(msg, tone));
    this.sim.on('burn', () => this.audio.playBurn());
    this.sim.on('slingshot', () => {
      this.audio.playSlingshot();
      this.syncSlidersFromSim();
      this.persistHighScore();
    });
    this.sim.on('tapeCapture', () => this.audio.playTapeCapture());
    this.sim.on('radioSent', () => this.audio.playRadioPing(false));
    this.sim.on('radioReceived', () => {
      this.audio.playRadioPing(true);
      this.persistHighScore();
    });
    this.sim.on('brownout', () => this.audio.playWarning());
    this.sim.on('wizard', (wizardId) => {
      const card = CONCEPT_WIZARDS[wizardId];
      if (card) this.openModalSequence([card]);
    });
    this.sim.on('victory', () => {
      this.audio.playVictoryFanfare();
      this.persistHighScore();
      this.showVictoryOverlay();
    });
  }

  private openModalSequence(cards: EducationalCard[]): void {
    this.activeModalCards = cards;
    this.activeModalIndex = 0;
    this.sim.pausedByModal = true;
    this.onboardingBar.classList.add('hidden');
    this.uiLayer.classList.add('hidden');
    this.modalBackdrop.classList.remove('hidden');
    this.renderModalCard();
  }

  private renderModalCard(): void {
    const card = this.activeModalCards[this.activeModalIndex];
    if (!card) return;
    this.modalTag.textContent = card.tag;
    this.modalTitle.textContent = card.title;
    this.modalBody.textContent = card.body;
    this.modalGlossaryTerm.textContent = `PLAIN-ENGLISH GLOSSARY · ${card.glossaryTerm}`;
    this.modalGlossaryText.textContent = card.glossaryText;
    this.modalRealWorldText.textContent = card.realWorldText;

    this.btnModalPrev.classList.toggle('hidden', this.activeModalIndex === 0);
    const isLast = this.activeModalIndex === this.activeModalCards.length - 1;
    this.btnModalNext.textContent = isLast ? 'Got It!' : 'Next →';

    this.modalDots.innerHTML = '';
    if (this.activeModalCards.length > 1) {
      this.activeModalCards.forEach((_, idx) => {
        const dot = document.createElement('span');
        dot.className = `step-dot${idx === this.activeModalIndex ? ' active' : ''}`;
        this.modalDots.appendChild(dot);
      });
    }
  }

  public closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
    if (this.sim.screen === 'playing') {
      this.uiLayer.classList.remove('hidden');
    }
    this.sim.pausedByModal = false;
  }

  private showVictoryOverlay(): void {
    this.closeModal();
    const snap = this.sim.getSnapshot();
    const years = Math.max(0.1, snap.missionYear - LAUNCH_YEAR);
    document.getElementById('v-score')!.textContent = `${snap.score} PTS`;
    document.getElementById('v-speed')!.textContent = `${snap.peakSpeedKmS.toFixed(1)} km/s`;
    document.getElementById('v-assists')!.textContent = `${snap.visitedPlanets.length} / 4`;
    document.getElementById('v-years')!.textContent = `${years.toFixed(1)} yrs`;
    this.victoryOverlay.classList.remove('hidden');
  }

  private showToast(msg: string, tone: 'gold' | 'teal' | 'danger' | 'green'): void {
    const el = document.createElement('div');
    el.className = `toast toast-${tone}`;
    el.textContent = msg;
    this.toastContainer.appendChild(el);
    // Keep max 2 simultaneous toasts
    while (this.toastContainer.children.length > 2) {
      this.toastContainer.firstChild?.remove();
    }
    window.setTimeout(() => {
      el.remove();
    }, 3600);
  }

  public syncSlidersFromSim(): void {
    this.sliderAngle.value = String(this.sim.aimAngleDeg);
    this.sliderThrust.value = String(this.sim.aimThrustPct);
  }

  private startHudLoop(): void {
    const tick = () => {
      if (this.sim.screen === 'playing') {
        this.renderHud(this.sim.getSnapshot());
      }
      this.hudRafId = window.requestAnimationFrame(tick);
    };
    this.hudRafId = window.requestAnimationFrame(tick);
  }

  private renderHud(s: MissionSnapshot): void {
    this.hudDate.textContent = formatMissionDate(s.missionYear);
    this.hudAu.textContent = `${s.distanceAU.toFixed(2)} AU`;
    this.hudSpeed.textContent = `${s.speedKmS.toFixed(1)} km/s`;
    this.hudScore.textContent = `${s.score} PTS`;

    // Sync mute button
    this.btnMute.textContent = this.audio.isMuted() ? 'MUTE' : 'SFX';

    // Mission progression pills
    const legs: Array<[string, boolean, boolean]> = [
      ['pill-jupiter', s.visitedPlanets.includes('jupiter'), s.targetLeg === 'jupiter'],
      ['pill-saturn', s.visitedPlanets.includes('saturn'), s.targetLeg === 'saturn'],
      ['pill-uranus', s.visitedPlanets.includes('uranus'), s.targetLeg === 'uranus'],
      ['pill-neptune', s.visitedPlanets.includes('neptune'), s.targetLeg === 'neptune'],
      ['pill-interstellar', s.screen === 'gameover', s.targetLeg === 'interstellar'],
    ];
    for (const [id, done, current] of legs) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.classList.toggle('done', done);
      el.classList.toggle('current', !done && current);
    }

    // Nav card
    this.navCardTitle.textContent = s.launched ? 'Course Correction (TCM)' : '1977 Launch Window';
    this.btnExecuteBurn.textContent = s.launched ? 'Fire Thrusters' : 'Launch Voyager';
    const targetName =
      s.targetLeg === 'interstellar' ? 'INTERSTELLAR' : PLANET_BY_ID[s.targetLeg].name.toUpperCase();
    this.navLockBadge.textContent = s.trajectoryLocked
      ? `LOCKED: ${targetName}`
      : `AIM FOR ${targetName}`;
    this.navLockBadge.className = `deck-badge ${s.trajectoryLocked ? 'ok' : ''}`;

    // Keep slider labels in sync (including when user drags directly on canvas)
    if (document.activeElement !== this.sliderAngle) {
      this.sliderAngle.value = String(s.aimAngleDeg);
    }
    this.valAngle.textContent = `${s.aimAngleDeg.toFixed(1)}°`;
    this.valThrust.textContent = `${Math.round(s.aimThrustPct)}%`;

    // Speed buttons
    this.speedBtns.forEach((btn) => {
      const v = parseFloat(btn.dataset.speed || '1');
      btn.classList.toggle('active', Math.abs(v - s.timeWarp) < 0.01);
    });

    // RTG Power card
    const pct = Math.min(100, Math.round((s.rtgUsedW / Math.max(1, s.rtgAvailableW)) * 100));
    this.rtgStatusBadge.textContent = s.brownout
      ? `OVERLOAD ${s.rtgUsedW}/${s.rtgAvailableW}W`
      : `${s.rtgUsedW} / ${s.rtgAvailableW} W`;
    this.rtgStatusBadge.className = `deck-badge ${s.brownout ? 'warn' : 'ok'}`;
    this.rtgMeterFill.style.width = `${pct}%`;
    this.rtgMeterFill.classList.toggle('overload', s.brownout);

    this.powerSwitches.forEach((btn) => {
      const sys = btn.dataset.sys as SubsystemId;
      const on = s.subsystems[sys];
      btn.classList.toggle('on', on && !s.brownout);
      btn.classList.toggle('brownout', on && s.brownout);
    });

    // Tape & DSN card
    const tapePct = Math.round(s.tapePercent);
    this.tapeBadge.textContent = `${tapePct}% FULL${s.pendingDiscoveries.length > 0 ? ` (${s.pendingDiscoveries.length})` : ''}`;
    this.tapeBadge.className = `deck-badge ${tapePct >= 25 ? 'ok' : ''}`;
    this.tapeMeterFill.style.width = `${tapePct}%`;
    this.hudLightDelay.textContent = formatLightDelay(s.lightDelayMin);

    if (s.activePulses > 0) {
      this.hudDsnState.textContent = 'IN TRANSIT';
      this.hudDsnState.style.color = '#5ec2c6';
    } else if (s.coldPenalty) {
      this.hudDsnState.textContent = 'COLD! HEATER OFF';
      this.hudDsnState.style.color = '#e07a5f';
    } else if (tapePct >= 15 && !s.subsystems.transmitter) {
      this.hudDsnState.textContent = 'ENABLE RADIO TX';
      this.hudDsnState.style.color = '#f4b942';
    } else {
      this.hudDsnState.textContent = 'DSN READY';
      this.hudDsnState.style.color = '#72d687';
    }
  }

  public dispose(): void {
    window.cancelAnimationFrame(this.hudRafId);
  }
}
