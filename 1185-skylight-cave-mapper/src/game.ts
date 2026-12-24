import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';

import { SoundSystem } from './audio';
import { CavernWorld } from './cavern';
import { HudController } from './hud';
import { MISSIONS } from './missions';
import { warmupShaders } from './shaderWarmup';
import type {
  GameHandle,
  GameScreen,
  GameStateSnapshot,
  MissionConfig,
  MissionId,
  SaveProgress,
  ScienceConceptId,
} from './types';

interface FallingDebris {
  mesh: THREE.Mesh;
  warningBeam: THREE.Mesh;
  warningRing: THREE.Mesh;
  active: boolean;
  phase: 'telegraph' | 'falling';
  timer: number;
  x: number;
  y: number;
  z: number;
  vy: number;
  rotSpeed: THREE.Vector3;
}

interface LidarPulse {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  age: number;
  maxAge: number;
  maxRadius: number;
  origin: THREE.Vector3;
  lastRevealR: number;
}

interface StabilityZoneRuntime {
  id: string;
  label: string;
  pos: THREE.Vector3;
  radius: number;
  verified: boolean;
  progress: number;
  pillarMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  pillarMat: THREE.MeshBasicMaterial;
  ringMat: THREE.MeshBasicMaterial;
}

interface MagneticPocketRuntime {
  pos: THREE.Vector3;
  radius: number;
  group: THREE.Group;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
}

interface PlacedPowerNode {
  mesh: THREE.Object3D;
  ring: THREE.Mesh;
  pos: THREE.Vector3;
}

const DEFAULT_SAVE: SaveProgress = {
  schemaVersion: 1,
  completedMissions: [],
  highScore: 0,
  seenConcepts: [],
  tutorialCompleted: false,
};

const ALL_CONCEPTS: ScienceConceptId[] = [
  'skylight',
  'lidar',
  'basalt',
  'tension',
  'power_node',
  'magnetic',
  'stability',
];

export class SkylightGame {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private timer = new THREE.Timer();
  private rafId = 0;

  private sound = new SoundSystem();
  private hud: HudController;
  private save: SaveProgress = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  // Lights (kept constant in scene graph)
  private hemiLight: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  private roverLight: THREE.PointLight;
  private droneLight: THREE.PointLight;

  // Loaded templates
  private roverTemplate: THREE.Group | null = null;
  private droneTemplate: THREE.Group | null = null;
  private landerTemplate: THREE.Group | null = null;
  private nodeTemplate: THREE.Group | null = null;
  private basaltTextures!: { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture };

  // Active mission objects
  private missionId: MissionId = 'moon';
  private config: MissionConfig = MISSIONS.moon;
  private cavern: CavernWorld | null = null;
  private dynamicGroup = new THREE.Group();

  private landerMesh: THREE.Object3D | null = null;
  private landerBeaconPos = new THREE.Vector3();
  private winchAnchorPos = new THREE.Vector3();

  private roverGroup = new THREE.Group();
  private roverPos = new THREE.Vector3(0, -1.5, 0);
  private roverVel = new THREE.Vector3();
  private roverYaw = Math.PI; // facing -Z into cavern
  private roverLidarHead: THREE.Object3D | null = null;
  private roverWheels: THREE.Object3D[] = [];

  private droneGroup = new THREE.Group();
  private dronePos = new THREE.Vector3(1.5, -0.5, 0);

  // Tether visual (dynamic segmented 3D tube-like strip using InstancedMesh links)
  private tetherLinks!: THREE.InstancedMesh;
  private tetherMat!: THREE.MeshStandardMaterial;
  private readonly tetherSegments = 26;

  // Stability scan beam visual
  private roofBeamMesh!: THREE.Mesh;
  private roofBeamMat!: THREE.MeshBasicMaterial;

  // Return beacon column from lander
  private returnBeaconMesh!: THREE.Mesh;
  private returnBeaconMat!: THREE.MeshBasicMaterial;

  // Pooled effects & hazards
  private pulses: LidarPulse[] = [];
  private debrisPool: FallingDebris[] = [];
  private stabilityZones: StabilityZoneRuntime[] = [];
  private magneticPockets: MagneticPocketRuntime[] = [];
  private powerNodes: PlacedPowerNode[] = [];

  // Gameplay state
  private screen: GameScreen = 'title';
  private paused = false;
  private manualPause = false;
  private modalPause = false;
  private simTime = 0;
  private score = 0;
  private lives = 3;
  private tension = 0;
  private battery = 100;
  private nodesLeft = 3;
  private debrisTimer = 4.0;
  private scanCooldown = 0;
  private stabilityTickTimer = 0;
  private lastResultVictory = false;
  private checkpointPos = new THREE.Vector3(0, -1.5, 0);

  // Educational state
  private tutorialStep: number | null = 0;
  private guideCursor = 0;

  // Camera orbit
  private camYaw = 0;
  private camPitch = 0.42;
  private camDist = 11.5;
  private draggingCam = false;
  private dragLastX = 0;
  private dragLastY = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private pointerDownTime = 0;
  private cameraShake = 0;

  // Input state
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private touchWinchDir = 0;
  private scanHeld = false;
  private gamepadScanPrev = false;
  private gamepadNodePrev = false;

  // Temp vectors
  private tmpVecA = new THREE.Vector3();
  private tmpVecB = new THREE.Vector3();
  private tmpMat = new THREE.Matrix4();
  private tmpQuat = new THREE.Quaternion();
  private tmpScale = new THREE.Vector3();
  private upVec = new THREE.Vector3(0, 1, 0);

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    // Scene & Fog
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(this.config.fogColor, this.config.fogDensity);
    this.scene.add(this.dynamicGroup);

    // Camera
    this.camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.25, 280);
    this.camera.position.set(0, 8, 16);

    // Composer with disciplined selective bloom
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth * 0.5, window.innerHeight * 0.5), 0.30, 0.42, 0.88);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // Constant light rig (4 total lights, always visible)
    this.hemiLight = new THREE.HemisphereLight(this.config.hemiSky, this.config.hemiGround, 1.85);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(this.config.sunColor, 3.2);
    this.dirLight.position.set(16, 42, 18);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 4;
    this.dirLight.shadow.camera.far = 110;
    this.dirLight.shadow.camera.left = -24;
    this.dirLight.shadow.camera.right = 24;
    this.dirLight.shadow.camera.top = 24;
    this.dirLight.shadow.camera.bottom = -24;
    this.dirLight.shadow.bias = -0.0005;
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    // Rover warm headlight fill
    this.roverLight = new THREE.PointLight(0xffe2b5, 68, 30, 1.5);
    this.scene.add(this.roverLight);

    // Drone glowing cyan scanner fill
    this.droneLight = new THREE.PointLight(0x38e0ff, 32, 20, 1.5);
    this.scene.add(this.droneLight);

    // HUD Controller
    this.hud = new HudController({
      onSelectMission: (id) => {
        this.sound.unlock();
        this.sound.playUiClick();
        if (this.missionId !== id) {
          this.loadMissionScene(id);
        }
      },
      onStartMission: (id) => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.startMission(id);
      },
      onToggleMute: () => this.sound.toggleMute(),
      onOpenGuide: () => {
        this.sound.unlock();
        this.sound.playUiClick();
        this.openNextGuideCard();
      },
      onCloseScience: () => {
        this.sound.playUiClick();
        this.modalPause = false;
      },
      onSkipTutorial: () => {
        this.sound.playUiClick();
        this.tutorialStep = null;
        this.save.tutorialCompleted = true;
        void this.persistProgress();
      },
      onScanPress: () => {
        this.sound.unlock();
        this.scanHeld = true;
        this.triggerScan();
      },
      onScanRelease: () => {
        this.scanHeld = false;
      },
      onDropNode: () => {
        this.sound.unlock();
        this.dropPowerNode();
      },
      onWinchInput: (dir) => {
        this.sound.unlock();
        this.touchWinchDir = dir;
      },
      onTouchMove: (x, y) => {
        this.touchMove.x = x;
        this.touchMove.y = y;
      },
      onResultPrimary: () => {
        this.sound.unlock();
        this.sound.playUiClick();
        if (this.lastResultVictory) {
          const nextMission: MissionId = this.missionId === 'moon' ? 'mars' : 'moon';
          this.hud.setSelectedMission(nextMission);
          this.startMission(nextMission);
        } else {
          this.retryFromCheckpoint();
        }
      },
      onResultMenu: () => {
        this.sound.playUiClick();
        this.screen = 'title';
        this.hud.showTitle();
      },
    });

    this.initPersistentEffects();
    this.bindInputs();
    this.handleResize();
  }

  async init(): Promise<void> {
    // Load persistent progress safely
    const loaded = await loadState<SaveProgress>('skylight_save_v1', DEFAULT_SAVE);
    if (loaded && typeof loaded === 'object') {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...loaded,
        completedMissions: Array.isArray(loaded.completedMissions) ? loaded.completedMissions : [],
        seenConcepts: Array.isArray(loaded.seenConcepts) ? loaded.seenConcepts : [],
        highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
        tutorialCompleted: Boolean(loaded.tutorialCompleted),
      };
    }

    this.unsubscribeAutoSave = registerAutoSave(() => ({ skylight_save_v1: this.save }), {
      intervalMs: 12000,
    });

    // Load textures, GLB models, and ambient audio in parallel
    await Promise.all([this.loadAssets(), this.sound.preload()]);

    // Build initial Moon mission backdrop for live animated title screen
    this.loadMissionScene('moon');

    // Warm up WebGL2 shaders before enabling Start CTA
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
      textures: [
        this.basaltTextures.map,
        this.basaltTextures.normalMap,
        this.basaltTextures.roughnessMap,
      ],
    });

    this.hud.setReady();
    this.hud.showTitle();
    this.registerWindowHandle();
    this.startLoop();
  }

  private async loadAssets(): Promise<void> {
    const texLoader = new THREE.TextureLoader();
    const loadTex = (url: string, isColor: boolean) =>
      new Promise<THREE.Texture>((resolve) => {
        texLoader.load(url, (tex) => {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(1.2, 1.2);
          if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
          resolve(tex);
        });
      });

    const gltfLoader = new GLTFLoader();
    const loadGlb = (url: string) =>
      new Promise<THREE.Group>((resolve) => {
        gltfLoader.load(url, (gltf) => {
          gltf.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
          resolve(gltf.scene);
        });
      });

    const [map, normalMap, roughnessMap, rover, drone, lander, powerNode] = await Promise.all([
      loadTex('assets/textures/basalt_albedo.png', true),
      loadTex('assets/textures/basalt_normal.png', false),
      loadTex('assets/textures/basalt_roughness.png', false),
      loadGlb('assets/models/rover.glb'),
      loadGlb('assets/models/drone.glb'),
      loadGlb('assets/models/lander.glb'),
      loadGlb('assets/models/power_node.glb'),
    ]);

    this.basaltTextures = { map, normalMap, roughnessMap };
    this.roverTemplate = rover;
    this.droneTemplate = drone;
    this.landerTemplate = lander;
    this.nodeTemplate = powerNode;
  }

  private initPersistentEffects(): void {
    // 1. Tether cable (instanced cylindrical links)
    const linkGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.0, 6);
    this.tetherMat = new THREE.MeshStandardMaterial({
      color: 0x6ce8ff,
      emissive: 0x1688aa,
      emissiveIntensity: 0.9,
      roughness: 0.35,
      metalness: 0.7,
    });
    this.tetherLinks = new THREE.InstancedMesh(linkGeo, this.tetherMat, this.tetherSegments);
    this.tetherLinks.frustumCulled = false;
    this.scene.add(this.tetherLinks);

    // 2. Pooled LiDAR pulse spheres (3 concurrent)
    const pulseGeo = new THREE.SphereGeometry(1, 24, 16);
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38e0ff,
        transparent: true,
        opacity: 0.0,
        wireframe: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(pulseGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.pulses.push({
        mesh,
        mat,
        active: false,
        age: 0,
        maxAge: 1.15,
        maxRadius: 18,
        origin: new THREE.Vector3(),
        lastRevealR: 0,
      });
    }

    // 3. Roof Stability upward scan beam
    const beamGeo = new THREE.CylinderGeometry(0.35, 1.4, 12, 12, 1, true);
    beamGeo.translate(0, 6, 0);
    this.roofBeamMat = new THREE.MeshBasicMaterial({
      color: 0x42f59b,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.roofBeamMesh = new THREE.Mesh(beamGeo, this.roofBeamMat);
    this.roofBeamMesh.visible = false;
    this.scene.add(this.roofBeamMesh);

    // 4. Return to Lander guidance beam
    const retGeo = new THREE.CylinderGeometry(0.8, 1.8, 46, 12, 1, true);
    this.returnBeaconMat = new THREE.MeshBasicMaterial({
      color: 0xffc857,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.returnBeaconMesh = new THREE.Mesh(retGeo, this.returnBeaconMat);
    this.returnBeaconMesh.visible = false;
    this.scene.add(this.returnBeaconMesh);

    // 5. Falling debris pool (4 rocks with dust telegraph beam + target ring)
    const rockGeo = new THREE.DodecahedronGeometry(0.72, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x5c534c,
      roughness: 0.92,
      metalness: 0.05,
    });
    const warnBeamGeo = new THREE.CylinderGeometry(0.18, 0.42, 36, 8, 1, true);
    const warnRingGeo = new THREE.RingGeometry(0.65, 1.05, 20);
    warnRingGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(rockGeo, rockMat);
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);

      const wbMat = new THREE.MeshBasicMaterial({
        color: 0xff9f43,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const warningBeam = new THREE.Mesh(warnBeamGeo, wbMat);
      warningBeam.visible = false;
      this.scene.add(warningBeam);

      const wrMat = new THREE.MeshBasicMaterial({
        color: 0xff5768,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const warningRing = new THREE.Mesh(warnRingGeo, wrMat);
      warningRing.visible = false;
      this.scene.add(warningRing);

      this.debrisPool.push({
        mesh,
        warningBeam,
        warningRing,
        active: false,
        phase: 'telegraph',
        timer: 0,
        x: 0,
        y: 0,
        z: 0,
        vy: 0,
        rotSpeed: new THREE.Vector3(2.2, 1.7, 2.5),
      });
    }

    // Add Rover & Drone groups to scene
    this.scene.add(this.roverGroup);
    this.scene.add(this.droneGroup);
  }

  private loadMissionScene(id: MissionId): void {
    this.missionId = id;
    this.config = MISSIONS[id];

    // Clear previous cavern & dynamic mission props
    if (this.cavern) {
      this.scene.remove(this.cavern.group);
      this.cavern.dispose();
      this.cavern = null;
    }
    while (this.dynamicGroup.children.length > 0) {
      this.dynamicGroup.remove(this.dynamicGroup.children[0]);
    }
    this.stabilityZones = [];
    this.magneticPockets = [];
    this.powerNodes = [];

    // Update lighting & fog to match Moon or Mars
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.set(this.config.fogColor);
    fog.density = this.config.fogDensity;
    this.hemiLight.color.set(this.config.hemiSky);
    this.hemiLight.groundColor.set(this.config.hemiGround);
    this.dirLight.color.set(this.config.sunColor);

    // Build basalt skylight shaft & lava tube cavern
    this.cavern = new CavernWorld(this.config, this.basaltTextures);
    this.scene.add(this.cavern.group);

    // Place Surface Lander on the rim edge with winch boom extending over shaft
    if (this.landerTemplate) {
      this.landerMesh = this.landerTemplate.clone(true);
      const rimZ = this.config.shaftRadius + 3.4;
      this.landerMesh.position.set(0, 0, rimZ);
      this.dynamicGroup.add(this.landerMesh);
      this.winchAnchorPos.set(0, 2.15, rimZ - 3.45);
      this.landerBeaconPos.set(0, -this.config.shaftDepth * 0.5, 0);
    }

    // Mount Rover & Drone meshes if not mounted yet
    if (this.roverGroup.children.length === 0 && this.roverTemplate) {
      const rClone = this.roverTemplate.clone(true);
      this.roverGroup.add(rClone);
      this.roverLidarHead = rClone.getObjectByName('LidarHead') ?? null;
      this.roverWheels = [];
      for (let i = 0; i < 4; i++) {
        const w = rClone.getObjectByName(`Wheel_${i}`);
        if (w) this.roverWheels.push(w);
      }
    }
    if (this.droneGroup.children.length === 0 && this.droneTemplate) {
      this.droneGroup.add(this.droneTemplate.clone(true));
    }

    // Create Stability Scan Zones on the cavern floor
    const pillarGeo = new THREE.CylinderGeometry(0.45, 0.45, 9.5, 12, 1, true);
    pillarGeo.translate(0, 4.75, 0);
    const ringGeo = new THREE.RingGeometry(2.3, 2.9, 28);
    ringGeo.rotateX(-Math.PI / 2);

    for (const zc of this.config.stabilityZones) {
      const pillarMat = new THREE.MeshBasicMaterial({
        color: 0xffc857,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffc857,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pillarMesh.position.set(zc.x, zc.y + 0.05, zc.z);
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(zc.x, zc.y + 0.08, zc.z);
      this.dynamicGroup.add(pillarMesh, ringMesh);

      this.stabilityZones.push({
        id: zc.id,
        label: zc.label,
        pos: new THREE.Vector3(zc.x, zc.y, zc.z),
        radius: zc.radius,
        verified: false,
        progress: 0,
        pillarMesh,
        ringMesh,
        pillarMat,
        ringMat,
      });
    }

    // Create Magnetic Pockets in the cavern
    const coreGeo = new THREE.OctahedronGeometry(0.95, 1);
    const orbRingGeo = new THREE.TorusGeometry(2.4, 0.08, 8, 28);
    for (const mp of this.config.magneticPockets) {
      const grp = new THREE.Group();
      grp.position.set(mp.x, mp.y, mp.z);

      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x9b51e0,
        emissive: 0xa855f7,
        emissiveIntensity: 1.8,
        transparent: true,
        opacity: 0.72,
        roughness: 0.2,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      grp.add(core);

      const ringMatA = new THREE.MeshBasicMaterial({
        color: 0xc084fc,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringMatB = new THREE.MeshBasicMaterial({
        color: 0xffb84d,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringA = new THREE.Mesh(orbRingGeo, ringMatA);
      const ringB = new THREE.Mesh(orbRingGeo, ringMatB);
      ringB.rotation.x = Math.PI * 0.5;
      grp.add(ringA, ringB);

      this.dynamicGroup.add(grp);
      this.magneticPockets.push({
        pos: new THREE.Vector3(mp.x, mp.y, mp.z),
        radius: mp.radius,
        group: grp,
        ringA,
        ringB,
      });
    }

    // Reset rover & state
    this.resetMissionState();
  }

  private resetMissionState(): void {
    this.roverPos.set(0, -1.6, 1.4);
    this.roverVel.set(0, 0, 0);
    this.roverYaw = Math.PI;
    this.checkpointPos.copy(this.roverPos);

    this.dronePos.set(1.6, -0.4, 1.4);
    this.tension = 0;
    this.battery = 100;
    this.score = 0;
    this.lives = 3;
    this.nodesLeft = this.config.startingNodes;
    this.debrisTimer = this.config.debrisInterval;
    this.scanCooldown = 0;
    this.camYaw = 0;
    this.camPitch = 0.42;

    for (const p of this.pulses) {
      p.active = false;
      p.mesh.visible = false;
    }
    for (const d of this.debrisPool) {
      d.active = false;
      d.mesh.visible = false;
      d.warningBeam.visible = false;
      d.warningRing.visible = false;
    }
    this.roofBeamMesh.visible = false;
    this.returnBeaconMesh.visible = false;

    this.syncVisualTransforms(0.016);
  }

  startMission(id: MissionId = this.missionId): void {
    this.loadMissionScene(id);
    this.screen = 'playing';
    this.paused = false;
    this.modalPause = false;
    this.manualPause = false;
    this.tutorialStep = this.save.tutorialCompleted ? null : 0;

    this.hud.showPlaying(id);
    this.hud.updateTutorial(this.tutorialStep);
    this.hud.updateHud(this.getSnapshot());

    // Initial welcome scan reveal right around the skylight opening so scene glows nicely
    this.cavern?.revealLidarAround(new THREE.Vector3(0, -4, 0), 8.5);
    this.maybeTriggerScienceCard('skylight');
  }

  private retryFromCheckpoint(): void {
    this.roverPos.copy(this.checkpointPos);
    this.roverVel.set(0, 0, 0);
    this.tension = 12;
    this.battery = Math.max(this.battery, 65);
    this.screen = 'playing';
    this.modalPause = false;
    this.hud.showPlaying(this.missionId);
    this.hud.updateTutorial(this.tutorialStep);
    this.hud.updateHud(this.getSnapshot());
  }

  private maybeTriggerScienceCard(concept: ScienceConceptId): void {
    if (this.save.seenConcepts.includes(concept)) return;
    this.save.seenConcepts.push(concept);
    void this.persistProgress();
    if (this.screen === 'playing') {
      this.modalPause = true;
      this.hud.showScienceCard(concept);
    }
  }

  private openNextGuideCard(): void {
    const pool = this.save.seenConcepts.length > 0 ? this.save.seenConcepts : ALL_CONCEPTS;
    const concept = pool[this.guideCursor % pool.length];
    this.guideCursor++;
    this.modalPause = true;
    this.hud.showScienceCard(concept);
  }

  private async persistProgress(): Promise<void> {
    await saveState('skylight_save_v1', this.save);
  }

  triggerScan(): void {
    if (this.screen !== 'playing' || this.paused || this.modalPause) return;
    if (this.scanCooldown > 0 || this.battery < 3) return;

    const pulse = this.pulses.find((p) => !p.active);
    if (!pulse) return;

    this.scanCooldown = 0.75;
    this.battery = Math.max(0, this.battery - 2.5);
    pulse.active = true;
    pulse.age = 0;
    pulse.lastRevealR = 0;
    pulse.origin.copy(this.roverPos).add(new THREE.Vector3(0, 0.9, 0));
    pulse.mesh.position.copy(pulse.origin);
    pulse.mesh.scale.setScalar(0.5);
    pulse.mesh.visible = true;
    pulse.mat.opacity = 0.7;

    this.sound.playLidarPing();

    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.hud.updateTutorial(this.tutorialStep);
    }
    this.maybeTriggerScienceCard('lidar');
  }

  dropPowerNode(): void {
    if (this.screen !== 'playing' || this.paused || this.modalPause) return;
    if (this.nodesLeft <= 0 || !this.nodeTemplate) return;

    this.nodesLeft--;
    const nodePos = new THREE.Vector3(this.roverPos.x, this.roverPos.y, this.roverPos.z);
    // Snap down to cavern floor if close to floor
    if (nodePos.y < -this.config.shaftDepth + 2.2) {
      nodePos.y = -this.config.shaftDepth;
    }

    const mesh = this.nodeTemplate.clone(true);
    mesh.position.copy(nodePos);
    this.dynamicGroup.add(mesh);

    const ringGeo = new THREE.RingGeometry(4.8, 5.2, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38e0ff,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(nodePos.x, nodePos.y + 0.08, nodePos.z);
    this.dynamicGroup.add(ring);

    this.powerNodes.push({ mesh, ring, pos: nodePos });
    this.score += 75;
    this.sound.playPowerNodeDrop();

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.hud.updateTutorial(this.tutorialStep);
    }
    this.maybeTriggerScienceCard('power_node');
  }

  private spawnDebris(): void {
    const slot = this.debrisPool.find((d) => !d.active);
    if (!slot) return;

    // Aim roughly near rover if rover is inside shaft, otherwise random inside shaft
    const inShaft = Math.hypot(this.roverPos.x, this.roverPos.z) < this.config.shaftRadius;
    let tx = (Math.random() - 0.5) * (this.config.shaftRadius * 1.1);
    let tz = (Math.random() - 0.5) * (this.config.shaftRadius * 1.1);
    if (inShaft && Math.random() < 0.65) {
      tx = this.roverPos.x + (Math.random() - 0.5) * 3.2;
      tz = this.roverPos.z + (Math.random() - 0.5) * 3.2;
    }

    slot.active = true;
    slot.phase = 'telegraph';
    slot.timer = 1.6;
    slot.x = tx;
    slot.z = tz;
    slot.y = 1.5;
    slot.vy = 0;

    slot.warningBeam.position.set(tx, -16, tz);
    slot.warningBeam.visible = true;
    slot.warningRing.position.set(tx, Math.max(-this.config.shaftDepth + 0.12, this.roverPos.y + 0.08), tz);
    slot.warningRing.visible = true;
    slot.mesh.visible = false;
  }

  private bindInputs(): void {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        if (this.screen === 'playing') e.preventDefault();
      }
      this.keys.add(e.code);

      if (e.code === 'KeyE' && !e.repeat) {
        this.sound.unlock();
        this.scanHeld = true;
        this.triggerScan();
      } else if (e.code === 'KeyF' && !e.repeat) {
        this.sound.unlock();
        this.dropPowerNode();
      } else if (e.code === 'Enter' && this.modalPause) {
        this.hud.hideScienceCard();
        this.modalPause = false;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyE') {
        this.scanHeld = false;
      }
    });

    // Pointer drag for camera orbit + quick click to trigger LiDAR scan
    this.canvas.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      if (this.screen !== 'playing') return;
      this.draggingCam = true;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      this.pointerDownX = e.clientX;
      this.pointerDownY = e.clientY;
      this.pointerDownTime = performance.now();
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.draggingCam) return;
      const dx = e.clientX - this.dragLastX;
      const dy = e.clientY - this.dragLastY;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      this.camYaw -= dx * 0.0055;
      this.camPitch = Math.max(0.14, Math.min(1.15, this.camPitch + dy * 0.0045));
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.draggingCam) return;
      this.draggingCam = false;
      const moved = Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY);
      const elapsed = performance.now() - this.pointerDownTime;
      if (moved < 8 && elapsed < 260 && this.screen === 'playing' && !this.modalPause) {
        this.triggerScan();
      }
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        this.camDist = Math.max(6.5, Math.min(18, this.camDist + e.deltaY * 0.008));
      },
      { passive: true }
    );

    window.addEventListener('resize', () => this.handleResize());
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.paused = false;
    });
  }

  private pollGamepad(): { moveX: number; moveY: number; winch: number } {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return { moveX: 0, moveY: 0, winch: 0 };

    const dz = (v: number) => (Math.abs(v) > 0.16 ? v : 0);
    const moveX = dz(pad.axes[0] || 0);
    const moveY = dz(pad.axes[1] || 0);
    const camX = dz(pad.axes[2] || 0);
    if (camX !== 0) this.camYaw -= camX * 0.03;

    let winch = 0;
    if (pad.buttons[5]?.pressed || pad.buttons[0]?.pressed) winch += 1; // RB or A -> Reel up
    if (pad.buttons[4]?.pressed || pad.buttons[1]?.pressed) winch -= 1; // LB or B -> Lower

    const scanBtn = Boolean(pad.buttons[2]?.pressed); // X
    if (scanBtn && !this.gamepadScanPrev) this.triggerScan();
    if (scanBtn) this.scanHeld = true;
    else if (this.gamepadScanPrev) this.scanHeld = false;
    this.gamepadScanPrev = scanBtn;

    const nodeBtn = Boolean(pad.buttons[3]?.pressed); // Y
    if (nodeBtn && !this.gamepadNodePrev) this.dropPowerNode();
    this.gamepadNodePrev = nodeBtn;

    return { moveX, moveY, winch };
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;
    this.cavern?.update(this.simTime);

    // Animate magnetic pockets & stability beacons even on title screen
    for (const mp of this.magneticPockets) {
      mp.ringA.rotation.y += dt * 1.4;
      mp.ringA.rotation.x += dt * 0.7;
      mp.ringB.rotation.z -= dt * 1.6;
    }
    for (const sz of this.stabilityZones) {
      sz.ringMesh.rotation.z += dt * 0.65;
    }

    if (this.screen !== 'playing' || this.paused || this.manualPause || this.modalPause) {
      this.sound.updateContinuous(dt, 0, 0, false);
      this.updateCamera(dt);
      return;
    }

    // Gather input
    const gp = this.pollGamepad();
    let inX = this.touchMove.x + gp.moveX;
    let inZ = this.touchMove.y + gp.moveY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inX += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inZ += 1;

    const inLen = Math.hypot(inX, inZ);
    if (inLen > 1) {
      inX /= inLen;
      inZ /= inLen;
    }

    let winchDir = this.touchWinchDir + gp.winch;
    if (this.keys.has('Space') || this.keys.has('KeyR') || this.keys.has('PageUp')) winchDir += 1;
    if (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('KeyQ') || this.keys.has('PageDown')) {
      winchDir -= 1;
    }
    winchDir = Math.max(-1, Math.min(1, winchDir));

    // Transform horizontal input relative to camera yaw
    const sinY = Math.sin(this.camYaw);
    const cosY = Math.cos(this.camYaw);
    const worldMoveX = inX * cosY + inZ * sinY;
    const worldMoveZ = -inX * sinY + inZ * cosY;

    const powerFactor = this.battery > 1 ? 1.0 : 0.35;
    const horizSpeed = 7.4 * powerFactor;
    const winchSpeed = 7.2 * powerFactor;

    const targetVx = worldMoveX * horizSpeed;
    const targetVz = worldMoveZ * horizSpeed;
    const targetVy = winchDir * winchSpeed;

    const accel = 7.5;
    this.roverVel.x += (targetVx - this.roverVel.x) * Math.min(1, accel * dt);
    this.roverVel.z += (targetVz - this.roverVel.z) * Math.min(1, accel * dt);
    this.roverVel.y += (targetVy - this.roverVel.y) * Math.min(1, accel * dt);

    // Magnetic pocket tug & extra battery drain
    let inMagnetic = false;
    for (const mp of this.magneticPockets) {
      const dist = this.roverPos.distanceTo(mp.pos);
      if (dist < mp.radius) {
        inMagnetic = true;
        const pull = (1 - dist / mp.radius) * 4.2;
        this.tmpVecA.subVectors(mp.pos, this.roverPos).normalize();
        this.roverVel.x += this.tmpVecA.x * pull * dt;
        this.roverVel.z += this.tmpVecA.z * pull * dt;
        this.maybeTriggerScienceCard('magnetic');
      }
    }

    // Apply motion & resolve cavern collision
    this.roverPos.addScaledVector(this.roverVel, dt);
    const col = this.cavern ? this.cavern.resolveCollision(this.roverPos, 0.95) : { hitWall: false, grounded: false };

    if (Math.hypot(this.roverVel.x, this.roverVel.z) > 0.35) {
      const targetYaw = Math.atan2(-this.roverVel.x, -this.roverVel.z);
      let diff = targetYaw - this.roverYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.roverYaw += diff * Math.min(1, 8 * dt);
    }

    // Checkpoint update when reaching cavern floor safely
    if (this.roverPos.y <= -this.config.shaftDepth + 1.2 && Math.abs(this.roverPos.z) < this.config.shaftRadius + 2) {
      this.checkpointPos.set(0, -this.config.shaftDepth, -2.5);
    } else if (this.roverPos.y <= -this.config.shaftDepth * 0.5 && this.checkpointPos.y > -this.config.shaftDepth * 0.45) {
      this.checkpointPos.set(this.roverPos.x, this.roverPos.y, this.roverPos.z);
    }

    // Check Power Node proximity
    let nearNode = false;
    for (const node of this.powerNodes) {
      if (this.roverPos.distanceTo(node.pos) <= 6.2) {
        nearNode = true;
        break;
      }
    }

    // Battery dynamics
    const movingMag = Math.hypot(this.roverVel.x, this.roverVel.y, this.roverVel.z);
    if (nearNode || this.roverPos.y > -2.8) {
      this.battery = Math.min(100, this.battery + 24 * dt);
    } else {
      const drain = (0.85 + movingMag * 0.22 + (inMagnetic ? 3.8 : 0)) * dt;
      this.battery = Math.max(0, this.battery - drain);
      if (this.battery < 45) {
        this.maybeTriggerScienceCard('power_node');
      }
    }

    // Tether Tension dynamics
    const speedStress = Math.max(0, movingMag - 5.2) * 3.8;
    const snagStress = col.hitWall && movingMag > 1.2 ? 20.0 : 0;
    const deepHorizontalDrag =
      this.roverPos.z < -this.config.shaftRadius - 4 && movingMag > 3.5 ? 4.5 : 0;

    if (speedStress + snagStress + deepHorizontalDrag > 0) {
      this.tension = Math.min(100, this.tension + (speedStress + snagStress + deepHorizontalDrag) * dt);
    } else {
      // Ease tension when paused or moving gently
      const coolRate = nearNode ? 22 : movingMag < 1.2 ? 17 : 8.5;
      this.tension = Math.max(0, this.tension - coolRate * dt);
    }

    if (this.tension >= 40) {
      this.maybeTriggerScienceCard('tension');
    }

    if (this.tension >= 100) {
      this.handleTetherSnap();
      return;
    }

    // Educational skylight trigger & tutorial progression checks
    if (-this.roverPos.y >= 5.5) {
      this.maybeTriggerScienceCard('skylight');
    }
    if (this.tutorialStep === 0 && -this.roverPos.y >= 7.5) {
      this.tutorialStep = 1;
      this.hud.updateTutorial(this.tutorialStep);
    }

    // Update LiDAR pulse spheres
    this.scanCooldown = Math.max(0, this.scanCooldown - dt);
    for (const p of this.pulses) {
      if (!p.active) continue;
      p.age += dt;
      const t = p.age / p.maxAge;
      if (t >= 1) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const radius = 0.8 + t * p.maxRadius;
      p.mesh.scale.setScalar(radius);
      p.mat.opacity = (1 - t) * 0.65;
      if (radius - p.lastRevealR >= 1.8) {
        p.lastRevealR = radius;
        const gained = this.cavern?.revealLidarAround(p.origin, radius) ?? 0;
        if (gained > 0) {
          this.score += gained * 2;
          if (this.cavern && this.cavern.getCoveragePercent() >= 12) {
            this.maybeTriggerScienceCard('basalt');
          }
        }
      }
    }

    // Falling debris spawner & update
    this.debrisTimer -= dt;
    if (this.debrisTimer <= 0) {
      this.debrisTimer = this.config.debrisInterval * (0.8 + Math.random() * 0.4);
      if (-this.roverPos.y > 4 && -this.roverPos.y < this.config.shaftDepth - 1) {
        this.spawnDebris();
      }
    }

    for (const d of this.debrisPool) {
      if (!d.active) continue;
      if (d.phase === 'telegraph') {
        d.timer -= dt;
        d.warningRing.scale.setScalar(0.85 + Math.sin(this.simTime * 14) * 0.15);
        if (d.timer <= 0) {
          d.phase = 'falling';
          d.mesh.position.set(d.x, d.y, d.z);
          d.mesh.visible = true;
          d.warningBeam.visible = false;
        }
      } else {
        d.vy -= 18 * this.config.gravityScale * dt;
        d.y += d.vy * dt;
        d.mesh.position.set(d.x, d.y, d.z);
        d.mesh.rotation.x += d.rotSpeed.x * dt;
        d.mesh.rotation.y += d.rotSpeed.y * dt;

        // Check rover hit
        if (d.mesh.position.distanceTo(this.roverPos) < 1.55) {
          this.tension = Math.min(100, this.tension + 34);
          this.cameraShake = 0.35;
          this.sound.playImpact();
          d.active = false;
          d.mesh.visible = false;
          d.warningRing.visible = false;
          this.maybeTriggerScienceCard('tension');
          if (this.tension >= 100) {
            this.handleTetherSnap();
            return;
          }
          continue;
        }

        if (d.y <= -this.config.shaftDepth) {
          d.active = false;
          d.mesh.visible = false;
          d.warningRing.visible = false;
        }
      }
    }

    // Stability Zone checking & Roof Scan hold mechanic
    let activeZone: StabilityZoneRuntime | null = null;
    for (const sz of this.stabilityZones) {
      if (sz.verified) continue;
      const distXZ = Math.hypot(this.roverPos.x - sz.pos.x, this.roverPos.z - sz.pos.z);
      const distY = Math.abs(this.roverPos.y - sz.pos.y);
      if (distXZ <= sz.radius && distY <= 3.0) {
        activeZone = sz;
        this.maybeTriggerScienceCard('stability');
        break;
      }
    }

    if (activeZone && this.scanHeld) {
      activeZone.progress = Math.min(1, activeZone.progress + dt * 0.48);
      this.roofBeamMesh.visible = true;
      this.roofBeamMesh.position.set(this.roverPos.x, this.roverPos.y + 0.9, this.roverPos.z);
      this.roofBeamMesh.rotation.y += dt * 2.8;

      this.stabilityTickTimer -= dt;
      if (this.stabilityTickTimer <= 0) {
        this.stabilityTickTimer = 0.22;
        this.sound.playStabilityTick(activeZone.progress);
      }

      if (activeZone.progress >= 1) {
        activeZone.verified = true;
        activeZone.pillarMat.color.setHex(0x42f59b);
        activeZone.ringMat.color.setHex(0x42f59b);
        activeZone.pillarMat.opacity = 0.22;
        this.roofBeamMesh.visible = false;
        this.score += 350;
        this.cavern?.markRoofVerified(activeZone.pos.x, activeZone.pos.z, activeZone.radius);
        this.sound.playStabilityComplete();

        if (this.tutorialStep === 3) {
          this.tutorialStep = null;
          this.save.tutorialCompleted = true;
          this.hud.updateTutorial(null);
          void this.persistProgress();
        }
      }
    } else {
      this.roofBeamMesh.visible = false;
      for (const sz of this.stabilityZones) {
        if (!sz.verified && sz !== activeZone) {
          sz.progress = Math.max(0, sz.progress - dt * 0.3);
        }
      }
    }

    // Check if ready to return to lander
    const snap = this.getSnapshot();
    this.returnBeaconMesh.visible = snap.readyToReturn;
    if (snap.readyToReturn) {
      this.returnBeaconMesh.position.set(0, -this.config.shaftDepth * 0.5, 0);
      this.returnBeaconMat.opacity = 0.16 + Math.sin(this.simTime * 3.5) * 0.06;

      if (snap.depth <= 2.6) {
        this.handleMissionComplete();
        return;
      }
    }

    // Update audio & visuals
    this.sound.updateContinuous(dt, winchDir, this.tension, true);
    this.syncVisualTransforms(dt);
    this.updateCamera(dt);
    this.hud.updateHud(this.getSnapshot());
  }

  private syncVisualTransforms(dt: number): void {
    // Rover transform
    this.roverGroup.position.copy(this.roverPos);
    this.roverGroup.rotation.y = this.roverYaw;
    if (this.roverLidarHead) {
      this.roverLidarHead.rotation.y += dt * 1.9;
    }
    const wheelSpin = Math.hypot(this.roverVel.x, this.roverVel.z) * dt * 2.5;
    for (const w of this.roverWheels) {
      w.rotation.x -= wheelSpin;
    }

    // Rover warm headlight position (projected ahead of rover nose)
    this.roverLight.position.set(
      this.roverPos.x - Math.sin(this.roverYaw) * 1.9,
      this.roverPos.y + 0.9,
      this.roverPos.z - Math.cos(this.roverYaw) * 1.9
    );

    // Companion LiDAR Drone smoothly hovers & orbits near the rover
    const orbitAngle = this.simTime * 1.15;
    const targetDroneX = this.roverPos.x + Math.cos(orbitAngle) * 1.75;
    const targetDroneY = this.roverPos.y + 1.85 + Math.sin(this.simTime * 2.6) * 0.22;
    const targetDroneZ = this.roverPos.z + Math.sin(orbitAngle) * 1.75;
    this.dronePos.lerp(this.tmpVecA.set(targetDroneX, targetDroneY, targetDroneZ), Math.min(1, dt * 4.5));
    this.droneGroup.position.copy(this.dronePos);
    this.droneGroup.rotation.y = -orbitAngle;
    this.droneLight.position.copy(this.dronePos);

    // Update shadow light target to follow rover smoothly
    this.dirLight.target.position.copy(this.roverPos);

    // Update 3D Tether Cable from Lander Winch Boom Tip to Rover Rear Anchor
    const start = this.winchAnchorPos;
    const end = this.tmpVecB.set(this.roverPos.x, this.roverPos.y + 0.65, this.roverPos.z);

    // Color tether by tension
    if (this.tension >= 70) {
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 18);
      this.tetherMat.color.setRGB(1.0, 0.22 + pulse * 0.2, 0.28);
      this.tetherMat.emissive.setRGB(0.95, 0.15, 0.2);
      this.tetherMat.emissiveIntensity = 1.6;
    } else if (this.tension >= 42) {
      this.tetherMat.color.setHex(0xffbe4d);
      this.tetherMat.emissive.setHex(0xd97706);
      this.tetherMat.emissiveIntensity = 1.15;
    } else {
      this.tetherMat.color.setHex(0x6ce8ff);
      this.tetherMat.emissive.setHex(0x1688aa);
      this.tetherMat.emissiveIntensity = 0.85;
    }

    const sagAmount = Math.max(0.05, (1 - this.tension / 100) * 1.4);
    const vibrate = this.tension > 60 ? ((this.tension - 60) / 40) * 0.08 : 0;

    let prev = start.clone();
    for (let i = 1; i <= this.tetherSegments; i++) {
      const t = i / this.tetherSegments;
      const cur = new THREE.Vector3().lerpVectors(start, end, t);
      // Catenary sag + slight tension vibration
      const sag = Math.sin(t * Math.PI) * sagAmount;
      cur.y -= sag * 0.45;
      cur.z += sag * 0.25;
      if (vibrate > 0) {
        cur.x += Math.sin(this.simTime * 42 + i * 1.3) * vibrate;
      }

      const mid = this.tmpVecA.addVectors(prev, cur).multiplyScalar(0.5);
      const diff = new THREE.Vector3().subVectors(cur, prev);
      const len = Math.max(0.01, diff.length());
      this.tmpQuat.setFromUnitVectors(this.upVec, diff.normalize());
      this.tmpScale.set(1, len + 0.03, 1);
      this.tmpMat.compose(mid, this.tmpQuat, this.tmpScale);
      this.tetherLinks.setMatrixAt(i - 1, this.tmpMat);
      prev = cur;
    }
    this.tetherLinks.instanceMatrix.needsUpdate = true;
  }

  private updateCamera(dt: number): void {
    if (this.screen === 'title') {
      // Scenic low-angle orbiting camera showcasing the Surface Lander, skylight pit, and starfield
      const ang = 0.55 + Math.sin(this.simTime * 0.22) * 0.45;
      const camX = Math.sin(ang) * 15.5;
      const camZ = Math.cos(ang) * 15.5 + 3.5;
      this.camera.position.set(camX, 5.2, camZ);
      this.camera.lookAt(0, 0.8, 3.5);
      return;
    }

    const horiz = Math.cos(this.camPitch) * this.camDist;
    const vert = Math.sin(this.camPitch) * this.camDist + 1.8;
    let targetX = this.roverPos.x + Math.sin(this.camYaw) * horiz;
    let targetY = this.roverPos.y + vert;
    let targetZ = this.roverPos.z + Math.cos(this.camYaw) * horiz;

    // Keep camera inside cavern ceiling when deep inside lava tube
    if (this.roverPos.z < -this.config.shaftRadius + 1) {
      const maxCamY = -this.config.shaftDepth + this.config.cavernHeight - 1.2;
      targetY = Math.min(targetY, maxCamY);
    }

    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - dt);
      targetX += (Math.random() - 0.5) * this.cameraShake * 1.4;
      targetY += (Math.random() - 0.5) * this.cameraShake * 1.4;
    }

    this.camera.position.lerp(this.tmpVecA.set(targetX, targetY, targetZ), Math.min(1, dt * 6.5));
    this.camera.lookAt(this.roverPos.x, this.roverPos.y + 0.9, this.roverPos.z);
  }

  private handleTetherSnap(): void {
    this.lives = Math.max(0, this.lives - 1);
    this.screen = 'gameover';
    this.lastResultVictory = false;
    this.sound.playTetherSnap();
    this.sound.updateContinuous(0.016, 0, 0, false);

    const snap = this.getSnapshot();
    this.hud.showResult({
      victory: false,
      mission: this.missionId,
      coverage: snap.coverage,
      stabilityDone: snap.stabilityDone,
      stabilityTotal: snap.stabilityTotal,
      score: this.score,
    });
  }

  private handleMissionComplete(): void {
    this.screen = 'gameover';
    this.lastResultVictory = true;
    this.score += 500 + Math.round(this.battery * 4);
    this.sound.playMissionComplete();
    this.sound.updateContinuous(0.016, 0, 0, false);

    if (!this.save.completedMissions.includes(this.missionId)) {
      this.save.completedMissions.push(this.missionId);
    }
    this.save.highScore = Math.max(this.save.highScore, this.score);
    void this.persistProgress();

    const snap = this.getSnapshot();
    this.hud.showResult({
      victory: true,
      mission: this.missionId,
      coverage: snap.coverage,
      stabilityDone: snap.stabilityDone,
      stabilityTotal: snap.stabilityTotal,
      score: this.score,
    });
  }

  getSnapshot(): GameStateSnapshot {
    const coverage = this.cavern?.getCoveragePercent() ?? 0;
    const stabilityDone = this.stabilityZones.filter((z) => z.verified).length;
    const stabilityTotal = this.stabilityZones.length;
    const readyToReturn = coverage >= this.config.targetCoverage && stabilityDone >= stabilityTotal;

    let inStabilityZone = false;
    let stabilityProgress = 0;
    for (const sz of this.stabilityZones) {
      if (sz.verified) continue;
      if (
        Math.hypot(this.roverPos.x - sz.pos.x, this.roverPos.z - sz.pos.z) <= sz.radius &&
        Math.abs(this.roverPos.y - sz.pos.y) <= 3.0
      ) {
        inStabilityZone = true;
        stabilityProgress = sz.progress;
        break;
      }
    }

    let inMagneticPocket = false;
    for (const mp of this.magneticPockets) {
      if (this.roverPos.distanceTo(mp.pos) < mp.radius) {
        inMagneticPocket = true;
        break;
      }
    }

    let nearPowerNode = false;
    for (const n of this.powerNodes) {
      if (this.roverPos.distanceTo(n.pos) <= 6.2) {
        nearPowerNode = true;
        break;
      }
    }

    let objective = `Map cave with LiDAR (${coverage}/${this.config.targetCoverage}%) & verify ${stabilityTotal} roof zones`;
    if (readyToReturn) {
      objective = 'Reel back up to the surface lander to complete mission!';
    } else if (coverage >= this.config.targetCoverage) {
      objective = `Verify remaining Roof Stability zones (${stabilityDone}/${stabilityTotal})`;
    } else if (stabilityDone >= stabilityTotal) {
      objective = `Increase LiDAR Map Coverage to ${this.config.targetCoverage}% (${coverage}%)`;
    }

    return {
      screen: this.screen,
      mission: this.missionId,
      score: this.score,
      lives: this.lives,
      depth: Math.max(0, -this.roverPos.y),
      tension: this.tension,
      battery: this.battery,
      coverage,
      targetCoverage: this.config.targetCoverage,
      stabilityDone,
      stabilityTotal,
      nodesLeft: this.nodesLeft,
      objective,
      readyToReturn,
      inStabilityZone,
      stabilityProgress,
      inMagneticPocket,
      nearPowerNode,
      paused: this.paused || this.manualPause || this.modalPause,
      player: {
        x: Math.round(this.roverPos.x * 100) / 100,
        y: Math.round(this.roverPos.y * 100) / 100,
        z: Math.round(this.roverPos.z * 100) / 100,
      },
    };
  }

  private handleResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.floor(w * 0.5), Math.floor(h * 0.5));
  }

  private startLoop(): void {
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      this.timer.update(now);
      const dt = Math.min(this.timer.getDelta(), 0.05);
      this.stepSimulation(dt);
      this.composer.render();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(1 / 60);
        }
      },
      pause() {
        self.manualPause = true;
      },
      resume() {
        self.manualPause = false;
        self.modalPause = false;
        self.hud.hideScienceCard();
      },
      startMission(id?: MissionId) {
        self.startMission(id ?? self.missionId);
      },
      triggerScan() {
        self.triggerScan();
      },
      dropPowerNode() {
        self.dropPowerNode();
      },
      teleportToZone(index: number) {
        const z = self.stabilityZones[index];
        if (!z) return;
        self.roverPos.set(z.pos.x, z.pos.y, z.pos.z);
        self.syncVisualTransforms(0.016);
      },
      teleportToSurface() {
        self.roverPos.set(0, -1.5, 0);
        self.syncVisualTransforms(0.016);
      },
    };
    window.game = handle;
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.cavern?.dispose();
    this.sound.dispose();
    this.renderer.dispose();
  }
}
