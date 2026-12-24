import { CONCEPTS, CONCEPT_ORDER, TUTORIAL_STEPS } from '../education';
import {
  ChannelId,
  CircuitConfig,
  ConceptId,
  GameMode,
  GameScreen,
  RunStats,
  SafeModeState,
  TelemetrySnapshot,
} from '../types';

export interface HudCallbacks {
  onStartMode: (mode: GameMode) => void;
  onToggleConfig: (key: keyof CircuitConfig) => void;
  onInjectFlip: (channel: ChannelId) => void;
  onInjectDualStorm: () => void;
  onForceSafeMode: () => void;
  onEarthLockClick: () => void;
  onToggleMute: () => boolean;
  onSkipTutorial: () => void;
  onTutorialAction: () => void;
  onConceptClosed: () => void;
  onOpenConcepts: () => void;
  onReturnTitle: () => void;
  onPlayClick: () => void;
}

export class HudController {
  private cb: HudCallbacks;
  private topHud = document.getElementById('top-hud')!;
  private bottomDock = document.getElementById('bottom-dock')!;
  private sandboxRow = document.getElementById('sandbox-row')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private conceptOverlay = document.getElementById('concept-overlay')!;
  private endOverlay = document.getElementById('end-overlay')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private safemodeBanner = document.getElementById('safemode-banner')!;

  private modePill = document.getElementById('hud-mode-pill')!;
  private scienceWrap = document.getElementById('science-meter-wrap')!;
  private scienceVal = document.getElementById('hud-science-val')!;
  private scienceBar = document.getElementById('hud-science-bar')!;
  private integrityWrap = document.getElementById('integrity-meter-wrap')!;
  private integrityVal = document.getElementById('hud-integrity-val')!;
  private integrityBar = document.getElementById('hud-integrity-bar')!;
  private scoreVal = document.getElementById('hud-score-val')!;
  private btnSwitchMode = document.getElementById('btn-switch-mode')!;
  private btnMute = document.getElementById('btn-mute')!;

  private telemA = document.getElementById('telem-a')!;
  private telemB = document.getElementById('telem-b')!;
  private telemC = document.getElementById('telem-c')!;
  private telemVote = document.getElementById('telem-vote')!;

  private togVoter = document.getElementById('tog-voter')!;
  private togScrub = document.getElementById('tog-scrub')!;
  private togWatchdog = document.getElementById('tog-watchdog')!;
  private togSafeScript = document.getElementById('tog-safe-script')!;

  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutBody = document.getElementById('tut-body')!;
  private btnTutAction = document.getElementById('btn-tut-action')!;

  private smTitle = document.getElementById('sm-title')!;
  private smDesc = document.getElementById('sm-desc')!;
  private smProgressBar = document.getElementById('sm-progress-bar')!;
  private btnEarthLock = document.getElementById('btn-earth-lock')!;

  private glossaryTabs = document.getElementById('glossary-tabs')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptHow = document.getElementById('concept-how')!;
  private conceptReal = document.getElementById('concept-real')!;

  private titleHighScore = document.getElementById('title-high-score')!;
  private titleControlHint = document.getElementById('title-control-hint')!;

  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endDesc = document.getElementById('end-desc')!;
  private endScience = document.getElementById('end-science')!;
  private endOutvoted = document.getElementById('end-outvoted')!;
  private endReboots = document.getElementById('end-reboots')!;
  private endScore = document.getElementById('end-score')!;

  private currentMode: GameMode = 'tutorial';

  constructor(callbacks: HudCallbacks) {
    this.cb = callbacks;
    this.bindEvents();
    this.updatePointerHint();
  }

  private updatePointerHint(): void {
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    this.titleControlHint.textContent = coarse
      ? 'Tap hardware modules to scrub bits & configure circuits'
      : 'Click or tap hardware modules to repair & configure circuits';
  }

  private bindEvents(): void {
    document.getElementById('btn-start-tutorial')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onStartMode('tutorial');
    });
    document.getElementById('btn-start-mission')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onStartMode('mission');
    });
    document.getElementById('btn-start-sandbox')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onStartMode('sandbox');
    });

    this.btnSwitchMode.addEventListener('click', () => {
      this.cb.onPlayClick();
      const next: GameMode = this.currentMode === 'sandbox' ? 'mission' : 'sandbox';
      this.cb.onStartMode(next);
    });

    document.getElementById('btn-concepts')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onOpenConcepts();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMutedState(muted);
    });

    this.togVoter.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onToggleConfig('voterEnabled');
    });
    this.togScrub.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onToggleConfig('autoScrubEnabled');
    });
    this.togWatchdog.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onToggleConfig('watchdogEnabled');
    });
    this.togSafeScript.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onToggleConfig('autoEarthLockEnabled');
    });

    document.getElementById('btn-flip-a')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onInjectFlip('A');
    });
    document.getElementById('btn-flip-b')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onInjectFlip('B');
    });
    document.getElementById('btn-flip-c')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onInjectFlip('C');
    });
    document.getElementById('btn-flip-dual')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onInjectDualStorm();
    });
    document.getElementById('btn-force-safe')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onForceSafeMode();
    });

    this.btnEarthLock.addEventListener('click', () => {
      this.cb.onEarthLockClick();
    });

    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onSkipTutorial();
    });

    this.btnTutAction.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onTutorialAction();
    });

    document.getElementById('btn-concept-close')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.hideConceptModal();
      this.cb.onConceptClosed();
    });

    document.getElementById('btn-end-retry')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onStartMode('mission');
    });
    document.getElementById('btn-end-sandbox')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onStartMode('sandbox');
    });
    document.getElementById('btn-end-title')!.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onReturnTitle();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (!this.titleOverlay.classList.contains('hidden')) {
          e.preventDefault();
          this.cb.onPlayClick();
          this.cb.onStartMode('tutorial');
        } else if (!this.conceptOverlay.classList.contains('hidden')) {
          e.preventDefault();
          this.cb.onPlayClick();
          this.hideConceptModal();
          this.cb.onConceptClosed();
        }
      }
    });
  }

  setMutedState(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  setHighScore(highScore: number): void {
    this.titleHighScore.textContent = String(highScore);
  }

  setScreen(screen: GameScreen, mode: GameMode): void {
    this.currentMode = mode;
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.endOverlay.classList.toggle('hidden', screen !== 'gameover');

    const inGame = screen === 'playing';
    this.topHud.classList.toggle('hidden', !inGame);
    this.bottomDock.classList.toggle('hidden', !inGame);

    if (inGame) {
      this.sandboxRow.classList.toggle('hidden', mode !== 'sandbox');
      this.scienceWrap.classList.toggle('hidden', mode === 'sandbox');
      this.integrityWrap.classList.toggle('hidden', mode === 'sandbox');
      this.btnSwitchMode.textContent = mode === 'sandbox' ? 'Flyby Mission' : 'Sandbox Lab';
      this.updateModePill(mode, false, 1);
    } else {
      this.tutorialBanner.classList.add('hidden');
      this.safemodeBanner.classList.add('hidden');
    }
  }

  updateModePill(mode: GameMode, safeMode: boolean, phase: number): void {
    this.modePill.classList.remove('sandbox', 'safemode');
    if (safeMode) {
      this.modePill.classList.add('safemode');
      this.modePill.textContent = 'SAFE MODE • REBOOTING';
      return;
    }
    if (mode === 'sandbox') {
      this.modePill.classList.add('sandbox');
      this.modePill.textContent = 'SANDBOX LAB';
    } else if (mode === 'tutorial') {
      this.modePill.textContent = 'INTERACTIVE TUTORIAL';
    } else {
      const names = ['PHASE 1: APPROACH', 'PHASE 2: SOLAR SQUALL', 'PHASE 3: PLUTO PEAK'];
      this.modePill.textContent = names[Math.min(2, Math.max(0, phase - 1))];
    }
  }

  updateStats(stats: RunStats): void {
    const sci = Math.round(Math.max(0, Math.min(100, stats.science)));
    const integ = Math.round(Math.max(0, Math.min(100, stats.integrity)));
    this.scienceVal.textContent = `${sci}%`;
    this.scienceBar.style.width = `${sci}%`;

    this.integrityVal.textContent = `${integ}%`;
    this.integrityBar.style.width = `${integ}%`;
    this.integrityBar.classList.toggle('warn', integ <= 60 && integ > 30);
    this.integrityBar.classList.toggle('crit', integ <= 30);

    this.scoreVal.textContent = String(Math.floor(stats.score));
  }

  updateConfig(config: CircuitConfig, highlightKey?: keyof CircuitConfig): void {
    this.setToggleVisual(this.togVoter, config.voterEnabled, highlightKey === 'voterEnabled');
    this.setToggleVisual(this.togScrub, config.autoScrubEnabled, highlightKey === 'autoScrubEnabled');
    this.setToggleVisual(this.togWatchdog, config.watchdogEnabled, highlightKey === 'watchdogEnabled');
    this.setToggleVisual(
      this.togSafeScript,
      config.autoEarthLockEnabled,
      highlightKey === 'autoEarthLockEnabled',
    );
  }

  private setToggleVisual(el: HTMLElement, on: boolean, highlight: boolean): void {
    el.classList.toggle('on', on);
    el.classList.toggle('highlight-pulse', highlight);
  }

  updateTelemetry(t: TelemetrySnapshot): void {
    this.telemA.textContent = `A: ${t.bitsA}`;
    this.telemA.classList.toggle('err', t.corruptedA);

    this.telemB.textContent = `B: ${t.bitsB}`;
    this.telemB.classList.toggle('err', t.corruptedB);

    this.telemC.textContent = `C: ${t.bitsC}`;
    this.telemC.classList.toggle('err', t.corruptedC);

    this.telemVote.textContent = `VOTE: ${t.voteOutput} (${t.voteDetail})`;
    this.telemVote.classList.remove('warn', 'crit');
    if (t.voteStatus === 'masked') {
      this.telemVote.classList.add('warn');
    } else if (t.voteStatus === 'critical' || t.voteStatus === 'bypassed') {
      this.telemVote.classList.add('crit');
    }
  }

  updateTutorial(active: boolean, stepIndex: number, completedBanner?: boolean): void {
    if (!active) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    this.tutorialBanner.classList.remove('hidden');
    if (completedBanner) {
      this.tutStepTag.textContent = 'TUTORIAL COMPLETE!';
      this.tutBody.textContent =
        'Awesome work, Flight Architect! You mastered Bit Flips, TMR Voting, Watchdog Timers, and Safe-Mode Reboots. Ready for the Pluto Flyby?';
      this.btnTutAction.textContent = 'Launch Flyby Mission';
      this.btnTutAction.classList.remove('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[Math.min(TUTORIAL_STEPS.length - 1, Math.max(0, stepIndex))];
    this.tutStepTag.textContent = step.tag;
    this.tutBody.textContent = step.body;
    if (step.actionButtonLabel) {
      this.btnTutAction.textContent = step.actionButtonLabel;
      this.btnTutAction.classList.remove('hidden');
    } else {
      this.btnTutAction.classList.add('hidden');
    }
  }

  updateSafeMode(state: SafeModeState, autoEarthLock: boolean): void {
    this.safemodeBanner.classList.toggle('hidden', !state.active);
    if (!state.active) return;

    const pct = Math.round(state.rebootProgress * 100);
    this.smProgressBar.style.width = `${pct}%`;

    if (!state.antennaLocked) {
      this.smTitle.textContent = `SAFE MODE: ${state.reason}`;
      this.smDesc.textContent = autoEarthLock
        ? 'Autonomous Attitude Script slewing High-Gain Antenna toward Earth...'
        : 'Click/tap the High-Gain Antenna or press the button to point at Earth and complete the Clean Reboot!';
      this.btnEarthLock.classList.toggle('hidden', autoEarthLock);
      this.btnEarthLock.textContent = 'Point Antenna at Earth';
    } else {
      this.smTitle.textContent = `EARTH LOCKED — CLEAN REBOOT (${pct}%)`;
      this.smDesc.textContent = 'Scrubbing Channels A, B, and C memory back to nominal state...';
      this.btnEarthLock.classList.add('hidden');
    }
  }

  showConceptModal(conceptId: ConceptId, showGlossaryTabs: boolean): void {
    const entry = CONCEPTS[conceptId];
    this.conceptTag.textContent = entry.tag;
    this.conceptTitle.textContent = entry.title;
    this.conceptBody.textContent = entry.body;
    this.conceptHow.textContent = entry.howItWorks;
    this.conceptReal.textContent = entry.realWorld;

    if (showGlossaryTabs) {
      this.glossaryTabs.classList.remove('hidden');
      this.glossaryTabs.innerHTML = '';
      for (const id of CONCEPT_ORDER) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `glossary-tab${id === conceptId ? ' active' : ''}`;
        btn.textContent = CONCEPTS[id].shortLabel;
        btn.addEventListener('click', () => {
          this.cb.onPlayClick();
          this.showConceptModal(id, true);
        });
        this.glossaryTabs.appendChild(btn);
      }
    } else {
      this.glossaryTabs.classList.add('hidden');
    }

    this.conceptOverlay.classList.remove('hidden');
  }

  hideConceptModal(): void {
    this.conceptOverlay.classList.add('hidden');
  }

  isConceptModalOpen(): boolean {
    return !this.conceptOverlay.classList.contains('hidden');
  }

  showEndScreen(stats: RunStats): void {
    this.endOverlay.classList.remove('hidden');
    if (stats.victory) {
      this.endKicker.textContent = 'HORIZON-9 • PLUTO FLYBY SUCCESS';
      this.endTitle.textContent = 'PEAK SCIENCE TRANSMITTED!';
      this.endDesc.textContent =
        'Your triple-redundant flight software survived deep-space radiation billions of miles from Earth and beamed back 100% of Pluto flyby science!';
    } else {
      this.endKicker.textContent = 'HORIZON-9 • SIGNAL LOST';
      this.endTitle.textContent = 'SPACECRAFT OFFLINE';
      this.endDesc.textContent =
        'Too many uncorrected errors slipped past the avionics circuit. Keep the Majority Voter and Watchdog Timer armed and scrub dual-bit storms quickly!';
    }
    this.endScience.textContent = `${Math.round(stats.science)}%`;
    this.endOutvoted.textContent = String(stats.bitFlipsOutvoted);
    this.endReboots.textContent = String(stats.cleanReboots);
    this.endScore.textContent = String(Math.floor(stats.score));
  }
}
