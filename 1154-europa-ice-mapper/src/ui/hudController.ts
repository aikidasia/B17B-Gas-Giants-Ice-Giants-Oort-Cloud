import { EDU_POPUPS, UPGRADE_DEFS } from '../data/missionData';
import { OrbitalScene } from '../scenes/OrbitalScene';
import { AudioSystem } from '../systems/audioSystem';
import { clearMissionRun } from '../systems/saveSystem';
import { FlybyRecord, SaveData, TelemetrySnapshot } from '../types';
import { renderCrossSectionDiagram } from './crossSectionRenderer';

export class HudController {
  private scene: OrbitalScene;
  private audio: AudioSystem;
  private activeModal: 'none' | 'edu' | 'cs' | 'upgrades' | 'summary' = 'none';
  private pendingEduQueue: string[] = [];
  private lastSummaryFailed = false;
  private lastUnlockedPocketId: string | null = null;
  private selectedCsPocketId: string | null = null;
  private gamepadRafId = 0;
  private prevGamepadA = false;
  private prevGamepadB = false;

  // DOM Elements
  private titleScreen = document.getElementById('title-screen')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
  private uiRoot = document.getElementById('ui-root')!;

  private hudFlyby = document.getElementById('hud-flyby')!;
  private hudMapped = document.getElementById('hud-mapped')!;
  private hudData = document.getElementById('hud-data')!;
  private hudRadPct = document.getElementById('hud-rad-pct')!;
  private hudRadFill = document.getElementById('hud-rad-fill')!;
  private hudCsCount = document.getElementById('hud-cs-count')!;
  private statusBanner = document.getElementById('status-banner')!;

  private btnCrossSection = document.getElementById('btn-cross-section') as HTMLButtonElement;
  private btnUpgrades = document.getElementById('btn-upgrades') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private deckPlan = document.getElementById('deck-plan')!;
  private deckFlight = document.getElementById('deck-flight')!;
  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private sliderPeriapsis = document.getElementById('slider-periapsis') as HTMLInputElement;
  private valAngle = document.getElementById('val-angle')!;
  private valPeriapsis = document.getElementById('val-periapsis')!;
  private planRisk = document.getElementById('plan-risk')!;
  private planTip = document.getElementById('plan-tip')!;
  private btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;

  private valAlt = document.getElementById('val-alt')!;
  private valIce = document.getElementById('val-ice')!;
  private valPockets = document.getElementById('val-pockets')!;
  private btnWarp = document.getElementById('btn-warp') as HTMLButtonElement;
  private btnFireRadar = document.getElementById('btn-fire-radar') as HTMLButtonElement;

  // Modals
  private modalEdu = document.getElementById('modal-edu')!;
  private eduTag = document.getElementById('edu-tag')!;
  private eduTitle = document.getElementById('edu-title')!;
  private eduBody = document.getElementById('edu-body')!;
  private eduFact = document.getElementById('edu-fact')!;
  private btnEduClose = document.getElementById('btn-edu-close') as HTMLButtonElement;

  private modalCs = document.getElementById('modal-cs')!;
  private csTitle = document.getElementById('cs-title')!;
  private csTabs = document.getElementById('cs-tabs')!;
  private csCanvas = document.getElementById('cs-canvas') as HTMLCanvasElement;
  private csDesc = document.getElementById('cs-desc')!;
  private btnCsClose = document.getElementById('btn-cs-close') as HTMLButtonElement;

  private modalUpgrades = document.getElementById('modal-upgrades')!;
  private upgData = document.getElementById('upg-data')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;
  private btnUpgClose = document.getElementById('btn-upg-close') as HTMLButtonElement;

  private modalSummary = document.getElementById('modal-summary')!;
  private sumTag = document.getElementById('sum-tag')!;
  private sumTitle = document.getElementById('sum-title')!;
  private sumBody = document.getElementById('sum-body')!;
  private sumScience = document.getElementById('sum-science')!;
  private sumRad = document.getElementById('sum-rad')!;
  private sumPockets = document.getElementById('sum-pockets')!;
  private sumPlumes = document.getElementById('sum-plumes')!;
  private btnSumCs = document.getElementById('btn-sum-cs') as HTMLButtonElement;
  private btnSumNext = document.getElementById('btn-sum-next') as HTMLButtonElement;

  constructor(scene: OrbitalScene, audio: AudioSystem, hasExistingRun: boolean) {
    this.scene = scene;
    this.audio = audio;

    if (hasExistingRun) {
      this.btnContinue.classList.remove('hidden');
      this.btnStart.textContent = 'New Mission';
    }

    // Coarse pointer copy adaptation for mobile touch
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.planTip.textContent = 'Drag the glowing cyan aim handle around Europa or use sliders.';
      this.btnFireRadar.textContent = 'TAP: FIRE RADAR';
    } else {
      this.btnFireRadar.textContent = 'FIRE RADAR (SPACE)';
    }

    this.bindEvents();
    this.bindSceneEvents();
    this.syncMuteButton();
    this.startGamepadPolling();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('launch', { volume: 0.65 });
      void clearMissionRun();
      this.titleScreen.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
      this.scene.startMission(false);
    });

    this.btnContinue.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('launch', { volume: 0.65 });
      this.titleScreen.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
      this.scene.startMission(true);
    });

    this.sliderAngle.addEventListener('input', () => {
      this.scene.setPlan(Number(this.sliderAngle.value), Number(this.sliderPeriapsis.value));
    });

    this.sliderPeriapsis.addEventListener('input', () => {
      this.scene.setPlan(Number(this.sliderAngle.value), Number(this.sliderPeriapsis.value));
    });

    this.btnLaunch.addEventListener('click', () => {
      this.scene.launchFlyby();
    });

    this.btnFireRadar.addEventListener('click', () => {
      this.scene.fireRadar();
    });

    this.btnWarp.addEventListener('click', () => {
      this.scene.toggleTimeWarp();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.btnCrossSection.addEventListener('click', () => {
      this.audio.play('click');
      this.openCrossSectionModal(this.selectedCsPocketId);
    });

    this.btnUpgrades.addEventListener('click', () => {
      this.audio.play('click');
      this.openUpgradesModal();
    });

    this.btnEduClose.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });

    this.btnCsClose.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });

    this.btnUpgClose.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });

    this.btnSumCs.addEventListener('click', () => {
      this.audio.play('click');
      this.modalSummary.classList.add('hidden');
      this.openCrossSectionModal(this.lastUnlockedPocketId);
    });

    this.btnSumNext.addEventListener('click', () => {
      this.audio.play('click');
      const failed = this.lastSummaryFailed;
      this.closeModal();
      this.scene.advanceToNextFlyby(failed);
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyM') {
        this.audio.toggleMute();
        this.syncMuteButton();
        return;
      }

      if (this.activeModal !== 'none') {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
          e.preventDefault();
          if (this.activeModal === 'summary') {
            this.btnSumNext.click();
          } else {
            this.closeModal();
          }
        }
        return;
      }

      const snap = this.scene.getTelemetrySnapshot();
      if (snap.screen !== 'playing') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.btnStart.click();
        }
        return;
      }

      if (snap.phase === 'plan') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          this.scene.setPlan(snap.plan.approachAngleDeg - 6, snap.plan.periapsisKm);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          this.scene.setPlan(snap.plan.approachAngleDeg + 6, snap.plan.periapsisKm);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          this.scene.setPlan(snap.plan.approachAngleDeg, snap.plan.periapsisKm + 20);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          this.scene.setPlan(snap.plan.approachAngleDeg, snap.plan.periapsisKm - 20);
        } else if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.scene.launchFlyby();
        }
      } else if (snap.phase === 'flying') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.scene.fireRadar();
        } else if (e.code === 'KeyT' || e.code === 'ShiftLeft') {
          this.scene.toggleTimeWarp();
        }
      }
    });
  }

  private bindSceneEvents(): void {
    this.scene.bus.on('telemetry', (snap: TelemetrySnapshot) => {
      this.renderTelemetry(snap);
    });

    this.scene.bus.on('eduPopup', (popupId: string) => {
      if (this.activeModal === 'none') {
        this.openEduModal(popupId);
      } else {
        this.pendingEduQueue.push(popupId);
      }
    });

    this.scene.bus.on('flybySummary', (rec: FlybyRecord, failed: boolean, newPocketId: string | null) => {
      this.openSummaryModal(rec, failed, newPocketId);
    });

    this.scene.bus.on('missionComplete', (save: SaveData) => {
      this.openMissionCompleteModal(save);
    });
  }

  private renderTelemetry(snap: TelemetrySnapshot): void {
    this.hudFlyby.textContent = `${snap.flybyNumber} / ${snap.maxFlybys}`;
    this.hudMapped.textContent = `${snap.mappedPercent}%`;
    this.hudData.textContent = `${snap.scienceData}`;
    this.hudRadPct.textContent = `${snap.radiation}%`;
    this.hudRadFill.style.width = `${snap.radiation}%`;
    this.hudCsCount.textContent = `${snap.pocketsFoundCount}`;

    if (snap.radiation >= 70) {
      this.hudRadPct.className = 'hud-val danger';
    } else if (snap.radiation >= 35) {
      this.hudRadPct.className = 'hud-val gold';
    } else {
      this.hudRadPct.className = 'hud-val';
    }

    if (snap.phase === 'flying' && snap.inRadiationZone) {
      this.statusBanner.classList.remove('hidden');
    } else {
      this.statusBanner.classList.add('hidden');
    }

    // Switch bottom deck mode
    if (snap.phase === 'plan') {
      this.deckPlan.classList.remove('hidden');
      this.deckFlight.classList.add('hidden');

      this.sliderAngle.value = String(snap.plan.approachAngleDeg);
      this.sliderPeriapsis.value = String(snap.plan.periapsisKm);
      this.valAngle.textContent = `${snap.plan.approachAngleDeg}°`;
      this.valPeriapsis.textContent = `${snap.plan.periapsisKm} km`;

      this.planRisk.textContent = snap.predictedRisk;
      this.planRisk.className =
        snap.predictedRisk === 'HIGH'
          ? 'risk-high'
          : snap.predictedRisk === 'MODERATE'
          ? 'risk-med'
          : 'risk-low';
    } else {
      this.deckPlan.classList.add('hidden');
      this.deckFlight.classList.remove('hidden');

      this.valAlt.textContent = `${snap.altitudeKm} km`;
      this.valIce.textContent = snap.lastIceKm !== null ? `${snap.lastIceKm} km` : '-- km';
      this.valPockets.textContent = `${snap.pocketsFoundCount} / ${snap.totalPockets}`;
      this.btnWarp.textContent = `${snap.timeWarp}× Speed`;
      this.btnFireRadar.disabled = snap.radarCooldownRatio > 0.05;
    }
  }

  private openEduModal(popupId: string): void {
    const def = EDU_POPUPS[popupId];
    if (!def) return;
    this.activeModal = 'edu';
    this.scene.setPaused(true);

    this.eduTag.textContent = def.tag;
    this.eduTitle.textContent = def.title;
    this.eduBody.textContent = def.body;
    this.eduFact.textContent = def.fact;
    this.modalEdu.classList.remove('hidden');
  }

  private openCrossSectionModal(focusPocketId: string | null): void {
    this.activeModal = 'cs';
    this.scene.setPaused(true);

    const pockets = this.scene.getPockets();
    const discovered = pockets.filter((p) => p.discovered);

    this.csTabs.innerHTML = '';
    if (discovered.length === 0) {
      this.csTitle.textContent = 'Europa Subsurface Overview (Baseline)';
      this.csDesc.textContent =
        'Scan thin-ice pockets (<10 km) around Europa with REASON Radar to unlock detailed regional cross-sections of the ice shell and 100 km saltwater ocean!';
      this.modalCs.classList.remove('hidden');
      requestAnimationFrame(() => {
        renderCrossSectionDiagram(this.csCanvas, {
          id: 'baseline',
          name: 'Global Baseline',
          angleDeg: 0,
          thicknessKm: 18.0,
          oceanDepthKm: 100,
          hasPlume: false,
          discovered: true,
          plumeSampled: false,
          description: '',
        });
      });
      return;
    }

    const active =
      discovered.find((p) => p.id === focusPocketId) || discovered[discovered.length - 1];
    this.selectedCsPocketId = active.id;

    for (const pk of discovered) {
      const btn = document.createElement('button');
      btn.className = `cs-tab ${pk.id === active.id ? 'active' : ''}`;
      btn.textContent = `${pk.name} (${pk.thicknessKm} km)`;
      btn.addEventListener('click', () => {
        this.audio.play('click');
        this.openCrossSectionModal(pk.id);
      });
      this.csTabs.appendChild(btn);
    }

    this.csTitle.textContent = `${active.name} — Ice Thickness ${active.thicknessKm} km`;
    const plumeNote = active.plumeSampled
      ? ' Water-vapor plume SAMPLED — ocean salt chemistry confirmed!'
      : active.hasPlume
      ? ' Active water-vapor plume detected here — sweep through it to sample ocean chemistry!'
      : '';
    this.csDesc.textContent = `${active.description}${plumeNote}`;

    this.modalCs.classList.remove('hidden');
    requestAnimationFrame(() => {
      renderCrossSectionDiagram(this.csCanvas, active);
    });
  }

  private openUpgradesModal(): void {
    this.activeModal = 'upgrades';
    this.scene.setPaused(true);
    this.renderUpgradesGrid();
    this.modalUpgrades.classList.remove('hidden');
  }

  private renderUpgradesGrid(): void {
    const levels = this.scene.getUpgrades();
    const data = this.scene.getScienceData();
    this.upgData.textContent = String(data);
    this.upgradeGrid.innerHTML = '';

    for (const def of UPGRADE_DEFS) {
      const lvl = levels[def.key];
      const maxed = lvl >= 3;
      const cost = maxed ? 0 : def.costs[lvl];
      const canAfford = !maxed && data >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <div class="upgrade-lvl">LEVEL ${lvl} / 3 • ${def.effectLabel(lvl)}</div>
          <h3>${def.name}</h3>
          <p>${def.desc}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = maxed ? 'btn btn-ghost btn-sm' : canAfford ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm';
      btn.disabled = maxed || !canAfford;
      btn.textContent = maxed ? 'MAXED OUT' : `Upgrade (${cost} Data)`;
      btn.addEventListener('click', () => {
        if (this.scene.purchaseUpgrade(def.key)) {
          this.renderUpgradesGrid();
        }
      });
      card.appendChild(btn);
      this.upgradeGrid.appendChild(card);
    }
  }

  private openSummaryModal(rec: FlybyRecord, failed: boolean, newPocketId: string | null): void {
    this.activeModal = 'summary';
    this.lastSummaryFailed = failed;
    this.lastUnlockedPocketId = newPocketId;
    this.scene.setPaused(true);

    if (failed) {
      this.sumTag.textContent = 'Radiation Overload';
      this.sumTag.className = 'modal-tag danger';
      this.sumTitle.textContent = `Flyby #${rec.flybyNumber} Aborted — Electronics Fried!`;
      this.sumBody.textContent =
        'Jupiter’s radiation belt overwhelmed your probe and pushed it off course! Try raising your Closest Dip (Periapsis) slightly, approaching from the right (away from Jupiter), or upgrading your Titanium Radiation Vault.';
      this.btnSumNext.textContent = 'Retry Flyby';
      this.btnSumCs.classList.add('hidden');
    } else {
      this.sumTag.textContent = 'Flyby Telemetry Received';
      this.sumTag.className = 'modal-tag';
      this.sumTitle.textContent = `Flyby #${rec.flybyNumber} Complete!`;
      this.sumBody.textContent =
        newPocketId
          ? 'Outstanding work, Flight Scientist! Your REASON radar located a thin-ice pocket (<10 km) and unlocked a new Subsurface Cross-Section cutaway.'
          : 'Your spacecraft swung safely back out to deep space, cooled its electronics, and beamed its ice-shell radar data back to Earth.';
      this.btnSumNext.textContent = rec.flybyNumber >= 49 ? 'Finish Mission' : 'Plan Next Flyby';
      if (newPocketId) {
        this.btnSumCs.classList.remove('hidden');
      } else {
        this.btnSumCs.classList.add('hidden');
      }
    }

    this.sumScience.textContent = `+${rec.scienceEarned}`;
    this.sumRad.textContent = `${rec.peakRadiation}%`;
    this.sumPockets.textContent = String(rec.pocketsFound);
    this.sumPlumes.textContent = String(rec.plumesSampled);

    this.modalSummary.classList.remove('hidden');
  }

  private openMissionCompleteModal(save: SaveData): void {
    this.activeModal = 'summary';
    this.lastSummaryFailed = false;
    this.scene.setPaused(true);

    this.sumTag.textContent = '49-Flyby Campaign Complete!';
    this.sumTag.className = 'modal-tag';
    this.sumTitle.textContent = 'Europa Subsurface Ocean Mapped!';
    this.sumBody.textContent =
      `You completed all 49 flower-petal flybys around Europa! You discovered ${save.discoveredPocketIds.length} thin-ice pockets, sampled ${save.sampledPlumeIds.length} water-vapor plumes, and achieved a final score of ${save.score}.`;
    this.sumScience.textContent = String(save.score);
    this.sumRad.textContent = 'SAFE';
    this.sumPockets.textContent = `${save.discoveredPocketIds.length} / 14`;
    this.sumPlumes.textContent = String(save.sampledPlumeIds.length);
    this.btnSumCs.classList.remove('hidden');
    this.btnSumNext.textContent = 'New 49-Flyby Mission';
    this.btnSumNext.onclick = () => {
      void clearMissionRun();
      this.closeModal();
      this.scene.startMission(false);
    };

    this.modalSummary.classList.remove('hidden');
  }

  private closeModal(): void {
    this.modalEdu.classList.add('hidden');
    this.modalCs.classList.add('hidden');
    this.modalUpgrades.classList.add('hidden');
    this.modalSummary.classList.add('hidden');
    this.activeModal = 'none';

    if (this.pendingEduQueue.length > 0) {
      const nextId = this.pendingEduQueue.shift()!;
      this.openEduModal(nextId);
      return;
    }

    this.scene.setPaused(false);
  }

  private syncMuteButton(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX Off' : 'SFX On';
  }

  private startGamepadPolling(): void {
    const poll = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad && this.activeModal === 'none') {
        const snap = this.scene.getTelemetrySnapshot();
        const axX = pad.axes[0] || 0;
        const axY = pad.axes[1] || 0;
        const btnA = Boolean(pad.buttons[0]?.pressed);
        const btnB = Boolean(pad.buttons[1]?.pressed);

        if (snap.screen === 'playing' && snap.phase === 'plan') {
          if (Math.abs(axX) > 0.25 || Math.abs(axY) > 0.25) {
            this.scene.setPlan(
              snap.plan.approachAngleDeg + axX * 2.5,
              snap.plan.periapsisKm - axY * 6
            );
          }
          if (btnA && !this.prevGamepadA) {
            this.scene.launchFlyby();
          }
        } else if (snap.screen === 'playing' && snap.phase === 'flying') {
          if (btnA && !this.prevGamepadA) {
            this.scene.fireRadar();
          }
          if (btnB && !this.prevGamepadB) {
            this.scene.toggleTimeWarp();
          }
        }

        this.prevGamepadA = btnA;
        this.prevGamepadB = btnB;
      }
      this.gamepadRafId = requestAnimationFrame(poll);
    };
    this.gamepadRafId = requestAnimationFrame(poll);
  }

  public dispose(): void {
    cancelAnimationFrame(this.gamepadRafId);
  }
}
