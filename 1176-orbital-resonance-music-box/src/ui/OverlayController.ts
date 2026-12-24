import { FORK_ORDER, GLOSSARY_ENTRIES, TUNING_FORKS } from '../data/resonances';
import { GameMode, HudSnapshot, PopupLesson, RatioId, SaveData } from '../types';

export interface OverlayCallbacks {
  onStartMode: (mode: GameMode, stageIndex?: number) => void;
  onSelectFork: (fork: RatioId) => void;
  onBeatTap: () => void;
  onReturnHome: () => void;
  onToggleMute: () => void;
  onModalClosed: () => void;
  onSandboxAddBody: () => void;
  onSandboxRemoveBody: () => void;
  onSandboxToggleAutoPlay: () => void;
  onSandboxToggleChaos: () => void;
  onSandboxAdjustBpm: (delta: number) => void;
  onPreviewFork: (fork: RatioId) => void;
}

export class OverlayController {
  private cb: OverlayCallbacks;
  private titleOverlay: HTMLElement;
  private titleStats: HTMLElement;
  private uiRoot: HTMLElement;
  private hudStageTitle: HTMLElement;
  private hudStageRatio: HTMLElement;
  private hudStabilityPct: HTMLElement;
  private hudStabilityFill: HTMLElement;
  private hudTimerPill: HTMLElement;
  private hudTimer: HTMLElement;
  private hudScorePill: HTMLElement;
  private hudScore: HTMLElement;
  private btnMute: HTMLElement;
  private coachBanner: HTMLElement;
  private coachStep: HTMLElement;
  private coachText: HTMLElement;
  private dockBar: HTMLElement;

  private modalBackdrop: HTMLElement;
  private modalEmblem: HTMLImageElement;
  private modalKicker: HTMLElement;
  private modalTitle: HTMLElement;
  private modalBody: HTMLElement;
  private modalCallout: HTMLElement;
  private modalActions: HTMLElement;

  private lastDockSignature = '';
  private modalOpen = false;
  private isTouchDevice = false;

  constructor(callbacks: OverlayCallbacks) {
    this.cb = callbacks;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    this.titleOverlay = this.el('title-overlay');
    this.titleStats = this.el('title-stats');
    this.uiRoot = this.el('ui-root');
    this.hudStageTitle = this.el('hud-stage-title');
    this.hudStageRatio = this.el('hud-stage-ratio');
    this.hudStabilityPct = this.el('hud-stability-pct');
    this.hudStabilityFill = this.el('hud-stability-fill');
    this.hudTimerPill = this.el('hud-timer-pill');
    this.hudTimer = this.el('hud-timer');
    this.hudScorePill = this.el('hud-score-pill');
    this.hudScore = this.el('hud-score');
    this.btnMute = this.el('btn-mute');
    this.coachBanner = this.el('coach-banner');
    this.coachStep = this.el('coach-step');
    this.coachText = this.el('coach-text');
    this.dockBar = this.el('dock-bar');

    this.modalBackdrop = this.el('modal-backdrop');
    this.modalEmblem = this.el('modal-emblem') as HTMLImageElement;
    this.modalKicker = this.el('modal-kicker');
    this.modalTitle = this.el('modal-title');
    this.modalBody = this.el('modal-body');
    this.modalCallout = this.el('modal-callout');
    this.modalActions = this.el('modal-actions');

    this.bindStaticButtons();
  }

  private el(id: string): HTMLElement {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing required UI element #${id}`);
    return node;
  }

  private bindStaticButtons(): void {
    this.el('btn-start-tutorial').onclick = () => {
      this.cb.onStartMode('tutorial', 0);
    };
    this.el('btn-start-challenge').onclick = () => {
      this.cb.onStartMode('challenge', 0);
    };
    this.el('btn-start-sandbox').onclick = () => {
      this.cb.onStartMode('sandbox', 0);
    };
    this.el('btn-title-glossary').onclick = () => {
      this.showGlossaryModal();
    };
    this.el('btn-glossary').onclick = () => {
      this.showGlossaryModal();
    };
    this.btnMute.onclick = () => {
      this.cb.onToggleMute();
    };
    this.el('btn-home').onclick = () => {
      this.closeModal();
      this.cb.onReturnHome();
    };
  }

  updateTitleStats(save: SaveData): void {
    const unlocked = save.unlockedForks.length;
    const total = FORK_ORDER.length;
    this.titleStats.textContent = `Tuning Forks: ${unlocked} / ${total} • Best Harmony: ${save.highScore}`;
  }

  renderHud(snap: HudSnapshot): void {
    const isTitle = snap.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.uiRoot.classList.toggle('hidden', isTitle);
    if (isTitle) return;

    this.hudStageTitle.textContent = snap.stageTitle;
    this.hudStageRatio.textContent = snap.stageSubtitle;

    const stab = Math.round(Math.max(0, Math.min(100, snap.stability)));
    this.hudStabilityPct.textContent = `${stab}%`;
    this.hudStabilityFill.style.width = `${stab}%`;
    this.hudStabilityFill.classList.toggle('danger', stab < 35);

    const showTimer = snap.mode === 'challenge';
    this.hudTimerPill.classList.toggle('hidden', !showTimer);
    if (showTimer) {
      this.hudTimer.textContent = `${Math.max(0, Math.ceil(snap.timeRemaining))}s`;
    }

    const showScore = snap.mode !== 'sandbox';
    this.hudScorePill.classList.toggle('hidden', !showScore);
    if (showScore) {
      this.hudScore.textContent = `${snap.score}`;
    }

    this.btnMute.textContent = snap.muted ? 'MUTE' : 'SFX';

    // Tutorial or Sandbox coach banner
    if (snap.coachBodyText) {
      this.coachBanner.classList.remove('hidden');
      this.coachStep.textContent = snap.coachStepText;
      this.coachText.textContent = snap.coachBodyText;
    } else {
      this.coachBanner.classList.add('hidden');
    }

    // Rebuild dock only when relevant dock state changes
    const dockSig = [
      snap.mode,
      snap.selectedFork,
      snap.unlockedForks.join(','),
      snap.sandboxAutoPlay ? '1' : '0',
      snap.sandboxChaos ? '1' : '0',
      snap.bpm,
      snap.bodyCount,
    ].join('|');

    if (dockSig !== this.lastDockSignature) {
      this.lastDockSignature = dockSig;
      this.rebuildDock(snap);
    }
  }

  private rebuildDock(snap: HudSnapshot): void {
    this.dockBar.innerHTML = '';

    // Tuning fork buttons
    const availableForks =
      snap.mode === 'sandbox' ? FORK_ORDER : FORK_ORDER.filter((id) => id !== '1:1');

    for (const forkId of availableForks) {
      const def = TUNING_FORKS[forkId];
      const unlocked = snap.mode === 'sandbox' || snap.unlockedForks.includes(forkId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fork-btn';
      if (snap.selectedFork === forkId) btn.classList.add('active');
      if (!unlocked) btn.classList.add('locked');
      btn.disabled = !unlocked;
      btn.title = unlocked
        ? `${def.label} (${def.intervalName}) — ${def.plainExplanation}`
        : `Unlock ${def.label} by clearing Challenge stages`;

      btn.innerHTML = `
        <img src="assets/sprites/tuning_fork.png" alt="" />
        <span class="fork-btn-text">
          <span class="fork-ratio">${def.label}</span>
          <span class="fork-interval">${unlocked ? def.shortInterval : 'Locked'}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        if (!unlocked) return;
        this.cb.onSelectFork(forkId);
      });
      this.dockBar.appendChild(btn);
    }

    // Sandbox controls or primary Beat Tap button
    if (snap.mode === 'sandbox') {
      const addBtn = this.makeSandboxChip(`+ World (${snap.bodyCount}/5)`, false, false, () => {
        this.cb.onSandboxAddBody();
      });
      const remBtn = this.makeSandboxChip('- World', false, false, () => {
        this.cb.onSandboxRemoveBody();
      });
      const autoBtn = this.makeSandboxChip(
        snap.sandboxAutoPlay ? 'Auto-Chime: ON' : 'Auto-Chime: OFF',
        snap.sandboxAutoPlay,
        false,
        () => this.cb.onSandboxToggleAutoPlay()
      );
      const chaosBtn = this.makeSandboxChip(
        snap.sandboxChaos ? 'Chaos Drift: ON' : 'Test Chaos',
        snap.sandboxChaos,
        true,
        () => this.cb.onSandboxToggleChaos()
      );
      const slowBtn = this.makeSandboxChip(`BPM ${snap.bpm} -`, false, false, () =>
        this.cb.onSandboxAdjustBpm(-8)
      );
      const fastBtn = this.makeSandboxChip('+', false, false, () =>
        this.cb.onSandboxAdjustBpm(8)
      );
      this.dockBar.append(addBtn, remBtn, autoBtn, chaosBtn, slowBtn, fastBtn);
    } else {
      const tapBtn = document.createElement('button');
      tapBtn.type = 'button';
      tapBtn.className = 'tap-beat-btn';
      tapBtn.textContent = this.isTouchDevice ? 'TAP BEAT' : 'TAP BEAT [SPACE]';
      tapBtn.addEventListener('click', () => {
        this.cb.onBeatTap();
      });
      this.dockBar.appendChild(tapBtn);
    }
  }

  private makeSandboxChip(
    label: string,
    active: boolean,
    warn: boolean,
    onClick: () => void
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sandbox-chip';
    if (active) btn.classList.add('active');
    if (warn) btn.classList.add('warn');
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    return btn;
  }

  isModalOpen(): boolean {
    return this.modalOpen;
  }

  closeModal(): void {
    if (!this.modalOpen) return;
    this.modalOpen = false;
    this.modalBackdrop.classList.add('hidden');
    this.cb.onModalClosed();
  }

  showLessonModal(lesson: PopupLesson, onConfirm?: () => void): void {
    this.modalOpen = true;
    this.modalEmblem.src = lesson.emblem;
    this.modalKicker.textContent = lesson.kicker;
    this.modalTitle.textContent = lesson.title;
    this.modalBody.innerHTML = lesson.bodyHtml;
    this.modalCallout.innerHTML = lesson.calloutHtml;
    this.modalCallout.classList.remove('hidden');

    this.modalActions.innerHTML = '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-primary';
    btn.textContent = lesson.buttonLabel;
    btn.addEventListener('click', () => {
      this.closeModal();
      onConfirm?.();
    });
    this.modalActions.appendChild(btn);
    this.modalBackdrop.classList.remove('hidden');
  }

  showStageClearModal(opts: {
    title: string;
    score: number;
    unlockedFork: RatioId | null;
    hasNextStage: boolean;
    onNext: () => void;
    onSandbox: () => void;
    onMenu: () => void;
  }): void {
    this.modalOpen = true;
    this.modalEmblem.src = opts.unlockedFork
      ? 'assets/sprites/tuning_fork.png'
      : 'assets/sprites/sun_star.png';
    this.modalKicker.textContent = opts.unlockedFork ? 'New Tuning Fork Unlocked!' : 'Harmony Locked!';
    this.modalTitle.textContent = opts.title;

    if (opts.unlockedFork) {
      const def = TUNING_FORKS[opts.unlockedFork];
      this.modalBody.innerHTML = `Your resonant orbits stayed rock-steady! Score: <strong>${opts.score}</strong>.<br/><br/>You unlocked the <strong>${def.label} Tuning Fork (${def.intervalName})</strong> — ${def.plainExplanation}`;
      this.modalCallout.innerHTML = `<strong>Real-World Harmony:</strong> Tap "Hear Chord" to listen to the ${def.label} musical interval, then use it in the next star system or Cosmic Sandbox!`;
      this.modalCallout.classList.remove('hidden');
    } else {
      this.modalBody.innerHTML = `Brilliant celestial composing! You stabilized the entire resonant chain with a harmony score of <strong>${opts.score}</strong>.`;
      this.modalCallout.innerHTML =
        '<strong>Cosmic Sandbox Ready:</strong> Try combining all your unlocked ratios (3:2, 4:3, 5:4, 8:5, 2:1, 4:1) to compose your own solar system music box!';
      this.modalCallout.classList.remove('hidden');
    }

    this.modalActions.innerHTML = '';
    if (opts.unlockedFork) {
      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'btn-secondary';
      previewBtn.textContent = `Hear ${opts.unlockedFork} Chord`;
      previewBtn.addEventListener('click', () => this.cb.onPreviewFork(opts.unlockedFork!));
      this.modalActions.appendChild(previewBtn);
    }

    const sandboxBtn = document.createElement('button');
    sandboxBtn.type = 'button';
    sandboxBtn.className = 'btn-secondary';
    sandboxBtn.textContent = 'Cosmic Sandbox';
    sandboxBtn.addEventListener('click', () => {
      this.closeModal();
      opts.onSandbox();
    });
    this.modalActions.appendChild(sandboxBtn);

    if (opts.hasNextStage) {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn-primary';
      nextBtn.textContent = 'Next Star System';
      nextBtn.addEventListener('click', () => {
        this.closeModal();
        opts.onNext();
      });
      this.modalActions.appendChild(nextBtn);
    } else {
      const menuBtn = document.createElement('button');
      menuBtn.type = 'button';
      menuBtn.className = 'btn-primary';
      menuBtn.textContent = 'Main Menu';
      menuBtn.addEventListener('click', () => {
        this.closeModal();
        opts.onMenu();
      });
      this.modalActions.appendChild(menuBtn);
    }

    this.modalBackdrop.classList.remove('hidden');
  }

  showGameOverModal(opts: {
    reason: string;
    score: number;
    onRetry: () => void;
    onMenu: () => void;
  }): void {
    this.modalOpen = true;
    this.modalEmblem.src = 'assets/sprites/moon_io.png';
    this.modalKicker.textContent = 'Orbit Destabilized';
    this.modalTitle.textContent = 'Gravitational Chaos!';
    this.modalBody.innerHTML = `${opts.reason}<br/><br/>Harmony Score: <strong>${opts.score}</strong>`;
    this.modalCallout.innerHTML =
      '<strong>Composer Tip:</strong> Match each wobbling world with its target <strong>Integer Ratio</strong> tuning fork first, then tap right as the cosmic pendulum passes through the golden star!';
    this.modalCallout.classList.remove('hidden');

    this.modalActions.innerHTML = '';
    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'btn-secondary';
    menuBtn.textContent = 'Main Menu';
    menuBtn.addEventListener('click', () => {
      this.closeModal();
      opts.onMenu();
    });
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn-primary';
    retryBtn.textContent = 'Retry System';
    retryBtn.addEventListener('click', () => {
      this.closeModal();
      opts.onRetry();
    });
    this.modalActions.append(menuBtn, retryBtn);
    this.modalBackdrop.classList.remove('hidden');
  }

  showGlossaryModal(): void {
    this.modalOpen = true;
    this.modalEmblem.src = 'assets/sprites/sun_star.png';
    this.modalKicker.textContent = 'Student & Parent Guide';
    this.modalTitle.textContent = 'Orbital Resonance Glossary';
    this.modalBody.innerHTML = GLOSSARY_ENTRIES.map(
      (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.def}</div>
        </div>
      `
    ).join('');
    this.modalCallout.classList.add('hidden');

    this.modalActions.innerHTML = '';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-primary';
    closeBtn.textContent = 'Back to Orrery';
    closeBtn.addEventListener('click', () => this.closeModal());
    this.modalActions.appendChild(closeBtn);
    this.modalBackdrop.classList.remove('hidden');
  }
}
