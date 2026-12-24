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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    audio;
    bgmStarted = false;
    loaded = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.55,
        muteStorageKey: "solar_probe_architect_muted",
        defaultSfxMinGapMs: 30
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm_blueprint.mp3"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    synthTone(freqStart, freqEnd, duration, type = "sine", gainPeak = 0.22, delay = 0) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playClick() {
      this.synthTone(680, 920, 0.055, "triangle", 0.16);
    }
    playSnap() {
      this.synthTone(320, 640, 0.075, "triangle", 0.22, 0);
      this.synthTone(960, 1280, 0.09, "sine", 0.18, 0.045);
    }
    playRemove() {
      this.synthTone(520, 240, 0.095, "triangle", 0.18);
    }
    playError() {
      this.synthTone(220, 150, 0.14, "sawtooth", 0.14, 0);
      this.synthTone(180, 120, 0.18, "sawtooth", 0.14, 0.11);
    }
    playRadarPing() {
      this.synthTone(1120, 1120, 0.16, "sine", 0.15);
      this.synthTone(1680, 1680, 0.12, "sine", 0.09, 0.05);
    }
    playStagePass() {
      this.synthTone(523.25, 523.25, 0.09, "triangle", 0.16, 0);
      this.synthTone(783.99, 783.99, 0.14, "sine", 0.18, 0.06);
    }
    playStageFail() {
      this.synthTone(260, 195, 0.2, "sawtooth", 0.15, 0);
    }
    playLaunch() {
      this.synthTone(110, 440, 0.45, "sawtooth", 0.14, 0);
      this.synthTone(220, 880, 0.4, "triangle", 0.14, 0.08);
    }
    playSuccess() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.synthTone(n, n, 0.28, "triangle", 0.2, idx * 0.09);
        this.synthTone(n * 2, n * 2, 0.22, "sine", 0.08, idx * 0.09);
      });
    }
  };

  // src/data/components.ts
  var CORE_COMPONENT = {
    id: "core",
    name: "Core Flight Computer",
    shortName: "CORE",
    category: "core",
    massKg: 80,
    powerW: -30,
    accentColor: "#38bdf8",
    badgeText: "BUS",
    kidSummary: "The spacecraft brain! It runs navigation, stores data, and connects every bay.",
    howItWorks: "Every robotic probe starts with a central bus containing its flight computer, star trackers, and reaction wheels so it knows which way it is pointing in space.",
    realWorldMission: "All Deep-Space Probes",
    realWorldFact: "Spacecraft computers use radiation-hardened chips that are slower than a smartphone, but tough enough to survive cosmic rays for decades."
  };
  var COMPONENTS = [
    // POWER
    {
      id: "solar_array",
      name: "Solar Array Wing",
      shortName: "SOLAR",
      category: "power",
      massKg: 45,
      powerW: 160,
      solarScaled: true,
      accentColor: "#fbbf24",
      badgeText: "PWR",
      kidSummary: "Turns sunlight into electricity. Super strong near the Sun, but very weak past Mars!",
      howItWorks: "Photovoltaic cells capture photons from the Sun. Because sunlight spreads out with distance (the inverse-square law), a panel at Saturn gets only 1% of the sunlight it gets at Earth.",
      realWorldMission: "Juno & Parker Solar Probe",
      realWorldFact: "Juno used three massive 9-meter solar wings to reach Jupiter\u2014the farthest solar-powered probe ever built."
    },
    {
      id: "rtg_battery",
      name: "RTG Nuclear Battery",
      shortName: "RTG",
      category: "power",
      massKg: 110,
      powerW: 140,
      accentColor: "#f59e0b",
      badgeText: "NUC",
      kidSummary: "Steady electricity anywhere in the Solar System\u2014even in pitch-dark outer space!",
      howItWorks: "A Radioisotope Thermoelectric Generator converts heat from naturally decaying Plutonium-238 into steady electrical power with no moving parts, lasting for decades.",
      realWorldMission: "Voyager 1 & 2, Cassini, Curiosity",
      realWorldFact: "Voyager 1 and 2 are still powered by their RTGs more than 45 years after launch, billions of kilometers from the Sun."
    },
    {
      id: "fuel_cell",
      name: "High-Capacity Fuel Cell",
      shortName: "CELL",
      category: "power",
      massKg: 65,
      powerW: 110,
      accentColor: "#34d399",
      badgeText: "PWR",
      kidSummary: "Compact chemical power pack that gives steady energy without needing sunlight.",
      howItWorks: "Combines stored hydrogen and oxygen to generate clean electricity. Lighter than an RTG and great for boosting power on mid-range missions.",
      realWorldMission: "Apollo & Lunar Landers",
      realWorldFact: "Fuel cells powered the Apollo spacecraft to the Moon and even produced clean drinking water as a byproduct!"
    },
    // PROTECTION
    {
      id: "sunshield",
      name: "Ceramic Sunshield",
      shortName: "SHIELD",
      category: "protection",
      massKg: 95,
      powerW: -10,
      mitigates: "extreme_heat",
      accentColor: "#fb923c",
      badgeText: "HEAT",
      kidSummary: "Blocks blistering sunlight so delicate electronics stay cool near Mercury or the Sun.",
      howItWorks: "Made of layered carbon-composite and white ceramic coating that reflects intense solar radiation, keeping the probe at room temperature even when the outside hits 1,400 \xB0C.",
      realWorldMission: "Parker Solar Probe & MESSENGER",
      realWorldFact: "MESSENGER orbited Mercury behind a ceramic cloth sunshield that kept its instruments at a cozy 20 \xB0C while the sunlit side baked at 370 \xB0C."
    },
    {
      id: "rad_vault",
      name: "Titanium Radiation Vault",
      shortName: "VAULT",
      category: "protection",
      massKg: 130,
      powerW: -15,
      mitigates: "intense_radiation",
      accentColor: "#f43f5e",
      badgeText: "RAD",
      kidSummary: "Thick titanium armor box that shields computer chips from deadly planetary radiation belts.",
      howItWorks: "Jupiter traps high-speed electrons in a giant magnetic field that would fry unprotected electronics in hours. A thick titanium vault absorbs those particles before they reach the brain.",
      realWorldMission: "Juno & Europa Clipper",
      realWorldFact: "Europa Clipper packs its core electronics inside a 9-millimeter-thick titanium-aluminum vault to survive 49 flybys through Jupiter\u2019s harsh radiation."
    },
    {
      id: "cryo_insulation",
      name: "Thermal Cryo-Blankets",
      shortName: "CRYO",
      category: "protection",
      massKg: 55,
      powerW: -20,
      mitigates: "extreme_cold",
      accentColor: "#60a5fa",
      badgeText: "COLD",
      kidSummary: "Gold-foil insulation and mini-heaters that stop the probe from freezing solid in the outer Solar System.",
      howItWorks: "Multi-Layer Insulation (MLI) traps warmth inside the spacecraft bus like a high-tech thermos, protecting batteries and fuel lines at temperatures below -180 \xB0C.",
      realWorldMission: "Cassini & New Horizons",
      realWorldFact: "New Horizons was wrapped in shiny gold thermal blankets so it stayed warm enough to photograph Pluto at -230 \xB0C."
    },
    // COMMUNICATIONS
    {
      id: "med_antenna",
      name: "Medium-Gain Antenna",
      shortName: "M-ANT",
      category: "comms",
      massKg: 30,
      powerW: -25,
      commsTier: 1,
      accentColor: "#38bdf8",
      badgeText: "COM1",
      kidSummary: "Lightweight radio antenna for sending photos and data back from the inner Solar System.",
      howItWorks: "Transmits radio waves in a wide beam back to Earth\u2019s Deep Space Network. Light and low-power, ideal for the Moon, Venus, Mercury, and Mars.",
      realWorldMission: "Lunar Reconnaissance Orbiter",
      realWorldFact: "Radio waves travel at the speed of light\u2014taking just 1.3 seconds to reach Earth from the Moon, or up to 20 minutes from Mars."
    },
    {
      id: "high_gain_dish",
      name: "High-Gain Dish",
      shortName: "H-DISH",
      category: "comms",
      massKg: 85,
      powerW: -55,
      commsTier: 2,
      accentColor: "#00f0ff",
      badgeText: "COM2",
      kidSummary: "Giant parabolic radio dish needed to beam data across billions of kilometers from the outer planets!",
      howItWorks: "Focuses radio signals into a razor-sharp beam aimed right at Earth so faint transmissions from Jupiter, Saturn, or Neptune can still be heard clearly.",
      realWorldMission: "Cassini & Voyager 2",
      realWorldFact: "Cassini\u2019s 4-meter high-gain dish doubled as a sunshade during its early flyby of Venus before beaming back stunning photos of Saturn\u2019s rings."
    },
    // SCIENTIFIC INSTRUMENTS
    {
      id: "spectrometer",
      name: "Imaging Spectrometer",
      shortName: "SPEC",
      category: "science",
      massKg: 40,
      powerW: -35,
      accentColor: "#a78bfa",
      badgeText: "SCI",
      kidSummary: "Splits light into a rainbow barcode to discover what rocks, clouds, and ice are made of.",
      howItWorks: "Every chemical element absorbs and reflects unique wavelengths of light. By reading that light signature, scientists can identify water, methane, iron, or organic molecules from orbit.",
      realWorldMission: "Mars Reconnaissance Orbiter & Dawn",
      realWorldFact: "Spectrometers helped prove that Mars once had flowing liquid water by spotting clay minerals locked in ancient riverbeds."
    },
    {
      id: "magnetometer",
      name: "Fluxgate Magnetometer",
      shortName: "MAG",
      category: "science",
      massKg: 35,
      powerW: -25,
      accentColor: "#c084fc",
      badgeText: "SCI",
      kidSummary: "Detects invisible magnetic fields around planets\u2014and can even sense salty oceans hidden under ice!",
      howItWorks: "Mounted on a boom away from the probe\u2019s own electronics, it measures the strength and direction of planetary magnetospheres and induced magnetic currents.",
      realWorldMission: "Galileo, MESSENGER, Europa Clipper",
      realWorldFact: "Galileo\u2019s magnetometer discovered Europa\u2019s hidden saltwater ocean because salty water conducts electricity and creates a subtle magnetic ripple."
    },
    {
      id: "sar_radar",
      name: "Synthetic-Aperture Radar",
      shortName: "SAR",
      category: "science",
      massKg: 85,
      powerW: -75,
      accentColor: "#2dd4bf",
      badgeText: "RADAR",
      kidSummary: "Bounces radio pulses straight through thick opaque clouds to map hidden mountains and volcanoes!",
      howItWorks: "Ordinary cameras cannot see through Venus\u2019s thick sulfuric acid clouds. SAR fires microwave radar pulses and combines echoes as the probe moves to build sharp 3D surface maps.",
      realWorldMission: "Magellan & VERITAS",
      realWorldFact: "NASA\u2019s Magellan spacecraft used Synthetic-Aperture Radar to map 98% of Venus\u2019s hidden surface, revealing giant lava plains and volcanoes."
    },
    {
      id: "ice_radar",
      name: "Ice-Penetrating Radar",
      shortName: "ICE-R",
      category: "science",
      massKg: 90,
      powerW: -80,
      accentColor: "#22d3ee",
      badgeText: "RADAR",
      kidSummary: "Sends deep radio waves through kilometers of solid ice to look for buried liquid oceans.",
      howItWorks: "Low-frequency radar waves travel straight through frozen water ice and bounce back whenever they hit pockets of liquid brine or the boundary of a deep ocean.",
      realWorldMission: "Europa Clipper (REASON)",
      realWorldFact: "Europa\u2019s buried ocean is thought to hold twice as much liquid water as all of Earth\u2019s oceans combined!"
    },
    {
      id: "nuclear_drone",
      name: "Nuclear Rotorcraft Drone",
      shortName: "DRONE",
      category: "science",
      massKg: 180,
      powerW: -90,
      accentColor: "#f472b6",
      badgeText: "AERO",
      kidSummary: "A flying multi-rotor science lab that hops across thick alien skies to sample dunes and craters!",
      howItWorks: "On worlds with dense atmospheres and low gravity like Saturn\u2019s moon Titan, a rotorcraft can fly effortlessly using eight spinning rotors powered by an onboard nuclear battery.",
      realWorldMission: "NASA Dragonfly (Titan)",
      realWorldFact: "Dragonfly is designed to fly dozens of kilometers across Titan\u2019s orange haze\u2014farther in one flight than Mars rovers drive in years!"
    },
    {
      id: "plasma_detector",
      name: "Plasma & Dust Analyzer",
      shortName: "PLASMA",
      category: "science",
      massKg: 50,
      powerW: -40,
      accentColor: "#818cf8",
      badgeText: "SCI",
      kidSummary: "Catches electrically charged solar wind particles and microscopic space dust floating in rings or plumes.",
      howItWorks: "Uses sensitive electric antennas and impact sensors to study invisible plasma waves, auroras, and icy dust grains blasted into space by geysers or ring collisions.",
      realWorldMission: "Cassini & Voyager 2",
      realWorldFact: "Cassini\u2019s dust analyzer tasted microscopic ice grains erupting from Saturn\u2019s moon Enceladus and found ingredients for life!"
    }
  ];
  var COMPONENT_MAP = {
    core: CORE_COMPONENT,
    ...Object.fromEntries(COMPONENTS.map((c) => [c.id, c]))
  };
  var HAZARDS = {
    thick_clouds: {
      id: "thick_clouds",
      name: "Opaque Cloud Deck",
      icon: "\u2601",
      color: "#fbbf24",
      kidSummary: "Thick sulfuric-acid clouds completely block normal cameras from seeing the ground.",
      solutionHint: "Equip Synthetic-Aperture Radar (SAR) to pierce right through the clouds.",
      realWorldNote: "Venus is wrapped in clouds 20 km thick that reflect 75% of sunlight."
    },
    extreme_heat: {
      id: "extreme_heat",
      name: "Blistering Solar Heat",
      icon: "\u2600",
      color: "#fb923c",
      kidSummary: "Intense sunlight near the Sun will melt unprotected circuits in minutes!",
      solutionHint: "Add a Ceramic Sunshield to reflect heat away from your instruments.",
      realWorldNote: "Sunlight at Mercury is up to 11 times stronger than at Earth."
    },
    dim_sunlight: {
      id: "dim_sunlight",
      name: "Weak Distant Sunlight",
      icon: "\u25D0",
      color: "#facc15",
      kidSummary: "Far from the Sun, each Solar Array produces much less electricity.",
      solutionHint: "Stack extra Solar Arrays, add a Fuel Cell, or switch to an RTG Nuclear Battery.",
      realWorldNote: "At Mars, solar panels generate less than half the power they make at Earth."
    },
    deep_space_comms: {
      id: "deep_space_comms",
      name: "Deep Space Distance",
      icon: "\u{1F4E1}",
      color: "#00f0ff",
      kidSummary: "Millions or billions of kilometers away, small antennas are too faint for Earth to hear.",
      solutionHint: "Install a High-Gain Dish to focus your radio signal back to Earth.",
      realWorldNote: "Signals from Neptune take over 4 hours at light speed to reach NASA\u2019s Deep Space Network."
    },
    intense_radiation: {
      id: "intense_radiation",
      name: "Deadly Radiation Belts",
      icon: "\u2622",
      color: "#f43f5e",
      kidSummary: "High-energy trapped particles will scramble and fry unshielded electronics.",
      solutionHint: "Protect your bus with a Titanium Radiation Vault.",
      realWorldNote: "Jupiter\u2019s radiation belts are millions of times stronger than Earth\u2019s Van Allen belts."
    },
    subsurface_ice: {
      id: "subsurface_ice",
      name: "Kilometers of Solid Ice",
      icon: "\u2744",
      color: "#22d3ee",
      kidSummary: "A thick frozen crust hides the mysterious ocean underneath.",
      solutionHint: "Equip Ice-Penetrating Radar to scan through the frozen shell.",
      realWorldNote: "Europa\u2019s ice crust is estimated to be 15 to 25 kilometers thick."
    },
    extreme_cold: {
      id: "extreme_cold",
      name: "Deep Space Cryo-Freeze",
      icon: "\u{1F321}",
      color: "#60a5fa",
      kidSummary: "Temperatures plunge below -180 \xB0C, freezing batteries and sensors solid.",
      solutionHint: "Wrap the probe with Thermal Cryo-Blankets to keep internal systems warm.",
      realWorldNote: "At Neptune, cloud-top temperatures drop to -214 \xB0C."
    },
    thick_atmosphere: {
      id: "thick_atmosphere",
      name: "Dense Methane Haze",
      icon: "\u{1F300}",
      color: "#f472b6",
      kidSummary: "Thick orange nitrogen-methane air makes flying possible\u2014and exploring from orbit tricky!",
      solutionHint: "Pack a Nuclear Rotorcraft Drone to fly beneath the haze and sample the surface.",
      realWorldNote: "Titan\u2019s atmosphere is 4 times denser than Earth\u2019s air, making it a paradise for drones."
    }
  };
  var CONCEPT_POPUPS = {
    sar_clouds: {
      id: "sar_clouds",
      title: "New System: Cloud-Piercing Radar (SAR)",
      subtitle: "Seeing Through Venus\u2019s Thick Clouds",
      body: "Venus is completely wrapped in bright yellow sulfuric-acid clouds. Regular cameras only see fog! Synthetic-Aperture Radar (SAR) beams microwaves straight through the clouds to map hidden mountains and lava plains.",
      realWorldExample: "Real-World Link: NASA\u2019s Magellan probe mapped 98% of Venus using SAR in the 1990s.",
      accentColor: "#2dd4bf"
    },
    sunshield_heat: {
      id: "sunshield_heat",
      title: "New Hazard: Blistering Solar Heat",
      subtitle: "Surviving Close to the Sun",
      body: "Mercury orbits so close to the Sun that Solar Arrays produce 250% power\u2014awesome! However, that same sunlight will bake your probe\u2019s electronics unless you install a Ceramic Sunshield.",
      realWorldExample: "Real-World Link: MESSENGER and Parker Solar Probe hide behind white ceramic heat shields.",
      accentColor: "#fb923c"
    },
    dim_sunlight: {
      id: "dim_sunlight",
      title: "New Physics: The Inverse-Square Law",
      subtitle: "Why Sunlight Fades Far From the Sun",
      body: "As you travel farther from the Sun, sunlight spreads out over a much larger area. At Mars, each Solar Array makes only 45% of its normal power! Try adding extra Solar Arrays or a High-Capacity Fuel Cell.",
      realWorldExample: "Real-World Link: Mars orbiters use wide solar wings, while deep-space probes switch to nuclear RTGs.",
      accentColor: "#fbbf24"
    },
    deep_space_rtg: {
      id: "deep_space_rtg",
      title: "New Systems: High-Gain Dish & RTG Power",
      subtitle: "Entering Deep Space",
      body: "Out in the Asteroid Belt and beyond, Medium-Gain Antennas are too weak to reach Earth\u2014you now need a High-Gain Dish! And because sunlight is fading fast, an RTG Nuclear Battery gives steady power anywhere.",
      realWorldExample: "Real-World Link: Voyager, Cassini, and New Horizons all pair giant High-Gain Dishes with RTGs.",
      accentColor: "#00f0ff"
    },
    radiation_vault: {
      id: "radiation_vault",
      title: "New Hazard: Jupiter\u2019s Radiation Belts",
      subtitle: "Shielding Against Charged Particles",
      body: "Jupiter\u2019s giant magnetic field traps high-speed radiation particles that fry ordinary spacecraft computers. Install a Titanium Radiation Vault\u2014and note that sunlight is now down to 5%, so RTG Nuclear Batteries are essential!",
      realWorldExample: "Real-World Link: Juno and Europa Clipper protect their avionics inside thick titanium vaults.",
      accentColor: "#f43f5e"
    },
    ice_radar: {
      id: "ice_radar",
      title: "New Instrument: Ice-Penetrating Radar",
      subtitle: "Searching for Alien Oceans",
      body: "Europa is covered in a thick shell of solid water ice, with a giant liquid ocean sloshing underneath. Ice-Penetrating Radar sends low-frequency radio waves straight through the ice to map the hidden sea.",
      realWorldExample: "Real-World Link: NASA\u2019s Europa Clipper carries the REASON ice-penetrating radar.",
      accentColor: "#22d3ee"
    },
    cryo_cold: {
      id: "cryo_cold",
      title: "New Hazard: Deep Space Cryo-Freeze",
      subtitle: "Keeping Warm at -180 \xB0C",
      body: "Out at Saturn and beyond, sunlight is less than 1% as bright as Earth and temperatures plunge below -180 \xB0C. Wrap your probe with Thermal Cryo-Blankets so its batteries and instruments do not freeze!",
      realWorldExample: "Real-World Link: Cassini and New Horizons used gold Multi-Layer Insulation blankets like a space thermos.",
      accentColor: "#60a5fa"
    },
    titan_drone: {
      id: "titan_drone",
      title: "New Instrument: Nuclear Rotorcraft Drone",
      subtitle: "Flying on an Alien Moon",
      body: "Saturn\u2019s moon Titan has thick air and low gravity\u2014perfect for flying! A Nuclear Rotorcraft Drone can hop between organic sand dunes and icy craters, collecting samples no orbiter could touch.",
      realWorldExample: "Real-World Link: NASA\u2019s Dragonfly mission is sending an 8-rotor nuclear octocopter to Titan.",
      accentColor: "#f472b6"
    }
  };

  // src/data/missions.ts
  var MISSIONS = [
    {
      id: "m01_moon",
      index: 1,
      title: "Lunar Reconnaissance",
      targetBody: "Earth\u2019s Moon",
      distanceAU: "1.0 AU",
      solarFactor: 1,
      maxMassKg: 350,
      requiredCommsTier: 1,
      requiredComponents: ["spectrometer"],
      hazards: [],
      introducesConcepts: [],
      briefSummary: "Design your first lunar orbiter! Map water ice locked inside shadowed craters at the Moon\u2019s South Pole and beam the findings back to Earth.",
      engineeringTip: "Sunlight is full strength (100%). One Solar Array Wing, a Medium-Gain Antenna, and an Imaging Spectrometer will keep you light and powered!",
      realMissionName: "Lunar Reconnaissance Orbiter (LRO)",
      realMissionSummary: "Launched in 2009, LRO has mapped the entire Moon in high detail and helped locate permanently shadowed polar ice for future Artemis astronauts.",
      planetVisual: {
        primary: "#cbd5e1",
        secondary: "#64748b",
        atmosphere: "rgba(148, 163, 184, 0.16)",
        hazardFx: "none"
      }
    },
    {
      id: "m02_venus",
      index: 2,
      title: "Venus Cloud-Piercer",
      targetBody: "Venus",
      distanceAU: "0.72 AU",
      solarFactor: 1.6,
      maxMassKg: 420,
      requiredCommsTier: 1,
      requiredComponents: ["sar_radar", "spectrometer"],
      hazards: ["thick_clouds"],
      introducesConcepts: ["sar_clouds"],
      briefSummary: "Venus hides its volcanoes beneath thick, opaque sulfuric-acid clouds. Build a radar-mapping orbiter that can peer straight through the cloud deck and sample its upper atmosphere.",
      engineeringTip: "Venus is closer to the Sun, so Solar Arrays generate 160% power! Don\u2019t forget Synthetic-Aperture Radar (SAR) to pierce the clouds.",
      realMissionName: "Magellan & VERITAS",
      realMissionSummary: "Magellan orbited Venus from 1990\u20131994 using Synthetic-Aperture Radar to pierce the clouds and map 98% of the planet\u2019s volcanic terrain.",
      planetVisual: {
        primary: "#f59e0b",
        secondary: "#b45309",
        atmosphere: "rgba(251, 191, 36, 0.35)",
        hazardFx: "clouds"
      }
    },
    {
      id: "m03_mercury",
      index: 3,
      title: "Mercury Solar Scorcher",
      targetBody: "Mercury",
      distanceAU: "0.39 AU",
      solarFactor: 2.5,
      maxMassKg: 450,
      requiredCommsTier: 1,
      requiredComponents: ["sunshield", "magnetometer", "spectrometer"],
      hazards: ["extreme_heat"],
      introducesConcepts: ["sunshield_heat"],
      briefSummary: "Brave blistering solar radiation at the innermost planet! Measure Mercury\u2019s surprising magnetic field and map its giant iron-rich core without overheating.",
      engineeringTip: "Solar Arrays produce a huge 250% power here, so one panel is plenty\u2014but a Ceramic Sunshield is mandatory to survive the heat!",
      realMissionName: "MESSENGER & BepiColombo",
      realMissionSummary: "MESSENGER became the first probe to orbit Mercury, hiding behind a ceramic sunshield while discovering water ice in its polar craters.",
      planetVisual: {
        primary: "#94a3b8",
        secondary: "#475569",
        atmosphere: "rgba(251, 146, 60, 0.35)",
        hazardFx: "heat"
      }
    },
    {
      id: "m04_mars",
      index: 4,
      title: "Mars Atmosphere & Surface",
      targetBody: "Mars",
      distanceAU: "1.52 AU",
      solarFactor: 0.45,
      maxMassKg: 480,
      requiredCommsTier: 1,
      requiredComponents: ["spectrometer", "magnetometer", "plasma_detector"],
      hazards: ["dim_sunlight"],
      introducesConcepts: ["dim_sunlight"],
      briefSummary: "Investigate how the solar wind stripped away Mars\u2019s ancient atmosphere while scanning ancient riverbeds for water-bearing minerals.",
      engineeringTip: "Sunlight at Mars is only 45% strength! Pair multiple Solar Arrays or add a High-Capacity Fuel Cell to stay power-positive.",
      realMissionName: "MAVEN & Mars Reconnaissance Orbiter",
      realMissionSummary: "MAVEN measures how solar plasma strips Mars\u2019s upper air, while MRO\u2019s spectrometers study ancient Martian lakes and minerals.",
      planetVisual: {
        primary: "#ea580c",
        secondary: "#9a3412",
        atmosphere: "rgba(251, 146, 60, 0.25)",
        hazardFx: "dust"
      }
    },
    {
      id: "m05_asteroid",
      index: 5,
      title: "Asteroid Belt Surveyor",
      targetBody: "Ceres & Vesta",
      distanceAU: "2.7 AU",
      solarFactor: 0.25,
      maxMassKg: 520,
      requiredCommsTier: 2,
      requiredComponents: ["high_gain_dish", "spectrometer", "plasma_detector"],
      hazards: ["dim_sunlight", "deep_space_comms"],
      introducesConcepts: ["deep_space_rtg"],
      briefSummary: "Journey into the Main Asteroid Belt to study dwarf planet Ceres! Analyze its bright salt deposits, sample cosmic dust, and link back across deep space.",
      engineeringTip: "Sunlight drops to 25% here and Medium-Gain Antennas won\u2019t reach Earth. Upgrade to a High-Gain Dish and try an RTG Nuclear Battery!",
      realMissionName: "NASA Dawn Mission",
      realMissionSummary: "Dawn orbited both giant asteroid Vesta and dwarf planet Ceres, uncovering bright sodium-carbonate salts from underground brine.",
      planetVisual: {
        primary: "#78716c",
        secondary: "#44403c",
        atmosphere: "rgba(148, 163, 184, 0.14)",
        hazardFx: "dust"
      }
    },
    {
      id: "m06_jupiter",
      index: 6,
      title: "Jupiter Radiation Diver",
      targetBody: "Jupiter",
      distanceAU: "5.2 AU",
      solarFactor: 0.05,
      maxMassKg: 680,
      requiredCommsTier: 2,
      requiredComponents: ["rad_vault", "high_gain_dish", "magnetometer", "plasma_detector"],
      hazards: ["intense_radiation", "deep_space_comms"],
      introducesConcepts: ["radiation_vault"],
      briefSummary: "Dive beneath Jupiter\u2019s fierce radiation belts to map the king of planets\u2019 colossal magnetic field and crackling polar auroras.",
      engineeringTip: "Sunlight is only 5% here\u2014Solar Arrays barely trickle! Rely on RTG Nuclear Batteries (or RTG + Fuel Cell) and shield your bus with a Titanium Radiation Vault.",
      realMissionName: "NASA Juno Mission",
      realMissionSummary: "Juno loops in polar orbits around Jupiter, protected by a 200 kg titanium vault while measuring gravity, magnetic fields, and swirling cyclones.",
      planetVisual: {
        primary: "#d97706",
        secondary: "#92400e",
        atmosphere: "rgba(244, 63, 94, 0.30)",
        hazardFx: "radiation"
      }
    },
    {
      id: "m07_europa",
      index: 7,
      title: "Europa Ice-Ocean Explorer",
      targetBody: "Europa",
      distanceAU: "5.2 AU",
      solarFactor: 0.05,
      maxMassKg: 820,
      requiredCommsTier: 2,
      requiredComponents: ["rad_vault", "high_gain_dish", "ice_radar", "magnetometer", "spectrometer"],
      hazards: ["intense_radiation", "subsurface_ice", "deep_space_comms"],
      introducesConcepts: ["ice_radar"],
      briefSummary: "Skim over Jupiter\u2019s icy moon Europa! Pierce kilometers of solid ice with radar, detect salty ocean currents with a magnetometer, and survive intense radiation.",
      engineeringTip: "Heavy science payload! Pack two RTG Nuclear Batteries, a Titanium Radiation Vault, Ice-Penetrating Radar, Magnetometer, Spectrometer, and High-Gain Dish.",
      realMissionName: "NASA Europa Clipper",
      realMissionSummary: "Europa Clipper carries nine instruments\u2014including ice-penetrating radar and magnetometers\u2014to test whether Europa\u2019s hidden ocean could support life.",
      planetVisual: {
        primary: "#e0f2fe",
        secondary: "#7dd3fc",
        atmosphere: "rgba(34, 211, 238, 0.32)",
        hazardFx: "ice"
      }
    },
    {
      id: "m08_saturn",
      index: 8,
      title: "Saturn Ring & Magnetosphere",
      targetBody: "Saturn",
      distanceAU: "9.5 AU",
      solarFactor: 0.01,
      maxMassKg: 680,
      requiredCommsTier: 2,
      requiredComponents: ["cryo_insulation", "high_gain_dish", "plasma_detector", "magnetometer", "spectrometer"],
      hazards: ["extreme_cold", "deep_space_comms"],
      introducesConcepts: ["cryo_cold"],
      briefSummary: "Thread the gap between Saturn and its icy rings! Sample microscopic ring dust, measure Saturn\u2019s magnetic field, and keep your electronics warm in deep freeze.",
      engineeringTip: "Sunlight is down to 1%. Use two RTG Nuclear Batteries and wrap the probe in Thermal Cryo-Blankets to fight -180 \xB0C cold.",
      realMissionName: "Cassini-Huygens Mission",
      realMissionSummary: "Cassini spent 13 years exploring Saturn, its rings, and icy moons\u2014discovering water-ice geysers erupting from Enceladus.",
      planetVisual: {
        primary: "#fde68a",
        secondary: "#ca8a04",
        atmosphere: "rgba(96, 165, 250, 0.25)",
        hasRings: true,
        ringColor: "rgba(253, 230, 138, 0.55)",
        hazardFx: "rings"
      }
    },
    {
      id: "m09_titan",
      index: 9,
      title: "Titan Nuclear Drone",
      targetBody: "Titan",
      distanceAU: "9.5 AU",
      solarFactor: 0.01,
      maxMassKg: 780,
      requiredCommsTier: 2,
      requiredComponents: ["cryo_insulation", "high_gain_dish", "nuclear_drone", "spectrometer"],
      hazards: ["extreme_cold", "thick_atmosphere", "deep_space_comms"],
      introducesConcepts: ["titan_drone"],
      briefSummary: "Deploy an aerial explorer to Saturn\u2019s largest moon! Carry a Nuclear Rotorcraft Drone through Titan\u2019s freezing orange haze to sample organic dunes and methane lakes.",
      engineeringTip: "The Nuclear Rotorcraft Drone is heavy (180 kg) and power-hungry (-90 W). Balance it carefully with two RTGs, Cryo-Blankets, High-Gain Dish, and a Spectrometer.",
      realMissionName: "NASA Dragonfly Mission",
      realMissionSummary: "Dragonfly is an 8-rotor nuclear drone built to fly across Titan\u2019s dense atmosphere and investigate prebiotic chemistry.",
      planetVisual: {
        primary: "#f97316",
        secondary: "#c2410c",
        atmosphere: "rgba(251, 146, 60, 0.45)",
        hazardFx: "haze"
      }
    },
    {
      id: "m10_neptune",
      index: 10,
      title: "Neptune & Kuiper Voyager",
      targetBody: "Neptune & Kuiper Belt",
      distanceAU: "30.0 AU",
      solarFactor: 1e-3,
      maxMassKg: 860,
      requiredCommsTier: 2,
      requiredComponents: [
        "cryo_insulation",
        "rad_vault",
        "high_gain_dish",
        "magnetometer",
        "plasma_detector",
        "spectrometer"
      ],
      hazards: ["extreme_cold", "intense_radiation", "deep_space_comms"],
      introducesConcepts: [],
      briefSummary: "Your flagship masterpiece! Engineer an ultra-endurance deep-space probe to survive freezing dark space and cosmic radiation while studying Neptune, Triton, and the icy Kuiper Belt.",
      engineeringTip: "Zero useful sunlight (0.1%)! Combine both Cryo-Blankets and a Radiation Vault, dual RTG Nuclear Batteries, High-Gain Dish, and your full science suite under 860 kg.",
      realMissionName: "Voyager 2 & New Horizons",
      realMissionSummary: "Voyager 2 is the only spacecraft to visit Neptune, while New Horizons flew past Pluto and Arrokoth in the frozen Kuiper Belt.",
      planetVisual: {
        primary: "#2563eb",
        secondary: "#1e3a8a",
        atmosphere: "rgba(56, 189, 248, 0.40)",
        hazardFx: "cold"
      }
    }
  ];

  // src/sim/telemetry.ts
  function getEffectivePowerW(componentId, mission) {
    const def = COMPONENT_MAP[componentId];
    if (!def) return 0;
    if (def.solarScaled && def.powerW > 0) {
      return Math.round(def.powerW * mission.solarFactor);
    }
    return def.powerW;
  }
  function computeTelemetry(modules, mission) {
    let totalMassKg = 0;
    let powerGeneratedW = 0;
    let powerConsumedW = 0;
    let commsTier = 0;
    const installedIds = /* @__PURE__ */ new Set();
    const mitigatedHazards = /* @__PURE__ */ new Set();
    for (const mod of modules) {
      const def = COMPONENT_MAP[mod.componentId];
      if (!def) continue;
      installedIds.add(mod.componentId);
      totalMassKg += def.massKg;
      const effPower = getEffectivePowerW(mod.componentId, mission);
      if (effPower >= 0) {
        powerGeneratedW += effPower;
      } else {
        powerConsumedW += Math.abs(effPower);
      }
      if (def.commsTier && def.commsTier > commsTier) {
        commsTier = def.commsTier;
      }
      if (def.mitigates) {
        mitigatedHazards.add(def.mitigates);
      }
    }
    const netPowerW = powerGeneratedW - powerConsumedW;
    const massOk = totalMassKg <= mission.maxMassKg;
    const powerOk = netPowerW >= 0;
    const commsOk = commsTier >= mission.requiredCommsTier;
    const missingRequired = [];
    for (const reqId of mission.requiredComponents) {
      if (!installedIds.has(reqId)) {
        missingRequired.push(reqId);
      }
    }
    const unmitigatedHazards = [];
    for (const h of mission.hazards) {
      if (h === "extreme_heat" && !mitigatedHazards.has("extreme_heat")) {
        unmitigatedHazards.push(h);
      } else if (h === "intense_radiation" && !mitigatedHazards.has("intense_radiation")) {
        unmitigatedHazards.push(h);
      } else if (h === "extreme_cold" && !mitigatedHazards.has("extreme_cold")) {
        unmitigatedHazards.push(h);
      } else if (h === "deep_space_comms" && commsTier < 2) {
        unmitigatedHazards.push(h);
      } else if (h === "thick_clouds" && !installedIds.has("sar_radar")) {
        unmitigatedHazards.push(h);
      } else if (h === "subsurface_ice" && !installedIds.has("ice_radar")) {
        unmitigatedHazards.push(h);
      } else if (h === "thick_atmosphere" && !installedIds.has("nuclear_drone")) {
        unmitigatedHazards.push(h);
      }
    }
    const readyForLaunch = massOk && powerOk && commsOk && missingRequired.length === 0 && unmitigatedHazards.length === 0;
    return {
      totalMassKg,
      maxMassKg: mission.maxMassKg,
      powerGeneratedW,
      powerConsumedW,
      netPowerW,
      massOk,
      powerOk,
      commsTier,
      commsOk,
      missingRequired,
      unmitigatedHazards,
      moduleCount: modules.length,
      readyForLaunch
    };
  }
  function buildDryRunChecks(modules, mission) {
    const telemetry = computeTelemetry(modules, mission);
    const installedIds = new Set(modules.map((m) => m.componentId));
    const checks = [];
    checks.push({
      category: "mass",
      label: "Launch Rocket Payload Limit",
      passed: telemetry.massOk,
      detail: telemetry.massOk ? `Payload mass ${telemetry.totalMassKg} kg is within the ${mission.maxMassKg} kg rocket limit.` : `Too heavy! ${telemetry.totalMassKg} kg exceeds the ${mission.maxMassKg} kg rocket limit. Remove extra modules or swap lighter parts.`
    });
    checks.push({
      category: "power",
      label: `Power Bus at ${mission.distanceAU} (${Math.round(mission.solarFactor * 100)}% Sun)`,
      passed: telemetry.powerOk,
      detail: telemetry.powerOk ? `Net power is +${telemetry.netPowerW} W (${telemetry.powerGeneratedW} W generated vs ${telemetry.powerConsumedW} W used).` : mission.solarFactor < 0.2 ? `Power failure! Sunlight at ${mission.targetBody} is too dim for Solar Arrays alone. Add an RTG Nuclear Battery!` : `Power shortage (${telemetry.netPowerW} W)! Add more Solar Arrays, a Fuel Cell, or an RTG Battery.`
    });
    const needDeep = mission.requiredCommsTier === 2;
    checks.push({
      category: "comms",
      label: needDeep ? "Deep Space Network Link" : "Planetary Radio Downlink",
      passed: telemetry.commsOk,
      detail: telemetry.commsOk ? needDeep ? "High-Gain Dish locked onto Earth\u2019s Deep Space Network!" : "Radio antenna locked onto Earth ground stations!" : needDeep ? `Signal lost at ${mission.distanceAU}! Install a High-Gain Dish to reach Earth from ${mission.targetBody}.` : "No radio link! Add a Medium-Gain Antenna or High-Gain Dish so the probe can send data home."
    });
    for (const hazardId of mission.hazards) {
      if (hazardId === "dim_sunlight" || hazardId === "deep_space_comms") continue;
      const hDef = HAZARDS[hazardId];
      const survived = !telemetry.unmitigatedHazards.includes(hazardId);
      let failText = `${hDef.name} damaged the mission! ${hDef.solutionHint}`;
      if (hazardId === "extreme_heat") {
        failText = `Your probe overheated near ${mission.targetBody}\u2014add a Ceramic Sunshield!`;
      } else if (hazardId === "intense_radiation") {
        failText = `High-energy radiation scrambled the flight computer at ${mission.targetBody}\u2014add a Titanium Radiation Vault!`;
      } else if (hazardId === "extreme_cold") {
        failText = `Systems froze solid in -180 \xB0C space\u2014wrap the bus with Thermal Cryo-Blankets!`;
      } else if (hazardId === "thick_clouds") {
        failText = `Normal sensors couldn't see through ${mission.targetBody}'s clouds\u2014equip Synthetic-Aperture Radar (SAR)!`;
      } else if (hazardId === "subsurface_ice") {
        failText = `Could not scan beneath Europa's frozen shell\u2014equip Ice-Penetrating Radar!`;
      } else if (hazardId === "thick_atmosphere") {
        failText = `Orbiter couldn't sample Titan's surface dunes\u2014pack a Nuclear Rotorcraft Drone!`;
      }
      checks.push({
        category: "hazard",
        label: `Hazard: ${hDef.name}`,
        passed: survived,
        detail: survived ? `Protected! Probe handled ${hDef.name.toLowerCase()} with nominal temperatures and telemetry.` : failText
      });
    }
    const scienceReqs = mission.requiredComponents.filter(
      (id) => COMPONENT_MAP[id]?.category === "science"
    );
    const missingScience = scienceReqs.filter((id) => !installedIds.has(id));
    checks.push({
      category: "science",
      label: "Mission Science Objectives",
      passed: missingScience.length === 0,
      detail: missingScience.length === 0 ? `All ${scienceReqs.length} scientific instrument${scienceReqs.length > 1 ? "s" : ""} scanned ${mission.targetBody} cleanly!` : `Missing required instrument${missingScience.length > 1 ? "s" : ""}: ${missingScience.map((id) => COMPONENT_MAP[id].name).join(", ")}.`
    });
    const passed = checks.every((c) => c.passed);
    let stars = 0;
    let score = 0;
    if (passed) {
      const massMarginRatio = Math.max(0, (mission.maxMassKg - telemetry.totalMassKg) / mission.maxMassKg);
      const powerBonus = Math.min(200, telemetry.netPowerW * 2);
      score = Math.round(1e3 + massMarginRatio * 600 + powerBonus);
      if (massMarginRatio >= 0.16 && telemetry.netPowerW >= 25) {
        stars = 3;
      } else if (massMarginRatio >= 0.08 || telemetry.netPowerW >= 15) {
        stars = 2;
      } else {
        stars = 1;
      }
    }
    const firstFail = checks.find((c) => !c.passed);
    const summaryMessage = passed ? `Mission Success! Your custom probe conquered ${mission.targetBody} and earned ${stars} Star${stars > 1 ? "s" : ""} (${score} pts).` : firstFail ? firstFail.detail : "Dry-run failed. Review your probe telemetry and try again!";
    return { checks, passed, stars, score, summaryMessage };
  }

  // src/render/componentIcons.ts
  function drawComponentSchematic(ctx, id, cx, cy, r, timeSec = 0) {
    const def = COMPONENT_MAP[id];
    const accent = def?.accentColor ?? "#38bdf8";
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = Math.max(1.4, r * 0.085);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    switch (id) {
      case "core": {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + Math.PI / 8;
          const px = Math.cos(a) * r * 0.78;
          const py = Math.sin(a) * r * 0.78;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
        ctx.fill();
        ctx.stroke();
        ctx.strokeRect(-r * 0.34, -r * 0.34, r * 0.68, r * 0.68);
        const pulse = 0.55 + 0.45 * Math.sin(timeSec * 3.2);
        ctx.fillStyle = `rgba(0, 240, 255, ${pulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "solar_array": {
        const w = r * 1.48;
        const h = r * 0.78;
        ctx.fillStyle = "rgba(251, 191, 36, 0.16)";
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.beginPath();
        for (let i = -2; i <= 2; i++) {
          const x = i / 3 * (w / 2);
          ctx.moveTo(x, -h / 2);
          ctx.lineTo(x, h / 2);
        }
        ctx.moveTo(-w / 2, 0);
        ctx.lineTo(w / 2, 0);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.fillRect(-r * 0.1, -h / 2 - r * 0.14, r * 0.2, h + r * 0.28);
        break;
      }
      case "rtg_battery": {
        ctx.fillStyle = "rgba(245, 158, 11, 0.18)";
        ctx.fillRect(-r * 0.46, -r * 0.62, r * 0.92, r * 1.24);
        ctx.strokeRect(-r * 0.46, -r * 0.62, r * 0.92, r * 1.24);
        ctx.beginPath();
        for (let i = -2; i <= 2; i++) {
          const y = i * r * 0.22;
          ctx.moveTo(-r * 0.72, y);
          ctx.lineTo(-r * 0.46, y);
          ctx.moveTo(r * 0.46, y);
          ctx.lineTo(r * 0.72, y);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "fuel_cell": {
        ctx.fillStyle = "rgba(52, 211, 153, 0.16)";
        ctx.beginPath();
        ctx.roundRect(-r * 0.62, -r * 0.56, r * 0.52, r * 1.12, r * 0.2);
        ctx.roundRect(r * 0.1, -r * 0.56, r * 0.52, r * 1.12, r * 0.2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.1, -r * 0.25);
        ctx.lineTo(r * 0.1, -r * 0.25);
        ctx.moveTo(-r * 0.1, r * 0.25);
        ctx.lineTo(r * 0.1, r * 0.25);
        ctx.stroke();
        break;
      }
      case "sunshield": {
        ctx.beginPath();
        ctx.arc(0, r * 0.35, r * 0.88, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, r * 0.55, r * 0.74, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, r * 0.75, r * 0.6, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.4, -r * 0.72);
        ctx.lineTo(-r * 0.25, -r * 0.45);
        ctx.moveTo(0, -r * 0.8);
        ctx.lineTo(0, -r * 0.52);
        ctx.moveTo(r * 0.4, -r * 0.72);
        ctx.lineTo(r * 0.25, -r * 0.45);
        ctx.stroke();
        break;
      }
      case "rad_vault": {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 - Math.PI / 6;
          const px = Math.cos(a) * r * 0.76;
          const py = Math.sin(a) * r * 0.76;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(244, 63, 94, 0.18)";
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI * 2 / 3 - Math.PI / 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22, r * 0.09, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "cryo_insulation": {
        ctx.fillStyle = "rgba(96, 165, 250, 0.16)";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.76);
        ctx.lineTo(r * 0.76, 0);
        ctx.lineTo(0, r * 0.76);
        ctx.lineTo(-r * 0.76, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI / 3;
          ctx.moveTo(Math.cos(a) * -r * 0.36, Math.sin(a) * -r * 0.36);
          ctx.lineTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36);
        }
        ctx.stroke();
        break;
      }
      case "med_antenna": {
        ctx.beginPath();
        ctx.moveTo(0, r * 0.65);
        ctx.lineTo(0, -r * 0.35);
        ctx.moveTo(-r * 0.32, r * 0.65);
        ctx.lineTo(r * 0.32, r * 0.65);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -r * 0.35, r * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -r * 0.35, r * 0.36, Math.PI * 1.2, Math.PI * 1.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -r * 0.35, r * 0.56, Math.PI * 1.22, Math.PI * 1.78);
        ctx.stroke();
        break;
      }
      case "high_gain_dish": {
        ctx.fillStyle = "rgba(0, 240, 255, 0.15)";
        ctx.beginPath();
        ctx.arc(0, r * 0.1, r * 0.76, Math.PI * 1.08, Math.PI * 1.92);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.38, r * 0.05);
        ctx.lineTo(0, -r * 0.56);
        ctx.lineTo(r * 0.38, r * 0.05);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -r * 0.58, r * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, r * 0.1);
        ctx.lineTo(0, r * 0.66);
        ctx.moveTo(-r * 0.35, r * 0.66);
        ctx.lineTo(r * 0.35, r * 0.66);
        ctx.stroke();
        break;
      }
      case "spectrometer": {
        ctx.fillStyle = "rgba(167, 139, 250, 0.18)";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.65);
        ctx.lineTo(r * 0.62, r * 0.5);
        ctx.lineTo(-r * 0.62, r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.8, 0);
        ctx.lineTo(-r * 0.25, 0);
        ctx.moveTo(r * 0.25, -r * 0.1);
        ctx.lineTo(r * 0.78, -r * 0.38);
        ctx.moveTo(r * 0.28, 0.02 * r);
        ctx.lineTo(r * 0.8, 0.02 * r);
        ctx.moveTo(r * 0.25, r * 0.14);
        ctx.lineTo(r * 0.78, r * 0.42);
        ctx.stroke();
        break;
      }
      case "magnetometer": {
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, r * 0.55);
        ctx.lineTo(r * 0.35, -r * 0.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r * 0.35, -r * 0.35, r * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(r * 0.2, -r * 0.2, r * 0.52, r * 0.28, -Math.PI / 4, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "sar_radar": {
        ctx.fillStyle = "rgba(45, 212, 191, 0.18)";
        ctx.save();
        ctx.rotate(-Math.PI / 6);
        ctx.fillRect(-r * 0.65, -r * 0.22, r * 1.3, r * 0.34);
        ctx.strokeRect(-r * 0.65, -r * 0.22, r * 1.3, r * 0.34);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(0, r * 0.25, r * 0.32, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, r * 0.25, r * 0.55, Math.PI * 0.18, Math.PI * 0.82);
        ctx.stroke();
        break;
      }
      case "ice_radar": {
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.15);
        ctx.lineTo(r * 0.72, -r * 0.15);
        ctx.stroke();
        ctx.fillRect(-r * 0.45, -r * 0.58, r * 0.9, r * 0.22);
        ctx.beginPath();
        ctx.arc(0, -r * 0.15, r * 0.35, Math.PI * 0.2, Math.PI * 0.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -r * 0.15, r * 0.62, Math.PI * 0.22, Math.PI * 0.78);
        ctx.stroke();
        break;
      }
      case "nuclear_drone": {
        const spin = timeSec * 5;
        ctx.beginPath();
        ctx.moveTo(-r * 0.52, -r * 0.52);
        ctx.lineTo(r * 0.52, r * 0.52);
        ctx.moveTo(r * 0.52, -r * 0.52);
        ctx.lineTo(-r * 0.52, r * 0.52);
        ctx.stroke();
        const offsets = [
          [-0.52, -0.52],
          [0.52, -0.52],
          [-0.52, 0.52],
          [0.52, 0.52]
        ];
        for (const [ox, oy] of offsets) {
          ctx.beginPath();
          ctx.arc(ox * r, oy * r, r * 0.25, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ox * r + Math.cos(spin) * r * 0.2, oy * r + Math.sin(spin) * r * 0.2);
          ctx.lineTo(ox * r - Math.cos(spin) * r * 0.2, oy * r - Math.sin(spin) * r * 0.2);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(244, 114, 182, 0.28)";
        ctx.fillRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48);
        ctx.strokeRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48);
        break;
      }
      case "plasma_detector": {
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, 0);
        ctx.lineTo(r * 0.72, 0);
        ctx.moveTo(0, -r * 0.72);
        ctx.lineTo(0, r * 0.72);
        ctx.stroke();
        ctx.beginPath();
        for (let i = -8; i <= 8; i++) {
          const x = i / 8 * r * 0.68;
          const y = Math.sin(i * 0.8 + timeSec * 4) * r * 0.28;
          if (i === -8) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }

  // src/render/blueprintCanvas.ts
  var BlueprintCanvas = class {
    gridSize = 5;
    canvas;
    ctx;
    callbacks;
    bgImage;
    bgReady = false;
    hoverCell = null;
    cursorCell = null;
    cellRects = { x: 0, y: 0, size: 64 };
    timeSec = 0;
    ripples = [];
    currentModules = [];
    currentMission = null;
    selectedComponent = null;
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.callbacks = callbacks;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/bg_blueprint.png";
      this.bindEvents();
    }
    setState(modules, mission, selectedComponent, cursorCell = null) {
      this.currentModules = modules;
      this.currentMission = mission;
      this.selectedComponent = selectedComponent;
      this.cursorCell = cursorCell;
    }
    triggerRipple(row, col, color) {
      this.ripples.push({ row, col, t: 0, color });
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(rect.width * dpr);
      this.canvas.height = Math.floor(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    getCellFromPoint(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const col = Math.floor((x - this.cellRects.x) / this.cellRects.size);
      const row = Math.floor((y - this.cellRects.y) / this.cellRects.size);
      if (row >= 0 && row < this.gridSize && col >= 0 && col < this.gridSize) {
        return { row, col };
      }
      return null;
    }
    bindEvents() {
      this.canvas.addEventListener("pointermove", (e) => {
        const cell = this.getCellFromPoint(e.clientX, e.clientY);
        const changed = cell?.row !== this.hoverCell?.row || cell?.col !== this.hoverCell?.col;
        this.hoverCell = cell;
        if (changed) {
          this.callbacks.onCellHover(cell ? cell.row : null, cell ? cell.col : null);
        }
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoverCell = null;
        this.callbacks.onCellHover(null, null);
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        if (e.button === 2) return;
        const cell = this.getCellFromPoint(e.clientX, e.clientY);
        if (cell) {
          this.callbacks.onCellClick(cell.row, cell.col);
        }
      });
      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        const cell = this.getCellFromPoint(e.clientX, e.clientY);
        if (cell) {
          this.callbacks.onCellRightClick(cell.row, cell.col);
        }
      });
      this.canvas.addEventListener("dragover", (e) => {
        e.preventDefault();
        const cell = this.getCellFromPoint(e.clientX, e.clientY);
        this.hoverCell = cell;
      });
      this.canvas.addEventListener("dragleave", () => {
        this.hoverCell = null;
      });
      this.canvas.addEventListener("drop", (e) => {
        e.preventDefault();
        const cell = this.getCellFromPoint(e.clientX, e.clientY);
        if (cell) {
          this.callbacks.onCellClick(cell.row, cell.col);
        }
      });
    }
    update(dt) {
      this.timeSec += dt;
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].t += dt * 2.4;
        if (this.ripples[i].t >= 1) {
          this.ripples.splice(i, 1);
        }
      }
    }
    render() {
      const rect = this.canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0a192f";
      ctx.fillRect(0, 0, w, h);
      if (this.bgReady) {
        const imgRatio = this.bgImage.width / this.bgImage.height;
        const canvasRatio = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (canvasRatio > imgRatio) {
          drawH = w / imgRatio;
          oy = (h - drawH) / 2;
        } else {
          drawW = h * imgRatio;
          ox = (w - drawW) / 2;
        }
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
        ctx.restore();
      }
      const minorStep = 28;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x += minorStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += minorStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      const padX = Math.max(24, w * 0.08);
      const padY = Math.max(28, h * 0.09);
      const maxBoardSize = Math.min(w - padX * 2, h - padY * 2, 460);
      const cellSize = Math.floor(maxBoardSize / this.gridSize);
      const boardSize = cellSize * this.gridSize;
      const startX = Math.floor((w - boardSize) / 2);
      const startY = Math.floor((h - boardSize) / 2);
      this.cellRects = { x: startX, y: startY, size: cellSize };
      const centerX = startX + boardSize / 2;
      const centerY = startY + boardSize / 2;
      ctx.save();
      ctx.strokeStyle = "rgba(0, 240, 255, 0.14)";
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, boardSize * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const sweepAngle = this.timeSec * 0.45 % (Math.PI * 2);
      ctx.strokeStyle = "rgba(0, 240, 255, 0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, boardSize * 0.62, sweepAngle, sweepAngle + 0.55);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = "rgba(13, 33, 55, 0.86)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(startX - 10, startY - 10, boardSize + 20, boardSize + 20, 10);
      ctx.fill();
      ctx.stroke();
      const bLen = 16;
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2.4;
      const corners = [
        [startX - 14, startY - 14, 1, 1],
        [startX + boardSize + 14, startY - 14, -1, 1],
        [startX - 14, startY + boardSize + 14, 1, -1],
        [startX + boardSize + 14, startY + boardSize + 14, -1, -1]
      ];
      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * bLen, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * bLen);
        ctx.stroke();
      }
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
      if (boardSize >= 340) {
        ctx.textAlign = "left";
        ctx.fillText("SPACECRAFT BUS // 5x5 MATRIX", startX - 6, startY - 18);
        ctx.textAlign = "right";
        ctx.fillText(
          this.currentMission ? `TARGET: ${this.currentMission.targetBody.toUpperCase()}` : "READY",
          startX + boardSize + 6,
          startY - 18
        );
      } else {
        ctx.textAlign = "center";
        ctx.fillText(
          this.currentMission ? `5x5 BUS \u2022 ${this.currentMission.targetBody.toUpperCase()}` : "5x5 BUS",
          centerX,
          startY - 16
        );
      }
      ctx.restore();
      const coreCx = startX + 2.5 * cellSize;
      const coreCy = startY + 2.5 * cellSize;
      ctx.save();
      for (const mod of this.currentModules) {
        if (mod.row === 2 && mod.col === 2) continue;
        const mx = startX + (mod.col + 0.5) * cellSize;
        const my = startY + (mod.row + 0.5) * cellSize;
        const def = COMPONENT_MAP[mod.componentId];
        ctx.strokeStyle = def ? `${def.accentColor}66` : "rgba(56, 189, 248, 0.35)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(coreCx, coreCy);
        ctx.lineTo(mx, coreCy);
        ctx.lineTo(mx, my);
        ctx.stroke();
        const phase = (this.timeSec * 0.75 + mod.row * 0.19 + mod.col * 0.13) % 1;
        const px = phase < 0.5 ? coreCx + (mx - coreCx) * (phase * 2) : mx;
        const py = phase < 0.5 ? coreCy : coreCy + (my - coreCy) * ((phase - 0.5) * 2);
        ctx.fillStyle = def?.accentColor ?? "#00f0ff";
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      const modByKey = /* @__PURE__ */ new Map();
      for (const m of this.currentModules) {
        modByKey.set(`${m.row},${m.col}`, m);
      }
      for (let r = 0; r < this.gridSize; r++) {
        for (let c = 0; c < this.gridSize; c++) {
          const x = startX + c * cellSize;
          const y = startY + r * cellSize;
          const pad = 4;
          const bx = x + pad;
          const by = y + pad;
          const bs = cellSize - pad * 2;
          const mod = modByKey.get(`${r},${c}`);
          const isHover = this.hoverCell?.row === r && this.hoverCell?.col === c || this.cursorCell?.row === r && this.cursorCell?.col === c;
          const isCore = r === 2 && c === 2;
          ctx.save();
          if (mod) {
            const def = COMPONENT_MAP[mod.componentId];
            ctx.fillStyle = isCore ? "rgba(14, 116, 144, 0.35)" : "rgba(15, 39, 66, 0.92)";
            ctx.strokeStyle = isHover ? "#ffffff" : def.accentColor;
            ctx.lineWidth = isHover ? 2.2 : 1.6;
          } else {
            ctx.fillStyle = isHover ? "rgba(0, 240, 255, 0.14)" : "rgba(10, 25, 47, 0.62)";
            ctx.strokeStyle = isHover ? "#00f0ff" : "rgba(56, 189, 248, 0.28)";
            ctx.lineWidth = isHover ? 1.8 : 1;
          }
          ctx.beginPath();
          ctx.roundRect(bx, by, bs, bs, 6);
          ctx.fill();
          ctx.stroke();
          if (!mod) {
            ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + cellSize / 2 - 5, y + cellSize / 2);
            ctx.lineTo(x + cellSize / 2 + 5, y + cellSize / 2);
            ctx.moveTo(x + cellSize / 2, y + cellSize / 2 - 5);
            ctx.lineTo(x + cellSize / 2, y + cellSize / 2 + 5);
            ctx.stroke();
            ctx.font = '500 9px "Space Mono", monospace';
            ctx.fillStyle = "rgba(148, 163, 184, 0.38)";
            ctx.textAlign = "left";
            ctx.fillText(`B${r + 1}${c + 1}`, bx + 4, by + 11);
            if (isHover && this.selectedComponent) {
              ctx.save();
              ctx.globalAlpha = 0.55;
              drawComponentSchematic(
                ctx,
                this.selectedComponent,
                x + cellSize / 2,
                y + cellSize / 2 - 3,
                bs * 0.34,
                this.timeSec
              );
              ctx.restore();
            }
          } else {
            const def = COMPONENT_MAP[mod.componentId];
            drawComponentSchematic(
              ctx,
              mod.componentId,
              x + cellSize / 2,
              y + cellSize / 2 - (cellSize >= 66 ? 6 : 3),
              bs * 0.34,
              this.timeSec
            );
            ctx.font = `700 ${cellSize >= 68 ? 10 : 9}px "Chakra Petch", sans-serif`;
            ctx.fillStyle = "#f8fafc";
            ctx.textAlign = "center";
            ctx.fillText(def.shortName, x + cellSize / 2, by + bs - 4);
            if (this.currentMission && cellSize >= 64) {
              const p = getEffectivePowerW(mod.componentId, this.currentMission);
              ctx.font = '600 9px "Space Mono", monospace';
              ctx.fillStyle = p >= 0 ? "#34d399" : "#94a3b8";
              ctx.textAlign = "right";
              ctx.fillText(`${p >= 0 ? "+" : ""}${p}W`, bx + bs - 3, by + 11);
            }
          }
          ctx.restore();
        }
      }
      for (const rip of this.ripples) {
        const cx = startX + (rip.col + 0.5) * cellSize;
        const cy = startY + (rip.row + 0.5) * cellSize;
        const radius = cellSize * (0.3 + rip.t * 0.65);
        ctx.save();
        ctx.strokeStyle = rip.color;
        ctx.globalAlpha = Math.max(0, 1 - rip.t);
        ctx.lineWidth = 2.5 * (1 - rip.t * 0.5);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.font = '500 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(148, 163, 184, 0.72)";
      ctx.textAlign = "center";
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const hint = isCoarse ? "TAP BAY TO SNAP COMPONENT \u2022 TAP OCCUPIED BAY TO REMOVE" : "CLICK OR DRAG COMPONENT INTO BAY \u2022 RIGHT-CLICK OR CLICK SAME BAY TO REMOVE";
      ctx.fillText(hint, centerX, startY + boardSize + 24);
      ctx.restore();
    }
  };

  // src/render/dryRunCanvas.ts
  var DryRunCanvas = class {
    canvas;
    ctx;
    timeSec = 0;
    mission = null;
    modules = [];
    checks = [];
    activeStage = 0;
    finished = false;
    passed = false;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
    }
    start(mission, modules, checks, passed) {
      this.mission = mission;
      this.modules = modules;
      this.checks = checks;
      this.passed = passed;
      this.activeStage = 0;
      this.finished = false;
      this.timeSec = 0;
    }
    setStage(stage, finished) {
      this.activeStage = stage;
      this.finished = finished;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(rect.width * dpr);
      this.canvas.height = Math.floor(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    update(dt) {
      this.timeSec += dt;
    }
    render() {
      const rect = this.canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0 || !this.mission) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#061120";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(226, 232, 240, 0.7)";
      for (let i = 0; i < 42; i++) {
        const sx = (i * 97.3 + this.timeSec * (8 + i % 4 * 4)) % (w + 10) - 5;
        const sy = i * 53.7 % h;
        const sz = i % 3 === 0 ? 2 : 1.2;
        ctx.fillRect(w - sx, sy, sz, sz);
      }
      const pv = this.mission.planetVisual;
      const planetX = w * 0.74;
      const planetY = h * 0.52;
      const planetR = Math.min(w, h) * 0.34;
      const atmoGrad = ctx.createRadialGradient(planetX, planetY, planetR * 0.85, planetX, planetY, planetR * 1.45);
      atmoGrad.addColorStop(0, pv.atmosphere);
      atmoGrad.addColorStop(1, "rgba(6, 17, 32, 0)");
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(planetX, planetY, planetR * 1.45, 0, Math.PI * 2);
      ctx.fill();
      if (pv.hasRings) {
        ctx.save();
        ctx.strokeStyle = pv.ringColor ?? "rgba(253, 230, 138, 0.5)";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(planetX, planetY, planetR * 1.75, planetR * 0.42, -0.22, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const bodyGrad = ctx.createRadialGradient(
        planetX - planetR * 0.32,
        planetY - planetR * 0.32,
        planetR * 0.12,
        planetX,
        planetY,
        planetR
      );
      bodyGrad.addColorStop(0, pv.primary);
      bodyGrad.addColorStop(1, pv.secondary);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(planetX, planetY, planetR, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(planetX, planetY, planetR, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
      for (let i = -2; i <= 2; i++) {
        ctx.fillRect(planetX - planetR, planetY + i * planetR * 0.34 - 4, planetR * 2, 7);
      }
      ctx.restore();
      if (pv.hasRings) {
        ctx.save();
        ctx.strokeStyle = pv.ringColor ?? "rgba(253, 230, 138, 0.55)";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(planetX, planetY, planetR * 1.75, planetR * 0.42, -0.22, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }
      if (pv.hazardFx === "radiation") {
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${0.35 + 0.2 * Math.sin(this.timeSec * 6)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.ellipse(planetX, planetY, planetR * 1.48, planetR * 1.12, 0.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (pv.hazardFx === "heat") {
        ctx.save();
        ctx.strokeStyle = `rgba(251, 146, 60, ${0.25 + 0.15 * Math.sin(this.timeSec * 5)})`;
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const y = (i + 0.5) * (h / 6);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w * 0.45, y + Math.sin(this.timeSec * 4 + i) * 8);
          ctx.stroke();
        }
        ctx.restore();
      }
      const approach = Math.min(1, this.timeSec / 1.1);
      const ease = 1 - Math.pow(1 - approach, 3);
      const probeX = w * (0.1 + 0.22 * ease);
      const probeY = h * 0.5 + Math.sin(this.timeSec * 2.4) * 7;
      const currentCheck = this.checks[Math.min(this.activeStage, Math.max(0, this.checks.length - 1))];
      const hasFailedSoFar = this.checks.slice(0, this.finished ? this.checks.length : this.activeStage + 1).some((c) => !c.passed);
      if (approach > 0.7 && !hasFailedSoFar) {
        ctx.save();
        const beamAlpha = 0.16 + 0.1 * Math.sin(this.timeSec * 7);
        ctx.fillStyle = `rgba(0, 240, 255, ${beamAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(probeX + 24, probeY);
        ctx.lineTo(planetX - planetR * 0.65, planetY - planetR * 0.5);
        ctx.lineTo(planetX - planetR * 0.65, planetY + planetR * 0.5);
        ctx.closePath();
        ctx.fill();
        const pulse = this.timeSec * 1.1 % 1;
        ctx.strokeStyle = `rgba(0, 240, 255, ${(1 - pulse) * 0.65})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(probeX + 24, probeY, 16 + pulse * (planetX - probeX - planetR * 0.6), -0.35, 0.35);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(probeX, probeY);
      if (hasFailedSoFar && this.finished) {
        ctx.rotate(Math.sin(this.timeSec * 8) * 0.18);
      }
      const tile = 11;
      for (const mod of this.modules) {
        const def = COMPONENT_MAP[mod.componentId];
        const mx = (mod.col - 2) * tile;
        const my = (mod.row - 2) * tile;
        ctx.fillStyle = def?.accentColor ?? "#38bdf8";
        ctx.strokeStyle = "#0a192f";
        ctx.lineWidth = 1;
        ctx.fillRect(mx - tile / 2, my - tile / 2, tile - 1, tile - 1);
        ctx.strokeRect(mx - tile / 2, my - tile / 2, tile - 1, tile - 1);
      }
      if (hasFailedSoFar) {
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 34 + Math.sin(this.timeSec * 12) * 3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (this.finished && this.passed) {
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 36 + Math.sin(this.timeSec * 5) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(0, 240, 255, 0.9)";
      ctx.textAlign = "left";
      ctx.fillText(`SIM TARGET: ${this.mission.targetBody.toUpperCase()} (${this.mission.distanceAU})`, 12, 20);
      if (currentCheck) {
        ctx.fillStyle = this.finished ? this.passed ? "#34d399" : "#fb7185" : "#fbbf24";
        ctx.fillText(
          this.finished ? this.passed ? "STATUS: MISSION SUCCESS" : "STATUS: DRY-RUN FAILED \u2014 REDESIGN NEEDED" : `TESTING: ${currentCheck.label.toUpperCase()}...`,
          12,
          h - 12
        );
      }
      ctx.restore();
    }
  };

  // src/render/holoWireframe.ts
  var HoloWireframeRenderer = class {
    canvas;
    ctx;
    yaw = 0.6;
    pitch = 0.52;
    dragging = false;
    lastX = 0;
    lastY = 0;
    timeSec = 0;
    modules = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        canvas.setPointerCapture?.(e.pointerId);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.yaw += dx * 0.012;
        this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch + dy * 0.01));
      });
      const stopDrag = () => {
        this.dragging = false;
      };
      canvas.addEventListener("pointerup", stopDrag);
      canvas.addEventListener("pointercancel", stopDrag);
    }
    setModules(modules) {
      this.modules = modules;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(rect.width * dpr);
      this.canvas.height = Math.floor(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    update(dt) {
      this.timeSec += dt;
      if (!this.dragging) {
        this.yaw += dt * 0.45;
      }
    }
    addBox(edges, cx, cy, cz, sx, sy, sz, color) {
      const hx = sx / 2;
      const hy = sy / 2;
      const hz = sz / 2;
      const pts = [
        { x: cx - hx, y: cy - hy, z: cz - hz },
        { x: cx + hx, y: cy - hy, z: cz - hz },
        { x: cx + hx, y: cy + hy, z: cz - hz },
        { x: cx - hx, y: cy + hy, z: cz - hz },
        { x: cx - hx, y: cy - hy, z: cz + hz },
        { x: cx + hx, y: cy - hy, z: cz + hz },
        { x: cx + hx, y: cy + hy, z: cz + hz },
        { x: cx - hx, y: cy + hy, z: cz + hz }
      ];
      const pairs = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 4],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7]
      ];
      for (const [i, j] of pairs) {
        edges.push({ a: pts[i], b: pts[j], color });
      }
    }
    buildEdges() {
      const edges = [];
      this.addBox(edges, 0, 0, 0, 4.8, 0.14, 4.8, "rgba(56, 189, 248, 0.25)");
      for (const mod of this.modules) {
        const gx = (mod.col - 2) * 0.95;
        const gz = (mod.row - 2) * 0.95;
        const def = COMPONENT_MAP[mod.componentId];
        const color = def?.accentColor ?? "#38bdf8";
        switch (mod.componentId) {
          case "core":
            this.addBox(edges, gx, 0.38, gz, 0.85, 0.72, 0.85, color);
            this.addBox(edges, gx, 0.38, gz, 0.42, 0.9, 0.42, "#00f0ff");
            break;
          case "solar_array":
            this.addBox(edges, gx, 0.28, gz, 0.88, 0.08, 0.62, color);
            edges.push({
              a: { x: gx - 0.44, y: 0.28, z: gz },
              b: { x: gx + 0.44, y: 0.28, z: gz },
              color
            });
            edges.push({
              a: { x: gx, y: 0.05, z: gz },
              b: { x: gx, y: 0.28, z: gz },
              color
            });
            break;
          case "high_gain_dish":
          case "med_antenna": {
            const rad = mod.componentId === "high_gain_dish" ? 0.56 : 0.34;
            const h = mod.componentId === "high_gain_dish" ? 0.85 : 0.68;
            const segs = 8;
            const rimY = h;
            const base = { x: gx, y: 0.12, z: gz };
            const feed = { x: gx, y: h + 0.35, z: gz };
            for (let i = 0; i < segs; i++) {
              const a1 = i / segs * Math.PI * 2;
              const a2 = (i + 1) / segs * Math.PI * 2;
              const p1 = { x: gx + Math.cos(a1) * rad, y: rimY, z: gz + Math.sin(a1) * rad };
              const p2 = { x: gx + Math.cos(a2) * rad, y: rimY, z: gz + Math.sin(a2) * rad };
              edges.push({ a: p1, b: p2, color });
              edges.push({ a: base, b: p1, color });
              if (i % 2 === 0) edges.push({ a: p1, b: feed, color });
            }
            break;
          }
          case "sunshield":
            this.addBox(edges, gx, 0.55, gz, 0.9, 0.08, 0.9, color);
            this.addBox(edges, gx, 0.38, gz, 0.72, 0.06, 0.72, color);
            break;
          case "rad_vault":
            this.addBox(edges, gx, 0.42, gz, 0.78, 0.78, 0.78, color);
            this.addBox(edges, gx, 0.42, gz, 0.52, 0.52, 0.52, "#ffffff");
            break;
          case "nuclear_drone":
            this.addBox(edges, gx, 0.42, gz, 0.56, 0.34, 0.56, color);
            edges.push(
              { a: { x: gx - 0.48, y: 0.62, z: gz - 0.48 }, b: { x: gx + 0.48, y: 0.62, z: gz + 0.48 }, color },
              { a: { x: gx + 0.48, y: 0.62, z: gz - 0.48 }, b: { x: gx - 0.48, y: 0.62, z: gz + 0.48 }, color }
            );
            break;
          case "magnetometer":
            this.addBox(edges, gx, 0.22, gz, 0.48, 0.32, 0.48, color);
            edges.push({ a: { x: gx, y: 0.35, z: gz }, b: { x: gx, y: 1.25, z: gz }, color });
            this.addBox(edges, gx, 1.28, gz, 0.22, 0.22, 0.22, "#ffffff");
            break;
          default:
            this.addBox(edges, gx, 0.32, gz, 0.68, 0.52, 0.68, color);
            break;
        }
        if (!(mod.row === 2 && mod.col === 2)) {
          edges.push({
            a: { x: 0, y: 0.1, z: 0 },
            b: { x: gx, y: 0.1, z: gz },
            color: "rgba(0, 240, 255, 0.38)"
          });
        }
      }
      return edges;
    }
    project(p, w, h) {
      const cosY = Math.cos(this.yaw);
      const sinY = Math.sin(this.yaw);
      const cosP = Math.cos(this.pitch);
      const sinP = Math.sin(this.pitch);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosP - z1 * sinP;
      const z2 = p.y * sinP + z1 * cosP;
      const camDist = 7.4;
      const scale = Math.min(w, h) * 0.92;
      const inv = scale / Math.max(1.5, camDist + z2);
      return {
        x: w / 2 + x1 * inv,
        y: h * 0.56 - y2 * inv,
        depth: z2
      };
    }
    render() {
      const rect = this.canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.65);
      grad.addColorStop(0, "#0f2b48");
      grad.addColorStop(1, "#071324");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(0, 240, 255, 0.035)";
      const offset = Math.floor(this.timeSec * 24 % 8);
      for (let y = offset; y < h; y += 8) {
        ctx.fillRect(0, y, w, 1);
      }
      ctx.save();
      ctx.strokeStyle = "rgba(0, 240, 255, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.72, Math.min(w, h) * 0.34, Math.min(w, h) * 0.11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const edges = this.buildEdges();
      ctx.save();
      ctx.lineCap = "round";
      for (const e of edges) {
        const p1 = this.project(e.a, w, h);
        const p2 = this.project(e.b, w, h);
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 1.55;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.font = '600 10px "Space Mono", monospace';
      ctx.fillStyle = "rgba(0, 240, 255, 0.8)";
      ctx.textAlign = "left";
      ctx.fillText(`HOLO-CAD 3D // ${this.modules.length} MODULES`, 10, 18);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(148, 163, 184, 0.75)";
      ctx.fillText("DRAG TO ORBIT", w - 10, h - 10);
      ctx.restore();
    }
  };

  // src/main.ts
  var SAVE_KEY = "solar_probe_architect_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentMissionIndex: 0,
    tutorialCompleted: false,
    seenConcepts: [],
    results: {},
    totalScore: 0
  };
  var TUTORIAL_STEPS = [
    {
      title: "Step 1 of 4: Read the Mission Brief",
      body: 'Every world in the Solar System has different challenges! Check the Mission Brief on the right (or the "3. Brief" tab on phones) to see your target planet, its sunlight strength, hazards, and required scientific instruments.',
      tip: 'Tip: Click any Hazard chip or any "i" button to read a plain-language explanation and a real-world NASA mission example!'
    },
    {
      title: "Step 2 of 4: Snap Power & Comms onto the Grid",
      body: "The center bay holds your Core Flight Computer. Pick a Power module (like a Solar Array Wing near the Sun, or an RTG Nuclear Battery in deep space) and a Communications antenna, then click or drag them onto any open blueprint bay.",
      tip: "Tip: To remove a module, right-click it\u2014or simply click/tap an occupied bay with the same part selected."
    },
    {
      title: "Step 3 of 4: Watch Mass & Net Power Budgets",
      body: "Look at the top gauges! Your spacecraft must stay at or below the rocket\u2019s Launch Mass limit (kg) and maintain Net Power of 0 W or higher. Watch the Pre-Flight Checklist turn green as you match every requirement.",
      tip: "Tip: Lighter probes with healthy power margins earn higher scores and 3-Star Hall of Fame badges!"
    },
    {
      title: "Step 4 of 4: Inspect 3D Wireframe & Run Dry-Run",
      body: 'Orbit the live Holographic 3D Wireframe to inspect your build from every angle. When ready, press "RUN DRY-RUN SIMULATION" to test your probe at the target world!',
      tip: "Ready to engineer your first lunar orbiter? Let\u2019s build!"
    }
  ];
  var SolarProbeArchitectApp = class {
    sound = new SoundEngine();
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    missionIdx = 0;
    activeCategory = "power";
    selectedComponent = "solar_array";
    modules = [];
    cursorRow = 2;
    cursorCol = 1;
    tutorialStep = -1;
    paused = false;
    blueprint;
    miniHolo;
    fullHolo;
    dryRunCanvas;
    dryRunActive = false;
    dryRunTimer = 0;
    dryRunChecks = [];
    dryRunPassed = false;
    dryRunSummary = "";
    dryRunStars = 0;
    dryRunScore = 0;
    dryRunRevealed = 0;
    dryRunFinished = false;
    rafId = 0;
    lastTs = 0;
    async boot() {
      await Promise.all([this.loadSave(), this.sound.init(), this.waitForFonts()]);
      const bpCanvas = document.getElementById("blueprint-canvas");
      const miniHoloCanvas = document.getElementById("mini-holo-canvas");
      const fullHoloCanvas = document.getElementById("full-holo-canvas");
      const dryCanvas = document.getElementById("dryrun-canvas");
      this.blueprint = new BlueprintCanvas(bpCanvas, {
        onCellClick: (row, col) => this.handleCellClick(row, col),
        onCellRightClick: (row, col) => this.handleCellRemove(row, col),
        onCellHover: () => {
        }
      });
      this.miniHolo = new HoloWireframeRenderer(miniHoloCanvas);
      this.fullHolo = new HoloWireframeRenderer(fullHoloCanvas);
      this.dryRunCanvas = new DryRunCanvas(dryCanvas);
      this.bindUI();
      this.loadMission(this.save.currentMissionIndex, false);
      this.handleResize();
      window.addEventListener("resize", () => this.handleResize());
      registerAutoSave(() => this.save, { intervalMs: 12e3, key: SAVE_KEY });
      this.registerWindowHandle();
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    async waitForFonts() {
      try {
        await Promise.race([
          document.fonts?.ready ?? Promise.resolve(),
          new Promise((res) => setTimeout(res, 600))
        ]);
      } catch {
      }
    }
    async loadSave() {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        const idx = Number.isFinite(raw.currentMissionIndex) ? Math.max(0, Math.min(MISSIONS.length - 1, Number(raw.currentMissionIndex))) : 0;
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          currentMissionIndex: idx,
          seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
          results: raw.results && typeof raw.results === "object" ? raw.results : {},
          totalScore: Number.isFinite(raw.totalScore) ? Number(raw.totalScore) : 0
        };
      }
    }
    persistSave() {
      void saveState(SAVE_KEY, this.save);
    }
    get mission() {
      return MISSIONS[this.missionIdx] ?? MISSIONS[0];
    }
    resetGridToCore() {
      this.modules = [{ row: 2, col: 2, componentId: "core", placedAt: performance.now() }];
    }
    loadMission(index, showConceptPopups = true) {
      this.missionIdx = Math.max(0, Math.min(MISSIONS.length - 1, index));
      this.save.currentMissionIndex = this.missionIdx;
      this.resetGridToCore();
      this.syncAllViews();
      if (showConceptPopups && this.screen === "playing") {
        this.checkAndShowNewConcepts();
      }
    }
    checkAndShowNewConcepts() {
      const unseen = this.mission.introducesConcepts.filter(
        (cid) => !this.save.seenConcepts.includes(cid) && CONCEPT_POPUPS[cid]
      );
      if (unseen.length === 0) return;
      const conceptId = unseen[0];
      this.save.seenConcepts.push(conceptId);
      this.persistSave();
      const c = CONCEPT_POPUPS[conceptId];
      this.openInfoModal(
        c.title,
        `
        <div style="font-size:13px;color:${c.accentColor};font-weight:700;letter-spacing:0.4px;">${c.subtitle}</div>
        <p class="brief-text" style="font-size:14px;">${c.body}</p>
        <div class="edu-callout">
          <strong>Real-World Aerospace Connection</strong>
          ${c.realWorldExample}
        </div>
      `,
        `<button class="btn-primary" id="concept-ok-btn">Got It! Let\u2019s Design</button>`,
        () => {
          document.getElementById("concept-ok-btn")?.addEventListener("click", () => {
            this.sound.playClick();
            this.closeInfoModal();
          });
        }
      );
    }
    handleCellClick(row, col) {
      if (this.screen !== "playing") return;
      if (row === 2 && col === 2) {
        this.sound.playClick();
        this.showComponentInfoModal("core");
        return;
      }
      const existingIdx = this.modules.findIndex((m) => m.row === row && m.col === col);
      if (existingIdx >= 0) {
        const existing = this.modules[existingIdx];
        if (existing.componentId === this.selectedComponent) {
          this.modules.splice(existingIdx, 1);
          this.sound.playRemove();
          this.blueprint.triggerRipple(row, col, "#94a3b8");
        } else {
          this.modules[existingIdx] = {
            row,
            col,
            componentId: this.selectedComponent,
            placedAt: performance.now()
          };
          this.sound.playSnap();
          this.blueprint.triggerRipple(row, col, COMPONENT_MAP[this.selectedComponent].accentColor);
        }
      } else {
        this.modules.push({
          row,
          col,
          componentId: this.selectedComponent,
          placedAt: performance.now()
        });
        this.sound.playSnap();
        this.blueprint.triggerRipple(row, col, COMPONENT_MAP[this.selectedComponent].accentColor);
      }
      navigator.vibrate?.(12);
      this.syncAllViews();
    }
    handleCellRemove(row, col) {
      if (this.screen !== "playing") return;
      if (row === 2 && col === 2) return;
      const idx = this.modules.findIndex((m) => m.row === row && m.col === col);
      if (idx >= 0) {
        this.modules.splice(idx, 1);
        this.sound.playRemove();
        this.blueprint.triggerRipple(row, col, "#f43f5e");
        this.syncAllViews();
      }
    }
    bindUI() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.startFromTitle();
      });
      const catTabs = document.getElementById("cat-tabs");
      catTabs?.addEventListener("click", (e) => {
        const btn = e.target.closest(".cat-tab");
        if (!btn || !btn.dataset.cat) return;
        this.sound.playClick();
        this.activeCategory = btn.dataset.cat;
        const firstInCat = COMPONENTS.find((c) => c.category === this.activeCategory);
        if (firstInCat) this.selectedComponent = firstInCat.id;
        this.renderPalette();
        this.blueprint.setState(this.modules, this.mission, this.selectedComponent);
      });
      document.getElementById("mobile-tabs")?.addEventListener("click", (e) => {
        const btn = e.target.closest(".mobile-tab-btn");
        if (!btn || !btn.dataset.tab) return;
        this.sound.playClick();
        const ws = document.getElementById("workspace");
        if (ws) ws.dataset.mobileTab = btn.dataset.tab;
        document.querySelectorAll(".mobile-tab-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        this.handleResize();
      });
      document.getElementById("btn-clear")?.addEventListener("click", () => {
        this.sound.playRemove();
        this.resetGridToCore();
        this.syncAllViews();
      });
      const openHolo = () => {
        this.sound.playRadarPing();
        document.getElementById("holo-modal")?.classList.remove("hidden");
        const t = computeTelemetry(this.modules, this.mission);
        const line = document.getElementById("holo-stats-line");
        if (line) {
          line.textContent = `Assembled Probe: ${t.moduleCount} modules \u2022 Launch Mass: ${t.totalMassKg}/${t.maxMassKg} kg \u2022 Net Power: ${t.netPowerW >= 0 ? "+" : ""}${t.netPowerW} W. Drag anywhere on the hologram to orbit.`;
        }
        requestAnimationFrame(() => this.fullHolo.resize());
      };
      document.getElementById("btn-holo-modal")?.addEventListener("click", openHolo);
      document.getElementById("holo-modal-close")?.addEventListener("click", () => {
        this.sound.playClick();
        document.getElementById("holo-modal")?.classList.add("hidden");
      });
      document.getElementById("holo-modal-ok")?.addEventListener("click", () => {
        this.sound.playClick();
        document.getElementById("holo-modal")?.classList.add("hidden");
      });
      document.getElementById("btn-launch")?.addEventListener("click", () => {
        this.startDryRun();
      });
      document.getElementById("dryrun-modal-close")?.addEventListener("click", () => this.closeDryRun());
      document.getElementById("dryrun-edit-btn")?.addEventListener("click", () => this.closeDryRun());
      document.getElementById("dryrun-next-btn")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeDryRun();
        if (this.missionIdx + 1 < MISSIONS.length) {
          this.loadMission(this.missionIdx + 1, true);
        } else {
          this.openMissionsModal();
        }
      });
      document.getElementById("btn-missions")?.addEventListener("click", () => {
        this.sound.playClick();
        this.openMissionsModal();
      });
      document.getElementById("missions-modal-close")?.addEventListener("click", () => {
        this.sound.playClick();
        document.getElementById("missions-modal")?.classList.add("hidden");
      });
      document.getElementById("missions-modal-ok")?.addEventListener("click", () => {
        this.sound.playClick();
        document.getElementById("missions-modal")?.classList.add("hidden");
      });
      document.getElementById("btn-real-mission")?.addEventListener("click", () => {
        this.sound.playClick();
        this.openInfoModal(
          `Real-World Mission: ${this.mission.realMissionName}`,
          `
          <p class="brief-text" style="font-size:14px;">${this.mission.realMissionSummary}</p>
          <div class="edu-callout">
            <strong>Target World: ${this.mission.targetBody} (${this.mission.distanceAU})</strong>
            Sunlight intensity here is <b>${Math.round(this.mission.solarFactor * 100)}%</b> of Earth\u2019s sunlight.
            Launch mass budget: <b>${this.mission.maxMassKg} kg</b>.
          </div>
        `,
          `<button class="btn-primary" id="rm-ok">Back to Blueprint</button>`,
          () => {
            document.getElementById("rm-ok")?.addEventListener("click", () => {
              this.sound.playClick();
              this.closeInfoModal();
            });
          }
        );
      });
      document.getElementById("btn-help")?.addEventListener("click", () => {
        this.sound.playClick();
        this.openTutorialStep(0);
      });
      document.getElementById("info-modal-close")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeInfoModal();
      });
      const muteBtn = document.getElementById("btn-mute");
      const syncMuteIcon = () => {
        if (muteBtn) muteBtn.textContent = this.sound.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      };
      syncMuteIcon();
      muteBtn?.addEventListener("click", () => {
        this.sound.toggleMute();
        syncMuteIcon();
      });
      document.getElementById("tut-coach-skip")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeTutorialCoach();
      });
      document.getElementById("tut-coach-next")?.addEventListener("click", () => {
        this.sound.playClick();
        if (this.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
          this.closeTutorialCoach();
        } else {
          this.openTutorialStep(this.tutorialStep + 1);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.closeInfoModal();
          this.closeDryRun();
          this.closeTutorialCoach();
          document.getElementById("holo-modal")?.classList.add("hidden");
          document.getElementById("missions-modal")?.classList.add("hidden");
          return;
        }
        if ((e.key === "Enter" || e.key === " ") && this.screen === "title") {
          e.preventDefault();
          this.startFromTitle();
          return;
        }
        if (this.screen !== "playing" || this.dryRunActive) return;
        const k = e.key.toLowerCase();
        if (k === "arrowup" || k === "w") {
          e.preventDefault();
          this.cursorRow = (this.cursorRow + 4) % 5;
          this.syncAllViews();
        } else if (k === "arrowdown" || k === "s") {
          e.preventDefault();
          this.cursorRow = (this.cursorRow + 1) % 5;
          this.syncAllViews();
        } else if (k === "arrowleft" || k === "a") {
          e.preventDefault();
          this.cursorCol = (this.cursorCol + 4) % 5;
          this.syncAllViews();
        } else if (k === "arrowright" || k === "d") {
          e.preventDefault();
          this.cursorCol = (this.cursorCol + 1) % 5;
          this.syncAllViews();
        } else if (k === " " || k === "enter") {
          if (document.activeElement?.tagName === "BUTTON") return;
          e.preventDefault();
          this.handleCellClick(this.cursorRow, this.cursorCol);
        } else if (k === "1" || k === "2" || k === "3" || k === "4") {
          const cats = ["power", "protection", "comms", "science"];
          this.activeCategory = cats[Number(k) - 1];
          const first = COMPONENTS.find((c) => c.category === this.activeCategory);
          if (first) this.selectedComponent = first.id;
          this.sound.playClick();
          this.syncAllViews();
        }
      });
    }
    startFromTitle() {
      this.sound.unlockAndStartBgm();
      this.sound.playLaunch();
      this.screen = "playing";
      document.body.classList.remove("on-title");
      document.getElementById("title-overlay")?.classList.add("hidden");
      this.handleResize();
      this.syncAllViews();
      if (!this.save.tutorialCompleted) {
        this.openTutorialStep(0);
      } else {
        this.checkAndShowNewConcepts();
      }
    }
    openTutorialStep(stepIndex) {
      const step = TUTORIAL_STEPS[stepIndex];
      if (!step) return;
      this.tutorialStep = stepIndex;
      const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
      const coach = document.getElementById("tutorial-coach");
      const titleEl = document.getElementById("tut-coach-title");
      const bodyEl = document.getElementById("tut-coach-body");
      const nextBtn = document.getElementById("tut-coach-next");
      if (titleEl) titleEl.textContent = step.title;
      if (bodyEl) bodyEl.textContent = step.body;
      if (nextBtn) nextBtn.textContent = isLast ? "Got It! \u2713" : "Next \u25B6";
      coach?.classList.remove("hidden");
    }
    closeTutorialCoach() {
      this.tutorialStep = -1;
      this.save.tutorialCompleted = true;
      this.persistSave();
      document.getElementById("tutorial-coach")?.classList.add("hidden");
      this.checkAndShowNewConcepts();
    }
    showComponentInfoModal(id) {
      const def = COMPONENT_MAP[id];
      const effP = getEffectivePowerW(id, this.mission);
      this.openInfoModal(
        def.name,
        `
        <div style="display:flex;gap:10px;flex-wrap:wrap;font-family:'Space Mono',monospace;font-size:12px;">
          <span class="mission-badge">MASS: ${def.massKg} kg</span>
          <span class="mission-badge" style="border-color:${effP >= 0 ? "#34d399" : "#38bdf8"};color:${effP >= 0 ? "#34d399" : "#38bdf8"};">
            POWER HERE: ${effP >= 0 ? "+" : ""}${effP} W
          </span>
        </div>
        <p class="brief-text" style="font-size:14px;"><strong>What it does:</strong> ${def.kidSummary}</p>
        <p class="brief-text" style="font-size:13.5px;color:#cbd5e1;"><strong>How it works:</strong> ${def.howItWorks}</p>
        <div class="edu-callout">
          <strong>Real-World Mission: ${def.realWorldMission}</strong>
          ${def.realWorldFact}
        </div>
      `,
        `<button class="btn-primary" id="comp-info-ok">Close</button>`,
        () => {
          document.getElementById("comp-info-ok")?.addEventListener("click", () => {
            this.sound.playClick();
            this.closeInfoModal();
          });
        }
      );
    }
    showHazardInfoModal(hazardId) {
      const h = HAZARDS[hazardId];
      this.openInfoModal(
        `Hazard: ${h.name}`,
        `
        <p class="brief-text" style="font-size:14px;">${h.kidSummary}</p>
        <div class="edu-callout" style="border-left-color:#34d399;">
          <strong style="color:#34d399;">Engineering Solution</strong>
          ${h.solutionHint}
        </div>
        <div class="edu-callout">
          <strong>Real-World Space Fact</strong>
          ${h.realWorldNote}
        </div>
      `,
        `<button class="btn-primary" id="haz-info-ok">Got It</button>`,
        () => {
          document.getElementById("haz-info-ok")?.addEventListener("click", () => {
            this.sound.playClick();
            this.closeInfoModal();
          });
        }
      );
    }
    openInfoModal(title, bodyHtml, footHtml, onMount) {
      const modal = document.getElementById("info-modal");
      const titleEl = document.getElementById("info-modal-title");
      const bodyEl = document.getElementById("info-modal-body");
      const footEl = document.getElementById("info-modal-foot");
      if (!modal || !titleEl || !bodyEl || !footEl) return;
      titleEl.textContent = title;
      bodyEl.innerHTML = bodyHtml;
      footEl.innerHTML = footHtml;
      modal.classList.remove("hidden");
      onMount?.();
    }
    closeInfoModal() {
      document.getElementById("info-modal")?.classList.add("hidden");
    }
    openMissionsModal() {
      const modal = document.getElementById("missions-modal");
      const grid = document.getElementById("mission-grid");
      const banner = document.getElementById("hof-rank-banner");
      if (!modal || !grid || !banner) return;
      const completedCount = Object.values(this.save.results).filter((r) => r.completed).length;
      const totalStars = Object.values(this.save.results).reduce((s, r) => s + (r.stars || 0), 0);
      let rank = "Junior Systems Apprentice";
      if (completedCount >= 10) rank = "Grand Flagship Probe Architect";
      else if (completedCount >= 7) rank = "Deep Space Chief Engineer";
      else if (completedCount >= 4) rank = "Planetary Systems Architect";
      else if (completedCount >= 1) rank = "Orbital Flight Engineer";
      banner.innerHTML = `
      <strong>Architect Rank: ${rank}</strong>
      Completed: <b>${completedCount}/10</b> Missions \u2022 Stars Earned: <b>${totalStars}/30 \u2605</b> \u2022 Hall of Fame Score: <b>${this.save.totalScore}</b>
    `;
      grid.innerHTML = "";
      for (let i = 0; i < MISSIONS.length; i++) {
        const m = MISSIONS[i];
        const rec = this.save.results[m.id];
        const tile = document.createElement("button");
        tile.className = `mission-tile${i === this.missionIdx ? " active" : ""}${rec?.completed ? " done" : ""}`;
        const starsStr = rec?.completed ? "\u2605".repeat(rec.stars) + "\u2606".repeat(3 - rec.stars) : "\u2606\u2606\u2606";
        tile.innerHTML = `
        <div class="mission-tile-head">
          <span>MISSION ${String(m.index).padStart(2, "0")} \u2022 ${m.distanceAU}</span>
          <span class="stars-row">${starsStr}</span>
        </div>
        <div class="mission-tile-title">${m.title}</div>
        <div class="mission-tile-sub">${m.targetBody} \u2022 Cap: ${m.maxMassKg} kg \u2022 Sun: ${Math.round(m.solarFactor * 100)}%</div>
      `;
        tile.addEventListener("click", () => {
          this.sound.playClick();
          modal.classList.add("hidden");
          this.loadMission(i, true);
        });
        grid.appendChild(tile);
      }
      modal.classList.remove("hidden");
    }
    startDryRun() {
      this.sound.unlockAndStartBgm();
      this.sound.playLaunch();
      const evalRes = buildDryRunChecks(this.modules, this.mission);
      this.dryRunChecks = evalRes.checks;
      this.dryRunPassed = evalRes.passed;
      this.dryRunSummary = evalRes.summaryMessage;
      this.dryRunStars = evalRes.stars;
      this.dryRunScore = evalRes.score;
      this.dryRunTimer = 0;
      this.dryRunRevealed = 0;
      this.dryRunFinished = false;
      this.dryRunActive = true;
      const modal = document.getElementById("dryrun-modal");
      const title = document.getElementById("dryrun-modal-title");
      const summaryEl = document.getElementById("dryrun-summary");
      const checksEl = document.getElementById("dryrun-checks");
      const nextBtn = document.getElementById("dryrun-next-btn");
      if (title) title.textContent = `Dry-Run: ${this.mission.title} (${this.mission.targetBody})`;
      if (summaryEl) summaryEl.classList.add("hidden");
      if (nextBtn) nextBtn.classList.add("hidden");
      if (checksEl) checksEl.innerHTML = "";
      modal?.classList.remove("hidden");
      this.dryRunCanvas.start(this.mission, this.modules, this.dryRunChecks, this.dryRunPassed);
      requestAnimationFrame(() => this.dryRunCanvas.resize());
    }
    closeDryRun() {
      this.dryRunActive = false;
      document.getElementById("dryrun-modal")?.classList.add("hidden");
    }
    updateDryRun(dt) {
      if (!this.dryRunActive) return;
      this.dryRunCanvas.update(dt);
      this.dryRunTimer += dt;
      const stepInterval = 0.55;
      const targetReveal = Math.min(this.dryRunChecks.length, Math.floor(this.dryRunTimer / stepInterval) + 1);
      if (targetReveal > this.dryRunRevealed) {
        const checksEl = document.getElementById("dryrun-checks");
        while (this.dryRunRevealed < targetReveal) {
          const chk = this.dryRunChecks[this.dryRunRevealed];
          this.dryRunRevealed++;
          if (chk.passed) this.sound.playStagePass();
          else this.sound.playStageFail();
          if (checksEl) {
            const div = document.createElement("div");
            div.className = `dryrun-item ${chk.passed ? "pass" : "fail"}`;
            div.innerHTML = `
            <div class="dryrun-item-title">
              <span>${chk.label}</span>
              <span>${chk.passed ? "PASS \u2713" : "FAIL \u2715"}</span>
            </div>
            <div style="font-size:12px;color:#cbd5e1;">${chk.detail}</div>
          `;
            checksEl.appendChild(div);
          }
        }
        this.dryRunCanvas.setStage(this.dryRunRevealed - 1, false);
      }
      if (!this.dryRunFinished && this.dryRunRevealed >= this.dryRunChecks.length && this.dryRunTimer >= this.dryRunChecks.length * stepInterval + 0.35) {
        this.dryRunFinished = true;
        this.dryRunCanvas.setStage(this.dryRunChecks.length - 1, true);
        const summaryEl = document.getElementById("dryrun-summary");
        const nextBtn = document.getElementById("dryrun-next-btn");
        if (summaryEl) {
          summaryEl.className = `dryrun-summary ${this.dryRunPassed ? "pass" : "fail"}`;
          summaryEl.textContent = this.dryRunSummary;
          summaryEl.classList.remove("hidden");
        }
        if (this.dryRunPassed) {
          this.sound.playSuccess();
          const telemetry = computeTelemetry(this.modules, this.mission);
          const prev = this.save.results[this.mission.id];
          this.save.results[this.mission.id] = {
            completed: true,
            bestScore: Math.max(prev?.bestScore ?? 0, this.dryRunScore),
            stars: Math.max(prev?.stars ?? 0, this.dryRunStars),
            bestMassKg: prev ? Math.min(prev.bestMassKg, telemetry.totalMassKg) : telemetry.totalMassKg
          };
          this.save.totalScore = Object.values(this.save.results).reduce((s, r) => s + r.bestScore, 0);
          this.persistSave();
          this.syncWindowState();
          if (nextBtn) {
            nextBtn.textContent = this.missionIdx + 1 < MISSIONS.length ? "Next Mission \u25B6" : "View Hall of Fame \u2605";
            nextBtn.classList.remove("hidden");
          }
        } else {
          this.sound.playError();
        }
      }
    }
    renderPalette() {
      const list = document.getElementById("palette-list");
      const tipEl = document.getElementById("selected-tip");
      if (!list) return;
      document.querySelectorAll(".cat-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.cat === this.activeCategory);
      });
      list.innerHTML = "";
      const filtered = COMPONENTS.filter((c) => c.category === this.activeCategory);
      for (const comp of filtered) {
        const effP = getEffectivePowerW(comp.id, this.mission);
        const card = document.createElement("div");
        card.className = `comp-card${this.selectedComponent === comp.id ? " selected" : ""}`;
        card.draggable = true;
        const powerClass = comp.powerW > 0 ? effP < 35 ? "stat-warn" : "stat-pos" : "stat-neg";
        card.innerHTML = `
        <canvas class="comp-icon-canvas" width="44" height="44"></canvas>
        <div class="comp-meta">
          <div class="comp-name">${comp.name}</div>
          <div class="comp-stats">
            <span>${comp.massKg} kg</span>
            <span class="${powerClass}">${effP >= 0 ? "+" : ""}${effP} W</span>
          </div>
        </div>
        <button class="info-pill" title="Learn how ${comp.name} works">i</button>
      `;
        const miniCanvas = card.querySelector("canvas");
        if (miniCanvas) {
          const ctx = miniCanvas.getContext("2d");
          if (ctx) {
            drawComponentSchematic(ctx, comp.id, 22, 22, 16, 0);
          }
        }
        card.addEventListener("click", (e) => {
          if (e.target.closest(".info-pill")) return;
          this.sound.playClick();
          this.selectedComponent = comp.id;
          this.renderPalette();
          this.blueprint.setState(this.modules, this.mission, this.selectedComponent);
        });
        card.addEventListener("dragstart", () => {
          this.selectedComponent = comp.id;
          this.blueprint.setState(this.modules, this.mission, this.selectedComponent);
        });
        card.querySelector(".info-pill")?.addEventListener("click", (e) => {
          e.stopPropagation();
          this.sound.playClick();
          this.showComponentInfoModal(comp.id);
        });
        list.appendChild(card);
      }
      const sel = COMPONENT_MAP[this.selectedComponent];
      if (tipEl && sel) {
        tipEl.innerHTML = `<strong>${sel.name}:</strong> ${sel.kidSummary}`;
      }
    }
    renderMissionPanel() {
      const m = this.mission;
      const t = computeTelemetry(this.modules, m);
      const setTxt = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
      };
      setTxt("hdr-mission-num", `MISSION ${String(m.index).padStart(2, "0")}/10`);
      setTxt("hdr-mission-title", m.title);
      setTxt("solar-eff-badge", `SUN ${Math.round(m.solarFactor * 100)}%`);
      setTxt("brief-target", `TARGET: ${m.targetBody.toUpperCase()}`);
      setTxt("brief-dist", m.distanceAU);
      setTxt("brief-summary", m.briefSummary);
      setTxt("brief-tip", `Tip: ${m.engineeringTip}`);
      setTxt("hdr-mass-text", `${t.totalMassKg} / ${t.maxMassKg} kg`);
      const massBar = document.getElementById("hdr-mass-bar");
      if (massBar) {
        const pct = Math.min(100, t.totalMassKg / t.maxMassKg * 100);
        massBar.style.width = `${pct}%`;
        massBar.className = `meter-fill${!t.massOk ? " danger" : pct > 85 ? " warn" : ""}`;
      }
      setTxt("hdr-power-text", `${t.netPowerW >= 0 ? "+" : ""}${t.netPowerW} W`);
      const powerBar = document.getElementById("hdr-power-bar");
      if (powerBar) {
        const ratio = t.powerConsumedW > 0 ? Math.min(100, t.powerGeneratedW / t.powerConsumedW * 100) : 100;
        powerBar.style.width = `${ratio}%`;
        powerBar.className = `meter-fill${!t.powerOk ? " danger" : t.netPowerW < 25 ? " warn" : ""}`;
      }
      const chips = document.getElementById("hazard-chips");
      if (chips) {
        chips.innerHTML = "";
        if (m.hazards.length === 0) {
          chips.innerHTML = `<span class="hazard-chip mitigated">\u2713 Mild Space Environment</span>`;
        } else {
          for (const hId of m.hazards) {
            const h = HAZARDS[hId];
            const mitigated = hId === "dim_sunlight" ? t.powerOk : !t.unmitigatedHazards.includes(hId);
            const btn = document.createElement("button");
            btn.className = `hazard-chip${mitigated ? " mitigated" : ""}`;
            btn.innerHTML = `<span>${h.icon} ${h.name}</span><span>${mitigated ? "\u2713" : "?"}</span>`;
            btn.addEventListener("click", () => {
              this.sound.playClick();
              this.showHazardInfoModal(hId);
            });
            chips.appendChild(btn);
          }
        }
      }
      const checklist = document.getElementById("preflight-checklist");
      if (checklist) {
        checklist.innerHTML = "";
        const addRow = (label, ok, statusText) => {
          const row = document.createElement("div");
          row.className = `check-row ${ok ? "ok" : "fail"}`;
          row.innerHTML = `<span>${label}</span><span class="check-status">${statusText}</span>`;
          checklist.appendChild(row);
        };
        addRow(`Mass \u2264 ${m.maxMassKg} kg`, t.massOk, t.massOk ? "OK" : "OVER");
        addRow("Net Power \u2265 0 W", t.powerOk, t.powerOk ? "OK" : "LOW");
        addRow(
          m.requiredCommsTier === 2 ? "High-Gain Dish (Deep Space)" : "Radio Comms Antenna",
          t.commsOk,
          t.commsOk ? "OK" : "NEED"
        );
        for (const reqId of m.requiredComponents) {
          if (reqId === "high_gain_dish") continue;
          const def = COMPONENT_MAP[reqId];
          const has = !t.missingRequired.includes(reqId);
          addRow(def.name, has, has ? "OK" : "NEED");
        }
      }
      const launchBtn = document.getElementById("btn-launch");
      if (launchBtn) {
        launchBtn.classList.toggle("ready", t.readyForLaunch);
      }
    }
    syncAllViews() {
      this.blueprint.setState(
        this.modules,
        this.mission,
        this.selectedComponent,
        this.screen === "playing" ? { row: this.cursorRow, col: this.cursorCol } : null
      );
      this.miniHolo.setModules(this.modules);
      this.fullHolo.setModules(this.modules);
      this.renderPalette();
      this.renderMissionPanel();
      this.syncWindowState();
    }
    handleResize() {
      this.blueprint.resize();
      this.miniHolo.resize();
      if (!document.getElementById("holo-modal")?.classList.contains("hidden")) {
        this.fullHolo.resize();
      }
      if (this.dryRunActive) {
        this.dryRunCanvas.resize();
      }
    }
    step(dt) {
      if (this.paused) return;
      this.blueprint.update(dt);
      this.miniHolo.update(dt);
      if (!document.getElementById("holo-modal")?.classList.contains("hidden")) {
        this.fullHolo.update(dt);
      }
      if (this.dryRunActive) {
        this.updateDryRun(dt);
      }
    }
    renderAll() {
      this.blueprint.render();
      this.miniHolo.render();
      if (!document.getElementById("holo-modal")?.classList.contains("hidden")) {
        this.fullHolo.render();
      }
      if (this.dryRunActive) {
        this.dryRunCanvas.render();
      }
    }
    loop(ts) {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      this.step(dt);
      this.renderAll();
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    syncWindowState() {
      const t = computeTelemetry(this.modules, this.mission);
      if (!window.game) return;
      window.game.state = {
        screen: this.screen,
        score: this.save.totalScore,
        lives: 3,
        missionIndex: this.missionIdx + 1,
        missionId: this.mission.id,
        moduleCount: t.moduleCount,
        totalMassKg: t.totalMassKg,
        netPowerW: t.netPowerW,
        readyForLaunch: t.readyForLaunch,
        player: { x: this.cursorCol, y: this.cursorRow }
      };
    }
    registerWindowHandle() {
      const t = computeTelemetry(this.modules, this.mission);
      window.game = {
        state: {
          screen: this.screen,
          score: this.save.totalScore,
          lives: 3,
          missionIndex: this.missionIdx + 1,
          missionId: this.mission.id,
          moduleCount: t.moduleCount,
          totalMassKg: t.totalMassKg,
          netPowerW: t.netPowerW,
          readyForLaunch: t.readyForLaunch,
          player: { x: 2, y: 2 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.renderAll();
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startMission: (index) => {
          this.loadMission(index, false);
        },
        placeComponent: (row, col, id) => {
          if (row === 2 && col === 2) return false;
          this.selectedComponent = id;
          this.handleCellClick(row, col);
          return true;
        },
        runDryRun: () => {
          this.startDryRun();
        }
      };
    }
  };
  var app = new SolarProbeArchitectApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZEVuZ2luZS50cyIsICIuLi9zcmMvZGF0YS9jb21wb25lbnRzLnRzIiwgIi4uL3NyYy9kYXRhL21pc3Npb25zLnRzIiwgIi4uL3NyYy9zaW0vdGVsZW1ldHJ5LnRzIiwgIi4uL3NyYy9yZW5kZXIvY29tcG9uZW50SWNvbnMudHMiLCAiLi4vc3JjL3JlbmRlci9ibHVlcHJpbnRDYW52YXMudHMiLCAiLi4vc3JjL3JlbmRlci9kcnlSdW5DYW52YXMudHMiLCAiLi4vc3JjL3JlbmRlci9ob2xvV2lyZWZyYW1lLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc29sYXJfcHJvYmVfYXJjaGl0ZWN0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYmx1ZXByaW50Lm1wMycsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEJHTSBmaWxlIG9wdGlvbmFsIGZhbGxiYWNrXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3ludGhUb25lKFxuICAgIGZyZXFTdGFydDogbnVtYmVyLFxuICAgIGZyZXFFbmQ6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlID0gJ3NpbmUnLFxuICAgIGdhaW5QZWFrID0gMC4yMixcbiAgICBkZWxheSA9IDAsXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0KSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWUgKyBkZWxheTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXFTdGFydCwgbm93KTtcbiAgICBpZiAoZnJlcUVuZCAhPT0gZnJlcVN0YXJ0KSB7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoMjAsIGZyZXFFbmQpLCBub3cgKyBkdXJhdGlvbik7XG4gICAgfVxuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoZ2FpblBlYWssIG5vdyArIDAuMDEyKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnN5bnRoVG9uZSg2ODAsIDkyMCwgMC4wNTUsICd0cmlhbmdsZScsIDAuMTYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbmFwKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDMyMCwgNjQwLCAwLjA3NSwgJ3RyaWFuZ2xlJywgMC4yMiwgMCk7XG4gICAgdGhpcy5zeW50aFRvbmUoOTYwLCAxMjgwLCAwLjA5LCAnc2luZScsIDAuMTgsIDAuMDQ1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UmVtb3ZlKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDUyMCwgMjQwLCAwLjA5NSwgJ3RyaWFuZ2xlJywgMC4xOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVycm9yKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDIyMCwgMTUwLCAwLjE0LCAnc2F3dG9vdGgnLCAwLjE0LCAwKTtcbiAgICB0aGlzLnN5bnRoVG9uZSgxODAsIDEyMCwgMC4xOCwgJ3Nhd3Rvb3RoJywgMC4xNCwgMC4xMSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJhZGFyUGluZygpOiB2b2lkIHtcbiAgICB0aGlzLnN5bnRoVG9uZSgxMTIwLCAxMTIwLCAwLjE2LCAnc2luZScsIDAuMTUpO1xuICAgIHRoaXMuc3ludGhUb25lKDE2ODAsIDE2ODAsIDAuMTIsICdzaW5lJywgMC4wOSwgMC4wNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN0YWdlUGFzcygpOiB2b2lkIHtcbiAgICB0aGlzLnN5bnRoVG9uZSg1MjMuMjUsIDUyMy4yNSwgMC4wOSwgJ3RyaWFuZ2xlJywgMC4xNiwgMCk7XG4gICAgdGhpcy5zeW50aFRvbmUoNzgzLjk5LCA3ODMuOTksIDAuMTQsICdzaW5lJywgMC4xOCwgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgcGxheVN0YWdlRmFpbCgpOiB2b2lkIHtcbiAgICB0aGlzLnN5bnRoVG9uZSgyNjAsIDE5NSwgMC4yLCAnc2F3dG9vdGgnLCAwLjE1LCAwKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TGF1bmNoKCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGhUb25lKDExMCwgNDQwLCAwLjQ1LCAnc2F3dG9vdGgnLCAwLjE0LCAwKTtcbiAgICB0aGlzLnN5bnRoVG9uZSgyMjAsIDg4MCwgMC40LCAndHJpYW5nbGUnLCAwLjE0LCAwLjA4KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3VjY2VzcygpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKG4sIGlkeCkgPT4ge1xuICAgICAgdGhpcy5zeW50aFRvbmUobiwgbiwgMC4yOCwgJ3RyaWFuZ2xlJywgMC4yLCBpZHggKiAwLjA5KTtcbiAgICAgIHRoaXMuc3ludGhUb25lKG4gKiAyLCBuICogMiwgMC4yMiwgJ3NpbmUnLCAwLjA4LCBpZHggKiAwLjA5KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENvbXBvbmVudElkLCBIYXphcmREZWYsIEhhemFyZElkLCBQcm9iZUNvbXBvbmVudERlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPUkVfQ09NUE9ORU5UOiBQcm9iZUNvbXBvbmVudERlZiA9IHtcbiAgaWQ6ICdjb3JlJyxcbiAgbmFtZTogJ0NvcmUgRmxpZ2h0IENvbXB1dGVyJyxcbiAgc2hvcnROYW1lOiAnQ09SRScsXG4gIGNhdGVnb3J5OiAnY29yZScsXG4gIG1hc3NLZzogODAsXG4gIHBvd2VyVzogLTMwLFxuICBhY2NlbnRDb2xvcjogJyMzOGJkZjgnLFxuICBiYWRnZVRleHQ6ICdCVVMnLFxuICBraWRTdW1tYXJ5OiAnVGhlIHNwYWNlY3JhZnQgYnJhaW4hIEl0IHJ1bnMgbmF2aWdhdGlvbiwgc3RvcmVzIGRhdGEsIGFuZCBjb25uZWN0cyBldmVyeSBiYXkuJyxcbiAgaG93SXRXb3JrczpcbiAgICAnRXZlcnkgcm9ib3RpYyBwcm9iZSBzdGFydHMgd2l0aCBhIGNlbnRyYWwgYnVzIGNvbnRhaW5pbmcgaXRzIGZsaWdodCBjb21wdXRlciwgc3RhciB0cmFja2VycywgYW5kIHJlYWN0aW9uIHdoZWVscyBzbyBpdCBrbm93cyB3aGljaCB3YXkgaXQgaXMgcG9pbnRpbmcgaW4gc3BhY2UuJyxcbiAgcmVhbFdvcmxkTWlzc2lvbjogJ0FsbCBEZWVwLVNwYWNlIFByb2JlcycsXG4gIHJlYWxXb3JsZEZhY3Q6XG4gICAgJ1NwYWNlY3JhZnQgY29tcHV0ZXJzIHVzZSByYWRpYXRpb24taGFyZGVuZWQgY2hpcHMgdGhhdCBhcmUgc2xvd2VyIHRoYW4gYSBzbWFydHBob25lLCBidXQgdG91Z2ggZW5vdWdoIHRvIHN1cnZpdmUgY29zbWljIHJheXMgZm9yIGRlY2FkZXMuJyxcbn07XG5cbmV4cG9ydCBjb25zdCBDT01QT05FTlRTOiBQcm9iZUNvbXBvbmVudERlZltdID0gW1xuICAvLyBQT1dFUlxuICB7XG4gICAgaWQ6ICdzb2xhcl9hcnJheScsXG4gICAgbmFtZTogJ1NvbGFyIEFycmF5IFdpbmcnLFxuICAgIHNob3J0TmFtZTogJ1NPTEFSJyxcbiAgICBjYXRlZ29yeTogJ3Bvd2VyJyxcbiAgICBtYXNzS2c6IDQ1LFxuICAgIHBvd2VyVzogMTYwLFxuICAgIHNvbGFyU2NhbGVkOiB0cnVlLFxuICAgIGFjY2VudENvbG9yOiAnI2ZiYmYyNCcsXG4gICAgYmFkZ2VUZXh0OiAnUFdSJyxcbiAgICBraWRTdW1tYXJ5OiAnVHVybnMgc3VubGlnaHQgaW50byBlbGVjdHJpY2l0eS4gU3VwZXIgc3Ryb25nIG5lYXIgdGhlIFN1biwgYnV0IHZlcnkgd2VhayBwYXN0IE1hcnMhJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ1Bob3Rvdm9sdGFpYyBjZWxscyBjYXB0dXJlIHBob3RvbnMgZnJvbSB0aGUgU3VuLiBCZWNhdXNlIHN1bmxpZ2h0IHNwcmVhZHMgb3V0IHdpdGggZGlzdGFuY2UgKHRoZSBpbnZlcnNlLXNxdWFyZSBsYXcpLCBhIHBhbmVsIGF0IFNhdHVybiBnZXRzIG9ubHkgMSUgb2YgdGhlIHN1bmxpZ2h0IGl0IGdldHMgYXQgRWFydGguJyxcbiAgICByZWFsV29ybGRNaXNzaW9uOiAnSnVubyAmIFBhcmtlciBTb2xhciBQcm9iZScsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdKdW5vIHVzZWQgdGhyZWUgbWFzc2l2ZSA5LW1ldGVyIHNvbGFyIHdpbmdzIHRvIHJlYWNoIEp1cGl0ZXJcdTIwMTR0aGUgZmFydGhlc3Qgc29sYXItcG93ZXJlZCBwcm9iZSBldmVyIGJ1aWx0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3J0Z19iYXR0ZXJ5JyxcbiAgICBuYW1lOiAnUlRHIE51Y2xlYXIgQmF0dGVyeScsXG4gICAgc2hvcnROYW1lOiAnUlRHJyxcbiAgICBjYXRlZ29yeTogJ3Bvd2VyJyxcbiAgICBtYXNzS2c6IDExMCxcbiAgICBwb3dlclc6IDE0MCxcbiAgICBhY2NlbnRDb2xvcjogJyNmNTllMGInLFxuICAgIGJhZGdlVGV4dDogJ05VQycsXG4gICAga2lkU3VtbWFyeTogJ1N0ZWFkeSBlbGVjdHJpY2l0eSBhbnl3aGVyZSBpbiB0aGUgU29sYXIgU3lzdGVtXHUyMDE0ZXZlbiBpbiBwaXRjaC1kYXJrIG91dGVyIHNwYWNlIScsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdBIFJhZGlvaXNvdG9wZSBUaGVybW9lbGVjdHJpYyBHZW5lcmF0b3IgY29udmVydHMgaGVhdCBmcm9tIG5hdHVyYWxseSBkZWNheWluZyBQbHV0b25pdW0tMjM4IGludG8gc3RlYWR5IGVsZWN0cmljYWwgcG93ZXIgd2l0aCBubyBtb3ZpbmcgcGFydHMsIGxhc3RpbmcgZm9yIGRlY2FkZXMuJyxcbiAgICByZWFsV29ybGRNaXNzaW9uOiAnVm95YWdlciAxICYgMiwgQ2Fzc2luaSwgQ3VyaW9zaXR5JyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1ZveWFnZXIgMSBhbmQgMiBhcmUgc3RpbGwgcG93ZXJlZCBieSB0aGVpciBSVEdzIG1vcmUgdGhhbiA0NSB5ZWFycyBhZnRlciBsYXVuY2gsIGJpbGxpb25zIG9mIGtpbG9tZXRlcnMgZnJvbSB0aGUgU3VuLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Z1ZWxfY2VsbCcsXG4gICAgbmFtZTogJ0hpZ2gtQ2FwYWNpdHkgRnVlbCBDZWxsJyxcbiAgICBzaG9ydE5hbWU6ICdDRUxMJyxcbiAgICBjYXRlZ29yeTogJ3Bvd2VyJyxcbiAgICBtYXNzS2c6IDY1LFxuICAgIHBvd2VyVzogMTEwLFxuICAgIGFjY2VudENvbG9yOiAnIzM0ZDM5OScsXG4gICAgYmFkZ2VUZXh0OiAnUFdSJyxcbiAgICBraWRTdW1tYXJ5OiAnQ29tcGFjdCBjaGVtaWNhbCBwb3dlciBwYWNrIHRoYXQgZ2l2ZXMgc3RlYWR5IGVuZXJneSB3aXRob3V0IG5lZWRpbmcgc3VubGlnaHQuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ0NvbWJpbmVzIHN0b3JlZCBoeWRyb2dlbiBhbmQgb3h5Z2VuIHRvIGdlbmVyYXRlIGNsZWFuIGVsZWN0cmljaXR5LiBMaWdodGVyIHRoYW4gYW4gUlRHIGFuZCBncmVhdCBmb3IgYm9vc3RpbmcgcG93ZXIgb24gbWlkLXJhbmdlIG1pc3Npb25zLicsXG4gICAgcmVhbFdvcmxkTWlzc2lvbjogJ0Fwb2xsbyAmIEx1bmFyIExhbmRlcnMnLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnRnVlbCBjZWxscyBwb3dlcmVkIHRoZSBBcG9sbG8gc3BhY2VjcmFmdCB0byB0aGUgTW9vbiBhbmQgZXZlbiBwcm9kdWNlZCBjbGVhbiBkcmlua2luZyB3YXRlciBhcyBhIGJ5cHJvZHVjdCEnLFxuICB9LFxuXG4gIC8vIFBST1RFQ1RJT05cbiAge1xuICAgIGlkOiAnc3Vuc2hpZWxkJyxcbiAgICBuYW1lOiAnQ2VyYW1pYyBTdW5zaGllbGQnLFxuICAgIHNob3J0TmFtZTogJ1NISUVMRCcsXG4gICAgY2F0ZWdvcnk6ICdwcm90ZWN0aW9uJyxcbiAgICBtYXNzS2c6IDk1LFxuICAgIHBvd2VyVzogLTEwLFxuICAgIG1pdGlnYXRlczogJ2V4dHJlbWVfaGVhdCcsXG4gICAgYWNjZW50Q29sb3I6ICcjZmI5MjNjJyxcbiAgICBiYWRnZVRleHQ6ICdIRUFUJyxcbiAgICBraWRTdW1tYXJ5OiAnQmxvY2tzIGJsaXN0ZXJpbmcgc3VubGlnaHQgc28gZGVsaWNhdGUgZWxlY3Ryb25pY3Mgc3RheSBjb29sIG5lYXIgTWVyY3VyeSBvciB0aGUgU3VuLicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdNYWRlIG9mIGxheWVyZWQgY2FyYm9uLWNvbXBvc2l0ZSBhbmQgd2hpdGUgY2VyYW1pYyBjb2F0aW5nIHRoYXQgcmVmbGVjdHMgaW50ZW5zZSBzb2xhciByYWRpYXRpb24sIGtlZXBpbmcgdGhlIHByb2JlIGF0IHJvb20gdGVtcGVyYXR1cmUgZXZlbiB3aGVuIHRoZSBvdXRzaWRlIGhpdHMgMSw0MDAgXHUwMEIwQy4nLFxuICAgIHJlYWxXb3JsZE1pc3Npb246ICdQYXJrZXIgU29sYXIgUHJvYmUgJiBNRVNTRU5HRVInLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnTUVTU0VOR0VSIG9yYml0ZWQgTWVyY3VyeSBiZWhpbmQgYSBjZXJhbWljIGNsb3RoIHN1bnNoaWVsZCB0aGF0IGtlcHQgaXRzIGluc3RydW1lbnRzIGF0IGEgY296eSAyMCBcdTAwQjBDIHdoaWxlIHRoZSBzdW5saXQgc2lkZSBiYWtlZCBhdCAzNzAgXHUwMEIwQy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyYWRfdmF1bHQnLFxuICAgIG5hbWU6ICdUaXRhbml1bSBSYWRpYXRpb24gVmF1bHQnLFxuICAgIHNob3J0TmFtZTogJ1ZBVUxUJyxcbiAgICBjYXRlZ29yeTogJ3Byb3RlY3Rpb24nLFxuICAgIG1hc3NLZzogMTMwLFxuICAgIHBvd2VyVzogLTE1LFxuICAgIG1pdGlnYXRlczogJ2ludGVuc2VfcmFkaWF0aW9uJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmNDNmNWUnLFxuICAgIGJhZGdlVGV4dDogJ1JBRCcsXG4gICAga2lkU3VtbWFyeTogJ1RoaWNrIHRpdGFuaXVtIGFybW9yIGJveCB0aGF0IHNoaWVsZHMgY29tcHV0ZXIgY2hpcHMgZnJvbSBkZWFkbHkgcGxhbmV0YXJ5IHJhZGlhdGlvbiBiZWx0cy4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnSnVwaXRlciB0cmFwcyBoaWdoLXNwZWVkIGVsZWN0cm9ucyBpbiBhIGdpYW50IG1hZ25ldGljIGZpZWxkIHRoYXQgd291bGQgZnJ5IHVucHJvdGVjdGVkIGVsZWN0cm9uaWNzIGluIGhvdXJzLiBBIHRoaWNrIHRpdGFuaXVtIHZhdWx0IGFic29yYnMgdGhvc2UgcGFydGljbGVzIGJlZm9yZSB0aGV5IHJlYWNoIHRoZSBicmFpbi4nLFxuICAgIHJlYWxXb3JsZE1pc3Npb246ICdKdW5vICYgRXVyb3BhIENsaXBwZXInLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnRXVyb3BhIENsaXBwZXIgcGFja3MgaXRzIGNvcmUgZWxlY3Ryb25pY3MgaW5zaWRlIGEgOS1taWxsaW1ldGVyLXRoaWNrIHRpdGFuaXVtLWFsdW1pbnVtIHZhdWx0IHRvIHN1cnZpdmUgNDkgZmx5YnlzIHRocm91Z2ggSnVwaXRlclx1MjAxOXMgaGFyc2ggcmFkaWF0aW9uLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyeW9faW5zdWxhdGlvbicsXG4gICAgbmFtZTogJ1RoZXJtYWwgQ3J5by1CbGFua2V0cycsXG4gICAgc2hvcnROYW1lOiAnQ1JZTycsXG4gICAgY2F0ZWdvcnk6ICdwcm90ZWN0aW9uJyxcbiAgICBtYXNzS2c6IDU1LFxuICAgIHBvd2VyVzogLTIwLFxuICAgIG1pdGlnYXRlczogJ2V4dHJlbWVfY29sZCcsXG4gICAgYWNjZW50Q29sb3I6ICcjNjBhNWZhJyxcbiAgICBiYWRnZVRleHQ6ICdDT0xEJyxcbiAgICBraWRTdW1tYXJ5OiAnR29sZC1mb2lsIGluc3VsYXRpb24gYW5kIG1pbmktaGVhdGVycyB0aGF0IHN0b3AgdGhlIHByb2JlIGZyb20gZnJlZXppbmcgc29saWQgaW4gdGhlIG91dGVyIFNvbGFyIFN5c3RlbS4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnTXVsdGktTGF5ZXIgSW5zdWxhdGlvbiAoTUxJKSB0cmFwcyB3YXJtdGggaW5zaWRlIHRoZSBzcGFjZWNyYWZ0IGJ1cyBsaWtlIGEgaGlnaC10ZWNoIHRoZXJtb3MsIHByb3RlY3RpbmcgYmF0dGVyaWVzIGFuZCBmdWVsIGxpbmVzIGF0IHRlbXBlcmF0dXJlcyBiZWxvdyAtMTgwIFx1MDBCMEMuJyxcbiAgICByZWFsV29ybGRNaXNzaW9uOiAnQ2Fzc2luaSAmIE5ldyBIb3Jpem9ucycsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdOZXcgSG9yaXpvbnMgd2FzIHdyYXBwZWQgaW4gc2hpbnkgZ29sZCB0aGVybWFsIGJsYW5rZXRzIHNvIGl0IHN0YXllZCB3YXJtIGVub3VnaCB0byBwaG90b2dyYXBoIFBsdXRvIGF0IC0yMzAgXHUwMEIwQy4nLFxuICB9LFxuXG4gIC8vIENPTU1VTklDQVRJT05TXG4gIHtcbiAgICBpZDogJ21lZF9hbnRlbm5hJyxcbiAgICBuYW1lOiAnTWVkaXVtLUdhaW4gQW50ZW5uYScsXG4gICAgc2hvcnROYW1lOiAnTS1BTlQnLFxuICAgIGNhdGVnb3J5OiAnY29tbXMnLFxuICAgIG1hc3NLZzogMzAsXG4gICAgcG93ZXJXOiAtMjUsXG4gICAgY29tbXNUaWVyOiAxLFxuICAgIGFjY2VudENvbG9yOiAnIzM4YmRmOCcsXG4gICAgYmFkZ2VUZXh0OiAnQ09NMScsXG4gICAga2lkU3VtbWFyeTogJ0xpZ2h0d2VpZ2h0IHJhZGlvIGFudGVubmEgZm9yIHNlbmRpbmcgcGhvdG9zIGFuZCBkYXRhIGJhY2sgZnJvbSB0aGUgaW5uZXIgU29sYXIgU3lzdGVtLicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdUcmFuc21pdHMgcmFkaW8gd2F2ZXMgaW4gYSB3aWRlIGJlYW0gYmFjayB0byBFYXJ0aFx1MjAxOXMgRGVlcCBTcGFjZSBOZXR3b3JrLiBMaWdodCBhbmQgbG93LXBvd2VyLCBpZGVhbCBmb3IgdGhlIE1vb24sIFZlbnVzLCBNZXJjdXJ5LCBhbmQgTWFycy4nLFxuICAgIHJlYWxXb3JsZE1pc3Npb246ICdMdW5hciBSZWNvbm5haXNzYW5jZSBPcmJpdGVyJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1JhZGlvIHdhdmVzIHRyYXZlbCBhdCB0aGUgc3BlZWQgb2YgbGlnaHRcdTIwMTR0YWtpbmcganVzdCAxLjMgc2Vjb25kcyB0byByZWFjaCBFYXJ0aCBmcm9tIHRoZSBNb29uLCBvciB1cCB0byAyMCBtaW51dGVzIGZyb20gTWFycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoaWdoX2dhaW5fZGlzaCcsXG4gICAgbmFtZTogJ0hpZ2gtR2FpbiBEaXNoJyxcbiAgICBzaG9ydE5hbWU6ICdILURJU0gnLFxuICAgIGNhdGVnb3J5OiAnY29tbXMnLFxuICAgIG1hc3NLZzogODUsXG4gICAgcG93ZXJXOiAtNTUsXG4gICAgY29tbXNUaWVyOiAyLFxuICAgIGFjY2VudENvbG9yOiAnIzAwZjBmZicsXG4gICAgYmFkZ2VUZXh0OiAnQ09NMicsXG4gICAga2lkU3VtbWFyeTogJ0dpYW50IHBhcmFib2xpYyByYWRpbyBkaXNoIG5lZWRlZCB0byBiZWFtIGRhdGEgYWNyb3NzIGJpbGxpb25zIG9mIGtpbG9tZXRlcnMgZnJvbSB0aGUgb3V0ZXIgcGxhbmV0cyEnLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnRm9jdXNlcyByYWRpbyBzaWduYWxzIGludG8gYSByYXpvci1zaGFycCBiZWFtIGFpbWVkIHJpZ2h0IGF0IEVhcnRoIHNvIGZhaW50IHRyYW5zbWlzc2lvbnMgZnJvbSBKdXBpdGVyLCBTYXR1cm4sIG9yIE5lcHR1bmUgY2FuIHN0aWxsIGJlIGhlYXJkIGNsZWFybHkuJyxcbiAgICByZWFsV29ybGRNaXNzaW9uOiAnQ2Fzc2luaSAmIFZveWFnZXIgMicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdDYXNzaW5pXHUyMDE5cyA0LW1ldGVyIGhpZ2gtZ2FpbiBkaXNoIGRvdWJsZWQgYXMgYSBzdW5zaGFkZSBkdXJpbmcgaXRzIGVhcmx5IGZseWJ5IG9mIFZlbnVzIGJlZm9yZSBiZWFtaW5nIGJhY2sgc3R1bm5pbmcgcGhvdG9zIG9mIFNhdHVyblx1MjAxOXMgcmluZ3MuJyxcbiAgfSxcblxuICAvLyBTQ0lFTlRJRklDIElOU1RSVU1FTlRTXG4gIHtcbiAgICBpZDogJ3NwZWN0cm9tZXRlcicsXG4gICAgbmFtZTogJ0ltYWdpbmcgU3BlY3Ryb21ldGVyJyxcbiAgICBzaG9ydE5hbWU6ICdTUEVDJyxcbiAgICBjYXRlZ29yeTogJ3NjaWVuY2UnLFxuICAgIG1hc3NLZzogNDAsXG4gICAgcG93ZXJXOiAtMzUsXG4gICAgYWNjZW50Q29sb3I6ICcjYTc4YmZhJyxcbiAgICBiYWRnZVRleHQ6ICdTQ0knLFxuICAgIGtpZFN1bW1hcnk6ICdTcGxpdHMgbGlnaHQgaW50byBhIHJhaW5ib3cgYmFyY29kZSB0byBkaXNjb3ZlciB3aGF0IHJvY2tzLCBjbG91ZHMsIGFuZCBpY2UgYXJlIG1hZGUgb2YuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ0V2ZXJ5IGNoZW1pY2FsIGVsZW1lbnQgYWJzb3JicyBhbmQgcmVmbGVjdHMgdW5pcXVlIHdhdmVsZW5ndGhzIG9mIGxpZ2h0LiBCeSByZWFkaW5nIHRoYXQgbGlnaHQgc2lnbmF0dXJlLCBzY2llbnRpc3RzIGNhbiBpZGVudGlmeSB3YXRlciwgbWV0aGFuZSwgaXJvbiwgb3Igb3JnYW5pYyBtb2xlY3VsZXMgZnJvbSBvcmJpdC4nLFxuICAgIHJlYWxXb3JsZE1pc3Npb246ICdNYXJzIFJlY29ubmFpc3NhbmNlIE9yYml0ZXIgJiBEYXduJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1NwZWN0cm9tZXRlcnMgaGVscGVkIHByb3ZlIHRoYXQgTWFycyBvbmNlIGhhZCBmbG93aW5nIGxpcXVpZCB3YXRlciBieSBzcG90dGluZyBjbGF5IG1pbmVyYWxzIGxvY2tlZCBpbiBhbmNpZW50IHJpdmVyYmVkcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYWduZXRvbWV0ZXInLFxuICAgIG5hbWU6ICdGbHV4Z2F0ZSBNYWduZXRvbWV0ZXInLFxuICAgIHNob3J0TmFtZTogJ01BRycsXG4gICAgY2F0ZWdvcnk6ICdzY2llbmNlJyxcbiAgICBtYXNzS2c6IDM1LFxuICAgIHBvd2VyVzogLTI1LFxuICAgIGFjY2VudENvbG9yOiAnI2MwODRmYycsXG4gICAgYmFkZ2VUZXh0OiAnU0NJJyxcbiAgICBraWRTdW1tYXJ5OiAnRGV0ZWN0cyBpbnZpc2libGUgbWFnbmV0aWMgZmllbGRzIGFyb3VuZCBwbGFuZXRzXHUyMDE0YW5kIGNhbiBldmVuIHNlbnNlIHNhbHR5IG9jZWFucyBoaWRkZW4gdW5kZXIgaWNlIScsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdNb3VudGVkIG9uIGEgYm9vbSBhd2F5IGZyb20gdGhlIHByb2JlXHUyMDE5cyBvd24gZWxlY3Ryb25pY3MsIGl0IG1lYXN1cmVzIHRoZSBzdHJlbmd0aCBhbmQgZGlyZWN0aW9uIG9mIHBsYW5ldGFyeSBtYWduZXRvc3BoZXJlcyBhbmQgaW5kdWNlZCBtYWduZXRpYyBjdXJyZW50cy4nLFxuICAgIHJlYWxXb3JsZE1pc3Npb246ICdHYWxpbGVvLCBNRVNTRU5HRVIsIEV1cm9wYSBDbGlwcGVyJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0dhbGlsZW9cdTIwMTlzIG1hZ25ldG9tZXRlciBkaXNjb3ZlcmVkIEV1cm9wYVx1MjAxOXMgaGlkZGVuIHNhbHR3YXRlciBvY2VhbiBiZWNhdXNlIHNhbHR5IHdhdGVyIGNvbmR1Y3RzIGVsZWN0cmljaXR5IGFuZCBjcmVhdGVzIGEgc3VidGxlIG1hZ25ldGljIHJpcHBsZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYXJfcmFkYXInLFxuICAgIG5hbWU6ICdTeW50aGV0aWMtQXBlcnR1cmUgUmFkYXInLFxuICAgIHNob3J0TmFtZTogJ1NBUicsXG4gICAgY2F0ZWdvcnk6ICdzY2llbmNlJyxcbiAgICBtYXNzS2c6IDg1LFxuICAgIHBvd2VyVzogLTc1LFxuICAgIGFjY2VudENvbG9yOiAnIzJkZDRiZicsXG4gICAgYmFkZ2VUZXh0OiAnUkFEQVInLFxuICAgIGtpZFN1bW1hcnk6ICdCb3VuY2VzIHJhZGlvIHB1bHNlcyBzdHJhaWdodCB0aHJvdWdoIHRoaWNrIG9wYXF1ZSBjbG91ZHMgdG8gbWFwIGhpZGRlbiBtb3VudGFpbnMgYW5kIHZvbGNhbm9lcyEnLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnT3JkaW5hcnkgY2FtZXJhcyBjYW5ub3Qgc2VlIHRocm91Z2ggVmVudXNcdTIwMTlzIHRoaWNrIHN1bGZ1cmljIGFjaWQgY2xvdWRzLiBTQVIgZmlyZXMgbWljcm93YXZlIHJhZGFyIHB1bHNlcyBhbmQgY29tYmluZXMgZWNob2VzIGFzIHRoZSBwcm9iZSBtb3ZlcyB0byBidWlsZCBzaGFycCAzRCBzdXJmYWNlIG1hcHMuJyxcbiAgICByZWFsV29ybGRNaXNzaW9uOiAnTWFnZWxsYW4gJiBWRVJJVEFTJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ05BU0FcdTIwMTlzIE1hZ2VsbGFuIHNwYWNlY3JhZnQgdXNlZCBTeW50aGV0aWMtQXBlcnR1cmUgUmFkYXIgdG8gbWFwIDk4JSBvZiBWZW51c1x1MjAxOXMgaGlkZGVuIHN1cmZhY2UsIHJldmVhbGluZyBnaWFudCBsYXZhIHBsYWlucyBhbmQgdm9sY2Fub2VzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ljZV9yYWRhcicsXG4gICAgbmFtZTogJ0ljZS1QZW5ldHJhdGluZyBSYWRhcicsXG4gICAgc2hvcnROYW1lOiAnSUNFLVInLFxuICAgIGNhdGVnb3J5OiAnc2NpZW5jZScsXG4gICAgbWFzc0tnOiA5MCxcbiAgICBwb3dlclc6IC04MCxcbiAgICBhY2NlbnRDb2xvcjogJyMyMmQzZWUnLFxuICAgIGJhZGdlVGV4dDogJ1JBREFSJyxcbiAgICBraWRTdW1tYXJ5OiAnU2VuZHMgZGVlcCByYWRpbyB3YXZlcyB0aHJvdWdoIGtpbG9tZXRlcnMgb2Ygc29saWQgaWNlIHRvIGxvb2sgZm9yIGJ1cmllZCBsaXF1aWQgb2NlYW5zLicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdMb3ctZnJlcXVlbmN5IHJhZGFyIHdhdmVzIHRyYXZlbCBzdHJhaWdodCB0aHJvdWdoIGZyb3plbiB3YXRlciBpY2UgYW5kIGJvdW5jZSBiYWNrIHdoZW5ldmVyIHRoZXkgaGl0IHBvY2tldHMgb2YgbGlxdWlkIGJyaW5lIG9yIHRoZSBib3VuZGFyeSBvZiBhIGRlZXAgb2NlYW4uJyxcbiAgICByZWFsV29ybGRNaXNzaW9uOiAnRXVyb3BhIENsaXBwZXIgKFJFQVNPTiknLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnRXVyb3BhXHUyMDE5cyBidXJpZWQgb2NlYW4gaXMgdGhvdWdodCB0byBob2xkIHR3aWNlIGFzIG11Y2ggbGlxdWlkIHdhdGVyIGFzIGFsbCBvZiBFYXJ0aFx1MjAxOXMgb2NlYW5zIGNvbWJpbmVkIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ251Y2xlYXJfZHJvbmUnLFxuICAgIG5hbWU6ICdOdWNsZWFyIFJvdG9yY3JhZnQgRHJvbmUnLFxuICAgIHNob3J0TmFtZTogJ0RST05FJyxcbiAgICBjYXRlZ29yeTogJ3NjaWVuY2UnLFxuICAgIG1hc3NLZzogMTgwLFxuICAgIHBvd2VyVzogLTkwLFxuICAgIGFjY2VudENvbG9yOiAnI2Y0NzJiNicsXG4gICAgYmFkZ2VUZXh0OiAnQUVSTycsXG4gICAga2lkU3VtbWFyeTogJ0EgZmx5aW5nIG11bHRpLXJvdG9yIHNjaWVuY2UgbGFiIHRoYXQgaG9wcyBhY3Jvc3MgdGhpY2sgYWxpZW4gc2tpZXMgdG8gc2FtcGxlIGR1bmVzIGFuZCBjcmF0ZXJzIScsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdPbiB3b3JsZHMgd2l0aCBkZW5zZSBhdG1vc3BoZXJlcyBhbmQgbG93IGdyYXZpdHkgbGlrZSBTYXR1cm5cdTIwMTlzIG1vb24gVGl0YW4sIGEgcm90b3JjcmFmdCBjYW4gZmx5IGVmZm9ydGxlc3NseSB1c2luZyBlaWdodCBzcGlubmluZyByb3RvcnMgcG93ZXJlZCBieSBhbiBvbmJvYXJkIG51Y2xlYXIgYmF0dGVyeS4nLFxuICAgIHJlYWxXb3JsZE1pc3Npb246ICdOQVNBIERyYWdvbmZseSAoVGl0YW4pJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0RyYWdvbmZseSBpcyBkZXNpZ25lZCB0byBmbHkgZG96ZW5zIG9mIGtpbG9tZXRlcnMgYWNyb3NzIFRpdGFuXHUyMDE5cyBvcmFuZ2UgaGF6ZVx1MjAxNGZhcnRoZXIgaW4gb25lIGZsaWdodCB0aGFuIE1hcnMgcm92ZXJzIGRyaXZlIGluIHllYXJzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BsYXNtYV9kZXRlY3RvcicsXG4gICAgbmFtZTogJ1BsYXNtYSAmIER1c3QgQW5hbHl6ZXInLFxuICAgIHNob3J0TmFtZTogJ1BMQVNNQScsXG4gICAgY2F0ZWdvcnk6ICdzY2llbmNlJyxcbiAgICBtYXNzS2c6IDUwLFxuICAgIHBvd2VyVzogLTQwLFxuICAgIGFjY2VudENvbG9yOiAnIzgxOGNmOCcsXG4gICAgYmFkZ2VUZXh0OiAnU0NJJyxcbiAgICBraWRTdW1tYXJ5OiAnQ2F0Y2hlcyBlbGVjdHJpY2FsbHkgY2hhcmdlZCBzb2xhciB3aW5kIHBhcnRpY2xlcyBhbmQgbWljcm9zY29waWMgc3BhY2UgZHVzdCBmbG9hdGluZyBpbiByaW5ncyBvciBwbHVtZXMuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ1VzZXMgc2Vuc2l0aXZlIGVsZWN0cmljIGFudGVubmFzIGFuZCBpbXBhY3Qgc2Vuc29ycyB0byBzdHVkeSBpbnZpc2libGUgcGxhc21hIHdhdmVzLCBhdXJvcmFzLCBhbmQgaWN5IGR1c3QgZ3JhaW5zIGJsYXN0ZWQgaW50byBzcGFjZSBieSBnZXlzZXJzIG9yIHJpbmcgY29sbGlzaW9ucy4nLFxuICAgIHJlYWxXb3JsZE1pc3Npb246ICdDYXNzaW5pICYgVm95YWdlciAyJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0Nhc3NpbmlcdTIwMTlzIGR1c3QgYW5hbHl6ZXIgdGFzdGVkIG1pY3Jvc2NvcGljIGljZSBncmFpbnMgZXJ1cHRpbmcgZnJvbSBTYXR1cm5cdTIwMTlzIG1vb24gRW5jZWxhZHVzIGFuZCBmb3VuZCBpbmdyZWRpZW50cyBmb3IgbGlmZSEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTVBPTkVOVF9NQVA6IFJlY29yZDxDb21wb25lbnRJZCwgUHJvYmVDb21wb25lbnREZWY+ID0ge1xuICBjb3JlOiBDT1JFX0NPTVBPTkVOVCxcbiAgLi4uT2JqZWN0LmZyb21FbnRyaWVzKENPTVBPTkVOVFMubWFwKChjKSA9PiBbYy5pZCwgY10pKSxcbn0gYXMgUmVjb3JkPENvbXBvbmVudElkLCBQcm9iZUNvbXBvbmVudERlZj47XG5cbmV4cG9ydCBjb25zdCBIQVpBUkRTOiBSZWNvcmQ8SGF6YXJkSWQsIEhhemFyZERlZj4gPSB7XG4gIHRoaWNrX2Nsb3Vkczoge1xuICAgIGlkOiAndGhpY2tfY2xvdWRzJyxcbiAgICBuYW1lOiAnT3BhcXVlIENsb3VkIERlY2snLFxuICAgIGljb246ICdcdTI2MDEnLFxuICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAga2lkU3VtbWFyeTogJ1RoaWNrIHN1bGZ1cmljLWFjaWQgY2xvdWRzIGNvbXBsZXRlbHkgYmxvY2sgbm9ybWFsIGNhbWVyYXMgZnJvbSBzZWVpbmcgdGhlIGdyb3VuZC4nLFxuICAgIHNvbHV0aW9uSGludDogJ0VxdWlwIFN5bnRoZXRpYy1BcGVydHVyZSBSYWRhciAoU0FSKSB0byBwaWVyY2UgcmlnaHQgdGhyb3VnaCB0aGUgY2xvdWRzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1ZlbnVzIGlzIHdyYXBwZWQgaW4gY2xvdWRzIDIwIGttIHRoaWNrIHRoYXQgcmVmbGVjdCA3NSUgb2Ygc3VubGlnaHQuJyxcbiAgfSxcbiAgZXh0cmVtZV9oZWF0OiB7XG4gICAgaWQ6ICdleHRyZW1lX2hlYXQnLFxuICAgIG5hbWU6ICdCbGlzdGVyaW5nIFNvbGFyIEhlYXQnLFxuICAgIGljb246ICdcdTI2MDAnLFxuICAgIGNvbG9yOiAnI2ZiOTIzYycsXG4gICAga2lkU3VtbWFyeTogJ0ludGVuc2Ugc3VubGlnaHQgbmVhciB0aGUgU3VuIHdpbGwgbWVsdCB1bnByb3RlY3RlZCBjaXJjdWl0cyBpbiBtaW51dGVzIScsXG4gICAgc29sdXRpb25IaW50OiAnQWRkIGEgQ2VyYW1pYyBTdW5zaGllbGQgdG8gcmVmbGVjdCBoZWF0IGF3YXkgZnJvbSB5b3VyIGluc3RydW1lbnRzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1N1bmxpZ2h0IGF0IE1lcmN1cnkgaXMgdXAgdG8gMTEgdGltZXMgc3Ryb25nZXIgdGhhbiBhdCBFYXJ0aC4nLFxuICB9LFxuICBkaW1fc3VubGlnaHQ6IHtcbiAgICBpZDogJ2RpbV9zdW5saWdodCcsXG4gICAgbmFtZTogJ1dlYWsgRGlzdGFudCBTdW5saWdodCcsXG4gICAgaWNvbjogJ1x1MjVEMCcsXG4gICAgY29sb3I6ICcjZmFjYzE1JyxcbiAgICBraWRTdW1tYXJ5OiAnRmFyIGZyb20gdGhlIFN1biwgZWFjaCBTb2xhciBBcnJheSBwcm9kdWNlcyBtdWNoIGxlc3MgZWxlY3RyaWNpdHkuJyxcbiAgICBzb2x1dGlvbkhpbnQ6ICdTdGFjayBleHRyYSBTb2xhciBBcnJheXMsIGFkZCBhIEZ1ZWwgQ2VsbCwgb3Igc3dpdGNoIHRvIGFuIFJURyBOdWNsZWFyIEJhdHRlcnkuJyxcbiAgICByZWFsV29ybGROb3RlOiAnQXQgTWFycywgc29sYXIgcGFuZWxzIGdlbmVyYXRlIGxlc3MgdGhhbiBoYWxmIHRoZSBwb3dlciB0aGV5IG1ha2UgYXQgRWFydGguJyxcbiAgfSxcbiAgZGVlcF9zcGFjZV9jb21tczoge1xuICAgIGlkOiAnZGVlcF9zcGFjZV9jb21tcycsXG4gICAgbmFtZTogJ0RlZXAgU3BhY2UgRGlzdGFuY2UnLFxuICAgIGljb246ICdcdUQ4M0RcdURDRTEnLFxuICAgIGNvbG9yOiAnIzAwZjBmZicsXG4gICAga2lkU3VtbWFyeTogJ01pbGxpb25zIG9yIGJpbGxpb25zIG9mIGtpbG9tZXRlcnMgYXdheSwgc21hbGwgYW50ZW5uYXMgYXJlIHRvbyBmYWludCBmb3IgRWFydGggdG8gaGVhci4nLFxuICAgIHNvbHV0aW9uSGludDogJ0luc3RhbGwgYSBIaWdoLUdhaW4gRGlzaCB0byBmb2N1cyB5b3VyIHJhZGlvIHNpZ25hbCBiYWNrIHRvIEVhcnRoLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1NpZ25hbHMgZnJvbSBOZXB0dW5lIHRha2Ugb3ZlciA0IGhvdXJzIGF0IGxpZ2h0IHNwZWVkIHRvIHJlYWNoIE5BU0FcdTIwMTlzIERlZXAgU3BhY2UgTmV0d29yay4nLFxuICB9LFxuICBpbnRlbnNlX3JhZGlhdGlvbjoge1xuICAgIGlkOiAnaW50ZW5zZV9yYWRpYXRpb24nLFxuICAgIG5hbWU6ICdEZWFkbHkgUmFkaWF0aW9uIEJlbHRzJyxcbiAgICBpY29uOiAnXHUyNjIyJyxcbiAgICBjb2xvcjogJyNmNDNmNWUnLFxuICAgIGtpZFN1bW1hcnk6ICdIaWdoLWVuZXJneSB0cmFwcGVkIHBhcnRpY2xlcyB3aWxsIHNjcmFtYmxlIGFuZCBmcnkgdW5zaGllbGRlZCBlbGVjdHJvbmljcy4nLFxuICAgIHNvbHV0aW9uSGludDogJ1Byb3RlY3QgeW91ciBidXMgd2l0aCBhIFRpdGFuaXVtIFJhZGlhdGlvbiBWYXVsdC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdKdXBpdGVyXHUyMDE5cyByYWRpYXRpb24gYmVsdHMgYXJlIG1pbGxpb25zIG9mIHRpbWVzIHN0cm9uZ2VyIHRoYW4gRWFydGhcdTIwMTlzIFZhbiBBbGxlbiBiZWx0cy4nLFxuICB9LFxuICBzdWJzdXJmYWNlX2ljZToge1xuICAgIGlkOiAnc3Vic3VyZmFjZV9pY2UnLFxuICAgIG5hbWU6ICdLaWxvbWV0ZXJzIG9mIFNvbGlkIEljZScsXG4gICAgaWNvbjogJ1x1Mjc0NCcsXG4gICAgY29sb3I6ICcjMjJkM2VlJyxcbiAgICBraWRTdW1tYXJ5OiAnQSB0aGljayBmcm96ZW4gY3J1c3QgaGlkZXMgdGhlIG15c3RlcmlvdXMgb2NlYW4gdW5kZXJuZWF0aC4nLFxuICAgIHNvbHV0aW9uSGludDogJ0VxdWlwIEljZS1QZW5ldHJhdGluZyBSYWRhciB0byBzY2FuIHRocm91Z2ggdGhlIGZyb3plbiBzaGVsbC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdFdXJvcGFcdTIwMTlzIGljZSBjcnVzdCBpcyBlc3RpbWF0ZWQgdG8gYmUgMTUgdG8gMjUga2lsb21ldGVycyB0aGljay4nLFxuICB9LFxuICBleHRyZW1lX2NvbGQ6IHtcbiAgICBpZDogJ2V4dHJlbWVfY29sZCcsXG4gICAgbmFtZTogJ0RlZXAgU3BhY2UgQ3J5by1GcmVlemUnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMjEnLFxuICAgIGNvbG9yOiAnIzYwYTVmYScsXG4gICAga2lkU3VtbWFyeTogJ1RlbXBlcmF0dXJlcyBwbHVuZ2UgYmVsb3cgLTE4MCBcdTAwQjBDLCBmcmVlemluZyBiYXR0ZXJpZXMgYW5kIHNlbnNvcnMgc29saWQuJyxcbiAgICBzb2x1dGlvbkhpbnQ6ICdXcmFwIHRoZSBwcm9iZSB3aXRoIFRoZXJtYWwgQ3J5by1CbGFua2V0cyB0byBrZWVwIGludGVybmFsIHN5c3RlbXMgd2FybS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdBdCBOZXB0dW5lLCBjbG91ZC10b3AgdGVtcGVyYXR1cmVzIGRyb3AgdG8gLTIxNCBcdTAwQjBDLicsXG4gIH0sXG4gIHRoaWNrX2F0bW9zcGhlcmU6IHtcbiAgICBpZDogJ3RoaWNrX2F0bW9zcGhlcmUnLFxuICAgIG5hbWU6ICdEZW5zZSBNZXRoYW5lIEhhemUnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMDAnLFxuICAgIGNvbG9yOiAnI2Y0NzJiNicsXG4gICAga2lkU3VtbWFyeTogJ1RoaWNrIG9yYW5nZSBuaXRyb2dlbi1tZXRoYW5lIGFpciBtYWtlcyBmbHlpbmcgcG9zc2libGVcdTIwMTRhbmQgZXhwbG9yaW5nIGZyb20gb3JiaXQgdHJpY2t5IScsXG4gICAgc29sdXRpb25IaW50OiAnUGFjayBhIE51Y2xlYXIgUm90b3JjcmFmdCBEcm9uZSB0byBmbHkgYmVuZWF0aCB0aGUgaGF6ZSBhbmQgc2FtcGxlIHRoZSBzdXJmYWNlLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1RpdGFuXHUyMDE5cyBhdG1vc3BoZXJlIGlzIDQgdGltZXMgZGVuc2VyIHRoYW4gRWFydGhcdTIwMTlzIGFpciwgbWFraW5nIGl0IGEgcGFyYWRpc2UgZm9yIGRyb25lcy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBDb25jZXB0UG9wdXBEZWYge1xuICBpZDogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBzdWJ0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIHJlYWxXb3JsZEV4YW1wbGU6IHN0cmluZztcbiAgYWNjZW50Q29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfUE9QVVBTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0UG9wdXBEZWY+ID0ge1xuICBzYXJfY2xvdWRzOiB7XG4gICAgaWQ6ICdzYXJfY2xvdWRzJyxcbiAgICB0aXRsZTogJ05ldyBTeXN0ZW06IENsb3VkLVBpZXJjaW5nIFJhZGFyIChTQVIpJyxcbiAgICBzdWJ0aXRsZTogJ1NlZWluZyBUaHJvdWdoIFZlbnVzXHUyMDE5cyBUaGljayBDbG91ZHMnLFxuICAgIGJvZHk6ICdWZW51cyBpcyBjb21wbGV0ZWx5IHdyYXBwZWQgaW4gYnJpZ2h0IHllbGxvdyBzdWxmdXJpYy1hY2lkIGNsb3Vkcy4gUmVndWxhciBjYW1lcmFzIG9ubHkgc2VlIGZvZyEgU3ludGhldGljLUFwZXJ0dXJlIFJhZGFyIChTQVIpIGJlYW1zIG1pY3Jvd2F2ZXMgc3RyYWlnaHQgdGhyb3VnaCB0aGUgY2xvdWRzIHRvIG1hcCBoaWRkZW4gbW91bnRhaW5zIGFuZCBsYXZhIHBsYWlucy4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdSZWFsLVdvcmxkIExpbms6IE5BU0FcdTIwMTlzIE1hZ2VsbGFuIHByb2JlIG1hcHBlZCA5OCUgb2YgVmVudXMgdXNpbmcgU0FSIGluIHRoZSAxOTkwcy4nLFxuICAgIGFjY2VudENvbG9yOiAnIzJkZDRiZicsXG4gIH0sXG4gIHN1bnNoaWVsZF9oZWF0OiB7XG4gICAgaWQ6ICdzdW5zaGllbGRfaGVhdCcsXG4gICAgdGl0bGU6ICdOZXcgSGF6YXJkOiBCbGlzdGVyaW5nIFNvbGFyIEhlYXQnLFxuICAgIHN1YnRpdGxlOiAnU3Vydml2aW5nIENsb3NlIHRvIHRoZSBTdW4nLFxuICAgIGJvZHk6ICdNZXJjdXJ5IG9yYml0cyBzbyBjbG9zZSB0byB0aGUgU3VuIHRoYXQgU29sYXIgQXJyYXlzIHByb2R1Y2UgMjUwJSBwb3dlclx1MjAxNGF3ZXNvbWUhIEhvd2V2ZXIsIHRoYXQgc2FtZSBzdW5saWdodCB3aWxsIGJha2UgeW91ciBwcm9iZVx1MjAxOXMgZWxlY3Ryb25pY3MgdW5sZXNzIHlvdSBpbnN0YWxsIGEgQ2VyYW1pYyBTdW5zaGllbGQuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOiAnUmVhbC1Xb3JsZCBMaW5rOiBNRVNTRU5HRVIgYW5kIFBhcmtlciBTb2xhciBQcm9iZSBoaWRlIGJlaGluZCB3aGl0ZSBjZXJhbWljIGhlYXQgc2hpZWxkcy4nLFxuICAgIGFjY2VudENvbG9yOiAnI2ZiOTIzYycsXG4gIH0sXG4gIGRpbV9zdW5saWdodDoge1xuICAgIGlkOiAnZGltX3N1bmxpZ2h0JyxcbiAgICB0aXRsZTogJ05ldyBQaHlzaWNzOiBUaGUgSW52ZXJzZS1TcXVhcmUgTGF3JyxcbiAgICBzdWJ0aXRsZTogJ1doeSBTdW5saWdodCBGYWRlcyBGYXIgRnJvbSB0aGUgU3VuJyxcbiAgICBib2R5OiAnQXMgeW91IHRyYXZlbCBmYXJ0aGVyIGZyb20gdGhlIFN1biwgc3VubGlnaHQgc3ByZWFkcyBvdXQgb3ZlciBhIG11Y2ggbGFyZ2VyIGFyZWEuIEF0IE1hcnMsIGVhY2ggU29sYXIgQXJyYXkgbWFrZXMgb25seSA0NSUgb2YgaXRzIG5vcm1hbCBwb3dlciEgVHJ5IGFkZGluZyBleHRyYSBTb2xhciBBcnJheXMgb3IgYSBIaWdoLUNhcGFjaXR5IEZ1ZWwgQ2VsbC4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdSZWFsLVdvcmxkIExpbms6IE1hcnMgb3JiaXRlcnMgdXNlIHdpZGUgc29sYXIgd2luZ3MsIHdoaWxlIGRlZXAtc3BhY2UgcHJvYmVzIHN3aXRjaCB0byBudWNsZWFyIFJUR3MuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmYmJmMjQnLFxuICB9LFxuICBkZWVwX3NwYWNlX3J0Zzoge1xuICAgIGlkOiAnZGVlcF9zcGFjZV9ydGcnLFxuICAgIHRpdGxlOiAnTmV3IFN5c3RlbXM6IEhpZ2gtR2FpbiBEaXNoICYgUlRHIFBvd2VyJyxcbiAgICBzdWJ0aXRsZTogJ0VudGVyaW5nIERlZXAgU3BhY2UnLFxuICAgIGJvZHk6ICdPdXQgaW4gdGhlIEFzdGVyb2lkIEJlbHQgYW5kIGJleW9uZCwgTWVkaXVtLUdhaW4gQW50ZW5uYXMgYXJlIHRvbyB3ZWFrIHRvIHJlYWNoIEVhcnRoXHUyMDE0eW91IG5vdyBuZWVkIGEgSGlnaC1HYWluIERpc2ghIEFuZCBiZWNhdXNlIHN1bmxpZ2h0IGlzIGZhZGluZyBmYXN0LCBhbiBSVEcgTnVjbGVhciBCYXR0ZXJ5IGdpdmVzIHN0ZWFkeSBwb3dlciBhbnl3aGVyZS4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdSZWFsLVdvcmxkIExpbms6IFZveWFnZXIsIENhc3NpbmksIGFuZCBOZXcgSG9yaXpvbnMgYWxsIHBhaXIgZ2lhbnQgSGlnaC1HYWluIERpc2hlcyB3aXRoIFJUR3MuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMwMGYwZmYnLFxuICB9LFxuICByYWRpYXRpb25fdmF1bHQ6IHtcbiAgICBpZDogJ3JhZGlhdGlvbl92YXVsdCcsXG4gICAgdGl0bGU6ICdOZXcgSGF6YXJkOiBKdXBpdGVyXHUyMDE5cyBSYWRpYXRpb24gQmVsdHMnLFxuICAgIHN1YnRpdGxlOiAnU2hpZWxkaW5nIEFnYWluc3QgQ2hhcmdlZCBQYXJ0aWNsZXMnLFxuICAgIGJvZHk6ICdKdXBpdGVyXHUyMDE5cyBnaWFudCBtYWduZXRpYyBmaWVsZCB0cmFwcyBoaWdoLXNwZWVkIHJhZGlhdGlvbiBwYXJ0aWNsZXMgdGhhdCBmcnkgb3JkaW5hcnkgc3BhY2VjcmFmdCBjb21wdXRlcnMuIEluc3RhbGwgYSBUaXRhbml1bSBSYWRpYXRpb24gVmF1bHRcdTIwMTRhbmQgbm90ZSB0aGF0IHN1bmxpZ2h0IGlzIG5vdyBkb3duIHRvIDUlLCBzbyBSVEcgTnVjbGVhciBCYXR0ZXJpZXMgYXJlIGVzc2VudGlhbCEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdSZWFsLVdvcmxkIExpbms6IEp1bm8gYW5kIEV1cm9wYSBDbGlwcGVyIHByb3RlY3QgdGhlaXIgYXZpb25pY3MgaW5zaWRlIHRoaWNrIHRpdGFuaXVtIHZhdWx0cy4nLFxuICAgIGFjY2VudENvbG9yOiAnI2Y0M2Y1ZScsXG4gIH0sXG4gIGljZV9yYWRhcjoge1xuICAgIGlkOiAnaWNlX3JhZGFyJyxcbiAgICB0aXRsZTogJ05ldyBJbnN0cnVtZW50OiBJY2UtUGVuZXRyYXRpbmcgUmFkYXInLFxuICAgIHN1YnRpdGxlOiAnU2VhcmNoaW5nIGZvciBBbGllbiBPY2VhbnMnLFxuICAgIGJvZHk6ICdFdXJvcGEgaXMgY292ZXJlZCBpbiBhIHRoaWNrIHNoZWxsIG9mIHNvbGlkIHdhdGVyIGljZSwgd2l0aCBhIGdpYW50IGxpcXVpZCBvY2VhbiBzbG9zaGluZyB1bmRlcm5lYXRoLiBJY2UtUGVuZXRyYXRpbmcgUmFkYXIgc2VuZHMgbG93LWZyZXF1ZW5jeSByYWRpbyB3YXZlcyBzdHJhaWdodCB0aHJvdWdoIHRoZSBpY2UgdG8gbWFwIHRoZSBoaWRkZW4gc2VhLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ1JlYWwtV29ybGQgTGluazogTkFTQVx1MjAxOXMgRXVyb3BhIENsaXBwZXIgY2FycmllcyB0aGUgUkVBU09OIGljZS1wZW5ldHJhdGluZyByYWRhci4nLFxuICAgIGFjY2VudENvbG9yOiAnIzIyZDNlZScsXG4gIH0sXG4gIGNyeW9fY29sZDoge1xuICAgIGlkOiAnY3J5b19jb2xkJyxcbiAgICB0aXRsZTogJ05ldyBIYXphcmQ6IERlZXAgU3BhY2UgQ3J5by1GcmVlemUnLFxuICAgIHN1YnRpdGxlOiAnS2VlcGluZyBXYXJtIGF0IC0xODAgXHUwMEIwQycsXG4gICAgYm9keTogJ091dCBhdCBTYXR1cm4gYW5kIGJleW9uZCwgc3VubGlnaHQgaXMgbGVzcyB0aGFuIDElIGFzIGJyaWdodCBhcyBFYXJ0aCBhbmQgdGVtcGVyYXR1cmVzIHBsdW5nZSBiZWxvdyAtMTgwIFx1MDBCMEMuIFdyYXAgeW91ciBwcm9iZSB3aXRoIFRoZXJtYWwgQ3J5by1CbGFua2V0cyBzbyBpdHMgYmF0dGVyaWVzIGFuZCBpbnN0cnVtZW50cyBkbyBub3QgZnJlZXplIScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTogJ1JlYWwtV29ybGQgTGluazogQ2Fzc2luaSBhbmQgTmV3IEhvcml6b25zIHVzZWQgZ29sZCBNdWx0aS1MYXllciBJbnN1bGF0aW9uIGJsYW5rZXRzIGxpa2UgYSBzcGFjZSB0aGVybW9zLicsXG4gICAgYWNjZW50Q29sb3I6ICcjNjBhNWZhJyxcbiAgfSxcbiAgdGl0YW5fZHJvbmU6IHtcbiAgICBpZDogJ3RpdGFuX2Ryb25lJyxcbiAgICB0aXRsZTogJ05ldyBJbnN0cnVtZW50OiBOdWNsZWFyIFJvdG9yY3JhZnQgRHJvbmUnLFxuICAgIHN1YnRpdGxlOiAnRmx5aW5nIG9uIGFuIEFsaWVuIE1vb24nLFxuICAgIGJvZHk6ICdTYXR1cm5cdTIwMTlzIG1vb24gVGl0YW4gaGFzIHRoaWNrIGFpciBhbmQgbG93IGdyYXZpdHlcdTIwMTRwZXJmZWN0IGZvciBmbHlpbmchIEEgTnVjbGVhciBSb3RvcmNyYWZ0IERyb25lIGNhbiBob3AgYmV0d2VlbiBvcmdhbmljIHNhbmQgZHVuZXMgYW5kIGljeSBjcmF0ZXJzLCBjb2xsZWN0aW5nIHNhbXBsZXMgbm8gb3JiaXRlciBjb3VsZCB0b3VjaC4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6ICdSZWFsLVdvcmxkIExpbms6IE5BU0FcdTIwMTlzIERyYWdvbmZseSBtaXNzaW9uIGlzIHNlbmRpbmcgYW4gOC1yb3RvciBudWNsZWFyIG9jdG9jb3B0ZXIgdG8gVGl0YW4uJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmNDcyYjYnLFxuICB9LFxufTtcbiIsICJpbXBvcnQgeyBNaXNzaW9uQnJpZWYgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkJyaWVmW10gPSBbXG4gIHtcbiAgICBpZDogJ20wMV9tb29uJyxcbiAgICBpbmRleDogMSxcbiAgICB0aXRsZTogJ0x1bmFyIFJlY29ubmFpc3NhbmNlJyxcbiAgICB0YXJnZXRCb2R5OiAnRWFydGhcdTIwMTlzIE1vb24nLFxuICAgIGRpc3RhbmNlQVU6ICcxLjAgQVUnLFxuICAgIHNvbGFyRmFjdG9yOiAxLjAsXG4gICAgbWF4TWFzc0tnOiAzNTAsXG4gICAgcmVxdWlyZWRDb21tc1RpZXI6IDEsXG4gICAgcmVxdWlyZWRDb21wb25lbnRzOiBbJ3NwZWN0cm9tZXRlciddLFxuICAgIGhhemFyZHM6IFtdLFxuICAgIGludHJvZHVjZXNDb25jZXB0czogW10sXG4gICAgYnJpZWZTdW1tYXJ5OlxuICAgICAgJ0Rlc2lnbiB5b3VyIGZpcnN0IGx1bmFyIG9yYml0ZXIhIE1hcCB3YXRlciBpY2UgbG9ja2VkIGluc2lkZSBzaGFkb3dlZCBjcmF0ZXJzIGF0IHRoZSBNb29uXHUyMDE5cyBTb3V0aCBQb2xlIGFuZCBiZWFtIHRoZSBmaW5kaW5ncyBiYWNrIHRvIEVhcnRoLicsXG4gICAgZW5naW5lZXJpbmdUaXA6XG4gICAgICAnU3VubGlnaHQgaXMgZnVsbCBzdHJlbmd0aCAoMTAwJSkuIE9uZSBTb2xhciBBcnJheSBXaW5nLCBhIE1lZGl1bS1HYWluIEFudGVubmEsIGFuZCBhbiBJbWFnaW5nIFNwZWN0cm9tZXRlciB3aWxsIGtlZXAgeW91IGxpZ2h0IGFuZCBwb3dlcmVkIScsXG4gICAgcmVhbE1pc3Npb25OYW1lOiAnTHVuYXIgUmVjb25uYWlzc2FuY2UgT3JiaXRlciAoTFJPKScsXG4gICAgcmVhbE1pc3Npb25TdW1tYXJ5OlxuICAgICAgJ0xhdW5jaGVkIGluIDIwMDksIExSTyBoYXMgbWFwcGVkIHRoZSBlbnRpcmUgTW9vbiBpbiBoaWdoIGRldGFpbCBhbmQgaGVscGVkIGxvY2F0ZSBwZXJtYW5lbnRseSBzaGFkb3dlZCBwb2xhciBpY2UgZm9yIGZ1dHVyZSBBcnRlbWlzIGFzdHJvbmF1dHMuJyxcbiAgICBwbGFuZXRWaXN1YWw6IHtcbiAgICAgIHByaW1hcnk6ICcjY2JkNWUxJyxcbiAgICAgIHNlY29uZGFyeTogJyM2NDc0OGInLFxuICAgICAgYXRtb3NwaGVyZTogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xNiknLFxuICAgICAgaGF6YXJkRng6ICdub25lJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMDJfdmVudXMnLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnVmVudXMgQ2xvdWQtUGllcmNlcicsXG4gICAgdGFyZ2V0Qm9keTogJ1ZlbnVzJyxcbiAgICBkaXN0YW5jZUFVOiAnMC43MiBBVScsXG4gICAgc29sYXJGYWN0b3I6IDEuNixcbiAgICBtYXhNYXNzS2c6IDQyMCxcbiAgICByZXF1aXJlZENvbW1zVGllcjogMSxcbiAgICByZXF1aXJlZENvbXBvbmVudHM6IFsnc2FyX3JhZGFyJywgJ3NwZWN0cm9tZXRlciddLFxuICAgIGhhemFyZHM6IFsndGhpY2tfY2xvdWRzJ10sXG4gICAgaW50cm9kdWNlc0NvbmNlcHRzOiBbJ3Nhcl9jbG91ZHMnXSxcbiAgICBicmllZlN1bW1hcnk6XG4gICAgICAnVmVudXMgaGlkZXMgaXRzIHZvbGNhbm9lcyBiZW5lYXRoIHRoaWNrLCBvcGFxdWUgc3VsZnVyaWMtYWNpZCBjbG91ZHMuIEJ1aWxkIGEgcmFkYXItbWFwcGluZyBvcmJpdGVyIHRoYXQgY2FuIHBlZXIgc3RyYWlnaHQgdGhyb3VnaCB0aGUgY2xvdWQgZGVjayBhbmQgc2FtcGxlIGl0cyB1cHBlciBhdG1vc3BoZXJlLicsXG4gICAgZW5naW5lZXJpbmdUaXA6XG4gICAgICAnVmVudXMgaXMgY2xvc2VyIHRvIHRoZSBTdW4sIHNvIFNvbGFyIEFycmF5cyBnZW5lcmF0ZSAxNjAlIHBvd2VyISBEb25cdTIwMTl0IGZvcmdldCBTeW50aGV0aWMtQXBlcnR1cmUgUmFkYXIgKFNBUikgdG8gcGllcmNlIHRoZSBjbG91ZHMuJyxcbiAgICByZWFsTWlzc2lvbk5hbWU6ICdNYWdlbGxhbiAmIFZFUklUQVMnLFxuICAgIHJlYWxNaXNzaW9uU3VtbWFyeTpcbiAgICAgICdNYWdlbGxhbiBvcmJpdGVkIFZlbnVzIGZyb20gMTk5MFx1MjAxMzE5OTQgdXNpbmcgU3ludGhldGljLUFwZXJ0dXJlIFJhZGFyIHRvIHBpZXJjZSB0aGUgY2xvdWRzIGFuZCBtYXAgOTglIG9mIHRoZSBwbGFuZXRcdTIwMTlzIHZvbGNhbmljIHRlcnJhaW4uJyxcbiAgICBwbGFuZXRWaXN1YWw6IHtcbiAgICAgIHByaW1hcnk6ICcjZjU5ZTBiJyxcbiAgICAgIHNlY29uZGFyeTogJyNiNDUzMDknLFxuICAgICAgYXRtb3NwaGVyZTogJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjM1KScsXG4gICAgICBoYXphcmRGeDogJ2Nsb3VkcycsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTAzX21lcmN1cnknLFxuICAgIGluZGV4OiAzLFxuICAgIHRpdGxlOiAnTWVyY3VyeSBTb2xhciBTY29yY2hlcicsXG4gICAgdGFyZ2V0Qm9keTogJ01lcmN1cnknLFxuICAgIGRpc3RhbmNlQVU6ICcwLjM5IEFVJyxcbiAgICBzb2xhckZhY3RvcjogMi41LFxuICAgIG1heE1hc3NLZzogNDUwLFxuICAgIHJlcXVpcmVkQ29tbXNUaWVyOiAxLFxuICAgIHJlcXVpcmVkQ29tcG9uZW50czogWydzdW5zaGllbGQnLCAnbWFnbmV0b21ldGVyJywgJ3NwZWN0cm9tZXRlciddLFxuICAgIGhhemFyZHM6IFsnZXh0cmVtZV9oZWF0J10sXG4gICAgaW50cm9kdWNlc0NvbmNlcHRzOiBbJ3N1bnNoaWVsZF9oZWF0J10sXG4gICAgYnJpZWZTdW1tYXJ5OlxuICAgICAgJ0JyYXZlIGJsaXN0ZXJpbmcgc29sYXIgcmFkaWF0aW9uIGF0IHRoZSBpbm5lcm1vc3QgcGxhbmV0ISBNZWFzdXJlIE1lcmN1cnlcdTIwMTlzIHN1cnByaXNpbmcgbWFnbmV0aWMgZmllbGQgYW5kIG1hcCBpdHMgZ2lhbnQgaXJvbi1yaWNoIGNvcmUgd2l0aG91dCBvdmVyaGVhdGluZy4nLFxuICAgIGVuZ2luZWVyaW5nVGlwOlxuICAgICAgJ1NvbGFyIEFycmF5cyBwcm9kdWNlIGEgaHVnZSAyNTAlIHBvd2VyIGhlcmUsIHNvIG9uZSBwYW5lbCBpcyBwbGVudHlcdTIwMTRidXQgYSBDZXJhbWljIFN1bnNoaWVsZCBpcyBtYW5kYXRvcnkgdG8gc3Vydml2ZSB0aGUgaGVhdCEnLFxuICAgIHJlYWxNaXNzaW9uTmFtZTogJ01FU1NFTkdFUiAmIEJlcGlDb2xvbWJvJyxcbiAgICByZWFsTWlzc2lvblN1bW1hcnk6XG4gICAgICAnTUVTU0VOR0VSIGJlY2FtZSB0aGUgZmlyc3QgcHJvYmUgdG8gb3JiaXQgTWVyY3VyeSwgaGlkaW5nIGJlaGluZCBhIGNlcmFtaWMgc3Vuc2hpZWxkIHdoaWxlIGRpc2NvdmVyaW5nIHdhdGVyIGljZSBpbiBpdHMgcG9sYXIgY3JhdGVycy4nLFxuICAgIHBsYW5ldFZpc3VhbDoge1xuICAgICAgcHJpbWFyeTogJyM5NGEzYjgnLFxuICAgICAgc2Vjb25kYXJ5OiAnIzQ3NTU2OScsXG4gICAgICBhdG1vc3BoZXJlOiAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMzUpJyxcbiAgICAgIGhhemFyZEZ4OiAnaGVhdCcsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTA0X21hcnMnLFxuICAgIGluZGV4OiA0LFxuICAgIHRpdGxlOiAnTWFycyBBdG1vc3BoZXJlICYgU3VyZmFjZScsXG4gICAgdGFyZ2V0Qm9keTogJ01hcnMnLFxuICAgIGRpc3RhbmNlQVU6ICcxLjUyIEFVJyxcbiAgICBzb2xhckZhY3RvcjogMC40NSxcbiAgICBtYXhNYXNzS2c6IDQ4MCxcbiAgICByZXF1aXJlZENvbW1zVGllcjogMSxcbiAgICByZXF1aXJlZENvbXBvbmVudHM6IFsnc3BlY3Ryb21ldGVyJywgJ21hZ25ldG9tZXRlcicsICdwbGFzbWFfZGV0ZWN0b3InXSxcbiAgICBoYXphcmRzOiBbJ2RpbV9zdW5saWdodCddLFxuICAgIGludHJvZHVjZXNDb25jZXB0czogWydkaW1fc3VubGlnaHQnXSxcbiAgICBicmllZlN1bW1hcnk6XG4gICAgICAnSW52ZXN0aWdhdGUgaG93IHRoZSBzb2xhciB3aW5kIHN0cmlwcGVkIGF3YXkgTWFyc1x1MjAxOXMgYW5jaWVudCBhdG1vc3BoZXJlIHdoaWxlIHNjYW5uaW5nIGFuY2llbnQgcml2ZXJiZWRzIGZvciB3YXRlci1iZWFyaW5nIG1pbmVyYWxzLicsXG4gICAgZW5naW5lZXJpbmdUaXA6XG4gICAgICAnU3VubGlnaHQgYXQgTWFycyBpcyBvbmx5IDQ1JSBzdHJlbmd0aCEgUGFpciBtdWx0aXBsZSBTb2xhciBBcnJheXMgb3IgYWRkIGEgSGlnaC1DYXBhY2l0eSBGdWVsIENlbGwgdG8gc3RheSBwb3dlci1wb3NpdGl2ZS4nLFxuICAgIHJlYWxNaXNzaW9uTmFtZTogJ01BVkVOICYgTWFycyBSZWNvbm5haXNzYW5jZSBPcmJpdGVyJyxcbiAgICByZWFsTWlzc2lvblN1bW1hcnk6XG4gICAgICAnTUFWRU4gbWVhc3VyZXMgaG93IHNvbGFyIHBsYXNtYSBzdHJpcHMgTWFyc1x1MjAxOXMgdXBwZXIgYWlyLCB3aGlsZSBNUk9cdTIwMTlzIHNwZWN0cm9tZXRlcnMgc3R1ZHkgYW5jaWVudCBNYXJ0aWFuIGxha2VzIGFuZCBtaW5lcmFscy4nLFxuICAgIHBsYW5ldFZpc3VhbDoge1xuICAgICAgcHJpbWFyeTogJyNlYTU4MGMnLFxuICAgICAgc2Vjb25kYXJ5OiAnIzlhMzQxMicsXG4gICAgICBhdG1vc3BoZXJlOiAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMjUpJyxcbiAgICAgIGhhemFyZEZ4OiAnZHVzdCcsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTA1X2FzdGVyb2lkJyxcbiAgICBpbmRleDogNSxcbiAgICB0aXRsZTogJ0FzdGVyb2lkIEJlbHQgU3VydmV5b3InLFxuICAgIHRhcmdldEJvZHk6ICdDZXJlcyAmIFZlc3RhJyxcbiAgICBkaXN0YW5jZUFVOiAnMi43IEFVJyxcbiAgICBzb2xhckZhY3RvcjogMC4yNSxcbiAgICBtYXhNYXNzS2c6IDUyMCxcbiAgICByZXF1aXJlZENvbW1zVGllcjogMixcbiAgICByZXF1aXJlZENvbXBvbmVudHM6IFsnaGlnaF9nYWluX2Rpc2gnLCAnc3BlY3Ryb21ldGVyJywgJ3BsYXNtYV9kZXRlY3RvciddLFxuICAgIGhhemFyZHM6IFsnZGltX3N1bmxpZ2h0JywgJ2RlZXBfc3BhY2VfY29tbXMnXSxcbiAgICBpbnRyb2R1Y2VzQ29uY2VwdHM6IFsnZGVlcF9zcGFjZV9ydGcnXSxcbiAgICBicmllZlN1bW1hcnk6XG4gICAgICAnSm91cm5leSBpbnRvIHRoZSBNYWluIEFzdGVyb2lkIEJlbHQgdG8gc3R1ZHkgZHdhcmYgcGxhbmV0IENlcmVzISBBbmFseXplIGl0cyBicmlnaHQgc2FsdCBkZXBvc2l0cywgc2FtcGxlIGNvc21pYyBkdXN0LCBhbmQgbGluayBiYWNrIGFjcm9zcyBkZWVwIHNwYWNlLicsXG4gICAgZW5naW5lZXJpbmdUaXA6XG4gICAgICAnU3VubGlnaHQgZHJvcHMgdG8gMjUlIGhlcmUgYW5kIE1lZGl1bS1HYWluIEFudGVubmFzIHdvblx1MjAxOXQgcmVhY2ggRWFydGguIFVwZ3JhZGUgdG8gYSBIaWdoLUdhaW4gRGlzaCBhbmQgdHJ5IGFuIFJURyBOdWNsZWFyIEJhdHRlcnkhJyxcbiAgICByZWFsTWlzc2lvbk5hbWU6ICdOQVNBIERhd24gTWlzc2lvbicsXG4gICAgcmVhbE1pc3Npb25TdW1tYXJ5OlxuICAgICAgJ0Rhd24gb3JiaXRlZCBib3RoIGdpYW50IGFzdGVyb2lkIFZlc3RhIGFuZCBkd2FyZiBwbGFuZXQgQ2VyZXMsIHVuY292ZXJpbmcgYnJpZ2h0IHNvZGl1bS1jYXJib25hdGUgc2FsdHMgZnJvbSB1bmRlcmdyb3VuZCBicmluZS4nLFxuICAgIHBsYW5ldFZpc3VhbDoge1xuICAgICAgcHJpbWFyeTogJyM3ODcxNmMnLFxuICAgICAgc2Vjb25kYXJ5OiAnIzQ0NDAzYycsXG4gICAgICBhdG1vc3BoZXJlOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjE0KScsXG4gICAgICBoYXphcmRGeDogJ2R1c3QnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ20wNl9qdXBpdGVyJyxcbiAgICBpbmRleDogNixcbiAgICB0aXRsZTogJ0p1cGl0ZXIgUmFkaWF0aW9uIERpdmVyJyxcbiAgICB0YXJnZXRCb2R5OiAnSnVwaXRlcicsXG4gICAgZGlzdGFuY2VBVTogJzUuMiBBVScsXG4gICAgc29sYXJGYWN0b3I6IDAuMDUsXG4gICAgbWF4TWFzc0tnOiA2ODAsXG4gICAgcmVxdWlyZWRDb21tc1RpZXI6IDIsXG4gICAgcmVxdWlyZWRDb21wb25lbnRzOiBbJ3JhZF92YXVsdCcsICdoaWdoX2dhaW5fZGlzaCcsICdtYWduZXRvbWV0ZXInLCAncGxhc21hX2RldGVjdG9yJ10sXG4gICAgaGF6YXJkczogWydpbnRlbnNlX3JhZGlhdGlvbicsICdkZWVwX3NwYWNlX2NvbW1zJ10sXG4gICAgaW50cm9kdWNlc0NvbmNlcHRzOiBbJ3JhZGlhdGlvbl92YXVsdCddLFxuICAgIGJyaWVmU3VtbWFyeTpcbiAgICAgICdEaXZlIGJlbmVhdGggSnVwaXRlclx1MjAxOXMgZmllcmNlIHJhZGlhdGlvbiBiZWx0cyB0byBtYXAgdGhlIGtpbmcgb2YgcGxhbmV0c1x1MjAxOSBjb2xvc3NhbCBtYWduZXRpYyBmaWVsZCBhbmQgY3JhY2tsaW5nIHBvbGFyIGF1cm9yYXMuJyxcbiAgICBlbmdpbmVlcmluZ1RpcDpcbiAgICAgICdTdW5saWdodCBpcyBvbmx5IDUlIGhlcmVcdTIwMTRTb2xhciBBcnJheXMgYmFyZWx5IHRyaWNrbGUhIFJlbHkgb24gUlRHIE51Y2xlYXIgQmF0dGVyaWVzIChvciBSVEcgKyBGdWVsIENlbGwpIGFuZCBzaGllbGQgeW91ciBidXMgd2l0aCBhIFRpdGFuaXVtIFJhZGlhdGlvbiBWYXVsdC4nLFxuICAgIHJlYWxNaXNzaW9uTmFtZTogJ05BU0EgSnVubyBNaXNzaW9uJyxcbiAgICByZWFsTWlzc2lvblN1bW1hcnk6XG4gICAgICAnSnVubyBsb29wcyBpbiBwb2xhciBvcmJpdHMgYXJvdW5kIEp1cGl0ZXIsIHByb3RlY3RlZCBieSBhIDIwMCBrZyB0aXRhbml1bSB2YXVsdCB3aGlsZSBtZWFzdXJpbmcgZ3Jhdml0eSwgbWFnbmV0aWMgZmllbGRzLCBhbmQgc3dpcmxpbmcgY3ljbG9uZXMuJyxcbiAgICBwbGFuZXRWaXN1YWw6IHtcbiAgICAgIHByaW1hcnk6ICcjZDk3NzA2JyxcbiAgICAgIHNlY29uZGFyeTogJyM5MjQwMGUnLFxuICAgICAgYXRtb3NwaGVyZTogJ3JnYmEoMjQ0LCA2MywgOTQsIDAuMzApJyxcbiAgICAgIGhhemFyZEZ4OiAncmFkaWF0aW9uJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMDdfZXVyb3BhJyxcbiAgICBpbmRleDogNyxcbiAgICB0aXRsZTogJ0V1cm9wYSBJY2UtT2NlYW4gRXhwbG9yZXInLFxuICAgIHRhcmdldEJvZHk6ICdFdXJvcGEnLFxuICAgIGRpc3RhbmNlQVU6ICc1LjIgQVUnLFxuICAgIHNvbGFyRmFjdG9yOiAwLjA1LFxuICAgIG1heE1hc3NLZzogODIwLFxuICAgIHJlcXVpcmVkQ29tbXNUaWVyOiAyLFxuICAgIHJlcXVpcmVkQ29tcG9uZW50czogWydyYWRfdmF1bHQnLCAnaGlnaF9nYWluX2Rpc2gnLCAnaWNlX3JhZGFyJywgJ21hZ25ldG9tZXRlcicsICdzcGVjdHJvbWV0ZXInXSxcbiAgICBoYXphcmRzOiBbJ2ludGVuc2VfcmFkaWF0aW9uJywgJ3N1YnN1cmZhY2VfaWNlJywgJ2RlZXBfc3BhY2VfY29tbXMnXSxcbiAgICBpbnRyb2R1Y2VzQ29uY2VwdHM6IFsnaWNlX3JhZGFyJ10sXG4gICAgYnJpZWZTdW1tYXJ5OlxuICAgICAgJ1NraW0gb3ZlciBKdXBpdGVyXHUyMDE5cyBpY3kgbW9vbiBFdXJvcGEhIFBpZXJjZSBraWxvbWV0ZXJzIG9mIHNvbGlkIGljZSB3aXRoIHJhZGFyLCBkZXRlY3Qgc2FsdHkgb2NlYW4gY3VycmVudHMgd2l0aCBhIG1hZ25ldG9tZXRlciwgYW5kIHN1cnZpdmUgaW50ZW5zZSByYWRpYXRpb24uJyxcbiAgICBlbmdpbmVlcmluZ1RpcDpcbiAgICAgICdIZWF2eSBzY2llbmNlIHBheWxvYWQhIFBhY2sgdHdvIFJURyBOdWNsZWFyIEJhdHRlcmllcywgYSBUaXRhbml1bSBSYWRpYXRpb24gVmF1bHQsIEljZS1QZW5ldHJhdGluZyBSYWRhciwgTWFnbmV0b21ldGVyLCBTcGVjdHJvbWV0ZXIsIGFuZCBIaWdoLUdhaW4gRGlzaC4nLFxuICAgIHJlYWxNaXNzaW9uTmFtZTogJ05BU0EgRXVyb3BhIENsaXBwZXInLFxuICAgIHJlYWxNaXNzaW9uU3VtbWFyeTpcbiAgICAgICdFdXJvcGEgQ2xpcHBlciBjYXJyaWVzIG5pbmUgaW5zdHJ1bWVudHNcdTIwMTRpbmNsdWRpbmcgaWNlLXBlbmV0cmF0aW5nIHJhZGFyIGFuZCBtYWduZXRvbWV0ZXJzXHUyMDE0dG8gdGVzdCB3aGV0aGVyIEV1cm9wYVx1MjAxOXMgaGlkZGVuIG9jZWFuIGNvdWxkIHN1cHBvcnQgbGlmZS4nLFxuICAgIHBsYW5ldFZpc3VhbDoge1xuICAgICAgcHJpbWFyeTogJyNlMGYyZmUnLFxuICAgICAgc2Vjb25kYXJ5OiAnIzdkZDNmYycsXG4gICAgICBhdG1vc3BoZXJlOiAncmdiYSgzNCwgMjExLCAyMzgsIDAuMzIpJyxcbiAgICAgIGhhemFyZEZ4OiAnaWNlJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMDhfc2F0dXJuJyxcbiAgICBpbmRleDogOCxcbiAgICB0aXRsZTogJ1NhdHVybiBSaW5nICYgTWFnbmV0b3NwaGVyZScsXG4gICAgdGFyZ2V0Qm9keTogJ1NhdHVybicsXG4gICAgZGlzdGFuY2VBVTogJzkuNSBBVScsXG4gICAgc29sYXJGYWN0b3I6IDAuMDEsXG4gICAgbWF4TWFzc0tnOiA2ODAsXG4gICAgcmVxdWlyZWRDb21tc1RpZXI6IDIsXG4gICAgcmVxdWlyZWRDb21wb25lbnRzOiBbJ2NyeW9faW5zdWxhdGlvbicsICdoaWdoX2dhaW5fZGlzaCcsICdwbGFzbWFfZGV0ZWN0b3InLCAnbWFnbmV0b21ldGVyJywgJ3NwZWN0cm9tZXRlciddLFxuICAgIGhhemFyZHM6IFsnZXh0cmVtZV9jb2xkJywgJ2RlZXBfc3BhY2VfY29tbXMnXSxcbiAgICBpbnRyb2R1Y2VzQ29uY2VwdHM6IFsnY3J5b19jb2xkJ10sXG4gICAgYnJpZWZTdW1tYXJ5OlxuICAgICAgJ1RocmVhZCB0aGUgZ2FwIGJldHdlZW4gU2F0dXJuIGFuZCBpdHMgaWN5IHJpbmdzISBTYW1wbGUgbWljcm9zY29waWMgcmluZyBkdXN0LCBtZWFzdXJlIFNhdHVyblx1MjAxOXMgbWFnbmV0aWMgZmllbGQsIGFuZCBrZWVwIHlvdXIgZWxlY3Ryb25pY3Mgd2FybSBpbiBkZWVwIGZyZWV6ZS4nLFxuICAgIGVuZ2luZWVyaW5nVGlwOlxuICAgICAgJ1N1bmxpZ2h0IGlzIGRvd24gdG8gMSUuIFVzZSB0d28gUlRHIE51Y2xlYXIgQmF0dGVyaWVzIGFuZCB3cmFwIHRoZSBwcm9iZSBpbiBUaGVybWFsIENyeW8tQmxhbmtldHMgdG8gZmlnaHQgLTE4MCBcdTAwQjBDIGNvbGQuJyxcbiAgICByZWFsTWlzc2lvbk5hbWU6ICdDYXNzaW5pLUh1eWdlbnMgTWlzc2lvbicsXG4gICAgcmVhbE1pc3Npb25TdW1tYXJ5OlxuICAgICAgJ0Nhc3Npbmkgc3BlbnQgMTMgeWVhcnMgZXhwbG9yaW5nIFNhdHVybiwgaXRzIHJpbmdzLCBhbmQgaWN5IG1vb25zXHUyMDE0ZGlzY292ZXJpbmcgd2F0ZXItaWNlIGdleXNlcnMgZXJ1cHRpbmcgZnJvbSBFbmNlbGFkdXMuJyxcbiAgICBwbGFuZXRWaXN1YWw6IHtcbiAgICAgIHByaW1hcnk6ICcjZmRlNjhhJyxcbiAgICAgIHNlY29uZGFyeTogJyNjYThhMDQnLFxuICAgICAgYXRtb3NwaGVyZTogJ3JnYmEoOTYsIDE2NSwgMjUwLCAwLjI1KScsXG4gICAgICBoYXNSaW5nczogdHJ1ZSxcbiAgICAgIHJpbmdDb2xvcjogJ3JnYmEoMjUzLCAyMzAsIDEzOCwgMC41NSknLFxuICAgICAgaGF6YXJkRng6ICdyaW5ncycsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTA5X3RpdGFuJyxcbiAgICBpbmRleDogOSxcbiAgICB0aXRsZTogJ1RpdGFuIE51Y2xlYXIgRHJvbmUnLFxuICAgIHRhcmdldEJvZHk6ICdUaXRhbicsXG4gICAgZGlzdGFuY2VBVTogJzkuNSBBVScsXG4gICAgc29sYXJGYWN0b3I6IDAuMDEsXG4gICAgbWF4TWFzc0tnOiA3ODAsXG4gICAgcmVxdWlyZWRDb21tc1RpZXI6IDIsXG4gICAgcmVxdWlyZWRDb21wb25lbnRzOiBbJ2NyeW9faW5zdWxhdGlvbicsICdoaWdoX2dhaW5fZGlzaCcsICdudWNsZWFyX2Ryb25lJywgJ3NwZWN0cm9tZXRlciddLFxuICAgIGhhemFyZHM6IFsnZXh0cmVtZV9jb2xkJywgJ3RoaWNrX2F0bW9zcGhlcmUnLCAnZGVlcF9zcGFjZV9jb21tcyddLFxuICAgIGludHJvZHVjZXNDb25jZXB0czogWyd0aXRhbl9kcm9uZSddLFxuICAgIGJyaWVmU3VtbWFyeTpcbiAgICAgICdEZXBsb3kgYW4gYWVyaWFsIGV4cGxvcmVyIHRvIFNhdHVyblx1MjAxOXMgbGFyZ2VzdCBtb29uISBDYXJyeSBhIE51Y2xlYXIgUm90b3JjcmFmdCBEcm9uZSB0aHJvdWdoIFRpdGFuXHUyMDE5cyBmcmVlemluZyBvcmFuZ2UgaGF6ZSB0byBzYW1wbGUgb3JnYW5pYyBkdW5lcyBhbmQgbWV0aGFuZSBsYWtlcy4nLFxuICAgIGVuZ2luZWVyaW5nVGlwOlxuICAgICAgJ1RoZSBOdWNsZWFyIFJvdG9yY3JhZnQgRHJvbmUgaXMgaGVhdnkgKDE4MCBrZykgYW5kIHBvd2VyLWh1bmdyeSAoLTkwIFcpLiBCYWxhbmNlIGl0IGNhcmVmdWxseSB3aXRoIHR3byBSVEdzLCBDcnlvLUJsYW5rZXRzLCBIaWdoLUdhaW4gRGlzaCwgYW5kIGEgU3BlY3Ryb21ldGVyLicsXG4gICAgcmVhbE1pc3Npb25OYW1lOiAnTkFTQSBEcmFnb25mbHkgTWlzc2lvbicsXG4gICAgcmVhbE1pc3Npb25TdW1tYXJ5OlxuICAgICAgJ0RyYWdvbmZseSBpcyBhbiA4LXJvdG9yIG51Y2xlYXIgZHJvbmUgYnVpbHQgdG8gZmx5IGFjcm9zcyBUaXRhblx1MjAxOXMgZGVuc2UgYXRtb3NwaGVyZSBhbmQgaW52ZXN0aWdhdGUgcHJlYmlvdGljIGNoZW1pc3RyeS4nLFxuICAgIHBsYW5ldFZpc3VhbDoge1xuICAgICAgcHJpbWFyeTogJyNmOTczMTYnLFxuICAgICAgc2Vjb25kYXJ5OiAnI2MyNDEwYycsXG4gICAgICBhdG1vc3BoZXJlOiAncmdiYSgyNTEsIDE0NiwgNjAsIDAuNDUpJyxcbiAgICAgIGhhemFyZEZ4OiAnaGF6ZScsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTEwX25lcHR1bmUnLFxuICAgIGluZGV4OiAxMCxcbiAgICB0aXRsZTogJ05lcHR1bmUgJiBLdWlwZXIgVm95YWdlcicsXG4gICAgdGFyZ2V0Qm9keTogJ05lcHR1bmUgJiBLdWlwZXIgQmVsdCcsXG4gICAgZGlzdGFuY2VBVTogJzMwLjAgQVUnLFxuICAgIHNvbGFyRmFjdG9yOiAwLjAwMSxcbiAgICBtYXhNYXNzS2c6IDg2MCxcbiAgICByZXF1aXJlZENvbW1zVGllcjogMixcbiAgICByZXF1aXJlZENvbXBvbmVudHM6IFtcbiAgICAgICdjcnlvX2luc3VsYXRpb24nLFxuICAgICAgJ3JhZF92YXVsdCcsXG4gICAgICAnaGlnaF9nYWluX2Rpc2gnLFxuICAgICAgJ21hZ25ldG9tZXRlcicsXG4gICAgICAncGxhc21hX2RldGVjdG9yJyxcbiAgICAgICdzcGVjdHJvbWV0ZXInLFxuICAgIF0sXG4gICAgaGF6YXJkczogWydleHRyZW1lX2NvbGQnLCAnaW50ZW5zZV9yYWRpYXRpb24nLCAnZGVlcF9zcGFjZV9jb21tcyddLFxuICAgIGludHJvZHVjZXNDb25jZXB0czogW10sXG4gICAgYnJpZWZTdW1tYXJ5OlxuICAgICAgJ1lvdXIgZmxhZ3NoaXAgbWFzdGVycGllY2UhIEVuZ2luZWVyIGFuIHVsdHJhLWVuZHVyYW5jZSBkZWVwLXNwYWNlIHByb2JlIHRvIHN1cnZpdmUgZnJlZXppbmcgZGFyayBzcGFjZSBhbmQgY29zbWljIHJhZGlhdGlvbiB3aGlsZSBzdHVkeWluZyBOZXB0dW5lLCBUcml0b24sIGFuZCB0aGUgaWN5IEt1aXBlciBCZWx0LicsXG4gICAgZW5naW5lZXJpbmdUaXA6XG4gICAgICAnWmVybyB1c2VmdWwgc3VubGlnaHQgKDAuMSUpISBDb21iaW5lIGJvdGggQ3J5by1CbGFua2V0cyBhbmQgYSBSYWRpYXRpb24gVmF1bHQsIGR1YWwgUlRHIE51Y2xlYXIgQmF0dGVyaWVzLCBIaWdoLUdhaW4gRGlzaCwgYW5kIHlvdXIgZnVsbCBzY2llbmNlIHN1aXRlIHVuZGVyIDg2MCBrZy4nLFxuICAgIHJlYWxNaXNzaW9uTmFtZTogJ1ZveWFnZXIgMiAmIE5ldyBIb3Jpem9ucycsXG4gICAgcmVhbE1pc3Npb25TdW1tYXJ5OlxuICAgICAgJ1ZveWFnZXIgMiBpcyB0aGUgb25seSBzcGFjZWNyYWZ0IHRvIHZpc2l0IE5lcHR1bmUsIHdoaWxlIE5ldyBIb3Jpem9ucyBmbGV3IHBhc3QgUGx1dG8gYW5kIEFycm9rb3RoIGluIHRoZSBmcm96ZW4gS3VpcGVyIEJlbHQuJyxcbiAgICBwbGFuZXRWaXN1YWw6IHtcbiAgICAgIHByaW1hcnk6ICcjMjU2M2ViJyxcbiAgICAgIHNlY29uZGFyeTogJyMxZTNhOGEnLFxuICAgICAgYXRtb3NwaGVyZTogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQwKScsXG4gICAgICBoYXphcmRGeDogJ2NvbGQnLFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IENPTVBPTkVOVF9NQVAsIEhBWkFSRFMgfSBmcm9tICcuLi9kYXRhL2NvbXBvbmVudHMnO1xuaW1wb3J0IHtcbiAgQ29tcG9uZW50SWQsXG4gIERyeVJ1bkNoZWNrLFxuICBIYXphcmRJZCxcbiAgTWlzc2lvbkJyaWVmLFxuICBQbGFjZWRNb2R1bGUsXG4gIFByb2JlVGVsZW1ldHJ5LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFZmZlY3RpdmVQb3dlclcoY29tcG9uZW50SWQ6IENvbXBvbmVudElkLCBtaXNzaW9uOiBNaXNzaW9uQnJpZWYpOiBudW1iZXIge1xuICBjb25zdCBkZWYgPSBDT01QT05FTlRfTUFQW2NvbXBvbmVudElkXTtcbiAgaWYgKCFkZWYpIHJldHVybiAwO1xuICBpZiAoZGVmLnNvbGFyU2NhbGVkICYmIGRlZi5wb3dlclcgPiAwKSB7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoZGVmLnBvd2VyVyAqIG1pc3Npb24uc29sYXJGYWN0b3IpO1xuICB9XG4gIHJldHVybiBkZWYucG93ZXJXO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVRlbGVtZXRyeShtb2R1bGVzOiBQbGFjZWRNb2R1bGVbXSwgbWlzc2lvbjogTWlzc2lvbkJyaWVmKTogUHJvYmVUZWxlbWV0cnkge1xuICBsZXQgdG90YWxNYXNzS2cgPSAwO1xuICBsZXQgcG93ZXJHZW5lcmF0ZWRXID0gMDtcbiAgbGV0IHBvd2VyQ29uc3VtZWRXID0gMDtcbiAgbGV0IGNvbW1zVGllcjogMCB8IDEgfCAyID0gMDtcblxuICBjb25zdCBpbnN0YWxsZWRJZHMgPSBuZXcgU2V0PENvbXBvbmVudElkPigpO1xuICBjb25zdCBtaXRpZ2F0ZWRIYXphcmRzID0gbmV3IFNldDxIYXphcmRJZD4oKTtcblxuICBmb3IgKGNvbnN0IG1vZCBvZiBtb2R1bGVzKSB7XG4gICAgY29uc3QgZGVmID0gQ09NUE9ORU5UX01BUFttb2QuY29tcG9uZW50SWRdO1xuICAgIGlmICghZGVmKSBjb250aW51ZTtcbiAgICBpbnN0YWxsZWRJZHMuYWRkKG1vZC5jb21wb25lbnRJZCk7XG4gICAgdG90YWxNYXNzS2cgKz0gZGVmLm1hc3NLZztcblxuICAgIGNvbnN0IGVmZlBvd2VyID0gZ2V0RWZmZWN0aXZlUG93ZXJXKG1vZC5jb21wb25lbnRJZCwgbWlzc2lvbik7XG4gICAgaWYgKGVmZlBvd2VyID49IDApIHtcbiAgICAgIHBvd2VyR2VuZXJhdGVkVyArPSBlZmZQb3dlcjtcbiAgICB9IGVsc2Uge1xuICAgICAgcG93ZXJDb25zdW1lZFcgKz0gTWF0aC5hYnMoZWZmUG93ZXIpO1xuICAgIH1cblxuICAgIGlmIChkZWYuY29tbXNUaWVyICYmIGRlZi5jb21tc1RpZXIgPiBjb21tc1RpZXIpIHtcbiAgICAgIGNvbW1zVGllciA9IGRlZi5jb21tc1RpZXI7XG4gICAgfVxuICAgIGlmIChkZWYubWl0aWdhdGVzKSB7XG4gICAgICBtaXRpZ2F0ZWRIYXphcmRzLmFkZChkZWYubWl0aWdhdGVzKTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBuZXRQb3dlclcgPSBwb3dlckdlbmVyYXRlZFcgLSBwb3dlckNvbnN1bWVkVztcbiAgY29uc3QgbWFzc09rID0gdG90YWxNYXNzS2cgPD0gbWlzc2lvbi5tYXhNYXNzS2c7XG4gIGNvbnN0IHBvd2VyT2sgPSBuZXRQb3dlclcgPj0gMDtcbiAgY29uc3QgY29tbXNPayA9IGNvbW1zVGllciA+PSBtaXNzaW9uLnJlcXVpcmVkQ29tbXNUaWVyO1xuXG4gIGNvbnN0IG1pc3NpbmdSZXF1aXJlZDogQ29tcG9uZW50SWRbXSA9IFtdO1xuICBmb3IgKGNvbnN0IHJlcUlkIG9mIG1pc3Npb24ucmVxdWlyZWRDb21wb25lbnRzKSB7XG4gICAgaWYgKCFpbnN0YWxsZWRJZHMuaGFzKHJlcUlkKSkge1xuICAgICAgbWlzc2luZ1JlcXVpcmVkLnB1c2gocmVxSWQpO1xuICAgIH1cbiAgfVxuXG4gIC8vIEhhemFyZHMgdGhhdCByZXF1aXJlIHNwZWNpZmljIHByb3RlY3Rpb24gb3IgaW5zdHJ1bWVudCBtaXRpZ2F0aW9uXG4gIGNvbnN0IHVubWl0aWdhdGVkSGF6YXJkczogSGF6YXJkSWRbXSA9IFtdO1xuICBmb3IgKGNvbnN0IGggb2YgbWlzc2lvbi5oYXphcmRzKSB7XG4gICAgaWYgKGggPT09ICdleHRyZW1lX2hlYXQnICYmICFtaXRpZ2F0ZWRIYXphcmRzLmhhcygnZXh0cmVtZV9oZWF0JykpIHtcbiAgICAgIHVubWl0aWdhdGVkSGF6YXJkcy5wdXNoKGgpO1xuICAgIH0gZWxzZSBpZiAoaCA9PT0gJ2ludGVuc2VfcmFkaWF0aW9uJyAmJiAhbWl0aWdhdGVkSGF6YXJkcy5oYXMoJ2ludGVuc2VfcmFkaWF0aW9uJykpIHtcbiAgICAgIHVubWl0aWdhdGVkSGF6YXJkcy5wdXNoKGgpO1xuICAgIH0gZWxzZSBpZiAoaCA9PT0gJ2V4dHJlbWVfY29sZCcgJiYgIW1pdGlnYXRlZEhhemFyZHMuaGFzKCdleHRyZW1lX2NvbGQnKSkge1xuICAgICAgdW5taXRpZ2F0ZWRIYXphcmRzLnB1c2goaCk7XG4gICAgfSBlbHNlIGlmIChoID09PSAnZGVlcF9zcGFjZV9jb21tcycgJiYgY29tbXNUaWVyIDwgMikge1xuICAgICAgdW5taXRpZ2F0ZWRIYXphcmRzLnB1c2goaCk7XG4gICAgfSBlbHNlIGlmIChoID09PSAndGhpY2tfY2xvdWRzJyAmJiAhaW5zdGFsbGVkSWRzLmhhcygnc2FyX3JhZGFyJykpIHtcbiAgICAgIHVubWl0aWdhdGVkSGF6YXJkcy5wdXNoKGgpO1xuICAgIH0gZWxzZSBpZiAoaCA9PT0gJ3N1YnN1cmZhY2VfaWNlJyAmJiAhaW5zdGFsbGVkSWRzLmhhcygnaWNlX3JhZGFyJykpIHtcbiAgICAgIHVubWl0aWdhdGVkSGF6YXJkcy5wdXNoKGgpO1xuICAgIH0gZWxzZSBpZiAoaCA9PT0gJ3RoaWNrX2F0bW9zcGhlcmUnICYmICFpbnN0YWxsZWRJZHMuaGFzKCdudWNsZWFyX2Ryb25lJykpIHtcbiAgICAgIHVubWl0aWdhdGVkSGF6YXJkcy5wdXNoKGgpO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHJlYWR5Rm9yTGF1bmNoID1cbiAgICBtYXNzT2sgJiYgcG93ZXJPayAmJiBjb21tc09rICYmIG1pc3NpbmdSZXF1aXJlZC5sZW5ndGggPT09IDAgJiYgdW5taXRpZ2F0ZWRIYXphcmRzLmxlbmd0aCA9PT0gMDtcblxuICByZXR1cm4ge1xuICAgIHRvdGFsTWFzc0tnLFxuICAgIG1heE1hc3NLZzogbWlzc2lvbi5tYXhNYXNzS2csXG4gICAgcG93ZXJHZW5lcmF0ZWRXLFxuICAgIHBvd2VyQ29uc3VtZWRXLFxuICAgIG5ldFBvd2VyVyxcbiAgICBtYXNzT2ssXG4gICAgcG93ZXJPayxcbiAgICBjb21tc1RpZXIsXG4gICAgY29tbXNPayxcbiAgICBtaXNzaW5nUmVxdWlyZWQsXG4gICAgdW5taXRpZ2F0ZWRIYXphcmRzLFxuICAgIG1vZHVsZUNvdW50OiBtb2R1bGVzLmxlbmd0aCxcbiAgICByZWFkeUZvckxhdW5jaCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkRHJ5UnVuQ2hlY2tzKG1vZHVsZXM6IFBsYWNlZE1vZHVsZVtdLCBtaXNzaW9uOiBNaXNzaW9uQnJpZWYpOiB7XG4gIGNoZWNrczogRHJ5UnVuQ2hlY2tbXTtcbiAgcGFzc2VkOiBib29sZWFuO1xuICBzdGFyczogbnVtYmVyO1xuICBzY29yZTogbnVtYmVyO1xuICBzdW1tYXJ5TWVzc2FnZTogc3RyaW5nO1xufSB7XG4gIGNvbnN0IHRlbGVtZXRyeSA9IGNvbXB1dGVUZWxlbWV0cnkobW9kdWxlcywgbWlzc2lvbik7XG4gIGNvbnN0IGluc3RhbGxlZElkcyA9IG5ldyBTZXQobW9kdWxlcy5tYXAoKG0pID0+IG0uY29tcG9uZW50SWQpKTtcbiAgY29uc3QgY2hlY2tzOiBEcnlSdW5DaGVja1tdID0gW107XG5cbiAgLy8gMS4gTGF1bmNoIE1hc3MgQ2hlY2tcbiAgY2hlY2tzLnB1c2goe1xuICAgIGNhdGVnb3J5OiAnbWFzcycsXG4gICAgbGFiZWw6ICdMYXVuY2ggUm9ja2V0IFBheWxvYWQgTGltaXQnLFxuICAgIHBhc3NlZDogdGVsZW1ldHJ5Lm1hc3NPayxcbiAgICBkZXRhaWw6IHRlbGVtZXRyeS5tYXNzT2tcbiAgICAgID8gYFBheWxvYWQgbWFzcyAke3RlbGVtZXRyeS50b3RhbE1hc3NLZ30ga2cgaXMgd2l0aGluIHRoZSAke21pc3Npb24ubWF4TWFzc0tnfSBrZyByb2NrZXQgbGltaXQuYFxuICAgICAgOiBgVG9vIGhlYXZ5ISAke3RlbGVtZXRyeS50b3RhbE1hc3NLZ30ga2cgZXhjZWVkcyB0aGUgJHttaXNzaW9uLm1heE1hc3NLZ30ga2cgcm9ja2V0IGxpbWl0LiBSZW1vdmUgZXh0cmEgbW9kdWxlcyBvciBzd2FwIGxpZ2h0ZXIgcGFydHMuYCxcbiAgfSk7XG5cbiAgLy8gMi4gUG93ZXIgQnVkZ2V0IENoZWNrXG4gIGNoZWNrcy5wdXNoKHtcbiAgICBjYXRlZ29yeTogJ3Bvd2VyJyxcbiAgICBsYWJlbDogYFBvd2VyIEJ1cyBhdCAke21pc3Npb24uZGlzdGFuY2VBVX0gKCR7TWF0aC5yb3VuZChtaXNzaW9uLnNvbGFyRmFjdG9yICogMTAwKX0lIFN1bilgLFxuICAgIHBhc3NlZDogdGVsZW1ldHJ5LnBvd2VyT2ssXG4gICAgZGV0YWlsOiB0ZWxlbWV0cnkucG93ZXJPa1xuICAgICAgPyBgTmV0IHBvd2VyIGlzICske3RlbGVtZXRyeS5uZXRQb3dlcld9IFcgKCR7dGVsZW1ldHJ5LnBvd2VyR2VuZXJhdGVkV30gVyBnZW5lcmF0ZWQgdnMgJHt0ZWxlbWV0cnkucG93ZXJDb25zdW1lZFd9IFcgdXNlZCkuYFxuICAgICAgOiBtaXNzaW9uLnNvbGFyRmFjdG9yIDwgMC4yXG4gICAgICAgID8gYFBvd2VyIGZhaWx1cmUhIFN1bmxpZ2h0IGF0ICR7bWlzc2lvbi50YXJnZXRCb2R5fSBpcyB0b28gZGltIGZvciBTb2xhciBBcnJheXMgYWxvbmUuIEFkZCBhbiBSVEcgTnVjbGVhciBCYXR0ZXJ5IWBcbiAgICAgICAgOiBgUG93ZXIgc2hvcnRhZ2UgKCR7dGVsZW1ldHJ5Lm5ldFBvd2VyV30gVykhIEFkZCBtb3JlIFNvbGFyIEFycmF5cywgYSBGdWVsIENlbGwsIG9yIGFuIFJURyBCYXR0ZXJ5LmAsXG4gIH0pO1xuXG4gIC8vIDMuIENvbW11bmljYXRpb25zIExpbmsgQ2hlY2tcbiAgY29uc3QgbmVlZERlZXAgPSBtaXNzaW9uLnJlcXVpcmVkQ29tbXNUaWVyID09PSAyO1xuICBjaGVja3MucHVzaCh7XG4gICAgY2F0ZWdvcnk6ICdjb21tcycsXG4gICAgbGFiZWw6IG5lZWREZWVwID8gJ0RlZXAgU3BhY2UgTmV0d29yayBMaW5rJyA6ICdQbGFuZXRhcnkgUmFkaW8gRG93bmxpbmsnLFxuICAgIHBhc3NlZDogdGVsZW1ldHJ5LmNvbW1zT2ssXG4gICAgZGV0YWlsOiB0ZWxlbWV0cnkuY29tbXNPa1xuICAgICAgPyBuZWVkRGVlcFxuICAgICAgICA/ICdIaWdoLUdhaW4gRGlzaCBsb2NrZWQgb250byBFYXJ0aFx1MjAxOXMgRGVlcCBTcGFjZSBOZXR3b3JrISdcbiAgICAgICAgOiAnUmFkaW8gYW50ZW5uYSBsb2NrZWQgb250byBFYXJ0aCBncm91bmQgc3RhdGlvbnMhJ1xuICAgICAgOiBuZWVkRGVlcFxuICAgICAgICA/IGBTaWduYWwgbG9zdCBhdCAke21pc3Npb24uZGlzdGFuY2VBVX0hIEluc3RhbGwgYSBIaWdoLUdhaW4gRGlzaCB0byByZWFjaCBFYXJ0aCBmcm9tICR7bWlzc2lvbi50YXJnZXRCb2R5fS5gXG4gICAgICAgIDogJ05vIHJhZGlvIGxpbmshIEFkZCBhIE1lZGl1bS1HYWluIEFudGVubmEgb3IgSGlnaC1HYWluIERpc2ggc28gdGhlIHByb2JlIGNhbiBzZW5kIGRhdGEgaG9tZS4nLFxuICB9KTtcblxuICAvLyA0LiBFbnZpcm9ubWVudGFsIEhhemFyZCBTdXJ2aXZhbCBDaGVja3NcbiAgZm9yIChjb25zdCBoYXphcmRJZCBvZiBtaXNzaW9uLmhhemFyZHMpIHtcbiAgICBpZiAoaGF6YXJkSWQgPT09ICdkaW1fc3VubGlnaHQnIHx8IGhhemFyZElkID09PSAnZGVlcF9zcGFjZV9jb21tcycpIGNvbnRpbnVlO1xuICAgIGNvbnN0IGhEZWYgPSBIQVpBUkRTW2hhemFyZElkXTtcbiAgICBjb25zdCBzdXJ2aXZlZCA9ICF0ZWxlbWV0cnkudW5taXRpZ2F0ZWRIYXphcmRzLmluY2x1ZGVzKGhhemFyZElkKTtcbiAgICBsZXQgZmFpbFRleHQgPSBgJHtoRGVmLm5hbWV9IGRhbWFnZWQgdGhlIG1pc3Npb24hICR7aERlZi5zb2x1dGlvbkhpbnR9YDtcbiAgICBpZiAoaGF6YXJkSWQgPT09ICdleHRyZW1lX2hlYXQnKSB7XG4gICAgICBmYWlsVGV4dCA9IGBZb3VyIHByb2JlIG92ZXJoZWF0ZWQgbmVhciAke21pc3Npb24udGFyZ2V0Qm9keX1cdTIwMTRhZGQgYSBDZXJhbWljIFN1bnNoaWVsZCFgO1xuICAgIH0gZWxzZSBpZiAoaGF6YXJkSWQgPT09ICdpbnRlbnNlX3JhZGlhdGlvbicpIHtcbiAgICAgIGZhaWxUZXh0ID0gYEhpZ2gtZW5lcmd5IHJhZGlhdGlvbiBzY3JhbWJsZWQgdGhlIGZsaWdodCBjb21wdXRlciBhdCAke21pc3Npb24udGFyZ2V0Qm9keX1cdTIwMTRhZGQgYSBUaXRhbml1bSBSYWRpYXRpb24gVmF1bHQhYDtcbiAgICB9IGVsc2UgaWYgKGhhemFyZElkID09PSAnZXh0cmVtZV9jb2xkJykge1xuICAgICAgZmFpbFRleHQgPSBgU3lzdGVtcyBmcm96ZSBzb2xpZCBpbiAtMTgwIFx1MDBCMEMgc3BhY2VcdTIwMTR3cmFwIHRoZSBidXMgd2l0aCBUaGVybWFsIENyeW8tQmxhbmtldHMhYDtcbiAgICB9IGVsc2UgaWYgKGhhemFyZElkID09PSAndGhpY2tfY2xvdWRzJykge1xuICAgICAgZmFpbFRleHQgPSBgTm9ybWFsIHNlbnNvcnMgY291bGRuJ3Qgc2VlIHRocm91Z2ggJHttaXNzaW9uLnRhcmdldEJvZHl9J3MgY2xvdWRzXHUyMDE0ZXF1aXAgU3ludGhldGljLUFwZXJ0dXJlIFJhZGFyIChTQVIpIWA7XG4gICAgfSBlbHNlIGlmIChoYXphcmRJZCA9PT0gJ3N1YnN1cmZhY2VfaWNlJykge1xuICAgICAgZmFpbFRleHQgPSBgQ291bGQgbm90IHNjYW4gYmVuZWF0aCBFdXJvcGEncyBmcm96ZW4gc2hlbGxcdTIwMTRlcXVpcCBJY2UtUGVuZXRyYXRpbmcgUmFkYXIhYDtcbiAgICB9IGVsc2UgaWYgKGhhemFyZElkID09PSAndGhpY2tfYXRtb3NwaGVyZScpIHtcbiAgICAgIGZhaWxUZXh0ID0gYE9yYml0ZXIgY291bGRuJ3Qgc2FtcGxlIFRpdGFuJ3Mgc3VyZmFjZSBkdW5lc1x1MjAxNHBhY2sgYSBOdWNsZWFyIFJvdG9yY3JhZnQgRHJvbmUhYDtcbiAgICB9XG5cbiAgICBjaGVja3MucHVzaCh7XG4gICAgICBjYXRlZ29yeTogJ2hhemFyZCcsXG4gICAgICBsYWJlbDogYEhhemFyZDogJHtoRGVmLm5hbWV9YCxcbiAgICAgIHBhc3NlZDogc3Vydml2ZWQsXG4gICAgICBkZXRhaWw6IHN1cnZpdmVkXG4gICAgICAgID8gYFByb3RlY3RlZCEgUHJvYmUgaGFuZGxlZCAke2hEZWYubmFtZS50b0xvd2VyQ2FzZSgpfSB3aXRoIG5vbWluYWwgdGVtcGVyYXR1cmVzIGFuZCB0ZWxlbWV0cnkuYFxuICAgICAgICA6IGZhaWxUZXh0LFxuICAgIH0pO1xuICB9XG5cbiAgLy8gNS4gUmVxdWlyZWQgU2NpZW5jZSBJbnN0cnVtZW50cyBDaGVja1xuICBjb25zdCBzY2llbmNlUmVxcyA9IG1pc3Npb24ucmVxdWlyZWRDb21wb25lbnRzLmZpbHRlcihcbiAgICAoaWQpID0+IENPTVBPTkVOVF9NQVBbaWRdPy5jYXRlZ29yeSA9PT0gJ3NjaWVuY2UnLFxuICApO1xuICBjb25zdCBtaXNzaW5nU2NpZW5jZSA9IHNjaWVuY2VSZXFzLmZpbHRlcigoaWQpID0+ICFpbnN0YWxsZWRJZHMuaGFzKGlkKSk7XG4gIGNoZWNrcy5wdXNoKHtcbiAgICBjYXRlZ29yeTogJ3NjaWVuY2UnLFxuICAgIGxhYmVsOiAnTWlzc2lvbiBTY2llbmNlIE9iamVjdGl2ZXMnLFxuICAgIHBhc3NlZDogbWlzc2luZ1NjaWVuY2UubGVuZ3RoID09PSAwLFxuICAgIGRldGFpbDpcbiAgICAgIG1pc3NpbmdTY2llbmNlLmxlbmd0aCA9PT0gMFxuICAgICAgICA/IGBBbGwgJHtzY2llbmNlUmVxcy5sZW5ndGh9IHNjaWVudGlmaWMgaW5zdHJ1bWVudCR7c2NpZW5jZVJlcXMubGVuZ3RoID4gMSA/ICdzJyA6ICcnfSBzY2FubmVkICR7bWlzc2lvbi50YXJnZXRCb2R5fSBjbGVhbmx5IWBcbiAgICAgICAgOiBgTWlzc2luZyByZXF1aXJlZCBpbnN0cnVtZW50JHttaXNzaW5nU2NpZW5jZS5sZW5ndGggPiAxID8gJ3MnIDogJyd9OiAke21pc3NpbmdTY2llbmNlXG4gICAgICAgICAgICAubWFwKChpZCkgPT4gQ09NUE9ORU5UX01BUFtpZF0ubmFtZSlcbiAgICAgICAgICAgIC5qb2luKCcsICcpfS5gLFxuICB9KTtcblxuICBjb25zdCBwYXNzZWQgPSBjaGVja3MuZXZlcnkoKGMpID0+IGMucGFzc2VkKTtcblxuICBsZXQgc3RhcnMgPSAwO1xuICBsZXQgc2NvcmUgPSAwO1xuICBpZiAocGFzc2VkKSB7XG4gICAgY29uc3QgbWFzc01hcmdpblJhdGlvID0gTWF0aC5tYXgoMCwgKG1pc3Npb24ubWF4TWFzc0tnIC0gdGVsZW1ldHJ5LnRvdGFsTWFzc0tnKSAvIG1pc3Npb24ubWF4TWFzc0tnKTtcbiAgICBjb25zdCBwb3dlckJvbnVzID0gTWF0aC5taW4oMjAwLCB0ZWxlbWV0cnkubmV0UG93ZXJXICogMik7XG4gICAgc2NvcmUgPSBNYXRoLnJvdW5kKDEwMDAgKyBtYXNzTWFyZ2luUmF0aW8gKiA2MDAgKyBwb3dlckJvbnVzKTtcbiAgICBpZiAobWFzc01hcmdpblJhdGlvID49IDAuMTYgJiYgdGVsZW1ldHJ5Lm5ldFBvd2VyVyA+PSAyNSkge1xuICAgICAgc3RhcnMgPSAzO1xuICAgIH0gZWxzZSBpZiAobWFzc01hcmdpblJhdGlvID49IDAuMDggfHwgdGVsZW1ldHJ5Lm5ldFBvd2VyVyA+PSAxNSkge1xuICAgICAgc3RhcnMgPSAyO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFycyA9IDE7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgZmlyc3RGYWlsID0gY2hlY2tzLmZpbmQoKGMpID0+ICFjLnBhc3NlZCk7XG4gIGNvbnN0IHN1bW1hcnlNZXNzYWdlID0gcGFzc2VkXG4gICAgPyBgTWlzc2lvbiBTdWNjZXNzISBZb3VyIGN1c3RvbSBwcm9iZSBjb25xdWVyZWQgJHttaXNzaW9uLnRhcmdldEJvZHl9IGFuZCBlYXJuZWQgJHtzdGFyc30gU3RhciR7c3RhcnMgPiAxID8gJ3MnIDogJyd9ICgke3Njb3JlfSBwdHMpLmBcbiAgICA6IGZpcnN0RmFpbFxuICAgICAgPyBmaXJzdEZhaWwuZGV0YWlsXG4gICAgICA6ICdEcnktcnVuIGZhaWxlZC4gUmV2aWV3IHlvdXIgcHJvYmUgdGVsZW1ldHJ5IGFuZCB0cnkgYWdhaW4hJztcblxuICByZXR1cm4geyBjaGVja3MsIHBhc3NlZCwgc3RhcnMsIHNjb3JlLCBzdW1tYXJ5TWVzc2FnZSB9O1xufVxuIiwgImltcG9ydCB7IENPTVBPTkVOVF9NQVAgfSBmcm9tICcuLi9kYXRhL2NvbXBvbmVudHMnO1xuaW1wb3J0IHsgQ29tcG9uZW50SWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbi8qKlxuICogRHJhd3MgYSBjcmlzcCBhZXJvc3BhY2UtYmx1ZXByaW50IHZlY3RvciBpY29uIGZvciBhbnkgc3BhY2VjcmFmdCBtb2R1bGVcbiAqIGNlbnRlcmVkIGF0IChjeCwgY3kpIHdpdGggZml0dGluZyByYWRpdXMgYHJgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZHJhd0NvbXBvbmVudFNjaGVtYXRpYyhcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGlkOiBDb21wb25lbnRJZCxcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgcjogbnVtYmVyLFxuICB0aW1lU2VjID0gMCxcbik6IHZvaWQge1xuICBjb25zdCBkZWYgPSBDT01QT05FTlRfTUFQW2lkXTtcbiAgY29uc3QgYWNjZW50ID0gZGVmPy5hY2NlbnRDb2xvciA/PyAnIzM4YmRmOCc7XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBhY2NlbnQ7XG4gIGN0eC5maWxsU3R5bGUgPSBhY2NlbnQ7XG4gIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLjQsIHIgKiAwLjA4NSk7XG4gIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcblxuICBzd2l0Y2ggKGlkKSB7XG4gICAgY2FzZSAnY29yZSc6IHtcbiAgICAgIC8vIE9jdGFnb25hbCBmbGlnaHQgYnVzICsgcHVsc2luZyBDUFUgY29yZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyA0ICsgTWF0aC5QSSAvIDg7XG4gICAgICAgIGNvbnN0IHB4ID0gTWF0aC5jb3MoYSkgKiByICogMC43ODtcbiAgICAgICAgY29uc3QgcHkgPSBNYXRoLnNpbihhKSAqIHIgKiAwLjc4O1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTYpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIHByb2Nlc3NvciBzcXVhcmUgKyBidXMgcGluc1xuICAgICAgY3R4LnN0cm9rZVJlY3QoLXIgKiAwLjM0LCAtciAqIDAuMzQsIHIgKiAwLjY4LCByICogMC42OCk7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGltZVNlYyAqIDMuMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMCwgMjQwLCAyNTUsICR7cHVsc2UudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciAqIDAuMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzb2xhcl9hcnJheSc6IHtcbiAgICAgIC8vIFBob3Rvdm9sdGFpYyB3aW5nIGxhdHRpY2VcbiAgICAgIGNvbnN0IHcgPSByICogMS40ODtcbiAgICAgIGNvbnN0IGggPSByICogMC43ODtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMTYpJztcbiAgICAgIGN0eC5maWxsUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCk7XG4gICAgICBjdHguc3Ryb2tlUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCk7XG4gICAgICAvLyBDZWxsIGdyaWQgbGluZXNcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAtMjsgaSA8PSAyOyBpKyspIHtcbiAgICAgICAgY29uc3QgeCA9IChpIC8gMykgKiAodyAvIDIpO1xuICAgICAgICBjdHgubW92ZVRvKHgsIC1oIC8gMik7XG4gICAgICAgIGN0eC5saW5lVG8oeCwgaCAvIDIpO1xuICAgICAgfVxuICAgICAgY3R4Lm1vdmVUbygtdyAvIDIsIDApO1xuICAgICAgY3R4LmxpbmVUbyh3IC8gMiwgMCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBDZW50ZXIgaGluZ2Ugc3RydXRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnQ7XG4gICAgICBjdHguZmlsbFJlY3QoLXIgKiAwLjEsIC1oIC8gMiAtIHIgKiAwLjE0LCByICogMC4yLCBoICsgciAqIDAuMjgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncnRnX2JhdHRlcnknOiB7XG4gICAgICAvLyBGaW5uZWQgbnVjbGVhciBjeWxpbmRlclxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4xOCknO1xuICAgICAgY3R4LmZpbGxSZWN0KC1yICogMC40NiwgLXIgKiAwLjYyLCByICogMC45MiwgciAqIDEuMjQpO1xuICAgICAgY3R4LnN0cm9rZVJlY3QoLXIgKiAwLjQ2LCAtciAqIDAuNjIsIHIgKiAwLjkyLCByICogMS4yNCk7XG4gICAgICAvLyBSYWRpYXRvciBmaW5zXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gLTI7IGkgPD0gMjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHkgPSBpICogciAqIDAuMjI7XG4gICAgICAgIGN0eC5tb3ZlVG8oLXIgKiAwLjcyLCB5KTtcbiAgICAgICAgY3R4LmxpbmVUbygtciAqIDAuNDYsIHkpO1xuICAgICAgICBjdHgubW92ZVRvKHIgKiAwLjQ2LCB5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhyICogMC43MiwgeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBDb3JlIGdsb3cgZG90XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHIgKiAwLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmdWVsX2NlbGwnOiB7XG4gICAgICAvLyBUd2luIHByZXNzdXJpemVkIHRhbmtzICsgbGlnaHRuaW5nIGdseXBoXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjE2KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KC1yICogMC42MiwgLXIgKiAwLjU2LCByICogMC41MiwgciAqIDEuMTIsIHIgKiAwLjIpO1xuICAgICAgY3R4LnJvdW5kUmVjdChyICogMC4xLCAtciAqIDAuNTYsIHIgKiAwLjUyLCByICogMS4xMiwgciAqIDAuMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtciAqIDAuMSwgLXIgKiAwLjI1KTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuMSwgLXIgKiAwLjI1KTtcbiAgICAgIGN0eC5tb3ZlVG8oLXIgKiAwLjEsIHIgKiAwLjI1KTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuMSwgciAqIDAuMjUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3Vuc2hpZWxkJzoge1xuICAgICAgLy8gTXVsdGktbGF5ZXIgY3VydmVkIGNlcmFtaWMgaGVhdCBzaGllbGRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgciAqIDAuMzUsIHIgKiAwLjg4LCBNYXRoLlBJICogMS4xNSwgTWF0aC5QSSAqIDEuODUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCByICogMC41NSwgciAqIDAuNzQsIE1hdGguUEkgKiAxLjE1LCBNYXRoLlBJICogMS44NSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIHIgKiAwLjc1LCByICogMC42LCBNYXRoLlBJICogMS4xOCwgTWF0aC5QSSAqIDEuODIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gSGVhdCBkZWZsZWN0aW9uIHJheXNcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLXIgKiAwLjQsIC1yICogMC43Mik7XG4gICAgICBjdHgubGluZVRvKC1yICogMC4yNSwgLXIgKiAwLjQ1KTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXIgKiAwLjgpO1xuICAgICAgY3R4LmxpbmVUbygwLCAtciAqIDAuNTIpO1xuICAgICAgY3R4Lm1vdmVUbyhyICogMC40LCAtciAqIDAuNzIpO1xuICAgICAgY3R4LmxpbmVUbyhyICogMC4yNSwgLXIgKiAwLjQ1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3JhZF92YXVsdCc6IHtcbiAgICAgIC8vIFRoaWNrIGFybW9yZWQgaGV4YWdvbmFsIHZhdWx0ICsgdHJlZm9pbCBkb3RcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gMyAtIE1hdGguUEkgLyA2O1xuICAgICAgICBjb25zdCBweCA9IE1hdGguY29zKGEpICogciAqIDAuNzY7XG4gICAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4oYSkgKiByICogMC43NjtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ0LCA2MywgOTQsIDAuMTgpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIHNoaWVsZCByaW5nXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHIgKiAwLjM2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJICogMikgLyAzIC0gTWF0aC5QSSAvIDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhNYXRoLmNvcyhhKSAqIHIgKiAwLjIyLCBNYXRoLnNpbihhKSAqIHIgKiAwLjIyLCByICogMC4wOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnY3J5b19pbnN1bGF0aW9uJzoge1xuICAgICAgLy8gUXVpbHRlZCBkaWFtb25kIHRoZXJtYWwgYmxhbmtldCArIHNub3dmbGFrZSBjZW50ZXJcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg5NiwgMTY1LCAyNTAsIDAuMTYpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXIgKiAwLjc2KTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuNzYsIDApO1xuICAgICAgY3R4LmxpbmVUbygwLCByICogMC43Nik7XG4gICAgICBjdHgubGluZVRvKC1yICogMC43NiwgMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDM7XG4gICAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYSkgKiAtciAqIDAuMzYsIE1hdGguc2luKGEpICogLXIgKiAwLjM2KTtcbiAgICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIHIgKiAwLjM2LCBNYXRoLnNpbihhKSAqIHIgKiAwLjM2KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ21lZF9hbnRlbm5hJzoge1xuICAgICAgLy8gTWFzdCArIGR1YWwgYnJvYWRjYXN0IGFyY3NcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgciAqIDAuNjUpO1xuICAgICAgY3R4LmxpbmVUbygwLCAtciAqIDAuMzUpO1xuICAgICAgY3R4Lm1vdmVUbygtciAqIDAuMzIsIHIgKiAwLjY1KTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuMzIsIHIgKiAwLjY1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgLXIgKiAwLjM1LCByICogMC4xMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgLXIgKiAwLjM1LCByICogMC4zNiwgTWF0aC5QSSAqIDEuMiwgTWF0aC5QSSAqIDEuOCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIC1yICogMC4zNSwgciAqIDAuNTYsIE1hdGguUEkgKiAxLjIyLCBNYXRoLlBJICogMS43OCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdoaWdoX2dhaW5fZGlzaCc6IHtcbiAgICAgIC8vIEdpYW50IHBhcmFib2xpYyBkaXNoICsgZmVlZCBob3JuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMCwgMjQwLCAyNTUsIDAuMTUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgciAqIDAuMSwgciAqIDAuNzYsIE1hdGguUEkgKiAxLjA4LCBNYXRoLlBJICogMS45Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gRmVlZCB0cmlwb2RcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLXIgKiAwLjM4LCByICogMC4wNSk7XG4gICAgICBjdHgubGluZVRvKDAsIC1yICogMC41Nik7XG4gICAgICBjdHgubGluZVRvKHIgKiAwLjM4LCByICogMC4wNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIC1yICogMC41OCwgciAqIDAuMTIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBCYXNlIG1vdW50XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHIgKiAwLjEpO1xuICAgICAgY3R4LmxpbmVUbygwLCByICogMC42Nik7XG4gICAgICBjdHgubW92ZVRvKC1yICogMC4zNSwgciAqIDAuNjYpO1xuICAgICAgY3R4LmxpbmVUbyhyICogMC4zNSwgciAqIDAuNjYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3BlY3Ryb21ldGVyJzoge1xuICAgICAgLy8gT3B0aWNhbCBwcmlzbSArIHNwbGl0IHJhaW5ib3cgcmF5c1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2NywgMTM5LCAyNTAsIDAuMTgpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXIgKiAwLjY1KTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuNjIsIHIgKiAwLjUpO1xuICAgICAgY3R4LmxpbmVUbygtciAqIDAuNjIsIHIgKiAwLjUpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEluY29taW5nICsgZGlzcGVyc2VkIGJlYW1zXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1yICogMC44LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oLXIgKiAwLjI1LCAwKTtcbiAgICAgIGN0eC5tb3ZlVG8ociAqIDAuMjUsIC1yICogMC4xKTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuNzgsIC1yICogMC4zOCk7XG4gICAgICBjdHgubW92ZVRvKHIgKiAwLjI4LCAwLjAyICogcik7XG4gICAgICBjdHgubGluZVRvKHIgKiAwLjgsIDAuMDIgKiByKTtcbiAgICAgIGN0eC5tb3ZlVG8ociAqIDAuMjUsIHIgKiAwLjE0KTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuNzgsIHIgKiAwLjQyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ21hZ25ldG9tZXRlcic6IHtcbiAgICAgIC8vIEZsdXhnYXRlIGJvb20gKyBtYWduZXRpYyBmaWVsZCBsb29wc1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtciAqIDAuNywgciAqIDAuNTUpO1xuICAgICAgY3R4LmxpbmVUbyhyICogMC4zNSwgLXIgKiAwLjM1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMociAqIDAuMzUsIC1yICogMC4zNSwgciAqIDAuMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBNYWduZXRpYyBmaWVsZCBhcmNzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShyICogMC4yLCAtciAqIDAuMiwgciAqIDAuNTIsIHIgKiAwLjI4LCAtTWF0aC5QSSAvIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Nhcl9yYWRhcic6IHtcbiAgICAgIC8vIFNsYW50ZWQgcmFkYXIgcGFuZWwgKyBwaWVyY2luZyBtaWNyb3dhdmUgYmVhbXNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0NSwgMjEyLCAxOTEsIDAuMTgpJztcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgucm90YXRlKC1NYXRoLlBJIC8gNik7XG4gICAgICBjdHguZmlsbFJlY3QoLXIgKiAwLjY1LCAtciAqIDAuMjIsIHIgKiAxLjMsIHIgKiAwLjM0KTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KC1yICogMC42NSwgLXIgKiAwLjIyLCByICogMS4zLCByICogMC4zNCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCByICogMC4yNSwgciAqIDAuMzIsIE1hdGguUEkgKiAwLjE1LCBNYXRoLlBJICogMC44NSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIHIgKiAwLjI1LCByICogMC41NSwgTWF0aC5QSSAqIDAuMTgsIE1hdGguUEkgKiAwLjgyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2ljZV9yYWRhcic6IHtcbiAgICAgIC8vIEljZSBzdXJmYWNlIGxpbmUgKyBwZW5ldHJhdGluZyBkZWVwIHNvbmFyIHdhdmVzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1yICogMC43MiwgLXIgKiAwLjE1KTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuNzIsIC1yICogMC4xNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBFbWl0dGVyIGJhciBhYm92ZSBpY2VcbiAgICAgIGN0eC5maWxsUmVjdCgtciAqIDAuNDUsIC1yICogMC41OCwgciAqIDAuOSwgciAqIDAuMjIpO1xuICAgICAgLy8gUGVuZXRyYXRpbmcgd2F2ZXMgYmVsb3cgaWNlXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIC1yICogMC4xNSwgciAqIDAuMzUsIE1hdGguUEkgKiAwLjIsIE1hdGguUEkgKiAwLjgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAtciAqIDAuMTUsIHIgKiAwLjYyLCBNYXRoLlBJICogMC4yMiwgTWF0aC5QSSAqIDAuNzgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbnVjbGVhcl9kcm9uZSc6IHtcbiAgICAgIC8vIFF1YWQvT2N0byByb3RvcmNyYWZ0IGZyYW1lXG4gICAgICBjb25zdCBzcGluID0gdGltZVNlYyAqIDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1yICogMC41MiwgLXIgKiAwLjUyKTtcbiAgICAgIGN0eC5saW5lVG8ociAqIDAuNTIsIHIgKiAwLjUyKTtcbiAgICAgIGN0eC5tb3ZlVG8ociAqIDAuNTIsIC1yICogMC41Mik7XG4gICAgICBjdHgubGluZVRvKC1yICogMC41MiwgciAqIDAuNTIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCBvZmZzZXRzOiBbbnVtYmVyLCBudW1iZXJdW10gPSBbXG4gICAgICAgIFstMC41MiwgLTAuNTJdLFxuICAgICAgICBbMC41MiwgLTAuNTJdLFxuICAgICAgICBbLTAuNTIsIDAuNTJdLFxuICAgICAgICBbMC41MiwgMC41Ml0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBbb3gsIG95XSBvZiBvZmZzZXRzKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhveCAqIHIsIG95ICogciwgciAqIDAuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ob3ggKiByICsgTWF0aC5jb3Moc3BpbikgKiByICogMC4yLCBveSAqIHIgKyBNYXRoLnNpbihzcGluKSAqIHIgKiAwLjIpO1xuICAgICAgICBjdHgubGluZVRvKG94ICogciAtIE1hdGguY29zKHNwaW4pICogciAqIDAuMiwgb3kgKiByIC0gTWF0aC5zaW4oc3BpbikgKiByICogMC4yKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NCwgMTE0LCAxODIsIDAuMjgpJztcbiAgICAgIGN0eC5maWxsUmVjdCgtciAqIDAuMjQsIC1yICogMC4yNCwgciAqIDAuNDgsIHIgKiAwLjQ4KTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KC1yICogMC4yNCwgLXIgKiAwLjI0LCByICogMC40OCwgciAqIDAuNDgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncGxhc21hX2RldGVjdG9yJzoge1xuICAgICAgLy8gU2luZSB3YXZlICsgY3Jvc3MgZGlwb2xlIGFudGVubmFzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1yICogMC43MiwgMCk7XG4gICAgICBjdHgubGluZVRvKHIgKiAwLjcyLCAwKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXIgKiAwLjcyKTtcbiAgICAgIGN0eC5saW5lVG8oMCwgciAqIDAuNzIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IC04OyBpIDw9IDg7IGkrKykge1xuICAgICAgICBjb25zdCB4ID0gKGkgLyA4KSAqIHIgKiAwLjY4O1xuICAgICAgICBjb25zdCB5ID0gTWF0aC5zaW4oaSAqIDAuOCArIHRpbWVTZWMgKiA0KSAqIHIgKiAwLjI4O1xuICAgICAgICBpZiAoaSA9PT0gLTgpIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHsgQ09NUE9ORU5UX01BUCB9IGZyb20gJy4uL2RhdGEvY29tcG9uZW50cyc7XG5pbXBvcnQgeyBnZXRFZmZlY3RpdmVQb3dlclcgfSBmcm9tICcuLi9zaW0vdGVsZW1ldHJ5JztcbmltcG9ydCB7IENvbXBvbmVudElkLCBNaXNzaW9uQnJpZWYsIFBsYWNlZE1vZHVsZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGRyYXdDb21wb25lbnRTY2hlbWF0aWMgfSBmcm9tICcuL2NvbXBvbmVudEljb25zJztcblxuZXhwb3J0IGludGVyZmFjZSBCbHVlcHJpbnRDYWxsYmFja3Mge1xuICBvbkNlbGxDbGljazogKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlcikgPT4gdm9pZDtcbiAgb25DZWxsUmlnaHRDbGljazogKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlcikgPT4gdm9pZDtcbiAgb25DZWxsSG92ZXI6IChyb3c6IG51bWJlciB8IG51bGwsIGNvbDogbnVtYmVyIHwgbnVsbCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEJsdWVwcmludENhbnZhcyB7XG4gIHB1YmxpYyByZWFkb25seSBncmlkU2l6ZSA9IDU7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEJsdWVwcmludENhbGxiYWNrcztcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcblxuICBwcml2YXRlIGhvdmVyQ2VsbDogeyByb3c6IG51bWJlcjsgY29sOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1cnNvckNlbGw6IHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjZWxsUmVjdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNpemU6IG51bWJlciB9ID0geyB4OiAwLCB5OiAwLCBzaXplOiA2NCB9O1xuICBwcml2YXRlIHRpbWVTZWMgPSAwO1xuICBwcml2YXRlIHJpcHBsZXM6IHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyOyB0OiBudW1iZXI7IGNvbG9yOiBzdHJpbmcgfVtdID0gW107XG5cbiAgcHJpdmF0ZSBjdXJyZW50TW9kdWxlczogUGxhY2VkTW9kdWxlW10gPSBbXTtcbiAgcHJpdmF0ZSBjdXJyZW50TWlzc2lvbjogTWlzc2lvbkJyaWVmIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRDb21wb25lbnQ6IENvbXBvbmVudElkIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgY2FsbGJhY2tzOiBCbHVlcHJpbnRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ1JlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWFnZS5zcmMgPSAnYXNzZXRzL2JnX2JsdWVwcmludC5wbmcnO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhdGUoXG4gICAgbW9kdWxlczogUGxhY2VkTW9kdWxlW10sXG4gICAgbWlzc2lvbjogTWlzc2lvbkJyaWVmLFxuICAgIHNlbGVjdGVkQ29tcG9uZW50OiBDb21wb25lbnRJZCB8IG51bGwsXG4gICAgY3Vyc29yQ2VsbDogeyByb3c6IG51bWJlcjsgY29sOiBudW1iZXIgfSB8IG51bGwgPSBudWxsLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRNb2R1bGVzID0gbW9kdWxlcztcbiAgICB0aGlzLmN1cnJlbnRNaXNzaW9uID0gbWlzc2lvbjtcbiAgICB0aGlzLnNlbGVjdGVkQ29tcG9uZW50ID0gc2VsZWN0ZWRDb21wb25lbnQ7XG4gICAgdGhpcy5jdXJzb3JDZWxsID0gY3Vyc29yQ2VsbDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUmlwcGxlKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMucmlwcGxlcy5wdXNoKHsgcm93LCBjb2wsIHQ6IDAsIGNvbG9yIH0pO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHJlY3Qud2lkdGggKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IocmVjdC5oZWlnaHQgKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICBwcml2YXRlIGdldENlbGxGcm9tUG9pbnQoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlciB9IHwgbnVsbCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgY29uc3QgY29sID0gTWF0aC5mbG9vcigoeCAtIHRoaXMuY2VsbFJlY3RzLngpIC8gdGhpcy5jZWxsUmVjdHMuc2l6ZSk7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcigoeSAtIHRoaXMuY2VsbFJlY3RzLnkpIC8gdGhpcy5jZWxsUmVjdHMuc2l6ZSk7XG4gICAgaWYgKHJvdyA+PSAwICYmIHJvdyA8IHRoaXMuZ3JpZFNpemUgJiYgY29sID49IDAgJiYgY29sIDwgdGhpcy5ncmlkU2l6ZSkge1xuICAgICAgcmV0dXJuIHsgcm93LCBjb2wgfTtcbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ2V0Q2VsbEZyb21Qb2ludChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBjb25zdCBjaGFuZ2VkID1cbiAgICAgICAgY2VsbD8ucm93ICE9PSB0aGlzLmhvdmVyQ2VsbD8ucm93IHx8IGNlbGw/LmNvbCAhPT0gdGhpcy5ob3ZlckNlbGw/LmNvbDtcbiAgICAgIHRoaXMuaG92ZXJDZWxsID0gY2VsbDtcbiAgICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2VsbEhvdmVyKGNlbGwgPyBjZWxsLnJvdyA6IG51bGwsIGNlbGwgPyBjZWxsLmNvbCA6IG51bGwpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob3ZlckNlbGwgPSBudWxsO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DZWxsSG92ZXIobnVsbCwgbnVsbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5idXR0b24gPT09IDIpIHJldHVybjtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdldENlbGxGcm9tUG9pbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKGNlbGwpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25DZWxsQ2xpY2soY2VsbC5yb3csIGNlbGwuY29sKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ2NvbnRleHRtZW51JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdldENlbGxGcm9tUG9pbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKGNlbGwpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25DZWxsUmlnaHRDbGljayhjZWxsLnJvdywgY2VsbC5jb2wpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gSFRNTDUgZHJhZy1hbmQtZHJvcCBzdXBwb3J0IGZyb20gY29tcG9uZW50IHBhbGV0dGVcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdkcmFnb3ZlcicsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5nZXRDZWxsRnJvbVBvaW50KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHRoaXMuaG92ZXJDZWxsID0gY2VsbDtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdsZWF2ZScsICgpID0+IHtcbiAgICAgIHRoaXMuaG92ZXJDZWxsID0gbnVsbDtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ2Ryb3AnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ2V0Q2VsbEZyb21Qb2ludChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBpZiAoY2VsbCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNlbGxDbGljayhjZWxsLnJvdywgY2VsbC5jb2wpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lU2VjICs9IGR0O1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMucmlwcGxlc1tpXS50ICs9IGR0ICogMi40O1xuICAgICAgaWYgKHRoaXMucmlwcGxlc1tpXS50ID49IDEpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB3ID0gcmVjdC53aWR0aDtcbiAgICBjb25zdCBoID0gcmVjdC5oZWlnaHQ7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAxLiBCbHVlcHJpbnQgbmF2eSBiYWNrZ3JvdW5kICsgZ2VuZXJhdGVkIG9yYml0YWwgZHJhZnRpbmcgYXJ0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGExOTJmJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAodGhpcy5iZ1JlYWR5KSB7XG4gICAgICBjb25zdCBpbWdSYXRpbyA9IHRoaXMuYmdJbWFnZS53aWR0aCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICBjb25zdCBjYW52YXNSYXRpbyA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgb3ggPSAwO1xuICAgICAgbGV0IG95ID0gMDtcbiAgICAgIGlmIChjYW52YXNSYXRpbyA+IGltZ1JhdGlvKSB7XG4gICAgICAgIGRyYXdIID0gdyAvIGltZ1JhdGlvO1xuICAgICAgICBveSA9IChoIC0gZHJhd0gpIC8gMjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gaCAqIGltZ1JhdGlvO1xuICAgICAgICBveCA9ICh3IC0gZHJhd1cpIC8gMjtcbiAgICAgIH1cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjcyO1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIG94LCBveSwgZHJhd1csIGRyYXdIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gQ3Jpc3AgZHJhZnRpbmcgbWlub3IvbWFqb3IgZ3JpZCBsaW5lc1xuICAgIGNvbnN0IG1pbm9yU3RlcCA9IDI4O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHc7IHggKz0gbWlub3JTdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCBoOyB5ICs9IG1pbm9yU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDMuIENvbXB1dGUgc3BhY2VjcmFmdCBjaGFzc2lzIDV4NSBiYXkgZ3JpZCBsYXlvdXRcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMjQsIHcgKiAwLjA4KTtcbiAgICBjb25zdCBwYWRZID0gTWF0aC5tYXgoMjgsIGggKiAwLjA5KTtcbiAgICBjb25zdCBtYXhCb2FyZFNpemUgPSBNYXRoLm1pbih3IC0gcGFkWCAqIDIsIGggLSBwYWRZICogMiwgNDYwKTtcbiAgICBjb25zdCBjZWxsU2l6ZSA9IE1hdGguZmxvb3IobWF4Qm9hcmRTaXplIC8gdGhpcy5ncmlkU2l6ZSk7XG4gICAgY29uc3QgYm9hcmRTaXplID0gY2VsbFNpemUgKiB0aGlzLmdyaWRTaXplO1xuICAgIGNvbnN0IHN0YXJ0WCA9IE1hdGguZmxvb3IoKHcgLSBib2FyZFNpemUpIC8gMik7XG4gICAgY29uc3Qgc3RhcnRZID0gTWF0aC5mbG9vcigoaCAtIGJvYXJkU2l6ZSkgLyAyKTtcbiAgICB0aGlzLmNlbGxSZWN0cyA9IHsgeDogc3RhcnRYLCB5OiBzdGFydFksIHNpemU6IGNlbGxTaXplIH07XG5cbiAgICAvLyBPdXRlciB0ZWNobmljYWwgZnJhbWUgJiBvcmJpdGFsIGNvbXBhc3MgcmluZ1xuICAgIGNvbnN0IGNlbnRlclggPSBzdGFydFggKyBib2FyZFNpemUgLyAyO1xuICAgIGNvbnN0IGNlbnRlclkgPSBzdGFydFkgKyBib2FyZFNpemUgLyAyO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjQwLCAyNTUsIDAuMTQpJztcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDhdKTtcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGNlbnRlclgsIGNlbnRlclksIGJvYXJkU2l6ZSAqIDAuNjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFJvdGF0aW5nIHN1YnRsZSByYWRhciBzd2VlcCBhcmNcbiAgICBjb25zdCBzd2VlcEFuZ2xlID0gKHRoaXMudGltZVNlYyAqIDAuNDUpICUgKE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgwLCAyNDAsIDI1NSwgMC4yOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGNlbnRlclgsIGNlbnRlclksIGJvYXJkU2l6ZSAqIDAuNjIsIHN3ZWVwQW5nbGUsIHN3ZWVwQW5nbGUgKyAwLjU1KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENoYXNzaXMgYmFja2luZyBwbGF0ZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzLCAzMywgNTUsIDAuODYpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHN0YXJ0WCAtIDEwLCBzdGFydFkgLSAxMCwgYm9hcmRTaXplICsgMjAsIGJvYXJkU2l6ZSArIDIwLCAxMCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb3JuZXIgZW5naW5lZXJpbmcgYnJhY2tldHNcbiAgICBjb25zdCBiTGVuID0gMTY7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwMGYwZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY29uc3QgY29ybmVycyA9IFtcbiAgICAgIFtzdGFydFggLSAxNCwgc3RhcnRZIC0gMTQsIDEsIDFdLFxuICAgICAgW3N0YXJ0WCArIGJvYXJkU2l6ZSArIDE0LCBzdGFydFkgLSAxNCwgLTEsIDFdLFxuICAgICAgW3N0YXJ0WCAtIDE0LCBzdGFydFkgKyBib2FyZFNpemUgKyAxNCwgMSwgLTFdLFxuICAgICAgW3N0YXJ0WCArIGJvYXJkU2l6ZSArIDE0LCBzdGFydFkgKyBib2FyZFNpemUgKyAxNCwgLTEsIC0xXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW2N4LCBjeSwgZHgsIGR5XSBvZiBjb3JuZXJzKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4ICsgZHggKiBiTGVuLCBjeSk7XG4gICAgICBjdHgubGluZVRvKGN4LCBjeSk7XG4gICAgICBjdHgubGluZVRvKGN4LCBjeSArIGR5ICogYkxlbik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQmx1ZXByaW50IGhlYWRlciB0YWcgYWJvdmUgY2hhc3Npc1xuICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuODUpJztcbiAgICBpZiAoYm9hcmRTaXplID49IDM0MCkge1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC5maWxsVGV4dCgnU1BBQ0VDUkFGVCBCVVMgLy8gNXg1IE1BVFJJWCcsIHN0YXJ0WCAtIDYsIHN0YXJ0WSAtIDE4KTtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICB0aGlzLmN1cnJlbnRNaXNzaW9uID8gYFRBUkdFVDogJHt0aGlzLmN1cnJlbnRNaXNzaW9uLnRhcmdldEJvZHkudG9VcHBlckNhc2UoKX1gIDogJ1JFQURZJyxcbiAgICAgICAgc3RhcnRYICsgYm9hcmRTaXplICsgNixcbiAgICAgICAgc3RhcnRZIC0gMTgsXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoXG4gICAgICAgIHRoaXMuY3VycmVudE1pc3Npb24gPyBgNXg1IEJVUyBcdTIwMjIgJHt0aGlzLmN1cnJlbnRNaXNzaW9uLnRhcmdldEJvZHkudG9VcHBlckNhc2UoKX1gIDogJzV4NSBCVVMnLFxuICAgICAgICBjZW50ZXJYLFxuICAgICAgICBzdGFydFkgLSAxNixcbiAgICAgICk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA0LiBEcmF3IGxpdmUgZ2xvd2luZyBwb3dlci9kYXRhIGNvbmR1aXRzIGZyb20gY29yZSAoMiwyKSB0byBldmVyeSBwbGFjZWQgbW9kdWxlXG4gICAgY29uc3QgY29yZUN4ID0gc3RhcnRYICsgMi41ICogY2VsbFNpemU7XG4gICAgY29uc3QgY29yZUN5ID0gc3RhcnRZICsgMi41ICogY2VsbFNpemU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IG1vZCBvZiB0aGlzLmN1cnJlbnRNb2R1bGVzKSB7XG4gICAgICBpZiAobW9kLnJvdyA9PT0gMiAmJiBtb2QuY29sID09PSAyKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG14ID0gc3RhcnRYICsgKG1vZC5jb2wgKyAwLjUpICogY2VsbFNpemU7XG4gICAgICBjb25zdCBteSA9IHN0YXJ0WSArIChtb2Qucm93ICsgMC41KSAqIGNlbGxTaXplO1xuICAgICAgY29uc3QgZGVmID0gQ09NUE9ORU5UX01BUFttb2QuY29tcG9uZW50SWRdO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZGVmID8gYCR7ZGVmLmFjY2VudENvbG9yfTY2YCA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY29yZUN4LCBjb3JlQ3kpO1xuICAgICAgY3R4LmxpbmVUbyhteCwgY29yZUN5KTtcbiAgICAgIGN0eC5saW5lVG8obXgsIG15KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZW5lcmd5IHB1bHNlIGRvdCBhbG9uZyBjb25kdWl0XG4gICAgICBjb25zdCBwaGFzZSA9ICh0aGlzLnRpbWVTZWMgKiAwLjc1ICsgbW9kLnJvdyAqIDAuMTkgKyBtb2QuY29sICogMC4xMykgJSAxO1xuICAgICAgY29uc3QgcHggPSBwaGFzZSA8IDAuNSA/IGNvcmVDeCArIChteCAtIGNvcmVDeCkgKiAocGhhc2UgKiAyKSA6IG14O1xuICAgICAgY29uc3QgcHkgPSBwaGFzZSA8IDAuNSA/IGNvcmVDeSA6IGNvcmVDeSArIChteSAtIGNvcmVDeSkgKiAoKHBoYXNlIC0gMC41KSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGRlZj8uYWNjZW50Q29sb3IgPz8gJyMwMGYwZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIDIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDUuIERyYXcgNXg1IFNuYXAtT24gSW5zdHJ1bWVudCBCYXlzXG4gICAgY29uc3QgbW9kQnlLZXkgPSBuZXcgTWFwPHN0cmluZywgUGxhY2VkTW9kdWxlPigpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmN1cnJlbnRNb2R1bGVzKSB7XG4gICAgICBtb2RCeUtleS5zZXQoYCR7bS5yb3d9LCR7bS5jb2x9YCwgbSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLmdyaWRTaXplOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5ncmlkU2l6ZTsgYysrKSB7XG4gICAgICAgIGNvbnN0IHggPSBzdGFydFggKyBjICogY2VsbFNpemU7XG4gICAgICAgIGNvbnN0IHkgPSBzdGFydFkgKyByICogY2VsbFNpemU7XG4gICAgICAgIGNvbnN0IHBhZCA9IDQ7XG4gICAgICAgIGNvbnN0IGJ4ID0geCArIHBhZDtcbiAgICAgICAgY29uc3QgYnkgPSB5ICsgcGFkO1xuICAgICAgICBjb25zdCBicyA9IGNlbGxTaXplIC0gcGFkICogMjtcbiAgICAgICAgY29uc3QgbW9kID0gbW9kQnlLZXkuZ2V0KGAke3J9LCR7Y31gKTtcbiAgICAgICAgY29uc3QgaXNIb3ZlciA9XG4gICAgICAgICAgKHRoaXMuaG92ZXJDZWxsPy5yb3cgPT09IHIgJiYgdGhpcy5ob3ZlckNlbGw/LmNvbCA9PT0gYykgfHxcbiAgICAgICAgICAodGhpcy5jdXJzb3JDZWxsPy5yb3cgPT09IHIgJiYgdGhpcy5jdXJzb3JDZWxsPy5jb2wgPT09IGMpO1xuICAgICAgICBjb25zdCBpc0NvcmUgPSByID09PSAyICYmIGMgPT09IDI7XG5cbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgLy8gQmF5IGZpbGwgJiBib3JkZXJcbiAgICAgICAgaWYgKG1vZCkge1xuICAgICAgICAgIGNvbnN0IGRlZiA9IENPTVBPTkVOVF9NQVBbbW9kLmNvbXBvbmVudElkXTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNDb3JlID8gJ3JnYmEoMTQsIDExNiwgMTQ0LCAwLjM1KScgOiAncmdiYSgxNSwgMzksIDY2LCAwLjkyKSc7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNIb3ZlciA/ICcjZmZmZmZmJyA6IGRlZi5hY2NlbnRDb2xvcjtcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gaXNIb3ZlciA/IDIuMiA6IDEuNjtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNIb3ZlclxuICAgICAgICAgICAgPyAncmdiYSgwLCAyNDAsIDI1NSwgMC4xNCknXG4gICAgICAgICAgICA6ICdyZ2JhKDEwLCAyNSwgNDcsIDAuNjIpJztcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0hvdmVyXG4gICAgICAgICAgICA/ICcjMDBmMGZmJ1xuICAgICAgICAgICAgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjgpJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gaXNIb3ZlciA/IDEuOCA6IDE7XG4gICAgICAgIH1cblxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QoYngsIGJ5LCBicywgYnMsIDYpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gRW1wdHkgYmF5IGNyb3NzaGFpciArIGNvb3JkaW5hdGUgbGFiZWxcbiAgICAgICAgaWYgKCFtb2QpIHtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTYpJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbyh4ICsgY2VsbFNpemUgLyAyIC0gNSwgeSArIGNlbGxTaXplIC8gMik7XG4gICAgICAgICAgY3R4LmxpbmVUbyh4ICsgY2VsbFNpemUgLyAyICsgNSwgeSArIGNlbGxTaXplIC8gMik7XG4gICAgICAgICAgY3R4Lm1vdmVUbyh4ICsgY2VsbFNpemUgLyAyLCB5ICsgY2VsbFNpemUgLyAyIC0gNSk7XG4gICAgICAgICAgY3R4LmxpbmVUbyh4ICsgY2VsbFNpemUgLyAyLCB5ICsgY2VsbFNpemUgLyAyICsgNSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgICAgY3R4LmZvbnQgPSAnNTAwIDlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4zOCknO1xuICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgICAgY3R4LmZpbGxUZXh0KGBCJHtyICsgMX0ke2MgKyAxfWAsIGJ4ICsgNCwgYnkgKyAxMSk7XG5cbiAgICAgICAgICAvLyBHaG9zdCBwcmV2aWV3IG9mIHNlbGVjdGVkIGNvbXBvbmVudCBvbiBob3ZlclxuICAgICAgICAgIGlmIChpc0hvdmVyICYmIHRoaXMuc2VsZWN0ZWRDb21wb25lbnQpIHtcbiAgICAgICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjU1O1xuICAgICAgICAgICAgZHJhd0NvbXBvbmVudFNjaGVtYXRpYyhcbiAgICAgICAgICAgICAgY3R4LFxuICAgICAgICAgICAgICB0aGlzLnNlbGVjdGVkQ29tcG9uZW50LFxuICAgICAgICAgICAgICB4ICsgY2VsbFNpemUgLyAyLFxuICAgICAgICAgICAgICB5ICsgY2VsbFNpemUgLyAyIC0gMyxcbiAgICAgICAgICAgICAgYnMgKiAwLjM0LFxuICAgICAgICAgICAgICB0aGlzLnRpbWVTZWMsXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgZGVmID0gQ09NUE9ORU5UX01BUFttb2QuY29tcG9uZW50SWRdO1xuICAgICAgICAgIGRyYXdDb21wb25lbnRTY2hlbWF0aWMoXG4gICAgICAgICAgICBjdHgsXG4gICAgICAgICAgICBtb2QuY29tcG9uZW50SWQsXG4gICAgICAgICAgICB4ICsgY2VsbFNpemUgLyAyLFxuICAgICAgICAgICAgeSArIGNlbGxTaXplIC8gMiAtIChjZWxsU2l6ZSA+PSA2NiA/IDYgOiAzKSxcbiAgICAgICAgICAgIGJzICogMC4zNCxcbiAgICAgICAgICAgIHRoaXMudGltZVNlYyxcbiAgICAgICAgICApO1xuXG4gICAgICAgICAgLy8gU2hvcnQgbGFiZWwgKyBwb3dlciByZWFkb3V0IGluc2lkZSBiYXlcbiAgICAgICAgICBjdHguZm9udCA9IGA3MDAgJHtjZWxsU2l6ZSA+PSA2OCA/IDEwIDogOX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICBjdHguZmlsbFRleHQoZGVmLnNob3J0TmFtZSwgeCArIGNlbGxTaXplIC8gMiwgYnkgKyBicyAtIDQpO1xuXG4gICAgICAgICAgaWYgKHRoaXMuY3VycmVudE1pc3Npb24gJiYgY2VsbFNpemUgPj0gNjQpIHtcbiAgICAgICAgICAgIGNvbnN0IHAgPSBnZXRFZmZlY3RpdmVQb3dlclcobW9kLmNvbXBvbmVudElkLCB0aGlzLmN1cnJlbnRNaXNzaW9uKTtcbiAgICAgICAgICAgIGN0eC5mb250ID0gJzYwMCA5cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgICAgICBjdHguZmlsbFN0eWxlID0gcCA+PSAwID8gJyMzNGQzOTknIDogJyM5NGEzYjgnO1xuICAgICAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICAgICAgICBjdHguZmlsbFRleHQoYCR7cCA+PSAwID8gJysnIDogJyd9JHtwfVdgLCBieCArIGJzIC0gMywgYnkgKyAxMSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gUGxhY2VtZW50IHJpcHBsZXNcbiAgICBmb3IgKGNvbnN0IHJpcCBvZiB0aGlzLnJpcHBsZXMpIHtcbiAgICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgKHJpcC5jb2wgKyAwLjUpICogY2VsbFNpemU7XG4gICAgICBjb25zdCBjeSA9IHN0YXJ0WSArIChyaXAucm93ICsgMC41KSAqIGNlbGxTaXplO1xuICAgICAgY29uc3QgcmFkaXVzID0gY2VsbFNpemUgKiAoMC4zICsgcmlwLnQgKiAwLjY1KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByaXAuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcmlwLnQpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNSAqICgxIC0gcmlwLnQgKiAwLjUpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA3LiBTdWJ0bGUgaW50ZXJhY3Rpb24gaGludCBmb290ZXIgYmVsb3cgZ3JpZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNTAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNzIpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgaGludCA9IGlzQ29hcnNlXG4gICAgICA/ICdUQVAgQkFZIFRPIFNOQVAgQ09NUE9ORU5UIFx1MjAyMiBUQVAgT0NDVVBJRUQgQkFZIFRPIFJFTU9WRSdcbiAgICAgIDogJ0NMSUNLIE9SIERSQUcgQ09NUE9ORU5UIElOVE8gQkFZIFx1MjAyMiBSSUdIVC1DTElDSyBPUiBDTElDSyBTQU1FIEJBWSBUTyBSRU1PVkUnO1xuICAgIGN0eC5maWxsVGV4dChoaW50LCBjZW50ZXJYLCBzdGFydFkgKyBib2FyZFNpemUgKyAyNCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENPTVBPTkVOVF9NQVAgfSBmcm9tICcuLi9kYXRhL2NvbXBvbmVudHMnO1xuaW1wb3J0IHsgRHJ5UnVuQ2hlY2ssIE1pc3Npb25CcmllZiwgUGxhY2VkTW9kdWxlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgRHJ5UnVuQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHRpbWVTZWMgPSAwO1xuICBwcml2YXRlIG1pc3Npb246IE1pc3Npb25CcmllZiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vZHVsZXM6IFBsYWNlZE1vZHVsZVtdID0gW107XG4gIHByaXZhdGUgY2hlY2tzOiBEcnlSdW5DaGVja1tdID0gW107XG4gIHByaXZhdGUgYWN0aXZlU3RhZ2UgPSAwO1xuICBwcml2YXRlIGZpbmlzaGVkID0gZmFsc2U7XG4gIHByaXZhdGUgcGFzc2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydChtaXNzaW9uOiBNaXNzaW9uQnJpZWYsIG1vZHVsZXM6IFBsYWNlZE1vZHVsZVtdLCBjaGVja3M6IERyeVJ1bkNoZWNrW10sIHBhc3NlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbiA9IG1pc3Npb247XG4gICAgdGhpcy5tb2R1bGVzID0gbW9kdWxlcztcbiAgICB0aGlzLmNoZWNrcyA9IGNoZWNrcztcbiAgICB0aGlzLnBhc3NlZCA9IHBhc3NlZDtcbiAgICB0aGlzLmFjdGl2ZVN0YWdlID0gMDtcbiAgICB0aGlzLmZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy50aW1lU2VjID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTdGFnZShzdGFnZTogbnVtYmVyLCBmaW5pc2hlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlU3RhZ2UgPSBzdGFnZTtcbiAgICB0aGlzLmZpbmlzaGVkID0gZmluaXNoZWQ7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8PSAwIHx8IHJlY3QuaGVpZ2h0IDw9IDApIHJldHVybjtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IocmVjdC53aWR0aCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihyZWN0LmhlaWdodCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZVNlYyArPSBkdDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHcgPSByZWN0LndpZHRoO1xuICAgIGNvbnN0IGggPSByZWN0LmhlaWdodDtcbiAgICBpZiAodyA8PSAwIHx8IGggPD0gMCB8fCAhdGhpcy5taXNzaW9uKSByZXR1cm47XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRGVlcCBzcGFjZSBiYWNrZ3JvdW5kXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDYxMTIwJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBQYXJhbGxheCBzdGFyZmllbGRcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjI2LCAyMzIsIDI0MCwgMC43KSc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9ICgoaSAqIDk3LjMgKyB0aGlzLnRpbWVTZWMgKiAoOCArIChpICUgNCkgKiA0KSkgJSAodyArIDEwKSkgLSA1O1xuICAgICAgY29uc3Qgc3kgPSAoKGkgKiA1My43KSAlIGgpO1xuICAgICAgY29uc3Qgc3ogPSAoaSAlIDMgPT09IDApID8gMiA6IDEuMjtcbiAgICAgIGN0eC5maWxsUmVjdCh3IC0gc3gsIHN5LCBzeiwgc3opO1xuICAgIH1cblxuICAgIGNvbnN0IHB2ID0gdGhpcy5taXNzaW9uLnBsYW5ldFZpc3VhbDtcbiAgICBjb25zdCBwbGFuZXRYID0gdyAqIDAuNzQ7XG4gICAgY29uc3QgcGxhbmV0WSA9IGggKiAwLjUyO1xuICAgIGNvbnN0IHBsYW5ldFIgPSBNYXRoLm1pbih3LCBoKSAqIDAuMzQ7XG5cbiAgICAvLyBQbGFuZXQgYXRtb3NwaGVyaWMgZ2xvd1xuICAgIGNvbnN0IGF0bW9HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHBsYW5ldFgsIHBsYW5ldFksIHBsYW5ldFIgKiAwLjg1LCBwbGFuZXRYLCBwbGFuZXRZLCBwbGFuZXRSICogMS40NSk7XG4gICAgYXRtb0dyYWQuYWRkQ29sb3JTdG9wKDAsIHB2LmF0bW9zcGhlcmUpO1xuICAgIGF0bW9HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg2LCAxNywgMzIsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGF0bW9HcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBsYW5ldFgsIHBsYW5ldFksIHBsYW5ldFIgKiAxLjQ1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFNhdHVybiBiYWNrIHJpbmdzXG4gICAgaWYgKHB2Lmhhc1JpbmdzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcHYucmluZ0NvbG9yID8/ICdyZ2JhKDI1MywgMjMwLCAxMzgsIDAuNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShwbGFuZXRYLCBwbGFuZXRZLCBwbGFuZXRSICogMS43NSwgcGxhbmV0UiAqIDAuNDIsIC0wLjIyLCBNYXRoLlBJLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFBsYW5ldCBib2R5XG4gICAgY29uc3QgYm9keUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBwbGFuZXRYIC0gcGxhbmV0UiAqIDAuMzIsXG4gICAgICBwbGFuZXRZIC0gcGxhbmV0UiAqIDAuMzIsXG4gICAgICBwbGFuZXRSICogMC4xMixcbiAgICAgIHBsYW5ldFgsXG4gICAgICBwbGFuZXRZLFxuICAgICAgcGxhbmV0UixcbiAgICApO1xuICAgIGJvZHlHcmFkLmFkZENvbG9yU3RvcCgwLCBwdi5wcmltYXJ5KTtcbiAgICBib2R5R3JhZC5hZGRDb2xvclN0b3AoMSwgcHYuc2Vjb25kYXJ5KTtcbiAgICBjdHguZmlsbFN0eWxlID0gYm9keUdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocGxhbmV0WCwgcGxhbmV0WSwgcGxhbmV0UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBQbGFuZXQgYmFuZHMgLyBjcmF0ZXJzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwbGFuZXRYLCBwbGFuZXRZLCBwbGFuZXRSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmNsaXAoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4wOSknO1xuICAgIGZvciAobGV0IGkgPSAtMjsgaSA8PSAyOyBpKyspIHtcbiAgICAgIGN0eC5maWxsUmVjdChwbGFuZXRYIC0gcGxhbmV0UiwgcGxhbmV0WSArIGkgKiBwbGFuZXRSICogMC4zNCAtIDQsIHBsYW5ldFIgKiAyLCA3KTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFNhdHVybiBmcm9udCByaW5nc1xuICAgIGlmIChwdi5oYXNSaW5ncykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHB2LnJpbmdDb2xvciA/PyAncmdiYSgyNTMsIDIzMCwgMTM4LCAwLjU1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKHBsYW5ldFgsIHBsYW5ldFksIHBsYW5ldFIgKiAxLjc1LCBwbGFuZXRSICogMC40MiwgLTAuMjIsIDAsIE1hdGguUEkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBIYXphcmQgdmlzdWFsIEZYIGFyb3VuZCBwbGFuZXRcbiAgICBpZiAocHYuaGF6YXJkRnggPT09ICdyYWRpYXRpb24nKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjQ0LCA2MywgOTQsICR7MC4zNSArIDAuMiAqIE1hdGguc2luKHRoaXMudGltZVNlYyAqIDYpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKHBsYW5ldFgsIHBsYW5ldFksIHBsYW5ldFIgKiAxLjQ4LCBwbGFuZXRSICogMS4xMiwgMC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH0gZWxzZSBpZiAocHYuaGF6YXJkRnggPT09ICdoZWF0Jykge1xuICAgICAgLy8gQmxpc3RlcmluZyBzb2xhciByYXlzIGZyb20gbGVmdFxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1MSwgMTQ2LCA2MCwgJHswLjI1ICsgMC4xNSAqIE1hdGguc2luKHRoaXMudGltZVNlYyAqIDUpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCB5ID0gKGkgKyAwLjUpICogKGggLyA2KTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgICBjdHgubGluZVRvKHcgKiAwLjQ1LCB5ICsgTWF0aC5zaW4odGhpcy50aW1lU2VjICogNCArIGkpICogOCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gUHJvYmUgcG9zaXRpb246IGZsaWVzIGluIGZyb20gbGVmdCBhbmQgaG92ZXJzIGluIG9yYml0YWwgc2NhbiBwb3NpdGlvblxuICAgIGNvbnN0IGFwcHJvYWNoID0gTWF0aC5taW4oMSwgdGhpcy50aW1lU2VjIC8gMS4xKTtcbiAgICBjb25zdCBlYXNlID0gMSAtIE1hdGgucG93KDEgLSBhcHByb2FjaCwgMyk7XG4gICAgY29uc3QgcHJvYmVYID0gdyAqICgwLjEgKyAwLjIyICogZWFzZSk7XG4gICAgY29uc3QgcHJvYmVZID0gaCAqIDAuNSArIE1hdGguc2luKHRoaXMudGltZVNlYyAqIDIuNCkgKiA3O1xuXG4gICAgLy8gQ2hlY2sgaWYgY3VycmVudCBzdGFnZSBvciBmaW5hbCByZXN1bHQgZmFpbGVkXG4gICAgY29uc3QgY3VycmVudENoZWNrID0gdGhpcy5jaGVja3NbTWF0aC5taW4odGhpcy5hY3RpdmVTdGFnZSwgTWF0aC5tYXgoMCwgdGhpcy5jaGVja3MubGVuZ3RoIC0gMSkpXTtcbiAgICBjb25zdCBoYXNGYWlsZWRTb0ZhciA9IHRoaXMuY2hlY2tzXG4gICAgICAuc2xpY2UoMCwgdGhpcy5maW5pc2hlZCA/IHRoaXMuY2hlY2tzLmxlbmd0aCA6IHRoaXMuYWN0aXZlU3RhZ2UgKyAxKVxuICAgICAgLnNvbWUoKGMpID0+ICFjLnBhc3NlZCk7XG5cbiAgICAvLyBEcmF3IHJhZGFyIC8gc3BlY3Ryb21ldGVyIHNjYW4gY29uZSBmcm9tIHByb2JlIHRvIHBsYW5ldFxuICAgIGlmIChhcHByb2FjaCA+IDAuNyAmJiAhaGFzRmFpbGVkU29GYXIpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjb25zdCBiZWFtQWxwaGEgPSAwLjE2ICsgMC4xICogTWF0aC5zaW4odGhpcy50aW1lU2VjICogNyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMCwgMjQwLCAyNTUsICR7YmVhbUFscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHByb2JlWCArIDI0LCBwcm9iZVkpO1xuICAgICAgY3R4LmxpbmVUbyhwbGFuZXRYIC0gcGxhbmV0UiAqIDAuNjUsIHBsYW5ldFkgLSBwbGFuZXRSICogMC41KTtcbiAgICAgIGN0eC5saW5lVG8ocGxhbmV0WCAtIHBsYW5ldFIgKiAwLjY1LCBwbGFuZXRZICsgcGxhbmV0UiAqIDAuNSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBFeHBhbmRpbmcgcmFkYXIgcHVsc2UgcmluZ1xuICAgICAgY29uc3QgcHVsc2UgPSAodGhpcy50aW1lU2VjICogMS4xKSAlIDE7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgwLCAyNDAsIDI1NSwgJHsoMSAtIHB1bHNlKSAqIDAuNjV9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHJvYmVYICsgMjQsIHByb2JlWSwgMTYgKyBwdWxzZSAqIChwbGFuZXRYIC0gcHJvYmVYIC0gcGxhbmV0UiAqIDAuNiksIC0wLjM1LCAwLjM1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyB0aGUgcGxheWVyJ3MgbWluaWF0dXJlIGFzc2VtYmxlZCBwcm9iZSBncmlkIVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShwcm9iZVgsIHByb2JlWSk7XG4gICAgaWYgKGhhc0ZhaWxlZFNvRmFyICYmIHRoaXMuZmluaXNoZWQpIHtcbiAgICAgIGN0eC5yb3RhdGUoTWF0aC5zaW4odGhpcy50aW1lU2VjICogOCkgKiAwLjE4KTtcbiAgICB9XG4gICAgY29uc3QgdGlsZSA9IDExO1xuICAgIGZvciAoY29uc3QgbW9kIG9mIHRoaXMubW9kdWxlcykge1xuICAgICAgY29uc3QgZGVmID0gQ09NUE9ORU5UX01BUFttb2QuY29tcG9uZW50SWRdO1xuICAgICAgY29uc3QgbXggPSAobW9kLmNvbCAtIDIpICogdGlsZTtcbiAgICAgIGNvbnN0IG15ID0gKG1vZC5yb3cgLSAyKSAqIHRpbGU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZGVmPy5hY2NlbnRDb2xvciA/PyAnIzM4YmRmOCc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzBhMTkyZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5maWxsUmVjdChteCAtIHRpbGUgLyAyLCBteSAtIHRpbGUgLyAyLCB0aWxlIC0gMSwgdGlsZSAtIDEpO1xuICAgICAgY3R4LnN0cm9rZVJlY3QobXggLSB0aWxlIC8gMiwgbXkgLSB0aWxlIC8gMiwgdGlsZSAtIDEsIHRpbGUgLSAxKTtcbiAgICB9XG5cbiAgICAvLyBGYWlsdXJlIHNwYXJrcyBvciBzaGllbGQgYXVyYVxuICAgIGlmIChoYXNGYWlsZWRTb0Zhcikge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmNDNmNWUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIDM0ICsgTWF0aC5zaW4odGhpcy50aW1lU2VjICogMTIpICogMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5maW5pc2hlZCAmJiB0aGlzLnBhc3NlZCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNGQzOTknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgMzYgKyBNYXRoLnNpbih0aGlzLnRpbWVTZWMgKiA1KSAqIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIExpdmUgc2ltdWxhdGlvbiB0ZWxlbWV0cnkgYmFubmVyIGluc2lkZSBjYW52YXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgwLCAyNDAsIDI1NSwgMC45KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoYFNJTSBUQVJHRVQ6ICR7dGhpcy5taXNzaW9uLnRhcmdldEJvZHkudG9VcHBlckNhc2UoKX0gKCR7dGhpcy5taXNzaW9uLmRpc3RhbmNlQVV9KWAsIDEyLCAyMCk7XG4gICAgaWYgKGN1cnJlbnRDaGVjaykge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMuZmluaXNoZWRcbiAgICAgICAgPyB0aGlzLnBhc3NlZFxuICAgICAgICAgID8gJyMzNGQzOTknXG4gICAgICAgICAgOiAnI2ZiNzE4NSdcbiAgICAgICAgOiAnI2ZiYmYyNCc7XG4gICAgICBjdHguZmlsbFRleHQoXG4gICAgICAgIHRoaXMuZmluaXNoZWRcbiAgICAgICAgICA/IHRoaXMucGFzc2VkXG4gICAgICAgICAgICA/ICdTVEFUVVM6IE1JU1NJT04gU1VDQ0VTUydcbiAgICAgICAgICAgIDogJ1NUQVRVUzogRFJZLVJVTiBGQUlMRUQgXHUyMDE0IFJFREVTSUdOIE5FRURFRCdcbiAgICAgICAgICA6IGBURVNUSU5HOiAke2N1cnJlbnRDaGVjay5sYWJlbC50b1VwcGVyQ2FzZSgpfS4uLmAsXG4gICAgICAgIDEyLFxuICAgICAgICBoIC0gMTIsXG4gICAgICApO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09NUE9ORU5UX01BUCB9IGZyb20gJy4uL2RhdGEvY29tcG9uZW50cyc7XG5pbXBvcnQgeyBQbGFjZWRNb2R1bGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBWZWMzIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHo6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEVkZ2Uge1xuICBhOiBWZWMzO1xuICBiOiBWZWMzO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG4vKipcbiAqIFJlbmRlcnMgYSByb3RhdGluZyAzRC1wcm9qZWN0ZWQgaG9sb2dyYXBoaWMgd2lyZWZyYW1lIG9mIHRoZSBwbGF5ZXInc1xuICogYXNzZW1ibGVkIG1vZHVsYXIgc3BhY2VjcmFmdCB3aXRoIGRyYWctdG8tb3JiaXQgY2FtZXJhIGNvbnRyb2wuXG4gKi9cbmV4cG9ydCBjbGFzcyBIb2xvV2lyZWZyYW1lUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgeWF3ID0gMC42O1xuICBwcml2YXRlIHBpdGNoID0gMC41MjtcbiAgcHJpdmF0ZSBkcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RYID0gMDtcbiAgcHJpdmF0ZSBsYXN0WSA9IDA7XG4gIHByaXZhdGUgdGltZVNlYyA9IDA7XG4gIHByaXZhdGUgbW9kdWxlczogUGxhY2VkTW9kdWxlW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5sYXN0WCA9IGUuY2xpZW50WDtcbiAgICAgIHRoaXMubGFzdFkgPSBlLmNsaWVudFk7XG4gICAgICBjYW52YXMuc2V0UG9pbnRlckNhcHR1cmU/LihlLnBvaW50ZXJJZCk7XG4gICAgfSk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMubGFzdFg7XG4gICAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMubGFzdFk7XG4gICAgICB0aGlzLmxhc3RYID0gZS5jbGllbnRYO1xuICAgICAgdGhpcy5sYXN0WSA9IGUuY2xpZW50WTtcbiAgICAgIHRoaXMueWF3ICs9IGR4ICogMC4wMTI7XG4gICAgICB0aGlzLnBpdGNoID0gTWF0aC5tYXgoLTEuMSwgTWF0aC5taW4oMS4xLCB0aGlzLnBpdGNoICsgZHkgKiAwLjAxKSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzdG9wRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9O1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBzdG9wRHJhZyk7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBzdG9wRHJhZyk7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kdWxlcyhtb2R1bGVzOiBQbGFjZWRNb2R1bGVbXSk6IHZvaWQge1xuICAgIHRoaXMubW9kdWxlcyA9IG1vZHVsZXM7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8PSAwIHx8IHJlY3QuaGVpZ2h0IDw9IDApIHJldHVybjtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IocmVjdC53aWR0aCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihyZWN0LmhlaWdodCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZVNlYyArPSBkdDtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmcpIHtcbiAgICAgIHRoaXMueWF3ICs9IGR0ICogMC40NTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZEJveChlZGdlczogRWRnZVtdLCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBjejogbnVtYmVyLCBzeDogbnVtYmVyLCBzeTogbnVtYmVyLCBzejogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgaHggPSBzeCAvIDI7XG4gICAgY29uc3QgaHkgPSBzeSAvIDI7XG4gICAgY29uc3QgaHogPSBzeiAvIDI7XG4gICAgY29uc3QgcHRzOiBWZWMzW10gPSBbXG4gICAgICB7IHg6IGN4IC0gaHgsIHk6IGN5IC0gaHksIHo6IGN6IC0gaHogfSxcbiAgICAgIHsgeDogY3ggKyBoeCwgeTogY3kgLSBoeSwgejogY3ogLSBoeiB9LFxuICAgICAgeyB4OiBjeCArIGh4LCB5OiBjeSArIGh5LCB6OiBjeiAtIGh6IH0sXG4gICAgICB7IHg6IGN4IC0gaHgsIHk6IGN5ICsgaHksIHo6IGN6IC0gaHogfSxcbiAgICAgIHsgeDogY3ggLSBoeCwgeTogY3kgLSBoeSwgejogY3ogKyBoeiB9LFxuICAgICAgeyB4OiBjeCArIGh4LCB5OiBjeSAtIGh5LCB6OiBjeiArIGh6IH0sXG4gICAgICB7IHg6IGN4ICsgaHgsIHk6IGN5ICsgaHksIHo6IGN6ICsgaHogfSxcbiAgICAgIHsgeDogY3ggLSBoeCwgeTogY3kgKyBoeSwgejogY3ogKyBoeiB9LFxuICAgIF07XG4gICAgY29uc3QgcGFpcnMgPSBbXG4gICAgICBbMCwgMV0sIFsxLCAyXSwgWzIsIDNdLCBbMywgMF0sXG4gICAgICBbNCwgNV0sIFs1LCA2XSwgWzYsIDddLCBbNywgNF0sXG4gICAgICBbMCwgNF0sIFsxLCA1XSwgWzIsIDZdLCBbMywgN10sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtpLCBqXSBvZiBwYWlycykge1xuICAgICAgZWRnZXMucHVzaCh7IGE6IHB0c1tpXSwgYjogcHRzW2pdLCBjb2xvciB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRWRnZXMoKTogRWRnZVtdIHtcbiAgICBjb25zdCBlZGdlczogRWRnZVtdID0gW107XG5cbiAgICAvLyBCYXNlIGNoYXNzaXMgd2lyZWZyYW1lIGZyYW1lXG4gICAgdGhpcy5hZGRCb3goZWRnZXMsIDAsIDAsIDAsIDQuOCwgMC4xNCwgNC44LCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjUpJyk7XG5cbiAgICBmb3IgKGNvbnN0IG1vZCBvZiB0aGlzLm1vZHVsZXMpIHtcbiAgICAgIGNvbnN0IGd4ID0gKG1vZC5jb2wgLSAyKSAqIDAuOTU7XG4gICAgICBjb25zdCBneiA9IChtb2Qucm93IC0gMikgKiAwLjk1O1xuICAgICAgY29uc3QgZGVmID0gQ09NUE9ORU5UX01BUFttb2QuY29tcG9uZW50SWRdO1xuICAgICAgY29uc3QgY29sb3IgPSBkZWY/LmFjY2VudENvbG9yID8/ICcjMzhiZGY4JztcblxuICAgICAgc3dpdGNoIChtb2QuY29tcG9uZW50SWQpIHtcbiAgICAgICAgY2FzZSAnY29yZSc6XG4gICAgICAgICAgdGhpcy5hZGRCb3goZWRnZXMsIGd4LCAwLjM4LCBneiwgMC44NSwgMC43MiwgMC44NSwgY29sb3IpO1xuICAgICAgICAgIHRoaXMuYWRkQm94KGVkZ2VzLCBneCwgMC4zOCwgZ3osIDAuNDIsIDAuOSwgMC40MiwgJyMwMGYwZmYnKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnc29sYXJfYXJyYXknOlxuICAgICAgICAgIHRoaXMuYWRkQm94KGVkZ2VzLCBneCwgMC4yOCwgZ3osIDAuODgsIDAuMDgsIDAuNjIsIGNvbG9yKTtcbiAgICAgICAgICBlZGdlcy5wdXNoKHtcbiAgICAgICAgICAgIGE6IHsgeDogZ3ggLSAwLjQ0LCB5OiAwLjI4LCB6OiBneiB9LFxuICAgICAgICAgICAgYjogeyB4OiBneCArIDAuNDQsIHk6IDAuMjgsIHo6IGd6IH0sXG4gICAgICAgICAgICBjb2xvcixcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBlZGdlcy5wdXNoKHtcbiAgICAgICAgICAgIGE6IHsgeDogZ3gsIHk6IDAuMDUsIHo6IGd6IH0sXG4gICAgICAgICAgICBiOiB7IHg6IGd4LCB5OiAwLjI4LCB6OiBneiB9LFxuICAgICAgICAgICAgY29sb3IsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2hpZ2hfZ2Fpbl9kaXNoJzpcbiAgICAgICAgY2FzZSAnbWVkX2FudGVubmEnOiB7XG4gICAgICAgICAgY29uc3QgcmFkID0gbW9kLmNvbXBvbmVudElkID09PSAnaGlnaF9nYWluX2Rpc2gnID8gMC41NiA6IDAuMzQ7XG4gICAgICAgICAgY29uc3QgaCA9IG1vZC5jb21wb25lbnRJZCA9PT0gJ2hpZ2hfZ2Fpbl9kaXNoJyA/IDAuODUgOiAwLjY4O1xuICAgICAgICAgIGNvbnN0IHNlZ3MgPSA4O1xuICAgICAgICAgIGNvbnN0IHJpbVkgPSBoO1xuICAgICAgICAgIGNvbnN0IGJhc2UgPSB7IHg6IGd4LCB5OiAwLjEyLCB6OiBneiB9O1xuICAgICAgICAgIGNvbnN0IGZlZWQgPSB7IHg6IGd4LCB5OiBoICsgMC4zNSwgejogZ3ogfTtcbiAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ3M7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgYTEgPSAoaSAvIHNlZ3MpICogTWF0aC5QSSAqIDI7XG4gICAgICAgICAgICBjb25zdCBhMiA9ICgoaSArIDEpIC8gc2VncykgKiBNYXRoLlBJICogMjtcbiAgICAgICAgICAgIGNvbnN0IHAxID0geyB4OiBneCArIE1hdGguY29zKGExKSAqIHJhZCwgeTogcmltWSwgejogZ3ogKyBNYXRoLnNpbihhMSkgKiByYWQgfTtcbiAgICAgICAgICAgIGNvbnN0IHAyID0geyB4OiBneCArIE1hdGguY29zKGEyKSAqIHJhZCwgeTogcmltWSwgejogZ3ogKyBNYXRoLnNpbihhMikgKiByYWQgfTtcbiAgICAgICAgICAgIGVkZ2VzLnB1c2goeyBhOiBwMSwgYjogcDIsIGNvbG9yIH0pO1xuICAgICAgICAgICAgZWRnZXMucHVzaCh7IGE6IGJhc2UsIGI6IHAxLCBjb2xvciB9KTtcbiAgICAgICAgICAgIGlmIChpICUgMiA9PT0gMCkgZWRnZXMucHVzaCh7IGE6IHAxLCBiOiBmZWVkLCBjb2xvciB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgY2FzZSAnc3Vuc2hpZWxkJzpcbiAgICAgICAgICAvLyBXaWRlIHByb3RlY3RpdmUgY2Fub3B5IGhvdmVyaW5nIGFib3ZlIGJheVxuICAgICAgICAgIHRoaXMuYWRkQm94KGVkZ2VzLCBneCwgMC41NSwgZ3osIDAuOSwgMC4wOCwgMC45LCBjb2xvcik7XG4gICAgICAgICAgdGhpcy5hZGRCb3goZWRnZXMsIGd4LCAwLjM4LCBneiwgMC43MiwgMC4wNiwgMC43MiwgY29sb3IpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdyYWRfdmF1bHQnOlxuICAgICAgICAgIHRoaXMuYWRkQm94KGVkZ2VzLCBneCwgMC40MiwgZ3osIDAuNzgsIDAuNzgsIDAuNzgsIGNvbG9yKTtcbiAgICAgICAgICB0aGlzLmFkZEJveChlZGdlcywgZ3gsIDAuNDIsIGd6LCAwLjUyLCAwLjUyLCAwLjUyLCAnI2ZmZmZmZicpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdudWNsZWFyX2Ryb25lJzpcbiAgICAgICAgICB0aGlzLmFkZEJveChlZGdlcywgZ3gsIDAuNDIsIGd6LCAwLjU2LCAwLjM0LCAwLjU2LCBjb2xvcik7XG4gICAgICAgICAgZWRnZXMucHVzaChcbiAgICAgICAgICAgIHsgYTogeyB4OiBneCAtIDAuNDgsIHk6IDAuNjIsIHo6IGd6IC0gMC40OCB9LCBiOiB7IHg6IGd4ICsgMC40OCwgeTogMC42MiwgejogZ3ogKyAwLjQ4IH0sIGNvbG9yIH0sXG4gICAgICAgICAgICB7IGE6IHsgeDogZ3ggKyAwLjQ4LCB5OiAwLjYyLCB6OiBneiAtIDAuNDggfSwgYjogeyB4OiBneCAtIDAuNDgsIHk6IDAuNjIsIHo6IGd6ICsgMC40OCB9LCBjb2xvciB9LFxuICAgICAgICAgICk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ21hZ25ldG9tZXRlcic6XG4gICAgICAgICAgdGhpcy5hZGRCb3goZWRnZXMsIGd4LCAwLjIyLCBneiwgMC40OCwgMC4zMiwgMC40OCwgY29sb3IpO1xuICAgICAgICAgIGVkZ2VzLnB1c2goeyBhOiB7IHg6IGd4LCB5OiAwLjM1LCB6OiBneiB9LCBiOiB7IHg6IGd4LCB5OiAxLjI1LCB6OiBneiB9LCBjb2xvciB9KTtcbiAgICAgICAgICB0aGlzLmFkZEJveChlZGdlcywgZ3gsIDEuMjgsIGd6LCAwLjIyLCAwLjIyLCAwLjIyLCAnI2ZmZmZmZicpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIHRoaXMuYWRkQm94KGVkZ2VzLCBneCwgMC4zMiwgZ3osIDAuNjgsIDAuNTIsIDAuNjgsIGNvbG9yKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgIH1cblxuICAgICAgLy8gQ29uZHVpdCBsaW5lIHRvIGNvcmVcbiAgICAgIGlmICghKG1vZC5yb3cgPT09IDIgJiYgbW9kLmNvbCA9PT0gMikpIHtcbiAgICAgICAgZWRnZXMucHVzaCh7XG4gICAgICAgICAgYTogeyB4OiAwLCB5OiAwLjEsIHo6IDAgfSxcbiAgICAgICAgICBiOiB7IHg6IGd4LCB5OiAwLjEsIHo6IGd6IH0sXG4gICAgICAgICAgY29sb3I6ICdyZ2JhKDAsIDI0MCwgMjU1LCAwLjM4KScsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBlZGdlcztcbiAgfVxuXG4gIHByaXZhdGUgcHJvamVjdChwOiBWZWMzLCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGRlcHRoOiBudW1iZXIgfSB7XG4gICAgY29uc3QgY29zWSA9IE1hdGguY29zKHRoaXMueWF3KTtcbiAgICBjb25zdCBzaW5ZID0gTWF0aC5zaW4odGhpcy55YXcpO1xuICAgIGNvbnN0IGNvc1AgPSBNYXRoLmNvcyh0aGlzLnBpdGNoKTtcbiAgICBjb25zdCBzaW5QID0gTWF0aC5zaW4odGhpcy5waXRjaCk7XG5cbiAgICAvLyBSb3RhdGUgYXJvdW5kIFlcbiAgICBjb25zdCB4MSA9IHAueCAqIGNvc1kgLSBwLnogKiBzaW5ZO1xuICAgIGNvbnN0IHoxID0gcC54ICogc2luWSArIHAueiAqIGNvc1k7XG4gICAgLy8gUm90YXRlIGFyb3VuZCBYIChwaXRjaClcbiAgICBjb25zdCB5MiA9IHAueSAqIGNvc1AgLSB6MSAqIHNpblA7XG4gICAgY29uc3QgejIgPSBwLnkgKiBzaW5QICsgejEgKiBjb3NQO1xuXG4gICAgY29uc3QgY2FtRGlzdCA9IDcuNDtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWluKHcsIGgpICogMC45MjtcbiAgICBjb25zdCBpbnYgPSBzY2FsZSAvIE1hdGgubWF4KDEuNSwgY2FtRGlzdCArIHoyKTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdyAvIDIgKyB4MSAqIGludixcbiAgICAgIHk6IGggKiAwLjU2IC0geTIgKiBpbnYsXG4gICAgICBkZXB0aDogejIsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHcgPSByZWN0LndpZHRoO1xuICAgIGNvbnN0IGggPSByZWN0LmhlaWdodDtcbiAgICBpZiAodyA8PSAwIHx8IGggPD0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIEhvbG9ncmFwaGljIGRhcmsgYmFja2Ryb3BcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgLyAyLCBoIC8gMiwgMTAsIHcgLyAyLCBoIC8gMiwgTWF0aC5tYXgodywgaCkgKiAwLjY1KTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzBmMmI0OCcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDcxMzI0Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGhvbG9ncmFtIGhvcml6b250YWwgc2NhbmxpbmVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDAsIDI0MCwgMjU1LCAwLjAzNSknO1xuICAgIGNvbnN0IG9mZnNldCA9IE1hdGguZmxvb3IoKHRoaXMudGltZVNlYyAqIDI0KSAlIDgpO1xuICAgIGZvciAobGV0IHkgPSBvZmZzZXQ7IHkgPCBoOyB5ICs9IDgpIHtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCB5LCB3LCAxKTtcbiAgICB9XG5cbiAgICAvLyBHbG93aW5nIGhvbG9ncmFwaGljIGJhc2UgcHJvamVjdGlvbiByaW5nXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgwLCAyNDAsIDI1NSwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKHcgLyAyLCBoICogMC43MiwgTWF0aC5taW4odywgaCkgKiAwLjM0LCBNYXRoLm1pbih3LCBoKSAqIDAuMTEsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGNvbnN0IGVkZ2VzID0gdGhpcy5idWlsZEVkZ2VzKCk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgZm9yIChjb25zdCBlIG9mIGVkZ2VzKSB7XG4gICAgICBjb25zdCBwMSA9IHRoaXMucHJvamVjdChlLmEsIHcsIGgpO1xuICAgICAgY29uc3QgcDIgPSB0aGlzLnByb2plY3QoZS5iLCB3LCBoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGUuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41NTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocDEueCwgcDEueSk7XG4gICAgICBjdHgubGluZVRvKHAyLngsIHAyLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gSFVEIGNvcm5lciB0ZWxlbWV0cnkgdGV4dFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNjAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDAsIDI0MCwgMjU1LCAwLjgpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dChgSE9MTy1DQUQgM0QgLy8gJHt0aGlzLm1vZHVsZXMubGVuZ3RofSBNT0RVTEVTYCwgMTAsIDE4KTtcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC43NSknO1xuICAgIGN0eC5maWxsVGV4dCgnRFJBRyBUTyBPUkJJVCcsIHcgLSAxMCwgaCAtIDEwKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBDT01QT05FTlRfTUFQLCBDT01QT05FTlRTLCBDT05DRVBUX1BPUFVQUywgSEFaQVJEUyB9IGZyb20gJy4vZGF0YS9jb21wb25lbnRzJztcbmltcG9ydCB7IE1JU1NJT05TIH0gZnJvbSAnLi9kYXRhL21pc3Npb25zJztcbmltcG9ydCB7IEJsdWVwcmludENhbnZhcyB9IGZyb20gJy4vcmVuZGVyL2JsdWVwcmludENhbnZhcyc7XG5pbXBvcnQgeyBkcmF3Q29tcG9uZW50U2NoZW1hdGljIH0gZnJvbSAnLi9yZW5kZXIvY29tcG9uZW50SWNvbnMnO1xuaW1wb3J0IHsgRHJ5UnVuQ2FudmFzIH0gZnJvbSAnLi9yZW5kZXIvZHJ5UnVuQ2FudmFzJztcbmltcG9ydCB7IEhvbG9XaXJlZnJhbWVSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyL2hvbG9XaXJlZnJhbWUnO1xuaW1wb3J0IHsgYnVpbGREcnlSdW5DaGVja3MsIGNvbXB1dGVUZWxlbWV0cnksIGdldEVmZmVjdGl2ZVBvd2VyVyB9IGZyb20gJy4vc2ltL3RlbGVtZXRyeSc7XG5pbXBvcnQge1xuICBDb21wb25lbnRDYXRlZ29yeSxcbiAgQ29tcG9uZW50SWQsXG4gIERyeVJ1bkNoZWNrLFxuICBIYXphcmRJZCxcbiAgTWlzc2lvbkJyaWVmLFxuICBQbGFjZWRNb2R1bGUsXG4gIFNhdmVEYXRhLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc29sYXJfcHJvYmVfYXJjaGl0ZWN0X3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY3VycmVudE1pc3Npb25JbmRleDogMCxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICByZXN1bHRzOiB7fSxcbiAgdG90YWxTY29yZTogMCxcbn07XG5cbmNvbnN0IFRVVE9SSUFMX1NURVBTID0gW1xuICB7XG4gICAgdGl0bGU6ICdTdGVwIDEgb2YgNDogUmVhZCB0aGUgTWlzc2lvbiBCcmllZicsXG4gICAgYm9keTogJ0V2ZXJ5IHdvcmxkIGluIHRoZSBTb2xhciBTeXN0ZW0gaGFzIGRpZmZlcmVudCBjaGFsbGVuZ2VzISBDaGVjayB0aGUgTWlzc2lvbiBCcmllZiBvbiB0aGUgcmlnaHQgKG9yIHRoZSBcIjMuIEJyaWVmXCIgdGFiIG9uIHBob25lcykgdG8gc2VlIHlvdXIgdGFyZ2V0IHBsYW5ldCwgaXRzIHN1bmxpZ2h0IHN0cmVuZ3RoLCBoYXphcmRzLCBhbmQgcmVxdWlyZWQgc2NpZW50aWZpYyBpbnN0cnVtZW50cy4nLFxuICAgIHRpcDogJ1RpcDogQ2xpY2sgYW55IEhhemFyZCBjaGlwIG9yIGFueSBcImlcIiBidXR0b24gdG8gcmVhZCBhIHBsYWluLWxhbmd1YWdlIGV4cGxhbmF0aW9uIGFuZCBhIHJlYWwtd29ybGQgTkFTQSBtaXNzaW9uIGV4YW1wbGUhJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RlcCAyIG9mIDQ6IFNuYXAgUG93ZXIgJiBDb21tcyBvbnRvIHRoZSBHcmlkJyxcbiAgICBib2R5OiAnVGhlIGNlbnRlciBiYXkgaG9sZHMgeW91ciBDb3JlIEZsaWdodCBDb21wdXRlci4gUGljayBhIFBvd2VyIG1vZHVsZSAobGlrZSBhIFNvbGFyIEFycmF5IFdpbmcgbmVhciB0aGUgU3VuLCBvciBhbiBSVEcgTnVjbGVhciBCYXR0ZXJ5IGluIGRlZXAgc3BhY2UpIGFuZCBhIENvbW11bmljYXRpb25zIGFudGVubmEsIHRoZW4gY2xpY2sgb3IgZHJhZyB0aGVtIG9udG8gYW55IG9wZW4gYmx1ZXByaW50IGJheS4nLFxuICAgIHRpcDogJ1RpcDogVG8gcmVtb3ZlIGEgbW9kdWxlLCByaWdodC1jbGljayBpdFx1MjAxNG9yIHNpbXBseSBjbGljay90YXAgYW4gb2NjdXBpZWQgYmF5IHdpdGggdGhlIHNhbWUgcGFydCBzZWxlY3RlZC4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdTdGVwIDMgb2YgNDogV2F0Y2ggTWFzcyAmIE5ldCBQb3dlciBCdWRnZXRzJyxcbiAgICBib2R5OiAnTG9vayBhdCB0aGUgdG9wIGdhdWdlcyEgWW91ciBzcGFjZWNyYWZ0IG11c3Qgc3RheSBhdCBvciBiZWxvdyB0aGUgcm9ja2V0XHUyMDE5cyBMYXVuY2ggTWFzcyBsaW1pdCAoa2cpIGFuZCBtYWludGFpbiBOZXQgUG93ZXIgb2YgMCBXIG9yIGhpZ2hlci4gV2F0Y2ggdGhlIFByZS1GbGlnaHQgQ2hlY2tsaXN0IHR1cm4gZ3JlZW4gYXMgeW91IG1hdGNoIGV2ZXJ5IHJlcXVpcmVtZW50LicsXG4gICAgdGlwOiAnVGlwOiBMaWdodGVyIHByb2JlcyB3aXRoIGhlYWx0aHkgcG93ZXIgbWFyZ2lucyBlYXJuIGhpZ2hlciBzY29yZXMgYW5kIDMtU3RhciBIYWxsIG9mIEZhbWUgYmFkZ2VzIScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1N0ZXAgNCBvZiA0OiBJbnNwZWN0IDNEIFdpcmVmcmFtZSAmIFJ1biBEcnktUnVuJyxcbiAgICBib2R5OiAnT3JiaXQgdGhlIGxpdmUgSG9sb2dyYXBoaWMgM0QgV2lyZWZyYW1lIHRvIGluc3BlY3QgeW91ciBidWlsZCBmcm9tIGV2ZXJ5IGFuZ2xlLiBXaGVuIHJlYWR5LCBwcmVzcyBcIlJVTiBEUlktUlVOIFNJTVVMQVRJT05cIiB0byB0ZXN0IHlvdXIgcHJvYmUgYXQgdGhlIHRhcmdldCB3b3JsZCEnLFxuICAgIHRpcDogJ1JlYWR5IHRvIGVuZ2luZWVyIHlvdXIgZmlyc3QgbHVuYXIgb3JiaXRlcj8gTGV0XHUyMDE5cyBidWlsZCEnLFxuICB9LFxuXTtcblxuY2xhc3MgU29sYXJQcm9iZUFyY2hpdGVjdEFwcCB7XG4gIHByaXZhdGUgc291bmQgPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbWlzc2lvbklkeCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlQ2F0ZWdvcnk6IENvbXBvbmVudENhdGVnb3J5ID0gJ3Bvd2VyJztcbiAgcHJpdmF0ZSBzZWxlY3RlZENvbXBvbmVudDogQ29tcG9uZW50SWQgPSAnc29sYXJfYXJyYXknO1xuICBwcml2YXRlIG1vZHVsZXM6IFBsYWNlZE1vZHVsZVtdID0gW107XG4gIHByaXZhdGUgY3Vyc29yUm93ID0gMjtcbiAgcHJpdmF0ZSBjdXJzb3JDb2wgPSAxO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IC0xO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgYmx1ZXByaW50ITogQmx1ZXByaW50Q2FudmFzO1xuICBwcml2YXRlIG1pbmlIb2xvITogSG9sb1dpcmVmcmFtZVJlbmRlcmVyO1xuICBwcml2YXRlIGZ1bGxIb2xvITogSG9sb1dpcmVmcmFtZVJlbmRlcmVyO1xuICBwcml2YXRlIGRyeVJ1bkNhbnZhcyE6IERyeVJ1bkNhbnZhcztcblxuICBwcml2YXRlIGRyeVJ1bkFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGRyeVJ1blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBkcnlSdW5DaGVja3M6IERyeVJ1bkNoZWNrW10gPSBbXTtcbiAgcHJpdmF0ZSBkcnlSdW5QYXNzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcnlSdW5TdW1tYXJ5ID0gJyc7XG4gIHByaXZhdGUgZHJ5UnVuU3RhcnMgPSAwO1xuICBwcml2YXRlIGRyeVJ1blNjb3JlID0gMDtcbiAgcHJpdmF0ZSBkcnlSdW5SZXZlYWxlZCA9IDA7XG4gIHByaXZhdGUgZHJ5UnVuRmluaXNoZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuXG4gIHB1YmxpYyBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFt0aGlzLmxvYWRTYXZlKCksIHRoaXMuc291bmQuaW5pdCgpLCB0aGlzLndhaXRGb3JGb250cygpXSk7XG5cbiAgICBjb25zdCBicENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdibHVlcHJpbnQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3QgbWluaUhvbG9DYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWluaS1ob2xvLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGZ1bGxIb2xvQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1bGwtaG9sby1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICBjb25zdCBkcnlDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJ5cnVuLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuXG4gICAgdGhpcy5ibHVlcHJpbnQgPSBuZXcgQmx1ZXByaW50Q2FudmFzKGJwQ2FudmFzLCB7XG4gICAgICBvbkNlbGxDbGljazogKHJvdywgY29sKSA9PiB0aGlzLmhhbmRsZUNlbGxDbGljayhyb3csIGNvbCksXG4gICAgICBvbkNlbGxSaWdodENsaWNrOiAocm93LCBjb2wpID0+IHRoaXMuaGFuZGxlQ2VsbFJlbW92ZShyb3csIGNvbCksXG4gICAgICBvbkNlbGxIb3ZlcjogKCkgPT4ge30sXG4gICAgfSk7XG4gICAgdGhpcy5taW5pSG9sbyA9IG5ldyBIb2xvV2lyZWZyYW1lUmVuZGVyZXIobWluaUhvbG9DYW52YXMpO1xuICAgIHRoaXMuZnVsbEhvbG8gPSBuZXcgSG9sb1dpcmVmcmFtZVJlbmRlcmVyKGZ1bGxIb2xvQ2FudmFzKTtcbiAgICB0aGlzLmRyeVJ1bkNhbnZhcyA9IG5ldyBEcnlSdW5DYW52YXMoZHJ5Q2FudmFzKTtcblxuICAgIHRoaXMuYmluZFVJKCk7XG4gICAgdGhpcy5sb2FkTWlzc2lvbih0aGlzLnNhdmUuY3VycmVudE1pc3Npb25JbmRleCwgZmFsc2UpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmUsIHsgaW50ZXJ2YWxNczogMTIwMDAsIGtleTogU0FWRV9LRVkgfSk7XG5cbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHdhaXRGb3JGb250cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5ID8/IFByb21pc2UucmVzb2x2ZSgpLFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzKSA9PiBzZXRUaW1lb3V0KHJlcywgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgbG9hZFNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIuaXNGaW5pdGUocmF3LmN1cnJlbnRNaXNzaW9uSW5kZXgpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oTUlTU0lPTlMubGVuZ3RoIC0gMSwgTnVtYmVyKHJhdy5jdXJyZW50TWlzc2lvbkluZGV4KSkpXG4gICAgICAgIDogMDtcbiAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgIC4uLnJhdyxcbiAgICAgICAgY3VycmVudE1pc3Npb25JbmRleDogaWR4LFxuICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cykgPyByYXcuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgICAgIHJlc3VsdHM6IHJhdy5yZXN1bHRzICYmIHR5cGVvZiByYXcucmVzdWx0cyA9PT0gJ29iamVjdCcgPyByYXcucmVzdWx0cyA6IHt9LFxuICAgICAgICB0b3RhbFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsU2NvcmUpID8gTnVtYmVyKHJhdy50b3RhbFNjb3JlKSA6IDAsXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIGdldCBtaXNzaW9uKCk6IE1pc3Npb25CcmllZiB7XG4gICAgcmV0dXJuIE1JU1NJT05TW3RoaXMubWlzc2lvbklkeF0gPz8gTUlTU0lPTlNbMF07XG4gIH1cblxuICBwcml2YXRlIHJlc2V0R3JpZFRvQ29yZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZHVsZXMgPSBbeyByb3c6IDIsIGNvbDogMiwgY29tcG9uZW50SWQ6ICdjb3JlJywgcGxhY2VkQXQ6IHBlcmZvcm1hbmNlLm5vdygpIH1dO1xuICB9XG5cbiAgcHVibGljIGxvYWRNaXNzaW9uKGluZGV4OiBudW1iZXIsIHNob3dDb25jZXB0UG9wdXBzID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbklkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5zYXZlLmN1cnJlbnRNaXNzaW9uSW5kZXggPSB0aGlzLm1pc3Npb25JZHg7XG4gICAgdGhpcy5yZXNldEdyaWRUb0NvcmUoKTtcbiAgICB0aGlzLnN5bmNBbGxWaWV3cygpO1xuXG4gICAgaWYgKHNob3dDb25jZXB0UG9wdXBzICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuY2hlY2tBbmRTaG93TmV3Q29uY2VwdHMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQW5kU2hvd05ld0NvbmNlcHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHVuc2VlbiA9IHRoaXMubWlzc2lvbi5pbnRyb2R1Y2VzQ29uY2VwdHMuZmlsdGVyKFxuICAgICAgKGNpZCkgPT4gIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY2lkKSAmJiBDT05DRVBUX1BPUFVQU1tjaWRdLFxuICAgICk7XG4gICAgaWYgKHVuc2Vlbi5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IGNvbmNlcHRJZCA9IHVuc2VlblswXTtcbiAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICBjb25zdCBjID0gQ09OQ0VQVF9QT1BVUFNbY29uY2VwdElkXTtcbiAgICB0aGlzLm9wZW5JbmZvTW9kYWwoXG4gICAgICBjLnRpdGxlLFxuICAgICAgYFxuICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzcHg7Y29sb3I6JHtjLmFjY2VudENvbG9yfTtmb250LXdlaWdodDo3MDA7bGV0dGVyLXNwYWNpbmc6MC40cHg7XCI+JHtjLnN1YnRpdGxlfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImJyaWVmLXRleHRcIiBzdHlsZT1cImZvbnQtc2l6ZToxNHB4O1wiPiR7Yy5ib2R5fTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVkdS1jYWxsb3V0XCI+XG4gICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIEFlcm9zcGFjZSBDb25uZWN0aW9uPC9zdHJvbmc+XG4gICAgICAgICAgJHtjLnJlYWxXb3JsZEV4YW1wbGV9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYCxcbiAgICAgIGA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImNvbmNlcHQtb2stYnRuXCI+R290IEl0ISBMZXRcdTIwMTlzIERlc2lnbjwvYnV0dG9uPmAsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW9rLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuY2xvc2VJbmZvTW9kYWwoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNlbGxDbGljayhyb3c6IG51bWJlciwgY29sOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChyb3cgPT09IDIgJiYgY29sID09PSAyKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaG93Q29tcG9uZW50SW5mb01vZGFsKCdjb3JlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZXhpc3RpbmdJZHggPSB0aGlzLm1vZHVsZXMuZmluZEluZGV4KChtKSA9PiBtLnJvdyA9PT0gcm93ICYmIG0uY29sID09PSBjb2wpO1xuICAgIGlmIChleGlzdGluZ0lkeCA+PSAwKSB7XG4gICAgICBjb25zdCBleGlzdGluZyA9IHRoaXMubW9kdWxlc1tleGlzdGluZ0lkeF07XG4gICAgICBpZiAoZXhpc3RpbmcuY29tcG9uZW50SWQgPT09IHRoaXMuc2VsZWN0ZWRDb21wb25lbnQpIHtcbiAgICAgICAgdGhpcy5tb2R1bGVzLnNwbGljZShleGlzdGluZ0lkeCwgMSk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVJlbW92ZSgpO1xuICAgICAgICB0aGlzLmJsdWVwcmludC50cmlnZ2VyUmlwcGxlKHJvdywgY29sLCAnIzk0YTNiOCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5tb2R1bGVzW2V4aXN0aW5nSWR4XSA9IHtcbiAgICAgICAgICByb3csXG4gICAgICAgICAgY29sLFxuICAgICAgICAgIGNvbXBvbmVudElkOiB0aGlzLnNlbGVjdGVkQ29tcG9uZW50LFxuICAgICAgICAgIHBsYWNlZEF0OiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5U25hcCgpO1xuICAgICAgICB0aGlzLmJsdWVwcmludC50cmlnZ2VyUmlwcGxlKHJvdywgY29sLCBDT01QT05FTlRfTUFQW3RoaXMuc2VsZWN0ZWRDb21wb25lbnRdLmFjY2VudENvbG9yKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2R1bGVzLnB1c2goe1xuICAgICAgICByb3csXG4gICAgICAgIGNvbCxcbiAgICAgICAgY29tcG9uZW50SWQ6IHRoaXMuc2VsZWN0ZWRDb21wb25lbnQsXG4gICAgICAgIHBsYWNlZEF0OiBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U25hcCgpO1xuICAgICAgdGhpcy5ibHVlcHJpbnQudHJpZ2dlclJpcHBsZShyb3csIGNvbCwgQ09NUE9ORU5UX01BUFt0aGlzLnNlbGVjdGVkQ29tcG9uZW50XS5hY2NlbnRDb2xvcik7XG4gICAgfVxuXG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgdGhpcy5zeW5jQWxsVmlld3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2VsbFJlbW92ZShyb3c6IG51bWJlciwgY29sOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChyb3cgPT09IDIgJiYgY29sID09PSAyKSByZXR1cm47XG4gICAgY29uc3QgaWR4ID0gdGhpcy5tb2R1bGVzLmZpbmRJbmRleCgobSkgPT4gbS5yb3cgPT09IHJvdyAmJiBtLmNvbCA9PT0gY29sKTtcbiAgICBpZiAoaWR4ID49IDApIHtcbiAgICAgIHRoaXMubW9kdWxlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICAgIHRoaXMuc291bmQucGxheVJlbW92ZSgpO1xuICAgICAgdGhpcy5ibHVlcHJpbnQudHJpZ2dlclJpcHBsZShyb3csIGNvbCwgJyNmNDNmNWUnKTtcbiAgICAgIHRoaXMuc3luY0FsbFZpZXdzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVUkoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgQ1RBIChhbHNvIGFsbG93IGNsaWNraW5nL3RhcHBpbmcgdGl0bGUgb3ZlcmxheSBidXR0b24pXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEZyb21UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2F0ZWdvcnkgdGFic1xuICAgIGNvbnN0IGNhdFRhYnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2F0LXRhYnMnKTtcbiAgICBjYXRUYWJzPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSAoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpLmNsb3Nlc3Q8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2F0LXRhYicpO1xuICAgICAgaWYgKCFidG4gfHwgIWJ0bi5kYXRhc2V0LmNhdCkgcmV0dXJuO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYWN0aXZlQ2F0ZWdvcnkgPSBidG4uZGF0YXNldC5jYXQgYXMgQ29tcG9uZW50Q2F0ZWdvcnk7XG4gICAgICBjb25zdCBmaXJzdEluQ2F0ID0gQ09NUE9ORU5UUy5maW5kKChjKSA9PiBjLmNhdGVnb3J5ID09PSB0aGlzLmFjdGl2ZUNhdGVnb3J5KTtcbiAgICAgIGlmIChmaXJzdEluQ2F0KSB0aGlzLnNlbGVjdGVkQ29tcG9uZW50ID0gZmlyc3RJbkNhdC5pZDtcbiAgICAgIHRoaXMucmVuZGVyUGFsZXR0ZSgpO1xuICAgICAgdGhpcy5ibHVlcHJpbnQuc2V0U3RhdGUodGhpcy5tb2R1bGVzLCB0aGlzLm1pc3Npb24sIHRoaXMuc2VsZWN0ZWRDb21wb25lbnQpO1xuICAgIH0pO1xuXG4gICAgLy8gTW9iaWxlIHBhbmVsIHRhYnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9iaWxlLXRhYnMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0PEhUTUxCdXR0b25FbGVtZW50PignLm1vYmlsZS10YWItYnRuJyk7XG4gICAgICBpZiAoIWJ0biB8fCAhYnRuLmRhdGFzZXQudGFiKSByZXR1cm47XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgY29uc3Qgd3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya3NwYWNlJyk7XG4gICAgICBpZiAod3MpIHdzLmRhdGFzZXQubW9iaWxlVGFiID0gYnRuLmRhdGFzZXQudGFiO1xuICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLm1vYmlsZS10YWItYnRuJykuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgICBiLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGIgPT09IGJ0bik7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDbGVhciBiYXlzXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVJlbW92ZSgpO1xuICAgICAgdGhpcy5yZXNldEdyaWRUb0NvcmUoKTtcbiAgICAgIHRoaXMuc3luY0FsbFZpZXdzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBIb2xvIDNEIG1vZGFsXG4gICAgY29uc3Qgb3BlbkhvbG8gPSAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlSYWRhclBpbmcoKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdob2xvLW1vZGFsJyk/LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgdCA9IGNvbXB1dGVUZWxlbWV0cnkodGhpcy5tb2R1bGVzLCB0aGlzLm1pc3Npb24pO1xuICAgICAgY29uc3QgbGluZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdob2xvLXN0YXRzLWxpbmUnKTtcbiAgICAgIGlmIChsaW5lKSB7XG4gICAgICAgIGxpbmUudGV4dENvbnRlbnQgPSBgQXNzZW1ibGVkIFByb2JlOiAke3QubW9kdWxlQ291bnR9IG1vZHVsZXMgXHUyMDIyIExhdW5jaCBNYXNzOiAke3QudG90YWxNYXNzS2d9LyR7dC5tYXhNYXNzS2d9IGtnIFx1MjAyMiBOZXQgUG93ZXI6ICR7dC5uZXRQb3dlclcgPj0gMCA/ICcrJyA6ICcnfSR7dC5uZXRQb3dlcld9IFcuIERyYWcgYW55d2hlcmUgb24gdGhlIGhvbG9ncmFtIHRvIG9yYml0LmA7XG4gICAgICB9XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5mdWxsSG9sby5yZXNpemUoKSk7XG4gICAgfTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhvbG8tbW9kYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBvcGVuSG9sbyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hvbG8tbW9kYWwtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hvbG8tbW9kYWwnKT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hvbG8tbW9kYWwtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hvbG8tbW9kYWwnKT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBSdW4gRHJ5LVJ1biBTaW11bGF0aW9uXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0RHJ5UnVuKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1tb2RhbC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VEcnlSdW4oKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1lZGl0LWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VEcnlSdW4oKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1uZXh0LWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlRHJ5UnVuKCk7XG4gICAgICBpZiAodGhpcy5taXNzaW9uSWR4ICsgMSA8IE1JU1NJT05TLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmxvYWRNaXNzaW9uKHRoaXMubWlzc2lvbklkeCArIDEsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5vcGVuTWlzc2lvbnNNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTWlzc2lvbnMgLyBIYWxsIG9mIEZhbWUgbW9kYWxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1pc3Npb25zJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3Blbk1pc3Npb25zTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlzc2lvbnMtbW9kYWwtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb25zLW1vZGFsJyk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9ucy1tb2RhbC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlzc2lvbnMtbW9kYWwnKT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBSZWFsLXdvcmxkIG1pc3Npb24gYnV0dG9uXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWFsLW1pc3Npb24nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuSW5mb01vZGFsKFxuICAgICAgICBgUmVhbC1Xb3JsZCBNaXNzaW9uOiAke3RoaXMubWlzc2lvbi5yZWFsTWlzc2lvbk5hbWV9YCxcbiAgICAgICAgYFxuICAgICAgICAgIDxwIGNsYXNzPVwiYnJpZWYtdGV4dFwiIHN0eWxlPVwiZm9udC1zaXplOjE0cHg7XCI+JHt0aGlzLm1pc3Npb24ucmVhbE1pc3Npb25TdW1tYXJ5fTwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZWR1LWNhbGxvdXRcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+VGFyZ2V0IFdvcmxkOiAke3RoaXMubWlzc2lvbi50YXJnZXRCb2R5fSAoJHt0aGlzLm1pc3Npb24uZGlzdGFuY2VBVX0pPC9zdHJvbmc+XG4gICAgICAgICAgICBTdW5saWdodCBpbnRlbnNpdHkgaGVyZSBpcyA8Yj4ke01hdGgucm91bmQodGhpcy5taXNzaW9uLnNvbGFyRmFjdG9yICogMTAwKX0lPC9iPiBvZiBFYXJ0aFx1MjAxOXMgc3VubGlnaHQuXG4gICAgICAgICAgICBMYXVuY2ggbWFzcyBidWRnZXQ6IDxiPiR7dGhpcy5taXNzaW9uLm1heE1hc3NLZ30ga2c8L2I+LlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgLFxuICAgICAgICBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJybS1va1wiPkJhY2sgdG8gQmx1ZXByaW50PC9idXR0b24+YCxcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdybS1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgICAgICB0aGlzLmNsb3NlSW5mb01vZGFsKCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0sXG4gICAgICApO1xuICAgIH0pO1xuXG4gICAgLy8gVHV0b3JpYWwgSGVscCBidXR0b25cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlbHAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWxTdGVwKDApO1xuICAgIH0pO1xuXG4gICAgLy8gSW5mbyBtb2RhbCBjbG9zZVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmZvLW1vZGFsLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VJbmZvTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgY29uc3QgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpO1xuICAgIGNvbnN0IHN5bmNNdXRlSWNvbiA9ICgpID0+IHtcbiAgICAgIGlmIChtdXRlQnRuKSBtdXRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIH07XG4gICAgc3luY011dGVJY29uKCk7XG4gICAgbXV0ZUJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHN5bmNNdXRlSWNvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gVHV0b3JpYWwgY29hY2ggYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtY29hY2gtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlVHV0b3JpYWxDb2FjaCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtY29hY2gtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgKyAxID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmNsb3NlVHV0b3JpYWxDb2FjaCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5vcGVuVHV0b3JpYWxTdGVwKHRoaXMudHV0b3JpYWxTdGVwICsgMSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgJiBibHVlcHJpbnQgZ3JpZCBjdXJzb3IgY29udHJvbHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMuY2xvc2VJbmZvTW9kYWwoKTtcbiAgICAgICAgdGhpcy5jbG9zZURyeVJ1bigpO1xuICAgICAgICB0aGlzLmNsb3NlVHV0b3JpYWxDb2FjaCgpO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaG9sby1tb2RhbCcpPy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb25zLW1vZGFsJyk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEZyb21UaXRsZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmRyeVJ1bkFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBrID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrID09PSAnYXJyb3d1cCcgfHwgayA9PT0gJ3cnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jdXJzb3JSb3cgPSAodGhpcy5jdXJzb3JSb3cgKyA0KSAlIDU7XG4gICAgICAgIHRoaXMuc3luY0FsbFZpZXdzKCk7XG4gICAgICB9IGVsc2UgaWYgKGsgPT09ICdhcnJvd2Rvd24nIHx8IGsgPT09ICdzJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY3Vyc29yUm93ID0gKHRoaXMuY3Vyc29yUm93ICsgMSkgJSA1O1xuICAgICAgICB0aGlzLnN5bmNBbGxWaWV3cygpO1xuICAgICAgfSBlbHNlIGlmIChrID09PSAnYXJyb3dsZWZ0JyB8fCBrID09PSAnYScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmN1cnNvckNvbCA9ICh0aGlzLmN1cnNvckNvbCArIDQpICUgNTtcbiAgICAgICAgdGhpcy5zeW5jQWxsVmlld3MoKTtcbiAgICAgIH0gZWxzZSBpZiAoayA9PT0gJ2Fycm93cmlnaHQnIHx8IGsgPT09ICdkJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY3Vyc29yQ29sID0gKHRoaXMuY3Vyc29yQ29sICsgMSkgJSA1O1xuICAgICAgICB0aGlzLnN5bmNBbGxWaWV3cygpO1xuICAgICAgfSBlbHNlIGlmIChrID09PSAnICcgfHwgayA9PT0gJ2VudGVyJykge1xuICAgICAgICBpZiAoKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgYXMgSFRNTEVsZW1lbnQpPy50YWdOYW1lID09PSAnQlVUVE9OJykgcmV0dXJuO1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuaGFuZGxlQ2VsbENsaWNrKHRoaXMuY3Vyc29yUm93LCB0aGlzLmN1cnNvckNvbCk7XG4gICAgICB9IGVsc2UgaWYgKGsgPT09ICcxJyB8fCBrID09PSAnMicgfHwgayA9PT0gJzMnIHx8IGsgPT09ICc0Jykge1xuICAgICAgICBjb25zdCBjYXRzOiBDb21wb25lbnRDYXRlZ29yeVtdID0gWydwb3dlcicsICdwcm90ZWN0aW9uJywgJ2NvbW1zJywgJ3NjaWVuY2UnXTtcbiAgICAgICAgdGhpcy5hY3RpdmVDYXRlZ29yeSA9IGNhdHNbTnVtYmVyKGspIC0gMV07XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gQ09NUE9ORU5UUy5maW5kKChjKSA9PiBjLmNhdGVnb3J5ID09PSB0aGlzLmFjdGl2ZUNhdGVnb3J5KTtcbiAgICAgICAgaWYgKGZpcnN0KSB0aGlzLnNlbGVjdGVkQ29tcG9uZW50ID0gZmlyc3QuaWQ7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3luY0FsbFZpZXdzKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0RnJvbVRpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlMYXVuY2goKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoJ29uLXRpdGxlJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLnN5bmNBbGxWaWV3cygpO1xuXG4gICAgaWYgKCF0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMub3BlblR1dG9yaWFsU3RlcCgwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jaGVja0FuZFNob3dOZXdDb25jZXB0cygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3BlblR1dG9yaWFsU3RlcChzdGVwSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGVwSW5kZXhdO1xuICAgIGlmICghc3RlcCkgcmV0dXJuO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gc3RlcEluZGV4O1xuICAgIGNvbnN0IGlzTGFzdCA9IHN0ZXBJbmRleCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMTtcblxuICAgIGNvbnN0IGNvYWNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWNvYWNoJyk7XG4gICAgY29uc3QgdGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtY29hY2gtdGl0bGUnKTtcbiAgICBjb25zdCBib2R5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWNvYWNoLWJvZHknKTtcbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1jb2FjaC1uZXh0Jyk7XG4gICAgaWYgKHRpdGxlRWwpIHRpdGxlRWwudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIGlmIChib2R5RWwpIGJvZHlFbC50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICBpZiAobmV4dEJ0bikgbmV4dEJ0bi50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdHb3QgSXQhIFx1MjcxMycgOiAnTmV4dCBcdTI1QjYnO1xuICAgIGNvYWNoPy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VUdXRvcmlhbENvYWNoKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWNvYWNoJyk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2hlY2tBbmRTaG93TmV3Q29uY2VwdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbXBvbmVudEluZm9Nb2RhbChpZDogQ29tcG9uZW50SWQpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSBDT01QT05FTlRfTUFQW2lkXTtcbiAgICBjb25zdCBlZmZQID0gZ2V0RWZmZWN0aXZlUG93ZXJXKGlkLCB0aGlzLm1pc3Npb24pO1xuICAgIHRoaXMub3BlbkluZm9Nb2RhbChcbiAgICAgIGRlZi5uYW1lLFxuICAgICAgYFxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2dhcDoxMHB4O2ZsZXgtd3JhcDp3cmFwO2ZvbnQtZmFtaWx5OidTcGFjZSBNb25vJyxtb25vc3BhY2U7Zm9udC1zaXplOjEycHg7XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaXNzaW9uLWJhZGdlXCI+TUFTUzogJHtkZWYubWFzc0tnfSBrZzwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pc3Npb24tYmFkZ2VcIiBzdHlsZT1cImJvcmRlci1jb2xvcjoke2VmZlAgPj0gMCA/ICcjMzRkMzk5JyA6ICcjMzhiZGY4J307Y29sb3I6JHtlZmZQID49IDAgPyAnIzM0ZDM5OScgOiAnIzM4YmRmOCd9O1wiPlxuICAgICAgICAgICAgUE9XRVIgSEVSRTogJHtlZmZQID49IDAgPyAnKycgOiAnJ30ke2VmZlB9IFdcbiAgICAgICAgICA8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImJyaWVmLXRleHRcIiBzdHlsZT1cImZvbnQtc2l6ZToxNHB4O1wiPjxzdHJvbmc+V2hhdCBpdCBkb2VzOjwvc3Ryb25nPiAke2RlZi5raWRTdW1tYXJ5fTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJicmllZi10ZXh0XCIgc3R5bGU9XCJmb250LXNpemU6MTMuNXB4O2NvbG9yOiNjYmQ1ZTE7XCI+PHN0cm9uZz5Ib3cgaXQgd29ya3M6PC9zdHJvbmc+ICR7ZGVmLmhvd0l0V29ya3N9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZWR1LWNhbGxvdXRcIj5cbiAgICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgTWlzc2lvbjogJHtkZWYucmVhbFdvcmxkTWlzc2lvbn08L3N0cm9uZz5cbiAgICAgICAgICAke2RlZi5yZWFsV29ybGRGYWN0fVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGAsXG4gICAgICBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJjb21wLWluZm8tb2tcIj5DbG9zZTwvYnV0dG9uPmAsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wLWluZm8tb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLmNsb3NlSW5mb01vZGFsKCk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93SGF6YXJkSW5mb01vZGFsKGhhemFyZElkOiBIYXphcmRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGggPSBIQVpBUkRTW2hhemFyZElkXTtcbiAgICB0aGlzLm9wZW5JbmZvTW9kYWwoXG4gICAgICBgSGF6YXJkOiAke2gubmFtZX1gLFxuICAgICAgYFxuICAgICAgICA8cCBjbGFzcz1cImJyaWVmLXRleHRcIiBzdHlsZT1cImZvbnQtc2l6ZToxNHB4O1wiPiR7aC5raWRTdW1tYXJ5fTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVkdS1jYWxsb3V0XCIgc3R5bGU9XCJib3JkZXItbGVmdC1jb2xvcjojMzRkMzk5O1wiPlxuICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJjb2xvcjojMzRkMzk5O1wiPkVuZ2luZWVyaW5nIFNvbHV0aW9uPC9zdHJvbmc+XG4gICAgICAgICAgJHtoLnNvbHV0aW9uSGludH1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlZHUtY2FsbG91dFwiPlxuICAgICAgICAgIDxzdHJvbmc+UmVhbC1Xb3JsZCBTcGFjZSBGYWN0PC9zdHJvbmc+XG4gICAgICAgICAgJHtoLnJlYWxXb3JsZE5vdGV9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYCxcbiAgICAgIGA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImhhei1pbmZvLW9rXCI+R290IEl0PC9idXR0b24+YCxcbiAgICAgICgpID0+IHtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hhei1pbmZvLW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5jbG9zZUluZm9Nb2RhbCgpO1xuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkluZm9Nb2RhbCh0aXRsZTogc3RyaW5nLCBib2R5SHRtbDogc3RyaW5nLCBmb290SHRtbDogc3RyaW5nLCBvbk1vdW50PzogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IG1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luZm8tbW9kYWwnKTtcbiAgICBjb25zdCB0aXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luZm8tbW9kYWwtdGl0bGUnKTtcbiAgICBjb25zdCBib2R5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5mby1tb2RhbC1ib2R5Jyk7XG4gICAgY29uc3QgZm9vdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luZm8tbW9kYWwtZm9vdCcpO1xuICAgIGlmICghbW9kYWwgfHwgIXRpdGxlRWwgfHwgIWJvZHlFbCB8fCAhZm9vdEVsKSByZXR1cm47XG5cbiAgICB0aXRsZUVsLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgYm9keUVsLmlubmVySFRNTCA9IGJvZHlIdG1sO1xuICAgIGZvb3RFbC5pbm5lckhUTUwgPSBmb290SHRtbDtcbiAgICBtb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBvbk1vdW50Py4oKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VJbmZvTW9kYWwoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luZm8tbW9kYWwnKT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5NaXNzaW9uc01vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IG1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb25zLW1vZGFsJyk7XG4gICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLWdyaWQnKTtcbiAgICBjb25zdCBiYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaG9mLXJhbmstYmFubmVyJyk7XG4gICAgaWYgKCFtb2RhbCB8fCAhZ3JpZCB8fCAhYmFubmVyKSByZXR1cm47XG5cbiAgICBjb25zdCBjb21wbGV0ZWRDb3VudCA9IE9iamVjdC52YWx1ZXModGhpcy5zYXZlLnJlc3VsdHMpLmZpbHRlcigocikgPT4gci5jb21wbGV0ZWQpLmxlbmd0aDtcbiAgICBjb25zdCB0b3RhbFN0YXJzID0gT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmUucmVzdWx0cykucmVkdWNlKChzLCByKSA9PiBzICsgKHIuc3RhcnMgfHwgMCksIDApO1xuICAgIGxldCByYW5rID0gJ0p1bmlvciBTeXN0ZW1zIEFwcHJlbnRpY2UnO1xuICAgIGlmIChjb21wbGV0ZWRDb3VudCA+PSAxMCkgcmFuayA9ICdHcmFuZCBGbGFnc2hpcCBQcm9iZSBBcmNoaXRlY3QnO1xuICAgIGVsc2UgaWYgKGNvbXBsZXRlZENvdW50ID49IDcpIHJhbmsgPSAnRGVlcCBTcGFjZSBDaGllZiBFbmdpbmVlcic7XG4gICAgZWxzZSBpZiAoY29tcGxldGVkQ291bnQgPj0gNCkgcmFuayA9ICdQbGFuZXRhcnkgU3lzdGVtcyBBcmNoaXRlY3QnO1xuICAgIGVsc2UgaWYgKGNvbXBsZXRlZENvdW50ID49IDEpIHJhbmsgPSAnT3JiaXRhbCBGbGlnaHQgRW5naW5lZXInO1xuXG4gICAgYmFubmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxzdHJvbmc+QXJjaGl0ZWN0IFJhbms6ICR7cmFua308L3N0cm9uZz5cbiAgICAgIENvbXBsZXRlZDogPGI+JHtjb21wbGV0ZWRDb3VudH0vMTA8L2I+IE1pc3Npb25zIFx1MjAyMiBTdGFycyBFYXJuZWQ6IDxiPiR7dG90YWxTdGFyc30vMzAgXHUyNjA1PC9iPiBcdTIwMjIgSGFsbCBvZiBGYW1lIFNjb3JlOiA8Yj4ke3RoaXMuc2F2ZS50b3RhbFNjb3JlfTwvYj5cbiAgICBgO1xuXG4gICAgZ3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1JU1NJT05TLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBtID0gTUlTU0lPTlNbaV07XG4gICAgICBjb25zdCByZWMgPSB0aGlzLnNhdmUucmVzdWx0c1ttLmlkXTtcbiAgICAgIGNvbnN0IHRpbGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHRpbGUuY2xhc3NOYW1lID0gYG1pc3Npb24tdGlsZSR7aSA9PT0gdGhpcy5taXNzaW9uSWR4ID8gJyBhY3RpdmUnIDogJyd9JHtyZWM/LmNvbXBsZXRlZCA/ICcgZG9uZScgOiAnJ31gO1xuICAgICAgY29uc3Qgc3RhcnNTdHIgPSByZWM/LmNvbXBsZXRlZFxuICAgICAgICA/ICdcdTI2MDUnLnJlcGVhdChyZWMuc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSByZWMuc3RhcnMpXG4gICAgICAgIDogJ1x1MjYwNlx1MjYwNlx1MjYwNic7XG4gICAgICB0aWxlLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1pc3Npb24tdGlsZS1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4+TUlTU0lPTiAke1N0cmluZyhtLmluZGV4KS5wYWRTdGFydCgyLCAnMCcpfSBcdTIwMjIgJHttLmRpc3RhbmNlQVV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhcnMtcm93XCI+JHtzdGFyc1N0cn08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWlzc2lvbi10aWxlLXRpdGxlXCI+JHttLnRpdGxlfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWlzc2lvbi10aWxlLXN1YlwiPiR7bS50YXJnZXRCb2R5fSBcdTIwMjIgQ2FwOiAke20ubWF4TWFzc0tnfSBrZyBcdTIwMjIgU3VuOiAke01hdGgucm91bmQobS5zb2xhckZhY3RvciAqIDEwMCl9JTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRpbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIG1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmxvYWRNaXNzaW9uKGksIHRydWUpO1xuICAgICAgfSk7XG4gICAgICBncmlkLmFwcGVuZENoaWxkKHRpbGUpO1xuICAgIH1cblxuICAgIG1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RHJ5UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlMYXVuY2goKTtcblxuICAgIGNvbnN0IGV2YWxSZXMgPSBidWlsZERyeVJ1bkNoZWNrcyh0aGlzLm1vZHVsZXMsIHRoaXMubWlzc2lvbik7XG4gICAgdGhpcy5kcnlSdW5DaGVja3MgPSBldmFsUmVzLmNoZWNrcztcbiAgICB0aGlzLmRyeVJ1blBhc3NlZCA9IGV2YWxSZXMucGFzc2VkO1xuICAgIHRoaXMuZHJ5UnVuU3VtbWFyeSA9IGV2YWxSZXMuc3VtbWFyeU1lc3NhZ2U7XG4gICAgdGhpcy5kcnlSdW5TdGFycyA9IGV2YWxSZXMuc3RhcnM7XG4gICAgdGhpcy5kcnlSdW5TY29yZSA9IGV2YWxSZXMuc2NvcmU7XG4gICAgdGhpcy5kcnlSdW5UaW1lciA9IDA7XG4gICAgdGhpcy5kcnlSdW5SZXZlYWxlZCA9IDA7XG4gICAgdGhpcy5kcnlSdW5GaW5pc2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuZHJ5UnVuQWN0aXZlID0gdHJ1ZTtcblxuICAgIGNvbnN0IG1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1tb2RhbCcpO1xuICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1tb2RhbC10aXRsZScpO1xuICAgIGNvbnN0IHN1bW1hcnlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcnlydW4tc3VtbWFyeScpO1xuICAgIGNvbnN0IGNoZWNrc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1jaGVja3MnKTtcbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1uZXh0LWJ0bicpO1xuXG4gICAgaWYgKHRpdGxlKSB0aXRsZS50ZXh0Q29udGVudCA9IGBEcnktUnVuOiAke3RoaXMubWlzc2lvbi50aXRsZX0gKCR7dGhpcy5taXNzaW9uLnRhcmdldEJvZHl9KWA7XG4gICAgaWYgKHN1bW1hcnlFbCkgc3VtbWFyeUVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmIChuZXh0QnRuKSBuZXh0QnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmIChjaGVja3NFbCkgY2hlY2tzRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBtb2RhbD8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5kcnlSdW5DYW52YXMuc3RhcnQodGhpcy5taXNzaW9uLCB0aGlzLm1vZHVsZXMsIHRoaXMuZHJ5UnVuQ2hlY2tzLCB0aGlzLmRyeVJ1blBhc3NlZCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMuZHJ5UnVuQ2FudmFzLnJlc2l6ZSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VEcnlSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5kcnlSdW5BY3RpdmUgPSBmYWxzZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJ5cnVuLW1vZGFsJyk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEcnlSdW4oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcnlSdW5BY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLmRyeVJ1bkNhbnZhcy51cGRhdGUoZHQpO1xuICAgIHRoaXMuZHJ5UnVuVGltZXIgKz0gZHQ7XG5cbiAgICBjb25zdCBzdGVwSW50ZXJ2YWwgPSAwLjU1O1xuICAgIGNvbnN0IHRhcmdldFJldmVhbCA9IE1hdGgubWluKHRoaXMuZHJ5UnVuQ2hlY2tzLmxlbmd0aCwgTWF0aC5mbG9vcih0aGlzLmRyeVJ1blRpbWVyIC8gc3RlcEludGVydmFsKSArIDEpO1xuXG4gICAgaWYgKHRhcmdldFJldmVhbCA+IHRoaXMuZHJ5UnVuUmV2ZWFsZWQpIHtcbiAgICAgIGNvbnN0IGNoZWNrc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1jaGVja3MnKTtcbiAgICAgIHdoaWxlICh0aGlzLmRyeVJ1blJldmVhbGVkIDwgdGFyZ2V0UmV2ZWFsKSB7XG4gICAgICAgIGNvbnN0IGNoayA9IHRoaXMuZHJ5UnVuQ2hlY2tzW3RoaXMuZHJ5UnVuUmV2ZWFsZWRdO1xuICAgICAgICB0aGlzLmRyeVJ1blJldmVhbGVkKys7XG4gICAgICAgIGlmIChjaGsucGFzc2VkKSB0aGlzLnNvdW5kLnBsYXlTdGFnZVBhc3MoKTtcbiAgICAgICAgZWxzZSB0aGlzLnNvdW5kLnBsYXlTdGFnZUZhaWwoKTtcblxuICAgICAgICBpZiAoY2hlY2tzRWwpIHtcbiAgICAgICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgICBkaXYuY2xhc3NOYW1lID0gYGRyeXJ1bi1pdGVtICR7Y2hrLnBhc3NlZCA/ICdwYXNzJyA6ICdmYWlsJ31gO1xuICAgICAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZHJ5cnVuLWl0ZW0tdGl0bGVcIj5cbiAgICAgICAgICAgICAgPHNwYW4+JHtjaGsubGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj4ke2Noay5wYXNzZWQgPyAnUEFTUyBcdTI3MTMnIDogJ0ZBSUwgXHUyNzE1J308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjojY2JkNWUxO1wiPiR7Y2hrLmRldGFpbH08L2Rpdj5cbiAgICAgICAgICBgO1xuICAgICAgICAgIGNoZWNrc0VsLmFwcGVuZENoaWxkKGRpdik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuZHJ5UnVuQ2FudmFzLnNldFN0YWdlKHRoaXMuZHJ5UnVuUmV2ZWFsZWQgLSAxLCBmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmRyeVJ1bkZpbmlzaGVkICYmIHRoaXMuZHJ5UnVuUmV2ZWFsZWQgPj0gdGhpcy5kcnlSdW5DaGVja3MubGVuZ3RoICYmIHRoaXMuZHJ5UnVuVGltZXIgPj0gdGhpcy5kcnlSdW5DaGVja3MubGVuZ3RoICogc3RlcEludGVydmFsICsgMC4zNSkge1xuICAgICAgdGhpcy5kcnlSdW5GaW5pc2hlZCA9IHRydWU7XG4gICAgICB0aGlzLmRyeVJ1bkNhbnZhcy5zZXRTdGFnZSh0aGlzLmRyeVJ1bkNoZWNrcy5sZW5ndGggLSAxLCB0cnVlKTtcblxuICAgICAgY29uc3Qgc3VtbWFyeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1zdW1tYXJ5Jyk7XG4gICAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyeXJ1bi1uZXh0LWJ0bicpO1xuICAgICAgaWYgKHN1bW1hcnlFbCkge1xuICAgICAgICBzdW1tYXJ5RWwuY2xhc3NOYW1lID0gYGRyeXJ1bi1zdW1tYXJ5ICR7dGhpcy5kcnlSdW5QYXNzZWQgPyAncGFzcycgOiAnZmFpbCd9YDtcbiAgICAgICAgc3VtbWFyeUVsLnRleHRDb250ZW50ID0gdGhpcy5kcnlSdW5TdW1tYXJ5O1xuICAgICAgICBzdW1tYXJ5RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmRyeVJ1blBhc3NlZCkge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTdWNjZXNzKCk7XG4gICAgICAgIGNvbnN0IHRlbGVtZXRyeSA9IGNvbXB1dGVUZWxlbWV0cnkodGhpcy5tb2R1bGVzLCB0aGlzLm1pc3Npb24pO1xuICAgICAgICBjb25zdCBwcmV2ID0gdGhpcy5zYXZlLnJlc3VsdHNbdGhpcy5taXNzaW9uLmlkXTtcbiAgICAgICAgdGhpcy5zYXZlLnJlc3VsdHNbdGhpcy5taXNzaW9uLmlkXSA9IHtcbiAgICAgICAgICBjb21wbGV0ZWQ6IHRydWUsXG4gICAgICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heChwcmV2Py5iZXN0U2NvcmUgPz8gMCwgdGhpcy5kcnlSdW5TY29yZSksXG4gICAgICAgICAgc3RhcnM6IE1hdGgubWF4KHByZXY/LnN0YXJzID8/IDAsIHRoaXMuZHJ5UnVuU3RhcnMpLFxuICAgICAgICAgIGJlc3RNYXNzS2c6IHByZXYgPyBNYXRoLm1pbihwcmV2LmJlc3RNYXNzS2csIHRlbGVtZXRyeS50b3RhbE1hc3NLZykgOiB0ZWxlbWV0cnkudG90YWxNYXNzS2csXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMuc2F2ZS50b3RhbFNjb3JlID0gT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmUucmVzdWx0cykucmVkdWNlKChzLCByKSA9PiBzICsgci5iZXN0U2NvcmUsIDApO1xuICAgICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICAgICAgaWYgKG5leHRCdG4pIHtcbiAgICAgICAgICBuZXh0QnRuLnRleHRDb250ZW50ID1cbiAgICAgICAgICAgIHRoaXMubWlzc2lvbklkeCArIDEgPCBNSVNTSU9OUy5sZW5ndGggPyAnTmV4dCBNaXNzaW9uIFx1MjVCNicgOiAnVmlldyBIYWxsIG9mIEZhbWUgXHUyNjA1JztcbiAgICAgICAgICBuZXh0QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlFcnJvcigpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGFsZXR0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbGV0dGUtbGlzdCcpO1xuICAgIGNvbnN0IHRpcEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbGVjdGVkLXRpcCcpO1xuICAgIGlmICghbGlzdCkgcmV0dXJuO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jYXQtdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuY2F0ID09PSB0aGlzLmFjdGl2ZUNhdGVnb3J5KTtcbiAgICB9KTtcblxuICAgIGxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgZmlsdGVyZWQgPSBDT01QT05FTlRTLmZpbHRlcigoYykgPT4gYy5jYXRlZ29yeSA9PT0gdGhpcy5hY3RpdmVDYXRlZ29yeSk7XG4gICAgZm9yIChjb25zdCBjb21wIG9mIGZpbHRlcmVkKSB7XG4gICAgICBjb25zdCBlZmZQID0gZ2V0RWZmZWN0aXZlUG93ZXJXKGNvbXAuaWQsIHRoaXMubWlzc2lvbik7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBjb21wLWNhcmQke3RoaXMuc2VsZWN0ZWRDb21wb25lbnQgPT09IGNvbXAuaWQgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBjYXJkLmRyYWdnYWJsZSA9IHRydWU7XG5cbiAgICAgIGNvbnN0IHBvd2VyQ2xhc3MgPVxuICAgICAgICBjb21wLnBvd2VyVyA+IDAgPyAoZWZmUCA8IDM1ID8gJ3N0YXQtd2FybicgOiAnc3RhdC1wb3MnKSA6ICdzdGF0LW5lZyc7XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8Y2FudmFzIGNsYXNzPVwiY29tcC1pY29uLWNhbnZhc1wiIHdpZHRoPVwiNDRcIiBoZWlnaHQ9XCI0NFwiPjwvY2FudmFzPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcC1tZXRhXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbXAtbmFtZVwiPiR7Y29tcC5uYW1lfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb21wLXN0YXRzXCI+XG4gICAgICAgICAgICA8c3Bhbj4ke2NvbXAubWFzc0tnfSBrZzwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiJHtwb3dlckNsYXNzfVwiPiR7ZWZmUCA+PSAwID8gJysnIDogJyd9JHtlZmZQfSBXPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImluZm8tcGlsbFwiIHRpdGxlPVwiTGVhcm4gaG93ICR7Y29tcC5uYW1lfSB3b3Jrc1wiPmk8L2J1dHRvbj5cbiAgICAgIGA7XG5cbiAgICAgIC8vIFJlbmRlciBjcmlzcCBDQUQgc2NoZW1hdGljIGljb24gaW50byBtaW5pIGNhbnZhc1xuICAgICAgY29uc3QgbWluaUNhbnZhcyA9IGNhcmQucXVlcnlTZWxlY3RvcignY2FudmFzJyk7XG4gICAgICBpZiAobWluaUNhbnZhcykge1xuICAgICAgICBjb25zdCBjdHggPSBtaW5pQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICBkcmF3Q29tcG9uZW50U2NoZW1hdGljKGN0eCwgY29tcC5pZCwgMjIsIDIyLCAxNiwgMCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGlmICgoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpLmNsb3Nlc3QoJy5pbmZvLXBpbGwnKSkgcmV0dXJuO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ29tcG9uZW50ID0gY29tcC5pZDtcbiAgICAgICAgdGhpcy5yZW5kZXJQYWxldHRlKCk7XG4gICAgICAgIHRoaXMuYmx1ZXByaW50LnNldFN0YXRlKHRoaXMubW9kdWxlcywgdGhpcy5taXNzaW9uLCB0aGlzLnNlbGVjdGVkQ29tcG9uZW50KTtcbiAgICAgIH0pO1xuXG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENvbXBvbmVudCA9IGNvbXAuaWQ7XG4gICAgICAgIHRoaXMuYmx1ZXByaW50LnNldFN0YXRlKHRoaXMubW9kdWxlcywgdGhpcy5taXNzaW9uLCB0aGlzLnNlbGVjdGVkQ29tcG9uZW50KTtcbiAgICAgIH0pO1xuXG4gICAgICBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy5pbmZvLXBpbGwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnNob3dDb21wb25lbnRJbmZvTW9kYWwoY29tcC5pZCk7XG4gICAgICB9KTtcblxuICAgICAgbGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICBjb25zdCBzZWwgPSBDT01QT05FTlRfTUFQW3RoaXMuc2VsZWN0ZWRDb21wb25lbnRdO1xuICAgIGlmICh0aXBFbCAmJiBzZWwpIHtcbiAgICAgIHRpcEVsLmlubmVySFRNTCA9IGA8c3Ryb25nPiR7c2VsLm5hbWV9Ojwvc3Ryb25nPiAke3NlbC5raWRTdW1tYXJ5fWA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNaXNzaW9uUGFuZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMubWlzc2lvbjtcbiAgICBjb25zdCB0ID0gY29tcHV0ZVRlbGVtZXRyeSh0aGlzLm1vZHVsZXMsIG0pO1xuXG4gICAgY29uc3Qgc2V0VHh0ID0gKGlkOiBzdHJpbmcsIHR4dDogc3RyaW5nKSA9PiB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICAgIGlmIChlbCkgZWwudGV4dENvbnRlbnQgPSB0eHQ7XG4gICAgfTtcblxuICAgIHNldFR4dCgnaGRyLW1pc3Npb24tbnVtJywgYE1JU1NJT04gJHtTdHJpbmcobS5pbmRleCkucGFkU3RhcnQoMiwgJzAnKX0vMTBgKTtcbiAgICBzZXRUeHQoJ2hkci1taXNzaW9uLXRpdGxlJywgbS50aXRsZSk7XG4gICAgc2V0VHh0KCdzb2xhci1lZmYtYmFkZ2UnLCBgU1VOICR7TWF0aC5yb3VuZChtLnNvbGFyRmFjdG9yICogMTAwKX0lYCk7XG4gICAgc2V0VHh0KCdicmllZi10YXJnZXQnLCBgVEFSR0VUOiAke20udGFyZ2V0Qm9keS50b1VwcGVyQ2FzZSgpfWApO1xuICAgIHNldFR4dCgnYnJpZWYtZGlzdCcsIG0uZGlzdGFuY2VBVSk7XG4gICAgc2V0VHh0KCdicmllZi1zdW1tYXJ5JywgbS5icmllZlN1bW1hcnkpO1xuICAgIHNldFR4dCgnYnJpZWYtdGlwJywgYFRpcDogJHttLmVuZ2luZWVyaW5nVGlwfWApO1xuXG4gICAgLy8gVG9wIE1hc3MgJiBQb3dlciBtZXRlcnNcbiAgICBzZXRUeHQoJ2hkci1tYXNzLXRleHQnLCBgJHt0LnRvdGFsTWFzc0tnfSAvICR7dC5tYXhNYXNzS2d9IGtnYCk7XG4gICAgY29uc3QgbWFzc0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZHItbWFzcy1iYXInKTtcbiAgICBpZiAobWFzc0Jhcikge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCAodC50b3RhbE1hc3NLZyAvIHQubWF4TWFzc0tnKSAqIDEwMCk7XG4gICAgICBtYXNzQmFyLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgICAgbWFzc0Jhci5jbGFzc05hbWUgPSBgbWV0ZXItZmlsbCR7IXQubWFzc09rID8gJyBkYW5nZXInIDogcGN0ID4gODUgPyAnIHdhcm4nIDogJyd9YDtcbiAgICB9XG5cbiAgICBzZXRUeHQoJ2hkci1wb3dlci10ZXh0JywgYCR7dC5uZXRQb3dlclcgPj0gMCA/ICcrJyA6ICcnfSR7dC5uZXRQb3dlcld9IFdgKTtcbiAgICBjb25zdCBwb3dlckJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZHItcG93ZXItYmFyJyk7XG4gICAgaWYgKHBvd2VyQmFyKSB7XG4gICAgICBjb25zdCByYXRpbyA9XG4gICAgICAgIHQucG93ZXJDb25zdW1lZFcgPiAwID8gTWF0aC5taW4oMTAwLCAodC5wb3dlckdlbmVyYXRlZFcgLyB0LnBvd2VyQ29uc3VtZWRXKSAqIDEwMCkgOiAxMDA7XG4gICAgICBwb3dlckJhci5zdHlsZS53aWR0aCA9IGAke3JhdGlvfSVgO1xuICAgICAgcG93ZXJCYXIuY2xhc3NOYW1lID0gYG1ldGVyLWZpbGwkeyF0LnBvd2VyT2sgPyAnIGRhbmdlcicgOiB0Lm5ldFBvd2VyVyA8IDI1ID8gJyB3YXJuJyA6ICcnfWA7XG4gICAgfVxuXG4gICAgLy8gSGF6YXJkIGNoaXBzXG4gICAgY29uc3QgY2hpcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGF6YXJkLWNoaXBzJyk7XG4gICAgaWYgKGNoaXBzKSB7XG4gICAgICBjaGlwcy5pbm5lckhUTUwgPSAnJztcbiAgICAgIGlmIChtLmhhemFyZHMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIGNoaXBzLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImhhemFyZC1jaGlwIG1pdGlnYXRlZFwiPlx1MjcxMyBNaWxkIFNwYWNlIEVudmlyb25tZW50PC9zcGFuPmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmb3IgKGNvbnN0IGhJZCBvZiBtLmhhemFyZHMpIHtcbiAgICAgICAgICBjb25zdCBoID0gSEFaQVJEU1toSWRdO1xuICAgICAgICAgIGNvbnN0IG1pdGlnYXRlZCA9XG4gICAgICAgICAgICBoSWQgPT09ICdkaW1fc3VubGlnaHQnID8gdC5wb3dlck9rIDogIXQudW5taXRpZ2F0ZWRIYXphcmRzLmluY2x1ZGVzKGhJZCk7XG4gICAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGBoYXphcmQtY2hpcCR7bWl0aWdhdGVkID8gJyBtaXRpZ2F0ZWQnIDogJyd9YDtcbiAgICAgICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuPiR7aC5pY29ufSAke2gubmFtZX08L3NwYW4+PHNwYW4+JHttaXRpZ2F0ZWQgPyAnXHUyNzEzJyA6ICc/J308L3NwYW4+YDtcbiAgICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICAgICAgdGhpcy5zaG93SGF6YXJkSW5mb01vZGFsKGhJZCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgY2hpcHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFByZS1mbGlnaHQgY2hlY2tsaXN0XG4gICAgY29uc3QgY2hlY2tsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZWZsaWdodC1jaGVja2xpc3QnKTtcbiAgICBpZiAoY2hlY2tsaXN0KSB7XG4gICAgICBjaGVja2xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgICBjb25zdCBhZGRSb3cgPSAobGFiZWw6IHN0cmluZywgb2s6IGJvb2xlYW4sIHN0YXR1c1RleHQ6IHN0cmluZykgPT4ge1xuICAgICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgcm93LmNsYXNzTmFtZSA9IGBjaGVjay1yb3cgJHtvayA/ICdvaycgOiAnZmFpbCd9YDtcbiAgICAgICAgcm93LmlubmVySFRNTCA9IGA8c3Bhbj4ke2xhYmVsfTwvc3Bhbj48c3BhbiBjbGFzcz1cImNoZWNrLXN0YXR1c1wiPiR7c3RhdHVzVGV4dH08L3NwYW4+YDtcbiAgICAgICAgY2hlY2tsaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgICB9O1xuXG4gICAgICBhZGRSb3coYE1hc3MgXHUyMjY0ICR7bS5tYXhNYXNzS2d9IGtnYCwgdC5tYXNzT2ssIHQubWFzc09rID8gJ09LJyA6ICdPVkVSJyk7XG4gICAgICBhZGRSb3coJ05ldCBQb3dlciBcdTIyNjUgMCBXJywgdC5wb3dlck9rLCB0LnBvd2VyT2sgPyAnT0snIDogJ0xPVycpO1xuICAgICAgYWRkUm93KFxuICAgICAgICBtLnJlcXVpcmVkQ29tbXNUaWVyID09PSAyID8gJ0hpZ2gtR2FpbiBEaXNoIChEZWVwIFNwYWNlKScgOiAnUmFkaW8gQ29tbXMgQW50ZW5uYScsXG4gICAgICAgIHQuY29tbXNPayxcbiAgICAgICAgdC5jb21tc09rID8gJ09LJyA6ICdORUVEJyxcbiAgICAgICk7XG5cbiAgICAgIGZvciAoY29uc3QgcmVxSWQgb2YgbS5yZXF1aXJlZENvbXBvbmVudHMpIHtcbiAgICAgICAgaWYgKHJlcUlkID09PSAnaGlnaF9nYWluX2Rpc2gnKSBjb250aW51ZTsgLy8gYWxyZWFkeSBzaG93biBhYm92ZVxuICAgICAgICBjb25zdCBkZWYgPSBDT01QT05FTlRfTUFQW3JlcUlkXTtcbiAgICAgICAgY29uc3QgaGFzID0gIXQubWlzc2luZ1JlcXVpcmVkLmluY2x1ZGVzKHJlcUlkKTtcbiAgICAgICAgYWRkUm93KGRlZi5uYW1lLCBoYXMsIGhhcyA/ICdPSycgOiAnTkVFRCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIExhdW5jaCBidXR0b24gaGlnaGxpZ2h0XG4gICAgY29uc3QgbGF1bmNoQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gnKTtcbiAgICBpZiAobGF1bmNoQnRuKSB7XG4gICAgICBsYXVuY2hCdG4uY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCB0LnJlYWR5Rm9yTGF1bmNoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNBbGxWaWV3cygpOiB2b2lkIHtcbiAgICB0aGlzLmJsdWVwcmludC5zZXRTdGF0ZShcbiAgICAgIHRoaXMubW9kdWxlcyxcbiAgICAgIHRoaXMubWlzc2lvbixcbiAgICAgIHRoaXMuc2VsZWN0ZWRDb21wb25lbnQsXG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8geyByb3c6IHRoaXMuY3Vyc29yUm93LCBjb2w6IHRoaXMuY3Vyc29yQ29sIH0gOiBudWxsLFxuICAgICk7XG4gICAgdGhpcy5taW5pSG9sby5zZXRNb2R1bGVzKHRoaXMubW9kdWxlcyk7XG4gICAgdGhpcy5mdWxsSG9sby5zZXRNb2R1bGVzKHRoaXMubW9kdWxlcyk7XG4gICAgdGhpcy5yZW5kZXJQYWxldHRlKCk7XG4gICAgdGhpcy5yZW5kZXJNaXNzaW9uUGFuZWwoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5ibHVlcHJpbnQucmVzaXplKCk7XG4gICAgdGhpcy5taW5pSG9sby5yZXNpemUoKTtcbiAgICBpZiAoIWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdob2xvLW1vZGFsJyk/LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuZnVsbEhvbG8ucmVzaXplKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmRyeVJ1bkFjdGl2ZSkge1xuICAgICAgdGhpcy5kcnlSdW5DYW52YXMucmVzaXplKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmJsdWVwcmludC51cGRhdGUoZHQpO1xuICAgIHRoaXMubWluaUhvbG8udXBkYXRlKGR0KTtcbiAgICBpZiAoIWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdob2xvLW1vZGFsJyk/LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuZnVsbEhvbG8udXBkYXRlKGR0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZHJ5UnVuQWN0aXZlKSB7XG4gICAgICB0aGlzLnVwZGF0ZURyeVJ1bihkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5ibHVlcHJpbnQucmVuZGVyKCk7XG4gICAgdGhpcy5taW5pSG9sby5yZW5kZXIoKTtcbiAgICBpZiAoIWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdob2xvLW1vZGFsJyk/LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuZnVsbEhvbG8ucmVuZGVyKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmRyeVJ1bkFjdGl2ZSkge1xuICAgICAgdGhpcy5kcnlSdW5DYW52YXMucmVuZGVyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wKHRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgobmV4dFRzKSA9PiB0aGlzLmxvb3AobmV4dFRzKSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gY29tcHV0ZVRlbGVtZXRyeSh0aGlzLm1vZHVsZXMsIHRoaXMubWlzc2lvbik7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUudG90YWxTY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JZHggKyAxLFxuICAgICAgbWlzc2lvbklkOiB0aGlzLm1pc3Npb24uaWQsXG4gICAgICBtb2R1bGVDb3VudDogdC5tb2R1bGVDb3VudCxcbiAgICAgIHRvdGFsTWFzc0tnOiB0LnRvdGFsTWFzc0tnLFxuICAgICAgbmV0UG93ZXJXOiB0Lm5ldFBvd2VyVyxcbiAgICAgIHJlYWR5Rm9yTGF1bmNoOiB0LnJlYWR5Rm9yTGF1bmNoLFxuICAgICAgcGxheWVyOiB7IHg6IHRoaXMuY3Vyc29yQ29sLCB5OiB0aGlzLmN1cnNvclJvdyB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSBjb21wdXRlVGVsZW1ldHJ5KHRoaXMubW9kdWxlcywgdGhpcy5taXNzaW9uKTtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNhdmUudG90YWxTY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIG1pc3Npb25JbmRleDogdGhpcy5taXNzaW9uSWR4ICsgMSxcbiAgICAgICAgbWlzc2lvbklkOiB0aGlzLm1pc3Npb24uaWQsXG4gICAgICAgIG1vZHVsZUNvdW50OiB0Lm1vZHVsZUNvdW50LFxuICAgICAgICB0b3RhbE1hc3NLZzogdC50b3RhbE1hc3NLZyxcbiAgICAgICAgbmV0UG93ZXJXOiB0Lm5ldFBvd2VyVyxcbiAgICAgICAgcmVhZHlGb3JMYXVuY2g6IHQucmVhZHlGb3JMYXVuY2gsXG4gICAgICAgIHBsYXllcjogeyB4OiAyLCB5OiAyIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb246IChpbmRleDogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMubG9hZE1pc3Npb24oaW5kZXgsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBwbGFjZUNvbXBvbmVudDogKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlciwgaWQ6IENvbXBvbmVudElkKSA9PiB7XG4gICAgICAgIGlmIChyb3cgPT09IDIgJiYgY29sID09PSAyKSByZXR1cm4gZmFsc2U7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDb21wb25lbnQgPSBpZDtcbiAgICAgICAgdGhpcy5oYW5kbGVDZWxsQ2xpY2socm93LCBjb2wpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICBydW5EcnlSdW46ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydERyeVJ1bigpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBTb2xhclByb2JlQXJjaGl0ZWN0QXBwKCk7XG52b2lkIGFwcC5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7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
