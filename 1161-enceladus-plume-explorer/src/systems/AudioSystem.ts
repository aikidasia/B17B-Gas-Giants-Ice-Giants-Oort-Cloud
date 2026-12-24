import { createAudio } from '@pillowfort/web-kit/audio';

export class AudioSystem {
  private readonly manager = createAudio({
    bgmVolume: 0.42,
    sfxVolume: 0.72,
    muteStorageKey: 'enceladus_plume_muted',
    defaultSfxMinGapMs: 70,
  });

  private loaded = false;
  private bgmStarted = false;

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/enceladus_ambient.mp3',
      sample_chime: 'assets/audio/sample_chime.wav',
      scan_complete: 'assets/audio/scan_complete.wav',
      spec_toggle: 'assets/audio/spec_toggle.wav',
      turbulence_whoosh: 'assets/audio/turbulence_whoosh.wav',
      overload_vent: 'assets/audio/overload_vent.wav',
      crystal_hit: 'assets/audio/crystal_hit.wav',
      overheat_alarm: 'assets/audio/overheat_alarm.wav',
      ui_click: 'assets/audio/ui_click.wav',
      mission_complete: 'assets/audio/mission_complete.wav',
      thruster_pulse: 'assets/audio/thruster_pulse.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  playSampleChime(highSpeed: boolean): void {
    this.manager.playSfx('sample_chime', {
      volume: highSpeed ? 0.52 : 0.36,
      rate: highSpeed ? 1.18 : 1.0,
      jitter: 0.08,
      minGapMs: 180,
    });
  }

  playScanComplete(): void {
    this.manager.playSfx('scan_complete', { volume: 0.68, minGapMs: 250 });
  }

  playSpecToggle(enabled: boolean): void {
    this.manager.playSfx('spec_toggle', {
      volume: 0.55,
      rate: enabled ? 1.12 : 0.85,
      minGapMs: 120,
    });
  }

  playTurbulence(): void {
    this.manager.playSfx('turbulence_whoosh', {
      volume: 0.5,
      jitter: 0.1,
      minGapMs: 900,
    });
  }

  playOverloadVent(): void {
    this.manager.playSfx('overload_vent', { volume: 0.78, minGapMs: 400 });
  }

  playCrystalHit(): void {
    this.manager.playSfx('crystal_hit', { volume: 0.72, jitter: 0.08, minGapMs: 220 });
  }

  playOverheatAlarm(): void {
    this.manager.playSfx('overheat_alarm', { volume: 0.62, minGapMs: 1200 });
  }

  playUiClick(): void {
    this.manager.playSfx('ui_click', { volume: 0.45, minGapMs: 60 });
  }

  playMissionComplete(): void {
    this.manager.playSfx('mission_complete', { volume: 0.78, minGapMs: 500 });
  }

  playThrusterPulse(): void {
    this.manager.playSfx('thruster_pulse', {
      volume: 0.16,
      jitter: 0.06,
      minGapMs: 240,
    });
  }
}
