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

  // ../tmp/pf-build-phaser-shim-5ArMhE/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-5ArMhE/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/EnceladusScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/enceladusData.ts
  var WORLD_WIDTH = 2400;
  var WORLD_HEIGHT = 1800;
  var PROBE_START = { x: 1090, y: 1290 };
  var TIGER_STRIPES = [
    {
      id: "alexandria",
      name: "Alexandria Sulcus",
      subtitle: "Western Tidal Fracture",
      points: [
        { x: 340, y: 1280 },
        { x: 520, y: 1020 },
        { x: 700, y: 740 },
        { x: 890, y: 420 }
      ]
    },
    {
      id: "cairo",
      name: "Cairo Sulcus",
      subtitle: "Central-West Plume Corridor",
      points: [
        { x: 720, y: 1460 },
        { x: 930, y: 1150 },
        { x: 1140, y: 820 },
        { x: 1320, y: 460 }
      ]
    },
    {
      id: "baghdad",
      name: "Baghdad Sulcus",
      subtitle: "High-Flux Hydrothermal Rift",
      points: [
        { x: 1160, y: 1520 },
        { x: 1380, y: 1190 },
        { x: 1580, y: 860 },
        { x: 1760, y: 470 }
      ]
    },
    {
      id: "damascus",
      name: "Damascus Sulcus",
      subtitle: "Eastern Cryovolcanic Trench",
      points: [
        { x: 1580, y: 1460 },
        { x: 1790, y: 1140 },
        { x: 1980, y: 820 },
        { x: 2120, y: 510 }
      ]
    }
  ];
  var THERMAL_ANOMALIES = [
    { id: "an_cairo_s", stripeId: "cairo", name: "Cairo South Hotspot", x: 955, y: 1110, tempKelvin: 186, fluxMw: 210 },
    { id: "an_cairo_n", stripeId: "cairo", name: "Cairo North Fissure", x: 1265, y: 565, tempKelvin: 192, fluxMw: 245 },
    { id: "an_baghdad_s", stripeId: "baghdad", name: "Baghdad Deep Warmth", x: 1390, y: 1175, tempKelvin: 197, fluxMw: 280 },
    { id: "an_baghdad_n", stripeId: "baghdad", name: "Baghdad Crest Vent", x: 1700, y: 590, tempKelvin: 194, fluxMw: 260 },
    { id: "an_alex_s", stripeId: "alexandria", name: "Alexandria Ice Ridge", x: 540, y: 990, tempKelvin: 174, fluxMw: 165 },
    { id: "an_alex_n", stripeId: "alexandria", name: "Alexandria North Seam", x: 830, y: 525, tempKelvin: 179, fluxMw: 185 },
    { id: "an_damascus_s", stripeId: "damascus", name: "Damascus Thermal Trench", x: 1805, y: 1120, tempKelvin: 189, fluxMw: 230 },
    { id: "an_damascus_n", stripeId: "damascus", name: "Damascus Plume Head", x: 2065, y: 635, tempKelvin: 195, fluxMw: 255 }
  ];
  var CRYO_VENTS = [
    { id: "v_cairo_mid", stripeId: "cairo", name: "Cairo Geyser Alpha", x: 1115, y: 860, plumeRadius: 155, h2Richness: 1.05, saltRichness: 1, turbulencePeriod: 6.5 },
    { id: "v_baghdad_mid", stripeId: "baghdad", name: "Baghdad Super-Plume", x: 1555, y: 905, plumeRadius: 170, h2Richness: 1.25, saltRichness: 1.15, turbulencePeriod: 5.8 },
    { id: "v_alex_mid", stripeId: "alexandria", name: "Alexandria Frost Jet", x: 685, y: 760, plumeRadius: 145, h2Richness: 0.9, saltRichness: 1.1, turbulencePeriod: 7.2 },
    { id: "v_damascus_mid", stripeId: "damascus", name: "Damascus Hydro-Vent", x: 1945, y: 870, plumeRadius: 160, h2Richness: 1.15, saltRichness: 1.2, turbulencePeriod: 6 },
    { id: "v_cairo_north", stripeId: "cairo", name: "Cairo High Spire", x: 1205, y: 695, plumeRadius: 140, h2Richness: 1, saltRichness: 0.95, turbulencePeriod: 6.8 },
    { id: "v_baghdad_south", stripeId: "baghdad", name: "Baghdad Rift Plume", x: 1320, y: 1410, plumeRadius: 145, h2Richness: 1.1, saltRichness: 1.05, turbulencePeriod: 6.4 }
  ];
  var TUTORIAL_STEPS = [
    {
      id: "move",
      desktopText: "Use WASD or Arrow keys (or drag) to fly toward the glowing golden-teal Tiger Stripe hotspot.",
      touchText: "Drag anywhere on the ice to pilot your probe toward the glowing Tiger Stripe hotspot."
    },
    {
      id: "scan",
      desktopText: "Hover inside the hotspot ring to map the Tiger Stripe heat anomaly with your Thermal Mapper.",
      touchText: "Hold position inside the hotspot ring to map the Tiger Stripe heat anomaly."
    },
    {
      id: "plume",
      desktopText: "Fly directly into a glowing turquoise plume! Press Shift/E (or tap SPEC) to boost sampling speed.",
      touchText: "Fly directly into a glowing turquoise plume! Tap SPEC to boost Mass Spectrometer speed."
    },
    {
      id: "vent",
      desktopText: "Watch your Heat gauge! Press Space (or tap VENT) to vent excess heat safely and dodge sparkling crystals.",
      touchText: "Watch your Heat gauge! Tap VENT HEAT to release excess thermal load safely and dodge sparkling crystals."
    }
  ];
  var DISCOVERY_TOPICS = {
    tiger_stripes: {
      id: "tiger_stripes",
      kicker: "Geology & Planetary Heat",
      title: "Tiger Stripes & Tidal Heating",
      plainDefinition: "Enceladus is a tiny 500-km ice moon that should have frozen solid billions of years ago. Instead, Saturn\u2019s strong gravity stretches and squeezes Enceladus as it orbits\u2014creating friction called tidal heating that keeps a warm ocean alive beneath the ice!",
      realWorldConnection: 'Astrobiology Workflow: Real infrared spectrometers map warm fractures ("Tiger Stripes") up to 190 Kelvin\u2014much warmer than the surrounding icy crust\u2014to locate where ocean water reaches the surface.',
      shortGlossary: "Warm south-polar ice cracks heated by Saturn\u2019s gravitational squeeze (tidal heating)."
    },
    mass_spectrometer: {
      id: "mass_spectrometer",
      kicker: "Instrument Briefing",
      title: "Fly-Through Mass Spectrometer",
      plainDefinition: 'A Mass Spectrometer is a chemical "scale" that catches tiny gas and ice molecules as your probe flies through a geyser plume, weighing them to identify water, salts, and hydrogen.',
      realWorldConnection: "High-Speed Mode boosts sampling rate by 2.6\xD7\u2014just like increasing instrument intake\u2014but draws more electrical power and builds up thermal load faster.",
      shortGlossary: "A space instrument that weighs tiny plume molecules to identify water, salts, and H\u2082."
    },
    molecular_h2: {
      id: "molecular_h2",
      kicker: "Astrobiology Breakthrough",
      title: "Molecular Hydrogen (H\u2082) = Microbe Food!",
      plainDefinition: "Molecular hydrogen (H\u2082) forms when hot rocky seafloor minerals react with salty liquid water. On Earth, deep-sea microbes eat H\u2082 and carbon dioxide to live in total darkness without sunlight!",
      realWorldConnection: "Finding H\u2082 alongside organic salts and heat gives Enceladus a real seafloor energy budget\u2014all the key ingredients for potential microbial life.",
      shortGlossary: "Chemical fuel (H\u2082) made by hot seafloor rocks reacting with water\u2014food for deep-sea microbes."
    },
    silica_crystals: {
      id: "silica_crystals",
      kicker: "Plume Hazard & Clue",
      title: "Silica Crystal Debris Fields",
      plainDefinition: "Watch for bright diamond sparkle glints inside plumes! Those sharp silica (quartz-like rock) grains are blasted up from Enceladus\u2019s rocky ocean floor.",
      realWorldConnection: "Dodge them to protect your probe\u2019s hull\u2014yet scientists love silica nanoparticles because they prove hot water (over 90\xB0C) is circulating through rock at the bottom of Enceladus\u2019s ocean!",
      shortGlossary: "Sharp rock-mineral grains from hot seafloor vents; hazardous to probes, exciting for scientists."
    },
    thermal_turbulence: {
      id: "thermal_turbulence",
      kicker: "Flight Dynamics",
      title: "Supersonic Thermal Turbulence",
      plainDefinition: "Enceladus\u2019s cryovolcanoes shoot water vapor out faster than the speed of sound! Sudden pressure surges create gusts of turbulence that push your probe off course.",
      realWorldConnection: "Counter-steer smoothly into the glowing teal wind ribbons so you stay aligned with the plume core without colliding with crystal shards.",
      shortGlossary: "Sudden supersonic gas gusts from active vents that push spacecraft off course."
    },
    system_overload: {
      id: "system_overload",
      kicker: "Thermal Management",
      title: "System Overload & Cryo-Venting",
      plainDefinition: "Running your High-Speed Spectrometer inside warm plumes fills your probe\u2019s Thermal Load. Triggering a controlled System Overload safely vents excess heat into space!",
      realWorldConnection: "Controlled venting cools your instruments, recycles waste heat into emergency battery power, and pushes nearby silica debris away. Waiting until 100% heat causes an Overheat Stall.",
      shortGlossary: "Releasing built-up instrument heat in a controlled pulse to cool down and recover power."
    },
    saturn_ering: {
      id: "saturn_ering",
      kicker: "Planetary Scale",
      title: "Painting Saturn\u2019s E-Ring",
      plainDefinition: "Most of the icy mist from Enceladus\u2019s plumes escapes the tiny moon\u2019s weak gravity and spreads into orbit\u2014creating Saturn\u2019s vast, shimmering outer E-Ring!",
      realWorldConnection: "Every time you measure plume ice flux, you track how one tiny 500-km snowball feeds a glowing ring stretching hundreds of thousands of kilometers around Saturn.",
      shortGlossary: "Saturn\u2019s huge outer ice ring, continuously fed by Enceladus\u2019s south-polar geysers."
    }
  };

  // src/scenes/EnceladusScene.ts
  var EnceladusScene = class extends import_phaser.default.Scene {
    services;
    screen = "title";
    paused = false;
    victoryShown = false;
    // World display objects
    iceTile;
    stripeGfx;
    plumeGfx;
    worldFxGfx;
    hudCanvasGfx;
    probeSprite;
    anomalies = [];
    vents = [];
    crystals = [];
    motes = [];
    shockwaves = [];
    callouts = [];
    // Probe & mission state
    probe;
    progress;
    discoveredThisRun = /* @__PURE__ */ new Set();
    tutorialStep = 0;
    // 0..3, -1 when done
    simTime = 0;
    hudSyncAccum = 0;
    sampleChimeAccum = 0;
    thrusterSfxAccum = 0;
    screenShakeTimer = 0;
    screenShakeIntensity = 0;
    // Input state
    keys;
    pointerDown = false;
    pointerWorldX = PROBE_START.x;
    pointerWorldY = PROBE_START.y;
    gamepadSpecPrev = false;
    gamepadVentPrev = false;
    onResizeBound;
    constructor() {
      super({ key: "EnceladusScene" });
    }
    setServices(services) {
      this.services = services;
    }
    preload() {
      if (!this.textures.exists("ice_tile")) {
        this.load.image("ice_tile", "assets/backgrounds/enceladus_ice_tile.png");
      }
      if (!this.textures.exists("probe")) {
        this.load.image("probe", "assets/sprites/probe.png");
      }
      if (!this.textures.exists("vent_geyser")) {
        this.load.image("vent_geyser", "assets/sprites/vent_geyser.png");
      }
      if (!this.textures.exists("silica_crystal")) {
        this.load.image("silica_crystal", "assets/sprites/silica_crystal.png");
      }
      if (!this.textures.exists("thermal_node")) {
        this.load.image("thermal_node", "assets/sprites/thermal_node.png");
      }
    }
    create() {
      this.resetRunState();
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.iceTile = this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, "ice_tile").setDepth(0);
      this.stripeGfx = this.add.graphics().setDepth(2);
      this.drawTigerStripes();
      this.plumeGfx = this.add.graphics().setDepth(5);
      this.anomalies = THERMAL_ANOMALIES.map((def) => {
        const sprite = this.add.image(def.x, def.y, "thermal_node").setScale(0.36).setDepth(4);
        const label = this.add.text(def.x, def.y + 52, `${def.name}
${def.tempKelvin} K`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#053147",
          backgroundColor: "rgba(232, 251, 255, 0.82)",
          padding: { x: 6, y: 3 },
          align: "center"
        }).setOrigin(0.5, 0).setDepth(6);
        return { def, sprite, label, progress: 0, mapped: false };
      });
      this.vents = CRYO_VENTS.map((def, idx) => {
        const sprite = this.add.image(def.x, def.y, "vent_geyser").setScale(0.46).setDepth(4);
        return {
          def,
          sprite,
          surgeTimer: 2.2 + idx * 0.9,
          surgeActive: 0,
          surgeAngle: idx * Math.PI / 3,
          crystalSpawnTimer: 1.5 + idx * 0.5,
          plumePulsePhase: idx * 1.1
        };
      });
      this.probeSprite = this.add.image(this.probe.x, this.probe.y, "probe").setScale(0.34).setDepth(12);
      this.worldFxGfx = this.add.graphics().setDepth(14);
      this.hudCanvasGfx = this.add.graphics().setScrollFactor(0).setDepth(30);
      this.seedInitialPlumeParticles();
      this.cameras.main.centerOn(this.probe.x, this.probe.y);
      this.cameras.main.startFollow(this.probeSprite, true, 0.09, 0.09);
      this.setupInputs();
      this.applyResponsiveLayout(this.scale.gameSize);
      this.onResizeBound = (gameSize) => {
        this.applyResponsiveLayout(gameSize);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
      });
      if (this.services?.hud) {
        this.services.hud.setScreen(this.screen);
        this.services.hud.updateTelemetry(this.probe, this.progress);
      }
    }
    resetRunState() {
      this.paused = false;
      this.victoryShown = false;
      this.simTime = 0;
      this.hudSyncAccum = 0;
      this.sampleChimeAccum = 0;
      this.thrusterSfxAccum = 0;
      this.screenShakeTimer = 0;
      this.tutorialStep = 0;
      this.pointerDown = false;
      this.pointerWorldX = PROBE_START.x;
      this.pointerWorldY = PROBE_START.y;
      this.discoveredThisRun.clear();
      for (const c of this.crystals) c.sprite.destroy();
      this.crystals = [];
      for (const f of this.callouts) f.text.destroy();
      this.callouts = [];
      this.motes = [];
      this.shockwaves = [];
      this.probe = {
        x: PROBE_START.x,
        y: PROBE_START.y,
        vx: 0,
        vy: 0,
        angle: -Math.PI / 2,
        energy: 100,
        thermal: 12,
        hull: 100,
        spectrometerHigh: false,
        overheatTimer: 0,
        ventCooldown: 0,
        invulnTimer: 0
      };
      this.progress = {
        anomaliesMapped: 0,
        totalAnomalies: THERMAL_ANOMALIES.length,
        h2Percent: 0,
        saltsPercent: 0,
        eRingPercent: 0,
        score: 0,
        habitabilityIndex: 0,
        activeZone: "South Polar Ice Plain"
      };
    }
    drawTigerStripes() {
      const g = this.stripeGfx;
      g.clear();
      for (const stripe of TIGER_STRIPES) {
        const pts = stripe.points;
        const curve = new import_phaser.default.Curves.Spline(pts.map((p) => new import_phaser.default.Math.Vector2(p.x, p.y)));
        const sampled = curve.getPoints(44);
        g.lineStyle(54, 58847, 0.14);
        g.beginPath();
        g.moveTo(sampled[0].x, sampled[0].y);
        for (let i = 1; i < sampled.length; i++) g.lineTo(sampled[i].x, sampled[i].y);
        g.strokePath();
        g.lineStyle(26, 51416, 0.34);
        g.beginPath();
        g.moveTo(sampled[0].x, sampled[0].y);
        for (let i = 1; i < sampled.length; i++) g.lineTo(sampled[i].x, sampled[i].y);
        g.strokePath();
        g.lineStyle(11, 36776, 0.65);
        g.beginPath();
        g.moveTo(sampled[0].x, sampled[0].y);
        for (let i = 1; i < sampled.length; i++) g.lineTo(sampled[i].x, sampled[i].y);
        g.strokePath();
        g.lineStyle(3.5, 13172735, 0.92);
        g.beginPath();
        g.moveTo(sampled[0].x, sampled[0].y);
        for (let i = 1; i < sampled.length; i++) g.lineTo(sampled[i].x, sampled[i].y);
        g.strokePath();
        const midPt = sampled[Math.floor(sampled.length * 0.14)];
        this.add.text(midPt.x, midPt.y + 34, stripe.name.toUpperCase(), {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#006a80",
          backgroundColor: "rgba(244, 252, 255, 0.78)",
          padding: { x: 7, y: 3 }
        }).setOrigin(0.5).setDepth(3);
      }
    }
    seedInitialPlumeParticles() {
      for (const vent of this.vents) {
        for (let i = 0; i < 16; i++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = Math.random() * vent.def.plumeRadius * 0.8;
          this.motes.push({
            x: vent.def.x + Math.cos(ang) * dist,
            y: vent.def.y + Math.sin(ang) * dist,
            vx: Math.cos(ang) * (20 + Math.random() * 42),
            vy: Math.sin(ang) * (20 + Math.random() * 42),
            size: 3 + Math.random() * 6,
            alpha: 0.45 + Math.random() * 0.4,
            life: Math.random() * 1.6,
            maxLife: 1.8 + Math.random() * 1.1,
            color: i % 3 === 0 ? 16777215 : i % 3 === 1 ? 4126704 : 9370111
          });
        }
      }
    }
    setupInputs() {
      if (this.input.keyboard) {
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          shift: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT),
          e: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          m: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M)
        };
        this.keys.shift.on("down", () => {
          if (this.screen === "playing" && !this.paused) this.toggleSpectrometer();
        });
        this.keys.e.on("down", () => {
          if (this.screen === "playing" && !this.paused) this.toggleSpectrometer();
        });
        this.keys.space.on("down", () => {
          if (this.screen === "playing" && !this.paused) this.triggerOverloadVent();
        });
        this.keys.m.on("down", () => {
          if (this.services) {
            const muted = this.services.audio.toggleMute();
            this.services.hud.setMuteLabel(muted);
          }
        });
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        this.services?.audio.unlockAndStartBgm();
        this.pointerDown = true;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = wp.x;
        this.pointerWorldY = wp.y;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerDown || this.screen !== "playing" || this.paused) return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = wp.x;
        this.pointerWorldY = wp.y;
      });
      this.input.on("pointerup", () => {
        this.pointerDown = false;
      });
    }
    applyResponsiveLayout(gameSize) {
      const w = Math.max(320, gameSize.width);
      const h = Math.max(320, gameSize.height);
      const minDim = Math.min(w, h);
      const zoom = import_phaser.default.Math.Clamp(minDim / 680, 0.72, 1.08);
      this.cameras.main.setZoom(zoom);
    }
    // ---------- PUBLIC CONTROL API ----------
    startMission() {
      this.services?.audio.unlockAndStartBgm();
      if (this.screen === "gameover" || this.screen === "victory") {
        this.scene.restart();
        this.screen = "playing";
        return;
      }
      this.screen = "playing";
      this.paused = false;
      this.services?.hud.setScreen("playing");
      this.services?.hud.updateTutorial(this.tutorialStep);
      this.services?.hud.updateTelemetry(this.probe, this.progress);
    }
    restartMission() {
      this.services?.audio.unlockAndStartBgm();
      this.screen = "playing";
      this.scene.restart();
      this.time.delayedCall(0, () => {
        this.services?.hud.setScreen("playing");
        this.services?.hud.updateTutorial(this.tutorialStep);
      });
    }
    keepExploring() {
      this.paused = false;
      this.screen = "playing";
      this.services?.hud.hideEndModal();
    }
    skipTutorial() {
      this.tutorialStep = -1;
      this.services?.hud.updateTutorial(-1);
    }
    setPaused(value) {
      this.paused = value;
    }
    toggleSpectrometer() {
      if (this.screen !== "playing" || this.paused) return;
      if (!this.probe.spectrometerHigh && this.probe.energy < 10) {
        this.spawnCallout(this.probe.x, this.probe.y - 34, "LOW ENERGY!", "#ff9d3b");
        return;
      }
      this.probe.spectrometerHigh = !this.probe.spectrometerHigh;
      this.services?.audio.playSpecToggle(this.probe.spectrometerHigh);
      this.spawnCallout(
        this.probe.x,
        this.probe.y - 36,
        this.probe.spectrometerHigh ? "HIGH-SPEED SPEC ON (2.6\xD7)" : "SPEC: STANDARD",
        this.probe.spectrometerHigh ? "#00e5df" : "#bfefff"
      );
    }
    triggerOverloadVent() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.probe.ventCooldown > 0 || this.probe.overheatTimer > 0) return;
      if (this.probe.thermal < 28) {
        this.spawnCallout(this.probe.x, this.probe.y - 36, "HEAT BELOW 28%", "#bfefff");
        return;
      }
      const heatVented = Math.min(this.probe.thermal, 58);
      this.probe.thermal = Math.max(8, this.probe.thermal - heatVented);
      const energyGain = Math.round(heatVented * 0.42);
      this.probe.energy = Math.min(100, this.probe.energy + energyGain);
      this.probe.ventCooldown = 3.2;
      this.services?.audio.playOverloadVent();
      this.triggerShake(0.28, 7);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(25);
      }
      this.shockwaves.push({
        x: this.probe.x,
        y: this.probe.y,
        radius: 26,
        maxRadius: 230,
        alpha: 0.95,
        color: 62958
      });
      let cleared = 0;
      for (let i = this.crystals.length - 1; i >= 0; i--) {
        const c = this.crystals[i];
        const d = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, c.x, c.y);
        if (d < 235) {
          c.sprite.destroy();
          this.crystals.splice(i, 1);
          cleared++;
        }
      }
      const msg = cleared > 0 ? `OVERLOAD VENT! +${energyGain}% PWR \u2022 ${cleared} SHARDS CLEARED` : `OVERLOAD VENT! -${Math.round(heatVented)}% HEAT \u2022 +${energyGain}% PWR`;
      this.spawnCallout(this.probe.x, this.probe.y - 42, msg, "#00f5ee");
      this.progress.score += 35 + cleared * 25;
      if (this.tutorialStep === 3) {
        this.tutorialStep = -1;
        this.services?.hud.updateTutorial(-1);
        this.spawnCallout(this.probe.x, this.probe.y - 72, "TUTORIAL COMPLETE!", "#ffca57");
      }
    }
    getSnapshotState() {
      return {
        screen: this.screen,
        score: Math.round(this.progress?.score ?? 0),
        lives: Math.ceil((this.probe?.hull ?? 100) / 34),
        player: {
          x: Math.round(this.probe?.x ?? PROBE_START.x),
          y: Math.round(this.probe?.y ?? PROBE_START.y),
          energy: Math.round(this.probe?.energy ?? 100),
          thermal: Math.round(this.probe?.thermal ?? 12),
          hull: Math.round(this.probe?.hull ?? 100),
          spectrometerHigh: Boolean(this.probe?.spectrometerHigh)
        },
        progress: { ...this.progress ?? {} },
        tutorialStep: this.tutorialStep,
        paused: this.paused
      };
    }
    // ---------- MAIN LOOP & DETERMINISTIC STEP ----------
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (dt <= 0) return;
      if (this.screen === "title") {
        this.simTime += dt;
        this.updateVentsAndPlumes(dt, false);
        this.updateMotesAndShockwaves(dt);
        this.probeSprite.setPosition(
          PROBE_START.x + Math.cos(this.simTime * 0.45) * 85,
          PROBE_START.y - 110 + Math.sin(this.simTime * 0.65) * 45
        );
        this.probeSprite.setRotation(Math.sin(this.simTime * 0.45) * 0.25);
        this.renderDynamicWorldFx();
        return;
      }
      if (this.paused || this.screen === "gameover") {
        this.renderDynamicWorldFx();
        return;
      }
      this.simTime += dt;
      this.updateProbeFlight(dt);
      this.updateAnomalies(dt);
      this.updateVentsAndPlumes(dt, true);
      this.updateCrystals(dt);
      this.updateMotesAndShockwaves(dt);
      this.updateCallouts(dt);
      this.updateHabitabilityScore();
      if (this.screenShakeTimer > 0) {
        this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
        const sx = (Math.random() - 0.5) * this.screenShakeIntensity * 2;
        const sy = (Math.random() - 0.5) * this.screenShakeIntensity * 2;
        this.cameras.main.setFollowOffset(sx, sy);
      } else {
        this.cameras.main.setFollowOffset(0, 0);
      }
      this.renderDynamicWorldFx();
      this.renderMinimapAndPointers();
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.06) {
        this.hudSyncAccum = 0;
        this.services?.hud.updateTelemetry(this.probe, this.progress);
      }
    }
    updateProbeFlight(dt) {
      if (this.probe.ventCooldown > 0) this.probe.ventCooldown = Math.max(0, this.probe.ventCooldown - dt);
      if (this.probe.invulnTimer > 0) this.probe.invulnTimer = Math.max(0, this.probe.invulnTimer - dt);
      if (this.probe.overheatTimer > 0) {
        this.probe.overheatTimer = Math.max(0, this.probe.overheatTimer - dt);
        this.probe.thermal = Math.max(45, this.probe.thermal - 24 * dt);
        this.probe.vx *= Math.pow(0.25, dt);
        this.probe.vy *= Math.pow(0.25, dt);
        this.probe.x = import_phaser.default.Math.Clamp(this.probe.x + this.probe.vx * dt, 70, WORLD_WIDTH - 70);
        this.probe.y = import_phaser.default.Math.Clamp(this.probe.y + this.probe.vy * dt, 70, WORLD_HEIGHT - 70);
        this.probeSprite.setPosition(this.probe.x, this.probe.y);
        return;
      }
      let ix = 0;
      let iy = 0;
      if (this.keys) {
        if (this.keys.left.isDown || this.keys.a.isDown) ix -= 1;
        if (this.keys.right.isDown || this.keys.d.isDown) ix += 1;
        if (this.keys.up.isDown || this.keys.w.isDown) iy -= 1;
        if (this.keys.down.isDown || this.keys.s.isDown) iy += 1;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const gx = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0] : 0;
        const gy = Math.abs(pad.axes[1] ?? 0) > 0.18 ? pad.axes[1] : 0;
        if (gx !== 0 || gy !== 0) {
          ix = gx;
          iy = gy;
        }
        const specBtn = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
        if (specBtn && !this.gamepadSpecPrev) this.toggleSpectrometer();
        this.gamepadSpecPrev = specBtn;
        const ventBtn = Boolean(pad.buttons[1]?.pressed || pad.buttons[3]?.pressed);
        if (ventBtn && !this.gamepadVentPrev) this.triggerOverloadVent();
        this.gamepadVentPrev = ventBtn;
      }
      if (ix === 0 && iy === 0 && this.pointerDown) {
        const dx = this.pointerWorldX - this.probe.x;
        const dy = this.pointerWorldY - this.probe.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          const strength = Math.min(1, dist / 110);
          ix = dx / dist * strength;
          iy = dy / dist * strength;
        }
      }
      const mag = Math.hypot(ix, iy);
      if (mag > 1) {
        ix /= mag;
        iy /= mag;
      }
      const thrustAccel = this.probe.energy > 5 ? 690 : 390;
      this.probe.vx += ix * thrustAccel * dt;
      this.probe.vy += iy * thrustAccel * dt;
      const drag = Math.pow(0.11, dt);
      this.probe.vx *= drag;
      this.probe.vy *= drag;
      const maxSpeed = 330;
      const speed = Math.hypot(this.probe.vx, this.probe.vy);
      if (speed > maxSpeed) {
        this.probe.vx = this.probe.vx / speed * maxSpeed;
        this.probe.vy = this.probe.vy / speed * maxSpeed;
      }
      this.probe.x = import_phaser.default.Math.Clamp(this.probe.x + this.probe.vx * dt, 70, WORLD_WIDTH - 70);
      this.probe.y = import_phaser.default.Math.Clamp(this.probe.y + this.probe.vy * dt, 70, WORLD_HEIGHT - 70);
      if (mag > 0.08) {
        const targetAngle = Math.atan2(iy, ix);
        this.probe.angle = import_phaser.default.Math.Angle.RotateTo(this.probe.angle, targetAngle, 7.5 * dt);
        this.thrusterSfxAccum += dt;
        if (this.thrusterSfxAccum > 0.34) {
          this.thrusterSfxAccum = 0;
          this.services?.audio.playThrusterPulse();
        }
        if (Math.random() < 0.65) {
          const backX = this.probe.x - Math.cos(this.probe.angle) * 30;
          const backY = this.probe.y - Math.sin(this.probe.angle) * 30;
          this.motes.push({
            x: backX + (Math.random() - 0.5) * 8,
            y: backY + (Math.random() - 0.5) * 8,
            vx: -Math.cos(this.probe.angle) * 90 + (Math.random() - 0.5) * 20,
            vy: -Math.sin(this.probe.angle) * 90 + (Math.random() - 0.5) * 20,
            size: 3.5,
            alpha: 0.75,
            life: 0,
            maxLife: 0.35,
            color: 62958
          });
        }
      }
      this.probeSprite.setPosition(this.probe.x, this.probe.y);
      this.probeSprite.setRotation(this.probe.angle + Math.PI / 2);
      if (this.probe.spectrometerHigh) {
        this.probe.energy = Math.max(0, this.probe.energy - 8.5 * dt);
        this.probe.thermal = Math.min(100, this.probe.thermal + 10.5 * dt);
        if (this.probe.energy <= 1) {
          this.probe.spectrometerHigh = false;
          this.spawnCallout(this.probe.x, this.probe.y - 34, "ENERGY LOW: SPEC STANDARD", "#ffca57");
        }
      } else {
        this.probe.energy = Math.min(100, this.probe.energy + 6.5 * dt);
        this.probe.thermal = Math.max(10, this.probe.thermal - 6.8 * dt);
      }
      if (this.probe.thermal >= 62) {
        this.triggerDiscovery("system_overload");
      }
      if (this.probe.thermal >= 99.5) {
        this.probe.overheatTimer = 2.4;
        this.probe.spectrometerHigh = false;
        this.probe.energy = Math.max(0, this.probe.energy - 16);
        this.probe.hull = Math.max(1, this.probe.hull - 8);
        this.services?.audio.playOverheatAlarm();
        this.triggerShake(0.35, 9);
        this.spawnCallout(this.probe.x, this.probe.y - 44, "OVERHEAT STALL! VENT EARLY!", "#ff5e73");
      }
      if (this.tutorialStep === 0 && this.anomalies.length > 0) {
        const first = this.anomalies[0];
        const d = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, first.def.x, first.def.y);
        if (d < 135) {
          this.tutorialStep = 1;
          this.services?.hud.updateTutorial(1);
        }
      }
    }
    updateAnomalies(dt) {
      let nearestStripeName = "South Polar Ice Plain";
      let nearestDist = 290;
      for (const an of this.anomalies) {
        const d = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, an.def.x, an.def.y);
        if (d < nearestDist) {
          nearestDist = d;
          const stripe = TIGER_STRIPES.find((s) => s.id === an.def.stripeId);
          nearestStripeName = stripe ? `${stripe.name} \u2022 ${an.def.name}` : an.def.name;
        }
        const pulse = 0.35 + Math.sin(this.simTime * 3.1 + an.def.x * 0.01) * 0.025;
        an.sprite.setScale(an.mapped ? 0.32 : pulse);
        if (!an.mapped && d < 118) {
          const scanRate = this.probe.spectrometerHigh ? 0.72 : 0.52;
          an.progress = Math.min(1, an.progress + scanRate * dt);
          if (an.progress >= 1) {
            an.mapped = true;
            an.sprite.setTint(6750200);
            an.label.setText(`${an.def.name}
MAPPED (${an.def.tempKelvin} K)`);
            this.progress.anomaliesMapped += 1;
            this.progress.score += 180;
            this.probe.energy = Math.min(100, this.probe.energy + 18);
            this.probe.hull = Math.min(100, this.probe.hull + 8);
            this.services?.audio.playScanComplete();
            this.shockwaves.push({
              x: an.def.x,
              y: an.def.y,
              radius: 20,
              maxRadius: 150,
              alpha: 0.85,
              color: 16763479
            });
            this.spawnCallout(an.def.x, an.def.y - 44, `ANOMALY MAPPED! +180`, "#ffca57");
            if (this.tutorialStep <= 1 && this.tutorialStep >= 0) {
              this.tutorialStep = 2;
              this.services?.hud.updateTutorial(2);
            }
            this.triggerDiscovery("tiger_stripes");
          }
        }
      }
      this.progress.activeZone = nearestStripeName;
    }
    updateVentsAndPlumes(dt, interactive) {
      let insideAnyPlume = false;
      for (const vent of this.vents) {
        vent.plumePulsePhase += dt * 2.4;
        vent.sprite.setRotation(vent.sprite.rotation + 0.25 * dt);
        if (this.motes.length < 220 && Math.random() < 0.72) {
          const ang = Math.random() * Math.PI * 2;
          const speed = 28 + Math.random() * 68;
          this.motes.push({
            x: vent.def.x + (Math.random() - 0.5) * 26,
            y: vent.def.y + (Math.random() - 0.5) * 26,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            size: 3.5 + Math.random() * 6.5,
            alpha: 0.58,
            life: 0,
            maxLife: 1.5 + Math.random() * 0.9,
            color: Math.random() < 0.35 ? 16777215 : 61416
          });
        }
        if (!interactive) continue;
        vent.surgeTimer -= dt;
        if (vent.surgeTimer <= 0) {
          vent.surgeTimer = vent.def.turbulencePeriod + Math.random() * 2;
          vent.surgeActive = 1.85;
          vent.surgeAngle = Math.atan2(this.probe.y - vent.def.y, this.probe.x - vent.def.x) + (Math.random() - 0.5) * 1.1;
          this.shockwaves.push({
            x: vent.def.x,
            y: vent.def.y,
            radius: 18,
            maxRadius: vent.def.plumeRadius * 1.15,
            alpha: 0.65,
            color: 55807
          });
        }
        if (vent.surgeActive > 0) {
          vent.surgeActive = Math.max(0, vent.surgeActive - dt);
        }
        const distToProbe = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, vent.def.x, vent.def.y);
        vent.crystalSpawnTimer -= dt;
        if (vent.crystalSpawnTimer <= 0 && distToProbe < 720 && this.crystals.length < 18) {
          vent.crystalSpawnTimer = 2.2 + Math.random() * 1.8;
          this.spawnSilicaCrystal(vent);
        }
        if (distToProbe <= vent.def.plumeRadius) {
          insideAnyPlume = true;
          this.progress.activeZone = `PLUME: ${vent.def.name}`;
          const mult = this.probe.spectrometerHigh ? 2.6 : 1;
          const proximity = 0.65 + 0.35 * (1 - distToProbe / vent.def.plumeRadius);
          const h2Gain = 6.2 * vent.def.h2Richness * mult * proximity * dt;
          const saltGain = 5.6 * vent.def.saltRichness * mult * proximity * dt;
          const eringGain = 6.5 * mult * proximity * dt;
          this.progress.h2Percent = Math.min(100, this.progress.h2Percent + h2Gain);
          this.progress.saltsPercent = Math.min(100, this.progress.saltsPercent + saltGain);
          this.progress.eRingPercent = Math.min(100, this.progress.eRingPercent + eringGain);
          this.progress.score += (h2Gain + saltGain + eringGain) * 3.5;
          this.probe.thermal = Math.min(100, this.probe.thermal + (this.probe.spectrometerHigh ? 11.5 : 5.2) * dt);
          this.sampleChimeAccum += dt;
          if (this.sampleChimeAccum >= (this.probe.spectrometerHigh ? 0.34 : 0.62)) {
            this.sampleChimeAccum = 0;
            this.services?.audio.playSampleChime(this.probe.spectrometerHigh);
            const tag = this.probe.spectrometerHigh ? "+H\u2082  +SALTS  (2.6\xD7)" : "+H\u2082  +SALTS";
            this.spawnCallout(this.probe.x + (Math.random() - 0.5) * 32, this.probe.y - 34, tag, "#00f5ee");
          }
          if (vent.surgeActive > 0) {
            const pushForce = 390;
            this.probe.vx += Math.cos(vent.surgeAngle) * pushForce * dt;
            this.probe.vy += Math.sin(vent.surgeAngle) * pushForce * dt;
            this.services?.audio.playTurbulence();
            this.triggerDiscovery("thermal_turbulence");
          }
          this.triggerDiscovery("mass_spectrometer");
          if (this.progress.h2Percent >= 25) this.triggerDiscovery("molecular_h2");
          if (this.progress.eRingPercent >= 40) this.triggerDiscovery("saturn_ering");
          if (this.tutorialStep === 2 && this.progress.h2Percent >= 12) {
            this.tutorialStep = 3;
            this.services?.hud.updateTutorial(3);
          }
        }
      }
      if (!insideAnyPlume && this.probe.energy > 60 && this.probe.hull < 100 && this.probe.hull > 0) {
        this.probe.hull = Math.min(100, this.probe.hull + 1.2 * dt);
      }
    }
    spawnSilicaCrystal(vent) {
      const ang = Math.random() * Math.PI * 2;
      const speed = 58 + Math.random() * 58;
      const x = vent.def.x + Math.cos(ang) * 28;
      const y = vent.def.y + Math.sin(ang) * 28;
      const sprite = this.add.image(x, y, "silica_crystal").setScale(0.21).setDepth(10);
      this.crystals.push({
        sprite,
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.4),
        life: 0,
        maxLife: 4.8 + Math.random() * 2.2,
        glintPhase: Math.random() * Math.PI * 2,
        radius: 22
      });
    }
    updateCrystals(dt) {
      for (let i = this.crystals.length - 1; i >= 0; i--) {
        const c = this.crystals[i];
        c.life += dt;
        c.glintPhase += dt * 7.5;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.sprite.setPosition(c.x, c.y);
        c.sprite.setRotation(c.sprite.rotation + c.rotSpeed * dt);
        const remain = c.maxLife - c.life;
        if (remain < 0.8) {
          c.sprite.setAlpha(Math.max(0, remain / 0.8));
        }
        const d = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, c.x, c.y);
        if (d < 165) {
          this.triggerDiscovery("silica_crystals");
        }
        if (d < c.radius + 22 && this.probe.invulnTimer <= 0) {
          this.probe.hull = Math.max(0, this.probe.hull - 18);
          this.probe.invulnTimer = 1.05;
          const ang = Math.atan2(this.probe.y - c.y, this.probe.x - c.x);
          this.probe.vx = Math.cos(ang) * 260;
          this.probe.vy = Math.sin(ang) * 260;
          this.services?.audio.playCrystalHit();
          this.triggerShake(0.28, 10);
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate([20, 30, 20]);
          }
          this.probeSprite.setTint(16735859).setTintMode(import_phaser.default.TintModes.FILL);
          this.time.delayedCall(150, () => {
            if (this.probeSprite && this.probeSprite.active) {
              this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
            }
          });
          this.spawnCallout(this.probe.x, this.probe.y - 40, "SILICA IMPACT! -18% HULL", "#ff5e73");
          c.sprite.destroy();
          this.crystals.splice(i, 1);
          if (this.probe.hull <= 0) {
            this.handleMissionEnd(false);
          }
          continue;
        }
        if (c.life >= c.maxLife) {
          c.sprite.destroy();
          this.crystals.splice(i, 1);
        }
      }
    }
    updateMotesAndShockwaves(dt) {
      for (let i = this.motes.length - 1; i >= 0; i--) {
        const m = this.motes[i];
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.life >= m.maxLife) {
          this.motes.splice(i, 1);
        }
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const r = this.shockwaves[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 6.5) + 95 * dt;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.radius >= r.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
    }
    updateCallouts(dt) {
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const f = this.callouts[i];
        f.life += dt;
        f.text.y += f.vy * dt;
        f.text.setAlpha(Math.max(0, 1 - f.life / f.maxLife));
        if (f.life >= f.maxLife) {
          f.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
    }
    updateHabitabilityScore() {
      const anomRatio = this.progress.anomaliesMapped / this.progress.totalAnomalies;
      const h2Ratio = this.progress.h2Percent / 100;
      const saltRatio = this.progress.saltsPercent / 100;
      const eringRatio = this.progress.eRingPercent / 100;
      this.progress.habitabilityIndex = Math.round(
        (anomRatio + h2Ratio + saltRatio + eringRatio) / 4 * 100
      );
      if (!this.victoryShown && this.progress.anomaliesMapped >= this.progress.totalAnomalies && this.progress.h2Percent >= 100 && this.progress.saltsPercent >= 100 && this.progress.eRingPercent >= 100) {
        this.victoryShown = true;
        this.handleMissionEnd(true);
      }
    }
    handleMissionEnd(victory) {
      this.screen = victory ? "victory" : "gameover";
      this.paused = true;
      const finalScore = Math.round(this.progress.score + (victory ? 500 : 0));
      this.progress.score = finalScore;
      if (victory) {
        this.services?.audio.playMissionComplete();
      }
      this.services?.save.recordMissionResult(finalScore, victory).then(() => {
        const best = this.services.save.getData().bestScore;
        this.services.hud.setBestScore(best, this.services.save.getData().missionsCompleted);
      });
      const bestNow = Math.max(finalScore, this.services?.save.getData().bestScore ?? 0);
      this.services?.hud.showEndModal(victory, this.progress, bestNow);
    }
    triggerDiscovery(topicId) {
      if (this.discoveredThisRun.has(topicId)) return;
      const topic = DISCOVERY_TOPICS[topicId];
      if (!topic) return;
      this.discoveredThisRun.add(topicId);
      this.services?.save.recordDiscovery(topicId);
      this.paused = true;
      this.pointerDown = false;
      this.services?.hud.showDiscovery(topic);
    }
    triggerShake(duration, intensity) {
      this.screenShakeTimer = Math.max(this.screenShakeTimer, duration);
      this.screenShakeIntensity = Math.max(this.screenShakeIntensity, intensity);
    }
    spawnCallout(x, y, text, color) {
      if (this.callouts.length > 14) {
        const oldest = this.callouts.shift();
        oldest?.text.destroy();
      }
      const t = this.add.text(x, y, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color,
        stroke: "#041c30",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(22);
      this.callouts.push({ text: t, vy: -34, life: 0, maxLife: 1.25 });
    }
    // ---------- VECTOR VFX & MINIMAP RENDERING ----------
    renderDynamicWorldFx() {
      const pg = this.plumeGfx;
      pg.clear();
      for (const vent of this.vents) {
        const r = vent.def.plumeRadius * (0.94 + Math.sin(vent.plumePulsePhase) * 0.06);
        pg.fillStyle(58847, 0.13);
        pg.fillCircle(vent.def.x, vent.def.y, r);
        pg.fillStyle(4979199, 0.16);
        pg.fillCircle(vent.def.x, vent.def.y, r * 0.65);
        pg.lineStyle(2, 58847, 0.42);
        pg.strokeCircle(vent.def.x, vent.def.y, r);
        if (vent.surgeActive > 0) {
          pg.lineStyle(3, 65535, 0.65);
          for (let k = -1; k <= 1; k++) {
            const offset = k * 34;
            const perp = vent.surgeAngle + Math.PI / 2;
            const sx = vent.def.x + Math.cos(perp) * offset;
            const sy = vent.def.y + Math.sin(perp) * offset;
            const ex = sx + Math.cos(vent.surgeAngle) * (r * 0.85);
            const ey = sy + Math.sin(vent.surgeAngle) * (r * 0.85);
            pg.lineBetween(sx, sy, ex, ey);
          }
        }
      }
      for (const m of this.motes) {
        const a = m.alpha * (1 - m.life / m.maxLife);
        pg.fillStyle(m.color, a);
        pg.fillCircle(m.x, m.y, m.size);
      }
      const fx = this.worldFxGfx;
      fx.clear();
      for (const an of this.anomalies) {
        if (!an.mapped) {
          const ringR = 54 + Math.sin(this.simTime * 3.4) * 5;
          fx.lineStyle(2.5, 16763479, 0.7);
          fx.strokeCircle(an.def.x, an.def.y, ringR);
          if (an.progress > 0) {
            fx.lineStyle(5, 62958, 0.95);
            fx.beginPath();
            fx.arc(
              an.def.x,
              an.def.y,
              64,
              -Math.PI / 2,
              -Math.PI / 2 + Math.PI * 2 * an.progress,
              false
            );
            fx.strokePath();
          }
        } else {
          fx.lineStyle(2, 58847, 0.45);
          fx.strokeCircle(an.def.x, an.def.y, 48);
        }
      }
      for (const c of this.crystals) {
        const sparkle = 0.5 + 0.5 * Math.sin(c.glintPhase);
        if (sparkle > 0.25) {
          const len = 10 + sparkle * 14;
          fx.lineStyle(2.2, 16777215, 0.85 * sparkle);
          fx.lineBetween(c.x - len, c.y, c.x + len, c.y);
          fx.lineBetween(c.x, c.y - len, c.x, c.y + len);
          fx.lineStyle(1.5, 6290417, 0.7 * sparkle);
          fx.lineBetween(c.x - len * 0.6, c.y - len * 0.6, c.x + len * 0.6, c.y + len * 0.6);
          fx.lineBetween(c.x - len * 0.6, c.y + len * 0.6, c.x + len * 0.6, c.y - len * 0.6);
        }
      }
      if (this.screen === "playing") {
        const coneLen = this.probe.spectrometerHigh ? 105 : 62;
        const coneSpread = this.probe.spectrometerHigh ? 0.48 : 0.3;
        const tipX = this.probe.x + Math.cos(this.probe.angle) * 26;
        const tipY = this.probe.y + Math.sin(this.probe.angle) * 26;
        const leftX = tipX + Math.cos(this.probe.angle - coneSpread) * coneLen;
        const leftY = tipY + Math.sin(this.probe.angle - coneSpread) * coneLen;
        const rightX = tipX + Math.cos(this.probe.angle + coneSpread) * coneLen;
        const rightY = tipY + Math.sin(this.probe.angle + coneSpread) * coneLen;
        fx.fillStyle(62958, this.probe.spectrometerHigh ? 0.24 : 0.11);
        fx.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
        fx.lineStyle(this.probe.spectrometerHigh ? 2.5 : 1.5, 8060923, this.probe.spectrometerHigh ? 0.78 : 0.38);
        fx.lineBetween(tipX, tipY, leftX, leftY);
        fx.lineBetween(tipX, tipY, rightX, rightY);
        if (this.pointerDown) {
          fx.lineStyle(2, 58847, 0.7);
          fx.strokeCircle(this.pointerWorldX, this.pointerWorldY, 16 + Math.sin(this.simTime * 8) * 3);
        }
      }
      for (const r of this.shockwaves) {
        fx.lineStyle(4, r.color, r.alpha);
        fx.strokeCircle(r.x, r.y, r.radius);
        fx.fillStyle(r.color, r.alpha * 0.14);
        fx.fillCircle(r.x, r.y, r.radius);
      }
    }
    renderMinimapAndPointers() {
      const g = this.hudCanvasGfx;
      g.clear();
      if (this.screen !== "playing") return;
      const viewW = this.scale.width;
      const viewH = this.scale.height;
      let targetX = null;
      let targetY = null;
      let targetColor = 16763479;
      if (this.tutorialStep === 2) {
        const vent = this.vents[0];
        targetX = vent.def.x;
        targetY = vent.def.y;
        targetColor = 62958;
      } else {
        let bestDist = Infinity;
        for (const an of this.anomalies) {
          if (an.mapped) continue;
          const d = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, an.def.x, an.def.y);
          if (d < bestDist) {
            bestDist = d;
            targetX = an.def.x;
            targetY = an.def.y;
          }
        }
      }
      if (targetX !== null && targetY !== null) {
        const dist = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, targetX, targetY);
        if (dist > 260) {
          const ang = Math.atan2(targetY - this.probe.y, targetX - this.probe.x);
          const orbitR = Math.min(viewW, viewH) * 0.28;
          const cx = viewW / 2 + Math.cos(ang) * orbitR;
          const cy = viewH / 2 + Math.sin(ang) * orbitR;
          const tipX = cx + Math.cos(ang) * 14;
          const tipY = cy + Math.sin(ang) * 14;
          const lX = cx + Math.cos(ang + 2.4) * 10;
          const lY = cy + Math.sin(ang + 2.4) * 10;
          const rX = cx + Math.cos(ang - 2.4) * 10;
          const rY = cy + Math.sin(ang - 2.4) * 10;
          g.fillStyle(targetColor, 0.92);
          g.fillTriangle(tipX, tipY, lX, lY, rX, rY);
        }
      }
      if (viewW >= 540 && viewH >= 420) {
        const mapW = 148;
        const mapH = 110;
        const mx = 16;
        const my = viewH - mapH - 98;
        g.fillStyle(465196, 0.8);
        g.fillRoundedRect(mx, my, mapW, mapH, 10);
        g.lineStyle(1.5, 58847, 0.55);
        g.strokeRoundedRect(mx, my, mapW, mapH, 10);
        g.lineStyle(2, 55519, 0.55);
        for (const stripe of TIGER_STRIPES) {
          const p0 = stripe.points[0];
          const pLast = stripe.points[stripe.points.length - 1];
          g.lineBetween(
            mx + p0.x / WORLD_WIDTH * mapW,
            my + p0.y / WORLD_HEIGHT * mapH,
            mx + pLast.x / WORLD_WIDTH * mapW,
            my + pLast.y / WORLD_HEIGHT * mapH
          );
        }
        for (const an of this.anomalies) {
          const ax = mx + an.def.x / WORLD_WIDTH * mapW;
          const ay = my + an.def.y / WORLD_HEIGHT * mapH;
          g.fillStyle(an.mapped ? 62958 : 16763479, 1);
          g.fillCircle(ax, ay, an.mapped ? 2.5 : 3.5);
        }
        const px = mx + this.probe.x / WORLD_WIDTH * mapW;
        const py = my + this.probe.y / WORLD_HEIGHT * mapH;
        g.fillStyle(16777215, 1);
        g.fillCircle(px, py, 4);
        g.lineStyle(1.5, 62958, 1);
        g.strokeCircle(px, py, 6);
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

  // src/systems/AudioSystem.ts
  var AudioSystem = class {
    manager = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: "enceladus_plume_muted",
      defaultSfxMinGapMs: 70
    });
    loaded = false;
    bgmStarted = false;
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/enceladus_ambient.mp3",
        sample_chime: "assets/audio/sample_chime.wav",
        scan_complete: "assets/audio/scan_complete.wav",
        spec_toggle: "assets/audio/spec_toggle.wav",
        turbulence_whoosh: "assets/audio/turbulence_whoosh.wav",
        overload_vent: "assets/audio/overload_vent.wav",
        crystal_hit: "assets/audio/crystal_hit.wav",
        overheat_alarm: "assets/audio/overheat_alarm.wav",
        ui_click: "assets/audio/ui_click.wav",
        mission_complete: "assets/audio/mission_complete.wav",
        thruster_pulse: "assets/audio/thruster_pulse.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    playSampleChime(highSpeed) {
      this.manager.playSfx("sample_chime", {
        volume: highSpeed ? 0.52 : 0.36,
        rate: highSpeed ? 1.18 : 1,
        jitter: 0.08,
        minGapMs: 180
      });
    }
    playScanComplete() {
      this.manager.playSfx("scan_complete", { volume: 0.68, minGapMs: 250 });
    }
    playSpecToggle(enabled) {
      this.manager.playSfx("spec_toggle", {
        volume: 0.55,
        rate: enabled ? 1.12 : 0.85,
        minGapMs: 120
      });
    }
    playTurbulence() {
      this.manager.playSfx("turbulence_whoosh", {
        volume: 0.5,
        jitter: 0.1,
        minGapMs: 900
      });
    }
    playOverloadVent() {
      this.manager.playSfx("overload_vent", { volume: 0.78, minGapMs: 400 });
    }
    playCrystalHit() {
      this.manager.playSfx("crystal_hit", { volume: 0.72, jitter: 0.08, minGapMs: 220 });
    }
    playOverheatAlarm() {
      this.manager.playSfx("overheat_alarm", { volume: 0.62, minGapMs: 1200 });
    }
    playUiClick() {
      this.manager.playSfx("ui_click", { volume: 0.45, minGapMs: 60 });
    }
    playMissionComplete() {
      this.manager.playSfx("mission_complete", { volume: 0.78, minGapMs: 500 });
    }
    playThrusterPulse() {
      this.manager.playSfx("thruster_pulse", {
        volume: 0.16,
        jitter: 0.06,
        minGapMs: 240
      });
    }
  };

  // src/systems/SaveSystem.ts
  var STORAGE_KEY = "enceladus_explorer_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    missionsCompleted: 0,
    discoveredTopics: []
  };
  var SaveSystem = class {
    data = { ...DEFAULT_SAVE, discoveredTopics: [] };
    async load() {
      const raw = await loadState(STORAGE_KEY, DEFAULT_SAVE);
      const bestScore = typeof raw?.bestScore === "number" && Number.isFinite(raw.bestScore) ? Math.max(0, Math.round(raw.bestScore)) : 0;
      const missionsCompleted = typeof raw?.missionsCompleted === "number" && Number.isFinite(raw.missionsCompleted) ? Math.max(0, Math.round(raw.missionsCompleted)) : 0;
      const discoveredTopics = Array.isArray(raw?.discoveredTopics) ? raw.discoveredTopics.filter((id) => typeof id === "string") : [];
      this.data = {
        schemaVersion: 1,
        bestScore,
        missionsCompleted,
        discoveredTopics: Array.from(new Set(discoveredTopics))
      };
      return this.data;
    }
    getData() {
      return this.data;
    }
    async recordDiscovery(topicId) {
      if (this.data.discoveredTopics.includes(topicId)) return;
      this.data.discoveredTopics.push(topicId);
      await saveState(STORAGE_KEY, this.data);
    }
    async recordMissionResult(score, completed) {
      const rounded = Math.max(0, Math.round(score));
      let changed = false;
      if (rounded > this.data.bestScore) {
        this.data.bestScore = rounded;
        changed = true;
      }
      if (completed) {
        this.data.missionsCompleted += 1;
        changed = true;
      }
      if (changed) {
        await saveState(STORAGE_KEY, this.data);
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    callbacks;
    isTouchDevice = false;
    titleOverlay = document.getElementById("title-overlay");
    titleBest = document.getElementById("title-best");
    uiLayer = document.getElementById("ui-layer");
    btnLaunch = document.getElementById("btn-launch");
    barEnergy = document.getElementById("bar-energy");
    valEnergy = document.getElementById("val-energy");
    barThermal = document.getElementById("bar-thermal");
    valThermal = document.getElementById("val-thermal");
    barHull = document.getElementById("bar-hull");
    valHull = document.getElementById("val-hull");
    chipAnomalies = document.getElementById("chip-anomalies");
    valAnomalies = document.getElementById("val-anomalies");
    chipH2 = document.getElementById("chip-h2");
    valH2 = document.getElementById("val-h2");
    chipSalts = document.getElementById("chip-salts");
    valSalts = document.getElementById("val-salts");
    chipEring = document.getElementById("chip-ering");
    valEring = document.getElementById("val-ering");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepEl = document.getElementById("tut-step");
    tutDescEl = document.getElementById("tut-desc");
    btnTutSkip = document.getElementById("btn-tut-skip");
    zoneNameEl = document.getElementById("zone-name");
    zoneHintEl = document.getElementById("zone-hint");
    btnSpec = document.getElementById("btn-spec");
    specSub = document.getElementById("spec-sub");
    btnVent = document.getElementById("btn-vent");
    ventSub = document.getElementById("vent-sub");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    discoveryModal = document.getElementById("discovery-modal");
    discKicker = document.getElementById("disc-kicker");
    discTitle = document.getElementById("disc-title");
    discBody = document.getElementById("disc-body");
    discCallout = document.getElementById("disc-callout");
    btnDiscOk = document.getElementById("btn-disc-ok");
    guideModal = document.getElementById("guide-modal");
    gAnomalies = document.getElementById("g-anomalies");
    gH2 = document.getElementById("g-h2");
    gSalts = document.getElementById("g-salts");
    gEring = document.getElementById("g-ering");
    glossaryList = document.getElementById("glossary-list");
    btnGuideClose = document.getElementById("btn-guide-close");
    endModal = document.getElementById("end-modal");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endBody = document.getElementById("end-body");
    endCallout = document.getElementById("end-callout");
    btnEndExplore = document.getElementById("btn-end-explore");
    btnEndRetry = document.getElementById("btn-end-retry");
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.bindEvents();
      this.updateControlCopy();
    }
    bindEvents() {
      const markTouch = () => {
        if (!this.isTouchDevice) {
          this.isTouchDevice = true;
          this.updateControlCopy();
        }
      };
      window.addEventListener("touchstart", markTouch, { passive: true, once: true });
      this.btnLaunch.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onLaunch();
      });
      this.btnSpec.addEventListener("click", () => {
        this.callbacks.onToggleSpec();
      });
      this.btnVent.addEventListener("click", () => {
        this.callbacks.onTriggerVent();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onSkipTutorial();
      });
      this.btnDiscOk.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onDismissDiscovery();
      });
      this.btnGuide.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onOpenGuide();
      });
      this.btnGuideClose.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onCloseGuide();
      });
      this.btnEndRetry.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onNewMission();
      });
      this.btnEndExplore.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.callbacks.onKeepExploring();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === "Escape") {
          if (!this.discoveryModal.classList.contains("hidden")) {
            this.callbacks.onUiClick();
            this.callbacks.onDismissDiscovery();
          } else if (!this.guideModal.classList.contains("hidden")) {
            this.callbacks.onUiClick();
            this.callbacks.onCloseGuide();
          }
        }
      });
    }
    updateControlCopy() {
      if (this.isTouchDevice) {
        this.zoneHintEl.textContent = "Drag anywhere on the ice to steer";
        this.specSub.textContent = "Tap to Boost";
        this.ventSub.textContent = "Tap to Cool";
      } else {
        this.zoneHintEl.textContent = "WASD / Arrows or Drag to fly";
        this.specSub.textContent = "Shift / E";
        this.ventSub.textContent = "Space";
      }
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Muted" : "SFX On";
    }
    setBestScore(bestScore, missionsCompleted) {
      if (bestScore > 0) {
        this.titleBest.textContent = `Best Habitability Score: ${bestScore} \u2022 Missions Completed: ${missionsCompleted}`;
        this.titleBest.classList.remove("hidden");
      } else {
        this.titleBest.classList.add("hidden");
      }
    }
    setScreen(screen) {
      if (screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.uiLayer.classList.add("hidden");
        this.endModal.classList.add("hidden");
        this.discoveryModal.classList.add("hidden");
        this.guideModal.classList.add("hidden");
      } else if (screen === "playing") {
        this.titleOverlay.classList.add("hidden");
        this.uiLayer.classList.remove("hidden");
        this.endModal.classList.add("hidden");
      }
    }
    updateTelemetry(probe, progress) {
      const energy = Math.round(probe.energy);
      const thermal = Math.round(probe.thermal);
      const hull = Math.round(probe.hull);
      this.barEnergy.style.width = `${energy}%`;
      this.valEnergy.textContent = `${energy}%`;
      this.barThermal.style.width = `${thermal}%`;
      this.valThermal.textContent = `${thermal}%`;
      this.barThermal.classList.toggle("hot", thermal >= 68);
      this.barHull.style.width = `${hull}%`;
      this.valHull.textContent = `${hull}%`;
      this.barHull.classList.toggle("low", hull <= 35);
      this.valAnomalies.textContent = `${progress.anomaliesMapped}/${progress.totalAnomalies}`;
      this.chipAnomalies.classList.toggle("done", progress.anomaliesMapped >= progress.totalAnomalies);
      const h2 = Math.round(progress.h2Percent);
      const salts = Math.round(progress.saltsPercent);
      const ering = Math.round(progress.eRingPercent);
      this.valH2.textContent = `${h2}%`;
      this.chipH2.classList.toggle("done", h2 >= 100);
      this.valSalts.textContent = `${salts}%`;
      this.chipSalts.classList.toggle("done", salts >= 100);
      this.valEring.textContent = `${ering}%`;
      this.chipEring.classList.toggle("done", ering >= 100);
      this.zoneNameEl.textContent = progress.activeZone;
      const specTitle = this.btnSpec.querySelector(".act-title");
      specTitle.textContent = probe.spectrometerHigh ? "SPEC: HIGH" : "SPEC: STD";
      this.btnSpec.classList.toggle("spec-active", probe.spectrometerHigh);
      const ventTitle = this.btnVent.querySelector(".act-title");
      const canVent = probe.thermal >= 30 && probe.ventCooldown <= 0;
      const urgent = probe.thermal >= 70 && probe.ventCooldown <= 0;
      if (probe.overheatTimer > 0) {
        ventTitle.textContent = "STALLED";
      } else if (probe.ventCooldown > 0) {
        ventTitle.textContent = `COOL ${Math.ceil(probe.ventCooldown)}s`;
      } else if (urgent) {
        ventTitle.textContent = "VENT NOW!";
      } else {
        ventTitle.textContent = "VENT HEAT";
      }
      this.btnVent.classList.toggle("vent-ready", canVent && !urgent);
      this.btnVent.classList.toggle("vent-urgent", urgent);
    }
    updateTutorial(stepIndex) {
      if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[stepIndex];
      this.tutStepEl.textContent = `Interactive Tutorial ${stepIndex + 1}/${TUTORIAL_STEPS.length}`;
      this.tutDescEl.textContent = this.isTouchDevice ? step.touchText : step.desktopText;
      this.tutorialBanner.classList.remove("hidden");
    }
    showDiscovery(topic) {
      this.discKicker.textContent = topic.kicker;
      this.discTitle.textContent = topic.title;
      this.discBody.textContent = topic.plainDefinition;
      this.discCallout.innerHTML = `<strong>Real-World Science:</strong> ${topic.realWorldConnection}`;
      this.discoveryModal.classList.remove("hidden");
    }
    hideDiscovery() {
      this.discoveryModal.classList.add("hidden");
    }
    showGuide(progress, discoveredIds) {
      this.gAnomalies.textContent = `${progress.anomaliesMapped} / ${progress.totalAnomalies}`;
      this.gH2.textContent = `${Math.round(progress.h2Percent)}%`;
      this.gSalts.textContent = `${Math.round(progress.saltsPercent)}%`;
      this.gEring.textContent = `${Math.round(progress.eRingPercent)}%`;
      this.glossaryList.innerHTML = "";
      const allTopics = Object.values(DISCOVERY_TOPICS);
      for (const topic of allTopics) {
        const unlocked = discoveredIds.includes(topic.id);
        const item = document.createElement("div");
        item.className = "glossary-item";
        const titleEl = document.createElement("strong");
        titleEl.textContent = unlocked ? topic.title : `${topic.title} (Explore to Discover)`;
        const descEl = document.createElement("span");
        descEl.textContent = unlocked ? topic.shortGlossary : "Fly over Tiger Stripes and active cryovolcanic plumes to unlock this astrobiology log.";
        item.appendChild(titleEl);
        item.appendChild(descEl);
        this.glossaryList.appendChild(item);
      }
      this.guideModal.classList.remove("hidden");
    }
    hideGuide() {
      this.guideModal.classList.add("hidden");
    }
    showEndModal(victory, progress, bestScore) {
      if (victory) {
        this.endKicker.textContent = "Seafloor Habitability Confirmed";
        this.endTitle.textContent = "Enceladus Ocean Can Support Life!";
        this.endBody.textContent = `Your probe mapped all ${progress.totalAnomalies} Tiger Stripe heat anomalies and verified hydrothermal H\u2082 gas, organic salts, and supersonic water-ice feeding Saturn\u2019s E-Ring. Final Mission Score: ${progress.score} (Best: ${bestScore}).`;
        this.endCallout.innerHTML = "<strong>Astrobiology Verdict:</strong> Liquid salty ocean + tidal seafloor warmth + molecular hydrogen (H\u2082) + organic salts = a high-priority habitable ocean world in our Solar System!";
        this.btnEndExplore.classList.remove("hidden");
      } else {
        this.endKicker.textContent = "Hull Integrity Critical";
        this.endTitle.textContent = "Probe Damaged by Silica Debris";
        this.endBody.textContent = `Sharp seafloor silica crystals breached the probe\u2019s thermal shielding. You mapped ${progress.anomaliesMapped}/${progress.totalAnomalies} anomalies and reached ${progress.habitabilityIndex}% habitability assessment (Score: ${progress.score}).`;
        this.endCallout.innerHTML = "<strong>Flight Tip:</strong> Watch for bright diamond sparkle glints inside plumes, and trigger System Overload Venting (Space / VENT) to cool down and push nearby crystal shards away!";
        this.btnEndExplore.classList.add("hidden");
      }
      this.endModal.classList.remove("hidden");
    }
    hideEndModal() {
      this.endModal.classList.add("hidden");
    }
    isAnyModalOpen() {
      return !this.discoveryModal.classList.contains("hidden") || !this.guideModal.classList.contains("hidden") || !this.endModal.classList.contains("hidden");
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
  async function waitForFonts() {
    if (!document.fonts?.ready) return;
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600))
    ]);
  }
  async function boot() {
    await waitForFonts();
    const audio = new AudioSystem();
    const save = new SaveSystem();
    const [, saveData] = await Promise.all([audio.preload(), save.load()]);
    const scene = new EnceladusScene();
    const hud = new HudController({
      onLaunch: () => {
        audio.unlockAndStartBgm();
        scene.startMission();
      },
      onToggleSpec: () => {
        audio.unlockAndStartBgm();
        scene.toggleSpectrometer();
      },
      onTriggerVent: () => {
        audio.unlockAndStartBgm();
        scene.triggerOverloadVent();
      },
      onToggleMute: () => audio.toggleMute(),
      onSkipTutorial: () => scene.skipTutorial(),
      onDismissDiscovery: () => {
        hud.hideDiscovery();
        scene.setPaused(false);
      },
      onOpenGuide: () => {
        scene.setPaused(true);
        const snap = scene.getSnapshotState();
        hud.showGuide(snap.progress, save.getData().discoveredTopics);
      },
      onCloseGuide: () => {
        hud.hideGuide();
        scene.setPaused(false);
      },
      onNewMission: () => {
        hud.hideEndModal();
        scene.restartMission();
      },
      onKeepExploring: () => {
        scene.keepExploring();
      },
      onUiClick: () => audio.playUiClick()
    });
    hud.setMuteLabel(audio.isMuted());
    hud.setBestScore(saveData.bestScore, saveData.missionsCompleted);
    scene.setServices({ audio, save, hud });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#dff4fc",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene],
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      }
    };
    new import_phaser2.default.Game(config);
    window.game = {
      get state() {
        return scene.getSnapshotState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startMission() {
        hud.setScreen("playing");
        scene.startMission();
      },
      toggleSpectrometer() {
        scene.toggleSpectrometer();
      },
      triggerOverload() {
        scene.triggerOverloadVent();
      },
      dismissModal() {
        hud.hideDiscovery();
        hud.hideGuide();
        scene.setPaused(false);
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTVBck1oRS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRW5jZWxhZHVzU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvZW5jZWxhZHVzRGF0YS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvQXVkaW9TeXN0ZW0udHMiLCAiLi4vc3JjL3N5c3RlbXMvU2F2ZVN5c3RlbS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBFbmNlbGFkdXNTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0VuY2VsYWR1c1NjZW5lJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL0F1ZGlvU3lzdGVtJztcbmltcG9ydCB7IFNhdmVTeXN0ZW0gfSBmcm9tICcuL3N5c3RlbXMvU2F2ZVN5c3RlbSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuLyoqXG4gKiBQaGFzZXIgNCBUaWxlU3ByaXRlIGhhcmR3YXJlLXJlcGVhdCBwYXRjaCB0byBwcmV2ZW50IDEtMnB4IG1pcG1hcCBzZWFtc1xuICogd2hlbiBMSU5FQVJfTUlQTUFQX0xJTkVBUiBmaWx0ZXJpbmcgaXMgYWN0aXZlIG9uIHBvd2VyLW9mLXR3byByZXBlYXRpbmcgdGlsZXMuXG4gKi9cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IGFueSB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiB3YWl0Rm9yRm9udHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmICghZG9jdW1lbnQuZm9udHM/LnJlYWR5KSByZXR1cm47XG4gIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gIF0pO1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCB3YWl0Rm9yRm9udHMoKTtcblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb1N5c3RlbSgpO1xuICBjb25zdCBzYXZlID0gbmV3IFNhdmVTeXN0ZW0oKTtcblxuICAvLyBQcmVsb2FkIGF1ZGlvIGFuZCBzYXZlIGRhdGEgaW4gcGFyYWxsZWxcbiAgY29uc3QgWywgc2F2ZURhdGFdID0gYXdhaXQgUHJvbWlzZS5hbGwoW2F1ZGlvLnByZWxvYWQoKSwgc2F2ZS5sb2FkKCldKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBFbmNlbGFkdXNTY2VuZSgpO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICBvbkxhdW5jaDogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNjZW5lLnN0YXJ0TWlzc2lvbigpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVTcGVjOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2NlbmUudG9nZ2xlU3BlY3Ryb21ldGVyKCk7XG4gICAgfSxcbiAgICBvblRyaWdnZXJWZW50OiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2NlbmUudHJpZ2dlck92ZXJsb2FkVmVudCgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBhdWRpby50b2dnbGVNdXRlKCksXG4gICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHNjZW5lLnNraXBUdXRvcmlhbCgpLFxuICAgIG9uRGlzbWlzc0Rpc2NvdmVyeTogKCkgPT4ge1xuICAgICAgaHVkLmhpZGVEaXNjb3ZlcnkoKTtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBvbk9wZW5HdWlkZTogKCkgPT4ge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgY29uc3Qgc25hcCA9IHNjZW5lLmdldFNuYXBzaG90U3RhdGUoKTtcbiAgICAgIGh1ZC5zaG93R3VpZGUoc25hcC5wcm9ncmVzcywgc2F2ZS5nZXREYXRhKCkuZGlzY292ZXJlZFRvcGljcyk7XG4gICAgfSxcbiAgICBvbkNsb3NlR3VpZGU6ICgpID0+IHtcbiAgICAgIGh1ZC5oaWRlR3VpZGUoKTtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBvbk5ld01pc3Npb246ICgpID0+IHtcbiAgICAgIGh1ZC5oaWRlRW5kTW9kYWwoKTtcbiAgICAgIHNjZW5lLnJlc3RhcnRNaXNzaW9uKCk7XG4gICAgfSxcbiAgICBvbktlZXBFeHBsb3Jpbmc6ICgpID0+IHtcbiAgICAgIHNjZW5lLmtlZXBFeHBsb3JpbmcoKTtcbiAgICB9LFxuICAgIG9uVWlDbGljazogKCkgPT4gYXVkaW8ucGxheVVpQ2xpY2soKSxcbiAgfSk7XG5cbiAgaHVkLnNldE11dGVMYWJlbChhdWRpby5pc011dGVkKCkpO1xuICBodWQuc2V0QmVzdFNjb3JlKHNhdmVEYXRhLmJlc3RTY29yZSwgc2F2ZURhdGEubWlzc2lvbnNDb21wbGV0ZWQpO1xuICBzY2VuZS5zZXRTZXJ2aWNlcyh7IGF1ZGlvLCBzYXZlLCBodWQgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZGZmNGZjJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiAnMTAwJScsXG4gICAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGdhbWU6IFBoYXNlci5HYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgZGVidWdnaW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRTbmFwc2hvdFN0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbigpIHtcbiAgICAgIGh1ZC5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAgIHNjZW5lLnN0YXJ0TWlzc2lvbigpO1xuICAgIH0sXG4gICAgdG9nZ2xlU3BlY3Ryb21ldGVyKCkge1xuICAgICAgc2NlbmUudG9nZ2xlU3BlY3Ryb21ldGVyKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyT3ZlcmxvYWQoKSB7XG4gICAgICBzY2VuZS50cmlnZ2VyT3ZlcmxvYWRWZW50KCk7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICBodWQuaGlkZURpc2NvdmVyeSgpO1xuICAgICAgaHVkLmhpZGVHdWlkZSgpO1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQ1JZT19WRU5UUyxcbiAgRElTQ09WRVJZX1RPUElDUyxcbiAgUFJPQkVfU1RBUlQsXG4gIFRIRVJNQUxfQU5PTUFMSUVTLFxuICBUSUdFUl9TVFJJUEVTLFxuICBXT1JMRF9IRUlHSFQsXG4gIFdPUkxEX1dJRFRILFxufSBmcm9tICcuLi9kYXRhL2VuY2VsYWR1c0RhdGEnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb1N5c3RlbSB9IGZyb20gJy4uL3N5c3RlbXMvQXVkaW9TeXN0ZW0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlU3lzdGVtIH0gZnJvbSAnLi4vc3lzdGVtcy9TYXZlU3lzdGVtJztcbmltcG9ydCB0eXBlIHtcbiAgQ3J5b1ZlbnREZWYsXG4gIEdhbWVTY3JlZW4sXG4gIE1pc3Npb25Qcm9ncmVzcyxcbiAgUHJvYmVTdGF0ZSxcbiAgVGhlcm1hbEFub21hbHlEZWYsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4uL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5pbnRlcmZhY2UgQW5vbWFseVJ1bnRpbWUge1xuICBkZWY6IFRoZXJtYWxBbm9tYWx5RGVmO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xXG4gIG1hcHBlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFZlbnRSdW50aW1lIHtcbiAgZGVmOiBDcnlvVmVudERlZjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHN1cmdlVGltZXI6IG51bWJlcjtcbiAgc3VyZ2VBY3RpdmU6IG51bWJlcjsgLy8gPjAgd2hlbiB0dXJidWxlbmNlIHN1cmdlIGlzIGFjdGl2ZVxuICBzdXJnZUFuZ2xlOiBudW1iZXI7XG4gIGNyeXN0YWxTcGF3blRpbWVyOiBudW1iZXI7XG4gIHBsdW1lUHVsc2VQaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ3J5c3RhbFJ1bnRpbWUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBnbGludFBoYXNlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGx1bWVNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTaG9ja3dhdmVSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nQ2FsbG91dCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZVNlcnZpY2VzIHtcbiAgYXVkaW86IEF1ZGlvU3lzdGVtO1xuICBzYXZlOiBTYXZlU3lzdGVtO1xuICBodWQ6IEh1ZENvbnRyb2xsZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBFbmNlbGFkdXNTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2VydmljZXMhOiBTY2VuZVNlcnZpY2VzO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB2aWN0b3J5U2hvd24gPSBmYWxzZTtcblxuICAvLyBXb3JsZCBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBpY2VUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc3RyaXBlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsdW1lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdvcmxkRnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkQ2FudmFzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByb2JlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgYW5vbWFsaWVzOiBBbm9tYWx5UnVudGltZVtdID0gW107XG4gIHByaXZhdGUgdmVudHM6IFZlbnRSdW50aW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBjcnlzdGFsczogQ3J5c3RhbFJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBQbHVtZU1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNob2Nrd2F2ZXM6IFNob2Nrd2F2ZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuXG4gIC8vIFByb2JlICYgbWlzc2lvbiBzdGF0ZVxuICBwcml2YXRlIHByb2JlITogUHJvYmVTdGF0ZTtcbiAgcHJpdmF0ZSBwcm9ncmVzcyE6IE1pc3Npb25Qcm9ncmVzcztcbiAgcHJpdmF0ZSBkaXNjb3ZlcmVkVGhpc1J1biA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7IC8vIDAuLjMsIC0xIHdoZW4gZG9uZVxuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGh1ZFN5bmNBY2N1bSA9IDA7XG4gIHByaXZhdGUgc2FtcGxlQ2hpbWVBY2N1bSA9IDA7XG4gIHByaXZhdGUgdGhydXN0ZXJTZnhBY2N1bSA9IDA7XG4gIHByaXZhdGUgc2NyZWVuU2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgc2NyZWVuU2hha2VJbnRlbnNpdHkgPSAwO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbGVmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzaGlmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIG06IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgcG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyV29ybGRYID0gUFJPQkVfU1RBUlQueDtcbiAgcHJpdmF0ZSBwb2ludGVyV29ybGRZID0gUFJPQkVfU1RBUlQueTtcbiAgcHJpdmF0ZSBnYW1lcGFkU3BlY1ByZXYgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lcGFkVmVudFByZXYgPSBmYWxzZTtcblxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdFbmNlbGFkdXNTY2VuZScgfSk7XG4gIH1cblxuICBzZXRTZXJ2aWNlcyhzZXJ2aWNlczogU2NlbmVTZXJ2aWNlcyk6IHZvaWQge1xuICAgIHRoaXMuc2VydmljZXMgPSBzZXJ2aWNlcztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnaWNlX3RpbGUnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdpY2VfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvZW5jZWxhZHVzX2ljZV90aWxlLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwcm9iZScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb2JlJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb2JlLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd2ZW50X2dleXNlcicpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZlbnRfZ2V5c2VyJywgJ2Fzc2V0cy9zcHJpdGVzL3ZlbnRfZ2V5c2VyLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzaWxpY2FfY3J5c3RhbCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NpbGljYV9jcnlzdGFsJywgJ2Fzc2V0cy9zcHJpdGVzL3NpbGljYV9jcnlzdGFsLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd0aGVybWFsX25vZGUnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd0aGVybWFsX25vZGUnLCAnYXNzZXRzL3Nwcml0ZXMvdGhlcm1hbF9ub2RlLnBuZycpO1xuICAgIH1cbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0UnVuU3RhdGUoKTtcblxuICAgIC8vIFdvcmxkIGJvdW5kc1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJvdW5kcygwLCAwLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcblxuICAgIC8vIDEuIFNlYW1sZXNzIGljeSBzb3V0aC1wb2xhciBzdXJmYWNlIFRpbGVTcHJpdGVcbiAgICB0aGlzLmljZVRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hULCAnaWNlX3RpbGUnKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gR2xvd2luZyB0dXJxdW9pc2UgVGlnZXIgU3RyaXBlcyB0ZWN0b25pYyBmcmFjdHVyZXNcbiAgICB0aGlzLnN0cmlwZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5kcmF3VGlnZXJTdHJpcGVzKCk7XG5cbiAgICAvLyAzLiBQbHVtZSBjYW5vcGllcyAmIHR1cmJ1bGVuY2UgZ3JhcGhpY3MgbGF5ZXIgKHVuZGVyIHByb2JlKVxuICAgIHRoaXMucGx1bWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gNC4gVGhlcm1hbCBBbm9tYWx5IE5vZGVzICg4IGFsb25nIHRoZSA0IFRpZ2VyIFN0cmlwZXMpXG4gICAgdGhpcy5hbm9tYWxpZXMgPSBUSEVSTUFMX0FOT01BTElFUy5tYXAoKGRlZikgPT4ge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGRlZi54LCBkZWYueSwgJ3RoZXJtYWxfbm9kZScpXG4gICAgICAgIC5zZXRTY2FsZSgwLjM2KVxuICAgICAgICAuc2V0RGVwdGgoNCk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGRlZi54LCBkZWYueSArIDUyLCBgJHtkZWYubmFtZX1cXG4ke2RlZi50ZW1wS2VsdmlufSBLYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMwNTMxNDcnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjMyLCAyNTEsIDI1NSwgMC44MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCg2KTtcbiAgICAgIHJldHVybiB7IGRlZiwgc3ByaXRlLCBsYWJlbCwgcHJvZ3Jlc3M6IDAsIG1hcHBlZDogZmFsc2UgfTtcbiAgICB9KTtcblxuICAgIC8vIDUuIENyeW92b2xjYW5pYyBQbHVtZSBWZW50cyAoNiBhY3RpdmUgdmVudHMpXG4gICAgdGhpcy52ZW50cyA9IENSWU9fVkVOVFMubWFwKChkZWYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGRlZi54LCBkZWYueSwgJ3ZlbnRfZ2V5c2VyJylcbiAgICAgICAgLnNldFNjYWxlKDAuNDYpXG4gICAgICAgIC5zZXREZXB0aCg0KTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGRlZixcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBzdXJnZVRpbWVyOiAyLjIgKyBpZHggKiAwLjksXG4gICAgICAgIHN1cmdlQWN0aXZlOiAwLFxuICAgICAgICBzdXJnZUFuZ2xlOiAoaWR4ICogTWF0aC5QSSkgLyAzLFxuICAgICAgICBjcnlzdGFsU3Bhd25UaW1lcjogMS41ICsgaWR4ICogMC41LFxuICAgICAgICBwbHVtZVB1bHNlUGhhc2U6IGlkeCAqIDEuMSxcbiAgICAgIH07XG4gICAgfSk7XG5cbiAgICAvLyA2LiBSZXNlYXJjaCBQcm9iZSBzcHJpdGVcbiAgICB0aGlzLnByb2JlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSwgJ3Byb2JlJylcbiAgICAgIC5zZXRTY2FsZSgwLjM0KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIDcuIFdvcmxkIFZGWCBvdmVybGF5IChzcGVjdHJvbWV0ZXIgYmVhbSwgc2NhbiByaW5ncywgdGhydXN0ZXIgdHJhaWxzLCBnbGludHMsIHNob2Nrd2F2ZXMpXG4gICAgdGhpcy53b3JsZEZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyA4LiBTY3JlZW4tc3BhY2UgdmVjdG9yIGNhbnZhcyBsYXllciAobWluaW1hcCArIG9mZi1zY3JlZW4gZGlyZWN0aW9uYWwgcG9pbnRlcilcbiAgICB0aGlzLmh1ZENhbnZhc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDMwKTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCBhbWJpZW50IHBsdW1lIG1vdGVzICYgYSBmZXcgZHJpZnRpbmcgc2lsaWNhIGNyeXN0YWxzIHNvIHdvcmxkIGxvb2tzIGFsaXZlIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5zZWVkSW5pdGlhbFBsdW1lUGFydGljbGVzKCk7XG5cbiAgICAvLyBDYW1lcmEgZm9sbG93XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24odGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnkpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnN0YXJ0Rm9sbG93KHRoaXMucHJvYmVTcHJpdGUsIHRydWUsIDAuMDksIDAuMDkpO1xuXG4gICAgLy8gU2V0dXAgaW5wdXRcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMuYXBwbHlSZXNwb25zaXZlTGF5b3V0KHRoaXMuc2NhbGUuZ2FtZVNpemUpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseVJlc3BvbnNpdmVMYXlvdXQoZ2FtZVNpemUpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU3luYyBIVURcbiAgICBpZiAodGhpcy5zZXJ2aWNlcz8uaHVkKSB7XG4gICAgICB0aGlzLnNlcnZpY2VzLmh1ZC5zZXRTY3JlZW4odGhpcy5zY3JlZW4pO1xuICAgICAgdGhpcy5zZXJ2aWNlcy5odWQudXBkYXRlVGVsZW1ldHJ5KHRoaXMucHJvYmUsIHRoaXMucHJvZ3Jlc3MpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRSdW5TdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMudmljdG9yeVNob3duID0gZmFsc2U7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmh1ZFN5bmNBY2N1bSA9IDA7XG4gICAgdGhpcy5zYW1wbGVDaGltZUFjY3VtID0gMDtcbiAgICB0aGlzLnRocnVzdGVyU2Z4QWNjdW0gPSAwO1xuICAgIHRoaXMuc2NyZWVuU2hha2VUaW1lciA9IDA7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMucG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJXb3JsZFggPSBQUk9CRV9TVEFSVC54O1xuICAgIHRoaXMucG9pbnRlcldvcmxkWSA9IFBST0JFX1NUQVJULnk7XG4gICAgdGhpcy5kaXNjb3ZlcmVkVGhpc1J1bi5jbGVhcigpO1xuXG4gICAgLy8gQ2xlYXIgYW55IGxpbmdlcmluZyBydW50aW1lIGFycmF5c1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyeXN0YWxzKSBjLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5jcnlzdGFscyA9IFtdO1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmNhbGxvdXRzKSBmLnRleHQuZGVzdHJveSgpO1xuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG5cbiAgICB0aGlzLnByb2JlID0ge1xuICAgICAgeDogUFJPQkVfU1RBUlQueCxcbiAgICAgIHk6IFBST0JFX1NUQVJULnksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgYW5nbGU6IC1NYXRoLlBJIC8gMixcbiAgICAgIGVuZXJneTogMTAwLFxuICAgICAgdGhlcm1hbDogMTIsXG4gICAgICBodWxsOiAxMDAsXG4gICAgICBzcGVjdHJvbWV0ZXJIaWdoOiBmYWxzZSxcbiAgICAgIG92ZXJoZWF0VGltZXI6IDAsXG4gICAgICB2ZW50Q29vbGRvd246IDAsXG4gICAgICBpbnZ1bG5UaW1lcjogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5wcm9ncmVzcyA9IHtcbiAgICAgIGFub21hbGllc01hcHBlZDogMCxcbiAgICAgIHRvdGFsQW5vbWFsaWVzOiBUSEVSTUFMX0FOT01BTElFUy5sZW5ndGgsXG4gICAgICBoMlBlcmNlbnQ6IDAsXG4gICAgICBzYWx0c1BlcmNlbnQ6IDAsXG4gICAgICBlUmluZ1BlcmNlbnQ6IDAsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGhhYml0YWJpbGl0eUluZGV4OiAwLFxuICAgICAgYWN0aXZlWm9uZTogJ1NvdXRoIFBvbGFyIEljZSBQbGFpbicsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpZ2VyU3RyaXBlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zdHJpcGVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBzdHJpcGUgb2YgVElHRVJfU1RSSVBFUykge1xuICAgICAgY29uc3QgcHRzID0gc3RyaXBlLnBvaW50cztcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuU3BsaW5lKHB0cy5tYXAoKHApID0+IG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHAueCwgcC55KSkpO1xuICAgICAgY29uc3Qgc2FtcGxlZCA9IGN1cnZlLmdldFBvaW50cyg0NCk7XG5cbiAgICAgIC8vIE91dGVyIHJhZGlhbnQgdHVycXVvaXNlIGdlb3RoZXJtYWwgYXVyYVxuICAgICAgZy5saW5lU3R5bGUoNTQsIDB4MDBlNWRmLCAwLjE0KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzYW1wbGVkWzBdLngsIHNhbXBsZWRbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHNhbXBsZWQubGVuZ3RoOyBpKyspIGcubGluZVRvKHNhbXBsZWRbaV0ueCwgc2FtcGxlZFtpXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBNaWQgZ2xvd2luZyBjeWFuIHRlY3RvbmljIGNhbnlvblxuICAgICAgZy5saW5lU3R5bGUoMjYsIDB4MDBjOGQ4LCAwLjM0KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzYW1wbGVkWzBdLngsIHNhbXBsZWRbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHNhbXBsZWQubGVuZ3RoOyBpKyspIGcubGluZVRvKHNhbXBsZWRbaV0ueCwgc2FtcGxlZFtpXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBDcmlzcCBkZWVwIHRlYWwgZmlzc3VyZSBlZGdlXG4gICAgICBnLmxpbmVTdHlsZSgxMSwgMHgwMDhmYTgsIDAuNjUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHNhbXBsZWRbMF0ueCwgc2FtcGxlZFswXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2FtcGxlZC5sZW5ndGg7IGkrKykgZy5saW5lVG8oc2FtcGxlZFtpXS54LCBzYW1wbGVkW2ldLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIERhenpsaW5nIGJyaWdodCBjeWFuLXdoaXRlIGlubmVyIGNyeW92b2xjYW5pYyBzZWFtXG4gICAgICBnLmxpbmVTdHlsZSgzLjUsIDB4YzhmZmZmLCAwLjkyKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzYW1wbGVkWzBdLngsIHNhbXBsZWRbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHNhbXBsZWQubGVuZ3RoOyBpKyspIGcubGluZVRvKHNhbXBsZWRbaV0ueCwgc2FtcGxlZFtpXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBMYWJlbCBlYWNoIFRpZ2VyIFN0cmlwZSBkaXJlY3RseSBvbiB0aGUgaWNlIG1hcFxuICAgICAgY29uc3QgbWlkUHQgPSBzYW1wbGVkW01hdGguZmxvb3Ioc2FtcGxlZC5sZW5ndGggKiAwLjE0KV07XG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChtaWRQdC54LCBtaWRQdC55ICsgMzQsIHN0cmlwZS5uYW1lLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMDA2YTgwJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI0NCwgMjUyLCAyNTUsIDAuNzgpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDcsIHk6IDMgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlZWRJbml0aWFsUGx1bWVQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB2ZW50IG9mIHRoaXMudmVudHMpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLnJhbmRvbSgpICogdmVudC5kZWYucGx1bWVSYWRpdXMgKiAwLjg7XG4gICAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgICAgeDogdmVudC5kZWYueCArIE1hdGguY29zKGFuZykgKiBkaXN0LFxuICAgICAgICAgIHk6IHZlbnQuZGVmLnkgKyBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqICgyMCArIE1hdGgucmFuZG9tKCkgKiA0MiksXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiAoMjAgKyBNYXRoLnJhbmRvbSgpICogNDIpLFxuICAgICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgICBhbHBoYTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICAgICAgbGlmZTogTWF0aC5yYW5kb20oKSAqIDEuNixcbiAgICAgICAgICBtYXhMaWZlOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMS4xLFxuICAgICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/IDB4ZmZmZmZmIDogaSAlIDMgPT09IDEgPyAweDNlZjdmMCA6IDB4OGVmOWZmLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIHc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgYTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBzOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIGQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgdXA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICAgIGRvd246IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgICAgbGVmdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgICByaWdodDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgICAgc2hpZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TSElGVCksXG4gICAgICAgIGU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKSxcbiAgICAgICAgc3BhY2U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIG06IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5NKSxcbiAgICAgIH07XG5cbiAgICAgIHRoaXMua2V5cy5zaGlmdC5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB0aGlzLnRvZ2dsZVNwZWN0cm9tZXRlcigpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMuZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB0aGlzLnRvZ2dsZVNwZWN0cm9tZXRlcigpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMuc3BhY2Uub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkgdGhpcy50cmlnZ2VyT3ZlcmxvYWRWZW50KCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5tLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zZXJ2aWNlcykge1xuICAgICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zZXJ2aWNlcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgICAgdGhpcy5zZXJ2aWNlcy5odWQuc2V0TXV0ZUxhYmVsKG11dGVkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVG91Y2ggLyBNb3VzZSBkcmFnIHN0ZWVyaW5nIGFueXdoZXJlIG9uIHRoZSBwbGF5ZmllbGRcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc2VydmljZXM/LmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHdwID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZFggPSB3cC54O1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRZID0gd3AueTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMucG9pbnRlckRvd24gfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgY29uc3Qgd3AgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWCA9IHdwLng7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZFkgPSB3cC55O1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVJlc3BvbnNpdmVMYXlvdXQoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCBnYW1lU2l6ZS53aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDMyMCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih3LCBoKTtcbiAgICAvLyBLZWVwIHdvcmxkIGZyYW1pbmcgY29tZm9ydGFibGUgYWNyb3NzIHBvcnRyYWl0IHBob25lICgzOTB4ODQ0KSwgbGFuZHNjYXBlIHBob25lICg4NDR4MzkwKSwgYW5kIGRlc2t0b3AgKDEyODB4NzIwKVxuICAgIGNvbnN0IHpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gLyA2ODAsIDAuNzIsIDEuMDgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oem9vbSk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFBVQkxJQyBDT05UUk9MIEFQSSAtLS0tLS0tLS0tXG5cbiAgc3RhcnRNaXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2VydmljZXM/LmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydCgpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zZXJ2aWNlcz8uaHVkLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMuc2VydmljZXM/Lmh1ZC51cGRhdGVUdXRvcmlhbCh0aGlzLnR1dG9yaWFsU3RlcCk7XG4gICAgdGhpcy5zZXJ2aWNlcz8uaHVkLnVwZGF0ZVRlbGVtZXRyeSh0aGlzLnByb2JlLCB0aGlzLnByb2dyZXNzKTtcbiAgfVxuXG4gIHJlc3RhcnRNaXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2VydmljZXM/LmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY2VuZS5yZXN0YXJ0KCk7XG4gICAgLy8gQWZ0ZXIgcmVzdGFydCBjcmVhdGUoKSBydW5zIGFuZCBzeW5jcyBIVUQgdG8gJ3BsYXlpbmcnXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDAsICgpID0+IHtcbiAgICAgIHRoaXMuc2VydmljZXM/Lmh1ZC5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMuc2VydmljZXM/Lmh1ZC51cGRhdGVUdXRvcmlhbCh0aGlzLnR1dG9yaWFsU3RlcCk7XG4gICAgfSk7XG4gIH1cblxuICBrZWVwRXhwbG9yaW5nKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zZXJ2aWNlcz8uaHVkLmhpZGVFbmRNb2RhbCgpO1xuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgdGhpcy5zZXJ2aWNlcz8uaHVkLnVwZGF0ZVR1dG9yaWFsKC0xKTtcbiAgfVxuXG4gIHNldFBhdXNlZCh2YWx1ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdmFsdWU7XG4gIH1cblxuICB0b2dnbGVTcGVjdHJvbWV0ZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMucHJvYmUuc3BlY3Ryb21ldGVySGlnaCAmJiB0aGlzLnByb2JlLmVuZXJneSA8IDEwKSB7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSAtIDM0LCAnTE9XIEVORVJHWSEnLCAnI2ZmOWQzYicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnByb2JlLnNwZWN0cm9tZXRlckhpZ2ggPSAhdGhpcy5wcm9iZS5zcGVjdHJvbWV0ZXJIaWdoO1xuICAgIHRoaXMuc2VydmljZXM/LmF1ZGlvLnBsYXlTcGVjVG9nZ2xlKHRoaXMucHJvYmUuc3BlY3Ryb21ldGVySGlnaCk7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQoXG4gICAgICB0aGlzLnByb2JlLngsXG4gICAgICB0aGlzLnByb2JlLnkgLSAzNixcbiAgICAgIHRoaXMucHJvYmUuc3BlY3Ryb21ldGVySGlnaCA/ICdISUdILVNQRUVEIFNQRUMgT04gKDIuNlx1MDBENyknIDogJ1NQRUM6IFNUQU5EQVJEJyxcbiAgICAgIHRoaXMucHJvYmUuc3BlY3Ryb21ldGVySGlnaCA/ICcjMDBlNWRmJyA6ICcjYmZlZmZmJyxcbiAgICApO1xuICB9XG5cbiAgdHJpZ2dlck92ZXJsb2FkVmVudCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnByb2JlLnZlbnRDb29sZG93biA+IDAgfHwgdGhpcy5wcm9iZS5vdmVyaGVhdFRpbWVyID4gMCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnByb2JlLnRoZXJtYWwgPCAyOCkge1xuICAgICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnkgLSAzNiwgJ0hFQVQgQkVMT1cgMjglJywgJyNiZmVmZmYnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBoZWF0VmVudGVkID0gTWF0aC5taW4odGhpcy5wcm9iZS50aGVybWFsLCA1OCk7XG4gICAgdGhpcy5wcm9iZS50aGVybWFsID0gTWF0aC5tYXgoOCwgdGhpcy5wcm9iZS50aGVybWFsIC0gaGVhdFZlbnRlZCk7XG4gICAgY29uc3QgZW5lcmd5R2FpbiA9IE1hdGgucm91bmQoaGVhdFZlbnRlZCAqIDAuNDIpO1xuICAgIHRoaXMucHJvYmUuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnByb2JlLmVuZXJneSArIGVuZXJneUdhaW4pO1xuICAgIHRoaXMucHJvYmUudmVudENvb2xkb3duID0gMy4yO1xuXG4gICAgdGhpcy5zZXJ2aWNlcz8uYXVkaW8ucGxheU92ZXJsb2FkVmVudCgpO1xuICAgIHRoaXMudHJpZ2dlclNoYWtlKDAuMjgsIDcpO1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMjUpO1xuICAgIH1cblxuICAgIC8vIEV4cGFuZGluZyBjcnlvZ2VuaWMgc2hvY2t3YXZlIHRoYXQgc2hhdHRlcnMgbmVhcmJ5IHNpbGljYSBjcnlzdGFscyFcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4OiB0aGlzLnByb2JlLngsXG4gICAgICB5OiB0aGlzLnByb2JlLnksXG4gICAgICByYWRpdXM6IDI2LFxuICAgICAgbWF4UmFkaXVzOiAyMzAsXG4gICAgICBhbHBoYTogMC45NSxcbiAgICAgIGNvbG9yOiAweDAwZjVlZSxcbiAgICB9KTtcblxuICAgIGxldCBjbGVhcmVkID0gMDtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jcnlzdGFscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY3J5c3RhbHNbaV07XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSwgYy54LCBjLnkpO1xuICAgICAgaWYgKGQgPCAyMzUpIHtcbiAgICAgICAgYy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNyeXN0YWxzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY2xlYXJlZCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG1zZyA9XG4gICAgICBjbGVhcmVkID4gMFxuICAgICAgICA/IGBPVkVSTE9BRCBWRU5UISArJHtlbmVyZ3lHYWlufSUgUFdSIFx1MjAyMiAke2NsZWFyZWR9IFNIQVJEUyBDTEVBUkVEYFxuICAgICAgICA6IGBPVkVSTE9BRCBWRU5UISAtJHtNYXRoLnJvdW5kKGhlYXRWZW50ZWQpfSUgSEVBVCBcdTIwMjIgKyR7ZW5lcmd5R2Fpbn0lIFBXUmA7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnkgLSA0MiwgbXNnLCAnIzAwZjVlZScpO1xuXG4gICAgdGhpcy5wcm9ncmVzcy5zY29yZSArPSAzNSArIGNsZWFyZWQgKiAyNTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgIHRoaXMuc2VydmljZXM/Lmh1ZC51cGRhdGVUdXRvcmlhbCgtMSk7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSAtIDcyLCAnVFVUT1JJQUwgQ09NUExFVEUhJywgJyNmZmNhNTcnKTtcbiAgICB9XG4gIH1cblxuICBnZXRTbmFwc2hvdFN0YXRlKCkge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5wcm9ncmVzcz8uc2NvcmUgPz8gMCksXG4gICAgICBsaXZlczogTWF0aC5jZWlsKCh0aGlzLnByb2JlPy5odWxsID8/IDEwMCkgLyAzNCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnByb2JlPy54ID8/IFBST0JFX1NUQVJULngpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucHJvYmU/LnkgPz8gUFJPQkVfU1RBUlQueSksXG4gICAgICAgIGVuZXJneTogTWF0aC5yb3VuZCh0aGlzLnByb2JlPy5lbmVyZ3kgPz8gMTAwKSxcbiAgICAgICAgdGhlcm1hbDogTWF0aC5yb3VuZCh0aGlzLnByb2JlPy50aGVybWFsID8/IDEyKSxcbiAgICAgICAgaHVsbDogTWF0aC5yb3VuZCh0aGlzLnByb2JlPy5odWxsID8/IDEwMCksXG4gICAgICAgIHNwZWN0cm9tZXRlckhpZ2g6IEJvb2xlYW4odGhpcy5wcm9iZT8uc3BlY3Ryb21ldGVySGlnaCksXG4gICAgICB9LFxuICAgICAgcHJvZ3Jlc3M6IHsgLi4uKHRoaXMucHJvZ3Jlc3MgPz8ge30pIH0sXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICB9O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBNQUlOIExPT1AgJiBERVRFUk1JTklTVElDIFNURVAgLS0tLS0tLS0tLVxuXG4gIG92ZXJyaWRlIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBPbiBUaXRsZSBzY3JlZW4sIGdlbnRseSBvcmJpdCB0aGUgY2FtZXJhIGFuZCBhbmltYXRlIHBsdW1lcyBzbyB0aGUgbGl2ZSB3b3JsZCBzaGltbWVycyFcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICAgIHRoaXMudXBkYXRlVmVudHNBbmRQbHVtZXMoZHQsIGZhbHNlKTtcbiAgICAgIHRoaXMudXBkYXRlTW90ZXNBbmRTaG9ja3dhdmVzKGR0KTtcbiAgICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0UG9zaXRpb24oXG4gICAgICAgIFBST0JFX1NUQVJULnggKyBNYXRoLmNvcyh0aGlzLnNpbVRpbWUgKiAwLjQ1KSAqIDg1LFxuICAgICAgICBQUk9CRV9TVEFSVC55IC0gMTEwICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC42NSkgKiA0NSxcbiAgICAgICk7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuNDUpICogMC4yNSk7XG4gICAgICB0aGlzLnJlbmRlckR5bmFtaWNXb3JsZEZ4KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnJlbmRlckR5bmFtaWNXb3JsZEZ4KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgdGhpcy51cGRhdGVQcm9iZUZsaWdodChkdCk7XG4gICAgdGhpcy51cGRhdGVBbm9tYWxpZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlVmVudHNBbmRQbHVtZXMoZHQsIHRydWUpO1xuICAgIHRoaXMudXBkYXRlQ3J5c3RhbHMoZHQpO1xuICAgIHRoaXMudXBkYXRlTW90ZXNBbmRTaG9ja3dhdmVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUNhbGxvdXRzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUhhYml0YWJpbGl0eVNjb3JlKCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zY3JlZW5TaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zY3JlZW5TaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgY29uc3Qgc3ggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnNjcmVlblNoYWtlSW50ZW5zaXR5ICogMjtcbiAgICAgIGNvbnN0IHN5ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5zY3JlZW5TaGFrZUludGVuc2l0eSAqIDI7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRGb2xsb3dPZmZzZXQoc3gsIHN5KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Rm9sbG93T2Zmc2V0KDAsIDApO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyRHluYW1pY1dvcmxkRngoKTtcbiAgICB0aGlzLnJlbmRlck1pbmltYXBBbmRQb2ludGVycygpO1xuXG4gICAgdGhpcy5odWRTeW5jQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMuaHVkU3luY0FjY3VtID49IDAuMDYpIHtcbiAgICAgIHRoaXMuaHVkU3luY0FjY3VtID0gMDtcbiAgICAgIHRoaXMuc2VydmljZXM/Lmh1ZC51cGRhdGVUZWxlbWV0cnkodGhpcy5wcm9iZSwgdGhpcy5wcm9ncmVzcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQcm9iZUZsaWdodChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ29vbGRvd25zICYgdGltZXJzXG4gICAgaWYgKHRoaXMucHJvYmUudmVudENvb2xkb3duID4gMCkgdGhpcy5wcm9iZS52ZW50Q29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnByb2JlLnZlbnRDb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5wcm9iZS5pbnZ1bG5UaW1lciA+IDApIHRoaXMucHJvYmUuaW52dWxuVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnByb2JlLmludnVsblRpbWVyIC0gZHQpO1xuXG4gICAgaWYgKHRoaXMucHJvYmUub3ZlcmhlYXRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMucHJvYmUub3ZlcmhlYXRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMucHJvYmUub3ZlcmhlYXRUaW1lciAtIGR0KTtcbiAgICAgIHRoaXMucHJvYmUudGhlcm1hbCA9IE1hdGgubWF4KDQ1LCB0aGlzLnByb2JlLnRoZXJtYWwgLSAyNCAqIGR0KTtcbiAgICAgIHRoaXMucHJvYmUudnggKj0gTWF0aC5wb3coMC4yNSwgZHQpO1xuICAgICAgdGhpcy5wcm9iZS52eSAqPSBNYXRoLnBvdygwLjI1LCBkdCk7XG4gICAgICB0aGlzLnByb2JlLnggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnByb2JlLnggKyB0aGlzLnByb2JlLnZ4ICogZHQsIDcwLCBXT1JMRF9XSURUSCAtIDcwKTtcbiAgICAgIHRoaXMucHJvYmUueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucHJvYmUueSArIHRoaXMucHJvYmUudnkgKiBkdCwgNzAsIFdPUkxEX0hFSUdIVCAtIDcwKTtcbiAgICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcblxuICAgIGlmICh0aGlzLmtleXMpIHtcbiAgICAgIGlmICh0aGlzLmtleXMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duKSBpeCAtPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duKSBpeCArPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzLncuaXNEb3duKSBpeSAtPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMucy5pc0Rvd24pIGl5ICs9IDE7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBjb25zdCBneCA9IE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4xOCA/IHBhZC5heGVzWzBdIDogMDtcbiAgICAgIGNvbnN0IGd5ID0gTWF0aC5hYnMocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjE4ID8gcGFkLmF4ZXNbMV0gOiAwO1xuICAgICAgaWYgKGd4ICE9PSAwIHx8IGd5ICE9PSAwKSB7XG4gICAgICAgIGl4ID0gZ3g7XG4gICAgICAgIGl5ID0gZ3k7XG4gICAgICB9XG4gICAgICBjb25zdCBzcGVjQnRuID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCk7XG4gICAgICBpZiAoc3BlY0J0biAmJiAhdGhpcy5nYW1lcGFkU3BlY1ByZXYpIHRoaXMudG9nZ2xlU3BlY3Ryb21ldGVyKCk7XG4gICAgICB0aGlzLmdhbWVwYWRTcGVjUHJldiA9IHNwZWNCdG47XG5cbiAgICAgIGNvbnN0IHZlbnRCdG4gPSBCb29sZWFuKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzNdPy5wcmVzc2VkKTtcbiAgICAgIGlmICh2ZW50QnRuICYmICF0aGlzLmdhbWVwYWRWZW50UHJldikgdGhpcy50cmlnZ2VyT3ZlcmxvYWRWZW50KCk7XG4gICAgICB0aGlzLmdhbWVwYWRWZW50UHJldiA9IHZlbnRCdG47XG4gICAgfVxuXG4gICAgLy8gVG91Y2ggLyBNb3VzZSBkcmFnIHN0ZWVyaW5nIHdoZW4gbm8gZGlyZWN0aW9uYWwga2V5IGlzIGhlbGRcbiAgICBpZiAoaXggPT09IDAgJiYgaXkgPT09IDAgJiYgdGhpcy5wb2ludGVyRG93bikge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnBvaW50ZXJXb3JsZFggLSB0aGlzLnByb2JlLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucG9pbnRlcldvcmxkWSAtIHRoaXMucHJvYmUueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA+IDE4KSB7XG4gICAgICAgIGNvbnN0IHN0cmVuZ3RoID0gTWF0aC5taW4oMSwgZGlzdCAvIDExMCk7XG4gICAgICAgIGl4ID0gKGR4IC8gZGlzdCkgKiBzdHJlbmd0aDtcbiAgICAgICAgaXkgPSAoZHkgLyBkaXN0KSAqIHN0cmVuZ3RoO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG1hZyA9IE1hdGguaHlwb3QoaXgsIGl5KTtcbiAgICBpZiAobWFnID4gMSkge1xuICAgICAgaXggLz0gbWFnO1xuICAgICAgaXkgLz0gbWFnO1xuICAgIH1cblxuICAgIGNvbnN0IHRocnVzdEFjY2VsID0gdGhpcy5wcm9iZS5lbmVyZ3kgPiA1ID8gNjkwIDogMzkwO1xuICAgIHRoaXMucHJvYmUudnggKz0gaXggKiB0aHJ1c3RBY2NlbCAqIGR0O1xuICAgIHRoaXMucHJvYmUudnkgKz0gaXkgKiB0aHJ1c3RBY2NlbCAqIGR0O1xuXG4gICAgLy8gR2VudGxlIG9yYml0YWwgZHJhZ1xuICAgIGNvbnN0IGRyYWcgPSBNYXRoLnBvdygwLjExLCBkdCk7XG4gICAgdGhpcy5wcm9iZS52eCAqPSBkcmFnO1xuICAgIHRoaXMucHJvYmUudnkgKj0gZHJhZztcblxuICAgIGNvbnN0IG1heFNwZWVkID0gMzMwO1xuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLnByb2JlLnZ4LCB0aGlzLnByb2JlLnZ5KTtcbiAgICBpZiAoc3BlZWQgPiBtYXhTcGVlZCkge1xuICAgICAgdGhpcy5wcm9iZS52eCA9ICh0aGlzLnByb2JlLnZ4IC8gc3BlZWQpICogbWF4U3BlZWQ7XG4gICAgICB0aGlzLnByb2JlLnZ5ID0gKHRoaXMucHJvYmUudnkgLyBzcGVlZCkgKiBtYXhTcGVlZDtcbiAgICB9XG5cbiAgICB0aGlzLnByb2JlLnggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnByb2JlLnggKyB0aGlzLnByb2JlLnZ4ICogZHQsIDcwLCBXT1JMRF9XSURUSCAtIDcwKTtcbiAgICB0aGlzLnByb2JlLnkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnByb2JlLnkgKyB0aGlzLnByb2JlLnZ5ICogZHQsIDcwLCBXT1JMRF9IRUlHSFQgLSA3MCk7XG5cbiAgICAvLyBTbW9vdGggcHJvYmUgcm90YXRpb24gdG93YXJkIHZlbG9jaXR5IG9yIHRocnVzdFxuICAgIGlmIChtYWcgPiAwLjA4KSB7XG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IE1hdGguYXRhbjIoaXksIGl4KTtcbiAgICAgIHRoaXMucHJvYmUuYW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5Sb3RhdGVUbyh0aGlzLnByb2JlLmFuZ2xlLCB0YXJnZXRBbmdsZSwgNy41ICogZHQpO1xuICAgICAgdGhpcy50aHJ1c3RlclNmeEFjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMudGhydXN0ZXJTZnhBY2N1bSA+IDAuMzQpIHtcbiAgICAgICAgdGhpcy50aHJ1c3RlclNmeEFjY3VtID0gMDtcbiAgICAgICAgdGhpcy5zZXJ2aWNlcz8uYXVkaW8ucGxheVRocnVzdGVyUHVsc2UoKTtcbiAgICAgIH1cbiAgICAgIC8vIEVtaXQgc3VidGxlIHRocnVzdGVyIGlvbiB0cmFpbFxuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjY1KSB7XG4gICAgICAgIGNvbnN0IGJhY2tYID0gdGhpcy5wcm9iZS54IC0gTWF0aC5jb3ModGhpcy5wcm9iZS5hbmdsZSkgKiAzMDtcbiAgICAgICAgY29uc3QgYmFja1kgPSB0aGlzLnByb2JlLnkgLSBNYXRoLnNpbih0aGlzLnByb2JlLmFuZ2xlKSAqIDMwO1xuICAgICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICAgIHg6IGJhY2tYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgICAgICB5OiBiYWNrWSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgICAgdng6IC1NYXRoLmNvcyh0aGlzLnByb2JlLmFuZ2xlKSAqIDkwICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICAgICAgdnk6IC1NYXRoLnNpbih0aGlzLnByb2JlLmFuZ2xlKSAqIDkwICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICAgICAgc2l6ZTogMy41LFxuICAgICAgICAgIGFscGhhOiAwLjc1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC4zNSxcbiAgICAgICAgICBjb2xvcjogMHgwMGY1ZWUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwcml0ZSBmYWNlcyB1cHdhcmQgKC1QSS8yKSwgc28gb2Zmc2V0IHJvdGF0aW9uIGJ5ICtQSS8yXG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRSb3RhdGlvbih0aGlzLnByb2JlLmFuZ2xlICsgTWF0aC5QSSAvIDIpO1xuXG4gICAgLy8gRW5lcmd5ICYgVGhlcm1hbCBiYXNlbGluZSBkeW5hbWljc1xuICAgIGlmICh0aGlzLnByb2JlLnNwZWN0cm9tZXRlckhpZ2gpIHtcbiAgICAgIHRoaXMucHJvYmUuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5wcm9iZS5lbmVyZ3kgLSA4LjUgKiBkdCk7XG4gICAgICB0aGlzLnByb2JlLnRoZXJtYWwgPSBNYXRoLm1pbigxMDAsIHRoaXMucHJvYmUudGhlcm1hbCArIDEwLjUgKiBkdCk7XG4gICAgICBpZiAodGhpcy5wcm9iZS5lbmVyZ3kgPD0gMSkge1xuICAgICAgICB0aGlzLnByb2JlLnNwZWN0cm9tZXRlckhpZ2ggPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnkgLSAzNCwgJ0VORVJHWSBMT1c6IFNQRUMgU1RBTkRBUkQnLCAnI2ZmY2E1NycpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBSVEcgLyBzb2xhciB0cmlja2xlIHJlY2hhcmdlIHdoZW4gaW4gc3RhbmRhcmQgbW9kZVxuICAgICAgdGhpcy5wcm9iZS5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIHRoaXMucHJvYmUuZW5lcmd5ICsgNi41ICogZHQpO1xuICAgICAgdGhpcy5wcm9iZS50aGVybWFsID0gTWF0aC5tYXgoMTAsIHRoaXMucHJvYmUudGhlcm1hbCAtIDYuOCAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBoaWdoIHRoZXJtYWwgd2FybmluZyAmIGRpc2NvdmVyeVxuICAgIGlmICh0aGlzLnByb2JlLnRoZXJtYWwgPj0gNjIpIHtcbiAgICAgIHRoaXMudHJpZ2dlckRpc2NvdmVyeSgnc3lzdGVtX292ZXJsb2FkJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLnByb2JlLnRoZXJtYWwgPj0gOTkuNSkge1xuICAgICAgdGhpcy5wcm9iZS5vdmVyaGVhdFRpbWVyID0gMi40O1xuICAgICAgdGhpcy5wcm9iZS5zcGVjdHJvbWV0ZXJIaWdoID0gZmFsc2U7XG4gICAgICB0aGlzLnByb2JlLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMucHJvYmUuZW5lcmd5IC0gMTYpO1xuICAgICAgdGhpcy5wcm9iZS5odWxsID0gTWF0aC5tYXgoMSwgdGhpcy5wcm9iZS5odWxsIC0gOCk7XG4gICAgICB0aGlzLnNlcnZpY2VzPy5hdWRpby5wbGF5T3ZlcmhlYXRBbGFybSgpO1xuICAgICAgdGhpcy50cmlnZ2VyU2hha2UoMC4zNSwgOSk7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSAtIDQ0LCAnT1ZFUkhFQVQgU1RBTEwhIFZFTlQgRUFSTFkhJywgJyNmZjVlNzMnKTtcbiAgICB9XG5cbiAgICAvLyBUdXRvcmlhbCBTdGVwIDAgY29tcGxldGlvbjogcHJvYmUgbW92ZXMgY2xvc2UgdG8gZmlyc3QgYW5vbWFseVxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiB0aGlzLmFub21hbGllcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBmaXJzdCA9IHRoaXMuYW5vbWFsaWVzWzBdO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnksIGZpcnN0LmRlZi54LCBmaXJzdC5kZWYueSk7XG4gICAgICBpZiAoZCA8IDEzNSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICAgIHRoaXMuc2VydmljZXM/Lmh1ZC51cGRhdGVUdXRvcmlhbCgxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFub21hbGllcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IG5lYXJlc3RTdHJpcGVOYW1lID0gJ1NvdXRoIFBvbGFyIEljZSBQbGFpbic7XG4gICAgbGV0IG5lYXJlc3REaXN0ID0gMjkwO1xuXG4gICAgZm9yIChjb25zdCBhbiBvZiB0aGlzLmFub21hbGllcykge1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnksIGFuLmRlZi54LCBhbi5kZWYueSk7XG4gICAgICBpZiAoZCA8IG5lYXJlc3REaXN0KSB7XG4gICAgICAgIG5lYXJlc3REaXN0ID0gZDtcbiAgICAgICAgY29uc3Qgc3RyaXBlID0gVElHRVJfU1RSSVBFUy5maW5kKChzKSA9PiBzLmlkID09PSBhbi5kZWYuc3RyaXBlSWQpO1xuICAgICAgICBuZWFyZXN0U3RyaXBlTmFtZSA9IHN0cmlwZSA/IGAke3N0cmlwZS5uYW1lfSBcdTIwMjIgJHthbi5kZWYubmFtZX1gIDogYW4uZGVmLm5hbWU7XG4gICAgICB9XG5cbiAgICAgIC8vIEdlbnRsZSBwdWxzZVxuICAgICAgY29uc3QgcHVsc2UgPSAwLjM1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMy4xICsgYW4uZGVmLnggKiAwLjAxKSAqIDAuMDI1O1xuICAgICAgYW4uc3ByaXRlLnNldFNjYWxlKGFuLm1hcHBlZCA/IDAuMzIgOiBwdWxzZSk7XG5cbiAgICAgIGlmICghYW4ubWFwcGVkICYmIGQgPCAxMTgpIHtcbiAgICAgICAgLy8gQXV0by1sb2NrIEluZnJhcmVkIFRoZXJtYWwgTWFwcGVyXG4gICAgICAgIGNvbnN0IHNjYW5SYXRlID0gdGhpcy5wcm9iZS5zcGVjdHJvbWV0ZXJIaWdoID8gMC43MiA6IDAuNTI7XG4gICAgICAgIGFuLnByb2dyZXNzID0gTWF0aC5taW4oMSwgYW4ucHJvZ3Jlc3MgKyBzY2FuUmF0ZSAqIGR0KTtcbiAgICAgICAgaWYgKGFuLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICBhbi5tYXBwZWQgPSB0cnVlO1xuICAgICAgICAgIGFuLnNwcml0ZS5zZXRUaW50KDB4NjZmZmY4KTtcbiAgICAgICAgICBhbi5sYWJlbC5zZXRUZXh0KGAke2FuLmRlZi5uYW1lfVxcbk1BUFBFRCAoJHthbi5kZWYudGVtcEtlbHZpbn0gSylgKTtcbiAgICAgICAgICB0aGlzLnByb2dyZXNzLmFub21hbGllc01hcHBlZCArPSAxO1xuICAgICAgICAgIHRoaXMucHJvZ3Jlc3Muc2NvcmUgKz0gMTgwO1xuICAgICAgICAgIHRoaXMucHJvYmUuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnByb2JlLmVuZXJneSArIDE4KTtcbiAgICAgICAgICB0aGlzLnByb2JlLmh1bGwgPSBNYXRoLm1pbigxMDAsIHRoaXMucHJvYmUuaHVsbCArIDgpO1xuXG4gICAgICAgICAgdGhpcy5zZXJ2aWNlcz8uYXVkaW8ucGxheVNjYW5Db21wbGV0ZSgpO1xuICAgICAgICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgICAgICAgIHg6IGFuLmRlZi54LFxuICAgICAgICAgICAgeTogYW4uZGVmLnksXG4gICAgICAgICAgICByYWRpdXM6IDIwLFxuICAgICAgICAgICAgbWF4UmFkaXVzOiAxNTAsXG4gICAgICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgICAgIGNvbG9yOiAweGZmY2E1NyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChhbi5kZWYueCwgYW4uZGVmLnkgLSA0NCwgYEFOT01BTFkgTUFQUEVEISArMTgwYCwgJyNmZmNhNTcnKTtcblxuICAgICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8PSAxICYmIHRoaXMudHV0b3JpYWxTdGVwID49IDApIHtcbiAgICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgICAgICAgIHRoaXMuc2VydmljZXM/Lmh1ZC51cGRhdGVUdXRvcmlhbCgyKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnRyaWdnZXJEaXNjb3ZlcnkoJ3RpZ2VyX3N0cmlwZXMnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucHJvZ3Jlc3MuYWN0aXZlWm9uZSA9IG5lYXJlc3RTdHJpcGVOYW1lO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVWZW50c0FuZFBsdW1lcyhkdDogbnVtYmVyLCBpbnRlcmFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGxldCBpbnNpZGVBbnlQbHVtZSA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCB2ZW50IG9mIHRoaXMudmVudHMpIHtcbiAgICAgIHZlbnQucGx1bWVQdWxzZVBoYXNlICs9IGR0ICogMi40O1xuICAgICAgdmVudC5zcHJpdGUuc2V0Um90YXRpb24odmVudC5zcHJpdGUucm90YXRpb24gKyAwLjI1ICogZHQpO1xuXG4gICAgICAvLyBTcGF3biBnbG93aW5nIHR1cnF1b2lzZSBwbHVtZSBtb3Rlc1xuICAgICAgaWYgKHRoaXMubW90ZXMubGVuZ3RoIDwgMjIwICYmIE1hdGgucmFuZG9tKCkgPCAwLjcyKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAyOCArIE1hdGgucmFuZG9tKCkgKiA2ODtcbiAgICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgICB4OiB2ZW50LmRlZi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYsXG4gICAgICAgICAgeTogdmVudC5kZWYueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BlZWQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGVlZCxcbiAgICAgICAgICBzaXplOiAzLjUgKyBNYXRoLnJhbmRvbSgpICogNi41LFxuICAgICAgICAgIGFscGhhOiAwLjU4LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMS41ICsgTWF0aC5yYW5kb20oKSAqIDAuOSxcbiAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA8IDAuMzUgPyAweGZmZmZmZiA6IDB4MDBlZmU4LFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFpbnRlcmFjdGl2ZSkgY29udGludWU7XG5cbiAgICAgIC8vIFRoZXJtYWwgdHVyYnVsZW5jZSBjeWNsZVxuICAgICAgdmVudC5zdXJnZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHZlbnQuc3VyZ2VUaW1lciA8PSAwKSB7XG4gICAgICAgIHZlbnQuc3VyZ2VUaW1lciA9IHZlbnQuZGVmLnR1cmJ1bGVuY2VQZXJpb2QgKyBNYXRoLnJhbmRvbSgpICogMi4wO1xuICAgICAgICB2ZW50LnN1cmdlQWN0aXZlID0gMS44NTtcbiAgICAgICAgdmVudC5zdXJnZUFuZ2xlID0gTWF0aC5hdGFuMih0aGlzLnByb2JlLnkgLSB2ZW50LmRlZi55LCB0aGlzLnByb2JlLnggLSB2ZW50LmRlZi54KSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuMTtcbiAgICAgICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goe1xuICAgICAgICAgIHg6IHZlbnQuZGVmLngsXG4gICAgICAgICAgeTogdmVudC5kZWYueSxcbiAgICAgICAgICByYWRpdXM6IDE4LFxuICAgICAgICAgIG1heFJhZGl1czogdmVudC5kZWYucGx1bWVSYWRpdXMgKiAxLjE1LFxuICAgICAgICAgIGFscGhhOiAwLjY1LFxuICAgICAgICAgIGNvbG9yOiAweDAwZDlmZixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBpZiAodmVudC5zdXJnZUFjdGl2ZSA+IDApIHtcbiAgICAgICAgdmVudC5zdXJnZUFjdGl2ZSA9IE1hdGgubWF4KDAsIHZlbnQuc3VyZ2VBY3RpdmUgLSBkdCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEVqZWN0IFNpbGljYSBDcnlzdGFsIHNoYXJkcyB3aXRoIHNwYXJrbGUgZ2xpbnRzIHdoZW4gcHJvYmUgaXMgaW4gdGhlIGdlbmVyYWwgcmVnaW9uXG4gICAgICBjb25zdCBkaXN0VG9Qcm9iZSA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnksIHZlbnQuZGVmLngsIHZlbnQuZGVmLnkpO1xuICAgICAgdmVudC5jcnlzdGFsU3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh2ZW50LmNyeXN0YWxTcGF3blRpbWVyIDw9IDAgJiYgZGlzdFRvUHJvYmUgPCA3MjAgJiYgdGhpcy5jcnlzdGFscy5sZW5ndGggPCAxOCkge1xuICAgICAgICB2ZW50LmNyeXN0YWxTcGF3blRpbWVyID0gMi4yICsgTWF0aC5yYW5kb20oKSAqIDEuODtcbiAgICAgICAgdGhpcy5zcGF3blNpbGljYUNyeXN0YWwodmVudCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIHByb2JlIGlzIGZseWluZyBkaXJlY3RseSB0aHJvdWdoIHRoaXMgYWN0aXZlIHBsdW1lXG4gICAgICBpZiAoZGlzdFRvUHJvYmUgPD0gdmVudC5kZWYucGx1bWVSYWRpdXMpIHtcbiAgICAgICAgaW5zaWRlQW55UGx1bWUgPSB0cnVlO1xuICAgICAgICB0aGlzLnByb2dyZXNzLmFjdGl2ZVpvbmUgPSBgUExVTUU6ICR7dmVudC5kZWYubmFtZX1gO1xuXG4gICAgICAgIGNvbnN0IG11bHQgPSB0aGlzLnByb2JlLnNwZWN0cm9tZXRlckhpZ2ggPyAyLjYgOiAxLjA7XG4gICAgICAgIGNvbnN0IHByb3hpbWl0eSA9IDAuNjUgKyAwLjM1ICogKDEgLSBkaXN0VG9Qcm9iZSAvIHZlbnQuZGVmLnBsdW1lUmFkaXVzKTtcblxuICAgICAgICBjb25zdCBoMkdhaW4gPSA2LjIgKiB2ZW50LmRlZi5oMlJpY2huZXNzICogbXVsdCAqIHByb3hpbWl0eSAqIGR0O1xuICAgICAgICBjb25zdCBzYWx0R2FpbiA9IDUuNiAqIHZlbnQuZGVmLnNhbHRSaWNobmVzcyAqIG11bHQgKiBwcm94aW1pdHkgKiBkdDtcbiAgICAgICAgY29uc3QgZXJpbmdHYWluID0gNi41ICogbXVsdCAqIHByb3hpbWl0eSAqIGR0O1xuXG4gICAgICAgIHRoaXMucHJvZ3Jlc3MuaDJQZXJjZW50ID0gTWF0aC5taW4oMTAwLCB0aGlzLnByb2dyZXNzLmgyUGVyY2VudCArIGgyR2Fpbik7XG4gICAgICAgIHRoaXMucHJvZ3Jlc3Muc2FsdHNQZXJjZW50ID0gTWF0aC5taW4oMTAwLCB0aGlzLnByb2dyZXNzLnNhbHRzUGVyY2VudCArIHNhbHRHYWluKTtcbiAgICAgICAgdGhpcy5wcm9ncmVzcy5lUmluZ1BlcmNlbnQgPSBNYXRoLm1pbigxMDAsIHRoaXMucHJvZ3Jlc3MuZVJpbmdQZXJjZW50ICsgZXJpbmdHYWluKTtcbiAgICAgICAgdGhpcy5wcm9ncmVzcy5zY29yZSArPSAoaDJHYWluICsgc2FsdEdhaW4gKyBlcmluZ0dhaW4pICogMy41O1xuXG4gICAgICAgIC8vIFdhcm0gcGx1bWUgYWRkcyB0aGVybWFsIGxvYWRcbiAgICAgICAgdGhpcy5wcm9iZS50aGVybWFsID0gTWF0aC5taW4oMTAwLCB0aGlzLnByb2JlLnRoZXJtYWwgKyAodGhpcy5wcm9iZS5zcGVjdHJvbWV0ZXJIaWdoID8gMTEuNSA6IDUuMikgKiBkdCk7XG5cbiAgICAgICAgdGhpcy5zYW1wbGVDaGltZUFjY3VtICs9IGR0O1xuICAgICAgICBpZiAodGhpcy5zYW1wbGVDaGltZUFjY3VtID49ICh0aGlzLnByb2JlLnNwZWN0cm9tZXRlckhpZ2ggPyAwLjM0IDogMC42MikpIHtcbiAgICAgICAgICB0aGlzLnNhbXBsZUNoaW1lQWNjdW0gPSAwO1xuICAgICAgICAgIHRoaXMuc2VydmljZXM/LmF1ZGlvLnBsYXlTYW1wbGVDaGltZSh0aGlzLnByb2JlLnNwZWN0cm9tZXRlckhpZ2gpO1xuICAgICAgICAgIGNvbnN0IHRhZyA9IHRoaXMucHJvYmUuc3BlY3Ryb21ldGVySGlnaCA/ICcrSFx1MjA4MiAgK1NBTFRTICAoMi42XHUwMEQ3KScgOiAnK0hcdTIwODIgICtTQUxUUyc7XG4gICAgICAgICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy5wcm9iZS54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzIsIHRoaXMucHJvYmUueSAtIDM0LCB0YWcsICcjMDBmNWVlJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBBcHBseSBUaGVybWFsIFR1cmJ1bGVuY2UgZ3VzdCBpZiBhY3RpdmVcbiAgICAgICAgaWYgKHZlbnQuc3VyZ2VBY3RpdmUgPiAwKSB7XG4gICAgICAgICAgY29uc3QgcHVzaEZvcmNlID0gMzkwO1xuICAgICAgICAgIHRoaXMucHJvYmUudnggKz0gTWF0aC5jb3ModmVudC5zdXJnZUFuZ2xlKSAqIHB1c2hGb3JjZSAqIGR0O1xuICAgICAgICAgIHRoaXMucHJvYmUudnkgKz0gTWF0aC5zaW4odmVudC5zdXJnZUFuZ2xlKSAqIHB1c2hGb3JjZSAqIGR0O1xuICAgICAgICAgIHRoaXMuc2VydmljZXM/LmF1ZGlvLnBsYXlUdXJidWxlbmNlKCk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyRGlzY292ZXJ5KCd0aGVybWFsX3R1cmJ1bGVuY2UnKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRyaWdnZXIgZWR1Y2F0aW9uYWwgZGlzY292ZXJpZXMgJiB0dXRvcmlhbCBwcm9ncmVzc2lvblxuICAgICAgICB0aGlzLnRyaWdnZXJEaXNjb3ZlcnkoJ21hc3Nfc3BlY3Ryb21ldGVyJyk7XG4gICAgICAgIGlmICh0aGlzLnByb2dyZXNzLmgyUGVyY2VudCA+PSAyNSkgdGhpcy50cmlnZ2VyRGlzY292ZXJ5KCdtb2xlY3VsYXJfaDInKTtcbiAgICAgICAgaWYgKHRoaXMucHJvZ3Jlc3MuZVJpbmdQZXJjZW50ID49IDQwKSB0aGlzLnRyaWdnZXJEaXNjb3ZlcnkoJ3NhdHVybl9lcmluZycpO1xuXG4gICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiB0aGlzLnByb2dyZXNzLmgyUGVyY2VudCA+PSAxMikge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgICAgICB0aGlzLnNlcnZpY2VzPy5odWQudXBkYXRlVHV0b3JpYWwoMyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTbGlnaHQgcGFzc2l2ZSBodWxsIHNlbGYtcmVwYWlyIHdoZW4gY3J1aXNpbmcgc2FmZWx5IG91dHNpZGUgcGx1bWVzIHdpdGggZ29vZCBlbmVyZ3lcbiAgICBpZiAoIWluc2lkZUFueVBsdW1lICYmIHRoaXMucHJvYmUuZW5lcmd5ID4gNjAgJiYgdGhpcy5wcm9iZS5odWxsIDwgMTAwICYmIHRoaXMucHJvYmUuaHVsbCA+IDApIHtcbiAgICAgIHRoaXMucHJvYmUuaHVsbCA9IE1hdGgubWluKDEwMCwgdGhpcy5wcm9iZS5odWxsICsgMS4yICogZHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TaWxpY2FDcnlzdGFsKHZlbnQ6IFZlbnRSdW50aW1lKTogdm9pZCB7XG4gICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHNwZWVkID0gNTggKyBNYXRoLnJhbmRvbSgpICogNTg7XG4gICAgY29uc3QgeCA9IHZlbnQuZGVmLnggKyBNYXRoLmNvcyhhbmcpICogMjg7XG4gICAgY29uc3QgeSA9IHZlbnQuZGVmLnkgKyBNYXRoLnNpbihhbmcpICogMjg7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgJ3NpbGljYV9jcnlzdGFsJykuc2V0U2NhbGUoMC4yMSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5jcnlzdGFscy5wdXNoKHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGVlZCxcbiAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BlZWQsXG4gICAgICByb3RTcGVlZDogKE1hdGgucmFuZG9tKCkgPCAwLjUgPyAtMSA6IDEpICogKDEuMiArIE1hdGgucmFuZG9tKCkgKiAxLjQpLFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDQuOCArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICBnbGludFBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICByYWRpdXM6IDIyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDcnlzdGFscyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY3J5c3RhbHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNyeXN0YWxzW2ldO1xuICAgICAgYy5saWZlICs9IGR0O1xuICAgICAgYy5nbGludFBoYXNlICs9IGR0ICogNy41O1xuICAgICAgYy54ICs9IGMudnggKiBkdDtcbiAgICAgIGMueSArPSBjLnZ5ICogZHQ7XG4gICAgICBjLnNwcml0ZS5zZXRQb3NpdGlvbihjLngsIGMueSk7XG4gICAgICBjLnNwcml0ZS5zZXRSb3RhdGlvbihjLnNwcml0ZS5yb3RhdGlvbiArIGMucm90U3BlZWQgKiBkdCk7XG5cbiAgICAgIC8vIEZhZGUgb3V0IG5lYXIgZW5kIG9mIGRyaWZ0XG4gICAgICBjb25zdCByZW1haW4gPSBjLm1heExpZmUgLSBjLmxpZmU7XG4gICAgICBpZiAocmVtYWluIDwgMC44KSB7XG4gICAgICAgIGMuc3ByaXRlLnNldEFscGhhKE1hdGgubWF4KDAsIHJlbWFpbiAvIDAuOCkpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSwgYy54LCBjLnkpO1xuICAgICAgaWYgKGQgPCAxNjUpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyRGlzY292ZXJ5KCdzaWxpY2FfY3J5c3RhbHMnKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29sbGlzaW9uIGNoZWNrIGFnYWluc3QgcHJvYmUgY29yZSBib2R5XG4gICAgICBpZiAoZCA8IGMucmFkaXVzICsgMjIgJiYgdGhpcy5wcm9iZS5pbnZ1bG5UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucHJvYmUuaHVsbCA9IE1hdGgubWF4KDAsIHRoaXMucHJvYmUuaHVsbCAtIDE4KTtcbiAgICAgICAgdGhpcy5wcm9iZS5pbnZ1bG5UaW1lciA9IDEuMDU7XG5cbiAgICAgICAgLy8gS25vY2tiYWNrXG4gICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIodGhpcy5wcm9iZS55IC0gYy55LCB0aGlzLnByb2JlLnggLSBjLngpO1xuICAgICAgICB0aGlzLnByb2JlLnZ4ID0gTWF0aC5jb3MoYW5nKSAqIDI2MDtcbiAgICAgICAgdGhpcy5wcm9iZS52eSA9IE1hdGguc2luKGFuZykgKiAyNjA7XG5cbiAgICAgICAgdGhpcy5zZXJ2aWNlcz8uYXVkaW8ucGxheUNyeXN0YWxIaXQoKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyU2hha2UoMC4yOCwgMTApO1xuICAgICAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZShbMjAsIDMwLCAyMF0pO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGhhc2VyIDQgZmlsbCB0aW50IGZsYXNoIChuZXZlciBzZXRUaW50RmlsbClcbiAgICAgICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRUaW50KDB4ZmY1ZTczKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTUwLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMucHJvYmVTcHJpdGUgJiYgdGhpcy5wcm9iZVNwcml0ZS5hY3RpdmUpIHtcbiAgICAgICAgICAgIHRoaXMucHJvYmVTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSAtIDQwLCAnU0lMSUNBIElNUEFDVCEgLTE4JSBIVUxMJywgJyNmZjVlNzMnKTtcblxuICAgICAgICBjLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY3J5c3RhbHMuc3BsaWNlKGksIDEpO1xuXG4gICAgICAgIGlmICh0aGlzLnByb2JlLmh1bGwgPD0gMCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlTWlzc2lvbkVuZChmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChjLmxpZmUgPj0gYy5tYXhMaWZlKSB7XG4gICAgICAgIGMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jcnlzdGFscy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNb3Rlc0FuZFNob2Nrd2F2ZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLm1vdGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5tb3Rlc1tpXTtcbiAgICAgIG0ubGlmZSArPSBkdDtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0ubGlmZSA+PSBtLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5tb3Rlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMuc2hvY2t3YXZlc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IChyLm1heFJhZGl1cyAtIHIucmFkaXVzKSAqIE1hdGgubWluKDEsIGR0ICogNi41KSArIDk1ICogZHQ7XG4gICAgICByLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHIucmFkaXVzIC8gci5tYXhSYWRpdXMpO1xuICAgICAgaWYgKHIucmFkaXVzID49IHIubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYWxsb3V0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGYgPSB0aGlzLmNhbGxvdXRzW2ldO1xuICAgICAgZi5saWZlICs9IGR0O1xuICAgICAgZi50ZXh0LnkgKz0gZi52eSAqIGR0O1xuICAgICAgZi50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSBmLmxpZmUgLyBmLm1heExpZmUpKTtcbiAgICAgIGlmIChmLmxpZmUgPj0gZi5tYXhMaWZlKSB7XG4gICAgICAgIGYudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSGFiaXRhYmlsaXR5U2NvcmUoKTogdm9pZCB7XG4gICAgY29uc3QgYW5vbVJhdGlvID0gdGhpcy5wcm9ncmVzcy5hbm9tYWxpZXNNYXBwZWQgLyB0aGlzLnByb2dyZXNzLnRvdGFsQW5vbWFsaWVzO1xuICAgIGNvbnN0IGgyUmF0aW8gPSB0aGlzLnByb2dyZXNzLmgyUGVyY2VudCAvIDEwMDtcbiAgICBjb25zdCBzYWx0UmF0aW8gPSB0aGlzLnByb2dyZXNzLnNhbHRzUGVyY2VudCAvIDEwMDtcbiAgICBjb25zdCBlcmluZ1JhdGlvID0gdGhpcy5wcm9ncmVzcy5lUmluZ1BlcmNlbnQgLyAxMDA7XG4gICAgdGhpcy5wcm9ncmVzcy5oYWJpdGFiaWxpdHlJbmRleCA9IE1hdGgucm91bmQoXG4gICAgICAoKGFub21SYXRpbyArIGgyUmF0aW8gKyBzYWx0UmF0aW8gKyBlcmluZ1JhdGlvKSAvIDQpICogMTAwLFxuICAgICk7XG5cbiAgICBpZiAoXG4gICAgICAhdGhpcy52aWN0b3J5U2hvd24gJiZcbiAgICAgIHRoaXMucHJvZ3Jlc3MuYW5vbWFsaWVzTWFwcGVkID49IHRoaXMucHJvZ3Jlc3MudG90YWxBbm9tYWxpZXMgJiZcbiAgICAgIHRoaXMucHJvZ3Jlc3MuaDJQZXJjZW50ID49IDEwMCAmJlxuICAgICAgdGhpcy5wcm9ncmVzcy5zYWx0c1BlcmNlbnQgPj0gMTAwICYmXG4gICAgICB0aGlzLnByb2dyZXNzLmVSaW5nUGVyY2VudCA+PSAxMDBcbiAgICApIHtcbiAgICAgIHRoaXMudmljdG9yeVNob3duID0gdHJ1ZTtcbiAgICAgIHRoaXMuaGFuZGxlTWlzc2lvbkVuZCh0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU1pc3Npb25FbmQodmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gdmljdG9yeSA/ICd2aWN0b3J5JyA6ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIGNvbnN0IGZpbmFsU2NvcmUgPSBNYXRoLnJvdW5kKHRoaXMucHJvZ3Jlc3Muc2NvcmUgKyAodmljdG9yeSA/IDUwMCA6IDApKTtcbiAgICB0aGlzLnByb2dyZXNzLnNjb3JlID0gZmluYWxTY29yZTtcblxuICAgIGlmICh2aWN0b3J5KSB7XG4gICAgICB0aGlzLnNlcnZpY2VzPy5hdWRpby5wbGF5TWlzc2lvbkNvbXBsZXRlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5zZXJ2aWNlcz8uc2F2ZS5yZWNvcmRNaXNzaW9uUmVzdWx0KGZpbmFsU2NvcmUsIHZpY3RvcnkpLnRoZW4oKCkgPT4ge1xuICAgICAgY29uc3QgYmVzdCA9IHRoaXMuc2VydmljZXMuc2F2ZS5nZXREYXRhKCkuYmVzdFNjb3JlO1xuICAgICAgdGhpcy5zZXJ2aWNlcy5odWQuc2V0QmVzdFNjb3JlKGJlc3QsIHRoaXMuc2VydmljZXMuc2F2ZS5nZXREYXRhKCkubWlzc2lvbnNDb21wbGV0ZWQpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYmVzdE5vdyA9IE1hdGgubWF4KGZpbmFsU2NvcmUsIHRoaXMuc2VydmljZXM/LnNhdmUuZ2V0RGF0YSgpLmJlc3RTY29yZSA/PyAwKTtcbiAgICB0aGlzLnNlcnZpY2VzPy5odWQuc2hvd0VuZE1vZGFsKHZpY3RvcnksIHRoaXMucHJvZ3Jlc3MsIGJlc3ROb3cpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRGlzY292ZXJ5KHRvcGljSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRpc2NvdmVyZWRUaGlzUnVuLmhhcyh0b3BpY0lkKSkgcmV0dXJuO1xuICAgIGNvbnN0IHRvcGljID0gRElTQ09WRVJZX1RPUElDU1t0b3BpY0lkXTtcbiAgICBpZiAoIXRvcGljKSByZXR1cm47XG5cbiAgICB0aGlzLmRpc2NvdmVyZWRUaGlzUnVuLmFkZCh0b3BpY0lkKTtcbiAgICB0aGlzLnNlcnZpY2VzPy5zYXZlLnJlY29yZERpc2NvdmVyeSh0b3BpY0lkKTtcblxuICAgIC8vIFBhdXNlIGdlbnRseSBhbmQgc2hvdyBLLTEyIGV4cGxhbmF0aW9uIGRpYWxvZ3VlXG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMucG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB0aGlzLnNlcnZpY2VzPy5odWQuc2hvd0Rpc2NvdmVyeSh0b3BpYyk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTaGFrZShkdXJhdGlvbjogbnVtYmVyLCBpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU2hha2VUaW1lciA9IE1hdGgubWF4KHRoaXMuc2NyZWVuU2hha2VUaW1lciwgZHVyYXRpb24pO1xuICAgIHRoaXMuc2NyZWVuU2hha2VJbnRlbnNpdHkgPSBNYXRoLm1heCh0aGlzLnNjcmVlblNoYWtlSW50ZW5zaXR5LCBpbnRlbnNpdHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhbGxvdXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNhbGxvdXRzLmxlbmd0aCA+IDE0KSB7XG4gICAgICBjb25zdCBvbGRlc3QgPSB0aGlzLmNhbGxvdXRzLnNoaWZ0KCk7XG4gICAgICBvbGRlc3Q/LnRleHQuZGVzdHJveSgpO1xuICAgIH1cbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQxYzMwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goeyB0ZXh0OiB0LCB2eTogLTM0LCBsaWZlOiAwLCBtYXhMaWZlOiAxLjI1IH0pO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBWRUNUT1IgVkZYICYgTUlOSU1BUCBSRU5ERVJJTkcgLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pY1dvcmxkRngoKTogdm9pZCB7XG4gICAgY29uc3QgcGcgPSB0aGlzLnBsdW1lR2Z4O1xuICAgIHBnLmNsZWFyKCk7XG5cbiAgICAvLyAxLiBCaWxsb3dpbmcgZ2xvd2luZyB0dXJxdW9pc2UgcGx1bWUgY2Fub3BpZXMgJiB0dXJidWxlbmNlIHdpbmQgcmliYm9uc1xuICAgIGZvciAoY29uc3QgdmVudCBvZiB0aGlzLnZlbnRzKSB7XG4gICAgICBjb25zdCByID0gdmVudC5kZWYucGx1bWVSYWRpdXMgKiAoMC45NCArIE1hdGguc2luKHZlbnQucGx1bWVQdWxzZVBoYXNlKSAqIDAuMDYpO1xuICAgICAgcGcuZmlsbFN0eWxlKDB4MDBlNWRmLCAwLjEzKTtcbiAgICAgIHBnLmZpbGxDaXJjbGUodmVudC5kZWYueCwgdmVudC5kZWYueSwgcik7XG4gICAgICBwZy5maWxsU3R5bGUoMHg0YmY5ZmYsIDAuMTYpO1xuICAgICAgcGcuZmlsbENpcmNsZSh2ZW50LmRlZi54LCB2ZW50LmRlZi55LCByICogMC42NSk7XG4gICAgICBwZy5saW5lU3R5bGUoMiwgMHgwMGU1ZGYsIDAuNDIpO1xuICAgICAgcGcuc3Ryb2tlQ2lyY2xlKHZlbnQuZGVmLngsIHZlbnQuZGVmLnksIHIpO1xuXG4gICAgICAvLyBUdXJidWxlbmNlIHN1cmdlIHRlbGVncmFwaCByaWJib25zXG4gICAgICBpZiAodmVudC5zdXJnZUFjdGl2ZSA+IDApIHtcbiAgICAgICAgcGcubGluZVN0eWxlKDMsIDB4MDBmZmZmLCAwLjY1KTtcbiAgICAgICAgZm9yIChsZXQgayA9IC0xOyBrIDw9IDE7IGsrKykge1xuICAgICAgICAgIGNvbnN0IG9mZnNldCA9IGsgKiAzNDtcbiAgICAgICAgICBjb25zdCBwZXJwID0gdmVudC5zdXJnZUFuZ2xlICsgTWF0aC5QSSAvIDI7XG4gICAgICAgICAgY29uc3Qgc3ggPSB2ZW50LmRlZi54ICsgTWF0aC5jb3MocGVycCkgKiBvZmZzZXQ7XG4gICAgICAgICAgY29uc3Qgc3kgPSB2ZW50LmRlZi55ICsgTWF0aC5zaW4ocGVycCkgKiBvZmZzZXQ7XG4gICAgICAgICAgY29uc3QgZXggPSBzeCArIE1hdGguY29zKHZlbnQuc3VyZ2VBbmdsZSkgKiAociAqIDAuODUpO1xuICAgICAgICAgIGNvbnN0IGV5ID0gc3kgKyBNYXRoLnNpbih2ZW50LnN1cmdlQW5nbGUpICogKHIgKiAwLjg1KTtcbiAgICAgICAgICBwZy5saW5lQmV0d2VlbihzeCwgc3ksIGV4LCBleSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQbHVtZSBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCBhID0gbS5hbHBoYSAqICgxIC0gbS5saWZlIC8gbS5tYXhMaWZlKTtcbiAgICAgIHBnLmZpbGxTdHlsZShtLmNvbG9yLCBhKTtcbiAgICAgIHBnLmZpbGxDaXJjbGUobS54LCBtLnksIG0uc2l6ZSk7XG4gICAgfVxuXG4gICAgLy8gMi4gRm9yZWdyb3VuZCBWRlg6IFRoZXJtYWwgYW5vbWFseSBzY2FuIGFyY3MsIHNwZWN0cm9tZXRlciBjb25lLCBjcnlzdGFsIGdsaW50cywgc2hvY2t3YXZlc1xuICAgIGNvbnN0IGZ4ID0gdGhpcy53b3JsZEZ4R2Z4O1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICAvLyBBbm9tYWx5IHNjYW4gcmluZ3MgJiBwcm9ncmVzcyBhcmNzXG4gICAgZm9yIChjb25zdCBhbiBvZiB0aGlzLmFub21hbGllcykge1xuICAgICAgaWYgKCFhbi5tYXBwZWQpIHtcbiAgICAgICAgY29uc3QgcmluZ1IgPSA1NCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuNCkgKiA1O1xuICAgICAgICBmeC5saW5lU3R5bGUoMi41LCAweGZmY2E1NywgMC43KTtcbiAgICAgICAgZnguc3Ryb2tlQ2lyY2xlKGFuLmRlZi54LCBhbi5kZWYueSwgcmluZ1IpO1xuXG4gICAgICAgIGlmIChhbi5wcm9ncmVzcyA+IDApIHtcbiAgICAgICAgICBmeC5saW5lU3R5bGUoNSwgMHgwMGY1ZWUsIDAuOTUpO1xuICAgICAgICAgIGZ4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGZ4LmFyYyhcbiAgICAgICAgICAgIGFuLmRlZi54LFxuICAgICAgICAgICAgYW4uZGVmLnksXG4gICAgICAgICAgICA2NCxcbiAgICAgICAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgICAgICAgIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogYW4ucHJvZ3Jlc3MsXG4gICAgICAgICAgICBmYWxzZSxcbiAgICAgICAgICApO1xuICAgICAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZngubGluZVN0eWxlKDIsIDB4MDBlNWRmLCAwLjQ1KTtcbiAgICAgICAgZnguc3Ryb2tlQ2lyY2xlKGFuLmRlZi54LCBhbi5kZWYueSwgNDgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNpbGljYSBjcnlzdGFsIGRpYW1vbmQgc3BhcmtsZSBnbGludHMgKHZpc3VhbCBjdWUgc28gcGxheWVycyBzcG90IGhhemFyZHMgY2xlYXJseSEpXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3J5c3RhbHMpIHtcbiAgICAgIGNvbnN0IHNwYXJrbGUgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihjLmdsaW50UGhhc2UpO1xuICAgICAgaWYgKHNwYXJrbGUgPiAwLjI1KSB7XG4gICAgICAgIGNvbnN0IGxlbiA9IDEwICsgc3BhcmtsZSAqIDE0O1xuICAgICAgICBmeC5saW5lU3R5bGUoMi4yLCAweGZmZmZmZiwgMC44NSAqIHNwYXJrbGUpO1xuICAgICAgICBmeC5saW5lQmV0d2VlbihjLnggLSBsZW4sIGMueSwgYy54ICsgbGVuLCBjLnkpO1xuICAgICAgICBmeC5saW5lQmV0d2VlbihjLngsIGMueSAtIGxlbiwgYy54LCBjLnkgKyBsZW4pO1xuICAgICAgICBmeC5saW5lU3R5bGUoMS41LCAweDVmZmJmMSwgMC43ICogc3BhcmtsZSk7XG4gICAgICAgIGZ4LmxpbmVCZXR3ZWVuKGMueCAtIGxlbiAqIDAuNiwgYy55IC0gbGVuICogMC42LCBjLnggKyBsZW4gKiAwLjYsIGMueSArIGxlbiAqIDAuNik7XG4gICAgICAgIGZ4LmxpbmVCZXR3ZWVuKGMueCAtIGxlbiAqIDAuNiwgYy55ICsgbGVuICogMC42LCBjLnggKyBsZW4gKiAwLjYsIGMueSAtIGxlbiAqIDAuNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTWFzcyBTcGVjdHJvbWV0ZXIgaW50YWtlIGNvbmUgaW4gZnJvbnQgb2YgcHJvYmVcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgY29uZUxlbiA9IHRoaXMucHJvYmUuc3BlY3Ryb21ldGVySGlnaCA/IDEwNSA6IDYyO1xuICAgICAgY29uc3QgY29uZVNwcmVhZCA9IHRoaXMucHJvYmUuc3BlY3Ryb21ldGVySGlnaCA/IDAuNDggOiAwLjM7XG4gICAgICBjb25zdCB0aXBYID0gdGhpcy5wcm9iZS54ICsgTWF0aC5jb3ModGhpcy5wcm9iZS5hbmdsZSkgKiAyNjtcbiAgICAgIGNvbnN0IHRpcFkgPSB0aGlzLnByb2JlLnkgKyBNYXRoLnNpbih0aGlzLnByb2JlLmFuZ2xlKSAqIDI2O1xuICAgICAgY29uc3QgbGVmdFggPSB0aXBYICsgTWF0aC5jb3ModGhpcy5wcm9iZS5hbmdsZSAtIGNvbmVTcHJlYWQpICogY29uZUxlbjtcbiAgICAgIGNvbnN0IGxlZnRZID0gdGlwWSArIE1hdGguc2luKHRoaXMucHJvYmUuYW5nbGUgLSBjb25lU3ByZWFkKSAqIGNvbmVMZW47XG4gICAgICBjb25zdCByaWdodFggPSB0aXBYICsgTWF0aC5jb3ModGhpcy5wcm9iZS5hbmdsZSArIGNvbmVTcHJlYWQpICogY29uZUxlbjtcbiAgICAgIGNvbnN0IHJpZ2h0WSA9IHRpcFkgKyBNYXRoLnNpbih0aGlzLnByb2JlLmFuZ2xlICsgY29uZVNwcmVhZCkgKiBjb25lTGVuO1xuXG4gICAgICBmeC5maWxsU3R5bGUoMHgwMGY1ZWUsIHRoaXMucHJvYmUuc3BlY3Ryb21ldGVySGlnaCA/IDAuMjQgOiAwLjExKTtcbiAgICAgIGZ4LmZpbGxUcmlhbmdsZSh0aXBYLCB0aXBZLCBsZWZ0WCwgbGVmdFksIHJpZ2h0WCwgcmlnaHRZKTtcbiAgICAgIGZ4LmxpbmVTdHlsZSh0aGlzLnByb2JlLnNwZWN0cm9tZXRlckhpZ2ggPyAyLjUgOiAxLjUsIDB4N2FmZmZiLCB0aGlzLnByb2JlLnNwZWN0cm9tZXRlckhpZ2ggPyAwLjc4IDogMC4zOCk7XG4gICAgICBmeC5saW5lQmV0d2Vlbih0aXBYLCB0aXBZLCBsZWZ0WCwgbGVmdFkpO1xuICAgICAgZngubGluZUJldHdlZW4odGlwWCwgdGlwWSwgcmlnaHRYLCByaWdodFkpO1xuXG4gICAgICAvLyBEcmFnIHdheXBvaW50IHJpbmcgd2hlbiBzdGVlcmluZyBieSB0b3VjaC9tb3VzZVxuICAgICAgaWYgKHRoaXMucG9pbnRlckRvd24pIHtcbiAgICAgICAgZngubGluZVN0eWxlKDIsIDB4MDBlNWRmLCAwLjcpO1xuICAgICAgICBmeC5zdHJva2VDaXJjbGUodGhpcy5wb2ludGVyV29ybGRYLCB0aGlzLnBvaW50ZXJXb3JsZFksIDE2ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogOCkgKiAzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaG9ja3dhdmVzIChPdmVybG9hZCBWZW50ICYgQW5vbWFseSBNYXBwZWQgcHVsc2VzKVxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNob2Nrd2F2ZXMpIHtcbiAgICAgIGZ4LmxpbmVTdHlsZSg0LCByLmNvbG9yLCByLmFscGhhKTtcbiAgICAgIGZ4LnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgICAgZnguZmlsbFN0eWxlKHIuY29sb3IsIHIuYWxwaGEgKiAwLjE0KTtcbiAgICAgIGZ4LmZpbGxDaXJjbGUoci54LCByLnksIHIucmFkaXVzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1pbmltYXBBbmRQb2ludGVycygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5odWRDYW52YXNHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCB2aWV3VyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3Qgdmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIDEuIERpcmVjdGlvbmFsIGd1aWRlIGFycm93IHRvd2FyZCBuZWFyZXN0IHVubWFwcGVkIGFub21hbHkgKG9yIHBsdW1lIGluIHR1dG9yaWFsIHN0ZXAgMilcbiAgICBsZXQgdGFyZ2V0WDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IHRhcmdldFk6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgIGxldCB0YXJnZXRDb2xvciA9IDB4ZmZjYTU3O1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICBjb25zdCB2ZW50ID0gdGhpcy52ZW50c1swXTtcbiAgICAgIHRhcmdldFggPSB2ZW50LmRlZi54O1xuICAgICAgdGFyZ2V0WSA9IHZlbnQuZGVmLnk7XG4gICAgICB0YXJnZXRDb2xvciA9IDB4MDBmNWVlO1xuICAgIH0gZWxzZSB7XG4gICAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICAgIGZvciAoY29uc3QgYW4gb2YgdGhpcy5hbm9tYWxpZXMpIHtcbiAgICAgICAgaWYgKGFuLm1hcHBlZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucHJvYmUueCwgdGhpcy5wcm9iZS55LCBhbi5kZWYueCwgYW4uZGVmLnkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIHRhcmdldFggPSBhbi5kZWYueDtcbiAgICAgICAgICB0YXJnZXRZID0gYW4uZGVmLnk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGFyZ2V0WCAhPT0gbnVsbCAmJiB0YXJnZXRZICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSwgdGFyZ2V0WCwgdGFyZ2V0WSk7XG4gICAgICBpZiAoZGlzdCA+IDI2MCkge1xuICAgICAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHRhcmdldFkgLSB0aGlzLnByb2JlLnksIHRhcmdldFggLSB0aGlzLnByb2JlLngpO1xuICAgICAgICBjb25zdCBvcmJpdFIgPSBNYXRoLm1pbih2aWV3Vywgdmlld0gpICogMC4yODtcbiAgICAgICAgY29uc3QgY3ggPSB2aWV3VyAvIDIgKyBNYXRoLmNvcyhhbmcpICogb3JiaXRSO1xuICAgICAgICBjb25zdCBjeSA9IHZpZXdIIC8gMiArIE1hdGguc2luKGFuZykgKiBvcmJpdFI7XG4gICAgICAgIGNvbnN0IHRpcFggPSBjeCArIE1hdGguY29zKGFuZykgKiAxNDtcbiAgICAgICAgY29uc3QgdGlwWSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqIDE0O1xuICAgICAgICBjb25zdCBsWCA9IGN4ICsgTWF0aC5jb3MoYW5nICsgMi40KSAqIDEwO1xuICAgICAgICBjb25zdCBsWSA9IGN5ICsgTWF0aC5zaW4oYW5nICsgMi40KSAqIDEwO1xuICAgICAgICBjb25zdCByWCA9IGN4ICsgTWF0aC5jb3MoYW5nIC0gMi40KSAqIDEwO1xuICAgICAgICBjb25zdCByWSA9IGN5ICsgTWF0aC5zaW4oYW5nIC0gMi40KSAqIDEwO1xuICAgICAgICBnLmZpbGxTdHlsZSh0YXJnZXRDb2xvciwgMC45Mik7XG4gICAgICAgIGcuZmlsbFRyaWFuZ2xlKHRpcFgsIHRpcFksIGxYLCBsWSwgclgsIHJZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDb21wYWN0IFNvdXRoLVBvbGUgVmVjdG9yIE1pbmltYXAgKGJvdHRvbS1sZWZ0IG9uIGRlc2t0b3AsIGhpZGRlbiBvbiB2ZXJ5IG5hcnJvdyBwb3J0cmFpdCBwaG9uZXMgdG8ga2VlcCBjbGVhbilcbiAgICBpZiAodmlld1cgPj0gNTQwICYmIHZpZXdIID49IDQyMCkge1xuICAgICAgY29uc3QgbWFwVyA9IDE0ODtcbiAgICAgIGNvbnN0IG1hcEggPSAxMTA7XG4gICAgICBjb25zdCBteCA9IDE2O1xuICAgICAgY29uc3QgbXkgPSB2aWV3SCAtIG1hcEggLSA5ODtcblxuICAgICAgZy5maWxsU3R5bGUoMHgwNzE5MmMsIDAuOCk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChteCwgbXksIG1hcFcsIG1hcEgsIDEwKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHgwMGU1ZGYsIDAuNTUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChteCwgbXksIG1hcFcsIG1hcEgsIDEwKTtcblxuICAgICAgLy8gU3RyaXBlcyBvbiBtaW5pbWFwXG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDAwZDhkZiwgMC41NSk7XG4gICAgICBmb3IgKGNvbnN0IHN0cmlwZSBvZiBUSUdFUl9TVFJJUEVTKSB7XG4gICAgICAgIGNvbnN0IHAwID0gc3RyaXBlLnBvaW50c1swXTtcbiAgICAgICAgY29uc3QgcExhc3QgPSBzdHJpcGUucG9pbnRzW3N0cmlwZS5wb2ludHMubGVuZ3RoIC0gMV07XG4gICAgICAgIGcubGluZUJldHdlZW4oXG4gICAgICAgICAgbXggKyAocDAueCAvIFdPUkxEX1dJRFRIKSAqIG1hcFcsXG4gICAgICAgICAgbXkgKyAocDAueSAvIFdPUkxEX0hFSUdIVCkgKiBtYXBILFxuICAgICAgICAgIG14ICsgKHBMYXN0LnggLyBXT1JMRF9XSURUSCkgKiBtYXBXLFxuICAgICAgICAgIG15ICsgKHBMYXN0LnkgLyBXT1JMRF9IRUlHSFQpICogbWFwSCxcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgLy8gQW5vbWFsaWVzIG9uIG1pbmltYXBcbiAgICAgIGZvciAoY29uc3QgYW4gb2YgdGhpcy5hbm9tYWxpZXMpIHtcbiAgICAgICAgY29uc3QgYXggPSBteCArIChhbi5kZWYueCAvIFdPUkxEX1dJRFRIKSAqIG1hcFc7XG4gICAgICAgIGNvbnN0IGF5ID0gbXkgKyAoYW4uZGVmLnkgLyBXT1JMRF9IRUlHSFQpICogbWFwSDtcbiAgICAgICAgZy5maWxsU3R5bGUoYW4ubWFwcGVkID8gMHgwMGY1ZWUgOiAweGZmY2E1NywgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShheCwgYXksIGFuLm1hcHBlZCA/IDIuNSA6IDMuNSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFByb2JlIGRvdCBvbiBtaW5pbWFwXG4gICAgICBjb25zdCBweCA9IG14ICsgKHRoaXMucHJvYmUueCAvIFdPUkxEX1dJRFRIKSAqIG1hcFc7XG4gICAgICBjb25zdCBweSA9IG15ICsgKHRoaXMucHJvYmUueSAvIFdPUkxEX0hFSUdIVCkgKiBtYXBIO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgNCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MDBmNWVlLCAxKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHB4LCBweSwgNik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBDcnlvVmVudERlZixcbiAgRGlzY292ZXJ5VG9waWMsXG4gIFRoZXJtYWxBbm9tYWx5RGVmLFxuICBUaWdlclN0cmlwZURlZixcbiAgVHV0b3JpYWxTdGVwRGVmLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XSURUSCA9IDI0MDA7XG5leHBvcnQgY29uc3QgV09STERfSEVJR0hUID0gMTgwMDtcblxuZXhwb3J0IGNvbnN0IFBST0JFX1NUQVJUID0geyB4OiAxMDkwLCB5OiAxMjkwIH07XG5cbi8qKlxuICogRm91ciByZWFsIHNvdXRoLXBvbGFyIFwiVGlnZXIgU3RyaXBlXCIgdGVjdG9uaWMgZnJhY3R1cmVzIG9uIEVuY2VsYWR1cy5cbiAqL1xuZXhwb3J0IGNvbnN0IFRJR0VSX1NUUklQRVM6IFRpZ2VyU3RyaXBlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2FsZXhhbmRyaWEnLFxuICAgIG5hbWU6ICdBbGV4YW5kcmlhIFN1bGN1cycsXG4gICAgc3VidGl0bGU6ICdXZXN0ZXJuIFRpZGFsIEZyYWN0dXJlJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMzQwLCB5OiAxMjgwIH0sXG4gICAgICB7IHg6IDUyMCwgeTogMTAyMCB9LFxuICAgICAgeyB4OiA3MDAsIHk6IDc0MCB9LFxuICAgICAgeyB4OiA4OTAsIHk6IDQyMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhaXJvJyxcbiAgICBuYW1lOiAnQ2Fpcm8gU3VsY3VzJyxcbiAgICBzdWJ0aXRsZTogJ0NlbnRyYWwtV2VzdCBQbHVtZSBDb3JyaWRvcicsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDcyMCwgeTogMTQ2MCB9LFxuICAgICAgeyB4OiA5MzAsIHk6IDExNTAgfSxcbiAgICAgIHsgeDogMTE0MCwgeTogODIwIH0sXG4gICAgICB7IHg6IDEzMjAsIHk6IDQ2MCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhZ2hkYWQnLFxuICAgIG5hbWU6ICdCYWdoZGFkIFN1bGN1cycsXG4gICAgc3VidGl0bGU6ICdIaWdoLUZsdXggSHlkcm90aGVybWFsIFJpZnQnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAxMTYwLCB5OiAxNTIwIH0sXG4gICAgICB7IHg6IDEzODAsIHk6IDExOTAgfSxcbiAgICAgIHsgeDogMTU4MCwgeTogODYwIH0sXG4gICAgICB7IHg6IDE3NjAsIHk6IDQ3MCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RhbWFzY3VzJyxcbiAgICBuYW1lOiAnRGFtYXNjdXMgU3VsY3VzJyxcbiAgICBzdWJ0aXRsZTogJ0Vhc3Rlcm4gQ3J5b3ZvbGNhbmljIFRyZW5jaCcsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDE1ODAsIHk6IDE0NjAgfSxcbiAgICAgIHsgeDogMTc5MCwgeTogMTE0MCB9LFxuICAgICAgeyB4OiAxOTgwLCB5OiA4MjAgfSxcbiAgICAgIHsgeDogMjEyMCwgeTogNTEwIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbi8qKlxuICogOCBUaGVybWFsIEFub21hbHkgTm9kZXMgcGxhY2VkIGFsb25nIHRoZSA0IFRpZ2VyIFN0cmlwZXMuXG4gKiBUaGUgZmlyc3Qgbm9kZSAoQ2Fpcm8gU291dGgpIGlzIHJpZ2h0IG5lYXIgdGhlIHByb2JlIHN0YXJ0IGZvciBzbW9vdGggb25ib2FyZGluZy5cbiAqL1xuZXhwb3J0IGNvbnN0IFRIRVJNQUxfQU5PTUFMSUVTOiBUaGVybWFsQW5vbWFseURlZltdID0gW1xuICB7IGlkOiAnYW5fY2Fpcm9fcycsIHN0cmlwZUlkOiAnY2Fpcm8nLCBuYW1lOiAnQ2Fpcm8gU291dGggSG90c3BvdCcsIHg6IDk1NSwgeTogMTExMCwgdGVtcEtlbHZpbjogMTg2LCBmbHV4TXc6IDIxMCB9LFxuICB7IGlkOiAnYW5fY2Fpcm9fbicsIHN0cmlwZUlkOiAnY2Fpcm8nLCBuYW1lOiAnQ2Fpcm8gTm9ydGggRmlzc3VyZScsIHg6IDEyNjUsIHk6IDU2NSwgdGVtcEtlbHZpbjogMTkyLCBmbHV4TXc6IDI0NSB9LFxuICB7IGlkOiAnYW5fYmFnaGRhZF9zJywgc3RyaXBlSWQ6ICdiYWdoZGFkJywgbmFtZTogJ0JhZ2hkYWQgRGVlcCBXYXJtdGgnLCB4OiAxMzkwLCB5OiAxMTc1LCB0ZW1wS2VsdmluOiAxOTcsIGZsdXhNdzogMjgwIH0sXG4gIHsgaWQ6ICdhbl9iYWdoZGFkX24nLCBzdHJpcGVJZDogJ2JhZ2hkYWQnLCBuYW1lOiAnQmFnaGRhZCBDcmVzdCBWZW50JywgeDogMTcwMCwgeTogNTkwLCB0ZW1wS2VsdmluOiAxOTQsIGZsdXhNdzogMjYwIH0sXG4gIHsgaWQ6ICdhbl9hbGV4X3MnLCBzdHJpcGVJZDogJ2FsZXhhbmRyaWEnLCBuYW1lOiAnQWxleGFuZHJpYSBJY2UgUmlkZ2UnLCB4OiA1NDAsIHk6IDk5MCwgdGVtcEtlbHZpbjogMTc0LCBmbHV4TXc6IDE2NSB9LFxuICB7IGlkOiAnYW5fYWxleF9uJywgc3RyaXBlSWQ6ICdhbGV4YW5kcmlhJywgbmFtZTogJ0FsZXhhbmRyaWEgTm9ydGggU2VhbScsIHg6IDgzMCwgeTogNTI1LCB0ZW1wS2VsdmluOiAxNzksIGZsdXhNdzogMTg1IH0sXG4gIHsgaWQ6ICdhbl9kYW1hc2N1c19zJywgc3RyaXBlSWQ6ICdkYW1hc2N1cycsIG5hbWU6ICdEYW1hc2N1cyBUaGVybWFsIFRyZW5jaCcsIHg6IDE4MDUsIHk6IDExMjAsIHRlbXBLZWx2aW46IDE4OSwgZmx1eE13OiAyMzAgfSxcbiAgeyBpZDogJ2FuX2RhbWFzY3VzX24nLCBzdHJpcGVJZDogJ2RhbWFzY3VzJywgbmFtZTogJ0RhbWFzY3VzIFBsdW1lIEhlYWQnLCB4OiAyMDY1LCB5OiA2MzUsIHRlbXBLZWx2aW46IDE5NSwgZmx1eE13OiAyNTUgfSxcbl07XG5cbi8qKlxuICogNiBBY3RpdmUgQ3J5b3ZvbGNhbmljIFBsdW1lIFZlbnRzIGVydXB0aW5nIHN1cGVyc29uaWMgd2F0ZXItaWNlLCBIMiwgb3JnYW5pYyBzYWx0cywgYW5kIHNpbGljYSBncmFpbnMuXG4gKi9cbmV4cG9ydCBjb25zdCBDUllPX1ZFTlRTOiBDcnlvVmVudERlZltdID0gW1xuICB7IGlkOiAndl9jYWlyb19taWQnLCBzdHJpcGVJZDogJ2NhaXJvJywgbmFtZTogJ0NhaXJvIEdleXNlciBBbHBoYScsIHg6IDExMTUsIHk6IDg2MCwgcGx1bWVSYWRpdXM6IDE1NSwgaDJSaWNobmVzczogMS4wNSwgc2FsdFJpY2huZXNzOiAxLjAsIHR1cmJ1bGVuY2VQZXJpb2Q6IDYuNSB9LFxuICB7IGlkOiAndl9iYWdoZGFkX21pZCcsIHN0cmlwZUlkOiAnYmFnaGRhZCcsIG5hbWU6ICdCYWdoZGFkIFN1cGVyLVBsdW1lJywgeDogMTU1NSwgeTogOTA1LCBwbHVtZVJhZGl1czogMTcwLCBoMlJpY2huZXNzOiAxLjI1LCBzYWx0UmljaG5lc3M6IDEuMTUsIHR1cmJ1bGVuY2VQZXJpb2Q6IDUuOCB9LFxuICB7IGlkOiAndl9hbGV4X21pZCcsIHN0cmlwZUlkOiAnYWxleGFuZHJpYScsIG5hbWU6ICdBbGV4YW5kcmlhIEZyb3N0IEpldCcsIHg6IDY4NSwgeTogNzYwLCBwbHVtZVJhZGl1czogMTQ1LCBoMlJpY2huZXNzOiAwLjksIHNhbHRSaWNobmVzczogMS4xLCB0dXJidWxlbmNlUGVyaW9kOiA3LjIgfSxcbiAgeyBpZDogJ3ZfZGFtYXNjdXNfbWlkJywgc3RyaXBlSWQ6ICdkYW1hc2N1cycsIG5hbWU6ICdEYW1hc2N1cyBIeWRyby1WZW50JywgeDogMTk0NSwgeTogODcwLCBwbHVtZVJhZGl1czogMTYwLCBoMlJpY2huZXNzOiAxLjE1LCBzYWx0UmljaG5lc3M6IDEuMiwgdHVyYnVsZW5jZVBlcmlvZDogNi4wIH0sXG4gIHsgaWQ6ICd2X2NhaXJvX25vcnRoJywgc3RyaXBlSWQ6ICdjYWlybycsIG5hbWU6ICdDYWlybyBIaWdoIFNwaXJlJywgeDogMTIwNSwgeTogNjk1LCBwbHVtZVJhZGl1czogMTQwLCBoMlJpY2huZXNzOiAxLjAsIHNhbHRSaWNobmVzczogMC45NSwgdHVyYnVsZW5jZVBlcmlvZDogNi44IH0sXG4gIHsgaWQ6ICd2X2JhZ2hkYWRfc291dGgnLCBzdHJpcGVJZDogJ2JhZ2hkYWQnLCBuYW1lOiAnQmFnaGRhZCBSaWZ0IFBsdW1lJywgeDogMTMyMCwgeTogMTQxMCwgcGx1bWVSYWRpdXM6IDE0NSwgaDJSaWNobmVzczogMS4xLCBzYWx0UmljaG5lc3M6IDEuMDUsIHR1cmJ1bGVuY2VQZXJpb2Q6IDYuNCB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnbW92ZScsXG4gICAgZGVza3RvcFRleHQ6ICdVc2UgV0FTRCBvciBBcnJvdyBrZXlzIChvciBkcmFnKSB0byBmbHkgdG93YXJkIHRoZSBnbG93aW5nIGdvbGRlbi10ZWFsIFRpZ2VyIFN0cmlwZSBob3RzcG90LicsXG4gICAgdG91Y2hUZXh0OiAnRHJhZyBhbnl3aGVyZSBvbiB0aGUgaWNlIHRvIHBpbG90IHlvdXIgcHJvYmUgdG93YXJkIHRoZSBnbG93aW5nIFRpZ2VyIFN0cmlwZSBob3RzcG90LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjYW4nLFxuICAgIGRlc2t0b3BUZXh0OiAnSG92ZXIgaW5zaWRlIHRoZSBob3RzcG90IHJpbmcgdG8gbWFwIHRoZSBUaWdlciBTdHJpcGUgaGVhdCBhbm9tYWx5IHdpdGggeW91ciBUaGVybWFsIE1hcHBlci4nLFxuICAgIHRvdWNoVGV4dDogJ0hvbGQgcG9zaXRpb24gaW5zaWRlIHRoZSBob3RzcG90IHJpbmcgdG8gbWFwIHRoZSBUaWdlciBTdHJpcGUgaGVhdCBhbm9tYWx5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BsdW1lJyxcbiAgICBkZXNrdG9wVGV4dDogJ0ZseSBkaXJlY3RseSBpbnRvIGEgZ2xvd2luZyB0dXJxdW9pc2UgcGx1bWUhIFByZXNzIFNoaWZ0L0UgKG9yIHRhcCBTUEVDKSB0byBib29zdCBzYW1wbGluZyBzcGVlZC4nLFxuICAgIHRvdWNoVGV4dDogJ0ZseSBkaXJlY3RseSBpbnRvIGEgZ2xvd2luZyB0dXJxdW9pc2UgcGx1bWUhIFRhcCBTUEVDIHRvIGJvb3N0IE1hc3MgU3BlY3Ryb21ldGVyIHNwZWVkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZlbnQnLFxuICAgIGRlc2t0b3BUZXh0OiAnV2F0Y2ggeW91ciBIZWF0IGdhdWdlISBQcmVzcyBTcGFjZSAob3IgdGFwIFZFTlQpIHRvIHZlbnQgZXhjZXNzIGhlYXQgc2FmZWx5IGFuZCBkb2RnZSBzcGFya2xpbmcgY3J5c3RhbHMuJyxcbiAgICB0b3VjaFRleHQ6ICdXYXRjaCB5b3VyIEhlYXQgZ2F1Z2UhIFRhcCBWRU5UIEhFQVQgdG8gcmVsZWFzZSBleGNlc3MgdGhlcm1hbCBsb2FkIHNhZmVseSBhbmQgZG9kZ2Ugc3BhcmtsaW5nIGNyeXN0YWxzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRElTQ09WRVJZX1RPUElDUzogUmVjb3JkPHN0cmluZywgRGlzY292ZXJ5VG9waWM+ID0ge1xuICB0aWdlcl9zdHJpcGVzOiB7XG4gICAgaWQ6ICd0aWdlcl9zdHJpcGVzJyxcbiAgICBraWNrZXI6ICdHZW9sb2d5ICYgUGxhbmV0YXJ5IEhlYXQnLFxuICAgIHRpdGxlOiAnVGlnZXIgU3RyaXBlcyAmIFRpZGFsIEhlYXRpbmcnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdFbmNlbGFkdXMgaXMgYSB0aW55IDUwMC1rbSBpY2UgbW9vbiB0aGF0IHNob3VsZCBoYXZlIGZyb3plbiBzb2xpZCBiaWxsaW9ucyBvZiB5ZWFycyBhZ28uIEluc3RlYWQsIFNhdHVyblx1MjAxOXMgc3Ryb25nIGdyYXZpdHkgc3RyZXRjaGVzIGFuZCBzcXVlZXplcyBFbmNlbGFkdXMgYXMgaXQgb3JiaXRzXHUyMDE0Y3JlYXRpbmcgZnJpY3Rpb24gY2FsbGVkIHRpZGFsIGhlYXRpbmcgdGhhdCBrZWVwcyBhIHdhcm0gb2NlYW4gYWxpdmUgYmVuZWF0aCB0aGUgaWNlIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdBc3Ryb2Jpb2xvZ3kgV29ya2Zsb3c6IFJlYWwgaW5mcmFyZWQgc3BlY3Ryb21ldGVycyBtYXAgd2FybSBmcmFjdHVyZXMgKFwiVGlnZXIgU3RyaXBlc1wiKSB1cCB0byAxOTAgS2VsdmluXHUyMDE0bXVjaCB3YXJtZXIgdGhhbiB0aGUgc3Vycm91bmRpbmcgaWN5IGNydXN0XHUyMDE0dG8gbG9jYXRlIHdoZXJlIG9jZWFuIHdhdGVyIHJlYWNoZXMgdGhlIHN1cmZhY2UuJyxcbiAgICBzaG9ydEdsb3NzYXJ5OiAnV2FybSBzb3V0aC1wb2xhciBpY2UgY3JhY2tzIGhlYXRlZCBieSBTYXR1cm5cdTIwMTlzIGdyYXZpdGF0aW9uYWwgc3F1ZWV6ZSAodGlkYWwgaGVhdGluZykuJyxcbiAgfSxcbiAgbWFzc19zcGVjdHJvbWV0ZXI6IHtcbiAgICBpZDogJ21hc3Nfc3BlY3Ryb21ldGVyJyxcbiAgICBraWNrZXI6ICdJbnN0cnVtZW50IEJyaWVmaW5nJyxcbiAgICB0aXRsZTogJ0ZseS1UaHJvdWdoIE1hc3MgU3BlY3Ryb21ldGVyJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBNYXNzIFNwZWN0cm9tZXRlciBpcyBhIGNoZW1pY2FsIFwic2NhbGVcIiB0aGF0IGNhdGNoZXMgdGlueSBnYXMgYW5kIGljZSBtb2xlY3VsZXMgYXMgeW91ciBwcm9iZSBmbGllcyB0aHJvdWdoIGEgZ2V5c2VyIHBsdW1lLCB3ZWlnaGluZyB0aGVtIHRvIGlkZW50aWZ5IHdhdGVyLCBzYWx0cywgYW5kIGh5ZHJvZ2VuLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdIaWdoLVNwZWVkIE1vZGUgYm9vc3RzIHNhbXBsaW5nIHJhdGUgYnkgMi42XHUwMEQ3XHUyMDE0anVzdCBsaWtlIGluY3JlYXNpbmcgaW5zdHJ1bWVudCBpbnRha2VcdTIwMTRidXQgZHJhd3MgbW9yZSBlbGVjdHJpY2FsIHBvd2VyIGFuZCBidWlsZHMgdXAgdGhlcm1hbCBsb2FkIGZhc3Rlci4nLFxuICAgIHNob3J0R2xvc3Nhcnk6ICdBIHNwYWNlIGluc3RydW1lbnQgdGhhdCB3ZWlnaHMgdGlueSBwbHVtZSBtb2xlY3VsZXMgdG8gaWRlbnRpZnkgd2F0ZXIsIHNhbHRzLCBhbmQgSFx1MjA4Mi4nLFxuICB9LFxuICBtb2xlY3VsYXJfaDI6IHtcbiAgICBpZDogJ21vbGVjdWxhcl9oMicsXG4gICAga2lja2VyOiAnQXN0cm9iaW9sb2d5IEJyZWFrdGhyb3VnaCcsXG4gICAgdGl0bGU6ICdNb2xlY3VsYXIgSHlkcm9nZW4gKEhcdTIwODIpID0gTWljcm9iZSBGb29kIScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ01vbGVjdWxhciBoeWRyb2dlbiAoSFx1MjA4MikgZm9ybXMgd2hlbiBob3Qgcm9ja3kgc2VhZmxvb3IgbWluZXJhbHMgcmVhY3Qgd2l0aCBzYWx0eSBsaXF1aWQgd2F0ZXIuIE9uIEVhcnRoLCBkZWVwLXNlYSBtaWNyb2JlcyBlYXQgSFx1MjA4MiBhbmQgY2FyYm9uIGRpb3hpZGUgdG8gbGl2ZSBpbiB0b3RhbCBkYXJrbmVzcyB3aXRob3V0IHN1bmxpZ2h0IScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdGaW5kaW5nIEhcdTIwODIgYWxvbmdzaWRlIG9yZ2FuaWMgc2FsdHMgYW5kIGhlYXQgZ2l2ZXMgRW5jZWxhZHVzIGEgcmVhbCBzZWFmbG9vciBlbmVyZ3kgYnVkZ2V0XHUyMDE0YWxsIHRoZSBrZXkgaW5ncmVkaWVudHMgZm9yIHBvdGVudGlhbCBtaWNyb2JpYWwgbGlmZS4nLFxuICAgIHNob3J0R2xvc3Nhcnk6ICdDaGVtaWNhbCBmdWVsIChIXHUyMDgyKSBtYWRlIGJ5IGhvdCBzZWFmbG9vciByb2NrcyByZWFjdGluZyB3aXRoIHdhdGVyXHUyMDE0Zm9vZCBmb3IgZGVlcC1zZWEgbWljcm9iZXMuJyxcbiAgfSxcbiAgc2lsaWNhX2NyeXN0YWxzOiB7XG4gICAgaWQ6ICdzaWxpY2FfY3J5c3RhbHMnLFxuICAgIGtpY2tlcjogJ1BsdW1lIEhhemFyZCAmIENsdWUnLFxuICAgIHRpdGxlOiAnU2lsaWNhIENyeXN0YWwgRGVicmlzIEZpZWxkcycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1dhdGNoIGZvciBicmlnaHQgZGlhbW9uZCBzcGFya2xlIGdsaW50cyBpbnNpZGUgcGx1bWVzISBUaG9zZSBzaGFycCBzaWxpY2EgKHF1YXJ0ei1saWtlIHJvY2spIGdyYWlucyBhcmUgYmxhc3RlZCB1cCBmcm9tIEVuY2VsYWR1c1x1MjAxOXMgcm9ja3kgb2NlYW4gZmxvb3IuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0RvZGdlIHRoZW0gdG8gcHJvdGVjdCB5b3VyIHByb2JlXHUyMDE5cyBodWxsXHUyMDE0eWV0IHNjaWVudGlzdHMgbG92ZSBzaWxpY2EgbmFub3BhcnRpY2xlcyBiZWNhdXNlIHRoZXkgcHJvdmUgaG90IHdhdGVyIChvdmVyIDkwXHUwMEIwQykgaXMgY2lyY3VsYXRpbmcgdGhyb3VnaCByb2NrIGF0IHRoZSBib3R0b20gb2YgRW5jZWxhZHVzXHUyMDE5cyBvY2VhbiEnLFxuICAgIHNob3J0R2xvc3Nhcnk6ICdTaGFycCByb2NrLW1pbmVyYWwgZ3JhaW5zIGZyb20gaG90IHNlYWZsb29yIHZlbnRzOyBoYXphcmRvdXMgdG8gcHJvYmVzLCBleGNpdGluZyBmb3Igc2NpZW50aXN0cy4nLFxuICB9LFxuICB0aGVybWFsX3R1cmJ1bGVuY2U6IHtcbiAgICBpZDogJ3RoZXJtYWxfdHVyYnVsZW5jZScsXG4gICAga2lja2VyOiAnRmxpZ2h0IER5bmFtaWNzJyxcbiAgICB0aXRsZTogJ1N1cGVyc29uaWMgVGhlcm1hbCBUdXJidWxlbmNlJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRW5jZWxhZHVzXHUyMDE5cyBjcnlvdm9sY2Fub2VzIHNob290IHdhdGVyIHZhcG9yIG91dCBmYXN0ZXIgdGhhbiB0aGUgc3BlZWQgb2Ygc291bmQhIFN1ZGRlbiBwcmVzc3VyZSBzdXJnZXMgY3JlYXRlIGd1c3RzIG9mIHR1cmJ1bGVuY2UgdGhhdCBwdXNoIHlvdXIgcHJvYmUgb2ZmIGNvdXJzZS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnQ291bnRlci1zdGVlciBzbW9vdGhseSBpbnRvIHRoZSBnbG93aW5nIHRlYWwgd2luZCByaWJib25zIHNvIHlvdSBzdGF5IGFsaWduZWQgd2l0aCB0aGUgcGx1bWUgY29yZSB3aXRob3V0IGNvbGxpZGluZyB3aXRoIGNyeXN0YWwgc2hhcmRzLicsXG4gICAgc2hvcnRHbG9zc2FyeTogJ1N1ZGRlbiBzdXBlcnNvbmljIGdhcyBndXN0cyBmcm9tIGFjdGl2ZSB2ZW50cyB0aGF0IHB1c2ggc3BhY2VjcmFmdCBvZmYgY291cnNlLicsXG4gIH0sXG4gIHN5c3RlbV9vdmVybG9hZDoge1xuICAgIGlkOiAnc3lzdGVtX292ZXJsb2FkJyxcbiAgICBraWNrZXI6ICdUaGVybWFsIE1hbmFnZW1lbnQnLFxuICAgIHRpdGxlOiAnU3lzdGVtIE92ZXJsb2FkICYgQ3J5by1WZW50aW5nJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnUnVubmluZyB5b3VyIEhpZ2gtU3BlZWQgU3BlY3Ryb21ldGVyIGluc2lkZSB3YXJtIHBsdW1lcyBmaWxscyB5b3VyIHByb2JlXHUyMDE5cyBUaGVybWFsIExvYWQuIFRyaWdnZXJpbmcgYSBjb250cm9sbGVkIFN5c3RlbSBPdmVybG9hZCBzYWZlbHkgdmVudHMgZXhjZXNzIGhlYXQgaW50byBzcGFjZSEnLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnQ29udHJvbGxlZCB2ZW50aW5nIGNvb2xzIHlvdXIgaW5zdHJ1bWVudHMsIHJlY3ljbGVzIHdhc3RlIGhlYXQgaW50byBlbWVyZ2VuY3kgYmF0dGVyeSBwb3dlciwgYW5kIHB1c2hlcyBuZWFyYnkgc2lsaWNhIGRlYnJpcyBhd2F5LiBXYWl0aW5nIHVudGlsIDEwMCUgaGVhdCBjYXVzZXMgYW4gT3ZlcmhlYXQgU3RhbGwuJyxcbiAgICBzaG9ydEdsb3NzYXJ5OiAnUmVsZWFzaW5nIGJ1aWx0LXVwIGluc3RydW1lbnQgaGVhdCBpbiBhIGNvbnRyb2xsZWQgcHVsc2UgdG8gY29vbCBkb3duIGFuZCByZWNvdmVyIHBvd2VyLicsXG4gIH0sXG4gIHNhdHVybl9lcmluZzoge1xuICAgIGlkOiAnc2F0dXJuX2VyaW5nJyxcbiAgICBraWNrZXI6ICdQbGFuZXRhcnkgU2NhbGUnLFxuICAgIHRpdGxlOiAnUGFpbnRpbmcgU2F0dXJuXHUyMDE5cyBFLVJpbmcnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdNb3N0IG9mIHRoZSBpY3kgbWlzdCBmcm9tIEVuY2VsYWR1c1x1MjAxOXMgcGx1bWVzIGVzY2FwZXMgdGhlIHRpbnkgbW9vblx1MjAxOXMgd2VhayBncmF2aXR5IGFuZCBzcHJlYWRzIGludG8gb3JiaXRcdTIwMTRjcmVhdGluZyBTYXR1cm5cdTIwMTlzIHZhc3QsIHNoaW1tZXJpbmcgb3V0ZXIgRS1SaW5nIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdFdmVyeSB0aW1lIHlvdSBtZWFzdXJlIHBsdW1lIGljZSBmbHV4LCB5b3UgdHJhY2sgaG93IG9uZSB0aW55IDUwMC1rbSBzbm93YmFsbCBmZWVkcyBhIGdsb3dpbmcgcmluZyBzdHJldGNoaW5nIGh1bmRyZWRzIG9mIHRob3VzYW5kcyBvZiBraWxvbWV0ZXJzIGFyb3VuZCBTYXR1cm4uJyxcbiAgICBzaG9ydEdsb3NzYXJ5OiAnU2F0dXJuXHUyMDE5cyBodWdlIG91dGVyIGljZSByaW5nLCBjb250aW51b3VzbHkgZmVkIGJ5IEVuY2VsYWR1c1x1MjAxOXMgc291dGgtcG9sYXIgZ2V5c2Vycy4nLFxuICB9LFxufTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvU3lzdGVtIHtcbiAgcHJpdmF0ZSByZWFkb25seSBtYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC40MixcbiAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdlbmNlbGFkdXNfcGx1bWVfbXV0ZWQnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gIH0pO1xuXG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9lbmNlbGFkdXNfYW1iaWVudC5tcDMnLFxuICAgICAgc2FtcGxlX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3NhbXBsZV9jaGltZS53YXYnLFxuICAgICAgc2Nhbl9jb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zY2FuX2NvbXBsZXRlLndhdicsXG4gICAgICBzcGVjX3RvZ2dsZTogJ2Fzc2V0cy9hdWRpby9zcGVjX3RvZ2dsZS53YXYnLFxuICAgICAgdHVyYnVsZW5jZV93aG9vc2g6ICdhc3NldHMvYXVkaW8vdHVyYnVsZW5jZV93aG9vc2gud2F2JyxcbiAgICAgIG92ZXJsb2FkX3ZlbnQ6ICdhc3NldHMvYXVkaW8vb3ZlcmxvYWRfdmVudC53YXYnLFxuICAgICAgY3J5c3RhbF9oaXQ6ICdhc3NldHMvYXVkaW8vY3J5c3RhbF9oaXQud2F2JyxcbiAgICAgIG92ZXJoZWF0X2FsYXJtOiAnYXNzZXRzL2F1ZGlvL292ZXJoZWF0X2FsYXJtLndhdicsXG4gICAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgbWlzc2lvbl9jb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9taXNzaW9uX2NvbXBsZXRlLndhdicsXG4gICAgICB0aHJ1c3Rlcl9wdWxzZTogJ2Fzc2V0cy9hdWRpby90aHJ1c3Rlcl9wdWxzZS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwbGF5U2FtcGxlQ2hpbWUoaGlnaFNwZWVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3NhbXBsZV9jaGltZScsIHtcbiAgICAgIHZvbHVtZTogaGlnaFNwZWVkID8gMC41MiA6IDAuMzYsXG4gICAgICByYXRlOiBoaWdoU3BlZWQgPyAxLjE4IDogMS4wLFxuICAgICAgaml0dGVyOiAwLjA4LFxuICAgICAgbWluR2FwTXM6IDE4MCxcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlTY2FuQ29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3NjYW5fY29tcGxldGUnLCB7IHZvbHVtZTogMC42OCwgbWluR2FwTXM6IDI1MCB9KTtcbiAgfVxuXG4gIHBsYXlTcGVjVG9nZ2xlKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc3BlY190b2dnbGUnLCB7XG4gICAgICB2b2x1bWU6IDAuNTUsXG4gICAgICByYXRlOiBlbmFibGVkID8gMS4xMiA6IDAuODUsXG4gICAgICBtaW5HYXBNczogMTIwLFxuICAgIH0pO1xuICB9XG5cbiAgcGxheVR1cmJ1bGVuY2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3R1cmJ1bGVuY2Vfd2hvb3NoJywge1xuICAgICAgdm9sdW1lOiAwLjUsXG4gICAgICBqaXR0ZXI6IDAuMSxcbiAgICAgIG1pbkdhcE1zOiA5MDAsXG4gICAgfSk7XG4gIH1cblxuICBwbGF5T3ZlcmxvYWRWZW50KCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdvdmVybG9hZF92ZW50JywgeyB2b2x1bWU6IDAuNzgsIG1pbkdhcE1zOiA0MDAgfSk7XG4gIH1cblxuICBwbGF5Q3J5c3RhbEhpdCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY3J5c3RhbF9oaXQnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogMjIwIH0pO1xuICB9XG5cbiAgcGxheU92ZXJoZWF0QWxhcm0oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ292ZXJoZWF0X2FsYXJtJywgeyB2b2x1bWU6IDAuNjIsIG1pbkdhcE1zOiAxMjAwIH0pO1xuICB9XG5cbiAgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNDUsIG1pbkdhcE1zOiA2MCB9KTtcbiAgfVxuXG4gIHBsYXlNaXNzaW9uQ29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ21pc3Npb25fY29tcGxldGUnLCB7IHZvbHVtZTogMC43OCwgbWluR2FwTXM6IDUwMCB9KTtcbiAgfVxuXG4gIHBsYXlUaHJ1c3RlclB1bHNlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd0aHJ1c3Rlcl9wdWxzZScsIHtcbiAgICAgIHZvbHVtZTogMC4xNixcbiAgICAgIGppdHRlcjogMC4wNixcbiAgICAgIG1pbkdhcE1zOiAyNDAsXG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnZW5jZWxhZHVzX2V4cGxvcmVyX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBtaXNzaW9uc0NvbXBsZXRlZDogMCxcbiAgZGlzY292ZXJlZFRvcGljczogW10sXG59O1xuXG5leHBvcnQgY2xhc3MgU2F2ZVN5c3RlbSB7XG4gIHByaXZhdGUgZGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgZGlzY292ZXJlZFRvcGljczogW10gfTtcblxuICBhc3luYyBsb2FkKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIGNvbnN0IGJlc3RTY29yZSA9XG4gICAgICB0eXBlb2YgcmF3Py5iZXN0U2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgucm91bmQocmF3LmJlc3RTY29yZSkpXG4gICAgICAgIDogMDtcbiAgICBjb25zdCBtaXNzaW9uc0NvbXBsZXRlZCA9XG4gICAgICB0eXBlb2YgcmF3Py5taXNzaW9uc0NvbXBsZXRlZCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJhdy5taXNzaW9uc0NvbXBsZXRlZClcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHJhdy5taXNzaW9uc0NvbXBsZXRlZCkpXG4gICAgICAgIDogMDtcbiAgICBjb25zdCBkaXNjb3ZlcmVkVG9waWNzID0gQXJyYXkuaXNBcnJheShyYXc/LmRpc2NvdmVyZWRUb3BpY3MpXG4gICAgICA/IHJhdy5kaXNjb3ZlcmVkVG9waWNzLmZpbHRlcigoaWQpOiBpZCBpcyBzdHJpbmcgPT4gdHlwZW9mIGlkID09PSAnc3RyaW5nJylcbiAgICAgIDogW107XG5cbiAgICB0aGlzLmRhdGEgPSB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgYmVzdFNjb3JlLFxuICAgICAgbWlzc2lvbnNDb21wbGV0ZWQsXG4gICAgICBkaXNjb3ZlcmVkVG9waWNzOiBBcnJheS5mcm9tKG5ldyBTZXQoZGlzY292ZXJlZFRvcGljcykpLFxuICAgIH07XG4gICAgcmV0dXJuIHRoaXMuZGF0YTtcbiAgfVxuXG4gIGdldERhdGEoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB0aGlzLmRhdGE7XG4gIH1cblxuICBhc3luYyByZWNvcmREaXNjb3ZlcnkodG9waWNJZDogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMuZGF0YS5kaXNjb3ZlcmVkVG9waWNzLmluY2x1ZGVzKHRvcGljSWQpKSByZXR1cm47XG4gICAgdGhpcy5kYXRhLmRpc2NvdmVyZWRUb3BpY3MucHVzaCh0b3BpY0lkKTtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHRoaXMuZGF0YSk7XG4gIH1cblxuICBhc3luYyByZWNvcmRNaXNzaW9uUmVzdWx0KHNjb3JlOiBudW1iZXIsIGNvbXBsZXRlZDogYm9vbGVhbik6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJvdW5kZWQgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHNjb3JlKSk7XG4gICAgbGV0IGNoYW5nZWQgPSBmYWxzZTtcbiAgICBpZiAocm91bmRlZCA+IHRoaXMuZGF0YS5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuZGF0YS5iZXN0U2NvcmUgPSByb3VuZGVkO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmIChjb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMuZGF0YS5taXNzaW9uc0NvbXBsZXRlZCArPSAxO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICBhd2FpdCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHRoaXMuZGF0YSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgRElTQ09WRVJZX1RPUElDUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuLi9kYXRhL2VuY2VsYWR1c0RhdGEnO1xuaW1wb3J0IHR5cGUgeyBEaXNjb3ZlcnlUb3BpYywgR2FtZVNjcmVlbiwgTWlzc2lvblByb2dyZXNzLCBQcm9iZVN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uTGF1bmNoOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVNwZWM6ICgpID0+IHZvaWQ7XG4gIG9uVHJpZ2dlclZlbnQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc0Rpc2NvdmVyeTogKCkgPT4gdm9pZDtcbiAgb25PcGVuR3VpZGU6ICgpID0+IHZvaWQ7XG4gIG9uQ2xvc2VHdWlkZTogKCkgPT4gdm9pZDtcbiAgb25OZXdNaXNzaW9uOiAoKSA9PiB2b2lkO1xuICBvbktlZXBFeHBsb3Jpbmc6ICgpID0+IHZvaWQ7XG4gIG9uVWlDbGljazogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIGlzVG91Y2hEZXZpY2UgPSBmYWxzZTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHRpdGxlQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuTGF1bmNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGJhckVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZW5lcmd5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbEVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZW5lcmd5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJhclRoZXJtYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXRoZXJtYWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsVGhlcm1hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdGhlcm1hbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBiYXJIdWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1odWxsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbEh1bGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWh1bGwnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBjaGlwQW5vbWFsaWVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtYW5vbWFsaWVzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbEFub21hbGllcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYW5vbWFsaWVzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGNoaXBIMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGlwLWgyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbEgyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1oMicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjaGlwU2FsdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hpcC1zYWx0cycpITtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxTYWx0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2FsdHMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgY2hpcEVyaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtZXJpbmcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsRXJpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWVyaW5nJykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHR1dFN0ZXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0dXREZXNjRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWRlc2MnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IHpvbmVOYW1lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnem9uZS1uYW1lJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHpvbmVIaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnem9uZS1oaW50JykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU3BlYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlYycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHNwZWNTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1zdWInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuVmVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmVudCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHZlbnRTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVudC1zdWInKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBidG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBkaXNjb3ZlcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjb3ZlcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGlzY0tpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjLWtpY2tlcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBkaXNjVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzYy10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBkaXNjQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjLWJvZHknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGlzY0NhbGxvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzYy1jYWxsb3V0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkRpc2NPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzYy1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgZ3VpZGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBnQW5vbWFsaWVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ctYW5vbWFsaWVzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdIMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnLWgyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdTYWx0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnLXNhbHRzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdFcmluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnLWVyaW5nJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkd1aWRlQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBlbmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1raWNrZXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVuZEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWJvZHknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kQ2FsbG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtY2FsbG91dCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5FbmRFeHBsb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtZXhwbG9yZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkVuZFJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtcmV0cnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuaXNUb3VjaERldmljZSA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyB8fCAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3cpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVDb250cm9sQ29weSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG1hcmtUb3VjaCA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1RvdWNoRGV2aWNlKSB7XG4gICAgICAgIHRoaXMuaXNUb3VjaERldmljZSA9IHRydWU7XG4gICAgICAgIHRoaXMudXBkYXRlQ29udHJvbENvcHkoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgbWFya1RvdWNoLCB7IHBhc3NpdmU6IHRydWUsIG9uY2U6IHRydWUgfSk7XG5cbiAgICB0aGlzLmJ0bkxhdW5jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25MYXVuY2goKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3BlYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlU3BlYygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25UcmlnZ2VyVmVudCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0U2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ta2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRGlzY09rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkRpc21pc3NEaXNjb3ZlcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uT3Blbkd1aWRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xvc2VHdWlkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FbmRSZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXdNaXNzaW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkVuZEV4cGxvcmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uS2VlcEV4cGxvcmluZygpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZTogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICBpZiAoIXRoaXMuZGlzY292ZXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRGlzbWlzc0Rpc2NvdmVyeSgpO1xuICAgICAgICB9IGVsc2UgaWYgKCF0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xvc2VHdWlkZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNvbnRyb2xDb3B5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzVG91Y2hEZXZpY2UpIHtcbiAgICAgIHRoaXMuem9uZUhpbnRFbC50ZXh0Q29udGVudCA9ICdEcmFnIGFueXdoZXJlIG9uIHRoZSBpY2UgdG8gc3RlZXInO1xuICAgICAgdGhpcy5zcGVjU3ViLnRleHRDb250ZW50ID0gJ1RhcCB0byBCb29zdCc7XG4gICAgICB0aGlzLnZlbnRTdWIudGV4dENvbnRlbnQgPSAnVGFwIHRvIENvb2wnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnpvbmVIaW50RWwudGV4dENvbnRlbnQgPSAnV0FTRCAvIEFycm93cyBvciBEcmFnIHRvIGZseSc7XG4gICAgICB0aGlzLnNwZWNTdWIudGV4dENvbnRlbnQgPSAnU2hpZnQgLyBFJztcbiAgICAgIHRoaXMudmVudFN1Yi50ZXh0Q29udGVudCA9ICdTcGFjZSc7XG4gICAgfVxuICB9XG5cbiAgc2V0TXV0ZUxhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NGWCBPbic7XG4gIH1cblxuICBzZXRCZXN0U2NvcmUoYmVzdFNjb3JlOiBudW1iZXIsIG1pc3Npb25zQ29tcGxldGVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3QudGV4dENvbnRlbnQgPSBgQmVzdCBIYWJpdGFiaWxpdHkgU2NvcmU6ICR7YmVzdFNjb3JlfSBcdTIwMjIgTWlzc2lvbnMgQ29tcGxldGVkOiAke21pc3Npb25zQ29tcGxldGVkfWA7XG4gICAgICB0aGlzLnRpdGxlQmVzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUJlc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgc2V0U2NyZWVuKHNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIGlmIChzY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZGlzY292ZXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIGlmIChzY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZVRlbGVtZXRyeShwcm9iZTogUHJvYmVTdGF0ZSwgcHJvZ3Jlc3M6IE1pc3Npb25Qcm9ncmVzcyk6IHZvaWQge1xuICAgIGNvbnN0IGVuZXJneSA9IE1hdGgucm91bmQocHJvYmUuZW5lcmd5KTtcbiAgICBjb25zdCB0aGVybWFsID0gTWF0aC5yb3VuZChwcm9iZS50aGVybWFsKTtcbiAgICBjb25zdCBodWxsID0gTWF0aC5yb3VuZChwcm9iZS5odWxsKTtcblxuICAgIHRoaXMuYmFyRW5lcmd5LnN0eWxlLndpZHRoID0gYCR7ZW5lcmd5fSVgO1xuICAgIHRoaXMudmFsRW5lcmd5LnRleHRDb250ZW50ID0gYCR7ZW5lcmd5fSVgO1xuXG4gICAgdGhpcy5iYXJUaGVybWFsLnN0eWxlLndpZHRoID0gYCR7dGhlcm1hbH0lYDtcbiAgICB0aGlzLnZhbFRoZXJtYWwudGV4dENvbnRlbnQgPSBgJHt0aGVybWFsfSVgO1xuICAgIHRoaXMuYmFyVGhlcm1hbC5jbGFzc0xpc3QudG9nZ2xlKCdob3QnLCB0aGVybWFsID49IDY4KTtcblxuICAgIHRoaXMuYmFySHVsbC5zdHlsZS53aWR0aCA9IGAke2h1bGx9JWA7XG4gICAgdGhpcy52YWxIdWxsLnRleHRDb250ZW50ID0gYCR7aHVsbH0lYDtcbiAgICB0aGlzLmJhckh1bGwuY2xhc3NMaXN0LnRvZ2dsZSgnbG93JywgaHVsbCA8PSAzNSk7XG5cbiAgICB0aGlzLnZhbEFub21hbGllcy50ZXh0Q29udGVudCA9IGAke3Byb2dyZXNzLmFub21hbGllc01hcHBlZH0vJHtwcm9ncmVzcy50b3RhbEFub21hbGllc31gO1xuICAgIHRoaXMuY2hpcEFub21hbGllcy5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgcHJvZ3Jlc3MuYW5vbWFsaWVzTWFwcGVkID49IHByb2dyZXNzLnRvdGFsQW5vbWFsaWVzKTtcblxuICAgIGNvbnN0IGgyID0gTWF0aC5yb3VuZChwcm9ncmVzcy5oMlBlcmNlbnQpO1xuICAgIGNvbnN0IHNhbHRzID0gTWF0aC5yb3VuZChwcm9ncmVzcy5zYWx0c1BlcmNlbnQpO1xuICAgIGNvbnN0IGVyaW5nID0gTWF0aC5yb3VuZChwcm9ncmVzcy5lUmluZ1BlcmNlbnQpO1xuXG4gICAgdGhpcy52YWxIMi50ZXh0Q29udGVudCA9IGAke2gyfSVgO1xuICAgIHRoaXMuY2hpcEgyLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBoMiA+PSAxMDApO1xuXG4gICAgdGhpcy52YWxTYWx0cy50ZXh0Q29udGVudCA9IGAke3NhbHRzfSVgO1xuICAgIHRoaXMuY2hpcFNhbHRzLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBzYWx0cyA+PSAxMDApO1xuXG4gICAgdGhpcy52YWxFcmluZy50ZXh0Q29udGVudCA9IGAke2VyaW5nfSVgO1xuICAgIHRoaXMuY2hpcEVyaW5nLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBlcmluZyA+PSAxMDApO1xuXG4gICAgdGhpcy56b25lTmFtZUVsLnRleHRDb250ZW50ID0gcHJvZ3Jlc3MuYWN0aXZlWm9uZTtcblxuICAgIC8vIFNwZWN0cm9tZXRlciB0b2dnbGUgYnV0dG9uIHN0YXRlXG4gICAgY29uc3Qgc3BlY1RpdGxlID0gdGhpcy5idG5TcGVjLnF1ZXJ5U2VsZWN0b3IoJy5hY3QtdGl0bGUnKSE7XG4gICAgc3BlY1RpdGxlLnRleHRDb250ZW50ID0gcHJvYmUuc3BlY3Ryb21ldGVySGlnaCA/ICdTUEVDOiBISUdIJyA6ICdTUEVDOiBTVEQnO1xuICAgIHRoaXMuYnRuU3BlYy5jbGFzc0xpc3QudG9nZ2xlKCdzcGVjLWFjdGl2ZScsIHByb2JlLnNwZWN0cm9tZXRlckhpZ2gpO1xuXG4gICAgLy8gVmVudCBidXR0b24gc3RhdGVcbiAgICBjb25zdCB2ZW50VGl0bGUgPSB0aGlzLmJ0blZlbnQucXVlcnlTZWxlY3RvcignLmFjdC10aXRsZScpITtcbiAgICBjb25zdCBjYW5WZW50ID0gcHJvYmUudGhlcm1hbCA+PSAzMCAmJiBwcm9iZS52ZW50Q29vbGRvd24gPD0gMDtcbiAgICBjb25zdCB1cmdlbnQgPSBwcm9iZS50aGVybWFsID49IDcwICYmIHByb2JlLnZlbnRDb29sZG93biA8PSAwO1xuICAgIGlmIChwcm9iZS5vdmVyaGVhdFRpbWVyID4gMCkge1xuICAgICAgdmVudFRpdGxlLnRleHRDb250ZW50ID0gJ1NUQUxMRUQnO1xuICAgIH0gZWxzZSBpZiAocHJvYmUudmVudENvb2xkb3duID4gMCkge1xuICAgICAgdmVudFRpdGxlLnRleHRDb250ZW50ID0gYENPT0wgJHtNYXRoLmNlaWwocHJvYmUudmVudENvb2xkb3duKX1zYDtcbiAgICB9IGVsc2UgaWYgKHVyZ2VudCkge1xuICAgICAgdmVudFRpdGxlLnRleHRDb250ZW50ID0gJ1ZFTlQgTk9XISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHZlbnRUaXRsZS50ZXh0Q29udGVudCA9ICdWRU5UIEhFQVQnO1xuICAgIH1cbiAgICB0aGlzLmJ0blZlbnQuY2xhc3NMaXN0LnRvZ2dsZSgndmVudC1yZWFkeScsIGNhblZlbnQgJiYgIXVyZ2VudCk7XG4gICAgdGhpcy5idG5WZW50LmNsYXNzTGlzdC50b2dnbGUoJ3ZlbnQtdXJnZW50JywgdXJnZW50KTtcbiAgfVxuXG4gIHVwZGF0ZVR1dG9yaWFsKHN0ZXBJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHN0ZXBJbmRleCA8IDAgfHwgc3RlcEluZGV4ID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3N0ZXBJbmRleF07XG4gICAgdGhpcy50dXRTdGVwRWwudGV4dENvbnRlbnQgPSBgSW50ZXJhY3RpdmUgVHV0b3JpYWwgJHtzdGVwSW5kZXggKyAxfS8ke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIHRoaXMudHV0RGVzY0VsLnRleHRDb250ZW50ID0gdGhpcy5pc1RvdWNoRGV2aWNlID8gc3RlcC50b3VjaFRleHQgOiBzdGVwLmRlc2t0b3BUZXh0O1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93RGlzY292ZXJ5KHRvcGljOiBEaXNjb3ZlcnlUb3BpYyk6IHZvaWQge1xuICAgIHRoaXMuZGlzY0tpY2tlci50ZXh0Q29udGVudCA9IHRvcGljLmtpY2tlcjtcbiAgICB0aGlzLmRpc2NUaXRsZS50ZXh0Q29udGVudCA9IHRvcGljLnRpdGxlO1xuICAgIHRoaXMuZGlzY0JvZHkudGV4dENvbnRlbnQgPSB0b3BpYy5wbGFpbkRlZmluaXRpb247XG4gICAgdGhpcy5kaXNjQ2FsbG91dC5pbm5lckhUTUwgPSBgPHN0cm9uZz5SZWFsLVdvcmxkIFNjaWVuY2U6PC9zdHJvbmc+ICR7dG9waWMucmVhbFdvcmxkQ29ubmVjdGlvbn1gO1xuICAgIHRoaXMuZGlzY292ZXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBoaWRlRGlzY292ZXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZGlzY292ZXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93R3VpZGUocHJvZ3Jlc3M6IE1pc3Npb25Qcm9ncmVzcywgZGlzY292ZXJlZElkczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICB0aGlzLmdBbm9tYWxpZXMudGV4dENvbnRlbnQgPSBgJHtwcm9ncmVzcy5hbm9tYWxpZXNNYXBwZWR9IC8gJHtwcm9ncmVzcy50b3RhbEFub21hbGllc31gO1xuICAgIHRoaXMuZ0gyLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwcm9ncmVzcy5oMlBlcmNlbnQpfSVgO1xuICAgIHRoaXMuZ1NhbHRzLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwcm9ncmVzcy5zYWx0c1BlcmNlbnQpfSVgO1xuICAgIHRoaXMuZ0VyaW5nLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChwcm9ncmVzcy5lUmluZ1BlcmNlbnQpfSVgO1xuXG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgYWxsVG9waWNzID0gT2JqZWN0LnZhbHVlcyhESVNDT1ZFUllfVE9QSUNTKTtcbiAgICBmb3IgKGNvbnN0IHRvcGljIG9mIGFsbFRvcGljcykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBkaXNjb3ZlcmVkSWRzLmluY2x1ZGVzKHRvcGljLmlkKTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgY29uc3QgdGl0bGVFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3N0cm9uZycpO1xuICAgICAgdGl0bGVFbC50ZXh0Q29udGVudCA9IHVubG9ja2VkID8gdG9waWMudGl0bGUgOiBgJHt0b3BpYy50aXRsZX0gKEV4cGxvcmUgdG8gRGlzY292ZXIpYDtcbiAgICAgIGNvbnN0IGRlc2NFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGRlc2NFbC50ZXh0Q29udGVudCA9IHVubG9ja2VkXG4gICAgICAgID8gdG9waWMuc2hvcnRHbG9zc2FyeVxuICAgICAgICA6ICdGbHkgb3ZlciBUaWdlciBTdHJpcGVzIGFuZCBhY3RpdmUgY3J5b3ZvbGNhbmljIHBsdW1lcyB0byB1bmxvY2sgdGhpcyBhc3Ryb2Jpb2xvZ3kgbG9nLic7XG4gICAgICBpdGVtLmFwcGVuZENoaWxkKHRpdGxlRWwpO1xuICAgICAgaXRlbS5hcHBlbmRDaGlsZChkZXNjRWwpO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuXG4gICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgaGlkZUd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dFbmRNb2RhbChcbiAgICB2aWN0b3J5OiBib29sZWFuLFxuICAgIHByb2dyZXNzOiBNaXNzaW9uUHJvZ3Jlc3MsXG4gICAgYmVzdFNjb3JlOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGlmICh2aWN0b3J5KSB7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9ICdTZWFmbG9vciBIYWJpdGFiaWxpdHkgQ29uZmlybWVkJztcbiAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSAnRW5jZWxhZHVzIE9jZWFuIENhbiBTdXBwb3J0IExpZmUhJztcbiAgICAgIHRoaXMuZW5kQm9keS50ZXh0Q29udGVudCA9XG4gICAgICAgIGBZb3VyIHByb2JlIG1hcHBlZCBhbGwgJHtwcm9ncmVzcy50b3RhbEFub21hbGllc30gVGlnZXIgU3RyaXBlIGhlYXQgYW5vbWFsaWVzIGFuZCB2ZXJpZmllZCBoeWRyb3RoZXJtYWwgSFx1MjA4MiBnYXMsIG9yZ2FuaWMgc2FsdHMsIGFuZCBzdXBlcnNvbmljIHdhdGVyLWljZSBmZWVkaW5nIFNhdHVyblx1MjAxOXMgRS1SaW5nLiBGaW5hbCBNaXNzaW9uIFNjb3JlOiAke3Byb2dyZXNzLnNjb3JlfSAoQmVzdDogJHtiZXN0U2NvcmV9KS5gO1xuICAgICAgdGhpcy5lbmRDYWxsb3V0LmlubmVySFRNTCA9XG4gICAgICAgICc8c3Ryb25nPkFzdHJvYmlvbG9neSBWZXJkaWN0Ojwvc3Ryb25nPiBMaXF1aWQgc2FsdHkgb2NlYW4gKyB0aWRhbCBzZWFmbG9vciB3YXJtdGggKyBtb2xlY3VsYXIgaHlkcm9nZW4gKEhcdTIwODIpICsgb3JnYW5pYyBzYWx0cyA9IGEgaGlnaC1wcmlvcml0eSBoYWJpdGFibGUgb2NlYW4gd29ybGQgaW4gb3VyIFNvbGFyIFN5c3RlbSEnO1xuICAgICAgdGhpcy5idG5FbmRFeHBsb3JlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9ICdIdWxsIEludGVncml0eSBDcml0aWNhbCc7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ1Byb2JlIERhbWFnZWQgYnkgU2lsaWNhIERlYnJpcyc7XG4gICAgICB0aGlzLmVuZEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICBgU2hhcnAgc2VhZmxvb3Igc2lsaWNhIGNyeXN0YWxzIGJyZWFjaGVkIHRoZSBwcm9iZVx1MjAxOXMgdGhlcm1hbCBzaGllbGRpbmcuIFlvdSBtYXBwZWQgJHtwcm9ncmVzcy5hbm9tYWxpZXNNYXBwZWR9LyR7cHJvZ3Jlc3MudG90YWxBbm9tYWxpZXN9IGFub21hbGllcyBhbmQgcmVhY2hlZCAke3Byb2dyZXNzLmhhYml0YWJpbGl0eUluZGV4fSUgaGFiaXRhYmlsaXR5IGFzc2Vzc21lbnQgKFNjb3JlOiAke3Byb2dyZXNzLnNjb3JlfSkuYDtcbiAgICAgIHRoaXMuZW5kQ2FsbG91dC5pbm5lckhUTUwgPVxuICAgICAgICAnPHN0cm9uZz5GbGlnaHQgVGlwOjwvc3Ryb25nPiBXYXRjaCBmb3IgYnJpZ2h0IGRpYW1vbmQgc3BhcmtsZSBnbGludHMgaW5zaWRlIHBsdW1lcywgYW5kIHRyaWdnZXIgU3lzdGVtIE92ZXJsb2FkIFZlbnRpbmcgKFNwYWNlIC8gVkVOVCkgdG8gY29vbCBkb3duIGFuZCBwdXNoIG5lYXJieSBjcnlzdGFsIHNoYXJkcyBhd2F5ISc7XG4gICAgICB0aGlzLmJ0bkVuZEV4cGxvcmUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBoaWRlRW5kTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGlzQW55TW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAoXG4gICAgICAhdGhpcy5kaXNjb3ZlcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJylcbiAgICApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1FaLE1BQU0sY0FBYztBQUNwQixNQUFNLGVBQWU7QUFFckIsTUFBTSxjQUFjLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUt2QyxNQUFNLGdCQUFrQztBQUFBLElBQzdDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFBQSxRQUNsQixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFBQSxRQUNsQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFBQSxRQUNsQixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFBQSxRQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxRQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxNQUNwQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxRQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxNQUNwQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxRQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxNQUNwQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBTU8sTUFBTSxvQkFBeUM7QUFBQSxJQUNwRCxFQUFFLElBQUksY0FBYyxVQUFVLFNBQVMsTUFBTSx1QkFBdUIsR0FBRyxLQUFLLEdBQUcsTUFBTSxZQUFZLEtBQUssUUFBUSxJQUFJO0FBQUEsSUFDbEgsRUFBRSxJQUFJLGNBQWMsVUFBVSxTQUFTLE1BQU0sdUJBQXVCLEdBQUcsTUFBTSxHQUFHLEtBQUssWUFBWSxLQUFLLFFBQVEsSUFBSTtBQUFBLElBQ2xILEVBQUUsSUFBSSxnQkFBZ0IsVUFBVSxXQUFXLE1BQU0sdUJBQXVCLEdBQUcsTUFBTSxHQUFHLE1BQU0sWUFBWSxLQUFLLFFBQVEsSUFBSTtBQUFBLElBQ3ZILEVBQUUsSUFBSSxnQkFBZ0IsVUFBVSxXQUFXLE1BQU0sc0JBQXNCLEdBQUcsTUFBTSxHQUFHLEtBQUssWUFBWSxLQUFLLFFBQVEsSUFBSTtBQUFBLElBQ3JILEVBQUUsSUFBSSxhQUFhLFVBQVUsY0FBYyxNQUFNLHdCQUF3QixHQUFHLEtBQUssR0FBRyxLQUFLLFlBQVksS0FBSyxRQUFRLElBQUk7QUFBQSxJQUN0SCxFQUFFLElBQUksYUFBYSxVQUFVLGNBQWMsTUFBTSx5QkFBeUIsR0FBRyxLQUFLLEdBQUcsS0FBSyxZQUFZLEtBQUssUUFBUSxJQUFJO0FBQUEsSUFDdkgsRUFBRSxJQUFJLGlCQUFpQixVQUFVLFlBQVksTUFBTSwyQkFBMkIsR0FBRyxNQUFNLEdBQUcsTUFBTSxZQUFZLEtBQUssUUFBUSxJQUFJO0FBQUEsSUFDN0gsRUFBRSxJQUFJLGlCQUFpQixVQUFVLFlBQVksTUFBTSx1QkFBdUIsR0FBRyxNQUFNLEdBQUcsS0FBSyxZQUFZLEtBQUssUUFBUSxJQUFJO0FBQUEsRUFDMUg7QUFLTyxNQUFNLGFBQTRCO0FBQUEsSUFDdkMsRUFBRSxJQUFJLGVBQWUsVUFBVSxTQUFTLE1BQU0sc0JBQXNCLEdBQUcsTUFBTSxHQUFHLEtBQUssYUFBYSxLQUFLLFlBQVksTUFBTSxjQUFjLEdBQUssa0JBQWtCLElBQUk7QUFBQSxJQUNsSyxFQUFFLElBQUksaUJBQWlCLFVBQVUsV0FBVyxNQUFNLHVCQUF1QixHQUFHLE1BQU0sR0FBRyxLQUFLLGFBQWEsS0FBSyxZQUFZLE1BQU0sY0FBYyxNQUFNLGtCQUFrQixJQUFJO0FBQUEsSUFDeEssRUFBRSxJQUFJLGNBQWMsVUFBVSxjQUFjLE1BQU0sd0JBQXdCLEdBQUcsS0FBSyxHQUFHLEtBQUssYUFBYSxLQUFLLFlBQVksS0FBSyxjQUFjLEtBQUssa0JBQWtCLElBQUk7QUFBQSxJQUN0SyxFQUFFLElBQUksa0JBQWtCLFVBQVUsWUFBWSxNQUFNLHVCQUF1QixHQUFHLE1BQU0sR0FBRyxLQUFLLGFBQWEsS0FBSyxZQUFZLE1BQU0sY0FBYyxLQUFLLGtCQUFrQixFQUFJO0FBQUEsSUFDekssRUFBRSxJQUFJLGlCQUFpQixVQUFVLFNBQVMsTUFBTSxvQkFBb0IsR0FBRyxNQUFNLEdBQUcsS0FBSyxhQUFhLEtBQUssWUFBWSxHQUFLLGNBQWMsTUFBTSxrQkFBa0IsSUFBSTtBQUFBLElBQ2xLLEVBQUUsSUFBSSxtQkFBbUIsVUFBVSxXQUFXLE1BQU0sc0JBQXNCLEdBQUcsTUFBTSxHQUFHLE1BQU0sYUFBYSxLQUFLLFlBQVksS0FBSyxjQUFjLE1BQU0sa0JBQWtCLElBQUk7QUFBQSxFQUMzSztBQUVPLE1BQU0saUJBQW9DO0FBQUEsSUFDL0M7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxJQUNiO0FBQUEsRUFDRjtBQUVPLE1BQU0sbUJBQW1EO0FBQUEsSUFDOUQsZUFBZTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsaUJBQ0U7QUFBQSxNQUNGLHFCQUNFO0FBQUEsTUFDRixlQUFlO0FBQUEsSUFDakI7QUFBQSxJQUNBLG1CQUFtQjtBQUFBLE1BQ2pCLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLGlCQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLE1BQ0YsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQSxjQUFjO0FBQUEsTUFDWixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxpQkFDRTtBQUFBLE1BQ0YscUJBQ0U7QUFBQSxNQUNGLGVBQWU7QUFBQSxJQUNqQjtBQUFBLElBQ0EsaUJBQWlCO0FBQUEsTUFDZixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxpQkFDRTtBQUFBLE1BQ0YscUJBQ0U7QUFBQSxNQUNGLGVBQWU7QUFBQSxJQUNqQjtBQUFBLElBQ0Esb0JBQW9CO0FBQUEsTUFDbEIsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsaUJBQ0U7QUFBQSxNQUNGLHFCQUNFO0FBQUEsTUFDRixlQUFlO0FBQUEsSUFDakI7QUFBQSxJQUNBLGlCQUFpQjtBQUFBLE1BQ2YsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsaUJBQ0U7QUFBQSxNQUNGLHFCQUNFO0FBQUEsTUFDRixlQUFlO0FBQUEsSUFDakI7QUFBQSxJQUNBLGNBQWM7QUFBQSxNQUNaLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLGlCQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLE1BQ0YsZUFBZTtBQUFBLElBQ2pCO0FBQUEsRUFDRjs7O0FEbEdPLE1BQU0saUJBQU4sY0FBNkIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDdkM7QUFBQSxJQUVBLFNBQXFCO0FBQUEsSUFDckIsU0FBUztBQUFBLElBQ1QsZUFBZTtBQUFBO0FBQUEsSUFHZjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxZQUE4QixDQUFDO0FBQUEsSUFDL0IsUUFBdUIsQ0FBQztBQUFBLElBQ3hCLFdBQTZCLENBQUM7QUFBQSxJQUM5QixRQUFxQixDQUFDO0FBQUEsSUFDdEIsYUFBOEIsQ0FBQztBQUFBLElBQy9CLFdBQThCLENBQUM7QUFBQTtBQUFBLElBRy9CO0FBQUEsSUFDQTtBQUFBLElBQ0Esb0JBQW9CLG9CQUFJLElBQVk7QUFBQSxJQUNwQyxlQUFlO0FBQUE7QUFBQSxJQUNmLFVBQVU7QUFBQSxJQUNWLGVBQWU7QUFBQSxJQUNmLG1CQUFtQjtBQUFBLElBQ25CLG1CQUFtQjtBQUFBLElBQ25CLG1CQUFtQjtBQUFBLElBQ25CLHVCQUF1QjtBQUFBO0FBQUEsSUFHdkI7QUFBQSxJQWNBLGNBQWM7QUFBQSxJQUNkLGdCQUFnQixZQUFZO0FBQUEsSUFDNUIsZ0JBQWdCLFlBQVk7QUFBQSxJQUM1QixrQkFBa0I7QUFBQSxJQUNsQixrQkFBa0I7QUFBQSxJQUVsQjtBQUFBLElBRVIsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLGlCQUFpQixDQUFDO0FBQUEsSUFDakM7QUFBQSxJQUVBLFlBQVksVUFBK0I7QUFDekMsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVBLFVBQWdCO0FBQ2QsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLFVBQVUsR0FBRztBQUNyQyxhQUFLLEtBQUssTUFBTSxZQUFZLDJDQUEyQztBQUFBLE1BQ3pFO0FBQ0EsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLE9BQU8sR0FBRztBQUNsQyxhQUFLLEtBQUssTUFBTSxTQUFTLDBCQUEwQjtBQUFBLE1BQ3JEO0FBQ0EsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLGFBQWEsR0FBRztBQUN4QyxhQUFLLEtBQUssTUFBTSxlQUFlLGdDQUFnQztBQUFBLE1BQ2pFO0FBQ0EsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLGdCQUFnQixHQUFHO0FBQzNDLGFBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFBQSxNQUN2RTtBQUNBLFVBQUksQ0FBQyxLQUFLLFNBQVMsT0FBTyxjQUFjLEdBQUc7QUFDekMsYUFBSyxLQUFLLE1BQU0sZ0JBQWdCLGlDQUFpQztBQUFBLE1BQ25FO0FBQUEsSUFDRjtBQUFBLElBRUEsU0FBZTtBQUNiLFdBQUssY0FBYztBQUduQixXQUFLLFFBQVEsS0FBSyxVQUFVLEdBQUcsR0FBRyxhQUFhLFlBQVk7QUFHM0QsV0FBSyxVQUFVLEtBQUssSUFDakIsV0FBVyxjQUFjLEdBQUcsZUFBZSxHQUFHLGFBQWEsY0FBYyxVQUFVLEVBQ25GLFNBQVMsQ0FBQztBQUdiLFdBQUssWUFBWSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUMvQyxXQUFLLGlCQUFpQjtBQUd0QixXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFHOUMsV0FBSyxZQUFZLGtCQUFrQixJQUFJLENBQUMsUUFBUTtBQUM5QyxjQUFNLFNBQVMsS0FBSyxJQUNqQixNQUFNLElBQUksR0FBRyxJQUFJLEdBQUcsY0FBYyxFQUNsQyxTQUFTLElBQUksRUFDYixTQUFTLENBQUM7QUFDYixjQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxHQUFHLElBQUksSUFBSTtBQUFBLEVBQUssSUFBSSxVQUFVLE1BQU07QUFBQSxVQUMzRCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxpQkFBaUI7QUFBQSxVQUNqQixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFVBQ3RCLE9BQU87QUFBQSxRQUNULENBQUMsRUFDQSxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLENBQUM7QUFDYixlQUFPLEVBQUUsS0FBSyxRQUFRLE9BQU8sVUFBVSxHQUFHLFFBQVEsTUFBTTtBQUFBLE1BQzFELENBQUM7QUFHRCxXQUFLLFFBQVEsV0FBVyxJQUFJLENBQUMsS0FBSyxRQUFRO0FBQ3hDLGNBQU0sU0FBUyxLQUFLLElBQ2pCLE1BQU0sSUFBSSxHQUFHLElBQUksR0FBRyxhQUFhLEVBQ2pDLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQztBQUNiLGVBQU87QUFBQSxVQUNMO0FBQUEsVUFDQTtBQUFBLFVBQ0EsWUFBWSxNQUFNLE1BQU07QUFBQSxVQUN4QixhQUFhO0FBQUEsVUFDYixZQUFhLE1BQU0sS0FBSyxLQUFNO0FBQUEsVUFDOUIsbUJBQW1CLE1BQU0sTUFBTTtBQUFBLFVBQy9CLGlCQUFpQixNQUFNO0FBQUEsUUFDekI7QUFBQSxNQUNGLENBQUM7QUFHRCxXQUFLLGNBQWMsS0FBSyxJQUNyQixNQUFNLEtBQUssTUFBTSxHQUFHLEtBQUssTUFBTSxHQUFHLE9BQU8sRUFDekMsU0FBUyxJQUFJLEVBQ2IsU0FBUyxFQUFFO0FBR2QsV0FBSyxhQUFhLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBR2pELFdBQUssZUFBZSxLQUFLLElBQUksU0FBUyxFQUFFLGdCQUFnQixDQUFDLEVBQUUsU0FBUyxFQUFFO0FBR3RFLFdBQUssMEJBQTBCO0FBRy9CLFdBQUssUUFBUSxLQUFLLFNBQVMsS0FBSyxNQUFNLEdBQUcsS0FBSyxNQUFNLENBQUM7QUFDckQsV0FBSyxRQUFRLEtBQUssWUFBWSxLQUFLLGFBQWEsTUFBTSxNQUFNLElBQUk7QUFHaEUsV0FBSyxZQUFZO0FBR2pCLFdBQUssc0JBQXNCLEtBQUssTUFBTSxRQUFRO0FBQzlDLFdBQUssZ0JBQWdCLENBQUMsYUFBa0M7QUFDdEQsYUFBSyxzQkFBc0IsUUFBUTtBQUFBLE1BQ3JDO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFFMUMsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQzNDLGVBQUssZ0JBQWdCO0FBQUEsUUFDdkI7QUFBQSxNQUNGLENBQUM7QUFHRCxVQUFJLEtBQUssVUFBVSxLQUFLO0FBQ3RCLGFBQUssU0FBUyxJQUFJLFVBQVUsS0FBSyxNQUFNO0FBQ3ZDLGFBQUssU0FBUyxJQUFJLGdCQUFnQixLQUFLLE9BQU8sS0FBSyxRQUFRO0FBQUEsTUFDN0Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxlQUFlO0FBQ3BCLFdBQUssVUFBVTtBQUNmLFdBQUssZUFBZTtBQUNwQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssZ0JBQWdCLFlBQVk7QUFDakMsV0FBSyxnQkFBZ0IsWUFBWTtBQUNqQyxXQUFLLGtCQUFrQixNQUFNO0FBRzdCLGlCQUFXLEtBQUssS0FBSyxTQUFVLEdBQUUsT0FBTyxRQUFRO0FBQ2hELFdBQUssV0FBVyxDQUFDO0FBQ2pCLGlCQUFXLEtBQUssS0FBSyxTQUFVLEdBQUUsS0FBSyxRQUFRO0FBQzlDLFdBQUssV0FBVyxDQUFDO0FBQ2pCLFdBQUssUUFBUSxDQUFDO0FBQ2QsV0FBSyxhQUFhLENBQUM7QUFFbkIsV0FBSyxRQUFRO0FBQUEsUUFDWCxHQUFHLFlBQVk7QUFBQSxRQUNmLEdBQUcsWUFBWTtBQUFBLFFBQ2YsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osT0FBTyxDQUFDLEtBQUssS0FBSztBQUFBLFFBQ2xCLFFBQVE7QUFBQSxRQUNSLFNBQVM7QUFBQSxRQUNULE1BQU07QUFBQSxRQUNOLGtCQUFrQjtBQUFBLFFBQ2xCLGVBQWU7QUFBQSxRQUNmLGNBQWM7QUFBQSxRQUNkLGFBQWE7QUFBQSxNQUNmO0FBRUEsV0FBSyxXQUFXO0FBQUEsUUFDZCxpQkFBaUI7QUFBQSxRQUNqQixnQkFBZ0Isa0JBQWtCO0FBQUEsUUFDbEMsV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsY0FBYztBQUFBLFFBQ2QsT0FBTztBQUFBLFFBQ1AsbUJBQW1CO0FBQUEsUUFDbkIsWUFBWTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFFUixpQkFBVyxVQUFVLGVBQWU7QUFDbEMsY0FBTSxNQUFNLE9BQU87QUFDbkIsY0FBTSxRQUFRLElBQUksY0FBQUEsUUFBTyxPQUFPLE9BQU8sSUFBSSxJQUFJLENBQUMsTUFBTSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxRQUFRLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxDQUFDO0FBQ3hGLGNBQU0sVUFBVSxNQUFNLFVBQVUsRUFBRTtBQUdsQyxVQUFFLFVBQVUsSUFBSSxPQUFVLElBQUk7QUFDOUIsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLFFBQVEsQ0FBQyxFQUFFLEdBQUcsUUFBUSxDQUFDLEVBQUUsQ0FBQztBQUNuQyxpQkFBUyxJQUFJLEdBQUcsSUFBSSxRQUFRLFFBQVEsSUFBSyxHQUFFLE9BQU8sUUFBUSxDQUFDLEVBQUUsR0FBRyxRQUFRLENBQUMsRUFBRSxDQUFDO0FBQzVFLFVBQUUsV0FBVztBQUdiLFVBQUUsVUFBVSxJQUFJLE9BQVUsSUFBSTtBQUM5QixVQUFFLFVBQVU7QUFDWixVQUFFLE9BQU8sUUFBUSxDQUFDLEVBQUUsR0FBRyxRQUFRLENBQUMsRUFBRSxDQUFDO0FBQ25DLGlCQUFTLElBQUksR0FBRyxJQUFJLFFBQVEsUUFBUSxJQUFLLEdBQUUsT0FBTyxRQUFRLENBQUMsRUFBRSxHQUFHLFFBQVEsQ0FBQyxFQUFFLENBQUM7QUFDNUUsVUFBRSxXQUFXO0FBR2IsVUFBRSxVQUFVLElBQUksT0FBVSxJQUFJO0FBQzlCLFVBQUUsVUFBVTtBQUNaLFVBQUUsT0FBTyxRQUFRLENBQUMsRUFBRSxHQUFHLFFBQVEsQ0FBQyxFQUFFLENBQUM7QUFDbkMsaUJBQVMsSUFBSSxHQUFHLElBQUksUUFBUSxRQUFRLElBQUssR0FBRSxPQUFPLFFBQVEsQ0FBQyxFQUFFLEdBQUcsUUFBUSxDQUFDLEVBQUUsQ0FBQztBQUM1RSxVQUFFLFdBQVc7QUFHYixVQUFFLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDL0IsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLFFBQVEsQ0FBQyxFQUFFLEdBQUcsUUFBUSxDQUFDLEVBQUUsQ0FBQztBQUNuQyxpQkFBUyxJQUFJLEdBQUcsSUFBSSxRQUFRLFFBQVEsSUFBSyxHQUFFLE9BQU8sUUFBUSxDQUFDLEVBQUUsR0FBRyxRQUFRLENBQUMsRUFBRSxDQUFDO0FBQzVFLFVBQUUsV0FBVztBQUdiLGNBQU0sUUFBUSxRQUFRLEtBQUssTUFBTSxRQUFRLFNBQVMsSUFBSSxDQUFDO0FBQ3ZELGFBQUssSUFDRixLQUFLLE1BQU0sR0FBRyxNQUFNLElBQUksSUFBSSxPQUFPLEtBQUssWUFBWSxHQUFHO0FBQUEsVUFDdEQsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsaUJBQWlCO0FBQUEsVUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUN4QixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxDQUFDO0FBQUEsTUFDZjtBQUFBLElBQ0Y7QUFBQSxJQUVRLDRCQUFrQztBQUN4QyxpQkFBVyxRQUFRLEtBQUssT0FBTztBQUM3QixpQkFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsZ0JBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFDdEMsZ0JBQU0sT0FBTyxLQUFLLE9BQU8sSUFBSSxLQUFLLElBQUksY0FBYztBQUNwRCxlQUFLLE1BQU0sS0FBSztBQUFBLFlBQ2QsR0FBRyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsWUFDaEMsR0FBRyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsWUFDaEMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMxQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzFDLE1BQU0sSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzFCLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzlCLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUN0QixTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMvQixPQUFPLElBQUksTUFBTSxJQUFJLFdBQVcsSUFBSSxNQUFNLElBQUksVUFBVztBQUFBLFVBQzNELENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFVBQUksS0FBSyxNQUFNLFVBQVU7QUFDdkIsYUFBSyxPQUFPO0FBQUEsVUFDVixHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUFBLFVBQzlELEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsSUFBSSxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsRUFBRTtBQUFBLFVBQ2hFLE1BQU0sS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLElBQUk7QUFBQSxVQUNwRSxNQUFNLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxJQUFJO0FBQUEsVUFDcEUsT0FBTyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSztBQUFBLFVBQ3RFLE9BQU8sS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUs7QUFBQSxVQUN0RSxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsT0FBTyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSztBQUFBLFVBQ3RFLEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxRQUNoRTtBQUVBLGFBQUssS0FBSyxNQUFNLEdBQUcsUUFBUSxNQUFNO0FBQy9CLGNBQUksS0FBSyxXQUFXLGFBQWEsQ0FBQyxLQUFLLE9BQVEsTUFBSyxtQkFBbUI7QUFBQSxRQUN6RSxDQUFDO0FBQ0QsYUFBSyxLQUFLLEVBQUUsR0FBRyxRQUFRLE1BQU07QUFDM0IsY0FBSSxLQUFLLFdBQVcsYUFBYSxDQUFDLEtBQUssT0FBUSxNQUFLLG1CQUFtQjtBQUFBLFFBQ3pFLENBQUM7QUFDRCxhQUFLLEtBQUssTUFBTSxHQUFHLFFBQVEsTUFBTTtBQUMvQixjQUFJLEtBQUssV0FBVyxhQUFhLENBQUMsS0FBSyxPQUFRLE1BQUssb0JBQW9CO0FBQUEsUUFDMUUsQ0FBQztBQUNELGFBQUssS0FBSyxFQUFFLEdBQUcsUUFBUSxNQUFNO0FBQzNCLGNBQUksS0FBSyxVQUFVO0FBQ2pCLGtCQUFNLFFBQVEsS0FBSyxTQUFTLE1BQU0sV0FBVztBQUM3QyxpQkFBSyxTQUFTLElBQUksYUFBYSxLQUFLO0FBQUEsVUFDdEM7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELFlBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxPQUFRO0FBQzlDLGFBQUssVUFBVSxNQUFNLGtCQUFrQjtBQUN2QyxhQUFLLGNBQWM7QUFDbkIsY0FBTSxLQUFLLEtBQUssUUFBUSxLQUFLLGNBQWMsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUMvRCxhQUFLLGdCQUFnQixHQUFHO0FBQ3hCLGFBQUssZ0JBQWdCLEdBQUc7QUFBQSxNQUMxQixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELFlBQUksQ0FBQyxLQUFLLGVBQWUsS0FBSyxXQUFXLGFBQWEsS0FBSyxPQUFRO0FBQ25FLGNBQU0sS0FBSyxLQUFLLFFBQVEsS0FBSyxjQUFjLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFDL0QsYUFBSyxnQkFBZ0IsR0FBRztBQUN4QixhQUFLLGdCQUFnQixHQUFHO0FBQUEsTUFDMUIsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGFBQWEsTUFBTTtBQUMvQixhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsc0JBQXNCLFVBQXFDO0FBQ2pFLFlBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxTQUFTLEtBQUs7QUFDdEMsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLFNBQVMsTUFBTTtBQUN2QyxZQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsQ0FBQztBQUU1QixZQUFNLE9BQU8sY0FBQUEsUUFBTyxLQUFLLE1BQU0sU0FBUyxLQUFLLE1BQU0sSUFBSTtBQUN2RCxXQUFLLFFBQVEsS0FBSyxRQUFRLElBQUk7QUFBQSxJQUNoQztBQUFBO0FBQUEsSUFJQSxlQUFxQjtBQUNuQixXQUFLLFVBQVUsTUFBTSxrQkFBa0I7QUFDdkMsVUFBSSxLQUFLLFdBQVcsY0FBYyxLQUFLLFdBQVcsV0FBVztBQUMzRCxhQUFLLE1BQU0sUUFBUTtBQUNuQixhQUFLLFNBQVM7QUFDZDtBQUFBLE1BQ0Y7QUFDQSxXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVM7QUFDZCxXQUFLLFVBQVUsSUFBSSxVQUFVLFNBQVM7QUFDdEMsV0FBSyxVQUFVLElBQUksZUFBZSxLQUFLLFlBQVk7QUFDbkQsV0FBSyxVQUFVLElBQUksZ0JBQWdCLEtBQUssT0FBTyxLQUFLLFFBQVE7QUFBQSxJQUM5RDtBQUFBLElBRUEsaUJBQXVCO0FBQ3JCLFdBQUssVUFBVSxNQUFNLGtCQUFrQjtBQUN2QyxXQUFLLFNBQVM7QUFDZCxXQUFLLE1BQU0sUUFBUTtBQUVuQixXQUFLLEtBQUssWUFBWSxHQUFHLE1BQU07QUFDN0IsYUFBSyxVQUFVLElBQUksVUFBVSxTQUFTO0FBQ3RDLGFBQUssVUFBVSxJQUFJLGVBQWUsS0FBSyxZQUFZO0FBQUEsTUFDckQsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLGdCQUFzQjtBQUNwQixXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVM7QUFDZCxXQUFLLFVBQVUsSUFBSSxhQUFhO0FBQUEsSUFDbEM7QUFBQSxJQUVBLGVBQXFCO0FBQ25CLFdBQUssZUFBZTtBQUNwQixXQUFLLFVBQVUsSUFBSSxlQUFlLEVBQUU7QUFBQSxJQUN0QztBQUFBLElBRUEsVUFBVSxPQUFzQjtBQUM5QixXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRUEscUJBQTJCO0FBQ3pCLFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxPQUFRO0FBQzlDLFVBQUksQ0FBQyxLQUFLLE1BQU0sb0JBQW9CLEtBQUssTUFBTSxTQUFTLElBQUk7QUFDMUQsYUFBSyxhQUFhLEtBQUssTUFBTSxHQUFHLEtBQUssTUFBTSxJQUFJLElBQUksZUFBZSxTQUFTO0FBQzNFO0FBQUEsTUFDRjtBQUNBLFdBQUssTUFBTSxtQkFBbUIsQ0FBQyxLQUFLLE1BQU07QUFDMUMsV0FBSyxVQUFVLE1BQU0sZUFBZSxLQUFLLE1BQU0sZ0JBQWdCO0FBQy9ELFdBQUs7QUFBQSxRQUNILEtBQUssTUFBTTtBQUFBLFFBQ1gsS0FBSyxNQUFNLElBQUk7QUFBQSxRQUNmLEtBQUssTUFBTSxtQkFBbUIsaUNBQThCO0FBQUEsUUFDNUQsS0FBSyxNQUFNLG1CQUFtQixZQUFZO0FBQUEsTUFDNUM7QUFBQSxJQUNGO0FBQUEsSUFFQSxzQkFBNEI7QUFDMUIsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLE9BQVE7QUFDOUMsVUFBSSxLQUFLLE1BQU0sZUFBZSxLQUFLLEtBQUssTUFBTSxnQkFBZ0IsRUFBRztBQUNqRSxVQUFJLEtBQUssTUFBTSxVQUFVLElBQUk7QUFDM0IsYUFBSyxhQUFhLEtBQUssTUFBTSxHQUFHLEtBQUssTUFBTSxJQUFJLElBQUksa0JBQWtCLFNBQVM7QUFDOUU7QUFBQSxNQUNGO0FBRUEsWUFBTSxhQUFhLEtBQUssSUFBSSxLQUFLLE1BQU0sU0FBUyxFQUFFO0FBQ2xELFdBQUssTUFBTSxVQUFVLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLFVBQVU7QUFDaEUsWUFBTSxhQUFhLEtBQUssTUFBTSxhQUFhLElBQUk7QUFDL0MsV0FBSyxNQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLFNBQVMsVUFBVTtBQUNoRSxXQUFLLE1BQU0sZUFBZTtBQUUxQixXQUFLLFVBQVUsTUFBTSxpQkFBaUI7QUFDdEMsV0FBSyxhQUFhLE1BQU0sQ0FBQztBQUN6QixVQUFJLE9BQU8sY0FBYyxlQUFlLFVBQVUsU0FBUztBQUN6RCxrQkFBVSxRQUFRLEVBQUU7QUFBQSxNQUN0QjtBQUdBLFdBQUssV0FBVyxLQUFLO0FBQUEsUUFDbkIsR0FBRyxLQUFLLE1BQU07QUFBQSxRQUNkLEdBQUcsS0FBSyxNQUFNO0FBQUEsUUFDZCxRQUFRO0FBQUEsUUFDUixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsTUFDVCxDQUFDO0FBRUQsVUFBSSxVQUFVO0FBQ2QsZUFBUyxJQUFJLEtBQUssU0FBUyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbEQsY0FBTSxJQUFJLEtBQUssU0FBUyxDQUFDO0FBQ3pCLGNBQU0sSUFBSSxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEtBQUssTUFBTSxHQUFHLEtBQUssTUFBTSxHQUFHLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDM0UsWUFBSSxJQUFJLEtBQUs7QUFDWCxZQUFFLE9BQU8sUUFBUTtBQUNqQixlQUFLLFNBQVMsT0FBTyxHQUFHLENBQUM7QUFDekI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFlBQU0sTUFDSixVQUFVLElBQ04sbUJBQW1CLFVBQVUsZ0JBQVcsT0FBTyxvQkFDL0MsbUJBQW1CLEtBQUssTUFBTSxVQUFVLENBQUMsa0JBQWEsVUFBVTtBQUN0RSxXQUFLLGFBQWEsS0FBSyxNQUFNLEdBQUcsS0FBSyxNQUFNLElBQUksSUFBSSxLQUFLLFNBQVM7QUFFakUsV0FBSyxTQUFTLFNBQVMsS0FBSyxVQUFVO0FBRXRDLFVBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixhQUFLLGVBQWU7QUFDcEIsYUFBSyxVQUFVLElBQUksZUFBZSxFQUFFO0FBQ3BDLGFBQUssYUFBYSxLQUFLLE1BQU0sR0FBRyxLQUFLLE1BQU0sSUFBSSxJQUFJLHNCQUFzQixTQUFTO0FBQUEsTUFDcEY7QUFBQSxJQUNGO0FBQUEsSUFFQSxtQkFBbUI7QUFDakIsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUssTUFBTSxLQUFLLFVBQVUsU0FBUyxDQUFDO0FBQUEsUUFDM0MsT0FBTyxLQUFLLE1BQU0sS0FBSyxPQUFPLFFBQVEsT0FBTyxFQUFFO0FBQUEsUUFDL0MsUUFBUTtBQUFBLFVBQ04sR0FBRyxLQUFLLE1BQU0sS0FBSyxPQUFPLEtBQUssWUFBWSxDQUFDO0FBQUEsVUFDNUMsR0FBRyxLQUFLLE1BQU0sS0FBSyxPQUFPLEtBQUssWUFBWSxDQUFDO0FBQUEsVUFDNUMsUUFBUSxLQUFLLE1BQU0sS0FBSyxPQUFPLFVBQVUsR0FBRztBQUFBLFVBQzVDLFNBQVMsS0FBSyxNQUFNLEtBQUssT0FBTyxXQUFXLEVBQUU7QUFBQSxVQUM3QyxNQUFNLEtBQUssTUFBTSxLQUFLLE9BQU8sUUFBUSxHQUFHO0FBQUEsVUFDeEMsa0JBQWtCLFFBQVEsS0FBSyxPQUFPLGdCQUFnQjtBQUFBLFFBQ3hEO0FBQUEsUUFDQSxVQUFVLEVBQUUsR0FBSSxLQUFLLFlBQVksQ0FBQyxFQUFHO0FBQUEsUUFDckMsY0FBYyxLQUFLO0FBQUEsUUFDbkIsUUFBUSxLQUFLO0FBQUEsTUFDZjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBSVMsT0FBTyxPQUFlLE9BQXFCO0FBQ2xELFlBQU0sS0FBSyxLQUFLLElBQUksUUFBUSxLQUFNLElBQUk7QUFDdEMsV0FBSyxlQUFlLEVBQUU7QUFBQSxJQUN4QjtBQUFBLElBRUEsZUFBZSxJQUFrQjtBQUMvQixVQUFJLE1BQU0sRUFBRztBQUdiLFVBQUksS0FBSyxXQUFXLFNBQVM7QUFDM0IsYUFBSyxXQUFXO0FBQ2hCLGFBQUsscUJBQXFCLElBQUksS0FBSztBQUNuQyxhQUFLLHlCQUF5QixFQUFFO0FBQ2hDLGFBQUssWUFBWTtBQUFBLFVBQ2YsWUFBWSxJQUFJLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxJQUFJO0FBQUEsVUFDaEQsWUFBWSxJQUFJLE1BQU0sS0FBSyxJQUFJLEtBQUssVUFBVSxJQUFJLElBQUk7QUFBQSxRQUN4RDtBQUNBLGFBQUssWUFBWSxZQUFZLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxJQUFJLElBQUk7QUFDakUsYUFBSyxxQkFBcUI7QUFDMUI7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFVBQVUsS0FBSyxXQUFXLFlBQVk7QUFDN0MsYUFBSyxxQkFBcUI7QUFDMUI7QUFBQSxNQUNGO0FBRUEsV0FBSyxXQUFXO0FBRWhCLFdBQUssa0JBQWtCLEVBQUU7QUFDekIsV0FBSyxnQkFBZ0IsRUFBRTtBQUN2QixXQUFLLHFCQUFxQixJQUFJLElBQUk7QUFDbEMsV0FBSyxlQUFlLEVBQUU7QUFDdEIsV0FBSyx5QkFBeUIsRUFBRTtBQUNoQyxXQUFLLGVBQWUsRUFBRTtBQUN0QixXQUFLLHdCQUF3QjtBQUU3QixVQUFJLEtBQUssbUJBQW1CLEdBQUc7QUFDN0IsYUFBSyxtQkFBbUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxtQkFBbUIsRUFBRTtBQUM5RCxjQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLLHVCQUF1QjtBQUMvRCxjQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLLHVCQUF1QjtBQUMvRCxhQUFLLFFBQVEsS0FBSyxnQkFBZ0IsSUFBSSxFQUFFO0FBQUEsTUFDMUMsT0FBTztBQUNMLGFBQUssUUFBUSxLQUFLLGdCQUFnQixHQUFHLENBQUM7QUFBQSxNQUN4QztBQUVBLFdBQUsscUJBQXFCO0FBQzFCLFdBQUsseUJBQXlCO0FBRTlCLFdBQUssZ0JBQWdCO0FBQ3JCLFVBQUksS0FBSyxnQkFBZ0IsTUFBTTtBQUM3QixhQUFLLGVBQWU7QUFDcEIsYUFBSyxVQUFVLElBQUksZ0JBQWdCLEtBQUssT0FBTyxLQUFLLFFBQVE7QUFBQSxNQUM5RDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUFrQixJQUFrQjtBQUUxQyxVQUFJLEtBQUssTUFBTSxlQUFlLEVBQUcsTUFBSyxNQUFNLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLGVBQWUsRUFBRTtBQUNuRyxVQUFJLEtBQUssTUFBTSxjQUFjLEVBQUcsTUFBSyxNQUFNLGNBQWMsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLGNBQWMsRUFBRTtBQUVoRyxVQUFJLEtBQUssTUFBTSxnQkFBZ0IsR0FBRztBQUNoQyxhQUFLLE1BQU0sZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxnQkFBZ0IsRUFBRTtBQUNwRSxhQUFLLE1BQU0sVUFBVSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sVUFBVSxLQUFLLEVBQUU7QUFDOUQsYUFBSyxNQUFNLE1BQU0sS0FBSyxJQUFJLE1BQU0sRUFBRTtBQUNsQyxhQUFLLE1BQU0sTUFBTSxLQUFLLElBQUksTUFBTSxFQUFFO0FBQ2xDLGFBQUssTUFBTSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssTUFBTSxJQUFJLEtBQUssTUFBTSxLQUFLLElBQUksSUFBSSxjQUFjLEVBQUU7QUFDeEYsYUFBSyxNQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxNQUFNLElBQUksS0FBSyxNQUFNLEtBQUssSUFBSSxJQUFJLGVBQWUsRUFBRTtBQUN6RixhQUFLLFlBQVksWUFBWSxLQUFLLE1BQU0sR0FBRyxLQUFLLE1BQU0sQ0FBQztBQUN2RDtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUs7QUFDVCxVQUFJLEtBQUs7QUFFVCxVQUFJLEtBQUssTUFBTTtBQUNiLFlBQUksS0FBSyxLQUFLLEtBQUssVUFBVSxLQUFLLEtBQUssRUFBRSxPQUFRLE9BQU07QUFDdkQsWUFBSSxLQUFLLEtBQUssTUFBTSxVQUFVLEtBQUssS0FBSyxFQUFFLE9BQVEsT0FBTTtBQUN4RCxZQUFJLEtBQUssS0FBSyxHQUFHLFVBQVUsS0FBSyxLQUFLLEVBQUUsT0FBUSxPQUFNO0FBQ3JELFlBQUksS0FBSyxLQUFLLEtBQUssVUFBVSxLQUFLLEtBQUssRUFBRSxPQUFRLE9BQU07QUFBQSxNQUN6RDtBQUdBLFlBQU0sT0FBTyxVQUFVLGNBQWMsVUFBVSxZQUFZLElBQUksQ0FBQztBQUNoRSxZQUFNLE1BQU0sS0FBSyxDQUFDO0FBQ2xCLFVBQUksS0FBSztBQUNQLGNBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksT0FBTyxJQUFJLEtBQUssQ0FBQyxJQUFJO0FBQzdELGNBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksT0FBTyxJQUFJLEtBQUssQ0FBQyxJQUFJO0FBQzdELFlBQUksT0FBTyxLQUFLLE9BQU8sR0FBRztBQUN4QixlQUFLO0FBQ0wsZUFBSztBQUFBLFFBQ1A7QUFDQSxjQUFNLFVBQVUsUUFBUSxJQUFJLFFBQVEsQ0FBQyxHQUFHLFdBQVcsSUFBSSxRQUFRLENBQUMsR0FBRyxPQUFPO0FBQzFFLFlBQUksV0FBVyxDQUFDLEtBQUssZ0JBQWlCLE1BQUssbUJBQW1CO0FBQzlELGFBQUssa0JBQWtCO0FBRXZCLGNBQU0sVUFBVSxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsV0FBVyxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFDMUUsWUFBSSxXQUFXLENBQUMsS0FBSyxnQkFBaUIsTUFBSyxvQkFBb0I7QUFDL0QsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QjtBQUdBLFVBQUksT0FBTyxLQUFLLE9BQU8sS0FBSyxLQUFLLGFBQWE7QUFDNUMsY0FBTSxLQUFLLEtBQUssZ0JBQWdCLEtBQUssTUFBTTtBQUMzQyxjQUFNLEtBQUssS0FBSyxnQkFBZ0IsS0FBSyxNQUFNO0FBQzNDLGNBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSSxFQUFFO0FBQzlCLFlBQUksT0FBTyxJQUFJO0FBQ2IsZ0JBQU0sV0FBVyxLQUFLLElBQUksR0FBRyxPQUFPLEdBQUc7QUFDdkMsZUFBTSxLQUFLLE9BQVE7QUFDbkIsZUFBTSxLQUFLLE9BQVE7QUFBQSxRQUNyQjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLE1BQU0sS0FBSyxNQUFNLElBQUksRUFBRTtBQUM3QixVQUFJLE1BQU0sR0FBRztBQUNYLGNBQU07QUFDTixjQUFNO0FBQUEsTUFDUjtBQUVBLFlBQU0sY0FBYyxLQUFLLE1BQU0sU0FBUyxJQUFJLE1BQU07QUFDbEQsV0FBSyxNQUFNLE1BQU0sS0FBSyxjQUFjO0FBQ3BDLFdBQUssTUFBTSxNQUFNLEtBQUssY0FBYztBQUdwQyxZQUFNLE9BQU8sS0FBSyxJQUFJLE1BQU0sRUFBRTtBQUM5QixXQUFLLE1BQU0sTUFBTTtBQUNqQixXQUFLLE1BQU0sTUFBTTtBQUVqQixZQUFNLFdBQVc7QUFDakIsWUFBTSxRQUFRLEtBQUssTUFBTSxLQUFLLE1BQU0sSUFBSSxLQUFLLE1BQU0sRUFBRTtBQUNyRCxVQUFJLFFBQVEsVUFBVTtBQUNwQixhQUFLLE1BQU0sS0FBTSxLQUFLLE1BQU0sS0FBSyxRQUFTO0FBQzFDLGFBQUssTUFBTSxLQUFNLEtBQUssTUFBTSxLQUFLLFFBQVM7QUFBQSxNQUM1QztBQUVBLFdBQUssTUFBTSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssTUFBTSxJQUFJLEtBQUssTUFBTSxLQUFLLElBQUksSUFBSSxjQUFjLEVBQUU7QUFDeEYsV0FBSyxNQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxNQUFNLElBQUksS0FBSyxNQUFNLEtBQUssSUFBSSxJQUFJLGVBQWUsRUFBRTtBQUd6RixVQUFJLE1BQU0sTUFBTTtBQUNkLGNBQU0sY0FBYyxLQUFLLE1BQU0sSUFBSSxFQUFFO0FBQ3JDLGFBQUssTUFBTSxRQUFRLGNBQUFBLFFBQU8sS0FBSyxNQUFNLFNBQVMsS0FBSyxNQUFNLE9BQU8sYUFBYSxNQUFNLEVBQUU7QUFDckYsYUFBSyxvQkFBb0I7QUFDekIsWUFBSSxLQUFLLG1CQUFtQixNQUFNO0FBQ2hDLGVBQUssbUJBQW1CO0FBQ3hCLGVBQUssVUFBVSxNQUFNLGtCQUFrQjtBQUFBLFFBQ3pDO0FBRUEsWUFBSSxLQUFLLE9BQU8sSUFBSSxNQUFNO0FBQ3hCLGdCQUFNLFFBQVEsS0FBSyxNQUFNLElBQUksS0FBSyxJQUFJLEtBQUssTUFBTSxLQUFLLElBQUk7QUFDMUQsZ0JBQU0sUUFBUSxLQUFLLE1BQU0sSUFBSSxLQUFLLElBQUksS0FBSyxNQUFNLEtBQUssSUFBSTtBQUMxRCxlQUFLLE1BQU0sS0FBSztBQUFBLFlBQ2QsR0FBRyxTQUFTLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUNuQyxHQUFHLFNBQVMsS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFlBQ25DLElBQUksQ0FBQyxLQUFLLElBQUksS0FBSyxNQUFNLEtBQUssSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUMvRCxJQUFJLENBQUMsS0FBSyxJQUFJLEtBQUssTUFBTSxLQUFLLElBQUksTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsWUFDL0QsTUFBTTtBQUFBLFlBQ04sT0FBTztBQUFBLFlBQ1AsTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFlBQ1QsT0FBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBR0EsV0FBSyxZQUFZLFlBQVksS0FBSyxNQUFNLEdBQUcsS0FBSyxNQUFNLENBQUM7QUFDdkQsV0FBSyxZQUFZLFlBQVksS0FBSyxNQUFNLFFBQVEsS0FBSyxLQUFLLENBQUM7QUFHM0QsVUFBSSxLQUFLLE1BQU0sa0JBQWtCO0FBQy9CLGFBQUssTUFBTSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxTQUFTLE1BQU0sRUFBRTtBQUM1RCxhQUFLLE1BQU0sVUFBVSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sVUFBVSxPQUFPLEVBQUU7QUFDakUsWUFBSSxLQUFLLE1BQU0sVUFBVSxHQUFHO0FBQzFCLGVBQUssTUFBTSxtQkFBbUI7QUFDOUIsZUFBSyxhQUFhLEtBQUssTUFBTSxHQUFHLEtBQUssTUFBTSxJQUFJLElBQUksNkJBQTZCLFNBQVM7QUFBQSxRQUMzRjtBQUFBLE1BQ0YsT0FBTztBQUVMLGFBQUssTUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxTQUFTLE1BQU0sRUFBRTtBQUM5RCxhQUFLLE1BQU0sVUFBVSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sVUFBVSxNQUFNLEVBQUU7QUFBQSxNQUNqRTtBQUdBLFVBQUksS0FBSyxNQUFNLFdBQVcsSUFBSTtBQUM1QixhQUFLLGlCQUFpQixpQkFBaUI7QUFBQSxNQUN6QztBQUNBLFVBQUksS0FBSyxNQUFNLFdBQVcsTUFBTTtBQUM5QixhQUFLLE1BQU0sZ0JBQWdCO0FBQzNCLGFBQUssTUFBTSxtQkFBbUI7QUFDOUIsYUFBSyxNQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFNBQVMsRUFBRTtBQUN0RCxhQUFLLE1BQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sT0FBTyxDQUFDO0FBQ2pELGFBQUssVUFBVSxNQUFNLGtCQUFrQjtBQUN2QyxhQUFLLGFBQWEsTUFBTSxDQUFDO0FBQ3pCLGFBQUssYUFBYSxLQUFLLE1BQU0sR0FBRyxLQUFLLE1BQU0sSUFBSSxJQUFJLCtCQUErQixTQUFTO0FBQUEsTUFDN0Y7QUFHQSxVQUFJLEtBQUssaUJBQWlCLEtBQUssS0FBSyxVQUFVLFNBQVMsR0FBRztBQUN4RCxjQUFNLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDOUIsY0FBTSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsS0FBSyxNQUFNLEdBQUcsS0FBSyxNQUFNLEdBQUcsTUFBTSxJQUFJLEdBQUcsTUFBTSxJQUFJLENBQUM7QUFDM0YsWUFBSSxJQUFJLEtBQUs7QUFDWCxlQUFLLGVBQWU7QUFDcEIsZUFBSyxVQUFVLElBQUksZUFBZSxDQUFDO0FBQUEsUUFDckM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLElBQWtCO0FBQ3hDLFVBQUksb0JBQW9CO0FBQ3hCLFVBQUksY0FBYztBQUVsQixpQkFBVyxNQUFNLEtBQUssV0FBVztBQUMvQixjQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxLQUFLLE1BQU0sR0FBRyxLQUFLLE1BQU0sR0FBRyxHQUFHLElBQUksR0FBRyxHQUFHLElBQUksQ0FBQztBQUNyRixZQUFJLElBQUksYUFBYTtBQUNuQix3QkFBYztBQUNkLGdCQUFNLFNBQVMsY0FBYyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sR0FBRyxJQUFJLFFBQVE7QUFDakUsOEJBQW9CLFNBQVMsR0FBRyxPQUFPLElBQUksV0FBTSxHQUFHLElBQUksSUFBSSxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQzFFO0FBR0EsY0FBTSxRQUFRLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxNQUFNLEdBQUcsSUFBSSxJQUFJLElBQUksSUFBSTtBQUN0RSxXQUFHLE9BQU8sU0FBUyxHQUFHLFNBQVMsT0FBTyxLQUFLO0FBRTNDLFlBQUksQ0FBQyxHQUFHLFVBQVUsSUFBSSxLQUFLO0FBRXpCLGdCQUFNLFdBQVcsS0FBSyxNQUFNLG1CQUFtQixPQUFPO0FBQ3RELGFBQUcsV0FBVyxLQUFLLElBQUksR0FBRyxHQUFHLFdBQVcsV0FBVyxFQUFFO0FBQ3JELGNBQUksR0FBRyxZQUFZLEdBQUc7QUFDcEIsZUFBRyxTQUFTO0FBQ1osZUFBRyxPQUFPLFFBQVEsT0FBUTtBQUMxQixlQUFHLE1BQU0sUUFBUSxHQUFHLEdBQUcsSUFBSSxJQUFJO0FBQUEsVUFBYSxHQUFHLElBQUksVUFBVSxLQUFLO0FBQ2xFLGlCQUFLLFNBQVMsbUJBQW1CO0FBQ2pDLGlCQUFLLFNBQVMsU0FBUztBQUN2QixpQkFBSyxNQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLFNBQVMsRUFBRTtBQUN4RCxpQkFBSyxNQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLE9BQU8sQ0FBQztBQUVuRCxpQkFBSyxVQUFVLE1BQU0saUJBQWlCO0FBQ3RDLGlCQUFLLFdBQVcsS0FBSztBQUFBLGNBQ25CLEdBQUcsR0FBRyxJQUFJO0FBQUEsY0FDVixHQUFHLEdBQUcsSUFBSTtBQUFBLGNBQ1YsUUFBUTtBQUFBLGNBQ1IsV0FBVztBQUFBLGNBQ1gsT0FBTztBQUFBLGNBQ1AsT0FBTztBQUFBLFlBQ1QsQ0FBQztBQUNELGlCQUFLLGFBQWEsR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLElBQUksSUFBSSx3QkFBd0IsU0FBUztBQUU1RSxnQkFBSSxLQUFLLGdCQUFnQixLQUFLLEtBQUssZ0JBQWdCLEdBQUc7QUFDcEQsbUJBQUssZUFBZTtBQUNwQixtQkFBSyxVQUFVLElBQUksZUFBZSxDQUFDO0FBQUEsWUFDckM7QUFFQSxpQkFBSyxpQkFBaUIsZUFBZTtBQUFBLFVBQ3ZDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLFNBQVMsYUFBYTtBQUFBLElBQzdCO0FBQUEsSUFFUSxxQkFBcUIsSUFBWSxhQUE0QjtBQUNuRSxVQUFJLGlCQUFpQjtBQUVyQixpQkFBVyxRQUFRLEtBQUssT0FBTztBQUM3QixhQUFLLG1CQUFtQixLQUFLO0FBQzdCLGFBQUssT0FBTyxZQUFZLEtBQUssT0FBTyxXQUFXLE9BQU8sRUFBRTtBQUd4RCxZQUFJLEtBQUssTUFBTSxTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUksTUFBTTtBQUNuRCxnQkFBTSxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUN0QyxnQkFBTSxRQUFRLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDbkMsZUFBSyxNQUFNLEtBQUs7QUFBQSxZQUNkLEdBQUcsS0FBSyxJQUFJLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFlBQ3hDLEdBQUcsS0FBSyxJQUFJLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFlBQ3hDLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFlBQ3BCLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFlBQ3BCLE1BQU0sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzVCLE9BQU87QUFBQSxZQUNQLE1BQU07QUFBQSxZQUNOLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQy9CLE9BQU8sS0FBSyxPQUFPLElBQUksT0FBTyxXQUFXO0FBQUEsVUFDM0MsQ0FBQztBQUFBLFFBQ0g7QUFFQSxZQUFJLENBQUMsWUFBYTtBQUdsQixhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixlQUFLLGFBQWEsS0FBSyxJQUFJLG1CQUFtQixLQUFLLE9BQU8sSUFBSTtBQUM5RCxlQUFLLGNBQWM7QUFDbkIsZUFBSyxhQUFhLEtBQUssTUFBTSxLQUFLLE1BQU0sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sSUFBSSxLQUFLLElBQUksQ0FBQyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFDN0csZUFBSyxXQUFXLEtBQUs7QUFBQSxZQUNuQixHQUFHLEtBQUssSUFBSTtBQUFBLFlBQ1osR0FBRyxLQUFLLElBQUk7QUFBQSxZQUNaLFFBQVE7QUFBQSxZQUNSLFdBQVcsS0FBSyxJQUFJLGNBQWM7QUFBQSxZQUNsQyxPQUFPO0FBQUEsWUFDUCxPQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLFlBQUksS0FBSyxjQUFjLEdBQUc7QUFDeEIsZUFBSyxjQUFjLEtBQUssSUFBSSxHQUFHLEtBQUssY0FBYyxFQUFFO0FBQUEsUUFDdEQ7QUFHQSxjQUFNLGNBQWMsY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxLQUFLLE1BQU0sR0FBRyxLQUFLLE1BQU0sR0FBRyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksQ0FBQztBQUNuRyxhQUFLLHFCQUFxQjtBQUMxQixZQUFJLEtBQUsscUJBQXFCLEtBQUssY0FBYyxPQUFPLEtBQUssU0FBUyxTQUFTLElBQUk7QUFDakYsZUFBSyxvQkFBb0IsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUMvQyxlQUFLLG1CQUFtQixJQUFJO0FBQUEsUUFDOUI7QUFHQSxZQUFJLGVBQWUsS0FBSyxJQUFJLGFBQWE7QUFDdkMsMkJBQWlCO0FBQ2pCLGVBQUssU0FBUyxhQUFhLFVBQVUsS0FBSyxJQUFJLElBQUk7QUFFbEQsZ0JBQU0sT0FBTyxLQUFLLE1BQU0sbUJBQW1CLE1BQU07QUFDakQsZ0JBQU0sWUFBWSxPQUFPLFFBQVEsSUFBSSxjQUFjLEtBQUssSUFBSTtBQUU1RCxnQkFBTSxTQUFTLE1BQU0sS0FBSyxJQUFJLGFBQWEsT0FBTyxZQUFZO0FBQzlELGdCQUFNLFdBQVcsTUFBTSxLQUFLLElBQUksZUFBZSxPQUFPLFlBQVk7QUFDbEUsZ0JBQU0sWUFBWSxNQUFNLE9BQU8sWUFBWTtBQUUzQyxlQUFLLFNBQVMsWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLFNBQVMsWUFBWSxNQUFNO0FBQ3hFLGVBQUssU0FBUyxlQUFlLEtBQUssSUFBSSxLQUFLLEtBQUssU0FBUyxlQUFlLFFBQVE7QUFDaEYsZUFBSyxTQUFTLGVBQWUsS0FBSyxJQUFJLEtBQUssS0FBSyxTQUFTLGVBQWUsU0FBUztBQUNqRixlQUFLLFNBQVMsVUFBVSxTQUFTLFdBQVcsYUFBYTtBQUd6RCxlQUFLLE1BQU0sVUFBVSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sV0FBVyxLQUFLLE1BQU0sbUJBQW1CLE9BQU8sT0FBTyxFQUFFO0FBRXZHLGVBQUssb0JBQW9CO0FBQ3pCLGNBQUksS0FBSyxxQkFBcUIsS0FBSyxNQUFNLG1CQUFtQixPQUFPLE9BQU87QUFDeEUsaUJBQUssbUJBQW1CO0FBQ3hCLGlCQUFLLFVBQVUsTUFBTSxnQkFBZ0IsS0FBSyxNQUFNLGdCQUFnQjtBQUNoRSxrQkFBTSxNQUFNLEtBQUssTUFBTSxtQkFBbUIsZ0NBQXdCO0FBQ2xFLGlCQUFLLGFBQWEsS0FBSyxNQUFNLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTyxJQUFJLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxTQUFTO0FBQUEsVUFDaEc7QUFHQSxjQUFJLEtBQUssY0FBYyxHQUFHO0FBQ3hCLGtCQUFNLFlBQVk7QUFDbEIsaUJBQUssTUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxZQUFZO0FBQ3pELGlCQUFLLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLElBQUksWUFBWTtBQUN6RCxpQkFBSyxVQUFVLE1BQU0sZUFBZTtBQUNwQyxpQkFBSyxpQkFBaUIsb0JBQW9CO0FBQUEsVUFDNUM7QUFHQSxlQUFLLGlCQUFpQixtQkFBbUI7QUFDekMsY0FBSSxLQUFLLFNBQVMsYUFBYSxHQUFJLE1BQUssaUJBQWlCLGNBQWM7QUFDdkUsY0FBSSxLQUFLLFNBQVMsZ0JBQWdCLEdBQUksTUFBSyxpQkFBaUIsY0FBYztBQUUxRSxjQUFJLEtBQUssaUJBQWlCLEtBQUssS0FBSyxTQUFTLGFBQWEsSUFBSTtBQUM1RCxpQkFBSyxlQUFlO0FBQ3BCLGlCQUFLLFVBQVUsSUFBSSxlQUFlLENBQUM7QUFBQSxVQUNyQztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsVUFBSSxDQUFDLGtCQUFrQixLQUFLLE1BQU0sU0FBUyxNQUFNLEtBQUssTUFBTSxPQUFPLE9BQU8sS0FBSyxNQUFNLE9BQU8sR0FBRztBQUM3RixhQUFLLE1BQU0sT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sT0FBTyxNQUFNLEVBQUU7QUFBQSxNQUM1RDtBQUFBLElBQ0Y7QUFBQSxJQUVRLG1CQUFtQixNQUF5QjtBQUNsRCxZQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQ3RDLFlBQU0sUUFBUSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ25DLFlBQU0sSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQ3ZDLFlBQU0sSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQ3ZDLFlBQU0sU0FBUyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsZ0JBQWdCLEVBQUUsU0FBUyxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBRWhGLFdBQUssU0FBUyxLQUFLO0FBQUEsUUFDakI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDcEIsV0FBVyxLQUFLLE9BQU8sSUFBSSxNQUFNLEtBQUssTUFBTSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDbEUsTUFBTTtBQUFBLFFBQ04sU0FBUyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDL0IsWUFBWSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxRQUN0QyxRQUFRO0FBQUEsTUFDVixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZUFBZSxJQUFrQjtBQUN2QyxlQUFTLElBQUksS0FBSyxTQUFTLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNsRCxjQUFNLElBQUksS0FBSyxTQUFTLENBQUM7QUFDekIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxjQUFjLEtBQUs7QUFDckIsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLE9BQU8sWUFBWSxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQzdCLFVBQUUsT0FBTyxZQUFZLEVBQUUsT0FBTyxXQUFXLEVBQUUsV0FBVyxFQUFFO0FBR3hELGNBQU0sU0FBUyxFQUFFLFVBQVUsRUFBRTtBQUM3QixZQUFJLFNBQVMsS0FBSztBQUNoQixZQUFFLE9BQU8sU0FBUyxLQUFLLElBQUksR0FBRyxTQUFTLEdBQUcsQ0FBQztBQUFBLFFBQzdDO0FBRUEsY0FBTSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsS0FBSyxNQUFNLEdBQUcsS0FBSyxNQUFNLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUMzRSxZQUFJLElBQUksS0FBSztBQUNYLGVBQUssaUJBQWlCLGlCQUFpQjtBQUFBLFFBQ3pDO0FBR0EsWUFBSSxJQUFJLEVBQUUsU0FBUyxNQUFNLEtBQUssTUFBTSxlQUFlLEdBQUc7QUFDcEQsZUFBSyxNQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLE9BQU8sRUFBRTtBQUNsRCxlQUFLLE1BQU0sY0FBYztBQUd6QixnQkFBTSxNQUFNLEtBQUssTUFBTSxLQUFLLE1BQU0sSUFBSSxFQUFFLEdBQUcsS0FBSyxNQUFNLElBQUksRUFBRSxDQUFDO0FBQzdELGVBQUssTUFBTSxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDaEMsZUFBSyxNQUFNLEtBQUssS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUVoQyxlQUFLLFVBQVUsTUFBTSxlQUFlO0FBQ3BDLGVBQUssYUFBYSxNQUFNLEVBQUU7QUFDMUIsY0FBSSxPQUFPLGNBQWMsZUFBZSxVQUFVLFNBQVM7QUFDekQsc0JBQVUsUUFBUSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxVQUNoQztBQUdBLGVBQUssWUFBWSxRQUFRLFFBQVEsRUFBRSxZQUFZLGNBQUFBLFFBQU8sVUFBVSxJQUFJO0FBQ3BFLGVBQUssS0FBSyxZQUFZLEtBQUssTUFBTTtBQUMvQixnQkFBSSxLQUFLLGVBQWUsS0FBSyxZQUFZLFFBQVE7QUFDL0MsbUJBQUssWUFBWSxVQUFVLEVBQUUsWUFBWSxjQUFBQSxRQUFPLFVBQVUsUUFBUTtBQUFBLFlBQ3BFO0FBQUEsVUFDRixDQUFDO0FBRUQsZUFBSyxhQUFhLEtBQUssTUFBTSxHQUFHLEtBQUssTUFBTSxJQUFJLElBQUksNEJBQTRCLFNBQVM7QUFFeEYsWUFBRSxPQUFPLFFBQVE7QUFDakIsZUFBSyxTQUFTLE9BQU8sR0FBRyxDQUFDO0FBRXpCLGNBQUksS0FBSyxNQUFNLFFBQVEsR0FBRztBQUN4QixpQkFBSyxpQkFBaUIsS0FBSztBQUFBLFVBQzdCO0FBQ0E7QUFBQSxRQUNGO0FBRUEsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLFlBQUUsT0FBTyxRQUFRO0FBQ2pCLGVBQUssU0FBUyxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzNCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHlCQUF5QixJQUFrQjtBQUNqRCxlQUFTLElBQUksS0FBSyxNQUFNLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUMvQyxjQUFNLElBQUksS0FBSyxNQUFNLENBQUM7QUFDdEIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxZQUFJLEVBQUUsUUFBUSxFQUFFLFNBQVM7QUFDdkIsZUFBSyxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBRUEsZUFBUyxJQUFJLEtBQUssV0FBVyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDcEQsY0FBTSxJQUFJLEtBQUssV0FBVyxDQUFDO0FBQzNCLFVBQUUsV0FBVyxFQUFFLFlBQVksRUFBRSxVQUFVLEtBQUssSUFBSSxHQUFHLEtBQUssR0FBRyxJQUFJLEtBQUs7QUFDcEUsVUFBRSxRQUFRLEtBQUssSUFBSSxHQUFHLElBQUksRUFBRSxTQUFTLEVBQUUsU0FBUztBQUNoRCxZQUFJLEVBQUUsVUFBVSxFQUFFLFdBQVc7QUFDM0IsZUFBSyxXQUFXLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDN0I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsZUFBZSxJQUFrQjtBQUN2QyxlQUFTLElBQUksS0FBSyxTQUFTLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNsRCxjQUFNLElBQUksS0FBSyxTQUFTLENBQUM7QUFDekIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxLQUFLLEtBQUssRUFBRSxLQUFLO0FBQ25CLFVBQUUsS0FBSyxTQUFTLEtBQUssSUFBSSxHQUFHLElBQUksRUFBRSxPQUFPLEVBQUUsT0FBTyxDQUFDO0FBQ25ELFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUztBQUN2QixZQUFFLEtBQUssUUFBUTtBQUNmLGVBQUssU0FBUyxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzNCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxZQUFNLFlBQVksS0FBSyxTQUFTLGtCQUFrQixLQUFLLFNBQVM7QUFDaEUsWUFBTSxVQUFVLEtBQUssU0FBUyxZQUFZO0FBQzFDLFlBQU0sWUFBWSxLQUFLLFNBQVMsZUFBZTtBQUMvQyxZQUFNLGFBQWEsS0FBSyxTQUFTLGVBQWU7QUFDaEQsV0FBSyxTQUFTLG9CQUFvQixLQUFLO0FBQUEsU0FDbkMsWUFBWSxVQUFVLFlBQVksY0FBYyxJQUFLO0FBQUEsTUFDekQ7QUFFQSxVQUNFLENBQUMsS0FBSyxnQkFDTixLQUFLLFNBQVMsbUJBQW1CLEtBQUssU0FBUyxrQkFDL0MsS0FBSyxTQUFTLGFBQWEsT0FDM0IsS0FBSyxTQUFTLGdCQUFnQixPQUM5QixLQUFLLFNBQVMsZ0JBQWdCLEtBQzlCO0FBQ0EsYUFBSyxlQUFlO0FBQ3BCLGFBQUssaUJBQWlCLElBQUk7QUFBQSxNQUM1QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUFpQixTQUF3QjtBQUMvQyxXQUFLLFNBQVMsVUFBVSxZQUFZO0FBQ3BDLFdBQUssU0FBUztBQUNkLFlBQU0sYUFBYSxLQUFLLE1BQU0sS0FBSyxTQUFTLFNBQVMsVUFBVSxNQUFNLEVBQUU7QUFDdkUsV0FBSyxTQUFTLFFBQVE7QUFFdEIsVUFBSSxTQUFTO0FBQ1gsYUFBSyxVQUFVLE1BQU0sb0JBQW9CO0FBQUEsTUFDM0M7QUFFQSxXQUFLLFVBQVUsS0FBSyxvQkFBb0IsWUFBWSxPQUFPLEVBQUUsS0FBSyxNQUFNO0FBQ3RFLGNBQU0sT0FBTyxLQUFLLFNBQVMsS0FBSyxRQUFRLEVBQUU7QUFDMUMsYUFBSyxTQUFTLElBQUksYUFBYSxNQUFNLEtBQUssU0FBUyxLQUFLLFFBQVEsRUFBRSxpQkFBaUI7QUFBQSxNQUNyRixDQUFDO0FBRUQsWUFBTSxVQUFVLEtBQUssSUFBSSxZQUFZLEtBQUssVUFBVSxLQUFLLFFBQVEsRUFBRSxhQUFhLENBQUM7QUFDakYsV0FBSyxVQUFVLElBQUksYUFBYSxTQUFTLEtBQUssVUFBVSxPQUFPO0FBQUEsSUFDakU7QUFBQSxJQUVRLGlCQUFpQixTQUF1QjtBQUM5QyxVQUFJLEtBQUssa0JBQWtCLElBQUksT0FBTyxFQUFHO0FBQ3pDLFlBQU0sUUFBUSxpQkFBaUIsT0FBTztBQUN0QyxVQUFJLENBQUMsTUFBTztBQUVaLFdBQUssa0JBQWtCLElBQUksT0FBTztBQUNsQyxXQUFLLFVBQVUsS0FBSyxnQkFBZ0IsT0FBTztBQUczQyxXQUFLLFNBQVM7QUFDZCxXQUFLLGNBQWM7QUFDbkIsV0FBSyxVQUFVLElBQUksY0FBYyxLQUFLO0FBQUEsSUFDeEM7QUFBQSxJQUVRLGFBQWEsVUFBa0IsV0FBeUI7QUFDOUQsV0FBSyxtQkFBbUIsS0FBSyxJQUFJLEtBQUssa0JBQWtCLFFBQVE7QUFDaEUsV0FBSyx1QkFBdUIsS0FBSyxJQUFJLEtBQUssc0JBQXNCLFNBQVM7QUFBQSxJQUMzRTtBQUFBLElBRVEsYUFBYSxHQUFXLEdBQVcsTUFBYyxPQUFxQjtBQUM1RSxVQUFJLEtBQUssU0FBUyxTQUFTLElBQUk7QUFDN0IsY0FBTSxTQUFTLEtBQUssU0FBUyxNQUFNO0FBQ25DLGdCQUFRLEtBQUssUUFBUTtBQUFBLE1BQ3ZCO0FBQ0EsWUFBTSxJQUFJLEtBQUssSUFDWixLQUFLLEdBQUcsR0FBRyxNQUFNO0FBQUEsUUFDaEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1g7QUFBQSxRQUNBLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFDZCxXQUFLLFNBQVMsS0FBSyxFQUFFLE1BQU0sR0FBRyxJQUFJLEtBQUssTUFBTSxHQUFHLFNBQVMsS0FBSyxDQUFDO0FBQUEsSUFDakU7QUFBQTtBQUFBLElBSVEsdUJBQTZCO0FBQ25DLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFNBQUcsTUFBTTtBQUdULGlCQUFXLFFBQVEsS0FBSyxPQUFPO0FBQzdCLGNBQU0sSUFBSSxLQUFLLElBQUksZUFBZSxPQUFPLEtBQUssSUFBSSxLQUFLLGVBQWUsSUFBSTtBQUMxRSxXQUFHLFVBQVUsT0FBVSxJQUFJO0FBQzNCLFdBQUcsV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDO0FBQ3ZDLFdBQUcsVUFBVSxTQUFVLElBQUk7QUFDM0IsV0FBRyxXQUFXLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSTtBQUM5QyxXQUFHLFVBQVUsR0FBRyxPQUFVLElBQUk7QUFDOUIsV0FBRyxhQUFhLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUM7QUFHekMsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixhQUFHLFVBQVUsR0FBRyxPQUFVLElBQUk7QUFDOUIsbUJBQVMsSUFBSSxJQUFJLEtBQUssR0FBRyxLQUFLO0FBQzVCLGtCQUFNLFNBQVMsSUFBSTtBQUNuQixrQkFBTSxPQUFPLEtBQUssYUFBYSxLQUFLLEtBQUs7QUFDekMsa0JBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJO0FBQ3pDLGtCQUFNLEtBQUssS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksSUFBSTtBQUN6QyxrQkFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssVUFBVSxLQUFLLElBQUk7QUFDakQsa0JBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLFVBQVUsS0FBSyxJQUFJO0FBQ2pELGVBQUcsWUFBWSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsVUFDL0I7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGNBQU0sSUFBSSxFQUFFLFNBQVMsSUFBSSxFQUFFLE9BQU8sRUFBRTtBQUNwQyxXQUFHLFVBQVUsRUFBRSxPQUFPLENBQUM7QUFDdkIsV0FBRyxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJO0FBQUEsTUFDaEM7QUFHQSxZQUFNLEtBQUssS0FBSztBQUNoQixTQUFHLE1BQU07QUFHVCxpQkFBVyxNQUFNLEtBQUssV0FBVztBQUMvQixZQUFJLENBQUMsR0FBRyxRQUFRO0FBQ2QsZ0JBQU0sUUFBUSxLQUFLLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQ2xELGFBQUcsVUFBVSxLQUFLLFVBQVUsR0FBRztBQUMvQixhQUFHLGFBQWEsR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsS0FBSztBQUV6QyxjQUFJLEdBQUcsV0FBVyxHQUFHO0FBQ25CLGVBQUcsVUFBVSxHQUFHLE9BQVUsSUFBSTtBQUM5QixlQUFHLFVBQVU7QUFDYixlQUFHO0FBQUEsY0FDRCxHQUFHLElBQUk7QUFBQSxjQUNQLEdBQUcsSUFBSTtBQUFBLGNBQ1A7QUFBQSxjQUNBLENBQUMsS0FBSyxLQUFLO0FBQUEsY0FDWCxDQUFDLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEdBQUc7QUFBQSxjQUNoQztBQUFBLFlBQ0Y7QUFDQSxlQUFHLFdBQVc7QUFBQSxVQUNoQjtBQUFBLFFBQ0YsT0FBTztBQUNMLGFBQUcsVUFBVSxHQUFHLE9BQVUsSUFBSTtBQUM5QixhQUFHLGFBQWEsR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsRUFBRTtBQUFBLFFBQ3hDO0FBQUEsTUFDRjtBQUdBLGlCQUFXLEtBQUssS0FBSyxVQUFVO0FBQzdCLGNBQU0sVUFBVSxNQUFNLE1BQU0sS0FBSyxJQUFJLEVBQUUsVUFBVTtBQUNqRCxZQUFJLFVBQVUsTUFBTTtBQUNsQixnQkFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixhQUFHLFVBQVUsS0FBSyxVQUFVLE9BQU8sT0FBTztBQUMxQyxhQUFHLFlBQVksRUFBRSxJQUFJLEtBQUssRUFBRSxHQUFHLEVBQUUsSUFBSSxLQUFLLEVBQUUsQ0FBQztBQUM3QyxhQUFHLFlBQVksRUFBRSxHQUFHLEVBQUUsSUFBSSxLQUFLLEVBQUUsR0FBRyxFQUFFLElBQUksR0FBRztBQUM3QyxhQUFHLFVBQVUsS0FBSyxTQUFVLE1BQU0sT0FBTztBQUN6QyxhQUFHLFlBQVksRUFBRSxJQUFJLE1BQU0sS0FBSyxFQUFFLElBQUksTUFBTSxLQUFLLEVBQUUsSUFBSSxNQUFNLEtBQUssRUFBRSxJQUFJLE1BQU0sR0FBRztBQUNqRixhQUFHLFlBQVksRUFBRSxJQUFJLE1BQU0sS0FBSyxFQUFFLElBQUksTUFBTSxLQUFLLEVBQUUsSUFBSSxNQUFNLEtBQUssRUFBRSxJQUFJLE1BQU0sR0FBRztBQUFBLFFBQ25GO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsY0FBTSxVQUFVLEtBQUssTUFBTSxtQkFBbUIsTUFBTTtBQUNwRCxjQUFNLGFBQWEsS0FBSyxNQUFNLG1CQUFtQixPQUFPO0FBQ3hELGNBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSSxLQUFLLElBQUksS0FBSyxNQUFNLEtBQUssSUFBSTtBQUN6RCxjQUFNLE9BQU8sS0FBSyxNQUFNLElBQUksS0FBSyxJQUFJLEtBQUssTUFBTSxLQUFLLElBQUk7QUFDekQsY0FBTSxRQUFRLE9BQU8sS0FBSyxJQUFJLEtBQUssTUFBTSxRQUFRLFVBQVUsSUFBSTtBQUMvRCxjQUFNLFFBQVEsT0FBTyxLQUFLLElBQUksS0FBSyxNQUFNLFFBQVEsVUFBVSxJQUFJO0FBQy9ELGNBQU0sU0FBUyxPQUFPLEtBQUssSUFBSSxLQUFLLE1BQU0sUUFBUSxVQUFVLElBQUk7QUFDaEUsY0FBTSxTQUFTLE9BQU8sS0FBSyxJQUFJLEtBQUssTUFBTSxRQUFRLFVBQVUsSUFBSTtBQUVoRSxXQUFHLFVBQVUsT0FBVSxLQUFLLE1BQU0sbUJBQW1CLE9BQU8sSUFBSTtBQUNoRSxXQUFHLGFBQWEsTUFBTSxNQUFNLE9BQU8sT0FBTyxRQUFRLE1BQU07QUFDeEQsV0FBRyxVQUFVLEtBQUssTUFBTSxtQkFBbUIsTUFBTSxLQUFLLFNBQVUsS0FBSyxNQUFNLG1CQUFtQixPQUFPLElBQUk7QUFDekcsV0FBRyxZQUFZLE1BQU0sTUFBTSxPQUFPLEtBQUs7QUFDdkMsV0FBRyxZQUFZLE1BQU0sTUFBTSxRQUFRLE1BQU07QUFHekMsWUFBSSxLQUFLLGFBQWE7QUFDcEIsYUFBRyxVQUFVLEdBQUcsT0FBVSxHQUFHO0FBQzdCLGFBQUcsYUFBYSxLQUFLLGVBQWUsS0FBSyxlQUFlLEtBQUssS0FBSyxJQUFJLEtBQUssVUFBVSxDQUFDLElBQUksQ0FBQztBQUFBLFFBQzdGO0FBQUEsTUFDRjtBQUdBLGlCQUFXLEtBQUssS0FBSyxZQUFZO0FBQy9CLFdBQUcsVUFBVSxHQUFHLEVBQUUsT0FBTyxFQUFFLEtBQUs7QUFDaEMsV0FBRyxhQUFhLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxNQUFNO0FBQ2xDLFdBQUcsVUFBVSxFQUFFLE9BQU8sRUFBRSxRQUFRLElBQUk7QUFDcEMsV0FBRyxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxNQUFNO0FBQUEsTUFDbEM7QUFBQSxJQUNGO0FBQUEsSUFFUSwyQkFBaUM7QUFDdkMsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFDUixVQUFJLEtBQUssV0FBVyxVQUFXO0FBRS9CLFlBQU0sUUFBUSxLQUFLLE1BQU07QUFDekIsWUFBTSxRQUFRLEtBQUssTUFBTTtBQUd6QixVQUFJLFVBQXlCO0FBQzdCLFVBQUksVUFBeUI7QUFDN0IsVUFBSSxjQUFjO0FBRWxCLFVBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixjQUFNLE9BQU8sS0FBSyxNQUFNLENBQUM7QUFDekIsa0JBQVUsS0FBSyxJQUFJO0FBQ25CLGtCQUFVLEtBQUssSUFBSTtBQUNuQixzQkFBYztBQUFBLE1BQ2hCLE9BQU87QUFDTCxZQUFJLFdBQVc7QUFDZixtQkFBVyxNQUFNLEtBQUssV0FBVztBQUMvQixjQUFJLEdBQUcsT0FBUTtBQUNmLGdCQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxLQUFLLE1BQU0sR0FBRyxLQUFLLE1BQU0sR0FBRyxHQUFHLElBQUksR0FBRyxHQUFHLElBQUksQ0FBQztBQUNyRixjQUFJLElBQUksVUFBVTtBQUNoQix1QkFBVztBQUNYLHNCQUFVLEdBQUcsSUFBSTtBQUNqQixzQkFBVSxHQUFHLElBQUk7QUFBQSxVQUNuQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsVUFBSSxZQUFZLFFBQVEsWUFBWSxNQUFNO0FBQ3hDLGNBQU0sT0FBTyxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEtBQUssTUFBTSxHQUFHLEtBQUssTUFBTSxHQUFHLFNBQVMsT0FBTztBQUN0RixZQUFJLE9BQU8sS0FBSztBQUNkLGdCQUFNLE1BQU0sS0FBSyxNQUFNLFVBQVUsS0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLE1BQU0sQ0FBQztBQUNyRSxnQkFBTSxTQUFTLEtBQUssSUFBSSxPQUFPLEtBQUssSUFBSTtBQUN4QyxnQkFBTSxLQUFLLFFBQVEsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQ3ZDLGdCQUFNLEtBQUssUUFBUSxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDdkMsZ0JBQU0sT0FBTyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDbEMsZ0JBQU0sT0FBTyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDbEMsZ0JBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUcsSUFBSTtBQUN0QyxnQkFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sR0FBRyxJQUFJO0FBQ3RDLGdCQUFNLEtBQUssS0FBSyxLQUFLLElBQUksTUFBTSxHQUFHLElBQUk7QUFDdEMsZ0JBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUcsSUFBSTtBQUN0QyxZQUFFLFVBQVUsYUFBYSxJQUFJO0FBQzdCLFlBQUUsYUFBYSxNQUFNLE1BQU0sSUFBSSxJQUFJLElBQUksRUFBRTtBQUFBLFFBQzNDO0FBQUEsTUFDRjtBQUdBLFVBQUksU0FBUyxPQUFPLFNBQVMsS0FBSztBQUNoQyxjQUFNLE9BQU87QUFDYixjQUFNLE9BQU87QUFDYixjQUFNLEtBQUs7QUFDWCxjQUFNLEtBQUssUUFBUSxPQUFPO0FBRTFCLFVBQUUsVUFBVSxRQUFVLEdBQUc7QUFDekIsVUFBRSxnQkFBZ0IsSUFBSSxJQUFJLE1BQU0sTUFBTSxFQUFFO0FBQ3hDLFVBQUUsVUFBVSxLQUFLLE9BQVUsSUFBSTtBQUMvQixVQUFFLGtCQUFrQixJQUFJLElBQUksTUFBTSxNQUFNLEVBQUU7QUFHMUMsVUFBRSxVQUFVLEdBQUcsT0FBVSxJQUFJO0FBQzdCLG1CQUFXLFVBQVUsZUFBZTtBQUNsQyxnQkFBTSxLQUFLLE9BQU8sT0FBTyxDQUFDO0FBQzFCLGdCQUFNLFFBQVEsT0FBTyxPQUFPLE9BQU8sT0FBTyxTQUFTLENBQUM7QUFDcEQsWUFBRTtBQUFBLFlBQ0EsS0FBTSxHQUFHLElBQUksY0FBZTtBQUFBLFlBQzVCLEtBQU0sR0FBRyxJQUFJLGVBQWdCO0FBQUEsWUFDN0IsS0FBTSxNQUFNLElBQUksY0FBZTtBQUFBLFlBQy9CLEtBQU0sTUFBTSxJQUFJLGVBQWdCO0FBQUEsVUFDbEM7QUFBQSxRQUNGO0FBR0EsbUJBQVcsTUFBTSxLQUFLLFdBQVc7QUFDL0IsZ0JBQU0sS0FBSyxLQUFNLEdBQUcsSUFBSSxJQUFJLGNBQWU7QUFDM0MsZ0JBQU0sS0FBSyxLQUFNLEdBQUcsSUFBSSxJQUFJLGVBQWdCO0FBQzVDLFlBQUUsVUFBVSxHQUFHLFNBQVMsUUFBVyxVQUFVLENBQUM7QUFDOUMsWUFBRSxXQUFXLElBQUksSUFBSSxHQUFHLFNBQVMsTUFBTSxHQUFHO0FBQUEsUUFDNUM7QUFHQSxjQUFNLEtBQUssS0FBTSxLQUFLLE1BQU0sSUFBSSxjQUFlO0FBQy9DLGNBQU0sS0FBSyxLQUFNLEtBQUssTUFBTSxJQUFJLGVBQWdCO0FBQ2hELFVBQUUsVUFBVSxVQUFVLENBQUM7QUFDdkIsVUFBRSxXQUFXLElBQUksSUFBSSxDQUFDO0FBQ3RCLFVBQUUsVUFBVSxLQUFLLE9BQVUsQ0FBQztBQUM1QixVQUFFLGFBQWEsSUFBSSxJQUFJLENBQUM7QUFBQSxNQUMxQjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUVyeENBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUOzs7QUN4RkEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMWJPLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ04sVUFBVSxZQUFZO0FBQUEsTUFDckMsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsZ0JBQWdCO0FBQUEsTUFDaEIsb0JBQW9CO0FBQUEsSUFDdEIsQ0FBQztBQUFBLElBRU8sU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBRXJCLE1BQU0sVUFBeUI7QUFDN0IsVUFBSSxLQUFLLE9BQVE7QUFDakIsV0FBSyxTQUFTO0FBQ2QsWUFBTSxLQUFLLFFBQVEsS0FBSztBQUFBLFFBQ3RCLEtBQUs7QUFBQSxRQUNMLGNBQWM7QUFBQSxRQUNkLGVBQWU7QUFBQSxRQUNmLGFBQWE7QUFBQSxRQUNiLG1CQUFtQjtBQUFBLFFBQ25CLGVBQWU7QUFBQSxRQUNmLGFBQWE7QUFBQSxRQUNiLGdCQUFnQjtBQUFBLFFBQ2hCLFVBQVU7QUFBQSxRQUNWLGtCQUFrQjtBQUFBLFFBQ2xCLGdCQUFnQjtBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxvQkFBMEI7QUFDeEIsV0FBSyxRQUFRLE9BQU87QUFDcEIsVUFBSSxDQUFDLEtBQUssWUFBWTtBQUNwQixhQUFLLGFBQWE7QUFDbEIsYUFBSyxRQUFRLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFBQSxNQUN2RTtBQUFBLElBQ0Y7QUFBQSxJQUVBLGFBQXNCO0FBQ3BCLFdBQUssUUFBUSxPQUFPO0FBQ3BCLGFBQU8sS0FBSyxRQUFRLFdBQVc7QUFBQSxJQUNqQztBQUFBLElBRUEsVUFBbUI7QUFDakIsYUFBTyxLQUFLLFFBQVEsUUFBUTtBQUFBLElBQzlCO0FBQUEsSUFFQSxnQkFBZ0IsV0FBMEI7QUFDeEMsV0FBSyxRQUFRLFFBQVEsZ0JBQWdCO0FBQUEsUUFDbkMsUUFBUSxZQUFZLE9BQU87QUFBQSxRQUMzQixNQUFNLFlBQVksT0FBTztBQUFBLFFBQ3pCLFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxNQUNaLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxtQkFBeUI7QUFDdkIsV0FBSyxRQUFRLFFBQVEsaUJBQWlCLEVBQUUsUUFBUSxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQUEsSUFDdkU7QUFBQSxJQUVBLGVBQWUsU0FBd0I7QUFDckMsV0FBSyxRQUFRLFFBQVEsZUFBZTtBQUFBLFFBQ2xDLFFBQVE7QUFBQSxRQUNSLE1BQU0sVUFBVSxPQUFPO0FBQUEsUUFDdkIsVUFBVTtBQUFBLE1BQ1osQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLGlCQUF1QjtBQUNyQixXQUFLLFFBQVEsUUFBUSxxQkFBcUI7QUFBQSxRQUN4QyxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUixVQUFVO0FBQUEsTUFDWixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsbUJBQXlCO0FBQ3ZCLFdBQUssUUFBUSxRQUFRLGlCQUFpQixFQUFFLFFBQVEsTUFBTSxVQUFVLElBQUksQ0FBQztBQUFBLElBQ3ZFO0FBQUEsSUFFQSxpQkFBdUI7QUFDckIsV0FBSyxRQUFRLFFBQVEsZUFBZSxFQUFFLFFBQVEsTUFBTSxRQUFRLE1BQU0sVUFBVSxJQUFJLENBQUM7QUFBQSxJQUNuRjtBQUFBLElBRUEsb0JBQTBCO0FBQ3hCLFdBQUssUUFBUSxRQUFRLGtCQUFrQixFQUFFLFFBQVEsTUFBTSxVQUFVLEtBQUssQ0FBQztBQUFBLElBQ3pFO0FBQUEsSUFFQSxjQUFvQjtBQUNsQixXQUFLLFFBQVEsUUFBUSxZQUFZLEVBQUUsUUFBUSxNQUFNLFVBQVUsR0FBRyxDQUFDO0FBQUEsSUFDakU7QUFBQSxJQUVBLHNCQUE0QjtBQUMxQixXQUFLLFFBQVEsUUFBUSxvQkFBb0IsRUFBRSxRQUFRLE1BQU0sVUFBVSxJQUFJLENBQUM7QUFBQSxJQUMxRTtBQUFBLElBRUEsb0JBQTBCO0FBQ3hCLFdBQUssUUFBUSxRQUFRLGtCQUFrQjtBQUFBLFFBQ3JDLFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxNQUNaLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjs7O0FDckdBLE1BQU0sY0FBYztBQUVwQixNQUFNLGVBQXlCO0FBQUEsSUFDN0IsZUFBZTtBQUFBLElBQ2YsV0FBVztBQUFBLElBQ1gsbUJBQW1CO0FBQUEsSUFDbkIsa0JBQWtCLENBQUM7QUFBQSxFQUNyQjtBQUVPLE1BQU0sYUFBTixNQUFpQjtBQUFBLElBQ2QsT0FBaUIsRUFBRSxHQUFHLGNBQWMsa0JBQWtCLENBQUMsRUFBRTtBQUFBLElBRWpFLE1BQU0sT0FBMEI7QUFDOUIsWUFBTSxNQUFNLE1BQU0sVUFBNkIsYUFBYSxZQUFZO0FBQ3hFLFlBQU0sWUFDSixPQUFPLEtBQUssY0FBYyxZQUFZLE9BQU8sU0FBUyxJQUFJLFNBQVMsSUFDL0QsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLElBQUksU0FBUyxDQUFDLElBQ3JDO0FBQ04sWUFBTSxvQkFDSixPQUFPLEtBQUssc0JBQXNCLFlBQVksT0FBTyxTQUFTLElBQUksaUJBQWlCLElBQy9FLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxJQUFJLGlCQUFpQixDQUFDLElBQzdDO0FBQ04sWUFBTSxtQkFBbUIsTUFBTSxRQUFRLEtBQUssZ0JBQWdCLElBQ3hELElBQUksaUJBQWlCLE9BQU8sQ0FBQyxPQUFxQixPQUFPLE9BQU8sUUFBUSxJQUN4RSxDQUFDO0FBRUwsV0FBSyxPQUFPO0FBQUEsUUFDVixlQUFlO0FBQUEsUUFDZjtBQUFBLFFBQ0E7QUFBQSxRQUNBLGtCQUFrQixNQUFNLEtBQUssSUFBSSxJQUFJLGdCQUFnQixDQUFDO0FBQUEsTUFDeEQ7QUFDQSxhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFQSxVQUFvQjtBQUNsQixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFQSxNQUFNLGdCQUFnQixTQUFnQztBQUNwRCxVQUFJLEtBQUssS0FBSyxpQkFBaUIsU0FBUyxPQUFPLEVBQUc7QUFDbEQsV0FBSyxLQUFLLGlCQUFpQixLQUFLLE9BQU87QUFDdkMsWUFBTSxVQUFVLGFBQWEsS0FBSyxJQUFJO0FBQUEsSUFDeEM7QUFBQSxJQUVBLE1BQU0sb0JBQW9CLE9BQWUsV0FBbUM7QUFDMUUsWUFBTSxVQUFVLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLENBQUM7QUFDN0MsVUFBSSxVQUFVO0FBQ2QsVUFBSSxVQUFVLEtBQUssS0FBSyxXQUFXO0FBQ2pDLGFBQUssS0FBSyxZQUFZO0FBQ3RCLGtCQUFVO0FBQUEsTUFDWjtBQUNBLFVBQUksV0FBVztBQUNiLGFBQUssS0FBSyxxQkFBcUI7QUFDL0Isa0JBQVU7QUFBQSxNQUNaO0FBQ0EsVUFBSSxTQUFTO0FBQ1gsY0FBTSxVQUFVLGFBQWEsS0FBSyxJQUFJO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDOUNPLE1BQU0sZ0JBQU4sTUFBb0I7QUFBQSxJQUNSO0FBQUEsSUFDVCxnQkFBZ0I7QUFBQSxJQUVQLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUVoRCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUU1QyxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDMUMsUUFBUSxTQUFTLGVBQWUsUUFBUTtBQUFBLElBQ3hDLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUU5QyxpQkFBaUIsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQzFELFlBQVksU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM5QyxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDOUMsYUFBYSxTQUFTLGVBQWUsY0FBYztBQUFBLElBRW5ELGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUNoRCxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFFaEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBRTVDLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFFNUMsaUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUMxRCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsWUFBWSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBRWpELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsTUFBTSxTQUFTLGVBQWUsTUFBTTtBQUFBLElBQ3BDLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDMUMsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELGdCQUFnQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFFekQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxnQkFBZ0IsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQ3pELGNBQWMsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUV0RSxZQUFZLFdBQXlCO0FBQ25DLFdBQUssWUFBWTtBQUNqQixXQUFLLGdCQUNILE9BQU8sV0FBVyxnQkFDakIsT0FBTyxhQUFhLG1CQUFtQixFQUFFLFdBQVcsa0JBQWtCO0FBRXpFLFdBQUssV0FBVztBQUNoQixXQUFLLGtCQUFrQjtBQUFBLElBQ3pCO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixZQUFNLFlBQVksTUFBTTtBQUN0QixZQUFJLENBQUMsS0FBSyxlQUFlO0FBQ3ZCLGVBQUssZ0JBQWdCO0FBQ3JCLGVBQUssa0JBQWtCO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQ0EsYUFBTyxpQkFBaUIsY0FBYyxXQUFXLEVBQUUsU0FBUyxNQUFNLE1BQU0sS0FBSyxDQUFDO0FBRTlFLFdBQUssVUFBVSxpQkFBaUIsU0FBUyxNQUFNO0FBQzdDLGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssVUFBVSxTQUFTO0FBQUEsTUFDMUIsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssVUFBVSxhQUFhO0FBQUEsTUFDOUIsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssVUFBVSxjQUFjO0FBQUEsTUFDL0IsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGNBQU0sUUFBUSxLQUFLLFVBQVUsYUFBYTtBQUMxQyxhQUFLLGFBQWEsS0FBSztBQUFBLE1BQ3pCLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLFVBQVUsVUFBVTtBQUN6QixhQUFLLFVBQVUsZUFBZTtBQUFBLE1BQ2hDLENBQUM7QUFFRCxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTTtBQUM3QyxhQUFLLFVBQVUsVUFBVTtBQUN6QixhQUFLLFVBQVUsbUJBQW1CO0FBQUEsTUFDcEMsQ0FBQztBQUVELFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssVUFBVSxZQUFZO0FBQUEsTUFDN0IsQ0FBQztBQUVELFdBQUssY0FBYyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2pELGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssVUFBVSxhQUFhO0FBQUEsTUFDOUIsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssVUFBVSxhQUFhO0FBQUEsTUFDOUIsQ0FBQztBQUVELFdBQUssY0FBYyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2pELGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssVUFBVSxnQkFBZ0I7QUFBQSxNQUNqQyxDQUFDO0FBRUQsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQXFCO0FBQ3ZELFlBQUksRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLFVBQVU7QUFDM0MsY0FBSSxDQUFDLEtBQUssZUFBZSxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQ3JELGlCQUFLLFVBQVUsVUFBVTtBQUN6QixpQkFBSyxVQUFVLG1CQUFtQjtBQUFBLFVBQ3BDLFdBQVcsQ0FBQyxLQUFLLFdBQVcsVUFBVSxTQUFTLFFBQVEsR0FBRztBQUN4RCxpQkFBSyxVQUFVLFVBQVU7QUFDekIsaUJBQUssVUFBVSxhQUFhO0FBQUEsVUFDOUI7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFVBQUksS0FBSyxlQUFlO0FBQ3RCLGFBQUssV0FBVyxjQUFjO0FBQzlCLGFBQUssUUFBUSxjQUFjO0FBQzNCLGFBQUssUUFBUSxjQUFjO0FBQUEsTUFDN0IsT0FBTztBQUNMLGFBQUssV0FBVyxjQUFjO0FBQzlCLGFBQUssUUFBUSxjQUFjO0FBQzNCLGFBQUssUUFBUSxjQUFjO0FBQUEsTUFDN0I7QUFBQSxJQUNGO0FBQUEsSUFFQSxhQUFhLE9BQXNCO0FBQ2pDLFdBQUssUUFBUSxjQUFjLFFBQVEsVUFBVTtBQUFBLElBQy9DO0FBQUEsSUFFQSxhQUFhLFdBQW1CLG1CQUFpQztBQUMvRCxVQUFJLFlBQVksR0FBRztBQUNqQixhQUFLLFVBQVUsY0FBYyw0QkFBNEIsU0FBUywrQkFBMEIsaUJBQWlCO0FBQzdHLGFBQUssVUFBVSxVQUFVLE9BQU8sUUFBUTtBQUFBLE1BQzFDLE9BQU87QUFDTCxhQUFLLFVBQVUsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUN2QztBQUFBLElBQ0Y7QUFBQSxJQUVBLFVBQVUsUUFBMEI7QUFDbEMsVUFBSSxXQUFXLFNBQVM7QUFDdEIsYUFBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQzNDLGFBQUssUUFBUSxVQUFVLElBQUksUUFBUTtBQUNuQyxhQUFLLFNBQVMsVUFBVSxJQUFJLFFBQVE7QUFDcEMsYUFBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQzFDLGFBQUssV0FBVyxVQUFVLElBQUksUUFBUTtBQUFBLE1BQ3hDLFdBQVcsV0FBVyxXQUFXO0FBQy9CLGFBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxhQUFLLFFBQVEsVUFBVSxPQUFPLFFBQVE7QUFDdEMsYUFBSyxTQUFTLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDdEM7QUFBQSxJQUNGO0FBQUEsSUFFQSxnQkFBZ0IsT0FBbUIsVUFBaUM7QUFDbEUsWUFBTSxTQUFTLEtBQUssTUFBTSxNQUFNLE1BQU07QUFDdEMsWUFBTSxVQUFVLEtBQUssTUFBTSxNQUFNLE9BQU87QUFDeEMsWUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNLElBQUk7QUFFbEMsV0FBSyxVQUFVLE1BQU0sUUFBUSxHQUFHLE1BQU07QUFDdEMsV0FBSyxVQUFVLGNBQWMsR0FBRyxNQUFNO0FBRXRDLFdBQUssV0FBVyxNQUFNLFFBQVEsR0FBRyxPQUFPO0FBQ3hDLFdBQUssV0FBVyxjQUFjLEdBQUcsT0FBTztBQUN4QyxXQUFLLFdBQVcsVUFBVSxPQUFPLE9BQU8sV0FBVyxFQUFFO0FBRXJELFdBQUssUUFBUSxNQUFNLFFBQVEsR0FBRyxJQUFJO0FBQ2xDLFdBQUssUUFBUSxjQUFjLEdBQUcsSUFBSTtBQUNsQyxXQUFLLFFBQVEsVUFBVSxPQUFPLE9BQU8sUUFBUSxFQUFFO0FBRS9DLFdBQUssYUFBYSxjQUFjLEdBQUcsU0FBUyxlQUFlLElBQUksU0FBUyxjQUFjO0FBQ3RGLFdBQUssY0FBYyxVQUFVLE9BQU8sUUFBUSxTQUFTLG1CQUFtQixTQUFTLGNBQWM7QUFFL0YsWUFBTSxLQUFLLEtBQUssTUFBTSxTQUFTLFNBQVM7QUFDeEMsWUFBTSxRQUFRLEtBQUssTUFBTSxTQUFTLFlBQVk7QUFDOUMsWUFBTSxRQUFRLEtBQUssTUFBTSxTQUFTLFlBQVk7QUFFOUMsV0FBSyxNQUFNLGNBQWMsR0FBRyxFQUFFO0FBQzlCLFdBQUssT0FBTyxVQUFVLE9BQU8sUUFBUSxNQUFNLEdBQUc7QUFFOUMsV0FBSyxTQUFTLGNBQWMsR0FBRyxLQUFLO0FBQ3BDLFdBQUssVUFBVSxVQUFVLE9BQU8sUUFBUSxTQUFTLEdBQUc7QUFFcEQsV0FBSyxTQUFTLGNBQWMsR0FBRyxLQUFLO0FBQ3BDLFdBQUssVUFBVSxVQUFVLE9BQU8sUUFBUSxTQUFTLEdBQUc7QUFFcEQsV0FBSyxXQUFXLGNBQWMsU0FBUztBQUd2QyxZQUFNLFlBQVksS0FBSyxRQUFRLGNBQWMsWUFBWTtBQUN6RCxnQkFBVSxjQUFjLE1BQU0sbUJBQW1CLGVBQWU7QUFDaEUsV0FBSyxRQUFRLFVBQVUsT0FBTyxlQUFlLE1BQU0sZ0JBQWdCO0FBR25FLFlBQU0sWUFBWSxLQUFLLFFBQVEsY0FBYyxZQUFZO0FBQ3pELFlBQU0sVUFBVSxNQUFNLFdBQVcsTUFBTSxNQUFNLGdCQUFnQjtBQUM3RCxZQUFNLFNBQVMsTUFBTSxXQUFXLE1BQU0sTUFBTSxnQkFBZ0I7QUFDNUQsVUFBSSxNQUFNLGdCQUFnQixHQUFHO0FBQzNCLGtCQUFVLGNBQWM7QUFBQSxNQUMxQixXQUFXLE1BQU0sZUFBZSxHQUFHO0FBQ2pDLGtCQUFVLGNBQWMsUUFBUSxLQUFLLEtBQUssTUFBTSxZQUFZLENBQUM7QUFBQSxNQUMvRCxXQUFXLFFBQVE7QUFDakIsa0JBQVUsY0FBYztBQUFBLE1BQzFCLE9BQU87QUFDTCxrQkFBVSxjQUFjO0FBQUEsTUFDMUI7QUFDQSxXQUFLLFFBQVEsVUFBVSxPQUFPLGNBQWMsV0FBVyxDQUFDLE1BQU07QUFDOUQsV0FBSyxRQUFRLFVBQVUsT0FBTyxlQUFlLE1BQU07QUFBQSxJQUNyRDtBQUFBLElBRUEsZUFBZSxXQUF5QjtBQUN0QyxVQUFJLFlBQVksS0FBSyxhQUFhLGVBQWUsUUFBUTtBQUN2RCxhQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFDMUM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxPQUFPLGVBQWUsU0FBUztBQUNyQyxXQUFLLFVBQVUsY0FBYyx3QkFBd0IsWUFBWSxDQUFDLElBQUksZUFBZSxNQUFNO0FBQzNGLFdBQUssVUFBVSxjQUFjLEtBQUssZ0JBQWdCLEtBQUssWUFBWSxLQUFLO0FBQ3hFLFdBQUssZUFBZSxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQy9DO0FBQUEsSUFFQSxjQUFjLE9BQTZCO0FBQ3pDLFdBQUssV0FBVyxjQUFjLE1BQU07QUFDcEMsV0FBSyxVQUFVLGNBQWMsTUFBTTtBQUNuQyxXQUFLLFNBQVMsY0FBYyxNQUFNO0FBQ2xDLFdBQUssWUFBWSxZQUFZLHdDQUF3QyxNQUFNLG1CQUFtQjtBQUM5RixXQUFLLGVBQWUsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUMvQztBQUFBLElBRUEsZ0JBQXNCO0FBQ3BCLFdBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUFBLElBQzVDO0FBQUEsSUFFQSxVQUFVLFVBQTJCLGVBQStCO0FBQ2xFLFdBQUssV0FBVyxjQUFjLEdBQUcsU0FBUyxlQUFlLE1BQU0sU0FBUyxjQUFjO0FBQ3RGLFdBQUssSUFBSSxjQUFjLEdBQUcsS0FBSyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQ3hELFdBQUssT0FBTyxjQUFjLEdBQUcsS0FBSyxNQUFNLFNBQVMsWUFBWSxDQUFDO0FBQzlELFdBQUssT0FBTyxjQUFjLEdBQUcsS0FBSyxNQUFNLFNBQVMsWUFBWSxDQUFDO0FBRTlELFdBQUssYUFBYSxZQUFZO0FBQzlCLFlBQU0sWUFBWSxPQUFPLE9BQU8sZ0JBQWdCO0FBQ2hELGlCQUFXLFNBQVMsV0FBVztBQUM3QixjQUFNLFdBQVcsY0FBYyxTQUFTLE1BQU0sRUFBRTtBQUNoRCxjQUFNLE9BQU8sU0FBUyxjQUFjLEtBQUs7QUFDekMsYUFBSyxZQUFZO0FBQ2pCLGNBQU0sVUFBVSxTQUFTLGNBQWMsUUFBUTtBQUMvQyxnQkFBUSxjQUFjLFdBQVcsTUFBTSxRQUFRLEdBQUcsTUFBTSxLQUFLO0FBQzdELGNBQU0sU0FBUyxTQUFTLGNBQWMsTUFBTTtBQUM1QyxlQUFPLGNBQWMsV0FDakIsTUFBTSxnQkFDTjtBQUNKLGFBQUssWUFBWSxPQUFPO0FBQ3hCLGFBQUssWUFBWSxNQUFNO0FBQ3ZCLGFBQUssYUFBYSxZQUFZLElBQUk7QUFBQSxNQUNwQztBQUVBLFdBQUssV0FBVyxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQzNDO0FBQUEsSUFFQSxZQUFrQjtBQUNoQixXQUFLLFdBQVcsVUFBVSxJQUFJLFFBQVE7QUFBQSxJQUN4QztBQUFBLElBRUEsYUFDRSxTQUNBLFVBQ0EsV0FDTTtBQUNOLFVBQUksU0FBUztBQUNYLGFBQUssVUFBVSxjQUFjO0FBQzdCLGFBQUssU0FBUyxjQUFjO0FBQzVCLGFBQUssUUFBUSxjQUNYLHlCQUF5QixTQUFTLGNBQWMsa0tBQXdKLFNBQVMsS0FBSyxXQUFXLFNBQVM7QUFDNU8sYUFBSyxXQUFXLFlBQ2Q7QUFDRixhQUFLLGNBQWMsVUFBVSxPQUFPLFFBQVE7QUFBQSxNQUM5QyxPQUFPO0FBQ0wsYUFBSyxVQUFVLGNBQWM7QUFDN0IsYUFBSyxTQUFTLGNBQWM7QUFDNUIsYUFBSyxRQUFRLGNBQ1gsMEZBQXFGLFNBQVMsZUFBZSxJQUFJLFNBQVMsY0FBYywwQkFBMEIsU0FBUyxpQkFBaUIscUNBQXFDLFNBQVMsS0FBSztBQUNqUCxhQUFLLFdBQVcsWUFDZDtBQUNGLGFBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzNDO0FBQ0EsV0FBSyxTQUFTLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDekM7QUFBQSxJQUVBLGVBQXFCO0FBQ25CLFdBQUssU0FBUyxVQUFVLElBQUksUUFBUTtBQUFBLElBQ3RDO0FBQUEsSUFFQSxpQkFBMEI7QUFDeEIsYUFDRSxDQUFDLEtBQUssZUFBZSxVQUFVLFNBQVMsUUFBUSxLQUNoRCxDQUFDLEtBQUssV0FBVyxVQUFVLFNBQVMsUUFBUSxLQUM1QyxDQUFDLEtBQUssU0FBUyxVQUFVLFNBQVMsUUFBUTtBQUFBLElBRTlDO0FBQUEsRUFDRjs7O0FQL1VBLFdBQVMsK0JBQStCLE1BQXlCO0FBQy9ELFVBQU0sUUFBUyxLQUFLLFVBQTRFO0FBQ2hHLFVBQU0sWUFBWSxPQUFPLFVBQVUscUJBQXFCO0FBQ3hELFVBQU0sV0FBVyxPQUFPLFVBQVUsb0JBQW9CO0FBQ3RELFFBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxTQUFTLGlCQUFrQjtBQUMxRCxhQUFTLG1CQUFtQjtBQUM1QixVQUFNLFVBQVUsU0FBUztBQUN6QixhQUFTLE1BQU0sU0FBcUIsS0FBVSxJQUFTLElBQVM7QUFDOUQsY0FBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUU7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsR0FBRyxRQUFRO0FBQ3pCLFlBQU0sV0FDSixDQUFDLEdBQUcsYUFDSixPQUFPLFVBQVUsZUFBQUMsUUFBTyxTQUFTLFNBQVMsVUFDMUMsT0FBTyxVQUFVLGVBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTztBQUNYLGdCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQ3RDLFVBQUksVUFBVTtBQUNaLGNBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsZUFBOEI7QUFDM0MsUUFBSSxDQUFDLFNBQVMsT0FBTyxNQUFPO0FBQzVCLFVBQU0sUUFBUSxLQUFLO0FBQUEsTUFDakIsU0FBUyxNQUFNO0FBQUEsTUFDZixJQUFJLFFBQWMsQ0FBQyxZQUFZLFdBQVcsU0FBUyxHQUFHLENBQUM7QUFBQSxJQUN6RCxDQUFDO0FBQUEsRUFDSDtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFVBQU0sYUFBYTtBQUVuQixVQUFNLFFBQVEsSUFBSSxZQUFZO0FBQzlCLFVBQU0sT0FBTyxJQUFJLFdBQVc7QUFHNUIsVUFBTSxDQUFDLEVBQUUsUUFBUSxJQUFJLE1BQU0sUUFBUSxJQUFJLENBQUMsTUFBTSxRQUFRLEdBQUcsS0FBSyxLQUFLLENBQUMsQ0FBQztBQUVyRSxVQUFNLFFBQVEsSUFBSSxlQUFlO0FBRWpDLFVBQU0sTUFBTSxJQUFJLGNBQWM7QUFBQSxNQUM1QixVQUFVLE1BQU07QUFDZCxjQUFNLGtCQUFrQjtBQUN4QixjQUFNLGFBQWE7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsY0FBYyxNQUFNO0FBQ2xCLGNBQU0sa0JBQWtCO0FBQ3hCLGNBQU0sbUJBQW1CO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGVBQWUsTUFBTTtBQUNuQixjQUFNLGtCQUFrQjtBQUN4QixjQUFNLG9CQUFvQjtBQUFBLE1BQzVCO0FBQUEsTUFDQSxjQUFjLE1BQU0sTUFBTSxXQUFXO0FBQUEsTUFDckMsZ0JBQWdCLE1BQU0sTUFBTSxhQUFhO0FBQUEsTUFDekMsb0JBQW9CLE1BQU07QUFDeEIsWUFBSSxjQUFjO0FBQ2xCLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLGFBQWEsTUFBTTtBQUNqQixjQUFNLFVBQVUsSUFBSTtBQUNwQixjQUFNLE9BQU8sTUFBTSxpQkFBaUI7QUFDcEMsWUFBSSxVQUFVLEtBQUssVUFBVSxLQUFLLFFBQVEsRUFBRSxnQkFBZ0I7QUFBQSxNQUM5RDtBQUFBLE1BQ0EsY0FBYyxNQUFNO0FBQ2xCLFlBQUksVUFBVTtBQUNkLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLGNBQWMsTUFBTTtBQUNsQixZQUFJLGFBQWE7QUFDakIsY0FBTSxlQUFlO0FBQUEsTUFDdkI7QUFBQSxNQUNBLGlCQUFpQixNQUFNO0FBQ3JCLGNBQU0sY0FBYztBQUFBLE1BQ3RCO0FBQUEsTUFDQSxXQUFXLE1BQU0sTUFBTSxZQUFZO0FBQUEsSUFDckMsQ0FBQztBQUVELFFBQUksYUFBYSxNQUFNLFFBQVEsQ0FBQztBQUNoQyxRQUFJLGFBQWEsU0FBUyxXQUFXLFNBQVMsaUJBQWlCO0FBQy9ELFVBQU0sWUFBWSxFQUFFLE9BQU8sTUFBTSxJQUFJLENBQUM7QUFFdEMsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsTUFDVjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsS0FBSztBQUFBLE1BQ2IsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLFNBQXNCO0FBQy9CLHlDQUErQixJQUFJO0FBQ25DLGdCQUFNLFNBQVMsS0FBSztBQUNwQixjQUFJLFFBQVE7QUFDVixtQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxnQkFBRSxlQUFlO0FBQUEsWUFDbkIsQ0FBQztBQUFBLFVBQ0g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxRQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR3RCLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxNQUFNLGlCQUFpQjtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQU0sZUFBZSxFQUFFO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxVQUFVLElBQUk7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLFVBQVUsU0FBUztBQUN2QixjQUFNLGFBQWE7QUFBQSxNQUNyQjtBQUFBLE1BQ0EscUJBQXFCO0FBQ25CLGNBQU0sbUJBQW1CO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGtCQUFrQjtBQUNoQixjQUFNLG9CQUFvQjtBQUFBLE1BQzVCO0FBQUEsTUFDQSxlQUFlO0FBQ2IsWUFBSSxjQUFjO0FBQ2xCLFlBQUksVUFBVTtBQUNkLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
