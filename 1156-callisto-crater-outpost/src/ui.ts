import {
  GLOSSARY_ENTRIES,
  MODULE_CONFIGS,
  MODULE_ORDER,
  POPUP_EXPLANATIONS,
  SHUTTLE_DESTINATIONS,
  TUTORIAL_STEPS,
} from './data';
import type { GameAudio } from './audio';
import type { OutpostSimulation } from './sim';
import type { GameSnapshot, ModuleType, ShuttleDestinationId } from './types';

export class HUDController {
  private sim: OutpostSimulation;
  private audio: GameAudio;
  private glossaryOpen = false;
  private orbitalDrawerOpen = false;
  private lastPopupId: string | null = null;
  private lastScreen: string | null = null;
  private toastTimeout: number | null = null;

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private hudRoot = document.getElementById('hud-root') as HTMLElement;
  private stormBanner = document.getElementById('storm-banner') as HTMLElement;
  private outageBanner = document.getElementById('outage-banner') as HTMLElement;
  private tutorialCard = document.getElementById('tutorial-card') as HTMLElement;
  private inspectorCard = document.getElementById('inspector-card') as HTMLElement;
  private buildDock = document.getElementById('build-dock') as HTMLElement;
  private orbitalPanel = document.getElementById('orbital-panel') as HTMLElement;
  private orbitalSvgShuttles = document.getElementById('orbital-shuttles-layer') as unknown as SVGGElement;
  private shuttleListEl = document.getElementById('active-shuttles-list') as HTMLElement;
  private popupModal = document.getElementById('popup-modal') as HTMLElement;
  private glossaryModal = document.getElementById('glossary-modal') as HTMLElement;
  private victoryModal = document.getElementById('victory-modal') as HTMLElement;
  private toastEl = document.getElementById('hud-toast') as HTMLElement;

  // Resource readout elements
  private valPower = document.getElementById('val-power') as HTMLElement;
  private valBattery = document.getElementById('val-battery') as HTMLElement;
  private barBattery = document.getElementById('bar-battery') as HTMLElement;
  private valIce = document.getElementById('val-ice') as HTMLElement;
  private valSamples = document.getElementById('val-samples') as HTMLElement;
  private barSamples = document.getElementById('bar-samples') as HTMLElement;
  private valResearch = document.getElementById('val-research') as HTMLElement;
  private barResearch = document.getElementById('bar-research') as HTMLElement;
  private valIntegrity = document.getElementById('val-integrity') as HTMLElement;
  private valDay = document.getElementById('val-day') as HTMLElement;

  // Control buttons
  private btnLockdown = document.getElementById('btn-lockdown') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnOrbitalToggle = document.getElementById('btn-orbital-toggle') as HTMLButtonElement;
  private btnLaunchGanymede = document.getElementById('btn-launch-ganymede') as HTMLButtonElement;
  private btnLaunchEuropa = document.getElementById('btn-launch-europa') as HTMLButtonElement;

  constructor(sim: OutpostSimulation, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;

    this.buildModuleDockButtons();
    this.buildGlossaryList();
    this.bindControls();

    this.sim.on('state', (snap) => this.render(snap));
    this.sim.on('toast', (payload) => this.showToast(payload.text, payload.tone));
    this.render(this.sim.getSnapshot());
  }

  private bindControls(): void {
    const startBtn = document.getElementById('btn-start-mission');
    startBtn?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('select');
      this.sim.startMission();
    });

    // Also allow tapping anywhere on title card backdrop if desired, while keeping button primary
    const titleGlossaryBtn = document.getElementById('btn-title-glossary');
    titleGlossaryBtn?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.openGlossary();
    });

    document.getElementById('btn-speed-0')?.addEventListener('click', () => this.sim.setSpeed(0));
    document.getElementById('btn-speed-1')?.addEventListener('click', () => this.sim.setSpeed(1));
    document.getElementById('btn-speed-2')?.addEventListener('click', () => this.sim.setSpeed(2));

    this.btnLockdown.addEventListener('click', () => this.sim.toggleLockdown());

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.audio.play('select');
      this.openGlossary();
    });

    document.getElementById('btn-close-glossary')?.addEventListener('click', () => {
      this.audio.play('select');
      this.closeGlossary();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Audio';
      this.btnMute.classList.toggle('is-muted', muted);
    });

    this.btnOrbitalToggle.addEventListener('click', () => {
      this.audio.play('select');
      this.orbitalDrawerOpen = !this.orbitalDrawerOpen;
      this.orbitalPanel.classList.toggle('mobile-open', this.orbitalDrawerOpen);
      this.btnOrbitalToggle.classList.toggle('active', this.orbitalDrawerOpen);
    });

    document.getElementById('btn-close-orbital')?.addEventListener('click', () => {
      this.orbitalDrawerOpen = false;
      this.orbitalPanel.classList.remove('mobile-open');
      this.btnOrbitalToggle.classList.remove('active');
    });

    this.btnLaunchGanymede.addEventListener('click', () => this.handleLaunch('ganymede'));
    this.btnLaunchEuropa.addEventListener('click', () => this.handleLaunch('europa'));

    document.getElementById('btn-skip-tutorial')?.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    document.getElementById('btn-dismiss-popup')?.addEventListener('click', () => {
      this.sim.dismissPopup();
    });

    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      this.audio.play('select');
      this.sim.resetWorld('playing');
      this.sim.selectBuild('power');
    });

    // Keyboard shortcuts for desktop comfort
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.glossaryOpen) this.closeGlossary();
        else if (this.sim.getSnapshot().activePopup) this.sim.dismissPopup();
        else this.sim.clearSelection();
      } else if (e.key === ' ' && this.sim.getSnapshot().screen === 'playing' && !this.glossaryOpen && !this.sim.getSnapshot().activePopup) {
        e.preventDefault();
        const cur = this.sim.getSnapshot().speed;
        this.sim.setSpeed(cur === 0 ? 1 : 0);
      }
    });
  }

  private handleLaunch(dest: ShuttleDestinationId): void {
    this.sim.launchShuttle(dest);
  }

  private buildModuleDockButtons(): void {
    this.buildDock.innerHTML = '';
    for (const type of MODULE_ORDER) {
      const cfg = MODULE_CONFIGS[type];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'build-btn';
      btn.dataset.module = type;
      btn.innerHTML = `
        <img class="build-icon" src="assets/sprites/${cfg.spriteKey}.png" alt="${cfg.name}" />
        <span class="build-name">${cfg.shortName}</span>
        <span class="build-cost">${cfg.costIce} Ice</span>
      `;
      btn.addEventListener('click', () => {
        this.sim.selectBuild(type);
      });
      this.buildDock.appendChild(btn);
    }
  }

  private buildGlossaryList(): void {
    const container = document.getElementById('glossary-list');
    if (!container) return;
    container.innerHTML = '';
    for (const entry of GLOSSARY_ENTRIES) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.id = `glossary-term-${entry.id}`;
      card.innerHTML = `
        <div class="glossary-item-head">
          <span class="glossary-term">${entry.term}</span>
          <span class="glossary-cat">${entry.category}</span>
        </div>
        <p class="glossary-def">${entry.plainDefinition}</p>
        <p class="glossary-link"><strong>Real-World Mission Link:</strong> ${entry.realWorldLink}</p>
      `;
      container.appendChild(card);
    }
  }

  openGlossary(focusTermId?: string): void {
    this.glossaryOpen = true;
    this.glossaryModal.classList.remove('hidden');
    if (this.sim.getSnapshot().screen === 'playing') {
      this.sim.setModalPaused(true);
    }
    if (focusTermId) {
      const el = document.getElementById(`glossary-term-${focusTermId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('highlight-pulse');
        window.setTimeout(() => el.classList.remove('highlight-pulse'), 1400);
      }
    }
  }

  closeGlossary(): void {
    this.glossaryOpen = false;
    this.glossaryModal.classList.add('hidden');
    if (this.sim.getSnapshot().screen === 'playing') {
      this.sim.setModalPaused(false);
    }
  }

  private showToast(text: string, tone: 'info' | 'good' | 'warn' | 'alert'): void {
    this.toastEl.textContent = text;
    this.toastEl.className = `hud-toast visible tone-${tone}`;
    if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
    }, 3600);
  }

  private render(snap: GameSnapshot): void {
    // 1. Screen visibility
    if (this.lastScreen !== snap.screen) {
      this.lastScreen = snap.screen;
      this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
      this.hudRoot.classList.toggle('hidden', snap.screen !== 'playing');
      this.victoryModal.classList.toggle('hidden', snap.screen !== 'gameover');
      if (snap.screen === 'gameover') {
        this.renderVictorySummary(snap);
      }
    }

    if (snap.screen !== 'playing') return;

    // 2. Top Resource Bar
    const netPrefix = snap.netPower >= 0 ? '+' : '';
    this.valPower.textContent = `${netPrefix}${snap.netPower.toFixed(1)}/s`;
    this.valPower.className =
      snap.netPower > 0.2 ? 'res-val good' : snap.netPower >= -0.05 ? 'res-val warn' : 'res-val alert';

    const batPct = snap.maxBattery > 0 ? Math.round((snap.battery / snap.maxBattery) * 100) : 0;
    this.valBattery.textContent = `${Math.round(snap.battery)}/${snap.maxBattery}`;
    this.barBattery.style.width = `${batPct}%`;
    this.barBattery.className = `res-bar-fill ${batPct <= 15 ? 'alert' : batPct <= 40 ? 'warn' : 'cyan'}`;

    this.valIce.textContent = `${Math.floor(snap.ice)}`;

    const samplePct = Math.min(100, Math.round(snap.sampleBuffer));
    this.valSamples.textContent = `${samplePct}%`;
    this.barSamples.style.width = `${samplePct}%`;

    const resPct = Math.min(100, Math.round(snap.research));
    this.valResearch.textContent = `${resPct}%`;
    this.barResearch.style.width = `${resPct}%`;

    this.valIntegrity.textContent = `${Math.round(snap.integrity)}%`;
    this.valDay.textContent = `SOL ${snap.missionDays}`;

    // Speed buttons
    document.getElementById('btn-speed-0')?.classList.toggle('active', snap.speed === 0);
    document.getElementById('btn-speed-1')?.classList.toggle('active', snap.speed === 1);
    document.getElementById('btn-speed-2')?.classList.toggle('active', snap.speed === 2);

    // Lockdown button
    this.btnLockdown.classList.toggle('active', snap.lockdownActive);
    this.btnLockdown.classList.toggle('storm-pulse', snap.stormPhase !== 'calm' && !snap.lockdownActive);
    this.btnLockdown.textContent = snap.lockdownActive ? 'Lockdown: ON' : 'Lockdown: OFF';

    // Mute label sync
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'Muted' : 'Audio';
    this.btnMute.classList.toggle('is-muted', muted);

    // 3. Storm & Power Outage Banners
    if (snap.stormPhase === 'warning') {
      this.stormBanner.classList.remove('hidden');
      this.stormBanner.className = 'alert-banner warn';
      this.stormBanner.innerHTML = `<strong>SOLAR PARTICLE STORM IN ${Math.ceil(snap.stormTimerSec)}s</strong> — Prepare Battery Reserve & toggle Radiation Lockdown!`;
    } else if (snap.stormPhase === 'storm') {
      this.stormBanner.classList.remove('hidden');
      this.stormBanner.className = snap.lockdownActive ? 'alert-banner shielded' : 'alert-banner alert';
      this.stormBanner.innerHTML = snap.lockdownActive
        ? `<strong>SOLAR STORM ACTIVE (${Math.ceil(snap.stormTimerSec)}s)</strong> — Radiation Lockdown shielding outpost (${snap.shieldRating}% Shield).`
        : `<strong>SOLAR STORM ACTIVE (${Math.ceil(snap.stormTimerSec)}s)</strong> — Activate Radiation Lockdown to protect integrity!`;
    } else {
      this.stormBanner.classList.add('hidden');
    }

    if (snap.powerOutage) {
      this.outageBanner.classList.remove('hidden');
    } else {
      this.outageBanner.classList.add('hidden');
    }

    // 4. Tutorial Banner
    if (snap.tutorialActive && TUTORIAL_STEPS[snap.tutorialStepIndex]) {
      const step = TUTORIAL_STEPS[snap.tutorialStepIndex];
      this.tutorialCard.classList.remove('hidden');
      (document.getElementById('tutorial-title') as HTMLElement).textContent = step.title;
      (document.getElementById('tutorial-body') as HTMLElement).textContent = step.instruction;
      (document.getElementById('tutorial-tip') as HTMLElement).textContent = step.tip;
    } else {
      this.tutorialCard.classList.add('hidden');
    }

    // 5. Build Dock states
    const buttons = this.buildDock.querySelectorAll<HTMLButtonElement>('.build-btn');
    const highlightMod =
      snap.tutorialActive && TUTORIAL_STEPS[snap.tutorialStepIndex]
        ? TUTORIAL_STEPS[snap.tutorialStepIndex].highlightModule
        : undefined;

    buttons.forEach((btn) => {
      const type = btn.dataset.module as ModuleType;
      const cfg = MODULE_CONFIGS[type];
      btn.classList.toggle('selected', snap.selectedBuild === type);
      btn.classList.toggle('cant-afford', snap.ice < cfg.costIce);
      btn.classList.toggle('tutorial-glow', highlightMod === type && snap.selectedBuild !== type);
    });

    // 6. Contextual Tile / Module Inspector
    this.renderInspector(snap);

    // 7. Jovian Orbital Map & Shuttle Buttons
    this.renderOrbitalPanel(snap);

    // 8. Automated Pop-Up Explanation Modal
    if (snap.activePopup !== this.lastPopupId) {
      this.lastPopupId = snap.activePopup;
      if (snap.activePopup) {
        this.renderPopupModal(snap.activePopup);
        this.popupModal.classList.remove('hidden');
      } else {
        this.popupModal.classList.add('hidden');
      }
    }
  }

  private renderInspector(snap: GameSnapshot): void {
    if (!snap.selectedTile) {
      this.inspectorCard.classList.add('hidden');
      return;
    }
    const tile = snap.tiles[snap.selectedTile.row * snap.cols + snap.selectedTile.col];
    if (!tile) {
      this.inspectorCard.classList.add('hidden');
      return;
    }

    const mod = tile.moduleId ? snap.modules.find((m) => m.id === tile.moduleId) : undefined;
    this.inspectorCard.classList.remove('hidden');

    const terrainLabel =
      tile.terrain === 'ice_rim'
        ? 'Valhalla Ice Rim (+50% Drill)'
        : tile.terrain === 'ridge'
          ? 'High Crater Ridge (+25% Power/Lab)'
          : tile.terrain === 'pit'
            ? 'Deep Crater Pit (Unbuildable)'
            : 'Crater Basin Floor (Standard)';

    if (!mod) {
      this.inspectorCard.innerHTML = `
        <div class="insp-head">
          <span class="insp-title">${terrainLabel}</span>
          <button type="button" class="insp-close" id="btn-insp-close">✕</button>
        </div>
        <p class="insp-desc">${
          tile.terrain === 'pit'
            ? 'Steep impact floor—site modules on surrounding crater terraces instead.'
            : 'Open Callisto site. Choose a module from the dock below and tap here to build.'
        }</p>
      `;
      document.getElementById('btn-insp-close')?.addEventListener('click', () => this.sim.clearSelection());
      return;
    }

    const cfg = MODULE_CONFIGS[mod.type];
    const canUpgrade = mod.level < 2 && snap.ice >= cfg.upgradeCostIce;
    this.inspectorCard.innerHTML = `
      <div class="insp-head">
        <span class="insp-title">${cfg.name} <span class="lvl-pill">LVL ${mod.level}</span></span>
        <button type="button" class="insp-close" id="btn-insp-close">✕</button>
      </div>
      <div class="insp-terrain">${terrainLabel}</div>
      <p class="insp-desc">${cfg.summary}</p>
      <div class="insp-actions">
        ${
          mod.level < 2
            ? `<button type="button" class="btn-small primary" id="btn-insp-upgrade" ${canUpgrade ? '' : 'disabled'}>Upgrade (${cfg.upgradeCostIce} Ice)</button>`
            : `<span class="max-pill">MAX LEVEL</span>`
        }
        ${
          mod.type !== 'hub'
            ? `<button type="button" class="btn-small danger" id="btn-insp-salvage">Salvage (+${Math.round(cfg.costIce * 0.5)} Ice)</button>`
            : ''
        }
      </div>
    `;

    document.getElementById('btn-insp-close')?.addEventListener('click', () => this.sim.clearSelection());
    document.getElementById('btn-insp-upgrade')?.addEventListener('click', () => this.sim.upgradeModule(mod.id));
    document.getElementById('btn-insp-salvage')?.addEventListener('click', () => this.sim.demolishModule(mod.id));
  }

  private renderOrbitalPanel(snap: GameSnapshot): void {
    const pads = snap.modules.filter((m) => m.type === 'pad');
    const busyCount = snap.shuttles.length;
    const freePads = Math.max(0, pads.length - busyCount);

    const gan = SHUTTLE_DESTINATIONS.ganymede;
    const eur = SHUTTLE_DESTINATIONS.europa;

    this.btnLaunchGanymede.disabled = freePads === 0 || snap.ice < gan.fuelCostIce || snap.powerOutage;
    this.btnLaunchEuropa.disabled = freePads === 0 || snap.ice < eur.fuelCostIce || snap.powerOutage;

    const padStatusEl = document.getElementById('orbital-pad-status');
    if (padStatusEl) {
      if (pads.length === 0) {
        padStatusEl.textContent = 'Build a Shuttle Pad to launch';
      } else {
        padStatusEl.textContent = `${freePads}/${pads.length} Shuttle Pad${pads.length > 1 ? 's' : ''} Ready`;
      }
    }

    // Update live shuttle positions on the Jovian SVG map (Jupiter at x=30, y=56; Callisto at x=216, y=56)
    let svgMarkup = '';
    for (const sh of snap.shuttles) {
      const frac = Math.min(1, sh.elapsedSec / sh.durationSec);
      const targetX = sh.destination === 'europa' ? 104 : 154;
      const callistoX = 216;
      let curX = callistoX;
      if (frac < 0.45) {
        const p = frac / 0.45;
        curX = callistoX + (targetX - callistoX) * p;
      } else if (frac < 0.55) {
        curX = targetX;
      } else {
        const p = (frac - 0.55) / 0.45;
        curX = targetX + (callistoX - targetX) * p;
      }
      const arcY = 56 - Math.sin(frac * Math.PI) * (sh.destination === 'europa' ? 24 : 16);
      const color = sh.destination === 'europa' ? '#ffd166' : '#4be1ff';
      svgMarkup += `<circle cx="${curX.toFixed(1)}" cy="${arcY.toFixed(1)}" r="4.5" fill="${color}" stroke="#07111f" stroke-width="1.5" />`;
    }
    this.orbitalSvgShuttles.innerHTML = svgMarkup;

    // Active flights list
    if (snap.shuttles.length === 0) {
      this.shuttleListEl.innerHTML = `<div class="shuttle-empty">No shuttles currently in transit.</div>`;
    } else {
      this.shuttleListEl.innerHTML = snap.shuttles
        .map((sh) => {
          const pct = Math.min(100, Math.round((sh.elapsedSec / sh.durationSec) * 100));
          const name = SHUTTLE_DESTINATIONS[sh.destination].name;
          return `
            <div class="shuttle-row">
              <span>${name} (${sh.phase})</span>
              <span>${pct}%</span>
            </div>
          `;
        })
        .join('');
    }
  }

  private renderPopupModal(id: keyof typeof POPUP_EXPLANATIONS): void {
    const content = POPUP_EXPLANATIONS[id];
    (document.getElementById('popup-badge') as HTMLElement).textContent = content.badge;
    (document.getElementById('popup-title') as HTMLElement).textContent = content.title;
    (document.getElementById('popup-body') as HTMLElement).textContent = content.body;
    (document.getElementById('popup-realworld') as HTMLElement).textContent = content.realWorldTip;

    const termsWrap = document.getElementById('popup-terms') as HTMLElement;
    termsWrap.innerHTML = '';
    for (const termId of content.terms) {
      const entry = GLOSSARY_ENTRIES.find((g) => g.id === termId);
      if (!entry) continue;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'term-chip';
      chip.textContent = `Define: ${entry.term}`;
      chip.addEventListener('click', () => {
        this.audio.play('select');
        this.openGlossary(entry.id);
      });
      termsWrap.appendChild(chip);
    }
  }

  private renderVictorySummary(snap: GameSnapshot): void {
    const s = snap.stats;
    const grade =
      s.outageSeconds < 3 && s.shuttlesEuropa >= 1
        ? 'A+ Master Mission Planner'
        : s.outageSeconds < 12
          ? 'A Outer-System Engineer'
          : 'B+ Jovian Pioneer';

    const grid = document.getElementById('victory-stats');
    if (grid) {
      grid.innerHTML = `
        <div class="v-stat"><span>Mission Grade</span><strong>${grade}</strong></div>
        <div class="v-stat"><span>Mission Duration</span><strong>Sol ${s.missionDays}</strong></div>
        <div class="v-stat"><span>Modules Built</span><strong>${s.modulesBuilt} (${s.modulesUpgraded} Upgraded)</strong></div>
        <div class="v-stat"><span>Shuttles Completed</span><strong>${s.shuttlesGanymede} Ganymede · ${s.shuttlesEuropa} Europa</strong></div>
        <div class="v-stat"><span>Sample Uploads</span><strong>${s.sampleUploads} Data Bursts</strong></div>
        <div class="v-stat"><span>Solar Storms Weathered</span><strong>${s.stormsSurvived}</strong></div>
      `;
    }
  }
}
