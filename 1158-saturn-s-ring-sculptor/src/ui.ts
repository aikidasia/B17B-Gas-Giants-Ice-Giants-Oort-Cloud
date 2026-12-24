import type { SoundEngine } from './audio';
import type { RingSimulation } from './simulation';
import {
  CONCEPTS,
  MISSION_STEPS,
  MOON_CATALOG,
  type ConceptId,
  type MoonId,
} from './types';

export class UIController {
  private sim: RingSimulation;
  private sound: SoundEngine;
  private isTouch = false;

  // DOM elements
  private titleOverlay: HTMLElement;
  private uiRoot: HTMLElement;
  private missionStepTag: HTMLElement;
  private missionText: HTMLElement;
  private telWave: HTMLElement;
  private telDust: HTMLElement;
  private telAge: HTMLElement;
  private telScore: HTMLElement;
  private moonDock: HTMLElement;
  private btnAgeTool: HTMLButtonElement;
  private btnGuide: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnTriggerRipple: HTMLButtonElement;
  private btnDustBurst: HTMLButtonElement;
  private btnSpeed: HTMLButtonElement;

  private agePanel: HTMLElement;
  private estIcePct: HTMLElement;
  private estDustBar: HTMLElement;
  private estDustVal: HTMLElement;
  private estSliderVal: HTMLElement;
  private ageSlider: HTMLInputElement;
  private estFeedback: HTMLElement;

  private conceptModal: HTMLElement;
  private conceptTag: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptFact: HTMLElement;

  private guideModal: HTMLElement;
  private guideList: HTMLElement;

  private toastBanner: HTMLElement;
  private toastTimeout: number | null = null;
  private conceptQueue: ConceptId[] = [];
  private activeConcept: ConceptId | null = null;

  constructor(sim: RingSimulation, sound: SoundEngine) {
    this.sim = sim;
    this.sound = sound;
    this.isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.uiRoot = document.getElementById('ui-root')!;
    this.missionStepTag = document.getElementById('mission-step-tag')!;
    this.missionText = document.getElementById('mission-text')!;
    this.telWave = document.getElementById('tel-wave')!;
    this.telDust = document.getElementById('tel-dust')!;
    this.telAge = document.getElementById('tel-age')!;
    this.telScore = document.getElementById('tel-score')!;
    this.moonDock = document.getElementById('moon-dock')!;
    this.btnAgeTool = document.getElementById('btn-age-tool') as HTMLButtonElement;
    this.btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnTriggerRipple = document.getElementById('btn-trigger-ripple') as HTMLButtonElement;
    this.btnDustBurst = document.getElementById('btn-dust-burst') as HTMLButtonElement;
    this.btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;

    this.agePanel = document.getElementById('age-panel')!;
    this.estIcePct = document.getElementById('est-ice-pct')!;
    this.estDustBar = document.getElementById('est-dust-bar')!;
    this.estDustVal = document.getElementById('est-dust-val')!;
    this.estSliderVal = document.getElementById('est-slider-val')!;
    this.ageSlider = document.getElementById('age-slider') as HTMLInputElement;
    this.estFeedback = document.getElementById('est-feedback')!;

    this.conceptModal = document.getElementById('concept-modal')!;
    this.conceptTag = document.getElementById('concept-tag')!;
    this.conceptTitle = document.getElementById('concept-title')!;
    this.conceptBody = document.getElementById('concept-body')!;
    this.conceptFact = document.getElementById('concept-fact')!;

    this.guideModal = document.getElementById('guide-modal')!;
    this.guideList = document.getElementById('guide-list')!;
    this.toastBanner = document.getElementById('toast-banner')!;

    this.bindEvents();
    this.renderMoonDock();
    this.updateMuteLabel();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-mission')?.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.startGame(false);
    });

    document.getElementById('btn-start-sandbox')?.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.startGame(true);
    });

    this.btnAgeTool.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.toggleAgePanel();
    });

    document.getElementById('btn-close-age')?.addEventListener('click', () => {
      this.sound.playUiClick();
      this.agePanel.classList.add('hidden');
      this.btnAgeTool.classList.remove('active');
    });

    this.ageSlider.addEventListener('input', () => {
      this.estSliderVal.textContent = `${this.ageSlider.value} Myr`;
    });

    document.getElementById('btn-calibrate')?.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      const val = Number(this.ageSlider.value);
      const res = this.sim.calibrateAge(val);
      if (res.ok) {
        this.sound.playCalibrateSuccess();
        this.estFeedback.className = 'feedback-box success';
        this.estFeedback.innerHTML = `<strong>Spot on!</strong> At this dust level, Saturn's rings appear ~<strong>${res.expectedMyr} Million Years</strong> old—far younger than Saturn itself (4,500 Myr)!`;
      } else {
        this.sound.playUiClick();
        const hint = val < res.expectedMyr ? 'higher' : 'lower';
        this.estFeedback.className = 'feedback-box';
        this.estFeedback.innerHTML = `Close! Try sliding <strong>${hint}</strong> toward <strong>Dust% × 12 Myr</strong> (around ${Math.round(res.expectedMyr / 10) * 10} Myr).`;
      }
      this.refreshHud();
    });

    this.btnGuide.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.openGuideModal();
    });

    const closeGuide = () => {
      this.sound.playUiClick();
      this.guideModal.classList.add('hidden');
      this.sim.modalPaused = this.activeConcept !== null;
    };
    document.getElementById('btn-close-guide')?.addEventListener('click', closeGuide);
    document.getElementById('btn-guide-done')?.addEventListener('click', closeGuide);

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteLabel();
    });

    this.btnTriggerRipple.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sim.triggerResonance();
    });

    this.btnDustBurst.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.sim.addDustShower(0.16);
    });

    this.btnSpeed.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 1.8 : this.sim.speedMultiplier === 1.8 ? 0.5 : 1;
      this.btnSpeed.textContent = `${this.sim.speedMultiplier}x Speed`;
    });

    document.getElementById('btn-concept-ok')?.addEventListener('click', () => {
      this.sound.playUiClick();
      this.dismissConceptModal();
    });

    // Simulation events
    this.sim.on('conceptUnlocked', (id) => {
      this.enqueueConcept(id);
    });

    this.sim.on('missionAdvanced', () => {
      this.renderMoonDock();
      this.refreshHud();
    });

    this.sim.on('moonPlaced', (moonId) => {
      this.sound.playMoonPlace(moonId === 'daphnis' ? 1.25 : moonId === 'prometheus' ? 0.85 : 1.0);
      this.renderMoonDock();
      this.refreshHud();
    });

    this.sim.on('rippleReleased', () => {
      this.sound.playResonanceRipple();
      this.refreshHud();
    });

    this.sim.on('tensionPulse', (tension) => {
      this.sound.playTensionPulse(tension);
    });

    this.sim.on('toast', (msg) => {
      this.showToast(msg);
    });

    this.sim.on('stateChanged', () => {
      this.renderMoonDock();
      this.refreshHud();
    });
  }

  public startGame(sandbox: boolean): void {
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.sim.startMission(sandbox);
    this.renderMoonDock();
    this.refreshHud();

    if (sandbox) {
      this.showToast('Free-Sculpt Lab active! All shepherd moons unlocked.');
    }
  }

  public toggleAgePanel(): void {
    const isHidden = this.agePanel.classList.toggle('hidden');
    this.btnAgeTool.classList.toggle('active', !isHidden);
    if (!isHidden) {
      this.refreshTelemetry();
    }
  }

  public openGuideModal(): void {
    this.guideList.innerHTML = '';
    const allConcepts = Object.values(CONCEPTS);
    for (const c of allConcepts) {
      const unlocked = this.sim.unlockedConcepts.has(c.id) || this.sim.sandboxMode;
      const div = document.createElement('div');
      div.className = 'guide-entry';
      div.innerHTML = `
        <h4>${c.title} ${unlocked ? '' : '<span style="color:#8ec5ff;font-size:11px;font-weight:400;">(Discover in Lab)</span>'}</h4>
        <p>${c.body}</p>
        <p style="margin-top:6px;color:#f2c15a;font-size:12px;">${c.fact}</p>
      `;
      this.guideList.appendChild(div);
    }
    this.guideModal.classList.remove('hidden');
    this.sim.modalPaused = true;
  }

  private enqueueConcept(id: ConceptId): void {
    if (this.activeConcept === id || this.conceptQueue.includes(id)) return;
    this.conceptQueue.push(id);
    if (!this.activeConcept) {
      this.showNextConcept();
    }
  }

  private showNextConcept(): void {
    const next = this.conceptQueue.shift() ?? null;
    this.activeConcept = next;
    if (!next) {
      this.conceptModal.classList.add('hidden');
      this.sim.modalPaused = !this.guideModal.classList.contains('hidden');
      return;
    }

    const entry = CONCEPTS[next];
    this.conceptTag.textContent = `New Discovery • ${entry.tag}`;
    this.conceptTitle.textContent = entry.title;
    this.conceptBody.textContent = entry.body;
    this.conceptFact.innerHTML = `<strong>${entry.fact.split(':')[0]}:</strong>${entry.fact.slice(entry.fact.indexOf(':') + 1)}`;
    this.conceptModal.classList.remove('hidden');
    this.sim.modalPaused = true;
    this.sound.playConceptChime();
  }

  public dismissConceptModal(): void {
    this.showNextConcept();
  }

  public isModalOpen(): boolean {
    return !this.conceptModal.classList.contains('hidden') || !this.guideModal.classList.contains('hidden');
  }

  public showToast(message: string): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.add('visible');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
      this.toastTimeout = null;
    }, 3600);
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.sound.isMuted() ? 'Muted' : 'SFX On';
  }

  public renderMoonDock(): void {
    this.moonDock.innerHTML = '';
    for (const def of MOON_CATALOG) {
      const moon = this.sim.moons[def.id];
      const unlocked = this.sim.isMoonUnlocked(def.id);
      const selected = this.sim.selectedMoon === def.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `moon-card${selected ? ' selected' : ''}${moon.placed ? ' placed' : ''}${unlocked ? '' : ' locked'}`;
      btn.disabled = !unlocked;
      btn.setAttribute('data-moon', def.id);

      const statusText = !unlocked
        ? `Unlocks Step ${def.unlockStep}`
        : moon.placed
          ? `${def.specialty} • Active`
          : `${def.specialty} • Place`;

      btn.innerHTML = `
        <span class="moon-dot" style="background: radial-gradient(circle at 35% 35%, #ffffff, ${def.color} 55%, ${def.glowColor});"></span>
        <span class="moon-info">
          <span class="moon-name">${def.name} <span style="font-weight:400;font-size:11px;color:#c9c3b8;">${def.diameterKm}km</span></span>
          <span class="moon-sub">${statusText}</span>
        </span>
      `;

      btn.addEventListener('click', () => {
        if (!unlocked) return;
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.sim.selectedMoon = def.id as MoonId;
        this.renderMoonDock();
      });

      this.moonDock.appendChild(btn);
    }
  }

  public refreshHud(): void {
    const step = MISSION_STEPS[Math.min(MISSION_STEPS.length - 1, Math.max(0, this.sim.missionStep - 1))];
    this.missionStepTag.textContent = step.title;
    this.missionText.textContent = this.isTouch ? step.instructionTouch : step.instructionDesktop;

    // Highlight Ring Age Lab button on Mission 4
    this.btnAgeTool.classList.toggle('pulse-attention', this.sim.missionStep === 4 && this.agePanel.classList.contains('hidden'));

    // Show Dust Shower button in Free-Sculpt Lab or after Step 3
    this.btnDustBurst.classList.toggle('hidden', this.sim.missionStep < 4 && !this.sim.sandboxMode);

    this.refreshTelemetry();
  }

  public refreshTelemetry(): void {
    const t = this.sim.getTelemetry();
    this.telWave.textContent = `${t.waveHeightKm.toFixed(1)} km`;
    this.telDust.textContent = `${Math.round(t.dustPct)}%`;
    this.telAge.textContent = `${t.estimatedAgeMyr} Myr`;
    this.telScore.textContent = `${this.sim.score}`;

    // Show contextual Release Golden Ripple button when any moon has high edge tension
    this.btnTriggerRipple.classList.toggle('hidden', t.readyRippleMoonId === null);

    // Update Ring Age Estimator live meters if open
    if (!this.agePanel.classList.contains('hidden')) {
      this.estIcePct.textContent = `${Math.round(t.icePurityPct)}%`;
      this.estDustVal.textContent = `${t.dustPct.toFixed(1)}%`;
      this.estDustBar.style.width = `${Math.min(100, Math.max(2, t.dustPct))}%`;
    }
  }
}
