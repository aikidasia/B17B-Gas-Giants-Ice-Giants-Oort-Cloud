import Phaser from 'phaser';
import { gameAudio } from '../audio';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('space_cobalt', 'assets/backgrounds/space_cobalt.png');
    this.load.image('cantaloupe_terrain', 'assets/backgrounds/cantaloupe_terrain.png');
    this.load.image('neptune', 'assets/sprites/neptune.png');
    this.load.image('triton', 'assets/sprites/triton.png');
    this.load.image('twin_dwarf', 'assets/sprites/twin_dwarf.png');
    this.load.image('orig_moon', 'assets/sprites/orig_moon.png');
    this.load.image('probe', 'assets/sprites/probe.png');
    this.load.image('probe_sails', 'assets/sprites/probe_sails.png');
    this.load.image('geyser_vent', 'assets/sprites/geyser_vent.png');

    // Start preloading WebAudio tracks in parallel
    void gameAudio.preload();
  }

  create(): void {
    // Ensure seamless hardware repeat on tileable textures
    const tileKeys = ['space_cobalt', 'cantaloupe_terrain'];
    for (const key of tileKeys) {
      const tex = this.textures.get(key);
      const glTex = (tex?.source?.[0] as any)?.glTexture;
      if (glTex) {
        glTex.wrapS = Phaser.Textures.WrapMode.REPEAT;
        glTex.wrapT = Phaser.Textures.WrapMode.REPEAT;
      }
    }

    this.scene.start('CaptureScene');
  }
}
