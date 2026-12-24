import type { AudioManager } from '@pillowfort/web-kit/audio';
import { CONCEPTS, TECH_UPGRADES, TUTORIAL_STEPS, WORLDS } from '../data';
import { CryoSimulation } from '../simulation';
import { ConceptId, EruptionSummary, WorldId } from '../types';

export class LabUI {
  private sim: CryoSimulation;
  private audio: AudioManager;

  // DOM Elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private uiRoot = document.getElementById('ui-root')!;

  private worldTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.world-tab'));
  private hudGravity = document.getElementById('hud-gravity')!;
  private hudRp = document.getElementById('hud-rp')!;
  private hudEruptions = document.getElementById('hud-eruptions')!;
  private btnTechTree = document.getElementById('btn-tech-tree') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private alertStack = document.getElementById('alert-stack')!;
  private tutCard = document.getElementById('tutorial-card')!;
  private tutStepLabel = document.getElementById('tut-step-label')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutText = document.getElementById('tut-text')!;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private secMixer = document.getElementById('sec-mixer')!;
  private mixStatusChip = document.getElementById('mix-status-chip')!;
  private sliderWater = document.getElementById('slider-water') as HTMLInputElement;
  private sliderAmmonia = document.getElementById('slider-ammonia') as HTMLInputElement;
  private sliderSalt = document.getElementById('slider-salt') as HTMLInputElement;
  private valWater = document.getElementById('val-water')!;
  private valAmmonia = document.getElementById('val-ammonia')!;
  private valSalt = document.getElementById('val-salt')!;
  private valFreezePt = document.getElementById('val-freeze-pt')!;
  private valCrustTemp = document.getElementById('val-crust-temp')!;

  private chamberStatusChip = document.getElementById('chamber-status-chip')!;
  private valPressure = document.getElementById('val-pressure')!;
  private barPressure = document.getElementById('bar-pressure')!;
  private valFrost = document.getElementById('val-frost')!;
  private barFrost = document.getElementById('bar-frost')!;
  private pumpControls = document.getElementById('pump-controls')!;
  private pumpButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.pump-btn'));
  private btnShield = document.getElementById('btn-shield') as HTMLButtonElement;
  private shieldSub = document.getElementById('shield-sub')!;
  private btnErupt = document.getElementById('btn-erupt') as HTMLButtonElement;
  private eruptSub = document.getElementById('erupt-sub')!;
  private btnDeice = document.getElementById('btn-deice') as HTMLButtonElement;

  // Modals
  private conceptModal = document.getElementById('concept-modal')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptRealWorld = document.getElementById('concept-realworld')!;
  private btnConceptClose = document.getElementById('btn-concept-close') as HTMLButtonElement;

  private techModal = document.getElementById('tech-modal')!;
  private techRpDisplay = document.getElementById('tech-rp-display')!;
  private techList = document.getElementById('tech-list')!;
  private btnTechClose = document.getElementById('btn-tech-close') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private summaryModal = document.getElementById('summary-modal')!;
  private summaryWorldTag = document.getElementById('summary-world-tag')!;
  private summaryText = document.getElementById('summary-text')!;
  private sumHeight = document.getElementById('sum-height')!;
  private sumEfficiency = document.getElementById('sum-efficiency')!;
  private sumRp = document.getElementById('sum-rp')!;
  private btnSummaryTech = document.getElementById('btn-summary-tech') as HTMLButtonElement;
  private btnSummaryContinue = document.getElementById('btn-summary-continue') as HTMLButtonElement;

  private bgmStarted = false;

  constructor(sim: CryoSimulation, audio: AudioManager) {
    this.sim = sim;
    this.audio = audio;

    this.populateGlossary();
    this.bindEvents();
    this.render();
  }

  public enableStartButton(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Launch Cryovolcano Lab';
  }

  private ensureAudioUnlocked(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  private bindEvents(): void {
    // Start Lab
    this.btnStart.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('ui');
      this.sim.startLab();
      this.titleOverlay.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
      this.render();
    });

    // World Tabs
    for (const tab of this.worldTabs) {
      tab.addEventListener('click', () => {
        this.ensureAudioUnlocked();
        const wid = tab.dataset.world as WorldId;
        this.sim.selectWorld(wid);
      });
    }

    // Sliders
    this.sliderWater.addEventListener('input', () => {
      this.ensureAudioUnlocked();
      this.sim.setMixChannel('water', Number(this.sliderWater.value));
    });
    this.sliderAmmonia.addEventListener('input', () => {
      this.ensureAudioUnlocked();
      this.sim.setMixChannel('ammonia', Number(this.sliderAmmonia.value));
    });
    this.sliderSalt.addEventListener('input', () => {
      this.ensureAudioUnlocked();
      this.sim.setMixChannel('salt', Number(this.sliderSalt.value));
    });

    // Pump buttons
    for (const btn of this.pumpButtons) {
      btn.addEventListener('click', () => {
        this.ensureAudioUnlocked();
        this.sim.setPumpLevel(Number(btn.dataset.pump || 0));
      });
    }

    // Shield, Erupt, De-Ice
    this.btnShield.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.sim.toggleThermalShield();
    });

    this.btnErupt.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.sim.triggerEruption();
    });

    this.btnDeice.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.sim.flushFrostLock();
    });

    // Tutorial Skip
    this.btnTutSkip.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    // Audio Mute
    this.btnMute.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'SFX: Off' : 'SFX: On';
    });

    // Modals
    this.btnTechTree.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('ui');
      this.openTechModal();
    });
    this.btnTechClose.addEventListener('click', () => {
      this.audio.playSfx('ui');
      this.closeAllModals();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.ensureAudioUnlocked();
      this.audio.playSfx('ui');
      this.sim.modalOpen = true;
      this.glossaryModal.classList.remove('hidden');
    });
    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playSfx('ui');
      this.closeAllModals();
    });

    this.btnConceptClose.addEventListener('click', () => {
      this.audio.playSfx('ui');
      this.closeAllModals();
    });

    this.btnSummaryTech.addEventListener('click', () => {
      this.audio.playSfx('ui');
      this.summaryModal.classList.add('hidden');
      this.openTechModal();
    });
    this.btnSummaryContinue.addEventListener('click', () => {
      this.audio.playSfx('ui');
      this.closeAllModals();
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen !== 'playing') return;
      if (e.key === 'Escape') {
        this.closeAllModals();
      } else if (e.key === ' ' && !this.sim.modalOpen) {
        e.preventDefault();
        if (this.sim.canErupt()) {
          this.sim.triggerEruption();
        } else {
          this.sim.setPumpLevel(this.sim.pumpLevel === 0 ? 2 : 0);
        }
      } else if ((e.key === 's' || e.key === 'S') && !this.sim.modalOpen) {
        this.sim.toggleThermalShield();
      }
    });

    // Simulation Events
    this.sim.on('stateChanged', () => this.render());
    this.sim.on('conceptTriggered', (id) => this.showConceptModal(id));
    this.sim.on('eruptionComplete', (summary) => this.showSummaryModal(summary));
    this.sim.on('sfx', (name) => {
      this.audio.playSfx(name, { volume: name === 'eruption' ? 0.85 : 0.65 });
    });
  }

  private closeAllModals(): void {
    this.conceptModal.classList.add('hidden');
    this.techModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.summaryModal.classList.add('hidden');
    this.sim.modalOpen = false;
    this.render();
  }

  private showConceptModal(id: ConceptId): void {
    const entry = CONCEPTS[id];
    if (!entry) return;
    this.conceptTag.textContent = entry.tag;
    this.conceptTitle.textContent = entry.title;
    this.conceptBody.textContent = entry.body;
    this.conceptRealWorld.textContent = `Real-World Science: ${entry.realWorld}`;
    this.conceptModal.classList.remove('hidden');
  }

  private showSummaryModal(summary: EruptionSummary): void {
    this.summaryWorldTag.textContent = summary.volcanoName;
    this.summaryText.textContent = summary.note;
    this.sumHeight.textContent = `${summary.plumeHeightKm} km`;
    this.sumEfficiency.textContent = `${summary.mixEfficiencyPct}%`;
    this.sumRp.textContent = `+${summary.rpEarned} RP`;
    this.summaryModal.classList.remove('hidden');
  }

  private openTechModal(): void {
    this.sim.modalOpen = true;
    this.renderTechList();
    this.techModal.classList.remove('hidden');
  }

  private renderTechList(): void {
    this.techRpDisplay.textContent = String(this.sim.save.researchPoints);
    this.techList.innerHTML = '';

    for (const tech of TECH_UPGRADES) {
      const owned = this.sim.hasTech(tech.id);
      const canAfford = this.sim.save.researchPoints >= tech.costRp;

      const row = document.createElement('div');
      row.className = `tech-item${owned ? ' owned' : ''}`;

      const info = document.createElement('div');
      info.className = 'tech-info';
      info.innerHTML = `<h4>${tech.name} <span style="color:#a5f3fc;font-size:12px;">(${tech.shortBonus})</span></h4><p>${tech.description}</p>`;

      const btn = document.createElement('button');
      if (owned) {
        btn.className = 'btn-secondary';
        btn.textContent = 'Installed';
        btn.disabled = true;
      } else {
        btn.className = 'btn-primary';
        btn.style.minHeight = '38px';
        btn.style.padding = '6px 12px';
        btn.style.fontSize = '13px';
        btn.textContent = `${tech.costRp} RP`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => {
          if (this.sim.unlockTech(tech.id)) {
            this.renderTechList();
          }
        });
      }

      row.appendChild(info);
      row.appendChild(btn);
      this.techList.appendChild(row);
    }
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of Object.values(CONCEPTS)) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.innerHTML = `<h4>${entry.title}</h4><p>${entry.body}</p><p style="margin-top:4px;color:#a5f3fc;font-size:12px;"><strong>Real World:</strong> ${entry.realWorld}</p>`;
      this.glossaryList.appendChild(card);
    }
  }

  public render(): void {
    const sim = this.sim;
    const world = WORLDS[sim.worldId];

    // Sync title overlay visibility when started programmatically via window.game.startLab()
    if (sim.screen === 'playing') {
      this.titleOverlay.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
    }

    // Top HUD
    for (const tab of this.worldTabs) {
      tab.classList.toggle('active', tab.dataset.world === sim.worldId);
    }
    this.hudGravity.textContent = `${world.gravityMs2.toFixed(2)} m/s²`;
    this.hudRp.textContent = String(sim.save.researchPoints);
    this.hudEruptions.textContent = String(sim.save.totalEruptions);
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX: Off' : 'SFX: On';

    // Sliders & Mixer Status
    this.sliderWater.value = String(sim.mix.water);
    this.sliderAmmonia.value = String(sim.mix.ammonia);
    this.sliderSalt.value = String(sim.mix.salt);
    this.valWater.textContent = `${sim.mix.water}%`;
    this.valAmmonia.textContent = `${sim.mix.ammonia}%`;
    this.valSalt.textContent = `${sim.mix.salt}%`;
    this.valFreezePt.textContent = `${sim.getFreezingPointC()}°C`;
    this.valCrustTemp.textContent = `${sim.getEffectiveCrustTempC()}°C`;

    const mixStatus = sim.getMixStatus();
    if (mixStatus === 'optimal') {
      this.mixStatusChip.className = 'status-chip chip-ok';
      this.mixStatusChip.textContent = 'Optimal Slush';
    } else if (mixStatus === 'too_fluid') {
      this.mixStatusChip.className = 'status-chip chip-warn';
      this.mixStatusChip.textContent = 'Too Fluid';
    } else {
      this.mixStatusChip.className = 'status-chip chip-danger';
      this.mixStatusChip.textContent = 'Frost-Lock Risk';
    }

    // Pressure & Frost-Lock Meters
    const pPct = Math.min(100, (sim.pressureMpa / world.targetPressureMpa) * 100);
    this.valPressure.textContent = `${sim.pressureMpa.toFixed(1)} / ${world.targetPressureMpa.toFixed(1)} MPa`;
    this.barPressure.style.width = `${pPct}%`;

    this.valFrost.textContent = `${Math.round(sim.frostLock)}%`;
    this.barFrost.style.width = `${Math.min(100, sim.frostLock)}%`;

    if (sim.erupting) {
      this.chamberStatusChip.className = 'status-chip chip-ok';
      this.chamberStatusChip.textContent = 'Erupting!';
    } else if (sim.isFrostLocked) {
      this.chamberStatusChip.className = 'status-chip chip-danger';
      this.chamberStatusChip.textContent = 'Frost-Locked!';
    } else if (sim.canErupt()) {
      this.chamberStatusChip.className = 'status-chip chip-ok';
      this.chamberStatusChip.textContent = 'Ready to Erupt';
    } else if (sim.pumpLevel > 0) {
      this.chamberStatusChip.className = 'status-chip chip-ok';
      this.chamberStatusChip.textContent = 'Pressurizing';
    } else {
      this.chamberStatusChip.className = 'status-chip chip-warn';
      this.chamberStatusChip.textContent = 'Standby';
    }

    // Pump Buttons
    for (const btn of this.pumpButtons) {
      btn.classList.toggle('active', Number(btn.dataset.pump) === sim.pumpLevel);
    }

    // Shield Button
    this.btnShield.classList.toggle('active-shield', sim.thermalShieldActive);
    this.shieldSub.textContent = sim.thermalShieldActive
      ? `Active (${Math.round(sim.thermalShieldEnergy)}%)`
      : `Ready (${Math.round(sim.thermalShieldEnergy)}%)`;

    // Erupt Button
    const ready = sim.canErupt();
    this.btnErupt.classList.toggle('ready', ready);
    this.eruptSub.textContent = sim.erupting
      ? 'Plume Active!'
      : ready
        ? 'LAUNCH PLUME!'
        : `${Math.round(pPct)}% Pressure`;

    // De-Ice Button
    this.btnDeice.classList.toggle('hidden', !sim.isFrostLocked);

    // Hazard Alert Banners
    const alerts: string[] = [];
    if (sim.coldFlashActive) {
      alerts.push(
        `<div class="alert-banner alert-cold">❄️ COLD FLASH! ${
          sim.thermalShieldActive ? 'Thermal Shield Holding!' : 'Activate Thermal Shield!'
        }</div>`
      );
    }
    if (sim.fractures.length > 0) {
      alerts.push(
        `<div class="alert-banner alert-quake">⚡ ICE QUAKE! Tap glowing crack${
          sim.fractures.length > 1 ? 's' : ''
        } on the volcano wall to seal!</div>`
      );
    }
    if (sim.isFrostLocked) {
      alerts.push(
        `<div class="alert-banner alert-frostlock">🧊 FROST-LOCK! Increase Ammonia/Salt and press Flush &amp; Thaw.</div>`
      );
    }
    this.alertStack.innerHTML = alerts.join('');

    // Interactive Tutorial Card & Highlights
    this.secMixer.classList.remove('tut-highlight');
    this.pumpControls.classList.remove('tut-highlight');
    this.btnErupt.classList.remove('tut-highlight');

    if (sim.screen === 'playing' && sim.tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[sim.tutorialStep];
      this.tutCard.classList.remove('hidden');
      this.tutStepLabel.textContent = `Step ${sim.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutText.textContent = step.text;
      const targetEl = document.getElementById(step.highlightId);
      if (targetEl) targetEl.classList.add('tut-highlight');
    } else {
      this.tutCard.classList.add('hidden');
    }
  }
}
