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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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

  // src/audio.ts
  var AtlasAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "cosmic_atlas_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/cosmic_atlas_bgm.mp3",
        card_snap: "assets/audio/card_snap.wav",
        ui_click: "assets/audio/ui_click.wav",
        match_correct: "assets/audio/match_correct.wav",
        hint_gentle: "assets/audio/hint_gentle.wav",
        zone_unlock: "assets/audio/zone_unlock.wav",
        orrery_fanfare: "assets/audio/orrery_fanfare.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key, rate = 1) {
      this.manager.unlock();
      this.manager.playSfx(key, { rate, jitter: 0.03 });
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var atlasAudio = new AtlasAudio();

  // src/data/solarSystem.ts
  var GLOSSARY = [
    {
      id: "density",
      term: "Density (g/cm\xB3)",
      shortDef: "How tightly packed a world\u2019s matter is\u2014measured in grams per cubic centimeter.",
      analogy: "Liquid water is 1.00 g/cm\xB3. A rocky planet like Earth (5.51) is like a bowling ball; Saturn (0.69) is lighter than water, like a giant beach ball!",
      accentColor: "#e8c86e"
    },
    {
      id: "solar-wind",
      term: "Solar Wind",
      shortDef: "A nonstop stream of hot, charged particles blowing outward from the Sun at millions of km/h.",
      analogy: "Like a cosmic hairdryer: near the young Sun, it blew away lightweight hydrogen and helium gas, leaving heavy rock and metal behind.",
      accentColor: "#e68a4d"
    },
    {
      id: "frost-line",
      term: "Frost Line",
      shortDef: "The distance from the Sun (between Mars and Jupiter) where space becomes cold enough for water, ammonia, and methane to freeze into solid ice.",
      analogy: "Think of a snow line on a tall mountain: below it, only bare rock survives; above it, snow and ice pile up to build huge giant planets.",
      accentColor: "#5ec9e6"
    },
    {
      id: "jovian-shepherding",
      term: "Jovian Shepherding",
      shortDef: "How Jupiter\u2019s immense gravity steers asteroids, sculpts the Asteroid Belt, and flings comets across the Solar System.",
      analogy: "Like a giant sheepdog circling a flock\u2014Jupiter\u2019s gravitational tugs keep rocky debris corralled and helped deliver water-rich comets to young Earth.",
      accentColor: "#d9a05b"
    },
    {
      id: "tidal-heating",
      term: "Tidal Heating",
      shortDef: "Internal warmth generated when a giant planet\u2019s gravity repeatedly stretches and squeezes an orbiting moon.",
      analogy: "Bend a metal paperclip back and forth rapidly and it feels warm\u2014Jupiter does the same thing to Io and Europa, powering volcanoes and hidden oceans!",
      accentColor: "#48d6b8"
    },
    {
      id: "cryovolcanism",
      term: "Cryovolcanism",
      shortDef: "Ice volcanoes that erupt freezing water, ammonia, or liquid nitrogen instead of molten rock.",
      analogy: "Like a shaken soda bottle in deep space: underground pressure shoots icy geysers miles above moons like Enceladus and Triton.",
      accentColor: "#63d8e6"
    },
    {
      id: "kuiper-fossils",
      term: "Kuiper Fossils",
      shortDef: "Ancient, frozen worlds orbiting beyond Neptune that preserve untouched ice and dust from the Solar System\u2019s birth 4.6 billion years ago.",
      analogy: "Like dinosaur fossils locked in amber\u2014worlds like Charon and captured moon Triton are deep-freeze time capsules.",
      accentColor: "#9b82e6"
    },
    {
      id: "retrograde-orbit",
      term: "Retrograde Orbit",
      shortDef: "An orbit that travels backward\u2014opposite to the spin direction of its host planet.",
      analogy: "Like a car driving the wrong way on a racetrack: Triton\u2019s backward orbit proves Neptune captured it from the Kuiper Belt!",
      accentColor: "#c084fc"
    }
  ];
  var WORLDS = [
    // =========================================================================
    // CHAPTER 1: WARMUP — INNER ROCKY WORLDS (4)
    // =========================================================================
    {
      id: "mercury",
      name: "Mercury",
      subtitle: "Sun-Scorched Iron Core",
      chapterId: 1,
      kind: "planet",
      zone: "inner-rocky",
      zoneLabel: "Inner Rocky",
      density: 5.43,
      densityNote: "2nd densest planet \u2014 giant metallic iron core",
      rings: "None",
      atmosphere: "Ultra-thin exosphere (O\u2082, Na, H\u2082)",
      geology: "Caloris Basin craters & giant cooling-shrinkage cliffs (lobate scarps)",
      radiusKm: 2440,
      distanceLabel: "0.39 AU from Sun",
      systemLink: "Intense solar wind stripped away any early gas envelope, leaving a dense metallic core wrapped in a thin rocky shell.",
      missionNote: "Mapped by NASA\u2019s MESSENGER; ESA/JAXA\u2019s BepiColombo is en route.",
      accentColor: "#b8b2a6",
      orbitRing: 1,
      orbitSpeed: 0.42,
      initialAngle: 0.6,
      visualRadius: 8
    },
    {
      id: "venus",
      name: "Venus",
      subtitle: "Runaway Greenhouse World",
      chapterId: 1,
      kind: "planet",
      zone: "inner-rocky",
      zoneLabel: "Inner Rocky",
      density: 5.24,
      densityNote: "Dense silicate rock & iron core (Earth\u2019s twin in size)",
      rings: "None",
      atmosphere: "Crushing 96% CO\u2082 with thick sulfuric acid clouds",
      geology: "Vast basalt volcanic plains & Maxwell Montes highlands (465 \xB0C surface)",
      radiusKm: 6052,
      distanceLabel: "0.72 AU from Sun",
      systemLink: "Close to the Sun, greenhouse CO\u2082 trapped heat so strongly that any early oceans boiled away and solar wind carried the hydrogen into space.",
      missionNote: "Radar-mapped by Magellan; upcoming DAVINCI & VERITAS missions.",
      accentColor: "#e8c47a",
      orbitRing: 2,
      orbitSpeed: 0.31,
      initialAngle: 2.3,
      visualRadius: 11
    },
    {
      id: "earth",
      name: "Earth",
      subtitle: "The Blue Ocean Biosphere",
      chapterId: 1,
      kind: "planet",
      zone: "inner-rocky",
      zoneLabel: "Inner Rocky",
      density: 5.51,
      densityNote: "Densest planet in the Solar System",
      rings: "None",
      atmosphere: "78% Nitrogen, 21% Oxygen (shielded by magnetic field)",
      geology: "Active plate tectonics, liquid water oceans & living biosphere",
      radiusKm: 6371,
      distanceLabel: "1.00 AU from Sun",
      systemLink: "Earth\u2019s strong magnetic field deflects the solar wind, while Jovian shepherding likely delivered water-rich asteroids to fill our oceans.",
      missionNote: "Our home reference point for measuring density, AU, and habitability.",
      accentColor: "#4fa8e8",
      orbitRing: 3,
      orbitSpeed: 0.24,
      initialAngle: 4.1,
      visualRadius: 12
    },
    {
      id: "mars",
      name: "Mars",
      subtitle: "The Rusty Desert Frontier",
      chapterId: 1,
      kind: "planet",
      zone: "inner-rocky",
      zoneLabel: "Inner Rocky",
      density: 3.93,
      densityNote: "Lightest rocky planet \u2014 smaller iron core",
      rings: "None",
      atmosphere: "Thin 95% CO\u2082 (< 1% of Earth\u2019s pressure)",
      geology: "Olympus Mons shield volcano, Valles Marineris canyon & dry riverbeds",
      radiusKm: 3390,
      distanceLabel: "1.52 AU from Sun",
      systemLink: "Once Mars\u2019s magnetic field faded, the solar wind gradually eroded its thick early atmosphere, freezing its ancient lakes.",
      missionNote: "Explored by Curiosity, Perseverance, Ingenuity, and MAVEN.",
      accentColor: "#d96b43",
      orbitRing: 4,
      orbitSpeed: 0.18,
      initialAngle: 5.4,
      visualRadius: 9.5
    },
    // =========================================================================
    // CHAPTER 2: FROST LINE — GAS & ICE GIANTS (4)
    // =========================================================================
    {
      id: "jupiter",
      name: "Jupiter",
      subtitle: "King of the Gas Giants",
      chapterId: 2,
      kind: "planet",
      zone: "gas-giant",
      zoneLabel: "Gas Giant",
      density: 1.33,
      densityNote: "Slightly denser than water \u2014 compressed hydrogen & helium",
      rings: "Faint dusty gossamer rings",
      atmosphere: "Hydrogen & Helium with swirling ammonia cloud bands",
      geology: "Great Red Spot anticyclone & deep metallic hydrogen ocean",
      radiusKm: 69911,
      distanceLabel: "5.20 AU (Beyond Frost Line)",
      systemLink: "Formed just beyond the Frost Line where abundant ice built a massive core fast\u2014its gravity drives Jovian shepherding across the entire system.",
      missionNote: "Studied up close by Galileo and NASA\u2019s Juno orbiter.",
      accentColor: "#d9a05b",
      orbitRing: 5,
      orbitSpeed: 0.115,
      initialAngle: 1,
      visualRadius: 21
    },
    {
      id: "saturn",
      name: "Saturn",
      subtitle: "Jewel of the Ringed Worlds",
      chapterId: 2,
      kind: "planet",
      zone: "gas-giant",
      zoneLabel: "Gas Giant",
      density: 0.69,
      densityNote: "Less dense than liquid water (0.69 vs 1.00 g/cm\xB3)!",
      rings: "Bright, vast icy ring system with Cassini Division",
      atmosphere: "Hydrogen & Helium with pale gold ammonia haze & polar hexagon",
      geology: "North-pole hexagonal jet stream & fluid metallic hydrogen interior",
      radiusKm: 58232,
      distanceLabel: "9.58 AU from Sun",
      systemLink: "Its famous rings are 99% pure water ice\u2014shepherded by tiny moons and continuously refreshed by Enceladus\u2019s icy plumes.",
      missionNote: "Explored for 13 years by the NASA/ESA Cassini-Huygens mission.",
      accentColor: "#e6c98a",
      orbitRing: 6,
      orbitSpeed: 0.085,
      initialAngle: 3.5,
      visualRadius: 18
    },
    {
      id: "uranus",
      name: "Uranus",
      subtitle: "The Sideways Ice Giant",
      chapterId: 2,
      kind: "planet",
      zone: "ice-giant",
      zoneLabel: "Ice Giant",
      density: 1.27,
      densityNote: "Water, ammonia & methane ices under hydrogen gas",
      rings: "13 narrow, dark, vertically tilted rings",
      atmosphere: "Hydrogen, Helium & ~2% Methane (pale cyan glow)",
      geology: "98\xB0 sideways axial tilt rolling on its side with extreme 42-year seasons",
      radiusKm: 25362,
      distanceLabel: "19.2 AU from Sun",
      systemLink: "Far beyond the Frost Line, less hydrogen gas was left to grab, creating an Ice Giant rich in super-compressed water and ammonia.",
      missionNote: "Visited once by Voyager 2 in 1986; top target for a future flagship orbiter.",
      accentColor: "#72d4e0",
      orbitRing: 7,
      orbitSpeed: 0.062,
      initialAngle: 5.1,
      visualRadius: 14.5
    },
    {
      id: "neptune",
      name: "Neptune",
      subtitle: "Supersonic Azure Giant",
      chapterId: 2,
      kind: "planet",
      zone: "ice-giant",
      zoneLabel: "Ice Giant",
      density: 1.64,
      densityNote: "Densest of all four giant planets",
      rings: "5 faint dusty rings with clumpy ring arcs",
      atmosphere: "Hydrogen, Helium & Methane with 2,100 km/h supersonic winds",
      geology: "High-altitude white methane cirrus clouds & transient dark storms",
      radiusKm: 24622,
      distanceLabel: "30.1 AU from Sun",
      systemLink: "Neptune\u2019s outward migration sculpted the Kuiper Belt and captured the Kuiper fossil Triton into a backward orbit.",
      missionNote: "Discovered by mathematics before telescopes; visited by Voyager 2 in 1989.",
      accentColor: "#4c7be8",
      orbitRing: 8,
      orbitSpeed: 0.048,
      initialAngle: 2,
      visualRadius: 14
    },
    // =========================================================================
    // CHAPTER 3: GALILEAN OCEAN & VOLCANIC MOONS (4)
    // =========================================================================
    {
      id: "io",
      name: "Io",
      subtitle: "Volcanic Furnace of Jupiter",
      chapterId: 3,
      kind: "moon",
      parentId: "jupiter",
      zone: "ocean-volcanic-moon",
      zoneLabel: "Jovian Moon",
      density: 3.53,
      densityNote: "Densest moon in the Solar System \u2014 silicate rock & iron",
      rings: "None",
      atmosphere: "Patchy sulfur dioxide (SO\u2082) gas from volcanic vents",
      geology: "400+ active sulfur volcanoes, lava lakes & zero impact craters",
      radiusKm: 1822,
      distanceLabel: "Orbits Jupiter (innermost Galilean)",
      systemLink: "Locked in orbital resonance with Europa and Ganymede, Jupiter\u2019s tidal heating flexes Io\u2019s rock by 100 meters, turning it inside out.",
      missionNote: "Photographed erupting live by Voyager, Galileo, New Horizons & Juno.",
      accentColor: "#e8c547",
      orbitRing: 1,
      orbitSpeed: 1.25,
      initialAngle: 0.4,
      visualRadius: 5.5
    },
    {
      id: "europa",
      name: "Europa",
      subtitle: "Cracked Ice-Shell Ocean World",
      chapterId: 3,
      kind: "moon",
      parentId: "jupiter",
      zone: "ocean-volcanic-moon",
      zoneLabel: "Jovian Moon",
      density: 3.01,
      densityNote: "Mostly silicate rock topped by a 100 km water-ice & ocean shell",
      rings: "None",
      atmosphere: "Wisp-thin oxygen exosphere created by radiation",
      geology: "Smooth bright ice shell crisscrossed by reddish tectonic cracks (lineae)",
      radiusKm: 1561,
      distanceLabel: "Orbits Jupiter (2nd Galilean)",
      systemLink: "Tidal heating from Jupiter keeps a global salty ocean liquid beneath Europa\u2019s ice\u2014holding twice as much water as all Earth\u2019s oceans!",
      missionNote: "Target of NASA\u2019s Europa Clipper mission to study ocean habitability.",
      accentColor: "#c9d8e8",
      orbitRing: 2,
      orbitSpeed: 0.92,
      initialAngle: 2.1,
      visualRadius: 5.2
    },
    {
      id: "ganymede",
      name: "Ganymede",
      subtitle: "Largest Moon & Magnetic Giant",
      chapterId: 3,
      kind: "moon",
      parentId: "jupiter",
      zone: "ocean-volcanic-moon",
      zoneLabel: "Jovian Moon",
      density: 1.94,
      densityNote: "Half silicate rock, half water ice (bigger than Mercury!)",
      rings: "None",
      atmosphere: "Thin oxygen exosphere with polar auroras",
      geology: "Two-tone dark ancient plains & bright grooved terrain; own magnetic field",
      radiusKm: 2634,
      distanceLabel: "Orbits Jupiter (3rd Galilean)",
      systemLink: "The only moon known to generate its own magnetic field, with a deep sandwiched subsurface ocean warmed by residual heat and tides.",
      missionNote: "Primary destination of ESA\u2019s JUICE (Jupiter Icy Moons Explorer).",
      accentColor: "#a69d8f",
      orbitRing: 3,
      orbitSpeed: 0.68,
      initialAngle: 4,
      visualRadius: 6.4
    },
    {
      id: "callisto",
      name: "Callisto",
      subtitle: "Ancient Cratered Time Capsule",
      chapterId: 3,
      kind: "moon",
      parentId: "jupiter",
      zone: "ocean-volcanic-moon",
      zoneLabel: "Jovian Moon",
      density: 1.83,
      densityNote: "Undifferentiated mix of rock & ice \u2014 lowest Galilean density",
      rings: "None",
      atmosphere: "Ultra-thin carbon dioxide & oxygen exosphere",
      geology: "Most heavily cratered world in the Solar System (Valhalla multi-ring basin)",
      radiusKm: 2410,
      distanceLabel: "Orbits Jupiter (outermost Galilean)",
      systemLink: "Orbiting outside the orbital resonance of Io, Europa, and Ganymede, Callisto escaped strong tidal heating and preserved its 4-billion-year-old crust.",
      missionNote: "Low radiation zone makes Callisto a prime future human outpost concept.",
      accentColor: "#7d7368",
      orbitRing: 4,
      orbitSpeed: 0.48,
      initialAngle: 5.5,
      visualRadius: 5.8
    },
    // =========================================================================
    // CHAPTER 4: LUNA & SATURN'S FLAGSHIP MOONS (3)
    // =========================================================================
    {
      id: "luna",
      name: "Luna (Moon)",
      subtitle: "Earth\u2019s Tidal Stabilizer",
      chapterId: 4,
      kind: "moon",
      parentId: "earth",
      zone: "inner-rocky",
      zoneLabel: "Terrestrial Moon",
      density: 3.34,
      densityNote: "Rocky silicate mantle with tiny iron core (born from giant impact)",
      rings: "None",
      atmosphere: "Airless vacuum (trace argon & helium exosphere)",
      geology: "Dark basaltic lava seas (maria), bright highlands & Tycho crater rays",
      radiusKm: 1737,
      distanceLabel: "Orbits Earth (384,400 km)",
      systemLink: "Born from a giant collision inside the Frost Line, Luna steadies Earth\u2019s axial tilt and drives ocean tides that shaped coastal life.",
      missionNote: "Only world beyond Earth walked on by humans (Apollo & Artemis).",
      accentColor: "#cfd3d8",
      orbitRing: 1,
      orbitSpeed: 1.15,
      initialAngle: 1.2,
      visualRadius: 5.2
    },
    {
      id: "titan",
      name: "Titan",
      subtitle: "Golden Haze & Methane Seas",
      chapterId: 4,
      kind: "moon",
      parentId: "saturn",
      zone: "ringed-moon",
      zoneLabel: "Saturnian Moon",
      density: 1.88,
      densityNote: "Half rock, half water ice (larger than Mercury)",
      rings: "None",
      atmosphere: "Dense orange 95% Nitrogen & Methane haze (1.45\xD7 Earth pressure!)",
      geology: "Liquid methane rivers, Kraken Mare seas & organic sand dunes at \u2212179 \xB0C",
      radiusKm: 2575,
      distanceLabel: "Orbits Saturn",
      systemLink: "The only moon with a thick atmosphere and active rain-and-lake cycle\u2014using liquid methane in deep cold beyond the Frost Line.",
      missionNote: "Huygens landed in 2005; NASA\u2019s Dragonfly rotorcraft will fly there.",
      accentColor: "#e09a43",
      orbitRing: 2,
      orbitSpeed: 0.72,
      initialAngle: 1.6,
      visualRadius: 6.2
    },
    {
      id: "enceladus",
      name: "Enceladus",
      subtitle: "Geyser Fountain of Saturn\u2019s E-Ring",
      chapterId: 4,
      kind: "moon",
      parentId: "saturn",
      zone: "ringed-moon",
      zoneLabel: "Saturnian Moon",
      density: 1.61,
      densityNote: "Rocky core wrapped in bright snow-white water ice",
      rings: "Feeds Saturn\u2019s wide E-Ring with its own ice plumes!",
      atmosphere: "Localized water-vapor plumes jetting from south pole",
      geology: 'Warm blue "tiger stripe" fissures spraying cryo-volcanic ocean geysers',
      radiusKm: 252,
      distanceLabel: "Orbits Saturn (inside E-Ring)",
      systemLink: "Tidal heating melts a global ocean with seafloor hydrothermal vents\u2014its cryovolcanic plumes literally build Saturn\u2019s E-Ring!",
      missionNote: "Cassini flew right through its plumes and detected organic molecules.",
      accentColor: "#e8f6ff",
      orbitRing: 1,
      orbitSpeed: 1.28,
      initialAngle: 4.5,
      visualRadius: 4.8
    },
    // =========================================================================
    // CHAPTER 5: ICE GIANT MOONS & KUIPER FOSSILS (3)
    // =========================================================================
    {
      id: "miranda",
      name: "Miranda",
      subtitle: "The Frankenstein Ice Cliff Moon",
      chapterId: 5,
      kind: "moon",
      parentId: "uranus",
      zone: "kuiper-fossil",
      zoneLabel: "Uranian Moon",
      density: 1.2,
      densityNote: "Lowest density flagship moon \u2014 mostly water ice",
      rings: "None",
      atmosphere: "None (airless frozen surface)",
      geology: "Verona Rupes (20 km tall ice cliff!) & patchwork chevron coronae",
      radiusKm: 236,
      distanceLabel: "Orbits Uranus",
      systemLink: "Past orbital resonances with neighboring Uranian moons triggered bursts of tidal heating that buckled its icy crust into giant cliffs.",
      missionNote: "Imaged in stunning detail during Voyager 2\u2019s 1986 Uranus flyby.",
      accentColor: "#b7c7d6",
      orbitRing: 1,
      orbitSpeed: 1.05,
      initialAngle: 0.9,
      visualRadius: 4.8
    },
    {
      id: "triton",
      name: "Triton",
      subtitle: "Captured Backward Kuiper World",
      chapterId: 5,
      kind: "moon",
      parentId: "neptune",
      zone: "kuiper-fossil",
      zoneLabel: "Captured Kuiper Fossil",
      density: 2.06,
      densityNote: "Rockier than icy Saturn moons \u2014 matches Pluto\u2019s Kuiper density!",
      rings: "None",
      atmosphere: "Tenuous freezing nitrogen & methane haze",
      geology: 'Retrograde (backward) orbit, "cantaloupe" terrain & dark nitrogen geysers',
      radiusKm: 1353,
      distanceLabel: "Orbits Neptune (Retrograde)",
      systemLink: "A true Kuiper fossil captured by Neptune\u2019s gravity\u2014its backward orbit and high density prove it formed in the outer Kuiper Belt.",
      missionNote: "Voyager 2 spotted active nitrogen geysers erupting 8 km high in 1989.",
      accentColor: "#d9b5b0",
      orbitRing: 1,
      orbitSpeed: -0.95,
      // NEGATIVE = RETROGRADE!
      initialAngle: 3.1,
      visualRadius: 5.6
    },
    {
      id: "charon",
      name: "Charon",
      subtitle: "Crimson-Capped Kuiper Partner",
      chapterId: 5,
      kind: "moon",
      parentId: "kuiper",
      zone: "kuiper-fossil",
      zoneLabel: "Kuiper Belt Fossil",
      density: 1.7,
      densityNote: "Water ice & rock \u2014 half the diameter of its partner Pluto",
      rings: "None",
      atmosphere: "None (captures escaping methane from Pluto at its pole)",
      geology: "Reddish Mordor Macula polar cap & 1,000 km equatorial canyon belt",
      radiusKm: 606,
      distanceLabel: "39.5 AU (Kuiper Belt)",
      systemLink: "An ancient Kuiper fossil locked face-to-face with Pluto; methane escaping Pluto freezes on Charon\u2019s pole and sunlight bakes it crimson red.",
      missionNote: "Revealed for the first time by NASA\u2019s New Horizons flyby in 2015.",
      accentColor: "#b58e88",
      orbitRing: 9,
      orbitSpeed: 0.036,
      initialAngle: 4.2,
      visualRadius: 8.5
    }
  ];
  var CHAPTERS = [
    {
      id: 1,
      title: "Chapter I: Inner Rocky Warmup",
      badge: "Warmup \u2022 4 Worlds",
      isWarmup: true,
      worldIds: ["mercury", "venus", "earth", "mars"],
      conceptTitle: "Solar Wind & Rocky Worlds",
      conceptSubtitle: "Why are the four inner planets small, dense, and rocky?",
      conceptBody: "Close to our young Sun, intense heat and the Solar Wind swept lightweight hydrogen and helium gas outward. Only heavy metals and silicate rock could clump together here\u2014giving Mercury, Venus, Earth, and Mars high densities (3.9 to 5.5 g/cm\xB3). Match all 4 inner worlds by their density and atmosphere to unlock the outer Solar System!",
      conceptKeyFact: "Reference Scale: Liquid water has a density of 1.00 g/cm\xB3. Earth is 5.51 g/cm\xB3!",
      conceptTerms: ["solar-wind", "density"],
      accentColor: "#e68a4d"
    },
    {
      id: 2,
      title: "Chapter II: Beyond the Frost Line",
      badge: "Giants \u2022 4 Worlds",
      worldIds: ["jupiter", "saturn", "uranus", "neptune"],
      conceptTitle: "The Frost Line & Jovian Shepherding",
      conceptSubtitle: "Crossing from rocky worlds into Gas & Ice Giants",
      conceptBody: "Between Mars and Jupiter lies the Frost Line\u2014where sunlight is faint enough for water, ammonia, and methane to freeze into solid ice. With abundant ice, Jupiter and Saturn grew giant cores fast and captured vast hydrogen-helium envelopes (low density: 0.69\u20131.33 g/cm\xB3!). Farther out, Uranus and Neptune became methane-tinted Ice Giants. Jupiter\u2019s massive gravity acts as a cosmic shepherd, sculpting the Asteroid Belt and steering comets.",
      conceptKeyFact: "Saturn\u2019s density is just 0.69 g/cm\xB3\u2014less dense than liquid water!",
      conceptTerms: ["frost-line", "jovian-shepherding"],
      accentColor: "#5ec9e6"
    },
    {
      id: 3,
      title: "Chapter III: Tidal-Heated Galilean Moons",
      badge: "Jovian System \u2022 4 Moons",
      worldIds: ["io", "europa", "ganymede", "callisto"],
      conceptTitle: "Tidal Heating & Subsurface Oceans",
      conceptSubtitle: "How Jupiter powers volcanoes and liquid oceans far from the Sun",
      conceptBody: "Out at Jupiter, sunlight is 27 times weaker than at Earth\u2014yet its moons are geologically alive! Jupiter\u2019s immense gravity stretches and squeezes Io, Europa, and Ganymede in a rhythmic orbital tug-of-war called Tidal Heating. Notice a real cosmic gradient: as you move outward from Jupiter, the moons get icier and less dense\u2014from rocky volcanic Io (3.53 g/cm\xB3) to icy cratered Callisto (1.83 g/cm\xB3).",
      conceptKeyFact: "Density decreases with distance from Jupiter: Io (3.53) \u2192 Europa (3.01) \u2192 Ganymede (1.94) \u2192 Callisto (1.83).",
      conceptTerms: ["tidal-heating", "density"],
      accentColor: "#48d6b8"
    },
    {
      id: 4,
      title: "Chapter IV: Moons of Air, Fire & Ice Plumes",
      badge: "Iconic Moons \u2022 3 Moons",
      worldIds: ["luna", "titan", "enceladus"],
      conceptTitle: "Cryovolcanoes, Thick Hazes & Ring Builders",
      conceptSubtitle: "Three radically different moons shaped by collisions, cold, and plumes",
      conceptBody: "Not all moons are alike! Earth\u2019s Moon (Luna) is an airless rocky world (3.34 g/cm\xB3) forged inside the Frost Line. Out at Saturn, Titan wraps itself in an orange nitrogen-methane atmosphere thicker than Earth\u2019s air, while tiny snowy Enceladus blasts cryovolcanic water-ice geysers into space\u2014feeding Saturn\u2019s shimmering E-Ring!",
      conceptKeyFact: "Enceladus is only 252 km in radius, yet its south-pole geysers build an entire planetary ring.",
      conceptTerms: ["cryovolcanism", "tidal-heating"],
      accentColor: "#e8c86e"
    },
    {
      id: 5,
      title: "Chapter V: Ice Giant Moons & Kuiper Fossils",
      badge: "Outer Frontier \u2022 3 Moons",
      worldIds: ["miranda", "triton", "charon"],
      conceptTitle: "Kuiper Fossils & Captured Worlds",
      conceptSubtitle: "Frozen time capsules at the edge of the Solar System",
      conceptBody: "At the Solar System\u2019s frozen rim, ancient Kuiper Fossils preserve primordial ices from 4.6 billion years ago. Compare Miranda\u2019s lightweight water-ice cliffs (1.20 g/cm\xB3) with Triton\u2019s denser, rocky-icy body (2.06 g/cm\xB3) orbiting Neptune backward\u2014proving Triton was captured from the Kuiper Belt\u2014and Charon, Pluto\u2019s crimson-capped partner.",
      conceptKeyFact: "Triton orbits Neptune backward (retrograde)\u2014the smoking gun of a captured Kuiper Belt world.",
      conceptTerms: ["kuiper-fossils", "retrograde-orbit"],
      accentColor: "#9b82e6"
    }
  ];
  var WORLDS_BY_ID = Object.fromEntries(
    WORLDS.map((w) => [w.id, w])
  );
  function buildGentleHint(world, card) {
    if (world.id === "saturn" && card.density >= 1) {
      return `Look at the density: Saturn is the only planet less dense than water (0.69 g/cm\xB3), whereas this card lists ${card.density.toFixed(2)} g/cm\xB3!`;
    }
    if (card.id === "saturn" && world.id !== "saturn") {
      return `Check that 0.69 g/cm\xB3 density and bright Cassini Division rings\u2014that fingerprint belongs to the famous ringed giant that would float in water!`;
    }
    if (world.id === "earth" && card.density < 5.45) {
      return `Hint: Earth is the single densest planet in the Solar System (5.51 g/cm\xB3) with a nitrogen-oxygen atmosphere and liquid water oceans.`;
    }
    if (world.id === "venus" && !card.atmosphere.includes("sulfuric")) {
      return `Look at the atmosphere: Venus is wrapped in a crushing CO\u2082 greenhouse with thick sulfuric acid clouds (5.24 g/cm\xB3).`;
    }
    if (world.id === "mars" && card.density > 4.5) {
      return `Compare densities: Mars is the lightest of the four rocky planets (3.93 g/cm\xB3) with a thin CO\u2082 atmosphere and giant canyons.`;
    }
    if (world.id === "mercury" && card.atmosphere.includes("CO\u2082")) {
      return `Check the atmosphere: Mercury is too small and sun-baked for thick CO\u2082\u2014it has only an ultra-thin exosphere and a dense iron core (5.43 g/cm\xB3).`;
    }
    if (world.id === "uranus" && !card.geology.includes("98\xB0")) {
      return `Look for Uranus\u2019s unmistakable hallmark: narrow vertically tilted rings and a 98\xB0 sideways tilt with pale cyan methane clouds.`;
    }
    if (world.id === "neptune" && card.density < 1.5) {
      return `Compare giant densities: Neptune is the densest of all four giant planets (1.64 g/cm\xB3) with supersonic 2,100 km/h winds.`;
    }
    if (world.id === "io" && !card.geology.includes("volcano")) {
      return `Think of tidal heating: Io is the innermost, densest Galilean moon (3.53 g/cm\xB3), covered in 400+ active sulfur volcanoes!`;
    }
    if (world.id === "europa" && !card.geology.includes("lineae")) {
      return `Look for Europa\u2019s smooth bright water-ice shell crisscrossed by reddish cracks (lineae) hiding a global salty ocean (3.01 g/cm\xB3).`;
    }
    if (world.id === "ganymede" && !card.geology.includes("magnetic")) {
      return `Remember Ganymede\u2019s superpower: it\u2019s the largest moon in the Solar System (1.94 g/cm\xB3) and the only moon with its own magnetic field!`;
    }
    if (world.id === "callisto" && !card.geology.includes("cratered")) {
      return `Callisto orbits farthest from Jupiter, escaping strong tidal heating\u2014look for the lowest Galilean density (1.83 g/cm\xB3) and ancient craters.`;
    }
    if (world.id === "enceladus" && !card.rings.includes("E-Ring")) {
      return `Look for the icy geyser clue: tiny Enceladus (1.61 g/cm\xB3) sprays water-vapor plumes from south-pole tiger stripes that feed Saturn\u2019s E-Ring!`;
    }
    if (world.id === "titan" && !card.atmosphere.includes("Nitrogen")) {
      return `Look at the atmosphere: Titan is the only moon with a thick orange nitrogen-methane haze and liquid methane seas (1.88 g/cm\xB3).`;
    }
    if (world.id === "luna" && card.density < 3) {
      return `Compare rock vs. ice: Earth\u2019s Moon (Luna) formed inside the Frost Line, so it\u2019s much denser (3.34 g/cm\xB3) and airless compared to icy outer moons!`;
    }
    if (world.id === "triton" && !card.geology.includes("Retrograde")) {
      return `Look for the Kuiper capture clue: Triton has a higher rocky-icy density (2.06 g/cm\xB3) and a backward (retrograde) orbit around Neptune!`;
    }
    if (world.id === "miranda" && card.density > 1.5) {
      return `Compare densities: Miranda is mostly water ice (1.20 g/cm\xB3\u2014lowest of all flagship moons!) and famous for the 20 km Verona Rupes ice cliff.`;
    }
    if (world.id === "charon" && !card.geology.includes("Mordor")) {
      return `Look for the Kuiper partner clue: Charon (1.70 g/cm\xB3) has no atmosphere of its own, yet captures escaping methane from Pluto to form its red polar cap!`;
    }
    const diff = world.density - card.density;
    if (Math.abs(diff) >= 0.4) {
      const dir = diff > 0 ? "denser" : "less dense";
      return `Check the density bar: ${world.name} is ${dir} (${world.density.toFixed(2)} g/cm\xB3) than this card (${card.density.toFixed(2)} g/cm\xB3). Compare its atmosphere and surface clues!`;
    }
    return `Close density! Look closely at the Primary Atmosphere and Geologic Signature to tell ${world.name} apart from ${card.name}\u2019s fingerprint.`;
  }

  // src/render/planetArtist.ts
  var spriteCache = /* @__PURE__ */ new Map();
  function getPlanetSprite(worldId, pixelSize) {
    const size = Math.max(32, Math.round(pixelSize));
    const key = `${worldId}:${size}`;
    const cached = spriteCache.get(key);
    if (cached) return cached;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      drawWorldIllustration(ctx, worldId, size / 2, size / 2, size * 0.34);
    }
    spriteCache.set(key, canvas);
    return canvas;
  }
  function drawWorldIllustration(ctx, worldId, cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);
    if (worldId === "saturn") {
      drawSaturnRings(ctx, radius, true);
    } else if (worldId === "uranus") {
      drawUranusRings(ctx, radius, true);
    }
    if (worldId === "earth") {
      drawHalo(ctx, radius, "rgba(92, 184, 255, 0.34)", 1.24);
    } else if (worldId === "venus") {
      drawHalo(ctx, radius, "rgba(245, 206, 120, 0.30)", 1.22);
    } else if (worldId === "titan") {
      drawHalo(ctx, radius, "rgba(235, 162, 68, 0.36)", 1.26);
    } else if (worldId === "neptune") {
      drawHalo(ctx, radius, "rgba(82, 134, 255, 0.30)", 1.22);
    } else if (worldId === "uranus") {
      drawHalo(ctx, radius, "rgba(126, 224, 236, 0.28)", 1.2);
    } else if (worldId === "enceladus") {
      drawEnceladusPlumes(ctx, radius);
    } else if (worldId === "io") {
      drawIoPlume(ctx, radius);
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.clip();
    switch (worldId) {
      case "mercury":
        drawMercury(ctx, radius);
        break;
      case "venus":
        drawVenus(ctx, radius);
        break;
      case "earth":
        drawEarth(ctx, radius);
        break;
      case "mars":
        drawMars(ctx, radius);
        break;
      case "jupiter":
        drawJupiter(ctx, radius);
        break;
      case "saturn":
        drawSaturnBody(ctx, radius);
        break;
      case "uranus":
        drawUranusBody(ctx, radius);
        break;
      case "neptune":
        drawNeptune(ctx, radius);
        break;
      case "luna":
        drawLuna(ctx, radius);
        break;
      case "io":
        drawIo(ctx, radius);
        break;
      case "europa":
        drawEuropa(ctx, radius);
        break;
      case "ganymede":
        drawGanymede(ctx, radius);
        break;
      case "callisto":
        drawCallisto(ctx, radius);
        break;
      case "titan":
        drawTitan(ctx, radius);
        break;
      case "enceladus":
        drawEnceladus(ctx, radius);
        break;
      case "miranda":
        drawMiranda(ctx, radius);
        break;
      case "triton":
        drawTriton(ctx, radius);
        break;
      case "charon":
        drawCharon(ctx, radius);
        break;
      default:
        fillSphereGradient(ctx, radius, "#d4af37", "#6b5520");
    }
    applyTerminatorShading(ctx, radius);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(245, 238, 220, 0.22)";
    ctx.lineWidth = Math.max(1, radius * 0.03);
    ctx.stroke();
    if (worldId === "saturn") {
      drawSaturnRings(ctx, radius, false);
    } else if (worldId === "uranus") {
      drawUranusRings(ctx, radius, false);
    }
    ctx.restore();
  }
  function drawHalo(ctx, r, color, scale) {
    const g = ctx.createRadialGradient(0, 0, r * 0.88, 0, 0, r * scale);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  function fillSphereGradient(ctx, r, lightColor, midColor, darkColor) {
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.08, 0, 0, r * 1.15);
    g.addColorStop(0, lightColor);
    g.addColorStop(0.65, midColor);
    g.addColorStop(1, darkColor ?? midColor);
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
  }
  function applyTerminatorShading(ctx, r) {
    const highlight = ctx.createRadialGradient(-r * 0.38, -r * 0.38, r * 0.05, -r * 0.25, -r * 0.25, r * 0.9);
    highlight.addColorStop(0, "rgba(255, 252, 240, 0.24)");
    highlight.addColorStop(1, "rgba(255, 252, 240, 0)");
    ctx.fillStyle = highlight;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    const shadow = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.45, r * 0.15, r * 0.15, r * 1.25);
    shadow.addColorStop(0, "rgba(6, 10, 22, 0)");
    shadow.addColorStop(0.7, "rgba(6, 10, 22, 0.22)");
    shadow.addColorStop(1, "rgba(6, 10, 22, 0.68)");
    ctx.fillStyle = shadow;
    ctx.fillRect(-r, -r, r * 2, r * 2);
  }
  function drawCrater(ctx, x, y, cr, fill, rim) {
    ctx.beginPath();
    ctx.arc(x, y, cr, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = Math.max(0.8, cr * 0.16);
    ctx.stroke();
  }
  function drawMercury(ctx, r) {
    fillSphereGradient(ctx, r, "#c7c2b8", "#8d877e", "#58534d");
    drawCrater(ctx, -r * 0.24, -r * 0.12, r * 0.26, "rgba(92,86,78,0.55)", "rgba(225,218,205,0.45)");
    drawCrater(ctx, r * 0.32, r * 0.22, r * 0.18, "rgba(70,66,60,0.55)", "rgba(210,204,194,0.35)");
    drawCrater(ctx, r * 0.18, -r * 0.38, r * 0.13, "rgba(84,78,70,0.5)", "rgba(220,215,205,0.35)");
    drawCrater(ctx, -r * 0.4, r * 0.35, r * 0.15, "rgba(68,64,58,0.55)", "rgba(195,190,180,0.3)");
    drawCrater(ctx, -r * 0.05, r * 0.18, r * 0.09, "rgba(75,70,64,0.55)", "rgba(225,220,210,0.4)");
  }
  function drawVenus(ctx, r) {
    fillSphereGradient(ctx, r, "#f5dca4", "#d9a959", "#9c6c2c");
    ctx.strokeStyle = "rgba(255, 240, 200, 0.35)";
    ctx.lineWidth = r * 0.14;
    ctx.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      const y = i * r * 0.34;
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, y - r * 0.08);
      ctx.bezierCurveTo(-r * 0.3, y + r * 0.18, r * 0.3, y - r * 0.18, r * 1.1, y + r * 0.08);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(168, 112, 42, 0.28)";
    ctx.lineWidth = r * 0.09;
    for (let i = -1; i <= 1; i++) {
      const y = i * r * 0.44 + r * 0.16;
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, y + r * 0.1);
      ctx.bezierCurveTo(-r * 0.2, y - r * 0.16, r * 0.4, y + r * 0.16, r * 1.1, y - r * 0.06);
      ctx.stroke();
    }
  }
  function drawEarth(ctx, r) {
    fillSphereGradient(ctx, r, "#4db2f0", "#1d66b8", "#0d3166");
    ctx.fillStyle = "#4e9e68";
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.18, r * 0.32, r * 0.24, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6eb06b";
    ctx.beginPath();
    ctx.ellipse(-r * 0.12, r * 0.24, r * 0.2, r * 0.28, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8fa85e";
    ctx.beginPath();
    ctx.ellipse(r * 0.42, -r * 0.1, r * 0.28, r * 0.34, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(244, 250, 255, 0.88)";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.92, r * 0.48, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, r * 0.94, r * 0.42, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = r * 0.09;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-r * 0.75, -r * 0.4);
    ctx.quadraticCurveTo(-r * 0.1, -r * 0.55, r * 0.55, -r * 0.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.12);
    ctx.quadraticCurveTo(r * 0.1, r * 0.28, r * 0.78, r * 0.05);
    ctx.stroke();
  }
  function drawMars(ctx, r) {
    fillSphereGradient(ctx, r, "#e88b61", "#c45633", "#7d2f18");
    ctx.fillStyle = "rgba(98, 38, 22, 0.42)";
    ctx.beginPath();
    ctx.ellipse(r * 0.26, -r * 0.1, r * 0.32, r * 0.22, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(72, 22, 12, 0.72)";
    ctx.lineWidth = Math.max(1.4, r * 0.065);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-r * 0.48, r * 0.06);
    ctx.quadraticCurveTo(-r * 0.05, r * 0.16, r * 0.34, r * 0.08);
    ctx.stroke();
    drawCrater(ctx, -r * 0.42, -r * 0.28, r * 0.12, "rgba(232,140,95,0.55)", "rgba(130,52,28,0.45)");
    ctx.fillStyle = "rgba(248, 244, 240, 0.85)";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.92, r * 0.36, r * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawJupiter(ctx, r) {
    fillSphereGradient(ctx, r, "#f2dfc4", "#cfa06e", "#8c5c38");
    const bands = [
      [-0.74, 0.16, "#9c785c"],
      [-0.48, 0.2, "#e8d2b0"],
      [-0.24, 0.17, "#ba6d42"],
      [-0.02, 0.22, "#f0dec2"],
      [0.24, 0.19, "#b5613b"],
      [0.5, 0.18, "#dec29b"],
      [0.74, 0.18, "#8a684f"]
    ];
    for (const [yFrac, hFrac, color] of bands) {
      ctx.fillStyle = color;
      ctx.fillRect(-r, yFrac * r - hFrac * r / 2, r * 2, hFrac * r);
    }
    ctx.save();
    ctx.translate(r * 0.24, r * 0.26);
    ctx.fillStyle = "#c84b31";
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.24, r * 0.14, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f2c094";
    ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.stroke();
    ctx.restore();
  }
  function drawSaturnBody(ctx, r) {
    fillSphereGradient(ctx, r, "#f7e6be", "#d6b67c", "#967642");
    const bands = [
      [-0.55, 0.18, "rgba(176, 146, 94, 0.42)"],
      [-0.18, 0.16, "rgba(248, 232, 192, 0.45)"],
      [0.14, 0.2, "rgba(186, 150, 92, 0.42)"],
      [0.52, 0.18, "rgba(148, 120, 74, 0.45)"]
    ];
    for (const [yFrac, hFrac, color] of bands) {
      ctx.fillStyle = color;
      ctx.fillRect(-r, yFrac * r - hFrac * r / 2, r * 2, hFrac * r);
    }
  }
  function drawSaturnRings(ctx, r, backHalf) {
    ctx.save();
    ctx.rotate(-0.34);
    const startAngle = backHalf ? Math.PI : 0;
    const endAngle = backHalf ? Math.PI * 2 : Math.PI;
    const rings = [
      [2.18, 0.18, "rgba(226, 206, 165, 0.72)"],
      [1.92, 0.08, "rgba(18, 22, 36, 0.55)"],
      // Cassini Division
      [1.68, 0.26, "rgba(244, 226, 184, 0.86)"],
      [1.36, 0.12, "rgba(184, 162, 124, 0.48)"]
    ];
    for (const [rxMult, lwMult, color] of rings) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * rxMult, r * rxMult * 0.34, 0, startAngle, endAngle);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.2, r * lwMult);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawUranusBody(ctx, r) {
    fillSphereGradient(ctx, r, "#b5f0f5", "#6ec7d4", "#377c8f");
    ctx.fillStyle = "rgba(220, 250, 255, 0.18)";
    ctx.fillRect(-r, -r * 0.2, r * 2, r * 0.36);
  }
  function drawUranusRings(ctx, r, backHalf) {
    ctx.save();
    ctx.rotate(1.36);
    const startAngle = backHalf ? Math.PI : 0;
    const endAngle = backHalf ? Math.PI * 2 : Math.PI;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.78, r * 0.54, 0, startAngle, endAngle);
    ctx.strokeStyle = "rgba(190, 232, 240, 0.52)";
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.54, r * 0.46, 0, startAngle, endAngle);
    ctx.strokeStyle = "rgba(148, 200, 214, 0.35)";
    ctx.lineWidth = Math.max(0.8, r * 0.045);
    ctx.stroke();
    ctx.restore();
  }
  function drawNeptune(ctx, r) {
    fillSphereGradient(ctx, r, "#6a9bff", "#3362d6", "#162d7a");
    ctx.fillStyle = "rgba(16, 32, 92, 0.65)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, r * 0.14, r * 0.24, r * 0.14, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(224, 242, 255, 0.62)";
    ctx.lineWidth = Math.max(1, r * 0.055);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.28);
    ctx.lineTo(r * 0.32, -r * 0.22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, r * 0.34);
    ctx.lineTo(r * 0.64, r * 0.3);
    ctx.stroke();
  }
  function drawLuna(ctx, r) {
    fillSphereGradient(ctx, r, "#e2e5ea", "#b2b7c0", "#6d737e");
    ctx.fillStyle = "rgba(92, 97, 108, 0.55)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.22, -r * 0.18, r * 0.32, r * 0.26, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r * 0.26, -r * 0.06, r * 0.24, r * 0.22, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-r * 0.08, r * 0.16, r * 0.22, r * 0.16, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 247, 252, 0.45)";
    ctx.lineWidth = Math.max(0.8, r * 0.03);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(r * 0.08, r * 0.56);
      ctx.lineTo(r * 0.08 + Math.cos(a) * r * 0.42, r * 0.56 + Math.sin(a) * r * 0.42);
      ctx.stroke();
    }
    drawCrater(ctx, r * 0.08, r * 0.56, r * 0.1, "rgba(130,136,146,0.7)", "rgba(245,248,255,0.7)");
  }
  function drawIo(ctx, r) {
    fillSphereGradient(ctx, r, "#f5e06b", "#d9a838", "#995c1c");
    ctx.fillStyle = "rgba(214, 96, 36, 0.52)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, r * 0.15, r * 0.28, r * 0.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(248, 242, 184, 0.55)";
    ctx.beginPath();
    ctx.ellipse(r * 0.28, -r * 0.24, r * 0.22, r * 0.16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    const vents = [
      [-0.18, -0.22, 0.08],
      [0.24, 0.18, 0.1],
      [-0.36, 0.32, 0.07],
      [0.05, -0.02, 0.06]
    ];
    for (const [vx, vy, vr] of vents) {
      drawCrater(ctx, vx * r, vy * r, vr * r, "#2a1810", "#e66424");
    }
  }
  function drawIoPlume(ctx, r) {
    const g = ctx.createRadialGradient(r * 0.85, -r * 0.55, r * 0.05, r * 0.92, -r * 0.62, r * 0.42);
    g.addColorStop(0, "rgba(255, 224, 130, 0.75)");
    g.addColorStop(0.5, "rgba(128, 198, 255, 0.42)");
    g.addColorStop(1, "rgba(128, 198, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(r * 0.92, -r * 0.62, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawEuropa(ctx, r) {
    fillSphereGradient(ctx, r, "#f5f8fc", "#cfdce8", "#8da4ba");
    ctx.strokeStyle = "rgba(168, 92, 62, 0.62)";
    ctx.lineWidth = Math.max(1, r * 0.042);
    const arcs = [
      [-0.95, -0.25, 0, 0.1, 0.95, -0.35],
      [-0.85, 0.45, -0.1, -0.05, 0.9, 0.25],
      [-0.45, -0.95, 0.15, 0, 0.35, 0.95],
      [-0.75, -0.65, 0.05, 0.25, 0.78, 0.65],
      [0.55, -0.88, -0.15, 0.1, -0.45, 0.92]
    ];
    for (const [x1, y1, cx1, cy1, x2, y2] of arcs) {
      ctx.beginPath();
      ctx.moveTo(x1 * r, y1 * r);
      ctx.quadraticCurveTo(cx1 * r, cy1 * r, x2 * r, y2 * r);
      ctx.stroke();
    }
  }
  function drawGanymede(ctx, r) {
    fillSphereGradient(ctx, r, "#d9d2c5", "#9e9586", "#5e564b");
    ctx.fillStyle = "rgba(72, 62, 52, 0.65)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.26, r * 0.44, r * 0.36, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(235, 228, 214, 0.55)";
    ctx.lineWidth = Math.max(1, r * 0.055);
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, r * 0.42);
    ctx.quadraticCurveTo(r * 0.1, r * 0.12, r * 0.8, -r * 0.22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, r * 0.72);
    ctx.quadraticCurveTo(r * 0.25, r * 0.35, r * 0.85, r * 0.12);
    ctx.stroke();
  }
  function drawCallisto(ctx, r) {
    fillSphereGradient(ctx, r, "#9e9180", "#63594d", "#363029");
    ctx.strokeStyle = "rgba(218, 212, 200, 0.45)";
    ctx.lineWidth = Math.max(0.9, r * 0.03);
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.14, r * 0.12 * i, 0, Math.PI * 2);
      ctx.stroke();
    }
    const specks = [
      [0.32, -0.34, 0.055],
      [0.45, 0.12, 0.045],
      [-0.12, 0.44, 0.05],
      [0.18, 0.54, 0.04],
      [-0.52, 0.26, 0.045],
      [0.08, -0.58, 0.04],
      [-0.44, -0.48, 0.035],
      [0.58, -0.08, 0.035]
    ];
    ctx.fillStyle = "rgba(242, 240, 234, 0.85)";
    for (const [sx, sy, sr] of specks) {
      ctx.beginPath();
      ctx.arc(sx * r, sy * r, sr * r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawTitan(ctx, r) {
    fillSphereGradient(ctx, r, "#f5ba64", "#cf8630", "#7a4412");
    ctx.fillStyle = "rgba(130, 88, 38, 0.32)";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.78, r * 0.62, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawEnceladus(ctx, r) {
    fillSphereGradient(ctx, r, "#ffffff", "#dff0fa", "#9ebbd1");
    ctx.strokeStyle = "rgba(66, 158, 214, 0.78)";
    ctx.lineWidth = Math.max(1.1, r * 0.055);
    ctx.lineCap = "round";
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 0.22 - 0.18) * r, r * 0.62);
      ctx.lineTo((i * 0.22 + 0.18) * r, r * 0.86);
      ctx.stroke();
    }
  }
  function drawEnceladusPlumes(ctx, r) {
    ctx.save();
    const g = ctx.createLinearGradient(0, r * 0.85, 0, r * 1.62);
    g.addColorStop(0, "rgba(176, 236, 255, 0.85)");
    g.addColorStop(1, "rgba(176, 236, 255, 0)");
    ctx.fillStyle = g;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.16, r * 0.88);
      ctx.lineTo(i * r * 0.32 - r * 0.08, r * 1.56);
      ctx.lineTo(i * r * 0.32 + r * 0.08, r * 1.56);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  function drawMiranda(ctx, r) {
    fillSphereGradient(ctx, r, "#d9e0e8", "#9ea9b5", "#5b6570");
    ctx.strokeStyle = "rgba(244, 248, 252, 0.82)";
    ctx.lineWidth = Math.max(1.2, r * 0.075);
    ctx.beginPath();
    ctx.moveTo(-r * 0.24, -r * 0.1);
    ctx.lineTo(r * 0.06, -r * 0.38);
    ctx.lineTo(r * 0.36, -r * 0.08);
    ctx.stroke();
    ctx.strokeStyle = "rgba(42, 48, 58, 0.72)";
    ctx.lineWidth = Math.max(1.2, r * 0.065);
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, r * 0.25);
    ctx.lineTo(r * 0.45, r * 0.48);
    ctx.stroke();
  }
  function drawTriton(ctx, r) {
    fillSphereGradient(ctx, r, "#f0d8d2", "#cfa49c", "#875f5c");
    ctx.strokeStyle = "rgba(138, 92, 86, 0.4)";
    ctx.lineWidth = Math.max(0.8, r * 0.035);
    for (let x = -0.45; x <= 0.45; x += 0.3) {
      for (let y = -0.45; y <= 0; y += 0.26) {
        ctx.beginPath();
        ctx.arc(x * r, y * r, r * 0.11, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "rgba(244, 232, 228, 0.55)";
    ctx.beginPath();
    ctx.ellipse(0, r * 0.56, r * 0.78, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(66, 48, 52, 0.65)";
    ctx.lineWidth = Math.max(1, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(-r * 0.26, r * 0.56);
    ctx.lineTo(r * 0.02, r * 0.46);
    ctx.moveTo(r * 0.14, r * 0.62);
    ctx.lineTo(r * 0.42, r * 0.52);
    ctx.stroke();
  }
  function drawCharon(ctx, r) {
    fillSphereGradient(ctx, r, "#cfd2d6", "#91969e", "#52565e");
    const g = ctx.createRadialGradient(0, -r * 0.85, r * 0.08, 0, -r * 0.72, r * 0.62);
    g.addColorStop(0, "rgba(138, 46, 36, 0.92)");
    g.addColorStop(0.65, "rgba(156, 68, 50, 0.65)");
    g.addColorStop(1, "rgba(156, 68, 50, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 1.1);
    ctx.strokeStyle = "rgba(54, 58, 66, 0.72)";
    ctx.lineWidth = Math.max(1.2, r * 0.055);
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, r * 0.16);
    ctx.quadraticCurveTo(0, r * 0.26, r * 0.78, r * 0.1);
    ctx.stroke();
  }

  // src/render/orreryCanvas.ts
  var OrreryCanvas = class {
    canvas;
    ctx;
    backdropImg;
    backdropLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    simTime = 0;
    paused = false;
    speedMult = 1;
    zoomMode = "full";
    interactive = false;
    solvedIds = /* @__PURE__ */ new Set();
    hoveredWorldId = null;
    focusedWorldId = null;
    stars = [];
    windParticles = [];
    bursts = [];
    hitTargets = [];
    onWorldClick;
    constructor(canvas, onWorldClick) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D canvas context");
      this.ctx = ctx;
      this.onWorldClick = onWorldClick;
      this.backdropImg = new Image();
      this.backdropImg.onload = () => {
        this.backdropLoaded = true;
      };
      this.backdropImg.src = "assets/backgrounds/atlas_starfield.png";
      this.initAmbientParticles();
      this.bindEvents();
      this.resize();
    }
    initAmbientParticles() {
      let seed = 4219;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 95; i++) {
        this.stars.push({
          x: rand(),
          y: rand(),
          r: 0.6 + rand() * 1.4,
          phase: rand() * Math.PI * 2,
          speed: 0.7 + rand() * 1.4
        });
      }
      for (let i = 0; i < 42; i++) {
        this.windParticles.push({
          angle: rand() * Math.PI * 2,
          dist: 0.04 + rand() * 0.44,
          speed: 0.055 + rand() * 0.045,
          alpha: 0.25 + rand() * 0.4
        });
      }
    }
    bindEvents() {
      this.canvas.addEventListener("pointermove", (ev) => {
        if (!this.interactive) {
          this.hoveredWorldId = null;
          this.canvas.style.cursor = "default";
          return;
        }
        const hit = this.pickWorld(ev.clientX, ev.clientY);
        this.hoveredWorldId = hit?.worldId ?? null;
        this.canvas.style.cursor = hit && hit.solved ? "pointer" : "default";
      });
      this.canvas.addEventListener("pointerdown", (ev) => {
        if (!this.interactive) return;
        const hit = this.pickWorld(ev.clientX, ev.clientY);
        if (hit && hit.solved) {
          this.focusedWorldId = hit.worldId;
          this.onWorldClick(hit.worldId);
        }
      });
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    setSolvedIds(ids) {
      this.solvedIds = new Set(ids);
    }
    setInteractive(enabled) {
      this.interactive = enabled;
      if (!enabled) {
        this.hoveredWorldId = null;
        this.canvas.style.cursor = "default";
      }
    }
    setPaused(paused) {
      this.paused = paused;
    }
    isPaused() {
      return this.paused;
    }
    setSpeedMultiplier(mult) {
      this.speedMult = mult;
    }
    setZoomMode(zoom) {
      this.zoomMode = zoom;
    }
    setFocusedWorld(worldId) {
      this.focusedWorldId = worldId;
    }
    triggerWorldUnlockBurst(worldId) {
      const world = WORLDS_BY_ID[worldId];
      this.bursts.push({
        worldId,
        age: 0,
        maxAge: 1.25,
        color: world?.accentColor ?? "#e8c86e"
      });
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      if (!this.paused) {
        this.simTime += clamped * this.speedMult;
      }
      for (const p of this.windParticles) {
        p.dist += clamped * p.speed * (this.paused ? 0.2 : 1);
        if (p.dist > 0.48) {
          p.dist = 0.04;
        }
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        this.bursts[i].age += clamped;
        if (this.bursts[i].age >= this.bursts[i].maxAge) {
          this.bursts.splice(i, 1);
        }
      }
    }
    pickWorld(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      let best = null;
      let bestDist = Infinity;
      for (const h of this.hitTargets) {
        const dx = x - h.x;
        const dy = y - h.y;
        const d = Math.hypot(dx, dy);
        if (d <= h.hitRadius && d < bestDist) {
          best = h;
          bestDist = d;
        }
      }
      return best;
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#080c18";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.backdropLoaded) {
        const imgRatio = this.backdropImg.width / this.backdropImg.height;
        const viewRatio = this.width / this.height;
        let dw = this.width;
        let dh = this.height;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          dh = this.width / imgRatio;
          dy = (this.height - dh) / 2;
        } else {
          dw = this.height * imgRatio;
          dx = (this.width - dw) / 2;
        }
        ctx.globalAlpha = 0.56;
        ctx.drawImage(this.backdropImg, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
      const vig = ctx.createRadialGradient(
        this.width / 2,
        this.height / 2,
        Math.min(this.width, this.height) * 0.18,
        this.width / 2,
        this.height / 2,
        Math.max(this.width, this.height) * 0.72
      );
      vig.addColorStop(0, "rgba(11, 16, 32, 0.15)");
      vig.addColorStop(1, "rgba(5, 8, 18, 0.72)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
      for (const s of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.simTime * s.speed + s.phase));
        ctx.fillStyle = `rgba(245, 238, 220, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const cx = this.width * 0.5;
      const cy = this.interactive ? this.height * 0.47 : this.height * 0.5;
      const minDim = Math.min(this.width, this.height);
      const zoomScale = this.zoomMode === "inner" ? 1.85 : this.zoomMode === "outer" ? 1.08 : 1;
      const maxRadius = minDim * (this.interactive ? 0.365 : 0.44) * zoomScale;
      this.drawSolarWind(ctx, cx, cy, maxRadius);
      const ringRadii = this.computeRingRadii(maxRadius);
      this.drawOrbitTracks(ctx, cx, cy, ringRadii, maxRadius);
      this.drawFrostLine(ctx, cx, cy, (ringRadii[4] + ringRadii[5]) * 0.5);
      this.drawSun(ctx, cx, cy, Math.max(14, maxRadius * 0.058));
      this.hitTargets = [];
      const planetPositions = /* @__PURE__ */ new Map();
      const planets = WORLDS.filter((w) => w.kind === "planet" || w.id === "charon");
      for (const world of planets) {
        const orbitR = ringRadii[world.orbitRing] ?? maxRadius * 0.9;
        const angle = world.initialAngle + this.simTime * world.orbitSpeed;
        const x = cx + Math.cos(angle) * orbitR;
        const y = cy + Math.sin(angle) * orbitR * 0.88;
        const solved = this.solvedIds.has(world.id);
        const drawR = Math.max(7, world.visualRadius * (minDim / 740) * (this.zoomMode === "inner" ? 1.15 : 1));
        planetPositions.set(world.id, { x, y, r: drawR });
        if (world.id === "jupiter" && solved) {
          this.drawJovianShepherding(ctx, x, y, drawR);
        }
        this.drawOrreryWorld(ctx, world, x, y, drawR, solved);
      }
      const moons = WORLDS.filter((w) => w.kind === "moon" && w.parentId && w.parentId !== "kuiper");
      for (const moon of moons) {
        const parent = planetPositions.get(moon.parentId);
        if (!parent) continue;
        const moonOrbitR = parent.r + 10 + moon.orbitRing * (minDim < 500 ? 6.5 : 9.5);
        const angle = moon.initialAngle + this.simTime * moon.orbitSpeed;
        const x = parent.x + Math.cos(angle) * moonOrbitR;
        const y = parent.y + Math.sin(angle) * moonOrbitR * 0.86;
        const solved = this.solvedIds.has(moon.id);
        const drawR = Math.max(4.5, moon.visualRadius * (minDim / 760));
        if (this.interactive || solved) {
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(parent.x, parent.y, moonOrbitR, moonOrbitR * 0.86, 0, 0, Math.PI * 2);
          ctx.strokeStyle = moon.orbitSpeed < 0 ? "rgba(192, 132, 252, 0.25)" : "rgba(212, 175, 55, 0.16)";
          ctx.setLineDash(moon.orbitSpeed < 0 ? [3, 3] : []);
          ctx.lineWidth = 0.9;
          ctx.stroke();
          ctx.restore();
        }
        this.drawOrreryWorld(ctx, moon, x, y, drawR, solved);
      }
      for (const b of this.bursts) {
        const target = this.hitTargets.find((h) => h.worldId === b.worldId);
        if (!target) continue;
        const p = b.age / b.maxAge;
        const r = 10 + p * 54;
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = (1 - p) * 0.85;
        ctx.lineWidth = 2.2 * (1 - p) + 0.5;
        ctx.beginPath();
        ctx.arc(target.x, target.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    computeRingRadii(maxR) {
      return {
        1: maxR * 0.15,
        // Mercury
        2: maxR * 0.23,
        // Venus
        3: maxR * 0.32,
        // Earth
        4: maxR * 0.41,
        // Mars
        // Frost Line at ~0.48
        5: maxR * 0.58,
        // Jupiter
        6: maxR * 0.72,
        // Saturn
        7: maxR * 0.83,
        // Uranus
        8: maxR * 0.92,
        // Neptune
        9: maxR * 0.99
        // Kuiper Belt (Charon)
      };
    }
    drawSolarWind(ctx, cx, cy, maxR) {
      ctx.save();
      for (const p of this.windParticles) {
        const r1 = p.dist * maxR;
        const r2 = (p.dist + 0.025) * maxR;
        const fade = Math.max(0, 1 - p.dist / 0.48);
        ctx.strokeStyle = `rgba(245, 182, 92, ${(p.alpha * fade * 0.65).toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(p.angle) * r1, cy + Math.sin(p.angle) * r1 * 0.88);
        ctx.lineTo(cx + Math.cos(p.angle) * r2, cy + Math.sin(p.angle) * r2 * 0.88);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawOrbitTracks(ctx, cx, cy, radii, _maxR) {
      ctx.save();
      for (let i = 1; i <= 9; i++) {
        const r = radii[i];
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.88, 0, 0, Math.PI * 2);
        if (i === 9) {
          ctx.strokeStyle = "rgba(155, 130, 230, 0.22)";
          ctx.setLineDash([4, 6]);
        } else {
          ctx.strokeStyle = i <= 4 ? "rgba(212, 175, 55, 0.20)" : "rgba(212, 175, 55, 0.16)";
          ctx.setLineDash([]);
        }
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawFrostLine(ctx, cx, cy, frostR) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, frostR, frostR * 0.88, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(94, 201, 230, 0.42)";
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (this.interactive && frostR > 90) {
        ctx.setLineDash([]);
        ctx.font = '600 11px "Space Mono", monospace';
        ctx.fillStyle = "rgba(130, 222, 245, 0.88)";
        ctx.textAlign = "center";
        ctx.fillText("\u2726 FROST LINE (ICE CONDENSATION ZONE) \u2726", cx, cy - frostR * 0.88 - 8);
      }
      ctx.restore();
    }
    drawJovianShepherding(ctx, x, y, r) {
      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 2.2);
      ctx.beginPath();
      ctx.arc(x, y, r * 2.4 + pulse * 5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(217, 160, 91, ${(0.14 + pulse * 0.12).toFixed(2)})`;
      ctx.setLineDash([3, 5]);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    drawSun(ctx, cx, cy, r) {
      const glow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 3.1);
      glow.addColorStop(0, "rgba(255, 224, 130, 0.92)");
      glow.addColorStop(0.32, "rgba(245, 160, 62, 0.45)");
      glow.addColorStop(0.7, "rgba(212, 110, 42, 0.12)");
      glow.addColorStop(1, "rgba(212, 110, 42, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 3.1, 0, Math.PI * 2);
      ctx.fill();
      const disc = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
      disc.addColorStop(0, "#fff7d6");
      disc.addColorStop(0.65, "#f5b841");
      disc.addColorStop(1, "#d97224");
      ctx.fillStyle = disc;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    drawOrreryWorld(ctx, world, x, y, r, solved) {
      const isHovered = this.hoveredWorldId === world.id;
      const isFocused = this.focusedWorldId === world.id;
      this.hitTargets.push({
        worldId: world.id,
        x,
        y,
        hitRadius: Math.max(22, r * 1.65),
        solved
      });
      if (solved) {
        const spriteSize = Math.max(48, Math.round(r * 3.6));
        const sprite = getPlanetSprite(world.id, spriteSize);
        const drawW = r * 3;
        ctx.drawImage(sprite, x - drawW / 2, y - drawW / 2, drawW, drawW);
        if (this.interactive && (isHovered || isFocused)) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, r + 6, 0, Math.PI * 2);
          ctx.strokeStyle = "#f5eedc";
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.restore();
        }
        if (this.interactive) {
          const showLabel = world.kind === "planet" || world.id === "charon" || isHovered || isFocused || this.zoomMode !== "full";
          if (showLabel) {
            ctx.save();
            ctx.font = world.kind === "planet" ? '700 11px "Spectral", Georgia, serif' : '600 10px "Space Mono", monospace';
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(8, 12, 24, 0.78)";
            const label = world.name.replace(" (Moon)", "");
            const tw = ctx.measureText(label).width;
            ctx.fillRect(x - tw / 2 - 4, y + r + 5, tw + 8, 14);
            ctx.fillStyle = isHovered || isFocused ? "#fff5d6" : "#e8dcc0";
            ctx.fillText(label, x, y + r + 15);
            ctx.restore();
          }
        }
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, Math.max(4.5, r * 0.72), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
        ctx.fill();
        ctx.strokeStyle = "rgba(212, 175, 55, 0.42)";
        ctx.setLineDash([2.5, 2.5]);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "cosmic_atlas_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    solvedIds: [],
    currentChapterIndex: 0,
    score: 0,
    bestScore: 0,
    streak: 0,
    attempts: 0,
    correctMatches: 0,
    tutorialSeen: false,
    seenChapterConcepts: []
  };
  function shuffleArray(items, seedInput) {
    const arr = [...items];
    let seed = seedInput || 1337;
    const nextRand = () => {
      seed = seed * 16807 % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  var CosmicAtlasApp = class {
    orrery;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    viewMode = "atlas";
    selectedWorldId = null;
    selectedCardId = null;
    modalOpen = null;
    lastMatchedWorldId = null;
    shuffledCardOrder = {};
    zoomIndex = 0;
    zoomModes = ["full", "inner", "outer"];
    speedIndex = 0;
    speedModes = [1, 2, 0.5];
    rafId = 0;
    lastTimestamp = 0;
    isTouchDevice = false;
    // DOM elements
    elTitleScreen;
    elTopHud;
    elAtlasWorkspace;
    elOrreryHud;
    elModalBackdrop;
    elModalContent;
    elBtnStartNew;
    elBtnContinue;
    elHudChapter;
    elHudProgress;
    elHudScore;
    elBtnModeAtlas;
    elBtnModeOrrery;
    elBtnMute;
    elChapterBadge;
    elChapterInstruction;
    elChapterDots;
    elFeedbackBanner;
    elFeedbackIcon;
    elFeedbackText;
    elBtnFeedbackInspect;
    elWorldsRemaining;
    elWorldsList;
    elCardsList;
    elBtnOrreryPlay;
    elBtnOrrerySpeed;
    elBtnOrreryZoom;
    elOrrerySolvedDock;
    constructor() {
      const canvas = document.getElementById("orrery-canvas");
      this.orrery = new OrreryCanvas(canvas, (worldId) => {
        atlasAudio.playSfx("ui_click");
        this.openWorldPosterModal(worldId);
      });
      this.isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.cacheDom();
      this.bindUiEvents();
      this.registerWindowHandle();
    }
    async init() {
      void atlasAudio.preload();
      await this.hydrateSave();
      for (const ch of CHAPTERS) {
        this.shuffledCardOrder[ch.id] = shuffleArray(ch.worldIds, ch.id * 9173 + 42);
      }
      if (this.save.solvedIds.length > 0 && this.save.solvedIds.length < WORLDS.length) {
        this.elBtnContinue.classList.remove("hidden");
        this.elBtnContinue.textContent = `Continue Atlas (${this.save.solvedIds.length}/18)`;
      }
      const titleHint = document.getElementById("title-hint");
      if (titleHint && this.isTouchDevice) {
        titleHint.textContent = "Tap a world portrait, then tap its matching physical fingerprint card.";
      }
      this.orrery.setSolvedIds(this.save.solvedIds);
      this.updateMuteButton();
      registerAutoSave(
        () => ({ [SAVE_KEY]: this.save }),
        { intervalMs: 12e3 }
      );
      window.addEventListener("resize", () => this.orrery.resize());
      this.startLoop();
    }
    async hydrateSave() {
      try {
        const raw = await loadState(SAVE_KEY, null);
        if (raw && typeof raw === "object") {
          const validIds = Array.isArray(raw.solvedIds) ? raw.solvedIds.filter((id) => typeof id === "string" && Boolean(WORLDS_BY_ID[id])) : [];
          const chapterIdx = Number.isFinite(raw.currentChapterIndex) && raw.currentChapterIndex >= 0 && raw.currentChapterIndex < CHAPTERS.length ? raw.currentChapterIndex : 0;
          this.save = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            solvedIds: Array.from(new Set(validIds)),
            currentChapterIndex: chapterIdx,
            score: Number.isFinite(raw.score) ? raw.score : 0,
            bestScore: Number.isFinite(raw.bestScore) ? raw.bestScore : 0,
            streak: Number.isFinite(raw.streak) ? raw.streak : 0,
            attempts: Number.isFinite(raw.attempts) ? raw.attempts : 0,
            correctMatches: Number.isFinite(raw.correctMatches) ? raw.correctMatches : 0,
            seenChapterConcepts: Array.isArray(raw.seenChapterConcepts) ? raw.seenChapterConcepts.filter((n) => Number.isFinite(n)) : []
          };
        }
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
    }
    persistSave() {
      this.save.bestScore = Math.max(this.save.bestScore, this.save.score);
      void saveState(SAVE_KEY, this.save);
    }
    cacheDom() {
      this.elTitleScreen = document.getElementById("title-screen");
      this.elTopHud = document.getElementById("top-hud");
      this.elAtlasWorkspace = document.getElementById("atlas-workspace");
      this.elOrreryHud = document.getElementById("orrery-hud");
      this.elModalBackdrop = document.getElementById("modal-backdrop");
      this.elModalContent = document.getElementById("modal-content");
      this.elBtnStartNew = document.getElementById("btn-start-new");
      this.elBtnContinue = document.getElementById("btn-continue");
      this.elHudChapter = document.getElementById("hud-chapter-label");
      this.elHudProgress = document.getElementById("hud-progress-count");
      this.elHudScore = document.getElementById("hud-score");
      this.elBtnModeAtlas = document.getElementById("btn-mode-atlas");
      this.elBtnModeOrrery = document.getElementById("btn-mode-orrery");
      this.elBtnMute = document.getElementById("btn-mute");
      this.elChapterBadge = document.getElementById("chapter-badge");
      this.elChapterInstruction = document.getElementById("chapter-instruction");
      this.elChapterDots = document.getElementById("chapter-dots");
      this.elFeedbackBanner = document.getElementById("feedback-banner");
      this.elFeedbackIcon = document.getElementById("feedback-icon");
      this.elFeedbackText = document.getElementById("feedback-text");
      this.elBtnFeedbackInspect = document.getElementById("btn-feedback-inspect");
      this.elWorldsRemaining = document.getElementById("worlds-remaining-label");
      this.elWorldsList = document.getElementById("worlds-list");
      this.elCardsList = document.getElementById("cards-list");
      this.elBtnOrreryPlay = document.getElementById("btn-orrery-play");
      this.elBtnOrrerySpeed = document.getElementById("btn-orrery-speed");
      this.elBtnOrreryZoom = document.getElementById("btn-orrery-zoom");
      this.elOrrerySolvedDock = document.getElementById("orrery-solved-dock");
    }
    bindUiEvents() {
      this.elBtnStartNew.addEventListener("click", () => {
        atlasAudio.unlockAndStartBgm();
        atlasAudio.playSfx("ui_click");
        this.startNewExpedition();
      });
      this.elBtnContinue.addEventListener("click", () => {
        atlasAudio.unlockAndStartBgm();
        atlasAudio.playSfx("ui_click");
        this.enterPlayingScreen(false);
      });
      this.elBtnModeAtlas.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.setViewMode("atlas");
      });
      this.elBtnModeOrrery.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.setViewMode("orrery");
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.openGlossaryModal();
      });
      document.getElementById("btn-guide").addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.openTutorialModal(1);
      });
      document.getElementById("btn-chapter-concept").addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.openChapterConceptModal(this.currentChapter().id);
      });
      this.elBtnMute.addEventListener("click", () => {
        atlasAudio.toggleMute();
        this.updateMuteButton();
      });
      this.elBtnFeedbackInspect.addEventListener("click", () => {
        if (this.lastMatchedWorldId) {
          atlasAudio.playSfx("ui_click");
          this.openWorldPosterModal(this.lastMatchedWorldId);
        }
      });
      this.elBtnOrreryPlay.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        const next = !this.orrery.isPaused();
        this.orrery.setPaused(next);
        this.elBtnOrreryPlay.textContent = next ? "Resume Orbits" : "Pause Orbits";
      });
      this.elBtnOrrerySpeed.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.speedIndex = (this.speedIndex + 1) % this.speedModes.length;
        const mult = this.speedModes[this.speedIndex];
        this.orrery.setSpeedMultiplier(mult);
        this.elBtnOrrerySpeed.textContent = `Speed: ${mult}\xD7`;
      });
      this.elBtnOrreryZoom.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.zoomIndex = (this.zoomIndex + 1) % this.zoomModes.length;
        const z = this.zoomModes[this.zoomIndex];
        this.orrery.setZoomMode(z);
        const label = z === "full" ? "Full" : z === "inner" ? "Inner" : "Outer";
        this.elBtnOrreryZoom.textContent = `View: ${label}`;
      });
      this.elModalBackdrop.addEventListener("click", (ev) => {
        if (ev.target === this.elModalBackdrop) {
          this.closeModal();
        }
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" && this.modalOpen) {
          this.closeModal();
          return;
        }
        if (ev.key === "m" || ev.key === "M") {
          atlasAudio.toggleMute();
          this.updateMuteButton();
          return;
        }
        if (this.screen === "playing" && !this.modalOpen && this.viewMode === "atlas") {
          const ch = this.currentChapter();
          const unsolvedWorlds = ch.worldIds.filter((id) => !this.save.solvedIds.includes(id));
          if (unsolvedWorlds.length === 0) return;
          if (ev.key === "ArrowRight" || ev.key === "ArrowDown" || ev.key === "d" || ev.key === "D" || ev.key === "s" || ev.key === "S") {
            const idx = this.selectedWorldId ? unsolvedWorlds.indexOf(this.selectedWorldId) : -1;
            const next = unsolvedWorlds[(idx + 1) % unsolvedWorlds.length];
            this.handleWorldSelect(next);
          } else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp" || ev.key === "a" || ev.key === "A" || ev.key === "w" || ev.key === "W") {
            const idx = this.selectedWorldId ? unsolvedWorlds.indexOf(this.selectedWorldId) : 0;
            const prev = unsolvedWorlds[(idx - 1 + unsolvedWorlds.length) % unsolvedWorlds.length];
            this.handleWorldSelect(prev);
          } else if (ev.key === " " || ev.key === "Enter") {
            if (!this.selectedWorldId) {
              this.handleWorldSelect(unsolvedWorlds[0]);
            } else {
              const cardOrder = (this.shuffledCardOrder[ch.id] ?? ch.worldIds).filter(
                (id) => !this.save.solvedIds.includes(id)
              );
              if (cardOrder.length > 0) {
                this.handleCardSelect(cardOrder[0]);
              }
            }
          }
        }
      });
    }
    updateMuteButton() {
      const muted = atlasAudio.isMuted();
      this.elBtnMute.textContent = muted ? "\u266A Off" : "\u266A On";
      this.elBtnMute.setAttribute("aria-pressed", String(muted));
    }
    currentChapter() {
      return CHAPTERS[this.save.currentChapterIndex] ?? CHAPTERS[0];
    }
    startNewExpedition() {
      const prevBest = this.save.bestScore;
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        bestScore: prevBest
      };
      void deleteState(SAVE_KEY);
      this.orrery.setSolvedIds([]);
      this.enterPlayingScreen(true);
    }
    enterPlayingScreen(isFreshRun) {
      this.screen = this.save.solvedIds.length >= WORLDS.length ? "gameover" : "playing";
      this.elTitleScreen.classList.add("hidden");
      this.elTopHud.classList.remove("hidden");
      this.selectedWorldId = null;
      this.selectedCardId = null;
      this.setViewMode(this.screen === "gameover" ? "orrery" : "atlas");
      this.renderHud();
      this.renderMatchingBoard();
      if (isFreshRun && !this.save.tutorialSeen) {
        this.save.tutorialSeen = true;
        this.save.seenChapterConcepts.push(1);
        this.persistSave();
        this.showFeedback(
          "hint",
          "<strong>Master Cartographer Tutorial:</strong> Tap a <strong>World</strong> on the left, then tap its matching <strong>Physical Fingerprint</strong> (Density in g/cm\xB3, Rings, Atmosphere, Geology) on the right. Water = 1.00 g/cm\xB3 \u2014 start with the 4 Inner Rocky Worlds!",
          false
        );
      } else {
        this.hideFeedback();
      }
    }
    setViewMode(mode) {
      this.viewMode = mode;
      const isOrrery = mode === "orrery";
      this.elBtnModeAtlas.classList.toggle("active", !isOrrery);
      this.elBtnModeOrrery.classList.toggle("active", isOrrery);
      this.elBtnModeAtlas.setAttribute("aria-selected", String(!isOrrery));
      this.elBtnModeOrrery.setAttribute("aria-selected", String(isOrrery));
      this.elAtlasWorkspace.classList.toggle("hidden", isOrrery);
      this.elOrreryHud.classList.toggle("hidden", !isOrrery);
      this.orrery.setInteractive(isOrrery);
      if (isOrrery) {
        this.renderOrreryDock();
      }
    }
    renderHud() {
      const ch = this.currentChapter();
      this.elHudChapter.textContent = ch.title;
      this.elHudProgress.textContent = `${this.save.solvedIds.length} / ${WORLDS.length}`;
      this.elHudScore.textContent = String(this.save.score);
    }
    renderMatchingBoard() {
      const ch = this.currentChapter();
      this.elChapterBadge.textContent = ch.badge;
      this.elChapterBadge.style.background = ch.accentColor;
      const solvedSet = new Set(this.save.solvedIds);
      const remaining = ch.worldIds.filter((id) => !solvedSet.has(id)).length;
      this.elWorldsRemaining.textContent = remaining === 0 ? "Chapter complete!" : `${remaining} remaining`;
      if (ch.isWarmup) {
        this.elChapterInstruction.textContent = "Warmup: Match the 4 inner rocky worlds by density & atmosphere to unlock the outer Solar System.";
      } else {
        this.elChapterInstruction.textContent = "Select a world portrait, then select its matching physical fingerprint card.";
      }
      this.elChapterDots.innerHTML = "";
      CHAPTERS.forEach((c, idx) => {
        const allSolved = c.worldIds.every((id) => solvedSet.has(id));
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `chapter-dot ${idx === this.save.currentChapterIndex ? "current" : ""} ${allSolved ? "done" : ""}`;
        dot.textContent = `Ch ${c.id}`;
        dot.title = c.title;
        const warmupDone = CHAPTERS[0].worldIds.every((id) => solvedSet.has(id));
        const unlocked = idx === 0 || warmupDone;
        dot.disabled = !unlocked;
        if (!unlocked) dot.style.opacity = "0.45";
        dot.addEventListener("click", () => {
          if (!unlocked) return;
          atlasAudio.playSfx("ui_click");
          this.save.currentChapterIndex = idx;
          this.selectedWorldId = null;
          this.selectedCardId = null;
          this.hideFeedback();
          this.renderHud();
          this.renderMatchingBoard();
          if (!this.save.seenChapterConcepts.includes(c.id)) {
            this.openChapterConceptModal(c.id);
          }
        });
        this.elChapterDots.appendChild(dot);
      });
      this.elWorldsList.innerHTML = "";
      for (const worldId of ch.worldIds) {
        const world = WORLDS_BY_ID[worldId];
        const isSolved = solvedSet.has(worldId);
        const isSelected = this.selectedWorldId === worldId;
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = `world-tile ${isSelected ? "selected" : ""} ${isSolved ? "solved" : ""}`;
        tile.dataset.worldId = worldId;
        const spriteWrap = document.createElement("div");
        spriteWrap.className = "world-sprite-wrap";
        const spriteCanvas = document.createElement("canvas");
        spriteCanvas.width = 128;
        spriteCanvas.height = 128;
        const sctx = spriteCanvas.getContext("2d");
        if (sctx) {
          sctx.drawImage(getPlanetSprite(worldId, 128), 0, 0);
        }
        spriteWrap.appendChild(spriteCanvas);
        const nameEl = document.createElement("div");
        nameEl.className = "world-tile-name";
        nameEl.textContent = world.name;
        const subEl = document.createElement("div");
        subEl.className = "world-tile-sub";
        subEl.textContent = isSolved ? `${world.density.toFixed(2)} g/cm\xB3` : world.zoneLabel;
        tile.appendChild(spriteWrap);
        tile.appendChild(nameEl);
        tile.appendChild(subEl);
        if (isSolved) {
          const stamp = document.createElement("div");
          stamp.className = "solved-stamp";
          stamp.textContent = "\u2713 Inspect";
          tile.appendChild(stamp);
        }
        tile.addEventListener("click", () => this.handleWorldSelect(worldId));
        this.elWorldsList.appendChild(tile);
      }
      this.elCardsList.innerHTML = "";
      const cardIds = this.shuffledCardOrder[ch.id] ?? ch.worldIds;
      for (const cardId of cardIds) {
        const world = WORLDS_BY_ID[cardId];
        const isSolved = solvedSet.has(cardId);
        const isSelected = this.selectedCardId === cardId;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `fp-card ${isSelected ? "selected" : ""} ${isSolved ? "solved" : ""}`;
        card.dataset.cardId = cardId;
        card.disabled = isSolved;
        const pct = Math.min(100, Math.round(world.density / 5.6 * 100));
        card.innerHTML = `
        <div class="fp-density-row">
          <span class="fp-density-val">${world.density.toFixed(2)} g/cm\xB3</span>
          <span class="fp-label-tag">${isSolved ? `\u2713 ${world.name}` : "Fingerprint"}</span>
        </div>
        <div class="density-bar-track" title="Density compared to liquid water (white mark = 1.00 g/cm\xB3)">
          <div class="density-bar-fill" style="width:${pct}%"></div>
          <div class="density-water-mark"></div>
        </div>
        <div class="fp-row"><strong>Rings:</strong>${world.rings}</div>
        <div class="fp-row"><strong>Atmosphere:</strong>${world.atmosphere}</div>
        <div class="fp-row"><strong>Geology:</strong>${world.geology}</div>
      `;
        card.addEventListener("click", () => this.handleCardSelect(cardId));
        this.elCardsList.appendChild(card);
      }
    }
    handleWorldSelect(worldId) {
      const solvedSet = new Set(this.save.solvedIds);
      if (solvedSet.has(worldId)) {
        atlasAudio.playSfx("ui_click");
        this.openWorldPosterModal(worldId);
        return;
      }
      atlasAudio.playSfx("card_snap");
      this.selectedWorldId = this.selectedWorldId === worldId ? null : worldId;
      if (this.selectedWorldId && this.selectedCardId) {
        this.evaluateMatch(this.selectedWorldId, this.selectedCardId);
      } else {
        this.renderMatchingBoard();
      }
    }
    handleCardSelect(cardId) {
      if (this.save.solvedIds.includes(cardId)) return;
      atlasAudio.playSfx("card_snap", 1.08);
      this.selectedCardId = this.selectedCardId === cardId ? null : cardId;
      if (this.selectedWorldId && this.selectedCardId) {
        this.evaluateMatch(this.selectedWorldId, this.selectedCardId);
      } else {
        this.renderMatchingBoard();
      }
    }
    evaluateMatch(worldId, cardId) {
      this.save.attempts += 1;
      const world = WORLDS_BY_ID[worldId];
      const card = WORLDS_BY_ID[cardId];
      if (worldId === cardId) {
        this.save.solvedIds.push(worldId);
        this.save.correctMatches += 1;
        this.save.streak += 1;
        const points = 100 + Math.min(this.save.streak - 1, 5) * 25;
        this.save.score += points;
        this.lastMatchedWorldId = worldId;
        this.selectedWorldId = null;
        this.selectedCardId = null;
        this.orrery.setSolvedIds(this.save.solvedIds);
        this.orrery.triggerWorldUnlockBurst(worldId);
        this.persistSave();
        if (this.save.solvedIds.length >= WORLDS.length) {
          atlasAudio.playSfx("orrery_fanfare");
        } else {
          atlasAudio.playSfx("match_correct");
        }
        this.showFeedback(
          "success",
          `<strong>${world.name} cataloged!</strong> (+${points} pts) \u2014 ${world.densityNote}. Added to your rotating Orrery!`,
          true
        );
        this.renderHud();
        this.renderMatchingBoard();
        this.checkChapterOrGameCompletion();
      } else {
        this.save.streak = 0;
        this.selectedCardId = null;
        atlasAudio.playSfx("hint_gentle");
        const clue = buildGentleHint(world, card);
        this.showFeedback("hint", `<strong>Cartographer\u2019s Clue:</strong> ${clue}`, false);
        this.renderMatchingBoard();
      }
    }
    checkChapterOrGameCompletion() {
      const solvedSet = new Set(this.save.solvedIds);
      const ch = this.currentChapter();
      if (this.save.solvedIds.length >= WORLDS.length) {
        this.screen = "gameover";
        this.setViewMode("orrery");
        this.openGrandCompletionModal();
        return;
      }
      const chapterComplete = ch.worldIds.every((id) => solvedSet.has(id));
      if (chapterComplete) {
        const nextIdx = CHAPTERS.findIndex(
          (c) => !c.worldIds.every((id) => solvedSet.has(id))
        );
        if (nextIdx !== -1 && nextIdx !== this.save.currentChapterIndex) {
          atlasAudio.playSfx("zone_unlock");
          this.save.currentChapterIndex = nextIdx;
          this.persistSave();
          this.renderHud();
          this.renderMatchingBoard();
          this.openChapterUnlockModal(ch.title, CHAPTERS[nextIdx].id);
        }
      }
    }
    showFeedback(type, html, showInspect) {
      this.elFeedbackBanner.classList.remove("hidden", "success", "hint");
      this.elFeedbackBanner.classList.add(type);
      this.elFeedbackIcon.textContent = type === "success" ? "\u2726" : "\u{1F4A1}";
      this.elFeedbackText.innerHTML = html;
      this.elBtnFeedbackInspect.classList.toggle("hidden", !showInspect);
    }
    hideFeedback() {
      this.elFeedbackBanner.classList.add("hidden");
    }
    renderOrreryDock() {
      this.elOrrerySolvedDock.innerHTML = "";
      if (this.save.solvedIds.length === 0) {
        const msg = document.createElement("span");
        msg.className = "tray-meta";
        msg.textContent = "Catalog worlds in Atlas Match to assemble them into your rotating Orrery!";
        this.elOrrerySolvedDock.appendChild(msg);
        return;
      }
      for (const id of this.save.solvedIds) {
        const w = WORLDS_BY_ID[id];
        if (!w) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dock-world-btn";
        btn.textContent = w.name.replace(" (Moon)", "");
        btn.addEventListener("click", () => {
          atlasAudio.playSfx("ui_click");
          this.orrery.setFocusedWorld(w.id);
          this.openWorldPosterModal(w.id);
        });
        this.elOrrerySolvedDock.appendChild(btn);
      }
    }
    // =========================================================================
    // MODALS: TUTORIAL, CONCEPT BRIEFING, MUSEUM POSTER, GLOSSARY, VICTORY
    // =========================================================================
    openModal(kind, html) {
      this.modalOpen = kind;
      this.elModalContent.innerHTML = html;
      this.elModalBackdrop.classList.remove("hidden");
      this.elTopHud.classList.add("modal-hidden");
      this.elAtlasWorkspace.classList.add("modal-hidden");
      this.elOrreryHud.classList.add("modal-hidden");
    }
    closeModal() {
      this.modalOpen = null;
      this.elModalBackdrop.classList.add("hidden");
      this.elTopHud.classList.remove("modal-hidden");
      this.elAtlasWorkspace.classList.remove("modal-hidden");
      this.elOrreryHud.classList.remove("modal-hidden");
      this.orrery.setFocusedWorld(null);
    }
    openTutorialModal(step) {
      if (step === 1) {
        this.openModal(
          "tutorial",
          `
        <div class="modal-header">
          <div>
            <p class="eyebrow">CARTOGRAPHER ORIENTATION \u2022 STEP 1 OF 2</p>
            <h2 class="modal-title">Welcome, Master Solar System Cartographer</h2>
          </div>
        </div>
        <p class="modal-body">
          Your mission is to unite <strong>all 8 Planets and 10 Flagship Moons</strong> into one rotating <strong>Solar System Orrery</strong>. Every world leaves a unique <em>Physical Fingerprint</em>:
        </p>
        <div class="poster-specs">
          <div class="spec-cell">
            <span class="spec-label">1. Density (g/cm\xB3)</span>
            <span class="spec-value">How tightly packed a world is. Liquid water is <strong>1.00 g/cm\xB3</strong>!</span>
          </div>
          <div class="spec-cell">
            <span class="spec-label">2. Ring System</span>
            <span class="spec-value">Icy bands, dusty arcs, or moon-fed rings like Saturn\u2019s E-Ring.</span>
          </div>
          <div class="spec-cell">
            <span class="spec-label">3. Primary Atmosphere</span>
            <span class="spec-value">From airless rock to crushing CO\u2082, golden methane haze, or hydrogen gas.</span>
          </div>
          <div class="spec-cell">
            <span class="spec-label">4. Geologic Signature</span>
            <span class="spec-value">Craters, sulfur volcanoes, cracked ocean ice, or giant cliffs.</span>
          </div>
        </div>
        <div class="modal-actions">
          <button id="tut-next" class="btn-primary" type="button">Next: How to Match \u2192</button>
        </div>
        `
        );
        document.getElementById("tut-next")?.addEventListener("click", () => {
          atlasAudio.playSfx("ui_click");
          this.openTutorialModal(2);
        });
      } else {
        this.openModal(
          "tutorial",
          `
        <div class="modal-header">
          <div>
            <p class="eyebrow">CARTOGRAPHER ORIENTATION \u2022 STEP 2 OF 2</p>
            <h2 class="modal-title">Warmup First, Then the Whole System</h2>
          </div>
        </div>
        <p class="modal-body">
          <strong>1. Tap a World</strong> on the left, then <strong>tap its matching Physical Fingerprint Card</strong> on the right.<br/><br/>
          <strong>2. No harsh penalties:</strong> If a pair doesn\u2019t match, you\u2019ll get a targeted scientific clue to help you deduce the right world.<br/><br/>
          <strong>3. Start with the 4 Inner Rocky Worlds</strong> (Mercury, Venus, Earth, Mars) to unlock the Frost Line, Gas & Ice Giants, Ocean Moons, and Kuiper Fossils!
        </p>
        <div class="modal-fact-box">
          <strong>Tip:</strong> Switch to <strong>Orrery Map</strong> anytime to watch your solved worlds orbit the Sun and tap any world to inspect its Museum Poster Card.
        </div>
        <div class="modal-actions">
          <button id="tut-back" class="btn-secondary" type="button">\u2190 Back</button>
          <button id="tut-done" class="btn-primary" type="button">Start Rocky Warmup</button>
        </div>
        `
        );
        document.getElementById("tut-back")?.addEventListener("click", () => {
          atlasAudio.playSfx("ui_click");
          this.openTutorialModal(1);
        });
        document.getElementById("tut-done")?.addEventListener("click", () => {
          atlasAudio.playSfx("ui_click");
          this.save.tutorialSeen = true;
          this.persistSave();
          this.closeModal();
          const ch = this.currentChapter();
          if (!this.save.seenChapterConcepts.includes(ch.id)) {
            this.openChapterConceptModal(ch.id);
          }
        });
      }
    }
    openChapterUnlockModal(completedTitle, nextChapterId) {
      const nextCh = CHAPTERS.find((c) => c.id === nextChapterId) ?? CHAPTERS[1];
      this.openModal(
        "chapter-unlock",
        `
      <div class="modal-header">
        <div>
          <p class="eyebrow">ZONE UNLOCKED \u2022 ${completedTitle.toUpperCase()}</p>
          <h2 class="modal-title">${nextCh.conceptTitle}</h2>
          <p class="modal-subtitle">${nextCh.conceptSubtitle}</p>
        </div>
      </div>
      <p class="modal-body">${nextCh.conceptBody}</p>
      <div class="modal-fact-box"><strong>Key Insight:</strong> ${nextCh.conceptKeyFact}</div>
      <div class="modal-actions">
        <button id="btn-peek-orrery" class="btn-secondary" type="button">View Orrery</button>
        <button id="btn-begin-next-ch" class="btn-primary" type="button">Begin ${nextCh.title}</button>
      </div>
      `
      );
      if (!this.save.seenChapterConcepts.includes(nextCh.id)) {
        this.save.seenChapterConcepts.push(nextCh.id);
        this.persistSave();
      }
      document.getElementById("btn-peek-orrery")?.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.closeModal();
        this.setViewMode("orrery");
      });
      document.getElementById("btn-begin-next-ch")?.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.closeModal();
      });
    }
    openChapterConceptModal(chapterId) {
      const ch = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
      if (!this.save.seenChapterConcepts.includes(ch.id)) {
        this.save.seenChapterConcepts.push(ch.id);
        this.persistSave();
      }
      const termCards = ch.conceptTerms.map((tid) => GLOSSARY.find((g) => g.id === tid)).filter(Boolean).map(
        (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.shortDef}</div>
          <div class="glossary-analogy">${g.analogy}</div>
        </div>
      `
      ).join("");
      this.openModal(
        "concept",
        `
      <div class="modal-header">
        <div>
          <p class="eyebrow">${ch.title.toUpperCase()}</p>
          <h2 class="modal-title">${ch.conceptTitle}</h2>
          <p class="modal-subtitle">${ch.conceptSubtitle}</p>
        </div>
      </div>
      <p class="modal-body">${ch.conceptBody}</p>
      <div class="modal-fact-box"><strong>Real-World Scale:</strong> ${ch.conceptKeyFact}</div>
      <div class="glossary-grid">${termCards}</div>
      <div class="modal-actions">
        <button id="btn-close-concept" class="btn-primary" type="button">Ready to Chart</button>
      </div>
      `
      );
      document.getElementById("btn-close-concept")?.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.closeModal();
      });
    }
    openWorldPosterModal(worldId) {
      const w = WORLDS_BY_ID[worldId];
      if (!w) return;
      this.openModal(
        "poster",
        `
      <div class="poster-hero">
        <canvas id="poster-world-canvas" class="poster-hero-canvas" width="200" height="200"></canvas>
        <div>
          <p class="eyebrow">${w.zoneLabel.toUpperCase()} \u2022 ${w.distanceLabel.toUpperCase()}</p>
          <h2 class="modal-title">${w.name}</h2>
          <p class="modal-subtitle">${w.subtitle}</p>
        </div>
      </div>
      <div class="poster-specs">
        <div class="spec-cell">
          <span class="spec-label">Real-World Density</span>
          <span class="spec-value"><strong>${w.density.toFixed(2)} g/cm\xB3</strong> \u2014 ${w.densityNote}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">Mean Radius</span>
          <span class="spec-value"><strong>${w.radiusKm.toLocaleString()} km</strong> (${w.kind === "planet" ? "Planet" : "Flagship Moon"})</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">Ring System</span>
          <span class="spec-value">${w.rings}</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">Primary Atmosphere</span>
          <span class="spec-value">${w.atmosphere}</span>
        </div>
      </div>
      <div class="modal-fact-box">
        <strong>Geologic Signature:</strong> ${w.geology}
      </div>
      <p class="modal-body">
        <strong>System Connection:</strong> ${w.systemLink}<br/><br/>
        <strong>Real-World Exploration:</strong> ${w.missionNote}
      </p>
      <div class="modal-actions">
        <button id="btn-close-poster" class="btn-primary" type="button">Return to Atlas</button>
      </div>
      `
      );
      const canvas = document.getElementById("poster-world-canvas");
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(getPlanetSprite(w.id, 200), 0, 0);
        }
      }
      document.getElementById("btn-close-poster")?.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.closeModal();
      });
    }
    openGlossaryModal() {
      const itemsHtml = GLOSSARY.map(
        (g) => `
      <div class="glossary-item">
        <div class="glossary-term" style="color:${g.accentColor}">${g.term}</div>
        <div class="glossary-def">${g.shortDef}</div>
        <div class="glossary-analogy">Everyday Analogy: ${g.analogy}</div>
      </div>
    `
      ).join("");
      this.openModal(
        "glossary",
        `
      <div class="modal-header">
        <div>
          <p class="eyebrow">PLAIN-LANGUAGE FIELD GLOSSARY</p>
          <h2 class="modal-title">How Our Solar System Connects</h2>
        </div>
      </div>
      <div class="glossary-grid">${itemsHtml}</div>
      <div class="modal-actions">
        <button id="btn-close-glossary" class="btn-primary" type="button">Close Glossary</button>
      </div>
      `
      );
      document.getElementById("btn-close-glossary")?.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.closeModal();
      });
    }
    openGrandCompletionModal() {
      const accuracy = this.save.attempts > 0 ? Math.round(this.save.correctMatches / this.save.attempts * 100) : 100;
      const rank = accuracy >= 90 ? "Grand Master Cartographer" : accuracy >= 75 ? "Senior Planetary Astronomer" : "Solar System Explorer";
      this.openModal(
        "victory",
        `
      <div class="modal-header">
        <div>
          <p class="eyebrow">GRAND COMPARATIVE ATLAS COMPLETE \u2022 18 / 18 WORLDS</p>
          <h2 class="modal-title">The Solar System United!</h2>
          <p class="modal-subtitle">Rank Earned: ${rank}</p>
        </div>
      </div>
      <p class="modal-body">
        You have cataloged every planet and flagship moon\u2014connecting <strong>Solar Wind</strong> inside the <strong>Frost Line</strong>, <strong>Jovian Shepherding</strong>, <strong>Tidal-Heated Ocean Moons</strong>, and frozen <strong>Kuiper Fossils</strong> into one rotating cosmic portrait!
      </p>
      <div class="poster-specs">
        <div class="spec-cell">
          <span class="spec-label">Final Score</span>
          <span class="spec-value"><strong>${this.save.score}</strong> (Best: ${this.save.bestScore})</span>
        </div>
        <div class="spec-cell">
          <span class="spec-label">Matching Accuracy</span>
          <span class="spec-value"><strong>${accuracy}%</strong> (${this.save.correctMatches} / ${this.save.attempts} tries)</span>
        </div>
      </div>
      <div class="modal-actions">
        <button id="btn-play-again" class="btn-secondary" type="button">Play Again</button>
        <button id="btn-explore-orrery" class="btn-primary" type="button">Explore Rotating Orrery</button>
      </div>
      `
      );
      document.getElementById("btn-play-again")?.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.closeModal();
        this.startNewExpedition();
      });
      document.getElementById("btn-explore-orrery")?.addEventListener("click", () => {
        atlasAudio.playSfx("ui_click");
        this.closeModal();
        this.setViewMode("orrery");
      });
    }
    // =========================================================================
    // 60FPS ANIMATION LOOP & WINDOW.GAME HANDLE
    // =========================================================================
    startLoop() {
      const tick = (ts) => {
        const dt = this.lastTimestamp ? (ts - this.lastTimestamp) / 1e3 : 1 / 60;
        this.lastTimestamp = ts;
        this.orrery.step(dt);
        this.orrery.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    registerWindowHandle() {
      const app = this;
      window.game = {
        get state() {
          const ch = app.currentChapter();
          return {
            screen: app.screen,
            viewMode: app.viewMode,
            score: app.save.score,
            bestScore: app.save.bestScore,
            lives: 3,
            streak: app.save.streak,
            solvedCount: app.save.solvedIds.length,
            totalWorlds: WORLDS.length,
            chapter: ch.id,
            chapterTitle: ch.title,
            selectedWorldId: app.selectedWorldId,
            selectedCardId: app.selectedCardId,
            modalOpen: app.modalOpen,
            player: { x: 0, y: 0, rank: "Cartographer" }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app.orrery.step(dt);
          }
          app.orrery.render();
        },
        pause() {
          app.orrery.setPaused(true);
        },
        resume() {
          app.orrery.setPaused(false);
        },
        startNewGame() {
          app.startNewExpedition();
        },
        solveCurrentWorld(worldId) {
          const ch = app.currentChapter();
          const target = worldId ?? ch.worldIds.find((id) => !app.save.solvedIds.includes(id));
          if (!target || app.save.solvedIds.includes(target)) return false;
          app.evaluateMatch(target, target);
          return true;
        },
        setViewMode(mode) {
          app.setViewMode(mode);
        },
        inspectWorld(worldId) {
          app.openWorldPosterModal(worldId);
        }
      };
    }
  };
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const app = new CosmicAtlasApp();
    await app.init();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zb2xhclN5c3RlbS50cyIsICIuLi9zcmMvcmVuZGVyL3BsYW5ldEFydGlzdC50cyIsICIuLi9zcmMvcmVuZGVyL29ycmVyeUNhbnZhcy50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjYXJkX3NuYXAnXG4gIHwgJ3VpX2NsaWNrJ1xuICB8ICdtYXRjaF9jb3JyZWN0J1xuICB8ICdoaW50X2dlbnRsZSdcbiAgfCAnem9uZV91bmxvY2snXG4gIHwgJ29ycmVyeV9mYW5mYXJlJztcblxuY2xhc3MgQXRsYXNBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2Nvc21pY19hdGxhc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2Nvc21pY19hdGxhc19iZ20ubXAzJyxcbiAgICAgIGNhcmRfc25hcDogJ2Fzc2V0cy9hdWRpby9jYXJkX3NuYXAud2F2JyxcbiAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICBtYXRjaF9jb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL21hdGNoX2NvcnJlY3Qud2F2JyxcbiAgICAgIGhpbnRfZ2VudGxlOiAnYXNzZXRzL2F1ZGlvL2hpbnRfZ2VudGxlLndhdicsXG4gICAgICB6b25lX3VubG9jazogJ2Fzc2V0cy9hdWRpby96b25lX3VubG9jay53YXYnLFxuICAgICAgb3JyZXJ5X2ZhbmZhcmU6ICdhc3NldHMvYXVkaW8vb3JyZXJ5X2ZhbmZhcmUud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNmeChrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHsgcmF0ZSwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdGxhc0F1ZGlvID0gbmV3IEF0bGFzQXVkaW8oKTtcbiIsICJpbXBvcnQgdHlwZSB7IENoYXB0ZXJEYXRhLCBHbG9zc2FyeUVudHJ5LCBXb3JsZERhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdkZW5zaXR5JyxcbiAgICB0ZXJtOiAnRGVuc2l0eSAoZy9jbVx1MDBCMyknLFxuICAgIHNob3J0RGVmOiAnSG93IHRpZ2h0bHkgcGFja2VkIGEgd29ybGRcdTIwMTlzIG1hdHRlciBpc1x1MjAxNG1lYXN1cmVkIGluIGdyYW1zIHBlciBjdWJpYyBjZW50aW1ldGVyLicsXG4gICAgYW5hbG9neTogJ0xpcXVpZCB3YXRlciBpcyAxLjAwIGcvY21cdTAwQjMuIEEgcm9ja3kgcGxhbmV0IGxpa2UgRWFydGggKDUuNTEpIGlzIGxpa2UgYSBib3dsaW5nIGJhbGw7IFNhdHVybiAoMC42OSkgaXMgbGlnaHRlciB0aGFuIHdhdGVyLCBsaWtlIGEgZ2lhbnQgYmVhY2ggYmFsbCEnLFxuICAgIGFjY2VudENvbG9yOiAnI2U4Yzg2ZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvbGFyLXdpbmQnLFxuICAgIHRlcm06ICdTb2xhciBXaW5kJyxcbiAgICBzaG9ydERlZjogJ0Egbm9uc3RvcCBzdHJlYW0gb2YgaG90LCBjaGFyZ2VkIHBhcnRpY2xlcyBibG93aW5nIG91dHdhcmQgZnJvbSB0aGUgU3VuIGF0IG1pbGxpb25zIG9mIGttL2guJyxcbiAgICBhbmFsb2d5OiAnTGlrZSBhIGNvc21pYyBoYWlyZHJ5ZXI6IG5lYXIgdGhlIHlvdW5nIFN1biwgaXQgYmxldyBhd2F5IGxpZ2h0d2VpZ2h0IGh5ZHJvZ2VuIGFuZCBoZWxpdW0gZ2FzLCBsZWF2aW5nIGhlYXZ5IHJvY2sgYW5kIG1ldGFsIGJlaGluZC4nLFxuICAgIGFjY2VudENvbG9yOiAnI2U2OGE0ZCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Zyb3N0LWxpbmUnLFxuICAgIHRlcm06ICdGcm9zdCBMaW5lJyxcbiAgICBzaG9ydERlZjogJ1RoZSBkaXN0YW5jZSBmcm9tIHRoZSBTdW4gKGJldHdlZW4gTWFycyBhbmQgSnVwaXRlcikgd2hlcmUgc3BhY2UgYmVjb21lcyBjb2xkIGVub3VnaCBmb3Igd2F0ZXIsIGFtbW9uaWEsIGFuZCBtZXRoYW5lIHRvIGZyZWV6ZSBpbnRvIHNvbGlkIGljZS4nLFxuICAgIGFuYWxvZ3k6ICdUaGluayBvZiBhIHNub3cgbGluZSBvbiBhIHRhbGwgbW91bnRhaW46IGJlbG93IGl0LCBvbmx5IGJhcmUgcm9jayBzdXJ2aXZlczsgYWJvdmUgaXQsIHNub3cgYW5kIGljZSBwaWxlIHVwIHRvIGJ1aWxkIGh1Z2UgZ2lhbnQgcGxhbmV0cy4nLFxuICAgIGFjY2VudENvbG9yOiAnIzVlYzllNicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2pvdmlhbi1zaGVwaGVyZGluZycsXG4gICAgdGVybTogJ0pvdmlhbiBTaGVwaGVyZGluZycsXG4gICAgc2hvcnREZWY6ICdIb3cgSnVwaXRlclx1MjAxOXMgaW1tZW5zZSBncmF2aXR5IHN0ZWVycyBhc3Rlcm9pZHMsIHNjdWxwdHMgdGhlIEFzdGVyb2lkIEJlbHQsIGFuZCBmbGluZ3MgY29tZXRzIGFjcm9zcyB0aGUgU29sYXIgU3lzdGVtLicsXG4gICAgYW5hbG9neTogJ0xpa2UgYSBnaWFudCBzaGVlcGRvZyBjaXJjbGluZyBhIGZsb2NrXHUyMDE0SnVwaXRlclx1MjAxOXMgZ3Jhdml0YXRpb25hbCB0dWdzIGtlZXAgcm9ja3kgZGVicmlzIGNvcnJhbGxlZCBhbmQgaGVscGVkIGRlbGl2ZXIgd2F0ZXItcmljaCBjb21ldHMgdG8geW91bmcgRWFydGguJyxcbiAgICBhY2NlbnRDb2xvcjogJyNkOWEwNWInLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aWRhbC1oZWF0aW5nJyxcbiAgICB0ZXJtOiAnVGlkYWwgSGVhdGluZycsXG4gICAgc2hvcnREZWY6ICdJbnRlcm5hbCB3YXJtdGggZ2VuZXJhdGVkIHdoZW4gYSBnaWFudCBwbGFuZXRcdTIwMTlzIGdyYXZpdHkgcmVwZWF0ZWRseSBzdHJldGNoZXMgYW5kIHNxdWVlemVzIGFuIG9yYml0aW5nIG1vb24uJyxcbiAgICBhbmFsb2d5OiAnQmVuZCBhIG1ldGFsIHBhcGVyY2xpcCBiYWNrIGFuZCBmb3J0aCByYXBpZGx5IGFuZCBpdCBmZWVscyB3YXJtXHUyMDE0SnVwaXRlciBkb2VzIHRoZSBzYW1lIHRoaW5nIHRvIElvIGFuZCBFdXJvcGEsIHBvd2VyaW5nIHZvbGNhbm9lcyBhbmQgaGlkZGVuIG9jZWFucyEnLFxuICAgIGFjY2VudENvbG9yOiAnIzQ4ZDZiOCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyeW92b2xjYW5pc20nLFxuICAgIHRlcm06ICdDcnlvdm9sY2FuaXNtJyxcbiAgICBzaG9ydERlZjogJ0ljZSB2b2xjYW5vZXMgdGhhdCBlcnVwdCBmcmVlemluZyB3YXRlciwgYW1tb25pYSwgb3IgbGlxdWlkIG5pdHJvZ2VuIGluc3RlYWQgb2YgbW9sdGVuIHJvY2suJyxcbiAgICBhbmFsb2d5OiAnTGlrZSBhIHNoYWtlbiBzb2RhIGJvdHRsZSBpbiBkZWVwIHNwYWNlOiB1bmRlcmdyb3VuZCBwcmVzc3VyZSBzaG9vdHMgaWN5IGdleXNlcnMgbWlsZXMgYWJvdmUgbW9vbnMgbGlrZSBFbmNlbGFkdXMgYW5kIFRyaXRvbi4nLFxuICAgIGFjY2VudENvbG9yOiAnIzYzZDhlNicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2t1aXBlci1mb3NzaWxzJyxcbiAgICB0ZXJtOiAnS3VpcGVyIEZvc3NpbHMnLFxuICAgIHNob3J0RGVmOiAnQW5jaWVudCwgZnJvemVuIHdvcmxkcyBvcmJpdGluZyBiZXlvbmQgTmVwdHVuZSB0aGF0IHByZXNlcnZlIHVudG91Y2hlZCBpY2UgYW5kIGR1c3QgZnJvbSB0aGUgU29sYXIgU3lzdGVtXHUyMDE5cyBiaXJ0aCA0LjYgYmlsbGlvbiB5ZWFycyBhZ28uJyxcbiAgICBhbmFsb2d5OiAnTGlrZSBkaW5vc2F1ciBmb3NzaWxzIGxvY2tlZCBpbiBhbWJlclx1MjAxNHdvcmxkcyBsaWtlIENoYXJvbiBhbmQgY2FwdHVyZWQgbW9vbiBUcml0b24gYXJlIGRlZXAtZnJlZXplIHRpbWUgY2Fwc3VsZXMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyM5YjgyZTYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZXRyb2dyYWRlLW9yYml0JyxcbiAgICB0ZXJtOiAnUmV0cm9ncmFkZSBPcmJpdCcsXG4gICAgc2hvcnREZWY6ICdBbiBvcmJpdCB0aGF0IHRyYXZlbHMgYmFja3dhcmRcdTIwMTRvcHBvc2l0ZSB0byB0aGUgc3BpbiBkaXJlY3Rpb24gb2YgaXRzIGhvc3QgcGxhbmV0LicsXG4gICAgYW5hbG9neTogJ0xpa2UgYSBjYXIgZHJpdmluZyB0aGUgd3Jvbmcgd2F5IG9uIGEgcmFjZXRyYWNrOiBUcml0b25cdTIwMTlzIGJhY2t3YXJkIG9yYml0IHByb3ZlcyBOZXB0dW5lIGNhcHR1cmVkIGl0IGZyb20gdGhlIEt1aXBlciBCZWx0IScsXG4gICAgYWNjZW50Q29sb3I6ICcjYzA4NGZjJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXT1JMRFM6IFdvcmxkRGF0YVtdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIENIQVBURVIgMTogV0FSTVVQIFx1MjAxNCBJTk5FUiBST0NLWSBXT1JMRFMgKDQpXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnbWVyY3VyeScsXG4gICAgbmFtZTogJ01lcmN1cnknLFxuICAgIHN1YnRpdGxlOiAnU3VuLVNjb3JjaGVkIElyb24gQ29yZScsXG4gICAgY2hhcHRlcklkOiAxLFxuICAgIGtpbmQ6ICdwbGFuZXQnLFxuICAgIHpvbmU6ICdpbm5lci1yb2NreScsXG4gICAgem9uZUxhYmVsOiAnSW5uZXIgUm9ja3knLFxuICAgIGRlbnNpdHk6IDUuNDMsXG4gICAgZGVuc2l0eU5vdGU6ICcybmQgZGVuc2VzdCBwbGFuZXQgXHUyMDE0IGdpYW50IG1ldGFsbGljIGlyb24gY29yZScsXG4gICAgcmluZ3M6ICdOb25lJyxcbiAgICBhdG1vc3BoZXJlOiAnVWx0cmEtdGhpbiBleG9zcGhlcmUgKE9cdTIwODIsIE5hLCBIXHUyMDgyKScsXG4gICAgZ2VvbG9neTogJ0NhbG9yaXMgQmFzaW4gY3JhdGVycyAmIGdpYW50IGNvb2xpbmctc2hyaW5rYWdlIGNsaWZmcyAobG9iYXRlIHNjYXJwcyknLFxuICAgIHJhZGl1c0ttOiAyNDQwLFxuICAgIGRpc3RhbmNlTGFiZWw6ICcwLjM5IEFVIGZyb20gU3VuJyxcbiAgICBzeXN0ZW1MaW5rOiAnSW50ZW5zZSBzb2xhciB3aW5kIHN0cmlwcGVkIGF3YXkgYW55IGVhcmx5IGdhcyBlbnZlbG9wZSwgbGVhdmluZyBhIGRlbnNlIG1ldGFsbGljIGNvcmUgd3JhcHBlZCBpbiBhIHRoaW4gcm9ja3kgc2hlbGwuJyxcbiAgICBtaXNzaW9uTm90ZTogJ01hcHBlZCBieSBOQVNBXHUyMDE5cyBNRVNTRU5HRVI7IEVTQS9KQVhBXHUyMDE5cyBCZXBpQ29sb21ibyBpcyBlbiByb3V0ZS4nLFxuICAgIGFjY2VudENvbG9yOiAnI2I4YjJhNicsXG4gICAgb3JiaXRSaW5nOiAxLFxuICAgIG9yYml0U3BlZWQ6IDAuNDIsXG4gICAgaW5pdGlhbEFuZ2xlOiAwLjYsXG4gICAgdmlzdWFsUmFkaXVzOiA4LFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZW51cycsXG4gICAgbmFtZTogJ1ZlbnVzJyxcbiAgICBzdWJ0aXRsZTogJ1J1bmF3YXkgR3JlZW5ob3VzZSBXb3JsZCcsXG4gICAgY2hhcHRlcklkOiAxLFxuICAgIGtpbmQ6ICdwbGFuZXQnLFxuICAgIHpvbmU6ICdpbm5lci1yb2NreScsXG4gICAgem9uZUxhYmVsOiAnSW5uZXIgUm9ja3knLFxuICAgIGRlbnNpdHk6IDUuMjQsXG4gICAgZGVuc2l0eU5vdGU6ICdEZW5zZSBzaWxpY2F0ZSByb2NrICYgaXJvbiBjb3JlIChFYXJ0aFx1MjAxOXMgdHdpbiBpbiBzaXplKScsXG4gICAgcmluZ3M6ICdOb25lJyxcbiAgICBhdG1vc3BoZXJlOiAnQ3J1c2hpbmcgOTYlIENPXHUyMDgyIHdpdGggdGhpY2sgc3VsZnVyaWMgYWNpZCBjbG91ZHMnLFxuICAgIGdlb2xvZ3k6ICdWYXN0IGJhc2FsdCB2b2xjYW5pYyBwbGFpbnMgJiBNYXh3ZWxsIE1vbnRlcyBoaWdobGFuZHMgKDQ2NSBcdTAwQjBDIHN1cmZhY2UpJyxcbiAgICByYWRpdXNLbTogNjA1MixcbiAgICBkaXN0YW5jZUxhYmVsOiAnMC43MiBBVSBmcm9tIFN1bicsXG4gICAgc3lzdGVtTGluazogJ0Nsb3NlIHRvIHRoZSBTdW4sIGdyZWVuaG91c2UgQ09cdTIwODIgdHJhcHBlZCBoZWF0IHNvIHN0cm9uZ2x5IHRoYXQgYW55IGVhcmx5IG9jZWFucyBib2lsZWQgYXdheSBhbmQgc29sYXIgd2luZCBjYXJyaWVkIHRoZSBoeWRyb2dlbiBpbnRvIHNwYWNlLicsXG4gICAgbWlzc2lvbk5vdGU6ICdSYWRhci1tYXBwZWQgYnkgTWFnZWxsYW47IHVwY29taW5nIERBVklOQ0kgJiBWRVJJVEFTIG1pc3Npb25zLicsXG4gICAgYWNjZW50Q29sb3I6ICcjZThjNDdhJyxcbiAgICBvcmJpdFJpbmc6IDIsXG4gICAgb3JiaXRTcGVlZDogMC4zMSxcbiAgICBpbml0aWFsQW5nbGU6IDIuMyxcbiAgICB2aXN1YWxSYWRpdXM6IDExLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlYXJ0aCcsXG4gICAgbmFtZTogJ0VhcnRoJyxcbiAgICBzdWJ0aXRsZTogJ1RoZSBCbHVlIE9jZWFuIEJpb3NwaGVyZScsXG4gICAgY2hhcHRlcklkOiAxLFxuICAgIGtpbmQ6ICdwbGFuZXQnLFxuICAgIHpvbmU6ICdpbm5lci1yb2NreScsXG4gICAgem9uZUxhYmVsOiAnSW5uZXIgUm9ja3knLFxuICAgIGRlbnNpdHk6IDUuNTEsXG4gICAgZGVuc2l0eU5vdGU6ICdEZW5zZXN0IHBsYW5ldCBpbiB0aGUgU29sYXIgU3lzdGVtJyxcbiAgICByaW5nczogJ05vbmUnLFxuICAgIGF0bW9zcGhlcmU6ICc3OCUgTml0cm9nZW4sIDIxJSBPeHlnZW4gKHNoaWVsZGVkIGJ5IG1hZ25ldGljIGZpZWxkKScsXG4gICAgZ2VvbG9neTogJ0FjdGl2ZSBwbGF0ZSB0ZWN0b25pY3MsIGxpcXVpZCB3YXRlciBvY2VhbnMgJiBsaXZpbmcgYmlvc3BoZXJlJyxcbiAgICByYWRpdXNLbTogNjM3MSxcbiAgICBkaXN0YW5jZUxhYmVsOiAnMS4wMCBBVSBmcm9tIFN1bicsXG4gICAgc3lzdGVtTGluazogJ0VhcnRoXHUyMDE5cyBzdHJvbmcgbWFnbmV0aWMgZmllbGQgZGVmbGVjdHMgdGhlIHNvbGFyIHdpbmQsIHdoaWxlIEpvdmlhbiBzaGVwaGVyZGluZyBsaWtlbHkgZGVsaXZlcmVkIHdhdGVyLXJpY2ggYXN0ZXJvaWRzIHRvIGZpbGwgb3VyIG9jZWFucy4nLFxuICAgIG1pc3Npb25Ob3RlOiAnT3VyIGhvbWUgcmVmZXJlbmNlIHBvaW50IGZvciBtZWFzdXJpbmcgZGVuc2l0eSwgQVUsIGFuZCBoYWJpdGFiaWxpdHkuJyxcbiAgICBhY2NlbnRDb2xvcjogJyM0ZmE4ZTgnLFxuICAgIG9yYml0UmluZzogMyxcbiAgICBvcmJpdFNwZWVkOiAwLjI0LFxuICAgIGluaXRpYWxBbmdsZTogNC4xLFxuICAgIHZpc3VhbFJhZGl1czogMTIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hcnMnLFxuICAgIG5hbWU6ICdNYXJzJyxcbiAgICBzdWJ0aXRsZTogJ1RoZSBSdXN0eSBEZXNlcnQgRnJvbnRpZXInLFxuICAgIGNoYXB0ZXJJZDogMSxcbiAgICBraW5kOiAncGxhbmV0JyxcbiAgICB6b25lOiAnaW5uZXItcm9ja3knLFxuICAgIHpvbmVMYWJlbDogJ0lubmVyIFJvY2t5JyxcbiAgICBkZW5zaXR5OiAzLjkzLFxuICAgIGRlbnNpdHlOb3RlOiAnTGlnaHRlc3Qgcm9ja3kgcGxhbmV0IFx1MjAxNCBzbWFsbGVyIGlyb24gY29yZScsXG4gICAgcmluZ3M6ICdOb25lJyxcbiAgICBhdG1vc3BoZXJlOiAnVGhpbiA5NSUgQ09cdTIwODIgKDwgMSUgb2YgRWFydGhcdTIwMTlzIHByZXNzdXJlKScsXG4gICAgZ2VvbG9neTogJ09seW1wdXMgTW9ucyBzaGllbGQgdm9sY2FubywgVmFsbGVzIE1hcmluZXJpcyBjYW55b24gJiBkcnkgcml2ZXJiZWRzJyxcbiAgICByYWRpdXNLbTogMzM5MCxcbiAgICBkaXN0YW5jZUxhYmVsOiAnMS41MiBBVSBmcm9tIFN1bicsXG4gICAgc3lzdGVtTGluazogJ09uY2UgTWFyc1x1MjAxOXMgbWFnbmV0aWMgZmllbGQgZmFkZWQsIHRoZSBzb2xhciB3aW5kIGdyYWR1YWxseSBlcm9kZWQgaXRzIHRoaWNrIGVhcmx5IGF0bW9zcGhlcmUsIGZyZWV6aW5nIGl0cyBhbmNpZW50IGxha2VzLicsXG4gICAgbWlzc2lvbk5vdGU6ICdFeHBsb3JlZCBieSBDdXJpb3NpdHksIFBlcnNldmVyYW5jZSwgSW5nZW51aXR5LCBhbmQgTUFWRU4uJyxcbiAgICBhY2NlbnRDb2xvcjogJyNkOTZiNDMnLFxuICAgIG9yYml0UmluZzogNCxcbiAgICBvcmJpdFNwZWVkOiAwLjE4LFxuICAgIGluaXRpYWxBbmdsZTogNS40LFxuICAgIHZpc3VhbFJhZGl1czogOS41LFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gQ0hBUFRFUiAyOiBGUk9TVCBMSU5FIFx1MjAxNCBHQVMgJiBJQ0UgR0lBTlRTICg0KVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2p1cGl0ZXInLFxuICAgIG5hbWU6ICdKdXBpdGVyJyxcbiAgICBzdWJ0aXRsZTogJ0tpbmcgb2YgdGhlIEdhcyBHaWFudHMnLFxuICAgIGNoYXB0ZXJJZDogMixcbiAgICBraW5kOiAncGxhbmV0JyxcbiAgICB6b25lOiAnZ2FzLWdpYW50JyxcbiAgICB6b25lTGFiZWw6ICdHYXMgR2lhbnQnLFxuICAgIGRlbnNpdHk6IDEuMzMsXG4gICAgZGVuc2l0eU5vdGU6ICdTbGlnaHRseSBkZW5zZXIgdGhhbiB3YXRlciBcdTIwMTQgY29tcHJlc3NlZCBoeWRyb2dlbiAmIGhlbGl1bScsXG4gICAgcmluZ3M6ICdGYWludCBkdXN0eSBnb3NzYW1lciByaW5ncycsXG4gICAgYXRtb3NwaGVyZTogJ0h5ZHJvZ2VuICYgSGVsaXVtIHdpdGggc3dpcmxpbmcgYW1tb25pYSBjbG91ZCBiYW5kcycsXG4gICAgZ2VvbG9neTogJ0dyZWF0IFJlZCBTcG90IGFudGljeWNsb25lICYgZGVlcCBtZXRhbGxpYyBoeWRyb2dlbiBvY2VhbicsXG4gICAgcmFkaXVzS206IDY5OTExLFxuICAgIGRpc3RhbmNlTGFiZWw6ICc1LjIwIEFVIChCZXlvbmQgRnJvc3QgTGluZSknLFxuICAgIHN5c3RlbUxpbms6ICdGb3JtZWQganVzdCBiZXlvbmQgdGhlIEZyb3N0IExpbmUgd2hlcmUgYWJ1bmRhbnQgaWNlIGJ1aWx0IGEgbWFzc2l2ZSBjb3JlIGZhc3RcdTIwMTRpdHMgZ3Jhdml0eSBkcml2ZXMgSm92aWFuIHNoZXBoZXJkaW5nIGFjcm9zcyB0aGUgZW50aXJlIHN5c3RlbS4nLFxuICAgIG1pc3Npb25Ob3RlOiAnU3R1ZGllZCB1cCBjbG9zZSBieSBHYWxpbGVvIGFuZCBOQVNBXHUyMDE5cyBKdW5vIG9yYml0ZXIuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNkOWEwNWInLFxuICAgIG9yYml0UmluZzogNSxcbiAgICBvcmJpdFNwZWVkOiAwLjExNSxcbiAgICBpbml0aWFsQW5nbGU6IDEuMCxcbiAgICB2aXN1YWxSYWRpdXM6IDIxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYXR1cm4nLFxuICAgIG5hbWU6ICdTYXR1cm4nLFxuICAgIHN1YnRpdGxlOiAnSmV3ZWwgb2YgdGhlIFJpbmdlZCBXb3JsZHMnLFxuICAgIGNoYXB0ZXJJZDogMixcbiAgICBraW5kOiAncGxhbmV0JyxcbiAgICB6b25lOiAnZ2FzLWdpYW50JyxcbiAgICB6b25lTGFiZWw6ICdHYXMgR2lhbnQnLFxuICAgIGRlbnNpdHk6IDAuNjksXG4gICAgZGVuc2l0eU5vdGU6ICdMZXNzIGRlbnNlIHRoYW4gbGlxdWlkIHdhdGVyICgwLjY5IHZzIDEuMDAgZy9jbVx1MDBCMykhJyxcbiAgICByaW5nczogJ0JyaWdodCwgdmFzdCBpY3kgcmluZyBzeXN0ZW0gd2l0aCBDYXNzaW5pIERpdmlzaW9uJyxcbiAgICBhdG1vc3BoZXJlOiAnSHlkcm9nZW4gJiBIZWxpdW0gd2l0aCBwYWxlIGdvbGQgYW1tb25pYSBoYXplICYgcG9sYXIgaGV4YWdvbicsXG4gICAgZ2VvbG9neTogJ05vcnRoLXBvbGUgaGV4YWdvbmFsIGpldCBzdHJlYW0gJiBmbHVpZCBtZXRhbGxpYyBoeWRyb2dlbiBpbnRlcmlvcicsXG4gICAgcmFkaXVzS206IDU4MjMyLFxuICAgIGRpc3RhbmNlTGFiZWw6ICc5LjU4IEFVIGZyb20gU3VuJyxcbiAgICBzeXN0ZW1MaW5rOiAnSXRzIGZhbW91cyByaW5ncyBhcmUgOTklIHB1cmUgd2F0ZXIgaWNlXHUyMDE0c2hlcGhlcmRlZCBieSB0aW55IG1vb25zIGFuZCBjb250aW51b3VzbHkgcmVmcmVzaGVkIGJ5IEVuY2VsYWR1c1x1MjAxOXMgaWN5IHBsdW1lcy4nLFxuICAgIG1pc3Npb25Ob3RlOiAnRXhwbG9yZWQgZm9yIDEzIHllYXJzIGJ5IHRoZSBOQVNBL0VTQSBDYXNzaW5pLUh1eWdlbnMgbWlzc2lvbi4nLFxuICAgIGFjY2VudENvbG9yOiAnI2U2Yzk4YScsXG4gICAgb3JiaXRSaW5nOiA2LFxuICAgIG9yYml0U3BlZWQ6IDAuMDg1LFxuICAgIGluaXRpYWxBbmdsZTogMy41LFxuICAgIHZpc3VhbFJhZGl1czogMTgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3VyYW51cycsXG4gICAgbmFtZTogJ1VyYW51cycsXG4gICAgc3VidGl0bGU6ICdUaGUgU2lkZXdheXMgSWNlIEdpYW50JyxcbiAgICBjaGFwdGVySWQ6IDIsXG4gICAga2luZDogJ3BsYW5ldCcsXG4gICAgem9uZTogJ2ljZS1naWFudCcsXG4gICAgem9uZUxhYmVsOiAnSWNlIEdpYW50JyxcbiAgICBkZW5zaXR5OiAxLjI3LFxuICAgIGRlbnNpdHlOb3RlOiAnV2F0ZXIsIGFtbW9uaWEgJiBtZXRoYW5lIGljZXMgdW5kZXIgaHlkcm9nZW4gZ2FzJyxcbiAgICByaW5nczogJzEzIG5hcnJvdywgZGFyaywgdmVydGljYWxseSB0aWx0ZWQgcmluZ3MnLFxuICAgIGF0bW9zcGhlcmU6ICdIeWRyb2dlbiwgSGVsaXVtICYgfjIlIE1ldGhhbmUgKHBhbGUgY3lhbiBnbG93KScsXG4gICAgZ2VvbG9neTogJzk4XHUwMEIwIHNpZGV3YXlzIGF4aWFsIHRpbHQgcm9sbGluZyBvbiBpdHMgc2lkZSB3aXRoIGV4dHJlbWUgNDIteWVhciBzZWFzb25zJyxcbiAgICByYWRpdXNLbTogMjUzNjIsXG4gICAgZGlzdGFuY2VMYWJlbDogJzE5LjIgQVUgZnJvbSBTdW4nLFxuICAgIHN5c3RlbUxpbms6ICdGYXIgYmV5b25kIHRoZSBGcm9zdCBMaW5lLCBsZXNzIGh5ZHJvZ2VuIGdhcyB3YXMgbGVmdCB0byBncmFiLCBjcmVhdGluZyBhbiBJY2UgR2lhbnQgcmljaCBpbiBzdXBlci1jb21wcmVzc2VkIHdhdGVyIGFuZCBhbW1vbmlhLicsXG4gICAgbWlzc2lvbk5vdGU6ICdWaXNpdGVkIG9uY2UgYnkgVm95YWdlciAyIGluIDE5ODY7IHRvcCB0YXJnZXQgZm9yIGEgZnV0dXJlIGZsYWdzaGlwIG9yYml0ZXIuJyxcbiAgICBhY2NlbnRDb2xvcjogJyM3MmQ0ZTAnLFxuICAgIG9yYml0UmluZzogNyxcbiAgICBvcmJpdFNwZWVkOiAwLjA2MixcbiAgICBpbml0aWFsQW5nbGU6IDUuMSxcbiAgICB2aXN1YWxSYWRpdXM6IDE0LjUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25lcHR1bmUnLFxuICAgIG5hbWU6ICdOZXB0dW5lJyxcbiAgICBzdWJ0aXRsZTogJ1N1cGVyc29uaWMgQXp1cmUgR2lhbnQnLFxuICAgIGNoYXB0ZXJJZDogMixcbiAgICBraW5kOiAncGxhbmV0JyxcbiAgICB6b25lOiAnaWNlLWdpYW50JyxcbiAgICB6b25lTGFiZWw6ICdJY2UgR2lhbnQnLFxuICAgIGRlbnNpdHk6IDEuNjQsXG4gICAgZGVuc2l0eU5vdGU6ICdEZW5zZXN0IG9mIGFsbCBmb3VyIGdpYW50IHBsYW5ldHMnLFxuICAgIHJpbmdzOiAnNSBmYWludCBkdXN0eSByaW5ncyB3aXRoIGNsdW1weSByaW5nIGFyY3MnLFxuICAgIGF0bW9zcGhlcmU6ICdIeWRyb2dlbiwgSGVsaXVtICYgTWV0aGFuZSB3aXRoIDIsMTAwIGttL2ggc3VwZXJzb25pYyB3aW5kcycsXG4gICAgZ2VvbG9neTogJ0hpZ2gtYWx0aXR1ZGUgd2hpdGUgbWV0aGFuZSBjaXJydXMgY2xvdWRzICYgdHJhbnNpZW50IGRhcmsgc3Rvcm1zJyxcbiAgICByYWRpdXNLbTogMjQ2MjIsXG4gICAgZGlzdGFuY2VMYWJlbDogJzMwLjEgQVUgZnJvbSBTdW4nLFxuICAgIHN5c3RlbUxpbms6ICdOZXB0dW5lXHUyMDE5cyBvdXR3YXJkIG1pZ3JhdGlvbiBzY3VscHRlZCB0aGUgS3VpcGVyIEJlbHQgYW5kIGNhcHR1cmVkIHRoZSBLdWlwZXIgZm9zc2lsIFRyaXRvbiBpbnRvIGEgYmFja3dhcmQgb3JiaXQuJyxcbiAgICBtaXNzaW9uTm90ZTogJ0Rpc2NvdmVyZWQgYnkgbWF0aGVtYXRpY3MgYmVmb3JlIHRlbGVzY29wZXM7IHZpc2l0ZWQgYnkgVm95YWdlciAyIGluIDE5ODkuJyxcbiAgICBhY2NlbnRDb2xvcjogJyM0YzdiZTgnLFxuICAgIG9yYml0UmluZzogOCxcbiAgICBvcmJpdFNwZWVkOiAwLjA0OCxcbiAgICBpbml0aWFsQW5nbGU6IDIuMCxcbiAgICB2aXN1YWxSYWRpdXM6IDE0LFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gQ0hBUFRFUiAzOiBHQUxJTEVBTiBPQ0VBTiAmIFZPTENBTklDIE1PT05TICg0KVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2lvJyxcbiAgICBuYW1lOiAnSW8nLFxuICAgIHN1YnRpdGxlOiAnVm9sY2FuaWMgRnVybmFjZSBvZiBKdXBpdGVyJyxcbiAgICBjaGFwdGVySWQ6IDMsXG4gICAga2luZDogJ21vb24nLFxuICAgIHBhcmVudElkOiAnanVwaXRlcicsXG4gICAgem9uZTogJ29jZWFuLXZvbGNhbmljLW1vb24nLFxuICAgIHpvbmVMYWJlbDogJ0pvdmlhbiBNb29uJyxcbiAgICBkZW5zaXR5OiAzLjUzLFxuICAgIGRlbnNpdHlOb3RlOiAnRGVuc2VzdCBtb29uIGluIHRoZSBTb2xhciBTeXN0ZW0gXHUyMDE0IHNpbGljYXRlIHJvY2sgJiBpcm9uJyxcbiAgICByaW5nczogJ05vbmUnLFxuICAgIGF0bW9zcGhlcmU6ICdQYXRjaHkgc3VsZnVyIGRpb3hpZGUgKFNPXHUyMDgyKSBnYXMgZnJvbSB2b2xjYW5pYyB2ZW50cycsXG4gICAgZ2VvbG9neTogJzQwMCsgYWN0aXZlIHN1bGZ1ciB2b2xjYW5vZXMsIGxhdmEgbGFrZXMgJiB6ZXJvIGltcGFjdCBjcmF0ZXJzJyxcbiAgICByYWRpdXNLbTogMTgyMixcbiAgICBkaXN0YW5jZUxhYmVsOiAnT3JiaXRzIEp1cGl0ZXIgKGlubmVybW9zdCBHYWxpbGVhbiknLFxuICAgIHN5c3RlbUxpbms6ICdMb2NrZWQgaW4gb3JiaXRhbCByZXNvbmFuY2Ugd2l0aCBFdXJvcGEgYW5kIEdhbnltZWRlLCBKdXBpdGVyXHUyMDE5cyB0aWRhbCBoZWF0aW5nIGZsZXhlcyBJb1x1MjAxOXMgcm9jayBieSAxMDAgbWV0ZXJzLCB0dXJuaW5nIGl0IGluc2lkZSBvdXQuJyxcbiAgICBtaXNzaW9uTm90ZTogJ1Bob3RvZ3JhcGhlZCBlcnVwdGluZyBsaXZlIGJ5IFZveWFnZXIsIEdhbGlsZW8sIE5ldyBIb3Jpem9ucyAmIEp1bm8uJyxcbiAgICBhY2NlbnRDb2xvcjogJyNlOGM1NDcnLFxuICAgIG9yYml0UmluZzogMSxcbiAgICBvcmJpdFNwZWVkOiAxLjI1LFxuICAgIGluaXRpYWxBbmdsZTogMC40LFxuICAgIHZpc3VhbFJhZGl1czogNS41LFxuICB9LFxuICB7XG4gICAgaWQ6ICdldXJvcGEnLFxuICAgIG5hbWU6ICdFdXJvcGEnLFxuICAgIHN1YnRpdGxlOiAnQ3JhY2tlZCBJY2UtU2hlbGwgT2NlYW4gV29ybGQnLFxuICAgIGNoYXB0ZXJJZDogMyxcbiAgICBraW5kOiAnbW9vbicsXG4gICAgcGFyZW50SWQ6ICdqdXBpdGVyJyxcbiAgICB6b25lOiAnb2NlYW4tdm9sY2FuaWMtbW9vbicsXG4gICAgem9uZUxhYmVsOiAnSm92aWFuIE1vb24nLFxuICAgIGRlbnNpdHk6IDMuMDEsXG4gICAgZGVuc2l0eU5vdGU6ICdNb3N0bHkgc2lsaWNhdGUgcm9jayB0b3BwZWQgYnkgYSAxMDAga20gd2F0ZXItaWNlICYgb2NlYW4gc2hlbGwnLFxuICAgIHJpbmdzOiAnTm9uZScsXG4gICAgYXRtb3NwaGVyZTogJ1dpc3AtdGhpbiBveHlnZW4gZXhvc3BoZXJlIGNyZWF0ZWQgYnkgcmFkaWF0aW9uJyxcbiAgICBnZW9sb2d5OiAnU21vb3RoIGJyaWdodCBpY2Ugc2hlbGwgY3Jpc3Njcm9zc2VkIGJ5IHJlZGRpc2ggdGVjdG9uaWMgY3JhY2tzIChsaW5lYWUpJyxcbiAgICByYWRpdXNLbTogMTU2MSxcbiAgICBkaXN0YW5jZUxhYmVsOiAnT3JiaXRzIEp1cGl0ZXIgKDJuZCBHYWxpbGVhbiknLFxuICAgIHN5c3RlbUxpbms6ICdUaWRhbCBoZWF0aW5nIGZyb20gSnVwaXRlciBrZWVwcyBhIGdsb2JhbCBzYWx0eSBvY2VhbiBsaXF1aWQgYmVuZWF0aCBFdXJvcGFcdTIwMTlzIGljZVx1MjAxNGhvbGRpbmcgdHdpY2UgYXMgbXVjaCB3YXRlciBhcyBhbGwgRWFydGhcdTIwMTlzIG9jZWFucyEnLFxuICAgIG1pc3Npb25Ob3RlOiAnVGFyZ2V0IG9mIE5BU0FcdTIwMTlzIEV1cm9wYSBDbGlwcGVyIG1pc3Npb24gdG8gc3R1ZHkgb2NlYW4gaGFiaXRhYmlsaXR5LicsXG4gICAgYWNjZW50Q29sb3I6ICcjYzlkOGU4JyxcbiAgICBvcmJpdFJpbmc6IDIsXG4gICAgb3JiaXRTcGVlZDogMC45MixcbiAgICBpbml0aWFsQW5nbGU6IDIuMSxcbiAgICB2aXN1YWxSYWRpdXM6IDUuMixcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2FueW1lZGUnLFxuICAgIG5hbWU6ICdHYW55bWVkZScsXG4gICAgc3VidGl0bGU6ICdMYXJnZXN0IE1vb24gJiBNYWduZXRpYyBHaWFudCcsXG4gICAgY2hhcHRlcklkOiAzLFxuICAgIGtpbmQ6ICdtb29uJyxcbiAgICBwYXJlbnRJZDogJ2p1cGl0ZXInLFxuICAgIHpvbmU6ICdvY2Vhbi12b2xjYW5pYy1tb29uJyxcbiAgICB6b25lTGFiZWw6ICdKb3ZpYW4gTW9vbicsXG4gICAgZGVuc2l0eTogMS45NCxcbiAgICBkZW5zaXR5Tm90ZTogJ0hhbGYgc2lsaWNhdGUgcm9jaywgaGFsZiB3YXRlciBpY2UgKGJpZ2dlciB0aGFuIE1lcmN1cnkhKScsXG4gICAgcmluZ3M6ICdOb25lJyxcbiAgICBhdG1vc3BoZXJlOiAnVGhpbiBveHlnZW4gZXhvc3BoZXJlIHdpdGggcG9sYXIgYXVyb3JhcycsXG4gICAgZ2VvbG9neTogJ1R3by10b25lIGRhcmsgYW5jaWVudCBwbGFpbnMgJiBicmlnaHQgZ3Jvb3ZlZCB0ZXJyYWluOyBvd24gbWFnbmV0aWMgZmllbGQnLFxuICAgIHJhZGl1c0ttOiAyNjM0LFxuICAgIGRpc3RhbmNlTGFiZWw6ICdPcmJpdHMgSnVwaXRlciAoM3JkIEdhbGlsZWFuKScsXG4gICAgc3lzdGVtTGluazogJ1RoZSBvbmx5IG1vb24ga25vd24gdG8gZ2VuZXJhdGUgaXRzIG93biBtYWduZXRpYyBmaWVsZCwgd2l0aCBhIGRlZXAgc2FuZHdpY2hlZCBzdWJzdXJmYWNlIG9jZWFuIHdhcm1lZCBieSByZXNpZHVhbCBoZWF0IGFuZCB0aWRlcy4nLFxuICAgIG1pc3Npb25Ob3RlOiAnUHJpbWFyeSBkZXN0aW5hdGlvbiBvZiBFU0FcdTIwMTlzIEpVSUNFIChKdXBpdGVyIEljeSBNb29ucyBFeHBsb3JlcikuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNhNjlkOGYnLFxuICAgIG9yYml0UmluZzogMyxcbiAgICBvcmJpdFNwZWVkOiAwLjY4LFxuICAgIGluaXRpYWxBbmdsZTogNC4wLFxuICAgIHZpc3VhbFJhZGl1czogNi40LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYWxsaXN0bycsXG4gICAgbmFtZTogJ0NhbGxpc3RvJyxcbiAgICBzdWJ0aXRsZTogJ0FuY2llbnQgQ3JhdGVyZWQgVGltZSBDYXBzdWxlJyxcbiAgICBjaGFwdGVySWQ6IDMsXG4gICAga2luZDogJ21vb24nLFxuICAgIHBhcmVudElkOiAnanVwaXRlcicsXG4gICAgem9uZTogJ29jZWFuLXZvbGNhbmljLW1vb24nLFxuICAgIHpvbmVMYWJlbDogJ0pvdmlhbiBNb29uJyxcbiAgICBkZW5zaXR5OiAxLjgzLFxuICAgIGRlbnNpdHlOb3RlOiAnVW5kaWZmZXJlbnRpYXRlZCBtaXggb2Ygcm9jayAmIGljZSBcdTIwMTQgbG93ZXN0IEdhbGlsZWFuIGRlbnNpdHknLFxuICAgIHJpbmdzOiAnTm9uZScsXG4gICAgYXRtb3NwaGVyZTogJ1VsdHJhLXRoaW4gY2FyYm9uIGRpb3hpZGUgJiBveHlnZW4gZXhvc3BoZXJlJyxcbiAgICBnZW9sb2d5OiAnTW9zdCBoZWF2aWx5IGNyYXRlcmVkIHdvcmxkIGluIHRoZSBTb2xhciBTeXN0ZW0gKFZhbGhhbGxhIG11bHRpLXJpbmcgYmFzaW4pJyxcbiAgICByYWRpdXNLbTogMjQxMCxcbiAgICBkaXN0YW5jZUxhYmVsOiAnT3JiaXRzIEp1cGl0ZXIgKG91dGVybW9zdCBHYWxpbGVhbiknLFxuICAgIHN5c3RlbUxpbms6ICdPcmJpdGluZyBvdXRzaWRlIHRoZSBvcmJpdGFsIHJlc29uYW5jZSBvZiBJbywgRXVyb3BhLCBhbmQgR2FueW1lZGUsIENhbGxpc3RvIGVzY2FwZWQgc3Ryb25nIHRpZGFsIGhlYXRpbmcgYW5kIHByZXNlcnZlZCBpdHMgNC1iaWxsaW9uLXllYXItb2xkIGNydXN0LicsXG4gICAgbWlzc2lvbk5vdGU6ICdMb3cgcmFkaWF0aW9uIHpvbmUgbWFrZXMgQ2FsbGlzdG8gYSBwcmltZSBmdXR1cmUgaHVtYW4gb3V0cG9zdCBjb25jZXB0LicsXG4gICAgYWNjZW50Q29sb3I6ICcjN2Q3MzY4JyxcbiAgICBvcmJpdFJpbmc6IDQsXG4gICAgb3JiaXRTcGVlZDogMC40OCxcbiAgICBpbml0aWFsQW5nbGU6IDUuNSxcbiAgICB2aXN1YWxSYWRpdXM6IDUuOCxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIENIQVBURVIgNDogTFVOQSAmIFNBVFVSTidTIEZMQUdTSElQIE1PT05TICgzKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2x1bmEnLFxuICAgIG5hbWU6ICdMdW5hIChNb29uKScsXG4gICAgc3VidGl0bGU6ICdFYXJ0aFx1MjAxOXMgVGlkYWwgU3RhYmlsaXplcicsXG4gICAgY2hhcHRlcklkOiA0LFxuICAgIGtpbmQ6ICdtb29uJyxcbiAgICBwYXJlbnRJZDogJ2VhcnRoJyxcbiAgICB6b25lOiAnaW5uZXItcm9ja3knLFxuICAgIHpvbmVMYWJlbDogJ1RlcnJlc3RyaWFsIE1vb24nLFxuICAgIGRlbnNpdHk6IDMuMzQsXG4gICAgZGVuc2l0eU5vdGU6ICdSb2NreSBzaWxpY2F0ZSBtYW50bGUgd2l0aCB0aW55IGlyb24gY29yZSAoYm9ybiBmcm9tIGdpYW50IGltcGFjdCknLFxuICAgIHJpbmdzOiAnTm9uZScsXG4gICAgYXRtb3NwaGVyZTogJ0Fpcmxlc3MgdmFjdXVtICh0cmFjZSBhcmdvbiAmIGhlbGl1bSBleG9zcGhlcmUpJyxcbiAgICBnZW9sb2d5OiAnRGFyayBiYXNhbHRpYyBsYXZhIHNlYXMgKG1hcmlhKSwgYnJpZ2h0IGhpZ2hsYW5kcyAmIFR5Y2hvIGNyYXRlciByYXlzJyxcbiAgICByYWRpdXNLbTogMTczNyxcbiAgICBkaXN0YW5jZUxhYmVsOiAnT3JiaXRzIEVhcnRoICgzODQsNDAwIGttKScsXG4gICAgc3lzdGVtTGluazogJ0Jvcm4gZnJvbSBhIGdpYW50IGNvbGxpc2lvbiBpbnNpZGUgdGhlIEZyb3N0IExpbmUsIEx1bmEgc3RlYWRpZXMgRWFydGhcdTIwMTlzIGF4aWFsIHRpbHQgYW5kIGRyaXZlcyBvY2VhbiB0aWRlcyB0aGF0IHNoYXBlZCBjb2FzdGFsIGxpZmUuJyxcbiAgICBtaXNzaW9uTm90ZTogJ09ubHkgd29ybGQgYmV5b25kIEVhcnRoIHdhbGtlZCBvbiBieSBodW1hbnMgKEFwb2xsbyAmIEFydGVtaXMpLicsXG4gICAgYWNjZW50Q29sb3I6ICcjY2ZkM2Q4JyxcbiAgICBvcmJpdFJpbmc6IDEsXG4gICAgb3JiaXRTcGVlZDogMS4xNSxcbiAgICBpbml0aWFsQW5nbGU6IDEuMixcbiAgICB2aXN1YWxSYWRpdXM6IDUuMixcbiAgfSxcbiAge1xuICAgIGlkOiAndGl0YW4nLFxuICAgIG5hbWU6ICdUaXRhbicsXG4gICAgc3VidGl0bGU6ICdHb2xkZW4gSGF6ZSAmIE1ldGhhbmUgU2VhcycsXG4gICAgY2hhcHRlcklkOiA0LFxuICAgIGtpbmQ6ICdtb29uJyxcbiAgICBwYXJlbnRJZDogJ3NhdHVybicsXG4gICAgem9uZTogJ3JpbmdlZC1tb29uJyxcbiAgICB6b25lTGFiZWw6ICdTYXR1cm5pYW4gTW9vbicsXG4gICAgZGVuc2l0eTogMS44OCxcbiAgICBkZW5zaXR5Tm90ZTogJ0hhbGYgcm9jaywgaGFsZiB3YXRlciBpY2UgKGxhcmdlciB0aGFuIE1lcmN1cnkpJyxcbiAgICByaW5nczogJ05vbmUnLFxuICAgIGF0bW9zcGhlcmU6ICdEZW5zZSBvcmFuZ2UgOTUlIE5pdHJvZ2VuICYgTWV0aGFuZSBoYXplICgxLjQ1XHUwMEQ3IEVhcnRoIHByZXNzdXJlISknLFxuICAgIGdlb2xvZ3k6ICdMaXF1aWQgbWV0aGFuZSByaXZlcnMsIEtyYWtlbiBNYXJlIHNlYXMgJiBvcmdhbmljIHNhbmQgZHVuZXMgYXQgXHUyMjEyMTc5IFx1MDBCMEMnLFxuICAgIHJhZGl1c0ttOiAyNTc1LFxuICAgIGRpc3RhbmNlTGFiZWw6ICdPcmJpdHMgU2F0dXJuJyxcbiAgICBzeXN0ZW1MaW5rOiAnVGhlIG9ubHkgbW9vbiB3aXRoIGEgdGhpY2sgYXRtb3NwaGVyZSBhbmQgYWN0aXZlIHJhaW4tYW5kLWxha2UgY3ljbGVcdTIwMTR1c2luZyBsaXF1aWQgbWV0aGFuZSBpbiBkZWVwIGNvbGQgYmV5b25kIHRoZSBGcm9zdCBMaW5lLicsXG4gICAgbWlzc2lvbk5vdGU6ICdIdXlnZW5zIGxhbmRlZCBpbiAyMDA1OyBOQVNBXHUyMDE5cyBEcmFnb25mbHkgcm90b3JjcmFmdCB3aWxsIGZseSB0aGVyZS4nLFxuICAgIGFjY2VudENvbG9yOiAnI2UwOWE0MycsXG4gICAgb3JiaXRSaW5nOiAyLFxuICAgIG9yYml0U3BlZWQ6IDAuNzIsXG4gICAgaW5pdGlhbEFuZ2xlOiAxLjYsXG4gICAgdmlzdWFsUmFkaXVzOiA2LjIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VuY2VsYWR1cycsXG4gICAgbmFtZTogJ0VuY2VsYWR1cycsXG4gICAgc3VidGl0bGU6ICdHZXlzZXIgRm91bnRhaW4gb2YgU2F0dXJuXHUyMDE5cyBFLVJpbmcnLFxuICAgIGNoYXB0ZXJJZDogNCxcbiAgICBraW5kOiAnbW9vbicsXG4gICAgcGFyZW50SWQ6ICdzYXR1cm4nLFxuICAgIHpvbmU6ICdyaW5nZWQtbW9vbicsXG4gICAgem9uZUxhYmVsOiAnU2F0dXJuaWFuIE1vb24nLFxuICAgIGRlbnNpdHk6IDEuNjEsXG4gICAgZGVuc2l0eU5vdGU6ICdSb2NreSBjb3JlIHdyYXBwZWQgaW4gYnJpZ2h0IHNub3ctd2hpdGUgd2F0ZXIgaWNlJyxcbiAgICByaW5nczogJ0ZlZWRzIFNhdHVyblx1MjAxOXMgd2lkZSBFLVJpbmcgd2l0aCBpdHMgb3duIGljZSBwbHVtZXMhJyxcbiAgICBhdG1vc3BoZXJlOiAnTG9jYWxpemVkIHdhdGVyLXZhcG9yIHBsdW1lcyBqZXR0aW5nIGZyb20gc291dGggcG9sZScsXG4gICAgZ2VvbG9neTogJ1dhcm0gYmx1ZSBcInRpZ2VyIHN0cmlwZVwiIGZpc3N1cmVzIHNwcmF5aW5nIGNyeW8tdm9sY2FuaWMgb2NlYW4gZ2V5c2VycycsXG4gICAgcmFkaXVzS206IDI1MixcbiAgICBkaXN0YW5jZUxhYmVsOiAnT3JiaXRzIFNhdHVybiAoaW5zaWRlIEUtUmluZyknLFxuICAgIHN5c3RlbUxpbms6ICdUaWRhbCBoZWF0aW5nIG1lbHRzIGEgZ2xvYmFsIG9jZWFuIHdpdGggc2VhZmxvb3IgaHlkcm90aGVybWFsIHZlbnRzXHUyMDE0aXRzIGNyeW92b2xjYW5pYyBwbHVtZXMgbGl0ZXJhbGx5IGJ1aWxkIFNhdHVyblx1MjAxOXMgRS1SaW5nIScsXG4gICAgbWlzc2lvbk5vdGU6ICdDYXNzaW5pIGZsZXcgcmlnaHQgdGhyb3VnaCBpdHMgcGx1bWVzIGFuZCBkZXRlY3RlZCBvcmdhbmljIG1vbGVjdWxlcy4nLFxuICAgIGFjY2VudENvbG9yOiAnI2U4ZjZmZicsXG4gICAgb3JiaXRSaW5nOiAxLFxuICAgIG9yYml0U3BlZWQ6IDEuMjgsXG4gICAgaW5pdGlhbEFuZ2xlOiA0LjUsXG4gICAgdmlzdWFsUmFkaXVzOiA0LjgsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBDSEFQVEVSIDU6IElDRSBHSUFOVCBNT09OUyAmIEtVSVBFUiBGT1NTSUxTICgzKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ21pcmFuZGEnLFxuICAgIG5hbWU6ICdNaXJhbmRhJyxcbiAgICBzdWJ0aXRsZTogJ1RoZSBGcmFua2Vuc3RlaW4gSWNlIENsaWZmIE1vb24nLFxuICAgIGNoYXB0ZXJJZDogNSxcbiAgICBraW5kOiAnbW9vbicsXG4gICAgcGFyZW50SWQ6ICd1cmFudXMnLFxuICAgIHpvbmU6ICdrdWlwZXItZm9zc2lsJyxcbiAgICB6b25lTGFiZWw6ICdVcmFuaWFuIE1vb24nLFxuICAgIGRlbnNpdHk6IDEuMjAsXG4gICAgZGVuc2l0eU5vdGU6ICdMb3dlc3QgZGVuc2l0eSBmbGFnc2hpcCBtb29uIFx1MjAxNCBtb3N0bHkgd2F0ZXIgaWNlJyxcbiAgICByaW5nczogJ05vbmUnLFxuICAgIGF0bW9zcGhlcmU6ICdOb25lIChhaXJsZXNzIGZyb3plbiBzdXJmYWNlKScsXG4gICAgZ2VvbG9neTogJ1Zlcm9uYSBSdXBlcyAoMjAga20gdGFsbCBpY2UgY2xpZmYhKSAmIHBhdGNod29yayBjaGV2cm9uIGNvcm9uYWUnLFxuICAgIHJhZGl1c0ttOiAyMzYsXG4gICAgZGlzdGFuY2VMYWJlbDogJ09yYml0cyBVcmFudXMnLFxuICAgIHN5c3RlbUxpbms6ICdQYXN0IG9yYml0YWwgcmVzb25hbmNlcyB3aXRoIG5laWdoYm9yaW5nIFVyYW5pYW4gbW9vbnMgdHJpZ2dlcmVkIGJ1cnN0cyBvZiB0aWRhbCBoZWF0aW5nIHRoYXQgYnVja2xlZCBpdHMgaWN5IGNydXN0IGludG8gZ2lhbnQgY2xpZmZzLicsXG4gICAgbWlzc2lvbk5vdGU6ICdJbWFnZWQgaW4gc3R1bm5pbmcgZGV0YWlsIGR1cmluZyBWb3lhZ2VyIDJcdTIwMTlzIDE5ODYgVXJhbnVzIGZseWJ5LicsXG4gICAgYWNjZW50Q29sb3I6ICcjYjdjN2Q2JyxcbiAgICBvcmJpdFJpbmc6IDEsXG4gICAgb3JiaXRTcGVlZDogMS4wNSxcbiAgICBpbml0aWFsQW5nbGU6IDAuOSxcbiAgICB2aXN1YWxSYWRpdXM6IDQuOCxcbiAgfSxcbiAge1xuICAgIGlkOiAndHJpdG9uJyxcbiAgICBuYW1lOiAnVHJpdG9uJyxcbiAgICBzdWJ0aXRsZTogJ0NhcHR1cmVkIEJhY2t3YXJkIEt1aXBlciBXb3JsZCcsXG4gICAgY2hhcHRlcklkOiA1LFxuICAgIGtpbmQ6ICdtb29uJyxcbiAgICBwYXJlbnRJZDogJ25lcHR1bmUnLFxuICAgIHpvbmU6ICdrdWlwZXItZm9zc2lsJyxcbiAgICB6b25lTGFiZWw6ICdDYXB0dXJlZCBLdWlwZXIgRm9zc2lsJyxcbiAgICBkZW5zaXR5OiAyLjA2LFxuICAgIGRlbnNpdHlOb3RlOiAnUm9ja2llciB0aGFuIGljeSBTYXR1cm4gbW9vbnMgXHUyMDE0IG1hdGNoZXMgUGx1dG9cdTIwMTlzIEt1aXBlciBkZW5zaXR5IScsXG4gICAgcmluZ3M6ICdOb25lJyxcbiAgICBhdG1vc3BoZXJlOiAnVGVudW91cyBmcmVlemluZyBuaXRyb2dlbiAmIG1ldGhhbmUgaGF6ZScsXG4gICAgZ2VvbG9neTogJ1JldHJvZ3JhZGUgKGJhY2t3YXJkKSBvcmJpdCwgXCJjYW50YWxvdXBlXCIgdGVycmFpbiAmIGRhcmsgbml0cm9nZW4gZ2V5c2VycycsXG4gICAgcmFkaXVzS206IDEzNTMsXG4gICAgZGlzdGFuY2VMYWJlbDogJ09yYml0cyBOZXB0dW5lIChSZXRyb2dyYWRlKScsXG4gICAgc3lzdGVtTGluazogJ0EgdHJ1ZSBLdWlwZXIgZm9zc2lsIGNhcHR1cmVkIGJ5IE5lcHR1bmVcdTIwMTlzIGdyYXZpdHlcdTIwMTRpdHMgYmFja3dhcmQgb3JiaXQgYW5kIGhpZ2ggZGVuc2l0eSBwcm92ZSBpdCBmb3JtZWQgaW4gdGhlIG91dGVyIEt1aXBlciBCZWx0LicsXG4gICAgbWlzc2lvbk5vdGU6ICdWb3lhZ2VyIDIgc3BvdHRlZCBhY3RpdmUgbml0cm9nZW4gZ2V5c2VycyBlcnVwdGluZyA4IGttIGhpZ2ggaW4gMTk4OS4nLFxuICAgIGFjY2VudENvbG9yOiAnI2Q5YjViMCcsXG4gICAgb3JiaXRSaW5nOiAxLFxuICAgIG9yYml0U3BlZWQ6IC0wLjk1LCAvLyBORUdBVElWRSA9IFJFVFJPR1JBREUhXG4gICAgaW5pdGlhbEFuZ2xlOiAzLjEsXG4gICAgdmlzdWFsUmFkaXVzOiA1LjYsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NoYXJvbicsXG4gICAgbmFtZTogJ0NoYXJvbicsXG4gICAgc3VidGl0bGU6ICdDcmltc29uLUNhcHBlZCBLdWlwZXIgUGFydG5lcicsXG4gICAgY2hhcHRlcklkOiA1LFxuICAgIGtpbmQ6ICdtb29uJyxcbiAgICBwYXJlbnRJZDogJ2t1aXBlcicsXG4gICAgem9uZTogJ2t1aXBlci1mb3NzaWwnLFxuICAgIHpvbmVMYWJlbDogJ0t1aXBlciBCZWx0IEZvc3NpbCcsXG4gICAgZGVuc2l0eTogMS43MCxcbiAgICBkZW5zaXR5Tm90ZTogJ1dhdGVyIGljZSAmIHJvY2sgXHUyMDE0IGhhbGYgdGhlIGRpYW1ldGVyIG9mIGl0cyBwYXJ0bmVyIFBsdXRvJyxcbiAgICByaW5nczogJ05vbmUnLFxuICAgIGF0bW9zcGhlcmU6ICdOb25lIChjYXB0dXJlcyBlc2NhcGluZyBtZXRoYW5lIGZyb20gUGx1dG8gYXQgaXRzIHBvbGUpJyxcbiAgICBnZW9sb2d5OiAnUmVkZGlzaCBNb3Jkb3IgTWFjdWxhIHBvbGFyIGNhcCAmIDEsMDAwIGttIGVxdWF0b3JpYWwgY2FueW9uIGJlbHQnLFxuICAgIHJhZGl1c0ttOiA2MDYsXG4gICAgZGlzdGFuY2VMYWJlbDogJzM5LjUgQVUgKEt1aXBlciBCZWx0KScsXG4gICAgc3lzdGVtTGluazogJ0FuIGFuY2llbnQgS3VpcGVyIGZvc3NpbCBsb2NrZWQgZmFjZS10by1mYWNlIHdpdGggUGx1dG87IG1ldGhhbmUgZXNjYXBpbmcgUGx1dG8gZnJlZXplcyBvbiBDaGFyb25cdTIwMTlzIHBvbGUgYW5kIHN1bmxpZ2h0IGJha2VzIGl0IGNyaW1zb24gcmVkLicsXG4gICAgbWlzc2lvbk5vdGU6ICdSZXZlYWxlZCBmb3IgdGhlIGZpcnN0IHRpbWUgYnkgTkFTQVx1MjAxOXMgTmV3IEhvcml6b25zIGZseWJ5IGluIDIwMTUuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNiNThlODgnLFxuICAgIG9yYml0UmluZzogOSxcbiAgICBvcmJpdFNwZWVkOiAwLjAzNixcbiAgICBpbml0aWFsQW5nbGU6IDQuMixcbiAgICB2aXN1YWxSYWRpdXM6IDguNSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDSEFQVEVSUzogQ2hhcHRlckRhdGFbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnQ2hhcHRlciBJOiBJbm5lciBSb2NreSBXYXJtdXAnLFxuICAgIGJhZGdlOiAnV2FybXVwIFx1MjAyMiA0IFdvcmxkcycsXG4gICAgaXNXYXJtdXA6IHRydWUsXG4gICAgd29ybGRJZHM6IFsnbWVyY3VyeScsICd2ZW51cycsICdlYXJ0aCcsICdtYXJzJ10sXG4gICAgY29uY2VwdFRpdGxlOiAnU29sYXIgV2luZCAmIFJvY2t5IFdvcmxkcycsXG4gICAgY29uY2VwdFN1YnRpdGxlOiAnV2h5IGFyZSB0aGUgZm91ciBpbm5lciBwbGFuZXRzIHNtYWxsLCBkZW5zZSwgYW5kIHJvY2t5PycsXG4gICAgY29uY2VwdEJvZHk6XG4gICAgICAnQ2xvc2UgdG8gb3VyIHlvdW5nIFN1biwgaW50ZW5zZSBoZWF0IGFuZCB0aGUgU29sYXIgV2luZCBzd2VwdCBsaWdodHdlaWdodCBoeWRyb2dlbiBhbmQgaGVsaXVtIGdhcyBvdXR3YXJkLiBPbmx5IGhlYXZ5IG1ldGFscyBhbmQgc2lsaWNhdGUgcm9jayBjb3VsZCBjbHVtcCB0b2dldGhlciBoZXJlXHUyMDE0Z2l2aW5nIE1lcmN1cnksIFZlbnVzLCBFYXJ0aCwgYW5kIE1hcnMgaGlnaCBkZW5zaXRpZXMgKDMuOSB0byA1LjUgZy9jbVx1MDBCMykuIE1hdGNoIGFsbCA0IGlubmVyIHdvcmxkcyBieSB0aGVpciBkZW5zaXR5IGFuZCBhdG1vc3BoZXJlIHRvIHVubG9jayB0aGUgb3V0ZXIgU29sYXIgU3lzdGVtIScsXG4gICAgY29uY2VwdEtleUZhY3Q6ICdSZWZlcmVuY2UgU2NhbGU6IExpcXVpZCB3YXRlciBoYXMgYSBkZW5zaXR5IG9mIDEuMDAgZy9jbVx1MDBCMy4gRWFydGggaXMgNS41MSBnL2NtXHUwMEIzIScsXG4gICAgY29uY2VwdFRlcm1zOiBbJ3NvbGFyLXdpbmQnLCAnZGVuc2l0eSddLFxuICAgIGFjY2VudENvbG9yOiAnI2U2OGE0ZCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0NoYXB0ZXIgSUk6IEJleW9uZCB0aGUgRnJvc3QgTGluZScsXG4gICAgYmFkZ2U6ICdHaWFudHMgXHUyMDIyIDQgV29ybGRzJyxcbiAgICB3b3JsZElkczogWydqdXBpdGVyJywgJ3NhdHVybicsICd1cmFudXMnLCAnbmVwdHVuZSddLFxuICAgIGNvbmNlcHRUaXRsZTogJ1RoZSBGcm9zdCBMaW5lICYgSm92aWFuIFNoZXBoZXJkaW5nJyxcbiAgICBjb25jZXB0U3VidGl0bGU6ICdDcm9zc2luZyBmcm9tIHJvY2t5IHdvcmxkcyBpbnRvIEdhcyAmIEljZSBHaWFudHMnLFxuICAgIGNvbmNlcHRCb2R5OlxuICAgICAgJ0JldHdlZW4gTWFycyBhbmQgSnVwaXRlciBsaWVzIHRoZSBGcm9zdCBMaW5lXHUyMDE0d2hlcmUgc3VubGlnaHQgaXMgZmFpbnQgZW5vdWdoIGZvciB3YXRlciwgYW1tb25pYSwgYW5kIG1ldGhhbmUgdG8gZnJlZXplIGludG8gc29saWQgaWNlLiBXaXRoIGFidW5kYW50IGljZSwgSnVwaXRlciBhbmQgU2F0dXJuIGdyZXcgZ2lhbnQgY29yZXMgZmFzdCBhbmQgY2FwdHVyZWQgdmFzdCBoeWRyb2dlbi1oZWxpdW0gZW52ZWxvcGVzIChsb3cgZGVuc2l0eTogMC42OVx1MjAxMzEuMzMgZy9jbVx1MDBCMyEpLiBGYXJ0aGVyIG91dCwgVXJhbnVzIGFuZCBOZXB0dW5lIGJlY2FtZSBtZXRoYW5lLXRpbnRlZCBJY2UgR2lhbnRzLiBKdXBpdGVyXHUyMDE5cyBtYXNzaXZlIGdyYXZpdHkgYWN0cyBhcyBhIGNvc21pYyBzaGVwaGVyZCwgc2N1bHB0aW5nIHRoZSBBc3Rlcm9pZCBCZWx0IGFuZCBzdGVlcmluZyBjb21ldHMuJyxcbiAgICBjb25jZXB0S2V5RmFjdDogJ1NhdHVyblx1MjAxOXMgZGVuc2l0eSBpcyBqdXN0IDAuNjkgZy9jbVx1MDBCM1x1MjAxNGxlc3MgZGVuc2UgdGhhbiBsaXF1aWQgd2F0ZXIhJyxcbiAgICBjb25jZXB0VGVybXM6IFsnZnJvc3QtbGluZScsICdqb3ZpYW4tc2hlcGhlcmRpbmcnXSxcbiAgICBhY2NlbnRDb2xvcjogJyM1ZWM5ZTYnLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdDaGFwdGVyIElJSTogVGlkYWwtSGVhdGVkIEdhbGlsZWFuIE1vb25zJyxcbiAgICBiYWRnZTogJ0pvdmlhbiBTeXN0ZW0gXHUyMDIyIDQgTW9vbnMnLFxuICAgIHdvcmxkSWRzOiBbJ2lvJywgJ2V1cm9wYScsICdnYW55bWVkZScsICdjYWxsaXN0byddLFxuICAgIGNvbmNlcHRUaXRsZTogJ1RpZGFsIEhlYXRpbmcgJiBTdWJzdXJmYWNlIE9jZWFucycsXG4gICAgY29uY2VwdFN1YnRpdGxlOiAnSG93IEp1cGl0ZXIgcG93ZXJzIHZvbGNhbm9lcyBhbmQgbGlxdWlkIG9jZWFucyBmYXIgZnJvbSB0aGUgU3VuJyxcbiAgICBjb25jZXB0Qm9keTpcbiAgICAgICdPdXQgYXQgSnVwaXRlciwgc3VubGlnaHQgaXMgMjcgdGltZXMgd2Vha2VyIHRoYW4gYXQgRWFydGhcdTIwMTR5ZXQgaXRzIG1vb25zIGFyZSBnZW9sb2dpY2FsbHkgYWxpdmUhIEp1cGl0ZXJcdTIwMTlzIGltbWVuc2UgZ3Jhdml0eSBzdHJldGNoZXMgYW5kIHNxdWVlemVzIElvLCBFdXJvcGEsIGFuZCBHYW55bWVkZSBpbiBhIHJoeXRobWljIG9yYml0YWwgdHVnLW9mLXdhciBjYWxsZWQgVGlkYWwgSGVhdGluZy4gTm90aWNlIGEgcmVhbCBjb3NtaWMgZ3JhZGllbnQ6IGFzIHlvdSBtb3ZlIG91dHdhcmQgZnJvbSBKdXBpdGVyLCB0aGUgbW9vbnMgZ2V0IGljaWVyIGFuZCBsZXNzIGRlbnNlXHUyMDE0ZnJvbSByb2NreSB2b2xjYW5pYyBJbyAoMy41MyBnL2NtXHUwMEIzKSB0byBpY3kgY3JhdGVyZWQgQ2FsbGlzdG8gKDEuODMgZy9jbVx1MDBCMykuJyxcbiAgICBjb25jZXB0S2V5RmFjdDogJ0RlbnNpdHkgZGVjcmVhc2VzIHdpdGggZGlzdGFuY2UgZnJvbSBKdXBpdGVyOiBJbyAoMy41MykgXHUyMTkyIEV1cm9wYSAoMy4wMSkgXHUyMTkyIEdhbnltZWRlICgxLjk0KSBcdTIxOTIgQ2FsbGlzdG8gKDEuODMpLicsXG4gICAgY29uY2VwdFRlcm1zOiBbJ3RpZGFsLWhlYXRpbmcnLCAnZGVuc2l0eSddLFxuICAgIGFjY2VudENvbG9yOiAnIzQ4ZDZiOCcsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ0NoYXB0ZXIgSVY6IE1vb25zIG9mIEFpciwgRmlyZSAmIEljZSBQbHVtZXMnLFxuICAgIGJhZGdlOiAnSWNvbmljIE1vb25zIFx1MjAyMiAzIE1vb25zJyxcbiAgICB3b3JsZElkczogWydsdW5hJywgJ3RpdGFuJywgJ2VuY2VsYWR1cyddLFxuICAgIGNvbmNlcHRUaXRsZTogJ0NyeW92b2xjYW5vZXMsIFRoaWNrIEhhemVzICYgUmluZyBCdWlsZGVycycsXG4gICAgY29uY2VwdFN1YnRpdGxlOiAnVGhyZWUgcmFkaWNhbGx5IGRpZmZlcmVudCBtb29ucyBzaGFwZWQgYnkgY29sbGlzaW9ucywgY29sZCwgYW5kIHBsdW1lcycsXG4gICAgY29uY2VwdEJvZHk6XG4gICAgICAnTm90IGFsbCBtb29ucyBhcmUgYWxpa2UhIEVhcnRoXHUyMDE5cyBNb29uIChMdW5hKSBpcyBhbiBhaXJsZXNzIHJvY2t5IHdvcmxkICgzLjM0IGcvY21cdTAwQjMpIGZvcmdlZCBpbnNpZGUgdGhlIEZyb3N0IExpbmUuIE91dCBhdCBTYXR1cm4sIFRpdGFuIHdyYXBzIGl0c2VsZiBpbiBhbiBvcmFuZ2Ugbml0cm9nZW4tbWV0aGFuZSBhdG1vc3BoZXJlIHRoaWNrZXIgdGhhbiBFYXJ0aFx1MjAxOXMgYWlyLCB3aGlsZSB0aW55IHNub3d5IEVuY2VsYWR1cyBibGFzdHMgY3J5b3ZvbGNhbmljIHdhdGVyLWljZSBnZXlzZXJzIGludG8gc3BhY2VcdTIwMTRmZWVkaW5nIFNhdHVyblx1MjAxOXMgc2hpbW1lcmluZyBFLVJpbmchJyxcbiAgICBjb25jZXB0S2V5RmFjdDogJ0VuY2VsYWR1cyBpcyBvbmx5IDI1MiBrbSBpbiByYWRpdXMsIHlldCBpdHMgc291dGgtcG9sZSBnZXlzZXJzIGJ1aWxkIGFuIGVudGlyZSBwbGFuZXRhcnkgcmluZy4nLFxuICAgIGNvbmNlcHRUZXJtczogWydjcnlvdm9sY2FuaXNtJywgJ3RpZGFsLWhlYXRpbmcnXSxcbiAgICBhY2NlbnRDb2xvcjogJyNlOGM4NmUnLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgdGl0bGU6ICdDaGFwdGVyIFY6IEljZSBHaWFudCBNb29ucyAmIEt1aXBlciBGb3NzaWxzJyxcbiAgICBiYWRnZTogJ091dGVyIEZyb250aWVyIFx1MjAyMiAzIE1vb25zJyxcbiAgICB3b3JsZElkczogWydtaXJhbmRhJywgJ3RyaXRvbicsICdjaGFyb24nXSxcbiAgICBjb25jZXB0VGl0bGU6ICdLdWlwZXIgRm9zc2lscyAmIENhcHR1cmVkIFdvcmxkcycsXG4gICAgY29uY2VwdFN1YnRpdGxlOiAnRnJvemVuIHRpbWUgY2Fwc3VsZXMgYXQgdGhlIGVkZ2Ugb2YgdGhlIFNvbGFyIFN5c3RlbScsXG4gICAgY29uY2VwdEJvZHk6XG4gICAgICAnQXQgdGhlIFNvbGFyIFN5c3RlbVx1MjAxOXMgZnJvemVuIHJpbSwgYW5jaWVudCBLdWlwZXIgRm9zc2lscyBwcmVzZXJ2ZSBwcmltb3JkaWFsIGljZXMgZnJvbSA0LjYgYmlsbGlvbiB5ZWFycyBhZ28uIENvbXBhcmUgTWlyYW5kYVx1MjAxOXMgbGlnaHR3ZWlnaHQgd2F0ZXItaWNlIGNsaWZmcyAoMS4yMCBnL2NtXHUwMEIzKSB3aXRoIFRyaXRvblx1MjAxOXMgZGVuc2VyLCByb2NreS1pY3kgYm9keSAoMi4wNiBnL2NtXHUwMEIzKSBvcmJpdGluZyBOZXB0dW5lIGJhY2t3YXJkXHUyMDE0cHJvdmluZyBUcml0b24gd2FzIGNhcHR1cmVkIGZyb20gdGhlIEt1aXBlciBCZWx0XHUyMDE0YW5kIENoYXJvbiwgUGx1dG9cdTIwMTlzIGNyaW1zb24tY2FwcGVkIHBhcnRuZXIuJyxcbiAgICBjb25jZXB0S2V5RmFjdDogJ1RyaXRvbiBvcmJpdHMgTmVwdHVuZSBiYWNrd2FyZCAocmV0cm9ncmFkZSlcdTIwMTR0aGUgc21va2luZyBndW4gb2YgYSBjYXB0dXJlZCBLdWlwZXIgQmVsdCB3b3JsZC4nLFxuICAgIGNvbmNlcHRUZXJtczogWydrdWlwZXItZm9zc2lscycsICdyZXRyb2dyYWRlLW9yYml0J10sXG4gICAgYWNjZW50Q29sb3I6ICcjOWI4MmU2JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXT1JMRFNfQllfSUQ6IFJlY29yZDxzdHJpbmcsIFdvcmxkRGF0YT4gPSBPYmplY3QuZnJvbUVudHJpZXMoXG4gIFdPUkxEUy5tYXAoKHcpID0+IFt3LmlkLCB3XSlcbik7XG5cbi8qKlxuICogR2VuZXJhdGVzIGEgZ2VudGxlLCB0YXJnZXRlZCBzY2llbnRpZmljIGNsdWUgY29tcGFyaW5nIHRoZSBzZWxlY3RlZCB3b3JsZFxuICogYW5kIHRoZSBtaXNtYXRjaGVkIGZpbmdlcnByaW50IGNhcmQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZEdlbnRsZUhpbnQod29ybGQ6IFdvcmxkRGF0YSwgY2FyZDogV29ybGREYXRhKTogc3RyaW5nIHtcbiAgLy8gU3BlY2lmaWMgc2lnbmF0dXJlIGhpbnRzIGZpcnN0IGZvciBtZW1vcmFibGUgbGVhcm5pbmcgbW9tZW50c1xuICBpZiAod29ybGQuaWQgPT09ICdzYXR1cm4nICYmIGNhcmQuZGVuc2l0eSA+PSAxLjApIHtcbiAgICByZXR1cm4gYExvb2sgYXQgdGhlIGRlbnNpdHk6IFNhdHVybiBpcyB0aGUgb25seSBwbGFuZXQgbGVzcyBkZW5zZSB0aGFuIHdhdGVyICgwLjY5IGcvY21cdTAwQjMpLCB3aGVyZWFzIHRoaXMgY2FyZCBsaXN0cyAke2NhcmQuZGVuc2l0eS50b0ZpeGVkKDIpfSBnL2NtXHUwMEIzIWA7XG4gIH1cbiAgaWYgKGNhcmQuaWQgPT09ICdzYXR1cm4nICYmIHdvcmxkLmlkICE9PSAnc2F0dXJuJykge1xuICAgIHJldHVybiBgQ2hlY2sgdGhhdCAwLjY5IGcvY21cdTAwQjMgZGVuc2l0eSBhbmQgYnJpZ2h0IENhc3NpbmkgRGl2aXNpb24gcmluZ3NcdTIwMTR0aGF0IGZpbmdlcnByaW50IGJlbG9uZ3MgdG8gdGhlIGZhbW91cyByaW5nZWQgZ2lhbnQgdGhhdCB3b3VsZCBmbG9hdCBpbiB3YXRlciFgO1xuICB9XG4gIGlmICh3b3JsZC5pZCA9PT0gJ2VhcnRoJyAmJiBjYXJkLmRlbnNpdHkgPCA1LjQ1KSB7XG4gICAgcmV0dXJuIGBIaW50OiBFYXJ0aCBpcyB0aGUgc2luZ2xlIGRlbnNlc3QgcGxhbmV0IGluIHRoZSBTb2xhciBTeXN0ZW0gKDUuNTEgZy9jbVx1MDBCMykgd2l0aCBhIG5pdHJvZ2VuLW94eWdlbiBhdG1vc3BoZXJlIGFuZCBsaXF1aWQgd2F0ZXIgb2NlYW5zLmA7XG4gIH1cbiAgaWYgKHdvcmxkLmlkID09PSAndmVudXMnICYmICFjYXJkLmF0bW9zcGhlcmUuaW5jbHVkZXMoJ3N1bGZ1cmljJykpIHtcbiAgICByZXR1cm4gYExvb2sgYXQgdGhlIGF0bW9zcGhlcmU6IFZlbnVzIGlzIHdyYXBwZWQgaW4gYSBjcnVzaGluZyBDT1x1MjA4MiBncmVlbmhvdXNlIHdpdGggdGhpY2sgc3VsZnVyaWMgYWNpZCBjbG91ZHMgKDUuMjQgZy9jbVx1MDBCMykuYDtcbiAgfVxuICBpZiAod29ybGQuaWQgPT09ICdtYXJzJyAmJiBjYXJkLmRlbnNpdHkgPiA0LjUpIHtcbiAgICByZXR1cm4gYENvbXBhcmUgZGVuc2l0aWVzOiBNYXJzIGlzIHRoZSBsaWdodGVzdCBvZiB0aGUgZm91ciByb2NreSBwbGFuZXRzICgzLjkzIGcvY21cdTAwQjMpIHdpdGggYSB0aGluIENPXHUyMDgyIGF0bW9zcGhlcmUgYW5kIGdpYW50IGNhbnlvbnMuYDtcbiAgfVxuICBpZiAod29ybGQuaWQgPT09ICdtZXJjdXJ5JyAmJiBjYXJkLmF0bW9zcGhlcmUuaW5jbHVkZXMoJ0NPXHUyMDgyJykpIHtcbiAgICByZXR1cm4gYENoZWNrIHRoZSBhdG1vc3BoZXJlOiBNZXJjdXJ5IGlzIHRvbyBzbWFsbCBhbmQgc3VuLWJha2VkIGZvciB0aGljayBDT1x1MjA4Mlx1MjAxNGl0IGhhcyBvbmx5IGFuIHVsdHJhLXRoaW4gZXhvc3BoZXJlIGFuZCBhIGRlbnNlIGlyb24gY29yZSAoNS40MyBnL2NtXHUwMEIzKS5gO1xuICB9XG4gIGlmICh3b3JsZC5pZCA9PT0gJ3VyYW51cycgJiYgIWNhcmQuZ2VvbG9neS5pbmNsdWRlcygnOThcdTAwQjAnKSkge1xuICAgIHJldHVybiBgTG9vayBmb3IgVXJhbnVzXHUyMDE5cyB1bm1pc3Rha2FibGUgaGFsbG1hcms6IG5hcnJvdyB2ZXJ0aWNhbGx5IHRpbHRlZCByaW5ncyBhbmQgYSA5OFx1MDBCMCBzaWRld2F5cyB0aWx0IHdpdGggcGFsZSBjeWFuIG1ldGhhbmUgY2xvdWRzLmA7XG4gIH1cbiAgaWYgKHdvcmxkLmlkID09PSAnbmVwdHVuZScgJiYgY2FyZC5kZW5zaXR5IDwgMS41KSB7XG4gICAgcmV0dXJuIGBDb21wYXJlIGdpYW50IGRlbnNpdGllczogTmVwdHVuZSBpcyB0aGUgZGVuc2VzdCBvZiBhbGwgZm91ciBnaWFudCBwbGFuZXRzICgxLjY0IGcvY21cdTAwQjMpIHdpdGggc3VwZXJzb25pYyAyLDEwMCBrbS9oIHdpbmRzLmA7XG4gIH1cbiAgaWYgKHdvcmxkLmlkID09PSAnaW8nICYmICFjYXJkLmdlb2xvZ3kuaW5jbHVkZXMoJ3ZvbGNhbm8nKSkge1xuICAgIHJldHVybiBgVGhpbmsgb2YgdGlkYWwgaGVhdGluZzogSW8gaXMgdGhlIGlubmVybW9zdCwgZGVuc2VzdCBHYWxpbGVhbiBtb29uICgzLjUzIGcvY21cdTAwQjMpLCBjb3ZlcmVkIGluIDQwMCsgYWN0aXZlIHN1bGZ1ciB2b2xjYW5vZXMhYDtcbiAgfVxuICBpZiAod29ybGQuaWQgPT09ICdldXJvcGEnICYmICFjYXJkLmdlb2xvZ3kuaW5jbHVkZXMoJ2xpbmVhZScpKSB7XG4gICAgcmV0dXJuIGBMb29rIGZvciBFdXJvcGFcdTIwMTlzIHNtb290aCBicmlnaHQgd2F0ZXItaWNlIHNoZWxsIGNyaXNzY3Jvc3NlZCBieSByZWRkaXNoIGNyYWNrcyAobGluZWFlKSBoaWRpbmcgYSBnbG9iYWwgc2FsdHkgb2NlYW4gKDMuMDEgZy9jbVx1MDBCMykuYDtcbiAgfVxuICBpZiAod29ybGQuaWQgPT09ICdnYW55bWVkZScgJiYgIWNhcmQuZ2VvbG9neS5pbmNsdWRlcygnbWFnbmV0aWMnKSkge1xuICAgIHJldHVybiBgUmVtZW1iZXIgR2FueW1lZGVcdTIwMTlzIHN1cGVycG93ZXI6IGl0XHUyMDE5cyB0aGUgbGFyZ2VzdCBtb29uIGluIHRoZSBTb2xhciBTeXN0ZW0gKDEuOTQgZy9jbVx1MDBCMykgYW5kIHRoZSBvbmx5IG1vb24gd2l0aCBpdHMgb3duIG1hZ25ldGljIGZpZWxkIWA7XG4gIH1cbiAgaWYgKHdvcmxkLmlkID09PSAnY2FsbGlzdG8nICYmICFjYXJkLmdlb2xvZ3kuaW5jbHVkZXMoJ2NyYXRlcmVkJykpIHtcbiAgICByZXR1cm4gYENhbGxpc3RvIG9yYml0cyBmYXJ0aGVzdCBmcm9tIEp1cGl0ZXIsIGVzY2FwaW5nIHN0cm9uZyB0aWRhbCBoZWF0aW5nXHUyMDE0bG9vayBmb3IgdGhlIGxvd2VzdCBHYWxpbGVhbiBkZW5zaXR5ICgxLjgzIGcvY21cdTAwQjMpIGFuZCBhbmNpZW50IGNyYXRlcnMuYDtcbiAgfVxuICBpZiAod29ybGQuaWQgPT09ICdlbmNlbGFkdXMnICYmICFjYXJkLnJpbmdzLmluY2x1ZGVzKCdFLVJpbmcnKSkge1xuICAgIHJldHVybiBgTG9vayBmb3IgdGhlIGljeSBnZXlzZXIgY2x1ZTogdGlueSBFbmNlbGFkdXMgKDEuNjEgZy9jbVx1MDBCMykgc3ByYXlzIHdhdGVyLXZhcG9yIHBsdW1lcyBmcm9tIHNvdXRoLXBvbGUgdGlnZXIgc3RyaXBlcyB0aGF0IGZlZWQgU2F0dXJuXHUyMDE5cyBFLVJpbmchYDtcbiAgfVxuICBpZiAod29ybGQuaWQgPT09ICd0aXRhbicgJiYgIWNhcmQuYXRtb3NwaGVyZS5pbmNsdWRlcygnTml0cm9nZW4nKSkge1xuICAgIHJldHVybiBgTG9vayBhdCB0aGUgYXRtb3NwaGVyZTogVGl0YW4gaXMgdGhlIG9ubHkgbW9vbiB3aXRoIGEgdGhpY2sgb3JhbmdlIG5pdHJvZ2VuLW1ldGhhbmUgaGF6ZSBhbmQgbGlxdWlkIG1ldGhhbmUgc2VhcyAoMS44OCBnL2NtXHUwMEIzKS5gO1xuICB9XG4gIGlmICh3b3JsZC5pZCA9PT0gJ2x1bmEnICYmIGNhcmQuZGVuc2l0eSA8IDMuMCkge1xuICAgIHJldHVybiBgQ29tcGFyZSByb2NrIHZzLiBpY2U6IEVhcnRoXHUyMDE5cyBNb29uIChMdW5hKSBmb3JtZWQgaW5zaWRlIHRoZSBGcm9zdCBMaW5lLCBzbyBpdFx1MjAxOXMgbXVjaCBkZW5zZXIgKDMuMzQgZy9jbVx1MDBCMykgYW5kIGFpcmxlc3MgY29tcGFyZWQgdG8gaWN5IG91dGVyIG1vb25zIWA7XG4gIH1cbiAgaWYgKHdvcmxkLmlkID09PSAndHJpdG9uJyAmJiAhY2FyZC5nZW9sb2d5LmluY2x1ZGVzKCdSZXRyb2dyYWRlJykpIHtcbiAgICByZXR1cm4gYExvb2sgZm9yIHRoZSBLdWlwZXIgY2FwdHVyZSBjbHVlOiBUcml0b24gaGFzIGEgaGlnaGVyIHJvY2t5LWljeSBkZW5zaXR5ICgyLjA2IGcvY21cdTAwQjMpIGFuZCBhIGJhY2t3YXJkIChyZXRyb2dyYWRlKSBvcmJpdCBhcm91bmQgTmVwdHVuZSFgO1xuICB9XG4gIGlmICh3b3JsZC5pZCA9PT0gJ21pcmFuZGEnICYmIGNhcmQuZGVuc2l0eSA+IDEuNSkge1xuICAgIHJldHVybiBgQ29tcGFyZSBkZW5zaXRpZXM6IE1pcmFuZGEgaXMgbW9zdGx5IHdhdGVyIGljZSAoMS4yMCBnL2NtXHUwMEIzXHUyMDE0bG93ZXN0IG9mIGFsbCBmbGFnc2hpcCBtb29ucyEpIGFuZCBmYW1vdXMgZm9yIHRoZSAyMCBrbSBWZXJvbmEgUnVwZXMgaWNlIGNsaWZmLmA7XG4gIH1cbiAgaWYgKHdvcmxkLmlkID09PSAnY2hhcm9uJyAmJiAhY2FyZC5nZW9sb2d5LmluY2x1ZGVzKCdNb3Jkb3InKSkge1xuICAgIHJldHVybiBgTG9vayBmb3IgdGhlIEt1aXBlciBwYXJ0bmVyIGNsdWU6IENoYXJvbiAoMS43MCBnL2NtXHUwMEIzKSBoYXMgbm8gYXRtb3NwaGVyZSBvZiBpdHMgb3duLCB5ZXQgY2FwdHVyZXMgZXNjYXBpbmcgbWV0aGFuZSBmcm9tIFBsdXRvIHRvIGZvcm0gaXRzIHJlZCBwb2xhciBjYXAhYDtcbiAgfVxuXG4gIC8vIEZhbGxiYWNrIGdlbmVyYWwgZGVuc2l0eSArIGF0bW9zcGhlcmUgY29tcGFyaXNvblxuICBjb25zdCBkaWZmID0gd29ybGQuZGVuc2l0eSAtIGNhcmQuZGVuc2l0eTtcbiAgaWYgKE1hdGguYWJzKGRpZmYpID49IDAuNCkge1xuICAgIGNvbnN0IGRpciA9IGRpZmYgPiAwID8gJ2RlbnNlcicgOiAnbGVzcyBkZW5zZSc7XG4gICAgcmV0dXJuIGBDaGVjayB0aGUgZGVuc2l0eSBiYXI6ICR7d29ybGQubmFtZX0gaXMgJHtkaXJ9ICgke3dvcmxkLmRlbnNpdHkudG9GaXhlZCgyKX0gZy9jbVx1MDBCMykgdGhhbiB0aGlzIGNhcmQgKCR7Y2FyZC5kZW5zaXR5LnRvRml4ZWQoMil9IGcvY21cdTAwQjMpLiBDb21wYXJlIGl0cyBhdG1vc3BoZXJlIGFuZCBzdXJmYWNlIGNsdWVzIWA7XG4gIH1cbiAgcmV0dXJuIGBDbG9zZSBkZW5zaXR5ISBMb29rIGNsb3NlbHkgYXQgdGhlIFByaW1hcnkgQXRtb3NwaGVyZSBhbmQgR2VvbG9naWMgU2lnbmF0dXJlIHRvIHRlbGwgJHt3b3JsZC5uYW1lfSBhcGFydCBmcm9tICR7Y2FyZC5uYW1lfVx1MjAxOXMgZmluZ2VycHJpbnQuYDtcbn1cbiIsICIvKipcbiAqIE11c2V1bS1wb3N0ZXIgMkQgQ2FudmFzIHBsYW5ldGFyeSAmIG1vb24gaWxsdXN0cmF0b3IuXG4gKiBSZW5kZXJzIGFsbCAxOCBTb2xhciBTeXN0ZW0gd29ybGRzIHdpdGggYWNjdXJhdGUgdmlzdWFsIGhhbGxtYXJrc1xuICogKHJpbmdzLCBjbG91ZCBiYW5kcywgY3JhdGVycywgaWNlIHBsdW1lcywgdm9sY2Fub2VzLCB0ZWN0b25pYyBsaW5lYWUsIHBvbGFyIGNhcHMpXG4gKiBhbmQgY2FjaGVzIGNyaXNwIG9mZnNjcmVlbiBjYW52YXNlcyBmb3IgNjBmcHMgcmVuZGVyaW5nLlxuICovXG5cbmNvbnN0IHNwcml0ZUNhY2hlID0gbmV3IE1hcDxzdHJpbmcsIEhUTUxDYW52YXNFbGVtZW50PigpO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UGxhbmV0U3ByaXRlKHdvcmxkSWQ6IHN0cmluZywgcGl4ZWxTaXplOiBudW1iZXIpOiBIVE1MQ2FudmFzRWxlbWVudCB7XG4gIGNvbnN0IHNpemUgPSBNYXRoLm1heCgzMiwgTWF0aC5yb3VuZChwaXhlbFNpemUpKTtcbiAgY29uc3Qga2V5ID0gYCR7d29ybGRJZH06JHtzaXplfWA7XG4gIGNvbnN0IGNhY2hlZCA9IHNwcml0ZUNhY2hlLmdldChrZXkpO1xuICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICBjYW52YXMud2lkdGggPSBzaXplO1xuICBjYW52YXMuaGVpZ2h0ID0gc2l6ZTtcbiAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gIGlmIChjdHgpIHtcbiAgICBkcmF3V29ybGRJbGx1c3RyYXRpb24oY3R4LCB3b3JsZElkLCBzaXplIC8gMiwgc2l6ZSAvIDIsIHNpemUgKiAwLjM0KTtcbiAgfVxuICBzcHJpdGVDYWNoZS5zZXQoa2V5LCBjYW52YXMpO1xuICByZXR1cm4gY2FudmFzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZHJhd1dvcmxkSWxsdXN0cmF0aW9uKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgd29ybGRJZDogc3RyaW5nLFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICByYWRpdXM6IG51bWJlclxuKTogdm9pZCB7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcblxuICAvLyBCYWNrIHJpbmdzIChiZWhpbmQgcGxhbmV0IGJvZHkpXG4gIGlmICh3b3JsZElkID09PSAnc2F0dXJuJykge1xuICAgIGRyYXdTYXR1cm5SaW5ncyhjdHgsIHJhZGl1cywgdHJ1ZSk7XG4gIH0gZWxzZSBpZiAod29ybGRJZCA9PT0gJ3VyYW51cycpIHtcbiAgICBkcmF3VXJhbnVzUmluZ3MoY3R4LCByYWRpdXMsIHRydWUpO1xuICB9XG5cbiAgLy8gT3V0ZXIgYXRtb3NwaGVyaWMgaGFsbyAvIHBsdW1lIGJlaGluZCBsaW1iXG4gIGlmICh3b3JsZElkID09PSAnZWFydGgnKSB7XG4gICAgZHJhd0hhbG8oY3R4LCByYWRpdXMsICdyZ2JhKDkyLCAxODQsIDI1NSwgMC4zNCknLCAxLjI0KTtcbiAgfSBlbHNlIGlmICh3b3JsZElkID09PSAndmVudXMnKSB7XG4gICAgZHJhd0hhbG8oY3R4LCByYWRpdXMsICdyZ2JhKDI0NSwgMjA2LCAxMjAsIDAuMzApJywgMS4yMik7XG4gIH0gZWxzZSBpZiAod29ybGRJZCA9PT0gJ3RpdGFuJykge1xuICAgIGRyYXdIYWxvKGN0eCwgcmFkaXVzLCAncmdiYSgyMzUsIDE2MiwgNjgsIDAuMzYpJywgMS4yNik7XG4gIH0gZWxzZSBpZiAod29ybGRJZCA9PT0gJ25lcHR1bmUnKSB7XG4gICAgZHJhd0hhbG8oY3R4LCByYWRpdXMsICdyZ2JhKDgyLCAxMzQsIDI1NSwgMC4zMCknLCAxLjIyKTtcbiAgfSBlbHNlIGlmICh3b3JsZElkID09PSAndXJhbnVzJykge1xuICAgIGRyYXdIYWxvKGN0eCwgcmFkaXVzLCAncmdiYSgxMjYsIDIyNCwgMjM2LCAwLjI4KScsIDEuMik7XG4gIH0gZWxzZSBpZiAod29ybGRJZCA9PT0gJ2VuY2VsYWR1cycpIHtcbiAgICBkcmF3RW5jZWxhZHVzUGx1bWVzKGN0eCwgcmFkaXVzKTtcbiAgfSBlbHNlIGlmICh3b3JsZElkID09PSAnaW8nKSB7XG4gICAgZHJhd0lvUGx1bWUoY3R4LCByYWRpdXMpO1xuICB9XG5cbiAgLy8gUGxhbmV0IC8gbW9vbiBzcGhlcmUgY2xpcHBlZCBib2R5XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygwLCAwLCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmNsaXAoKTtcblxuICBzd2l0Y2ggKHdvcmxkSWQpIHtcbiAgICBjYXNlICdtZXJjdXJ5JzpcbiAgICAgIGRyYXdNZXJjdXJ5KGN0eCwgcmFkaXVzKTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3ZlbnVzJzpcbiAgICAgIGRyYXdWZW51cyhjdHgsIHJhZGl1cyk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdlYXJ0aCc6XG4gICAgICBkcmF3RWFydGgoY3R4LCByYWRpdXMpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnbWFycyc6XG4gICAgICBkcmF3TWFycyhjdHgsIHJhZGl1cyk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdqdXBpdGVyJzpcbiAgICAgIGRyYXdKdXBpdGVyKGN0eCwgcmFkaXVzKTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3NhdHVybic6XG4gICAgICBkcmF3U2F0dXJuQm9keShjdHgsIHJhZGl1cyk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICd1cmFudXMnOlxuICAgICAgZHJhd1VyYW51c0JvZHkoY3R4LCByYWRpdXMpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnbmVwdHVuZSc6XG4gICAgICBkcmF3TmVwdHVuZShjdHgsIHJhZGl1cyk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdsdW5hJzpcbiAgICAgIGRyYXdMdW5hKGN0eCwgcmFkaXVzKTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2lvJzpcbiAgICAgIGRyYXdJbyhjdHgsIHJhZGl1cyk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdldXJvcGEnOlxuICAgICAgZHJhd0V1cm9wYShjdHgsIHJhZGl1cyk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdnYW55bWVkZSc6XG4gICAgICBkcmF3R2FueW1lZGUoY3R4LCByYWRpdXMpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnY2FsbGlzdG8nOlxuICAgICAgZHJhd0NhbGxpc3RvKGN0eCwgcmFkaXVzKTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3RpdGFuJzpcbiAgICAgIGRyYXdUaXRhbihjdHgsIHJhZGl1cyk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdlbmNlbGFkdXMnOlxuICAgICAgZHJhd0VuY2VsYWR1cyhjdHgsIHJhZGl1cyk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdtaXJhbmRhJzpcbiAgICAgIGRyYXdNaXJhbmRhKGN0eCwgcmFkaXVzKTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3RyaXRvbic6XG4gICAgICBkcmF3VHJpdG9uKGN0eCwgcmFkaXVzKTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2NoYXJvbic6XG4gICAgICBkcmF3Q2hhcm9uKGN0eCwgcmFkaXVzKTtcbiAgICAgIGJyZWFrO1xuICAgIGRlZmF1bHQ6XG4gICAgICBmaWxsU3BoZXJlR3JhZGllbnQoY3R4LCByYWRpdXMsICcjZDRhZjM3JywgJyM2YjU1MjAnKTtcbiAgfVxuXG4gIC8vIFNwaGVyaWNhbCBtdXNldW0tcG9zdGVyIGxpZ2h0aW5nICYgY3Jpc3AgdGVybWluYXRvciBzaGFkb3dcbiAgYXBwbHlUZXJtaW5hdG9yU2hhZGluZyhjdHgsIHJhZGl1cyk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gU3VidGxlIGJyYXNzIHJpbSBhY2NlbnRcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKDAsIDAsIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDUsIDIzOCwgMjIwLCAwLjIyKSc7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLCByYWRpdXMgKiAwLjAzKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEZyb250IHJpbmdzIChpbiBmcm9udCBvZiBwbGFuZXQgYm9keSlcbiAgaWYgKHdvcmxkSWQgPT09ICdzYXR1cm4nKSB7XG4gICAgZHJhd1NhdHVyblJpbmdzKGN0eCwgcmFkaXVzLCBmYWxzZSk7XG4gIH0gZWxzZSBpZiAod29ybGRJZCA9PT0gJ3VyYW51cycpIHtcbiAgICBkcmF3VXJhbnVzUmluZ3MoY3R4LCByYWRpdXMsIGZhbHNlKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdIYWxvKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIHNjYWxlOiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCByICogMC44OCwgMCwgMCwgciAqIHNjYWxlKTtcbiAgZy5hZGRDb2xvclN0b3AoMCwgY29sb3IpO1xuICBnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICBjdHguZmlsbFN0eWxlID0gZztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKDAsIDAsIHIgKiBzY2FsZSwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xufVxuXG5mdW5jdGlvbiBmaWxsU3BoZXJlR3JhZGllbnQoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICByOiBudW1iZXIsXG4gIGxpZ2h0Q29sb3I6IHN0cmluZyxcbiAgbWlkQ29sb3I6IHN0cmluZyxcbiAgZGFya0NvbG9yPzogc3RyaW5nXG4pOiB2b2lkIHtcbiAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgtciAqIDAuMzUsIC1yICogMC4zNSwgciAqIDAuMDgsIDAsIDAsIHIgKiAxLjE1KTtcbiAgZy5hZGRDb2xvclN0b3AoMCwgbGlnaHRDb2xvcik7XG4gIGcuYWRkQ29sb3JTdG9wKDAuNjUsIG1pZENvbG9yKTtcbiAgZy5hZGRDb2xvclN0b3AoMSwgZGFya0NvbG9yID8/IG1pZENvbG9yKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gIGN0eC5maWxsUmVjdCgtciwgLXIsIHIgKiAyLCByICogMik7XG59XG5cbmZ1bmN0aW9uIGFwcGx5VGVybWluYXRvclNoYWRpbmcoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHI6IG51bWJlcik6IHZvaWQge1xuICAvLyBXYXJtIHN1bmxpdCB0b3AtbGVmdCBzcGVjdWxhciBsaWZ0XG4gIGNvbnN0IGhpZ2hsaWdodCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgtciAqIDAuMzgsIC1yICogMC4zOCwgciAqIDAuMDUsIC1yICogMC4yNSwgLXIgKiAwLjI1LCByICogMC45KTtcbiAgaGlnaGxpZ2h0LmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1MiwgMjQwLCAwLjI0KScpO1xuICBoaWdobGlnaHQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjUyLCAyNDAsIDApJyk7XG4gIGN0eC5maWxsU3R5bGUgPSBoaWdobGlnaHQ7XG4gIGN0eC5maWxsUmVjdCgtciwgLXIsIHIgKiAyLCByICogMik7XG5cbiAgLy8gRGVlcCBjcmVzY2VudCBzaGFkb3cgb24gYm90dG9tLXJpZ2h0XG4gIGNvbnN0IHNoYWRvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgtciAqIDAuMzIsIC1yICogMC4zMiwgciAqIDAuNDUsIHIgKiAwLjE1LCByICogMC4xNSwgciAqIDEuMjUpO1xuICBzaGFkb3cuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDYsIDEwLCAyMiwgMCknKTtcbiAgc2hhZG93LmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDYsIDEwLCAyMiwgMC4yMiknKTtcbiAgc2hhZG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSg2LCAxMCwgMjIsIDAuNjgpJyk7XG4gIGN0eC5maWxsU3R5bGUgPSBzaGFkb3c7XG4gIGN0eC5maWxsUmVjdCgtciwgLXIsIHIgKiAyLCByICogMik7XG59XG5cbmZ1bmN0aW9uIGRyYXdDcmF0ZXIoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHg6IG51bWJlciwgeTogbnVtYmVyLCBjcjogbnVtYmVyLCBmaWxsOiBzdHJpbmcsIHJpbTogc3RyaW5nKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyh4LCB5LCBjciwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbFN0eWxlID0gZmlsbDtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gcmltO1xuICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMC44LCBjciAqIDAuMTYpO1xuICBjdHguc3Ryb2tlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdNZXJjdXJ5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyNjN2MyYjgnLCAnIzhkODc3ZScsICcjNTg1MzRkJyk7XG4gIC8vIENhbG9yaXMgYmFzaW4gJiBjcmF0ZXJlZCBoaWdobGFuZHNcbiAgZHJhd0NyYXRlcihjdHgsIC1yICogMC4yNCwgLXIgKiAwLjEyLCByICogMC4yNiwgJ3JnYmEoOTIsODYsNzgsMC41NSknLCAncmdiYSgyMjUsMjE4LDIwNSwwLjQ1KScpO1xuICBkcmF3Q3JhdGVyKGN0eCwgciAqIDAuMzIsIHIgKiAwLjIyLCByICogMC4xOCwgJ3JnYmEoNzAsNjYsNjAsMC41NSknLCAncmdiYSgyMTAsMjA0LDE5NCwwLjM1KScpO1xuICBkcmF3Q3JhdGVyKGN0eCwgciAqIDAuMTgsIC1yICogMC4zOCwgciAqIDAuMTMsICdyZ2JhKDg0LDc4LDcwLDAuNSknLCAncmdiYSgyMjAsMjE1LDIwNSwwLjM1KScpO1xuICBkcmF3Q3JhdGVyKGN0eCwgLXIgKiAwLjQsIHIgKiAwLjM1LCByICogMC4xNSwgJ3JnYmEoNjgsNjQsNTgsMC41NSknLCAncmdiYSgxOTUsMTkwLDE4MCwwLjMpJyk7XG4gIGRyYXdDcmF0ZXIoY3R4LCAtciAqIDAuMDUsIHIgKiAwLjE4LCByICogMC4wOSwgJ3JnYmEoNzUsNzAsNjQsMC41NSknLCAncmdiYSgyMjUsMjIwLDIxMCwwLjQpJyk7XG59XG5cbmZ1bmN0aW9uIGRyYXdWZW51cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyKTogdm9pZCB7XG4gIGZpbGxTcGhlcmVHcmFkaWVudChjdHgsIHIsICcjZjVkY2E0JywgJyNkOWE5NTknLCAnIzljNmMyYycpO1xuICAvLyBTd2lybGluZyBzdWxmdXJpYyBhY2lkIGNsb3VkIGNoZXZyb25zXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjQwLCAyMDAsIDAuMzUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IHIgKiAwLjE0O1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gIGZvciAobGV0IGkgPSAtMjsgaSA8PSAyOyBpKyspIHtcbiAgICBjb25zdCB5ID0gaSAqIHIgKiAwLjM0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC1yICogMS4xLCB5IC0gciAqIDAuMDgpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKC1yICogMC4zLCB5ICsgciAqIDAuMTgsIHIgKiAwLjMsIHkgLSByICogMC4xOCwgciAqIDEuMSwgeSArIHIgKiAwLjA4KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTY4LCAxMTIsIDQyLCAwLjI4KSc7XG4gIGN0eC5saW5lV2lkdGggPSByICogMC4wOTtcbiAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgIGNvbnN0IHkgPSBpICogciAqIDAuNDQgKyByICogMC4xNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtciAqIDEuMSwgeSArIHIgKiAwLjEpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKC1yICogMC4yLCB5IC0gciAqIDAuMTYsIHIgKiAwLjQsIHkgKyByICogMC4xNiwgciAqIDEuMSwgeSAtIHIgKiAwLjA2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0VhcnRoKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyM0ZGIyZjAnLCAnIzFkNjZiOCcsICcjMGQzMTY2Jyk7XG4gIC8vIFN0eWxpemVkIGNvbnRpbmVudHNcbiAgY3R4LmZpbGxTdHlsZSA9ICcjNGU5ZTY4JztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZSgtciAqIDAuMzIsIC1yICogMC4xOCwgciAqIDAuMzIsIHIgKiAwLjI0LCAtMC4zLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzZlYjA2Yic7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoLXIgKiAwLjEyLCByICogMC4yNCwgciAqIDAuMiwgciAqIDAuMjgsIDAuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOGZhODVlJztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZShyICogMC40MiwgLXIgKiAwLjEsIHIgKiAwLjI4LCByICogMC4zNCwgMC4yLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG4gIC8vIFBvbGFyIGljZSBjYXBzXG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDQsIDI1MCwgMjU1LCAwLjg4KSc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoMCwgLXIgKiAwLjkyLCByICogMC40OCwgciAqIDAuMTYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZSgwLCByICogMC45NCwgciAqIDAuNDIsIHIgKiAwLjE0LCAwLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG4gIC8vIFN3aXJsaW5nIHdoaXRlIGNsb3VkIHdpc3BzXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNTUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IHIgKiAwLjA5O1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtciAqIDAuNzUsIC1yICogMC40KTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oLXIgKiAwLjEsIC1yICogMC41NSwgciAqIDAuNTUsIC1yICogMC4yOCk7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC1yICogMC41NSwgciAqIDAuMTIpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbyhyICogMC4xLCByICogMC4yOCwgciAqIDAuNzgsIHIgKiAwLjA1KTtcbiAgY3R4LnN0cm9rZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3TWFycyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyKTogdm9pZCB7XG4gIGZpbGxTcGhlcmVHcmFkaWVudChjdHgsIHIsICcjZTg4YjYxJywgJyNjNDU2MzMnLCAnIzdkMmYxOCcpO1xuICAvLyBEYXJrIGJhc2FsdCBTeXJ0aXMgTWFqb3IgcmVnaW9uXG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSg5OCwgMzgsIDIyLCAwLjQyKSc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UociAqIDAuMjYsIC1yICogMC4xLCByICogMC4zMiwgciAqIDAuMjIsIDAuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICAvLyBWYWxsZXMgTWFyaW5lcmlzIGNhbnlvbiBzY2FyXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcyLCAyMiwgMTIsIDAuNzIpJztcbiAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEuNCwgciAqIDAuMDY1KTtcbiAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLXIgKiAwLjQ4LCByICogMC4wNik7XG4gIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC1yICogMC4wNSwgciAqIDAuMTYsIHIgKiAwLjM0LCByICogMC4wOCk7XG4gIGN0eC5zdHJva2UoKTtcbiAgLy8gT2x5bXB1cyBNb25zIHN1YnRsZSBjYWxkZXJhXG4gIGRyYXdDcmF0ZXIoY3R4LCAtciAqIDAuNDIsIC1yICogMC4yOCwgciAqIDAuMTIsICdyZ2JhKDIzMiwxNDAsOTUsMC41NSknLCAncmdiYSgxMzAsNTIsMjgsMC40NSknKTtcbiAgLy8gTm9ydGggcG9sYXIgaWNlIGNhcFxuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ4LCAyNDQsIDI0MCwgMC44NSknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKDAsIC1yICogMC45MiwgciAqIDAuMzYsIHIgKiAwLjEzLCAwLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdKdXBpdGVyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyNmMmRmYzQnLCAnI2NmYTA2ZScsICcjOGM1YzM4Jyk7XG4gIGNvbnN0IGJhbmRzOiBBcnJheTxbbnVtYmVyLCBudW1iZXIsIHN0cmluZ10+ID0gW1xuICAgIFstMC43NCwgMC4xNiwgJyM5Yzc4NWMnXSxcbiAgICBbLTAuNDgsIDAuMiwgJyNlOGQyYjAnXSxcbiAgICBbLTAuMjQsIDAuMTcsICcjYmE2ZDQyJ10sXG4gICAgWy0wLjAyLCAwLjIyLCAnI2YwZGVjMiddLFxuICAgIFswLjI0LCAwLjE5LCAnI2I1NjEzYiddLFxuICAgIFswLjUsIDAuMTgsICcjZGVjMjliJ10sXG4gICAgWzAuNzQsIDAuMTgsICcjOGE2ODRmJ10sXG4gIF07XG4gIGZvciAoY29uc3QgW3lGcmFjLCBoRnJhYywgY29sb3JdIG9mIGJhbmRzKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5maWxsUmVjdCgtciwgeUZyYWMgKiByIC0gKGhGcmFjICogcikgLyAyLCByICogMiwgaEZyYWMgKiByKTtcbiAgfVxuICAvLyBHcmVhdCBSZWQgU3BvdFxuICBjdHguc2F2ZSgpO1xuICBjdHgudHJhbnNsYXRlKHIgKiAwLjI0LCByICogMC4yNik7XG4gIGN0eC5maWxsU3R5bGUgPSAnI2M4NGIzMSc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoMCwgMCwgciAqIDAuMjQsIHIgKiAwLjE0LCAtMC4wOCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2YyYzA5NCc7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLCByICogMC4wMzUpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdTYXR1cm5Cb2R5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyNmN2U2YmUnLCAnI2Q2YjY3YycsICcjOTY3NjQyJyk7XG4gIGNvbnN0IGJhbmRzOiBBcnJheTxbbnVtYmVyLCBudW1iZXIsIHN0cmluZ10+ID0gW1xuICAgIFstMC41NSwgMC4xOCwgJ3JnYmEoMTc2LCAxNDYsIDk0LCAwLjQyKSddLFxuICAgIFstMC4xOCwgMC4xNiwgJ3JnYmEoMjQ4LCAyMzIsIDE5MiwgMC40NSknXSxcbiAgICBbMC4xNCwgMC4yLCAncmdiYSgxODYsIDE1MCwgOTIsIDAuNDIpJ10sXG4gICAgWzAuNTIsIDAuMTgsICdyZ2JhKDE0OCwgMTIwLCA3NCwgMC40NSknXSxcbiAgXTtcbiAgZm9yIChjb25zdCBbeUZyYWMsIGhGcmFjLCBjb2xvcl0gb2YgYmFuZHMpIHtcbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LmZpbGxSZWN0KC1yLCB5RnJhYyAqIHIgLSAoaEZyYWMgKiByKSAvIDIsIHIgKiAyLCBoRnJhYyAqIHIpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGRyYXdTYXR1cm5SaW5ncyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyLCBiYWNrSGFsZjogYm9vbGVhbik6IHZvaWQge1xuICBjdHguc2F2ZSgpO1xuICBjdHgucm90YXRlKC0wLjM0KTtcbiAgY29uc3Qgc3RhcnRBbmdsZSA9IGJhY2tIYWxmID8gTWF0aC5QSSA6IDA7XG4gIGNvbnN0IGVuZEFuZ2xlID0gYmFja0hhbGYgPyBNYXRoLlBJICogMiA6IE1hdGguUEk7XG5cbiAgY29uc3QgcmluZ3M6IEFycmF5PFtudW1iZXIsIG51bWJlciwgc3RyaW5nXT4gPSBbXG4gICAgWzIuMTgsIDAuMTgsICdyZ2JhKDIyNiwgMjA2LCAxNjUsIDAuNzIpJ10sXG4gICAgWzEuOTIsIDAuMDgsICdyZ2JhKDE4LCAyMiwgMzYsIDAuNTUpJ10sIC8vIENhc3NpbmkgRGl2aXNpb25cbiAgICBbMS42OCwgMC4yNiwgJ3JnYmEoMjQ0LCAyMjYsIDE4NCwgMC44NiknXSxcbiAgICBbMS4zNiwgMC4xMiwgJ3JnYmEoMTg0LCAxNjIsIDEyNCwgMC40OCknXSxcbiAgXTtcblxuICBmb3IgKGNvbnN0IFtyeE11bHQsIGx3TXVsdCwgY29sb3JdIG9mIHJpbmdzKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKDAsIDAsIHIgKiByeE11bHQsIHIgKiByeE11bHQgKiAwLjM0LCAwLCBzdGFydEFuZ2xlLCBlbmRBbmdsZSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEuMiwgciAqIGx3TXVsdCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdVcmFudXNCb2R5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyNiNWYwZjUnLCAnIzZlYzdkNCcsICcjMzc3YzhmJyk7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMjAsIDI1MCwgMjU1LCAwLjE4KSc7XG4gIGN0eC5maWxsUmVjdCgtciwgLXIgKiAwLjIsIHIgKiAyLCByICogMC4zNik7XG59XG5cbmZ1bmN0aW9uIGRyYXdVcmFudXNSaW5ncyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyLCBiYWNrSGFsZjogYm9vbGVhbik6IHZvaWQge1xuICBjdHguc2F2ZSgpO1xuICBjdHgucm90YXRlKDEuMzYpOyAvLyBTdGVlcGx5IHRpbHRlZCB+OThcdTAwQjAgdmVydGljYWwgcmluZ3MhXG4gIGNvbnN0IHN0YXJ0QW5nbGUgPSBiYWNrSGFsZiA/IE1hdGguUEkgOiAwO1xuICBjb25zdCBlbmRBbmdsZSA9IGJhY2tIYWxmID8gTWF0aC5QSSAqIDIgOiBNYXRoLlBJO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKDAsIDAsIHIgKiAxLjc4LCByICogMC41NCwgMCwgc3RhcnRBbmdsZSwgZW5kQW5nbGUpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxOTAsIDIzMiwgMjQwLCAwLjUyKSc7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLCByICogMC4wNyk7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZSgwLCAwLCByICogMS41NCwgciAqIDAuNDYsIDAsIHN0YXJ0QW5nbGUsIGVuZEFuZ2xlKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAyMDAsIDIxNCwgMC4zNSknO1xuICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMC44LCByICogMC4wNDUpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdOZXB0dW5lKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyM2YTliZmYnLCAnIzMzNjJkNicsICcjMTYyZDdhJyk7XG4gIC8vIEdyZWF0IERhcmsgU3BvdFxuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTYsIDMyLCA5MiwgMC42NSknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKC1yICogMC4xOCwgciAqIDAuMTQsIHIgKiAwLjI0LCByICogMC4xNCwgMC4wOCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICAvLyBTdXBlcnNvbmljIHdoaXRlIG1ldGhhbmUgY2lycnVzIHN0cmVha3NcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI0LCAyNDIsIDI1NSwgMC42MiknO1xuICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMSwgciAqIDAuMDU1KTtcbiAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLXIgKiAwLjU1LCAtciAqIDAuMjgpO1xuICBjdHgubGluZVRvKHIgKiAwLjMyLCAtciAqIDAuMjIpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtciAqIDAuMSwgciAqIDAuMzQpO1xuICBjdHgubGluZVRvKHIgKiAwLjY0LCByICogMC4zKTtcbiAgY3R4LnN0cm9rZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3THVuYShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyKTogdm9pZCB7XG4gIGZpbGxTcGhlcmVHcmFkaWVudChjdHgsIHIsICcjZTJlNWVhJywgJyNiMmI3YzAnLCAnIzZkNzM3ZScpO1xuICAvLyBEYXJrIGJhc2FsdGljIG1hcmlhXG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSg5MiwgOTcsIDEwOCwgMC41NSknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKC1yICogMC4yMiwgLXIgKiAwLjE4LCByICogMC4zMiwgciAqIDAuMjYsIC0wLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZShyICogMC4yNiwgLXIgKiAwLjA2LCByICogMC4yNCwgciAqIDAuMjIsIDAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKC1yICogMC4wOCwgciAqIDAuMTYsIHIgKiAwLjIyLCByICogMC4xNiwgMC4xLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG4gIC8vIFR5Y2hvIGNyYXRlciAmIGJyaWdodCBlamVjdGEgcmF5c1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDQsIDI0NywgMjUyLCAwLjQ1KSc7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgwLjgsIHIgKiAwLjAzKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICBjb25zdCBhID0gKGkgLyA2KSAqIE1hdGguUEkgKiAyICsgMC4zO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHIgKiAwLjA4LCByICogMC41Nik7XG4gICAgY3R4LmxpbmVUbyhyICogMC4wOCArIE1hdGguY29zKGEpICogciAqIDAuNDIsIHIgKiAwLjU2ICsgTWF0aC5zaW4oYSkgKiByICogMC40Mik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG4gIGRyYXdDcmF0ZXIoY3R4LCByICogMC4wOCwgciAqIDAuNTYsIHIgKiAwLjEsICdyZ2JhKDEzMCwxMzYsMTQ2LDAuNyknLCAncmdiYSgyNDUsMjQ4LDI1NSwwLjcpJyk7XG59XG5cbmZ1bmN0aW9uIGRyYXdJbyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyKTogdm9pZCB7XG4gIGZpbGxTcGhlcmVHcmFkaWVudChjdHgsIHIsICcjZjVlMDZiJywgJyNkOWE4MzgnLCAnIzk5NWMxYycpO1xuICAvLyBNb3R0bGVkIHN1bGZ1ciAmIGxhdmEgY2FsZGVyYXNcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIxNCwgOTYsIDM2LCAwLjUyKSc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoLXIgKiAwLjI1LCByICogMC4xNSwgciAqIDAuMjgsIHIgKiAwLjIsIDAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ4LCAyNDIsIDE4NCwgMC41NSknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKHIgKiAwLjI4LCAtciAqIDAuMjQsIHIgKiAwLjIyLCByICogMC4xNiwgLTAuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICAvLyBEYXJrIHZvbGNhbmljIHBhdGVyYSB2ZW50c1xuICBjb25zdCB2ZW50czogQXJyYXk8W251bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICBbLTAuMTgsIC0wLjIyLCAwLjA4XSxcbiAgICBbMC4yNCwgMC4xOCwgMC4xXSxcbiAgICBbLTAuMzYsIDAuMzIsIDAuMDddLFxuICAgIFswLjA1LCAtMC4wMiwgMC4wNl0sXG4gIF07XG4gIGZvciAoY29uc3QgW3Z4LCB2eSwgdnJdIG9mIHZlbnRzKSB7XG4gICAgZHJhd0NyYXRlcihjdHgsIHZ4ICogciwgdnkgKiByLCB2ciAqIHIsICcjMmExODEwJywgJyNlNjY0MjQnKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3SW9QbHVtZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyKTogdm9pZCB7XG4gIC8vIEljb25pYyBibHVlLWdvbGQgdm9sY2FuaWMgdW1icmVsbGEgcGx1bWUgcmlzaW5nIG9mZiB0aGUgdXBwZXItcmlnaHQgbGltYlxuICBjb25zdCBnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHIgKiAwLjg1LCAtciAqIDAuNTUsIHIgKiAwLjA1LCByICogMC45MiwgLXIgKiAwLjYyLCByICogMC40Mik7XG4gIGcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjI0LCAxMzAsIDAuNzUpJyk7XG4gIGcuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoMTI4LCAxOTgsIDI1NSwgMC40MiknKTtcbiAgZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTI4LCAxOTgsIDI1NSwgMCknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhyICogMC45MiwgLXIgKiAwLjYyLCByICogMC40MiwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xufVxuXG5mdW5jdGlvbiBkcmF3RXVyb3BhKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyNmNWY4ZmMnLCAnI2NmZGNlOCcsICcjOGRhNGJhJyk7XG4gIC8vIFJlZGRpc2gtYnJvd24gdGVjdG9uaWMgbGluZWFlIGNyaXNzY3Jvc3NpbmcgdGhlIGljZSBzaGVsbFxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjgsIDkyLCA2MiwgMC42MiknO1xuICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMSwgciAqIDAuMDQyKTtcbiAgY29uc3QgYXJjczogQXJyYXk8W251bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICBbLTAuOTUsIC0wLjI1LCAwLjAsIDAuMSwgMC45NSwgLTAuMzVdLFxuICAgIFstMC44NSwgMC40NSwgLTAuMSwgLTAuMDUsIDAuOSwgMC4yNV0sXG4gICAgWy0wLjQ1LCAtMC45NSwgMC4xNSwgMC4wLCAwLjM1LCAwLjk1XSxcbiAgICBbLTAuNzUsIC0wLjY1LCAwLjA1LCAwLjI1LCAwLjc4LCAwLjY1XSxcbiAgICBbMC41NSwgLTAuODgsIC0wLjE1LCAwLjEsIC0wLjQ1LCAwLjkyXSxcbiAgXTtcbiAgZm9yIChjb25zdCBbeDEsIHkxLCBjeDEsIGN5MSwgeDIsIHkyXSBvZiBhcmNzKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeDEgKiByLCB5MSAqIHIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4MSAqIHIsIGN5MSAqIHIsIHgyICogciwgeTIgKiByKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0dhbnltZWRlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyNkOWQyYzUnLCAnIzllOTU4NicsICcjNWU1NjRiJyk7XG4gIC8vIEdhbGlsZW8gUmVnaW8gZGFyayBhbmNpZW50IHJlZ2lvblxuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNzIsIDYyLCA1MiwgMC42NSknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKC1yICogMC4yOCwgLXIgKiAwLjI2LCByICogMC40NCwgciAqIDAuMzYsIC0wLjI1LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG4gIC8vIEJyaWdodCBncm9vdmVkIHRlY3RvbmljIHN1bGNpXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzNSwgMjI4LCAyMTQsIDAuNTUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEsIHIgKiAwLjA1NSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtciAqIDAuNywgciAqIDAuNDIpO1xuICBjdHgucXVhZHJhdGljQ3VydmVUbyhyICogMC4xLCByICogMC4xMiwgciAqIDAuOCwgLXIgKiAwLjIyKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLXIgKiAwLjQsIHIgKiAwLjcyKTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8ociAqIDAuMjUsIHIgKiAwLjM1LCByICogMC44NSwgciAqIDAuMTIpO1xuICBjdHguc3Ryb2tlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdDYWxsaXN0byhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyKTogdm9pZCB7XG4gIGZpbGxTcGhlcmVHcmFkaWVudChjdHgsIHIsICcjOWU5MTgwJywgJyM2MzU5NGQnLCAnIzM2MzAyOScpO1xuICAvLyBWYWxoYWxsYSBtdWx0aS1yaW5nIGltcGFjdCBiYXNpblxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMTgsIDIxMiwgMjAwLCAwLjQ1KSc7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgwLjksIHIgKiAwLjAzKTtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPD0gMzsgaSsrKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoLXIgKiAwLjIyLCAtciAqIDAuMTQsIHIgKiAwLjEyICogaSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuICAvLyBTcGFya2xpbmcgd2hpdGUgaWN5IGNyYXRlciBzcGVja3NcbiAgY29uc3Qgc3BlY2tzOiBBcnJheTxbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgIFswLjMyLCAtMC4zNCwgMC4wNTVdLFxuICAgIFswLjQ1LCAwLjEyLCAwLjA0NV0sXG4gICAgWy0wLjEyLCAwLjQ0LCAwLjA1XSxcbiAgICBbMC4xOCwgMC41NCwgMC4wNF0sXG4gICAgWy0wLjUyLCAwLjI2LCAwLjA0NV0sXG4gICAgWzAuMDgsIC0wLjU4LCAwLjA0XSxcbiAgICBbLTAuNDQsIC0wLjQ4LCAwLjAzNV0sXG4gICAgWzAuNTgsIC0wLjA4LCAwLjAzNV0sXG4gIF07XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDIsIDI0MCwgMjM0LCAwLjg1KSc7XG4gIGZvciAoY29uc3QgW3N4LCBzeSwgc3JdIG9mIHNwZWNrcykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN4ICogciwgc3kgKiByLCBzciAqIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGRyYXdUaXRhbihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyKTogdm9pZCB7XG4gIGZpbGxTcGhlcmVHcmFkaWVudChjdHgsIHIsICcjZjViYTY0JywgJyNjZjg2MzAnLCAnIzdhNDQxMicpO1xuICAvLyBTdWJ0bGUgbm9ydGgtcG9sYXIgcGhvdG9jaGVtaWNhbCBoYXplIGhvb2RcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzMCwgODgsIDM4LCAwLjMyKSc7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoMCwgLXIgKiAwLjc4LCByICogMC42MiwgciAqIDAuMjQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0VuY2VsYWR1cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcjogbnVtYmVyKTogdm9pZCB7XG4gIGZpbGxTcGhlcmVHcmFkaWVudChjdHgsIHIsICcjZmZmZmZmJywgJyNkZmYwZmEnLCAnIzllYmJkMScpO1xuICAvLyBCbHVlIFwidGlnZXIgc3RyaXBlXCIgZmlzc3VyZXMgYXQgdGhlIHNvdXRoIHBvbGVcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNjYsIDE1OCwgMjE0LCAwLjc4KSc7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLjEsIHIgKiAwLjA1NSk7XG4gIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKChpICogMC4yMiAtIDAuMTgpICogciwgciAqIDAuNjIpO1xuICAgIGN0eC5saW5lVG8oKGkgKiAwLjIyICsgMC4xOCkgKiByLCByICogMC44Nik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGRyYXdFbmNlbGFkdXNQbHVtZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHI6IG51bWJlcik6IHZvaWQge1xuICAvLyBHbG93aW5nIHNvdXRoLXBvbGFyIGljZSBnZXlzZXIgamV0cyBzaG9vdGluZyBiZWxvdyB0aGUgbGltYiFcbiAgY3R4LnNhdmUoKTtcbiAgY29uc3QgZyA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCByICogMC44NSwgMCwgciAqIDEuNjIpO1xuICBnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNzYsIDIzNiwgMjU1LCAwLjg1KScpO1xuICBnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNzYsIDIzNiwgMjU1LCAwKScpO1xuICBjdHguZmlsbFN0eWxlID0gZztcbiAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGkgKiByICogMC4xNiwgciAqIDAuODgpO1xuICAgIGN0eC5saW5lVG8oaSAqIHIgKiAwLjMyIC0gciAqIDAuMDgsIHIgKiAxLjU2KTtcbiAgICBjdHgubGluZVRvKGkgKiByICogMC4zMiArIHIgKiAwLjA4LCByICogMS41Nik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd01pcmFuZGEoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHI6IG51bWJlcik6IHZvaWQge1xuICBmaWxsU3BoZXJlR3JhZGllbnQoY3R4LCByLCAnI2Q5ZTBlOCcsICcjOWVhOWI1JywgJyM1YjY1NzAnKTtcbiAgLy8gSWNvbmljIGJyaWdodCBDaGV2cm9uIGNvcm9uYVxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDQsIDI0OCwgMjUyLCAwLjgyKSc7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLjIsIHIgKiAwLjA3NSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtciAqIDAuMjQsIC1yICogMC4xKTtcbiAgY3R4LmxpbmVUbyhyICogMC4wNiwgLXIgKiAwLjM4KTtcbiAgY3R4LmxpbmVUbyhyICogMC4zNiwgLXIgKiAwLjA4KTtcbiAgY3R4LnN0cm9rZSgpO1xuICAvLyBWZXJvbmEgUnVwZXMgZGFyayBjbGlmZiBzaGFkb3dcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDIsIDQ4LCA1OCwgMC43MiknO1xuICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMS4yLCByICogMC4wNjUpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLXIgKiAwLjU2LCByICogMC4yNSk7XG4gIGN0eC5saW5lVG8ociAqIDAuNDUsIHIgKiAwLjQ4KTtcbiAgY3R4LnN0cm9rZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3VHJpdG9uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgZmlsbFNwaGVyZUdyYWRpZW50KGN0eCwgciwgJyNmMGQ4ZDInLCAnI2NmYTQ5YycsICcjODc1ZjVjJyk7XG4gIC8vIFRleHR1cmVkIGNhbnRhbG91cGUgdGVycmFpbiBkaW1wbGVzIG9uIHVwcGVyIGhhbGZcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTM4LCA5MiwgODYsIDAuNCknO1xuICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMC44LCByICogMC4wMzUpO1xuICBmb3IgKGxldCB4ID0gLTAuNDU7IHggPD0gMC40NTsgeCArPSAwLjMpIHtcbiAgICBmb3IgKGxldCB5ID0gLTAuNDU7IHkgPD0gMC4wOyB5ICs9IDAuMjYpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCAqIHIsIHkgKiByLCByICogMC4xMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuICAvLyBEYXJrIHdpbmRibG93biBuaXRyb2dlbiBnZXlzZXIgc3RyZWFrcyBvbiBzb3V0aGVybiBmcm9zdCBjYXBcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NCwgMjMyLCAyMjgsIDAuNTUpJztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZSgwLCByICogMC41NiwgciAqIDAuNzgsIHIgKiAwLjQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNjYsIDQ4LCA1MiwgMC42NSknO1xuICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMSwgciAqIDAuMDQ1KTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC1yICogMC4yNiwgciAqIDAuNTYpO1xuICBjdHgubGluZVRvKHIgKiAwLjAyLCByICogMC40Nik7XG4gIGN0eC5tb3ZlVG8ociAqIDAuMTQsIHIgKiAwLjYyKTtcbiAgY3R4LmxpbmVUbyhyICogMC40MiwgciAqIDAuNTIpO1xuICBjdHguc3Ryb2tlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdDaGFyb24oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHI6IG51bWJlcik6IHZvaWQge1xuICBmaWxsU3BoZXJlR3JhZGllbnQoY3R4LCByLCAnI2NmZDJkNicsICcjOTE5NjllJywgJyM1MjU2NWUnKTtcbiAgLy8gSWNvbmljIE1vcmRvciBNYWN1bGEgY3JpbXNvbi1icm93biB0aG9saW4gcG9sYXIgY2FwXG4gIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgLXIgKiAwLjg1LCByICogMC4wOCwgMCwgLXIgKiAwLjcyLCByICogMC42Mik7XG4gIGcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDEzOCwgNDYsIDM2LCAwLjkyKScpO1xuICBnLmFkZENvbG9yU3RvcCgwLjY1LCAncmdiYSgxNTYsIDY4LCA1MCwgMC42NSknKTtcbiAgZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTU2LCA2OCwgNTAsIDApJyk7XG4gIGN0eC5maWxsU3R5bGUgPSBnO1xuICBjdHguZmlsbFJlY3QoLXIsIC1yLCByICogMiwgciAqIDEuMSk7XG4gIC8vIFNlcmVuaXR5IENoYXNtYSBlcXVhdG9yaWFsIGNhbnlvblxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NCwgNTgsIDY2LCAwLjcyKSc7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLjIsIHIgKiAwLjA1NSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygtciAqIDAuNzgsIHIgKiAwLjE2KTtcbiAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMCwgciAqIDAuMjYsIHIgKiAwLjc4LCByICogMC4xKTtcbiAgY3R4LnN0cm9rZSgpO1xufVxuIiwgImltcG9ydCB7IFdPUkxEUywgV09STERTX0JZX0lEIH0gZnJvbSAnLi4vZGF0YS9zb2xhclN5c3RlbSc7XG5pbXBvcnQgdHlwZSB7IFdvcmxkRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGdldFBsYW5ldFNwcml0ZSB9IGZyb20gJy4vcGxhbmV0QXJ0aXN0JztcblxuZXhwb3J0IHR5cGUgT3JyZXJ5Wm9vbSA9ICdmdWxsJyB8ICdpbm5lcicgfCAnb3V0ZXInO1xuXG5pbnRlcmZhY2UgU3RhciB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTb2xhcldpbmRQYXJ0aWNsZSB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGRpc3Q6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFVubG9ja0J1cnN0IHtcbiAgd29ybGRJZDogc3RyaW5nO1xuICBhZ2U6IG51bWJlcjtcbiAgbWF4QWdlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBSZW5kZXJlZFdvcmxkSGl0IHtcbiAgd29ybGRJZDogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgaGl0UmFkaXVzOiBudW1iZXI7XG4gIHNvbHZlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIE9ycmVyeUNhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiYWNrZHJvcEltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWNrZHJvcExvYWRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc3BlZWRNdWx0ID0gMTtcbiAgcHJpdmF0ZSB6b29tTW9kZTogT3JyZXJ5Wm9vbSA9ICdmdWxsJztcbiAgcHJpdmF0ZSBpbnRlcmFjdGl2ZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc29sdmVkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgaG92ZXJlZFdvcmxkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZvY3VzZWRXb3JsZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHN0YXJzOiBTdGFyW10gPSBbXTtcbiAgcHJpdmF0ZSB3aW5kUGFydGljbGVzOiBTb2xhcldpbmRQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgYnVyc3RzOiBVbmxvY2tCdXJzdFtdID0gW107XG4gIHByaXZhdGUgaGl0VGFyZ2V0czogUmVuZGVyZWRXb3JsZEhpdFtdID0gW107XG5cbiAgcHJpdmF0ZSBvbldvcmxkQ2xpY2s6ICh3b3JsZElkOiBzdHJpbmcpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgb25Xb3JsZENsaWNrOiAod29ybGRJZDogc3RyaW5nKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLm9uV29ybGRDbGljayA9IG9uV29ybGRDbGljaztcblxuICAgIHRoaXMuYmFja2Ryb3BJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJhY2tkcm9wSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmFja2Ryb3BMb2FkZWQgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iYWNrZHJvcEltZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL2F0bGFzX3N0YXJmaWVsZC5wbmcnO1xuXG4gICAgdGhpcy5pbml0QW1iaWVudFBhcnRpY2xlcygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRBbWJpZW50UGFydGljbGVzKCk6IHZvaWQge1xuICAgIC8vIERldGVybWluaXN0aWMgcHNldWRvLXJhbmRvbSBzdGFycyBzbyB2aXN1YWwgZnJhbWVzIGFyZSBjbGVhbiAmIGNyaXNwXG4gICAgbGV0IHNlZWQgPSA0MjE5O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5NTsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiByYW5kKCksXG4gICAgICAgIHk6IHJhbmQoKSxcbiAgICAgICAgcjogMC42ICsgcmFuZCgpICogMS40LFxuICAgICAgICBwaGFzZTogcmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAwLjcgKyByYW5kKCkgKiAxLjQsXG4gICAgICB9KTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLndpbmRQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIGFuZ2xlOiByYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgZGlzdDogMC4wNCArIHJhbmQoKSAqIDAuNDQsXG4gICAgICAgIHNwZWVkOiAwLjA1NSArIHJhbmQoKSAqIDAuMDQ1LFxuICAgICAgICBhbHBoYTogMC4yNSArIHJhbmQoKSAqIDAuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChldikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmludGVyYWN0aXZlKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZFdvcmxkSWQgPSBudWxsO1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMucGlja1dvcmxkKGV2LmNsaWVudFgsIGV2LmNsaWVudFkpO1xuICAgICAgdGhpcy5ob3ZlcmVkV29ybGRJZCA9IGhpdD8ud29ybGRJZCA/PyBudWxsO1xuICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gaGl0ICYmIGhpdC5zb2x2ZWQgPyAncG9pbnRlcicgOiAnZGVmYXVsdCc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmludGVyYWN0aXZlKSByZXR1cm47XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnBpY2tXb3JsZChldi5jbGllbnRYLCBldi5jbGllbnRZKTtcbiAgICAgIGlmIChoaXQgJiYgaGl0LnNvbHZlZCkge1xuICAgICAgICB0aGlzLmZvY3VzZWRXb3JsZElkID0gaGl0LndvcmxkSWQ7XG4gICAgICAgIHRoaXMub25Xb3JsZENsaWNrKGhpdC53b3JsZElkKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7dGhpcy5oZWlnaHR9cHhgO1xuICB9XG5cbiAgc2V0U29sdmVkSWRzKGlkczogSXRlcmFibGU8c3RyaW5nPik6IHZvaWQge1xuICAgIHRoaXMuc29sdmVkSWRzID0gbmV3IFNldChpZHMpO1xuICB9XG5cbiAgc2V0SW50ZXJhY3RpdmUoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaW50ZXJhY3RpdmUgPSBlbmFibGVkO1xuICAgIGlmICghZW5hYmxlZCkge1xuICAgICAgdGhpcy5ob3ZlcmVkV29ybGRJZCA9IG51bGw7XG4gICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgfVxuICB9XG5cbiAgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgaXNQYXVzZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkO1xuICB9XG5cbiAgc2V0U3BlZWRNdWx0aXBsaWVyKG11bHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3BlZWRNdWx0ID0gbXVsdDtcbiAgfVxuXG4gIHNldFpvb21Nb2RlKHpvb206IE9ycmVyeVpvb20pOiB2b2lkIHtcbiAgICB0aGlzLnpvb21Nb2RlID0gem9vbTtcbiAgfVxuXG4gIHNldEZvY3VzZWRXb3JsZCh3b3JsZElkOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5mb2N1c2VkV29ybGRJZCA9IHdvcmxkSWQ7XG4gIH1cblxuICB0cmlnZ2VyV29ybGRVbmxvY2tCdXJzdCh3b3JsZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB3b3JsZCA9IFdPUkxEU19CWV9JRFt3b3JsZElkXTtcbiAgICB0aGlzLmJ1cnN0cy5wdXNoKHtcbiAgICAgIHdvcmxkSWQsXG4gICAgICBhZ2U6IDAsXG4gICAgICBtYXhBZ2U6IDEuMjUsXG4gICAgICBjb2xvcjogd29ybGQ/LmFjY2VudENvbG9yID8/ICcjZThjODZlJyxcbiAgICB9KTtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMSk7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zaW1UaW1lICs9IGNsYW1wZWQgKiB0aGlzLnNwZWVkTXVsdDtcbiAgICB9XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMud2luZFBhcnRpY2xlcykge1xuICAgICAgcC5kaXN0ICs9IGNsYW1wZWQgKiBwLnNwZWVkICogKHRoaXMucGF1c2VkID8gMC4yIDogMSk7XG4gICAgICBpZiAocC5kaXN0ID4gMC40OCkge1xuICAgICAgICBwLmRpc3QgPSAwLjA0O1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5idXJzdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYnVyc3RzW2ldLmFnZSArPSBjbGFtcGVkO1xuICAgICAgaWYgKHRoaXMuYnVyc3RzW2ldLmFnZSA+PSB0aGlzLmJ1cnN0c1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5idXJzdHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGlja1dvcmxkKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogUmVuZGVyZWRXb3JsZEhpdCB8IG51bGwge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGxldCBiZXN0OiBSZW5kZXJlZFdvcmxkSGl0IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMuaGl0VGFyZ2V0cykge1xuICAgICAgY29uc3QgZHggPSB4IC0gaC54O1xuICAgICAgY29uc3QgZHkgPSB5IC0gaC55O1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkIDw9IGguaGl0UmFkaXVzICYmIGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0ID0gaDtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgLy8gMS4gRGVlcCBjb3NtaWMgYmFja2dyb3VuZCArIGdlbmVyYXRlZCBzdGFyZmllbGQgYXRsYXMgcG9zdGVyXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDgwYzE4JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgaWYgKHRoaXMuYmFja2Ryb3BMb2FkZWQpIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5iYWNrZHJvcEltZy53aWR0aCAvIHRoaXMuYmFja2Ryb3BJbWcuaGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld1JhdGlvID0gdGhpcy53aWR0aCAvIHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGR3ID0gdGhpcy53aWR0aDtcbiAgICAgIGxldCBkaCA9IHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGR4ID0gMDtcbiAgICAgIGxldCBkeSA9IDA7XG4gICAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgICAgZGggPSB0aGlzLndpZHRoIC8gaW1nUmF0aW87XG4gICAgICAgIGR5ID0gKHRoaXMuaGVpZ2h0IC0gZGgpIC8gMjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGR3ID0gdGhpcy5oZWlnaHQgKiBpbWdSYXRpbztcbiAgICAgICAgZHggPSAodGhpcy53aWR0aCAtIGR3KSAvIDI7XG4gICAgICB9XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjU2O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJhY2tkcm9wSW1nLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSByYWRpYWwgdmlnbmV0dGUgZm9yIGNyaXNwIFVJICYgT3JyZXJ5IGNvbnRyYXN0XG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy53aWR0aCAvIDIsXG4gICAgICB0aGlzLmhlaWdodCAvIDIsXG4gICAgICBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjE4LFxuICAgICAgdGhpcy53aWR0aCAvIDIsXG4gICAgICB0aGlzLmhlaWdodCAvIDIsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjcyXG4gICAgKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDExLCAxNiwgMzIsIDAuMTUpJyk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1LCA4LCAxOCwgMC43MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBUd2lua2xpbmcgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgMC41NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiBzLnNwZWVkICsgcy5waGFzZSkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI0NSwgMjM4LCAyMjAsICR7YWxwaGEudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogdGhpcy53aWR0aCwgcy55ICogdGhpcy5oZWlnaHQsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgJiBzY2FsZSBvZiB0aGUgT3JyZXJ5IChmcmFtZWQgY2xlYW5seSBhYm92ZSB0aGUgYm90dG9tIGRvY2sgd2hlbiBpbnRlcmFjdGl2ZSlcbiAgICBjb25zdCBjeCA9IHRoaXMud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLmludGVyYWN0aXZlID8gdGhpcy5oZWlnaHQgKiAwLjQ3IDogdGhpcy5oZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIGNvbnN0IHpvb21TY2FsZSA9IHRoaXMuem9vbU1vZGUgPT09ICdpbm5lcicgPyAxLjg1IDogdGhpcy56b29tTW9kZSA9PT0gJ291dGVyJyA/IDEuMDggOiAxLjA7XG4gICAgY29uc3QgbWF4UmFkaXVzID0gbWluRGltICogKHRoaXMuaW50ZXJhY3RpdmUgPyAwLjM2NSA6IDAuNDQpICogem9vbVNjYWxlO1xuXG4gICAgLy8gMi4gU29sYXIgV2luZCBwYXJ0aWNsZSBzdHJlYW1zIHJhZGlhdGluZyBmcm9tIFN1biB0byBGcm9zdCBMaW5lXG4gICAgdGhpcy5kcmF3U29sYXJXaW5kKGN0eCwgY3gsIGN5LCBtYXhSYWRpdXMpO1xuXG4gICAgLy8gMy4gT3JiaXRhbCByaW5ncyAoOSB0cmFja3M6IDggcGxhbmV0cyArIEt1aXBlciBCZWx0KVxuICAgIGNvbnN0IHJpbmdSYWRpaSA9IHRoaXMuY29tcHV0ZVJpbmdSYWRpaShtYXhSYWRpdXMpO1xuICAgIHRoaXMuZHJhd09yYml0VHJhY2tzKGN0eCwgY3gsIGN5LCByaW5nUmFkaWksIG1heFJhZGl1cyk7XG5cbiAgICAvLyA0LiBGcm9zdCBMaW5lICYgSm92aWFuIFNoZXBoZXJkaW5nIGluZGljYXRvcnNcbiAgICB0aGlzLmRyYXdGcm9zdExpbmUoY3R4LCBjeCwgY3ksIChyaW5nUmFkaWlbNF0gKyByaW5nUmFkaWlbNV0pICogMC41KTtcblxuICAgIC8vIDUuIEdsb3dpbmcgU3VuIGF0IGNlbnRlclxuICAgIHRoaXMuZHJhd1N1bihjdHgsIGN4LCBjeSwgTWF0aC5tYXgoMTQsIG1heFJhZGl1cyAqIDAuMDU4KSk7XG5cbiAgICAvLyA2LiBDb21wdXRlIHBvc2l0aW9ucyAmIHJlbmRlciBwbGFuZXRzICsgbW9vbnNcbiAgICB0aGlzLmhpdFRhcmdldHMgPSBbXTtcbiAgICBjb25zdCBwbGFuZXRQb3NpdGlvbnMgPSBuZXcgTWFwPHN0cmluZywgeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyIH0+KCk7XG5cbiAgICBjb25zdCBwbGFuZXRzID0gV09STERTLmZpbHRlcigodykgPT4gdy5raW5kID09PSAncGxhbmV0JyB8fCB3LmlkID09PSAnY2hhcm9uJyk7XG4gICAgZm9yIChjb25zdCB3b3JsZCBvZiBwbGFuZXRzKSB7XG4gICAgICBjb25zdCBvcmJpdFIgPSByaW5nUmFkaWlbd29ybGQub3JiaXRSaW5nXSA/PyBtYXhSYWRpdXMgKiAwLjk7XG4gICAgICBjb25zdCBhbmdsZSA9IHdvcmxkLmluaXRpYWxBbmdsZSArIHRoaXMuc2ltVGltZSAqIHdvcmxkLm9yYml0U3BlZWQ7XG4gICAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiBvcmJpdFI7XG4gICAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbihhbmdsZSkgKiBvcmJpdFIgKiAwLjg4OyAvLyBTbGlnaHQgbXVzZXVtLXBvc3RlciBlbGxpcHRpY2FsIHRpbHRcbiAgICAgIGNvbnN0IHNvbHZlZCA9IHRoaXMuc29sdmVkSWRzLmhhcyh3b3JsZC5pZCk7XG4gICAgICBjb25zdCBkcmF3UiA9IE1hdGgubWF4KDcsIHdvcmxkLnZpc3VhbFJhZGl1cyAqIChtaW5EaW0gLyA3NDApICogKHRoaXMuem9vbU1vZGUgPT09ICdpbm5lcicgPyAxLjE1IDogMS4wKSk7XG4gICAgICBwbGFuZXRQb3NpdGlvbnMuc2V0KHdvcmxkLmlkLCB7IHgsIHksIHI6IGRyYXdSIH0pO1xuXG4gICAgICAvLyBKb3ZpYW4gc2hlcGhlcmRpbmcgc3VidGxlIGdyYXZpdGF0aW9uYWwgcmVzb25hbmNlIGFyY3MgYXJvdW5kIEp1cGl0ZXJcbiAgICAgIGlmICh3b3JsZC5pZCA9PT0gJ2p1cGl0ZXInICYmIHNvbHZlZCkge1xuICAgICAgICB0aGlzLmRyYXdKb3ZpYW5TaGVwaGVyZGluZyhjdHgsIHgsIHksIGRyYXdSKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5kcmF3T3JyZXJ5V29ybGQoY3R4LCB3b3JsZCwgeCwgeSwgZHJhd1IsIHNvbHZlZCk7XG4gICAgfVxuXG4gICAgLy8gNy4gUmVuZGVyIG1vb25zIG9yYml0aW5nIHRoZWlyIHBhcmVudCBwbGFuZXRzXG4gICAgY29uc3QgbW9vbnMgPSBXT1JMRFMuZmlsdGVyKCh3KSA9PiB3LmtpbmQgPT09ICdtb29uJyAmJiB3LnBhcmVudElkICYmIHcucGFyZW50SWQgIT09ICdrdWlwZXInKTtcbiAgICBmb3IgKGNvbnN0IG1vb24gb2YgbW9vbnMpIHtcbiAgICAgIGNvbnN0IHBhcmVudCA9IHBsYW5ldFBvc2l0aW9ucy5nZXQobW9vbi5wYXJlbnRJZCEpO1xuICAgICAgaWYgKCFwYXJlbnQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbW9vbk9yYml0UiA9IHBhcmVudC5yICsgMTAgKyBtb29uLm9yYml0UmluZyAqIChtaW5EaW0gPCA1MDAgPyA2LjUgOiA5LjUpO1xuICAgICAgY29uc3QgYW5nbGUgPSBtb29uLmluaXRpYWxBbmdsZSArIHRoaXMuc2ltVGltZSAqIG1vb24ub3JiaXRTcGVlZDtcbiAgICAgIGNvbnN0IHggPSBwYXJlbnQueCArIE1hdGguY29zKGFuZ2xlKSAqIG1vb25PcmJpdFI7XG4gICAgICBjb25zdCB5ID0gcGFyZW50LnkgKyBNYXRoLnNpbihhbmdsZSkgKiBtb29uT3JiaXRSICogMC44NjtcbiAgICAgIGNvbnN0IHNvbHZlZCA9IHRoaXMuc29sdmVkSWRzLmhhcyhtb29uLmlkKTtcbiAgICAgIGNvbnN0IGRyYXdSID0gTWF0aC5tYXgoNC41LCBtb29uLnZpc3VhbFJhZGl1cyAqIChtaW5EaW0gLyA3NjApKTtcblxuICAgICAgLy8gRGVsaWNhdGUgbW9vbiBvcmJpdCByaW5nIHdoZW4gaW50ZXJhY3RpdmUgb3Igc29sdmVkXG4gICAgICBpZiAodGhpcy5pbnRlcmFjdGl2ZSB8fCBzb2x2ZWQpIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZShwYXJlbnQueCwgcGFyZW50LnksIG1vb25PcmJpdFIsIG1vb25PcmJpdFIgKiAwLjg2LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IG1vb24ub3JiaXRTcGVlZCA8IDBcbiAgICAgICAgICA/ICdyZ2JhKDE5MiwgMTMyLCAyNTIsIDAuMjUpJyAvLyBSZXRyb2dyYWRlIFRyaXRvbiBoaWdobGlnaHRcbiAgICAgICAgICA6ICdyZ2JhKDIxMiwgMTc1LCA1NSwgMC4xNiknO1xuICAgICAgICBjdHguc2V0TGluZURhc2gobW9vbi5vcmJpdFNwZWVkIDwgMCA/IFszLCAzXSA6IFtdKTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDAuOTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmRyYXdPcnJlcnlXb3JsZChjdHgsIG1vb24sIHgsIHksIGRyYXdSLCBzb2x2ZWQpO1xuICAgIH1cblxuICAgIC8vIDguIEdvbGRlbiB1bmxvY2sgY2VsZWJyYXRpb24gYnVyc3RzIGFuY2hvcmVkIG9uIGVhY2ggb3JiaXRpbmcgd29ybGRcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idXJzdHMpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuaGl0VGFyZ2V0cy5maW5kKChoKSA9PiBoLndvcmxkSWQgPT09IGIud29ybGRJZCk7XG4gICAgICBpZiAoIXRhcmdldCkgY29udGludWU7XG4gICAgICBjb25zdCBwID0gYi5hZ2UgLyBiLm1heEFnZTtcbiAgICAgIGNvbnN0IHIgPSAxMCArIHAgKiA1NDtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBiLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gKDEgLSBwKSAqIDAuODU7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yICogKDEgLSBwKSArIDAuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModGFyZ2V0LngsIHRhcmdldC55LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVSaW5nUmFkaWkobWF4UjogbnVtYmVyKTogUmVjb3JkPG51bWJlciwgbnVtYmVyPiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIDE6IG1heFIgKiAwLjE1LCAvLyBNZXJjdXJ5XG4gICAgICAyOiBtYXhSICogMC4yMywgLy8gVmVudXNcbiAgICAgIDM6IG1heFIgKiAwLjMyLCAvLyBFYXJ0aFxuICAgICAgNDogbWF4UiAqIDAuNDEsIC8vIE1hcnNcbiAgICAgIC8vIEZyb3N0IExpbmUgYXQgfjAuNDhcbiAgICAgIDU6IG1heFIgKiAwLjU4LCAvLyBKdXBpdGVyXG4gICAgICA2OiBtYXhSICogMC43MiwgLy8gU2F0dXJuXG4gICAgICA3OiBtYXhSICogMC44MywgLy8gVXJhbnVzXG4gICAgICA4OiBtYXhSICogMC45MiwgLy8gTmVwdHVuZVxuICAgICAgOTogbWF4UiAqIDAuOTksIC8vIEt1aXBlciBCZWx0IChDaGFyb24pXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NvbGFyV2luZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY3g6IG51bWJlciwgY3k6IG51bWJlciwgbWF4UjogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy53aW5kUGFydGljbGVzKSB7XG4gICAgICBjb25zdCByMSA9IHAuZGlzdCAqIG1heFI7XG4gICAgICBjb25zdCByMiA9IChwLmRpc3QgKyAwLjAyNSkgKiBtYXhSO1xuICAgICAgY29uc3QgZmFkZSA9IE1hdGgubWF4KDAsIDEgLSBwLmRpc3QgLyAwLjQ4KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI0NSwgMTgyLCA5MiwgJHsocC5hbHBoYSAqIGZhZGUgKiAwLjY1KS50b0ZpeGVkKDIpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggKyBNYXRoLmNvcyhwLmFuZ2xlKSAqIHIxLCBjeSArIE1hdGguc2luKHAuYW5nbGUpICogcjEgKiAwLjg4KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhwLmFuZ2xlKSAqIHIyLCBjeSArIE1hdGguc2luKHAuYW5nbGUpICogcjIgKiAwLjg4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09yYml0VHJhY2tzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpaTogUmVjb3JkPG51bWJlciwgbnVtYmVyPixcbiAgICBfbWF4UjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gOTsgaSsrKSB7XG4gICAgICBjb25zdCByID0gcmFkaWlbaV07XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShjeCwgY3ksIHIsIHIgKiAwLjg4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBpZiAoaSA9PT0gOSkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNTUsIDEzMCwgMjMwLCAwLjIyKSc7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNl0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaSA8PSA0ID8gJ3JnYmEoMjEyLCAxNzUsIDU1LCAwLjIwKScgOiAncmdiYSgyMTIsIDE3NSwgNTUsIDAuMTYpJztcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIH1cbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnJvc3RMaW5lKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBmcm9zdFI6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgZnJvc3RSLCBmcm9zdFIgKiAwLjg4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoOTQsIDIwMSwgMjMwLCAwLjQyKSc7XG4gICAgY3R4LnNldExpbmVEYXNoKFs3LCA2XSk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBpZiAodGhpcy5pbnRlcmFjdGl2ZSAmJiBmcm9zdFIgPiA5MCkge1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzMCwgMjIyLCAyNDUsIDAuODgpJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnXHUyNzI2IEZST1NUIExJTkUgKElDRSBDT05ERU5TQVRJT04gWk9ORSkgXHUyNzI2JywgY3gsIGN5IC0gZnJvc3RSICogMC44OCAtIDgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Sm92aWFuU2hlcGhlcmRpbmcoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHg6IG51bWJlciwgeTogbnVtYmVyLCByOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi4yKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh4LCB5LCByICogMi40ICsgcHVsc2UgKiA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjE3LCAxNjAsIDkxLCAkeygwLjE0ICsgcHVsc2UgKiAwLjEyKS50b0ZpeGVkKDIpfSlgO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMywgNV0pO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdW4oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFdhcm0gY29yb25hIGdsb3dcbiAgICBjb25zdCBnbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgciAqIDAuNCwgY3gsIGN5LCByICogMy4xKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIyNCwgMTMwLCAwLjkyKScpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAuMzIsICdyZ2JhKDI0NSwgMTYwLCA2MiwgMC40NSknKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDIxMiwgMTEwLCA0MiwgMC4xMiknKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMTIsIDExMCwgNDIsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByICogMy4xLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFNvbGFyIGRpc2NcbiAgICBjb25zdCBkaXNjID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4IC0gciAqIDAuMjUsIGN5IC0gciAqIDAuMjUsIHIgKiAwLjEsIGN4LCBjeSwgcik7XG4gICAgZGlzYy5hZGRDb2xvclN0b3AoMCwgJyNmZmY3ZDYnKTtcbiAgICBkaXNjLmFkZENvbG9yU3RvcCgwLjY1LCAnI2Y1Yjg0MScpO1xuICAgIGRpc2MuYWRkQ29sb3JTdG9wKDEsICcjZDk3MjI0Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGRpc2M7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09ycmVyeVdvcmxkKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHdvcmxkOiBXb3JsZERhdGEsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgc29sdmVkOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZFdvcmxkSWQgPT09IHdvcmxkLmlkO1xuICAgIGNvbnN0IGlzRm9jdXNlZCA9IHRoaXMuZm9jdXNlZFdvcmxkSWQgPT09IHdvcmxkLmlkO1xuXG4gICAgLy8gUmVnaXN0ZXIgY2xpY2thYmxlIGhpdCB0YXJnZXQgKG1pbmltdW0gMjJweCB0YXAgcmFkaXVzIG9uIGludGVyYWN0aXZlIE9ycmVyeSlcbiAgICB0aGlzLmhpdFRhcmdldHMucHVzaCh7XG4gICAgICB3b3JsZElkOiB3b3JsZC5pZCxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgaGl0UmFkaXVzOiBNYXRoLm1heCgyMiwgciAqIDEuNjUpLFxuICAgICAgc29sdmVkLFxuICAgIH0pO1xuXG4gICAgaWYgKHNvbHZlZCkge1xuICAgICAgY29uc3Qgc3ByaXRlU2l6ZSA9IE1hdGgubWF4KDQ4LCBNYXRoLnJvdW5kKHIgKiAzLjYpKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IGdldFBsYW5ldFNwcml0ZSh3b3JsZC5pZCwgc3ByaXRlU2l6ZSk7XG4gICAgICBjb25zdCBkcmF3VyA9IHIgKiAzLjA7XG4gICAgICBjdHguZHJhd0ltYWdlKHNwcml0ZSwgeCAtIGRyYXdXIC8gMiwgeSAtIGRyYXdXIC8gMiwgZHJhd1csIGRyYXdXKTtcblxuICAgICAgaWYgKHRoaXMuaW50ZXJhY3RpdmUgJiYgKGlzSG92ZXJlZCB8fCBpc0ZvY3VzZWQpKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh4LCB5LCByICsgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y1ZWVkYyc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuaW50ZXJhY3RpdmUpIHtcbiAgICAgICAgY29uc3Qgc2hvd0xhYmVsID0gd29ybGQua2luZCA9PT0gJ3BsYW5ldCcgfHwgd29ybGQuaWQgPT09ICdjaGFyb24nIHx8IGlzSG92ZXJlZCB8fCBpc0ZvY3VzZWQgfHwgdGhpcy56b29tTW9kZSAhPT0gJ2Z1bGwnO1xuICAgICAgICBpZiAoc2hvd0xhYmVsKSB7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjdHguZm9udCA9IHdvcmxkLmtpbmQgPT09ICdwbGFuZXQnID8gJzcwMCAxMXB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWYnIDogJzYwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMTIsIDI0LCAwLjc4KSc7XG4gICAgICAgICAgY29uc3QgbGFiZWwgPSB3b3JsZC5uYW1lLnJlcGxhY2UoJyAoTW9vbiknLCAnJyk7XG4gICAgICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgICAgICAgIGN0eC5maWxsUmVjdCh4IC0gdHcgLyAyIC0gNCwgeSArIHIgKyA1LCB0dyArIDgsIDE0KTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNIb3ZlcmVkIHx8IGlzRm9jdXNlZCA/ICcjZmZmNWQ2JyA6ICcjZThkY2MwJztcbiAgICAgICAgICBjdHguZmlsbFRleHQobGFiZWwsIHgsIHkgKyByICsgMTUpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVW5zb2x2ZWQgZGFzaGVkIGJyYXNzIGNhcnRvZ3JhcGhlciBtYXJrZXJcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIE1hdGgubWF4KDQuNSwgciAqIDAuNzIpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIzLCA0MiwgMC43NSknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxMiwgMTc1LCA1NSwgMC40MiknO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFsyLjUsIDIuNV0pO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgZGVsZXRlU3RhdGUsIGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBhdGxhc0F1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBidWlsZEdlbnRsZUhpbnQsXG4gIENIQVBURVJTLFxuICBHTE9TU0FSWSxcbiAgV09STERTLFxuICBXT1JMRFNfQllfSUQsXG59IGZyb20gJy4vZGF0YS9zb2xhclN5c3RlbSc7XG5pbXBvcnQgeyBPcnJlcnlDYW52YXMsIHR5cGUgT3JyZXJ5Wm9vbSB9IGZyb20gJy4vcmVuZGVyL29ycmVyeUNhbnZhcyc7XG5pbXBvcnQgeyBnZXRQbGFuZXRTcHJpdGUgfSBmcm9tICcuL3JlbmRlci9wbGFuZXRBcnRpc3QnO1xuaW1wb3J0IHR5cGUgeyBBdGxhc1NhdmVEYXRhLCBHYW1lU2NyZWVuLCBWaWV3TW9kZSwgV29ybGREYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2Nvc21pY19hdGxhc19zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBBdGxhc1NhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBzb2x2ZWRJZHM6IFtdLFxuICBjdXJyZW50Q2hhcHRlckluZGV4OiAwLFxuICBzY29yZTogMCxcbiAgYmVzdFNjb3JlOiAwLFxuICBzdHJlYWs6IDAsXG4gIGF0dGVtcHRzOiAwLFxuICBjb3JyZWN0TWF0Y2hlczogMCxcbiAgdHV0b3JpYWxTZWVuOiBmYWxzZSxcbiAgc2VlbkNoYXB0ZXJDb25jZXB0czogW10sXG59O1xuXG5mdW5jdGlvbiBzaHVmZmxlQXJyYXk8VD4oaXRlbXM6IFRbXSwgc2VlZElucHV0OiBudW1iZXIpOiBUW10ge1xuICBjb25zdCBhcnIgPSBbLi4uaXRlbXNdO1xuICBsZXQgc2VlZCA9IHNlZWRJbnB1dCB8fCAxMzM3O1xuICBjb25zdCBuZXh0UmFuZCA9ICgpID0+IHtcbiAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgIHJldHVybiAoc2VlZCAtIDEpIC8gMjE0NzQ4MzY0NjtcbiAgfTtcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IobmV4dFJhbmQoKSAqIChpICsgMSkpO1xuICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICB9XG4gIHJldHVybiBhcnI7XG59XG5cbmNsYXNzIENvc21pY0F0bGFzQXBwIHtcbiAgcHJpdmF0ZSBvcnJlcnk6IE9ycmVyeUNhbnZhcztcbiAgcHJpdmF0ZSBzYXZlOiBBdGxhc1NhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHZpZXdNb2RlOiBWaWV3TW9kZSA9ICdhdGxhcyc7XG4gIHByaXZhdGUgc2VsZWN0ZWRXb3JsZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZENhcmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbW9kYWxPcGVuOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0TWF0Y2hlZFdvcmxkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNodWZmbGVkQ2FyZE9yZGVyOiBSZWNvcmQ8bnVtYmVyLCBzdHJpbmdbXT4gPSB7fTtcblxuICBwcml2YXRlIHpvb21JbmRleCA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgem9vbU1vZGVzOiBPcnJlcnlab29tW10gPSBbJ2Z1bGwnLCAnaW5uZXInLCAnb3V0ZXInXTtcbiAgcHJpdmF0ZSBzcGVlZEluZGV4ID0gMDtcbiAgcHJpdmF0ZSByZWFkb25seSBzcGVlZE1vZGVzID0gWzEsIDIsIDAuNV07XG5cbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIGVsVGl0bGVTY3JlZW4hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRvcEh1ZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQXRsYXNXb3Jrc3BhY2UhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE9ycmVyeUh1ZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTW9kYWxCYWNrZHJvcCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTW9kYWxDb250ZW50ITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEJ0blN0YXJ0TmV3ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5Db250aW51ZSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsSHVkQ2hhcHRlciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkUHJvZ3Jlc3MhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFNjb3JlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5Nb2RlQXRsYXMhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bk1vZGVPcnJlcnkhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bk11dGUhOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsQ2hhcHRlckJhZGdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDaGFwdGVySW5zdHJ1Y3Rpb24hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENoYXB0ZXJEb3RzITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGZWVkYmFja0Jhbm5lciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmVlZGJhY2tJY29uITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGZWVkYmFja1RleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkZlZWRiYWNrSW5zcGVjdCE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWxXb3JsZHNSZW1haW5pbmchOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFdvcmxkc0xpc3QhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENhcmRzTGlzdCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxCdG5PcnJlcnlQbGF5ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5PcnJlcnlTcGVlZCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuT3JyZXJ5Wm9vbSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsT3JyZXJ5U29sdmVkRG9jayE6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcnJlcnktY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5vcnJlcnkgPSBuZXcgT3JyZXJ5Q2FudmFzKGNhbnZhcywgKHdvcmxkSWQpID0+IHtcbiAgICAgIGF0bGFzQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbldvcmxkUG9zdGVyTW9kYWwod29ybGRJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy5jYWNoZURvbSgpO1xuICAgIHRoaXMuYmluZFVpRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBQcmVsb2FkIGZvbnRzIGFuZCBhdWRpbyB3aXRob3V0IGJsb2NraW5nIGluaXRpYWwgcmVuZGVyXG4gICAgdm9pZCBhdGxhc0F1ZGlvLnByZWxvYWQoKTtcbiAgICBhd2FpdCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICAvLyBQcmUtZ2VuZXJhdGUgZGV0ZXJtaW5pc3RpYyBjYXJkIHNodWZmbGVzIHBlciBjaGFwdGVyXG4gICAgZm9yIChjb25zdCBjaCBvZiBDSEFQVEVSUykge1xuICAgICAgdGhpcy5zaHVmZmxlZENhcmRPcmRlcltjaC5pZF0gPSBzaHVmZmxlQXJyYXkoY2gud29ybGRJZHMsIGNoLmlkICogOTE3MyArIDQyKTtcbiAgICB9XG5cbiAgICAvLyBTaG93IENvbnRpbnVlIGJ1dHRvbiBpZiBwbGF5ZXIgaGFzIHNhdmVkIHByb2dyZXNzXG4gICAgaWYgKHRoaXMuc2F2ZS5zb2x2ZWRJZHMubGVuZ3RoID4gMCAmJiB0aGlzLnNhdmUuc29sdmVkSWRzLmxlbmd0aCA8IFdPUkxEUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZWxCdG5Db250aW51ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxCdG5Db250aW51ZS50ZXh0Q29udGVudCA9IGBDb250aW51ZSBBdGxhcyAoJHt0aGlzLnNhdmUuc29sdmVkSWRzLmxlbmd0aH0vMTgpYDtcbiAgICB9XG5cbiAgICBjb25zdCB0aXRsZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtaGludCcpO1xuICAgIGlmICh0aXRsZUhpbnQgJiYgdGhpcy5pc1RvdWNoRGV2aWNlKSB7XG4gICAgICB0aXRsZUhpbnQudGV4dENvbnRlbnQgPSAnVGFwIGEgd29ybGQgcG9ydHJhaXQsIHRoZW4gdGFwIGl0cyBtYXRjaGluZyBwaHlzaWNhbCBmaW5nZXJwcmludCBjYXJkLic7XG4gICAgfVxuXG4gICAgdGhpcy5vcnJlcnkuc2V0U29sdmVkSWRzKHRoaXMuc2F2ZS5zb2x2ZWRJZHMpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuc2F2ZSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5vcnJlcnkucmVzaXplKCkpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxBdGxhc1NhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgY29uc3QgdmFsaWRJZHMgPSBBcnJheS5pc0FycmF5KHJhdy5zb2x2ZWRJZHMpXG4gICAgICAgICAgPyByYXcuc29sdmVkSWRzLmZpbHRlcigoaWQpID0+IHR5cGVvZiBpZCA9PT0gJ3N0cmluZycgJiYgQm9vbGVhbihXT1JMRFNfQllfSURbaWRdKSlcbiAgICAgICAgICA6IFtdO1xuICAgICAgICBjb25zdCBjaGFwdGVySWR4ID1cbiAgICAgICAgICBOdW1iZXIuaXNGaW5pdGUocmF3LmN1cnJlbnRDaGFwdGVySW5kZXgpICYmXG4gICAgICAgICAgcmF3LmN1cnJlbnRDaGFwdGVySW5kZXghID49IDAgJiZcbiAgICAgICAgICByYXcuY3VycmVudENoYXB0ZXJJbmRleCEgPCBDSEFQVEVSUy5sZW5ndGhcbiAgICAgICAgICAgID8gcmF3LmN1cnJlbnRDaGFwdGVySW5kZXghXG4gICAgICAgICAgICA6IDA7XG4gICAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgICAuLi5yYXcsXG4gICAgICAgICAgc29sdmVkSWRzOiBBcnJheS5mcm9tKG5ldyBTZXQodmFsaWRJZHMpKSxcbiAgICAgICAgICBjdXJyZW50Q2hhcHRlckluZGV4OiBjaGFwdGVySWR4LFxuICAgICAgICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LnNjb3JlKSA/IHJhdy5zY29yZSEgOiAwLFxuICAgICAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U2NvcmUpID8gcmF3LmJlc3RTY29yZSEgOiAwLFxuICAgICAgICAgIHN0cmVhazogTnVtYmVyLmlzRmluaXRlKHJhdy5zdHJlYWspID8gcmF3LnN0cmVhayEgOiAwLFxuICAgICAgICAgIGF0dGVtcHRzOiBOdW1iZXIuaXNGaW5pdGUocmF3LmF0dGVtcHRzKSA/IHJhdy5hdHRlbXB0cyEgOiAwLFxuICAgICAgICAgIGNvcnJlY3RNYXRjaGVzOiBOdW1iZXIuaXNGaW5pdGUocmF3LmNvcnJlY3RNYXRjaGVzKSA/IHJhdy5jb3JyZWN0TWF0Y2hlcyEgOiAwLFxuICAgICAgICAgIHNlZW5DaGFwdGVyQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5DaGFwdGVyQ29uY2VwdHMpXG4gICAgICAgICAgICA/IHJhdy5zZWVuQ2hhcHRlckNvbmNlcHRzLmZpbHRlcigobikgPT4gTnVtYmVyLmlzRmluaXRlKG4pKVxuICAgICAgICAgICAgOiBbXSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5iZXN0U2NvcmUsIHRoaXMuc2F2ZS5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIGNhY2hlRG9tKCk6IHZvaWQge1xuICAgIHRoaXMuZWxUaXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gICAgdGhpcy5lbFRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICAgIHRoaXMuZWxBdGxhc1dvcmtzcGFjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdGxhcy13b3Jrc3BhY2UnKSE7XG4gICAgdGhpcy5lbE9ycmVyeUh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcnJlcnktaHVkJykhO1xuICAgIHRoaXMuZWxNb2RhbEJhY2tkcm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJykhO1xuICAgIHRoaXMuZWxNb2RhbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29udGVudCcpITtcblxuICAgIHRoaXMuZWxCdG5TdGFydE5ldyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtbmV3JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0bkNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxIdWRDaGFwdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jaGFwdGVyLWxhYmVsJykhO1xuICAgIHRoaXMuZWxIdWRQcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MtY291bnQnKSE7XG4gICAgdGhpcy5lbEh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmVsQnRuTW9kZUF0bGFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RlLWF0bGFzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0bk1vZGVPcnJlcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGUtb3JyZXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZWxDaGFwdGVyQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhcHRlci1iYWRnZScpITtcbiAgICB0aGlzLmVsQ2hhcHRlckluc3RydWN0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXB0ZXItaW5zdHJ1Y3Rpb24nKSE7XG4gICAgdGhpcy5lbENoYXB0ZXJEb3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXB0ZXItZG90cycpITtcbiAgICB0aGlzLmVsRmVlZGJhY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFubmVyJykhO1xuICAgIHRoaXMuZWxGZWVkYmFja0ljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2staWNvbicpITtcbiAgICB0aGlzLmVsRmVlZGJhY2tUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRleHQnKSE7XG4gICAgdGhpcy5lbEJ0bkZlZWRiYWNrSW5zcGVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmVlZGJhY2staW5zcGVjdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5lbFdvcmxkc1JlbWFpbmluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JsZHMtcmVtYWluaW5nLWxhYmVsJykhO1xuICAgIHRoaXMuZWxXb3JsZHNMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvcmxkcy1saXN0JykhO1xuICAgIHRoaXMuZWxDYXJkc0xpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZHMtbGlzdCcpITtcblxuICAgIHRoaXMuZWxCdG5PcnJlcnlQbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1vcnJlcnktcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCdG5PcnJlcnlTcGVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3JyZXJ5LXNwZWVkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0bk9ycmVyeVpvb20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9ycmVyeS16b29tJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbE9ycmVyeVNvbHZlZERvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JyZXJ5LXNvbHZlZC1kb2NrJykhO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVWlFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5lbEJ0blN0YXJ0TmV3LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXRsYXNBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXRsYXNBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zdGFydE5ld0V4cGVkaXRpb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF0bGFzQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF0bGFzQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuZW50ZXJQbGF5aW5nU2NyZWVuKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5Nb2RlQXRsYXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNldFZpZXdNb2RlKCdhdGxhcycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk1vZGVPcnJlcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNldFZpZXdNb2RlKCdvcnJlcnknKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXRsYXNBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWxNb2RhbCgxKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2hhcHRlci1jb25jZXB0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXRsYXNBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5vcGVuQ2hhcHRlckNvbmNlcHRNb2RhbCh0aGlzLmN1cnJlbnRDaGFwdGVyKCkuaWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkZlZWRiYWNrSW5zcGVjdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmxhc3RNYXRjaGVkV29ybGRJZCkge1xuICAgICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMub3BlbldvcmxkUG9zdGVyTW9kYWwodGhpcy5sYXN0TWF0Y2hlZFdvcmxkSWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk9ycmVyeVBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICBjb25zdCBuZXh0ID0gIXRoaXMub3JyZXJ5LmlzUGF1c2VkKCk7XG4gICAgICB0aGlzLm9ycmVyeS5zZXRQYXVzZWQobmV4dCk7XG4gICAgICB0aGlzLmVsQnRuT3JyZXJ5UGxheS50ZXh0Q29udGVudCA9IG5leHQgPyAnUmVzdW1lIE9yYml0cycgOiAnUGF1c2UgT3JiaXRzJztcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5PcnJlcnlTcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF0bGFzQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc3BlZWRJbmRleCA9ICh0aGlzLnNwZWVkSW5kZXggKyAxKSAlIHRoaXMuc3BlZWRNb2Rlcy5sZW5ndGg7XG4gICAgICBjb25zdCBtdWx0ID0gdGhpcy5zcGVlZE1vZGVzW3RoaXMuc3BlZWRJbmRleF07XG4gICAgICB0aGlzLm9ycmVyeS5zZXRTcGVlZE11bHRpcGxpZXIobXVsdCk7XG4gICAgICB0aGlzLmVsQnRuT3JyZXJ5U3BlZWQudGV4dENvbnRlbnQgPSBgU3BlZWQ6ICR7bXVsdH1cdTAwRDdgO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk9ycmVyeVpvb20uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnpvb21JbmRleCA9ICh0aGlzLnpvb21JbmRleCArIDEpICUgdGhpcy56b29tTW9kZXMubGVuZ3RoO1xuICAgICAgY29uc3QgeiA9IHRoaXMuem9vbU1vZGVzW3RoaXMuem9vbUluZGV4XTtcbiAgICAgIHRoaXMub3JyZXJ5LnNldFpvb21Nb2RlKHopO1xuICAgICAgY29uc3QgbGFiZWwgPSB6ID09PSAnZnVsbCcgPyAnRnVsbCcgOiB6ID09PSAnaW5uZXInID8gJ0lubmVyJyA6ICdPdXRlcic7XG4gICAgICB0aGlzLmVsQnRuT3JyZXJ5Wm9vbS50ZXh0Q29udGVudCA9IGBWaWV3OiAke2xhYmVsfWA7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsTW9kYWxCYWNrZHJvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnRhcmdldCA9PT0gdGhpcy5lbE1vZGFsQmFja2Ryb3ApIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ0VzY2FwZScgJiYgdGhpcy5tb2RhbE9wZW4pIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChldi5rZXkgPT09ICdtJyB8fCBldi5rZXkgPT09ICdNJykge1xuICAgICAgICBhdGxhc0F1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1vZGFsT3BlbiAmJiB0aGlzLnZpZXdNb2RlID09PSAnYXRsYXMnKSB7XG4gICAgICAgIGNvbnN0IGNoID0gdGhpcy5jdXJyZW50Q2hhcHRlcigpO1xuICAgICAgICBjb25zdCB1bnNvbHZlZFdvcmxkcyA9IGNoLndvcmxkSWRzLmZpbHRlcigoaWQpID0+ICF0aGlzLnNhdmUuc29sdmVkSWRzLmluY2x1ZGVzKGlkKSk7XG4gICAgICAgIGlmICh1bnNvbHZlZFdvcmxkcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgICAgICBpZiAoZXYua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZXYua2V5ID09PSAnQXJyb3dEb3duJyB8fCBldi5rZXkgPT09ICdkJyB8fCBldi5rZXkgPT09ICdEJyB8fCBldi5rZXkgPT09ICdzJyB8fCBldi5rZXkgPT09ICdTJykge1xuICAgICAgICAgIGNvbnN0IGlkeCA9IHRoaXMuc2VsZWN0ZWRXb3JsZElkID8gdW5zb2x2ZWRXb3JsZHMuaW5kZXhPZih0aGlzLnNlbGVjdGVkV29ybGRJZCkgOiAtMTtcbiAgICAgICAgICBjb25zdCBuZXh0ID0gdW5zb2x2ZWRXb3JsZHNbKGlkeCArIDEpICUgdW5zb2x2ZWRXb3JsZHMubGVuZ3RoXTtcbiAgICAgICAgICB0aGlzLmhhbmRsZVdvcmxkU2VsZWN0KG5leHQpO1xuICAgICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZXYua2V5ID09PSAnQXJyb3dVcCcgfHwgZXYua2V5ID09PSAnYScgfHwgZXYua2V5ID09PSAnQScgfHwgZXYua2V5ID09PSAndycgfHwgZXYua2V5ID09PSAnVycpIHtcbiAgICAgICAgICBjb25zdCBpZHggPSB0aGlzLnNlbGVjdGVkV29ybGRJZCA/IHVuc29sdmVkV29ybGRzLmluZGV4T2YodGhpcy5zZWxlY3RlZFdvcmxkSWQpIDogMDtcbiAgICAgICAgICBjb25zdCBwcmV2ID0gdW5zb2x2ZWRXb3JsZHNbKGlkeCAtIDEgKyB1bnNvbHZlZFdvcmxkcy5sZW5ndGgpICUgdW5zb2x2ZWRXb3JsZHMubGVuZ3RoXTtcbiAgICAgICAgICB0aGlzLmhhbmRsZVdvcmxkU2VsZWN0KHByZXYpO1xuICAgICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJyAnIHx8IGV2LmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIGlmICghdGhpcy5zZWxlY3RlZFdvcmxkSWQpIHtcbiAgICAgICAgICAgIHRoaXMuaGFuZGxlV29ybGRTZWxlY3QodW5zb2x2ZWRXb3JsZHNbMF0pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjb25zdCBjYXJkT3JkZXIgPSAodGhpcy5zaHVmZmxlZENhcmRPcmRlcltjaC5pZF0gPz8gY2gud29ybGRJZHMpLmZpbHRlcihcbiAgICAgICAgICAgICAgKGlkKSA9PiAhdGhpcy5zYXZlLnNvbHZlZElkcy5pbmNsdWRlcyhpZClcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICBpZiAoY2FyZE9yZGVyLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICAgICAgdGhpcy5oYW5kbGVDYXJkU2VsZWN0KGNhcmRPcmRlclswXSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSBhdGxhc0F1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmVsQnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1MjY2QSBPZmYnIDogJ1x1MjY2QSBPbic7XG4gICAgdGhpcy5lbEJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudENoYXB0ZXIoKSB7XG4gICAgcmV0dXJuIENIQVBURVJTW3RoaXMuc2F2ZS5jdXJyZW50Q2hhcHRlckluZGV4XSA/PyBDSEFQVEVSU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdFeHBlZGl0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHByZXZCZXN0ID0gdGhpcy5zYXZlLmJlc3RTY29yZTtcbiAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgIGJlc3RTY29yZTogcHJldkJlc3QsXG4gICAgfTtcbiAgICB2b2lkIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICB0aGlzLm9ycmVyeS5zZXRTb2x2ZWRJZHMoW10pO1xuICAgIHRoaXMuZW50ZXJQbGF5aW5nU2NyZWVuKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnRlclBsYXlpbmdTY3JlZW4oaXNGcmVzaFJ1bjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gdGhpcy5zYXZlLnNvbHZlZElkcy5sZW5ndGggPj0gV09STERTLmxlbmd0aCA/ICdnYW1lb3ZlcicgOiAncGxheWluZyc7XG4gICAgdGhpcy5lbFRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxUb3BIdWQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZWxlY3RlZFdvcmxkSWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgIHRoaXMuc2V0Vmlld01vZGUodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgPyAnb3JyZXJ5JyA6ICdhdGxhcycpO1xuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgdGhpcy5yZW5kZXJNYXRjaGluZ0JvYXJkKCk7XG5cbiAgICBpZiAoaXNGcmVzaFJ1biAmJiAhdGhpcy5zYXZlLnR1dG9yaWFsU2Vlbikge1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsU2VlbiA9IHRydWU7XG4gICAgICB0aGlzLnNhdmUuc2VlbkNoYXB0ZXJDb25jZXB0cy5wdXNoKDEpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICdoaW50JyxcbiAgICAgICAgJzxzdHJvbmc+TWFzdGVyIENhcnRvZ3JhcGhlciBUdXRvcmlhbDo8L3N0cm9uZz4gVGFwIGEgPHN0cm9uZz5Xb3JsZDwvc3Ryb25nPiBvbiB0aGUgbGVmdCwgdGhlbiB0YXAgaXRzIG1hdGNoaW5nIDxzdHJvbmc+UGh5c2ljYWwgRmluZ2VycHJpbnQ8L3N0cm9uZz4gKERlbnNpdHkgaW4gZy9jbVx1MDBCMywgUmluZ3MsIEF0bW9zcGhlcmUsIEdlb2xvZ3kpIG9uIHRoZSByaWdodC4gV2F0ZXIgPSAxLjAwIGcvY21cdTAwQjMgXHUyMDE0IHN0YXJ0IHdpdGggdGhlIDQgSW5uZXIgUm9ja3kgV29ybGRzIScsXG4gICAgICAgIGZhbHNlXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgIH1cbiAgfVxuXG4gIHNldFZpZXdNb2RlKG1vZGU6IFZpZXdNb2RlKTogdm9pZCB7XG4gICAgdGhpcy52aWV3TW9kZSA9IG1vZGU7XG4gICAgY29uc3QgaXNPcnJlcnkgPSBtb2RlID09PSAnb3JyZXJ5JztcbiAgICB0aGlzLmVsQnRuTW9kZUF0bGFzLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFpc09ycmVyeSk7XG4gICAgdGhpcy5lbEJ0bk1vZGVPcnJlcnkuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaXNPcnJlcnkpO1xuICAgIHRoaXMuZWxCdG5Nb2RlQXRsYXMuc2V0QXR0cmlidXRlKCdhcmlhLXNlbGVjdGVkJywgU3RyaW5nKCFpc09ycmVyeSkpO1xuICAgIHRoaXMuZWxCdG5Nb2RlT3JyZXJ5LnNldEF0dHJpYnV0ZSgnYXJpYS1zZWxlY3RlZCcsIFN0cmluZyhpc09ycmVyeSkpO1xuXG4gICAgdGhpcy5lbEF0bGFzV29ya3NwYWNlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzT3JyZXJ5KTtcbiAgICB0aGlzLmVsT3JyZXJ5SHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc09ycmVyeSk7XG4gICAgdGhpcy5vcnJlcnkuc2V0SW50ZXJhY3RpdmUoaXNPcnJlcnkpO1xuXG4gICAgaWYgKGlzT3JyZXJ5KSB7XG4gICAgICB0aGlzLnJlbmRlck9ycmVyeURvY2soKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IHRoaXMuY3VycmVudENoYXB0ZXIoKTtcbiAgICB0aGlzLmVsSHVkQ2hhcHRlci50ZXh0Q29udGVudCA9IGNoLnRpdGxlO1xuICAgIHRoaXMuZWxIdWRQcm9ncmVzcy50ZXh0Q29udGVudCA9IGAke3RoaXMuc2F2ZS5zb2x2ZWRJZHMubGVuZ3RofSAvICR7V09STERTLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxIdWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUuc2NvcmUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNYXRjaGluZ0JvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGNoID0gdGhpcy5jdXJyZW50Q2hhcHRlcigpO1xuICAgIHRoaXMuZWxDaGFwdGVyQmFkZ2UudGV4dENvbnRlbnQgPSBjaC5iYWRnZTtcbiAgICB0aGlzLmVsQ2hhcHRlckJhZGdlLnN0eWxlLmJhY2tncm91bmQgPSBjaC5hY2NlbnRDb2xvcjtcblxuICAgIGNvbnN0IHNvbHZlZFNldCA9IG5ldyBTZXQodGhpcy5zYXZlLnNvbHZlZElkcyk7XG4gICAgY29uc3QgcmVtYWluaW5nID0gY2gud29ybGRJZHMuZmlsdGVyKChpZCkgPT4gIXNvbHZlZFNldC5oYXMoaWQpKS5sZW5ndGg7XG4gICAgdGhpcy5lbFdvcmxkc1JlbWFpbmluZy50ZXh0Q29udGVudCA9XG4gICAgICByZW1haW5pbmcgPT09IDAgPyAnQ2hhcHRlciBjb21wbGV0ZSEnIDogYCR7cmVtYWluaW5nfSByZW1haW5pbmdgO1xuXG4gICAgaWYgKGNoLmlzV2FybXVwKSB7XG4gICAgICB0aGlzLmVsQ2hhcHRlckluc3RydWN0aW9uLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1dhcm11cDogTWF0Y2ggdGhlIDQgaW5uZXIgcm9ja3kgd29ybGRzIGJ5IGRlbnNpdHkgJiBhdG1vc3BoZXJlIHRvIHVubG9jayB0aGUgb3V0ZXIgU29sYXIgU3lzdGVtLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxDaGFwdGVySW5zdHJ1Y3Rpb24udGV4dENvbnRlbnQgPVxuICAgICAgICAnU2VsZWN0IGEgd29ybGQgcG9ydHJhaXQsIHRoZW4gc2VsZWN0IGl0cyBtYXRjaGluZyBwaHlzaWNhbCBmaW5nZXJwcmludCBjYXJkLic7XG4gICAgfVxuXG4gICAgLy8gQ2hhcHRlciBwcm9ncmVzc2lvbiBpbmRpY2F0b3JzXG4gICAgdGhpcy5lbENoYXB0ZXJEb3RzLmlubmVySFRNTCA9ICcnO1xuICAgIENIQVBURVJTLmZvckVhY2goKGMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYWxsU29sdmVkID0gYy53b3JsZElkcy5ldmVyeSgoaWQpID0+IHNvbHZlZFNldC5oYXMoaWQpKTtcbiAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgZG90LnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGRvdC5jbGFzc05hbWUgPSBgY2hhcHRlci1kb3QgJHtpZHggPT09IHRoaXMuc2F2ZS5jdXJyZW50Q2hhcHRlckluZGV4ID8gJ2N1cnJlbnQnIDogJyd9ICR7YWxsU29sdmVkID8gJ2RvbmUnIDogJyd9YDtcbiAgICAgIGRvdC50ZXh0Q29udGVudCA9IGBDaCAke2MuaWR9YDtcbiAgICAgIGRvdC50aXRsZSA9IGMudGl0bGU7XG4gICAgICAvLyBBbGxvdyBzd2l0Y2hpbmcgYmV0d2VlbiB1bmxvY2tlZCBjaGFwdGVycyAod2FybXVwIG11c3QgYmUgY29tcGxldGVkIGJlZm9yZSBDaCAyKylcbiAgICAgIGNvbnN0IHdhcm11cERvbmUgPSBDSEFQVEVSU1swXS53b3JsZElkcy5ldmVyeSgoaWQpID0+IHNvbHZlZFNldC5oYXMoaWQpKTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gaWR4ID09PSAwIHx8IHdhcm11cERvbmU7XG4gICAgICBkb3QuZGlzYWJsZWQgPSAhdW5sb2NrZWQ7XG4gICAgICBpZiAoIXVubG9ja2VkKSBkb3Quc3R5bGUub3BhY2l0eSA9ICcwLjQ1JztcbiAgICAgIGRvdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCF1bmxvY2tlZCkgcmV0dXJuO1xuICAgICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2F2ZS5jdXJyZW50Q2hhcHRlckluZGV4ID0gaWR4O1xuICAgICAgICB0aGlzLnNlbGVjdGVkV29ybGRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgICAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgICAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgICAgICB0aGlzLnJlbmRlck1hdGNoaW5nQm9hcmQoKTtcbiAgICAgICAgaWYgKCF0aGlzLnNhdmUuc2VlbkNoYXB0ZXJDb25jZXB0cy5pbmNsdWRlcyhjLmlkKSkge1xuICAgICAgICAgIHRoaXMub3BlbkNoYXB0ZXJDb25jZXB0TW9kYWwoYy5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbENoYXB0ZXJEb3RzLmFwcGVuZENoaWxkKGRvdCk7XG4gICAgfSk7XG5cbiAgICAvLyBSZW5kZXIgV29ybGQgTWVkYWxsaW9uIFRpbGVzXG4gICAgdGhpcy5lbFdvcmxkc0xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB3b3JsZElkIG9mIGNoLndvcmxkSWRzKSB7XG4gICAgICBjb25zdCB3b3JsZCA9IFdPUkxEU19CWV9JRFt3b3JsZElkXTtcbiAgICAgIGNvbnN0IGlzU29sdmVkID0gc29sdmVkU2V0Lmhhcyh3b3JsZElkKTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkV29ybGRJZCA9PT0gd29ybGRJZDtcblxuICAgICAgY29uc3QgdGlsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgdGlsZS50eXBlID0gJ2J1dHRvbic7XG4gICAgICB0aWxlLmNsYXNzTmFtZSA9IGB3b3JsZC10aWxlICR7aXNTZWxlY3RlZCA/ICdzZWxlY3RlZCcgOiAnJ30gJHtpc1NvbHZlZCA/ICdzb2x2ZWQnIDogJyd9YDtcbiAgICAgIHRpbGUuZGF0YXNldC53b3JsZElkID0gd29ybGRJZDtcblxuICAgICAgY29uc3Qgc3ByaXRlV3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc3ByaXRlV3JhcC5jbGFzc05hbWUgPSAnd29ybGQtc3ByaXRlLXdyYXAnO1xuICAgICAgY29uc3Qgc3ByaXRlQ2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgICBzcHJpdGVDYW52YXMud2lkdGggPSAxMjg7XG4gICAgICBzcHJpdGVDYW52YXMuaGVpZ2h0ID0gMTI4O1xuICAgICAgY29uc3Qgc2N0eCA9IHNwcml0ZUNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgICAgaWYgKHNjdHgpIHtcbiAgICAgICAgc2N0eC5kcmF3SW1hZ2UoZ2V0UGxhbmV0U3ByaXRlKHdvcmxkSWQsIDEyOCksIDAsIDApO1xuICAgICAgfVxuICAgICAgc3ByaXRlV3JhcC5hcHBlbmRDaGlsZChzcHJpdGVDYW52YXMpO1xuXG4gICAgICBjb25zdCBuYW1lRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG5hbWVFbC5jbGFzc05hbWUgPSAnd29ybGQtdGlsZS1uYW1lJztcbiAgICAgIG5hbWVFbC50ZXh0Q29udGVudCA9IHdvcmxkLm5hbWU7XG5cbiAgICAgIGNvbnN0IHN1YkVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzdWJFbC5jbGFzc05hbWUgPSAnd29ybGQtdGlsZS1zdWInO1xuICAgICAgc3ViRWwudGV4dENvbnRlbnQgPSBpc1NvbHZlZCA/IGAke3dvcmxkLmRlbnNpdHkudG9GaXhlZCgyKX0gZy9jbVx1MDBCM2AgOiB3b3JsZC56b25lTGFiZWw7XG5cbiAgICAgIHRpbGUuYXBwZW5kQ2hpbGQoc3ByaXRlV3JhcCk7XG4gICAgICB0aWxlLmFwcGVuZENoaWxkKG5hbWVFbCk7XG4gICAgICB0aWxlLmFwcGVuZENoaWxkKHN1YkVsKTtcblxuICAgICAgaWYgKGlzU29sdmVkKSB7XG4gICAgICAgIGNvbnN0IHN0YW1wID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHN0YW1wLmNsYXNzTmFtZSA9ICdzb2x2ZWQtc3RhbXAnO1xuICAgICAgICBzdGFtcC50ZXh0Q29udGVudCA9ICdcdTI3MTMgSW5zcGVjdCc7XG4gICAgICAgIHRpbGUuYXBwZW5kQ2hpbGQoc3RhbXApO1xuICAgICAgfVxuXG4gICAgICB0aWxlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVXb3JsZFNlbGVjdCh3b3JsZElkKSk7XG4gICAgICB0aGlzLmVsV29ybGRzTGlzdC5hcHBlbmRDaGlsZCh0aWxlKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgU2h1ZmZsZWQgRmluZ2VycHJpbnQgQ2FyZHNcbiAgICB0aGlzLmVsQ2FyZHNMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGNhcmRJZHMgPSB0aGlzLnNodWZmbGVkQ2FyZE9yZGVyW2NoLmlkXSA/PyBjaC53b3JsZElkcztcbiAgICBmb3IgKGNvbnN0IGNhcmRJZCBvZiBjYXJkSWRzKSB7XG4gICAgICBjb25zdCB3b3JsZCA9IFdPUkxEU19CWV9JRFtjYXJkSWRdO1xuICAgICAgY29uc3QgaXNTb2x2ZWQgPSBzb2x2ZWRTZXQuaGFzKGNhcmRJZCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZENhcmRJZCA9PT0gY2FyZElkO1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYGZwLWNhcmQgJHtpc1NlbGVjdGVkID8gJ3NlbGVjdGVkJyA6ICcnfSAke2lzU29sdmVkID8gJ3NvbHZlZCcgOiAnJ31gO1xuICAgICAgY2FyZC5kYXRhc2V0LmNhcmRJZCA9IGNhcmRJZDtcbiAgICAgIGNhcmQuZGlzYWJsZWQgPSBpc1NvbHZlZDtcblxuICAgICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKCh3b3JsZC5kZW5zaXR5IC8gNS42KSAqIDEwMCkpO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJmcC1kZW5zaXR5LXJvd1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZnAtZGVuc2l0eS12YWxcIj4ke3dvcmxkLmRlbnNpdHkudG9GaXhlZCgyKX0gZy9jbVx1MDBCMzwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImZwLWxhYmVsLXRhZ1wiPiR7aXNTb2x2ZWQgPyBgXHUyNzEzICR7d29ybGQubmFtZX1gIDogJ0ZpbmdlcnByaW50J308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGVuc2l0eS1iYXItdHJhY2tcIiB0aXRsZT1cIkRlbnNpdHkgY29tcGFyZWQgdG8gbGlxdWlkIHdhdGVyICh3aGl0ZSBtYXJrID0gMS4wMCBnL2NtXHUwMEIzKVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkZW5zaXR5LWJhci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3BjdH0lXCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRlbnNpdHktd2F0ZXItbWFya1wiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZwLXJvd1wiPjxzdHJvbmc+UmluZ3M6PC9zdHJvbmc+JHt3b3JsZC5yaW5nc308L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZwLXJvd1wiPjxzdHJvbmc+QXRtb3NwaGVyZTo8L3N0cm9uZz4ke3dvcmxkLmF0bW9zcGhlcmV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJmcC1yb3dcIj48c3Ryb25nPkdlb2xvZ3k6PC9zdHJvbmc+JHt3b3JsZC5nZW9sb2d5fTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlQ2FyZFNlbGVjdChjYXJkSWQpKTtcbiAgICAgIHRoaXMuZWxDYXJkc0xpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXb3JsZFNlbGVjdCh3b3JsZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzb2x2ZWRTZXQgPSBuZXcgU2V0KHRoaXMuc2F2ZS5zb2x2ZWRJZHMpO1xuICAgIGlmIChzb2x2ZWRTZXQuaGFzKHdvcmxkSWQpKSB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5Xb3JsZFBvc3Rlck1vZGFsKHdvcmxkSWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGF0bGFzQXVkaW8ucGxheVNmeCgnY2FyZF9zbmFwJyk7XG4gICAgdGhpcy5zZWxlY3RlZFdvcmxkSWQgPSB0aGlzLnNlbGVjdGVkV29ybGRJZCA9PT0gd29ybGRJZCA/IG51bGwgOiB3b3JsZElkO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkV29ybGRJZCAmJiB0aGlzLnNlbGVjdGVkQ2FyZElkKSB7XG4gICAgICB0aGlzLmV2YWx1YXRlTWF0Y2godGhpcy5zZWxlY3RlZFdvcmxkSWQsIHRoaXMuc2VsZWN0ZWRDYXJkSWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlck1hdGNoaW5nQm9hcmQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNhcmRTZWxlY3QoY2FyZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNvbHZlZElkcy5pbmNsdWRlcyhjYXJkSWQpKSByZXR1cm47XG5cbiAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ2NhcmRfc25hcCcsIDEuMDgpO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSB0aGlzLnNlbGVjdGVkQ2FyZElkID09PSBjYXJkSWQgPyBudWxsIDogY2FyZElkO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkV29ybGRJZCAmJiB0aGlzLnNlbGVjdGVkQ2FyZElkKSB7XG4gICAgICB0aGlzLmV2YWx1YXRlTWF0Y2godGhpcy5zZWxlY3RlZFdvcmxkSWQsIHRoaXMuc2VsZWN0ZWRDYXJkSWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlck1hdGNoaW5nQm9hcmQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlTWF0Y2god29ybGRJZDogc3RyaW5nLCBjYXJkSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZS5hdHRlbXB0cyArPSAxO1xuICAgIGNvbnN0IHdvcmxkID0gV09STERTX0JZX0lEW3dvcmxkSWRdO1xuICAgIGNvbnN0IGNhcmQgPSBXT1JMRFNfQllfSURbY2FyZElkXTtcblxuICAgIGlmICh3b3JsZElkID09PSBjYXJkSWQpIHtcbiAgICAgIC8vIENPUlJFQ1QgTUFUQ0ghXG4gICAgICB0aGlzLnNhdmUuc29sdmVkSWRzLnB1c2god29ybGRJZCk7XG4gICAgICB0aGlzLnNhdmUuY29ycmVjdE1hdGNoZXMgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZS5zdHJlYWsgKz0gMTtcbiAgICAgIGNvbnN0IHBvaW50cyA9IDEwMCArIE1hdGgubWluKHRoaXMuc2F2ZS5zdHJlYWsgLSAxLCA1KSAqIDI1O1xuICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IHBvaW50cztcbiAgICAgIHRoaXMubGFzdE1hdGNoZWRXb3JsZElkID0gd29ybGRJZDtcblxuICAgICAgdGhpcy5zZWxlY3RlZFdvcmxkSWQgPSBudWxsO1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG5cbiAgICAgIHRoaXMub3JyZXJ5LnNldFNvbHZlZElkcyh0aGlzLnNhdmUuc29sdmVkSWRzKTtcbiAgICAgIHRoaXMub3JyZXJ5LnRyaWdnZXJXb3JsZFVubG9ja0J1cnN0KHdvcmxkSWQpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuXG4gICAgICBpZiAodGhpcy5zYXZlLnNvbHZlZElkcy5sZW5ndGggPj0gV09STERTLmxlbmd0aCkge1xuICAgICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ29ycmVyeV9mYW5mYXJlJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ21hdGNoX2NvcnJlY3QnKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICdzdWNjZXNzJyxcbiAgICAgICAgYDxzdHJvbmc+JHt3b3JsZC5uYW1lfSBjYXRhbG9nZWQhPC9zdHJvbmc+ICgrJHtwb2ludHN9IHB0cykgXHUyMDE0ICR7d29ybGQuZGVuc2l0eU5vdGV9LiBBZGRlZCB0byB5b3VyIHJvdGF0aW5nIE9ycmVyeSFgLFxuICAgICAgICB0cnVlXG4gICAgICApO1xuXG4gICAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgICAgdGhpcy5yZW5kZXJNYXRjaGluZ0JvYXJkKCk7XG4gICAgICB0aGlzLmNoZWNrQ2hhcHRlck9yR2FtZUNvbXBsZXRpb24oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR0VOVExFIFNDSUVOVElGSUMgUkVUUlkgSElOVFxuICAgICAgdGhpcy5zYXZlLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcbiAgICAgIGF0bGFzQXVkaW8ucGxheVNmeCgnaGludF9nZW50bGUnKTtcblxuICAgICAgY29uc3QgY2x1ZSA9IGJ1aWxkR2VudGxlSGludCh3b3JsZCwgY2FyZCk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnaGludCcsIGA8c3Ryb25nPkNhcnRvZ3JhcGhlclx1MjAxOXMgQ2x1ZTo8L3N0cm9uZz4gJHtjbHVlfWAsIGZhbHNlKTtcbiAgICAgIHRoaXMucmVuZGVyTWF0Y2hpbmdCb2FyZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tDaGFwdGVyT3JHYW1lQ29tcGxldGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBzb2x2ZWRTZXQgPSBuZXcgU2V0KHRoaXMuc2F2ZS5zb2x2ZWRJZHMpO1xuICAgIGNvbnN0IGNoID0gdGhpcy5jdXJyZW50Q2hhcHRlcigpO1xuXG4gICAgLy8gQWxsIDE4IHdvcmxkcyBzb2x2ZWQhXG4gICAgaWYgKHRoaXMuc2F2ZS5zb2x2ZWRJZHMubGVuZ3RoID49IFdPUkxEUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc2V0Vmlld01vZGUoJ29ycmVyeScpO1xuICAgICAgdGhpcy5vcGVuR3JhbmRDb21wbGV0aW9uTW9kYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDdXJyZW50IGNoYXB0ZXIgZmluaXNoZWQ/IEFkdmFuY2UgdG8gbmV4dCBjaGFwdGVyIVxuICAgIGNvbnN0IGNoYXB0ZXJDb21wbGV0ZSA9IGNoLndvcmxkSWRzLmV2ZXJ5KChpZCkgPT4gc29sdmVkU2V0LmhhcyhpZCkpO1xuICAgIGlmIChjaGFwdGVyQ29tcGxldGUpIHtcbiAgICAgIGNvbnN0IG5leHRJZHggPSBDSEFQVEVSUy5maW5kSW5kZXgoXG4gICAgICAgIChjKSA9PiAhYy53b3JsZElkcy5ldmVyeSgoaWQpID0+IHNvbHZlZFNldC5oYXMoaWQpKVxuICAgICAgKTtcbiAgICAgIGlmIChuZXh0SWR4ICE9PSAtMSAmJiBuZXh0SWR4ICE9PSB0aGlzLnNhdmUuY3VycmVudENoYXB0ZXJJbmRleCkge1xuICAgICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3pvbmVfdW5sb2NrJyk7XG4gICAgICAgIHRoaXMuc2F2ZS5jdXJyZW50Q2hhcHRlckluZGV4ID0gbmV4dElkeDtcbiAgICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgICAgICB0aGlzLnJlbmRlck1hdGNoaW5nQm9hcmQoKTtcbiAgICAgICAgdGhpcy5vcGVuQ2hhcHRlclVubG9ja01vZGFsKGNoLnRpdGxlLCBDSEFQVEVSU1tuZXh0SWR4XS5pZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sodHlwZTogJ3N1Y2Nlc3MnIHwgJ2hpbnQnLCBodG1sOiBzdHJpbmcsIHNob3dJbnNwZWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5lbEZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdzdWNjZXNzJywgJ2hpbnQnKTtcbiAgICB0aGlzLmVsRmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCh0eXBlKTtcbiAgICB0aGlzLmVsRmVlZGJhY2tJY29uLnRleHRDb250ZW50ID0gdHlwZSA9PT0gJ3N1Y2Nlc3MnID8gJ1x1MjcyNicgOiAnXHVEODNEXHVEQ0ExJztcbiAgICB0aGlzLmVsRmVlZGJhY2tUZXh0LmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5lbEJ0bkZlZWRiYWNrSW5zcGVjdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0luc3BlY3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlRmVlZGJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5lbEZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJPcnJlcnlEb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuZWxPcnJlcnlTb2x2ZWREb2NrLmlubmVySFRNTCA9ICcnO1xuICAgIGlmICh0aGlzLnNhdmUuc29sdmVkSWRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgbXNnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbXNnLmNsYXNzTmFtZSA9ICd0cmF5LW1ldGEnO1xuICAgICAgbXNnLnRleHRDb250ZW50ID0gJ0NhdGFsb2cgd29ybGRzIGluIEF0bGFzIE1hdGNoIHRvIGFzc2VtYmxlIHRoZW0gaW50byB5b3VyIHJvdGF0aW5nIE9ycmVyeSEnO1xuICAgICAgdGhpcy5lbE9ycmVyeVNvbHZlZERvY2suYXBwZW5kQ2hpbGQobXNnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIHRoaXMuc2F2ZS5zb2x2ZWRJZHMpIHtcbiAgICAgIGNvbnN0IHcgPSBXT1JMRFNfQllfSURbaWRdO1xuICAgICAgaWYgKCF3KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZG9jay13b3JsZC1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gdy5uYW1lLnJlcGxhY2UoJyAoTW9vbiknLCAnJyk7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGF0bGFzQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5vcnJlcnkuc2V0Rm9jdXNlZFdvcmxkKHcuaWQpO1xuICAgICAgICB0aGlzLm9wZW5Xb3JsZFBvc3Rlck1vZGFsKHcuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmVsT3JyZXJ5U29sdmVkRG9jay5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gTU9EQUxTOiBUVVRPUklBTCwgQ09OQ0VQVCBCUklFRklORywgTVVTRVVNIFBPU1RFUiwgR0xPU1NBUlksIFZJQ1RPUllcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgb3Blbk1vZGFsKGtpbmQ6IHN0cmluZywgaHRtbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSBraW5kO1xuICAgIHRoaXMuZWxNb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLmVsTW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsVG9wSHVkLmNsYXNzTGlzdC5hZGQoJ21vZGFsLWhpZGRlbicpO1xuICAgIHRoaXMuZWxBdGxhc1dvcmtzcGFjZS5jbGFzc0xpc3QuYWRkKCdtb2RhbC1oaWRkZW4nKTtcbiAgICB0aGlzLmVsT3JyZXJ5SHVkLmNsYXNzTGlzdC5hZGQoJ21vZGFsLWhpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gbnVsbDtcbiAgICB0aGlzLmVsTW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsVG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ21vZGFsLWhpZGRlbicpO1xuICAgIHRoaXMuZWxBdGxhc1dvcmtzcGFjZS5jbGFzc0xpc3QucmVtb3ZlKCdtb2RhbC1oaWRkZW4nKTtcbiAgICB0aGlzLmVsT3JyZXJ5SHVkLmNsYXNzTGlzdC5yZW1vdmUoJ21vZGFsLWhpZGRlbicpO1xuICAgIHRoaXMub3JyZXJ5LnNldEZvY3VzZWRXb3JsZChudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblR1dG9yaWFsTW9kYWwoc3RlcDogMSB8IDIpOiB2b2lkIHtcbiAgICBpZiAoc3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy5vcGVuTW9kYWwoXG4gICAgICAgICd0dXRvcmlhbCcsXG4gICAgICAgIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImV5ZWJyb3dcIj5DQVJUT0dSQVBIRVIgT1JJRU5UQVRJT04gXHUyMDIyIFNURVAgMSBPRiAyPC9wPlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5XZWxjb21lLCBNYXN0ZXIgU29sYXIgU3lzdGVtIENhcnRvZ3JhcGhlcjwvaDI+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgICBZb3VyIG1pc3Npb24gaXMgdG8gdW5pdGUgPHN0cm9uZz5hbGwgOCBQbGFuZXRzIGFuZCAxMCBGbGFnc2hpcCBNb29uczwvc3Ryb25nPiBpbnRvIG9uZSByb3RhdGluZyA8c3Ryb25nPlNvbGFyIFN5c3RlbSBPcnJlcnk8L3N0cm9uZz4uIEV2ZXJ5IHdvcmxkIGxlYXZlcyBhIHVuaXF1ZSA8ZW0+UGh5c2ljYWwgRmluZ2VycHJpbnQ8L2VtPjpcbiAgICAgICAgPC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicG9zdGVyLXNwZWNzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNwZWMtY2VsbFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzcGVjLWxhYmVsXCI+MS4gRGVuc2l0eSAoZy9jbVx1MDBCMyk8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtdmFsdWVcIj5Ib3cgdGlnaHRseSBwYWNrZWQgYSB3b3JsZCBpcy4gTGlxdWlkIHdhdGVyIGlzIDxzdHJvbmc+MS4wMCBnL2NtXHUwMEIzPC9zdHJvbmc+ITwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlYy1jZWxsXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtbGFiZWxcIj4yLiBSaW5nIFN5c3RlbTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3BlYy12YWx1ZVwiPkljeSBiYW5kcywgZHVzdHkgYXJjcywgb3IgbW9vbi1mZWQgcmluZ3MgbGlrZSBTYXR1cm5cdTIwMTlzIEUtUmluZy48L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNwZWMtY2VsbFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzcGVjLWxhYmVsXCI+My4gUHJpbWFyeSBBdG1vc3BoZXJlPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzcGVjLXZhbHVlXCI+RnJvbSBhaXJsZXNzIHJvY2sgdG8gY3J1c2hpbmcgQ09cdTIwODIsIGdvbGRlbiBtZXRoYW5lIGhhemUsIG9yIGh5ZHJvZ2VuIGdhcy48L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNwZWMtY2VsbFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzcGVjLWxhYmVsXCI+NC4gR2VvbG9naWMgU2lnbmF0dXJlPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzcGVjLXZhbHVlXCI+Q3JhdGVycywgc3VsZnVyIHZvbGNhbm9lcywgY3JhY2tlZCBvY2VhbiBpY2UsIG9yIGdpYW50IGNsaWZmcy48L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtbmV4dFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+TmV4dDogSG93IHRvIE1hdGNoIFx1MjE5MjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgYFxuICAgICAgKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYXRsYXNBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLm9wZW5UdXRvcmlhbE1vZGFsKDIpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgICAndHV0b3JpYWwnLFxuICAgICAgICBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJleWVicm93XCI+Q0FSVE9HUkFQSEVSIE9SSUVOVEFUSU9OIFx1MjAyMiBTVEVQIDIgT0YgMjwvcD5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+V2FybXVwIEZpcnN0LCBUaGVuIHRoZSBXaG9sZSBTeXN0ZW08L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICAgPHN0cm9uZz4xLiBUYXAgYSBXb3JsZDwvc3Ryb25nPiBvbiB0aGUgbGVmdCwgdGhlbiA8c3Ryb25nPnRhcCBpdHMgbWF0Y2hpbmcgUGh5c2ljYWwgRmluZ2VycHJpbnQgQ2FyZDwvc3Ryb25nPiBvbiB0aGUgcmlnaHQuPGJyLz48YnIvPlxuICAgICAgICAgIDxzdHJvbmc+Mi4gTm8gaGFyc2ggcGVuYWx0aWVzOjwvc3Ryb25nPiBJZiBhIHBhaXIgZG9lc25cdTIwMTl0IG1hdGNoLCB5b3VcdTIwMTlsbCBnZXQgYSB0YXJnZXRlZCBzY2llbnRpZmljIGNsdWUgdG8gaGVscCB5b3UgZGVkdWNlIHRoZSByaWdodCB3b3JsZC48YnIvPjxici8+XG4gICAgICAgICAgPHN0cm9uZz4zLiBTdGFydCB3aXRoIHRoZSA0IElubmVyIFJvY2t5IFdvcmxkczwvc3Ryb25nPiAoTWVyY3VyeSwgVmVudXMsIEVhcnRoLCBNYXJzKSB0byB1bmxvY2sgdGhlIEZyb3N0IExpbmUsIEdhcyAmIEljZSBHaWFudHMsIE9jZWFuIE1vb25zLCBhbmQgS3VpcGVyIEZvc3NpbHMhXG4gICAgICAgIDwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZhY3QtYm94XCI+XG4gICAgICAgICAgPHN0cm9uZz5UaXA6PC9zdHJvbmc+IFN3aXRjaCB0byA8c3Ryb25nPk9ycmVyeSBNYXA8L3N0cm9uZz4gYW55dGltZSB0byB3YXRjaCB5b3VyIHNvbHZlZCB3b3JsZHMgb3JiaXQgdGhlIFN1biBhbmQgdGFwIGFueSB3b3JsZCB0byBpbnNwZWN0IGl0cyBNdXNldW0gUG9zdGVyIENhcmQuXG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtYmFja1wiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5cdTIxOTAgQmFjazwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJ0dXQtZG9uZVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+U3RhcnQgUm9ja3kgV2FybXVwPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICBgXG4gICAgICApO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1iYWNrJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMub3BlblR1dG9yaWFsTW9kYWwoMSk7XG4gICAgICB9KTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtZG9uZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYXRsYXNBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnNhdmUudHV0b3JpYWxTZWVuID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgY29uc3QgY2ggPSB0aGlzLmN1cnJlbnRDaGFwdGVyKCk7XG4gICAgICAgIGlmICghdGhpcy5zYXZlLnNlZW5DaGFwdGVyQ29uY2VwdHMuaW5jbHVkZXMoY2guaWQpKSB7XG4gICAgICAgICAgdGhpcy5vcGVuQ2hhcHRlckNvbmNlcHRNb2RhbChjaC5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNoYXB0ZXJVbmxvY2tNb2RhbChjb21wbGV0ZWRUaXRsZTogc3RyaW5nLCBuZXh0Q2hhcHRlcklkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0Q2ggPSBDSEFQVEVSUy5maW5kKChjKSA9PiBjLmlkID09PSBuZXh0Q2hhcHRlcklkKSA/PyBDSEFQVEVSU1sxXTtcbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgICdjaGFwdGVyLXVubG9jaycsXG4gICAgICBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJleWVicm93XCI+Wk9ORSBVTkxPQ0tFRCBcdTIwMjIgJHtjb21wbGV0ZWRUaXRsZS50b1VwcGVyQ2FzZSgpfTwvcD5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7bmV4dENoLmNvbmNlcHRUaXRsZX08L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3VidGl0bGVcIj4ke25leHRDaC5jb25jZXB0U3VidGl0bGV9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtuZXh0Q2guY29uY2VwdEJvZHl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZhY3QtYm94XCI+PHN0cm9uZz5LZXkgSW5zaWdodDo8L3N0cm9uZz4gJHtuZXh0Q2guY29uY2VwdEtleUZhY3R9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXBlZWstb3JyZXJ5XCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlZpZXcgT3JyZXJ5PC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tYmVnaW4tbmV4dC1jaFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+QmVnaW4gJHtuZXh0Q2gudGl0bGV9PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICApO1xuICAgIGlmICghdGhpcy5zYXZlLnNlZW5DaGFwdGVyQ29uY2VwdHMuaW5jbHVkZXMobmV4dENoLmlkKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5DaGFwdGVyQ29uY2VwdHMucHVzaChuZXh0Q2guaWQpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIH1cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBlZWstb3JyZXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXRsYXNBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnNldFZpZXdNb2RlKCdvcnJlcnknKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJlZ2luLW5leHQtY2gnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNoYXB0ZXJDb25jZXB0TW9kYWwoY2hhcHRlcklkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IENIQVBURVJTLmZpbmQoKGMpID0+IGMuaWQgPT09IGNoYXB0ZXJJZCkgPz8gQ0hBUFRFUlNbMF07XG4gICAgaWYgKCF0aGlzLnNhdmUuc2VlbkNoYXB0ZXJDb25jZXB0cy5pbmNsdWRlcyhjaC5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuQ2hhcHRlckNvbmNlcHRzLnB1c2goY2guaWQpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHRlcm1DYXJkcyA9IGNoLmNvbmNlcHRUZXJtc1xuICAgICAgLm1hcCgodGlkKSA9PiBHTE9TU0FSWS5maW5kKChnKSA9PiBnLmlkID09PSB0aWQpKVxuICAgICAgLmZpbHRlcihCb29sZWFuKVxuICAgICAgLm1hcChcbiAgICAgICAgKGcpID0+IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7ZyEudGVybX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtnIS5zaG9ydERlZn08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktYW5hbG9neVwiPiR7ZyEuYW5hbG9neX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgICdjb25jZXB0JyxcbiAgICAgIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImV5ZWJyb3dcIj4ke2NoLnRpdGxlLnRvVXBwZXJDYXNlKCl9PC9wPlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjaC5jb25jZXB0VGl0bGV9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLXN1YnRpdGxlXCI+JHtjaC5jb25jZXB0U3VidGl0bGV9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtjaC5jb25jZXB0Qm9keX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZmFjdC1ib3hcIj48c3Ryb25nPlJlYWwtV29ybGQgU2NhbGU6PC9zdHJvbmc+ICR7Y2guY29uY2VwdEtleUZhY3R9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZ3JpZFwiPiR7dGVybUNhcmRzfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jbG9zZS1jb25jZXB0XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5SZWFkeSB0byBDaGFydDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWNvbmNlcHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIG9wZW5Xb3JsZFBvc3Rlck1vZGFsKHdvcmxkSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHc6IFdvcmxkRGF0YSB8IHVuZGVmaW5lZCA9IFdPUkxEU19CWV9JRFt3b3JsZElkXTtcbiAgICBpZiAoIXcpIHJldHVybjtcblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgJ3Bvc3RlcicsXG4gICAgICBgXG4gICAgICA8ZGl2IGNsYXNzPVwicG9zdGVyLWhlcm9cIj5cbiAgICAgICAgPGNhbnZhcyBpZD1cInBvc3Rlci13b3JsZC1jYW52YXNcIiBjbGFzcz1cInBvc3Rlci1oZXJvLWNhbnZhc1wiIHdpZHRoPVwiMjAwXCIgaGVpZ2h0PVwiMjAwXCI+PC9jYW52YXM+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJleWVicm93XCI+JHt3LnpvbmVMYWJlbC50b1VwcGVyQ2FzZSgpfSBcdTIwMjIgJHt3LmRpc3RhbmNlTGFiZWwudG9VcHBlckNhc2UoKX08L3A+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3cubmFtZX08L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3VidGl0bGVcIj4ke3cuc3VidGl0bGV9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInBvc3Rlci1zcGVjc1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3BlYy1jZWxsXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzcGVjLWxhYmVsXCI+UmVhbC1Xb3JsZCBEZW5zaXR5PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3BlYy12YWx1ZVwiPjxzdHJvbmc+JHt3LmRlbnNpdHkudG9GaXhlZCgyKX0gZy9jbVx1MDBCMzwvc3Ryb25nPiBcdTIwMTQgJHt3LmRlbnNpdHlOb3RlfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjLWNlbGxcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtbGFiZWxcIj5NZWFuIFJhZGl1czwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtdmFsdWVcIj48c3Ryb25nPiR7dy5yYWRpdXNLbS50b0xvY2FsZVN0cmluZygpfSBrbTwvc3Ryb25nPiAoJHt3LmtpbmQgPT09ICdwbGFuZXQnID8gJ1BsYW5ldCcgOiAnRmxhZ3NoaXAgTW9vbid9KTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjLWNlbGxcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtbGFiZWxcIj5SaW5nIFN5c3RlbTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtdmFsdWVcIj4ke3cucmluZ3N9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNwZWMtY2VsbFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3BlYy1sYWJlbFwiPlByaW1hcnkgQXRtb3NwaGVyZTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtdmFsdWVcIj4ke3cuYXRtb3NwaGVyZX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZmFjdC1ib3hcIj5cbiAgICAgICAgPHN0cm9uZz5HZW9sb2dpYyBTaWduYXR1cmU6PC9zdHJvbmc+ICR7dy5nZW9sb2d5fVxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPHN0cm9uZz5TeXN0ZW0gQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHt3LnN5c3RlbUxpbmt9PGJyLz48YnIvPlxuICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgRXhwbG9yYXRpb246PC9zdHJvbmc+ICR7dy5taXNzaW9uTm90ZX1cbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tY2xvc2UtcG9zdGVyXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5SZXR1cm4gdG8gQXRsYXM8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgYFxuICAgICk7XG5cbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9zdGVyLXdvcmxkLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShnZXRQbGFuZXRTcHJpdGUody5pZCwgMjAwKSwgMCwgMCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1wb3N0ZXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbXNIdG1sID0gR0xPU1NBUlkubWFwKFxuICAgICAgKGcpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCIgc3R5bGU9XCJjb2xvcjoke2cuYWNjZW50Q29sb3J9XCI+JHtnLnRlcm19PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2cuc2hvcnREZWZ9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1hbmFsb2d5XCI+RXZlcnlkYXkgQW5hbG9neTogJHtnLmFuYWxvZ3l9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgXG4gICAgKS5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgJ2dsb3NzYXJ5JyxcbiAgICAgIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImV5ZWJyb3dcIj5QTEFJTi1MQU5HVUFHRSBGSUVMRCBHTE9TU0FSWTwvcD5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkhvdyBPdXIgU29sYXIgU3lzdGVtIENvbm5lY3RzPC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1ncmlkXCI+JHtpdGVtc0h0bWx9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNsb3NlLWdsb3NzYXJ5XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5DbG9zZSBHbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXRsYXNBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HcmFuZENvbXBsZXRpb25Nb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBhY2N1cmFjeSA9XG4gICAgICB0aGlzLnNhdmUuYXR0ZW1wdHMgPiAwXG4gICAgICAgID8gTWF0aC5yb3VuZCgodGhpcy5zYXZlLmNvcnJlY3RNYXRjaGVzIC8gdGhpcy5zYXZlLmF0dGVtcHRzKSAqIDEwMClcbiAgICAgICAgOiAxMDA7XG4gICAgY29uc3QgcmFuayA9XG4gICAgICBhY2N1cmFjeSA+PSA5MFxuICAgICAgICA/ICdHcmFuZCBNYXN0ZXIgQ2FydG9ncmFwaGVyJ1xuICAgICAgICA6IGFjY3VyYWN5ID49IDc1XG4gICAgICAgICAgPyAnU2VuaW9yIFBsYW5ldGFyeSBBc3Ryb25vbWVyJ1xuICAgICAgICAgIDogJ1NvbGFyIFN5c3RlbSBFeHBsb3Jlcic7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgICd2aWN0b3J5JyxcbiAgICAgIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImV5ZWJyb3dcIj5HUkFORCBDT01QQVJBVElWRSBBVExBUyBDT01QTEVURSBcdTIwMjIgMTggLyAxOCBXT1JMRFM8L3A+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5UaGUgU29sYXIgU3lzdGVtIFVuaXRlZCE8L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3VidGl0bGVcIj5SYW5rIEVhcm5lZDogJHtyYW5rfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICBZb3UgaGF2ZSBjYXRhbG9nZWQgZXZlcnkgcGxhbmV0IGFuZCBmbGFnc2hpcCBtb29uXHUyMDE0Y29ubmVjdGluZyA8c3Ryb25nPlNvbGFyIFdpbmQ8L3N0cm9uZz4gaW5zaWRlIHRoZSA8c3Ryb25nPkZyb3N0IExpbmU8L3N0cm9uZz4sIDxzdHJvbmc+Sm92aWFuIFNoZXBoZXJkaW5nPC9zdHJvbmc+LCA8c3Ryb25nPlRpZGFsLUhlYXRlZCBPY2VhbiBNb29uczwvc3Ryb25nPiwgYW5kIGZyb3plbiA8c3Ryb25nPkt1aXBlciBGb3NzaWxzPC9zdHJvbmc+IGludG8gb25lIHJvdGF0aW5nIGNvc21pYyBwb3J0cmFpdCFcbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJwb3N0ZXItc3BlY3NcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNwZWMtY2VsbFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3BlYy1sYWJlbFwiPkZpbmFsIFNjb3JlPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3BlYy12YWx1ZVwiPjxzdHJvbmc+JHt0aGlzLnNhdmUuc2NvcmV9PC9zdHJvbmc+IChCZXN0OiAke3RoaXMuc2F2ZS5iZXN0U2NvcmV9KTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjLWNlbGxcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtbGFiZWxcIj5NYXRjaGluZyBBY2N1cmFjeTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwZWMtdmFsdWVcIj48c3Ryb25nPiR7YWNjdXJhY3l9JTwvc3Ryb25nPiAoJHt0aGlzLnNhdmUuY29ycmVjdE1hdGNoZXN9IC8gJHt0aGlzLnNhdmUuYXR0ZW1wdHN9IHRyaWVzKTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tcGxheS1hZ2FpblwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5QbGF5IEFnYWluPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tZXhwbG9yZS1vcnJlcnlcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkV4cGxvcmUgUm90YXRpbmcgT3JyZXJ5PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXRsYXNBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3RXhwZWRpdGlvbigpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXhwbG9yZS1vcnJlcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdGxhc0F1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuc2V0Vmlld01vZGUoJ29ycmVyeScpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyA2MEZQUyBBTklNQVRJT04gTE9PUCAmIFdJTkRPVy5HQU1FIEhBTkRMRVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgdGljayA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IHRoaXMubGFzdFRpbWVzdGFtcCA/ICh0cyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwIDogMSAvIDYwO1xuICAgICAgdGhpcy5sYXN0VGltZXN0YW1wID0gdHM7XG4gICAgICB0aGlzLm9ycmVyeS5zdGVwKGR0KTtcbiAgICAgIHRoaXMub3JyZXJ5LnJlbmRlcigpO1xuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFwcCA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIGNvbnN0IGNoID0gYXBwLmN1cnJlbnRDaGFwdGVyKCk7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBhcHAuc2NyZWVuLFxuICAgICAgICAgIHZpZXdNb2RlOiBhcHAudmlld01vZGUsXG4gICAgICAgICAgc2NvcmU6IGFwcC5zYXZlLnNjb3JlLFxuICAgICAgICAgIGJlc3RTY29yZTogYXBwLnNhdmUuYmVzdFNjb3JlLFxuICAgICAgICAgIGxpdmVzOiAzLFxuICAgICAgICAgIHN0cmVhazogYXBwLnNhdmUuc3RyZWFrLFxuICAgICAgICAgIHNvbHZlZENvdW50OiBhcHAuc2F2ZS5zb2x2ZWRJZHMubGVuZ3RoLFxuICAgICAgICAgIHRvdGFsV29ybGRzOiBXT1JMRFMubGVuZ3RoLFxuICAgICAgICAgIGNoYXB0ZXI6IGNoLmlkLFxuICAgICAgICAgIGNoYXB0ZXJUaXRsZTogY2gudGl0bGUsXG4gICAgICAgICAgc2VsZWN0ZWRXb3JsZElkOiBhcHAuc2VsZWN0ZWRXb3JsZElkLFxuICAgICAgICAgIHNlbGVjdGVkQ2FyZElkOiBhcHAuc2VsZWN0ZWRDYXJkSWQsXG4gICAgICAgICAgbW9kYWxPcGVuOiBhcHAubW9kYWxPcGVuLFxuICAgICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwLCByYW5rOiAnQ2FydG9ncmFwaGVyJyB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgYXBwLm9ycmVyeS5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBhcHAub3JyZXJ5LnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBhcHAub3JyZXJ5LnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIGFwcC5vcnJlcnkuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzdGFydE5ld0dhbWUoKSB7XG4gICAgICAgIGFwcC5zdGFydE5ld0V4cGVkaXRpb24oKTtcbiAgICAgIH0sXG4gICAgICBzb2x2ZUN1cnJlbnRXb3JsZCh3b3JsZElkPzogc3RyaW5nKSB7XG4gICAgICAgIGNvbnN0IGNoID0gYXBwLmN1cnJlbnRDaGFwdGVyKCk7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9XG4gICAgICAgICAgd29ybGRJZCA/PyBjaC53b3JsZElkcy5maW5kKChpZCkgPT4gIWFwcC5zYXZlLnNvbHZlZElkcy5pbmNsdWRlcyhpZCkpO1xuICAgICAgICBpZiAoIXRhcmdldCB8fCBhcHAuc2F2ZS5zb2x2ZWRJZHMuaW5jbHVkZXModGFyZ2V0KSkgcmV0dXJuIGZhbHNlO1xuICAgICAgICBhcHAuZXZhbHVhdGVNYXRjaCh0YXJnZXQsIHRhcmdldCk7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfSxcbiAgICAgIHNldFZpZXdNb2RlKG1vZGU6IFZpZXdNb2RlKSB7XG4gICAgICAgIGFwcC5zZXRWaWV3TW9kZShtb2RlKTtcbiAgICAgIH0sXG4gICAgICBpbnNwZWN0V29ybGQod29ybGRJZDogc3RyaW5nKSB7XG4gICAgICAgIGFwcC5vcGVuV29ybGRQb3N0ZXJNb2RhbCh3b3JsZElkKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCBBUEkgaXMgdW5hdmFpbGFibGVcbiAgfVxuICBjb25zdCBhcHAgPSBuZXcgQ29zbWljQXRsYXNBcHAoKTtcbiAgYXdhaXQgYXBwLmluaXQoKTtcbn1cblxudm9pZCBib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FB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LFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxJQUNoQjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNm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
