import { RadarEngine } from '../core/engine';
import { EDUCATIONAL_CONCEPTS, GLOSSARY_ORDER, MISSION_META } from '../core/constants';
import { ActiveTool, ConceptCard, GameStateSnapshot } from '../types';

export class HudController {
  private engine: RadarEngine;
  private isTouch: boolean;

  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private phaseBadge: HTMLElement;
  private goalText: HTMLElement;
  private scoreVal: HTMLElement;
  private titleBestBadge: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private toolButtons: Record<ActiveTool, HTMLButtonElement>;
  private toolBody: HTMLElement;
  private toastEl: HTMLElement;
  private toastTimer: number | null = null;

  private modalOverlay: HTMLElement;
  private modalBadge: HTMLElement;
  private modalTitle: HTMLElement;
  private modalSummary: HTMLElement;
  private modalLink: HTMLElement;
  private modalTryBox: HTMLElement;
  private modalTryText: HTMLElement;
  private modalIcon: HTMLImageElement;

  private glossaryOverlay: HTMLElement;
  private glossaryList: HTMLElement;

  private victoryOverlay: HTMLElement;
  private victoryRank: HTMLElement;
  private victoryScore: HTMLElement;
  private victoryScans: HTMLElement;

  private lastRenderedToolKey = '';

  constructor(engine: RadarEngine) {
    this.engine = engine;
    this.isTouch = window.matchMedia('(pointer: coarse)').matches;

    this.titleOverlay = this.req('title-overlay');
    this.hudRoot = this.req('hud-root');
    this.phaseBadge = this.req('hud-phase-badge');
    this.goalText = this.req('hud-goal-text');
    this.scoreVal = this.req('hud-score-val');
    this.titleBestBadge = this.req('title-best-badge');
    this.muteBtn = this.req('btn-mute') as HTMLButtonElement;

    this.toolButtons = {
      scan: this.req('tab-scan') as HTMLButtonElement,
      gravity: this.req('tab-gravity') as HTMLButtonElement,
      bias: this.req('tab-bias') as HTMLButtonElement,
      rubin: this.req('tab-rubin') as HTMLButtonElement,
    };
    this.toolBody = this.req('toolkit-body');
    this.toastEl = this.req('hud-toast');

    this.modalOverlay = this.req('concept-modal');
    this.modalBadge = this.req('modal-badge');
    this.modalTitle = this.req('modal-title');
    this.modalSummary = this.req('modal-summary');
    this.modalLink = this.req('modal-link');
    this.modalTryBox = this.req('modal-try-box');
    this.modalTryText = this.req('modal-try-text');
    this.modalIcon = this.req('modal-icon') as HTMLImageElement;

    this.glossaryOverlay = this.req('glossary-modal');
    this.glossaryList = this.req('glossary-list');

    this.victoryOverlay = this.req('victory-modal');
    this.victoryRank = this.req('victory-rank');
    this.victoryScore = this.req('victory-score');
    this.victoryScans = this.req('victory-scans');

    this.bindEvents();
    this.populateGlossary();
    this.renderState(this.engine.getSnapshot());
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private actionVerb(): string {
    return this.isTouch ? 'Tap' : 'Click';
  }

  private bindEvents(): void {
    this.req('btn-start-guided').addEventListener('click', () => {
      this.victoryOverlay.classList.add('hidden');
      this.engine.startGuided();
    });

    this.req('btn-start-sandbox').addEventListener('click', () => {
      this.victoryOverlay.classList.add('hidden');
      this.engine.startSandbox();
    });

    this.req('btn-menu').addEventListener('click', () => {
      this.victoryOverlay.classList.add('hidden');
      this.glossaryOverlay.classList.add('hidden');
      this.engine.returnToTitle();
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.engine.audio.toggleMute();
      this.updateMuteButton(muted);
    });

    this.req('btn-glossary').addEventListener('click', () => {
      this.engine.audio.play('click');
      this.glossaryOverlay.classList.remove('hidden');
    });

    this.req('btn-close-glossary').addEventListener('click', () => {
      this.engine.audio.play('click');
      this.glossaryOverlay.classList.add('hidden');
    });

    this.req('btn-modal-ok').addEventListener('click', () => {
      this.engine.dismissModal();
    });

    this.req('btn-victory-replay').addEventListener('click', () => {
      this.victoryOverlay.classList.add('hidden');
      this.engine.startGuided();
    });

    this.req('btn-victory-sandbox').addEventListener('click', () => {
      this.victoryOverlay.classList.add('hidden');
      this.engine.startSandbox();
    });

    (Object.keys(this.toolButtons) as ActiveTool[]).forEach((tool) => {
      this.toolButtons[tool].addEventListener('click', () => {
        this.engine.setTool(tool);
      });
    });

    // Engine listeners
    this.engine.on('stateChanged', (snap) => this.renderState(snap));
    this.engine.on('conceptModal', (card) => this.renderConceptModal(card));
    this.engine.on('toast', (msg, tone) => this.showToast(msg, tone));
    this.engine.on('victory', (summary) => {
      this.victoryRank.textContent = summary.rank;
      this.victoryScore.textContent = String(summary.score);
      this.victoryScans.textContent = `${summary.scansUsed} Night${summary.scansUsed === 1 ? '' : 's'}`;
      this.victoryOverlay.classList.remove('hidden');
    });
  }

  private updateMuteButton(muted: boolean): void {
    this.muteBtn.textContent = muted ? 'Muted' : 'Audio';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute Audio' : 'Mute Audio');
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const id of GLOSSARY_ORDER) {
      const card = EDUCATIONAL_CONCEPTS[id];
      if (!card) continue;
      const item = document.createElement('div');
      item.className = 'glossary-card';
      item.innerHTML = `
        <div class="glossary-term">${card.term}</div>
        <p class="glossary-desc">${card.summary}</p>
        <p class="glossary-real"><strong>In Astronomy:</strong> ${card.realWorldLink}</p>
      `;
      this.glossaryList.appendChild(item);
    }
  }

  private renderConceptModal(card: ConceptCard | null): void {
    if (!card) {
      this.modalOverlay.classList.add('hidden');
      return;
    }
    this.modalBadge.textContent = card.badge;
    this.modalTitle.textContent = card.term;
    this.modalSummary.textContent = card.summary;
    this.modalLink.textContent = card.realWorldLink;
    if (card.tryThis) {
      this.modalTryBox.classList.remove('hidden');
      this.modalTryText.textContent = card.tryThis;
    } else {
      this.modalTryBox.classList.add('hidden');
    }
    this.modalIcon.src =
      card.id === 'rubin_sweep' || card.id === 'selection_bias'
        ? 'assets/rubin_observatory.png'
        : 'assets/planet_nine.png';
    this.modalOverlay.classList.remove('hidden');
  }

  private showToast(msg: string, tone: 'cyan' | 'amber' | 'violet' | 'green'): void {
    this.toastEl.textContent = msg;
    this.toastEl.className = `hud-toast tone-${tone}`;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 4500);
  }

  private renderState(snap: GameStateSnapshot): void {
    this.updateMuteButton(this.engine.audio.isMuted());

    // Title vs Playing visibility
    if (snap.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.hudRoot.classList.add('hidden');
      this.titleBestBadge.textContent =
        snap.highScore > 0 ? `Best Score: ${snap.highScore} · Rank: ${this.engine.bestRank}` : 'Ready for Outer-System Investigation';
      return;
    }

    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');

    this.scoreVal.textContent = String(snap.score);

    if (snap.mode === 'sandbox') {
      this.phaseBadge.textContent = 'SANDBOX TRAINING GRID';
      this.goalText.textContent = 'Free Lab: Test Gravity Wells, Sky-Bias Cones & Rubin Sweeps';
    } else {
      const meta = MISSION_META[snap.mission];
      this.phaseBadge.textContent = meta.badge;
      this.goalText.textContent = meta.shortGoal;
    }

    // Update tool tabs
    (Object.keys(this.toolButtons) as ActiveTool[]).forEach((tool) => {
      const btn = this.toolButtons[tool];
      const unlocked = this.engine.isToolUnlocked(tool);
      btn.classList.toggle('active', snap.activeTool === tool);
      btn.classList.toggle('locked', !unlocked);
      btn.disabled = !unlocked;
    });

    this.renderToolBody(snap);
  }

  private renderToolBody(snap: GameStateSnapshot): void {
    const verb = this.actionVerb();
    const gw = this.engine.gravityWell;
    const sb = this.engine.skyBias;
    const rb = this.engine.rubin;

    // Avoid rebuilding sliders while user is actively dragging a range input
    const structKey = `${snap.mode}:${snap.mission}:${snap.activeTool}:${rb.budgetRemaining === 0}:${gw.lockedIn}:${sb.simulationRun}`;
    const activeEl = document.activeElement;
    const isRangeFocused = activeEl instanceof HTMLInputElement && activeEl.type === 'range';

    if (structKey === this.lastRenderedToolKey && isRangeFocused) {
      // Just update live telemetry spans without clobbering the active slider
      this.updateLiveReadouts();
      return;
    }
    this.lastRenderedToolKey = structKey;

    if (snap.activeTool === 'scan') {
      this.toolBody.innerHTML = `
        <div class="panel-section">
          <div class="panel-title">Coordinate Radar Scanner</div>
          <p class="panel-hint">${verb} glowing <strong>cyan blips</strong> to map real ETNO orbits. ${verb} amber streaks or purple crosses to filter noise.</p>
          <div class="stat-grid">
            <div class="stat-pill"><span class="stat-lbl">ETNOs Mapped</span><span class="stat-num" id="live-etnos">${snap.mappedCount} / ${snap.totalEtnos}</span></div>
            <div class="stat-pill"><span class="stat-lbl">Noise Filtered</span><span class="stat-num" id="live-noise">${snap.filteredNoiseCount}</span></div>
          </div>
          <div class="legend-row">
            <span><i class="dot dot-cyan"></i>ETNO Anomaly</span>
            <span><i class="dot dot-amber"></i>Asteroid</span>
            <span><i class="dot dot-violet"></i>Static</span>
          </div>
          ${
            snap.mode === 'sandbox'
              ? `<div class="preset-row">
                  <button class="mini-btn" id="sb-cluster">Real Cluster</button>
                  <button class="mini-btn" id="sb-random">Random Sky</button>
                  <button class="mini-btn" id="sb-reset">Clear Radar</button>
                 </div>`
              : ''
          }
        </div>
      `;
      this.bindSandboxPresets();
      return;
    }

    if (snap.activeTool === 'gravity') {
      const aligned = gw.alignmentScore >= 85;
      this.toolBody.innerHTML = `
        <div class="panel-section">
          <div class="panel-title">Planet Nine Gravity Well Lab</div>
          <p class="panel-hint">Drag Planet Nine on the radar or tune sliders to shepherd the icy orbits into alignment.</p>
          <div class="meter-box">
            <div class="meter-head">
              <span>Orbital Alignment Match</span>
              <strong id="live-align-pct" class="${aligned ? 'txt-green' : 'txt-cyan'}">${gw.alignmentScore}%</strong>
            </div>
            <div class="meter-track">
              <div id="live-align-bar" class="meter-fill ${aligned ? 'fill-green' : ''}" style="width:${gw.alignmentScore}%"></div>
            </div>
          </div>
          <div class="slider-group">
            <label>Planet Mass: <strong id="live-mass">${gw.massEarths.toFixed(1)} M⊕</strong></label>
            <input type="range" id="rng-mass" min="5" max="10" step="0.5" value="${gw.massEarths}">
          </div>
          <div class="slider-group">
            <label>Orbit Distance: <strong id="live-dist">${gw.distanceAu} AU</strong></label>
            <input type="range" id="rng-dist" min="350" max="650" step="5" value="${gw.distanceAu}">
          </div>
          <div class="slider-group">
            <label>Sky Angle: <strong id="live-ang">${gw.angleDeg}°</strong></label>
            <input type="range" id="rng-ang" min="0" max="359" step="1" value="${gw.angleDeg}">
          </div>
          ${
            snap.mode === 'guided' && snap.mission === 2
              ? `<button class="primary-btn full-btn ${aligned ? 'pulse-glow' : ''}" id="btn-lock-gravity">
                  ${aligned ? 'Lock In Gravity Model ✓' : 'Reach 85%+ Alignment'}
                 </button>`
              : `<div class="preset-row">
                  <button class="mini-btn" id="sb-shepherd">Optimal 8.5 M⊕</button>
                  <button class="mini-btn" id="sb-random">Scatter</button>
                 </div>`
          }
        </div>
      `;

      const rngMass = document.getElementById('rng-mass') as HTMLInputElement | null;
      const rngDist = document.getElementById('rng-dist') as HTMLInputElement | null;
      const rngAng = document.getElementById('rng-ang') as HTMLInputElement | null;
      rngMass?.addEventListener('input', () => {
        this.engine.updateGravityParams({ massEarths: parseFloat(rngMass.value) });
        this.updateLiveReadouts();
      });
      rngDist?.addEventListener('input', () => {
        this.engine.updateGravityParams({ distanceAu: parseFloat(rngDist.value) });
        this.updateLiveReadouts();
      });
      rngAng?.addEventListener('input', () => {
        this.engine.updateGravityParams({ angleDeg: parseFloat(rngAng.value) });
        this.updateLiveReadouts();
      });
      document.getElementById('btn-lock-gravity')?.addEventListener('click', () => {
        this.engine.lockInGravityHypothesis();
      });
      this.bindSandboxPresets();
      return;
    }

    if (snap.activeTool === 'bias') {
      const audited = sb.cones.filter((c) => c.audited).length;
      this.toolBody.innerHTML = `
        <div class="panel-section">
          <div class="panel-title">Telescope Sky-Bias Audit</div>
          <p class="panel-hint">${verb} amber <strong>Survey Cones</strong> on the radar to inspect past telescope coverage, then test if blind spots fake the cluster.</p>
          <div class="stat-grid">
            <div class="stat-pill"><span class="stat-lbl">Cones Audited</span><span class="stat-num">${audited} / ${sb.cones.length}</span></div>
            <div class="stat-pill"><span class="stat-lbl">Bias Effect</span><span class="stat-num">${sb.simulationRun ? `~${sb.biasExplainedPct}%` : 'Pending'}</span></div>
          </div>
          <button class="primary-btn full-btn" id="btn-run-bias">
            ${sb.simulationRun ? 'Re-Run Bias Simulation' : 'Run Sky-Bias Simulation'}
          </button>
          <button class="secondary-btn full-btn" id="btn-toggle-bias">
            ${sb.overlayVisible ? 'Hide Survey Cones' : 'Show Survey Cones'}
          </button>
        </div>
      `;
      document.getElementById('btn-run-bias')?.addEventListener('click', () => {
        this.engine.runSkyBiasSimulation();
      });
      document.getElementById('btn-toggle-bias')?.addEventListener('click', () => {
        this.engine.toggleSkyBiasOverlay();
      });
      return;
    }

    if (snap.activeTool === 'rubin') {
      this.toolBody.innerHTML = `
        <div class="panel-section">
          <div class="panel-title">Vera Rubin Sky Sweep</div>
          <p class="panel-hint">${verb} glowing outer sectors (350–650 AU) opposite the ETNO cluster to hunt Planet Nine.</p>
          <div class="stat-grid">
            <div class="stat-pill"><span class="stat-lbl">Survey Nights</span><span class="stat-num">${rb.budgetRemaining} / ${rb.maxBudget}</span></div>
            <div class="stat-pill"><span class="stat-lbl">Target Status</span><span class="stat-num">${rb.planetNineFound ? 'FOUND!' : 'Scanning'}</span></div>
          </div>
          <div class="telemetry-log">${rb.lastScanMessage}</div>
          ${
            snap.mode === 'guided' && rb.budgetRemaining <= 0 && !rb.planetNineFound
              ? `<button class="primary-btn full-btn" id="btn-bonus-nights">Request +3 Bonus Nights</button>`
              : ''
          }
        </div>
      `;
      document.getElementById('btn-bonus-nights')?.addEventListener('click', () => {
        this.engine.grantBonusSurveyNights();
      });
    }
  }

  private updateLiveReadouts(): void {
    const gw = this.engine.gravityWell;
    const alignPct = document.getElementById('live-align-pct');
    const alignBar = document.getElementById('live-align-bar');
    const massEl = document.getElementById('live-mass');
    const distEl = document.getElementById('live-dist');
    const angEl = document.getElementById('live-ang');

    if (alignPct) {
      alignPct.textContent = `${gw.alignmentScore}%`;
      alignPct.className = gw.alignmentScore >= 85 ? 'txt-green' : 'txt-cyan';
    }
    if (alignBar) {
      alignBar.style.width = `${gw.alignmentScore}%`;
      alignBar.className = `meter-fill ${gw.alignmentScore >= 85 ? 'fill-green' : ''}`;
    }
    if (massEl) massEl.textContent = `${gw.massEarths.toFixed(1)} M⊕`;
    if (distEl) distEl.textContent = `${gw.distanceAu} AU`;
    if (angEl) angEl.textContent = `${gw.angleDeg}°`;
  }

  private bindSandboxPresets(): void {
    document.getElementById('sb-cluster')?.addEventListener('click', () => this.engine.applySandboxPreset('cluster'));
    document.getElementById('sb-random')?.addEventListener('click', () => this.engine.applySandboxPreset('random'));
    document.getElementById('sb-shepherd')?.addEventListener('click', () => this.engine.applySandboxPreset('shepherd'));
    document.getElementById('sb-reset')?.addEventListener('click', () => this.engine.applySandboxPreset('reset'));
  }
}
