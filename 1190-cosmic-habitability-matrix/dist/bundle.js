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
  var TRACKS = {
    bgm: "assets/audio/bgm_space.mp3",
    click: "assets/audio/ui_click.wav",
    launch: "assets/audio/launch_probe.wav",
    advance: "assets/audio/year_advance.wav",
    breakthrough: "assets/audio/breakthrough.wav",
    hazard: "assets/audio/hazard_alert.wav",
    repair: "assets/audio/repair_probe.wav",
    victory: "assets/audio/victory.wav"
  };
  var SoundController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.7,
        muteStorageKey: "chm_audio_muted",
        defaultSfxMinGapMs: 45
      });
    }
    isMuted() {
      return this.manager.isMuted();
    }
    async unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.manager.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key) {
      if (!this.loaded) return;
      this.manager.playSfx(key, { volume: 0.72, jitter: 0.04 });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
  };

  // src/data.ts
  var WORLD_ORDER = [
    "mars",
    "europa",
    "enceladus",
    "titan",
    "venus"
  ];
  var WORLDS = {
    mars: {
      id: "mars",
      name: "Mars",
      subtitle: "Red Desert & Subsurface Brines",
      spritePath: "assets/sprites/mars.png",
      accessDifficulty: "Easy",
      transitYears: 1,
      hazardChance: 0.16,
      hazardName: "Global Dust Storm",
      hazardDesc: "Fine Martian dust blankets solar panels and stalls surface instruments.",
      trueScores: { solvent: 60, chnops: 74, energy: 66 },
      initialEstimates: { solvent: 42, chnops: 48, energy: 50 },
      solventNote: "Ancient riverbeds + salty underground brines & polar ice.",
      chnopsNote: "All CHNOPS elements found in rocks & simple organic molecules.",
      energyNote: "Sunlight at surface + chemical mineral reactions underground.",
      pros: ["Fast 1-year travel time", "Proven rover & lander tech", "Ancient lakebeds preserved"],
      cons: ["Thin freezing atmosphere", "Harsh UV radiation on surface", "Liquid water mostly buried"],
      accentColor: "#f97316"
    },
    europa: {
      id: "europa",
      name: "Europa",
      subtitle: "Jupiter\u2019s Global Ocean Moon",
      spritePath: "assets/sprites/europa.png",
      accessDifficulty: "Hard",
      transitYears: 3,
      hazardChance: 0.28,
      hazardName: "Jupiter Radiation Spike",
      hazardDesc: "Intense radiation belts around Jupiter scramble unshielded probe electronics.",
      trueScores: { solvent: 96, chnops: 78, energy: 88 },
      initialEstimates: { solvent: 65, chnops: 40, energy: 48 },
      solventNote: "Global salty liquid water ocean\u2014twice Earth\u2019s ocean volume!",
      chnopsNote: "Comet impacts & ocean-rock chemistry supply key organic ingredients.",
      energyNote: "Jupiter\u2019s gravity flexes Europa (tidal heating) powering seafloor vents.",
      pros: ["Huge salty liquid ocean", "Strong tidal heating energy", "Ocean touches rocky seafloor"],
      cons: ["Intense Jupiter radiation", "Thick 15\u201325 km ice shell", "Long 3-year journey"],
      accentColor: "#38bdf8"
    },
    enceladus: {
      id: "enceladus",
      name: "Enceladus",
      subtitle: "Saturn\u2019s Geyser-Plume Moon",
      spritePath: "assets/sprites/enceladus.png",
      accessDifficulty: "Medium",
      transitYears: 3,
      hazardChance: 0.14,
      hazardName: "Cryo-Geyser Surge",
      hazardDesc: "High-speed ice crystals from tiger-stripe vents buffet low-altitude orbiters.",
      trueScores: { solvent: 94, chnops: 92, energy: 94 },
      initialEstimates: { solvent: 62, chnops: 52, energy: 54 },
      solventNote: "Warm salty subsurface ocean spraying directly into space!",
      chnopsNote: "Complex organics, hydrogen & phosphorus detected in plumes.",
      energyNote: "Confirmed hydrothermal vents mixing hot rock with ocean water.",
      pros: ["Free ocean samples via plumes!", "Confirmed hydrothermal energy", "Low radiation environment"],
      cons: ["Distant 3-year Saturn trip", "Small moon with weak gravity", "Very dim sunlight (-200\xB0C surface)"],
      accentColor: "#67e8f9"
    },
    titan: {
      id: "titan",
      name: "Titan",
      subtitle: "Golden Haze & Methane Lakes",
      spritePath: "assets/sprites/titan.png",
      accessDifficulty: "Hard",
      transitYears: 4,
      hazardChance: 0.18,
      hazardName: "Cryogenic Methane Squall",
      hazardDesc: "Dense icy hydrocarbon winds and haze disrupt optical comms and sensors.",
      trueScores: { solvent: 76, chnops: 97, energy: 64 },
      initialEstimates: { solvent: 46, chnops: 60, energy: 38 },
      solventNote: "Liquid methane/ethane lakes on surface + deep water ocean below.",
      chnopsNote: "Richest organic chemistry lab in the Solar System!",
      energyNote: "Dim sunlight drives atmospheric chemistry; chemical gradients at surface.",
      pros: ["Abundant organic molecules", "Thick protective atmosphere", "Two liquid solvents (methane & water)"],
      cons: ["Longest 4-year transit", "Extreme cold (-179\xB0C)", "Very low solar energy"],
      accentColor: "#fbbf24"
    },
    venus: {
      id: "venus",
      name: "Venus Clouds",
      subtitle: "Temperate 50 km Cloud Deck",
      spritePath: "assets/sprites/venus.png",
      accessDifficulty: "Medium",
      transitYears: 1,
      hazardChance: 0.24,
      hazardName: "Sulfuric Acid Turbulence",
      hazardDesc: "Corrosive 300 km/h cloud gusts wear down balloon envelopes and sensors.",
      trueScores: { solvent: 42, chnops: 56, energy: 82 },
      initialEstimates: { solvent: 28, chnops: 34, energy: 58 },
      solventNote: "Acidic droplets at 50 km altitude\u2014Earth-like temperature, very low water.",
      chnopsNote: "Carbon, sulfur & nitrogen present, but harsh acid breaks fragile molecules.",
      energyNote: "Abundant sunlight and active chemical gradients in cloud layers.",
      pros: ["Fast 1-year travel time", "Earth-like temp & pressure at 50 km", "Strong solar energy"],
      cons: ["Concentrated sulfuric acid clouds", "Crushing 465\xB0C surface below", "Very scarce liquid water"],
      accentColor: "#fde047"
    }
  };
  var PROBES = [
    {
      id: "orbiter",
      name: "Recon Orbiter",
      cost: 150,
      repRequired: 0,
      confidencePerYear: 18,
      solventBoost: 1,
      chnopsBoost: 0.9,
      energyBoost: 0.9,
      bonusWorlds: ["mars", "venus"],
      shortTag: "Fast Survey",
      description: "Maps terrain, ice shells, and atmospheric chemistry from orbit."
    },
    {
      id: "lander",
      name: "Surface Lander",
      venusName: "Cloud Aerobot Balloon",
      cost: 220,
      repRequired: 0,
      confidencePerYear: 24,
      solventBoost: 1.15,
      chnopsBoost: 1.1,
      energyBoost: 1,
      bonusWorlds: ["mars", "venus", "titan"],
      shortTag: "Direct Sample",
      description: "Samples surface soil or floats in Venus clouds to test local habitability."
    },
    {
      id: "spectrometer",
      name: "Mass Spectrometer",
      cost: 260,
      repRequired: 0,
      confidencePerYear: 26,
      solventBoost: 1,
      chnopsBoost: 1.4,
      energyBoost: 1,
      bonusWorlds: ["enceladus", "titan"],
      shortTag: "CHNOPS Hunter",
      description: "Weighs molecules in plumes or air to spot complex CHNOPS organics.",
      unlockConcept: "spectroscopy"
    },
    {
      id: "radar",
      name: "Ice-Penetrating Radar",
      cost: 320,
      repRequired: 30,
      confidencePerYear: 30,
      solventBoost: 1.45,
      chnopsBoost: 0.95,
      energyBoost: 1.35,
      bonusWorlds: ["europa", "enceladus", "mars"],
      shortTag: "Ocean Mapper",
      description: "Sends radio waves through miles of ice to measure oceans & tidal heat.",
      unlockConcept: "ice_radar"
    },
    {
      id: "rtg_lab",
      name: "Shielded RTG Lab",
      cost: 380,
      repRequired: 45,
      confidencePerYear: 32,
      solventBoost: 1.2,
      chnopsBoost: 1.25,
      energyBoost: 1.3,
      bonusWorlds: ["europa", "titan", "mars"],
      hazardImmune: true,
      shortTag: "Hazard-Proof",
      description: "Nuclear-powered, radiation-hardened lab that keeps working through storms & radiation.",
      unlockConcept: "radiation_shielding"
    },
    {
      id: "cryo_sub",
      name: "Cryo-Submersible",
      cost: 480,
      repRequired: 70,
      confidencePerYear: 42,
      solventBoost: 1.5,
      chnopsBoost: 1.5,
      energyBoost: 1.5,
      bonusWorlds: ["europa", "enceladus", "titan"],
      hazardImmune: true,
      shortTag: "Definitive Life Search",
      description: "Deep drill & ocean explorer built to search directly for microbial life signs.",
      unlockConcept: "extremophiles"
    }
  ];
  var PROBE_BY_ID = PROBES.reduce(
    (acc, p) => {
      acc[p.id] = p;
      return acc;
    },
    {}
  );
  var BREAKTHROUGHS = [
    {
      id: "mars_brines",
      worldId: "mars",
      title: "Seasonal Subsurface Brines Mapped",
      summary: "Radar and lander data confirm salty underground water pockets shielded from harsh UV rays.",
      minConfidence: 45,
      repReward: 14,
      scoreReward: 220,
      budgetBonus: 70
    },
    {
      id: "mars_biosig",
      worldId: "mars",
      title: "Ancient Lakebed Organic Archive",
      summary: "Deep core samples reveal preserved complex carbon chains in 3.5-billion-year-old mudstones.",
      minConfidence: 85,
      repReward: 20,
      scoreReward: 380,
      budgetBonus: 110
    },
    {
      id: "europa_ocean",
      worldId: "europa",
      title: "Global Salty Ocean Profiled",
      summary: "Magnetic and radar sweeps confirm a 100 km deep salty ocean flexing under Europa\u2019s ice.",
      minConfidence: 45,
      repReward: 18,
      scoreReward: 300,
      budgetBonus: 90
    },
    {
      id: "europa_vents",
      worldId: "europa",
      title: "Seafloor Hydrothermal Plume Confirmed",
      summary: "Tidal heating drives warm mineral chimneys on Europa\u2019s ocean floor\u2014an ideal energy gradient!",
      minConfidence: 85,
      repReward: 26,
      scoreReward: 520,
      budgetBonus: 150
    },
    {
      id: "enceladus_plume",
      worldId: "enceladus",
      title: "Phosphorus & Complex Organics in Plumes",
      summary: "Flying through Enceladus\u2019s south-pole geysers detects all six CHNOPS life elements!",
      minConfidence: 45,
      repReward: 20,
      scoreReward: 340,
      budgetBonus: 100
    },
    {
      id: "enceladus_vents",
      worldId: "enceladus",
      title: "Active Alkaline Hydrothermal Vents",
      summary: "Molecular hydrogen and silica nanoparticles prove warm, life-friendly seafloor vents right now.",
      minConfidence: 85,
      repReward: 28,
      scoreReward: 540,
      budgetBonus: 160
    },
    {
      id: "titan_chemistry",
      worldId: "titan",
      title: "Prebiotic Haze & Methane Cycle Mapped",
      summary: "Mass spectrometry uncovers nitrogen-rich organic building blocks raining into Titan\u2019s seas.",
      minConfidence: 45,
      repReward: 18,
      scoreReward: 310,
      budgetBonus: 95
    },
    {
      id: "titan_cell",
      worldId: "titan",
      title: "Exotic Cryo-Membrane Chemistry Found",
      summary: "Scientists discover molecules that could form cell-like bubbles even in -179\xB0C liquid methane!",
      minConfidence: 85,
      repReward: 24,
      scoreReward: 460,
      budgetBonus: 140
    },
    {
      id: "venus_clouds",
      worldId: "venus",
      title: "Temperate Cloud Deck Surveyed",
      summary: "Aerobot balloons confirm Earth-like 25\xB0C temperatures and 1-bar pressure 50 km above Venus.",
      minConfidence: 45,
      repReward: 14,
      scoreReward: 230,
      budgetBonus: 75
    },
    {
      id: "venus_redox",
      worldId: "venus",
      title: "Cloud-Layer Chemical Energy Gradient",
      summary: "Sunlight and sulfur-iron chemistry create usable energy niches inside Venus\u2019s upper haze.",
      minConfidence: 85,
      repReward: 18,
      scoreReward: 340,
      budgetBonus: 100
    }
  ];
  var CONCEPTS = {
    solvent: {
      id: "solvent",
      term: "Liquid Solvent",
      plainDefinition: "A liquid\u2014usually water\u2014that dissolves nutrients and lets molecules bump together to build living cells.",
      whyItMatters: "Without a liquid medium, chemistry happens too slowly for life. Europa and Enceladus have huge liquid water oceans, while Titan even has liquid methane lakes!",
      realWorldExample: 'Earth life uses liquid water inside every cell, which is why NASA\u2019s classic motto is "Follow the Water."'
    },
    chnops: {
      id: "chnops",
      term: "CHNOPS Organic Chemistry",
      plainDefinition: "The six superstar chemical elements of life: Carbon, Hydrogen, Nitrogen, Oxygen, Phosphorus, and Sulfur.",
      whyItMatters: "These six elements snap together to form DNA, proteins, and cell walls. Finding all six\u2014especially Phosphorus\u2014is a huge astrobiology milestone!",
      realWorldExample: "The Cassini spacecraft detected Carbon, Hydrogen, Nitrogen, Oxygen, and Phosphorus inside Enceladus\u2019s icy plumes."
    },
    energy_gradient: {
      id: "energy_gradient",
      term: "Energy Gradients",
      plainDefinition: "A difference in energy (like hot vs. cold water, or sunlight vs. chemical reactions) that microbes can tap to stay alive.",
      whyItMatters: "Even with water and organics, life needs a power source! Deep ocean worlds without sunlight rely on chemical energy from seafloor hydrothermal vents.",
      realWorldExample: "Deep-sea microbes on Earth thrive near pitch-black volcanic vents using chemical energy instead of sunlight."
    },
    transit_window: {
      id: "transit_window",
      term: "Orbital Transit Time",
      plainDefinition: "How many years a spacecraft takes to coast from Earth to another planet or moon along a fuel-saving curved orbit.",
      whyItMatters: "Mars and Venus are only ~1 year away, so you get fast results. Jupiter (3 yrs) and Saturn (3\u20134 yrs) require long-term planning in a 20-year budget!",
      realWorldExample: "NASA\u2019s Europa Clipper takes over 5 years using gravity assists to reach Jupiter\u2019s icy moon."
    },
    spectroscopy: {
      id: "spectroscopy",
      term: "Mass Spectrometry",
      plainDefinition: 'A scientific "molecular scale" that weighs tiny particles of gas or ice to identify the exact chemicals inside.',
      whyItMatters: "It lets a probe fly through Enceladus\u2019s geysers or sniff Titan\u2019s haze and immediately spot CHNOPS organic building blocks without even landing.",
      realWorldExample: "Mass spectrometers on the Curiosity rover and Cassini orbiter discovered organic molecules on Mars and Enceladus."
    },
    peer_review: {
      id: "peer_review",
      term: "Peer-Reviewed Breakthrough",
      plainDefinition: "Before announcing a big discovery, other independent scientists double-check the data to be sure it is solid.",
      whyItMatters: "Publishing verified breakthroughs earns public trust and Agency Reputation, unlocking bigger budgets and next-generation deep-space probes!",
      realWorldExample: "Astrobiology teams publish findings in journals like Nature and Science before funding agencies approve flagship missions."
    },
    radiation_shielding: {
      id: "radiation_shielding",
      term: "Radiation Shielding & RTGs",
      plainDefinition: "Thick metal vaults protect electronics from high-energy space particles, while Radioisotope Thermoelectric Generators (RTGs) provide steady nuclear warmth and power.",
      whyItMatters: "Jupiter\u2019s magnetic field traps fierce radiation around Europa, and sunlight at Saturn is 100\xD7 weaker than on Earth\u2014so Shielded RTG Labs keep working!",
      realWorldExample: "Both the Curiosity/Perseverance Mars rovers and the Voyager probes run on reliable RTG nuclear batteries."
    },
    ice_radar: {
      id: "ice_radar",
      term: "Ice-Penetrating Radar",
      plainDefinition: "A radio-wave scanner that bounces signals through miles of solid ice to reveal hidden liquid oceans underneath.",
      whyItMatters: "Europa\u2019s crust is 15\u201325 km thick! Radar maps thin spots in the ice where warm ocean water rises close to the surface.",
      realWorldExample: "Scientists use ice-penetrating radar over Antarctica to map subglacial lakes\u2014and the same tech flies on Europa Clipper."
    },
    tidal_heating: {
      id: "tidal_heating",
      term: "Tidal Heating",
      plainDefinition: "Gravity from a giant planet (like Jupiter or Saturn) stretches and squeezes a moon\u2019s interior, creating friction heat.",
      whyItMatters: "Even far from the Sun where space is freezing, tidal heating keeps Europa\u2019s and Enceladus\u2019s underground oceans warm and liquid!",
      realWorldExample: "Bend a metal paperclip back and forth and it gets warm\u2014tidal heating warms entire icy moons the same way."
    },
    extremophiles: {
      id: "extremophiles",
      term: "Extremophiles",
      plainDefinition: "Tough microscopic life forms that thrive in extreme heat, freezing ice, crushing ocean pressure, or strong acid.",
      whyItMatters: "Studying Earth\u2019s extremophiles teaches astrobiologists where alien microbes could survive on Mars, Europa, Enceladus, Titan, or Venus clouds.",
      realWorldExample: "Microbes live inside boiling Yellowstone hot springs, Antarctic ice lakes, and deep ocean vents."
    }
  };
  var TUTORIAL_STEPS = [
    {
      kicker: "Step 1 of 4 \xB7 Mission Briefing",
      title: "Welcome, Chief Astrobiology Strategist!",
      body: "You have 20 years and an annual space-agency budget to rank five Solar System worlds\u2014Mars, Europa, Enceladus, Titan, and Venus Clouds\u2014for their potential to host alien microbes.",
      tip: "Click any of the 5 world cards in the Matrix to inspect its pros, cons, and deploy scientific probes."
    },
    {
      kicker: "Step 2 of 4 \xB7 The 3 Ingredients of Life",
      title: "Follow Water, Chemistry & Energy",
      body: "Every world is scored on three universal glowing meters: Liquid Solvent (Cyan), CHNOPS Organic Chemistry (Emerald), and Energy Gradients (Amber). Early scores are rough estimates\u2014probes uncover the real numbers!",
      tip: "Tap any meter name in the Matrix header or open the Glossary anytime for plain K-12 definitions."
    },
    {
      kicker: "Step 3 of 4 \xB7 Real-World Mission Flow",
      title: "Propose \u2192 Transit \u2192 Data \u2192 Breakthroughs",
      body: "Spend your annual budget to launch probes. Distant moons like Europa and Titan take 3\u20134 years of transit before collecting data. High data confidence unlocks Peer-Reviewed Breakthroughs!",
      tip: "Publishing Breakthroughs boosts your Agency Reputation, which unlocks advanced probes (Ice Radar, Shielded RTG Lab, Cryo-Submersible) and increases your yearly budget."
    },
    {
      kicker: "Step 4 of 4 \xB7 Hazards & Strategy",
      title: "Plan Around Access Difficulty & Hazards",
      body: "Close worlds (Mars, Venus) give fast early Reputation, while outer ocean moons (Europa, Enceladus, Titan) hold the biggest discoveries. Watch out for dust storms, radiation spikes, and acid turbulence!",
      tip: "You can repair damaged probes or launch hazard-proof Shielded RTG Labs once you reach 45 Reputation. Good luck, Strategist!"
    }
  ];

  // src/canvas.ts
  var SpaceCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    mode = "title";
    bgImg = null;
    planetImgs = {};
    stars = [];
    particles = [];
    arcs = [];
    onResizeBound;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.initStars();
      this.loadImages();
      this.onResizeBound = () => this.resize();
      this.resize();
      window.addEventListener("resize", this.onResizeBound);
    }
    initStars() {
      this.stars = [];
      for (let i = 0; i < 95; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.7 + Math.random() * 1.6,
          alpha: 0.25 + Math.random() * 0.65,
          speed: 0.8 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    loadImages() {
      const bg = new Image();
      bg.src = "assets/backgrounds/space_backdrop.png";
      bg.onload = () => {
        this.bgImg = bg;
      };
      for (const id of WORLD_ORDER) {
        const img = new Image();
        img.src = WORLDS[id].spritePath;
        img.onload = () => {
          this.planetImgs[id] = img;
        };
      }
    }
    setMode(mode) {
      this.mode = mode;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    triggerLaunchFx(worldIndex, color) {
      const startX = this.width * 0.5;
      const startY = this.height * 0.92;
      const targetX = this.width * (0.14 + worldIndex * 0.14);
      const targetY = this.height * 0.42;
      this.arcs.push({
        x0: startX,
        y0: startY,
        x1: targetX,
        y1: targetY,
        progress: 0,
        color
      });
    }
    triggerBurst(color, count = 28) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.45;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * 0.3;
        const speed = 70 + Math.random() * 190;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.55,
          color,
          size: 2.5 + Math.random() * 3.5
        });
      }
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      this.time += clamped;
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        this.arcs[i].progress += clamped * 1.15;
        if (this.arcs[i].progress >= 1.25) {
          this.arcs.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clamped;
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vx *= 0.97;
        p.vy *= 0.97;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#060b18";
      ctx.fillRect(0, 0, w, h);
      if (this.bgImg && this.bgImg.naturalWidth > 0) {
        const scale = Math.max(w / this.bgImg.naturalWidth, h / this.bgImg.naturalHeight);
        const dw = this.bgImg.naturalWidth * scale;
        const dh = this.bgImg.naturalHeight * scale;
        const dx = (w - dw) * 0.5;
        const dy = (h - dh) * 0.5;
        ctx.globalAlpha = 0.86;
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
      for (const s of this.stars) {
        const twinkle = 0.45 + 0.55 * Math.sin(this.time * s.speed + s.phase);
        ctx.fillStyle = `rgba(215, 238, 255, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      const cx = w * 0.5;
      const cy = this.mode === "title" ? h * 0.52 : h * 1.05;
      const maxR = Math.max(w, h) * 0.72;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * i / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      if (this.mode === "title") {
        const radiusX = Math.min(w * 0.39, 430);
        const radiusY = Math.min(h * 0.33, 210);
        const planetSize = Math.max(54, Math.min(96, Math.min(w, h) * 0.13));
        WORLD_ORDER.forEach((id, idx) => {
          const img = this.planetImgs[id];
          if (!img) return;
          const angle = idx / WORLD_ORDER.length * Math.PI * 2 + this.time * 0.14;
          const px = cx + Math.cos(angle) * radiusX;
          const py = h * 0.5 + Math.sin(angle) * radiusY;
          const depthScale = 0.84 + 0.22 * Math.sin(angle);
          const sz = planetSize * depthScale;
          ctx.save();
          ctx.globalAlpha = 0.72 + 0.28 * ((Math.sin(angle) + 1) * 0.5);
          ctx.drawImage(img, px - sz * 0.5, py - sz * 0.5, sz, sz);
          ctx.restore();
        });
      }
      for (const arc of this.arcs) {
        const t = Math.min(1, arc.progress);
        const mx = (arc.x0 + arc.x1) * 0.5;
        const my = Math.min(arc.y0, arc.y1) - 110;
        ctx.save();
        ctx.strokeStyle = arc.color;
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, arc.progress - 0.85) * 2.5) * 0.75;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(arc.x0, arc.y0);
        ctx.quadraticCurveTo(mx, my, arc.x1, arc.y1);
        ctx.stroke();
        ctx.setLineDash([]);
        const omt = 1 - t;
        const px = omt * omt * arc.x0 + 2 * omt * t * mx + t * t * arc.x1;
        const py = omt * omt * arc.y0 + 2 * omt * t * my + t * t * arc.y1;
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = arc.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    dispose() {
      window.removeEventListener("resize", this.onResizeBound);
    }
  };

  // src/simulation.ts
  var MAX_YEARS = 20;
  var REPAIR_COST = 80;
  function createInitialWorlds() {
    const result = {};
    for (const id of WORLD_ORDER) {
      const cfg = WORLDS[id];
      result[id] = {
        id,
        confidence: 10,
        discovered: { ...cfg.initialEstimates },
        probes: [],
        publishedBreakthroughs: [],
        readyBreakthroughs: [],
        activeHazard: null
      };
    }
    return result;
  }
  function createInitialState(bestScore = 0, hasSavedCampaign = false) {
    return {
      screen: "title",
      year: 1,
      maxYears: MAX_YEARS,
      budget: 450,
      reputation: 10,
      score: 0,
      bestScore,
      selectedWorldId: "mars",
      worlds: createInitialWorlds(),
      tutorialOpen: false,
      tutorialStep: 0,
      tutorialCompleted: false,
      seenConcepts: [],
      activeConceptPopup: null,
      yearReport: null,
      glossaryOpen: false,
      muted: false,
      totalProbesLaunched: 0,
      totalBreakthroughs: 0,
      hazardsSurvived: 0,
      hasSavedCampaign,
      toastText: null
    };
  }
  function hydrateStateFromSave(save, bestScore, muted) {
    const base = createInitialState(bestScore, true);
    const worlds = createInitialWorlds();
    if (save.worlds && typeof save.worlds === "object") {
      for (const id of WORLD_ORDER) {
        const w = save.worlds[id];
        if (!w) continue;
        worlds[id] = {
          id,
          confidence: Number.isFinite(w.confidence) ? Math.max(0, Math.min(100, w.confidence)) : 10,
          discovered: {
            solvent: Number.isFinite(w.discovered?.solvent) ? w.discovered.solvent : WORLDS[id].initialEstimates.solvent,
            chnops: Number.isFinite(w.discovered?.chnops) ? w.discovered.chnops : WORLDS[id].initialEstimates.chnops,
            energy: Number.isFinite(w.discovered?.energy) ? w.discovered.energy : WORLDS[id].initialEstimates.energy
          },
          probes: Array.isArray(w.probes) ? w.probes : [],
          publishedBreakthroughs: Array.isArray(w.publishedBreakthroughs) ? w.publishedBreakthroughs : [],
          readyBreakthroughs: Array.isArray(w.readyBreakthroughs) ? w.readyBreakthroughs : [],
          activeHazard: typeof w.activeHazard === "string" ? w.activeHazard : null
        };
      }
    }
    return {
      ...base,
      screen: "playing",
      year: Number.isFinite(save.year) ? Math.max(1, Math.min(MAX_YEARS, save.year)) : 1,
      budget: Number.isFinite(save.budget) ? Math.max(0, save.budget) : 450,
      reputation: Number.isFinite(save.reputation) ? Math.max(0, Math.min(100, save.reputation)) : 10,
      score: Number.isFinite(save.score) ? Math.max(0, save.score) : 0,
      selectedWorldId: WORLD_ORDER.includes(save.selectedWorldId) ? save.selectedWorldId : "mars",
      worlds,
      tutorialCompleted: Boolean(save.tutorialCompleted),
      tutorialOpen: false,
      seenConcepts: Array.isArray(save.seenConcepts) ? save.seenConcepts : [],
      totalProbesLaunched: Number.isFinite(save.totalProbesLaunched) ? save.totalProbesLaunched : 0,
      totalBreakthroughs: Number.isFinite(save.totalBreakthroughs) ? save.totalBreakthroughs : 0,
      hazardsSurvived: Number.isFinite(save.hazardsSurvived) ? save.hazardsSurvived : 0,
      muted
    };
  }
  function buildSavePayload(state) {
    return {
      schemaVersion: 1,
      year: state.year,
      budget: state.budget,
      reputation: state.reputation,
      score: state.score,
      selectedWorldId: state.selectedWorldId,
      worlds: state.worlds,
      tutorialCompleted: state.tutorialCompleted,
      seenConcepts: state.seenConcepts,
      totalProbesLaunched: state.totalProbesLaunched,
      totalBreakthroughs: state.totalBreakthroughs,
      hazardsSurvived: state.hazardsSurvived
    };
  }
  function getHabitabilityIndex(ws) {
    const { solvent, chnops, energy } = ws.discovered;
    return Math.round((solvent + chnops + energy) / 3);
  }
  function getRankedWorlds(state) {
    return WORLD_ORDER.map((id) => state.worlds[id]).sort((a, b) => {
      const diff = getHabitabilityIndex(b) - getHabitabilityIndex(a);
      if (diff !== 0) return diff;
      return b.confidence - a.confidence;
    });
  }
  function calculateAnnualBudget(reputation) {
    return Math.round(380 + reputation * 3.8);
  }
  function triggerConceptIfNew(state, conceptId) {
    if (state.seenConcepts.includes(conceptId)) return false;
    state.seenConcepts.push(conceptId);
    if (!state.activeConceptPopup && !state.tutorialOpen) {
      state.activeConceptPopup = conceptId;
    }
    return true;
  }
  function deployProbe(state, worldId, probeId) {
    const probeCfg = PROBE_BY_ID[probeId];
    const worldCfg = WORLDS[worldId];
    const world = state.worlds[worldId];
    if (state.screen !== "playing") {
      return { ok: false, reason: "Program is not active." };
    }
    if (state.reputation < probeCfg.repRequired) {
      return { ok: false, reason: `Requires ${probeCfg.repRequired} Reputation.` };
    }
    if (state.budget < probeCfg.cost) {
      return { ok: false, reason: `Need $${probeCfg.cost}M budget.` };
    }
    if (world.probes.length >= 4) {
      return { ok: false, reason: "Max 4 active probes per world." };
    }
    state.budget -= probeCfg.cost;
    state.totalProbesLaunched += 1;
    const probe = {
      uid: `${probeId}_${state.year}_${state.totalProbesLaunched}`,
      typeId: probeId,
      worldId,
      launchYear: state.year,
      transitRemaining: worldCfg.transitYears,
      status: "transit",
      damagedYears: 0
    };
    world.probes.push(probe);
    state.score += 25;
    let conceptTriggered;
    if (probeCfg.unlockConcept && !state.seenConcepts.includes(probeCfg.unlockConcept)) {
      if (triggerConceptIfNew(state, probeCfg.unlockConcept)) {
        conceptTriggered = probeCfg.unlockConcept;
      }
    } else if (worldCfg.transitYears >= 3 && !state.seenConcepts.includes("transit_window")) {
      if (triggerConceptIfNew(state, "transit_window")) {
        conceptTriggered = "transit_window";
      }
    }
    return { ok: true, conceptTriggered };
  }
  function repairProbe(state, worldId, probeUid) {
    if (state.budget < REPAIR_COST) {
      return { ok: false, reason: `Need $${REPAIR_COST}M to uplink repair patch.` };
    }
    const world = state.worlds[worldId];
    const probe = world.probes.find((p) => p.uid === probeUid);
    if (!probe || probe.status !== "damaged") {
      return { ok: false, reason: "Probe does not need repair." };
    }
    state.budget -= REPAIR_COST;
    probe.status = "active";
    probe.damagedYears = 0;
    world.activeHazard = null;
    state.score += 35;
    return { ok: true };
  }
  function publishBreakthrough(state, worldId, breakthroughId) {
    const world = state.worlds[worldId];
    const idx = world.readyBreakthroughs.indexOf(breakthroughId);
    if (idx === -1) {
      return { ok: false, repGained: 0, scoreGained: 0, budgetGained: 0 };
    }
    const def = BREAKTHROUGHS.find((b) => b.id === breakthroughId);
    if (!def) {
      return { ok: false, repGained: 0, scoreGained: 0, budgetGained: 0 };
    }
    world.readyBreakthroughs.splice(idx, 1);
    world.publishedBreakthroughs.push(breakthroughId);
    state.reputation = Math.min(100, state.reputation + def.repReward);
    state.score += def.scoreReward;
    state.budget += def.budgetBonus;
    state.totalBreakthroughs += 1;
    state.bestScore = Math.max(state.bestScore, state.score);
    if (worldId === "europa" || worldId === "enceladus") {
      triggerConceptIfNew(state, "tidal_heating");
    } else {
      triggerConceptIfNew(state, "peer_review");
    }
    return {
      ok: true,
      repGained: def.repReward,
      scoreGained: def.scoreReward,
      budgetGained: def.budgetBonus
    };
  }
  function advanceYear(state) {
    const completedYear = state.year;
    const arrivals = [];
    const dataHighlights = [];
    const newBreakthroughs = [];
    const hazards = [];
    let hazardHit = false;
    let breakthroughUnlocked = false;
    let seed = completedYear * 7919 + state.totalProbesLaunched * 104729 + state.score * 31;
    const nextRand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967296;
    };
    for (const id of WORLD_ORDER) {
      const cfg = WORLDS[id];
      const ws = state.worlds[id];
      ws.activeHazard = null;
      let yearConfidenceGain = 0;
      let solventMult = 1;
      let chnopsMult = 1;
      let energyMult = 1;
      let activeUnshieldedProbes = [];
      for (const probe of ws.probes) {
        const pCfg = PROBE_BY_ID[probe.typeId];
        const displayName = id === "venus" && pCfg.venusName ? pCfg.venusName : pCfg.name;
        if (probe.status === "transit") {
          probe.transitRemaining -= 1;
          if (probe.transitRemaining <= 0) {
            probe.transitRemaining = 0;
            probe.status = "active";
            arrivals.push(`${displayName} arrived at ${cfg.name} and began data collection!`);
          }
        } else if (probe.status === "damaged") {
          probe.damagedYears -= 1;
          if (probe.damagedYears <= 0) {
            probe.status = "active";
            probe.damagedYears = 0;
            arrivals.push(`${displayName} at ${cfg.name} recovered from safe-mode.`);
          }
        }
        if (probe.status === "active") {
          const worldBonus = pCfg.bonusWorlds.includes(id) ? 1.25 : 1;
          yearConfidenceGain += Math.round(pCfg.confidencePerYear * worldBonus);
          solventMult = Math.max(solventMult, pCfg.solventBoost);
          chnopsMult = Math.max(chnopsMult, pCfg.chnopsBoost);
          energyMult = Math.max(energyMult, pCfg.energyBoost);
          if (!pCfg.hazardImmune) {
            activeUnshieldedProbes.push(probe);
          }
        }
      }
      if (completedYear >= 2 && activeUnshieldedProbes.length > 0) {
        const roll = nextRand();
        if (roll < cfg.hazardChance) {
          const victim = activeUnshieldedProbes[0];
          victim.status = "damaged";
          victim.damagedYears = 2;
          ws.activeHazard = cfg.hazardName;
          hazardHit = true;
          state.hazardsSurvived += 1;
          const pCfg = PROBE_BY_ID[victim.typeId];
          const displayName = id === "venus" && pCfg.venusName ? pCfg.venusName : pCfg.name;
          hazards.push(
            `${cfg.name} \u2014 ${cfg.hazardName}: ${displayName} entered safe-mode (repair for $${REPAIR_COST}M or wait 2 yrs).`
          );
          triggerConceptIfNew(state, "radiation_shielding");
          yearConfidenceGain = Math.round(yearConfidenceGain * 0.5);
        }
      }
      if (yearConfidenceGain > 0) {
        const prevConf = ws.confidence;
        ws.confidence = Math.min(100, ws.confidence + yearConfidenceGain);
        const t = ws.confidence / 100;
        const lerpMetric = (initVal, trueVal, mult) => {
          const effT = Math.min(1, t * (0.88 + 0.12 * mult));
          return Math.round(initVal + (trueVal - initVal) * effT);
        };
        ws.discovered.solvent = lerpMetric(cfg.initialEstimates.solvent, cfg.trueScores.solvent, solventMult);
        ws.discovered.chnops = lerpMetric(cfg.initialEstimates.chnops, cfg.trueScores.chnops, chnopsMult);
        ws.discovered.energy = lerpMetric(cfg.initialEstimates.energy, cfg.trueScores.energy, energyMult);
        const gained = ws.confidence - prevConf;
        if (gained > 0) {
          state.score += gained * 4;
          dataHighlights.push(
            `${cfg.name}: Data confidence +${gained}% (now ${ws.confidence}%, Index ${getHabitabilityIndex(ws)}/100).`
          );
        }
      }
      for (const bt of BREAKTHROUGHS) {
        if (bt.worldId !== id) continue;
        if (ws.publishedBreakthroughs.includes(bt.id) || ws.readyBreakthroughs.includes(bt.id)) {
          continue;
        }
        if (ws.confidence >= bt.minConfidence) {
          ws.readyBreakthroughs.push(bt.id);
          breakthroughUnlocked = true;
          newBreakthroughs.push(`${cfg.name}: "${bt.title}" ready for Peer Review!`);
          triggerConceptIfNew(state, "peer_review");
        }
      }
    }
    let ended = false;
    let nextBudget = 0;
    if (state.year >= state.maxYears) {
      ended = true;
      let surveyedWorlds = 0;
      for (const id of WORLD_ORDER) {
        if (state.worlds[id].confidence >= 80) surveyedWorlds += 1;
      }
      state.score += surveyedWorlds * 150 + state.reputation * 5;
      state.bestScore = Math.max(state.bestScore, state.score);
      state.screen = "gameover";
    } else {
      state.year += 1;
      const carryover = Math.min(150, state.budget);
      const baseGrant = calculateAnnualBudget(state.reputation);
      nextBudget = baseGrant + carryover;
      state.budget = nextBudget;
    }
    state.bestScore = Math.max(state.bestScore, state.score);
    const report = {
      yearCompleted: completedYear,
      arrivals,
      dataHighlights,
      newBreakthroughs,
      hazards,
      nextBudget
    };
    if (!ended) {
      state.yearReport = report;
    } else {
      state.yearReport = null;
    }
    return { report, ended, hazardHit, breakthroughUnlocked };
  }
  function getStarRating(score) {
    if (score >= 4200) return { stars: 5, rankTitle: "Visionary Astrobiology Director" };
    if (score >= 3100) return { stars: 4, rankTitle: "Lead Planetary Strategist" };
    if (score >= 2100) return { stars: 3, rankTitle: "Senior Mission Architect" };
    if (score >= 1200) return { stars: 2, rankTitle: "Solar System Explorer" };
    return { stars: 1, rankTitle: "Junior Astrobiology Analyst" };
  }

  // src/ui.ts
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var GameUI = class {
    root;
    actions;
    constructor(root, actions) {
      this.root = root;
      this.actions = actions;
      this.root.addEventListener("click", (e) => this.handleClick(e));
    }
    handleClick(event) {
      const target = event.target;
      if (!target) return;
      const actionEl = target.closest("[data-action]");
      if (!actionEl) return;
      const action = actionEl.dataset.action;
      if (!action) return;
      switch (action) {
        case "start-new":
          this.actions.onStartNew(false);
          break;
        case "continue-saved":
          this.actions.onContinueSaved();
          break;
        case "select-world": {
          const wid = actionEl.dataset.world;
          if (wid) this.actions.onSelectWorld(wid);
          break;
        }
        case "deploy-probe": {
          const wid = actionEl.dataset.world;
          const pid = actionEl.dataset.probe;
          if (wid && pid) this.actions.onDeployProbe(wid, pid);
          break;
        }
        case "repair-probe": {
          const wid = actionEl.dataset.world;
          const uid = actionEl.dataset.uid;
          if (wid && uid) this.actions.onRepairProbe(wid, uid);
          break;
        }
        case "publish-bt": {
          const wid = actionEl.dataset.world;
          const btid = actionEl.dataset.bt;
          if (wid && btid) this.actions.onPublishBreakthrough(wid, btid);
          break;
        }
        case "advance-year":
          this.actions.onAdvanceYear();
          break;
        case "close-report":
          this.actions.onCloseReport();
          break;
        case "tutorial-next":
          this.actions.onTutorialStep(1);
          break;
        case "tutorial-prev":
          this.actions.onTutorialStep(-1);
          break;
        case "tutorial-close":
          this.actions.onCloseTutorial();
          break;
        case "open-tutorial":
          this.actions.onOpenTutorial();
          break;
        case "open-concept": {
          const cid = actionEl.dataset.concept;
          if (cid) this.actions.onOpenConcept(cid);
          break;
        }
        case "close-concept":
          this.actions.onCloseConcept();
          break;
        case "open-glossary":
          this.actions.onToggleGlossary(true);
          break;
        case "close-glossary":
          this.actions.onToggleGlossary(false);
          break;
        case "toggle-mute":
          this.actions.onToggleMute();
          break;
        case "play-again":
          this.actions.onStartNew(true);
          break;
      }
    }
    render(state) {
      if (state.screen === "title") {
        this.root.innerHTML = this.renderTitle(state);
        return;
      }
      if (state.screen === "gameover") {
        this.root.innerHTML = this.renderGameOverModal(state);
        return;
      }
      if (state.activeConceptPopup) {
        this.root.innerHTML = this.renderConceptModal(state.activeConceptPopup);
        return;
      }
      if (state.yearReport) {
        this.root.innerHTML = this.renderYearReportModal(state);
        return;
      }
      if (state.glossaryOpen) {
        this.root.innerHTML = this.renderGlossaryModal();
        return;
      }
      const parts = [this.renderGameplay(state)];
      if (state.toastText) {
        parts.push(`<div class="toast-banner">${escapeHtml(state.toastText)}</div>`);
      }
      this.root.innerHTML = parts.join("");
    }
    renderTitle(state) {
      const continueBtn = state.hasSavedCampaign ? `<button class="btn-secondary" data-action="continue-saved">Continue Campaign</button>` : "";
      const bestBadge = state.bestScore > 0 ? `<div class="title-best">Best Discovery Score: ${state.bestScore.toLocaleString()}</div>` : "";
      return `
      <div class="title-overlay">
        <div class="title-badge">20-Year Solar System Astrobiology Strategy</div>
        <h1 class="title-heading">Cosmic Habitability Matrix</h1>
        <p class="title-subtitle">
          Act as Chief Astrobiology Strategist! Allocate your 20-year budget across Mars, Europa,
          Enceladus, Titan, and Venus Clouds to uncover the best home for alien microbes.
        </p>
        <div class="title-pillars">
          <div class="pillar-chip"><span class="pillar-dot solvent"></span>Liquid Solvent</div>
          <div class="pillar-chip"><span class="pillar-dot chnops"></span>CHNOPS Chemistry</div>
          <div class="pillar-chip"><span class="pillar-dot energy"></span>Energy Gradients</div>
        </div>
        <div class="title-actions">
          <button class="btn-primary" id="start-btn" data-action="start-new">Launch Program</button>
          ${continueBtn}
        </div>
        ${bestBadge}
      </div>
    `;
    }
    renderGameplay(state) {
      const ranked = getRankedWorlds(state);
      const rankMap = /* @__PURE__ */ new Map();
      ranked.forEach((w, idx) => rankMap.set(w.id, idx + 1));
      const worldCards = WORLD_ORDER.map((id) => {
        const cfg = WORLDS[id];
        const ws = state.worlds[id];
        const isSelected = state.selectedWorldId === id;
        const rank = rankMap.get(id) ?? 5;
        const habIndex = getHabitabilityIndex(ws);
        const hasReadyBt = ws.readyBreakthroughs.length > 0;
        const hasDamaged = ws.probes.some((p) => p.status === "damaged");
        const accessClass = cfg.accessDifficulty === "Easy" ? "access-easy" : cfg.accessDifficulty === "Medium" ? "access-medium" : "access-hard";
        const probeChips = ws.probes.length === 0 ? `<span class="probe-chip none">No probes yet</span>` : ws.probes.map((p) => {
          const pCfg = PROBE_BY_ID[p.typeId];
          const shortName = id === "venus" && pCfg.venusName ? "Aerobot" : pCfg.name.split(" ")[0];
          if (p.status === "transit") {
            return `<span class="probe-chip transit">${escapeHtml(shortName)} (${p.transitRemaining}y)</span>`;
          }
          if (p.status === "damaged") {
            return `<span class="probe-chip damaged">${escapeHtml(shortName)} !</span>`;
          }
          return `<span class="probe-chip">${escapeHtml(shortName)} \u2713</span>`;
        }).join("");
        const alertBadge = hasReadyBt ? `<span class="world-alert-dot ready">Publish!</span>` : hasDamaged ? `<span class="world-alert-dot hazard">Hazard!</span>` : "";
        return `
        <div class="world-card ${isSelected ? "selected" : ""} ${hasReadyBt ? "has-breakthrough" : ""} ${hasDamaged ? "has-hazard" : ""}"
             data-action="select-world" data-world="${id}" role="button" tabindex="0">
          <div class="world-top">
            <div class="world-sprite-wrap">
              <span class="world-rank-badge">#${rank}</span>
              ${alertBadge}
              <img class="world-sprite" src="${cfg.spritePath}" alt="${cfg.name}" />
            </div>
            <div class="world-name">${escapeHtml(cfg.name)}</div>
            <span class="world-access ${accessClass}">${cfg.accessDifficulty} \xB7 ${cfg.transitYears}y</span>
          </div>

          <div class="meters-stack">
            <div class="meter-row">
              <div class="meter-label-row">
                <span>Solvent</span>
                <span class="meter-num">${ws.discovered.solvent}</span>
              </div>
              <div class="meter-track"><div class="meter-fill solvent" style="width:${ws.discovered.solvent}%"></div></div>
            </div>
            <div class="meter-row">
              <div class="meter-label-row">
                <span>CHNOPS</span>
                <span class="meter-num">${ws.discovered.chnops}</span>
              </div>
              <div class="meter-track"><div class="meter-fill chnops" style="width:${ws.discovered.chnops}%"></div></div>
            </div>
            <div class="meter-row">
              <div class="meter-label-row">
                <span>Energy</span>
                <span class="meter-num">${ws.discovered.energy}</span>
              </div>
              <div class="meter-track"><div class="meter-fill energy" style="width:${ws.discovered.energy}%"></div></div>
            </div>
          </div>

          <div class="world-highlights">
            <div class="wh-note">${escapeHtml(cfg.solventNote)}</div>
            <div class="wh-pro">+ ${escapeHtml(cfg.pros[0])}</div>
            <div class="wh-con">- ${escapeHtml(cfg.cons[0])}</div>
          </div>

          <div class="world-meta-footer">
            <div class="confidence-row">
              <span>Index ${habIndex} \xB7 Data</span>
              <span class="confidence-val">${ws.confidence}%</span>
            </div>
            <div class="probes-mini-row">${probeChips}</div>
          </div>
        </div>
      `;
      }).join("");
      const advanceLabel = state.year >= state.maxYears ? "Finish Year 20" : `Next Year (${state.year + 1})`;
      return `
      <div class="game-shell">
        <header class="top-hud">
          <div class="hud-stats">
            <div class="stat-pill">
              <span class="stat-label">Year</span>
              <span class="stat-value year">${state.year}/${state.maxYears}</span>
            </div>
            <div class="stat-pill">
              <span class="stat-label">Budget</span>
              <span class="stat-value budget">$${state.budget}M</span>
            </div>
            <div class="stat-pill">
              <span class="stat-label">Rep</span>
              <span class="stat-value rep">${state.reputation}/100</span>
            </div>
            <div class="stat-pill">
              <span class="stat-label">Score</span>
              <span class="stat-value score">${state.score}</span>
            </div>
          </div>

          <div class="hud-actions">
            <button class="icon-btn" data-action="open-glossary" title="Astrobiology Glossary">ABC</button>
            <button class="icon-btn" data-action="open-tutorial" title="Mission Guide">?</button>
            <button class="icon-btn" data-action="toggle-mute" title="Toggle Sound">${state.muted ? "Muted" : "Audio"}</button>
            <button class="advance-btn" data-action="advance-year">${advanceLabel}</button>
          </div>
        </header>

        ${state.tutorialOpen ? this.renderTutorialBanner(state) : ""}

        <main class="main-workspace">
          <section class="matrix-panel">
            <div class="matrix-header">
              <span class="matrix-title">Five-World Habitability Matrix</span>
              <div class="legend-row">
                <span class="legend-item" data-action="open-concept" data-concept="solvent"><span class="pillar-dot solvent"></span>Solvent?</span>
                <span class="legend-item" data-action="open-concept" data-concept="chnops"><span class="pillar-dot chnops"></span>CHNOPS?</span>
                <span class="legend-item" data-action="open-concept" data-concept="energy_gradient"><span class="pillar-dot energy"></span>Energy?</span>
              </div>
            </div>
            <div class="worlds-grid">${worldCards}</div>
          </section>

          <aside class="control-panel">
            ${this.renderControlPanel(state)}
          </aside>
        </main>
      </div>
    `;
    }
    renderControlPanel(state) {
      const id = state.selectedWorldId;
      const cfg = WORLDS[id];
      const ws = state.worlds[id];
      const readyBtHtml = ws.readyBreakthroughs.map((btId) => {
        const bt = BREAKTHROUGHS.find((b) => b.id === btId);
        if (!bt) return "";
        return `
          <div class="breakthrough-card">
            <div class="bt-title">Breakthrough Ready: ${escapeHtml(bt.title)}</div>
            <div class="bt-desc">${escapeHtml(bt.summary)}</div>
            <button class="btn-emerald" data-action="publish-bt" data-world="${id}" data-bt="${bt.id}">
              Publish (+${bt.repReward} Rep, +$${bt.budgetBonus}M)
            </button>
          </div>
        `;
      }).join("");
      const activeProbesHtml = ws.probes.length === 0 ? `<div class="probe-desc">No missions at ${escapeHtml(cfg.name)} yet. Propose a probe below to start gathering real data!</div>` : ws.probes.map((p) => {
        const pCfg = PROBE_BY_ID[p.typeId];
        const name = id === "venus" && pCfg.venusName ? pCfg.venusName : pCfg.name;
        const statusText = p.status === "transit" ? `In Transit \xB7 ${p.transitRemaining} yr${p.transitRemaining > 1 ? "s" : ""}` : p.status === "damaged" ? `Safe-Mode (${p.damagedYears}y)` : "Collecting Data";
        const repairBtn = p.status === "damaged" ? `<button class="btn-amber" data-action="repair-probe" data-world="${id}" data-uid="${p.uid}" ${state.budget < REPAIR_COST ? "disabled" : ""}>Repair $${REPAIR_COST}M</button>` : "";
        return `
                <div class="active-probe-row ${p.status === "damaged" ? "damaged" : ""}">
                  <div>
                    <div class="probe-name">${escapeHtml(name)}</div>
                    <div class="probe-status-tag ${p.status}">${statusText}</div>
                  </div>
                  ${repairBtn}
                </div>
              `;
      }).join("");
      const probeShopHtml = PROBES.map((p) => {
        const displayName = id === "venus" && p.venusName ? p.venusName : p.name;
        const locked = state.reputation < p.repRequired;
        const canAfford = state.budget >= p.cost;
        const atMax = ws.probes.length >= 4;
        const isBonus = p.bonusWorlds.includes(id);
        let btnLabel = "Launch";
        if (locked) btnLabel = `Rep ${p.repRequired}`;
        else if (atMax) btnLabel = "Full (4/4)";
        else if (!canAfford) btnLabel = `$${p.cost}M`;
        return `
        <div class="probe-item ${locked ? "locked" : ""}">
          <div class="probe-item-top">
            <span class="probe-name">${escapeHtml(displayName)}</span>
            <span class="probe-cost">$${p.cost}M</span>
          </div>
          <div class="probe-desc">${escapeHtml(p.description)}</div>
          <div class="probe-item-bottom">
            <div class="probe-tags">
              <span class="mini-tag">+${p.confidencePerYear}%/yr</span>
              <span class="mini-tag">${escapeHtml(p.shortTag)}</span>
              ${isBonus ? `<span class="mini-tag bonus">\u2605 Ideal Here</span>` : ""}
            </div>
            <button class="deploy-btn"
                    data-action="deploy-probe"
                    data-world="${id}"
                    data-probe="${p.id}"
                    ${locked || !canAfford || atMax ? "disabled" : ""}>
              ${btnLabel}
            </button>
          </div>
        </div>
      `;
      }).join("");
      return `
      <div class="control-header">
        <img class="control-planet-img" src="${cfg.spritePath}" alt="${cfg.name}" />
        <div class="control-title-wrap">
          <div class="control-world-name">${escapeHtml(cfg.name)}</div>
          <div class="control-world-sub">${escapeHtml(cfg.subtitle)} \xB7 Transit ${cfg.transitYears} yr${cfg.transitYears > 1 ? "s" : ""}</div>
        </div>
      </div>

      ${readyBtHtml}

      <div class="pros-cons-grid">
        <div class="pc-box pro">
          <div class="pc-title">Strengths</div>
          <ul class="pc-list">${cfg.pros.map((p) => `<li>+ ${escapeHtml(p)}</li>`).join("")}</ul>
        </div>
        <div class="pc-box con">
          <div class="pc-title">Challenges</div>
          <ul class="pc-list">${cfg.cons.map((c) => `<li>- ${escapeHtml(c)}</li>`).join("")}</ul>
        </div>
      </div>

      <div>
        <div class="section-heading">Active Missions (${ws.probes.length}/4)</div>
        <div class="active-probes-list">${activeProbesHtml}</div>
      </div>

      <div>
        <div class="section-heading">Propose & Launch Instrument</div>
        <div class="probe-shop-list">${probeShopHtml}</div>
      </div>
    `;
    }
    renderTutorialBanner(state) {
      const step = TUTORIAL_STEPS[state.tutorialStep] ?? TUTORIAL_STEPS[0];
      const isFirst = state.tutorialStep === 0;
      const isLast = state.tutorialStep === TUTORIAL_STEPS.length - 1;
      const dots = TUTORIAL_STEPS.map(
        (_, i) => `<span class="step-dot ${i === state.tutorialStep ? "active" : ""}"></span>`
      ).join("");
      return `
      <section class="tutorial-bar" aria-label="Interactive Tutorial">
        <div class="tutorial-bar-text">
          <div class="tutorial-bar-head">
            <span class="tutorial-kicker">${escapeHtml(step.kicker)}</span>
            <strong class="tutorial-bar-title">${escapeHtml(step.title)}</strong>
          </div>
          <p class="tutorial-bar-body">${escapeHtml(step.body)} <span class="tutorial-bar-tip">Tip: ${escapeHtml(step.tip)}</span></p>
        </div>
        <div class="tutorial-bar-controls">
          <div class="step-dots">${dots}</div>
          <button class="btn-secondary tut-btn" data-action="tutorial-close">Skip</button>
          ${!isFirst ? `<button class="btn-secondary tut-btn" data-action="tutorial-prev">Back</button>` : ""}
          ${isLast ? `<button class="btn-primary tut-btn" data-action="tutorial-close">Done</button>` : `<button class="btn-primary tut-btn" data-action="tutorial-next">Next</button>`}
        </div>
      </section>
    `;
    }
    renderConceptModal(conceptId) {
      const c = CONCEPTS[conceptId];
      return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-kicker">Astrobiology Concept Unlocked</div>
          <h2 class="modal-title">${escapeHtml(c.term)}</h2>
          <div class="modal-body">
            <p>${escapeHtml(c.plainDefinition)}</p>
            <div class="modal-highlight"><strong>Why It Matters:</strong> ${escapeHtml(c.whyItMatters)}</div>
            <div class="modal-highlight good"><strong>Real-World Science:</strong> ${escapeHtml(c.realWorldExample)}</div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" data-action="open-glossary">Open Full Glossary</button>
            <button class="btn-primary" data-action="close-concept">Got It!</button>
          </div>
        </div>
      </div>
    `;
    }
    renderYearReportModal(state) {
      const r = state.yearReport;
      if (!r) return "";
      const arrivalsHtml = r.arrivals.length > 0 ? `<div class="modal-highlight"><strong>Mission Updates:</strong><br/>${r.arrivals.map(escapeHtml).join("<br/>")}</div>` : "";
      const dataHtml = r.dataHighlights.length > 0 ? `<div class="modal-highlight"><strong>Telemetry & Matrix Updates:</strong><br/>${r.dataHighlights.map(escapeHtml).join("<br/>")}</div>` : `<div class="modal-highlight">No probes collected data yet this year. Launch probes or wait for in-transit spacecraft to arrive!</div>`;
      const btHtml = r.newBreakthroughs.length > 0 ? `<div class="modal-highlight good"><strong>Peer-Review Breakthroughs Ready!</strong><br/>${r.newBreakthroughs.map(escapeHtml).join("<br/>")}</div>` : "";
      const hazardHtml = r.hazards.length > 0 ? `<div class="modal-highlight warn"><strong>Environmental Hazard Alert!</strong><br/>${r.hazards.map(escapeHtml).join("<br/>")}</div>` : "";
      return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-kicker">Annual Data Review Report</div>
          <h2 class="modal-title">Year ${r.yearCompleted} Complete \u2192 Entering Year ${state.year}</h2>
          <div class="modal-body">
            ${arrivalsHtml}
            ${dataHtml}
            ${btHtml}
            ${hazardHtml}
            <div class="modal-highlight">
              <strong>Year ${state.year} Approved Budget:</strong> $${r.nextBudget}M
              (Agency Reputation: ${state.reputation}/100)
            </div>
          </div>
          <div class="modal-footer">
            <span></span>
            <button class="btn-primary" data-action="close-report">Continue to Year ${state.year}</button>
          </div>
        </div>
      </div>
    `;
    }
    renderGlossaryModal() {
      const cards = Object.values(CONCEPTS).map(
        (c) => `
        <div class="glossary-card">
          <div class="glossary-term">${escapeHtml(c.term)}</div>
          <div>${escapeHtml(c.plainDefinition)}</div>
          <div class="glossary-realworld">Real-World Link: ${escapeHtml(c.realWorldExample)}</div>
        </div>
      `
      ).join("");
      return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-kicker">K-12 Astrobiology Field Guide</div>
          <h2 class="modal-title">Science Glossary</h2>
          <div class="modal-body">
            <div class="glossary-grid">${cards}</div>
          </div>
          <div class="modal-footer">
            <span></span>
            <button class="btn-primary" data-action="close-glossary">Close Glossary</button>
          </div>
        </div>
      </div>
    `;
    }
    renderGameOverModal(state) {
      const ranked = getRankedWorlds(state);
      const { stars, rankTitle } = getStarRating(state.score);
      const starText = "\u2605".repeat(stars) + "\u2606".repeat(5 - stars);
      const rows = ranked.map((ws, idx) => {
        const cfg = WORLDS[ws.id];
        return `
          <div class="ranking-row">
            <div class="ranking-pos">#${idx + 1}</div>
            <img class="ranking-img" src="${cfg.spritePath}" alt="${cfg.name}" />
            <div class="ranking-info">
              <div class="ranking-name">${escapeHtml(cfg.name)}</div>
              <div class="ranking-sub">
                Solvent ${ws.discovered.solvent} \xB7 CHNOPS ${ws.discovered.chnops} \xB7 Energy ${ws.discovered.energy} \xB7 Data ${ws.confidence}%
              </div>
            </div>
            <div class="ranking-score">${getHabitabilityIndex(ws)}</div>
          </div>
        `;
      }).join("");
      return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-kicker">20-Year Astrobiology Program Complete</div>
          <h2 class="modal-title">${escapeHtml(rankTitle)} \xB7 ${starText}</h2>
          <div class="modal-body">
            <div class="modal-highlight good">
              <strong>Final Discovery Score:</strong> ${state.score.toLocaleString()} (Best: ${state.bestScore.toLocaleString()})<br/>
              <strong>Breakthroughs Published:</strong> ${state.totalBreakthroughs}/10 \xB7
              <strong>Probes Launched:</strong> ${state.totalProbesLaunched} \xB7
              <strong>Agency Reputation:</strong> ${state.reputation}/100
            </div>
            <div class="section-heading">Final Solar System Habitability Ranking</div>
            <div class="ranking-list">${rows}</div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" data-action="open-glossary">Review Glossary</button>
            <button class="btn-primary" data-action="play-again">Start New 20-Year Program</button>
          </div>
        </div>
      </div>
    `;
    }
  };

  // src/main.ts
  var SAVE_KEY = "chm_campaign_v1";
  var BEST_KEY = "chm_best_score";
  async function bootstrap() {
    const canvasEl = document.getElementById("bg-canvas");
    const rootEl = document.getElementById("app-root");
    if (!canvasEl || !rootEl) return;
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    } catch {
    }
    const audio = new SoundController();
    const spaceCanvas = new SpaceCanvas(canvasEl);
    const savedBest = await loadState(BEST_KEY, 0);
    const savedCampaign = await loadState(SAVE_KEY, null);
    const hasSaved = Boolean(savedCampaign && typeof savedCampaign === "object" && Number.isFinite(savedCampaign.year));
    let state = createInitialState(
      Number.isFinite(savedBest) ? savedBest : 0,
      hasSaved
    );
    state.muted = audio.isMuted();
    let paused = false;
    let toastTimer = null;
    const showToast = (msg) => {
      state.toastText = msg;
      renderAll();
      if (toastTimer !== null) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        state.toastText = null;
        renderAll();
      }, 2400);
    };
    const persistProgress = () => {
      void saveState(BEST_KEY, state.bestScore);
      if (state.screen === "playing") {
        void saveState(SAVE_KEY, buildSavePayload(state));
        state.hasSavedCampaign = true;
      } else if (state.screen === "gameover") {
        void deleteState(SAVE_KEY);
        state.hasSavedCampaign = false;
      }
    };
    const unlockAudio = () => {
      void audio.unlockAndStartBgm();
    };
    const startNewGame = (skipTutorial = false) => {
      unlockAudio();
      audio.play("launch");
      void deleteState(SAVE_KEY);
      state = createInitialState(state.bestScore, false);
      state.muted = audio.isMuted();
      state.screen = "playing";
      state.tutorialOpen = !skipTutorial;
      state.tutorialStep = 0;
      state.tutorialCompleted = skipTutorial;
      spaceCanvas.setMode("playing");
      persistProgress();
      renderAll();
    };
    const continueSaved = () => {
      unlockAudio();
      audio.play("click");
      if (savedCampaign) {
        state = hydrateStateFromSave(savedCampaign, state.bestScore, audio.isMuted());
        spaceCanvas.setMode("playing");
        renderAll();
      } else {
        startNewGame(false);
      }
    };
    const handleDeployProbe = (worldId, probeId) => {
      unlockAudio();
      const res = deployProbe(state, worldId, probeId);
      if (!res.ok) {
        audio.play("hazard");
        showToast(res.reason ?? "Cannot deploy probe");
        return false;
      }
      audio.play("launch");
      const wIdx = WORLD_ORDER.indexOf(worldId);
      spaceCanvas.triggerLaunchFx(wIdx, WORLDS[worldId].accentColor);
      persistProgress();
      showToast(`Launched mission to ${WORLDS[worldId].name}!`);
      return true;
    };
    const handleAdvanceYear = () => {
      unlockAudio();
      if (state.screen !== "playing") return;
      const result = advanceYear(state);
      if (result.ended) {
        audio.play("victory");
        spaceCanvas.setMode("gameover");
        spaceCanvas.triggerBurst("#34d399", 48);
      } else if (result.hazardHit) {
        audio.play("hazard");
        spaceCanvas.triggerBurst("#fb7185", 22);
      } else if (result.breakthroughUnlocked) {
        audio.play("breakthrough");
        spaceCanvas.triggerBurst("#22d3ee", 32);
      } else {
        audio.play("advance");
      }
      persistProgress();
      renderAll();
    };
    const ui = new GameUI(rootEl, {
      onStartNew: (skipTutorial) => startNewGame(Boolean(skipTutorial)),
      onContinueSaved: () => continueSaved(),
      onSelectWorld: (id) => {
        unlockAudio();
        audio.play("click");
        state.selectedWorldId = id;
        renderAll();
      },
      onDeployProbe: (wid, pid) => {
        handleDeployProbe(wid, pid);
      },
      onRepairProbe: (wid, uid) => {
        unlockAudio();
        const res = repairProbe(state, wid, uid);
        if (!res.ok) {
          audio.play("hazard");
          showToast(res.reason ?? "Repair failed");
          return;
        }
        audio.play("repair");
        persistProgress();
        showToast(`Probe repaired at ${WORLDS[wid].name}!`);
      },
      onPublishBreakthrough: (wid, btId) => {
        unlockAudio();
        const res = publishBreakthrough(state, wid, btId);
        if (!res.ok) return;
        audio.play("breakthrough");
        spaceCanvas.triggerBurst("#34d399", 36);
        persistProgress();
        showToast(`Published! +${res.repGained} Rep, +$${res.budgetGained}M`);
      },
      onAdvanceYear: () => handleAdvanceYear(),
      onCloseReport: () => {
        unlockAudio();
        audio.play("click");
        state.yearReport = null;
        renderAll();
      },
      onTutorialStep: (delta) => {
        unlockAudio();
        audio.play("click");
        state.tutorialStep = Math.max(
          0,
          Math.min(TUTORIAL_STEPS.length - 1, state.tutorialStep + delta)
        );
        renderAll();
      },
      onCloseTutorial: () => {
        unlockAudio();
        audio.play("click");
        state.tutorialOpen = false;
        state.tutorialCompleted = true;
        persistProgress();
        renderAll();
      },
      onOpenTutorial: () => {
        unlockAudio();
        audio.play("click");
        state.tutorialStep = 0;
        state.tutorialOpen = true;
        renderAll();
      },
      onOpenConcept: (cid) => {
        unlockAudio();
        audio.play("click");
        state.activeConceptPopup = cid;
        renderAll();
      },
      onCloseConcept: () => {
        unlockAudio();
        audio.play("click");
        state.activeConceptPopup = null;
        renderAll();
      },
      onToggleGlossary: (open) => {
        unlockAudio();
        audio.play("click");
        state.glossaryOpen = open;
        if (open) state.activeConceptPopup = null;
        renderAll();
      },
      onToggleMute: () => {
        unlockAudio();
        state.muted = audio.toggleMute();
        renderAll();
      }
    });
    const syncWindowHandle = () => {
      window.game = {
        state: {
          screen: state.screen,
          score: state.score,
          lives: Math.max(0, state.maxYears - state.year + 1),
          year: state.year,
          budget: state.budget,
          reputation: state.reputation,
          selectedWorldId: state.selectedWorldId,
          player: {
            world: state.selectedWorldId,
            year: state.year,
            budget: state.budget,
            reputation: state.reputation
          }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            spaceCanvas.step(dt);
          }
          spaceCanvas.render();
        },
        pause() {
          paused = true;
        },
        resume() {
          paused = false;
        },
        startNewGame(skipTutorial = false) {
          startNewGame(skipTutorial);
        },
        advanceYear() {
          handleAdvanceYear();
        },
        deployProbe(worldId, probeId) {
          return handleDeployProbe(worldId, probeId);
        }
      };
    };
    const renderAll = () => {
      ui.render(state);
      syncWindowHandle();
    };
    registerAutoSave(
      () => {
        const payload = { [BEST_KEY]: state.bestScore };
        if (state.screen === "playing") {
          payload[SAVE_KEY] = buildSavePayload(state);
        }
        return payload;
      },
      { intervalMs: 12e3 }
    );
    window.addEventListener("keydown", (e) => {
      if (state.screen !== "playing") return;
      const modalOpen = Boolean(state.activeConceptPopup) || Boolean(state.yearReport) || state.glossaryOpen;
      if (e.key === "Escape" && (modalOpen || state.tutorialOpen)) {
        state.tutorialOpen = false;
        state.activeConceptPopup = null;
        state.yearReport = null;
        state.glossaryOpen = false;
        renderAll();
        return;
      }
      if (modalOpen) return;
      const cycleWorld = (delta) => {
        const curIdx = WORLD_ORDER.indexOf(state.selectedWorldId);
        const nextIdx = (curIdx + delta + WORLD_ORDER.length) % WORLD_ORDER.length;
        state.selectedWorldId = WORLD_ORDER[nextIdx];
        audio.play("click");
        spaceCanvas.triggerBurst(WORLDS[state.selectedWorldId].accentColor, 14);
        renderAll();
      };
      if (e.key >= "1" && e.key <= "5") {
        const idx = Number(e.key) - 1;
        state.selectedWorldId = WORLD_ORDER[idx];
        audio.play("click");
        spaceCanvas.triggerBurst(WORLDS[state.selectedWorldId].accentColor, 14);
        renderAll();
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D" || e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        cycleWorld(1);
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A" || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        cycleWorld(-1);
      } else if (e.key === " " || e.key === "Enter") {
        if (state.tutorialOpen) {
          e.preventDefault();
          if (state.tutorialStep < TUTORIAL_STEPS.length - 1) {
            state.tutorialStep += 1;
          } else {
            state.tutorialOpen = false;
            state.tutorialCompleted = true;
          }
          audio.play("click");
          renderAll();
        }
      } else if (e.key === "g" || e.key === "G") {
        state.glossaryOpen = true;
        audio.play("click");
        renderAll();
      } else if (e.key === "m" || e.key === "M") {
        state.muted = audio.toggleMute();
        renderAll();
      }
    });
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    spaceCanvas.setMode("title");
    renderAll();
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = (now - lastTime) / 1e3;
      lastTime = now;
      if (!paused) {
        spaceCanvas.step(dt);
      }
      spaceCanvas.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvY2FudmFzLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAnbGF1bmNoJ1xuICB8ICdhZHZhbmNlJ1xuICB8ICdicmVha3Rocm91Z2gnXG4gIHwgJ2hhemFyZCdcbiAgfCAncmVwYWlyJ1xuICB8ICd2aWN0b3J5JztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3NwYWNlLm1wMycsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gIGxhdW5jaDogJ2Fzc2V0cy9hdWRpby9sYXVuY2hfcHJvYmUud2F2JyxcbiAgYWR2YW5jZTogJ2Fzc2V0cy9hdWRpby95ZWFyX2FkdmFuY2Uud2F2JyxcbiAgYnJlYWt0aHJvdWdoOiAnYXNzZXRzL2F1ZGlvL2JyZWFrdGhyb3VnaC53YXYnLFxuICBoYXphcmQ6ICdhc3NldHMvYXVkaW8vaGF6YXJkX2FsZXJ0LndhdicsXG4gIHJlcGFpcjogJ2Fzc2V0cy9hdWRpby9yZXBhaXJfcHJvYmUud2F2JyxcbiAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby92aWN0b3J5LndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjaG1fYXVkaW9fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQnJlYWt0aHJvdWdoRGVmLFxuICBDb25jZXB0RGVmLFxuICBQcm9iZUNvbmZpZyxcbiAgVHV0b3JpYWxTdGVwLFxuICBXb3JsZENvbmZpZyxcbiAgV29ybGRJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9PUkRFUjogV29ybGRJZFtdID0gW1xuICAnbWFycycsXG4gICdldXJvcGEnLFxuICAnZW5jZWxhZHVzJyxcbiAgJ3RpdGFuJyxcbiAgJ3ZlbnVzJyxcbl07XG5cbmV4cG9ydCBjb25zdCBXT1JMRFM6IFJlY29yZDxXb3JsZElkLCBXb3JsZENvbmZpZz4gPSB7XG4gIG1hcnM6IHtcbiAgICBpZDogJ21hcnMnLFxuICAgIG5hbWU6ICdNYXJzJyxcbiAgICBzdWJ0aXRsZTogJ1JlZCBEZXNlcnQgJiBTdWJzdXJmYWNlIEJyaW5lcycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL21hcnMucG5nJyxcbiAgICBhY2Nlc3NEaWZmaWN1bHR5OiAnRWFzeScsXG4gICAgdHJhbnNpdFllYXJzOiAxLFxuICAgIGhhemFyZENoYW5jZTogMC4xNixcbiAgICBoYXphcmROYW1lOiAnR2xvYmFsIER1c3QgU3Rvcm0nLFxuICAgIGhhemFyZERlc2M6ICdGaW5lIE1hcnRpYW4gZHVzdCBibGFua2V0cyBzb2xhciBwYW5lbHMgYW5kIHN0YWxscyBzdXJmYWNlIGluc3RydW1lbnRzLicsXG4gICAgdHJ1ZVNjb3JlczogeyBzb2x2ZW50OiA2MCwgY2hub3BzOiA3NCwgZW5lcmd5OiA2NiB9LFxuICAgIGluaXRpYWxFc3RpbWF0ZXM6IHsgc29sdmVudDogNDIsIGNobm9wczogNDgsIGVuZXJneTogNTAgfSxcbiAgICBzb2x2ZW50Tm90ZTogJ0FuY2llbnQgcml2ZXJiZWRzICsgc2FsdHkgdW5kZXJncm91bmQgYnJpbmVzICYgcG9sYXIgaWNlLicsXG4gICAgY2hub3BzTm90ZTogJ0FsbCBDSE5PUFMgZWxlbWVudHMgZm91bmQgaW4gcm9ja3MgJiBzaW1wbGUgb3JnYW5pYyBtb2xlY3VsZXMuJyxcbiAgICBlbmVyZ3lOb3RlOiAnU3VubGlnaHQgYXQgc3VyZmFjZSArIGNoZW1pY2FsIG1pbmVyYWwgcmVhY3Rpb25zIHVuZGVyZ3JvdW5kLicsXG4gICAgcHJvczogWydGYXN0IDEteWVhciB0cmF2ZWwgdGltZScsICdQcm92ZW4gcm92ZXIgJiBsYW5kZXIgdGVjaCcsICdBbmNpZW50IGxha2ViZWRzIHByZXNlcnZlZCddLFxuICAgIGNvbnM6IFsnVGhpbiBmcmVlemluZyBhdG1vc3BoZXJlJywgJ0hhcnNoIFVWIHJhZGlhdGlvbiBvbiBzdXJmYWNlJywgJ0xpcXVpZCB3YXRlciBtb3N0bHkgYnVyaWVkJ10sXG4gICAgYWNjZW50Q29sb3I6ICcjZjk3MzE2JyxcbiAgfSxcbiAgZXVyb3BhOiB7XG4gICAgaWQ6ICdldXJvcGEnLFxuICAgIG5hbWU6ICdFdXJvcGEnLFxuICAgIHN1YnRpdGxlOiAnSnVwaXRlclx1MjAxOXMgR2xvYmFsIE9jZWFuIE1vb24nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9ldXJvcGEucG5nJyxcbiAgICBhY2Nlc3NEaWZmaWN1bHR5OiAnSGFyZCcsXG4gICAgdHJhbnNpdFllYXJzOiAzLFxuICAgIGhhemFyZENoYW5jZTogMC4yOCxcbiAgICBoYXphcmROYW1lOiAnSnVwaXRlciBSYWRpYXRpb24gU3Bpa2UnLFxuICAgIGhhemFyZERlc2M6ICdJbnRlbnNlIHJhZGlhdGlvbiBiZWx0cyBhcm91bmQgSnVwaXRlciBzY3JhbWJsZSB1bnNoaWVsZGVkIHByb2JlIGVsZWN0cm9uaWNzLicsXG4gICAgdHJ1ZVNjb3JlczogeyBzb2x2ZW50OiA5NiwgY2hub3BzOiA3OCwgZW5lcmd5OiA4OCB9LFxuICAgIGluaXRpYWxFc3RpbWF0ZXM6IHsgc29sdmVudDogNjUsIGNobm9wczogNDAsIGVuZXJneTogNDggfSxcbiAgICBzb2x2ZW50Tm90ZTogJ0dsb2JhbCBzYWx0eSBsaXF1aWQgd2F0ZXIgb2NlYW5cdTIwMTR0d2ljZSBFYXJ0aFx1MjAxOXMgb2NlYW4gdm9sdW1lIScsXG4gICAgY2hub3BzTm90ZTogJ0NvbWV0IGltcGFjdHMgJiBvY2Vhbi1yb2NrIGNoZW1pc3RyeSBzdXBwbHkga2V5IG9yZ2FuaWMgaW5ncmVkaWVudHMuJyxcbiAgICBlbmVyZ3lOb3RlOiAnSnVwaXRlclx1MjAxOXMgZ3Jhdml0eSBmbGV4ZXMgRXVyb3BhICh0aWRhbCBoZWF0aW5nKSBwb3dlcmluZyBzZWFmbG9vciB2ZW50cy4nLFxuICAgIHByb3M6IFsnSHVnZSBzYWx0eSBsaXF1aWQgb2NlYW4nLCAnU3Ryb25nIHRpZGFsIGhlYXRpbmcgZW5lcmd5JywgJ09jZWFuIHRvdWNoZXMgcm9ja3kgc2VhZmxvb3InXSxcbiAgICBjb25zOiBbJ0ludGVuc2UgSnVwaXRlciByYWRpYXRpb24nLCAnVGhpY2sgMTVcdTIwMTMyNSBrbSBpY2Ugc2hlbGwnLCAnTG9uZyAzLXllYXIgam91cm5leSddLFxuICAgIGFjY2VudENvbG9yOiAnIzM4YmRmOCcsXG4gIH0sXG4gIGVuY2VsYWR1czoge1xuICAgIGlkOiAnZW5jZWxhZHVzJyxcbiAgICBuYW1lOiAnRW5jZWxhZHVzJyxcbiAgICBzdWJ0aXRsZTogJ1NhdHVyblx1MjAxOXMgR2V5c2VyLVBsdW1lIE1vb24nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9lbmNlbGFkdXMucG5nJyxcbiAgICBhY2Nlc3NEaWZmaWN1bHR5OiAnTWVkaXVtJyxcbiAgICB0cmFuc2l0WWVhcnM6IDMsXG4gICAgaGF6YXJkQ2hhbmNlOiAwLjE0LFxuICAgIGhhemFyZE5hbWU6ICdDcnlvLUdleXNlciBTdXJnZScsXG4gICAgaGF6YXJkRGVzYzogJ0hpZ2gtc3BlZWQgaWNlIGNyeXN0YWxzIGZyb20gdGlnZXItc3RyaXBlIHZlbnRzIGJ1ZmZldCBsb3ctYWx0aXR1ZGUgb3JiaXRlcnMuJyxcbiAgICB0cnVlU2NvcmVzOiB7IHNvbHZlbnQ6IDk0LCBjaG5vcHM6IDkyLCBlbmVyZ3k6IDk0IH0sXG4gICAgaW5pdGlhbEVzdGltYXRlczogeyBzb2x2ZW50OiA2MiwgY2hub3BzOiA1MiwgZW5lcmd5OiA1NCB9LFxuICAgIHNvbHZlbnROb3RlOiAnV2FybSBzYWx0eSBzdWJzdXJmYWNlIG9jZWFuIHNwcmF5aW5nIGRpcmVjdGx5IGludG8gc3BhY2UhJyxcbiAgICBjaG5vcHNOb3RlOiAnQ29tcGxleCBvcmdhbmljcywgaHlkcm9nZW4gJiBwaG9zcGhvcnVzIGRldGVjdGVkIGluIHBsdW1lcy4nLFxuICAgIGVuZXJneU5vdGU6ICdDb25maXJtZWQgaHlkcm90aGVybWFsIHZlbnRzIG1peGluZyBob3Qgcm9jayB3aXRoIG9jZWFuIHdhdGVyLicsXG4gICAgcHJvczogWydGcmVlIG9jZWFuIHNhbXBsZXMgdmlhIHBsdW1lcyEnLCAnQ29uZmlybWVkIGh5ZHJvdGhlcm1hbCBlbmVyZ3knLCAnTG93IHJhZGlhdGlvbiBlbnZpcm9ubWVudCddLFxuICAgIGNvbnM6IFsnRGlzdGFudCAzLXllYXIgU2F0dXJuIHRyaXAnLCAnU21hbGwgbW9vbiB3aXRoIHdlYWsgZ3Jhdml0eScsICdWZXJ5IGRpbSBzdW5saWdodCAoLTIwMFx1MDBCMEMgc3VyZmFjZSknXSxcbiAgICBhY2NlbnRDb2xvcjogJyM2N2U4ZjknLFxuICB9LFxuICB0aXRhbjoge1xuICAgIGlkOiAndGl0YW4nLFxuICAgIG5hbWU6ICdUaXRhbicsXG4gICAgc3VidGl0bGU6ICdHb2xkZW4gSGF6ZSAmIE1ldGhhbmUgTGFrZXMnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90aXRhbi5wbmcnLFxuICAgIGFjY2Vzc0RpZmZpY3VsdHk6ICdIYXJkJyxcbiAgICB0cmFuc2l0WWVhcnM6IDQsXG4gICAgaGF6YXJkQ2hhbmNlOiAwLjE4LFxuICAgIGhhemFyZE5hbWU6ICdDcnlvZ2VuaWMgTWV0aGFuZSBTcXVhbGwnLFxuICAgIGhhemFyZERlc2M6ICdEZW5zZSBpY3kgaHlkcm9jYXJib24gd2luZHMgYW5kIGhhemUgZGlzcnVwdCBvcHRpY2FsIGNvbW1zIGFuZCBzZW5zb3JzLicsXG4gICAgdHJ1ZVNjb3JlczogeyBzb2x2ZW50OiA3NiwgY2hub3BzOiA5NywgZW5lcmd5OiA2NCB9LFxuICAgIGluaXRpYWxFc3RpbWF0ZXM6IHsgc29sdmVudDogNDYsIGNobm9wczogNjAsIGVuZXJneTogMzggfSxcbiAgICBzb2x2ZW50Tm90ZTogJ0xpcXVpZCBtZXRoYW5lL2V0aGFuZSBsYWtlcyBvbiBzdXJmYWNlICsgZGVlcCB3YXRlciBvY2VhbiBiZWxvdy4nLFxuICAgIGNobm9wc05vdGU6ICdSaWNoZXN0IG9yZ2FuaWMgY2hlbWlzdHJ5IGxhYiBpbiB0aGUgU29sYXIgU3lzdGVtIScsXG4gICAgZW5lcmd5Tm90ZTogJ0RpbSBzdW5saWdodCBkcml2ZXMgYXRtb3NwaGVyaWMgY2hlbWlzdHJ5OyBjaGVtaWNhbCBncmFkaWVudHMgYXQgc3VyZmFjZS4nLFxuICAgIHByb3M6IFsnQWJ1bmRhbnQgb3JnYW5pYyBtb2xlY3VsZXMnLCAnVGhpY2sgcHJvdGVjdGl2ZSBhdG1vc3BoZXJlJywgJ1R3byBsaXF1aWQgc29sdmVudHMgKG1ldGhhbmUgJiB3YXRlciknXSxcbiAgICBjb25zOiBbJ0xvbmdlc3QgNC15ZWFyIHRyYW5zaXQnLCAnRXh0cmVtZSBjb2xkICgtMTc5XHUwMEIwQyknLCAnVmVyeSBsb3cgc29sYXIgZW5lcmd5J10sXG4gICAgYWNjZW50Q29sb3I6ICcjZmJiZjI0JyxcbiAgfSxcbiAgdmVudXM6IHtcbiAgICBpZDogJ3ZlbnVzJyxcbiAgICBuYW1lOiAnVmVudXMgQ2xvdWRzJyxcbiAgICBzdWJ0aXRsZTogJ1RlbXBlcmF0ZSA1MCBrbSBDbG91ZCBEZWNrJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdmVudXMucG5nJyxcbiAgICBhY2Nlc3NEaWZmaWN1bHR5OiAnTWVkaXVtJyxcbiAgICB0cmFuc2l0WWVhcnM6IDEsXG4gICAgaGF6YXJkQ2hhbmNlOiAwLjI0LFxuICAgIGhhemFyZE5hbWU6ICdTdWxmdXJpYyBBY2lkIFR1cmJ1bGVuY2UnLFxuICAgIGhhemFyZERlc2M6ICdDb3Jyb3NpdmUgMzAwIGttL2ggY2xvdWQgZ3VzdHMgd2VhciBkb3duIGJhbGxvb24gZW52ZWxvcGVzIGFuZCBzZW5zb3JzLicsXG4gICAgdHJ1ZVNjb3JlczogeyBzb2x2ZW50OiA0MiwgY2hub3BzOiA1NiwgZW5lcmd5OiA4MiB9LFxuICAgIGluaXRpYWxFc3RpbWF0ZXM6IHsgc29sdmVudDogMjgsIGNobm9wczogMzQsIGVuZXJneTogNTggfSxcbiAgICBzb2x2ZW50Tm90ZTogJ0FjaWRpYyBkcm9wbGV0cyBhdCA1MCBrbSBhbHRpdHVkZVx1MjAxNEVhcnRoLWxpa2UgdGVtcGVyYXR1cmUsIHZlcnkgbG93IHdhdGVyLicsXG4gICAgY2hub3BzTm90ZTogJ0NhcmJvbiwgc3VsZnVyICYgbml0cm9nZW4gcHJlc2VudCwgYnV0IGhhcnNoIGFjaWQgYnJlYWtzIGZyYWdpbGUgbW9sZWN1bGVzLicsXG4gICAgZW5lcmd5Tm90ZTogJ0FidW5kYW50IHN1bmxpZ2h0IGFuZCBhY3RpdmUgY2hlbWljYWwgZ3JhZGllbnRzIGluIGNsb3VkIGxheWVycy4nLFxuICAgIHByb3M6IFsnRmFzdCAxLXllYXIgdHJhdmVsIHRpbWUnLCAnRWFydGgtbGlrZSB0ZW1wICYgcHJlc3N1cmUgYXQgNTAga20nLCAnU3Ryb25nIHNvbGFyIGVuZXJneSddLFxuICAgIGNvbnM6IFsnQ29uY2VudHJhdGVkIHN1bGZ1cmljIGFjaWQgY2xvdWRzJywgJ0NydXNoaW5nIDQ2NVx1MDBCMEMgc3VyZmFjZSBiZWxvdycsICdWZXJ5IHNjYXJjZSBsaXF1aWQgd2F0ZXInXSxcbiAgICBhY2NlbnRDb2xvcjogJyNmZGUwNDcnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFBST0JFUzogUHJvYmVDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnb3JiaXRlcicsXG4gICAgbmFtZTogJ1JlY29uIE9yYml0ZXInLFxuICAgIGNvc3Q6IDE1MCxcbiAgICByZXBSZXF1aXJlZDogMCxcbiAgICBjb25maWRlbmNlUGVyWWVhcjogMTgsXG4gICAgc29sdmVudEJvb3N0OiAxLjAsXG4gICAgY2hub3BzQm9vc3Q6IDAuOSxcbiAgICBlbmVyZ3lCb29zdDogMC45LFxuICAgIGJvbnVzV29ybGRzOiBbJ21hcnMnLCAndmVudXMnXSxcbiAgICBzaG9ydFRhZzogJ0Zhc3QgU3VydmV5JyxcbiAgICBkZXNjcmlwdGlvbjogJ01hcHMgdGVycmFpbiwgaWNlIHNoZWxscywgYW5kIGF0bW9zcGhlcmljIGNoZW1pc3RyeSBmcm9tIG9yYml0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xhbmRlcicsXG4gICAgbmFtZTogJ1N1cmZhY2UgTGFuZGVyJyxcbiAgICB2ZW51c05hbWU6ICdDbG91ZCBBZXJvYm90IEJhbGxvb24nLFxuICAgIGNvc3Q6IDIyMCxcbiAgICByZXBSZXF1aXJlZDogMCxcbiAgICBjb25maWRlbmNlUGVyWWVhcjogMjQsXG4gICAgc29sdmVudEJvb3N0OiAxLjE1LFxuICAgIGNobm9wc0Jvb3N0OiAxLjEsXG4gICAgZW5lcmd5Qm9vc3Q6IDEuMCxcbiAgICBib251c1dvcmxkczogWydtYXJzJywgJ3ZlbnVzJywgJ3RpdGFuJ10sXG4gICAgc2hvcnRUYWc6ICdEaXJlY3QgU2FtcGxlJyxcbiAgICBkZXNjcmlwdGlvbjogJ1NhbXBsZXMgc3VyZmFjZSBzb2lsIG9yIGZsb2F0cyBpbiBWZW51cyBjbG91ZHMgdG8gdGVzdCBsb2NhbCBoYWJpdGFiaWxpdHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BlY3Ryb21ldGVyJyxcbiAgICBuYW1lOiAnTWFzcyBTcGVjdHJvbWV0ZXInLFxuICAgIGNvc3Q6IDI2MCxcbiAgICByZXBSZXF1aXJlZDogMCxcbiAgICBjb25maWRlbmNlUGVyWWVhcjogMjYsXG4gICAgc29sdmVudEJvb3N0OiAxLjAsXG4gICAgY2hub3BzQm9vc3Q6IDEuNCxcbiAgICBlbmVyZ3lCb29zdDogMS4wLFxuICAgIGJvbnVzV29ybGRzOiBbJ2VuY2VsYWR1cycsICd0aXRhbiddLFxuICAgIHNob3J0VGFnOiAnQ0hOT1BTIEh1bnRlcicsXG4gICAgZGVzY3JpcHRpb246ICdXZWlnaHMgbW9sZWN1bGVzIGluIHBsdW1lcyBvciBhaXIgdG8gc3BvdCBjb21wbGV4IENITk9QUyBvcmdhbmljcy4nLFxuICAgIHVubG9ja0NvbmNlcHQ6ICdzcGVjdHJvc2NvcHknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyYWRhcicsXG4gICAgbmFtZTogJ0ljZS1QZW5ldHJhdGluZyBSYWRhcicsXG4gICAgY29zdDogMzIwLFxuICAgIHJlcFJlcXVpcmVkOiAzMCxcbiAgICBjb25maWRlbmNlUGVyWWVhcjogMzAsXG4gICAgc29sdmVudEJvb3N0OiAxLjQ1LFxuICAgIGNobm9wc0Jvb3N0OiAwLjk1LFxuICAgIGVuZXJneUJvb3N0OiAxLjM1LFxuICAgIGJvbnVzV29ybGRzOiBbJ2V1cm9wYScsICdlbmNlbGFkdXMnLCAnbWFycyddLFxuICAgIHNob3J0VGFnOiAnT2NlYW4gTWFwcGVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ1NlbmRzIHJhZGlvIHdhdmVzIHRocm91Z2ggbWlsZXMgb2YgaWNlIHRvIG1lYXN1cmUgb2NlYW5zICYgdGlkYWwgaGVhdC4nLFxuICAgIHVubG9ja0NvbmNlcHQ6ICdpY2VfcmFkYXInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdydGdfbGFiJyxcbiAgICBuYW1lOiAnU2hpZWxkZWQgUlRHIExhYicsXG4gICAgY29zdDogMzgwLFxuICAgIHJlcFJlcXVpcmVkOiA0NSxcbiAgICBjb25maWRlbmNlUGVyWWVhcjogMzIsXG4gICAgc29sdmVudEJvb3N0OiAxLjIsXG4gICAgY2hub3BzQm9vc3Q6IDEuMjUsXG4gICAgZW5lcmd5Qm9vc3Q6IDEuMyxcbiAgICBib251c1dvcmxkczogWydldXJvcGEnLCAndGl0YW4nLCAnbWFycyddLFxuICAgIGhhemFyZEltbXVuZTogdHJ1ZSxcbiAgICBzaG9ydFRhZzogJ0hhemFyZC1Qcm9vZicsXG4gICAgZGVzY3JpcHRpb246ICdOdWNsZWFyLXBvd2VyZWQsIHJhZGlhdGlvbi1oYXJkZW5lZCBsYWIgdGhhdCBrZWVwcyB3b3JraW5nIHRocm91Z2ggc3Rvcm1zICYgcmFkaWF0aW9uLicsXG4gICAgdW5sb2NrQ29uY2VwdDogJ3JhZGlhdGlvbl9zaGllbGRpbmcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcnlvX3N1YicsXG4gICAgbmFtZTogJ0NyeW8tU3VibWVyc2libGUnLFxuICAgIGNvc3Q6IDQ4MCxcbiAgICByZXBSZXF1aXJlZDogNzAsXG4gICAgY29uZmlkZW5jZVBlclllYXI6IDQyLFxuICAgIHNvbHZlbnRCb29zdDogMS41LFxuICAgIGNobm9wc0Jvb3N0OiAxLjUsXG4gICAgZW5lcmd5Qm9vc3Q6IDEuNSxcbiAgICBib251c1dvcmxkczogWydldXJvcGEnLCAnZW5jZWxhZHVzJywgJ3RpdGFuJ10sXG4gICAgaGF6YXJkSW1tdW5lOiB0cnVlLFxuICAgIHNob3J0VGFnOiAnRGVmaW5pdGl2ZSBMaWZlIFNlYXJjaCcsXG4gICAgZGVzY3JpcHRpb246ICdEZWVwIGRyaWxsICYgb2NlYW4gZXhwbG9yZXIgYnVpbHQgdG8gc2VhcmNoIGRpcmVjdGx5IGZvciBtaWNyb2JpYWwgbGlmZSBzaWducy4nLFxuICAgIHVubG9ja0NvbmNlcHQ6ICdleHRyZW1vcGhpbGVzJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBQUk9CRV9CWV9JRDogUmVjb3JkPFByb2JlQ29uZmlnWydpZCddLCBQcm9iZUNvbmZpZz4gPSBQUk9CRVMucmVkdWNlKFxuICAoYWNjLCBwKSA9PiB7XG4gICAgYWNjW3AuaWRdID0gcDtcbiAgICByZXR1cm4gYWNjO1xuICB9LFxuICB7fSBhcyBSZWNvcmQ8UHJvYmVDb25maWdbJ2lkJ10sIFByb2JlQ29uZmlnPlxuKTtcblxuZXhwb3J0IGNvbnN0IEJSRUFLVEhST1VHSFM6IEJyZWFrdGhyb3VnaERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdtYXJzX2JyaW5lcycsXG4gICAgd29ybGRJZDogJ21hcnMnLFxuICAgIHRpdGxlOiAnU2Vhc29uYWwgU3Vic3VyZmFjZSBCcmluZXMgTWFwcGVkJyxcbiAgICBzdW1tYXJ5OiAnUmFkYXIgYW5kIGxhbmRlciBkYXRhIGNvbmZpcm0gc2FsdHkgdW5kZXJncm91bmQgd2F0ZXIgcG9ja2V0cyBzaGllbGRlZCBmcm9tIGhhcnNoIFVWIHJheXMuJyxcbiAgICBtaW5Db25maWRlbmNlOiA0NSxcbiAgICByZXBSZXdhcmQ6IDE0LFxuICAgIHNjb3JlUmV3YXJkOiAyMjAsXG4gICAgYnVkZ2V0Qm9udXM6IDcwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXJzX2Jpb3NpZycsXG4gICAgd29ybGRJZDogJ21hcnMnLFxuICAgIHRpdGxlOiAnQW5jaWVudCBMYWtlYmVkIE9yZ2FuaWMgQXJjaGl2ZScsXG4gICAgc3VtbWFyeTogJ0RlZXAgY29yZSBzYW1wbGVzIHJldmVhbCBwcmVzZXJ2ZWQgY29tcGxleCBjYXJib24gY2hhaW5zIGluIDMuNS1iaWxsaW9uLXllYXItb2xkIG11ZHN0b25lcy4nLFxuICAgIG1pbkNvbmZpZGVuY2U6IDg1LFxuICAgIHJlcFJld2FyZDogMjAsXG4gICAgc2NvcmVSZXdhcmQ6IDM4MCxcbiAgICBidWRnZXRCb251czogMTEwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdldXJvcGFfb2NlYW4nLFxuICAgIHdvcmxkSWQ6ICdldXJvcGEnLFxuICAgIHRpdGxlOiAnR2xvYmFsIFNhbHR5IE9jZWFuIFByb2ZpbGVkJyxcbiAgICBzdW1tYXJ5OiAnTWFnbmV0aWMgYW5kIHJhZGFyIHN3ZWVwcyBjb25maXJtIGEgMTAwIGttIGRlZXAgc2FsdHkgb2NlYW4gZmxleGluZyB1bmRlciBFdXJvcGFcdTIwMTlzIGljZS4nLFxuICAgIG1pbkNvbmZpZGVuY2U6IDQ1LFxuICAgIHJlcFJld2FyZDogMTgsXG4gICAgc2NvcmVSZXdhcmQ6IDMwMCxcbiAgICBidWRnZXRCb251czogOTAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V1cm9wYV92ZW50cycsXG4gICAgd29ybGRJZDogJ2V1cm9wYScsXG4gICAgdGl0bGU6ICdTZWFmbG9vciBIeWRyb3RoZXJtYWwgUGx1bWUgQ29uZmlybWVkJyxcbiAgICBzdW1tYXJ5OiAnVGlkYWwgaGVhdGluZyBkcml2ZXMgd2FybSBtaW5lcmFsIGNoaW1uZXlzIG9uIEV1cm9wYVx1MjAxOXMgb2NlYW4gZmxvb3JcdTIwMTRhbiBpZGVhbCBlbmVyZ3kgZ3JhZGllbnQhJyxcbiAgICBtaW5Db25maWRlbmNlOiA4NSxcbiAgICByZXBSZXdhcmQ6IDI2LFxuICAgIHNjb3JlUmV3YXJkOiA1MjAsXG4gICAgYnVkZ2V0Qm9udXM6IDE1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnZW5jZWxhZHVzX3BsdW1lJyxcbiAgICB3b3JsZElkOiAnZW5jZWxhZHVzJyxcbiAgICB0aXRsZTogJ1Bob3NwaG9ydXMgJiBDb21wbGV4IE9yZ2FuaWNzIGluIFBsdW1lcycsXG4gICAgc3VtbWFyeTogJ0ZseWluZyB0aHJvdWdoIEVuY2VsYWR1c1x1MjAxOXMgc291dGgtcG9sZSBnZXlzZXJzIGRldGVjdHMgYWxsIHNpeCBDSE5PUFMgbGlmZSBlbGVtZW50cyEnLFxuICAgIG1pbkNvbmZpZGVuY2U6IDQ1LFxuICAgIHJlcFJld2FyZDogMjAsXG4gICAgc2NvcmVSZXdhcmQ6IDM0MCxcbiAgICBidWRnZXRCb251czogMTAwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbmNlbGFkdXNfdmVudHMnLFxuICAgIHdvcmxkSWQ6ICdlbmNlbGFkdXMnLFxuICAgIHRpdGxlOiAnQWN0aXZlIEFsa2FsaW5lIEh5ZHJvdGhlcm1hbCBWZW50cycsXG4gICAgc3VtbWFyeTogJ01vbGVjdWxhciBoeWRyb2dlbiBhbmQgc2lsaWNhIG5hbm9wYXJ0aWNsZXMgcHJvdmUgd2FybSwgbGlmZS1mcmllbmRseSBzZWFmbG9vciB2ZW50cyByaWdodCBub3cuJyxcbiAgICBtaW5Db25maWRlbmNlOiA4NSxcbiAgICByZXBSZXdhcmQ6IDI4LFxuICAgIHNjb3JlUmV3YXJkOiA1NDAsXG4gICAgYnVkZ2V0Qm9udXM6IDE2MCxcbiAgfSxcbiAge1xuICAgIGlkOiAndGl0YW5fY2hlbWlzdHJ5JyxcbiAgICB3b3JsZElkOiAndGl0YW4nLFxuICAgIHRpdGxlOiAnUHJlYmlvdGljIEhhemUgJiBNZXRoYW5lIEN5Y2xlIE1hcHBlZCcsXG4gICAgc3VtbWFyeTogJ01hc3Mgc3BlY3Ryb21ldHJ5IHVuY292ZXJzIG5pdHJvZ2VuLXJpY2ggb3JnYW5pYyBidWlsZGluZyBibG9ja3MgcmFpbmluZyBpbnRvIFRpdGFuXHUyMDE5cyBzZWFzLicsXG4gICAgbWluQ29uZmlkZW5jZTogNDUsXG4gICAgcmVwUmV3YXJkOiAxOCxcbiAgICBzY29yZVJld2FyZDogMzEwLFxuICAgIGJ1ZGdldEJvbnVzOiA5NSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGl0YW5fY2VsbCcsXG4gICAgd29ybGRJZDogJ3RpdGFuJyxcbiAgICB0aXRsZTogJ0V4b3RpYyBDcnlvLU1lbWJyYW5lIENoZW1pc3RyeSBGb3VuZCcsXG4gICAgc3VtbWFyeTogJ1NjaWVudGlzdHMgZGlzY292ZXIgbW9sZWN1bGVzIHRoYXQgY291bGQgZm9ybSBjZWxsLWxpa2UgYnViYmxlcyBldmVuIGluIC0xNzlcdTAwQjBDIGxpcXVpZCBtZXRoYW5lIScsXG4gICAgbWluQ29uZmlkZW5jZTogODUsXG4gICAgcmVwUmV3YXJkOiAyNCxcbiAgICBzY29yZVJld2FyZDogNDYwLFxuICAgIGJ1ZGdldEJvbnVzOiAxNDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZlbnVzX2Nsb3VkcycsXG4gICAgd29ybGRJZDogJ3ZlbnVzJyxcbiAgICB0aXRsZTogJ1RlbXBlcmF0ZSBDbG91ZCBEZWNrIFN1cnZleWVkJyxcbiAgICBzdW1tYXJ5OiAnQWVyb2JvdCBiYWxsb29ucyBjb25maXJtIEVhcnRoLWxpa2UgMjVcdTAwQjBDIHRlbXBlcmF0dXJlcyBhbmQgMS1iYXIgcHJlc3N1cmUgNTAga20gYWJvdmUgVmVudXMuJyxcbiAgICBtaW5Db25maWRlbmNlOiA0NSxcbiAgICByZXBSZXdhcmQ6IDE0LFxuICAgIHNjb3JlUmV3YXJkOiAyMzAsXG4gICAgYnVkZ2V0Qm9udXM6IDc1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZW51c19yZWRveCcsXG4gICAgd29ybGRJZDogJ3ZlbnVzJyxcbiAgICB0aXRsZTogJ0Nsb3VkLUxheWVyIENoZW1pY2FsIEVuZXJneSBHcmFkaWVudCcsXG4gICAgc3VtbWFyeTogJ1N1bmxpZ2h0IGFuZCBzdWxmdXItaXJvbiBjaGVtaXN0cnkgY3JlYXRlIHVzYWJsZSBlbmVyZ3kgbmljaGVzIGluc2lkZSBWZW51c1x1MjAxOXMgdXBwZXIgaGF6ZS4nLFxuICAgIG1pbkNvbmZpZGVuY2U6IDg1LFxuICAgIHJlcFJld2FyZDogMTgsXG4gICAgc2NvcmVSZXdhcmQ6IDM0MCxcbiAgICBidWRnZXRCb251czogMTAwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8Q29uY2VwdERlZlsnaWQnXSwgQ29uY2VwdERlZj4gPSB7XG4gIHNvbHZlbnQ6IHtcbiAgICBpZDogJ3NvbHZlbnQnLFxuICAgIHRlcm06ICdMaXF1aWQgU29sdmVudCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgbGlxdWlkXHUyMDE0dXN1YWxseSB3YXRlclx1MjAxNHRoYXQgZGlzc29sdmVzIG51dHJpZW50cyBhbmQgbGV0cyBtb2xlY3VsZXMgYnVtcCB0b2dldGhlciB0byBidWlsZCBsaXZpbmcgY2VsbHMuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnV2l0aG91dCBhIGxpcXVpZCBtZWRpdW0sIGNoZW1pc3RyeSBoYXBwZW5zIHRvbyBzbG93bHkgZm9yIGxpZmUuIEV1cm9wYSBhbmQgRW5jZWxhZHVzIGhhdmUgaHVnZSBsaXF1aWQgd2F0ZXIgb2NlYW5zLCB3aGlsZSBUaXRhbiBldmVuIGhhcyBsaXF1aWQgbWV0aGFuZSBsYWtlcyEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnRWFydGggbGlmZSB1c2VzIGxpcXVpZCB3YXRlciBpbnNpZGUgZXZlcnkgY2VsbCwgd2hpY2ggaXMgd2h5IE5BU0FcdTIwMTlzIGNsYXNzaWMgbW90dG8gaXMgXCJGb2xsb3cgdGhlIFdhdGVyLlwiJyxcbiAgfSxcbiAgY2hub3BzOiB7XG4gICAgaWQ6ICdjaG5vcHMnLFxuICAgIHRlcm06ICdDSE5PUFMgT3JnYW5pYyBDaGVtaXN0cnknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGUgc2l4IHN1cGVyc3RhciBjaGVtaWNhbCBlbGVtZW50cyBvZiBsaWZlOiBDYXJib24sIEh5ZHJvZ2VuLCBOaXRyb2dlbiwgT3h5Z2VuLCBQaG9zcGhvcnVzLCBhbmQgU3VsZnVyLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ1RoZXNlIHNpeCBlbGVtZW50cyBzbmFwIHRvZ2V0aGVyIHRvIGZvcm0gRE5BLCBwcm90ZWlucywgYW5kIGNlbGwgd2FsbHMuIEZpbmRpbmcgYWxsIHNpeFx1MjAxNGVzcGVjaWFsbHkgUGhvc3Bob3J1c1x1MjAxNGlzIGEgaHVnZSBhc3Ryb2Jpb2xvZ3kgbWlsZXN0b25lIScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdUaGUgQ2Fzc2luaSBzcGFjZWNyYWZ0IGRldGVjdGVkIENhcmJvbiwgSHlkcm9nZW4sIE5pdHJvZ2VuLCBPeHlnZW4sIGFuZCBQaG9zcGhvcnVzIGluc2lkZSBFbmNlbGFkdXNcdTIwMTlzIGljeSBwbHVtZXMuJyxcbiAgfSxcbiAgZW5lcmd5X2dyYWRpZW50OiB7XG4gICAgaWQ6ICdlbmVyZ3lfZ3JhZGllbnQnLFxuICAgIHRlcm06ICdFbmVyZ3kgR3JhZGllbnRzJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBkaWZmZXJlbmNlIGluIGVuZXJneSAobGlrZSBob3QgdnMuIGNvbGQgd2F0ZXIsIG9yIHN1bmxpZ2h0IHZzLiBjaGVtaWNhbCByZWFjdGlvbnMpIHRoYXQgbWljcm9iZXMgY2FuIHRhcCB0byBzdGF5IGFsaXZlLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ0V2ZW4gd2l0aCB3YXRlciBhbmQgb3JnYW5pY3MsIGxpZmUgbmVlZHMgYSBwb3dlciBzb3VyY2UhIERlZXAgb2NlYW4gd29ybGRzIHdpdGhvdXQgc3VubGlnaHQgcmVseSBvbiBjaGVtaWNhbCBlbmVyZ3kgZnJvbSBzZWFmbG9vciBoeWRyb3RoZXJtYWwgdmVudHMuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ0RlZXAtc2VhIG1pY3JvYmVzIG9uIEVhcnRoIHRocml2ZSBuZWFyIHBpdGNoLWJsYWNrIHZvbGNhbmljIHZlbnRzIHVzaW5nIGNoZW1pY2FsIGVuZXJneSBpbnN0ZWFkIG9mIHN1bmxpZ2h0LicsXG4gIH0sXG4gIHRyYW5zaXRfd2luZG93OiB7XG4gICAgaWQ6ICd0cmFuc2l0X3dpbmRvdycsXG4gICAgdGVybTogJ09yYml0YWwgVHJhbnNpdCBUaW1lJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnSG93IG1hbnkgeWVhcnMgYSBzcGFjZWNyYWZ0IHRha2VzIHRvIGNvYXN0IGZyb20gRWFydGggdG8gYW5vdGhlciBwbGFuZXQgb3IgbW9vbiBhbG9uZyBhIGZ1ZWwtc2F2aW5nIGN1cnZlZCBvcmJpdC4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdNYXJzIGFuZCBWZW51cyBhcmUgb25seSB+MSB5ZWFyIGF3YXksIHNvIHlvdSBnZXQgZmFzdCByZXN1bHRzLiBKdXBpdGVyICgzIHlycykgYW5kIFNhdHVybiAoM1x1MjAxMzQgeXJzKSByZXF1aXJlIGxvbmctdGVybSBwbGFubmluZyBpbiBhIDIwLXllYXIgYnVkZ2V0IScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdOQVNBXHUyMDE5cyBFdXJvcGEgQ2xpcHBlciB0YWtlcyBvdmVyIDUgeWVhcnMgdXNpbmcgZ3Jhdml0eSBhc3Npc3RzIHRvIHJlYWNoIEp1cGl0ZXJcdTIwMTlzIGljeSBtb29uLicsXG4gIH0sXG4gIHNwZWN0cm9zY29weToge1xuICAgIGlkOiAnc3BlY3Ryb3Njb3B5JyxcbiAgICB0ZXJtOiAnTWFzcyBTcGVjdHJvbWV0cnknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIHNjaWVudGlmaWMgXCJtb2xlY3VsYXIgc2NhbGVcIiB0aGF0IHdlaWdocyB0aW55IHBhcnRpY2xlcyBvZiBnYXMgb3IgaWNlIHRvIGlkZW50aWZ5IHRoZSBleGFjdCBjaGVtaWNhbHMgaW5zaWRlLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ0l0IGxldHMgYSBwcm9iZSBmbHkgdGhyb3VnaCBFbmNlbGFkdXNcdTIwMTlzIGdleXNlcnMgb3Igc25pZmYgVGl0YW5cdTIwMTlzIGhhemUgYW5kIGltbWVkaWF0ZWx5IHNwb3QgQ0hOT1BTIG9yZ2FuaWMgYnVpbGRpbmcgYmxvY2tzIHdpdGhvdXQgZXZlbiBsYW5kaW5nLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdNYXNzIHNwZWN0cm9tZXRlcnMgb24gdGhlIEN1cmlvc2l0eSByb3ZlciBhbmQgQ2Fzc2luaSBvcmJpdGVyIGRpc2NvdmVyZWQgb3JnYW5pYyBtb2xlY3VsZXMgb24gTWFycyBhbmQgRW5jZWxhZHVzLicsXG4gIH0sXG4gIHBlZXJfcmV2aWV3OiB7XG4gICAgaWQ6ICdwZWVyX3JldmlldycsXG4gICAgdGVybTogJ1BlZXItUmV2aWV3ZWQgQnJlYWt0aHJvdWdoJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQmVmb3JlIGFubm91bmNpbmcgYSBiaWcgZGlzY292ZXJ5LCBvdGhlciBpbmRlcGVuZGVudCBzY2llbnRpc3RzIGRvdWJsZS1jaGVjayB0aGUgZGF0YSB0byBiZSBzdXJlIGl0IGlzIHNvbGlkLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ1B1Ymxpc2hpbmcgdmVyaWZpZWQgYnJlYWt0aHJvdWdocyBlYXJucyBwdWJsaWMgdHJ1c3QgYW5kIEFnZW5jeSBSZXB1dGF0aW9uLCB1bmxvY2tpbmcgYmlnZ2VyIGJ1ZGdldHMgYW5kIG5leHQtZ2VuZXJhdGlvbiBkZWVwLXNwYWNlIHByb2JlcyEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnQXN0cm9iaW9sb2d5IHRlYW1zIHB1Ymxpc2ggZmluZGluZ3MgaW4gam91cm5hbHMgbGlrZSBOYXR1cmUgYW5kIFNjaWVuY2UgYmVmb3JlIGZ1bmRpbmcgYWdlbmNpZXMgYXBwcm92ZSBmbGFnc2hpcCBtaXNzaW9ucy4nLFxuICB9LFxuICByYWRpYXRpb25fc2hpZWxkaW5nOiB7XG4gICAgaWQ6ICdyYWRpYXRpb25fc2hpZWxkaW5nJyxcbiAgICB0ZXJtOiAnUmFkaWF0aW9uIFNoaWVsZGluZyAmIFJUR3MnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGljayBtZXRhbCB2YXVsdHMgcHJvdGVjdCBlbGVjdHJvbmljcyBmcm9tIGhpZ2gtZW5lcmd5IHNwYWNlIHBhcnRpY2xlcywgd2hpbGUgUmFkaW9pc290b3BlIFRoZXJtb2VsZWN0cmljIEdlbmVyYXRvcnMgKFJUR3MpIHByb3ZpZGUgc3RlYWR5IG51Y2xlYXIgd2FybXRoIGFuZCBwb3dlci4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdKdXBpdGVyXHUyMDE5cyBtYWduZXRpYyBmaWVsZCB0cmFwcyBmaWVyY2UgcmFkaWF0aW9uIGFyb3VuZCBFdXJvcGEsIGFuZCBzdW5saWdodCBhdCBTYXR1cm4gaXMgMTAwXHUwMEQ3IHdlYWtlciB0aGFuIG9uIEVhcnRoXHUyMDE0c28gU2hpZWxkZWQgUlRHIExhYnMga2VlcCB3b3JraW5nIScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdCb3RoIHRoZSBDdXJpb3NpdHkvUGVyc2V2ZXJhbmNlIE1hcnMgcm92ZXJzIGFuZCB0aGUgVm95YWdlciBwcm9iZXMgcnVuIG9uIHJlbGlhYmxlIFJURyBudWNsZWFyIGJhdHRlcmllcy4nLFxuICB9LFxuICBpY2VfcmFkYXI6IHtcbiAgICBpZDogJ2ljZV9yYWRhcicsXG4gICAgdGVybTogJ0ljZS1QZW5ldHJhdGluZyBSYWRhcicsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgcmFkaW8td2F2ZSBzY2FubmVyIHRoYXQgYm91bmNlcyBzaWduYWxzIHRocm91Z2ggbWlsZXMgb2Ygc29saWQgaWNlIHRvIHJldmVhbCBoaWRkZW4gbGlxdWlkIG9jZWFucyB1bmRlcm5lYXRoLicsXG4gICAgd2h5SXRNYXR0ZXJzOlxuICAgICAgJ0V1cm9wYVx1MjAxOXMgY3J1c3QgaXMgMTVcdTIwMTMyNSBrbSB0aGljayEgUmFkYXIgbWFwcyB0aGluIHNwb3RzIGluIHRoZSBpY2Ugd2hlcmUgd2FybSBvY2VhbiB3YXRlciByaXNlcyBjbG9zZSB0byB0aGUgc3VyZmFjZS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnU2NpZW50aXN0cyB1c2UgaWNlLXBlbmV0cmF0aW5nIHJhZGFyIG92ZXIgQW50YXJjdGljYSB0byBtYXAgc3ViZ2xhY2lhbCBsYWtlc1x1MjAxNGFuZCB0aGUgc2FtZSB0ZWNoIGZsaWVzIG9uIEV1cm9wYSBDbGlwcGVyLicsXG4gIH0sXG4gIHRpZGFsX2hlYXRpbmc6IHtcbiAgICBpZDogJ3RpZGFsX2hlYXRpbmcnLFxuICAgIHRlcm06ICdUaWRhbCBIZWF0aW5nJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnR3Jhdml0eSBmcm9tIGEgZ2lhbnQgcGxhbmV0IChsaWtlIEp1cGl0ZXIgb3IgU2F0dXJuKSBzdHJldGNoZXMgYW5kIHNxdWVlemVzIGEgbW9vblx1MjAxOXMgaW50ZXJpb3IsIGNyZWF0aW5nIGZyaWN0aW9uIGhlYXQuJyxcbiAgICB3aHlJdE1hdHRlcnM6XG4gICAgICAnRXZlbiBmYXIgZnJvbSB0aGUgU3VuIHdoZXJlIHNwYWNlIGlzIGZyZWV6aW5nLCB0aWRhbCBoZWF0aW5nIGtlZXBzIEV1cm9wYVx1MjAxOXMgYW5kIEVuY2VsYWR1c1x1MjAxOXMgdW5kZXJncm91bmQgb2NlYW5zIHdhcm0gYW5kIGxpcXVpZCEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnQmVuZCBhIG1ldGFsIHBhcGVyY2xpcCBiYWNrIGFuZCBmb3J0aCBhbmQgaXQgZ2V0cyB3YXJtXHUyMDE0dGlkYWwgaGVhdGluZyB3YXJtcyBlbnRpcmUgaWN5IG1vb25zIHRoZSBzYW1lIHdheS4nLFxuICB9LFxuICBleHRyZW1vcGhpbGVzOiB7XG4gICAgaWQ6ICdleHRyZW1vcGhpbGVzJyxcbiAgICB0ZXJtOiAnRXh0cmVtb3BoaWxlcycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RvdWdoIG1pY3Jvc2NvcGljIGxpZmUgZm9ybXMgdGhhdCB0aHJpdmUgaW4gZXh0cmVtZSBoZWF0LCBmcmVlemluZyBpY2UsIGNydXNoaW5nIG9jZWFuIHByZXNzdXJlLCBvciBzdHJvbmcgYWNpZC4nLFxuICAgIHdoeUl0TWF0dGVyczpcbiAgICAgICdTdHVkeWluZyBFYXJ0aFx1MjAxOXMgZXh0cmVtb3BoaWxlcyB0ZWFjaGVzIGFzdHJvYmlvbG9naXN0cyB3aGVyZSBhbGllbiBtaWNyb2JlcyBjb3VsZCBzdXJ2aXZlIG9uIE1hcnMsIEV1cm9wYSwgRW5jZWxhZHVzLCBUaXRhbiwgb3IgVmVudXMgY2xvdWRzLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdNaWNyb2JlcyBsaXZlIGluc2lkZSBib2lsaW5nIFllbGxvd3N0b25lIGhvdCBzcHJpbmdzLCBBbnRhcmN0aWMgaWNlIGxha2VzLCBhbmQgZGVlcCBvY2VhbiB2ZW50cy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGtpY2tlcjogJ1N0ZXAgMSBvZiA0IFx1MDBCNyBNaXNzaW9uIEJyaWVmaW5nJyxcbiAgICB0aXRsZTogJ1dlbGNvbWUsIENoaWVmIEFzdHJvYmlvbG9neSBTdHJhdGVnaXN0IScsXG4gICAgYm9keTogJ1lvdSBoYXZlIDIwIHllYXJzIGFuZCBhbiBhbm51YWwgc3BhY2UtYWdlbmN5IGJ1ZGdldCB0byByYW5rIGZpdmUgU29sYXIgU3lzdGVtIHdvcmxkc1x1MjAxNE1hcnMsIEV1cm9wYSwgRW5jZWxhZHVzLCBUaXRhbiwgYW5kIFZlbnVzIENsb3Vkc1x1MjAxNGZvciB0aGVpciBwb3RlbnRpYWwgdG8gaG9zdCBhbGllbiBtaWNyb2Jlcy4nLFxuICAgIHRpcDogJ0NsaWNrIGFueSBvZiB0aGUgNSB3b3JsZCBjYXJkcyBpbiB0aGUgTWF0cml4IHRvIGluc3BlY3QgaXRzIHByb3MsIGNvbnMsIGFuZCBkZXBsb3kgc2NpZW50aWZpYyBwcm9iZXMuJyxcbiAgfSxcbiAge1xuICAgIGtpY2tlcjogJ1N0ZXAgMiBvZiA0IFx1MDBCNyBUaGUgMyBJbmdyZWRpZW50cyBvZiBMaWZlJyxcbiAgICB0aXRsZTogJ0ZvbGxvdyBXYXRlciwgQ2hlbWlzdHJ5ICYgRW5lcmd5JyxcbiAgICBib2R5OiAnRXZlcnkgd29ybGQgaXMgc2NvcmVkIG9uIHRocmVlIHVuaXZlcnNhbCBnbG93aW5nIG1ldGVyczogTGlxdWlkIFNvbHZlbnQgKEN5YW4pLCBDSE5PUFMgT3JnYW5pYyBDaGVtaXN0cnkgKEVtZXJhbGQpLCBhbmQgRW5lcmd5IEdyYWRpZW50cyAoQW1iZXIpLiBFYXJseSBzY29yZXMgYXJlIHJvdWdoIGVzdGltYXRlc1x1MjAxNHByb2JlcyB1bmNvdmVyIHRoZSByZWFsIG51bWJlcnMhJyxcbiAgICB0aXA6ICdUYXAgYW55IG1ldGVyIG5hbWUgaW4gdGhlIE1hdHJpeCBoZWFkZXIgb3Igb3BlbiB0aGUgR2xvc3NhcnkgYW55dGltZSBmb3IgcGxhaW4gSy0xMiBkZWZpbml0aW9ucy4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnU3RlcCAzIG9mIDQgXHUwMEI3IFJlYWwtV29ybGQgTWlzc2lvbiBGbG93JyxcbiAgICB0aXRsZTogJ1Byb3Bvc2UgXHUyMTkyIFRyYW5zaXQgXHUyMTkyIERhdGEgXHUyMTkyIEJyZWFrdGhyb3VnaHMnLFxuICAgIGJvZHk6ICdTcGVuZCB5b3VyIGFubnVhbCBidWRnZXQgdG8gbGF1bmNoIHByb2Jlcy4gRGlzdGFudCBtb29ucyBsaWtlIEV1cm9wYSBhbmQgVGl0YW4gdGFrZSAzXHUyMDEzNCB5ZWFycyBvZiB0cmFuc2l0IGJlZm9yZSBjb2xsZWN0aW5nIGRhdGEuIEhpZ2ggZGF0YSBjb25maWRlbmNlIHVubG9ja3MgUGVlci1SZXZpZXdlZCBCcmVha3Rocm91Z2hzIScsXG4gICAgdGlwOiAnUHVibGlzaGluZyBCcmVha3Rocm91Z2hzIGJvb3N0cyB5b3VyIEFnZW5jeSBSZXB1dGF0aW9uLCB3aGljaCB1bmxvY2tzIGFkdmFuY2VkIHByb2JlcyAoSWNlIFJhZGFyLCBTaGllbGRlZCBSVEcgTGFiLCBDcnlvLVN1Ym1lcnNpYmxlKSBhbmQgaW5jcmVhc2VzIHlvdXIgeWVhcmx5IGJ1ZGdldC4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnU3RlcCA0IG9mIDQgXHUwMEI3IEhhemFyZHMgJiBTdHJhdGVneScsXG4gICAgdGl0bGU6ICdQbGFuIEFyb3VuZCBBY2Nlc3MgRGlmZmljdWx0eSAmIEhhemFyZHMnLFxuICAgIGJvZHk6ICdDbG9zZSB3b3JsZHMgKE1hcnMsIFZlbnVzKSBnaXZlIGZhc3QgZWFybHkgUmVwdXRhdGlvbiwgd2hpbGUgb3V0ZXIgb2NlYW4gbW9vbnMgKEV1cm9wYSwgRW5jZWxhZHVzLCBUaXRhbikgaG9sZCB0aGUgYmlnZ2VzdCBkaXNjb3Zlcmllcy4gV2F0Y2ggb3V0IGZvciBkdXN0IHN0b3JtcywgcmFkaWF0aW9uIHNwaWtlcywgYW5kIGFjaWQgdHVyYnVsZW5jZSEnLFxuICAgIHRpcDogJ1lvdSBjYW4gcmVwYWlyIGRhbWFnZWQgcHJvYmVzIG9yIGxhdW5jaCBoYXphcmQtcHJvb2YgU2hpZWxkZWQgUlRHIExhYnMgb25jZSB5b3UgcmVhY2ggNDUgUmVwdXRhdGlvbi4gR29vZCBsdWNrLCBTdHJhdGVnaXN0IScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFdPUkxEX09SREVSLCBXT1JMRFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBTY3JlZW5Nb2RlLCBXb3JsZElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTdGFyIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExhdW5jaEFyYyB7XG4gIHgwOiBudW1iZXI7XG4gIHkwOiBudW1iZXI7XG4gIHgxOiBudW1iZXI7XG4gIHkxOiBudW1iZXI7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBTcGFjZUNhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgbW9kZTogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG5cbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBsYW5ldEltZ3M6IFBhcnRpYWw8UmVjb3JkPFdvcmxkSWQsIEhUTUxJbWFnZUVsZW1lbnQ+PiA9IHt9O1xuICBwcml2YXRlIHN0YXJzOiBTdGFyW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEJ1cnN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGFyY3M6IExhdW5jaEFyY1tdID0gW107XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZDogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmluaXRTdGFycygpO1xuICAgIHRoaXMubG9hZEltYWdlcygpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN0YXJzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDk1OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNjUsXG4gICAgICAgIHNwZWVkOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb2FkSW1hZ2VzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJnID0gbmV3IEltYWdlKCk7XG4gICAgYmcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9iYWNrZHJvcC5wbmcnO1xuICAgIGJnLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdJbWcgPSBiZztcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBpZCBvZiBXT1JMRF9PUkRFUikge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcuc3JjID0gV09STERTW2lkXS5zcHJpdGVQYXRoO1xuICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgICAgdGhpcy5wbGFuZXRJbWdzW2lkXSA9IGltZztcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE1vZGUobW9kZTogU2NyZWVuTW9kZSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckxhdW5jaEZ4KHdvcmxkSW5kZXg6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMud2lkdGggKiAwLjU7XG4gICAgY29uc3Qgc3RhcnRZID0gdGhpcy5oZWlnaHQgKiAwLjkyO1xuICAgIGNvbnN0IHRhcmdldFggPSB0aGlzLndpZHRoICogKDAuMTQgKyB3b3JsZEluZGV4ICogMC4xNCk7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMuaGVpZ2h0ICogMC40MjtcbiAgICB0aGlzLmFyY3MucHVzaCh7XG4gICAgICB4MDogc3RhcnRYLFxuICAgICAgeTA6IHN0YXJ0WSxcbiAgICAgIHgxOiB0YXJnZXRYLFxuICAgICAgeTE6IHRhcmdldFksXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIGNvbG9yLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJCdXJzdChjb2xvcjogc3RyaW5nLCBjb3VudCA9IDI4KTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjQ1O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuMztcbiAgICAgIGNvbnN0IHNwZWVkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZDtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmFyY3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYXJjc1tpXS5wcm9ncmVzcyArPSBjbGFtcGVkICogMS4xNTtcbiAgICAgIGlmICh0aGlzLmFyY3NbaV0ucHJvZ3Jlc3MgPj0gMS4yNSkge1xuICAgICAgICB0aGlzLmFyY3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGNsYW1wZWQ7XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWQ7XG4gICAgICBwLnZ4ICo9IDAuOTc7XG4gICAgICBwLnZ5ICo9IDAuOTc7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNjBiMTgnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIERyYXcgZnVsbC1ibGVlZCBjb3ZlciBzcGFjZSBiYWNrZHJvcFxuICAgIGlmICh0aGlzLmJnSW1nICYmIHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGgsIGggLyB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQpO1xuICAgICAgY29uc3QgZHcgPSB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHcgLSBkdykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IChoIC0gZGgpICogMC41O1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC44NjtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgZHgsIGR5LCBkdywgZGgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG5cbiAgICAvLyBUd2lua2xpbmcgc3RhcmZpZWxkXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjQ1ICsgMC41NSAqIE1hdGguc2luKHRoaXMudGltZSAqIHMuc3BlZWQgKyBzLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMTUsIDIzOCwgMjU1LCAkeyhzLmFscGhhICogdHdpbmtsZSkudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogdywgcy55ICogaCwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBvcmJpdGFsIGdyaWQgcmluZ3MgaW4gYmFja2dyb3VuZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5tb2RlID09PSAndGl0bGUnID8gaCAqIDAuNTIgOiBoICogMS4wNTtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5tYXgodywgaCkgKiAwLjcyO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IDQ7IGkrKykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIChtYXhSICogaSkgLyA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBUaXRsZSBzY3JlZW4gYW5pbWF0ZWQgNS13b3JsZCBzaG93Y2FzZSBvcmJpdGluZyBnZW50bHkgYmVoaW5kIHRoZSB0aXRsZVxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IHJhZGl1c1ggPSBNYXRoLm1pbih3ICogMC4zOSwgNDMwKTtcbiAgICAgIGNvbnN0IHJhZGl1c1kgPSBNYXRoLm1pbihoICogMC4zMywgMjEwKTtcbiAgICAgIGNvbnN0IHBsYW5ldFNpemUgPSBNYXRoLm1heCg1NCwgTWF0aC5taW4oOTYsIE1hdGgubWluKHcsIGgpICogMC4xMykpO1xuXG4gICAgICBXT1JMRF9PUkRFUi5mb3JFYWNoKChpZCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGltZyA9IHRoaXMucGxhbmV0SW1nc1tpZF07XG4gICAgICAgIGlmICghaW1nKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGFuZ2xlID0gKGlkeCAvIFdPUkxEX09SREVSLmxlbmd0aCkgKiBNYXRoLlBJICogMiArIHRoaXMudGltZSAqIDAuMTQ7XG4gICAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiByYWRpdXNYO1xuICAgICAgICBjb25zdCBweSA9IGggKiAwLjUgKyBNYXRoLnNpbihhbmdsZSkgKiByYWRpdXNZO1xuICAgICAgICBjb25zdCBkZXB0aFNjYWxlID0gMC44NCArIDAuMjIgKiBNYXRoLnNpbihhbmdsZSk7XG4gICAgICAgIGNvbnN0IHN6ID0gcGxhbmV0U2l6ZSAqIGRlcHRoU2NhbGU7XG5cbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC43MiArIDAuMjggKiAoKE1hdGguc2luKGFuZ2xlKSArIDEpICogMC41KTtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIHB4IC0gc3ogKiAwLjUsIHB5IC0gc3ogKiAwLjUsIHN6LCBzeik7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBwcm9iZSBsYXVuY2ggdHJhamVjdG9yeSBhcmNzXG4gICAgZm9yIChjb25zdCBhcmMgb2YgdGhpcy5hcmNzKSB7XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgYXJjLnByb2dyZXNzKTtcbiAgICAgIGNvbnN0IG14ID0gKGFyYy54MCArIGFyYy54MSkgKiAwLjU7XG4gICAgICBjb25zdCBteSA9IE1hdGgubWluKGFyYy55MCwgYXJjLnkxKSAtIDExMDtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGFyYy5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBNYXRoLm1heCgwLCBhcmMucHJvZ3Jlc3MgLSAwLjg1KSAqIDIuNSkgKiAwLjc1O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhhcmMueDAsIGFyYy55MCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhteCwgbXksIGFyYy54MSwgYXJjLnkxKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIE1vdmluZyB0ZWxlbWV0cnkgZG90IGFsb25nIHF1YWRyYXRpYyBCZXppZXJcbiAgICAgIGNvbnN0IG9tdCA9IDEgLSB0O1xuICAgICAgY29uc3QgcHggPSBvbXQgKiBvbXQgKiBhcmMueDAgKyAyICogb210ICogdCAqIG14ICsgdCAqIHQgKiBhcmMueDE7XG4gICAgICBjb25zdCBweSA9IG9tdCAqIG9tdCAqIGFyYy55MCArIDIgKiBvbXQgKiB0ICogbXkgKyB0ICogdCAqIGFyYy55MTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBhcmMuY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEJyZWFrdGhyb3VnaCBjZWxlYnJhdGlvbiBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqICgwLjUgKyAwLjUgKiBhbHBoYSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQlJFQUtUSFJPVUdIUywgUFJPQkVfQllfSUQsIFdPUkxEX09SREVSLCBXT1JMRFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVQcm9iZSxcbiAgQ29uY2VwdElkLFxuICBHYW1lU3RhdGUsXG4gIFByb2JlVHlwZUlkLFxuICBTYXZlUGF5bG9hZCxcbiAgV29ybGRJZCxcbiAgV29ybGRTdGF0ZSxcbiAgWWVhclJlcG9ydCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVhfWUVBUlMgPSAyMDtcbmV4cG9ydCBjb25zdCBSRVBBSVJfQ09TVCA9IDgwOyAvLyAkTSB0byBpbW1lZGlhdGVseSByZXBhaXIgYSBoYXphcmQtZGFtYWdlZCBwcm9iZVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFdvcmxkcygpOiBSZWNvcmQ8V29ybGRJZCwgV29ybGRTdGF0ZT4ge1xuICBjb25zdCByZXN1bHQgPSB7fSBhcyBSZWNvcmQ8V29ybGRJZCwgV29ybGRTdGF0ZT47XG4gIGZvciAoY29uc3QgaWQgb2YgV09STERfT1JERVIpIHtcbiAgICBjb25zdCBjZmcgPSBXT1JMRFNbaWRdO1xuICAgIHJlc3VsdFtpZF0gPSB7XG4gICAgICBpZCxcbiAgICAgIGNvbmZpZGVuY2U6IDEwLFxuICAgICAgZGlzY292ZXJlZDogeyAuLi5jZmcuaW5pdGlhbEVzdGltYXRlcyB9LFxuICAgICAgcHJvYmVzOiBbXSxcbiAgICAgIHB1Ymxpc2hlZEJyZWFrdGhyb3VnaHM6IFtdLFxuICAgICAgcmVhZHlCcmVha3Rocm91Z2hzOiBbXSxcbiAgICAgIGFjdGl2ZUhhemFyZDogbnVsbCxcbiAgICB9O1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoYmVzdFNjb3JlID0gMCwgaGFzU2F2ZWRDYW1wYWlnbiA9IGZhbHNlKTogR2FtZVN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgeWVhcjogMSxcbiAgICBtYXhZZWFyczogTUFYX1lFQVJTLFxuICAgIGJ1ZGdldDogNDUwLFxuICAgIHJlcHV0YXRpb246IDEwLFxuICAgIHNjb3JlOiAwLFxuICAgIGJlc3RTY29yZSxcbiAgICBzZWxlY3RlZFdvcmxkSWQ6ICdtYXJzJyxcbiAgICB3b3JsZHM6IGNyZWF0ZUluaXRpYWxXb3JsZHMoKSxcbiAgICB0dXRvcmlhbE9wZW46IGZhbHNlLFxuICAgIHR1dG9yaWFsU3RlcDogMCxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgICBhY3RpdmVDb25jZXB0UG9wdXA6IG51bGwsXG4gICAgeWVhclJlcG9ydDogbnVsbCxcbiAgICBnbG9zc2FyeU9wZW46IGZhbHNlLFxuICAgIG11dGVkOiBmYWxzZSxcbiAgICB0b3RhbFByb2Jlc0xhdW5jaGVkOiAwLFxuICAgIHRvdGFsQnJlYWt0aHJvdWdoczogMCxcbiAgICBoYXphcmRzU3Vydml2ZWQ6IDAsXG4gICAgaGFzU2F2ZWRDYW1wYWlnbixcbiAgICB0b2FzdFRleHQ6IG51bGwsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoeWRyYXRlU3RhdGVGcm9tU2F2ZShcbiAgc2F2ZTogU2F2ZVBheWxvYWQsXG4gIGJlc3RTY29yZTogbnVtYmVyLFxuICBtdXRlZDogYm9vbGVhblxuKTogR2FtZVN0YXRlIHtcbiAgY29uc3QgYmFzZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZShiZXN0U2NvcmUsIHRydWUpO1xuICBjb25zdCB3b3JsZHMgPSBjcmVhdGVJbml0aWFsV29ybGRzKCk7XG5cbiAgaWYgKHNhdmUud29ybGRzICYmIHR5cGVvZiBzYXZlLndvcmxkcyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFdPUkxEX09SREVSKSB7XG4gICAgICBjb25zdCB3ID0gc2F2ZS53b3JsZHNbaWRdO1xuICAgICAgaWYgKCF3KSBjb250aW51ZTtcbiAgICAgIHdvcmxkc1tpZF0gPSB7XG4gICAgICAgIGlkLFxuICAgICAgICBjb25maWRlbmNlOiBOdW1iZXIuaXNGaW5pdGUody5jb25maWRlbmNlKSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdy5jb25maWRlbmNlKSkgOiAxMCxcbiAgICAgICAgZGlzY292ZXJlZDoge1xuICAgICAgICAgIHNvbHZlbnQ6IE51bWJlci5pc0Zpbml0ZSh3LmRpc2NvdmVyZWQ/LnNvbHZlbnQpID8gdy5kaXNjb3ZlcmVkLnNvbHZlbnQgOiBXT1JMRFNbaWRdLmluaXRpYWxFc3RpbWF0ZXMuc29sdmVudCxcbiAgICAgICAgICBjaG5vcHM6IE51bWJlci5pc0Zpbml0ZSh3LmRpc2NvdmVyZWQ/LmNobm9wcykgPyB3LmRpc2NvdmVyZWQuY2hub3BzIDogV09STERTW2lkXS5pbml0aWFsRXN0aW1hdGVzLmNobm9wcyxcbiAgICAgICAgICBlbmVyZ3k6IE51bWJlci5pc0Zpbml0ZSh3LmRpc2NvdmVyZWQ/LmVuZXJneSkgPyB3LmRpc2NvdmVyZWQuZW5lcmd5IDogV09STERTW2lkXS5pbml0aWFsRXN0aW1hdGVzLmVuZXJneSxcbiAgICAgICAgfSxcbiAgICAgICAgcHJvYmVzOiBBcnJheS5pc0FycmF5KHcucHJvYmVzKSA/IHcucHJvYmVzIDogW10sXG4gICAgICAgIHB1Ymxpc2hlZEJyZWFrdGhyb3VnaHM6IEFycmF5LmlzQXJyYXkody5wdWJsaXNoZWRCcmVha3Rocm91Z2hzKSA/IHcucHVibGlzaGVkQnJlYWt0aHJvdWdocyA6IFtdLFxuICAgICAgICByZWFkeUJyZWFrdGhyb3VnaHM6IEFycmF5LmlzQXJyYXkody5yZWFkeUJyZWFrdGhyb3VnaHMpID8gdy5yZWFkeUJyZWFrdGhyb3VnaHMgOiBbXSxcbiAgICAgICAgYWN0aXZlSGF6YXJkOiB0eXBlb2Ygdy5hY3RpdmVIYXphcmQgPT09ICdzdHJpbmcnID8gdy5hY3RpdmVIYXphcmQgOiBudWxsLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIC4uLmJhc2UsXG4gICAgc2NyZWVuOiAncGxheWluZycsXG4gICAgeWVhcjogTnVtYmVyLmlzRmluaXRlKHNhdmUueWVhcikgPyBNYXRoLm1heCgxLCBNYXRoLm1pbihNQVhfWUVBUlMsIHNhdmUueWVhcikpIDogMSxcbiAgICBidWRnZXQ6IE51bWJlci5pc0Zpbml0ZShzYXZlLmJ1ZGdldCkgPyBNYXRoLm1heCgwLCBzYXZlLmJ1ZGdldCkgOiA0NTAsXG4gICAgcmVwdXRhdGlvbjogTnVtYmVyLmlzRmluaXRlKHNhdmUucmVwdXRhdGlvbikgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHNhdmUucmVwdXRhdGlvbikpIDogMTAsXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShzYXZlLnNjb3JlKSA/IE1hdGgubWF4KDAsIHNhdmUuc2NvcmUpIDogMCxcbiAgICBzZWxlY3RlZFdvcmxkSWQ6IFdPUkxEX09SREVSLmluY2x1ZGVzKHNhdmUuc2VsZWN0ZWRXb3JsZElkKSA/IHNhdmUuc2VsZWN0ZWRXb3JsZElkIDogJ21hcnMnLFxuICAgIHdvcmxkcyxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihzYXZlLnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICB0dXRvcmlhbE9wZW46IGZhbHNlLFxuICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShzYXZlLnNlZW5Db25jZXB0cykgPyBzYXZlLnNlZW5Db25jZXB0cyA6IFtdLFxuICAgIHRvdGFsUHJvYmVzTGF1bmNoZWQ6IE51bWJlci5pc0Zpbml0ZShzYXZlLnRvdGFsUHJvYmVzTGF1bmNoZWQpID8gc2F2ZS50b3RhbFByb2Jlc0xhdW5jaGVkIDogMCxcbiAgICB0b3RhbEJyZWFrdGhyb3VnaHM6IE51bWJlci5pc0Zpbml0ZShzYXZlLnRvdGFsQnJlYWt0aHJvdWdocykgPyBzYXZlLnRvdGFsQnJlYWt0aHJvdWdocyA6IDAsXG4gICAgaGF6YXJkc1N1cnZpdmVkOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZS5oYXphcmRzU3Vydml2ZWQpID8gc2F2ZS5oYXphcmRzU3Vydml2ZWQgOiAwLFxuICAgIG11dGVkLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRTYXZlUGF5bG9hZChzdGF0ZTogR2FtZVN0YXRlKTogU2F2ZVBheWxvYWQge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgeWVhcjogc3RhdGUueWVhcixcbiAgICBidWRnZXQ6IHN0YXRlLmJ1ZGdldCxcbiAgICByZXB1dGF0aW9uOiBzdGF0ZS5yZXB1dGF0aW9uLFxuICAgIHNjb3JlOiBzdGF0ZS5zY29yZSxcbiAgICBzZWxlY3RlZFdvcmxkSWQ6IHN0YXRlLnNlbGVjdGVkV29ybGRJZCxcbiAgICB3b3JsZHM6IHN0YXRlLndvcmxkcyxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogc3RhdGUudHV0b3JpYWxDb21wbGV0ZWQsXG4gICAgc2VlbkNvbmNlcHRzOiBzdGF0ZS5zZWVuQ29uY2VwdHMsXG4gICAgdG90YWxQcm9iZXNMYXVuY2hlZDogc3RhdGUudG90YWxQcm9iZXNMYXVuY2hlZCxcbiAgICB0b3RhbEJyZWFrdGhyb3VnaHM6IHN0YXRlLnRvdGFsQnJlYWt0aHJvdWdocyxcbiAgICBoYXphcmRzU3Vydml2ZWQ6IHN0YXRlLmhhemFyZHNTdXJ2aXZlZCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEhhYml0YWJpbGl0eUluZGV4KHdzOiBXb3JsZFN0YXRlKTogbnVtYmVyIHtcbiAgY29uc3QgeyBzb2x2ZW50LCBjaG5vcHMsIGVuZXJneSB9ID0gd3MuZGlzY292ZXJlZDtcbiAgcmV0dXJuIE1hdGgucm91bmQoKHNvbHZlbnQgKyBjaG5vcHMgKyBlbmVyZ3kpIC8gMyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSYW5rZWRXb3JsZHMoc3RhdGU6IEdhbWVTdGF0ZSk6IFdvcmxkU3RhdGVbXSB7XG4gIHJldHVybiBXT1JMRF9PUkRFUi5tYXAoKGlkKSA9PiBzdGF0ZS53b3JsZHNbaWRdKS5zb3J0KChhLCBiKSA9PiB7XG4gICAgY29uc3QgZGlmZiA9IGdldEhhYml0YWJpbGl0eUluZGV4KGIpIC0gZ2V0SGFiaXRhYmlsaXR5SW5kZXgoYSk7XG4gICAgaWYgKGRpZmYgIT09IDApIHJldHVybiBkaWZmO1xuICAgIHJldHVybiBiLmNvbmZpZGVuY2UgLSBhLmNvbmZpZGVuY2U7XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2FsY3VsYXRlQW5udWFsQnVkZ2V0KHJlcHV0YXRpb246IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLnJvdW5kKDM4MCArIHJlcHV0YXRpb24gKiAzLjgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlckNvbmNlcHRJZk5ldyhzdGF0ZTogR2FtZVN0YXRlLCBjb25jZXB0SWQ6IENvbmNlcHRJZCk6IGJvb2xlYW4ge1xuICBpZiAoc3RhdGUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybiBmYWxzZTtcbiAgc3RhdGUuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgaWYgKCFzdGF0ZS5hY3RpdmVDb25jZXB0UG9wdXAgJiYgIXN0YXRlLnR1dG9yaWFsT3Blbikge1xuICAgIHN0YXRlLmFjdGl2ZUNvbmNlcHRQb3B1cCA9IGNvbmNlcHRJZDtcbiAgfVxuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlcGxveVByb2JlKFxuICBzdGF0ZTogR2FtZVN0YXRlLFxuICB3b3JsZElkOiBXb3JsZElkLFxuICBwcm9iZUlkOiBQcm9iZVR5cGVJZFxuKTogeyBvazogYm9vbGVhbjsgcmVhc29uPzogc3RyaW5nOyBjb25jZXB0VHJpZ2dlcmVkPzogQ29uY2VwdElkIH0ge1xuICBjb25zdCBwcm9iZUNmZyA9IFBST0JFX0JZX0lEW3Byb2JlSWRdO1xuICBjb25zdCB3b3JsZENmZyA9IFdPUkxEU1t3b3JsZElkXTtcbiAgY29uc3Qgd29ybGQgPSBzdGF0ZS53b3JsZHNbd29ybGRJZF07XG5cbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdQcm9ncmFtIGlzIG5vdCBhY3RpdmUuJyB9O1xuICB9XG4gIGlmIChzdGF0ZS5yZXB1dGF0aW9uIDwgcHJvYmVDZmcucmVwUmVxdWlyZWQpIHtcbiAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogYFJlcXVpcmVzICR7cHJvYmVDZmcucmVwUmVxdWlyZWR9IFJlcHV0YXRpb24uYCB9O1xuICB9XG4gIGlmIChzdGF0ZS5idWRnZXQgPCBwcm9iZUNmZy5jb3N0KSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246IGBOZWVkICQke3Byb2JlQ2ZnLmNvc3R9TSBidWRnZXQuYCB9O1xuICB9XG4gIGlmICh3b3JsZC5wcm9iZXMubGVuZ3RoID49IDQpIHtcbiAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ01heCA0IGFjdGl2ZSBwcm9iZXMgcGVyIHdvcmxkLicgfTtcbiAgfVxuXG4gIHN0YXRlLmJ1ZGdldCAtPSBwcm9iZUNmZy5jb3N0O1xuICBzdGF0ZS50b3RhbFByb2Jlc0xhdW5jaGVkICs9IDE7XG5cbiAgY29uc3QgcHJvYmU6IEFjdGl2ZVByb2JlID0ge1xuICAgIHVpZDogYCR7cHJvYmVJZH1fJHtzdGF0ZS55ZWFyfV8ke3N0YXRlLnRvdGFsUHJvYmVzTGF1bmNoZWR9YCxcbiAgICB0eXBlSWQ6IHByb2JlSWQsXG4gICAgd29ybGRJZCxcbiAgICBsYXVuY2hZZWFyOiBzdGF0ZS55ZWFyLFxuICAgIHRyYW5zaXRSZW1haW5pbmc6IHdvcmxkQ2ZnLnRyYW5zaXRZZWFycyxcbiAgICBzdGF0dXM6ICd0cmFuc2l0JyxcbiAgICBkYW1hZ2VkWWVhcnM6IDAsXG4gIH07XG4gIHdvcmxkLnByb2Jlcy5wdXNoKHByb2JlKTtcblxuICAvLyBTbWFsbCBpbW1lZGlhdGUgc2NvcmUgZm9yIHByb3Bvc2luZyAmIGxhdW5jaGluZyBhIG1pc3Npb25cbiAgc3RhdGUuc2NvcmUgKz0gMjU7XG5cbiAgbGV0IGNvbmNlcHRUcmlnZ2VyZWQ6IENvbmNlcHRJZCB8IHVuZGVmaW5lZDtcbiAgaWYgKHByb2JlQ2ZnLnVubG9ja0NvbmNlcHQgJiYgIXN0YXRlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhwcm9iZUNmZy51bmxvY2tDb25jZXB0KSkge1xuICAgIGlmICh0cmlnZ2VyQ29uY2VwdElmTmV3KHN0YXRlLCBwcm9iZUNmZy51bmxvY2tDb25jZXB0KSkge1xuICAgICAgY29uY2VwdFRyaWdnZXJlZCA9IHByb2JlQ2ZnLnVubG9ja0NvbmNlcHQ7XG4gICAgfVxuICB9IGVsc2UgaWYgKHdvcmxkQ2ZnLnRyYW5zaXRZZWFycyA+PSAzICYmICFzdGF0ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ3RyYW5zaXRfd2luZG93JykpIHtcbiAgICBpZiAodHJpZ2dlckNvbmNlcHRJZk5ldyhzdGF0ZSwgJ3RyYW5zaXRfd2luZG93JykpIHtcbiAgICAgIGNvbmNlcHRUcmlnZ2VyZWQgPSAndHJhbnNpdF93aW5kb3cnO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7IG9rOiB0cnVlLCBjb25jZXB0VHJpZ2dlcmVkIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZXBhaXJQcm9iZShcbiAgc3RhdGU6IEdhbWVTdGF0ZSxcbiAgd29ybGRJZDogV29ybGRJZCxcbiAgcHJvYmVVaWQ6IHN0cmluZ1xuKTogeyBvazogYm9vbGVhbjsgcmVhc29uPzogc3RyaW5nIH0ge1xuICBpZiAoc3RhdGUuYnVkZ2V0IDwgUkVQQUlSX0NPU1QpIHtcbiAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogYE5lZWQgJCR7UkVQQUlSX0NPU1R9TSB0byB1cGxpbmsgcmVwYWlyIHBhdGNoLmAgfTtcbiAgfVxuICBjb25zdCB3b3JsZCA9IHN0YXRlLndvcmxkc1t3b3JsZElkXTtcbiAgY29uc3QgcHJvYmUgPSB3b3JsZC5wcm9iZXMuZmluZCgocCkgPT4gcC51aWQgPT09IHByb2JlVWlkKTtcbiAgaWYgKCFwcm9iZSB8fCBwcm9iZS5zdGF0dXMgIT09ICdkYW1hZ2VkJykge1xuICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnUHJvYmUgZG9lcyBub3QgbmVlZCByZXBhaXIuJyB9O1xuICB9XG5cbiAgc3RhdGUuYnVkZ2V0IC09IFJFUEFJUl9DT1NUO1xuICBwcm9iZS5zdGF0dXMgPSAnYWN0aXZlJztcbiAgcHJvYmUuZGFtYWdlZFllYXJzID0gMDtcbiAgd29ybGQuYWN0aXZlSGF6YXJkID0gbnVsbDtcbiAgc3RhdGUuc2NvcmUgKz0gMzU7XG4gIHJldHVybiB7IG9rOiB0cnVlIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwdWJsaXNoQnJlYWt0aHJvdWdoKFxuICBzdGF0ZTogR2FtZVN0YXRlLFxuICB3b3JsZElkOiBXb3JsZElkLFxuICBicmVha3Rocm91Z2hJZDogc3RyaW5nXG4pOiB7IG9rOiBib29sZWFuOyByZXBHYWluZWQ6IG51bWJlcjsgc2NvcmVHYWluZWQ6IG51bWJlcjsgYnVkZ2V0R2FpbmVkOiBudW1iZXIgfSB7XG4gIGNvbnN0IHdvcmxkID0gc3RhdGUud29ybGRzW3dvcmxkSWRdO1xuICBjb25zdCBpZHggPSB3b3JsZC5yZWFkeUJyZWFrdGhyb3VnaHMuaW5kZXhPZihicmVha3Rocm91Z2hJZCk7XG4gIGlmIChpZHggPT09IC0xKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZXBHYWluZWQ6IDAsIHNjb3JlR2FpbmVkOiAwLCBidWRnZXRHYWluZWQ6IDAgfTtcbiAgfVxuXG4gIGNvbnN0IGRlZiA9IEJSRUFLVEhST1VHSFMuZmluZCgoYikgPT4gYi5pZCA9PT0gYnJlYWt0aHJvdWdoSWQpO1xuICBpZiAoIWRlZikge1xuICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVwR2FpbmVkOiAwLCBzY29yZUdhaW5lZDogMCwgYnVkZ2V0R2FpbmVkOiAwIH07XG4gIH1cblxuICB3b3JsZC5yZWFkeUJyZWFrdGhyb3VnaHMuc3BsaWNlKGlkeCwgMSk7XG4gIHdvcmxkLnB1Ymxpc2hlZEJyZWFrdGhyb3VnaHMucHVzaChicmVha3Rocm91Z2hJZCk7XG5cbiAgc3RhdGUucmVwdXRhdGlvbiA9IE1hdGgubWluKDEwMCwgc3RhdGUucmVwdXRhdGlvbiArIGRlZi5yZXBSZXdhcmQpO1xuICBzdGF0ZS5zY29yZSArPSBkZWYuc2NvcmVSZXdhcmQ7XG4gIHN0YXRlLmJ1ZGdldCArPSBkZWYuYnVkZ2V0Qm9udXM7XG4gIHN0YXRlLnRvdGFsQnJlYWt0aHJvdWdocyArPSAxO1xuICBzdGF0ZS5iZXN0U2NvcmUgPSBNYXRoLm1heChzdGF0ZS5iZXN0U2NvcmUsIHN0YXRlLnNjb3JlKTtcblxuICBpZiAod29ybGRJZCA9PT0gJ2V1cm9wYScgfHwgd29ybGRJZCA9PT0gJ2VuY2VsYWR1cycpIHtcbiAgICB0cmlnZ2VyQ29uY2VwdElmTmV3KHN0YXRlLCAndGlkYWxfaGVhdGluZycpO1xuICB9IGVsc2Uge1xuICAgIHRyaWdnZXJDb25jZXB0SWZOZXcoc3RhdGUsICdwZWVyX3JldmlldycpO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBvazogdHJ1ZSxcbiAgICByZXBHYWluZWQ6IGRlZi5yZXBSZXdhcmQsXG4gICAgc2NvcmVHYWluZWQ6IGRlZi5zY29yZVJld2FyZCxcbiAgICBidWRnZXRHYWluZWQ6IGRlZi5idWRnZXRCb251cyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFkdmFuY2VZZWFyKHN0YXRlOiBHYW1lU3RhdGUpOiB7XG4gIHJlcG9ydDogWWVhclJlcG9ydDtcbiAgZW5kZWQ6IGJvb2xlYW47XG4gIGhhemFyZEhpdDogYm9vbGVhbjtcbiAgYnJlYWt0aHJvdWdoVW5sb2NrZWQ6IGJvb2xlYW47XG59IHtcbiAgY29uc3QgY29tcGxldGVkWWVhciA9IHN0YXRlLnllYXI7XG4gIGNvbnN0IGFycml2YWxzOiBzdHJpbmdbXSA9IFtdO1xuICBjb25zdCBkYXRhSGlnaGxpZ2h0czogc3RyaW5nW10gPSBbXTtcbiAgY29uc3QgbmV3QnJlYWt0aHJvdWdoczogc3RyaW5nW10gPSBbXTtcbiAgY29uc3QgaGF6YXJkczogc3RyaW5nW10gPSBbXTtcblxuICBsZXQgaGF6YXJkSGl0ID0gZmFsc2U7XG4gIGxldCBicmVha3Rocm91Z2hVbmxvY2tlZCA9IGZhbHNlO1xuXG4gIC8vIERldGVybWluaXN0aWMtZnJpZW5kbHkgcHNldWRvLXJhbmRvbSBzZWVkIGJhc2VkIG9uIHllYXIgKyBwcm9iZXMgKyBzY29yZVxuICBsZXQgc2VlZCA9IGNvbXBsZXRlZFllYXIgKiA3OTE5ICsgc3RhdGUudG90YWxQcm9iZXNMYXVuY2hlZCAqIDEwNDcyOSArIHN0YXRlLnNjb3JlICogMzE7XG4gIGNvbnN0IG5leHRSYW5kID0gKCk6IG51bWJlciA9PiB7XG4gICAgc2VlZCA9IChzZWVkICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiBzZWVkIC8gNDI5NDk2NzI5NjtcbiAgfTtcblxuICBmb3IgKGNvbnN0IGlkIG9mIFdPUkxEX09SREVSKSB7XG4gICAgY29uc3QgY2ZnID0gV09STERTW2lkXTtcbiAgICBjb25zdCB3cyA9IHN0YXRlLndvcmxkc1tpZF07XG4gICAgd3MuYWN0aXZlSGF6YXJkID0gbnVsbDtcblxuICAgIGxldCB5ZWFyQ29uZmlkZW5jZUdhaW4gPSAwO1xuICAgIGxldCBzb2x2ZW50TXVsdCA9IDE7XG4gICAgbGV0IGNobm9wc011bHQgPSAxO1xuICAgIGxldCBlbmVyZ3lNdWx0ID0gMTtcbiAgICBsZXQgYWN0aXZlVW5zaGllbGRlZFByb2JlczogQWN0aXZlUHJvYmVbXSA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBwcm9iZSBvZiB3cy5wcm9iZXMpIHtcbiAgICAgIGNvbnN0IHBDZmcgPSBQUk9CRV9CWV9JRFtwcm9iZS50eXBlSWRdO1xuICAgICAgY29uc3QgZGlzcGxheU5hbWUgPSBpZCA9PT0gJ3ZlbnVzJyAmJiBwQ2ZnLnZlbnVzTmFtZSA/IHBDZmcudmVudXNOYW1lIDogcENmZy5uYW1lO1xuXG4gICAgICBpZiAocHJvYmUuc3RhdHVzID09PSAndHJhbnNpdCcpIHtcbiAgICAgICAgcHJvYmUudHJhbnNpdFJlbWFpbmluZyAtPSAxO1xuICAgICAgICBpZiAocHJvYmUudHJhbnNpdFJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgICAgcHJvYmUudHJhbnNpdFJlbWFpbmluZyA9IDA7XG4gICAgICAgICAgcHJvYmUuc3RhdHVzID0gJ2FjdGl2ZSc7XG4gICAgICAgICAgYXJyaXZhbHMucHVzaChgJHtkaXNwbGF5TmFtZX0gYXJyaXZlZCBhdCAke2NmZy5uYW1lfSBhbmQgYmVnYW4gZGF0YSBjb2xsZWN0aW9uIWApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHByb2JlLnN0YXR1cyA9PT0gJ2RhbWFnZWQnKSB7XG4gICAgICAgIHByb2JlLmRhbWFnZWRZZWFycyAtPSAxO1xuICAgICAgICBpZiAocHJvYmUuZGFtYWdlZFllYXJzIDw9IDApIHtcbiAgICAgICAgICBwcm9iZS5zdGF0dXMgPSAnYWN0aXZlJztcbiAgICAgICAgICBwcm9iZS5kYW1hZ2VkWWVhcnMgPSAwO1xuICAgICAgICAgIGFycml2YWxzLnB1c2goYCR7ZGlzcGxheU5hbWV9IGF0ICR7Y2ZnLm5hbWV9IHJlY292ZXJlZCBmcm9tIHNhZmUtbW9kZS5gKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAocHJvYmUuc3RhdHVzID09PSAnYWN0aXZlJykge1xuICAgICAgICBjb25zdCB3b3JsZEJvbnVzID0gcENmZy5ib251c1dvcmxkcy5pbmNsdWRlcyhpZCkgPyAxLjI1IDogMS4wO1xuICAgICAgICB5ZWFyQ29uZmlkZW5jZUdhaW4gKz0gTWF0aC5yb3VuZChwQ2ZnLmNvbmZpZGVuY2VQZXJZZWFyICogd29ybGRCb251cyk7XG4gICAgICAgIHNvbHZlbnRNdWx0ID0gTWF0aC5tYXgoc29sdmVudE11bHQsIHBDZmcuc29sdmVudEJvb3N0KTtcbiAgICAgICAgY2hub3BzTXVsdCA9IE1hdGgubWF4KGNobm9wc011bHQsIHBDZmcuY2hub3BzQm9vc3QpO1xuICAgICAgICBlbmVyZ3lNdWx0ID0gTWF0aC5tYXgoZW5lcmd5TXVsdCwgcENmZy5lbmVyZ3lCb29zdCk7XG4gICAgICAgIGlmICghcENmZy5oYXphcmRJbW11bmUpIHtcbiAgICAgICAgICBhY3RpdmVVbnNoaWVsZGVkUHJvYmVzLnB1c2gocHJvYmUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmFuZG9tIGVudmlyb25tZW50YWwgaGF6YXJkIGNoZWNrIChmcm9tIFllYXIgMiBvbndhcmQsIGlmIHVuc2hpZWxkZWQgcHJvYmVzIGFjdGl2ZSlcbiAgICBpZiAoY29tcGxldGVkWWVhciA+PSAyICYmIGFjdGl2ZVVuc2hpZWxkZWRQcm9iZXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3Qgcm9sbCA9IG5leHRSYW5kKCk7XG4gICAgICBpZiAocm9sbCA8IGNmZy5oYXphcmRDaGFuY2UpIHtcbiAgICAgICAgY29uc3QgdmljdGltID0gYWN0aXZlVW5zaGllbGRlZFByb2Jlc1swXTtcbiAgICAgICAgdmljdGltLnN0YXR1cyA9ICdkYW1hZ2VkJztcbiAgICAgICAgdmljdGltLmRhbWFnZWRZZWFycyA9IDI7XG4gICAgICAgIHdzLmFjdGl2ZUhhemFyZCA9IGNmZy5oYXphcmROYW1lO1xuICAgICAgICBoYXphcmRIaXQgPSB0cnVlO1xuICAgICAgICBzdGF0ZS5oYXphcmRzU3Vydml2ZWQgKz0gMTtcbiAgICAgICAgY29uc3QgcENmZyA9IFBST0JFX0JZX0lEW3ZpY3RpbS50eXBlSWRdO1xuICAgICAgICBjb25zdCBkaXNwbGF5TmFtZSA9IGlkID09PSAndmVudXMnICYmIHBDZmcudmVudXNOYW1lID8gcENmZy52ZW51c05hbWUgOiBwQ2ZnLm5hbWU7XG4gICAgICAgIGhhemFyZHMucHVzaChcbiAgICAgICAgICBgJHtjZmcubmFtZX0gXHUyMDE0ICR7Y2ZnLmhhemFyZE5hbWV9OiAke2Rpc3BsYXlOYW1lfSBlbnRlcmVkIHNhZmUtbW9kZSAocmVwYWlyIGZvciAkJHtSRVBBSVJfQ09TVH1NIG9yIHdhaXQgMiB5cnMpLmBcbiAgICAgICAgKTtcbiAgICAgICAgdHJpZ2dlckNvbmNlcHRJZk5ldyhzdGF0ZSwgJ3JhZGlhdGlvbl9zaGllbGRpbmcnKTtcbiAgICAgICAgLy8gUmVkdWNlIHRoaXMgeWVhcidzIGdhaW4gc2xpZ2h0bHkgZHVlIHRvIGhhemFyZCBpbnRlcnJ1cHRpb25cbiAgICAgICAgeWVhckNvbmZpZGVuY2VHYWluID0gTWF0aC5yb3VuZCh5ZWFyQ29uZmlkZW5jZUdhaW4gKiAwLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh5ZWFyQ29uZmlkZW5jZUdhaW4gPiAwKSB7XG4gICAgICBjb25zdCBwcmV2Q29uZiA9IHdzLmNvbmZpZGVuY2U7XG4gICAgICB3cy5jb25maWRlbmNlID0gTWF0aC5taW4oMTAwLCB3cy5jb25maWRlbmNlICsgeWVhckNvbmZpZGVuY2VHYWluKTtcbiAgICAgIGNvbnN0IHQgPSB3cy5jb25maWRlbmNlIC8gMTAwO1xuXG4gICAgICAvLyBTbW9vdGhseSBjb252ZXJnZSBkaXNjb3ZlcmVkIHNjb3JlcyB0b3dhcmQgdHJ1ZSBzY2llbnRpZmljIHZhbHVlcyBhcyBjb25maWRlbmNlIGdyb3dzXG4gICAgICBjb25zdCBsZXJwTWV0cmljID0gKGluaXRWYWw6IG51bWJlciwgdHJ1ZVZhbDogbnVtYmVyLCBtdWx0OiBudW1iZXIpOiBudW1iZXIgPT4ge1xuICAgICAgICBjb25zdCBlZmZUID0gTWF0aC5taW4oMSwgdCAqICgwLjg4ICsgMC4xMiAqIG11bHQpKTtcbiAgICAgICAgcmV0dXJuIE1hdGgucm91bmQoaW5pdFZhbCArICh0cnVlVmFsIC0gaW5pdFZhbCkgKiBlZmZUKTtcbiAgICAgIH07XG5cbiAgICAgIHdzLmRpc2NvdmVyZWQuc29sdmVudCA9IGxlcnBNZXRyaWMoY2ZnLmluaXRpYWxFc3RpbWF0ZXMuc29sdmVudCwgY2ZnLnRydWVTY29yZXMuc29sdmVudCwgc29sdmVudE11bHQpO1xuICAgICAgd3MuZGlzY292ZXJlZC5jaG5vcHMgPSBsZXJwTWV0cmljKGNmZy5pbml0aWFsRXN0aW1hdGVzLmNobm9wcywgY2ZnLnRydWVTY29yZXMuY2hub3BzLCBjaG5vcHNNdWx0KTtcbiAgICAgIHdzLmRpc2NvdmVyZWQuZW5lcmd5ID0gbGVycE1ldHJpYyhjZmcuaW5pdGlhbEVzdGltYXRlcy5lbmVyZ3ksIGNmZy50cnVlU2NvcmVzLmVuZXJneSwgZW5lcmd5TXVsdCk7XG5cbiAgICAgIGNvbnN0IGdhaW5lZCA9IHdzLmNvbmZpZGVuY2UgLSBwcmV2Q29uZjtcbiAgICAgIGlmIChnYWluZWQgPiAwKSB7XG4gICAgICAgIHN0YXRlLnNjb3JlICs9IGdhaW5lZCAqIDQ7XG4gICAgICAgIGRhdGFIaWdobGlnaHRzLnB1c2goXG4gICAgICAgICAgYCR7Y2ZnLm5hbWV9OiBEYXRhIGNvbmZpZGVuY2UgKyR7Z2FpbmVkfSUgKG5vdyAke3dzLmNvbmZpZGVuY2V9JSwgSW5kZXggJHtnZXRIYWJpdGFiaWxpdHlJbmRleCh3cyl9LzEwMCkuYFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBuZXdseSB1bmxvY2tlZCBQZWVyLVJldmlld2VkIEJyZWFrdGhyb3VnaHNcbiAgICBmb3IgKGNvbnN0IGJ0IG9mIEJSRUFLVEhST1VHSFMpIHtcbiAgICAgIGlmIChidC53b3JsZElkICE9PSBpZCkgY29udGludWU7XG4gICAgICBpZiAod3MucHVibGlzaGVkQnJlYWt0aHJvdWdocy5pbmNsdWRlcyhidC5pZCkgfHwgd3MucmVhZHlCcmVha3Rocm91Z2hzLmluY2x1ZGVzKGJ0LmlkKSkge1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmICh3cy5jb25maWRlbmNlID49IGJ0Lm1pbkNvbmZpZGVuY2UpIHtcbiAgICAgICAgd3MucmVhZHlCcmVha3Rocm91Z2hzLnB1c2goYnQuaWQpO1xuICAgICAgICBicmVha3Rocm91Z2hVbmxvY2tlZCA9IHRydWU7XG4gICAgICAgIG5ld0JyZWFrdGhyb3VnaHMucHVzaChgJHtjZmcubmFtZX06IFwiJHtidC50aXRsZX1cIiByZWFkeSBmb3IgUGVlciBSZXZpZXchYCk7XG4gICAgICAgIHRyaWdnZXJDb25jZXB0SWZOZXcoc3RhdGUsICdwZWVyX3JldmlldycpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIEFkdmFuY2UgeWVhciBvciBmaW5pc2ggMjAteWVhciBjYW1wYWlnblxuICBsZXQgZW5kZWQgPSBmYWxzZTtcbiAgbGV0IG5leHRCdWRnZXQgPSAwO1xuXG4gIGlmIChzdGF0ZS55ZWFyID49IHN0YXRlLm1heFllYXJzKSB7XG4gICAgZW5kZWQgPSB0cnVlO1xuICAgIC8vIEVuZC1vZi1wcm9ncmFtIGNvbXBsZXRlbmVzcyBib251c1xuICAgIGxldCBzdXJ2ZXllZFdvcmxkcyA9IDA7XG4gICAgZm9yIChjb25zdCBpZCBvZiBXT1JMRF9PUkRFUikge1xuICAgICAgaWYgKHN0YXRlLndvcmxkc1tpZF0uY29uZmlkZW5jZSA+PSA4MCkgc3VydmV5ZWRXb3JsZHMgKz0gMTtcbiAgICB9XG4gICAgc3RhdGUuc2NvcmUgKz0gc3VydmV5ZWRXb3JsZHMgKiAxNTAgKyBzdGF0ZS5yZXB1dGF0aW9uICogNTtcbiAgICBzdGF0ZS5iZXN0U2NvcmUgPSBNYXRoLm1heChzdGF0ZS5iZXN0U2NvcmUsIHN0YXRlLnNjb3JlKTtcbiAgICBzdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICB9IGVsc2Uge1xuICAgIHN0YXRlLnllYXIgKz0gMTtcbiAgICAvLyBDYXJyeSBvdmVyIHVwIHRvICQxNTBNIG9mIHVuc3BlbnQgZnVuZGluZyArIG5ldyBhbm51YWwgYXBwcm9wcmlhdGlvblxuICAgIGNvbnN0IGNhcnJ5b3ZlciA9IE1hdGgubWluKDE1MCwgc3RhdGUuYnVkZ2V0KTtcbiAgICBjb25zdCBiYXNlR3JhbnQgPSBjYWxjdWxhdGVBbm51YWxCdWRnZXQoc3RhdGUucmVwdXRhdGlvbik7XG4gICAgbmV4dEJ1ZGdldCA9IGJhc2VHcmFudCArIGNhcnJ5b3ZlcjtcbiAgICBzdGF0ZS5idWRnZXQgPSBuZXh0QnVkZ2V0O1xuICB9XG5cbiAgc3RhdGUuYmVzdFNjb3JlID0gTWF0aC5tYXgoc3RhdGUuYmVzdFNjb3JlLCBzdGF0ZS5zY29yZSk7XG5cbiAgY29uc3QgcmVwb3J0OiBZZWFyUmVwb3J0ID0ge1xuICAgIHllYXJDb21wbGV0ZWQ6IGNvbXBsZXRlZFllYXIsXG4gICAgYXJyaXZhbHMsXG4gICAgZGF0YUhpZ2hsaWdodHMsXG4gICAgbmV3QnJlYWt0aHJvdWdocyxcbiAgICBoYXphcmRzLFxuICAgIG5leHRCdWRnZXQsXG4gIH07XG5cbiAgaWYgKCFlbmRlZCkge1xuICAgIHN0YXRlLnllYXJSZXBvcnQgPSByZXBvcnQ7XG4gIH0gZWxzZSB7XG4gICAgc3RhdGUueWVhclJlcG9ydCA9IG51bGw7XG4gIH1cblxuICByZXR1cm4geyByZXBvcnQsIGVuZGVkLCBoYXphcmRIaXQsIGJyZWFrdGhyb3VnaFVubG9ja2VkIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdGFyUmF0aW5nKHNjb3JlOiBudW1iZXIpOiB7IHN0YXJzOiBudW1iZXI7IHJhbmtUaXRsZTogc3RyaW5nIH0ge1xuICBpZiAoc2NvcmUgPj0gNDIwMCkgcmV0dXJuIHsgc3RhcnM6IDUsIHJhbmtUaXRsZTogJ1Zpc2lvbmFyeSBBc3Ryb2Jpb2xvZ3kgRGlyZWN0b3InIH07XG4gIGlmIChzY29yZSA+PSAzMTAwKSByZXR1cm4geyBzdGFyczogNCwgcmFua1RpdGxlOiAnTGVhZCBQbGFuZXRhcnkgU3RyYXRlZ2lzdCcgfTtcbiAgaWYgKHNjb3JlID49IDIxMDApIHJldHVybiB7IHN0YXJzOiAzLCByYW5rVGl0bGU6ICdTZW5pb3IgTWlzc2lvbiBBcmNoaXRlY3QnIH07XG4gIGlmIChzY29yZSA+PSAxMjAwKSByZXR1cm4geyBzdGFyczogMiwgcmFua1RpdGxlOiAnU29sYXIgU3lzdGVtIEV4cGxvcmVyJyB9O1xuICByZXR1cm4geyBzdGFyczogMSwgcmFua1RpdGxlOiAnSnVuaW9yIEFzdHJvYmlvbG9neSBBbmFseXN0JyB9O1xufVxuIiwgImltcG9ydCB7XG4gIEJSRUFLVEhST1VHSFMsXG4gIENPTkNFUFRTLFxuICBQUk9CRVMsXG4gIFBST0JFX0JZX0lELFxuICBUVVRPUklBTF9TVEVQUyxcbiAgV09STERfT1JERVIsXG4gIFdPUkxEUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7XG4gIGdldEhhYml0YWJpbGl0eUluZGV4LFxuICBnZXRSYW5rZWRXb3JsZHMsXG4gIGdldFN0YXJSYXRpbmcsXG4gIFJFUEFJUl9DT1NULFxufSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIEdhbWVTdGF0ZSwgUHJvYmVUeXBlSWQsIFdvcmxkSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUFjdGlvbnMge1xuICBvblN0YXJ0TmV3OiAoc2tpcFR1dG9yaWFsPzogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25Db250aW51ZVNhdmVkOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFdvcmxkOiAoaWQ6IFdvcmxkSWQpID0+IHZvaWQ7XG4gIG9uRGVwbG95UHJvYmU6ICh3b3JsZElkOiBXb3JsZElkLCBwcm9iZUlkOiBQcm9iZVR5cGVJZCkgPT4gdm9pZDtcbiAgb25SZXBhaXJQcm9iZTogKHdvcmxkSWQ6IFdvcmxkSWQsIHByb2JlVWlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uUHVibGlzaEJyZWFrdGhyb3VnaDogKHdvcmxkSWQ6IFdvcmxkSWQsIGJ0SWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25BZHZhbmNlWWVhcjogKCkgPT4gdm9pZDtcbiAgb25DbG9zZVJlcG9ydDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbFN0ZXA6IChkZWx0YTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNsb3NlVHV0b3JpYWw6ICgpID0+IHZvaWQ7XG4gIG9uT3BlblR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvbk9wZW5Db25jZXB0OiAoaWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgb25DbG9zZUNvbmNlcHQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlR2xvc3Nhcnk6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGVzY2FwZUh0bWwodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpXG4gICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgcm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYWN0aW9uczogVUlBY3Rpb25zO1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBhY3Rpb25zOiBVSUFjdGlvbnMpIHtcbiAgICB0aGlzLnJvb3QgPSByb290O1xuICAgIHRoaXMuYWN0aW9ucyA9IGFjdGlvbnM7XG4gICAgdGhpcy5yb290LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHRoaXMuaGFuZGxlQ2xpY2soZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDbGljayhldmVudDogTW91c2VFdmVudCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IGV2ZW50LnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCBhY3Rpb25FbCA9IHRhcmdldC5jbG9zZXN0KCdbZGF0YS1hY3Rpb25dJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmICghYWN0aW9uRWwpIHJldHVybjtcblxuICAgIGNvbnN0IGFjdGlvbiA9IGFjdGlvbkVsLmRhdGFzZXQuYWN0aW9uO1xuICAgIGlmICghYWN0aW9uKSByZXR1cm47XG5cbiAgICBzd2l0Y2ggKGFjdGlvbikge1xuICAgICAgY2FzZSAnc3RhcnQtbmV3JzpcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uU3RhcnROZXcoZmFsc2UpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2NvbnRpbnVlLXNhdmVkJzpcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uQ29udGludWVTYXZlZCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3NlbGVjdC13b3JsZCc6IHtcbiAgICAgICAgY29uc3Qgd2lkID0gYWN0aW9uRWwuZGF0YXNldC53b3JsZCBhcyBXb3JsZElkIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAod2lkKSB0aGlzLmFjdGlvbnMub25TZWxlY3RXb3JsZCh3aWQpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2RlcGxveS1wcm9iZSc6IHtcbiAgICAgICAgY29uc3Qgd2lkID0gYWN0aW9uRWwuZGF0YXNldC53b3JsZCBhcyBXb3JsZElkIHwgdW5kZWZpbmVkO1xuICAgICAgICBjb25zdCBwaWQgPSBhY3Rpb25FbC5kYXRhc2V0LnByb2JlIGFzIFByb2JlVHlwZUlkIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAod2lkICYmIHBpZCkgdGhpcy5hY3Rpb25zLm9uRGVwbG95UHJvYmUod2lkLCBwaWQpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3JlcGFpci1wcm9iZSc6IHtcbiAgICAgICAgY29uc3Qgd2lkID0gYWN0aW9uRWwuZGF0YXNldC53b3JsZCBhcyBXb3JsZElkIHwgdW5kZWZpbmVkO1xuICAgICAgICBjb25zdCB1aWQgPSBhY3Rpb25FbC5kYXRhc2V0LnVpZDtcbiAgICAgICAgaWYgKHdpZCAmJiB1aWQpIHRoaXMuYWN0aW9ucy5vblJlcGFpclByb2JlKHdpZCwgdWlkKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdwdWJsaXNoLWJ0Jzoge1xuICAgICAgICBjb25zdCB3aWQgPSBhY3Rpb25FbC5kYXRhc2V0LndvcmxkIGFzIFdvcmxkSWQgfCB1bmRlZmluZWQ7XG4gICAgICAgIGNvbnN0IGJ0aWQgPSBhY3Rpb25FbC5kYXRhc2V0LmJ0O1xuICAgICAgICBpZiAod2lkICYmIGJ0aWQpIHRoaXMuYWN0aW9ucy5vblB1Ymxpc2hCcmVha3Rocm91Z2god2lkLCBidGlkKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdhZHZhbmNlLXllYXInOlxuICAgICAgICB0aGlzLmFjdGlvbnMub25BZHZhbmNlWWVhcigpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Nsb3NlLXJlcG9ydCc6XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbkNsb3NlUmVwb3J0KCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndHV0b3JpYWwtbmV4dCc6XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblR1dG9yaWFsU3RlcCgxKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd0dXRvcmlhbC1wcmV2JzpcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uVHV0b3JpYWxTdGVwKC0xKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd0dXRvcmlhbC1jbG9zZSc6XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbkNsb3NlVHV0b3JpYWwoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdvcGVuLXR1dG9yaWFsJzpcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uT3BlblR1dG9yaWFsKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnb3Blbi1jb25jZXB0Jzoge1xuICAgICAgICBjb25zdCBjaWQgPSBhY3Rpb25FbC5kYXRhc2V0LmNvbmNlcHQgYXMgQ29uY2VwdElkIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAoY2lkKSB0aGlzLmFjdGlvbnMub25PcGVuQ29uY2VwdChjaWQpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2Nsb3NlLWNvbmNlcHQnOlxuICAgICAgICB0aGlzLmFjdGlvbnMub25DbG9zZUNvbmNlcHQoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdvcGVuLWdsb3NzYXJ5JzpcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uVG9nZ2xlR2xvc3NhcnkodHJ1ZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY2xvc2UtZ2xvc3NhcnknOlxuICAgICAgICB0aGlzLmFjdGlvbnMub25Ub2dnbGVHbG9zc2FyeShmYWxzZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndG9nZ2xlLW11dGUnOlxuICAgICAgICB0aGlzLmFjdGlvbnMub25Ub2dnbGVNdXRlKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAncGxheS1hZ2Fpbic6XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0TmV3KHRydWUpO1xuICAgICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gdGhpcy5yZW5kZXJUaXRsZShzdGF0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5yb290LmlubmVySFRNTCA9IHRoaXMucmVuZGVyR2FtZU92ZXJNb2RhbChzdGF0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHN0YXRlLmFjdGl2ZUNvbmNlcHRQb3B1cCkge1xuICAgICAgdGhpcy5yb290LmlubmVySFRNTCA9IHRoaXMucmVuZGVyQ29uY2VwdE1vZGFsKHN0YXRlLmFjdGl2ZUNvbmNlcHRQb3B1cCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHN0YXRlLnllYXJSZXBvcnQpIHtcbiAgICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSB0aGlzLnJlbmRlclllYXJSZXBvcnRNb2RhbChzdGF0ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHN0YXRlLmdsb3NzYXJ5T3Blbikge1xuICAgICAgdGhpcy5yb290LmlubmVySFRNTCA9IHRoaXMucmVuZGVyR2xvc3NhcnlNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFt0aGlzLnJlbmRlckdhbWVwbGF5KHN0YXRlKV07XG4gICAgaWYgKHN0YXRlLnRvYXN0VGV4dCkge1xuICAgICAgcGFydHMucHVzaChgPGRpdiBjbGFzcz1cInRvYXN0LWJhbm5lclwiPiR7ZXNjYXBlSHRtbChzdGF0ZS50b2FzdFRleHQpfTwvZGl2PmApO1xuICAgIH1cbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gcGFydHMuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlKHN0YXRlOiBHYW1lU3RhdGUpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNvbnRpbnVlQnRuID0gc3RhdGUuaGFzU2F2ZWRDYW1wYWlnblxuICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBkYXRhLWFjdGlvbj1cImNvbnRpbnVlLXNhdmVkXCI+Q29udGludWUgQ2FtcGFpZ248L2J1dHRvbj5gXG4gICAgICA6ICcnO1xuICAgIGNvbnN0IGJlc3RCYWRnZSA9XG4gICAgICBzdGF0ZS5iZXN0U2NvcmUgPiAwXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJ0aXRsZS1iZXN0XCI+QmVzdCBEaXNjb3ZlcnkgU2NvcmU6ICR7c3RhdGUuYmVzdFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9PC9kaXY+YFxuICAgICAgICA6ICcnO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1vdmVybGF5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1iYWRnZVwiPjIwLVllYXIgU29sYXIgU3lzdGVtIEFzdHJvYmlvbG9neSBTdHJhdGVneTwvZGl2PlxuICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+Q29zbWljIEhhYml0YWJpbGl0eSBNYXRyaXg8L2gxPlxuICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YnRpdGxlXCI+XG4gICAgICAgICAgQWN0IGFzIENoaWVmIEFzdHJvYmlvbG9neSBTdHJhdGVnaXN0ISBBbGxvY2F0ZSB5b3VyIDIwLXllYXIgYnVkZ2V0IGFjcm9zcyBNYXJzLCBFdXJvcGEsXG4gICAgICAgICAgRW5jZWxhZHVzLCBUaXRhbiwgYW5kIFZlbnVzIENsb3VkcyB0byB1bmNvdmVyIHRoZSBiZXN0IGhvbWUgZm9yIGFsaWVuIG1pY3JvYmVzLlxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1waWxsYXJzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1jaGlwXCI+PHNwYW4gY2xhc3M9XCJwaWxsYXItZG90IHNvbHZlbnRcIj48L3NwYW4+TGlxdWlkIFNvbHZlbnQ8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWNoaXBcIj48c3BhbiBjbGFzcz1cInBpbGxhci1kb3QgY2hub3BzXCI+PC9zcGFuPkNITk9QUyBDaGVtaXN0cnk8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWNoaXBcIj48c3BhbiBjbGFzcz1cInBpbGxhci1kb3QgZW5lcmd5XCI+PC9zcGFuPkVuZXJneSBHcmFkaWVudHM8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJzdGFydC1idG5cIiBkYXRhLWFjdGlvbj1cInN0YXJ0LW5ld1wiPkxhdW5jaCBQcm9ncmFtPC9idXR0b24+XG4gICAgICAgICAgJHtjb250aW51ZUJ0bn1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7YmVzdEJhZGdlfVxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2FtZXBsYXkoc3RhdGU6IEdhbWVTdGF0ZSk6IHN0cmluZyB7XG4gICAgY29uc3QgcmFua2VkID0gZ2V0UmFua2VkV29ybGRzKHN0YXRlKTtcbiAgICBjb25zdCByYW5rTWFwID0gbmV3IE1hcDxXb3JsZElkLCBudW1iZXI+KCk7XG4gICAgcmFua2VkLmZvckVhY2goKHcsIGlkeCkgPT4gcmFua01hcC5zZXQody5pZCwgaWR4ICsgMSkpO1xuXG4gICAgY29uc3Qgd29ybGRDYXJkcyA9IFdPUkxEX09SREVSLm1hcCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IGNmZyA9IFdPUkxEU1tpZF07XG4gICAgICBjb25zdCB3cyA9IHN0YXRlLndvcmxkc1tpZF07XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc3RhdGUuc2VsZWN0ZWRXb3JsZElkID09PSBpZDtcbiAgICAgIGNvbnN0IHJhbmsgPSByYW5rTWFwLmdldChpZCkgPz8gNTtcbiAgICAgIGNvbnN0IGhhYkluZGV4ID0gZ2V0SGFiaXRhYmlsaXR5SW5kZXgod3MpO1xuICAgICAgY29uc3QgaGFzUmVhZHlCdCA9IHdzLnJlYWR5QnJlYWt0aHJvdWdocy5sZW5ndGggPiAwO1xuICAgICAgY29uc3QgaGFzRGFtYWdlZCA9IHdzLnByb2Jlcy5zb21lKChwKSA9PiBwLnN0YXR1cyA9PT0gJ2RhbWFnZWQnKTtcbiAgICAgIGNvbnN0IGFjY2Vzc0NsYXNzID1cbiAgICAgICAgY2ZnLmFjY2Vzc0RpZmZpY3VsdHkgPT09ICdFYXN5J1xuICAgICAgICAgID8gJ2FjY2Vzcy1lYXN5J1xuICAgICAgICAgIDogY2ZnLmFjY2Vzc0RpZmZpY3VsdHkgPT09ICdNZWRpdW0nXG4gICAgICAgICAgICA/ICdhY2Nlc3MtbWVkaXVtJ1xuICAgICAgICAgICAgOiAnYWNjZXNzLWhhcmQnO1xuXG4gICAgICBjb25zdCBwcm9iZUNoaXBzID1cbiAgICAgICAgd3MucHJvYmVzLmxlbmd0aCA9PT0gMFxuICAgICAgICAgID8gYDxzcGFuIGNsYXNzPVwicHJvYmUtY2hpcCBub25lXCI+Tm8gcHJvYmVzIHlldDwvc3Bhbj5gXG4gICAgICAgICAgOiB3cy5wcm9iZXNcbiAgICAgICAgICAgICAgLm1hcCgocCkgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IHBDZmcgPSBQUk9CRV9CWV9JRFtwLnR5cGVJZF07XG4gICAgICAgICAgICAgICAgY29uc3Qgc2hvcnROYW1lID0gaWQgPT09ICd2ZW51cycgJiYgcENmZy52ZW51c05hbWUgPyAnQWVyb2JvdCcgOiBwQ2ZnLm5hbWUuc3BsaXQoJyAnKVswXTtcbiAgICAgICAgICAgICAgICBpZiAocC5zdGF0dXMgPT09ICd0cmFuc2l0Jykge1xuICAgICAgICAgICAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInByb2JlLWNoaXAgdHJhbnNpdFwiPiR7ZXNjYXBlSHRtbChzaG9ydE5hbWUpfSAoJHtwLnRyYW5zaXRSZW1haW5pbmd9eSk8L3NwYW4+YDtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgaWYgKHAuc3RhdHVzID09PSAnZGFtYWdlZCcpIHtcbiAgICAgICAgICAgICAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJwcm9iZS1jaGlwIGRhbWFnZWRcIj4ke2VzY2FwZUh0bWwoc2hvcnROYW1lKX0gITwvc3Bhbj5gO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwicHJvYmUtY2hpcFwiPiR7ZXNjYXBlSHRtbChzaG9ydE5hbWUpfSBcdTI3MTM8L3NwYW4+YDtcbiAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICBjb25zdCBhbGVydEJhZGdlID0gaGFzUmVhZHlCdFxuICAgICAgICA/IGA8c3BhbiBjbGFzcz1cIndvcmxkLWFsZXJ0LWRvdCByZWFkeVwiPlB1Ymxpc2ghPC9zcGFuPmBcbiAgICAgICAgOiBoYXNEYW1hZ2VkXG4gICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJ3b3JsZC1hbGVydC1kb3QgaGF6YXJkXCI+SGF6YXJkITwvc3Bhbj5gXG4gICAgICAgICAgOiAnJztcblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIndvcmxkLWNhcmQgJHtpc1NlbGVjdGVkID8gJ3NlbGVjdGVkJyA6ICcnfSAke2hhc1JlYWR5QnQgPyAnaGFzLWJyZWFrdGhyb3VnaCcgOiAnJ30gJHtoYXNEYW1hZ2VkID8gJ2hhcy1oYXphcmQnIDogJyd9XCJcbiAgICAgICAgICAgICBkYXRhLWFjdGlvbj1cInNlbGVjdC13b3JsZFwiIGRhdGEtd29ybGQ9XCIke2lkfVwiIHJvbGU9XCJidXR0b25cIiB0YWJpbmRleD1cIjBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwid29ybGQtdG9wXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwid29ybGQtc3ByaXRlLXdyYXBcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3b3JsZC1yYW5rLWJhZGdlXCI+IyR7cmFua308L3NwYW4+XG4gICAgICAgICAgICAgICR7YWxlcnRCYWRnZX1cbiAgICAgICAgICAgICAgPGltZyBjbGFzcz1cIndvcmxkLXNwcml0ZVwiIHNyYz1cIiR7Y2ZnLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtjZmcubmFtZX1cIiAvPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwid29ybGQtbmFtZVwiPiR7ZXNjYXBlSHRtbChjZmcubmFtZSl9PC9kaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIndvcmxkLWFjY2VzcyAke2FjY2Vzc0NsYXNzfVwiPiR7Y2ZnLmFjY2Vzc0RpZmZpY3VsdHl9IFx1MDBCNyAke2NmZy50cmFuc2l0WWVhcnN9eTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlcnMtc3RhY2tcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1yb3dcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWxhYmVsLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuPlNvbHZlbnQ8L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRlci1udW1cIj4ke3dzLmRpc2NvdmVyZWQuc29sdmVudH08L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItdHJhY2tcIj48ZGl2IGNsYXNzPVwibWV0ZXItZmlsbCBzb2x2ZW50XCIgc3R5bGU9XCJ3aWR0aDoke3dzLmRpc2NvdmVyZWQuc29sdmVudH0lXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1yb3dcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWxhYmVsLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuPkNITk9QUzwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldGVyLW51bVwiPiR7d3MuZGlzY292ZXJlZC5jaG5vcHN9PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXRyYWNrXCI+PGRpdiBjbGFzcz1cIm1ldGVyLWZpbGwgY2hub3BzXCIgc3R5bGU9XCJ3aWR0aDoke3dzLmRpc2NvdmVyZWQuY2hub3BzfSVcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXJvd1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItbGFiZWwtcm93XCI+XG4gICAgICAgICAgICAgICAgPHNwYW4+RW5lcmd5PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0ZXItbnVtXCI+JHt3cy5kaXNjb3ZlcmVkLmVuZXJneX08L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItdHJhY2tcIj48ZGl2IGNsYXNzPVwibWV0ZXItZmlsbCBlbmVyZ3lcIiBzdHlsZT1cIndpZHRoOiR7d3MuZGlzY292ZXJlZC5lbmVyZ3l9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwid29ybGQtaGlnaGxpZ2h0c1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIndoLW5vdGVcIj4ke2VzY2FwZUh0bWwoY2ZnLnNvbHZlbnROb3RlKX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3aC1wcm9cIj4rICR7ZXNjYXBlSHRtbChjZmcucHJvc1swXSl9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwid2gtY29uXCI+LSAke2VzY2FwZUh0bWwoY2ZnLmNvbnNbMF0pfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIndvcmxkLW1ldGEtZm9vdGVyXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29uZmlkZW5jZS1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4+SW5kZXggJHtoYWJJbmRleH0gXHUwMEI3IERhdGE8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29uZmlkZW5jZS12YWxcIj4ke3dzLmNvbmZpZGVuY2V9JTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInByb2Jlcy1taW5pLXJvd1wiPiR7cHJvYmVDaGlwc308L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgYWR2YW5jZUxhYmVsID0gc3RhdGUueWVhciA+PSBzdGF0ZS5tYXhZZWFycyA/ICdGaW5pc2ggWWVhciAyMCcgOiBgTmV4dCBZZWFyICgke3N0YXRlLnllYXIgKyAxfSlgO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJnYW1lLXNoZWxsXCI+XG4gICAgICAgIDxoZWFkZXIgY2xhc3M9XCJ0b3AtaHVkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zdGF0c1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtbGFiZWxcIj5ZZWFyPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsdWUgeWVhclwiPiR7c3RhdGUueWVhcn0vJHtzdGF0ZS5tYXhZZWFyc308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxhYmVsXCI+QnVkZ2V0PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsdWUgYnVkZ2V0XCI+JCR7c3RhdGUuYnVkZ2V0fU08L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxhYmVsXCI+UmVwPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsdWUgcmVwXCI+JHtzdGF0ZS5yZXB1dGF0aW9ufS8xMDA8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxhYmVsXCI+U2NvcmU8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC12YWx1ZSBzY29yZVwiPiR7c3RhdGUuc2NvcmV9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGRhdGEtYWN0aW9uPVwib3Blbi1nbG9zc2FyeVwiIHRpdGxlPVwiQXN0cm9iaW9sb2d5IEdsb3NzYXJ5XCI+QUJDPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cIm9wZW4tdHV0b3JpYWxcIiB0aXRsZT1cIk1pc3Npb24gR3VpZGVcIj4/PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cInRvZ2dsZS1tdXRlXCIgdGl0bGU9XCJUb2dnbGUgU291bmRcIj4ke3N0YXRlLm11dGVkID8gJ011dGVkJyA6ICdBdWRpbyd9PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWR2YW5jZS1idG5cIiBkYXRhLWFjdGlvbj1cImFkdmFuY2UteWVhclwiPiR7YWR2YW5jZUxhYmVsfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2hlYWRlcj5cblxuICAgICAgICAke3N0YXRlLnR1dG9yaWFsT3BlbiA/IHRoaXMucmVuZGVyVHV0b3JpYWxCYW5uZXIoc3RhdGUpIDogJyd9XG5cbiAgICAgICAgPG1haW4gY2xhc3M9XCJtYWluLXdvcmtzcGFjZVwiPlxuICAgICAgICAgIDxzZWN0aW9uIGNsYXNzPVwibWF0cml4LXBhbmVsXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWF0cml4LWhlYWRlclwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1hdHJpeC10aXRsZVwiPkZpdmUtV29ybGQgSGFiaXRhYmlsaXR5IE1hdHJpeDwvc3Bhbj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1yb3dcIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxlZ2VuZC1pdGVtXCIgZGF0YS1hY3Rpb249XCJvcGVuLWNvbmNlcHRcIiBkYXRhLWNvbmNlcHQ9XCJzb2x2ZW50XCI+PHNwYW4gY2xhc3M9XCJwaWxsYXItZG90IHNvbHZlbnRcIj48L3NwYW4+U29sdmVudD88L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJsZWdlbmQtaXRlbVwiIGRhdGEtYWN0aW9uPVwib3Blbi1jb25jZXB0XCIgZGF0YS1jb25jZXB0PVwiY2hub3BzXCI+PHNwYW4gY2xhc3M9XCJwaWxsYXItZG90IGNobm9wc1wiPjwvc3Bhbj5DSE5PUFM/PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibGVnZW5kLWl0ZW1cIiBkYXRhLWFjdGlvbj1cIm9wZW4tY29uY2VwdFwiIGRhdGEtY29uY2VwdD1cImVuZXJneV9ncmFkaWVudFwiPjxzcGFuIGNsYXNzPVwicGlsbGFyLWRvdCBlbmVyZ3lcIj48L3NwYW4+RW5lcmd5Pzwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3b3JsZHMtZ3JpZFwiPiR7d29ybGRDYXJkc308L2Rpdj5cbiAgICAgICAgICA8L3NlY3Rpb24+XG5cbiAgICAgICAgICA8YXNpZGUgY2xhc3M9XCJjb250cm9sLXBhbmVsXCI+XG4gICAgICAgICAgICAke3RoaXMucmVuZGVyQ29udHJvbFBhbmVsKHN0YXRlKX1cbiAgICAgICAgICA8L2FzaWRlPlxuICAgICAgICA8L21haW4+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb250cm9sUGFuZWwoc3RhdGU6IEdhbWVTdGF0ZSk6IHN0cmluZyB7XG4gICAgY29uc3QgaWQgPSBzdGF0ZS5zZWxlY3RlZFdvcmxkSWQ7XG4gICAgY29uc3QgY2ZnID0gV09STERTW2lkXTtcbiAgICBjb25zdCB3cyA9IHN0YXRlLndvcmxkc1tpZF07XG5cbiAgICBjb25zdCByZWFkeUJ0SHRtbCA9IHdzLnJlYWR5QnJlYWt0aHJvdWdoc1xuICAgICAgLm1hcCgoYnRJZCkgPT4ge1xuICAgICAgICBjb25zdCBidCA9IEJSRUFLVEhST1VHSFMuZmluZCgoYikgPT4gYi5pZCA9PT0gYnRJZCk7XG4gICAgICAgIGlmICghYnQpIHJldHVybiAnJztcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJlYWt0aHJvdWdoLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJidC10aXRsZVwiPkJyZWFrdGhyb3VnaCBSZWFkeTogJHtlc2NhcGVIdG1sKGJ0LnRpdGxlKX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJidC1kZXNjXCI+JHtlc2NhcGVIdG1sKGJ0LnN1bW1hcnkpfTwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1lbWVyYWxkXCIgZGF0YS1hY3Rpb249XCJwdWJsaXNoLWJ0XCIgZGF0YS13b3JsZD1cIiR7aWR9XCIgZGF0YS1idD1cIiR7YnQuaWR9XCI+XG4gICAgICAgICAgICAgIFB1Ymxpc2ggKCske2J0LnJlcFJld2FyZH0gUmVwLCArJCR7YnQuYnVkZ2V0Qm9udXN9TSlcbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IGFjdGl2ZVByb2Jlc0h0bWwgPVxuICAgICAgd3MucHJvYmVzLmxlbmd0aCA9PT0gMFxuICAgICAgICA/IGA8ZGl2IGNsYXNzPVwicHJvYmUtZGVzY1wiPk5vIG1pc3Npb25zIGF0ICR7ZXNjYXBlSHRtbChjZmcubmFtZSl9IHlldC4gUHJvcG9zZSBhIHByb2JlIGJlbG93IHRvIHN0YXJ0IGdhdGhlcmluZyByZWFsIGRhdGEhPC9kaXY+YFxuICAgICAgICA6IHdzLnByb2Jlc1xuICAgICAgICAgICAgLm1hcCgocCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBwQ2ZnID0gUFJPQkVfQllfSURbcC50eXBlSWRdO1xuICAgICAgICAgICAgICBjb25zdCBuYW1lID0gaWQgPT09ICd2ZW51cycgJiYgcENmZy52ZW51c05hbWUgPyBwQ2ZnLnZlbnVzTmFtZSA6IHBDZmcubmFtZTtcbiAgICAgICAgICAgICAgY29uc3Qgc3RhdHVzVGV4dCA9XG4gICAgICAgICAgICAgICAgcC5zdGF0dXMgPT09ICd0cmFuc2l0J1xuICAgICAgICAgICAgICAgICAgPyBgSW4gVHJhbnNpdCBcdTAwQjcgJHtwLnRyYW5zaXRSZW1haW5pbmd9IHlyJHtwLnRyYW5zaXRSZW1haW5pbmcgPiAxID8gJ3MnIDogJyd9YFxuICAgICAgICAgICAgICAgICAgOiBwLnN0YXR1cyA9PT0gJ2RhbWFnZWQnXG4gICAgICAgICAgICAgICAgICAgID8gYFNhZmUtTW9kZSAoJHtwLmRhbWFnZWRZZWFyc315KWBcbiAgICAgICAgICAgICAgICAgICAgOiAnQ29sbGVjdGluZyBEYXRhJztcbiAgICAgICAgICAgICAgY29uc3QgcmVwYWlyQnRuID1cbiAgICAgICAgICAgICAgICBwLnN0YXR1cyA9PT0gJ2RhbWFnZWQnXG4gICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuLWFtYmVyXCIgZGF0YS1hY3Rpb249XCJyZXBhaXItcHJvYmVcIiBkYXRhLXdvcmxkPVwiJHtpZH1cIiBkYXRhLXVpZD1cIiR7cC51aWR9XCIgJHtzdGF0ZS5idWRnZXQgPCBSRVBBSVJfQ09TVCA/ICdkaXNhYmxlZCcgOiAnJ30+UmVwYWlyICQke1JFUEFJUl9DT1NUfU08L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgICA6ICcnO1xuICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhY3RpdmUtcHJvYmUtcm93ICR7cC5zdGF0dXMgPT09ICdkYW1hZ2VkJyA/ICdkYW1hZ2VkJyA6ICcnfVwiPlxuICAgICAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInByb2JlLW5hbWVcIj4ke2VzY2FwZUh0bWwobmFtZSl9PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9iZS1zdGF0dXMtdGFnICR7cC5zdGF0dXN9XCI+JHtzdGF0dXNUZXh0fTwvZGl2PlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAke3JlcGFpckJ0bn1cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgYDtcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBwcm9iZVNob3BIdG1sID0gUFJPQkVTLm1hcCgocCkgPT4ge1xuICAgICAgY29uc3QgZGlzcGxheU5hbWUgPSBpZCA9PT0gJ3ZlbnVzJyAmJiBwLnZlbnVzTmFtZSA/IHAudmVudXNOYW1lIDogcC5uYW1lO1xuICAgICAgY29uc3QgbG9ja2VkID0gc3RhdGUucmVwdXRhdGlvbiA8IHAucmVwUmVxdWlyZWQ7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBzdGF0ZS5idWRnZXQgPj0gcC5jb3N0O1xuICAgICAgY29uc3QgYXRNYXggPSB3cy5wcm9iZXMubGVuZ3RoID49IDQ7XG4gICAgICBjb25zdCBpc0JvbnVzID0gcC5ib251c1dvcmxkcy5pbmNsdWRlcyhpZCk7XG5cbiAgICAgIGxldCBidG5MYWJlbCA9ICdMYXVuY2gnO1xuICAgICAgaWYgKGxvY2tlZCkgYnRuTGFiZWwgPSBgUmVwICR7cC5yZXBSZXF1aXJlZH1gO1xuICAgICAgZWxzZSBpZiAoYXRNYXgpIGJ0bkxhYmVsID0gJ0Z1bGwgKDQvNCknO1xuICAgICAgZWxzZSBpZiAoIWNhbkFmZm9yZCkgYnRuTGFiZWwgPSBgJCR7cC5jb3N0fU1gO1xuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicHJvYmUtaXRlbSAke2xvY2tlZCA/ICdsb2NrZWQnIDogJyd9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInByb2JlLWl0ZW0tdG9wXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInByb2JlLW5hbWVcIj4ke2VzY2FwZUh0bWwoZGlzcGxheU5hbWUpfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicHJvYmUtY29zdFwiPiQke3AuY29zdH1NPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9iZS1kZXNjXCI+JHtlc2NhcGVIdG1sKHAuZGVzY3JpcHRpb24pfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9iZS1pdGVtLWJvdHRvbVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInByb2JlLXRhZ3NcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXRhZ1wiPiske3AuY29uZmlkZW5jZVBlclllYXJ9JS95cjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXRhZ1wiPiR7ZXNjYXBlSHRtbChwLnNob3J0VGFnKX08L3NwYW4+XG4gICAgICAgICAgICAgICR7aXNCb251cyA/IGA8c3BhbiBjbGFzcz1cIm1pbmktdGFnIGJvbnVzXCI+XHUyNjA1IElkZWFsIEhlcmU8L3NwYW4+YCA6ICcnfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZGVwbG95LWJ0blwiXG4gICAgICAgICAgICAgICAgICAgIGRhdGEtYWN0aW9uPVwiZGVwbG95LXByb2JlXCJcbiAgICAgICAgICAgICAgICAgICAgZGF0YS13b3JsZD1cIiR7aWR9XCJcbiAgICAgICAgICAgICAgICAgICAgZGF0YS1wcm9iZT1cIiR7cC5pZH1cIlxuICAgICAgICAgICAgICAgICAgICAke2xvY2tlZCB8fCAhY2FuQWZmb3JkIHx8IGF0TWF4ID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICAgICAgJHtidG5MYWJlbH1cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJjb250cm9sLXBsYW5ldC1pbWdcIiBzcmM9XCIke2NmZy5zcHJpdGVQYXRofVwiIGFsdD1cIiR7Y2ZnLm5hbWV9XCIgLz5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2wtdGl0bGUtd3JhcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLXdvcmxkLW5hbWVcIj4ke2VzY2FwZUh0bWwoY2ZnLm5hbWUpfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb250cm9sLXdvcmxkLXN1YlwiPiR7ZXNjYXBlSHRtbChjZmcuc3VidGl0bGUpfSBcdTAwQjcgVHJhbnNpdCAke2NmZy50cmFuc2l0WWVhcnN9IHlyJHtjZmcudHJhbnNpdFllYXJzID4gMSA/ICdzJyA6ICcnfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICAke3JlYWR5QnRIdG1sfVxuXG4gICAgICA8ZGl2IGNsYXNzPVwicHJvcy1jb25zLWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBjLWJveCBwcm9cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGMtdGl0bGVcIj5TdHJlbmd0aHM8L2Rpdj5cbiAgICAgICAgICA8dWwgY2xhc3M9XCJwYy1saXN0XCI+JHtjZmcucHJvcy5tYXAoKHApID0+IGA8bGk+KyAke2VzY2FwZUh0bWwocCl9PC9saT5gKS5qb2luKCcnKX08L3VsPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBjLWJveCBjb25cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGMtdGl0bGVcIj5DaGFsbGVuZ2VzPC9kaXY+XG4gICAgICAgICAgPHVsIGNsYXNzPVwicGMtbGlzdFwiPiR7Y2ZnLmNvbnMubWFwKChjKSA9PiBgPGxpPi0gJHtlc2NhcGVIdG1sKGMpfTwvbGk+YCkuam9pbignJyl9PC91bD5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24taGVhZGluZ1wiPkFjdGl2ZSBNaXNzaW9ucyAoJHt3cy5wcm9iZXMubGVuZ3RofS80KTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYWN0aXZlLXByb2Jlcy1saXN0XCI+JHthY3RpdmVQcm9iZXNIdG1sfTwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLWhlYWRpbmdcIj5Qcm9wb3NlICYgTGF1bmNoIEluc3RydW1lbnQ8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInByb2JlLXNob3AtbGlzdFwiPiR7cHJvYmVTaG9wSHRtbH08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsQmFubmVyKHN0YXRlOiBHYW1lU3RhdGUpOiBzdHJpbmcge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGF0ZS50dXRvcmlhbFN0ZXBdID8/IFRVVE9SSUFMX1NURVBTWzBdO1xuICAgIGNvbnN0IGlzRmlyc3QgPSBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDA7XG4gICAgY29uc3QgaXNMYXN0ID0gc3RhdGUudHV0b3JpYWxTdGVwID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuICAgIGNvbnN0IGRvdHMgPSBUVVRPUklBTF9TVEVQUy5tYXAoXG4gICAgICAoXywgaSkgPT4gYDxzcGFuIGNsYXNzPVwic3RlcC1kb3QgJHtpID09PSBzdGF0ZS50dXRvcmlhbFN0ZXAgPyAnYWN0aXZlJyA6ICcnfVwiPjwvc3Bhbj5gXG4gICAgKS5qb2luKCcnKTtcblxuICAgIHJldHVybiBgXG4gICAgICA8c2VjdGlvbiBjbGFzcz1cInR1dG9yaWFsLWJhclwiIGFyaWEtbGFiZWw9XCJJbnRlcmFjdGl2ZSBUdXRvcmlhbFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtYmFyLXRleHRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtYmFyLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidHV0b3JpYWwta2lja2VyXCI+JHtlc2NhcGVIdG1sKHN0ZXAua2lja2VyKX08L3NwYW4+XG4gICAgICAgICAgICA8c3Ryb25nIGNsYXNzPVwidHV0b3JpYWwtYmFyLXRpdGxlXCI+JHtlc2NhcGVIdG1sKHN0ZXAudGl0bGUpfTwvc3Ryb25nPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwidHV0b3JpYWwtYmFyLWJvZHlcIj4ke2VzY2FwZUh0bWwoc3RlcC5ib2R5KX0gPHNwYW4gY2xhc3M9XCJ0dXRvcmlhbC1iYXItdGlwXCI+VGlwOiAke2VzY2FwZUh0bWwoc3RlcC50aXApfTwvc3Bhbj48L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtYmFyLWNvbnRyb2xzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXAtZG90c1wiPiR7ZG90c308L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeSB0dXQtYnRuXCIgZGF0YS1hY3Rpb249XCJ0dXRvcmlhbC1jbG9zZVwiPlNraXA8L2J1dHRvbj5cbiAgICAgICAgICAkeyFpc0ZpcnN0ID8gYDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5IHR1dC1idG5cIiBkYXRhLWFjdGlvbj1cInR1dG9yaWFsLXByZXZcIj5CYWNrPC9idXR0b24+YCA6ICcnfVxuICAgICAgICAgICR7XG4gICAgICAgICAgICBpc0xhc3RcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5IHR1dC1idG5cIiBkYXRhLWFjdGlvbj1cInR1dG9yaWFsLWNsb3NlXCI+RG9uZTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5IHR1dC1idG5cIiBkYXRhLWFjdGlvbj1cInR1dG9yaWFsLW5leHRcIj5OZXh0PC9idXR0b24+YFxuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L3NlY3Rpb24+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29uY2VwdE1vZGFsKGNvbmNlcHRJZDogQ29uY2VwdElkKTogc3RyaW5nIHtcbiAgICBjb25zdCBjID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkFzdHJvYmlvbG9neSBDb25jZXB0IFVubG9ja2VkPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2VzY2FwZUh0bWwoYy50ZXJtKX08L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICAgICA8cD4ke2VzY2FwZUh0bWwoYy5wbGFpbkRlZmluaXRpb24pfTwvcD5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oaWdobGlnaHRcIj48c3Ryb25nPldoeSBJdCBNYXR0ZXJzOjwvc3Ryb25nPiAke2VzY2FwZUh0bWwoYy53aHlJdE1hdHRlcnMpfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhpZ2hsaWdodCBnb29kXCI+PHN0cm9uZz5SZWFsLVdvcmxkIFNjaWVuY2U6PC9zdHJvbmc+ICR7ZXNjYXBlSHRtbChjLnJlYWxXb3JsZEV4YW1wbGUpfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgZGF0YS1hY3Rpb249XCJvcGVuLWdsb3NzYXJ5XCI+T3BlbiBGdWxsIEdsb3NzYXJ5PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cImNsb3NlLWNvbmNlcHRcIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyWWVhclJlcG9ydE1vZGFsKHN0YXRlOiBHYW1lU3RhdGUpOiBzdHJpbmcge1xuICAgIGNvbnN0IHIgPSBzdGF0ZS55ZWFyUmVwb3J0O1xuICAgIGlmICghcikgcmV0dXJuICcnO1xuXG4gICAgY29uc3QgYXJyaXZhbHNIdG1sID1cbiAgICAgIHIuYXJyaXZhbHMubGVuZ3RoID4gMFxuICAgICAgICA/IGA8ZGl2IGNsYXNzPVwibW9kYWwtaGlnaGxpZ2h0XCI+PHN0cm9uZz5NaXNzaW9uIFVwZGF0ZXM6PC9zdHJvbmc+PGJyLz4ke3IuYXJyaXZhbHMubWFwKGVzY2FwZUh0bWwpLmpvaW4oJzxici8+Jyl9PC9kaXY+YFxuICAgICAgICA6ICcnO1xuXG4gICAgY29uc3QgZGF0YUh0bWwgPVxuICAgICAgci5kYXRhSGlnaGxpZ2h0cy5sZW5ndGggPiAwXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJtb2RhbC1oaWdobGlnaHRcIj48c3Ryb25nPlRlbGVtZXRyeSAmIE1hdHJpeCBVcGRhdGVzOjwvc3Ryb25nPjxici8+JHtyLmRhdGFIaWdobGlnaHRzLm1hcChlc2NhcGVIdG1sKS5qb2luKCc8YnIvPicpfTwvZGl2PmBcbiAgICAgICAgOiBgPGRpdiBjbGFzcz1cIm1vZGFsLWhpZ2hsaWdodFwiPk5vIHByb2JlcyBjb2xsZWN0ZWQgZGF0YSB5ZXQgdGhpcyB5ZWFyLiBMYXVuY2ggcHJvYmVzIG9yIHdhaXQgZm9yIGluLXRyYW5zaXQgc3BhY2VjcmFmdCB0byBhcnJpdmUhPC9kaXY+YDtcblxuICAgIGNvbnN0IGJ0SHRtbCA9XG4gICAgICByLm5ld0JyZWFrdGhyb3VnaHMubGVuZ3RoID4gMFxuICAgICAgICA/IGA8ZGl2IGNsYXNzPVwibW9kYWwtaGlnaGxpZ2h0IGdvb2RcIj48c3Ryb25nPlBlZXItUmV2aWV3IEJyZWFrdGhyb3VnaHMgUmVhZHkhPC9zdHJvbmc+PGJyLz4ke3IubmV3QnJlYWt0aHJvdWdocy5tYXAoZXNjYXBlSHRtbCkuam9pbignPGJyLz4nKX08L2Rpdj5gXG4gICAgICAgIDogJyc7XG5cbiAgICBjb25zdCBoYXphcmRIdG1sID1cbiAgICAgIHIuaGF6YXJkcy5sZW5ndGggPiAwXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJtb2RhbC1oaWdobGlnaHQgd2FyblwiPjxzdHJvbmc+RW52aXJvbm1lbnRhbCBIYXphcmQgQWxlcnQhPC9zdHJvbmc+PGJyLz4ke3IuaGF6YXJkcy5tYXAoZXNjYXBlSHRtbCkuam9pbignPGJyLz4nKX08L2Rpdj5gXG4gICAgICAgIDogJyc7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkFubnVhbCBEYXRhIFJldmlldyBSZXBvcnQ8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlllYXIgJHtyLnllYXJDb21wbGV0ZWR9IENvbXBsZXRlIFx1MjE5MiBFbnRlcmluZyBZZWFyICR7c3RhdGUueWVhcn08L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgICAgICAke2Fycml2YWxzSHRtbH1cbiAgICAgICAgICAgICR7ZGF0YUh0bWx9XG4gICAgICAgICAgICAke2J0SHRtbH1cbiAgICAgICAgICAgICR7aGF6YXJkSHRtbH1cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oaWdobGlnaHRcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5ZZWFyICR7c3RhdGUueWVhcn0gQXBwcm92ZWQgQnVkZ2V0Ojwvc3Ryb25nPiAkJHtyLm5leHRCdWRnZXR9TVxuICAgICAgICAgICAgICAoQWdlbmN5IFJlcHV0YXRpb246ICR7c3RhdGUucmVwdXRhdGlvbn0vMTAwKVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgPHNwYW4+PC9zcGFuPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJjbG9zZS1yZXBvcnRcIj5Db250aW51ZSB0byBZZWFyICR7c3RhdGUueWVhcn08L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbG9zc2FyeU1vZGFsKCk6IHN0cmluZyB7XG4gICAgY29uc3QgY2FyZHMgPSBPYmplY3QudmFsdWVzKENPTkNFUFRTKVxuICAgICAgLm1hcChcbiAgICAgICAgKGMpID0+IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7ZXNjYXBlSHRtbChjLnRlcm0pfTwvZGl2PlxuICAgICAgICAgIDxkaXY+JHtlc2NhcGVIdG1sKGMucGxhaW5EZWZpbml0aW9uKX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktcmVhbHdvcmxkXCI+UmVhbC1Xb3JsZCBMaW5rOiAke2VzY2FwZUh0bWwoYy5yZWFsV29ybGRFeGFtcGxlKX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkstMTIgQXN0cm9iaW9sb2d5IEZpZWxkIEd1aWRlPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5TY2llbmNlIEdsb3NzYXJ5PC9oMj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWdyaWRcIj4ke2NhcmRzfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgIDxzcGFuPjwvc3Bhbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwiY2xvc2UtZ2xvc3NhcnlcIj5DbG9zZSBHbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhbWVPdmVyTW9kYWwoc3RhdGU6IEdhbWVTdGF0ZSk6IHN0cmluZyB7XG4gICAgY29uc3QgcmFua2VkID0gZ2V0UmFua2VkV29ybGRzKHN0YXRlKTtcbiAgICBjb25zdCB7IHN0YXJzLCByYW5rVGl0bGUgfSA9IGdldFN0YXJSYXRpbmcoc3RhdGUuc2NvcmUpO1xuICAgIGNvbnN0IHN0YXJUZXh0ID0gJ1x1MjYwNScucmVwZWF0KHN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCg1IC0gc3RhcnMpO1xuXG4gICAgY29uc3Qgcm93cyA9IHJhbmtlZFxuICAgICAgLm1hcCgod3MsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBjZmcgPSBXT1JMRFNbd3MuaWRdO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyYW5raW5nLXJvd1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJhbmtpbmctcG9zXCI+IyR7aWR4ICsgMX08L2Rpdj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJyYW5raW5nLWltZ1wiIHNyYz1cIiR7Y2ZnLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtjZmcubmFtZX1cIiAvPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJhbmtpbmctaW5mb1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmFua2luZy1uYW1lXCI+JHtlc2NhcGVIdG1sKGNmZy5uYW1lKX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJhbmtpbmctc3ViXCI+XG4gICAgICAgICAgICAgICAgU29sdmVudCAke3dzLmRpc2NvdmVyZWQuc29sdmVudH0gXHUwMEI3IENITk9QUyAke3dzLmRpc2NvdmVyZWQuY2hub3BzfSBcdTAwQjcgRW5lcmd5ICR7d3MuZGlzY292ZXJlZC5lbmVyZ3l9IFx1MDBCNyBEYXRhICR7d3MuY29uZmlkZW5jZX0lXG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmFua2luZy1zY29yZVwiPiR7Z2V0SGFiaXRhYmlsaXR5SW5kZXgod3MpfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+MjAtWWVhciBBc3Ryb2Jpb2xvZ3kgUHJvZ3JhbSBDb21wbGV0ZTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtlc2NhcGVIdG1sKHJhbmtUaXRsZSl9IFx1MDBCNyAke3N0YXJUZXh0fTwvaDI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oaWdobGlnaHQgZ29vZFwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPkZpbmFsIERpc2NvdmVyeSBTY29yZTo8L3N0cm9uZz4gJHtzdGF0ZS5zY29yZS50b0xvY2FsZVN0cmluZygpfSAoQmVzdDogJHtzdGF0ZS5iZXN0U2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0pPGJyLz5cbiAgICAgICAgICAgICAgPHN0cm9uZz5CcmVha3Rocm91Z2hzIFB1Ymxpc2hlZDo8L3N0cm9uZz4gJHtzdGF0ZS50b3RhbEJyZWFrdGhyb3VnaHN9LzEwIFx1MDBCN1xuICAgICAgICAgICAgICA8c3Ryb25nPlByb2JlcyBMYXVuY2hlZDo8L3N0cm9uZz4gJHtzdGF0ZS50b3RhbFByb2Jlc0xhdW5jaGVkfSBcdTAwQjdcbiAgICAgICAgICAgICAgPHN0cm9uZz5BZ2VuY3kgUmVwdXRhdGlvbjo8L3N0cm9uZz4gJHtzdGF0ZS5yZXB1dGF0aW9ufS8xMDBcbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24taGVhZGluZ1wiPkZpbmFsIFNvbGFyIFN5c3RlbSBIYWJpdGFiaWxpdHkgUmFua2luZzwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJhbmtpbmctbGlzdFwiPiR7cm93c308L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwib3Blbi1nbG9zc2FyeVwiPlJldmlldyBHbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJwbGF5LWFnYWluXCI+U3RhcnQgTmV3IDIwLVllYXIgUHJvZ3JhbTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBkZWxldGVTdGF0ZSxcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGUsXG59IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBTcGFjZUNhbnZhcyB9IGZyb20gJy4vY2FudmFzJztcbmltcG9ydCB7IFRVVE9SSUFMX1NURVBTLCBXT1JMRF9PUkRFUiwgV09STERTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7XG4gIGFkdmFuY2VZZWFyLFxuICBidWlsZFNhdmVQYXlsb2FkLFxuICBjcmVhdGVJbml0aWFsU3RhdGUsXG4gIGRlcGxveVByb2JlLFxuICBoeWRyYXRlU3RhdGVGcm9tU2F2ZSxcbiAgcHVibGlzaEJyZWFrdGhyb3VnaCxcbiAgcmVwYWlyUHJvYmUsXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRJZCwgR2FtZVN0YXRlLCBQcm9iZVR5cGVJZCwgU2F2ZVBheWxvYWQsIFdvcmxkSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdjaG1fY2FtcGFpZ25fdjEnO1xuY29uc3QgQkVTVF9LRVkgPSAnY2htX2Jlc3Rfc2NvcmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNhbnZhc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JnLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgY29uc3Qgcm9vdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcC1yb290Jyk7XG4gIGlmICghY2FudmFzRWwgfHwgIXJvb3RFbCkgcmV0dXJuO1xuXG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIGZvbnRzIHNvIHR5cG9ncmFwaHkgcmVuZGVycyBjcmlzcGx5XG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNDAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBmb250IHJlYWRpbmVzcyBlcnJvcnNcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICBjb25zdCBzcGFjZUNhbnZhcyA9IG5ldyBTcGFjZUNhbnZhcyhjYW52YXNFbCk7XG5cbiAgY29uc3Qgc2F2ZWRCZXN0ID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oQkVTVF9LRVksIDApO1xuICBjb25zdCBzYXZlZENhbXBhaWduID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVQYXlsb2FkIHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBjb25zdCBoYXNTYXZlZCA9IEJvb2xlYW4oc2F2ZWRDYW1wYWlnbiAmJiB0eXBlb2Ygc2F2ZWRDYW1wYWlnbiA9PT0gJ29iamVjdCcgJiYgTnVtYmVyLmlzRmluaXRlKHNhdmVkQ2FtcGFpZ24ueWVhcikpO1xuXG4gIGxldCBzdGF0ZTogR2FtZVN0YXRlID0gY3JlYXRlSW5pdGlhbFN0YXRlKFxuICAgIE51bWJlci5pc0Zpbml0ZShzYXZlZEJlc3QpID8gc2F2ZWRCZXN0IDogMCxcbiAgICBoYXNTYXZlZFxuICApO1xuICBzdGF0ZS5tdXRlZCA9IGF1ZGlvLmlzTXV0ZWQoKTtcblxuICBsZXQgcGF1c2VkID0gZmFsc2U7XG4gIGxldCB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdCBzaG93VG9hc3QgPSAobXNnOiBzdHJpbmcpOiB2b2lkID0+IHtcbiAgICBzdGF0ZS50b2FzdFRleHQgPSBtc2c7XG4gICAgcmVuZGVyQWxsKCk7XG4gICAgaWYgKHRvYXN0VGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodG9hc3RUaW1lcik7XG4gICAgdG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHN0YXRlLnRvYXN0VGV4dCA9IG51bGw7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9LCAyNDAwKTtcbiAgfTtcblxuICBjb25zdCBwZXJzaXN0UHJvZ3Jlc3MgPSAoKTogdm9pZCA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoQkVTVF9LRVksIHN0YXRlLmJlc3RTY29yZSk7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgYnVpbGRTYXZlUGF5bG9hZChzdGF0ZSkpO1xuICAgICAgc3RhdGUuaGFzU2F2ZWRDYW1wYWlnbiA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHZvaWQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xuICAgICAgc3RhdGUuaGFzU2F2ZWRDYW1wYWlnbiA9IGZhbHNlO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCB1bmxvY2tBdWRpbyA9ICgpOiB2b2lkID0+IHtcbiAgICB2b2lkIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIH07XG5cbiAgY29uc3Qgc3RhcnROZXdHYW1lID0gKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCA9PiB7XG4gICAgdW5sb2NrQXVkaW8oKTtcbiAgICBhdWRpby5wbGF5KCdsYXVuY2gnKTtcbiAgICB2b2lkIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICBzdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZShzdGF0ZS5iZXN0U2NvcmUsIGZhbHNlKTtcbiAgICBzdGF0ZS5tdXRlZCA9IGF1ZGlvLmlzTXV0ZWQoKTtcbiAgICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgc3RhdGUudHV0b3JpYWxPcGVuID0gIXNraXBUdXRvcmlhbDtcbiAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHN0YXRlLnR1dG9yaWFsQ29tcGxldGVkID0gc2tpcFR1dG9yaWFsO1xuICAgIHNwYWNlQ2FudmFzLnNldE1vZGUoJ3BsYXlpbmcnKTtcbiAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICByZW5kZXJBbGwoKTtcbiAgfTtcblxuICBjb25zdCBjb250aW51ZVNhdmVkID0gKCk6IHZvaWQgPT4ge1xuICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICBpZiAoc2F2ZWRDYW1wYWlnbikge1xuICAgICAgc3RhdGUgPSBoeWRyYXRlU3RhdGVGcm9tU2F2ZShzYXZlZENhbXBhaWduLCBzdGF0ZS5iZXN0U2NvcmUsIGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgICBzcGFjZUNhbnZhcy5zZXRNb2RlKCdwbGF5aW5nJyk7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhcnROZXdHYW1lKGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgaGFuZGxlRGVwbG95UHJvYmUgPSAod29ybGRJZDogV29ybGRJZCwgcHJvYmVJZDogUHJvYmVUeXBlSWQpOiBib29sZWFuID0+IHtcbiAgICB1bmxvY2tBdWRpbygpO1xuICAgIGNvbnN0IHJlcyA9IGRlcGxveVByb2JlKHN0YXRlLCB3b3JsZElkLCBwcm9iZUlkKTtcbiAgICBpZiAoIXJlcy5vaykge1xuICAgICAgYXVkaW8ucGxheSgnaGF6YXJkJyk7XG4gICAgICBzaG93VG9hc3QocmVzLnJlYXNvbiA/PyAnQ2Fubm90IGRlcGxveSBwcm9iZScpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBhdWRpby5wbGF5KCdsYXVuY2gnKTtcbiAgICBjb25zdCB3SWR4ID0gV09STERfT1JERVIuaW5kZXhPZih3b3JsZElkKTtcbiAgICBzcGFjZUNhbnZhcy50cmlnZ2VyTGF1bmNoRngod0lkeCwgV09STERTW3dvcmxkSWRdLmFjY2VudENvbG9yKTtcbiAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICBzaG93VG9hc3QoYExhdW5jaGVkIG1pc3Npb24gdG8gJHtXT1JMRFNbd29ybGRJZF0ubmFtZX0hYCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH07XG5cbiAgY29uc3QgaGFuZGxlQWR2YW5jZVllYXIgPSAoKTogdm9pZCA9PiB7XG4gICAgdW5sb2NrQXVkaW8oKTtcbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCByZXN1bHQgPSBhZHZhbmNlWWVhcihzdGF0ZSk7XG4gICAgaWYgKHJlc3VsdC5lbmRlZCkge1xuICAgICAgYXVkaW8ucGxheSgndmljdG9yeScpO1xuICAgICAgc3BhY2VDYW52YXMuc2V0TW9kZSgnZ2FtZW92ZXInKTtcbiAgICAgIHNwYWNlQ2FudmFzLnRyaWdnZXJCdXJzdCgnIzM0ZDM5OScsIDQ4KTtcbiAgICB9IGVsc2UgaWYgKHJlc3VsdC5oYXphcmRIaXQpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2hhemFyZCcpO1xuICAgICAgc3BhY2VDYW52YXMudHJpZ2dlckJ1cnN0KCcjZmI3MTg1JywgMjIpO1xuICAgIH0gZWxzZSBpZiAocmVzdWx0LmJyZWFrdGhyb3VnaFVubG9ja2VkKSB7XG4gICAgICBhdWRpby5wbGF5KCdicmVha3Rocm91Z2gnKTtcbiAgICAgIHNwYWNlQ2FudmFzLnRyaWdnZXJCdXJzdCgnIzIyZDNlZScsIDMyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVkaW8ucGxheSgnYWR2YW5jZScpO1xuICAgIH1cbiAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICByZW5kZXJBbGwoKTtcbiAgfTtcblxuICBjb25zdCB1aSA9IG5ldyBHYW1lVUkocm9vdEVsLCB7XG4gICAgb25TdGFydE5ldzogKHNraXBUdXRvcmlhbCkgPT4gc3RhcnROZXdHYW1lKEJvb2xlYW4oc2tpcFR1dG9yaWFsKSksXG4gICAgb25Db250aW51ZVNhdmVkOiAoKSA9PiBjb250aW51ZVNhdmVkKCksXG4gICAgb25TZWxlY3RXb3JsZDogKGlkKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHN0YXRlLnNlbGVjdGVkV29ybGRJZCA9IGlkO1xuICAgICAgcmVuZGVyQWxsKCk7XG4gICAgfSxcbiAgICBvbkRlcGxveVByb2JlOiAod2lkLCBwaWQpID0+IHtcbiAgICAgIGhhbmRsZURlcGxveVByb2JlKHdpZCwgcGlkKTtcbiAgICB9LFxuICAgIG9uUmVwYWlyUHJvYmU6ICh3aWQsIHVpZCkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIGNvbnN0IHJlcyA9IHJlcGFpclByb2JlKHN0YXRlLCB3aWQsIHVpZCk7XG4gICAgICBpZiAoIXJlcy5vaykge1xuICAgICAgICBhdWRpby5wbGF5KCdoYXphcmQnKTtcbiAgICAgICAgc2hvd1RvYXN0KHJlcy5yZWFzb24gPz8gJ1JlcGFpciBmYWlsZWQnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgYXVkaW8ucGxheSgncmVwYWlyJyk7XG4gICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIHNob3dUb2FzdChgUHJvYmUgcmVwYWlyZWQgYXQgJHtXT1JMRFNbd2lkXS5uYW1lfSFgKTtcbiAgICB9LFxuICAgIG9uUHVibGlzaEJyZWFrdGhyb3VnaDogKHdpZCwgYnRJZCkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIGNvbnN0IHJlcyA9IHB1Ymxpc2hCcmVha3Rocm91Z2goc3RhdGUsIHdpZCwgYnRJZCk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgYXVkaW8ucGxheSgnYnJlYWt0aHJvdWdoJyk7XG4gICAgICBzcGFjZUNhbnZhcy50cmlnZ2VyQnVyc3QoJyMzNGQzOTknLCAzNik7XG4gICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIHNob3dUb2FzdChgUHVibGlzaGVkISArJHtyZXMucmVwR2FpbmVkfSBSZXAsICskJHtyZXMuYnVkZ2V0R2FpbmVkfU1gKTtcbiAgICB9LFxuICAgIG9uQWR2YW5jZVllYXI6ICgpID0+IGhhbmRsZUFkdmFuY2VZZWFyKCksXG4gICAgb25DbG9zZVJlcG9ydDogKCkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBzdGF0ZS55ZWFyUmVwb3J0ID0gbnVsbDtcbiAgICAgIHJlbmRlckFsbCgpO1xuICAgIH0sXG4gICAgb25UdXRvcmlhbFN0ZXA6IChkZWx0YSkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPSBNYXRoLm1heChcbiAgICAgICAgMCxcbiAgICAgICAgTWF0aC5taW4oVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSwgc3RhdGUudHV0b3JpYWxTdGVwICsgZGVsdGEpXG4gICAgICApO1xuICAgICAgcmVuZGVyQWxsKCk7XG4gICAgfSxcbiAgICBvbkNsb3NlVHV0b3JpYWw6ICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgc3RhdGUudHV0b3JpYWxPcGVuID0gZmFsc2U7XG4gICAgICBzdGF0ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIHJlbmRlckFsbCgpO1xuICAgIH0sXG4gICAgb25PcGVuVHV0b3JpYWw6ICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHN0YXRlLnR1dG9yaWFsT3BlbiA9IHRydWU7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9LFxuICAgIG9uT3BlbkNvbmNlcHQ6IChjaWQ6IENvbmNlcHRJZCkgPT4ge1xuICAgICAgdW5sb2NrQXVkaW8oKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBzdGF0ZS5hY3RpdmVDb25jZXB0UG9wdXAgPSBjaWQ7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9LFxuICAgIG9uQ2xvc2VDb25jZXB0OiAoKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHN0YXRlLmFjdGl2ZUNvbmNlcHRQb3B1cCA9IG51bGw7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlR2xvc3Nhcnk6IChvcGVuKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHN0YXRlLmdsb3NzYXJ5T3BlbiA9IG9wZW47XG4gICAgICBpZiAob3Blbikgc3RhdGUuYWN0aXZlQ29uY2VwdFBvcHVwID0gbnVsbDtcbiAgICAgIHJlbmRlckFsbCgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgc3RhdGUubXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBzeW5jV2luZG93SGFuZGxlID0gKCk6IHZvaWQgPT4ge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiBzdGF0ZS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzdGF0ZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIHN0YXRlLm1heFllYXJzIC0gc3RhdGUueWVhciArIDEpLFxuICAgICAgICB5ZWFyOiBzdGF0ZS55ZWFyLFxuICAgICAgICBidWRnZXQ6IHN0YXRlLmJ1ZGdldCxcbiAgICAgICAgcmVwdXRhdGlvbjogc3RhdGUucmVwdXRhdGlvbixcbiAgICAgICAgc2VsZWN0ZWRXb3JsZElkOiBzdGF0ZS5zZWxlY3RlZFdvcmxkSWQsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHdvcmxkOiBzdGF0ZS5zZWxlY3RlZFdvcmxkSWQsXG4gICAgICAgICAgeWVhcjogc3RhdGUueWVhcixcbiAgICAgICAgICBidWRnZXQ6IHN0YXRlLmJ1ZGdldCxcbiAgICAgICAgICByZXB1dGF0aW9uOiBzdGF0ZS5yZXB1dGF0aW9uLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc3BhY2VDYW52YXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgc3BhY2VDYW52YXMucmVuZGVyKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBwYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE5ld0dhbWUoc2tpcFR1dG9yaWFsID0gZmFsc2UpIHtcbiAgICAgICAgc3RhcnROZXdHYW1lKHNraXBUdXRvcmlhbCk7XG4gICAgICB9LFxuICAgICAgYWR2YW5jZVllYXIoKSB7XG4gICAgICAgIGhhbmRsZUFkdmFuY2VZZWFyKCk7XG4gICAgICB9LFxuICAgICAgZGVwbG95UHJvYmUod29ybGRJZDogV29ybGRJZCwgcHJvYmVJZDogUHJvYmVUeXBlSWQpIHtcbiAgICAgICAgcmV0dXJuIGhhbmRsZURlcGxveVByb2JlKHdvcmxkSWQsIHByb2JlSWQpO1xuICAgICAgfSxcbiAgICB9O1xuICB9O1xuXG4gIGNvbnN0IHJlbmRlckFsbCA9ICgpOiB2b2lkID0+IHtcbiAgICB1aS5yZW5kZXIoc3RhdGUpO1xuICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfTtcblxuICAvLyBSZWdpc3RlciBwZXJpb2RpYyAmIHRhYi1jbG9zZSBhdXRvLXNhdmVcbiAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiB7XG4gICAgICBjb25zdCBwYXlsb2FkOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHsgW0JFU1RfS0VZXTogc3RhdGUuYmVzdFNjb3JlIH07XG4gICAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgcGF5bG9hZFtTQVZFX0tFWV0gPSBidWlsZFNhdmVQYXlsb2FkKHN0YXRlKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBwYXlsb2FkO1xuICAgIH0sXG4gICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGFjY2Vzc2liaWxpdHkgJiByZXNwb25zaXZlIG5hdmlnYXRpb25cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG1vZGFsT3BlbiA9XG4gICAgICBCb29sZWFuKHN0YXRlLmFjdGl2ZUNvbmNlcHRQb3B1cCkgfHxcbiAgICAgIEJvb2xlYW4oc3RhdGUueWVhclJlcG9ydCkgfHxcbiAgICAgIHN0YXRlLmdsb3NzYXJ5T3BlbjtcblxuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgKG1vZGFsT3BlbiB8fCBzdGF0ZS50dXRvcmlhbE9wZW4pKSB7XG4gICAgICBzdGF0ZS50dXRvcmlhbE9wZW4gPSBmYWxzZTtcbiAgICAgIHN0YXRlLmFjdGl2ZUNvbmNlcHRQb3B1cCA9IG51bGw7XG4gICAgICBzdGF0ZS55ZWFyUmVwb3J0ID0gbnVsbDtcbiAgICAgIHN0YXRlLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgICAgcmVuZGVyQWxsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKG1vZGFsT3BlbikgcmV0dXJuO1xuXG4gICAgY29uc3QgY3ljbGVXb3JsZCA9IChkZWx0YTogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgICBjb25zdCBjdXJJZHggPSBXT1JMRF9PUkRFUi5pbmRleE9mKHN0YXRlLnNlbGVjdGVkV29ybGRJZCk7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKGN1cklkeCArIGRlbHRhICsgV09STERfT1JERVIubGVuZ3RoKSAlIFdPUkxEX09SREVSLmxlbmd0aDtcbiAgICAgIHN0YXRlLnNlbGVjdGVkV29ybGRJZCA9IFdPUkxEX09SREVSW25leHRJZHhdO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHNwYWNlQ2FudmFzLnRyaWdnZXJCdXJzdChXT1JMRFNbc3RhdGUuc2VsZWN0ZWRXb3JsZElkXS5hY2NlbnRDb2xvciwgMTQpO1xuICAgICAgcmVuZGVyQWxsKCk7XG4gICAgfTtcblxuICAgIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzUnKSB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgIHN0YXRlLnNlbGVjdGVkV29ybGRJZCA9IFdPUkxEX09SREVSW2lkeF07XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgc3BhY2VDYW52YXMudHJpZ2dlckJ1cnN0KFdPUkxEU1tzdGF0ZS5zZWxlY3RlZFdvcmxkSWRdLmFjY2VudENvbG9yLCAxNCk7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnIHx8IGUua2V5ID09PSAnQXJyb3dEb3duJyB8fCBlLmtleSA9PT0gJ3MnIHx8IGUua2V5ID09PSAnUycpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGN5Y2xlV29ybGQoMSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnIHx8IGUua2V5ID09PSAnQXJyb3dVcCcgfHwgZS5rZXkgPT09ICd3JyB8fCBlLmtleSA9PT0gJ1cnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBjeWNsZVdvcmxkKC0xKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgIGlmIChzdGF0ZS50dXRvcmlhbE9wZW4pIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBpZiAoc3RhdGUudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICAgIHN0YXRlLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHN0YXRlLnR1dG9yaWFsT3BlbiA9IGZhbHNlO1xuICAgICAgICAgIHN0YXRlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICByZW5kZXJBbGwoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZycgfHwgZS5rZXkgPT09ICdHJykge1xuICAgICAgc3RhdGUuZ2xvc3NhcnlPcGVuID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgc3RhdGUubXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICByZW5kZXJBbGwoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEZpcnN0LWdlc3R1cmUgYXVkaW8gdW5sb2NrIGFueXdoZXJlXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja0F1ZGlvLCB7IG9uY2U6IHRydWUgfSk7XG5cbiAgLy8gSW5pdGlhbCByZW5kZXJcbiAgc3BhY2VDYW52YXMuc2V0TW9kZSgndGl0bGUnKTtcbiAgcmVuZGVyQWxsKCk7XG5cbiAgLy8gTWFpbiBhbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDA7XG4gICAgbGFzdFRpbWUgPSBub3c7XG4gICAgaWYgKCFwYXVzZWQpIHtcbiAgICAgIHNwYWNlQ2FudmFzLnN0ZXAoZHQpO1xuICAgIH1cbiAgICBzcGFjZUNhbnZhcy5yZW5kZXIoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cblxudm9pZCBib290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LEVBQUUsYUFBYSxFQUFFO0FBQ3RFLGtCQUFVO0FBQUEsTUFDWixXQUFXLEVBQUUsUUFBUSxnQkFBZ0IsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLGVBQWUsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDOUgsVUFBRSxlQUFlO0FBQ2pCLG1CQUFXLENBQUM7QUFBQSxNQUNkLFdBQVcsRUFBRSxRQUFRLGVBQWUsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLGFBQWEsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDM0gsVUFBRSxlQUFlO0FBQ2pCLG1CQUFXLEVBQUU7QUFBQSxNQUNmLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLFNBQVM7QUFDN0MsWUFBSSxNQUFNLGNBQWM7QUFDdEIsWUFBRSxlQUFlO0FBQ2pCLGNBQUksTUFBTSxlQUFlLGVBQWUsU0FBUyxHQUFHO0FBQ2xELGtCQUFNLGdCQUFnQjtBQUFBLFVBQ3hCLE9BQU87QUFDTCxrQkFBTSxlQUFlO0FBQ3JCLGtCQUFNLG9CQUFvQjtBQUFBLFVBQzVCO0FBQ0EsZ0JBQU0sS0FBSyxPQUFPO0FBQ2xCLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0YsV0FBVyxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUN6QyxjQUFNLGVBQWU7QUFDckIsY0FBTSxLQUFLLE9BQU87QUFDbEIsa0JBQVU7QUFBQSxNQUNaLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDekMsY0FBTSxRQUFRLE1BQU0sV0FBVztBQUMvQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxJQUNGLENBQUM7QUFHRCxXQUFPLGlCQUFpQixlQUFlLGFBQWEsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUdsRSxnQkFBWSxRQUFRLE9BQU87QUFDM0IsY0FBVTtBQUdWLFFBQUksV0FBVyxZQUFZLElBQUk7QUFDL0IsVUFBTSxPQUFPLENBQUMsUUFBc0I7QUFDbEMsWUFBTSxNQUFNLE1BQU0sWUFBWTtBQUM5QixpQkFBVztBQUNYLFVBQUksQ0FBQyxRQUFRO0FBQ1gsb0JBQVksS0FBSyxFQUFFO0FBQUEsTUFDckI7QUFDQSxrQkFBWSxPQUFPO0FBQ25CLDRCQUFzQixJQUFJO0FBQUEsSUFDNUI7QUFDQSwwQkFBc0IsSUFBSTtBQUFBLEVBQzVCO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogW10KfQo=
