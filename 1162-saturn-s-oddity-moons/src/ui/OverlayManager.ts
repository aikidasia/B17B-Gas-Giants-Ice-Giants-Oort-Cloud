import {
  DETECTIVE_TOOLS,
  GLOSSARY,
  MOON_PROFILES,
} from '../data/scienceData';
import { DetectiveTool, HudSnapshot, MoonId } from '../types';

export interface OverlayCallbacks {
  onStartShift: () => void;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onCloseGuide: () => void;
  onDismissDiscovery: () => void;
  onContinueEndless: () => void;
  onRestartShift: () => void;
}

export class OverlayManager {
  private root: HTMLElement;
  private callbacks: OverlayCallbacks;

  private titleEl!: HTMLElement;
  private startBtn!: HTMLButtonElement;
  private titleBestEl!: HTMLElement;

  private hudBarEl!: HTMLElement;
  private badgeRankEl!: HTMLElement;
  private badgeStreakEl!: HTMLElement;
  private scoreValEl!: HTMLElement;
  private progressValEl!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private toolStripEl!: HTMLElement;

  private tutorialBannerEl!: HTMLElement;
  private tutorialStepTagEl!: HTMLElement;
  private tutorialTextEl!: HTMLElement;

  private rewindToastEl!: HTMLElement;
  private rewindImgEl!: HTMLImageElement;
  private rewindTitleEl!: HTMLElement;
  private rewindDescEl!: HTMLElement;
  private rewindHideTimer: number | null = null;

  private modalBackdropEl!: HTMLElement;
  private modalCardEl!: HTMLElement;

  private activeModalType: 'none' | 'discovery' | 'guide' | 'summary' = 'none';
  private guideTab: 'moons' | 'glossary' | 'tools' = 'moons';
  private lastSnapshot: HudSnapshot | null = null;
  private sceneReady = false;

  constructor(root: HTMLElement, callbacks: OverlayCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.buildDom();
  }

  setSceneReady(ready: boolean): void {
    this.sceneReady = ready;
    if (this.startBtn) {
      this.startBtn.disabled = !ready;
      this.startBtn.textContent = ready ? 'Start Gallery Shift' : 'Preparing Museum...';
    }
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <!-- Top HUD Bar -->
      <div class="hud-bar hidden" id="hud-bar">
        <div class="hud-group">
          <div class="hud-pill" aria-label="Detective Badge and Streak">
            <img class="hud-badge-icon" src="assets/sprites/detective_badge.png" alt="Detective Badge" />
            <div class="hud-stack">
              <span class="hud-label" id="hud-rank">Junior Stargazer</span>
              <span class="hud-value" id="hud-streak">1x · Streak 0</span>
            </div>
          </div>
          <div class="hud-pill" aria-label="Gallery Score">
            <div class="hud-stack">
              <span class="hud-label">Score</span>
              <span class="hud-value" id="hud-score">0</span>
            </div>
          </div>
          <div class="hud-pill hud-cases-pill" aria-label="Specimens Diagnosed">
            <div class="hud-stack">
              <span class="hud-label">Gallery Cases</span>
              <span class="hud-value" id="hud-progress">0 / 15</span>
            </div>
          </div>
        </div>
        <div class="hud-group">
          <button class="hud-btn" id="btn-guide" type="button" aria-label="Open Field Guide">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            <span class="hud-btn-text">Guide</span>
          </button>
          <button class="hud-btn" id="btn-mute" type="button" aria-label="Toggle Audio"></button>
        </div>
      </div>

      <!-- Unlocked Science Tools Strip -->
      <div class="tool-strip hidden" id="tool-strip"></div>

      <!-- Interactive Tutorial Banner -->
      <div class="tutorial-banner hidden" id="tutorial-banner" role="status">
        <div class="tutorial-body">
          <div class="tutorial-step-tag" id="tutorial-step-tag">Detective Onboarding · Step 1 of 3</div>
          <p class="tutorial-text" id="tutorial-text"></p>
        </div>
      </div>

      <!-- Gentle Rewind Encouraging Hint Toast -->
      <div class="rewind-toast hidden" id="rewind-toast" role="alert">
        <img class="rewind-icon" id="rewind-img" src="assets/sprites/moon_iapetus.png" alt="Moon clue" />
        <div class="rewind-content">
          <div class="rewind-title" id="rewind-title">Gentle Rewind — Try Again!</div>
          <p class="rewind-desc" id="rewind-desc"></p>
        </div>
        <button class="hud-btn" id="btn-rewind-close" type="button" aria-label="Dismiss hint">OK</button>
      </div>

      <!-- Title Overlay -->
      <div class="title-overlay" id="title-overlay">
        <div class="title-card">
          <div class="title-emblem-row">
            <img class="title-badge" src="assets/sprites/detective_badge.png" alt="Detective Emblem" />
            <img class="title-globe" src="assets/sprites/saturn_globe.png" alt="Saturn Museum Globe" />
          </div>
          <div class="title-kicker">Planetary Science Museum Gallery</div>
          <h1 class="title-heading">Saturn's Oddity Moons</h1>
          <p class="title-subtitle">
            Step in as Planetary-Oddities Detective! Diagnose Saturn's three wildest minor moons and sort them through the cosmic conveyor gates.
          </p>
          <div class="title-moon-preview">
            <div class="moon-chip"><img src="assets/sprites/moon_iapetus.png" alt="Iapetus" /><span>Iapetus</span></div>
            <div class="moon-chip"><img src="assets/sprites/moon_mimas.png" alt="Mimas" /><span>Mimas</span></div>
            <div class="moon-chip"><img src="assets/sprites/moon_hyperion.png" alt="Hyperion" /><span>Hyperion</span></div>
          </div>
          <button class="primary-cta" id="btn-start" type="button" disabled>Preparing Museum...</button>
          <div class="title-best" id="title-best">Best Gallery Score: 0</div>
        </div>
      </div>

      <!-- Shared Modal Backdrop (Discovery / Field Guide / Summary) -->
      <div class="modal-backdrop hidden" id="modal-backdrop">
        <div class="modal-card" id="modal-card" role="dialog" aria-modal="true"></div>
      </div>
    `;

    this.titleEl = this.root.querySelector('#title-overlay') as HTMLElement;
    this.startBtn = this.root.querySelector('#btn-start') as HTMLButtonElement;
    this.titleBestEl = this.root.querySelector('#title-best') as HTMLElement;

    this.hudBarEl = this.root.querySelector('#hud-bar') as HTMLElement;
    this.badgeRankEl = this.root.querySelector('#hud-rank') as HTMLElement;
    this.badgeStreakEl = this.root.querySelector('#hud-streak') as HTMLElement;
    this.scoreValEl = this.root.querySelector('#hud-score') as HTMLElement;
    this.progressValEl = this.root.querySelector('#hud-progress') as HTMLElement;
    this.muteBtn = this.root.querySelector('#btn-mute') as HTMLButtonElement;
    this.toolStripEl = this.root.querySelector('#tool-strip') as HTMLElement;

    this.tutorialBannerEl = this.root.querySelector('#tutorial-banner') as HTMLElement;
    this.tutorialStepTagEl = this.root.querySelector('#tutorial-step-tag') as HTMLElement;
    this.tutorialTextEl = this.root.querySelector('#tutorial-text') as HTMLElement;

    this.rewindToastEl = this.root.querySelector('#rewind-toast') as HTMLElement;
    this.rewindImgEl = this.root.querySelector('#rewind-img') as HTMLImageElement;
    this.rewindTitleEl = this.root.querySelector('#rewind-title') as HTMLElement;
    this.rewindDescEl = this.root.querySelector('#rewind-desc') as HTMLElement;

    this.modalBackdropEl = this.root.querySelector('#modal-backdrop') as HTMLElement;
    this.modalCardEl = this.root.querySelector('#modal-card') as HTMLElement;

    this.startBtn.addEventListener('click', () => {
      if (!this.sceneReady) return;
      this.callbacks.onStartShift();
    });

    this.root.querySelector('#btn-guide')?.addEventListener('click', () => {
      this.callbacks.onOpenGuide();
    });

    this.muteBtn.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });

    this.root.querySelector('#btn-rewind-close')?.addEventListener('click', () => {
      this.hideRewindHint();
    });
  }

  updateHud(snap: HudSnapshot): void {
    this.lastSnapshot = snap;

    const onTitle = snap.screen === 'title';
    this.titleEl.classList.toggle('hidden', !onTitle);
    this.hudBarEl.classList.toggle('hidden', onTitle);

    if (onTitle) {
      this.titleBestEl.textContent =
        snap.highScore > 0
          ? `Best Gallery Score: ${snap.highScore.toLocaleString()} · Best Streak: ${snap.bestStreak}`
          : 'Drag specimens or tap to sort · Mistakes gently rewind with free clues!';
    }

    this.badgeRankEl.textContent = snap.rankTitle;
    this.badgeStreakEl.textContent = `${snap.multiplier}x · Streak ${snap.streak}`;
    this.scoreValEl.textContent = snap.score.toLocaleString();
    this.progressValEl.textContent = snap.endlessMode
      ? `${snap.sortedCount} Sorted`
      : `${snap.sortedCount} / ${snap.shiftGoal}`;
    this.muteBtn.innerHTML = snap.muted
      ? '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ff8f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#f5c869" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    this.muteBtn.setAttribute('aria-label', snap.muted ? 'Unmute Audio' : 'Mute Audio');

    // Tutorial banner
    const showTutorial = snap.screen === 'playing' && snap.tutorialStep > 0 && this.activeModalType === 'none';
    this.tutorialBannerEl.classList.toggle('hidden', !showTutorial);
    if (showTutorial) {
      const actionVerb = snap.isCoarsePointer ? 'Drag or tap' : 'Drag (or click + press 1/2/3)';
      if (snap.tutorialStep === 1) {
        this.tutorialStepTagEl.textContent = 'Detective Onboarding · Step 1 of 3';
        this.tutorialTextEl.textContent = `Meet Iapetus! ${actionVerb} this two-tone walnut-ridge moon into the "Dust & Ice Migration" gate below.`;
      } else if (snap.tutorialStep === 2) {
        this.tutorialStepTagEl.textContent = 'Detective Onboarding · Step 2 of 3';
        this.tutorialTextEl.textContent = `Great catch! Next is Mimas with its giant Herschel crater. Sort it into "Giant Impact + Ocean".`;
      } else {
        this.tutorialStepTagEl.textContent = 'Detective Onboarding · Step 3 of 3';
        this.tutorialTextEl.textContent = `Now sort lumpy sponge moon Hyperion into "Chaotic Spin Tumble". Build your Streak Multiplier for faster scoring!`;
      }
    }

    // Tool strip (hidden during tutorial banner to keep screen spacious)
    const showTools = snap.screen === 'playing' && snap.tutorialStep === 0;
    this.toolStripEl.classList.toggle('hidden', !showTools);
    if (showTools) {
      this.toolStripEl.innerHTML = DETECTIVE_TOOLS.map((tool) => {
        const unlocked = snap.unlockedTools.includes(tool.id);
        return `<span class="tool-chip ${unlocked ? '' : 'locked'}">${tool.icon} ${
          unlocked ? tool.shortName : `Unlocks at ${tool.unlockSorts}`
        }</span>`;
      }).join('');
    }
  }

  showRewindHint(moonId: MoonId, customHint?: string): void {
    const profile = MOON_PROFILES[moonId];
    this.rewindImgEl.src = `assets/sprites/${profile.spriteKey}.png`;
    this.rewindTitleEl.textContent = `Gentle Rewind · Clue for ${profile.name}`;
    this.rewindDescEl.textContent = customHint ?? profile.rewindHint;
    this.rewindToastEl.classList.remove('hidden');

    if (this.rewindHideTimer !== null) {
      window.clearTimeout(this.rewindHideTimer);
    }
    this.rewindHideTimer = window.setTimeout(() => {
      this.hideRewindHint();
    }, 5500);
  }

  hideRewindHint(): void {
    this.rewindToastEl.classList.add('hidden');
    if (this.rewindHideTimer !== null) {
      window.clearTimeout(this.rewindHideTimer);
      this.rewindHideTimer = null;
    }
  }

  showMoonDiscovery(moonId: MoonId): void {
    const m = MOON_PROFILES[moonId];
    this.activeModalType = 'discovery';
    this.tutorialBannerEl.classList.add('hidden');
    this.modalCardEl.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/${m.spriteKey}.png" alt="${m.name}" />
        <div>
          <div class="modal-kicker">New Moon Exhibit Discovered</div>
          <h2 class="modal-title">${m.name}: ${m.nickname}</h2>
        </div>
      </div>
      <p class="modal-body">${m.summary}</p>
      <p class="modal-body"><strong>Real Planetary Science:</strong> ${m.realScience}</p>
      <div class="vocab-box">
        <div class="vocab-term">Key Term: ${m.vocabTerm}</div>
        <p class="vocab-def">${m.vocabDefinition}</p>
      </div>
      <div class="modal-actions">
        <button class="primary-cta" id="btn-modal-continue" type="button">Got It! Continue</button>
      </div>
    `;
    this.modalBackdropEl.classList.remove('hidden');
    this.modalCardEl.querySelector('#btn-modal-continue')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onDismissDiscovery();
    });
  }

  showToolUnlock(tool: DetectiveTool): void {
    this.activeModalType = 'discovery';
    this.modalCardEl.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/detective_badge.png" alt="Detective Tool" />
        <div>
          <div class="modal-kicker">Real-World Science Tool Unlocked!</div>
          <h2 class="modal-title">${tool.icon} ${tool.name}</h2>
        </div>
      </div>
      <p class="modal-body">${tool.realWorldSummary}</p>
      <p class="modal-body"><strong>Gallery Upgrade:</strong> ${tool.inGameEffect}</p>
      <div class="vocab-box">
        <div class="vocab-term">Vocabulary: ${tool.vocabTerm}</div>
        <p class="vocab-def">${tool.vocabDefinition}</p>
      </div>
      <div class="modal-actions">
        <button class="primary-cta" id="btn-modal-continue" type="button">Activate Tool!</button>
      </div>
    `;
    this.modalBackdropEl.classList.remove('hidden');
    this.modalCardEl.querySelector('#btn-modal-continue')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onDismissDiscovery();
    });
  }

  showFieldGuide(): void {
    this.activeModalType = 'guide';
    this.renderGuideContent();
    this.modalBackdropEl.classList.remove('hidden');
  }

  private renderGuideContent(): void {
    const unlockedTools = this.lastSnapshot?.unlockedTools ?? [];

    let bodyHtml = '';
    if (this.guideTab === 'moons') {
      bodyHtml = `<div class="guide-list">${(['iapetus', 'mimas', 'hyperion'] as MoonId[])
        .map((id) => {
          const m = MOON_PROFILES[id];
          return `
            <div class="guide-item">
              <img src="assets/sprites/${m.spriteKey}.png" alt="${m.name}" />
              <div>
                <h4>${m.name} — ${m.nickname}</h4>
                <p>${m.realScience}</p>
              </div>
            </div>`;
        })
        .join('')}</div>`;
    } else if (this.guideTab === 'glossary') {
      bodyHtml = `<div class="guide-list">${GLOSSARY.map(
        (entry) => `
          <div class="guide-item">
            <div>
              <h4>${entry.term} <span style="font-family: var(--font-body); font-size: 12px; color: var(--teal);">(${entry.moonTag})</span></h4>
              <p>${entry.plainDefinition}</p>
            </div>
          </div>`
      ).join('')}</div>`;
    } else {
      bodyHtml = `<div class="guide-list">${DETECTIVE_TOOLS.map((t) => {
        const unlocked = unlockedTools.includes(t.id);
        return `
          <div class="guide-item">
            <div style="font-size: 28px; line-height: 1; padding-top: 2px;">${t.icon}</div>
            <div>
              <h4>${t.name} ${unlocked ? '✓ Active' : `(Unlocks at ${t.unlockSorts} sorts)`}</h4>
              <p>${t.realWorldSummary}</p>
            </div>
          </div>`;
      }).join('')}</div>`;
    }

    this.modalCardEl.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/saturn_globe.png" alt="Field Guide" />
        <div>
          <div class="modal-kicker">K-12 & Parent Reference</div>
          <h2 class="modal-title">Planetary Field Guide</h2>
        </div>
      </div>
      <div class="guide-tabs">
        <button class="guide-tab ${this.guideTab === 'moons' ? 'active' : ''}" data-tab="moons" type="button">3 Oddity Moons</button>
        <button class="guide-tab ${this.guideTab === 'glossary' ? 'active' : ''}" data-tab="glossary" type="button">Science Glossary</button>
        <button class="guide-tab ${this.guideTab === 'tools' ? 'active' : ''}" data-tab="tools" type="button">Detective Tools</button>
      </div>
      ${bodyHtml}
      <div class="modal-actions">
        <button class="primary-cta" id="btn-guide-close" type="button">Back to Gallery</button>
      </div>
    `;

    this.modalCardEl.querySelectorAll<HTMLButtonElement>('.guide-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as 'moons' | 'glossary' | 'tools';
        this.guideTab = tab;
        this.renderGuideContent();
      });
    });

    this.modalCardEl.querySelector('#btn-guide-close')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onCloseGuide();
    });
  }

  showShiftComplete(snap: HudSnapshot): void {
    this.activeModalType = 'summary';
    this.hideRewindHint();
    this.modalCardEl.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/detective_badge.png" alt="Badge" />
        <div>
          <div class="modal-kicker">Museum Gallery Shift Complete!</div>
          <h2 class="modal-title">${snap.rankTitle}</h2>
        </div>
      </div>
      <p class="modal-body">
        Fantastic detective work! You diagnosed Saturn's weirdest minor moons—connecting Iapetus's dark dust & ice migration, Mimas's hidden ocean, and Hyperion's chaotic sponge tumble.
      </p>
      <div class="summary-grid">
        <div class="summary-stat">
          <div class="summary-stat-val">${snap.score.toLocaleString()}</div>
          <div class="summary-stat-lbl">Gallery Score</div>
        </div>
        <div class="summary-stat">
          <div class="summary-stat-val">${snap.bestStreak}</div>
          <div class="summary-stat-lbl">Best Streak</div>
        </div>
        <div class="summary-stat">
          <div class="summary-stat-val">${snap.unlockedTools.length} / 3</div>
          <div class="summary-stat-lbl">Science Tools</div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="secondary-cta" id="btn-new-shift" type="button">New Shift</button>
        <button class="primary-cta" id="btn-endless" type="button">Endless Gallery</button>
      </div>
    `;
    this.modalBackdropEl.classList.remove('hidden');

    this.modalCardEl.querySelector('#btn-endless')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onContinueEndless();
    });
    this.modalCardEl.querySelector('#btn-new-shift')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onRestartShift();
    });
  }

  closeModal(): void {
    this.activeModalType = 'none';
    this.modalBackdropEl.classList.add('hidden');
  }

  hasOpenModal(): boolean {
    return this.activeModalType !== 'none';
  }
}
