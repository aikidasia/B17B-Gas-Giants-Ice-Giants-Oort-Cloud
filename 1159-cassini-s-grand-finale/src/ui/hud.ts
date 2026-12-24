import { DIVE_CONFIGS, GLOSSARY_LIST, formatRingMassEstimate } from '../data/dives';
import type { EducationalConcept, SaveData, TelemetrySnapshot } from '../types';

export interface HudCallbacks {
  onStartMission: () => void;
  onSelectDive: (diveId: number) => void;
  onLaunchDive: () => void;
  onConceptDismiss: () => void;
  onReplayDive: () => void;
  onNextDive: () => void;
  onToggleMute: () => boolean;
  onUnlockAll: () => void;
  onPauseForModal: (paused: boolean) => void;
  onTouchDishDelta: (dir: -1 | 0 | 1) => void;
}

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing HUD element #${id}`);
  return el as T;
}

export class HudController {
  private callbacks: HudCallbacks;

  private hudTop = byId<HTMLDivElement>('hud-top');
  private hudBottom = byId<HTMLDivElement>('hud-bottom');
  private launchBar = byId<HTMLDivElement>('launch-bar');
  private launchTitle = byId<HTMLDivElement>('launch-title');
  private launchSub = byId<HTMLDivElement>('launch-sub');
  private tutorialBanner = byId<HTMLDivElement>('tutorial-banner');
  private tutorialStepTag = byId<HTMLDivElement>('tutorial-step-tag');
  private tutorialText = byId<HTMLDivElement>('tutorial-text');
  private stormAlert = byId<HTMLDivElement>('storm-alert');

  private hudDiveNum = byId<HTMLSpanElement>('hud-dive-num');
  private hudDiveName = byId<HTMLSpanElement>('hud-dive-name');
  private hudHullVal = byId<HTMLElement>('hud-hull-val');
  private hudHullBar = byId<HTMLDivElement>('hud-hull-bar');
  private hudScienceVal = byId<HTMLElement>('hud-science-val');
  private hudScienceBar = byId<HTMLDivElement>('hud-science-bar');
  private hudDistVal = byId<HTMLElement>('hud-dist-val');
  private hudDistBar = byId<HTMLDivElement>('hud-dist-bar');
  private hudMassEst = byId<HTMLSpanElement>('hud-mass-est');

  private gaugeCard = byId<HTMLDivElement>('telemetry-gauge-card');
  private gaugeNeedle = document.getElementById('gauge-needle') as SVGGElement | null;
  private gaugeStatusPill = byId<HTMLSpanElement>('gauge-status-pill');

  private titleOverlay = byId<HTMLDivElement>('title-overlay');
  private btnStartMission = byId<HTMLButtonElement>('btn-start-mission');
  private titleCompleted = byId<HTMLElement>('title-completed');
  private titleMass = byId<HTMLElement>('title-mass');
  private titleScore = byId<HTMLElement>('title-score');

  private conceptModal = byId<HTMLDivElement>('concept-modal');
  private conceptKicker = byId<HTMLDivElement>('concept-kicker');
  private conceptTitle = byId<HTMLHeadingElement>('concept-title');
  private conceptBody = byId<HTMLParagraphElement>('concept-body');
  private conceptRealworld = byId<HTMLSpanElement>('concept-realworld');

  private completeModal = byId<HTMLDivElement>('complete-modal');
  private completeBadgeImg = byId<HTMLImageElement>('complete-badge-img');
  private completeCheckPill = byId<HTMLDivElement>('complete-check-pill');
  private completeTitle = byId<HTMLHeadingElement>('complete-title');
  private completeDesc = byId<HTMLParagraphElement>('complete-desc');
  private statConfidence = byId<HTMLDivElement>('stat-confidence');
  private statDeflected = byId<HTMLDivElement>('stat-deflected');
  private statHull = byId<HTMLDivElement>('stat-hull');
  private statCumMass = byId<HTMLDivElement>('stat-cum-mass');
  private btnCompleteNext = byId<HTMLButtonElement>('btn-complete-next');

  private failModal = byId<HTMLDivElement>('fail-modal');
  private failReason = byId<HTMLParagraphElement>('fail-reason');
  private failTip = byId<HTMLSpanElement>('fail-tip');

  private mapModal = byId<HTMLDivElement>('map-modal');
  private diveGrid = byId<HTMLDivElement>('dive-grid');
  private glossaryModal = byId<HTMLDivElement>('glossary-modal');
  private glossaryList = byId<HTMLDivElement>('glossary-list');
  private btnMute = byId<HTMLButtonElement>('btn-mute');

  private currentDiveId = 1;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.populateGlossary();
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStartMission.addEventListener('click', () => this.callbacks.onStartMission());
    byId<HTMLButtonElement>('btn-title-map').addEventListener('click', () => this.openMap());
    byId<HTMLButtonElement>('btn-title-guide').addEventListener('click', () => this.openGlossary());

    byId<HTMLButtonElement>('btn-launch-dive').addEventListener('click', () => this.callbacks.onLaunchDive());
    byId<HTMLButtonElement>('btn-concept-ok').addEventListener('click', () => {
      this.conceptModal.classList.add('hidden');
      this.callbacks.onConceptDismiss();
    });

    byId<HTMLButtonElement>('btn-complete-replay').addEventListener('click', () => {
      this.completeModal.classList.add('hidden');
      this.callbacks.onReplayDive();
    });
    this.btnCompleteNext.addEventListener('click', () => {
      this.completeModal.classList.add('hidden');
      this.callbacks.onNextDive();
    });

    byId<HTMLButtonElement>('btn-fail-retry').addEventListener('click', () => {
      this.failModal.classList.add('hidden');
      this.callbacks.onReplayDive();
    });
    byId<HTMLButtonElement>('btn-fail-map').addEventListener('click', () => {
      this.failModal.classList.add('hidden');
      this.openMap();
    });

    byId<HTMLButtonElement>('btn-map-hud').addEventListener('click', () => this.openMap());
    byId<HTMLButtonElement>('btn-map-close').addEventListener('click', () => this.closeMap());
    byId<HTMLButtonElement>('btn-map-unlock-all').addEventListener('click', () => {
      this.callbacks.onUnlockAll();
    });

    byId<HTMLButtonElement>('btn-glossary').addEventListener('click', () => this.openGlossary());
    byId<HTMLButtonElement>('btn-glossary-close').addEventListener('click', () => this.closeGlossary());

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.updateMuteLabel(muted);
    });

    // Touch dish rotate buttons
    const bindHold = (id: string, dir: -1 | 1) => {
      const btn = byId<HTMLButtonElement>(id);
      const start = (ev: Event) => {
        ev.preventDefault();
        btn.classList.add('active');
        this.callbacks.onTouchDishDelta(dir);
      };
      const end = (ev: Event) => {
        ev.preventDefault();
        btn.classList.remove('active');
        this.callbacks.onTouchDishDelta(0);
      };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', end);
      btn.addEventListener('pointercancel', end);
      btn.addEventListener('pointerleave', end);
    };
    bindHold('btn-dish-up', -1);
    bindHold('btn-dish-down', 1);
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const c of GLOSSARY_LIST) {
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.innerHTML = `<h4>${c.term}</h4><p>${c.shortDef}</p>`;
      this.glossaryList.appendChild(item);
    }
  }

  public updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Audio: Off' : 'Audio: On';
  }

  public syncSaveData(save: SaveData, currentDiveId: number): void {
    this.currentDiveId = currentDiveId;
    this.titleCompleted.textContent = `${save.completedDives.length} / 22`;
    this.titleMass.textContent = `${Math.round((save.completedDives.length / 22) * 100)}%`;
    this.titleScore.textContent = String(save.bestScore);
    this.btnStartMission.textContent =
      save.completedDives.length > 0 && save.unlockedDive > 1
        ? `Continue Dive ${String(save.unlockedDive).padStart(2, '0')}`
        : 'Start Mission';
    this.renderDiveGrid(save);
  }

  private renderDiveGrid(save: SaveData): void {
    this.diveGrid.innerHTML = '';
    for (const dive of DIVE_CONFIGS) {
      const btn = document.createElement('button');
      btn.className = 'dive-cell';
      const unlocked = save.classroomUnlocked || dive.id <= save.unlockedDive;
      const done = save.completedDives.includes(dive.id);
      if (done) btn.classList.add('completed');
      if (dive.id === this.currentDiveId) btn.classList.add('current');
      if (dive.isFinale) btn.classList.add('finale');
      btn.disabled = !unlocked;
      btn.innerHTML = `<span class="dive-num">${String(dive.id).padStart(2, '0')}</span><span class="dive-tag">${
        dive.isFinale ? 'FINALE' : done ? '✓ DONE' : unlocked ? 'READY' : 'LOCKED'
      }</span>`;
      btn.title = `Dive ${dive.id}: ${dive.title}`;
      btn.addEventListener('click', () => {
        this.closeMap();
        this.callbacks.onSelectDive(dive.id);
      });
      this.diveGrid.appendChild(btn);
    }
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.launchBar.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.stormAlert.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.completeModal.classList.add('hidden');
    this.failModal.classList.add('hidden');
  }

  public showAiming(diveId: number, title: string, isFinale?: boolean): void {
    this.titleOverlay.classList.add('hidden');
    this.completeModal.classList.add('hidden');
    this.failModal.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
    this.launchBar.classList.remove('hidden');
    this.stormAlert.classList.add('hidden');

    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.launchTitle.textContent = isFinale
      ? 'DIVE 22 — THE GRAND FINALE PLUNGE'
      : `DIVE ${String(diveId).padStart(2, '0')} READY — ${title.toUpperCase()}`;
    this.launchSub.textContent = isFinale
      ? 'Guide Cassini cleanly into Saturn’s golden atmosphere while streaming final science data to protect Enceladus!'
      : coarse
        ? 'Drag up/down to set entry height, then tap Launch Dive into the 2,000-km gap.'
        : 'Use W/S or ↑/↓ to aim entry height, then press SPACE or click Launch Dive.';
  }

  public showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.launchBar.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.completeModal.classList.add('hidden');
    this.failModal.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
  }

  public showConceptBriefing(concept: EducationalConcept): void {
    this.conceptKicker.textContent = concept.kicker;
    this.conceptTitle.textContent = concept.title;
    this.conceptBody.textContent = concept.body;
    this.conceptRealworld.textContent = concept.realWorld;
    this.conceptModal.classList.remove('hidden');
  }

  public showDiveComplete(
    diveId: number,
    title: string,
    confidence: number,
    deflected: number,
    hull: number,
    completedCount: number,
    isFinale: boolean
  ): void {
    this.launchBar.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.stormAlert.classList.add('hidden');

    this.completeBadgeImg.src = isFinale
      ? 'assets/sprites/enceladus_moon.png'
      : 'assets/sprites/badge_complete.png';
    this.completeCheckPill.textContent = isFinale
      ? '✓ ENCELADUS PROTECTED • MISSION LEGEND'
      : '✓ TELEMETRY VERIFIED';
    this.completeTitle.textContent = isFinale
      ? 'Grand Finale Complete!'
      : `Dive ${String(diveId).padStart(2, '0')} Complete!`;
    this.completeDesc.textContent = isFinale
      ? 'Cassini streamed atmospheric data until its final second and vaporized cleanly in Saturn’s golden clouds—keeping Enceladus’s icy ocean pristine for future explorers!'
      : `${title} succeeded! Deep Space Network locked onto your gravity telemetry and refined Saturn’s ring mass.`;

    this.statConfidence.textContent = `${Math.round(confidence)}%`;
    this.statDeflected.textContent = `${deflected}`;
    this.statHull.textContent = `${Math.round(hull)}%`;
    this.statCumMass.textContent = formatRingMassEstimate(completedCount);

    this.btnCompleteNext.textContent = isFinale
      ? 'Return to Title'
      : `Next: Dive ${String(diveId + 1).padStart(2, '0')} →`;
    this.completeModal.classList.remove('hidden');
  }

  public showDiveFailed(reason: string, tip: string): void {
    this.launchBar.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.stormAlert.classList.add('hidden');
    this.failReason.textContent = reason;
    this.failTip.textContent = tip;
    this.failModal.classList.remove('hidden');
  }

  public updateTelemetry(snap: TelemetrySnapshot): void {
    this.hudDiveNum.textContent = `DIVE ${String(snap.diveId).padStart(2, '0')} / 22`;
    this.hudDiveName.textContent = snap.diveTitle;

    const hullPct = Math.max(0, Math.min(100, Math.round(snap.hull)));
    this.hudHullVal.textContent = `${hullPct}%`;
    this.hudHullBar.style.width = `${hullPct}%`;

    const sciPct = Math.max(0, Math.min(100, Math.round(snap.scienceConfidence)));
    this.hudScienceVal.textContent = `${sciPct}%`;
    this.hudScienceBar.style.width = `${sciPct}%`;

    const distPct = Math.max(0, Math.min(100, Math.round(snap.progress * 100)));
    this.hudDistVal.textContent = `${distPct}%`;
    this.hudDistBar.style.width = `${distPct}%`;

    this.hudMassEst.textContent = snap.cumulativeMassText;

    // Analog needle rotation
    if (this.gaugeNeedle) {
      this.gaugeNeedle.setAttribute('transform', `rotate(${snap.needleAngleDeg.toFixed(1)} 90 86)`);
    }

    this.gaugeStatusPill.textContent = snap.gaugeStatus;
    this.gaugeStatusPill.className = 'gauge-pill';
    if (snap.gaugeStatus === 'LOCKED') this.gaugeStatusPill.classList.add('locked');
    else if (snap.gaugeStatus === 'STORM JITTER') this.gaugeStatusPill.classList.add('storm');
    else if (snap.gaugeStatus === 'DANGER') this.gaugeStatusPill.classList.add('danger');

    this.gaugeCard.classList.toggle('jitter', snap.inStorm);
    this.stormAlert.classList.toggle('hidden', !snap.inStorm);

    if (snap.tutorialText) {
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialStepTag.textContent = `INTERACTIVE TUTORIAL • STEP ${snap.tutorialStep} / 4`;
      this.tutorialText.textContent = snap.tutorialText;
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }

  private openMap(): void {
    this.mapModal.classList.remove('hidden');
    this.callbacks.onPauseForModal(true);
  }

  private closeMap(): void {
    this.mapModal.classList.add('hidden');
    this.callbacks.onPauseForModal(false);
  }

  private openGlossary(): void {
    this.glossaryModal.classList.remove('hidden');
    this.callbacks.onPauseForModal(true);
  }

  private closeGlossary(): void {
    this.glossaryModal.classList.add('hidden');
    this.callbacks.onPauseForModal(false);
  }

  public isAnyModalOpen(): boolean {
    return (
      !this.conceptModal.classList.contains('hidden') ||
      !this.completeModal.classList.contains('hidden') ||
      !this.failModal.classList.contains('hidden') ||
      !this.mapModal.classList.contains('hidden') ||
      !this.glossaryModal.classList.contains('hidden')
    );
  }
}
