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

  // ../tmp/pf-build-phaser-shim-VTJC74/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VTJC74/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/VeronaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/missions.ts
  var MIRANDA_GRAVITY_MS2 = 0.079;
  var CLIFF_HEIGHT_KM = 20;
  var TIME_SCALE = 24;
  var CONCEPTS = {
    verona_rupes: {
      id: "verona_rupes",
      eyebrow: "New Planetary Feature Discovered",
      title: "Verona Rupes \u2014 The 20-km Ice Cliff",
      termBadge: "Rupes = Steep Planetary Cliff",
      plainDefinition: "Miranda is one of Uranus\u2019s five major moons, only about 470 km wide. Yet it holds Verona Rupes, a sheer wall of water-ice up to 20 kilometers tall\u2014more than twice as deep as the Grand Canyon is deep, and taller than two Mount Everests stacked!",
      realWorldLink: 'Real planetary geologists use the Latin word "rupes" (meaning cliff) to map giant fault scarps on moons, Mercury, and Mars.'
    },
    low_gravity: {
      id: "low_gravity",
      eyebrow: "Physics Concept Unlocked",
      title: "Ultra-Low Gravity (0.079 m/s\xB2)",
      termBadge: "1/124th of Earth\u2019s Gravity",
      plainDefinition: "Because Miranda is so small and made mostly of light water-ice, its gravity pulls very gently\u2014only 0.079 m/s\xB2 (compared to 9.8 m/s\xB2 on Earth). A pebble dropped off Verona Rupes would drift down in slow motion for almost 12 full minutes!",
      realWorldLink: "Notice the 24\xD7 Time-Scale badge on your HUD! Real NASA/ESA trajectory engineers use time-compression models to simulate slow outer-solar-system landings."
    },
    laser_altimeter: {
      id: "laser_altimeter",
      eyebrow: "Survey Tool Active",
      title: "Laser Altimeter (LIDAR)",
      termBadge: "Measures Height with Light Pulses",
      plainDefinition: "Your probe\u2019s Laser Altimeter shoots a harmless beam of light down toward the canyon floor and measures how fast the reflection bounces back. That lets you track exact cliff height in kilometers and scan glowing geological markers!",
      realWorldLink: "Spacecraft like NASA\u2019s Lunar Reconnaissance Orbiter (LOLA) and Mars Global Surveyor (MOLA) use laser altimeters to build 3D elevation maps of other worlds."
    },
    coronae_chevrons: {
      id: "coronae_chevrons",
      eyebrow: "Geological Mystery",
      title: "Coronae & Patchwork Chevrons",
      termBadge: "Corona = Striped Oval Terrain",
      plainDefinition: 'Miranda looks like a stitched-together jigsaw puzzle! Its surface has giant grooved oval patches called "coronae" with bright V-shaped chevron stripes right next to ancient cratered plains.',
      realWorldLink: "When Voyager 2 flew past Miranda in 1986, scientists were shocked\u2014they expected a boring dead ice ball, not one of the wildest landscapes in the Solar System."
    },
    tectonic_vs_shatter: {
      id: "tectonic_vs_shatter",
      eyebrow: "Competing Science Theories",
      title: "Tectonic Upwelling vs. Shatter-and-Reassemble",
      termBadge: "How Scientists Test Hypotheses",
      plainDefinition: "Two big ideas tried to explain Miranda\u2019s patchwork face: (1) Shatter-and-Reassemble: giant impacts smashed Miranda apart and the chunks clumped back together randomly. (2) Tectonic Upwelling: tidal stretching warmed Miranda\u2019s icy interior, pushing buoyant ice plumes upward like a slow lava lamp.",
      realWorldLink: "In real science, theories evolve as new evidence is analyzed! Today most planetary geologists favor Tectonic Upwelling driven by tidal heating, though ancient impacts still played a role."
    }
  };
  var TUTORIAL_STEPS = [
    {
      eyebrow: "Field Briefing \u2022 Step 1 of 3",
      title: "Welcome to Miranda, Outer-Moon Geologist!",
      body: "You are stationed on the icy rim of Verona Rupes, a 20-km cliff on Uranus\u2019s patchwork moon Miranda. Your job is to launch a survey probe down the cliff, measure the drop, and gather clues about how Miranda formed.",
      tip: "Drag on the launch arc (or use the Angle & Speed sliders) and press LAUNCH PROBE to clear the cliff lip."
    },
    {
      eyebrow: "Field Briefing \u2022 Step 2 of 3",
      title: "Slow-Motion Freefall & Ice Shrapnel",
      body: "Miranda\u2019s gravity is tiny (0.079 m/s\xB2), so your probe falls gracefully in slow motion (shown at 24\xD7 mission speed). Watch your glowing cyan speed trail\u2014and steer left/right with micro-thrusters to dodge falling ice shrapnel!",
      tip: "Use A / D or Left / Right arrows (or tap Left / Right buttons on mobile) to steer safely."
    },
    {
      eyebrow: "Field Briefing \u2022 Step 3 of 3",
      title: "Laser Altimeter & Field Journal",
      body: "Press SPACE (or tap LASER PING) as you pass glowing golden Evidence Beacons embedded in the chevron cliff strata. After reaching the 20-km canyon floor, you will analyze your clues and log the run in your Field Journal!",
      tip: "Ready to calibrate your survey probe? Let\u2019s begin Mission 1!"
    }
  ];
  var MISSIONS = [
    {
      id: 1,
      title: "Verona Rupes Drop Calibration",
      subtitle: "Measure the 20-km ice face & test low-gravity freefall",
      briefing: "Launch the probe clear of the cliff rim, track your slow-motion descent with the Laser Altimeter, dodge falling ice shards, and scan 3 strata beacons along the upper and lower cliff.",
      targetDepthKm: 20,
      shrapnelRate: 0.85,
      shrapnelSpeed: 155,
      hasCryoVents: false,
      evidenceNodes: [
        {
          id: "m1_n1",
          depthKm: 4.5,
          offsetX: 165,
          label: "Upper Ice Fault Scarp",
          clueText: "Clean vertical slip planes show the crust stretched and cracked open.",
          favorsTheory: "upwelling"
        },
        {
          id: "m1_n2",
          depthKm: 11.2,
          offsetX: 250,
          label: "Chevron Band Boundary",
          clueText: "Bright and dark water-ice layers meet at a sharp V-shaped angle.",
          favorsTheory: "upwelling"
        },
        {
          id: "m1_n3",
          depthKm: 17,
          offsetX: 185,
          label: "Basal Talus Apron",
          clueText: "Shattered ice boulders piled at the 20-km cliff base from millennia of rockfalls.",
          favorsTheory: "shatter"
        }
      ],
      puzzleQuestions: [
        {
          id: "m1_q1",
          evidenceTitle: "Clue 1: Stretched Normal Faults",
          observation: "Your Laser Altimeter measured a smooth, continuous 20-km vertical fault wall where Miranda\u2019s icy crust pulled apart and dropped down.",
          correctTheory: "upwelling",
          explanation: "Correct! Giant extension faults form when warm buoyant ice rises from below (Tectonic Upwelling), stretching and cracking the outer shell."
        },
        {
          id: "m1_q2",
          evidenceTitle: "Clue 2: Why Did the Drop Take ~12 Minutes?",
          observation: "Even from 20 km high, your probe accelerated very slowly because Miranda\u2019s surface gravity is only 0.079 m/s\xB2.",
          correctTheory: "upwelling",
          explanation: "Spot on! Low gravity also helps Miranda support such a massive 20-km ice cliff without collapsing under its own weight, while warm internal plumes reshape the surface."
        }
      ]
    },
    {
      id: 2,
      title: "Inverness Corona Chevron Survey",
      subtitle: "Compare Tectonic Upwelling vs. Shatter-and-Reassemble",
      briefing: "Descend past Miranda\u2019s iconic V-shaped Chevron strata! Scan 4 geological evidence beacons while weaving through faster cliff-face shrapnel, then classify each clue.",
      targetDepthKm: 20,
      shrapnelRate: 1.25,
      shrapnelSpeed: 195,
      hasCryoVents: false,
      evidenceNodes: [
        {
          id: "m2_n1",
          depthKm: 3.8,
          offsetX: 230,
          label: "Nested V-Chevron Ridges",
          clueText: "Parallel concentric ridges curve neatly around an oval center.",
          favorsTheory: "upwelling"
        },
        {
          id: "m2_n2",
          depthKm: 8.6,
          offsetX: 150,
          label: "Jigsaw Terrain Seam",
          clueText: "Heavily cratered old crust sits abruptly beside smooth young grooves.",
          favorsTheory: "shatter"
        },
        {
          id: "m2_n3",
          depthKm: 13.5,
          offsetX: 270,
          label: "Warm Ice Diapir Dome",
          clueText: "Low-density pure ice pushed upward through denser rocky ice layers.",
          favorsTheory: "upwelling"
        },
        {
          id: "m2_n4",
          depthKm: 17.8,
          offsetX: 190,
          label: "Impact Megabreccia Lens",
          clueText: "Jumbled angular blocks suggest ancient violent asteroid collisions.",
          favorsTheory: "shatter"
        }
      ],
      puzzleQuestions: [
        {
          id: "m2_q1",
          evidenceTitle: "Clue 1: Abrupt Jigsaw Terrain Seams",
          observation: "Ancient cratered terrain stops suddenly right next to grooved rectangular blocks\u2014looking like mismatched puzzle pieces.",
          correctTheory: "shatter",
          explanation: "Yes! That dramatic patchwork look is exactly why early Voyager 2 scientists first proposed the Shatter-and-Reassemble hypothesis!"
        },
        {
          id: "m2_q2",
          evidenceTitle: "Clue 2: Warm Ice Diapir Domes & Concentric Chevrons",
          observation: "Inside the coronae, symmetric V-shaped ridges and buoyant domes of cleaner ice rose smoothly from Miranda\u2019s interior.",
          correctTheory: "upwelling",
          explanation: 'Exactly right! Rising warm-ice plumes ("diapirs") powered by tidal heating from Uranus\u2019s other moons neatly explain the symmetric coronae.'
        },
        {
          id: "m2_q3",
          evidenceTitle: "Clue 3: Crater Count Age Differences",
          observation: "The three coronae have different numbers of craters, meaning they formed at different times rather than all at once after a single breakup.",
          correctTheory: "upwelling",
          explanation: "Brilliant deduction! Because the coronae formed at different times, modern planetary geologists favor Tectonic Upwelling over a single shatter event."
        }
      ]
    },
    {
      id: 3,
      title: "Deep Patchwork Synthesis",
      subtitle: "Full 20-km hazard drop through cryo-vents & core strata",
      briefing: "Final expedition! Watch for sideways cryo-plume gusts along the cliff as you scan 5 deep-canyon beacons and complete your planetary geology report.",
      targetDepthKm: 20,
      shrapnelRate: 1.55,
      shrapnelSpeed: 225,
      hasCryoVents: true,
      evidenceNodes: [
        {
          id: "m3_n1",
          depthKm: 3.2,
          offsetX: 180,
          label: "Tidal Resonance Layer",
          clueText: "Orbital tugs from Umbriel & Ariel once flexed Miranda\u2019s icy core.",
          favorsTheory: "upwelling"
        },
        {
          id: "m3_n2",
          depthKm: 7,
          offsetX: 275,
          label: "Cryo-Vent Fracture",
          clueText: "Ancient slushy water-ammonia ice welled up through deep fissures.",
          favorsTheory: "upwelling"
        },
        {
          id: "m3_n3",
          depthKm: 11,
          offsetX: 155,
          label: "Shattered Rim Megablock",
          clueText: "A tilted crustal slab fractured during early Solar System bombardment.",
          favorsTheory: "shatter"
        },
        {
          id: "m3_n4",
          depthKm: 14.8,
          offsetX: 260,
          label: "Corona Uplift Terrace",
          clueText: "Stepped fault terraces match slow, repeated internal convection.",
          favorsTheory: "upwelling"
        },
        {
          id: "m3_n5",
          depthKm: 18.2,
          offsetX: 195,
          label: "20-km Floor Core Sample",
          clueText: "Pure crystalline water-ice mixed with dark organic-rich dust.",
          favorsTheory: "upwelling"
        }
      ],
      puzzleQuestions: [
        {
          id: "m3_q1",
          evidenceTitle: "Final Synthesis 1: Tidal Heating Engine",
          observation: "Orbital interactions with Uranus\u2019s neighboring moons (Ariel and Umbriel) squeezed Miranda\u2019s interior, creating heat.",
          correctTheory: "upwelling",
          explanation: "Correct! Tidal heating provided the energy needed for Tectonic Upwelling\u2014even on a tiny frozen moon billions of kilometers from the Sun."
        },
        {
          id: "m3_q2",
          evidenceTitle: "Final Synthesis 2: What About Early Impacts?",
          observation: "Ancient tilted megablocks and impact breccia show Miranda was still battered by giant comets and asteroids early in its history.",
          correctTheory: "shatter",
          explanation: "Well observed! While Shatter-and-Reassemble is no longer the main explanation for the coronae, big impacts still helped fracture Miranda\u2019s crust."
        }
      ]
    }
  ];

  // src/scenes/VeronaScene.ts
  var RIM_Y = 240;
  var PX_PER_KM = 200;
  var PX_PER_METER = PX_PER_KM / 1e3;
  var FLOOR_Y = RIM_Y + CLIFF_HEIGHT_KM * PX_PER_KM;
  var CLIFF_EDGE_X = 215;
  var CORRIDOR_MIN_X = 248;
  var CORRIDOR_MAX_X = 760;
  var VeronaScene = class extends import_phaser.default.Scene {
    audio;
    cb;
    screen = "title";
    paused = false;
    currentMission = MISSIONS[0];
    // Display objects
    bgImage;
    cliffGfx;
    fxGfx;
    trailGfx;
    aimGfx;
    geologist;
    probe;
    altFloatingText;
    depthLabels = [];
    // Entities
    beacons = [];
    shrapnel = [];
    pingWaves = [];
    cryoVents = [];
    trailPoints = [];
    dustParticles = [];
    // Aiming & Physics state
    launchAngleDeg = -10;
    launchPowerMs = 32;
    isDraggingAim = false;
    probeX = CLIFF_EDGE_X + 26;
    probeY = RIM_Y - 26;
    vxMs = 0;
    vyMs = 0;
    simDropSeconds = 0;
    maxDepthKm = 0;
    peakVelocityMs = 0;
    shields = 3;
    shrapnelHits = 0;
    invulnTimer = 0;
    shrapnelSpawnTimer = 0;
    pingCooldown = 0;
    titleTime = 0;
    score = 0;
    // Input state
    keys;
    touchSteerLeft = false;
    touchSteerRight = false;
    activePointerSteerX = null;
    resizeHandler;
    // Concept milestone flags per run
    triggeredDepthConcept = false;
    triggeredChevronConcept = false;
    constructor() {
      super({ key: "VeronaScene" });
    }
    bindExternal(audio, callbacks) {
      this.audio = audio;
      this.cb = callbacks;
    }
    preload() {
      this.load.image("miranda_sky", "assets/backgrounds/miranda_sky.png");
      this.load.image("geologist", "assets/sprites/geologist.png");
      this.load.image("probe", "assets/sprites/probe.png");
      this.load.image("ice_shrapnel", "assets/sprites/ice_shrapnel.png");
      this.load.image("evidence_beacon", "assets/sprites/evidence_beacon.png");
    }
    create() {
      this.resetRuntimeState();
      this.bgImage = this.add.image(0, 0, "miranda_sky").setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(0);
      this.cameras.main.setBounds(0, -160, 1200, FLOOR_Y + 420);
      this.cliffGfx = this.add.graphics().setDepth(2);
      this.drawVeronaRupesCliff();
      this.geologist = this.add.image(CLIFF_EDGE_X - 68, RIM_Y + 2, "geologist").setOrigin(0.5, 1).setScale(0.42).setDepth(5);
      this.aimGfx = this.add.graphics().setDepth(6);
      this.trailGfx = this.add.graphics().setDepth(7);
      this.fxGfx = this.add.graphics().setDepth(9);
      this.probe = this.add.image(this.probeX, this.probeY, "probe").setOrigin(0.5, 0.5).setScale(0.24).setDepth(8);
      this.altFloatingText = this.add.text(this.probeX + 42, this.probeY - 12, "0.0 km", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#7ee8fa",
        stroke: "#071321",
        strokeThickness: 4
      }).setDepth(10);
      this.dustParticles = [];
      for (let i = 0; i < 36; i++) {
        this.dustParticles.push({
          x: Math.random() * 1400,
          y: Math.random() * 900,
          vy: 12 + Math.random() * 24,
          size: 1.5 + Math.random() * 2,
          alpha: 0.2 + Math.random() * 0.45
        });
      }
      if (this.input.keyboard) {
        this.keys = {
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          enter: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.paused) return;
        if (this.screen === "aiming") {
          this.isDraggingAim = true;
          this.updateAimFromPointer(pointer);
        } else if (this.screen === "falling") {
          this.activePointerSteerX = pointer.worldX;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.paused) return;
        if (this.screen === "aiming" && this.isDraggingAim && pointer.isDown) {
          this.updateAimFromPointer(pointer);
        } else if (this.screen === "falling" && pointer.isDown) {
          this.activePointerSteerX = pointer.worldX;
        }
      });
      this.input.on("pointerup", () => {
        this.isDraggingAim = false;
        this.activePointerSteerX = null;
      });
      this.layoutViewport(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.setScreen("title");
      this.positionCameraForRim();
    }
    resetRuntimeState() {
      this.beacons = [];
      this.shrapnel = [];
      this.pingWaves = [];
      this.cryoVents = [];
      this.trailPoints = [];
      this.depthLabels = [];
      this.isDraggingAim = false;
      this.touchSteerLeft = false;
      this.touchSteerRight = false;
      this.activePointerSteerX = null;
      this.paused = false;
      this.invulnTimer = 0;
      this.pingCooldown = 0;
    }
    layoutViewport(width, height) {
      if (!this.bgImage || !this.cameras?.main) return;
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      const coverScale = Math.max(scaleX, scaleY) * 1.04;
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);
      const isNarrow = width < 560;
      const zoom = isNarrow ? Math.max(0.62, width / 640) : Math.min(1.08, Math.max(0.82, width / 1120));
      this.cameras.main.setZoom(zoom);
    }
    drawVeronaRupesCliff() {
      const g = this.cliffGfx;
      g.clear();
      for (const lbl of this.depthLabels) lbl.destroy();
      this.depthLabels = [];
      g.fillStyle(859699, 1);
      g.beginPath();
      g.moveTo(0, RIM_Y);
      g.lineTo(CLIFF_EDGE_X, RIM_Y);
      const edgePoints = [{ x: CLIFF_EDGE_X, y: RIM_Y }];
      const segments = 52;
      for (let i = 1; i <= segments; i++) {
        const t = i / segments;
        const y = RIM_Y + t * (FLOOR_Y - RIM_Y);
        const zig = Math.sin(i * 1.9) * 18 + Math.cos(i * 0.7) * 10;
        const x = CLIFF_EDGE_X - 10 + zig - (t > 0.9 ? (t - 0.9) * 60 : 0);
        edgePoints.push({ x, y });
        g.lineTo(x, y);
      }
      g.lineTo(0, FLOOR_Y + 260);
      g.closePath();
      g.fillPath();
      const strataColors = [1323853, 1788264, 1058880, 2252162];
      for (let band = 0; band < 28; band++) {
        const yTop = RIM_Y + 60 + band * 142;
        const col = strataColors[band % strataColors.length];
        g.fillStyle(col, 0.85);
        g.beginPath();
        g.moveTo(0, yTop);
        g.lineTo(95, yTop + 46);
        g.lineTo(CLIFF_EDGE_X - 18, yTop - 6);
        g.lineTo(CLIFF_EDGE_X - 18, yTop + 52);
        g.lineTo(95, yTop + 104);
        g.lineTo(0, yTop + 58);
        g.closePath();
        g.fillPath();
        if (band % 2 === 0) {
          g.lineStyle(2, 8317178, 0.32);
          g.beginPath();
          g.moveTo(0, yTop + 2);
          g.lineTo(95, yTop + 48);
          g.lineTo(CLIFF_EDGE_X - 20, yTop - 4);
          g.strokePath();
        }
      }
      g.lineStyle(4, 8317178, 0.85);
      g.beginPath();
      g.moveTo(0, RIM_Y);
      for (const pt of edgePoints) {
        g.lineTo(pt.x, pt.y);
      }
      g.strokePath();
      g.lineStyle(3, 10405343, 1);
      g.strokeLineShape(new import_phaser.default.Geom.Line(CLIFF_EDGE_X - 30, RIM_Y, CLIFF_EDGE_X - 14, RIM_Y - 26));
      g.strokeLineShape(new import_phaser.default.Geom.Line(CLIFF_EDGE_X - 2, RIM_Y, CLIFF_EDGE_X - 14, RIM_Y - 26));
      g.fillStyle(3718648, 1);
      g.fillCircle(CLIFF_EDGE_X - 14, RIM_Y - 28, 5);
      g.fillStyle(793390, 0.55);
      g.beginPath();
      g.moveTo(920, FLOOR_Y + 260);
      g.lineTo(920, RIM_Y + 480);
      g.lineTo(1010, RIM_Y + 340);
      g.lineTo(1110, RIM_Y + 520);
      g.lineTo(1200, RIM_Y + 280);
      g.lineTo(1200, FLOOR_Y + 260);
      g.closePath();
      g.fillPath();
      g.fillStyle(1124160, 1);
      g.fillRect(0, FLOOR_Y, 1200, 260);
      g.fillStyle(1852774, 0.9);
      for (let fx = 160; fx < 1060; fx += 140) {
        g.fillTriangle(fx, FLOOR_Y, fx + 70, FLOOR_Y + 38, fx + 140, FLOOR_Y);
      }
      g.lineStyle(4, 3462041, 0.95);
      g.strokeLineShape(new import_phaser.default.Geom.Line(CLIFF_EDGE_X - 20, FLOOR_Y, 920, FLOOR_Y));
      g.fillStyle(3462041, 0.16);
      g.fillRect(240, FLOOR_Y - 14, 540, 14);
      for (let km = 0; km <= 20; km += 2) {
        const y = RIM_Y + km * PX_PER_KM;
        g.lineStyle(2, 8317178, km === 20 ? 0.95 : 0.45);
        g.strokeLineShape(new import_phaser.default.Geom.Line(CLIFF_EDGE_X - 38, y, CLIFF_EDGE_X - 8, y));
        const txt = this.add.text(
          CLIFF_EDGE_X - 46,
          km === 0 ? y + 18 : y,
          km === 0 ? "0.0 km RIM" : km === 20 ? "20.0 km FLOOR" : `${km}.0 km`,
          {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: km === 0 || km === 20 ? "13px" : "12px",
            fontStyle: "bold",
            color: km === 20 ? "#34d399" : "#9ec5df"
          }
        ).setOrigin(1, 0.5).setDepth(4);
        this.depthLabels.push(txt);
      }
    }
    startMission(missionId) {
      const found = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
      this.currentMission = found;
      for (const b of this.beacons) {
        b.sprite.destroy();
        b.ring.destroy();
        b.label.destroy();
      }
      this.beacons = [];
      for (const s of this.shrapnel) {
        s.sprite.destroy();
      }
      this.shrapnel = [];
      this.pingWaves = [];
      this.trailPoints = [];
      this.cryoVents = [];
      for (const node of found.evidenceNodes) {
        const wx = CLIFF_EDGE_X + node.offsetX;
        const wy = RIM_Y + node.depthKm * PX_PER_KM;
        const ring = this.add.circle(wx, wy, 44, 16498468, 0.1).setStrokeStyle(2, 16498468, 0.65).setDepth(5);
        const sprite = this.add.image(wx, wy, "evidence_beacon").setScale(0.24).setDepth(6);
        const label = this.add.text(wx + 38, wy, `${node.label}
(${node.depthKm.toFixed(1)} km)`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#fde68a",
          stroke: "#081526",
          strokeThickness: 4
        }).setOrigin(0, 0.5).setDepth(6);
        this.beacons.push({
          def: node,
          sprite,
          ring,
          label,
          scanned: false,
          worldX: wx,
          worldY: wy
        });
      }
      if (found.hasCryoVents) {
        const ventDepths = [5.2, 9.6, 13.8, 16.5];
        for (let i = 0; i < ventDepths.length; i++) {
          this.cryoVents.push({
            y: RIM_Y + ventDepths[i] * PX_PER_KM,
            width: 380,
            pushVx: i % 2 === 0 ? 115 : -85,
            phase: i * 1.4
          });
        }
      }
      this.probeX = CLIFF_EDGE_X + 26;
      this.probeY = RIM_Y - 26;
      this.vxMs = 0;
      this.vyMs = 0;
      this.simDropSeconds = 0;
      this.maxDepthKm = 0;
      this.peakVelocityMs = 0;
      this.shields = 3;
      this.shrapnelHits = 0;
      this.invulnTimer = 0;
      this.shrapnelSpawnTimer = 0.8;
      this.pingCooldown = 0;
      this.triggeredDepthConcept = false;
      this.triggeredChevronConcept = false;
      this.probe.setPosition(this.probeX, this.probeY).setRotation(import_phaser.default.Math.DegToRad(this.launchAngleDeg)).clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.setScreen("aiming");
      this.positionCameraForRim();
      this.emitTelemetry();
    }
    setScreen(screen) {
      this.screen = screen;
      this.cb?.onScreenChange(screen);
    }
    setPaused(p) {
      this.paused = p;
    }
    setAim(angleDeg, powerMs) {
      this.launchAngleDeg = import_phaser.default.Math.Clamp(angleDeg, -35, 30);
      this.launchPowerMs = import_phaser.default.Math.Clamp(powerMs, 15, 60);
    }
    setTouchSteer(dir, active) {
      if (dir === "left") this.touchSteerLeft = active;
      if (dir === "right") this.touchSteerRight = active;
    }
    launchProbe() {
      if (this.screen !== "aiming" || this.paused) return;
      const rad = import_phaser.default.Math.DegToRad(this.launchAngleDeg);
      this.vxMs = Math.cos(rad) * this.launchPowerMs;
      this.vyMs = Math.sin(rad) * this.launchPowerMs;
      this.trailPoints = [{ x: this.probeX, y: this.probeY, speed: this.launchPowerMs }];
      this.audio?.play("launch", { volume: 0.7 });
      this.setScreen("falling");
      this.cb?.onTriggerConcept("low_gravity");
    }
    fireLaserPing() {
      if (this.screen !== "falling" || this.paused || this.pingCooldown > 0) return;
      this.pingCooldown = 0.55;
      this.audio?.play("ping", { volume: 0.65 });
      this.pingWaves.push({
        x: this.probeX,
        y: this.probeY,
        radius: 18,
        maxRadius: 210,
        alpha: 0.95
      });
      let scannedAny = false;
      for (const b of this.beacons) {
        if (b.scanned) continue;
        const dist = import_phaser.default.Math.Distance.Between(this.probeX, this.probeY, b.worldX, b.worldY);
        if (dist <= 195) {
          this.scanBeacon(b);
          scannedAny = true;
        }
      }
      if (!scannedAny) {
        const remKm = Math.max(0, CLIFF_HEIGHT_KM - this.getCurrentDepthKm());
        this.cb?.onToast(`Laser Altimeter Ping: ${remKm.toFixed(2)} km to canyon floor`);
      }
    }
    scanBeacon(b) {
      b.scanned = true;
      b.sprite.setTint(3462041);
      b.ring.setStrokeStyle(3, 3462041, 0.9).setFillStyle(3462041, 0.22);
      b.label.setColor("#6ee7b7").setText(`\u2713 ${b.def.label}`);
      this.score += 250;
      this.audio?.play("collect", { volume: 0.7 });
      this.cb?.onToast(`Scanned: ${b.def.label} \u2014 ${b.def.clueText}`);
      if (navigator.vibrate) navigator.vibrate(15);
      if (!this.triggeredChevronConcept) {
        this.triggeredChevronConcept = true;
        this.cb?.onTriggerConcept("coronae_chevrons");
      }
      this.emitTelemetry();
    }
    updateAimFromPointer(pointer) {
      const dx = Math.max(20, pointer.worldX - this.probeX);
      const dy = pointer.worldY - this.probeY;
      const angle = import_phaser.default.Math.Clamp(import_phaser.default.Math.RadToDeg(Math.atan2(dy, dx)), -35, 30);
      const dist = Math.hypot(dx, dy);
      const power = import_phaser.default.Math.Clamp(Math.round(dist * 0.22), 15, 60);
      this.launchAngleDeg = Math.round(angle);
      this.launchPowerMs = power;
      this.cb?.onAimChanged(this.launchAngleDeg, this.launchPowerMs);
    }
    positionCameraForRim() {
      const cam = this.cameras.main;
      const targetX = 360 - cam.width / (2 * cam.zoom);
      cam.scrollX = Math.max(0, targetX);
      cam.scrollY = cam.width < 560 ? -120 : 0;
    }
    update(_time, delta) {
      const dtReal = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dtReal);
    }
    stepSimulation(dtReal) {
      if (dtReal <= 0) return;
      this.titleTime += dtReal;
      for (const p of this.dustParticles) {
        p.y += p.vy * dtReal;
        if (p.y > 920) {
          p.y = -10;
          p.x = Math.random() * 1400;
        }
      }
      if (this.screen === "title") {
        this.probe.setPosition(CLIFF_EDGE_X + 26, RIM_Y - 26 + Math.sin(this.titleTime * 2.2) * 5);
        this.probe.setRotation(Math.sin(this.titleTime * 1.3) * 0.06);
        this.altFloatingText.setPosition(this.probe.x + 36, this.probe.y - 12).setText("20.0 km DROP");
        this.renderVisualEffects();
        return;
      }
      if (this.paused) {
        this.renderVisualEffects();
        return;
      }
      if (this.screen === "aiming") {
        this.handleAimKeyboard(dtReal);
        this.probe.setPosition(this.probeX, this.probeY);
        this.probe.setRotation(import_phaser.default.Math.DegToRad(this.launchAngleDeg));
        this.altFloatingText.setPosition(this.probeX + 36, this.probeY - 14).setText("0.0 km RIM");
        this.renderAimPreview();
        this.renderVisualEffects();
        return;
      }
      if (this.screen === "falling") {
        this.aimGfx.clear();
        this.stepFreefall(dtReal);
        this.renderVisualEffects();
      }
    }
    handleAimKeyboard(dtReal) {
      if (!this.keys) return;
      let changed = false;
      if (this.keys.up.isDown) {
        this.launchAngleDeg = import_phaser.default.Math.Clamp(this.launchAngleDeg - 32 * dtReal, -35, 30);
        changed = true;
      }
      if (this.keys.down.isDown) {
        this.launchAngleDeg = import_phaser.default.Math.Clamp(this.launchAngleDeg + 32 * dtReal, -35, 30);
        changed = true;
      }
      if (this.keys.right.isDown || this.keys.d.isDown) {
        this.launchPowerMs = import_phaser.default.Math.Clamp(this.launchPowerMs + 28 * dtReal, 15, 60);
        changed = true;
      }
      if (this.keys.left.isDown || this.keys.a.isDown) {
        this.launchPowerMs = import_phaser.default.Math.Clamp(this.launchPowerMs - 28 * dtReal, 15, 60);
        changed = true;
      }
      if (changed) {
        this.cb?.onAimChanged(Math.round(this.launchAngleDeg), Math.round(this.launchPowerMs));
      }
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.space) || import_phaser.default.Input.Keyboard.JustDown(this.keys.enter)) {
        this.launchProbe();
      }
    }
    stepFreefall(dtReal) {
      const dtSim = dtReal * TIME_SCALE;
      this.simDropSeconds += dtSim;
      if (this.pingCooldown > 0) this.pingCooldown = Math.max(0, this.pingCooldown - dtReal);
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dtReal);
        if (this.invulnTimer <= 0) {
          this.probe.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      this.vyMs += MIRANDA_GRAVITY_MS2 * dtSim;
      this.vxMs *= Math.exp(-0.9 * dtReal);
      let steerInput = 0;
      if (this.keys?.left.isDown || this.keys?.a.isDown || this.touchSteerLeft) steerInput -= 1;
      if (this.keys?.right.isDown || this.keys?.d.isDown || this.touchSteerRight) steerInput += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        if (Math.abs(pad.axes[0]) > 0.2) steerInput += pad.axes[0];
        if (pad.buttons[0]?.pressed) this.fireLaserPing();
      }
      if (this.activePointerSteerX !== null && steerInput === 0) {
        const diff = this.activePointerSteerX - this.probeX;
        if (Math.abs(diff) > 14) {
          steerInput = import_phaser.default.Math.Clamp(diff / 90, -1, 1);
        }
      }
      if (this.keys && import_phaser.default.Input.Keyboard.JustDown(this.keys.space)) {
        this.fireLaserPing();
      }
      const thrusterPxPerSec = steerInput * 240;
      if (Math.abs(steerInput) > 0.3) {
        this.audio?.play("thruster", { volume: 0.25, rate: 0.95 + Math.random() * 0.15 });
      }
      let ventPushPx = 0;
      for (const v of this.cryoVents) {
        v.phase += dtReal * 3;
        if (Math.abs(this.probeY - v.y) < 55 && this.probeX < CLIFF_EDGE_X + v.width) {
          ventPushPx += v.pushVx;
        }
      }
      const dxPx = this.vxMs * dtSim * PX_PER_METER + (thrusterPxPerSec + ventPushPx) * dtReal;
      const dyPx = this.vyMs * dtSim * PX_PER_METER;
      this.probeX = import_phaser.default.Math.Clamp(this.probeX + dxPx, CORRIDOR_MIN_X, CORRIDOR_MAX_X);
      this.probeY += dyPx;
      const speedMs = Math.hypot(this.vxMs, this.vyMs);
      if (speedMs > this.peakVelocityMs) this.peakVelocityMs = speedMs;
      const depthKm = this.getCurrentDepthKm();
      if (depthKm > this.maxDepthKm) this.maxDepthKm = depthKm;
      if (!this.triggeredDepthConcept && depthKm >= 3.2) {
        this.triggeredDepthConcept = true;
        this.cb?.onTriggerConcept("laser_altimeter");
      }
      const targetRot = import_phaser.default.Math.Clamp(Math.atan2(dyPx, Math.max(25, dxPx + 95)), -0.5, 1.15);
      this.probe.setPosition(this.probeX, this.probeY);
      this.probe.setRotation(import_phaser.default.Math.Linear(this.probe.rotation, targetRot, Math.min(1, dtReal * 8)));
      this.trailPoints.push({ x: this.probeX, y: this.probeY, speed: speedMs });
      if (this.trailPoints.length > 34) this.trailPoints.shift();
      const cam = this.cameras.main;
      const targetScrollY = import_phaser.default.Math.Clamp(this.probeY - cam.height * 0.34, 0, FLOOR_Y + 260 - cam.height);
      const targetScrollX = import_phaser.default.Math.Clamp(this.probeX - cam.width * 0.48, 0, Math.max(0, 1100 - cam.width));
      cam.scrollY = import_phaser.default.Math.Linear(cam.scrollY, targetScrollY, Math.min(1, dtReal * 7));
      cam.scrollX = import_phaser.default.Math.Linear(cam.scrollX, targetScrollX, Math.min(1, dtReal * 4));
      this.altFloatingText.setPosition(this.probeX + 38, this.probeY - 14).setText(`${depthKm.toFixed(1)} km
${speedMs.toFixed(1)} m/s`);
      for (const b of this.beacons) {
        b.sprite.rotation += dtReal * 0.6;
        if (b.scanned) continue;
        const dist = import_phaser.default.Math.Distance.Between(this.probeX, this.probeY, b.worldX, b.worldY);
        if (dist <= 62) {
          this.scanBeacon(b);
        }
      }
      this.shrapnelSpawnTimer -= dtReal;
      if (this.shrapnelSpawnTimer <= 0 && depthKm < 19) {
        this.shrapnelSpawnTimer = 1 / this.currentMission.shrapnelRate;
        this.spawnShrapnel();
      }
      for (let i = this.shrapnel.length - 1; i >= 0; i--) {
        const s = this.shrapnel[i];
        s.sprite.x += s.vx * dtReal;
        s.sprite.y += s.vy * dtReal;
        s.sprite.rotation += s.rotSpeed * dtReal;
        if (this.invulnTimer <= 0) {
          const hitDist = import_phaser.default.Math.Distance.Between(this.probeX, this.probeY, s.sprite.x, s.sprite.y);
          if (hitDist < s.radius + 22) {
            this.handleShrapnelHit(s, i);
            continue;
          }
        }
        if (s.sprite.y > this.probeY + 700 || s.sprite.y > FLOOR_Y) {
          s.sprite.destroy();
          this.shrapnel.splice(i, 1);
        }
      }
      for (let i = this.pingWaves.length - 1; i >= 0; i--) {
        const w = this.pingWaves[i];
        w.radius += 340 * dtReal;
        w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);
        if (w.radius >= w.maxRadius) {
          this.pingWaves.splice(i, 1);
        }
      }
      if (this.probeY >= FLOOR_Y - 16) {
        this.probeY = FLOOR_Y - 16;
        this.probe.setPosition(this.probeX, this.probeY);
        this.maxDepthKm = CLIFF_HEIGHT_KM;
        this.finishRun(true);
        return;
      }
      this.emitTelemetry();
    }
    spawnShrapnel() {
      const cam = this.cameras.main;
      const spawnX = import_phaser.default.Math.Between(CORRIDOR_MIN_X + 8, Math.min(CORRIDOR_MAX_X - 20, this.probeX + 260));
      const spawnY = Math.max(RIM_Y + 40, cam.scrollY - 60);
      const scale = 0.16 + Math.random() * 0.1;
      const sprite = this.add.image(spawnX, spawnY, "ice_shrapnel").setScale(scale).setDepth(7);
      this.shrapnel.push({
        sprite,
        vx: import_phaser.default.Math.FloatBetween(-28, 36),
        vy: this.currentMission.shrapnelSpeed + Math.random() * 75,
        rotSpeed: import_phaser.default.Math.FloatBetween(-2.6, 2.6),
        radius: 20 + scale * 40
      });
    }
    handleShrapnelHit(s, index) {
      s.sprite.destroy();
      this.shrapnel.splice(index, 1);
      this.shields = Math.max(0, this.shields - 1);
      this.shrapnelHits += 1;
      this.invulnTimer = 1.25;
      this.probe.setTint(16281969).setTintMode(import_phaser.default.TintModes.FILL);
      this.cameras.main.shake(220, 0.012);
      this.audio?.play("hit", { volume: 0.75 });
      if (navigator.vibrate) navigator.vibrate([25, 30, 25]);
      this.cb?.onToast(`Ice Shrapnel Impact! Hull Shields: ${this.shields} / 3`);
      this.emitTelemetry();
      if (this.shields <= 0) {
        this.finishRun(false);
      }
    }
    finishRun(completedFloor) {
      const scannedCount = this.beacons.filter((b) => b.scanned).length;
      const depthBonus = Math.round(this.maxDepthKm * 25);
      const floorBonus = completedFloor ? 400 : 0;
      const shieldBonus = this.shields * 100;
      this.score = scannedCount * 250 + depthBonus + floorBonus + shieldBonus;
      this.audio?.play(completedFloor ? "journal" : "hit", { volume: 0.7 });
      this.setScreen(completedFloor ? "puzzle" : "gameover");
      this.cb?.onRunFinished({
        missionId: this.currentMission.id,
        missionTitle: this.currentMission.title,
        maxDepthKm: Math.min(CLIFF_HEIGHT_KM, Number(this.maxDepthKm.toFixed(2))),
        simDropSeconds: Math.round(this.simDropSeconds),
        peakVelocityMs: Number(this.peakVelocityMs.toFixed(1)),
        beaconsScanned: scannedCount,
        beaconsTotal: this.beacons.length,
        shrapnelHits: this.shrapnelHits,
        completedFloor,
        puzzleScore: 0,
        puzzleTotal: this.currentMission.puzzleQuestions.length,
        score: this.score
      });
    }
    renderAimPreview() {
      const g = this.aimGfx;
      g.clear();
      const rad = import_phaser.default.Math.DegToRad(this.launchAngleDeg);
      let sx = this.probeX;
      let sy = this.probeY;
      let vx = Math.cos(rad) * this.launchPowerMs;
      let vy = Math.sin(rad) * this.launchPowerMs;
      const dtStep = 0.08;
      const dtSim = dtStep * TIME_SCALE;
      for (let i = 0; i < 24; i++) {
        vy += MIRANDA_GRAVITY_MS2 * dtSim;
        vx *= Math.exp(-0.9 * dtStep);
        sx += vx * dtSim * PX_PER_METER;
        sy += vy * dtSim * PX_PER_METER;
        const alpha = Math.max(0.15, 0.9 - i * 0.032);
        g.fillStyle(8317178, alpha);
        g.fillCircle(sx, sy, Math.max(2.5, 5.5 - i * 0.12));
      }
    }
    renderVisualEffects() {
      const tg = this.trailGfx;
      tg.clear();
      if (this.trailPoints.length >= 2) {
        for (let i = 1; i < this.trailPoints.length; i++) {
          const p0 = this.trailPoints[i - 1];
          const p1 = this.trailPoints[i];
          const frac = i / this.trailPoints.length;
          const speedNorm = import_phaser.default.Math.Clamp(p1.speed / 48, 0.38, 1);
          const color = speedNorm > 0.72 ? 16498468 : 3718648;
          tg.lineStyle(3 + frac * 10 * speedNorm, color, frac * 0.65);
          tg.strokeLineShape(new import_phaser.default.Geom.Line(p0.x, p0.y, p1.x, p1.y));
          tg.lineStyle(1.5 + frac * 4, 14744319, frac * 0.9);
          tg.strokeLineShape(new import_phaser.default.Geom.Line(p0.x, p0.y, p1.x, p1.y));
        }
      }
      const fg = this.fxGfx;
      fg.clear();
      if (this.screen === "falling" || this.screen === "title") {
        const beamStartX = this.probe.x;
        const beamStartY = this.probe.y + 18;
        const beamEndY = this.screen === "title" ? RIM_Y + 420 : FLOOR_Y;
        fg.lineStyle(2, 3718648, 0.45);
        fg.strokeLineShape(new import_phaser.default.Geom.Line(beamStartX, beamStartY, beamStartX, beamEndY));
        fg.fillStyle(8317178, 0.85);
        fg.fillCircle(beamStartX, beamEndY, 5 + Math.sin(this.titleTime * 8) * 1.5);
      }
      for (const w of this.pingWaves) {
        fg.lineStyle(3, 8317178, w.alpha);
        fg.strokeCircle(w.x, w.y, w.radius);
        fg.lineStyle(1.5, 16498468, w.alpha * 0.65);
        fg.strokeCircle(w.x, w.y, w.radius * 0.78);
      }
      for (const v of this.cryoVents) {
        const pulse = 0.25 + 0.15 * Math.sin(v.phase);
        fg.fillStyle(8317178, pulse);
        fg.fillRect(CLIFF_EDGE_X - 6, v.y - 24, v.width, 48);
        fg.lineStyle(2, 14744319, pulse + 0.2);
        fg.strokeLineShape(new import_phaser.default.Geom.Line(CLIFF_EDGE_X, v.y, CLIFF_EDGE_X + v.width * 0.9, v.y));
      }
      const cam = this.cameras.main;
      for (const p of this.dustParticles) {
        fg.fillStyle(13629695, p.alpha * 0.5);
        fg.fillCircle(cam.scrollX + p.x % Math.max(400, cam.width), cam.scrollY + p.y % Math.max(400, cam.height), p.size);
      }
    }
    getCurrentDepthKm() {
      return import_phaser.default.Math.Clamp((this.probeY - RIM_Y) / PX_PER_KM, 0, CLIFF_HEIGHT_KM);
    }
    emitTelemetry() {
      this.cb?.onTelemetryUpdate({
        missionId: this.currentMission.id,
        depthKm: this.getCurrentDepthKm(),
        simDropSeconds: this.simDropSeconds,
        velocityMs: Math.hypot(this.vxMs, this.vyMs),
        beaconsScanned: this.beacons.filter((b) => b.scanned).length,
        beaconsTotal: this.beacons.length,
        shields: this.shields
      });
    }
    getStateSnapshot() {
      const normalizedScreen = this.screen === "title" ? "title" : this.screen === "gameover" ? "gameover" : "playing";
      return {
        screen: normalizedScreen,
        phase: this.screen,
        score: this.score,
        lives: this.shields,
        missionId: this.currentMission.id,
        depthKm: Number(this.getCurrentDepthKm().toFixed(2)),
        simDropSeconds: Math.round(this.simDropSeconds),
        velocityMs: Number(Math.hypot(this.vxMs, this.vyMs).toFixed(1)),
        beaconsScanned: this.beacons.filter((b) => b.scanned).length,
        player: { x: Math.round(this.probeX), y: Math.round(this.probeY) }
      };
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
  var SurveyAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "miranda_cliff_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/miranda_bgm.mp3",
        launch: "assets/audio/launch.wav",
        ping: "assets/audio/ping.wav",
        collect: "assets/audio/collect.wav",
        hit: "assets/audio/hit.wav",
        click: "assets/audio/ui_click.wav",
        journal: "assets/audio/journal_save.wav",
        thruster: "assets/audio/thruster.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "miranda_survey_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedTutorial: false,
    seenConcepts: [],
    unlockedMission: 1,
    highScore: 0,
    journal: []
  };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    return {
      schemaVersion: 1,
      completedTutorial: Boolean(raw.completedTutorial),
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === "string") : [],
      unlockedMission: Number.isFinite(raw.unlockedMission) && raw.unlockedMission >= 1 ? Math.min(3, Math.floor(raw.unlockedMission)) : 1,
      highScore: Number.isFinite(raw.highScore) && raw.highScore >= 0 ? Math.floor(raw.highScore) : 0,
      journal: Array.isArray(raw.journal) ? raw.journal.slice(0, 30) : []
    };
  }
  async function persistSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function attachAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

  // src/ui/OverlayManager.ts
  function formatSimTime(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  var OverlayManager = class {
    audio;
    save;
    cb;
    titleOverlay = document.getElementById("title-overlay");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    aimControls = document.getElementById("aim-controls");
    flightControls = document.getElementById("flight-controls");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalContent = document.getElementById("modal-content");
    toastBanner = document.getElementById("toast-banner");
    lblMission = document.getElementById("hud-mission");
    lblDepth = document.getElementById("hud-depth");
    lblTime = document.getElementById("hud-time");
    lblVel = document.getElementById("hud-vel");
    lblBeacons = document.getElementById("hud-beacons");
    lblShields = document.getElementById("hud-shields");
    sliderAngle = document.getElementById("slider-angle");
    sliderPower = document.getElementById("slider-power");
    lblAngle = document.getElementById("lbl-angle");
    lblPower = document.getElementById("lbl-power");
    btnMute = document.getElementById("btn-mute");
    flightHint = document.getElementById("flight-hint");
    toastTimer = null;
    currentScreen = "title";
    activeRunTelemetry = null;
    constructor(audio, save, cb) {
      this.audio = audio;
      this.save = save;
      this.cb = cb;
      this.bindControls();
      this.updateMuteLabel();
      this.adaptTouchCopy();
    }
    adaptTouchCopy() {
      const coarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (coarse) {
        this.flightHint.textContent = "Tap Left / Right to dodge ice \u2022 Tap LASER PING to scan beacons";
      }
    }
    bindControls() {
      document.getElementById("btn-start")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.titleOverlay.classList.add("hidden");
        this.cb.onStartMission(this.save.unlockedMission);
        if (!this.save.completedTutorial) {
          this.openTutorialWizard(0);
        } else {
          this.openMissionBrief(this.save.unlockedMission);
        }
      });
      document.getElementById("btn-title-journal")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.openJournalArchive();
      });
      document.getElementById("btn-journal")?.addEventListener("click", () => {
        this.audio.play("click");
        this.openJournalArchive();
      });
      document.getElementById("btn-help")?.addEventListener("click", () => {
        this.audio.play("click");
        this.openTutorialWizard(0);
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      const syncSliders = () => {
        const a = Number(this.sliderAngle.value);
        const p = Number(this.sliderPower.value);
        this.lblAngle.textContent = `${a}\xB0`;
        this.lblPower.textContent = `${p} m/s`;
        this.cb.onAimSlider(a, p);
      };
      this.sliderAngle.addEventListener("input", syncSliders);
      this.sliderPower.addEventListener("input", syncSliders);
      document.getElementById("btn-launch")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.cb.onLaunch();
      });
      document.getElementById("btn-ping")?.addEventListener("click", () => {
        this.cb.onPing();
      });
      const bindHold = (id, dir) => {
        const el = document.getElementById(id);
        if (!el) return;
        const start = (e) => {
          e.preventDefault();
          el.classList.add("active");
          this.cb.onSteer(dir, true);
        };
        const end = () => {
          el.classList.remove("active");
          this.cb.onSteer(dir, false);
        };
        el.addEventListener("pointerdown", start);
        el.addEventListener("pointerup", end);
        el.addEventListener("pointerleave", end);
        el.addEventListener("pointercancel", end);
      };
      bindHold("btn-steer-left", "left");
      bindHold("btn-steer-right", "right");
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
    }
    syncAimSliders(angleDeg, powerMs) {
      this.sliderAngle.value = String(angleDeg);
      this.sliderPower.value = String(powerMs);
      this.lblAngle.textContent = `${angleDeg}\xB0`;
      this.lblPower.textContent = `${powerMs} m/s`;
    }
    setScreen(screen) {
      this.currentScreen = screen;
      const isTitle = screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.hudBottom.classList.toggle("hidden", screen !== "aiming" && screen !== "falling");
      this.aimControls.classList.toggle("hidden", screen !== "aiming");
      this.flightControls.classList.toggle("hidden", screen !== "falling");
    }
    updateTelemetry(t) {
      this.lblMission.textContent = `${t.missionId} / ${MISSIONS.length}`;
      this.lblDepth.textContent = `${t.depthKm.toFixed(1)} km`;
      this.lblTime.textContent = formatSimTime(t.simDropSeconds);
      this.lblVel.textContent = `${t.velocityMs.toFixed(1)} m/s`;
      this.lblBeacons.textContent = `${t.beaconsScanned} / ${t.beaconsTotal}`;
      this.lblShields.textContent = "\u2666".repeat(t.shields) + "\u25C7".repeat(Math.max(0, 3 - t.shields));
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.remove("hidden");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
      }, 3200);
    }
    openModal(html) {
      this.cb.onPauseChange(true);
      this.modalContent.innerHTML = html;
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
      this.cb.onPauseChange(false);
    }
    // 1. Interactive Introductory Tutorial Wizard
    openTutorialWizard(stepIndex) {
      const step = TUTORIAL_STEPS[stepIndex];
      const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
      this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">${step.eyebrow}</div>
      <h2 class="modal-title">${step.title}</h2>
      <p class="modal-body">${step.body}</p>
      <div class="callout-box"><strong>Quick Tip:</strong> ${step.tip}</div>
      <div class="modal-footer">
        ${stepIndex > 0 ? '<button class="btn btn-secondary" id="tut-prev" type="button">Back</button>' : '<button class="btn btn-secondary" id="tut-skip" type="button">Skip Intro</button>'}
        <button class="btn" id="tut-next" type="button">${isLast ? "Begin Mission 1" : "Next Step"}</button>
      </div>
    `);
      document.getElementById("tut-skip")?.addEventListener("click", () => {
        this.audio.play("click");
        this.save.completedTutorial = true;
        void persistSave(this.save);
        this.closeModal();
      });
      document.getElementById("tut-prev")?.addEventListener("click", () => {
        this.audio.play("click");
        this.openTutorialWizard(stepIndex - 1);
      });
      document.getElementById("tut-next")?.addEventListener("click", () => {
        this.audio.play("click");
        if (isLast) {
          this.save.completedTutorial = true;
          void persistSave(this.save);
          this.closeModal();
          this.triggerConceptIfNew("verona_rupes");
        } else {
          this.openTutorialWizard(stepIndex + 1);
        }
      });
    }
    // 2. Mission Brief Modal
    openMissionBrief(missionId) {
      const mission = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
      this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Mission Brief ${mission.id} of ${MISSIONS.length}</div>
      <h2 class="modal-title">${mission.title}</h2>
      <p class="modal-body">${mission.briefing}</p>
      <div class="callout-box">
        <strong>Survey Goals:</strong> Reach the <strong>20.0 km</strong> canyon floor \u2022 Scan <strong>${mission.evidenceNodes.length} Evidence Beacons</strong> \u2022 Dodge falling ice shrapnel${mission.hasCryoVents ? " & cryo-vent gusts" : ""}.
      </div>
      <div class="modal-footer">
        ${this.save.unlockedMission > 1 ? `<button class="btn btn-secondary" id="brief-select" type="button">All Missions</button>` : ""}
        <button class="btn" id="brief-go" type="button">Deploy to Rim</button>
      </div>
    `);
      document.getElementById("brief-select")?.addEventListener("click", () => {
        this.audio.play("click");
        this.openMissionSelector();
      });
      document.getElementById("brief-go")?.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
        this.cb.onStartMission(mission.id);
        this.triggerConceptIfNew("verona_rupes");
      });
    }
    openMissionSelector() {
      const cards = MISSIONS.map((m) => {
        const unlocked = m.id <= this.save.unlockedMission;
        return `
        <button class="choice-btn" data-mid="${m.id}" ${unlocked ? "" : 'disabled style="opacity:0.45;cursor:not-allowed"'}>
          <div class="choice-title">Mission ${m.id}: ${m.title}</div>
          <div class="choice-desc">${unlocked ? m.subtitle : "Complete the previous mission to unlock."}</div>
        </button>
      `;
      }).join("");
      this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Verona Rupes Expedition Map</div>
      <h2 class="modal-title">Select Survey Mission</h2>
      <div class="choice-grid">${cards}</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="sel-close" type="button">Close</button>
      </div>
    `);
      this.modalContent.querySelectorAll("button[data-mid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.mid);
          this.audio.play("click");
          this.openMissionBrief(id);
        });
      });
      document.getElementById("sel-close")?.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
    }
    // 3. Auto-Pop Plain-Language Concept Explanation Wizard
    triggerConceptIfNew(conceptId) {
      if (this.save.seenConcepts.includes(conceptId)) return;
      const card = CONCEPTS[conceptId];
      if (!card) return;
      this.save.seenConcepts.push(conceptId);
      void persistSave(this.save);
      this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">${card.eyebrow}</div>
      <h2 class="modal-title">${card.title}</h2>
      <div class="callout-box"><strong>In Plain Words (${card.termBadge}):</strong><br/>${card.plainDefinition}</div>
      <p class="modal-body" style="color:var(--text-muted);font-size:14px;"><strong>Real-World Science:</strong> ${card.realWorldLink}</p>
      <div class="modal-footer">
        <button class="btn" id="concept-ok" type="button">Got It \u2014 Resume Survey</button>
      </div>
    `);
      document.getElementById("concept-ok")?.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
    }
    // 4. Post-Descent Handler -> Theory Puzzle or Retry
    handleRunFinished(telemetry) {
      this.activeRunTelemetry = telemetry;
      if (!telemetry.completedFloor) {
        this.openModal(`
        <div class="chevron-stripe"></div>
        <div class="modal-eyebrow">Probe Hull Damaged</div>
        <h2 class="modal-title">Descent Interrupted at ${telemetry.maxDepthKm.toFixed(1)} km</h2>
        <p class="modal-body">Falling ice shrapnel knocked out the probe\u2019s shields before reaching the 20.0 km floor. You still gathered valuable altimeter data!</p>
        <div class="journal-metrics">
          <div class="metric-box"><div class="hud-label">Depth Reached</div><div class="hud-value cyan">${telemetry.maxDepthKm.toFixed(1)} km</div></div>
          <div class="metric-box"><div class="hud-label">Miranda Drop Time</div><div class="hud-value">${formatSimTime(telemetry.simDropSeconds)}</div></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="fail-log" type="button">Log Partial Data</button>
          <button class="btn" id="fail-retry" type="button">Retry Mission</button>
        </div>
      `);
        document.getElementById("fail-retry")?.addEventListener("click", () => {
          this.audio.play("click");
          this.closeModal();
          this.cb.onStartMission(telemetry.missionId);
        });
        document.getElementById("fail-log")?.addEventListener("click", () => {
          this.audio.play("click");
          this.openFieldJournalLogger(telemetry, "Partial drop data logged before canyon floor.");
        });
        return;
      }
      const showPuzzle = () => this.openTheoryPuzzleStep(telemetry, 0, 0);
      if (!this.save.seenConcepts.includes("tectonic_vs_shatter")) {
        this.save.seenConcepts.push("tectonic_vs_shatter");
        void persistSave(this.save);
        const card = CONCEPTS.tectonic_vs_shatter;
        this.openModal(`
        <div class="chevron-stripe"></div>
        <div class="modal-eyebrow">20.0 km Canyon Floor Reached! \u2022 ${card.eyebrow}</div>
        <h2 class="modal-title">${card.title}</h2>
        <div class="callout-box"><strong>In Plain Words:</strong><br/>${card.plainDefinition}</div>
        <p class="modal-body" style="color:var(--text-muted);font-size:14px;"><strong>Real-World Science:</strong> ${card.realWorldLink}</p>
        <div class="modal-footer">
          <button class="btn" id="puzzle-intro-next" type="button">Analyze Your Evidence</button>
        </div>
      `);
        document.getElementById("puzzle-intro-next")?.addEventListener("click", () => {
          this.audio.play("click");
          showPuzzle();
        });
      } else {
        showPuzzle();
      }
    }
    openTheoryPuzzleStep(telemetry, qIdx, correctSoFar) {
      const mission = MISSIONS.find((m) => m.id === telemetry.missionId) ?? MISSIONS[0];
      const q = mission.puzzleQuestions[qIdx];
      if (!q) {
        telemetry.puzzleScore = correctSoFar;
        telemetry.score += correctSoFar * 200;
        const summary = mission.id === 1 ? "Normal fault scarps & low gravity favor Tectonic Upwelling." : mission.id === 2 ? "Symmetric chevrons & differing ages favor Tectonic Upwelling over a single shatter." : "Tidal heating drove Tectonic Upwelling, alongside early impact fracturing.";
        this.openFieldJournalLogger(telemetry, summary);
        return;
      }
      this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Geology Evidence Puzzle \u2022 Step ${qIdx + 1} of ${mission.puzzleQuestions.length}</div>
      <h2 class="modal-title">${q.evidenceTitle}</h2>
      <p class="modal-body">${q.observation}</p>
      <p style="font-size:13px;color:var(--cyan-bright);margin:0 0 8px 0;"><strong>Which theory does this geological clue best support?</strong></p>
      <div class="choice-grid">
        <button class="choice-btn" id="ans-upwelling" type="button">
          <div class="choice-title">Tectonic Upwelling</div>
          <div class="choice-desc">Warm buoyant ice rose from Miranda\u2019s interior, stretching the crust into cliffs & chevrons.</div>
        </button>
        <button class="choice-btn" id="ans-shatter" type="button">
          <div class="choice-title">Shatter &amp; Reassemble</div>
          <div class="choice-desc">Giant impacts smashed Miranda into pieces that clumped back together like a jigsaw puzzle.</div>
        </button>
      </div>
      <div id="puzzle-feedback" class="callout-box hidden"></div>
      <div class="modal-footer">
        <button class="btn hidden" id="puzzle-continue" type="button">Continue</button>
      </div>
    `);
      let answered = false;
      const handleAnswer = (picked) => {
        if (answered) return;
        answered = true;
        const isCorrect = picked === q.correctTheory;
        const nextScore = isCorrect ? correctSoFar + 1 : correctSoFar;
        this.audio.play(isCorrect ? "collect" : "click");
        const btnUp = document.getElementById("ans-upwelling");
        const btnSh = document.getElementById("ans-shatter");
        (picked === "upwelling" ? btnUp : btnSh).classList.add(isCorrect ? "correct" : "wrong");
        if (!isCorrect) {
          (q.correctTheory === "upwelling" ? btnUp : btnSh).classList.add("correct");
        }
        const fb = document.getElementById("puzzle-feedback");
        fb.innerHTML = `<strong>${isCorrect ? "Great Analysis!" : "Close! Here\u2019s Why:"}</strong> ${q.explanation}`;
        fb.classList.remove("hidden");
        const cont = document.getElementById("puzzle-continue");
        cont.classList.remove("hidden");
        cont.addEventListener("click", () => {
          this.audio.play("click");
          this.openTheoryPuzzleStep(telemetry, qIdx + 1, nextScore);
        });
      };
      document.getElementById("ans-upwelling")?.addEventListener("click", () => handleAnswer("upwelling"));
      document.getElementById("ans-shatter")?.addEventListener("click", () => handleAnswer("shatter"));
    }
    // 5. Post-Run Field Journal Data Logger
    openFieldJournalLogger(telemetry, theoryConclusion) {
      const hasNextMission = telemetry.completedFloor && telemetry.missionId < MISSIONS.length;
      this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Post-Run Field Journal \u2022 Data Verification</div>
      <h2 class="modal-title">Log Expedition #${this.save.journal.length + 1}: ${telemetry.missionTitle}</h2>
      <div class="journal-metrics">
        <div class="metric-box"><div class="hud-label">Laser Altimeter Height</div><div class="hud-value cyan">${telemetry.maxDepthKm.toFixed(1)} km</div></div>
        <div class="metric-box"><div class="hud-label">Miranda Freefall Time</div><div class="hud-value">${formatSimTime(telemetry.simDropSeconds)}</div></div>
        <div class="metric-box"><div class="hud-label">Peak Descent Speed</div><div class="hud-value mint">${telemetry.peakVelocityMs.toFixed(1)} m/s</div></div>
        <div class="metric-box"><div class="hud-label">Beacons &amp; Puzzle</div><div class="hud-value amber">${telemetry.beaconsScanned}/${telemetry.beaconsTotal} \u2022 ${telemetry.puzzleScore}/${telemetry.puzzleTotal}</div></div>
      </div>
      <label class="journal-check">
        <input type="checkbox" id="chk-alt" checked />
        <span>Verified Verona Rupes cliff elevation &amp; 0.079 m/s\xB2 slow-motion drop telemetry</span>
      </label>
      <label class="journal-check">
        <input type="checkbox" id="chk-theory" checked />
        <span>Logged geological conclusion: <em>${theoryConclusion}</em></span>
      </label>
      <div class="modal-footer">
        <button class="btn btn-amber" id="btn-save-journal" type="button">Save to Field Journal (+${telemetry.score} pts)</button>
      </div>
    `);
      document.getElementById("btn-save-journal")?.addEventListener("click", () => {
        const entry = {
          id: `entry_${Date.now()}`,
          timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          missionId: telemetry.missionId,
          missionTitle: telemetry.missionTitle,
          maxDepthKm: telemetry.maxDepthKm,
          simDropSeconds: telemetry.simDropSeconds,
          peakVelocityMs: telemetry.peakVelocityMs,
          beaconsScanned: telemetry.beaconsScanned,
          beaconsTotal: telemetry.beaconsTotal,
          theoryConclusion,
          score: telemetry.score
        };
        this.save.journal.unshift(entry);
        if (this.save.journal.length > 20) this.save.journal.pop();
        this.save.highScore = Math.max(this.save.highScore, telemetry.score);
        if (telemetry.completedFloor && telemetry.missionId >= this.save.unlockedMission) {
          this.save.unlockedMission = Math.min(MISSIONS.length, telemetry.missionId + 1);
        }
        void persistSave(this.save);
        this.audio.play("journal");
        this.openModal(`
        <div class="chevron-stripe"></div>
        <div class="modal-eyebrow">Field Entry Saved \u2022 Best Score: ${this.save.highScore}</div>
        <h2 class="modal-title">${hasNextMission ? "Next Survey Unlocked!" : "Expedition Logged!"}</h2>
        <p class="modal-body">Your measurements of Miranda\u2019s 20-km ice cliff are safely recorded in your Field Journal.</p>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="post-journal" type="button">View Journal</button>
          <button class="btn btn-secondary" id="post-replay" type="button">Replay Mission ${telemetry.missionId}</button>
          ${hasNextMission ? `<button class="btn" id="post-next" type="button">Mission ${telemetry.missionId + 1}</button>` : `<button class="btn" id="post-all" type="button">Select Mission</button>`}
        </div>
      `);
        document.getElementById("post-journal")?.addEventListener("click", () => {
          this.audio.play("click");
          this.openJournalArchive();
        });
        document.getElementById("post-replay")?.addEventListener("click", () => {
          this.audio.play("click");
          this.closeModal();
          this.cb.onStartMission(telemetry.missionId);
        });
        document.getElementById("post-next")?.addEventListener("click", () => {
          this.audio.play("click");
          this.openMissionBrief(telemetry.missionId + 1);
        });
        document.getElementById("post-all")?.addEventListener("click", () => {
          this.audio.play("click");
          this.openMissionSelector();
        });
      });
    }
    openJournalArchive() {
      const entriesHtml = this.save.journal.length === 0 ? '<p class="modal-body" style="color:var(--text-muted)">No field entries logged yet! Complete a descent down Verona Rupes to record your first planetary geology measurements.</p>' : this.save.journal.map(
        (e) => `
            <div class="journal-history-item">
              <strong style="color:var(--cyan-bright)">Mission ${e.missionId}: ${e.missionTitle}</strong>
              <span style="float:right;color:var(--amber)">${e.score} pts</span><br/>
              Depth: <strong>${e.maxDepthKm.toFixed(1)} km</strong> \u2022 Miranda Time: <strong>${formatSimTime(e.simDropSeconds)}</strong> \u2022 Peak Speed: <strong>${e.peakVelocityMs.toFixed(1)} m/s</strong> \u2022 Beacons: <strong>${e.beaconsScanned}/${e.beaconsTotal}</strong><br/>
              <span style="color:var(--text-muted)">Note: ${e.theoryConclusion}</span>
            </div>
          `
      ).join("");
      this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Outer-Moon Geologist Logbook \u2022 High Score: ${this.save.highScore}</div>
      <h2 class="modal-title">Miranda Field Journal (${this.save.journal.length} Entries)</h2>
      <div>${entriesHtml}</div>
      <div class="modal-footer">
        <button class="btn" id="arch-close" type="button">Close Journal</button>
      </div>
    `);
      document.getElementById("arch-close")?.addEventListener("click", () => {
        this.audio.play("click");
        this.closeModal();
      });
    }
    getLastTelemetry() {
      return this.activeRunTelemetry;
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const saveData = await hydrateSave();
    const audio = new SurveyAudio();
    void audio.preload();
    const veronaScene = new VeronaScene();
    let overlay;
    overlay = new OverlayManager(audio, saveData, {
      onStartMission: (missionId) => {
        veronaScene.startMission(missionId);
      },
      onLaunch: () => {
        veronaScene.launchProbe();
      },
      onAimSlider: (angleDeg, powerMs) => {
        veronaScene.setAim(angleDeg, powerMs);
      },
      onPing: () => {
        veronaScene.fireLaserPing();
      },
      onSteer: (dir, active) => {
        veronaScene.setTouchSteer(dir, active);
      },
      onPauseChange: (paused) => {
        veronaScene.setPaused(paused);
      }
    });
    veronaScene.bindExternal(audio, {
      onScreenChange: (screen) => overlay.setScreen(screen),
      onTelemetryUpdate: (snap) => overlay.updateTelemetry(snap),
      onTriggerConcept: (conceptId) => overlay.triggerConceptIfNew(conceptId),
      onToast: (msg) => overlay.showToast(msg),
      onRunFinished: (telemetry) => overlay.handleRunFinished(telemetry),
      onAimChanged: (angleDeg, powerMs) => overlay.syncAimSliders(angleDeg, powerMs)
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#091321",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [veronaScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      veronaScene.setPaused(true);
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      veronaScene.setPaused(false);
    });
    attachAutoSave(() => saveData);
    window.game = {
      get state() {
        return veronaScene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          veronaScene.stepSimulation(dt);
        }
      },
      pause() {
        veronaScene.setPaused(true);
      },
      resume() {
        veronaScene.setPaused(false);
      },
      startMission(missionId) {
        veronaScene.startMission(missionId);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZUSkM3NC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvVmVyb25hU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvbWlzc2lvbnMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3VpL092ZXJsYXlNYW5hZ2VyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFZlcm9uYVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVmVyb25hU2NlbmUnO1xuaW1wb3J0IHsgU3VydmV5QXVkaW8gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgYXR0YWNoQXV0b1NhdmUsIGh5ZHJhdGVTYXZlIH0gZnJvbSAnLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHsgT3ZlcmxheU1hbmFnZXIgfSBmcm9tICcuL3VpL092ZXJsYXlNYW5hZ2VyJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBDaGFrcmEgUGV0Y2ggZm9udCBpcyByZWFkeSBiZWZvcmUgY2FudmFzIHRleHQgZHJhd3NcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3Qgc2F2ZURhdGE6IFNhdmVEYXRhID0gYXdhaXQgaHlkcmF0ZVNhdmUoKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgU3VydmV5QXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgdmVyb25hU2NlbmUgPSBuZXcgVmVyb25hU2NlbmUoKTtcbiAgbGV0IG92ZXJsYXkhOiBPdmVybGF5TWFuYWdlcjtcblxuICBvdmVybGF5ID0gbmV3IE92ZXJsYXlNYW5hZ2VyKGF1ZGlvLCBzYXZlRGF0YSwge1xuICAgIG9uU3RhcnRNaXNzaW9uOiAobWlzc2lvbklkKSA9PiB7XG4gICAgICB2ZXJvbmFTY2VuZS5zdGFydE1pc3Npb24obWlzc2lvbklkKTtcbiAgICB9LFxuICAgIG9uTGF1bmNoOiAoKSA9PiB7XG4gICAgICB2ZXJvbmFTY2VuZS5sYXVuY2hQcm9iZSgpO1xuICAgIH0sXG4gICAgb25BaW1TbGlkZXI6IChhbmdsZURlZywgcG93ZXJNcykgPT4ge1xuICAgICAgdmVyb25hU2NlbmUuc2V0QWltKGFuZ2xlRGVnLCBwb3dlck1zKTtcbiAgICB9LFxuICAgIG9uUGluZzogKCkgPT4ge1xuICAgICAgdmVyb25hU2NlbmUuZmlyZUxhc2VyUGluZygpO1xuICAgIH0sXG4gICAgb25TdGVlcjogKGRpciwgYWN0aXZlKSA9PiB7XG4gICAgICB2ZXJvbmFTY2VuZS5zZXRUb3VjaFN0ZWVyKGRpciwgYWN0aXZlKTtcbiAgICB9LFxuICAgIG9uUGF1c2VDaGFuZ2U6IChwYXVzZWQpID0+IHtcbiAgICAgIHZlcm9uYVNjZW5lLnNldFBhdXNlZChwYXVzZWQpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHZlcm9uYVNjZW5lLmJpbmRFeHRlcm5hbChhdWRpbywge1xuICAgIG9uU2NyZWVuQ2hhbmdlOiAoc2NyZWVuKSA9PiBvdmVybGF5LnNldFNjcmVlbihzY3JlZW4pLFxuICAgIG9uVGVsZW1ldHJ5VXBkYXRlOiAoc25hcCkgPT4gb3ZlcmxheS51cGRhdGVUZWxlbWV0cnkoc25hcCksXG4gICAgb25UcmlnZ2VyQ29uY2VwdDogKGNvbmNlcHRJZCkgPT4gb3ZlcmxheS50cmlnZ2VyQ29uY2VwdElmTmV3KGNvbmNlcHRJZCksXG4gICAgb25Ub2FzdDogKG1zZykgPT4gb3ZlcmxheS5zaG93VG9hc3QobXNnKSxcbiAgICBvblJ1bkZpbmlzaGVkOiAodGVsZW1ldHJ5KSA9PiBvdmVybGF5LmhhbmRsZVJ1bkZpbmlzaGVkKHRlbGVtZXRyeSksXG4gICAgb25BaW1DaGFuZ2VkOiAoYW5nbGVEZWcsIHBvd2VyTXMpID0+IG92ZXJsYXkuc3luY0FpbVNsaWRlcnMoYW5nbGVEZWcsIHBvd2VyTXMpLFxuICB9KTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDkxMzIxJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbdmVyb25hU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB2ZXJvbmFTY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gIH0pO1xuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgdmVyb25hU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgfSk7XG5cbiAgLy8gUGVyaW9kaWMgJiB0YWItY2xvc2UgYXV0by1zYXZlXG4gIGF0dGFjaEF1dG9TYXZlKCgpID0+IHNhdmVEYXRhKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gdmVyb25hU2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICB2ZXJvbmFTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHZlcm9uYVNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHZlcm9uYVNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydE1pc3Npb24obWlzc2lvbklkOiBudW1iZXIpIHtcbiAgICAgIHZlcm9uYVNjZW5lLnN0YXJ0TWlzc2lvbihtaXNzaW9uSWQpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQ0xJRkZfSEVJR0hUX0tNLFxuICBNSVJBTkRBX0dSQVZJVFlfTVMyLFxuICBNSVNTSU9OUyxcbiAgVElNRV9TQ0FMRSxcbn0gZnJvbSAnLi4vZGF0YS9taXNzaW9ucyc7XG5pbXBvcnQgdHlwZSB7XG4gIEV2aWRlbmNlTm9kZURlZixcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1pc3Npb25Db25maWcsXG4gIFJ1blRlbGVtZXRyeSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBTdXJ2ZXlBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuXG5jb25zdCBSSU1fWSA9IDI0MDtcbmNvbnN0IFBYX1BFUl9LTSA9IDIwMDsgLy8gMjAga20gPSA0MDAwIHB4XG5jb25zdCBQWF9QRVJfTUVURVIgPSBQWF9QRVJfS00gLyAxMDAwOyAvLyAwLjIgcHgvbVxuY29uc3QgRkxPT1JfWSA9IFJJTV9ZICsgQ0xJRkZfSEVJR0hUX0tNICogUFhfUEVSX0tNOyAvLyA0MjQwXG5jb25zdCBDTElGRl9FREdFX1ggPSAyMTU7XG5jb25zdCBDT1JSSURPUl9NSU5fWCA9IDI0ODtcbmNvbnN0IENPUlJJRE9SX01BWF9YID0gNzYwO1xuXG5pbnRlcmZhY2UgQWN0aXZlQmVhY29uIHtcbiAgZGVmOiBFdmlkZW5jZU5vZGVEZWY7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHNjYW5uZWQ6IGJvb2xlYW47XG4gIHdvcmxkWDogbnVtYmVyO1xuICB3b3JsZFk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFjdGl2ZVNocmFwbmVsIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGluZ1dhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ3J5b1ZlbnQge1xuICB5OiBudW1iZXI7XG4gIHdpZHRoOiBudW1iZXI7XG4gIHB1c2hWeDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25TY3JlZW5DaGFuZ2U6IChzY3JlZW46IEdhbWVTY3JlZW4pID0+IHZvaWQ7XG4gIG9uVGVsZW1ldHJ5VXBkYXRlOiAoc25hcDoge1xuICAgIG1pc3Npb25JZDogbnVtYmVyO1xuICAgIGRlcHRoS206IG51bWJlcjtcbiAgICBzaW1Ecm9wU2Vjb25kczogbnVtYmVyO1xuICAgIHZlbG9jaXR5TXM6IG51bWJlcjtcbiAgICBiZWFjb25zU2Nhbm5lZDogbnVtYmVyO1xuICAgIGJlYWNvbnNUb3RhbDogbnVtYmVyO1xuICAgIHNoaWVsZHM6IG51bWJlcjtcbiAgfSkgPT4gdm9pZDtcbiAgb25UcmlnZ2VyQ29uY2VwdDogKGNvbmNlcHRJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvblRvYXN0OiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uUnVuRmluaXNoZWQ6ICh0ZWxlbWV0cnk6IFJ1blRlbGVtZXRyeSkgPT4gdm9pZDtcbiAgb25BaW1DaGFuZ2VkOiAoYW5nbGVEZWc6IG51bWJlciwgcG93ZXJNczogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgVmVyb25hU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogU3VydmV5QXVkaW87XG4gIHByaXZhdGUgY2IhOiBTY2VuZUNhbGxiYWNrcztcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgY3VycmVudE1pc3Npb246IE1pc3Npb25Db25maWcgPSBNSVNTSU9OU1swXTtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNsaWZmR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyYWlsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFpbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnZW9sb2dpc3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJvYmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYWx0RmxvYXRpbmdUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZGVwdGhMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIGJlYWNvbnM6IEFjdGl2ZUJlYWNvbltdID0gW107XG4gIHByaXZhdGUgc2hyYXBuZWw6IEFjdGl2ZVNocmFwbmVsW10gPSBbXTtcbiAgcHJpdmF0ZSBwaW5nV2F2ZXM6IFBpbmdXYXZlW10gPSBbXTtcbiAgcHJpdmF0ZSBjcnlvVmVudHM6IENyeW9WZW50W10gPSBbXTtcbiAgcHJpdmF0ZSB0cmFpbFBvaW50czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgc3BlZWQ6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIGR1c3RQYXJ0aWNsZXM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZ5OiBudW1iZXI7IHNpemU6IG51bWJlcjsgYWxwaGE6IG51bWJlciB9PiA9IFtdO1xuXG4gIC8vIEFpbWluZyAmIFBoeXNpY3Mgc3RhdGVcbiAgcHJpdmF0ZSBsYXVuY2hBbmdsZURlZyA9IC0xMDtcbiAgcHJpdmF0ZSBsYXVuY2hQb3dlck1zID0gMzI7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICBwcml2YXRlIHByb2JlWCA9IENMSUZGX0VER0VfWCArIDI2O1xuICBwcml2YXRlIHByb2JlWSA9IFJJTV9ZIC0gMjY7XG4gIHByaXZhdGUgdnhNcyA9IDA7XG4gIHByaXZhdGUgdnlNcyA9IDA7XG4gIHByaXZhdGUgc2ltRHJvcFNlY29uZHMgPSAwO1xuICBwcml2YXRlIG1heERlcHRoS20gPSAwO1xuICBwcml2YXRlIHBlYWtWZWxvY2l0eU1zID0gMDtcbiAgcHJpdmF0ZSBzaGllbGRzID0gMztcbiAgcHJpdmF0ZSBzaHJhcG5lbEhpdHMgPSAwO1xuICBwcml2YXRlIGludnVsblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaHJhcG5lbFNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHBpbmdDb29sZG93biA9IDA7XG4gIHByaXZhdGUgdGl0bGVUaW1lID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIGxlZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcmlnaHQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdXA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZG93bjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgdG91Y2hTdGVlckxlZnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0b3VjaFN0ZWVyUmlnaHQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhY3RpdmVQb2ludGVyU3RlZXJYOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIC8vIENvbmNlcHQgbWlsZXN0b25lIGZsYWdzIHBlciBydW5cbiAgcHJpdmF0ZSB0cmlnZ2VyZWREZXB0aENvbmNlcHQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0cmlnZ2VyZWRDaGV2cm9uQ29uY2VwdCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVmVyb25hU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRFeHRlcm5hbChhdWRpbzogU3VydmV5QXVkaW8sIGNhbGxiYWNrczogU2NlbmVDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWlyYW5kYV9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL21pcmFuZGFfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2VvbG9naXN0JywgJ2Fzc2V0cy9zcHJpdGVzL2dlb2xvZ2lzdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb2JlJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb2JlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaWNlX3NocmFwbmVsJywgJ2Fzc2V0cy9zcHJpdGVzL2ljZV9zaHJhcG5lbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2V2aWRlbmNlX2JlYWNvbicsICdhc3NldHMvc3ByaXRlcy9ldmlkZW5jZV9iZWFjb24ucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXRSdW50aW1lU3RhdGUoKTtcblxuICAgIC8vIEJhY2tncm91bmQgZml4ZWQgdG8gY2FtZXJhXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21pcmFuZGFfc2t5Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBXb3JsZCBjYW1lcmEgYm91bmRzIChhbGxvdyBzbGlnaHQgbmVnYXRpdmUgdG9wIG1hcmdpbiBmb3IgcG9ydHJhaXQgcGhvbmUgSFVEIGNsZWFyYW5jZSlcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgLTE2MCwgMTIwMCwgRkxPT1JfWSArIDQyMCk7XG5cbiAgICAvLyBHcmFwaGljcyBsYXllcnNcbiAgICB0aGlzLmNsaWZmR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmRyYXdWZXJvbmFSdXBlc0NsaWZmKCk7XG5cbiAgICAvLyBHZW9sb2dpc3QgJiBsYXVuY2ggcGFkIG9uIHRoZSAwLjAga20gY2xpZmYgcmltXG4gICAgdGhpcy5nZW9sb2dpc3QgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKENMSUZGX0VER0VfWCAtIDY4LCBSSU1fWSArIDIsICdnZW9sb2dpc3QnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0U2NhbGUoMC40MilcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIHRoaXMuYWltR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnRyYWlsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcblxuICAgIC8vIFN1cnZleSBwcm9iZVxuICAgIHRoaXMucHJvYmUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSwgJ3Byb2JlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0U2NhbGUoMC4yNClcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMuYWx0RmxvYXRpbmdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMucHJvYmVYICsgNDIsIHRoaXMucHJvYmVZIC0gMTIsICcwLjAga20nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdlZThmYScsXG4gICAgICAgIHN0cm9rZTogJyMwNzEzMjEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIC8vIEFtYmllbnQgaWNlIGR1c3QgcGFydGljbGVzIGluIHNjcmVlbiBzcGFjZVxuICAgIHRoaXMuZHVzdFBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgdGhpcy5kdXN0UGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogMTQwMCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIDkwMCxcbiAgICAgICAgdnk6IDEyICsgTWF0aC5yYW5kb20oKSAqIDI0LFxuICAgICAgICBzaXplOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMixcbiAgICAgICAgYWxwaGE6IDAuMiArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gS2V5Ym9hcmQgYmluZGluZ3NcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBsZWZ0OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTEVGVCksXG4gICAgICAgIHJpZ2h0OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUklHSFQpLFxuICAgICAgICB1cDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlVQKSxcbiAgICAgICAgZG93bjogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkRPV04pLFxuICAgICAgICBhOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIGQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgc3BhY2U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIGVudGVyOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyIGludGVyYWN0aW9uIGZvciBzbGluZ3Nob3QgYWltaW5nIG9yIGRpcmVjdCBzdGVlcmluZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2FpbWluZycpIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nQWltID0gdHJ1ZTtcbiAgICAgICAgdGhpcy51cGRhdGVBaW1Gcm9tUG9pbnRlcihwb2ludGVyKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdmYWxsaW5nJykge1xuICAgICAgICB0aGlzLmFjdGl2ZVBvaW50ZXJTdGVlclggPSBwb2ludGVyLndvcmxkWDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2FpbWluZycgJiYgdGhpcy5pc0RyYWdnaW5nQWltICYmIHBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIHRoaXMudXBkYXRlQWltRnJvbVBvaW50ZXIocG9pbnRlcik7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZmFsbGluZycgJiYgcG9pbnRlci5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5hY3RpdmVQb2ludGVyU3RlZXJYID0gcG9pbnRlci53b3JsZFg7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICAgIHRoaXMuYWN0aXZlUG9pbnRlclN0ZWVyWCA9IG51bGw7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0Vmlld3BvcnQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRWaWV3cG9ydChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU3RhcnQgaW4gdGl0bGUgc2hvd2Nhc2Ugdmlld1xuICAgIHRoaXMuc2V0U2NyZWVuKCd0aXRsZScpO1xuICAgIHRoaXMucG9zaXRpb25DYW1lcmFGb3JSaW0oKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRSdW50aW1lU3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZWFjb25zID0gW107XG4gICAgdGhpcy5zaHJhcG5lbCA9IFtdO1xuICAgIHRoaXMucGluZ1dhdmVzID0gW107XG4gICAgdGhpcy5jcnlvVmVudHMgPSBbXTtcbiAgICB0aGlzLnRyYWlsUG9pbnRzID0gW107XG4gICAgdGhpcy5kZXB0aExhYmVscyA9IFtdO1xuICAgIHRoaXMuaXNEcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICAgIHRoaXMudG91Y2hTdGVlckxlZnQgPSBmYWxzZTtcbiAgICB0aGlzLnRvdWNoU3RlZXJSaWdodCA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlUG9pbnRlclN0ZWVyWCA9IG51bGw7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmludnVsblRpbWVyID0gMDtcbiAgICB0aGlzLnBpbmdDb29sZG93biA9IDA7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFZpZXdwb3J0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UgfHwgIXRoaXMuY2FtZXJhcz8ubWFpbikgcmV0dXJuO1xuICAgIGNvbnN0IHNjYWxlWCA9IHdpZHRoIC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgIGNvbnN0IHNjYWxlWSA9IGhlaWdodCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgY29uc3QgY292ZXJTY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSAqIDEuMDQ7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUpLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuXG4gICAgLy8gQWRqdXN0IHpvb20gZ3JhY2VmdWxseSBvbiBwb3J0cmFpdCBwaG9uZXMgc28gdGhlIGNsaWZmICYgY29ycmlkb3IgYm90aCByZW1haW4gY2xlYXJseSB2aXNpYmxlXG4gICAgY29uc3QgaXNOYXJyb3cgPSB3aWR0aCA8IDU2MDtcbiAgICBjb25zdCB6b29tID0gaXNOYXJyb3cgPyBNYXRoLm1heCgwLjYyLCB3aWR0aCAvIDY0MCkgOiBNYXRoLm1pbigxLjA4LCBNYXRoLm1heCgwLjgyLCB3aWR0aCAvIDExMjApKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKHpvb20pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VmVyb25hUnVwZXNDbGlmZigpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5jbGlmZkdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy5kZXB0aExhYmVscykgbGJsLmRlc3Ryb3koKTtcbiAgICB0aGlzLmRlcHRoTGFiZWxzID0gW107XG5cbiAgICAvLyAxLiBNYWluIGRlZXAgc2xhdGUtYmx1ZSBjbGlmZiBzaWxob3VldHRlIGFsb25nIHRoZSBsZWZ0IHdhbGxcbiAgICBnLmZpbGxTdHlsZSgweDBkMWUzMywgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygwLCBSSU1fWSk7XG4gICAgZy5saW5lVG8oQ0xJRkZfRURHRV9YLCBSSU1fWSk7XG5cbiAgICAvLyBKYWdnZWQgZHJhbWF0aWMgdmVydGljYWwgZmFjZSBmcm9tIFJJTV9ZIHRvIEZMT09SX1lcbiAgICBjb25zdCBlZGdlUG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW3sgeDogQ0xJRkZfRURHRV9YLCB5OiBSSU1fWSB9XTtcbiAgICBjb25zdCBzZWdtZW50cyA9IDUyO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IHNlZ21lbnRzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc2VnbWVudHM7XG4gICAgICBjb25zdCB5ID0gUklNX1kgKyB0ICogKEZMT09SX1kgLSBSSU1fWSk7XG4gICAgICBjb25zdCB6aWcgPSBNYXRoLnNpbihpICogMS45KSAqIDE4ICsgTWF0aC5jb3MoaSAqIDAuNykgKiAxMDtcbiAgICAgIGNvbnN0IHggPSBDTElGRl9FREdFX1ggLSAxMCArIHppZyAtICh0ID4gMC45ID8gKHQgLSAwLjkpICogNjAgOiAwKTtcbiAgICAgIGVkZ2VQb2ludHMucHVzaCh7IHgsIHkgfSk7XG4gICAgICBnLmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgZy5saW5lVG8oMCwgRkxPT1JfWSArIDI2MCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyAyLiBHZW9tZXRyaWMgaWN5LXRlYWwgJiBwYWxlLWN5YW4gQ0hFVlJPTiBnZW9sb2dpY2FsIHN0cmF0YSBiYW5kcyBlbWJlZGRlZCBpbiB0aGUgY2xpZmZcbiAgICBjb25zdCBzdHJhdGFDb2xvcnMgPSBbMHgxNDMzNGQsIDB4MWI0OTY4LCAweDEwMjg0MCwgMHgyMjVkODJdO1xuICAgIGZvciAobGV0IGJhbmQgPSAwOyBiYW5kIDwgMjg7IGJhbmQrKykge1xuICAgICAgY29uc3QgeVRvcCA9IFJJTV9ZICsgNjAgKyBiYW5kICogMTQyO1xuICAgICAgY29uc3QgY29sID0gc3RyYXRhQ29sb3JzW2JhbmQgJSBzdHJhdGFDb2xvcnMubGVuZ3RoXTtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbCwgMC44NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oMCwgeVRvcCk7XG4gICAgICBnLmxpbmVUbyg5NSwgeVRvcCArIDQ2KTsgLy8gY2hldnJvbiBWIGFwZXhcbiAgICAgIGcubGluZVRvKENMSUZGX0VER0VfWCAtIDE4LCB5VG9wIC0gNik7XG4gICAgICBnLmxpbmVUbyhDTElGRl9FREdFX1ggLSAxOCwgeVRvcCArIDUyKTtcbiAgICAgIGcubGluZVRvKDk1LCB5VG9wICsgMTA0KTtcbiAgICAgIGcubGluZVRvKDAsIHlUb3AgKyA1OCk7XG4gICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgZy5maWxsUGF0aCgpO1xuXG4gICAgICAvLyBDcmlzcCBwYWxlIGN5YW4gZmF1bHQgaGlnaGxpZ2h0IGxpbmUgYWxvbmcgZXZlcnkgc2Vjb25kIGNoZXZyb25cbiAgICAgIGlmIChiYW5kICUgMiA9PT0gMCkge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDdlZThmYSwgMC4zMik7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKDAsIHlUb3AgKyAyKTtcbiAgICAgICAgZy5saW5lVG8oOTUsIHlUb3AgKyA0OCk7XG4gICAgICAgIGcubGluZVRvKENMSUZGX0VER0VfWCAtIDIwLCB5VG9wIC0gNCk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFJpbSB0b3AgaWNlIHNoZWxmICYgYnJpZ2h0IGN5YW4gZWRnZSBoaWdobGlnaHRcbiAgICBnLmxpbmVTdHlsZSg0LCAweDdlZThmYSwgMC44NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygwLCBSSU1fWSk7XG4gICAgZm9yIChjb25zdCBwdCBvZiBlZGdlUG9pbnRzKSB7XG4gICAgICBnLmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyA0LiBMYXVuY2ggdHJpcG9kIHN0YXRpb24gb24gY2xpZmYgcmltXG4gICAgZy5saW5lU3R5bGUoMywgMHg5ZWM1ZGYsIDEpO1xuICAgIGcuc3Ryb2tlTGluZVNoYXBlKG5ldyBQaGFzZXIuR2VvbS5MaW5lKENMSUZGX0VER0VfWCAtIDMwLCBSSU1fWSwgQ0xJRkZfRURHRV9YIC0gMTQsIFJJTV9ZIC0gMjYpKTtcbiAgICBnLnN0cm9rZUxpbmVTaGFwZShuZXcgUGhhc2VyLkdlb20uTGluZShDTElGRl9FREdFX1ggLSAyLCBSSU1fWSwgQ0xJRkZfRURHRV9YIC0gMTQsIFJJTV9ZIC0gMjYpKTtcbiAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKENMSUZGX0VER0VfWCAtIDE0LCBSSU1fWSAtIDI4LCA1KTtcblxuICAgIC8vIDUuIERpc3RhbnQgYmFja2dyb3VuZCBjbGlmZiBzaWxob3VldHRlcyBvbiB0aGUgZmFyIHJpZ2h0IChkZXB0aCBwYXJhbGxheCBmZWVsKVxuICAgIGcuZmlsbFN0eWxlKDB4MGMxYjJlLCAwLjU1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDkyMCwgRkxPT1JfWSArIDI2MCk7XG4gICAgZy5saW5lVG8oOTIwLCBSSU1fWSArIDQ4MCk7XG4gICAgZy5saW5lVG8oMTAxMCwgUklNX1kgKyAzNDApO1xuICAgIGcubGluZVRvKDExMTAsIFJJTV9ZICsgNTIwKTtcbiAgICBnLmxpbmVUbygxMjAwLCBSSU1fWSArIDI4MCk7XG4gICAgZy5saW5lVG8oMTIwMCwgRkxPT1JfWSArIDI2MCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyA2LiBDYW55b24gRmxvb3IgYXQgMjAuMCBrbVxuICAgIGcuZmlsbFN0eWxlKDB4MTEyNzQwLCAxKTtcbiAgICBnLmZpbGxSZWN0KDAsIEZMT09SX1ksIDEyMDAsIDI2MCk7XG4gICAgLy8gQ2hldnJvbiBpY2UgZmxvb3IgZmFjZXRzXG4gICAgZy5maWxsU3R5bGUoMHgxYzQ1NjYsIDAuOSk7XG4gICAgZm9yIChsZXQgZnggPSAxNjA7IGZ4IDwgMTA2MDsgZnggKz0gMTQwKSB7XG4gICAgICBnLmZpbGxUcmlhbmdsZShmeCwgRkxPT1JfWSwgZnggKyA3MCwgRkxPT1JfWSArIDM4LCBmeCArIDE0MCwgRkxPT1JfWSk7XG4gICAgfVxuICAgIGcubGluZVN0eWxlKDQsIDB4MzRkMzk5LCAwLjk1KTtcbiAgICBnLnN0cm9rZUxpbmVTaGFwZShuZXcgUGhhc2VyLkdlb20uTGluZShDTElGRl9FREdFX1ggLSAyMCwgRkxPT1JfWSwgOTIwLCBGTE9PUl9ZKSk7XG5cbiAgICAvLyBMYW5kaW5nIHRhcmdldCBiZWFjb24gc3RyaXAgb24gdGhlIDIwLWttIGZsb29yXG4gICAgZy5maWxsU3R5bGUoMHgzNGQzOTksIDAuMTYpO1xuICAgIGcuZmlsbFJlY3QoMjQwLCBGTE9PUl9ZIC0gMTQsIDU0MCwgMTQpO1xuXG4gICAgLy8gNy4gRGVwdGggcnVsZXIgbWFya2luZ3MgZXZlcnkgMi4wIGttXG4gICAgZm9yIChsZXQga20gPSAwOyBrbSA8PSAyMDsga20gKz0gMikge1xuICAgICAgY29uc3QgeSA9IFJJTV9ZICsga20gKiBQWF9QRVJfS007XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDdlZThmYSwga20gPT09IDIwID8gMC45NSA6IDAuNDUpO1xuICAgICAgZy5zdHJva2VMaW5lU2hhcGUobmV3IFBoYXNlci5HZW9tLkxpbmUoQ0xJRkZfRURHRV9YIC0gMzgsIHksIENMSUZGX0VER0VfWCAtIDgsIHkpKTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KFxuICAgICAgICAgIENMSUZGX0VER0VfWCAtIDQ2LFxuICAgICAgICAgIGttID09PSAwID8geSArIDE4IDogeSxcbiAgICAgICAgICBrbSA9PT0gMCA/ICcwLjAga20gUklNJyA6IGttID09PSAyMCA/ICcyMC4wIGttIEZMT09SJyA6IGAke2ttfS4wIGttYCxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZToga20gPT09IDAgfHwga20gPT09IDIwID8gJzEzcHgnIDogJzEycHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjoga20gPT09IDIwID8gJyMzNGQzOTknIDogJyM5ZWM1ZGYnLFxuICAgICAgICAgIH0sXG4gICAgICAgIClcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg0KTtcbiAgICAgIHRoaXMuZGVwdGhMYWJlbHMucHVzaCh0eHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24obWlzc2lvbklkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmb3VuZCA9IE1JU1NJT05TLmZpbmQoKG0pID0+IG0uaWQgPT09IG1pc3Npb25JZCkgPz8gTUlTU0lPTlNbMF07XG4gICAgdGhpcy5jdXJyZW50TWlzc2lvbiA9IGZvdW5kO1xuXG4gICAgLy8gQ2xlYXIgcHJldmlvdXMgcnVuIGVudGl0aWVzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmVhY29ucykge1xuICAgICAgYi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgYi5yaW5nLmRlc3Ryb3koKTtcbiAgICAgIGIubGFiZWwuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmJlYWNvbnMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaHJhcG5lbCkge1xuICAgICAgcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnNocmFwbmVsID0gW107XG4gICAgdGhpcy5waW5nV2F2ZXMgPSBbXTtcbiAgICB0aGlzLnRyYWlsUG9pbnRzID0gW107XG4gICAgdGhpcy5jcnlvVmVudHMgPSBbXTtcblxuICAgIC8vIFNwYXduIG1pc3Npb24gZXZpZGVuY2UgYmVhY29ucyBhbG9uZyB0aGUgY2xpZmZcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgZm91bmQuZXZpZGVuY2VOb2Rlcykge1xuICAgICAgY29uc3Qgd3ggPSBDTElGRl9FREdFX1ggKyBub2RlLm9mZnNldFg7XG4gICAgICBjb25zdCB3eSA9IFJJTV9ZICsgbm9kZS5kZXB0aEttICogUFhfUEVSX0tNO1xuICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh3eCwgd3ksIDQ0LCAweGZiYmYyNCwgMC4xKS5zZXRTdHJva2VTdHlsZSgyLCAweGZiYmYyNCwgMC42NSkuc2V0RGVwdGgoNSk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh3eCwgd3ksICdldmlkZW5jZV9iZWFjb24nKS5zZXRTY2FsZSgwLjI0KS5zZXREZXB0aCg2KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQod3ggKyAzOCwgd3ksIGAke25vZGUubGFiZWx9XFxuKCR7bm9kZS5kZXB0aEttLnRvRml4ZWQoMSl9IGttKWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgICAgIHN0cm9rZTogJyMwODE1MjYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg2KTtcbiAgICAgIHRoaXMuYmVhY29ucy5wdXNoKHtcbiAgICAgICAgZGVmOiBub2RlLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHJpbmcsXG4gICAgICAgIGxhYmVsLFxuICAgICAgICBzY2FubmVkOiBmYWxzZSxcbiAgICAgICAgd29ybGRYOiB3eCxcbiAgICAgICAgd29ybGRZOiB3eSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIE9wdGlvbmFsIGNyeW8tdmVudHMgZm9yIE1pc3Npb24gM1xuICAgIGlmIChmb3VuZC5oYXNDcnlvVmVudHMpIHtcbiAgICAgIGNvbnN0IHZlbnREZXB0aHMgPSBbNS4yLCA5LjYsIDEzLjgsIDE2LjVdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB2ZW50RGVwdGhzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHRoaXMuY3J5b1ZlbnRzLnB1c2goe1xuICAgICAgICAgIHk6IFJJTV9ZICsgdmVudERlcHRoc1tpXSAqIFBYX1BFUl9LTSxcbiAgICAgICAgICB3aWR0aDogMzgwLFxuICAgICAgICAgIHB1c2hWeDogaSAlIDIgPT09IDAgPyAxMTUgOiAtODUsXG4gICAgICAgICAgcGhhc2U6IGkgKiAxLjQsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlc2V0IHByb2JlICYgdGVsZW1ldHJ5XG4gICAgdGhpcy5wcm9iZVggPSBDTElGRl9FREdFX1ggKyAyNjtcbiAgICB0aGlzLnByb2JlWSA9IFJJTV9ZIC0gMjY7XG4gICAgdGhpcy52eE1zID0gMDtcbiAgICB0aGlzLnZ5TXMgPSAwO1xuICAgIHRoaXMuc2ltRHJvcFNlY29uZHMgPSAwO1xuICAgIHRoaXMubWF4RGVwdGhLbSA9IDA7XG4gICAgdGhpcy5wZWFrVmVsb2NpdHlNcyA9IDA7XG4gICAgdGhpcy5zaGllbGRzID0gMztcbiAgICB0aGlzLnNocmFwbmVsSGl0cyA9IDA7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDA7XG4gICAgdGhpcy5zaHJhcG5lbFNwYXduVGltZXIgPSAwLjg7XG4gICAgdGhpcy5waW5nQ29vbGRvd24gPSAwO1xuICAgIHRoaXMudHJpZ2dlcmVkRGVwdGhDb25jZXB0ID0gZmFsc2U7XG4gICAgdGhpcy50cmlnZ2VyZWRDaGV2cm9uQ29uY2VwdCA9IGZhbHNlO1xuXG4gICAgdGhpcy5wcm9iZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSlcbiAgICAgIC5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5EZWdUb1JhZCh0aGlzLmxhdW5jaEFuZ2xlRGVnKSlcbiAgICAgIC5jbGVhclRpbnQoKVxuICAgICAgLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuXG4gICAgdGhpcy5zZXRTY3JlZW4oJ2FpbWluZycpO1xuICAgIHRoaXMucG9zaXRpb25DYW1lcmFGb3JSaW0oKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW4oc2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBzY3JlZW47XG4gICAgdGhpcy5jYj8ub25TY3JlZW5DaGFuZ2Uoc2NyZWVuKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBaW0oYW5nbGVEZWc6IG51bWJlciwgcG93ZXJNczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sYXVuY2hBbmdsZURlZyA9IFBoYXNlci5NYXRoLkNsYW1wKGFuZ2xlRGVnLCAtMzUsIDMwKTtcbiAgICB0aGlzLmxhdW5jaFBvd2VyTXMgPSBQaGFzZXIuTWF0aC5DbGFtcChwb3dlck1zLCAxNSwgNjApO1xuICB9XG5cbiAgcHVibGljIHNldFRvdWNoU3RlZXIoZGlyOiAnbGVmdCcgfCAncmlnaHQnLCBhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoZGlyID09PSAnbGVmdCcpIHRoaXMudG91Y2hTdGVlckxlZnQgPSBhY3RpdmU7XG4gICAgaWYgKGRpciA9PT0gJ3JpZ2h0JykgdGhpcy50b3VjaFN0ZWVyUmlnaHQgPSBhY3RpdmU7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoUHJvYmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnYWltaW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHRoaXMubGF1bmNoQW5nbGVEZWcpO1xuICAgIHRoaXMudnhNcyA9IE1hdGguY29zKHJhZCkgKiB0aGlzLmxhdW5jaFBvd2VyTXM7XG4gICAgdGhpcy52eU1zID0gTWF0aC5zaW4ocmFkKSAqIHRoaXMubGF1bmNoUG93ZXJNcztcbiAgICB0aGlzLnRyYWlsUG9pbnRzID0gW3sgeDogdGhpcy5wcm9iZVgsIHk6IHRoaXMucHJvYmVZLCBzcGVlZDogdGhpcy5sYXVuY2hQb3dlck1zIH1dO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2xhdW5jaCcsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ2ZhbGxpbmcnKTtcbiAgICB0aGlzLmNiPy5vblRyaWdnZXJDb25jZXB0KCdsb3dfZ3Jhdml0eScpO1xuICB9XG5cbiAgcHVibGljIGZpcmVMYXNlclBpbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnZmFsbGluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5waW5nQ29vbGRvd24gPiAwKSByZXR1cm47XG4gICAgdGhpcy5waW5nQ29vbGRvd24gPSAwLjU1O1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3BpbmcnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICB0aGlzLnBpbmdXYXZlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMucHJvYmVYLFxuICAgICAgeTogdGhpcy5wcm9iZVksXG4gICAgICByYWRpdXM6IDE4LFxuICAgICAgbWF4UmFkaXVzOiAyMTAsXG4gICAgICBhbHBoYTogMC45NSxcbiAgICB9KTtcblxuICAgIC8vIENoZWNrIG5lYXJieSBiZWFjb25zIHdpdGhpbiAxOTUgcHhcbiAgICBsZXQgc2Nhbm5lZEFueSA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYWNvbnMpIHtcbiAgICAgIGlmIChiLnNjYW5uZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9iZVgsIHRoaXMucHJvYmVZLCBiLndvcmxkWCwgYi53b3JsZFkpO1xuICAgICAgaWYgKGRpc3QgPD0gMTk1KSB7XG4gICAgICAgIHRoaXMuc2NhbkJlYWNvbihiKTtcbiAgICAgICAgc2Nhbm5lZEFueSA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghc2Nhbm5lZEFueSkge1xuICAgICAgY29uc3QgcmVtS20gPSBNYXRoLm1heCgwLCBDTElGRl9IRUlHSFRfS00gLSB0aGlzLmdldEN1cnJlbnREZXB0aEttKCkpO1xuICAgICAgdGhpcy5jYj8ub25Ub2FzdChgTGFzZXIgQWx0aW1ldGVyIFBpbmc6ICR7cmVtS20udG9GaXhlZCgyKX0ga20gdG8gY2FueW9uIGZsb29yYCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzY2FuQmVhY29uKGI6IEFjdGl2ZUJlYWNvbik6IHZvaWQge1xuICAgIGIuc2Nhbm5lZCA9IHRydWU7XG4gICAgYi5zcHJpdGUuc2V0VGludCgweDM0ZDM5OSk7XG4gICAgYi5yaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4MzRkMzk5LCAwLjkpLnNldEZpbGxTdHlsZSgweDM0ZDM5OSwgMC4yMik7XG4gICAgYi5sYWJlbC5zZXRDb2xvcignIzZlZTdiNycpLnNldFRleHQoYFx1MjcxMyAke2IuZGVmLmxhYmVsfWApO1xuICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NvbGxlY3QnLCB7IHZvbHVtZTogMC43IH0pO1xuICAgIHRoaXMuY2I/Lm9uVG9hc3QoYFNjYW5uZWQ6ICR7Yi5kZWYubGFiZWx9IFx1MjAxNCAke2IuZGVmLmNsdWVUZXh0fWApO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTUpO1xuXG4gICAgaWYgKCF0aGlzLnRyaWdnZXJlZENoZXZyb25Db25jZXB0KSB7XG4gICAgICB0aGlzLnRyaWdnZXJlZENoZXZyb25Db25jZXB0ID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2I/Lm9uVHJpZ2dlckNvbmNlcHQoJ2Nvcm9uYWVfY2hldnJvbnMnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFpbUZyb21Qb2ludGVyKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSBNYXRoLm1heCgyMCwgcG9pbnRlci53b3JsZFggLSB0aGlzLnByb2JlWCk7XG4gICAgY29uc3QgZHkgPSBwb2ludGVyLndvcmxkWSAtIHRoaXMucHJvYmVZO1xuICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguQ2xhbXAoUGhhc2VyLk1hdGguUmFkVG9EZWcoTWF0aC5hdGFuMihkeSwgZHgpKSwgLTM1LCAzMCk7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBjb25zdCBwb3dlciA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoZGlzdCAqIDAuMjIpLCAxNSwgNjApO1xuICAgIHRoaXMubGF1bmNoQW5nbGVEZWcgPSBNYXRoLnJvdW5kKGFuZ2xlKTtcbiAgICB0aGlzLmxhdW5jaFBvd2VyTXMgPSBwb3dlcjtcbiAgICB0aGlzLmNiPy5vbkFpbUNoYW5nZWQodGhpcy5sYXVuY2hBbmdsZURlZywgdGhpcy5sYXVuY2hQb3dlck1zKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25DYW1lcmFGb3JSaW0oKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3QgdGFyZ2V0WCA9IDM2MCAtIGNhbS53aWR0aCAvICgyICogY2FtLnpvb20pO1xuICAgIGNhbS5zY3JvbGxYID0gTWF0aC5tYXgoMCwgdGFyZ2V0WCk7XG4gICAgY2FtLnNjcm9sbFkgPSBjYW0ud2lkdGggPCA1NjAgPyAtMTIwIDogMDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0UmVhbCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdFJlYWwpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0UmVhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGR0UmVhbCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy50aXRsZVRpbWUgKz0gZHRSZWFsO1xuXG4gICAgLy8gR2VudGxlIGFtYmllbnQgZHVzdCBhbHdheXMgZHJpZnRzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuZHVzdFBhcnRpY2xlcykge1xuICAgICAgcC55ICs9IHAudnkgKiBkdFJlYWw7XG4gICAgICBpZiAocC55ID4gOTIwKSB7XG4gICAgICAgIHAueSA9IC0xMDtcbiAgICAgICAgcC54ID0gTWF0aC5yYW5kb20oKSAqIDE0MDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnByb2JlLnNldFBvc2l0aW9uKENMSUZGX0VER0VfWCArIDI2LCBSSU1fWSAtIDI2ICsgTWF0aC5zaW4odGhpcy50aXRsZVRpbWUgKiAyLjIpICogNSk7XG4gICAgICB0aGlzLnByb2JlLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMudGl0bGVUaW1lICogMS4zKSAqIDAuMDYpO1xuICAgICAgdGhpcy5hbHRGbG9hdGluZ1RleHQuc2V0UG9zaXRpb24odGhpcy5wcm9iZS54ICsgMzYsIHRoaXMucHJvYmUueSAtIDEyKS5zZXRUZXh0KCcyMC4wIGttIERST1AnKTtcbiAgICAgIHRoaXMucmVuZGVyVmlzdWFsRWZmZWN0cygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5yZW5kZXJWaXN1YWxFZmZlY3RzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnYWltaW5nJykge1xuICAgICAgdGhpcy5oYW5kbGVBaW1LZXlib2FyZChkdFJlYWwpO1xuICAgICAgdGhpcy5wcm9iZS5zZXRQb3NpdGlvbih0aGlzLnByb2JlWCwgdGhpcy5wcm9iZVkpO1xuICAgICAgdGhpcy5wcm9iZS5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5EZWdUb1JhZCh0aGlzLmxhdW5jaEFuZ2xlRGVnKSk7XG4gICAgICB0aGlzLmFsdEZsb2F0aW5nVGV4dC5zZXRQb3NpdGlvbih0aGlzLnByb2JlWCArIDM2LCB0aGlzLnByb2JlWSAtIDE0KS5zZXRUZXh0KCcwLjAga20gUklNJyk7XG4gICAgICB0aGlzLnJlbmRlckFpbVByZXZpZXcoKTtcbiAgICAgIHRoaXMucmVuZGVyVmlzdWFsRWZmZWN0cygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2ZhbGxpbmcnKSB7XG4gICAgICB0aGlzLmFpbUdmeC5jbGVhcigpO1xuICAgICAgdGhpcy5zdGVwRnJlZWZhbGwoZHRSZWFsKTtcbiAgICAgIHRoaXMucmVuZGVyVmlzdWFsRWZmZWN0cygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQWltS2V5Ym9hcmQoZHRSZWFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMua2V5cykgcmV0dXJuO1xuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG4gICAgaWYgKHRoaXMua2V5cy51cC5pc0Rvd24pIHtcbiAgICAgIHRoaXMubGF1bmNoQW5nbGVEZWcgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmxhdW5jaEFuZ2xlRGVnIC0gMzIgKiBkdFJlYWwsIC0zNSwgMzApO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLmtleXMuZG93bi5pc0Rvd24pIHtcbiAgICAgIHRoaXMubGF1bmNoQW5nbGVEZWcgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmxhdW5jaEFuZ2xlRGVnICsgMzIgKiBkdFJlYWwsIC0zNSwgMzApO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLmtleXMucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cy5kLmlzRG93bikge1xuICAgICAgdGhpcy5sYXVuY2hQb3dlck1zID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5sYXVuY2hQb3dlck1zICsgMjggKiBkdFJlYWwsIDE1LCA2MCk7XG4gICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHRoaXMua2V5cy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuYS5pc0Rvd24pIHtcbiAgICAgIHRoaXMubGF1bmNoUG93ZXJNcyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMubGF1bmNoUG93ZXJNcyAtIDI4ICogZHRSZWFsLCAxNSwgNjApO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICB0aGlzLmNiPy5vbkFpbUNoYW5nZWQoTWF0aC5yb3VuZCh0aGlzLmxhdW5jaEFuZ2xlRGVnKSwgTWF0aC5yb3VuZCh0aGlzLmxhdW5jaFBvd2VyTXMpKTtcbiAgICB9XG4gICAgaWYgKFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMuc3BhY2UpIHx8IFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMuZW50ZXIpKSB7XG4gICAgICB0aGlzLmxhdW5jaFByb2JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwRnJlZWZhbGwoZHRSZWFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdFNpbSA9IGR0UmVhbCAqIFRJTUVfU0NBTEU7XG4gICAgdGhpcy5zaW1Ecm9wU2Vjb25kcyArPSBkdFNpbTtcbiAgICBpZiAodGhpcy5waW5nQ29vbGRvd24gPiAwKSB0aGlzLnBpbmdDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMucGluZ0Nvb2xkb3duIC0gZHRSZWFsKTtcbiAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaW52dWxuVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmludnVsblRpbWVyIC0gZHRSZWFsKTtcbiAgICAgIGlmICh0aGlzLmludnVsblRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5wcm9iZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxLiBQaHlzaWNzOiBNaXJhbmRhIGxvdy1ncmF2aXR5IHZlcnRpY2FsIGFjY2VsZXJhdGlvbiAoMC4wNzkgbS9zXjIpXG4gICAgdGhpcy52eU1zICs9IE1JUkFOREFfR1JBVklUWV9NUzIgKiBkdFNpbTtcbiAgICAvLyBHZW50bGUgc3RhYmlsaXplciBkYW1waW5nIG9uIGluaXRpYWwgaG9yaXpvbnRhbCBsYXVuY2ggaW1wdWxzZSBzbyBwcm9iZSBzdGF5cyBpbiBzdXJ2ZXkgY29ycmlkb3JcbiAgICB0aGlzLnZ4TXMgKj0gTWF0aC5leHAoLTAuOSAqIGR0UmVhbCk7XG5cbiAgICAvLyAyLiBQbGF5ZXIgbWljcm8tdGhydXN0ZXIgaG9yaXpvbnRhbCBzdGVlcmluZyAoa2V5Ym9hcmQsIHRvdWNoIGJ1dHRvbnMsIHBvaW50ZXIgZHJhZywgb3IgaGFyZHdhcmUgZ2FtZXBhZClcbiAgICBsZXQgc3RlZXJJbnB1dCA9IDA7XG4gICAgaWYgKHRoaXMua2V5cz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5hLmlzRG93biB8fCB0aGlzLnRvdWNoU3RlZXJMZWZ0KSBzdGVlcklucHV0IC09IDE7XG4gICAgaWYgKHRoaXMua2V5cz8ucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cz8uZC5pc0Rvd24gfHwgdGhpcy50b3VjaFN0ZWVyUmlnaHQpIHN0ZWVySW5wdXQgKz0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0pID4gMC4yKSBzdGVlcklucHV0ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB0aGlzLmZpcmVMYXNlclBpbmcoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVQb2ludGVyU3RlZXJYICE9PSBudWxsICYmIHN0ZWVySW5wdXQgPT09IDApIHtcbiAgICAgIGNvbnN0IGRpZmYgPSB0aGlzLmFjdGl2ZVBvaW50ZXJTdGVlclggLSB0aGlzLnByb2JlWDtcbiAgICAgIGlmIChNYXRoLmFicyhkaWZmKSA+IDE0KSB7XG4gICAgICAgIHN0ZWVySW5wdXQgPSBQaGFzZXIuTWF0aC5DbGFtcChkaWZmIC8gOTAsIC0xLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5rZXlzICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMuc3BhY2UpKSB7XG4gICAgICB0aGlzLmZpcmVMYXNlclBpbmcoKTtcbiAgICB9XG5cbiAgICBjb25zdCB0aHJ1c3RlclB4UGVyU2VjID0gc3RlZXJJbnB1dCAqIDI0MDtcbiAgICBpZiAoTWF0aC5hYnMoc3RlZXJJbnB1dCkgPiAwLjMpIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3RocnVzdGVyJywgeyB2b2x1bWU6IDAuMjUsIHJhdGU6IDAuOTUgKyBNYXRoLnJhbmRvbSgpICogMC4xNSB9KTtcbiAgICB9XG5cbiAgICAvLyBDcnlvLXZlbnRzIHB1c2ggc2lkZXdheXMgaW4gTWlzc2lvbiAzXG4gICAgbGV0IHZlbnRQdXNoUHggPSAwO1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLmNyeW9WZW50cykge1xuICAgICAgdi5waGFzZSArPSBkdFJlYWwgKiAzO1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMucHJvYmVZIC0gdi55KSA8IDU1ICYmIHRoaXMucHJvYmVYIDwgQ0xJRkZfRURHRV9YICsgdi53aWR0aCkge1xuICAgICAgICB2ZW50UHVzaFB4ICs9IHYucHVzaFZ4O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEludGVncmF0ZSBwb3NpdGlvblxuICAgIGNvbnN0IGR4UHggPSB0aGlzLnZ4TXMgKiBkdFNpbSAqIFBYX1BFUl9NRVRFUiArICh0aHJ1c3RlclB4UGVyU2VjICsgdmVudFB1c2hQeCkgKiBkdFJlYWw7XG4gICAgY29uc3QgZHlQeCA9IHRoaXMudnlNcyAqIGR0U2ltICogUFhfUEVSX01FVEVSO1xuICAgIHRoaXMucHJvYmVYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wcm9iZVggKyBkeFB4LCBDT1JSSURPUl9NSU5fWCwgQ09SUklET1JfTUFYX1gpO1xuICAgIHRoaXMucHJvYmVZICs9IGR5UHg7XG5cbiAgICAvLyBWZWxvY2l0eSAmIGRlcHRoIG1ldHJpY3NcbiAgICBjb25zdCBzcGVlZE1zID0gTWF0aC5oeXBvdCh0aGlzLnZ4TXMsIHRoaXMudnlNcyk7XG4gICAgaWYgKHNwZWVkTXMgPiB0aGlzLnBlYWtWZWxvY2l0eU1zKSB0aGlzLnBlYWtWZWxvY2l0eU1zID0gc3BlZWRNcztcbiAgICBjb25zdCBkZXB0aEttID0gdGhpcy5nZXRDdXJyZW50RGVwdGhLbSgpO1xuICAgIGlmIChkZXB0aEttID4gdGhpcy5tYXhEZXB0aEttKSB0aGlzLm1heERlcHRoS20gPSBkZXB0aEttO1xuXG4gICAgLy8gVHJpZ2dlciBMYXNlciBBbHRpbWV0ZXIgY29uY2VwdCBhdCAzLjIga20gaWYgbm90IHlldCBzaG93blxuICAgIGlmICghdGhpcy50cmlnZ2VyZWREZXB0aENvbmNlcHQgJiYgZGVwdGhLbSA+PSAzLjIpIHtcbiAgICAgIHRoaXMudHJpZ2dlcmVkRGVwdGhDb25jZXB0ID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2I/Lm9uVHJpZ2dlckNvbmNlcHQoJ2xhc2VyX2FsdGltZXRlcicpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwcm9iZSB0cmFuc2Zvcm0gKHRpbHQgc21vb3RobHkgdG93YXJkIGRlc2NlbnQgZGlyZWN0aW9uKVxuICAgIGNvbnN0IHRhcmdldFJvdCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGguYXRhbjIoZHlQeCwgTWF0aC5tYXgoMjUsIGR4UHggKyA5NSkpLCAtMC41LCAxLjE1KTtcbiAgICB0aGlzLnByb2JlLnNldFBvc2l0aW9uKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSk7XG4gICAgdGhpcy5wcm9iZS5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5wcm9iZS5yb3RhdGlvbiwgdGFyZ2V0Um90LCBNYXRoLm1pbigxLCBkdFJlYWwgKiA4KSkpO1xuXG4gICAgLy8gU3BlZWQgdHJhaWwgaGlzdG9yeVxuICAgIHRoaXMudHJhaWxQb2ludHMucHVzaCh7IHg6IHRoaXMucHJvYmVYLCB5OiB0aGlzLnByb2JlWSwgc3BlZWQ6IHNwZWVkTXMgfSk7XG4gICAgaWYgKHRoaXMudHJhaWxQb2ludHMubGVuZ3RoID4gMzQpIHRoaXMudHJhaWxQb2ludHMuc2hpZnQoKTtcblxuICAgIC8vIENhbWVyYSBzbW9vdGhseSB0cmFja3MgcHJvYmUgZG93bndhcmRcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjb25zdCB0YXJnZXRTY3JvbGxZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wcm9iZVkgLSBjYW0uaGVpZ2h0ICogMC4zNCwgMCwgRkxPT1JfWSArIDI2MCAtIGNhbS5oZWlnaHQpO1xuICAgIGNvbnN0IHRhcmdldFNjcm9sbFggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnByb2JlWCAtIGNhbS53aWR0aCAqIDAuNDgsIDAsIE1hdGgubWF4KDAsIDExMDAgLSBjYW0ud2lkdGgpKTtcbiAgICBjYW0uc2Nyb2xsWSA9IFBoYXNlci5NYXRoLkxpbmVhcihjYW0uc2Nyb2xsWSwgdGFyZ2V0U2Nyb2xsWSwgTWF0aC5taW4oMSwgZHRSZWFsICogNykpO1xuICAgIGNhbS5zY3JvbGxYID0gUGhhc2VyLk1hdGguTGluZWFyKGNhbS5zY3JvbGxYLCB0YXJnZXRTY3JvbGxYLCBNYXRoLm1pbigxLCBkdFJlYWwgKiA0KSk7XG5cbiAgICAvLyBGbG9hdGluZyBhbHRpbWV0ZXIgcmVhZG91dCBiZXNpZGUgcHJvYmVcbiAgICB0aGlzLmFsdEZsb2F0aW5nVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMucHJvYmVYICsgMzgsIHRoaXMucHJvYmVZIC0gMTQpXG4gICAgICAuc2V0VGV4dChgJHtkZXB0aEttLnRvRml4ZWQoMSl9IGttXFxuJHtzcGVlZE1zLnRvRml4ZWQoMSl9IG0vc2ApO1xuXG4gICAgLy8gMy4gQXV0by1zY2FuIGJlYWNvbnMgb24gY2xvc2UgcGFzc1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYWNvbnMpIHtcbiAgICAgIGIuc3ByaXRlLnJvdGF0aW9uICs9IGR0UmVhbCAqIDAuNjtcbiAgICAgIGlmIChiLnNjYW5uZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9iZVgsIHRoaXMucHJvYmVZLCBiLndvcmxkWCwgYi53b3JsZFkpO1xuICAgICAgaWYgKGRpc3QgPD0gNjIpIHtcbiAgICAgICAgdGhpcy5zY2FuQmVhY29uKGIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFNwYXduICYgdXBkYXRlIEljZSBTaHJhcG5lbCBoYXphcmRzXG4gICAgdGhpcy5zaHJhcG5lbFNwYXduVGltZXIgLT0gZHRSZWFsO1xuICAgIGlmICh0aGlzLnNocmFwbmVsU3Bhd25UaW1lciA8PSAwICYmIGRlcHRoS20gPCAxOS4wKSB7XG4gICAgICB0aGlzLnNocmFwbmVsU3Bhd25UaW1lciA9IDEgLyB0aGlzLmN1cnJlbnRNaXNzaW9uLnNocmFwbmVsUmF0ZTtcbiAgICAgIHRoaXMuc3Bhd25TaHJhcG5lbCgpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNocmFwbmVsLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zaHJhcG5lbFtpXTtcbiAgICAgIHMuc3ByaXRlLnggKz0gcy52eCAqIGR0UmVhbDtcbiAgICAgIHMuc3ByaXRlLnkgKz0gcy52eSAqIGR0UmVhbDtcbiAgICAgIHMuc3ByaXRlLnJvdGF0aW9uICs9IHMucm90U3BlZWQgKiBkdFJlYWw7XG5cbiAgICAgIC8vIEhpdCBjaGVjayB3aXRoIHByb2JlXG4gICAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA8PSAwKSB7XG4gICAgICAgIGNvbnN0IGhpdERpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSwgcy5zcHJpdGUueCwgcy5zcHJpdGUueSk7XG4gICAgICAgIGlmIChoaXREaXN0IDwgcy5yYWRpdXMgKyAyMikge1xuICAgICAgICAgIHRoaXMuaGFuZGxlU2hyYXBuZWxIaXQocywgaSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHMuc3ByaXRlLnkgPiB0aGlzLnByb2JlWSArIDcwMCB8fCBzLnNwcml0ZS55ID4gRkxPT1JfWSkge1xuICAgICAgICBzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc2hyYXBuZWwuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFVwZGF0ZSBQaW5nIHNvbmFyIHdhdmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGluZ1dhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB3ID0gdGhpcy5waW5nV2F2ZXNbaV07XG4gICAgICB3LnJhZGl1cyArPSAzNDAgKiBkdFJlYWw7XG4gICAgICB3LmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHcucmFkaXVzIC8gdy5tYXhSYWRpdXMpO1xuICAgICAgaWYgKHcucmFkaXVzID49IHcubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucGluZ1dhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBDaGVjayAyMC1rbSBDYW55b24gRmxvb3IgTGFuZGluZ1xuICAgIGlmICh0aGlzLnByb2JlWSA+PSBGTE9PUl9ZIC0gMTYpIHtcbiAgICAgIHRoaXMucHJvYmVZID0gRkxPT1JfWSAtIDE2O1xuICAgICAgdGhpcy5wcm9iZS5zZXRQb3NpdGlvbih0aGlzLnByb2JlWCwgdGhpcy5wcm9iZVkpO1xuICAgICAgdGhpcy5tYXhEZXB0aEttID0gQ0xJRkZfSEVJR0hUX0tNO1xuICAgICAgdGhpcy5maW5pc2hSdW4odHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU2hyYXBuZWwoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3Qgc3Bhd25YID0gUGhhc2VyLk1hdGguQmV0d2VlbihDT1JSSURPUl9NSU5fWCArIDgsIE1hdGgubWluKENPUlJJRE9SX01BWF9YIC0gMjAsIHRoaXMucHJvYmVYICsgMjYwKSk7XG4gICAgY29uc3Qgc3Bhd25ZID0gTWF0aC5tYXgoUklNX1kgKyA0MCwgY2FtLnNjcm9sbFkgLSA2MCk7XG4gICAgY29uc3Qgc2NhbGUgPSAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShzcGF3blgsIHNwYXduWSwgJ2ljZV9zaHJhcG5lbCcpLnNldFNjYWxlKHNjYWxlKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLnNocmFwbmVsLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMjgsIDM2KSxcbiAgICAgIHZ5OiB0aGlzLmN1cnJlbnRNaXNzaW9uLnNocmFwbmVsU3BlZWQgKyBNYXRoLnJhbmRvbSgpICogNzUsXG4gICAgICByb3RTcGVlZDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yLjYsIDIuNiksXG4gICAgICByYWRpdXM6IDIwICsgc2NhbGUgKiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2hyYXBuZWxIaXQoczogQWN0aXZlU2hyYXBuZWwsIGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5zaHJhcG5lbC5zcGxpY2UoaW5kZXgsIDEpO1xuICAgIHRoaXMuc2hpZWxkcyA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkcyAtIDEpO1xuICAgIHRoaXMuc2hyYXBuZWxIaXRzICs9IDE7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDEuMjU7XG4gICAgdGhpcy5wcm9iZS5zZXRUaW50KDB4Zjg3MTcxKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMTIpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2hpdCcsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoWzI1LCAzMCwgMjVdKTtcbiAgICB0aGlzLmNiPy5vblRvYXN0KGBJY2UgU2hyYXBuZWwgSW1wYWN0ISBIdWxsIFNoaWVsZHM6ICR7dGhpcy5zaGllbGRzfSAvIDNgKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcblxuICAgIGlmICh0aGlzLnNoaWVsZHMgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hSdW4oZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoUnVuKGNvbXBsZXRlZEZsb29yOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc2Nhbm5lZENvdW50ID0gdGhpcy5iZWFjb25zLmZpbHRlcigoYikgPT4gYi5zY2FubmVkKS5sZW5ndGg7XG4gICAgY29uc3QgZGVwdGhCb251cyA9IE1hdGgucm91bmQodGhpcy5tYXhEZXB0aEttICogMjUpO1xuICAgIGNvbnN0IGZsb29yQm9udXMgPSBjb21wbGV0ZWRGbG9vciA/IDQwMCA6IDA7XG4gICAgY29uc3Qgc2hpZWxkQm9udXMgPSB0aGlzLnNoaWVsZHMgKiAxMDA7XG4gICAgdGhpcy5zY29yZSA9IHNjYW5uZWRDb3VudCAqIDI1MCArIGRlcHRoQm9udXMgKyBmbG9vckJvbnVzICsgc2hpZWxkQm9udXM7XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5KGNvbXBsZXRlZEZsb29yID8gJ2pvdXJuYWwnIDogJ2hpdCcsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgdGhpcy5zZXRTY3JlZW4oY29tcGxldGVkRmxvb3IgPyAncHV6emxlJyA6ICdnYW1lb3ZlcicpO1xuXG4gICAgdGhpcy5jYj8ub25SdW5GaW5pc2hlZCh7XG4gICAgICBtaXNzaW9uSWQ6IHRoaXMuY3VycmVudE1pc3Npb24uaWQsXG4gICAgICBtaXNzaW9uVGl0bGU6IHRoaXMuY3VycmVudE1pc3Npb24udGl0bGUsXG4gICAgICBtYXhEZXB0aEttOiBNYXRoLm1pbihDTElGRl9IRUlHSFRfS00sIE51bWJlcih0aGlzLm1heERlcHRoS20udG9GaXhlZCgyKSkpLFxuICAgICAgc2ltRHJvcFNlY29uZHM6IE1hdGgucm91bmQodGhpcy5zaW1Ecm9wU2Vjb25kcyksXG4gICAgICBwZWFrVmVsb2NpdHlNczogTnVtYmVyKHRoaXMucGVha1ZlbG9jaXR5TXMudG9GaXhlZCgxKSksXG4gICAgICBiZWFjb25zU2Nhbm5lZDogc2Nhbm5lZENvdW50LFxuICAgICAgYmVhY29uc1RvdGFsOiB0aGlzLmJlYWNvbnMubGVuZ3RoLFxuICAgICAgc2hyYXBuZWxIaXRzOiB0aGlzLnNocmFwbmVsSGl0cyxcbiAgICAgIGNvbXBsZXRlZEZsb29yLFxuICAgICAgcHV6emxlU2NvcmU6IDAsXG4gICAgICBwdXp6bGVUb3RhbDogdGhpcy5jdXJyZW50TWlzc2lvbi5wdXp6bGVRdWVzdGlvbnMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFpbVByZXZpZXcoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYWltR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCByYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCh0aGlzLmxhdW5jaEFuZ2xlRGVnKTtcbiAgICBsZXQgc3ggPSB0aGlzLnByb2JlWDtcbiAgICBsZXQgc3kgPSB0aGlzLnByb2JlWTtcbiAgICBsZXQgdnggPSBNYXRoLmNvcyhyYWQpICogdGhpcy5sYXVuY2hQb3dlck1zO1xuICAgIGxldCB2eSA9IE1hdGguc2luKHJhZCkgKiB0aGlzLmxhdW5jaFBvd2VyTXM7XG5cbiAgICBjb25zdCBkdFN0ZXAgPSAwLjA4O1xuICAgIGNvbnN0IGR0U2ltID0gZHRTdGVwICogVElNRV9TQ0FMRTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHZ5ICs9IE1JUkFOREFfR1JBVklUWV9NUzIgKiBkdFNpbTtcbiAgICAgIHZ4ICo9IE1hdGguZXhwKC0wLjkgKiBkdFN0ZXApO1xuICAgICAgc3ggKz0gdnggKiBkdFNpbSAqIFBYX1BFUl9NRVRFUjtcbiAgICAgIHN5ICs9IHZ5ICogZHRTaW0gKiBQWF9QRVJfTUVURVI7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAuMTUsIDAuOSAtIGkgKiAwLjAzMik7XG4gICAgICBnLmZpbGxTdHlsZSgweDdlZThmYSwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgTWF0aC5tYXgoMi41LCA1LjUgLSBpICogMC4xMikpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVmlzdWFsRWZmZWN0cygpOiB2b2lkIHtcbiAgICAvLyAxLiBHbG93aW5nIFNwZWVkIFRyYWlsXG4gICAgY29uc3QgdGcgPSB0aGlzLnRyYWlsR2Z4O1xuICAgIHRnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMudHJhaWxQb2ludHMubGVuZ3RoID49IDIpIHtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy50cmFpbFBvaW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwMCA9IHRoaXMudHJhaWxQb2ludHNbaSAtIDFdO1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMudHJhaWxQb2ludHNbaV07XG4gICAgICAgIGNvbnN0IGZyYWMgPSBpIC8gdGhpcy50cmFpbFBvaW50cy5sZW5ndGg7XG4gICAgICAgIGNvbnN0IHNwZWVkTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKHAxLnNwZWVkIC8gNDgsIDAuMzgsIDEpO1xuICAgICAgICBjb25zdCBjb2xvciA9IHNwZWVkTm9ybSA+IDAuNzIgPyAweGZiYmYyNCA6IDB4MzhiZGY4O1xuICAgICAgICB0Zy5saW5lU3R5bGUoMyArIGZyYWMgKiAxMCAqIHNwZWVkTm9ybSwgY29sb3IsIGZyYWMgKiAwLjY1KTtcbiAgICAgICAgdGcuc3Ryb2tlTGluZVNoYXBlKG5ldyBQaGFzZXIuR2VvbS5MaW5lKHAwLngsIHAwLnksIHAxLngsIHAxLnkpKTtcbiAgICAgICAgdGcubGluZVN0eWxlKDEuNSArIGZyYWMgKiA0LCAweGUwZmFmZiwgZnJhYyAqIDAuOSk7XG4gICAgICAgIHRnLnN0cm9rZUxpbmVTaGFwZShuZXcgUGhhc2VyLkdlb20uTGluZShwMC54LCBwMC55LCBwMS54LCBwMS55KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gTGl2ZSBMYXNlciBBbHRpbWV0ZXIgYmVhbSwgUGluZyByaW5ncywgQ3J5by12ZW50cywgYW5kIEFtYmllbnQgRHVzdFxuICAgIGNvbnN0IGZnID0gdGhpcy5meEdmeDtcbiAgICBmZy5jbGVhcigpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZmFsbGluZycgfHwgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGJlYW1TdGFydFggPSB0aGlzLnByb2JlLng7XG4gICAgICBjb25zdCBiZWFtU3RhcnRZID0gdGhpcy5wcm9iZS55ICsgMTg7XG4gICAgICBjb25zdCBiZWFtRW5kWSA9IHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gUklNX1kgKyA0MjAgOiBGTE9PUl9ZO1xuICAgICAgZmcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjQ1KTtcbiAgICAgIGZnLnN0cm9rZUxpbmVTaGFwZShuZXcgUGhhc2VyLkdlb20uTGluZShiZWFtU3RhcnRYLCBiZWFtU3RhcnRZLCBiZWFtU3RhcnRYLCBiZWFtRW5kWSkpO1xuICAgICAgZmcuZmlsbFN0eWxlKDB4N2VlOGZhLCAwLjg1KTtcbiAgICAgIGZnLmZpbGxDaXJjbGUoYmVhbVN0YXJ0WCwgYmVhbUVuZFksIDUgKyBNYXRoLnNpbih0aGlzLnRpdGxlVGltZSAqIDgpICogMS41KTtcbiAgICB9XG5cbiAgICAvLyBQaW5nIHNvbmFyIHdhdmVzXG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMucGluZ1dhdmVzKSB7XG4gICAgICBmZy5saW5lU3R5bGUoMywgMHg3ZWU4ZmEsIHcuYWxwaGEpO1xuICAgICAgZmcuc3Ryb2tlQ2lyY2xlKHcueCwgdy55LCB3LnJhZGl1cyk7XG4gICAgICBmZy5saW5lU3R5bGUoMS41LCAweGZiYmYyNCwgdy5hbHBoYSAqIDAuNjUpO1xuICAgICAgZmcuc3Ryb2tlQ2lyY2xlKHcueCwgdy55LCB3LnJhZGl1cyAqIDAuNzgpO1xuICAgIH1cblxuICAgIC8vIENyeW8tdmVudHMgKE1pc3Npb24gMylcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5jcnlvVmVudHMpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4yNSArIDAuMTUgKiBNYXRoLnNpbih2LnBoYXNlKTtcbiAgICAgIGZnLmZpbGxTdHlsZSgweDdlZThmYSwgcHVsc2UpO1xuICAgICAgZmcuZmlsbFJlY3QoQ0xJRkZfRURHRV9YIC0gNiwgdi55IC0gMjQsIHYud2lkdGgsIDQ4KTtcbiAgICAgIGZnLmxpbmVTdHlsZSgyLCAweGUwZmFmZiwgcHVsc2UgKyAwLjIpO1xuICAgICAgZmcuc3Ryb2tlTGluZVNoYXBlKG5ldyBQaGFzZXIuR2VvbS5MaW5lKENMSUZGX0VER0VfWCwgdi55LCBDTElGRl9FREdFX1ggKyB2LndpZHRoICogMC45LCB2LnkpKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgaWN5IGR1c3Qgc3BlY2tzIGluIHdvcmxkIHZpZXdcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5kdXN0UGFydGljbGVzKSB7XG4gICAgICBmZy5maWxsU3R5bGUoMHhjZmY4ZmYsIHAuYWxwaGEgKiAwLjUpO1xuICAgICAgZmcuZmlsbENpcmNsZShjYW0uc2Nyb2xsWCArIChwLnggJSBNYXRoLm1heCg0MDAsIGNhbS53aWR0aCkpLCBjYW0uc2Nyb2xsWSArIChwLnkgJSBNYXRoLm1heCg0MDAsIGNhbS5oZWlnaHQpKSwgcC5zaXplKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnREZXB0aEttKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLnByb2JlWSAtIFJJTV9ZKSAvIFBYX1BFUl9LTSwgMCwgQ0xJRkZfSEVJR0hUX0tNKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFRlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmNiPy5vblRlbGVtZXRyeVVwZGF0ZSh7XG4gICAgICBtaXNzaW9uSWQ6IHRoaXMuY3VycmVudE1pc3Npb24uaWQsXG4gICAgICBkZXB0aEttOiB0aGlzLmdldEN1cnJlbnREZXB0aEttKCksXG4gICAgICBzaW1Ecm9wU2Vjb25kczogdGhpcy5zaW1Ecm9wU2Vjb25kcyxcbiAgICAgIHZlbG9jaXR5TXM6IE1hdGguaHlwb3QodGhpcy52eE1zLCB0aGlzLnZ5TXMpLFxuICAgICAgYmVhY29uc1NjYW5uZWQ6IHRoaXMuYmVhY29ucy5maWx0ZXIoKGIpID0+IGIuc2Nhbm5lZCkubGVuZ3RoLFxuICAgICAgYmVhY29uc1RvdGFsOiB0aGlzLmJlYWNvbnMubGVuZ3RoLFxuICAgICAgc2hpZWxkczogdGhpcy5zaGllbGRzLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IG5vcm1hbGl6ZWRTY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gJ3RpdGxlJyA6IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJztcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiBub3JtYWxpemVkU2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5zaGllbGRzLFxuICAgICAgbWlzc2lvbklkOiB0aGlzLmN1cnJlbnRNaXNzaW9uLmlkLFxuICAgICAgZGVwdGhLbTogTnVtYmVyKHRoaXMuZ2V0Q3VycmVudERlcHRoS20oKS50b0ZpeGVkKDIpKSxcbiAgICAgIHNpbURyb3BTZWNvbmRzOiBNYXRoLnJvdW5kKHRoaXMuc2ltRHJvcFNlY29uZHMpLFxuICAgICAgdmVsb2NpdHlNczogTnVtYmVyKE1hdGguaHlwb3QodGhpcy52eE1zLCB0aGlzLnZ5TXMpLnRvRml4ZWQoMSkpLFxuICAgICAgYmVhY29uc1NjYW5uZWQ6IHRoaXMuYmVhY29ucy5maWx0ZXIoKGIpID0+IGIuc2Nhbm5lZCkubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5wcm9iZVgpLCB5OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVZKSB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRDYXJkLCBNaXNzaW9uQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUlSQU5EQV9HUkFWSVRZX01TMiA9IDAuMDc5OyAvLyBSZWFsIHN1cmZhY2UgZ3Jhdml0eSBvZiBNaXJhbmRhICh+MC4wNzkgbS9zXjIsIH4xLzEyNHRoIG9mIEVhcnRoJ3MhKVxuZXhwb3J0IGNvbnN0IENMSUZGX0hFSUdIVF9LTSA9IDIwLjA7IC8vIFZlcm9uYSBSdXBlcyBoZWlnaHQgfjIwIGttXG5leHBvcnQgY29uc3QgVElNRV9TQ0FMRSA9IDI0OyAvLyAxIHJlYWwgc2Vjb25kID0gMjQgc2ltdWxhdGVkIE1pcmFuZGEgc2Vjb25kcyAofjMwcyByZWFsID0gfjEyIG1pbiBNaXJhbmRhIGZhbGwpXG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdENhcmQ+ID0ge1xuICB2ZXJvbmFfcnVwZXM6IHtcbiAgICBpZDogJ3Zlcm9uYV9ydXBlcycsXG4gICAgZXllYnJvdzogJ05ldyBQbGFuZXRhcnkgRmVhdHVyZSBEaXNjb3ZlcmVkJyxcbiAgICB0aXRsZTogJ1Zlcm9uYSBSdXBlcyBcdTIwMTQgVGhlIDIwLWttIEljZSBDbGlmZicsXG4gICAgdGVybUJhZGdlOiAnUnVwZXMgPSBTdGVlcCBQbGFuZXRhcnkgQ2xpZmYnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdNaXJhbmRhIGlzIG9uZSBvZiBVcmFudXNcdTIwMTlzIGZpdmUgbWFqb3IgbW9vbnMsIG9ubHkgYWJvdXQgNDcwIGttIHdpZGUuIFlldCBpdCBob2xkcyBWZXJvbmEgUnVwZXMsIGEgc2hlZXIgd2FsbCBvZiB3YXRlci1pY2UgdXAgdG8gMjAga2lsb21ldGVycyB0YWxsXHUyMDE0bW9yZSB0aGFuIHR3aWNlIGFzIGRlZXAgYXMgdGhlIEdyYW5kIENhbnlvbiBpcyBkZWVwLCBhbmQgdGFsbGVyIHRoYW4gdHdvIE1vdW50IEV2ZXJlc3RzIHN0YWNrZWQhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwgcGxhbmV0YXJ5IGdlb2xvZ2lzdHMgdXNlIHRoZSBMYXRpbiB3b3JkIFwicnVwZXNcIiAobWVhbmluZyBjbGlmZikgdG8gbWFwIGdpYW50IGZhdWx0IHNjYXJwcyBvbiBtb29ucywgTWVyY3VyeSwgYW5kIE1hcnMuJyxcbiAgfSxcbiAgbG93X2dyYXZpdHk6IHtcbiAgICBpZDogJ2xvd19ncmF2aXR5JyxcbiAgICBleWVicm93OiAnUGh5c2ljcyBDb25jZXB0IFVubG9ja2VkJyxcbiAgICB0aXRsZTogJ1VsdHJhLUxvdyBHcmF2aXR5ICgwLjA3OSBtL3NcdTAwQjIpJyxcbiAgICB0ZXJtQmFkZ2U6ICcxLzEyNHRoIG9mIEVhcnRoXHUyMDE5cyBHcmF2aXR5JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQmVjYXVzZSBNaXJhbmRhIGlzIHNvIHNtYWxsIGFuZCBtYWRlIG1vc3RseSBvZiBsaWdodCB3YXRlci1pY2UsIGl0cyBncmF2aXR5IHB1bGxzIHZlcnkgZ2VudGx5XHUyMDE0b25seSAwLjA3OSBtL3NcdTAwQjIgKGNvbXBhcmVkIHRvIDkuOCBtL3NcdTAwQjIgb24gRWFydGgpLiBBIHBlYmJsZSBkcm9wcGVkIG9mZiBWZXJvbmEgUnVwZXMgd291bGQgZHJpZnQgZG93biBpbiBzbG93IG1vdGlvbiBmb3IgYWxtb3N0IDEyIGZ1bGwgbWludXRlcyEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnTm90aWNlIHRoZSAyNFx1MDBENyBUaW1lLVNjYWxlIGJhZGdlIG9uIHlvdXIgSFVEISBSZWFsIE5BU0EvRVNBIHRyYWplY3RvcnkgZW5naW5lZXJzIHVzZSB0aW1lLWNvbXByZXNzaW9uIG1vZGVscyB0byBzaW11bGF0ZSBzbG93IG91dGVyLXNvbGFyLXN5c3RlbSBsYW5kaW5ncy4nLFxuICB9LFxuICBsYXNlcl9hbHRpbWV0ZXI6IHtcbiAgICBpZDogJ2xhc2VyX2FsdGltZXRlcicsXG4gICAgZXllYnJvdzogJ1N1cnZleSBUb29sIEFjdGl2ZScsXG4gICAgdGl0bGU6ICdMYXNlciBBbHRpbWV0ZXIgKExJREFSKScsXG4gICAgdGVybUJhZGdlOiAnTWVhc3VyZXMgSGVpZ2h0IHdpdGggTGlnaHQgUHVsc2VzJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnWW91ciBwcm9iZVx1MjAxOXMgTGFzZXIgQWx0aW1ldGVyIHNob290cyBhIGhhcm1sZXNzIGJlYW0gb2YgbGlnaHQgZG93biB0b3dhcmQgdGhlIGNhbnlvbiBmbG9vciBhbmQgbWVhc3VyZXMgaG93IGZhc3QgdGhlIHJlZmxlY3Rpb24gYm91bmNlcyBiYWNrLiBUaGF0IGxldHMgeW91IHRyYWNrIGV4YWN0IGNsaWZmIGhlaWdodCBpbiBraWxvbWV0ZXJzIGFuZCBzY2FuIGdsb3dpbmcgZ2VvbG9naWNhbCBtYXJrZXJzIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdTcGFjZWNyYWZ0IGxpa2UgTkFTQVx1MjAxOXMgTHVuYXIgUmVjb25uYWlzc2FuY2UgT3JiaXRlciAoTE9MQSkgYW5kIE1hcnMgR2xvYmFsIFN1cnZleW9yIChNT0xBKSB1c2UgbGFzZXIgYWx0aW1ldGVycyB0byBidWlsZCAzRCBlbGV2YXRpb24gbWFwcyBvZiBvdGhlciB3b3JsZHMuJyxcbiAgfSxcbiAgY29yb25hZV9jaGV2cm9uczoge1xuICAgIGlkOiAnY29yb25hZV9jaGV2cm9ucycsXG4gICAgZXllYnJvdzogJ0dlb2xvZ2ljYWwgTXlzdGVyeScsXG4gICAgdGl0bGU6ICdDb3JvbmFlICYgUGF0Y2h3b3JrIENoZXZyb25zJyxcbiAgICB0ZXJtQmFkZ2U6ICdDb3JvbmEgPSBTdHJpcGVkIE92YWwgVGVycmFpbicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ01pcmFuZGEgbG9va3MgbGlrZSBhIHN0aXRjaGVkLXRvZ2V0aGVyIGppZ3NhdyBwdXp6bGUhIEl0cyBzdXJmYWNlIGhhcyBnaWFudCBncm9vdmVkIG92YWwgcGF0Y2hlcyBjYWxsZWQgXCJjb3JvbmFlXCIgd2l0aCBicmlnaHQgVi1zaGFwZWQgY2hldnJvbiBzdHJpcGVzIHJpZ2h0IG5leHQgdG8gYW5jaWVudCBjcmF0ZXJlZCBwbGFpbnMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1doZW4gVm95YWdlciAyIGZsZXcgcGFzdCBNaXJhbmRhIGluIDE5ODYsIHNjaWVudGlzdHMgd2VyZSBzaG9ja2VkXHUyMDE0dGhleSBleHBlY3RlZCBhIGJvcmluZyBkZWFkIGljZSBiYWxsLCBub3Qgb25lIG9mIHRoZSB3aWxkZXN0IGxhbmRzY2FwZXMgaW4gdGhlIFNvbGFyIFN5c3RlbS4nLFxuICB9LFxuICB0ZWN0b25pY192c19zaGF0dGVyOiB7XG4gICAgaWQ6ICd0ZWN0b25pY192c19zaGF0dGVyJyxcbiAgICBleWVicm93OiAnQ29tcGV0aW5nIFNjaWVuY2UgVGhlb3JpZXMnLFxuICAgIHRpdGxlOiAnVGVjdG9uaWMgVXB3ZWxsaW5nIHZzLiBTaGF0dGVyLWFuZC1SZWFzc2VtYmxlJyxcbiAgICB0ZXJtQmFkZ2U6ICdIb3cgU2NpZW50aXN0cyBUZXN0IEh5cG90aGVzZXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUd28gYmlnIGlkZWFzIHRyaWVkIHRvIGV4cGxhaW4gTWlyYW5kYVx1MjAxOXMgcGF0Y2h3b3JrIGZhY2U6ICgxKSBTaGF0dGVyLWFuZC1SZWFzc2VtYmxlOiBnaWFudCBpbXBhY3RzIHNtYXNoZWQgTWlyYW5kYSBhcGFydCBhbmQgdGhlIGNodW5rcyBjbHVtcGVkIGJhY2sgdG9nZXRoZXIgcmFuZG9tbHkuICgyKSBUZWN0b25pYyBVcHdlbGxpbmc6IHRpZGFsIHN0cmV0Y2hpbmcgd2FybWVkIE1pcmFuZGFcdTIwMTlzIGljeSBpbnRlcmlvciwgcHVzaGluZyBidW95YW50IGljZSBwbHVtZXMgdXB3YXJkIGxpa2UgYSBzbG93IGxhdmEgbGFtcC4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnSW4gcmVhbCBzY2llbmNlLCB0aGVvcmllcyBldm9sdmUgYXMgbmV3IGV2aWRlbmNlIGlzIGFuYWx5emVkISBUb2RheSBtb3N0IHBsYW5ldGFyeSBnZW9sb2dpc3RzIGZhdm9yIFRlY3RvbmljIFVwd2VsbGluZyBkcml2ZW4gYnkgdGlkYWwgaGVhdGluZywgdGhvdWdoIGFuY2llbnQgaW1wYWN0cyBzdGlsbCBwbGF5ZWQgYSByb2xlLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFMgPSBbXG4gIHtcbiAgICBleWVicm93OiAnRmllbGQgQnJpZWZpbmcgXHUyMDIyIFN0ZXAgMSBvZiAzJyxcbiAgICB0aXRsZTogJ1dlbGNvbWUgdG8gTWlyYW5kYSwgT3V0ZXItTW9vbiBHZW9sb2dpc3QhJyxcbiAgICBib2R5OiAnWW91IGFyZSBzdGF0aW9uZWQgb24gdGhlIGljeSByaW0gb2YgVmVyb25hIFJ1cGVzLCBhIDIwLWttIGNsaWZmIG9uIFVyYW51c1x1MjAxOXMgcGF0Y2h3b3JrIG1vb24gTWlyYW5kYS4gWW91ciBqb2IgaXMgdG8gbGF1bmNoIGEgc3VydmV5IHByb2JlIGRvd24gdGhlIGNsaWZmLCBtZWFzdXJlIHRoZSBkcm9wLCBhbmQgZ2F0aGVyIGNsdWVzIGFib3V0IGhvdyBNaXJhbmRhIGZvcm1lZC4nLFxuICAgIHRpcDogJ0RyYWcgb24gdGhlIGxhdW5jaCBhcmMgKG9yIHVzZSB0aGUgQW5nbGUgJiBTcGVlZCBzbGlkZXJzKSBhbmQgcHJlc3MgTEFVTkNIIFBST0JFIHRvIGNsZWFyIHRoZSBjbGlmZiBsaXAuJyxcbiAgfSxcbiAge1xuICAgIGV5ZWJyb3c6ICdGaWVsZCBCcmllZmluZyBcdTIwMjIgU3RlcCAyIG9mIDMnLFxuICAgIHRpdGxlOiAnU2xvdy1Nb3Rpb24gRnJlZWZhbGwgJiBJY2UgU2hyYXBuZWwnLFxuICAgIGJvZHk6ICdNaXJhbmRhXHUyMDE5cyBncmF2aXR5IGlzIHRpbnkgKDAuMDc5IG0vc1x1MDBCMiksIHNvIHlvdXIgcHJvYmUgZmFsbHMgZ3JhY2VmdWxseSBpbiBzbG93IG1vdGlvbiAoc2hvd24gYXQgMjRcdTAwRDcgbWlzc2lvbiBzcGVlZCkuIFdhdGNoIHlvdXIgZ2xvd2luZyBjeWFuIHNwZWVkIHRyYWlsXHUyMDE0YW5kIHN0ZWVyIGxlZnQvcmlnaHQgd2l0aCBtaWNyby10aHJ1c3RlcnMgdG8gZG9kZ2UgZmFsbGluZyBpY2Ugc2hyYXBuZWwhJyxcbiAgICB0aXA6ICdVc2UgQSAvIEQgb3IgTGVmdCAvIFJpZ2h0IGFycm93cyAob3IgdGFwIExlZnQgLyBSaWdodCBidXR0b25zIG9uIG1vYmlsZSkgdG8gc3RlZXIgc2FmZWx5LicsXG4gIH0sXG4gIHtcbiAgICBleWVicm93OiAnRmllbGQgQnJpZWZpbmcgXHUyMDIyIFN0ZXAgMyBvZiAzJyxcbiAgICB0aXRsZTogJ0xhc2VyIEFsdGltZXRlciAmIEZpZWxkIEpvdXJuYWwnLFxuICAgIGJvZHk6ICdQcmVzcyBTUEFDRSAob3IgdGFwIExBU0VSIFBJTkcpIGFzIHlvdSBwYXNzIGdsb3dpbmcgZ29sZGVuIEV2aWRlbmNlIEJlYWNvbnMgZW1iZWRkZWQgaW4gdGhlIGNoZXZyb24gY2xpZmYgc3RyYXRhLiBBZnRlciByZWFjaGluZyB0aGUgMjAta20gY2FueW9uIGZsb29yLCB5b3Ugd2lsbCBhbmFseXplIHlvdXIgY2x1ZXMgYW5kIGxvZyB0aGUgcnVuIGluIHlvdXIgRmllbGQgSm91cm5hbCEnLFxuICAgIHRpcDogJ1JlYWR5IHRvIGNhbGlicmF0ZSB5b3VyIHN1cnZleSBwcm9iZT8gTGV0XHUyMDE5cyBiZWdpbiBNaXNzaW9uIDEhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdWZXJvbmEgUnVwZXMgRHJvcCBDYWxpYnJhdGlvbicsXG4gICAgc3VidGl0bGU6ICdNZWFzdXJlIHRoZSAyMC1rbSBpY2UgZmFjZSAmIHRlc3QgbG93LWdyYXZpdHkgZnJlZWZhbGwnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0xhdW5jaCB0aGUgcHJvYmUgY2xlYXIgb2YgdGhlIGNsaWZmIHJpbSwgdHJhY2sgeW91ciBzbG93LW1vdGlvbiBkZXNjZW50IHdpdGggdGhlIExhc2VyIEFsdGltZXRlciwgZG9kZ2UgZmFsbGluZyBpY2Ugc2hhcmRzLCBhbmQgc2NhbiAzIHN0cmF0YSBiZWFjb25zIGFsb25nIHRoZSB1cHBlciBhbmQgbG93ZXIgY2xpZmYuJyxcbiAgICB0YXJnZXREZXB0aEttOiAyMC4wLFxuICAgIHNocmFwbmVsUmF0ZTogMC44NSxcbiAgICBzaHJhcG5lbFNwZWVkOiAxNTUsXG4gICAgaGFzQ3J5b1ZlbnRzOiBmYWxzZSxcbiAgICBldmlkZW5jZU5vZGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTFfbjEnLFxuICAgICAgICBkZXB0aEttOiA0LjUsXG4gICAgICAgIG9mZnNldFg6IDE2NSxcbiAgICAgICAgbGFiZWw6ICdVcHBlciBJY2UgRmF1bHQgU2NhcnAnLFxuICAgICAgICBjbHVlVGV4dDogJ0NsZWFuIHZlcnRpY2FsIHNsaXAgcGxhbmVzIHNob3cgdGhlIGNydXN0IHN0cmV0Y2hlZCBhbmQgY3JhY2tlZCBvcGVuLicsXG4gICAgICAgIGZhdm9yc1RoZW9yeTogJ3Vwd2VsbGluZycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20xX24yJyxcbiAgICAgICAgZGVwdGhLbTogMTEuMixcbiAgICAgICAgb2Zmc2V0WDogMjUwLFxuICAgICAgICBsYWJlbDogJ0NoZXZyb24gQmFuZCBCb3VuZGFyeScsXG4gICAgICAgIGNsdWVUZXh0OiAnQnJpZ2h0IGFuZCBkYXJrIHdhdGVyLWljZSBsYXllcnMgbWVldCBhdCBhIHNoYXJwIFYtc2hhcGVkIGFuZ2xlLicsXG4gICAgICAgIGZhdm9yc1RoZW9yeTogJ3Vwd2VsbGluZycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20xX24zJyxcbiAgICAgICAgZGVwdGhLbTogMTcuMCxcbiAgICAgICAgb2Zmc2V0WDogMTg1LFxuICAgICAgICBsYWJlbDogJ0Jhc2FsIFRhbHVzIEFwcm9uJyxcbiAgICAgICAgY2x1ZVRleHQ6ICdTaGF0dGVyZWQgaWNlIGJvdWxkZXJzIHBpbGVkIGF0IHRoZSAyMC1rbSBjbGlmZiBiYXNlIGZyb20gbWlsbGVubmlhIG9mIHJvY2tmYWxscy4nLFxuICAgICAgICBmYXZvcnNUaGVvcnk6ICdzaGF0dGVyJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwdXp6bGVRdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMV9xMScsXG4gICAgICAgIGV2aWRlbmNlVGl0bGU6ICdDbHVlIDE6IFN0cmV0Y2hlZCBOb3JtYWwgRmF1bHRzJyxcbiAgICAgICAgb2JzZXJ2YXRpb246XG4gICAgICAgICAgJ1lvdXIgTGFzZXIgQWx0aW1ldGVyIG1lYXN1cmVkIGEgc21vb3RoLCBjb250aW51b3VzIDIwLWttIHZlcnRpY2FsIGZhdWx0IHdhbGwgd2hlcmUgTWlyYW5kYVx1MjAxOXMgaWN5IGNydXN0IHB1bGxlZCBhcGFydCBhbmQgZHJvcHBlZCBkb3duLicsXG4gICAgICAgIGNvcnJlY3RUaGVvcnk6ICd1cHdlbGxpbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQ29ycmVjdCEgR2lhbnQgZXh0ZW5zaW9uIGZhdWx0cyBmb3JtIHdoZW4gd2FybSBidW95YW50IGljZSByaXNlcyBmcm9tIGJlbG93IChUZWN0b25pYyBVcHdlbGxpbmcpLCBzdHJldGNoaW5nIGFuZCBjcmFja2luZyB0aGUgb3V0ZXIgc2hlbGwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTFfcTInLFxuICAgICAgICBldmlkZW5jZVRpdGxlOiAnQ2x1ZSAyOiBXaHkgRGlkIHRoZSBEcm9wIFRha2UgfjEyIE1pbnV0ZXM/JyxcbiAgICAgICAgb2JzZXJ2YXRpb246XG4gICAgICAgICAgJ0V2ZW4gZnJvbSAyMCBrbSBoaWdoLCB5b3VyIHByb2JlIGFjY2VsZXJhdGVkIHZlcnkgc2xvd2x5IGJlY2F1c2UgTWlyYW5kYVx1MjAxOXMgc3VyZmFjZSBncmF2aXR5IGlzIG9ubHkgMC4wNzkgbS9zXHUwMEIyLicsXG4gICAgICAgIGNvcnJlY3RUaGVvcnk6ICd1cHdlbGxpbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnU3BvdCBvbiEgTG93IGdyYXZpdHkgYWxzbyBoZWxwcyBNaXJhbmRhIHN1cHBvcnQgc3VjaCBhIG1hc3NpdmUgMjAta20gaWNlIGNsaWZmIHdpdGhvdXQgY29sbGFwc2luZyB1bmRlciBpdHMgb3duIHdlaWdodCwgd2hpbGUgd2FybSBpbnRlcm5hbCBwbHVtZXMgcmVzaGFwZSB0aGUgc3VyZmFjZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdJbnZlcm5lc3MgQ29yb25hIENoZXZyb24gU3VydmV5JyxcbiAgICBzdWJ0aXRsZTogJ0NvbXBhcmUgVGVjdG9uaWMgVXB3ZWxsaW5nIHZzLiBTaGF0dGVyLWFuZC1SZWFzc2VtYmxlJyxcbiAgICBicmllZmluZzpcbiAgICAgICdEZXNjZW5kIHBhc3QgTWlyYW5kYVx1MjAxOXMgaWNvbmljIFYtc2hhcGVkIENoZXZyb24gc3RyYXRhISBTY2FuIDQgZ2VvbG9naWNhbCBldmlkZW5jZSBiZWFjb25zIHdoaWxlIHdlYXZpbmcgdGhyb3VnaCBmYXN0ZXIgY2xpZmYtZmFjZSBzaHJhcG5lbCwgdGhlbiBjbGFzc2lmeSBlYWNoIGNsdWUuJyxcbiAgICB0YXJnZXREZXB0aEttOiAyMC4wLFxuICAgIHNocmFwbmVsUmF0ZTogMS4yNSxcbiAgICBzaHJhcG5lbFNwZWVkOiAxOTUsXG4gICAgaGFzQ3J5b1ZlbnRzOiBmYWxzZSxcbiAgICBldmlkZW5jZU5vZGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTJfbjEnLFxuICAgICAgICBkZXB0aEttOiAzLjgsXG4gICAgICAgIG9mZnNldFg6IDIzMCxcbiAgICAgICAgbGFiZWw6ICdOZXN0ZWQgVi1DaGV2cm9uIFJpZGdlcycsXG4gICAgICAgIGNsdWVUZXh0OiAnUGFyYWxsZWwgY29uY2VudHJpYyByaWRnZXMgY3VydmUgbmVhdGx5IGFyb3VuZCBhbiBvdmFsIGNlbnRlci4nLFxuICAgICAgICBmYXZvcnNUaGVvcnk6ICd1cHdlbGxpbmcnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMl9uMicsXG4gICAgICAgIGRlcHRoS206IDguNixcbiAgICAgICAgb2Zmc2V0WDogMTUwLFxuICAgICAgICBsYWJlbDogJ0ppZ3NhdyBUZXJyYWluIFNlYW0nLFxuICAgICAgICBjbHVlVGV4dDogJ0hlYXZpbHkgY3JhdGVyZWQgb2xkIGNydXN0IHNpdHMgYWJydXB0bHkgYmVzaWRlIHNtb290aCB5b3VuZyBncm9vdmVzLicsXG4gICAgICAgIGZhdm9yc1RoZW9yeTogJ3NoYXR0ZXInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMl9uMycsXG4gICAgICAgIGRlcHRoS206IDEzLjUsXG4gICAgICAgIG9mZnNldFg6IDI3MCxcbiAgICAgICAgbGFiZWw6ICdXYXJtIEljZSBEaWFwaXIgRG9tZScsXG4gICAgICAgIGNsdWVUZXh0OiAnTG93LWRlbnNpdHkgcHVyZSBpY2UgcHVzaGVkIHVwd2FyZCB0aHJvdWdoIGRlbnNlciByb2NreSBpY2UgbGF5ZXJzLicsXG4gICAgICAgIGZhdm9yc1RoZW9yeTogJ3Vwd2VsbGluZycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20yX240JyxcbiAgICAgICAgZGVwdGhLbTogMTcuOCxcbiAgICAgICAgb2Zmc2V0WDogMTkwLFxuICAgICAgICBsYWJlbDogJ0ltcGFjdCBNZWdhYnJlY2NpYSBMZW5zJyxcbiAgICAgICAgY2x1ZVRleHQ6ICdKdW1ibGVkIGFuZ3VsYXIgYmxvY2tzIHN1Z2dlc3QgYW5jaWVudCB2aW9sZW50IGFzdGVyb2lkIGNvbGxpc2lvbnMuJyxcbiAgICAgICAgZmF2b3JzVGhlb3J5OiAnc2hhdHRlcicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHV6emxlUXVlc3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTJfcTEnLFxuICAgICAgICBldmlkZW5jZVRpdGxlOiAnQ2x1ZSAxOiBBYnJ1cHQgSmlnc2F3IFRlcnJhaW4gU2VhbXMnLFxuICAgICAgICBvYnNlcnZhdGlvbjpcbiAgICAgICAgICAnQW5jaWVudCBjcmF0ZXJlZCB0ZXJyYWluIHN0b3BzIHN1ZGRlbmx5IHJpZ2h0IG5leHQgdG8gZ3Jvb3ZlZCByZWN0YW5ndWxhciBibG9ja3NcdTIwMTRsb29raW5nIGxpa2UgbWlzbWF0Y2hlZCBwdXp6bGUgcGllY2VzLicsXG4gICAgICAgIGNvcnJlY3RUaGVvcnk6ICdzaGF0dGVyJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ1llcyEgVGhhdCBkcmFtYXRpYyBwYXRjaHdvcmsgbG9vayBpcyBleGFjdGx5IHdoeSBlYXJseSBWb3lhZ2VyIDIgc2NpZW50aXN0cyBmaXJzdCBwcm9wb3NlZCB0aGUgU2hhdHRlci1hbmQtUmVhc3NlbWJsZSBoeXBvdGhlc2lzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20yX3EyJyxcbiAgICAgICAgZXZpZGVuY2VUaXRsZTogJ0NsdWUgMjogV2FybSBJY2UgRGlhcGlyIERvbWVzICYgQ29uY2VudHJpYyBDaGV2cm9ucycsXG4gICAgICAgIG9ic2VydmF0aW9uOlxuICAgICAgICAgICdJbnNpZGUgdGhlIGNvcm9uYWUsIHN5bW1ldHJpYyBWLXNoYXBlZCByaWRnZXMgYW5kIGJ1b3lhbnQgZG9tZXMgb2YgY2xlYW5lciBpY2Ugcm9zZSBzbW9vdGhseSBmcm9tIE1pcmFuZGFcdTIwMTlzIGludGVyaW9yLicsXG4gICAgICAgIGNvcnJlY3RUaGVvcnk6ICd1cHdlbGxpbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnRXhhY3RseSByaWdodCEgUmlzaW5nIHdhcm0taWNlIHBsdW1lcyAoXCJkaWFwaXJzXCIpIHBvd2VyZWQgYnkgdGlkYWwgaGVhdGluZyBmcm9tIFVyYW51c1x1MjAxOXMgb3RoZXIgbW9vbnMgbmVhdGx5IGV4cGxhaW4gdGhlIHN5bW1ldHJpYyBjb3JvbmFlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20yX3EzJyxcbiAgICAgICAgZXZpZGVuY2VUaXRsZTogJ0NsdWUgMzogQ3JhdGVyIENvdW50IEFnZSBEaWZmZXJlbmNlcycsXG4gICAgICAgIG9ic2VydmF0aW9uOlxuICAgICAgICAgICdUaGUgdGhyZWUgY29yb25hZSBoYXZlIGRpZmZlcmVudCBudW1iZXJzIG9mIGNyYXRlcnMsIG1lYW5pbmcgdGhleSBmb3JtZWQgYXQgZGlmZmVyZW50IHRpbWVzIHJhdGhlciB0aGFuIGFsbCBhdCBvbmNlIGFmdGVyIGEgc2luZ2xlIGJyZWFrdXAuJyxcbiAgICAgICAgY29ycmVjdFRoZW9yeTogJ3Vwd2VsbGluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdCcmlsbGlhbnQgZGVkdWN0aW9uISBCZWNhdXNlIHRoZSBjb3JvbmFlIGZvcm1lZCBhdCBkaWZmZXJlbnQgdGltZXMsIG1vZGVybiBwbGFuZXRhcnkgZ2VvbG9naXN0cyBmYXZvciBUZWN0b25pYyBVcHdlbGxpbmcgb3ZlciBhIHNpbmdsZSBzaGF0dGVyIGV2ZW50LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ0RlZXAgUGF0Y2h3b3JrIFN5bnRoZXNpcycsXG4gICAgc3VidGl0bGU6ICdGdWxsIDIwLWttIGhhemFyZCBkcm9wIHRocm91Z2ggY3J5by12ZW50cyAmIGNvcmUgc3RyYXRhJyxcbiAgICBicmllZmluZzpcbiAgICAgICdGaW5hbCBleHBlZGl0aW9uISBXYXRjaCBmb3Igc2lkZXdheXMgY3J5by1wbHVtZSBndXN0cyBhbG9uZyB0aGUgY2xpZmYgYXMgeW91IHNjYW4gNSBkZWVwLWNhbnlvbiBiZWFjb25zIGFuZCBjb21wbGV0ZSB5b3VyIHBsYW5ldGFyeSBnZW9sb2d5IHJlcG9ydC4nLFxuICAgIHRhcmdldERlcHRoS206IDIwLjAsXG4gICAgc2hyYXBuZWxSYXRlOiAxLjU1LFxuICAgIHNocmFwbmVsU3BlZWQ6IDIyNSxcbiAgICBoYXNDcnlvVmVudHM6IHRydWUsXG4gICAgZXZpZGVuY2VOb2RlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ20zX24xJyxcbiAgICAgICAgZGVwdGhLbTogMy4yLFxuICAgICAgICBvZmZzZXRYOiAxODAsXG4gICAgICAgIGxhYmVsOiAnVGlkYWwgUmVzb25hbmNlIExheWVyJyxcbiAgICAgICAgY2x1ZVRleHQ6ICdPcmJpdGFsIHR1Z3MgZnJvbSBVbWJyaWVsICYgQXJpZWwgb25jZSBmbGV4ZWQgTWlyYW5kYVx1MjAxOXMgaWN5IGNvcmUuJyxcbiAgICAgICAgZmF2b3JzVGhlb3J5OiAndXB3ZWxsaW5nJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTNfbjInLFxuICAgICAgICBkZXB0aEttOiA3LjAsXG4gICAgICAgIG9mZnNldFg6IDI3NSxcbiAgICAgICAgbGFiZWw6ICdDcnlvLVZlbnQgRnJhY3R1cmUnLFxuICAgICAgICBjbHVlVGV4dDogJ0FuY2llbnQgc2x1c2h5IHdhdGVyLWFtbW9uaWEgaWNlIHdlbGxlZCB1cCB0aHJvdWdoIGRlZXAgZmlzc3VyZXMuJyxcbiAgICAgICAgZmF2b3JzVGhlb3J5OiAndXB3ZWxsaW5nJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTNfbjMnLFxuICAgICAgICBkZXB0aEttOiAxMS4wLFxuICAgICAgICBvZmZzZXRYOiAxNTUsXG4gICAgICAgIGxhYmVsOiAnU2hhdHRlcmVkIFJpbSBNZWdhYmxvY2snLFxuICAgICAgICBjbHVlVGV4dDogJ0EgdGlsdGVkIGNydXN0YWwgc2xhYiBmcmFjdHVyZWQgZHVyaW5nIGVhcmx5IFNvbGFyIFN5c3RlbSBib21iYXJkbWVudC4nLFxuICAgICAgICBmYXZvcnNUaGVvcnk6ICdzaGF0dGVyJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTNfbjQnLFxuICAgICAgICBkZXB0aEttOiAxNC44LFxuICAgICAgICBvZmZzZXRYOiAyNjAsXG4gICAgICAgIGxhYmVsOiAnQ29yb25hIFVwbGlmdCBUZXJyYWNlJyxcbiAgICAgICAgY2x1ZVRleHQ6ICdTdGVwcGVkIGZhdWx0IHRlcnJhY2VzIG1hdGNoIHNsb3csIHJlcGVhdGVkIGludGVybmFsIGNvbnZlY3Rpb24uJyxcbiAgICAgICAgZmF2b3JzVGhlb3J5OiAndXB3ZWxsaW5nJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTNfbjUnLFxuICAgICAgICBkZXB0aEttOiAxOC4yLFxuICAgICAgICBvZmZzZXRYOiAxOTUsXG4gICAgICAgIGxhYmVsOiAnMjAta20gRmxvb3IgQ29yZSBTYW1wbGUnLFxuICAgICAgICBjbHVlVGV4dDogJ1B1cmUgY3J5c3RhbGxpbmUgd2F0ZXItaWNlIG1peGVkIHdpdGggZGFyayBvcmdhbmljLXJpY2ggZHVzdC4nLFxuICAgICAgICBmYXZvcnNUaGVvcnk6ICd1cHdlbGxpbmcnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHB1enpsZVF1ZXN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ20zX3ExJyxcbiAgICAgICAgZXZpZGVuY2VUaXRsZTogJ0ZpbmFsIFN5bnRoZXNpcyAxOiBUaWRhbCBIZWF0aW5nIEVuZ2luZScsXG4gICAgICAgIG9ic2VydmF0aW9uOlxuICAgICAgICAgICdPcmJpdGFsIGludGVyYWN0aW9ucyB3aXRoIFVyYW51c1x1MjAxOXMgbmVpZ2hib3JpbmcgbW9vbnMgKEFyaWVsIGFuZCBVbWJyaWVsKSBzcXVlZXplZCBNaXJhbmRhXHUyMDE5cyBpbnRlcmlvciwgY3JlYXRpbmcgaGVhdC4nLFxuICAgICAgICBjb3JyZWN0VGhlb3J5OiAndXB3ZWxsaW5nJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0NvcnJlY3QhIFRpZGFsIGhlYXRpbmcgcHJvdmlkZWQgdGhlIGVuZXJneSBuZWVkZWQgZm9yIFRlY3RvbmljIFVwd2VsbGluZ1x1MjAxNGV2ZW4gb24gYSB0aW55IGZyb3plbiBtb29uIGJpbGxpb25zIG9mIGtpbG9tZXRlcnMgZnJvbSB0aGUgU3VuLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20zX3EyJyxcbiAgICAgICAgZXZpZGVuY2VUaXRsZTogJ0ZpbmFsIFN5bnRoZXNpcyAyOiBXaGF0IEFib3V0IEVhcmx5IEltcGFjdHM/JyxcbiAgICAgICAgb2JzZXJ2YXRpb246XG4gICAgICAgICAgJ0FuY2llbnQgdGlsdGVkIG1lZ2FibG9ja3MgYW5kIGltcGFjdCBicmVjY2lhIHNob3cgTWlyYW5kYSB3YXMgc3RpbGwgYmF0dGVyZWQgYnkgZ2lhbnQgY29tZXRzIGFuZCBhc3Rlcm9pZHMgZWFybHkgaW4gaXRzIGhpc3RvcnkuJyxcbiAgICAgICAgY29ycmVjdFRoZW9yeTogJ3NoYXR0ZXInLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnV2VsbCBvYnNlcnZlZCEgV2hpbGUgU2hhdHRlci1hbmQtUmVhc3NlbWJsZSBpcyBubyBsb25nZXIgdGhlIG1haW4gZXhwbGFuYXRpb24gZm9yIHRoZSBjb3JvbmFlLCBiaWcgaW1wYWN0cyBzdGlsbCBoZWxwZWQgZnJhY3R1cmUgTWlyYW5kYVx1MjAxOXMgY3J1c3QuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU3VydmV5QXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbWlyYW5kYV9jbGlmZl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vbWlyYW5kYV9iZ20ubXAzJyxcbiAgICAgIGxhdW5jaDogJ2Fzc2V0cy9hdWRpby9sYXVuY2gud2F2JyxcbiAgICAgIHBpbmc6ICdhc3NldHMvYXVkaW8vcGluZy53YXYnLFxuICAgICAgY29sbGVjdDogJ2Fzc2V0cy9hdWRpby9jb2xsZWN0LndhdicsXG4gICAgICBoaXQ6ICdhc3NldHMvYXVkaW8vaGl0LndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgam91cm5hbDogJ2Fzc2V0cy9hdWRpby9qb3VybmFsX3NhdmUud2F2JyxcbiAgICAgIHRocnVzdGVyOiAnYXNzZXRzL2F1ZGlvL3RocnVzdGVyLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogJ2xhdW5jaCcgfCAncGluZycgfCAnY29sbGVjdCcgfCAnaGl0JyB8ICdjbGljaycgfCAnam91cm5hbCcgfCAndGhydXN0ZXInLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBKb3VybmFsRW50cnksIFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdtaXJhbmRhX3N1cnZleV9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNvbXBsZXRlZFR1dG9yaWFsOiBmYWxzZSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgdW5sb2NrZWRNaXNzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGpvdXJuYWw6IFtdLFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29tcGxldGVkVHV0b3JpYWw6IEJvb2xlYW4ocmF3LmNvbXBsZXRlZFR1dG9yaWFsKSxcbiAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cykgPyByYXcuc2VlbkNvbmNlcHRzLmZpbHRlcigocykgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKSA6IFtdLFxuICAgIHVubG9ja2VkTWlzc2lvbjpcbiAgICAgIE51bWJlci5pc0Zpbml0ZShyYXcudW5sb2NrZWRNaXNzaW9uKSAmJiAocmF3LnVubG9ja2VkTWlzc2lvbiBhcyBudW1iZXIpID49IDFcbiAgICAgICAgPyBNYXRoLm1pbigzLCBNYXRoLmZsb29yKHJhdy51bmxvY2tlZE1pc3Npb24gYXMgbnVtYmVyKSlcbiAgICAgICAgOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpICYmIChyYXcuaGlnaFNjb3JlIGFzIG51bWJlcikgPj0gMCA/IE1hdGguZmxvb3IocmF3LmhpZ2hTY29yZSBhcyBudW1iZXIpIDogMCxcbiAgICBqb3VybmFsOiBBcnJheS5pc0FycmF5KHJhdy5qb3VybmFsKSA/IChyYXcuam91cm5hbCBhcyBKb3VybmFsRW50cnlbXSkuc2xpY2UoMCwgMzApIDogW10sXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXR0YWNoQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+IGdldFNuYXBzaG90KCksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICBrZXk6IFNBVkVfS0VZLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgTUlTU0lPTlMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vZGF0YS9taXNzaW9ucyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIEpvdXJuYWxFbnRyeSwgUnVuVGVsZW1ldHJ5LCBTYXZlRGF0YSwgVGhlb3J5SWQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFN1cnZleUF1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBwZXJzaXN0U2F2ZSB9IGZyb20gJy4uL3N5c3RlbXMvc3RvcmFnZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgT3ZlcmxheUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRNaXNzaW9uOiAobWlzc2lvbklkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTGF1bmNoOiAoKSA9PiB2b2lkO1xuICBvbkFpbVNsaWRlcjogKGFuZ2xlRGVnOiBudW1iZXIsIHBvd2VyTXM6IG51bWJlcikgPT4gdm9pZDtcbiAgb25QaW5nOiAoKSA9PiB2b2lkO1xuICBvblN0ZWVyOiAoZGlyOiAnbGVmdCcgfCAncmlnaHQnLCBhY3RpdmU6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uUGF1c2VDaGFuZ2U6IChwYXVzZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGZvcm1hdFNpbVRpbWUodG90YWxTZWM6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IHMgPSBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHRvdGFsU2VjKSk7XG4gIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKHMgLyA2MCk7XG4gIGNvbnN0IHNlY3MgPSBzICUgNjA7XG4gIHJldHVybiBgJHtTdHJpbmcobWlucykucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcoc2VjcykucGFkU3RhcnQoMiwgJzAnKX1gO1xufVxuXG5leHBvcnQgY2xhc3MgT3ZlcmxheU1hbmFnZXIge1xuICBwcml2YXRlIGF1ZGlvOiBTdXJ2ZXlBdWRpbztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSBjYjogT3ZlcmxheUNhbGxiYWNrcztcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIGFpbUNvbnRyb2xzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FpbS1jb250cm9scycpITtcbiAgcHJpdmF0ZSBmbGlnaHRDb250cm9scyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmbGlnaHQtY29udHJvbHMnKSE7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgcHJpdmF0ZSBtb2RhbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29udGVudCcpITtcbiAgcHJpdmF0ZSB0b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBsYmxNaXNzaW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uJykhO1xuICBwcml2YXRlIGxibERlcHRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1kZXB0aCcpITtcbiAgcHJpdmF0ZSBsYmxUaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lJykhO1xuICBwcml2YXRlIGxibFZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdmVsJykhO1xuICBwcml2YXRlIGxibEJlYWNvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJlYWNvbnMnKSE7XG4gIHByaXZhdGUgbGJsU2hpZWxkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZWxkcycpITtcblxuICBwcml2YXRlIHNsaWRlckFuZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hbmdsZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyUG93ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXBvd2VyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBsYmxBbmdsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtYW5nbGUnKSE7XG4gIHByaXZhdGUgbGJsUG93ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLXBvd2VyJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgZmxpZ2h0SGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmbGlnaHQtaGludCcpITtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1cnJlbnRTY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGFjdGl2ZVJ1blRlbGVtZXRyeTogUnVuVGVsZW1ldHJ5IHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoYXVkaW86IFN1cnZleUF1ZGlvLCBzYXZlOiBTYXZlRGF0YSwgY2I6IE92ZXJsYXlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5zYXZlID0gc2F2ZTtcbiAgICB0aGlzLmNiID0gY2I7XG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIHRoaXMuYWRhcHRUb3VjaENvcHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRhcHRUb3VjaENvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgY29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChjb2Fyc2UpIHtcbiAgICAgIHRoaXMuZmxpZ2h0SGludC50ZXh0Q29udGVudCA9ICdUYXAgTGVmdCAvIFJpZ2h0IHRvIGRvZGdlIGljZSBcdTIwMjIgVGFwIExBU0VSIFBJTkcgdG8gc2NhbiBiZWFjb25zJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRNaXNzaW9uKHRoaXMuc2F2ZS51bmxvY2tlZE1pc3Npb24pO1xuICAgICAgaWYgKCF0aGlzLnNhdmUuY29tcGxldGVkVHV0b3JpYWwpIHtcbiAgICAgICAgdGhpcy5vcGVuVHV0b3JpYWxXaXphcmQoMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm9wZW5NaXNzaW9uQnJpZWYodGhpcy5zYXZlLnVubG9ja2VkTWlzc2lvbik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWpvdXJuYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5Kb3VybmFsQXJjaGl2ZSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1qb3VybmFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuSm91cm5hbEFyY2hpdmUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsV2l6YXJkKDApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3Qgc3luY1NsaWRlcnMgPSAoKSA9PiB7XG4gICAgICBjb25zdCBhID0gTnVtYmVyKHRoaXMuc2xpZGVyQW5nbGUudmFsdWUpO1xuICAgICAgY29uc3QgcCA9IE51bWJlcih0aGlzLnNsaWRlclBvd2VyLnZhbHVlKTtcbiAgICAgIHRoaXMubGJsQW5nbGUudGV4dENvbnRlbnQgPSBgJHthfVx1MDBCMGA7XG4gICAgICB0aGlzLmxibFBvd2VyLnRleHRDb250ZW50ID0gYCR7cH0gbS9zYDtcbiAgICAgIHRoaXMuY2Iub25BaW1TbGlkZXIoYSwgcCk7XG4gICAgfTtcbiAgICB0aGlzLnNsaWRlckFuZ2xlLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0Jywgc3luY1NsaWRlcnMpO1xuICAgIHRoaXMuc2xpZGVyUG93ZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBzeW5jU2xpZGVycyk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuY2Iub25MYXVuY2goKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGluZycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QaW5nKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBiaW5kSG9sZCA9IChpZDogc3RyaW5nLCBkaXI6ICdsZWZ0JyB8ICdyaWdodCcpID0+IHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3RhcnQgPSAoZTogRXZlbnQpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBlbC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgICAgdGhpcy5jYi5vblN0ZWVyKGRpciwgdHJ1ZSk7XG4gICAgICB9O1xuICAgICAgY29uc3QgZW5kID0gKCkgPT4ge1xuICAgICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgICAgdGhpcy5jYi5vblN0ZWVyKGRpciwgZmFsc2UpO1xuICAgICAgfTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgc3RhcnQpO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kKTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsIGVuZCk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kKTtcbiAgICB9O1xuICAgIGJpbmRIb2xkKCdidG4tc3RlZXItbGVmdCcsICdsZWZ0Jyk7XG4gICAgYmluZEhvbGQoJ2J0bi1zdGVlci1yaWdodCcsICdyaWdodCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHB1YmxpYyBzeW5jQWltU2xpZGVycyhhbmdsZURlZzogbnVtYmVyLCBwb3dlck1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNsaWRlckFuZ2xlLnZhbHVlID0gU3RyaW5nKGFuZ2xlRGVnKTtcbiAgICB0aGlzLnNsaWRlclBvd2VyLnZhbHVlID0gU3RyaW5nKHBvd2VyTXMpO1xuICAgIHRoaXMubGJsQW5nbGUudGV4dENvbnRlbnQgPSBgJHthbmdsZURlZ31cdTAwQjBgO1xuICAgIHRoaXMubGJsUG93ZXIudGV4dENvbnRlbnQgPSBgJHtwb3dlck1zfSBtL3NgO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTY3JlZW4gPSBzY3JlZW47XG4gICAgY29uc3QgaXNUaXRsZSA9IHNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAnYWltaW5nJyAmJiBzY3JlZW4gIT09ICdmYWxsaW5nJyk7XG4gICAgdGhpcy5haW1Db250cm9scy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdhaW1pbmcnKTtcbiAgICB0aGlzLmZsaWdodENvbnRyb2xzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ2ZhbGxpbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUZWxlbWV0cnkodDoge1xuICAgIG1pc3Npb25JZDogbnVtYmVyO1xuICAgIGRlcHRoS206IG51bWJlcjtcbiAgICBzaW1Ecm9wU2Vjb25kczogbnVtYmVyO1xuICAgIHZlbG9jaXR5TXM6IG51bWJlcjtcbiAgICBiZWFjb25zU2Nhbm5lZDogbnVtYmVyO1xuICAgIGJlYWNvbnNUb3RhbDogbnVtYmVyO1xuICAgIHNoaWVsZHM6IG51bWJlcjtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMubGJsTWlzc2lvbi50ZXh0Q29udGVudCA9IGAke3QubWlzc2lvbklkfSAvICR7TUlTU0lPTlMubGVuZ3RofWA7XG4gICAgdGhpcy5sYmxEZXB0aC50ZXh0Q29udGVudCA9IGAke3QuZGVwdGhLbS50b0ZpeGVkKDEpfSBrbWA7XG4gICAgdGhpcy5sYmxUaW1lLnRleHRDb250ZW50ID0gZm9ybWF0U2ltVGltZSh0LnNpbURyb3BTZWNvbmRzKTtcbiAgICB0aGlzLmxibFZlbC50ZXh0Q29udGVudCA9IGAke3QudmVsb2NpdHlNcy50b0ZpeGVkKDEpfSBtL3NgO1xuICAgIHRoaXMubGJsQmVhY29ucy50ZXh0Q29udGVudCA9IGAke3QuYmVhY29uc1NjYW5uZWR9IC8gJHt0LmJlYWNvbnNUb3RhbH1gO1xuICAgIHRoaXMubGJsU2hpZWxkcy50ZXh0Q29udGVudCA9ICdcdTI2NjYnLnJlcGVhdCh0LnNoaWVsZHMpICsgJ1x1MjVDNycucmVwZWF0KE1hdGgubWF4KDAsIDMgLSB0LnNoaWVsZHMpKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgMzIwMCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Nb2RhbChodG1sOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmNiLm9uUGF1c2VDaGFuZ2UodHJ1ZSk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2Iub25QYXVzZUNoYW5nZShmYWxzZSk7XG4gIH1cblxuICAvLyAxLiBJbnRlcmFjdGl2ZSBJbnRyb2R1Y3RvcnkgVHV0b3JpYWwgV2l6YXJkXG4gIHB1YmxpYyBvcGVuVHV0b3JpYWxXaXphcmQoc3RlcEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcEluZGV4XTtcbiAgICBjb25zdCBpc0xhc3QgPSBzdGVwSW5kZXggPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDE7XG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cImNoZXZyb24tc3RyaXBlXCI+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPiR7c3RlcC5leWVicm93fTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3N0ZXAudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7c3RlcC5ib2R5fTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveFwiPjxzdHJvbmc+UXVpY2sgVGlwOjwvc3Ryb25nPiAke3N0ZXAudGlwfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAke3N0ZXBJbmRleCA+IDAgPyAnPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgaWQ9XCJ0dXQtcHJldlwiIHR5cGU9XCJidXR0b25cIj5CYWNrPC9idXR0b24+JyA6ICc8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnlcIiBpZD1cInR1dC1za2lwXCIgdHlwZT1cImJ1dHRvblwiPlNraXAgSW50cm88L2J1dHRvbj4nfVxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuXCIgaWQ9XCJ0dXQtbmV4dFwiIHR5cGU9XCJidXR0b25cIj4ke2lzTGFzdCA/ICdCZWdpbiBNaXNzaW9uIDEnIDogJ05leHQgU3RlcCd9PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRUdXRvcmlhbCA9IHRydWU7XG4gICAgICB2b2lkIHBlcnNpc3RTYXZlKHRoaXMuc2F2ZSk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXByZXYnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5UdXRvcmlhbFdpemFyZChzdGVwSW5kZXggLSAxKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBpZiAoaXNMYXN0KSB7XG4gICAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRUdXRvcmlhbCA9IHRydWU7XG4gICAgICAgIHZvaWQgcGVyc2lzdFNhdmUodGhpcy5zYXZlKTtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRJZk5ldygndmVyb25hX3J1cGVzJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm9wZW5UdXRvcmlhbFdpemFyZChzdGVwSW5kZXggKyAxKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIC8vIDIuIE1pc3Npb24gQnJpZWYgTW9kYWxcbiAgcHVibGljIG9wZW5NaXNzaW9uQnJpZWYobWlzc2lvbklkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlMuZmluZCgobSkgPT4gbS5pZCA9PT0gbWlzc2lvbklkKSA/PyBNSVNTSU9OU1swXTtcbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwiY2hldnJvbi1zdHJpcGVcIj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+TWlzc2lvbiBCcmllZiAke21pc3Npb24uaWR9IG9mICR7TUlTU0lPTlMubGVuZ3RofTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke21pc3Npb24udGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7bWlzc2lvbi5icmllZmluZ308L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2FsbG91dC1ib3hcIj5cbiAgICAgICAgPHN0cm9uZz5TdXJ2ZXkgR29hbHM6PC9zdHJvbmc+IFJlYWNoIHRoZSA8c3Ryb25nPjIwLjAga208L3N0cm9uZz4gY2FueW9uIGZsb29yIFx1MjAyMiBTY2FuIDxzdHJvbmc+JHttaXNzaW9uLmV2aWRlbmNlTm9kZXMubGVuZ3RofSBFdmlkZW5jZSBCZWFjb25zPC9zdHJvbmc+IFx1MjAyMiBEb2RnZSBmYWxsaW5nIGljZSBzaHJhcG5lbCR7bWlzc2lvbi5oYXNDcnlvVmVudHMgPyAnICYgY3J5by12ZW50IGd1c3RzJyA6ICcnfS5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAke1xuICAgICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZE1pc3Npb24gPiAxXG4gICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1zZWNvbmRhcnlcIiBpZD1cImJyaWVmLXNlbGVjdFwiIHR5cGU9XCJidXR0b25cIj5BbGwgTWlzc2lvbnM8L2J1dHRvbj5gXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0blwiIGlkPVwiYnJpZWYtZ29cIiB0eXBlPVwiYnV0dG9uXCI+RGVwbG95IHRvIFJpbTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnJpZWYtc2VsZWN0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuTWlzc2lvblNlbGVjdG9yKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JyaWVmLWdvJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRNaXNzaW9uKG1pc3Npb24uaWQpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdElmTmV3KCd2ZXJvbmFfcnVwZXMnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbk1pc3Npb25TZWxlY3RvcigpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkcyA9IE1JU1NJT05TLm1hcCgobSkgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBtLmlkIDw9IHRoaXMuc2F2ZS51bmxvY2tlZE1pc3Npb247XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2hvaWNlLWJ0blwiIGRhdGEtbWlkPVwiJHttLmlkfVwiICR7dW5sb2NrZWQgPyAnJyA6ICdkaXNhYmxlZCBzdHlsZT1cIm9wYWNpdHk6MC40NTtjdXJzb3I6bm90LWFsbG93ZWRcIid9PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj5NaXNzaW9uICR7bS5pZH06ICR7bS50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWRlc2NcIj4ke3VubG9ja2VkID8gbS5zdWJ0aXRsZSA6ICdDb21wbGV0ZSB0aGUgcHJldmlvdXMgbWlzc2lvbiB0byB1bmxvY2suJ308L2Rpdj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cImNoZXZyb24tc3RyaXBlXCI+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPlZlcm9uYSBSdXBlcyBFeHBlZGl0aW9uIE1hcDwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5TZWxlY3QgU3VydmV5IE1pc3Npb248L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1ncmlkXCI+JHtjYXJkc308L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgaWQ9XCJzZWwtY2xvc2VcIiB0eXBlPVwiYnV0dG9uXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J1dHRvbltkYXRhLW1pZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBOdW1iZXIoYnRuLmRhdGFzZXQubWlkKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLm9wZW5NaXNzaW9uQnJpZWYoaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gMy4gQXV0by1Qb3AgUGxhaW4tTGFuZ3VhZ2UgQ29uY2VwdCBFeHBsYW5hdGlvbiBXaXphcmRcbiAgcHVibGljIHRyaWdnZXJDb25jZXB0SWZOZXcoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgY29uc3QgY2FyZCA9IENPTkNFUFRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG4gICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgdm9pZCBwZXJzaXN0U2F2ZSh0aGlzLnNhdmUpO1xuXG4gICAgdGhpcy5vcGVuTW9kYWwoYFxuICAgICAgPGRpdiBjbGFzcz1cImNoZXZyb24tc3RyaXBlXCI+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPiR7Y2FyZC5leWVicm93fTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NhcmQudGl0bGV9PC9oMj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveFwiPjxzdHJvbmc+SW4gUGxhaW4gV29yZHMgKCR7Y2FyZC50ZXJtQmFkZ2V9KTo8L3N0cm9uZz48YnIvPiR7Y2FyZC5wbGFpbkRlZmluaXRpb259PC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIiBzdHlsZT1cImNvbG9yOnZhcigtLXRleHQtbXV0ZWQpO2ZvbnQtc2l6ZToxNHB4O1wiPjxzdHJvbmc+UmVhbC1Xb3JsZCBTY2llbmNlOjwvc3Ryb25nPiAke2NhcmQucmVhbFdvcmxkTGlua308L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG5cIiBpZD1cImNvbmNlcHQtb2tcIiB0eXBlPVwiYnV0dG9uXCI+R290IEl0IFx1MjAxNCBSZXN1bWUgU3VydmV5PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICAvLyA0LiBQb3N0LURlc2NlbnQgSGFuZGxlciAtPiBUaGVvcnkgUHV6emxlIG9yIFJldHJ5XG4gIHB1YmxpYyBoYW5kbGVSdW5GaW5pc2hlZCh0ZWxlbWV0cnk6IFJ1blRlbGVtZXRyeSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlUnVuVGVsZW1ldHJ5ID0gdGVsZW1ldHJ5O1xuICAgIGlmICghdGVsZW1ldHJ5LmNvbXBsZXRlZEZsb29yKSB7XG4gICAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaGV2cm9uLXN0cmlwZVwiPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZXllYnJvd1wiPlByb2JlIEh1bGwgRGFtYWdlZDwvZGl2PlxuICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkRlc2NlbnQgSW50ZXJydXB0ZWQgYXQgJHt0ZWxlbWV0cnkubWF4RGVwdGhLbS50b0ZpeGVkKDEpfSBrbTwvaDI+XG4gICAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPkZhbGxpbmcgaWNlIHNocmFwbmVsIGtub2NrZWQgb3V0IHRoZSBwcm9iZVx1MjAxOXMgc2hpZWxkcyBiZWZvcmUgcmVhY2hpbmcgdGhlIDIwLjAga20gZmxvb3IuIFlvdSBzdGlsbCBnYXRoZXJlZCB2YWx1YWJsZSBhbHRpbWV0ZXIgZGF0YSE8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJqb3VybmFsLW1ldHJpY3NcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWJveFwiPjxkaXYgY2xhc3M9XCJodWQtbGFiZWxcIj5EZXB0aCBSZWFjaGVkPC9kaXY+PGRpdiBjbGFzcz1cImh1ZC12YWx1ZSBjeWFuXCI+JHt0ZWxlbWV0cnkubWF4RGVwdGhLbS50b0ZpeGVkKDEpfSBrbTwvZGl2PjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYm94XCI+PGRpdiBjbGFzcz1cImh1ZC1sYWJlbFwiPk1pcmFuZGEgRHJvcCBUaW1lPC9kaXY+PGRpdiBjbGFzcz1cImh1ZC12YWx1ZVwiPiR7Zm9ybWF0U2ltVGltZSh0ZWxlbWV0cnkuc2ltRHJvcFNlY29uZHMpfTwvZGl2PjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNlY29uZGFyeVwiIGlkPVwiZmFpbC1sb2dcIiB0eXBlPVwiYnV0dG9uXCI+TG9nIFBhcnRpYWwgRGF0YTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG5cIiBpZD1cImZhaWwtcmV0cnlcIiB0eXBlPVwiYnV0dG9uXCI+UmV0cnkgTWlzc2lvbjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGApO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZhaWwtcmV0cnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHRoaXMuY2Iub25TdGFydE1pc3Npb24odGVsZW1ldHJ5Lm1pc3Npb25JZCk7XG4gICAgICB9KTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmYWlsLWxvZycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLm9wZW5GaWVsZEpvdXJuYWxMb2dnZXIodGVsZW1ldHJ5LCAnUGFydGlhbCBkcm9wIGRhdGEgbG9nZ2VkIGJlZm9yZSBjYW55b24gZmxvb3IuJyk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBSZWFjaGVkIDIwLWttIGZsb29yISBJbnRyb2R1Y2UgVGVjdG9uaWMgdnMuIFNoYXR0ZXIgY29uY2VwdCBpZiBmaXJzdCB0aW1lLCB0aGVuIGxhdW5jaCBzdGVwLWJ5LXN0ZXAgR2VvbG9neSBUaGVvcnkgUHV6emxlXG4gICAgY29uc3Qgc2hvd1B1enpsZSA9ICgpID0+IHRoaXMub3BlblRoZW9yeVB1enpsZVN0ZXAodGVsZW1ldHJ5LCAwLCAwKTtcbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ3RlY3RvbmljX3ZzX3NoYXR0ZXInKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKCd0ZWN0b25pY192c19zaGF0dGVyJyk7XG4gICAgICB2b2lkIHBlcnNpc3RTYXZlKHRoaXMuc2F2ZSk7XG4gICAgICBjb25zdCBjYXJkID0gQ09OQ0VQVFMudGVjdG9uaWNfdnNfc2hhdHRlcjtcbiAgICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNoZXZyb24tc3RyaXBlXCI+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+MjAuMCBrbSBDYW55b24gRmxvb3IgUmVhY2hlZCEgXHUyMDIyICR7Y2FyZC5leWVicm93fTwvZGl2PlxuICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7Y2FyZC50aXRsZX08L2gyPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FsbG91dC1ib3hcIj48c3Ryb25nPkluIFBsYWluIFdvcmRzOjwvc3Ryb25nPjxici8+JHtjYXJkLnBsYWluRGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCIgc3R5bGU9XCJjb2xvcjp2YXIoLS10ZXh0LW11dGVkKTtmb250LXNpemU6MTRweDtcIj48c3Ryb25nPlJlYWwtV29ybGQgU2NpZW5jZTo8L3N0cm9uZz4gJHtjYXJkLnJlYWxXb3JsZExpbmt9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0blwiIGlkPVwicHV6emxlLWludHJvLW5leHRcIiB0eXBlPVwiYnV0dG9uXCI+QW5hbHl6ZSBZb3VyIEV2aWRlbmNlPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYCk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHV6emxlLWludHJvLW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgc2hvd1B1enpsZSgpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNob3dQdXp6bGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5UaGVvcnlQdXp6bGVTdGVwKHRlbGVtZXRyeTogUnVuVGVsZW1ldHJ5LCBxSWR4OiBudW1iZXIsIGNvcnJlY3RTb0ZhcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TLmZpbmQoKG0pID0+IG0uaWQgPT09IHRlbGVtZXRyeS5taXNzaW9uSWQpID8/IE1JU1NJT05TWzBdO1xuICAgIGNvbnN0IHEgPSBtaXNzaW9uLnB1enpsZVF1ZXN0aW9uc1txSWR4XTtcbiAgICBpZiAoIXEpIHtcbiAgICAgIHRlbGVtZXRyeS5wdXp6bGVTY29yZSA9IGNvcnJlY3RTb0ZhcjtcbiAgICAgIHRlbGVtZXRyeS5zY29yZSArPSBjb3JyZWN0U29GYXIgKiAyMDA7XG4gICAgICBjb25zdCBzdW1tYXJ5ID1cbiAgICAgICAgbWlzc2lvbi5pZCA9PT0gMVxuICAgICAgICAgID8gJ05vcm1hbCBmYXVsdCBzY2FycHMgJiBsb3cgZ3Jhdml0eSBmYXZvciBUZWN0b25pYyBVcHdlbGxpbmcuJ1xuICAgICAgICAgIDogbWlzc2lvbi5pZCA9PT0gMlxuICAgICAgICAgICAgPyAnU3ltbWV0cmljIGNoZXZyb25zICYgZGlmZmVyaW5nIGFnZXMgZmF2b3IgVGVjdG9uaWMgVXB3ZWxsaW5nIG92ZXIgYSBzaW5nbGUgc2hhdHRlci4nXG4gICAgICAgICAgICA6ICdUaWRhbCBoZWF0aW5nIGRyb3ZlIFRlY3RvbmljIFVwd2VsbGluZywgYWxvbmdzaWRlIGVhcmx5IGltcGFjdCBmcmFjdHVyaW5nLic7XG4gICAgICB0aGlzLm9wZW5GaWVsZEpvdXJuYWxMb2dnZXIodGVsZW1ldHJ5LCBzdW1tYXJ5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChgXG4gICAgICA8ZGl2IGNsYXNzPVwiY2hldnJvbi1zdHJpcGVcIj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+R2VvbG9neSBFdmlkZW5jZSBQdXp6bGUgXHUyMDIyIFN0ZXAgJHtxSWR4ICsgMX0gb2YgJHttaXNzaW9uLnB1enpsZVF1ZXN0aW9ucy5sZW5ndGh9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7cS5ldmlkZW5jZVRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke3Eub2JzZXJ2YXRpb259PC9wPlxuICAgICAgPHAgc3R5bGU9XCJmb250LXNpemU6MTNweDtjb2xvcjp2YXIoLS1jeWFuLWJyaWdodCk7bWFyZ2luOjAgMCA4cHggMDtcIj48c3Ryb25nPldoaWNoIHRoZW9yeSBkb2VzIHRoaXMgZ2VvbG9naWNhbCBjbHVlIGJlc3Qgc3VwcG9ydD88L3N0cm9uZz48L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWdyaWRcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG5cIiBpZD1cImFucy11cHdlbGxpbmdcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS10aXRsZVwiPlRlY3RvbmljIFVwd2VsbGluZzwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZGVzY1wiPldhcm0gYnVveWFudCBpY2Ugcm9zZSBmcm9tIE1pcmFuZGFcdTIwMTlzIGludGVyaW9yLCBzdHJldGNoaW5nIHRoZSBjcnVzdCBpbnRvIGNsaWZmcyAmIGNoZXZyb25zLjwvZGl2PlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1idG5cIiBpZD1cImFucy1zaGF0dGVyXCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj5TaGF0dGVyICZhbXA7IFJlYXNzZW1ibGU8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWRlc2NcIj5HaWFudCBpbXBhY3RzIHNtYXNoZWQgTWlyYW5kYSBpbnRvIHBpZWNlcyB0aGF0IGNsdW1wZWQgYmFjayB0b2dldGhlciBsaWtlIGEgamlnc2F3IHB1enpsZS48L2Rpdj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgaWQ9XCJwdXp6bGUtZmVlZGJhY2tcIiBjbGFzcz1cImNhbGxvdXQtYm94IGhpZGRlblwiPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGhpZGRlblwiIGlkPVwicHV6emxlLWNvbnRpbnVlXCIgdHlwZT1cImJ1dHRvblwiPkNvbnRpbnVlPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGxldCBhbnN3ZXJlZCA9IGZhbHNlO1xuICAgIGNvbnN0IGhhbmRsZUFuc3dlciA9IChwaWNrZWQ6IFRoZW9yeUlkKSA9PiB7XG4gICAgICBpZiAoYW5zd2VyZWQpIHJldHVybjtcbiAgICAgIGFuc3dlcmVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGlzQ29ycmVjdCA9IHBpY2tlZCA9PT0gcS5jb3JyZWN0VGhlb3J5O1xuICAgICAgY29uc3QgbmV4dFNjb3JlID0gaXNDb3JyZWN0ID8gY29ycmVjdFNvRmFyICsgMSA6IGNvcnJlY3RTb0ZhcjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheShpc0NvcnJlY3QgPyAnY29sbGVjdCcgOiAnY2xpY2snKTtcblxuICAgICAgY29uc3QgYnRuVXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5zLXVwd2VsbGluZycpITtcbiAgICAgIGNvbnN0IGJ0blNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Fucy1zaGF0dGVyJykhO1xuICAgICAgKHBpY2tlZCA9PT0gJ3Vwd2VsbGluZycgPyBidG5VcCA6IGJ0blNoKS5jbGFzc0xpc3QuYWRkKGlzQ29ycmVjdCA/ICdjb3JyZWN0JyA6ICd3cm9uZycpO1xuICAgICAgaWYgKCFpc0NvcnJlY3QpIHtcbiAgICAgICAgKHEuY29ycmVjdFRoZW9yeSA9PT0gJ3Vwd2VsbGluZycgPyBidG5VcCA6IGJ0blNoKS5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGZiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1enpsZS1mZWVkYmFjaycpITtcbiAgICAgIGZiLmlubmVySFRNTCA9IGA8c3Ryb25nPiR7aXNDb3JyZWN0ID8gJ0dyZWF0IEFuYWx5c2lzIScgOiAnQ2xvc2UhIEhlcmVcdTIwMTlzIFdoeTonfTwvc3Ryb25nPiAke3EuZXhwbGFuYXRpb259YDtcbiAgICAgIGZiLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgICBjb25zdCBjb250ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1enpsZS1jb250aW51ZScpITtcbiAgICAgIGNvbnQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb250LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMub3BlblRoZW9yeVB1enpsZVN0ZXAodGVsZW1ldHJ5LCBxSWR4ICsgMSwgbmV4dFNjb3JlKTtcbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5zLXVwd2VsbGluZycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhhbmRsZUFuc3dlcigndXB3ZWxsaW5nJykpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbnMtc2hhdHRlcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhhbmRsZUFuc3dlcignc2hhdHRlcicpKTtcbiAgfVxuXG4gIC8vIDUuIFBvc3QtUnVuIEZpZWxkIEpvdXJuYWwgRGF0YSBMb2dnZXJcbiAgcHJpdmF0ZSBvcGVuRmllbGRKb3VybmFsTG9nZ2VyKHRlbGVtZXRyeTogUnVuVGVsZW1ldHJ5LCB0aGVvcnlDb25jbHVzaW9uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBoYXNOZXh0TWlzc2lvbiA9IHRlbGVtZXRyeS5jb21wbGV0ZWRGbG9vciAmJiB0ZWxlbWV0cnkubWlzc2lvbklkIDwgTUlTU0lPTlMubGVuZ3RoO1xuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJjaGV2cm9uLXN0cmlwZVwiPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWV5ZWJyb3dcIj5Qb3N0LVJ1biBGaWVsZCBKb3VybmFsIFx1MjAyMiBEYXRhIFZlcmlmaWNhdGlvbjwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5Mb2cgRXhwZWRpdGlvbiAjJHt0aGlzLnNhdmUuam91cm5hbC5sZW5ndGggKyAxfTogJHt0ZWxlbWV0cnkubWlzc2lvblRpdGxlfTwvaDI+XG4gICAgICA8ZGl2IGNsYXNzPVwiam91cm5hbC1tZXRyaWNzXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYm94XCI+PGRpdiBjbGFzcz1cImh1ZC1sYWJlbFwiPkxhc2VyIEFsdGltZXRlciBIZWlnaHQ8L2Rpdj48ZGl2IGNsYXNzPVwiaHVkLXZhbHVlIGN5YW5cIj4ke3RlbGVtZXRyeS5tYXhEZXB0aEttLnRvRml4ZWQoMSl9IGttPC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYm94XCI+PGRpdiBjbGFzcz1cImh1ZC1sYWJlbFwiPk1pcmFuZGEgRnJlZWZhbGwgVGltZTwvZGl2PjxkaXYgY2xhc3M9XCJodWQtdmFsdWVcIj4ke2Zvcm1hdFNpbVRpbWUodGVsZW1ldHJ5LnNpbURyb3BTZWNvbmRzKX08L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1ib3hcIj48ZGl2IGNsYXNzPVwiaHVkLWxhYmVsXCI+UGVhayBEZXNjZW50IFNwZWVkPC9kaXY+PGRpdiBjbGFzcz1cImh1ZC12YWx1ZSBtaW50XCI+JHt0ZWxlbWV0cnkucGVha1ZlbG9jaXR5TXMudG9GaXhlZCgxKX0gbS9zPC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtYm94XCI+PGRpdiBjbGFzcz1cImh1ZC1sYWJlbFwiPkJlYWNvbnMgJmFtcDsgUHV6emxlPC9kaXY+PGRpdiBjbGFzcz1cImh1ZC12YWx1ZSBhbWJlclwiPiR7dGVsZW1ldHJ5LmJlYWNvbnNTY2FubmVkfS8ke3RlbGVtZXRyeS5iZWFjb25zVG90YWx9IFx1MjAyMiAke3RlbGVtZXRyeS5wdXp6bGVTY29yZX0vJHt0ZWxlbWV0cnkucHV6emxlVG90YWx9PC9kaXY+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxsYWJlbCBjbGFzcz1cImpvdXJuYWwtY2hlY2tcIj5cbiAgICAgICAgPGlucHV0IHR5cGU9XCJjaGVja2JveFwiIGlkPVwiY2hrLWFsdFwiIGNoZWNrZWQgLz5cbiAgICAgICAgPHNwYW4+VmVyaWZpZWQgVmVyb25hIFJ1cGVzIGNsaWZmIGVsZXZhdGlvbiAmYW1wOyAwLjA3OSBtL3NcdTAwQjIgc2xvdy1tb3Rpb24gZHJvcCB0ZWxlbWV0cnk8L3NwYW4+XG4gICAgICA8L2xhYmVsPlxuICAgICAgPGxhYmVsIGNsYXNzPVwiam91cm5hbC1jaGVja1wiPlxuICAgICAgICA8aW5wdXQgdHlwZT1cImNoZWNrYm94XCIgaWQ9XCJjaGstdGhlb3J5XCIgY2hlY2tlZCAvPlxuICAgICAgICA8c3Bhbj5Mb2dnZWQgZ2VvbG9naWNhbCBjb25jbHVzaW9uOiA8ZW0+JHt0aGVvcnlDb25jbHVzaW9ufTwvZW0+PC9zcGFuPlxuICAgICAgPC9sYWJlbD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tYW1iZXJcIiBpZD1cImJ0bi1zYXZlLWpvdXJuYWxcIiB0eXBlPVwiYnV0dG9uXCI+U2F2ZSB0byBGaWVsZCBKb3VybmFsICgrJHt0ZWxlbWV0cnkuc2NvcmV9IHB0cyk8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zYXZlLWpvdXJuYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBlbnRyeTogSm91cm5hbEVudHJ5ID0ge1xuICAgICAgICBpZDogYGVudHJ5XyR7RGF0ZS5ub3coKX1gLFxuICAgICAgICB0aW1lc3RhbXA6IG5ldyBEYXRlKCkudG9Mb2NhbGVUaW1lU3RyaW5nKFtdLCB7IGhvdXI6ICcyLWRpZ2l0JywgbWludXRlOiAnMi1kaWdpdCcgfSksXG4gICAgICAgIG1pc3Npb25JZDogdGVsZW1ldHJ5Lm1pc3Npb25JZCxcbiAgICAgICAgbWlzc2lvblRpdGxlOiB0ZWxlbWV0cnkubWlzc2lvblRpdGxlLFxuICAgICAgICBtYXhEZXB0aEttOiB0ZWxlbWV0cnkubWF4RGVwdGhLbSxcbiAgICAgICAgc2ltRHJvcFNlY29uZHM6IHRlbGVtZXRyeS5zaW1Ecm9wU2Vjb25kcyxcbiAgICAgICAgcGVha1ZlbG9jaXR5TXM6IHRlbGVtZXRyeS5wZWFrVmVsb2NpdHlNcyxcbiAgICAgICAgYmVhY29uc1NjYW5uZWQ6IHRlbGVtZXRyeS5iZWFjb25zU2Nhbm5lZCxcbiAgICAgICAgYmVhY29uc1RvdGFsOiB0ZWxlbWV0cnkuYmVhY29uc1RvdGFsLFxuICAgICAgICB0aGVvcnlDb25jbHVzaW9uLFxuICAgICAgICBzY29yZTogdGVsZW1ldHJ5LnNjb3JlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuc2F2ZS5qb3VybmFsLnVuc2hpZnQoZW50cnkpO1xuICAgICAgaWYgKHRoaXMuc2F2ZS5qb3VybmFsLmxlbmd0aCA+IDIwKSB0aGlzLnNhdmUuam91cm5hbC5wb3AoKTtcbiAgICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0ZWxlbWV0cnkuc2NvcmUpO1xuICAgICAgaWYgKHRlbGVtZXRyeS5jb21wbGV0ZWRGbG9vciAmJiB0ZWxlbWV0cnkubWlzc2lvbklkID49IHRoaXMuc2F2ZS51bmxvY2tlZE1pc3Npb24pIHtcbiAgICAgICAgdGhpcy5zYXZlLnVubG9ja2VkTWlzc2lvbiA9IE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCwgdGVsZW1ldHJ5Lm1pc3Npb25JZCArIDEpO1xuICAgICAgfVxuICAgICAgdm9pZCBwZXJzaXN0U2F2ZSh0aGlzLnNhdmUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdqb3VybmFsJyk7XG5cbiAgICAgIC8vIE9mZmVyIG5leHQgbWlzc2lvbiBvciByZXBsYXlcbiAgICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNoZXZyb24tc3RyaXBlXCI+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+RmllbGQgRW50cnkgU2F2ZWQgXHUyMDIyIEJlc3QgU2NvcmU6ICR7dGhpcy5zYXZlLmhpZ2hTY29yZX08L2Rpdj5cbiAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2hhc05leHRNaXNzaW9uID8gJ05leHQgU3VydmV5IFVubG9ja2VkIScgOiAnRXhwZWRpdGlvbiBMb2dnZWQhJ308L2gyPlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5Zb3VyIG1lYXN1cmVtZW50cyBvZiBNaXJhbmRhXHUyMDE5cyAyMC1rbSBpY2UgY2xpZmYgYXJlIHNhZmVseSByZWNvcmRlZCBpbiB5b3VyIEZpZWxkIEpvdXJuYWwuPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgaWQ9XCJwb3N0LWpvdXJuYWxcIiB0eXBlPVwiYnV0dG9uXCI+VmlldyBKb3VybmFsPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc2Vjb25kYXJ5XCIgaWQ9XCJwb3N0LXJlcGxheVwiIHR5cGU9XCJidXR0b25cIj5SZXBsYXkgTWlzc2lvbiAke3RlbGVtZXRyeS5taXNzaW9uSWR9PC9idXR0b24+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIGhhc05leHRNaXNzaW9uXG4gICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG5cIiBpZD1cInBvc3QtbmV4dFwiIHR5cGU9XCJidXR0b25cIj5NaXNzaW9uICR7dGVsZW1ldHJ5Lm1pc3Npb25JZCArIDF9PC9idXR0b24+YFxuICAgICAgICAgICAgICA6IGA8YnV0dG9uIGNsYXNzPVwiYnRuXCIgaWQ9XCJwb3N0LWFsbFwiIHR5cGU9XCJidXR0b25cIj5TZWxlY3QgTWlzc2lvbjwvYnV0dG9uPmBcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYCk7XG5cbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb3N0LWpvdXJuYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5vcGVuSm91cm5hbEFyY2hpdmUoKTtcbiAgICAgIH0pO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bvc3QtcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB0aGlzLmNiLm9uU3RhcnRNaXNzaW9uKHRlbGVtZXRyeS5taXNzaW9uSWQpO1xuICAgICAgfSk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9zdC1uZXh0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMub3Blbk1pc3Npb25CcmllZih0ZWxlbWV0cnkubWlzc2lvbklkICsgMSk7XG4gICAgICB9KTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb3N0LWFsbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLm9wZW5NaXNzaW9uU2VsZWN0b3IoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5Kb3VybmFsQXJjaGl2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBlbnRyaWVzSHRtbCA9XG4gICAgICB0aGlzLnNhdmUuam91cm5hbC5sZW5ndGggPT09IDBcbiAgICAgICAgPyAnPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCIgc3R5bGU9XCJjb2xvcjp2YXIoLS10ZXh0LW11dGVkKVwiPk5vIGZpZWxkIGVudHJpZXMgbG9nZ2VkIHlldCEgQ29tcGxldGUgYSBkZXNjZW50IGRvd24gVmVyb25hIFJ1cGVzIHRvIHJlY29yZCB5b3VyIGZpcnN0IHBsYW5ldGFyeSBnZW9sb2d5IG1lYXN1cmVtZW50cy48L3A+J1xuICAgICAgICA6IHRoaXMuc2F2ZS5qb3VybmFsXG4gICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAoZSkgPT4gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImpvdXJuYWwtaGlzdG9yeS1pdGVtXCI+XG4gICAgICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJjb2xvcjp2YXIoLS1jeWFuLWJyaWdodClcIj5NaXNzaW9uICR7ZS5taXNzaW9uSWR9OiAke2UubWlzc2lvblRpdGxlfTwvc3Ryb25nPlxuICAgICAgICAgICAgICA8c3BhbiBzdHlsZT1cImZsb2F0OnJpZ2h0O2NvbG9yOnZhcigtLWFtYmVyKVwiPiR7ZS5zY29yZX0gcHRzPC9zcGFuPjxici8+XG4gICAgICAgICAgICAgIERlcHRoOiA8c3Ryb25nPiR7ZS5tYXhEZXB0aEttLnRvRml4ZWQoMSl9IGttPC9zdHJvbmc+IFx1MjAyMiBNaXJhbmRhIFRpbWU6IDxzdHJvbmc+JHtmb3JtYXRTaW1UaW1lKGUuc2ltRHJvcFNlY29uZHMpfTwvc3Ryb25nPiBcdTIwMjIgUGVhayBTcGVlZDogPHN0cm9uZz4ke2UucGVha1ZlbG9jaXR5TXMudG9GaXhlZCgxKX0gbS9zPC9zdHJvbmc+IFx1MjAyMiBCZWFjb25zOiA8c3Ryb25nPiR7ZS5iZWFjb25zU2Nhbm5lZH0vJHtlLmJlYWNvbnNUb3RhbH08L3N0cm9uZz48YnIvPlxuICAgICAgICAgICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOnZhcigtLXRleHQtbXV0ZWQpXCI+Tm90ZTogJHtlLnRoZW9yeUNvbmNsdXNpb259PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYCxcbiAgICAgICAgICAgIClcbiAgICAgICAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJjaGV2cm9uLXN0cmlwZVwiPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWV5ZWJyb3dcIj5PdXRlci1Nb29uIEdlb2xvZ2lzdCBMb2dib29rIFx1MjAyMiBIaWdoIFNjb3JlOiAke3RoaXMuc2F2ZS5oaWdoU2NvcmV9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPk1pcmFuZGEgRmllbGQgSm91cm5hbCAoJHt0aGlzLnNhdmUuam91cm5hbC5sZW5ndGh9IEVudHJpZXMpPC9oMj5cbiAgICAgIDxkaXY+JHtlbnRyaWVzSHRtbH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0blwiIGlkPVwiYXJjaC1jbG9zZVwiIHR5cGU9XCJidXR0b25cIj5DbG9zZSBKb3VybmFsPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcmNoLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0TGFzdFRlbGVtZXRyeSgpOiBSdW5UZWxlbWV0cnkgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5hY3RpdmVSdW5UZWxlbWV0cnk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFBTSxzQkFBc0I7QUFDNUIsTUFBTSxrQkFBa0I7QUFDeEIsTUFBTSxhQUFhO0FBRW5CLE1BQU0sV0FBd0M7QUFBQSxJQUNuRCxjQUFjO0FBQUEsTUFDWixJQUFJO0FBQUEsTUFDSixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxpQkFDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLGFBQWE7QUFBQSxNQUNYLElBQUk7QUFBQSxNQUNKLFNBQVM7QUFBQSxNQUNULE9BQU87QUFBQSxNQUNQLFdBQVc7QUFBQSxNQUNYLGlCQUNFO0FBQUEsTUFDRixlQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsaUJBQWlCO0FBQUEsTUFDZixJQUFJO0FBQUEsTUFDSixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxpQkFDRTtBQUFBLE1BQ0YsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLGtCQUFrQjtBQUFBLE1BQ2hCLElBQUk7QUFBQSxNQUNKLFNBQVM7QUFBQSxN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Q0EsaUJBQWlCO0FBQUEsUUFDZjtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osZUFBZTtBQUFBLFVBQ2YsYUFDRTtBQUFBLFVBQ0YsZUFBZTtBQUFBLFVBQ2YsYUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixlQUFlO0FBQUEsVUFDZixhQUNFO0FBQUEsVUFDRixlQUFlO0FBQUEsVUFDZixhQUNFO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLGVBQWU7QUFBQSxVQUNmLGFBQ0U7QUFBQSxVQUNGLGVBQWU7QUFBQSxVQUNmLGFBQ0U7QUFBQSxRQUNKO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixVQUNFO0FBQUEsTUFDRixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxlQUFlO0FBQUEsUUFDYjtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osU0FBUztBQUFBLFVBQ1QsU0FBUztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osU0FBUztBQUFBLFVBQ1QsU0FBUztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osU0FBUztBQUFBLFVBQ1QsU0FBUztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osU0FBUztBQUFBLFVBQ1QsU0FBUztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFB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
