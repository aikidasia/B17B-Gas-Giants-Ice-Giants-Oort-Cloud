import {
  BREAKTHROUGHS,
  CONCEPTS,
  PROBES,
  PROBE_BY_ID,
  TUTORIAL_STEPS,
  WORLD_ORDER,
  WORLDS,
} from './data';
import {
  getHabitabilityIndex,
  getRankedWorlds,
  getStarRating,
  REPAIR_COST,
} from './simulation';
import type { ConceptId, GameState, ProbeTypeId, WorldId } from './types';

export interface UIActions {
  onStartNew: (skipTutorial?: boolean) => void;
  onContinueSaved: () => void;
  onSelectWorld: (id: WorldId) => void;
  onDeployProbe: (worldId: WorldId, probeId: ProbeTypeId) => void;
  onRepairProbe: (worldId: WorldId, probeUid: string) => void;
  onPublishBreakthrough: (worldId: WorldId, btId: string) => void;
  onAdvanceYear: () => void;
  onCloseReport: () => void;
  onTutorialStep: (delta: number) => void;
  onCloseTutorial: () => void;
  onOpenTutorial: () => void;
  onOpenConcept: (id: ConceptId) => void;
  onCloseConcept: () => void;
  onToggleGlossary: (open: boolean) => void;
  onToggleMute: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class GameUI {
  private root: HTMLElement;
  private actions: UIActions;

  constructor(root: HTMLElement, actions: UIActions) {
    this.root = root;
    this.actions = actions;
    this.root.addEventListener('click', (e) => this.handleClick(e));
  }

  private handleClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const actionEl = target.closest('[data-action]') as HTMLElement | null;
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    if (!action) return;

    switch (action) {
      case 'start-new':
        this.actions.onStartNew(false);
        break;
      case 'continue-saved':
        this.actions.onContinueSaved();
        break;
      case 'select-world': {
        const wid = actionEl.dataset.world as WorldId | undefined;
        if (wid) this.actions.onSelectWorld(wid);
        break;
      }
      case 'deploy-probe': {
        const wid = actionEl.dataset.world as WorldId | undefined;
        const pid = actionEl.dataset.probe as ProbeTypeId | undefined;
        if (wid && pid) this.actions.onDeployProbe(wid, pid);
        break;
      }
      case 'repair-probe': {
        const wid = actionEl.dataset.world as WorldId | undefined;
        const uid = actionEl.dataset.uid;
        if (wid && uid) this.actions.onRepairProbe(wid, uid);
        break;
      }
      case 'publish-bt': {
        const wid = actionEl.dataset.world as WorldId | undefined;
        const btid = actionEl.dataset.bt;
        if (wid && btid) this.actions.onPublishBreakthrough(wid, btid);
        break;
      }
      case 'advance-year':
        this.actions.onAdvanceYear();
        break;
      case 'close-report':
        this.actions.onCloseReport();
        break;
      case 'tutorial-next':
        this.actions.onTutorialStep(1);
        break;
      case 'tutorial-prev':
        this.actions.onTutorialStep(-1);
        break;
      case 'tutorial-close':
        this.actions.onCloseTutorial();
        break;
      case 'open-tutorial':
        this.actions.onOpenTutorial();
        break;
      case 'open-concept': {
        const cid = actionEl.dataset.concept as ConceptId | undefined;
        if (cid) this.actions.onOpenConcept(cid);
        break;
      }
      case 'close-concept':
        this.actions.onCloseConcept();
        break;
      case 'open-glossary':
        this.actions.onToggleGlossary(true);
        break;
      case 'close-glossary':
        this.actions.onToggleGlossary(false);
        break;
      case 'toggle-mute':
        this.actions.onToggleMute();
        break;
      case 'play-again':
        this.actions.onStartNew(true);
        break;
    }
  }

  public render(state: GameState): void {
    if (state.screen === 'title') {
      this.root.innerHTML = this.renderTitle(state);
      return;
    }

    if (state.screen === 'gameover') {
      this.root.innerHTML = this.renderGameOverModal(state);
      return;
    }

    if (state.activeConceptPopup) {
      this.root.innerHTML = this.renderConceptModal(state.activeConceptPopup);
      return;
    }

    if (state.yearReport) {
      this.root.innerHTML = this.renderYearReportModal(state);
      return;
    }

    if (state.glossaryOpen) {
      this.root.innerHTML = this.renderGlossaryModal();
      return;
    }

    const parts: string[] = [this.renderGameplay(state)];
    if (state.toastText) {
      parts.push(`<div class="toast-banner">${escapeHtml(state.toastText)}</div>`);
    }
    this.root.innerHTML = parts.join('');
  }

  private renderTitle(state: GameState): string {
    const continueBtn = state.hasSavedCampaign
      ? `<button class="btn-secondary" data-action="continue-saved">Continue Campaign</button>`
      : '';
    const bestBadge =
      state.bestScore > 0
        ? `<div class="title-best">Best Discovery Score: ${state.bestScore.toLocaleString()}</div>`
        : '';

    return `
      <div class="title-overlay">
        <div class="title-badge">20-Year Solar System Astrobiology Strategy</div>
        <h1 class="title-heading">Cosmic Habitability Matrix</h1>
        <p class="title-subtitle">
          Act as Chief Astrobiology Strategist! Allocate your 20-year budget across Mars, Europa,
          Enceladus, Titan, and Venus Clouds to uncover the best home for alien microbes.
        </p>
        <div class="title-pillars">
          <div class="pillar-chip"><span class="pillar-dot solvent"></span>Liquid Solvent</div>
          <div class="pillar-chip"><span class="pillar-dot chnops"></span>CHNOPS Chemistry</div>
          <div class="pillar-chip"><span class="pillar-dot energy"></span>Energy Gradients</div>
        </div>
        <div class="title-actions">
          <button class="btn-primary" id="start-btn" data-action="start-new">Launch Program</button>
          ${continueBtn}
        </div>
        ${bestBadge}
      </div>
    `;
  }

  private renderGameplay(state: GameState): string {
    const ranked = getRankedWorlds(state);
    const rankMap = new Map<WorldId, number>();
    ranked.forEach((w, idx) => rankMap.set(w.id, idx + 1));

    const worldCards = WORLD_ORDER.map((id) => {
      const cfg = WORLDS[id];
      const ws = state.worlds[id];
      const isSelected = state.selectedWorldId === id;
      const rank = rankMap.get(id) ?? 5;
      const habIndex = getHabitabilityIndex(ws);
      const hasReadyBt = ws.readyBreakthroughs.length > 0;
      const hasDamaged = ws.probes.some((p) => p.status === 'damaged');
      const accessClass =
        cfg.accessDifficulty === 'Easy'
          ? 'access-easy'
          : cfg.accessDifficulty === 'Medium'
            ? 'access-medium'
            : 'access-hard';

      const probeChips =
        ws.probes.length === 0
          ? `<span class="probe-chip none">No probes yet</span>`
          : ws.probes
              .map((p) => {
                const pCfg = PROBE_BY_ID[p.typeId];
                const shortName = id === 'venus' && pCfg.venusName ? 'Aerobot' : pCfg.name.split(' ')[0];
                if (p.status === 'transit') {
                  return `<span class="probe-chip transit">${escapeHtml(shortName)} (${p.transitRemaining}y)</span>`;
                }
                if (p.status === 'damaged') {
                  return `<span class="probe-chip damaged">${escapeHtml(shortName)} !</span>`;
                }
                return `<span class="probe-chip">${escapeHtml(shortName)} ✓</span>`;
              })
              .join('');

      const alertBadge = hasReadyBt
        ? `<span class="world-alert-dot ready">Publish!</span>`
        : hasDamaged
          ? `<span class="world-alert-dot hazard">Hazard!</span>`
          : '';

      return `
        <div class="world-card ${isSelected ? 'selected' : ''} ${hasReadyBt ? 'has-breakthrough' : ''} ${hasDamaged ? 'has-hazard' : ''}"
             data-action="select-world" data-world="${id}" role="button" tabindex="0">
          <div class="world-top">
            <div class="world-sprite-wrap">
              <span class="world-rank-badge">#${rank}</span>
              ${alertBadge}
              <img class="world-sprite" src="${cfg.spritePath}" alt="${cfg.name}" />
            </div>
            <div class="world-name">${escapeHtml(cfg.name)}</div>
            <span class="world-access ${accessClass}">${cfg.accessDifficulty} · ${cfg.transitYears}y</span>
          </div>

          <div class="meters-stack">
            <div class="meter-row">
              <div class="meter-label-row">
                <span>Solvent</span>
                <span class="meter-num">${ws.discovered.solvent}</span>
              </div>
              <div class="meter-track"><div class="meter-fill solvent" style="width:${ws.discovered.solvent}%"></div></div>
            </div>
            <div class="meter-row">
              <div class="meter-label-row">
                <span>CHNOPS</span>
                <span class="meter-num">${ws.discovered.chnops}</span>
              </div>
              <div class="meter-track"><div class="meter-fill chnops" style="width:${ws.discovered.chnops}%"></div></div>
            </div>
            <div class="meter-row">
              <div class="meter-label-row">
                <span>Energy</span>
                <span class="meter-num">${ws.discovered.energy}</span>
              </div>
              <div class="meter-track"><div class="meter-fill energy" style="width:${ws.discovered.energy}%"></div></div>
            </div>
          </div>

          <div class="world-highlights">
            <div class="wh-note">${escapeHtml(cfg.solventNote)}</div>
            <div class="wh-pro">+ ${escapeHtml(cfg.pros[0])}</div>
            <div class="wh-con">- ${escapeHtml(cfg.cons[0])}</div>
          </div>

          <div class="world-meta-footer">
            <div class="confidence-row">
              <span>Index ${habIndex} · Data</span>
              <span class="confidence-val">${ws.confidence}%</span>
            </div>
            <div class="probes-mini-row">${probeChips}</div>
          </div>
        </div>
      `;
    }).join('');

    const advanceLabel = state.year >= state.maxYears ? 'Finish Year 20' : `Next Year (${state.year + 1})`;

    return `
      <div class="game-shell">
        <header class="top-hud">
          <div class="hud-stats">
            <div class="stat-pill">
              <span class="stat-label">Year</span>
              <span class="stat-value year">${state.year}/${state.maxYears}</span>
            </div>
            <div class="stat-pill">
              <span class="stat-label">Budget</span>
              <span class="stat-value budget">$${state.budget}M</span>
            </div>
            <div class="stat-pill">
              <span class="stat-label">Rep</span>
              <span class="stat-value rep">${state.reputation}/100</span>
            </div>
            <div class="stat-pill">
              <span class="stat-label">Score</span>
              <span class="stat-value score">${state.score}</span>
            </div>
          </div>

          <div class="hud-actions">
            <button class="icon-btn" data-action="open-glossary" title="Astrobiology Glossary">ABC</button>
            <button class="icon-btn" data-action="open-tutorial" title="Mission Guide">?</button>
            <button class="icon-btn" data-action="toggle-mute" title="Toggle Sound">${state.muted ? 'Muted' : 'Audio'}</button>
            <button class="advance-btn" data-action="advance-year">${advanceLabel}</button>
          </div>
        </header>

        ${state.tutorialOpen ? this.renderTutorialBanner(state) : ''}

        <main class="main-workspace">
          <section class="matrix-panel">
            <div class="matrix-header">
              <span class="matrix-title">Five-World Habitability Matrix</span>
              <div class="legend-row">
                <span class="legend-item" data-action="open-concept" data-concept="solvent"><span class="pillar-dot solvent"></span>Solvent?</span>
                <span class="legend-item" data-action="open-concept" data-concept="chnops"><span class="pillar-dot chnops"></span>CHNOPS?</span>
                <span class="legend-item" data-action="open-concept" data-concept="energy_gradient"><span class="pillar-dot energy"></span>Energy?</span>
              </div>
            </div>
            <div class="worlds-grid">${worldCards}</div>
          </section>

          <aside class="control-panel">
            ${this.renderControlPanel(state)}
          </aside>
        </main>
      </div>
    `;
  }

  private renderControlPanel(state: GameState): string {
    const id = state.selectedWorldId;
    const cfg = WORLDS[id];
    const ws = state.worlds[id];

    const readyBtHtml = ws.readyBreakthroughs
      .map((btId) => {
        const bt = BREAKTHROUGHS.find((b) => b.id === btId);
        if (!bt) return '';
        return `
          <div class="breakthrough-card">
            <div class="bt-title">Breakthrough Ready: ${escapeHtml(bt.title)}</div>
            <div class="bt-desc">${escapeHtml(bt.summary)}</div>
            <button class="btn-emerald" data-action="publish-bt" data-world="${id}" data-bt="${bt.id}">
              Publish (+${bt.repReward} Rep, +$${bt.budgetBonus}M)
            </button>
          </div>
        `;
      })
      .join('');

    const activeProbesHtml =
      ws.probes.length === 0
        ? `<div class="probe-desc">No missions at ${escapeHtml(cfg.name)} yet. Propose a probe below to start gathering real data!</div>`
        : ws.probes
            .map((p) => {
              const pCfg = PROBE_BY_ID[p.typeId];
              const name = id === 'venus' && pCfg.venusName ? pCfg.venusName : pCfg.name;
              const statusText =
                p.status === 'transit'
                  ? `In Transit · ${p.transitRemaining} yr${p.transitRemaining > 1 ? 's' : ''}`
                  : p.status === 'damaged'
                    ? `Safe-Mode (${p.damagedYears}y)`
                    : 'Collecting Data';
              const repairBtn =
                p.status === 'damaged'
                  ? `<button class="btn-amber" data-action="repair-probe" data-world="${id}" data-uid="${p.uid}" ${state.budget < REPAIR_COST ? 'disabled' : ''}>Repair $${REPAIR_COST}M</button>`
                  : '';
              return `
                <div class="active-probe-row ${p.status === 'damaged' ? 'damaged' : ''}">
                  <div>
                    <div class="probe-name">${escapeHtml(name)}</div>
                    <div class="probe-status-tag ${p.status}">${statusText}</div>
                  </div>
                  ${repairBtn}
                </div>
              `;
            })
            .join('');

    const probeShopHtml = PROBES.map((p) => {
      const displayName = id === 'venus' && p.venusName ? p.venusName : p.name;
      const locked = state.reputation < p.repRequired;
      const canAfford = state.budget >= p.cost;
      const atMax = ws.probes.length >= 4;
      const isBonus = p.bonusWorlds.includes(id);

      let btnLabel = 'Launch';
      if (locked) btnLabel = `Rep ${p.repRequired}`;
      else if (atMax) btnLabel = 'Full (4/4)';
      else if (!canAfford) btnLabel = `$${p.cost}M`;

      return `
        <div class="probe-item ${locked ? 'locked' : ''}">
          <div class="probe-item-top">
            <span class="probe-name">${escapeHtml(displayName)}</span>
            <span class="probe-cost">$${p.cost}M</span>
          </div>
          <div class="probe-desc">${escapeHtml(p.description)}</div>
          <div class="probe-item-bottom">
            <div class="probe-tags">
              <span class="mini-tag">+${p.confidencePerYear}%/yr</span>
              <span class="mini-tag">${escapeHtml(p.shortTag)}</span>
              ${isBonus ? `<span class="mini-tag bonus">★ Ideal Here</span>` : ''}
            </div>
            <button class="deploy-btn"
                    data-action="deploy-probe"
                    data-world="${id}"
                    data-probe="${p.id}"
                    ${locked || !canAfford || atMax ? 'disabled' : ''}>
              ${btnLabel}
            </button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="control-header">
        <img class="control-planet-img" src="${cfg.spritePath}" alt="${cfg.name}" />
        <div class="control-title-wrap">
          <div class="control-world-name">${escapeHtml(cfg.name)}</div>
          <div class="control-world-sub">${escapeHtml(cfg.subtitle)} · Transit ${cfg.transitYears} yr${cfg.transitYears > 1 ? 's' : ''}</div>
        </div>
      </div>

      ${readyBtHtml}

      <div class="pros-cons-grid">
        <div class="pc-box pro">
          <div class="pc-title">Strengths</div>
          <ul class="pc-list">${cfg.pros.map((p) => `<li>+ ${escapeHtml(p)}</li>`).join('')}</ul>
        </div>
        <div class="pc-box con">
          <div class="pc-title">Challenges</div>
          <ul class="pc-list">${cfg.cons.map((c) => `<li>- ${escapeHtml(c)}</li>`).join('')}</ul>
        </div>
      </div>

      <div>
        <div class="section-heading">Active Missions (${ws.probes.length}/4)</div>
        <div class="active-probes-list">${activeProbesHtml}</div>
      </div>

      <div>
        <div class="section-heading">Propose & Launch Instrument</div>
        <div class="probe-shop-list">${probeShopHtml}</div>
      </div>
    `;
  }

  private renderTutorialBanner(state: GameState): string {
    const step = TUTORIAL_STEPS[state.tutorialStep] ?? TUTORIAL_STEPS[0];
    const isFirst = state.tutorialStep === 0;
    const isLast = state.tutorialStep === TUTORIAL_STEPS.length - 1;
    const dots = TUTORIAL_STEPS.map(
      (_, i) => `<span class="step-dot ${i === state.tutorialStep ? 'active' : ''}"></span>`
    ).join('');

    return `
      <section class="tutorial-bar" aria-label="Interactive Tutorial">
        <div class="tutorial-bar-text">
          <div class="tutorial-bar-head">
            <span class="tutorial-kicker">${escapeHtml(step.kicker)}</span>
            <strong class="tutorial-bar-title">${escapeHtml(step.title)}</strong>
          </div>
          <p class="tutorial-bar-body">${escapeHtml(step.body)} <span class="tutorial-bar-tip">Tip: ${escapeHtml(step.tip)}</span></p>
        </div>
        <div class="tutorial-bar-controls">
          <div class="step-dots">${dots}</div>
          <button class="btn-secondary tut-btn" data-action="tutorial-close">Skip</button>
          ${!isFirst ? `<button class="btn-secondary tut-btn" data-action="tutorial-prev">Back</button>` : ''}
          ${
            isLast
              ? `<button class="btn-primary tut-btn" data-action="tutorial-close">Done</button>`
              : `<button class="btn-primary tut-btn" data-action="tutorial-next">Next</button>`
          }
        </div>
      </section>
    `;
  }

  private renderConceptModal(conceptId: ConceptId): string {
    const c = CONCEPTS[conceptId];
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-kicker">Astrobiology Concept Unlocked</div>
          <h2 class="modal-title">${escapeHtml(c.term)}</h2>
          <div class="modal-body">
            <p>${escapeHtml(c.plainDefinition)}</p>
            <div class="modal-highlight"><strong>Why It Matters:</strong> ${escapeHtml(c.whyItMatters)}</div>
            <div class="modal-highlight good"><strong>Real-World Science:</strong> ${escapeHtml(c.realWorldExample)}</div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" data-action="open-glossary">Open Full Glossary</button>
            <button class="btn-primary" data-action="close-concept">Got It!</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderYearReportModal(state: GameState): string {
    const r = state.yearReport;
    if (!r) return '';

    const arrivalsHtml =
      r.arrivals.length > 0
        ? `<div class="modal-highlight"><strong>Mission Updates:</strong><br/>${r.arrivals.map(escapeHtml).join('<br/>')}</div>`
        : '';

    const dataHtml =
      r.dataHighlights.length > 0
        ? `<div class="modal-highlight"><strong>Telemetry & Matrix Updates:</strong><br/>${r.dataHighlights.map(escapeHtml).join('<br/>')}</div>`
        : `<div class="modal-highlight">No probes collected data yet this year. Launch probes or wait for in-transit spacecraft to arrive!</div>`;

    const btHtml =
      r.newBreakthroughs.length > 0
        ? `<div class="modal-highlight good"><strong>Peer-Review Breakthroughs Ready!</strong><br/>${r.newBreakthroughs.map(escapeHtml).join('<br/>')}</div>`
        : '';

    const hazardHtml =
      r.hazards.length > 0
        ? `<div class="modal-highlight warn"><strong>Environmental Hazard Alert!</strong><br/>${r.hazards.map(escapeHtml).join('<br/>')}</div>`
        : '';

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-kicker">Annual Data Review Report</div>
          <h2 class="modal-title">Year ${r.yearCompleted} Complete → Entering Year ${state.year}</h2>
          <div class="modal-body">
            ${arrivalsHtml}
            ${dataHtml}
            ${btHtml}
            ${hazardHtml}
            <div class="modal-highlight">
              <strong>Year ${state.year} Approved Budget:</strong> $${r.nextBudget}M
              (Agency Reputation: ${state.reputation}/100)
            </div>
          </div>
          <div class="modal-footer">
            <span></span>
            <button class="btn-primary" data-action="close-report">Continue to Year ${state.year}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderGlossaryModal(): string {
    const cards = Object.values(CONCEPTS)
      .map(
        (c) => `
        <div class="glossary-card">
          <div class="glossary-term">${escapeHtml(c.term)}</div>
          <div>${escapeHtml(c.plainDefinition)}</div>
          <div class="glossary-realworld">Real-World Link: ${escapeHtml(c.realWorldExample)}</div>
        </div>
      `
      )
      .join('');

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-kicker">K-12 Astrobiology Field Guide</div>
          <h2 class="modal-title">Science Glossary</h2>
          <div class="modal-body">
            <div class="glossary-grid">${cards}</div>
          </div>
          <div class="modal-footer">
            <span></span>
            <button class="btn-primary" data-action="close-glossary">Close Glossary</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderGameOverModal(state: GameState): string {
    const ranked = getRankedWorlds(state);
    const { stars, rankTitle } = getStarRating(state.score);
    const starText = '★'.repeat(stars) + '☆'.repeat(5 - stars);

    const rows = ranked
      .map((ws, idx) => {
        const cfg = WORLDS[ws.id];
        return `
          <div class="ranking-row">
            <div class="ranking-pos">#${idx + 1}</div>
            <img class="ranking-img" src="${cfg.spritePath}" alt="${cfg.name}" />
            <div class="ranking-info">
              <div class="ranking-name">${escapeHtml(cfg.name)}</div>
              <div class="ranking-sub">
                Solvent ${ws.discovered.solvent} · CHNOPS ${ws.discovered.chnops} · Energy ${ws.discovered.energy} · Data ${ws.confidence}%
              </div>
            </div>
            <div class="ranking-score">${getHabitabilityIndex(ws)}</div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-kicker">20-Year Astrobiology Program Complete</div>
          <h2 class="modal-title">${escapeHtml(rankTitle)} · ${starText}</h2>
          <div class="modal-body">
            <div class="modal-highlight good">
              <strong>Final Discovery Score:</strong> ${state.score.toLocaleString()} (Best: ${state.bestScore.toLocaleString()})<br/>
              <strong>Breakthroughs Published:</strong> ${state.totalBreakthroughs}/10 ·
              <strong>Probes Launched:</strong> ${state.totalProbesLaunched} ·
              <strong>Agency Reputation:</strong> ${state.reputation}/100
            </div>
            <div class="section-heading">Final Solar System Habitability Ranking</div>
            <div class="ranking-list">${rows}</div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" data-action="open-glossary">Review Glossary</button>
            <button class="btn-primary" data-action="play-again">Start New 20-Year Program</button>
          </div>
        </div>
      </div>
    `;
  }
}
