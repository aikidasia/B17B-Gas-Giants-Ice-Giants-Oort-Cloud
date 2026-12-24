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

  // ../tmp/pf-build-phaser-shim-zFH8rD/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-zFH8rD/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/WeatherRadarScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/solarData.ts
  var MOLECULES = {
    water: {
      id: "water",
      name: "Water",
      formula: "H2O",
      shortName: "Water",
      color: "#38bdf8",
      minTempK: 220,
      maxTempK: 460,
      minLogP: -3,
      // 0.001 bar
      maxLogP: 3,
      // 1000 bar
      tripleX: 0.22,
      tripleY: 0.26,
      criticalX: 0.85,
      criticalY: 0.78,
      meltTilt: -0.05,
      kidSummary: "Earth's classic rain! Turns from water vapor (gas) into liquid droplets around 288 K and 1 bar."
    },
    co2: {
      id: "co2",
      name: "Carbon Dioxide",
      formula: "CO2",
      shortName: "CO2",
      color: "#fb923c",
      minTempK: 110,
      maxTempK: 340,
      minLogP: -3,
      // 0.001 bar
      maxLogP: 2.5,
      // ~316 bar
      tripleX: 0.46,
      tripleY: 0.67,
      criticalX: 0.84,
      criticalY: 0.88,
      meltTilt: 0.08,
      kidSummary: 'On thin-air Mars, CO2 skips the liquid phase completely and freezes straight from gas into "dry ice" snow!'
    },
    sulfuric_acid: {
      id: "sulfuric_acid",
      name: "Sulfuric Acid",
      formula: "H2SO4",
      shortName: "Acid",
      color: "#facc15",
      minTempK: 240,
      maxTempK: 540,
      minLogP: -2,
      maxLogP: 2.5,
      tripleX: 0.16,
      tripleY: 0.22,
      criticalX: 0.85,
      criticalY: 0.82,
      meltTilt: 0.07,
      kidSummary: "Forms thick corrosive clouds high above Venus, then evaporates into scorching gas before touching the ground."
    },
    methane: {
      id: "methane",
      name: "Methane",
      formula: "CH4",
      shortName: "Methane",
      color: "#f59e0b",
      minTempK: 60,
      maxTempK: 220,
      minLogP: -2,
      maxLogP: 2.5,
      tripleX: 0.22,
      tripleY: 0.28,
      criticalX: 0.78,
      criticalY: 0.79,
      meltTilt: 0.07,
      kidSummary: "At freezing outer-Solar-System temperatures (around 94 K), methane behaves like water\u2014forming clouds, rain, and lakes!"
    },
    ammonia: {
      id: "ammonia",
      name: "Ammonia",
      formula: "NH3",
      shortName: "Ammonia",
      color: "#c084fc",
      minTempK: 150,
      maxTempK: 440,
      minLogP: -2,
      maxLogP: 3,
      tripleX: 0.21,
      tripleY: 0.25,
      criticalX: 0.82,
      criticalY: 0.76,
      meltTilt: 0.07,
      kidSummary: 'Swirls through gas giant storms on Jupiter and Saturn, freezing with water into giant slushy "mushballs".'
    },
    liquid_carbon: {
      id: "liquid_carbon",
      name: "Liquid Carbon",
      formula: "C",
      shortName: "Carbon",
      color: "#22d3ee",
      minTempK: 1500,
      maxTempK: 6500,
      minLogP: 3,
      // 1,000 bar
      maxLogP: 7,
      // 10,000,000 bar (1 TPa)
      tripleX: 0.42,
      tripleY: 0.35,
      criticalX: 0.86,
      criticalY: 0.78,
      meltTilt: 0.12,
      kidSummary: "Under crushing ice-giant pressures millions of times Earth's air, carbon squeezes into liquid drops and solid diamond hail!"
    }
  };
  var MOLECULE_ORDER = [
    "water",
    "co2",
    "sulfuric_acid",
    "methane",
    "ammonia",
    "liquid_carbon"
  ];
  var CONCEPT_CARDS = {
    phase_diagram: {
      id: "phase_diagram",
      badge: "METEOROLOGY BASICS",
      title: "Reading a Phase Diagram",
      body: "A phase diagram is a weather map for molecules! It shows whether a substance is a Solid (ice), Liquid (rain), or Gas (vapor) at any Temperature (left-to-right) and Pressure (bottom-to-top).",
      vocab: "Condensation: When gas cools or gets squeezed into liquid droplets (rain) or solid crystals (snow). Watch the glowing target ring on the boundary curve!",
      expression: 1
    },
    mars_sublimation: {
      id: "mars_sublimation",
      badge: "RED PLANET ALERT",
      title: "Sublimation & Pressure Spikes",
      body: "Mars has super-thin air\u2014less than 1% of Earth's pressure! Because pressure is below CO2's triple point, carbon dioxide skips the liquid phase and freezes directly from gas into dry-ice snow.",
      vocab: "Sudden Pressure Spikes: Watch out! Storms and dust devils can jolt your pressure gauge mid-forecast. Quickly slide Pressure back into the green target zone!",
      expression: 2
    },
    venus_virga: {
      id: "venus_virga",
      badge: "EXTREME ATMOSPHERE",
      title: "Sulfuric-Acid Virga & Super-Rotation",
      body: "Venus's upper clouds zip around the planet in just 4 Earth days\u201460 times faster than the planet spins! High up, sulfuric acid condenses into rain, but the lower air is so hot it evaporates mid-fall.",
      vocab: "Virga: Rain streaks that evaporate in hot air before ever touching the ground. Super-Rotation: An atmosphere spinning vastly faster than the planet below.",
      expression: 1
    },
    titan_methane: {
      id: "titan_methane",
      badge: "OUTER MOON DISCOVERY",
      title: "Cryogenic Methane Monsoons",
      body: "Saturn's largest moon, Titan, is -179\xB0C\u2014far too cold for liquid water (water ice there is as hard as rock!). Instead, methane takes water's role, forming clouds, monsoon downpours, and hydrocarbon lakes.",
      vocab: "Cryogenic: Ultra-freezing temperatures where gases on Earth turn into liquids and solids.",
      expression: 1
    },
    jupiter_mushballs: {
      id: "jupiter_mushballs",
      badge: "GAS GIANT STORMS",
      title: "Ammonia Mushballs on Jupiter",
      body: `Deep inside Jupiter's giant thunderstorms, ammonia gas mixes with water ice like antifreeze, forming slushy hailstones coated in ice called "mushballs" that plummet deep into the atmosphere!`,
      vocab: "Mushball: A giant ammonia-water slush hailstone discovered by NASA's Juno spacecraft.",
      expression: 1
    },
    saturn_hex: {
      id: "saturn_hex",
      badge: "RINGED GIANT TELEMETRY",
      title: "Saturn's Hexagonal Jet Stream",
      body: "Saturn's north pole sports a giant six-sided jet stream wider than two Earths! High clouds rain ammonia crystals, while far deeper down, helium droplets separate and rain toward the core.",
      vocab: "Jet Stream: A fast, narrow ribbon of wind high in a planet's atmosphere that steers storms.",
      expression: 1
    },
    uranus_ice: {
      id: "uranus_ice",
      badge: "ICE GIANT FORECAST",
      title: "Sideways Seasons & Methane Clouds",
      body: "Uranus rolls around the Sun tilted on its side at 98\xB0! Its upper atmosphere freezes methane into bright cyan clouds, while crushing depths begin squeezing carbon into diamond crystals.",
      vocab: 'Ice Giant: A giant planet made mostly of heavier "icy" molecules like water, ammonia, and methane rather than just hydrogen.',
      expression: 1
    },
    neptune_diamonds: {
      id: "neptune_diamonds",
      badge: "DEEP MANTLE FINALE",
      title: "Supersonic Winds & Diamond Hail",
      body: "Neptune blasts the fastest winds in the Solar System\u2014over 2,000 km/h (faster than sound!). Thousands of kilometers below the blue clouds, millions of bars of pressure crush carbon into falling liquid-carbon and solid diamond hail!",
      vocab: "Supersonic Winds: Winds blowing faster than the speed of sound. Supercritical Fluid: Matter squeezed so hard it acts like both a gas and a liquid.",
      expression: 2
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Phase Diagram",
      def: "A pressure-vs-temperature chart showing whether a molecule is a Solid, Liquid, Gas, or Supercritical Fluid."
    },
    {
      term: "Condensation",
      def: "When a gas cools or gets compressed across a phase boundary into liquid droplets (rain) or solid crystals (snow/hail)."
    },
    {
      term: "Triple Point",
      def: "The exact temperature and pressure where a molecule can exist as solid, liquid, and gas all at once."
    },
    {
      term: "Sublimation / Deposition",
      def: "Jumping straight between solid and gas without ever melting into a liquid\u2014like CO2 dry-ice snow on Mars!"
    },
    {
      term: "Virga",
      def: "Streaks of rain that evaporate in hot, dry air before reaching the planet's surface (common with sulfuric acid on Venus)."
    },
    {
      term: "Super-Rotation",
      def: "When a planet's atmosphere whips around much faster than the solid ground spins beneath it."
    },
    {
      term: "Ammonia Mushballs",
      def: "Slushy ammonia-and-water hailstones that form inside Jupiter's massive thunderheads."
    },
    {
      term: "Supersonic Winds & Diamond Hail",
      def: "Winds faster than sound in Neptune's upper clouds, and extreme deep pressures that crush carbon into sparkling diamond rain."
    }
  ];
  var WORLDS = [
    {
      id: "earth",
      name: "EARTH",
      subtitle: "WORLD 1 \u2022 BLUE MARBLE",
      spriteKey: "planet_earth",
      spriteScale: 1,
      accentColor: "#38bdf8",
      radarTint: 3718648,
      moleculeId: "water",
      targetTempPct: 28,
      // ~287 K (14°C) near liquid/gas boundary
      targetPressPct: 50,
      // 1.0 bar (logP = 0)
      tolerancePct: 11,
      startTempPct: 74,
      startPressPct: 22,
      cloudPressLabel: "1.0 bar",
      cloudTempLabel: "288 K (15\xB0C)",
      phenomenon: "Liquid water rainstorms & swirling cyclones",
      hostClue: "Warm oceans evaporate water vapor into cool sky layers. Pick Water (H2O) and tune Pressure to 1 bar & Temp to 288 K!",
      tickerLine: "EARTH WEATHER ALERT \u2022 CUMULONIMBUS RAINBANDS FORMING AT 1.0 BAR, 288 K \u2022 WATER CONDENSATION ACTIVE",
      successFact: "Spot on! At 1 bar and ~288 K, Earth sits right in Water's sweet spot so clouds condense into life-giving liquid rain.",
      deadlineSec: 55,
      spikeCount: 0,
      weatherEffect: "water_rain",
      conceptCardId: "phase_diagram"
    },
    {
      id: "mars",
      name: "MARS",
      subtitle: "WORLD 2 \u2022 RED PLANET",
      spriteKey: "planet_mars",
      spriteScale: 1,
      accentColor: "#fb923c",
      radarTint: 16486972,
      moleculeId: "co2",
      targetTempPct: 17,
      // ~149 K (-124°C)
      targetPressPct: 15,
      // ~0.006 bar (below CO2 triple point!)
      tolerancePct: 10.5,
      startTempPct: 68,
      startPressPct: 72,
      cloudPressLabel: "0.006 bar",
      cloudTempLabel: "148 K (-125\xB0C)",
      phenomenon: "CO2 dry-ice snow & towering dust devils",
      hostClue: "Mars has ultra-thin air and freezing polar nights! Match Carbon Dioxide (CO2) and dial into the low-pressure dry-ice snow zone.",
      tickerLine: "MARS DUST DEVIL WATCH \u2022 ULTRA-THIN 0.006 BAR AIR \u2022 POLAR CO2 FREEZING DIRECTLY INTO DRY-ICE SNOW!",
      successFact: "Great forecast! Because Mars's air pressure is below CO2's triple point, gas freezes directly into dry-ice snow without becoming liquid!",
      deadlineSec: 46,
      spikeCount: 1,
      weatherEffect: "dust_dryice",
      conceptCardId: "mars_sublimation"
    },
    {
      id: "venus",
      name: "VENUS",
      subtitle: "WORLD 3 \u2022 CLOUD OVEN",
      spriteKey: "planet_venus",
      spriteScale: 1,
      accentColor: "#facc15",
      radarTint: 16436245,
      moleculeId: "sulfuric_acid",
      targetTempPct: 30,
      // ~330 K cloud deck
      targetPressPct: 46,
      // ~1.2 bar cloud deck
      tolerancePct: 10,
      startTempPct: 82,
      startPressPct: 80,
      cloudPressLabel: "1.2 bar (Clouds)",
      cloudTempLabel: "330 K (57\xB0C)",
      phenomenon: "Sulfuric-acid virga & 4-day super-rotation",
      hostClue: "Yellow super-rotating clouds whip around Venus! Select Sulfuric Acid (H2SO4) and lock onto the upper cloud deck where virga forms.",
      tickerLine: "VENUS SUPER-ROTATION ADVISORY \u2022 SULFURIC ACID DROPLETS EVAPORATING INTO HOT VIRGA 25 KM ABOVE GROUND!",
      successFact: "Bullseye! Venus's sulfuric-acid rain evaporates in the blistering lower air\u2014a wild planetary example of virga!",
      deadlineSec: 44,
      spikeCount: 1,
      weatherEffect: "acid_virga",
      conceptCardId: "venus_virga"
    },
    {
      id: "titan",
      name: "TITAN",
      subtitle: "WORLD 4 \u2022 SATURN'S MOON",
      spriteKey: "planet_titan",
      spriteScale: 1,
      accentColor: "#f59e0b",
      radarTint: 16096779,
      moleculeId: "methane",
      targetTempPct: 21,
      // ~94 K (-179°C)
      targetPressPct: 48,
      // ~1.5 bar
      tolerancePct: 10,
      startTempPct: 76,
      startPressPct: 18,
      cloudPressLabel: "1.5 bar",
      cloudTempLabel: "94 K (-179\xB0C)",
      phenomenon: "Freezing methane monsoons & orange haze",
      hostClue: "Dense orange haze at -179\xB0C! Water is frozen solid like rock here\u2014match Methane (CH4) and tune to Titan's cryogenic monsoon zone.",
      tickerLine: "TITAN MONSOON BULLETIN \u2022 SLOW-FALLING METHANE RAINDROPS FILLING POLAR HYDROCARBON SEAS AT 94 K!",
      successFact: "Awesome! Titan is the only other world in our Solar System with liquid rainstorms and lakes\u2014all made of freezing liquid methane!",
      deadlineSec: 42,
      spikeCount: 1,
      weatherEffect: "methane_monsoon",
      conceptCardId: "titan_methane"
    },
    {
      id: "jupiter",
      name: "JUPITER",
      subtitle: "WORLD 5 \u2022 STORM KING",
      spriteKey: "planet_jupiter",
      spriteScale: 1,
      accentColor: "#fb7185",
      radarTint: 16478597,
      moleculeId: "ammonia",
      targetTempPct: 33,
      // ~240 K
      targetPressPct: 54,
      // ~5 bar
      tolerancePct: 9.5,
      startTempPct: 78,
      startPressPct: 20,
      cloudPressLabel: "5.0 bar",
      cloudTempLabel: "240 K (-33\xB0C)",
      phenomenon: "Ammonia mushballs & mega-lightning storms",
      hostClue: "Colossal thunderheads swirl across Jupiter's belts! Select Ammonia (NH3) and calibrate for the 5-bar slushy mushball layer.",
      tickerLine: "JUPITER STORM DESK \u2022 SHALLOW LIGHTNING TRIGGERING GIANT AMMONIA MUSHBALLS INSIDE EQUATORIAL BELTS!",
      successFact: "Broadcast nailed! Ammonia acts like antifreeze in Jupiter's clouds, creating softball-sized slushy mushballs!",
      deadlineSec: 40,
      spikeCount: 2,
      weatherEffect: "ammonia_mushball",
      conceptCardId: "jupiter_mushballs"
    },
    {
      id: "saturn",
      name: "SATURN",
      subtitle: "WORLD 6 \u2022 RINGED GIANT",
      spriteKey: "planet_saturn",
      spriteScale: 1.18,
      accentColor: "#fde047",
      radarTint: 16638023,
      moleculeId: "ammonia",
      targetTempPct: 28,
      // ~225 K
      targetPressPct: 50,
      // ~3.5 bar
      tolerancePct: 9.5,
      startTempPct: 72,
      startPressPct: 82,
      cloudPressLabel: "3.5 bar",
      cloudTempLabel: "225 K (-48\xB0C)",
      phenomenon: "Ammonia ice storms & hexagonal jet stream",
      hostClue: "A giant 6-sided jet stream spins at Saturn's pole! Lock in Ammonia (NH3) and tune to Saturn's chilly 3.5-bar storm deck.",
      tickerLine: "SATURN POLAR RADAR \u2022 HEXAGONAL JET STREAM AT 320 KM/H \u2022 AMMONIA CLOUD DECK ACTIVE WITH DEEP HELIUM RAIN",
      successFact: "Stellar work! Saturn's pale golden bands are topped by ammonia ice clouds, with exotic helium rain far deeper inside.",
      deadlineSec: 39,
      spikeCount: 2,
      weatherEffect: "helium_hex",
      conceptCardId: "saturn_hex"
    },
    {
      id: "uranus",
      name: "URANUS",
      subtitle: "WORLD 7 \u2022 TILTED ICE GIANT",
      spriteKey: "planet_uranus",
      spriteScale: 1.12,
      accentColor: "#2dd4bf",
      radarTint: 3003583,
      moleculeId: "methane",
      targetTempPct: 35,
      // ~115 K
      targetPressPct: 68,
      // ~12 bar
      tolerancePct: 9.5,
      startTempPct: 80,
      startPressPct: 24,
      cloudPressLabel: "12 bar",
      cloudTempLabel: "115 K (-158\xB0C)",
      phenomenon: "Cyan methane clouds & deep diamond hail",
      hostClue: "Uranus's turquoise glow comes from methane absorbing red sunlight! Pick Methane (CH4) and dial up the high-pressure 12-bar cloud zone.",
      tickerLine: "URANUS ICE GIANT WATCH \u2022 98-DEGREE SIDEWAYS TILT DRIVING HIGH-PRESSURE CYAN METHANE STORMS!",
      successFact: "Spot-on forecast! Methane gives Uranus its serene cyan hue, while deeper down extreme pressure starts squeezing out diamond hail.",
      deadlineSec: 38,
      spikeCount: 2,
      weatherEffect: "uranus_diamond",
      conceptCardId: "uranus_ice"
    },
    {
      id: "neptune",
      name: "NEPTUNE",
      subtitle: "WORLD 8 \u2022 SUPERSONIC FINALE",
      spriteKey: "planet_neptune",
      spriteScale: 1,
      accentColor: "#60a5fa",
      radarTint: 6333946,
      moleculeId: "liquid_carbon",
      targetTempPct: 58,
      // ~4400 K deep mantle
      targetPressPct: 72,
      // ~1,000,000+ bar!
      tolerancePct: 9,
      startTempPct: 22,
      startPressPct: 22,
      cloudPressLabel: "1.2M bar (Deep)",
      cloudTempLabel: "4,400 K (Mantle)",
      phenomenon: "Supersonic winds & carbon-diamond hail!",
      hostClue: "Final broadcast! Dive into Neptune's crushing mantle where winds exceed Mach 1. Select Liquid Carbon (C) and lock onto the diamond-hail zone!",
      tickerLine: "NEPTUNE FINALE \u2022 2,100 KM/H SUPERSONIC WINDS ABOVE \u2022 CRUSHING CARBON-DIAMOND HAILSTORM DEEP BELOW!",
      successFact: "MAGNIFICENT! Deep inside Neptune, millions of bars of pressure compress carbon into sparkling liquid drops and solid diamond hail!",
      deadlineSec: 40,
      spikeCount: 2,
      weatherEffect: "neptune_supersonic",
      conceptCardId: "neptune_diamonds"
    }
  ];
  function sliderToTempK(mol, pct) {
    const t = Math.max(0, Math.min(100, pct)) / 100;
    return Math.round(mol.minTempK + t * (mol.maxTempK - mol.minTempK));
  }
  function sliderToPressBar(mol, pct) {
    const p = Math.max(0, Math.min(100, pct)) / 100;
    const logP = mol.minLogP + p * (mol.maxLogP - mol.minLogP);
    return Math.pow(10, logP);
  }
  function formatPressure(bar) {
    if (bar >= 1e6) return `${(bar / 1e6).toFixed(1)}M bar`;
    if (bar >= 1e3) return `${(bar / 1e3).toFixed(1)}k bar`;
    if (bar >= 10) return `${bar.toFixed(0)} bar`;
    if (bar >= 0.1) return `${bar.toFixed(1)} bar`;
    if (bar >= 0.01) return `${bar.toFixed(2)} bar`;
    return `${bar.toFixed(3)} bar`;
  }
  function formatTemp(kelvin) {
    const c = Math.round(kelvin - 273.15);
    return `${kelvin} K (${c >= 0 ? "+" : ""}${c}\xB0C)`;
  }

  // src/scenes/WeatherRadarScene.ts
  var WeatherRadarScene = class extends import_phaser.default.Scene {
    backdrop;
    planetSprite;
    radarGfx;
    fxGfx;
    currentWorld = WORLDS[0];
    radarCenterX = 320;
    radarCenterY = 360;
    radarRadius = 140;
    sweepAngle = 0;
    satAngle = 0;
    pulseTime = 0;
    spikeFlash = 0;
    successBurst = 0;
    particles = [];
    resizeHandler;
    constructor() {
      super("WeatherRadarScene");
    }
    preload() {
      this.load.image("studio_backdrop", "assets/backgrounds/studio_backdrop.png");
      for (const w of WORLDS) {
        this.load.image(w.spriteKey, `assets/sprites/${w.spriteKey}.png`);
      }
    }
    create() {
      this.particles = [];
      this.sweepAngle = 0;
      this.satAngle = 0;
      this.pulseTime = 0;
      this.spikeFlash = 0;
      this.successBurst = 0;
      this.backdrop = this.add.image(0, 0, "studio_backdrop").setOrigin(0.5, 0.5);
      this.radarGfx = this.add.graphics();
      this.planetSprite = this.add.image(this.radarCenterX, this.radarCenterY, this.currentWorld.spriteKey).setOrigin(0.5, 0.5);
      this.fxGfx = this.add.graphics();
      this.seedParticles();
      this.updateLayout();
      this.resizeHandler = () => this.updateLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
    }
    setWorld(world) {
      this.currentWorld = world;
      if (this.planetSprite && this.textures.exists(world.spriteKey)) {
        this.planetSprite.setTexture(world.spriteKey);
        this.planetSprite.setAngle(0);
      }
      this.seedParticles();
      this.updateLayout();
    }
    triggerSpikeAlert() {
      this.spikeFlash = 1;
      if (this.cameras?.main) {
        this.cameras.main.shake(260, 6e-3);
      }
    }
    triggerSuccessBurst() {
      this.successBurst = 1;
    }
    updateLayout() {
      if (!this.backdrop || !this.planetSprite) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const bgScale = Math.max(w / this.backdrop.width, h / this.backdrop.height);
      this.backdrop.setPosition(w / 2, h / 2).setScale(bgScale);
      const slot = document.getElementById("radar-viewport-slot");
      if (slot) {
        const rect = slot.getBoundingClientRect();
        if (rect.width > 40 && rect.height > 40) {
          this.radarCenterX = rect.left + rect.width * 0.5;
          this.radarCenterY = rect.top + rect.height * 0.5;
          const minDim = Math.min(rect.width, rect.height);
          this.radarRadius = Math.max(46, Math.min(185, minDim * 0.44));
        } else {
          this.fallbackLayout(w, h);
        }
      } else {
        this.fallbackLayout(w, h);
      }
      this.planetSprite.setPosition(this.radarCenterX, this.radarCenterY);
      const targetDiameter = this.radarRadius * 1.56 * this.currentWorld.spriteScale;
      const texW = this.planetSprite.width || 512;
      this.planetSprite.setScale(targetDiameter / texW);
    }
    fallbackLayout(w, h) {
      const portrait = h > w;
      this.radarCenterX = portrait ? w * 0.5 : w * 0.27;
      this.radarCenterY = portrait ? h * 0.23 : h * 0.5;
      this.radarRadius = Math.max(54, Math.min(w, h) * (portrait ? 0.19 : 0.25));
    }
    seedParticles() {
      this.particles = [];
      const count = 28;
      for (let i = 0; i < count; i++) {
        this.particles.push(this.makeParticle(true));
      }
    }
    makeParticle(randomPhase) {
      const eff = this.currentWorld.weatherEffect;
      const angle = Math.random() * Math.PI * 2;
      const rFactor = 0.25 + Math.random() * 0.85;
      const maxLife = 1.1 + Math.random() * 1.3;
      const life = randomPhase ? Math.random() * maxLife : 0;
      switch (eff) {
        case "water_rain":
          return {
            angle,
            radius: rFactor,
            speed: 0.9 + Math.random() * 0.7,
            size: 3 + Math.random() * 2,
            alpha: 0.8,
            vx: -14,
            vy: 56,
            life,
            maxLife,
            color: 3718648,
            kind: "drop"
          };
        case "dust_dryice":
          return {
            angle,
            radius: rFactor,
            speed: 1.4 + Math.random() * 1.2,
            size: 2.5 + Math.random() * 2.5,
            alpha: 0.85,
            vx: 25,
            vy: 15,
            life,
            maxLife,
            color: Math.random() > 0.45 ? 16486972 : 14742270,
            kind: Math.random() > 0.45 ? "vortex" : "flake"
          };
        case "acid_virga":
          return {
            angle,
            radius: rFactor,
            speed: 1.8 + Math.random() * 0.8,
            size: 3.5,
            alpha: 0.9,
            vx: 38,
            vy: 30,
            life,
            maxLife: 0.9 + Math.random() * 0.6,
            color: 16436245,
            kind: "streak"
          };
        case "methane_monsoon":
          return {
            angle,
            radius: rFactor,
            speed: 0.65 + Math.random() * 0.4,
            size: 4 + Math.random() * 2,
            alpha: 0.85,
            vx: -8,
            vy: 34,
            life,
            maxLife,
            color: 16096779,
            kind: "drop"
          };
        case "ammonia_mushball":
          return {
            angle,
            radius: rFactor,
            speed: 1.5 + Math.random() * 1,
            size: 4 + Math.random() * 3,
            alpha: 0.85,
            vx: 44,
            vy: 22,
            life,
            maxLife,
            color: Math.random() > 0.35 ? 15324671 : 16478597,
            kind: "flake"
          };
        case "helium_hex":
          return {
            angle,
            radius: 0.55 + Math.random() * 0.5,
            speed: 1.3 + Math.random() * 0.6,
            size: 3 + Math.random() * 2,
            alpha: 0.85,
            vx: 0,
            vy: 0,
            life,
            maxLife,
            color: 16638023,
            kind: "vortex"
          };
        case "uranus_diamond":
          return {
            angle,
            radius: rFactor,
            speed: 1.1 + Math.random() * 0.7,
            size: 4 + Math.random() * 2,
            alpha: 0.9,
            vx: 16,
            vy: 42,
            life,
            maxLife,
            color: 6220500,
            kind: "diamond"
          };
        case "neptune_supersonic":
        default:
          return {
            angle,
            radius: rFactor,
            speed: 3.1 + Math.random() * 1.6,
            size: 4.5 + Math.random() * 2.5,
            alpha: 0.95,
            vx: 95,
            vy: 38,
            life,
            maxLife: 0.85 + Math.random() * 0.6,
            color: Math.random() > 0.4 ? 12248829 : 6333946,
            kind: Math.random() > 0.4 ? "diamond" : "streak"
          };
      }
    }
    stepSimulation(dt) {
      this.pulseTime += dt;
      this.sweepAngle = (this.sweepAngle + dt * 1.35) % (Math.PI * 2);
      this.satAngle = (this.satAngle + dt * 0.55) % (Math.PI * 2);
      if (this.spikeFlash > 0) {
        this.spikeFlash = Math.max(0, this.spikeFlash - dt * 1.4);
      }
      if (this.successBurst > 0) {
        this.successBurst = Math.max(0, this.successBurst - dt * 1.2);
      }
      if (this.planetSprite) {
        const spinRate = this.currentWorld.id === "venus" ? 7.5 : this.currentWorld.id === "neptune" ? 9.5 : 3.2;
        this.planetSprite.angle += dt * spinRate;
      }
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.life += dt;
        p.angle += dt * p.speed;
        if (p.life >= p.maxLife) {
          this.particles[i] = this.makeParticle(false);
        }
      }
      this.drawRadar();
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    drawRadar() {
      if (!this.radarGfx || !this.fxGfx) return;
      const cx = this.radarCenterX;
      const cy = this.radarCenterY;
      const r = this.radarRadius;
      const tint = this.spikeFlash > 0.1 ? 15680580 : this.currentWorld.radarTint;
      this.radarGfx.clear();
      this.radarGfx.lineStyle(2, tint, 0.45 + 0.25 * Math.sin(this.pulseTime * 3));
      this.radarGfx.strokeCircle(cx, cy, r * 1.06);
      this.radarGfx.lineStyle(1, tint, 0.22);
      this.radarGfx.strokeCircle(cx, cy, r * 0.85);
      this.radarGfx.strokeCircle(cx, cy, r * 1.24);
      this.radarGfx.lineStyle(1, tint, 0.2);
      this.radarGfx.lineBetween(cx - r * 1.28, cy, cx + r * 1.28, cy);
      this.radarGfx.lineBetween(cx, cy - r * 1.28, cx, cy + r * 1.28);
      const satX = cx + Math.cos(this.satAngle) * r * 1.16;
      const satY = cy + Math.sin(this.satAngle) * r * 1.16;
      this.radarGfx.fillStyle(16498468, 0.95);
      this.radarGfx.fillCircle(satX, satY, 4.5);
      this.radarGfx.lineStyle(1.5, 16707722, 0.7);
      this.radarGfx.strokeCircle(satX, satY, 8 + Math.sin(this.pulseTime * 6) * 2);
      this.fxGfx.clear();
      const wedgeSpan = 0.45;
      this.fxGfx.fillStyle(tint, 0.14);
      this.fxGfx.slice(
        cx,
        cy,
        r * 1.05,
        this.sweepAngle - wedgeSpan,
        this.sweepAngle,
        false
      );
      this.fxGfx.fillPath();
      this.fxGfx.lineStyle(2, tint, 0.72);
      this.fxGfx.lineBetween(
        cx,
        cy,
        cx + Math.cos(this.sweepAngle) * r * 1.05,
        cy + Math.sin(this.sweepAngle) * r * 1.05
      );
      for (const p of this.particles) {
        const progress = p.life / p.maxLife;
        const fade = Math.sin(progress * Math.PI);
        const a = p.alpha * fade;
        const baseR = p.radius * r * 0.78;
        let px = cx + Math.cos(p.angle) * baseR;
        let py = cy + Math.sin(p.angle) * baseR;
        if (p.kind === "drop" || p.kind === "streak" || p.kind === "diamond") {
          px += p.vx * (progress - 0.5) * 0.55;
          py += p.vy * (progress - 0.5) * 0.55;
        }
        if (p.kind === "drop") {
          this.fxGfx.lineStyle(2, p.color, a);
          this.fxGfx.lineBetween(px, py, px + p.vx * 0.12, py + p.vy * 0.16);
        } else if (p.kind === "streak") {
          this.fxGfx.lineStyle(2.2, p.color, a * (1 - progress * 0.5));
          this.fxGfx.lineBetween(px, py, px - p.vx * 0.18, py - p.vy * 0.12);
        } else if (p.kind === "diamond") {
          const s = p.size;
          this.fxGfx.fillStyle(16777215, a);
          this.fxGfx.lineStyle(1, p.color, a);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(px, py - s);
          this.fxGfx.lineTo(px + s * 0.7, py);
          this.fxGfx.lineTo(px, py + s);
          this.fxGfx.lineTo(px - s * 0.7, py);
          this.fxGfx.closePath();
          this.fxGfx.fillPath();
          this.fxGfx.strokePath();
        } else {
          this.fxGfx.fillStyle(p.color, a);
          this.fxGfx.fillCircle(px, py, p.size * 0.65);
        }
      }
      if (this.spikeFlash > 0) {
        const expand = (1 - this.spikeFlash) * r * 0.55;
        this.fxGfx.lineStyle(4, 15680580, this.spikeFlash * 0.9);
        this.fxGfx.strokeCircle(cx, cy, r * 0.9 + expand);
      }
      if (this.successBurst > 0) {
        const expand = (1 - this.successBurst) * r * 0.65;
        this.fxGfx.lineStyle(4, 3462041, this.successBurst * 0.95);
        this.fxGfx.strokeCircle(cx, cy, r * 0.85 + expand);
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

  // src/systems/phaseDiagram.ts
  function getPhaseZone(mol, tempPct, pressPct) {
    const x = Math.max(0, Math.min(1, tempPct / 100));
    const y = Math.max(0, Math.min(1, pressPct / 100));
    const tx = mol.tripleX;
    const ty = mol.tripleY;
    const cx = mol.criticalX;
    const cy = mol.criticalY;
    if (x >= cx && y >= cy) {
      return "SUPERCRITICAL";
    }
    if (y < ty) {
      const tNorm = ty > 0.04 ? (y - 0.04) / (ty - 0.04) : 1;
      const subX = Math.max(0, tx * Math.pow(Math.max(0, tNorm), 0.72));
      return x <= subX ? "SOLID" : "GAS";
    }
    const meltX = tx + mol.meltTilt * ((y - ty) / Math.max(0.01, 1 - ty));
    if (x <= meltX) {
      return "SOLID";
    }
    if (x < cx) {
      const u = (x - tx) / Math.max(0.01, cx - tx);
      const vapY = ty + (cy - ty) * Math.pow(Math.max(0, u), 1.35);
      return y >= vapY ? "LIQUID" : "GAS";
    }
    return "GAS";
  }
  var PhaseDiagramRenderer = class {
    canvas;
    ctx;
    isDragging = false;
    onInteract;
    // Plot padding inside canvas CSS pixels
    padL = 36;
    padR = 14;
    padT = 14;
    padB = 26;
    constructor(canvas, onInteract) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for phase diagram");
      this.ctx = ctx;
      this.onInteract = onInteract;
      this.bindPointer();
      this.resize();
    }
    bindPointer() {
      const updateFromEvent = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const plotW = Math.max(10, rect.width - this.padL - this.padR);
        const plotH = Math.max(10, rect.height - this.padT - this.padB);
        const localX = e.clientX - rect.left - this.padL;
        const localY = e.clientY - rect.top - this.padT;
        const tempPct = Math.max(0, Math.min(100, localX / plotW * 100));
        const pressPct = Math.max(0, Math.min(100, (1 - localY / plotH) * 100));
        this.onInteract(
          Math.round(pressPct * 2) / 2,
          Math.round(tempPct * 2) / 2
        );
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        this.isDragging = true;
        this.canvas.setPointerCapture?.(e.pointerId);
        updateFromEvent(e);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.isDragging) return;
        updateFromEvent(e);
      });
      const endDrag = () => {
        this.isDragging = false;
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(100, Math.floor(rect.height));
      if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    render(state) {
      this.resize();
      const ctx = this.ctx;
      const rect = this.canvas.getBoundingClientRect();
      const W = Math.max(200, rect.width);
      const H = Math.max(100, rect.height);
      const pL = this.padL;
      const pR = this.padR;
      const pT = this.padT;
      const pB = this.padB;
      const plotW = W - pL - pR;
      const plotH = H - pT - pB;
      const toX = (normX) => pL + normX * plotW;
      const toY = (normY) => pT + (1 - normY) * plotH;
      ctx.fillStyle = "#061022";
      ctx.fillRect(0, 0, W, H);
      if (!state.molecule) {
        this.drawGridAndAxes(ctx, pL, pT, plotW, plotH, W, H, null);
        ctx.fillStyle = "rgba(14, 30, 62, 0.85)";
        ctx.fillRect(pL + 16, pT + plotH * 0.34, plotW - 32, plotH * 0.32);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pL + 16, pT + plotH * 0.34, plotW - 32, plotH * 0.32);
        ctx.fillStyle = "#fbbf24";
        ctx.font = '700 13px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          "STEP 1: PICK A RAIN MOLECULE ABOVE",
          pL + plotW / 2,
          pT + plotH * 0.5
        );
        return;
      }
      const mol = state.molecule;
      const tx = mol.tripleX;
      const ty = mol.tripleY;
      const cx = mol.criticalX;
      const cy = mol.criticalY;
      const meltTopX = Math.max(0.05, Math.min(0.95, tx + mol.meltTilt));
      ctx.save();
      ctx.beginPath();
      ctx.rect(pL, pT, plotW, plotH);
      ctx.clip();
      ctx.fillStyle = "rgba(249, 115, 22, 0.20)";
      ctx.fillRect(pL, pT, plotW, plotH);
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(1));
      ctx.lineTo(toX(meltTopX), toY(1));
      ctx.lineTo(toX(tx), toY(ty));
      for (let i = 10; i >= 0; i--) {
        const f = i / 10;
        const sy = 0.04 + f * (ty - 0.04);
        const sx = tx * Math.pow(f, 0.72);
        ctx.lineTo(toX(sx), toY(sy));
      }
      ctx.lineTo(toX(0), toY(0));
      ctx.closePath();
      ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(toX(meltTopX), toY(1));
      ctx.lineTo(toX(cx), toY(1));
      ctx.lineTo(toX(cx), toY(cy));
      for (let i = 12; i >= 0; i--) {
        const u = i / 12;
        const vx = tx + u * (cx - tx);
        const vy = ty + (cy - ty) * Math.pow(u, 1.35);
        ctx.lineTo(toX(vx), toY(vy));
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(45, 212, 191, 0.28)";
      ctx.fill();
      ctx.fillStyle = "rgba(192, 132, 252, 0.25)";
      ctx.fillRect(toX(cx), toY(1), toX(1) - toX(cx), toY(cy) - toY(1));
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(192, 132, 252, 0.65)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(toX(cx), toY(cy));
      ctx.lineTo(toX(cx), toY(1));
      ctx.moveTo(toX(cx), toY(cy));
      ctx.lineTo(toX(1), toY(cy));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const f = i / 12;
        const sy = 0.04 + f * (ty - 0.04);
        const sx = tx * Math.pow(f, 0.72);
        if (i === 0) ctx.moveTo(toX(sx), toY(sy));
        else ctx.lineTo(toX(sx), toY(sy));
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(toX(tx), toY(ty));
      ctx.lineTo(toX(meltTopX), toY(1));
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const vx = tx + u * (cx - tx);
        const vy = ty + (cy - ty) * Math.pow(u, 1.35);
        if (i === 0) ctx.moveTo(toX(vx), toY(vy));
        else ctx.lineTo(toX(vx), toY(vy));
      }
      ctx.stroke();
      ctx.font = '700 10.5px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(125, 211, 252, 0.92)";
      ctx.fillText("SOLID", toX(Math.max(0.1, tx * 0.48)), toY(0.66));
      ctx.fillStyle = "rgba(94, 234, 212, 0.95)";
      ctx.fillText("LIQUID", toX((tx + cx) * 0.5), toY(Math.min(0.88, (ty + 1) * 0.58)));
      ctx.fillStyle = "rgba(253, 186, 116, 0.95)";
      ctx.fillText("GAS", toX(Math.min(0.86, tx + (1 - tx) * 0.56)), toY(Math.max(0.16, ty * 0.75)));
      ctx.fillStyle = "rgba(216, 180, 254, 0.9)";
      ctx.font = '700 9px "Chakra Petch", sans-serif';
      ctx.fillText("SUPER", toX((cx + 1) * 0.5), toY((cy + 1) * 0.5));
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(toX(tx), toY(ty), 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c084fc";
      ctx.beginPath();
      ctx.arc(toX(cx), toY(cy), 4, 0, Math.PI * 2);
      ctx.fill();
      if (state.isMoleculeCorrect) {
        const targetX = toX(state.world.targetTempPct / 100);
        const targetY = toY(state.world.targetPressPct / 100);
        const rx = state.world.tolerancePct / 100 * plotW;
        const ry = state.world.tolerancePct / 100 * plotH;
        const pulse = 1 + 0.08 * Math.sin(state.timeSec * 5.2);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(targetX, targetY, rx * pulse, ry * pulse, 0, 0, Math.PI * 2);
        ctx.fillStyle = state.isLockedIn ? "rgba(52, 211, 153, 0.34)" : "rgba(251, 191, 36, 0.24)";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = state.isLockedIn ? "#34d399" : "#fbbf24";
        ctx.setLineDash([5, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = state.isLockedIn ? "#6ee7b7" : "#fde047";
        ctx.font = '700 9.5px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(
          state.isLockedIn ? "LOCKED!" : "TARGET ZONE",
          targetX,
          Math.max(pT + 10, targetY - ry - 7)
        );
        ctx.restore();
      } else {
        ctx.fillStyle = "rgba(127, 29, 29, 0.82)";
        ctx.fillRect(pL + 6, pT + 6, plotW - 12, 22);
        ctx.strokeStyle = "rgba(251, 113, 133, 0.8)";
        ctx.lineWidth = 1;
        ctx.strokeRect(pL + 6, pT + 6, plotW - 12, 22);
        ctx.fillStyle = "#fecdd3";
        ctx.font = '700 10.5px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          `${mol.name.toUpperCase()} DOES NOT RAIN ON ${state.world.name} \u2014 TRY ANOTHER MOLECULE!`,
          pL + plotW / 2,
          pT + 17
        );
      }
      const probeX = toX(state.tempPct / 100);
      const probeY = toY(state.pressPct / 100);
      ctx.strokeStyle = state.spikeActive ? "rgba(239, 68, 68, 0.7)" : state.isLockedIn ? "rgba(52, 211, 153, 0.65)" : "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(probeX, pT);
      ctx.lineTo(probeX, pT + plotH);
      ctx.moveTo(pL, probeY);
      ctx.lineTo(pL + plotW, probeY);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(probeX, probeY, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = state.spikeActive ? "#ef4444" : state.isLockedIn ? "#34d399" : "#ffffff";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#071124";
      ctx.stroke();
      ctx.restore();
      this.drawGridAndAxes(ctx, pL, pT, plotW, plotH, W, H, mol);
    }
    drawGridAndAxes(ctx, pL, pT, plotW, plotH, W, H, mol) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(pL, pT, plotW, plotH);
      ctx.fillStyle = "#94a3b8";
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("TEMPERATURE (K) \u2192", pL + plotW / 2, H - 3);
      ctx.save();
      ctx.translate(12, pT + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("PRESSURE (bar) \u2192", 0, 0);
      ctx.restore();
      if (mol) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = '700 9.5px "Space Mono", monospace';
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText(`${mol.minTempK}K`, pL + 2, H - 3);
        ctx.textAlign = "right";
        ctx.fillText(`${mol.maxTempK}K`, W - this.padR, H - 3);
      }
    }
  };

  // src/systems/gameController.ts
  var SAVE_KEY = "planetary_weather_desk_v1";
  var DEFAULT_SAVE = {
    highScore: 0,
    unlockedWorlds: 1,
    completedShifts: 0,
    seenConcepts: []
  };
  var GameController = class {
    radarScene;
    diagram;
    audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.68,
      muteStorageKey: "pwd_muted_v1",
      defaultSfxMinGapMs: 45
    });
    saveData = { ...DEFAULT_SAVE };
    audioLoaded = false;
    audioStarted = false;
    // Core game state
    screen = "title";
    paused = false;
    score = 0;
    lives = 3;
    streak = 0;
    bestStreak = 0;
    worldIndex = 0;
    selectedMolecule = null;
    tempPct = 50;
    pressPct = 50;
    timeRemaining = 45;
    elapsedSec = 0;
    forecastsCorrect = 0;
    forecastsAttempted = 0;
    // Tutorial state (steps 1..4 on Earth)
    tutorialActive = false;
    tutorialStep = 0;
    // Pressure spike scheduling
    spikesRemaining = 0;
    nextSpikeAt = 0;
    spikeActive = false;
    spikeTimer = 0;
    spikeDriftDir = 1;
    // UI modal / toast state
    modalOpen = false;
    waitingForNextWorld = false;
    wasLockedIn = false;
    // DOM references
    elTitleOverlay = document.getElementById("title-overlay");
    elConceptOverlay = document.getElementById("concept-overlay");
    elGlossaryOverlay = document.getElementById("glossary-overlay");
    elSummaryOverlay = document.getElementById("summary-overlay");
    elResultToast = document.getElementById("result-toast");
    elTutorialBanner = document.getElementById("tutorial-banner");
    elSpikeAlert = document.getElementById("spike-alert");
    elHudWorld = document.getElementById("hud-world");
    elHudTimer = document.getElementById("hud-timer");
    elHudScore = document.getElementById("hud-score");
    elHudStreak = document.getElementById("hud-streak");
    elWorldName = document.getElementById("world-name");
    elWorldTag = document.getElementById("world-tag");
    elWorldPhenom = document.getElementById("world-phenomenon");
    elTelePress = document.getElementById("tele-pressure");
    elTeleTemp = document.getElementById("tele-temp");
    elHostText = document.getElementById("host-text");
    elHostSprite = document.getElementById("host-sprite");
    elTickerText = document.getElementById("ticker-text");
    elMoleculeGrid = document.getElementById("molecule-grid");
    elStatusMol = document.getElementById("status-molecule");
    elStatusPhase = document.getElementById("status-phase");
    elStatusLock = document.getElementById("status-lock");
    elDiagramHint = document.getElementById("diagram-hint");
    elSliderPress = document.getElementById("slider-pressure");
    elSliderTemp = document.getElementById("slider-temp");
    elValPress = document.getElementById("val-pressure");
    elValTemp = document.getElementById("val-temp");
    elCardPress = document.getElementById("card-pressure");
    elCardTemp = document.getElementById("card-temp");
    elBroadcastBtn = document.getElementById("broadcast-btn");
    elMuteBtn = document.getElementById("btn-mute");
    elSecMolecules = document.getElementById("sec-molecules");
    elSecDiagram = document.getElementById("sec-diagram");
    elSecGauges = document.getElementById("sec-gauges");
    molButtons = /* @__PURE__ */ new Map();
    rafId = 0;
    lastFrameMs = 0;
    constructor(radarScene) {
      this.radarScene = radarScene;
      const phaseCanvas = document.getElementById("phase-canvas");
      this.diagram = new PhaseDiagramRenderer(phaseCanvas, (p, t) => {
        if (this.screen !== "playing" || this.modalOpen || this.waitingForNextWorld) return;
        this.setGauges(p, t);
      });
      document.body.classList.add("screen-title");
      this.buildMoleculeButtons();
      this.buildGlossary();
      this.bindUIEvents();
      this.loadPersistence();
      this.preloadAudio();
      this.refreshUI();
      this.startLoop();
    }
    async loadPersistence() {
      try {
        const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
        this.saveData = { ...DEFAULT_SAVE, ...loaded };
      } catch {
        this.saveData = { ...DEFAULT_SAVE };
      }
    }
    async persist() {
      try {
        await saveState(SAVE_KEY, this.saveData);
      } catch {
      }
    }
    preloadAudio() {
      this.audio.load({
        bgm: "assets/audio/weather_desk_bgm.mp3",
        click: "assets/audio/sfx_click.wav",
        tick: "assets/audio/sfx_tick.wav",
        select: "assets/audio/sfx_select.wav",
        success: "assets/audio/sfx_success.wav",
        error: "assets/audio/sfx_error.wav",
        spike: "assets/audio/sfx_spike.wav",
        victory: "assets/audio/sfx_victory.wav",
        lock: "assets/audio/sfx_lock.wav"
      }).then(() => {
        this.audioLoaded = true;
        if (this.audioStarted && !this.audio.isMuted()) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      }).catch(() => {
      });
    }
    ensureAudioUnlocked() {
      this.audio.unlock();
      if (!this.audioStarted) {
        this.audioStarted = true;
        if (this.audioLoaded && !this.audio.isMuted()) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 500 });
        }
      }
      this.updateMuteLabel();
    }
    updateMuteLabel() {
      this.elMuteBtn.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
    }
    buildMoleculeButtons() {
      this.elMoleculeGrid.innerHTML = "";
      for (const id of MOLECULE_ORDER) {
        const m = MOLECULES[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mol-btn";
        btn.dataset.mol = id;
        btn.innerHTML = `<span class="mol-formula">${m.formula}</span><span class="mol-name">${m.shortName}</span>`;
        btn.addEventListener("click", () => {
          this.ensureAudioUnlocked();
          this.selectMolecule(id);
        });
        this.elMoleculeGrid.appendChild(btn);
        this.molButtons.set(id, btn);
      }
    }
    buildGlossary() {
      const list = document.getElementById("glossary-list");
      list.innerHTML = GLOSSARY_ENTRIES.map(
        (g) => `<div class="glossary-item"><strong>${g.term}</strong><p>${g.def}</p></div>`
      ).join("");
    }
    bindUIEvents() {
      document.getElementById("btn-start-shift").addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("click");
        this.startShift(false);
      });
      document.getElementById("btn-start-skip-tut").addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("click");
        this.startShift(true);
      });
      this.elSliderPress.addEventListener("input", () => {
        this.ensureAudioUnlocked();
        this.setGauges(parseFloat(this.elSliderPress.value), this.tempPct);
      });
      this.elSliderTemp.addEventListener("input", () => {
        this.ensureAudioUnlocked();
        this.setGauges(this.pressPct, parseFloat(this.elSliderTemp.value));
      });
      this.elBroadcastBtn.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.submitForecast();
      });
      document.getElementById("tut-skip-btn").addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("click");
        this.tutorialActive = false;
        this.tutorialStep = 0;
        this.elTutorialBanner.classList.remove("active");
        this.clearTutorialHighlights();
        this.refreshUI();
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("click");
        this.dismissModal();
      });
      document.getElementById("btn-next-world").addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("click");
        this.nextWorld();
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("click");
        this.modalOpen = true;
        this.elGlossaryOverlay.classList.remove("hidden");
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("click");
        this.elGlossaryOverlay.classList.add("hidden");
        this.modalOpen = !this.elConceptOverlay.classList.contains("hidden");
      });
      this.elMuteBtn.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.toggleMute();
        if (!this.audio.isMuted() && this.audioLoaded) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 300 });
        }
        this.updateMuteLabel();
      });
      document.getElementById("btn-play-again").addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("click");
        this.startShift(true);
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.ensureAudioUnlocked();
          this.startShift(false);
          return;
        }
        if (this.modalOpen && (e.key === "Enter" || e.key === " " || e.key === "Escape")) {
          e.preventDefault();
          this.dismissModal();
          return;
        }
        if (this.waitingForNextWorld && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.nextWorld();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key >= "1" && e.key <= "6") {
          const idx = parseInt(e.key, 10) - 1;
          if (MOLECULE_ORDER[idx]) {
            this.ensureAudioUnlocked();
            this.selectMolecule(MOLECULE_ORDER[idx]);
          }
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          this.setGauges(Math.min(100, this.pressPct + 2.5), this.tempPct);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          this.setGauges(Math.max(0, this.pressPct - 2.5), this.tempPct);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          this.setGauges(this.pressPct, Math.min(100, this.tempPct + 2.5));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          this.setGauges(this.pressPct, Math.max(0, this.tempPct - 2.5));
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.submitForecast();
        }
      });
      window.addEventListener("resize", () => {
        this.radarScene.updateLayout();
        this.diagram.resize();
      });
    }
    startShift(skipTutorial = false) {
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.bestStreak = 0;
      this.forecastsCorrect = 0;
      this.forecastsAttempted = 0;
      this.worldIndex = 0;
      this.tutorialActive = !skipTutorial;
      this.tutorialStep = skipTutorial ? 0 : 1;
      this.elTitleOverlay.classList.add("hidden");
      document.body.classList.remove("screen-title");
      this.elSummaryOverlay.classList.add("hidden");
      this.elResultToast.classList.remove("active");
      this.elGlossaryOverlay.classList.add("hidden");
      this.elConceptOverlay.classList.add("hidden");
      this.modalOpen = false;
      this.waitingForNextWorld = false;
      this.loadWorld(0, !skipTutorial);
      requestAnimationFrame(() => this.radarScene.updateLayout());
    }
    get currentWorld() {
      return WORLDS[this.worldIndex] || WORLDS[0];
    }
    loadWorld(index, showInitialConcept = true) {
      this.worldIndex = index;
      const world = this.currentWorld;
      this.selectedMolecule = null;
      this.tempPct = world.startTempPct;
      this.pressPct = world.startPressPct;
      this.timeRemaining = world.deadlineSec;
      this.waitingForNextWorld = false;
      this.wasLockedIn = false;
      this.spikesRemaining = this.tutorialActive ? 0 : world.spikeCount;
      this.spikeActive = false;
      this.spikeTimer = 0;
      this.nextSpikeAt = this.spikesRemaining > 0 ? Math.max(8, world.deadlineSec * 0.25) : 9999;
      this.elSpikeAlert.classList.remove("active");
      this.elCardPress.classList.remove("spike-active");
      this.elResultToast.classList.remove("active");
      this.radarScene.setWorld(world);
      this.setHostExpression(1);
      this.elHostText.textContent = world.hostClue;
      this.elTickerText.textContent = world.tickerLine;
      if (this.tutorialActive && index === 0) {
        this.tutorialStep = 1;
        this.updateTutorialUI();
      } else {
        this.elTutorialBanner.classList.remove("active");
        this.clearTutorialHighlights();
      }
      if (showInitialConcept && world.conceptCardId) {
        const card = CONCEPT_CARDS[world.conceptCardId];
        if (card) {
          this.openConceptCard(card.id);
        }
      }
      this.refreshUI();
    }
    openConceptCard(cardId) {
      const card = CONCEPT_CARDS[cardId];
      if (!card) return;
      this.modalOpen = true;
      document.getElementById("concept-badge").textContent = card.badge;
      document.getElementById("concept-title").textContent = card.title;
      document.getElementById("concept-body").textContent = card.body;
      document.getElementById("concept-vocab").textContent = card.vocab;
      const spr = document.getElementById("concept-host-sprite");
      spr.style.backgroundPosition = `${card.expression / 3 * 100}% 0`;
      this.elConceptOverlay.classList.remove("hidden");
      if (!this.saveData.seenConcepts.includes(cardId)) {
        this.saveData.seenConcepts.push(cardId);
        this.persist();
      }
    }
    dismissModal() {
      this.elConceptOverlay.classList.add("hidden");
      this.elGlossaryOverlay.classList.add("hidden");
      this.modalOpen = false;
      this.refreshUI();
    }
    selectMolecule(id) {
      if (this.screen !== "playing" || this.waitingForNextWorld) return;
      this.selectedMolecule = id;
      const isRight = id === this.currentWorld.moleculeId;
      this.audio.playSfx(isRight ? "select" : "click");
      if (isRight) {
        this.setHostExpression(1);
        this.elHostText.textContent = `${MOLECULES[id].name} matched! Now tune Pressure and Temperature into the glowing target condensation zone!`;
        if (this.tutorialActive && this.tutorialStep === 1) {
          this.tutorialStep = 2;
          this.updateTutorialUI();
        }
      } else {
        this.setHostExpression(0);
        this.elHostText.textContent = `Hmm, ${MOLECULES[id].name} won't rain at ${this.currentWorld.name}'s conditions (${this.currentWorld.cloudPressLabel}, ${this.currentWorld.cloudTempLabel}). Try another molecule!`;
      }
      this.checkLockInFeedback();
      this.refreshUI();
    }
    setGauges(pressPct, tempPct) {
      if (this.screen !== "playing" || this.waitingForNextWorld) return;
      const prevP = this.pressPct;
      const prevT = this.tempPct;
      this.pressPct = Math.max(0, Math.min(100, pressPct));
      this.tempPct = Math.max(0, Math.min(100, tempPct));
      if (Math.abs(prevP - this.pressPct) >= 2 || Math.abs(prevT - this.tempPct) >= 2) {
        this.audio.playSfx("tick", { volume: 0.35, minGapMs: 70 });
      }
      if (this.tutorialActive && this.tutorialStep === 2 && this.selectedMolecule === this.currentWorld.moleculeId) {
        this.tutorialStep = 3;
        this.updateTutorialUI();
      }
      if (this.tutorialActive && this.tutorialStep === 3 && this.isLockedIn()) {
        this.tutorialStep = 4;
        this.updateTutorialUI();
      }
      this.checkLockInFeedback();
      this.refreshUI();
    }
    checkLockInFeedback() {
      const locked = this.isLockedIn();
      if (locked && !this.wasLockedIn) {
        this.audio.playSfx("lock");
        if (this.spikeActive) {
          this.spikeActive = false;
          this.elSpikeAlert.classList.remove("active");
          this.elCardPress.classList.remove("spike-active");
          this.setHostExpression(3);
          this.elHostText.textContent = "Pressure stabilized! Hit ON AIR: ISSUE FORECAST now!";
        }
      }
      this.wasLockedIn = locked;
    }
    isLockedIn() {
      const world = this.currentWorld;
      if (this.selectedMolecule !== world.moleculeId) return false;
      const dx = this.tempPct - world.targetTempPct;
      const dy = this.pressPct - world.targetPressPct;
      return Math.hypot(dx, dy) <= world.tolerancePct;
    }
    isPressureLocked() {
      const world = this.currentWorld;
      return this.selectedMolecule === world.moleculeId && Math.abs(this.pressPct - world.targetPressPct) <= world.tolerancePct;
    }
    isTempLocked() {
      const world = this.currentWorld;
      return this.selectedMolecule === world.moleculeId && Math.abs(this.tempPct - world.targetTempPct) <= world.tolerancePct;
    }
    submitForecast() {
      if (this.screen !== "playing" || this.modalOpen || this.waitingForNextWorld) return;
      const world = this.currentWorld;
      if (!this.selectedMolecule) {
        this.audio.playSfx("error");
        this.setHostExpression(2);
        this.elHostText.textContent = "Pick a condensable rain molecule first before going On Air!";
        return;
      }
      if (this.selectedMolecule !== world.moleculeId) {
        this.audio.playSfx("error");
        this.streak = 0;
        this.setHostExpression(2);
        this.elHostText.textContent = `Wrong molecule! Check ${world.name}'s clues: ${world.phenomenon}.`;
        this.refreshUI();
        return;
      }
      if (!this.isLockedIn()) {
        this.audio.playSfx("error");
        this.setHostExpression(2);
        this.elHostText.textContent = "Almost there! Adjust both Pressure and Temperature sliders until the crosshair sits inside the glowing Target Zone.";
        return;
      }
      this.forecastsAttempted += 1;
      this.forecastsCorrect += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      const timeBonus = Math.round(this.timeRemaining * 15);
      const streakBonus = this.streak * 100;
      const roundPoints = 500 + timeBonus + streakBonus;
      this.score += roundPoints;
      this.audio.playSfx("success");
      this.radarScene.triggerSuccessBurst();
      this.setHostExpression(3);
      this.elHostText.textContent = world.successFact;
      if (this.tutorialActive) {
        this.tutorialActive = false;
        this.tutorialStep = 0;
        this.elTutorialBanner.classList.remove("active");
        this.clearTutorialHighlights();
      }
      this.showResultToast(
        true,
        `${world.name} FORECAST LIVE!`,
        world.successFact,
        `+${roundPoints} PTS  \u2022  TIME BONUS +${timeBonus}  \u2022  STREAK x${this.streak}`
      );
      this.refreshUI();
    }
    handleDeadlineExpired() {
      const world = this.currentWorld;
      this.forecastsAttempted += 1;
      this.streak = 0;
      this.audio.playSfx("error");
      this.setHostExpression(2);
      this.showResultToast(
        false,
        `${world.name} DEADLINE MISSED`,
        `The forecast window closed! ${world.name}'s rain molecule is ${MOLECULES[world.moleculeId].name} (${MOLECULES[world.moleculeId].formula}) at ${world.cloudPressLabel}, ${world.cloudTempLabel}.`,
        `STREAK RESET \u2022 MOVING TO NEXT WORLD`
      );
      this.refreshUI();
    }
    showResultToast(success, headline, fact, scoreLine) {
      this.waitingForNextWorld = true;
      this.elResultToast.classList.toggle("miss", !success);
      document.getElementById("result-headline").textContent = headline;
      document.getElementById("result-fact").textContent = fact;
      document.getElementById("result-score-row").textContent = scoreLine;
      const btn = document.getElementById("btn-next-world");
      btn.textContent = this.worldIndex >= WORLDS.length - 1 ? "VIEW SHIFT SUMMARY \u2192" : "NEXT WORLD \u2192";
      this.elResultToast.classList.add("active");
    }
    nextWorld() {
      if (!this.waitingForNextWorld) return;
      this.elResultToast.classList.remove("active");
      this.waitingForNextWorld = false;
      if (this.worldIndex >= WORLDS.length - 1) {
        this.finishShift();
      } else {
        const nextIdx = this.worldIndex + 1;
        if (nextIdx + 1 > this.saveData.unlockedWorlds) {
          this.saveData.unlockedWorlds = nextIdx + 1;
        }
        this.loadWorld(nextIdx, true);
      }
    }
    finishShift() {
      this.screen = "gameover";
      this.audio.playSfx("victory");
      const acc = this.forecastsAttempted > 0 ? Math.round(this.forecastsCorrect / this.forecastsAttempted * 100) : 100;
      let rank = "JUNIOR WEATHER TRAINEE";
      if (acc >= 95 && this.score >= 5500) rank = "S+ CHIEF SOLAR METEOROLOGIST";
      else if (acc >= 75) rank = "A LEAD PLANETARY FORECASTER";
      else if (acc >= 50) rank = "B FIELD METEOROLOGIST";
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
      }
      this.saveData.completedShifts += 1;
      this.persist();
      document.getElementById("summary-rank-badge").textContent = rank;
      document.getElementById("sum-score").textContent = String(this.score);
      document.getElementById("sum-acc").textContent = `${acc}%`;
      document.getElementById("sum-streak").textContent = String(this.bestStreak);
      document.getElementById("summary-sub").textContent = `You broadcasted ${this.forecastsCorrect}/${WORLDS.length} accurate planetary forecasts across the Solar System! Best Score: ${this.saveData.highScore}`;
      this.elSummaryOverlay.classList.remove("hidden");
      this.refreshUI();
    }
    triggerPressureSpike() {
      this.spikesRemaining -= 1;
      this.spikeActive = true;
      this.spikeTimer = 5.5;
      this.spikeDriftDir = this.pressPct > 50 ? -1 : 1;
      const jolt = this.spikeDriftDir * (24 + Math.random() * 10);
      this.pressPct = Math.max(4, Math.min(96, this.pressPct + jolt));
      this.audio.playSfx("spike");
      this.radarScene.triggerSpikeAlert();
      this.setHostExpression(2);
      this.elHostText.textContent = "Whoa! Sudden Pressure Spike! Storm turbulence knocked our barometer off-target\u2014slide Pressure back into the zone!";
      this.elSpikeAlert.classList.add("active");
      this.elCardPress.classList.add("spike-active");
      this.wasLockedIn = false;
      this.refreshUI();
    }
    updateTutorialUI() {
      this.clearTutorialHighlights();
      if (!this.tutorialActive) {
        this.elTutorialBanner.classList.remove("active");
        requestAnimationFrame(() => this.radarScene.updateLayout());
        return;
      }
      this.elTutorialBanner.classList.add("active");
      requestAnimationFrame(() => this.radarScene.updateLayout());
      const badge = document.getElementById("tut-step-badge");
      const copy = document.getElementById("tut-copy");
      if (this.tutorialStep === 1) {
        badge.textContent = "TUTORIAL 1/4";
        copy.innerHTML = "Step 1: Select <strong>Water (H2O)</strong> in the Rain Molecule panel to load Earth's Phase Diagram.";
        this.elSecMolecules.classList.add("tutorial-focus");
      } else if (this.tutorialStep === 2) {
        badge.textContent = "TUTORIAL 2/4";
        copy.innerHTML = "Step 2: Great! Look at the <strong>Phase Diagram</strong>\u2014drag the <strong>Pressure</strong> &amp; <strong>Temperature</strong> sliders (or tap the chart) toward the pulsing Target Zone.";
        this.elSecDiagram.classList.add("tutorial-focus");
        this.elSecGauges.classList.add("tutorial-focus");
      } else if (this.tutorialStep === 3) {
        badge.textContent = "TUTORIAL 3/4";
        copy.innerHTML = "Step 3: Keep tuning until the white probe dot sits inside the glowing <strong>Target Zone</strong> and turns emerald green!";
        this.elSecGauges.classList.add("tutorial-focus");
      } else if (this.tutorialStep === 4) {
        badge.textContent = "TUTORIAL 4/4";
        copy.innerHTML = "Step 4: Locked in! Click <strong>ON AIR: ISSUE FORECAST</strong> to broadcast Earth's weather report!";
      }
    }
    clearTutorialHighlights() {
      this.elSecMolecules.classList.remove("tutorial-focus");
      this.elSecDiagram.classList.remove("tutorial-focus");
      this.elSecGauges.classList.remove("tutorial-focus");
    }
    setHostExpression(expr) {
      const pct = expr / 3 * 100;
      this.elHostSprite.style.backgroundPosition = `${pct}% 0`;
    }
    step(dt) {
      this.elapsedSec += dt;
      if (this.screen === "playing" && !this.paused && !this.modalOpen && !this.waitingForNextWorld) {
        if (!this.tutorialActive) {
          this.timeRemaining = Math.max(0, this.timeRemaining - dt);
          const elapsedRound = this.currentWorld.deadlineSec - this.timeRemaining;
          if (this.spikesRemaining > 0 && elapsedRound >= this.nextSpikeAt) {
            this.triggerPressureSpike();
            this.nextSpikeAt = elapsedRound + 14;
          }
          if (this.spikeActive) {
            this.spikeTimer -= dt;
            if (this.spikeTimer <= 0) {
              this.spikeActive = false;
              this.elSpikeAlert.classList.remove("active");
              this.elCardPress.classList.remove("spike-active");
            }
          }
          if (this.timeRemaining <= 0) {
            this.handleDeadlineExpired();
          }
        }
      }
      this.renderFrame();
    }
    renderFrame() {
      const tCeil = Math.ceil(this.timeRemaining);
      this.elHudTimer.textContent = this.tutorialActive ? "TUT" : `${tCeil}s`;
      this.elHudTimer.classList.toggle("timer-warn", !this.tutorialActive && tCeil <= 15 && tCeil > 7);
      this.elHudTimer.classList.toggle("timer-crit", !this.tutorialActive && tCeil <= 7);
      const mol = this.selectedMolecule ? MOLECULES[this.selectedMolecule] : null;
      this.diagram.render({
        molecule: mol,
        world: this.currentWorld,
        tempPct: this.tempPct,
        pressPct: this.pressPct,
        isMoleculeCorrect: this.selectedMolecule === this.currentWorld.moleculeId,
        isLockedIn: this.isLockedIn(),
        spikeActive: this.spikeActive,
        timeSec: this.elapsedSec
      });
    }
    refreshUI() {
      const world = this.currentWorld;
      const mol = this.selectedMolecule ? MOLECULES[this.selectedMolecule] : null;
      const isMolRight = this.selectedMolecule === world.moleculeId;
      const locked = this.isLockedIn();
      this.elHudWorld.textContent = `${this.worldIndex + 1}/${WORLDS.length}`;
      this.elHudScore.textContent = String(this.score);
      this.elHudStreak.textContent = String(this.streak);
      this.elWorldName.textContent = world.name;
      this.elWorldTag.textContent = world.subtitle;
      this.elWorldPhenom.textContent = world.phenomenon;
      this.elTelePress.textContent = world.cloudPressLabel;
      this.elTeleTemp.textContent = world.cloudTempLabel;
      for (const [id, btn] of this.molButtons) {
        btn.classList.toggle("selected", id === this.selectedMolecule && !isMolRight);
        btn.classList.toggle("matched", id === this.selectedMolecule && isMolRight);
      }
      if (!mol) {
        this.elStatusMol.textContent = "Select Molecule";
        this.elStatusMol.className = "sec-status";
      } else if (isMolRight) {
        this.elStatusMol.textContent = `\u2713 ${mol.name} Matched`;
        this.elStatusMol.className = "sec-status ok";
      } else {
        this.elStatusMol.textContent = `\u2717 Wrong for ${world.name}`;
        this.elStatusMol.className = "sec-status bad";
      }
      this.elSliderPress.value = String(this.pressPct);
      this.elSliderTemp.value = String(this.tempPct);
      if (mol) {
        const zone = getPhaseZone(mol, this.tempPct, this.pressPct);
        this.elStatusPhase.textContent = `Phase: ${zone}`;
        this.elStatusPhase.className = "sec-status ok";
        const bar = sliderToPressBar(mol, this.pressPct);
        const k = sliderToTempK(mol, this.tempPct);
        this.elValPress.textContent = formatPressure(bar);
        this.elValTemp.textContent = formatTemp(k);
        this.elDiagramHint.textContent = mol.kidSummary;
      } else {
        this.elStatusPhase.textContent = "Zone: --";
        this.elStatusPhase.className = "sec-status";
        this.elValPress.textContent = "-- bar";
        this.elValTemp.textContent = "-- K";
        this.elDiagramHint.textContent = "Pick a rain molecule above to view its Solid, Liquid, Gas, and Supercritical zones.";
      }
      this.elCardPress.classList.toggle("locked", this.isPressureLocked());
      this.elCardTemp.classList.toggle("locked", this.isTempLocked());
      if (locked) {
        this.elStatusLock.textContent = "\u2713 LOCKED ON TARGET";
        this.elStatusLock.className = "sec-status ok";
      } else if (this.spikeActive) {
        this.elStatusLock.textContent = "\u26A0 PRESSURE SPIKE!";
        this.elStatusLock.className = "sec-status bad";
      } else if (isMolRight) {
        this.elStatusLock.textContent = "Align Crosshair";
        this.elStatusLock.className = "sec-status warn";
      } else {
        this.elStatusLock.textContent = "Match Molecule First";
        this.elStatusLock.className = "sec-status";
      }
      this.elBroadcastBtn.classList.toggle("ready-glow", locked);
      this.elBroadcastBtn.textContent = locked ? "\u25CF ON AIR: BROADCAST FORECAST!" : "ON AIR: ISSUE FORECAST";
      this.renderFrame();
    }
    startLoop() {
      this.lastFrameMs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1e3));
        this.lastFrameMs = now;
        this.step(dt);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    getHandle() {
      const self = this;
      return {
        get state() {
          return {
            screen: self.screen,
            score: self.score,
            lives: self.lives,
            streak: self.streak,
            bestStreak: self.bestStreak,
            worldIndex: self.worldIndex,
            worldId: self.currentWorld.id,
            selectedMolecule: self.selectedMolecule,
            tempPct: self.tempPct,
            pressPct: self.pressPct,
            timeRemaining: Number(self.timeRemaining.toFixed(2)),
            tutorialActive: self.tutorialActive,
            tutorialStep: self.tutorialStep,
            spikeActive: self.spikeActive,
            modalOpen: self.modalOpen,
            lockedIn: self.isLockedIn(),
            forecastsCorrect: self.forecastsCorrect,
            forecastsAttempted: self.forecastsAttempted,
            player: {
              x: self.tempPct,
              y: self.pressPct,
              ready: self.isLockedIn()
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
            self.radarScene.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startShift(skipTutorial) {
          self.startShift(skipTutorial);
        },
        selectMolecule(id) {
          self.selectMolecule(id);
        },
        setGauges(pressPct, tempPct) {
          self.setGauges(pressPct, tempPct);
        },
        submitForecast() {
          self.submitForecast();
        },
        dismissModal() {
          self.dismissModal();
        },
        nextWorld() {
          self.nextWorld();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.audio.dispose();
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const radarScene = new WeatherRadarScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#071124",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [radarScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const controller = new GameController(radarScene);
    window.game = controller.getHandle();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXpGSDhyRC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvV2VhdGhlclJhZGFyU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvc29sYXJEYXRhLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9waGFzZURpYWdyYW0udHMiLCAiLi4vc3JjL3N5c3RlbXMvZ2FtZUNvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgV2VhdGhlclJhZGFyU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9XZWF0aGVyUmFkYXJTY2VuZSc7XG5pbXBvcnQgeyBHYW1lQ29udHJvbGxlciB9IGZyb20gJy4vc3lzdGVtcy9nYW1lQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGN1cmF0ZWQgb2ZmbGluZSBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMvVUkgdHlwb2dyYXBoeVxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBwcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udCBpZiBuZWVkZWRcbiAgICB9XG4gIH1cblxuICBjb25zdCByYWRhclNjZW5lID0gbmV3IFdlYXRoZXJSYWRhclNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzExMjQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHRcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInXG4gICAgfSxcbiAgICBzY2VuZTogW3JhZGFyU2NlbmVdXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgY29udHJvbGxlciA9IG5ldyBHYW1lQ29udHJvbGxlcihyYWRhclNjZW5lKTtcbiAgd2luZG93LmdhbWUgPSBjb250cm9sbGVyLmdldEhhbmRsZSgpO1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgV09STERTIH0gZnJvbSAnLi4vZGF0YS9zb2xhckRhdGEnO1xuaW1wb3J0IHsgV29ybGRTcGVjIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgV2VhdGhlclBhcnRpY2xlIHtcbiAgYW5nbGU6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGtpbmQ6ICdkcm9wJyB8ICdmbGFrZScgfCAnc3RyZWFrJyB8ICdkaWFtb25kJyB8ICd2b3J0ZXgnO1xufVxuXG5leHBvcnQgY2xhc3MgV2VhdGhlclJhZGFyU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJhY2tkcm9wITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBsYW5ldFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByYWRhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGN1cnJlbnRXb3JsZDogV29ybGRTcGVjID0gV09STERTWzBdO1xuICBwcml2YXRlIHJhZGFyQ2VudGVyWCA9IDMyMDtcbiAgcHJpdmF0ZSByYWRhckNlbnRlclkgPSAzNjA7XG4gIHByaXZhdGUgcmFkYXJSYWRpdXMgPSAxNDA7XG4gIHByaXZhdGUgc3dlZXBBbmdsZSA9IDA7XG4gIHByaXZhdGUgc2F0QW5nbGUgPSAwO1xuICBwcml2YXRlIHB1bHNlVGltZSA9IDA7XG4gIHByaXZhdGUgc3Bpa2VGbGFzaCA9IDA7XG4gIHByaXZhdGUgc3VjY2Vzc0J1cnN0ID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFdlYXRoZXJQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignV2VhdGhlclJhZGFyU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3R1ZGlvX2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zdHVkaW9fYmFja2Ryb3AucG5nJyk7XG4gICAgZm9yIChjb25zdCB3IG9mIFdPUkxEUykge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKHcuc3ByaXRlS2V5LCBgYXNzZXRzL3Nwcml0ZXMvJHt3LnNwcml0ZUtleX0ucG5nYCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuc3dlZXBBbmdsZSA9IDA7XG4gICAgdGhpcy5zYXRBbmdsZSA9IDA7XG4gICAgdGhpcy5wdWxzZVRpbWUgPSAwO1xuICAgIHRoaXMuc3Bpa2VGbGFzaCA9IDA7XG4gICAgdGhpcy5zdWNjZXNzQnVyc3QgPSAwO1xuXG4gICAgdGhpcy5iYWNrZHJvcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdHVkaW9fYmFja2Ryb3AnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMucmFkYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGxhbmV0U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLnJhZGFyQ2VudGVyWCwgdGhpcy5yYWRhckNlbnRlclksIHRoaXMuY3VycmVudFdvcmxkLnNwcml0ZUtleSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5zZWVkUGFydGljbGVzKCk7XG4gICAgdGhpcy51cGRhdGVMYXlvdXQoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMudXBkYXRlTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0V29ybGQod29ybGQ6IFdvcmxkU3BlYyk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFdvcmxkID0gd29ybGQ7XG4gICAgaWYgKHRoaXMucGxhbmV0U3ByaXRlICYmIHRoaXMudGV4dHVyZXMuZXhpc3RzKHdvcmxkLnNwcml0ZUtleSkpIHtcbiAgICAgIHRoaXMucGxhbmV0U3ByaXRlLnNldFRleHR1cmUod29ybGQuc3ByaXRlS2V5KTtcbiAgICAgIHRoaXMucGxhbmV0U3ByaXRlLnNldEFuZ2xlKDApO1xuICAgIH1cbiAgICB0aGlzLnNlZWRQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTcGlrZUFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc3Bpa2VGbGFzaCA9IDEuMDtcbiAgICBpZiAodGhpcy5jYW1lcmFzPy5tYWluKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDA2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclN1Y2Nlc3NCdXJzdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN1Y2Nlc3NCdXJzdCA9IDEuMDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVMYXlvdXQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJhY2tkcm9wIHx8ICF0aGlzLnBsYW5ldFNwcml0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tkcm9wXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJhY2tkcm9wLndpZHRoLCBoIC8gdGhpcy5iYWNrZHJvcC5oZWlnaHQpO1xuICAgIHRoaXMuYmFja2Ryb3Auc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIE1lYXN1cmUgRE9NICNyYWRhci12aWV3cG9ydC1zbG90IHNvIHRoZSBwbGFuZXQgYWxpZ25zIGNsZWFubHkgaW4gdGhlIG9wZW4gcmFkYXIgc3RhZ2VcbiAgICBjb25zdCBzbG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLXZpZXdwb3J0LXNsb3QnKTtcbiAgICBpZiAoc2xvdCkge1xuICAgICAgY29uc3QgcmVjdCA9IHNsb3QuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAocmVjdC53aWR0aCA+IDQwICYmIHJlY3QuaGVpZ2h0ID4gNDApIHtcbiAgICAgICAgdGhpcy5yYWRhckNlbnRlclggPSByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41O1xuICAgICAgICB0aGlzLnJhZGFyQ2VudGVyWSA9IHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjU7XG4gICAgICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0KTtcbiAgICAgICAgdGhpcy5yYWRhclJhZGl1cyA9IE1hdGgubWF4KDQ2LCBNYXRoLm1pbigxODUsIG1pbkRpbSAqIDAuNDQpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZmFsbGJhY2tMYXlvdXQodywgaCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmFsbGJhY2tMYXlvdXQodywgaCk7XG4gICAgfVxuXG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5yYWRhckNlbnRlclgsIHRoaXMucmFkYXJDZW50ZXJZKTtcbiAgICBjb25zdCB0YXJnZXREaWFtZXRlciA9IHRoaXMucmFkYXJSYWRpdXMgKiAxLjU2ICogdGhpcy5jdXJyZW50V29ybGQuc3ByaXRlU2NhbGU7XG4gICAgY29uc3QgdGV4VyA9IHRoaXMucGxhbmV0U3ByaXRlLndpZHRoIHx8IDUxMjtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZS5zZXRTY2FsZSh0YXJnZXREaWFtZXRlciAvIHRleFcpO1xuICB9XG5cbiAgcHJpdmF0ZSBmYWxsYmFja0xheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBvcnRyYWl0ID0gaCA+IHc7XG4gICAgdGhpcy5yYWRhckNlbnRlclggPSBwb3J0cmFpdCA/IHcgKiAwLjUgOiB3ICogMC4yNztcbiAgICB0aGlzLnJhZGFyQ2VudGVyWSA9IHBvcnRyYWl0ID8gaCAqIDAuMjMgOiBoICogMC41O1xuICAgIHRoaXMucmFkYXJSYWRpdXMgPSBNYXRoLm1heCg1NCwgTWF0aC5taW4odywgaCkgKiAocG9ydHJhaXQgPyAwLjE5IDogMC4yNSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkUGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgY29uc3QgY291bnQgPSAyODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2godGhpcy5tYWtlUGFydGljbGUodHJ1ZSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWFrZVBhcnRpY2xlKHJhbmRvbVBoYXNlOiBib29sZWFuKTogV2VhdGhlclBhcnRpY2xlIHtcbiAgICBjb25zdCBlZmYgPSB0aGlzLmN1cnJlbnRXb3JsZC53ZWF0aGVyRWZmZWN0O1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHJGYWN0b3IgPSAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuODU7XG4gICAgY29uc3QgbWF4TGlmZSA9IDEuMSArIE1hdGgucmFuZG9tKCkgKiAxLjM7XG4gICAgY29uc3QgbGlmZSA9IHJhbmRvbVBoYXNlID8gTWF0aC5yYW5kb20oKSAqIG1heExpZmUgOiAwO1xuXG4gICAgc3dpdGNoIChlZmYpIHtcbiAgICAgIGNhc2UgJ3dhdGVyX3JhaW4nOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGFuZ2xlLFxuICAgICAgICAgIHJhZGl1czogckZhY3RvcixcbiAgICAgICAgICBzcGVlZDogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNyxcbiAgICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDIsXG4gICAgICAgICAgYWxwaGE6IDAuOCxcbiAgICAgICAgICB2eDogLTE0LFxuICAgICAgICAgIHZ5OiA1NixcbiAgICAgICAgICBsaWZlLFxuICAgICAgICAgIG1heExpZmUsXG4gICAgICAgICAgY29sb3I6IDB4MzhiZGY4LFxuICAgICAgICAgIGtpbmQ6ICdkcm9wJ1xuICAgICAgICB9O1xuICAgICAgY2FzZSAnZHVzdF9kcnlpY2UnOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGFuZ2xlLFxuICAgICAgICAgIHJhZGl1czogckZhY3RvcixcbiAgICAgICAgICBzcGVlZDogMS40ICsgTWF0aC5yYW5kb20oKSAqIDEuMixcbiAgICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICAgIHZ4OiAyNSxcbiAgICAgICAgICB2eTogMTUsXG4gICAgICAgICAgbGlmZSxcbiAgICAgICAgICBtYXhMaWZlLFxuICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40NSA/IDB4ZmI5MjNjIDogMHhlMGYyZmUsXG4gICAgICAgICAga2luZDogTWF0aC5yYW5kb20oKSA+IDAuNDUgPyAndm9ydGV4JyA6ICdmbGFrZSdcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ2FjaWRfdmlyZ2EnOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGFuZ2xlLFxuICAgICAgICAgIHJhZGl1czogckZhY3RvcixcbiAgICAgICAgICBzcGVlZDogMS44ICsgTWF0aC5yYW5kb20oKSAqIDAuOCxcbiAgICAgICAgICBzaXplOiAzLjUsXG4gICAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgICB2eDogMzgsXG4gICAgICAgICAgdnk6IDMwLFxuICAgICAgICAgIGxpZmUsXG4gICAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgICBjb2xvcjogMHhmYWNjMTUsXG4gICAgICAgICAga2luZDogJ3N0cmVhaydcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ21ldGhhbmVfbW9uc29vbic6XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgYW5nbGUsXG4gICAgICAgICAgcmFkaXVzOiByRmFjdG9yLFxuICAgICAgICAgIHNwZWVkOiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDIsXG4gICAgICAgICAgYWxwaGE6IDAuODUsXG4gICAgICAgICAgdng6IC04LFxuICAgICAgICAgIHZ5OiAzNCxcbiAgICAgICAgICBsaWZlLFxuICAgICAgICAgIG1heExpZmUsXG4gICAgICAgICAgY29sb3I6IDB4ZjU5ZTBiLFxuICAgICAgICAgIGtpbmQ6ICdkcm9wJ1xuICAgICAgICB9O1xuICAgICAgY2FzZSAnYW1tb25pYV9tdXNoYmFsbCc6XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgYW5nbGUsXG4gICAgICAgICAgcmFkaXVzOiByRmFjdG9yLFxuICAgICAgICAgIHNwZWVkOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMS4wLFxuICAgICAgICAgIHNpemU6IDQgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgICB2eDogNDQsXG4gICAgICAgICAgdnk6IDIyLFxuICAgICAgICAgIGxpZmUsXG4gICAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA+IDAuMzUgPyAweGU5ZDVmZiA6IDB4ZmI3MTg1LFxuICAgICAgICAgIGtpbmQ6ICdmbGFrZSdcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ2hlbGl1bV9oZXgnOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGFuZ2xlLFxuICAgICAgICAgIHJhZGl1czogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgICAgc3BlZWQ6IDEuMyArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAyLFxuICAgICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICAgIHZ4OiAwLFxuICAgICAgICAgIHZ5OiAwLFxuICAgICAgICAgIGxpZmUsXG4gICAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgICBjb2xvcjogMHhmZGUwNDcsXG4gICAgICAgICAga2luZDogJ3ZvcnRleCdcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ3VyYW51c19kaWFtb25kJzpcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBhbmdsZSxcbiAgICAgICAgICByYWRpdXM6IHJGYWN0b3IsXG4gICAgICAgICAgc3BlZWQ6IDEuMSArIE1hdGgucmFuZG9tKCkgKiAwLjcsXG4gICAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiAyLFxuICAgICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgICAgdng6IDE2LFxuICAgICAgICAgIHZ5OiA0MixcbiAgICAgICAgICBsaWZlLFxuICAgICAgICAgIG1heExpZmUsXG4gICAgICAgICAgY29sb3I6IDB4NWVlYWQ0LFxuICAgICAgICAgIGtpbmQ6ICdkaWFtb25kJ1xuICAgICAgICB9O1xuICAgICAgY2FzZSAnbmVwdHVuZV9zdXBlcnNvbmljJzpcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgYW5nbGUsXG4gICAgICAgICAgcmFkaXVzOiByRmFjdG9yLFxuICAgICAgICAgIHNwZWVkOiAzLjEgKyBNYXRoLnJhbmRvbSgpICogMS42LFxuICAgICAgICAgIHNpemU6IDQuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICAgICAgdng6IDk1LFxuICAgICAgICAgIHZ5OiAzOCxcbiAgICAgICAgICBsaWZlLFxuICAgICAgICAgIG1heExpZmU6IDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC42LFxuICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40ID8gMHhiYWU2ZmQgOiAweDYwYTVmYSxcbiAgICAgICAgICBraW5kOiBNYXRoLnJhbmRvbSgpID4gMC40ID8gJ2RpYW1vbmQnIDogJ3N0cmVhaydcbiAgICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuICAgIHRoaXMuc3dlZXBBbmdsZSA9ICh0aGlzLnN3ZWVwQW5nbGUgKyBkdCAqIDEuMzUpICUgKE1hdGguUEkgKiAyKTtcbiAgICB0aGlzLnNhdEFuZ2xlID0gKHRoaXMuc2F0QW5nbGUgKyBkdCAqIDAuNTUpICUgKE1hdGguUEkgKiAyKTtcblxuICAgIGlmICh0aGlzLnNwaWtlRmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLnNwaWtlRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnNwaWtlRmxhc2ggLSBkdCAqIDEuNCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnN1Y2Nlc3NCdXJzdCA+IDApIHtcbiAgICAgIHRoaXMuc3VjY2Vzc0J1cnN0ID0gTWF0aC5tYXgoMCwgdGhpcy5zdWNjZXNzQnVyc3QgLSBkdCAqIDEuMik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGxhbmV0U3ByaXRlKSB7XG4gICAgICBjb25zdCBzcGluUmF0ZSA9XG4gICAgICAgIHRoaXMuY3VycmVudFdvcmxkLmlkID09PSAndmVudXMnXG4gICAgICAgICAgPyA3LjVcbiAgICAgICAgICA6IHRoaXMuY3VycmVudFdvcmxkLmlkID09PSAnbmVwdHVuZSdcbiAgICAgICAgICAgID8gOS41XG4gICAgICAgICAgICA6IDMuMjtcbiAgICAgIHRoaXMucGxhbmV0U3ByaXRlLmFuZ2xlICs9IGR0ICogc3BpblJhdGU7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBhcnRpY2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgcC5hbmdsZSArPSBkdCAqIHAuc3BlZWQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlc1tpXSA9IHRoaXMubWFrZVBhcnRpY2xlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRyYXdSYWRhcigpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmFkYXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnJhZGFyR2Z4IHx8ICF0aGlzLmZ4R2Z4KSByZXR1cm47XG5cbiAgICBjb25zdCBjeCA9IHRoaXMucmFkYXJDZW50ZXJYO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5yYWRhckNlbnRlclk7XG4gICAgY29uc3QgciA9IHRoaXMucmFkYXJSYWRpdXM7XG4gICAgY29uc3QgdGludCA9IHRoaXMuc3Bpa2VGbGFzaCA+IDAuMSA/IDB4ZWY0NDQ0IDogdGhpcy5jdXJyZW50V29ybGQucmFkYXJUaW50O1xuXG4gICAgLy8gQmVoaW5kLXBsYW5ldCByYWRhciByaW5ncyAmIGdyaWRcbiAgICB0aGlzLnJhZGFyR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBPdXRlciBnbG93IHJpbmdcbiAgICB0aGlzLnJhZGFyR2Z4LmxpbmVTdHlsZSgyLCB0aW50LCAwLjQ1ICsgMC4yNSAqIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogMykpO1xuICAgIHRoaXMucmFkYXJHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDEuMDYpO1xuXG4gICAgLy8gQ29uY2VudHJpYyByYW5nZSByaW5nc1xuICAgIHRoaXMucmFkYXJHZngubGluZVN0eWxlKDEsIHRpbnQsIDAuMjIpO1xuICAgIHRoaXMucmFkYXJHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuODUpO1xuICAgIHRoaXMucmFkYXJHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDEuMjQpO1xuXG4gICAgLy8gQ3Jvc3NoYWlyc1xuICAgIHRoaXMucmFkYXJHZngubGluZVN0eWxlKDEsIHRpbnQsIDAuMik7XG4gICAgdGhpcy5yYWRhckdmeC5saW5lQmV0d2VlbihjeCAtIHIgKiAxLjI4LCBjeSwgY3ggKyByICogMS4yOCwgY3kpO1xuICAgIHRoaXMucmFkYXJHZngubGluZUJldHdlZW4oY3gsIGN5IC0gciAqIDEuMjgsIGN4LCBjeSArIHIgKiAxLjI4KTtcblxuICAgIC8vIE9yYml0aW5nIFdlYXRoZXIgU2F0ZWxsaXRlXG4gICAgY29uc3Qgc2F0WCA9IGN4ICsgTWF0aC5jb3ModGhpcy5zYXRBbmdsZSkgKiByICogMS4xNjtcbiAgICBjb25zdCBzYXRZID0gY3kgKyBNYXRoLnNpbih0aGlzLnNhdEFuZ2xlKSAqIHIgKiAxLjE2O1xuICAgIHRoaXMucmFkYXJHZnguZmlsbFN0eWxlKDB4ZmJiZjI0LCAwLjk1KTtcbiAgICB0aGlzLnJhZGFyR2Z4LmZpbGxDaXJjbGUoc2F0WCwgc2F0WSwgNC41KTtcbiAgICB0aGlzLnJhZGFyR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmVmMDhhLCAwLjcpO1xuICAgIHRoaXMucmFkYXJHZnguc3Ryb2tlQ2lyY2xlKHNhdFgsIHNhdFksIDggKyBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDYpICogMik7XG5cbiAgICAvLyBGb3JlZ3JvdW5kIHJhZGFyIHN3ZWVwICsgZXhvdGljIHdlYXRoZXIgcGFydGljbGVzXG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuXG4gICAgLy8gU3dlZXBpbmcgRG9wcGxlciB3ZWRnZVxuICAgIGNvbnN0IHdlZGdlU3BhbiA9IDAuNDU7XG4gICAgdGhpcy5meEdmeC5maWxsU3R5bGUodGludCwgMC4xNCk7XG4gICAgdGhpcy5meEdmeC5zbGljZShcbiAgICAgIGN4LFxuICAgICAgY3ksXG4gICAgICByICogMS4wNSxcbiAgICAgIHRoaXMuc3dlZXBBbmdsZSAtIHdlZGdlU3BhbixcbiAgICAgIHRoaXMuc3dlZXBBbmdsZSxcbiAgICAgIGZhbHNlXG4gICAgKTtcbiAgICB0aGlzLmZ4R2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBMZWFkaW5nIHN3ZWVwIGxpbmVcbiAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCB0aW50LCAwLjcyKTtcbiAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgY3gsXG4gICAgICBjeSxcbiAgICAgIGN4ICsgTWF0aC5jb3ModGhpcy5zd2VlcEFuZ2xlKSAqIHIgKiAxLjA1LFxuICAgICAgY3kgKyBNYXRoLnNpbih0aGlzLnN3ZWVwQW5nbGUpICogciAqIDEuMDVcbiAgICApO1xuXG4gICAgLy8gRXhvdGljIHdlYXRoZXIgcGFydGljbGVzIG9yYml0aW5nIC8gcHJlY2lwaXRhdGluZyBhY3Jvc3MgdGhlIGdsb2JlXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLnNpbihwcm9ncmVzcyAqIE1hdGguUEkpO1xuICAgICAgY29uc3QgYSA9IHAuYWxwaGEgKiBmYWRlO1xuXG4gICAgICBjb25zdCBiYXNlUiA9IHAucmFkaXVzICogciAqIDAuNzg7XG4gICAgICBsZXQgcHggPSBjeCArIE1hdGguY29zKHAuYW5nbGUpICogYmFzZVI7XG4gICAgICBsZXQgcHkgPSBjeSArIE1hdGguc2luKHAuYW5nbGUpICogYmFzZVI7XG5cbiAgICAgIGlmIChwLmtpbmQgPT09ICdkcm9wJyB8fCBwLmtpbmQgPT09ICdzdHJlYWsnIHx8IHAua2luZCA9PT0gJ2RpYW1vbmQnKSB7XG4gICAgICAgIHB4ICs9IHAudnggKiAocHJvZ3Jlc3MgLSAwLjUpICogMC41NTtcbiAgICAgICAgcHkgKz0gcC52eSAqIChwcm9ncmVzcyAtIDAuNSkgKiAwLjU1O1xuICAgICAgfVxuXG4gICAgICBpZiAocC5raW5kID09PSAnZHJvcCcpIHtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgcC5jb2xvciwgYSk7XG4gICAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4ocHgsIHB5LCBweCArIHAudnggKiAwLjEyLCBweSArIHAudnkgKiAwLjE2KTtcbiAgICAgIH0gZWxzZSBpZiAocC5raW5kID09PSAnc3RyZWFrJykge1xuICAgICAgICAvLyBWaXJnYSAvIHN1cGVyc29uaWMgc3RyZWFrcyBmYWRlIG91dCBxdWlja2x5XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuMiwgcC5jb2xvciwgYSAqICgxIC0gcHJvZ3Jlc3MgKiAwLjUpKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihweCwgcHksIHB4IC0gcC52eCAqIDAuMTgsIHB5IC0gcC52eSAqIDAuMTIpO1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdkaWFtb25kJykge1xuICAgICAgICAvLyBTcGFya2xpbmcgZGlhbW9uZCBoYWlsc3RvbmVcbiAgICAgICAgY29uc3QgcyA9IHAuc2l6ZTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIGEpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgxLCBwLmNvbG9yLCBhKTtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8ocHgsIHB5IC0gcyk7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVRvKHB4ICsgcyAqIDAuNywgcHkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhweCwgcHkgKyBzKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8ocHggLSBzICogMC43LCBweSk7XG4gICAgICAgIHRoaXMuZnhHZnguY2xvc2VQYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbFBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGbGFrZSBvciB2b3J0ZXggc3BlY2tcbiAgICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgYSk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShweCwgcHksIHAuc2l6ZSAqIDAuNjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1ZGRlbiBQcmVzc3VyZSBTcGlrZSBleHBhbmRpbmcgcmVkIHB1bHNlIHJpbmdcbiAgICBpZiAodGhpcy5zcGlrZUZsYXNoID4gMCkge1xuICAgICAgY29uc3QgZXhwYW5kID0gKDEgLSB0aGlzLnNwaWtlRmxhc2gpICogciAqIDAuNTU7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg0LCAweGVmNDQ0NCwgdGhpcy5zcGlrZUZsYXNoICogMC45KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuOSArIGV4cGFuZCk7XG4gICAgfVxuXG4gICAgLy8gQnJvYWRjYXN0IFN1Y2Nlc3MgZXhwYW5kaW5nIGVtZXJhbGQgcHVsc2UgcmluZ1xuICAgIGlmICh0aGlzLnN1Y2Nlc3NCdXJzdCA+IDApIHtcbiAgICAgIGNvbnN0IGV4cGFuZCA9ICgxIC0gdGhpcy5zdWNjZXNzQnVyc3QpICogciAqIDAuNjU7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg0LCAweDM0ZDM5OSwgdGhpcy5zdWNjZXNzQnVyc3QgKiAwLjk1KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuODUgKyBleHBhbmQpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENvbmNlcHRDYXJkLCBNb2xlY3VsZUlkLCBNb2xlY3VsZVNwZWMsIFdvcmxkU3BlYyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1PTEVDVUxFUzogUmVjb3JkPE1vbGVjdWxlSWQsIE1vbGVjdWxlU3BlYz4gPSB7XG4gIHdhdGVyOiB7XG4gICAgaWQ6ICd3YXRlcicsXG4gICAgbmFtZTogJ1dhdGVyJyxcbiAgICBmb3JtdWxhOiAnSDJPJyxcbiAgICBzaG9ydE5hbWU6ICdXYXRlcicsXG4gICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICBtaW5UZW1wSzogMjIwLFxuICAgIG1heFRlbXBLOiA0NjAsXG4gICAgbWluTG9nUDogLTMsIC8vIDAuMDAxIGJhclxuICAgIG1heExvZ1A6IDMsICAvLyAxMDAwIGJhclxuICAgIHRyaXBsZVg6IDAuMjIsXG4gICAgdHJpcGxlWTogMC4yNixcbiAgICBjcml0aWNhbFg6IDAuODUsXG4gICAgY3JpdGljYWxZOiAwLjc4LFxuICAgIG1lbHRUaWx0OiAtMC4wNSxcbiAgICBraWRTdW1tYXJ5OiAnRWFydGhcXCdzIGNsYXNzaWMgcmFpbiEgVHVybnMgZnJvbSB3YXRlciB2YXBvciAoZ2FzKSBpbnRvIGxpcXVpZCBkcm9wbGV0cyBhcm91bmQgMjg4IEsgYW5kIDEgYmFyLidcbiAgfSxcbiAgY28yOiB7XG4gICAgaWQ6ICdjbzInLFxuICAgIG5hbWU6ICdDYXJib24gRGlveGlkZScsXG4gICAgZm9ybXVsYTogJ0NPMicsXG4gICAgc2hvcnROYW1lOiAnQ08yJyxcbiAgICBjb2xvcjogJyNmYjkyM2MnLFxuICAgIG1pblRlbXBLOiAxMTAsXG4gICAgbWF4VGVtcEs6IDM0MCxcbiAgICBtaW5Mb2dQOiAtMywgLy8gMC4wMDEgYmFyXG4gICAgbWF4TG9nUDogMi41LCAvLyB+MzE2IGJhclxuICAgIHRyaXBsZVg6IDAuNDYsXG4gICAgdHJpcGxlWTogMC42NyxcbiAgICBjcml0aWNhbFg6IDAuODQsXG4gICAgY3JpdGljYWxZOiAwLjg4LFxuICAgIG1lbHRUaWx0OiAwLjA4LFxuICAgIGtpZFN1bW1hcnk6ICdPbiB0aGluLWFpciBNYXJzLCBDTzIgc2tpcHMgdGhlIGxpcXVpZCBwaGFzZSBjb21wbGV0ZWx5IGFuZCBmcmVlemVzIHN0cmFpZ2h0IGZyb20gZ2FzIGludG8gXCJkcnkgaWNlXCIgc25vdyEnXG4gIH0sXG4gIHN1bGZ1cmljX2FjaWQ6IHtcbiAgICBpZDogJ3N1bGZ1cmljX2FjaWQnLFxuICAgIG5hbWU6ICdTdWxmdXJpYyBBY2lkJyxcbiAgICBmb3JtdWxhOiAnSDJTTzQnLFxuICAgIHNob3J0TmFtZTogJ0FjaWQnLFxuICAgIGNvbG9yOiAnI2ZhY2MxNScsXG4gICAgbWluVGVtcEs6IDI0MCxcbiAgICBtYXhUZW1wSzogNTQwLFxuICAgIG1pbkxvZ1A6IC0yLFxuICAgIG1heExvZ1A6IDIuNSxcbiAgICB0cmlwbGVYOiAwLjE2LFxuICAgIHRyaXBsZVk6IDAuMjIsXG4gICAgY3JpdGljYWxYOiAwLjg1LFxuICAgIGNyaXRpY2FsWTogMC44MixcbiAgICBtZWx0VGlsdDogMC4wNyxcbiAgICBraWRTdW1tYXJ5OiAnRm9ybXMgdGhpY2sgY29ycm9zaXZlIGNsb3VkcyBoaWdoIGFib3ZlIFZlbnVzLCB0aGVuIGV2YXBvcmF0ZXMgaW50byBzY29yY2hpbmcgZ2FzIGJlZm9yZSB0b3VjaGluZyB0aGUgZ3JvdW5kLidcbiAgfSxcbiAgbWV0aGFuZToge1xuICAgIGlkOiAnbWV0aGFuZScsXG4gICAgbmFtZTogJ01ldGhhbmUnLFxuICAgIGZvcm11bGE6ICdDSDQnLFxuICAgIHNob3J0TmFtZTogJ01ldGhhbmUnLFxuICAgIGNvbG9yOiAnI2Y1OWUwYicsXG4gICAgbWluVGVtcEs6IDYwLFxuICAgIG1heFRlbXBLOiAyMjAsXG4gICAgbWluTG9nUDogLTIsXG4gICAgbWF4TG9nUDogMi41LFxuICAgIHRyaXBsZVg6IDAuMjIsXG4gICAgdHJpcGxlWTogMC4yOCxcbiAgICBjcml0aWNhbFg6IDAuNzgsXG4gICAgY3JpdGljYWxZOiAwLjc5LFxuICAgIG1lbHRUaWx0OiAwLjA3LFxuICAgIGtpZFN1bW1hcnk6ICdBdCBmcmVlemluZyBvdXRlci1Tb2xhci1TeXN0ZW0gdGVtcGVyYXR1cmVzIChhcm91bmQgOTQgSyksIG1ldGhhbmUgYmVoYXZlcyBsaWtlIHdhdGVyXHUyMDE0Zm9ybWluZyBjbG91ZHMsIHJhaW4sIGFuZCBsYWtlcyEnXG4gIH0sXG4gIGFtbW9uaWE6IHtcbiAgICBpZDogJ2FtbW9uaWEnLFxuICAgIG5hbWU6ICdBbW1vbmlhJyxcbiAgICBmb3JtdWxhOiAnTkgzJyxcbiAgICBzaG9ydE5hbWU6ICdBbW1vbmlhJyxcbiAgICBjb2xvcjogJyNjMDg0ZmMnLFxuICAgIG1pblRlbXBLOiAxNTAsXG4gICAgbWF4VGVtcEs6IDQ0MCxcbiAgICBtaW5Mb2dQOiAtMixcbiAgICBtYXhMb2dQOiAzLFxuICAgIHRyaXBsZVg6IDAuMjEsXG4gICAgdHJpcGxlWTogMC4yNSxcbiAgICBjcml0aWNhbFg6IDAuODIsXG4gICAgY3JpdGljYWxZOiAwLjc2LFxuICAgIG1lbHRUaWx0OiAwLjA3LFxuICAgIGtpZFN1bW1hcnk6ICdTd2lybHMgdGhyb3VnaCBnYXMgZ2lhbnQgc3Rvcm1zIG9uIEp1cGl0ZXIgYW5kIFNhdHVybiwgZnJlZXppbmcgd2l0aCB3YXRlciBpbnRvIGdpYW50IHNsdXNoeSBcIm11c2hiYWxsc1wiLidcbiAgfSxcbiAgbGlxdWlkX2NhcmJvbjoge1xuICAgIGlkOiAnbGlxdWlkX2NhcmJvbicsXG4gICAgbmFtZTogJ0xpcXVpZCBDYXJib24nLFxuICAgIGZvcm11bGE6ICdDJyxcbiAgICBzaG9ydE5hbWU6ICdDYXJib24nLFxuICAgIGNvbG9yOiAnIzIyZDNlZScsXG4gICAgbWluVGVtcEs6IDE1MDAsXG4gICAgbWF4VGVtcEs6IDY1MDAsXG4gICAgbWluTG9nUDogMywgIC8vIDEsMDAwIGJhclxuICAgIG1heExvZ1A6IDcsICAvLyAxMCwwMDAsMDAwIGJhciAoMSBUUGEpXG4gICAgdHJpcGxlWDogMC40MixcbiAgICB0cmlwbGVZOiAwLjM1LFxuICAgIGNyaXRpY2FsWDogMC44NixcbiAgICBjcml0aWNhbFk6IDAuNzgsXG4gICAgbWVsdFRpbHQ6IDAuMTIsXG4gICAga2lkU3VtbWFyeTogJ1VuZGVyIGNydXNoaW5nIGljZS1naWFudCBwcmVzc3VyZXMgbWlsbGlvbnMgb2YgdGltZXMgRWFydGhcXCdzIGFpciwgY2FyYm9uIHNxdWVlemVzIGludG8gbGlxdWlkIGRyb3BzIGFuZCBzb2xpZCBkaWFtb25kIGhhaWwhJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgTU9MRUNVTEVfT1JERVI6IE1vbGVjdWxlSWRbXSA9IFtcbiAgJ3dhdGVyJyxcbiAgJ2NvMicsXG4gICdzdWxmdXJpY19hY2lkJyxcbiAgJ21ldGhhbmUnLFxuICAnYW1tb25pYScsXG4gICdsaXF1aWRfY2FyYm9uJ1xuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRDYXJkPiA9IHtcbiAgcGhhc2VfZGlhZ3JhbToge1xuICAgIGlkOiAncGhhc2VfZGlhZ3JhbScsXG4gICAgYmFkZ2U6ICdNRVRFT1JPTE9HWSBCQVNJQ1MnLFxuICAgIHRpdGxlOiAnUmVhZGluZyBhIFBoYXNlIERpYWdyYW0nLFxuICAgIGJvZHk6ICdBIHBoYXNlIGRpYWdyYW0gaXMgYSB3ZWF0aGVyIG1hcCBmb3IgbW9sZWN1bGVzISBJdCBzaG93cyB3aGV0aGVyIGEgc3Vic3RhbmNlIGlzIGEgU29saWQgKGljZSksIExpcXVpZCAocmFpbiksIG9yIEdhcyAodmFwb3IpIGF0IGFueSBUZW1wZXJhdHVyZSAobGVmdC10by1yaWdodCkgYW5kIFByZXNzdXJlIChib3R0b20tdG8tdG9wKS4nLFxuICAgIHZvY2FiOiAnQ29uZGVuc2F0aW9uOiBXaGVuIGdhcyBjb29scyBvciBnZXRzIHNxdWVlemVkIGludG8gbGlxdWlkIGRyb3BsZXRzIChyYWluKSBvciBzb2xpZCBjcnlzdGFscyAoc25vdykuIFdhdGNoIHRoZSBnbG93aW5nIHRhcmdldCByaW5nIG9uIHRoZSBib3VuZGFyeSBjdXJ2ZSEnLFxuICAgIGV4cHJlc3Npb246IDFcbiAgfSxcbiAgbWFyc19zdWJsaW1hdGlvbjoge1xuICAgIGlkOiAnbWFyc19zdWJsaW1hdGlvbicsXG4gICAgYmFkZ2U6ICdSRUQgUExBTkVUIEFMRVJUJyxcbiAgICB0aXRsZTogJ1N1YmxpbWF0aW9uICYgUHJlc3N1cmUgU3Bpa2VzJyxcbiAgICBib2R5OiAnTWFycyBoYXMgc3VwZXItdGhpbiBhaXJcdTIwMTRsZXNzIHRoYW4gMSUgb2YgRWFydGhcXCdzIHByZXNzdXJlISBCZWNhdXNlIHByZXNzdXJlIGlzIGJlbG93IENPMlxcJ3MgdHJpcGxlIHBvaW50LCBjYXJib24gZGlveGlkZSBza2lwcyB0aGUgbGlxdWlkIHBoYXNlIGFuZCBmcmVlemVzIGRpcmVjdGx5IGZyb20gZ2FzIGludG8gZHJ5LWljZSBzbm93LicsXG4gICAgdm9jYWI6ICdTdWRkZW4gUHJlc3N1cmUgU3Bpa2VzOiBXYXRjaCBvdXQhIFN0b3JtcyBhbmQgZHVzdCBkZXZpbHMgY2FuIGpvbHQgeW91ciBwcmVzc3VyZSBnYXVnZSBtaWQtZm9yZWNhc3QuIFF1aWNrbHkgc2xpZGUgUHJlc3N1cmUgYmFjayBpbnRvIHRoZSBncmVlbiB0YXJnZXQgem9uZSEnLFxuICAgIGV4cHJlc3Npb246IDJcbiAgfSxcbiAgdmVudXNfdmlyZ2E6IHtcbiAgICBpZDogJ3ZlbnVzX3ZpcmdhJyxcbiAgICBiYWRnZTogJ0VYVFJFTUUgQVRNT1NQSEVSRScsXG4gICAgdGl0bGU6ICdTdWxmdXJpYy1BY2lkIFZpcmdhICYgU3VwZXItUm90YXRpb24nLFxuICAgIGJvZHk6ICdWZW51c1xcJ3MgdXBwZXIgY2xvdWRzIHppcCBhcm91bmQgdGhlIHBsYW5ldCBpbiBqdXN0IDQgRWFydGggZGF5c1x1MjAxNDYwIHRpbWVzIGZhc3RlciB0aGFuIHRoZSBwbGFuZXQgc3BpbnMhIEhpZ2ggdXAsIHN1bGZ1cmljIGFjaWQgY29uZGVuc2VzIGludG8gcmFpbiwgYnV0IHRoZSBsb3dlciBhaXIgaXMgc28gaG90IGl0IGV2YXBvcmF0ZXMgbWlkLWZhbGwuJyxcbiAgICB2b2NhYjogJ1ZpcmdhOiBSYWluIHN0cmVha3MgdGhhdCBldmFwb3JhdGUgaW4gaG90IGFpciBiZWZvcmUgZXZlciB0b3VjaGluZyB0aGUgZ3JvdW5kLiBTdXBlci1Sb3RhdGlvbjogQW4gYXRtb3NwaGVyZSBzcGlubmluZyB2YXN0bHkgZmFzdGVyIHRoYW4gdGhlIHBsYW5ldCBiZWxvdy4nLFxuICAgIGV4cHJlc3Npb246IDFcbiAgfSxcbiAgdGl0YW5fbWV0aGFuZToge1xuICAgIGlkOiAndGl0YW5fbWV0aGFuZScsXG4gICAgYmFkZ2U6ICdPVVRFUiBNT09OIERJU0NPVkVSWScsXG4gICAgdGl0bGU6ICdDcnlvZ2VuaWMgTWV0aGFuZSBNb25zb29ucycsXG4gICAgYm9keTogJ1NhdHVyblxcJ3MgbGFyZ2VzdCBtb29uLCBUaXRhbiwgaXMgLTE3OVx1MDBCMENcdTIwMTRmYXIgdG9vIGNvbGQgZm9yIGxpcXVpZCB3YXRlciAod2F0ZXIgaWNlIHRoZXJlIGlzIGFzIGhhcmQgYXMgcm9jayEpLiBJbnN0ZWFkLCBtZXRoYW5lIHRha2VzIHdhdGVyXFwncyByb2xlLCBmb3JtaW5nIGNsb3VkcywgbW9uc29vbiBkb3ducG91cnMsIGFuZCBoeWRyb2NhcmJvbiBsYWtlcy4nLFxuICAgIHZvY2FiOiAnQ3J5b2dlbmljOiBVbHRyYS1mcmVlemluZyB0ZW1wZXJhdHVyZXMgd2hlcmUgZ2FzZXMgb24gRWFydGggdHVybiBpbnRvIGxpcXVpZHMgYW5kIHNvbGlkcy4nLFxuICAgIGV4cHJlc3Npb246IDFcbiAgfSxcbiAganVwaXRlcl9tdXNoYmFsbHM6IHtcbiAgICBpZDogJ2p1cGl0ZXJfbXVzaGJhbGxzJyxcbiAgICBiYWRnZTogJ0dBUyBHSUFOVCBTVE9STVMnLFxuICAgIHRpdGxlOiAnQW1tb25pYSBNdXNoYmFsbHMgb24gSnVwaXRlcicsXG4gICAgYm9keTogJ0RlZXAgaW5zaWRlIEp1cGl0ZXJcXCdzIGdpYW50IHRodW5kZXJzdG9ybXMsIGFtbW9uaWEgZ2FzIG1peGVzIHdpdGggd2F0ZXIgaWNlIGxpa2UgYW50aWZyZWV6ZSwgZm9ybWluZyBzbHVzaHkgaGFpbHN0b25lcyBjb2F0ZWQgaW4gaWNlIGNhbGxlZCBcIm11c2hiYWxsc1wiIHRoYXQgcGx1bW1ldCBkZWVwIGludG8gdGhlIGF0bW9zcGhlcmUhJyxcbiAgICB2b2NhYjogJ011c2hiYWxsOiBBIGdpYW50IGFtbW9uaWEtd2F0ZXIgc2x1c2ggaGFpbHN0b25lIGRpc2NvdmVyZWQgYnkgTkFTQVxcJ3MgSnVubyBzcGFjZWNyYWZ0LicsXG4gICAgZXhwcmVzc2lvbjogMVxuICB9LFxuICBzYXR1cm5faGV4OiB7XG4gICAgaWQ6ICdzYXR1cm5faGV4JyxcbiAgICBiYWRnZTogJ1JJTkdFRCBHSUFOVCBURUxFTUVUUlknLFxuICAgIHRpdGxlOiAnU2F0dXJuXFwncyBIZXhhZ29uYWwgSmV0IFN0cmVhbScsXG4gICAgYm9keTogJ1NhdHVyblxcJ3Mgbm9ydGggcG9sZSBzcG9ydHMgYSBnaWFudCBzaXgtc2lkZWQgamV0IHN0cmVhbSB3aWRlciB0aGFuIHR3byBFYXJ0aHMhIEhpZ2ggY2xvdWRzIHJhaW4gYW1tb25pYSBjcnlzdGFscywgd2hpbGUgZmFyIGRlZXBlciBkb3duLCBoZWxpdW0gZHJvcGxldHMgc2VwYXJhdGUgYW5kIHJhaW4gdG93YXJkIHRoZSBjb3JlLicsXG4gICAgdm9jYWI6ICdKZXQgU3RyZWFtOiBBIGZhc3QsIG5hcnJvdyByaWJib24gb2Ygd2luZCBoaWdoIGluIGEgcGxhbmV0XFwncyBhdG1vc3BoZXJlIHRoYXQgc3RlZXJzIHN0b3Jtcy4nLFxuICAgIGV4cHJlc3Npb246IDFcbiAgfSxcbiAgdXJhbnVzX2ljZToge1xuICAgIGlkOiAndXJhbnVzX2ljZScsXG4gICAgYmFkZ2U6ICdJQ0UgR0lBTlQgRk9SRUNBU1QnLFxuICAgIHRpdGxlOiAnU2lkZXdheXMgU2Vhc29ucyAmIE1ldGhhbmUgQ2xvdWRzJyxcbiAgICBib2R5OiAnVXJhbnVzIHJvbGxzIGFyb3VuZCB0aGUgU3VuIHRpbHRlZCBvbiBpdHMgc2lkZSBhdCA5OFx1MDBCMCEgSXRzIHVwcGVyIGF0bW9zcGhlcmUgZnJlZXplcyBtZXRoYW5lIGludG8gYnJpZ2h0IGN5YW4gY2xvdWRzLCB3aGlsZSBjcnVzaGluZyBkZXB0aHMgYmVnaW4gc3F1ZWV6aW5nIGNhcmJvbiBpbnRvIGRpYW1vbmQgY3J5c3RhbHMuJyxcbiAgICB2b2NhYjogJ0ljZSBHaWFudDogQSBnaWFudCBwbGFuZXQgbWFkZSBtb3N0bHkgb2YgaGVhdmllciBcImljeVwiIG1vbGVjdWxlcyBsaWtlIHdhdGVyLCBhbW1vbmlhLCBhbmQgbWV0aGFuZSByYXRoZXIgdGhhbiBqdXN0IGh5ZHJvZ2VuLicsXG4gICAgZXhwcmVzc2lvbjogMVxuICB9LFxuICBuZXB0dW5lX2RpYW1vbmRzOiB7XG4gICAgaWQ6ICduZXB0dW5lX2RpYW1vbmRzJyxcbiAgICBiYWRnZTogJ0RFRVAgTUFOVExFIEZJTkFMRScsXG4gICAgdGl0bGU6ICdTdXBlcnNvbmljIFdpbmRzICYgRGlhbW9uZCBIYWlsJyxcbiAgICBib2R5OiAnTmVwdHVuZSBibGFzdHMgdGhlIGZhc3Rlc3Qgd2luZHMgaW4gdGhlIFNvbGFyIFN5c3RlbVx1MjAxNG92ZXIgMiwwMDAga20vaCAoZmFzdGVyIHRoYW4gc291bmQhKS4gVGhvdXNhbmRzIG9mIGtpbG9tZXRlcnMgYmVsb3cgdGhlIGJsdWUgY2xvdWRzLCBtaWxsaW9ucyBvZiBiYXJzIG9mIHByZXNzdXJlIGNydXNoIGNhcmJvbiBpbnRvIGZhbGxpbmcgbGlxdWlkLWNhcmJvbiBhbmQgc29saWQgZGlhbW9uZCBoYWlsIScsXG4gICAgdm9jYWI6ICdTdXBlcnNvbmljIFdpbmRzOiBXaW5kcyBibG93aW5nIGZhc3RlciB0aGFuIHRoZSBzcGVlZCBvZiBzb3VuZC4gU3VwZXJjcml0aWNhbCBGbHVpZDogTWF0dGVyIHNxdWVlemVkIHNvIGhhcmQgaXQgYWN0cyBsaWtlIGJvdGggYSBnYXMgYW5kIGEgbGlxdWlkLicsXG4gICAgZXhwcmVzc2lvbjogMlxuICB9XG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfRU5UUklFUzogQXJyYXk8eyB0ZXJtOiBzdHJpbmc7IGRlZjogc3RyaW5nIH0+ID0gW1xuICB7XG4gICAgdGVybTogJ1BoYXNlIERpYWdyYW0nLFxuICAgIGRlZjogJ0EgcHJlc3N1cmUtdnMtdGVtcGVyYXR1cmUgY2hhcnQgc2hvd2luZyB3aGV0aGVyIGEgbW9sZWN1bGUgaXMgYSBTb2xpZCwgTGlxdWlkLCBHYXMsIG9yIFN1cGVyY3JpdGljYWwgRmx1aWQuJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ0NvbmRlbnNhdGlvbicsXG4gICAgZGVmOiAnV2hlbiBhIGdhcyBjb29scyBvciBnZXRzIGNvbXByZXNzZWQgYWNyb3NzIGEgcGhhc2UgYm91bmRhcnkgaW50byBsaXF1aWQgZHJvcGxldHMgKHJhaW4pIG9yIHNvbGlkIGNyeXN0YWxzIChzbm93L2hhaWwpLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUcmlwbGUgUG9pbnQnLFxuICAgIGRlZjogJ1RoZSBleGFjdCB0ZW1wZXJhdHVyZSBhbmQgcHJlc3N1cmUgd2hlcmUgYSBtb2xlY3VsZSBjYW4gZXhpc3QgYXMgc29saWQsIGxpcXVpZCwgYW5kIGdhcyBhbGwgYXQgb25jZS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3VibGltYXRpb24gLyBEZXBvc2l0aW9uJyxcbiAgICBkZWY6ICdKdW1waW5nIHN0cmFpZ2h0IGJldHdlZW4gc29saWQgYW5kIGdhcyB3aXRob3V0IGV2ZXIgbWVsdGluZyBpbnRvIGEgbGlxdWlkXHUyMDE0bGlrZSBDTzIgZHJ5LWljZSBzbm93IG9uIE1hcnMhJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ1ZpcmdhJyxcbiAgICBkZWY6ICdTdHJlYWtzIG9mIHJhaW4gdGhhdCBldmFwb3JhdGUgaW4gaG90LCBkcnkgYWlyIGJlZm9yZSByZWFjaGluZyB0aGUgcGxhbmV0XFwncyBzdXJmYWNlIChjb21tb24gd2l0aCBzdWxmdXJpYyBhY2lkIG9uIFZlbnVzKS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3VwZXItUm90YXRpb24nLFxuICAgIGRlZjogJ1doZW4gYSBwbGFuZXRcXCdzIGF0bW9zcGhlcmUgd2hpcHMgYXJvdW5kIG11Y2ggZmFzdGVyIHRoYW4gdGhlIHNvbGlkIGdyb3VuZCBzcGlucyBiZW5lYXRoIGl0LidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdBbW1vbmlhIE11c2hiYWxscycsXG4gICAgZGVmOiAnU2x1c2h5IGFtbW9uaWEtYW5kLXdhdGVyIGhhaWxzdG9uZXMgdGhhdCBmb3JtIGluc2lkZSBKdXBpdGVyXFwncyBtYXNzaXZlIHRodW5kZXJoZWFkcy4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3VwZXJzb25pYyBXaW5kcyAmIERpYW1vbmQgSGFpbCcsXG4gICAgZGVmOiAnV2luZHMgZmFzdGVyIHRoYW4gc291bmQgaW4gTmVwdHVuZVxcJ3MgdXBwZXIgY2xvdWRzLCBhbmQgZXh0cmVtZSBkZWVwIHByZXNzdXJlcyB0aGF0IGNydXNoIGNhcmJvbiBpbnRvIHNwYXJrbGluZyBkaWFtb25kIHJhaW4uJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgV09STERTOiBXb3JsZFNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnZWFydGgnLFxuICAgIG5hbWU6ICdFQVJUSCcsXG4gICAgc3VidGl0bGU6ICdXT1JMRCAxIFx1MjAyMiBCTFVFIE1BUkJMRScsXG4gICAgc3ByaXRlS2V5OiAncGxhbmV0X2VhcnRoJyxcbiAgICBzcHJpdGVTY2FsZTogMS4wLFxuICAgIGFjY2VudENvbG9yOiAnIzM4YmRmOCcsXG4gICAgcmFkYXJUaW50OiAweDM4YmRmOCxcbiAgICBtb2xlY3VsZUlkOiAnd2F0ZXInLFxuICAgIHRhcmdldFRlbXBQY3Q6IDI4LCAgLy8gfjI4NyBLICgxNFx1MDBCMEMpIG5lYXIgbGlxdWlkL2dhcyBib3VuZGFyeVxuICAgIHRhcmdldFByZXNzUGN0OiA1MCwgLy8gMS4wIGJhciAobG9nUCA9IDApXG4gICAgdG9sZXJhbmNlUGN0OiAxMSxcbiAgICBzdGFydFRlbXBQY3Q6IDc0LFxuICAgIHN0YXJ0UHJlc3NQY3Q6IDIyLFxuICAgIGNsb3VkUHJlc3NMYWJlbDogJzEuMCBiYXInLFxuICAgIGNsb3VkVGVtcExhYmVsOiAnMjg4IEsgKDE1XHUwMEIwQyknLFxuICAgIHBoZW5vbWVub246ICdMaXF1aWQgd2F0ZXIgcmFpbnN0b3JtcyAmIHN3aXJsaW5nIGN5Y2xvbmVzJyxcbiAgICBob3N0Q2x1ZTogJ1dhcm0gb2NlYW5zIGV2YXBvcmF0ZSB3YXRlciB2YXBvciBpbnRvIGNvb2wgc2t5IGxheWVycy4gUGljayBXYXRlciAoSDJPKSBhbmQgdHVuZSBQcmVzc3VyZSB0byAxIGJhciAmIFRlbXAgdG8gMjg4IEshJyxcbiAgICB0aWNrZXJMaW5lOiAnRUFSVEggV0VBVEhFUiBBTEVSVCBcdTIwMjIgQ1VNVUxPTklNQlVTIFJBSU5CQU5EUyBGT1JNSU5HIEFUIDEuMCBCQVIsIDI4OCBLIFx1MjAyMiBXQVRFUiBDT05ERU5TQVRJT04gQUNUSVZFJyxcbiAgICBzdWNjZXNzRmFjdDogJ1Nwb3Qgb24hIEF0IDEgYmFyIGFuZCB+Mjg4IEssIEVhcnRoIHNpdHMgcmlnaHQgaW4gV2F0ZXJcXCdzIHN3ZWV0IHNwb3Qgc28gY2xvdWRzIGNvbmRlbnNlIGludG8gbGlmZS1naXZpbmcgbGlxdWlkIHJhaW4uJyxcbiAgICBkZWFkbGluZVNlYzogNTUsXG4gICAgc3Bpa2VDb3VudDogMCxcbiAgICB3ZWF0aGVyRWZmZWN0OiAnd2F0ZXJfcmFpbicsXG4gICAgY29uY2VwdENhcmRJZDogJ3BoYXNlX2RpYWdyYW0nXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hcnMnLFxuICAgIG5hbWU6ICdNQVJTJyxcbiAgICBzdWJ0aXRsZTogJ1dPUkxEIDIgXHUyMDIyIFJFRCBQTEFORVQnLFxuICAgIHNwcml0ZUtleTogJ3BsYW5ldF9tYXJzJyxcbiAgICBzcHJpdGVTY2FsZTogMS4wLFxuICAgIGFjY2VudENvbG9yOiAnI2ZiOTIzYycsXG4gICAgcmFkYXJUaW50OiAweGZiOTIzYyxcbiAgICBtb2xlY3VsZUlkOiAnY28yJyxcbiAgICB0YXJnZXRUZW1wUGN0OiAxNywgIC8vIH4xNDkgSyAoLTEyNFx1MDBCMEMpXG4gICAgdGFyZ2V0UHJlc3NQY3Q6IDE1LCAvLyB+MC4wMDYgYmFyIChiZWxvdyBDTzIgdHJpcGxlIHBvaW50ISlcbiAgICB0b2xlcmFuY2VQY3Q6IDEwLjUsXG4gICAgc3RhcnRUZW1wUGN0OiA2OCxcbiAgICBzdGFydFByZXNzUGN0OiA3MixcbiAgICBjbG91ZFByZXNzTGFiZWw6ICcwLjAwNiBiYXInLFxuICAgIGNsb3VkVGVtcExhYmVsOiAnMTQ4IEsgKC0xMjVcdTAwQjBDKScsXG4gICAgcGhlbm9tZW5vbjogJ0NPMiBkcnktaWNlIHNub3cgJiB0b3dlcmluZyBkdXN0IGRldmlscycsXG4gICAgaG9zdENsdWU6ICdNYXJzIGhhcyB1bHRyYS10aGluIGFpciBhbmQgZnJlZXppbmcgcG9sYXIgbmlnaHRzISBNYXRjaCBDYXJib24gRGlveGlkZSAoQ08yKSBhbmQgZGlhbCBpbnRvIHRoZSBsb3ctcHJlc3N1cmUgZHJ5LWljZSBzbm93IHpvbmUuJyxcbiAgICB0aWNrZXJMaW5lOiAnTUFSUyBEVVNUIERFVklMIFdBVENIIFx1MjAyMiBVTFRSQS1USElOIDAuMDA2IEJBUiBBSVIgXHUyMDIyIFBPTEFSIENPMiBGUkVFWklORyBESVJFQ1RMWSBJTlRPIERSWS1JQ0UgU05PVyEnLFxuICAgIHN1Y2Nlc3NGYWN0OiAnR3JlYXQgZm9yZWNhc3QhIEJlY2F1c2UgTWFyc1xcJ3MgYWlyIHByZXNzdXJlIGlzIGJlbG93IENPMlxcJ3MgdHJpcGxlIHBvaW50LCBnYXMgZnJlZXplcyBkaXJlY3RseSBpbnRvIGRyeS1pY2Ugc25vdyB3aXRob3V0IGJlY29taW5nIGxpcXVpZCEnLFxuICAgIGRlYWRsaW5lU2VjOiA0NixcbiAgICBzcGlrZUNvdW50OiAxLFxuICAgIHdlYXRoZXJFZmZlY3Q6ICdkdXN0X2RyeWljZScsXG4gICAgY29uY2VwdENhcmRJZDogJ21hcnNfc3VibGltYXRpb24nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZlbnVzJyxcbiAgICBuYW1lOiAnVkVOVVMnLFxuICAgIHN1YnRpdGxlOiAnV09STEQgMyBcdTIwMjIgQ0xPVUQgT1ZFTicsXG4gICAgc3ByaXRlS2V5OiAncGxhbmV0X3ZlbnVzJyxcbiAgICBzcHJpdGVTY2FsZTogMS4wLFxuICAgIGFjY2VudENvbG9yOiAnI2ZhY2MxNScsXG4gICAgcmFkYXJUaW50OiAweGZhY2MxNSxcbiAgICBtb2xlY3VsZUlkOiAnc3VsZnVyaWNfYWNpZCcsXG4gICAgdGFyZ2V0VGVtcFBjdDogMzAsICAvLyB+MzMwIEsgY2xvdWQgZGVja1xuICAgIHRhcmdldFByZXNzUGN0OiA0NiwgLy8gfjEuMiBiYXIgY2xvdWQgZGVja1xuICAgIHRvbGVyYW5jZVBjdDogMTAsXG4gICAgc3RhcnRUZW1wUGN0OiA4MixcbiAgICBzdGFydFByZXNzUGN0OiA4MCxcbiAgICBjbG91ZFByZXNzTGFiZWw6ICcxLjIgYmFyIChDbG91ZHMpJyxcbiAgICBjbG91ZFRlbXBMYWJlbDogJzMzMCBLICg1N1x1MDBCMEMpJyxcbiAgICBwaGVub21lbm9uOiAnU3VsZnVyaWMtYWNpZCB2aXJnYSAmIDQtZGF5IHN1cGVyLXJvdGF0aW9uJyxcbiAgICBob3N0Q2x1ZTogJ1llbGxvdyBzdXBlci1yb3RhdGluZyBjbG91ZHMgd2hpcCBhcm91bmQgVmVudXMhIFNlbGVjdCBTdWxmdXJpYyBBY2lkIChIMlNPNCkgYW5kIGxvY2sgb250byB0aGUgdXBwZXIgY2xvdWQgZGVjayB3aGVyZSB2aXJnYSBmb3Jtcy4nLFxuICAgIHRpY2tlckxpbmU6ICdWRU5VUyBTVVBFUi1ST1RBVElPTiBBRFZJU09SWSBcdTIwMjIgU1VMRlVSSUMgQUNJRCBEUk9QTEVUUyBFVkFQT1JBVElORyBJTlRPIEhPVCBWSVJHQSAyNSBLTSBBQk9WRSBHUk9VTkQhJyxcbiAgICBzdWNjZXNzRmFjdDogJ0J1bGxzZXllISBWZW51c1xcJ3Mgc3VsZnVyaWMtYWNpZCByYWluIGV2YXBvcmF0ZXMgaW4gdGhlIGJsaXN0ZXJpbmcgbG93ZXIgYWlyXHUyMDE0YSB3aWxkIHBsYW5ldGFyeSBleGFtcGxlIG9mIHZpcmdhIScsXG4gICAgZGVhZGxpbmVTZWM6IDQ0LFxuICAgIHNwaWtlQ291bnQ6IDEsXG4gICAgd2VhdGhlckVmZmVjdDogJ2FjaWRfdmlyZ2EnLFxuICAgIGNvbmNlcHRDYXJkSWQ6ICd2ZW51c192aXJnYSdcbiAgfSxcbiAge1xuICAgIGlkOiAndGl0YW4nLFxuICAgIG5hbWU6ICdUSVRBTicsXG4gICAgc3VidGl0bGU6ICdXT1JMRCA0IFx1MjAyMiBTQVRVUk5cXCdTIE1PT04nLFxuICAgIHNwcml0ZUtleTogJ3BsYW5ldF90aXRhbicsXG4gICAgc3ByaXRlU2NhbGU6IDEuMCxcbiAgICBhY2NlbnRDb2xvcjogJyNmNTllMGInLFxuICAgIHJhZGFyVGludDogMHhmNTllMGIsXG4gICAgbW9sZWN1bGVJZDogJ21ldGhhbmUnLFxuICAgIHRhcmdldFRlbXBQY3Q6IDIxLCAgLy8gfjk0IEsgKC0xNzlcdTAwQjBDKVxuICAgIHRhcmdldFByZXNzUGN0OiA0OCwgLy8gfjEuNSBiYXJcbiAgICB0b2xlcmFuY2VQY3Q6IDEwLFxuICAgIHN0YXJ0VGVtcFBjdDogNzYsXG4gICAgc3RhcnRQcmVzc1BjdDogMTgsXG4gICAgY2xvdWRQcmVzc0xhYmVsOiAnMS41IGJhcicsXG4gICAgY2xvdWRUZW1wTGFiZWw6ICc5NCBLICgtMTc5XHUwMEIwQyknLFxuICAgIHBoZW5vbWVub246ICdGcmVlemluZyBtZXRoYW5lIG1vbnNvb25zICYgb3JhbmdlIGhhemUnLFxuICAgIGhvc3RDbHVlOiAnRGVuc2Ugb3JhbmdlIGhhemUgYXQgLTE3OVx1MDBCMEMhIFdhdGVyIGlzIGZyb3plbiBzb2xpZCBsaWtlIHJvY2sgaGVyZVx1MjAxNG1hdGNoIE1ldGhhbmUgKENINCkgYW5kIHR1bmUgdG8gVGl0YW5cXCdzIGNyeW9nZW5pYyBtb25zb29uIHpvbmUuJyxcbiAgICB0aWNrZXJMaW5lOiAnVElUQU4gTU9OU09PTiBCVUxMRVRJTiBcdTIwMjIgU0xPVy1GQUxMSU5HIE1FVEhBTkUgUkFJTkRST1BTIEZJTExJTkcgUE9MQVIgSFlEUk9DQVJCT04gU0VBUyBBVCA5NCBLIScsXG4gICAgc3VjY2Vzc0ZhY3Q6ICdBd2Vzb21lISBUaXRhbiBpcyB0aGUgb25seSBvdGhlciB3b3JsZCBpbiBvdXIgU29sYXIgU3lzdGVtIHdpdGggbGlxdWlkIHJhaW5zdG9ybXMgYW5kIGxha2VzXHUyMDE0YWxsIG1hZGUgb2YgZnJlZXppbmcgbGlxdWlkIG1ldGhhbmUhJyxcbiAgICBkZWFkbGluZVNlYzogNDIsXG4gICAgc3Bpa2VDb3VudDogMSxcbiAgICB3ZWF0aGVyRWZmZWN0OiAnbWV0aGFuZV9tb25zb29uJyxcbiAgICBjb25jZXB0Q2FyZElkOiAndGl0YW5fbWV0aGFuZSdcbiAgfSxcbiAge1xuICAgIGlkOiAnanVwaXRlcicsXG4gICAgbmFtZTogJ0pVUElURVInLFxuICAgIHN1YnRpdGxlOiAnV09STEQgNSBcdTIwMjIgU1RPUk0gS0lORycsXG4gICAgc3ByaXRlS2V5OiAncGxhbmV0X2p1cGl0ZXInLFxuICAgIHNwcml0ZVNjYWxlOiAxLjAsXG4gICAgYWNjZW50Q29sb3I6ICcjZmI3MTg1JyxcbiAgICByYWRhclRpbnQ6IDB4ZmI3MTg1LFxuICAgIG1vbGVjdWxlSWQ6ICdhbW1vbmlhJyxcbiAgICB0YXJnZXRUZW1wUGN0OiAzMywgIC8vIH4yNDAgS1xuICAgIHRhcmdldFByZXNzUGN0OiA1NCwgLy8gfjUgYmFyXG4gICAgdG9sZXJhbmNlUGN0OiA5LjUsXG4gICAgc3RhcnRUZW1wUGN0OiA3OCxcbiAgICBzdGFydFByZXNzUGN0OiAyMCxcbiAgICBjbG91ZFByZXNzTGFiZWw6ICc1LjAgYmFyJyxcbiAgICBjbG91ZFRlbXBMYWJlbDogJzI0MCBLICgtMzNcdTAwQjBDKScsXG4gICAgcGhlbm9tZW5vbjogJ0FtbW9uaWEgbXVzaGJhbGxzICYgbWVnYS1saWdodG5pbmcgc3Rvcm1zJyxcbiAgICBob3N0Q2x1ZTogJ0NvbG9zc2FsIHRodW5kZXJoZWFkcyBzd2lybCBhY3Jvc3MgSnVwaXRlclxcJ3MgYmVsdHMhIFNlbGVjdCBBbW1vbmlhIChOSDMpIGFuZCBjYWxpYnJhdGUgZm9yIHRoZSA1LWJhciBzbHVzaHkgbXVzaGJhbGwgbGF5ZXIuJyxcbiAgICB0aWNrZXJMaW5lOiAnSlVQSVRFUiBTVE9STSBERVNLIFx1MjAyMiBTSEFMTE9XIExJR0hUTklORyBUUklHR0VSSU5HIEdJQU5UIEFNTU9OSUEgTVVTSEJBTExTIElOU0lERSBFUVVBVE9SSUFMIEJFTFRTIScsXG4gICAgc3VjY2Vzc0ZhY3Q6ICdCcm9hZGNhc3QgbmFpbGVkISBBbW1vbmlhIGFjdHMgbGlrZSBhbnRpZnJlZXplIGluIEp1cGl0ZXJcXCdzIGNsb3VkcywgY3JlYXRpbmcgc29mdGJhbGwtc2l6ZWQgc2x1c2h5IG11c2hiYWxscyEnLFxuICAgIGRlYWRsaW5lU2VjOiA0MCxcbiAgICBzcGlrZUNvdW50OiAyLFxuICAgIHdlYXRoZXJFZmZlY3Q6ICdhbW1vbmlhX211c2hiYWxsJyxcbiAgICBjb25jZXB0Q2FyZElkOiAnanVwaXRlcl9tdXNoYmFsbHMnXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhdHVybicsXG4gICAgbmFtZTogJ1NBVFVSTicsXG4gICAgc3VidGl0bGU6ICdXT1JMRCA2IFx1MjAyMiBSSU5HRUQgR0lBTlQnLFxuICAgIHNwcml0ZUtleTogJ3BsYW5ldF9zYXR1cm4nLFxuICAgIHNwcml0ZVNjYWxlOiAxLjE4LFxuICAgIGFjY2VudENvbG9yOiAnI2ZkZTA0NycsXG4gICAgcmFkYXJUaW50OiAweGZkZTA0NyxcbiAgICBtb2xlY3VsZUlkOiAnYW1tb25pYScsXG4gICAgdGFyZ2V0VGVtcFBjdDogMjgsICAvLyB+MjI1IEtcbiAgICB0YXJnZXRQcmVzc1BjdDogNTAsIC8vIH4zLjUgYmFyXG4gICAgdG9sZXJhbmNlUGN0OiA5LjUsXG4gICAgc3RhcnRUZW1wUGN0OiA3MixcbiAgICBzdGFydFByZXNzUGN0OiA4MixcbiAgICBjbG91ZFByZXNzTGFiZWw6ICczLjUgYmFyJyxcbiAgICBjbG91ZFRlbXBMYWJlbDogJzIyNSBLICgtNDhcdTAwQjBDKScsXG4gICAgcGhlbm9tZW5vbjogJ0FtbW9uaWEgaWNlIHN0b3JtcyAmIGhleGFnb25hbCBqZXQgc3RyZWFtJyxcbiAgICBob3N0Q2x1ZTogJ0EgZ2lhbnQgNi1zaWRlZCBqZXQgc3RyZWFtIHNwaW5zIGF0IFNhdHVyblxcJ3MgcG9sZSEgTG9jayBpbiBBbW1vbmlhIChOSDMpIGFuZCB0dW5lIHRvIFNhdHVyblxcJ3MgY2hpbGx5IDMuNS1iYXIgc3Rvcm0gZGVjay4nLFxuICAgIHRpY2tlckxpbmU6ICdTQVRVUk4gUE9MQVIgUkFEQVIgXHUyMDIyIEhFWEFHT05BTCBKRVQgU1RSRUFNIEFUIDMyMCBLTS9IIFx1MjAyMiBBTU1PTklBIENMT1VEIERFQ0sgQUNUSVZFIFdJVEggREVFUCBIRUxJVU0gUkFJTicsXG4gICAgc3VjY2Vzc0ZhY3Q6ICdTdGVsbGFyIHdvcmshIFNhdHVyblxcJ3MgcGFsZSBnb2xkZW4gYmFuZHMgYXJlIHRvcHBlZCBieSBhbW1vbmlhIGljZSBjbG91ZHMsIHdpdGggZXhvdGljIGhlbGl1bSByYWluIGZhciBkZWVwZXIgaW5zaWRlLicsXG4gICAgZGVhZGxpbmVTZWM6IDM5LFxuICAgIHNwaWtlQ291bnQ6IDIsXG4gICAgd2VhdGhlckVmZmVjdDogJ2hlbGl1bV9oZXgnLFxuICAgIGNvbmNlcHRDYXJkSWQ6ICdzYXR1cm5faGV4J1xuICB9LFxuICB7XG4gICAgaWQ6ICd1cmFudXMnLFxuICAgIG5hbWU6ICdVUkFOVVMnLFxuICAgIHN1YnRpdGxlOiAnV09STEQgNyBcdTIwMjIgVElMVEVEIElDRSBHSUFOVCcsXG4gICAgc3ByaXRlS2V5OiAncGxhbmV0X3VyYW51cycsXG4gICAgc3ByaXRlU2NhbGU6IDEuMTIsXG4gICAgYWNjZW50Q29sb3I6ICcjMmRkNGJmJyxcbiAgICByYWRhclRpbnQ6IDB4MmRkNGJmLFxuICAgIG1vbGVjdWxlSWQ6ICdtZXRoYW5lJyxcbiAgICB0YXJnZXRUZW1wUGN0OiAzNSwgIC8vIH4xMTUgS1xuICAgIHRhcmdldFByZXNzUGN0OiA2OCwgLy8gfjEyIGJhclxuICAgIHRvbGVyYW5jZVBjdDogOS41LFxuICAgIHN0YXJ0VGVtcFBjdDogODAsXG4gICAgc3RhcnRQcmVzc1BjdDogMjQsXG4gICAgY2xvdWRQcmVzc0xhYmVsOiAnMTIgYmFyJyxcbiAgICBjbG91ZFRlbXBMYWJlbDogJzExNSBLICgtMTU4XHUwMEIwQyknLFxuICAgIHBoZW5vbWVub246ICdDeWFuIG1ldGhhbmUgY2xvdWRzICYgZGVlcCBkaWFtb25kIGhhaWwnLFxuICAgIGhvc3RDbHVlOiAnVXJhbnVzXFwncyB0dXJxdW9pc2UgZ2xvdyBjb21lcyBmcm9tIG1ldGhhbmUgYWJzb3JiaW5nIHJlZCBzdW5saWdodCEgUGljayBNZXRoYW5lIChDSDQpIGFuZCBkaWFsIHVwIHRoZSBoaWdoLXByZXNzdXJlIDEyLWJhciBjbG91ZCB6b25lLicsXG4gICAgdGlja2VyTGluZTogJ1VSQU5VUyBJQ0UgR0lBTlQgV0FUQ0ggXHUyMDIyIDk4LURFR1JFRSBTSURFV0FZUyBUSUxUIERSSVZJTkcgSElHSC1QUkVTU1VSRSBDWUFOIE1FVEhBTkUgU1RPUk1TIScsXG4gICAgc3VjY2Vzc0ZhY3Q6ICdTcG90LW9uIGZvcmVjYXN0ISBNZXRoYW5lIGdpdmVzIFVyYW51cyBpdHMgc2VyZW5lIGN5YW4gaHVlLCB3aGlsZSBkZWVwZXIgZG93biBleHRyZW1lIHByZXNzdXJlIHN0YXJ0cyBzcXVlZXppbmcgb3V0IGRpYW1vbmQgaGFpbC4nLFxuICAgIGRlYWRsaW5lU2VjOiAzOCxcbiAgICBzcGlrZUNvdW50OiAyLFxuICAgIHdlYXRoZXJFZmZlY3Q6ICd1cmFudXNfZGlhbW9uZCcsXG4gICAgY29uY2VwdENhcmRJZDogJ3VyYW51c19pY2UnXG4gIH0sXG4gIHtcbiAgICBpZDogJ25lcHR1bmUnLFxuICAgIG5hbWU6ICdORVBUVU5FJyxcbiAgICBzdWJ0aXRsZTogJ1dPUkxEIDggXHUyMDIyIFNVUEVSU09OSUMgRklOQUxFJyxcbiAgICBzcHJpdGVLZXk6ICdwbGFuZXRfbmVwdHVuZScsXG4gICAgc3ByaXRlU2NhbGU6IDEuMCxcbiAgICBhY2NlbnRDb2xvcjogJyM2MGE1ZmEnLFxuICAgIHJhZGFyVGludDogMHg2MGE1ZmEsXG4gICAgbW9sZWN1bGVJZDogJ2xpcXVpZF9jYXJib24nLFxuICAgIHRhcmdldFRlbXBQY3Q6IDU4LCAgLy8gfjQ0MDAgSyBkZWVwIG1hbnRsZVxuICAgIHRhcmdldFByZXNzUGN0OiA3MiwgLy8gfjEsMDAwLDAwMCsgYmFyIVxuICAgIHRvbGVyYW5jZVBjdDogOSxcbiAgICBzdGFydFRlbXBQY3Q6IDIyLFxuICAgIHN0YXJ0UHJlc3NQY3Q6IDIyLFxuICAgIGNsb3VkUHJlc3NMYWJlbDogJzEuMk0gYmFyIChEZWVwKScsXG4gICAgY2xvdWRUZW1wTGFiZWw6ICc0LDQwMCBLIChNYW50bGUpJyxcbiAgICBwaGVub21lbm9uOiAnU3VwZXJzb25pYyB3aW5kcyAmIGNhcmJvbi1kaWFtb25kIGhhaWwhJyxcbiAgICBob3N0Q2x1ZTogJ0ZpbmFsIGJyb2FkY2FzdCEgRGl2ZSBpbnRvIE5lcHR1bmVcXCdzIGNydXNoaW5nIG1hbnRsZSB3aGVyZSB3aW5kcyBleGNlZWQgTWFjaCAxLiBTZWxlY3QgTGlxdWlkIENhcmJvbiAoQykgYW5kIGxvY2sgb250byB0aGUgZGlhbW9uZC1oYWlsIHpvbmUhJyxcbiAgICB0aWNrZXJMaW5lOiAnTkVQVFVORSBGSU5BTEUgXHUyMDIyIDIsMTAwIEtNL0ggU1VQRVJTT05JQyBXSU5EUyBBQk9WRSBcdTIwMjIgQ1JVU0hJTkcgQ0FSQk9OLURJQU1PTkQgSEFJTFNUT1JNIERFRVAgQkVMT1chJyxcbiAgICBzdWNjZXNzRmFjdDogJ01BR05JRklDRU5UISBEZWVwIGluc2lkZSBOZXB0dW5lLCBtaWxsaW9ucyBvZiBiYXJzIG9mIHByZXNzdXJlIGNvbXByZXNzIGNhcmJvbiBpbnRvIHNwYXJrbGluZyBsaXF1aWQgZHJvcHMgYW5kIHNvbGlkIGRpYW1vbmQgaGFpbCEnLFxuICAgIGRlYWRsaW5lU2VjOiA0MCxcbiAgICBzcGlrZUNvdW50OiAyLFxuICAgIHdlYXRoZXJFZmZlY3Q6ICduZXB0dW5lX3N1cGVyc29uaWMnLFxuICAgIGNvbmNlcHRDYXJkSWQ6ICduZXB0dW5lX2RpYW1vbmRzJ1xuICB9XG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gc2xpZGVyVG9UZW1wSyhtb2w6IE1vbGVjdWxlU3BlYywgcGN0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBwY3QpKSAvIDEwMDtcbiAgcmV0dXJuIE1hdGgucm91bmQobW9sLm1pblRlbXBLICsgdCAqIChtb2wubWF4VGVtcEsgLSBtb2wubWluVGVtcEspKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNsaWRlclRvUHJlc3NCYXIobW9sOiBNb2xlY3VsZVNwZWMsIHBjdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgcCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcGN0KSkgLyAxMDA7XG4gIGNvbnN0IGxvZ1AgPSBtb2wubWluTG9nUCArIHAgKiAobW9sLm1heExvZ1AgLSBtb2wubWluTG9nUCk7XG4gIHJldHVybiBNYXRoLnBvdygxMCwgbG9nUCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRQcmVzc3VyZShiYXI6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChiYXIgPj0gMV8wMDBfMDAwKSByZXR1cm4gYCR7KGJhciAvIDFfMDAwXzAwMCkudG9GaXhlZCgxKX1NIGJhcmA7XG4gIGlmIChiYXIgPj0gMV8wMDApIHJldHVybiBgJHsoYmFyIC8gMV8wMDApLnRvRml4ZWQoMSl9ayBiYXJgO1xuICBpZiAoYmFyID49IDEwKSByZXR1cm4gYCR7YmFyLnRvRml4ZWQoMCl9IGJhcmA7XG4gIGlmIChiYXIgPj0gMC4xKSByZXR1cm4gYCR7YmFyLnRvRml4ZWQoMSl9IGJhcmA7XG4gIGlmIChiYXIgPj0gMC4wMSkgcmV0dXJuIGAke2Jhci50b0ZpeGVkKDIpfSBiYXJgO1xuICByZXR1cm4gYCR7YmFyLnRvRml4ZWQoMyl9IGJhcmA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRUZW1wKGtlbHZpbjogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgYyA9IE1hdGgucm91bmQoa2VsdmluIC0gMjczLjE1KTtcbiAgcmV0dXJuIGAke2tlbHZpbn0gSyAoJHtjID49IDAgPyAnKycgOiAnJ30ke2N9XHUwMEIwQylgO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBNb2xlY3VsZVNwZWMsIFBoYXNlWm9uZSwgV29ybGRTcGVjIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIERpYWdyYW1SZW5kZXJTdGF0ZSB7XG4gIG1vbGVjdWxlOiBNb2xlY3VsZVNwZWMgfCBudWxsO1xuICB3b3JsZDogV29ybGRTcGVjO1xuICB0ZW1wUGN0OiBudW1iZXI7XG4gIHByZXNzUGN0OiBudW1iZXI7XG4gIGlzTW9sZWN1bGVDb3JyZWN0OiBib29sZWFuO1xuICBpc0xvY2tlZEluOiBib29sZWFuO1xuICBzcGlrZUFjdGl2ZTogYm9vbGVhbjtcbiAgdGltZVNlYzogbnVtYmVyO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHdoaWNoIHBoYXNlIHpvbmUgKFNPTElELCBMSVFVSUQsIEdBUywgU1VQRVJDUklUSUNBTCkgYSBub3JtYWxpemVkXG4gKiAodGVtcFBjdCwgcHJlc3NQY3QpIHBvaW50IFswLi4xMDBdIG9jY3VwaWVzIG9uIHRoZSBtb2xlY3VsZSdzIHBoYXNlIGRpYWdyYW0uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRQaGFzZVpvbmUoXG4gIG1vbDogTW9sZWN1bGVTcGVjLFxuICB0ZW1wUGN0OiBudW1iZXIsXG4gIHByZXNzUGN0OiBudW1iZXJcbik6IFBoYXNlWm9uZSB7XG4gIGNvbnN0IHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0ZW1wUGN0IC8gMTAwKSk7XG4gIGNvbnN0IHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwcmVzc1BjdCAvIDEwMCkpO1xuXG4gIGNvbnN0IHR4ID0gbW9sLnRyaXBsZVg7XG4gIGNvbnN0IHR5ID0gbW9sLnRyaXBsZVk7XG4gIGNvbnN0IGN4ID0gbW9sLmNyaXRpY2FsWDtcbiAgY29uc3QgY3kgPSBtb2wuY3JpdGljYWxZO1xuXG4gIC8vIFN1cGVyY3JpdGljYWwgcmVnaW9uOiBhYm92ZSBib3RoIGNyaXRpY2FsIFQgYW5kIGNyaXRpY2FsIFBcbiAgaWYgKHggPj0gY3ggJiYgeSA+PSBjeSkge1xuICAgIHJldHVybiAnU1VQRVJDUklUSUNBTCc7XG4gIH1cblxuICAvLyBCZWxvdyB0cmlwbGUtcG9pbnQgcHJlc3N1cmU6IHN1YmxpbWF0aW9uIGN1cnZlIHNlcGFyYXRlcyBTT0xJRCAobGVmdCkgYW5kIEdBUyAocmlnaHQpXG4gIGlmICh5IDwgdHkpIHtcbiAgICAvLyBTdWJsaW1hdGlvbiBjdXJ2ZSBydW5zIGZyb20gKDAsIDAuMDQpIHRvICh0eCwgdHkpXG4gICAgY29uc3QgdE5vcm0gPSB0eSA+IDAuMDQgPyAoeSAtIDAuMDQpIC8gKHR5IC0gMC4wNCkgOiAxO1xuICAgIGNvbnN0IHN1YlggPSBNYXRoLm1heCgwLCB0eCAqIE1hdGgucG93KE1hdGgubWF4KDAsIHROb3JtKSwgMC43MikpO1xuICAgIHJldHVybiB4IDw9IHN1YlggPyAnU09MSUQnIDogJ0dBUyc7XG4gIH1cblxuICAvLyBBYm92ZSB0cmlwbGUtcG9pbnQgcHJlc3N1cmU6IG1lbHRpbmcgbGluZSBzZXBhcmF0ZXMgU09MSUQgKGxlZnQpIGZyb20gTElRVUlEL0dBU1xuICBjb25zdCBtZWx0WCA9IHR4ICsgbW9sLm1lbHRUaWx0ICogKCh5IC0gdHkpIC8gTWF0aC5tYXgoMC4wMSwgMSAtIHR5KSk7XG4gIGlmICh4IDw9IG1lbHRYKSB7XG4gICAgcmV0dXJuICdTT0xJRCc7XG4gIH1cblxuICAvLyBSaWdodCBvZiBtZWx0aW5nIGxpbmUsIGJlbG93IGNyaXRpY2FsIHBvaW50OiB2YXBvcml6YXRpb24gY3VydmUgc2VwYXJhdGVzIExJUVVJRCAoYWJvdmUpIGFuZCBHQVMgKGJlbG93KVxuICBpZiAoeCA8IGN4KSB7XG4gICAgY29uc3QgdSA9ICh4IC0gdHgpIC8gTWF0aC5tYXgoMC4wMSwgY3ggLSB0eCk7XG4gICAgY29uc3QgdmFwWSA9IHR5ICsgKGN5IC0gdHkpICogTWF0aC5wb3coTWF0aC5tYXgoMCwgdSksIDEuMzUpO1xuICAgIHJldHVybiB5ID49IHZhcFkgPyAnTElRVUlEJyA6ICdHQVMnO1xuICB9XG5cbiAgLy8gUmlnaHQgb2YgY3JpdGljYWwgVCBhbmQgYmVsb3cgY3JpdGljYWwgUCA9PiBHQVNcbiAgcmV0dXJuICdHQVMnO1xufVxuXG5leHBvcnQgY2xhc3MgUGhhc2VEaWFncmFtUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIG9uSW50ZXJhY3Q6IChwcmVzc1BjdDogbnVtYmVyLCB0ZW1wUGN0OiBudW1iZXIpID0+IHZvaWQ7XG5cbiAgLy8gUGxvdCBwYWRkaW5nIGluc2lkZSBjYW52YXMgQ1NTIHBpeGVsc1xuICBwcml2YXRlIHJlYWRvbmx5IHBhZEwgPSAzNjtcbiAgcHJpdmF0ZSByZWFkb25seSBwYWRSID0gMTQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGFkVCA9IDE0O1xuICBwcml2YXRlIHJlYWRvbmx5IHBhZEIgPSAyNjtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICAgIG9uSW50ZXJhY3Q6IChwcmVzc1BjdDogbnVtYmVyLCB0ZW1wUGN0OiBudW1iZXIpID0+IHZvaWRcbiAgKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3IgcGhhc2UgZGlhZ3JhbScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMub25JbnRlcmFjdCA9IG9uSW50ZXJhY3Q7XG5cbiAgICB0aGlzLmJpbmRQb2ludGVyKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFBvaW50ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgdXBkYXRlRnJvbUV2ZW50ID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG4gICAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDEwLCByZWN0LndpZHRoIC0gdGhpcy5wYWRMIC0gdGhpcy5wYWRSKTtcbiAgICAgIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoMTAsIHJlY3QuaGVpZ2h0IC0gdGhpcy5wYWRUIC0gdGhpcy5wYWRCKTtcbiAgICAgIGNvbnN0IGxvY2FsWCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdCAtIHRoaXMucGFkTDtcbiAgICAgIGNvbnN0IGxvY2FsWSA9IGUuY2xpZW50WSAtIHJlY3QudG9wIC0gdGhpcy5wYWRUO1xuICAgICAgY29uc3QgdGVtcFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKGxvY2FsWCAvIHBsb3RXKSAqIDEwMCkpO1xuICAgICAgY29uc3QgcHJlc3NQY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICgxIC0gbG9jYWxZIC8gcGxvdEgpICogMTAwKSk7XG4gICAgICB0aGlzLm9uSW50ZXJhY3QoXG4gICAgICAgIE1hdGgucm91bmQocHJlc3NQY3QgKiAyKSAvIDIsXG4gICAgICAgIE1hdGgucm91bmQodGVtcFBjdCAqIDIpIC8gMlxuICAgICAgKTtcbiAgICB9O1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlPy4oZS5wb2ludGVySWQpO1xuICAgICAgdXBkYXRlRnJvbUV2ZW50KGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcpIHJldHVybjtcbiAgICAgIHVwZGF0ZUZyb21FdmVudChlKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyMDAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxMDAsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQpKTtcbiAgICBpZiAoXG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCAhPT0gTWF0aC5mbG9vcih3ICogZHByKSB8fFxuICAgICAgdGhpcy5jYW52YXMuaGVpZ2h0ICE9PSBNYXRoLmZsb29yKGggKiBkcHIpXG4gICAgKSB7XG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodyAqIGRwcik7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKGggKiBkcHIpO1xuICAgIH1cbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogRGlhZ3JhbVJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgVyA9IE1hdGgubWF4KDIwMCwgcmVjdC53aWR0aCk7XG4gICAgY29uc3QgSCA9IE1hdGgubWF4KDEwMCwgcmVjdC5oZWlnaHQpO1xuICAgIGNvbnN0IHBMID0gdGhpcy5wYWRMO1xuICAgIGNvbnN0IHBSID0gdGhpcy5wYWRSO1xuICAgIGNvbnN0IHBUID0gdGhpcy5wYWRUO1xuICAgIGNvbnN0IHBCID0gdGhpcy5wYWRCO1xuICAgIGNvbnN0IHBsb3RXID0gVyAtIHBMIC0gcFI7XG4gICAgY29uc3QgcGxvdEggPSBIIC0gcFQgLSBwQjtcblxuICAgIGNvbnN0IHRvWCA9IChub3JtWDogbnVtYmVyKSA9PiBwTCArIG5vcm1YICogcGxvdFc7XG4gICAgY29uc3QgdG9ZID0gKG5vcm1ZOiBudW1iZXIpID0+IHBUICsgKDEgLSBub3JtWSkgKiBwbG90SDtcblxuICAgIC8vIEJhY2tncm91bmQgZmlsbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MTAyMic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuXG4gICAgLy8gSWYgbm8gbW9sZWN1bGUgc2VsZWN0ZWQgeWV0LCBwcm9tcHQgY2xlYW5seVxuICAgIGlmICghc3RhdGUubW9sZWN1bGUpIHtcbiAgICAgIHRoaXMuZHJhd0dyaWRBbmRBeGVzKGN0eCwgcEwsIHBULCBwbG90VywgcGxvdEgsIFcsIEgsIG51bGwpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0LCAzMCwgNjIsIDAuODUpJztcbiAgICAgIGN0eC5maWxsUmVjdChwTCArIDE2LCBwVCArIHBsb3RIICogMC4zNCwgcGxvdFcgLSAzMiwgcGxvdEggKiAwLjMyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC41KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LnN0cm9rZVJlY3QocEwgKyAxNiwgcFQgKyBwbG90SCAqIDAuMzQsIHBsb3RXIC0gMzIsIHBsb3RIICogMC4zMik7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChcbiAgICAgICAgJ1NURVAgMTogUElDSyBBIFJBSU4gTU9MRUNVTEUgQUJPVkUnLFxuICAgICAgICBwTCArIHBsb3RXIC8gMixcbiAgICAgICAgcFQgKyBwbG90SCAqIDAuNVxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtb2wgPSBzdGF0ZS5tb2xlY3VsZTtcbiAgICBjb25zdCB0eCA9IG1vbC50cmlwbGVYO1xuICAgIGNvbnN0IHR5ID0gbW9sLnRyaXBsZVk7XG4gICAgY29uc3QgY3ggPSBtb2wuY3JpdGljYWxYO1xuICAgIGNvbnN0IGN5ID0gbW9sLmNyaXRpY2FsWTtcbiAgICBjb25zdCBtZWx0VG9wWCA9IE1hdGgubWF4KDAuMDUsIE1hdGgubWluKDAuOTUsIHR4ICsgbW9sLm1lbHRUaWx0KSk7XG5cbiAgICAvLyBDbGlwIHRvIHBsb3QgYXJlYSBmb3IgcGhhc2UgcmVnaW9uc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yZWN0KHBMLCBwVCwgcGxvdFcsIHBsb3RIKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gMS4gR0FTIGJhc2UgZmlsbCAod2FybSBhbWJlci1jb3JhbClcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ5LCAxMTUsIDIyLCAwLjIwKSc7XG4gICAgY3R4LmZpbGxSZWN0KHBMLCBwVCwgcGxvdFcsIHBsb3RIKTtcblxuICAgIC8vIDIuIFNPTElEIHJlZ2lvbiAoY29vbCBpY3kgc2FwcGhpcmUpXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odG9YKDApLCB0b1koMSkpO1xuICAgIGN0eC5saW5lVG8odG9YKG1lbHRUb3BYKSwgdG9ZKDEpKTtcbiAgICBjdHgubGluZVRvKHRvWCh0eCksIHRvWSh0eSkpO1xuICAgIC8vIFN1YmxpbWF0aW9uIGN1cnZlIGRvd24gdG8gKDAsIDAuMDQpXG4gICAgZm9yIChsZXQgaSA9IDEwOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZiA9IGkgLyAxMDtcbiAgICAgIGNvbnN0IHN5ID0gMC4wNCArIGYgKiAodHkgLSAwLjA0KTtcbiAgICAgIGNvbnN0IHN4ID0gdHggKiBNYXRoLnBvdyhmLCAwLjcyKTtcbiAgICAgIGN0eC5saW5lVG8odG9YKHN4KSwgdG9ZKHN5KSk7XG4gICAgfVxuICAgIGN0eC5saW5lVG8odG9YKDApLCB0b1koMCkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjI4KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIDMuIExJUVVJRCByZWdpb24gKHZpYnJhbnQgZW1lcmFsZC10ZWFsKVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRvWChtZWx0VG9wWCksIHRvWSgxKSk7XG4gICAgY3R4LmxpbmVUbyh0b1goY3gpLCB0b1koMSkpO1xuICAgIGN0eC5saW5lVG8odG9YKGN4KSwgdG9ZKGN5KSk7XG4gICAgZm9yIChsZXQgaSA9IDEyOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdSA9IGkgLyAxMjtcbiAgICAgIGNvbnN0IHZ4ID0gdHggKyB1ICogKGN4IC0gdHgpO1xuICAgICAgY29uc3QgdnkgPSB0eSArIChjeSAtIHR5KSAqIE1hdGgucG93KHUsIDEuMzUpO1xuICAgICAgY3R4LmxpbmVUbyh0b1godngpLCB0b1kodnkpKTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0NSwgMjEyLCAxOTEsIDAuMjgpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gNC4gU1VQRVJDUklUSUNBTCByZWdpb24gKGVsZWN0cmljIHZpb2xldClcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTkyLCAxMzIsIDI1MiwgMC4yNSknO1xuICAgIGN0eC5maWxsUmVjdCh0b1goY3gpLCB0b1koMSksIHRvWCgxKSAtIHRvWChjeCksIHRvWShjeSkgLSB0b1koMSkpO1xuXG4gICAgLy8gU3VidGxlIGRhc2hlZCBkaXZpZGVycyBmb3Igc3VwZXJjcml0aWNhbFxuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE5MiwgMTMyLCAyNTIsIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0b1goY3gpLCB0b1koY3kpKTtcbiAgICBjdHgubGluZVRvKHRvWChjeCksIHRvWSgxKSk7XG4gICAgY3R4Lm1vdmVUbyh0b1goY3gpLCB0b1koY3kpKTtcbiAgICBjdHgubGluZVRvKHRvWCgxKSwgdG9ZKGN5KSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBDcmlzcCBwaGFzZSBib3VuZGFyeSBjdXJ2ZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2UyZThmMCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuXG4gICAgLy8gU3VibGltYXRpb24gY3VydmVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTI7IGkrKykge1xuICAgICAgY29uc3QgZiA9IGkgLyAxMjtcbiAgICAgIGNvbnN0IHN5ID0gMC4wNCArIGYgKiAodHkgLSAwLjA0KTtcbiAgICAgIGNvbnN0IHN4ID0gdHggKiBNYXRoLnBvdyhmLCAwLjcyKTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHRvWChzeCksIHRvWShzeSkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHRvWChzeCksIHRvWShzeSkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNZWx0aW5nIGN1cnZlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odG9YKHR4KSwgdG9ZKHR5KSk7XG4gICAgY3R4LmxpbmVUbyh0b1gobWVsdFRvcFgpLCB0b1koMSkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFZhcG9yaXphdGlvbiBjdXJ2ZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAxNDsgaSsrKSB7XG4gICAgICBjb25zdCB1ID0gaSAvIDE0O1xuICAgICAgY29uc3QgdnggPSB0eCArIHUgKiAoY3ggLSB0eCk7XG4gICAgICBjb25zdCB2eSA9IHR5ICsgKGN5IC0gdHkpICogTWF0aC5wb3codSwgMS4zNSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh0b1godngpLCB0b1kodnkpKTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh0b1godngpLCB0b1kodnkpKTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gWm9uZSBMYWJlbHNcbiAgICBjdHguZm9udCA9ICc3MDAgMTAuNXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC45MiknO1xuICAgIGN0eC5maWxsVGV4dCgnU09MSUQnLCB0b1goTWF0aC5tYXgoMC4xLCB0eCAqIDAuNDgpKSwgdG9ZKDAuNjYpKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg5NCwgMjM0LCAyMTIsIDAuOTUpJztcbiAgICBjdHguZmlsbFRleHQoJ0xJUVVJRCcsIHRvWCgodHggKyBjeCkgKiAwLjUpLCB0b1koTWF0aC5taW4oMC44OCwgKHR5ICsgMSkgKiAwLjU4KSkpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1MywgMTg2LCAxMTYsIDAuOTUpJztcbiAgICBjdHguZmlsbFRleHQoJ0dBUycsIHRvWChNYXRoLm1pbigwLjg2LCB0eCArICgxIC0gdHgpICogMC41NikpLCB0b1koTWF0aC5tYXgoMC4xNiwgdHkgKiAwLjc1KSkpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIxNiwgMTgwLCAyNTQsIDAuOSknO1xuICAgIGN0eC5mb250ID0gJzcwMCA5cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxUZXh0KCdTVVBFUicsIHRvWCgoY3ggKyAxKSAqIDAuNSksIHRvWSgoY3kgKyAxKSAqIDAuNSkpO1xuXG4gICAgLy8gVHJpcGxlIFBvaW50ICYgQ3JpdGljYWwgUG9pbnQgZG90c1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModG9YKHR4KSwgdG9ZKHR5KSwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNjMDg0ZmMnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRvWChjeCksIHRvWShjeSksIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gVGFyZ2V0IENvbmRlbnNhdGlvbiBab25lICh3aGVuIGNvcnJlY3QgbW9sZWN1bGUgaXMgc2VsZWN0ZWQpXG4gICAgaWYgKHN0YXRlLmlzTW9sZWN1bGVDb3JyZWN0KSB7XG4gICAgICBjb25zdCB0YXJnZXRYID0gdG9YKHN0YXRlLndvcmxkLnRhcmdldFRlbXBQY3QgLyAxMDApO1xuICAgICAgY29uc3QgdGFyZ2V0WSA9IHRvWShzdGF0ZS53b3JsZC50YXJnZXRQcmVzc1BjdCAvIDEwMCk7XG4gICAgICBjb25zdCByeCA9IChzdGF0ZS53b3JsZC50b2xlcmFuY2VQY3QgLyAxMDApICogcGxvdFc7XG4gICAgICBjb25zdCByeSA9IChzdGF0ZS53b3JsZC50b2xlcmFuY2VQY3QgLyAxMDApICogcGxvdEg7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjA4ICogTWF0aC5zaW4oc3RhdGUudGltZVNlYyAqIDUuMik7XG5cbiAgICAgIC8vIFNvZnQgdGFyZ2V0IGdsb3dcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSh0YXJnZXRYLCB0YXJnZXRZLCByeCAqIHB1bHNlLCByeSAqIHB1bHNlLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUuaXNMb2NrZWRJblxuICAgICAgICA/ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC4zNCknXG4gICAgICAgIDogJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjI0KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdGF0ZS5pc0xvY2tlZEluID8gJyMzNGQzOTknIDogJyNmYmJmMjQnO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCAzXSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBUYXJnZXQgY2FwdGlvblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLmlzTG9ja2VkSW4gPyAnIzZlZTdiNycgOiAnI2ZkZTA0Nyc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgOS41cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoXG4gICAgICAgIHN0YXRlLmlzTG9ja2VkSW4gPyAnTE9DS0VEIScgOiAnVEFSR0VUIFpPTkUnLFxuICAgICAgICB0YXJnZXRYLFxuICAgICAgICBNYXRoLm1heChwVCArIDEwLCB0YXJnZXRZIC0gcnkgLSA3KVxuICAgICAgKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1pc21hdGNoIG92ZXJsYXkgYmFubmVyIGF0IHRvcCBvZiBjaGFydFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyNywgMjksIDI5LCAwLjgyKSc7XG4gICAgICBjdHguZmlsbFJlY3QocEwgKyA2LCBwVCArIDYsIHBsb3RXIC0gMTIsIDIyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc3Ryb2tlUmVjdChwTCArIDYsIHBUICsgNiwgcGxvdFcgLSAxMiwgMjIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmVjZGQzJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMC41cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoXG4gICAgICAgIGAke21vbC5uYW1lLnRvVXBwZXJDYXNlKCl9IERPRVMgTk9UIFJBSU4gT04gJHtzdGF0ZS53b3JsZC5uYW1lfSBcdTIwMTQgVFJZIEFOT1RIRVIgTU9MRUNVTEUhYCxcbiAgICAgICAgcEwgKyBwbG90VyAvIDIsXG4gICAgICAgIHBUICsgMTdcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gUGxheWVyIExpdmUgV2VhdGhlciBQcm9iZSBDcm9zc2hhaXJcbiAgICBjb25zdCBwcm9iZVggPSB0b1goc3RhdGUudGVtcFBjdCAvIDEwMCk7XG4gICAgY29uc3QgcHJvYmVZID0gdG9ZKHN0YXRlLnByZXNzUGN0IC8gMTAwKTtcblxuICAgIC8vIENyb3NzaGFpciBndWlkZSBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLnNwaWtlQWN0aXZlXG4gICAgICA/ICdyZ2JhKDIzOSwgNjgsIDY4LCAwLjcpJ1xuICAgICAgOiBzdGF0ZS5pc0xvY2tlZEluXG4gICAgICAgID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjY1KSdcbiAgICAgICAgOiAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocHJvYmVYLCBwVCk7XG4gICAgY3R4LmxpbmVUbyhwcm9iZVgsIHBUICsgcGxvdEgpO1xuICAgIGN0eC5tb3ZlVG8ocEwsIHByb2JlWSk7XG4gICAgY3R4LmxpbmVUbyhwTCArIHBsb3RXLCBwcm9iZVkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFByb2JlIGRvdFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHByb2JlWCwgcHJvYmVZLCA2LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUuc3Bpa2VBY3RpdmVcbiAgICAgID8gJyNlZjQ0NDQnXG4gICAgICA6IHN0YXRlLmlzTG9ja2VkSW5cbiAgICAgICAgPyAnIzM0ZDM5OSdcbiAgICAgICAgOiAnI2ZmZmZmZic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMDcxMTI0JztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQXhlcyAmIFRpY2tzXG4gICAgdGhpcy5kcmF3R3JpZEFuZEF4ZXMoY3R4LCBwTCwgcFQsIHBsb3RXLCBwbG90SCwgVywgSCwgbW9sKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dyaWRBbmRBeGVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHBMOiBudW1iZXIsXG4gICAgcFQ6IG51bWJlcixcbiAgICBwbG90VzogbnVtYmVyLFxuICAgIHBsb3RIOiBudW1iZXIsXG4gICAgVzogbnVtYmVyLFxuICAgIEg6IG51bWJlcixcbiAgICBtb2w6IE1vbGVjdWxlU3BlYyB8IG51bGxcbiAgKTogdm9pZCB7XG4gICAgLy8gQm9yZGVyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZVJlY3QocEwsIHBULCBwbG90VywgcGxvdEgpO1xuXG4gICAgLy8gQXhpcyBsYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ2JvdHRvbSc7XG4gICAgY3R4LmZpbGxUZXh0KCdURU1QRVJBVFVSRSAoSykgXHUyMTkyJywgcEwgKyBwbG90VyAvIDIsIEggLSAzKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSgxMiwgcFQgKyBwbG90SCAvIDIpO1xuICAgIGN0eC5yb3RhdGUoLU1hdGguUEkgLyAyKTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dCgnUFJFU1NVUkUgKGJhcikgXHUyMTkyJywgMCwgMCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGlmIChtb2wpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2NiZDVlMSc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgOS41cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke21vbC5taW5UZW1wS31LYCwgcEwgKyAyLCBIIC0gMyk7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgIGN0eC5maWxsVGV4dChgJHttb2wubWF4VGVtcEt9S2AsIFcgLSB0aGlzLnBhZFIsIEggLSAzKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIENPTkNFUFRfQ0FSRFMsXG4gIGZvcm1hdFByZXNzdXJlLFxuICBmb3JtYXRUZW1wLFxuICBHTE9TU0FSWV9FTlRSSUVTLFxuICBNT0xFQ1VMRV9PUkRFUixcbiAgTU9MRUNVTEVTLFxuICBzbGlkZXJUb1ByZXNzQmFyLFxuICBzbGlkZXJUb1RlbXBLLFxuICBXT1JMRFNcbn0gZnJvbSAnLi4vZGF0YS9zb2xhckRhdGEnO1xuaW1wb3J0IHsgV2VhdGhlclJhZGFyU2NlbmUgfSBmcm9tICcuLi9zY2VuZXMvV2VhdGhlclJhZGFyU2NlbmUnO1xuaW1wb3J0IHtcbiAgR2FtZUhhbmRsZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIEhvc3RFeHByZXNzaW9uLFxuICBNb2xlY3VsZUlkLFxuICBTYXZlRGF0YSxcbiAgV29ybGRTcGVjXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGdldFBoYXNlWm9uZSwgUGhhc2VEaWFncmFtUmVuZGVyZXIgfSBmcm9tICcuL3BoYXNlRGlhZ3JhbSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3BsYW5ldGFyeV93ZWF0aGVyX2Rlc2tfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIHVubG9ja2VkV29ybGRzOiAxLFxuICBjb21wbGV0ZWRTaGlmdHM6IDAsXG4gIHNlZW5Db25jZXB0czogW11cbn07XG5cbmV4cG9ydCBjbGFzcyBHYW1lQ29udHJvbGxlciB7XG4gIHByaXZhdGUgcmFkYXJTY2VuZTogV2VhdGhlclJhZGFyU2NlbmU7XG4gIHByaXZhdGUgZGlhZ3JhbTogUGhhc2VEaWFncmFtUmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC42OCxcbiAgICBtdXRlU3RvcmFnZUtleTogJ3B3ZF9tdXRlZF92MScsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NVxuICB9KTtcblxuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHByaXZhdGUgYXVkaW9Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdWRpb1N0YXJ0ZWQgPSBmYWxzZTtcblxuICAvLyBDb3JlIGdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgd29ybGRJbmRleCA9IDA7XG4gIHByaXZhdGUgc2VsZWN0ZWRNb2xlY3VsZTogTW9sZWN1bGVJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRlbXBQY3QgPSA1MDtcbiAgcHJpdmF0ZSBwcmVzc1BjdCA9IDUwO1xuICBwcml2YXRlIHRpbWVSZW1haW5pbmcgPSA0NTtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSBmb3JlY2FzdHNDb3JyZWN0ID0gMDtcbiAgcHJpdmF0ZSBmb3JlY2FzdHNBdHRlbXB0ZWQgPSAwO1xuXG4gIC8vIFR1dG9yaWFsIHN0YXRlIChzdGVwcyAxLi40IG9uIEVhcnRoKVxuICBwcml2YXRlIHR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcblxuICAvLyBQcmVzc3VyZSBzcGlrZSBzY2hlZHVsaW5nXG4gIHByaXZhdGUgc3Bpa2VzUmVtYWluaW5nID0gMDtcbiAgcHJpdmF0ZSBuZXh0U3Bpa2VBdCA9IDA7XG4gIHByaXZhdGUgc3Bpa2VBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzcGlrZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzcGlrZURyaWZ0RGlyID0gMTtcblxuICAvLyBVSSBtb2RhbCAvIHRvYXN0IHN0YXRlXG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgd2FpdGluZ0Zvck5leHRXb3JsZCA9IGZhbHNlO1xuICBwcml2YXRlIHdhc0xvY2tlZEluID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGVsQ29uY2VwdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1vdmVybGF5JykhO1xuICBwcml2YXRlIGVsR2xvc3NhcnlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZWxTdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZWxSZXN1bHRUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdG9hc3QnKSE7XG4gIHByaXZhdGUgZWxUdXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgZWxTcGlrZUFsZXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwaWtlLWFsZXJ0JykhO1xuXG4gIHByaXZhdGUgZWxIdWRXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd29ybGQnKSE7XG4gIHByaXZhdGUgZWxIdWRUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXInKSE7XG4gIHByaXZhdGUgZWxIdWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgZWxIdWRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpITtcblxuICBwcml2YXRlIGVsV29ybGROYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvcmxkLW5hbWUnKSE7XG4gIHByaXZhdGUgZWxXb3JsZFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JsZC10YWcnKSE7XG4gIHByaXZhdGUgZWxXb3JsZFBoZW5vbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JsZC1waGVub21lbm9uJykhO1xuICBwcml2YXRlIGVsVGVsZVByZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtcHJlc3N1cmUnKSE7XG4gIHByaXZhdGUgZWxUZWxlVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLXRlbXAnKSE7XG4gIHByaXZhdGUgZWxIb3N0VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdob3N0LXRleHQnKSE7XG4gIHByaXZhdGUgZWxIb3N0U3ByaXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hvc3Qtc3ByaXRlJykhO1xuICBwcml2YXRlIGVsVGlja2VyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWNrZXItdGV4dCcpITtcblxuICBwcml2YXRlIGVsTW9sZWN1bGVHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vbGVjdWxlLWdyaWQnKSE7XG4gIHByaXZhdGUgZWxTdGF0dXNNb2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdHVzLW1vbGVjdWxlJykhO1xuICBwcml2YXRlIGVsU3RhdHVzUGhhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdHVzLXBoYXNlJykhO1xuICBwcml2YXRlIGVsU3RhdHVzTG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtbG9jaycpITtcbiAgcHJpdmF0ZSBlbERpYWdyYW1IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWdyYW0taGludCcpITtcblxuICBwcml2YXRlIGVsU2xpZGVyUHJlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXByZXNzdXJlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNsaWRlclRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXRlbXAnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGVsVmFsUHJlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXByZXNzdXJlJykhO1xuICBwcml2YXRlIGVsVmFsVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdGVtcCcpITtcbiAgcHJpdmF0ZSBlbENhcmRQcmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXByZXNzdXJlJykhO1xuICBwcml2YXRlIGVsQ2FyZFRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC10ZW1wJykhO1xuXG4gIHByaXZhdGUgZWxCcm9hZGNhc3RCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnJvYWRjYXN0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsTXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWxTZWNNb2xlY3VsZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VjLW1vbGVjdWxlcycpITtcbiAgcHJpdmF0ZSBlbFNlY0RpYWdyYW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VjLWRpYWdyYW0nKSE7XG4gIHByaXZhdGUgZWxTZWNHYXVnZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VjLWdhdWdlcycpITtcblxuICBwcml2YXRlIG1vbEJ1dHRvbnM6IE1hcDxNb2xlY3VsZUlkLCBIVE1MQnV0dG9uRWxlbWVudD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RGcmFtZU1zID0gMDtcblxuICBjb25zdHJ1Y3RvcihyYWRhclNjZW5lOiBXZWF0aGVyUmFkYXJTY2VuZSkge1xuICAgIHRoaXMucmFkYXJTY2VuZSA9IHJhZGFyU2NlbmU7XG5cbiAgICBjb25zdCBwaGFzZUNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmRpYWdyYW0gPSBuZXcgUGhhc2VEaWFncmFtUmVuZGVyZXIocGhhc2VDYW52YXMsIChwLCB0KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsT3BlbiB8fCB0aGlzLndhaXRpbmdGb3JOZXh0V29ybGQpIHJldHVybjtcbiAgICAgIHRoaXMuc2V0R2F1Z2VzKHAsIHQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCdzY3JlZW4tdGl0bGUnKTtcbiAgICB0aGlzLmJ1aWxkTW9sZWN1bGVCdXR0b25zKCk7XG4gICAgdGhpcy5idWlsZEdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kVUlFdmVudHMoKTtcbiAgICB0aGlzLmxvYWRQZXJzaXN0ZW5jZSgpO1xuICAgIHRoaXMucHJlbG9hZEF1ZGlvKCk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBsb2FkUGVyc2lzdGVuY2UoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgICB0aGlzLnNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUsIC4uLmxvYWRlZCB9O1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwZXJzaXN0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZURhdGEpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIHN0b3JhZ2UgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkQXVkaW8oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpb1xuICAgICAgLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vd2VhdGhlcl9kZXNrX2JnbS5tcDMnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgICAgICBzZWxlY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X3NlbGVjdC53YXYnLFxuICAgICAgICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsXG4gICAgICAgIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICAgICAgICBzcGlrZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3Bpa2Uud2F2JyxcbiAgICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgICAgICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9sb2NrLndhdidcbiAgICAgIH0pXG4gICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW9Mb2FkZWQgPSB0cnVlO1xuICAgICAgICBpZiAodGhpcy5hdWRpb1N0YXJ0ZWQgJiYgIXRoaXMuYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAvLyBhdWRpbyBvcHRpb25hbCBmYWxsYmFja1xuICAgICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZUF1ZGlvVW5sb2NrZWQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYXVkaW9TdGFydGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvU3RhcnRlZCA9IHRydWU7XG4gICAgICBpZiAodGhpcy5hdWRpb0xvYWRlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA1MDAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsTXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCc7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTW9sZWN1bGVCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMuZWxNb2xlY3VsZUdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBNT0xFQ1VMRV9PUkRFUikge1xuICAgICAgY29uc3QgbSA9IE1PTEVDVUxFU1tpZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ21vbC1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQubW9sID0gaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwibW9sLWZvcm11bGFcIj4ke20uZm9ybXVsYX08L3NwYW4+PHNwYW4gY2xhc3M9XCJtb2wtbmFtZVwiPiR7bS5zaG9ydE5hbWV9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgICB0aGlzLnNlbGVjdE1vbGVjdWxlKGlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbE1vbGVjdWxlR3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5tb2xCdXR0b25zLnNldChpZCwgYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgY29uc3QgbGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICAgIGxpc3QuaW5uZXJIVE1MID0gR0xPU1NBUllfRU5UUklFUy5tYXAoXG4gICAgICAoZykgPT4gYDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+PHN0cm9uZz4ke2cudGVybX08L3N0cm9uZz48cD4ke2cuZGVmfTwvcD48L2Rpdj5gXG4gICAgKS5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFVJRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFRpdGxlIHNjcmVlbiBTdGFydCBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1zaGlmdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtc2tpcC10dXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCh0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIFNsaWRlcnNcbiAgICB0aGlzLmVsU2xpZGVyUHJlc3MuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgIHRoaXMuc2V0R2F1Z2VzKHBhcnNlRmxvYXQodGhpcy5lbFNsaWRlclByZXNzLnZhbHVlKSwgdGhpcy50ZW1wUGN0KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxTbGlkZXJUZW1wLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLnNldEdhdWdlcyh0aGlzLnByZXNzUGN0LCBwYXJzZUZsb2F0KHRoaXMuZWxTbGlkZXJUZW1wLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICAvLyBCcm9hZGNhc3QgRm9yZWNhc3QgYnV0dG9uXG4gICAgdGhpcy5lbEJyb2FkY2FzdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgdGhpcy5zdWJtaXRGb3JlY2FzdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVHV0b3JpYWwgc2tpcFxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc2tpcC1idG4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMuZWxUdXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTtcbiAgICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDb25jZXB0IG1vZGFsIE9LXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmRpc21pc3NNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gTmV4dCB3b3JsZCBidXR0b24gb24gcmVzdWx0IHRvYXN0XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXdvcmxkJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm5leHRXb3JsZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvc3Nhcnkgb3Blbi9jbG9zZVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICAgIHRoaXMuZWxHbG9zc2FyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVsR2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSAhdGhpcy5lbENvbmNlcHRPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIHRvZ2dsZVxuICAgIHRoaXMuZWxNdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIGlmICghdGhpcy5hdWRpby5pc011dGVkKCkgJiYgdGhpcy5hdWRpb0xvYWRlZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDMwMCB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBQbGF5IGFnYWluIGJ1dHRvblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoZmFsc2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5tb2RhbE9wZW4gJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFc2NhcGUnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZGlzbWlzc01vZGFsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLndhaXRpbmdGb3JOZXh0V29ybGQgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5uZXh0V29ybGQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNicpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gcGFyc2VJbnQoZS5rZXksIDEwKSAtIDE7XG4gICAgICAgIGlmIChNT0xFQ1VMRV9PUkRFUltpZHhdKSB7XG4gICAgICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RNb2xlY3VsZShNT0xFQ1VMRV9PUkRFUltpZHhdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZXRHYXVnZXMoTWF0aC5taW4oMTAwLCB0aGlzLnByZXNzUGN0ICsgMi41KSwgdGhpcy50ZW1wUGN0KTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZXRHYXVnZXMoTWF0aC5tYXgoMCwgdGhpcy5wcmVzc1BjdCAtIDIuNSksIHRoaXMudGVtcFBjdCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNldEdhdWdlcyh0aGlzLnByZXNzUGN0LCBNYXRoLm1pbigxMDAsIHRoaXMudGVtcFBjdCArIDIuNSkpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNldEdhdWdlcyh0aGlzLnByZXNzUGN0LCBNYXRoLm1heCgwLCB0aGlzLnRlbXBQY3QgLSAyLjUpKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3VibWl0Rm9yZWNhc3QoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlLWFsaWduIFBoYXNlciByYWRhciBnbG9iZSBvbiB3aW5kb3cgcmVzaXplXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHRoaXMucmFkYXJTY2VuZS51cGRhdGVMYXlvdXQoKTtcbiAgICAgIHRoaXMuZGlhZ3JhbS5yZXNpemUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNoaWZ0KHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLmZvcmVjYXN0c0NvcnJlY3QgPSAwO1xuICAgIHRoaXMuZm9yZWNhc3RzQXR0ZW1wdGVkID0gMDtcbiAgICB0aGlzLndvcmxkSW5kZXggPSAwO1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSAhc2tpcFR1dG9yaWFsO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gc2tpcFR1dG9yaWFsID8gMCA6IDE7XG5cbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgnc2NyZWVuLXRpdGxlJyk7XG4gICAgdGhpcy5lbFN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxSZXN1bHRUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB0aGlzLmVsR2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxDb25jZXB0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMud2FpdGluZ0Zvck5leHRXb3JsZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5sb2FkV29ybGQoMCwgIXNraXBUdXRvcmlhbCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMucmFkYXJTY2VuZS51cGRhdGVMYXlvdXQoKSk7XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50V29ybGQoKTogV29ybGRTcGVjIHtcbiAgICByZXR1cm4gV09STERTW3RoaXMud29ybGRJbmRleF0gfHwgV09STERTWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkV29ybGQoaW5kZXg6IG51bWJlciwgc2hvd0luaXRpYWxDb25jZXB0ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMud29ybGRJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IHdvcmxkID0gdGhpcy5jdXJyZW50V29ybGQ7XG5cbiAgICB0aGlzLnNlbGVjdGVkTW9sZWN1bGUgPSBudWxsO1xuICAgIHRoaXMudGVtcFBjdCA9IHdvcmxkLnN0YXJ0VGVtcFBjdDtcbiAgICB0aGlzLnByZXNzUGN0ID0gd29ybGQuc3RhcnRQcmVzc1BjdDtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSB3b3JsZC5kZWFkbGluZVNlYztcbiAgICB0aGlzLndhaXRpbmdGb3JOZXh0V29ybGQgPSBmYWxzZTtcbiAgICB0aGlzLndhc0xvY2tlZEluID0gZmFsc2U7XG5cbiAgICAvLyBTY2hlZHVsZSBzdWRkZW4gcHJlc3N1cmUgc3Bpa2VzXG4gICAgdGhpcy5zcGlrZXNSZW1haW5pbmcgPSB0aGlzLnR1dG9yaWFsQWN0aXZlID8gMCA6IHdvcmxkLnNwaWtlQ291bnQ7XG4gICAgdGhpcy5zcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3Bpa2VUaW1lciA9IDA7XG4gICAgdGhpcy5uZXh0U3Bpa2VBdCA9XG4gICAgICB0aGlzLnNwaWtlc1JlbWFpbmluZyA+IDAgPyBNYXRoLm1heCg4LCB3b3JsZC5kZWFkbGluZVNlYyAqIDAuMjUpIDogOTk5OTtcblxuICAgIHRoaXMuZWxTcGlrZUFsZXJ0LmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIHRoaXMuZWxDYXJkUHJlc3MuY2xhc3NMaXN0LnJlbW92ZSgnc3Bpa2UtYWN0aXZlJyk7XG4gICAgdGhpcy5lbFJlc3VsdFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuXG4gICAgdGhpcy5yYWRhclNjZW5lLnNldFdvcmxkKHdvcmxkKTtcbiAgICB0aGlzLnNldEhvc3RFeHByZXNzaW9uKDEpO1xuICAgIHRoaXMuZWxIb3N0VGV4dC50ZXh0Q29udGVudCA9IHdvcmxkLmhvc3RDbHVlO1xuICAgIHRoaXMuZWxUaWNrZXJUZXh0LnRleHRDb250ZW50ID0gd29ybGQudGlja2VyTGluZTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIGluZGV4ID09PSAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsVUkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbFR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy5jbGVhclR1dG9yaWFsSGlnaGxpZ2h0cygpO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgSy0xMiBleHBsYW5hdGlvbiBkaWFsb2d1ZSBhdXRvbWF0aWNhbGx5IGZvciBuZXcgd29ybGQgY29uY2VwdHNcbiAgICBpZiAoc2hvd0luaXRpYWxDb25jZXB0ICYmIHdvcmxkLmNvbmNlcHRDYXJkSWQpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTW3dvcmxkLmNvbmNlcHRDYXJkSWRdO1xuICAgICAgaWYgKGNhcmQpIHtcbiAgICAgICAgdGhpcy5vcGVuQ29uY2VwdENhcmQoY2FyZC5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvbmNlcHRDYXJkKGNhcmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IENPTkNFUFRfQ0FSRFNbY2FyZElkXTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYmFkZ2UnKSEudGV4dENvbnRlbnQgPSBjYXJkLmJhZGdlO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhLnRleHRDb250ZW50ID0gY2FyZC5ib2R5O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXZvY2FiJykhLnRleHRDb250ZW50ID0gY2FyZC52b2NhYjtcbiAgICBjb25zdCBzcHIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ob3N0LXNwcml0ZScpITtcbiAgICBzcHIuc3R5bGUuYmFja2dyb3VuZFBvc2l0aW9uID0gYCR7KGNhcmQuZXhwcmVzc2lvbiAvIDMpICogMTAwfSUgMGA7XG4gICAgdGhpcy5lbENvbmNlcHRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjYXJkSWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5wdXNoKGNhcmRJZCk7XG4gICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc01vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZWxDb25jZXB0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsR2xvc3NhcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RNb2xlY3VsZShpZDogTW9sZWN1bGVJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMud2FpdGluZ0Zvck5leHRXb3JsZCkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRNb2xlY3VsZSA9IGlkO1xuICAgIGNvbnN0IGlzUmlnaHQgPSBpZCA9PT0gdGhpcy5jdXJyZW50V29ybGQubW9sZWN1bGVJZDtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeChpc1JpZ2h0ID8gJ3NlbGVjdCcgOiAnY2xpY2snKTtcblxuICAgIGlmIChpc1JpZ2h0KSB7XG4gICAgICB0aGlzLnNldEhvc3RFeHByZXNzaW9uKDEpO1xuICAgICAgdGhpcy5lbEhvc3RUZXh0LnRleHRDb250ZW50ID0gYCR7TU9MRUNVTEVTW2lkXS5uYW1lfSBtYXRjaGVkISBOb3cgdHVuZSBQcmVzc3VyZSBhbmQgVGVtcGVyYXR1cmUgaW50byB0aGUgZ2xvd2luZyB0YXJnZXQgY29uZGVuc2F0aW9uIHpvbmUhYDtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgICAgdGhpcy51cGRhdGVUdXRvcmlhbFVJKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2V0SG9zdEV4cHJlc3Npb24oMCk7XG4gICAgICB0aGlzLmVsSG9zdFRleHQudGV4dENvbnRlbnQgPSBgSG1tLCAke01PTEVDVUxFU1tpZF0ubmFtZX0gd29uJ3QgcmFpbiBhdCAke3RoaXMuY3VycmVudFdvcmxkLm5hbWV9J3MgY29uZGl0aW9ucyAoJHt0aGlzLmN1cnJlbnRXb3JsZC5jbG91ZFByZXNzTGFiZWx9LCAke3RoaXMuY3VycmVudFdvcmxkLmNsb3VkVGVtcExhYmVsfSkuIFRyeSBhbm90aGVyIG1vbGVjdWxlIWA7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja0xvY2tJbkZlZWRiYWNrKCk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRHYXVnZXMocHJlc3NQY3Q6IG51bWJlciwgdGVtcFBjdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy53YWl0aW5nRm9yTmV4dFdvcmxkKSByZXR1cm47XG4gICAgY29uc3QgcHJldlAgPSB0aGlzLnByZXNzUGN0O1xuICAgIGNvbnN0IHByZXZUID0gdGhpcy50ZW1wUGN0O1xuICAgIHRoaXMucHJlc3NQY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHByZXNzUGN0KSk7XG4gICAgdGhpcy50ZW1wUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0ZW1wUGN0KSk7XG5cbiAgICBpZiAoTWF0aC5hYnMocHJldlAgLSB0aGlzLnByZXNzUGN0KSA+PSAyIHx8IE1hdGguYWJzKHByZXZUIC0gdGhpcy50ZW1wUGN0KSA+PSAyKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4zNSwgbWluR2FwTXM6IDcwIH0pO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgdHV0b3JpYWwgc3RlcCAyIC0+IDMgb25jZSBwbGF5ZXIgbW92ZXMgYSBzbGlkZXIgd2l0aCBXYXRlciBzZWxlY3RlZFxuICAgIGlmIChcbiAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgJiZcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID09PSAyICYmXG4gICAgICB0aGlzLnNlbGVjdGVkTW9sZWN1bGUgPT09IHRoaXMuY3VycmVudFdvcmxkLm1vbGVjdWxlSWRcbiAgICApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgIHRoaXMudXBkYXRlVHV0b3JpYWxVSSgpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgdHV0b3JpYWwgc3RlcCAzIC0+IDQgd2hlbiBsb2NrZWQgaW4hXG4gICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDMgJiYgdGhpcy5pc0xvY2tlZEluKCkpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICAgIHRoaXMudXBkYXRlVHV0b3JpYWxVSSgpO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tMb2NrSW5GZWVkYmFjaygpO1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrTG9ja0luRmVlZGJhY2soKTogdm9pZCB7XG4gICAgY29uc3QgbG9ja2VkID0gdGhpcy5pc0xvY2tlZEluKCk7XG4gICAgaWYgKGxvY2tlZCAmJiAhdGhpcy53YXNMb2NrZWRJbikge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsb2NrJyk7XG4gICAgICBpZiAodGhpcy5zcGlrZUFjdGl2ZSkge1xuICAgICAgICB0aGlzLnNwaWtlQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZWxTcGlrZUFsZXJ0LmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgICB0aGlzLmVsQ2FyZFByZXNzLmNsYXNzTGlzdC5yZW1vdmUoJ3NwaWtlLWFjdGl2ZScpO1xuICAgICAgICB0aGlzLnNldEhvc3RFeHByZXNzaW9uKDMpO1xuICAgICAgICB0aGlzLmVsSG9zdFRleHQudGV4dENvbnRlbnQgPSAnUHJlc3N1cmUgc3RhYmlsaXplZCEgSGl0IE9OIEFJUjogSVNTVUUgRk9SRUNBU1Qgbm93ISc7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMud2FzTG9ja2VkSW4gPSBsb2NrZWQ7XG4gIH1cblxuICBwcml2YXRlIGlzTG9ja2VkSW4oKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgd29ybGQgPSB0aGlzLmN1cnJlbnRXb3JsZDtcbiAgICBpZiAodGhpcy5zZWxlY3RlZE1vbGVjdWxlICE9PSB3b3JsZC5tb2xlY3VsZUlkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZHggPSB0aGlzLnRlbXBQY3QgLSB3b3JsZC50YXJnZXRUZW1wUGN0O1xuICAgIGNvbnN0IGR5ID0gdGhpcy5wcmVzc1BjdCAtIHdvcmxkLnRhcmdldFByZXNzUGN0O1xuICAgIHJldHVybiBNYXRoLmh5cG90KGR4LCBkeSkgPD0gd29ybGQudG9sZXJhbmNlUGN0O1xuICB9XG5cbiAgcHJpdmF0ZSBpc1ByZXNzdXJlTG9ja2VkKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHdvcmxkID0gdGhpcy5jdXJyZW50V29ybGQ7XG4gICAgcmV0dXJuIChcbiAgICAgIHRoaXMuc2VsZWN0ZWRNb2xlY3VsZSA9PT0gd29ybGQubW9sZWN1bGVJZCAmJlxuICAgICAgTWF0aC5hYnModGhpcy5wcmVzc1BjdCAtIHdvcmxkLnRhcmdldFByZXNzUGN0KSA8PSB3b3JsZC50b2xlcmFuY2VQY3RcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBpc1RlbXBMb2NrZWQoKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgd29ybGQgPSB0aGlzLmN1cnJlbnRXb3JsZDtcbiAgICByZXR1cm4gKFxuICAgICAgdGhpcy5zZWxlY3RlZE1vbGVjdWxlID09PSB3b3JsZC5tb2xlY3VsZUlkICYmXG4gICAgICBNYXRoLmFicyh0aGlzLnRlbXBQY3QgLSB3b3JsZC50YXJnZXRUZW1wUGN0KSA8PSB3b3JsZC50b2xlcmFuY2VQY3RcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdEZvcmVjYXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxPcGVuIHx8IHRoaXMud2FpdGluZ0Zvck5leHRXb3JsZCkgcmV0dXJuO1xuICAgIGNvbnN0IHdvcmxkID0gdGhpcy5jdXJyZW50V29ybGQ7XG5cbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRNb2xlY3VsZSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgdGhpcy5zZXRIb3N0RXhwcmVzc2lvbigyKTtcbiAgICAgIHRoaXMuZWxIb3N0VGV4dC50ZXh0Q29udGVudCA9ICdQaWNrIGEgY29uZGVuc2FibGUgcmFpbiBtb2xlY3VsZSBmaXJzdCBiZWZvcmUgZ29pbmcgT24gQWlyISc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRNb2xlY3VsZSAhPT0gd29ybGQubW9sZWN1bGVJZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5zZXRIb3N0RXhwcmVzc2lvbigyKTtcbiAgICAgIHRoaXMuZWxIb3N0VGV4dC50ZXh0Q29udGVudCA9IGBXcm9uZyBtb2xlY3VsZSEgQ2hlY2sgJHt3b3JsZC5uYW1lfSdzIGNsdWVzOiAke3dvcmxkLnBoZW5vbWVub259LmA7XG4gICAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5pc0xvY2tlZEluKCkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZXJyb3InKTtcbiAgICAgIHRoaXMuc2V0SG9zdEV4cHJlc3Npb24oMik7XG4gICAgICB0aGlzLmVsSG9zdFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnQWxtb3N0IHRoZXJlISBBZGp1c3QgYm90aCBQcmVzc3VyZSBhbmQgVGVtcGVyYXR1cmUgc2xpZGVycyB1bnRpbCB0aGUgY3Jvc3NoYWlyIHNpdHMgaW5zaWRlIHRoZSBnbG93aW5nIFRhcmdldCBab25lLic7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQWNjdXJhdGUgRm9yZWNhc3QhXG4gICAgdGhpcy5mb3JlY2FzdHNBdHRlbXB0ZWQgKz0gMTtcbiAgICB0aGlzLmZvcmVjYXN0c0NvcnJlY3QgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIGlmICh0aGlzLnN0cmVhayA+IHRoaXMuYmVzdFN0cmVhaykgdGhpcy5iZXN0U3RyZWFrID0gdGhpcy5zdHJlYWs7XG5cbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDE1KTtcbiAgICBjb25zdCBzdHJlYWtCb251cyA9IHRoaXMuc3RyZWFrICogMTAwO1xuICAgIGNvbnN0IHJvdW5kUG9pbnRzID0gNTAwICsgdGltZUJvbnVzICsgc3RyZWFrQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSByb3VuZFBvaW50cztcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3VjY2VzcycpO1xuICAgIHRoaXMucmFkYXJTY2VuZS50cmlnZ2VyU3VjY2Vzc0J1cnN0KCk7XG4gICAgdGhpcy5zZXRIb3N0RXhwcmVzc2lvbigzKTtcbiAgICB0aGlzLmVsSG9zdFRleHQudGV4dENvbnRlbnQgPSB3b3JsZC5zdWNjZXNzRmFjdDtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLmVsVHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmNsZWFyVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgfVxuXG4gICAgdGhpcy5zaG93UmVzdWx0VG9hc3QoXG4gICAgICB0cnVlLFxuICAgICAgYCR7d29ybGQubmFtZX0gRk9SRUNBU1QgTElWRSFgLFxuICAgICAgd29ybGQuc3VjY2Vzc0ZhY3QsXG4gICAgICBgKyR7cm91bmRQb2ludHN9IFBUUyAgXHUyMDIyICBUSU1FIEJPTlVTICske3RpbWVCb251c30gIFx1MjAyMiAgU1RSRUFLIHgke3RoaXMuc3RyZWFrfWBcbiAgICApO1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURlYWRsaW5lRXhwaXJlZCgpOiB2b2lkIHtcbiAgICBjb25zdCB3b3JsZCA9IHRoaXMuY3VycmVudFdvcmxkO1xuICAgIHRoaXMuZm9yZWNhc3RzQXR0ZW1wdGVkICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZXJyb3InKTtcbiAgICB0aGlzLnNldEhvc3RFeHByZXNzaW9uKDIpO1xuXG4gICAgdGhpcy5zaG93UmVzdWx0VG9hc3QoXG4gICAgICBmYWxzZSxcbiAgICAgIGAke3dvcmxkLm5hbWV9IERFQURMSU5FIE1JU1NFRGAsXG4gICAgICBgVGhlIGZvcmVjYXN0IHdpbmRvdyBjbG9zZWQhICR7d29ybGQubmFtZX0ncyByYWluIG1vbGVjdWxlIGlzICR7TU9MRUNVTEVTW3dvcmxkLm1vbGVjdWxlSWRdLm5hbWV9ICgke01PTEVDVUxFU1t3b3JsZC5tb2xlY3VsZUlkXS5mb3JtdWxhfSkgYXQgJHt3b3JsZC5jbG91ZFByZXNzTGFiZWx9LCAke3dvcmxkLmNsb3VkVGVtcExhYmVsfS5gLFxuICAgICAgYFNUUkVBSyBSRVNFVCBcdTIwMjIgTU9WSU5HIFRPIE5FWFQgV09STERgXG4gICAgKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93UmVzdWx0VG9hc3QoXG4gICAgc3VjY2VzczogYm9vbGVhbixcbiAgICBoZWFkbGluZTogc3RyaW5nLFxuICAgIGZhY3Q6IHN0cmluZyxcbiAgICBzY29yZUxpbmU6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICB0aGlzLndhaXRpbmdGb3JOZXh0V29ybGQgPSB0cnVlO1xuICAgIHRoaXMuZWxSZXN1bHRUb2FzdC5jbGFzc0xpc3QudG9nZ2xlKCdtaXNzJywgIXN1Y2Nlc3MpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtaGVhZGxpbmUnKSEudGV4dENvbnRlbnQgPSBoZWFkbGluZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWZhY3QnKSEudGV4dENvbnRlbnQgPSBmYWN0O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc2NvcmUtcm93JykhLnRleHRDb250ZW50ID0gc2NvcmVMaW5lO1xuICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC13b3JsZCcpITtcbiAgICBidG4udGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy53b3JsZEluZGV4ID49IFdPUkxEUy5sZW5ndGggLSAxID8gJ1ZJRVcgU0hJRlQgU1VNTUFSWSBcdTIxOTInIDogJ05FWFQgV09STEQgXHUyMTkyJztcbiAgICB0aGlzLmVsUmVzdWx0VG9hc3QuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gIH1cblxuICBwdWJsaWMgbmV4dFdvcmxkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy53YWl0aW5nRm9yTmV4dFdvcmxkKSByZXR1cm47XG4gICAgdGhpcy5lbFJlc3VsdFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIHRoaXMud2FpdGluZ0Zvck5leHRXb3JsZCA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMud29ybGRJbmRleCA+PSBXT1JMRFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5maW5pc2hTaGlmdCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gdGhpcy53b3JsZEluZGV4ICsgMTtcbiAgICAgIGlmIChuZXh0SWR4ICsgMSA+IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRXb3JsZHMpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFdvcmxkcyA9IG5leHRJZHggKyAxO1xuICAgICAgfVxuICAgICAgdGhpcy5sb2FkV29ybGQobmV4dElkeCwgdHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd2aWN0b3J5Jyk7XG5cbiAgICBjb25zdCBhY2MgPVxuICAgICAgdGhpcy5mb3JlY2FzdHNBdHRlbXB0ZWQgPiAwXG4gICAgICAgID8gTWF0aC5yb3VuZCgodGhpcy5mb3JlY2FzdHNDb3JyZWN0IC8gdGhpcy5mb3JlY2FzdHNBdHRlbXB0ZWQpICogMTAwKVxuICAgICAgICA6IDEwMDtcblxuICAgIGxldCByYW5rID0gJ0pVTklPUiBXRUFUSEVSIFRSQUlORUUnO1xuICAgIGlmIChhY2MgPj0gOTUgJiYgdGhpcy5zY29yZSA+PSA1NTAwKSByYW5rID0gJ1MrIENISUVGIFNPTEFSIE1FVEVPUk9MT0dJU1QnO1xuICAgIGVsc2UgaWYgKGFjYyA+PSA3NSkgcmFuayA9ICdBIExFQUQgUExBTkVUQVJZIEZPUkVDQVNURVInO1xuICAgIGVsc2UgaWYgKGFjYyA+PSA1MCkgcmFuayA9ICdCIEZJRUxEIE1FVEVPUk9MT0dJU1QnO1xuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFNoaWZ0cyArPSAxO1xuICAgIHRoaXMucGVyc2lzdCgpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktcmFuay1iYWRnZScpIS50ZXh0Q29udGVudCA9IHJhbms7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1zY29yZScpIS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWFjYycpIS50ZXh0Q29udGVudCA9IGAke2FjY30lYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXN0cmVhaycpIS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmJlc3RTdHJlYWspO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN1YicpIS50ZXh0Q29udGVudCA9XG4gICAgICBgWW91IGJyb2FkY2FzdGVkICR7dGhpcy5mb3JlY2FzdHNDb3JyZWN0fS8ke1dPUkxEUy5sZW5ndGh9IGFjY3VyYXRlIHBsYW5ldGFyeSBmb3JlY2FzdHMgYWNyb3NzIHRoZSBTb2xhciBTeXN0ZW0hIEJlc3QgU2NvcmU6ICR7dGhpcy5zYXZlRGF0YS5oaWdoU2NvcmV9YDtcblxuICAgIHRoaXMuZWxTdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUHJlc3N1cmVTcGlrZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNwaWtlc1JlbWFpbmluZyAtPSAxO1xuICAgIHRoaXMuc3Bpa2VBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuc3Bpa2VUaW1lciA9IDUuNTtcbiAgICB0aGlzLnNwaWtlRHJpZnREaXIgPSB0aGlzLnByZXNzUGN0ID4gNTAgPyAtMSA6IDE7XG5cbiAgICAvLyBKb2x0IHByZXNzdXJlIGdhdWdlIG9mZi10YXJnZXQhXG4gICAgY29uc3Qgam9sdCA9IHRoaXMuc3Bpa2VEcmlmdERpciAqICgyNCArIE1hdGgucmFuZG9tKCkgKiAxMCk7XG4gICAgdGhpcy5wcmVzc1BjdCA9IE1hdGgubWF4KDQsIE1hdGgubWluKDk2LCB0aGlzLnByZXNzUGN0ICsgam9sdCkpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzcGlrZScpO1xuICAgIHRoaXMucmFkYXJTY2VuZS50cmlnZ2VyU3Bpa2VBbGVydCgpO1xuICAgIHRoaXMuc2V0SG9zdEV4cHJlc3Npb24oMik7XG4gICAgdGhpcy5lbEhvc3RUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICdXaG9hISBTdWRkZW4gUHJlc3N1cmUgU3Bpa2UhIFN0b3JtIHR1cmJ1bGVuY2Uga25vY2tlZCBvdXIgYmFyb21ldGVyIG9mZi10YXJnZXRcdTIwMTRzbGlkZSBQcmVzc3VyZSBiYWNrIGludG8gdGhlIHpvbmUhJztcbiAgICB0aGlzLmVsU3Bpa2VBbGVydC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB0aGlzLmVsQ2FyZFByZXNzLmNsYXNzTGlzdC5hZGQoJ3NwaWtlLWFjdGl2ZScpO1xuICAgIHRoaXMud2FzTG9ja2VkSW4gPSBmYWxzZTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbFVJKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMuZWxUdXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnJhZGFyU2NlbmUudXBkYXRlTGF5b3V0KCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZWxUdXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5yYWRhclNjZW5lLnVwZGF0ZUxheW91dCgpKTtcbiAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1iYWRnZScpITtcbiAgICBjb25zdCBjb3B5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1jb3B5JykhO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICBiYWRnZS50ZXh0Q29udGVudCA9ICdUVVRPUklBTCAxLzQnO1xuICAgICAgY29weS5pbm5lckhUTUwgPVxuICAgICAgICAnU3RlcCAxOiBTZWxlY3QgPHN0cm9uZz5XYXRlciAoSDJPKTwvc3Ryb25nPiBpbiB0aGUgUmFpbiBNb2xlY3VsZSBwYW5lbCB0byBsb2FkIEVhcnRoXFwncyBQaGFzZSBEaWFncmFtLic7XG4gICAgICB0aGlzLmVsU2VjTW9sZWN1bGVzLmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLWZvY3VzJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnVFVUT1JJQUwgMi80JztcbiAgICAgIGNvcHkuaW5uZXJIVE1MID1cbiAgICAgICAgJ1N0ZXAgMjogR3JlYXQhIExvb2sgYXQgdGhlIDxzdHJvbmc+UGhhc2UgRGlhZ3JhbTwvc3Ryb25nPlx1MjAxNGRyYWcgdGhlIDxzdHJvbmc+UHJlc3N1cmU8L3N0cm9uZz4gJmFtcDsgPHN0cm9uZz5UZW1wZXJhdHVyZTwvc3Ryb25nPiBzbGlkZXJzIChvciB0YXAgdGhlIGNoYXJ0KSB0b3dhcmQgdGhlIHB1bHNpbmcgVGFyZ2V0IFpvbmUuJztcbiAgICAgIHRoaXMuZWxTZWNEaWFncmFtLmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLWZvY3VzJyk7XG4gICAgICB0aGlzLmVsU2VjR2F1Z2VzLmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLWZvY3VzJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMykge1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnVFVUT1JJQUwgMy80JztcbiAgICAgIGNvcHkuaW5uZXJIVE1MID1cbiAgICAgICAgJ1N0ZXAgMzogS2VlcCB0dW5pbmcgdW50aWwgdGhlIHdoaXRlIHByb2JlIGRvdCBzaXRzIGluc2lkZSB0aGUgZ2xvd2luZyA8c3Ryb25nPlRhcmdldCBab25lPC9zdHJvbmc+IGFuZCB0dXJucyBlbWVyYWxkIGdyZWVuISc7XG4gICAgICB0aGlzLmVsU2VjR2F1Z2VzLmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLWZvY3VzJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gNCkge1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnVFVUT1JJQUwgNC80JztcbiAgICAgIGNvcHkuaW5uZXJIVE1MID1cbiAgICAgICAgJ1N0ZXAgNDogTG9ja2VkIGluISBDbGljayA8c3Ryb25nPk9OIEFJUjogSVNTVUUgRk9SRUNBU1Q8L3N0cm9uZz4gdG8gYnJvYWRjYXN0IEVhcnRoXFwncyB3ZWF0aGVyIHJlcG9ydCEnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgdGhpcy5lbFNlY01vbGVjdWxlcy5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1mb2N1cycpO1xuICAgIHRoaXMuZWxTZWNEaWFncmFtLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLWZvY3VzJyk7XG4gICAgdGhpcy5lbFNlY0dhdWdlcy5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1mb2N1cycpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRIb3N0RXhwcmVzc2lvbihleHByOiBIb3N0RXhwcmVzc2lvbik6IHZvaWQge1xuICAgIC8vIEF2YXRhciB3aWR0aCBhZGFwdHMgdmlhIENTUywgdXNlIHBlcmNlbnRhZ2UgYmFja2dyb3VuZC1wb3NpdGlvbiBjbGVhbmx5OlxuICAgIC8vIDQgZnJhbWVzID0+IDAlLCAzMy4zMzMlLCA2Ni42NjYlLCAxMDAlXG4gICAgY29uc3QgcGN0ID0gKGV4cHIgLyAzKSAqIDEwMDtcbiAgICB0aGlzLmVsSG9zdFNwcml0ZS5zdHlsZS5iYWNrZ3JvdW5kUG9zaXRpb24gPSBgJHtwY3R9JSAwYDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICBpZiAoXG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAhdGhpcy5wYXVzZWQgJiZcbiAgICAgICF0aGlzLm1vZGFsT3BlbiAmJlxuICAgICAgIXRoaXMud2FpdGluZ0Zvck5leHRXb3JsZFxuICAgICkge1xuICAgICAgLy8gVHV0b3JpYWwgcGF1c2VzIHRoZSBjb3VudGRvd24gc28gc3R1ZGVudHMgY2FuIGxlYXJuIHN0cmVzcy1mcmVlXG4gICAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHQpO1xuXG4gICAgICAgIC8vIFRyaWdnZXIgc2NoZWR1bGVkIHN1ZGRlbiBwcmVzc3VyZSBzcGlrZXNcbiAgICAgICAgY29uc3QgZWxhcHNlZFJvdW5kID0gdGhpcy5jdXJyZW50V29ybGQuZGVhZGxpbmVTZWMgLSB0aGlzLnRpbWVSZW1haW5pbmc7XG4gICAgICAgIGlmICh0aGlzLnNwaWtlc1JlbWFpbmluZyA+IDAgJiYgZWxhcHNlZFJvdW5kID49IHRoaXMubmV4dFNwaWtlQXQpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJQcmVzc3VyZVNwaWtlKCk7XG4gICAgICAgICAgdGhpcy5uZXh0U3Bpa2VBdCA9IGVsYXBzZWRSb3VuZCArIDE0O1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQnJpZWYgdHVyYnVsZW5jZSBkcmlmdCBkdXJpbmcgYW4gYWN0aXZlIHByZXNzdXJlIHNwaWtlXG4gICAgICAgIGlmICh0aGlzLnNwaWtlQWN0aXZlKSB7XG4gICAgICAgICAgdGhpcy5zcGlrZVRpbWVyIC09IGR0O1xuICAgICAgICAgIGlmICh0aGlzLnNwaWtlVGltZXIgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5zcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5lbFNwaWtlQWxlcnQuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICAgICAgICB0aGlzLmVsQ2FyZFByZXNzLmNsYXNzTGlzdC5yZW1vdmUoJ3NwaWtlLWFjdGl2ZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlRGVhZGxpbmVFeHBpcmVkKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIC8vIFVwZGF0ZSB0aW1lciBkaXNwbGF5IHNtb290aGx5XG4gICAgY29uc3QgdENlaWwgPSBNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKTtcbiAgICB0aGlzLmVsSHVkVGltZXIudGV4dENvbnRlbnQgPSB0aGlzLnR1dG9yaWFsQWN0aXZlID8gJ1RVVCcgOiBgJHt0Q2VpbH1zYDtcbiAgICB0aGlzLmVsSHVkVGltZXIuY2xhc3NMaXN0LnRvZ2dsZSgndGltZXItd2FybicsICF0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRDZWlsIDw9IDE1ICYmIHRDZWlsID4gNyk7XG4gICAgdGhpcy5lbEh1ZFRpbWVyLmNsYXNzTGlzdC50b2dnbGUoJ3RpbWVyLWNyaXQnLCAhdGhpcy50dXRvcmlhbEFjdGl2ZSAmJiB0Q2VpbCA8PSA3KTtcblxuICAgIC8vIFJlbmRlciBpbnRlcmFjdGl2ZSBQaGFzZSBEaWFncmFtIGNhbnZhc1xuICAgIGNvbnN0IG1vbCA9IHRoaXMuc2VsZWN0ZWRNb2xlY3VsZSA/IE1PTEVDVUxFU1t0aGlzLnNlbGVjdGVkTW9sZWN1bGVdIDogbnVsbDtcbiAgICB0aGlzLmRpYWdyYW0ucmVuZGVyKHtcbiAgICAgIG1vbGVjdWxlOiBtb2wsXG4gICAgICB3b3JsZDogdGhpcy5jdXJyZW50V29ybGQsXG4gICAgICB0ZW1wUGN0OiB0aGlzLnRlbXBQY3QsXG4gICAgICBwcmVzc1BjdDogdGhpcy5wcmVzc1BjdCxcbiAgICAgIGlzTW9sZWN1bGVDb3JyZWN0OiB0aGlzLnNlbGVjdGVkTW9sZWN1bGUgPT09IHRoaXMuY3VycmVudFdvcmxkLm1vbGVjdWxlSWQsXG4gICAgICBpc0xvY2tlZEluOiB0aGlzLmlzTG9ja2VkSW4oKSxcbiAgICAgIHNwaWtlQWN0aXZlOiB0aGlzLnNwaWtlQWN0aXZlLFxuICAgICAgdGltZVNlYzogdGhpcy5lbGFwc2VkU2VjXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hVSSgpOiB2b2lkIHtcbiAgICBjb25zdCB3b3JsZCA9IHRoaXMuY3VycmVudFdvcmxkO1xuICAgIGNvbnN0IG1vbCA9IHRoaXMuc2VsZWN0ZWRNb2xlY3VsZSA/IE1PTEVDVUxFU1t0aGlzLnNlbGVjdGVkTW9sZWN1bGVdIDogbnVsbDtcbiAgICBjb25zdCBpc01vbFJpZ2h0ID0gdGhpcy5zZWxlY3RlZE1vbGVjdWxlID09PSB3b3JsZC5tb2xlY3VsZUlkO1xuICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMuaXNMb2NrZWRJbigpO1xuXG4gICAgdGhpcy5lbEh1ZFdvcmxkLnRleHRDb250ZW50ID0gYCR7dGhpcy53b3JsZEluZGV4ICsgMX0vJHtXT1JMRFMubGVuZ3RofWA7XG4gICAgdGhpcy5lbEh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuZWxIdWRTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdHJlYWspO1xuXG4gICAgdGhpcy5lbFdvcmxkTmFtZS50ZXh0Q29udGVudCA9IHdvcmxkLm5hbWU7XG4gICAgdGhpcy5lbFdvcmxkVGFnLnRleHRDb250ZW50ID0gd29ybGQuc3VidGl0bGU7XG4gICAgdGhpcy5lbFdvcmxkUGhlbm9tLnRleHRDb250ZW50ID0gd29ybGQucGhlbm9tZW5vbjtcbiAgICB0aGlzLmVsVGVsZVByZXNzLnRleHRDb250ZW50ID0gd29ybGQuY2xvdWRQcmVzc0xhYmVsO1xuICAgIHRoaXMuZWxUZWxlVGVtcC50ZXh0Q29udGVudCA9IHdvcmxkLmNsb3VkVGVtcExhYmVsO1xuXG4gICAgLy8gTW9sZWN1bGUgYnV0dG9ucyBzdGF0ZVxuICAgIGZvciAoY29uc3QgW2lkLCBidG5dIG9mIHRoaXMubW9sQnV0dG9ucykge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgaWQgPT09IHRoaXMuc2VsZWN0ZWRNb2xlY3VsZSAmJiAhaXNNb2xSaWdodCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnbWF0Y2hlZCcsIGlkID09PSB0aGlzLnNlbGVjdGVkTW9sZWN1bGUgJiYgaXNNb2xSaWdodCk7XG4gICAgfVxuXG4gICAgLy8gTW9sZWN1bGUgc3RhdHVzIGJhZGdlXG4gICAgaWYgKCFtb2wpIHtcbiAgICAgIHRoaXMuZWxTdGF0dXNNb2wudGV4dENvbnRlbnQgPSAnU2VsZWN0IE1vbGVjdWxlJztcbiAgICAgIHRoaXMuZWxTdGF0dXNNb2wuY2xhc3NOYW1lID0gJ3NlYy1zdGF0dXMnO1xuICAgIH0gZWxzZSBpZiAoaXNNb2xSaWdodCkge1xuICAgICAgdGhpcy5lbFN0YXR1c01vbC50ZXh0Q29udGVudCA9IGBcdTI3MTMgJHttb2wubmFtZX0gTWF0Y2hlZGA7XG4gICAgICB0aGlzLmVsU3RhdHVzTW9sLmNsYXNzTmFtZSA9ICdzZWMtc3RhdHVzIG9rJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbFN0YXR1c01vbC50ZXh0Q29udGVudCA9IGBcdTI3MTcgV3JvbmcgZm9yICR7d29ybGQubmFtZX1gO1xuICAgICAgdGhpcy5lbFN0YXR1c01vbC5jbGFzc05hbWUgPSAnc2VjLXN0YXR1cyBiYWQnO1xuICAgIH1cblxuICAgIC8vIFBoYXNlIHpvbmUgYmFkZ2UgJiBnYXVnZSByZWFkb3V0c1xuICAgIHRoaXMuZWxTbGlkZXJQcmVzcy52YWx1ZSA9IFN0cmluZyh0aGlzLnByZXNzUGN0KTtcbiAgICB0aGlzLmVsU2xpZGVyVGVtcC52YWx1ZSA9IFN0cmluZyh0aGlzLnRlbXBQY3QpO1xuXG4gICAgaWYgKG1vbCkge1xuICAgICAgY29uc3Qgem9uZSA9IGdldFBoYXNlWm9uZShtb2wsIHRoaXMudGVtcFBjdCwgdGhpcy5wcmVzc1BjdCk7XG4gICAgICB0aGlzLmVsU3RhdHVzUGhhc2UudGV4dENvbnRlbnQgPSBgUGhhc2U6ICR7em9uZX1gO1xuICAgICAgdGhpcy5lbFN0YXR1c1BoYXNlLmNsYXNzTmFtZSA9ICdzZWMtc3RhdHVzIG9rJztcblxuICAgICAgY29uc3QgYmFyID0gc2xpZGVyVG9QcmVzc0Jhcihtb2wsIHRoaXMucHJlc3NQY3QpO1xuICAgICAgY29uc3QgayA9IHNsaWRlclRvVGVtcEsobW9sLCB0aGlzLnRlbXBQY3QpO1xuICAgICAgdGhpcy5lbFZhbFByZXNzLnRleHRDb250ZW50ID0gZm9ybWF0UHJlc3N1cmUoYmFyKTtcbiAgICAgIHRoaXMuZWxWYWxUZW1wLnRleHRDb250ZW50ID0gZm9ybWF0VGVtcChrKTtcbiAgICAgIHRoaXMuZWxEaWFncmFtSGludC50ZXh0Q29udGVudCA9IG1vbC5raWRTdW1tYXJ5O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsU3RhdHVzUGhhc2UudGV4dENvbnRlbnQgPSAnWm9uZTogLS0nO1xuICAgICAgdGhpcy5lbFN0YXR1c1BoYXNlLmNsYXNzTmFtZSA9ICdzZWMtc3RhdHVzJztcbiAgICAgIHRoaXMuZWxWYWxQcmVzcy50ZXh0Q29udGVudCA9ICctLSBiYXInO1xuICAgICAgdGhpcy5lbFZhbFRlbXAudGV4dENvbnRlbnQgPSAnLS0gSyc7XG4gICAgICB0aGlzLmVsRGlhZ3JhbUhpbnQudGV4dENvbnRlbnQgPVxuICAgICAgICAnUGljayBhIHJhaW4gbW9sZWN1bGUgYWJvdmUgdG8gdmlldyBpdHMgU29saWQsIExpcXVpZCwgR2FzLCBhbmQgU3VwZXJjcml0aWNhbCB6b25lcy4nO1xuICAgIH1cblxuICAgIHRoaXMuZWxDYXJkUHJlc3MuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgdGhpcy5pc1ByZXNzdXJlTG9ja2VkKCkpO1xuICAgIHRoaXMuZWxDYXJkVGVtcC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCB0aGlzLmlzVGVtcExvY2tlZCgpKTtcblxuICAgIGlmIChsb2NrZWQpIHtcbiAgICAgIHRoaXMuZWxTdGF0dXNMb2NrLnRleHRDb250ZW50ID0gJ1x1MjcxMyBMT0NLRUQgT04gVEFSR0VUJztcbiAgICAgIHRoaXMuZWxTdGF0dXNMb2NrLmNsYXNzTmFtZSA9ICdzZWMtc3RhdHVzIG9rJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3Bpa2VBY3RpdmUpIHtcbiAgICAgIHRoaXMuZWxTdGF0dXNMb2NrLnRleHRDb250ZW50ID0gJ1x1MjZBMCBQUkVTU1VSRSBTUElLRSEnO1xuICAgICAgdGhpcy5lbFN0YXR1c0xvY2suY2xhc3NOYW1lID0gJ3NlYy1zdGF0dXMgYmFkJztcbiAgICB9IGVsc2UgaWYgKGlzTW9sUmlnaHQpIHtcbiAgICAgIHRoaXMuZWxTdGF0dXNMb2NrLnRleHRDb250ZW50ID0gJ0FsaWduIENyb3NzaGFpcic7XG4gICAgICB0aGlzLmVsU3RhdHVzTG9jay5jbGFzc05hbWUgPSAnc2VjLXN0YXR1cyB3YXJuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbFN0YXR1c0xvY2sudGV4dENvbnRlbnQgPSAnTWF0Y2ggTW9sZWN1bGUgRmlyc3QnO1xuICAgICAgdGhpcy5lbFN0YXR1c0xvY2suY2xhc3NOYW1lID0gJ3NlYy1zdGF0dXMnO1xuICAgIH1cblxuICAgIHRoaXMuZWxCcm9hZGNhc3RCdG4uY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHktZ2xvdycsIGxvY2tlZCk7XG4gICAgdGhpcy5lbEJyb2FkY2FzdEJ0bi50ZXh0Q29udGVudCA9IGxvY2tlZFxuICAgICAgPyAnXHUyNUNGIE9OIEFJUjogQlJPQURDQVNUIEZPUkVDQVNUISdcbiAgICAgIDogJ09OIEFJUjogSVNTVUUgRk9SRUNBU1QnO1xuXG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0RnJhbWVNcyA9IG5vdztcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRIYW5kbGUoKTogR2FtZUhhbmRsZSB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgcmV0dXJuIHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzZWxmLnNjcmVlbixcbiAgICAgICAgICBzY29yZTogc2VsZi5zY29yZSxcbiAgICAgICAgICBsaXZlczogc2VsZi5saXZlcyxcbiAgICAgICAgICBzdHJlYWs6IHNlbGYuc3RyZWFrLFxuICAgICAgICAgIGJlc3RTdHJlYWs6IHNlbGYuYmVzdFN0cmVhayxcbiAgICAgICAgICB3b3JsZEluZGV4OiBzZWxmLndvcmxkSW5kZXgsXG4gICAgICAgICAgd29ybGRJZDogc2VsZi5jdXJyZW50V29ybGQuaWQsXG4gICAgICAgICAgc2VsZWN0ZWRNb2xlY3VsZTogc2VsZi5zZWxlY3RlZE1vbGVjdWxlLFxuICAgICAgICAgIHRlbXBQY3Q6IHNlbGYudGVtcFBjdCxcbiAgICAgICAgICBwcmVzc1BjdDogc2VsZi5wcmVzc1BjdCxcbiAgICAgICAgICB0aW1lUmVtYWluaW5nOiBOdW1iZXIoc2VsZi50aW1lUmVtYWluaW5nLnRvRml4ZWQoMikpLFxuICAgICAgICAgIHR1dG9yaWFsQWN0aXZlOiBzZWxmLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgICAgIHR1dG9yaWFsU3RlcDogc2VsZi50dXRvcmlhbFN0ZXAsXG4gICAgICAgICAgc3Bpa2VBY3RpdmU6IHNlbGYuc3Bpa2VBY3RpdmUsXG4gICAgICAgICAgbW9kYWxPcGVuOiBzZWxmLm1vZGFsT3BlbixcbiAgICAgICAgICBsb2NrZWRJbjogc2VsZi5pc0xvY2tlZEluKCksXG4gICAgICAgICAgZm9yZWNhc3RzQ29ycmVjdDogc2VsZi5mb3JlY2FzdHNDb3JyZWN0LFxuICAgICAgICAgIGZvcmVjYXN0c0F0dGVtcHRlZDogc2VsZi5mb3JlY2FzdHNBdHRlbXB0ZWQsXG4gICAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgICB4OiBzZWxmLnRlbXBQY3QsXG4gICAgICAgICAgICB5OiBzZWxmLnByZXNzUGN0LFxuICAgICAgICAgICAgcmVhZHk6IHNlbGYuaXNMb2NrZWRJbigpXG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcChkdCk7XG4gICAgICAgICAgc2VsZi5yYWRhclNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0U2hpZnQoc2tpcFR1dG9yaWFsPzogYm9vbGVhbik6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0U2hpZnQoc2tpcFR1dG9yaWFsKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RNb2xlY3VsZShpZDogTW9sZWN1bGVJZCk6IHZvaWQge1xuICAgICAgICBzZWxmLnNlbGVjdE1vbGVjdWxlKGlkKTtcbiAgICAgIH0sXG4gICAgICBzZXRHYXVnZXMocHJlc3NQY3Q6IG51bWJlciwgdGVtcFBjdDogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc2V0R2F1Z2VzKHByZXNzUGN0LCB0ZW1wUGN0KTtcbiAgICAgIH0sXG4gICAgICBzdWJtaXRGb3JlY2FzdCgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdWJtaXRGb3JlY2FzdCgpO1xuICAgICAgfSxcbiAgICAgIGRpc21pc3NNb2RhbCgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5kaXNtaXNzTW9kYWwoKTtcbiAgICAgIH0sXG4gICAgICBuZXh0V29ybGQoKTogdm9pZCB7XG4gICAgICAgIHNlbGYubmV4dFdvcmxkKCk7XG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VaLE1BQU0sWUFBOEM7QUFBQSxJQUN6RCxPQUFPO0FBQUEsTUFDTCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUE7QUFBQSxNQUNULFNBQVM7QUFBQTtBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBLEtBQUs7QUFBQSxNQUNILElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQTtBQUFBLE1BQ1QsU0FBUztBQUFBO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFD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QUFDdkMsZUFBSyxXQUFXLFlBQVk7QUFBQSxRQUM5QjtBQUFBLFFBQ0EsZUFBZSxJQUFzQjtBQUNuQyxlQUFLLGVBQWUsRUFBRTtBQUFBLFFBQ3hCO0FBQUEsUUFDQSxVQUFVLFVBQWtCLFNBQXVCO0FBQ2pELGVBQUssVUFBVSxVQUFVLE9BQU87QUFBQSxRQUNsQztBQUFBLFFBQ0EsaUJBQXVCO0FBQ3JCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsUUFDQSxlQUFxQjtBQUNuQixlQUFLLGFBQWE7QUFBQSxRQUNwQjtBQUFBLFFBQ0EsWUFBa0I7QUFDaEIsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsMkJBQXFCLEtBQUssS0FBSztBQUMvQixXQUFLLE1BQU0sUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRjs7O0FOMzlCQSxpQkFBZSxPQUFzQjtBQUVuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxVQUFNLGFBQWEsSUFBSSxrQkFBa0I7QUFFekMsVUFBTSxPQUFPLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFVBQVU7QUFBQSxJQUNwQixDQUFDO0FBR0QsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsWUFBRSxlQUFlO0FBQUEsUUFDbkIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFFRCxVQUFNLGFBQWEsSUFBSSxlQUFlLFVBQVU7QUFDaEQsV0FBTyxPQUFPLFdBQVcsVUFBVTtBQUFBLEVBQ3JDO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
