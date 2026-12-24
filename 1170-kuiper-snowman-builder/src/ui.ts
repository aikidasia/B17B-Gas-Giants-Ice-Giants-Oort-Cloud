import { CONCEPTS, MISSIONS, SAFE_IMPACT_SPEED_MS, SPECTROMETER_UPGRADES } from './data';
import type {
  ConceptDialogue,
  MissionConfig,
  OutcomeKind,
  SaveData,
  SimPhase,
  SpectrometerUpgrade,
  TrajectoryPrediction,
} from './types';

export interface UICallbacks {
  onStart: () => void;
  onVelocityChange: (v: number) => void;
  onAngleChange: (deg: number) => void;
  onLaunch: () => void;
  onRetry: () => void;
  onNextMission: () => void;
  onSelectMission: (id: number) => void;
  onBuyUpgrade: (id: SpectrometerUpgrade['id']) => void;
  onToggleMute: () => void;
  onDialogueDismissed: () => void;
}

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing UI element #${id}`);
  return node as T;
}

export class GameUI {
  private titleOverlay = el<HTMLDivElement>('title-overlay');
  private btnStart = el<HTMLButtonElement>('btn-start');
  private titleControlsHint = el<HTMLDivElement>('title-controls-hint');

  private uiRoot = el<HTMLDivElement>('ui-root');
  private hudStageTag = el<HTMLSpanElement>('hud-stage-tag');
  private hudMissionNum = el<HTMLSpanElement>('hud-mission-num');
  private hudMissionTitle = el<HTMLDivElement>('hud-mission-title');
  private hudMissionObj = el<HTMLDivElement>('hud-mission-obj');
  private hudScience = el<HTMLSpanElement>('hud-science');

  private btnSpectrometer = el<HTMLButtonElement>('btn-spectrometer');
  private btnStages = el<HTMLButtonElement>('btn-stages');
  private btnMute = el<HTMLButtonElement>('btn-mute');

  private telemetryBanner = el<HTMLDivElement>('telemetry-banner');
  private telemetryDot = el<HTMLSpanElement>('telemetry-dot');
  private telemetryText = el<HTMLSpanElement>('telemetry-text');

  private velocityGroup = el<HTMLDivElement>('velocity-group');
  private sliderVelocity = el<HTMLInputElement>('slider-velocity');
  private valVelocity = el<HTMLSpanElement>('val-velocity');

  private sliderAngle = el<HTMLInputElement>('slider-angle');
  private valAngle = el<HTMLSpanElement>('val-angle');

  private btnLaunch = el<HTMLButtonElement>('btn-launch');
  private btnRetry = el<HTMLButtonElement>('btn-retry');

  private tutorialBanner = el<HTMLDivElement>('tutorial-banner');
  private tutorialStepTag = el<HTMLSpanElement>('tutorial-step-tag');
  private tutorialStepText = el<HTMLSpanElement>('tutorial-step-text');

  private dialogueModal = el<HTMLDivElement>('dialogue-modal');
  private dialogueKicker = el<HTMLDivElement>('dialogue-kicker');
  private dialogueTitle = el<HTMLHeadingElement>('dialogue-title');
  private dialogueBody = el<HTMLParagraphElement>('dialogue-body');
  private dialogueGlossary = el<HTMLDivElement>('dialogue-glossary');
  private btnDialogueOk = el<HTMLButtonElement>('btn-dialogue-ok');

  private outcomeModal = el<HTMLDivElement>('outcome-modal');
  private outcomeKicker = el<HTMLDivElement>('outcome-kicker');
  private outcomeTitle = el<HTMLHeadingElement>('outcome-title');
  private outcomeBody = el<HTMLParagraphElement>('outcome-body');
  private outcomeSpeed = el<HTMLSpanElement>('outcome-speed');
  private outcomeScience = el<HTMLSpanElement>('outcome-science');
  private outcomeFact = el<HTMLDivElement>('outcome-fact');
  private btnOutcomeRetry = el<HTMLButtonElement>('btn-outcome-retry');
  private btnOutcomeNext = el<HTMLButtonElement>('btn-outcome-next');

  private spectrometerModal = el<HTMLDivElement>('spectrometer-modal');
  private upgradeList = el<HTMLDivElement>('upgrade-list');
  private btnSpectrometerClose = el<HTMLButtonElement>('btn-spectrometer-close');

  private missionsModal = el<HTMLDivElement>('missions-modal');
  private missionGrid = el<HTMLDivElement>('mission-grid');
  private btnMissionsClose = el<HTMLButtonElement>('btn-missions-close');

  private callbacks: UICallbacks;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;

    // Coarse-pointer copy for mobile
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarse) {
      this.titleControlsHint.textContent = 'Drag to aim or slide controls • Tap Launch to merge';
    }

    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.sliderVelocity.addEventListener('input', () => {
      const v = parseFloat(this.sliderVelocity.value);
      this.callbacks.onVelocityChange(v);
    });
    this.sliderAngle.addEventListener('input', () => {
      const a = parseFloat(this.sliderAngle.value);
      this.callbacks.onAngleChange(a);
    });
    this.btnLaunch.addEventListener('click', () => this.callbacks.onLaunch());
    this.btnRetry.addEventListener('click', () => this.callbacks.onRetry());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());

    this.btnDialogueOk.addEventListener('click', () => {
      this.hideDialogue();
      this.callbacks.onDialogueDismissed();
    });

    this.btnOutcomeRetry.addEventListener('click', () => {
      this.hideOutcome();
      this.callbacks.onRetry();
    });

    this.btnOutcomeNext.addEventListener('click', () => {
      this.hideOutcome();
      this.callbacks.onNextMission();
    });

    this.btnSpectrometer.addEventListener('click', () => {
      this.missionsModal.classList.add('hidden');
      this.spectrometerModal.classList.toggle('hidden');
    });
    this.btnSpectrometerClose.addEventListener('click', () => {
      this.spectrometerModal.classList.add('hidden');
    });

    this.btnStages.addEventListener('click', () => {
      this.spectrometerModal.classList.add('hidden');
      this.missionsModal.classList.toggle('hidden');
    });
    this.btnMissionsClose.addEventListener('click', () => {
      this.missionsModal.classList.add('hidden');
    });
  }

  setReady(ready: boolean): void {
    this.btnStart.disabled = !ready;
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.uiRoot.classList.add('hidden');
    this.telemetryBanner.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.hideAllModals();
  }

  showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.telemetryBanner.classList.remove('hidden');
  }

  hideAllModals(): void {
    this.dialogueModal.classList.add('hidden');
    this.outcomeModal.classList.add('hidden');
    this.spectrometerModal.classList.add('hidden');
    this.missionsModal.classList.add('hidden');
  }

  isAnyModalOpen(): boolean {
    return (
      !this.dialogueModal.classList.contains('hidden') ||
      !this.outcomeModal.classList.contains('hidden') ||
      !this.spectrometerModal.classList.contains('hidden') ||
      !this.missionsModal.classList.contains('hidden')
    );
  }

  setMissionHeader(mission: MissionConfig, save: SaveData): void {
    this.hudStageTag.textContent = mission.stageLabel;
    this.hudMissionNum.textContent = `${mission.id} / ${MISSIONS.length}`;
    this.hudMissionTitle.textContent = mission.title;
    this.hudMissionObj.textContent = mission.objective;
    this.updateSaveDisplays(save, mission.id);
  }

  updateSaveDisplays(save: SaveData, currentMissionId: number): void {
    this.hudScience.textContent = `${save.scienceData} SD`;
    this.btnMute.textContent = save.muted ? 'Audio: Off' : 'Audio: On';

    // Highlight Spectrometer button if an upgrade is affordable
    const canAffordAny = SPECTROMETER_UPGRADES.some(
      (u) => !save.upgrades[u.id] && save.scienceData >= u.cost
    );
    this.btnSpectrometer.classList.toggle('active', canAffordAny);

    // Rebuild spectrometer upgrade cards
    this.upgradeList.innerHTML = '';
    for (const up of SPECTROMETER_UPGRADES) {
      const owned = save.upgrades[up.id];
      const affordable = save.scienceData >= up.cost;
      const row = document.createElement('div');
      row.className = `upgrade-item${owned ? ' owned' : ''}`;

      const info = document.createElement('div');
      info.className = 'upgrade-info';
      const title = document.createElement('div');
      title.className = 'upgrade-name';
      title.textContent = up.name;
      const desc = document.createElement('div');
      desc.className = 'upgrade-desc';
      desc.textContent = up.description;
      info.appendChild(title);
      info.appendChild(desc);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = owned ? 'btn-secondary active' : 'btn-secondary';
      if (owned) {
        btn.textContent = 'Active';
        btn.disabled = true;
      } else {
        btn.textContent = `${up.cost} SD`;
        btn.disabled = !affordable;
        btn.addEventListener('click', () => this.callbacks.onBuyUpgrade(up.id));
      }

      row.appendChild(info);
      row.appendChild(btn);
      this.upgradeList.appendChild(row);
    }

    // Rebuild mission select cards
    this.missionGrid.innerHTML = '';
    for (const m of MISSIONS) {
      const unlocked = m.id <= save.unlockedMission;
      const cleared = save.clearedMissions.includes(m.id);
      const isCurrent = m.id === currentMissionId;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mission-card-btn${isCurrent ? ' current' : ''}${cleared ? ' cleared' : ''}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span style="font-family:var(--font-mono);font-size:10px;color:${cleared ? '#4ADE80' : '#5EEAD4'}">
          ${m.stageLabel} ${cleared ? '• MERGED' : unlocked ? '' : '• LOCKED'}
        </span>
        <strong style="font-size:14px;color:#FFF4F4">${m.id}. ${m.title}</strong>
      `;
      if (unlocked) {
        btn.addEventListener('click', () => {
          this.missionsModal.classList.add('hidden');
          this.callbacks.onSelectMission(m.id);
        });
      }
      this.missionGrid.appendChild(btn);
    }
  }

  syncControls(velocityMs: number, angleDeg: number, phase: SimPhase): void {
    this.sliderVelocity.value = velocityMs.toFixed(1);
    this.valVelocity.textContent = `${velocityMs.toFixed(1)} m/s`;
    this.valVelocity.classList.toggle('danger', velocityMs >= SAFE_IMPACT_SPEED_MS);

    this.sliderAngle.value = Math.round(angleDeg).toString();
    const sign = angleDeg > 0 ? '+' : '';
    this.valAngle.textContent = `${sign}${Math.round(angleDeg)}°`;

    const aiming = phase === 'aiming';
    this.sliderVelocity.disabled = !aiming;
    this.sliderAngle.disabled = !aiming;
    this.btnLaunch.disabled = !aiming;
  }

  updateTelemetry(
    phase: SimPhase,
    liveSpeedMs: number,
    inDust: boolean,
    prediction: TrajectoryPrediction,
    hasTrajectoryUpgrade: boolean
  ): void {
    this.telemetryDot.classList.remove('danger', 'warn');

    if (phase === 'aiming') {
      if (prediction.outcome === 'hit') {
        const safe = prediction.impactSpeedMs < SAFE_IMPACT_SPEED_MS;
        if (!safe) this.telemetryDot.classList.add('danger');
        const speedStr = hasTrajectoryUpgrade
          ? `${prediction.impactSpeedMs.toFixed(2)} m/s`
          : `~${prediction.impactSpeedMs.toFixed(1)} m/s`;
        this.telemetryText.textContent = safe
          ? `Impact ${speedStr} • SAFE GENTLE MERGE`
          : `Impact ${speedStr} • TOO FAST (SHATTER)`;
      } else if (prediction.outcome === 'orbit') {
        this.telemetryDot.classList.add('warn');
        this.telemetryText.textContent = 'ORBITAL DANCE • Adjust angle';
      } else {
        this.telemetryDot.classList.add('warn');
        this.telemetryText.textContent = 'WIDE MISS • Aim toward target';
      }
      return;
    }

    if (phase === 'flying') {
      const safe = liveSpeedMs < SAFE_IMPACT_SPEED_MS;
      if (!safe) this.telemetryDot.classList.add('danger');
      const dustTag = inDust ? ' • DUST DRAG' : '';
      this.telemetryText.textContent = `Speed: ${liveSpeedMs.toFixed(2)} m/s${dustTag}`;
      return;
    }

    if (phase === 'merged') {
      this.telemetryText.textContent = 'CONTACT BINARY INTACT • SNOWMAN FORMED!';
    } else if (phase === 'shattered') {
      this.telemetryDot.classList.add('danger');
      this.telemetryText.textContent = 'IMPACT >= 3.0 m/s • LOBES SHATTERED';
    } else {
      this.telemetryDot.classList.add('warn');
      this.telemetryText.textContent = 'ORBITAL DANCE • NO CONTACT MADE';
    }
  }

  updateTutorial(step: number): void {
    this.velocityGroup.classList.remove('tutorial-pulse');
    this.btnLaunch.classList.remove('tutorial-pulse');

    if (step <= 0 || step > 3) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    this.tutorialBanner.classList.remove('hidden');
    if (step === 1) {
      this.tutorialStepTag.textContent = 'PEBBLE-1 TUTORIAL • STEP 1 OF 2';
      this.tutorialStepText.textContent =
        'Drag the Collapse Velocity slider below 2.6 m/s until the target ring glows soft green!';
      this.velocityGroup.classList.add('tutorial-pulse');
    } else if (step === 2) {
      this.tutorialStepTag.textContent = 'PEBBLE-1 TUTORIAL • STEP 2 OF 2';
      this.tutorialStepText.textContent =
        'Soft green ring confirmed! Press LAUNCH (or Space) to gently merge both icy lobes.';
      this.btnLaunch.classList.add('tutorial-pulse');
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }

  showConceptDialogue(conceptId: string): boolean {
    const c: ConceptDialogue | undefined = CONCEPTS[conceptId];
    if (!c) return false;
    this.dialogueKicker.textContent = c.kicker;
    this.dialogueTitle.textContent = c.title;
    this.dialogueBody.textContent = c.body;
    this.dialogueGlossary.innerHTML = `<strong>Plain-English Science — ${c.glossaryTerm}:</strong> ${c.glossaryDef}`;
    this.dialogueModal.classList.remove('hidden');
    return true;
  }

  hideDialogue(): void {
    this.dialogueModal.classList.add('hidden');
  }

  showOutcome(
    kind: OutcomeKind,
    impactSpeedMs: number,
    scienceEarned: number,
    mission: MissionConfig,
    isFinalMission: boolean
  ): void {
    this.outcomeSpeed.textContent = `${impactSpeedMs.toFixed(2)} m/s`;
    this.outcomeScience.textContent = scienceEarned > 0 ? `+${scienceEarned} SD` : '0 SD';

    if (kind === 'merged') {
      this.outcomeKicker.textContent = 'INTACT CONTACT BINARY';
      this.outcomeKicker.style.color = '#4ADE80';
      this.outcomeTitle.textContent = 'Pristine Snowman Built!';
      this.outcomeBody.textContent =
        impactSpeedMs >= 1.4 && impactSpeedMs <= 2.6
          ? 'Textbook walking-speed merger! Both crimson lobes fused gently with zero fracturing.'
          : 'Gentle touch! Both icy lobes stuck together safely under their weak mutual gravity.';
      this.outcomeFact.innerHTML = `<strong>Kuiper Science Log:</strong> ${mission.scienceFact}`;
      this.btnOutcomeNext.classList.remove('hidden');
      this.btnOutcomeNext.textContent = isFinalMission ? 'Replay Survey' : 'Next Mission';
    } else if (kind === 'shattered') {
      this.outcomeKicker.textContent = 'COLLISION TOO FAST (>= 3.0 m/s)';
      this.outcomeKicker.style.color = '#F87171';
      this.outcomeTitle.textContent = 'Icy Lobes Shattered!';
      this.outcomeBody.textContent =
        'At 3.0 m/s or faster, the crash energy overcomes the tiny gravity holding these fluffy icy pebbles together, breaking them into debris fragments.';
      this.outcomeFact.innerHTML =
        '<strong>Pebble-1 Tip:</strong> Lower your Collapse Velocity so the contact ring around the large lobe glows soft green before launching.';
      this.btnOutcomeNext.classList.add('hidden');
    } else {
      this.outcomeKicker.textContent = kind === 'orbiting' ? 'ORBITAL DANCE' : 'WIDE MISS';
      this.outcomeKicker.style.color = '#FBBF24';
      this.outcomeTitle.textContent =
        kind === 'orbiting' ? 'Caught in a Slow Orbital Dance!' : 'Drifted Past the Target';
      this.outcomeBody.textContent =
        kind === 'orbiting'
          ? 'Gravity bent the smaller lobe into a graceful curve around the larger one, but sideways speed kept them from touching.'
          : 'The smaller lobe drifted out of the capture zone without making contact.';
      this.outcomeFact.innerHTML =
        '<strong>Pebble-1 Tip:</strong> Adjust the Approach Angle (or drag on screen) to aim closer to the target, accounting for gravity and solar wind.';
      this.btnOutcomeNext.classList.add('hidden');
    }

    this.outcomeModal.classList.remove('hidden');
  }

  hideOutcome(): void {
    this.outcomeModal.classList.add('hidden');
  }
}
