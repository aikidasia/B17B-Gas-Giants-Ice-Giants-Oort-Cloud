(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-1IPdwg/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-1IPdwg/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/dives.ts
  var CONCEPTS = {
    gap_and_shield: {
      id: "gap_and_shield",
      kicker: "DIVE 01 \u2022 ORBITAL MECHANICS & SHIELDING",
      title: "Threading the 2,000-km Gap with a Dish Shield",
      body: "After 13 years exploring Saturn, Cassini used one last gravity assist from the giant moon Titan to dive into the unexplored 2,000-km gap between Saturn\u2019s cloud tops and its innermost D-ring. Because tiny ice particles fly at over 120,000 km/h, flight controllers turn Cassini\u2019s 4-meter white High-Gain Antenna dish forward like an umbrella to shield the delicate instruments behind it!",
      realWorld: 'Real NASA/ESA engineers at JPL commanded Cassini\u2019s "ram-direction" shielding on its riskiest ring-plane crossings, listening with the Deep Space Network as microscopic dust grains pinged off the dish.',
      term: "High-Gain Antenna (HGA) Shield",
      shortDef: "Cassini\u2019s large white dish antenna, normally used to radio Earth, doubled as a protective shield against high-speed ring dust."
    },
    gravity_weighing: {
      id: "gravity_weighing",
      kicker: "DIVE 02 \u2022 DOPPLER GRAVITY SCIENCE",
      title: "How Do You Weigh Saturn\u2019s Rings Without a Scale?",
      body: "By flying BETWEEN Saturn and its rings, Cassini feels Saturn\u2019s huge gravity pulling downward and the rings\u2019 subtle gravity pulling upward! Stay inside the glowing golden Gravity Science band so the analog needle locks in the green zone. That tiny tug shifts Cassini\u2019s radio frequency\u2014letting scientists calculate the exact mass and age of the rings.",
      realWorld: "Using Doppler shift measurements on Earth\u2019s Deep Space Network antennas, Cassini revealed Saturn\u2019s rings weigh about 1.54 \xD7 10\xB9\u2079 kg\u2014roughly 40% of the icy moon Mimas\u2014proving the rings are surprisingly young!",
      term: "Doppler Gravity Science",
      shortDef: "Measuring tiny changes in a spacecraft\u2019s speed via radio waves to calculate the mass of nearby planets and rings."
    },
    magnetic_storms: {
      id: "magnetic_storms",
      kicker: "DIVE 03 \u2022 MAGNETOSPHERE & AURORAS",
      title: "Watch Out for Shiftable Magnetic Storms!",
      body: "Saturn\u2019s rapid spin generates powerful magnetic storms and glowing purple-pink auroral currents right inside the ring gap. Flying through a magnetic storm band scrambles telemetry readings (making the analog needle jitter) and nudges your spacecraft\u2019s orientation. Steer around the storm gaps or gently counter-steer your dish to stay locked!",
      realWorld: "Cassini\u2019s Magnetometer (MAG) discovered that Saturn\u2019s magnetic axis is aligned to within 0.01\xB0 of its spin axis\u2014a mystery planetary scientists still study today.",
      term: "Magnetic Storm / Aurora",
      shortDef: "Streams of electrically charged particles trapped by Saturn\u2019s magnetic field that cause radio static and instrument interference."
    },
    atmospheric_drag: {
      id: "atmospheric_drag",
      kicker: "DIVE 05 \u2022 UPPER ATMOSPHERE & DRAG",
      title: "Skimming Saturn\u2019s Golden Cloud Tops",
      body: "As the proximal dives tighten, Cassini skims closer to Saturn\u2019s hydrogen-and-helium upper atmosphere. Dipping too low creates atmospheric drag that pushes the spacecraft and heats the hull, while climbing too high scrapes dense D-ring ice chunks. Smooth, small adjustments keep you safe in the corridor.",
      realWorld: "During the final 5 orbits, Cassini\u2019s thrusters had to fire continuously just to keep the spacecraft from tumbling in Saturn\u2019s thin upper atmosphere\u2014directly sampling Saturn\u2019s air for the first time!",
      term: "Atmospheric Drag",
      shortDef: "Friction caused by gas molecules hitting a spacecraft as it dips into a planet\u2019s upper atmosphere."
    },
    dsn_attitude: {
      id: "dsn_attitude",
      kicker: "DIVE 10 \u2022 DEEP SPACE NETWORK & ATTITUDE",
      title: "Reaction Wheels & Deep Space Telemetry",
      body: "Saturn is over 1.4 billion kilometers from Earth\u2014radio signals take nearly 80 minutes to travel one way! Cassini cannot be joystick-flown live from Earth. Instead, engineers upload precise attitude sequences days in advance so its reaction wheels and thrusters automatically pivot the HGA shield on cue.",
      realWorld: "NASA\u2019s Deep Space Network (giant 70-meter dishes in California, Spain, and Australia) tracked Cassini\u2019s whisper-quiet 20-watt radio signal across the Solar System.",
      term: "Deep Space Network (DSN)",
      shortDef: "NASA\u2019s worldwide array of giant radio dishes that communicate with spacecraft billions of kilometers away."
    },
    planetary_protection: {
      id: "planetary_protection",
      kicker: "DIVE 22 \u2022 THE GRAND FINALE \u2022 SEPT 15, 2017",
      title: "Final Plunge: Protecting Enceladus\u2019s Ocean",
      body: "Cassini is nearly out of fuel. Earlier in the mission, it discovered geysers of liquid water erupting from a warm underground ocean on Saturn\u2019s icy moon Enceladus\u2014a prime place to search for extraterrestrial life! To guarantee Cassini can NEVER accidentally crash into and contaminate Enceladus, guide it on one final intentional plunge into Saturn\u2019s golden atmosphere while streaming last-second science data!",
      realWorld: "On September 15, 2017, Cassini plunged into Saturn at 113,000 km/h, fighting atmospheric torque with its thrusters to keep its antenna pointed at Earth until the very last second before vaporizing like a meteor.",
      term: "Planetary Protection",
      shortDef: "International space safety rules preventing Earth microbes on spacecraft from contaminating potentially habitable moons like Enceladus."
    }
  };
  var GLOSSARY_LIST = Object.values(CONCEPTS);
  var DIVE_TITLES = [
    ["Titan Swingby Entry", "First crossing of the unexplored 2,000-km gap"],
    ["First Gravity Pass", "Measuring the subtle tug of Saturn\u2019s rings"],
    ["Auroral Current", "First encounter with shiftable magnetic storms"],
    ["D-Ring Fringe", "Dense micro-meteoroid dust band along the inner ring"],
    ["Cloud-Top Skim", "Feeling the faint breath of Saturn\u2019s upper atmosphere"],
    ["Hexagon Horizon", "Swooping past Saturn\u2019s jet-stream cloud deck"],
    ["Ring-Plane Shear", "Angled ice streams sweep across the corridor"],
    ["Magnetosphere Pulse", "Dual auroral bands scramble gravity telemetry"],
    ["Inner Halo Dust", "High-velocity crystal sheets test HGA alignment"],
    ["DSN Lock Run", "Long-baseline gravity scan for NASA\u2019s Deep Space Network"],
    ["Mid-Campaign Tightening", "Corridor narrows as periapsis drops deeper"],
    ["Twin Storm Alley", "Rapid magnetic shifts demand calm attitude control"],
    ["Golden Arch Grazing", "Precision flight beneath luminous D-ring ringlets"],
    ["Doppler Peak Pass", "Peak gravitational sensitivity between planet and rings"],
    ["Charged Dust Veil", "Electrified ring dust paired with auroral static"],
    ["Deep Periapsis I", "Entering the final seven ultra-close proximal orbits"],
    ["Deep Periapsis II", "Atmospheric haze thickens along the lower boundary"],
    ["Atmosphere Sniff I", "Sampling hydrogen & helium while shielding from dust"],
    ["Atmosphere Sniff II", "Tightest stable orbit before the final plunge"],
    ["Ring Mass Convergence", "Locking in the final ring-mass decimal digits"],
    ["Penultimate Orbit", "One last gravity pass before the Grand Finale"],
    ["The Grand Finale", "Intentional plunge into Saturn to protect Enceladus!"]
  ];
  var DIVE_CONFIGS = DIVE_TITLES.map(([title, subtitle], idx) => {
    const id = idx + 1;
    const t = (id - 1) / 21;
    const isFinale = id === 22;
    let conceptId;
    if (id === 1) conceptId = "gap_and_shield";
    else if (id === 2) conceptId = "gravity_weighing";
    else if (id === 3) conceptId = "magnetic_storms";
    else if (id === 5) conceptId = "atmospheric_drag";
    else if (id === 10) conceptId = "dsn_attitude";
    else if (id === 22) conceptId = "planetary_protection";
    return {
      id,
      title,
      subtitle,
      gapRatio: isFinale ? 0.44 : Math.max(0.32, 0.54 - t * 0.21),
      durationSec: id === 1 ? 22 : isFinale ? 24 : 18 + Math.round(t * 6),
      scrollSpeed: 210 + t * 145,
      dustInterval: id === 1 ? 1.45 : Math.max(0.48, 1.25 - t * 0.72),
      dustSpeedMult: 0.9 + t * 0.55,
      curveAmp: id === 1 ? 0.035 : Math.min(0.115, 0.045 + t * 0.07),
      curveFreq: 0.95 + t * 0.65,
      stormCount: id < 3 ? 0 : isFinale ? 3 : Math.min(4, 1 + Math.floor((id - 2) / 5)),
      stormIntensity: id < 3 ? 0 : Math.min(1, 0.35 + t * 0.65),
      isFinale,
      conceptId
    };
  });
  function formatRingMassEstimate(completedCount) {
    if (completedCount <= 0) return "Scanning...";
    const trueVal = 1.54;
    const uncertainty = Math.max(0.01, (1 - Math.min(22, completedCount) / 22) * 0.42);
    const est = trueVal + (completedCount % 2 === 0 ? 1 : -1) * uncertainty * 0.35;
    return `${est.toFixed(2)} \xB1 ${uncertainty.toFixed(2)} \xD710\xB9\u2079 kg`;
  }

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    audio;
    storage;
    hud;
    screenState = "title";
    currentDiveIndex = 0;
    // 0..21
    score = 0;
    hull = 100;
    scienceConfidence = 0;
    progress = 0;
    // 0..1
    dustDeflected = 0;
    modalPaused = false;
    worldTime = 0;
    diveElapsed = 0;
    scrollX = 0;
    // Spacecraft state
    craftX = 180;
    craftY = 360;
    craftVy = 0;
    dishAngleRad = 0;
    // 0 = pointing right (+X)
    targetDishAngleRad = null;
    shieldFlash = 0;
    hurtFlash = 0;
    invulnTimer = 0;
    lockChimeCooldown = 0;
    stormSoundCooldown = 0;
    lastDamageSource = "dust";
    // Analog needle state
    needleAngleDeg = 0;
    inStorm = false;
    // Dive 1 Interactive Tutorial state
    tutorialStep = 1;
    tutorialMoved = false;
    tutorialRotated = false;
    tutorialLockedTime = 0;
    // Entities
    bgTile;
    enceladusImg;
    worldGfx;
    fxGfx;
    craftSprite;
    dustList = [];
    stormBands = [];
    sparks = [];
    dustSpawnTimer = 0;
    // Inputs
    cursors;
    keys;
    pointerDragging = false;
    pointerTargetY = null;
    touchDishDir = 0;
    boundResizeHandler = null;
    constructor() {
      super({ key: "GameScene" });
    }
    injectServices(audio, storage, hud) {
      this.audio = audio;
      this.storage = storage;
      this.hud = hud;
    }
    preload() {
      this.load.image("bg_space", "assets/backgrounds/saturn_deep_space.png");
      this.load.image("cassini", "assets/sprites/cassini_craft.png");
      this.load.image("dust_chunk", "assets/sprites/dust_chunk.png");
      this.load.image("enceladus", "assets/sprites/enceladus_moon.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.dustList = [];
      this.stormBands = [];
      this.sparks = [];
      this.modalPaused = false;
      this.pointerDragging = false;
      this.pointerTargetY = null;
      this.touchDishDir = 0;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "bg_space").setOrigin(0, 0).setDepth(0);
      this.fitBackgroundScale();
      this.enceladusImg = this.add.image(w * 0.84, h * 0.28, "enceladus").setDepth(1).setAlpha(0.75).setScale(0.45);
      this.worldGfx = this.add.graphics().setDepth(2);
      this.craftX = Math.max(110, Math.min(260, w * 0.22));
      this.craftY = h * 0.5;
      this.craftSprite = this.add.image(this.craftX, this.craftY, "cassini").setOrigin(0.54, 0.68).setDepth(5);
      this.updateCraftScale();
      this.fxGfx = this.add.graphics().setDepth(6);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          enter: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
        };
        this.input.keyboard.on("keydown-SPACE", () => this.handlePrimaryActionKey());
        this.input.keyboard.on("keydown-ENTER", () => this.handlePrimaryActionKey());
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio?.unlockAndStartBgm();
        if (this.screenState === "aiming" || this.screenState === "playing") {
          this.pointerDragging = true;
          this.pointerTargetY = pointer.y;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screenState !== "aiming" && this.screenState !== "playing") return;
        if (this.pointerDragging && pointer.isDown) {
          this.pointerTargetY = pointer.y;
        } else if (!pointer.wasTouch && this.screenState === "playing") {
          const dx = pointer.x - this.craftX;
          const dy = pointer.y - this.craftY;
          if (dx * dx + dy * dy > 400) {
            this.targetDishAngleRad = import_phaser.default.Math.Clamp(Math.atan2(dy, dx), -1.35, 1.35);
          }
        }
      });
      this.input.on("pointerup", () => {
        this.pointerDragging = false;
      });
      this.boundResizeHandler = () => this.handleResize();
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
          this.boundResizeHandler = null;
        }
        this.audio?.setThrusterIntensity(0);
      });
      this.screenState = "title";
      this.hud.showTitle();
      this.hud.syncSaveData(this.storage.data, this.storage.data.unlockedDive);
    }
    fitBackgroundScale() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile.setSize(w, h);
      const scaleY = h / 1024;
      this.bgTile.setTileScale(scaleY, scaleY);
    }
    updateCraftScale() {
      const minDim = Math.min(this.scale.width, this.scale.height);
      const scale = import_phaser.default.Math.Clamp(minDim / 1850, 0.24, 0.42);
      this.craftSprite.setScale(scale);
    }
    handleResize() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.fitBackgroundScale();
      this.updateCraftScale();
      this.craftX = Math.max(92, Math.min(250, w * 0.22));
      this.craftY = import_phaser.default.Math.Clamp(this.craftY, h * 0.16, h * 0.84);
      this.enceladusImg.setPosition(w * 0.84, h * 0.26);
    }
    handlePrimaryActionKey() {
      if (this.modalPaused) return;
      this.audio?.unlockAndStartBgm();
      if (this.screenState === "title") {
        this.startCampaignOrContinue();
      } else if (this.screenState === "briefing") {
        document.getElementById("concept-modal")?.classList.add("hidden");
        this.onConceptDismissed();
      } else if (this.screenState === "aiming") {
        this.launchCurrentDive();
      }
    }
    setTouchDishDir(dir) {
      this.touchDishDir = dir;
      if (dir !== 0) this.targetDishAngleRad = null;
    }
    setModalPaused(paused) {
      this.modalPaused = paused;
      if (paused) {
        this.audio?.setThrusterIntensity(0);
      }
    }
    startCampaignOrContinue() {
      this.audio?.unlockAndStartBgm();
      this.audio?.playUiClick();
      const targetDive = Math.max(1, Math.min(22, this.storage.data.unlockedDive));
      this.prepareDive(targetDive);
    }
    prepareDive(diveId) {
      const clampedId = Math.max(1, Math.min(22, Math.floor(diveId)));
      this.currentDiveIndex = clampedId - 1;
      const cfg = this.getDiveConfig();
      this.clearEntities();
      this.hull = 100;
      this.scienceConfidence = 0;
      this.progress = 0;
      this.diveElapsed = 0;
      this.dustDeflected = 0;
      this.craftVy = 0;
      this.dishAngleRad = 0;
      this.targetDishAngleRad = null;
      this.shieldFlash = 0;
      this.hurtFlash = 0;
      this.invulnTimer = 0;
      this.needleAngleDeg = 0;
      this.inStorm = false;
      this.dustSpawnTimer = 0.85;
      this.pointerTargetY = null;
      this.tutorialStep = 1;
      this.tutorialMoved = false;
      this.tutorialRotated = false;
      this.tutorialLockedTime = 0;
      const bounds = this.getCorridorBoundsAtX(this.craftX);
      this.craftY = (bounds.top + bounds.bottom) * 0.5;
      this.craftSprite.setPosition(this.craftX, this.craftY).setRotation(0).clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.enceladusImg.setVisible(Boolean(cfg.isFinale));
      this.buildStormBands(cfg);
      this.hud.syncSaveData(this.storage.data, cfg.id);
      this.pushTelemetry();
      if (cfg.conceptId && !this.storage.data.seenConcepts.includes(cfg.conceptId)) {
        const concept = CONCEPTS[cfg.conceptId];
        if (concept) {
          this.screenState = "briefing";
          this.hud.showAiming(cfg.id, cfg.title, cfg.isFinale);
          this.hud.showConceptBriefing(concept);
          this.storage.markConceptSeen(cfg.conceptId);
          return;
        }
      }
      this.screenState = "aiming";
      this.hud.showAiming(cfg.id, cfg.title, cfg.isFinale);
    }
    onConceptDismissed() {
      this.audio?.unlockAndStartBgm();
      this.audio?.playUiClick();
      if (this.screenState === "briefing") {
        const cfg = this.getDiveConfig();
        this.screenState = "aiming";
        if (cfg.id === 1) {
          this.launchCurrentDive();
        } else {
          this.hud.showAiming(cfg.id, cfg.title, cfg.isFinale);
        }
      }
    }
    launchCurrentDive() {
      if (this.screenState !== "aiming") return;
      this.audio?.unlockAndStartBgm();
      this.audio?.playLaunch();
      this.screenState = "playing";
      this.hud.showPlaying();
      for (let i = 0; i < 12; i++) {
        this.spawnSpark(this.craftX - 36, this.craftY, -180 - Math.random() * 140, (Math.random() - 0.5) * 90, 16769690, 3.2);
      }
    }
    nextDiveOrTitle() {
      this.audio?.playUiClick();
      const nextId = this.currentDiveIndex + 2;
      if (nextId <= 22) {
        this.prepareDive(nextId);
      } else {
        this.screenState = "title";
        this.enceladusImg.setVisible(true);
        this.hud.showTitle();
        this.hud.syncSaveData(this.storage.data, 22);
      }
    }
    replayCurrentDive() {
      this.audio?.playUiClick();
      this.prepareDive(this.currentDiveIndex + 1);
    }
    getDiveConfig() {
      return DIVE_CONFIGS[this.currentDiveIndex] || DIVE_CONFIGS[0];
    }
    clearEntities() {
      for (const d of this.dustList) {
        d.sprite.destroy();
      }
      this.dustList = [];
      this.stormBands = [];
      this.sparks = [];
    }
    buildStormBands(cfg) {
      this.stormBands = [];
      if (cfg.stormCount <= 0) return;
      const w = this.scale.width;
      const totalFlightPx = cfg.scrollSpeed * cfg.durationSec;
      for (let i = 0; i < cfg.stormCount; i++) {
        const frac = (i + 1) / (cfg.stormCount + 1);
        this.stormBands.push({
          x: w + totalFlightPx * frac * 0.85,
          width: 115 + cfg.stormIntensity * 55,
          phase: i * 1.9,
          shiftSpeed: 1.4 + cfg.stormIntensity * 1.3,
          shiftAmp: 0.16,
          gapCenterRatio: 0.35 + i * 37 % 30 / 100,
          gapHeightRatio: Math.max(0.32, 0.46 - cfg.stormIntensity * 0.12)
        });
      }
    }
    /**
     * Computes the top (Innermost D-Ring edge) and bottom (Saturn Cloud-Top horizon) Y coordinates
     * at a given screen X coordinate, smoothly undulating as Cassini flies through the gap.
     */
    getCorridorBoundsAtX(screenX) {
      const h = this.scale.height;
      const cfg = this.getDiveConfig();
      const gap = Math.max(150, h * cfg.gapRatio);
      const s = (this.scrollX + screenX) * 22e-4 * cfg.curveFreq;
      let center = h * 0.5 + Math.sin(s) * (h * cfg.curveAmp) + Math.cos(s * 0.55) * (h * cfg.curveAmp * 0.45);
      if (cfg.isFinale && this.progress > 0.72) {
        const plungeT = import_phaser.default.Math.Clamp((this.progress - 0.72) / 0.28, 0, 1);
        center += plungeT * h * 0.16;
      }
      const minTop = Math.max(76, h * 0.13);
      const maxBottom = h - Math.max(74, h * 0.12);
      let top = center - gap * 0.5;
      let bottom = center + gap * 0.5;
      if (top < minTop) {
        top = minTop;
        bottom = top + gap;
      }
      if (bottom > maxBottom) {
        bottom = maxBottom;
        top = Math.max(minTop, bottom - gap);
      }
      return { top, bottom, center: (top + bottom) * 0.5, gap: bottom - top };
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    /**
     * Deterministic simulation step (also called by window.game.sim(seconds)).
     */
    stepSimulation(dt) {
      if (this.modalPaused) {
        this.renderWorld();
        return;
      }
      this.worldTime += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      const cfg = this.getDiveConfig();
      if (this.screenState === "title") {
        this.scrollX += 65 * dt;
        this.bgTile.tilePositionX += 22 * dt;
        const bounds2 = this.getCorridorBoundsAtX(this.craftX);
        this.craftY = bounds2.center + Math.sin(this.worldTime * 1.4) * 18;
        this.dishAngleRad = Math.sin(this.worldTime * 0.9) * 0.14;
        this.craftSprite.setPosition(this.craftX, this.craftY).setRotation(this.dishAngleRad);
        this.enceladusImg.setVisible(true).setPosition(w * 0.83, h * 0.3 + Math.sin(this.worldTime * 0.7) * 6);
        this.renderWorld();
        return;
      }
      const input = this.readControls();
      if (this.screenState === "aiming" || this.screenState === "briefing") {
        this.bgTile.tilePositionX += 16 * dt;
        const bounds2 = this.getCorridorBoundsAtX(this.craftX);
        if (this.screenState === "aiming") {
          if (Math.abs(input.moveY) > 0.05) {
            this.pointerTargetY = null;
            this.craftY += input.moveY * 260 * dt;
          } else if (this.pointerTargetY !== null) {
            this.craftY += (this.pointerTargetY - this.craftY) * Math.min(1, dt * 8);
          }
          this.craftY = import_phaser.default.Math.Clamp(this.craftY, bounds2.top + 34, bounds2.bottom - 34);
          this.dishAngleRad = import_phaser.default.Math.Clamp(this.dishAngleRad + input.rotateDish * 2.4 * dt, -1.2, 1.2);
        }
        this.craftSprite.setPosition(this.craftX, this.craftY).setRotation(this.dishAngleRad);
        this.renderWorld();
        this.pushTelemetry();
        return;
      }
      if (this.screenState !== "playing") {
        this.audio?.setThrusterIntensity(0);
        this.updateSparks(dt);
        this.renderWorld();
        return;
      }
      this.diveElapsed += dt;
      this.progress = import_phaser.default.Math.Clamp(this.diveElapsed / cfg.durationSec, 0, 1);
      const speed = cfg.scrollSpeed;
      this.scrollX += speed * dt;
      this.bgTile.tilePositionX += speed * 0.24 * dt;
      const steerAccel = 980;
      const maxVy = 320;
      let thrusterActive = 0;
      if (Math.abs(input.moveY) > 0.05) {
        this.pointerTargetY = null;
        this.craftVy += input.moveY * steerAccel * dt;
        thrusterActive = Math.abs(input.moveY);
        this.tutorialMoved = true;
      } else if (this.pointerTargetY !== null && this.pointerDragging) {
        const diff = this.pointerTargetY - this.craftY;
        const desiredVy = import_phaser.default.Math.Clamp(diff * 5.2, -maxVy, maxVy);
        this.craftVy += (desiredVy - this.craftVy) * Math.min(1, dt * 10);
        thrusterActive = Math.min(1, Math.abs(diff) / 80);
        if (Math.abs(diff) > 16) this.tutorialMoved = true;
      } else {
        this.craftVy *= Math.pow(0.08, dt);
      }
      this.craftVy = import_phaser.default.Math.Clamp(this.craftVy, -maxVy, maxVy);
      this.craftY += this.craftVy * dt;
      this.craftY = import_phaser.default.Math.Clamp(this.craftY, 36, h - 36);
      this.audio?.setThrusterIntensity(thrusterActive);
      if (thrusterActive > 0.2 && Math.random() < 0.65) {
        const jetY = this.craftVy < 0 ? this.craftY + 14 : this.craftY - 14;
        this.spawnSpark(
          this.craftX - 24,
          jetY,
          -110 - Math.random() * 90,
          -this.craftVy * 0.45 + (Math.random() - 0.5) * 35,
          7923455,
          2.4
        );
      }
      if (Math.abs(input.rotateDish) > 0.05) {
        this.targetDishAngleRad = null;
        this.dishAngleRad = import_phaser.default.Math.Clamp(this.dishAngleRad + input.rotateDish * 2.85 * dt, -1.35, 1.35);
        this.tutorialRotated = true;
      } else if (this.targetDishAngleRad !== null) {
        const diff = this.targetDishAngleRad - this.dishAngleRad;
        this.dishAngleRad += diff * Math.min(1, dt * 10);
        if (Math.abs(diff) > 0.08) this.tutorialRotated = true;
      }
      this.inStorm = false;
      const bounds = this.getCorridorBoundsAtX(this.craftX);
      for (const band of this.stormBands) {
        band.x -= speed * 0.86 * dt;
        band.phase += band.shiftSpeed * dt;
        const halfW = band.width * 0.5;
        if (Math.abs(this.craftX - band.x) < halfW) {
          const shiftedGapCenter = bounds.top + bounds.gap * import_phaser.default.Math.Clamp(band.gapCenterRatio + Math.sin(band.phase) * band.shiftAmp, 0.2, 0.8);
          const gapHalf = bounds.gap * band.gapHeightRatio * 0.5;
          if (Math.abs(this.craftY - shiftedGapCenter) > gapHalf) {
            this.inStorm = true;
            this.dishAngleRad = import_phaser.default.Math.Clamp(
              this.dishAngleRad + Math.sin(this.worldTime * 11) * cfg.stormIntensity * 0.9 * dt,
              -1.35,
              1.35
            );
            if (this.stormSoundCooldown <= 0) {
              this.audio?.playStormStatic();
              this.stormSoundCooldown = 1.1;
            }
          }
        }
      }
      const normOffset = (this.craftY - bounds.center) / (bounds.gap * 0.5);
      const inOptimalBand = Math.abs(normOffset) <= 0.36;
      const hittingTopRing = this.craftY - 18 < bounds.top;
      const hittingBottomSaturn = this.craftY + 18 > bounds.bottom;
      let targetNeedle = import_phaser.default.Math.Clamp(normOffset * 68, -74, 74);
      if (this.inStorm) {
        targetNeedle += Math.sin(this.worldTime * 34) * (16 + cfg.stormIntensity * 18);
      }
      this.needleAngleDeg += (targetNeedle - this.needleAngleDeg) * Math.min(1, dt * 11);
      if (hittingTopRing || hittingBottomSaturn) {
        if (cfg.isFinale && hittingBottomSaturn && this.progress > 0.84) {
          this.scienceConfidence = Math.min(100, this.scienceConfidence + 28 * dt);
          if (Math.random() < 0.7) {
            this.spawnSpark(this.craftX + 18, this.craftY + 10, -140, -40 - Math.random() * 60, 16762980, 3.8);
          }
        } else {
          this.applyHullDamage(18 * dt, hittingTopRing ? "ring" : "saturn", false);
          if (hittingTopRing) this.craftVy = Math.max(this.craftVy, 95);
          if (hittingBottomSaturn) this.craftVy = Math.min(this.craftVy, -95);
        }
      } else if (inOptimalBand && !this.inStorm) {
        const rate = cfg.id === 1 ? 14 : 11.5;
        this.scienceConfidence = Math.min(100, this.scienceConfidence + rate * dt);
        this.score += 18 * dt;
        this.tutorialLockedTime += dt;
        if (this.lockChimeCooldown <= 0) {
          this.audio?.playTelemetryLock();
          this.lockChimeCooldown = 3.2;
        }
      } else if (Math.abs(normOffset) <= 0.65 && !this.inStorm) {
        this.scienceConfidence = Math.min(100, this.scienceConfidence + 4.2 * dt);
        this.score += 6 * dt;
      }
      this.dustSpawnTimer -= dt;
      if (this.dustSpawnTimer <= 0 && this.progress < 0.94) {
        this.spawnDustChunk(cfg);
        this.dustSpawnTimer = cfg.dustInterval * (0.78 + Math.random() * 0.44);
      }
      this.updateDustParticles(dt);
      if (cfg.id === 1) {
        if (this.tutorialStep === 1 && this.tutorialMoved) this.tutorialStep = 2;
        else if (this.tutorialStep === 2 && (this.tutorialRotated || this.dustDeflected > 0)) this.tutorialStep = 3;
        else if (this.tutorialStep === 3 && this.tutorialLockedTime > 2.2) this.tutorialStep = 4;
      }
      this.shieldFlash = Math.max(0, this.shieldFlash - dt * 3.5);
      this.hurtFlash = Math.max(0, this.hurtFlash - dt * 4);
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.lockChimeCooldown = Math.max(0, this.lockChimeCooldown - dt);
      this.stormSoundCooldown = Math.max(0, this.stormSoundCooldown - dt);
      this.craftSprite.setPosition(this.craftX, this.craftY).setRotation(this.dishAngleRad);
      if (this.hurtFlash > 0.05) {
        this.craftSprite.setTint(16732776).setTintMode(import_phaser.default.TintModes.FILL);
      } else {
        this.craftSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
      this.updateSparks(dt);
      this.renderWorld();
      this.pushTelemetry();
      if (this.hull <= 0) {
        this.handleDiveFailed();
      } else if (this.progress >= 1) {
        this.handleDiveComplete();
      }
    }
    readControls() {
      let moveY = 0;
      let rotateDish = 0;
      if (this.cursors) {
        if (this.cursors.up.isDown || this.keys.w.isDown) moveY -= 1;
        if (this.cursors.down.isDown || this.keys.s.isDown) moveY += 1;
        if (this.cursors.left.isDown || this.keys.a.isDown) rotateDish -= 1;
        if (this.cursors.right.isDown || this.keys.d.isDown) rotateDish += 1;
      }
      if (this.touchDishDir !== 0) {
        rotateDish = this.touchDishDir;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        const ly = pad.axes[1] ?? 0;
        const rx = pad.axes[2] ?? 0;
        const ry = pad.axes[3] ?? 0;
        if (Math.abs(ly) > 0.18) moveY = ly;
        if (Math.abs(rx) > 0.25 || Math.abs(ry) > 0.25) {
          this.targetDishAngleRad = import_phaser.default.Math.Clamp(Math.atan2(ry, Math.max(0.2, rx)), -1.35, 1.35);
        }
        if (pad.buttons[4]?.pressed) rotateDish = -1;
        if (pad.buttons[5]?.pressed) rotateDish = 1;
        if (pad.buttons[0]?.pressed && this.screenState === "aiming") {
          this.launchCurrentDive();
        }
        break;
      }
      return { moveY, rotateDish };
    }
    spawnDustChunk(cfg) {
      const w = this.scale.width;
      const rightBounds = this.getCorridorBoundsAtX(w + 40);
      const fromRing = cfg.id >= 2 && Math.random() < 0.42;
      const spawnX = w + 45;
      const spawnY = fromRing ? rightBounds.top + 14 + Math.random() * 28 : rightBounds.top + 28 + Math.random() * Math.max(40, rightBounds.gap - 56);
      const baseSpeed = (220 + Math.random() * 95) * cfg.dustSpeedMult;
      const vy = fromRing ? 55 + Math.random() * 75 : (Math.random() - 0.5) * 42;
      const scale = 0.11 + Math.random() * 0.08;
      const sprite = this.add.image(spawnX, spawnY, "dust_chunk").setScale(scale).setDepth(4);
      this.dustList.push({
        sprite,
        vx: -baseSpeed,
        vy,
        rotSpeed: (Math.random() - 0.5) * 4.5,
        radius: 13 + scale * 48,
        deflected: false,
        life: 10
      });
    }
    updateDustParticles(dt) {
      const craftRadius = 36;
      for (let i = this.dustList.length - 1; i >= 0; i--) {
        const d = this.dustList[i];
        d.sprite.x += d.vx * dt;
        d.sprite.y += d.vy * dt;
        d.sprite.rotation += d.rotSpeed * dt;
        d.life -= dt;
        if (!d.deflected) {
          const dx = d.sprite.x - this.craftX;
          const dy = d.sprite.y - this.craftY;
          const dist = Math.hypot(dx, dy);
          if (dist < craftRadius + d.radius) {
            const impactAngle = Math.atan2(dy, dx);
            const angleDiff = Math.abs(import_phaser.default.Math.Angle.Wrap(impactAngle - this.dishAngleRad));
            const dishHalfArcRad = import_phaser.default.Math.DegToRad(64);
            if (angleDiff <= dishHalfArcRad) {
              d.deflected = true;
              d.vx = Math.cos(this.dishAngleRad) * 280 + 90;
              d.vy = Math.sin(this.dishAngleRad) * 260 + (dy >= 0 ? 110 : -110);
              d.life = 0.7;
              d.sprite.setTint(16771491);
              this.shieldFlash = 1;
              this.dustDeflected += 1;
              this.score += 25;
              this.scienceConfidence = Math.min(100, this.scienceConfidence + 1.8);
              this.audio?.playDeflect();
              navigator.vibrate?.(12);
              const hitX = this.craftX + Math.cos(this.dishAngleRad) * 32;
              const hitY = this.craftY + Math.sin(this.dishAngleRad) * 32;
              for (let k = 0; k < 10; k++) {
                const a = this.dishAngleRad + (Math.random() - 0.5) * 1.9;
                const spd = 90 + Math.random() * 190;
                this.spawnSpark(hitX, hitY, Math.cos(a) * spd, Math.sin(a) * spd, 16770457, 3);
              }
            } else {
              d.deflected = true;
              d.life = 0.05;
              this.applyHullDamage(14, "dust", true);
              for (let k = 0; k < 12; k++) {
                const a = Math.random() * Math.PI * 2;
                const spd = 70 + Math.random() * 140;
                this.spawnSpark(this.craftX, this.craftY, Math.cos(a) * spd, Math.sin(a) * spd, 16734056, 3.2);
              }
            }
          }
        } else {
          d.sprite.setAlpha(Math.max(0, d.life / 0.7));
        }
        if (d.life <= 0 || d.sprite.x < -80 || d.sprite.x > this.scale.width + 120) {
          d.sprite.destroy();
          this.dustList.splice(i, 1);
        }
      }
    }
    applyHullDamage(amount, source, burst) {
      if (burst && this.invulnTimer > 0) return;
      this.hull = Math.max(0, this.hull - amount);
      this.lastDamageSource = source;
      this.hurtFlash = 1;
      if (burst) {
        this.invulnTimer = 0.45;
        this.cameras.main.shake(180, 9e-3);
        this.audio?.playHullHit();
        navigator.vibrate?.(30);
      } else if (Math.random() < 0.25) {
        this.cameras.main.shake(90, 4e-3);
        this.audio?.playHullHit();
      }
    }
    spawnSpark(x, y, vx, vy, color, size) {
      if (this.sparks.length > 90) return;
      this.sparks.push({ x, y, vx, vy, life: 0.42, maxLife: 0.42, color, size });
    }
    updateSparks(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
    }
    handleDiveComplete() {
      const cfg = this.getDiveConfig();
      this.screenState = "complete";
      this.audio?.setThrusterIntensity(0);
      if (cfg.isFinale) {
        this.audio?.playPlunge();
      } else {
        this.audio?.playDiveComplete();
      }
      const bonus = Math.round(this.scienceConfidence * 5 + this.hull * 3 + this.dustDeflected * 15);
      this.score = Math.round(this.score + bonus);
      this.storage.recordDiveComplete(cfg.id, this.score);
      this.hud.syncSaveData(this.storage.data, cfg.id);
      this.hud.showDiveComplete(
        cfg.id,
        cfg.title,
        Math.max(this.scienceConfidence, 25),
        this.dustDeflected,
        this.hull,
        this.storage.data.completedDives.length,
        Boolean(cfg.isFinale)
      );
    }
    handleDiveFailed() {
      this.screenState = "gameover";
      this.audio?.setThrusterIntensity(0);
      this.audio?.playHullHit();
      let reason = "High-speed ring-dust fragments struck Cassini\u2019s exposed instruments behind the dish.";
      let tip = "Rotate Cassini\u2019s white High-Gain Antenna dish (A/D, \u2190/\u2192, or Mouse/Touch buttons) directly into incoming ice chunks to deflect them harmlessly!";
      if (this.lastDamageSource === "ring") {
        reason = "Cassini drifted too high and scraped the dense icy edge of Saturn\u2019s innermost D-ring.";
        tip = "Keep Cassini centered in the glowing golden Gravity Science band\u2014away from the top D-ring arch.";
      } else if (this.lastDamageSource === "saturn") {
        reason = "Cassini dipped too deep into Saturn\u2019s upper atmosphere, causing intense atmospheric drag and heat.";
        tip = "Steer gently upward along the glowing center band to stay safely above Saturn\u2019s golden cloud tops.";
      }
      this.hud.showDiveFailed(reason, tip);
    }
    pushTelemetry() {
      const cfg = this.getDiveConfig();
      const bounds = this.getCorridorBoundsAtX(this.craftX);
      const normOffset = (this.craftY - bounds.center) / (bounds.gap * 0.5);
      let gaugeStatus = "STANDBY";
      if (this.screenState === "playing") {
        if (this.inStorm) gaugeStatus = "STORM JITTER";
        else if (Math.abs(normOffset) > 0.82) gaugeStatus = "DANGER";
        else if (Math.abs(normOffset) <= 0.36) gaugeStatus = "LOCKED";
        else gaugeStatus = "ACQUIRING";
      }
      let tutorialText = "";
      if (cfg.id === 1 && this.screenState === "playing") {
        const coarse = window.matchMedia?.("(pointer: coarse)").matches;
        if (this.tutorialStep === 1) {
          tutorialText = coarse ? "Drag up & down to steer Cassini inside the glowing golden Gravity Science band." : "Use W / S or \u2191 / \u2193 to steer Cassini inside the glowing golden Gravity Science band.";
        } else if (this.tutorialStep === 2) {
          tutorialText = coarse ? "Tap \u21BA / \u21BB DISH to aim your white High-Gain Antenna straight into incoming ring dust!" : "Aim with Mouse or A / D (\u2190 / \u2192) to point Cassini\u2019s white antenna dish into incoming ring dust!";
        } else if (this.tutorialStep === 3) {
          tutorialText = "Watch the Gravity Tug dial (bottom-right): keep the needle in the green LOCKED zone to weigh the rings!";
        } else {
          tutorialText = "Great flying, Flight Controller! Hold your course to complete Dive 01!";
        }
      }
      this.hud.updateTelemetry({
        diveId: cfg.id,
        diveTitle: cfg.title,
        hull: this.hull,
        scienceConfidence: this.scienceConfidence,
        progress: this.progress,
        needleAngleDeg: this.needleAngleDeg,
        gaugeStatus,
        inStorm: this.inStorm,
        dustDeflected: this.dustDeflected,
        score: Math.round(this.score),
        cumulativeMassText: formatRingMassEstimate(this.storage.data.completedDives.length),
        tutorialStep: this.tutorialStep,
        tutorialText
      });
    }
    /**
     * Renders the sweeping golden-amber Saturn cloud-top horizon, the shimmering innermost D-ring arch,
     * the optimal Gravity Science corridor, magnetic storm auroras, aiming trajectory arc, and HGA shield VFX.
     */
    renderWorld() {
      const w = this.scale.width;
      const h = this.scale.height;
      const g = this.worldGfx;
      const fx = this.fxGfx;
      g.clear();
      fx.clear();
      const steps = 28;
      const dx = w / steps;
      const topPts = [];
      const botPts = [];
      const midPts = [];
      for (let i = 0; i <= steps; i++) {
        const x = i * dx;
        const b = this.getCorridorBoundsAtX(x);
        topPts.push({ x, y: b.top });
        botPts.push({ x, y: b.bottom });
        midPts.push({ x, y: b.center });
      }
      const craftBounds = this.getCorridorBoundsAtX(this.craftX);
      const locked = this.screenState === "playing" && !this.inStorm && Math.abs((this.craftY - craftBounds.center) / (craftBounds.gap * 0.5)) <= 0.36;
      const bandHalf = craftBounds.gap * 0.16;
      g.fillStyle(locked ? 4124840 : 5104383, locked ? 0.11 : 0.06);
      g.beginPath();
      g.moveTo(midPts[0].x, midPts[0].y - bandHalf);
      for (let i = 1; i <= steps; i++) g.lineTo(midPts[i].x, midPts[i].y - bandHalf);
      for (let i = steps; i >= 0; i--) g.lineTo(midPts[i].x, midPts[i].y + bandHalf);
      g.closePath();
      g.fillPath();
      g.lineStyle(1.5, locked ? 4124840 : 16105307, locked ? 0.55 : 0.28);
      for (let i = 0; i < steps; i += 2) {
        g.beginPath();
        g.moveTo(midPts[i].x, midPts[i].y);
        g.lineTo(midPts[i + 1].x, midPts[i + 1].y);
        g.strokePath();
      }
      g.fillStyle(2038034, 0.86);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w, 0);
      for (let i = steps; i >= 0; i--) g.lineTo(topPts[i].x, topPts[i].y);
      g.closePath();
      g.fillPath();
      const ringOffsets = [
        { dy: -56, color: 13211202, alpha: 0.25, width: 14 },
        { dy: -34, color: 16105307, alpha: 0.38, width: 10 },
        { dy: -16, color: 16770726, alpha: 0.52, width: 7 },
        { dy: -3, color: 16774092, alpha: 0.85, width: 3.2 }
      ];
      for (const band of ringOffsets) {
        g.lineStyle(band.width, band.color, band.alpha);
        g.beginPath();
        g.moveTo(topPts[0].x, topPts[0].y + band.dy);
        for (let i = 1; i <= steps; i++) g.lineTo(topPts[i].x, topPts[i].y + band.dy);
        g.strokePath();
      }
      g.fillStyle(3809291, 0.92);
      g.beginPath();
      g.moveTo(0, h);
      g.lineTo(w, h);
      for (let i = steps; i >= 0; i--) g.lineTo(botPts[i].x, botPts[i].y);
      g.closePath();
      g.fillPath();
      const cloudLayers = [
        { dy: 44, color: 10244889, alpha: 0.55, width: 22 },
        { dy: 22, color: 14254118, alpha: 0.65, width: 16 },
        { dy: 8, color: 16101441, alpha: 0.78, width: 9 },
        { dy: 1, color: 16770206, alpha: 0.92, width: 3.5 }
      ];
      for (const layer of cloudLayers) {
        g.lineStyle(layer.width, layer.color, layer.alpha);
        g.beginPath();
        g.moveTo(botPts[0].x, botPts[0].y + layer.dy);
        for (let i = 1; i <= steps; i++) g.lineTo(botPts[i].x, botPts[i].y + layer.dy);
        g.strokePath();
      }
      for (const band of this.stormBands) {
        if (band.x < -band.width || band.x > w + band.width) continue;
        const b = this.getCorridorBoundsAtX(import_phaser.default.Math.Clamp(band.x, 0, w));
        const shiftedGapCenter = b.top + b.gap * import_phaser.default.Math.Clamp(band.gapCenterRatio + Math.sin(band.phase) * band.shiftAmp, 0.2, 0.8);
        const gapHalf = b.gap * band.gapHeightRatio * 0.5;
        const x0 = band.x - band.width * 0.5;
        const topCurtainH = Math.max(0, shiftedGapCenter - gapHalf - b.top);
        if (topCurtainH > 4) {
          g.fillStyle(12143871, 0.24);
          g.fillRect(x0, b.top, band.width, topCurtainH);
          g.lineStyle(2, 15243775, 0.75);
          g.strokeRect(x0 + 2, b.top, band.width - 4, topCurtainH);
        }
        const botCurtainY = shiftedGapCenter + gapHalf;
        const botCurtainH = Math.max(0, b.bottom - botCurtainY);
        if (botCurtainH > 4) {
          g.fillStyle(12143871, 0.24);
          g.fillRect(x0, botCurtainY, band.width, botCurtainH);
          g.lineStyle(2, 15243775, 0.75);
          g.strokeRect(x0 + 2, botCurtainY, band.width - 4, botCurtainH);
        }
        g.lineStyle(1.5, 16743141, 0.55);
        const shimmerX = band.x + Math.sin(this.worldTime * 8 + band.phase) * (band.width * 0.28);
        if (topCurtainH > 10) {
          g.beginPath();
          g.moveTo(shimmerX, b.top + 4);
          g.lineTo(shimmerX + 6, b.top + topCurtainH - 4);
          g.strokePath();
        }
        if (botCurtainH > 10) {
          g.beginPath();
          g.moveTo(shimmerX, botCurtainY + 4);
          g.lineTo(shimmerX - 6, b.bottom - 4);
          g.strokePath();
        }
      }
      if (this.screenState === "aiming" || this.screenState === "briefing") {
        fx.lineStyle(2.5, 16769690, 0.75);
        for (let step = 1; step <= 12; step++) {
          const px = this.craftX + step * 34;
          if (px > w - 20) break;
          const b = this.getCorridorBoundsAtX(px);
          const blend = Math.min(1, step / 8);
          const py = import_phaser.default.Math.Linear(this.craftY, b.center, blend * 0.65);
          fx.fillStyle(16769690, 0.85 - step * 0.05);
          fx.fillCircle(px, py, 3.2);
        }
      }
      if (this.screenState === "playing" || this.screenState === "aiming") {
        const shieldRadius = 46;
        const halfArc = import_phaser.default.Math.DegToRad(58);
        const shieldColor = this.shieldFlash > 0.1 ? 16775116 : 5104383;
        const shieldAlpha = 0.34 + this.shieldFlash * 0.62;
        fx.lineStyle(3 + this.shieldFlash * 3.5, shieldColor, shieldAlpha);
        fx.beginPath();
        fx.arc(
          this.craftX,
          this.craftY,
          shieldRadius,
          this.dishAngleRad - halfArc,
          this.dishAngleRad + halfArc,
          false
        );
        fx.strokePath();
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, s.life / s.maxLife);
        fx.fillStyle(s.color, alpha);
        fx.fillCircle(s.x, s.y, s.size * alpha);
      }
    }
  };

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/systems/audio.ts
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    thrusterOsc = null;
    thrusterGain = null;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: "cassini_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_saturn_orbit.mp3",
        deflect: "assets/audio/sfx_deflect.wav",
        hull_hit: "assets/audio/sfx_hull_hit.wav",
        telemetry_lock: "assets/audio/sfx_telemetry_lock.wav",
        storm_static: "assets/audio/sfx_storm_static.wav",
        dive_complete: "assets/audio/sfx_dive_complete.wav",
        ui_click: "assets/audio/sfx_ui_click.wav",
        launch: "assets/audio/sfx_launch.wav",
        plunge: "assets/audio/sfx_plunge.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      this.ensureThrusterSynth();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.45, fadeMs: 900 });
      }
    }
    ensureThrusterSynth() {
      const ctx = this.mgr.context;
      const sfxGain = this.mgr.sfxGain;
      if (!ctx || !sfxGain || this.thrusterOsc) return;
      try {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.value = 68;
        filter.type = "lowpass";
        filter.frequency.value = 190;
        gain.gain.value = 0;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(sfxGain);
        osc.start();
        this.thrusterOsc = osc;
        this.thrusterGain = gain;
      } catch {
      }
    }
    setThrusterIntensity(intensity) {
      if (!this.thrusterGain || !this.thrusterOsc || !this.mgr.context) return;
      const clamped = Math.max(0, Math.min(1, intensity));
      const now = this.mgr.context.currentTime;
      this.thrusterGain.gain.setTargetAtTime(clamped * 0.085, now, 0.05);
      this.thrusterOsc.frequency.setTargetAtTime(62 + clamped * 44, now, 0.06);
    }
    playDeflect() {
      this.mgr.playSfx("deflect", { volume: 0.65, jitter: 0.08, minGapMs: 60 });
    }
    playHullHit() {
      this.mgr.playSfx("hull_hit", { volume: 0.78, jitter: 0.05, minGapMs: 140 });
    }
    playTelemetryLock() {
      this.mgr.playSfx("telemetry_lock", { volume: 0.45, minGapMs: 900 });
    }
    playStormStatic() {
      this.mgr.playSfx("storm_static", { volume: 0.42, minGapMs: 850 });
    }
    playDiveComplete() {
      this.mgr.playSfx("dive_complete", { volume: 0.75, minGapMs: 300 });
    }
    playUiClick() {
      this.mgr.playSfx("ui_click", { volume: 0.55, minGapMs: 40 });
    }
    playLaunch() {
      this.mgr.playSfx("launch", { volume: 0.72, minGapMs: 200 });
    }
    playPlunge() {
      this.mgr.playSfx("plunge", { volume: 0.72, minGapMs: 500 });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "cassini_grand_finale_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedDive: 1,
    completedDives: [],
    seenConcepts: [],
    bestScore: 0,
    cumulativeMassSamples: 0,
    classroomUnlocked: false
  };
  var MissionStorage = class {
    data = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    async load() {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      const completed = Array.isArray(raw?.completedDives) ? raw.completedDives.filter((n) => Number.isFinite(n) && n >= 1 && n <= 22) : [];
      const seen = Array.isArray(raw?.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === "string") : [];
      this.data = {
        schemaVersion: 1,
        unlockedDive: Number.isFinite(raw?.unlockedDive) ? Math.max(1, Math.min(22, Math.floor(raw.unlockedDive))) : 1,
        completedDives: Array.from(new Set(completed)).sort((a, b) => a - b),
        seenConcepts: Array.from(new Set(seen)),
        bestScore: Number.isFinite(raw?.bestScore) ? Math.max(0, Math.floor(raw.bestScore)) : 0,
        cumulativeMassSamples: Number.isFinite(raw?.cumulativeMassSamples) ? Math.max(0, Math.floor(raw.cumulativeMassSamples)) : completed.length,
        classroomUnlocked: Boolean(raw?.classroomUnlocked)
      };
      return this.data;
    }
    startAutoSave() {
      if (this.unsubscribeAutoSave) return;
      this.unsubscribeAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.data }), {
        intervalMs: 12e3
      });
    }
    async persist() {
      await saveState(SAVE_KEY, this.data);
    }
    markConceptSeen(conceptId) {
      if (!this.data.seenConcepts.includes(conceptId)) {
        this.data.seenConcepts.push(conceptId);
        void this.persist();
      }
    }
    recordDiveComplete(diveId, score) {
      if (!this.data.completedDives.includes(diveId)) {
        this.data.completedDives.push(diveId);
        this.data.completedDives.sort((a, b) => a - b);
      }
      this.data.unlockedDive = Math.max(this.data.unlockedDive, Math.min(22, diveId + 1));
      this.data.bestScore = Math.max(this.data.bestScore, Math.round(score));
      this.data.cumulativeMassSamples = Math.max(this.data.cumulativeMassSamples, this.data.completedDives.length);
      void this.persist();
    }
    enableClassroomUnlock() {
      this.data.classroomUnlocked = true;
      this.data.unlockedDive = 22;
      void this.persist();
    }
  };

  // src/ui/hud.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el;
  }
  var HudController = class {
    callbacks;
    hudTop = byId("hud-top");
    hudBottom = byId("hud-bottom");
    launchBar = byId("launch-bar");
    launchTitle = byId("launch-title");
    launchSub = byId("launch-sub");
    tutorialBanner = byId("tutorial-banner");
    tutorialStepTag = byId("tutorial-step-tag");
    tutorialText = byId("tutorial-text");
    stormAlert = byId("storm-alert");
    hudDiveNum = byId("hud-dive-num");
    hudDiveName = byId("hud-dive-name");
    hudHullVal = byId("hud-hull-val");
    hudHullBar = byId("hud-hull-bar");
    hudScienceVal = byId("hud-science-val");
    hudScienceBar = byId("hud-science-bar");
    hudDistVal = byId("hud-dist-val");
    hudDistBar = byId("hud-dist-bar");
    hudMassEst = byId("hud-mass-est");
    gaugeCard = byId("telemetry-gauge-card");
    gaugeNeedle = document.getElementById("gauge-needle");
    gaugeStatusPill = byId("gauge-status-pill");
    titleOverlay = byId("title-overlay");
    btnStartMission = byId("btn-start-mission");
    titleCompleted = byId("title-completed");
    titleMass = byId("title-mass");
    titleScore = byId("title-score");
    conceptModal = byId("concept-modal");
    conceptKicker = byId("concept-kicker");
    conceptTitle = byId("concept-title");
    conceptBody = byId("concept-body");
    conceptRealworld = byId("concept-realworld");
    completeModal = byId("complete-modal");
    completeBadgeImg = byId("complete-badge-img");
    completeCheckPill = byId("complete-check-pill");
    completeTitle = byId("complete-title");
    completeDesc = byId("complete-desc");
    statConfidence = byId("stat-confidence");
    statDeflected = byId("stat-deflected");
    statHull = byId("stat-hull");
    statCumMass = byId("stat-cum-mass");
    btnCompleteNext = byId("btn-complete-next");
    failModal = byId("fail-modal");
    failReason = byId("fail-reason");
    failTip = byId("fail-tip");
    mapModal = byId("map-modal");
    diveGrid = byId("dive-grid");
    glossaryModal = byId("glossary-modal");
    glossaryList = byId("glossary-list");
    btnMute = byId("btn-mute");
    currentDiveId = 1;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.populateGlossary();
      this.bindEvents();
    }
    bindEvents() {
      this.btnStartMission.addEventListener("click", () => this.callbacks.onStartMission());
      byId("btn-title-map").addEventListener("click", () => this.openMap());
      byId("btn-title-guide").addEventListener("click", () => this.openGlossary());
      byId("btn-launch-dive").addEventListener("click", () => this.callbacks.onLaunchDive());
      byId("btn-concept-ok").addEventListener("click", () => {
        this.conceptModal.classList.add("hidden");
        this.callbacks.onConceptDismiss();
      });
      byId("btn-complete-replay").addEventListener("click", () => {
        this.completeModal.classList.add("hidden");
        this.callbacks.onReplayDive();
      });
      this.btnCompleteNext.addEventListener("click", () => {
        this.completeModal.classList.add("hidden");
        this.callbacks.onNextDive();
      });
      byId("btn-fail-retry").addEventListener("click", () => {
        this.failModal.classList.add("hidden");
        this.callbacks.onReplayDive();
      });
      byId("btn-fail-map").addEventListener("click", () => {
        this.failModal.classList.add("hidden");
        this.openMap();
      });
      byId("btn-map-hud").addEventListener("click", () => this.openMap());
      byId("btn-map-close").addEventListener("click", () => this.closeMap());
      byId("btn-map-unlock-all").addEventListener("click", () => {
        this.callbacks.onUnlockAll();
      });
      byId("btn-glossary").addEventListener("click", () => this.openGlossary());
      byId("btn-glossary-close").addEventListener("click", () => this.closeGlossary());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.updateMuteLabel(muted);
      });
      const bindHold = (id, dir) => {
        const btn = byId(id);
        const start = (ev) => {
          ev.preventDefault();
          btn.classList.add("active");
          this.callbacks.onTouchDishDelta(dir);
        };
        const end = (ev) => {
          ev.preventDefault();
          btn.classList.remove("active");
          this.callbacks.onTouchDishDelta(0);
        };
        btn.addEventListener("pointerdown", start);
        btn.addEventListener("pointerup", end);
        btn.addEventListener("pointercancel", end);
        btn.addEventListener("pointerleave", end);
      };
      bindHold("btn-dish-up", -1);
      bindHold("btn-dish-down", 1);
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const c of GLOSSARY_LIST) {
        const item = document.createElement("div");
        item.className = "glossary-item";
        item.innerHTML = `<h4>${c.term}</h4><p>${c.shortDef}</p>`;
        this.glossaryList.appendChild(item);
      }
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
    }
    syncSaveData(save, currentDiveId) {
      this.currentDiveId = currentDiveId;
      this.titleCompleted.textContent = `${save.completedDives.length} / 22`;
      this.titleMass.textContent = `${Math.round(save.completedDives.length / 22 * 100)}%`;
      this.titleScore.textContent = String(save.bestScore);
      this.btnStartMission.textContent = save.completedDives.length > 0 && save.unlockedDive > 1 ? `Continue Dive ${String(save.unlockedDive).padStart(2, "0")}` : "Start Mission";
      this.renderDiveGrid(save);
    }
    renderDiveGrid(save) {
      this.diveGrid.innerHTML = "";
      for (const dive of DIVE_CONFIGS) {
        const btn = document.createElement("button");
        btn.className = "dive-cell";
        const unlocked = save.classroomUnlocked || dive.id <= save.unlockedDive;
        const done = save.completedDives.includes(dive.id);
        if (done) btn.classList.add("completed");
        if (dive.id === this.currentDiveId) btn.classList.add("current");
        if (dive.isFinale) btn.classList.add("finale");
        btn.disabled = !unlocked;
        btn.innerHTML = `<span class="dive-num">${String(dive.id).padStart(2, "0")}</span><span class="dive-tag">${dive.isFinale ? "FINALE" : done ? "\u2713 DONE" : unlocked ? "READY" : "LOCKED"}</span>`;
        btn.title = `Dive ${dive.id}: ${dive.title}`;
        btn.addEventListener("click", () => {
          this.closeMap();
          this.callbacks.onSelectDive(dive.id);
        });
        this.diveGrid.appendChild(btn);
      }
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.launchBar.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      this.stormAlert.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.completeModal.classList.add("hidden");
      this.failModal.classList.add("hidden");
    }
    showAiming(diveId, title, isFinale) {
      this.titleOverlay.classList.add("hidden");
      this.completeModal.classList.add("hidden");
      this.failModal.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
      this.launchBar.classList.remove("hidden");
      this.stormAlert.classList.add("hidden");
      const coarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.launchTitle.textContent = isFinale ? "DIVE 22 \u2014 THE GRAND FINALE PLUNGE" : `DIVE ${String(diveId).padStart(2, "0")} READY \u2014 ${title.toUpperCase()}`;
      this.launchSub.textContent = isFinale ? "Guide Cassini cleanly into Saturn\u2019s golden atmosphere while streaming final science data to protect Enceladus!" : coarse ? "Drag up/down to set entry height, then tap Launch Dive into the 2,000-km gap." : "Use W/S or \u2191/\u2193 to aim entry height, then press SPACE or click Launch Dive.";
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.launchBar.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.completeModal.classList.add("hidden");
      this.failModal.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
    }
    showConceptBriefing(concept) {
      this.conceptKicker.textContent = concept.kicker;
      this.conceptTitle.textContent = concept.title;
      this.conceptBody.textContent = concept.body;
      this.conceptRealworld.textContent = concept.realWorld;
      this.conceptModal.classList.remove("hidden");
    }
    showDiveComplete(diveId, title, confidence, deflected, hull, completedCount, isFinale) {
      this.launchBar.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      this.stormAlert.classList.add("hidden");
      this.completeBadgeImg.src = isFinale ? "assets/sprites/enceladus_moon.png" : "assets/sprites/badge_complete.png";
      this.completeCheckPill.textContent = isFinale ? "\u2713 ENCELADUS PROTECTED \u2022 MISSION LEGEND" : "\u2713 TELEMETRY VERIFIED";
      this.completeTitle.textContent = isFinale ? "Grand Finale Complete!" : `Dive ${String(diveId).padStart(2, "0")} Complete!`;
      this.completeDesc.textContent = isFinale ? "Cassini streamed atmospheric data until its final second and vaporized cleanly in Saturn\u2019s golden clouds\u2014keeping Enceladus\u2019s icy ocean pristine for future explorers!" : `${title} succeeded! Deep Space Network locked onto your gravity telemetry and refined Saturn\u2019s ring mass.`;
      this.statConfidence.textContent = `${Math.round(confidence)}%`;
      this.statDeflected.textContent = `${deflected}`;
      this.statHull.textContent = `${Math.round(hull)}%`;
      this.statCumMass.textContent = formatRingMassEstimate(completedCount);
      this.btnCompleteNext.textContent = isFinale ? "Return to Title" : `Next: Dive ${String(diveId + 1).padStart(2, "0")} \u2192`;
      this.completeModal.classList.remove("hidden");
    }
    showDiveFailed(reason, tip) {
      this.launchBar.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      this.stormAlert.classList.add("hidden");
      this.failReason.textContent = reason;
      this.failTip.textContent = tip;
      this.failModal.classList.remove("hidden");
    }
    updateTelemetry(snap) {
      this.hudDiveNum.textContent = `DIVE ${String(snap.diveId).padStart(2, "0")} / 22`;
      this.hudDiveName.textContent = snap.diveTitle;
      const hullPct = Math.max(0, Math.min(100, Math.round(snap.hull)));
      this.hudHullVal.textContent = `${hullPct}%`;
      this.hudHullBar.style.width = `${hullPct}%`;
      const sciPct = Math.max(0, Math.min(100, Math.round(snap.scienceConfidence)));
      this.hudScienceVal.textContent = `${sciPct}%`;
      this.hudScienceBar.style.width = `${sciPct}%`;
      const distPct = Math.max(0, Math.min(100, Math.round(snap.progress * 100)));
      this.hudDistVal.textContent = `${distPct}%`;
      this.hudDistBar.style.width = `${distPct}%`;
      this.hudMassEst.textContent = snap.cumulativeMassText;
      if (this.gaugeNeedle) {
        this.gaugeNeedle.setAttribute("transform", `rotate(${snap.needleAngleDeg.toFixed(1)} 90 86)`);
      }
      this.gaugeStatusPill.textContent = snap.gaugeStatus;
      this.gaugeStatusPill.className = "gauge-pill";
      if (snap.gaugeStatus === "LOCKED") this.gaugeStatusPill.classList.add("locked");
      else if (snap.gaugeStatus === "STORM JITTER") this.gaugeStatusPill.classList.add("storm");
      else if (snap.gaugeStatus === "DANGER") this.gaugeStatusPill.classList.add("danger");
      this.gaugeCard.classList.toggle("jitter", snap.inStorm);
      this.stormAlert.classList.toggle("hidden", !snap.inStorm);
      if (snap.tutorialText) {
        this.tutorialBanner.classList.remove("hidden");
        this.tutorialStepTag.textContent = `INTERACTIVE TUTORIAL \u2022 STEP ${snap.tutorialStep} / 4`;
        this.tutorialText.textContent = snap.tutorialText;
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
    }
    openMap() {
      this.mapModal.classList.remove("hidden");
      this.callbacks.onPauseForModal(true);
    }
    closeMap() {
      this.mapModal.classList.add("hidden");
      this.callbacks.onPauseForModal(false);
    }
    openGlossary() {
      this.glossaryModal.classList.remove("hidden");
      this.callbacks.onPauseForModal(true);
    }
    closeGlossary() {
      this.glossaryModal.classList.add("hidden");
      this.callbacks.onPauseForModal(false);
    }
    isAnyModalOpen() {
      return !this.conceptModal.classList.contains("hidden") || !this.completeModal.classList.contains("hidden") || !this.failModal.classList.contains("hidden") || !this.mapModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden");
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]);
    }
    const audio = new GameAudio();
    const storage = new MissionStorage();
    await storage.load();
    storage.startAutoSave();
    void audio.preload();
    const gameScene = new GameScene();
    const hud = new HudController({
      onStartMission: () => gameScene.startCampaignOrContinue(),
      onSelectDive: (diveId) => {
        audio.unlockAndStartBgm();
        audio.playUiClick();
        gameScene.prepareDive(diveId);
      },
      onLaunchDive: () => gameScene.launchCurrentDive(),
      onConceptDismiss: () => gameScene.onConceptDismissed(),
      onReplayDive: () => gameScene.replayCurrentDive(),
      onNextDive: () => gameScene.nextDiveOrTitle(),
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        return audio.toggleMute();
      },
      onUnlockAll: () => {
        audio.playUiClick();
        storage.enableClassroomUnlock();
        hud.syncSaveData(storage.data, gameScene.currentDiveIndex + 1);
      },
      onPauseForModal: (paused) => gameScene.setModalPaused(paused),
      onTouchDishDelta: (dir) => gameScene.setTouchDishDir(dir)
    });
    hud.updateMuteLabel(audio.isMuted());
    gameScene.injectServices(audio, storage, hud);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060916",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [gameScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        const mapScreen = gameScene.screenState;
        return {
          screen: mapScreen,
          score: Math.round(gameScene.score),
          lives: gameScene.hull > 0 ? 1 : 0,
          dive: gameScene.currentDiveIndex + 1,
          hull: Math.round(gameScene.hull),
          science: Math.round(gameScene.scienceConfidence),
          progress: Number(gameScene.progress.toFixed(3)),
          player: {
            x: Math.round(gameScene.craftX ?? 0),
            y: Math.round(gameScene.craftY ?? 0),
            dishAngleDeg: Math.round(import_phaser2.default.Math.RadToDeg(gameScene.dishAngleRad ?? 0))
          }
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          gameScene.stepSimulation(step);
        }
      },
      pause() {
        gameScene.setModalPaused(true);
      },
      resume() {
        gameScene.setModalPaused(false);
      },
      startDive(diveId) {
        gameScene.prepareDive(diveId);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTFJUGR3Zy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2RpdmVzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aS9odWQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBNaXNzaW9uU3RvcmFnZSB9IGZyb20gJy4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZCc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IGFueSB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyB0byBiZSByZWFkeSBiZWZvcmUgcmVuZGVyaW5nXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA0MDApKV0pO1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIGNvbnN0IHN0b3JhZ2UgPSBuZXcgTWlzc2lvblN0b3JhZ2UoKTtcbiAgYXdhaXQgc3RvcmFnZS5sb2FkKCk7XG4gIHN0b3JhZ2Uuc3RhcnRBdXRvU2F2ZSgpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBnYW1lU2NlbmUgPSBuZXcgR2FtZVNjZW5lKCk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgIG9uU3RhcnRNaXNzaW9uOiAoKSA9PiBnYW1lU2NlbmUuc3RhcnRDYW1wYWlnbk9yQ29udGludWUoKSxcbiAgICBvblNlbGVjdERpdmU6IChkaXZlSWQpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgZ2FtZVNjZW5lLnByZXBhcmVEaXZlKGRpdmVJZCk7XG4gICAgfSxcbiAgICBvbkxhdW5jaERpdmU6ICgpID0+IGdhbWVTY2VuZS5sYXVuY2hDdXJyZW50RGl2ZSgpLFxuICAgIG9uQ29uY2VwdERpc21pc3M6ICgpID0+IGdhbWVTY2VuZS5vbkNvbmNlcHREaXNtaXNzZWQoKSxcbiAgICBvblJlcGxheURpdmU6ICgpID0+IGdhbWVTY2VuZS5yZXBsYXlDdXJyZW50RGl2ZSgpLFxuICAgIG9uTmV4dERpdmU6ICgpID0+IGdhbWVTY2VuZS5uZXh0RGl2ZU9yVGl0bGUoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICByZXR1cm4gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIH0sXG4gICAgb25VbmxvY2tBbGw6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICBzdG9yYWdlLmVuYWJsZUNsYXNzcm9vbVVubG9jaygpO1xuICAgICAgaHVkLnN5bmNTYXZlRGF0YShzdG9yYWdlLmRhdGEsIGdhbWVTY2VuZS5jdXJyZW50RGl2ZUluZGV4ICsgMSk7XG4gICAgfSxcbiAgICBvblBhdXNlRm9yTW9kYWw6IChwYXVzZWQpID0+IGdhbWVTY2VuZS5zZXRNb2RhbFBhdXNlZChwYXVzZWQpLFxuICAgIG9uVG91Y2hEaXNoRGVsdGE6IChkaXIpID0+IGdhbWVTY2VuZS5zZXRUb3VjaERpc2hEaXIoZGlyKVxuICB9KTtcblxuICBodWQudXBkYXRlTXV0ZUxhYmVsKGF1ZGlvLmlzTXV0ZWQoKSk7XG4gIGdhbWVTY2VuZS5pbmplY3RTZXJ2aWNlcyhhdWRpbywgc3RvcmFnZSwgaHVkKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjA5MTYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUlxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJ1xuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0XG4gICAgfSxcbiAgICBzY2VuZTogW2dhbWVTY2VuZV1cbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBzdGF0ZSBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IG1hcFNjcmVlbjogaW1wb3J0KCcuL3R5cGVzJykuU2NyZWVuU3RhdGUgPSBnYW1lU2NlbmUuc2NyZWVuU3RhdGU7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IG1hcFNjcmVlbixcbiAgICAgICAgc2NvcmU6IE1hdGgucm91bmQoZ2FtZVNjZW5lLnNjb3JlKSxcbiAgICAgICAgbGl2ZXM6IGdhbWVTY2VuZS5odWxsID4gMCA/IDEgOiAwLFxuICAgICAgICBkaXZlOiBnYW1lU2NlbmUuY3VycmVudERpdmVJbmRleCArIDEsXG4gICAgICAgIGh1bGw6IE1hdGgucm91bmQoZ2FtZVNjZW5lLmh1bGwpLFxuICAgICAgICBzY2llbmNlOiBNYXRoLnJvdW5kKGdhbWVTY2VuZS5zY2llbmNlQ29uZmlkZW5jZSksXG4gICAgICAgIHByb2dyZXNzOiBOdW1iZXIoZ2FtZVNjZW5lLnByb2dyZXNzLnRvRml4ZWQoMykpLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBNYXRoLnJvdW5kKChnYW1lU2NlbmUgYXMgYW55KS5jcmFmdFggPz8gMCksXG4gICAgICAgICAgeTogTWF0aC5yb3VuZCgoZ2FtZVNjZW5lIGFzIGFueSkuY3JhZnRZID8/IDApLFxuICAgICAgICAgIGRpc2hBbmdsZURlZzogTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5SYWRUb0RlZygoZ2FtZVNjZW5lIGFzIGFueSkuZGlzaEFuZ2xlUmFkID8/IDApKVxuICAgICAgICB9XG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gc3RlcCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGdhbWVTY2VuZS5zdGVwU2ltdWxhdGlvbihzdGVwKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZVNjZW5lLnNldE1vZGFsUGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZVNjZW5lLnNldE1vZGFsUGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0RGl2ZShkaXZlSWQ6IG51bWJlcikge1xuICAgICAgZ2FtZVNjZW5lLnByZXBhcmVEaXZlKGRpdmVJZCk7XG4gICAgfVxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDT05DRVBUUywgRElWRV9DT05GSUdTLCBmb3JtYXRSaW5nTWFzc0VzdGltYXRlIH0gZnJvbSAnLi4vZGF0YS9kaXZlcyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBNaXNzaW9uU3RvcmFnZSB9IGZyb20gJy4uL3N5c3RlbXMvc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7IERpdmVDb25maWcsIFNjcmVlblN0YXRlLCBUZWxlbWV0cnlTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4uL3VpL2h1ZCc7XG5cbmludGVyZmFjZSBEdXN0UGFydGljbGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGRlZmxlY3RlZDogYm9vbGVhbjtcbiAgbGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3Rvcm1CYW5kIHtcbiAgeDogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzaGlmdFNwZWVkOiBudW1iZXI7XG4gIHNoaWZ0QW1wOiBudW1iZXI7XG4gIGdhcENlbnRlclJhdGlvOiBudW1iZXI7IC8vIDAuMjUuLjAuNzUgc2FmZSBnYXAgaW5zaWRlIHRoZSBzdG9ybSBiYW5kXG4gIGdhcEhlaWdodFJhdGlvOiBudW1iZXI7IC8vIGhlaWdodCBvZiB0aGUgc2FmZSBnYXAgcmVsYXRpdmUgdG8gY29ycmlkb3IgZ2FwXG59XG5cbmludGVyZmFjZSBTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IEdhbWVBdWRpbztcbiAgcHJpdmF0ZSBzdG9yYWdlITogTWlzc2lvblN0b3JhZ2U7XG4gIHByaXZhdGUgaHVkITogSHVkQ29udHJvbGxlcjtcblxuICBwdWJsaWMgc2NyZWVuU3RhdGU6IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHVibGljIGN1cnJlbnREaXZlSW5kZXggPSAwOyAvLyAwLi4yMVxuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgaHVsbCA9IDEwMDtcbiAgcHVibGljIHNjaWVuY2VDb25maWRlbmNlID0gMDtcbiAgcHVibGljIHByb2dyZXNzID0gMDsgLy8gMC4uMVxuICBwdWJsaWMgZHVzdERlZmxlY3RlZCA9IDA7XG5cbiAgcHJpdmF0ZSBtb2RhbFBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdvcmxkVGltZSA9IDA7XG4gIHByaXZhdGUgZGl2ZUVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHNjcm9sbFggPSAwO1xuXG4gIC8vIFNwYWNlY3JhZnQgc3RhdGVcbiAgcHJpdmF0ZSBjcmFmdFggPSAxODA7XG4gIHByaXZhdGUgY3JhZnRZID0gMzYwO1xuICBwcml2YXRlIGNyYWZ0VnkgPSAwO1xuICBwcml2YXRlIGRpc2hBbmdsZVJhZCA9IDA7IC8vIDAgPSBwb2ludGluZyByaWdodCAoK1gpXG4gIHByaXZhdGUgdGFyZ2V0RGlzaEFuZ2xlUmFkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzaGllbGRGbGFzaCA9IDA7XG4gIHByaXZhdGUgaHVydEZsYXNoID0gMDtcbiAgcHJpdmF0ZSBpbnZ1bG5UaW1lciA9IDA7XG4gIHByaXZhdGUgbG9ja0NoaW1lQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHN0b3JtU291bmRDb29sZG93biA9IDA7XG4gIHByaXZhdGUgbGFzdERhbWFnZVNvdXJjZTogJ2R1c3QnIHwgJ3JpbmcnIHwgJ3NhdHVybicgPSAnZHVzdCc7XG5cbiAgLy8gQW5hbG9nIG5lZWRsZSBzdGF0ZVxuICBwcml2YXRlIG5lZWRsZUFuZ2xlRGVnID0gMDtcbiAgcHJpdmF0ZSBpblN0b3JtID0gZmFsc2U7XG5cbiAgLy8gRGl2ZSAxIEludGVyYWN0aXZlIFR1dG9yaWFsIHN0YXRlXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMTtcbiAgcHJpdmF0ZSB0dXRvcmlhbE1vdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxSb3RhdGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxMb2NrZWRUaW1lID0gMDtcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGVuY2VsYWR1c0ltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3b3JsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjcmFmdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkdXN0TGlzdDogRHVzdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzdG9ybUJhbmRzOiBTdG9ybUJhbmRbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtbXSA9IFtdO1xuICBwcml2YXRlIGR1c3RTcGF3blRpbWVyID0gMDtcblxuICAvLyBJbnB1dHNcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGVudGVyOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHBvaW50ZXJEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIHBvaW50ZXJUYXJnZXRZOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0b3VjaERpc2hEaXI6IC0xIHwgMCB8IDEgPSAwO1xuXG4gIHByaXZhdGUgYm91bmRSZXNpemVIYW5kbGVyOiAoKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbmplY3RTZXJ2aWNlcyhhdWRpbzogR2FtZUF1ZGlvLCBzdG9yYWdlOiBNaXNzaW9uU3RvcmFnZSwgaHVkOiBIdWRDb250cm9sbGVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuc3RvcmFnZSA9IHN0b3JhZ2U7XG4gICAgdGhpcy5odWQgPSBodWQ7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3NwYWNlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zYXR1cm5fZGVlcF9zcGFjZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhc3NpbmknLCAnYXNzZXRzL3Nwcml0ZXMvY2Fzc2luaV9jcmFmdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2R1c3RfY2h1bmsnLCAnYXNzZXRzL3Nwcml0ZXMvZHVzdF9jaHVuay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VuY2VsYWR1cycsICdhc3NldHMvc3ByaXRlcy9lbmNlbGFkdXNfbW9vbi5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gUmVzZXQgcnVudGltZSBhcnJheXMvZmxhZ3Mgb24gc2NlbmUgc3RhcnQvcmVzdGFydFxuICAgIHRoaXMuZHVzdExpc3QgPSBbXTtcbiAgICB0aGlzLnN0b3JtQmFuZHMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMubW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMucG9pbnRlclRhcmdldFkgPSBudWxsO1xuICAgIHRoaXMudG91Y2hEaXNoRGlyID0gMDtcblxuICAgIC8vIFNlYW1sZXNzIGRlZXAgc3BhY2Ugc2Nyb2xsaW5nIGJhY2tncm91bmRcbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdywgaCwgJ2JnX3NwYWNlJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuZml0QmFja2dyb3VuZFNjYWxlKCk7XG5cbiAgICAvLyBEaXN0YW50IEVuY2VsYWR1cyBtb29uIChwcm9taW5lbnQgaW4gRGl2ZSAyMiAmIHN1YnRsZSBvbiB0aXRsZSlcbiAgICB0aGlzLmVuY2VsYWR1c0ltZyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodyAqIDAuODQsIGggKiAwLjI4LCAnZW5jZWxhZHVzJylcbiAgICAgIC5zZXREZXB0aCgxKVxuICAgICAgLnNldEFscGhhKDAuNzUpXG4gICAgICAuc2V0U2NhbGUoMC40NSk7XG5cbiAgICAvLyBQcm9jZWR1cmFsIFNhdHVybiBjbG91ZC10b3BzLCBELXJpbmcgYXJjaCwgZ3Jhdml0eSBiYW5kLCBhbmQgbWFnbmV0aWMgc3Rvcm1zXG4gICAgdGhpcy53b3JsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBDYXNzaW5pIHNwYWNlY3JhZnQgc3ByaXRlICg1MTJ4MjU2LCBjb3JlIGNlbnRlcmVkIGFyb3VuZCAwLjU0LCAwLjY4KVxuICAgIHRoaXMuY3JhZnRYID0gTWF0aC5tYXgoMTEwLCBNYXRoLm1pbigyNjAsIHcgKiAwLjIyKSk7XG4gICAgdGhpcy5jcmFmdFkgPSBoICogMC41O1xuICAgIHRoaXMuY3JhZnRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMuY3JhZnRYLCB0aGlzLmNyYWZ0WSwgJ2Nhc3NpbmknKVxuICAgICAgLnNldE9yaWdpbigwLjU0LCAwLjY4KVxuICAgICAgLnNldERlcHRoKDUpO1xuICAgIHRoaXMudXBkYXRlQ3JhZnRTY2FsZSgpO1xuXG4gICAgLy8gRm9yZWdyb3VuZCBzcGFya3MsIHNoaWVsZCBhcmMsIGFpbWluZyB0cmFqZWN0b3J5LCB0aHJ1c3RlcnNcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICB3OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIHM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgYTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBkOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIHNwYWNlOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBlbnRlcjogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVOVEVSKVxuICAgICAgfTtcblxuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuaGFuZGxlUHJpbWFyeUFjdGlvbktleSgpKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLmhhbmRsZVByaW1hcnlBY3Rpb25LZXkoKSk7XG4gICAgfVxuXG4gICAgLy8gUG9pbnRlciAvIHRvdWNoIGNvbnRyb2xzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2FpbWluZycgfHwgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMucG9pbnRlckRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0WSA9IHBvaW50ZXIueTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ2FpbWluZycgJiYgdGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5wb2ludGVyRHJhZ2dpbmcgJiYgcG9pbnRlci5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0WSA9IHBvaW50ZXIueTtcbiAgICAgIH0gZWxzZSBpZiAoIXBvaW50ZXIud2FzVG91Y2ggJiYgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIC8vIEdlbnRsZSBtb3VzZSBhaW0gZm9yIHRoZSBIR0EgZGlzaCBvbiBkZXNrdG9wXG4gICAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5jcmFmdFg7XG4gICAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5jcmFmdFk7XG4gICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA+IDQwMCkge1xuICAgICAgICAgIHRoaXMudGFyZ2V0RGlzaEFuZ2xlUmFkID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5hdGFuMihkeSwgZHgpLCAtMS4zNSwgMS4zNSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckRyYWdnaW5nID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFudXAgb24gc2h1dGRvd25cbiAgICB0aGlzLmJvdW5kUmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8/LnNldFRocnVzdGVySW50ZW5zaXR5KDApO1xuICAgIH0pO1xuXG4gICAgLy8gSW5pdGlhbCBUaXRsZSBTY3JlZW4gc3RhdGVcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgICB0aGlzLmh1ZC5zaG93VGl0bGUoKTtcbiAgICB0aGlzLmh1ZC5zeW5jU2F2ZURhdGEodGhpcy5zdG9yYWdlLmRhdGEsIHRoaXMuc3RvcmFnZS5kYXRhLnVubG9ja2VkRGl2ZSk7XG4gIH1cblxuICBwcml2YXRlIGZpdEJhY2tncm91bmRTY2FsZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICBjb25zdCBzY2FsZVkgPSBoIC8gMTAyNDtcbiAgICB0aGlzLmJnVGlsZS5zZXRUaWxlU2NhbGUoc2NhbGVZLCBzY2FsZVkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDcmFmdFNjYWxlKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBzY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKG1pbkRpbSAvIDE4NTAsIDAuMjQsIDAuNDIpO1xuICAgIHRoaXMuY3JhZnRTcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMuZml0QmFja2dyb3VuZFNjYWxlKCk7XG4gICAgdGhpcy51cGRhdGVDcmFmdFNjYWxlKCk7XG4gICAgdGhpcy5jcmFmdFggPSBNYXRoLm1heCg5MiwgTWF0aC5taW4oMjUwLCB3ICogMC4yMikpO1xuICAgIHRoaXMuY3JhZnRZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jcmFmdFksIGggKiAwLjE2LCBoICogMC44NCk7XG4gICAgdGhpcy5lbmNlbGFkdXNJbWcuc2V0UG9zaXRpb24odyAqIDAuODQsIGggKiAwLjI2KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUHJpbWFyeUFjdGlvbktleSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RhbFBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc3RhcnRDYW1wYWlnbk9yQ29udGludWUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdicmllZmluZycpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJyk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vbkNvbmNlcHREaXNtaXNzZWQoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdhaW1pbmcnKSB7XG4gICAgICB0aGlzLmxhdW5jaEN1cnJlbnREaXZlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFRvdWNoRGlzaERpcihkaXI6IC0xIHwgMCB8IDEpOiB2b2lkIHtcbiAgICB0aGlzLnRvdWNoRGlzaERpciA9IGRpcjtcbiAgICBpZiAoZGlyICE9PSAwKSB0aGlzLnRhcmdldERpc2hBbmdsZVJhZCA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kYWxQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IHBhdXNlZDtcbiAgICBpZiAocGF1c2VkKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5zZXRUaHJ1c3RlckludGVuc2l0eSgwKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRDYW1wYWlnbk9yQ29udGludWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5VWlDbGljaygpO1xuICAgIGNvbnN0IHRhcmdldERpdmUgPSBNYXRoLm1heCgxLCBNYXRoLm1pbigyMiwgdGhpcy5zdG9yYWdlLmRhdGEudW5sb2NrZWREaXZlKSk7XG4gICAgdGhpcy5wcmVwYXJlRGl2ZSh0YXJnZXREaXZlKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVwYXJlRGl2ZShkaXZlSWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWRJZCA9IE1hdGgubWF4KDEsIE1hdGgubWluKDIyLCBNYXRoLmZsb29yKGRpdmVJZCkpKTtcbiAgICB0aGlzLmN1cnJlbnREaXZlSW5kZXggPSBjbGFtcGVkSWQgLSAxO1xuICAgIGNvbnN0IGNmZyA9IHRoaXMuZ2V0RGl2ZUNvbmZpZygpO1xuXG4gICAgdGhpcy5jbGVhckVudGl0aWVzKCk7XG4gICAgdGhpcy5odWxsID0gMTAwO1xuICAgIHRoaXMuc2NpZW5jZUNvbmZpZGVuY2UgPSAwO1xuICAgIHRoaXMucHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuZGl2ZUVsYXBzZWQgPSAwO1xuICAgIHRoaXMuZHVzdERlZmxlY3RlZCA9IDA7XG4gICAgdGhpcy5jcmFmdFZ5ID0gMDtcbiAgICB0aGlzLmRpc2hBbmdsZVJhZCA9IDA7XG4gICAgdGhpcy50YXJnZXREaXNoQW5nbGVSYWQgPSBudWxsO1xuICAgIHRoaXMuc2hpZWxkRmxhc2ggPSAwO1xuICAgIHRoaXMuaHVydEZsYXNoID0gMDtcbiAgICB0aGlzLmludnVsblRpbWVyID0gMDtcbiAgICB0aGlzLm5lZWRsZUFuZ2xlRGVnID0gMDtcbiAgICB0aGlzLmluU3Rvcm0gPSBmYWxzZTtcbiAgICB0aGlzLmR1c3RTcGF3blRpbWVyID0gMC44NTtcbiAgICB0aGlzLnBvaW50ZXJUYXJnZXRZID0gbnVsbDtcblxuICAgIC8vIFR1dG9yaWFsIHJlc2V0IGZvciBEaXZlIDFcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgdGhpcy50dXRvcmlhbE1vdmVkID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbFJvdGF0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsTG9ja2VkVGltZSA9IDA7XG5cbiAgICAvLyBDZW50ZXIgQ2Fzc2luaSBpbiB0aGUgZW50cnkgY29ycmlkb3JcbiAgICBjb25zdCBib3VuZHMgPSB0aGlzLmdldENvcnJpZG9yQm91bmRzQXRYKHRoaXMuY3JhZnRYKTtcbiAgICB0aGlzLmNyYWZ0WSA9IChib3VuZHMudG9wICsgYm91bmRzLmJvdHRvbSkgKiAwLjU7XG4gICAgdGhpcy5jcmFmdFNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmNyYWZ0WCwgdGhpcy5jcmFmdFkpLnNldFJvdGF0aW9uKDApLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuXG4gICAgLy8gRW5jZWxhZHVzIHByb21pbmVuY2UgaW4gRGl2ZSAyMlxuICAgIHRoaXMuZW5jZWxhZHVzSW1nLnNldFZpc2libGUoQm9vbGVhbihjZmcuaXNGaW5hbGUpKTtcblxuICAgIC8vIFByZS1nZW5lcmF0ZSBtYWduZXRpYyBzdG9ybSBiYW5kcyBhbG9uZyB0aGUgY29ycmlkb3JcbiAgICB0aGlzLmJ1aWxkU3Rvcm1CYW5kcyhjZmcpO1xuXG4gICAgdGhpcy5odWQuc3luY1NhdmVEYXRhKHRoaXMuc3RvcmFnZS5kYXRhLCBjZmcuaWQpO1xuICAgIHRoaXMucHVzaFRlbGVtZXRyeSgpO1xuXG4gICAgLy8gU2hvdyBlZHVjYXRpb25hbCBjb25jZXB0IGJyaWVmaW5nIGlmIGZpcnN0IHRpbWUgc2VlaW5nIHRoaXMgZGl2ZSdzIGNvbmNlcHRcbiAgICBpZiAoY2ZnLmNvbmNlcHRJZCAmJiAhdGhpcy5zdG9yYWdlLmRhdGEuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNmZy5jb25jZXB0SWQpKSB7XG4gICAgICBjb25zdCBjb25jZXB0ID0gQ09OQ0VQVFNbY2ZnLmNvbmNlcHRJZF07XG4gICAgICBpZiAoY29uY2VwdCkge1xuICAgICAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2JyaWVmaW5nJztcbiAgICAgICAgdGhpcy5odWQuc2hvd0FpbWluZyhjZmcuaWQsIGNmZy50aXRsZSwgY2ZnLmlzRmluYWxlKTtcbiAgICAgICAgdGhpcy5odWQuc2hvd0NvbmNlcHRCcmllZmluZyhjb25jZXB0KTtcbiAgICAgICAgdGhpcy5zdG9yYWdlLm1hcmtDb25jZXB0U2VlbihjZmcuY29uY2VwdElkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAnYWltaW5nJztcbiAgICB0aGlzLmh1ZC5zaG93QWltaW5nKGNmZy5pZCwgY2ZnLnRpdGxlLCBjZmcuaXNGaW5hbGUpO1xuICB9XG5cbiAgcHVibGljIG9uQ29uY2VwdERpc21pc3NlZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlVaUNsaWNrKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdicmllZmluZycpIHtcbiAgICAgIGNvbnN0IGNmZyA9IHRoaXMuZ2V0RGl2ZUNvbmZpZygpO1xuICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdhaW1pbmcnO1xuICAgICAgaWYgKGNmZy5pZCA9PT0gMSkge1xuICAgICAgICB0aGlzLmxhdW5jaEN1cnJlbnREaXZlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmh1ZC5zaG93QWltaW5nKGNmZy5pZCwgY2ZnLnRpdGxlLCBjZmcuaXNGaW5hbGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hDdXJyZW50RGl2ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ2FpbWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlMYXVuY2goKTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkLnNob3dQbGF5aW5nKCk7XG4gICAgLy8gU3Bhd24gYW4gaW1tZWRpYXRlIGJ1cnN0IG9mIHRocnVzdGVyIHNwYXJrc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgdGhpcy5zcGF3blNwYXJrKHRoaXMuY3JhZnRYIC0gMzYsIHRoaXMuY3JhZnRZLCAtMTgwIC0gTWF0aC5yYW5kb20oKSAqIDE0MCwgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTAsIDB4ZmZlMjlhLCAzLjIpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBuZXh0RGl2ZU9yVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8ucGxheVVpQ2xpY2soKTtcbiAgICBjb25zdCBuZXh0SWQgPSB0aGlzLmN1cnJlbnREaXZlSW5kZXggKyAyO1xuICAgIGlmIChuZXh0SWQgPD0gMjIpIHtcbiAgICAgIHRoaXMucHJlcGFyZURpdmUobmV4dElkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gICAgICB0aGlzLmVuY2VsYWR1c0ltZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5odWQuc2hvd1RpdGxlKCk7XG4gICAgICB0aGlzLmh1ZC5zeW5jU2F2ZURhdGEodGhpcy5zdG9yYWdlLmRhdGEsIDIyKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVwbGF5Q3VycmVudERpdmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8ucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLnByZXBhcmVEaXZlKHRoaXMuY3VycmVudERpdmVJbmRleCArIDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXREaXZlQ29uZmlnKCk6IERpdmVDb25maWcge1xuICAgIHJldHVybiBESVZFX0NPTkZJR1NbdGhpcy5jdXJyZW50RGl2ZUluZGV4XSB8fCBESVZFX0NPTkZJR1NbMF07XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHVzdExpc3QpIHtcbiAgICAgIGQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5kdXN0TGlzdCA9IFtdO1xuICAgIHRoaXMuc3Rvcm1CYW5kcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3Rvcm1CYW5kcyhjZmc6IERpdmVDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLnN0b3JtQmFuZHMgPSBbXTtcbiAgICBpZiAoY2ZnLnN0b3JtQ291bnQgPD0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHRvdGFsRmxpZ2h0UHggPSBjZmcuc2Nyb2xsU3BlZWQgKiBjZmcuZHVyYXRpb25TZWM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjZmcuc3Rvcm1Db3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBmcmFjID0gKGkgKyAxKSAvIChjZmcuc3Rvcm1Db3VudCArIDEpO1xuICAgICAgdGhpcy5zdG9ybUJhbmRzLnB1c2goe1xuICAgICAgICB4OiB3ICsgdG90YWxGbGlnaHRQeCAqIGZyYWMgKiAwLjg1LFxuICAgICAgICB3aWR0aDogMTE1ICsgY2ZnLnN0b3JtSW50ZW5zaXR5ICogNTUsXG4gICAgICAgIHBoYXNlOiBpICogMS45LFxuICAgICAgICBzaGlmdFNwZWVkOiAxLjQgKyBjZmcuc3Rvcm1JbnRlbnNpdHkgKiAxLjMsXG4gICAgICAgIHNoaWZ0QW1wOiAwLjE2LFxuICAgICAgICBnYXBDZW50ZXJSYXRpbzogMC4zNSArICgoaSAqIDM3KSAlIDMwKSAvIDEwMCxcbiAgICAgICAgZ2FwSGVpZ2h0UmF0aW86IE1hdGgubWF4KDAuMzIsIDAuNDYgLSBjZmcuc3Rvcm1JbnRlbnNpdHkgKiAwLjEyKVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENvbXB1dGVzIHRoZSB0b3AgKElubmVybW9zdCBELVJpbmcgZWRnZSkgYW5kIGJvdHRvbSAoU2F0dXJuIENsb3VkLVRvcCBob3Jpem9uKSBZIGNvb3JkaW5hdGVzXG4gICAqIGF0IGEgZ2l2ZW4gc2NyZWVuIFggY29vcmRpbmF0ZSwgc21vb3RobHkgdW5kdWxhdGluZyBhcyBDYXNzaW5pIGZsaWVzIHRocm91Z2ggdGhlIGdhcC5cbiAgICovXG4gIHByaXZhdGUgZ2V0Q29ycmlkb3JCb3VuZHNBdFgoc2NyZWVuWDogbnVtYmVyKTogeyB0b3A6IG51bWJlcjsgYm90dG9tOiBudW1iZXI7IGNlbnRlcjogbnVtYmVyOyBnYXA6IG51bWJlciB9IHtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXREaXZlQ29uZmlnKCk7XG4gICAgY29uc3QgZ2FwID0gTWF0aC5tYXgoMTUwLCBoICogY2ZnLmdhcFJhdGlvKTtcblxuICAgIC8vIFNwYXRpYWwgY29vcmRpbmF0ZSBhbG9uZyB0aGUgY3VydmluZyBvcmJpdFxuICAgIGNvbnN0IHMgPSAodGhpcy5zY3JvbGxYICsgc2NyZWVuWCkgKiAwLjAwMjIgKiBjZmcuY3VydmVGcmVxO1xuICAgIGxldCBjZW50ZXIgPSBoICogMC41ICsgTWF0aC5zaW4ocykgKiAoaCAqIGNmZy5jdXJ2ZUFtcCkgKyBNYXRoLmNvcyhzICogMC41NSkgKiAoaCAqIGNmZy5jdXJ2ZUFtcCAqIDAuNDUpO1xuXG4gICAgLy8gT24gRGl2ZSAyMiAoVGhlIEdyYW5kIEZpbmFsZSksIGN1cnZlIGdyYWNlZnVsbHkgZG93biB0b3dhcmQgU2F0dXJuJ3MgZ29sZGVuIGNsb3VkcyBhdCB0aGUgZW5kXG4gICAgaWYgKGNmZy5pc0ZpbmFsZSAmJiB0aGlzLnByb2dyZXNzID4gMC43Mikge1xuICAgICAgY29uc3QgcGx1bmdlVCA9IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLnByb2dyZXNzIC0gMC43MikgLyAwLjI4LCAwLCAxKTtcbiAgICAgIGNlbnRlciArPSBwbHVuZ2VUICogaCAqIDAuMTY7XG4gICAgfVxuXG4gICAgY29uc3QgbWluVG9wID0gTWF0aC5tYXgoNzYsIGggKiAwLjEzKTtcbiAgICBjb25zdCBtYXhCb3R0b20gPSBoIC0gTWF0aC5tYXgoNzQsIGggKiAwLjEyKTtcbiAgICBsZXQgdG9wID0gY2VudGVyIC0gZ2FwICogMC41O1xuICAgIGxldCBib3R0b20gPSBjZW50ZXIgKyBnYXAgKiAwLjU7XG5cbiAgICBpZiAodG9wIDwgbWluVG9wKSB7XG4gICAgICB0b3AgPSBtaW5Ub3A7XG4gICAgICBib3R0b20gPSB0b3AgKyBnYXA7XG4gICAgfVxuICAgIGlmIChib3R0b20gPiBtYXhCb3R0b20pIHtcbiAgICAgIGJvdHRvbSA9IG1heEJvdHRvbTtcbiAgICAgIHRvcCA9IE1hdGgubWF4KG1pblRvcCwgYm90dG9tIC0gZ2FwKTtcbiAgICB9XG5cbiAgICByZXR1cm4geyB0b3AsIGJvdHRvbSwgY2VudGVyOiAodG9wICsgYm90dG9tKSAqIDAuNSwgZ2FwOiBib3R0b20gLSB0b3AgfTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICAvKipcbiAgICogRGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHN0ZXAgKGFsc28gY2FsbGVkIGJ5IHdpbmRvdy5nYW1lLnNpbShzZWNvbmRzKSkuXG4gICAqL1xuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGFsUGF1c2VkKSB7XG4gICAgICB0aGlzLnJlbmRlcldvcmxkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy53b3JsZFRpbWUgKz0gZHQ7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNmZyA9IHRoaXMuZ2V0RGl2ZUNvbmZpZygpO1xuXG4gICAgLy8gVGl0bGUgc2NyZWVuIGdlbnRsZSBzY2VuaWMgY3J1aXNlXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc2Nyb2xsWCArPSA2NSAqIGR0O1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSAyMiAqIGR0O1xuICAgICAgY29uc3QgYm91bmRzID0gdGhpcy5nZXRDb3JyaWRvckJvdW5kc0F0WCh0aGlzLmNyYWZ0WCk7XG4gICAgICB0aGlzLmNyYWZ0WSA9IGJvdW5kcy5jZW50ZXIgKyBNYXRoLnNpbih0aGlzLndvcmxkVGltZSAqIDEuNCkgKiAxODtcbiAgICAgIHRoaXMuZGlzaEFuZ2xlUmFkID0gTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiAwLjkpICogMC4xNDtcbiAgICAgIHRoaXMuY3JhZnRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jcmFmdFgsIHRoaXMuY3JhZnRZKS5zZXRSb3RhdGlvbih0aGlzLmRpc2hBbmdsZVJhZCk7XG4gICAgICB0aGlzLmVuY2VsYWR1c0ltZy5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHcgKiAwLjgzLCBoICogMC4zMCArIE1hdGguc2luKHRoaXMud29ybGRUaW1lICogMC43KSAqIDYpO1xuICAgICAgdGhpcy5yZW5kZXJXb3JsZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFJlYWQgdW5pZmllZCBpbnB1dCAoa2V5Ym9hcmQgKyBnYW1lcGFkICsgdG91Y2gpXG4gICAgY29uc3QgaW5wdXQgPSB0aGlzLnJlYWRDb250cm9scygpO1xuXG4gICAgLy8gQWltaW5nIHBoYXNlOiBwbGF5ZXIgY2FuIGFkanVzdCBzdGFydGluZyBlbnRyeSBoZWlnaHQgJiBhbmdsZSBiZWZvcmUgbGF1bmNoXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdhaW1pbmcnIHx8IHRoaXMuc2NyZWVuU3RhdGUgPT09ICdicmllZmluZycpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gMTYgKiBkdDtcbiAgICAgIGNvbnN0IGJvdW5kcyA9IHRoaXMuZ2V0Q29ycmlkb3JCb3VuZHNBdFgodGhpcy5jcmFmdFgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdhaW1pbmcnKSB7XG4gICAgICAgIGlmIChNYXRoLmFicyhpbnB1dC5tb3ZlWSkgPiAwLjA1KSB7XG4gICAgICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0WSA9IG51bGw7XG4gICAgICAgICAgdGhpcy5jcmFmdFkgKz0gaW5wdXQubW92ZVkgKiAyNjAgKiBkdDtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnBvaW50ZXJUYXJnZXRZICE9PSBudWxsKSB7XG4gICAgICAgICAgdGhpcy5jcmFmdFkgKz0gKHRoaXMucG9pbnRlclRhcmdldFkgLSB0aGlzLmNyYWZ0WSkgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuY3JhZnRZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jcmFmdFksIGJvdW5kcy50b3AgKyAzNCwgYm91bmRzLmJvdHRvbSAtIDM0KTtcbiAgICAgICAgdGhpcy5kaXNoQW5nbGVSYWQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmRpc2hBbmdsZVJhZCArIGlucHV0LnJvdGF0ZURpc2ggKiAyLjQgKiBkdCwgLTEuMiwgMS4yKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY3JhZnRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jcmFmdFgsIHRoaXMuY3JhZnRZKS5zZXRSb3RhdGlvbih0aGlzLmRpc2hBbmdsZVJhZCk7XG4gICAgICB0aGlzLnJlbmRlcldvcmxkKCk7XG4gICAgICB0aGlzLnB1c2hUZWxlbWV0cnkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5zZXRUaHJ1c3RlckludGVuc2l0eSgwKTtcbiAgICAgIHRoaXMudXBkYXRlU3BhcmtzKGR0KTtcbiAgICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAtLS0gQUNUSVZFIFBST1hJTUFMIERJVkUgRkxJR0hUIC0tLVxuICAgIHRoaXMuZGl2ZUVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5wcm9ncmVzcyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZGl2ZUVsYXBzZWQgLyBjZmcuZHVyYXRpb25TZWMsIDAsIDEpO1xuXG4gICAgY29uc3Qgc3BlZWQgPSBjZmcuc2Nyb2xsU3BlZWQ7XG4gICAgdGhpcy5zY3JvbGxYICs9IHNwZWVkICogZHQ7XG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSBzcGVlZCAqIDAuMjQgKiBkdDtcblxuICAgIC8vIDEuIFZlcnRpY2FsIFRocnVzdGVyIFN0ZWVyaW5nXG4gICAgY29uc3Qgc3RlZXJBY2NlbCA9IDk4MDtcbiAgICBjb25zdCBtYXhWeSA9IDMyMDtcbiAgICBsZXQgdGhydXN0ZXJBY3RpdmUgPSAwO1xuXG4gICAgaWYgKE1hdGguYWJzKGlucHV0Lm1vdmVZKSA+IDAuMDUpIHtcbiAgICAgIHRoaXMucG9pbnRlclRhcmdldFkgPSBudWxsO1xuICAgICAgdGhpcy5jcmFmdFZ5ICs9IGlucHV0Lm1vdmVZICogc3RlZXJBY2NlbCAqIGR0O1xuICAgICAgdGhydXN0ZXJBY3RpdmUgPSBNYXRoLmFicyhpbnB1dC5tb3ZlWSk7XG4gICAgICB0aGlzLnR1dG9yaWFsTW92ZWQgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wb2ludGVyVGFyZ2V0WSAhPT0gbnVsbCAmJiB0aGlzLnBvaW50ZXJEcmFnZ2luZykge1xuICAgICAgY29uc3QgZGlmZiA9IHRoaXMucG9pbnRlclRhcmdldFkgLSB0aGlzLmNyYWZ0WTtcbiAgICAgIGNvbnN0IGRlc2lyZWRWeSA9IFBoYXNlci5NYXRoLkNsYW1wKGRpZmYgKiA1LjIsIC1tYXhWeSwgbWF4VnkpO1xuICAgICAgdGhpcy5jcmFmdFZ5ICs9IChkZXNpcmVkVnkgLSB0aGlzLmNyYWZ0VnkpICogTWF0aC5taW4oMSwgZHQgKiAxMCk7XG4gICAgICB0aHJ1c3RlckFjdGl2ZSA9IE1hdGgubWluKDEsIE1hdGguYWJzKGRpZmYpIC8gODApO1xuICAgICAgaWYgKE1hdGguYWJzKGRpZmYpID4gMTYpIHRoaXMudHV0b3JpYWxNb3ZlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNtb290aCBhZXJvc3BhY2UgYXR0aXR1ZGUgZGFtcGluZ1xuICAgICAgdGhpcy5jcmFmdFZ5ICo9IE1hdGgucG93KDAuMDgsIGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLmNyYWZ0VnkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNyYWZ0VnksIC1tYXhWeSwgbWF4VnkpO1xuICAgIHRoaXMuY3JhZnRZICs9IHRoaXMuY3JhZnRWeSAqIGR0O1xuICAgIHRoaXMuY3JhZnRZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jcmFmdFksIDM2LCBoIC0gMzYpO1xuXG4gICAgLy8gVGhydXN0ZXIgc291bmQgJiBleGhhdXN0IHNwYXJrc1xuICAgIHRoaXMuYXVkaW8/LnNldFRocnVzdGVySW50ZW5zaXR5KHRocnVzdGVyQWN0aXZlKTtcbiAgICBpZiAodGhydXN0ZXJBY3RpdmUgPiAwLjIgJiYgTWF0aC5yYW5kb20oKSA8IDAuNjUpIHtcbiAgICAgIGNvbnN0IGpldFkgPSB0aGlzLmNyYWZ0VnkgPCAwID8gdGhpcy5jcmFmdFkgKyAxNCA6IHRoaXMuY3JhZnRZIC0gMTQ7XG4gICAgICB0aGlzLnNwYXduU3BhcmsoXG4gICAgICAgIHRoaXMuY3JhZnRYIC0gMjQsXG4gICAgICAgIGpldFksXG4gICAgICAgIC0xMTAgLSBNYXRoLnJhbmRvbSgpICogOTAsXG4gICAgICAgIC10aGlzLmNyYWZ0VnkgKiAwLjQ1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzUsXG4gICAgICAgIDB4NzhlNmZmLFxuICAgICAgICAyLjRcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMi4gSGlnaC1HYWluIEFudGVubmEgKEhHQSkgRGlzaCBSb3RhdGlvblxuICAgIGlmIChNYXRoLmFicyhpbnB1dC5yb3RhdGVEaXNoKSA+IDAuMDUpIHtcbiAgICAgIHRoaXMudGFyZ2V0RGlzaEFuZ2xlUmFkID0gbnVsbDtcbiAgICAgIHRoaXMuZGlzaEFuZ2xlUmFkID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5kaXNoQW5nbGVSYWQgKyBpbnB1dC5yb3RhdGVEaXNoICogMi44NSAqIGR0LCAtMS4zNSwgMS4zNSk7XG4gICAgICB0aGlzLnR1dG9yaWFsUm90YXRlZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmICh0aGlzLnRhcmdldERpc2hBbmdsZVJhZCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgZGlmZiA9IHRoaXMudGFyZ2V0RGlzaEFuZ2xlUmFkIC0gdGhpcy5kaXNoQW5nbGVSYWQ7XG4gICAgICB0aGlzLmRpc2hBbmdsZVJhZCArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiAxMCk7XG4gICAgICBpZiAoTWF0aC5hYnMoZGlmZikgPiAwLjA4KSB0aGlzLnR1dG9yaWFsUm90YXRlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gMy4gTWFnbmV0aWMgU3Rvcm0gQmFuZHNcbiAgICB0aGlzLmluU3Rvcm0gPSBmYWxzZTtcbiAgICBjb25zdCBib3VuZHMgPSB0aGlzLmdldENvcnJpZG9yQm91bmRzQXRYKHRoaXMuY3JhZnRYKTtcbiAgICBmb3IgKGNvbnN0IGJhbmQgb2YgdGhpcy5zdG9ybUJhbmRzKSB7XG4gICAgICBiYW5kLnggLT0gc3BlZWQgKiAwLjg2ICogZHQ7XG4gICAgICBiYW5kLnBoYXNlICs9IGJhbmQuc2hpZnRTcGVlZCAqIGR0O1xuICAgICAgY29uc3QgaGFsZlcgPSBiYW5kLndpZHRoICogMC41O1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMuY3JhZnRYIC0gYmFuZC54KSA8IGhhbGZXKSB7XG4gICAgICAgIGNvbnN0IHNoaWZ0ZWRHYXBDZW50ZXIgPVxuICAgICAgICAgIGJvdW5kcy50b3AgKyBib3VuZHMuZ2FwICogUGhhc2VyLk1hdGguQ2xhbXAoYmFuZC5nYXBDZW50ZXJSYXRpbyArIE1hdGguc2luKGJhbmQucGhhc2UpICogYmFuZC5zaGlmdEFtcCwgMC4yLCAwLjgpO1xuICAgICAgICBjb25zdCBnYXBIYWxmID0gYm91bmRzLmdhcCAqIGJhbmQuZ2FwSGVpZ2h0UmF0aW8gKiAwLjU7XG4gICAgICAgIC8vIFBsYXllciBpcyBpbnNpZGUgdGhlIGVsZWN0cmlmaWVkIG1hZ25ldGljIHN0b3JtIGlmIG91dHNpZGUgdGhlIHNoaWZ0aW5nIHNhZmUgb3BlbmluZ1xuICAgICAgICBpZiAoTWF0aC5hYnModGhpcy5jcmFmdFkgLSBzaGlmdGVkR2FwQ2VudGVyKSA+IGdhcEhhbGYpIHtcbiAgICAgICAgICB0aGlzLmluU3Rvcm0gPSB0cnVlO1xuICAgICAgICAgIC8vIEdlbnRsZSBtYWduZXRpYyB0b3JxdWUgbnVkZ2VzIGF0dGl0dWRlIHVubGVzcyBjb3VudGVyLXN0ZWVyZWRcbiAgICAgICAgICB0aGlzLmRpc2hBbmdsZVJhZCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgICAgdGhpcy5kaXNoQW5nbGVSYWQgKyBNYXRoLnNpbih0aGlzLndvcmxkVGltZSAqIDExKSAqIGNmZy5zdG9ybUludGVuc2l0eSAqIDAuOSAqIGR0LFxuICAgICAgICAgICAgLTEuMzUsXG4gICAgICAgICAgICAxLjM1XG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAodGhpcy5zdG9ybVNvdW5kQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5hdWRpbz8ucGxheVN0b3JtU3RhdGljKCk7XG4gICAgICAgICAgICB0aGlzLnN0b3JtU291bmRDb29sZG93biA9IDEuMTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBDb3JyaWRvciBCb3VuZGFyaWVzICYgR3Jhdml0eSBTY2llbmNlIFRlbGVtZXRyeVxuICAgIGNvbnN0IG5vcm1PZmZzZXQgPSAodGhpcy5jcmFmdFkgLSBib3VuZHMuY2VudGVyKSAvIChib3VuZHMuZ2FwICogMC41KTsgLy8gLTEgPSBELXJpbmcsIDAgPSBzd2VldCBzcG90LCArMSA9IFNhdHVyblxuICAgIGNvbnN0IGluT3B0aW1hbEJhbmQgPSBNYXRoLmFicyhub3JtT2Zmc2V0KSA8PSAwLjM2O1xuICAgIGNvbnN0IGhpdHRpbmdUb3BSaW5nID0gdGhpcy5jcmFmdFkgLSAxOCA8IGJvdW5kcy50b3A7XG4gICAgY29uc3QgaGl0dGluZ0JvdHRvbVNhdHVybiA9IHRoaXMuY3JhZnRZICsgMTggPiBib3VuZHMuYm90dG9tO1xuXG4gICAgLy8gQW5hbG9nIG5lZWRsZSBzbW9vdGhseSB0cmFja3MgZ3Jhdml0eSBiYWxhbmNlICsgc3Rvcm0gaml0dGVyXG4gICAgbGV0IHRhcmdldE5lZWRsZSA9IFBoYXNlci5NYXRoLkNsYW1wKG5vcm1PZmZzZXQgKiA2OCwgLTc0LCA3NCk7XG4gICAgaWYgKHRoaXMuaW5TdG9ybSkge1xuICAgICAgdGFyZ2V0TmVlZGxlICs9IE1hdGguc2luKHRoaXMud29ybGRUaW1lICogMzQpICogKDE2ICsgY2ZnLnN0b3JtSW50ZW5zaXR5ICogMTgpO1xuICAgIH1cbiAgICB0aGlzLm5lZWRsZUFuZ2xlRGVnICs9ICh0YXJnZXROZWVkbGUgLSB0aGlzLm5lZWRsZUFuZ2xlRGVnKSAqIE1hdGgubWluKDEsIGR0ICogMTEpO1xuXG4gICAgaWYgKGhpdHRpbmdUb3BSaW5nIHx8IGhpdHRpbmdCb3R0b21TYXR1cm4pIHtcbiAgICAgIC8vIE9uIERpdmUgMjIgZmluYWwgcGx1bmdlIChwcm9ncmVzcyA+IDAuODUpLCBkaXBwaW5nIGludG8gU2F0dXJuJ3MgY2xvdWRzIGlzIGludGVudGlvbmFsIVxuICAgICAgaWYgKGNmZy5pc0ZpbmFsZSAmJiBoaXR0aW5nQm90dG9tU2F0dXJuICYmIHRoaXMucHJvZ3Jlc3MgPiAwLjg0KSB7XG4gICAgICAgIHRoaXMuc2NpZW5jZUNvbmZpZGVuY2UgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2NpZW5jZUNvbmZpZGVuY2UgKyAyOCAqIGR0KTtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjcpIHtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmsodGhpcy5jcmFmdFggKyAxOCwgdGhpcy5jcmFmdFkgKyAxMCwgLTE0MCwgLTQwIC0gTWF0aC5yYW5kb20oKSAqIDYwLCAweGZmYzg2NCwgMy44KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hcHBseUh1bGxEYW1hZ2UoMTggKiBkdCwgaGl0dGluZ1RvcFJpbmcgPyAncmluZycgOiAnc2F0dXJuJywgZmFsc2UpO1xuICAgICAgICAvLyBHZW50bHkgcHVzaCBiYWNrIGluc2lkZSBjb3JyaWRvclxuICAgICAgICBpZiAoaGl0dGluZ1RvcFJpbmcpIHRoaXMuY3JhZnRWeSA9IE1hdGgubWF4KHRoaXMuY3JhZnRWeSwgOTUpO1xuICAgICAgICBpZiAoaGl0dGluZ0JvdHRvbVNhdHVybikgdGhpcy5jcmFmdFZ5ID0gTWF0aC5taW4odGhpcy5jcmFmdFZ5LCAtOTUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoaW5PcHRpbWFsQmFuZCAmJiAhdGhpcy5pblN0b3JtKSB7XG4gICAgICBjb25zdCByYXRlID0gY2ZnLmlkID09PSAxID8gMTQgOiAxMS41O1xuICAgICAgdGhpcy5zY2llbmNlQ29uZmlkZW5jZSA9IE1hdGgubWluKDEwMCwgdGhpcy5zY2llbmNlQ29uZmlkZW5jZSArIHJhdGUgKiBkdCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDE4ICogZHQ7XG4gICAgICB0aGlzLnR1dG9yaWFsTG9ja2VkVGltZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLmxvY2tDaGltZUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheVRlbGVtZXRyeUxvY2soKTtcbiAgICAgICAgdGhpcy5sb2NrQ2hpbWVDb29sZG93biA9IDMuMjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKE1hdGguYWJzKG5vcm1PZmZzZXQpIDw9IDAuNjUgJiYgIXRoaXMuaW5TdG9ybSkge1xuICAgICAgdGhpcy5zY2llbmNlQ29uZmlkZW5jZSA9IE1hdGgubWluKDEwMCwgdGhpcy5zY2llbmNlQ29uZmlkZW5jZSArIDQuMiAqIGR0KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNiAqIGR0O1xuICAgIH1cblxuICAgIC8vIDUuIFJpbmctRHVzdCBQYXJ0aWNsZSBCYW5kcyAoSEdBIFNoaWVsZCBEZWZsZWN0aW9uIHZzIEh1bGwgRGFtYWdlKVxuICAgIHRoaXMuZHVzdFNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuZHVzdFNwYXduVGltZXIgPD0gMCAmJiB0aGlzLnByb2dyZXNzIDwgMC45NCkge1xuICAgICAgdGhpcy5zcGF3bkR1c3RDaHVuayhjZmcpO1xuICAgICAgdGhpcy5kdXN0U3Bhd25UaW1lciA9IGNmZy5kdXN0SW50ZXJ2YWwgKiAoMC43OCArIE1hdGgucmFuZG9tKCkgKiAwLjQ0KTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVEdXN0UGFydGljbGVzKGR0KTtcblxuICAgIC8vIDYuIERpdmUgMSBJbnRlcmFjdGl2ZSBUdXRvcmlhbCBTdGVwIFByb2dyZXNzaW9uXG4gICAgaWYgKGNmZy5pZCA9PT0gMSkge1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIHRoaXMudHV0b3JpYWxNb3ZlZCkgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIgJiYgKHRoaXMudHV0b3JpYWxSb3RhdGVkIHx8IHRoaXMuZHVzdERlZmxlY3RlZCA+IDApKSB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMyAmJiB0aGlzLnR1dG9yaWFsTG9ja2VkVGltZSA+IDIuMikgdGhpcy50dXRvcmlhbFN0ZXAgPSA0O1xuICAgIH1cblxuICAgIC8vIDcuIENvb2xkb3ducyAmIFZpc3VhbCBGZWVkYmFja1xuICAgIHRoaXMuc2hpZWxkRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnNoaWVsZEZsYXNoIC0gZHQgKiAzLjUpO1xuICAgIHRoaXMuaHVydEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5odXJ0Rmxhc2ggLSBkdCAqIDQuMCk7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaW52dWxuVGltZXIgLSBkdCk7XG4gICAgdGhpcy5sb2NrQ2hpbWVDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMubG9ja0NoaW1lQ29vbGRvd24gLSBkdCk7XG4gICAgdGhpcy5zdG9ybVNvdW5kQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnN0b3JtU291bmRDb29sZG93biAtIGR0KTtcblxuICAgIHRoaXMuY3JhZnRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jcmFmdFgsIHRoaXMuY3JhZnRZKS5zZXRSb3RhdGlvbih0aGlzLmRpc2hBbmdsZVJhZCk7XG4gICAgaWYgKHRoaXMuaHVydEZsYXNoID4gMC4wNSkge1xuICAgICAgdGhpcy5jcmFmdFNwcml0ZS5zZXRUaW50KDB4ZmY1MjY4KS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNyYWZ0U3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlU3BhcmtzKGR0KTtcbiAgICB0aGlzLnJlbmRlcldvcmxkKCk7XG4gICAgdGhpcy5wdXNoVGVsZW1ldHJ5KCk7XG5cbiAgICAvLyA4LiBDaGVjayBEaXZlIEZhaWx1cmUgb3IgRGl2ZSBDb21wbGV0aW9uXG4gICAgaWYgKHRoaXMuaHVsbCA8PSAwKSB7XG4gICAgICB0aGlzLmhhbmRsZURpdmVGYWlsZWQoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgdGhpcy5oYW5kbGVEaXZlQ29tcGxldGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYWRDb250cm9scygpOiB7IG1vdmVZOiBudW1iZXI7IHJvdGF0ZURpc2g6IG51bWJlciB9IHtcbiAgICBsZXQgbW92ZVkgPSAwO1xuICAgIGxldCByb3RhdGVEaXNoID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnMpIHtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMudXAuaXNEb3duIHx8IHRoaXMua2V5cy53LmlzRG93bikgbW92ZVkgLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMuZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlzLnMuaXNEb3duKSBtb3ZlWSArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuYS5pc0Rvd24pIHJvdGF0ZURpc2ggLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cy5kLmlzRG93bikgcm90YXRlRGlzaCArPSAxO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnRvdWNoRGlzaERpciAhPT0gMCkge1xuICAgICAgcm90YXRlRGlzaCA9IHRoaXMudG91Y2hEaXNoRGlyO1xuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGx5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgIGNvbnN0IHJ4ID0gcGFkLmF4ZXNbMl0gPz8gMDtcbiAgICAgIGNvbnN0IHJ5ID0gcGFkLmF4ZXNbM10gPz8gMDtcbiAgICAgIGlmIChNYXRoLmFicyhseSkgPiAwLjE4KSBtb3ZlWSA9IGx5O1xuICAgICAgaWYgKE1hdGguYWJzKHJ4KSA+IDAuMjUgfHwgTWF0aC5hYnMocnkpID4gMC4yNSkge1xuICAgICAgICB0aGlzLnRhcmdldERpc2hBbmdsZVJhZCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGguYXRhbjIocnksIE1hdGgubWF4KDAuMiwgcngpKSwgLTEuMzUsIDEuMzUpO1xuICAgICAgfVxuICAgICAgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkKSByb3RhdGVEaXNoID0gLTE7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbNV0/LnByZXNzZWQpIHJvdGF0ZURpc2ggPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMuc2NyZWVuU3RhdGUgPT09ICdhaW1pbmcnKSB7XG4gICAgICAgIHRoaXMubGF1bmNoQ3VycmVudERpdmUoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIHJldHVybiB7IG1vdmVZLCByb3RhdGVEaXNoIH07XG4gIH1cblxuICBwcml2YXRlIHNwYXduRHVzdENodW5rKGNmZzogRGl2ZUNvbmZpZyk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHJpZ2h0Qm91bmRzID0gdGhpcy5nZXRDb3JyaWRvckJvdW5kc0F0WCh3ICsgNDApO1xuICAgIC8vIE1peCBvZiBkaXJlY3QgY29ycmlkb3IgZHVzdCBhbmQgYW5nbGVkIEQtcmluZyBpY2UgcmFpblxuICAgIGNvbnN0IGZyb21SaW5nID0gY2ZnLmlkID49IDIgJiYgTWF0aC5yYW5kb20oKSA8IDAuNDI7XG4gICAgY29uc3Qgc3Bhd25YID0gdyArIDQ1O1xuICAgIGNvbnN0IHNwYXduWSA9IGZyb21SaW5nXG4gICAgICA/IHJpZ2h0Qm91bmRzLnRvcCArIDE0ICsgTWF0aC5yYW5kb20oKSAqIDI4XG4gICAgICA6IHJpZ2h0Qm91bmRzLnRvcCArIDI4ICsgTWF0aC5yYW5kb20oKSAqIE1hdGgubWF4KDQwLCByaWdodEJvdW5kcy5nYXAgLSA1Nik7XG5cbiAgICBjb25zdCBiYXNlU3BlZWQgPSAoMjIwICsgTWF0aC5yYW5kb20oKSAqIDk1KSAqIGNmZy5kdXN0U3BlZWRNdWx0O1xuICAgIGNvbnN0IHZ5ID0gZnJvbVJpbmcgPyA1NSArIE1hdGgucmFuZG9tKCkgKiA3NSA6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQyO1xuXG4gICAgY29uc3Qgc2NhbGUgPSAwLjExICsgTWF0aC5yYW5kb20oKSAqIDAuMDg7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzcGF3blgsIHNwYXduWSwgJ2R1c3RfY2h1bmsnKVxuICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5kdXN0TGlzdC5wdXNoKHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIHZ4OiAtYmFzZVNwZWVkLFxuICAgICAgdnksXG4gICAgICByb3RTcGVlZDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNC41LFxuICAgICAgcmFkaXVzOiAxMyArIHNjYWxlICogNDgsXG4gICAgICBkZWZsZWN0ZWQ6IGZhbHNlLFxuICAgICAgbGlmZTogMTBcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRHVzdFBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3JhZnRSYWRpdXMgPSAzNjtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5kdXN0TGlzdC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZHVzdExpc3RbaV07XG4gICAgICBkLnNwcml0ZS54ICs9IGQudnggKiBkdDtcbiAgICAgIGQuc3ByaXRlLnkgKz0gZC52eSAqIGR0O1xuICAgICAgZC5zcHJpdGUucm90YXRpb24gKz0gZC5yb3RTcGVlZCAqIGR0O1xuICAgICAgZC5saWZlIC09IGR0O1xuXG4gICAgICBpZiAoIWQuZGVmbGVjdGVkKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gZC5zcHJpdGUueCAtIHRoaXMuY3JhZnRYO1xuICAgICAgICBjb25zdCBkeSA9IGQuc3ByaXRlLnkgLSB0aGlzLmNyYWZ0WTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPCBjcmFmdFJhZGl1cyArIGQucmFkaXVzKSB7XG4gICAgICAgICAgLy8gQ2hlY2sgd2hldGhlciBpbmNvbWluZyBkdXN0IHN0cmlrZXMgdGhlIGZvcndhcmQtZmFjaW5nIEhpZ2gtR2FpbiBBbnRlbm5hIGRpc2ggYXJjIVxuICAgICAgICAgIGNvbnN0IGltcGFjdEFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgICAgIGNvbnN0IGFuZ2xlRGlmZiA9IE1hdGguYWJzKFBoYXNlci5NYXRoLkFuZ2xlLldyYXAoaW1wYWN0QW5nbGUgLSB0aGlzLmRpc2hBbmdsZVJhZCkpO1xuICAgICAgICAgIGNvbnN0IGRpc2hIYWxmQXJjUmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoNjQpO1xuXG4gICAgICAgICAgaWYgKGFuZ2xlRGlmZiA8PSBkaXNoSGFsZkFyY1JhZCkge1xuICAgICAgICAgICAgLy8gREVGTEVDVEVEIEhBUk1MRVNTTFkgT0ZGIFRIRSBIR0EgRElTSCFcbiAgICAgICAgICAgIGQuZGVmbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIGQudnggPSBNYXRoLmNvcyh0aGlzLmRpc2hBbmdsZVJhZCkgKiAyODAgKyA5MDtcbiAgICAgICAgICAgIGQudnkgPSBNYXRoLnNpbih0aGlzLmRpc2hBbmdsZVJhZCkgKiAyNjAgKyAoZHkgPj0gMCA/IDExMCA6IC0xMTApO1xuICAgICAgICAgICAgZC5saWZlID0gMC43O1xuICAgICAgICAgICAgZC5zcHJpdGUuc2V0VGludCgweGZmZTlhMyk7XG4gICAgICAgICAgICB0aGlzLnNoaWVsZEZsYXNoID0gMS4wO1xuICAgICAgICAgICAgdGhpcy5kdXN0RGVmbGVjdGVkICs9IDE7XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IDI1O1xuICAgICAgICAgICAgdGhpcy5zY2llbmNlQ29uZmlkZW5jZSA9IE1hdGgubWluKDEwMCwgdGhpcy5zY2llbmNlQ29uZmlkZW5jZSArIDEuOCk7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5RGVmbGVjdCgpO1xuICAgICAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG5cbiAgICAgICAgICAgIGNvbnN0IGhpdFggPSB0aGlzLmNyYWZ0WCArIE1hdGguY29zKHRoaXMuZGlzaEFuZ2xlUmFkKSAqIDMyO1xuICAgICAgICAgICAgY29uc3QgaGl0WSA9IHRoaXMuY3JhZnRZICsgTWF0aC5zaW4odGhpcy5kaXNoQW5nbGVSYWQpICogMzI7XG4gICAgICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IDEwOyBrKyspIHtcbiAgICAgICAgICAgICAgY29uc3QgYSA9IHRoaXMuZGlzaEFuZ2xlUmFkICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS45O1xuICAgICAgICAgICAgICBjb25zdCBzcGQgPSA5MCArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25TcGFyayhoaXRYLCBoaXRZLCBNYXRoLmNvcyhhKSAqIHNwZCwgTWF0aC5zaW4oYSkgKiBzcGQsIDB4ZmZlNTk5LCAzLjApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAvLyBFWFBPU0VEIEhVTEwgSElUIVxuICAgICAgICAgICAgZC5kZWZsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgZC5saWZlID0gMC4wNTtcbiAgICAgICAgICAgIHRoaXMuYXBwbHlIdWxsRGFtYWdlKDE0LCAnZHVzdCcsIHRydWUpO1xuICAgICAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCAxMjsgaysrKSB7XG4gICAgICAgICAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgICAgICAgIGNvbnN0IHNwZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3blNwYXJrKHRoaXMuY3JhZnRYLCB0aGlzLmNyYWZ0WSwgTWF0aC5jb3MoYSkgKiBzcGQsIE1hdGguc2luKGEpICogc3BkLCAweGZmNTc2OCwgMy4yKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGQuc3ByaXRlLnNldEFscGhhKE1hdGgubWF4KDAsIGQubGlmZSAvIDAuNykpO1xuICAgICAgfVxuXG4gICAgICBpZiAoZC5saWZlIDw9IDAgfHwgZC5zcHJpdGUueCA8IC04MCB8fCBkLnNwcml0ZS54ID4gdGhpcy5zY2FsZS53aWR0aCArIDEyMCkge1xuICAgICAgICBkLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZHVzdExpc3Quc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlIdWxsRGFtYWdlKGFtb3VudDogbnVtYmVyLCBzb3VyY2U6ICdkdXN0JyB8ICdyaW5nJyB8ICdzYXR1cm4nLCBidXJzdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChidXJzdCAmJiB0aGlzLmludnVsblRpbWVyID4gMCkgcmV0dXJuO1xuICAgIHRoaXMuaHVsbCA9IE1hdGgubWF4KDAsIHRoaXMuaHVsbCAtIGFtb3VudCk7XG4gICAgdGhpcy5sYXN0RGFtYWdlU291cmNlID0gc291cmNlO1xuICAgIHRoaXMuaHVydEZsYXNoID0gMS4wO1xuICAgIGlmIChidXJzdCkge1xuICAgICAgdGhpcy5pbnZ1bG5UaW1lciA9IDAuNDU7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA5KTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlIdWxsSGl0KCk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDMwKTtcbiAgICB9IGVsc2UgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjI1KSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSg5MCwgMC4wMDQpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheUh1bGxIaXQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmsoeDogbnVtYmVyLCB5OiBudW1iZXIsIHZ4OiBudW1iZXIsIHZ5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIHNpemU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNwYXJrcy5sZW5ndGggPiA5MCkgcmV0dXJuO1xuICAgIHRoaXMuc3BhcmtzLnB1c2goeyB4LCB5LCB2eCwgdnksIGxpZmU6IDAuNDIsIG1heExpZmU6IDAuNDIsIGNvbG9yLCBzaXplIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGFya3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURpdmVDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldERpdmVDb25maWcoKTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2NvbXBsZXRlJztcbiAgICB0aGlzLmF1ZGlvPy5zZXRUaHJ1c3RlckludGVuc2l0eSgwKTtcbiAgICBpZiAoY2ZnLmlzRmluYWxlKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5UGx1bmdlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlEaXZlQ29tcGxldGUoKTtcbiAgICB9XG5cbiAgICBjb25zdCBib251cyA9IE1hdGgucm91bmQodGhpcy5zY2llbmNlQ29uZmlkZW5jZSAqIDUgKyB0aGlzLmh1bGwgKiAzICsgdGhpcy5kdXN0RGVmbGVjdGVkICogMTUpO1xuICAgIHRoaXMuc2NvcmUgPSBNYXRoLnJvdW5kKHRoaXMuc2NvcmUgKyBib251cyk7XG5cbiAgICB0aGlzLnN0b3JhZ2UucmVjb3JkRGl2ZUNvbXBsZXRlKGNmZy5pZCwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5odWQuc3luY1NhdmVEYXRhKHRoaXMuc3RvcmFnZS5kYXRhLCBjZmcuaWQpO1xuICAgIHRoaXMuaHVkLnNob3dEaXZlQ29tcGxldGUoXG4gICAgICBjZmcuaWQsXG4gICAgICBjZmcudGl0bGUsXG4gICAgICBNYXRoLm1heCh0aGlzLnNjaWVuY2VDb25maWRlbmNlLCAyNSksXG4gICAgICB0aGlzLmR1c3REZWZsZWN0ZWQsXG4gICAgICB0aGlzLmh1bGwsXG4gICAgICB0aGlzLnN0b3JhZ2UuZGF0YS5jb21wbGV0ZWREaXZlcy5sZW5ndGgsXG4gICAgICBCb29sZWFuKGNmZy5pc0ZpbmFsZSlcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVEaXZlRmFpbGVkKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuYXVkaW8/LnNldFRocnVzdGVySW50ZW5zaXR5KDApO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlIdWxsSGl0KCk7XG5cbiAgICBsZXQgcmVhc29uID0gJ0hpZ2gtc3BlZWQgcmluZy1kdXN0IGZyYWdtZW50cyBzdHJ1Y2sgQ2Fzc2luaVx1MjAxOXMgZXhwb3NlZCBpbnN0cnVtZW50cyBiZWhpbmQgdGhlIGRpc2guJztcbiAgICBsZXQgdGlwID0gJ1JvdGF0ZSBDYXNzaW5pXHUyMDE5cyB3aGl0ZSBIaWdoLUdhaW4gQW50ZW5uYSBkaXNoIChBL0QsIFx1MjE5MC9cdTIxOTIsIG9yIE1vdXNlL1RvdWNoIGJ1dHRvbnMpIGRpcmVjdGx5IGludG8gaW5jb21pbmcgaWNlIGNodW5rcyB0byBkZWZsZWN0IHRoZW0gaGFybWxlc3NseSEnO1xuICAgIGlmICh0aGlzLmxhc3REYW1hZ2VTb3VyY2UgPT09ICdyaW5nJykge1xuICAgICAgcmVhc29uID0gJ0Nhc3NpbmkgZHJpZnRlZCB0b28gaGlnaCBhbmQgc2NyYXBlZCB0aGUgZGVuc2UgaWN5IGVkZ2Ugb2YgU2F0dXJuXHUyMDE5cyBpbm5lcm1vc3QgRC1yaW5nLic7XG4gICAgICB0aXAgPSAnS2VlcCBDYXNzaW5pIGNlbnRlcmVkIGluIHRoZSBnbG93aW5nIGdvbGRlbiBHcmF2aXR5IFNjaWVuY2UgYmFuZFx1MjAxNGF3YXkgZnJvbSB0aGUgdG9wIEQtcmluZyBhcmNoLic7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxhc3REYW1hZ2VTb3VyY2UgPT09ICdzYXR1cm4nKSB7XG4gICAgICByZWFzb24gPSAnQ2Fzc2luaSBkaXBwZWQgdG9vIGRlZXAgaW50byBTYXR1cm5cdTIwMTlzIHVwcGVyIGF0bW9zcGhlcmUsIGNhdXNpbmcgaW50ZW5zZSBhdG1vc3BoZXJpYyBkcmFnIGFuZCBoZWF0Lic7XG4gICAgICB0aXAgPSAnU3RlZXIgZ2VudGx5IHVwd2FyZCBhbG9uZyB0aGUgZ2xvd2luZyBjZW50ZXIgYmFuZCB0byBzdGF5IHNhZmVseSBhYm92ZSBTYXR1cm5cdTIwMTlzIGdvbGRlbiBjbG91ZCB0b3BzLic7XG4gICAgfVxuXG4gICAgdGhpcy5odWQuc2hvd0RpdmVGYWlsZWQocmVhc29uLCB0aXApO1xuICB9XG5cbiAgcHJpdmF0ZSBwdXNoVGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IHRoaXMuZ2V0RGl2ZUNvbmZpZygpO1xuICAgIGNvbnN0IGJvdW5kcyA9IHRoaXMuZ2V0Q29ycmlkb3JCb3VuZHNBdFgodGhpcy5jcmFmdFgpO1xuICAgIGNvbnN0IG5vcm1PZmZzZXQgPSAodGhpcy5jcmFmdFkgLSBib3VuZHMuY2VudGVyKSAvIChib3VuZHMuZ2FwICogMC41KTtcblxuICAgIGxldCBnYXVnZVN0YXR1czogVGVsZW1ldHJ5U25hcHNob3RbJ2dhdWdlU3RhdHVzJ10gPSAnU1RBTkRCWSc7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHRoaXMuaW5TdG9ybSkgZ2F1Z2VTdGF0dXMgPSAnU1RPUk0gSklUVEVSJztcbiAgICAgIGVsc2UgaWYgKE1hdGguYWJzKG5vcm1PZmZzZXQpID4gMC44MikgZ2F1Z2VTdGF0dXMgPSAnREFOR0VSJztcbiAgICAgIGVsc2UgaWYgKE1hdGguYWJzKG5vcm1PZmZzZXQpIDw9IDAuMzYpIGdhdWdlU3RhdHVzID0gJ0xPQ0tFRCc7XG4gICAgICBlbHNlIGdhdWdlU3RhdHVzID0gJ0FDUVVJUklORyc7XG4gICAgfVxuXG4gICAgbGV0IHR1dG9yaWFsVGV4dCA9ICcnO1xuICAgIGlmIChjZmcuaWQgPT09IDEgJiYgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBjb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdHV0b3JpYWxUZXh0ID0gY29hcnNlXG4gICAgICAgICAgPyAnRHJhZyB1cCAmIGRvd24gdG8gc3RlZXIgQ2Fzc2luaSBpbnNpZGUgdGhlIGdsb3dpbmcgZ29sZGVuIEdyYXZpdHkgU2NpZW5jZSBiYW5kLidcbiAgICAgICAgICA6ICdVc2UgVyAvIFMgb3IgXHUyMTkxIC8gXHUyMTkzIHRvIHN0ZWVyIENhc3NpbmkgaW5zaWRlIHRoZSBnbG93aW5nIGdvbGRlbiBHcmF2aXR5IFNjaWVuY2UgYmFuZC4nO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgICB0dXRvcmlhbFRleHQgPSBjb2Fyc2VcbiAgICAgICAgICA/ICdUYXAgXHUyMUJBIC8gXHUyMUJCIERJU0ggdG8gYWltIHlvdXIgd2hpdGUgSGlnaC1HYWluIEFudGVubmEgc3RyYWlnaHQgaW50byBpbmNvbWluZyByaW5nIGR1c3QhJ1xuICAgICAgICAgIDogJ0FpbSB3aXRoIE1vdXNlIG9yIEEgLyBEIChcdTIxOTAgLyBcdTIxOTIpIHRvIHBvaW50IENhc3NpbmlcdTIwMTlzIHdoaXRlIGFudGVubmEgZGlzaCBpbnRvIGluY29taW5nIHJpbmcgZHVzdCEnO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgICB0dXRvcmlhbFRleHQgPSAnV2F0Y2ggdGhlIEdyYXZpdHkgVHVnIGRpYWwgKGJvdHRvbS1yaWdodCk6IGtlZXAgdGhlIG5lZWRsZSBpbiB0aGUgZ3JlZW4gTE9DS0VEIHpvbmUgdG8gd2VpZ2ggdGhlIHJpbmdzISc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0dXRvcmlhbFRleHQgPSAnR3JlYXQgZmx5aW5nLCBGbGlnaHQgQ29udHJvbGxlciEgSG9sZCB5b3VyIGNvdXJzZSB0byBjb21wbGV0ZSBEaXZlIDAxISc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5odWQudXBkYXRlVGVsZW1ldHJ5KHtcbiAgICAgIGRpdmVJZDogY2ZnLmlkLFxuICAgICAgZGl2ZVRpdGxlOiBjZmcudGl0bGUsXG4gICAgICBodWxsOiB0aGlzLmh1bGwsXG4gICAgICBzY2llbmNlQ29uZmlkZW5jZTogdGhpcy5zY2llbmNlQ29uZmlkZW5jZSxcbiAgICAgIHByb2dyZXNzOiB0aGlzLnByb2dyZXNzLFxuICAgICAgbmVlZGxlQW5nbGVEZWc6IHRoaXMubmVlZGxlQW5nbGVEZWcsXG4gICAgICBnYXVnZVN0YXR1cyxcbiAgICAgIGluU3Rvcm06IHRoaXMuaW5TdG9ybSxcbiAgICAgIGR1c3REZWZsZWN0ZWQ6IHRoaXMuZHVzdERlZmxlY3RlZCxcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgY3VtdWxhdGl2ZU1hc3NUZXh0OiBmb3JtYXRSaW5nTWFzc0VzdGltYXRlKHRoaXMuc3RvcmFnZS5kYXRhLmNvbXBsZXRlZERpdmVzLmxlbmd0aCksXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgdHV0b3JpYWxUZXh0XG4gICAgfSk7XG4gIH1cblxuICAvKipcbiAgICogUmVuZGVycyB0aGUgc3dlZXBpbmcgZ29sZGVuLWFtYmVyIFNhdHVybiBjbG91ZC10b3AgaG9yaXpvbiwgdGhlIHNoaW1tZXJpbmcgaW5uZXJtb3N0IEQtcmluZyBhcmNoLFxuICAgKiB0aGUgb3B0aW1hbCBHcmF2aXR5IFNjaWVuY2UgY29ycmlkb3IsIG1hZ25ldGljIHN0b3JtIGF1cm9yYXMsIGFpbWluZyB0cmFqZWN0b3J5IGFyYywgYW5kIEhHQSBzaGllbGQgVkZYLlxuICAgKi9cbiAgcHJpdmF0ZSByZW5kZXJXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgZyA9IHRoaXMud29ybGRHZng7XG4gICAgY29uc3QgZnggPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBmeC5jbGVhcigpO1xuXG4gICAgY29uc3Qgc3RlcHMgPSAyODtcbiAgICBjb25zdCBkeCA9IHcgLyBzdGVwcztcbiAgICBjb25zdCB0b3BQdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgICBjb25zdCBib3RQdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgICBjb25zdCBtaWRQdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSBpICogZHg7XG4gICAgICBjb25zdCBiID0gdGhpcy5nZXRDb3JyaWRvckJvdW5kc0F0WCh4KTtcbiAgICAgIHRvcFB0cy5wdXNoKHsgeCwgeTogYi50b3AgfSk7XG4gICAgICBib3RQdHMucHVzaCh7IHgsIHk6IGIuYm90dG9tIH0pO1xuICAgICAgbWlkUHRzLnB1c2goeyB4LCB5OiBiLmNlbnRlciB9KTtcbiAgICB9XG5cbiAgICAvLyAxLiBPUFRJTUFMIEdSQVZJVFkgU0NJRU5DRSBCQU5EIChzdWJ0bGUgbHVtaW5vdXMgY2VudGVyIHJpYmJvbilcbiAgICBjb25zdCBjcmFmdEJvdW5kcyA9IHRoaXMuZ2V0Q29ycmlkb3JCb3VuZHNBdFgodGhpcy5jcmFmdFgpO1xuICAgIGNvbnN0IGxvY2tlZCA9XG4gICAgICB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiZcbiAgICAgICF0aGlzLmluU3Rvcm0gJiZcbiAgICAgIE1hdGguYWJzKCh0aGlzLmNyYWZ0WSAtIGNyYWZ0Qm91bmRzLmNlbnRlcikgLyAoY3JhZnRCb3VuZHMuZ2FwICogMC41KSkgPD0gMC4zNjtcblxuICAgIGNvbnN0IGJhbmRIYWxmID0gY3JhZnRCb3VuZHMuZ2FwICogMC4xNjtcbiAgICBnLmZpbGxTdHlsZShsb2NrZWQgPyAweDNlZjBhOCA6IDB4NGRlMmZmLCBsb2NrZWQgPyAwLjExIDogMC4wNik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhtaWRQdHNbMF0ueCwgbWlkUHRzWzBdLnkgLSBiYW5kSGFsZik7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gc3RlcHM7IGkrKykgZy5saW5lVG8obWlkUHRzW2ldLngsIG1pZFB0c1tpXS55IC0gYmFuZEhhbGYpO1xuICAgIGZvciAobGV0IGkgPSBzdGVwczsgaSA+PSAwOyBpLS0pIGcubGluZVRvKG1pZFB0c1tpXS54LCBtaWRQdHNbaV0ueSArIGJhbmRIYWxmKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIENlbnRlciBkYXNoZWQgZ3Jhdml0eS10cmFjayBsaW5lXG4gICAgZy5saW5lU3R5bGUoMS41LCBsb2NrZWQgPyAweDNlZjBhOCA6IDB4ZjViZjViLCBsb2NrZWQgPyAwLjU1IDogMC4yOCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSArPSAyKSB7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8obWlkUHRzW2ldLngsIG1pZFB0c1tpXS55KTtcbiAgICAgIGcubGluZVRvKG1pZFB0c1tpICsgMV0ueCwgbWlkUHRzW2kgKyAxXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDIuIFRPUCBCT1VOREFSWTogSU5ORVJNT1NUIEQtUklORyBHT0xERU4gQVJDSFxuICAgIGcuZmlsbFN0eWxlKDB4MWYxOTEyLCAwLjg2KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDAsIDApO1xuICAgIGcubGluZVRvKHcsIDApO1xuICAgIGZvciAobGV0IGkgPSBzdGVwczsgaSA+PSAwOyBpLS0pIGcubGluZVRvKHRvcFB0c1tpXS54LCB0b3BQdHNbaV0ueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBMYXllcmVkIHNoaW1tZXJpbmcgZ29sZGVuIHJpbmdsZXQgYmFuZHMgaW5zaWRlIEQtcmluZ1xuICAgIGNvbnN0IHJpbmdPZmZzZXRzID0gW1xuICAgICAgeyBkeTogLTU2LCBjb2xvcjogMHhjOTk2NDIsIGFscGhhOiAwLjI1LCB3aWR0aDogMTQgfSxcbiAgICAgIHsgZHk6IC0zNCwgY29sb3I6IDB4ZjViZjViLCBhbHBoYTogMC4zOCwgd2lkdGg6IDEwIH0sXG4gICAgICB7IGR5OiAtMTYsIGNvbG9yOiAweGZmZTZhNiwgYWxwaGE6IDAuNTIsIHdpZHRoOiA3IH0sXG4gICAgICB7IGR5OiAtMywgY29sb3I6IDB4ZmZmM2NjLCBhbHBoYTogMC44NSwgd2lkdGg6IDMuMiB9XG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGJhbmQgb2YgcmluZ09mZnNldHMpIHtcbiAgICAgIGcubGluZVN0eWxlKGJhbmQud2lkdGgsIGJhbmQuY29sb3IsIGJhbmQuYWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHRvcFB0c1swXS54LCB0b3BQdHNbMF0ueSArIGJhbmQuZHkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gc3RlcHM7IGkrKykgZy5saW5lVG8odG9wUHRzW2ldLngsIHRvcFB0c1tpXS55ICsgYmFuZC5keSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBCT1RUT00gQk9VTkRBUlk6IFNBVFVSTiBHT0xERU4tQU1CRVIgQ0xPVUQgVE9QU1xuICAgIGcuZmlsbFN0eWxlKDB4M2EyMDBiLCAwLjkyKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDAsIGgpO1xuICAgIGcubGluZVRvKHcsIGgpO1xuICAgIGZvciAobGV0IGkgPSBzdGVwczsgaSA+PSAwOyBpLS0pIGcubGluZVRvKGJvdFB0c1tpXS54LCBib3RQdHNbaV0ueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICBjb25zdCBjbG91ZExheWVycyA9IFtcbiAgICAgIHsgZHk6IDQ0LCBjb2xvcjogMHg5YzUzMTksIGFscGhhOiAwLjU1LCB3aWR0aDogMjIgfSxcbiAgICAgIHsgZHk6IDIyLCBjb2xvcjogMHhkOTgwMjYsIGFscGhhOiAwLjY1LCB3aWR0aDogMTYgfSxcbiAgICAgIHsgZHk6IDgsIGNvbG9yOiAweGY1YjA0MSwgYWxwaGE6IDAuNzgsIHdpZHRoOiA5IH0sXG4gICAgICB7IGR5OiAxLCBjb2xvcjogMHhmZmU0OWUsIGFscGhhOiAwLjkyLCB3aWR0aDogMy41IH1cbiAgICBdO1xuICAgIGZvciAoY29uc3QgbGF5ZXIgb2YgY2xvdWRMYXllcnMpIHtcbiAgICAgIGcubGluZVN0eWxlKGxheWVyLndpZHRoLCBsYXllci5jb2xvciwgbGF5ZXIuYWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKGJvdFB0c1swXS54LCBib3RQdHNbMF0ueSArIGxheWVyLmR5KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IHN0ZXBzOyBpKyspIGcubGluZVRvKGJvdFB0c1tpXS54LCBib3RQdHNbaV0ueSArIGxheWVyLmR5KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDQuIFNISUZUQUJMRSBNQUdORVRJQyBTVE9STSBBVVJPUkFMIEJBTkRTXG4gICAgZm9yIChjb25zdCBiYW5kIG9mIHRoaXMuc3Rvcm1CYW5kcykge1xuICAgICAgaWYgKGJhbmQueCA8IC1iYW5kLndpZHRoIHx8IGJhbmQueCA+IHcgKyBiYW5kLndpZHRoKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmdldENvcnJpZG9yQm91bmRzQXRYKFBoYXNlci5NYXRoLkNsYW1wKGJhbmQueCwgMCwgdykpO1xuICAgICAgY29uc3Qgc2hpZnRlZEdhcENlbnRlciA9XG4gICAgICAgIGIudG9wICsgYi5nYXAgKiBQaGFzZXIuTWF0aC5DbGFtcChiYW5kLmdhcENlbnRlclJhdGlvICsgTWF0aC5zaW4oYmFuZC5waGFzZSkgKiBiYW5kLnNoaWZ0QW1wLCAwLjIsIDAuOCk7XG4gICAgICBjb25zdCBnYXBIYWxmID0gYi5nYXAgKiBiYW5kLmdhcEhlaWdodFJhdGlvICogMC41O1xuICAgICAgY29uc3QgeDAgPSBiYW5kLnggLSBiYW5kLndpZHRoICogMC41O1xuXG4gICAgICAvLyBUb3AgbWFnbmV0aWMgY3VydGFpbiAoZnJvbSBELXJpbmcgdG8gc2FmZSBnYXAgdG9wKVxuICAgICAgY29uc3QgdG9wQ3VydGFpbkggPSBNYXRoLm1heCgwLCBzaGlmdGVkR2FwQ2VudGVyIC0gZ2FwSGFsZiAtIGIudG9wKTtcbiAgICAgIGlmICh0b3BDdXJ0YWluSCA+IDQpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhiOTRjZmYsIDAuMjQpO1xuICAgICAgICBnLmZpbGxSZWN0KHgwLCBiLnRvcCwgYmFuZC53aWR0aCwgdG9wQ3VydGFpbkgpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGU4OTlmZiwgMC43NSk7XG4gICAgICAgIGcuc3Ryb2tlUmVjdCh4MCArIDIsIGIudG9wLCBiYW5kLndpZHRoIC0gNCwgdG9wQ3VydGFpbkgpO1xuICAgICAgfVxuXG4gICAgICAvLyBCb3R0b20gbWFnbmV0aWMgY3VydGFpbiAoZnJvbSBzYWZlIGdhcCBib3R0b20gdG8gU2F0dXJuIGNsb3VkcylcbiAgICAgIGNvbnN0IGJvdEN1cnRhaW5ZID0gc2hpZnRlZEdhcENlbnRlciArIGdhcEhhbGY7XG4gICAgICBjb25zdCBib3RDdXJ0YWluSCA9IE1hdGgubWF4KDAsIGIuYm90dG9tIC0gYm90Q3VydGFpblkpO1xuICAgICAgaWYgKGJvdEN1cnRhaW5IID4gNCkge1xuICAgICAgICBnLmZpbGxTdHlsZSgweGI5NGNmZiwgMC4yNCk7XG4gICAgICAgIGcuZmlsbFJlY3QoeDAsIGJvdEN1cnRhaW5ZLCBiYW5kLndpZHRoLCBib3RDdXJ0YWluSCk7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZTg5OWZmLCAwLjc1KTtcbiAgICAgICAgZy5zdHJva2VSZWN0KHgwICsgMiwgYm90Q3VydGFpblksIGJhbmQud2lkdGggLSA0LCBib3RDdXJ0YWluSCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFuaW1hdGVkIGF1cm9yYWwgc2hpbW1lciBsaW5lc1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweGZmN2FlNSwgMC41NSk7XG4gICAgICBjb25zdCBzaGltbWVyWCA9IGJhbmQueCArIE1hdGguc2luKHRoaXMud29ybGRUaW1lICogOCArIGJhbmQucGhhc2UpICogKGJhbmQud2lkdGggKiAwLjI4KTtcbiAgICAgIGlmICh0b3BDdXJ0YWluSCA+IDEwKSB7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHNoaW1tZXJYLCBiLnRvcCArIDQpO1xuICAgICAgICBnLmxpbmVUbyhzaGltbWVyWCArIDYsIGIudG9wICsgdG9wQ3VydGFpbkggLSA0KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgICBpZiAoYm90Q3VydGFpbkggPiAxMCkge1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhzaGltbWVyWCwgYm90Q3VydGFpblkgKyA0KTtcbiAgICAgICAgZy5saW5lVG8oc2hpbW1lclggLSA2LCBiLmJvdHRvbSAtIDQpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBQUkUtRElWRSBUUkFKRUNUT1JZIFBSRVZJRVcgQVJDIChBaW1pbmcgcGhhc2UpXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdhaW1pbmcnIHx8IHRoaXMuc2NyZWVuU3RhdGUgPT09ICdicmllZmluZycpIHtcbiAgICAgIGZ4LmxpbmVTdHlsZSgyLjUsIDB4ZmZlMjlhLCAwLjc1KTtcbiAgICAgIGZvciAobGV0IHN0ZXAgPSAxOyBzdGVwIDw9IDEyOyBzdGVwKyspIHtcbiAgICAgICAgY29uc3QgcHggPSB0aGlzLmNyYWZ0WCArIHN0ZXAgKiAzNDtcbiAgICAgICAgaWYgKHB4ID4gdyAtIDIwKSBicmVhaztcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuZ2V0Q29ycmlkb3JCb3VuZHNBdFgocHgpO1xuICAgICAgICBjb25zdCBibGVuZCA9IE1hdGgubWluKDEsIHN0ZXAgLyA4KTtcbiAgICAgICAgY29uc3QgcHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jcmFmdFksIGIuY2VudGVyLCBibGVuZCAqIDAuNjUpO1xuICAgICAgICBmeC5maWxsU3R5bGUoMHhmZmUyOWEsIDAuODUgLSBzdGVwICogMC4wNSk7XG4gICAgICAgIGZ4LmZpbGxDaXJjbGUocHgsIHB5LCAzLjIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIEhJR0gtR0FJTiBBTlRFTk5BIChIR0EpIERVU1QgU0hJRUxEIEFSQyBJTkRJQ0FUT1JcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2NyZWVuU3RhdGUgPT09ICdhaW1pbmcnKSB7XG4gICAgICBjb25zdCBzaGllbGRSYWRpdXMgPSA0NjtcbiAgICAgIGNvbnN0IGhhbGZBcmMgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCg1OCk7XG4gICAgICBjb25zdCBzaGllbGRDb2xvciA9IHRoaXMuc2hpZWxkRmxhc2ggPiAwLjEgPyAweGZmZjdjYyA6IDB4NGRlMmZmO1xuICAgICAgY29uc3Qgc2hpZWxkQWxwaGEgPSAwLjM0ICsgdGhpcy5zaGllbGRGbGFzaCAqIDAuNjI7XG4gICAgICBmeC5saW5lU3R5bGUoMyArIHRoaXMuc2hpZWxkRmxhc2ggKiAzLjUsIHNoaWVsZENvbG9yLCBzaGllbGRBbHBoYSk7XG4gICAgICBmeC5iZWdpblBhdGgoKTtcbiAgICAgIGZ4LmFyYyhcbiAgICAgICAgdGhpcy5jcmFmdFgsXG4gICAgICAgIHRoaXMuY3JhZnRZLFxuICAgICAgICBzaGllbGRSYWRpdXMsXG4gICAgICAgIHRoaXMuZGlzaEFuZ2xlUmFkIC0gaGFsZkFyYyxcbiAgICAgICAgdGhpcy5kaXNoQW5nbGVSYWQgKyBoYWxmQXJjLFxuICAgICAgICBmYWxzZVxuICAgICAgKTtcbiAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyA3LiBTUEFSS1MgJiBERUZMRUNUSU9OIFBBUlRJQ0xFU1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgZnguZmlsbFN0eWxlKHMuY29sb3IsIGFscGhhKTtcbiAgICAgIGZ4LmZpbGxDaXJjbGUocy54LCBzLnksIHMuc2l6ZSAqIGFscGhhKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IERpdmVDb25maWcsIEVkdWNhdGlvbmFsQ29uY2VwdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBFZHVjYXRpb25hbENvbmNlcHQ+ID0ge1xuICBnYXBfYW5kX3NoaWVsZDoge1xuICAgIGlkOiAnZ2FwX2FuZF9zaGllbGQnLFxuICAgIGtpY2tlcjogJ0RJVkUgMDEgXHUyMDIyIE9SQklUQUwgTUVDSEFOSUNTICYgU0hJRUxESU5HJyxcbiAgICB0aXRsZTogJ1RocmVhZGluZyB0aGUgMiwwMDAta20gR2FwIHdpdGggYSBEaXNoIFNoaWVsZCcsXG4gICAgYm9keTogJ0FmdGVyIDEzIHllYXJzIGV4cGxvcmluZyBTYXR1cm4sIENhc3NpbmkgdXNlZCBvbmUgbGFzdCBncmF2aXR5IGFzc2lzdCBmcm9tIHRoZSBnaWFudCBtb29uIFRpdGFuIHRvIGRpdmUgaW50byB0aGUgdW5leHBsb3JlZCAyLDAwMC1rbSBnYXAgYmV0d2VlbiBTYXR1cm5cdTIwMTlzIGNsb3VkIHRvcHMgYW5kIGl0cyBpbm5lcm1vc3QgRC1yaW5nLiBCZWNhdXNlIHRpbnkgaWNlIHBhcnRpY2xlcyBmbHkgYXQgb3ZlciAxMjAsMDAwIGttL2gsIGZsaWdodCBjb250cm9sbGVycyB0dXJuIENhc3NpbmlcdTIwMTlzIDQtbWV0ZXIgd2hpdGUgSGlnaC1HYWluIEFudGVubmEgZGlzaCBmb3J3YXJkIGxpa2UgYW4gdW1icmVsbGEgdG8gc2hpZWxkIHRoZSBkZWxpY2F0ZSBpbnN0cnVtZW50cyBiZWhpbmQgaXQhJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsIE5BU0EvRVNBIGVuZ2luZWVycyBhdCBKUEwgY29tbWFuZGVkIENhc3NpbmlcdTIwMTlzIFwicmFtLWRpcmVjdGlvblwiIHNoaWVsZGluZyBvbiBpdHMgcmlza2llc3QgcmluZy1wbGFuZSBjcm9zc2luZ3MsIGxpc3RlbmluZyB3aXRoIHRoZSBEZWVwIFNwYWNlIE5ldHdvcmsgYXMgbWljcm9zY29waWMgZHVzdCBncmFpbnMgcGluZ2VkIG9mZiB0aGUgZGlzaC4nLFxuICAgIHRlcm06ICdIaWdoLUdhaW4gQW50ZW5uYSAoSEdBKSBTaGllbGQnLFxuICAgIHNob3J0RGVmOiAnQ2Fzc2luaVx1MjAxOXMgbGFyZ2Ugd2hpdGUgZGlzaCBhbnRlbm5hLCBub3JtYWxseSB1c2VkIHRvIHJhZGlvIEVhcnRoLCBkb3VibGVkIGFzIGEgcHJvdGVjdGl2ZSBzaGllbGQgYWdhaW5zdCBoaWdoLXNwZWVkIHJpbmcgZHVzdC4nXG4gIH0sXG4gIGdyYXZpdHlfd2VpZ2hpbmc6IHtcbiAgICBpZDogJ2dyYXZpdHlfd2VpZ2hpbmcnLFxuICAgIGtpY2tlcjogJ0RJVkUgMDIgXHUyMDIyIERPUFBMRVIgR1JBVklUWSBTQ0lFTkNFJyxcbiAgICB0aXRsZTogJ0hvdyBEbyBZb3UgV2VpZ2ggU2F0dXJuXHUyMDE5cyBSaW5ncyBXaXRob3V0IGEgU2NhbGU/JyxcbiAgICBib2R5OiAnQnkgZmx5aW5nIEJFVFdFRU4gU2F0dXJuIGFuZCBpdHMgcmluZ3MsIENhc3NpbmkgZmVlbHMgU2F0dXJuXHUyMDE5cyBodWdlIGdyYXZpdHkgcHVsbGluZyBkb3dud2FyZCBhbmQgdGhlIHJpbmdzXHUyMDE5IHN1YnRsZSBncmF2aXR5IHB1bGxpbmcgdXB3YXJkISBTdGF5IGluc2lkZSB0aGUgZ2xvd2luZyBnb2xkZW4gR3Jhdml0eSBTY2llbmNlIGJhbmQgc28gdGhlIGFuYWxvZyBuZWVkbGUgbG9ja3MgaW4gdGhlIGdyZWVuIHpvbmUuIFRoYXQgdGlueSB0dWcgc2hpZnRzIENhc3NpbmlcdTIwMTlzIHJhZGlvIGZyZXF1ZW5jeVx1MjAxNGxldHRpbmcgc2NpZW50aXN0cyBjYWxjdWxhdGUgdGhlIGV4YWN0IG1hc3MgYW5kIGFnZSBvZiB0aGUgcmluZ3MuJyxcbiAgICByZWFsV29ybGQ6ICdVc2luZyBEb3BwbGVyIHNoaWZ0IG1lYXN1cmVtZW50cyBvbiBFYXJ0aFx1MjAxOXMgRGVlcCBTcGFjZSBOZXR3b3JrIGFudGVubmFzLCBDYXNzaW5pIHJldmVhbGVkIFNhdHVyblx1MjAxOXMgcmluZ3Mgd2VpZ2ggYWJvdXQgMS41NCBcdTAwRDcgMTBcdTAwQjlcdTIwNzkga2dcdTIwMTRyb3VnaGx5IDQwJSBvZiB0aGUgaWN5IG1vb24gTWltYXNcdTIwMTRwcm92aW5nIHRoZSByaW5ncyBhcmUgc3VycHJpc2luZ2x5IHlvdW5nIScsXG4gICAgdGVybTogJ0RvcHBsZXIgR3Jhdml0eSBTY2llbmNlJyxcbiAgICBzaG9ydERlZjogJ01lYXN1cmluZyB0aW55IGNoYW5nZXMgaW4gYSBzcGFjZWNyYWZ0XHUyMDE5cyBzcGVlZCB2aWEgcmFkaW8gd2F2ZXMgdG8gY2FsY3VsYXRlIHRoZSBtYXNzIG9mIG5lYXJieSBwbGFuZXRzIGFuZCByaW5ncy4nXG4gIH0sXG4gIG1hZ25ldGljX3N0b3Jtczoge1xuICAgIGlkOiAnbWFnbmV0aWNfc3Rvcm1zJyxcbiAgICBraWNrZXI6ICdESVZFIDAzIFx1MjAyMiBNQUdORVRPU1BIRVJFICYgQVVST1JBUycsXG4gICAgdGl0bGU6ICdXYXRjaCBPdXQgZm9yIFNoaWZ0YWJsZSBNYWduZXRpYyBTdG9ybXMhJyxcbiAgICBib2R5OiAnU2F0dXJuXHUyMDE5cyByYXBpZCBzcGluIGdlbmVyYXRlcyBwb3dlcmZ1bCBtYWduZXRpYyBzdG9ybXMgYW5kIGdsb3dpbmcgcHVycGxlLXBpbmsgYXVyb3JhbCBjdXJyZW50cyByaWdodCBpbnNpZGUgdGhlIHJpbmcgZ2FwLiBGbHlpbmcgdGhyb3VnaCBhIG1hZ25ldGljIHN0b3JtIGJhbmQgc2NyYW1ibGVzIHRlbGVtZXRyeSByZWFkaW5ncyAobWFraW5nIHRoZSBhbmFsb2cgbmVlZGxlIGppdHRlcikgYW5kIG51ZGdlcyB5b3VyIHNwYWNlY3JhZnRcdTIwMTlzIG9yaWVudGF0aW9uLiBTdGVlciBhcm91bmQgdGhlIHN0b3JtIGdhcHMgb3IgZ2VudGx5IGNvdW50ZXItc3RlZXIgeW91ciBkaXNoIHRvIHN0YXkgbG9ja2VkIScsXG4gICAgcmVhbFdvcmxkOiAnQ2Fzc2luaVx1MjAxOXMgTWFnbmV0b21ldGVyIChNQUcpIGRpc2NvdmVyZWQgdGhhdCBTYXR1cm5cdTIwMTlzIG1hZ25ldGljIGF4aXMgaXMgYWxpZ25lZCB0byB3aXRoaW4gMC4wMVx1MDBCMCBvZiBpdHMgc3BpbiBheGlzXHUyMDE0YSBteXN0ZXJ5IHBsYW5ldGFyeSBzY2llbnRpc3RzIHN0aWxsIHN0dWR5IHRvZGF5LicsXG4gICAgdGVybTogJ01hZ25ldGljIFN0b3JtIC8gQXVyb3JhJyxcbiAgICBzaG9ydERlZjogJ1N0cmVhbXMgb2YgZWxlY3RyaWNhbGx5IGNoYXJnZWQgcGFydGljbGVzIHRyYXBwZWQgYnkgU2F0dXJuXHUyMDE5cyBtYWduZXRpYyBmaWVsZCB0aGF0IGNhdXNlIHJhZGlvIHN0YXRpYyBhbmQgaW5zdHJ1bWVudCBpbnRlcmZlcmVuY2UuJ1xuICB9LFxuICBhdG1vc3BoZXJpY19kcmFnOiB7XG4gICAgaWQ6ICdhdG1vc3BoZXJpY19kcmFnJyxcbiAgICBraWNrZXI6ICdESVZFIDA1IFx1MjAyMiBVUFBFUiBBVE1PU1BIRVJFICYgRFJBRycsXG4gICAgdGl0bGU6ICdTa2ltbWluZyBTYXR1cm5cdTIwMTlzIEdvbGRlbiBDbG91ZCBUb3BzJyxcbiAgICBib2R5OiAnQXMgdGhlIHByb3hpbWFsIGRpdmVzIHRpZ2h0ZW4sIENhc3Npbmkgc2tpbXMgY2xvc2VyIHRvIFNhdHVyblx1MjAxOXMgaHlkcm9nZW4tYW5kLWhlbGl1bSB1cHBlciBhdG1vc3BoZXJlLiBEaXBwaW5nIHRvbyBsb3cgY3JlYXRlcyBhdG1vc3BoZXJpYyBkcmFnIHRoYXQgcHVzaGVzIHRoZSBzcGFjZWNyYWZ0IGFuZCBoZWF0cyB0aGUgaHVsbCwgd2hpbGUgY2xpbWJpbmcgdG9vIGhpZ2ggc2NyYXBlcyBkZW5zZSBELXJpbmcgaWNlIGNodW5rcy4gU21vb3RoLCBzbWFsbCBhZGp1c3RtZW50cyBrZWVwIHlvdSBzYWZlIGluIHRoZSBjb3JyaWRvci4nLFxuICAgIHJlYWxXb3JsZDogJ0R1cmluZyB0aGUgZmluYWwgNSBvcmJpdHMsIENhc3NpbmlcdTIwMTlzIHRocnVzdGVycyBoYWQgdG8gZmlyZSBjb250aW51b3VzbHkganVzdCB0byBrZWVwIHRoZSBzcGFjZWNyYWZ0IGZyb20gdHVtYmxpbmcgaW4gU2F0dXJuXHUyMDE5cyB0aGluIHVwcGVyIGF0bW9zcGhlcmVcdTIwMTRkaXJlY3RseSBzYW1wbGluZyBTYXR1cm5cdTIwMTlzIGFpciBmb3IgdGhlIGZpcnN0IHRpbWUhJyxcbiAgICB0ZXJtOiAnQXRtb3NwaGVyaWMgRHJhZycsXG4gICAgc2hvcnREZWY6ICdGcmljdGlvbiBjYXVzZWQgYnkgZ2FzIG1vbGVjdWxlcyBoaXR0aW5nIGEgc3BhY2VjcmFmdCBhcyBpdCBkaXBzIGludG8gYSBwbGFuZXRcdTIwMTlzIHVwcGVyIGF0bW9zcGhlcmUuJ1xuICB9LFxuICBkc25fYXR0aXR1ZGU6IHtcbiAgICBpZDogJ2Rzbl9hdHRpdHVkZScsXG4gICAga2lja2VyOiAnRElWRSAxMCBcdTIwMjIgREVFUCBTUEFDRSBORVRXT1JLICYgQVRUSVRVREUnLFxuICAgIHRpdGxlOiAnUmVhY3Rpb24gV2hlZWxzICYgRGVlcCBTcGFjZSBUZWxlbWV0cnknLFxuICAgIGJvZHk6ICdTYXR1cm4gaXMgb3ZlciAxLjQgYmlsbGlvbiBraWxvbWV0ZXJzIGZyb20gRWFydGhcdTIwMTRyYWRpbyBzaWduYWxzIHRha2UgbmVhcmx5IDgwIG1pbnV0ZXMgdG8gdHJhdmVsIG9uZSB3YXkhIENhc3NpbmkgY2Fubm90IGJlIGpveXN0aWNrLWZsb3duIGxpdmUgZnJvbSBFYXJ0aC4gSW5zdGVhZCwgZW5naW5lZXJzIHVwbG9hZCBwcmVjaXNlIGF0dGl0dWRlIHNlcXVlbmNlcyBkYXlzIGluIGFkdmFuY2Ugc28gaXRzIHJlYWN0aW9uIHdoZWVscyBhbmQgdGhydXN0ZXJzIGF1dG9tYXRpY2FsbHkgcGl2b3QgdGhlIEhHQSBzaGllbGQgb24gY3VlLicsXG4gICAgcmVhbFdvcmxkOiAnTkFTQVx1MjAxOXMgRGVlcCBTcGFjZSBOZXR3b3JrIChnaWFudCA3MC1tZXRlciBkaXNoZXMgaW4gQ2FsaWZvcm5pYSwgU3BhaW4sIGFuZCBBdXN0cmFsaWEpIHRyYWNrZWQgQ2Fzc2luaVx1MjAxOXMgd2hpc3Blci1xdWlldCAyMC13YXR0IHJhZGlvIHNpZ25hbCBhY3Jvc3MgdGhlIFNvbGFyIFN5c3RlbS4nLFxuICAgIHRlcm06ICdEZWVwIFNwYWNlIE5ldHdvcmsgKERTTiknLFxuICAgIHNob3J0RGVmOiAnTkFTQVx1MjAxOXMgd29ybGR3aWRlIGFycmF5IG9mIGdpYW50IHJhZGlvIGRpc2hlcyB0aGF0IGNvbW11bmljYXRlIHdpdGggc3BhY2VjcmFmdCBiaWxsaW9ucyBvZiBraWxvbWV0ZXJzIGF3YXkuJ1xuICB9LFxuICBwbGFuZXRhcnlfcHJvdGVjdGlvbjoge1xuICAgIGlkOiAncGxhbmV0YXJ5X3Byb3RlY3Rpb24nLFxuICAgIGtpY2tlcjogJ0RJVkUgMjIgXHUyMDIyIFRIRSBHUkFORCBGSU5BTEUgXHUyMDIyIFNFUFQgMTUsIDIwMTcnLFxuICAgIHRpdGxlOiAnRmluYWwgUGx1bmdlOiBQcm90ZWN0aW5nIEVuY2VsYWR1c1x1MjAxOXMgT2NlYW4nLFxuICAgIGJvZHk6ICdDYXNzaW5pIGlzIG5lYXJseSBvdXQgb2YgZnVlbC4gRWFybGllciBpbiB0aGUgbWlzc2lvbiwgaXQgZGlzY292ZXJlZCBnZXlzZXJzIG9mIGxpcXVpZCB3YXRlciBlcnVwdGluZyBmcm9tIGEgd2FybSB1bmRlcmdyb3VuZCBvY2VhbiBvbiBTYXR1cm5cdTIwMTlzIGljeSBtb29uIEVuY2VsYWR1c1x1MjAxNGEgcHJpbWUgcGxhY2UgdG8gc2VhcmNoIGZvciBleHRyYXRlcnJlc3RyaWFsIGxpZmUhIFRvIGd1YXJhbnRlZSBDYXNzaW5pIGNhbiBORVZFUiBhY2NpZGVudGFsbHkgY3Jhc2ggaW50byBhbmQgY29udGFtaW5hdGUgRW5jZWxhZHVzLCBndWlkZSBpdCBvbiBvbmUgZmluYWwgaW50ZW50aW9uYWwgcGx1bmdlIGludG8gU2F0dXJuXHUyMDE5cyBnb2xkZW4gYXRtb3NwaGVyZSB3aGlsZSBzdHJlYW1pbmcgbGFzdC1zZWNvbmQgc2NpZW5jZSBkYXRhIScsXG4gICAgcmVhbFdvcmxkOiAnT24gU2VwdGVtYmVyIDE1LCAyMDE3LCBDYXNzaW5pIHBsdW5nZWQgaW50byBTYXR1cm4gYXQgMTEzLDAwMCBrbS9oLCBmaWdodGluZyBhdG1vc3BoZXJpYyB0b3JxdWUgd2l0aCBpdHMgdGhydXN0ZXJzIHRvIGtlZXAgaXRzIGFudGVubmEgcG9pbnRlZCBhdCBFYXJ0aCB1bnRpbCB0aGUgdmVyeSBsYXN0IHNlY29uZCBiZWZvcmUgdmFwb3JpemluZyBsaWtlIGEgbWV0ZW9yLicsXG4gICAgdGVybTogJ1BsYW5ldGFyeSBQcm90ZWN0aW9uJyxcbiAgICBzaG9ydERlZjogJ0ludGVybmF0aW9uYWwgc3BhY2Ugc2FmZXR5IHJ1bGVzIHByZXZlbnRpbmcgRWFydGggbWljcm9iZXMgb24gc3BhY2VjcmFmdCBmcm9tIGNvbnRhbWluYXRpbmcgcG90ZW50aWFsbHkgaGFiaXRhYmxlIG1vb25zIGxpa2UgRW5jZWxhZHVzLidcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0xJU1Q6IEVkdWNhdGlvbmFsQ29uY2VwdFtdID0gT2JqZWN0LnZhbHVlcyhDT05DRVBUUyk7XG5cbmNvbnN0IERJVkVfVElUTEVTOiBBcnJheTxbc3RyaW5nLCBzdHJpbmddPiA9IFtcbiAgWydUaXRhbiBTd2luZ2J5IEVudHJ5JywgJ0ZpcnN0IGNyb3NzaW5nIG9mIHRoZSB1bmV4cGxvcmVkIDIsMDAwLWttIGdhcCddLFxuICBbJ0ZpcnN0IEdyYXZpdHkgUGFzcycsICdNZWFzdXJpbmcgdGhlIHN1YnRsZSB0dWcgb2YgU2F0dXJuXHUyMDE5cyByaW5ncyddLFxuICBbJ0F1cm9yYWwgQ3VycmVudCcsICdGaXJzdCBlbmNvdW50ZXIgd2l0aCBzaGlmdGFibGUgbWFnbmV0aWMgc3Rvcm1zJ10sXG4gIFsnRC1SaW5nIEZyaW5nZScsICdEZW5zZSBtaWNyby1tZXRlb3JvaWQgZHVzdCBiYW5kIGFsb25nIHRoZSBpbm5lciByaW5nJ10sXG4gIFsnQ2xvdWQtVG9wIFNraW0nLCAnRmVlbGluZyB0aGUgZmFpbnQgYnJlYXRoIG9mIFNhdHVyblx1MjAxOXMgdXBwZXIgYXRtb3NwaGVyZSddLFxuICBbJ0hleGFnb24gSG9yaXpvbicsICdTd29vcGluZyBwYXN0IFNhdHVyblx1MjAxOXMgamV0LXN0cmVhbSBjbG91ZCBkZWNrJ10sXG4gIFsnUmluZy1QbGFuZSBTaGVhcicsICdBbmdsZWQgaWNlIHN0cmVhbXMgc3dlZXAgYWNyb3NzIHRoZSBjb3JyaWRvciddLFxuICBbJ01hZ25ldG9zcGhlcmUgUHVsc2UnLCAnRHVhbCBhdXJvcmFsIGJhbmRzIHNjcmFtYmxlIGdyYXZpdHkgdGVsZW1ldHJ5J10sXG4gIFsnSW5uZXIgSGFsbyBEdXN0JywgJ0hpZ2gtdmVsb2NpdHkgY3J5c3RhbCBzaGVldHMgdGVzdCBIR0EgYWxpZ25tZW50J10sXG4gIFsnRFNOIExvY2sgUnVuJywgJ0xvbmctYmFzZWxpbmUgZ3Jhdml0eSBzY2FuIGZvciBOQVNBXHUyMDE5cyBEZWVwIFNwYWNlIE5ldHdvcmsnXSxcbiAgWydNaWQtQ2FtcGFpZ24gVGlnaHRlbmluZycsICdDb3JyaWRvciBuYXJyb3dzIGFzIHBlcmlhcHNpcyBkcm9wcyBkZWVwZXInXSxcbiAgWydUd2luIFN0b3JtIEFsbGV5JywgJ1JhcGlkIG1hZ25ldGljIHNoaWZ0cyBkZW1hbmQgY2FsbSBhdHRpdHVkZSBjb250cm9sJ10sXG4gIFsnR29sZGVuIEFyY2ggR3JhemluZycsICdQcmVjaXNpb24gZmxpZ2h0IGJlbmVhdGggbHVtaW5vdXMgRC1yaW5nIHJpbmdsZXRzJ10sXG4gIFsnRG9wcGxlciBQZWFrIFBhc3MnLCAnUGVhayBncmF2aXRhdGlvbmFsIHNlbnNpdGl2aXR5IGJldHdlZW4gcGxhbmV0IGFuZCByaW5ncyddLFxuICBbJ0NoYXJnZWQgRHVzdCBWZWlsJywgJ0VsZWN0cmlmaWVkIHJpbmcgZHVzdCBwYWlyZWQgd2l0aCBhdXJvcmFsIHN0YXRpYyddLFxuICBbJ0RlZXAgUGVyaWFwc2lzIEknLCAnRW50ZXJpbmcgdGhlIGZpbmFsIHNldmVuIHVsdHJhLWNsb3NlIHByb3hpbWFsIG9yYml0cyddLFxuICBbJ0RlZXAgUGVyaWFwc2lzIElJJywgJ0F0bW9zcGhlcmljIGhhemUgdGhpY2tlbnMgYWxvbmcgdGhlIGxvd2VyIGJvdW5kYXJ5J10sXG4gIFsnQXRtb3NwaGVyZSBTbmlmZiBJJywgJ1NhbXBsaW5nIGh5ZHJvZ2VuICYgaGVsaXVtIHdoaWxlIHNoaWVsZGluZyBmcm9tIGR1c3QnXSxcbiAgWydBdG1vc3BoZXJlIFNuaWZmIElJJywgJ1RpZ2h0ZXN0IHN0YWJsZSBvcmJpdCBiZWZvcmUgdGhlIGZpbmFsIHBsdW5nZSddLFxuICBbJ1JpbmcgTWFzcyBDb252ZXJnZW5jZScsICdMb2NraW5nIGluIHRoZSBmaW5hbCByaW5nLW1hc3MgZGVjaW1hbCBkaWdpdHMnXSxcbiAgWydQZW51bHRpbWF0ZSBPcmJpdCcsICdPbmUgbGFzdCBncmF2aXR5IHBhc3MgYmVmb3JlIHRoZSBHcmFuZCBGaW5hbGUnXSxcbiAgWydUaGUgR3JhbmQgRmluYWxlJywgJ0ludGVudGlvbmFsIHBsdW5nZSBpbnRvIFNhdHVybiB0byBwcm90ZWN0IEVuY2VsYWR1cyEnXVxuXTtcblxuZXhwb3J0IGNvbnN0IERJVkVfQ09ORklHUzogRGl2ZUNvbmZpZ1tdID0gRElWRV9USVRMRVMubWFwKChbdGl0bGUsIHN1YnRpdGxlXSwgaWR4KSA9PiB7XG4gIGNvbnN0IGlkID0gaWR4ICsgMTtcbiAgY29uc3QgdCA9IChpZCAtIDEpIC8gMjE7IC8vIDAuMCBvbiBEaXZlIDEgLT4gMS4wIG9uIERpdmUgMjJcbiAgY29uc3QgaXNGaW5hbGUgPSBpZCA9PT0gMjI7XG5cbiAgbGV0IGNvbmNlcHRJZDogc3RyaW5nIHwgdW5kZWZpbmVkO1xuICBpZiAoaWQgPT09IDEpIGNvbmNlcHRJZCA9ICdnYXBfYW5kX3NoaWVsZCc7XG4gIGVsc2UgaWYgKGlkID09PSAyKSBjb25jZXB0SWQgPSAnZ3Jhdml0eV93ZWlnaGluZyc7XG4gIGVsc2UgaWYgKGlkID09PSAzKSBjb25jZXB0SWQgPSAnbWFnbmV0aWNfc3Rvcm1zJztcbiAgZWxzZSBpZiAoaWQgPT09IDUpIGNvbmNlcHRJZCA9ICdhdG1vc3BoZXJpY19kcmFnJztcbiAgZWxzZSBpZiAoaWQgPT09IDEwKSBjb25jZXB0SWQgPSAnZHNuX2F0dGl0dWRlJztcbiAgZWxzZSBpZiAoaWQgPT09IDIyKSBjb25jZXB0SWQgPSAncGxhbmV0YXJ5X3Byb3RlY3Rpb24nO1xuXG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgdGl0bGUsXG4gICAgc3VidGl0bGUsXG4gICAgZ2FwUmF0aW86IGlzRmluYWxlID8gMC40NCA6IE1hdGgubWF4KDAuMzIsIDAuNTQgLSB0ICogMC4yMSksXG4gICAgZHVyYXRpb25TZWM6IGlkID09PSAxID8gMjIgOiBpc0ZpbmFsZSA/IDI0IDogMTggKyBNYXRoLnJvdW5kKHQgKiA2KSxcbiAgICBzY3JvbGxTcGVlZDogMjEwICsgdCAqIDE0NSxcbiAgICBkdXN0SW50ZXJ2YWw6IGlkID09PSAxID8gMS40NSA6IE1hdGgubWF4KDAuNDgsIDEuMjUgLSB0ICogMC43MiksXG4gICAgZHVzdFNwZWVkTXVsdDogMC45ICsgdCAqIDAuNTUsXG4gICAgY3VydmVBbXA6IGlkID09PSAxID8gMC4wMzUgOiBNYXRoLm1pbigwLjExNSwgMC4wNDUgKyB0ICogMC4wNyksXG4gICAgY3VydmVGcmVxOiAwLjk1ICsgdCAqIDAuNjUsXG4gICAgc3Rvcm1Db3VudDogaWQgPCAzID8gMCA6IGlzRmluYWxlID8gMyA6IE1hdGgubWluKDQsIDEgKyBNYXRoLmZsb29yKChpZCAtIDIpIC8gNSkpLFxuICAgIHN0b3JtSW50ZW5zaXR5OiBpZCA8IDMgPyAwIDogTWF0aC5taW4oMS4wLCAwLjM1ICsgdCAqIDAuNjUpLFxuICAgIGlzRmluYWxlLFxuICAgIGNvbmNlcHRJZFxuICB9O1xufSk7XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRSaW5nTWFzc0VzdGltYXRlKGNvbXBsZXRlZENvdW50OiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoY29tcGxldGVkQ291bnQgPD0gMCkgcmV0dXJuICdTY2FubmluZy4uLic7XG4gIC8vIENvbnZlcmdlcyBzbW9vdGhseSB0b3dhcmQgdGhlIHJlYWwgQ2Fzc2luaSBtZWFzdXJlbWVudDogMS41NCBcdTAwRDcgMTBeMTkga2dcbiAgY29uc3QgdHJ1ZVZhbCA9IDEuNTQ7XG4gIGNvbnN0IHVuY2VydGFpbnR5ID0gTWF0aC5tYXgoMC4wMSwgKDEgLSBNYXRoLm1pbigyMiwgY29tcGxldGVkQ291bnQpIC8gMjIpICogMC40Mik7XG4gIGNvbnN0IGVzdCA9IHRydWVWYWwgKyAoY29tcGxldGVkQ291bnQgJSAyID09PSAwID8gMSA6IC0xKSAqIHVuY2VydGFpbnR5ICogMC4zNTtcbiAgcmV0dXJuIGAke2VzdC50b0ZpeGVkKDIpfSBcdTAwQjEgJHt1bmNlcnRhaW50eS50b0ZpeGVkKDIpfSBcdTAwRDcxMFx1MDBCOVx1MjA3OSBrZ2A7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdGhydXN0ZXJPc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGhydXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjYXNzaW5pX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDVcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fc2F0dXJuX29yYml0Lm1wMycsXG4gICAgICBkZWZsZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9kZWZsZWN0LndhdicsXG4gICAgICBodWxsX2hpdDogJ2Fzc2V0cy9hdWRpby9zZnhfaHVsbF9oaXQud2F2JyxcbiAgICAgIHRlbGVtZXRyeV9sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF90ZWxlbWV0cnlfbG9jay53YXYnLFxuICAgICAgc3Rvcm1fc3RhdGljOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdG9ybV9zdGF0aWMud2F2JyxcbiAgICAgIGRpdmVfY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2Z4X2RpdmVfY29tcGxldGUud2F2JyxcbiAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxuICAgICAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9sYXVuY2gud2F2JyxcbiAgICAgIHBsdW5nZTogJ2Fzc2V0cy9hdWRpby9zZnhfcGx1bmdlLndhdidcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLmVuc3VyZVRocnVzdGVyU3ludGgoKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQ1LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVRocnVzdGVyU3ludGgoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBzZnhHYWluID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLnRocnVzdGVyT3NjKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kudmFsdWUgPSA2ODtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDE5MDtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgIG9zYy5zdGFydCgpO1xuICAgICAgdGhpcy50aHJ1c3Rlck9zYyA9IG9zYztcbiAgICAgIHRoaXMudGhydXN0ZXJHYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBBdWRpb0NvbnRleHQgY2Fubm90IHN0YXJ0IHlldFxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRUaHJ1c3RlckludGVuc2l0eShpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy50aHJ1c3RlckdhaW4gfHwgIXRoaXMudGhydXN0ZXJPc2MgfHwgIXRoaXMubWdyLmNvbnRleHQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgaW50ZW5zaXR5KSk7XG4gICAgY29uc3Qgbm93ID0gdGhpcy5tZ3IuY29udGV4dC5jdXJyZW50VGltZTtcbiAgICB0aGlzLnRocnVzdGVyR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZShjbGFtcGVkICogMC4wODUsIG5vdywgMC4wNSk7XG4gICAgdGhpcy50aHJ1c3Rlck9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKDYyICsgY2xhbXBlZCAqIDQ0LCBub3csIDAuMDYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlEZWZsZWN0KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2RlZmxlY3QnLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogNjAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUh1bGxIaXQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnaHVsbF9oaXQnLCB7IHZvbHVtZTogMC43OCwgaml0dGVyOiAwLjA1LCBtaW5HYXBNczogMTQwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlUZWxlbWV0cnlMb2NrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3RlbGVtZXRyeV9sb2NrJywgeyB2b2x1bWU6IDAuNDUsIG1pbkdhcE1zOiA5MDAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN0b3JtU3RhdGljKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3N0b3JtX3N0YXRpYycsIHsgdm9sdW1lOiAwLjQyLCBtaW5HYXBNczogODUwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlEaXZlQ29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZGl2ZV9jb21wbGV0ZScsIHsgdm9sdW1lOiAwLjc1LCBtaW5HYXBNczogMzAwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIG1pbkdhcE1zOiA0MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TGF1bmNoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2xhdW5jaCcsIHsgdm9sdW1lOiAwLjcyLCBtaW5HYXBNczogMjAwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQbHVuZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncGx1bmdlJywgeyB2b2x1bWU6IDAuNzIsIG1pbkdhcE1zOiA1MDAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY2Fzc2luaV9ncmFuZF9maW5hbGVfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZERpdmU6IDEsXG4gIGNvbXBsZXRlZERpdmVzOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgYmVzdFNjb3JlOiAwLFxuICBjdW11bGF0aXZlTWFzc1NhbXBsZXM6IDAsXG4gIGNsYXNzcm9vbVVubG9ja2VkOiBmYWxzZVxufTtcblxuZXhwb3J0IGNsYXNzIE1pc3Npb25TdG9yYWdlIHtcbiAgcHVibGljIGRhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgcHVibGljIGFzeW5jIGxvYWQoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgY29uc3QgY29tcGxldGVkID0gQXJyYXkuaXNBcnJheShyYXc/LmNvbXBsZXRlZERpdmVzKVxuICAgICAgPyByYXcuY29tcGxldGVkRGl2ZXMuZmlsdGVyKChuKSA9PiBOdW1iZXIuaXNGaW5pdGUobikgJiYgbiA+PSAxICYmIG4gPD0gMjIpXG4gICAgICA6IFtdO1xuICAgIGNvbnN0IHNlZW4gPSBBcnJheS5pc0FycmF5KHJhdz8uc2VlbkNvbmNlcHRzKVxuICAgICAgPyByYXcuc2VlbkNvbmNlcHRzLmZpbHRlcigocykgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXTtcbiAgICB0aGlzLmRhdGEgPSB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgdW5sb2NrZWREaXZlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py51bmxvY2tlZERpdmUpXG4gICAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oMjIsIE1hdGguZmxvb3IocmF3LnVubG9ja2VkRGl2ZSBhcyBudW1iZXIpKSlcbiAgICAgICAgOiAxLFxuICAgICAgY29tcGxldGVkRGl2ZXM6IEFycmF5LmZyb20obmV3IFNldChjb21wbGV0ZWQpKS5zb3J0KChhLCBiKSA9PiBhIC0gYiksXG4gICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmZyb20obmV3IFNldChzZWVuKSksXG4gICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXc/LmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5iZXN0U2NvcmUgYXMgbnVtYmVyKSkgOiAwLFxuICAgICAgY3VtdWxhdGl2ZU1hc3NTYW1wbGVzOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5jdW11bGF0aXZlTWFzc1NhbXBsZXMpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyYXcuY3VtdWxhdGl2ZU1hc3NTYW1wbGVzIGFzIG51bWJlcikpXG4gICAgICAgIDogY29tcGxldGVkLmxlbmd0aCxcbiAgICAgIGNsYXNzcm9vbVVubG9ja2VkOiBCb29sZWFuKHJhdz8uY2xhc3Nyb29tVW5sb2NrZWQpXG4gICAgfTtcbiAgICByZXR1cm4gdGhpcy5kYXRhO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0QXV0b1NhdmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkgcmV0dXJuO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogdGhpcy5kYXRhIH0pLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxMjAwMFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHBlcnNpc3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLmRhdGEpO1xuICB9XG5cbiAgcHVibGljIG1hcmtDb25jZXB0U2Vlbihjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSB7XG4gICAgICB0aGlzLmRhdGEuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICAgIHZvaWQgdGhpcy5wZXJzaXN0KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlY29yZERpdmVDb21wbGV0ZShkaXZlSWQ6IG51bWJlciwgc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kYXRhLmNvbXBsZXRlZERpdmVzLmluY2x1ZGVzKGRpdmVJZCkpIHtcbiAgICAgIHRoaXMuZGF0YS5jb21wbGV0ZWREaXZlcy5wdXNoKGRpdmVJZCk7XG4gICAgICB0aGlzLmRhdGEuY29tcGxldGVkRGl2ZXMuc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICAgIH1cbiAgICB0aGlzLmRhdGEudW5sb2NrZWREaXZlID0gTWF0aC5tYXgodGhpcy5kYXRhLnVubG9ja2VkRGl2ZSwgTWF0aC5taW4oMjIsIGRpdmVJZCArIDEpKTtcbiAgICB0aGlzLmRhdGEuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5kYXRhLmJlc3RTY29yZSwgTWF0aC5yb3VuZChzY29yZSkpO1xuICAgIHRoaXMuZGF0YS5jdW11bGF0aXZlTWFzc1NhbXBsZXMgPSBNYXRoLm1heCh0aGlzLmRhdGEuY3VtdWxhdGl2ZU1hc3NTYW1wbGVzLCB0aGlzLmRhdGEuY29tcGxldGVkRGl2ZXMubGVuZ3RoKTtcbiAgICB2b2lkIHRoaXMucGVyc2lzdCgpO1xuICB9XG5cbiAgcHVibGljIGVuYWJsZUNsYXNzcm9vbVVubG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLmRhdGEuY2xhc3Nyb29tVW5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuZGF0YS51bmxvY2tlZERpdmUgPSAyMjtcbiAgICB2b2lkIHRoaXMucGVyc2lzdCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRElWRV9DT05GSUdTLCBHTE9TU0FSWV9MSVNULCBmb3JtYXRSaW5nTWFzc0VzdGltYXRlIH0gZnJvbSAnLi4vZGF0YS9kaXZlcyc7XG5pbXBvcnQgdHlwZSB7IEVkdWNhdGlvbmFsQ29uY2VwdCwgU2F2ZURhdGEsIFRlbGVtZXRyeVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnRNaXNzaW9uOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdERpdmU6IChkaXZlSWQ6IG51bWJlcikgPT4gdm9pZDtcbiAgb25MYXVuY2hEaXZlOiAoKSA9PiB2b2lkO1xuICBvbkNvbmNlcHREaXNtaXNzOiAoKSA9PiB2b2lkO1xuICBvblJlcGxheURpdmU6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dERpdmU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25VbmxvY2tBbGw6ICgpID0+IHZvaWQ7XG4gIG9uUGF1c2VGb3JNb2RhbDogKHBhdXNlZDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25Ub3VjaERpc2hEZWx0YTogKGRpcjogLTEgfCAwIHwgMSkgPT4gdm9pZDtcbn1cblxuZnVuY3Rpb24gYnlJZDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBIVUQgZWxlbWVudCAjJHtpZH1gKTtcbiAgcmV0dXJuIGVsIGFzIFQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcblxuICBwcml2YXRlIGh1ZFRvcCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtdG9wJyk7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2h1ZC1ib3R0b20nKTtcbiAgcHJpdmF0ZSBsYXVuY2hCYXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PignbGF1bmNoLWJhcicpO1xuICBwcml2YXRlIGxhdW5jaFRpdGxlID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2xhdW5jaC10aXRsZScpO1xuICBwcml2YXRlIGxhdW5jaFN1YiA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdsYXVuY2gtc3ViJyk7XG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PigndHV0b3JpYWwtYmFubmVyJyk7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwVGFnID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3R1dG9yaWFsLXN0ZXAtdGFnJyk7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXh0ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3R1dG9yaWFsLXRleHQnKTtcbiAgcHJpdmF0ZSBzdG9ybUFsZXJ0ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3N0b3JtLWFsZXJ0Jyk7XG5cbiAgcHJpdmF0ZSBodWREaXZlTnVtID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtZGl2ZS1udW0nKTtcbiAgcHJpdmF0ZSBodWREaXZlTmFtZSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignaHVkLWRpdmUtbmFtZScpO1xuICBwcml2YXRlIGh1ZEh1bGxWYWwgPSBieUlkPEhUTUxFbGVtZW50PignaHVkLWh1bGwtdmFsJyk7XG4gIHByaXZhdGUgaHVkSHVsbEJhciA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtaHVsbC1iYXInKTtcbiAgcHJpdmF0ZSBodWRTY2llbmNlVmFsID0gYnlJZDxIVE1MRWxlbWVudD4oJ2h1ZC1zY2llbmNlLXZhbCcpO1xuICBwcml2YXRlIGh1ZFNjaWVuY2VCYXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLXNjaWVuY2UtYmFyJyk7XG4gIHByaXZhdGUgaHVkRGlzdFZhbCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdodWQtZGlzdC12YWwnKTtcbiAgcHJpdmF0ZSBodWREaXN0QmFyID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2h1ZC1kaXN0LWJhcicpO1xuICBwcml2YXRlIGh1ZE1hc3NFc3QgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1tYXNzLWVzdCcpO1xuXG4gIHByaXZhdGUgZ2F1Z2VDYXJkID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3RlbGVtZXRyeS1nYXVnZS1jYXJkJyk7XG4gIHByaXZhdGUgZ2F1Z2VOZWVkbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtbmVlZGxlJykgYXMgU1ZHR0VsZW1lbnQgfCBudWxsO1xuICBwcml2YXRlIGdhdWdlU3RhdHVzUGlsbCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignZ2F1Z2Utc3RhdHVzLXBpbGwnKTtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd0aXRsZS1vdmVybGF5Jyk7XG4gIHByaXZhdGUgYnRuU3RhcnRNaXNzaW9uID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydC1taXNzaW9uJyk7XG4gIHByaXZhdGUgdGl0bGVDb21wbGV0ZWQgPSBieUlkPEhUTUxFbGVtZW50PigndGl0bGUtY29tcGxldGVkJyk7XG4gIHByaXZhdGUgdGl0bGVNYXNzID0gYnlJZDxIVE1MRWxlbWVudD4oJ3RpdGxlLW1hc3MnKTtcbiAgcHJpdmF0ZSB0aXRsZVNjb3JlID0gYnlJZDxIVE1MRWxlbWVudD4oJ3RpdGxlLXNjb3JlJyk7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignY29uY2VwdC1tb2RhbCcpO1xuICBwcml2YXRlIGNvbmNlcHRLaWNrZXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PignY29uY2VwdC1raWNrZXInKTtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBieUlkPEhUTUxIZWFkaW5nRWxlbWVudD4oJ2NvbmNlcHQtdGl0bGUnKTtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGJ5SWQ8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdjb25jZXB0LWJvZHknKTtcbiAgcHJpdmF0ZSBjb25jZXB0UmVhbHdvcmxkID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdjb25jZXB0LXJlYWx3b3JsZCcpO1xuXG4gIHByaXZhdGUgY29tcGxldGVNb2RhbCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdjb21wbGV0ZS1tb2RhbCcpO1xuICBwcml2YXRlIGNvbXBsZXRlQmFkZ2VJbWcgPSBieUlkPEhUTUxJbWFnZUVsZW1lbnQ+KCdjb21wbGV0ZS1iYWRnZS1pbWcnKTtcbiAgcHJpdmF0ZSBjb21wbGV0ZUNoZWNrUGlsbCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdjb21wbGV0ZS1jaGVjay1waWxsJyk7XG4gIHByaXZhdGUgY29tcGxldGVUaXRsZSA9IGJ5SWQ8SFRNTEhlYWRpbmdFbGVtZW50PignY29tcGxldGUtdGl0bGUnKTtcbiAgcHJpdmF0ZSBjb21wbGV0ZURlc2MgPSBieUlkPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignY29tcGxldGUtZGVzYycpO1xuICBwcml2YXRlIHN0YXRDb25maWRlbmNlID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3N0YXQtY29uZmlkZW5jZScpO1xuICBwcml2YXRlIHN0YXREZWZsZWN0ZWQgPSBieUlkPEhUTUxEaXZFbGVtZW50Pignc3RhdC1kZWZsZWN0ZWQnKTtcbiAgcHJpdmF0ZSBzdGF0SHVsbCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdzdGF0LWh1bGwnKTtcbiAgcHJpdmF0ZSBzdGF0Q3VtTWFzcyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdzdGF0LWN1bS1tYXNzJyk7XG4gIHByaXZhdGUgYnRuQ29tcGxldGVOZXh0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1jb21wbGV0ZS1uZXh0Jyk7XG5cbiAgcHJpdmF0ZSBmYWlsTW9kYWwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZmFpbC1tb2RhbCcpO1xuICBwcml2YXRlIGZhaWxSZWFzb24gPSBieUlkPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignZmFpbC1yZWFzb24nKTtcbiAgcHJpdmF0ZSBmYWlsVGlwID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdmYWlsLXRpcCcpO1xuXG4gIHByaXZhdGUgbWFwTW9kYWwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignbWFwLW1vZGFsJyk7XG4gIHByaXZhdGUgZGl2ZUdyaWQgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZGl2ZS1ncmlkJyk7XG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdnbG9zc2FyeS1tb2RhbCcpO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdnbG9zc2FyeS1saXN0Jyk7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuXG4gIHByaXZhdGUgY3VycmVudERpdmVJZCA9IDE7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0TWlzc2lvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRNaXNzaW9uKCkpO1xuICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdGl0bGUtbWFwJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5NYXAoKSk7XG4gICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi10aXRsZS1ndWlkZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuR2xvc3NhcnkoKSk7XG5cbiAgICBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWxhdW5jaC1kaXZlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkxhdW5jaERpdmUoKSk7XG4gICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1jb25jZXB0LW9rJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29uY2VwdERpc21pc3MoKTtcbiAgICB9KTtcblxuICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY29tcGxldGUtcmVwbGF5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlcGxheURpdmUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkNvbXBsZXRlTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dERpdmUoKTtcbiAgICB9KTtcblxuICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZmFpbC1yZXRyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5mYWlsTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlcGxheURpdmUoKTtcbiAgICB9KTtcbiAgICBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWZhaWwtbWFwJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmZhaWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMub3Blbk1hcCgpO1xuICAgIH0pO1xuXG4gICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tYXAtaHVkJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5NYXAoKSk7XG4gICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tYXAtY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNYXAoKSk7XG4gICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tYXAtdW5sb2NrLWFsbCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VbmxvY2tBbGwoKTtcbiAgICB9KTtcblxuICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZ2xvc3NhcnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3Blbkdsb3NzYXJ5KCkpO1xuICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZ2xvc3NhcnktY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VHbG9zc2FyeSgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbChtdXRlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3VjaCBkaXNoIHJvdGF0ZSBidXR0b25zXG4gICAgY29uc3QgYmluZEhvbGQgPSAoaWQ6IHN0cmluZywgZGlyOiAtMSB8IDEpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KGlkKTtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gKGV2OiBFdmVudCkgPT4ge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG91Y2hEaXNoRGVsdGEoZGlyKTtcbiAgICAgIH07XG4gICAgICBjb25zdCBlbmQgPSAoZXY6IEV2ZW50KSA9PiB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub3VjaERpc2hEZWx0YSgwKTtcbiAgICAgIH07XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBzdGFydCk7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCBlbmQpO1xuICAgIH07XG4gICAgYmluZEhvbGQoJ2J0bi1kaXNoLXVwJywgLTEpO1xuICAgIGJpbmRIb2xkKCdidG4tZGlzaC1kb3duJywgMSk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIEdMT1NTQVJZX0xJU1QpIHtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgPGg0PiR7Yy50ZXJtfTwvaDQ+PHA+JHtjLnNob3J0RGVmfTwvcD5gO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0F1ZGlvOiBPZmYnIDogJ0F1ZGlvOiBPbic7XG4gIH1cblxuICBwdWJsaWMgc3luY1NhdmVEYXRhKHNhdmU6IFNhdmVEYXRhLCBjdXJyZW50RGl2ZUlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnREaXZlSWQgPSBjdXJyZW50RGl2ZUlkO1xuICAgIHRoaXMudGl0bGVDb21wbGV0ZWQudGV4dENvbnRlbnQgPSBgJHtzYXZlLmNvbXBsZXRlZERpdmVzLmxlbmd0aH0gLyAyMmA7XG4gICAgdGhpcy50aXRsZU1hc3MudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKChzYXZlLmNvbXBsZXRlZERpdmVzLmxlbmd0aCAvIDIyKSAqIDEwMCl9JWA7XG4gICAgdGhpcy50aXRsZVNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNhdmUuYmVzdFNjb3JlKTtcbiAgICB0aGlzLmJ0blN0YXJ0TWlzc2lvbi50ZXh0Q29udGVudCA9XG4gICAgICBzYXZlLmNvbXBsZXRlZERpdmVzLmxlbmd0aCA+IDAgJiYgc2F2ZS51bmxvY2tlZERpdmUgPiAxXG4gICAgICAgID8gYENvbnRpbnVlIERpdmUgJHtTdHJpbmcoc2F2ZS51bmxvY2tlZERpdmUpLnBhZFN0YXJ0KDIsICcwJyl9YFxuICAgICAgICA6ICdTdGFydCBNaXNzaW9uJztcbiAgICB0aGlzLnJlbmRlckRpdmVHcmlkKHNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEaXZlR3JpZChzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuZGl2ZUdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBkaXZlIG9mIERJVkVfQ09ORklHUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2RpdmUtY2VsbCc7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHNhdmUuY2xhc3Nyb29tVW5sb2NrZWQgfHwgZGl2ZS5pZCA8PSBzYXZlLnVubG9ja2VkRGl2ZTtcbiAgICAgIGNvbnN0IGRvbmUgPSBzYXZlLmNvbXBsZXRlZERpdmVzLmluY2x1ZGVzKGRpdmUuaWQpO1xuICAgICAgaWYgKGRvbmUpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb21wbGV0ZWQnKTtcbiAgICAgIGlmIChkaXZlLmlkID09PSB0aGlzLmN1cnJlbnREaXZlSWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjdXJyZW50Jyk7XG4gICAgICBpZiAoZGl2ZS5pc0ZpbmFsZSkgYnRuLmNsYXNzTGlzdC5hZGQoJ2ZpbmFsZScpO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImRpdmUtbnVtXCI+JHtTdHJpbmcoZGl2ZS5pZCkucGFkU3RhcnQoMiwgJzAnKX08L3NwYW4+PHNwYW4gY2xhc3M9XCJkaXZlLXRhZ1wiPiR7XG4gICAgICAgIGRpdmUuaXNGaW5hbGUgPyAnRklOQUxFJyA6IGRvbmUgPyAnXHUyNzEzIERPTkUnIDogdW5sb2NrZWQgPyAnUkVBRFknIDogJ0xPQ0tFRCdcbiAgICAgIH08L3NwYW4+YDtcbiAgICAgIGJ0bi50aXRsZSA9IGBEaXZlICR7ZGl2ZS5pZH06ICR7ZGl2ZS50aXRsZX1gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNsb3NlTWFwKCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0RGl2ZShkaXZlLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kaXZlR3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5sYXVuY2hCYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0b3JtQWxlcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZmFpbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dBaW1pbmcoZGl2ZUlkOiBudW1iZXIsIHRpdGxlOiBzdHJpbmcsIGlzRmluYWxlPzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmZhaWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxhdW5jaEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0b3JtQWxlcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBjb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5sYXVuY2hUaXRsZS50ZXh0Q29udGVudCA9IGlzRmluYWxlXG4gICAgICA/ICdESVZFIDIyIFx1MjAxNCBUSEUgR1JBTkQgRklOQUxFIFBMVU5HRSdcbiAgICAgIDogYERJVkUgJHtTdHJpbmcoZGl2ZUlkKS5wYWRTdGFydCgyLCAnMCcpfSBSRUFEWSBcdTIwMTQgJHt0aXRsZS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgdGhpcy5sYXVuY2hTdWIudGV4dENvbnRlbnQgPSBpc0ZpbmFsZVxuICAgICAgPyAnR3VpZGUgQ2Fzc2luaSBjbGVhbmx5IGludG8gU2F0dXJuXHUyMDE5cyBnb2xkZW4gYXRtb3NwaGVyZSB3aGlsZSBzdHJlYW1pbmcgZmluYWwgc2NpZW5jZSBkYXRhIHRvIHByb3RlY3QgRW5jZWxhZHVzISdcbiAgICAgIDogY29hcnNlXG4gICAgICAgID8gJ0RyYWcgdXAvZG93biB0byBzZXQgZW50cnkgaGVpZ2h0LCB0aGVuIHRhcCBMYXVuY2ggRGl2ZSBpbnRvIHRoZSAyLDAwMC1rbSBnYXAuJ1xuICAgICAgICA6ICdVc2UgVy9TIG9yIFx1MjE5MS9cdTIxOTMgdG8gYWltIGVudHJ5IGhlaWdodCwgdGhlbiBwcmVzcyBTUEFDRSBvciBjbGljayBMYXVuY2ggRGl2ZS4nO1xuICB9XG5cbiAgcHVibGljIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubGF1bmNoQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmZhaWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdEJyaWVmaW5nKGNvbmNlcHQ6IEVkdWNhdGlvbmFsQ29uY2VwdCk6IHZvaWQge1xuICAgIHRoaXMuY29uY2VwdEtpY2tlci50ZXh0Q29udGVudCA9IGNvbmNlcHQua2lja2VyO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY29uY2VwdC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gY29uY2VwdC5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFJlYWx3b3JsZC50ZXh0Q29udGVudCA9IGNvbmNlcHQucmVhbFdvcmxkO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dEaXZlQ29tcGxldGUoXG4gICAgZGl2ZUlkOiBudW1iZXIsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBjb25maWRlbmNlOiBudW1iZXIsXG4gICAgZGVmbGVjdGVkOiBudW1iZXIsXG4gICAgaHVsbDogbnVtYmVyLFxuICAgIGNvbXBsZXRlZENvdW50OiBudW1iZXIsXG4gICAgaXNGaW5hbGU6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5sYXVuY2hCYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0b3JtQWxlcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmNvbXBsZXRlQmFkZ2VJbWcuc3JjID0gaXNGaW5hbGVcbiAgICAgID8gJ2Fzc2V0cy9zcHJpdGVzL2VuY2VsYWR1c19tb29uLnBuZydcbiAgICAgIDogJ2Fzc2V0cy9zcHJpdGVzL2JhZGdlX2NvbXBsZXRlLnBuZyc7XG4gICAgdGhpcy5jb21wbGV0ZUNoZWNrUGlsbC50ZXh0Q29udGVudCA9IGlzRmluYWxlXG4gICAgICA/ICdcdTI3MTMgRU5DRUxBRFVTIFBST1RFQ1RFRCBcdTIwMjIgTUlTU0lPTiBMRUdFTkQnXG4gICAgICA6ICdcdTI3MTMgVEVMRU1FVFJZIFZFUklGSUVEJztcbiAgICB0aGlzLmNvbXBsZXRlVGl0bGUudGV4dENvbnRlbnQgPSBpc0ZpbmFsZVxuICAgICAgPyAnR3JhbmQgRmluYWxlIENvbXBsZXRlISdcbiAgICAgIDogYERpdmUgJHtTdHJpbmcoZGl2ZUlkKS5wYWRTdGFydCgyLCAnMCcpfSBDb21wbGV0ZSFgO1xuICAgIHRoaXMuY29tcGxldGVEZXNjLnRleHRDb250ZW50ID0gaXNGaW5hbGVcbiAgICAgID8gJ0Nhc3Npbmkgc3RyZWFtZWQgYXRtb3NwaGVyaWMgZGF0YSB1bnRpbCBpdHMgZmluYWwgc2Vjb25kIGFuZCB2YXBvcml6ZWQgY2xlYW5seSBpbiBTYXR1cm5cdTIwMTlzIGdvbGRlbiBjbG91ZHNcdTIwMTRrZWVwaW5nIEVuY2VsYWR1c1x1MjAxOXMgaWN5IG9jZWFuIHByaXN0aW5lIGZvciBmdXR1cmUgZXhwbG9yZXJzISdcbiAgICAgIDogYCR7dGl0bGV9IHN1Y2NlZWRlZCEgRGVlcCBTcGFjZSBOZXR3b3JrIGxvY2tlZCBvbnRvIHlvdXIgZ3Jhdml0eSB0ZWxlbWV0cnkgYW5kIHJlZmluZWQgU2F0dXJuXHUyMDE5cyByaW5nIG1hc3MuYDtcblxuICAgIHRoaXMuc3RhdENvbmZpZGVuY2UudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGNvbmZpZGVuY2UpfSVgO1xuICAgIHRoaXMuc3RhdERlZmxlY3RlZC50ZXh0Q29udGVudCA9IGAke2RlZmxlY3RlZH1gO1xuICAgIHRoaXMuc3RhdEh1bGwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGh1bGwpfSVgO1xuICAgIHRoaXMuc3RhdEN1bU1hc3MudGV4dENvbnRlbnQgPSBmb3JtYXRSaW5nTWFzc0VzdGltYXRlKGNvbXBsZXRlZENvdW50KTtcblxuICAgIHRoaXMuYnRuQ29tcGxldGVOZXh0LnRleHRDb250ZW50ID0gaXNGaW5hbGVcbiAgICAgID8gJ1JldHVybiB0byBUaXRsZSdcbiAgICAgIDogYE5leHQ6IERpdmUgJHtTdHJpbmcoZGl2ZUlkICsgMSkucGFkU3RhcnQoMiwgJzAnKX0gXHUyMTkyYDtcbiAgICB0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0RpdmVGYWlsZWQocmVhc29uOiBzdHJpbmcsIHRpcDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5sYXVuY2hCYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0b3JtQWxlcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5mYWlsUmVhc29uLnRleHRDb250ZW50ID0gcmVhc29uO1xuICAgIHRoaXMuZmFpbFRpcC50ZXh0Q29udGVudCA9IHRpcDtcbiAgICB0aGlzLmZhaWxNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUZWxlbWV0cnkoc25hcDogVGVsZW1ldHJ5U25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZERpdmVOdW0udGV4dENvbnRlbnQgPSBgRElWRSAke1N0cmluZyhzbmFwLmRpdmVJZCkucGFkU3RhcnQoMiwgJzAnKX0gLyAyMmA7XG4gICAgdGhpcy5odWREaXZlTmFtZS50ZXh0Q29udGVudCA9IHNuYXAuZGl2ZVRpdGxlO1xuXG4gICAgY29uc3QgaHVsbFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChzbmFwLmh1bGwpKSk7XG4gICAgdGhpcy5odWRIdWxsVmFsLnRleHRDb250ZW50ID0gYCR7aHVsbFBjdH0lYDtcbiAgICB0aGlzLmh1ZEh1bGxCYXIuc3R5bGUud2lkdGggPSBgJHtodWxsUGN0fSVgO1xuXG4gICAgY29uc3Qgc2NpUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHNuYXAuc2NpZW5jZUNvbmZpZGVuY2UpKSk7XG4gICAgdGhpcy5odWRTY2llbmNlVmFsLnRleHRDb250ZW50ID0gYCR7c2NpUGN0fSVgO1xuICAgIHRoaXMuaHVkU2NpZW5jZUJhci5zdHlsZS53aWR0aCA9IGAke3NjaVBjdH0lYDtcblxuICAgIGNvbnN0IGRpc3RQY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc25hcC5wcm9ncmVzcyAqIDEwMCkpKTtcbiAgICB0aGlzLmh1ZERpc3RWYWwudGV4dENvbnRlbnQgPSBgJHtkaXN0UGN0fSVgO1xuICAgIHRoaXMuaHVkRGlzdEJhci5zdHlsZS53aWR0aCA9IGAke2Rpc3RQY3R9JWA7XG5cbiAgICB0aGlzLmh1ZE1hc3NFc3QudGV4dENvbnRlbnQgPSBzbmFwLmN1bXVsYXRpdmVNYXNzVGV4dDtcblxuICAgIC8vIEFuYWxvZyBuZWVkbGUgcm90YXRpb25cbiAgICBpZiAodGhpcy5nYXVnZU5lZWRsZSkge1xuICAgICAgdGhpcy5nYXVnZU5lZWRsZS5zZXRBdHRyaWJ1dGUoJ3RyYW5zZm9ybScsIGByb3RhdGUoJHtzbmFwLm5lZWRsZUFuZ2xlRGVnLnRvRml4ZWQoMSl9IDkwIDg2KWApO1xuICAgIH1cblxuICAgIHRoaXMuZ2F1Z2VTdGF0dXNQaWxsLnRleHRDb250ZW50ID0gc25hcC5nYXVnZVN0YXR1cztcbiAgICB0aGlzLmdhdWdlU3RhdHVzUGlsbC5jbGFzc05hbWUgPSAnZ2F1Z2UtcGlsbCc7XG4gICAgaWYgKHNuYXAuZ2F1Z2VTdGF0dXMgPT09ICdMT0NLRUQnKSB0aGlzLmdhdWdlU3RhdHVzUGlsbC5jbGFzc0xpc3QuYWRkKCdsb2NrZWQnKTtcbiAgICBlbHNlIGlmIChzbmFwLmdhdWdlU3RhdHVzID09PSAnU1RPUk0gSklUVEVSJykgdGhpcy5nYXVnZVN0YXR1c1BpbGwuY2xhc3NMaXN0LmFkZCgnc3Rvcm0nKTtcbiAgICBlbHNlIGlmIChzbmFwLmdhdWdlU3RhdHVzID09PSAnREFOR0VSJykgdGhpcy5nYXVnZVN0YXR1c1BpbGwuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG5cbiAgICB0aGlzLmdhdWdlQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdqaXR0ZXInLCBzbmFwLmluU3Rvcm0pO1xuICAgIHRoaXMuc3Rvcm1BbGVydC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc25hcC5pblN0b3JtKTtcblxuICAgIGlmIChzbmFwLnR1dG9yaWFsVGV4dCkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGFnLnRleHRDb250ZW50ID0gYElOVEVSQUNUSVZFIFRVVE9SSUFMIFx1MjAyMiBTVEVQICR7c25hcC50dXRvcmlhbFN0ZXB9IC8gNGA7XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9IHNuYXAudHV0b3JpYWxUZXh0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3Blbk1hcCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hcE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGF1c2VGb3JNb2RhbCh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VNYXAoKTogdm9pZCB7XG4gICAgdGhpcy5tYXBNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblBhdXNlRm9yTW9kYWwoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGF1c2VGb3JNb2RhbCh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25QYXVzZUZvck1vZGFsKGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBpc0FueU1vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuZmFpbE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLm1hcE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFBTSxXQUErQztBQUFBLElBQzFELGdCQUFnQjtBQUFBLE1BQ2QsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBLGtCQUFrQjtBQUFBLE1BQ2hCLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQSxpQkFBaUI7QUFBQSxNQUNmLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQSxrQkFBa0I7QUFBQSxNQUNoQixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsY0FBYztBQUFBLE1BQ1osSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFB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QUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsaUJBQWlCO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CLENBQUM7QUFHRCxlQUFXLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDN0QsUUFBRSxlQUFlO0FBQUEsSUFDbkIsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsY0FBTSxZQUEyQyxVQUFVO0FBQzNELGVBQU87QUFBQSxVQUNMLFFBQVE7QUFBQSxVQUNSLE9BQU8sS0FBSyxNQUFNLFVBQVUsS0FBSztBQUFBLFVBQ2pDLE9BQU8sVUFBVSxPQUFPLElBQUksSUFBSTtBQUFBLFVBQ2hDLE1BQU0sVUFBVSxtQkFBbUI7QUFBQSxVQUNuQyxNQUFNLEtBQUssTUFBTSxVQUFVLElBQUk7QUFBQSxVQUMvQixTQUFTLEtBQUssTUFBTSxVQUFVLGlCQUFpQjtBQUFBLFVBQy9DLFVBQVUsT0FBTyxVQUFVLFNBQVMsUUFBUSxDQUFDLENBQUM7QUFBQSxVQUM5QyxRQUFRO0FBQUEsWUFDTixHQUFHLEtBQUssTUFBTyxVQUFrQixVQUFVLENBQUM7QUFBQSxZQUM1QyxHQUFHLEtBQUssTUFBTyxVQUFrQixVQUFVLENBQUM7QUFBQSxZQUM1QyxjQUFjLEtBQUssTUFBTSxlQUFBQSxRQUFPLEtBQUssU0FBVSxVQUFrQixnQkFBZ0IsQ0FBQyxDQUFDO0FBQUEsVUFDckY7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQ3BELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixvQkFBVSxlQUFlLElBQUk7QUFBQSxRQUMvQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixrQkFBVSxlQUFlLElBQUk7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsU0FBUztBQUNQLGtCQUFVLGVBQWUsS0FBSztBQUFBLE1BQ2hDO0FBQUEsTUFDQSxVQUFVLFFBQWdCO0FBQ3hCLGtCQUFVLFlBQVksTUFBTTtBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImJvdW5kcyIsICJQaGFzZXIiXQp9Cg==
