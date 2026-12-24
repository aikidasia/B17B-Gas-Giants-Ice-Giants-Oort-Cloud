import { BAND_LABELS, MILESTONES } from '../data/milestones';
import {
  CarrierBand,
  ConceptPopupData,
  GameStateSnapshot,
  MilestoneData,
} from '../types';

export interface HudCallbacks {
  onStartGame: () => void;
  onTutorialComplete: () => void;
  onDismissConcept: () => void;
  onContinueFromDossier: () => void;
  onRetryMilestone: () => void;
  onRestartVoyage: () => void;
  onActionButton: () => void;
  onToggleMute: () => boolean;
  onSelectBand: (band: CarrierBand) => void;
  onPauseForArchive: (paused: boolean) => void;
}

const TUTORIAL_STEPS = [
  {
    step: 'STEP 1 OF 3 • YOUR MISSION',
    title: 'Ride a Beam of Light Across the Solar System',
    body: 'You are a relativistic photon departing the Sun at 299,792 km/s. Even at the fastest speed in the universe, light takes minutes—and then hours—to reach every planet and Voyager 1!',
    visual: '☀️ 0 min  →  🌍 8.3 min  →  🪐 1.3 hr  →  🛰️ 22+ hr',
    cta: 'Next: Controls',
  },
  {
    step: 'STEP 2 OF 3 • STEER & PULSE',
    title: 'Switch Frequency Bands & Boost Forward',
    body: 'Move between 3 radio frequency lanes (L-Band, X-Band, Ka-Band) to collect golden Data Packets for Photon Fuel and dodge red Solar Plasma Storms that cause a Speed Reset.',
    visualDesktop: 'Keys: W / S or ↑ / ↓ to Switch Bands  •  SPACE to Pulse Boost',
    visualTouch: 'Touch: Tap Any Frequency Lane to Steer  •  Tap PULSE to Boost',
    cta: 'Next: Relay Sync',
  },
  {
    step: 'STEP 3 OF 3 • CALIBRATE & UNLOCK',
    title: 'Sync Planetary Relays for Probe Dossiers',
    body: 'At each planet, watch the sweeping cyan phase needle and trigger SYNC inside the green target window. Complete the sync to trigger a Burst Bloom and unlock real NASA spacecraft facts!',
    visual: '🎯 Hit the Green Sync Window  →  ✨ Burst Bloom  →  📂 Probe Dossier',
    cta: 'Depart the Sun!',
  },
];

export class HudController {
  private callbacks: HudCallbacks;
  private isTouchDevice: boolean;
  private tutorialStep = 0;
  private unlockedIds = new Set<string>(['sun']);
  private archiveOpen = false;
  private lastPhase = '';

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private timelineTrack: HTMLElement;
  private readoutLightTime: HTMLElement;
  private readoutAu: HTMLElement;
  private fuelFill: HTMLElement;
  private fuelValue: HTMLElement;
  private scoreValue: HTMLElement;
  private velocityBadge: HTMLElement;
  private dsnPanel: HTMLElement;
  private snrValue: HTMLElement;
  private bandValue: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private archiveBtn: HTMLButtonElement;

  private transitBar: HTMLElement;
  private pulseBtn: HTMLButtonElement;
  private controlHint: HTMLElement;

  private calibPanel: HTMLElement;
  private calibTitle: HTMLElement;
  private calibPips: HTMLElement;
  private calibBandReq: HTMLElement;
  private calibTarget: HTMLElement;
  private calibNeedle: HTMLElement;
  private calibSyncBtn: HTMLButtonElement;

  private modalBackdrop: HTMLElement;
  private modalCard: HTMLElement;

  private toastEl: HTMLElement;
  private toastTimer: number | null = null;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    this.titleOverlay = this.reqEl('title-overlay');
    this.hudRoot = this.reqEl('hud-root');
    this.timelineTrack = this.reqEl('timeline-track');
    this.readoutLightTime = this.reqEl('readout-light-time');
    this.readoutAu = this.reqEl('readout-au');
    this.fuelFill = this.reqEl('fuel-fill');
    this.fuelValue = this.reqEl('fuel-value');
    this.scoreValue = this.reqEl('score-value');
    this.velocityBadge = this.reqEl('velocity-badge');
    this.dsnPanel = this.reqEl('dsn-panel');
    this.snrValue = this.reqEl('snr-value');
    this.bandValue = this.reqEl('band-value');
    this.muteBtn = this.reqEl('btn-mute') as HTMLButtonElement;
    this.archiveBtn = this.reqEl('btn-archive') as HTMLButtonElement;

    this.transitBar = this.reqEl('transit-bar');
    this.pulseBtn = this.reqEl('btn-pulse') as HTMLButtonElement;
    this.controlHint = this.reqEl('control-hint');

    this.calibPanel = this.reqEl('calib-panel');
    this.calibTitle = this.reqEl('calib-title');
    this.calibPips = this.reqEl('calib-pips');
    this.calibBandReq = this.reqEl('calib-band-req');
    this.calibTarget = this.reqEl('calib-target');
    this.calibNeedle = this.reqEl('calib-needle');
    this.calibSyncBtn = this.reqEl('btn-sync') as HTMLButtonElement;

    this.modalBackdrop = this.reqEl('modal-backdrop');
    this.modalCard = this.reqEl('modal-card');
    this.toastEl = this.reqEl('hud-toast');

    this.buildTimelineNodes();
    this.bindEvents();
    this.updateControlHint();
  }

  private reqEl(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required HUD element #${id}`);
    return el;
  }

  private buildTimelineNodes(): void {
    this.timelineTrack.innerHTML = '';
    MILESTONES.forEach((m) => {
      const node = document.createElement('div');
      node.className = 'tl-node';
      node.dataset.index = String(m.index);
      node.innerHTML = `
        <span class="tl-dot"></span>
        <span class="tl-name">${m.name === 'The Sun' ? 'Sun' : m.name}</span>
        <span class="tl-time">${m.lightTimeLabel}</span>
      `;
      this.timelineTrack.appendChild(node);
    });
  }

  private bindEvents(): void {
    const startBtn = this.reqEl('btn-start') as HTMLButtonElement;
    startBtn.disabled = false;
    startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onStartGame();
    });

    // Also allow tapping anywhere on the title overlay card to start cleanly
    this.titleOverlay.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('button')) return;
      this.callbacks.onStartGame();
    });

    this.pulseBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.callbacks.onActionButton();
    });

    this.calibSyncBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.callbacks.onActionButton();
    });

    this.muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const muted = this.callbacks.onToggleMute();
      this.setMutedVisual(muted);
    });

    this.archiveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openDossierArchive();
    });

    // Quick touch band buttons for portrait/mobile ergonomics inside calibration when band-lock is active
    this.calibBandReq.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetBand = Number(this.calibBandReq.dataset.targetBand);
      if (targetBand === 0 || targetBand === 1 || targetBand === 2) {
        this.callbacks.onSelectBand(targetBand);
      }
    });
  }

  public setMutedVisual(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Audio';
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  public setUnlockedMilestones(ids: string[]): void {
    this.unlockedIds = new Set(['sun', ...ids]);
    this.archiveBtn.textContent = `📂 Dossiers (${this.unlockedIds.size}/${MILESTONES.length})`;
  }

  private updateControlHint(): void {
    if (this.isTouchDevice) {
      this.controlHint.textContent = 'Tap a frequency lane to steer • Tap PULSE to boost';
    } else {
      this.controlHint.textContent = 'W / S or ↑ / ↓ Switch Band • SPACE Pulse Boost';
    }
  }

  public showToast(message: string, variant: 'info' | 'warn' | 'good' = 'info'): void {
    this.toastEl.textContent = message;
    this.toastEl.className = `hud-toast visible toast-${variant}`;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
    }, 2200);
  }

  public update(state: GameStateSnapshot): void {
    const isTitle = state.phase === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudRoot.classList.toggle('hidden', isTitle);

    if (isTitle) return;

    // Light-time & AU readouts
    this.readoutLightTime.textContent = this.formatLightTime(state.currentLightTimeMin);
    this.readoutAu.textContent = `${state.currentAu.toFixed(2)} AU`;

    // Fuel bar
    const fuelPct = Math.max(0, Math.min(100, Math.round(state.fuel)));
    this.fuelFill.style.width = `${fuelPct}%`;
    this.fuelValue.textContent = `${fuelPct}%`;
    this.fuelFill.classList.toggle('fuel-low', fuelPct <= 25);

    // Score
    this.scoreValue.textContent = `${state.score.toLocaleString()} PTS`;

    // Velocity status badge
    if (state.speedFactor < 0.7) {
      this.velocityBadge.textContent = 'SPEED RESET';
      this.velocityBadge.className = 'vel-badge vel-reset';
    } else if (state.player.boosting) {
      this.velocityBadge.textContent = 'PULSE BOOST';
      this.velocityBadge.className = 'vel-badge vel-boost';
    } else {
      this.velocityBadge.textContent = '1.00 c';
      this.velocityBadge.className = 'vel-badge';
    }

    // DSN Real-World Telemetry Panel (unlocks at Jupiter+)
    this.dsnPanel.classList.toggle('hidden', !state.dsnUnlocked);
    if (state.dsnUnlocked) {
      this.snrValue.textContent = `${state.snrDb.toFixed(1)} dB`;
      this.bandValue.textContent = BAND_LABELS[state.player.band] ?? 'X-BAND';
    }

    // Update milestone timeline nodes
    const nodes = this.timelineTrack.querySelectorAll<HTMLElement>('.tl-node');
    nodes.forEach((node) => {
      const idx = Number(node.dataset.index);
      const isDone = idx < state.milestoneIndex || (idx === state.milestoneIndex && state.phase === 'victory');
      const isCurrent = idx === state.milestoneIndex;
      node.classList.toggle('done', isDone);
      node.classList.toggle('active', isCurrent);
      // Keep nearby milestones highlighted for narrow screens
      node.classList.toggle('nearby', Math.abs(idx - state.milestoneIndex) <= 1);
    });

    // Bottom bars: Transit vs Calibrating
    const showTransit = state.phase === 'transit';
    const showCalib = state.phase === 'calibrating';
    this.transitBar.classList.toggle('hidden', !showTransit);
    this.calibPanel.classList.toggle('hidden', !showCalib);

    if (showCalib) {
      const m = MILESTONES[state.calibration.milestoneIndex] ?? MILESTONES[0];
      this.calibTitle.textContent = `${m.name.toUpperCase()} RELAY • ${m.lightTimeLabel}`;
      this.calibPips.textContent = `SYNC ${state.calibration.hitsCompleted} / ${state.calibration.hitsRequired}`;

      // Target window & needle
      const leftPct = state.calibration.targetStart * 100;
      const widthPct = (state.calibration.targetEnd - state.calibration.targetStart) * 100;
      this.calibTarget.style.left = `${leftPct}%`;
      this.calibTarget.style.width = `${widthPct}%`;
      this.calibNeedle.style.left = `${state.calibration.needlePos * 100}%`;

      const inWindow =
        state.calibration.needlePos >= state.calibration.targetStart &&
        state.calibration.needlePos <= state.calibration.targetEnd;
      const bandMatched =
        !state.calibration.requireBandLock ||
        state.player.band === state.calibration.requiredBand;

      this.calibNeedle.classList.toggle('in-window', inWindow && bandMatched);

      if (state.calibration.requireBandLock) {
        this.calibBandReq.classList.remove('hidden');
        this.calibBandReq.dataset.targetBand = String(state.calibration.requiredBand);
        const reqLabel = BAND_LABELS[state.calibration.requiredBand];
        if (bandMatched) {
          this.calibBandReq.textContent = `✓ LOCKED ON ${reqLabel}`;
          this.calibBandReq.className = 'calib-band-req band-ok';
        } else {
          this.calibBandReq.textContent = `⚠ ALIGN TO ${reqLabel} (Tap or W/S)`;
          this.calibBandReq.className = 'calib-band-req band-warn';
        }
      } else {
        this.calibBandReq.classList.add('hidden');
      }
    }

    if (this.lastPhase !== state.phase) {
      this.lastPhase = state.phase;
    }
  }

  private formatLightTime(minutes: number): string {
    if (minutes < 60) {
      return `${minutes.toFixed(1)} min`;
    }
    const hrs = minutes / 60;
    if (hrs >= 22) {
      return `${hrs.toFixed(1)} hr`;
    }
    return `${hrs.toFixed(2)} hr`;
  }

  public showTutorial(stepIndex = 0): void {
    this.tutorialStep = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex));
    const data = TUTORIAL_STEPS[this.tutorialStep];
    const visualLine =
      this.tutorialStep === 1
        ? this.isTouchDevice
          ? data.visualTouch
          : data.visualDesktop
        : data.visual;

    this.modalCard.innerHTML = `
      <div class="modal-badge">${data.step}</div>
      <h2 class="modal-title">${data.title}</h2>
      <p class="modal-body">${data.body}</p>
      <div class="modal-callout">${visualLine ?? ''}</div>
      <div class="modal-actions">
        <button id="btn-tut-skip" class="btn-secondary" type="button">Skip</button>
        <button id="btn-tut-next" class="btn-primary" type="button">${data.cta}</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');

    document.getElementById('btn-tut-skip')?.addEventListener('click', () => {
      this.hideModal();
      this.callbacks.onTutorialComplete();
    });
    document.getElementById('btn-tut-next')?.addEventListener('click', () => {
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.showTutorial(this.tutorialStep + 1);
      } else {
        this.hideModal();
        this.callbacks.onTutorialComplete();
      }
    });
  }

  public showConceptPopup(popup: ConceptPopupData): void {
    this.modalCard.innerHTML = `
      <div class="modal-badge badge-cyan">${popup.badge}</div>
      <h2 class="modal-title">${popup.title}</h2>
      <p class="modal-body">${popup.summary}</p>
      <div class="glossary-box">
        <div class="glossary-term">PLAIN-ENGLISH TERM: ${popup.keyTerm}</div>
        <div class="glossary-def">${popup.keyTermMeaning}</div>
      </div>
      <div class="modal-tip">💡 ${popup.tip}</div>
      <div class="modal-actions">
        <button id="btn-concept-ok" class="btn-primary" type="button">Got It — Continue</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-concept-ok')?.addEventListener('click', () => {
      this.hideModal();
      this.callbacks.onDismissConcept();
    });
  }

  public showDossier(milestone: MilestoneData, pointsEarned: number, isFinal: boolean): void {
    this.modalCard.innerHTML = `
      <div class="dossier-header">
        <img class="dossier-sprite" src="${milestone.spritePath}" alt="${milestone.name}" />
        <div class="dossier-meta">
          <div class="modal-badge badge-gold">PROBE-FACT DOSSIER UNLOCKED</div>
          <h2 class="modal-title">${milestone.name}</h2>
          <div class="dossier-pills">
            <span class="pill">⏱ ${milestone.lightTimeLabel}</span>
            <span class="pill">📏 ${milestone.auDistance}</span>
            <span class="pill">🛰 ${milestone.probeName}</span>
          </div>
        </div>
      </div>
      <div class="dossier-grid">
        <div class="dossier-section">
          <div class="sec-label">MISSION FACT (${milestone.probeAgency})</div>
          <p>${milestone.probeFact}</p>
        </div>
        <div class="dossier-section">
          <div class="sec-label">LIGHT-TIME SCIENCE</div>
          <p>${milestone.scienceHighlight}</p>
        </div>
        <div class="dossier-section">
          <div class="sec-label">REAL-WORLD CONNECTION</div>
          <p>${milestone.realWorldConnection}</p>
        </div>
      </div>
      <div class="glossary-box">
        <div class="glossary-term">KEY TERM: ${milestone.glossary.term}</div>
        <div class="glossary-def">${milestone.glossary.plainDefinition}</div>
      </div>
      <div class="modal-footer-row">
        <span class="points-earned">+${pointsEarned} DATA PTS SYNCED</span>
        <button id="btn-dossier-next" class="btn-primary" type="button">
          ${isFinal ? 'Complete Voyage ✨' : 'Continue Voyage →'}
        </button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-dossier-next')?.addEventListener('click', () => {
      this.hideModal();
      this.callbacks.onContinueFromDossier();
    });
  }

  public showRetryModal(milestone: MilestoneData, lostPoints: number, reason: string): void {
    this.modalCard.innerHTML = `
      <div class="modal-badge badge-warn">MISSION PENALTY • SIGNAL LOST</div>
      <h2 class="modal-title">${milestone.name} Sync Interrupted</h2>
      <p class="modal-body">${reason}</p>
      <div class="modal-callout callout-warn">
        Lost <strong>${lostPoints}</strong> accumulated leg Data Points. Photon Fuel has been recharged for a clean retry!
      </div>
      <div class="modal-actions">
        <button id="btn-retry-sync" class="btn-primary" type="button">Retry ${milestone.name} Sync</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-retry-sync')?.addEventListener('click', () => {
      this.hideModal();
      this.callbacks.onRetryMilestone();
    });
  }

  public showVictoryModal(score: number, highScore: number, unlockedCount: number): void {
    this.modalCard.innerHTML = `
      <div class="modal-badge badge-gold">INTERSTELLAR VOYAGE COMPLETE</div>
      <h2 class="modal-title">Reached Voyager 1 at 22+ Light-Hours!</h2>
      <p class="modal-body">
        Your photon beam traveled over 24.5 billion kilometers across the entire Solar System—syncing every planetary relay from Mercury to interstellar space!
      </p>
      <div class="victory-stats">
        <div class="v-stat"><span>TOTAL DATA</span><strong>${score.toLocaleString()}</strong></div>
        <div class="v-stat"><span>BEST RECORD</span><strong>${highScore.toLocaleString()}</strong></div>
        <div class="v-stat"><span>DOSSIERS</span><strong>${unlockedCount} / ${MILESTONES.length}</strong></div>
      </div>
      <div class="modal-actions">
        <button id="btn-vic-archive" class="btn-secondary" type="button">Browse Dossiers</button>
        <button id="btn-vic-restart" class="btn-primary" type="button">Launch New Voyage</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-vic-archive')?.addEventListener('click', () => {
      this.openDossierArchive();
    });
    document.getElementById('btn-vic-restart')?.addEventListener('click', () => {
      this.hideModal();
      this.callbacks.onRestartVoyage();
    });
  }

  private openDossierArchive(): void {
    if (this.archiveOpen) return;
    this.archiveOpen = true;
    this.callbacks.onPauseForArchive(true);

    const cardsHtml = MILESTONES.map((m) => {
      const unlocked = this.unlockedIds.has(m.id);
      if (!unlocked) {
        return `
          <div class="arch-item locked">
            <div class="arch-title">${m.index + 1}. ${m.name}</div>
            <div class="arch-sub">${m.lightTimeLabel} • ${m.auDistance} • Locked</div>
          </div>
        `;
      }
      return `
        <div class="arch-item unlocked">
          <img src="${m.spritePath}" alt="${m.name}" />
          <div>
            <div class="arch-title">${m.index + 1}. ${m.name} <span>${m.lightTimeLabel} (${m.auDistance})</span></div>
            <div class="arch-sub"><strong>${m.probeName}:</strong> ${m.probeFact}</div>
            <div class="arch-term"><strong>${m.glossary.term}:</strong> ${m.glossary.plainDefinition}</div>
          </div>
        </div>
      `;
    }).join('');

    this.modalCard.innerHTML = `
      <div class="modal-badge badge-cyan">SOLAR SYSTEM PROBE-FACT ARCHIVE</div>
      <h2 class="modal-title">Unlocked Dossiers (${this.unlockedIds.size} / ${MILESTONES.length})</h2>
      <div class="archive-list">${cardsHtml}</div>
      <div class="modal-actions">
        <button id="btn-archive-close" class="btn-primary" type="button">Close Archive</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-archive-close')?.addEventListener('click', () => {
      this.archiveOpen = false;
      this.hideModal();
      this.callbacks.onPauseForArchive(false);
    });
  }

  public hideModal(): void {
    this.modalBackdrop.classList.add('hidden');
  }

  public advanceActiveModal(): boolean {
    if (this.modalBackdrop.classList.contains('hidden')) return false;
    const primary = this.modalCard.querySelector<HTMLButtonElement>('.btn-primary');
    if (primary) {
      primary.click();
      return true;
    }
    return false;
  }
}
