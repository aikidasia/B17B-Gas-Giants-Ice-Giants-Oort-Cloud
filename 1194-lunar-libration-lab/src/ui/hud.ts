import { CONCEPT_TERMS, OPTICS_TIERS, RIM_FEATURES, WORLD_ORDER, WORLD_PRESETS } from '../data/worlds';
import { OrbitalSnapshot, SimState, WorldId } from '../types';

export interface HudCallbacks {
  onStartObservation: () => void;
  onSelectWorld: (worldId: WorldId) => void;
  onEccentricityChange: (value: number) => void;
  onTiltChange: (value: number) => void;
  onTogglePause: () => void;
  onSpeedChange: (speed: number) => void;
  onSnapPresetValues: () => void;
  onToggleMute: () => void;
  onOpenModal: (modal: SimState['activeModal']) => void;
  onCloseModal: () => void;
  onUpgradeOptics: (tier: 2 | 3) => void;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onRestartTutorial: () => void;
}

const TUTORIAL_STEPS = [
  {
    title: 'Step 1 of 4 — Tidal Locking (50% Visible)',
    body: 'Right now the orbit is a perfect circle (e = 0.00) with zero tilt (0°). Because the Moon spins once per orbit, the exact same 50% always faces Earth. Tap "Next" to add orbital eccentricity!',
    actionHint: 'Press Next to begin experimenting',
  },
  {
    title: 'Step 2 of 4 — Add Orbital Eccentricity',
    body: 'Drag the Orbital Eccentricity slider up to at least 0.055 (Earth’s Moon). Watch the Moon speed up near Earth and slow down far away—rocking its East and West edges into glowing view!',
    actionHint: 'Goal: Slide Eccentricity ≥ 0.050 (or tap "Real Moon" button)',
  },
  {
    title: 'Step 3 of 4 — Add Axial Tilt (Reach 59%!)',
    body: 'Now drag Axial Tilt up to at least 6.5° (Moon’s 6.7° tilt). The North and South poles nod toward Earth, pushing Total Visible Surface up to ~59%!',
    actionHint: 'Goal: Slide Axial Tilt ≥ 6.0°',
  },
  {
    title: 'Step 4 of 4 — Track & Scan a Hidden Rim Crater',
    body: 'Move your Telescope Reticle (drag on the Moon, tap a glowing amber crater, or use WASD/Arrows) and keep it centered on a revealed rim crater until the green scan ring reaches 100%!',
    actionHint: 'Goal: Scan any glowing rim crater to unlock your first Fact Card',
  },
];

export class ObservatoryHud {
  private cb: HudCallbacks;
  private isCoarsePointer = false;

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private topBar: HTMLElement;
  private controlDeck: HTMLElement;
  private tutorialBanner: HTMLElement;
  private modalBackdrop: HTMLElement;
  private modalContent: HTMLElement;
  private toastEl: HTMLElement;

  private presetContainer: HTMLElement;
  private visiblePctEl: HTMLElement;
  private visibleBarFill: HTMLElement;
  private scoreEl: HTMLElement;
  private craterCountEl: HTMLElement;
  private opticsBadgeEl: HTMLElement;
  private cardsBadgeEl: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private eccSlider: HTMLInputElement;
  private eccValueEl: HTMLElement;
  private tiltSlider: HTMLInputElement;
  private tiltValueEl: HTMLElement;
  private pauseBtn: HTMLButtonElement;
  private speedBtn: HTMLButtonElement;
  private snapRealBtn: HTMLButtonElement;

  private lastModalKey = '';
  private lastTutorialStep = -99;
  private lastWorldId: WorldId | '' = '';

  constructor(callbacks: HudCallbacks) {
    this.cb = callbacks;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;

    this.titleOverlay = this.mustGet('title-overlay');
    this.topBar = this.mustGet('top-bar');
    this.controlDeck = this.mustGet('control-deck');
    this.tutorialBanner = this.mustGet('tutorial-banner');
    this.modalBackdrop = this.mustGet('modal-backdrop');
    this.modalContent = this.mustGet('modal-content');
    this.toastEl = this.mustGet('toast-banner');

    this.presetContainer = this.mustGet('preset-selector');
    this.visiblePctEl = this.mustGet('visible-pct-val');
    this.visibleBarFill = this.mustGet('visible-bar-fill');
    this.scoreEl = this.mustGet('score-val');
    this.craterCountEl = this.mustGet('crater-count-val');
    this.opticsBadgeEl = this.mustGet('optics-badge');
    this.cardsBadgeEl = this.mustGet('cards-badge');
    this.muteBtn = this.mustGet('btn-mute') as HTMLButtonElement;

    this.eccSlider = this.mustGet('slider-ecc') as HTMLInputElement;
    this.eccValueEl = this.mustGet('val-ecc');
    this.tiltSlider = this.mustGet('slider-tilt') as HTMLInputElement;
    this.tiltValueEl = this.mustGet('val-tilt');
    this.pauseBtn = this.mustGet('btn-pause') as HTMLButtonElement;
    this.speedBtn = this.mustGet('btn-speed') as HTMLButtonElement;
    this.snapRealBtn = this.mustGet('btn-snap-real') as HTMLButtonElement;

    this.buildPresetButtons();
    this.bindEvents();
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el;
  }

  private buildPresetButtons(): void {
    this.presetContainer.innerHTML = '';
    for (const id of WORLD_ORDER) {
      const preset = WORLD_PRESETS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.dataset.worldId = id;
      btn.textContent = preset.shortName;
      btn.addEventListener('click', () => this.cb.onSelectWorld(id));
      this.presetContainer.appendChild(btn);
    }
  }

  private bindEvents(): void {
    const startBtn = this.mustGet('btn-start');
    startBtn.addEventListener('click', () => this.cb.onStartObservation());

    // Also allow tapping anywhere on the title card background to start
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.cb.onStartObservation();
      }
    });

    this.eccSlider.addEventListener('input', () => {
      this.cb.onEccentricityChange(parseFloat(this.eccSlider.value));
    });

    this.tiltSlider.addEventListener('input', () => {
      this.cb.onTiltChange(parseFloat(this.tiltSlider.value));
    });

    this.pauseBtn.addEventListener('click', () => this.cb.onTogglePause());
    this.speedBtn.addEventListener('click', () => {
      const cur = parseFloat(this.speedBtn.dataset.speed || '1');
      const next = cur < 0.9 ? 1 : cur < 1.8 ? 2 : 0.4;
      this.cb.onSpeedChange(next);
    });
    this.snapRealBtn.addEventListener('click', () => this.cb.onSnapPresetValues());

    this.mustGet('btn-optics').addEventListener('click', () =>
      this.cb.onOpenModal({ type: 'optics' }),
    );
    this.mustGet('btn-cards').addEventListener('click', () =>
      this.cb.onOpenModal({ type: 'cards' }),
    );
    this.mustGet('btn-glossary').addEventListener('click', () =>
      this.cb.onOpenModal({ type: 'glossary' }),
    );
    this.mustGet('btn-tutorial').addEventListener('click', () => this.cb.onRestartTutorial());
    this.muteBtn.addEventListener('click', () => this.cb.onToggleMute());

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        this.cb.onCloseModal();
      }
    });
  }

  public getSafeInsets(): { top: number; bottom: number } {
    const topRect = this.topBar.getBoundingClientRect();
    const botRect = this.controlDeck.getBoundingClientRect();
    const tutVisible = !this.tutorialBanner.classList.contains('hidden');
    const tutH = tutVisible ? this.tutorialBanner.getBoundingClientRect().height + 8 : 0;

    return {
      top: Math.max(54, Math.ceil(topRect.height + 10)),
      bottom: Math.max(88, Math.ceil(botRect.height + tutH + 14)),
    };
  }

  public sync(state: SimState, snapshot: OrbitalSnapshot, isMuted: boolean): void {
    // 1. Title vs Playing visibility
    const isTitle = state.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topBar.classList.toggle('hidden', isTitle);
    this.controlDeck.classList.toggle('hidden', isTitle);

    if (isTitle) {
      this.tutorialBanner.classList.add('hidden');
      this.modalBackdrop.classList.add('hidden');
      return;
    }

    // 2. Preset active state
    if (this.lastWorldId !== state.worldId) {
      this.lastWorldId = state.worldId;
      const snapLabel =
        state.worldId === 'moon'
          ? 'Real Moon'
          : state.worldId === 'pyros'
            ? 'Real Pyros'
            : 'Real Cryos';
      this.snapRealBtn.textContent = snapLabel;
      this.presetContainer.querySelectorAll<HTMLButtonElement>('.preset-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.worldId === state.worldId);
      });
    }

    // 3. Telemetry counters
    this.visiblePctEl.textContent = `${snapshot.totalVisiblePercent.toFixed(1)}%`;
    const pctFill = Math.min(100, Math.max(0, ((snapshot.totalVisiblePercent - 50) / 22) * 100));
    this.visibleBarFill.style.width = `${pctFill.toFixed(1)}%`;

    this.scoreEl.textContent = `${state.score} EP`;
    const worldFeatures = RIM_FEATURES.filter((f) => f.worldId === state.worldId);
    const worldDiscovered = worldFeatures.filter((f) => state.discoveredIds.has(f.id)).length;
    this.craterCountEl.textContent = `${worldDiscovered}/${worldFeatures.length}`;

    // Optics upgrade affordance badge
    const nextTier = OPTICS_TIERS.find((t) => t.tier === state.opticsTier + 1);
    if (nextTier && state.score >= nextTier.cost) {
      this.opticsBadgeEl.textContent = 'UPGRADE!';
      this.opticsBadgeEl.classList.add('pulse-ready');
    } else {
      this.opticsBadgeEl.textContent = `T${state.opticsTier}`;
      this.opticsBadgeEl.classList.remove('pulse-ready');
    }

    this.cardsBadgeEl.textContent = `${state.discoveredIds.size}/${RIM_FEATURES.length}`;
    this.muteBtn.textContent = isMuted ? 'Sound: Off' : 'Sound: On';
    this.muteBtn.setAttribute('aria-label', isMuted ? 'Unmute audio' : 'Mute audio');

    // 4. Sliders & playback buttons
    if (document.activeElement !== this.eccSlider) {
      this.eccSlider.value = state.eccentricity.toFixed(3);
    }
    this.eccValueEl.textContent = state.eccentricity.toFixed(3);

    if (document.activeElement !== this.tiltSlider) {
      this.tiltSlider.value = state.axialTiltDeg.toFixed(1);
    }
    this.tiltValueEl.textContent = `${state.axialTiltDeg.toFixed(1)}°`;

    this.pauseBtn.textContent = state.paused ? 'Play' : 'Pause';
    this.speedBtn.dataset.speed = String(state.orbitalSpeed);
    this.speedBtn.textContent = `${state.orbitalSpeed}×`;

    // 5. Interactive Tutorial Banner
    const showTut = state.tutorialStep >= 0 && state.tutorialStep < TUTORIAL_STEPS.length && !state.activeModal;
    this.tutorialBanner.classList.toggle('hidden', !showTut);
    if (showTut && this.lastTutorialStep !== state.tutorialStep) {
      this.lastTutorialStep = state.tutorialStep;
      const step = TUTORIAL_STEPS[state.tutorialStep];
      const pointerTip =
        state.tutorialStep === 3 && this.isCoarsePointer
          ? 'Tap or drag your finger on the glowing amber crater to keep the reticle centered!'
          : step.body;

      this.tutorialBanner.innerHTML = `
        <div class="tut-text">
          <div class="tut-title">${step.title}</div>
          <div class="tut-body">${pointerTip}</div>
          <div class="tut-goal">${step.actionHint}</div>
        </div>
        <div class="tut-actions">
          ${
            state.tutorialStep === 0
              ? '<button type="button" class="btn-primary btn-sm" id="tut-next">Next →</button>'
              : ''
          }
          <button type="button" class="btn-ghost btn-sm" id="tut-skip">Skip</button>
        </div>
      `;
      this.tutorialBanner.querySelector('#tut-next')?.addEventListener('click', () => {
        this.cb.onTutorialNext();
      });
      this.tutorialBanner.querySelector('#tut-skip')?.addEventListener('click', () => {
        this.cb.onTutorialSkip();
      });
    } else if (!showTut) {
      this.lastTutorialStep = -99;
    }

    // 6. Floating Toast
    if (state.toast && state.toast.timer > 0) {
      this.toastEl.textContent = state.toast.text;
      this.toastEl.classList.remove('hidden');
    } else {
      this.toastEl.classList.add('hidden');
    }

    // 7. Modals (Concept Pop-up, Fact Card, Cards Collection, Optics Shop, Glossary)
    const modalKey = state.activeModal ? JSON.stringify(state.activeModal) + ':' + state.score + ':' + state.opticsTier : '';
    if (modalKey !== this.lastModalKey) {
      this.lastModalKey = modalKey;
      if (!state.activeModal) {
        this.modalBackdrop.classList.add('hidden');
      } else {
        this.renderModal(state);
        this.modalBackdrop.classList.remove('hidden');
      }
    }
  }

  private renderModal(state: SimState): void {
    const modal = state.activeModal;
    if (!modal) return;

    if (modal.type === 'concept') {
      const term = CONCEPT_TERMS[modal.conceptId];
      if (!term) return;
      this.modalContent.innerHTML = `
        <div class="modal-kicker">ASTRONOMY CONCEPT • ${term.shortTag.toUpperCase()}</div>
        <h2 class="modal-title">${term.title}</h2>
        <p class="modal-lead">${term.plainDefinition}</p>
        <div class="modal-callout">
          <strong>Why It Matters:</strong> ${term.whyItMatters}
        </div>
        <div class="modal-tip">
          <strong>Try This:</strong> ${term.tryThis}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-primary" id="modal-close-btn">Got It!</button>
        </div>
      `;
    } else if (modal.type === 'fact') {
      const feature = RIM_FEATURES.find((f) => f.id === modal.featureId);
      if (!feature) return;
      const preset = WORLD_PRESETS[feature.worldId];
      this.modalContent.innerHTML = `
        <div class="modal-kicker">${
          modal.isNewDiscovery ? '★ NEW RIM DISCOVERY UNLOCKED!' : 'FIELD FACT CARD'
        } • ${preset.name.toUpperCase()}</div>
        <h2 class="modal-title">${feature.name}</h2>
        <div class="fact-meta">
          <span>${feature.category}</span>
          <span>Lon ${feature.lonDeg > 0 ? '+' : ''}${feature.lonDeg}° • Lat ${feature.latDeg > 0 ? '+' : ''}${feature.latDeg}°</span>
          ${modal.isNewDiscovery ? `<span class="ep-pill">+${feature.points} EP</span>` : ''}
        </div>
        <p class="modal-lead">${feature.factBody}</p>
        <div class="modal-callout">
          <strong>Real-World Astronomy:</strong> ${feature.realWorldNote}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-primary" id="modal-close-btn">Continue Observing</button>
        </div>
      `;
    } else if (modal.type === 'optics') {
      const cardsHtml = OPTICS_TIERS.map((t) => {
        const owned = state.opticsTier >= t.tier;
        const isNext = state.opticsTier + 1 === t.tier;
        const canAfford = state.score >= t.cost;
        let btnHtml = '';
        if (owned) {
          btnHtml = `<span class="status-pill owned">✓ Installed</span>`;
        } else if (isNext) {
          btnHtml = `<button type="button" class="btn-primary btn-sm" data-upgrade-tier="${t.tier}" ${
            canAfford ? '' : 'disabled'
          }>Upgrade (${t.cost} EP)</button>`;
        } else {
          btnHtml = `<span class="status-pill locked">Unlock Tier ${t.tier - 1} First</span>`;
        }
        return `
          <div class="optics-card ${owned ? 'is-owned' : ''}">
            <div class="optics-head">
              <div>
                <div class="optics-name">Tier ${t.tier}: ${t.name}</div>
                <div class="optics-sub">${t.magnification} • ${t.realWorldTool}</div>
              </div>
              ${btnHtml}
            </div>
            <p class="optics-desc">${t.description}</p>
          </div>
        `;
      }).join('');

      this.modalContent.innerHTML = `
        <div class="modal-kicker">OBSERVATORY EQUIPMENT • YOUR POINTS: ${state.score} EP</div>
        <h2 class="modal-title">High-Magnification Optics</h2>
        <p class="modal-sub">Spend Educational Points earned from scanning rim craters to sharpen limb details, reduce telescope drift, and reveal hidden micro-craters!</p>
        <div class="optics-list">${cardsHtml}</div>
        <div class="modal-footer">
          <button type="button" class="btn-ghost" id="modal-close-btn">Close</button>
        </div>
      `;

      this.modalContent.querySelectorAll<HTMLButtonElement>('[data-upgrade-tier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tier = parseInt(btn.dataset.upgradeTier || '2', 10) as 2 | 3;
          this.cb.onUpgradeOptics(tier);
        });
      });
    } else if (modal.type === 'cards') {
      const sectionsHtml = WORLD_ORDER.map((wid) => {
        const preset = WORLD_PRESETS[wid];
        const features = RIM_FEATURES.filter((f) => f.worldId === wid);
        const itemsHtml = features
          .map((f) => {
            const unlocked = state.discoveredIds.has(f.id);
            return `
              <button type="button" class="card-tile ${unlocked ? 'unlocked' : 'locked'}" data-fact-id="${
                unlocked ? f.id : ''
              }" ${unlocked ? '' : 'disabled'}>
                <div class="card-tile-title">${unlocked ? f.name : '??? Undiscovered'}</div>
                <div class="card-tile-sub">${
                  unlocked ? f.category : f.hint
                }</div>
              </button>
            `;
          })
          .join('');
        return `
          <div class="card-group">
            <div class="card-group-title">${preset.name}</div>
            <div class="card-grid">${itemsHtml}</div>
          </div>
        `;
      }).join('');

      this.modalContent.innerHTML = `
        <div class="modal-kicker">FIELD JOURNAL • ${state.discoveredIds.size} OF ${RIM_FEATURES.length} DISCOVERED</div>
        <h2 class="modal-title">Real-World Fact Cards</h2>
        <div class="cards-scroll">${sectionsHtml}</div>
        <div class="modal-footer">
          <button type="button" class="btn-ghost" id="modal-close-btn">Close</button>
        </div>
      `;

      this.modalContent.querySelectorAll<HTMLButtonElement>('[data-fact-id]').forEach((btn) => {
        const fid = btn.dataset.factId;
        if (fid) {
          btn.addEventListener('click', () => {
            this.cb.onOpenModal({ type: 'fact', featureId: fid, isNewDiscovery: false });
          });
        }
      });
    } else if (modal.type === 'glossary') {
      const termsHtml = Object.values(CONCEPT_TERMS)
        .map(
          (term) => `
          <div class="glossary-item">
            <div class="glossary-term">${term.title}</div>
            <p class="glossary-def">${term.plainDefinition}</p>
            <p class="glossary-why"><strong>Why it matters:</strong> ${term.whyItMatters}</p>
          </div>
        `,
        )
        .join('');

      this.modalContent.innerHTML = `
        <div class="modal-kicker">K-12 ASTRONOMY FIELD GUIDE</div>
        <h2 class="modal-title">Plain-Language Glossary</h2>
        <div class="cards-scroll">${termsHtml}</div>
        <div class="modal-footer">
          <button type="button" class="btn-primary" id="modal-close-btn">Back to Observatory</button>
        </div>
      `;
    }

    this.modalContent
      .querySelector('#modal-close-btn')
      ?.addEventListener('click', () => this.cb.onCloseModal());
  }
}
