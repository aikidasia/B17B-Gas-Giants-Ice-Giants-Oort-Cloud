import { DISCOVERY_TOPICS, TUTORIAL_STEPS } from '../data/enceladusData';
import type { DiscoveryTopic, GameScreen, MissionProgress, ProbeState } from '../types';

export interface HudCallbacks {
  onLaunch: () => void;
  onToggleSpec: () => void;
  onTriggerVent: () => void;
  onToggleMute: () => boolean;
  onSkipTutorial: () => void;
  onDismissDiscovery: () => void;
  onOpenGuide: () => void;
  onCloseGuide: () => void;
  onNewMission: () => void;
  onKeepExploring: () => void;
  onUiClick: () => void;
}

export class HudController {
  private readonly callbacks: HudCallbacks;
  private isTouchDevice = false;

  private readonly titleOverlay = document.getElementById('title-overlay')!;
  private readonly titleBest = document.getElementById('title-best')!;
  private readonly uiLayer = document.getElementById('ui-layer')!;
  private readonly btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;

  private readonly barEnergy = document.getElementById('bar-energy')!;
  private readonly valEnergy = document.getElementById('val-energy')!;
  private readonly barThermal = document.getElementById('bar-thermal')!;
  private readonly valThermal = document.getElementById('val-thermal')!;
  private readonly barHull = document.getElementById('bar-hull')!;
  private readonly valHull = document.getElementById('val-hull')!;

  private readonly chipAnomalies = document.getElementById('chip-anomalies')!;
  private readonly valAnomalies = document.getElementById('val-anomalies')!;
  private readonly chipH2 = document.getElementById('chip-h2')!;
  private readonly valH2 = document.getElementById('val-h2')!;
  private readonly chipSalts = document.getElementById('chip-salts')!;
  private readonly valSalts = document.getElementById('val-salts')!;
  private readonly chipEring = document.getElementById('chip-ering')!;
  private readonly valEring = document.getElementById('val-ering')!;

  private readonly tutorialBanner = document.getElementById('tutorial-banner')!;
  private readonly tutStepEl = document.getElementById('tut-step')!;
  private readonly tutDescEl = document.getElementById('tut-desc')!;
  private readonly btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private readonly zoneNameEl = document.getElementById('zone-name')!;
  private readonly zoneHintEl = document.getElementById('zone-hint')!;

  private readonly btnSpec = document.getElementById('btn-spec') as HTMLButtonElement;
  private readonly specSub = document.getElementById('spec-sub')!;
  private readonly btnVent = document.getElementById('btn-vent') as HTMLButtonElement;
  private readonly ventSub = document.getElementById('vent-sub')!;

  private readonly btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private readonly btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private readonly discoveryModal = document.getElementById('discovery-modal')!;
  private readonly discKicker = document.getElementById('disc-kicker')!;
  private readonly discTitle = document.getElementById('disc-title')!;
  private readonly discBody = document.getElementById('disc-body')!;
  private readonly discCallout = document.getElementById('disc-callout')!;
  private readonly btnDiscOk = document.getElementById('btn-disc-ok') as HTMLButtonElement;

  private readonly guideModal = document.getElementById('guide-modal')!;
  private readonly gAnomalies = document.getElementById('g-anomalies')!;
  private readonly gH2 = document.getElementById('g-h2')!;
  private readonly gSalts = document.getElementById('g-salts')!;
  private readonly gEring = document.getElementById('g-ering')!;
  private readonly glossaryList = document.getElementById('glossary-list')!;
  private readonly btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

  private readonly endModal = document.getElementById('end-modal')!;
  private readonly endKicker = document.getElementById('end-kicker')!;
  private readonly endTitle = document.getElementById('end-title')!;
  private readonly endBody = document.getElementById('end-body')!;
  private readonly endCallout = document.getElementById('end-callout')!;
  private readonly btnEndExplore = document.getElementById('btn-end-explore') as HTMLButtonElement;
  private readonly btnEndRetry = document.getElementById('btn-end-retry') as HTMLButtonElement;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    this.bindEvents();
    this.updateControlCopy();
  }

  private bindEvents(): void {
    const markTouch = () => {
      if (!this.isTouchDevice) {
        this.isTouchDevice = true;
        this.updateControlCopy();
      }
    };
    window.addEventListener('touchstart', markTouch, { passive: true, once: true });

    this.btnLaunch.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onLaunch();
    });

    this.btnSpec.addEventListener('click', () => {
      this.callbacks.onToggleSpec();
    });

    this.btnVent.addEventListener('click', () => {
      this.callbacks.onTriggerVent();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onSkipTutorial();
    });

    this.btnDiscOk.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onDismissDiscovery();
    });

    this.btnGuide.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onOpenGuide();
    });

    this.btnGuideClose.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onCloseGuide();
    });

    this.btnEndRetry.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onNewMission();
    });

    this.btnEndExplore.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onKeepExploring();
    });

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        if (!this.discoveryModal.classList.contains('hidden')) {
          this.callbacks.onUiClick();
          this.callbacks.onDismissDiscovery();
        } else if (!this.guideModal.classList.contains('hidden')) {
          this.callbacks.onUiClick();
          this.callbacks.onCloseGuide();
        }
      }
    });
  }

  private updateControlCopy(): void {
    if (this.isTouchDevice) {
      this.zoneHintEl.textContent = 'Drag anywhere on the ice to steer';
      this.specSub.textContent = 'Tap to Boost';
      this.ventSub.textContent = 'Tap to Cool';
    } else {
      this.zoneHintEl.textContent = 'WASD / Arrows or Drag to fly';
      this.specSub.textContent = 'Shift / E';
      this.ventSub.textContent = 'Space';
    }
  }

  setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
  }

  setBestScore(bestScore: number, missionsCompleted: number): void {
    if (bestScore > 0) {
      this.titleBest.textContent = `Best Habitability Score: ${bestScore} • Missions Completed: ${missionsCompleted}`;
      this.titleBest.classList.remove('hidden');
    } else {
      this.titleBest.classList.add('hidden');
    }
  }

  setScreen(screen: GameScreen): void {
    if (screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.uiLayer.classList.add('hidden');
      this.endModal.classList.add('hidden');
      this.discoveryModal.classList.add('hidden');
      this.guideModal.classList.add('hidden');
    } else if (screen === 'playing') {
      this.titleOverlay.classList.add('hidden');
      this.uiLayer.classList.remove('hidden');
      this.endModal.classList.add('hidden');
    }
  }

  updateTelemetry(probe: ProbeState, progress: MissionProgress): void {
    const energy = Math.round(probe.energy);
    const thermal = Math.round(probe.thermal);
    const hull = Math.round(probe.hull);

    this.barEnergy.style.width = `${energy}%`;
    this.valEnergy.textContent = `${energy}%`;

    this.barThermal.style.width = `${thermal}%`;
    this.valThermal.textContent = `${thermal}%`;
    this.barThermal.classList.toggle('hot', thermal >= 68);

    this.barHull.style.width = `${hull}%`;
    this.valHull.textContent = `${hull}%`;
    this.barHull.classList.toggle('low', hull <= 35);

    this.valAnomalies.textContent = `${progress.anomaliesMapped}/${progress.totalAnomalies}`;
    this.chipAnomalies.classList.toggle('done', progress.anomaliesMapped >= progress.totalAnomalies);

    const h2 = Math.round(progress.h2Percent);
    const salts = Math.round(progress.saltsPercent);
    const ering = Math.round(progress.eRingPercent);

    this.valH2.textContent = `${h2}%`;
    this.chipH2.classList.toggle('done', h2 >= 100);

    this.valSalts.textContent = `${salts}%`;
    this.chipSalts.classList.toggle('done', salts >= 100);

    this.valEring.textContent = `${ering}%`;
    this.chipEring.classList.toggle('done', ering >= 100);

    this.zoneNameEl.textContent = progress.activeZone;

    // Spectrometer toggle button state
    const specTitle = this.btnSpec.querySelector('.act-title')!;
    specTitle.textContent = probe.spectrometerHigh ? 'SPEC: HIGH' : 'SPEC: STD';
    this.btnSpec.classList.toggle('spec-active', probe.spectrometerHigh);

    // Vent button state
    const ventTitle = this.btnVent.querySelector('.act-title')!;
    const canVent = probe.thermal >= 30 && probe.ventCooldown <= 0;
    const urgent = probe.thermal >= 70 && probe.ventCooldown <= 0;
    if (probe.overheatTimer > 0) {
      ventTitle.textContent = 'STALLED';
    } else if (probe.ventCooldown > 0) {
      ventTitle.textContent = `COOL ${Math.ceil(probe.ventCooldown)}s`;
    } else if (urgent) {
      ventTitle.textContent = 'VENT NOW!';
    } else {
      ventTitle.textContent = 'VENT HEAT';
    }
    this.btnVent.classList.toggle('vent-ready', canVent && !urgent);
    this.btnVent.classList.toggle('vent-urgent', urgent);
  }

  updateTutorial(stepIndex: number): void {
    if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutStepEl.textContent = `Interactive Tutorial ${stepIndex + 1}/${TUTORIAL_STEPS.length}`;
    this.tutDescEl.textContent = this.isTouchDevice ? step.touchText : step.desktopText;
    this.tutorialBanner.classList.remove('hidden');
  }

  showDiscovery(topic: DiscoveryTopic): void {
    this.discKicker.textContent = topic.kicker;
    this.discTitle.textContent = topic.title;
    this.discBody.textContent = topic.plainDefinition;
    this.discCallout.innerHTML = `<strong>Real-World Science:</strong> ${topic.realWorldConnection}`;
    this.discoveryModal.classList.remove('hidden');
  }

  hideDiscovery(): void {
    this.discoveryModal.classList.add('hidden');
  }

  showGuide(progress: MissionProgress, discoveredIds: string[]): void {
    this.gAnomalies.textContent = `${progress.anomaliesMapped} / ${progress.totalAnomalies}`;
    this.gH2.textContent = `${Math.round(progress.h2Percent)}%`;
    this.gSalts.textContent = `${Math.round(progress.saltsPercent)}%`;
    this.gEring.textContent = `${Math.round(progress.eRingPercent)}%`;

    this.glossaryList.innerHTML = '';
    const allTopics = Object.values(DISCOVERY_TOPICS);
    for (const topic of allTopics) {
      const unlocked = discoveredIds.includes(topic.id);
      const item = document.createElement('div');
      item.className = 'glossary-item';
      const titleEl = document.createElement('strong');
      titleEl.textContent = unlocked ? topic.title : `${topic.title} (Explore to Discover)`;
      const descEl = document.createElement('span');
      descEl.textContent = unlocked
        ? topic.shortGlossary
        : 'Fly over Tiger Stripes and active cryovolcanic plumes to unlock this astrobiology log.';
      item.appendChild(titleEl);
      item.appendChild(descEl);
      this.glossaryList.appendChild(item);
    }

    this.guideModal.classList.remove('hidden');
  }

  hideGuide(): void {
    this.guideModal.classList.add('hidden');
  }

  showEndModal(
    victory: boolean,
    progress: MissionProgress,
    bestScore: number,
  ): void {
    if (victory) {
      this.endKicker.textContent = 'Seafloor Habitability Confirmed';
      this.endTitle.textContent = 'Enceladus Ocean Can Support Life!';
      this.endBody.textContent =
        `Your probe mapped all ${progress.totalAnomalies} Tiger Stripe heat anomalies and verified hydrothermal H₂ gas, organic salts, and supersonic water-ice feeding Saturn’s E-Ring. Final Mission Score: ${progress.score} (Best: ${bestScore}).`;
      this.endCallout.innerHTML =
        '<strong>Astrobiology Verdict:</strong> Liquid salty ocean + tidal seafloor warmth + molecular hydrogen (H₂) + organic salts = a high-priority habitable ocean world in our Solar System!';
      this.btnEndExplore.classList.remove('hidden');
    } else {
      this.endKicker.textContent = 'Hull Integrity Critical';
      this.endTitle.textContent = 'Probe Damaged by Silica Debris';
      this.endBody.textContent =
        `Sharp seafloor silica crystals breached the probe’s thermal shielding. You mapped ${progress.anomaliesMapped}/${progress.totalAnomalies} anomalies and reached ${progress.habitabilityIndex}% habitability assessment (Score: ${progress.score}).`;
      this.endCallout.innerHTML =
        '<strong>Flight Tip:</strong> Watch for bright diamond sparkle glints inside plumes, and trigger System Overload Venting (Space / VENT) to cool down and push nearby crystal shards away!';
      this.btnEndExplore.classList.add('hidden');
    }
    this.endModal.classList.remove('hidden');
  }

  hideEndModal(): void {
    this.endModal.classList.add('hidden');
  }

  isAnyModalOpen(): boolean {
    return (
      !this.discoveryModal.classList.contains('hidden') ||
      !this.guideModal.classList.contains('hidden') ||
      !this.endModal.classList.contains('hidden')
    );
  }
}
