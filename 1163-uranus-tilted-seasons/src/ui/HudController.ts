import { AudioManager } from '@pillowfort/web-kit/audio';
import { CONCEPTS, PROBE_SPECS, TUTORIAL_STEPS } from '../data/education';
import { OrbitalScene } from '../scenes/OrbitalScene';
import { UranusSimulation } from '../sim/UranusPhysics';
import { ActiveTool, ConceptId, GameScreen, ProbeType } from '../types';

export class HudController {
  private sim: UranusSimulation;
  private scene: OrbitalScene;
  private audio: AudioManager;

  public screen: GameScreen = 'title';
  public tutorialStepIndex = -1; // -1 = not showing tutorial, 0..3 = active step

  private toastTimer: number | null = null;
  private guideOpen = false;
  private isCoarsePointer = false;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private objectiveText = document.getElementById('objective-text')!;
  private scoreVal = document.getElementById('score-val')!;
  private probesVal = document.getElementById('probes-val')!;

  private btnTeleToggle = document.getElementById('btn-tele-toggle') as HTMLButtonElement;
  private telemetryCard = document.getElementById('telemetry-card')!;
  private btnView = document.getElementById('btn-view') as HTMLButtonElement;
  private btnRings = document.getElementById('btn-rings') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private teleYear = document.getElementById('tele-year')!;
  private seasonBadge = document.getElementById('season-badge')!;
  private northTemp = document.getElementById('north-temp')!;
  private northBar = document.getElementById('north-bar')!;
  private northState = document.getElementById('north-state')!;
  private eqTemp = document.getElementById('eq-temp')!;
  private eqBar = document.getElementById('eq-bar')!;
  private eqState = document.getElementById('eq-state')!;
  private southTemp = document.getElementById('south-temp')!;
  private southBar = document.getElementById('south-bar')!;
  private southState = document.getElementById('south-state')!;
  private magPct = document.getElementById('mag-pct')!;
  private magBar = document.getElementById('mag-bar')!;

  private btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
  private btnSpeed1 = document.getElementById('btn-speed-1') as HTMLButtonElement;
  private btnSpeed5 = document.getElementById('btn-speed-5') as HTMLButtonElement;
  private btnSpeed20 = document.getElementById('btn-speed-20') as HTMLButtonElement;
  private btnJumpNS = document.getElementById('btn-jump-ns') as HTMLButtonElement;
  private btnJumpEq = document.getElementById('btn-jump-eq') as HTMLButtonElement;
  private btnJumpSS = document.getElementById('btn-jump-ss') as HTMLButtonElement;
  private yearScrubber = document.getElementById('year-scrubber') as HTMLInputElement;

  private toolsHint = document.getElementById('tools-hint')!;
  private toolBtns: Record<ActiveTool, HTMLButtonElement> = {
    tracer: document.getElementById('tool-tracer') as HTMLButtonElement,
    methane: document.getElementById('tool-methane') as HTMLButtonElement,
    solar: document.getElementById('tool-solar') as HTMLButtonElement,
    mantle: document.getElementById('tool-mantle') as HTMLButtonElement
  };

  private toastBanner = document.getElementById('toast-banner')!;
  private modalWrap = document.getElementById('edu-modal-wrap')!;
  private eduKicker = document.getElementById('edu-kicker')!;
  private eduTitle = document.getElementById('edu-title')!;
  private eduBody = document.getElementById('edu-body')!;
  private eduCallout = document.getElementById('edu-callout')!;
  private eduVocab = document.getElementById('edu-vocab')!;
  private eduActions = document.getElementById('edu-actions')!;
  private btnEduClose = document.getElementById('btn-edu-close') as HTMLButtonElement;

  private onSyncWindowState?: () => void;

  constructor(
    sim: UranusSimulation,
    scene: OrbitalScene,
    audio: AudioManager,
    onSyncWindowState?: () => void
  ) {
    this.sim = sim;
    this.scene = scene;
    this.audio = audio;
    this.onSyncWindowState = onSyncWindowState;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    this.bindEvents();
    this.updateStaticToolCopy();
  }

  private updateStaticToolCopy(): void {
    this.toolsHint.textContent = this.isCoarsePointer
      ? 'Tap/drag near Uranus to trace field'
      : 'Click/drag near Uranus to trace field';
  }

  private bindEvents(): void {
    // Title start button & Enter/Space
    this.btnStart.addEventListener('click', () => this.startMission());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.startMission();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startMission();
      }
    });

    // Top bar controls
    this.btnTeleToggle.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('click');
      this.telemetryCard.classList.toggle('mobile-collapsed');
      this.btnTeleToggle.classList.toggle('active', !this.telemetryCard.classList.contains('mobile-collapsed'));
    });

    this.btnView.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('click');
      const next = this.scene.viewMode === 'orbit' ? 'closeup' : 'orbit';
      this.scene.setViewMode(next);
      this.refresh();
    });

    this.btnRings.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('scan');
      this.sim.setRingScanner(!this.sim.ringScanner);
      this.refresh();
    });

    this.btnGuide.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('click');
      this.openFieldGuide();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.toggleMute();
      this.refresh();
    });

    // Time controls
    this.btnPlay.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('click');
      this.sim.paused = !this.sim.paused;
      this.refresh();
    });

    const setSpeed = (mult: number) => {
      this.audio.unlock();
      this.audio.playSfx('click');
      this.sim.speedMultiplier = mult;
      this.sim.paused = false;
      this.refresh();
    };
    this.btnSpeed1.addEventListener('click', () => setSpeed(1));
    this.btnSpeed5.addEventListener('click', () => setSpeed(5));
    this.btnSpeed20.addEventListener('click', () => setSpeed(20));

    this.btnJumpNS.addEventListener('click', () => this.jumpToMilestone(0, 'North Pole Summer (Year 0)'));
    this.btnJumpEq.addEventListener('click', () => this.jumpToMilestone(21, 'Spring Equinox (Year 21)'));
    this.btnJumpSS.addEventListener('click', () => this.jumpToMilestone(42, 'South Pole Summer (Year 42)'));

    this.yearScrubber.addEventListener('input', () => {
      this.audio.unlock();
      this.sim.setOrbitalYear(parseFloat(this.yearScrubber.value));
      this.refresh();
    });

    // Tools & Probes
    (['tracer', 'methane', 'solar', 'mantle'] as ActiveTool[]).forEach((tool) => {
      this.toolBtns[tool].addEventListener('click', () => {
        this.audio.unlock();
        if (tool !== 'tracer' && !this.sim.progress.probesUnlocked[tool as ProbeType]) {
          this.audio.playSfx('click', { rate: 0.75 });
          this.showToast(`Locked — ${PROBE_SPECS[tool as ProbeType].unlockHint}`);
          return;
        }
        this.audio.playSfx('click');
        this.sim.activeTool = tool;
        this.refresh();
      });
    });

    // Modal close
    this.btnEduClose.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
  }

  private jumpToMilestone(year: number, label: string): void {
    this.audio.unlock();
    this.audio.playSfx('time');
    this.sim.setOrbitalYear(year);
    this.showToast(label);
    this.refresh();
  }

  public startMission(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.audio.unlock();
    this.audio.playSfx('discovery');
    this.audio.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 1200 });

    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.scene.setPlaying(true);

    // Start interactive 4-step tutorial on first run
    if (!this.sim.progress.tutorialDone) {
      this.showTutorialStep(0);
    }

    this.refresh();
  }

  public showTutorialStep(index: number): void {
    if (index < 0 || index >= TUTORIAL_STEPS.length) {
      this.sim.progress.tutorialDone = true;
      this.tutorialStepIndex = -1;
      this.closeModal();
      return;
    }

    this.tutorialStepIndex = index;
    this.guideOpen = false;
    const step = TUTORIAL_STEPS[index];

    this.modalWrap.classList.remove('hidden');
    this.modalWrap.classList.add('tutorial-docked');
    this.eduKicker.textContent = step.kicker;
    this.eduTitle.textContent = step.title;
    this.eduBody.textContent = step.body;
    this.eduCallout.textContent = step.callout;
    this.renderVocab(step.vocab);

    this.eduActions.innerHTML = '';
    if (index > 0) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'mini-btn';
      prevBtn.textContent = 'Back';
      prevBtn.addEventListener('click', () => {
        this.audio.playSfx('click');
        this.showTutorialStep(index - 1);
      });
      this.eduActions.appendChild(prevBtn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-primary';
    nextBtn.style.minHeight = '40px';
    nextBtn.style.padding = '8px 18px';
    nextBtn.style.fontSize = '14px';
    nextBtn.textContent = step.actionLabel;
    nextBtn.addEventListener('click', () => {
      this.audio.playSfx('click');
      if (index + 1 < TUTORIAL_STEPS.length) {
        this.showTutorialStep(index + 1);
      } else {
        this.sim.progress.tutorialDone = true;
        this.tutorialStepIndex = -1;
        this.closeModal();
      }
    });
    this.eduActions.appendChild(nextBtn);
    this.onSyncWindowState?.();
  }

  public showConceptPopup(id: ConceptId): void {
    // Don't interrupt active title screen
    if (this.screen !== 'playing') return;

    const card = CONCEPTS[id];
    if (!card) return;

    this.audio.playSfx('discovery');
    this.guideOpen = false;
    this.tutorialStepIndex = -1;

    this.modalWrap.classList.remove('hidden');
    this.modalWrap.classList.remove('tutorial-docked');
    this.eduKicker.textContent = card.kicker;
    this.eduTitle.textContent = card.title;
    this.eduBody.textContent = card.body;
    this.eduCallout.textContent = card.callout;
    this.renderVocab(card.vocab);

    this.eduActions.innerHTML = '';
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn-primary';
    okBtn.style.minHeight = '40px';
    okBtn.style.padding = '8px 20px';
    okBtn.style.fontSize = '14px';
    okBtn.textContent = id === 'mission_complete' ? 'Continue Sandbox' : 'Got It!';
    okBtn.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
    this.eduActions.appendChild(okBtn);
  }

  public openFieldGuide(): void {
    this.guideOpen = true;
    this.tutorialStepIndex = -1;
    this.modalWrap.classList.remove('hidden');
    this.modalWrap.classList.remove('tutorial-docked');

    this.eduKicker.textContent = 'K-12 Planetary Field Guide';
    this.eduTitle.textContent = 'Uranus Science Glossary & Replay';
    this.eduBody.textContent =
      'Review key planetary science concepts in plain language, or replay the introductory mission briefing anytime.';
    this.eduCallout.textContent =
      'Key Facts: 98° sideways axial tilt • 84-Earth-year orbit • 42-year polar seasons • 59° off-center corkscrew magnetosphere • 13 faint vertical dark rings.';

    const allVocab = [
      { term: 'Axial Tilt (98°)', definition: 'Uranus rolls on its side around the Sun, likely from a giant early impact.' },
      { term: '42-Year Polar Seasons', definition: 'Each pole gets 42 continuous years of daylight followed by 42 years of pitch-black winter.' },
      { term: 'Corkscrew Magnetosphere', definition: 'Tilted 59° and off-center, twisting into a spiral as Uranus spins every 17.2 hours.' },
      { term: 'Solar Wind & Bow Shock', definition: 'Charged particles from the Sun deflected around Uranus’s magnetic shield.' },
      { term: 'Faint Dark Rings', definition: '13 narrow vertical rings coated in charcoal-dark dust, found by starlight occultation.' }
    ];
    this.renderVocab(allVocab);

    this.eduActions.innerHTML = '';
    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'mini-btn';
    replayBtn.textContent = 'Replay Tutorial';
    replayBtn.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.showTutorialStep(0);
    });
    this.eduActions.appendChild(replayBtn);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-primary';
    closeBtn.style.minHeight = '40px';
    closeBtn.style.padding = '8px 20px';
    closeBtn.style.fontSize = '14px';
    closeBtn.textContent = 'Back to Lab';
    closeBtn.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
    this.eduActions.appendChild(closeBtn);
  }

  private renderVocab(items: Array<{ term: string; definition: string }>): void {
    this.eduVocab.innerHTML = '';
    for (const v of items) {
      const row = document.createElement('div');
      row.className = 'vocab-item';
      row.innerHTML = `<strong>${v.term}:</strong> ${v.definition}`;
      this.eduVocab.appendChild(row);
    }
  }

  public closeModal(): void {
    this.modalWrap.classList.add('hidden');
    this.modalWrap.classList.remove('tutorial-docked');
    this.guideOpen = false;
    this.tutorialStepIndex = -1;
    this.onSyncWindowState?.();
  }

  public showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.add('show');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
      this.toastTimer = null;
    }, 3200);
  }

  public refresh(): void {
    const tel = this.sim.getTelemetry();
    const prog = this.sim.progress;

    this.objectiveText.textContent = this.sim.getCurrentObjectiveText();
    this.scoreVal.textContent = String(prog.score);
    const launchedCount =
      (prog.probesLaunched.methane ? 1 : 0) +
      (prog.probesLaunched.solar ? 1 : 0) +
      (prog.probesLaunched.mantle ? 1 : 0);
    this.probesVal.textContent = `${launchedCount}/3`;

    // Telemetry card
    this.teleYear.textContent = `Year ${tel.orbitalYear.toFixed(1)} / 84`;
    this.seasonBadge.textContent = tel.seasonName;

    this.northTemp.textContent = `${tel.north.tempC}°C`;
    this.northBar.style.width = `${Math.round(tel.north.illumination * 100)}%`;
    this.northState.textContent = tel.north.stateLabel;

    this.eqTemp.textContent = `${tel.equator.tempC}°C`;
    this.eqBar.style.width = `${Math.round(tel.equator.illumination * 100)}%`;
    this.eqState.textContent = tel.equator.stateLabel;

    this.southTemp.textContent = `${tel.south.tempC}°C`;
    this.southBar.style.width = `${Math.round(tel.south.illumination * 100)}%`;
    this.southState.textContent = tel.south.stateLabel;

    this.magPct.textContent = `${prog.magMappedPct}%`;
    this.magBar.style.width = `${prog.magMappedPct}%`;

    // Scrubber
    if (document.activeElement !== this.yearScrubber) {
      this.yearScrubber.value = tel.orbitalYear.toFixed(1);
    }

    // Buttons state
    this.btnPlay.textContent = this.sim.paused ? 'Play' : 'Pause';
    this.btnPlay.classList.toggle('active', !this.sim.paused);
    this.btnSpeed1.classList.toggle('active', this.sim.speedMultiplier === 1);
    this.btnSpeed5.classList.toggle('active', this.sim.speedMultiplier === 5);
    this.btnSpeed20.classList.toggle('active', this.sim.speedMultiplier === 20);

    this.btnView.textContent = this.scene.viewMode === 'orbit' ? 'Close-Up' : 'Orbit View';
    this.btnView.classList.toggle('active', this.scene.viewMode === 'closeup');

    this.btnRings.classList.toggle('gold-active', this.sim.ringScanner);
    this.btnRings.textContent = this.sim.ringScanner ? 'Rings: ON' : 'Ring Scan';

    this.btnMute.textContent = this.audio.isMuted() ? 'Audio Off' : 'Audio On';
    this.btnMute.classList.toggle('active', !this.audio.isMuted());

    // Tool buttons
    (['tracer', 'methane', 'solar', 'mantle'] as ActiveTool[]).forEach((tool) => {
      const btn = this.toolBtns[tool];
      const sub = btn.querySelector('.tool-sub')!;
      btn.classList.toggle('active', this.sim.activeTool === tool);

      if (tool === 'tracer') {
        btn.classList.remove('locked');
        sub.textContent = `${this.sim.sensors.length} buoys`;
      } else {
        const pt = tool as ProbeType;
        const unlocked = prog.probesUnlocked[pt];
        const launched = prog.probesLaunched[pt];
        btn.classList.toggle('locked', !unlocked);
        sub.textContent = launched ? 'Orbiting' : unlocked ? 'Launch!' : PROBE_SPECS[pt].unlockHint;
      }
    });

    if (this.sim.activeTool === 'tracer') {
      this.updateStaticToolCopy();
    } else {
      const spec = PROBE_SPECS[this.sim.activeTool as ProbeType];
      this.toolsHint.textContent = `Tap/click space to launch ${spec.shortName}`;
    }

    void this.guideOpen;
    this.onSyncWindowState?.();
  }
}
