(() => {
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

  // src/data/worlds.ts
  var WORLD_ORDER = ["earth", "jupiter", "saturn", "uranus", "mars"];
  var GAS_PALETTES = {
    O2_N2: {
      label: "Oxygen & Nitrogen (O\u2082 / N\u2082)",
      primary: "#34f5a8",
      secondary: "#fb568b",
      nm: "557.7 nm Green \xB7 630.0 nm Crimson"
    },
    H2: {
      label: "Hydrogen (H\u2082)",
      primary: "#38e8ff",
      secondary: "#c084fc",
      nm: "121.6 nm Lyman-\u03B1 UV \xB7 Crimson-Violet"
    },
    CO2: {
      label: "Carbon Dioxide (CO\u2082)",
      primary: "#818cf8",
      secondary: "#a78bfa",
      nm: "200\u2013350 nm CO\u2082\u207A Ultraviolet"
    }
  };
  var FIELD_LABELS = {
    dipole: "Global Dipole",
    tilted_offset: "Tilted Offset Field",
    crustal_patches: "Crustal Magnetic Patches"
  };
  var WORLDS = {
    earth: {
      id: "earth",
      name: "Earth",
      badge: "Visible Green & Red",
      subtitle: "Oxygen & nitrogen skies shaped by a classic 11\xB0 magnetic dipole.",
      targetGas: "O2_N2",
      targetField: "dipole",
      targetTiltDeg: 11,
      tiltToleranceDeg: 5,
      defaultTiltDeg: 32,
      wavelengthLabel: "557.7 nm O\u2082 Green \xB7 630 nm Crimson",
      shieldStrength: 0.88,
      planetColors: {
        coreLight: "#38bdf8",
        coreMid: "#1d4ed8",
        coreDark: "#0b1945",
        atmosphere: "rgba(96, 165, 250, 0.45)",
        accent: "#22c55e"
      },
      auroraColors: {
        primary: "#34f5a8",
        secondary: "#fb568b",
        uvPrimary: "#67e8f9",
        uvSecondary: "#e879f9"
      },
      sciencePopup: {
        title: "Earth\u2019s Emerald & Crimson Curtains",
        summary: "When fast-moving particles from the Sun reach Earth, our planet\u2019s bar-magnet (dipole) field guides them toward the North and South Poles. There they bump into oxygen and nitrogen gas, making the sky shimmer in bright green and ruby red!",
        realWorldToolTitle: "Real-World Connection: NOAA Space-Weather Forecasts",
        realWorldToolText: "Space-weather scientists use solar-wind satellites a million miles upstream from Earth to forecast geomagnetic storms, helping astronauts, power grids, and GPS satellites stay safe\u2014and telling families when to look up for Northern Lights.",
        vocab: [
          {
            term: "Dipole Field",
            definition: "A magnetic field shaped like a giant bar magnet with a North Pole and a South Pole."
          },
          {
            term: "Solar Wind",
            definition: "A steady stream of charged particles flowing outward from the Sun across the solar system."
          }
        ]
      }
    },
    jupiter: {
      id: "jupiter",
      name: "Jupiter",
      badge: "Io Plasma UV",
      subtitle: "Permanent ultraviolet rings supercharged by volcanic moon Io.",
      targetGas: "H2",
      targetField: "dipole",
      targetTiltDeg: 10,
      tiltToleranceDeg: 5,
      defaultTiltDeg: 44,
      wavelengthLabel: "121.6 nm H\u2082 Ultraviolet \xB7 Io Plasma Torus",
      shieldStrength: 1,
      hasIoTorus: true,
      planetColors: {
        coreLight: "#f3d2a2",
        coreMid: "#c68352",
        coreDark: "#4a281c",
        atmosphere: "rgba(125, 211, 252, 0.35)",
        accent: "#b45309"
      },
      auroraColors: {
        primary: "#38f2ff",
        secondary: "#a855f7",
        uvPrimary: "#67e8f9",
        uvSecondary: "#c084fc"
      },
      conceptIntro: {
        kicker: "New Space-Weather Concept",
        title: "Io\u2019s Volcanic Plasma Engine",
        body: "Jupiter\u2019s auroras never turn off! Its tiny volcanic moon Io blasts sulfur and oxygen gas into space, forming a glowing donut of electrified gas (plasma) around Jupiter. Jupiter\u2019s huge magnetic dipole whips that plasma into its hydrogen atmosphere to paint blinding ultraviolet auroras.",
        vocab: [
          {
            term: "Plasma",
            definition: "Super-energized gas whose atoms carry electric charges so magnetic fields can steer them."
          },
          {
            term: "Ultraviolet (UV) Light",
            definition: "A high-energy color of light beyond violet that human eyes cannot see, but space telescopes can!"
          }
        ]
      },
      sciencePopup: {
        title: "Jupiter\u2019s Permanent Ultraviolet Megastorm",
        summary: "Jupiter\u2019s auroras are hundreds of times brighter than Earth\u2019s and larger than our entire planet! Because Io constantly feeds volcanic plasma into Jupiter\u2019s 10\xB0-tilted dipole field, its hydrogen gas glows nonstop in intense cyan-violet ultraviolet light.",
        realWorldToolTitle: "Real-World Connection: Hubble & Juno UV Spectrometers",
        realWorldToolText: "Astronomers use ultraviolet cameras on the Hubble Space Telescope and NASA\u2019s Juno spacecraft to map Jupiter\u2019s invisible UV auroras and even spot the bright glowing \u201Cfootprint\u201D where Io\u2019s magnetic flux tube touches the clouds.",
        vocab: [
          {
            term: "Plasma Torus",
            definition: "A glowing ring-shaped cloud of charged particles trapped in orbit around a planet."
          }
        ]
      }
    },
    saturn: {
      id: "saturn",
      name: "Saturn",
      badge: "Crimson-Violet UV",
      subtitle: "Hydrogen UV rings aligned almost perfectly with Saturn\u2019s spin axis.",
      targetGas: "H2",
      targetField: "dipole",
      targetTiltDeg: 1,
      tiltToleranceDeg: 5,
      defaultTiltDeg: 38,
      wavelengthLabel: "120\u2013160 nm H\u2082 Crimson-Violet UV",
      shieldStrength: 0.9,
      hasRings: true,
      ringTiltRad: -0.24,
      planetColors: {
        coreLight: "#f6df9d",
        coreMid: "#c8a566",
        coreDark: "#4f3f26",
        atmosphere: "rgba(216, 180, 254, 0.35)",
        accent: "#fde68a"
      },
      auroraColors: {
        primary: "#f43f5e",
        secondary: "#a855f7",
        uvPrimary: "#fb7185",
        uvSecondary: "#c084fc"
      },
      conceptIntro: {
        kicker: "New Space-Weather Concept",
        title: "Saturn\u2019s Perfectly Aligned Dipole",
        body: "Unlike Earth or Jupiter, Saturn\u2019s magnetic dipole has almost zero tilt (under 1\xB0)! Its magnetic poles line up right on top of its spinning North and South Poles, painting smooth crimson-violet hydrogen auroras above its icy rings.",
        vocab: [
          {
            term: "Aligned Dipole",
            definition: "A magnetic field whose north and south magnetic poles line up nearly straight with the planet\u2019s rotation axis."
          }
        ]
      },
      sciencePopup: {
        title: "Saturn\u2019s Crimson-Violet Hydrogen Crown",
        summary: "Saturn\u2019s ultra-aligned dipole channels solar wind gusts straight onto its poles, exciting hydrogen gas into crimson, magenta, and deep ultraviolet curtains that tower over 1,000 kilometers above the cloud tops.",
        realWorldToolTitle: "Real-World Connection: Multi-Wavelength Space Cameras",
        realWorldToolText: "By combining ultraviolet and infrared instruments (like those flown on the Cassini orbiter), scientists measure how fast Saturn\u2019s upper atmosphere heats up during a solar storm.",
        vocab: [
          {
            term: "Spectrometer",
            definition: "A scientific instrument that splits light into a rainbow of wavelengths to identify which gases are glowing."
          }
        ]
      }
    },
    uranus: {
      id: "uranus",
      name: "Uranus",
      badge: "Tilted Offset UV",
      subtitle: "An extreme 59\xB0 off-center magnetic field paints lopsided auroras.",
      targetGas: "H2",
      targetField: "tilted_offset",
      targetTiltDeg: 59,
      tiltToleranceDeg: 5,
      defaultTiltDeg: 18,
      wavelengthLabel: "121\u2013160 nm Skewed H\u2082 UV \xB7 59\xB0 Offset",
      shieldStrength: 0.78,
      hasRings: true,
      ringTiltRad: 1.32,
      planetColors: {
        coreLight: "#a5f3fc",
        coreMid: "#38bdf8",
        coreDark: "#164e63",
        atmosphere: "rgba(103, 232, 249, 0.42)",
        accent: "#67e8f9"
      },
      auroraColors: {
        primary: "#2dd4bf",
        secondary: "#818cf8",
        uvPrimary: "#5eead4",
        uvSecondary: "#a78bfa"
      },
      conceptIntro: {
        kicker: "New Space-Weather Concept",
        title: "Uranus\u2019s Wild Tilted Offset Field",
        body: "Uranus doesn\u2019t play by normal magnetic rules! Not only is its magnetic field tilted a huge 59\xB0, it is also shifted off-center from the planet\u2019s core. That means its hydrogen auroras appear in strange, shifting spots far away from the geographic poles!",
        vocab: [
          {
            term: "Tilted Offset Field",
            definition: "A magnetic field that is both sharply tilted and shifted away from the center of a planet, creating uneven auroras."
          }
        ]
      },
      sciencePopup: {
        title: "Uranus\u2019s Tumbling Corkscrew Auroras",
        summary: "Because Uranus rolls on its side AND has a 59\xB0 off-center magnetic field, its magnetic shield opens and closes to the solar wind every single day\u2014sparking brief, bright blue-green and ultraviolet patches at unexpected latitudes.",
        realWorldToolTitle: "Real-World Connection: Planetary Dynamo Modeling",
        realWorldToolText: "Geophysicists study Uranus\u2019s lopsided field to understand what lies hidden deep inside ice-giant planets\u2014likely a salty, electrically conducting water-ammonia ocean closer to the surface than Earth\u2019s iron core.",
        vocab: [
          {
            term: "Magnetopause",
            definition: "The outer invisible boundary where a planet\u2019s magnetic shield pushes back against incoming solar wind."
          }
        ]
      }
    },
    mars: {
      id: "mars",
      name: "Mars",
      badge: "Crustal Patches",
      subtitle: "No global shield\u2014ancient magnetized rock patches spark local UV auroras.",
      targetGas: "CO2",
      targetField: "crustal_patches",
      targetTiltDeg: 35,
      tiltToleranceDeg: 6,
      defaultTiltDeg: 10,
      wavelengthLabel: "200\u2013350 nm CO\u2082\u207A Patchy UV",
      shieldStrength: 0.48,
      planetColors: {
        coreLight: "#f59e6c",
        coreMid: "#c25731",
        coreDark: "#4a1b10",
        atmosphere: "rgba(167, 139, 250, 0.34)",
        accent: "#ea580c"
      },
      auroraColors: {
        primary: "#a78bfa",
        secondary: "#60a5fa",
        uvPrimary: "#c4b5fd",
        uvSecondary: "#38bdf8"
      },
      conceptIntro: {
        kicker: "New Space-Weather Concept",
        title: "Mars\u2019s Crustal Magnetic Patches",
        body: "Mars lost its global magnetic shield billions of years ago. Instead, ancient magnetic iron rocks frozen inside its crust act like tiny local umbrellas! When solar wind hits Mars\u2019s carbon dioxide (CO\u2082) air, patchy ultraviolet auroras light up right over those magnetic rock regions.",
        vocab: [
          {
            term: "Crustal Magnetism",
            definition: "Pockets of magnetic rock locked inside a planet\u2019s outer crust that create small, localized magnetic arches."
          }
        ]
      },
      sciencePopup: {
        title: "Mars\u2019s Patchy Ultraviolet Glow",
        summary: "Without a planet-wide dipole shield, solar wind washes directly across Mars\u2019s thin carbon dioxide sky. Magnetized crustal patches funnel particles into glowing violet-blue ultraviolet pockets\u2014and huge solar storms can even make the whole Martian nightside softly glow!",
        realWorldToolTitle: "Real-World Connection: MAVEN & Mars Astronaut Shielding",
        realWorldToolText: "NASA\u2019s MAVEN orbiter tracks Martian auroras to measure how solar wind slowly strips away Mars\u2019s atmosphere\u2014and helps mission planners design radiation shelters for future human explorers on Mars.",
        vocab: [
          {
            term: "Atmospheric Escape",
            definition: "When solar wind strips gas particles away from a planet that lacks a strong global magnetic shield."
          }
        ]
      }
    }
  };
  var EARTH_TUTORIAL_STEPS = [
    {
      id: 0,
      sectionId: "sec-gas",
      title: "Step 1: Match Atmospheric Gas",
      body: "Each gas glows a different color when struck by space particles! Select O\u2082 / N\u2082 (Oxygen & Nitrogen) to paint Earth\u2019s emerald green and crimson aurora."
    },
    {
      id: 1,
      sectionId: "sec-field",
      title: "Step 2: Choose Magnetic Field Geometry",
      body: "Magnetic fields act like invisible highways guiding solar particles. Select Dipole to shape Earth\u2019s global North-and-South bar-magnet field."
    },
    {
      id: 2,
      sectionId: "sec-tilt",
      title: "Step 3: Dial the Resonance Tilt Slider",
      body: "Slide the Resonance Tilt angle toward Earth\u2019s 11\xB0 magnetic tilt until the glowing Oscilloscope waves lock together in harmony!"
    },
    {
      id: 3,
      sectionId: "sec-shield",
      title: "Step 4: Test Shield & Synthesize!",
      body: "Tap \u26A1 Test Solar Gust to watch Earth\u2019s magnetic deflector ripple against solar wind, then tap \u2726 Synthesize to trigger the Spectrum Bloom!"
    }
  ];
  var GLOSSARY_ENTRIES = [
    {
      term: "Aurora",
      definition: "Glowing curtains of light high in a planet\u2019s atmosphere, created when charged space particles energize atmospheric gases."
    },
    {
      term: "Solar Wind",
      definition: "A continuous breeze of charged particles streaming outward from the Sun at over a million miles per hour."
    },
    {
      term: "Dipole Field",
      definition: "A global magnetic field shaped like a giant bar magnet with two main poles (Earth, Jupiter, and Saturn)."
    },
    {
      term: "Tilted Offset Field",
      definition: "A lopsided magnetic field tilted sharply and shifted away from the planet\u2019s center (Uranus)."
    },
    {
      term: "Crustal Patches",
      definition: "Localized magnetic umbrellas produced by ancient magnetized rocks in a planet\u2019s crust (Mars)."
    },
    {
      term: "Ultraviolet (UV) Light",
      definition: "High-energy light beyond visible violet. Space telescopes use UV lenses to see hydrogen and CO\u2082 auroras on other worlds."
    },
    {
      term: "Plasma Torus",
      definition: "A glowing donut of electrified gas trapped in orbit around Jupiter, fed by volcanoes on its moon Io."
    },
    {
      term: "Shield Stability (Magnetopause)",
      definition: "How strongly a planet\u2019s magnetic deflector pushes back and ripples when hit by a gust of solar wind."
    }
  ];

  // src/simulation.ts
  var SAVE_KEY = "aurora_gallery_save_v1";
  var AuroraSimulation = class {
    screen = "title";
    activeWorld = "earth";
    selectedGas = "H2";
    // Intentionally starts unmatched on Earth for tutorial step 1
    selectedField = "tilted_offset";
    // Unmatched for tutorial step 2
    tiltDeg = 32;
    spectrumView = "mix";
    synthesizedWorlds = /* @__PURE__ */ new Set();
    seenConcepts = /* @__PURE__ */ new Set();
    tutorialCompleted = false;
    tutorialStep = 0;
    // 0..3
    score = 0;
    // Live physics / wave animation state
    time = 0;
    paused = false;
    gustTestedForWorld = false;
    gustEnergy = 0;
    // 0..1 active gust surge
    shieldRippleAmp = 0;
    // 0..1 spring-damper ripple amplitude on magnetopause
    shieldRippleVel = 0;
    shieldStability = 0.62;
    // 0..1 live gauge readout
    bloomTimer = 0;
    // > 0 during Spectrum Bloom celebration (seconds)
    wasTiltLocked = false;
    particles = [];
    bloomPhotons = [];
    unsubscribeAutoSave = null;
    listeners = /* @__PURE__ */ new Set();
    constructor() {
      this.seedParticles();
    }
    onChange(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    emitChange() {
      for (const fn of this.listeners) fn();
    }
    get world() {
      return WORLDS[this.activeWorld];
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, null);
      if (!raw || typeof raw !== "object") {
        return false;
      }
      const validWorlds = Array.isArray(raw.synthesizedWorlds) ? raw.synthesizedWorlds.filter((w) => WORLD_ORDER.includes(w)) : [];
      this.synthesizedWorlds = new Set(validWorlds);
      this.seenConcepts = new Set(Array.isArray(raw.seenConcepts) ? raw.seenConcepts.map(String) : []);
      this.tutorialCompleted = Boolean(raw.tutorialCompleted);
      this.score = Number.isFinite(raw.score) ? Number(raw.score) : 0;
      if (raw.activeWorld && WORLD_ORDER.includes(raw.activeWorld)) {
        this.activeWorld = raw.activeWorld;
      }
      if (this.synthesizedWorlds.has(this.activeWorld)) {
        this.applyMatchedPreset(this.activeWorld);
      } else {
        this.applyInitialUnmatchedPreset(this.activeWorld);
      }
      this.emitChange();
      return validWorlds.length > 0;
    }
    startAutoSave() {
      if (this.unsubscribeAutoSave) return;
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ [SAVE_KEY]: this.buildSaveData() }),
        { intervalMs: 1e4 }
      );
    }
    buildSaveData() {
      return {
        schemaVersion: 1,
        synthesizedWorlds: Array.from(this.synthesizedWorlds),
        seenConcepts: Array.from(this.seenConcepts),
        tutorialCompleted: this.tutorialCompleted,
        score: this.score,
        activeWorld: this.activeWorld
      };
    }
    persistNow() {
      void saveState(SAVE_KEY, this.buildSaveData());
    }
    enterGallery() {
      this.screen = "playing";
      this.startAutoSave();
      if (this.tutorialCompleted) {
        this.tutorialStep = 4;
      } else if (this.activeWorld === "earth" && !this.synthesizedWorlds.has("earth")) {
        this.applyInitialUnmatchedPreset("earth");
        this.tutorialStep = 0;
      }
      this.emitChange();
    }
    selectWorld(id) {
      if (!WORLDS[id]) return { showConcept: false };
      this.activeWorld = id;
      this.bloomTimer = 0;
      this.bloomPhotons = [];
      this.gustEnergy = 0;
      this.shieldRippleAmp = 0;
      if (this.synthesizedWorlds.has(id)) {
        this.applyMatchedPreset(id);
      } else {
        this.applyInitialUnmatchedPreset(id);
      }
      const worldCfg = WORLDS[id];
      const showConcept = Boolean(worldCfg.conceptIntro && !this.seenConcepts.has(id));
      if (showConcept) {
        this.seenConcepts.add(id);
        this.persistNow();
      }
      this.updateTutorialProgress();
      this.emitChange();
      return { showConcept };
    }
    applyMatchedPreset(id) {
      const w = WORLDS[id];
      this.selectedGas = w.targetGas;
      this.selectedField = w.targetField;
      this.tiltDeg = w.targetTiltDeg;
      this.gustTestedForWorld = true;
      this.wasTiltLocked = true;
      this.shieldStability = w.shieldStrength;
    }
    applyInitialUnmatchedPreset(id) {
      const w = WORLDS[id];
      this.selectedGas = w.targetGas === "O2_N2" ? "H2" : w.targetGas === "H2" ? "O2_N2" : "H2";
      this.selectedField = w.targetField === "dipole" ? "tilted_offset" : w.targetField === "tilted_offset" ? "dipole" : "dipole";
      this.tiltDeg = w.defaultTiltDeg;
      this.gustTestedForWorld = false;
      this.wasTiltLocked = this.isTiltMatched();
      this.shieldStability = Math.max(0.28, w.shieldStrength * 0.55);
    }
    setGas(gas) {
      this.selectedGas = gas;
      this.updateTutorialProgress();
      this.emitChange();
      return this.isGasMatched();
    }
    setField(field) {
      this.selectedField = field;
      this.updateTutorialProgress();
      this.emitChange();
      return this.isFieldMatched();
    }
    setTilt(deg) {
      const clamped = Math.max(0, Math.min(70, Math.round(deg)));
      this.tiltDeg = clamped;
      const locked = this.isTiltMatched();
      const lockedNow = locked && !this.wasTiltLocked;
      this.wasTiltLocked = locked;
      this.updateTutorialProgress();
      this.emitChange();
      return { lockedNow, resonance: this.getResonance() };
    }
    toggleSpectrumView() {
      this.spectrumView = this.spectrumView === "mix" ? "uv" : "mix";
      this.emitChange();
      return this.spectrumView;
    }
    skipTutorial() {
      this.tutorialCompleted = true;
      this.tutorialStep = 4;
      this.persistNow();
      this.emitChange();
    }
    isGasMatched() {
      return this.selectedGas === this.world.targetGas;
    }
    isFieldMatched() {
      return this.selectedField === this.world.targetField;
    }
    isTiltMatched() {
      return Math.abs(this.tiltDeg - this.world.targetTiltDeg) <= this.world.tiltToleranceDeg;
    }
    /** Returns 0..1 resonance alignment for the Optics Wave Oscilloscope */
    getResonance() {
      const diff = Math.abs(this.tiltDeg - this.world.targetTiltDeg);
      const score = Math.max(0, 1 - diff / 38);
      return Math.min(1, Math.pow(score, 1.35));
    }
    isReadyToSynthesize() {
      return this.isGasMatched() && this.isFieldMatched() && this.isTiltMatched() && this.gustTestedForWorld;
    }
    isAllParametersMatched() {
      return this.isGasMatched() && this.isFieldMatched() && this.isTiltMatched();
    }
    triggerSolarGust() {
      this.gustEnergy = 1;
      this.shieldRippleAmp = Math.min(1, this.shieldRippleAmp + 0.85);
      this.shieldRippleVel = 3.2;
      this.gustTestedForWorld = true;
      for (let i = 0; i < 28; i++) {
        this.particles.push({
          x: -3.4 - Math.random() * 1.4,
          y: (Math.random() - 0.5) * 3,
          vx: 2.3 + Math.random() * 1.1,
          vy: (Math.random() - 0.5) * 0.25,
          size: 2.2 + Math.random() * 2.4,
          alpha: 0.95,
          isGust: true,
          funneled: false,
          hueShift: Math.random()
        });
      }
      this.updateTutorialProgress();
      this.emitChange();
    }
    synthesizeCurrentWorld() {
      if (!this.isAllParametersMatched()) {
        return { success: false, newlySynthesized: false, allDone: false };
      }
      if (!this.gustTestedForWorld) {
        this.triggerSolarGust();
      }
      const newlySynthesized = !this.synthesizedWorlds.has(this.activeWorld);
      if (newlySynthesized) {
        this.synthesizedWorlds.add(this.activeWorld);
        this.score += 200;
      } else {
        this.score += 25;
      }
      if (this.activeWorld === "earth" && !this.tutorialCompleted) {
        this.tutorialCompleted = true;
        this.tutorialStep = 4;
      }
      this.bloomTimer = 3.4;
      this.gustEnergy = Math.max(this.gustEnergy, 0.85);
      this.spawnBloomPhotons();
      this.persistNow();
      this.emitChange();
      return {
        success: true,
        newlySynthesized,
        allDone: this.synthesizedWorlds.size === WORLD_ORDER.length
      };
    }
    spawnBloomPhotons() {
      const w = this.world;
      const palette = [
        w.auroraColors.primary,
        w.auroraColors.secondary,
        w.auroraColors.uvPrimary,
        "#ffffff"
      ];
      this.bloomPhotons = [];
      for (let i = 0; i < 56; i++) {
        this.bloomPhotons.push({
          angle: Math.PI * 2 * i / 56 + Math.random() * 0.14,
          radius: 1.05 + Math.random() * 0.25,
          speed: 0.7 + Math.random() * 1.4,
          size: 2 + Math.random() * 3.5,
          life: 0,
          maxLife: 1.8 + Math.random() * 1.4,
          color: palette[i % palette.length]
        });
      }
    }
    updateTutorialProgress() {
      if (this.tutorialCompleted || this.activeWorld !== "earth") return;
      if (!this.isGasMatched()) {
        this.tutorialStep = 0;
      } else if (!this.isFieldMatched()) {
        this.tutorialStep = 1;
      } else if (!this.isTiltMatched()) {
        this.tutorialStep = 2;
      } else {
        this.tutorialStep = 3;
      }
    }
    seedParticles() {
      this.particles = [];
      for (let i = 0; i < 72; i++) {
        this.particles.push(this.createAmbientParticle(true));
      }
    }
    createAmbientParticle(randomX) {
      return {
        x: randomX ? -3.4 + Math.random() * 6.8 : -3.4 - Math.random() * 0.6,
        y: (Math.random() - 0.5) * 3.8,
        vx: 0.95 + Math.random() * 0.65,
        vy: (Math.random() - 0.5) * 0.08,
        size: 1.3 + Math.random() * 1.6,
        alpha: 0.45 + Math.random() * 0.4,
        isGust: false,
        funneled: false,
        hueShift: Math.random()
      };
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.05, Math.max(1e-3, dt));
      this.time += clampedDt;
      if (this.gustEnergy > 0) {
        this.gustEnergy = Math.max(0, this.gustEnergy - clampedDt * 0.42);
      }
      if (this.bloomTimer > 0) {
        this.bloomTimer = Math.max(0, this.bloomTimer - clampedDt);
      }
      const springK = 36;
      const damping = 3.8;
      const accel = -springK * this.shieldRippleAmp - damping * this.shieldRippleVel;
      this.shieldRippleVel += accel * clampedDt;
      this.shieldRippleAmp = Math.max(0, Math.min(1.2, this.shieldRippleAmp + this.shieldRippleVel * clampedDt));
      if (Math.abs(this.shieldRippleAmp) < 5e-3 && Math.abs(this.shieldRippleVel) < 0.02) {
        this.shieldRippleAmp = 0;
        this.shieldRippleVel = 0;
      }
      const fieldFactor = this.isFieldMatched() ? 1 : 0.58;
      const tiltFactor = 0.65 + 0.35 * this.getResonance();
      const gustDip = this.gustEnergy * (1 - this.world.shieldStrength * 0.55) * 0.24;
      const targetStability = Math.max(
        0.18,
        Math.min(1, this.world.shieldStrength * fieldFactor * tiltFactor - gustDip)
      );
      this.shieldStability += (targetStability - this.shieldStability) * Math.min(1, clampedDt * 5);
      const bowRadius = this.selectedField === "crustal_patches" ? 1.18 : 1.95;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        const dist = Math.hypot(p.x, p.y);
        if (p.x < 0.3 && dist < bowRadius && dist > 0.85) {
          if (this.selectedField !== "crustal_patches") {
            if (Math.abs(p.y) < 0.52 && !p.funneled) {
              p.funneled = true;
            }
            if (p.funneled) {
              const poleSign = p.y >= 0 ? 1 : -1;
              const tiltRad = this.tiltDeg * Math.PI / 180;
              const poleX = Math.sin(tiltRad) * poleSign * 0.9;
              const poleY = -Math.cos(tiltRad) * poleSign * 0.95;
              p.vx += (poleX - p.x) * 3.8 * clampedDt;
              p.vy += (poleY - p.y) * 3.8 * clampedDt;
            } else {
              const pushY = p.y >= 0 ? 1 : -1;
              p.vy += pushY * (2.6 + this.shieldRippleAmp * 2.2) * clampedDt;
              p.vx *= 1 - 0.35 * clampedDt;
            }
          } else {
            if (dist < 1.22) {
              const pushY = p.y >= 0 ? 0.8 : -0.8;
              p.vy += pushY * 1.4 * clampedDt;
            }
          }
        }
        if (dist < 0.94 || p.x > 3.6 || Math.abs(p.y) > 2.6) {
          if (p.isGust) {
            this.particles.splice(i, 1);
          } else {
            Object.assign(p, this.createAmbientParticle(false));
          }
        }
      }
      for (let i = this.bloomPhotons.length - 1; i >= 0; i--) {
        const ph = this.bloomPhotons[i];
        ph.life += clampedDt;
        ph.radius += ph.speed * clampedDt;
        ph.angle += 0.32 * clampedDt;
        if (ph.life >= ph.maxLife) {
          this.bloomPhotons.splice(i, 1);
        }
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 5,
        player: {
          activeWorld: this.activeWorld,
          selectedGas: this.selectedGas,
          selectedField: this.selectedField,
          tiltDeg: this.tiltDeg,
          resonance: Math.round(this.getResonance() * 100),
          shieldStability: Math.round(this.shieldStability * 100),
          gustTested: this.gustTestedForWorld,
          spectrumView: this.spectrumView,
          synthesizedCount: this.synthesizedWorlds.size,
          synthesizedWorlds: Array.from(this.synthesizedWorlds),
          tutorialStep: this.tutorialStep,
          tutorialCompleted: this.tutorialCompleted,
          readyToSynthesize: this.isReadyToSynthesize()
        }
      };
    }
  };

  // src/renderer.ts
  var AuroraRenderer = class {
    canvas;
    ctx;
    bgImage;
    bgReady = false;
    width = 1280;
    height = 720;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = context;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/bg_cosmos.png";
    }
    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    }
    /** Computes responsive planet center & radius so it never collides with HUD or control deck */
    getStageMetrics(isTitle) {
      const w = this.width;
      const h = this.height;
      const isPortrait = w <= 680 && h > w;
      if (isTitle) {
        const r2 = Math.min(w, h) * 0.24;
        return { cx: w * 0.5, cy: h * 0.5, r: Math.max(70, Math.min(185, r2)), isPortrait };
      }
      if (isPortrait) {
        const r2 = Math.min(w * 0.23, h * 0.125);
        return { cx: w * 0.5, cy: h * 0.35, r: Math.max(54, Math.min(105, r2)), isPortrait };
      }
      const deckWidth = w <= 900 ? 305 : 356;
      const usableW = Math.max(320, w - deckWidth);
      const cx = usableW * 0.52;
      const cy = h * 0.52;
      const r = Math.min(usableW * 0.21, h * 0.24);
      return { cx, cy, r: Math.max(58, Math.min(148, r)), isPortrait };
    }
    render(sim) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx, sim);
      const { cx, cy, r, isPortrait } = this.getStageMetrics(sim.screen === "title");
      const world = sim.world;
      const isTitle = sim.screen === "title";
      const effectiveField = isTitle ? world.targetField : sim.selectedField;
      const tiltRad = (isTitle ? world.targetTiltDeg : sim.tiltDeg) * Math.PI / 180;
      const isUvMode = sim.spectrumView === "uv";
      const gasPal = GAS_PALETTES[isTitle ? world.targetGas : sim.selectedGas];
      const primaryColor = isUvMode ? world.auroraColors.uvPrimary : gasPal.primary;
      const secondaryColor = isUvMode ? world.auroraColors.uvSecondary : gasPal.secondary;
      const resonance = isTitle ? 1 : sim.getResonance();
      const matchBonus = isTitle ? 1.15 : (sim.isGasMatched() ? 0.35 : 0.15) + (sim.isFieldMatched() ? 0.25 : 0.1) + resonance * 0.4;
      const auroraIntensity = Math.min(1.4, matchBonus + sim.gustEnergy * 0.55 + (sim.bloomTimer > 0 ? 0.45 : 0));
      this.drawSolarWindGlow(ctx, cx, cy, r, sim);
      this.drawMagnetopauseDeflector(ctx, cx, cy, r, sim, effectiveField);
      this.drawMagneticFieldLines(ctx, cx, cy, r, tiltRad, sim, primaryColor, effectiveField);
      if (world.hasRings) {
        this.drawPlanetaryRings(ctx, cx, cy, r, world, false);
      }
      if (world.hasIoTorus) {
        this.drawIoPlasmaTorus(ctx, cx, cy, r, sim.time, false);
      }
      this.drawSolarParticles(ctx, cx, cy, r, sim, primaryColor);
      this.drawPlanetBody(ctx, cx, cy, r, world, sim.time, isUvMode);
      this.drawAuroraCurtains(ctx, cx, cy, r, tiltRad, sim, primaryColor, secondaryColor, auroraIntensity, effectiveField);
      if (world.hasRings) {
        this.drawPlanetaryRings(ctx, cx, cy, r, world, true);
      }
      if (world.hasIoTorus) {
        this.drawIoPlasmaTorus(ctx, cx, cy, r, sim.time, true);
      }
      if (sim.bloomTimer > 0 || sim.bloomPhotons.length > 0) {
        this.drawSpectrumBloom(ctx, cx, cy, r, sim, primaryColor, secondaryColor);
      }
      if (sim.screen === "playing") {
        this.drawOscilloscope(ctx, sim, primaryColor, secondaryColor, isPortrait);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, sim) {
      const w = this.width;
      const h = this.height;
      if (this.bgReady) {
        const imgRatio = this.bgImage.width / this.bgImage.height;
        const viewRatio = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewRatio > imgRatio) {
          drawH = w / imgRatio;
          oy = (h - drawH) * 0.5;
        } else {
          drawW = h * imgRatio;
          ox = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
      } else {
        const grad = ctx.createRadialGradient(w * 0.45, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
        grad.addColorStop(0, "#0d1538");
        grad.addColorStop(1, "#050816");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      if (sim.spectrumView === "uv") {
        ctx.fillStyle = "rgba(46, 16, 101, 0.28)";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.save();
      for (let i = 0; i < 36; i++) {
        const sx = i * 197.3 % 1 * w;
        const sy = i * 311.7 % 1 * h;
        const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(sim.time * (1.2 + i % 5 * 0.4) + i));
        ctx.fillStyle = `rgba(210, 232, 255, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 6 === 0 ? 1.7 : 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawSolarWindGlow(ctx, cx, cy, r, sim) {
      const leftX = Math.max(0, cx - r * 3.4);
      const gustBoost = 0.12 + sim.gustEnergy * 0.26;
      const grad = ctx.createRadialGradient(leftX, cy, 10, leftX, cy, r * 2.8);
      grad.addColorStop(0, `rgba(251, 191, 36, ${gustBoost.toFixed(2)})`);
      grad.addColorStop(0.45, `rgba(56, 189, 248, ${(gustBoost * 0.45).toFixed(2)})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawMagnetopauseDeflector(ctx, cx, cy, r, sim, effectiveField) {
      const isCrustal = effectiveField === "crustal_patches";
      const bowR = isCrustal ? r * 1.24 : r * 2.02;
      const ripple = sim.shieldRippleAmp;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const layers = isCrustal ? 1 : 2;
      for (let layer = 0; layer < layers; layer++) {
        ctx.beginPath();
        const steps = 48;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const angle = Math.PI * 0.55 + t * Math.PI * 0.9;
          const wave = Math.sin(t * Math.PI * 8 - sim.time * 12) * ripple * r * 0.12 + Math.sin(t * Math.PI * 3 + sim.time * 3) * r * 0.02;
          const rad = bowR + layer * r * 0.14 + wave;
          const px = cx + Math.cos(angle) * rad * (isCrustal ? 1 : 1.08);
          const py = cy + Math.sin(angle) * rad * (isCrustal ? 1 : 1.18);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        const alpha = (isCrustal ? 0.22 : 0.34) + ripple * 0.52 - layer * 0.12;
        ctx.strokeStyle = ripple > 0.15 ? `rgba(78, 242, 224, ${Math.min(0.95, alpha).toFixed(2)})` : `rgba(96, 165, 250, ${Math.max(0.12, alpha).toFixed(2)})`;
        ctx.lineWidth = (layer === 0 ? 2.5 : 1.4) + ripple * 2.4;
        if (isCrustal) {
          ctx.setLineDash([6, 8]);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    drawMagneticFieldLines(ctx, cx, cy, r, tiltRad, sim, accentColor, effectiveField) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const pulse = 0.72 + 0.28 * Math.sin(sim.time * 3.2);
      const baseAlpha = (0.28 + sim.getResonance() * 0.28 + sim.gustEnergy * 0.25) * pulse;
      if (effectiveField === "crustal_patches") {
        const patchAngles = [0.65, 1.35, 2.05, 2.75, 3.55, 4.35];
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.8;
        for (let i = 0; i < patchAngles.length; i++) {
          const a = patchAngles[i] + tiltRad * 0.65;
          const span = 0.26 + i % 2 * 0.1;
          const archH = r * (1.28 + i % 3 * 0.14 + sim.shieldRippleAmp * 0.12);
          const x1 = cx + Math.cos(a - span) * r * 0.96;
          const y1 = cy + Math.sin(a - span) * r * 0.96;
          const x2 = cx + Math.cos(a + span) * r * 0.96;
          const y2 = cy + Math.sin(a + span) * r * 0.96;
          const mx = cx + Math.cos(a) * archH;
          const my = cy + Math.sin(a) * archH;
          ctx.globalAlpha = baseAlpha * 1.15;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(mx, my, x2, y2);
          ctx.stroke();
          const mx2 = cx + Math.cos(a) * (r * 1.16);
          const my2 = cy + Math.sin(a) * (r * 1.16);
          ctx.globalAlpha = baseAlpha * 0.7;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(mx2, my2, x2, y2);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      const isOffset = effectiveField === "tilted_offset";
      const offsetX = isOffset ? r * 0.28 : 0;
      const offsetY = isOffset ? -r * 0.22 : 0;
      ctx.translate(cx + offsetX, cy + offsetY);
      ctx.rotate(tiltRad);
      const shells = isOffset ? [1.55, 2.15, 2.85] : [1.48, 2.05, 2.68];
      for (let s = 0; s < shells.length; s++) {
        const L = shells[s] * r;
        const rippleBoost = sim.shieldRippleAmp * r * 0.1 * Math.sin(sim.time * 10 + s);
        ctx.globalAlpha = Math.max(0.14, baseAlpha - s * 0.08);
        ctx.strokeStyle = s === 0 ? accentColor : "#60a5fa";
        ctx.lineWidth = s === 0 ? 2.1 : 1.4;
        for (const side of [-1, 1]) {
          const asym = isOffset && side === 1 ? 1.18 : 1;
          ctx.beginPath();
          const steps = 44;
          for (let i = 0; i <= steps; i++) {
            const theta = i / steps * Math.PI;
            const sinT = Math.sin(theta);
            const rad = (L * asym + rippleBoost) * sinT * sinT;
            const px = side * rad * Math.sin(theta);
            const py = -rad * Math.cos(theta);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.48);
      ctx.lineTo(0, r * 1.48);
      ctx.stroke();
      ctx.restore();
    }
    drawSolarParticles(ctx, cx, cy, r, sim, accentColor) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const p of sim.particles) {
        const px = cx + p.x * r;
        const py = cy + p.y * r;
        const tailLen = p.isGust ? 18 : 9;
        ctx.strokeStyle = p.isGust ? `rgba(125, 249, 255, ${p.alpha.toFixed(2)})` : p.funneled ? accentColor : `rgba(253, 224, 71, ${(p.alpha * 0.72).toFixed(2)})`;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - p.vx * tailLen, py - p.vy * tailLen);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawPlanetBody(ctx, cx, cy, r, world, time, isUvMode) {
      ctx.save();
      const halo = ctx.createRadialGradient(cx, cy, r * 0.88, cx, cy, r * 1.22);
      halo.addColorStop(0, world.planetColors.atmosphere);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const grad = ctx.createRadialGradient(cx - r * 0.42, cy - r * 0.25, r * 0.1, cx, cy, r * 1.15);
      if (isUvMode) {
        grad.addColorStop(0, "#312e81");
        grad.addColorStop(0.55, "#1e1b4b");
        grad.addColorStop(1, "#09071a");
      } else {
        grad.addColorStop(0, world.planetColors.coreLight);
        grad.addColorStop(0.55, world.planetColors.coreMid);
        grad.addColorStop(1, world.planetColors.coreDark);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      const drift = time * 6 % (r * 2);
      if (!isUvMode) {
        if (world.id === "earth") {
          ctx.fillStyle = "rgba(34, 197, 94, 0.55)";
          ctx.beginPath();
          ctx.ellipse(cx - r * 0.28 + drift * 0.08, cy - r * 0.18, r * 0.34, r * 0.2, 0.3, 0, Math.PI * 2);
          ctx.ellipse(cx + r * 0.22 - drift * 0.04, cy + r * 0.24, r * 0.28, r * 0.16, -0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
          ctx.beginPath();
          ctx.ellipse(cx - r * 0.1, cy - r * 0.42, r * 0.45, r * 0.08, -0.1, 0, Math.PI * 2);
          ctx.ellipse(cx + r * 0.15, cy + r * 0.06, r * 0.38, r * 0.07, 0.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (world.id === "jupiter") {
          const bands = [-0.62, -0.34, -0.06, 0.24, 0.54];
          for (let i = 0; i < bands.length; i++) {
            ctx.fillStyle = i % 2 === 0 ? "rgba(180, 83, 9, 0.42)" : "rgba(254, 243, 199, 0.32)";
            ctx.fillRect(cx - r, cy + bands[i] * r, r * 2, r * 0.16);
          }
          ctx.fillStyle = "rgba(220, 68, 55, 0.65)";
          ctx.beginPath();
          ctx.ellipse(cx - r * 0.18, cy + r * 0.28, r * 0.22, r * 0.12, -0.06, 0, Math.PI * 2);
          ctx.fill();
        } else if (world.id === "saturn") {
          const bands = [-0.5, -0.2, 0.12, 0.45];
          for (let i = 0; i < bands.length; i++) {
            ctx.fillStyle = i % 2 === 0 ? "rgba(254, 240, 138, 0.24)" : "rgba(161, 98, 7, 0.24)";
            ctx.fillRect(cx - r, cy + bands[i] * r, r * 2, r * 0.14);
          }
        } else if (world.id === "mars") {
          ctx.fillStyle = "rgba(92, 32, 18, 0.45)";
          ctx.beginPath();
          ctx.ellipse(cx - r * 0.15, cy + r * 0.12, r * 0.44, r * 0.22, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(241, 245, 249, 0.68)";
          ctx.beginPath();
          ctx.ellipse(cx, cy - r * 0.92, r * 0.34, r * 0.1, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const shade = ctx.createLinearGradient(cx - r * 0.2, cy, cx + r, cy);
      shade.addColorStop(0, "rgba(0, 0, 0, 0)");
      shade.addColorStop(0.55, "rgba(4, 7, 22, 0.35)");
      shade.addColorStop(1, "rgba(3, 5, 18, 0.78)");
      ctx.fillStyle = shade;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = isUvMode ? "rgba(192, 132, 252, 0.5)" : "rgba(186, 230, 253, 0.38)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawPlanetaryRings(ctx, cx, cy, r, world, frontHalf) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(world.ringTiltRad ?? -0.24);
      const startAngle = frontHalf ? 0 : Math.PI;
      const endAngle = frontHalf ? Math.PI : Math.PI * 2;
      const isUranus = world.id === "uranus";
      const rings = isUranus ? [
        { rx: r * 1.48, ry: r * 0.32, w: 2.2, color: "rgba(165, 243, 252, 0.32)" },
        { rx: r * 1.66, ry: r * 0.36, w: 1.5, color: "rgba(125, 211, 252, 0.24)" }
      ] : [
        { rx: r * 1.45, ry: r * 0.36, w: r * 0.14, color: "rgba(253, 230, 138, 0.34)" },
        { rx: r * 1.72, ry: r * 0.43, w: r * 0.18, color: "rgba(217, 179, 114, 0.44)" },
        { rx: r * 1.98, ry: r * 0.49, w: r * 0.08, color: "rgba(254, 243, 199, 0.26)" }
      ];
      for (const ring of rings) {
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.w;
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, startAngle, endAngle);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawIoPlasmaTorus(ctx, cx, cy, r, time, frontHalf) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(cx, cy);
      ctx.rotate(0.12);
      const rx = r * 1.72;
      const ry = r * 0.42;
      const startAngle = frontHalf ? 0 : Math.PI;
      const endAngle = frontHalf ? Math.PI : Math.PI * 2;
      ctx.strokeStyle = "rgba(251, 191, 36, 0.22)";
      ctx.lineWidth = r * 0.16;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
      ctx.stroke();
      ctx.strokeStyle = "rgba(192, 132, 252, 0.36)";
      ctx.lineWidth = r * 0.06;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
      ctx.stroke();
      const ioAngle = time * 0.85;
      const isIoFront = Math.sin(ioAngle) >= 0;
      if (isIoFront === frontHalf) {
        const ix = Math.cos(ioAngle) * rx;
        const iy = Math.sin(ioAngle) * ry;
        ctx.strokeStyle = "rgba(56, 242, 255, 0.52)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.quadraticCurveTo(ix * 0.65, -r * 1.1, 0, -r * 0.96);
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(ix, iy, Math.max(4.5, r * 0.065), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawAuroraCurtains(ctx, cx, cy, r, tiltRad, sim, primaryColor, secondaryColor, intensity, effectiveField) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if (effectiveField === "crustal_patches") {
        const patchAngles = [0.65, 1.35, 2.05, 2.75, 3.55, 4.35];
        for (let i = 0; i < patchAngles.length; i++) {
          const a = patchAngles[i] + tiltRad * 0.65;
          const px = cx + Math.cos(a) * r * 1.03;
          const py = cy + Math.sin(a) * r * 1.03;
          const flicker = 0.65 + 0.35 * Math.sin(sim.time * 5.2 + i * 1.7);
          const glowR = r * (0.2 + 0.14 * intensity) * flicker;
          const grad = ctx.createRadialGradient(px, py, 2, px, py, glowR);
          grad.addColorStop(0, primaryColor);
          grad.addColorStop(0.5, secondaryColor);
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.globalAlpha = Math.min(0.95, 0.5 * intensity * flicker);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }
      const isOffset = effectiveField === "tilted_offset";
      const offsetX = isOffset ? r * 0.22 : 0;
      const offsetY = isOffset ? -r * 0.16 : 0;
      ctx.translate(cx + offsetX, cy + offsetY);
      ctx.rotate(tiltRad);
      for (const pole of [-1, 1]) {
        const poleY = pole * r * 0.94;
        const ovalRx = r * (isOffset ? 0.36 : 0.45);
        const ovalRy = r * 0.11;
        const curtainH = r * (0.34 + 0.24 * intensity);
        const auraGrad = ctx.createRadialGradient(0, poleY + pole * curtainH * 0.32, r * 0.05, 0, poleY + pole * curtainH * 0.32, ovalRx * 1.65);
        auraGrad.addColorStop(0, primaryColor);
        auraGrad.addColorStop(0.48, secondaryColor);
        auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.globalAlpha = Math.min(0.65, 0.28 * intensity);
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.ellipse(0, poleY + pole * curtainH * 0.26, ovalRx * 1.55, curtainH * 0.95, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let layer = 0; layer < 2; layer++) {
          const segs = 36;
          const hScale = layer === 0 ? 1 : 0.72;
          const sheetGrad = ctx.createLinearGradient(0, poleY, 0, poleY + pole * curtainH * hScale * 1.15);
          sheetGrad.addColorStop(0, primaryColor);
          sheetGrad.addColorStop(0.45, layer === 0 ? primaryColor : secondaryColor);
          sheetGrad.addColorStop(0.82, secondaryColor);
          sheetGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const a = Math.PI + u * Math.PI;
            const bx = Math.cos(a) * ovalRx * (layer === 0 ? 1 : 0.86);
            const by = poleY + Math.sin(a) * ovalRy * pole;
            if (i === 0) ctx.moveTo(bx, by);
            else ctx.lineTo(bx, by);
          }
          for (let i = segs; i >= 0; i--) {
            const u = i / segs;
            const a = Math.PI + u * Math.PI;
            const wave = Math.sin(u * Math.PI * 5 + sim.time * (3.2 + layer) + pole) * r * 0.075 + Math.sin(u * Math.PI * 9 - sim.time * 4.5 + layer * 2) * r * 0.035;
            const tx = Math.cos(a) * ovalRx * (layer === 0 ? 1.2 : 1.04) + wave * 0.25;
            const ty = poleY + Math.sin(a) * ovalRy * pole + pole * (curtainH * hScale + wave);
            ctx.lineTo(tx, ty);
          }
          ctx.closePath();
          ctx.globalAlpha = Math.min(0.62, (layer === 0 ? 0.36 : 0.28) * intensity);
          ctx.fillStyle = sheetGrad;
          ctx.fill();
        }
        const rayCount = 24;
        for (let i = 0; i < rayCount; i++) {
          const u = i / (rayCount - 1);
          const a = Math.PI + u * Math.PI;
          const rx = Math.cos(a) * ovalRx;
          const ry = poleY + Math.sin(a) * ovalRy * pole;
          const shimmer = 0.45 + 0.55 * Math.sin(sim.time * 5 + i * 1.15 + pole);
          const h = curtainH * (0.65 + 0.45 * shimmer);
          const tipX = rx * 1.18 + Math.sin(sim.time * 3.5 + i) * r * 0.03;
          const tipY = ry + pole * h;
          const rGrad = ctx.createLinearGradient(rx, ry, tipX, tipY);
          rGrad.addColorStop(0, "#ffffff");
          rGrad.addColorStop(0.25, primaryColor);
          rGrad.addColorStop(0.7, secondaryColor);
          rGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.strokeStyle = rGrad;
          ctx.globalAlpha = Math.min(0.68, 0.32 * intensity * shimmer);
          ctx.lineWidth = Math.max(1.4, r * 0.018);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();
        }
        ctx.globalAlpha = Math.min(0.95, 0.58 * intensity);
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = Math.max(2.2, r * 0.032);
        ctx.beginPath();
        ctx.ellipse(0, poleY, ovalRx, ovalRy, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawSpectrumBloom(ctx, cx, cy, r, sim, primaryColor, secondaryColor) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if (sim.bloomTimer > 0) {
        const progress = 1 - sim.bloomTimer / 3.4;
        for (let i = 0; i < 3; i++) {
          const p = Math.max(0, progress - i * 0.14);
          if (p <= 0 || p >= 1) continue;
          const ringR = r * (1.05 + p * 2.4);
          ctx.globalAlpha = (1 - p) * 0.72;
          ctx.strokeStyle = i % 2 === 0 ? primaryColor : secondaryColor;
          ctx.lineWidth = (1 - p) * 7 + 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      for (const ph of sim.bloomPhotons) {
        const t = ph.life / ph.maxLife;
        const px = cx + Math.cos(ph.angle) * ph.radius * r;
        const py = cy + Math.sin(ph.angle) * ph.radius * r;
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.92;
        ctx.fillStyle = ph.color;
        ctx.beginPath();
        ctx.arc(px, py, ph.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawOscilloscope(ctx, sim, primaryColor, secondaryColor, isPortrait) {
      if (this.height < 420 && !isPortrait) return;
      const boxW = isPortrait ? Math.min(268, this.width - 28) : 256;
      const boxH = isPortrait ? 58 : 84;
      const x = isPortrait ? (this.width - boxW) * 0.5 : 18;
      const y = isPortrait ? this.height * 0.56 - boxH : this.height - boxH - 18;
      const safeY = isPortrait ? Math.min(y, this.height * 0.57 - boxH) : y;
      ctx.save();
      ctx.fillStyle = "rgba(7, 13, 32, 0.8)";
      ctx.strokeStyle = sim.isTiltMatched() ? "rgba(74, 222, 128, 0.72)" : "rgba(114, 214, 255, 0.34)";
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, x, safeY, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#9fb7d6";
      ctx.fillText(isPortrait ? "WAVE OSCILLOSCOPE" : "OPTICS WAVE OSCILLOSCOPE", x + 10, safeY + 16);
      const locked = sim.isTiltMatched();
      ctx.fillStyle = locked ? "#4ade80" : "#fbbf24";
      ctx.textAlign = "right";
      ctx.fillText(locked ? "LOCKED" : `TARGET ${sim.world.targetTiltDeg}\xB0`, x + boxW - 10, safeY + 16);
      ctx.textAlign = "left";
      const midY = safeY + boxH * 0.62;
      const amp = boxH * 0.24;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 10, midY);
      ctx.lineTo(x + boxW - 10, midY);
      ctx.stroke();
      const targetFreq = 0.045 + sim.world.targetTiltDeg / 70 * 0.045;
      const playerFreq = 0.045 + sim.tiltDeg / 70 * 0.045;
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let px = 0; px <= boxW - 20; px += 3) {
        const wy = midY + Math.sin(px * targetFreq - sim.time * 4.2) * amp;
        if (px === 0) ctx.moveTo(x + 10 + px, wy);
        else ctx.lineTo(x + 10 + px, wy);
      }
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = locked ? primaryColor : secondaryColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let px = 0; px <= boxW - 20; px += 3) {
        const phaseOffset = (sim.tiltDeg - sim.world.targetTiltDeg) * 0.07;
        const wy = midY + Math.sin(px * playerFreq - sim.time * 4.2 + phaseOffset) * amp;
        if (px === 0) ctx.moveTo(x + 10 + px, wy);
        else ctx.lineTo(x + 10 + px, wy);
      }
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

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
        const loaded2 = [];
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
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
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
        return { loaded: loaded2, failed };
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

  // src/audio.ts
  var audioManager = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.72,
    muteStorageKey: "planetary_aurora_gallery_mute",
    defaultSfxMinGapMs: 45
  });
  var loaded = false;
  var bgmStarted = false;
  var humOsc = null;
  var humGain = null;
  var humStopTimer = null;
  async function initAudioOnGesture() {
    audioManager.unlock();
    if (!loaded) {
      loaded = true;
      await audioManager.load({
        bgm: "assets/audio/cosmic_aurora_bgm.mp3",
        click: "assets/audio/sfx_click.wav",
        lock: "assets/audio/sfx_lock.wav",
        ripple: "assets/audio/sfx_ripple.wav",
        bloom: "assets/audio/sfx_bloom.wav",
        mismatch: "assets/audio/sfx_mismatch.wav"
      });
    }
    if (!bgmStarted) {
      bgmStarted = true;
      audioManager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 1200 });
    }
  }
  function playClick() {
    audioManager.playSfx("click", { volume: 0.55, jitter: 0.05 });
  }
  function playLock() {
    audioManager.playSfx("lock", { volume: 0.72, minGapMs: 140 });
  }
  function playRipple() {
    audioManager.playSfx("ripple", { volume: 0.78, minGapMs: 220 });
  }
  function playBloom() {
    audioManager.playSfx("bloom", { volume: 0.85, minGapMs: 300 });
  }
  function playMismatch() {
    audioManager.playSfx("mismatch", { volume: 0.48, minGapMs: 180 });
  }
  function pulseResonanceHum(resonance01) {
    const ctx = audioManager.context;
    const dest = audioManager.sfxGain;
    if (!ctx || !dest || audioManager.isMuted()) return;
    const now = ctx.currentTime;
    if (!humOsc || !humGain) {
      humOsc = ctx.createOscillator();
      humGain = ctx.createGain();
      humOsc.type = "triangle";
      humGain.gain.setValueAtTime(1e-4, now);
      humOsc.connect(humGain);
      humGain.connect(dest);
      humOsc.start(now);
    }
    const targetFreq = 190 + resonance01 * 330;
    humOsc.frequency.setTargetAtTime(targetFreq, now, 0.03);
    humGain.gain.setTargetAtTime(0.055 + resonance01 * 0.05, now, 0.03);
    if (humStopTimer !== null) {
      window.clearTimeout(humStopTimer);
    }
    humStopTimer = window.setTimeout(() => {
      if (humGain && audioManager.context) {
        humGain.gain.setTargetAtTime(1e-4, audioManager.context.currentTime, 0.08);
      }
    }, 180);
  }
  function toggleMute() {
    return audioManager.toggleMute();
  }
  function isMuted() {
    return audioManager.isMuted();
  }

  // src/ui.ts
  var AuroraUI = class {
    sim;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-gallery");
    hudRoot = document.getElementById("hud-root");
    worldTabsEl = document.getElementById("world-tabs");
    progressEl = document.getElementById("gallery-progress");
    btnUvLens = document.getElementById("btn-uv-lens");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    hudWorldName = document.getElementById("hud-world-name");
    hudWorldBadge = document.getElementById("hud-world-badge");
    hudWorldSub = document.getElementById("hud-world-sub");
    tutorialCard = document.getElementById("tutorial-card");
    tutorialStepPill = document.getElementById("tutorial-step-pill");
    tutorialTitle = document.getElementById("tutorial-title");
    tutorialBody = document.getElementById("tutorial-body");
    btnTutorialSkip = document.getElementById("btn-tutorial-skip");
    secGas = document.getElementById("sec-gas");
    secField = document.getElementById("sec-field");
    secTilt = document.getElementById("sec-tilt");
    secShield = document.getElementById("sec-shield");
    badgeGas = document.getElementById("badge-gas");
    badgeField = document.getElementById("badge-field");
    badgeTilt = document.getElementById("badge-tilt");
    badgeShield = document.getElementById("badge-shield");
    gasButtons;
    fieldButtons;
    tiltSlider = document.getElementById("tilt-slider");
    btnTiltMinus = document.getElementById("btn-tilt-minus");
    btnTiltPlus = document.getElementById("btn-tilt-plus");
    tiltDegVal = document.getElementById("tilt-deg-val");
    resonancePct = document.getElementById("resonance-pct");
    shieldBarFill = document.getElementById("shield-bar-fill");
    btnTestGust = document.getElementById("btn-test-gust");
    btnSynthesize = document.getElementById("btn-synthesize");
    consoleHint = document.getElementById("console-hint");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalKicker = document.getElementById("modal-kicker");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalRealworldBox = document.getElementById("modal-realworld-box");
    modalRealworldTitle = document.getElementById("modal-realworld-title");
    modalRealworldText = document.getElementById("modal-realworld-text");
    modalVocabList = document.getElementById("modal-vocab-list");
    modalActions = document.getElementById("modal-actions");
    tabButtons = /* @__PURE__ */ new Map();
    sciencePopupTimer = null;
    constructor(sim) {
      this.sim = sim;
      this.gasButtons = Array.from(document.querySelectorAll("#gas-choices .choice-btn"));
      this.fieldButtons = Array.from(document.querySelectorAll("#field-choices .choice-btn"));
      this.buildWorldTabs();
      this.bindEvents();
      this.sim.onChange(() => this.sync());
      this.sync();
    }
    setHasSavedProgress(hasProgress) {
      this.btnStart.textContent = hasProgress ? "CONTINUE GALLERY" : "ENTER GALLERY";
    }
    buildWorldTabs() {
      this.worldTabsEl.innerHTML = "";
      for (const id of WORLD_ORDER) {
        const w = WORLDS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "world-tab";
        btn.dataset.world = id;
        btn.innerHTML = `<span class="status-dot"></span><span>${w.name}</span>`;
        btn.addEventListener("click", () => {
          void initAudioOnGesture();
          playClick();
          this.switchWorld(id);
        });
        this.worldTabsEl.appendChild(btn);
        this.tabButtons.set(id, btn);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        void initAudioOnGesture();
        playClick();
        this.sim.enterGallery();
      });
      this.btnUvLens.addEventListener("click", () => {
        void initAudioOnGesture();
        playClick();
        this.sim.toggleSpectrumView();
      });
      this.btnGuide.addEventListener("click", () => {
        void initAudioOnGesture();
        playClick();
        this.openGlossaryModal();
      });
      this.btnMute.addEventListener("click", () => {
        void initAudioOnGesture();
        toggleMute();
        this.updateMuteButton();
      });
      this.btnTutorialSkip.addEventListener("click", () => {
        playClick();
        this.sim.skipTutorial();
      });
      for (const btn of this.gasButtons) {
        btn.addEventListener("click", () => {
          void initAudioOnGesture();
          const gas = btn.dataset.gas;
          const matched = this.sim.setGas(gas);
          if (matched) playLock();
          else playMismatch();
        });
      }
      for (const btn of this.fieldButtons) {
        btn.addEventListener("click", () => {
          void initAudioOnGesture();
          const field = btn.dataset.field;
          const matched = this.sim.setField(field);
          if (matched) playLock();
          else playMismatch();
        });
      }
      this.tiltSlider.addEventListener("input", () => {
        void initAudioOnGesture();
        const val = Number(this.tiltSlider.value);
        const { lockedNow, resonance } = this.sim.setTilt(val);
        pulseResonanceHum(resonance);
        if (lockedNow) playLock();
      });
      this.btnTiltMinus.addEventListener("click", () => {
        void initAudioOnGesture();
        const { lockedNow, resonance } = this.sim.setTilt(this.sim.tiltDeg - 1);
        pulseResonanceHum(resonance);
        if (lockedNow) playLock();
        else playClick();
      });
      this.btnTiltPlus.addEventListener("click", () => {
        void initAudioOnGesture();
        const { lockedNow, resonance } = this.sim.setTilt(this.sim.tiltDeg + 1);
        pulseResonanceHum(resonance);
        if (lockedNow) playLock();
        else playClick();
      });
      this.btnTestGust.addEventListener("click", () => {
        void initAudioOnGesture();
        playRipple();
        this.sim.triggerSolarGust();
        navigator.vibrate?.(18);
      });
      this.btnSynthesize.addEventListener("click", () => {
        void initAudioOnGesture();
        this.attemptSynthesize();
      });
    }
    switchWorld(id) {
      if (this.sciencePopupTimer !== null) {
        window.clearTimeout(this.sciencePopupTimer);
        this.sciencePopupTimer = null;
      }
      const { showConcept } = this.sim.selectWorld(id);
      if (showConcept) {
        const intro = WORLDS[id].conceptIntro;
        if (intro) {
          this.showModal({
            kicker: intro.kicker,
            title: intro.title,
            body: intro.body,
            vocab: intro.vocab,
            primaryLabel: `Explore ${WORLDS[id].name}`
          });
        }
      }
    }
    attemptSynthesize() {
      const result = this.sim.synthesizeCurrentWorld();
      if (!result.success) {
        playMismatch();
        return false;
      }
      playBloom();
      navigator.vibrate?.([20, 40, 25]);
      const world = this.sim.world;
      if (this.sciencePopupTimer !== null) {
        window.clearTimeout(this.sciencePopupTimer);
      }
      this.sciencePopupTimer = window.setTimeout(() => {
        this.sciencePopupTimer = null;
        const nextUnsynthesized = WORLD_ORDER.find((w) => !this.sim.synthesizedWorlds.has(w));
        const allDone = this.sim.synthesizedWorlds.size === WORLD_ORDER.length;
        this.showModal({
          kicker: allDone ? "\u2605 Master Space-Weather Artist \u2014 Gallery Complete!" : `\u2726 Spectrum Bloom \xB7 ${world.name} Synthesized!`,
          title: world.sciencePopup.title,
          body: world.sciencePopup.summary,
          realWorldTitle: world.sciencePopup.realWorldToolTitle,
          realWorldText: world.sciencePopup.realWorldToolText,
          vocab: world.sciencePopup.vocab,
          primaryLabel: nextUnsynthesized ? `Next: ${WORLDS[nextUnsynthesized].name} \u2192` : "Keep Exploring Gallery",
          onPrimary: () => {
            if (nextUnsynthesized) {
              this.switchWorld(nextUnsynthesized);
            }
          },
          secondaryLabel: nextUnsynthesized ? "Stay Here" : void 0
        });
      }, 950);
      return true;
    }
    openGlossaryModal() {
      this.showModal({
        kicker: "K\u201312 Space-Weather Field Guide",
        title: "Aurora Science Glossary",
        body: "Plain-language definitions of the space-weather physics powering auroras across Earth, Jupiter, Saturn, Uranus, and Mars.",
        vocab: GLOSSARY_ENTRIES,
        primaryLabel: "Close Guide"
      });
    }
    showModal(cfg) {
      this.modalKicker.textContent = cfg.kicker;
      this.modalTitle.textContent = cfg.title;
      this.modalBody.textContent = cfg.body;
      if (cfg.realWorldTitle && cfg.realWorldText) {
        this.modalRealworldTitle.textContent = cfg.realWorldTitle;
        this.modalRealworldText.textContent = cfg.realWorldText;
        this.modalRealworldBox.classList.remove("hidden");
      } else {
        this.modalRealworldBox.classList.add("hidden");
      }
      if (cfg.vocab && cfg.vocab.length > 0) {
        this.modalVocabList.innerHTML = "";
        for (const item of cfg.vocab) {
          const div = document.createElement("div");
          div.className = "vocab-item";
          div.innerHTML = `<strong>${item.term}:</strong> ${item.definition}`;
          this.modalVocabList.appendChild(div);
        }
        this.modalVocabList.classList.remove("hidden");
      } else {
        this.modalVocabList.classList.add("hidden");
      }
      this.modalActions.innerHTML = "";
      if (cfg.secondaryLabel) {
        const secBtn = document.createElement("button");
        secBtn.type = "button";
        secBtn.className = "modal-btn";
        secBtn.textContent = cfg.secondaryLabel;
        secBtn.addEventListener("click", () => {
          playClick();
          this.closeModal();
          cfg.onSecondary?.();
        });
        this.modalActions.appendChild(secBtn);
      }
      const priBtn = document.createElement("button");
      priBtn.type = "button";
      priBtn.className = "modal-btn primary";
      priBtn.textContent = cfg.primaryLabel;
      priBtn.addEventListener("click", () => {
        playClick();
        this.closeModal();
        cfg.onPrimary?.();
      });
      this.modalActions.appendChild(priBtn);
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
    }
    updateMuteButton() {
      this.btnMute.textContent = isMuted() ? "Audio: Off" : "Audio: On";
    }
    /** Fast per-frame UI sync for animated gauge readout */
    syncLiveGauge() {
      const pct = Math.round(this.sim.shieldStability * 100);
      this.shieldBarFill.style.width = `${pct}%`;
    }
    sync() {
      const isTitle = this.sim.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudRoot.classList.toggle("hidden", isTitle);
      const w = this.sim.world;
      this.hudWorldName.textContent = w.name;
      this.hudWorldBadge.textContent = w.badge;
      this.hudWorldSub.textContent = w.subtitle;
      const count = this.sim.synthesizedWorlds.size;
      this.progressEl.textContent = `\u2605 ${count} / ${WORLD_ORDER.length}`;
      for (const [id, btn] of this.tabButtons.entries()) {
        btn.classList.toggle("active", id === this.sim.activeWorld);
        btn.classList.toggle("done", this.sim.synthesizedWorlds.has(id));
      }
      const isUv = this.sim.spectrumView === "uv";
      this.btnUvLens.textContent = isUv ? "UV Lens: Pure UV" : "UV Lens: Mix";
      this.btnUvLens.classList.toggle("uv-active", isUv);
      this.updateMuteButton();
      const gasOk = this.sim.isGasMatched();
      for (const btn of this.gasButtons) {
        btn.classList.toggle("selected", btn.dataset.gas === this.sim.selectedGas);
      }
      this.secGas.classList.toggle("matched", gasOk);
      this.badgeGas.textContent = gasOk ? "Matched \u2713" : "Check Gas";
      this.badgeGas.className = `match-badge ${gasOk ? "ok" : "warn"}`;
      const fieldOk = this.sim.isFieldMatched();
      for (const btn of this.fieldButtons) {
        btn.classList.toggle("selected", btn.dataset.field === this.sim.selectedField);
      }
      this.secField.classList.toggle("matched", fieldOk);
      this.badgeField.textContent = fieldOk ? "Matched \u2713" : "Check Field";
      this.badgeField.className = `match-badge ${fieldOk ? "ok" : "warn"}`;
      const tiltOk = this.sim.isTiltMatched();
      const resonance = Math.round(this.sim.getResonance() * 100);
      this.tiltSlider.value = String(this.sim.tiltDeg);
      this.tiltDegVal.textContent = `${this.sim.tiltDeg}\xB0`;
      this.resonancePct.textContent = `Resonance: ${resonance}%`;
      this.secTilt.classList.toggle("matched", tiltOk);
      this.badgeTilt.textContent = tiltOk ? "Locked \u2713" : `Target ~${w.targetTiltDeg}\xB0`;
      this.badgeTilt.className = `match-badge ${tiltOk ? "ok" : "warn"}`;
      this.syncLiveGauge();
      const gustOk = this.sim.gustTestedForWorld;
      this.secShield.classList.toggle("matched", gustOk && this.sim.isAllParametersMatched());
      this.badgeShield.textContent = gustOk ? `Stability ${Math.round(this.sim.shieldStability * 100)}% \u2713` : "Test Gust";
      this.badgeShield.className = `match-badge ${gustOk ? "ok" : "warn"}`;
      const canSynthesize = this.sim.isAllParametersMatched();
      this.btnSynthesize.classList.toggle("ready", canSynthesize);
      this.btnSynthesize.textContent = this.sim.synthesizedWorlds.has(w.id) ? "\u2726 Replay Bloom" : "\u2726 Synthesize";
      if (!gasOk) {
        this.consoleHint.textContent = `Hint: ${w.name}\u2019s sky is made of ${GAS_PALETTES[w.targetGas].label}.`;
      } else if (!fieldOk) {
        this.consoleHint.textContent = `Hint: ${w.name} uses a ${FIELD_LABELS[w.targetField]}.`;
      } else if (!tiltOk) {
        const dir = this.sim.tiltDeg < w.targetTiltDeg ? "higher" : "lower";
        this.consoleHint.textContent = `Dial the Resonance Slider ${dir} toward ${w.targetTiltDeg}\xB0 to lock the wave.`;
      } else if (!gustOk) {
        this.consoleHint.textContent = "Tap \u26A1 Test Solar Gust to watch the magnetic deflector ripple!";
      } else {
        this.consoleHint.textContent = "Resonance locked! Tap \u2726 Synthesize to trigger the Spectrum Bloom.";
      }
      const showTutorial = !this.sim.tutorialCompleted && this.sim.activeWorld === "earth" && this.sim.tutorialStep < 4;
      this.tutorialCard.classList.toggle("hidden", !showTutorial);
      this.secGas.classList.remove("highlight-step");
      this.secField.classList.remove("highlight-step");
      this.secTilt.classList.remove("highlight-step");
      this.secShield.classList.remove("highlight-step");
      if (showTutorial) {
        const step = EARTH_TUTORIAL_STEPS[this.sim.tutorialStep] ?? EARTH_TUTORIAL_STEPS[0];
        this.tutorialStepPill.textContent = `Tutorial \xB7 Step ${step.id + 1} of 4`;
        this.tutorialTitle.textContent = step.title;
        this.tutorialBody.textContent = step.body;
        const highlightEl = document.getElementById(step.sectionId);
        highlightEl?.classList.add("highlight-step");
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    const canvas = document.getElementById("aurora-canvas");
    if (!canvas) {
      throw new Error("Missing #aurora-canvas element");
    }
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const sim = new AuroraSimulation();
    const renderer = new AuroraRenderer(canvas);
    const ui = new AuroraUI(sim);
    renderer.resize();
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    sim.hydrateSave().then((hasSaved) => {
      ui.setHasSavedProgress(hasSaved);
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          void initAudioOnGesture();
          playClick();
          sim.enterGallery();
        }
        return;
      }
      if (e.key === "Escape") {
        ui.closeModal();
        return;
      }
      if (e.key === "ArrowLeft") {
        const { resonance } = sim.setTilt(sim.tiltDeg - 2);
        pulseResonanceHum(resonance);
      } else if (e.key === "ArrowRight") {
        const { resonance } = sim.setTilt(sim.tiltDeg + 2);
        pulseResonanceHum(resonance);
      } else if (e.key === " " || e.key.toLowerCase() === "g") {
        e.preventDefault();
        playRipple();
        sim.triggerSolarGust();
      } else if (e.key === "Enter") {
        ui.attemptSynthesize();
      } else if (e.key >= "1" && e.key <= "5") {
        const idx = Number(e.key) - 1;
        const targetWorld = WORLD_ORDER[idx];
        if (targetWorld) {
          playClick();
          ui.switchWorld(targetWorld);
        }
      }
    });
    let prevGamepadButtons = [];
    function pollGamepad(dt) {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad || sim.screen !== "playing") return;
      const axisX = pad.axes[0] ?? 0;
      if (Math.abs(axisX) > 0.25) {
        const delta = axisX * 28 * dt;
        sim.setTilt(sim.tiltDeg + (delta > 0 ? Math.ceil(delta) : Math.floor(delta)));
      }
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed) && !prevGamepadButtons[idx];
      if (pressed(0)) {
        playRipple();
        sim.triggerSolarGust();
      }
      if (pressed(1)) {
        ui.attemptSynthesize();
      }
      prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const stepSize = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepSize, remaining);
          sim.step(dt);
          remaining -= dt;
        }
        ui.syncLiveGauge();
        renderer.render(sim);
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      selectWorld(id) {
        ui.switchWorld(id);
      },
      triggerGust() {
        sim.triggerSolarGust();
      },
      synthesizeCurrent() {
        return ui.attemptSynthesize();
      }
    };
    let lastTs = performance.now();
    function frame(ts) {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - lastTs) / 1e3));
      lastTs = ts;
      pollGamepad(dt);
      sim.step(dt);
      ui.syncLiveGauge();
      renderer.render(sim);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS93b3JsZHMudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHsgR2FzVHlwZSwgRmllbGRHZW9tZXRyeSwgVHV0b3JpYWxTdGVwLCBWb2NhYkVudHJ5LCBXb3JsZENvbmZpZywgV29ybGRJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX09SREVSOiBXb3JsZElkW10gPSBbJ2VhcnRoJywgJ2p1cGl0ZXInLCAnc2F0dXJuJywgJ3VyYW51cycsICdtYXJzJ107XG5cbmV4cG9ydCBjb25zdCBHQVNfUEFMRVRURVM6IFJlY29yZDxHYXNUeXBlLCB7IGxhYmVsOiBzdHJpbmc7IHByaW1hcnk6IHN0cmluZzsgc2Vjb25kYXJ5OiBzdHJpbmc7IG5tOiBzdHJpbmcgfT4gPSB7XG4gIE8yX04yOiB7XG4gICAgbGFiZWw6ICdPeHlnZW4gJiBOaXRyb2dlbiAoT1x1MjA4MiAvIE5cdTIwODIpJyxcbiAgICBwcmltYXJ5OiAnIzM0ZjVhOCcsXG4gICAgc2Vjb25kYXJ5OiAnI2ZiNTY4YicsXG4gICAgbm06ICc1NTcuNyBubSBHcmVlbiBcdTAwQjcgNjMwLjAgbm0gQ3JpbXNvbicsXG4gIH0sXG4gIEgyOiB7XG4gICAgbGFiZWw6ICdIeWRyb2dlbiAoSFx1MjA4MiknLFxuICAgIHByaW1hcnk6ICcjMzhlOGZmJyxcbiAgICBzZWNvbmRhcnk6ICcjYzA4NGZjJyxcbiAgICBubTogJzEyMS42IG5tIEx5bWFuLVx1MDNCMSBVViBcdTAwQjcgQ3JpbXNvbi1WaW9sZXQnLFxuICB9LFxuICBDTzI6IHtcbiAgICBsYWJlbDogJ0NhcmJvbiBEaW94aWRlIChDT1x1MjA4MiknLFxuICAgIHByaW1hcnk6ICcjODE4Y2Y4JyxcbiAgICBzZWNvbmRhcnk6ICcjYTc4YmZhJyxcbiAgICBubTogJzIwMFx1MjAxMzM1MCBubSBDT1x1MjA4Mlx1MjA3QSBVbHRyYXZpb2xldCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRklFTERfTEFCRUxTOiBSZWNvcmQ8RmllbGRHZW9tZXRyeSwgc3RyaW5nPiA9IHtcbiAgZGlwb2xlOiAnR2xvYmFsIERpcG9sZScsXG4gIHRpbHRlZF9vZmZzZXQ6ICdUaWx0ZWQgT2Zmc2V0IEZpZWxkJyxcbiAgY3J1c3RhbF9wYXRjaGVzOiAnQ3J1c3RhbCBNYWduZXRpYyBQYXRjaGVzJyxcbn07XG5cbmV4cG9ydCBjb25zdCBXT1JMRFM6IFJlY29yZDxXb3JsZElkLCBXb3JsZENvbmZpZz4gPSB7XG4gIGVhcnRoOiB7XG4gICAgaWQ6ICdlYXJ0aCcsXG4gICAgbmFtZTogJ0VhcnRoJyxcbiAgICBiYWRnZTogJ1Zpc2libGUgR3JlZW4gJiBSZWQnLFxuICAgIHN1YnRpdGxlOiAnT3h5Z2VuICYgbml0cm9nZW4gc2tpZXMgc2hhcGVkIGJ5IGEgY2xhc3NpYyAxMVx1MDBCMCBtYWduZXRpYyBkaXBvbGUuJyxcbiAgICB0YXJnZXRHYXM6ICdPMl9OMicsXG4gICAgdGFyZ2V0RmllbGQ6ICdkaXBvbGUnLFxuICAgIHRhcmdldFRpbHREZWc6IDExLFxuICAgIHRpbHRUb2xlcmFuY2VEZWc6IDUsXG4gICAgZGVmYXVsdFRpbHREZWc6IDMyLFxuICAgIHdhdmVsZW5ndGhMYWJlbDogJzU1Ny43IG5tIE9cdTIwODIgR3JlZW4gXHUwMEI3IDYzMCBubSBDcmltc29uJyxcbiAgICBzaGllbGRTdHJlbmd0aDogMC44OCxcbiAgICBwbGFuZXRDb2xvcnM6IHtcbiAgICAgIGNvcmVMaWdodDogJyMzOGJkZjgnLFxuICAgICAgY29yZU1pZDogJyMxZDRlZDgnLFxuICAgICAgY29yZURhcms6ICcjMGIxOTQ1JyxcbiAgICAgIGF0bW9zcGhlcmU6ICdyZ2JhKDk2LCAxNjUsIDI1MCwgMC40NSknLFxuICAgICAgYWNjZW50OiAnIzIyYzU1ZScsXG4gICAgfSxcbiAgICBhdXJvcmFDb2xvcnM6IHtcbiAgICAgIHByaW1hcnk6ICcjMzRmNWE4JyxcbiAgICAgIHNlY29uZGFyeTogJyNmYjU2OGInLFxuICAgICAgdXZQcmltYXJ5OiAnIzY3ZThmOScsXG4gICAgICB1dlNlY29uZGFyeTogJyNlODc5ZjknLFxuICAgIH0sXG4gICAgc2NpZW5jZVBvcHVwOiB7XG4gICAgICB0aXRsZTogJ0VhcnRoXHUyMDE5cyBFbWVyYWxkICYgQ3JpbXNvbiBDdXJ0YWlucycsXG4gICAgICBzdW1tYXJ5OlxuICAgICAgICAnV2hlbiBmYXN0LW1vdmluZyBwYXJ0aWNsZXMgZnJvbSB0aGUgU3VuIHJlYWNoIEVhcnRoLCBvdXIgcGxhbmV0XHUyMDE5cyBiYXItbWFnbmV0IChkaXBvbGUpIGZpZWxkIGd1aWRlcyB0aGVtIHRvd2FyZCB0aGUgTm9ydGggYW5kIFNvdXRoIFBvbGVzLiBUaGVyZSB0aGV5IGJ1bXAgaW50byBveHlnZW4gYW5kIG5pdHJvZ2VuIGdhcywgbWFraW5nIHRoZSBza3kgc2hpbW1lciBpbiBicmlnaHQgZ3JlZW4gYW5kIHJ1YnkgcmVkIScsXG4gICAgICByZWFsV29ybGRUb29sVGl0bGU6ICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IE5PQUEgU3BhY2UtV2VhdGhlciBGb3JlY2FzdHMnLFxuICAgICAgcmVhbFdvcmxkVG9vbFRleHQ6XG4gICAgICAgICdTcGFjZS13ZWF0aGVyIHNjaWVudGlzdHMgdXNlIHNvbGFyLXdpbmQgc2F0ZWxsaXRlcyBhIG1pbGxpb24gbWlsZXMgdXBzdHJlYW0gZnJvbSBFYXJ0aCB0byBmb3JlY2FzdCBnZW9tYWduZXRpYyBzdG9ybXMsIGhlbHBpbmcgYXN0cm9uYXV0cywgcG93ZXIgZ3JpZHMsIGFuZCBHUFMgc2F0ZWxsaXRlcyBzdGF5IHNhZmVcdTIwMTRhbmQgdGVsbGluZyBmYW1pbGllcyB3aGVuIHRvIGxvb2sgdXAgZm9yIE5vcnRoZXJuIExpZ2h0cy4nLFxuICAgICAgdm9jYWI6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRlcm06ICdEaXBvbGUgRmllbGQnLFxuICAgICAgICAgIGRlZmluaXRpb246ICdBIG1hZ25ldGljIGZpZWxkIHNoYXBlZCBsaWtlIGEgZ2lhbnQgYmFyIG1hZ25ldCB3aXRoIGEgTm9ydGggUG9sZSBhbmQgYSBTb3V0aCBQb2xlLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXJtOiAnU29sYXIgV2luZCcsXG4gICAgICAgICAgZGVmaW5pdGlvbjogJ0Egc3RlYWR5IHN0cmVhbSBvZiBjaGFyZ2VkIHBhcnRpY2xlcyBmbG93aW5nIG91dHdhcmQgZnJvbSB0aGUgU3VuIGFjcm9zcyB0aGUgc29sYXIgc3lzdGVtLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIGp1cGl0ZXI6IHtcbiAgICBpZDogJ2p1cGl0ZXInLFxuICAgIG5hbWU6ICdKdXBpdGVyJyxcbiAgICBiYWRnZTogJ0lvIFBsYXNtYSBVVicsXG4gICAgc3VidGl0bGU6ICdQZXJtYW5lbnQgdWx0cmF2aW9sZXQgcmluZ3Mgc3VwZXJjaGFyZ2VkIGJ5IHZvbGNhbmljIG1vb24gSW8uJyxcbiAgICB0YXJnZXRHYXM6ICdIMicsXG4gICAgdGFyZ2V0RmllbGQ6ICdkaXBvbGUnLFxuICAgIHRhcmdldFRpbHREZWc6IDEwLFxuICAgIHRpbHRUb2xlcmFuY2VEZWc6IDUsXG4gICAgZGVmYXVsdFRpbHREZWc6IDQ0LFxuICAgIHdhdmVsZW5ndGhMYWJlbDogJzEyMS42IG5tIEhcdTIwODIgVWx0cmF2aW9sZXQgXHUwMEI3IElvIFBsYXNtYSBUb3J1cycsXG4gICAgc2hpZWxkU3RyZW5ndGg6IDEuMCxcbiAgICBoYXNJb1RvcnVzOiB0cnVlLFxuICAgIHBsYW5ldENvbG9yczoge1xuICAgICAgY29yZUxpZ2h0OiAnI2YzZDJhMicsXG4gICAgICBjb3JlTWlkOiAnI2M2ODM1MicsXG4gICAgICBjb3JlRGFyazogJyM0YTI4MWMnLFxuICAgICAgYXRtb3NwaGVyZTogJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC4zNSknLFxuICAgICAgYWNjZW50OiAnI2I0NTMwOScsXG4gICAgfSxcbiAgICBhdXJvcmFDb2xvcnM6IHtcbiAgICAgIHByaW1hcnk6ICcjMzhmMmZmJyxcbiAgICAgIHNlY29uZGFyeTogJyNhODU1ZjcnLFxuICAgICAgdXZQcmltYXJ5OiAnIzY3ZThmOScsXG4gICAgICB1dlNlY29uZGFyeTogJyNjMDg0ZmMnLFxuICAgIH0sXG4gICAgY29uY2VwdEludHJvOiB7XG4gICAgICBraWNrZXI6ICdOZXcgU3BhY2UtV2VhdGhlciBDb25jZXB0JyxcbiAgICAgIHRpdGxlOiAnSW9cdTIwMTlzIFZvbGNhbmljIFBsYXNtYSBFbmdpbmUnLFxuICAgICAgYm9keTpcbiAgICAgICAgJ0p1cGl0ZXJcdTIwMTlzIGF1cm9yYXMgbmV2ZXIgdHVybiBvZmYhIEl0cyB0aW55IHZvbGNhbmljIG1vb24gSW8gYmxhc3RzIHN1bGZ1ciBhbmQgb3h5Z2VuIGdhcyBpbnRvIHNwYWNlLCBmb3JtaW5nIGEgZ2xvd2luZyBkb251dCBvZiBlbGVjdHJpZmllZCBnYXMgKHBsYXNtYSkgYXJvdW5kIEp1cGl0ZXIuIEp1cGl0ZXJcdTIwMTlzIGh1Z2UgbWFnbmV0aWMgZGlwb2xlIHdoaXBzIHRoYXQgcGxhc21hIGludG8gaXRzIGh5ZHJvZ2VuIGF0bW9zcGhlcmUgdG8gcGFpbnQgYmxpbmRpbmcgdWx0cmF2aW9sZXQgYXVyb3Jhcy4nLFxuICAgICAgdm9jYWI6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRlcm06ICdQbGFzbWEnLFxuICAgICAgICAgIGRlZmluaXRpb246ICdTdXBlci1lbmVyZ2l6ZWQgZ2FzIHdob3NlIGF0b21zIGNhcnJ5IGVsZWN0cmljIGNoYXJnZXMgc28gbWFnbmV0aWMgZmllbGRzIGNhbiBzdGVlciB0aGVtLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXJtOiAnVWx0cmF2aW9sZXQgKFVWKSBMaWdodCcsXG4gICAgICAgICAgZGVmaW5pdGlvbjogJ0EgaGlnaC1lbmVyZ3kgY29sb3Igb2YgbGlnaHQgYmV5b25kIHZpb2xldCB0aGF0IGh1bWFuIGV5ZXMgY2Fubm90IHNlZSwgYnV0IHNwYWNlIHRlbGVzY29wZXMgY2FuIScsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgc2NpZW5jZVBvcHVwOiB7XG4gICAgICB0aXRsZTogJ0p1cGl0ZXJcdTIwMTlzIFBlcm1hbmVudCBVbHRyYXZpb2xldCBNZWdhc3Rvcm0nLFxuICAgICAgc3VtbWFyeTpcbiAgICAgICAgJ0p1cGl0ZXJcdTIwMTlzIGF1cm9yYXMgYXJlIGh1bmRyZWRzIG9mIHRpbWVzIGJyaWdodGVyIHRoYW4gRWFydGhcdTIwMTlzIGFuZCBsYXJnZXIgdGhhbiBvdXIgZW50aXJlIHBsYW5ldCEgQmVjYXVzZSBJbyBjb25zdGFudGx5IGZlZWRzIHZvbGNhbmljIHBsYXNtYSBpbnRvIEp1cGl0ZXJcdTIwMTlzIDEwXHUwMEIwLXRpbHRlZCBkaXBvbGUgZmllbGQsIGl0cyBoeWRyb2dlbiBnYXMgZ2xvd3Mgbm9uc3RvcCBpbiBpbnRlbnNlIGN5YW4tdmlvbGV0IHVsdHJhdmlvbGV0IGxpZ2h0LicsXG4gICAgICByZWFsV29ybGRUb29sVGl0bGU6ICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IEh1YmJsZSAmIEp1bm8gVVYgU3BlY3Ryb21ldGVycycsXG4gICAgICByZWFsV29ybGRUb29sVGV4dDpcbiAgICAgICAgJ0FzdHJvbm9tZXJzIHVzZSB1bHRyYXZpb2xldCBjYW1lcmFzIG9uIHRoZSBIdWJibGUgU3BhY2UgVGVsZXNjb3BlIGFuZCBOQVNBXHUyMDE5cyBKdW5vIHNwYWNlY3JhZnQgdG8gbWFwIEp1cGl0ZXJcdTIwMTlzIGludmlzaWJsZSBVViBhdXJvcmFzIGFuZCBldmVuIHNwb3QgdGhlIGJyaWdodCBnbG93aW5nIFx1MjAxQ2Zvb3RwcmludFx1MjAxRCB3aGVyZSBJb1x1MjAxOXMgbWFnbmV0aWMgZmx1eCB0dWJlIHRvdWNoZXMgdGhlIGNsb3Vkcy4nLFxuICAgICAgdm9jYWI6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRlcm06ICdQbGFzbWEgVG9ydXMnLFxuICAgICAgICAgIGRlZmluaXRpb246ICdBIGdsb3dpbmcgcmluZy1zaGFwZWQgY2xvdWQgb2YgY2hhcmdlZCBwYXJ0aWNsZXMgdHJhcHBlZCBpbiBvcmJpdCBhcm91bmQgYSBwbGFuZXQuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbiAgc2F0dXJuOiB7XG4gICAgaWQ6ICdzYXR1cm4nLFxuICAgIG5hbWU6ICdTYXR1cm4nLFxuICAgIGJhZGdlOiAnQ3JpbXNvbi1WaW9sZXQgVVYnLFxuICAgIHN1YnRpdGxlOiAnSHlkcm9nZW4gVVYgcmluZ3MgYWxpZ25lZCBhbG1vc3QgcGVyZmVjdGx5IHdpdGggU2F0dXJuXHUyMDE5cyBzcGluIGF4aXMuJyxcbiAgICB0YXJnZXRHYXM6ICdIMicsXG4gICAgdGFyZ2V0RmllbGQ6ICdkaXBvbGUnLFxuICAgIHRhcmdldFRpbHREZWc6IDEsXG4gICAgdGlsdFRvbGVyYW5jZURlZzogNSxcbiAgICBkZWZhdWx0VGlsdERlZzogMzgsXG4gICAgd2F2ZWxlbmd0aExhYmVsOiAnMTIwXHUyMDEzMTYwIG5tIEhcdTIwODIgQ3JpbXNvbi1WaW9sZXQgVVYnLFxuICAgIHNoaWVsZFN0cmVuZ3RoOiAwLjksXG4gICAgaGFzUmluZ3M6IHRydWUsXG4gICAgcmluZ1RpbHRSYWQ6IC0wLjI0LFxuICAgIHBsYW5ldENvbG9yczoge1xuICAgICAgY29yZUxpZ2h0OiAnI2Y2ZGY5ZCcsXG4gICAgICBjb3JlTWlkOiAnI2M4YTU2NicsXG4gICAgICBjb3JlRGFyazogJyM0ZjNmMjYnLFxuICAgICAgYXRtb3NwaGVyZTogJ3JnYmEoMjE2LCAxODAsIDI1NCwgMC4zNSknLFxuICAgICAgYWNjZW50OiAnI2ZkZTY4YScsXG4gICAgfSxcbiAgICBhdXJvcmFDb2xvcnM6IHtcbiAgICAgIHByaW1hcnk6ICcjZjQzZjVlJyxcbiAgICAgIHNlY29uZGFyeTogJyNhODU1ZjcnLFxuICAgICAgdXZQcmltYXJ5OiAnI2ZiNzE4NScsXG4gICAgICB1dlNlY29uZGFyeTogJyNjMDg0ZmMnLFxuICAgIH0sXG4gICAgY29uY2VwdEludHJvOiB7XG4gICAgICBraWNrZXI6ICdOZXcgU3BhY2UtV2VhdGhlciBDb25jZXB0JyxcbiAgICAgIHRpdGxlOiAnU2F0dXJuXHUyMDE5cyBQZXJmZWN0bHkgQWxpZ25lZCBEaXBvbGUnLFxuICAgICAgYm9keTpcbiAgICAgICAgJ1VubGlrZSBFYXJ0aCBvciBKdXBpdGVyLCBTYXR1cm5cdTIwMTlzIG1hZ25ldGljIGRpcG9sZSBoYXMgYWxtb3N0IHplcm8gdGlsdCAodW5kZXIgMVx1MDBCMCkhIEl0cyBtYWduZXRpYyBwb2xlcyBsaW5lIHVwIHJpZ2h0IG9uIHRvcCBvZiBpdHMgc3Bpbm5pbmcgTm9ydGggYW5kIFNvdXRoIFBvbGVzLCBwYWludGluZyBzbW9vdGggY3JpbXNvbi12aW9sZXQgaHlkcm9nZW4gYXVyb3JhcyBhYm92ZSBpdHMgaWN5IHJpbmdzLicsXG4gICAgICB2b2NhYjogW1xuICAgICAgICB7XG4gICAgICAgICAgdGVybTogJ0FsaWduZWQgRGlwb2xlJyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnQSBtYWduZXRpYyBmaWVsZCB3aG9zZSBub3J0aCBhbmQgc291dGggbWFnbmV0aWMgcG9sZXMgbGluZSB1cCBuZWFybHkgc3RyYWlnaHQgd2l0aCB0aGUgcGxhbmV0XHUyMDE5cyByb3RhdGlvbiBheGlzLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgc2NpZW5jZVBvcHVwOiB7XG4gICAgICB0aXRsZTogJ1NhdHVyblx1MjAxOXMgQ3JpbXNvbi1WaW9sZXQgSHlkcm9nZW4gQ3Jvd24nLFxuICAgICAgc3VtbWFyeTpcbiAgICAgICAgJ1NhdHVyblx1MjAxOXMgdWx0cmEtYWxpZ25lZCBkaXBvbGUgY2hhbm5lbHMgc29sYXIgd2luZCBndXN0cyBzdHJhaWdodCBvbnRvIGl0cyBwb2xlcywgZXhjaXRpbmcgaHlkcm9nZW4gZ2FzIGludG8gY3JpbXNvbiwgbWFnZW50YSwgYW5kIGRlZXAgdWx0cmF2aW9sZXQgY3VydGFpbnMgdGhhdCB0b3dlciBvdmVyIDEsMDAwIGtpbG9tZXRlcnMgYWJvdmUgdGhlIGNsb3VkIHRvcHMuJyxcbiAgICAgIHJlYWxXb3JsZFRvb2xUaXRsZTogJ1JlYWwtV29ybGQgQ29ubmVjdGlvbjogTXVsdGktV2F2ZWxlbmd0aCBTcGFjZSBDYW1lcmFzJyxcbiAgICAgIHJlYWxXb3JsZFRvb2xUZXh0OlxuICAgICAgICAnQnkgY29tYmluaW5nIHVsdHJhdmlvbGV0IGFuZCBpbmZyYXJlZCBpbnN0cnVtZW50cyAobGlrZSB0aG9zZSBmbG93biBvbiB0aGUgQ2Fzc2luaSBvcmJpdGVyKSwgc2NpZW50aXN0cyBtZWFzdXJlIGhvdyBmYXN0IFNhdHVyblx1MjAxOXMgdXBwZXIgYXRtb3NwaGVyZSBoZWF0cyB1cCBkdXJpbmcgYSBzb2xhciBzdG9ybS4nLFxuICAgICAgdm9jYWI6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRlcm06ICdTcGVjdHJvbWV0ZXInLFxuICAgICAgICAgIGRlZmluaXRpb246ICdBIHNjaWVudGlmaWMgaW5zdHJ1bWVudCB0aGF0IHNwbGl0cyBsaWdodCBpbnRvIGEgcmFpbmJvdyBvZiB3YXZlbGVuZ3RocyB0byBpZGVudGlmeSB3aGljaCBnYXNlcyBhcmUgZ2xvd2luZy4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuICB1cmFudXM6IHtcbiAgICBpZDogJ3VyYW51cycsXG4gICAgbmFtZTogJ1VyYW51cycsXG4gICAgYmFkZ2U6ICdUaWx0ZWQgT2Zmc2V0IFVWJyxcbiAgICBzdWJ0aXRsZTogJ0FuIGV4dHJlbWUgNTlcdTAwQjAgb2ZmLWNlbnRlciBtYWduZXRpYyBmaWVsZCBwYWludHMgbG9wc2lkZWQgYXVyb3Jhcy4nLFxuICAgIHRhcmdldEdhczogJ0gyJyxcbiAgICB0YXJnZXRGaWVsZDogJ3RpbHRlZF9vZmZzZXQnLFxuICAgIHRhcmdldFRpbHREZWc6IDU5LFxuICAgIHRpbHRUb2xlcmFuY2VEZWc6IDUsXG4gICAgZGVmYXVsdFRpbHREZWc6IDE4LFxuICAgIHdhdmVsZW5ndGhMYWJlbDogJzEyMVx1MjAxMzE2MCBubSBTa2V3ZWQgSFx1MjA4MiBVViBcdTAwQjcgNTlcdTAwQjAgT2Zmc2V0JyxcbiAgICBzaGllbGRTdHJlbmd0aDogMC43OCxcbiAgICBoYXNSaW5nczogdHJ1ZSxcbiAgICByaW5nVGlsdFJhZDogMS4zMixcbiAgICBwbGFuZXRDb2xvcnM6IHtcbiAgICAgIGNvcmVMaWdodDogJyNhNWYzZmMnLFxuICAgICAgY29yZU1pZDogJyMzOGJkZjgnLFxuICAgICAgY29yZURhcms6ICcjMTY0ZTYzJyxcbiAgICAgIGF0bW9zcGhlcmU6ICdyZ2JhKDEwMywgMjMyLCAyNDksIDAuNDIpJyxcbiAgICAgIGFjY2VudDogJyM2N2U4ZjknLFxuICAgIH0sXG4gICAgYXVyb3JhQ29sb3JzOiB7XG4gICAgICBwcmltYXJ5OiAnIzJkZDRiZicsXG4gICAgICBzZWNvbmRhcnk6ICcjODE4Y2Y4JyxcbiAgICAgIHV2UHJpbWFyeTogJyM1ZWVhZDQnLFxuICAgICAgdXZTZWNvbmRhcnk6ICcjYTc4YmZhJyxcbiAgICB9LFxuICAgIGNvbmNlcHRJbnRybzoge1xuICAgICAga2lja2VyOiAnTmV3IFNwYWNlLVdlYXRoZXIgQ29uY2VwdCcsXG4gICAgICB0aXRsZTogJ1VyYW51c1x1MjAxOXMgV2lsZCBUaWx0ZWQgT2Zmc2V0IEZpZWxkJyxcbiAgICAgIGJvZHk6XG4gICAgICAgICdVcmFudXMgZG9lc25cdTIwMTl0IHBsYXkgYnkgbm9ybWFsIG1hZ25ldGljIHJ1bGVzISBOb3Qgb25seSBpcyBpdHMgbWFnbmV0aWMgZmllbGQgdGlsdGVkIGEgaHVnZSA1OVx1MDBCMCwgaXQgaXMgYWxzbyBzaGlmdGVkIG9mZi1jZW50ZXIgZnJvbSB0aGUgcGxhbmV0XHUyMDE5cyBjb3JlLiBUaGF0IG1lYW5zIGl0cyBoeWRyb2dlbiBhdXJvcmFzIGFwcGVhciBpbiBzdHJhbmdlLCBzaGlmdGluZyBzcG90cyBmYXIgYXdheSBmcm9tIHRoZSBnZW9ncmFwaGljIHBvbGVzIScsXG4gICAgICB2b2NhYjogW1xuICAgICAgICB7XG4gICAgICAgICAgdGVybTogJ1RpbHRlZCBPZmZzZXQgRmllbGQnLFxuICAgICAgICAgIGRlZmluaXRpb246ICdBIG1hZ25ldGljIGZpZWxkIHRoYXQgaXMgYm90aCBzaGFycGx5IHRpbHRlZCBhbmQgc2hpZnRlZCBhd2F5IGZyb20gdGhlIGNlbnRlciBvZiBhIHBsYW5ldCwgY3JlYXRpbmcgdW5ldmVuIGF1cm9yYXMuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBzY2llbmNlUG9wdXA6IHtcbiAgICAgIHRpdGxlOiAnVXJhbnVzXHUyMDE5cyBUdW1ibGluZyBDb3Jrc2NyZXcgQXVyb3JhcycsXG4gICAgICBzdW1tYXJ5OlxuICAgICAgICAnQmVjYXVzZSBVcmFudXMgcm9sbHMgb24gaXRzIHNpZGUgQU5EIGhhcyBhIDU5XHUwMEIwIG9mZi1jZW50ZXIgbWFnbmV0aWMgZmllbGQsIGl0cyBtYWduZXRpYyBzaGllbGQgb3BlbnMgYW5kIGNsb3NlcyB0byB0aGUgc29sYXIgd2luZCBldmVyeSBzaW5nbGUgZGF5XHUyMDE0c3BhcmtpbmcgYnJpZWYsIGJyaWdodCBibHVlLWdyZWVuIGFuZCB1bHRyYXZpb2xldCBwYXRjaGVzIGF0IHVuZXhwZWN0ZWQgbGF0aXR1ZGVzLicsXG4gICAgICByZWFsV29ybGRUb29sVGl0bGU6ICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IFBsYW5ldGFyeSBEeW5hbW8gTW9kZWxpbmcnLFxuICAgICAgcmVhbFdvcmxkVG9vbFRleHQ6XG4gICAgICAgICdHZW9waHlzaWNpc3RzIHN0dWR5IFVyYW51c1x1MjAxOXMgbG9wc2lkZWQgZmllbGQgdG8gdW5kZXJzdGFuZCB3aGF0IGxpZXMgaGlkZGVuIGRlZXAgaW5zaWRlIGljZS1naWFudCBwbGFuZXRzXHUyMDE0bGlrZWx5IGEgc2FsdHksIGVsZWN0cmljYWxseSBjb25kdWN0aW5nIHdhdGVyLWFtbW9uaWEgb2NlYW4gY2xvc2VyIHRvIHRoZSBzdXJmYWNlIHRoYW4gRWFydGhcdTIwMTlzIGlyb24gY29yZS4nLFxuICAgICAgdm9jYWI6IFtcbiAgICAgICAge1xuICAgICAgICAgIHRlcm06ICdNYWduZXRvcGF1c2UnLFxuICAgICAgICAgIGRlZmluaXRpb246ICdUaGUgb3V0ZXIgaW52aXNpYmxlIGJvdW5kYXJ5IHdoZXJlIGEgcGxhbmV0XHUyMDE5cyBtYWduZXRpYyBzaGllbGQgcHVzaGVzIGJhY2sgYWdhaW5zdCBpbmNvbWluZyBzb2xhciB3aW5kLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIG1hcnM6IHtcbiAgICBpZDogJ21hcnMnLFxuICAgIG5hbWU6ICdNYXJzJyxcbiAgICBiYWRnZTogJ0NydXN0YWwgUGF0Y2hlcycsXG4gICAgc3VidGl0bGU6ICdObyBnbG9iYWwgc2hpZWxkXHUyMDE0YW5jaWVudCBtYWduZXRpemVkIHJvY2sgcGF0Y2hlcyBzcGFyayBsb2NhbCBVViBhdXJvcmFzLicsXG4gICAgdGFyZ2V0R2FzOiAnQ08yJyxcbiAgICB0YXJnZXRGaWVsZDogJ2NydXN0YWxfcGF0Y2hlcycsXG4gICAgdGFyZ2V0VGlsdERlZzogMzUsXG4gICAgdGlsdFRvbGVyYW5jZURlZzogNixcbiAgICBkZWZhdWx0VGlsdERlZzogMTAsXG4gICAgd2F2ZWxlbmd0aExhYmVsOiAnMjAwXHUyMDEzMzUwIG5tIENPXHUyMDgyXHUyMDdBIFBhdGNoeSBVVicsXG4gICAgc2hpZWxkU3RyZW5ndGg6IDAuNDgsXG4gICAgcGxhbmV0Q29sb3JzOiB7XG4gICAgICBjb3JlTGlnaHQ6ICcjZjU5ZTZjJyxcbiAgICAgIGNvcmVNaWQ6ICcjYzI1NzMxJyxcbiAgICAgIGNvcmVEYXJrOiAnIzRhMWIxMCcsXG4gICAgICBhdG1vc3BoZXJlOiAncmdiYSgxNjcsIDEzOSwgMjUwLCAwLjM0KScsXG4gICAgICBhY2NlbnQ6ICcjZWE1ODBjJyxcbiAgICB9LFxuICAgIGF1cm9yYUNvbG9yczoge1xuICAgICAgcHJpbWFyeTogJyNhNzhiZmEnLFxuICAgICAgc2Vjb25kYXJ5OiAnIzYwYTVmYScsXG4gICAgICB1dlByaW1hcnk6ICcjYzRiNWZkJyxcbiAgICAgIHV2U2Vjb25kYXJ5OiAnIzM4YmRmOCcsXG4gICAgfSxcbiAgICBjb25jZXB0SW50cm86IHtcbiAgICAgIGtpY2tlcjogJ05ldyBTcGFjZS1XZWF0aGVyIENvbmNlcHQnLFxuICAgICAgdGl0bGU6ICdNYXJzXHUyMDE5cyBDcnVzdGFsIE1hZ25ldGljIFBhdGNoZXMnLFxuICAgICAgYm9keTpcbiAgICAgICAgJ01hcnMgbG9zdCBpdHMgZ2xvYmFsIG1hZ25ldGljIHNoaWVsZCBiaWxsaW9ucyBvZiB5ZWFycyBhZ28uIEluc3RlYWQsIGFuY2llbnQgbWFnbmV0aWMgaXJvbiByb2NrcyBmcm96ZW4gaW5zaWRlIGl0cyBjcnVzdCBhY3QgbGlrZSB0aW55IGxvY2FsIHVtYnJlbGxhcyEgV2hlbiBzb2xhciB3aW5kIGhpdHMgTWFyc1x1MjAxOXMgY2FyYm9uIGRpb3hpZGUgKENPXHUyMDgyKSBhaXIsIHBhdGNoeSB1bHRyYXZpb2xldCBhdXJvcmFzIGxpZ2h0IHVwIHJpZ2h0IG92ZXIgdGhvc2UgbWFnbmV0aWMgcm9jayByZWdpb25zLicsXG4gICAgICB2b2NhYjogW1xuICAgICAgICB7XG4gICAgICAgICAgdGVybTogJ0NydXN0YWwgTWFnbmV0aXNtJyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnUG9ja2V0cyBvZiBtYWduZXRpYyByb2NrIGxvY2tlZCBpbnNpZGUgYSBwbGFuZXRcdTIwMTlzIG91dGVyIGNydXN0IHRoYXQgY3JlYXRlIHNtYWxsLCBsb2NhbGl6ZWQgbWFnbmV0aWMgYXJjaGVzLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgc2NpZW5jZVBvcHVwOiB7XG4gICAgICB0aXRsZTogJ01hcnNcdTIwMTlzIFBhdGNoeSBVbHRyYXZpb2xldCBHbG93JyxcbiAgICAgIHN1bW1hcnk6XG4gICAgICAgICdXaXRob3V0IGEgcGxhbmV0LXdpZGUgZGlwb2xlIHNoaWVsZCwgc29sYXIgd2luZCB3YXNoZXMgZGlyZWN0bHkgYWNyb3NzIE1hcnNcdTIwMTlzIHRoaW4gY2FyYm9uIGRpb3hpZGUgc2t5LiBNYWduZXRpemVkIGNydXN0YWwgcGF0Y2hlcyBmdW5uZWwgcGFydGljbGVzIGludG8gZ2xvd2luZyB2aW9sZXQtYmx1ZSB1bHRyYXZpb2xldCBwb2NrZXRzXHUyMDE0YW5kIGh1Z2Ugc29sYXIgc3Rvcm1zIGNhbiBldmVuIG1ha2UgdGhlIHdob2xlIE1hcnRpYW4gbmlnaHRzaWRlIHNvZnRseSBnbG93IScsXG4gICAgICByZWFsV29ybGRUb29sVGl0bGU6ICdSZWFsLVdvcmxkIENvbm5lY3Rpb246IE1BVkVOICYgTWFycyBBc3Ryb25hdXQgU2hpZWxkaW5nJyxcbiAgICAgIHJlYWxXb3JsZFRvb2xUZXh0OlxuICAgICAgICAnTkFTQVx1MjAxOXMgTUFWRU4gb3JiaXRlciB0cmFja3MgTWFydGlhbiBhdXJvcmFzIHRvIG1lYXN1cmUgaG93IHNvbGFyIHdpbmQgc2xvd2x5IHN0cmlwcyBhd2F5IE1hcnNcdTIwMTlzIGF0bW9zcGhlcmVcdTIwMTRhbmQgaGVscHMgbWlzc2lvbiBwbGFubmVycyBkZXNpZ24gcmFkaWF0aW9uIHNoZWx0ZXJzIGZvciBmdXR1cmUgaHVtYW4gZXhwbG9yZXJzIG9uIE1hcnMuJyxcbiAgICAgIHZvY2FiOiBbXG4gICAgICAgIHtcbiAgICAgICAgICB0ZXJtOiAnQXRtb3NwaGVyaWMgRXNjYXBlJyxcbiAgICAgICAgICBkZWZpbml0aW9uOiAnV2hlbiBzb2xhciB3aW5kIHN0cmlwcyBnYXMgcGFydGljbGVzIGF3YXkgZnJvbSBhIHBsYW5ldCB0aGF0IGxhY2tzIGEgc3Ryb25nIGdsb2JhbCBtYWduZXRpYyBzaGllbGQuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBFQVJUSF9UVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogMCxcbiAgICBzZWN0aW9uSWQ6ICdzZWMtZ2FzJyxcbiAgICB0aXRsZTogJ1N0ZXAgMTogTWF0Y2ggQXRtb3NwaGVyaWMgR2FzJyxcbiAgICBib2R5OiAnRWFjaCBnYXMgZ2xvd3MgYSBkaWZmZXJlbnQgY29sb3Igd2hlbiBzdHJ1Y2sgYnkgc3BhY2UgcGFydGljbGVzISBTZWxlY3QgT1x1MjA4MiAvIE5cdTIwODIgKE94eWdlbiAmIE5pdHJvZ2VuKSB0byBwYWludCBFYXJ0aFx1MjAxOXMgZW1lcmFsZCBncmVlbiBhbmQgY3JpbXNvbiBhdXJvcmEuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIHNlY3Rpb25JZDogJ3NlYy1maWVsZCcsXG4gICAgdGl0bGU6ICdTdGVwIDI6IENob29zZSBNYWduZXRpYyBGaWVsZCBHZW9tZXRyeScsXG4gICAgYm9keTogJ01hZ25ldGljIGZpZWxkcyBhY3QgbGlrZSBpbnZpc2libGUgaGlnaHdheXMgZ3VpZGluZyBzb2xhciBwYXJ0aWNsZXMuIFNlbGVjdCBEaXBvbGUgdG8gc2hhcGUgRWFydGhcdTIwMTlzIGdsb2JhbCBOb3J0aC1hbmQtU291dGggYmFyLW1hZ25ldCBmaWVsZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgc2VjdGlvbklkOiAnc2VjLXRpbHQnLFxuICAgIHRpdGxlOiAnU3RlcCAzOiBEaWFsIHRoZSBSZXNvbmFuY2UgVGlsdCBTbGlkZXInLFxuICAgIGJvZHk6ICdTbGlkZSB0aGUgUmVzb25hbmNlIFRpbHQgYW5nbGUgdG93YXJkIEVhcnRoXHUyMDE5cyAxMVx1MDBCMCBtYWduZXRpYyB0aWx0IHVudGlsIHRoZSBnbG93aW5nIE9zY2lsbG9zY29wZSB3YXZlcyBsb2NrIHRvZ2V0aGVyIGluIGhhcm1vbnkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHNlY3Rpb25JZDogJ3NlYy1zaGllbGQnLFxuICAgIHRpdGxlOiAnU3RlcCA0OiBUZXN0IFNoaWVsZCAmIFN5bnRoZXNpemUhJyxcbiAgICBib2R5OiAnVGFwIFx1MjZBMSBUZXN0IFNvbGFyIEd1c3QgdG8gd2F0Y2ggRWFydGhcdTIwMTlzIG1hZ25ldGljIGRlZmxlY3RvciByaXBwbGUgYWdhaW5zdCBzb2xhciB3aW5kLCB0aGVuIHRhcCBcdTI3MjYgU3ludGhlc2l6ZSB0byB0cmlnZ2VyIHRoZSBTcGVjdHJ1bSBCbG9vbSEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IFZvY2FiRW50cnlbXSA9IFtcbiAge1xuICAgIHRlcm06ICdBdXJvcmEnLFxuICAgIGRlZmluaXRpb246ICdHbG93aW5nIGN1cnRhaW5zIG9mIGxpZ2h0IGhpZ2ggaW4gYSBwbGFuZXRcdTIwMTlzIGF0bW9zcGhlcmUsIGNyZWF0ZWQgd2hlbiBjaGFyZ2VkIHNwYWNlIHBhcnRpY2xlcyBlbmVyZ2l6ZSBhdG1vc3BoZXJpYyBnYXNlcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1NvbGFyIFdpbmQnLFxuICAgIGRlZmluaXRpb246ICdBIGNvbnRpbnVvdXMgYnJlZXplIG9mIGNoYXJnZWQgcGFydGljbGVzIHN0cmVhbWluZyBvdXR3YXJkIGZyb20gdGhlIFN1biBhdCBvdmVyIGEgbWlsbGlvbiBtaWxlcyBwZXIgaG91ci4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0RpcG9sZSBGaWVsZCcsXG4gICAgZGVmaW5pdGlvbjogJ0EgZ2xvYmFsIG1hZ25ldGljIGZpZWxkIHNoYXBlZCBsaWtlIGEgZ2lhbnQgYmFyIG1hZ25ldCB3aXRoIHR3byBtYWluIHBvbGVzIChFYXJ0aCwgSnVwaXRlciwgYW5kIFNhdHVybikuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUaWx0ZWQgT2Zmc2V0IEZpZWxkJyxcbiAgICBkZWZpbml0aW9uOiAnQSBsb3BzaWRlZCBtYWduZXRpYyBmaWVsZCB0aWx0ZWQgc2hhcnBseSBhbmQgc2hpZnRlZCBhd2F5IGZyb20gdGhlIHBsYW5ldFx1MjAxOXMgY2VudGVyIChVcmFudXMpLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ3J1c3RhbCBQYXRjaGVzJyxcbiAgICBkZWZpbml0aW9uOiAnTG9jYWxpemVkIG1hZ25ldGljIHVtYnJlbGxhcyBwcm9kdWNlZCBieSBhbmNpZW50IG1hZ25ldGl6ZWQgcm9ja3MgaW4gYSBwbGFuZXRcdTIwMTlzIGNydXN0IChNYXJzKS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1VsdHJhdmlvbGV0IChVVikgTGlnaHQnLFxuICAgIGRlZmluaXRpb246ICdIaWdoLWVuZXJneSBsaWdodCBiZXlvbmQgdmlzaWJsZSB2aW9sZXQuIFNwYWNlIHRlbGVzY29wZXMgdXNlIFVWIGxlbnNlcyB0byBzZWUgaHlkcm9nZW4gYW5kIENPXHUyMDgyIGF1cm9yYXMgb24gb3RoZXIgd29ybGRzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGxhc21hIFRvcnVzJyxcbiAgICBkZWZpbml0aW9uOiAnQSBnbG93aW5nIGRvbnV0IG9mIGVsZWN0cmlmaWVkIGdhcyB0cmFwcGVkIGluIG9yYml0IGFyb3VuZCBKdXBpdGVyLCBmZWQgYnkgdm9sY2Fub2VzIG9uIGl0cyBtb29uIElvLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU2hpZWxkIFN0YWJpbGl0eSAoTWFnbmV0b3BhdXNlKScsXG4gICAgZGVmaW5pdGlvbjogJ0hvdyBzdHJvbmdseSBhIHBsYW5ldFx1MjAxOXMgbWFnbmV0aWMgZGVmbGVjdG9yIHB1c2hlcyBiYWNrIGFuZCByaXBwbGVzIHdoZW4gaGl0IGJ5IGEgZ3VzdCBvZiBzb2xhciB3aW5kLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBGaWVsZEdlb21ldHJ5LFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgR2FzVHlwZSxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlbk1vZGUsXG4gIFNwZWN0cnVtVmlldyxcbiAgV29ybGRDb25maWcsXG4gIFdvcmxkSWQsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgV09STERfT1JERVIsIFdPUkxEUyB9IGZyb20gJy4vZGF0YS93b3JsZHMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNvbGFyUGFydGljbGUge1xuICB4OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgLTEuMiAuLiAxLjIgcmVsYXRpdmUgdG8gcGxhbmV0IGNlbnRlciAodW5pdHMgb2YgcGxhbmV0UmFkaXVzKVxuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgaXNHdXN0OiBib29sZWFuO1xuICBmdW5uZWxlZDogYm9vbGVhbjtcbiAgaHVlU2hpZnQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBCbG9vbVBob3RvbiB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBzeW50aGVzaXplZFdvcmxkczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgc2NvcmU6IDAsXG4gIGFjdGl2ZVdvcmxkOiAnZWFydGgnLFxufTtcblxuY29uc3QgU0FWRV9LRVkgPSAnYXVyb3JhX2dhbGxlcnlfc2F2ZV92MSc7XG5cbmV4cG9ydCBjbGFzcyBBdXJvcmFTaW11bGF0aW9uIHtcbiAgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgYWN0aXZlV29ybGQ6IFdvcmxkSWQgPSAnZWFydGgnO1xuICBzZWxlY3RlZEdhczogR2FzVHlwZSA9ICdIMic7IC8vIEludGVudGlvbmFsbHkgc3RhcnRzIHVubWF0Y2hlZCBvbiBFYXJ0aCBmb3IgdHV0b3JpYWwgc3RlcCAxXG4gIHNlbGVjdGVkRmllbGQ6IEZpZWxkR2VvbWV0cnkgPSAndGlsdGVkX29mZnNldCc7IC8vIFVubWF0Y2hlZCBmb3IgdHV0b3JpYWwgc3RlcCAyXG4gIHRpbHREZWcgPSAzMjtcbiAgc3BlY3RydW1WaWV3OiBTcGVjdHJ1bVZpZXcgPSAnbWl4JztcblxuICBzeW50aGVzaXplZFdvcmxkcyA9IG5ldyBTZXQ8V29ybGRJZD4oKTtcbiAgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHR1dG9yaWFsQ29tcGxldGVkID0gZmFsc2U7XG4gIHR1dG9yaWFsU3RlcCA9IDA7IC8vIDAuLjNcbiAgc2NvcmUgPSAwO1xuXG4gIC8vIExpdmUgcGh5c2ljcyAvIHdhdmUgYW5pbWF0aW9uIHN0YXRlXG4gIHRpbWUgPSAwO1xuICBwYXVzZWQgPSBmYWxzZTtcbiAgZ3VzdFRlc3RlZEZvcldvcmxkID0gZmFsc2U7XG4gIGd1c3RFbmVyZ3kgPSAwOyAvLyAwLi4xIGFjdGl2ZSBndXN0IHN1cmdlXG4gIHNoaWVsZFJpcHBsZUFtcCA9IDA7IC8vIDAuLjEgc3ByaW5nLWRhbXBlciByaXBwbGUgYW1wbGl0dWRlIG9uIG1hZ25ldG9wYXVzZVxuICBzaGllbGRSaXBwbGVWZWwgPSAwO1xuICBzaGllbGRTdGFiaWxpdHkgPSAwLjYyOyAvLyAwLi4xIGxpdmUgZ2F1Z2UgcmVhZG91dFxuICBibG9vbVRpbWVyID0gMDsgLy8gPiAwIGR1cmluZyBTcGVjdHJ1bSBCbG9vbSBjZWxlYnJhdGlvbiAoc2Vjb25kcylcbiAgd2FzVGlsdExvY2tlZCA9IGZhbHNlO1xuXG4gIHBhcnRpY2xlczogU29sYXJQYXJ0aWNsZVtdID0gW107XG4gIGJsb29tUGhvdG9uczogQmxvb21QaG90b25bXSA9IFtdO1xuXG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGlzdGVuZXJzID0gbmV3IFNldDwoKSA9PiB2b2lkPigpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuc2VlZFBhcnRpY2xlcygpO1xuICB9XG5cbiAgb25DaGFuZ2UoZm46ICgpID0+IHZvaWQpOiAoKSA9PiB2b2lkIHtcbiAgICB0aGlzLmxpc3RlbmVycy5hZGQoZm4pO1xuICAgIHJldHVybiAoKSA9PiB0aGlzLmxpc3RlbmVycy5kZWxldGUoZm4pO1xuICB9XG5cbiAgZW1pdENoYW5nZSgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGZuIG9mIHRoaXMubGlzdGVuZXJzKSBmbigpO1xuICB9XG5cbiAgZ2V0IHdvcmxkKCk6IFdvcmxkQ29uZmlnIHtcbiAgICByZXR1cm4gV09STERTW3RoaXMuYWN0aXZlV29ybGRdO1xuICB9XG5cbiAgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTxib29sZWFuPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICAgIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IHZhbGlkV29ybGRzID0gQXJyYXkuaXNBcnJheShyYXcuc3ludGhlc2l6ZWRXb3JsZHMpXG4gICAgICA/IHJhdy5zeW50aGVzaXplZFdvcmxkcy5maWx0ZXIoKHcpOiB3IGlzIFdvcmxkSWQgPT4gV09STERfT1JERVIuaW5jbHVkZXModyBhcyBXb3JsZElkKSlcbiAgICAgIDogW107XG4gICAgdGhpcy5zeW50aGVzaXplZFdvcmxkcyA9IG5ldyBTZXQodmFsaWRXb3JsZHMpO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzID0gbmV3IFNldChBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gcmF3LnNlZW5Db25jZXB0cy5tYXAoU3RyaW5nKSA6IFtdKTtcbiAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gQm9vbGVhbihyYXcudHV0b3JpYWxDb21wbGV0ZWQpO1xuICAgIHRoaXMuc2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUocmF3LnNjb3JlKSA/IE51bWJlcihyYXcuc2NvcmUpIDogMDtcbiAgICBpZiAocmF3LmFjdGl2ZVdvcmxkICYmIFdPUkxEX09SREVSLmluY2x1ZGVzKHJhdy5hY3RpdmVXb3JsZCkpIHtcbiAgICAgIHRoaXMuYWN0aXZlV29ybGQgPSByYXcuYWN0aXZlV29ybGQ7XG4gICAgfVxuICAgIGlmICh0aGlzLnN5bnRoZXNpemVkV29ybGRzLmhhcyh0aGlzLmFjdGl2ZVdvcmxkKSkge1xuICAgICAgdGhpcy5hcHBseU1hdGNoZWRQcmVzZXQodGhpcy5hY3RpdmVXb3JsZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXBwbHlJbml0aWFsVW5tYXRjaGVkUHJlc2V0KHRoaXMuYWN0aXZlV29ybGQpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICByZXR1cm4gdmFsaWRXb3JsZHMubGVuZ3RoID4gMDtcbiAgfVxuXG4gIHN0YXJ0QXV0b1NhdmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkgcmV0dXJuO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiB0aGlzLmJ1aWxkU2F2ZURhdGEoKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZURhdGEoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgc3ludGhlc2l6ZWRXb3JsZHM6IEFycmF5LmZyb20odGhpcy5zeW50aGVzaXplZFdvcmxkcyksXG4gICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmZyb20odGhpcy5zZWVuQ29uY2VwdHMpLFxuICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IHRoaXMudHV0b3JpYWxDb21wbGV0ZWQsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGFjdGl2ZVdvcmxkOiB0aGlzLmFjdGl2ZVdvcmxkLFxuICAgIH07XG4gIH1cblxuICBwZXJzaXN0Tm93KCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLmJ1aWxkU2F2ZURhdGEoKSk7XG4gIH1cblxuICBlbnRlckdhbGxlcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGFydEF1dG9TYXZlKCk7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlV29ybGQgPT09ICdlYXJ0aCcgJiYgIXRoaXMuc3ludGhlc2l6ZWRXb3JsZHMuaGFzKCdlYXJ0aCcpKSB7XG4gICAgICB0aGlzLmFwcGx5SW5pdGlhbFVubWF0Y2hlZFByZXNldCgnZWFydGgnKTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB9XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBzZWxlY3RXb3JsZChpZDogV29ybGRJZCk6IHsgc2hvd0NvbmNlcHQ6IGJvb2xlYW4gfSB7XG4gICAgaWYgKCFXT1JMRFNbaWRdKSByZXR1cm4geyBzaG93Q29uY2VwdDogZmFsc2UgfTtcbiAgICB0aGlzLmFjdGl2ZVdvcmxkID0gaWQ7XG4gICAgdGhpcy5ibG9vbVRpbWVyID0gMDtcbiAgICB0aGlzLmJsb29tUGhvdG9ucyA9IFtdO1xuICAgIHRoaXMuZ3VzdEVuZXJneSA9IDA7XG4gICAgdGhpcy5zaGllbGRSaXBwbGVBbXAgPSAwO1xuXG4gICAgaWYgKHRoaXMuc3ludGhlc2l6ZWRXb3JsZHMuaGFzKGlkKSkge1xuICAgICAgdGhpcy5hcHBseU1hdGNoZWRQcmVzZXQoaWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFwcGx5SW5pdGlhbFVubWF0Y2hlZFByZXNldChpZCk7XG4gICAgfVxuXG4gICAgY29uc3Qgd29ybGRDZmcgPSBXT1JMRFNbaWRdO1xuICAgIGNvbnN0IHNob3dDb25jZXB0ID0gQm9vbGVhbih3b3JsZENmZy5jb25jZXB0SW50cm8gJiYgIXRoaXMuc2VlbkNvbmNlcHRzLmhhcyhpZCkpO1xuICAgIGlmIChzaG93Q29uY2VwdCkge1xuICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGlkKTtcbiAgICAgIHRoaXMucGVyc2lzdE5vdygpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlVHV0b3JpYWxQcm9ncmVzcygpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICAgIHJldHVybiB7IHNob3dDb25jZXB0IH07XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TWF0Y2hlZFByZXNldChpZDogV29ybGRJZCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBXT1JMRFNbaWRdO1xuICAgIHRoaXMuc2VsZWN0ZWRHYXMgPSB3LnRhcmdldEdhcztcbiAgICB0aGlzLnNlbGVjdGVkRmllbGQgPSB3LnRhcmdldEZpZWxkO1xuICAgIHRoaXMudGlsdERlZyA9IHcudGFyZ2V0VGlsdERlZztcbiAgICB0aGlzLmd1c3RUZXN0ZWRGb3JXb3JsZCA9IHRydWU7XG4gICAgdGhpcy53YXNUaWx0TG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnNoaWVsZFN0YWJpbGl0eSA9IHcuc2hpZWxkU3RyZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5SW5pdGlhbFVubWF0Y2hlZFByZXNldChpZDogV29ybGRJZCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBXT1JMRFNbaWRdO1xuICAgIC8vIFBpY2sgYSBjb250cmFzdGluZyBzdGFydGluZyBnYXMgYW5kIGZpZWxkIHNvIHBsYXllcnMgYWN0aXZlbHkgZGlzY292ZXIgYW5kIG1hdGNoIHRoZW1cbiAgICB0aGlzLnNlbGVjdGVkR2FzID0gdy50YXJnZXRHYXMgPT09ICdPMl9OMicgPyAnSDInIDogdy50YXJnZXRHYXMgPT09ICdIMicgPyAnTzJfTjInIDogJ0gyJztcbiAgICB0aGlzLnNlbGVjdGVkRmllbGQgPVxuICAgICAgdy50YXJnZXRGaWVsZCA9PT0gJ2RpcG9sZSdcbiAgICAgICAgPyAndGlsdGVkX29mZnNldCdcbiAgICAgICAgOiB3LnRhcmdldEZpZWxkID09PSAndGlsdGVkX29mZnNldCdcbiAgICAgICAgICA/ICdkaXBvbGUnXG4gICAgICAgICAgOiAnZGlwb2xlJztcbiAgICB0aGlzLnRpbHREZWcgPSB3LmRlZmF1bHRUaWx0RGVnO1xuICAgIHRoaXMuZ3VzdFRlc3RlZEZvcldvcmxkID0gZmFsc2U7XG4gICAgdGhpcy53YXNUaWx0TG9ja2VkID0gdGhpcy5pc1RpbHRNYXRjaGVkKCk7XG4gICAgdGhpcy5zaGllbGRTdGFiaWxpdHkgPSBNYXRoLm1heCgwLjI4LCB3LnNoaWVsZFN0cmVuZ3RoICogMC41NSk7XG4gIH1cblxuICBzZXRHYXMoZ2FzOiBHYXNUeXBlKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZWxlY3RlZEdhcyA9IGdhcztcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICByZXR1cm4gdGhpcy5pc0dhc01hdGNoZWQoKTtcbiAgfVxuXG4gIHNldEZpZWxkKGZpZWxkOiBGaWVsZEdlb21ldHJ5KTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZWxlY3RlZEZpZWxkID0gZmllbGQ7XG4gICAgdGhpcy51cGRhdGVUdXRvcmlhbFByb2dyZXNzKCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgcmV0dXJuIHRoaXMuaXNGaWVsZE1hdGNoZWQoKTtcbiAgfVxuXG4gIHNldFRpbHQoZGVnOiBudW1iZXIpOiB7IGxvY2tlZE5vdzogYm9vbGVhbjsgcmVzb25hbmNlOiBudW1iZXIgfSB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDcwLCBNYXRoLnJvdW5kKGRlZykpKTtcbiAgICB0aGlzLnRpbHREZWcgPSBjbGFtcGVkO1xuICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMuaXNUaWx0TWF0Y2hlZCgpO1xuICAgIGNvbnN0IGxvY2tlZE5vdyA9IGxvY2tlZCAmJiAhdGhpcy53YXNUaWx0TG9ja2VkO1xuICAgIHRoaXMud2FzVGlsdExvY2tlZCA9IGxvY2tlZDtcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICByZXR1cm4geyBsb2NrZWROb3csIHJlc29uYW5jZTogdGhpcy5nZXRSZXNvbmFuY2UoKSB9O1xuICB9XG5cbiAgdG9nZ2xlU3BlY3RydW1WaWV3KCk6IFNwZWN0cnVtVmlldyB7XG4gICAgdGhpcy5zcGVjdHJ1bVZpZXcgPSB0aGlzLnNwZWN0cnVtVmlldyA9PT0gJ21peCcgPyAndXYnIDogJ21peCc7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgcmV0dXJuIHRoaXMuc3BlY3RydW1WaWV3O1xuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICB0aGlzLnBlcnNpc3ROb3coKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIGlzR2FzTWF0Y2hlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zZWxlY3RlZEdhcyA9PT0gdGhpcy53b3JsZC50YXJnZXRHYXM7XG4gIH1cblxuICBpc0ZpZWxkTWF0Y2hlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zZWxlY3RlZEZpZWxkID09PSB0aGlzLndvcmxkLnRhcmdldEZpZWxkO1xuICB9XG5cbiAgaXNUaWx0TWF0Y2hlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gTWF0aC5hYnModGhpcy50aWx0RGVnIC0gdGhpcy53b3JsZC50YXJnZXRUaWx0RGVnKSA8PSB0aGlzLndvcmxkLnRpbHRUb2xlcmFuY2VEZWc7XG4gIH1cblxuICAvKiogUmV0dXJucyAwLi4xIHJlc29uYW5jZSBhbGlnbm1lbnQgZm9yIHRoZSBPcHRpY3MgV2F2ZSBPc2NpbGxvc2NvcGUgKi9cbiAgZ2V0UmVzb25hbmNlKCk6IG51bWJlciB7XG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHRoaXMudGlsdERlZyAtIHRoaXMud29ybGQudGFyZ2V0VGlsdERlZyk7XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gZGlmZiAvIDM4KTtcbiAgICByZXR1cm4gTWF0aC5taW4oMSwgTWF0aC5wb3coc2NvcmUsIDEuMzUpKTtcbiAgfVxuXG4gIGlzUmVhZHlUb1N5bnRoZXNpemUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuaXNHYXNNYXRjaGVkKCkgJiYgdGhpcy5pc0ZpZWxkTWF0Y2hlZCgpICYmIHRoaXMuaXNUaWx0TWF0Y2hlZCgpICYmIHRoaXMuZ3VzdFRlc3RlZEZvcldvcmxkO1xuICB9XG5cbiAgaXNBbGxQYXJhbWV0ZXJzTWF0Y2hlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5pc0dhc01hdGNoZWQoKSAmJiB0aGlzLmlzRmllbGRNYXRjaGVkKCkgJiYgdGhpcy5pc1RpbHRNYXRjaGVkKCk7XG4gIH1cblxuICB0cmlnZ2VyU29sYXJHdXN0KCk6IHZvaWQge1xuICAgIHRoaXMuZ3VzdEVuZXJneSA9IDEuMDtcbiAgICB0aGlzLnNoaWVsZFJpcHBsZUFtcCA9IE1hdGgubWluKDEuMCwgdGhpcy5zaGllbGRSaXBwbGVBbXAgKyAwLjg1KTtcbiAgICB0aGlzLnNoaWVsZFJpcHBsZVZlbCA9IDMuMjtcbiAgICB0aGlzLmd1c3RUZXN0ZWRGb3JXb3JsZCA9IHRydWU7XG5cbiAgICAvLyBTcGF3biBhIGRlbnNlIGJ1cnN0IG9mIGdsb3dpbmcgc29sYXIgd2luZCBndXN0IHBhcnRpY2xlcyBmcm9tIHRoZSBsZWZ0XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogLTMuNCAtIE1hdGgucmFuZG9tKCkgKiAxLjQsXG4gICAgICAgIHk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMuMCxcbiAgICAgICAgdng6IDIuMyArIE1hdGgucmFuZG9tKCkgKiAxLjEsXG4gICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI1LFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMi40LFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgaXNHdXN0OiB0cnVlLFxuICAgICAgICBmdW5uZWxlZDogZmFsc2UsXG4gICAgICAgIGh1ZVNoaWZ0OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVUdXRvcmlhbFByb2dyZXNzKCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBzeW50aGVzaXplQ3VycmVudFdvcmxkKCk6IHsgc3VjY2VzczogYm9vbGVhbjsgbmV3bHlTeW50aGVzaXplZDogYm9vbGVhbjsgYWxsRG9uZTogYm9vbGVhbiB9IHtcbiAgICBpZiAoIXRoaXMuaXNBbGxQYXJhbWV0ZXJzTWF0Y2hlZCgpKSB7XG4gICAgICByZXR1cm4geyBzdWNjZXNzOiBmYWxzZSwgbmV3bHlTeW50aGVzaXplZDogZmFsc2UsIGFsbERvbmU6IGZhbHNlIH07XG4gICAgfVxuICAgIC8vIEVuc3VyZSBzaGllbGQgZ3VzdCB2aXN1YWwgcmlwcGxlcyBuaWNlbHkgZXZlbiBpZiBwbGF5ZXIgdGFwcGVkIFN5bnRoZXNpemUgZGlyZWN0bHlcbiAgICBpZiAoIXRoaXMuZ3VzdFRlc3RlZEZvcldvcmxkKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTb2xhckd1c3QoKTtcbiAgICB9XG5cbiAgICBjb25zdCBuZXdseVN5bnRoZXNpemVkID0gIXRoaXMuc3ludGhlc2l6ZWRXb3JsZHMuaGFzKHRoaXMuYWN0aXZlV29ybGQpO1xuICAgIGlmIChuZXdseVN5bnRoZXNpemVkKSB7XG4gICAgICB0aGlzLnN5bnRoZXNpemVkV29ybGRzLmFkZCh0aGlzLmFjdGl2ZVdvcmxkKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjAwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDI1O1xuICAgIH1cblxuICAgIGlmICh0aGlzLmFjdGl2ZVdvcmxkID09PSAnZWFydGgnICYmICF0aGlzLnR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIFNwZWN0cnVtIEJsb29tIGNlbGVicmF0aW9uXG4gICAgdGhpcy5ibG9vbVRpbWVyID0gMy40O1xuICAgIHRoaXMuZ3VzdEVuZXJneSA9IE1hdGgubWF4KHRoaXMuZ3VzdEVuZXJneSwgMC44NSk7XG4gICAgdGhpcy5zcGF3bkJsb29tUGhvdG9ucygpO1xuXG4gICAgdGhpcy5wZXJzaXN0Tm93KCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc3VjY2VzczogdHJ1ZSxcbiAgICAgIG5ld2x5U3ludGhlc2l6ZWQsXG4gICAgICBhbGxEb25lOiB0aGlzLnN5bnRoZXNpemVkV29ybGRzLnNpemUgPT09IFdPUkxEX09SREVSLmxlbmd0aCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJsb29tUGhvdG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy53b3JsZDtcbiAgICBjb25zdCBwYWxldHRlID0gW1xuICAgICAgdy5hdXJvcmFDb2xvcnMucHJpbWFyeSxcbiAgICAgIHcuYXVyb3JhQ29sb3JzLnNlY29uZGFyeSxcbiAgICAgIHcuYXVyb3JhQ29sb3JzLnV2UHJpbWFyeSxcbiAgICAgICcjZmZmZmZmJyxcbiAgICBdO1xuICAgIHRoaXMuYmxvb21QaG90b25zID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1NjsgaSsrKSB7XG4gICAgICB0aGlzLmJsb29tUGhvdG9ucy5wdXNoKHtcbiAgICAgICAgYW5nbGU6IChNYXRoLlBJICogMiAqIGkpIC8gNTYgKyBNYXRoLnJhbmRvbSgpICogMC4xNCxcbiAgICAgICAgcmFkaXVzOiAxLjA1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIHNwZWVkOiAwLjcgKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS44ICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVHV0b3JpYWxQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbENvbXBsZXRlZCB8fCB0aGlzLmFjdGl2ZVdvcmxkICE9PSAnZWFydGgnKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmlzR2FzTWF0Y2hlZCgpKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgfSBlbHNlIGlmICghdGhpcy5pc0ZpZWxkTWF0Y2hlZCgpKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfSBlbHNlIGlmICghdGhpcy5pc1RpbHRNYXRjaGVkKCkpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VlZFBhcnRpY2xlcygpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNzI7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh0aGlzLmNyZWF0ZUFtYmllbnRQYXJ0aWNsZSh0cnVlKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBbWJpZW50UGFydGljbGUocmFuZG9tWDogYm9vbGVhbik6IFNvbGFyUGFydGljbGUge1xuICAgIHJldHVybiB7XG4gICAgICB4OiByYW5kb21YID8gLTMuNCArIE1hdGgucmFuZG9tKCkgKiA2LjggOiAtMy40IC0gTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgIHk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMuOCxcbiAgICAgIHZ4OiAwLjk1ICsgTWF0aC5yYW5kb20oKSAqIDAuNjUsXG4gICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wOCxcbiAgICAgIHNpemU6IDEuMyArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICBhbHBoYTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICBpc0d1c3Q6IGZhbHNlLFxuICAgICAgZnVubmVsZWQ6IGZhbHNlLFxuICAgICAgaHVlU2hpZnQ6IE1hdGgucmFuZG9tKCksXG4gICAgfTtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCBkdCkpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBEZWNheSBndXN0IGVuZXJneSAmIGJsb29tIHRpbWVyXG4gICAgaWYgKHRoaXMuZ3VzdEVuZXJneSA+IDApIHtcbiAgICAgIHRoaXMuZ3VzdEVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZ3VzdEVuZXJneSAtIGNsYW1wZWREdCAqIDAuNDIpO1xuICAgIH1cbiAgICBpZiAodGhpcy5ibG9vbVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5ibG9vbVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5ibG9vbVRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICAvLyBTcHJpbmctZGFtcGVyIG1hZ25ldG9wYXVzZSBkZWZsZWN0b3IgcmlwcGxlXG4gICAgY29uc3Qgc3ByaW5nSyA9IDM2O1xuICAgIGNvbnN0IGRhbXBpbmcgPSAzLjg7XG4gICAgY29uc3QgYWNjZWwgPSAtc3ByaW5nSyAqIHRoaXMuc2hpZWxkUmlwcGxlQW1wIC0gZGFtcGluZyAqIHRoaXMuc2hpZWxkUmlwcGxlVmVsO1xuICAgIHRoaXMuc2hpZWxkUmlwcGxlVmVsICs9IGFjY2VsICogY2xhbXBlZER0O1xuICAgIHRoaXMuc2hpZWxkUmlwcGxlQW1wID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMS4yLCB0aGlzLnNoaWVsZFJpcHBsZUFtcCArIHRoaXMuc2hpZWxkUmlwcGxlVmVsICogY2xhbXBlZER0KSk7XG4gICAgaWYgKE1hdGguYWJzKHRoaXMuc2hpZWxkUmlwcGxlQW1wKSA8IDAuMDA1ICYmIE1hdGguYWJzKHRoaXMuc2hpZWxkUmlwcGxlVmVsKSA8IDAuMDIpIHtcbiAgICAgIHRoaXMuc2hpZWxkUmlwcGxlQW1wID0gMDtcbiAgICAgIHRoaXMuc2hpZWxkUmlwcGxlVmVsID0gMDtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggU2hpZWxkIFN0YWJpbGl0eSBnYXVnZSB0YXJnZXRcbiAgICBjb25zdCBmaWVsZEZhY3RvciA9IHRoaXMuaXNGaWVsZE1hdGNoZWQoKSA/IDEuMCA6IDAuNTg7XG4gICAgY29uc3QgdGlsdEZhY3RvciA9IDAuNjUgKyAwLjM1ICogdGhpcy5nZXRSZXNvbmFuY2UoKTtcbiAgICBjb25zdCBndXN0RGlwID0gdGhpcy5ndXN0RW5lcmd5ICogKDEgLSB0aGlzLndvcmxkLnNoaWVsZFN0cmVuZ3RoICogMC41NSkgKiAwLjI0O1xuICAgIGNvbnN0IHRhcmdldFN0YWJpbGl0eSA9IE1hdGgubWF4KFxuICAgICAgMC4xOCxcbiAgICAgIE1hdGgubWluKDEuMCwgdGhpcy53b3JsZC5zaGllbGRTdHJlbmd0aCAqIGZpZWxkRmFjdG9yICogdGlsdEZhY3RvciAtIGd1c3REaXApXG4gICAgKTtcbiAgICB0aGlzLnNoaWVsZFN0YWJpbGl0eSArPSAodGFyZ2V0U3RhYmlsaXR5IC0gdGhpcy5zaGllbGRTdGFiaWxpdHkpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogNSk7XG5cbiAgICAvLyBVcGRhdGUgc29sYXIgd2luZCBwYXJ0aWNsZXNcbiAgICBjb25zdCBib3dSYWRpdXMgPSB0aGlzLnNlbGVjdGVkRmllbGQgPT09ICdjcnVzdGFsX3BhdGNoZXMnID8gMS4xOCA6IDEuOTU7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWREdDtcbiAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZER0O1xuXG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChwLngsIHAueSk7XG4gICAgICAvLyBEZWZsZWN0IGFyb3VuZCBtYWduZXRvcGF1c2UgYm93IHNob2NrIG9uIHRoZSBzdW53YXJkIChsZWZ0KSBzaWRlXG4gICAgICBpZiAocC54IDwgMC4zICYmIGRpc3QgPCBib3dSYWRpdXMgJiYgZGlzdCA+IDAuODUpIHtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRGaWVsZCAhPT0gJ2NydXN0YWxfcGF0Y2hlcycpIHtcbiAgICAgICAgICAvLyBTb21lIHBhcnRpY2xlcyBmdW5uZWwgdG93YXJkIHRoZSBtYWduZXRpYyBwb2xlczsgbW9zdCBkZWZsZWN0IGFyb3VuZCB0aGUgYm93IHNob2NrXG4gICAgICAgICAgaWYgKE1hdGguYWJzKHAueSkgPCAwLjUyICYmICFwLmZ1bm5lbGVkKSB7XG4gICAgICAgICAgICBwLmZ1bm5lbGVkID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHAuZnVubmVsZWQpIHtcbiAgICAgICAgICAgIGNvbnN0IHBvbGVTaWduID0gcC55ID49IDAgPyAxIDogLTE7XG4gICAgICAgICAgICBjb25zdCB0aWx0UmFkID0gKHRoaXMudGlsdERlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgICAgICAgY29uc3QgcG9sZVggPSBNYXRoLnNpbih0aWx0UmFkKSAqIHBvbGVTaWduICogMC45O1xuICAgICAgICAgICAgY29uc3QgcG9sZVkgPSAtTWF0aC5jb3ModGlsdFJhZCkgKiBwb2xlU2lnbiAqIDAuOTU7XG4gICAgICAgICAgICBwLnZ4ICs9IChwb2xlWCAtIHAueCkgKiAzLjggKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgICBwLnZ5ICs9IChwb2xlWSAtIHAueSkgKiAzLjggKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IHB1c2hZID0gcC55ID49IDAgPyAxIDogLTE7XG4gICAgICAgICAgICBwLnZ5ICs9IHB1c2hZICogKDIuNiArIHRoaXMuc2hpZWxkUmlwcGxlQW1wICogMi4yKSAqIGNsYW1wZWREdDtcbiAgICAgICAgICAgIHAudnggKj0gMSAtIDAuMzUgKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIENydXN0YWwgcGF0Y2hlczogc29sYXIgd2luZCB3YXNoZXMgY2xvc2VyIHRvIE1hcnMgYW5kIHN3aXJscyBpbnRvIHNtYWxsIGxvY2FsIHBvY2tldHNcbiAgICAgICAgICBpZiAoZGlzdCA8IDEuMjIpIHtcbiAgICAgICAgICAgIGNvbnN0IHB1c2hZID0gcC55ID49IDAgPyAwLjggOiAtMC44O1xuICAgICAgICAgICAgcC52eSArPSBwdXNoWSAqIDEuNCAqIGNsYW1wZWREdDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQWJzb3JiIGF0IHBsYW5ldCBzdXJmYWNlIG9yIHJlY3ljbGUgcGFzdCByaWdodCBlZGdlXG4gICAgICBpZiAoZGlzdCA8IDAuOTQgfHwgcC54ID4gMy42IHx8IE1hdGguYWJzKHAueSkgPiAyLjYpIHtcbiAgICAgICAgaWYgKHAuaXNHdXN0KSB7XG4gICAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIE9iamVjdC5hc3NpZ24ocCwgdGhpcy5jcmVhdGVBbWJpZW50UGFydGljbGUoZmFsc2UpKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBibG9vbSBjZWxlYnJhdGlvbiBwaG90b25zXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmxvb21QaG90b25zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwaCA9IHRoaXMuYmxvb21QaG90b25zW2ldO1xuICAgICAgcGgubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBwaC5yYWRpdXMgKz0gcGguc3BlZWQgKiBjbGFtcGVkRHQ7XG4gICAgICBwaC5hbmdsZSArPSAwLjMyICogY2xhbXBlZER0O1xuICAgICAgaWYgKHBoLmxpZmUgPj0gcGgubWF4TGlmZSkge1xuICAgICAgICB0aGlzLmJsb29tUGhvdG9ucy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogNSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBhY3RpdmVXb3JsZDogdGhpcy5hY3RpdmVXb3JsZCxcbiAgICAgICAgc2VsZWN0ZWRHYXM6IHRoaXMuc2VsZWN0ZWRHYXMsXG4gICAgICAgIHNlbGVjdGVkRmllbGQ6IHRoaXMuc2VsZWN0ZWRGaWVsZCxcbiAgICAgICAgdGlsdERlZzogdGhpcy50aWx0RGVnLFxuICAgICAgICByZXNvbmFuY2U6IE1hdGgucm91bmQodGhpcy5nZXRSZXNvbmFuY2UoKSAqIDEwMCksXG4gICAgICAgIHNoaWVsZFN0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnNoaWVsZFN0YWJpbGl0eSAqIDEwMCksXG4gICAgICAgIGd1c3RUZXN0ZWQ6IHRoaXMuZ3VzdFRlc3RlZEZvcldvcmxkLFxuICAgICAgICBzcGVjdHJ1bVZpZXc6IHRoaXMuc3BlY3RydW1WaWV3LFxuICAgICAgICBzeW50aGVzaXplZENvdW50OiB0aGlzLnN5bnRoZXNpemVkV29ybGRzLnNpemUsXG4gICAgICAgIHN5bnRoZXNpemVkV29ybGRzOiBBcnJheS5mcm9tKHRoaXMuc3ludGhlc2l6ZWRXb3JsZHMpLFxuICAgICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgICB0dXRvcmlhbENvbXBsZXRlZDogdGhpcy50dXRvcmlhbENvbXBsZXRlZCxcbiAgICAgICAgcmVhZHlUb1N5bnRoZXNpemU6IHRoaXMuaXNSZWFkeVRvU3ludGhlc2l6ZSgpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQXVyb3JhU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBHQVNfUEFMRVRURVMgfSBmcm9tICcuL2RhdGEvd29ybGRzJztcbmltcG9ydCB7IFdvcmxkQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBBdXJvcmFSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltYWdlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iZ19jb3Ntb3MucG5nJztcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICB9XG5cbiAgLyoqIENvbXB1dGVzIHJlc3BvbnNpdmUgcGxhbmV0IGNlbnRlciAmIHJhZGl1cyBzbyBpdCBuZXZlciBjb2xsaWRlcyB3aXRoIEhVRCBvciBjb250cm9sIGRlY2sgKi9cbiAgcHJpdmF0ZSBnZXRTdGFnZU1ldHJpY3MoaXNUaXRsZTogYm9vbGVhbik6IHsgY3g6IG51bWJlcjsgY3k6IG51bWJlcjsgcjogbnVtYmVyOyBpc1BvcnRyYWl0OiBib29sZWFuIH0ge1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdyA8PSA2ODAgJiYgaCA+IHc7XG5cbiAgICBpZiAoaXNUaXRsZSkge1xuICAgICAgY29uc3QgciA9IE1hdGgubWluKHcsIGgpICogMC4yNDtcbiAgICAgIHJldHVybiB7IGN4OiB3ICogMC41LCBjeTogaCAqIDAuNSwgcjogTWF0aC5tYXgoNzAsIE1hdGgubWluKDE4NSwgcikpLCBpc1BvcnRyYWl0IH07XG4gICAgfVxuXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIFBsYW5ldCBzaXRzIGNsZWFubHkgaW4gdXBwZXItbWlkZGxlIHN0YWdlIGFib3ZlIHRoZSBib3R0b20gY29udHJvbCBkZWNrXG4gICAgICBjb25zdCByID0gTWF0aC5taW4odyAqIDAuMjMsIGggKiAwLjEyNSk7XG4gICAgICByZXR1cm4geyBjeDogdyAqIDAuNSwgY3k6IGggKiAwLjM1LCByOiBNYXRoLm1heCg1NCwgTWF0aC5taW4oMTA1LCByKSksIGlzUG9ydHJhaXQgfTtcbiAgICB9XG5cbiAgICAvLyBEZXNrdG9wICYgTGFuZHNjYXBlOiBzaGlmdCBwbGFuZXQgc2xpZ2h0bHkgbGVmdCBvZiBjZW50ZXIgdG8gYmFsYW5jZSByaWdodC1oYW5kIGNvbnRyb2wgY29uc29sZVxuICAgIGNvbnN0IGRlY2tXaWR0aCA9IHcgPD0gOTAwID8gMzA1IDogMzU2O1xuICAgIGNvbnN0IHVzYWJsZVcgPSBNYXRoLm1heCgzMjAsIHcgLSBkZWNrV2lkdGgpO1xuICAgIGNvbnN0IGN4ID0gdXNhYmxlVyAqIDAuNTI7XG4gICAgY29uc3QgY3kgPSBoICogMC41MjtcbiAgICBjb25zdCByID0gTWF0aC5taW4odXNhYmxlVyAqIDAuMjEsIGggKiAwLjI0KTtcbiAgICByZXR1cm4geyBjeCwgY3ksIHI6IE1hdGgubWF4KDU4LCBNYXRoLm1pbigxNDgsIHIpKSwgaXNQb3J0cmFpdCB9O1xuICB9XG5cbiAgcmVuZGVyKHNpbTogQXVyb3JhU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgsIHNpbSk7XG5cbiAgICBjb25zdCB7IGN4LCBjeSwgciwgaXNQb3J0cmFpdCB9ID0gdGhpcy5nZXRTdGFnZU1ldHJpY3Moc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgY29uc3Qgd29ybGQgPSBzaW0ud29ybGQ7XG4gICAgY29uc3QgaXNUaXRsZSA9IHNpbS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgZWZmZWN0aXZlRmllbGQgPSBpc1RpdGxlID8gd29ybGQudGFyZ2V0RmllbGQgOiBzaW0uc2VsZWN0ZWRGaWVsZDtcbiAgICBjb25zdCB0aWx0UmFkID0gKChpc1RpdGxlID8gd29ybGQudGFyZ2V0VGlsdERlZyA6IHNpbS50aWx0RGVnKSAqIE1hdGguUEkpIC8gMTgwO1xuICAgIGNvbnN0IGlzVXZNb2RlID0gc2ltLnNwZWN0cnVtVmlldyA9PT0gJ3V2JztcblxuICAgIC8vIERldGVybWluZSBhY3RpdmUgYXVyb3JhIGNvbG9yIHBhaXIgZnJvbSBwbGF5ZXIncyBzZWxlY3RlZCBnYXMgKGdpdmVzIGltbWVkaWF0ZSBjaGVtaXN0cnkgZmVlZGJhY2shKVxuICAgIGNvbnN0IGdhc1BhbCA9IEdBU19QQUxFVFRFU1tpc1RpdGxlID8gd29ybGQudGFyZ2V0R2FzIDogc2ltLnNlbGVjdGVkR2FzXTtcbiAgICBjb25zdCBwcmltYXJ5Q29sb3IgPSBpc1V2TW9kZSA/IHdvcmxkLmF1cm9yYUNvbG9ycy51dlByaW1hcnkgOiBnYXNQYWwucHJpbWFyeTtcbiAgICBjb25zdCBzZWNvbmRhcnlDb2xvciA9IGlzVXZNb2RlID8gd29ybGQuYXVyb3JhQ29sb3JzLnV2U2Vjb25kYXJ5IDogZ2FzUGFsLnNlY29uZGFyeTtcblxuICAgIGNvbnN0IHJlc29uYW5jZSA9IGlzVGl0bGUgPyAxLjAgOiBzaW0uZ2V0UmVzb25hbmNlKCk7XG4gICAgY29uc3QgbWF0Y2hCb251cyA9IGlzVGl0bGVcbiAgICAgID8gMS4xNVxuICAgICAgOiAoc2ltLmlzR2FzTWF0Y2hlZCgpID8gMC4zNSA6IDAuMTUpICsgKHNpbS5pc0ZpZWxkTWF0Y2hlZCgpID8gMC4yNSA6IDAuMSkgKyByZXNvbmFuY2UgKiAwLjQ7XG4gICAgY29uc3QgYXVyb3JhSW50ZW5zaXR5ID0gTWF0aC5taW4oMS40LCBtYXRjaEJvbnVzICsgc2ltLmd1c3RFbmVyZ3kgKiAwLjU1ICsgKHNpbS5ibG9vbVRpbWVyID4gMCA/IDAuNDUgOiAwKSk7XG5cbiAgICAvLyAxLiBJbmNvbWluZyBzb2xhciB3aW5kIGRpcmVjdGlvbiBjdWUgKHN1YnRsZSBzdW53YXJkIGdsb3cgb24gZmFyIGxlZnQpXG4gICAgdGhpcy5kcmF3U29sYXJXaW5kR2xvdyhjdHgsIGN4LCBjeSwgciwgc2ltKTtcblxuICAgIC8vIDIuIE1hZ25ldG9wYXVzZSBib3ctc2hvY2sgZGVmbGVjdG9yIHdpdGggbGl2ZSBzcHJpbmctZGFtcGVyIHJpcHBsZVxuICAgIHRoaXMuZHJhd01hZ25ldG9wYXVzZURlZmxlY3RvcihjdHgsIGN4LCBjeSwgciwgc2ltLCBlZmZlY3RpdmVGaWVsZCk7XG5cbiAgICAvLyAzLiBNYWduZXRpYyBmaWVsZCBsaW5lcyAoYmVoaW5kIHBsYW5ldClcbiAgICB0aGlzLmRyYXdNYWduZXRpY0ZpZWxkTGluZXMoY3R4LCBjeCwgY3ksIHIsIHRpbHRSYWQsIHNpbSwgcHJpbWFyeUNvbG9yLCBlZmZlY3RpdmVGaWVsZCk7XG5cbiAgICAvLyA0LiBTYXR1cm4gLyBVcmFudXMgYmFjayByaW5nc1xuICAgIGlmICh3b3JsZC5oYXNSaW5ncykge1xuICAgICAgdGhpcy5kcmF3UGxhbmV0YXJ5UmluZ3MoY3R4LCBjeCwgY3ksIHIsIHdvcmxkLCBmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gNS4gSnVwaXRlcidzIElvIHZvbGNhbmljIHBsYXNtYSB0b3J1cyAoYmFjayBoYWxmKVxuICAgIGlmICh3b3JsZC5oYXNJb1RvcnVzKSB7XG4gICAgICB0aGlzLmRyYXdJb1BsYXNtYVRvcnVzKGN0eCwgY3gsIGN5LCByLCBzaW0udGltZSwgZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDYuIFNvbGFyIHdpbmQgcGFydGljbGVzXG4gICAgdGhpcy5kcmF3U29sYXJQYXJ0aWNsZXMoY3R4LCBjeCwgY3ksIHIsIHNpbSwgcHJpbWFyeUNvbG9yKTtcblxuICAgIC8vIDcuIFRoZSBQbGFuZXQgaXRzZWxmXG4gICAgdGhpcy5kcmF3UGxhbmV0Qm9keShjdHgsIGN4LCBjeSwgciwgd29ybGQsIHNpbS50aW1lLCBpc1V2TW9kZSk7XG5cbiAgICAvLyA4LiBMaXZlIFN5bnRoZXNpemVkIEF1cm9yYSBDdXJ0YWlucyAmIE92YWxzXG4gICAgdGhpcy5kcmF3QXVyb3JhQ3VydGFpbnMoY3R4LCBjeCwgY3ksIHIsIHRpbHRSYWQsIHNpbSwgcHJpbWFyeUNvbG9yLCBzZWNvbmRhcnlDb2xvciwgYXVyb3JhSW50ZW5zaXR5LCBlZmZlY3RpdmVGaWVsZCk7XG5cbiAgICAvLyA5LiBTYXR1cm4gLyBVcmFudXMgZnJvbnQgcmluZ3NcbiAgICBpZiAod29ybGQuaGFzUmluZ3MpIHtcbiAgICAgIHRoaXMuZHJhd1BsYW5ldGFyeVJpbmdzKGN0eCwgY3gsIGN5LCByLCB3b3JsZCwgdHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gMTAuIEp1cGl0ZXIncyBJbyB2b2xjYW5pYyBwbGFzbWEgdG9ydXMgKGZyb250IGhhbGYgKyBvcmJpdGluZyBtb29uIElvKVxuICAgIGlmICh3b3JsZC5oYXNJb1RvcnVzKSB7XG4gICAgICB0aGlzLmRyYXdJb1BsYXNtYVRvcnVzKGN0eCwgY3gsIGN5LCByLCBzaW0udGltZSwgdHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gMTEuIFNwZWN0cnVtIEJsb29tIENlbGVicmF0aW9uIHdhdmVzICYgcGhvdG9uc1xuICAgIGlmIChzaW0uYmxvb21UaW1lciA+IDAgfHwgc2ltLmJsb29tUGhvdG9ucy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmRyYXdTcGVjdHJ1bUJsb29tKGN0eCwgY3gsIGN5LCByLCBzaW0sIHByaW1hcnlDb2xvciwgc2Vjb25kYXJ5Q29sb3IpO1xuICAgIH1cblxuICAgIC8vIDEyLiBPcHRpY3MgV2F2ZSBPc2NpbGxvc2NvcGUgaW5zZXQgKGR1cmluZyBnYW1lcGxheSlcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmRyYXdPc2NpbGxvc2NvcGUoY3R4LCBzaW0sIHByaW1hcnlDb2xvciwgc2Vjb25kYXJ5Q29sb3IsIGlzUG9ydHJhaXQpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBBdXJvcmFTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgaWYgKHRoaXMuYmdSZWFkeSkge1xuICAgICAgLy8gQ292ZXItZml0IHRoZSBnZW5lcmF0ZWQgY29zbWljIGJhY2tkcm9wXG4gICAgICBjb25zdCBpbWdSYXRpbyA9IHRoaXMuYmdJbWFnZS53aWR0aCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3UmF0aW8gPSB3IC8gaDtcbiAgICAgIGxldCBkcmF3VyA9IHc7XG4gICAgICBsZXQgZHJhd0ggPSBoO1xuICAgICAgbGV0IG94ID0gMDtcbiAgICAgIGxldCBveSA9IDA7XG4gICAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgICAgZHJhd0ggPSB3IC8gaW1nUmF0aW87XG4gICAgICAgIG95ID0gKGggLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IGggKiBpbWdSYXRpbztcbiAgICAgICAgb3ggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBveCwgb3ksIGRyYXdXLCBkcmF3SCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNDUsIGggKiAwLjUsIDQwLCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSAqIDAuOCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzBkMTUzOCcpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTA4MTYnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIFVWIFNwZWN0cm9tZXRlciB0aW50IG92ZXJsYXkgd2hlbiBVViBsZW5zIGlzIGFjdGl2ZVxuICAgIGlmIChzaW0uc3BlY3RydW1WaWV3ID09PSAndXYnKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNDYsIDE2LCAxMDEsIDAuMjgpJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgdHdpbmtsaW5nIGZvcmVncm91bmQgc3RhciBwaW5wb2ludHNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgY29uc3Qgc3ggPSAoKGkgKiAxOTcuMykgJSAxKSAqIHc7XG4gICAgICBjb25zdCBzeSA9ICgoaSAqIDMxMS43KSAlIDEpICogaDtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjI1ICsgMC41NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbihzaW0udGltZSAqICgxLjIgKyAoaSAlIDUpICogMC40KSArIGkpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMTAsIDIzMiwgMjU1LCAke3R3aW5rbGUudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3gsIHN5LCBpICUgNiA9PT0gMCA/IDEuNyA6IDEuMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NvbGFyV2luZEdsb3coXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBzaW06IEF1cm9yYVNpbXVsYXRpb25cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbGVmdFggPSBNYXRoLm1heCgwLCBjeCAtIHIgKiAzLjQpO1xuICAgIGNvbnN0IGd1c3RCb29zdCA9IDAuMTIgKyBzaW0uZ3VzdEVuZXJneSAqIDAuMjY7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChsZWZ0WCwgY3ksIDEwLCBsZWZ0WCwgY3ksIHIgKiAyLjgpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1MSwgMTkxLCAzNiwgJHtndXN0Qm9vc3QudG9GaXhlZCgyKX0pYCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgYHJnYmEoNTYsIDE4OSwgMjQ4LCAkeyhndXN0Qm9vc3QgKiAwLjQ1KS50b0ZpeGVkKDIpfSlgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNYWduZXRvcGF1c2VEZWZsZWN0b3IoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBzaW06IEF1cm9yYVNpbXVsYXRpb24sXG4gICAgZWZmZWN0aXZlRmllbGQ6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBpc0NydXN0YWwgPSBlZmZlY3RpdmVGaWVsZCA9PT0gJ2NydXN0YWxfcGF0Y2hlcyc7XG4gICAgY29uc3QgYm93UiA9IGlzQ3J1c3RhbCA/IHIgKiAxLjI0IDogciAqIDIuMDI7XG4gICAgY29uc3QgcmlwcGxlID0gc2ltLnNoaWVsZFJpcHBsZUFtcDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGNvbnN0IGxheWVycyA9IGlzQ3J1c3RhbCA/IDEgOiAyO1xuICAgIGZvciAobGV0IGxheWVyID0gMDsgbGF5ZXIgPCBsYXllcnM7IGxheWVyKyspIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gNDg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5QSSAqIDAuNTUgKyB0ICogTWF0aC5QSSAqIDAuOTsgLy8gTGVmdC1zaWRlIGJvdyBzaG9jayBhcmNcbiAgICAgICAgY29uc3Qgd2F2ZSA9XG4gICAgICAgICAgTWF0aC5zaW4odCAqIE1hdGguUEkgKiA4IC0gc2ltLnRpbWUgKiAxMikgKiByaXBwbGUgKiByICogMC4xMiArXG4gICAgICAgICAgTWF0aC5zaW4odCAqIE1hdGguUEkgKiAzICsgc2ltLnRpbWUgKiAzKSAqIHIgKiAwLjAyO1xuICAgICAgICBjb25zdCByYWQgPSBib3dSICsgbGF5ZXIgKiByICogMC4xNCArIHdhdmU7XG4gICAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiByYWQgKiAoaXNDcnVzdGFsID8gMS4wIDogMS4wOCk7XG4gICAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihhbmdsZSkgKiByYWQgKiAoaXNDcnVzdGFsID8gMS4wIDogMS4xOCk7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBhbHBoYSA9IChpc0NydXN0YWwgPyAwLjIyIDogMC4zNCkgKyByaXBwbGUgKiAwLjUyIC0gbGF5ZXIgKiAwLjEyO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgcmlwcGxlID4gMC4xNVxuICAgICAgICAgID8gYHJnYmEoNzgsIDI0MiwgMjI0LCAke01hdGgubWluKDAuOTUsIGFscGhhKS50b0ZpeGVkKDIpfSlgXG4gICAgICAgICAgOiBgcmdiYSg5NiwgMTY1LCAyNTAsICR7TWF0aC5tYXgoMC4xMiwgYWxwaGEpLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gKGxheWVyID09PSAwID8gMi41IDogMS40KSArIHJpcHBsZSAqIDIuNDtcbiAgICAgIGlmIChpc0NydXN0YWwpIHtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA4XSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01hZ25ldGljRmllbGRMaW5lcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHRpbHRSYWQ6IG51bWJlcixcbiAgICBzaW06IEF1cm9yYVNpbXVsYXRpb24sXG4gICAgYWNjZW50Q29sb3I6IHN0cmluZyxcbiAgICBlZmZlY3RpdmVGaWVsZDogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGNvbnN0IHB1bHNlID0gMC43MiArIDAuMjggKiBNYXRoLnNpbihzaW0udGltZSAqIDMuMik7XG4gICAgY29uc3QgYmFzZUFscGhhID0gKDAuMjggKyBzaW0uZ2V0UmVzb25hbmNlKCkgKiAwLjI4ICsgc2ltLmd1c3RFbmVyZ3kgKiAwLjI1KSAqIHB1bHNlO1xuXG4gICAgaWYgKGVmZmVjdGl2ZUZpZWxkID09PSAnY3J1c3RhbF9wYXRjaGVzJykge1xuICAgICAgLy8gTWFycy1zdHlsZSBsb2NhbGl6ZWQgY3J1c3RhbCBtYWduZXRpYyB1bWJyZWxsYSBhcmNoZXMgc3Byb3V0aW5nIGZyb20gdGhlIHN1cmZhY2VcbiAgICAgIGNvbnN0IHBhdGNoQW5nbGVzID0gWzAuNjUsIDEuMzUsIDIuMDUsIDIuNzUsIDMuNTUsIDQuMzVdO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50Q29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXRjaEFuZ2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gcGF0Y2hBbmdsZXNbaV0gKyB0aWx0UmFkICogMC42NTtcbiAgICAgICAgY29uc3Qgc3BhbiA9IDAuMjYgKyAoaSAlIDIpICogMC4xO1xuICAgICAgICBjb25zdCBhcmNoSCA9IHIgKiAoMS4yOCArIChpICUgMykgKiAwLjE0ICsgc2ltLnNoaWVsZFJpcHBsZUFtcCAqIDAuMTIpO1xuICAgICAgICBjb25zdCB4MSA9IGN4ICsgTWF0aC5jb3MoYSAtIHNwYW4pICogciAqIDAuOTY7XG4gICAgICAgIGNvbnN0IHkxID0gY3kgKyBNYXRoLnNpbihhIC0gc3BhbikgKiByICogMC45NjtcbiAgICAgICAgY29uc3QgeDIgPSBjeCArIE1hdGguY29zKGEgKyBzcGFuKSAqIHIgKiAwLjk2O1xuICAgICAgICBjb25zdCB5MiA9IGN5ICsgTWF0aC5zaW4oYSArIHNwYW4pICogciAqIDAuOTY7XG4gICAgICAgIGNvbnN0IG14ID0gY3ggKyBNYXRoLmNvcyhhKSAqIGFyY2hIO1xuICAgICAgICBjb25zdCBteSA9IGN5ICsgTWF0aC5zaW4oYSkgKiBhcmNoSDtcblxuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBiYXNlQWxwaGEgKiAxLjE1O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8obXgsIG15LCB4MiwgeTIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gSW5uZXIgbmVzdGVkIHVtYnJlbGxhXG4gICAgICAgIGNvbnN0IG14MiA9IGN4ICsgTWF0aC5jb3MoYSkgKiAociAqIDEuMTYpO1xuICAgICAgICBjb25zdCBteTIgPSBjeSArIE1hdGguc2luKGEpICogKHIgKiAxLjE2KTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYmFzZUFscGhhICogMC43O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8obXgyLCBteTIsIHgyLCB5Mik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRGlwb2xlIG9yIFRpbHRlZCBPZmZzZXQgRmllbGRcbiAgICBjb25zdCBpc09mZnNldCA9IGVmZmVjdGl2ZUZpZWxkID09PSAndGlsdGVkX29mZnNldCc7XG4gICAgY29uc3Qgb2Zmc2V0WCA9IGlzT2Zmc2V0ID8gciAqIDAuMjggOiAwO1xuICAgIGNvbnN0IG9mZnNldFkgPSBpc09mZnNldCA/IC1yICogMC4yMiA6IDA7XG5cbiAgICBjdHgudHJhbnNsYXRlKGN4ICsgb2Zmc2V0WCwgY3kgKyBvZmZzZXRZKTtcbiAgICBjdHgucm90YXRlKHRpbHRSYWQpO1xuXG4gICAgY29uc3Qgc2hlbGxzID0gaXNPZmZzZXQgPyBbMS41NSwgMi4xNSwgMi44NV0gOiBbMS40OCwgMi4wNSwgMi42OF07XG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzaGVsbHMubGVuZ3RoOyBzKyspIHtcbiAgICAgIGNvbnN0IEwgPSBzaGVsbHNbc10gKiByO1xuICAgICAgY29uc3QgcmlwcGxlQm9vc3QgPSBzaW0uc2hpZWxkUmlwcGxlQW1wICogciAqIDAuMSAqIE1hdGguc2luKHNpbS50aW1lICogMTAgKyBzKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAuMTQsIGJhc2VBbHBoYSAtIHMgKiAwLjA4KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHMgPT09IDAgPyBhY2NlbnRDb2xvciA6ICcjNjBhNWZhJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBzID09PSAwID8gMi4xIDogMS40O1xuXG4gICAgICAvLyBMZWZ0IGFuZCByaWdodCBkaXBvbGUgbG9iZXMgdXNpbmcgZGlwb2xlIHBvbGFyIGN1cnZlIHIodGhldGEpID0gTCAqIHNpbl4yKHRoZXRhKVxuICAgICAgZm9yIChjb25zdCBzaWRlIG9mIFstMSwgMV0pIHtcbiAgICAgICAgY29uc3QgYXN5bSA9IGlzT2Zmc2V0ICYmIHNpZGUgPT09IDEgPyAxLjE4IDogMS4wO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gNDQ7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0aGV0YSA9IChpIC8gc3RlcHMpICogTWF0aC5QSTsgLy8gMCAobm9ydGggcG9sZSkgdG8gUEkgKHNvdXRoIHBvbGUpXG4gICAgICAgICAgY29uc3Qgc2luVCA9IE1hdGguc2luKHRoZXRhKTtcbiAgICAgICAgICBjb25zdCByYWQgPSAoTCAqIGFzeW0gKyByaXBwbGVCb29zdCkgKiBzaW5UICogc2luVDtcbiAgICAgICAgICBjb25zdCBweCA9IHNpZGUgKiByYWQgKiBNYXRoLnNpbih0aGV0YSk7XG4gICAgICAgICAgY29uc3QgcHkgPSAtcmFkICogTWF0aC5jb3ModGhldGEpO1xuICAgICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZhaW50IG1hZ25ldGljIGF4aXMgZGFzaGVkIGxpbmVcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjMyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjOTRhM2I4JztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNV0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIC1yICogMS40OCk7XG4gICAgY3R4LmxpbmVUbygwLCByICogMS40OCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NvbGFyUGFydGljbGVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgc2ltOiBBdXJvcmFTaW11bGF0aW9uLFxuICAgIGFjY2VudENvbG9yOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHNpbS5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBwLnggKiByO1xuICAgICAgY29uc3QgcHkgPSBjeSArIHAueSAqIHI7XG4gICAgICBjb25zdCB0YWlsTGVuID0gcC5pc0d1c3QgPyAxOCA6IDk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHAuaXNHdXN0XG4gICAgICAgID8gYHJnYmEoMTI1LCAyNDksIDI1NSwgJHtwLmFscGhhLnRvRml4ZWQoMil9KWBcbiAgICAgICAgOiBwLmZ1bm5lbGVkXG4gICAgICAgICAgPyBhY2NlbnRDb2xvclxuICAgICAgICAgIDogYHJnYmEoMjUzLCAyMjQsIDcxLCAkeyhwLmFscGhhICogMC43MikudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBwLnNpemU7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGN0eC5saW5lVG8ocHggLSBwLnZ4ICogdGFpbExlbiwgcHkgLSBwLnZ5ICogdGFpbExlbik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbGFuZXRCb2R5KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgd29ybGQ6IFdvcmxkQ29uZmlnLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBpc1V2TW9kZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gT3V0ZXIgYXRtb3NwaGVyaWMgcmltIGhhbG9cbiAgICBjb25zdCBoYWxvID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgciAqIDAuODgsIGN4LCBjeSwgciAqIDEuMjIpO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAsIHdvcmxkLnBsYW5ldENvbG9ycy5hdG1vc3BoZXJlKTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciAqIDEuMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ2xpcCB0byBwbGFuZXQgZGlzY1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBCYXNlIHNwaGVyaWNhbCBncmFkaWVudCAoc3VubGl0IGZyb20gdGhlIGxlZnQpXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCAtIHIgKiAwLjQyLCBjeSAtIHIgKiAwLjI1LCByICogMC4xLCBjeCwgY3ksIHIgKiAxLjE1KTtcbiAgICBpZiAoaXNVdk1vZGUpIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMzEyZTgxJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzFlMWI0YicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwOTA3MWEnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgd29ybGQucGxhbmV0Q29sb3JzLmNvcmVMaWdodCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCB3b3JsZC5wbGFuZXRDb2xvcnMuY29yZU1pZCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCB3b3JsZC5wbGFuZXRDb2xvcnMuY29yZURhcmspO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoY3ggLSByLCBjeSAtIHIsIHIgKiAyLCByICogMik7XG5cbiAgICAvLyBXb3JsZC1zcGVjaWZpYyBzdXJmYWNlL2Nsb3VkIGRldGFpbHNcbiAgICBjb25zdCBkcmlmdCA9ICh0aW1lICogNikgJSAociAqIDIpO1xuICAgIGlmICghaXNVdk1vZGUpIHtcbiAgICAgIGlmICh3b3JsZC5pZCA9PT0gJ2VhcnRoJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMzQsIDE5NywgOTQsIDAuNTUpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZShjeCAtIHIgKiAwLjI4ICsgZHJpZnQgKiAwLjA4LCBjeSAtIHIgKiAwLjE4LCByICogMC4zNCwgciAqIDAuMiwgMC4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5lbGxpcHNlKGN4ICsgciAqIDAuMjIgLSBkcmlmdCAqIDAuMDQsIGN5ICsgciAqIDAuMjQsIHIgKiAwLjI4LCByICogMC4xNiwgLTAuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgLy8gU29mdCBjbG91ZCB3aXNwc1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4yMiknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKGN4IC0gciAqIDAuMSwgY3kgLSByICogMC40MiwgciAqIDAuNDUsIHIgKiAwLjA4LCAtMC4xLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5lbGxpcHNlKGN4ICsgciAqIDAuMTUsIGN5ICsgciAqIDAuMDYsIHIgKiAwLjM4LCByICogMC4wNywgMC4xNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfSBlbHNlIGlmICh3b3JsZC5pZCA9PT0gJ2p1cGl0ZXInKSB7XG4gICAgICAgIGNvbnN0IGJhbmRzID0gWy0wLjYyLCAtMC4zNCwgLTAuMDYsIDAuMjQsIDAuNTRdO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhbmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgJSAyID09PSAwID8gJ3JnYmEoMTgwLCA4MywgOSwgMC40MiknIDogJ3JnYmEoMjU0LCAyNDMsIDE5OSwgMC4zMiknO1xuICAgICAgICAgIGN0eC5maWxsUmVjdChjeCAtIHIsIGN5ICsgYmFuZHNbaV0gKiByLCByICogMiwgciAqIDAuMTYpO1xuICAgICAgICB9XG4gICAgICAgIC8vIEdyZWF0IFJlZCBTdG9ybSBvdmFsXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMjAsIDY4LCA1NSwgMC42NSknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKGN4IC0gciAqIDAuMTgsIGN5ICsgciAqIDAuMjgsIHIgKiAwLjIyLCByICogMC4xMiwgLTAuMDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSBpZiAod29ybGQuaWQgPT09ICdzYXR1cm4nKSB7XG4gICAgICAgIGNvbnN0IGJhbmRzID0gWy0wLjUsIC0wLjIsIDAuMTIsIDAuNDVdO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhbmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgJSAyID09PSAwID8gJ3JnYmEoMjU0LCAyNDAsIDEzOCwgMC4yNCknIDogJ3JnYmEoMTYxLCA5OCwgNywgMC4yNCknO1xuICAgICAgICAgIGN0eC5maWxsUmVjdChjeCAtIHIsIGN5ICsgYmFuZHNbaV0gKiByLCByICogMiwgciAqIDAuMTQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHdvcmxkLmlkID09PSAnbWFycycpIHtcbiAgICAgICAgLy8gRGFyayB2b2xjYW5pYyBwbGFpbnNcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDkyLCAzMiwgMTgsIDAuNDUpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZShjeCAtIHIgKiAwLjE1LCBjeSArIHIgKiAwLjEyLCByICogMC40NCwgciAqIDAuMjIsIDAuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICAvLyBQb2xhciBpY2UgY2FwXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDEsIDI0NSwgMjQ5LCAwLjY4KSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoY3gsIGN5IC0gciAqIDAuOTIsIHIgKiAwLjM0LCByICogMC4xLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgbmlnaHRzaWRlIHNoYWRvdyB0ZXJtaW5hdG9yIG9uIHJpZ2h0IGhhbGYgc28gYXVyb3JhcyBwb3AhXG4gICAgY29uc3Qgc2hhZGUgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY3ggLSByICogMC4yLCBjeSwgY3ggKyByLCBjeSk7XG4gICAgc2hhZGUuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgc2hhZGUuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDQsIDcsIDIyLCAwLjM1KScpO1xuICAgIHNoYWRlLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzLCA1LCAxOCwgMC43OCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc2hhZGU7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gciwgY3kgLSByLCByICogMiwgciAqIDIpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENyaXNwIHZlY3RvciBsaW1iIGhpZ2hsaWdodFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNVdk1vZGUgPyAncmdiYSgxOTIsIDEzMiwgMjUyLCAwLjUpJyA6ICdyZ2JhKDE4NiwgMjMwLCAyNTMsIDAuMzgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhbmV0YXJ5UmluZ3MoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICB3b3JsZDogV29ybGRDb25maWcsXG4gICAgZnJvbnRIYWxmOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGN0eC5yb3RhdGUod29ybGQucmluZ1RpbHRSYWQgPz8gLTAuMjQpO1xuXG4gICAgY29uc3Qgc3RhcnRBbmdsZSA9IGZyb250SGFsZiA/IDAgOiBNYXRoLlBJO1xuICAgIGNvbnN0IGVuZEFuZ2xlID0gZnJvbnRIYWxmID8gTWF0aC5QSSA6IE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGlzVXJhbnVzID0gd29ybGQuaWQgPT09ICd1cmFudXMnO1xuXG4gICAgY29uc3QgcmluZ3MgPSBpc1VyYW51c1xuICAgICAgPyBbXG4gICAgICAgICAgeyByeDogciAqIDEuNDgsIHJ5OiByICogMC4zMiwgdzogMi4yLCBjb2xvcjogJ3JnYmEoMTY1LCAyNDMsIDI1MiwgMC4zMiknIH0sXG4gICAgICAgICAgeyByeDogciAqIDEuNjYsIHJ5OiByICogMC4zNiwgdzogMS41LCBjb2xvcjogJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC4yNCknIH0sXG4gICAgICAgIF1cbiAgICAgIDogW1xuICAgICAgICAgIHsgcng6IHIgKiAxLjQ1LCByeTogciAqIDAuMzYsIHc6IHIgKiAwLjE0LCBjb2xvcjogJ3JnYmEoMjUzLCAyMzAsIDEzOCwgMC4zNCknIH0sXG4gICAgICAgICAgeyByeDogciAqIDEuNzIsIHJ5OiByICogMC40MywgdzogciAqIDAuMTgsIGNvbG9yOiAncmdiYSgyMTcsIDE3OSwgMTE0LCAwLjQ0KScgfSxcbiAgICAgICAgICB7IHJ4OiByICogMS45OCwgcnk6IHIgKiAwLjQ5LCB3OiByICogMC4wOCwgY29sb3I6ICdyZ2JhKDI1NCwgMjQzLCAxOTksIDAuMjYpJyB9LFxuICAgICAgICBdO1xuXG4gICAgZm9yIChjb25zdCByaW5nIG9mIHJpbmdzKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByaW5nLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHJpbmcudztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIHJpbmcucngsIHJpbmcucnksIDAsIHN0YXJ0QW5nbGUsIGVuZEFuZ2xlKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SW9QbGFzbWFUb3J1cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBmcm9udEhhbGY6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKDAuMTIpO1xuXG4gICAgY29uc3QgcnggPSByICogMS43MjtcbiAgICBjb25zdCByeSA9IHIgKiAwLjQyO1xuICAgIGNvbnN0IHN0YXJ0QW5nbGUgPSBmcm9udEhhbGYgPyAwIDogTWF0aC5QSTtcbiAgICBjb25zdCBlbmRBbmdsZSA9IGZyb250SGFsZiA/IE1hdGguUEkgOiBNYXRoLlBJICogMjtcblxuICAgIC8vIEdsb3dpbmcgc3VsZnVyLXZpb2xldCBwbGFzbWEgdG9ydXMgZG9udXRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gciAqIDAuMTY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKDAsIDAsIHJ4LCByeSwgMCwgc3RhcnRBbmdsZSwgZW5kQW5nbGUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE5MiwgMTMyLCAyNTIsIDAuMzYpJztcbiAgICBjdHgubGluZVdpZHRoID0gciAqIDAuMDY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKDAsIDAsIHJ4LCByeSwgMCwgc3RhcnRBbmdsZSwgZW5kQW5nbGUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE9yYml0aW5nIHZvbGNhbmljIG1vb24gSW8gKyBnbG93aW5nIGZsdXggdHViZSB0byBKdXBpdGVyJ3Mgbm9ydGggcG9sZVxuICAgIGNvbnN0IGlvQW5nbGUgPSB0aW1lICogMC44NTtcbiAgICBjb25zdCBpc0lvRnJvbnQgPSBNYXRoLnNpbihpb0FuZ2xlKSA+PSAwO1xuICAgIGlmIChpc0lvRnJvbnQgPT09IGZyb250SGFsZikge1xuICAgICAgY29uc3QgaXggPSBNYXRoLmNvcyhpb0FuZ2xlKSAqIHJ4O1xuICAgICAgY29uc3QgaXkgPSBNYXRoLnNpbihpb0FuZ2xlKSAqIHJ5O1xuXG4gICAgICAvLyBNYWduZXRpYyBmbHV4IHR1YmUgZmVlZGluZyBJbydzIHBsYXNtYSBpbnRvIEp1cGl0ZXIncyBwb2xlXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjQyLCAyNTUsIDAuNTIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGl4LCBpeSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhpeCAqIDAuNjUsIC1yICogMS4xLCAwLCAtciAqIDAuOTYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBNb29uIElvIGRpc2NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnI2Y1OWUwYic7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhpeCwgaXksIE1hdGgubWF4KDQuNSwgciAqIDAuMDY1KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXVyb3JhQ3VydGFpbnMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICB0aWx0UmFkOiBudW1iZXIsXG4gICAgc2ltOiBBdXJvcmFTaW11bGF0aW9uLFxuICAgIHByaW1hcnlDb2xvcjogc3RyaW5nLFxuICAgIHNlY29uZGFyeUNvbG9yOiBzdHJpbmcsXG4gICAgaW50ZW5zaXR5OiBudW1iZXIsXG4gICAgZWZmZWN0aXZlRmllbGQ6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICBpZiAoZWZmZWN0aXZlRmllbGQgPT09ICdjcnVzdGFsX3BhdGNoZXMnKSB7XG4gICAgICAvLyBQYXRjaHkgbG9jYWxpemVkIE1hcnRpYW4gY3J1c3RhbCBhdXJvcmFzIG92ZXIgdGhlIG1hZ25ldGl6ZWQgcm9jayB1bWJyZWxsYXNcbiAgICAgIGNvbnN0IHBhdGNoQW5nbGVzID0gWzAuNjUsIDEuMzUsIDIuMDUsIDIuNzUsIDMuNTUsIDQuMzVdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXRjaEFuZ2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gcGF0Y2hBbmdsZXNbaV0gKyB0aWx0UmFkICogMC42NTtcbiAgICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKGEpICogciAqIDEuMDM7XG4gICAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihhKSAqIHIgKiAxLjAzO1xuICAgICAgICBjb25zdCBmbGlja2VyID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbihzaW0udGltZSAqIDUuMiArIGkgKiAxLjcpO1xuICAgICAgICBjb25zdCBnbG93UiA9IHIgKiAoMC4yICsgMC4xNCAqIGludGVuc2l0eSkgKiBmbGlja2VyO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHB4LCBweSwgMiwgcHgsIHB5LCBnbG93Uik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHByaW1hcnlDb2xvcik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgc2Vjb25kYXJ5Q29sb3IpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1pbigwLjk1LCAwLjUgKiBpbnRlbnNpdHkgKiBmbGlja2VyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIGdsb3dSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBvbGFyIGF1cm9yYSBjdXJ0YWlucyAmIG92YWxzIChEaXBvbGUgb3IgVGlsdGVkIE9mZnNldClcbiAgICBjb25zdCBpc09mZnNldCA9IGVmZmVjdGl2ZUZpZWxkID09PSAndGlsdGVkX29mZnNldCc7XG4gICAgY29uc3Qgb2Zmc2V0WCA9IGlzT2Zmc2V0ID8gciAqIDAuMjIgOiAwO1xuICAgIGNvbnN0IG9mZnNldFkgPSBpc09mZnNldCA/IC1yICogMC4xNiA6IDA7XG5cbiAgICBjdHgudHJhbnNsYXRlKGN4ICsgb2Zmc2V0WCwgY3kgKyBvZmZzZXRZKTtcbiAgICBjdHgucm90YXRlKHRpbHRSYWQpO1xuXG4gICAgZm9yIChjb25zdCBwb2xlIG9mIFstMSwgMV0pIHtcbiAgICAgIGNvbnN0IHBvbGVZID0gcG9sZSAqIHIgKiAwLjk0O1xuICAgICAgY29uc3Qgb3ZhbFJ4ID0gciAqIChpc09mZnNldCA/IDAuMzYgOiAwLjQ1KTtcbiAgICAgIGNvbnN0IG92YWxSeSA9IHIgKiAwLjExO1xuICAgICAgY29uc3QgY3VydGFpbkggPSByICogKDAuMzQgKyAwLjI0ICogaW50ZW5zaXR5KTtcblxuICAgICAgLy8gMS4gU29mdCByYWRpYWwgcG9sYXIgZ2xvdyBhdXJhXG4gICAgICBjb25zdCBhdXJhR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCBwb2xlWSArIHBvbGUgKiBjdXJ0YWluSCAqIDAuMzIsIHIgKiAwLjA1LCAwLCBwb2xlWSArIHBvbGUgKiBjdXJ0YWluSCAqIDAuMzIsIG92YWxSeCAqIDEuNjUpO1xuICAgICAgYXVyYUdyYWQuYWRkQ29sb3JTdG9wKDAsIHByaW1hcnlDb2xvcik7XG4gICAgICBhdXJhR3JhZC5hZGRDb2xvclN0b3AoMC40OCwgc2Vjb25kYXJ5Q29sb3IpO1xuICAgICAgYXVyYUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1pbigwLjY1LCAwLjI4ICogaW50ZW5zaXR5KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBhdXJhR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIHBvbGVZICsgcG9sZSAqIGN1cnRhaW5IICogMC4yNiwgb3ZhbFJ4ICogMS41NSwgY3VydGFpbkggKiAwLjk1LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyAyLiBDb250aW51b3VzIHNpbGt5IGZsb3dpbmcgYXVyb3JhIGN1cnRhaW4gc2hlZXQgKDIgbGF5ZXJlZCB3YXZlcylcbiAgICAgIGZvciAobGV0IGxheWVyID0gMDsgbGF5ZXIgPCAyOyBsYXllcisrKSB7XG4gICAgICAgIGNvbnN0IHNlZ3MgPSAzNjtcbiAgICAgICAgY29uc3QgaFNjYWxlID0gbGF5ZXIgPT09IDAgPyAxLjAgOiAwLjcyO1xuICAgICAgICBjb25zdCBzaGVldEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcG9sZVksIDAsIHBvbGVZICsgcG9sZSAqIGN1cnRhaW5IICogaFNjYWxlICogMS4xNSk7XG4gICAgICAgIHNoZWV0R3JhZC5hZGRDb2xvclN0b3AoMCwgcHJpbWFyeUNvbG9yKTtcbiAgICAgICAgc2hlZXRHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCBsYXllciA9PT0gMCA/IHByaW1hcnlDb2xvciA6IHNlY29uZGFyeUNvbG9yKTtcbiAgICAgICAgc2hlZXRHcmFkLmFkZENvbG9yU3RvcCgwLjgyLCBzZWNvbmRhcnlDb2xvcik7XG4gICAgICAgIHNoZWV0R3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcblxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNlZ3M7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHUgPSBpIC8gc2VncztcbiAgICAgICAgICBjb25zdCBhID0gTWF0aC5QSSArIHUgKiBNYXRoLlBJOyAvLyBGcm9udCBhcmMgb2YgdGhlIHBvbGFyIG92YWxcbiAgICAgICAgICBjb25zdCBieCA9IE1hdGguY29zKGEpICogb3ZhbFJ4ICogKGxheWVyID09PSAwID8gMS4wIDogMC44Nik7XG4gICAgICAgICAgY29uc3QgYnkgPSBwb2xlWSArIE1hdGguc2luKGEpICogb3ZhbFJ5ICogcG9sZTtcbiAgICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhieCwgYnkpO1xuICAgICAgICAgIGVsc2UgY3R4LmxpbmVUbyhieCwgYnkpO1xuICAgICAgICB9XG4gICAgICAgIGZvciAobGV0IGkgPSBzZWdzOyBpID49IDA7IGktLSkge1xuICAgICAgICAgIGNvbnN0IHUgPSBpIC8gc2VncztcbiAgICAgICAgICBjb25zdCBhID0gTWF0aC5QSSArIHUgKiBNYXRoLlBJO1xuICAgICAgICAgIGNvbnN0IHdhdmUgPVxuICAgICAgICAgICAgTWF0aC5zaW4odSAqIE1hdGguUEkgKiA1ICsgc2ltLnRpbWUgKiAoMy4yICsgbGF5ZXIpICsgcG9sZSkgKiByICogMC4wNzUgK1xuICAgICAgICAgICAgTWF0aC5zaW4odSAqIE1hdGguUEkgKiA5IC0gc2ltLnRpbWUgKiA0LjUgKyBsYXllciAqIDIpICogciAqIDAuMDM1O1xuICAgICAgICAgIGNvbnN0IHR4ID0gTWF0aC5jb3MoYSkgKiBvdmFsUnggKiAobGF5ZXIgPT09IDAgPyAxLjIgOiAxLjA0KSArIHdhdmUgKiAwLjI1O1xuICAgICAgICAgIGNvbnN0IHR5ID0gcG9sZVkgKyBNYXRoLnNpbihhKSAqIG92YWxSeSAqIHBvbGUgKyBwb2xlICogKGN1cnRhaW5IICogaFNjYWxlICsgd2F2ZSk7XG4gICAgICAgICAgY3R4LmxpbmVUbyh0eCwgdHkpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1pbigwLjYyLCAobGF5ZXIgPT09IDAgPyAwLjM2IDogMC4yOCkgKiBpbnRlbnNpdHkpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gc2hlZXRHcmFkO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyAzLiBEZWxpY2F0ZSBmaW5lIHNoaW1tZXJpbmcgdmVydGljYWwgbGlnaHQgZmlsYW1lbnRzXG4gICAgICBjb25zdCByYXlDb3VudCA9IDI0O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCByYXlDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHUgPSBpIC8gKHJheUNvdW50IC0gMSk7XG4gICAgICAgIGNvbnN0IGEgPSBNYXRoLlBJICsgdSAqIE1hdGguUEk7XG4gICAgICAgIGNvbnN0IHJ4ID0gTWF0aC5jb3MoYSkgKiBvdmFsUng7XG4gICAgICAgIGNvbnN0IHJ5ID0gcG9sZVkgKyBNYXRoLnNpbihhKSAqIG92YWxSeSAqIHBvbGU7XG4gICAgICAgIGNvbnN0IHNoaW1tZXIgPSAwLjQ1ICsgMC41NSAqIE1hdGguc2luKHNpbS50aW1lICogNS4wICsgaSAqIDEuMTUgKyBwb2xlKTtcbiAgICAgICAgY29uc3QgaCA9IGN1cnRhaW5IICogKDAuNjUgKyAwLjQ1ICogc2hpbW1lcik7XG4gICAgICAgIGNvbnN0IHRpcFggPSByeCAqIDEuMTggKyBNYXRoLnNpbihzaW0udGltZSAqIDMuNSArIGkpICogciAqIDAuMDM7XG4gICAgICAgIGNvbnN0IHRpcFkgPSByeSArIHBvbGUgKiBoO1xuXG4gICAgICAgIGNvbnN0IHJHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHJ4LCByeSwgdGlwWCwgdGlwWSk7XG4gICAgICAgIHJHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZmZmZicpO1xuICAgICAgICByR3JhZC5hZGRDb2xvclN0b3AoMC4yNSwgcHJpbWFyeUNvbG9yKTtcbiAgICAgICAgckdyYWQuYWRkQ29sb3JTdG9wKDAuNywgc2Vjb25kYXJ5Q29sb3IpO1xuICAgICAgICByR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcblxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSByR3JhZDtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5taW4oMC42OCwgMC4zMiAqIGludGVuc2l0eSAqIHNoaW1tZXIpO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMS40LCByICogMC4wMTgpO1xuICAgICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhyeCwgcnkpO1xuICAgICAgICBjdHgubGluZVRvKHRpcFgsIHRpcFkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIDQuIEx1bWlub3VzIHBvbGFyIGF1cm9yYSBvdmFsIGNyb3duXG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1pbigwLjk1LCAwLjU4ICogaW50ZW5zaXR5KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHByaW1hcnlDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLjIsIHIgKiAwLjAzMik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgwLCBwb2xlWSwgb3ZhbFJ4LCBvdmFsUnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BlY3RydW1CbG9vbShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHNpbTogQXVyb3JhU2ltdWxhdGlvbixcbiAgICBwcmltYXJ5Q29sb3I6IHN0cmluZyxcbiAgICBzZWNvbmRhcnlDb2xvcjogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGlmIChzaW0uYmxvb21UaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIHNpbS5ibG9vbVRpbWVyIC8gMy40O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgY29uc3QgcCA9IE1hdGgubWF4KDAsIHByb2dyZXNzIC0gaSAqIDAuMTQpO1xuICAgICAgICBpZiAocCA8PSAwIHx8IHAgPj0gMSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHJpbmdSID0gciAqICgxLjA1ICsgcCAqIDIuNCk7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9ICgxIC0gcCkgKiAwLjcyO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpICUgMiA9PT0gMCA/IHByaW1hcnlDb2xvciA6IHNlY29uZGFyeUNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gKDEgLSBwKSAqIDcgKyAxLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHBoIG9mIHNpbS5ibG9vbVBob3RvbnMpIHtcbiAgICAgIGNvbnN0IHQgPSBwaC5saWZlIC8gcGgubWF4TGlmZTtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhwaC5hbmdsZSkgKiBwaC5yYWRpdXMgKiByO1xuICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKHBoLmFuZ2xlKSAqIHBoLnJhZGl1cyAqIHI7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAwLjkyO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBoLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIHBoLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09zY2lsbG9zY29wZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IEF1cm9yYVNpbXVsYXRpb24sXG4gICAgcHJpbWFyeUNvbG9yOiBzdHJpbmcsXG4gICAgc2Vjb25kYXJ5Q29sb3I6IHN0cmluZyxcbiAgICBpc1BvcnRyYWl0OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIC8vIENvbXBhY3QgT3B0aWNzIFdhdmUgT3NjaWxsb3Njb3BlIGRvY2tlZCBjbGVhbmx5IGluIGJvdHRvbS1sZWZ0IG9uIGRlc2t0b3AvbGFuZHNjYXBlLCBvciBoaWRkZW4gb24gdmVyeSB0aWdodCBzaG9ydCBoZWlnaHRzXG4gICAgaWYgKHRoaXMuaGVpZ2h0IDwgNDIwICYmICFpc1BvcnRyYWl0KSByZXR1cm47XG5cbiAgICBjb25zdCBib3hXID0gaXNQb3J0cmFpdCA/IE1hdGgubWluKDI2OCwgdGhpcy53aWR0aCAtIDI4KSA6IDI1NjtcbiAgICBjb25zdCBib3hIID0gaXNQb3J0cmFpdCA/IDU4IDogODQ7XG4gICAgY29uc3QgeCA9IGlzUG9ydHJhaXQgPyAodGhpcy53aWR0aCAtIGJveFcpICogMC41IDogMTg7XG4gICAgY29uc3QgeSA9IGlzUG9ydHJhaXQgPyB0aGlzLmhlaWdodCAqIDAuNTYgLSBib3hIIDogdGhpcy5oZWlnaHQgLSBib3hIIC0gMTg7XG5cbiAgICBjb25zdCBzYWZlWSA9IGlzUG9ydHJhaXQgPyBNYXRoLm1pbih5LCB0aGlzLmhlaWdodCAqIDAuNTcgLSBib3hIKSA6IHk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFRyYW5zbHVjZW50IGRhcmsgcGxhdGVcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTMsIDMyLCAwLjgpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzaW0uaXNUaWx0TWF0Y2hlZCgpID8gJ3JnYmEoNzQsIDIyMiwgMTI4LCAwLjcyKScgOiAncmdiYSgxMTQsIDIxNCwgMjU1LCAwLjM0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHNhZmVZLCBib3hXLCBib3hILCAxMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIZWFkZXIgdGV4dFxuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzlmYjdkNic7XG4gICAgY3R4LmZpbGxUZXh0KGlzUG9ydHJhaXQgPyAnV0FWRSBPU0NJTExPU0NPUEUnIDogJ09QVElDUyBXQVZFIE9TQ0lMTE9TQ09QRScsIHggKyAxMCwgc2FmZVkgKyAxNik7XG5cbiAgICBjb25zdCBsb2NrZWQgPSBzaW0uaXNUaWx0TWF0Y2hlZCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsb2NrZWQgPyAnIzRhZGU4MCcgOiAnI2ZiYmYyNCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGxvY2tlZCA/ICdMT0NLRUQnIDogYFRBUkdFVCAke3NpbS53b3JsZC50YXJnZXRUaWx0RGVnfVx1MDBCMGAsIHggKyBib3hXIC0gMTAsIHNhZmVZICsgMTYpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG5cbiAgICAvLyBNaWRsaW5lXG4gICAgY29uc3QgbWlkWSA9IHNhZmVZICsgYm94SCAqIDAuNjI7XG4gICAgY29uc3QgYW1wID0gYm94SCAqIDAuMjQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4yKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIDEwLCBtaWRZKTtcbiAgICBjdHgubGluZVRvKHggKyBib3hXIC0gMTAsIG1pZFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IHRhcmdldEZyZXEgPSAwLjA0NSArIChzaW0ud29ybGQudGFyZ2V0VGlsdERlZyAvIDcwKSAqIDAuMDQ1O1xuICAgIGNvbnN0IHBsYXllckZyZXEgPSAwLjA0NSArIChzaW0udGlsdERlZyAvIDcwKSAqIDAuMDQ1O1xuXG4gICAgLy8gVGFyZ2V0IHJlZmVyZW5jZSB3YXZlIChkYXNoZWQpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgcHggPSAwOyBweCA8PSBib3hXIC0gMjA7IHB4ICs9IDMpIHtcbiAgICAgIGNvbnN0IHd5ID0gbWlkWSArIE1hdGguc2luKHB4ICogdGFyZ2V0RnJlcSAtIHNpbS50aW1lICogNC4yKSAqIGFtcDtcbiAgICAgIGlmIChweCA9PT0gMCkgY3R4Lm1vdmVUbyh4ICsgMTAgKyBweCwgd3kpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHggKyAxMCArIHB4LCB3eSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gTGl2ZSBwbGF5ZXIgd2F2ZSAoZ2xvd2luZylcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbG9ja2VkID8gcHJpbWFyeUNvbG9yIDogc2Vjb25kYXJ5Q29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgcHggPSAwOyBweCA8PSBib3hXIC0gMjA7IHB4ICs9IDMpIHtcbiAgICAgIGNvbnN0IHBoYXNlT2Zmc2V0ID0gKHNpbS50aWx0RGVnIC0gc2ltLndvcmxkLnRhcmdldFRpbHREZWcpICogMC4wNztcbiAgICAgIGNvbnN0IHd5ID0gbWlkWSArIE1hdGguc2luKHB4ICogcGxheWVyRnJlcSAtIHNpbS50aW1lICogNC4yICsgcGhhc2VPZmZzZXQpICogYW1wO1xuICAgICAgaWYgKHB4ID09PSAwKSBjdHgubW92ZVRvKHggKyAxMCArIHB4LCB3eSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCArIDEwICsgcHgsIHd5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBhdWRpb01hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gIGJnbVZvbHVtZTogMC4zNixcbiAgc2Z4Vm9sdW1lOiAwLjcyLFxuICBtdXRlU3RvcmFnZUtleTogJ3BsYW5ldGFyeV9hdXJvcmFfZ2FsbGVyeV9tdXRlJyxcbiAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbn0pO1xuXG5sZXQgbG9hZGVkID0gZmFsc2U7XG5sZXQgYmdtU3RhcnRlZCA9IGZhbHNlO1xubGV0IGh1bU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbmxldCBodW1HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xubGV0IGh1bVN0b3BUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBpbml0QXVkaW9Pbkdlc3R1cmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgaWYgKCFsb2FkZWQpIHtcbiAgICBsb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IGF1ZGlvTWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9jb3NtaWNfYXVyb3JhX2JnbS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9sb2NrLndhdicsXG4gICAgICByaXBwbGU6ICdhc3NldHMvYXVkaW8vc2Z4X3JpcHBsZS53YXYnLFxuICAgICAgYmxvb206ICdhc3NldHMvYXVkaW8vc2Z4X2Jsb29tLndhdicsXG4gICAgICBtaXNtYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfbWlzbWF0Y2gud2F2JyxcbiAgICB9KTtcbiAgfVxuICBpZiAoIWJnbVN0YXJ0ZWQpIHtcbiAgICBiZ21TdGFydGVkID0gdHJ1ZTtcbiAgICBhdWRpb01hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDIsIGZhZGVNczogMTIwMCB9KTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheUNsaWNrKCk6IHZvaWQge1xuICBhdWRpb01hbmFnZXIucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1IH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheUxvY2soKTogdm9pZCB7XG4gIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdsb2NrJywgeyB2b2x1bWU6IDAuNzIsIG1pbkdhcE1zOiAxNDAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5UmlwcGxlKCk6IHZvaWQge1xuICBhdWRpb01hbmFnZXIucGxheVNmeCgncmlwcGxlJywgeyB2b2x1bWU6IDAuNzgsIG1pbkdhcE1zOiAyMjAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5Qmxvb20oKTogdm9pZCB7XG4gIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCdibG9vbScsIHsgdm9sdW1lOiAwLjg1LCBtaW5HYXBNczogMzAwIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheU1pc21hdGNoKCk6IHZvaWQge1xuICBhdWRpb01hbmFnZXIucGxheVNmeCgnbWlzbWF0Y2gnLCB7IHZvbHVtZTogMC40OCwgbWluR2FwTXM6IDE4MCB9KTtcbn1cblxuLyoqXG4gKiBUYWN0aWxlIGhhcm1vbmljIHJlc29uYW5jZSBodW0gdGhhdCBzbW9vdGhseSByZXNwb25kcyB0byBzbGlkZXIgbW92ZW1lbnRcbiAqIGFuZCBjbGltYnMgaW50byBhIHB1cmUgaGFybW9uaWMgYXMgcmVzb25hbmNlIGFwcHJvYWNoZXMgMTAwJS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHB1bHNlUmVzb25hbmNlSHVtKHJlc29uYW5jZTAxOiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgY3R4ID0gYXVkaW9NYW5hZ2VyLmNvbnRleHQ7XG4gIGNvbnN0IGRlc3QgPSBhdWRpb01hbmFnZXIuc2Z4R2FpbjtcbiAgaWYgKCFjdHggfHwgIWRlc3QgfHwgYXVkaW9NYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgaWYgKCFodW1Pc2MgfHwgIWh1bUdhaW4pIHtcbiAgICBodW1Pc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGh1bUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGh1bU9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBodW1HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGh1bU9zYy5jb25uZWN0KGh1bUdhaW4pO1xuICAgIGh1bUdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBodW1Pc2Muc3RhcnQobm93KTtcbiAgfVxuXG4gIGNvbnN0IHRhcmdldEZyZXEgPSAxOTAgKyByZXNvbmFuY2UwMSAqIDMzMDsgLy8gfjE5MEh6IC0+IDUyMEh6XG4gIGh1bU9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEZyZXEsIG5vdywgMC4wMyk7XG4gIGh1bUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4wNTUgKyByZXNvbmFuY2UwMSAqIDAuMDUsIG5vdywgMC4wMyk7XG5cbiAgaWYgKGh1bVN0b3BUaW1lciAhPT0gbnVsbCkge1xuICAgIHdpbmRvdy5jbGVhclRpbWVvdXQoaHVtU3RvcFRpbWVyKTtcbiAgfVxuICBodW1TdG9wVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgaWYgKGh1bUdhaW4gJiYgYXVkaW9NYW5hZ2VyLmNvbnRleHQpIHtcbiAgICAgIGh1bUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4wMDAxLCBhdWRpb01hbmFnZXIuY29udGV4dC5jdXJyZW50VGltZSwgMC4wOCk7XG4gICAgfVxuICB9LCAxODApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgcmV0dXJuIGF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc011dGVkKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYXVkaW9NYW5hZ2VyLmlzTXV0ZWQoKTtcbn1cbiIsICJpbXBvcnQgeyBBdXJvcmFTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7XG4gIEVBUlRIX1RVVE9SSUFMX1NURVBTLFxuICBGSUVMRF9MQUJFTFMsXG4gIEdBU19QQUxFVFRFUyxcbiAgR0xPU1NBUllfRU5UUklFUyxcbiAgV09STERfT1JERVIsXG4gIFdPUkxEUyxcbn0gZnJvbSAnLi9kYXRhL3dvcmxkcyc7XG5pbXBvcnQge1xuICBpbml0QXVkaW9Pbkdlc3R1cmUsXG4gIGlzTXV0ZWQsXG4gIHBsYXlCbG9vbSxcbiAgcGxheUNsaWNrLFxuICBwbGF5TG9jayxcbiAgcGxheU1pc21hdGNoLFxuICBwbGF5UmlwcGxlLFxuICBwdWxzZVJlc29uYW5jZUh1bSxcbiAgdG9nZ2xlTXV0ZSxcbn0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBGaWVsZEdlb21ldHJ5LCBHYXNUeXBlLCBWb2NhYkVudHJ5LCBXb3JsZElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBNb2RhbENvbmZpZyB7XG4gIGtpY2tlcjogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIHJlYWxXb3JsZFRpdGxlPzogc3RyaW5nO1xuICByZWFsV29ybGRUZXh0Pzogc3RyaW5nO1xuICB2b2NhYj86IFZvY2FiRW50cnlbXTtcbiAgcHJpbWFyeUxhYmVsOiBzdHJpbmc7XG4gIG9uUHJpbWFyeT86ICgpID0+IHZvaWQ7XG4gIHNlY29uZGFyeUxhYmVsPzogc3RyaW5nO1xuICBvblNlY29uZGFyeT86ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBBdXJvcmFVSSB7XG4gIHByaXZhdGUgc2ltOiBBdXJvcmFTaW11bGF0aW9uO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FsbGVyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB3b3JsZFRhYnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JsZC10YWJzJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYWxsZXJ5LXByb2dyZXNzJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVXZMZW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11di1sZW5zJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR3VpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkV29ybGROYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13b3JsZC1uYW1lJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGh1ZFdvcmxkQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdvcmxkLWJhZGdlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGh1ZFdvcmxkU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13b3JsZC1zdWInKSBhcyBIVE1MUGFyYWdyYXBoRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdGVwLXBpbGwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10aXRsZScpIGFzIEhUTUxIZWFkaW5nRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYm9keScpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dG9yaWFsU2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2VjR2FzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlYy1nYXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWNGaWVsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWMtZmllbGQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWNUaWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlYy10aWx0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2VjU2hpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlYy1zaGllbGQnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJhZGdlR2FzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlLWdhcycpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWRnZUZpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlLWZpZWxkJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGJhZGdlVGlsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWRnZS10aWx0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGJhZGdlU2hpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlLXNoaWVsZCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcblxuICBwcml2YXRlIGdhc0J1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W107XG4gIHByaXZhdGUgZmllbGRCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdO1xuICBwcml2YXRlIHRpbHRTbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGlsdC1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGJ0blRpbHRNaW51cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGlsdC1taW51cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpbHRQbHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aWx0LXBsdXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aWx0RGVnVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbHQtZGVnLXZhbCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNvbmFuY2VQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzb25hbmNlLXBjdCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcblxuICBwcml2YXRlIHNoaWVsZEJhckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZWxkLWJhci1maWxsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGVzdEd1c3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRlc3QtZ3VzdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN5bnRoZXNpemUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN5bnRoZXNpemUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25zb2xlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLWhpbnQnKSBhcyBIVE1MUGFyYWdyYXBoRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1raWNrZXInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxSZWFsd29ybGRCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmVhbHdvcmxkLWJveCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsUmVhbHdvcmxkVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmVhbHdvcmxkLXRpdGxlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxSZWFsd29ybGRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXJlYWx3b3JsZC10ZXh0JykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxWb2NhYkxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdm9jYWItbGlzdCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1hY3Rpb25zJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0YWJCdXR0b25zID0gbmV3IE1hcDxXb3JsZElkLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSBzY2llbmNlUG9wdXBUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBBdXJvcmFTaW11bGF0aW9uKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5nYXNCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcjZ2FzLWNob2ljZXMgLmNob2ljZS1idG4nKSk7XG4gICAgdGhpcy5maWVsZEJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNmaWVsZC1jaG9pY2VzIC5jaG9pY2UtYnRuJykpO1xuXG4gICAgdGhpcy5idWlsZFdvcmxkVGFicygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuc2ltLm9uQ2hhbmdlKCgpID0+IHRoaXMuc3luYygpKTtcbiAgICB0aGlzLnN5bmMoKTtcbiAgfVxuXG4gIHNldEhhc1NhdmVkUHJvZ3Jlc3MoaGFzUHJvZ3Jlc3M6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gaGFzUHJvZ3Jlc3MgPyAnQ09OVElOVUUgR0FMTEVSWScgOiAnRU5URVIgR0FMTEVSWSc7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkV29ybGRUYWJzKCk6IHZvaWQge1xuICAgIHRoaXMud29ybGRUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBXT1JMRF9PUkRFUikge1xuICAgICAgY29uc3QgdyA9IFdPUkxEU1tpZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3dvcmxkLXRhYic7XG4gICAgICBidG4uZGF0YXNldC53b3JsZCA9IGlkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInN0YXR1cy1kb3RcIj48L3NwYW4+PHNwYW4+JHt3Lm5hbWV9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHZvaWQgaW5pdEF1ZGlvT25HZXN0dXJlKCk7XG4gICAgICAgIHBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnN3aXRjaFdvcmxkKGlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy53b3JsZFRhYnNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy50YWJCdXR0b25zLnNldChpZCwgYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgaW5pdEF1ZGlvT25HZXN0dXJlKCk7XG4gICAgICBwbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLmVudGVyR2FsbGVyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5VdkxlbnMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGluaXRBdWRpb09uR2VzdHVyZSgpO1xuICAgICAgcGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVTcGVjdHJ1bVZpZXcoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGluaXRBdWRpb09uR2VzdHVyZSgpO1xuICAgICAgcGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGluaXRBdWRpb09uR2VzdHVyZSgpO1xuICAgICAgdG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dG9yaWFsU2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmdhc0J1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdm9pZCBpbml0QXVkaW9Pbkdlc3R1cmUoKTtcbiAgICAgICAgY29uc3QgZ2FzID0gYnRuLmRhdGFzZXQuZ2FzIGFzIEdhc1R5cGU7XG4gICAgICAgIGNvbnN0IG1hdGNoZWQgPSB0aGlzLnNpbS5zZXRHYXMoZ2FzKTtcbiAgICAgICAgaWYgKG1hdGNoZWQpIHBsYXlMb2NrKCk7XG4gICAgICAgIGVsc2UgcGxheU1pc21hdGNoKCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmZpZWxkQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB2b2lkIGluaXRBdWRpb09uR2VzdHVyZSgpO1xuICAgICAgICBjb25zdCBmaWVsZCA9IGJ0bi5kYXRhc2V0LmZpZWxkIGFzIEZpZWxkR2VvbWV0cnk7XG4gICAgICAgIGNvbnN0IG1hdGNoZWQgPSB0aGlzLnNpbS5zZXRGaWVsZChmaWVsZCk7XG4gICAgICAgIGlmIChtYXRjaGVkKSBwbGF5TG9jaygpO1xuICAgICAgICBlbHNlIHBsYXlNaXNtYXRjaCgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy50aWx0U2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdm9pZCBpbml0QXVkaW9Pbkdlc3R1cmUoKTtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLnRpbHRTbGlkZXIudmFsdWUpO1xuICAgICAgY29uc3QgeyBsb2NrZWROb3csIHJlc29uYW5jZSB9ID0gdGhpcy5zaW0uc2V0VGlsdCh2YWwpO1xuICAgICAgcHVsc2VSZXNvbmFuY2VIdW0ocmVzb25hbmNlKTtcbiAgICAgIGlmIChsb2NrZWROb3cpIHBsYXlMb2NrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRpbHRNaW51cy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgaW5pdEF1ZGlvT25HZXN0dXJlKCk7XG4gICAgICBjb25zdCB7IGxvY2tlZE5vdywgcmVzb25hbmNlIH0gPSB0aGlzLnNpbS5zZXRUaWx0KHRoaXMuc2ltLnRpbHREZWcgLSAxKTtcbiAgICAgIHB1bHNlUmVzb25hbmNlSHVtKHJlc29uYW5jZSk7XG4gICAgICBpZiAobG9ja2VkTm93KSBwbGF5TG9jaygpO1xuICAgICAgZWxzZSBwbGF5Q2xpY2soKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVGlsdFBsdXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGluaXRBdWRpb09uR2VzdHVyZSgpO1xuICAgICAgY29uc3QgeyBsb2NrZWROb3csIHJlc29uYW5jZSB9ID0gdGhpcy5zaW0uc2V0VGlsdCh0aGlzLnNpbS50aWx0RGVnICsgMSk7XG4gICAgICBwdWxzZVJlc29uYW5jZUh1bShyZXNvbmFuY2UpO1xuICAgICAgaWYgKGxvY2tlZE5vdykgcGxheUxvY2soKTtcbiAgICAgIGVsc2UgcGxheUNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRlc3RHdXN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBpbml0QXVkaW9Pbkdlc3R1cmUoKTtcbiAgICAgIHBsYXlSaXBwbGUoKTtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJTb2xhckd1c3QoKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TeW50aGVzaXplLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBpbml0QXVkaW9Pbkdlc3R1cmUoKTtcbiAgICAgIHRoaXMuYXR0ZW1wdFN5bnRoZXNpemUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHN3aXRjaFdvcmxkKGlkOiBXb3JsZElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NpZW5jZVBvcHVwVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5zY2llbmNlUG9wdXBUaW1lcik7XG4gICAgICB0aGlzLnNjaWVuY2VQb3B1cFRpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgY29uc3QgeyBzaG93Q29uY2VwdCB9ID0gdGhpcy5zaW0uc2VsZWN0V29ybGQoaWQpO1xuICAgIGlmIChzaG93Q29uY2VwdCkge1xuICAgICAgY29uc3QgaW50cm8gPSBXT1JMRFNbaWRdLmNvbmNlcHRJbnRybztcbiAgICAgIGlmIChpbnRybykge1xuICAgICAgICB0aGlzLnNob3dNb2RhbCh7XG4gICAgICAgICAga2lja2VyOiBpbnRyby5raWNrZXIsXG4gICAgICAgICAgdGl0bGU6IGludHJvLnRpdGxlLFxuICAgICAgICAgIGJvZHk6IGludHJvLmJvZHksXG4gICAgICAgICAgdm9jYWI6IGludHJvLnZvY2FiLFxuICAgICAgICAgIHByaW1hcnlMYWJlbDogYEV4cGxvcmUgJHtXT1JMRFNbaWRdLm5hbWV9YCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgYXR0ZW1wdFN5bnRoZXNpemUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy5zaW0uc3ludGhlc2l6ZUN1cnJlbnRXb3JsZCgpO1xuICAgIGlmICghcmVzdWx0LnN1Y2Nlc3MpIHtcbiAgICAgIHBsYXlNaXNtYXRjaCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBwbGF5Qmxvb20oKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyMCwgNDAsIDI1XSk7XG5cbiAgICBjb25zdCB3b3JsZCA9IHRoaXMuc2ltLndvcmxkO1xuICAgIGlmICh0aGlzLnNjaWVuY2VQb3B1cFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuc2NpZW5jZVBvcHVwVGltZXIpO1xuICAgIH1cblxuICAgIC8vIExldCB0aGUgcmFkaWFudCBTcGVjdHJ1bSBCbG9vbSBwbGF5IGZvciBhIG1vbWVudCBiZWZvcmUgb3BlbmluZyB0aGUgU2NpZW5jZSBEaXNjb3ZlcnkgcG9wLXVwXG4gICAgdGhpcy5zY2llbmNlUG9wdXBUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuc2NpZW5jZVBvcHVwVGltZXIgPSBudWxsO1xuICAgICAgY29uc3QgbmV4dFVuc3ludGhlc2l6ZWQgPSBXT1JMRF9PUkRFUi5maW5kKCh3KSA9PiAhdGhpcy5zaW0uc3ludGhlc2l6ZWRXb3JsZHMuaGFzKHcpKTtcbiAgICAgIGNvbnN0IGFsbERvbmUgPSB0aGlzLnNpbS5zeW50aGVzaXplZFdvcmxkcy5zaXplID09PSBXT1JMRF9PUkRFUi5sZW5ndGg7XG5cbiAgICAgIHRoaXMuc2hvd01vZGFsKHtcbiAgICAgICAga2lja2VyOiBhbGxEb25lXG4gICAgICAgICAgPyAnXHUyNjA1IE1hc3RlciBTcGFjZS1XZWF0aGVyIEFydGlzdCBcdTIwMTQgR2FsbGVyeSBDb21wbGV0ZSEnXG4gICAgICAgICAgOiBgXHUyNzI2IFNwZWN0cnVtIEJsb29tIFx1MDBCNyAke3dvcmxkLm5hbWV9IFN5bnRoZXNpemVkIWAsXG4gICAgICAgIHRpdGxlOiB3b3JsZC5zY2llbmNlUG9wdXAudGl0bGUsXG4gICAgICAgIGJvZHk6IHdvcmxkLnNjaWVuY2VQb3B1cC5zdW1tYXJ5LFxuICAgICAgICByZWFsV29ybGRUaXRsZTogd29ybGQuc2NpZW5jZVBvcHVwLnJlYWxXb3JsZFRvb2xUaXRsZSxcbiAgICAgICAgcmVhbFdvcmxkVGV4dDogd29ybGQuc2NpZW5jZVBvcHVwLnJlYWxXb3JsZFRvb2xUZXh0LFxuICAgICAgICB2b2NhYjogd29ybGQuc2NpZW5jZVBvcHVwLnZvY2FiLFxuICAgICAgICBwcmltYXJ5TGFiZWw6IG5leHRVbnN5bnRoZXNpemVkID8gYE5leHQ6ICR7V09STERTW25leHRVbnN5bnRoZXNpemVkXS5uYW1lfSBcdTIxOTJgIDogJ0tlZXAgRXhwbG9yaW5nIEdhbGxlcnknLFxuICAgICAgICBvblByaW1hcnk6ICgpID0+IHtcbiAgICAgICAgICBpZiAobmV4dFVuc3ludGhlc2l6ZWQpIHtcbiAgICAgICAgICAgIHRoaXMuc3dpdGNoV29ybGQobmV4dFVuc3ludGhlc2l6ZWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgc2Vjb25kYXJ5TGFiZWw6IG5leHRVbnN5bnRoZXNpemVkID8gJ1N0YXkgSGVyZScgOiB1bmRlZmluZWQsXG4gICAgICB9KTtcbiAgICB9LCA5NTApO1xuXG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd01vZGFsKHtcbiAgICAgIGtpY2tlcjogJ0tcdTIwMTMxMiBTcGFjZS1XZWF0aGVyIEZpZWxkIEd1aWRlJyxcbiAgICAgIHRpdGxlOiAnQXVyb3JhIFNjaWVuY2UgR2xvc3NhcnknLFxuICAgICAgYm9keTogJ1BsYWluLWxhbmd1YWdlIGRlZmluaXRpb25zIG9mIHRoZSBzcGFjZS13ZWF0aGVyIHBoeXNpY3MgcG93ZXJpbmcgYXVyb3JhcyBhY3Jvc3MgRWFydGgsIEp1cGl0ZXIsIFNhdHVybiwgVXJhbnVzLCBhbmQgTWFycy4nLFxuICAgICAgdm9jYWI6IEdMT1NTQVJZX0VOVFJJRVMsXG4gICAgICBwcmltYXJ5TGFiZWw6ICdDbG9zZSBHdWlkZScsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dNb2RhbChjZmc6IE1vZGFsQ29uZmlnKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEtpY2tlci50ZXh0Q29udGVudCA9IGNmZy5raWNrZXI7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gY2ZnLnRpdGxlO1xuICAgIHRoaXMubW9kYWxCb2R5LnRleHRDb250ZW50ID0gY2ZnLmJvZHk7XG5cbiAgICBpZiAoY2ZnLnJlYWxXb3JsZFRpdGxlICYmIGNmZy5yZWFsV29ybGRUZXh0KSB7XG4gICAgICB0aGlzLm1vZGFsUmVhbHdvcmxkVGl0bGUudGV4dENvbnRlbnQgPSBjZmcucmVhbFdvcmxkVGl0bGU7XG4gICAgICB0aGlzLm1vZGFsUmVhbHdvcmxkVGV4dC50ZXh0Q29udGVudCA9IGNmZy5yZWFsV29ybGRUZXh0O1xuICAgICAgdGhpcy5tb2RhbFJlYWx3b3JsZEJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbFJlYWx3b3JsZEJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBpZiAoY2ZnLnZvY2FiICYmIGNmZy52b2NhYi5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLm1vZGFsVm9jYWJMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGNmZy52b2NhYikge1xuICAgICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgZGl2LmNsYXNzTmFtZSA9ICd2b2NhYi1pdGVtJztcbiAgICAgICAgZGl2LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7aXRlbS50ZXJtfTo8L3N0cm9uZz4gJHtpdGVtLmRlZmluaXRpb259YDtcbiAgICAgICAgdGhpcy5tb2RhbFZvY2FiTGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgICAgfVxuICAgICAgdGhpcy5tb2RhbFZvY2FiTGlzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbFZvY2FiTGlzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQWN0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAoY2ZnLnNlY29uZGFyeUxhYmVsKSB7XG4gICAgICBjb25zdCBzZWNCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHNlY0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBzZWNCdG4uY2xhc3NOYW1lID0gJ21vZGFsLWJ0bic7XG4gICAgICBzZWNCdG4udGV4dENvbnRlbnQgPSBjZmcuc2Vjb25kYXJ5TGFiZWw7XG4gICAgICBzZWNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgY2ZnLm9uU2Vjb25kYXJ5Py4oKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5tb2RhbEFjdGlvbnMuYXBwZW5kQ2hpbGQoc2VjQnRuKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmlCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBwcmlCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIHByaUJ0bi5jbGFzc05hbWUgPSAnbW9kYWwtYnRuIHByaW1hcnknO1xuICAgIHByaUJ0bi50ZXh0Q29udGVudCA9IGNmZy5wcmltYXJ5TGFiZWw7XG4gICAgcHJpQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIGNmZy5vblByaW1hcnk/LigpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxBY3Rpb25zLmFwcGVuZENoaWxkKHByaUJ0bik7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBpc011dGVkKCkgPyAnQXVkaW86IE9mZicgOiAnQXVkaW86IE9uJztcbiAgfVxuXG4gIC8qKiBGYXN0IHBlci1mcmFtZSBVSSBzeW5jIGZvciBhbmltYXRlZCBnYXVnZSByZWFkb3V0ICovXG4gIHN5bmNMaXZlR2F1Z2UoKTogdm9pZCB7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5zaGllbGRTdGFiaWxpdHkgKiAxMDApO1xuICAgIHRoaXMuc2hpZWxkQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgfVxuXG4gIHN5bmMoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2ltLndvcmxkO1xuICAgIHRoaXMuaHVkV29ybGROYW1lLnRleHRDb250ZW50ID0gdy5uYW1lO1xuICAgIHRoaXMuaHVkV29ybGRCYWRnZS50ZXh0Q29udGVudCA9IHcuYmFkZ2U7XG4gICAgdGhpcy5odWRXb3JsZFN1Yi50ZXh0Q29udGVudCA9IHcuc3VidGl0bGU7XG5cbiAgICAvLyBQcm9ncmVzcyAmIFRhYnNcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuc2ltLnN5bnRoZXNpemVkV29ybGRzLnNpemU7XG4gICAgdGhpcy5wcm9ncmVzc0VsLnRleHRDb250ZW50ID0gYFx1MjYwNSAke2NvdW50fSAvICR7V09STERfT1JERVIubGVuZ3RofWA7XG4gICAgZm9yIChjb25zdCBbaWQsIGJ0bl0gb2YgdGhpcy50YWJCdXR0b25zLmVudHJpZXMoKSkge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlkID09PSB0aGlzLnNpbS5hY3RpdmVXb3JsZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIHRoaXMuc2ltLnN5bnRoZXNpemVkV29ybGRzLmhhcyhpZCkpO1xuICAgIH1cblxuICAgIC8vIFVWIExlbnMgYnV0dG9uXG4gICAgY29uc3QgaXNVdiA9IHRoaXMuc2ltLnNwZWN0cnVtVmlldyA9PT0gJ3V2JztcbiAgICB0aGlzLmJ0blV2TGVucy50ZXh0Q29udGVudCA9IGlzVXYgPyAnVVYgTGVuczogUHVyZSBVVicgOiAnVVYgTGVuczogTWl4JztcbiAgICB0aGlzLmJ0blV2TGVucy5jbGFzc0xpc3QudG9nZ2xlKCd1di1hY3RpdmUnLCBpc1V2KTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcblxuICAgIC8vIEdhcyBidXR0b25zXG4gICAgY29uc3QgZ2FzT2sgPSB0aGlzLnNpbS5pc0dhc01hdGNoZWQoKTtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmdhc0J1dHRvbnMpIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGJ0bi5kYXRhc2V0LmdhcyA9PT0gdGhpcy5zaW0uc2VsZWN0ZWRHYXMpO1xuICAgIH1cbiAgICB0aGlzLnNlY0dhcy5jbGFzc0xpc3QudG9nZ2xlKCdtYXRjaGVkJywgZ2FzT2spO1xuICAgIHRoaXMuYmFkZ2VHYXMudGV4dENvbnRlbnQgPSBnYXNPayA/ICdNYXRjaGVkIFx1MjcxMycgOiAnQ2hlY2sgR2FzJztcbiAgICB0aGlzLmJhZGdlR2FzLmNsYXNzTmFtZSA9IGBtYXRjaC1iYWRnZSAke2dhc09rID8gJ29rJyA6ICd3YXJuJ31gO1xuXG4gICAgLy8gRmllbGQgYnV0dG9uc1xuICAgIGNvbnN0IGZpZWxkT2sgPSB0aGlzLnNpbS5pc0ZpZWxkTWF0Y2hlZCgpO1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuZmllbGRCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC5maWVsZCA9PT0gdGhpcy5zaW0uc2VsZWN0ZWRGaWVsZCk7XG4gICAgfVxuICAgIHRoaXMuc2VjRmllbGQuY2xhc3NMaXN0LnRvZ2dsZSgnbWF0Y2hlZCcsIGZpZWxkT2spO1xuICAgIHRoaXMuYmFkZ2VGaWVsZC50ZXh0Q29udGVudCA9IGZpZWxkT2sgPyAnTWF0Y2hlZCBcdTI3MTMnIDogJ0NoZWNrIEZpZWxkJztcbiAgICB0aGlzLmJhZGdlRmllbGQuY2xhc3NOYW1lID0gYG1hdGNoLWJhZGdlICR7ZmllbGRPayA/ICdvaycgOiAnd2Fybid9YDtcblxuICAgIC8vIFRpbHQgc2xpZGVyICYgcmVzb25hbmNlXG4gICAgY29uc3QgdGlsdE9rID0gdGhpcy5zaW0uaXNUaWx0TWF0Y2hlZCgpO1xuICAgIGNvbnN0IHJlc29uYW5jZSA9IE1hdGgucm91bmQodGhpcy5zaW0uZ2V0UmVzb25hbmNlKCkgKiAxMDApO1xuICAgIHRoaXMudGlsdFNsaWRlci52YWx1ZSA9IFN0cmluZyh0aGlzLnNpbS50aWx0RGVnKTtcbiAgICB0aGlzLnRpbHREZWdWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS50aWx0RGVnfVx1MDBCMGA7XG4gICAgdGhpcy5yZXNvbmFuY2VQY3QudGV4dENvbnRlbnQgPSBgUmVzb25hbmNlOiAke3Jlc29uYW5jZX0lYDtcbiAgICB0aGlzLnNlY1RpbHQuY2xhc3NMaXN0LnRvZ2dsZSgnbWF0Y2hlZCcsIHRpbHRPayk7XG4gICAgdGhpcy5iYWRnZVRpbHQudGV4dENvbnRlbnQgPSB0aWx0T2sgPyAnTG9ja2VkIFx1MjcxMycgOiBgVGFyZ2V0IH4ke3cudGFyZ2V0VGlsdERlZ31cdTAwQjBgO1xuICAgIHRoaXMuYmFkZ2VUaWx0LmNsYXNzTmFtZSA9IGBtYXRjaC1iYWRnZSAke3RpbHRPayA/ICdvaycgOiAnd2Fybid9YDtcblxuICAgIC8vIFNoaWVsZCBzdGFiaWxpdHkgJiBzeW50aGVzaXplIENUQVxuICAgIHRoaXMuc3luY0xpdmVHYXVnZSgpO1xuICAgIGNvbnN0IGd1c3RPayA9IHRoaXMuc2ltLmd1c3RUZXN0ZWRGb3JXb3JsZDtcbiAgICB0aGlzLnNlY1NoaWVsZC5jbGFzc0xpc3QudG9nZ2xlKCdtYXRjaGVkJywgZ3VzdE9rICYmIHRoaXMuc2ltLmlzQWxsUGFyYW1ldGVyc01hdGNoZWQoKSk7XG4gICAgdGhpcy5iYWRnZVNoaWVsZC50ZXh0Q29udGVudCA9IGd1c3RPa1xuICAgICAgPyBgU3RhYmlsaXR5ICR7TWF0aC5yb3VuZCh0aGlzLnNpbS5zaGllbGRTdGFiaWxpdHkgKiAxMDApfSUgXHUyNzEzYFxuICAgICAgOiAnVGVzdCBHdXN0JztcbiAgICB0aGlzLmJhZGdlU2hpZWxkLmNsYXNzTmFtZSA9IGBtYXRjaC1iYWRnZSAke2d1c3RPayA/ICdvaycgOiAnd2Fybid9YDtcblxuICAgIGNvbnN0IGNhblN5bnRoZXNpemUgPSB0aGlzLnNpbS5pc0FsbFBhcmFtZXRlcnNNYXRjaGVkKCk7XG4gICAgdGhpcy5idG5TeW50aGVzaXplLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgY2FuU3ludGhlc2l6ZSk7XG4gICAgdGhpcy5idG5TeW50aGVzaXplLnRleHRDb250ZW50ID0gdGhpcy5zaW0uc3ludGhlc2l6ZWRXb3JsZHMuaGFzKHcuaWQpXG4gICAgICA/ICdcdTI3MjYgUmVwbGF5IEJsb29tJ1xuICAgICAgOiAnXHUyNzI2IFN5bnRoZXNpemUnO1xuXG4gICAgLy8gSGVscGZ1bCBkeW5hbWljIGhpbnRcbiAgICBpZiAoIWdhc09rKSB7XG4gICAgICB0aGlzLmNvbnNvbGVIaW50LnRleHRDb250ZW50ID0gYEhpbnQ6ICR7dy5uYW1lfVx1MjAxOXMgc2t5IGlzIG1hZGUgb2YgJHtHQVNfUEFMRVRURVNbdy50YXJnZXRHYXNdLmxhYmVsfS5gO1xuICAgIH0gZWxzZSBpZiAoIWZpZWxkT2spIHtcbiAgICAgIHRoaXMuY29uc29sZUhpbnQudGV4dENvbnRlbnQgPSBgSGludDogJHt3Lm5hbWV9IHVzZXMgYSAke0ZJRUxEX0xBQkVMU1t3LnRhcmdldEZpZWxkXX0uYDtcbiAgICB9IGVsc2UgaWYgKCF0aWx0T2spIHtcbiAgICAgIGNvbnN0IGRpciA9IHRoaXMuc2ltLnRpbHREZWcgPCB3LnRhcmdldFRpbHREZWcgPyAnaGlnaGVyJyA6ICdsb3dlcic7XG4gICAgICB0aGlzLmNvbnNvbGVIaW50LnRleHRDb250ZW50ID0gYERpYWwgdGhlIFJlc29uYW5jZSBTbGlkZXIgJHtkaXJ9IHRvd2FyZCAke3cudGFyZ2V0VGlsdERlZ31cdTAwQjAgdG8gbG9jayB0aGUgd2F2ZS5gO1xuICAgIH0gZWxzZSBpZiAoIWd1c3RPaykge1xuICAgICAgdGhpcy5jb25zb2xlSGludC50ZXh0Q29udGVudCA9ICdUYXAgXHUyNkExIFRlc3QgU29sYXIgR3VzdCB0byB3YXRjaCB0aGUgbWFnbmV0aWMgZGVmbGVjdG9yIHJpcHBsZSEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbnNvbGVIaW50LnRleHRDb250ZW50ID0gJ1Jlc29uYW5jZSBsb2NrZWQhIFRhcCBcdTI3MjYgU3ludGhlc2l6ZSB0byB0cmlnZ2VyIHRoZSBTcGVjdHJ1bSBCbG9vbS4nO1xuICAgIH1cblxuICAgIC8vIFR1dG9yaWFsIFdpemFyZCBDYXJkIChvbiBFYXJ0aCB1bnRpbCBjb21wbGV0ZWQpXG4gICAgY29uc3Qgc2hvd1R1dG9yaWFsID0gIXRoaXMuc2ltLnR1dG9yaWFsQ29tcGxldGVkICYmIHRoaXMuc2ltLmFjdGl2ZVdvcmxkID09PSAnZWFydGgnICYmIHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA8IDQ7XG4gICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dUdXRvcmlhbCk7XG5cbiAgICB0aGlzLnNlY0dhcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtc3RlcCcpO1xuICAgIHRoaXMuc2VjRmllbGQuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0LXN0ZXAnKTtcbiAgICB0aGlzLnNlY1RpbHQuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0LXN0ZXAnKTtcbiAgICB0aGlzLnNlY1NoaWVsZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtc3RlcCcpO1xuXG4gICAgaWYgKHNob3dUdXRvcmlhbCkge1xuICAgICAgY29uc3Qgc3RlcCA9IEVBUlRIX1RVVE9SSUFMX1NURVBTW3RoaXMuc2ltLnR1dG9yaWFsU3RlcF0gPz8gRUFSVEhfVFVUT1JJQUxfU1RFUFNbMF07XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcFBpbGwudGV4dENvbnRlbnQgPSBgVHV0b3JpYWwgXHUwMEI3IFN0ZXAgJHtzdGVwLmlkICsgMX0gb2YgNGA7XG4gICAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgdGhpcy50dXRvcmlhbEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgICBjb25zdCBoaWdobGlnaHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKHN0ZXAuc2VjdGlvbklkKTtcbiAgICAgIGhpZ2hsaWdodEVsPy5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQtc3RlcCcpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEF1cm9yYVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgQXVyb3JhUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IEF1cm9yYVVJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBpbml0QXVkaW9Pbkdlc3R1cmUsIHBsYXlDbGljaywgcGxheVJpcHBsZSwgcHVsc2VSZXNvbmFuY2VIdW0gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFdPUkxEX09SREVSIH0gZnJvbSAnLi9kYXRhL3dvcmxkcyc7XG5pbXBvcnQgeyBXb3JsZElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2F1cm9yYS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghY2FudmFzKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNhdXJvcmEtY2FudmFzIGVsZW1lbnQnKTtcbiAgfVxuXG4gIC8vIFdhaXQgZm9yIGN1c3RvbSBDaGFrcmEgUGV0Y2ggZm9udHMgYmVmb3JlIGRyYXdpbmcgY2FudmFzIEhVRCBsYWJlbHNcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IEF1cm9yYVNpbXVsYXRpb24oKTtcbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgQXVyb3JhUmVuZGVyZXIoY2FudmFzKTtcbiAgY29uc3QgdWkgPSBuZXcgQXVyb3JhVUkoc2ltKTtcblxuICByZW5kZXJlci5yZXNpemUoKTtcblxuICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHJlbmRlcmVyLnJlc2l6ZSgpO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuXG4gIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3MgYXN5bmNocm9ub3VzbHlcbiAgc2ltLmh5ZHJhdGVTYXZlKCkudGhlbigoaGFzU2F2ZWQpID0+IHtcbiAgICB1aS5zZXRIYXNTYXZlZFByb2dyZXNzKGhhc1NhdmVkKTtcbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wICYgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdm9pZCBpbml0QXVkaW9Pbkdlc3R1cmUoKTtcbiAgICAgICAgcGxheUNsaWNrKCk7XG4gICAgICAgIHNpbS5lbnRlckdhbGxlcnkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICB1aS5jbG9zZU1vZGFsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0Jykge1xuICAgICAgY29uc3QgeyByZXNvbmFuY2UgfSA9IHNpbS5zZXRUaWx0KHNpbS50aWx0RGVnIC0gMik7XG4gICAgICBwdWxzZVJlc29uYW5jZUh1bShyZXNvbmFuY2UpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgY29uc3QgeyByZXNvbmFuY2UgfSA9IHNpbS5zZXRUaWx0KHNpbS50aWx0RGVnICsgMik7XG4gICAgICBwdWxzZVJlc29uYW5jZUh1bShyZXNvbmFuY2UpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZycpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHBsYXlSaXBwbGUoKTtcbiAgICAgIHNpbS50cmlnZ2VyU29sYXJHdXN0KCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgdWkuYXR0ZW1wdFN5bnRoZXNpemUoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNScpIHtcbiAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgY29uc3QgdGFyZ2V0V29ybGQgPSBXT1JMRF9PUkRFUltpZHhdO1xuICAgICAgaWYgKHRhcmdldFdvcmxkKSB7XG4gICAgICAgIHBsYXlDbGljaygpO1xuICAgICAgICB1aS5zd2l0Y2hXb3JsZCh0YXJnZXRXb3JsZCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmcgKG9wdGlvbmFsIHNtb290aCB0aWx0ICsgZ3VzdCArIHN5bnRoZXNpemUpXG4gIGxldCBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBmdW5jdGlvbiBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCB8fCBzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IGF4aXNYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBpZiAoTWF0aC5hYnMoYXhpc1gpID4gMC4yNSkge1xuICAgICAgY29uc3QgZGVsdGEgPSBheGlzWCAqIDI4ICogZHQ7XG4gICAgICBzaW0uc2V0VGlsdChzaW0udGlsdERlZyArIChkZWx0YSA+IDAgPyBNYXRoLmNlaWwoZGVsdGEpIDogTWF0aC5mbG9vcihkZWx0YSkpKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpICYmICFwcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XTtcbiAgICBpZiAocHJlc3NlZCgwKSkge1xuICAgICAgcGxheVJpcHBsZSgpO1xuICAgICAgc2ltLnRyaWdnZXJTb2xhckd1c3QoKTtcbiAgICB9XG4gICAgaWYgKHByZXNzZWQoMSkpIHtcbiAgICAgIHVpLmF0dGVtcHRTeW50aGVzaXplKCk7XG4gICAgfVxuICAgIHByZXZHYW1lcGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiLnByZXNzZWQpKTtcbiAgfVxuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwU2l6ZSA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbWFpbmluZyk7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgfVxuICAgICAgdWkuc3luY0xpdmVHYXVnZSgpO1xuICAgICAgcmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc2VsZWN0V29ybGQoaWQ6IFdvcmxkSWQpIHtcbiAgICAgIHVpLnN3aXRjaFdvcmxkKGlkKTtcbiAgICB9LFxuICAgIHRyaWdnZXJHdXN0KCkge1xuICAgICAgc2ltLnRyaWdnZXJTb2xhckd1c3QoKTtcbiAgICB9LFxuICAgIHN5bnRoZXNpemVDdXJyZW50KCkge1xuICAgICAgcmV0dXJuIHVpLmF0dGVtcHRTeW50aGVzaXplKCk7XG4gICAgfSxcbiAgfTtcblxuICAvLyBNYWluIGFuaW1hdGlvbiBsb29wXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgZnVuY3Rpb24gZnJhbWUodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsICh0cyAtIGxhc3RUcykgLyAxMDAwKSk7XG4gICAgbGFzdFRzID0gdHM7XG4gICAgcG9sbEdhbWVwYWQoZHQpO1xuICAgIHNpbS5zdGVwKGR0KTtcbiAgICB1aS5zeW5jTGl2ZUdhdWdlKCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfVxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMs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
