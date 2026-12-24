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

  // ../tmp/pf-build-phaser-shim-PZLHmZ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-PZLHmZ/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/VoyageScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/milestones.ts
  var BAND_LABELS = ["L-BAND", "X-BAND", "Ka-BAND"];
  var MILESTONES = [
    {
      id: "sun",
      index: 0,
      name: "The Sun",
      subtitle: "Solar Photosphere Departure",
      lightTimeLabel: "0 min",
      lightTimeMinutes: 0,
      auDistance: "0.00 AU",
      kmDistance: "0 km",
      spriteKey: "sun",
      spritePath: "assets/sprites/sun.png",
      accentColor: "#ffb74d",
      displayScale: 0.72,
      legDistance: 0,
      syncHitsRequired: 1,
      needleSpeed: 0.65,
      targetWidth: 0.28,
      requireBandLock: false,
      probeName: "Parker Solar Probe",
      probeAgency: "NASA",
      probeFact: "Launched in 2018, Parker Solar Probe flies through the Sun\u2019s scorching outer atmosphere (the corona) using a carbon-composite heat shield.",
      scienceHighlight: "A photon born deep inside the Sun\u2019s core can take over 100,000 years to bounce to the surface\u2014then it shoots into space at 299,792 km/s!",
      realWorldConnection: "Solar observatories watch coronal mass ejections so Earth\u2019s power grids, GPS satellites, and astronauts have early space-weather warnings.",
      glossary: {
        term: "Photon",
        plainDefinition: "A tiny packet of light energy with zero mass that always travels through empty space at the universe\u2019s top speed: the speed of light (c)."
      }
    },
    {
      id: "mercury",
      index: 1,
      name: "Mercury",
      subtitle: "Innermost Cratered World",
      lightTimeLabel: "3.2 min",
      lightTimeMinutes: 3.2,
      auDistance: "0.39 AU",
      kmDistance: "58 million km",
      spriteKey: "mercury",
      spritePath: "assets/sprites/mercury.png",
      accentColor: "#b0bec5",
      displayScale: 0.44,
      legDistance: 950,
      syncHitsRequired: 1,
      needleSpeed: 0.72,
      targetWidth: 0.27,
      requireBandLock: false,
      probeName: "MESSENGER & BepiColombo",
      probeAgency: "NASA / ESA\u2013JAXA",
      probeFact: "MESSENGER orbited Mercury for 4 years and discovered water ice hidden inside permanently shadowed craters at its poles.",
      scienceHighlight: "Even at light speed, sunlight takes 3 minutes and 12 seconds to reach Mercury\u2014about the length of a single pop song.",
      realWorldConnection: "Spacecraft near Mercury use sunshades and high-temperature ceramic insulation\u2014similar to heat-shield tech used in aerospace and firefighting gear.",
      glossary: {
        term: "Light-Minute",
        plainDefinition: "The distance light travels in one minute: about 18 million kilometers (11 million miles)."
      }
    },
    {
      id: "venus",
      index: 2,
      name: "Venus",
      subtitle: "Shrouded Cloud Furnace",
      lightTimeLabel: "6 min",
      lightTimeMinutes: 6,
      auDistance: "0.72 AU",
      kmDistance: "108 million km",
      spriteKey: "venus",
      spritePath: "assets/sprites/venus.png",
      accentColor: "#ffd54f",
      displayScale: 0.5,
      legDistance: 1050,
      syncHitsRequired: 2,
      needleSpeed: 0.78,
      targetWidth: 0.25,
      requireBandLock: false,
      probeName: "Magellan & Akatsuki",
      probeAgency: "NASA / JAXA",
      probeFact: "Because Venus is covered in thick sulfuric-acid clouds, NASA\u2019s Magellan used radar waves instead of cameras to map 98% of its volcanic surface.",
      scienceHighlight: "Venus has a runaway greenhouse effect that makes it hotter than Mercury\u2014hot enough to melt lead\u2014even though it is nearly twice as far from the Sun.",
      realWorldConnection: "Studying Venus\u2019s atmosphere helps climate scientists understand how greenhouse gases trap heat on planets, including Earth.",
      glossary: {
        term: "Radar Mapping",
        plainDefinition: "Bouncing radio waves off a surface and timing their echo to measure mountains and valleys even through thick clouds."
      }
    },
    {
      id: "earth",
      index: 3,
      name: "Earth",
      subtitle: "1 AU Home Baseline",
      lightTimeLabel: "8.3 min",
      lightTimeMinutes: 8.3,
      auDistance: "1.00 AU",
      kmDistance: "150 million km",
      spriteKey: "earth",
      spritePath: "assets/sprites/earth.png",
      accentColor: "#4fc3f7",
      displayScale: 0.52,
      legDistance: 1100,
      syncHitsRequired: 2,
      needleSpeed: 0.84,
      targetWidth: 0.24,
      requireBandLock: false,
      probeName: "Deep Space Network (DSN)",
      probeAgency: "NASA JPL",
      probeFact: "Earth\u2019s Deep Space Network uses giant 70-meter dish antennas in California, Spain, and Australia so at least one dish always faces every spacecraft as Earth spins.",
      scienceHighlight: "Whenever you look up at the daytime sky, you are seeing the Sun as it actually looked 8 minutes and 20 seconds ago!",
      realWorldConnection: "The exact same radio-frequency engineering behind the DSN powers satellite internet, weather forecasting, and global GPS timing.",
      glossary: {
        term: "Astronomical Unit (AU)",
        plainDefinition: "The average distance between Earth and the Sun (about 150 million km). Astronomers use AU as a handy cosmic ruler."
      }
    },
    {
      id: "mars",
      index: 4,
      name: "Mars",
      subtitle: "The Red Frontier",
      lightTimeLabel: "12.7 min",
      lightTimeMinutes: 12.7,
      auDistance: "1.52 AU",
      kmDistance: "228 million km",
      spriteKey: "mars",
      spritePath: "assets/sprites/mars.png",
      accentColor: "#ff7043",
      displayScale: 0.48,
      legDistance: 1150,
      syncHitsRequired: 2,
      needleSpeed: 0.9,
      targetWidth: 0.23,
      requireBandLock: false,
      probeName: "Perseverance & Ingenuity",
      probeAgency: "NASA",
      probeFact: "Because radio signals take up to 22 minutes one way between Earth and Mars, Mars rovers and helicopters cannot be joystick-driven in real time\u2014they navigate autonomously!",
      scienceHighlight: "Light reaches Mars in 12.7 minutes from the Sun, crossing the inner rocky neighborhood before entering the Asteroid Belt.",
      realWorldConnection: "Autonomous hazard-avoidance software built for Mars rovers directly inspires self-driving robots, drones, and search-and-rescue vehicles.",
      glossary: {
        term: "Command Latency",
        plainDefinition: "The waiting time between sending a message and having it arrive\u2014limited by the speed of light, no matter how fast your computer is."
      }
    },
    {
      id: "jupiter",
      index: 5,
      name: "Jupiter",
      subtitle: "King of the Gas Giants",
      lightTimeLabel: "43 min",
      lightTimeMinutes: 43,
      auDistance: "5.20 AU",
      kmDistance: "778 million km",
      spriteKey: "jupiter",
      spritePath: "assets/sprites/jupiter.png",
      accentColor: "#ffb74d",
      displayScale: 0.68,
      legDistance: 1250,
      syncHitsRequired: 2,
      needleSpeed: 0.96,
      targetWidth: 0.22,
      requireBandLock: true,
      probeName: "Juno & Europa Clipper",
      probeAgency: "NASA",
      probeFact: "Juno carries its electronics inside a titanium radiation vault to survive Jupiter\u2019s intense magnetic belts while peering beneath its swirling ammonia clouds.",
      scienceHighlight: "Crossing the vast gap from Mars to Jupiter jumps light-time from 12.7 minutes to 43 minutes\u2014more than triple the distance!",
      realWorldConnection: "DSN engineers boost Signal-to-Noise Ratio (SNR) by locking onto crisp X-Band and Ka-Band carrier channels\u2014just like you will do from here onward.",
      glossary: {
        term: "Signal-to-Noise Ratio (SNR)",
        plainDefinition: "How strong a spacecraft\u2019s message is compared to background space static. Higher SNR means clearer, faster data downloads."
      }
    },
    {
      id: "saturn",
      index: 6,
      name: "Saturn",
      subtitle: "Ringed Jewel of the Outer System",
      lightTimeLabel: "1.3 hr",
      lightTimeMinutes: 79.3,
      auDistance: "9.58 AU",
      kmDistance: "1.43 billion km",
      spriteKey: "saturn",
      spritePath: "assets/sprites/saturn.png",
      accentColor: "#ffe082",
      displayScale: 0.72,
      legDistance: 1300,
      syncHitsRequired: 2,
      needleSpeed: 1.02,
      targetWidth: 0.21,
      requireBandLock: true,
      probeName: "Cassini\u2013Huygens",
      probeAgency: "NASA / ESA / ASI",
      probeFact: "Cassini orbited Saturn for 13 years, discovered liquid-water geysers erupting from moon Enceladus, and deployed the Huygens lander onto Titan.",
      scienceHighlight: "At nearly 10 AU, sunlight takes 1 hour and 19 minutes to arrive and is roughly 100 times dimmer than on Earth\u2014too faint for ordinary solar panels.",
      realWorldConnection: "Outer-planet missions use radioisotope power systems and tightly focused high-gain dish antennas to send crisp photos across a billion kilometers.",
      glossary: {
        term: "Inverse-Square Law",
        plainDefinition: "When you double your distance from a light source, the light spreads over 4 times the area\u2014so it becomes 4 times dimmer."
      }
    },
    {
      id: "uranus",
      index: 7,
      name: "Uranus",
      subtitle: "Sideways Ice Giant",
      lightTimeLabel: "2.7 hr",
      lightTimeMinutes: 160,
      auDistance: "19.20 AU",
      kmDistance: "2.87 billion km",
      spriteKey: "uranus",
      spritePath: "assets/sprites/uranus.png",
      accentColor: "#80deea",
      displayScale: 0.58,
      legDistance: 1350,
      syncHitsRequired: 2,
      needleSpeed: 1.08,
      targetWidth: 0.2,
      requireBandLock: true,
      probeName: "Voyager 2 (1986 Flyby)",
      probeAgency: "NASA",
      probeFact: "Voyager 2 is the only spacecraft ever to visit Uranus, discovering 10 new moons and confirming its bizarre 98-degree sideways tilt.",
      scienceHighlight: "A photon spends 2 hours and 40 minutes racing through dark space to reach Uranus\u2019s pale cyan methane clouds.",
      realWorldConnection: "To beam photos back from 19 AU, NASA engineers reprogrammed Voyager 2 in flight with image-compression algorithms\u2014pioneering techniques used in modern video streaming.",
      glossary: {
        term: "Telemetry Compression",
        plainDefinition: "Shrinking scientific data into compact codes so a distant probe can send more discoveries using less radio power."
      }
    },
    {
      id: "neptune",
      index: 8,
      name: "Neptune",
      subtitle: "Supersonic Cobalt Winds",
      lightTimeLabel: "4.2 hr",
      lightTimeMinutes: 250,
      auDistance: "30.05 AU",
      kmDistance: "4.50 billion km",
      spriteKey: "neptune",
      spritePath: "assets/sprites/neptune.png",
      accentColor: "#448aff",
      displayScale: 0.58,
      legDistance: 1400,
      syncHitsRequired: 2,
      needleSpeed: 1.12,
      targetWidth: 0.19,
      requireBandLock: true,
      probeName: "Voyager 2 (1989 Flyby)",
      probeAgency: "NASA",
      probeFact: "Voyager 2 measured winds over 2,100 km/h on Neptune and photographed nitrogen geysers erupting on its frozen moon Triton.",
      scienceHighlight: "Sunlight takes over 4 hours to cross 30 AU to Neptune\u2014so dim that noon on Neptune looks like twilight on Earth.",
      realWorldConnection: 'Ground antennas had to be linked together ("arrayed") across continents and cooled near absolute zero to hear Voyager 2\u2019s whisper-faint Neptune broadcast.',
      glossary: {
        term: "Antenna Arraying",
        plainDefinition: "Combining signals from multiple radio dishes at once so they act like one giant super-sensitive ear."
      }
    },
    {
      id: "pluto",
      index: 9,
      name: "Pluto",
      subtitle: "Kuiper Belt Heart",
      lightTimeLabel: "5.5 hr",
      lightTimeMinutes: 328,
      auDistance: "39.48 AU",
      kmDistance: "5.91 billion km",
      spriteKey: "pluto",
      spritePath: "assets/sprites/pluto.png",
      accentColor: "#d7ccc8",
      displayScale: 0.46,
      legDistance: 1450,
      syncHitsRequired: 2,
      needleSpeed: 1.16,
      targetWidth: 0.18,
      requireBandLock: true,
      probeName: "New Horizons",
      probeAgency: "NASA / JHUAPL",
      probeFact: "New Horizons zoomed past Pluto in 2015, revealing water-ice mountains and a vast bright heart-shaped nitrogen glacier called Tombaugh Regio.",
      scienceHighlight: "At 5.5 light-hours away, New Horizons\u2019 radio downlink was only about 1\u20132 kilobits per second\u2014it took 15 months to send all its flyby data home!",
      realWorldConnection: "Mission planners prioritize and queue science packets just like network engineers manage bandwidth during emergencies.",
      glossary: {
        term: "Kuiper Belt",
        plainDefinition: "A huge donut-shaped ring of icy worlds beyond Neptune\u2019s orbit, left over from when the Solar System formed 4.6 billion years ago."
      }
    },
    {
      id: "voyager1",
      index: 10,
      name: "Voyager 1",
      subtitle: "Interstellar Space Pioneer",
      lightTimeLabel: "22+ hr",
      lightTimeMinutes: 1360,
      auDistance: "164+ AU",
      kmDistance: "24.5+ billion km",
      spriteKey: "voyager1",
      spritePath: "assets/sprites/voyager1.png",
      accentColor: "#ffd740",
      displayScale: 0.62,
      legDistance: 1550,
      syncHitsRequired: 3,
      needleSpeed: 1.2,
      targetWidth: 0.18,
      requireBandLock: true,
      probeName: "Voyager 1 Interstellar Mission",
      probeAgency: "NASA JPL",
      probeFact: "Launched in 1977, Voyager 1 is humanity\u2019s farthest spacecraft\u2014carrying the Golden Record with Earth\u2019s music and greetings into interstellar space!",
      scienceHighlight: "A photon leaving the Sun takes over 22 hours (nearly an entire Earth day!) to catch up to Voyager 1, making a round-trip message take almost 2 full days.",
      realWorldConnection: "When Voyager 1\u2019s flight computer glitched in 2023, engineers diagnosed and patched its 1970s memory from 24 billion km away\u2014waiting 45 hours after each test command!",
      glossary: {
        term: "Heliopause",
        plainDefinition: "The outer boundary where the Sun\u2019s solar wind bubble ends and true interstellar space between the stars begins."
      }
    }
  ];
  var CONCEPT_POPUPS = {
    light_time_intro: {
      id: "light_time_intro",
      badge: "MISSION BRIEFING \u2022 CONCEPT 1",
      title: "How Fast Is a Beam of Light?",
      summary: "Light zips through empty space at 299,792 km per second\u2014fast enough to circle Earth 7.5 times in ONE second! Yet space is so huge that sunlight still needs minutes or hours to reach each planet.",
      keyTerm: "Astronomical Unit (AU)",
      keyTermMeaning: "1 AU is the average distance from Earth to the Sun (150 million km). Watch the AU & Light-Time rail at the top as you fly!",
      tip: "Collect glowing gold Data Packets on the frequency lanes to earn Data Points and recharge Photon Fuel."
    },
    first_calibration: {
      id: "first_calibration",
      badge: "SYSTEM UNLOCKED \u2022 RELAY CALIBRATION",
      title: "Syncing an Interplanetary Relay",
      summary: "You have arrived at Mercury! To lock your photon beam onto a planetary relay dish, watch the sweeping cyan phase needle and trigger SYNC when it enters the green target window.",
      keyTerm: "Phase Synchronization",
      keyTermMeaning: "Matching the timing of your light pulse to the receiving antenna so scientific probe data transmits cleanly without static.",
      tip: "Missing a sync drains Photon Fuel. Hit the green zone to trigger a Burst Bloom and unlock the Probe-Fact Dossier!"
    },
    solar_weather: {
      id: "solar_weather",
      badge: "HAZARD ALERT \u2022 SPACE WEATHER",
      title: "Solar Plasma Interference Detected",
      summary: "Watch out for swirling red-magenta plasma storms! Real spacecraft face bursts of charged solar particles that scramble radio waves and slow down data transmissions.",
      keyTerm: "Space Weather",
      keyTermMeaning: "Streams of solar wind and magnetic storms from the Sun that can disrupt spacecraft radios, GPS satellites, and power grids.",
      tip: "Look for the red warning lane ahead and steer to a clear frequency band (W/S, \u2191/\u2193, or tap a lane). Colliding drains Photon Fuel and triggers a brief Speed Reset!"
    },
    dsn_upgrade: {
      id: "dsn_upgrade",
      badge: "REAL-WORLD TOOL UNLOCKED \u2022 DEEP SPACE NETWORK",
      title: "DSN Telemetry & Carrier Band Locking",
      summary: "You are entering the Outer Solar System! Past Mars, signals grow 25\xD7 fainter. Your HUD now activates live Signal-to-Noise Ratio (SNR) telemetry and Carrier Band Locking.",
      keyTerm: "Carrier Frequency Band (L / X / Ka)",
      keyTermMeaning: "NASA\u2019s Deep Space Network tunes giant dish antennas to specific radio bands (like X-Band or Ka-Band) to separate weak spacecraft whispers from cosmic noise.",
      tip: "During outer-planet calibrations, move your photon into the highlighted target Band BEFORE hitting SYNC!"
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

  // src/systems/sfx.ts
  var SfxManager = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "photon_pulse_voyage_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/deep_space_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      return next;
    }
    getCtxAndBus() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const bus = this.audio.sfxGain;
      if (!ctx || !bus || ctx.state === "suspended") return null;
      return { ctx, bus };
    }
    playUiClick() {
      const nodes = this.getCtxAndBus();
      if (!nodes) return;
      const { ctx, bus } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.06);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    playBandSwitch(bandIndex) {
      const nodes = this.getCtxAndBus();
      if (!nodes) return;
      const { ctx, bus } = nodes;
      const now = ctx.currentTime;
      const baseFreqs = [620, 480, 360];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const f = baseFreqs[bandIndex] ?? 480;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + 0.055);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    playPulseBoost() {
      const nodes = this.getCtxAndBus();
      if (!nodes) return;
      const { ctx, bus } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.18);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(480, now);
      osc2.frequency.exponentialRampToValueAtTime(1140, now + 0.16);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.25);
      osc2.stop(now + 0.25);
    }
    playCollectPacket() {
      const nodes = this.getCtxAndBus();
      if (!nodes) return;
      const { ctx, bus } = nodes;
      const now = ctx.currentTime;
      const freqs = [880, 1318.5];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.055;
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.15);
      });
    }
    playWarningPing() {
      const nodes = this.getCtxAndBus();
      if (!nodes) return;
      const { ctx, bus } = nodes;
      const now = ctx.currentTime;
      [0, 0.11].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + offset;
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(840, t);
        osc.frequency.exponentialRampToValueAtTime(520, t + 0.08);
        gain.gain.setValueAtTime(0.13, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.09);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.095);
      });
    }
    playHazardHit() {
      const nodes = this.getCtxAndBus();
      if (!nodes) return;
      const { ctx, bus } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.28);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.3);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.31);
      const bufferSize = Math.floor(ctx.sampleRate * 0.2);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1100, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.22, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.2);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(bus);
      noise.start(now);
    }
    playSyncHit(step) {
      const nodes = this.getCtxAndBus();
      if (!nodes) return;
      const { ctx, bus } = nodes;
      const now = ctx.currentTime;
      const base = 523.25 * Math.pow(1.18, step);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.5, now + 0.16);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.23);
    }
    playMilestoneComplete() {
      const nodes = this.getCtxAndBus();
      if (!nodes) return;
      const { ctx, bus } = nodes;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.055;
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }
  };
  var sfx = new SfxManager();

  // src/systems/storage.ts
  var SAVE_KEY = "photon_pulse_voyage_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedMilestones: ["sun"],
    bestCompletedCount: 0
  };
  async function loadVoyageSave() {
    try {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE, unlockedMilestones: [...DEFAULT_SAVE.unlockedMilestones] };
      }
      return {
        schemaVersion: 1,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        unlockedMilestones: Array.isArray(raw.unlockedMilestones) ? Array.from(/* @__PURE__ */ new Set(["sun", ...raw.unlockedMilestones.filter((x) => typeof x === "string")])) : ["sun"],
        bestCompletedCount: Number.isFinite(raw.bestCompletedCount) ? Math.max(0, Number(raw.bestCompletedCount)) : 0
      };
    } catch {
      return { ...DEFAULT_SAVE, unlockedMilestones: [...DEFAULT_SAVE.unlockedMilestones] };
    }
  }
  async function saveVoyageProgress(data) {
    try {
      await saveState(SAVE_KEY, data);
    } catch {
    }
  }

  // src/ui/HudController.ts
  var TUTORIAL_STEPS = [
    {
      step: "STEP 1 OF 3 \u2022 YOUR MISSION",
      title: "Ride a Beam of Light Across the Solar System",
      body: "You are a relativistic photon departing the Sun at 299,792 km/s. Even at the fastest speed in the universe, light takes minutes\u2014and then hours\u2014to reach every planet and Voyager 1!",
      visual: "\u2600\uFE0F 0 min  \u2192  \u{1F30D} 8.3 min  \u2192  \u{1FA90} 1.3 hr  \u2192  \u{1F6F0}\uFE0F 22+ hr",
      cta: "Next: Controls"
    },
    {
      step: "STEP 2 OF 3 \u2022 STEER & PULSE",
      title: "Switch Frequency Bands & Boost Forward",
      body: "Move between 3 radio frequency lanes (L-Band, X-Band, Ka-Band) to collect golden Data Packets for Photon Fuel and dodge red Solar Plasma Storms that cause a Speed Reset.",
      visualDesktop: "Keys: W / S or \u2191 / \u2193 to Switch Bands  \u2022  SPACE to Pulse Boost",
      visualTouch: "Touch: Tap Any Frequency Lane to Steer  \u2022  Tap PULSE to Boost",
      cta: "Next: Relay Sync"
    },
    {
      step: "STEP 3 OF 3 \u2022 CALIBRATE & UNLOCK",
      title: "Sync Planetary Relays for Probe Dossiers",
      body: "At each planet, watch the sweeping cyan phase needle and trigger SYNC inside the green target window. Complete the sync to trigger a Burst Bloom and unlock real NASA spacecraft facts!",
      visual: "\u{1F3AF} Hit the Green Sync Window  \u2192  \u2728 Burst Bloom  \u2192  \u{1F4C2} Probe Dossier",
      cta: "Depart the Sun!"
    }
  ];
  var HudController = class {
    callbacks;
    isTouchDevice;
    tutorialStep = 0;
    unlockedIds = /* @__PURE__ */ new Set(["sun"]);
    archiveOpen = false;
    lastPhase = "";
    // Cached DOM references
    titleOverlay;
    hudRoot;
    timelineTrack;
    readoutLightTime;
    readoutAu;
    fuelFill;
    fuelValue;
    scoreValue;
    velocityBadge;
    dsnPanel;
    snrValue;
    bandValue;
    muteBtn;
    archiveBtn;
    transitBar;
    pulseBtn;
    controlHint;
    calibPanel;
    calibTitle;
    calibPips;
    calibBandReq;
    calibTarget;
    calibNeedle;
    calibSyncBtn;
    modalBackdrop;
    modalCard;
    toastEl;
    toastTimer = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.titleOverlay = this.reqEl("title-overlay");
      this.hudRoot = this.reqEl("hud-root");
      this.timelineTrack = this.reqEl("timeline-track");
      this.readoutLightTime = this.reqEl("readout-light-time");
      this.readoutAu = this.reqEl("readout-au");
      this.fuelFill = this.reqEl("fuel-fill");
      this.fuelValue = this.reqEl("fuel-value");
      this.scoreValue = this.reqEl("score-value");
      this.velocityBadge = this.reqEl("velocity-badge");
      this.dsnPanel = this.reqEl("dsn-panel");
      this.snrValue = this.reqEl("snr-value");
      this.bandValue = this.reqEl("band-value");
      this.muteBtn = this.reqEl("btn-mute");
      this.archiveBtn = this.reqEl("btn-archive");
      this.transitBar = this.reqEl("transit-bar");
      this.pulseBtn = this.reqEl("btn-pulse");
      this.controlHint = this.reqEl("control-hint");
      this.calibPanel = this.reqEl("calib-panel");
      this.calibTitle = this.reqEl("calib-title");
      this.calibPips = this.reqEl("calib-pips");
      this.calibBandReq = this.reqEl("calib-band-req");
      this.calibTarget = this.reqEl("calib-target");
      this.calibNeedle = this.reqEl("calib-needle");
      this.calibSyncBtn = this.reqEl("btn-sync");
      this.modalBackdrop = this.reqEl("modal-backdrop");
      this.modalCard = this.reqEl("modal-card");
      this.toastEl = this.reqEl("hud-toast");
      this.buildTimelineNodes();
      this.bindEvents();
      this.updateControlHint();
    }
    reqEl(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required HUD element #${id}`);
      return el;
    }
    buildTimelineNodes() {
      this.timelineTrack.innerHTML = "";
      MILESTONES.forEach((m) => {
        const node = document.createElement("div");
        node.className = "tl-node";
        node.dataset.index = String(m.index);
        node.innerHTML = `
        <span class="tl-dot"></span>
        <span class="tl-name">${m.name === "The Sun" ? "Sun" : m.name}</span>
        <span class="tl-time">${m.lightTimeLabel}</span>
      `;
        this.timelineTrack.appendChild(node);
      });
    }
    bindEvents() {
      const startBtn = this.reqEl("btn-start");
      startBtn.disabled = false;
      startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onStartGame();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        this.callbacks.onStartGame();
      });
      this.pulseBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.callbacks.onActionButton();
      });
      this.calibSyncBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.callbacks.onActionButton();
      });
      this.muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const muted = this.callbacks.onToggleMute();
        this.setMutedVisual(muted);
      });
      this.archiveBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.openDossierArchive();
      });
      this.calibBandReq.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetBand = Number(this.calibBandReq.dataset.targetBand);
        if (targetBand === 0 || targetBand === 1 || targetBand === 2) {
          this.callbacks.onSelectBand(targetBand);
        }
      });
    }
    setMutedVisual(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Audio";
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    setUnlockedMilestones(ids) {
      this.unlockedIds = /* @__PURE__ */ new Set(["sun", ...ids]);
      this.archiveBtn.textContent = `\u{1F4C2} Dossiers (${this.unlockedIds.size}/${MILESTONES.length})`;
    }
    updateControlHint() {
      if (this.isTouchDevice) {
        this.controlHint.textContent = "Tap a frequency lane to steer \u2022 Tap PULSE to boost";
      } else {
        this.controlHint.textContent = "W / S or \u2191 / \u2193 Switch Band \u2022 SPACE Pulse Boost";
      }
    }
    showToast(message, variant = "info") {
      this.toastEl.textContent = message;
      this.toastEl.className = `hud-toast visible toast-${variant}`;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
      }, 2200);
    }
    update(state) {
      const isTitle = state.phase === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudRoot.classList.toggle("hidden", isTitle);
      if (isTitle) return;
      this.readoutLightTime.textContent = this.formatLightTime(state.currentLightTimeMin);
      this.readoutAu.textContent = `${state.currentAu.toFixed(2)} AU`;
      const fuelPct = Math.max(0, Math.min(100, Math.round(state.fuel)));
      this.fuelFill.style.width = `${fuelPct}%`;
      this.fuelValue.textContent = `${fuelPct}%`;
      this.fuelFill.classList.toggle("fuel-low", fuelPct <= 25);
      this.scoreValue.textContent = `${state.score.toLocaleString()} PTS`;
      if (state.speedFactor < 0.7) {
        this.velocityBadge.textContent = "SPEED RESET";
        this.velocityBadge.className = "vel-badge vel-reset";
      } else if (state.player.boosting) {
        this.velocityBadge.textContent = "PULSE BOOST";
        this.velocityBadge.className = "vel-badge vel-boost";
      } else {
        this.velocityBadge.textContent = "1.00 c";
        this.velocityBadge.className = "vel-badge";
      }
      this.dsnPanel.classList.toggle("hidden", !state.dsnUnlocked);
      if (state.dsnUnlocked) {
        this.snrValue.textContent = `${state.snrDb.toFixed(1)} dB`;
        this.bandValue.textContent = BAND_LABELS[state.player.band] ?? "X-BAND";
      }
      const nodes = this.timelineTrack.querySelectorAll(".tl-node");
      nodes.forEach((node) => {
        const idx = Number(node.dataset.index);
        const isDone = idx < state.milestoneIndex || idx === state.milestoneIndex && state.phase === "victory";
        const isCurrent = idx === state.milestoneIndex;
        node.classList.toggle("done", isDone);
        node.classList.toggle("active", isCurrent);
        node.classList.toggle("nearby", Math.abs(idx - state.milestoneIndex) <= 1);
      });
      const showTransit = state.phase === "transit";
      const showCalib = state.phase === "calibrating";
      this.transitBar.classList.toggle("hidden", !showTransit);
      this.calibPanel.classList.toggle("hidden", !showCalib);
      if (showCalib) {
        const m = MILESTONES[state.calibration.milestoneIndex] ?? MILESTONES[0];
        this.calibTitle.textContent = `${m.name.toUpperCase()} RELAY \u2022 ${m.lightTimeLabel}`;
        this.calibPips.textContent = `SYNC ${state.calibration.hitsCompleted} / ${state.calibration.hitsRequired}`;
        const leftPct = state.calibration.targetStart * 100;
        const widthPct = (state.calibration.targetEnd - state.calibration.targetStart) * 100;
        this.calibTarget.style.left = `${leftPct}%`;
        this.calibTarget.style.width = `${widthPct}%`;
        this.calibNeedle.style.left = `${state.calibration.needlePos * 100}%`;
        const inWindow = state.calibration.needlePos >= state.calibration.targetStart && state.calibration.needlePos <= state.calibration.targetEnd;
        const bandMatched = !state.calibration.requireBandLock || state.player.band === state.calibration.requiredBand;
        this.calibNeedle.classList.toggle("in-window", inWindow && bandMatched);
        if (state.calibration.requireBandLock) {
          this.calibBandReq.classList.remove("hidden");
          this.calibBandReq.dataset.targetBand = String(state.calibration.requiredBand);
          const reqLabel = BAND_LABELS[state.calibration.requiredBand];
          if (bandMatched) {
            this.calibBandReq.textContent = `\u2713 LOCKED ON ${reqLabel}`;
            this.calibBandReq.className = "calib-band-req band-ok";
          } else {
            this.calibBandReq.textContent = `\u26A0 ALIGN TO ${reqLabel} (Tap or W/S)`;
            this.calibBandReq.className = "calib-band-req band-warn";
          }
        } else {
          this.calibBandReq.classList.add("hidden");
        }
      }
      if (this.lastPhase !== state.phase) {
        this.lastPhase = state.phase;
      }
    }
    formatLightTime(minutes) {
      if (minutes < 60) {
        return `${minutes.toFixed(1)} min`;
      }
      const hrs = minutes / 60;
      if (hrs >= 22) {
        return `${hrs.toFixed(1)} hr`;
      }
      return `${hrs.toFixed(2)} hr`;
    }
    showTutorial(stepIndex = 0) {
      this.tutorialStep = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex));
      const data = TUTORIAL_STEPS[this.tutorialStep];
      const visualLine = this.tutorialStep === 1 ? this.isTouchDevice ? data.visualTouch : data.visualDesktop : data.visual;
      this.modalCard.innerHTML = `
      <div class="modal-badge">${data.step}</div>
      <h2 class="modal-title">${data.title}</h2>
      <p class="modal-body">${data.body}</p>
      <div class="modal-callout">${visualLine ?? ""}</div>
      <div class="modal-actions">
        <button id="btn-tut-skip" class="btn-secondary" type="button">Skip</button>
        <button id="btn-tut-next" class="btn-primary" type="button">${data.cta}</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-tut-skip")?.addEventListener("click", () => {
        this.hideModal();
        this.callbacks.onTutorialComplete();
      });
      document.getElementById("btn-tut-next")?.addEventListener("click", () => {
        if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.showTutorial(this.tutorialStep + 1);
        } else {
          this.hideModal();
          this.callbacks.onTutorialComplete();
        }
      });
    }
    showConceptPopup(popup) {
      this.modalCard.innerHTML = `
      <div class="modal-badge badge-cyan">${popup.badge}</div>
      <h2 class="modal-title">${popup.title}</h2>
      <p class="modal-body">${popup.summary}</p>
      <div class="glossary-box">
        <div class="glossary-term">PLAIN-ENGLISH TERM: ${popup.keyTerm}</div>
        <div class="glossary-def">${popup.keyTermMeaning}</div>
      </div>
      <div class="modal-tip">\u{1F4A1} ${popup.tip}</div>
      <div class="modal-actions">
        <button id="btn-concept-ok" class="btn-primary" type="button">Got It \u2014 Continue</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => {
        this.hideModal();
        this.callbacks.onDismissConcept();
      });
    }
    showDossier(milestone, pointsEarned, isFinal) {
      this.modalCard.innerHTML = `
      <div class="dossier-header">
        <img class="dossier-sprite" src="${milestone.spritePath}" alt="${milestone.name}" />
        <div class="dossier-meta">
          <div class="modal-badge badge-gold">PROBE-FACT DOSSIER UNLOCKED</div>
          <h2 class="modal-title">${milestone.name}</h2>
          <div class="dossier-pills">
            <span class="pill">\u23F1 ${milestone.lightTimeLabel}</span>
            <span class="pill">\u{1F4CF} ${milestone.auDistance}</span>
            <span class="pill">\u{1F6F0} ${milestone.probeName}</span>
          </div>
        </div>
      </div>
      <div class="dossier-grid">
        <div class="dossier-section">
          <div class="sec-label">MISSION FACT (${milestone.probeAgency})</div>
          <p>${milestone.probeFact}</p>
        </div>
        <div class="dossier-section">
          <div class="sec-label">LIGHT-TIME SCIENCE</div>
          <p>${milestone.scienceHighlight}</p>
        </div>
        <div class="dossier-section">
          <div class="sec-label">REAL-WORLD CONNECTION</div>
          <p>${milestone.realWorldConnection}</p>
        </div>
      </div>
      <div class="glossary-box">
        <div class="glossary-term">KEY TERM: ${milestone.glossary.term}</div>
        <div class="glossary-def">${milestone.glossary.plainDefinition}</div>
      </div>
      <div class="modal-footer-row">
        <span class="points-earned">+${pointsEarned} DATA PTS SYNCED</span>
        <button id="btn-dossier-next" class="btn-primary" type="button">
          ${isFinal ? "Complete Voyage \u2728" : "Continue Voyage \u2192"}
        </button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-dossier-next")?.addEventListener("click", () => {
        this.hideModal();
        this.callbacks.onContinueFromDossier();
      });
    }
    showRetryModal(milestone, lostPoints, reason) {
      this.modalCard.innerHTML = `
      <div class="modal-badge badge-warn">MISSION PENALTY \u2022 SIGNAL LOST</div>
      <h2 class="modal-title">${milestone.name} Sync Interrupted</h2>
      <p class="modal-body">${reason}</p>
      <div class="modal-callout callout-warn">
        Lost <strong>${lostPoints}</strong> accumulated leg Data Points. Photon Fuel has been recharged for a clean retry!
      </div>
      <div class="modal-actions">
        <button id="btn-retry-sync" class="btn-primary" type="button">Retry ${milestone.name} Sync</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-retry-sync")?.addEventListener("click", () => {
        this.hideModal();
        this.callbacks.onRetryMilestone();
      });
    }
    showVictoryModal(score, highScore, unlockedCount) {
      this.modalCard.innerHTML = `
      <div class="modal-badge badge-gold">INTERSTELLAR VOYAGE COMPLETE</div>
      <h2 class="modal-title">Reached Voyager 1 at 22+ Light-Hours!</h2>
      <p class="modal-body">
        Your photon beam traveled over 24.5 billion kilometers across the entire Solar System\u2014syncing every planetary relay from Mercury to interstellar space!
      </p>
      <div class="victory-stats">
        <div class="v-stat"><span>TOTAL DATA</span><strong>${score.toLocaleString()}</strong></div>
        <div class="v-stat"><span>BEST RECORD</span><strong>${highScore.toLocaleString()}</strong></div>
        <div class="v-stat"><span>DOSSIERS</span><strong>${unlockedCount} / ${MILESTONES.length}</strong></div>
      </div>
      <div class="modal-actions">
        <button id="btn-vic-archive" class="btn-secondary" type="button">Browse Dossiers</button>
        <button id="btn-vic-restart" class="btn-primary" type="button">Launch New Voyage</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-vic-archive")?.addEventListener("click", () => {
        this.openDossierArchive();
      });
      document.getElementById("btn-vic-restart")?.addEventListener("click", () => {
        this.hideModal();
        this.callbacks.onRestartVoyage();
      });
    }
    openDossierArchive() {
      if (this.archiveOpen) return;
      this.archiveOpen = true;
      this.callbacks.onPauseForArchive(true);
      const cardsHtml = MILESTONES.map((m) => {
        const unlocked = this.unlockedIds.has(m.id);
        if (!unlocked) {
          return `
          <div class="arch-item locked">
            <div class="arch-title">${m.index + 1}. ${m.name}</div>
            <div class="arch-sub">${m.lightTimeLabel} \u2022 ${m.auDistance} \u2022 Locked</div>
          </div>
        `;
        }
        return `
        <div class="arch-item unlocked">
          <img src="${m.spritePath}" alt="${m.name}" />
          <div>
            <div class="arch-title">${m.index + 1}. ${m.name} <span>${m.lightTimeLabel} (${m.auDistance})</span></div>
            <div class="arch-sub"><strong>${m.probeName}:</strong> ${m.probeFact}</div>
            <div class="arch-term"><strong>${m.glossary.term}:</strong> ${m.glossary.plainDefinition}</div>
          </div>
        </div>
      `;
      }).join("");
      this.modalCard.innerHTML = `
      <div class="modal-badge badge-cyan">SOLAR SYSTEM PROBE-FACT ARCHIVE</div>
      <h2 class="modal-title">Unlocked Dossiers (${this.unlockedIds.size} / ${MILESTONES.length})</h2>
      <div class="archive-list">${cardsHtml}</div>
      <div class="modal-actions">
        <button id="btn-archive-close" class="btn-primary" type="button">Close Archive</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-archive-close")?.addEventListener("click", () => {
        this.archiveOpen = false;
        this.hideModal();
        this.callbacks.onPauseForArchive(false);
      });
    }
    hideModal() {
      this.modalBackdrop.classList.add("hidden");
    }
    advanceActiveModal() {
      if (this.modalBackdrop.classList.contains("hidden")) return false;
      const primary = this.modalCard.querySelector(".btn-primary");
      if (primary) {
        primary.click();
        return true;
      }
      return false;
    }
  };

  // src/scenes/VoyageScene.ts
  var VoyageScene = class extends import_phaser.default.Scene {
    hud;
    saveData = {
      schemaVersion: 1,
      highScore: 0,
      unlockedMilestones: ["sun"],
      bestCompletedCount: 0
    };
    // Visual layers
    bgSpace;
    bgNebula;
    railGraphics;
    trailGraphics;
    bloomGraphics;
    bandLabelsText = [];
    sunSprite;
    photonSprite;
    targetPlanetSprite;
    targetPlanetLabel;
    targetPlanetRing;
    // Dynamic entities
    packets = [];
    hazards = [];
    trailDots = [];
    floatingTexts = [];
    // Layout geometry
    viewW = 1280;
    viewH = 720;
    railCenterY = 360;
    laneSpacing = 96;
    playerX = 220;
    // Simulation state
    phase = "title";
    pausedByArchive = false;
    pausedExternal = false;
    score = 0;
    legScore = 0;
    lives = 3;
    fuel = 100;
    speedFactor = 1;
    boostTimer = 0;
    speedResetTimer = 0;
    damageFlashTimer = 0;
    bloomFlashTimer = 0;
    bloomOrigin = { x: 640, y: 360 };
    scrollDistance = 0;
    milestoneIndex = 0;
    // 0 = Sun, 1 = Mercury ... 10 = Voyager 1
    legDistanceTraveled = 0;
    currentBand = 1;
    playerY = 360;
    spawnTimerPacket = 0;
    spawnTimerHazard = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    conceptReturnPhase = "transit";
    calibration = {
      active: false,
      milestoneIndex: 1,
      needlePos: 0.1,
      needleDir: 1,
      targetStart: 0.36,
      targetEnd: 0.64,
      requiredBand: 1,
      requireBandLock: false,
      hitsCompleted: 0,
      hitsRequired: 1,
      misses: 0,
      maxMisses: 3,
      snrDb: 18.4
    };
    // Gamepad edge-detection state
    gpPrevUp = false;
    gpPrevDown = false;
    gpPrevA = false;
    // Bound resize listener reference for clean shutdown
    onResizeBound;
    constructor() {
      super({ key: "VoyageScene" });
    }
    preload() {
      this.load.image("deep_space_bg", "assets/backgrounds/deep_space_bg.png");
      this.load.image("nebula_mid", "assets/backgrounds/nebula_mid.png");
      this.load.image("photon_probe", "assets/sprites/photon_probe.png");
      this.load.image("solar_hazard", "assets/sprites/solar_hazard.png");
      for (const m of MILESTONES) {
        this.load.image(m.spriteKey, m.spritePath);
      }
    }
    create() {
      this.phase = "title";
      this.pausedByArchive = false;
      this.pausedExternal = false;
      this.packets = [];
      this.hazards = [];
      this.trailDots = [];
      this.floatingTexts = [];
      this.seenConcepts.clear();
      this.viewW = this.scale.width || window.innerWidth || 1280;
      this.viewH = this.scale.height || window.innerHeight || 720;
      this.bgSpace = this.add.tileSprite(0, 0, this.viewW, this.viewH, "deep_space_bg").setOrigin(0, 0).setDepth(0);
      this.bgNebula = this.add.tileSprite(0, 0, this.viewW, this.viewH, "nebula_mid").setOrigin(0, 0).setAlpha(0.68).setDepth(1);
      this.railGraphics = this.add.graphics().setDepth(2);
      this.trailGraphics = this.add.graphics().setDepth(4);
      this.targetPlanetRing = this.add.graphics().setDepth(5);
      this.bloomGraphics = this.add.graphics().setDepth(20);
      this.bandLabelsText = BAND_LABELS.map(
        (label) => this.add.text(20, 0, label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#7dd3fc"
        }).setOrigin(0, 0.5).setAlpha(0.75).setDepth(3)
      );
      this.sunSprite = this.add.image(-40, this.railCenterY, "sun").setDepth(3).setScale(0.85);
      this.targetPlanetSprite = this.add.image(this.viewW + 260, this.railCenterY, "mercury").setDepth(6).setVisible(false);
      this.targetPlanetLabel = this.add.text(this.viewW + 260, this.railCenterY, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fef08a",
        stroke: "#020617",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5, 0).setDepth(7).setVisible(false);
      this.photonSprite = this.add.image(this.playerX, this.railCenterY, "photon_probe").setDepth(10).setScale(0.36);
      this.hud = new HudController({
        onStartGame: () => this.startNewVoyage(),
        onTutorialComplete: () => this.finishTutorial(),
        onDismissConcept: () => this.dismissConceptPopup(),
        onContinueFromDossier: () => this.continueAfterDossier(),
        onRetryMilestone: () => this.retryCurrentMilestone(),
        onRestartVoyage: () => this.startNewVoyage(),
        onActionButton: () => this.triggerPrimaryAction(),
        onToggleMute: () => sfx.toggleMute(),
        onSelectBand: (b) => this.setBand(b),
        onPauseForArchive: (paused) => {
          this.pausedByArchive = paused;
        }
      });
      this.hud.setMutedVisual(sfx.isMuted());
      void loadVoyageSave().then((saved) => {
        this.saveData = saved;
        this.hud.setUnlockedMilestones(saved.unlockedMilestones);
      });
      this.applyLayout(this.viewW, this.viewH);
      this.onResizeBound = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.setupInput();
      this.hud.update(this.getSnapshot());
    }
    setupInput() {
      const kb = this.input.keyboard;
      if (kb) {
        kb.on("keydown-UP", () => this.shiftBand(-1));
        kb.on("keydown-W", () => this.shiftBand(-1));
        kb.on("keydown-DOWN", () => this.shiftBand(1));
        kb.on("keydown-S", () => this.shiftBand(1));
        kb.on("keydown-SPACE", () => this.handleSpaceOrEnter());
        kb.on("keydown-ENTER", () => this.handleSpaceOrEnter());
      }
      this.input.on("pointerdown", (pointer) => {
        sfx.unlockAndStartBgm();
        if (this.phase !== "transit" && this.phase !== "calibrating") return;
        if (this.pausedByArchive) return;
        const relY = pointer.y - this.railCenterY;
        let targetBand = 1;
        if (relY < -this.laneSpacing * 0.45) {
          targetBand = 0;
        } else if (relY > this.laneSpacing * 0.45) {
          targetBand = 2;
        }
        this.setBand(targetBand);
      });
    }
    handleSpaceOrEnter() {
      sfx.unlockAndStartBgm();
      if (this.phase === "title") {
        this.startNewVoyage();
        return;
      }
      if (this.phase === "tutorial" || this.phase === "concept_popup" || this.phase === "dossier" || this.phase === "retry" || this.phase === "victory") {
        this.hud.advanceActiveModal();
        return;
      }
      this.triggerPrimaryAction();
    }
    applyLayout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(320, h);
      const isPortrait = this.viewH > this.viewW;
      this.railCenterY = isPortrait ? this.viewH * 0.5 : this.viewH * 0.52;
      this.laneSpacing = import_phaser.default.Math.Clamp(this.viewH * 0.135, 58, 108);
      this.playerX = isPortrait ? Math.max(76, this.viewW * 0.22) : import_phaser.default.Math.Clamp(this.viewW * 0.22, 130, 270);
      this.bgSpace.setSize(this.viewW, this.viewH);
      const bgScaleY = Math.max(1, this.viewH / 1024);
      this.bgSpace.setTileScale(bgScaleY, bgScaleY);
      this.bgNebula.setSize(this.viewW, this.viewH);
      const nebScaleY = Math.max(0.85, this.viewH / 1024);
      this.bgNebula.setTileScale(nebScaleY, nebScaleY);
      const probeScale = import_phaser.default.Math.Clamp(Math.min(this.viewW, this.viewH) / 1500, 0.26, 0.42);
      this.photonSprite.setScale(probeScale);
      this.photonSprite.x = this.playerX;
      this.bandLabelsText.forEach((txt, idx) => {
        txt.setPosition(isPortrait ? 10 : 22, this.getBandY(idx));
        txt.setFontSize(isPortrait ? "10px" : "12px");
      });
      this.playerY = this.getBandY(this.currentBand);
      this.photonSprite.y = this.playerY;
      if (this.phase === "title" || this.milestoneIndex === 0) {
        this.sunSprite.setPosition(isPortrait ? -30 : 20, this.railCenterY);
      }
    }
    getBandY(band) {
      return this.railCenterY + (band - 1) * this.laneSpacing;
    }
    // --- Public API for window.game & HUD ---
    startNewVoyage() {
      sfx.unlockAndStartBgm();
      sfx.playUiClick();
      this.clearDynamicEntities();
      this.score = 0;
      this.legScore = 0;
      this.lives = 3;
      this.fuel = 100;
      this.speedFactor = 1;
      this.boostTimer = 0;
      this.speedResetTimer = 0;
      this.milestoneIndex = 0;
      this.legDistanceTraveled = 0;
      this.currentBand = 1;
      this.playerY = this.getBandY(1);
      this.photonSprite.setPosition(this.playerX, this.playerY);
      this.photonSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.targetPlanetSprite.setVisible(false);
      this.targetPlanetLabel.setVisible(false);
      this.sunSprite.setVisible(true).setPosition(20, this.railCenterY);
      this.phase = "tutorial";
      this.hud.showTutorial(0);
      this.hud.update(this.getSnapshot());
    }
    finishTutorial() {
      sfx.playPulseBoost();
      this.milestoneIndex = 1;
      this.legDistanceTraveled = 0;
      this.legScore = 0;
      this.prepareNextTargetPlanet();
      if (!this.seenConcepts.has("light_time_intro")) {
        this.triggerConceptPopup("light_time_intro", "transit");
      } else {
        this.phase = "transit";
      }
      this.hud.update(this.getSnapshot());
    }
    triggerConceptPopup(id, returnPhase) {
      const data = CONCEPT_POPUPS[id];
      if (!data) {
        this.phase = returnPhase;
        return;
      }
      this.seenConcepts.add(id);
      this.conceptReturnPhase = returnPhase;
      this.phase = "concept_popup";
      this.hud.showConceptPopup(data);
      this.hud.update(this.getSnapshot());
    }
    dismissConceptPopup() {
      sfx.playUiClick();
      this.phase = this.conceptReturnPhase;
      this.hud.update(this.getSnapshot());
    }
    setBand(band) {
      if (this.currentBand === band) return;
      this.currentBand = band;
      sfx.playBandSwitch(band);
    }
    shiftBand(delta) {
      sfx.unlockAndStartBgm();
      if (this.phase !== "transit" && this.phase !== "calibrating") return;
      if (this.pausedByArchive) return;
      const next = import_phaser.default.Math.Clamp(this.currentBand + delta, 0, 2);
      this.setBand(next);
    }
    triggerPrimaryAction() {
      sfx.unlockAndStartBgm();
      if (this.pausedByArchive) return;
      if (this.phase === "transit") {
        if (this.fuel >= 8) {
          this.fuel = Math.max(0, this.fuel - 6);
          this.boostTimer = 0.75;
          this.speedResetTimer = 0;
          sfx.playPulseBoost();
          this.spawnFloatingText(this.playerX + 24, this.playerY - 28, "PULSE BOOST!", "#38bdf8");
        } else {
          sfx.playWarningPing();
          this.hud.showToast("Low Photon Fuel \u2014 collect gold Data Packets!", "warn");
        }
      } else if (this.phase === "calibrating") {
        this.attemptCalibrationSync();
      }
    }
    prepareNextTargetPlanet() {
      const m = MILESTONES[this.milestoneIndex];
      if (!m) return;
      this.targetPlanetSprite.setTexture(m.spriteKey);
      const scaleBase = Math.min(this.viewW, this.viewH) / 720;
      this.targetPlanetSprite.setScale(m.displayScale * import_phaser.default.Math.Clamp(scaleBase, 0.65, 1.05));
      this.targetPlanetSprite.setPosition(this.viewW + 240, this.railCenterY);
      this.targetPlanetSprite.setVisible(true);
      this.targetPlanetLabel.setText(`${m.name}
${m.lightTimeLabel} \u2022 ${m.auDistance}`);
      this.targetPlanetLabel.setVisible(false);
      this.spawnTimerPacket = 0.6;
      this.spawnTimerHazard = 1.6;
    }
    enterCalibration() {
      const m = MILESTONES[this.milestoneIndex];
      if (!m) return;
      this.clearDynamicEntities();
      const width = m.targetWidth;
      const center = 0.35 + Math.random() * 0.3;
      const reqBand = m.requireBandLock ? Math.floor(Math.random() * 3) : 1;
      this.calibration = {
        active: true,
        milestoneIndex: this.milestoneIndex,
        needlePos: 0.05,
        needleDir: 1,
        targetStart: import_phaser.default.Math.Clamp(center - width * 0.5, 0.14, 0.86 - width),
        targetEnd: import_phaser.default.Math.Clamp(center + width * 0.5, 0.14 + width, 0.86),
        requiredBand: reqBand,
        requireBandLock: m.requireBandLock,
        hitsCompleted: 0,
        hitsRequired: m.syncHitsRequired,
        misses: 0,
        maxMisses: 3,
        snrDb: Math.max(4.5, 22 - this.milestoneIndex * 1.6)
      };
      const targetX = this.viewW > this.viewH ? this.viewW * 0.76 : this.viewW * 0.72;
      this.targetPlanetSprite.setPosition(targetX, this.railCenterY);
      this.targetPlanetLabel.setPosition(targetX, this.railCenterY + this.targetPlanetSprite.displayHeight * 0.52 + 8).setVisible(true);
      if (this.milestoneIndex === 1 && !this.seenConcepts.has("first_calibration")) {
        this.triggerConceptPopup("first_calibration", "calibrating");
        return;
      }
      if (this.milestoneIndex === 5 && !this.seenConcepts.has("dsn_upgrade")) {
        this.triggerConceptPopup("dsn_upgrade", "calibrating");
        return;
      }
      this.phase = "calibrating";
      this.hud.update(this.getSnapshot());
    }
    attemptCalibrationSync() {
      const cal = this.calibration;
      const m = MILESTONES[cal.milestoneIndex];
      if (!m) return;
      const inWindow = cal.needlePos >= cal.targetStart && cal.needlePos <= cal.targetEnd;
      const bandOk = !cal.requireBandLock || this.currentBand === cal.requiredBand;
      if (inWindow && bandOk) {
        cal.hitsCompleted += 1;
        const bonus = 150 + cal.milestoneIndex * 30;
        this.score += bonus;
        this.legScore += bonus;
        this.fuel = Math.min(100, this.fuel + 12);
        this.bloomOrigin = { x: this.targetPlanetSprite.x, y: this.targetPlanetSprite.y };
        this.bloomFlashTimer = 0.65;
        if (cal.hitsCompleted >= cal.hitsRequired) {
          sfx.playMilestoneComplete();
          this.cameras.main.flash(320, 120, 235, 255, false);
          this.spawnFloatingText(
            this.targetPlanetSprite.x,
            this.targetPlanetSprite.y - 50,
            "RELAY SYNCED!",
            "#fde047"
          );
          this.completeCurrentMilestone();
        } else {
          sfx.playSyncHit(cal.hitsCompleted);
          this.spawnFloatingText(
            this.playerX + 40,
            this.playerY - 36,
            `PHASE LOCK ${cal.hitsCompleted}/${cal.hitsRequired}`,
            "#4ade80"
          );
          const width = m.targetWidth;
          const center = 0.28 + Math.random() * 0.44;
          cal.targetStart = import_phaser.default.Math.Clamp(center - width * 0.5, 0.14, 0.86 - width);
          cal.targetEnd = import_phaser.default.Math.Clamp(center + width * 0.5, 0.14 + width, 0.86);
          if (cal.requireBandLock) {
            cal.requiredBand = (cal.requiredBand + 1 + Math.floor(Math.random() * 2)) % 3;
          }
        }
      } else {
        cal.misses += 1;
        this.fuel = Math.max(0, this.fuel - 20);
        this.damageFlashTimer = 0.28;
        this.speedResetTimer = 0.9;
        sfx.playWarningPing();
        this.cameras.main.shake(180, 6e-3);
        const msg = !bandOk ? `WRONG BAND! Align to ${BAND_LABELS[cal.requiredBand]}` : "OUT OF PHASE! -20% Fuel";
        this.spawnFloatingText(this.playerX + 30, this.playerY - 36, msg, "#fb7185");
        this.hud.showToast(msg, "warn");
        if (this.fuel <= 0 || cal.misses >= cal.maxMisses) {
          this.triggerMissionPenalty(
            !bandOk ? `Carrier band mismatch caused too much signal static at ${m.name}.` : `Photon fuel depleted after ${cal.misses} missed phase locks at ${m.name}.`
          );
        }
      }
      this.hud.update(this.getSnapshot());
    }
    completeCurrentMilestone() {
      const m = MILESTONES[this.milestoneIndex];
      if (!m) return;
      this.calibration.active = false;
      const isFinal = this.milestoneIndex >= MILESTONES.length - 1;
      if (!this.saveData.unlockedMilestones.includes(m.id)) {
        this.saveData.unlockedMilestones.push(m.id);
      }
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.bestCompletedCount = Math.max(
        this.saveData.bestCompletedCount,
        this.milestoneIndex + 1
      );
      this.hud.setUnlockedMilestones(this.saveData.unlockedMilestones);
      void saveVoyageProgress(this.saveData);
      const earned = Math.max(150, this.legScore);
      this.phase = "dossier";
      this.hud.showDossier(m, earned, isFinal);
      this.hud.update(this.getSnapshot());
    }
    continueAfterDossier() {
      sfx.playPulseBoost();
      if (this.milestoneIndex >= MILESTONES.length - 1) {
        this.phase = "victory";
        this.hud.showVictoryModal(
          this.score,
          this.saveData.highScore,
          this.saveData.unlockedMilestones.length
        );
        this.hud.update(this.getSnapshot());
        return;
      }
      this.milestoneIndex += 1;
      this.legDistanceTraveled = 0;
      this.legScore = 0;
      this.fuel = Math.min(100, this.fuel + 25);
      this.prepareNextTargetPlanet();
      this.phase = "transit";
      this.hud.update(this.getSnapshot());
    }
    triggerMissionPenalty(reason) {
      const m = MILESTONES[this.milestoneIndex] ?? MILESTONES[1];
      const lost = this.legScore;
      this.score = Math.max(0, this.score - lost);
      this.legScore = 0;
      this.lives = Math.max(1, this.lives - 1);
      this.calibration.active = false;
      this.phase = "retry";
      sfx.playHazardHit();
      this.hud.showRetryModal(m, lost, reason);
      this.hud.update(this.getSnapshot());
    }
    retryCurrentMilestone() {
      sfx.playUiClick();
      this.fuel = 100;
      this.speedFactor = 1;
      this.speedResetTimer = 0;
      this.lives = 3;
      this.enterCalibration();
    }
    jumpToMilestone(index) {
      const clamped = import_phaser.default.Math.Clamp(index, 1, MILESTONES.length - 1);
      this.clearDynamicEntities();
      this.sunSprite.setVisible(false);
      this.milestoneIndex = clamped;
      this.legDistanceTraveled = 0;
      this.legScore = 0;
      this.fuel = 100;
      this.prepareNextTargetPlanet();
      this.enterCalibration();
    }
    setExternalPause(paused) {
      this.pausedExternal = paused;
    }
    // --- Main Frame Loop & Deterministic Step ---
    update(_time, deltaMs) {
      this.pollHardwareGamepad();
      if (this.pausedExternal || this.pausedByArchive) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (!pad) return;
      const up = (pad.buttons[12]?.pressed ?? false) || (pad.axes[1] ?? 0) < -0.5;
      const down = (pad.buttons[13]?.pressed ?? false) || (pad.axes[1] ?? 0) > 0.5;
      const aBtn = pad.buttons[0]?.pressed ?? false;
      if (up && !this.gpPrevUp) this.shiftBand(-1);
      if (down && !this.gpPrevDown) this.shiftBand(1);
      if (aBtn && !this.gpPrevA) this.handleSpaceOrEnter();
      this.gpPrevUp = up;
      this.gpPrevDown = down;
      this.gpPrevA = aBtn;
    }
    stepSimulation(dt) {
      const baseScroll = this.phase === "title" ? 90 : this.phase === "transit" ? 290 * this.speedFactor : this.phase === "calibrating" ? 45 : 25;
      this.scrollDistance += baseScroll * dt;
      this.bgSpace.tilePositionX += baseScroll * 0.14 * dt;
      this.bgNebula.tilePositionX += baseScroll * 0.34 * dt;
      const targetY = this.getBandY(this.currentBand);
      const dy = targetY - this.playerY;
      this.playerY += dy * Math.min(1, dt * 14);
      this.photonSprite.setPosition(this.playerX, this.playerY);
      this.photonSprite.setRotation(import_phaser.default.Math.Clamp(dy * 4e-3, -0.25, 0.25));
      if (this.damageFlashTimer > 0) {
        this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
        if (this.damageFlashTimer > 0) {
          this.photonSprite.setTint(16731501).setTintMode(import_phaser.default.TintModes.FILL);
        } else {
          this.photonSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      this.trailDots.push({
        x: this.playerX - 24,
        y: this.playerY + (Math.random() - 0.5) * 6,
        age: 0,
        maxAge: this.boostTimer > 0 ? 0.55 : 0.42,
        boost: this.boostTimer > 0
      });
      for (let i = this.trailDots.length - 1; i >= 0; i--) {
        const dot = this.trailDots[i];
        dot.age += dt;
        dot.x -= Math.max(120, baseScroll * 1.15) * dt;
        if (dot.age >= dot.maxAge) {
          this.trailDots.splice(i, 1);
        }
      }
      if (this.trailDots.length > 48) {
        this.trailDots.splice(0, this.trailDots.length - 48);
      }
      if (this.phase === "transit") {
        if (this.boostTimer > 0) {
          this.boostTimer = Math.max(0, this.boostTimer - dt);
        }
        if (this.speedResetTimer > 0) {
          this.speedResetTimer = Math.max(0, this.speedResetTimer - dt);
          this.speedFactor = import_phaser.default.Math.Linear(0.32, 1, 1 - this.speedResetTimer / 1.8);
        } else {
          this.speedFactor = this.boostTimer > 0 ? 1.55 : 1;
        }
        const m = MILESTONES[this.milestoneIndex] ?? MILESTONES[1];
        const stepDist = 175 * this.speedFactor * dt;
        this.legDistanceTraveled += stepDist;
        if (this.sunSprite.visible) {
          this.sunSprite.x -= stepDist * 1.3;
          if (this.sunSprite.x < -220) {
            this.sunSprite.setVisible(false);
          }
        }
        this.fuel = Math.min(100, this.fuel + 1.8 * dt);
        const legProgress = import_phaser.default.Math.Clamp(this.legDistanceTraveled / m.legDistance, 0, 1);
        if (legProgress > 0.78) {
          const t = (legProgress - 0.78) / 0.22;
          const endX = this.viewW > this.viewH ? this.viewW * 0.76 : this.viewW * 0.72;
          this.targetPlanetSprite.setPosition(
            import_phaser.default.Math.Linear(this.viewW + 220, endX, t),
            this.railCenterY
          );
        }
        if (legProgress < 0.82) {
          this.spawnTimerPacket -= dt;
          if (this.spawnTimerPacket <= 0) {
            this.spawnDataPacket();
            this.spawnTimerPacket = 1.15 + Math.random() * 0.65;
          }
          if (this.milestoneIndex >= 2) {
            this.spawnTimerHazard -= dt;
            if (this.spawnTimerHazard <= 0) {
              if (!this.seenConcepts.has("solar_weather")) {
                this.triggerConceptPopup("solar_weather", "transit");
                this.spawnTimerHazard = 1.4;
                return;
              }
              this.spawnSolarHazard();
              const pace = Math.max(1.25, 2.5 - this.milestoneIndex * 0.12);
              this.spawnTimerHazard = pace + Math.random() * 0.7;
            }
          }
        }
        this.updatePacketsAndHazards(dt, stepDist);
        if (legProgress >= 1) {
          this.enterCalibration();
        }
      }
      if (this.phase === "calibrating" && this.calibration.active) {
        const m = MILESTONES[this.calibration.milestoneIndex] ?? MILESTONES[1];
        this.calibration.needlePos += this.calibration.needleDir * m.needleSpeed * dt;
        if (this.calibration.needlePos >= 1) {
          this.calibration.needlePos = 1;
          this.calibration.needleDir = -1;
        } else if (this.calibration.needlePos <= 0) {
          this.calibration.needlePos = 0;
          this.calibration.needleDir = 1;
        }
        const baseSnr = Math.max(5.5, 21 - this.milestoneIndex * 1.4);
        const bandMatch = !this.calibration.requireBandLock || this.currentBand === this.calibration.requiredBand;
        this.calibration.snrDb = (bandMatch ? baseSnr : baseSnr * 0.42) + Math.sin(this.scrollDistance * 0.08) * 0.4;
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.text.y += ft.vy * dt;
        ft.text.setAlpha(Math.max(0, ft.life / 0.9));
        if (ft.life <= 0) {
          ft.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
      if (this.bloomFlashTimer > 0) {
        this.bloomFlashTimer = Math.max(0, this.bloomFlashTimer - dt);
      }
      this.drawMilestoneRail();
      this.drawPhotonTrail();
      this.drawTargetPlanetRing();
      this.drawBloomBurst();
      this.hud.update(this.getSnapshot());
    }
    spawnDataPacket() {
      const band = Math.floor(Math.random() * 3);
      const x = this.viewW + 50;
      const y = this.getBandY(band);
      const container = this.add.container(x, y).setDepth(8);
      const outer = this.add.circle(0, 0, 15, 16498468, 0.24);
      const core = this.add.polygon(0, 0, [0, -10, 10, 0, 0, 10, -10, 0], 16638023, 1);
      const inner = this.add.circle(0, 0, 4, 16777215, 0.95);
      container.add([outer, core, inner]);
      this.packets.push({ gfx: container, band, x, y, collected: false });
    }
    spawnSolarHazard() {
      const band = Math.floor(Math.random() * 3);
      const x = this.viewW + 70;
      const y = this.getBandY(band);
      const warnLine = this.add.rectangle(this.viewW * 0.5, y, this.viewW, 24, 16007006, 0.14).setDepth(3);
      const sprite = this.add.image(x, y, "solar_hazard").setScale(0.26).setDepth(9);
      sfx.playWarningPing();
      this.hazards.push({ sprite, warnLine, band, x, y, hit: false });
    }
    updatePacketsAndHazards(dt, stepDist) {
      const moveSpeed = Math.max(190, stepDist * 1.95 / Math.max(1e-3, dt));
      for (let i = this.packets.length - 1; i >= 0; i--) {
        const p = this.packets[i];
        p.x -= moveSpeed * dt;
        p.y = this.getBandY(p.band);
        p.gfx.setPosition(p.x, p.y);
        p.gfx.rotation += 2.2 * dt;
        if (!p.collected && Math.abs(p.x - this.playerX) < 38 && Math.abs(p.y - this.playerY) < 34) {
          p.collected = true;
          this.score += 50;
          this.legScore += 50;
          this.fuel = Math.min(100, this.fuel + 14);
          sfx.playCollectPacket();
          this.spawnFloatingText(p.x, p.y - 22, "+50 DATA", "#fde047");
          p.gfx.destroy();
          this.packets.splice(i, 1);
          continue;
        }
        if (p.x < -60) {
          p.gfx.destroy();
          this.packets.splice(i, 1);
        }
      }
      for (let i = this.hazards.length - 1; i >= 0; i--) {
        const h = this.hazards[i];
        h.x -= moveSpeed * 1.12 * dt;
        h.y = this.getBandY(h.band);
        h.sprite.setPosition(h.x, h.y);
        h.sprite.rotation -= 3.8 * dt;
        h.warnLine.setPosition(this.viewW * 0.5, h.y);
        h.warnLine.setAlpha(h.x > this.playerX ? 0.16 : 0.04);
        if (!h.hit && Math.abs(h.x - this.playerX) < 40 && Math.abs(h.y - this.playerY) < 34) {
          h.hit = true;
          this.fuel = Math.max(8, this.fuel - 22);
          this.speedResetTimer = 1.8;
          this.boostTimer = 0;
          this.damageFlashTimer = 0.32;
          sfx.playHazardHit();
          this.cameras.main.shake(220, 8e-3);
          this.spawnFloatingText(this.playerX + 18, this.playerY - 30, "SPEED RESET! -22% FUEL", "#fb7185");
          this.hud.showToast("Solar Plasma Interference! Fuel drained & speed reset.", "warn");
          h.sprite.destroy();
          h.warnLine.destroy();
          this.hazards.splice(i, 1);
          continue;
        }
        if (h.x < -80) {
          h.sprite.destroy();
          h.warnLine.destroy();
          this.hazards.splice(i, 1);
        }
      }
    }
    clearDynamicEntities() {
      for (const p of this.packets) p.gfx.destroy();
      for (const h of this.hazards) {
        h.sprite.destroy();
        h.warnLine.destroy();
      }
      this.packets = [];
      this.hazards = [];
    }
    spawnFloatingText(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#020617",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(18);
      this.floatingTexts.push({ text, vy: -42, life: 0.9 });
    }
    drawMilestoneRail() {
      const g = this.railGraphics;
      g.clear();
      for (let b = 0; b < 3; b++) {
        const y = this.getBandY(b);
        const isPlayerBand = b === this.currentBand;
        const isReqBand = this.phase === "calibrating" && this.calibration.requireBandLock && b === this.calibration.requiredBand;
        if (isReqBand) {
          g.fillStyle(2278750, 0.12);
          g.fillRect(0, y - 22, this.viewW, 44);
        } else if (isPlayerBand) {
          g.fillStyle(3718648, 0.08);
          g.fillRect(0, y - 18, this.viewW, 36);
        }
        const color = isReqBand ? 4906624 : isPlayerBand ? 3718648 : 3359061;
        const alpha = isReqBand ? 0.85 : isPlayerBand ? 0.65 : 0.45;
        g.lineStyle(isPlayerBand || isReqBand ? 2 : 1, color, alpha);
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(this.viewW, y);
        g.strokePath();
      }
      const tickSpacing = 90;
      const offset = this.scrollDistance % tickSpacing;
      g.lineStyle(1, 3718648, 0.28);
      for (let x = this.viewW - offset; x >= 0; x -= tickSpacing) {
        g.beginPath();
        g.moveTo(x, this.railCenterY - this.laneSpacing - 16);
        g.lineTo(x, this.railCenterY - this.laneSpacing - 8);
        g.moveTo(x, this.railCenterY + this.laneSpacing + 8);
        g.lineTo(x, this.railCenterY + this.laneSpacing + 16);
        g.strokePath();
      }
    }
    drawPhotonTrail() {
      const g = this.trailGraphics;
      g.clear();
      for (const dot of this.trailDots) {
        const t = 1 - dot.age / dot.maxAge;
        const radius = (dot.boost ? 13 : 9) * t;
        g.fillStyle(dot.boost ? 16638023 : 3718648, 0.22 * t);
        g.fillCircle(dot.x, dot.y, radius * 1.7);
        g.fillStyle(14742270, 0.65 * t);
        g.fillCircle(dot.x, dot.y, radius * 0.7);
      }
      if (this.phase === "calibrating" && this.targetPlanetSprite.visible) {
        const bandOk = !this.calibration.requireBandLock || this.currentBand === this.calibration.requiredBand;
        g.lineStyle(bandOk ? 3 : 1.5, bandOk ? 3718648 : 16007006, bandOk ? 0.55 : 0.35);
        g.beginPath();
        g.moveTo(this.playerX + 30, this.playerY);
        g.lineTo(this.targetPlanetSprite.x, this.targetPlanetSprite.y);
        g.strokePath();
      }
    }
    drawTargetPlanetRing() {
      const g = this.targetPlanetRing;
      g.clear();
      if (!this.targetPlanetSprite.visible || this.targetPlanetSprite.x > this.viewW + 100) return;
      const r = Math.max(46, this.targetPlanetSprite.displayWidth * 0.58);
      const cx = this.targetPlanetSprite.x;
      const cy = this.targetPlanetSprite.y;
      const pulse = 1 + Math.sin(this.scrollDistance * 0.05) * 0.04;
      g.lineStyle(2, 3718648, this.phase === "calibrating" ? 0.85 : 0.45);
      g.strokeCircle(cx, cy, r * pulse);
      if (this.phase === "calibrating") {
        g.lineStyle(1.5, 16638023, 0.65);
        g.strokeCircle(cx, cy, r * 1.18);
      }
    }
    drawBloomBurst() {
      const g = this.bloomGraphics;
      g.clear();
      if (this.bloomFlashTimer <= 0) return;
      const progress = 1 - this.bloomFlashTimer / 0.65;
      const maxR = Math.max(this.viewW, this.viewH) * 0.55;
      const r = 30 + maxR * progress;
      const alpha = Math.max(0, 1 - progress);
      g.fillStyle(16707722, alpha * 0.25);
      g.fillCircle(this.bloomOrigin.x, this.bloomOrigin.y, r * 0.6);
      g.lineStyle(10 * alpha + 2, 3718648, alpha * 0.9);
      g.strokeCircle(this.bloomOrigin.x, this.bloomOrigin.y, r);
      g.lineStyle(5 * alpha + 1, 16638023, alpha * 0.95);
      g.strokeCircle(this.bloomOrigin.x, this.bloomOrigin.y, r * 0.78);
    }
    getSnapshot() {
      const prevM = MILESTONES[Math.max(0, this.milestoneIndex - 1)] ?? MILESTONES[0];
      const currM = MILESTONES[this.milestoneIndex] ?? MILESTONES[0];
      const legProgress = this.milestoneIndex === 0 ? 0 : this.phase === "calibrating" || this.phase === "dossier" || this.phase === "victory" ? 1 : import_phaser.default.Math.Clamp(this.legDistanceTraveled / Math.max(1, currM.legDistance), 0, 1);
      const prevMin = prevM.lightTimeMinutes;
      const currMin = currM.lightTimeMinutes;
      const interpMin = this.milestoneIndex === 0 ? 0 : import_phaser.default.Math.Linear(prevMin, currMin, legProgress);
      const prevAu = parseFloat(prevM.auDistance) || 0;
      const currAu = parseFloat(currM.auDistance) || 0;
      const interpAu = this.milestoneIndex === 0 ? 0 : import_phaser.default.Math.Linear(prevAu, currAu, legProgress);
      let screen = "playing";
      if (this.phase === "title") screen = "title";
      else if (this.phase === "retry") screen = "gameover";
      else if (this.phase === "victory") screen = "victory";
      return {
        screen,
        phase: this.phase,
        score: this.score,
        legScore: this.legScore,
        highScore: Math.max(this.saveData.highScore, this.score),
        lives: this.lives,
        fuel: this.fuel,
        speedFactor: this.speedFactor,
        milestoneIndex: this.milestoneIndex,
        milestoneName: currM.name,
        legProgress,
        currentLightTimeMin: interpMin,
        currentAu: interpAu,
        dsnUnlocked: this.milestoneIndex >= 5,
        snrDb: this.calibration.snrDb,
        player: {
          x: Math.round(this.playerX),
          y: Math.round(this.playerY),
          band: this.currentBand,
          boosting: this.boostTimer > 0
        },
        calibration: { ...this.calibration },
        unlockedCount: this.saveData.unlockedMilestones.length,
        totalMilestones: MILESTONES.length
      };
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
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
    } catch {
    }
    void sfx.init();
    const voyageScene = new VoyageScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#040814",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          const canvas = g.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (ev) => {
              ev.preventDefault();
            });
          }
        }
      },
      scene: [voyageScene]
    });
    window.game = {
      get state() {
        return voyageScene.getSnapshot();
      },
      sim(seconds) {
        voyageScene.sim(seconds);
      },
      pause() {
        voyageScene.setExternalPause(true);
      },
      resume() {
        voyageScene.setExternalPause(false);
      },
      start() {
        voyageScene.startNewVoyage();
      },
      triggerAction() {
        voyageScene.triggerPrimaryAction();
      },
      setBand(band) {
        voyageScene.setBand(band);
      },
      jumpToMilestone(index) {
        voyageScene.jumpToMilestone(index);
      }
    };
    void game;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVBaTEhtWi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvVm95YWdlU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvbWlsZXN0b25lcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvc2Z4LnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVm95YWdlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Wb3lhZ2VTY2VuZSc7XG5pbXBvcnQgeyBzZnggfSBmcm9tICcuL3N5c3RlbXMvc2Z4JztcbmltcG9ydCB7IENhcnJpZXJCYW5kIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuOiBzdHJpbmcpID0+IHVua25vd24gfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwgeyBfcmVuZGVyT3B0aW9uczogeyB3cmFwRnJhbWU6IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bjogKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikgPT4gdm9pZDtcbiAgICAgICAgZnJhbWU/OiB7XG4gICAgICAgICAgdTA6IG51bWJlcjtcbiAgICAgICAgICB2MDogbnVtYmVyO1xuICAgICAgICAgIHUxOiBudW1iZXI7XG4gICAgICAgICAgdjE6IG51bWJlcjtcbiAgICAgICAgICBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM6IG51bWJlcjsgd3JhcFQ6IG51bWJlciB9IH07XG4gICAgICAgIH07XG4gICAgICAgIHV2TWF0cml4OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gICAgICB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAoY3R4LCBnbywgZWwpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBDaGFrcmEgUGV0Y2ggZm9udCBpcyByZWFkeSBiZWZvcmUgY2FudmFzIHRleHQgZHJhd3NcbiAgdHJ5IHtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGNsZWFubHkgaWYgZm9udHMgQVBJIHVuYXZhaWxhYmxlXG4gIH1cblxuICAvLyBTdGFydCBsb2FkaW5nIGRlZXAtc3BhY2UgYW1iaWVudCBtdXNpYyBpbiBwYXJhbGxlbFxuICB2b2lkIHNmeC5pbml0KCk7XG5cbiAgY29uc3Qgdm95YWdlU2NlbmUgPSBuZXcgVm95YWdlU2NlbmUoKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA0MDgxNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZykgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZyk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGcuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW3ZveWFnZVNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcgJiBwbGF5dGVzdCBoYW5kbGVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHZveWFnZVNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICB2b3lhZ2VTY2VuZS5zaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHZveWFnZVNjZW5lLnNldEV4dGVybmFsUGF1c2UodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICB2b3lhZ2VTY2VuZS5zZXRFeHRlcm5hbFBhdXNlKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0KCkge1xuICAgICAgdm95YWdlU2NlbmUuc3RhcnROZXdWb3lhZ2UoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJBY3Rpb24oKSB7XG4gICAgICB2b3lhZ2VTY2VuZS50cmlnZ2VyUHJpbWFyeUFjdGlvbigpO1xuICAgIH0sXG4gICAgc2V0QmFuZChiYW5kOiBDYXJyaWVyQmFuZCkge1xuICAgICAgdm95YWdlU2NlbmUuc2V0QmFuZChiYW5kKTtcbiAgICB9LFxuICAgIGp1bXBUb01pbGVzdG9uZShpbmRleDogbnVtYmVyKSB7XG4gICAgICB2b3lhZ2VTY2VuZS5qdW1wVG9NaWxlc3RvbmUoaW5kZXgpO1xuICAgIH0sXG4gIH07XG5cbiAgdm9pZCBnYW1lO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCQU5EX0xBQkVMUywgQ09OQ0VQVF9QT1BVUFMsIE1JTEVTVE9ORVMgfSBmcm9tICcuLi9kYXRhL21pbGVzdG9uZXMnO1xuaW1wb3J0IHsgc2Z4IH0gZnJvbSAnLi4vc3lzdGVtcy9zZngnO1xuaW1wb3J0IHsgbG9hZFZveWFnZVNhdmUsIHNhdmVWb3lhZ2VQcm9ncmVzcyB9IGZyb20gJy4uL3N5c3RlbXMvc3RvcmFnZSc7XG5pbXBvcnQge1xuICBDYWxpYnJhdGlvblN0YXRlLFxuICBDYXJyaWVyQmFuZCxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBlcnNpc3RlbnRTYXZlLFxuICBWb3lhZ2VQaGFzZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4uL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5pbnRlcmZhY2UgRGF0YVBhY2tldE9iaiB7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmFuZDogQ2FycmllckJhbmQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBjb2xsZWN0ZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBIYXphcmRPYmoge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgd2FybkxpbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGJhbmQ6IENhcnJpZXJCYW5kO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgaGl0OiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgVHJhaWxEb3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xuICBib29zdDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFZveWFnZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBodWQhOiBIdWRDb250cm9sbGVyO1xuICBwcml2YXRlIHNhdmVEYXRhOiBQZXJzaXN0ZW50U2F2ZSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogMCxcbiAgICB1bmxvY2tlZE1pbGVzdG9uZXM6IFsnc3VuJ10sXG4gICAgYmVzdENvbXBsZXRlZENvdW50OiAwLFxuICB9O1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZ1NwYWNlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYmdOZWJ1bGEhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSByYWlsR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhaWxHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBibG9vbUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhbmRMYWJlbHNUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgc3VuU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBob3RvblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0YXJnZXRQbGFuZXRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGFyZ2V0UGxhbmV0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0YXJnZXRQbGFuZXRSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIER5bmFtaWMgZW50aXRpZXNcbiAgcHJpdmF0ZSBwYWNrZXRzOiBEYXRhUGFja2V0T2JqW10gPSBbXTtcbiAgcHJpdmF0ZSBoYXphcmRzOiBIYXphcmRPYmpbXSA9IFtdO1xuICBwcml2YXRlIHRyYWlsRG90czogVHJhaWxEb3RbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nVGV4dHM6IEFycmF5PHtcbiAgICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICB2eTogbnVtYmVyO1xuICAgIGxpZmU6IG51bWJlcjtcbiAgfT4gPSBbXTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgcmFpbENlbnRlclkgPSAzNjA7XG4gIHByaXZhdGUgbGFuZVNwYWNpbmcgPSA5NjtcbiAgcHJpdmF0ZSBwbGF5ZXJYID0gMjIwO1xuXG4gIC8vIFNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBwaGFzZTogVm95YWdlUGhhc2UgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZEJ5QXJjaGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZEV4dGVybmFsID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxlZ1Njb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgZnVlbCA9IDEwMDtcbiAgcHJpdmF0ZSBzcGVlZEZhY3RvciA9IDEuMDtcbiAgcHJpdmF0ZSBib29zdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzcGVlZFJlc2V0VGltZXIgPSAwO1xuICBwcml2YXRlIGRhbWFnZUZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIGJsb29tRmxhc2hUaW1lciA9IDA7XG4gIHByaXZhdGUgYmxvb21PcmlnaW4gPSB7IHg6IDY0MCwgeTogMzYwIH07XG4gIHByaXZhdGUgc2Nyb2xsRGlzdGFuY2UgPSAwO1xuXG4gIHByaXZhdGUgbWlsZXN0b25lSW5kZXggPSAwOyAvLyAwID0gU3VuLCAxID0gTWVyY3VyeSAuLi4gMTAgPSBWb3lhZ2VyIDFcbiAgcHJpdmF0ZSBsZWdEaXN0YW5jZVRyYXZlbGVkID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50QmFuZDogQ2FycmllckJhbmQgPSAxO1xuICBwcml2YXRlIHBsYXllclkgPSAzNjA7XG4gIHByaXZhdGUgc3Bhd25UaW1lclBhY2tldCA9IDA7XG4gIHByaXZhdGUgc3Bhd25UaW1lckhhemFyZCA9IDA7XG5cbiAgcHJpdmF0ZSBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBjb25jZXB0UmV0dXJuUGhhc2U6IFZveWFnZVBoYXNlID0gJ3RyYW5zaXQnO1xuXG4gIHByaXZhdGUgY2FsaWJyYXRpb246IENhbGlicmF0aW9uU3RhdGUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICBtaWxlc3RvbmVJbmRleDogMSxcbiAgICBuZWVkbGVQb3M6IDAuMSxcbiAgICBuZWVkbGVEaXI6IDEsXG4gICAgdGFyZ2V0U3RhcnQ6IDAuMzYsXG4gICAgdGFyZ2V0RW5kOiAwLjY0LFxuICAgIHJlcXVpcmVkQmFuZDogMSxcbiAgICByZXF1aXJlQmFuZExvY2s6IGZhbHNlLFxuICAgIGhpdHNDb21wbGV0ZWQ6IDAsXG4gICAgaGl0c1JlcXVpcmVkOiAxLFxuICAgIG1pc3NlczogMCxcbiAgICBtYXhNaXNzZXM6IDMsXG4gICAgc25yRGI6IDE4LjQsXG4gIH07XG5cbiAgLy8gR2FtZXBhZCBlZGdlLWRldGVjdGlvbiBzdGF0ZVxuICBwcml2YXRlIGdwUHJldlVwID0gZmFsc2U7XG4gIHByaXZhdGUgZ3BQcmV2RG93biA9IGZhbHNlO1xuICBwcml2YXRlIGdwUHJldkEgPSBmYWxzZTtcblxuICAvLyBCb3VuZCByZXNpemUgbGlzdGVuZXIgcmVmZXJlbmNlIGZvciBjbGVhbiBzaHV0ZG93blxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdWb3lhZ2VTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlZXBfc3BhY2VfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2RlZXBfc3BhY2VfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCduZWJ1bGFfbWlkJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9uZWJ1bGFfbWlkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGhvdG9uX3Byb2JlJywgJ2Fzc2V0cy9zcHJpdGVzL3Bob3Rvbl9wcm9iZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvbGFyX2hhemFyZCcsICdhc3NldHMvc3ByaXRlcy9zb2xhcl9oYXphcmQucG5nJyk7XG4gICAgZm9yIChjb25zdCBtIG9mIE1JTEVTVE9ORVMpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZShtLnNwcml0ZUtleSwgbS5zcHJpdGVQYXRoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gZmxhZ3MgY2xlYW5seSBvbiBzaW5nbGV0b24gc2NlbmUgcmV1c2VcbiAgICB0aGlzLnBoYXNlID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZEJ5QXJjaGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkRXh0ZXJuYWwgPSBmYWxzZTtcbiAgICB0aGlzLnBhY2tldHMgPSBbXTtcbiAgICB0aGlzLmhhemFyZHMgPSBbXTtcbiAgICB0aGlzLnRyYWlsRG90cyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cyA9IFtdO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG5cbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMudmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuXG4gICAgLy8gMS4gUGFyYWxsYXggU3BhY2UgQmFja2Ryb3BzXG4gICAgdGhpcy5iZ1NwYWNlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gsICdkZWVwX3NwYWNlX2JnJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmJnTmVidWxhID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gsICduZWJ1bGFfbWlkJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRBbHBoYSgwLjY4KVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgLy8gMi4gTWlsZXN0b25lIFJhaWwgR3JhcGhpY3NcbiAgICB0aGlzLnJhaWxHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy50cmFpbEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLnRhcmdldFBsYW5ldFJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuYmxvb21HcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gQmFuZCBMYWJlbHMgb24gbGVmdCBlZGdlIG9mIHJhaWxcbiAgICB0aGlzLmJhbmRMYWJlbHNUZXh0ID0gQkFORF9MQUJFTFMubWFwKChsYWJlbCkgPT5cbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDIwLCAwLCBsYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAuc2V0QWxwaGEoMC43NSlcbiAgICAgICAgLnNldERlcHRoKDMpXG4gICAgKTtcblxuICAgIC8vIDMuIERlcGFydHVyZSBTdW4gb24gbGVmdFxuICAgIHRoaXMuc3VuU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgtNDAsIHRoaXMucmFpbENlbnRlclksICdzdW4nKVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0U2NhbGUoMC44NSk7XG5cbiAgICAvLyA0LiBUYXJnZXQgUGxhbmV0IFNwcml0ZSAoc2xpZGVzIGluIG9uIG1pbGVzdG9uZSBhcHByb2FjaClcbiAgICB0aGlzLnRhcmdldFBsYW5ldFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy52aWV3VyArIDI2MCwgdGhpcy5yYWlsQ2VudGVyWSwgJ21lcmN1cnknKVxuICAgICAgLnNldERlcHRoKDYpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnRhcmdldFBsYW5ldExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMudmlld1cgKyAyNjAsIHRoaXMucmFpbENlbnRlclksICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICAgIHN0cm9rZTogJyMwMjA2MTcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gNS4gUGxheWVyIFBob3RvbiBOYXZpZ2F0b3JcbiAgICB0aGlzLnBob3RvblNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy5wbGF5ZXJYLCB0aGlzLnJhaWxDZW50ZXJZLCAncGhvdG9uX3Byb2JlJylcbiAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgIC5zZXRTY2FsZSgwLjM2KTtcblxuICAgIC8vIDYuIEluaXRpYWxpemUgSFVEIENvbnRyb2xsZXJcbiAgICB0aGlzLmh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0TmV3Vm95YWdlKCksXG4gICAgICBvblR1dG9yaWFsQ29tcGxldGU6ICgpID0+IHRoaXMuZmluaXNoVHV0b3JpYWwoKSxcbiAgICAgIG9uRGlzbWlzc0NvbmNlcHQ6ICgpID0+IHRoaXMuZGlzbWlzc0NvbmNlcHRQb3B1cCgpLFxuICAgICAgb25Db250aW51ZUZyb21Eb3NzaWVyOiAoKSA9PiB0aGlzLmNvbnRpbnVlQWZ0ZXJEb3NzaWVyKCksXG4gICAgICBvblJldHJ5TWlsZXN0b25lOiAoKSA9PiB0aGlzLnJldHJ5Q3VycmVudE1pbGVzdG9uZSgpLFxuICAgICAgb25SZXN0YXJ0Vm95YWdlOiAoKSA9PiB0aGlzLnN0YXJ0TmV3Vm95YWdlKCksXG4gICAgICBvbkFjdGlvbkJ1dHRvbjogKCkgPT4gdGhpcy50cmlnZ2VyUHJpbWFyeUFjdGlvbigpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBzZngudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25TZWxlY3RCYW5kOiAoYikgPT4gdGhpcy5zZXRCYW5kKGIpLFxuICAgICAgb25QYXVzZUZvckFyY2hpdmU6IChwYXVzZWQpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWRCeUFyY2hpdmUgPSBwYXVzZWQ7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMuaHVkLnNldE11dGVkVmlzdWFsKHNmeC5pc011dGVkKCkpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseVxuICAgIHZvaWQgbG9hZFZveWFnZVNhdmUoKS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHNhdmVkO1xuICAgICAgdGhpcy5odWQuc2V0VW5sb2NrZWRNaWxlc3RvbmVzKHNhdmVkLnVubG9ja2VkTWlsZXN0b25lcyk7XG4gICAgfSk7XG5cbiAgICAvLyA3LiBMYXlvdXQgJiBSZXNpemUgTGlzdGVuZXJcbiAgICB0aGlzLmFwcGx5TGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA4LiBJbnB1dCBCaW5kaW5ncyAoS2V5Ym9hcmQgKyBEaXJlY3QgVG91Y2gvUG9pbnRlcilcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcblxuICAgIC8vIFVwZGF0ZSBpbml0aWFsIEhVRCBzdGF0ZVxuICAgIHRoaXMuaHVkLnVwZGF0ZSh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoa2IpIHtcbiAgICAgIGtiLm9uKCdrZXlkb3duLVVQJywgKCkgPT4gdGhpcy5zaGlmdEJhbmQoLTEpKTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLVcnLCAoKSA9PiB0aGlzLnNoaWZ0QmFuZCgtMSkpO1xuICAgICAga2Iub24oJ2tleWRvd24tRE9XTicsICgpID0+IHRoaXMuc2hpZnRCYW5kKDEpKTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLVMnLCAoKSA9PiB0aGlzLnNoaWZ0QmFuZCgxKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuaGFuZGxlU3BhY2VPckVudGVyKCkpO1xuICAgICAga2Iub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLmhhbmRsZVNwYWNlT3JFbnRlcigpKTtcbiAgICB9XG5cbiAgICAvLyBEaXJlY3QgdG91Y2gvbW91c2UgbGFuZSBzdGVlcmluZyBvbiBjYW52YXNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3RyYW5zaXQnICYmIHRoaXMucGhhc2UgIT09ICdjYWxpYnJhdGluZycpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnBhdXNlZEJ5QXJjaGl2ZSkgcmV0dXJuO1xuXG4gICAgICAvLyBNYXAgWSB0byBjbG9zZXN0IGZyZXF1ZW5jeSBiYW5kICgwLCAxLCBvciAyKVxuICAgICAgY29uc3QgcmVsWSA9IHBvaW50ZXIueSAtIHRoaXMucmFpbENlbnRlclk7XG4gICAgICBsZXQgdGFyZ2V0QmFuZDogQ2FycmllckJhbmQgPSAxO1xuICAgICAgaWYgKHJlbFkgPCAtdGhpcy5sYW5lU3BhY2luZyAqIDAuNDUpIHtcbiAgICAgICAgdGFyZ2V0QmFuZCA9IDA7XG4gICAgICB9IGVsc2UgaWYgKHJlbFkgPiB0aGlzLmxhbmVTcGFjaW5nICogMC40NSkge1xuICAgICAgICB0YXJnZXRCYW5kID0gMjtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2V0QmFuZCh0YXJnZXRCYW5kKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3BhY2VPckVudGVyKCk6IHZvaWQge1xuICAgIHNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3Vm95YWdlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChcbiAgICAgIHRoaXMucGhhc2UgPT09ICd0dXRvcmlhbCcgfHxcbiAgICAgIHRoaXMucGhhc2UgPT09ICdjb25jZXB0X3BvcHVwJyB8fFxuICAgICAgdGhpcy5waGFzZSA9PT0gJ2Rvc3NpZXInIHx8XG4gICAgICB0aGlzLnBoYXNlID09PSAncmV0cnknIHx8XG4gICAgICB0aGlzLnBoYXNlID09PSAndmljdG9yeSdcbiAgICApIHtcbiAgICAgIHRoaXMuaHVkLmFkdmFuY2VBY3RpdmVNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnRyaWdnZXJQcmltYXJ5QWN0aW9uKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDMyMCwgaCk7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdGhpcy52aWV3SCA+IHRoaXMudmlld1c7XG4gICAgdGhpcy5yYWlsQ2VudGVyWSA9IGlzUG9ydHJhaXQgPyB0aGlzLnZpZXdIICogMC41IDogdGhpcy52aWV3SCAqIDAuNTI7XG4gICAgdGhpcy5sYW5lU3BhY2luZyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld0ggKiAwLjEzNSwgNTgsIDEwOCk7XG4gICAgdGhpcy5wbGF5ZXJYID0gaXNQb3J0cmFpdFxuICAgICAgPyBNYXRoLm1heCg3NiwgdGhpcy52aWV3VyAqIDAuMjIpXG4gICAgICA6IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld1cgKiAwLjIyLCAxMzAsIDI3MCk7XG5cbiAgICAvLyBSZXNpemUgdGlsZVNwcml0ZXMgdG8gZmlsbCB2aWV3cG9ydCBjbGVhbmx5XG4gICAgdGhpcy5iZ1NwYWNlLnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgY29uc3QgYmdTY2FsZVkgPSBNYXRoLm1heCgxLCB0aGlzLnZpZXdIIC8gMTAyNCk7XG4gICAgdGhpcy5iZ1NwYWNlLnNldFRpbGVTY2FsZShiZ1NjYWxlWSwgYmdTY2FsZVkpO1xuXG4gICAgdGhpcy5iZ05lYnVsYS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIGNvbnN0IG5lYlNjYWxlWSA9IE1hdGgubWF4KDAuODUsIHRoaXMudmlld0ggLyAxMDI0KTtcbiAgICB0aGlzLmJnTmVidWxhLnNldFRpbGVTY2FsZShuZWJTY2FsZVksIG5lYlNjYWxlWSk7XG5cbiAgICAvLyBTY2FsZSBwaG90b24gcHJvYmUgcHJvcG9ydGlvbmFsbHlcbiAgICBjb25zdCBwcm9iZVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odGhpcy52aWV3VywgdGhpcy52aWV3SCkgLyAxNTAwLCAwLjI2LCAwLjQyKTtcbiAgICB0aGlzLnBob3RvblNwcml0ZS5zZXRTY2FsZShwcm9iZVNjYWxlKTtcbiAgICB0aGlzLnBob3RvblNwcml0ZS54ID0gdGhpcy5wbGF5ZXJYO1xuXG4gICAgLy8gUG9zaXRpb24gYmFuZCBsYWJlbHNcbiAgICB0aGlzLmJhbmRMYWJlbHNUZXh0LmZvckVhY2goKHR4dCwgaWR4KSA9PiB7XG4gICAgICB0eHQuc2V0UG9zaXRpb24oaXNQb3J0cmFpdCA/IDEwIDogMjIsIHRoaXMuZ2V0QmFuZFkoaWR4IGFzIENhcnJpZXJCYW5kKSk7XG4gICAgICB0eHQuc2V0Rm9udFNpemUoaXNQb3J0cmFpdCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBsYXllclkgPSB0aGlzLmdldEJhbmRZKHRoaXMuY3VycmVudEJhbmQpO1xuICAgIHRoaXMucGhvdG9uU3ByaXRlLnkgPSB0aGlzLnBsYXllclk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJyB8fCB0aGlzLm1pbGVzdG9uZUluZGV4ID09PSAwKSB7XG4gICAgICB0aGlzLnN1blNwcml0ZS5zZXRQb3NpdGlvbihpc1BvcnRyYWl0ID8gLTMwIDogMjAsIHRoaXMucmFpbENlbnRlclkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0QmFuZFkoYmFuZDogQ2FycmllckJhbmQpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnJhaWxDZW50ZXJZICsgKGJhbmQgLSAxKSAqIHRoaXMubGFuZVNwYWNpbmc7XG4gIH1cblxuICAvLyAtLS0gUHVibGljIEFQSSBmb3Igd2luZG93LmdhbWUgJiBIVUQgLS0tXG5cbiAgcHVibGljIHN0YXJ0TmV3Vm95YWdlKCk6IHZvaWQge1xuICAgIHNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNmeC5wbGF5VWlDbGljaygpO1xuXG4gICAgdGhpcy5jbGVhckR5bmFtaWNFbnRpdGllcygpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGVnU2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuZnVlbCA9IDEwMDtcbiAgICB0aGlzLnNwZWVkRmFjdG9yID0gMS4wO1xuICAgIHRoaXMuYm9vc3RUaW1lciA9IDA7XG4gICAgdGhpcy5zcGVlZFJlc2V0VGltZXIgPSAwO1xuICAgIHRoaXMubWlsZXN0b25lSW5kZXggPSAwO1xuICAgIHRoaXMubGVnRGlzdGFuY2VUcmF2ZWxlZCA9IDA7XG4gICAgdGhpcy5jdXJyZW50QmFuZCA9IDE7XG4gICAgdGhpcy5wbGF5ZXJZID0gdGhpcy5nZXRCYW5kWSgxKTtcbiAgICB0aGlzLnBob3RvblNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSk7XG4gICAgdGhpcy5waG90b25TcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgdGhpcy50YXJnZXRQbGFuZXRTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50YXJnZXRQbGFuZXRMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1blNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKDIwLCB0aGlzLnJhaWxDZW50ZXJZKTtcblxuICAgIC8vIFN0YXJ0IGludGVyYWN0aXZlIG9uYm9hcmRpbmcgdHV0b3JpYWwgYXQgU3VuIERlcGFydHVyZVxuICAgIHRoaXMucGhhc2UgPSAndHV0b3JpYWwnO1xuICAgIHRoaXMuaHVkLnNob3dUdXRvcmlhbCgwKTtcbiAgICB0aGlzLmh1ZC51cGRhdGUodGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgc2Z4LnBsYXlQdWxzZUJvb3N0KCk7XG4gICAgdGhpcy5taWxlc3RvbmVJbmRleCA9IDE7IC8vIEhlYWQgdG93YXJkIE1lcmN1cnkgKDMuMiBtaW4pXG4gICAgdGhpcy5sZWdEaXN0YW5jZVRyYXZlbGVkID0gMDtcbiAgICB0aGlzLmxlZ1Njb3JlID0gMDtcbiAgICB0aGlzLnByZXBhcmVOZXh0VGFyZ2V0UGxhbmV0KCk7XG5cbiAgICAvLyBTaG93IGF1dG9tYXRpYyBMaWdodC1UaW1lICYgQVUgY29uY2VwdCBwb3AtdXAgb25jZVxuICAgIGlmICghdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCdsaWdodF90aW1lX2ludHJvJykpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cCgnbGlnaHRfdGltZV9pbnRybycsICd0cmFuc2l0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGhhc2UgPSAndHJhbnNpdCc7XG4gICAgfVxuICAgIHRoaXMuaHVkLnVwZGF0ZSh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdFBvcHVwKGlkOiBzdHJpbmcsIHJldHVyblBoYXNlOiBWb3lhZ2VQaGFzZSk6IHZvaWQge1xuICAgIGNvbnN0IGRhdGEgPSBDT05DRVBUX1BPUFVQU1tpZF07XG4gICAgaWYgKCFkYXRhKSB7XG4gICAgICB0aGlzLnBoYXNlID0gcmV0dXJuUGhhc2U7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgdGhpcy5jb25jZXB0UmV0dXJuUGhhc2UgPSByZXR1cm5QaGFzZTtcbiAgICB0aGlzLnBoYXNlID0gJ2NvbmNlcHRfcG9wdXAnO1xuICAgIHRoaXMuaHVkLnNob3dDb25jZXB0UG9wdXAoZGF0YSk7XG4gICAgdGhpcy5odWQudXBkYXRlKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NDb25jZXB0UG9wdXAoKTogdm9pZCB7XG4gICAgc2Z4LnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5waGFzZSA9IHRoaXMuY29uY2VwdFJldHVyblBoYXNlO1xuICAgIHRoaXMuaHVkLnVwZGF0ZSh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHNldEJhbmQoYmFuZDogQ2FycmllckJhbmQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jdXJyZW50QmFuZCA9PT0gYmFuZCkgcmV0dXJuO1xuICAgIHRoaXMuY3VycmVudEJhbmQgPSBiYW5kO1xuICAgIHNmeC5wbGF5QmFuZFN3aXRjaChiYW5kKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hpZnRCYW5kKGRlbHRhOiAtMSB8IDEpOiB2b2lkIHtcbiAgICBzZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3RyYW5zaXQnICYmIHRoaXMucGhhc2UgIT09ICdjYWxpYnJhdGluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5wYXVzZWRCeUFyY2hpdmUpIHJldHVybjtcbiAgICBjb25zdCBuZXh0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jdXJyZW50QmFuZCArIGRlbHRhLCAwLCAyKSBhcyBDYXJyaWVyQmFuZDtcbiAgICB0aGlzLnNldEJhbmQobmV4dCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclByaW1hcnlBY3Rpb24oKTogdm9pZCB7XG4gICAgc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMucGF1c2VkQnlBcmNoaXZlKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RyYW5zaXQnKSB7XG4gICAgICAvLyBQaG90b24gUHVsc2UgQm9vc3RcbiAgICAgIGlmICh0aGlzLmZ1ZWwgPj0gOCkge1xuICAgICAgICB0aGlzLmZ1ZWwgPSBNYXRoLm1heCgwLCB0aGlzLmZ1ZWwgLSA2KTtcbiAgICAgICAgdGhpcy5ib29zdFRpbWVyID0gMC43NTtcbiAgICAgICAgdGhpcy5zcGVlZFJlc2V0VGltZXIgPSAwO1xuICAgICAgICBzZngucGxheVB1bHNlQm9vc3QoKTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnBsYXllclggKyAyNCwgdGhpcy5wbGF5ZXJZIC0gMjgsICdQVUxTRSBCT09TVCEnLCAnIzM4YmRmOCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2Z4LnBsYXlXYXJuaW5nUGluZygpO1xuICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ0xvdyBQaG90b24gRnVlbCBcdTIwMTQgY29sbGVjdCBnb2xkIERhdGEgUGFja2V0cyEnLCAnd2FybicpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2NhbGlicmF0aW5nJykge1xuICAgICAgdGhpcy5hdHRlbXB0Q2FsaWJyYXRpb25TeW5jKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVwYXJlTmV4dFRhcmdldFBsYW5ldCgpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gTUlMRVNUT05FU1t0aGlzLm1pbGVzdG9uZUluZGV4XTtcbiAgICBpZiAoIW0pIHJldHVybjtcbiAgICB0aGlzLnRhcmdldFBsYW5ldFNwcml0ZS5zZXRUZXh0dXJlKG0uc3ByaXRlS2V5KTtcbiAgICBjb25zdCBzY2FsZUJhc2UgPSBNYXRoLm1pbih0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKSAvIDcyMDtcbiAgICB0aGlzLnRhcmdldFBsYW5ldFNwcml0ZS5zZXRTY2FsZShtLmRpc3BsYXlTY2FsZSAqIFBoYXNlci5NYXRoLkNsYW1wKHNjYWxlQmFzZSwgMC42NSwgMS4wNSkpO1xuICAgIHRoaXMudGFyZ2V0UGxhbmV0U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKyAyNDAsIHRoaXMucmFpbENlbnRlclkpO1xuICAgIHRoaXMudGFyZ2V0UGxhbmV0U3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLnRhcmdldFBsYW5ldExhYmVsLnNldFRleHQoYCR7bS5uYW1lfVxcbiR7bS5saWdodFRpbWVMYWJlbH0gXHUyMDIyICR7bS5hdURpc3RhbmNlfWApO1xuICAgIHRoaXMudGFyZ2V0UGxhbmV0TGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zcGF3blRpbWVyUGFja2V0ID0gMC42O1xuICAgIHRoaXMuc3Bhd25UaW1lckhhemFyZCA9IDEuNjtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJDYWxpYnJhdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gTUlMRVNUT05FU1t0aGlzLm1pbGVzdG9uZUluZGV4XTtcbiAgICBpZiAoIW0pIHJldHVybjtcblxuICAgIC8vIENsZWFyIHRyYW5zaXQgY2x1dHRlciBjbGVhbmx5XG4gICAgdGhpcy5jbGVhckR5bmFtaWNFbnRpdGllcygpO1xuXG4gICAgY29uc3Qgd2lkdGggPSBtLnRhcmdldFdpZHRoO1xuICAgIGNvbnN0IGNlbnRlciA9IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4zO1xuICAgIGNvbnN0IHJlcUJhbmQgPSBtLnJlcXVpcmVCYW5kTG9jayA/ICgoTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMykpIGFzIENhcnJpZXJCYW5kKSA6IDE7XG5cbiAgICB0aGlzLmNhbGlicmF0aW9uID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgbWlsZXN0b25lSW5kZXg6IHRoaXMubWlsZXN0b25lSW5kZXgsXG4gICAgICBuZWVkbGVQb3M6IDAuMDUsXG4gICAgICBuZWVkbGVEaXI6IDEsXG4gICAgICB0YXJnZXRTdGFydDogUGhhc2VyLk1hdGguQ2xhbXAoY2VudGVyIC0gd2lkdGggKiAwLjUsIDAuMTQsIDAuODYgLSB3aWR0aCksXG4gICAgICB0YXJnZXRFbmQ6IFBoYXNlci5NYXRoLkNsYW1wKGNlbnRlciArIHdpZHRoICogMC41LCAwLjE0ICsgd2lkdGgsIDAuODYpLFxuICAgICAgcmVxdWlyZWRCYW5kOiByZXFCYW5kLFxuICAgICAgcmVxdWlyZUJhbmRMb2NrOiBtLnJlcXVpcmVCYW5kTG9jayxcbiAgICAgIGhpdHNDb21wbGV0ZWQ6IDAsXG4gICAgICBoaXRzUmVxdWlyZWQ6IG0uc3luY0hpdHNSZXF1aXJlZCxcbiAgICAgIG1pc3NlczogMCxcbiAgICAgIG1heE1pc3NlczogMyxcbiAgICAgIHNuckRiOiBNYXRoLm1heCg0LjUsIDIyIC0gdGhpcy5taWxlc3RvbmVJbmRleCAqIDEuNiksXG4gICAgfTtcblxuICAgIC8vIFBvc2l0aW9uIHBsYW5ldCBwcm9taW5lbnRseSBvbiByaWdodFxuICAgIGNvbnN0IHRhcmdldFggPSB0aGlzLnZpZXdXID4gdGhpcy52aWV3SCA/IHRoaXMudmlld1cgKiAwLjc2IDogdGhpcy52aWV3VyAqIDAuNzI7XG4gICAgdGhpcy50YXJnZXRQbGFuZXRTcHJpdGUuc2V0UG9zaXRpb24odGFyZ2V0WCwgdGhpcy5yYWlsQ2VudGVyWSk7XG4gICAgdGhpcy50YXJnZXRQbGFuZXRMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHRhcmdldFgsIHRoaXMucmFpbENlbnRlclkgKyB0aGlzLnRhcmdldFBsYW5ldFNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC41MiArIDgpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIC8vIEF1dG9tYXRpYyBjb25jZXB0IHBvcC11cHMgb24gZmlyc3QgY2FsaWJyYXRpb24gKE1lcmN1cnkpIGFuZCBEU04gdW5sb2NrIChKdXBpdGVyKVxuICAgIGlmICh0aGlzLm1pbGVzdG9uZUluZGV4ID09PSAxICYmICF0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ2ZpcnN0X2NhbGlicmF0aW9uJykpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cCgnZmlyc3RfY2FsaWJyYXRpb24nLCAnY2FsaWJyYXRpbmcnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMubWlsZXN0b25lSW5kZXggPT09IDUgJiYgIXRoaXMuc2VlbkNvbmNlcHRzLmhhcygnZHNuX3VwZ3JhZGUnKSkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdFBvcHVwKCdkc25fdXBncmFkZScsICdjYWxpYnJhdGluZycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGhhc2UgPSAnY2FsaWJyYXRpbmcnO1xuICAgIHRoaXMuaHVkLnVwZGF0ZSh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0Q2FsaWJyYXRpb25TeW5jKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbCA9IHRoaXMuY2FsaWJyYXRpb247XG4gICAgY29uc3QgbSA9IE1JTEVTVE9ORVNbY2FsLm1pbGVzdG9uZUluZGV4XTtcbiAgICBpZiAoIW0pIHJldHVybjtcblxuICAgIGNvbnN0IGluV2luZG93ID0gY2FsLm5lZWRsZVBvcyA+PSBjYWwudGFyZ2V0U3RhcnQgJiYgY2FsLm5lZWRsZVBvcyA8PSBjYWwudGFyZ2V0RW5kO1xuICAgIGNvbnN0IGJhbmRPayA9ICFjYWwucmVxdWlyZUJhbmRMb2NrIHx8IHRoaXMuY3VycmVudEJhbmQgPT09IGNhbC5yZXF1aXJlZEJhbmQ7XG5cbiAgICBpZiAoaW5XaW5kb3cgJiYgYmFuZE9rKSB7XG4gICAgICBjYWwuaGl0c0NvbXBsZXRlZCArPSAxO1xuICAgICAgY29uc3QgYm9udXMgPSAxNTAgKyBjYWwubWlsZXN0b25lSW5kZXggKiAzMDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLmxlZ1Njb3JlICs9IGJvbnVzO1xuICAgICAgdGhpcy5mdWVsID0gTWF0aC5taW4oMTAwLCB0aGlzLmZ1ZWwgKyAxMik7XG5cbiAgICAgIC8vIFZpc3VhbCBiZWFtIGZsYXNoIHRvd2FyZCBwbGFuZXRcbiAgICAgIHRoaXMuYmxvb21PcmlnaW4gPSB7IHg6IHRoaXMudGFyZ2V0UGxhbmV0U3ByaXRlLngsIHk6IHRoaXMudGFyZ2V0UGxhbmV0U3ByaXRlLnkgfTtcbiAgICAgIHRoaXMuYmxvb21GbGFzaFRpbWVyID0gMC42NTtcblxuICAgICAgaWYgKGNhbC5oaXRzQ29tcGxldGVkID49IGNhbC5oaXRzUmVxdWlyZWQpIHtcbiAgICAgICAgLy8gTWlsZXN0b25lIFJlbGF5IFN5bmMgQ29tcGxldGUhXG4gICAgICAgIHNmeC5wbGF5TWlsZXN0b25lQ29tcGxldGUoKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMzIwLCAxMjAsIDIzNSwgMjU1LCBmYWxzZSk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgdGhpcy50YXJnZXRQbGFuZXRTcHJpdGUueCxcbiAgICAgICAgICB0aGlzLnRhcmdldFBsYW5ldFNwcml0ZS55IC0gNTAsXG4gICAgICAgICAgJ1JFTEFZIFNZTkNFRCEnLFxuICAgICAgICAgICcjZmRlMDQ3J1xuICAgICAgICApO1xuICAgICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudE1pbGVzdG9uZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2Z4LnBsYXlTeW5jSGl0KGNhbC5oaXRzQ29tcGxldGVkKTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICB0aGlzLnBsYXllclggKyA0MCxcbiAgICAgICAgICB0aGlzLnBsYXllclkgLSAzNixcbiAgICAgICAgICBgUEhBU0UgTE9DSyAke2NhbC5oaXRzQ29tcGxldGVkfS8ke2NhbC5oaXRzUmVxdWlyZWR9YCxcbiAgICAgICAgICAnIzRhZGU4MCdcbiAgICAgICAgKTtcbiAgICAgICAgLy8gU2hpZnQgdGFyZ2V0IHdpbmRvdyAmIHJlcXVpcmVkIGJhbmQgZm9yIG5leHQgcHVsc2VcbiAgICAgICAgY29uc3Qgd2lkdGggPSBtLnRhcmdldFdpZHRoO1xuICAgICAgICBjb25zdCBjZW50ZXIgPSAwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuNDQ7XG4gICAgICAgIGNhbC50YXJnZXRTdGFydCA9IFBoYXNlci5NYXRoLkNsYW1wKGNlbnRlciAtIHdpZHRoICogMC41LCAwLjE0LCAwLjg2IC0gd2lkdGgpO1xuICAgICAgICBjYWwudGFyZ2V0RW5kID0gUGhhc2VyLk1hdGguQ2xhbXAoY2VudGVyICsgd2lkdGggKiAwLjUsIDAuMTQgKyB3aWR0aCwgMC44Nik7XG4gICAgICAgIGlmIChjYWwucmVxdWlyZUJhbmRMb2NrKSB7XG4gICAgICAgICAgY2FsLnJlcXVpcmVkQmFuZCA9ICgoY2FsLnJlcXVpcmVkQmFuZCArIDEgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAyKSkgJSAzKSBhcyBDYXJyaWVyQmFuZDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBNaXNzZWQgc3luYyAtPiBFbmVyZ3kgZHJhaW4gKyB3YXJuaW5nIHBpbmcgKyBwb3RlbnRpYWwgbWlzc2lvbiBwZW5hbHR5XG4gICAgICBjYWwubWlzc2VzICs9IDE7XG4gICAgICB0aGlzLmZ1ZWwgPSBNYXRoLm1heCgwLCB0aGlzLmZ1ZWwgLSAyMCk7XG4gICAgICB0aGlzLmRhbWFnZUZsYXNoVGltZXIgPSAwLjI4O1xuICAgICAgdGhpcy5zcGVlZFJlc2V0VGltZXIgPSAwLjk7XG4gICAgICBzZngucGxheVdhcm5pbmdQaW5nKCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA2KTtcblxuICAgICAgY29uc3QgbXNnID0gIWJhbmRPa1xuICAgICAgICA/IGBXUk9ORyBCQU5EISBBbGlnbiB0byAke0JBTkRfTEFCRUxTW2NhbC5yZXF1aXJlZEJhbmRdfWBcbiAgICAgICAgOiAnT1VUIE9GIFBIQVNFISAtMjAlIEZ1ZWwnO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnBsYXllclggKyAzMCwgdGhpcy5wbGF5ZXJZIC0gMzYsIG1zZywgJyNmYjcxODUnKTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChtc2csICd3YXJuJyk7XG5cbiAgICAgIGlmICh0aGlzLmZ1ZWwgPD0gMCB8fCBjYWwubWlzc2VzID49IGNhbC5tYXhNaXNzZXMpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyTWlzc2lvblBlbmFsdHkoXG4gICAgICAgICAgIWJhbmRPa1xuICAgICAgICAgICAgPyBgQ2FycmllciBiYW5kIG1pc21hdGNoIGNhdXNlZCB0b28gbXVjaCBzaWduYWwgc3RhdGljIGF0ICR7bS5uYW1lfS5gXG4gICAgICAgICAgICA6IGBQaG90b24gZnVlbCBkZXBsZXRlZCBhZnRlciAke2NhbC5taXNzZXN9IG1pc3NlZCBwaGFzZSBsb2NrcyBhdCAke20ubmFtZX0uYFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmh1ZC51cGRhdGUodGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDdXJyZW50TWlsZXN0b25lKCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSBNSUxFU1RPTkVTW3RoaXMubWlsZXN0b25lSW5kZXhdO1xuICAgIGlmICghbSkgcmV0dXJuO1xuXG4gICAgdGhpcy5jYWxpYnJhdGlvbi5hY3RpdmUgPSBmYWxzZTtcbiAgICBjb25zdCBpc0ZpbmFsID0gdGhpcy5taWxlc3RvbmVJbmRleCA+PSBNSUxFU1RPTkVTLmxlbmd0aCAtIDE7XG5cbiAgICAvLyBQZXJzaXN0IHVubG9ja2VkIGRvc3NpZXIgJiBoaWdoIHNjb3JlXG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnVubG9ja2VkTWlsZXN0b25lcy5pbmNsdWRlcyhtLmlkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZE1pbGVzdG9uZXMucHVzaChtLmlkKTtcbiAgICB9XG4gICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0Q29tcGxldGVkQ291bnQgPSBNYXRoLm1heChcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdENvbXBsZXRlZENvdW50LFxuICAgICAgdGhpcy5taWxlc3RvbmVJbmRleCArIDFcbiAgICApO1xuICAgIHRoaXMuaHVkLnNldFVubG9ja2VkTWlsZXN0b25lcyh0aGlzLnNhdmVEYXRhLnVubG9ja2VkTWlsZXN0b25lcyk7XG4gICAgdm9pZCBzYXZlVm95YWdlUHJvZ3Jlc3ModGhpcy5zYXZlRGF0YSk7XG5cbiAgICBjb25zdCBlYXJuZWQgPSBNYXRoLm1heCgxNTAsIHRoaXMubGVnU2NvcmUpO1xuICAgIHRoaXMucGhhc2UgPSAnZG9zc2llcic7XG4gICAgdGhpcy5odWQuc2hvd0Rvc3NpZXIobSwgZWFybmVkLCBpc0ZpbmFsKTtcbiAgICB0aGlzLmh1ZC51cGRhdGUodGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgY29udGludWVBZnRlckRvc3NpZXIoKTogdm9pZCB7XG4gICAgc2Z4LnBsYXlQdWxzZUJvb3N0KCk7XG4gICAgaWYgKHRoaXMubWlsZXN0b25lSW5kZXggPj0gTUlMRVNUT05FUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5odWQuc2hvd1ZpY3RvcnlNb2RhbChcbiAgICAgICAgdGhpcy5zY29yZSxcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsXG4gICAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRNaWxlc3RvbmVzLmxlbmd0aFxuICAgICAgKTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZSh0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMubWlsZXN0b25lSW5kZXggKz0gMTtcbiAgICB0aGlzLmxlZ0Rpc3RhbmNlVHJhdmVsZWQgPSAwO1xuICAgIHRoaXMubGVnU2NvcmUgPSAwO1xuICAgIHRoaXMuZnVlbCA9IE1hdGgubWluKDEwMCwgdGhpcy5mdWVsICsgMjUpO1xuICAgIHRoaXMucHJlcGFyZU5leHRUYXJnZXRQbGFuZXQoKTtcbiAgICB0aGlzLnBoYXNlID0gJ3RyYW5zaXQnO1xuICAgIHRoaXMuaHVkLnVwZGF0ZSh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTWlzc2lvblBlbmFsdHkocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gTUlMRVNUT05FU1t0aGlzLm1pbGVzdG9uZUluZGV4XSA/PyBNSUxFU1RPTkVTWzFdO1xuICAgIGNvbnN0IGxvc3QgPSB0aGlzLmxlZ1Njb3JlO1xuICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gbG9zdCk7XG4gICAgdGhpcy5sZWdTY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDEsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLmNhbGlicmF0aW9uLmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucGhhc2UgPSAncmV0cnknO1xuICAgIHNmeC5wbGF5SGF6YXJkSGl0KCk7XG4gICAgdGhpcy5odWQuc2hvd1JldHJ5TW9kYWwobSwgbG9zdCwgcmVhc29uKTtcbiAgICB0aGlzLmh1ZC51cGRhdGUodGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0cnlDdXJyZW50TWlsZXN0b25lKCk6IHZvaWQge1xuICAgIHNmeC5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuZnVlbCA9IDEwMDtcbiAgICB0aGlzLnNwZWVkRmFjdG9yID0gMS4wO1xuICAgIHRoaXMuc3BlZWRSZXNldFRpbWVyID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmVudGVyQ2FsaWJyYXRpb24oKTtcbiAgfVxuXG4gIHB1YmxpYyBqdW1wVG9NaWxlc3RvbmUoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBQaGFzZXIuTWF0aC5DbGFtcChpbmRleCwgMSwgTUlMRVNUT05FUy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLmNsZWFyRHluYW1pY0VudGl0aWVzKCk7XG4gICAgdGhpcy5zdW5TcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5taWxlc3RvbmVJbmRleCA9IGNsYW1wZWQ7XG4gICAgdGhpcy5sZWdEaXN0YW5jZVRyYXZlbGVkID0gMDtcbiAgICB0aGlzLmxlZ1Njb3JlID0gMDtcbiAgICB0aGlzLmZ1ZWwgPSAxMDA7XG4gICAgdGhpcy5wcmVwYXJlTmV4dFRhcmdldFBsYW5ldCgpO1xuICAgIHRoaXMuZW50ZXJDYWxpYnJhdGlvbigpO1xuICB9XG5cbiAgcHVibGljIHNldEV4dGVybmFsUGF1c2UocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWRFeHRlcm5hbCA9IHBhdXNlZDtcbiAgfVxuXG4gIC8vIC0tLSBNYWluIEZyYW1lIExvb3AgJiBEZXRlcm1pbmlzdGljIFN0ZXAgLS0tXG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoKTtcbiAgICBpZiAodGhpcy5wYXVzZWRFeHRlcm5hbCB8fCB0aGlzLnBhdXNlZEJ5QXJjaGl2ZSkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGFNcyAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gQXJyYXkuZnJvbShwYWRzKS5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdXAgPSAocGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkID8/IGZhbHNlKSB8fCAocGFkLmF4ZXNbMV0gPz8gMCkgPCAtMC41O1xuICAgIGNvbnN0IGRvd24gPSAocGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkID8/IGZhbHNlKSB8fCAocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjU7XG4gICAgY29uc3QgYUJ0biA9IHBhZC5idXR0b25zWzBdPy5wcmVzc2VkID8/IGZhbHNlO1xuXG4gICAgaWYgKHVwICYmICF0aGlzLmdwUHJldlVwKSB0aGlzLnNoaWZ0QmFuZCgtMSk7XG4gICAgaWYgKGRvd24gJiYgIXRoaXMuZ3BQcmV2RG93bikgdGhpcy5zaGlmdEJhbmQoMSk7XG4gICAgaWYgKGFCdG4gJiYgIXRoaXMuZ3BQcmV2QSkgdGhpcy5oYW5kbGVTcGFjZU9yRW50ZXIoKTtcblxuICAgIHRoaXMuZ3BQcmV2VXAgPSB1cDtcbiAgICB0aGlzLmdwUHJldkRvd24gPSBkb3duO1xuICAgIHRoaXMuZ3BQcmV2QSA9IGFCdG47XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBCYWNrZ3JvdW5kIHBhcmFsbGF4ICYgaWRsZSBjcnVpc2UgbW90aW9uIGV2ZW4gb24gdGl0bGUgc2NyZWVuXG4gICAgY29uc3QgYmFzZVNjcm9sbCA9XG4gICAgICB0aGlzLnBoYXNlID09PSAndGl0bGUnXG4gICAgICAgID8gOTBcbiAgICAgICAgOiB0aGlzLnBoYXNlID09PSAndHJhbnNpdCdcbiAgICAgICAgICA/IDI5MCAqIHRoaXMuc3BlZWRGYWN0b3JcbiAgICAgICAgICA6IHRoaXMucGhhc2UgPT09ICdjYWxpYnJhdGluZydcbiAgICAgICAgICAgID8gNDVcbiAgICAgICAgICAgIDogMjU7XG5cbiAgICB0aGlzLnNjcm9sbERpc3RhbmNlICs9IGJhc2VTY3JvbGwgKiBkdDtcbiAgICB0aGlzLmJnU3BhY2UudGlsZVBvc2l0aW9uWCArPSBiYXNlU2Nyb2xsICogMC4xNCAqIGR0O1xuICAgIHRoaXMuYmdOZWJ1bGEudGlsZVBvc2l0aW9uWCArPSBiYXNlU2Nyb2xsICogMC4zNCAqIGR0O1xuXG4gICAgLy8gMi4gU21vb3RoIHBsYXllciBiYW5kIGdsaWRlICYgdGlsdFxuICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLmdldEJhbmRZKHRoaXMuY3VycmVudEJhbmQpO1xuICAgIGNvbnN0IGR5ID0gdGFyZ2V0WSAtIHRoaXMucGxheWVyWTtcbiAgICB0aGlzLnBsYXllclkgKz0gZHkgKiBNYXRoLm1pbigxLCBkdCAqIDE0KTtcbiAgICB0aGlzLnBob3RvblNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSk7XG4gICAgdGhpcy5waG90b25TcHJpdGUuc2V0Um90YXRpb24oUGhhc2VyLk1hdGguQ2xhbXAoZHkgKiAwLjAwNCwgLTAuMjUsIDAuMjUpKTtcblxuICAgIC8vIERhbWFnZSB0aW50IGZsYXNoIChQaGFzZXIgNCBGSUxMIHRpbnQgbW9kZSlcbiAgICBpZiAodGhpcy5kYW1hZ2VGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5kYW1hZ2VGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5kYW1hZ2VGbGFzaFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuZGFtYWdlRmxhc2hUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5waG90b25TcHJpdGUuc2V0VGludCgweGZmNGQ2ZCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGhvdG9uU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFBob3RvbiBQdWxzZSBUcmFpbFxuICAgIHRoaXMudHJhaWxEb3RzLnB1c2goe1xuICAgICAgeDogdGhpcy5wbGF5ZXJYIC0gMjQsXG4gICAgICB5OiB0aGlzLnBsYXllclkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgYWdlOiAwLFxuICAgICAgbWF4QWdlOiB0aGlzLmJvb3N0VGltZXIgPiAwID8gMC41NSA6IDAuNDIsXG4gICAgICBib29zdDogdGhpcy5ib29zdFRpbWVyID4gMCxcbiAgICB9KTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy50cmFpbERvdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMudHJhaWxEb3RzW2ldO1xuICAgICAgZG90LmFnZSArPSBkdDtcbiAgICAgIGRvdC54IC09IE1hdGgubWF4KDEyMCwgYmFzZVNjcm9sbCAqIDEuMTUpICogZHQ7XG4gICAgICBpZiAoZG90LmFnZSA+PSBkb3QubWF4QWdlKSB7XG4gICAgICAgIHRoaXMudHJhaWxEb3RzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMudHJhaWxEb3RzLmxlbmd0aCA+IDQ4KSB7XG4gICAgICB0aGlzLnRyYWlsRG90cy5zcGxpY2UoMCwgdGhpcy50cmFpbERvdHMubGVuZ3RoIC0gNDgpO1xuICAgIH1cblxuICAgIC8vIDQuIFRyYW5zaXQgR2FtZXBsYXkgTG9naWNcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RyYW5zaXQnKSB7XG4gICAgICBpZiAodGhpcy5ib29zdFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmJvb3N0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmJvb3N0VGltZXIgLSBkdCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zcGVlZFJlc2V0VGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuc3BlZWRSZXNldFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zcGVlZFJlc2V0VGltZXIgLSBkdCk7XG4gICAgICAgIHRoaXMuc3BlZWRGYWN0b3IgPSBQaGFzZXIuTWF0aC5MaW5lYXIoMC4zMiwgMS4wLCAxIC0gdGhpcy5zcGVlZFJlc2V0VGltZXIgLyAxLjgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zcGVlZEZhY3RvciA9IHRoaXMuYm9vc3RUaW1lciA+IDAgPyAxLjU1IDogMS4wO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBtID0gTUlMRVNUT05FU1t0aGlzLm1pbGVzdG9uZUluZGV4XSA/PyBNSUxFU1RPTkVTWzFdO1xuICAgICAgY29uc3Qgc3RlcERpc3QgPSAxNzUgKiB0aGlzLnNwZWVkRmFjdG9yICogZHQ7XG4gICAgICB0aGlzLmxlZ0Rpc3RhbmNlVHJhdmVsZWQgKz0gc3RlcERpc3Q7XG5cbiAgICAgIC8vIFNsaWRlIFN1biBvZmYgdG8gdGhlIGxlZnQgYWZ0ZXIgZGVwYXJ0dXJlXG4gICAgICBpZiAodGhpcy5zdW5TcHJpdGUudmlzaWJsZSkge1xuICAgICAgICB0aGlzLnN1blNwcml0ZS54IC09IHN0ZXBEaXN0ICogMS4zO1xuICAgICAgICBpZiAodGhpcy5zdW5TcHJpdGUueCA8IC0yMjApIHtcbiAgICAgICAgICB0aGlzLnN1blNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZW50bGUgcGFzc2l2ZSBmdWVsIHRyaWNrbGUgcmVjaGFyZ2Ugc28gcGxheWVyIG5ldmVyIGdldHMgc29mdC1sb2NrZWQgaW4gdHJhbnNpdFxuICAgICAgdGhpcy5mdWVsID0gTWF0aC5taW4oMTAwLCB0aGlzLmZ1ZWwgKyAxLjggKiBkdCk7XG5cbiAgICAgIGNvbnN0IGxlZ1Byb2dyZXNzID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5sZWdEaXN0YW5jZVRyYXZlbGVkIC8gbS5sZWdEaXN0YW5jZSwgMCwgMSk7XG5cbiAgICAgIC8vIFNsaWRlIGFwcHJvYWNoaW5nIHRhcmdldCBwbGFuZXQgaW50byB2aWV3IGR1cmluZyBmaW5hbCAyMiUgb2YgbGVnXG4gICAgICBpZiAobGVnUHJvZ3Jlc3MgPiAwLjc4KSB7XG4gICAgICAgIGNvbnN0IHQgPSAobGVnUHJvZ3Jlc3MgLSAwLjc4KSAvIDAuMjI7XG4gICAgICAgIGNvbnN0IGVuZFggPSB0aGlzLnZpZXdXID4gdGhpcy52aWV3SCA/IHRoaXMudmlld1cgKiAwLjc2IDogdGhpcy52aWV3VyAqIDAuNzI7XG4gICAgICAgIHRoaXMudGFyZ2V0UGxhbmV0U3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnZpZXdXICsgMjIwLCBlbmRYLCB0KSxcbiAgICAgICAgICB0aGlzLnJhaWxDZW50ZXJZXG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNwYXduIERhdGEgUGFja2V0cyAmIFNvbGFyIEhhemFyZHMgYmVmb3JlIHBsYW5ldCBhcnJpdmFsXG4gICAgICBpZiAobGVnUHJvZ3Jlc3MgPCAwLjgyKSB7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lclBhY2tldCAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuc3Bhd25UaW1lclBhY2tldCA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkRhdGFQYWNrZXQoKTtcbiAgICAgICAgICB0aGlzLnNwYXduVGltZXJQYWNrZXQgPSAxLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNjU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBJbnRyb2R1Y2UgU3BhY2UtV2VhdGhlciBTb2xhciBTdG9ybXMgc3RhcnRpbmcgZnJvbSBsZWcgMiAoVmVudXMgb253YXJkKVxuICAgICAgICBpZiAodGhpcy5taWxlc3RvbmVJbmRleCA+PSAyKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blRpbWVySGF6YXJkIC09IGR0O1xuICAgICAgICAgIGlmICh0aGlzLnNwYXduVGltZXJIYXphcmQgPD0gMCkge1xuICAgICAgICAgICAgaWYgKCF0aGlzLnNlZW5Db25jZXB0cy5oYXMoJ3NvbGFyX3dlYXRoZXInKSkge1xuICAgICAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0UG9wdXAoJ3NvbGFyX3dlYXRoZXInLCAndHJhbnNpdCcpO1xuICAgICAgICAgICAgICB0aGlzLnNwYXduVGltZXJIYXphcmQgPSAxLjQ7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMuc3Bhd25Tb2xhckhhemFyZCgpO1xuICAgICAgICAgICAgY29uc3QgcGFjZSA9IE1hdGgubWF4KDEuMjUsIDIuNSAtIHRoaXMubWlsZXN0b25lSW5kZXggKiAwLjEyKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25UaW1lckhhemFyZCA9IHBhY2UgKyBNYXRoLnJhbmRvbSgpICogMC43O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnVwZGF0ZVBhY2tldHNBbmRIYXphcmRzKGR0LCBzdGVwRGlzdCk7XG5cbiAgICAgIC8vIEFycml2YWwgYXQgbWlsZXN0b25lIVxuICAgICAgaWYgKGxlZ1Byb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5lbnRlckNhbGlicmF0aW9uKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQ2FsaWJyYXRpb24gT3NjaWxsb3Njb3BlIE5lZWRsZSBTd2VlcFxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2FsaWJyYXRpbmcnICYmIHRoaXMuY2FsaWJyYXRpb24uYWN0aXZlKSB7XG4gICAgICBjb25zdCBtID0gTUlMRVNUT05FU1t0aGlzLmNhbGlicmF0aW9uLm1pbGVzdG9uZUluZGV4XSA/PyBNSUxFU1RPTkVTWzFdO1xuICAgICAgdGhpcy5jYWxpYnJhdGlvbi5uZWVkbGVQb3MgKz0gdGhpcy5jYWxpYnJhdGlvbi5uZWVkbGVEaXIgKiBtLm5lZWRsZVNwZWVkICogZHQ7XG4gICAgICBpZiAodGhpcy5jYWxpYnJhdGlvbi5uZWVkbGVQb3MgPj0gMSkge1xuICAgICAgICB0aGlzLmNhbGlicmF0aW9uLm5lZWRsZVBvcyA9IDE7XG4gICAgICAgIHRoaXMuY2FsaWJyYXRpb24ubmVlZGxlRGlyID0gLTE7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY2FsaWJyYXRpb24ubmVlZGxlUG9zIDw9IDApIHtcbiAgICAgICAgdGhpcy5jYWxpYnJhdGlvbi5uZWVkbGVQb3MgPSAwO1xuICAgICAgICB0aGlzLmNhbGlicmF0aW9uLm5lZWRsZURpciA9IDE7XG4gICAgICB9XG4gICAgICAvLyBTdWJ0bGUgbGl2ZSBTTlIgc2hpbW1lciBiYXNlZCBvbiBiYW5kIGxvY2tcbiAgICAgIGNvbnN0IGJhc2VTbnIgPSBNYXRoLm1heCg1LjUsIDIxIC0gdGhpcy5taWxlc3RvbmVJbmRleCAqIDEuNCk7XG4gICAgICBjb25zdCBiYW5kTWF0Y2ggPVxuICAgICAgICAhdGhpcy5jYWxpYnJhdGlvbi5yZXF1aXJlQmFuZExvY2sgfHwgdGhpcy5jdXJyZW50QmFuZCA9PT0gdGhpcy5jYWxpYnJhdGlvbi5yZXF1aXJlZEJhbmQ7XG4gICAgICB0aGlzLmNhbGlicmF0aW9uLnNuckRiID1cbiAgICAgICAgKGJhbmRNYXRjaCA/IGJhc2VTbnIgOiBiYXNlU25yICogMC40MikgKyBNYXRoLnNpbih0aGlzLnNjcm9sbERpc3RhbmNlICogMC4wOCkgKiAwLjQ7XG4gICAgfVxuXG4gICAgLy8gNi4gRmxvYXRpbmcgY29tYmF0L3BpY2t1cCB0ZXh0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nVGV4dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZ0ID0gdGhpcy5mbG9hdGluZ1RleHRzW2ldO1xuICAgICAgZnQubGlmZSAtPSBkdDtcbiAgICAgIGZ0LnRleHQueSArPSBmdC52eSAqIGR0O1xuICAgICAgZnQudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCBmdC5saWZlIC8gMC45KSk7XG4gICAgICBpZiAoZnQubGlmZSA8PSAwKSB7XG4gICAgICAgIGZ0LnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDcuIEJ1cnN0IEJsb29tIEZsYXNoIFRpbWVyXG4gICAgaWYgKHRoaXMuYmxvb21GbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5ibG9vbUZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmJsb29tRmxhc2hUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyA4LiBSZWRyYXcgVmVjdG9yIE92ZXJsYXlzIChNaWxlc3RvbmUgUmFpbCwgUGhvdG9uIFRyYWlsLCBPcmJpdGFsIFJpbmcsIEJsb29tIEJ1cnN0KVxuICAgIHRoaXMuZHJhd01pbGVzdG9uZVJhaWwoKTtcbiAgICB0aGlzLmRyYXdQaG90b25UcmFpbCgpO1xuICAgIHRoaXMuZHJhd1RhcmdldFBsYW5ldFJpbmcoKTtcbiAgICB0aGlzLmRyYXdCbG9vbUJ1cnN0KCk7XG5cbiAgICAvLyA5LiBTeW5jIEhVRFxuICAgIHRoaXMuaHVkLnVwZGF0ZSh0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRhdGFQYWNrZXQoKTogdm9pZCB7XG4gICAgY29uc3QgYmFuZCA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDMpIGFzIENhcnJpZXJCYW5kO1xuICAgIGNvbnN0IHggPSB0aGlzLnZpZXdXICsgNTA7XG4gICAgY29uc3QgeSA9IHRoaXMuZ2V0QmFuZFkoYmFuZCk7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSkuc2V0RGVwdGgoOCk7XG4gICAgY29uc3Qgb3V0ZXIgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMTUsIDB4ZmJiZjI0LCAwLjI0KTtcbiAgICBjb25zdCBjb3JlID0gdGhpcy5hZGQucG9seWdvbigwLCAwLCBbMCwgLTEwLCAxMCwgMCwgMCwgMTAsIC0xMCwgMF0sIDB4ZmRlMDQ3LCAxKTtcbiAgICBjb25zdCBpbm5lciA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA0LCAweGZmZmZmZiwgMC45NSk7XG4gICAgY29udGFpbmVyLmFkZChbb3V0ZXIsIGNvcmUsIGlubmVyXSk7XG5cbiAgICB0aGlzLnBhY2tldHMucHVzaCh7IGdmeDogY29udGFpbmVyLCBiYW5kLCB4LCB5LCBjb2xsZWN0ZWQ6IGZhbHNlIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNvbGFySGF6YXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGJhbmQgPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAzKSBhcyBDYXJyaWVyQmFuZDtcbiAgICBjb25zdCB4ID0gdGhpcy52aWV3VyArIDcwO1xuICAgIGNvbnN0IHkgPSB0aGlzLmdldEJhbmRZKGJhbmQpO1xuXG4gICAgY29uc3Qgd2FybkxpbmUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh0aGlzLnZpZXdXICogMC41LCB5LCB0aGlzLnZpZXdXLCAyNCwgMHhmNDNmNWUsIDAuMTQpXG4gICAgICAuc2V0RGVwdGgoMyk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4LCB5LCAnc29sYXJfaGF6YXJkJylcbiAgICAgIC5zZXRTY2FsZSgwLjI2KVxuICAgICAgLnNldERlcHRoKDkpO1xuXG4gICAgc2Z4LnBsYXlXYXJuaW5nUGluZygpO1xuICAgIHRoaXMuaGF6YXJkcy5wdXNoKHsgc3ByaXRlLCB3YXJuTGluZSwgYmFuZCwgeCwgeSwgaGl0OiBmYWxzZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFja2V0c0FuZEhhemFyZHMoZHQ6IG51bWJlciwgc3RlcERpc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1vdmVTcGVlZCA9IE1hdGgubWF4KDE5MCwgc3RlcERpc3QgKiAxLjk1IC8gTWF0aC5tYXgoMC4wMDEsIGR0KSk7XG5cbiAgICAvLyBEYXRhIFBhY2tldHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYWNrZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYWNrZXRzW2ldO1xuICAgICAgcC54IC09IG1vdmVTcGVlZCAqIGR0O1xuICAgICAgcC55ID0gdGhpcy5nZXRCYW5kWShwLmJhbmQpO1xuICAgICAgcC5nZnguc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuICAgICAgcC5nZngucm90YXRpb24gKz0gMi4yICogZHQ7XG5cbiAgICAgIGlmIChcbiAgICAgICAgIXAuY29sbGVjdGVkICYmXG4gICAgICAgIE1hdGguYWJzKHAueCAtIHRoaXMucGxheWVyWCkgPCAzOCAmJlxuICAgICAgICBNYXRoLmFicyhwLnkgLSB0aGlzLnBsYXllclkpIDwgMzRcbiAgICAgICkge1xuICAgICAgICBwLmNvbGxlY3RlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICAgIHRoaXMubGVnU2NvcmUgKz0gNTA7XG4gICAgICAgIHRoaXMuZnVlbCA9IE1hdGgubWluKDEwMCwgdGhpcy5mdWVsICsgMTQpO1xuICAgICAgICBzZngucGxheUNvbGxlY3RQYWNrZXQoKTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwLngsIHAueSAtIDIyLCAnKzUwIERBVEEnLCAnI2ZkZTA0NycpO1xuICAgICAgICBwLmdmeC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucGFja2V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAocC54IDwgLTYwKSB7XG4gICAgICAgIHAuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wYWNrZXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTb2xhciBXZWF0aGVyIEhhemFyZHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5oYXphcmRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBoID0gdGhpcy5oYXphcmRzW2ldO1xuICAgICAgaC54IC09IG1vdmVTcGVlZCAqIDEuMTIgKiBkdDtcbiAgICAgIGgueSA9IHRoaXMuZ2V0QmFuZFkoaC5iYW5kKTtcbiAgICAgIGguc3ByaXRlLnNldFBvc2l0aW9uKGgueCwgaC55KTtcbiAgICAgIGguc3ByaXRlLnJvdGF0aW9uIC09IDMuOCAqIGR0O1xuICAgICAgaC53YXJuTGluZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCBoLnkpO1xuICAgICAgaC53YXJuTGluZS5zZXRBbHBoYShoLnggPiB0aGlzLnBsYXllclggPyAwLjE2IDogMC4wNCk7XG5cbiAgICAgIGlmIChcbiAgICAgICAgIWguaGl0ICYmXG4gICAgICAgIE1hdGguYWJzKGgueCAtIHRoaXMucGxheWVyWCkgPCA0MCAmJlxuICAgICAgICBNYXRoLmFicyhoLnkgLSB0aGlzLnBsYXllclkpIDwgMzRcbiAgICAgICkge1xuICAgICAgICBoLmhpdCA9IHRydWU7XG4gICAgICAgIHRoaXMuZnVlbCA9IE1hdGgubWF4KDgsIHRoaXMuZnVlbCAtIDIyKTtcbiAgICAgICAgdGhpcy5zcGVlZFJlc2V0VGltZXIgPSAxLjg7XG4gICAgICAgIHRoaXMuYm9vc3RUaW1lciA9IDA7XG4gICAgICAgIHRoaXMuZGFtYWdlRmxhc2hUaW1lciA9IDAuMzI7XG4gICAgICAgIHNmeC5wbGF5SGF6YXJkSGl0KCk7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDgpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucGxheWVyWCArIDE4LCB0aGlzLnBsYXllclkgLSAzMCwgJ1NQRUVEIFJFU0VUISAtMjIlIEZVRUwnLCAnI2ZiNzE4NScpO1xuICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ1NvbGFyIFBsYXNtYSBJbnRlcmZlcmVuY2UhIEZ1ZWwgZHJhaW5lZCAmIHNwZWVkIHJlc2V0LicsICd3YXJuJyk7XG4gICAgICAgIGguc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgaC53YXJuTGluZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuaGF6YXJkcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoaC54IDwgLTgwKSB7XG4gICAgICAgIGguc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgaC53YXJuTGluZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuaGF6YXJkcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckR5bmFtaWNFbnRpdGllcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYWNrZXRzKSBwLmdmeC5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMuaGF6YXJkcykge1xuICAgICAgaC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgaC53YXJuTGluZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMucGFja2V0cyA9IFtdO1xuICAgIHRoaXMuaGF6YXJkcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWw6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwMjA2MTcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wdXNoKHsgdGV4dCwgdnk6IC00MiwgbGlmZTogMC45IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWlsZXN0b25lUmFpbCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yYWlsR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgYiA9IDA7IGIgPCAzOyBiKyspIHtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmdldEJhbmRZKGIgYXMgQ2FycmllckJhbmQpO1xuICAgICAgY29uc3QgaXNQbGF5ZXJCYW5kID0gYiA9PT0gdGhpcy5jdXJyZW50QmFuZDtcbiAgICAgIGNvbnN0IGlzUmVxQmFuZCA9XG4gICAgICAgIHRoaXMucGhhc2UgPT09ICdjYWxpYnJhdGluZycgJiZcbiAgICAgICAgdGhpcy5jYWxpYnJhdGlvbi5yZXF1aXJlQmFuZExvY2sgJiZcbiAgICAgICAgYiA9PT0gdGhpcy5jYWxpYnJhdGlvbi5yZXF1aXJlZEJhbmQ7XG5cbiAgICAgIC8vIFN1YnRsZSBnbG93aW5nIGxhbmUgc3RyaXBcbiAgICAgIGlmIChpc1JlcUJhbmQpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgyMmM1NWUsIDAuMTIpO1xuICAgICAgICBnLmZpbGxSZWN0KDAsIHkgLSAyMiwgdGhpcy52aWV3VywgNDQpO1xuICAgICAgfSBlbHNlIGlmIChpc1BsYXllckJhbmQpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgzOGJkZjgsIDAuMDgpO1xuICAgICAgICBnLmZpbGxSZWN0KDAsIHkgLSAxOCwgdGhpcy52aWV3VywgMzYpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWluIHJhaWwgbGluZVxuICAgICAgY29uc3QgY29sb3IgPSBpc1JlcUJhbmQgPyAweDRhZGU4MCA6IGlzUGxheWVyQmFuZCA/IDB4MzhiZGY4IDogMHgzMzQxNTU7XG4gICAgICBjb25zdCBhbHBoYSA9IGlzUmVxQmFuZCA/IDAuODUgOiBpc1BsYXllckJhbmQgPyAwLjY1IDogMC40NTtcbiAgICAgIGcubGluZVN0eWxlKGlzUGxheWVyQmFuZCB8fCBpc1JlcUJhbmQgPyAyIDogMSwgY29sb3IsIGFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbygwLCB5KTtcbiAgICAgIGcubGluZVRvKHRoaXMudmlld1csIHkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gU2Nyb2xsaW5nIHJlbGF0aXZpc3RpYyBBVSB0aWNrIG1hcmtlcnMgYWxvbmcgY2VudGVyIHJhaWxcbiAgICBjb25zdCB0aWNrU3BhY2luZyA9IDkwO1xuICAgIGNvbnN0IG9mZnNldCA9IHRoaXMuc2Nyb2xsRGlzdGFuY2UgJSB0aWNrU3BhY2luZztcbiAgICBnLmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC4yOCk7XG4gICAgZm9yIChsZXQgeCA9IHRoaXMudmlld1cgLSBvZmZzZXQ7IHggPj0gMDsgeCAtPSB0aWNrU3BhY2luZykge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHgsIHRoaXMucmFpbENlbnRlclkgLSB0aGlzLmxhbmVTcGFjaW5nIC0gMTYpO1xuICAgICAgZy5saW5lVG8oeCwgdGhpcy5yYWlsQ2VudGVyWSAtIHRoaXMubGFuZVNwYWNpbmcgLSA4KTtcbiAgICAgIGcubW92ZVRvKHgsIHRoaXMucmFpbENlbnRlclkgKyB0aGlzLmxhbmVTcGFjaW5nICsgOCk7XG4gICAgICBnLmxpbmVUbyh4LCB0aGlzLnJhaWxDZW50ZXJZICsgdGhpcy5sYW5lU3BhY2luZyArIDE2KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Bob3RvblRyYWlsKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnRyYWlsR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gTHVtaW5vdXMgcmliYm9uIGJlaGluZCBwaG90b25cbiAgICBmb3IgKGNvbnN0IGRvdCBvZiB0aGlzLnRyYWlsRG90cykge1xuICAgICAgY29uc3QgdCA9IDEgLSBkb3QuYWdlIC8gZG90Lm1heEFnZTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IChkb3QuYm9vc3QgPyAxMyA6IDkpICogdDtcbiAgICAgIGcuZmlsbFN0eWxlKGRvdC5ib29zdCA/IDB4ZmRlMDQ3IDogMHgzOGJkZjgsIDAuMjIgKiB0KTtcbiAgICAgIGcuZmlsbENpcmNsZShkb3QueCwgZG90LnksIHJhZGl1cyAqIDEuNyk7XG4gICAgICBnLmZpbGxTdHlsZSgweGUwZjJmZSwgMC42NSAqIHQpO1xuICAgICAgZy5maWxsQ2lyY2xlKGRvdC54LCBkb3QueSwgcmFkaXVzICogMC43KTtcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgcmVsYXkgYmVhbSBkdXJpbmcgY2FsaWJyYXRpb25cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NhbGlicmF0aW5nJyAmJiB0aGlzLnRhcmdldFBsYW5ldFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICBjb25zdCBiYW5kT2sgPVxuICAgICAgICAhdGhpcy5jYWxpYnJhdGlvbi5yZXF1aXJlQmFuZExvY2sgfHwgdGhpcy5jdXJyZW50QmFuZCA9PT0gdGhpcy5jYWxpYnJhdGlvbi5yZXF1aXJlZEJhbmQ7XG4gICAgICBnLmxpbmVTdHlsZShiYW5kT2sgPyAzIDogMS41LCBiYW5kT2sgPyAweDM4YmRmOCA6IDB4ZjQzZjVlLCBiYW5kT2sgPyAwLjU1IDogMC4zNSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8odGhpcy5wbGF5ZXJYICsgMzAsIHRoaXMucGxheWVyWSk7XG4gICAgICBnLmxpbmVUbyh0aGlzLnRhcmdldFBsYW5ldFNwcml0ZS54LCB0aGlzLnRhcmdldFBsYW5ldFNwcml0ZS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RhcmdldFBsYW5ldFJpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudGFyZ2V0UGxhbmV0UmluZztcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnRhcmdldFBsYW5ldFNwcml0ZS52aXNpYmxlIHx8IHRoaXMudGFyZ2V0UGxhbmV0U3ByaXRlLnggPiB0aGlzLnZpZXdXICsgMTAwKSByZXR1cm47XG5cbiAgICBjb25zdCByID0gTWF0aC5tYXgoNDYsIHRoaXMudGFyZ2V0UGxhbmV0U3ByaXRlLmRpc3BsYXlXaWR0aCAqIDAuNTgpO1xuICAgIGNvbnN0IGN4ID0gdGhpcy50YXJnZXRQbGFuZXRTcHJpdGUueDtcbiAgICBjb25zdCBjeSA9IHRoaXMudGFyZ2V0UGxhbmV0U3ByaXRlLnk7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5zY3JvbGxEaXN0YW5jZSAqIDAuMDUpICogMC4wNDtcblxuICAgIGcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCB0aGlzLnBoYXNlID09PSAnY2FsaWJyYXRpbmcnID8gMC44NSA6IDAuNDUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIHB1bHNlKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2FsaWJyYXRpbmcnKSB7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmRlMDQ3LCAwLjY1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDEuMTgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Jsb29tQnVyc3QoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYmxvb21HcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuYmxvb21GbGFzaFRpbWVyIDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIHRoaXMuYmxvb21GbGFzaFRpbWVyIC8gMC42NTtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5tYXgodGhpcy52aWV3VywgdGhpcy52aWV3SCkgKiAwLjU1O1xuICAgIGNvbnN0IHIgPSAzMCArIG1heFIgKiBwcm9ncmVzcztcbiAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwcm9ncmVzcyk7XG5cbiAgICBnLmZpbGxTdHlsZSgweGZlZjA4YSwgYWxwaGEgKiAwLjI1KTtcbiAgICBnLmZpbGxDaXJjbGUodGhpcy5ibG9vbU9yaWdpbi54LCB0aGlzLmJsb29tT3JpZ2luLnksIHIgKiAwLjYpO1xuXG4gICAgZy5saW5lU3R5bGUoMTAgKiBhbHBoYSArIDIsIDB4MzhiZGY4LCBhbHBoYSAqIDAuOSk7XG4gICAgZy5zdHJva2VDaXJjbGUodGhpcy5ibG9vbU9yaWdpbi54LCB0aGlzLmJsb29tT3JpZ2luLnksIHIpO1xuXG4gICAgZy5saW5lU3R5bGUoNSAqIGFscGhhICsgMSwgMHhmZGUwNDcsIGFscGhhICogMC45NSk7XG4gICAgZy5zdHJva2VDaXJjbGUodGhpcy5ibG9vbU9yaWdpbi54LCB0aGlzLmJsb29tT3JpZ2luLnksIHIgKiAwLjc4KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgcHJldk0gPSBNSUxFU1RPTkVTW01hdGgubWF4KDAsIHRoaXMubWlsZXN0b25lSW5kZXggLSAxKV0gPz8gTUlMRVNUT05FU1swXTtcbiAgICBjb25zdCBjdXJyTSA9IE1JTEVTVE9ORVNbdGhpcy5taWxlc3RvbmVJbmRleF0gPz8gTUlMRVNUT05FU1swXTtcbiAgICBjb25zdCBsZWdQcm9ncmVzcyA9XG4gICAgICB0aGlzLm1pbGVzdG9uZUluZGV4ID09PSAwXG4gICAgICAgID8gMFxuICAgICAgICA6IHRoaXMucGhhc2UgPT09ICdjYWxpYnJhdGluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2Rvc3NpZXInIHx8IHRoaXMucGhhc2UgPT09ICd2aWN0b3J5J1xuICAgICAgICAgID8gMVxuICAgICAgICAgIDogUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5sZWdEaXN0YW5jZVRyYXZlbGVkIC8gTWF0aC5tYXgoMSwgY3Vyck0ubGVnRGlzdGFuY2UpLCAwLCAxKTtcblxuICAgIGNvbnN0IHByZXZNaW4gPSBwcmV2TS5saWdodFRpbWVNaW51dGVzO1xuICAgIGNvbnN0IGN1cnJNaW4gPSBjdXJyTS5saWdodFRpbWVNaW51dGVzO1xuICAgIGNvbnN0IGludGVycE1pbiA9XG4gICAgICB0aGlzLm1pbGVzdG9uZUluZGV4ID09PSAwID8gMCA6IFBoYXNlci5NYXRoLkxpbmVhcihwcmV2TWluLCBjdXJyTWluLCBsZWdQcm9ncmVzcyk7XG5cbiAgICBjb25zdCBwcmV2QXUgPSBwYXJzZUZsb2F0KHByZXZNLmF1RGlzdGFuY2UpIHx8IDA7XG4gICAgY29uc3QgY3VyckF1ID0gcGFyc2VGbG9hdChjdXJyTS5hdURpc3RhbmNlKSB8fCAwO1xuICAgIGNvbnN0IGludGVycEF1ID1cbiAgICAgIHRoaXMubWlsZXN0b25lSW5kZXggPT09IDAgPyAwIDogUGhhc2VyLk1hdGguTGluZWFyKHByZXZBdSwgY3VyckF1LCBsZWdQcm9ncmVzcyk7XG5cbiAgICBsZXQgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSBzY3JlZW4gPSAndGl0bGUnO1xuICAgIGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdyZXRyeScpIHNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3ZpY3RvcnknKSBzY3JlZW4gPSAndmljdG9yeSc7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxlZ1Njb3JlOiB0aGlzLmxlZ1Njb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGZ1ZWw6IHRoaXMuZnVlbCxcbiAgICAgIHNwZWVkRmFjdG9yOiB0aGlzLnNwZWVkRmFjdG9yLFxuICAgICAgbWlsZXN0b25lSW5kZXg6IHRoaXMubWlsZXN0b25lSW5kZXgsXG4gICAgICBtaWxlc3RvbmVOYW1lOiBjdXJyTS5uYW1lLFxuICAgICAgbGVnUHJvZ3Jlc3MsXG4gICAgICBjdXJyZW50TGlnaHRUaW1lTWluOiBpbnRlcnBNaW4sXG4gICAgICBjdXJyZW50QXU6IGludGVycEF1LFxuICAgICAgZHNuVW5sb2NrZWQ6IHRoaXMubWlsZXN0b25lSW5kZXggPj0gNSxcbiAgICAgIHNuckRiOiB0aGlzLmNhbGlicmF0aW9uLnNuckRiLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wbGF5ZXJYKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBsYXllclkpLFxuICAgICAgICBiYW5kOiB0aGlzLmN1cnJlbnRCYW5kLFxuICAgICAgICBib29zdGluZzogdGhpcy5ib29zdFRpbWVyID4gMCxcbiAgICAgIH0sXG4gICAgICBjYWxpYnJhdGlvbjogeyAuLi50aGlzLmNhbGlicmF0aW9uIH0sXG4gICAgICB1bmxvY2tlZENvdW50OiB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTWlsZXN0b25lcy5sZW5ndGgsXG4gICAgICB0b3RhbE1pbGVzdG9uZXM6IE1JTEVTVE9ORVMubGVuZ3RoLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0UG9wdXBEYXRhLCBNaWxlc3RvbmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFORF9MQUJFTFM6IHJlYWRvbmx5IHN0cmluZ1tdID0gWydMLUJBTkQnLCAnWC1CQU5EJywgJ0thLUJBTkQnXTtcblxuZXhwb3J0IGNvbnN0IE1JTEVTVE9ORVM6IHJlYWRvbmx5IE1pbGVzdG9uZURhdGFbXSA9IFtcbiAge1xuICAgIGlkOiAnc3VuJyxcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnVGhlIFN1bicsXG4gICAgc3VidGl0bGU6ICdTb2xhciBQaG90b3NwaGVyZSBEZXBhcnR1cmUnLFxuICAgIGxpZ2h0VGltZUxhYmVsOiAnMCBtaW4nLFxuICAgIGxpZ2h0VGltZU1pbnV0ZXM6IDAsXG4gICAgYXVEaXN0YW5jZTogJzAuMDAgQVUnLFxuICAgIGttRGlzdGFuY2U6ICcwIGttJyxcbiAgICBzcHJpdGVLZXk6ICdzdW4nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9zdW4ucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmZmI3NGQnLFxuICAgIGRpc3BsYXlTY2FsZTogMC43MixcbiAgICBsZWdEaXN0YW5jZTogMCxcbiAgICBzeW5jSGl0c1JlcXVpcmVkOiAxLFxuICAgIG5lZWRsZVNwZWVkOiAwLjY1LFxuICAgIHRhcmdldFdpZHRoOiAwLjI4LFxuICAgIHJlcXVpcmVCYW5kTG9jazogZmFsc2UsXG4gICAgcHJvYmVOYW1lOiAnUGFya2VyIFNvbGFyIFByb2JlJyxcbiAgICBwcm9iZUFnZW5jeTogJ05BU0EnLFxuICAgIHByb2JlRmFjdDpcbiAgICAgICdMYXVuY2hlZCBpbiAyMDE4LCBQYXJrZXIgU29sYXIgUHJvYmUgZmxpZXMgdGhyb3VnaCB0aGUgU3VuXHUyMDE5cyBzY29yY2hpbmcgb3V0ZXIgYXRtb3NwaGVyZSAodGhlIGNvcm9uYSkgdXNpbmcgYSBjYXJib24tY29tcG9zaXRlIGhlYXQgc2hpZWxkLicsXG4gICAgc2NpZW5jZUhpZ2hsaWdodDpcbiAgICAgICdBIHBob3RvbiBib3JuIGRlZXAgaW5zaWRlIHRoZSBTdW5cdTIwMTlzIGNvcmUgY2FuIHRha2Ugb3ZlciAxMDAsMDAwIHllYXJzIHRvIGJvdW5jZSB0byB0aGUgc3VyZmFjZVx1MjAxNHRoZW4gaXQgc2hvb3RzIGludG8gc3BhY2UgYXQgMjk5LDc5MiBrbS9zIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdTb2xhciBvYnNlcnZhdG9yaWVzIHdhdGNoIGNvcm9uYWwgbWFzcyBlamVjdGlvbnMgc28gRWFydGhcdTIwMTlzIHBvd2VyIGdyaWRzLCBHUFMgc2F0ZWxsaXRlcywgYW5kIGFzdHJvbmF1dHMgaGF2ZSBlYXJseSBzcGFjZS13ZWF0aGVyIHdhcm5pbmdzLicsXG4gICAgZ2xvc3Nhcnk6IHtcbiAgICAgIHRlcm06ICdQaG90b24nLFxuICAgICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgICAnQSB0aW55IHBhY2tldCBvZiBsaWdodCBlbmVyZ3kgd2l0aCB6ZXJvIG1hc3MgdGhhdCBhbHdheXMgdHJhdmVscyB0aHJvdWdoIGVtcHR5IHNwYWNlIGF0IHRoZSB1bml2ZXJzZVx1MjAxOXMgdG9wIHNwZWVkOiB0aGUgc3BlZWQgb2YgbGlnaHQgKGMpLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWVyY3VyeScsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ01lcmN1cnknLFxuICAgIHN1YnRpdGxlOiAnSW5uZXJtb3N0IENyYXRlcmVkIFdvcmxkJyxcbiAgICBsaWdodFRpbWVMYWJlbDogJzMuMiBtaW4nLFxuICAgIGxpZ2h0VGltZU1pbnV0ZXM6IDMuMixcbiAgICBhdURpc3RhbmNlOiAnMC4zOSBBVScsXG4gICAga21EaXN0YW5jZTogJzU4IG1pbGxpb24ga20nLFxuICAgIHNwcml0ZUtleTogJ21lcmN1cnknLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9tZXJjdXJ5LnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjYjBiZWM1JyxcbiAgICBkaXNwbGF5U2NhbGU6IDAuNDQsXG4gICAgbGVnRGlzdGFuY2U6IDk1MCxcbiAgICBzeW5jSGl0c1JlcXVpcmVkOiAxLFxuICAgIG5lZWRsZVNwZWVkOiAwLjcyLFxuICAgIHRhcmdldFdpZHRoOiAwLjI3LFxuICAgIHJlcXVpcmVCYW5kTG9jazogZmFsc2UsXG4gICAgcHJvYmVOYW1lOiAnTUVTU0VOR0VSICYgQmVwaUNvbG9tYm8nLFxuICAgIHByb2JlQWdlbmN5OiAnTkFTQSAvIEVTQVx1MjAxM0pBWEEnLFxuICAgIHByb2JlRmFjdDpcbiAgICAgICdNRVNTRU5HRVIgb3JiaXRlZCBNZXJjdXJ5IGZvciA0IHllYXJzIGFuZCBkaXNjb3ZlcmVkIHdhdGVyIGljZSBoaWRkZW4gaW5zaWRlIHBlcm1hbmVudGx5IHNoYWRvd2VkIGNyYXRlcnMgYXQgaXRzIHBvbGVzLicsXG4gICAgc2NpZW5jZUhpZ2hsaWdodDpcbiAgICAgICdFdmVuIGF0IGxpZ2h0IHNwZWVkLCBzdW5saWdodCB0YWtlcyAzIG1pbnV0ZXMgYW5kIDEyIHNlY29uZHMgdG8gcmVhY2ggTWVyY3VyeVx1MjAxNGFib3V0IHRoZSBsZW5ndGggb2YgYSBzaW5nbGUgcG9wIHNvbmcuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1NwYWNlY3JhZnQgbmVhciBNZXJjdXJ5IHVzZSBzdW5zaGFkZXMgYW5kIGhpZ2gtdGVtcGVyYXR1cmUgY2VyYW1pYyBpbnN1bGF0aW9uXHUyMDE0c2ltaWxhciB0byBoZWF0LXNoaWVsZCB0ZWNoIHVzZWQgaW4gYWVyb3NwYWNlIGFuZCBmaXJlZmlnaHRpbmcgZ2Vhci4nLFxuICAgIGdsb3NzYXJ5OiB7XG4gICAgICB0ZXJtOiAnTGlnaHQtTWludXRlJyxcbiAgICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICAgJ1RoZSBkaXN0YW5jZSBsaWdodCB0cmF2ZWxzIGluIG9uZSBtaW51dGU6IGFib3V0IDE4IG1pbGxpb24ga2lsb21ldGVycyAoMTEgbWlsbGlvbiBtaWxlcykuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZW51cycsXG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ1ZlbnVzJyxcbiAgICBzdWJ0aXRsZTogJ1Nocm91ZGVkIENsb3VkIEZ1cm5hY2UnLFxuICAgIGxpZ2h0VGltZUxhYmVsOiAnNiBtaW4nLFxuICAgIGxpZ2h0VGltZU1pbnV0ZXM6IDYuMCxcbiAgICBhdURpc3RhbmNlOiAnMC43MiBBVScsXG4gICAga21EaXN0YW5jZTogJzEwOCBtaWxsaW9uIGttJyxcbiAgICBzcHJpdGVLZXk6ICd2ZW51cycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3ZlbnVzLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjZmZkNTRmJyxcbiAgICBkaXNwbGF5U2NhbGU6IDAuNSxcbiAgICBsZWdEaXN0YW5jZTogMTA1MCxcbiAgICBzeW5jSGl0c1JlcXVpcmVkOiAyLFxuICAgIG5lZWRsZVNwZWVkOiAwLjc4LFxuICAgIHRhcmdldFdpZHRoOiAwLjI1LFxuICAgIHJlcXVpcmVCYW5kTG9jazogZmFsc2UsXG4gICAgcHJvYmVOYW1lOiAnTWFnZWxsYW4gJiBBa2F0c3VraScsXG4gICAgcHJvYmVBZ2VuY3k6ICdOQVNBIC8gSkFYQScsXG4gICAgcHJvYmVGYWN0OlxuICAgICAgJ0JlY2F1c2UgVmVudXMgaXMgY292ZXJlZCBpbiB0aGljayBzdWxmdXJpYy1hY2lkIGNsb3VkcywgTkFTQVx1MjAxOXMgTWFnZWxsYW4gdXNlZCByYWRhciB3YXZlcyBpbnN0ZWFkIG9mIGNhbWVyYXMgdG8gbWFwIDk4JSBvZiBpdHMgdm9sY2FuaWMgc3VyZmFjZS4nLFxuICAgIHNjaWVuY2VIaWdobGlnaHQ6XG4gICAgICAnVmVudXMgaGFzIGEgcnVuYXdheSBncmVlbmhvdXNlIGVmZmVjdCB0aGF0IG1ha2VzIGl0IGhvdHRlciB0aGFuIE1lcmN1cnlcdTIwMTRob3QgZW5vdWdoIHRvIG1lbHQgbGVhZFx1MjAxNGV2ZW4gdGhvdWdoIGl0IGlzIG5lYXJseSB0d2ljZSBhcyBmYXIgZnJvbSB0aGUgU3VuLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdTdHVkeWluZyBWZW51c1x1MjAxOXMgYXRtb3NwaGVyZSBoZWxwcyBjbGltYXRlIHNjaWVudGlzdHMgdW5kZXJzdGFuZCBob3cgZ3JlZW5ob3VzZSBnYXNlcyB0cmFwIGhlYXQgb24gcGxhbmV0cywgaW5jbHVkaW5nIEVhcnRoLicsXG4gICAgZ2xvc3Nhcnk6IHtcbiAgICAgIHRlcm06ICdSYWRhciBNYXBwaW5nJyxcbiAgICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICAgJ0JvdW5jaW5nIHJhZGlvIHdhdmVzIG9mZiBhIHN1cmZhY2UgYW5kIHRpbWluZyB0aGVpciBlY2hvIHRvIG1lYXN1cmUgbW91bnRhaW5zIGFuZCB2YWxsZXlzIGV2ZW4gdGhyb3VnaCB0aGljayBjbG91ZHMuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdlYXJ0aCcsXG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ0VhcnRoJyxcbiAgICBzdWJ0aXRsZTogJzEgQVUgSG9tZSBCYXNlbGluZScsXG4gICAgbGlnaHRUaW1lTGFiZWw6ICc4LjMgbWluJyxcbiAgICBsaWdodFRpbWVNaW51dGVzOiA4LjMsXG4gICAgYXVEaXN0YW5jZTogJzEuMDAgQVUnLFxuICAgIGttRGlzdGFuY2U6ICcxNTAgbWlsbGlvbiBrbScsXG4gICAgc3ByaXRlS2V5OiAnZWFydGgnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9lYXJ0aC5wbmcnLFxuICAgIGFjY2VudENvbG9yOiAnIzRmYzNmNycsXG4gICAgZGlzcGxheVNjYWxlOiAwLjUyLFxuICAgIGxlZ0Rpc3RhbmNlOiAxMTAwLFxuICAgIHN5bmNIaXRzUmVxdWlyZWQ6IDIsXG4gICAgbmVlZGxlU3BlZWQ6IDAuODQsXG4gICAgdGFyZ2V0V2lkdGg6IDAuMjQsXG4gICAgcmVxdWlyZUJhbmRMb2NrOiBmYWxzZSxcbiAgICBwcm9iZU5hbWU6ICdEZWVwIFNwYWNlIE5ldHdvcmsgKERTTiknLFxuICAgIHByb2JlQWdlbmN5OiAnTkFTQSBKUEwnLFxuICAgIHByb2JlRmFjdDpcbiAgICAgICdFYXJ0aFx1MjAxOXMgRGVlcCBTcGFjZSBOZXR3b3JrIHVzZXMgZ2lhbnQgNzAtbWV0ZXIgZGlzaCBhbnRlbm5hcyBpbiBDYWxpZm9ybmlhLCBTcGFpbiwgYW5kIEF1c3RyYWxpYSBzbyBhdCBsZWFzdCBvbmUgZGlzaCBhbHdheXMgZmFjZXMgZXZlcnkgc3BhY2VjcmFmdCBhcyBFYXJ0aCBzcGlucy4nLFxuICAgIHNjaWVuY2VIaWdobGlnaHQ6XG4gICAgICAnV2hlbmV2ZXIgeW91IGxvb2sgdXAgYXQgdGhlIGRheXRpbWUgc2t5LCB5b3UgYXJlIHNlZWluZyB0aGUgU3VuIGFzIGl0IGFjdHVhbGx5IGxvb2tlZCA4IG1pbnV0ZXMgYW5kIDIwIHNlY29uZHMgYWdvIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdUaGUgZXhhY3Qgc2FtZSByYWRpby1mcmVxdWVuY3kgZW5naW5lZXJpbmcgYmVoaW5kIHRoZSBEU04gcG93ZXJzIHNhdGVsbGl0ZSBpbnRlcm5ldCwgd2VhdGhlciBmb3JlY2FzdGluZywgYW5kIGdsb2JhbCBHUFMgdGltaW5nLicsXG4gICAgZ2xvc3Nhcnk6IHtcbiAgICAgIHRlcm06ICdBc3Ryb25vbWljYWwgVW5pdCAoQVUpJyxcbiAgICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICAgJ1RoZSBhdmVyYWdlIGRpc3RhbmNlIGJldHdlZW4gRWFydGggYW5kIHRoZSBTdW4gKGFib3V0IDE1MCBtaWxsaW9uIGttKS4gQXN0cm9ub21lcnMgdXNlIEFVIGFzIGEgaGFuZHkgY29zbWljIHJ1bGVyLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFycycsXG4gICAgaW5kZXg6IDQsXG4gICAgbmFtZTogJ01hcnMnLFxuICAgIHN1YnRpdGxlOiAnVGhlIFJlZCBGcm9udGllcicsXG4gICAgbGlnaHRUaW1lTGFiZWw6ICcxMi43IG1pbicsXG4gICAgbGlnaHRUaW1lTWludXRlczogMTIuNyxcbiAgICBhdURpc3RhbmNlOiAnMS41MiBBVScsXG4gICAga21EaXN0YW5jZTogJzIyOCBtaWxsaW9uIGttJyxcbiAgICBzcHJpdGVLZXk6ICdtYXJzJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbWFycy5wbmcnLFxuICAgIGFjY2VudENvbG9yOiAnI2ZmNzA0MycsXG4gICAgZGlzcGxheVNjYWxlOiAwLjQ4LFxuICAgIGxlZ0Rpc3RhbmNlOiAxMTUwLFxuICAgIHN5bmNIaXRzUmVxdWlyZWQ6IDIsXG4gICAgbmVlZGxlU3BlZWQ6IDAuOSxcbiAgICB0YXJnZXRXaWR0aDogMC4yMyxcbiAgICByZXF1aXJlQmFuZExvY2s6IGZhbHNlLFxuICAgIHByb2JlTmFtZTogJ1BlcnNldmVyYW5jZSAmIEluZ2VudWl0eScsXG4gICAgcHJvYmVBZ2VuY3k6ICdOQVNBJyxcbiAgICBwcm9iZUZhY3Q6XG4gICAgICAnQmVjYXVzZSByYWRpbyBzaWduYWxzIHRha2UgdXAgdG8gMjIgbWludXRlcyBvbmUgd2F5IGJldHdlZW4gRWFydGggYW5kIE1hcnMsIE1hcnMgcm92ZXJzIGFuZCBoZWxpY29wdGVycyBjYW5ub3QgYmUgam95c3RpY2stZHJpdmVuIGluIHJlYWwgdGltZVx1MjAxNHRoZXkgbmF2aWdhdGUgYXV0b25vbW91c2x5IScsXG4gICAgc2NpZW5jZUhpZ2hsaWdodDpcbiAgICAgICdMaWdodCByZWFjaGVzIE1hcnMgaW4gMTIuNyBtaW51dGVzIGZyb20gdGhlIFN1biwgY3Jvc3NpbmcgdGhlIGlubmVyIHJvY2t5IG5laWdoYm9yaG9vZCBiZWZvcmUgZW50ZXJpbmcgdGhlIEFzdGVyb2lkIEJlbHQuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0F1dG9ub21vdXMgaGF6YXJkLWF2b2lkYW5jZSBzb2Z0d2FyZSBidWlsdCBmb3IgTWFycyByb3ZlcnMgZGlyZWN0bHkgaW5zcGlyZXMgc2VsZi1kcml2aW5nIHJvYm90cywgZHJvbmVzLCBhbmQgc2VhcmNoLWFuZC1yZXNjdWUgdmVoaWNsZXMuJyxcbiAgICBnbG9zc2FyeToge1xuICAgICAgdGVybTogJ0NvbW1hbmQgTGF0ZW5jeScsXG4gICAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAgICdUaGUgd2FpdGluZyB0aW1lIGJldHdlZW4gc2VuZGluZyBhIG1lc3NhZ2UgYW5kIGhhdmluZyBpdCBhcnJpdmVcdTIwMTRsaW1pdGVkIGJ5IHRoZSBzcGVlZCBvZiBsaWdodCwgbm8gbWF0dGVyIGhvdyBmYXN0IHlvdXIgY29tcHV0ZXIgaXMuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdqdXBpdGVyJyxcbiAgICBpbmRleDogNSxcbiAgICBuYW1lOiAnSnVwaXRlcicsXG4gICAgc3VidGl0bGU6ICdLaW5nIG9mIHRoZSBHYXMgR2lhbnRzJyxcbiAgICBsaWdodFRpbWVMYWJlbDogJzQzIG1pbicsXG4gICAgbGlnaHRUaW1lTWludXRlczogNDMuMCxcbiAgICBhdURpc3RhbmNlOiAnNS4yMCBBVScsXG4gICAga21EaXN0YW5jZTogJzc3OCBtaWxsaW9uIGttJyxcbiAgICBzcHJpdGVLZXk6ICdqdXBpdGVyJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvanVwaXRlci5wbmcnLFxuICAgIGFjY2VudENvbG9yOiAnI2ZmYjc0ZCcsXG4gICAgZGlzcGxheVNjYWxlOiAwLjY4LFxuICAgIGxlZ0Rpc3RhbmNlOiAxMjUwLFxuICAgIHN5bmNIaXRzUmVxdWlyZWQ6IDIsXG4gICAgbmVlZGxlU3BlZWQ6IDAuOTYsXG4gICAgdGFyZ2V0V2lkdGg6IDAuMjIsXG4gICAgcmVxdWlyZUJhbmRMb2NrOiB0cnVlLFxuICAgIHByb2JlTmFtZTogJ0p1bm8gJiBFdXJvcGEgQ2xpcHBlcicsXG4gICAgcHJvYmVBZ2VuY3k6ICdOQVNBJyxcbiAgICBwcm9iZUZhY3Q6XG4gICAgICAnSnVubyBjYXJyaWVzIGl0cyBlbGVjdHJvbmljcyBpbnNpZGUgYSB0aXRhbml1bSByYWRpYXRpb24gdmF1bHQgdG8gc3Vydml2ZSBKdXBpdGVyXHUyMDE5cyBpbnRlbnNlIG1hZ25ldGljIGJlbHRzIHdoaWxlIHBlZXJpbmcgYmVuZWF0aCBpdHMgc3dpcmxpbmcgYW1tb25pYSBjbG91ZHMuJyxcbiAgICBzY2llbmNlSGlnaGxpZ2h0OlxuICAgICAgJ0Nyb3NzaW5nIHRoZSB2YXN0IGdhcCBmcm9tIE1hcnMgdG8gSnVwaXRlciBqdW1wcyBsaWdodC10aW1lIGZyb20gMTIuNyBtaW51dGVzIHRvIDQzIG1pbnV0ZXNcdTIwMTRtb3JlIHRoYW4gdHJpcGxlIHRoZSBkaXN0YW5jZSEnLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnRFNOIGVuZ2luZWVycyBib29zdCBTaWduYWwtdG8tTm9pc2UgUmF0aW8gKFNOUikgYnkgbG9ja2luZyBvbnRvIGNyaXNwIFgtQmFuZCBhbmQgS2EtQmFuZCBjYXJyaWVyIGNoYW5uZWxzXHUyMDE0anVzdCBsaWtlIHlvdSB3aWxsIGRvIGZyb20gaGVyZSBvbndhcmQuJyxcbiAgICBnbG9zc2FyeToge1xuICAgICAgdGVybTogJ1NpZ25hbC10by1Ob2lzZSBSYXRpbyAoU05SKScsXG4gICAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAgICdIb3cgc3Ryb25nIGEgc3BhY2VjcmFmdFx1MjAxOXMgbWVzc2FnZSBpcyBjb21wYXJlZCB0byBiYWNrZ3JvdW5kIHNwYWNlIHN0YXRpYy4gSGlnaGVyIFNOUiBtZWFucyBjbGVhcmVyLCBmYXN0ZXIgZGF0YSBkb3dubG9hZHMuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYXR1cm4nLFxuICAgIGluZGV4OiA2LFxuICAgIG5hbWU6ICdTYXR1cm4nLFxuICAgIHN1YnRpdGxlOiAnUmluZ2VkIEpld2VsIG9mIHRoZSBPdXRlciBTeXN0ZW0nLFxuICAgIGxpZ2h0VGltZUxhYmVsOiAnMS4zIGhyJyxcbiAgICBsaWdodFRpbWVNaW51dGVzOiA3OS4zLFxuICAgIGF1RGlzdGFuY2U6ICc5LjU4IEFVJyxcbiAgICBrbURpc3RhbmNlOiAnMS40MyBiaWxsaW9uIGttJyxcbiAgICBzcHJpdGVLZXk6ICdzYXR1cm4nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9zYXR1cm4ucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmZmUwODInLFxuICAgIGRpc3BsYXlTY2FsZTogMC43MixcbiAgICBsZWdEaXN0YW5jZTogMTMwMCxcbiAgICBzeW5jSGl0c1JlcXVpcmVkOiAyLFxuICAgIG5lZWRsZVNwZWVkOiAxLjAyLFxuICAgIHRhcmdldFdpZHRoOiAwLjIxLFxuICAgIHJlcXVpcmVCYW5kTG9jazogdHJ1ZSxcbiAgICBwcm9iZU5hbWU6ICdDYXNzaW5pXHUyMDEzSHV5Z2VucycsXG4gICAgcHJvYmVBZ2VuY3k6ICdOQVNBIC8gRVNBIC8gQVNJJyxcbiAgICBwcm9iZUZhY3Q6XG4gICAgICAnQ2Fzc2luaSBvcmJpdGVkIFNhdHVybiBmb3IgMTMgeWVhcnMsIGRpc2NvdmVyZWQgbGlxdWlkLXdhdGVyIGdleXNlcnMgZXJ1cHRpbmcgZnJvbSBtb29uIEVuY2VsYWR1cywgYW5kIGRlcGxveWVkIHRoZSBIdXlnZW5zIGxhbmRlciBvbnRvIFRpdGFuLicsXG4gICAgc2NpZW5jZUhpZ2hsaWdodDpcbiAgICAgICdBdCBuZWFybHkgMTAgQVUsIHN1bmxpZ2h0IHRha2VzIDEgaG91ciBhbmQgMTkgbWludXRlcyB0byBhcnJpdmUgYW5kIGlzIHJvdWdobHkgMTAwIHRpbWVzIGRpbW1lciB0aGFuIG9uIEVhcnRoXHUyMDE0dG9vIGZhaW50IGZvciBvcmRpbmFyeSBzb2xhciBwYW5lbHMuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ091dGVyLXBsYW5ldCBtaXNzaW9ucyB1c2UgcmFkaW9pc290b3BlIHBvd2VyIHN5c3RlbXMgYW5kIHRpZ2h0bHkgZm9jdXNlZCBoaWdoLWdhaW4gZGlzaCBhbnRlbm5hcyB0byBzZW5kIGNyaXNwIHBob3RvcyBhY3Jvc3MgYSBiaWxsaW9uIGtpbG9tZXRlcnMuJyxcbiAgICBnbG9zc2FyeToge1xuICAgICAgdGVybTogJ0ludmVyc2UtU3F1YXJlIExhdycsXG4gICAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAgICdXaGVuIHlvdSBkb3VibGUgeW91ciBkaXN0YW5jZSBmcm9tIGEgbGlnaHQgc291cmNlLCB0aGUgbGlnaHQgc3ByZWFkcyBvdmVyIDQgdGltZXMgdGhlIGFyZWFcdTIwMTRzbyBpdCBiZWNvbWVzIDQgdGltZXMgZGltbWVyLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndXJhbnVzJyxcbiAgICBpbmRleDogNyxcbiAgICBuYW1lOiAnVXJhbnVzJyxcbiAgICBzdWJ0aXRsZTogJ1NpZGV3YXlzIEljZSBHaWFudCcsXG4gICAgbGlnaHRUaW1lTGFiZWw6ICcyLjcgaHInLFxuICAgIGxpZ2h0VGltZU1pbnV0ZXM6IDE2MC4wLFxuICAgIGF1RGlzdGFuY2U6ICcxOS4yMCBBVScsXG4gICAga21EaXN0YW5jZTogJzIuODcgYmlsbGlvbiBrbScsXG4gICAgc3ByaXRlS2V5OiAndXJhbnVzJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdXJhbnVzLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjODBkZWVhJyxcbiAgICBkaXNwbGF5U2NhbGU6IDAuNTgsXG4gICAgbGVnRGlzdGFuY2U6IDEzNTAsXG4gICAgc3luY0hpdHNSZXF1aXJlZDogMixcbiAgICBuZWVkbGVTcGVlZDogMS4wOCxcbiAgICB0YXJnZXRXaWR0aDogMC4yLFxuICAgIHJlcXVpcmVCYW5kTG9jazogdHJ1ZSxcbiAgICBwcm9iZU5hbWU6ICdWb3lhZ2VyIDIgKDE5ODYgRmx5YnkpJyxcbiAgICBwcm9iZUFnZW5jeTogJ05BU0EnLFxuICAgIHByb2JlRmFjdDpcbiAgICAgICdWb3lhZ2VyIDIgaXMgdGhlIG9ubHkgc3BhY2VjcmFmdCBldmVyIHRvIHZpc2l0IFVyYW51cywgZGlzY292ZXJpbmcgMTAgbmV3IG1vb25zIGFuZCBjb25maXJtaW5nIGl0cyBiaXphcnJlIDk4LWRlZ3JlZSBzaWRld2F5cyB0aWx0LicsXG4gICAgc2NpZW5jZUhpZ2hsaWdodDpcbiAgICAgICdBIHBob3RvbiBzcGVuZHMgMiBob3VycyBhbmQgNDAgbWludXRlcyByYWNpbmcgdGhyb3VnaCBkYXJrIHNwYWNlIHRvIHJlYWNoIFVyYW51c1x1MjAxOXMgcGFsZSBjeWFuIG1ldGhhbmUgY2xvdWRzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdUbyBiZWFtIHBob3RvcyBiYWNrIGZyb20gMTkgQVUsIE5BU0EgZW5naW5lZXJzIHJlcHJvZ3JhbW1lZCBWb3lhZ2VyIDIgaW4gZmxpZ2h0IHdpdGggaW1hZ2UtY29tcHJlc3Npb24gYWxnb3JpdGhtc1x1MjAxNHBpb25lZXJpbmcgdGVjaG5pcXVlcyB1c2VkIGluIG1vZGVybiB2aWRlbyBzdHJlYW1pbmcuJyxcbiAgICBnbG9zc2FyeToge1xuICAgICAgdGVybTogJ1RlbGVtZXRyeSBDb21wcmVzc2lvbicsXG4gICAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAgICdTaHJpbmtpbmcgc2NpZW50aWZpYyBkYXRhIGludG8gY29tcGFjdCBjb2RlcyBzbyBhIGRpc3RhbnQgcHJvYmUgY2FuIHNlbmQgbW9yZSBkaXNjb3ZlcmllcyB1c2luZyBsZXNzIHJhZGlvIHBvd2VyLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmVwdHVuZScsXG4gICAgaW5kZXg6IDgsXG4gICAgbmFtZTogJ05lcHR1bmUnLFxuICAgIHN1YnRpdGxlOiAnU3VwZXJzb25pYyBDb2JhbHQgV2luZHMnLFxuICAgIGxpZ2h0VGltZUxhYmVsOiAnNC4yIGhyJyxcbiAgICBsaWdodFRpbWVNaW51dGVzOiAyNTAuMCxcbiAgICBhdURpc3RhbmNlOiAnMzAuMDUgQVUnLFxuICAgIGttRGlzdGFuY2U6ICc0LjUwIGJpbGxpb24ga20nLFxuICAgIHNwcml0ZUtleTogJ25lcHR1bmUnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9uZXB0dW5lLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjNDQ4YWZmJyxcbiAgICBkaXNwbGF5U2NhbGU6IDAuNTgsXG4gICAgbGVnRGlzdGFuY2U6IDE0MDAsXG4gICAgc3luY0hpdHNSZXF1aXJlZDogMixcbiAgICBuZWVkbGVTcGVlZDogMS4xMixcbiAgICB0YXJnZXRXaWR0aDogMC4xOSxcbiAgICByZXF1aXJlQmFuZExvY2s6IHRydWUsXG4gICAgcHJvYmVOYW1lOiAnVm95YWdlciAyICgxOTg5IEZseWJ5KScsXG4gICAgcHJvYmVBZ2VuY3k6ICdOQVNBJyxcbiAgICBwcm9iZUZhY3Q6XG4gICAgICAnVm95YWdlciAyIG1lYXN1cmVkIHdpbmRzIG92ZXIgMiwxMDAga20vaCBvbiBOZXB0dW5lIGFuZCBwaG90b2dyYXBoZWQgbml0cm9nZW4gZ2V5c2VycyBlcnVwdGluZyBvbiBpdHMgZnJvemVuIG1vb24gVHJpdG9uLicsXG4gICAgc2NpZW5jZUhpZ2hsaWdodDpcbiAgICAgICdTdW5saWdodCB0YWtlcyBvdmVyIDQgaG91cnMgdG8gY3Jvc3MgMzAgQVUgdG8gTmVwdHVuZVx1MjAxNHNvIGRpbSB0aGF0IG5vb24gb24gTmVwdHVuZSBsb29rcyBsaWtlIHR3aWxpZ2h0IG9uIEVhcnRoLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdHcm91bmQgYW50ZW5uYXMgaGFkIHRvIGJlIGxpbmtlZCB0b2dldGhlciAoXCJhcnJheWVkXCIpIGFjcm9zcyBjb250aW5lbnRzIGFuZCBjb29sZWQgbmVhciBhYnNvbHV0ZSB6ZXJvIHRvIGhlYXIgVm95YWdlciAyXHUyMDE5cyB3aGlzcGVyLWZhaW50IE5lcHR1bmUgYnJvYWRjYXN0LicsXG4gICAgZ2xvc3Nhcnk6IHtcbiAgICAgIHRlcm06ICdBbnRlbm5hIEFycmF5aW5nJyxcbiAgICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICAgJ0NvbWJpbmluZyBzaWduYWxzIGZyb20gbXVsdGlwbGUgcmFkaW8gZGlzaGVzIGF0IG9uY2Ugc28gdGhleSBhY3QgbGlrZSBvbmUgZ2lhbnQgc3VwZXItc2Vuc2l0aXZlIGVhci4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BsdXRvJyxcbiAgICBpbmRleDogOSxcbiAgICBuYW1lOiAnUGx1dG8nLFxuICAgIHN1YnRpdGxlOiAnS3VpcGVyIEJlbHQgSGVhcnQnLFxuICAgIGxpZ2h0VGltZUxhYmVsOiAnNS41IGhyJyxcbiAgICBsaWdodFRpbWVNaW51dGVzOiAzMjguMCxcbiAgICBhdURpc3RhbmNlOiAnMzkuNDggQVUnLFxuICAgIGttRGlzdGFuY2U6ICc1LjkxIGJpbGxpb24ga20nLFxuICAgIHNwcml0ZUtleTogJ3BsdXRvJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcGx1dG8ucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyNkN2NjYzgnLFxuICAgIGRpc3BsYXlTY2FsZTogMC40NixcbiAgICBsZWdEaXN0YW5jZTogMTQ1MCxcbiAgICBzeW5jSGl0c1JlcXVpcmVkOiAyLFxuICAgIG5lZWRsZVNwZWVkOiAxLjE2LFxuICAgIHRhcmdldFdpZHRoOiAwLjE4LFxuICAgIHJlcXVpcmVCYW5kTG9jazogdHJ1ZSxcbiAgICBwcm9iZU5hbWU6ICdOZXcgSG9yaXpvbnMnLFxuICAgIHByb2JlQWdlbmN5OiAnTkFTQSAvIEpIVUFQTCcsXG4gICAgcHJvYmVGYWN0OlxuICAgICAgJ05ldyBIb3Jpem9ucyB6b29tZWQgcGFzdCBQbHV0byBpbiAyMDE1LCByZXZlYWxpbmcgd2F0ZXItaWNlIG1vdW50YWlucyBhbmQgYSB2YXN0IGJyaWdodCBoZWFydC1zaGFwZWQgbml0cm9nZW4gZ2xhY2llciBjYWxsZWQgVG9tYmF1Z2ggUmVnaW8uJyxcbiAgICBzY2llbmNlSGlnaGxpZ2h0OlxuICAgICAgJ0F0IDUuNSBsaWdodC1ob3VycyBhd2F5LCBOZXcgSG9yaXpvbnNcdTIwMTkgcmFkaW8gZG93bmxpbmsgd2FzIG9ubHkgYWJvdXQgMVx1MjAxMzIga2lsb2JpdHMgcGVyIHNlY29uZFx1MjAxNGl0IHRvb2sgMTUgbW9udGhzIHRvIHNlbmQgYWxsIGl0cyBmbHlieSBkYXRhIGhvbWUhJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ01pc3Npb24gcGxhbm5lcnMgcHJpb3JpdGl6ZSBhbmQgcXVldWUgc2NpZW5jZSBwYWNrZXRzIGp1c3QgbGlrZSBuZXR3b3JrIGVuZ2luZWVycyBtYW5hZ2UgYmFuZHdpZHRoIGR1cmluZyBlbWVyZ2VuY2llcy4nLFxuICAgIGdsb3NzYXJ5OiB7XG4gICAgICB0ZXJtOiAnS3VpcGVyIEJlbHQnLFxuICAgICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgICAnQSBodWdlIGRvbnV0LXNoYXBlZCByaW5nIG9mIGljeSB3b3JsZHMgYmV5b25kIE5lcHR1bmVcdTIwMTlzIG9yYml0LCBsZWZ0IG92ZXIgZnJvbSB3aGVuIHRoZSBTb2xhciBTeXN0ZW0gZm9ybWVkIDQuNiBiaWxsaW9uIHllYXJzIGFnby4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZveWFnZXIxJyxcbiAgICBpbmRleDogMTAsXG4gICAgbmFtZTogJ1ZveWFnZXIgMScsXG4gICAgc3VidGl0bGU6ICdJbnRlcnN0ZWxsYXIgU3BhY2UgUGlvbmVlcicsXG4gICAgbGlnaHRUaW1lTGFiZWw6ICcyMisgaHInLFxuICAgIGxpZ2h0VGltZU1pbnV0ZXM6IDEzNjAuMCxcbiAgICBhdURpc3RhbmNlOiAnMTY0KyBBVScsXG4gICAga21EaXN0YW5jZTogJzI0LjUrIGJpbGxpb24ga20nLFxuICAgIHNwcml0ZUtleTogJ3ZveWFnZXIxJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdm95YWdlcjEucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmZmQ3NDAnLFxuICAgIGRpc3BsYXlTY2FsZTogMC42MixcbiAgICBsZWdEaXN0YW5jZTogMTU1MCxcbiAgICBzeW5jSGl0c1JlcXVpcmVkOiAzLFxuICAgIG5lZWRsZVNwZWVkOiAxLjIsXG4gICAgdGFyZ2V0V2lkdGg6IDAuMTgsXG4gICAgcmVxdWlyZUJhbmRMb2NrOiB0cnVlLFxuICAgIHByb2JlTmFtZTogJ1ZveWFnZXIgMSBJbnRlcnN0ZWxsYXIgTWlzc2lvbicsXG4gICAgcHJvYmVBZ2VuY3k6ICdOQVNBIEpQTCcsXG4gICAgcHJvYmVGYWN0OlxuICAgICAgJ0xhdW5jaGVkIGluIDE5NzcsIFZveWFnZXIgMSBpcyBodW1hbml0eVx1MjAxOXMgZmFydGhlc3Qgc3BhY2VjcmFmdFx1MjAxNGNhcnJ5aW5nIHRoZSBHb2xkZW4gUmVjb3JkIHdpdGggRWFydGhcdTIwMTlzIG11c2ljIGFuZCBncmVldGluZ3MgaW50byBpbnRlcnN0ZWxsYXIgc3BhY2UhJyxcbiAgICBzY2llbmNlSGlnaGxpZ2h0OlxuICAgICAgJ0EgcGhvdG9uIGxlYXZpbmcgdGhlIFN1biB0YWtlcyBvdmVyIDIyIGhvdXJzIChuZWFybHkgYW4gZW50aXJlIEVhcnRoIGRheSEpIHRvIGNhdGNoIHVwIHRvIFZveWFnZXIgMSwgbWFraW5nIGEgcm91bmQtdHJpcCBtZXNzYWdlIHRha2UgYWxtb3N0IDIgZnVsbCBkYXlzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdXaGVuIFZveWFnZXIgMVx1MjAxOXMgZmxpZ2h0IGNvbXB1dGVyIGdsaXRjaGVkIGluIDIwMjMsIGVuZ2luZWVycyBkaWFnbm9zZWQgYW5kIHBhdGNoZWQgaXRzIDE5NzBzIG1lbW9yeSBmcm9tIDI0IGJpbGxpb24ga20gYXdheVx1MjAxNHdhaXRpbmcgNDUgaG91cnMgYWZ0ZXIgZWFjaCB0ZXN0IGNvbW1hbmQhJyxcbiAgICBnbG9zc2FyeToge1xuICAgICAgdGVybTogJ0hlbGlvcGF1c2UnLFxuICAgICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgICAnVGhlIG91dGVyIGJvdW5kYXJ5IHdoZXJlIHRoZSBTdW5cdTIwMTlzIHNvbGFyIHdpbmQgYnViYmxlIGVuZHMgYW5kIHRydWUgaW50ZXJzdGVsbGFyIHNwYWNlIGJldHdlZW4gdGhlIHN0YXJzIGJlZ2lucy4nLFxuICAgIH0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRQb3B1cERhdGE+ID0ge1xuICBsaWdodF90aW1lX2ludHJvOiB7XG4gICAgaWQ6ICdsaWdodF90aW1lX2ludHJvJyxcbiAgICBiYWRnZTogJ01JU1NJT04gQlJJRUZJTkcgXHUyMDIyIENPTkNFUFQgMScsXG4gICAgdGl0bGU6ICdIb3cgRmFzdCBJcyBhIEJlYW0gb2YgTGlnaHQ/JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0xpZ2h0IHppcHMgdGhyb3VnaCBlbXB0eSBzcGFjZSBhdCAyOTksNzkyIGttIHBlciBzZWNvbmRcdTIwMTRmYXN0IGVub3VnaCB0byBjaXJjbGUgRWFydGggNy41IHRpbWVzIGluIE9ORSBzZWNvbmQhIFlldCBzcGFjZSBpcyBzbyBodWdlIHRoYXQgc3VubGlnaHQgc3RpbGwgbmVlZHMgbWludXRlcyBvciBob3VycyB0byByZWFjaCBlYWNoIHBsYW5ldC4nLFxuICAgIGtleVRlcm06ICdBc3Ryb25vbWljYWwgVW5pdCAoQVUpJyxcbiAgICBrZXlUZXJtTWVhbmluZzpcbiAgICAgICcxIEFVIGlzIHRoZSBhdmVyYWdlIGRpc3RhbmNlIGZyb20gRWFydGggdG8gdGhlIFN1biAoMTUwIG1pbGxpb24ga20pLiBXYXRjaCB0aGUgQVUgJiBMaWdodC1UaW1lIHJhaWwgYXQgdGhlIHRvcCBhcyB5b3UgZmx5IScsXG4gICAgdGlwOiAnQ29sbGVjdCBnbG93aW5nIGdvbGQgRGF0YSBQYWNrZXRzIG9uIHRoZSBmcmVxdWVuY3kgbGFuZXMgdG8gZWFybiBEYXRhIFBvaW50cyBhbmQgcmVjaGFyZ2UgUGhvdG9uIEZ1ZWwuJyxcbiAgfSxcbiAgZmlyc3RfY2FsaWJyYXRpb246IHtcbiAgICBpZDogJ2ZpcnN0X2NhbGlicmF0aW9uJyxcbiAgICBiYWRnZTogJ1NZU1RFTSBVTkxPQ0tFRCBcdTIwMjIgUkVMQVkgQ0FMSUJSQVRJT04nLFxuICAgIHRpdGxlOiAnU3luY2luZyBhbiBJbnRlcnBsYW5ldGFyeSBSZWxheScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdZb3UgaGF2ZSBhcnJpdmVkIGF0IE1lcmN1cnkhIFRvIGxvY2sgeW91ciBwaG90b24gYmVhbSBvbnRvIGEgcGxhbmV0YXJ5IHJlbGF5IGRpc2gsIHdhdGNoIHRoZSBzd2VlcGluZyBjeWFuIHBoYXNlIG5lZWRsZSBhbmQgdHJpZ2dlciBTWU5DIHdoZW4gaXQgZW50ZXJzIHRoZSBncmVlbiB0YXJnZXQgd2luZG93LicsXG4gICAga2V5VGVybTogJ1BoYXNlIFN5bmNocm9uaXphdGlvbicsXG4gICAga2V5VGVybU1lYW5pbmc6XG4gICAgICAnTWF0Y2hpbmcgdGhlIHRpbWluZyBvZiB5b3VyIGxpZ2h0IHB1bHNlIHRvIHRoZSByZWNlaXZpbmcgYW50ZW5uYSBzbyBzY2llbnRpZmljIHByb2JlIGRhdGEgdHJhbnNtaXRzIGNsZWFubHkgd2l0aG91dCBzdGF0aWMuJyxcbiAgICB0aXA6ICdNaXNzaW5nIGEgc3luYyBkcmFpbnMgUGhvdG9uIEZ1ZWwuIEhpdCB0aGUgZ3JlZW4gem9uZSB0byB0cmlnZ2VyIGEgQnVyc3QgQmxvb20gYW5kIHVubG9jayB0aGUgUHJvYmUtRmFjdCBEb3NzaWVyIScsXG4gIH0sXG4gIHNvbGFyX3dlYXRoZXI6IHtcbiAgICBpZDogJ3NvbGFyX3dlYXRoZXInLFxuICAgIGJhZGdlOiAnSEFaQVJEIEFMRVJUIFx1MjAyMiBTUEFDRSBXRUFUSEVSJyxcbiAgICB0aXRsZTogJ1NvbGFyIFBsYXNtYSBJbnRlcmZlcmVuY2UgRGV0ZWN0ZWQnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2F0Y2ggb3V0IGZvciBzd2lybGluZyByZWQtbWFnZW50YSBwbGFzbWEgc3Rvcm1zISBSZWFsIHNwYWNlY3JhZnQgZmFjZSBidXJzdHMgb2YgY2hhcmdlZCBzb2xhciBwYXJ0aWNsZXMgdGhhdCBzY3JhbWJsZSByYWRpbyB3YXZlcyBhbmQgc2xvdyBkb3duIGRhdGEgdHJhbnNtaXNzaW9ucy4nLFxuICAgIGtleVRlcm06ICdTcGFjZSBXZWF0aGVyJyxcbiAgICBrZXlUZXJtTWVhbmluZzpcbiAgICAgICdTdHJlYW1zIG9mIHNvbGFyIHdpbmQgYW5kIG1hZ25ldGljIHN0b3JtcyBmcm9tIHRoZSBTdW4gdGhhdCBjYW4gZGlzcnVwdCBzcGFjZWNyYWZ0IHJhZGlvcywgR1BTIHNhdGVsbGl0ZXMsIGFuZCBwb3dlciBncmlkcy4nLFxuICAgIHRpcDogJ0xvb2sgZm9yIHRoZSByZWQgd2FybmluZyBsYW5lIGFoZWFkIGFuZCBzdGVlciB0byBhIGNsZWFyIGZyZXF1ZW5jeSBiYW5kIChXL1MsIFx1MjE5MS9cdTIxOTMsIG9yIHRhcCBhIGxhbmUpLiBDb2xsaWRpbmcgZHJhaW5zIFBob3RvbiBGdWVsIGFuZCB0cmlnZ2VycyBhIGJyaWVmIFNwZWVkIFJlc2V0IScsXG4gIH0sXG4gIGRzbl91cGdyYWRlOiB7XG4gICAgaWQ6ICdkc25fdXBncmFkZScsXG4gICAgYmFkZ2U6ICdSRUFMLVdPUkxEIFRPT0wgVU5MT0NLRUQgXHUyMDIyIERFRVAgU1BBQ0UgTkVUV09SSycsXG4gICAgdGl0bGU6ICdEU04gVGVsZW1ldHJ5ICYgQ2FycmllciBCYW5kIExvY2tpbmcnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnWW91IGFyZSBlbnRlcmluZyB0aGUgT3V0ZXIgU29sYXIgU3lzdGVtISBQYXN0IE1hcnMsIHNpZ25hbHMgZ3JvdyAyNVx1MDBENyBmYWludGVyLiBZb3VyIEhVRCBub3cgYWN0aXZhdGVzIGxpdmUgU2lnbmFsLXRvLU5vaXNlIFJhdGlvIChTTlIpIHRlbGVtZXRyeSBhbmQgQ2FycmllciBCYW5kIExvY2tpbmcuJyxcbiAgICBrZXlUZXJtOiAnQ2FycmllciBGcmVxdWVuY3kgQmFuZCAoTCAvIFggLyBLYSknLFxuICAgIGtleVRlcm1NZWFuaW5nOlxuICAgICAgJ05BU0FcdTIwMTlzIERlZXAgU3BhY2UgTmV0d29yayB0dW5lcyBnaWFudCBkaXNoIGFudGVubmFzIHRvIHNwZWNpZmljIHJhZGlvIGJhbmRzIChsaWtlIFgtQmFuZCBvciBLYS1CYW5kKSB0byBzZXBhcmF0ZSB3ZWFrIHNwYWNlY3JhZnQgd2hpc3BlcnMgZnJvbSBjb3NtaWMgbm9pc2UuJyxcbiAgICB0aXA6ICdEdXJpbmcgb3V0ZXItcGxhbmV0IGNhbGlicmF0aW9ucywgbW92ZSB5b3VyIHBob3RvbiBpbnRvIHRoZSBoaWdobGlnaHRlZCB0YXJnZXQgQmFuZCBCRUZPUkUgaGl0dGluZyBTWU5DIScsXG4gIH0sXG59O1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY2xhc3MgU2Z4TWFuYWdlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGhvdG9uX3B1bHNlX3ZveWFnZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9kZWVwX3NwYWNlX2JnbS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kQnVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IGJ1czogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgYnVzIH07XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2NjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDk4MCwgbm93ICsgMC4wNik7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDc1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA4KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QmFuZFN3aXRjaChiYW5kSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VGcmVxcyA9IFs2MjAsIDQ4MCwgMzYwXTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIGNvbnN0IGYgPSBiYXNlRnJlcXNbYmFuZEluZGV4XSA/PyA0ODA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmICogMS4xOCwgbm93ICsgMC4wNTUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA2NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNyk7XG4gIH1cblxuICBwdWJsaWMgcGxheVB1bHNlQm9vc3QoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuXG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc2MCwgbm93ICsgMC4xOCk7XG5cbiAgICBvc2MyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQ4MCwgbm93KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExNDAsIG5vdyArIDAuMTYpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIyLCBub3cgKyAwLjAzKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBvc2MyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG5cbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2MyLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yNSk7XG4gICAgb3NjMi5zdG9wKG5vdyArIDAuMjUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb2xsZWN0UGFja2V0KCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGZyZXFzID0gWzg4MCwgMTMxOC41XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA1NTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXJuaW5nUGluZygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBbMCwgMC4xMV0uZm9yRWFjaCgob2Zmc2V0KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0ID0gbm93ICsgb2Zmc2V0O1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4NDAsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDUyMCwgdCArIDAuMDgpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTMsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjA5KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4wOTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlIYXphcmRIaXQoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBMb3cgaW1wYWN0IGRyb3BcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTgsIG5vdyArIDAuMjgpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjMpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMzEpO1xuXG4gICAgLy8gRmlsdGVyZWQgc3RhdGljIGJ1cnN0XG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjIpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqICgxIC0gaSAvIGJ1ZmZlclNpemUpO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDExMDAsIG5vdyk7XG4gICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBuR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMik7XG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KG5HYWluKTtcbiAgICBuR2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3luY0hpdChzdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBiYXNlID0gNTIzLjI1ICogTWF0aC5wb3coMS4xOCwgc3RlcCk7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlICogMS41LCBub3cgKyAwLjE2KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yMik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yMyk7XG4gIH1cblxuICBwdWJsaWMgcGxheU1pbGVzdG9uZUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIC8vIFJhZGlhbnQgQ21hajkgYXJwZWdnaWF0ZWQgaGFybW9uaWMgYmxvb21cbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCA5ODcuNzcsIDExNzQuNjZdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNTU7XG4gICAgICBvc2MudHlwZSA9IGkgJSAyID09PSAwID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHQgKyAwLjAzKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC41NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNTgpO1xuICAgIH0pO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzZnggPSBuZXcgU2Z4TWFuYWdlcigpO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBQZXJzaXN0ZW50U2F2ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAncGhvdG9uX3B1bHNlX3ZveWFnZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogUGVyc2lzdGVudFNhdmUgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgdW5sb2NrZWRNaWxlc3RvbmVzOiBbJ3N1biddLFxuICBiZXN0Q29tcGxldGVkQ291bnQ6IDAsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFZveWFnZVNhdmUoKTogUHJvbWlzZTxQZXJzaXN0ZW50U2F2ZT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFBlcnNpc3RlbnRTYXZlPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgdW5sb2NrZWRNaWxlc3RvbmVzOiBbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkTWlsZXN0b25lc10gfTtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwLFxuICAgICAgdW5sb2NrZWRNaWxlc3RvbmVzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZE1pbGVzdG9uZXMpXG4gICAgICAgID8gQXJyYXkuZnJvbShuZXcgU2V0KFsnc3VuJywgLi4ucmF3LnVubG9ja2VkTWlsZXN0b25lcy5maWx0ZXIoKHgpID0+IHR5cGVvZiB4ID09PSAnc3RyaW5nJyldKSlcbiAgICAgICAgOiBbJ3N1biddLFxuICAgICAgYmVzdENvbXBsZXRlZENvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RDb21wbGV0ZWRDb3VudClcbiAgICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmJlc3RDb21wbGV0ZWRDb3VudCkpXG4gICAgICAgIDogMCxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIHVubG9ja2VkTWlsZXN0b25lczogWy4uLkRFRkFVTFRfU0FWRS51bmxvY2tlZE1pbGVzdG9uZXNdIH07XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVWb3lhZ2VQcm9ncmVzcyhkYXRhOiBQZXJzaXN0ZW50U2F2ZSk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIHF1b3RhIC8gaG9zdCBlcnJvcnMgZ3JhY2VmdWxseVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQkFORF9MQUJFTFMsIE1JTEVTVE9ORVMgfSBmcm9tICcuLi9kYXRhL21pbGVzdG9uZXMnO1xuaW1wb3J0IHtcbiAgQ2FycmllckJhbmQsXG4gIENvbmNlcHRQb3B1cERhdGEsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNaWxlc3RvbmVEYXRhLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uVHV0b3JpYWxDb21wbGV0ZTogKCkgPT4gdm9pZDtcbiAgb25EaXNtaXNzQ29uY2VwdDogKCkgPT4gdm9pZDtcbiAgb25Db250aW51ZUZyb21Eb3NzaWVyOiAoKSA9PiB2b2lkO1xuICBvblJldHJ5TWlsZXN0b25lOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRWb3lhZ2U6ICgpID0+IHZvaWQ7XG4gIG9uQWN0aW9uQnV0dG9uOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uU2VsZWN0QmFuZDogKGJhbmQ6IENhcnJpZXJCYW5kKSA9PiB2b2lkO1xuICBvblBhdXNlRm9yQXJjaGl2ZTogKHBhdXNlZDogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuY29uc3QgVFVUT1JJQUxfU1RFUFMgPSBbXG4gIHtcbiAgICBzdGVwOiAnU1RFUCAxIE9GIDMgXHUyMDIyIFlPVVIgTUlTU0lPTicsXG4gICAgdGl0bGU6ICdSaWRlIGEgQmVhbSBvZiBMaWdodCBBY3Jvc3MgdGhlIFNvbGFyIFN5c3RlbScsXG4gICAgYm9keTogJ1lvdSBhcmUgYSByZWxhdGl2aXN0aWMgcGhvdG9uIGRlcGFydGluZyB0aGUgU3VuIGF0IDI5OSw3OTIga20vcy4gRXZlbiBhdCB0aGUgZmFzdGVzdCBzcGVlZCBpbiB0aGUgdW5pdmVyc2UsIGxpZ2h0IHRha2VzIG1pbnV0ZXNcdTIwMTRhbmQgdGhlbiBob3Vyc1x1MjAxNHRvIHJlYWNoIGV2ZXJ5IHBsYW5ldCBhbmQgVm95YWdlciAxIScsXG4gICAgdmlzdWFsOiAnXHUyNjAwXHVGRTBGIDAgbWluICBcdTIxOTIgIFx1RDgzQ1x1REYwRCA4LjMgbWluICBcdTIxOTIgIFx1RDgzRVx1REU5MCAxLjMgaHIgIFx1MjE5MiAgXHVEODNEXHVERUYwXHVGRTBGIDIyKyBocicsXG4gICAgY3RhOiAnTmV4dDogQ29udHJvbHMnLFxuICB9LFxuICB7XG4gICAgc3RlcDogJ1NURVAgMiBPRiAzIFx1MjAyMiBTVEVFUiAmIFBVTFNFJyxcbiAgICB0aXRsZTogJ1N3aXRjaCBGcmVxdWVuY3kgQmFuZHMgJiBCb29zdCBGb3J3YXJkJyxcbiAgICBib2R5OiAnTW92ZSBiZXR3ZWVuIDMgcmFkaW8gZnJlcXVlbmN5IGxhbmVzIChMLUJhbmQsIFgtQmFuZCwgS2EtQmFuZCkgdG8gY29sbGVjdCBnb2xkZW4gRGF0YSBQYWNrZXRzIGZvciBQaG90b24gRnVlbCBhbmQgZG9kZ2UgcmVkIFNvbGFyIFBsYXNtYSBTdG9ybXMgdGhhdCBjYXVzZSBhIFNwZWVkIFJlc2V0LicsXG4gICAgdmlzdWFsRGVza3RvcDogJ0tleXM6IFcgLyBTIG9yIFx1MjE5MSAvIFx1MjE5MyB0byBTd2l0Y2ggQmFuZHMgIFx1MjAyMiAgU1BBQ0UgdG8gUHVsc2UgQm9vc3QnLFxuICAgIHZpc3VhbFRvdWNoOiAnVG91Y2g6IFRhcCBBbnkgRnJlcXVlbmN5IExhbmUgdG8gU3RlZXIgIFx1MjAyMiAgVGFwIFBVTFNFIHRvIEJvb3N0JyxcbiAgICBjdGE6ICdOZXh0OiBSZWxheSBTeW5jJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6ICdTVEVQIDMgT0YgMyBcdTIwMjIgQ0FMSUJSQVRFICYgVU5MT0NLJyxcbiAgICB0aXRsZTogJ1N5bmMgUGxhbmV0YXJ5IFJlbGF5cyBmb3IgUHJvYmUgRG9zc2llcnMnLFxuICAgIGJvZHk6ICdBdCBlYWNoIHBsYW5ldCwgd2F0Y2ggdGhlIHN3ZWVwaW5nIGN5YW4gcGhhc2UgbmVlZGxlIGFuZCB0cmlnZ2VyIFNZTkMgaW5zaWRlIHRoZSBncmVlbiB0YXJnZXQgd2luZG93LiBDb21wbGV0ZSB0aGUgc3luYyB0byB0cmlnZ2VyIGEgQnVyc3QgQmxvb20gYW5kIHVubG9jayByZWFsIE5BU0Egc3BhY2VjcmFmdCBmYWN0cyEnLFxuICAgIHZpc3VhbDogJ1x1RDgzQ1x1REZBRiBIaXQgdGhlIEdyZWVuIFN5bmMgV2luZG93ICBcdTIxOTIgIFx1MjcyOCBCdXJzdCBCbG9vbSAgXHUyMTkyICBcdUQ4M0RcdURDQzIgUHJvYmUgRG9zc2llcicsXG4gICAgY3RhOiAnRGVwYXJ0IHRoZSBTdW4hJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlOiBib29sZWFuO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgdW5sb2NrZWRJZHMgPSBuZXcgU2V0PHN0cmluZz4oWydzdW4nXSk7XG4gIHByaXZhdGUgYXJjaGl2ZU9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UGhhc2UgPSAnJztcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbWVsaW5lVHJhY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvdXRMaWdodFRpbWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvdXRBdTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZnVlbEZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZ1ZWxWYWx1ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVWYWx1ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmVsb2NpdHlCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHNuUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNuclZhbHVlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYW5kVmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGFyY2hpdmVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdHJhbnNpdEJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHVsc2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xIaW50OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNhbGliUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhbGliVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhbGliUGlwczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FsaWJCYW5kUmVxOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYWxpYlRhcmdldDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FsaWJOZWVkbGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhbGliU3luY0J0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENhcmQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHwgJ29udG91Y2hzdGFydCcgaW4gd2luZG93KTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5yZXFFbCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkUm9vdCA9IHRoaXMucmVxRWwoJ2h1ZC1yb290Jyk7XG4gICAgdGhpcy50aW1lbGluZVRyYWNrID0gdGhpcy5yZXFFbCgndGltZWxpbmUtdHJhY2snKTtcbiAgICB0aGlzLnJlYWRvdXRMaWdodFRpbWUgPSB0aGlzLnJlcUVsKCdyZWFkb3V0LWxpZ2h0LXRpbWUnKTtcbiAgICB0aGlzLnJlYWRvdXRBdSA9IHRoaXMucmVxRWwoJ3JlYWRvdXQtYXUnKTtcbiAgICB0aGlzLmZ1ZWxGaWxsID0gdGhpcy5yZXFFbCgnZnVlbC1maWxsJyk7XG4gICAgdGhpcy5mdWVsVmFsdWUgPSB0aGlzLnJlcUVsKCdmdWVsLXZhbHVlJyk7XG4gICAgdGhpcy5zY29yZVZhbHVlID0gdGhpcy5yZXFFbCgnc2NvcmUtdmFsdWUnKTtcbiAgICB0aGlzLnZlbG9jaXR5QmFkZ2UgPSB0aGlzLnJlcUVsKCd2ZWxvY2l0eS1iYWRnZScpO1xuICAgIHRoaXMuZHNuUGFuZWwgPSB0aGlzLnJlcUVsKCdkc24tcGFuZWwnKTtcbiAgICB0aGlzLnNuclZhbHVlID0gdGhpcy5yZXFFbCgnc25yLXZhbHVlJyk7XG4gICAgdGhpcy5iYW5kVmFsdWUgPSB0aGlzLnJlcUVsKCdiYW5kLXZhbHVlJyk7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5yZXFFbCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmFyY2hpdmVCdG4gPSB0aGlzLnJlcUVsKCdidG4tYXJjaGl2ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50cmFuc2l0QmFyID0gdGhpcy5yZXFFbCgndHJhbnNpdC1iYXInKTtcbiAgICB0aGlzLnB1bHNlQnRuID0gdGhpcy5yZXFFbCgnYnRuLXB1bHNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jb250cm9sSGludCA9IHRoaXMucmVxRWwoJ2NvbnRyb2wtaGludCcpO1xuXG4gICAgdGhpcy5jYWxpYlBhbmVsID0gdGhpcy5yZXFFbCgnY2FsaWItcGFuZWwnKTtcbiAgICB0aGlzLmNhbGliVGl0bGUgPSB0aGlzLnJlcUVsKCdjYWxpYi10aXRsZScpO1xuICAgIHRoaXMuY2FsaWJQaXBzID0gdGhpcy5yZXFFbCgnY2FsaWItcGlwcycpO1xuICAgIHRoaXMuY2FsaWJCYW5kUmVxID0gdGhpcy5yZXFFbCgnY2FsaWItYmFuZC1yZXEnKTtcbiAgICB0aGlzLmNhbGliVGFyZ2V0ID0gdGhpcy5yZXFFbCgnY2FsaWItdGFyZ2V0Jyk7XG4gICAgdGhpcy5jYWxpYk5lZWRsZSA9IHRoaXMucmVxRWwoJ2NhbGliLW5lZWRsZScpO1xuICAgIHRoaXMuY2FsaWJTeW5jQnRuID0gdGhpcy5yZXFFbCgnYnRuLXN5bmMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcCA9IHRoaXMucmVxRWwoJ21vZGFsLWJhY2tkcm9wJyk7XG4gICAgdGhpcy5tb2RhbENhcmQgPSB0aGlzLnJlcUVsKCdtb2RhbC1jYXJkJyk7XG4gICAgdGhpcy50b2FzdEVsID0gdGhpcy5yZXFFbCgnaHVkLXRvYXN0Jyk7XG5cbiAgICB0aGlzLmJ1aWxkVGltZWxpbmVOb2RlcygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlQ29udHJvbEhpbnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVxRWwoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgSFVEIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpbWVsaW5lTm9kZXMoKTogdm9pZCB7XG4gICAgdGhpcy50aW1lbGluZVRyYWNrLmlubmVySFRNTCA9ICcnO1xuICAgIE1JTEVTVE9ORVMuZm9yRWFjaCgobSkgPT4ge1xuICAgICAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgbm9kZS5jbGFzc05hbWUgPSAndGwtbm9kZSc7XG4gICAgICBub2RlLmRhdGFzZXQuaW5kZXggPSBTdHJpbmcobS5pbmRleCk7XG4gICAgICBub2RlLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0bC1kb3RcIj48L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwidGwtbmFtZVwiPiR7bS5uYW1lID09PSAnVGhlIFN1bicgPyAnU3VuJyA6IG0ubmFtZX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwidGwtdGltZVwiPiR7bS5saWdodFRpbWVMYWJlbH08L3NwYW4+XG4gICAgICBgO1xuICAgICAgdGhpcy50aW1lbGluZVRyYWNrLmFwcGVuZENoaWxkKG5vZGUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5yZXFFbCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgb3ZlcmxheSBjYXJkIHRvIHN0YXJ0IGNsZWFubHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0KCdidXR0b24nKSkgcmV0dXJuO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucHVsc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQWN0aW9uQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbGliU3luY0J0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BY3Rpb25CdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRWaXN1YWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5hcmNoaXZlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLm9wZW5Eb3NzaWVyQXJjaGl2ZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gUXVpY2sgdG91Y2ggYmFuZCBidXR0b25zIGZvciBwb3J0cmFpdC9tb2JpbGUgZXJnb25vbWljcyBpbnNpZGUgY2FsaWJyYXRpb24gd2hlbiBiYW5kLWxvY2sgaXMgYWN0aXZlXG4gICAgdGhpcy5jYWxpYkJhbmRSZXEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNvbnN0IHRhcmdldEJhbmQgPSBOdW1iZXIodGhpcy5jYWxpYkJhbmRSZXEuZGF0YXNldC50YXJnZXRCYW5kKTtcbiAgICAgIGlmICh0YXJnZXRCYW5kID09PSAwIHx8IHRhcmdldEJhbmQgPT09IDEgfHwgdGFyZ2V0QmFuZCA9PT0gMikge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdEJhbmQodGFyZ2V0QmFuZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRWaXN1YWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcgTXV0ZWQnIDogJ1x1RDgzRFx1REQwQSBBdWRpbyc7XG4gICAgdGhpcy5tdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0VW5sb2NrZWRNaWxlc3RvbmVzKGlkczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja2VkSWRzID0gbmV3IFNldChbJ3N1bicsIC4uLmlkc10pO1xuICAgIHRoaXMuYXJjaGl2ZUJ0bi50ZXh0Q29udGVudCA9IGBcdUQ4M0RcdURDQzIgRG9zc2llcnMgKCR7dGhpcy51bmxvY2tlZElkcy5zaXplfS8ke01JTEVTVE9ORVMubGVuZ3RofSlgO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb250cm9sSGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1RvdWNoRGV2aWNlKSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gJ1RhcCBhIGZyZXF1ZW5jeSBsYW5lIHRvIHN0ZWVyIFx1MjAyMiBUYXAgUFVMU0UgdG8gYm9vc3QnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gJ1cgLyBTIG9yIFx1MjE5MSAvIFx1MjE5MyBTd2l0Y2ggQmFuZCBcdTIwMjIgU1BBQ0UgUHVsc2UgQm9vc3QnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCB2YXJpYW50OiAnaW5mbycgfCAnd2FybicgfCAnZ29vZCcgPSAnaW5mbycpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc05hbWUgPSBgaHVkLXRvYXN0IHZpc2libGUgdG9hc3QtJHt2YXJpYW50fWA7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDIyMDApO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gc3RhdGUucGhhc2UgPT09ICd0aXRsZSc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcblxuICAgIGlmIChpc1RpdGxlKSByZXR1cm47XG5cbiAgICAvLyBMaWdodC10aW1lICYgQVUgcmVhZG91dHNcbiAgICB0aGlzLnJlYWRvdXRMaWdodFRpbWUudGV4dENvbnRlbnQgPSB0aGlzLmZvcm1hdExpZ2h0VGltZShzdGF0ZS5jdXJyZW50TGlnaHRUaW1lTWluKTtcbiAgICB0aGlzLnJlYWRvdXRBdS50ZXh0Q29udGVudCA9IGAke3N0YXRlLmN1cnJlbnRBdS50b0ZpeGVkKDIpfSBBVWA7XG5cbiAgICAvLyBGdWVsIGJhclxuICAgIGNvbnN0IGZ1ZWxQY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc3RhdGUuZnVlbCkpKTtcbiAgICB0aGlzLmZ1ZWxGaWxsLnN0eWxlLndpZHRoID0gYCR7ZnVlbFBjdH0lYDtcbiAgICB0aGlzLmZ1ZWxWYWx1ZS50ZXh0Q29udGVudCA9IGAke2Z1ZWxQY3R9JWA7XG4gICAgdGhpcy5mdWVsRmlsbC5jbGFzc0xpc3QudG9nZ2xlKCdmdWVsLWxvdycsIGZ1ZWxQY3QgPD0gMjUpO1xuXG4gICAgLy8gU2NvcmVcbiAgICB0aGlzLnNjb3JlVmFsdWUudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zY29yZS50b0xvY2FsZVN0cmluZygpfSBQVFNgO1xuXG4gICAgLy8gVmVsb2NpdHkgc3RhdHVzIGJhZGdlXG4gICAgaWYgKHN0YXRlLnNwZWVkRmFjdG9yIDwgMC43KSB7XG4gICAgICB0aGlzLnZlbG9jaXR5QmFkZ2UudGV4dENvbnRlbnQgPSAnU1BFRUQgUkVTRVQnO1xuICAgICAgdGhpcy52ZWxvY2l0eUJhZGdlLmNsYXNzTmFtZSA9ICd2ZWwtYmFkZ2UgdmVsLXJlc2V0JztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnBsYXllci5ib29zdGluZykge1xuICAgICAgdGhpcy52ZWxvY2l0eUJhZGdlLnRleHRDb250ZW50ID0gJ1BVTFNFIEJPT1NUJztcbiAgICAgIHRoaXMudmVsb2NpdHlCYWRnZS5jbGFzc05hbWUgPSAndmVsLWJhZGdlIHZlbC1ib29zdCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmVsb2NpdHlCYWRnZS50ZXh0Q29udGVudCA9ICcxLjAwIGMnO1xuICAgICAgdGhpcy52ZWxvY2l0eUJhZGdlLmNsYXNzTmFtZSA9ICd2ZWwtYmFkZ2UnO1xuICAgIH1cblxuICAgIC8vIERTTiBSZWFsLVdvcmxkIFRlbGVtZXRyeSBQYW5lbCAodW5sb2NrcyBhdCBKdXBpdGVyKylcbiAgICB0aGlzLmRzblBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdGF0ZS5kc25VbmxvY2tlZCk7XG4gICAgaWYgKHN0YXRlLmRzblVubG9ja2VkKSB7XG4gICAgICB0aGlzLnNuclZhbHVlLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc25yRGIudG9GaXhlZCgxKX0gZEJgO1xuICAgICAgdGhpcy5iYW5kVmFsdWUudGV4dENvbnRlbnQgPSBCQU5EX0xBQkVMU1tzdGF0ZS5wbGF5ZXIuYmFuZF0gPz8gJ1gtQkFORCc7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIG1pbGVzdG9uZSB0aW1lbGluZSBub2Rlc1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy50aW1lbGluZVRyYWNrLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcudGwtbm9kZScpO1xuICAgIG5vZGVzLmZvckVhY2goKG5vZGUpID0+IHtcbiAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihub2RlLmRhdGFzZXQuaW5kZXgpO1xuICAgICAgY29uc3QgaXNEb25lID0gaWR4IDwgc3RhdGUubWlsZXN0b25lSW5kZXggfHwgKGlkeCA9PT0gc3RhdGUubWlsZXN0b25lSW5kZXggJiYgc3RhdGUucGhhc2UgPT09ICd2aWN0b3J5Jyk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBpZHggPT09IHN0YXRlLm1pbGVzdG9uZUluZGV4O1xuICAgICAgbm9kZS5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgaXNEb25lKTtcbiAgICAgIG5vZGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaXNDdXJyZW50KTtcbiAgICAgIC8vIEtlZXAgbmVhcmJ5IG1pbGVzdG9uZXMgaGlnaGxpZ2h0ZWQgZm9yIG5hcnJvdyBzY3JlZW5zXG4gICAgICBub2RlLmNsYXNzTGlzdC50b2dnbGUoJ25lYXJieScsIE1hdGguYWJzKGlkeCAtIHN0YXRlLm1pbGVzdG9uZUluZGV4KSA8PSAxKTtcbiAgICB9KTtcblxuICAgIC8vIEJvdHRvbSBiYXJzOiBUcmFuc2l0IHZzIENhbGlicmF0aW5nXG4gICAgY29uc3Qgc2hvd1RyYW5zaXQgPSBzdGF0ZS5waGFzZSA9PT0gJ3RyYW5zaXQnO1xuICAgIGNvbnN0IHNob3dDYWxpYiA9IHN0YXRlLnBoYXNlID09PSAnY2FsaWJyYXRpbmcnO1xuICAgIHRoaXMudHJhbnNpdEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd1RyYW5zaXQpO1xuICAgIHRoaXMuY2FsaWJQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0NhbGliKTtcblxuICAgIGlmIChzaG93Q2FsaWIpIHtcbiAgICAgIGNvbnN0IG0gPSBNSUxFU1RPTkVTW3N0YXRlLmNhbGlicmF0aW9uLm1pbGVzdG9uZUluZGV4XSA/PyBNSUxFU1RPTkVTWzBdO1xuICAgICAgdGhpcy5jYWxpYlRpdGxlLnRleHRDb250ZW50ID0gYCR7bS5uYW1lLnRvVXBwZXJDYXNlKCl9IFJFTEFZIFx1MjAyMiAke20ubGlnaHRUaW1lTGFiZWx9YDtcbiAgICAgIHRoaXMuY2FsaWJQaXBzLnRleHRDb250ZW50ID0gYFNZTkMgJHtzdGF0ZS5jYWxpYnJhdGlvbi5oaXRzQ29tcGxldGVkfSAvICR7c3RhdGUuY2FsaWJyYXRpb24uaGl0c1JlcXVpcmVkfWA7XG5cbiAgICAgIC8vIFRhcmdldCB3aW5kb3cgJiBuZWVkbGVcbiAgICAgIGNvbnN0IGxlZnRQY3QgPSBzdGF0ZS5jYWxpYnJhdGlvbi50YXJnZXRTdGFydCAqIDEwMDtcbiAgICAgIGNvbnN0IHdpZHRoUGN0ID0gKHN0YXRlLmNhbGlicmF0aW9uLnRhcmdldEVuZCAtIHN0YXRlLmNhbGlicmF0aW9uLnRhcmdldFN0YXJ0KSAqIDEwMDtcbiAgICAgIHRoaXMuY2FsaWJUYXJnZXQuc3R5bGUubGVmdCA9IGAke2xlZnRQY3R9JWA7XG4gICAgICB0aGlzLmNhbGliVGFyZ2V0LnN0eWxlLndpZHRoID0gYCR7d2lkdGhQY3R9JWA7XG4gICAgICB0aGlzLmNhbGliTmVlZGxlLnN0eWxlLmxlZnQgPSBgJHtzdGF0ZS5jYWxpYnJhdGlvbi5uZWVkbGVQb3MgKiAxMDB9JWA7XG5cbiAgICAgIGNvbnN0IGluV2luZG93ID1cbiAgICAgICAgc3RhdGUuY2FsaWJyYXRpb24ubmVlZGxlUG9zID49IHN0YXRlLmNhbGlicmF0aW9uLnRhcmdldFN0YXJ0ICYmXG4gICAgICAgIHN0YXRlLmNhbGlicmF0aW9uLm5lZWRsZVBvcyA8PSBzdGF0ZS5jYWxpYnJhdGlvbi50YXJnZXRFbmQ7XG4gICAgICBjb25zdCBiYW5kTWF0Y2hlZCA9XG4gICAgICAgICFzdGF0ZS5jYWxpYnJhdGlvbi5yZXF1aXJlQmFuZExvY2sgfHxcbiAgICAgICAgc3RhdGUucGxheWVyLmJhbmQgPT09IHN0YXRlLmNhbGlicmF0aW9uLnJlcXVpcmVkQmFuZDtcblxuICAgICAgdGhpcy5jYWxpYk5lZWRsZS5jbGFzc0xpc3QudG9nZ2xlKCdpbi13aW5kb3cnLCBpbldpbmRvdyAmJiBiYW5kTWF0Y2hlZCk7XG5cbiAgICAgIGlmIChzdGF0ZS5jYWxpYnJhdGlvbi5yZXF1aXJlQmFuZExvY2spIHtcbiAgICAgICAgdGhpcy5jYWxpYkJhbmRSZXEuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuY2FsaWJCYW5kUmVxLmRhdGFzZXQudGFyZ2V0QmFuZCA9IFN0cmluZyhzdGF0ZS5jYWxpYnJhdGlvbi5yZXF1aXJlZEJhbmQpO1xuICAgICAgICBjb25zdCByZXFMYWJlbCA9IEJBTkRfTEFCRUxTW3N0YXRlLmNhbGlicmF0aW9uLnJlcXVpcmVkQmFuZF07XG4gICAgICAgIGlmIChiYW5kTWF0Y2hlZCkge1xuICAgICAgICAgIHRoaXMuY2FsaWJCYW5kUmVxLnRleHRDb250ZW50ID0gYFx1MjcxMyBMT0NLRUQgT04gJHtyZXFMYWJlbH1gO1xuICAgICAgICAgIHRoaXMuY2FsaWJCYW5kUmVxLmNsYXNzTmFtZSA9ICdjYWxpYi1iYW5kLXJlcSBiYW5kLW9rJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmNhbGliQmFuZFJlcS50ZXh0Q29udGVudCA9IGBcdTI2QTAgQUxJR04gVE8gJHtyZXFMYWJlbH0gKFRhcCBvciBXL1MpYDtcbiAgICAgICAgICB0aGlzLmNhbGliQmFuZFJlcS5jbGFzc05hbWUgPSAnY2FsaWItYmFuZC1yZXEgYmFuZC13YXJuJztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jYWxpYkJhbmRSZXEuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubGFzdFBoYXNlICE9PSBzdGF0ZS5waGFzZSkge1xuICAgICAgdGhpcy5sYXN0UGhhc2UgPSBzdGF0ZS5waGFzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZvcm1hdExpZ2h0VGltZShtaW51dGVzOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGlmIChtaW51dGVzIDwgNjApIHtcbiAgICAgIHJldHVybiBgJHttaW51dGVzLnRvRml4ZWQoMSl9IG1pbmA7XG4gICAgfVxuICAgIGNvbnN0IGhycyA9IG1pbnV0ZXMgLyA2MDtcbiAgICBpZiAoaHJzID49IDIyKSB7XG4gICAgICByZXR1cm4gYCR7aHJzLnRvRml4ZWQoMSl9IGhyYDtcbiAgICB9XG4gICAgcmV0dXJuIGAke2hycy50b0ZpeGVkKDIpfSBocmA7XG4gIH1cblxuICBwdWJsaWMgc2hvd1R1dG9yaWFsKHN0ZXBJbmRleCA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEsIHN0ZXBJbmRleCkpO1xuICAgIGNvbnN0IGRhdGEgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgY29uc3QgdmlzdWFsTGluZSA9XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMVxuICAgICAgICA/IHRoaXMuaXNUb3VjaERldmljZVxuICAgICAgICAgID8gZGF0YS52aXN1YWxUb3VjaFxuICAgICAgICAgIDogZGF0YS52aXN1YWxEZXNrdG9wXG4gICAgICAgIDogZGF0YS52aXN1YWw7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj4ke2RhdGEuc3RlcH08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtkYXRhLnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2RhdGEuYm9keX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPiR7dmlzdWFsTGluZSA/PyAnJ308L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tdHV0LXNraXBcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXR1dC1uZXh0XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj4ke2RhdGEuY3RhfTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVHV0b3JpYWxDb21wbGV0ZSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMuc2hvd1R1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwICsgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhpZGVNb2RhbCgpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblR1dG9yaWFsQ29tcGxldGUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdFBvcHVwKHBvcHVwOiBDb25jZXB0UG9wdXBEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlIGJhZGdlLWN5YW5cIj4ke3BvcHVwLmJhZGdlfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3BvcHVwLnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke3BvcHVwLnN1bW1hcnl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWJveFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPlBMQUlOLUVOR0xJU0ggVEVSTTogJHtwb3B1cC5rZXlUZXJtfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtwb3B1cC5rZXlUZXJtTWVhbmluZ308L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRpcFwiPlx1RDgzRFx1RENBMSAke3BvcHVwLnRpcH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tY29uY2VwdC1va1wiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+R290IEl0IFx1MjAxNCBDb250aW51ZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRGlzbWlzc0NvbmNlcHQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RG9zc2llcihtaWxlc3RvbmU6IE1pbGVzdG9uZURhdGEsIHBvaW50c0Vhcm5lZDogbnVtYmVyLCBpc0ZpbmFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJkb3NzaWVyLXNwcml0ZVwiIHNyYz1cIiR7bWlsZXN0b25lLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHttaWxlc3RvbmUubmFtZX1cIiAvPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9zc2llci1tZXRhXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlIGJhZGdlLWdvbGRcIj5QUk9CRS1GQUNUIERPU1NJRVIgVU5MT0NLRUQ8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7bWlsZXN0b25lLm5hbWV9PC9oMj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZG9zc2llci1waWxsc1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsXCI+XHUyM0YxICR7bWlsZXN0b25lLmxpZ2h0VGltZUxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbFwiPlx1RDgzRFx1RENDRiAke21pbGVzdG9uZS5hdURpc3RhbmNlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbFwiPlx1RDgzRFx1REVGMCAke21pbGVzdG9uZS5wcm9iZU5hbWV9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItZ3JpZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9zc2llci1zZWN0aW9uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlYy1sYWJlbFwiPk1JU1NJT04gRkFDVCAoJHttaWxlc3RvbmUucHJvYmVBZ2VuY3l9KTwvZGl2PlxuICAgICAgICAgIDxwPiR7bWlsZXN0b25lLnByb2JlRmFjdH08L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9zc2llci1zZWN0aW9uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlYy1sYWJlbFwiPkxJR0hULVRJTUUgU0NJRU5DRTwvZGl2PlxuICAgICAgICAgIDxwPiR7bWlsZXN0b25lLnNjaWVuY2VIaWdobGlnaHR9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRvc3NpZXItc2VjdGlvblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWMtbGFiZWxcIj5SRUFMLVdPUkxEIENPTk5FQ1RJT048L2Rpdj5cbiAgICAgICAgICA8cD4ke21pbGVzdG9uZS5yZWFsV29ybGRDb25uZWN0aW9ufTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1ib3hcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj5LRVkgVEVSTTogJHttaWxlc3RvbmUuZ2xvc3NhcnkudGVybX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7bWlsZXN0b25lLmdsb3NzYXJ5LnBsYWluRGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3Rlci1yb3dcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJwb2ludHMtZWFybmVkXCI+KyR7cG9pbnRzRWFybmVkfSBEQVRBIFBUUyBTWU5DRUQ8L3NwYW4+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tZG9zc2llci1uZXh0XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAke2lzRmluYWwgPyAnQ29tcGxldGUgVm95YWdlIFx1MjcyOCcgOiAnQ29udGludWUgVm95YWdlIFx1MjE5Mid9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kb3NzaWVyLW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVNb2RhbCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Db250aW51ZUZyb21Eb3NzaWVyKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1JldHJ5TW9kYWwobWlsZXN0b25lOiBNaWxlc3RvbmVEYXRhLCBsb3N0UG9pbnRzOiBudW1iZXIsIHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlIGJhZGdlLXdhcm5cIj5NSVNTSU9OIFBFTkFMVFkgXHUyMDIyIFNJR05BTCBMT1NUPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7bWlsZXN0b25lLm5hbWV9IFN5bmMgSW50ZXJydXB0ZWQ8L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtyZWFzb259PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXQgY2FsbG91dC13YXJuXCI+XG4gICAgICAgIExvc3QgPHN0cm9uZz4ke2xvc3RQb2ludHN9PC9zdHJvbmc+IGFjY3VtdWxhdGVkIGxlZyBEYXRhIFBvaW50cy4gUGhvdG9uIEZ1ZWwgaGFzIGJlZW4gcmVjaGFyZ2VkIGZvciBhIGNsZWFuIHJldHJ5IVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXJldHJ5LXN5bmNcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlJldHJ5ICR7bWlsZXN0b25lLm5hbWV9IFN5bmM8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnktc3luYycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJldHJ5TWlsZXN0b25lKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1ZpY3RvcnlNb2RhbChzY29yZTogbnVtYmVyLCBoaWdoU2NvcmU6IG51bWJlciwgdW5sb2NrZWRDb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlIGJhZGdlLWdvbGRcIj5JTlRFUlNURUxMQVIgVk9ZQUdFIENPTVBMRVRFPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlJlYWNoZWQgVm95YWdlciAxIGF0IDIyKyBMaWdodC1Ib3VycyE8L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIFlvdXIgcGhvdG9uIGJlYW0gdHJhdmVsZWQgb3ZlciAyNC41IGJpbGxpb24ga2lsb21ldGVycyBhY3Jvc3MgdGhlIGVudGlyZSBTb2xhciBTeXN0ZW1cdTIwMTRzeW5jaW5nIGV2ZXJ5IHBsYW5ldGFyeSByZWxheSBmcm9tIE1lcmN1cnkgdG8gaW50ZXJzdGVsbGFyIHNwYWNlIVxuICAgICAgPC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInZpY3Rvcnktc3RhdHNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInYtc3RhdFwiPjxzcGFuPlRPVEFMIERBVEE8L3NwYW4+PHN0cm9uZz4ke3Njb3JlLnRvTG9jYWxlU3RyaW5nKCl9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj48c3Bhbj5CRVNUIFJFQ09SRDwvc3Bhbj48c3Ryb25nPiR7aGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj48c3Bhbj5ET1NTSUVSUzwvc3Bhbj48c3Ryb25nPiR7dW5sb2NrZWRDb3VudH0gLyAke01JTEVTVE9ORVMubGVuZ3RofTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXZpYy1hcmNoaXZlXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkJyb3dzZSBEb3NzaWVyczwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXZpYy1yZXN0YXJ0XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5MYXVuY2ggTmV3IFZveWFnZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWMtYXJjaGl2ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3BlbkRvc3NpZXJBcmNoaXZlKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWMtcmVzdGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnRWb3lhZ2UoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkRvc3NpZXJBcmNoaXZlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFyY2hpdmVPcGVuKSByZXR1cm47XG4gICAgdGhpcy5hcmNoaXZlT3BlbiA9IHRydWU7XG4gICAgdGhpcy5jYWxsYmFja3Mub25QYXVzZUZvckFyY2hpdmUodHJ1ZSk7XG5cbiAgICBjb25zdCBjYXJkc0h0bWwgPSBNSUxFU1RPTkVTLm1hcCgobSkgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnVubG9ja2VkSWRzLmhhcyhtLmlkKTtcbiAgICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXJjaC1pdGVtIGxvY2tlZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImFyY2gtdGl0bGVcIj4ke20uaW5kZXggKyAxfS4gJHttLm5hbWV9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXJjaC1zdWJcIj4ke20ubGlnaHRUaW1lTGFiZWx9IFx1MjAyMiAke20uYXVEaXN0YW5jZX0gXHUyMDIyIExvY2tlZDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfVxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImFyY2gtaXRlbSB1bmxvY2tlZFwiPlxuICAgICAgICAgIDxpbWcgc3JjPVwiJHttLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHttLm5hbWV9XCIgLz5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImFyY2gtdGl0bGVcIj4ke20uaW5kZXggKyAxfS4gJHttLm5hbWV9IDxzcGFuPiR7bS5saWdodFRpbWVMYWJlbH0gKCR7bS5hdURpc3RhbmNlfSk8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXJjaC1zdWJcIj48c3Ryb25nPiR7bS5wcm9iZU5hbWV9Ojwvc3Ryb25nPiAke20ucHJvYmVGYWN0fTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImFyY2gtdGVybVwiPjxzdHJvbmc+JHttLmdsb3NzYXJ5LnRlcm19Ojwvc3Ryb25nPiAke20uZ2xvc3NhcnkucGxhaW5EZWZpbml0aW9ufTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2UgYmFkZ2UtY3lhblwiPlNPTEFSIFNZU1RFTSBQUk9CRS1GQUNUIEFSQ0hJVkU8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+VW5sb2NrZWQgRG9zc2llcnMgKCR7dGhpcy51bmxvY2tlZElkcy5zaXplfSAvICR7TUlMRVNUT05FUy5sZW5ndGh9KTwvaDI+XG4gICAgICA8ZGl2IGNsYXNzPVwiYXJjaGl2ZS1saXN0XCI+JHtjYXJkc0h0bWx9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWFyY2hpdmUtY2xvc2VcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkNsb3NlIEFyY2hpdmU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXJjaGl2ZS1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXJjaGl2ZU9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBhdXNlRm9yQXJjaGl2ZShmYWxzZSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgaGlkZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlQWN0aXZlTW9kYWwoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcHJpbWFyeSA9IHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYnRuLXByaW1hcnknKTtcbiAgICBpZiAocHJpbWFyeSkge1xuICAgICAgcHJpbWFyeS5jbGljaygpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNFWixNQUFNLGNBQWlDLENBQUMsVUFBVSxVQUFVLFNBQVM7QUFFckUsTUFBTSxhQUF1QztBQUFBLElBQ2xEO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixnQkFBZ0I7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O0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUVuQyxRQUFJO0FBQ0YsVUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUdBLFNBQUssSUFBSSxLQUFLO0FBRWQsVUFBTSxjQUFjLElBQUksWUFBWTtBQUVwQyxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPLGNBQWM7QUFBQSxRQUM1QixRQUFRLE9BQU8sZUFBZTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsUUFDZCxpQkFBaUI7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLE1BQU07QUFDZix5Q0FBK0IsQ0FBQztBQUNoQyxnQkFBTSxTQUFTLEVBQUU7QUFDakIsY0FBSSxRQUFRO0FBQ1YsbUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDbEQsaUJBQUcsZUFBZTtBQUFBLFlBQ3BCLENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxXQUFXO0FBQUEsSUFDckIsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxZQUFZLFlBQVk7QUFBQSxNQUNqQztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixvQkFBWSxJQUFJLE9BQU87QUFBQSxNQUN6QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG9CQUFZLGlCQUFpQixJQUFJO0FBQUEsTUFDbkM7QUFBQSxNQUNBLFNBQVM7QUFDUCxvQkFBWSxpQkFBaUIsS0FBSztBQUFBLE1BQ3BDO0FBQUEsTUFDQSxRQUFRO0FBQ04sb0JBQVksZUFBZTtBQUFBLE1BQzdCO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxvQkFBWSxxQkFBcUI7QUFBQSxNQUNuQztBQUFBLE1BQ0EsUUFBUSxNQUFtQjtBQUN6QixvQkFBWSxRQUFRLElBQUk7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsZ0JBQWdCLE9BQWU7QUFDN0Isb0JBQVksZ0JBQWdCLEtBQUs7QUFBQSxNQUNuQztBQUFBLElBQ0Y7QUFFQSxTQUFLO0FBQUEsRUFDUDtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
