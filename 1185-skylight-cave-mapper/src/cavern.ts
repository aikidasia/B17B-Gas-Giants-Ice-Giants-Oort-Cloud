import * as THREE from 'three';
import type { MissionConfig } from './types';

export interface LedgeBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface LidarPointData {
  positions: Float32Array;
  revealed: Float32Array;
  colors: Float32Array;
  count: number;
  revealedCount: number;
  isRoofPoint: Uint8Array;
}

export class CavernWorld {
  public readonly group = new THREE.Group();
  public readonly ledges: LedgeBox[] = [];
  public readonly lidarPoints: THREE.Points;
  public readonly lidarData: LidarPointData;
  public readonly dustParticles: THREE.Points;
  public readonly skyMesh: THREE.Mesh;

  private config: MissionConfig;
  private pointGeom: THREE.BufferGeometry;
  private pointMat: THREE.ShaderMaterial;
  private dustGeom: THREE.BufferGeometry;
  private dustMat: THREE.PointsMaterial;
  private disposables: Array<{ dispose(): void }> = [];

  constructor(
    config: MissionConfig,
    basaltTextures: { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture }
  ) {
    this.config = config;

    // 1. Atmospheric Gradient Sky Dome + Stars
    this.skyMesh = this.buildSkyDome();
    this.group.add(this.skyMesh);
    this.group.add(this.buildStarfield());

    // 2. Basalt Material (tileable PBR maps with planet tint)
    const rockMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.rockTint),
      map: basaltTextures.map,
      normalMap: basaltTextures.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: basaltTextures.roughnessMap,
      roughness: 0.9,
      metalness: 0.06,
    });
    this.disposables.push(rockMat);

    // Build instanced voxel/blocky basalt geometry for surface rim, shaft walls, ledges, and lava tube cavern
    const blockTransforms: Array<{ pos: THREE.Vector3; scale: THREE.Vector3; color: THREE.Color }> = [];
    const lidarSamples: Array<{ x: number; y: number; z: number; isRoof: boolean }> = [];

    const seedRng = this.createRng(config.id === 'moon' ? 1185 : 2049);

    const baseColor = new THREE.Color(config.rockTint);
    const varyColor = (brightness: number) => {
      const c = baseColor.clone();
      c.multiplyScalar(brightness);
      return c;
    };

    const R = config.shaftRadius;
    const D = config.shaftDepth;
    const cavLen = config.cavernLength;
    const cavW = config.cavernWidth;
    const cavH = config.cavernHeight;

    // A) Surface plateau around the skylight opening (y = 0)
    const rimOuter = 32;
    const tile = 3.6;
    for (let x = -rimOuter; x <= rimOuter; x += tile) {
      for (let z = -rimOuter; z <= rimOuter; z += tile) {
        const dist = Math.hypot(x, z);
        if (dist < R - 0.6) continue; // open skylight pit!
        const h = dist < R + 4 ? 1.8 + seedRng() * 0.7 : 2.2 + seedRng() * 2.2;
        const yCenter = -h * 0.5 + (dist > R + 6 ? seedRng() * 0.9 : 0);
        blockTransforms.push({
          pos: new THREE.Vector3(x, yCenter, z),
          scale: new THREE.Vector3(tile + 0.15, h, tile + 0.15),
          color: varyColor(0.85 + seedRng() * 0.25),
        });
      }
    }

    // Flat reinforced lander pad at (0, 0, R + 3.2) so lander sits cleanly grounded
    blockTransforms.push({
      pos: new THREE.Vector3(0, -0.5, R + 3.5),
      scale: new THREE.Vector3(9.5, 1.0, 9.0),
      color: varyColor(1.05),
    });

    // B) Vertical basalt shaft walls (blocky columnar basalt rings from y = -1 down to -D)
    const ringSteps = 18;
    const layerH = 3.2;
    for (let y = -1.6; y >= -D + 1.5; y -= layerH) {
      for (let i = 0; i < ringSteps; i++) {
        const ang = (i / ringSteps) * Math.PI * 2;
        // Leave opening toward -Z at bottom for the lava tube entrance!
        const inCavernOpening = y < -D + cavH + 0.5 && Math.sin(ang) < -0.45 && Math.abs(Math.cos(ang)) < 0.78;
        if (inCavernOpening) continue;

        const radialJitter = (seedRng() - 0.5) * 1.1;
        const wallR = R + 1.3 + radialJitter;
        const bx = Math.cos(ang) * wallR;
        const bz = Math.sin(ang) * wallR;
        const bw = 2.9 + seedRng() * 1.0;
        const bd = 2.9 + seedRng() * 1.0;

        blockTransforms.push({
          pos: new THREE.Vector3(bx, y, bz),
          scale: new THREE.Vector3(bw, layerH + 0.25, bd),
          color: varyColor(0.62 + seedRng() * 0.32),
        });

        // Add LiDAR surface sample points on the inward face of shaft blocks
        const inwardX = Math.cos(ang) * (wallR - bw * 0.45);
        const inwardZ = Math.sin(ang) * (wallR - bd * 0.45);
        for (let s = 0; s < 3; s++) {
          lidarSamples.push({
            x: inwardX + (seedRng() - 0.5) * 1.4,
            y: y + (seedRng() - 0.5) * (layerH * 0.85),
            z: inwardZ + (seedRng() - 0.5) * 1.4,
            isRoof: false,
          });
        }
      }
    }

    // C) Overhanging basalt ledges inside the shaft (for interesting rappelling & snag avoidance)
    const ledgeCount = config.id === 'moon' ? 4 : 6;
    for (let i = 0; i < ledgeCount; i++) {
      const ly = -7 - (i / ledgeCount) * (D - 15);
      const ang = (i * 2.15 + 0.4) % (Math.PI * 2);
      const lx = Math.cos(ang) * (R - 1.3);
      const lz = Math.sin(ang) * (R - 1.3);
      const sx = 3.2;
      const sy = 1.4;
      const sz = 3.2;
      blockTransforms.push({
        pos: new THREE.Vector3(lx, ly, lz),
        scale: new THREE.Vector3(sx, sy, sz),
        color: varyColor(0.75 + seedRng() * 0.2),
      });
      this.ledges.push({
        minX: lx - sx * 0.5,
        maxX: lx + sx * 0.5,
        minY: ly - sy * 0.5,
        maxY: ly + sy * 0.5,
        minZ: lz - sz * 0.5,
        maxZ: lz + sz * 0.5,
      });
      for (let s = 0; s < 6; s++) {
        lidarSamples.push({
          x: lx + (seedRng() - 0.5) * sx,
          y: ly + sy * 0.52,
          z: lz + (seedRng() - 0.5) * sz,
          isRoof: false,
        });
      }
    }

    // D) Shaft bottom floor & subterranean Lava Tube Cavern extending along -Z
    const floorY = -D;
    // Shaft floor
    blockTransforms.push({
      pos: new THREE.Vector3(0, floorY - 1.2, 0),
      scale: new THREE.Vector3(R * 2.6, 2.4, R * 2.6),
      color: varyColor(0.72),
    });

    // Lava Tube Cavern sections from z = -R + 1 to z = -R - cavLen
    const zStart = -R + 1;
    const zEnd = -R - cavLen;
    const stepZ = 3.6;
    const halfW = cavW * 0.5;

    for (let z = zStart; z >= zEnd; z -= stepZ) {
      // Floor slab
      blockTransforms.push({
        pos: new THREE.Vector3(0, floorY - 1.2, z),
        scale: new THREE.Vector3(cavW + 4.5, 2.4, stepZ + 0.2),
        color: varyColor(0.68 + seedRng() * 0.14),
      });

      // Floor LiDAR points
      for (let s = 0; s < 5; s++) {
        lidarSamples.push({
          x: (seedRng() - 0.5) * (cavW - 2.0),
          y: floorY + 0.08,
          z: z + (seedRng() - 0.5) * stepZ,
          isRoof: false,
        });
      }

      // Left & Right cavern voxel walls (3 stacked tiers)
      for (const side of [-1, 1]) {
        for (let tier = 0; tier < 3; tier++) {
          const inset = tier === 2 ? 1.4 : tier === 1 ? 0.4 : 0;
          const wx = side * (halfW + 1.1 - inset + (seedRng() - 0.5) * 0.7);
          const wy = floorY + 2.0 + tier * 3.5;
          blockTransforms.push({
            pos: new THREE.Vector3(wx, wy, z),
            scale: new THREE.Vector3(3.0, 3.8, stepZ + 0.25),
            color: varyColor(0.55 + seedRng() * 0.28),
          });
          for (let s = 0; s < 4; s++) {
            lidarSamples.push({
              x: wx - side * 1.55,
              y: wy + (seedRng() - 0.5) * 3.0,
              z: z + (seedRng() - 0.5) * stepZ,
              isRoof: false,
            });
          }
        }
      }

      // Vaulted basalt ceiling arch blocks
      for (let archX = -halfW + 1.8; archX <= halfW - 1.8; archX += 3.4) {
        const archLift = Math.cos((archX / halfW) * (Math.PI * 0.42)) * 2.1;
        const ry = floorY + cavH + archLift + (seedRng() - 0.5) * 0.5;
        blockTransforms.push({
          pos: new THREE.Vector3(archX, ry, z),
          scale: new THREE.Vector3(3.7, 2.4, stepZ + 0.25),
          color: varyColor(0.52 + seedRng() * 0.24),
        });
        for (let s = 0; s < 4; s++) {
          lidarSamples.push({
            x: archX + (seedRng() - 0.5) * 3.2,
            y: ry - 1.25,
            z: z + (seedRng() - 0.5) * stepZ,
            isRoof: true,
          });
        }
      }
    }

    // Back wall sealing the end of the lava tube
    for (let x = -halfW; x <= halfW; x += 3.4) {
      for (let y = floorY + 2; y <= floorY + cavH + 2; y += 3.6) {
        blockTransforms.push({
          pos: new THREE.Vector3(x, y, zEnd - 2.2),
          scale: new THREE.Vector3(3.8, 3.9, 3.0),
          color: varyColor(0.54 + seedRng() * 0.22),
        });
        lidarSamples.push({
          x: x + (seedRng() - 0.5) * 2.5,
          y: y + (seedRng() - 0.5) * 2.5,
          z: zEnd - 0.65,
          isRoof: false,
        });
      }
    }

    // Build single InstancedMesh for all basalt blocks
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const instancedBasalt = new THREE.InstancedMesh(boxGeo, rockMat, blockTransforms.length);
    instancedBasalt.castShadow = true;
    instancedBasalt.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < blockTransforms.length; i++) {
      const b = blockTransforms[i];
      dummy.position.copy(b.pos);
      dummy.scale.copy(b.scale);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      instancedBasalt.setMatrixAt(i, dummy.matrix);
      instancedBasalt.setColorAt(i, b.color);
    }
    instancedBasalt.instanceMatrix.needsUpdate = true;
    if (instancedBasalt.instanceColor) instancedBasalt.instanceColor.needsUpdate = true;
    this.group.add(instancedBasalt);
    this.disposables.push(boxGeo);

    // 3. Build glowing cyan LiDAR Point-Cloud Points mesh
    const count = lidarSamples.length;
    const positions = new Float32Array(count * 3);
    const revealed = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const isRoofPoint = new Uint8Array(count);

    for (let i = 0; i < count; i++) {
      const p = lidarSamples[i];
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      revealed[i] = 0.0;
      // Default glowing cyan
      colors[i * 3] = 0.18;
      colors[i * 3 + 1] = 0.92;
      colors[i * 3 + 2] = 1.0;
      isRoofPoint[i] = p.isRoof ? 1 : 0;
    }

    this.lidarData = {
      positions,
      revealed,
      colors,
      count,
      revealedCount: 0,
      isRoofPoint,
    };

    this.pointGeom = new THREE.BufferGeometry();
    this.pointGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.pointGeom.setAttribute('aRevealed', new THREE.BufferAttribute(revealed, 1));
    this.pointGeom.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    this.pointMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        attribute float aRevealed;
        attribute vec3 aColor;
        varying float vRevealed;
        varying vec3 vColor;
        uniform float uTime;
        uniform float uPixelRatio;
        void main() {
          vRevealed = aRevealed;
          vColor = aColor;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float pulse = 0.88 + 0.12 * sin(uTime * 2.4 + position.x * 0.7 + position.y * 0.5);
          gl_PointSize = aRevealed > 0.01 ? clamp((155.0 / max(-mvPos.z, 1.0)) * uPixelRatio * pulse, 2.5, 13.0) : 0.0;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vRevealed;
        varying vec3 vColor;
        void main() {
          if (vRevealed <= 0.01) discard;
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float core = smoothstep(1.0, 0.15, d);
          gl_FragColor = vec4(vColor * 1.45, core * vRevealed * 0.92);
        }
      `,
    });

    this.lidarPoints = new THREE.Points(this.pointGeom, this.pointMat);
    this.lidarPoints.frustumCulled = false;
    this.group.add(this.lidarPoints);
    this.disposables.push(this.pointGeom, this.pointMat);

    // 4. Subtle subterranean dust motes
    const dustCount = 260;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const inCavern = i > 110;
      if (inCavern) {
        dustPos[i * 3] = (seedRng() - 0.5) * (cavW - 2);
        dustPos[i * 3 + 1] = floorY + 0.5 + seedRng() * (cavH - 1);
        dustPos[i * 3 + 2] = -R - seedRng() * cavLen;
      } else {
        const a = seedRng() * Math.PI * 2;
        const r = seedRng() * (R - 1.2);
        dustPos[i * 3] = Math.cos(a) * r;
        dustPos[i * 3 + 1] = -seedRng() * D;
        dustPos[i * 3 + 2] = Math.sin(a) * r;
      }
    }
    this.dustGeom = new THREE.BufferGeometry();
    this.dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: config.id === 'mars' ? 0xd99a78 : 0x9ec5e6,
      size: 0.14,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    this.dustParticles = new THREE.Points(this.dustGeom, this.dustMat);
    this.group.add(this.dustParticles);
    this.disposables.push(this.dustGeom, this.dustMat);
  }

  private buildSkyDome(): THREE.Mesh {
    const skyGeo = new THREE.SphereGeometry(160, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE.Color(this.config.skyZenith) },
        uHorizon: { value: new THREE.Color(this.config.skyHorizon) },
        uGround: { value: new THREE.Color(this.config.skyGround) },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(mat3(modelMatrix) * position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        varying vec3 vWorldDir;
        void main() {
          float h = clamp(vWorldDir.y, -1.0, 1.0);
          vec3 col = h >= 0.0
            ? mix(uHorizon, uZenith, pow(max(h, 1e-4), 0.55))
            : mix(uHorizon, uGround, pow(max(-h, 1e-4), 0.45));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    this.disposables.push(skyGeo, skyMat);
    return new THREE.Mesh(skyGeo, skyMat);
  }

  private buildStarfield(): THREE.Points {
    const count = 320;
    const pos = new Float32Array(count * 3);
    const rng = this.createRng(777);
    for (let i = 0; i < count; i++) {
      const theta = rng() * Math.PI * 2;
      const phi = rng() * Math.PI * 0.44;
      const rad = 135;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
      pos[i * 3 + 1] = Math.cos(phi) * rad + 5;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: this.config.id === 'moon' ? 0xdbeeff : 0xffdfc2,
      size: 0.75,
      transparent: true,
      opacity: this.config.id === 'moon' ? 0.85 : 0.45,
      depthWrite: false,
    });
    this.disposables.push(geo, mat);
    return new THREE.Points(geo, mat);
  }

  private createRng(seed: number): () => number {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  update(time: number): void {
    this.pointMat.uniforms.uTime.value = time;
    this.dustParticles.position.y = Math.sin(time * 0.35) * 0.25;
  }

  /** Reveal LiDAR points within radius of origin; returns number of newly revealed points. */
  revealLidarAround(origin: THREE.Vector3, radius: number): number {
    const { positions, revealed, count } = this.lidarData;
    const r2 = radius * radius;
    let newlyRevealed = 0;

    for (let i = 0; i < count; i++) {
      if (revealed[i] >= 0.99) continue;
      const dx = positions[i * 3] - origin.x;
      const dy = positions[i * 3 + 1] - origin.y;
      const dz = positions[i * 3 + 2] - origin.z;
      if (dx * dx + dy * dy + dz * dz <= r2) {
        revealed[i] = 1.0;
        newlyRevealed++;
      }
    }

    if (newlyRevealed > 0) {
      this.lidarData.revealedCount += newlyRevealed;
      const attr = this.pointGeom.getAttribute('aRevealed') as THREE.BufferAttribute;
      attr.needsUpdate = true;
    }
    return newlyRevealed;
  }

  /** Highlight verified roof points above a stability zone in glowing emerald green. */
  markRoofVerified(zoneX: number, zoneZ: number, radius: number): void {
    const { positions, revealed, colors, isRoofPoint, count } = this.lidarData;
    const r2 = (radius + 5.5) * (radius + 5.5);
    let newlyRevealed = 0;

    for (let i = 0; i < count; i++) {
      if (!isRoofPoint[i]) continue;
      const dx = positions[i * 3] - zoneX;
      const dz = positions[i * 3 + 2] - zoneZ;
      if (dx * dx + dz * dz <= r2) {
        if (revealed[i] < 0.99) {
          revealed[i] = 1.0;
          newlyRevealed++;
        }
        colors[i * 3] = 0.25;
        colors[i * 3 + 1] = 1.0;
        colors[i * 3 + 2] = 0.62;
      }
    }

    this.lidarData.revealedCount += newlyRevealed;
    (this.pointGeom.getAttribute('aRevealed') as THREE.BufferAttribute).needsUpdate = true;
    (this.pointGeom.getAttribute('aColor') as THREE.BufferAttribute).needsUpdate = true;
  }

  getCoveragePercent(): number {
    if (this.lidarData.count === 0) return 0;
    // Scale slightly so 100% is reachable without hunting every single corner dot
    return Math.min(100, Math.round((this.lidarData.revealedCount / (this.lidarData.count * 0.82)) * 100));
  }

  /** Resolve rover position against shaft walls, cavern walls, floor, and basalt ledges. Returns true if snagged/collided. */
  resolveCollision(pos: THREE.Vector3, radius: number): { hitWall: boolean; grounded: boolean } {
    const R = this.config.shaftRadius - radius - 0.55;
    const D = this.config.shaftDepth;
    const halfW = this.config.cavernWidth * 0.5 - radius - 0.9;
    const cavMinZ = -this.config.shaftRadius - this.config.cavernLength + radius + 1.2;

    let hitWall = false;
    let grounded = false;

    // Floor clamp
    if (pos.y <= -D) {
      pos.y = -D;
      grounded = true;
    }

    // Surface clamp (don't go higher than rim)
    if (pos.y > 0.1) {
      pos.y = 0.1;
    }

    // Determine whether rover is in shaft or inside the lava tube cavern
    const inCavernBand = pos.y <= -D + this.config.cavernHeight - 1.5 && pos.z < -2.2;

    if (inCavernBand) {
      // Cavern walls
      if (pos.x < -halfW) {
        pos.x = -halfW;
        hitWall = true;
      } else if (pos.x > halfW) {
        pos.x = halfW;
        hitWall = true;
      }
      if (pos.z < cavMinZ) {
        pos.z = cavMinZ;
        hitWall = true;
      }
      // Don't go through cavern ceiling
      const maxCavY = -D + this.config.cavernHeight - 1.4;
      if (pos.z < -R && pos.y > maxCavY) {
        pos.y = maxCavY;
        hitWall = true;
      }
    } else {
      // Inside vertical shaft (or at rim)
      const dist = Math.hypot(pos.x, pos.z);
      if (dist > R) {
        const scale = R / dist;
        pos.x *= scale;
        pos.z *= scale;
        hitWall = true;
      }
    }

    // Collide with overhanging ledges inside the shaft
    for (const ledge of this.ledges) {
      const cx = Math.max(ledge.minX, Math.min(pos.x, ledge.maxX));
      const cy = Math.max(ledge.minY, Math.min(pos.y + 0.55, ledge.maxY));
      const cz = Math.max(ledge.minZ, Math.min(pos.z, ledge.maxZ));

      const dx = pos.x - cx;
      const dy = pos.y + 0.55 - cy;
      const dz = pos.z - cz;
      const d2 = dx * dx + dy * dy + dz * dz;

      if (d2 < radius * radius) {
        hitWall = true;
        // If rover is near the top of the ledge, rest on it
        if (pos.y >= ledge.maxY - 0.5) {
          pos.y = ledge.maxY;
          grounded = true;
        } else {
          // Push horizontally away from ledge center
          const pushX = pos.x - (ledge.minX + ledge.maxX) * 0.5;
          const pushZ = pos.z - (ledge.minZ + ledge.maxZ) * 0.5;
          const len = Math.hypot(pushX, pushZ) || 1;
          pos.x += (pushX / len) * 0.14;
          pos.z += (pushZ / len) * 0.14;
        }
      }
    }

    return { hitWall, grounded };
  }

  dispose(): void {
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables = [];
  }
}
