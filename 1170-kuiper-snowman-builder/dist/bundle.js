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

  // ../tmp/pf-build-phaser-shim-5kOZSz/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-5kOZSz/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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

  // src/audio.ts
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muted: initialMuted,
        muteStorageKey: "kuiper_snowman_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async initOnGesture() {
      try {
        await this.mgr.unlock();
        if (!this.loaded) {
          this.loaded = true;
          await this.mgr.load({
            bgm: "assets/audio/kuiper_ambient.mp3",
            click: "assets/audio/ui_click.wav",
            launch: "assets/audio/thruster_launch.wav",
            merge: "assets/audio/merge_chime.wav",
            shatter: "assets/audio/shatter_crack.wav",
            orbit: "assets/audio/orbit_whoosh.wav",
            scan: "assets/audio/spectrometer_ping.wav"
          });
        }
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 1200 });
        }
      } catch {
      }
    }
    play(key, opts) {
      if (!this.loaded) return;
      try {
        this.mgr.playSfx(key, {
          volume: opts?.volume ?? 0.7,
          rate: opts?.rate ?? 1,
          jitter: 0.04
        });
      } catch {
      }
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      return next;
    }
    setMuted(muted) {
      this.mgr.setMuted(muted);
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/data.ts
  var SAFE_IMPACT_SPEED_MS = 3;
  var IDEAL_MIN_SPEED_MS = 1.4;
  var IDEAL_MAX_SPEED_MS = 2.6;
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    scienceData: 0,
    unlockedMission: 1,
    clearedMissions: [],
    upgrades: {
      trajectory: false,
      composition: false,
      vectors: false
    },
    seenConcepts: [],
    muted: false
  };
  var SPECTROMETER_UPGRADES = [
    {
      id: "trajectory",
      name: "Long-Range Trajectory Predictor",
      cost: 50,
      description: "Extends the dotted flight path all the way to contact and reveals exact predicted impact speed in m/s."
    },
    {
      id: "composition",
      name: "Infrared Composition Scanner",
      cost: 100,
      description: "Analyzes icy surface chemistry (water ice, methanol ice, and crimson tholins) plus dust-cloud drag ratings."
    },
    {
      id: "vectors",
      name: "Gravity & Wind Field Mapper",
      cost: 150,
      description: "Displays gravitational pull contours around the target lobe and solar wind drift vector arrows."
    }
  ];
  var CONCEPTS = {
    contact_binary: {
      id: "contact_binary",
      kicker: "PEBBLE-1 PROBE AI \u2022 MISSION BRIEFING",
      title: "Welcome to the Outer Kuiper Belt!",
      body: "Six billion kilometers from the Sun, icy crimson worlds formed 4.5 billion years ago. Instead of smashing violently like asteroids, two gentle icy lobes spiraled together at walking speed (under 3 meters per second) to build a pristine space snowman!",
      glossaryTerm: "Contact Binary",
      glossaryDef: "Two separate icy objects that touched so gently their weak gravity stuck them together intact\u2014without melting or shattering either lobe."
    },
    orbital_dance: {
      id: "orbital_dance",
      kicker: "PEBBLE-1 PROBE AI \u2022 GRAVITY & ANGLE",
      title: "Steering Around Gravity",
      body: "Notice the two lobes are no longer lined up straight! The larger lobe pulls gently on the smaller one with its gravity. Aim slightly off-center so gravity curves the path into a soft touch\u2014too wide, and they enter a slow orbital dance instead of merging.",
      glossaryTerm: "Orbital Dance (Angular Momentum)",
      glossaryDef: "When an approaching pebble has too much sideways speed, gravity bends it into a looping orbit instead of letting it touch down."
    },
    solar_wind: {
      id: "solar_wind",
      kicker: "PEBBLE-1 PROBE AI \u2022 STAGE 2 SYSTEM",
      title: "Solar Wind Drift Detected!",
      body: "Even out here in the cold Kuiper Belt, a faint stream of charged particles from the Sun\u2014called the solar wind\u2014gently nudges tiny dust and icy pebbles sideways. Aim slightly upwind so the drift carries your lobe right into the green merge zone!",
      glossaryTerm: "Solar Wind",
      glossaryDef: "A continuous gentle breeze of tiny charged particles blowing outward from the Sun across the entire Solar System."
    },
    dust_drag: {
      id: "dust_drag",
      kicker: "PEBBLE-1 PROBE AI \u2022 STAGE 3 SYSTEM",
      title: "Protoplanetary Dust Cloud Density!",
      body: "Dense patches of ancient gas and crimson dust float between the lobes. Moving through a dust cloud acts like walking through deep snow\u2014it creates drag that slows your lobe down and muffles its approach. Launch a bit faster so you exit the cloud at gentle walking speed!",
      glossaryTerm: "Nebular Drag",
      glossaryDef: "Friction from surrounding gas and dust in a young solar system that gently slows orbiting pebbles so they can spiral together."
    },
    spectrometer_intro: {
      id: "spectrometer_intro",
      kicker: "PEBBLE-1 PROBE AI \u2022 SCIENCE INSTRUMENT",
      title: "Spectrometer Ready for Calibration",
      body: "Real spacecraft carry spectrometers to read sunlight bouncing off distant icy worlds. That is how scientists discovered why Kuiper snowmen are deep crimson red: ancient organic molecules called tholins coat their frozen surfaces!",
      glossaryTerm: "Spectrometer",
      glossaryDef: "A science camera that splits reflected light into colors to measure what an object is made of\u2014without ever landing on it."
    }
  };
  var MISSIONS = [
    {
      id: 1,
      stage: 1,
      stageLabel: "STAGE 1 \u2022 CALM DISK",
      title: "Walking-Speed Collapse",
      objective: "Tune velocity below 3.0 m/s so the two icy lobes gently kiss and merge.",
      conceptId: "contact_binary",
      smallStart: { x: -255, y: 0 },
      targetPos: { x: 185, y: 0 },
      smallRadius: 34,
      targetRadius: 52,
      gravityStrength: 34e3,
      solarWind: { x: 0, y: 0 },
      dustClouds: [],
      defaultVelocity: 3.8,
      // Starts intentionally in RED zone so tutorial walks player into GREEN!
      defaultAngleDeg: 0,
      composition: { waterIcePct: 58, methanolIcePct: 24, tholinsPct: 18 },
      scienceReward: 50,
      scienceFact: "At ~2 m/s (brisk walking speed), two icy Kuiper pebbles can touch gently and fuse into an intact snowman without even forming a crater!"
    },
    {
      id: 2,
      stage: 1,
      stageLabel: "STAGE 1 \u2022 CALM DISK",
      title: "Curved Gravity Approach",
      objective: "Adjust launch angle and gentle speed to avoid an orbital dance.",
      conceptId: "orbital_dance",
      smallStart: { x: -265, y: 90 },
      targetPos: { x: 185, y: -35 },
      smallRadius: 34,
      targetRadius: 54,
      gravityStrength: 42e3,
      solarWind: { x: 0, y: 0 },
      dustClouds: [],
      defaultVelocity: 2.2,
      defaultAngleDeg: 8,
      composition: { waterIcePct: 61, methanolIcePct: 21, tholinsPct: 18 },
      scienceReward: 60,
      scienceFact: "Both lobes of a cold-classical Kuiper contact binary are the exact same crimson color\u2014proof they grew side-by-side in the same pebble cloud."
    },
    {
      id: 3,
      stage: 2,
      stageLabel: "STAGE 2 \u2022 SOLAR WIND",
      title: "Upwind Compensation",
      objective: "Compensate for downward solar wind drift while keeping impact < 3.0 m/s.",
      conceptId: "solar_wind",
      smallStart: { x: -265, y: -25 },
      targetPos: { x: 195, y: 15 },
      smallRadius: 34,
      targetRadius: 52,
      gravityStrength: 36e3,
      solarWind: { x: 0, y: 0.24 },
      // positive Y = downward drift on screen
      dustClouds: [],
      defaultVelocity: 2,
      defaultAngleDeg: 4,
      composition: { waterIcePct: 54, methanolIcePct: 27, tholinsPct: 19 },
      scienceReward: 70,
      scienceFact: "Radiation and solar wind push tiny dust grains outward, sculpting the outer protoplanetary disk over millions of years."
    },
    {
      id: 4,
      stage: 2,
      stageLabel: "STAGE 2 \u2022 SOLAR WIND",
      title: "Crosswind Orbital Capture",
      objective: "Thread an upward solar crosswind into a gentle walking-speed merge.",
      conceptId: "spectrometer_intro",
      smallStart: { x: -270, y: 80 },
      targetPos: { x: 190, y: -25 },
      smallRadius: 33,
      targetRadius: 50,
      gravityStrength: 4e4,
      solarWind: { x: -0.06, y: -0.26 },
      // upward + slight headwind
      dustClouds: [],
      defaultVelocity: 2.3,
      defaultAngleDeg: -10,
      composition: { waterIcePct: 52, methanolIcePct: 28, tholinsPct: 20 },
      scienceReward: 80,
      scienceFact: "Sunlight reacts with frozen methane and methanol on Kuiper worlds to create tholins\u2014complex reddish organic molecules that paint them deep crimson."
    },
    {
      id: 5,
      stage: 3,
      stageLabel: "STAGE 3 \u2022 DUST CLOUDS",
      title: "Muffled Through the Mist",
      objective: "Use extra launch speed to push through dense dust drag and arrive < 3.0 m/s.",
      conceptId: "dust_drag",
      smallStart: { x: -275, y: 0 },
      targetPos: { x: 200, y: 0 },
      smallRadius: 34,
      targetRadius: 52,
      gravityStrength: 38e3,
      solarWind: { x: 0, y: 0.08 },
      dustClouds: [
        { x: -35, y: 0, radius: 112, drag: 0.52, label: "Dense Dust Pocket" }
      ],
      defaultVelocity: 2,
      defaultAngleDeg: 0,
      composition: { waterIcePct: 49, methanolIcePct: 31, tholinsPct: 20 },
      scienceReward: 90,
      scienceFact: "Gas drag inside the early solar nebula stole extra speed from orbiting pebbles, allowing gentle contact binaries to form instead of flying apart!"
    },
    {
      id: 6,
      stage: 3,
      stageLabel: "STAGE 3 \u2022 DUST CLOUDS",
      title: "Twin Cloud Gauntlet",
      objective: "Master solar wind + dual dust density shifts for a pristine snowman merge.",
      conceptId: "dust_drag",
      smallStart: { x: -280, y: 75 },
      targetPos: { x: 205, y: -40 },
      smallRadius: 33,
      targetRadius: 50,
      gravityStrength: 44e3,
      solarWind: { x: 0.04, y: 0.22 },
      dustClouds: [
        { x: -70, y: 35, radius: 92, drag: 0.45, label: "Outer Dust Veil" },
        { x: 65, y: -35, radius: 85, drag: 0.42, label: "Inner Dust Core" }
      ],
      defaultVelocity: 2.8,
      defaultAngleDeg: 18,
      composition: { waterIcePct: 46, methanolIcePct: 33, tholinsPct: 21 },
      scienceReward: 120,
      scienceFact: "Cold-classical Kuiper Belt objects are time capsules from 4.5 billion years ago\u2014they have remained almost untouched since the birth of the Solar System."
    }
  ];

  // src/scenes/KuiperScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/physics.ts
  var UNITS_PER_MS = 48;
  var FIXED_DT = 1 / 60;
  var SOFTENING_SQ = 900;
  function launchVelocityVector(speedMs, angleDeg) {
    const rad = angleDeg * Math.PI / 180;
    return {
      x: Math.cos(rad) * speedMs * UNITS_PER_MS,
      y: -Math.sin(rad) * speedMs * UNITS_PER_MS
    };
  }
  function speedMsFromVel(vx, vy) {
    return Math.hypot(vx, vy) / UNITS_PER_MS;
  }
  function getDustDragAt(x, y, mission) {
    let totalDrag = 0;
    for (const cloud of mission.dustClouds) {
      const d = Math.hypot(x - cloud.x, y - cloud.y);
      if (d < cloud.radius) {
        const norm = 1 - d / cloud.radius;
        totalDrag += cloud.drag * (0.35 + 0.65 * norm);
      }
    }
    return totalDrag;
  }
  function stepLobePhysics(body, mission, dt) {
    const dx = mission.targetPos.x - body.x;
    const dy = mission.targetPos.y - body.y;
    const distSq = dx * dx + dy * dy;
    const dist = Math.sqrt(distSq);
    const invDist = dist > 1e-3 ? 1 / dist : 0;
    const gravAccel = mission.gravityStrength / (distSq + SOFTENING_SQ);
    const axGrav = dx * invDist * gravAccel;
    const ayGrav = dy * invDist * gravAccel;
    const axWind = mission.solarWind.x * UNITS_PER_MS;
    const ayWind = mission.solarWind.y * UNITS_PER_MS;
    body.vx += (axGrav + axWind) * dt;
    body.vy += (ayGrav + ayWind) * dt;
    const drag = getDustDragAt(body.x, body.y, mission);
    if (drag > 0) {
      const damp = Math.exp(-drag * dt);
      body.vx *= damp;
      body.vy *= damp;
    }
    body.x += body.vx * dt;
    body.y += body.vy * dt;
    const newDist = Math.hypot(mission.targetPos.x - body.x, mission.targetPos.y - body.y);
    return {
      inDust: drag > 0.01,
      distToTarget: newDist,
      speedMs: speedMsFromVel(body.vx, body.vy)
    };
  }
  function predictTrajectory(mission, speedMs, angleDeg, maxSteps = 480) {
    const vel = launchVelocityVector(speedMs, angleDeg);
    const body = {
      x: mission.smallStart.x,
      y: mission.smallStart.y,
      vx: vel.x,
      vy: vel.y
    };
    const points = [{ x: body.x, y: body.y }];
    const contactDist = mission.smallRadius + mission.targetRadius - 4;
    let minDist = Math.hypot(mission.targetPos.x - body.x, mission.targetPos.y - body.y);
    let sweptAngle = 0;
    let prevTheta = Math.atan2(body.y - mission.targetPos.y, body.x - mission.targetPos.x);
    for (let i = 1; i <= maxSteps; i++) {
      const res = stepLobePhysics(body, mission, FIXED_DT);
      if (res.distToTarget < minDist) minDist = res.distToTarget;
      if (i % 4 === 0) {
        points.push({ x: body.x, y: body.y });
      }
      const theta = Math.atan2(body.y - mission.targetPos.y, body.x - mission.targetPos.x);
      let dTheta = theta - prevTheta;
      if (dTheta > Math.PI) dTheta -= Math.PI * 2;
      if (dTheta < -Math.PI) dTheta += Math.PI * 2;
      sweptAngle += Math.abs(dTheta);
      prevTheta = theta;
      if (res.distToTarget <= contactDist) {
        points.push({ x: body.x, y: body.y });
        return {
          points,
          outcome: "hit",
          impactSpeedMs: res.speedMs,
          minDist: res.distToTarget,
          hitPoint: { x: body.x, y: body.y }
        };
      }
      if (Math.abs(body.x) > 560 || Math.abs(body.y) > 360) {
        return {
          points,
          outcome: sweptAngle > 1.6 ? "orbit" : "miss",
          impactSpeedMs: res.speedMs,
          minDist,
          hitPoint: null
        };
      }
    }
    return {
      points,
      outcome: sweptAngle > 1.4 || minDist < contactDist * 2.4 ? "orbit" : "miss",
      impactSpeedMs: speedMsFromVel(body.vx, body.vy),
      minDist,
      hitPoint: null
    };
  }

  // src/scenes/KuiperScene.ts
  var VIRTUAL_W = 760;
  var VIRTUAL_H = 420;
  var LARGE_ORIGIN_Y = 334 / 512;
  var SMALL_ORIGIN_Y = 363.5 / 512;
  var LARGE_BODY_RATIO = 363 / 512;
  var SMALL_BODY_RATIO = 287.5 / 512;
  var KuiperScene = class extends import_phaser.default.Scene {
    callbacks;
    screenState = "title";
    mission = MISSIONS[0];
    saveRef;
    phase = "aiming";
    velocityMs = 3.8;
    angleDeg = 0;
    prediction = {
      points: [],
      outcome: "hit",
      impactSpeedMs: 3.8,
      minDist: 0,
      hitPoint: null
    };
    body = { x: -255, y: 0, vx: 0, vy: 0 };
    flightElapsed = 0;
    sweptAngle = 0;
    prevTheta = 0;
    inDustNow = false;
    simAccum = 0;
    animTime = 0;
    paused = false;
    // Responsive world->screen transform
    viewScale = 1;
    centerX = 640;
    centerY = 360;
    // Display objects
    bgImage;
    gfxBack;
    gfxFront;
    largeLobe;
    smallLobe;
    probeSprite;
    titleGroup;
    specLabel;
    trailPoints = [];
    debris = [];
    windStreaks = [];
    stars = [];
    mergeOffset = { x: 0, y: 0 };
    mergeGlowAlpha = 0;
    isDraggingAim = false;
    boundResize;
    constructor() {
      super({ key: "KuiperScene" });
    }
    configure(callbacks, saveRef) {
      this.callbacks = callbacks;
      this.saveRef = saveRef;
    }
    preload() {
      this.load.image("bg_starfield", "assets/backgrounds/kuiper_starfield.png");
      this.load.image("lobe_large", "assets/sprites/lobe_large.png");
      this.load.image("lobe_small", "assets/sprites/lobe_small.png");
      this.load.image("debris_chunk", "assets/sprites/debris_chunk.png");
      this.load.image("probe_ai", "assets/sprites/probe_ai.png");
    }
    create() {
      this.debris = [];
      this.trailPoints = [];
      this.isDraggingAim = false;
      this.simAccum = 0;
      this.animTime = 0;
      this.bgImage = this.add.image(0, 0, "bg_starfield").setOrigin(0.5, 0.5).setDepth(0);
      this.gfxBack = this.add.graphics().setDepth(2);
      this.stars = [];
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: (Math.random() - 0.5) * 1100,
          y: (Math.random() - 0.5) * 650,
          r: 0.7 + Math.random() * 1.4,
          alpha: 0.25 + Math.random() * 0.55,
          twinklePhase: Math.random() * Math.PI * 2
        });
      }
      this.windStreaks = [];
      for (let i = 0; i < 36; i++) {
        this.windStreaks.push({
          x: (Math.random() - 0.5) * VIRTUAL_W * 1.3,
          y: (Math.random() - 0.5) * VIRTUAL_H * 1.3,
          len: 26 + Math.random() * 38,
          alpha: 0.14 + Math.random() * 0.24
        });
      }
      this.largeLobe = this.add.image(0, 0, "lobe_large").setOrigin(0.5, LARGE_ORIGIN_Y).setDepth(5);
      this.smallLobe = this.add.image(0, 0, "lobe_small").setOrigin(0.5, SMALL_ORIGIN_Y).setDepth(6);
      this.probeSprite = this.add.image(0, 0, "probe_ai").setOrigin(0.5, 0.5).setDepth(4).setAlpha(0.88);
      this.gfxFront = this.add.graphics().setDepth(8);
      this.specLabel = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#A7F3D0",
        backgroundColor: "rgba(8, 18, 26, 0.82)",
        padding: { x: 8, y: 5 }
      }).setOrigin(0.5, 0).setDepth(9).setVisible(false);
      this.titleGroup = this.add.container(0, 0).setDepth(5);
      const titleBig = this.add.image(-36, 12, "lobe_large").setOrigin(0.5, LARGE_ORIGIN_Y).setDisplaySize(230, 230);
      const titleSmall = this.add.image(72, -32, "lobe_small").setOrigin(0.5, SMALL_ORIGIN_Y).setDisplaySize(165, 165);
      this.titleGroup.add([titleBig, titleSmall]);
      this.input.on("pointerdown", (pointer) => {
        this.callbacks?.onFirstPointerGesture();
        if (this.screenState !== "playing" || this.phase !== "aiming") return;
        this.isDraggingAim = true;
        this.updateAimFromPointer(pointer);
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDraggingAim || this.screenState !== "playing" || this.phase !== "aiming") return;
        this.updateAimFromPointer(pointer);
      });
      this.input.on("pointerup", () => {
        this.isDraggingAim = false;
      });
      this.boundResize = () => this.layoutViewport();
      this.scale.on("resize", this.boundResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.boundResize);
      });
      this.layoutViewport();
      this.setScreenState(this.screenState);
      this.callbacks?.onSceneReady();
    }
    layoutViewport() {
      const w = this.scale.width;
      const h = this.scale.height;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isPortrait = h > w * 1.05;
      const topSafe = isPortrait ? 132 : h < 450 ? 54 : 84;
      const bottomSafe = isPortrait ? 168 : h < 450 ? 96 : 126;
      const availW = Math.max(220, w - 32);
      const availH = Math.max(160, h - topSafe - bottomSafe);
      this.viewScale = Math.min(availW / VIRTUAL_W, availH / VIRTUAL_H);
      this.centerX = w * 0.5;
      this.centerY = topSafe + availH * 0.5;
      this.titleGroup.setPosition(w * 0.5, h * 0.46);
      const titleScale = Math.min(w, h) / 680;
      this.titleGroup.setScale(import_phaser.default.Math.Clamp(titleScale, 0.65, 1.25));
      this.syncSpriteTransforms();
    }
    worldToScreen(wx, wy) {
      return {
        x: this.centerX + wx * this.viewScale,
        y: this.centerY + wy * this.viewScale
      };
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.centerX) / this.viewScale,
        y: (sy - this.centerY) / this.viewScale
      };
    }
    updateAimFromPointer(pointer) {
      const worldPt = this.screenToWorld(pointer.x, pointer.y);
      const dx = worldPt.x - this.mission.smallStart.x;
      const dy = worldPt.y - this.mission.smallStart.y;
      if (Math.hypot(dx, dy) < 18) return;
      let deg = Math.atan2(-dy, Math.max(20, dx)) * (180 / Math.PI);
      deg = import_phaser.default.Math.Clamp(Math.round(deg), -45, 45);
      this.callbacks?.onDragAngle(deg);
    }
    setScreenState(screen) {
      this.screenState = screen;
      const isTitle = screen === "title";
      this.titleGroup?.setVisible(isTitle);
      this.largeLobe?.setVisible(!isTitle);
      this.smallLobe?.setVisible(!isTitle);
      this.probeSprite?.setVisible(!isTitle);
      if (isTitle) {
        this.specLabel?.setVisible(false);
      }
    }
    loadMission(mission, velocityMs, angleDeg) {
      this.mission = mission;
      this.velocityMs = velocityMs;
      this.angleDeg = angleDeg;
      this.resetMissionRun();
    }
    resetMissionRun() {
      this.phase = "aiming";
      this.flightElapsed = 0;
      this.sweptAngle = 0;
      this.inDustNow = false;
      this.mergeGlowAlpha = 0;
      this.trailPoints = [];
      this.clearDebris();
      this.body = {
        x: this.mission.smallStart.x,
        y: this.mission.smallStart.y,
        vx: 0,
        vy: 0
      };
      if (this.largeLobe && this.smallLobe) {
        this.largeLobe.setVisible(this.screenState !== "title").setAlpha(1).setRotation(0);
        this.smallLobe.setVisible(this.screenState !== "title").setAlpha(1).setRotation(0);
      }
      this.recomputePrediction();
      this.syncSpriteTransforms();
    }
    setLaunchParams(velocityMs, angleDeg) {
      this.velocityMs = import_phaser.default.Math.Clamp(velocityMs, 0.2, 5);
      this.angleDeg = import_phaser.default.Math.Clamp(angleDeg, -45, 45);
      if (this.phase === "aiming") {
        this.recomputePrediction();
      }
    }
    recomputePrediction() {
      this.prediction = predictTrajectory(this.mission, this.velocityMs, this.angleDeg, 460);
      this.callbacks?.onTelemetryTick(this.phase, this.velocityMs, false, this.prediction);
    }
    launch() {
      if (this.screenState !== "playing" || this.phase !== "aiming") return false;
      const vel = launchVelocityVector(this.velocityMs, this.angleDeg);
      this.body = {
        x: this.mission.smallStart.x,
        y: this.mission.smallStart.y,
        vx: vel.x,
        vy: vel.y
      };
      this.phase = "flying";
      this.flightElapsed = 0;
      this.sweptAngle = 0;
      this.prevTheta = Math.atan2(
        this.body.y - this.mission.targetPos.y,
        this.body.x - this.mission.targetPos.x
      );
      this.trailPoints = [{ x: this.body.x, y: this.body.y }];
      return true;
    }
    setPaused(p) {
      this.paused = p;
    }
    getSnapshot() {
      return {
        phase: this.phase,
        predictedImpactMs: Number(this.prediction.impactSpeedMs.toFixed(2)),
        predictedOutcome: this.prediction.outcome,
        player: {
          x: Math.round(this.body.x * 10) / 10,
          y: Math.round(this.body.y * 10) / 10,
          vx: Math.round(this.body.vx * 10) / 10,
          vy: Math.round(this.body.vy * 10) / 10
        }
      };
    }
    // Deterministic stepping entry point (also used by window.game.sim)
    advanceSimulation(seconds) {
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const step = Math.min(remaining, FIXED_DT);
        this.fixedStep(step);
        remaining -= step;
      }
      this.syncSpriteTransforms();
      this.drawWorldOverlays();
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.animTime += dt;
      if (this.screenState === "title") {
        this.titleGroup.rotation = Math.sin(this.animTime * 0.45) * 0.14;
        this.titleGroup.y = this.scale.height * 0.46 + Math.sin(this.animTime * 0.9) * 8;
        this.drawTitleBackdropEffects();
        return;
      }
      this.simAccum += dt;
      while (this.simAccum >= FIXED_DT) {
        this.fixedStep(FIXED_DT);
        this.simAccum -= FIXED_DT;
      }
      this.syncSpriteTransforms();
      this.drawWorldOverlays();
    }
    fixedStep(dt) {
      if (this.mission.solarWind.x !== 0 || this.mission.solarWind.y !== 0) {
        const wx = this.mission.solarWind.x * 190;
        const wy = this.mission.solarWind.y * 190;
        for (const s of this.windStreaks) {
          s.x += wx * dt;
          s.y += wy * dt;
          if (s.x > VIRTUAL_W * 0.7) s.x -= VIRTUAL_W * 1.4;
          if (s.x < -VIRTUAL_W * 0.7) s.x += VIRTUAL_W * 1.4;
          if (s.y > VIRTUAL_H * 0.7) s.y -= VIRTUAL_H * 1.4;
          if (s.y < -VIRTUAL_H * 0.7) s.y += VIRTUAL_H * 1.4;
        }
      }
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const d = this.debris[i];
        d.sprite.x += d.vx * this.viewScale * dt;
        d.sprite.y += d.vy * this.viewScale * dt;
        d.sprite.rotation += d.rotSpeed * dt;
        d.life -= dt;
        d.sprite.setAlpha(import_phaser.default.Math.Clamp(d.life / 2.2, 0, 1));
      }
      if (this.phase === "merged") {
        this.mergeGlowAlpha = Math.max(0, this.mergeGlowAlpha - dt * 0.35);
        return;
      }
      if (this.phase !== "flying") return;
      this.flightElapsed += dt;
      const stepRes = stepLobePhysics(this.body, this.mission, dt);
      this.inDustNow = stepRes.inDust;
      const last = this.trailPoints[this.trailPoints.length - 1];
      if (!last || Math.hypot(this.body.x - last.x, this.body.y - last.y) > 7) {
        this.trailPoints.push({ x: this.body.x, y: this.body.y });
        if (this.trailPoints.length > 160) this.trailPoints.shift();
      }
      const theta = Math.atan2(
        this.body.y - this.mission.targetPos.y,
        this.body.x - this.mission.targetPos.x
      );
      let dTheta = theta - this.prevTheta;
      if (dTheta > Math.PI) dTheta -= Math.PI * 2;
      if (dTheta < -Math.PI) dTheta += Math.PI * 2;
      this.sweptAngle += Math.abs(dTheta);
      this.prevTheta = theta;
      this.callbacks?.onTelemetryTick(this.phase, stepRes.speedMs, this.inDustNow, this.prediction);
      const contactDist = this.mission.smallRadius + this.mission.targetRadius - 4;
      if (stepRes.distToTarget <= contactDist) {
        if (stepRes.speedMs < SAFE_IMPACT_SPEED_MS) {
          this.phase = "merged";
          this.mergeGlowAlpha = 1;
          const nx = (this.body.x - this.mission.targetPos.x) / Math.max(1, stepRes.distToTarget);
          const ny = (this.body.y - this.mission.targetPos.y) / Math.max(1, stepRes.distToTarget);
          this.mergeOffset = {
            x: nx * (this.mission.targetRadius + this.mission.smallRadius - 7),
            y: ny * (this.mission.targetRadius + this.mission.smallRadius - 7)
          };
          this.body.x = this.mission.targetPos.x + this.mergeOffset.x;
          this.body.y = this.mission.targetPos.y + this.mergeOffset.y;
          this.body.vx = 0;
          this.body.vy = 0;
          this.callbacks?.onOutcome("merged", stepRes.speedMs);
        } else {
          this.phase = "shattered";
          this.spawnShatterDebris(this.body.x, this.body.y, stepRes.speedMs);
          this.smallLobe.setVisible(false);
          this.largeLobe.setAlpha(0.35);
          this.callbacks?.onOutcome("shattered", stepRes.speedMs);
        }
        return;
      }
      const outOfBounds = Math.abs(this.body.x) > 490 || Math.abs(this.body.y) > 310;
      const stalled = this.flightElapsed > 3 && speedMsFromVel(this.body.vx, this.body.vy) < 0.08;
      const orbitalLoop = this.sweptAngle > Math.PI * 1.45 || this.flightElapsed > 10.5;
      if (outOfBounds || stalled || orbitalLoop) {
        const kind = this.sweptAngle > 1.35 || orbitalLoop ? "orbiting" : "missed";
        this.phase = kind;
        this.callbacks?.onOutcome(kind, stepRes.speedMs);
      }
    }
    spawnShatterDebris(wx, wy, impactSpeedMs) {
      this.clearDebris();
      const screenPt = this.worldToScreen(wx, wy);
      const count = 14;
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const spd = (55 + Math.random() * 110) * Math.min(1.6, impactSpeedMs / 3);
        const shard = this.add.image(screenPt.x, screenPt.y, "debris_chunk").setOrigin(0.5, 0.5).setDepth(7).setScale((0.12 + Math.random() * 0.16) * this.viewScale).setRotation(Math.random() * Math.PI * 2);
        this.debris.push({
          sprite: shard,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          rotSpeed: (Math.random() - 0.5) * 6.5,
          life: 2.4 + Math.random() * 0.8
        });
      }
    }
    clearDebris() {
      for (const d of this.debris) {
        d.sprite.destroy();
      }
      this.debris = [];
    }
    syncSpriteTransforms() {
      if (!this.largeLobe || !this.smallLobe || !this.probeSprite) return;
      const targetScreen = this.worldToScreen(this.mission.targetPos.x, this.mission.targetPos.y);
      const largeDisplay = this.mission.targetRadius * 2 / LARGE_BODY_RATIO * this.viewScale;
      this.largeLobe.setPosition(targetScreen.x, targetScreen.y).setDisplaySize(largeDisplay, largeDisplay);
      const smallScreen = this.worldToScreen(this.body.x, this.body.y);
      const smallDisplay = this.mission.smallRadius * 2 / SMALL_BODY_RATIO * this.viewScale;
      this.smallLobe.setPosition(smallScreen.x, smallScreen.y).setDisplaySize(smallDisplay, smallDisplay);
      if (this.phase === "flying") {
        this.smallLobe.rotation += 8e-3;
      }
      const probeScreen = this.worldToScreen(-315, -150 + Math.sin(this.animTime * 1.4) * 6);
      const probeSize = 72 * this.viewScale;
      this.probeSprite.setPosition(probeScreen.x, probeScreen.y).setDisplaySize(probeSize, probeSize);
      const showComp = this.screenState === "playing" && Boolean(this.saveRef?.upgrades?.composition);
      this.specLabel.setVisible(showComp);
      if (showComp) {
        const c = this.mission.composition;
        this.specLabel.setText(
          `H\u2082O ${c.waterIcePct}%  CH\u2083OH ${c.methanolIcePct}%  Tholins ${c.tholinsPct}%`
        );
        this.specLabel.setPosition(
          targetScreen.x,
          targetScreen.y + (this.mission.targetRadius + 24) * this.viewScale
        );
      }
    }
    drawTitleBackdropEffects() {
      this.gfxBack.clear();
      this.gfxFront.clear();
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.46;
      for (const s of this.stars) {
        const tw = 0.65 + 0.35 * Math.sin(this.animTime * 1.8 + s.twinklePhase);
        this.gfxBack.fillStyle(16773617, s.alpha * tw);
        this.gfxBack.fillCircle(cx + s.x, cy + s.y, s.r);
      }
      const pulse = 1 + Math.sin(this.animTime * 2) * 0.03;
      const r = 135 * Math.min(this.scale.width, this.scale.height) / 680 * pulse;
      this.gfxBack.lineStyle(2, 4906624, 0.22);
      this.gfxBack.strokeCircle(cx + 12, cy - 6, r);
    }
    drawWorldOverlays() {
      this.gfxBack.clear();
      this.gfxFront.clear();
      for (const s of this.stars) {
        const pt = this.worldToScreen(s.x * 0.7, s.y * 0.7);
        const tw = 0.65 + 0.35 * Math.sin(this.animTime * 1.7 + s.twinklePhase);
        this.gfxBack.fillStyle(16313837, s.alpha * tw);
        this.gfxBack.fillCircle(pt.x, pt.y, s.r);
      }
      for (const cloud of this.mission.dustClouds) {
        const cPt = this.worldToScreen(cloud.x, cloud.y);
        const r = cloud.radius * this.viewScale;
        this.gfxBack.fillStyle(7020592, 0.14);
        this.gfxBack.fillCircle(cPt.x, cPt.y, r);
        this.gfxBack.fillStyle(9117220, 0.16);
        this.gfxBack.fillCircle(cPt.x - r * 0.12, cPt.y + r * 0.06, r * 0.74);
        this.gfxBack.fillStyle(11674146, 0.12);
        this.gfxBack.fillCircle(cPt.x + r * 0.1, cPt.y - r * 0.08, r * 0.48);
        this.gfxBack.lineStyle(1.5, 14252666, 0.28);
        this.gfxBack.strokeCircle(cPt.x, cPt.y, r);
      }
      const hasWind = this.mission.solarWind.x !== 0 || this.mission.solarWind.y !== 0;
      if (hasWind) {
        const wMag = Math.hypot(this.mission.solarWind.x, this.mission.solarWind.y);
        const ux = this.mission.solarWind.x / wMag;
        const uy = this.mission.solarWind.y / wMag;
        for (const s of this.windStreaks) {
          const p1 = this.worldToScreen(s.x, s.y);
          const p2 = this.worldToScreen(s.x + ux * s.len, s.y + uy * s.len);
          this.gfxBack.lineStyle(1.5, 6220500, s.alpha);
          this.gfxBack.lineBetween(p1.x, p1.y, p2.x, p2.y);
        }
        if (this.saveRef?.upgrades?.vectors) {
          for (const wx of [-160, 0, 140]) {
            const a1 = this.worldToScreen(wx, -140);
            const a2 = this.worldToScreen(wx + ux * 36, -140 + uy * 36);
            this.gfxFront.lineStyle(2, 6220500, 0.7);
            this.gfxFront.lineBetween(a1.x, a1.y, a2.x, a2.y);
            this.gfxFront.fillStyle(6220500, 0.8);
            this.gfxFront.fillCircle(a2.x, a2.y, 3.5);
          }
        }
      }
      const targetScreen = this.worldToScreen(this.mission.targetPos.x, this.mission.targetPos.y);
      if (this.saveRef?.upgrades?.vectors) {
        for (const mult of [1.8, 2.5, 3.2]) {
          this.gfxBack.lineStyle(1, 6220500, 0.16);
          this.gfxBack.strokeCircle(
            targetScreen.x,
            targetScreen.y,
            this.mission.targetRadius * mult * this.viewScale
          );
        }
      }
      const liveSpeed = speedMsFromVel(this.body.vx, this.body.vy);
      let ringColor = 4906624;
      if (this.phase === "aiming") {
        if (this.prediction.outcome !== "hit") {
          ringColor = 16498468;
        } else if (this.prediction.impactSpeedMs >= SAFE_IMPACT_SPEED_MS) {
          ringColor = 16281969;
        }
      } else if (this.phase === "flying") {
        ringColor = liveSpeed < SAFE_IMPACT_SPEED_MS ? 4906624 : 16281969;
      } else if (this.phase === "shattered") {
        ringColor = 16281969;
      } else if (this.phase === "orbiting" || this.phase === "missed") {
        ringColor = 16498468;
      }
      const pulse = 1 + Math.sin(this.animTime * 3.4) * 0.045;
      const baseRingR = (this.mission.targetRadius + 13) * this.viewScale * pulse;
      this.gfxBack.lineStyle(7, ringColor, 0.14);
      this.gfxBack.strokeCircle(targetScreen.x, targetScreen.y, baseRingR + 3);
      this.gfxBack.lineStyle(2.5, ringColor, 0.72);
      this.gfxBack.strokeCircle(targetScreen.x, targetScreen.y, baseRingR);
      if (this.phase === "aiming" && this.prediction.points.length > 1) {
        const fullPath = Boolean(this.saveRef?.upgrades?.trajectory);
        const maxPts = fullPath ? this.prediction.points.length : Math.max(10, Math.floor(this.prediction.points.length * 0.55));
        for (let i = 1; i < maxPts; i++) {
          const pt = this.worldToScreen(this.prediction.points[i].x, this.prediction.points[i].y);
          const fade = 1 - i / Math.max(1, maxPts);
          const dotAlpha = fullPath ? 0.35 + 0.55 * fade : 0.15 + 0.72 * fade;
          this.gfxFront.fillStyle(ringColor, dotAlpha);
          this.gfxFront.fillCircle(pt.x, pt.y, i % 3 === 0 ? 3.2 : 2.1);
        }
        const smallPt = this.worldToScreen(this.body.x, this.body.y);
        const rad = this.angleDeg * Math.PI / 180;
        const arrowLen = (26 + this.velocityMs * 10) * this.viewScale;
        const tipX = smallPt.x + Math.cos(rad) * arrowLen;
        const tipY = smallPt.y - Math.sin(rad) * arrowLen;
        this.gfxFront.lineStyle(2.5, ringColor, 0.85);
        this.gfxFront.lineBetween(smallPt.x, smallPt.y, tipX, tipY);
        this.gfxFront.fillStyle(ringColor, 0.92);
        this.gfxFront.fillCircle(tipX, tipY, 4.2);
        if (fullPath && this.prediction.hitPoint) {
          const hp = this.worldToScreen(this.prediction.hitPoint.x, this.prediction.hitPoint.y);
          this.gfxFront.lineStyle(2, ringColor, 0.9);
          this.gfxFront.strokeCircle(hp.x, hp.y, 9);
        }
      }
      if (this.trailPoints.length > 1 && this.phase !== "aiming") {
        for (let i = 1; i < this.trailPoints.length; i++) {
          const p1 = this.worldToScreen(this.trailPoints[i - 1].x, this.trailPoints[i - 1].y);
          const p2 = this.worldToScreen(this.trailPoints[i].x, this.trailPoints[i].y);
          const a = i / this.trailPoints.length * 0.65;
          this.gfxBack.lineStyle(2.2, ringColor, a);
          this.gfxBack.lineBetween(p1.x, p1.y, p2.x, p2.y);
        }
      }
      if (this.phase === "merged" && this.mergeGlowAlpha > 0.01) {
        const neckX = (this.body.x + this.mission.targetPos.x) * 0.5;
        const neckY = (this.body.y + this.mission.targetPos.y) * 0.5;
        const neckPt = this.worldToScreen(neckX, neckY);
        this.gfxFront.fillStyle(4906624, this.mergeGlowAlpha * 0.35);
        this.gfxFront.fillCircle(neckPt.x, neckPt.y, 38 * this.viewScale);
        this.gfxFront.lineStyle(2.5, 11006928, this.mergeGlowAlpha * 0.8);
        this.gfxFront.strokeCircle(neckPt.x, neckPt.y, (28 + (1 - this.mergeGlowAlpha) * 45) * this.viewScale);
      }
    }
  };

  // src/ui.ts
  function el(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing UI element #${id}`);
    return node;
  }
  var GameUI = class {
    titleOverlay = el("title-overlay");
    btnStart = el("btn-start");
    titleControlsHint = el("title-controls-hint");
    uiRoot = el("ui-root");
    hudStageTag = el("hud-stage-tag");
    hudMissionNum = el("hud-mission-num");
    hudMissionTitle = el("hud-mission-title");
    hudMissionObj = el("hud-mission-obj");
    hudScience = el("hud-science");
    btnSpectrometer = el("btn-spectrometer");
    btnStages = el("btn-stages");
    btnMute = el("btn-mute");
    telemetryBanner = el("telemetry-banner");
    telemetryDot = el("telemetry-dot");
    telemetryText = el("telemetry-text");
    velocityGroup = el("velocity-group");
    sliderVelocity = el("slider-velocity");
    valVelocity = el("val-velocity");
    sliderAngle = el("slider-angle");
    valAngle = el("val-angle");
    btnLaunch = el("btn-launch");
    btnRetry = el("btn-retry");
    tutorialBanner = el("tutorial-banner");
    tutorialStepTag = el("tutorial-step-tag");
    tutorialStepText = el("tutorial-step-text");
    dialogueModal = el("dialogue-modal");
    dialogueKicker = el("dialogue-kicker");
    dialogueTitle = el("dialogue-title");
    dialogueBody = el("dialogue-body");
    dialogueGlossary = el("dialogue-glossary");
    btnDialogueOk = el("btn-dialogue-ok");
    outcomeModal = el("outcome-modal");
    outcomeKicker = el("outcome-kicker");
    outcomeTitle = el("outcome-title");
    outcomeBody = el("outcome-body");
    outcomeSpeed = el("outcome-speed");
    outcomeScience = el("outcome-science");
    outcomeFact = el("outcome-fact");
    btnOutcomeRetry = el("btn-outcome-retry");
    btnOutcomeNext = el("btn-outcome-next");
    spectrometerModal = el("spectrometer-modal");
    upgradeList = el("upgrade-list");
    btnSpectrometerClose = el("btn-spectrometer-close");
    missionsModal = el("missions-modal");
    missionGrid = el("mission-grid");
    btnMissionsClose = el("btn-missions-close");
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isCoarse) {
        this.titleControlsHint.textContent = "Drag to aim or slide controls \u2022 Tap Launch to merge";
      }
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.sliderVelocity.addEventListener("input", () => {
        const v = parseFloat(this.sliderVelocity.value);
        this.callbacks.onVelocityChange(v);
      });
      this.sliderAngle.addEventListener("input", () => {
        const a = parseFloat(this.sliderAngle.value);
        this.callbacks.onAngleChange(a);
      });
      this.btnLaunch.addEventListener("click", () => this.callbacks.onLaunch());
      this.btnRetry.addEventListener("click", () => this.callbacks.onRetry());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      this.btnDialogueOk.addEventListener("click", () => {
        this.hideDialogue();
        this.callbacks.onDialogueDismissed();
      });
      this.btnOutcomeRetry.addEventListener("click", () => {
        this.hideOutcome();
        this.callbacks.onRetry();
      });
      this.btnOutcomeNext.addEventListener("click", () => {
        this.hideOutcome();
        this.callbacks.onNextMission();
      });
      this.btnSpectrometer.addEventListener("click", () => {
        this.missionsModal.classList.add("hidden");
        this.spectrometerModal.classList.toggle("hidden");
      });
      this.btnSpectrometerClose.addEventListener("click", () => {
        this.spectrometerModal.classList.add("hidden");
      });
      this.btnStages.addEventListener("click", () => {
        this.spectrometerModal.classList.add("hidden");
        this.missionsModal.classList.toggle("hidden");
      });
      this.btnMissionsClose.addEventListener("click", () => {
        this.missionsModal.classList.add("hidden");
      });
    }
    setReady(ready) {
      this.btnStart.disabled = !ready;
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.uiRoot.classList.add("hidden");
      this.telemetryBanner.classList.add("hidden");
      this.tutorialBanner.classList.add("hidden");
      this.hideAllModals();
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.telemetryBanner.classList.remove("hidden");
    }
    hideAllModals() {
      this.dialogueModal.classList.add("hidden");
      this.outcomeModal.classList.add("hidden");
      this.spectrometerModal.classList.add("hidden");
      this.missionsModal.classList.add("hidden");
    }
    isAnyModalOpen() {
      return !this.dialogueModal.classList.contains("hidden") || !this.outcomeModal.classList.contains("hidden") || !this.spectrometerModal.classList.contains("hidden") || !this.missionsModal.classList.contains("hidden");
    }
    setMissionHeader(mission, save) {
      this.hudStageTag.textContent = mission.stageLabel;
      this.hudMissionNum.textContent = `${mission.id} / ${MISSIONS.length}`;
      this.hudMissionTitle.textContent = mission.title;
      this.hudMissionObj.textContent = mission.objective;
      this.updateSaveDisplays(save, mission.id);
    }
    updateSaveDisplays(save, currentMissionId) {
      this.hudScience.textContent = `${save.scienceData} SD`;
      this.btnMute.textContent = save.muted ? "Audio: Off" : "Audio: On";
      const canAffordAny = SPECTROMETER_UPGRADES.some(
        (u) => !save.upgrades[u.id] && save.scienceData >= u.cost
      );
      this.btnSpectrometer.classList.toggle("active", canAffordAny);
      this.upgradeList.innerHTML = "";
      for (const up of SPECTROMETER_UPGRADES) {
        const owned = save.upgrades[up.id];
        const affordable = save.scienceData >= up.cost;
        const row = document.createElement("div");
        row.className = `upgrade-item${owned ? " owned" : ""}`;
        const info = document.createElement("div");
        info.className = "upgrade-info";
        const title = document.createElement("div");
        title.className = "upgrade-name";
        title.textContent = up.name;
        const desc = document.createElement("div");
        desc.className = "upgrade-desc";
        desc.textContent = up.description;
        info.appendChild(title);
        info.appendChild(desc);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = owned ? "btn-secondary active" : "btn-secondary";
        if (owned) {
          btn.textContent = "Active";
          btn.disabled = true;
        } else {
          btn.textContent = `${up.cost} SD`;
          btn.disabled = !affordable;
          btn.addEventListener("click", () => this.callbacks.onBuyUpgrade(up.id));
        }
        row.appendChild(info);
        row.appendChild(btn);
        this.upgradeList.appendChild(row);
      }
      this.missionGrid.innerHTML = "";
      for (const m of MISSIONS) {
        const unlocked = m.id <= save.unlockedMission;
        const cleared = save.clearedMissions.includes(m.id);
        const isCurrent = m.id === currentMissionId;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mission-card-btn${isCurrent ? " current" : ""}${cleared ? " cleared" : ""}`;
        btn.disabled = !unlocked;
        btn.innerHTML = `
        <span style="font-family:var(--font-mono);font-size:10px;color:${cleared ? "#4ADE80" : "#5EEAD4"}">
          ${m.stageLabel} ${cleared ? "\u2022 MERGED" : unlocked ? "" : "\u2022 LOCKED"}
        </span>
        <strong style="font-size:14px;color:#FFF4F4">${m.id}. ${m.title}</strong>
      `;
        if (unlocked) {
          btn.addEventListener("click", () => {
            this.missionsModal.classList.add("hidden");
            this.callbacks.onSelectMission(m.id);
          });
        }
        this.missionGrid.appendChild(btn);
      }
    }
    syncControls(velocityMs, angleDeg, phase) {
      this.sliderVelocity.value = velocityMs.toFixed(1);
      this.valVelocity.textContent = `${velocityMs.toFixed(1)} m/s`;
      this.valVelocity.classList.toggle("danger", velocityMs >= SAFE_IMPACT_SPEED_MS);
      this.sliderAngle.value = Math.round(angleDeg).toString();
      const sign = angleDeg > 0 ? "+" : "";
      this.valAngle.textContent = `${sign}${Math.round(angleDeg)}\xB0`;
      const aiming = phase === "aiming";
      this.sliderVelocity.disabled = !aiming;
      this.sliderAngle.disabled = !aiming;
      this.btnLaunch.disabled = !aiming;
    }
    updateTelemetry(phase, liveSpeedMs, inDust, prediction, hasTrajectoryUpgrade) {
      this.telemetryDot.classList.remove("danger", "warn");
      if (phase === "aiming") {
        if (prediction.outcome === "hit") {
          const safe = prediction.impactSpeedMs < SAFE_IMPACT_SPEED_MS;
          if (!safe) this.telemetryDot.classList.add("danger");
          const speedStr = hasTrajectoryUpgrade ? `${prediction.impactSpeedMs.toFixed(2)} m/s` : `~${prediction.impactSpeedMs.toFixed(1)} m/s`;
          this.telemetryText.textContent = safe ? `Impact ${speedStr} \u2022 SAFE GENTLE MERGE` : `Impact ${speedStr} \u2022 TOO FAST (SHATTER)`;
        } else if (prediction.outcome === "orbit") {
          this.telemetryDot.classList.add("warn");
          this.telemetryText.textContent = "ORBITAL DANCE \u2022 Adjust angle";
        } else {
          this.telemetryDot.classList.add("warn");
          this.telemetryText.textContent = "WIDE MISS \u2022 Aim toward target";
        }
        return;
      }
      if (phase === "flying") {
        const safe = liveSpeedMs < SAFE_IMPACT_SPEED_MS;
        if (!safe) this.telemetryDot.classList.add("danger");
        const dustTag = inDust ? " \u2022 DUST DRAG" : "";
        this.telemetryText.textContent = `Speed: ${liveSpeedMs.toFixed(2)} m/s${dustTag}`;
        return;
      }
      if (phase === "merged") {
        this.telemetryText.textContent = "CONTACT BINARY INTACT \u2022 SNOWMAN FORMED!";
      } else if (phase === "shattered") {
        this.telemetryDot.classList.add("danger");
        this.telemetryText.textContent = "IMPACT >= 3.0 m/s \u2022 LOBES SHATTERED";
      } else {
        this.telemetryDot.classList.add("warn");
        this.telemetryText.textContent = "ORBITAL DANCE \u2022 NO CONTACT MADE";
      }
    }
    updateTutorial(step) {
      this.velocityGroup.classList.remove("tutorial-pulse");
      this.btnLaunch.classList.remove("tutorial-pulse");
      if (step <= 0 || step > 3) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      if (step === 1) {
        this.tutorialStepTag.textContent = "PEBBLE-1 TUTORIAL \u2022 STEP 1 OF 2";
        this.tutorialStepText.textContent = "Drag the Collapse Velocity slider below 2.6 m/s until the target ring glows soft green!";
        this.velocityGroup.classList.add("tutorial-pulse");
      } else if (step === 2) {
        this.tutorialStepTag.textContent = "PEBBLE-1 TUTORIAL \u2022 STEP 2 OF 2";
        this.tutorialStepText.textContent = "Soft green ring confirmed! Press LAUNCH (or Space) to gently merge both icy lobes.";
        this.btnLaunch.classList.add("tutorial-pulse");
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
    }
    showConceptDialogue(conceptId) {
      const c = CONCEPTS[conceptId];
      if (!c) return false;
      this.dialogueKicker.textContent = c.kicker;
      this.dialogueTitle.textContent = c.title;
      this.dialogueBody.textContent = c.body;
      this.dialogueGlossary.innerHTML = `<strong>Plain-English Science \u2014 ${c.glossaryTerm}:</strong> ${c.glossaryDef}`;
      this.dialogueModal.classList.remove("hidden");
      return true;
    }
    hideDialogue() {
      this.dialogueModal.classList.add("hidden");
    }
    showOutcome(kind, impactSpeedMs, scienceEarned, mission, isFinalMission) {
      this.outcomeSpeed.textContent = `${impactSpeedMs.toFixed(2)} m/s`;
      this.outcomeScience.textContent = scienceEarned > 0 ? `+${scienceEarned} SD` : "0 SD";
      if (kind === "merged") {
        this.outcomeKicker.textContent = "INTACT CONTACT BINARY";
        this.outcomeKicker.style.color = "#4ADE80";
        this.outcomeTitle.textContent = "Pristine Snowman Built!";
        this.outcomeBody.textContent = impactSpeedMs >= 1.4 && impactSpeedMs <= 2.6 ? "Textbook walking-speed merger! Both crimson lobes fused gently with zero fracturing." : "Gentle touch! Both icy lobes stuck together safely under their weak mutual gravity.";
        this.outcomeFact.innerHTML = `<strong>Kuiper Science Log:</strong> ${mission.scienceFact}`;
        this.btnOutcomeNext.classList.remove("hidden");
        this.btnOutcomeNext.textContent = isFinalMission ? "Replay Survey" : "Next Mission";
      } else if (kind === "shattered") {
        this.outcomeKicker.textContent = "COLLISION TOO FAST (>= 3.0 m/s)";
        this.outcomeKicker.style.color = "#F87171";
        this.outcomeTitle.textContent = "Icy Lobes Shattered!";
        this.outcomeBody.textContent = "At 3.0 m/s or faster, the crash energy overcomes the tiny gravity holding these fluffy icy pebbles together, breaking them into debris fragments.";
        this.outcomeFact.innerHTML = "<strong>Pebble-1 Tip:</strong> Lower your Collapse Velocity so the contact ring around the large lobe glows soft green before launching.";
        this.btnOutcomeNext.classList.add("hidden");
      } else {
        this.outcomeKicker.textContent = kind === "orbiting" ? "ORBITAL DANCE" : "WIDE MISS";
        this.outcomeKicker.style.color = "#FBBF24";
        this.outcomeTitle.textContent = kind === "orbiting" ? "Caught in a Slow Orbital Dance!" : "Drifted Past the Target";
        this.outcomeBody.textContent = kind === "orbiting" ? "Gravity bent the smaller lobe into a graceful curve around the larger one, but sideways speed kept them from touching." : "The smaller lobe drifted out of the capture zone without making contact.";
        this.outcomeFact.innerHTML = "<strong>Pebble-1 Tip:</strong> Adjust the Approach Angle (or drag on screen) to aim closer to the target, accounting for gravity and solar wind.";
        this.btnOutcomeNext.classList.add("hidden");
      }
      this.outcomeModal.classList.remove("hidden");
    }
    hideOutcome() {
      this.outcomeModal.classList.add("hidden");
    }
  };

  // src/main.ts
  var SAVE_KEY = "kuiper_snowman_save_v1";
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const r = raw;
    const up = r.upgrades && typeof r.upgrades === "object" ? r.upgrades : DEFAULT_SAVE.upgrades;
    return {
      schemaVersion: 1,
      scienceData: Number.isFinite(r.scienceData) ? Math.max(0, Number(r.scienceData)) : 0,
      unlockedMission: Number.isFinite(r.unlockedMission) ? Math.max(1, Math.min(MISSIONS.length, Number(r.unlockedMission))) : 1,
      clearedMissions: Array.isArray(r.clearedMissions) ? r.clearedMissions.filter((n) => Number.isFinite(n)) : [],
      upgrades: {
        trajectory: Boolean(up.trajectory),
        composition: Boolean(up.composition),
        vectors: Boolean(up.vectors)
      },
      seenConcepts: Array.isArray(r.seenConcepts) ? [...r.seenConcepts] : [],
      muted: Boolean(r.muted)
    };
  }
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const rawSave = await loadState(SAVE_KEY, null);
    const save = hydrateSave(rawSave);
    const audio = new GameAudio(save.muted);
    let screen = "title";
    let currentMissionIdx = 0;
    let velocityMs = MISSIONS[0].defaultVelocity;
    let angleDeg = MISSIONS[0].defaultAngleDeg;
    let tutorialStep = 0;
    let sceneReady = false;
    let outcomeTimeout = null;
    const scene = new KuiperScene();
    const getCurrentMission = () => MISSIONS[currentMissionIdx];
    const persistSave = () => {
      void saveState(SAVE_KEY, save);
    };
    registerAutoSave(() => ({ [SAVE_KEY]: save }), { intervalMs: 12e3 });
    const ui = new GameUI({
      onStart: () => {
        if (!sceneReady) return;
        void audio.initOnGesture();
        audio.play("click");
        screen = "playing";
        scene.setScreenState("playing");
        ui.showGameplay();
        loadMissionById(1, true);
      },
      onVelocityChange: (v) => {
        void audio.initOnGesture();
        velocityMs = Math.round(import_phaser2.default.Math.Clamp(v, 0.2, 5) * 10) / 10;
        scene.setLaunchParams(velocityMs, angleDeg);
        const snap = scene.getSnapshot();
        ui.syncControls(velocityMs, angleDeg, snap.phase);
        if (tutorialStep === 1 && getCurrentMission().id === 1 && snap.predictedOutcome === "hit" && snap.predictedImpactMs < SAFE_IMPACT_SPEED_MS) {
          tutorialStep = 2;
          ui.updateTutorial(tutorialStep);
          audio.play("scan", { volume: 0.45 });
        }
      },
      onAngleChange: (deg) => {
        void audio.initOnGesture();
        angleDeg = Math.round(import_phaser2.default.Math.Clamp(deg, -45, 45));
        scene.setLaunchParams(velocityMs, angleDeg);
        ui.syncControls(velocityMs, angleDeg, scene.getSnapshot().phase);
      },
      onLaunch: () => {
        void audio.initOnGesture();
        triggerLaunch();
      },
      onRetry: () => {
        void audio.initOnGesture();
        audio.play("click");
        resetCurrentMission();
      },
      onNextMission: () => {
        void audio.initOnGesture();
        audio.play("click");
        const nextIdx = (currentMissionIdx + 1) % MISSIONS.length;
        loadMissionById(MISSIONS[nextIdx].id, true);
      },
      onSelectMission: (id) => {
        void audio.initOnGesture();
        audio.play("click");
        loadMissionById(id, true);
      },
      onBuyUpgrade: (id) => {
        void audio.initOnGesture();
        const up = SPECTROMETER_UPGRADES.find((u) => u.id === id);
        if (!up || save.upgrades[id] || save.scienceData < up.cost) return;
        save.scienceData -= up.cost;
        save.upgrades[id] = true;
        audio.play("scan");
        persistSave();
        ui.updateSaveDisplays(save, getCurrentMission().id);
        scene.recomputePrediction();
      },
      onToggleMute: () => {
        void audio.initOnGesture();
        save.muted = audio.toggleMute();
        persistSave();
        ui.updateSaveDisplays(save, getCurrentMission().id);
      },
      onDialogueDismissed: () => {
        audio.play("click");
        if (getCurrentMission().id === 1 && tutorialStep === 0 && !save.clearedMissions.includes(1)) {
          tutorialStep = 1;
          ui.updateTutorial(tutorialStep);
        }
      }
    });
    ui.setReady(false);
    const loadMissionById = (id, showConceptIfNew) => {
      if (outcomeTimeout !== null) {
        window.clearTimeout(outcomeTimeout);
        outcomeTimeout = null;
      }
      const idx = MISSIONS.findIndex((m2) => m2.id === id);
      currentMissionIdx = idx >= 0 ? idx : 0;
      const m = getCurrentMission();
      velocityMs = m.defaultVelocity;
      angleDeg = m.defaultAngleDeg;
      ui.hideAllModals();
      ui.setMissionHeader(m, save);
      scene.loadMission(m, velocityMs, angleDeg);
      ui.syncControls(velocityMs, angleDeg, "aiming");
      if (m.id !== 1) {
        tutorialStep = 3;
        ui.updateTutorial(0);
      } else if (!save.clearedMissions.includes(1)) {
        tutorialStep = 0;
        ui.updateTutorial(0);
      }
      if (showConceptIfNew && !save.seenConcepts.includes(m.conceptId)) {
        save.seenConcepts.push(m.conceptId);
        persistSave();
        ui.showConceptDialogue(m.conceptId);
      } else if (m.id === 1 && !save.clearedMissions.includes(1)) {
        tutorialStep = 1;
        ui.updateTutorial(tutorialStep);
      }
    };
    const resetCurrentMission = () => {
      if (outcomeTimeout !== null) {
        window.clearTimeout(outcomeTimeout);
        outcomeTimeout = null;
      }
      ui.hideOutcome();
      scene.resetMissionRun();
      ui.syncControls(velocityMs, angleDeg, "aiming");
    };
    const triggerLaunch = () => {
      if (ui.isAnyModalOpen()) return;
      if (!scene.launch()) return;
      audio.play("launch");
      if (tutorialStep === 1 || tutorialStep === 2) {
        tutorialStep = 3;
        ui.updateTutorial(0);
      }
      ui.syncControls(velocityMs, angleDeg, "flying");
    };
    scene.configure(
      {
        onSceneReady: () => {
          sceneReady = true;
          ui.setReady(true);
          ui.showTitle();
        },
        onFirstPointerGesture: () => {
          void audio.initOnGesture();
        },
        onDragAngle: (deg) => {
          angleDeg = deg;
          scene.setLaunchParams(velocityMs, angleDeg);
          ui.syncControls(velocityMs, angleDeg, scene.getSnapshot().phase);
        },
        onTelemetryTick: (phase, liveSpeedMs, inDust, prediction) => {
          ui.updateTelemetry(
            phase,
            liveSpeedMs,
            inDust,
            prediction,
            save.upgrades.trajectory
          );
        },
        onOutcome: (kind, impactSpeedMs) => {
          const m = getCurrentMission();
          let earned = 0;
          if (kind === "merged") {
            audio.play("merge");
            const firstClear = !save.clearedMissions.includes(m.id);
            const idealBonus = impactSpeedMs >= IDEAL_MIN_SPEED_MS && impactSpeedMs <= IDEAL_MAX_SPEED_MS ? 15 : 0;
            earned = firstClear ? m.scienceReward + idealBonus : Math.round((m.scienceReward + idealBonus) * 0.35);
            save.scienceData += earned;
            if (firstClear) {
              save.clearedMissions.push(m.id);
            }
            if (m.id + 1 > save.unlockedMission && m.id < MISSIONS.length) {
              save.unlockedMission = m.id + 1;
            }
            persistSave();
            ui.updateSaveDisplays(save, m.id);
            navigator.vibrate?.(18);
          } else if (kind === "shattered") {
            audio.play("shatter");
            navigator.vibrate?.([25, 30, 25]);
          } else {
            audio.play("orbit");
          }
          const delayMs = kind === "merged" ? 850 : 950;
          outcomeTimeout = window.setTimeout(() => {
            outcomeTimeout = null;
            ui.showOutcome(
              kind,
              impactSpeedMs,
              earned,
              m,
              m.id === MISSIONS.length
            );
          }, delayMs);
        }
      },
      save
    );
    window.addEventListener("keydown", (e) => {
      if (screen === "title") {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          document.getElementById("btn-start")?.click();
        }
        return;
      }
      if (e.code === "KeyM") {
        save.muted = audio.toggleMute();
        persistSave();
        ui.updateSaveDisplays(save, getCurrentMission().id);
        return;
      }
      if (e.code === "KeyR") {
        resetCurrentMission();
        return;
      }
      if (e.code === "Space" || e.code === "Enter") {
        if (ui.isAnyModalOpen()) {
          const dOk = document.getElementById("btn-dialogue-ok");
          if (!document.getElementById("dialogue-modal")?.classList.contains("hidden")) {
            e.preventDefault();
            dOk?.click();
          }
          return;
        }
        e.preventDefault();
        triggerLaunch();
        return;
      }
      if (scene.getSnapshot().phase !== "aiming" || ui.isAnyModalOpen()) return;
      if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        velocityMs = Math.round(import_phaser2.default.Math.Clamp(velocityMs + 0.1, 0.2, 5) * 10) / 10;
        scene.setLaunchParams(velocityMs, angleDeg);
        ui.syncControls(velocityMs, angleDeg, "aiming");
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        velocityMs = Math.round(import_phaser2.default.Math.Clamp(velocityMs - 0.1, 0.2, 5) * 10) / 10;
        scene.setLaunchParams(velocityMs, angleDeg);
        ui.syncControls(velocityMs, angleDeg, "aiming");
      } else if (e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        angleDeg = Math.round(import_phaser2.default.Math.Clamp(angleDeg + 2, -45, 45));
        scene.setLaunchParams(velocityMs, angleDeg);
        ui.syncControls(velocityMs, angleDeg, "aiming");
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        angleDeg = Math.round(import_phaser2.default.Math.Clamp(angleDeg - 2, -45, 45));
        scene.setLaunchParams(velocityMs, angleDeg);
        ui.syncControls(velocityMs, angleDeg, "aiming");
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050508",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    const handle = {
      get state() {
        const snap = scene.getSnapshot();
        return {
          screen,
          score: save.scienceData,
          lives: 3,
          missionId: getCurrentMission().id,
          phase: snap.phase,
          velocityMs,
          angleDeg,
          predictedImpactMs: snap.predictedImpactMs,
          predictedOutcome: snap.predictedOutcome,
          tutorialStep,
          player: snap.player
        };
      },
      sim(seconds) {
        scene.advanceSimulation(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      launch() {
        triggerLaunch();
      },
      retry() {
        resetCurrentMission();
      },
      setVelocity(v) {
        velocityMs = Math.round(import_phaser2.default.Math.Clamp(v, 0.2, 5) * 10) / 10;
        scene.setLaunchParams(velocityMs, angleDeg);
        ui.syncControls(velocityMs, angleDeg, scene.getSnapshot().phase);
      },
      setAngle(deg) {
        angleDeg = Math.round(import_phaser2.default.Math.Clamp(deg, -45, 45));
        scene.setLaunchParams(velocityMs, angleDeg);
        ui.syncControls(velocityMs, angleDeg, scene.getSnapshot().phase);
      },
      loadMission(id) {
        loadMissionById(id, false);
      },
      dismissDialogue() {
        ui.hideDialogue();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTVrT1pTei9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NjZW5lcy9LdWlwZXJTY2VuZS50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgREVGQVVMVF9TQVZFLFxuICBJREVBTF9NQVhfU1BFRURfTVMsXG4gIElERUFMX01JTl9TUEVFRF9NUyxcbiAgTUlTU0lPTlMsXG4gIFNBRkVfSU1QQUNUX1NQRUVEX01TLFxuICBTUEVDVFJPTUVURVJfVVBHUkFERVMsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBLdWlwZXJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0t1aXBlclNjZW5lJztcbmltcG9ydCB0eXBlIHtcbiAgR2FtZUhhbmRsZSxcbiAgTWlzc2lvbkNvbmZpZyxcbiAgT3V0Y29tZUtpbmQsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3BlY3Ryb21ldGVyVXBncmFkZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpJztcblxuY29uc3QgU0FWRV9LRVkgPSAna3VpcGVyX3Nub3dtYW5fc2F2ZV92MSc7XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3QgciA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgY29uc3QgdXAgPSByLnVwZ3JhZGVzICYmIHR5cGVvZiByLnVwZ3JhZGVzID09PSAnb2JqZWN0JyA/IHIudXBncmFkZXMgOiBERUZBVUxUX1NBVkUudXBncmFkZXM7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBzY2llbmNlRGF0YTogTnVtYmVyLmlzRmluaXRlKHIuc2NpZW5jZURhdGEpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHIuc2NpZW5jZURhdGEpKSA6IDAsXG4gICAgdW5sb2NrZWRNaXNzaW9uOiBOdW1iZXIuaXNGaW5pdGUoci51bmxvY2tlZE1pc3Npb24pXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCwgTnVtYmVyKHIudW5sb2NrZWRNaXNzaW9uKSkpXG4gICAgICA6IDEsXG4gICAgY2xlYXJlZE1pc3Npb25zOiBBcnJheS5pc0FycmF5KHIuY2xlYXJlZE1pc3Npb25zKVxuICAgICAgPyByLmNsZWFyZWRNaXNzaW9ucy5maWx0ZXIoKG4pID0+IE51bWJlci5pc0Zpbml0ZShuKSlcbiAgICAgIDogW10sXG4gICAgdXBncmFkZXM6IHtcbiAgICAgIHRyYWplY3Rvcnk6IEJvb2xlYW4odXAudHJhamVjdG9yeSksXG4gICAgICBjb21wb3NpdGlvbjogQm9vbGVhbih1cC5jb21wb3NpdGlvbiksXG4gICAgICB2ZWN0b3JzOiBCb29sZWFuKHVwLnZlY3RvcnMpLFxuICAgIH0sXG4gICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHIuc2VlbkNvbmNlcHRzKSA/IFsuLi5yLnNlZW5Db25jZXB0c10gOiBbXSxcbiAgICBtdXRlZDogQm9vbGVhbihyLm11dGVkKSxcbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBidW5kbGVkIE9GTCBmb250cyBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IHJhd1NhdmUgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGEgfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGNvbnN0IHNhdmU6IFNhdmVEYXRhID0gaHlkcmF0ZVNhdmUocmF3U2F2ZSk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbyhzYXZlLm11dGVkKTtcblxuICBsZXQgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIGxldCBjdXJyZW50TWlzc2lvbklkeCA9IDA7XG4gIGxldCB2ZWxvY2l0eU1zID0gTUlTU0lPTlNbMF0uZGVmYXVsdFZlbG9jaXR5O1xuICBsZXQgYW5nbGVEZWcgPSBNSVNTSU9OU1swXS5kZWZhdWx0QW5nbGVEZWc7XG4gIGxldCB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAxID0gbG93ZXIgdmVsb2NpdHksIDIgPSBwcmVzcyBsYXVuY2gsIDMgPSBkb25lXG4gIGxldCBzY2VuZVJlYWR5ID0gZmFsc2U7XG4gIGxldCBvdXRjb21lVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgS3VpcGVyU2NlbmUoKTtcblxuICBjb25zdCBnZXRDdXJyZW50TWlzc2lvbiA9ICgpOiBNaXNzaW9uQ29uZmlnID0+IE1JU1NJT05TW2N1cnJlbnRNaXNzaW9uSWR4XTtcblxuICBjb25zdCBwZXJzaXN0U2F2ZSA9ICgpOiB2b2lkID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgc2F2ZSk7XG4gIH07XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBzYXZlIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gIGNvbnN0IHVpID0gbmV3IEdhbWVVSSh7XG4gICAgb25TdGFydDogKCkgPT4ge1xuICAgICAgaWYgKCFzY2VuZVJlYWR5KSByZXR1cm47XG4gICAgICB2b2lkIGF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBzY2VuZS5zZXRTY3JlZW5TdGF0ZSgncGxheWluZycpO1xuICAgICAgdWkuc2hvd0dhbWVwbGF5KCk7XG4gICAgICBsb2FkTWlzc2lvbkJ5SWQoMSwgdHJ1ZSk7XG4gICAgfSxcbiAgICBvblZlbG9jaXR5Q2hhbmdlOiAodjogbnVtYmVyKSA9PiB7XG4gICAgICB2b2lkIGF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgIHZlbG9jaXR5TXMgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKHYsIDAuMiwgNS4wKSAqIDEwKSAvIDEwO1xuICAgICAgc2NlbmUuc2V0TGF1bmNoUGFyYW1zKHZlbG9jaXR5TXMsIGFuZ2xlRGVnKTtcbiAgICAgIGNvbnN0IHNuYXAgPSBzY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgdWkuc3luY0NvbnRyb2xzKHZlbG9jaXR5TXMsIGFuZ2xlRGVnLCBzbmFwLnBoYXNlKTtcblxuICAgICAgLy8gQWR2YW5jZSBpbnRlcmFjdGl2ZSB0dXRvcmlhbCBzdGVwIDEgLT4gc3RlcCAyIHdoZW4gcGxheWVyIHR1bmVzIGludG8gZ3JlZW4gem9uZVxuICAgICAgaWYgKFxuICAgICAgICB0dXRvcmlhbFN0ZXAgPT09IDEgJiZcbiAgICAgICAgZ2V0Q3VycmVudE1pc3Npb24oKS5pZCA9PT0gMSAmJlxuICAgICAgICBzbmFwLnByZWRpY3RlZE91dGNvbWUgPT09ICdoaXQnICYmXG4gICAgICAgIHNuYXAucHJlZGljdGVkSW1wYWN0TXMgPCBTQUZFX0lNUEFDVF9TUEVFRF9NU1xuICAgICAgKSB7XG4gICAgICAgIHR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICAgIHVpLnVwZGF0ZVR1dG9yaWFsKHR1dG9yaWFsU3RlcCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3NjYW4nLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uQW5nbGVDaGFuZ2U6IChkZWc6IG51bWJlcikgPT4ge1xuICAgICAgdm9pZCBhdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICBhbmdsZURlZyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAoZGVnLCAtNDUsIDQ1KSk7XG4gICAgICBzY2VuZS5zZXRMYXVuY2hQYXJhbXModmVsb2NpdHlNcywgYW5nbGVEZWcpO1xuICAgICAgdWkuc3luY0NvbnRyb2xzKHZlbG9jaXR5TXMsIGFuZ2xlRGVnLCBzY2VuZS5nZXRTbmFwc2hvdCgpLnBoYXNlKTtcbiAgICB9LFxuICAgIG9uTGF1bmNoOiAoKSA9PiB7XG4gICAgICB2b2lkIGF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgIHRyaWdnZXJMYXVuY2goKTtcbiAgICB9LFxuICAgIG9uUmV0cnk6ICgpID0+IHtcbiAgICAgIHZvaWQgYXVkaW8uaW5pdE9uR2VzdHVyZSgpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHJlc2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICB9LFxuICAgIG9uTmV4dE1pc3Npb246ICgpID0+IHtcbiAgICAgIHZvaWQgYXVkaW8uaW5pdE9uR2VzdHVyZSgpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAoY3VycmVudE1pc3Npb25JZHggKyAxKSAlIE1JU1NJT05TLmxlbmd0aDtcbiAgICAgIGxvYWRNaXNzaW9uQnlJZChNSVNTSU9OU1tuZXh0SWR4XS5pZCwgdHJ1ZSk7XG4gICAgfSxcbiAgICBvblNlbGVjdE1pc3Npb246IChpZDogbnVtYmVyKSA9PiB7XG4gICAgICB2b2lkIGF1ZGlvLmluaXRPbkdlc3R1cmUoKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBsb2FkTWlzc2lvbkJ5SWQoaWQsIHRydWUpO1xuICAgIH0sXG4gICAgb25CdXlVcGdyYWRlOiAoaWQ6IFNwZWN0cm9tZXRlclVwZ3JhZGVbJ2lkJ10pID0+IHtcbiAgICAgIHZvaWQgYXVkaW8uaW5pdE9uR2VzdHVyZSgpO1xuICAgICAgY29uc3QgdXAgPSBTUEVDVFJPTUVURVJfVVBHUkFERVMuZmluZCgodSkgPT4gdS5pZCA9PT0gaWQpO1xuICAgICAgaWYgKCF1cCB8fCBzYXZlLnVwZ3JhZGVzW2lkXSB8fCBzYXZlLnNjaWVuY2VEYXRhIDwgdXAuY29zdCkgcmV0dXJuO1xuICAgICAgc2F2ZS5zY2llbmNlRGF0YSAtPSB1cC5jb3N0O1xuICAgICAgc2F2ZS51cGdyYWRlc1tpZF0gPSB0cnVlO1xuICAgICAgYXVkaW8ucGxheSgnc2NhbicpO1xuICAgICAgcGVyc2lzdFNhdmUoKTtcbiAgICAgIHVpLnVwZGF0ZVNhdmVEaXNwbGF5cyhzYXZlLCBnZXRDdXJyZW50TWlzc2lvbigpLmlkKTtcbiAgICAgIHNjZW5lLnJlY29tcHV0ZVByZWRpY3Rpb24oKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgdm9pZCBhdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICBzYXZlLm11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgcGVyc2lzdFNhdmUoKTtcbiAgICAgIHVpLnVwZGF0ZVNhdmVEaXNwbGF5cyhzYXZlLCBnZXRDdXJyZW50TWlzc2lvbigpLmlkKTtcbiAgICB9LFxuICAgIG9uRGlhbG9ndWVEaXNtaXNzZWQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAvLyBTdGFydCBpbnRlcmFjdGl2ZSB0dXRvcmlhbCB3aXphcmQgYWZ0ZXIgTWlzc2lvbiAxIGludHJvIGRpYWxvZ3VlXG4gICAgICBpZiAoZ2V0Q3VycmVudE1pc3Npb24oKS5pZCA9PT0gMSAmJiB0dXRvcmlhbFN0ZXAgPT09IDAgJiYgIXNhdmUuY2xlYXJlZE1pc3Npb25zLmluY2x1ZGVzKDEpKSB7XG4gICAgICAgIHR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICAgIHVpLnVwZGF0ZVR1dG9yaWFsKHR1dG9yaWFsU3RlcCk7XG4gICAgICB9XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2V0UmVhZHkoZmFsc2UpO1xuXG4gIGNvbnN0IGxvYWRNaXNzaW9uQnlJZCA9IChpZDogbnVtYmVyLCBzaG93Q29uY2VwdElmTmV3OiBib29sZWFuKTogdm9pZCA9PiB7XG4gICAgaWYgKG91dGNvbWVUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KG91dGNvbWVUaW1lb3V0KTtcbiAgICAgIG91dGNvbWVUaW1lb3V0ID0gbnVsbDtcbiAgICB9XG4gICAgY29uc3QgaWR4ID0gTUlTU0lPTlMuZmluZEluZGV4KChtKSA9PiBtLmlkID09PSBpZCk7XG4gICAgY3VycmVudE1pc3Npb25JZHggPSBpZHggPj0gMCA/IGlkeCA6IDA7XG4gICAgY29uc3QgbSA9IGdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgdmVsb2NpdHlNcyA9IG0uZGVmYXVsdFZlbG9jaXR5O1xuICAgIGFuZ2xlRGVnID0gbS5kZWZhdWx0QW5nbGVEZWc7XG5cbiAgICB1aS5oaWRlQWxsTW9kYWxzKCk7XG4gICAgdWkuc2V0TWlzc2lvbkhlYWRlcihtLCBzYXZlKTtcbiAgICBzY2VuZS5sb2FkTWlzc2lvbihtLCB2ZWxvY2l0eU1zLCBhbmdsZURlZyk7XG4gICAgdWkuc3luY0NvbnRyb2xzKHZlbG9jaXR5TXMsIGFuZ2xlRGVnLCAnYWltaW5nJyk7XG5cbiAgICBpZiAobS5pZCAhPT0gMSkge1xuICAgICAgdHV0b3JpYWxTdGVwID0gMztcbiAgICAgIHVpLnVwZGF0ZVR1dG9yaWFsKDApO1xuICAgIH0gZWxzZSBpZiAoIXNhdmUuY2xlYXJlZE1pc3Npb25zLmluY2x1ZGVzKDEpKSB7XG4gICAgICB0dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdWkudXBkYXRlVHV0b3JpYWwoMCk7XG4gICAgfVxuXG4gICAgaWYgKHNob3dDb25jZXB0SWZOZXcgJiYgIXNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKG0uY29uY2VwdElkKSkge1xuICAgICAgc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChtLmNvbmNlcHRJZCk7XG4gICAgICBwZXJzaXN0U2F2ZSgpO1xuICAgICAgdWkuc2hvd0NvbmNlcHREaWFsb2d1ZShtLmNvbmNlcHRJZCk7XG4gICAgfSBlbHNlIGlmIChtLmlkID09PSAxICYmICFzYXZlLmNsZWFyZWRNaXNzaW9ucy5pbmNsdWRlcygxKSkge1xuICAgICAgdHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIHVpLnVwZGF0ZVR1dG9yaWFsKHR1dG9yaWFsU3RlcCk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHJlc2V0Q3VycmVudE1pc3Npb24gPSAoKTogdm9pZCA9PiB7XG4gICAgaWYgKG91dGNvbWVUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KG91dGNvbWVUaW1lb3V0KTtcbiAgICAgIG91dGNvbWVUaW1lb3V0ID0gbnVsbDtcbiAgICB9XG4gICAgdWkuaGlkZU91dGNvbWUoKTtcbiAgICBzY2VuZS5yZXNldE1pc3Npb25SdW4oKTtcbiAgICB1aS5zeW5jQ29udHJvbHModmVsb2NpdHlNcywgYW5nbGVEZWcsICdhaW1pbmcnKTtcbiAgfTtcblxuICBjb25zdCB0cmlnZ2VyTGF1bmNoID0gKCk6IHZvaWQgPT4ge1xuICAgIGlmICh1aS5pc0FueU1vZGFsT3BlbigpKSByZXR1cm47XG4gICAgaWYgKCFzY2VuZS5sYXVuY2goKSkgcmV0dXJuO1xuICAgIGF1ZGlvLnBsYXkoJ2xhdW5jaCcpO1xuICAgIGlmICh0dXRvcmlhbFN0ZXAgPT09IDEgfHwgdHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0dXRvcmlhbFN0ZXAgPSAzO1xuICAgICAgdWkudXBkYXRlVHV0b3JpYWwoMCk7XG4gICAgfVxuICAgIHVpLnN5bmNDb250cm9scyh2ZWxvY2l0eU1zLCBhbmdsZURlZywgJ2ZseWluZycpO1xuICB9O1xuXG4gIHNjZW5lLmNvbmZpZ3VyZShcbiAgICB7XG4gICAgICBvblNjZW5lUmVhZHk6ICgpID0+IHtcbiAgICAgICAgc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICAgIHVpLnNldFJlYWR5KHRydWUpO1xuICAgICAgICB1aS5zaG93VGl0bGUoKTtcbiAgICAgIH0sXG4gICAgICBvbkZpcnN0UG9pbnRlckdlc3R1cmU6ICgpID0+IHtcbiAgICAgICAgdm9pZCBhdWRpby5pbml0T25HZXN0dXJlKCk7XG4gICAgICB9LFxuICAgICAgb25EcmFnQW5nbGU6IChkZWc6IG51bWJlcikgPT4ge1xuICAgICAgICBhbmdsZURlZyA9IGRlZztcbiAgICAgICAgc2NlbmUuc2V0TGF1bmNoUGFyYW1zKHZlbG9jaXR5TXMsIGFuZ2xlRGVnKTtcbiAgICAgICAgdWkuc3luY0NvbnRyb2xzKHZlbG9jaXR5TXMsIGFuZ2xlRGVnLCBzY2VuZS5nZXRTbmFwc2hvdCgpLnBoYXNlKTtcbiAgICAgIH0sXG4gICAgICBvblRlbGVtZXRyeVRpY2s6IChwaGFzZSwgbGl2ZVNwZWVkTXMsIGluRHVzdCwgcHJlZGljdGlvbikgPT4ge1xuICAgICAgICB1aS51cGRhdGVUZWxlbWV0cnkoXG4gICAgICAgICAgcGhhc2UsXG4gICAgICAgICAgbGl2ZVNwZWVkTXMsXG4gICAgICAgICAgaW5EdXN0LFxuICAgICAgICAgIHByZWRpY3Rpb24sXG4gICAgICAgICAgc2F2ZS51cGdyYWRlcy50cmFqZWN0b3J5XG4gICAgICAgICk7XG4gICAgICB9LFxuICAgICAgb25PdXRjb21lOiAoa2luZDogT3V0Y29tZUtpbmQsIGltcGFjdFNwZWVkTXM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBtID0gZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICAgICAgbGV0IGVhcm5lZCA9IDA7XG5cbiAgICAgICAgaWYgKGtpbmQgPT09ICdtZXJnZWQnKSB7XG4gICAgICAgICAgYXVkaW8ucGxheSgnbWVyZ2UnKTtcbiAgICAgICAgICBjb25zdCBmaXJzdENsZWFyID0gIXNhdmUuY2xlYXJlZE1pc3Npb25zLmluY2x1ZGVzKG0uaWQpO1xuICAgICAgICAgIGNvbnN0IGlkZWFsQm9udXMgPVxuICAgICAgICAgICAgaW1wYWN0U3BlZWRNcyA+PSBJREVBTF9NSU5fU1BFRURfTVMgJiYgaW1wYWN0U3BlZWRNcyA8PSBJREVBTF9NQVhfU1BFRURfTVMgPyAxNSA6IDA7XG4gICAgICAgICAgZWFybmVkID0gZmlyc3RDbGVhciA/IG0uc2NpZW5jZVJld2FyZCArIGlkZWFsQm9udXMgOiBNYXRoLnJvdW5kKChtLnNjaWVuY2VSZXdhcmQgKyBpZGVhbEJvbnVzKSAqIDAuMzUpO1xuICAgICAgICAgIHNhdmUuc2NpZW5jZURhdGEgKz0gZWFybmVkO1xuICAgICAgICAgIGlmIChmaXJzdENsZWFyKSB7XG4gICAgICAgICAgICBzYXZlLmNsZWFyZWRNaXNzaW9ucy5wdXNoKG0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAobS5pZCArIDEgPiBzYXZlLnVubG9ja2VkTWlzc2lvbiAmJiBtLmlkIDwgTUlTU0lPTlMubGVuZ3RoKSB7XG4gICAgICAgICAgICBzYXZlLnVubG9ja2VkTWlzc2lvbiA9IG0uaWQgKyAxO1xuICAgICAgICAgIH1cbiAgICAgICAgICBwZXJzaXN0U2F2ZSgpO1xuICAgICAgICAgIHVpLnVwZGF0ZVNhdmVEaXNwbGF5cyhzYXZlLCBtLmlkKTtcbiAgICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcbiAgICAgICAgfSBlbHNlIGlmIChraW5kID09PSAnc2hhdHRlcmVkJykge1xuICAgICAgICAgIGF1ZGlvLnBsYXkoJ3NoYXR0ZXInKTtcbiAgICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyNSwgMzAsIDI1XSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYXVkaW8ucGxheSgnb3JiaXQnKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGRlbGF5TXMgPSBraW5kID09PSAnbWVyZ2VkJyA/IDg1MCA6IDk1MDtcbiAgICAgICAgb3V0Y29tZVRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgb3V0Y29tZVRpbWVvdXQgPSBudWxsO1xuICAgICAgICAgIHVpLnNob3dPdXRjb21lKFxuICAgICAgICAgICAga2luZCxcbiAgICAgICAgICAgIGltcGFjdFNwZWVkTXMsXG4gICAgICAgICAgICBlYXJuZWQsXG4gICAgICAgICAgICBtLFxuICAgICAgICAgICAgbS5pZCA9PT0gTUlTU0lPTlMubGVuZ3RoXG4gICAgICAgICAgKTtcbiAgICAgICAgfSwgZGVsYXlNcyk7XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2F2ZVxuICApO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0Jyk/LmNsaWNrKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICBzYXZlLm11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgcGVyc2lzdFNhdmUoKTtcbiAgICAgIHVpLnVwZGF0ZVNhdmVEaXNwbGF5cyhzYXZlLCBnZXRDdXJyZW50TWlzc2lvbigpLmlkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5jb2RlID09PSAnS2V5UicpIHtcbiAgICAgIHJlc2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgaWYgKHVpLmlzQW55TW9kYWxPcGVuKCkpIHtcbiAgICAgICAgY29uc3QgZE9rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaWFsb2d1ZS1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICAgICAgaWYgKCFkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhbG9ndWUtbW9kYWwnKT8uY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBkT2s/LmNsaWNrKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdHJpZ2dlckxhdW5jaCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzY2VuZS5nZXRTbmFwc2hvdCgpLnBoYXNlICE9PSAnYWltaW5nJyB8fCB1aS5pc0FueU1vZGFsT3BlbigpKSByZXR1cm47XG5cbiAgICBpZiAoZS5jb2RlID09PSAnQXJyb3dSaWdodCcgfHwgZS5jb2RlID09PSAnS2V5RCcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHZlbG9jaXR5TXMgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKHZlbG9jaXR5TXMgKyAwLjEsIDAuMiwgNS4wKSAqIDEwKSAvIDEwO1xuICAgICAgc2NlbmUuc2V0TGF1bmNoUGFyYW1zKHZlbG9jaXR5TXMsIGFuZ2xlRGVnKTtcbiAgICAgIHVpLnN5bmNDb250cm9scyh2ZWxvY2l0eU1zLCBhbmdsZURlZywgJ2FpbWluZycpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dMZWZ0JyB8fCBlLmNvZGUgPT09ICdLZXlBJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdmVsb2NpdHlNcyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAodmVsb2NpdHlNcyAtIDAuMSwgMC4yLCA1LjApICogMTApIC8gMTA7XG4gICAgICBzY2VuZS5zZXRMYXVuY2hQYXJhbXModmVsb2NpdHlNcywgYW5nbGVEZWcpO1xuICAgICAgdWkuc3luY0NvbnRyb2xzKHZlbG9jaXR5TXMsIGFuZ2xlRGVnLCAnYWltaW5nJyk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1VwJyB8fCBlLmNvZGUgPT09ICdLZXlXJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYW5nbGVEZWcgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKGFuZ2xlRGVnICsgMiwgLTQ1LCA0NSkpO1xuICAgICAgc2NlbmUuc2V0TGF1bmNoUGFyYW1zKHZlbG9jaXR5TXMsIGFuZ2xlRGVnKTtcbiAgICAgIHVpLnN5bmNDb250cm9scyh2ZWxvY2l0eU1zLCBhbmdsZURlZywgJ2FpbWluZycpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dEb3duJyB8fCBlLmNvZGUgPT09ICdLZXlTJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYW5nbGVEZWcgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKGFuZ2xlRGVnIC0gMiwgLTQ1LCA0NSkpO1xuICAgICAgc2NlbmUuc2V0TGF1bmNoUGFyYW1zKHZlbG9jaXR5TXMsIGFuZ2xlRGVnKTtcbiAgICAgIHVpLnN5bmNDb250cm9scyh2ZWxvY2l0eU1zLCBhbmdsZURlZywgJ2FpbWluZycpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gQm9vdCBQaGFzZXIgNCB3aXRoIHJlc3BvbnNpdmUgU2NhbGUuUkVTSVpFIGFuZCB0cmlsaW5lYXIgbWlwbWFwcGluZ1xuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTA1MDgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSBzY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuLFxuICAgICAgICBzY29yZTogc2F2ZS5zY2llbmNlRGF0YSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIG1pc3Npb25JZDogZ2V0Q3VycmVudE1pc3Npb24oKS5pZCxcbiAgICAgICAgcGhhc2U6IHNuYXAucGhhc2UsXG4gICAgICAgIHZlbG9jaXR5TXMsXG4gICAgICAgIGFuZ2xlRGVnLFxuICAgICAgICBwcmVkaWN0ZWRJbXBhY3RNczogc25hcC5wcmVkaWN0ZWRJbXBhY3RNcyxcbiAgICAgICAgcHJlZGljdGVkT3V0Y29tZTogc25hcC5wcmVkaWN0ZWRPdXRjb21lLFxuICAgICAgICB0dXRvcmlhbFN0ZXAsXG4gICAgICAgIHBsYXllcjogc25hcC5wbGF5ZXIsXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgc2NlbmUuYWR2YW5jZVNpbXVsYXRpb24oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBsYXVuY2goKSB7XG4gICAgICB0cmlnZ2VyTGF1bmNoKCk7XG4gICAgfSxcbiAgICByZXRyeSgpIHtcbiAgICAgIHJlc2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICB9LFxuICAgIHNldFZlbG9jaXR5KHY6IG51bWJlcikge1xuICAgICAgdmVsb2NpdHlNcyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAodiwgMC4yLCA1LjApICogMTApIC8gMTA7XG4gICAgICBzY2VuZS5zZXRMYXVuY2hQYXJhbXModmVsb2NpdHlNcywgYW5nbGVEZWcpO1xuICAgICAgdWkuc3luY0NvbnRyb2xzKHZlbG9jaXR5TXMsIGFuZ2xlRGVnLCBzY2VuZS5nZXRTbmFwc2hvdCgpLnBoYXNlKTtcbiAgICB9LFxuICAgIHNldEFuZ2xlKGRlZzogbnVtYmVyKSB7XG4gICAgICBhbmdsZURlZyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAoZGVnLCAtNDUsIDQ1KSk7XG4gICAgICBzY2VuZS5zZXRMYXVuY2hQYXJhbXModmVsb2NpdHlNcywgYW5nbGVEZWcpO1xuICAgICAgdWkuc3luY0NvbnRyb2xzKHZlbG9jaXR5TXMsIGFuZ2xlRGVnLCBzY2VuZS5nZXRTbmFwc2hvdCgpLnBoYXNlKTtcbiAgICB9LFxuICAgIGxvYWRNaXNzaW9uKGlkOiBudW1iZXIpIHtcbiAgICAgIGxvYWRNaXNzaW9uQnlJZChpZCwgZmFsc2UpO1xuICAgIH0sXG4gICAgZGlzbWlzc0RpYWxvZ3VlKCkge1xuICAgICAgdWkuaGlkZURpYWxvZ3VlKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdsYXVuY2gnXG4gIHwgJ21lcmdlJ1xuICB8ICdzaGF0dGVyJ1xuICB8ICdvcmJpdCdcbiAgfCAnc2Nhbic7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZWQ6IGluaXRpYWxNdXRlZCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAna3VpcGVyX3Nub3dtYW5fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXRPbkdlc3R1cmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLnVubG9jaygpO1xuICAgICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9rdWlwZXJfYW1iaWVudC5tcDMnLFxuICAgICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICAgICAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3RocnVzdGVyX2xhdW5jaC53YXYnLFxuICAgICAgICAgIG1lcmdlOiAnYXNzZXRzL2F1ZGlvL21lcmdlX2NoaW1lLndhdicsXG4gICAgICAgICAgc2hhdHRlcjogJ2Fzc2V0cy9hdWRpby9zaGF0dGVyX2NyYWNrLndhdicsXG4gICAgICAgICAgb3JiaXQ6ICdhc3NldHMvYXVkaW8vb3JiaXRfd2hvb3NoLndhdicsXG4gICAgICAgICAgc2NhbjogJ2Fzc2V0cy9hdWRpby9zcGVjdHJvbWV0ZXJfcGluZy53YXYnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gZXJyb3JzIGluIHJlc3RyaWN0ZWQgaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCB7XG4gICAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNyxcbiAgICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLjAsXG4gICAgICAgIGppdHRlcjogMC4wNCxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsXG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5zZXRNdXRlZChtdXRlZCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdERpYWxvZ3VlLCBNaXNzaW9uQ29uZmlnLCBTYXZlRGF0YSwgU3BlY3Ryb21ldGVyVXBncmFkZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0FGRV9JTVBBQ1RfU1BFRURfTVMgPSAzLjA7XG5leHBvcnQgY29uc3QgSURFQUxfTUlOX1NQRUVEX01TID0gMS40O1xuZXhwb3J0IGNvbnN0IElERUFMX01BWF9TUEVFRF9NUyA9IDIuNjtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHNjaWVuY2VEYXRhOiAwLFxuICB1bmxvY2tlZE1pc3Npb246IDEsXG4gIGNsZWFyZWRNaXNzaW9uczogW10sXG4gIHVwZ3JhZGVzOiB7XG4gICAgdHJhamVjdG9yeTogZmFsc2UsXG4gICAgY29tcG9zaXRpb246IGZhbHNlLFxuICAgIHZlY3RvcnM6IGZhbHNlLFxuICB9LFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5leHBvcnQgY29uc3QgU1BFQ1RST01FVEVSX1VQR1JBREVTOiBTcGVjdHJvbWV0ZXJVcGdyYWRlW10gPSBbXG4gIHtcbiAgICBpZDogJ3RyYWplY3RvcnknLFxuICAgIG5hbWU6ICdMb25nLVJhbmdlIFRyYWplY3RvcnkgUHJlZGljdG9yJyxcbiAgICBjb3N0OiA1MCxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdFeHRlbmRzIHRoZSBkb3R0ZWQgZmxpZ2h0IHBhdGggYWxsIHRoZSB3YXkgdG8gY29udGFjdCBhbmQgcmV2ZWFscyBleGFjdCBwcmVkaWN0ZWQgaW1wYWN0IHNwZWVkIGluIG0vcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb21wb3NpdGlvbicsXG4gICAgbmFtZTogJ0luZnJhcmVkIENvbXBvc2l0aW9uIFNjYW5uZXInLFxuICAgIGNvc3Q6IDEwMCxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBbmFseXplcyBpY3kgc3VyZmFjZSBjaGVtaXN0cnkgKHdhdGVyIGljZSwgbWV0aGFub2wgaWNlLCBhbmQgY3JpbXNvbiB0aG9saW5zKSBwbHVzIGR1c3QtY2xvdWQgZHJhZyByYXRpbmdzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZlY3RvcnMnLFxuICAgIG5hbWU6ICdHcmF2aXR5ICYgV2luZCBGaWVsZCBNYXBwZXInLFxuICAgIGNvc3Q6IDE1MCxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdEaXNwbGF5cyBncmF2aXRhdGlvbmFsIHB1bGwgY29udG91cnMgYXJvdW5kIHRoZSB0YXJnZXQgbG9iZSBhbmQgc29sYXIgd2luZCBkcmlmdCB2ZWN0b3IgYXJyb3dzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHREaWFsb2d1ZT4gPSB7XG4gIGNvbnRhY3RfYmluYXJ5OiB7XG4gICAgaWQ6ICdjb250YWN0X2JpbmFyeScsXG4gICAga2lja2VyOiAnUEVCQkxFLTEgUFJPQkUgQUkgXHUyMDIyIE1JU1NJT04gQlJJRUZJTkcnLFxuICAgIHRpdGxlOiAnV2VsY29tZSB0byB0aGUgT3V0ZXIgS3VpcGVyIEJlbHQhJyxcbiAgICBib2R5OlxuICAgICAgJ1NpeCBiaWxsaW9uIGtpbG9tZXRlcnMgZnJvbSB0aGUgU3VuLCBpY3kgY3JpbXNvbiB3b3JsZHMgZm9ybWVkIDQuNSBiaWxsaW9uIHllYXJzIGFnby4gSW5zdGVhZCBvZiBzbWFzaGluZyB2aW9sZW50bHkgbGlrZSBhc3Rlcm9pZHMsIHR3byBnZW50bGUgaWN5IGxvYmVzIHNwaXJhbGVkIHRvZ2V0aGVyIGF0IHdhbGtpbmcgc3BlZWQgKHVuZGVyIDMgbWV0ZXJzIHBlciBzZWNvbmQpIHRvIGJ1aWxkIGEgcHJpc3RpbmUgc3BhY2Ugc25vd21hbiEnLFxuICAgIGdsb3NzYXJ5VGVybTogJ0NvbnRhY3QgQmluYXJ5JyxcbiAgICBnbG9zc2FyeURlZjpcbiAgICAgICdUd28gc2VwYXJhdGUgaWN5IG9iamVjdHMgdGhhdCB0b3VjaGVkIHNvIGdlbnRseSB0aGVpciB3ZWFrIGdyYXZpdHkgc3R1Y2sgdGhlbSB0b2dldGhlciBpbnRhY3RcdTIwMTR3aXRob3V0IG1lbHRpbmcgb3Igc2hhdHRlcmluZyBlaXRoZXIgbG9iZS4nLFxuICB9LFxuICBvcmJpdGFsX2RhbmNlOiB7XG4gICAgaWQ6ICdvcmJpdGFsX2RhbmNlJyxcbiAgICBraWNrZXI6ICdQRUJCTEUtMSBQUk9CRSBBSSBcdTIwMjIgR1JBVklUWSAmIEFOR0xFJyxcbiAgICB0aXRsZTogJ1N0ZWVyaW5nIEFyb3VuZCBHcmF2aXR5JyxcbiAgICBib2R5OlxuICAgICAgJ05vdGljZSB0aGUgdHdvIGxvYmVzIGFyZSBubyBsb25nZXIgbGluZWQgdXAgc3RyYWlnaHQhIFRoZSBsYXJnZXIgbG9iZSBwdWxscyBnZW50bHkgb24gdGhlIHNtYWxsZXIgb25lIHdpdGggaXRzIGdyYXZpdHkuIEFpbSBzbGlnaHRseSBvZmYtY2VudGVyIHNvIGdyYXZpdHkgY3VydmVzIHRoZSBwYXRoIGludG8gYSBzb2Z0IHRvdWNoXHUyMDE0dG9vIHdpZGUsIGFuZCB0aGV5IGVudGVyIGEgc2xvdyBvcmJpdGFsIGRhbmNlIGluc3RlYWQgb2YgbWVyZ2luZy4nLFxuICAgIGdsb3NzYXJ5VGVybTogJ09yYml0YWwgRGFuY2UgKEFuZ3VsYXIgTW9tZW50dW0pJyxcbiAgICBnbG9zc2FyeURlZjpcbiAgICAgICdXaGVuIGFuIGFwcHJvYWNoaW5nIHBlYmJsZSBoYXMgdG9vIG11Y2ggc2lkZXdheXMgc3BlZWQsIGdyYXZpdHkgYmVuZHMgaXQgaW50byBhIGxvb3Bpbmcgb3JiaXQgaW5zdGVhZCBvZiBsZXR0aW5nIGl0IHRvdWNoIGRvd24uJyxcbiAgfSxcbiAgc29sYXJfd2luZDoge1xuICAgIGlkOiAnc29sYXJfd2luZCcsXG4gICAga2lja2VyOiAnUEVCQkxFLTEgUFJPQkUgQUkgXHUyMDIyIFNUQUdFIDIgU1lTVEVNJyxcbiAgICB0aXRsZTogJ1NvbGFyIFdpbmQgRHJpZnQgRGV0ZWN0ZWQhJyxcbiAgICBib2R5OlxuICAgICAgJ0V2ZW4gb3V0IGhlcmUgaW4gdGhlIGNvbGQgS3VpcGVyIEJlbHQsIGEgZmFpbnQgc3RyZWFtIG9mIGNoYXJnZWQgcGFydGljbGVzIGZyb20gdGhlIFN1blx1MjAxNGNhbGxlZCB0aGUgc29sYXIgd2luZFx1MjAxNGdlbnRseSBudWRnZXMgdGlueSBkdXN0IGFuZCBpY3kgcGViYmxlcyBzaWRld2F5cy4gQWltIHNsaWdodGx5IHVwd2luZCBzbyB0aGUgZHJpZnQgY2FycmllcyB5b3VyIGxvYmUgcmlnaHQgaW50byB0aGUgZ3JlZW4gbWVyZ2Ugem9uZSEnLFxuICAgIGdsb3NzYXJ5VGVybTogJ1NvbGFyIFdpbmQnLFxuICAgIGdsb3NzYXJ5RGVmOlxuICAgICAgJ0EgY29udGludW91cyBnZW50bGUgYnJlZXplIG9mIHRpbnkgY2hhcmdlZCBwYXJ0aWNsZXMgYmxvd2luZyBvdXR3YXJkIGZyb20gdGhlIFN1biBhY3Jvc3MgdGhlIGVudGlyZSBTb2xhciBTeXN0ZW0uJyxcbiAgfSxcbiAgZHVzdF9kcmFnOiB7XG4gICAgaWQ6ICdkdXN0X2RyYWcnLFxuICAgIGtpY2tlcjogJ1BFQkJMRS0xIFBST0JFIEFJIFx1MjAyMiBTVEFHRSAzIFNZU1RFTScsXG4gICAgdGl0bGU6ICdQcm90b3BsYW5ldGFyeSBEdXN0IENsb3VkIERlbnNpdHkhJyxcbiAgICBib2R5OlxuICAgICAgJ0RlbnNlIHBhdGNoZXMgb2YgYW5jaWVudCBnYXMgYW5kIGNyaW1zb24gZHVzdCBmbG9hdCBiZXR3ZWVuIHRoZSBsb2Jlcy4gTW92aW5nIHRocm91Z2ggYSBkdXN0IGNsb3VkIGFjdHMgbGlrZSB3YWxraW5nIHRocm91Z2ggZGVlcCBzbm93XHUyMDE0aXQgY3JlYXRlcyBkcmFnIHRoYXQgc2xvd3MgeW91ciBsb2JlIGRvd24gYW5kIG11ZmZsZXMgaXRzIGFwcHJvYWNoLiBMYXVuY2ggYSBiaXQgZmFzdGVyIHNvIHlvdSBleGl0IHRoZSBjbG91ZCBhdCBnZW50bGUgd2Fsa2luZyBzcGVlZCEnLFxuICAgIGdsb3NzYXJ5VGVybTogJ05lYnVsYXIgRHJhZycsXG4gICAgZ2xvc3NhcnlEZWY6XG4gICAgICAnRnJpY3Rpb24gZnJvbSBzdXJyb3VuZGluZyBnYXMgYW5kIGR1c3QgaW4gYSB5b3VuZyBzb2xhciBzeXN0ZW0gdGhhdCBnZW50bHkgc2xvd3Mgb3JiaXRpbmcgcGViYmxlcyBzbyB0aGV5IGNhbiBzcGlyYWwgdG9nZXRoZXIuJyxcbiAgfSxcbiAgc3BlY3Ryb21ldGVyX2ludHJvOiB7XG4gICAgaWQ6ICdzcGVjdHJvbWV0ZXJfaW50cm8nLFxuICAgIGtpY2tlcjogJ1BFQkJMRS0xIFBST0JFIEFJIFx1MjAyMiBTQ0lFTkNFIElOU1RSVU1FTlQnLFxuICAgIHRpdGxlOiAnU3BlY3Ryb21ldGVyIFJlYWR5IGZvciBDYWxpYnJhdGlvbicsXG4gICAgYm9keTpcbiAgICAgICdSZWFsIHNwYWNlY3JhZnQgY2Fycnkgc3BlY3Ryb21ldGVycyB0byByZWFkIHN1bmxpZ2h0IGJvdW5jaW5nIG9mZiBkaXN0YW50IGljeSB3b3JsZHMuIFRoYXQgaXMgaG93IHNjaWVudGlzdHMgZGlzY292ZXJlZCB3aHkgS3VpcGVyIHNub3dtZW4gYXJlIGRlZXAgY3JpbXNvbiByZWQ6IGFuY2llbnQgb3JnYW5pYyBtb2xlY3VsZXMgY2FsbGVkIHRob2xpbnMgY29hdCB0aGVpciBmcm96ZW4gc3VyZmFjZXMhJyxcbiAgICBnbG9zc2FyeVRlcm06ICdTcGVjdHJvbWV0ZXInLFxuICAgIGdsb3NzYXJ5RGVmOlxuICAgICAgJ0Egc2NpZW5jZSBjYW1lcmEgdGhhdCBzcGxpdHMgcmVmbGVjdGVkIGxpZ2h0IGludG8gY29sb3JzIHRvIG1lYXN1cmUgd2hhdCBhbiBvYmplY3QgaXMgbWFkZSBvZlx1MjAxNHdpdGhvdXQgZXZlciBsYW5kaW5nIG9uIGl0LicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHN0YWdlOiAxLFxuICAgIHN0YWdlTGFiZWw6ICdTVEFHRSAxIFx1MjAyMiBDQUxNIERJU0snLFxuICAgIHRpdGxlOiAnV2Fsa2luZy1TcGVlZCBDb2xsYXBzZScsXG4gICAgb2JqZWN0aXZlOiAnVHVuZSB2ZWxvY2l0eSBiZWxvdyAzLjAgbS9zIHNvIHRoZSB0d28gaWN5IGxvYmVzIGdlbnRseSBraXNzIGFuZCBtZXJnZS4nLFxuICAgIGNvbmNlcHRJZDogJ2NvbnRhY3RfYmluYXJ5JyxcbiAgICBzbWFsbFN0YXJ0OiB7IHg6IC0yNTUsIHk6IDAgfSxcbiAgICB0YXJnZXRQb3M6IHsgeDogMTg1LCB5OiAwIH0sXG4gICAgc21hbGxSYWRpdXM6IDM0LFxuICAgIHRhcmdldFJhZGl1czogNTIsXG4gICAgZ3Jhdml0eVN0cmVuZ3RoOiAzNDAwMCxcbiAgICBzb2xhcldpbmQ6IHsgeDogMCwgeTogMCB9LFxuICAgIGR1c3RDbG91ZHM6IFtdLFxuICAgIGRlZmF1bHRWZWxvY2l0eTogMy44LCAvLyBTdGFydHMgaW50ZW50aW9uYWxseSBpbiBSRUQgem9uZSBzbyB0dXRvcmlhbCB3YWxrcyBwbGF5ZXIgaW50byBHUkVFTiFcbiAgICBkZWZhdWx0QW5nbGVEZWc6IDAsXG4gICAgY29tcG9zaXRpb246IHsgd2F0ZXJJY2VQY3Q6IDU4LCBtZXRoYW5vbEljZVBjdDogMjQsIHRob2xpbnNQY3Q6IDE4IH0sXG4gICAgc2NpZW5jZVJld2FyZDogNTAsXG4gICAgc2NpZW5jZUZhY3Q6XG4gICAgICAnQXQgfjIgbS9zIChicmlzayB3YWxraW5nIHNwZWVkKSwgdHdvIGljeSBLdWlwZXIgcGViYmxlcyBjYW4gdG91Y2ggZ2VudGx5IGFuZCBmdXNlIGludG8gYW4gaW50YWN0IHNub3dtYW4gd2l0aG91dCBldmVuIGZvcm1pbmcgYSBjcmF0ZXIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHN0YWdlOiAxLFxuICAgIHN0YWdlTGFiZWw6ICdTVEFHRSAxIFx1MjAyMiBDQUxNIERJU0snLFxuICAgIHRpdGxlOiAnQ3VydmVkIEdyYXZpdHkgQXBwcm9hY2gnLFxuICAgIG9iamVjdGl2ZTogJ0FkanVzdCBsYXVuY2ggYW5nbGUgYW5kIGdlbnRsZSBzcGVlZCB0byBhdm9pZCBhbiBvcmJpdGFsIGRhbmNlLicsXG4gICAgY29uY2VwdElkOiAnb3JiaXRhbF9kYW5jZScsXG4gICAgc21hbGxTdGFydDogeyB4OiAtMjY1LCB5OiA5MCB9LFxuICAgIHRhcmdldFBvczogeyB4OiAxODUsIHk6IC0zNSB9LFxuICAgIHNtYWxsUmFkaXVzOiAzNCxcbiAgICB0YXJnZXRSYWRpdXM6IDU0LFxuICAgIGdyYXZpdHlTdHJlbmd0aDogNDIwMDAsXG4gICAgc29sYXJXaW5kOiB7IHg6IDAsIHk6IDAgfSxcbiAgICBkdXN0Q2xvdWRzOiBbXSxcbiAgICBkZWZhdWx0VmVsb2NpdHk6IDIuMixcbiAgICBkZWZhdWx0QW5nbGVEZWc6IDgsXG4gICAgY29tcG9zaXRpb246IHsgd2F0ZXJJY2VQY3Q6IDYxLCBtZXRoYW5vbEljZVBjdDogMjEsIHRob2xpbnNQY3Q6IDE4IH0sXG4gICAgc2NpZW5jZVJld2FyZDogNjAsXG4gICAgc2NpZW5jZUZhY3Q6XG4gICAgICAnQm90aCBsb2JlcyBvZiBhIGNvbGQtY2xhc3NpY2FsIEt1aXBlciBjb250YWN0IGJpbmFyeSBhcmUgdGhlIGV4YWN0IHNhbWUgY3JpbXNvbiBjb2xvclx1MjAxNHByb29mIHRoZXkgZ3JldyBzaWRlLWJ5LXNpZGUgaW4gdGhlIHNhbWUgcGViYmxlIGNsb3VkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBzdGFnZTogMixcbiAgICBzdGFnZUxhYmVsOiAnU1RBR0UgMiBcdTIwMjIgU09MQVIgV0lORCcsXG4gICAgdGl0bGU6ICdVcHdpbmQgQ29tcGVuc2F0aW9uJyxcbiAgICBvYmplY3RpdmU6ICdDb21wZW5zYXRlIGZvciBkb3dud2FyZCBzb2xhciB3aW5kIGRyaWZ0IHdoaWxlIGtlZXBpbmcgaW1wYWN0IDwgMy4wIG0vcy4nLFxuICAgIGNvbmNlcHRJZDogJ3NvbGFyX3dpbmQnLFxuICAgIHNtYWxsU3RhcnQ6IHsgeDogLTI2NSwgeTogLTI1IH0sXG4gICAgdGFyZ2V0UG9zOiB7IHg6IDE5NSwgeTogMTUgfSxcbiAgICBzbWFsbFJhZGl1czogMzQsXG4gICAgdGFyZ2V0UmFkaXVzOiA1MixcbiAgICBncmF2aXR5U3RyZW5ndGg6IDM2MDAwLFxuICAgIHNvbGFyV2luZDogeyB4OiAwLCB5OiAwLjI0IH0sIC8vIHBvc2l0aXZlIFkgPSBkb3dud2FyZCBkcmlmdCBvbiBzY3JlZW5cbiAgICBkdXN0Q2xvdWRzOiBbXSxcbiAgICBkZWZhdWx0VmVsb2NpdHk6IDIuMCxcbiAgICBkZWZhdWx0QW5nbGVEZWc6IDQsXG4gICAgY29tcG9zaXRpb246IHsgd2F0ZXJJY2VQY3Q6IDU0LCBtZXRoYW5vbEljZVBjdDogMjcsIHRob2xpbnNQY3Q6IDE5IH0sXG4gICAgc2NpZW5jZVJld2FyZDogNzAsXG4gICAgc2NpZW5jZUZhY3Q6XG4gICAgICAnUmFkaWF0aW9uIGFuZCBzb2xhciB3aW5kIHB1c2ggdGlueSBkdXN0IGdyYWlucyBvdXR3YXJkLCBzY3VscHRpbmcgdGhlIG91dGVyIHByb3RvcGxhbmV0YXJ5IGRpc2sgb3ZlciBtaWxsaW9ucyBvZiB5ZWFycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgc3RhZ2U6IDIsXG4gICAgc3RhZ2VMYWJlbDogJ1NUQUdFIDIgXHUyMDIyIFNPTEFSIFdJTkQnLFxuICAgIHRpdGxlOiAnQ3Jvc3N3aW5kIE9yYml0YWwgQ2FwdHVyZScsXG4gICAgb2JqZWN0aXZlOiAnVGhyZWFkIGFuIHVwd2FyZCBzb2xhciBjcm9zc3dpbmQgaW50byBhIGdlbnRsZSB3YWxraW5nLXNwZWVkIG1lcmdlLicsXG4gICAgY29uY2VwdElkOiAnc3BlY3Ryb21ldGVyX2ludHJvJyxcbiAgICBzbWFsbFN0YXJ0OiB7IHg6IC0yNzAsIHk6IDgwIH0sXG4gICAgdGFyZ2V0UG9zOiB7IHg6IDE5MCwgeTogLTI1IH0sXG4gICAgc21hbGxSYWRpdXM6IDMzLFxuICAgIHRhcmdldFJhZGl1czogNTAsXG4gICAgZ3Jhdml0eVN0cmVuZ3RoOiA0MDAwMCxcbiAgICBzb2xhcldpbmQ6IHsgeDogLTAuMDYsIHk6IC0wLjI2IH0sIC8vIHVwd2FyZCArIHNsaWdodCBoZWFkd2luZFxuICAgIGR1c3RDbG91ZHM6IFtdLFxuICAgIGRlZmF1bHRWZWxvY2l0eTogMi4zLFxuICAgIGRlZmF1bHRBbmdsZURlZzogLTEwLFxuICAgIGNvbXBvc2l0aW9uOiB7IHdhdGVySWNlUGN0OiA1MiwgbWV0aGFub2xJY2VQY3Q6IDI4LCB0aG9saW5zUGN0OiAyMCB9LFxuICAgIHNjaWVuY2VSZXdhcmQ6IDgwLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ1N1bmxpZ2h0IHJlYWN0cyB3aXRoIGZyb3plbiBtZXRoYW5lIGFuZCBtZXRoYW5vbCBvbiBLdWlwZXIgd29ybGRzIHRvIGNyZWF0ZSB0aG9saW5zXHUyMDE0Y29tcGxleCByZWRkaXNoIG9yZ2FuaWMgbW9sZWN1bGVzIHRoYXQgcGFpbnQgdGhlbSBkZWVwIGNyaW1zb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHN0YWdlOiAzLFxuICAgIHN0YWdlTGFiZWw6ICdTVEFHRSAzIFx1MjAyMiBEVVNUIENMT1VEUycsXG4gICAgdGl0bGU6ICdNdWZmbGVkIFRocm91Z2ggdGhlIE1pc3QnLFxuICAgIG9iamVjdGl2ZTogJ1VzZSBleHRyYSBsYXVuY2ggc3BlZWQgdG8gcHVzaCB0aHJvdWdoIGRlbnNlIGR1c3QgZHJhZyBhbmQgYXJyaXZlIDwgMy4wIG0vcy4nLFxuICAgIGNvbmNlcHRJZDogJ2R1c3RfZHJhZycsXG4gICAgc21hbGxTdGFydDogeyB4OiAtMjc1LCB5OiAwIH0sXG4gICAgdGFyZ2V0UG9zOiB7IHg6IDIwMCwgeTogMCB9LFxuICAgIHNtYWxsUmFkaXVzOiAzNCxcbiAgICB0YXJnZXRSYWRpdXM6IDUyLFxuICAgIGdyYXZpdHlTdHJlbmd0aDogMzgwMDAsXG4gICAgc29sYXJXaW5kOiB7IHg6IDAsIHk6IDAuMDggfSxcbiAgICBkdXN0Q2xvdWRzOiBbXG4gICAgICB7IHg6IC0zNSwgeTogMCwgcmFkaXVzOiAxMTIsIGRyYWc6IDAuNTIsIGxhYmVsOiAnRGVuc2UgRHVzdCBQb2NrZXQnIH0sXG4gICAgXSxcbiAgICBkZWZhdWx0VmVsb2NpdHk6IDIuMCxcbiAgICBkZWZhdWx0QW5nbGVEZWc6IDAsXG4gICAgY29tcG9zaXRpb246IHsgd2F0ZXJJY2VQY3Q6IDQ5LCBtZXRoYW5vbEljZVBjdDogMzEsIHRob2xpbnNQY3Q6IDIwIH0sXG4gICAgc2NpZW5jZVJld2FyZDogOTAsXG4gICAgc2NpZW5jZUZhY3Q6XG4gICAgICAnR2FzIGRyYWcgaW5zaWRlIHRoZSBlYXJseSBzb2xhciBuZWJ1bGEgc3RvbGUgZXh0cmEgc3BlZWQgZnJvbSBvcmJpdGluZyBwZWJibGVzLCBhbGxvd2luZyBnZW50bGUgY29udGFjdCBiaW5hcmllcyB0byBmb3JtIGluc3RlYWQgb2YgZmx5aW5nIGFwYXJ0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBzdGFnZTogMyxcbiAgICBzdGFnZUxhYmVsOiAnU1RBR0UgMyBcdTIwMjIgRFVTVCBDTE9VRFMnLFxuICAgIHRpdGxlOiAnVHdpbiBDbG91ZCBHYXVudGxldCcsXG4gICAgb2JqZWN0aXZlOiAnTWFzdGVyIHNvbGFyIHdpbmQgKyBkdWFsIGR1c3QgZGVuc2l0eSBzaGlmdHMgZm9yIGEgcHJpc3RpbmUgc25vd21hbiBtZXJnZS4nLFxuICAgIGNvbmNlcHRJZDogJ2R1c3RfZHJhZycsXG4gICAgc21hbGxTdGFydDogeyB4OiAtMjgwLCB5OiA3NSB9LFxuICAgIHRhcmdldFBvczogeyB4OiAyMDUsIHk6IC00MCB9LFxuICAgIHNtYWxsUmFkaXVzOiAzMyxcbiAgICB0YXJnZXRSYWRpdXM6IDUwLFxuICAgIGdyYXZpdHlTdHJlbmd0aDogNDQwMDAsXG4gICAgc29sYXJXaW5kOiB7IHg6IDAuMDQsIHk6IDAuMjIgfSxcbiAgICBkdXN0Q2xvdWRzOiBbXG4gICAgICB7IHg6IC03MCwgeTogMzUsIHJhZGl1czogOTIsIGRyYWc6IDAuNDUsIGxhYmVsOiAnT3V0ZXIgRHVzdCBWZWlsJyB9LFxuICAgICAgeyB4OiA2NSwgeTogLTM1LCByYWRpdXM6IDg1LCBkcmFnOiAwLjQyLCBsYWJlbDogJ0lubmVyIER1c3QgQ29yZScgfSxcbiAgICBdLFxuICAgIGRlZmF1bHRWZWxvY2l0eTogMi44LFxuICAgIGRlZmF1bHRBbmdsZURlZzogMTgsXG4gICAgY29tcG9zaXRpb246IHsgd2F0ZXJJY2VQY3Q6IDQ2LCBtZXRoYW5vbEljZVBjdDogMzMsIHRob2xpbnNQY3Q6IDIxIH0sXG4gICAgc2NpZW5jZVJld2FyZDogMTIwLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0NvbGQtY2xhc3NpY2FsIEt1aXBlciBCZWx0IG9iamVjdHMgYXJlIHRpbWUgY2Fwc3VsZXMgZnJvbSA0LjUgYmlsbGlvbiB5ZWFycyBhZ29cdTIwMTR0aGV5IGhhdmUgcmVtYWluZWQgYWxtb3N0IHVudG91Y2hlZCBzaW5jZSB0aGUgYmlydGggb2YgdGhlIFNvbGFyIFN5c3RlbS4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNSVNTSU9OUywgU0FGRV9JTVBBQ1RfU1BFRURfTVMgfSBmcm9tICcuLi9kYXRhJztcbmltcG9ydCB7XG4gIEZJWEVEX0RULFxuICBsYXVuY2hWZWxvY2l0eVZlY3RvcixcbiAgcHJlZGljdFRyYWplY3RvcnksXG4gIHNwZWVkTXNGcm9tVmVsLFxuICBzdGVwTG9iZVBoeXNpY3MsXG4gIHR5cGUgQm9keVN0YXRlLFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB0eXBlIHtcbiAgTWlzc2lvbkNvbmZpZyxcbiAgT3V0Y29tZUtpbmQsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU2ltUGhhc2UsXG4gIFRyYWplY3RvcnlQcmVkaWN0aW9uLFxuICBWZWMyLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVDYWxsYmFja3Mge1xuICBvblNjZW5lUmVhZHk6ICgpID0+IHZvaWQ7XG4gIG9uT3V0Y29tZTogKGtpbmQ6IE91dGNvbWVLaW5kLCBpbXBhY3RTcGVlZE1zOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVGVsZW1ldHJ5VGljazogKFxuICAgIHBoYXNlOiBTaW1QaGFzZSxcbiAgICBsaXZlU3BlZWRNczogbnVtYmVyLFxuICAgIGluRHVzdDogYm9vbGVhbixcbiAgICBwcmVkaWN0aW9uOiBUcmFqZWN0b3J5UHJlZGljdGlvblxuICApID0+IHZvaWQ7XG4gIG9uRHJhZ0FuZ2xlOiAoYW5nbGVEZWc6IG51bWJlcikgPT4gdm9pZDtcbiAgb25GaXJzdFBvaW50ZXJHZXN0dXJlOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgRGVicmlzUGllY2Uge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2luZFN0cmVhayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFN0YXJQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHR3aW5rbGVQaGFzZTogbnVtYmVyO1xufVxuXG4vLyBWaXJ0dWFsIHBoeXNpY3MgYXJlbmEgc2l6ZVxuY29uc3QgVklSVFVBTF9XID0gNzYwO1xuY29uc3QgVklSVFVBTF9IID0gNDIwO1xuXG4vLyBFeGFjdCB2aXN1YWwgY2VudGVyIG9yaWdpbnMgZnJvbSBhc3NldF9hZGRfYXNzZXQgYHBhcnRzYCBtZXRhZGF0YVxuY29uc3QgTEFSR0VfT1JJR0lOX1kgPSAzMzQgLyA1MTI7XG5jb25zdCBTTUFMTF9PUklHSU5fWSA9IDM2My41IC8gNTEyO1xuY29uc3QgTEFSR0VfQk9EWV9SQVRJTyA9IDM2MyAvIDUxMjsgLy8gYXZnIGJvZHkgZGlhbWV0ZXIgLyA1MTJcbmNvbnN0IFNNQUxMX0JPRFlfUkFUSU8gPSAyODcuNSAvIDUxMjtcblxuZXhwb3J0IGNsYXNzIEt1aXBlclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBTY2VuZUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBzY3JlZW5TdGF0ZTogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIG1pc3Npb246IE1pc3Npb25Db25maWcgPSBNSVNTSU9OU1swXTtcbiAgcHJpdmF0ZSBzYXZlUmVmITogU2F2ZURhdGE7XG5cbiAgcHJpdmF0ZSBwaGFzZTogU2ltUGhhc2UgPSAnYWltaW5nJztcbiAgcHJpdmF0ZSB2ZWxvY2l0eU1zID0gMy44O1xuICBwcml2YXRlIGFuZ2xlRGVnID0gMDtcbiAgcHJpdmF0ZSBwcmVkaWN0aW9uOiBUcmFqZWN0b3J5UHJlZGljdGlvbiA9IHtcbiAgICBwb2ludHM6IFtdLFxuICAgIG91dGNvbWU6ICdoaXQnLFxuICAgIGltcGFjdFNwZWVkTXM6IDMuOCxcbiAgICBtaW5EaXN0OiAwLFxuICAgIGhpdFBvaW50OiBudWxsLFxuICB9O1xuXG4gIHByaXZhdGUgYm9keTogQm9keVN0YXRlID0geyB4OiAtMjU1LCB5OiAwLCB2eDogMCwgdnk6IDAgfTtcbiAgcHJpdmF0ZSBmbGlnaHRFbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzd2VwdEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBwcmV2VGhldGEgPSAwO1xuICBwcml2YXRlIGluRHVzdE5vdyA9IGZhbHNlO1xuICBwcml2YXRlIHNpbUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gUmVzcG9uc2l2ZSB3b3JsZC0+c2NyZWVuIHRyYW5zZm9ybVxuICBwcml2YXRlIHZpZXdTY2FsZSA9IDE7XG4gIHByaXZhdGUgY2VudGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMzYwO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2Z4QmFjayE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnZnhGcm9udCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsYXJnZUxvYmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc21hbGxMb2JlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHByb2JlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpdGxlR3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNwZWNMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgdHJhaWxQb2ludHM6IFZlYzJbXSA9IFtdO1xuICBwcml2YXRlIGRlYnJpczogRGVicmlzUGllY2VbXSA9IFtdO1xuICBwcml2YXRlIHdpbmRTdHJlYWtzOiBXaW5kU3RyZWFrW10gPSBbXTtcbiAgcHJpdmF0ZSBzdGFyczogU3RhclBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBtZXJnZU9mZnNldDogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIG1lcmdlR2xvd0FscGhhID0gMDtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nQWltID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZSE6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdLdWlwZXJTY2VuZScgfSk7XG4gIH1cblxuICBjb25maWd1cmUoY2FsbGJhY2tzOiBTY2VuZUNhbGxiYWNrcywgc2F2ZVJlZjogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnNhdmVSZWYgPSBzYXZlUmVmO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3N0YXJmaWVsZCcsICdhc3NldHMvYmFja2dyb3VuZHMva3VpcGVyX3N0YXJmaWVsZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvYmVfbGFyZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvbG9iZV9sYXJnZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvYmVfc21hbGwnLCAnYXNzZXRzL3Nwcml0ZXMvbG9iZV9zbWFsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlYnJpc19jaHVuaycsICdhc3NldHMvc3ByaXRlcy9kZWJyaXNfY2h1bmsucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZV9haScsICdhc3NldHMvc3ByaXRlcy9wcm9iZV9haS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgIHRoaXMudHJhaWxQb2ludHMgPSBbXTtcbiAgICB0aGlzLmlzRHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICB0aGlzLnNpbUFjY3VtID0gMDtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19zdGFyZmllbGQnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZ2Z4QmFjayA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBEZWNvcmF0aXZlIGRyaWZ0aW5nIHN0YXJzXG4gICAgdGhpcy5zdGFycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTEwMCxcbiAgICAgICAgeTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjUwLFxuICAgICAgICByOiAwLjcgKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICBhbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICB0d2lua2xlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFdpbmQgc3RyZWFrcyBwb29sXG4gICAgdGhpcy53aW5kU3RyZWFrcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgdGhpcy53aW5kU3RyZWFrcy5wdXNoKHtcbiAgICAgICAgeDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogVklSVFVBTF9XICogMS4zLFxuICAgICAgICB5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBWSVJUVUFMX0ggKiAxLjMsXG4gICAgICAgIGxlbjogMjYgKyBNYXRoLnJhbmRvbSgpICogMzgsXG4gICAgICAgIGFscGhhOiAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjQsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBHYW1lcGxheSBsb2Jlc1xuICAgIHRoaXMubGFyZ2VMb2JlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xvYmVfbGFyZ2UnKS5zZXRPcmlnaW4oMC41LCBMQVJHRV9PUklHSU5fWSkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5zbWFsbExvYmUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbG9iZV9zbWFsbCcpLnNldE9yaWdpbigwLjUsIFNNQUxMX09SSUdJTl9ZKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIE9ic2VydmluZyBQZWJibGUtMSBQcm9iZSBpbiB1cHBlci1sZWZ0IGNvcm5lciBvZiBzcGFjZVxuICAgIHRoaXMucHJvYmVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdwcm9iZV9haScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQpXG4gICAgICAuc2V0QWxwaGEoMC44OCk7XG5cbiAgICB0aGlzLmdmeEZyb250ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIFNwZWN0cm9tZXRlciBpbi13b3JsZCByZWFkb3V0IHRleHQgKHNob3duIHdoZW4gQ29tcG9zaXRpb24gU2Nhbm5lciBvd25lZClcbiAgICB0aGlzLnNwZWNMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI0E3RjNEMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoOCwgMTgsIDI2LCAwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDkpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBBbmltYXRlZCBUaXRsZSBTY3JlZW4gU25vd21hbiBDb250YWN0IEJpbmFyeVxuICAgIHRoaXMudGl0bGVHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1KTtcbiAgICBjb25zdCB0aXRsZUJpZyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLTM2LCAxMiwgJ2xvYmVfbGFyZ2UnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIExBUkdFX09SSUdJTl9ZKVxuICAgICAgLnNldERpc3BsYXlTaXplKDIzMCwgMjMwKTtcbiAgICBjb25zdCB0aXRsZVNtYWxsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSg3MiwgLTMyLCAnbG9iZV9zbWFsbCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgU01BTExfT1JJR0lOX1kpXG4gICAgICAuc2V0RGlzcGxheVNpemUoMTY1LCAxNjUpO1xuICAgIHRoaXMudGl0bGVHcm91cC5hZGQoW3RpdGxlQmlnLCB0aXRsZVNtYWxsXSk7XG5cbiAgICAvLyBQb2ludGVyIGRyYWctdG8tYWltIG9uIGNhbnZhc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25GaXJzdFBvaW50ZXJHZXN0dXJlKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdhaW1pbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdBaW0gPSB0cnVlO1xuICAgICAgdGhpcy51cGRhdGVBaW1Gcm9tUG9pbnRlcihwb2ludGVyKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdBaW0gfHwgdGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdhaW1pbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnVwZGF0ZUFpbUZyb21Qb2ludGVyKHBvaW50ZXIpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ib3VuZFJlc2l6ZSA9ICgpID0+IHRoaXMubGF5b3V0Vmlld3BvcnQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0Vmlld3BvcnQoKTtcbiAgICB0aGlzLnNldFNjcmVlblN0YXRlKHRoaXMuc2NyZWVuU3RhdGUpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblNjZW5lUmVhZHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Vmlld3BvcnQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBjbGVhbmx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHRvcC9ib3R0b20gbWFyZ2lucyBmb3IgSFVEIHNvIGxvYmVzIG5ldmVyIHNpdCBiZWhpbmQgY29udHJvbHNcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuICAgIGNvbnN0IHRvcFNhZmUgPSBpc1BvcnRyYWl0ID8gMTMyIDogaCA8IDQ1MCA/IDU0IDogODQ7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzUG9ydHJhaXQgPyAxNjggOiBoIDwgNDUwID8gOTYgOiAxMjY7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjIwLCB3IC0gMzIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcblxuICAgIHRoaXMudmlld1NjYWxlID0gTWF0aC5taW4oYXZhaWxXIC8gVklSVFVBTF9XLCBhdmFpbEggLyBWSVJUVUFMX0gpO1xuICAgIHRoaXMuY2VudGVyWCA9IHcgKiAwLjU7XG4gICAgdGhpcy5jZW50ZXJZID0gdG9wU2FmZSArIGF2YWlsSCAqIDAuNTtcblxuICAgIC8vIFBvc2l0aW9uIHRpdGxlIHNub3dtYW4gbmljZWx5XG4gICAgdGhpcy50aXRsZUdyb3VwLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjQ2KTtcbiAgICBjb25zdCB0aXRsZVNjYWxlID0gTWF0aC5taW4odywgaCkgLyA2ODA7XG4gICAgdGhpcy50aXRsZUdyb3VwLnNldFNjYWxlKFBoYXNlci5NYXRoLkNsYW1wKHRpdGxlU2NhbGUsIDAuNjUsIDEuMjUpKTtcblxuICAgIHRoaXMuc3luY1Nwcml0ZVRyYW5zZm9ybXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgd29ybGRUb1NjcmVlbih3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuY2VudGVyWCArIHd4ICogdGhpcy52aWV3U2NhbGUsXG4gICAgICB5OiB0aGlzLmNlbnRlclkgKyB3eSAqIHRoaXMudmlld1NjYWxlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNjcmVlblRvV29ybGQoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IFZlYzIge1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoc3ggLSB0aGlzLmNlbnRlclgpIC8gdGhpcy52aWV3U2NhbGUsXG4gICAgICB5OiAoc3kgLSB0aGlzLmNlbnRlclkpIC8gdGhpcy52aWV3U2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWltRnJvbVBvaW50ZXIocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5zY3JlZW5Ub1dvcmxkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICBjb25zdCBkeCA9IHdvcmxkUHQueCAtIHRoaXMubWlzc2lvbi5zbWFsbFN0YXJ0Lng7XG4gICAgY29uc3QgZHkgPSB3b3JsZFB0LnkgLSB0aGlzLm1pc3Npb24uc21hbGxTdGFydC55O1xuICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPCAxOCkgcmV0dXJuO1xuICAgIC8vIFBvc2l0aXZlIGFuZ2xlRGVnIHBvaW50cyB1cHdhcmQgKG5lZ2F0aXZlIFkpXG4gICAgbGV0IGRlZyA9IE1hdGguYXRhbjIoLWR5LCBNYXRoLm1heCgyMCwgZHgpKSAqICgxODAgLyBNYXRoLlBJKTtcbiAgICBkZWcgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKGRlZyksIC00NSwgNDUpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vbkRyYWdBbmdsZShkZWcpO1xuICB9XG5cbiAgc2V0U2NyZWVuU3RhdGUoc2NyZWVuOiBTY3JlZW5TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSBzY3JlZW47XG4gICAgY29uc3QgaXNUaXRsZSA9IHNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlR3JvdXA/LnNldFZpc2libGUoaXNUaXRsZSk7XG4gICAgdGhpcy5sYXJnZUxvYmU/LnNldFZpc2libGUoIWlzVGl0bGUpO1xuICAgIHRoaXMuc21hbGxMb2JlPy5zZXRWaXNpYmxlKCFpc1RpdGxlKTtcbiAgICB0aGlzLnByb2JlU3ByaXRlPy5zZXRWaXNpYmxlKCFpc1RpdGxlKTtcbiAgICBpZiAoaXNUaXRsZSkge1xuICAgICAgdGhpcy5zcGVjTGFiZWw/LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIGxvYWRNaXNzaW9uKG1pc3Npb246IE1pc3Npb25Db25maWcsIHZlbG9jaXR5TXM6IG51bWJlciwgYW5nbGVEZWc6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbiA9IG1pc3Npb247XG4gICAgdGhpcy52ZWxvY2l0eU1zID0gdmVsb2NpdHlNcztcbiAgICB0aGlzLmFuZ2xlRGVnID0gYW5nbGVEZWc7XG4gICAgdGhpcy5yZXNldE1pc3Npb25SdW4oKTtcbiAgfVxuXG4gIHJlc2V0TWlzc2lvblJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ2FpbWluZyc7XG4gICAgdGhpcy5mbGlnaHRFbGFwc2VkID0gMDtcbiAgICB0aGlzLnN3ZXB0QW5nbGUgPSAwO1xuICAgIHRoaXMuaW5EdXN0Tm93ID0gZmFsc2U7XG4gICAgdGhpcy5tZXJnZUdsb3dBbHBoYSA9IDA7XG4gICAgdGhpcy50cmFpbFBvaW50cyA9IFtdO1xuICAgIHRoaXMuY2xlYXJEZWJyaXMoKTtcblxuICAgIHRoaXMuYm9keSA9IHtcbiAgICAgIHg6IHRoaXMubWlzc2lvbi5zbWFsbFN0YXJ0LngsXG4gICAgICB5OiB0aGlzLm1pc3Npb24uc21hbGxTdGFydC55LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMubGFyZ2VMb2JlICYmIHRoaXMuc21hbGxMb2JlKSB7XG4gICAgICB0aGlzLmxhcmdlTG9iZS5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuU3RhdGUgIT09ICd0aXRsZScpLnNldEFscGhhKDEpLnNldFJvdGF0aW9uKDApO1xuICAgICAgdGhpcy5zbWFsbExvYmUuc2V0VmlzaWJsZSh0aGlzLnNjcmVlblN0YXRlICE9PSAndGl0bGUnKS5zZXRBbHBoYSgxKS5zZXRSb3RhdGlvbigwKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZVByZWRpY3Rpb24oKTtcbiAgICB0aGlzLnN5bmNTcHJpdGVUcmFuc2Zvcm1zKCk7XG4gIH1cblxuICBzZXRMYXVuY2hQYXJhbXModmVsb2NpdHlNczogbnVtYmVyLCBhbmdsZURlZzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52ZWxvY2l0eU1zID0gUGhhc2VyLk1hdGguQ2xhbXAodmVsb2NpdHlNcywgMC4yLCA1LjApO1xuICAgIHRoaXMuYW5nbGVEZWcgPSBQaGFzZXIuTWF0aC5DbGFtcChhbmdsZURlZywgLTQ1LCA0NSk7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdhaW1pbmcnKSB7XG4gICAgICB0aGlzLnJlY29tcHV0ZVByZWRpY3Rpb24oKTtcbiAgICB9XG4gIH1cblxuICByZWNvbXB1dGVQcmVkaWN0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMucHJlZGljdGlvbiA9IHByZWRpY3RUcmFqZWN0b3J5KHRoaXMubWlzc2lvbiwgdGhpcy52ZWxvY2l0eU1zLCB0aGlzLmFuZ2xlRGVnLCA0NjApO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblRlbGVtZXRyeVRpY2sodGhpcy5waGFzZSwgdGhpcy52ZWxvY2l0eU1zLCBmYWxzZSwgdGhpcy5wcmVkaWN0aW9uKTtcbiAgfVxuXG4gIGxhdW5jaCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdhaW1pbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdmVsID0gbGF1bmNoVmVsb2NpdHlWZWN0b3IodGhpcy52ZWxvY2l0eU1zLCB0aGlzLmFuZ2xlRGVnKTtcbiAgICB0aGlzLmJvZHkgPSB7XG4gICAgICB4OiB0aGlzLm1pc3Npb24uc21hbGxTdGFydC54LFxuICAgICAgeTogdGhpcy5taXNzaW9uLnNtYWxsU3RhcnQueSxcbiAgICAgIHZ4OiB2ZWwueCxcbiAgICAgIHZ5OiB2ZWwueSxcbiAgICB9O1xuICAgIHRoaXMucGhhc2UgPSAnZmx5aW5nJztcbiAgICB0aGlzLmZsaWdodEVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc3dlcHRBbmdsZSA9IDA7XG4gICAgdGhpcy5wcmV2VGhldGEgPSBNYXRoLmF0YW4yKFxuICAgICAgdGhpcy5ib2R5LnkgLSB0aGlzLm1pc3Npb24udGFyZ2V0UG9zLnksXG4gICAgICB0aGlzLmJvZHkueCAtIHRoaXMubWlzc2lvbi50YXJnZXRQb3MueFxuICAgICk7XG4gICAgdGhpcy50cmFpbFBvaW50cyA9IFt7IHg6IHRoaXMuYm9keS54LCB5OiB0aGlzLmJvZHkueSB9XTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgZ2V0U25hcHNob3QoKToge1xuICAgIHBoYXNlOiBTaW1QaGFzZTtcbiAgICBwcmVkaWN0ZWRJbXBhY3RNczogbnVtYmVyO1xuICAgIHByZWRpY3RlZE91dGNvbWU6IHN0cmluZztcbiAgICBwbGF5ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXIgfTtcbiAgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgcHJlZGljdGVkSW1wYWN0TXM6IE51bWJlcih0aGlzLnByZWRpY3Rpb24uaW1wYWN0U3BlZWRNcy50b0ZpeGVkKDIpKSxcbiAgICAgIHByZWRpY3RlZE91dGNvbWU6IHRoaXMucHJlZGljdGlvbi5vdXRjb21lLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5ib2R5LnggKiAxMCkgLyAxMCxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmJvZHkueSAqIDEwKSAvIDEwLFxuICAgICAgICB2eDogTWF0aC5yb3VuZCh0aGlzLmJvZHkudnggKiAxMCkgLyAxMCxcbiAgICAgICAgdnk6IE1hdGgucm91bmQodGhpcy5ib2R5LnZ5ICogMTApIC8gMTAsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICAvLyBEZXRlcm1pbmlzdGljIHN0ZXBwaW5nIGVudHJ5IHBvaW50IChhbHNvIHVzZWQgYnkgd2luZG93LmdhbWUuc2ltKVxuICBhZHZhbmNlU2ltdWxhdGlvbihzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDAuMDAwMSkge1xuICAgICAgY29uc3Qgc3RlcCA9IE1hdGgubWluKHJlbWFpbmluZywgRklYRURfRFQpO1xuICAgICAgdGhpcy5maXhlZFN0ZXAoc3RlcCk7XG4gICAgICByZW1haW5pbmcgLT0gc3RlcDtcbiAgICB9XG4gICAgdGhpcy5zeW5jU3ByaXRlVHJhbnNmb3JtcygpO1xuICAgIHRoaXMuZHJhd1dvcmxkT3ZlcmxheXMoKTtcbiAgfVxuXG4gIG92ZXJyaWRlIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVHcm91cC5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAwLjQ1KSAqIDAuMTQ7XG4gICAgICB0aGlzLnRpdGxlR3JvdXAueSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NiArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAwLjkpICogODtcbiAgICAgIHRoaXMuZHJhd1RpdGxlQmFja2Ryb3BFZmZlY3RzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zaW1BY2N1bSArPSBkdDtcbiAgICB3aGlsZSAodGhpcy5zaW1BY2N1bSA+PSBGSVhFRF9EVCkge1xuICAgICAgdGhpcy5maXhlZFN0ZXAoRklYRURfRFQpO1xuICAgICAgdGhpcy5zaW1BY2N1bSAtPSBGSVhFRF9EVDtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNTcHJpdGVUcmFuc2Zvcm1zKCk7XG4gICAgdGhpcy5kcmF3V29ybGRPdmVybGF5cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaXhlZFN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFVwZGF0ZSB3aW5kIHN0cmVha3NcbiAgICBpZiAodGhpcy5taXNzaW9uLnNvbGFyV2luZC54ICE9PSAwIHx8IHRoaXMubWlzc2lvbi5zb2xhcldpbmQueSAhPT0gMCkge1xuICAgICAgY29uc3Qgd3ggPSB0aGlzLm1pc3Npb24uc29sYXJXaW5kLnggKiAxOTA7XG4gICAgICBjb25zdCB3eSA9IHRoaXMubWlzc2lvbi5zb2xhcldpbmQueSAqIDE5MDtcbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLndpbmRTdHJlYWtzKSB7XG4gICAgICAgIHMueCArPSB3eCAqIGR0O1xuICAgICAgICBzLnkgKz0gd3kgKiBkdDtcbiAgICAgICAgaWYgKHMueCA+IFZJUlRVQUxfVyAqIDAuNykgcy54IC09IFZJUlRVQUxfVyAqIDEuNDtcbiAgICAgICAgaWYgKHMueCA8IC1WSVJUVUFMX1cgKiAwLjcpIHMueCArPSBWSVJUVUFMX1cgKiAxLjQ7XG4gICAgICAgIGlmIChzLnkgPiBWSVJUVUFMX0ggKiAwLjcpIHMueSAtPSBWSVJUVUFMX0ggKiAxLjQ7XG4gICAgICAgIGlmIChzLnkgPCAtVklSVFVBTF9IICogMC43KSBzLnkgKz0gVklSVFVBTF9IICogMS40O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzaGF0dGVyIGRlYnJpc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmRlYnJpcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZGVicmlzW2ldO1xuICAgICAgZC5zcHJpdGUueCArPSBkLnZ4ICogdGhpcy52aWV3U2NhbGUgKiBkdDtcbiAgICAgIGQuc3ByaXRlLnkgKz0gZC52eSAqIHRoaXMudmlld1NjYWxlICogZHQ7XG4gICAgICBkLnNwcml0ZS5yb3RhdGlvbiArPSBkLnJvdFNwZWVkICogZHQ7XG4gICAgICBkLmxpZmUgLT0gZHQ7XG4gICAgICBkLnNwcml0ZS5zZXRBbHBoYShQaGFzZXIuTWF0aC5DbGFtcChkLmxpZmUgLyAyLjIsIDAsIDEpKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ21lcmdlZCcpIHtcbiAgICAgIC8vIEdlbnRsZSBjZWxlYnJhdG9yeSB0dW1ibGUgb2YgdGhlIGZ1c2VkIHNub3dtYW5cbiAgICAgIHRoaXMubWVyZ2VHbG93QWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLm1lcmdlR2xvd0FscGhhIC0gZHQgKiAwLjM1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2ZseWluZycpIHJldHVybjtcblxuICAgIHRoaXMuZmxpZ2h0RWxhcHNlZCArPSBkdDtcbiAgICBjb25zdCBzdGVwUmVzID0gc3RlcExvYmVQaHlzaWNzKHRoaXMuYm9keSwgdGhpcy5taXNzaW9uLCBkdCk7XG4gICAgdGhpcy5pbkR1c3ROb3cgPSBzdGVwUmVzLmluRHVzdDtcblxuICAgIC8vIFRyYWlsIHNhbXBsaW5nXG4gICAgY29uc3QgbGFzdCA9IHRoaXMudHJhaWxQb2ludHNbdGhpcy50cmFpbFBvaW50cy5sZW5ndGggLSAxXTtcbiAgICBpZiAoIWxhc3QgfHwgTWF0aC5oeXBvdCh0aGlzLmJvZHkueCAtIGxhc3QueCwgdGhpcy5ib2R5LnkgLSBsYXN0LnkpID4gNykge1xuICAgICAgdGhpcy50cmFpbFBvaW50cy5wdXNoKHsgeDogdGhpcy5ib2R5LngsIHk6IHRoaXMuYm9keS55IH0pO1xuICAgICAgaWYgKHRoaXMudHJhaWxQb2ludHMubGVuZ3RoID4gMTYwKSB0aGlzLnRyYWlsUG9pbnRzLnNoaWZ0KCk7XG4gICAgfVxuXG4gICAgLy8gVHJhY2sgb3JiaXRhbCBzd2VlcCBhcm91bmQgdGFyZ2V0XG4gICAgY29uc3QgdGhldGEgPSBNYXRoLmF0YW4yKFxuICAgICAgdGhpcy5ib2R5LnkgLSB0aGlzLm1pc3Npb24udGFyZ2V0UG9zLnksXG4gICAgICB0aGlzLmJvZHkueCAtIHRoaXMubWlzc2lvbi50YXJnZXRQb3MueFxuICAgICk7XG4gICAgbGV0IGRUaGV0YSA9IHRoZXRhIC0gdGhpcy5wcmV2VGhldGE7XG4gICAgaWYgKGRUaGV0YSA+IE1hdGguUEkpIGRUaGV0YSAtPSBNYXRoLlBJICogMjtcbiAgICBpZiAoZFRoZXRhIDwgLU1hdGguUEkpIGRUaGV0YSArPSBNYXRoLlBJICogMjtcbiAgICB0aGlzLnN3ZXB0QW5nbGUgKz0gTWF0aC5hYnMoZFRoZXRhKTtcbiAgICB0aGlzLnByZXZUaGV0YSA9IHRoZXRhO1xuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uVGVsZW1ldHJ5VGljayh0aGlzLnBoYXNlLCBzdGVwUmVzLnNwZWVkTXMsIHRoaXMuaW5EdXN0Tm93LCB0aGlzLnByZWRpY3Rpb24pO1xuXG4gICAgY29uc3QgY29udGFjdERpc3QgPSB0aGlzLm1pc3Npb24uc21hbGxSYWRpdXMgKyB0aGlzLm1pc3Npb24udGFyZ2V0UmFkaXVzIC0gNDtcbiAgICBpZiAoc3RlcFJlcy5kaXN0VG9UYXJnZXQgPD0gY29udGFjdERpc3QpIHtcbiAgICAgIGlmIChzdGVwUmVzLnNwZWVkTXMgPCBTQUZFX0lNUEFDVF9TUEVFRF9NUykge1xuICAgICAgICAvLyBJTlRBQ1QgU05PV01BTiBNRVJHRSFcbiAgICAgICAgdGhpcy5waGFzZSA9ICdtZXJnZWQnO1xuICAgICAgICB0aGlzLm1lcmdlR2xvd0FscGhhID0gMS4wO1xuICAgICAgICBjb25zdCBueCA9ICh0aGlzLmJvZHkueCAtIHRoaXMubWlzc2lvbi50YXJnZXRQb3MueCkgLyBNYXRoLm1heCgxLCBzdGVwUmVzLmRpc3RUb1RhcmdldCk7XG4gICAgICAgIGNvbnN0IG55ID0gKHRoaXMuYm9keS55IC0gdGhpcy5taXNzaW9uLnRhcmdldFBvcy55KSAvIE1hdGgubWF4KDEsIHN0ZXBSZXMuZGlzdFRvVGFyZ2V0KTtcbiAgICAgICAgdGhpcy5tZXJnZU9mZnNldCA9IHtcbiAgICAgICAgICB4OiBueCAqICh0aGlzLm1pc3Npb24udGFyZ2V0UmFkaXVzICsgdGhpcy5taXNzaW9uLnNtYWxsUmFkaXVzIC0gNyksXG4gICAgICAgICAgeTogbnkgKiAodGhpcy5taXNzaW9uLnRhcmdldFJhZGl1cyArIHRoaXMubWlzc2lvbi5zbWFsbFJhZGl1cyAtIDcpLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmJvZHkueCA9IHRoaXMubWlzc2lvbi50YXJnZXRQb3MueCArIHRoaXMubWVyZ2VPZmZzZXQueDtcbiAgICAgICAgdGhpcy5ib2R5LnkgPSB0aGlzLm1pc3Npb24udGFyZ2V0UG9zLnkgKyB0aGlzLm1lcmdlT2Zmc2V0Lnk7XG4gICAgICAgIHRoaXMuYm9keS52eCA9IDA7XG4gICAgICAgIHRoaXMuYm9keS52eSA9IDA7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbk91dGNvbWUoJ21lcmdlZCcsIHN0ZXBSZXMuc3BlZWRNcyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTSEFUVEVSIVxuICAgICAgICB0aGlzLnBoYXNlID0gJ3NoYXR0ZXJlZCc7XG4gICAgICAgIHRoaXMuc3Bhd25TaGF0dGVyRGVicmlzKHRoaXMuYm9keS54LCB0aGlzLmJvZHkueSwgc3RlcFJlcy5zcGVlZE1zKTtcbiAgICAgICAgdGhpcy5zbWFsbExvYmUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMubGFyZ2VMb2JlLnNldEFscGhhKDAuMzUpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25PdXRjb21lKCdzaGF0dGVyZWQnLCBzdGVwUmVzLnNwZWVkTXMpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIG9yYml0YWwgZGFuY2Ugb3Igb3V0LW9mLWJvdW5kcyBtaXNzXG4gICAgY29uc3Qgb3V0T2ZCb3VuZHMgPSBNYXRoLmFicyh0aGlzLmJvZHkueCkgPiA0OTAgfHwgTWF0aC5hYnModGhpcy5ib2R5LnkpID4gMzEwO1xuICAgIGNvbnN0IHN0YWxsZWQgPSB0aGlzLmZsaWdodEVsYXBzZWQgPiAzLjAgJiYgc3BlZWRNc0Zyb21WZWwodGhpcy5ib2R5LnZ4LCB0aGlzLmJvZHkudnkpIDwgMC4wODtcbiAgICBjb25zdCBvcmJpdGFsTG9vcCA9IHRoaXMuc3dlcHRBbmdsZSA+IE1hdGguUEkgKiAxLjQ1IHx8IHRoaXMuZmxpZ2h0RWxhcHNlZCA+IDEwLjU7XG5cbiAgICBpZiAob3V0T2ZCb3VuZHMgfHwgc3RhbGxlZCB8fCBvcmJpdGFsTG9vcCkge1xuICAgICAgY29uc3Qga2luZDogT3V0Y29tZUtpbmQgPSB0aGlzLnN3ZXB0QW5nbGUgPiAxLjM1IHx8IG9yYml0YWxMb29wID8gJ29yYml0aW5nJyA6ICdtaXNzZWQnO1xuICAgICAgdGhpcy5waGFzZSA9IGtpbmQ7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25PdXRjb21lKGtpbmQsIHN0ZXBSZXMuc3BlZWRNcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNoYXR0ZXJEZWJyaXMod3g6IG51bWJlciwgd3k6IG51bWJlciwgaW1wYWN0U3BlZWRNczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckRlYnJpcygpO1xuICAgIGNvbnN0IHNjcmVlblB0ID0gdGhpcy53b3JsZFRvU2NyZWVuKHd4LCB3eSk7XG4gICAgY29uc3QgY291bnQgPSAxNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BkID0gKDU1ICsgTWF0aC5yYW5kb20oKSAqIDExMCkgKiBNYXRoLm1pbigxLjYsIGltcGFjdFNwZWVkTXMgLyAzLjApO1xuICAgICAgY29uc3Qgc2hhcmQgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc2NyZWVuUHQueCwgc2NyZWVuUHQueSwgJ2RlYnJpc19jaHVuaycpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgICAuc2V0U2NhbGUoKDAuMTIgKyBNYXRoLnJhbmRvbSgpICogMC4xNikgKiB0aGlzLnZpZXdTY2FsZSlcbiAgICAgICAgLnNldFJvdGF0aW9uKE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMik7XG5cbiAgICAgIHRoaXMuZGVicmlzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNoYXJkLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIHJvdFNwZWVkOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LjUsXG4gICAgICAgIGxpZmU6IDIuNCArIE1hdGgucmFuZG9tKCkgKiAwLjgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRGVicmlzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRlYnJpcykge1xuICAgICAgZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU3ByaXRlVHJhbnNmb3JtcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGFyZ2VMb2JlIHx8ICF0aGlzLnNtYWxsTG9iZSB8fCAhdGhpcy5wcm9iZVNwcml0ZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdGFyZ2V0U2NyZWVuID0gdGhpcy53b3JsZFRvU2NyZWVuKHRoaXMubWlzc2lvbi50YXJnZXRQb3MueCwgdGhpcy5taXNzaW9uLnRhcmdldFBvcy55KTtcbiAgICBjb25zdCBsYXJnZURpc3BsYXkgPSAoKHRoaXMubWlzc2lvbi50YXJnZXRSYWRpdXMgKiAyKSAvIExBUkdFX0JPRFlfUkFUSU8pICogdGhpcy52aWV3U2NhbGU7XG4gICAgdGhpcy5sYXJnZUxvYmUuc2V0UG9zaXRpb24odGFyZ2V0U2NyZWVuLngsIHRhcmdldFNjcmVlbi55KS5zZXREaXNwbGF5U2l6ZShsYXJnZURpc3BsYXksIGxhcmdlRGlzcGxheSk7XG5cbiAgICBjb25zdCBzbWFsbFNjcmVlbiA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLmJvZHkueCwgdGhpcy5ib2R5LnkpO1xuICAgIGNvbnN0IHNtYWxsRGlzcGxheSA9ICgodGhpcy5taXNzaW9uLnNtYWxsUmFkaXVzICogMikgLyBTTUFMTF9CT0RZX1JBVElPKSAqIHRoaXMudmlld1NjYWxlO1xuICAgIHRoaXMuc21hbGxMb2JlLnNldFBvc2l0aW9uKHNtYWxsU2NyZWVuLngsIHNtYWxsU2NyZWVuLnkpLnNldERpc3BsYXlTaXplKHNtYWxsRGlzcGxheSwgc21hbGxEaXNwbGF5KTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZmx5aW5nJykge1xuICAgICAgdGhpcy5zbWFsbExvYmUucm90YXRpb24gKz0gMC4wMDg7XG4gICAgfVxuXG4gICAgLy8gRmxvYXRpbmcgUGViYmxlLTEgUHJvYmUgb2JzZXJ2aW5nIGZyb20gdG9wLWxlZnQgc2VjdG9yXG4gICAgY29uc3QgcHJvYmVTY3JlZW4gPSB0aGlzLndvcmxkVG9TY3JlZW4oLTMxNSwgLTE1MCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjQpICogNik7XG4gICAgY29uc3QgcHJvYmVTaXplID0gNzIgKiB0aGlzLnZpZXdTY2FsZTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFBvc2l0aW9uKHByb2JlU2NyZWVuLngsIHByb2JlU2NyZWVuLnkpLnNldERpc3BsYXlTaXplKHByb2JlU2l6ZSwgcHJvYmVTaXplKTtcblxuICAgIC8vIFNwZWN0cm9tZXRlciBjb21wb3NpdGlvbiBsYWJlbCBuZWFyIHRhcmdldCBsb2JlXG4gICAgY29uc3Qgc2hvd0NvbXAgPVxuICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmIEJvb2xlYW4odGhpcy5zYXZlUmVmPy51cGdyYWRlcz8uY29tcG9zaXRpb24pO1xuICAgIHRoaXMuc3BlY0xhYmVsLnNldFZpc2libGUoc2hvd0NvbXApO1xuICAgIGlmIChzaG93Q29tcCkge1xuICAgICAgY29uc3QgYyA9IHRoaXMubWlzc2lvbi5jb21wb3NpdGlvbjtcbiAgICAgIHRoaXMuc3BlY0xhYmVsLnNldFRleHQoXG4gICAgICAgIGBIXHUyMDgyTyAke2Mud2F0ZXJJY2VQY3R9JSAgQ0hcdTIwODNPSCAke2MubWV0aGFub2xJY2VQY3R9JSAgVGhvbGlucyAke2MudGhvbGluc1BjdH0lYFxuICAgICAgKTtcbiAgICAgIHRoaXMuc3BlY0xhYmVsLnNldFBvc2l0aW9uKFxuICAgICAgICB0YXJnZXRTY3JlZW4ueCxcbiAgICAgICAgdGFyZ2V0U2NyZWVuLnkgKyAodGhpcy5taXNzaW9uLnRhcmdldFJhZGl1cyArIDI0KSAqIHRoaXMudmlld1NjYWxlXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlQmFja2Ryb3BFZmZlY3RzKCk6IHZvaWQge1xuICAgIHRoaXMuZ2Z4QmFjay5jbGVhcigpO1xuICAgIHRoaXMuZ2Z4RnJvbnQuY2xlYXIoKTtcbiAgICBjb25zdCBjeCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNDY7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgdHcgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjggKyBzLnR3aW5rbGVQaGFzZSk7XG4gICAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKDB4ZmZmMWYxLCBzLmFscGhhICogdHcpO1xuICAgICAgdGhpcy5nZnhCYWNrLmZpbGxDaXJjbGUoY3ggKyBzLngsIGN5ICsgcy55LCBzLnIpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBwdWxzaW5nIGVtZXJhbGQgcmluZyBhcm91bmQgdGl0bGUgc25vd21hblxuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjApICogMC4wMztcbiAgICBjb25zdCByID0gMTM1ICogTWF0aC5taW4odGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpIC8gNjgwICogcHVsc2U7XG4gICAgdGhpcy5nZnhCYWNrLmxpbmVTdHlsZSgyLCAweDRhZGU4MCwgMC4yMik7XG4gICAgdGhpcy5nZnhCYWNrLnN0cm9rZUNpcmNsZShjeCArIDEyLCBjeSAtIDYsIHIpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V29ybGRPdmVybGF5cygpOiB2b2lkIHtcbiAgICB0aGlzLmdmeEJhY2suY2xlYXIoKTtcbiAgICB0aGlzLmdmeEZyb250LmNsZWFyKCk7XG5cbiAgICAvLyAxLiBTdWJ0bGUgdHdpbmtsaW5nIHN0YXJzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy53b3JsZFRvU2NyZWVuKHMueCAqIDAuNywgcy55ICogMC43KTtcbiAgICAgIGNvbnN0IHR3ID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMS43ICsgcy50d2lua2xlUGhhc2UpO1xuICAgICAgdGhpcy5nZnhCYWNrLmZpbGxTdHlsZSgweGY4ZWRlZCwgcy5hbHBoYSAqIHR3KTtcbiAgICAgIHRoaXMuZ2Z4QmFjay5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHMucik7XG4gICAgfVxuXG4gICAgLy8gMi4gU3RhZ2UgMyBQcm90b3BsYW5ldGFyeSBEdXN0IENsb3VkcyAoYmVoaW5kIGxvYmVzKVxuICAgIGZvciAoY29uc3QgY2xvdWQgb2YgdGhpcy5taXNzaW9uLmR1c3RDbG91ZHMpIHtcbiAgICAgIGNvbnN0IGNQdCA9IHRoaXMud29ybGRUb1NjcmVlbihjbG91ZC54LCBjbG91ZC55KTtcbiAgICAgIGNvbnN0IHIgPSBjbG91ZC5yYWRpdXMgKiB0aGlzLnZpZXdTY2FsZTtcbiAgICAgIC8vIExheWVyZWQgc29mdCBjcmltc29uLXBsdW0gbmVidWxhciBoYXplXG4gICAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKDB4NmIyMDMwLCAwLjE0KTtcbiAgICAgIHRoaXMuZ2Z4QmFjay5maWxsQ2lyY2xlKGNQdC54LCBjUHQueSwgcik7XG4gICAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKDB4OGIxZTI0LCAwLjE2KTtcbiAgICAgIHRoaXMuZ2Z4QmFjay5maWxsQ2lyY2xlKGNQdC54IC0gciAqIDAuMTIsIGNQdC55ICsgciAqIDAuMDYsIHIgKiAwLjc0KTtcbiAgICAgIHRoaXMuZ2Z4QmFjay5maWxsU3R5bGUoMHhiMjIyMjIsIDAuMTIpO1xuICAgICAgdGhpcy5nZnhCYWNrLmZpbGxDaXJjbGUoY1B0LnggKyByICogMC4xLCBjUHQueSAtIHIgKiAwLjA4LCByICogMC40OCk7XG4gICAgICB0aGlzLmdmeEJhY2subGluZVN0eWxlKDEuNSwgMHhkOTdhN2EsIDAuMjgpO1xuICAgICAgdGhpcy5nZnhCYWNrLnN0cm9rZUNpcmNsZShjUHQueCwgY1B0LnksIHIpO1xuICAgIH1cblxuICAgIC8vIDMuIFN0YWdlIDIgU29sYXIgV2luZCBTdHJlYWtzXG4gICAgY29uc3QgaGFzV2luZCA9IHRoaXMubWlzc2lvbi5zb2xhcldpbmQueCAhPT0gMCB8fCB0aGlzLm1pc3Npb24uc29sYXJXaW5kLnkgIT09IDA7XG4gICAgaWYgKGhhc1dpbmQpIHtcbiAgICAgIGNvbnN0IHdNYWcgPSBNYXRoLmh5cG90KHRoaXMubWlzc2lvbi5zb2xhcldpbmQueCwgdGhpcy5taXNzaW9uLnNvbGFyV2luZC55KTtcbiAgICAgIGNvbnN0IHV4ID0gdGhpcy5taXNzaW9uLnNvbGFyV2luZC54IC8gd01hZztcbiAgICAgIGNvbnN0IHV5ID0gdGhpcy5taXNzaW9uLnNvbGFyV2luZC55IC8gd01hZztcbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLndpbmRTdHJlYWtzKSB7XG4gICAgICAgIGNvbnN0IHAxID0gdGhpcy53b3JsZFRvU2NyZWVuKHMueCwgcy55KTtcbiAgICAgICAgY29uc3QgcDIgPSB0aGlzLndvcmxkVG9TY3JlZW4ocy54ICsgdXggKiBzLmxlbiwgcy55ICsgdXkgKiBzLmxlbik7XG4gICAgICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUoMS41LCAweDVlZWFkNCwgcy5hbHBoYSk7XG4gICAgICAgIHRoaXMuZ2Z4QmFjay5saW5lQmV0d2VlbihwMS54LCBwMS55LCBwMi54LCBwMi55KTtcbiAgICAgIH1cblxuICAgICAgLy8gU3BlY3Ryb21ldGVyIFRpZXIgMzogYm9sZCB3aW5kIHZlY3RvciBhcnJvd3NcbiAgICAgIGlmICh0aGlzLnNhdmVSZWY/LnVwZ3JhZGVzPy52ZWN0b3JzKSB7XG4gICAgICAgIGZvciAoY29uc3Qgd3ggb2YgWy0xNjAsIDAsIDE0MF0pIHtcbiAgICAgICAgICBjb25zdCBhMSA9IHRoaXMud29ybGRUb1NjcmVlbih3eCwgLTE0MCk7XG4gICAgICAgICAgY29uc3QgYTIgPSB0aGlzLndvcmxkVG9TY3JlZW4od3ggKyB1eCAqIDM2LCAtMTQwICsgdXkgKiAzNik7XG4gICAgICAgICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMiwgMHg1ZWVhZDQsIDAuNyk7XG4gICAgICAgICAgdGhpcy5nZnhGcm9udC5saW5lQmV0d2VlbihhMS54LCBhMS55LCBhMi54LCBhMi55KTtcbiAgICAgICAgICB0aGlzLmdmeEZyb250LmZpbGxTdHlsZSgweDVlZWFkNCwgMC44KTtcbiAgICAgICAgICB0aGlzLmdmeEZyb250LmZpbGxDaXJjbGUoYTIueCwgYTIueSwgMy41KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldFNjcmVlbiA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLm1pc3Npb24udGFyZ2V0UG9zLngsIHRoaXMubWlzc2lvbi50YXJnZXRQb3MueSk7XG5cbiAgICAvLyA0LiBTcGVjdHJvbWV0ZXIgVGllciAzOiBHcmF2aXRhdGlvbmFsIGNvbnRvdXIgcmluZ3NcbiAgICBpZiAodGhpcy5zYXZlUmVmPy51cGdyYWRlcz8udmVjdG9ycykge1xuICAgICAgZm9yIChjb25zdCBtdWx0IG9mIFsxLjgsIDIuNSwgMy4yXSkge1xuICAgICAgICB0aGlzLmdmeEJhY2subGluZVN0eWxlKDEsIDB4NWVlYWQ0LCAwLjE2KTtcbiAgICAgICAgdGhpcy5nZnhCYWNrLnN0cm9rZUNpcmNsZShcbiAgICAgICAgICB0YXJnZXRTY3JlZW4ueCxcbiAgICAgICAgICB0YXJnZXRTY3JlZW4ueSxcbiAgICAgICAgICB0aGlzLm1pc3Npb24udGFyZ2V0UmFkaXVzICogbXVsdCAqIHRoaXMudmlld1NjYWxlXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gU29mdCBHcmVlbiAvIFJlZCAvIEFtYmVyIFJlYWwtVGltZSBDb250YWN0IFJpbmcgYXJvdW5kIFRhcmdldCBMb2JlXG4gICAgY29uc3QgbGl2ZVNwZWVkID0gc3BlZWRNc0Zyb21WZWwodGhpcy5ib2R5LnZ4LCB0aGlzLmJvZHkudnkpO1xuICAgIGxldCByaW5nQ29sb3IgPSAweDRhZGU4MDsgLy8gc29mdCBncmVlblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYWltaW5nJykge1xuICAgICAgaWYgKHRoaXMucHJlZGljdGlvbi5vdXRjb21lICE9PSAnaGl0Jykge1xuICAgICAgICByaW5nQ29sb3IgPSAweGZiYmYyNDsgLy8gYW1iZXIgKG9yYml0L21pc3MpXG4gICAgICB9IGVsc2UgaWYgKHRoaXMucHJlZGljdGlvbi5pbXBhY3RTcGVlZE1zID49IFNBRkVfSU1QQUNUX1NQRUVEX01TKSB7XG4gICAgICAgIHJpbmdDb2xvciA9IDB4Zjg3MTcxOyAvLyBzb2Z0IHJlZCAoc2hhdHRlcilcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmbHlpbmcnKSB7XG4gICAgICByaW5nQ29sb3IgPSBsaXZlU3BlZWQgPCBTQUZFX0lNUEFDVF9TUEVFRF9NUyA/IDB4NGFkZTgwIDogMHhmODcxNzE7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc2hhdHRlcmVkJykge1xuICAgICAgcmluZ0NvbG9yID0gMHhmODcxNzE7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnb3JiaXRpbmcnIHx8IHRoaXMucGhhc2UgPT09ICdtaXNzZWQnKSB7XG4gICAgICByaW5nQ29sb3IgPSAweGZiYmYyNDtcbiAgICB9XG5cbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMy40KSAqIDAuMDQ1O1xuICAgIGNvbnN0IGJhc2VSaW5nUiA9ICh0aGlzLm1pc3Npb24udGFyZ2V0UmFkaXVzICsgMTMpICogdGhpcy52aWV3U2NhbGUgKiBwdWxzZTtcbiAgICB0aGlzLmdmeEJhY2subGluZVN0eWxlKDcsIHJpbmdDb2xvciwgMC4xNCk7XG4gICAgdGhpcy5nZnhCYWNrLnN0cm9rZUNpcmNsZSh0YXJnZXRTY3JlZW4ueCwgdGFyZ2V0U2NyZWVuLnksIGJhc2VSaW5nUiArIDMpO1xuICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUoMi41LCByaW5nQ29sb3IsIDAuNzIpO1xuICAgIHRoaXMuZ2Z4QmFjay5zdHJva2VDaXJjbGUodGFyZ2V0U2NyZWVuLngsIHRhcmdldFNjcmVlbi55LCBiYXNlUmluZ1IpO1xuXG4gICAgLy8gNi4gUHJlZGljdGVkIFRyYWplY3RvcnkgQ3VydmUgd2hpbGUgQWltaW5nXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdhaW1pbmcnICYmIHRoaXMucHJlZGljdGlvbi5wb2ludHMubGVuZ3RoID4gMSkge1xuICAgICAgY29uc3QgZnVsbFBhdGggPSBCb29sZWFuKHRoaXMuc2F2ZVJlZj8udXBncmFkZXM/LnRyYWplY3RvcnkpO1xuICAgICAgY29uc3QgbWF4UHRzID0gZnVsbFBhdGhcbiAgICAgICAgPyB0aGlzLnByZWRpY3Rpb24ucG9pbnRzLmxlbmd0aFxuICAgICAgICA6IE1hdGgubWF4KDEwLCBNYXRoLmZsb29yKHRoaXMucHJlZGljdGlvbi5wb2ludHMubGVuZ3RoICogMC41NSkpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IG1heFB0czsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy53b3JsZFRvU2NyZWVuKHRoaXMucHJlZGljdGlvbi5wb2ludHNbaV0ueCwgdGhpcy5wcmVkaWN0aW9uLnBvaW50c1tpXS55KTtcbiAgICAgICAgY29uc3QgZmFkZSA9IDEgLSBpIC8gTWF0aC5tYXgoMSwgbWF4UHRzKTtcbiAgICAgICAgY29uc3QgZG90QWxwaGEgPSBmdWxsUGF0aCA/IDAuMzUgKyAwLjU1ICogZmFkZSA6IDAuMTUgKyAwLjcyICogZmFkZTtcbiAgICAgICAgdGhpcy5nZnhGcm9udC5maWxsU3R5bGUocmluZ0NvbG9yLCBkb3RBbHBoYSk7XG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbENpcmNsZShwdC54LCBwdC55LCBpICUgMyA9PT0gMCA/IDMuMiA6IDIuMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExhdW5jaCBkaXJlY3Rpb24gYXJyb3cgYXQgc21hbGwgbG9iZVxuICAgICAgY29uc3Qgc21hbGxQdCA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLmJvZHkueCwgdGhpcy5ib2R5LnkpO1xuICAgICAgY29uc3QgcmFkID0gKHRoaXMuYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IGFycm93TGVuID0gKDI2ICsgdGhpcy52ZWxvY2l0eU1zICogMTApICogdGhpcy52aWV3U2NhbGU7XG4gICAgICBjb25zdCB0aXBYID0gc21hbGxQdC54ICsgTWF0aC5jb3MocmFkKSAqIGFycm93TGVuO1xuICAgICAgY29uc3QgdGlwWSA9IHNtYWxsUHQueSAtIE1hdGguc2luKHJhZCkgKiBhcnJvd0xlbjtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZVN0eWxlKDIuNSwgcmluZ0NvbG9yLCAwLjg1KTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZUJldHdlZW4oc21hbGxQdC54LCBzbWFsbFB0LnksIHRpcFgsIHRpcFkpO1xuICAgICAgdGhpcy5nZnhGcm9udC5maWxsU3R5bGUocmluZ0NvbG9yLCAwLjkyKTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbENpcmNsZSh0aXBYLCB0aXBZLCA0LjIpO1xuXG4gICAgICAvLyBDb250YWN0IHBvaW50IG1hcmtlciB3aGVuIFNwZWN0cm9tZXRlciBUaWVyIDEgaXMgYWN0aXZlXG4gICAgICBpZiAoZnVsbFBhdGggJiYgdGhpcy5wcmVkaWN0aW9uLmhpdFBvaW50KSB7XG4gICAgICAgIGNvbnN0IGhwID0gdGhpcy53b3JsZFRvU2NyZWVuKHRoaXMucHJlZGljdGlvbi5oaXRQb2ludC54LCB0aGlzLnByZWRpY3Rpb24uaGl0UG9pbnQueSk7XG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZVN0eWxlKDIsIHJpbmdDb2xvciwgMC45KTtcbiAgICAgICAgdGhpcy5nZnhGcm9udC5zdHJva2VDaXJjbGUoaHAueCwgaHAueSwgOSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNy4gTGl2ZSBGbGlnaHQgLyBPcmJpdGFsIFRyYWlsXG4gICAgaWYgKHRoaXMudHJhaWxQb2ludHMubGVuZ3RoID4gMSAmJiB0aGlzLnBoYXNlICE9PSAnYWltaW5nJykge1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCB0aGlzLnRyYWlsUG9pbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHAxID0gdGhpcy53b3JsZFRvU2NyZWVuKHRoaXMudHJhaWxQb2ludHNbaSAtIDFdLngsIHRoaXMudHJhaWxQb2ludHNbaSAtIDFdLnkpO1xuICAgICAgICBjb25zdCBwMiA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLnRyYWlsUG9pbnRzW2ldLngsIHRoaXMudHJhaWxQb2ludHNbaV0ueSk7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAvIHRoaXMudHJhaWxQb2ludHMubGVuZ3RoKSAqIDAuNjU7XG4gICAgICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUoMi4yLCByaW5nQ29sb3IsIGEpO1xuICAgICAgICB0aGlzLmdmeEJhY2subGluZUJldHdlZW4ocDEueCwgcDEueSwgcDIueCwgcDIueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gU29mdCBDcnlzdGFsbGluZSBOZWNrIEdsb3cgb24gSW50YWN0IFNub3dtYW4gTWVyZ2VcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ21lcmdlZCcgJiYgdGhpcy5tZXJnZUdsb3dBbHBoYSA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IG5lY2tYID0gKHRoaXMuYm9keS54ICsgdGhpcy5taXNzaW9uLnRhcmdldFBvcy54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG5lY2tZID0gKHRoaXMuYm9keS55ICsgdGhpcy5taXNzaW9uLnRhcmdldFBvcy55KSAqIDAuNTtcbiAgICAgIGNvbnN0IG5lY2tQdCA9IHRoaXMud29ybGRUb1NjcmVlbihuZWNrWCwgbmVja1kpO1xuICAgICAgdGhpcy5nZnhGcm9udC5maWxsU3R5bGUoMHg0YWRlODAsIHRoaXMubWVyZ2VHbG93QWxwaGEgKiAwLjM1KTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbENpcmNsZShuZWNrUHQueCwgbmVja1B0LnksIDM4ICogdGhpcy52aWV3U2NhbGUpO1xuICAgICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMi41LCAweGE3ZjNkMCwgdGhpcy5tZXJnZUdsb3dBbHBoYSAqIDAuOCk7XG4gICAgICB0aGlzLmdmeEZyb250LnN0cm9rZUNpcmNsZShuZWNrUHQueCwgbmVja1B0LnksICgyOCArICgxIC0gdGhpcy5tZXJnZUdsb3dBbHBoYSkgKiA0NSkgKiB0aGlzLnZpZXdTY2FsZSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBNaXNzaW9uQ29uZmlnLCBUcmFqZWN0b3J5UHJlZGljdGlvbiwgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG4vLyBTY2FsZTogMS4wIG0vcyA9IDQ4IHZpcnR1YWwgd29ybGQgdW5pdHMgcGVyIHNlY29uZFxuZXhwb3J0IGNvbnN0IFVOSVRTX1BFUl9NUyA9IDQ4O1xuZXhwb3J0IGNvbnN0IEZJWEVEX0RUID0gMSAvIDYwO1xuY29uc3QgU09GVEVOSU5HX1NRID0gOTAwOyAvLyBwcmV2ZW50cyBncmF2aXR5IHNpbmd1bGFyaXRpZXNcblxuZXhwb3J0IGludGVyZmFjZSBCb2R5U3RhdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjsgLy8gd29ybGQgdW5pdHMgLyBzXG4gIHZ5OiBudW1iZXI7IC8vIHdvcmxkIHVuaXRzIC8gc1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGF1bmNoVmVsb2NpdHlWZWN0b3Ioc3BlZWRNczogbnVtYmVyLCBhbmdsZURlZzogbnVtYmVyKTogVmVjMiB7XG4gIGNvbnN0IHJhZCA9IChhbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAvLyBQb3NpdGl2ZSBhbmdsZURlZyB0aWx0cyB1cHdhcmQgb24gc2NyZWVuIChuZWdhdGl2ZSBZKVxuICByZXR1cm4ge1xuICAgIHg6IE1hdGguY29zKHJhZCkgKiBzcGVlZE1zICogVU5JVFNfUEVSX01TLFxuICAgIHk6IC1NYXRoLnNpbihyYWQpICogc3BlZWRNcyAqIFVOSVRTX1BFUl9NUyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNwZWVkTXNGcm9tVmVsKHZ4OiBudW1iZXIsIHZ5OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5oeXBvdCh2eCwgdnkpIC8gVU5JVFNfUEVSX01TO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RHVzdERyYWdBdCh4OiBudW1iZXIsIHk6IG51bWJlciwgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyk6IG51bWJlciB7XG4gIGxldCB0b3RhbERyYWcgPSAwO1xuICBmb3IgKGNvbnN0IGNsb3VkIG9mIG1pc3Npb24uZHVzdENsb3Vkcykge1xuICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHggLSBjbG91ZC54LCB5IC0gY2xvdWQueSk7XG4gICAgaWYgKGQgPCBjbG91ZC5yYWRpdXMpIHtcbiAgICAgIC8vIFNtb290aCBiZWxsIHByb2ZpbGU6IGRlbnNlciBhdCBjZW50ZXIsIHNvZnRlciBhdCBlZGdlXG4gICAgICBjb25zdCBub3JtID0gMSAtIGQgLyBjbG91ZC5yYWRpdXM7XG4gICAgICB0b3RhbERyYWcgKz0gY2xvdWQuZHJhZyAqICgwLjM1ICsgMC42NSAqIG5vcm0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gdG90YWxEcmFnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RlcExvYmVQaHlzaWNzKGJvZHk6IEJvZHlTdGF0ZSwgbWlzc2lvbjogTWlzc2lvbkNvbmZpZywgZHQ6IG51bWJlcik6IHtcbiAgaW5EdXN0OiBib29sZWFuO1xuICBkaXN0VG9UYXJnZXQ6IG51bWJlcjtcbiAgc3BlZWRNczogbnVtYmVyO1xufSB7XG4gIGNvbnN0IGR4ID0gbWlzc2lvbi50YXJnZXRQb3MueCAtIGJvZHkueDtcbiAgY29uc3QgZHkgPSBtaXNzaW9uLnRhcmdldFBvcy55IC0gYm9keS55O1xuICBjb25zdCBkaXN0U3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpO1xuXG4gIC8vIEdyYXZpdGF0aW9uYWwgcHVsbCBmcm9tIHRoZSBsYXJnZXIgdGFyZ2V0IGxvYmVcbiAgY29uc3QgaW52RGlzdCA9IGRpc3QgPiAwLjAwMSA/IDEgLyBkaXN0IDogMDtcbiAgY29uc3QgZ3JhdkFjY2VsID0gbWlzc2lvbi5ncmF2aXR5U3RyZW5ndGggLyAoZGlzdFNxICsgU09GVEVOSU5HX1NRKTtcbiAgY29uc3QgYXhHcmF2ID0gZHggKiBpbnZEaXN0ICogZ3JhdkFjY2VsO1xuICBjb25zdCBheUdyYXYgPSBkeSAqIGludkRpc3QgKiBncmF2QWNjZWw7XG5cbiAgLy8gU29sYXIgd2luZCBkcmlmdCAoY29uZmlndXJlZCBpbiBtL3MgcGVyIHNlY29uZClcbiAgY29uc3QgYXhXaW5kID0gbWlzc2lvbi5zb2xhcldpbmQueCAqIFVOSVRTX1BFUl9NUztcbiAgY29uc3QgYXlXaW5kID0gbWlzc2lvbi5zb2xhcldpbmQueSAqIFVOSVRTX1BFUl9NUztcblxuICBib2R5LnZ4ICs9IChheEdyYXYgKyBheFdpbmQpICogZHQ7XG4gIGJvZHkudnkgKz0gKGF5R3JhdiArIGF5V2luZCkgKiBkdDtcblxuICAvLyBQcm90b3BsYW5ldGFyeSBkdXN0IGNsb3VkIGRyYWdcbiAgY29uc3QgZHJhZyA9IGdldER1c3REcmFnQXQoYm9keS54LCBib2R5LnksIG1pc3Npb24pO1xuICBpZiAoZHJhZyA+IDApIHtcbiAgICBjb25zdCBkYW1wID0gTWF0aC5leHAoLWRyYWcgKiBkdCk7XG4gICAgYm9keS52eCAqPSBkYW1wO1xuICAgIGJvZHkudnkgKj0gZGFtcDtcbiAgfVxuXG4gIGJvZHkueCArPSBib2R5LnZ4ICogZHQ7XG4gIGJvZHkueSArPSBib2R5LnZ5ICogZHQ7XG5cbiAgY29uc3QgbmV3RGlzdCA9IE1hdGguaHlwb3QobWlzc2lvbi50YXJnZXRQb3MueCAtIGJvZHkueCwgbWlzc2lvbi50YXJnZXRQb3MueSAtIGJvZHkueSk7XG4gIHJldHVybiB7XG4gICAgaW5EdXN0OiBkcmFnID4gMC4wMSxcbiAgICBkaXN0VG9UYXJnZXQ6IG5ld0Rpc3QsXG4gICAgc3BlZWRNczogc3BlZWRNc0Zyb21WZWwoYm9keS52eCwgYm9keS52eSksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwcmVkaWN0VHJhamVjdG9yeShcbiAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyxcbiAgc3BlZWRNczogbnVtYmVyLFxuICBhbmdsZURlZzogbnVtYmVyLFxuICBtYXhTdGVwcyA9IDQ4MFxuKTogVHJhamVjdG9yeVByZWRpY3Rpb24ge1xuICBjb25zdCB2ZWwgPSBsYXVuY2hWZWxvY2l0eVZlY3RvcihzcGVlZE1zLCBhbmdsZURlZyk7XG4gIGNvbnN0IGJvZHk6IEJvZHlTdGF0ZSA9IHtcbiAgICB4OiBtaXNzaW9uLnNtYWxsU3RhcnQueCxcbiAgICB5OiBtaXNzaW9uLnNtYWxsU3RhcnQueSxcbiAgICB2eDogdmVsLngsXG4gICAgdnk6IHZlbC55LFxuICB9O1xuXG4gIGNvbnN0IHBvaW50czogVmVjMltdID0gW3sgeDogYm9keS54LCB5OiBib2R5LnkgfV07XG4gIGNvbnN0IGNvbnRhY3REaXN0ID0gbWlzc2lvbi5zbWFsbFJhZGl1cyArIG1pc3Npb24udGFyZ2V0UmFkaXVzIC0gNDtcbiAgbGV0IG1pbkRpc3QgPSBNYXRoLmh5cG90KG1pc3Npb24udGFyZ2V0UG9zLnggLSBib2R5LngsIG1pc3Npb24udGFyZ2V0UG9zLnkgLSBib2R5LnkpO1xuICBsZXQgc3dlcHRBbmdsZSA9IDA7XG4gIGxldCBwcmV2VGhldGEgPSBNYXRoLmF0YW4yKGJvZHkueSAtIG1pc3Npb24udGFyZ2V0UG9zLnksIGJvZHkueCAtIG1pc3Npb24udGFyZ2V0UG9zLngpO1xuXG4gIGZvciAobGV0IGkgPSAxOyBpIDw9IG1heFN0ZXBzOyBpKyspIHtcbiAgICBjb25zdCByZXMgPSBzdGVwTG9iZVBoeXNpY3MoYm9keSwgbWlzc2lvbiwgRklYRURfRFQpO1xuICAgIGlmIChyZXMuZGlzdFRvVGFyZ2V0IDwgbWluRGlzdCkgbWluRGlzdCA9IHJlcy5kaXN0VG9UYXJnZXQ7XG5cbiAgICBpZiAoaSAlIDQgPT09IDApIHtcbiAgICAgIHBvaW50cy5wdXNoKHsgeDogYm9keS54LCB5OiBib2R5LnkgfSk7XG4gICAgfVxuXG4gICAgLy8gVHJhY2sgb3JiaXRhbCBzd2VlcCBhcm91bmQgdGFyZ2V0XG4gICAgY29uc3QgdGhldGEgPSBNYXRoLmF0YW4yKGJvZHkueSAtIG1pc3Npb24udGFyZ2V0UG9zLnksIGJvZHkueCAtIG1pc3Npb24udGFyZ2V0UG9zLngpO1xuICAgIGxldCBkVGhldGEgPSB0aGV0YSAtIHByZXZUaGV0YTtcbiAgICBpZiAoZFRoZXRhID4gTWF0aC5QSSkgZFRoZXRhIC09IE1hdGguUEkgKiAyO1xuICAgIGlmIChkVGhldGEgPCAtTWF0aC5QSSkgZFRoZXRhICs9IE1hdGguUEkgKiAyO1xuICAgIHN3ZXB0QW5nbGUgKz0gTWF0aC5hYnMoZFRoZXRhKTtcbiAgICBwcmV2VGhldGEgPSB0aGV0YTtcblxuICAgIGlmIChyZXMuZGlzdFRvVGFyZ2V0IDw9IGNvbnRhY3REaXN0KSB7XG4gICAgICBwb2ludHMucHVzaCh7IHg6IGJvZHkueCwgeTogYm9keS55IH0pO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcG9pbnRzLFxuICAgICAgICBvdXRjb21lOiAnaGl0JyxcbiAgICAgICAgaW1wYWN0U3BlZWRNczogcmVzLnNwZWVkTXMsXG4gICAgICAgIG1pbkRpc3Q6IHJlcy5kaXN0VG9UYXJnZXQsXG4gICAgICAgIGhpdFBvaW50OiB7IHg6IGJvZHkueCwgeTogYm9keS55IH0sXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIE91dCBvZiBwbGF5YWJsZSBzZWN0b3JcbiAgICBpZiAoTWF0aC5hYnMoYm9keS54KSA+IDU2MCB8fCBNYXRoLmFicyhib2R5LnkpID4gMzYwKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBwb2ludHMsXG4gICAgICAgIG91dGNvbWU6IHN3ZXB0QW5nbGUgPiAxLjYgPyAnb3JiaXQnIDogJ21pc3MnLFxuICAgICAgICBpbXBhY3RTcGVlZE1zOiByZXMuc3BlZWRNcyxcbiAgICAgICAgbWluRGlzdCxcbiAgICAgICAgaGl0UG9pbnQ6IG51bGwsXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcG9pbnRzLFxuICAgIG91dGNvbWU6IHN3ZXB0QW5nbGUgPiAxLjQgfHwgbWluRGlzdCA8IGNvbnRhY3REaXN0ICogMi40ID8gJ29yYml0JyA6ICdtaXNzJyxcbiAgICBpbXBhY3RTcGVlZE1zOiBzcGVlZE1zRnJvbVZlbChib2R5LnZ4LCBib2R5LnZ5KSxcbiAgICBtaW5EaXN0LFxuICAgIGhpdFBvaW50OiBudWxsLFxuICB9O1xufVxuIiwgImltcG9ydCB7IENPTkNFUFRTLCBNSVNTSU9OUywgU0FGRV9JTVBBQ1RfU1BFRURfTVMsIFNQRUNUUk9NRVRFUl9VUEdSQURFUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHREaWFsb2d1ZSxcbiAgTWlzc2lvbkNvbmZpZyxcbiAgT3V0Y29tZUtpbmQsXG4gIFNhdmVEYXRhLFxuICBTaW1QaGFzZSxcbiAgU3BlY3Ryb21ldGVyVXBncmFkZSxcbiAgVHJhamVjdG9yeVByZWRpY3Rpb24sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25WZWxvY2l0eUNoYW5nZTogKHY6IG51bWJlcikgPT4gdm9pZDtcbiAgb25BbmdsZUNoYW5nZTogKGRlZzogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxhdW5jaDogKCkgPT4gdm9pZDtcbiAgb25SZXRyeTogKCkgPT4gdm9pZDtcbiAgb25OZXh0TWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RNaXNzaW9uOiAoaWQ6IG51bWJlcikgPT4gdm9pZDtcbiAgb25CdXlVcGdyYWRlOiAoaWQ6IFNwZWN0cm9tZXRlclVwZ3JhZGVbJ2lkJ10pID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25EaWFsb2d1ZURpc21pc3NlZDogKCkgPT4gdm9pZDtcbn1cblxuZnVuY3Rpb24gZWw8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gIGNvbnN0IG5vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghbm9kZSkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIFVJIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBub2RlIGFzIFQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGVsPEhUTUxEaXZFbGVtZW50PigndGl0bGUtb3ZlcmxheScpO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RhcnQnKTtcbiAgcHJpdmF0ZSB0aXRsZUNvbnRyb2xzSGludCA9IGVsPEhUTUxEaXZFbGVtZW50PigndGl0bGUtY29udHJvbHMtaGludCcpO1xuXG4gIHByaXZhdGUgdWlSb290ID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd1aS1yb290Jyk7XG4gIHByaXZhdGUgaHVkU3RhZ2VUYWcgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtc3RhZ2UtdGFnJyk7XG4gIHByaXZhdGUgaHVkTWlzc2lvbk51bSA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1taXNzaW9uLW51bScpO1xuICBwcml2YXRlIGh1ZE1pc3Npb25UaXRsZSA9IGVsPEhUTUxEaXZFbGVtZW50PignaHVkLW1pc3Npb24tdGl0bGUnKTtcbiAgcHJpdmF0ZSBodWRNaXNzaW9uT2JqID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdodWQtbWlzc2lvbi1vYmonKTtcbiAgcHJpdmF0ZSBodWRTY2llbmNlID0gZWw8SFRNTFNwYW5FbGVtZW50PignaHVkLXNjaWVuY2UnKTtcblxuICBwcml2YXRlIGJ0blNwZWN0cm9tZXRlciA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNwZWN0cm9tZXRlcicpO1xuICBwcml2YXRlIGJ0blN0YWdlcyA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YWdlcycpO1xuICBwcml2YXRlIGJ0bk11dGUgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tdXRlJyk7XG5cbiAgcHJpdmF0ZSB0ZWxlbWV0cnlCYW5uZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3RlbGVtZXRyeS1iYW5uZXInKTtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlEb3QgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd0ZWxlbWV0cnktZG90Jyk7XG4gIHByaXZhdGUgdGVsZW1ldHJ5VGV4dCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3RlbGVtZXRyeS10ZXh0Jyk7XG5cbiAgcHJpdmF0ZSB2ZWxvY2l0eUdyb3VwID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd2ZWxvY2l0eS1ncm91cCcpO1xuICBwcml2YXRlIHNsaWRlclZlbG9jaXR5ID0gZWw8SFRNTElucHV0RWxlbWVudD4oJ3NsaWRlci12ZWxvY2l0eScpO1xuICBwcml2YXRlIHZhbFZlbG9jaXR5ID0gZWw8SFRNTFNwYW5FbGVtZW50PigndmFsLXZlbG9jaXR5Jyk7XG5cbiAgcHJpdmF0ZSBzbGlkZXJBbmdsZSA9IGVsPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItYW5nbGUnKTtcbiAgcHJpdmF0ZSB2YWxBbmdsZSA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1hbmdsZScpO1xuXG4gIHByaXZhdGUgYnRuTGF1bmNoID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbGF1bmNoJyk7XG4gIHByaXZhdGUgYnRuUmV0cnkgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXRyeScpO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3R1dG9yaWFsLWJhbm5lcicpO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcFRhZyA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3R1dG9yaWFsLXN0ZXAtdGFnJyk7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwVGV4dCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3R1dG9yaWFsLXN0ZXAtdGV4dCcpO1xuXG4gIHByaXZhdGUgZGlhbG9ndWVNb2RhbCA9IGVsPEhUTUxEaXZFbGVtZW50PignZGlhbG9ndWUtbW9kYWwnKTtcbiAgcHJpdmF0ZSBkaWFsb2d1ZUtpY2tlciA9IGVsPEhUTUxEaXZFbGVtZW50PignZGlhbG9ndWUta2lja2VyJyk7XG4gIHByaXZhdGUgZGlhbG9ndWVUaXRsZSA9IGVsPEhUTUxIZWFkaW5nRWxlbWVudD4oJ2RpYWxvZ3VlLXRpdGxlJyk7XG4gIHByaXZhdGUgZGlhbG9ndWVCb2R5ID0gZWw8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdkaWFsb2d1ZS1ib2R5Jyk7XG4gIHByaXZhdGUgZGlhbG9ndWVHbG9zc2FyeSA9IGVsPEhUTUxEaXZFbGVtZW50PignZGlhbG9ndWUtZ2xvc3NhcnknKTtcbiAgcHJpdmF0ZSBidG5EaWFsb2d1ZU9rID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZGlhbG9ndWUtb2snKTtcblxuICBwcml2YXRlIG91dGNvbWVNb2RhbCA9IGVsPEhUTUxEaXZFbGVtZW50Pignb3V0Y29tZS1tb2RhbCcpO1xuICBwcml2YXRlIG91dGNvbWVLaWNrZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ291dGNvbWUta2lja2VyJyk7XG4gIHByaXZhdGUgb3V0Y29tZVRpdGxlID0gZWw8SFRNTEhlYWRpbmdFbGVtZW50Pignb3V0Y29tZS10aXRsZScpO1xuICBwcml2YXRlIG91dGNvbWVCb2R5ID0gZWw8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdvdXRjb21lLWJvZHknKTtcbiAgcHJpdmF0ZSBvdXRjb21lU3BlZWQgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdvdXRjb21lLXNwZWVkJyk7XG4gIHByaXZhdGUgb3V0Y29tZVNjaWVuY2UgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdvdXRjb21lLXNjaWVuY2UnKTtcbiAgcHJpdmF0ZSBvdXRjb21lRmFjdCA9IGVsPEhUTUxEaXZFbGVtZW50Pignb3V0Y29tZS1mYWN0Jyk7XG4gIHByaXZhdGUgYnRuT3V0Y29tZVJldHJ5ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tb3V0Y29tZS1yZXRyeScpO1xuICBwcml2YXRlIGJ0bk91dGNvbWVOZXh0ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tb3V0Y29tZS1uZXh0Jyk7XG5cbiAgcHJpdmF0ZSBzcGVjdHJvbWV0ZXJNb2RhbCA9IGVsPEhUTUxEaXZFbGVtZW50Pignc3BlY3Ryb21ldGVyLW1vZGFsJyk7XG4gIHByaXZhdGUgdXBncmFkZUxpc3QgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3VwZ3JhZGUtbGlzdCcpO1xuICBwcml2YXRlIGJ0blNwZWN0cm9tZXRlckNsb3NlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3BlY3Ryb21ldGVyLWNsb3NlJyk7XG5cbiAgcHJpdmF0ZSBtaXNzaW9uc01vZGFsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdtaXNzaW9ucy1tb2RhbCcpO1xuICBwcml2YXRlIG1pc3Npb25HcmlkID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdtaXNzaW9uLWdyaWQnKTtcbiAgcHJpdmF0ZSBidG5NaXNzaW9uc0Nsb3NlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbWlzc2lvbnMtY2xvc2UnKTtcblxuICBwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuXG4gICAgLy8gQ29hcnNlLXBvaW50ZXIgY29weSBmb3IgbW9iaWxlXG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy50aXRsZUNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9ICdEcmFnIHRvIGFpbSBvciBzbGlkZSBjb250cm9scyBcdTIwMjIgVGFwIExhdW5jaCB0byBtZXJnZSc7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKSk7XG4gICAgdGhpcy5zbGlkZXJWZWxvY2l0eS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHYgPSBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyVmVsb2NpdHkudmFsdWUpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25WZWxvY2l0eUNoYW5nZSh2KTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckFuZ2xlLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgYSA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJBbmdsZS52YWx1ZSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkFuZ2xlQ2hhbmdlKGEpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25MYXVuY2goKSk7XG4gICAgdGhpcy5idG5SZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmV0cnkoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgdGhpcy5idG5EaWFsb2d1ZU9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlRGlhbG9ndWUoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRGlhbG9ndWVEaXNtaXNzZWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuT3V0Y29tZVJldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlT3V0Y29tZSgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXRyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5PdXRjb21lTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZU91dGNvbWUoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dE1pc3Npb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3BlY3Ryb21ldGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5taXNzaW9uc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zcGVjdHJvbWV0ZXJNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blNwZWN0cm9tZXRlckNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zcGVjdHJvbWV0ZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhZ2VzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zcGVjdHJvbWV0ZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubWlzc2lvbnNNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bk1pc3Npb25zQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1pc3Npb25zTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gIH1cblxuICBzZXRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSAhcmVhZHk7XG4gIH1cblxuICBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50ZWxlbWV0cnlCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhpZGVBbGxNb2RhbHMoKTtcbiAgfVxuXG4gIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRlbGVtZXRyeUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVBbGxNb2RhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5kaWFsb2d1ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMub3V0Y29tZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3BlY3Ryb21ldGVyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5taXNzaW9uc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgaXNBbnlNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIChcbiAgICAgICF0aGlzLmRpYWxvZ3VlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMub3V0Y29tZU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLnNwZWN0cm9tZXRlck1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLm1pc3Npb25zTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBzZXRNaXNzaW9uSGVhZGVyKG1pc3Npb246IE1pc3Npb25Db25maWcsIHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5odWRTdGFnZVRhZy50ZXh0Q29udGVudCA9IG1pc3Npb24uc3RhZ2VMYWJlbDtcbiAgICB0aGlzLmh1ZE1pc3Npb25OdW0udGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLmlkfSAvICR7TUlTU0lPTlMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRNaXNzaW9uVGl0bGUudGV4dENvbnRlbnQgPSBtaXNzaW9uLnRpdGxlO1xuICAgIHRoaXMuaHVkTWlzc2lvbk9iai50ZXh0Q29udGVudCA9IG1pc3Npb24ub2JqZWN0aXZlO1xuICAgIHRoaXMudXBkYXRlU2F2ZURpc3BsYXlzKHNhdmUsIG1pc3Npb24uaWQpO1xuICB9XG5cbiAgdXBkYXRlU2F2ZURpc3BsYXlzKHNhdmU6IFNhdmVEYXRhLCBjdXJyZW50TWlzc2lvbklkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjaWVuY2UudGV4dENvbnRlbnQgPSBgJHtzYXZlLnNjaWVuY2VEYXRhfSBTRGA7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc2F2ZS5tdXRlZCA/ICdBdWRpbzogT2ZmJyA6ICdBdWRpbzogT24nO1xuXG4gICAgLy8gSGlnaGxpZ2h0IFNwZWN0cm9tZXRlciBidXR0b24gaWYgYW4gdXBncmFkZSBpcyBhZmZvcmRhYmxlXG4gICAgY29uc3QgY2FuQWZmb3JkQW55ID0gU1BFQ1RST01FVEVSX1VQR1JBREVTLnNvbWUoXG4gICAgICAodSkgPT4gIXNhdmUudXBncmFkZXNbdS5pZF0gJiYgc2F2ZS5zY2llbmNlRGF0YSA+PSB1LmNvc3RcbiAgICApO1xuICAgIHRoaXMuYnRuU3BlY3Ryb21ldGVyLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGNhbkFmZm9yZEFueSk7XG5cbiAgICAvLyBSZWJ1aWxkIHNwZWN0cm9tZXRlciB1cGdyYWRlIGNhcmRzXG4gICAgdGhpcy51cGdyYWRlTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHVwIG9mIFNQRUNUUk9NRVRFUl9VUEdSQURFUykge1xuICAgICAgY29uc3Qgb3duZWQgPSBzYXZlLnVwZ3JhZGVzW3VwLmlkXTtcbiAgICAgIGNvbnN0IGFmZm9yZGFibGUgPSBzYXZlLnNjaWVuY2VEYXRhID49IHVwLmNvc3Q7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSBgdXBncmFkZS1pdGVtJHtvd25lZCA/ICcgb3duZWQnIDogJyd9YDtcblxuICAgICAgY29uc3QgaW5mbyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaW5mby5jbGFzc05hbWUgPSAndXBncmFkZS1pbmZvJztcbiAgICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0aXRsZS5jbGFzc05hbWUgPSAndXBncmFkZS1uYW1lJztcbiAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gdXAubmFtZTtcbiAgICAgIGNvbnN0IGRlc2MgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRlc2MuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtZGVzYyc7XG4gICAgICBkZXNjLnRleHRDb250ZW50ID0gdXAuZGVzY3JpcHRpb247XG4gICAgICBpbmZvLmFwcGVuZENoaWxkKHRpdGxlKTtcbiAgICAgIGluZm8uYXBwZW5kQ2hpbGQoZGVzYyk7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBvd25lZCA/ICdidG4tc2Vjb25kYXJ5IGFjdGl2ZScgOiAnYnRuLXNlY29uZGFyeSc7XG4gICAgICBpZiAob3duZWQpIHtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gJ0FjdGl2ZSc7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBgJHt1cC5jb3N0fSBTRGA7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9ICFhZmZvcmRhYmxlO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkJ1eVVwZ3JhZGUodXAuaWQpKTtcbiAgICAgIH1cblxuICAgICAgcm93LmFwcGVuZENoaWxkKGluZm8pO1xuICAgICAgcm93LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnVwZ3JhZGVMaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuXG4gICAgLy8gUmVidWlsZCBtaXNzaW9uIHNlbGVjdCBjYXJkc1xuICAgIHRoaXMubWlzc2lvbkdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtIG9mIE1JU1NJT05TKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IG0uaWQgPD0gc2F2ZS51bmxvY2tlZE1pc3Npb247XG4gICAgICBjb25zdCBjbGVhcmVkID0gc2F2ZS5jbGVhcmVkTWlzc2lvbnMuaW5jbHVkZXMobS5pZCk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBtLmlkID09PSBjdXJyZW50TWlzc2lvbklkO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYG1pc3Npb24tY2FyZC1idG4ke2lzQ3VycmVudCA/ICcgY3VycmVudCcgOiAnJ30ke2NsZWFyZWQgPyAnIGNsZWFyZWQnIDogJyd9YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICF1bmxvY2tlZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTtmb250LXNpemU6MTBweDtjb2xvcjoke2NsZWFyZWQgPyAnIzRBREU4MCcgOiAnIzVFRUFENCd9XCI+XG4gICAgICAgICAgJHttLnN0YWdlTGFiZWx9ICR7Y2xlYXJlZCA/ICdcdTIwMjIgTUVSR0VEJyA6IHVubG9ja2VkID8gJycgOiAnXHUyMDIyIExPQ0tFRCd9XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPHN0cm9uZyBzdHlsZT1cImZvbnQtc2l6ZToxNHB4O2NvbG9yOiNGRkY0RjRcIj4ke20uaWR9LiAke20udGl0bGV9PC9zdHJvbmc+XG4gICAgICBgO1xuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLm1pc3Npb25zTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RNaXNzaW9uKG0uaWQpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMubWlzc2lvbkdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBzeW5jQ29udHJvbHModmVsb2NpdHlNczogbnVtYmVyLCBhbmdsZURlZzogbnVtYmVyLCBwaGFzZTogU2ltUGhhc2UpOiB2b2lkIHtcbiAgICB0aGlzLnNsaWRlclZlbG9jaXR5LnZhbHVlID0gdmVsb2NpdHlNcy50b0ZpeGVkKDEpO1xuICAgIHRoaXMudmFsVmVsb2NpdHkudGV4dENvbnRlbnQgPSBgJHt2ZWxvY2l0eU1zLnRvRml4ZWQoMSl9IG0vc2A7XG4gICAgdGhpcy52YWxWZWxvY2l0eS5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCB2ZWxvY2l0eU1zID49IFNBRkVfSU1QQUNUX1NQRUVEX01TKTtcblxuICAgIHRoaXMuc2xpZGVyQW5nbGUudmFsdWUgPSBNYXRoLnJvdW5kKGFuZ2xlRGVnKS50b1N0cmluZygpO1xuICAgIGNvbnN0IHNpZ24gPSBhbmdsZURlZyA+IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLnZhbEFuZ2xlLnRleHRDb250ZW50ID0gYCR7c2lnbn0ke01hdGgucm91bmQoYW5nbGVEZWcpfVx1MDBCMGA7XG5cbiAgICBjb25zdCBhaW1pbmcgPSBwaGFzZSA9PT0gJ2FpbWluZyc7XG4gICAgdGhpcy5zbGlkZXJWZWxvY2l0eS5kaXNhYmxlZCA9ICFhaW1pbmc7XG4gICAgdGhpcy5zbGlkZXJBbmdsZS5kaXNhYmxlZCA9ICFhaW1pbmc7XG4gICAgdGhpcy5idG5MYXVuY2guZGlzYWJsZWQgPSAhYWltaW5nO1xuICB9XG5cbiAgdXBkYXRlVGVsZW1ldHJ5KFxuICAgIHBoYXNlOiBTaW1QaGFzZSxcbiAgICBsaXZlU3BlZWRNczogbnVtYmVyLFxuICAgIGluRHVzdDogYm9vbGVhbixcbiAgICBwcmVkaWN0aW9uOiBUcmFqZWN0b3J5UHJlZGljdGlvbixcbiAgICBoYXNUcmFqZWN0b3J5VXBncmFkZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLnRlbGVtZXRyeURvdC5jbGFzc0xpc3QucmVtb3ZlKCdkYW5nZXInLCAnd2FybicpO1xuXG4gICAgaWYgKHBoYXNlID09PSAnYWltaW5nJykge1xuICAgICAgaWYgKHByZWRpY3Rpb24ub3V0Y29tZSA9PT0gJ2hpdCcpIHtcbiAgICAgICAgY29uc3Qgc2FmZSA9IHByZWRpY3Rpb24uaW1wYWN0U3BlZWRNcyA8IFNBRkVfSU1QQUNUX1NQRUVEX01TO1xuICAgICAgICBpZiAoIXNhZmUpIHRoaXMudGVsZW1ldHJ5RG90LmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgICAgICBjb25zdCBzcGVlZFN0ciA9IGhhc1RyYWplY3RvcnlVcGdyYWRlXG4gICAgICAgICAgPyBgJHtwcmVkaWN0aW9uLmltcGFjdFNwZWVkTXMudG9GaXhlZCgyKX0gbS9zYFxuICAgICAgICAgIDogYH4ke3ByZWRpY3Rpb24uaW1wYWN0U3BlZWRNcy50b0ZpeGVkKDEpfSBtL3NgO1xuICAgICAgICB0aGlzLnRlbGVtZXRyeVRleHQudGV4dENvbnRlbnQgPSBzYWZlXG4gICAgICAgICAgPyBgSW1wYWN0ICR7c3BlZWRTdHJ9IFx1MjAyMiBTQUZFIEdFTlRMRSBNRVJHRWBcbiAgICAgICAgICA6IGBJbXBhY3QgJHtzcGVlZFN0cn0gXHUyMDIyIFRPTyBGQVNUIChTSEFUVEVSKWA7XG4gICAgICB9IGVsc2UgaWYgKHByZWRpY3Rpb24ub3V0Y29tZSA9PT0gJ29yYml0Jykge1xuICAgICAgICB0aGlzLnRlbGVtZXRyeURvdC5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgICAgIHRoaXMudGVsZW1ldHJ5VGV4dC50ZXh0Q29udGVudCA9ICdPUkJJVEFMIERBTkNFIFx1MjAyMiBBZGp1c3QgYW5nbGUnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50ZWxlbWV0cnlEb3QuY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgICAgICB0aGlzLnRlbGVtZXRyeVRleHQudGV4dENvbnRlbnQgPSAnV0lERSBNSVNTIFx1MjAyMiBBaW0gdG93YXJkIHRhcmdldCc7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHBoYXNlID09PSAnZmx5aW5nJykge1xuICAgICAgY29uc3Qgc2FmZSA9IGxpdmVTcGVlZE1zIDwgU0FGRV9JTVBBQ1RfU1BFRURfTVM7XG4gICAgICBpZiAoIXNhZmUpIHRoaXMudGVsZW1ldHJ5RG90LmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgICAgY29uc3QgZHVzdFRhZyA9IGluRHVzdCA/ICcgXHUyMDIyIERVU1QgRFJBRycgOiAnJztcbiAgICAgIHRoaXMudGVsZW1ldHJ5VGV4dC50ZXh0Q29udGVudCA9IGBTcGVlZDogJHtsaXZlU3BlZWRNcy50b0ZpeGVkKDIpfSBtL3Mke2R1c3RUYWd9YDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocGhhc2UgPT09ICdtZXJnZWQnKSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRleHQudGV4dENvbnRlbnQgPSAnQ09OVEFDVCBCSU5BUlkgSU5UQUNUIFx1MjAyMiBTTk9XTUFOIEZPUk1FRCEnO1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdzaGF0dGVyZWQnKSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeURvdC5jbGFzc0xpc3QuYWRkKCdkYW5nZXInKTtcbiAgICAgIHRoaXMudGVsZW1ldHJ5VGV4dC50ZXh0Q29udGVudCA9ICdJTVBBQ1QgPj0gMy4wIG0vcyBcdTIwMjIgTE9CRVMgU0hBVFRFUkVEJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50ZWxlbWV0cnlEb3QuY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgICAgdGhpcy50ZWxlbWV0cnlUZXh0LnRleHRDb250ZW50ID0gJ09SQklUQUwgREFOQ0UgXHUyMDIyIE5PIENPTlRBQ1QgTUFERSc7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlVHV0b3JpYWwoc3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52ZWxvY2l0eUdyb3VwLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLXB1bHNlJyk7XG4gICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtcHVsc2UnKTtcblxuICAgIGlmIChzdGVwIDw9IDAgfHwgc3RlcCA+IDMpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAoc3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUYWcudGV4dENvbnRlbnQgPSAnUEVCQkxFLTEgVFVUT1JJQUwgXHUyMDIyIFNURVAgMSBPRiAyJztcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICdEcmFnIHRoZSBDb2xsYXBzZSBWZWxvY2l0eSBzbGlkZXIgYmVsb3cgMi42IG0vcyB1bnRpbCB0aGUgdGFyZ2V0IHJpbmcgZ2xvd3Mgc29mdCBncmVlbiEnO1xuICAgICAgdGhpcy52ZWxvY2l0eUdyb3VwLmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLXB1bHNlJyk7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZy50ZXh0Q29udGVudCA9ICdQRUJCTEUtMSBUVVRPUklBTCBcdTIwMjIgU1RFUCAyIE9GIDInO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1NvZnQgZ3JlZW4gcmluZyBjb25maXJtZWQhIFByZXNzIExBVU5DSCAob3IgU3BhY2UpIHRvIGdlbnRseSBtZXJnZSBib3RoIGljeSBsb2Jlcy4nO1xuICAgICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtcHVsc2UnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBzaG93Q29uY2VwdERpYWxvZ3VlKGNvbmNlcHRJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgYzogQ29uY2VwdERpYWxvZ3VlIHwgdW5kZWZpbmVkID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWMpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmRpYWxvZ3VlS2lja2VyLnRleHRDb250ZW50ID0gYy5raWNrZXI7XG4gICAgdGhpcy5kaWFsb2d1ZVRpdGxlLnRleHRDb250ZW50ID0gYy50aXRsZTtcbiAgICB0aGlzLmRpYWxvZ3VlQm9keS50ZXh0Q29udGVudCA9IGMuYm9keTtcbiAgICB0aGlzLmRpYWxvZ3VlR2xvc3NhcnkuaW5uZXJIVE1MID0gYDxzdHJvbmc+UGxhaW4tRW5nbGlzaCBTY2llbmNlIFx1MjAxNCAke2MuZ2xvc3NhcnlUZXJtfTo8L3N0cm9uZz4gJHtjLmdsb3NzYXJ5RGVmfWA7XG4gICAgdGhpcy5kaWFsb2d1ZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgaGlkZURpYWxvZ3VlKCk6IHZvaWQge1xuICAgIHRoaXMuZGlhbG9ndWVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dPdXRjb21lKFxuICAgIGtpbmQ6IE91dGNvbWVLaW5kLFxuICAgIGltcGFjdFNwZWVkTXM6IG51bWJlcixcbiAgICBzY2llbmNlRWFybmVkOiBudW1iZXIsXG4gICAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyxcbiAgICBpc0ZpbmFsTWlzc2lvbjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLm91dGNvbWVTcGVlZC50ZXh0Q29udGVudCA9IGAke2ltcGFjdFNwZWVkTXMudG9GaXhlZCgyKX0gbS9zYDtcbiAgICB0aGlzLm91dGNvbWVTY2llbmNlLnRleHRDb250ZW50ID0gc2NpZW5jZUVhcm5lZCA+IDAgPyBgKyR7c2NpZW5jZUVhcm5lZH0gU0RgIDogJzAgU0QnO1xuXG4gICAgaWYgKGtpbmQgPT09ICdtZXJnZWQnKSB7XG4gICAgICB0aGlzLm91dGNvbWVLaWNrZXIudGV4dENvbnRlbnQgPSAnSU5UQUNUIENPTlRBQ1QgQklOQVJZJztcbiAgICAgIHRoaXMub3V0Y29tZUtpY2tlci5zdHlsZS5jb2xvciA9ICcjNEFERTgwJztcbiAgICAgIHRoaXMub3V0Y29tZVRpdGxlLnRleHRDb250ZW50ID0gJ1ByaXN0aW5lIFNub3dtYW4gQnVpbHQhJztcbiAgICAgIHRoaXMub3V0Y29tZUJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICBpbXBhY3RTcGVlZE1zID49IDEuNCAmJiBpbXBhY3RTcGVlZE1zIDw9IDIuNlxuICAgICAgICAgID8gJ1RleHRib29rIHdhbGtpbmctc3BlZWQgbWVyZ2VyISBCb3RoIGNyaW1zb24gbG9iZXMgZnVzZWQgZ2VudGx5IHdpdGggemVybyBmcmFjdHVyaW5nLidcbiAgICAgICAgICA6ICdHZW50bGUgdG91Y2ghIEJvdGggaWN5IGxvYmVzIHN0dWNrIHRvZ2V0aGVyIHNhZmVseSB1bmRlciB0aGVpciB3ZWFrIG11dHVhbCBncmF2aXR5Lic7XG4gICAgICB0aGlzLm91dGNvbWVGYWN0LmlubmVySFRNTCA9IGA8c3Ryb25nPkt1aXBlciBTY2llbmNlIExvZzo8L3N0cm9uZz4gJHttaXNzaW9uLnNjaWVuY2VGYWN0fWA7XG4gICAgICB0aGlzLmJ0bk91dGNvbWVOZXh0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5idG5PdXRjb21lTmV4dC50ZXh0Q29udGVudCA9IGlzRmluYWxNaXNzaW9uID8gJ1JlcGxheSBTdXJ2ZXknIDogJ05leHQgTWlzc2lvbic7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnc2hhdHRlcmVkJykge1xuICAgICAgdGhpcy5vdXRjb21lS2lja2VyLnRleHRDb250ZW50ID0gJ0NPTExJU0lPTiBUT08gRkFTVCAoPj0gMy4wIG0vcyknO1xuICAgICAgdGhpcy5vdXRjb21lS2lja2VyLnN0eWxlLmNvbG9yID0gJyNGODcxNzEnO1xuICAgICAgdGhpcy5vdXRjb21lVGl0bGUudGV4dENvbnRlbnQgPSAnSWN5IExvYmVzIFNoYXR0ZXJlZCEnO1xuICAgICAgdGhpcy5vdXRjb21lQm9keS50ZXh0Q29udGVudCA9XG4gICAgICAgICdBdCAzLjAgbS9zIG9yIGZhc3RlciwgdGhlIGNyYXNoIGVuZXJneSBvdmVyY29tZXMgdGhlIHRpbnkgZ3Jhdml0eSBob2xkaW5nIHRoZXNlIGZsdWZmeSBpY3kgcGViYmxlcyB0b2dldGhlciwgYnJlYWtpbmcgdGhlbSBpbnRvIGRlYnJpcyBmcmFnbWVudHMuJztcbiAgICAgIHRoaXMub3V0Y29tZUZhY3QuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+UGViYmxlLTEgVGlwOjwvc3Ryb25nPiBMb3dlciB5b3VyIENvbGxhcHNlIFZlbG9jaXR5IHNvIHRoZSBjb250YWN0IHJpbmcgYXJvdW5kIHRoZSBsYXJnZSBsb2JlIGdsb3dzIHNvZnQgZ3JlZW4gYmVmb3JlIGxhdW5jaGluZy4nO1xuICAgICAgdGhpcy5idG5PdXRjb21lTmV4dC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vdXRjb21lS2lja2VyLnRleHRDb250ZW50ID0ga2luZCA9PT0gJ29yYml0aW5nJyA/ICdPUkJJVEFMIERBTkNFJyA6ICdXSURFIE1JU1MnO1xuICAgICAgdGhpcy5vdXRjb21lS2lja2VyLnN0eWxlLmNvbG9yID0gJyNGQkJGMjQnO1xuICAgICAgdGhpcy5vdXRjb21lVGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgICBraW5kID09PSAnb3JiaXRpbmcnID8gJ0NhdWdodCBpbiBhIFNsb3cgT3JiaXRhbCBEYW5jZSEnIDogJ0RyaWZ0ZWQgUGFzdCB0aGUgVGFyZ2V0JztcbiAgICAgIHRoaXMub3V0Y29tZUJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICBraW5kID09PSAnb3JiaXRpbmcnXG4gICAgICAgICAgPyAnR3Jhdml0eSBiZW50IHRoZSBzbWFsbGVyIGxvYmUgaW50byBhIGdyYWNlZnVsIGN1cnZlIGFyb3VuZCB0aGUgbGFyZ2VyIG9uZSwgYnV0IHNpZGV3YXlzIHNwZWVkIGtlcHQgdGhlbSBmcm9tIHRvdWNoaW5nLidcbiAgICAgICAgICA6ICdUaGUgc21hbGxlciBsb2JlIGRyaWZ0ZWQgb3V0IG9mIHRoZSBjYXB0dXJlIHpvbmUgd2l0aG91dCBtYWtpbmcgY29udGFjdC4nO1xuICAgICAgdGhpcy5vdXRjb21lRmFjdC5pbm5lckhUTUwgPVxuICAgICAgICAnPHN0cm9uZz5QZWJibGUtMSBUaXA6PC9zdHJvbmc+IEFkanVzdCB0aGUgQXBwcm9hY2ggQW5nbGUgKG9yIGRyYWcgb24gc2NyZWVuKSB0byBhaW0gY2xvc2VyIHRvIHRoZSB0YXJnZXQsIGFjY291bnRpbmcgZm9yIGdyYXZpdHkgYW5kIHNvbGFyIHdpbmQuJztcbiAgICAgIHRoaXMuYnRuT3V0Y29tZU5leHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5vdXRjb21lTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBoaWRlT3V0Y29tZSgpOiB2b2lkIHtcbiAgICB0aGlzLm91dGNvbWVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUO0FBb0JBLFdBQVMsNkJBQ1AsTUFDQSxTQUNNO0FBQ04sUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2Ysd0JBQWtCLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDckMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsaUJBQVcsQ0FBQyxHQUFHLENBQUMsS0FBSyxPQUFPLFFBQVEsSUFBK0IsR0FBRztBQUNwRSxZQUFJLE1BQU0sT0FBVyxtQkFBa0IsR0FBRyxDQUFDO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLHNCQUNiLE1BQ0EsU0FDZTtBQUNmLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLFlBQU0sVUFBVSxRQUFRLEtBQUssSUFBSTtBQUFBLElBQ25DLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELFlBQU0sUUFBUTtBQUFBLFFBQ1osT0FBTyxRQUFRLElBQStCLEVBQzNDLE9BQU8sQ0FBQyxDQUFDLEVBQUUsQ0FBQyxNQUFNLE1BQU0sTUFBUyxFQUNqQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsTUFBTSxVQUFVLEdBQUcsQ0FBQyxDQUFDO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQU9PLFdBQVMsaUJBQ2QsVUFDQSxVQUEyQixDQUFDLEdBQ2hCO0FBQ1osVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsY0FBYyxDQUFDLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUN6RCxhQUFPLFFBQVEsV0FBVyxPQUFPLFdBQVc7QUFDMUMsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLFlBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGdCQUFNLHNCQUFzQixNQUFNLE9BQU87QUFDekMsaUJBQU87QUFBQSxRQUNUO0FBSUEscUNBQTZCLE1BQU0sT0FBTztBQUMxQyxlQUFPO0FBQUEsTUFDVCxHQUFHLE9BQU87QUFBQSxJQUNaO0FBRUEsUUFBSSxXQUFXO0FBQ2YsVUFBTSxNQUFNLE9BQU8sV0FBbUI7QUFDcEMsVUFBSSxTQUFVO0FBQ2QsVUFBSTtBQUNGLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxjQUFNLHNCQUFzQixNQUFNLE9BQU87QUFBQSxNQUMzQyxTQUFTLE9BQU87QUFDZCxnQkFBUSxNQUFNLHdCQUF3QixLQUFLO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sZUFBZSxFQUFDLFFBQVEsTUFBTSxPQUFNO0FBQzFDLFVBQU0sTUFBTyxXQUFxQztBQUNsRCxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsU0FBSztBQUFBLE1BQ0g7QUFBQSxNQUNBLE1BQU07QUFDSixZQUFJLEtBQUssb0JBQW9CLFNBQVUsTUFBSyxJQUFJLGtCQUFrQjtBQUFBLE1BQ3BFO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFDQSxTQUFLLGlCQUFpQixZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxZQUFZO0FBRTFFLFVBQU0sY0FBYyxRQUFRLGNBQWM7QUFDMUMsUUFBSSxRQUErQztBQUNuRCxRQUFJLE9BQU8sU0FBUyxXQUFXLEtBQUssY0FBYyxHQUFHO0FBQ25ELFlBQU0sWUFBWSxLQUFLLElBQUksS0FBTSxXQUFXO0FBQzVDLGNBQVEsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsU0FBUztBQUFBLElBQzNEO0FBRUEsV0FBTyxNQUFNO0FBQ1gsaUJBQVc7QUFDWCxZQUFNLE1BQU07QUFDWixVQUFJLFVBQVUsS0FBTSxlQUFjLEtBQUs7QUFBQSxJQUN6QztBQUFBLEVBQ0Y7OztBQ3ZNQSxXQUFTLFFBQVEsR0FBbUI7QUFDbEMsV0FBTyxPQUFPLFNBQVMsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQyxJQUFJO0FBQUEsRUFDNUQ7QUFFQSxpQkFBZSxjQUFjLEtBQXNDO0FBQ2pFLFVBQU0sTUFBTSxNQUFNLFVBQTBCLEtBQUssSUFBSTtBQUNyRCxXQUFPLE9BQU8sUUFBUSxZQUFZLE1BQU07QUFBQSxFQUMxQztBQUVBLFdBQVMsZUFBZSxLQUFhLE9BQXNCO0FBQ3pELFNBQUssVUFBVSxLQUFLLEtBQUs7QUFBQSxFQUMzQjtBQUdPLFdBQVMsWUFBWSxVQUF3QixDQUFDLEdBQWlCO0FBQ3BFLFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksUUFBUSxRQUFRLFFBQVEsU0FBUyxLQUFLO0FBQzFDLFVBQU0saUJBQWlCLFFBQVE7QUFDL0IsVUFBTSxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsUUFBUSxzQkFBc0IsRUFBRTtBQUN2RSxVQUFNLE1BQU0sUUFBUSxRQUFRLE1BQU0sWUFBWSxJQUFJO0FBRWxELFFBQUksTUFBMkI7QUFDL0IsUUFBSSxhQUE4QjtBQUNsQyxRQUFJLFVBQTJCO0FBQy9CLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxXQUFXO0FBQ2YsUUFBSSxvQkFBb0I7QUFFeEIsVUFBTSxXQUFXLG9CQUFJLElBQXlCO0FBQzlDLFVBQU0sVUFBVSxvQkFBSSxJQUF5QjtBQUM3QyxVQUFNLGVBQWUsb0JBQUksSUFBMkI7QUFDcEQsVUFBTSxpQkFBaUIsb0JBQUksSUFBWTtBQUN2QyxVQUFNLGlCQUFpQixvQkFBSSxJQUF5QztBQUNwRSxVQUFNLFlBQVksb0JBQUksSUFBb0I7QUFFMUMsUUFBSSxhQUlPO0FBQ1gsUUFBSSxhQUF5RDtBQUM3RCxRQUFJLGdCQUErQjtBQUNuQyxRQUFJLGdCQUFnQjtBQUVwQixRQUFJLGdCQUFnQjtBQUNsQixXQUFLLGNBQWMsY0FBYyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ2pELFlBQUksQ0FBQyxZQUFZLENBQUMscUJBQXFCLFVBQVUsTUFBTTtBQUNyRCxrQkFBUTtBQUNSLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFlBQWtCO0FBQ3pCLFVBQUksV0FBWSxZQUFXLEtBQUssUUFBUSxRQUFRLElBQUk7QUFDcEQsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQ2xDLFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUFBLElBQ3BDO0FBRUEsYUFBUyxnQkFBcUM7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFDckIsVUFBSSxJQUFLLFFBQU87QUFDaEIsWUFBTSxPQUNKLFFBQVEsa0JBQ1AsTUFBTTtBQUNMLGNBQU0sV0FDSixXQUFXLGdCQUNWLFdBQ0U7QUFDTCxZQUFJLENBQUMsU0FBVSxPQUFNLElBQUksTUFBTSwwQkFBMEI7QUFDekQsZUFBTyxJQUFJLFNBQVM7QUFBQSxNQUN0QjtBQUNGLFVBQUk7QUFDRixjQUFNLEtBQUs7QUFDWCxxQkFBYSxJQUFJLFdBQVc7QUFDNUIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGtCQUFVLElBQUksV0FBVztBQUN6QixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLG1CQUFXLFFBQVEsSUFBSSxXQUFXO0FBQ2xDLGtCQUFVO0FBQ1YsZUFBTztBQUFBLE1BQ1QsUUFBUTtBQUNOLGNBQU07QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxXQUFXLEtBQWdEO0FBQ3hFLFVBQUk7QUFFRixjQUFNLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQ25DLFlBQUksQ0FBQyxJQUFJLEdBQUksUUFBTztBQUNwQixlQUFPLE1BQU0sSUFBSSxZQUFZO0FBQUEsTUFDL0IsUUFBUTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLGNBQWMsVUFBK0M7QUFDMUUsVUFBSSxTQUFVLFFBQU87QUFDckIsWUFBTSxTQUFTLFFBQVEsSUFBSSxRQUFRO0FBQ25DLFVBQUksT0FBUSxRQUFPO0FBQ25CLFlBQU0sV0FBVyxlQUFlLElBQUksUUFBUTtBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUVyQixZQUFNLFFBQVEsWUFBWTtBQUN4QixZQUFJO0FBQ0YsZ0JBQU0sY0FBYyxhQUFhLElBQUksUUFBUTtBQUM3QyxjQUFJLGFBQWE7QUFDZixrQkFBTTtBQUNOLGdCQUFJLFNBQVUsUUFBTztBQUNyQixrQkFBTSxZQUFZLFFBQVEsSUFBSSxRQUFRO0FBQ3RDLGdCQUFJLFVBQVcsUUFBTztBQUFBLFVBQ3hCO0FBQ0EsZ0JBQU0sV0FBVyxjQUFjO0FBQy9CLGNBQUksQ0FBQyxTQUFVLFFBQU87QUFDdEIsY0FBSSxRQUFRLFNBQVMsSUFBSSxRQUFRO0FBQ2pDLGNBQUksQ0FBQyxPQUFPO0FBQ1YsZ0JBQUksZUFBZSxJQUFJLFFBQVEsRUFBRyxRQUFPO0FBQ3pDLGtCQUFNLFVBQVUsTUFBTSxXQUFXLFFBQVE7QUFDekMsZ0JBQUksQ0FBQyxXQUFXLFNBQVUsUUFBTztBQUNqQyxvQkFBUTtBQUFBLFVBQ1Y7QUFFQSxnQkFBTSxNQUFNLE1BQU0sU0FBUyxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUN6RCxjQUFJLFNBQVUsUUFBTztBQUNyQixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsa0JBQVEsSUFBSSxVQUFVLEdBQUc7QUFDekIsaUJBQU87QUFBQSxRQUNULFFBQVE7QUFDTixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsaUJBQU87QUFBQSxRQUNULFVBQUU7QUFDQSx5QkFBZSxPQUFPLFFBQVE7QUFBQSxRQUNoQztBQUFBLE1BQ0YsR0FBRztBQUNILHFCQUFlLElBQUksVUFBVSxJQUFJO0FBQ2pDLGFBQU87QUFBQSxJQUNUO0FBRUEsYUFBUyxRQUFRLFNBQVMsR0FBUztBQUNqQztBQUNBLG1CQUFhO0FBQ2Isc0JBQWdCO0FBQ2hCLFVBQUksQ0FBQyxXQUFZO0FBQ2pCLFlBQU0sU0FBUztBQUNmLG1CQUFhO0FBQ2IsVUFBSTtBQUNGLFlBQUksU0FBUyxLQUFLLE9BQU8sT0FBTyxLQUFLLEtBQUsseUJBQXlCO0FBQ2pFLGdCQUFNLElBQUksSUFBSTtBQUNkLGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsQ0FBQztBQUMxQyxpQkFBTyxLQUFLLEtBQUssaUJBQWlCLE9BQU8sS0FBSyxLQUFLLE9BQU8sQ0FBQztBQUMzRCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLEdBQUcsSUFBSSxTQUFTLEdBQUk7QUFDN0QsaUJBQU8sT0FBTyxLQUFLLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDdEMsT0FBTztBQUNMLGlCQUFPLE9BQU8sS0FBSztBQUFBLFFBQ3JCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxhQUFTLFlBQVksS0FBYSxNQUFzQixLQUFtQjtBQUN6RSxzQkFBZ0I7QUFDaEIsV0FBSyxjQUFjLEdBQUcsRUFBRSxLQUFLLENBQUMsV0FBVztBQUN2QyxZQUFJLFFBQVEsaUJBQWlCLGtCQUFrQixLQUFLO0FBQ2xELDBCQUFnQjtBQUFBLFFBQ2xCO0FBQ0EsWUFBSSxZQUFZLFFBQVEsaUJBQWlCLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxTQUFTO0FBQ3BFO0FBQUEsUUFDRjtBQUNBLFlBQUksSUFBSSxVQUFVLGFBQWE7QUFDN0IsdUJBQWEsRUFBQyxLQUFLLEtBQUk7QUFDdkI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsY0FBTSxZQUFZLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsZUFBTyxTQUFTO0FBQ2hCLGVBQU8sT0FBTyxLQUFLLFFBQVE7QUFDM0IsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsY0FBTSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQzNDLFlBQUksU0FBUyxLQUFLLEtBQUssS0FBSyx5QkFBeUI7QUFDbkQsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZUFBSyxLQUFLLGlCQUFpQixHQUFHLENBQUM7QUFDL0IsZUFBSyxLQUFLLHdCQUF3QixXQUFXLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDaEUsT0FBTztBQUNMLGVBQUssS0FBSyxRQUFRO0FBQUEsUUFDcEI7QUFDQSxlQUFPLFVBQVUsTUFBTTtBQUNyQixjQUFJLFlBQVksV0FBVyxRQUFRO0FBQ2pDLHlCQUFhO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLE1BQU07QUFDYixxQkFBYSxFQUFDLEtBQUssUUFBUSxLQUFJO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFFBQVEsVUFBa0IsT0FBdUIsQ0FBQyxHQUFTO0FBQ2xFLFVBQUksU0FBVTtBQUNkLFVBQUksWUFBWSxRQUFRLFlBQVksa0JBQWtCLFNBQVU7QUFDaEUsY0FBUSxLQUFLLFVBQVUsQ0FBQztBQUN4QixZQUFNLE1BQU0sRUFBRTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxhQUFhO0FBQy9DLHFCQUFhLEVBQUMsS0FBSyxVQUFVLEtBQUk7QUFDakM7QUFBQSxNQUNGO0FBQ0Esa0JBQVksVUFBVSxNQUFNLEdBQUc7QUFBQSxJQUNqQztBQUVBLG1CQUFlLFNBQXdCO0FBQ3JDLFVBQUksU0FBVTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxTQUFVO0FBQ2YsVUFBSSxTQUFTLFVBQVUsYUFBYTtBQUNsQyxZQUFJO0FBQ0YsZ0JBQU0sU0FBUyxPQUFPO0FBQUEsUUFDeEIsUUFBUTtBQUNOO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFNBQVMsVUFBVSxXQUFXO0FBQ2hDLGNBQU0sTUFBTTtBQUNaLFlBQUksY0FBYyxDQUFDLFVBQVU7QUFDM0IsZ0JBQU0sRUFBQyxLQUFLLEtBQUksSUFBSTtBQUNwQix1QkFBYTtBQUNiLHNCQUFZLEtBQUssTUFBTSxhQUFhO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsUUFBSSxLQUFLLGtCQUFrQjtBQUN6QixZQUFNLFlBQVksTUFBTTtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkO0FBQ0EsVUFBSSxpQkFBaUIsZUFBZSxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUNyRSxVQUFJLGlCQUFpQixXQUFXLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQUEsSUFDbkU7QUFFQSxXQUFPO0FBQUEsTUFDTCxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQTtBQUFBLE1BQ0EsTUFBTSxLQUFLLFFBQVE7QUFDakIsWUFBSSxTQUFVLFFBQU8sRUFBQyxRQUFRLENBQUMsR0FBRyxRQUFRLE9BQU8sS0FBSyxNQUFNLEVBQUM7QUFDN0QsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFFBQVE7QUFBQSxVQUNaLE9BQU8sUUFBUSxNQUFNLEVBQUUsSUFBSSxDQUFDLENBQUMsS0FBSyxHQUFHLE1BQU07QUFDekMsMkJBQWUsSUFBSSxHQUFHO0FBQ3RCLGtCQUFNLFFBQVEsWUFBWTtBQUN4QixvQkFBTSxRQUFRLE1BQU0sV0FBVyxHQUFHO0FBQ2xDLGtCQUFJLENBQUMsU0FBUyxVQUFVO0FBQ3RCLHVCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsY0FDRjtBQUNBLGtCQUFJLEtBQUs7QUFDUCxvQkFBSTtBQUNGLHdCQUFNLE1BQU0sTUFBTSxJQUFJLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3BELHNCQUFJLFVBQVU7QUFDWiwyQkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGtCQUNGO0FBQ0EsMEJBQVEsSUFBSSxLQUFLLEdBQUc7QUFDcEIseUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRixRQUFRO0FBQ04seUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFDQSx1QkFBUyxJQUFJLEtBQUssS0FBSztBQUN2QixxQkFBTyxLQUFLLEdBQUc7QUFBQSxZQUNqQixHQUFHO0FBQ0gsa0JBQU0sVUFBVSxLQUFLLFFBQVEsTUFBTTtBQUNqQyxrQkFBSSxhQUFhLElBQUksR0FBRyxNQUFNLFNBQVM7QUFDckMsNkJBQWEsT0FBTyxHQUFHO0FBQUEsY0FDekI7QUFBQSxZQUNGLENBQUM7QUFDRCx5QkFBYSxJQUFJLEtBQUssT0FBTztBQUM3QixtQkFBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFDQSxlQUFPLEVBQUMsUUFBUSxPQUFNO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsUUFBUSxVQUFVLE9BQU8sQ0FBQyxHQUFHO0FBQzNCLFlBQUksWUFBWSxNQUFPO0FBQ3ZCLGNBQU0sV0FBVyxjQUFjO0FBQy9CLFlBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxlQUFlLENBQUMsUUFBUztBQUM3RCxjQUFNLFNBQVMsS0FBSyxZQUFZO0FBQ2hDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxPQUFPLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFlBQUksU0FBUyxLQUFLLFNBQVMsVUFBYSxJQUFJLE9BQU8sT0FBUTtBQUMzRCxrQkFBVSxJQUFJLFVBQVUsQ0FBQztBQUV6QixhQUFLLGNBQWMsUUFBUSxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQzVDLGNBQUksWUFBWSxTQUFTLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxRQUFTO0FBQ3RELGdCQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZ0JBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsaUJBQU8sU0FBUztBQUNoQixnQkFBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixnQkFBTSxTQUFTLEtBQUssVUFBVTtBQUM5QixjQUFJLE9BQU8sY0FBYztBQUN2QixtQkFBTyxhQUFhLFFBQ2xCLFNBQVMsSUFDTCxLQUFLLElBQUksTUFBTSxZQUFZLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxNQUFNLElBQzFEO0FBQUEsVUFDUjtBQUNBLGVBQUssS0FBSyxRQUFRLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsaUJBQU8sUUFBUSxJQUFJO0FBQ25CLGVBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFPLE1BQU07QUFBQSxRQUNmLENBQUM7QUFBQSxNQUNIO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFDYiw0QkFBb0I7QUFDcEIsZ0JBQVEsUUFBUSxJQUFJO0FBQ3BCLGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUFBLE1BQzFEO0FBQUEsTUFDQSxhQUFhO0FBQ1gsNEJBQW9CO0FBQ3BCLGdCQUFRLENBQUM7QUFDVCxrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFDeEQsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUFBLE1BQ2YsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsbUJBQVc7QUFDWCxnQkFBUTtBQUNSLGNBQU0sTUFBTTtBQUNaLGNBQU0sVUFBVTtBQUNoQixjQUFNO0FBQ04scUJBQWE7QUFDYixrQkFBVTtBQUNWLGtCQUFVO0FBQ1YsYUFBSyxTQUFTLFFBQVEsRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUN4QztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUNsYk8sTUFBTSxZQUFOLE1BQWdCO0FBQUEsSUFDYjtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBRXJCLFlBQVksZUFBZSxPQUFPO0FBQ2hDLFdBQUssTUFBTSxZQUFZO0FBQUEsUUFDckIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQU0sZ0JBQStCO0FBQ25DLFVBQUk7QUFDRixjQUFNLEtBQUssSUFBSSxPQUFPO0FBQ3RCLFlBQUksQ0FBQyxLQUFLLFFBQVE7QUFDaEIsZUFBSyxTQUFTO0FBQ2QsZ0JBQU0sS0FBSyxJQUFJLEtBQUs7QUFBQSxZQUNsQixLQUFLO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxRQUFRO0FBQUEsWUFDUixPQUFPO0FBQUEsWUFDUCxTQUFTO0FBQUEsWUFDVCxPQUFPO0FBQUEsWUFDUCxNQUFNO0FBQUEsVUFDUixDQUFDO0FBQUEsUUFDSDtBQUNBLFlBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsZUFBSyxhQUFhO0FBQ2xCLGVBQUssSUFBSSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsS0FBSyxDQUFDO0FBQUEsUUFDcEU7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRUEsS0FBSyxLQUFhLE1BQWlEO0FBQ2pFLFVBQUksQ0FBQyxLQUFLLE9BQVE7QUFDbEIsVUFBSTtBQUNGLGFBQUssSUFBSSxRQUFRLEtBQUs7QUFBQSxVQUNwQixRQUFRLE1BQU0sVUFBVTtBQUFBLFVBQ3hCLE1BQU0sTUFBTSxRQUFRO0FBQUEsVUFDcEIsUUFBUTtBQUFBLFFBQ1YsQ0FBQztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsSUFFQSxhQUFzQjtBQUNwQixZQUFNLE9BQU8sS0FBSyxJQUFJLFdBQVc7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVBLFNBQVMsT0FBc0I7QUFDN0IsV0FBSyxJQUFJLFNBQVMsS0FBSztBQUFBLElBQ3pCO0FBQUEsSUFFQSxVQUFtQjtBQUNqQixhQUFPLEtBQUssSUFBSSxRQUFRO0FBQUEsSUFDMUI7QUFBQSxJQUVBLFVBQWdCO0FBQ2QsV0FBSyxJQUFJLFFBQVE7QUFBQSxJQUNuQjtBQUFBLEVBQ0Y7OztBQzVFTyxNQUFNLHVCQUF1QjtBQUM3QixNQUFNLHFCQUFxQjtBQUMzQixNQUFNLHFCQUFxQjtBQUUzQixNQUFNLGVBQXlCO0FBQUEsSUFDcEMsZUFBZTtBQUFBLElBQ2YsYUFBYTtBQUFBLElBQ2IsaUJBQWlCO0FBQUEsSUFDakIsaUJBQWlCLENBQUM7QUFBQSxJQUNsQixVQUFVO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsY0FBYyxDQUFDO0FBQUEsSUFDZixPQUFPO0FBQUEsRUFDVDtBQUVPLE1BQU0sd0JBQStDO0FBQUEsSUFDMUQ7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLGFBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sYUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixhQUNFO0FBQUEsSUFDSjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFdBQTRDO0FBQUEsSUFDdkQsZ0JBQWdCO0FBQUEsTUFDZCxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUNFO0FBQUEsTUFDRixjQUFjO0FBQUEsTUFDZCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsZUFBZTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFDRTtBQUFBLE1BQ0YsY0FBYztBQUFBLE1BQ2QsYUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFlBQVk7QUFBQSxNQUNWLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE1BQ0U7QUFBQSxNQUNGLGNBQWM7QUFBQSxNQUNkLGFBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxXQUFXO0FBQUEsTUFDVCxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUNFO0FBQUEsTUFDRixjQUFjO0FBQUEsTUFDZCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0Esb0JBQW9CO0FBQUEsTUFDbEIsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFDRTtBQUFBLE1BQ0YsY0FBYztBQUFBLE1BQ2QsYUFDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBRU8sTUFBTSxXQUE0QjtBQUFBLElBQ3ZDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxZQUFZLEVBQUUsR0FBRyxNQUFNLEdBQUcsRUFBRTtBQUFBLE1BQzVCLFdBQVcsRUFBRSxHQUFHLEtBQUssR0FBRyxFQUFFO0FBQUEsTUFDMUIsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLE1BQ2QsaUJBQWlCO0FBQUEsTUFDakIsV0FBVyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixZQUFZLENBQUM7QUFBQSxNQUNiLGlCQUFpQjtBQUFBO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsYUFBYSxFQUFFLGFBQWEsSUFBSSxnQkFBZ0IsSUFBSSxZQUFZLEdBQUc7QUFBQSxNQUNuRSxlQUFlO0FBQUEsTUFDZixhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLFlBQVksRUFBRSxHQUFHLE1BQU0sR0FBRyxHQUFHO0FBQUEsTUFDN0IsV0FBVyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUM1QixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixXQUFXLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3hCLFlBQVksQ0FBQztBQUFBLE1BQ2IsaUJBQWlCO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsYUFBYSxFQUFFLGFBQWEsSUFBSSxnQkFBZ0IsSUFBSSxZQUFZLEdBQUc7QUFBQSxNQUNuRSxlQUFlO0FBQUEsTUFDZixhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLFlBQVksRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsTUFDOUIsV0FBVyxFQUFFLEdBQUcsS0FBSyxHQUFHLEdBQUc7QUFBQSxNQUMzQixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixXQUFXLEVBQUUsR0FBRyxHQUFHLEdBQUcsS0FBSztBQUFBO0FBQUEsTUFDM0IsWUFBWSxDQUFDO0FBQUEsTUFDYixpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixhQUFhLEVBQUUsYUFBYSxJQUFJLGdCQUFnQixJQUFJLFlBQVksR0FBRztBQUFBLE1BQ25FLGVBQWU7QUFBQSxNQUNmLGFBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsWUFBWSxFQUFFLEdBQUcsTUFBTSxHQUFHLEdBQUc7QUFBQSxNQUM3QixXQUFXLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQzVCLGFBQWE7QUFBQSxNQUNiLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLE1BQ2pCLFdBQVcsRUFBRSxHQUFHLE9BQU8sR0FBRyxNQUFNO0FBQUE7QUFBQSxNQUNoQyxZQUFZLENBQUM7QUFBQSxNQUNiLGlCQUFpQjtBQUFBLE1BQ2pCLGlCQUFpQjtBQUFBLE1BQ2pCLGFBQWEsRUFBRSxhQUFhLElBQUksZ0JBQWdCLElBQUksWUFBWSxHQUFHO0FBQUEsTUFDbkUsZUFBZTtBQUFBLE1BQ2YsYUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxZQUFZLEVBQUUsR0FBRyxNQUFNLEdBQUcsRUFBRTtBQUFBLE1BQzVCLFdBQVcsRUFBRSxHQUFHLEtBQUssR0FBRyxFQUFFO0FBQUEsTUFDMUIsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLE1BQ2QsaUJBQWlCO0FBQUEsTUFDakIsV0FBVyxFQUFFLEdBQUcsR0FBRyxHQUFHLEtBQUs7QUFBQSxNQUMzQixZQUFZO0FBQUEsUUFDVixFQUFFLEdBQUcsS0FBSyxHQUFHLEdBQUcsUUFBUSxLQUFLLE1BQU0sTUFBTSxPQUFPLG9CQUFvQjtBQUFBLE1BQ3RFO0FBQUEsTUFDQSxpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixhQUFhLEVBQUUsYUFBYSxJQUFJLGdCQUFnQixJQUFJLFlBQVksR0FBRztBQUFBLE1BQ25FLGVBQWU7QUFBQSxNQUNmLGFBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsWUFBWSxFQUFFLEdBQUcsTUFBTSxHQUFHLEdBQUc7QUFBQSxNQUM3QixXQUFXLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQzVCLGFBQWE7QUFBQSxNQUNiLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLE1BQ2pCLFdBQVcsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsTUFDOUIsWUFBWTtBQUFBLFFBQ1YsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJLFFBQVEsSUFBSSxNQUFNLE1BQU0sT0FBTyxrQkFBa0I7QUFBQSxRQUNsRSxFQUFFLEdBQUcsSUFBSSxHQUFHLEtBQUssUUFBUSxJQUFJLE1BQU0sTUFBTSxPQUFPLGtCQUFrQjtBQUFBLE1BQ3BFO0FBQUEsTUFDQSxpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixhQUFhLEVBQUUsYUFBYSxJQUFJLGdCQUFnQixJQUFJLFlBQVksR0FBRztBQUFBLE1BQ25FLGVBQWU7QUFBQSxNQUNmLGFBQ0U7QUFBQSxJQUNKO0FBQUEsRUFDRjs7O0FDck9BLHNCQUFtQjs7O0FDR1osTUFBTSxlQUFlO0FBQ3JCLE1BQU0sV0FBVyxJQUFJO0FBQzVCLE1BQU0sZUFBZTtBQVNkLFdBQVMscUJBQXFCLFNBQWlCLFVBQXdCO0FBQzVFLFVBQU0sTUFBTyxXQUFXLEtBQUssS0FBTTtBQUVuQyxXQUFPO0FBQUEsTUFDTCxHQUFHLEtBQUssSUFBSSxHQUFHLElBQUksVUFBVTtBQUFBLE1BQzdCLEdBQUcsQ0FBQyxLQUFLLElBQUksR0FBRyxJQUFJLFVBQVU7QUFBQSxJQUNoQztBQUFBLEVBQ0Y7QUFFTyxXQUFTLGVBQWUsSUFBWSxJQUFvQjtBQUM3RCxXQUFPLEtBQUssTUFBTSxJQUFJLEVBQUUsSUFBSTtBQUFBLEVBQzlCO0FBRU8sV0FBUyxjQUFjLEdBQVcsR0FBVyxTQUFnQztBQUNsRixRQUFJLFlBQVk7QUFDaEIsZUFBVyxTQUFTLFFBQVEsWUFBWTtBQUN0QyxZQUFNLElBQUksS0FBSyxNQUFNLElBQUksTUFBTSxHQUFHLElBQUksTUFBTSxDQUFDO0FBQzdDLFVBQUksSUFBSSxNQUFNLFFBQVE7QUFFcEIsY0FBTSxPQUFPLElBQUksSUFBSSxNQUFNO0FBQzNCLHFCQUFhLE1BQU0sUUFBUSxPQUFPLE9BQU87QUFBQSxNQUMzQztBQUFBLElBQ0Y7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsZ0JBQWdCLE1BQWlCLFNBQXdCLElBSXZFO0FBQ0EsVUFBTSxLQUFLLFFBQVEsVUFBVSxJQUFJLEtBQUs7QUFDdEMsVUFBTSxLQUFLLFFBQVEsVUFBVSxJQUFJLEtBQUs7QUFDdEMsVUFBTSxTQUFTLEtBQUssS0FBSyxLQUFLO0FBQzlCLFVBQU0sT0FBTyxLQUFLLEtBQUssTUFBTTtBQUc3QixVQUFNLFVBQVUsT0FBTyxPQUFRLElBQUksT0FBTztBQUMxQyxVQUFNLFlBQVksUUFBUSxtQkFBbUIsU0FBUztBQUN0RCxVQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLFVBQU0sU0FBUyxLQUFLLFVBQVU7QUFHOUIsVUFBTSxTQUFTLFFBQVEsVUFBVSxJQUFJO0FBQ3JDLFVBQU0sU0FBUyxRQUFRLFVBQVUsSUFBSTtBQUVyQyxTQUFLLE9BQU8sU0FBUyxVQUFVO0FBQy9CLFNBQUssT0FBTyxTQUFTLFVBQVU7QUFHL0IsVUFBTSxPQUFPLGNBQWMsS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPO0FBQ2xELFFBQUksT0FBTyxHQUFHO0FBQ1osWUFBTSxPQUFPLEtBQUssSUFBSSxDQUFDLE9BQU8sRUFBRTtBQUNoQyxXQUFLLE1BQU07QUFDWCxXQUFLLE1BQU07QUFBQSxJQUNiO0FBRUEsU0FBSyxLQUFLLEtBQUssS0FBSztBQUNwQixTQUFLLEtBQUssS0FBSyxLQUFLO0FBRXBCLFVBQU0sVUFBVSxLQUFLLE1BQU0sUUFBUSxVQUFVLElBQUksS0FBSyxHQUFHLFFBQVEsVUFBVSxJQUFJLEtBQUssQ0FBQztBQUNyRixXQUFPO0FBQUEsTUFDTCxRQUFRLE9BQU87QUFBQSxNQUNmLGNBQWM7QUFBQSxNQUNkLFNBQVMsZUFBZSxLQUFLLElBQUksS0FBSyxFQUFFO0FBQUEsSUFDMUM7QUFBQSxFQUNGO0FBRU8sV0FBUyxrQkFDZCxTQUNBLFNBQ0EsVUFDQSxXQUFXLEtBQ1c7QUFDdEIsVUFBTSxNQUFNLHFCQUFxQixTQUFTLFFBQVE7QUFDbEQsVUFBTSxPQUFrQjtBQUFBLE1BQ3RCLEdBQUcsUUFBUSxXQUFXO0FBQUEsTUFDdEIsR0FBRyxRQUFRLFdBQVc7QUFBQSxNQUN0QixJQUFJLElBQUk7QUFBQSxNQUNSLElBQUksSUFBSTtBQUFBLElBQ1Y7QUFFQSxVQUFNLFNBQWlCLENBQUMsRUFBRSxHQUFHLEtBQUssR0FBRyxHQUFHLEtBQUssRUFBRSxDQUFDO0FBQ2hELFVBQU0sY0FBYyxRQUFRLGNBQWMsUUFBUSxlQUFlO0FBQ2pFLFFBQUksVUFBVSxLQUFLLE1BQU0sUUFBUSxVQUFVLElBQUksS0FBSyxHQUFHLFFBQVEsVUFBVSxJQUFJLEtBQUssQ0FBQztBQUNuRixRQUFJLGFBQWE7QUFDakIsUUFBSSxZQUFZLEtBQUssTUFBTSxLQUFLLElBQUksUUFBUSxVQUFVLEdBQUcsS0FBSyxJQUFJLFFBQVEsVUFBVSxDQUFDO0FBRXJGLGFBQVMsSUFBSSxHQUFHLEtBQUssVUFBVSxLQUFLO0FBQ2xDLFlBQU0sTUFBTSxnQkFBZ0IsTUFBTSxTQUFTLFFBQVE7QUFDbkQsVUFBSSxJQUFJLGVBQWUsUUFBUyxXQUFVLElBQUk7QUFFOUMsVUFBSSxJQUFJLE1BQU0sR0FBRztBQUNmLGVBQU8sS0FBSyxFQUFFLEdBQUcsS0FBSyxHQUFHLEdBQUcsS0FBSyxFQUFFLENBQUM7QUFBQSxNQUN0QztBQUdBLFlBQU0sUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLFFBQVEsVUFBVSxHQUFHLEtBQUssSUFBSSxRQUFRLFVBQVUsQ0FBQztBQUNuRixVQUFJLFNBQVMsUUFBUTtBQUNyQixVQUFJLFNBQVMsS0FBSyxHQUFJLFdBQVUsS0FBSyxLQUFLO0FBQzFDLFVBQUksU0FBUyxDQUFDLEtBQUssR0FBSSxXQUFVLEtBQUssS0FBSztBQUMzQyxvQkFBYyxLQUFLLElBQUksTUFBTTtBQUM3QixrQkFBWTtBQUVaLFVBQUksSUFBSSxnQkFBZ0IsYUFBYTtBQUNuQyxlQUFPLEtBQUssRUFBRSxHQUFHLEtBQUssR0FBRyxHQUFHLEtBQUssRUFBRSxDQUFDO0FBQ3BDLGVBQU87QUFBQSxVQUNMO0FBQUEsVUFDQSxTQUFTO0FBQUEsVUFDVCxlQUFlLElBQUk7QUFBQSxVQUNuQixTQUFTLElBQUk7QUFBQSxVQUNiLFVBQVUsRUFBRSxHQUFHLEtBQUssR0FBRyxHQUFHLEtBQUssRUFBRTtBQUFBLFFBQ25DO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxJQUFJLEtBQUssQ0FBQyxJQUFJLE9BQU8sS0FBSyxJQUFJLEtBQUssQ0FBQyxJQUFJLEtBQUs7QUFDcEQsZUFBTztBQUFBLFVBQ0w7QUFBQSxVQUNBLFNBQVMsYUFBYSxNQUFNLFVBQVU7QUFBQSxVQUN0QyxlQUFlLElBQUk7QUFBQSxVQUNuQjtBQUFBLFVBQ0EsVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQSxTQUFTLGFBQWEsT0FBTyxVQUFVLGNBQWMsTUFBTSxVQUFVO0FBQUEsTUFDckUsZUFBZSxlQUFlLEtBQUssSUFBSSxLQUFLLEVBQUU7QUFBQSxNQUM5QztBQUFBLE1BQ0EsVUFBVTtBQUFBLElBQ1o7QUFBQSxFQUNGOzs7QUQzRkEsTUFBTSxZQUFZO0FBQ2xCLE1BQU0sWUFBWTtBQUdsQixNQUFNLGlCQUFpQixNQUFNO0FBQzdCLE1BQU0saUJBQWlCLFFBQVE7QUFDL0IsTUFBTSxtQkFBbUIsTUFBTTtBQUMvQixNQUFNLG1CQUFtQixRQUFRO0FBRTFCLE1BQU0sY0FBTixjQUEwQixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUNwQztBQUFBLElBQ0EsY0FBMkI7QUFBQSxJQUMzQixVQUF5QixTQUFTLENBQUM7QUFBQSxJQUNuQztBQUFBLElBRUEsUUFBa0I7QUFBQSxJQUNsQixhQUFhO0FBQUEsSUFDYixXQUFXO0FBQUEsSUFDWCxhQUFtQztBQUFBLE1BQ3pDLFFBQVEsQ0FBQztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsZUFBZTtBQUFBLE1BQ2YsU0FBUztBQUFBLE1BQ1QsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUVRLE9BQWtCLEVBQUUsR0FBRyxNQUFNLEdBQUcsR0FBRyxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsSUFDaEQsZ0JBQWdCO0FBQUEsSUFDaEIsYUFBYTtBQUFBLElBQ2IsWUFBWTtBQUFBLElBQ1osWUFBWTtBQUFBLElBQ1osV0FBVztBQUFBLElBQ1gsV0FBVztBQUFBLElBQ1gsU0FBUztBQUFBO0FBQUEsSUFHVCxZQUFZO0FBQUEsSUFDWixVQUFVO0FBQUEsSUFDVixVQUFVO0FBQUE7QUFBQSxJQUdWO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUEsY0FBc0IsQ0FBQztBQUFBLElBQ3ZCLFNBQXdCLENBQUM7QUFBQSxJQUN6QixjQUE0QixDQUFDO0FBQUEsSUFDN0IsUUFBd0IsQ0FBQztBQUFBLElBQ3pCLGNBQW9CLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLElBQ2pDLGlCQUFpQjtBQUFBLElBQ2pCLGdCQUFnQjtBQUFBLElBRWhCO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssY0FBYyxDQUFDO0FBQUEsSUFDOUI7QUFBQSxJQUVBLFVBQVUsV0FBMkIsU0FBeUI7QUFDNUQsV0FBSyxZQUFZO0FBQ2pCLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFdBQUssS0FBSyxNQUFNLGdCQUFnQix5Q0FBeUM7QUFDekUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLGlDQUFpQztBQUNqRSxXQUFLLEtBQUssTUFBTSxZQUFZLDZCQUE2QjtBQUFBLElBQzNEO0FBQUEsSUFFQSxTQUFlO0FBRWIsV0FBSyxTQUFTLENBQUM7QUFDZixXQUFLLGNBQWMsQ0FBQztBQUNwQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxXQUFXO0FBRWhCLFdBQUssVUFBVSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsY0FBYyxFQUFFLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxDQUFDO0FBQ2xGLFdBQUssVUFBVSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUc3QyxXQUFLLFFBQVEsQ0FBQztBQUNkLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssTUFBTSxLQUFLO0FBQUEsVUFDZCxJQUFJLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUMzQixJQUFJLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUMzQixHQUFHLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUN6QixPQUFPLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM5QixjQUFjLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFFBQzFDLENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyxjQUFjLENBQUM7QUFDcEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxZQUFZLEtBQUs7QUFBQSxVQUNwQixJQUFJLEtBQUssT0FBTyxJQUFJLE9BQU8sWUFBWTtBQUFBLFVBQ3ZDLElBQUksS0FBSyxPQUFPLElBQUksT0FBTyxZQUFZO0FBQUEsVUFDdkMsS0FBSyxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsT0FBTyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDaEMsQ0FBQztBQUFBLE1BQ0g7QUFHQSxXQUFLLFlBQVksS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFlBQVksRUFBRSxVQUFVLEtBQUssY0FBYyxFQUFFLFNBQVMsQ0FBQztBQUM3RixXQUFLLFlBQVksS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFlBQVksRUFBRSxVQUFVLEtBQUssY0FBYyxFQUFFLFNBQVMsQ0FBQztBQUc3RixXQUFLLGNBQWMsS0FBSyxJQUNyQixNQUFNLEdBQUcsR0FBRyxVQUFVLEVBQ3RCLFVBQVUsS0FBSyxHQUFHLEVBQ2xCLFNBQVMsQ0FBQyxFQUNWLFNBQVMsSUFBSTtBQUVoQixXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFHOUMsV0FBSyxZQUFZLEtBQUssSUFDbkIsS0FBSyxHQUFHLEdBQUcsSUFBSTtBQUFBLFFBQ2QsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLENBQUMsRUFDaEIsU0FBUyxDQUFDLEVBQ1YsV0FBVyxLQUFLO0FBR25CLFdBQUssYUFBYSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLENBQUM7QUFDckQsWUFBTSxXQUFXLEtBQUssSUFDbkIsTUFBTSxLQUFLLElBQUksWUFBWSxFQUMzQixVQUFVLEtBQUssY0FBYyxFQUM3QixlQUFlLEtBQUssR0FBRztBQUMxQixZQUFNLGFBQWEsS0FBSyxJQUNyQixNQUFNLElBQUksS0FBSyxZQUFZLEVBQzNCLFVBQVUsS0FBSyxjQUFjLEVBQzdCLGVBQWUsS0FBSyxHQUFHO0FBQzFCLFdBQUssV0FBVyxJQUFJLENBQUMsVUFBVSxVQUFVLENBQUM7QUFHMUMsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELGFBQUssV0FBVyxzQkFBc0I7QUFDdEMsWUFBSSxLQUFLLGdCQUFnQixhQUFhLEtBQUssVUFBVSxTQUFVO0FBQy9ELGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUsscUJBQXFCLE9BQU87QUFBQSxNQUNuQyxDQUFDO0FBQ0QsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELFlBQUksQ0FBQyxLQUFLLGlCQUFpQixLQUFLLGdCQUFnQixhQUFhLEtBQUssVUFBVSxTQUFVO0FBQ3RGLGFBQUsscUJBQXFCLE9BQU87QUFBQSxNQUNuQyxDQUFDO0FBQ0QsV0FBSyxNQUFNLEdBQUcsYUFBYSxNQUFNO0FBQy9CLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsQ0FBQztBQUVELFdBQUssY0FBYyxNQUFNLEtBQUssZUFBZTtBQUM3QyxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssV0FBVztBQUN4QyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLFdBQVc7QUFBQSxNQUMzQyxDQUFDO0FBRUQsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZUFBZSxLQUFLLFdBQVc7QUFDcEMsV0FBSyxXQUFXLGFBQWE7QUFBQSxJQUMvQjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUdyQixZQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLElBQUk7QUFDM0MsV0FBSyxRQUFRLFlBQVksSUFBSSxLQUFLLElBQUksR0FBRyxFQUFFLFNBQVMsT0FBTztBQUczRCxZQUFNLGFBQWEsSUFBSSxJQUFJO0FBQzNCLFlBQU0sVUFBVSxhQUFhLE1BQU0sSUFBSSxNQUFNLEtBQUs7QUFDbEQsWUFBTSxhQUFhLGFBQWEsTUFBTSxJQUFJLE1BQU0sS0FBSztBQUNyRCxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxFQUFFO0FBQ25DLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLFVBQVUsVUFBVTtBQUVyRCxXQUFLLFlBQVksS0FBSyxJQUFJLFNBQVMsV0FBVyxTQUFTLFNBQVM7QUFDaEUsV0FBSyxVQUFVLElBQUk7QUFDbkIsV0FBSyxVQUFVLFVBQVUsU0FBUztBQUdsQyxXQUFLLFdBQVcsWUFBWSxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQzdDLFlBQU0sYUFBYSxLQUFLLElBQUksR0FBRyxDQUFDLElBQUk7QUFDcEMsV0FBSyxXQUFXLFNBQVMsY0FBQUEsUUFBTyxLQUFLLE1BQU0sWUFBWSxNQUFNLElBQUksQ0FBQztBQUVsRSxXQUFLLHFCQUFxQjtBQUFBLElBQzVCO0FBQUEsSUFFUSxjQUFjLElBQVksSUFBa0I7QUFDbEQsYUFBTztBQUFBLFFBQ0wsR0FBRyxLQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsUUFDNUIsR0FBRyxLQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsTUFDOUI7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLElBQVksSUFBa0I7QUFDbEQsYUFBTztBQUFBLFFBQ0wsSUFBSSxLQUFLLEtBQUssV0FBVyxLQUFLO0FBQUEsUUFDOUIsSUFBSSxLQUFLLEtBQUssV0FBVyxLQUFLO0FBQUEsTUFDaEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxxQkFBcUIsU0FBcUM7QUFDaEUsWUFBTSxVQUFVLEtBQUssY0FBYyxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQ3ZELFlBQU0sS0FBSyxRQUFRLElBQUksS0FBSyxRQUFRLFdBQVc7QUFDL0MsWUFBTSxLQUFLLFFBQVEsSUFBSSxLQUFLLFFBQVEsV0FBVztBQUMvQyxVQUFJLEtBQUssTUFBTSxJQUFJLEVBQUUsSUFBSSxHQUFJO0FBRTdCLFVBQUksTUFBTSxLQUFLLE1BQU0sQ0FBQyxJQUFJLEtBQUssSUFBSSxJQUFJLEVBQUUsQ0FBQyxLQUFLLE1BQU0sS0FBSztBQUMxRCxZQUFNLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssTUFBTSxHQUFHLEdBQUcsS0FBSyxFQUFFO0FBQ2hELFdBQUssV0FBVyxZQUFZLEdBQUc7QUFBQSxJQUNqQztBQUFBLElBRUEsZUFBZSxRQUEyQjtBQUN4QyxXQUFLLGNBQWM7QUFDbkIsWUFBTSxVQUFVLFdBQVc7QUFDM0IsV0FBSyxZQUFZLFdBQVcsT0FBTztBQUNuQyxXQUFLLFdBQVcsV0FBVyxDQUFDLE9BQU87QUFDbkMsV0FBSyxXQUFXLFdBQVcsQ0FBQyxPQUFPO0FBQ25DLFdBQUssYUFBYSxXQUFXLENBQUMsT0FBTztBQUNyQyxVQUFJLFNBQVM7QUFDWCxhQUFLLFdBQVcsV0FBVyxLQUFLO0FBQUEsTUFDbEM7QUFBQSxJQUNGO0FBQUEsSUFFQSxZQUFZLFNBQXdCLFlBQW9CLFVBQXdCO0FBQzlFLFdBQUssVUFBVTtBQUNmLFdBQUssYUFBYTtBQUNsQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRUEsa0JBQXdCO0FBQ3RCLFdBQUssUUFBUTtBQUNiLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssYUFBYTtBQUNsQixXQUFLLFlBQVk7QUFDakIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxjQUFjLENBQUM7QUFDcEIsV0FBSyxZQUFZO0FBRWpCLFdBQUssT0FBTztBQUFBLFFBQ1YsR0FBRyxLQUFLLFFBQVEsV0FBVztBQUFBLFFBQzNCLEdBQUcsS0FBSyxRQUFRLFdBQVc7QUFBQSxRQUMzQixJQUFJO0FBQUEsUUFDSixJQUFJO0FBQUEsTUFDTjtBQUVBLFVBQUksS0FBSyxhQUFhLEtBQUssV0FBVztBQUNwQyxhQUFLLFVBQVUsV0FBVyxLQUFLLGdCQUFnQixPQUFPLEVBQUUsU0FBUyxDQUFDLEVBQUUsWUFBWSxDQUFDO0FBQ2pGLGFBQUssVUFBVSxXQUFXLEtBQUssZ0JBQWdCLE9BQU8sRUFBRSxTQUFTLENBQUMsRUFBRSxZQUFZLENBQUM7QUFBQSxNQUNuRjtBQUVBLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUsscUJBQXFCO0FBQUEsSUFDNUI7QUFBQSxJQUVBLGdCQUFnQixZQUFvQixVQUF3QjtBQUMxRCxXQUFLLGFBQWEsY0FBQUEsUUFBTyxLQUFLLE1BQU0sWUFBWSxLQUFLLENBQUc7QUFDeEQsV0FBSyxXQUFXLGNBQUFBLFFBQU8sS0FBSyxNQUFNLFVBQVUsS0FBSyxFQUFFO0FBQ25ELFVBQUksS0FBSyxVQUFVLFVBQVU7QUFDM0IsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQjtBQUFBLElBQ0Y7QUFBQSxJQUVBLHNCQUE0QjtBQUMxQixXQUFLLGFBQWEsa0JBQWtCLEtBQUssU0FBUyxLQUFLLFlBQVksS0FBSyxVQUFVLEdBQUc7QUFDckYsV0FBSyxXQUFXLGdCQUFnQixLQUFLLE9BQU8sS0FBSyxZQUFZLE9BQU8sS0FBSyxVQUFVO0FBQUEsSUFDckY7QUFBQSxJQUVBLFNBQWtCO0FBQ2hCLFVBQUksS0FBSyxnQkFBZ0IsYUFBYSxLQUFLLFVBQVUsU0FBVSxRQUFPO0FBQ3RFLFlBQU0sTUFBTSxxQkFBcUIsS0FBSyxZQUFZLEtBQUssUUFBUTtBQUMvRCxXQUFLLE9BQU87QUFBQSxRQUNWLEdBQUcsS0FBSyxRQUFRLFdBQVc7QUFBQSxRQUMzQixHQUFHLEtBQUssUUFBUSxXQUFXO0FBQUEsUUFDM0IsSUFBSSxJQUFJO0FBQUEsUUFDUixJQUFJLElBQUk7QUFBQSxNQUNWO0FBQ0EsV0FBSyxRQUFRO0FBQ2IsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssWUFBWSxLQUFLO0FBQUEsUUFDcEIsS0FBSyxLQUFLLElBQUksS0FBSyxRQUFRLFVBQVU7QUFBQSxRQUNyQyxLQUFLLEtBQUssSUFBSSxLQUFLLFFBQVEsVUFBVTtBQUFBLE1BQ3ZDO0FBQ0EsV0FBSyxjQUFjLENBQUMsRUFBRSxHQUFHLEtBQUssS0FBSyxHQUFHLEdBQUcsS0FBSyxLQUFLLEVBQUUsQ0FBQztBQUN0RCxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRUEsVUFBVSxHQUFrQjtBQUMxQixXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRUEsY0FLRTtBQUNBLGFBQU87QUFBQSxRQUNMLE9BQU8sS0FBSztBQUFBLFFBQ1osbUJBQW1CLE9BQU8sS0FBSyxXQUFXLGNBQWMsUUFBUSxDQUFDLENBQUM7QUFBQSxRQUNsRSxrQkFBa0IsS0FBSyxXQUFXO0FBQUEsUUFDbEMsUUFBUTtBQUFBLFVBQ04sR0FBRyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksRUFBRSxJQUFJO0FBQUEsVUFDbEMsR0FBRyxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksRUFBRSxJQUFJO0FBQUEsVUFDbEMsSUFBSSxLQUFLLE1BQU0sS0FBSyxLQUFLLEtBQUssRUFBRSxJQUFJO0FBQUEsVUFDcEMsSUFBSSxLQUFLLE1BQU0sS0FBSyxLQUFLLEtBQUssRUFBRSxJQUFJO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFHQSxrQkFBa0IsU0FBdUI7QUFDdkMsVUFBSSxZQUFZLEtBQUssSUFBSSxHQUFHLE9BQU87QUFDbkMsYUFBTyxZQUFZLE1BQVE7QUFDekIsY0FBTSxPQUFPLEtBQUssSUFBSSxXQUFXLFFBQVE7QUFDekMsYUFBSyxVQUFVLElBQUk7QUFDbkIscUJBQWE7QUFBQSxNQUNmO0FBQ0EsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRVMsT0FBTyxPQUFlLFNBQXVCO0FBQ3BELFVBQUksS0FBSyxPQUFRO0FBQ2pCLFlBQU0sS0FBSyxLQUFLLElBQUksVUFBVSxLQUFNLElBQUk7QUFDeEMsV0FBSyxZQUFZO0FBRWpCLFVBQUksS0FBSyxnQkFBZ0IsU0FBUztBQUNoQyxhQUFLLFdBQVcsV0FBVyxLQUFLLElBQUksS0FBSyxXQUFXLElBQUksSUFBSTtBQUM1RCxhQUFLLFdBQVcsSUFBSSxLQUFLLE1BQU0sU0FBUyxPQUFPLEtBQUssSUFBSSxLQUFLLFdBQVcsR0FBRyxJQUFJO0FBQy9FLGFBQUsseUJBQXlCO0FBQzlCO0FBQUEsTUFDRjtBQUVBLFdBQUssWUFBWTtBQUNqQixhQUFPLEtBQUssWUFBWSxVQUFVO0FBQ2hDLGFBQUssVUFBVSxRQUFRO0FBQ3ZCLGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBRUEsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRVEsVUFBVSxJQUFrQjtBQUVsQyxVQUFJLEtBQUssUUFBUSxVQUFVLE1BQU0sS0FBSyxLQUFLLFFBQVEsVUFBVSxNQUFNLEdBQUc7QUFDcEUsY0FBTSxLQUFLLEtBQUssUUFBUSxVQUFVLElBQUk7QUFDdEMsY0FBTSxLQUFLLEtBQUssUUFBUSxVQUFVLElBQUk7QUFDdEMsbUJBQVcsS0FBSyxLQUFLLGFBQWE7QUFDaEMsWUFBRSxLQUFLLEtBQUs7QUFDWixZQUFFLEtBQUssS0FBSztBQUNaLGNBQUksRUFBRSxJQUFJLFlBQVksSUFBSyxHQUFFLEtBQUssWUFBWTtBQUM5QyxjQUFJLEVBQUUsSUFBSSxDQUFDLFlBQVksSUFBSyxHQUFFLEtBQUssWUFBWTtBQUMvQyxjQUFJLEVBQUUsSUFBSSxZQUFZLElBQUssR0FBRSxLQUFLLFlBQVk7QUFDOUMsY0FBSSxFQUFFLElBQUksQ0FBQyxZQUFZLElBQUssR0FBRSxLQUFLLFlBQVk7QUFBQSxRQUNqRDtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksS0FBSyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNoRCxjQUFNLElBQUksS0FBSyxPQUFPLENBQUM7QUFDdkIsVUFBRSxPQUFPLEtBQUssRUFBRSxLQUFLLEtBQUssWUFBWTtBQUN0QyxVQUFFLE9BQU8sS0FBSyxFQUFFLEtBQUssS0FBSyxZQUFZO0FBQ3RDLFVBQUUsT0FBTyxZQUFZLEVBQUUsV0FBVztBQUNsQyxVQUFFLFFBQVE7QUFDVixVQUFFLE9BQU8sU0FBUyxjQUFBQSxRQUFPLEtBQUssTUFBTSxFQUFFLE9BQU8sS0FBSyxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3pEO0FBRUEsVUFBSSxLQUFLLFVBQVUsVUFBVTtBQUUzQixhQUFLLGlCQUFpQixLQUFLLElBQUksR0FBRyxLQUFLLGlCQUFpQixLQUFLLElBQUk7QUFDakU7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFVBQVUsU0FBVTtBQUU3QixXQUFLLGlCQUFpQjtBQUN0QixZQUFNLFVBQVUsZ0JBQWdCLEtBQUssTUFBTSxLQUFLLFNBQVMsRUFBRTtBQUMzRCxXQUFLLFlBQVksUUFBUTtBQUd6QixZQUFNLE9BQU8sS0FBSyxZQUFZLEtBQUssWUFBWSxTQUFTLENBQUM7QUFDekQsVUFBSSxDQUFDLFFBQVEsS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssR0FBRyxLQUFLLEtBQUssSUFBSSxLQUFLLENBQUMsSUFBSSxHQUFHO0FBQ3ZFLGFBQUssWUFBWSxLQUFLLEVBQUUsR0FBRyxLQUFLLEtBQUssR0FBRyxHQUFHLEtBQUssS0FBSyxFQUFFLENBQUM7QUFDeEQsWUFBSSxLQUFLLFlBQVksU0FBUyxJQUFLLE1BQUssWUFBWSxNQUFNO0FBQUEsTUFDNUQ7QUFHQSxZQUFNLFFBQVEsS0FBSztBQUFBLFFBQ2pCLEtBQUssS0FBSyxJQUFJLEtBQUssUUFBUSxVQUFVO0FBQUEsUUFDckMsS0FBSyxLQUFLLElBQUksS0FBSyxRQUFRLFVBQVU7QUFBQSxNQUN2QztBQUNBLFVBQUksU0FBUyxRQUFRLEtBQUs7QUFDMUIsVUFBSSxTQUFTLEtBQUssR0FBSSxXQUFVLEtBQUssS0FBSztBQUMxQyxVQUFJLFNBQVMsQ0FBQyxLQUFLLEdBQUksV0FBVSxLQUFLLEtBQUs7QUFDM0MsV0FBSyxjQUFjLEtBQUssSUFBSSxNQUFNO0FBQ2xDLFdBQUssWUFBWTtBQUVqQixXQUFLLFdBQVcsZ0JBQWdCLEtBQUssT0FBTyxRQUFRLFNBQVMsS0FBSyxXQUFXLEtBQUssVUFBVTtBQUU1RixZQUFNLGNBQWMsS0FBSyxRQUFRLGNBQWMsS0FBSyxRQUFRLGVBQWU7QUFDM0UsVUFBSSxRQUFRLGdCQUFnQixhQUFhO0FBQ3ZDLFlBQUksUUFBUSxVQUFVLHNCQUFzQjtBQUUxQyxlQUFLLFFBQVE7QUFDYixlQUFLLGlCQUFpQjtBQUN0QixnQkFBTSxNQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssUUFBUSxVQUFVLEtBQUssS0FBSyxJQUFJLEdBQUcsUUFBUSxZQUFZO0FBQ3RGLGdCQUFNLE1BQU0sS0FBSyxLQUFLLElBQUksS0FBSyxRQUFRLFVBQVUsS0FBSyxLQUFLLElBQUksR0FBRyxRQUFRLFlBQVk7QUFDdEYsZUFBSyxjQUFjO0FBQUEsWUFDakIsR0FBRyxNQUFNLEtBQUssUUFBUSxlQUFlLEtBQUssUUFBUSxjQUFjO0FBQUEsWUFDaEUsR0FBRyxNQUFNLEtBQUssUUFBUSxlQUFlLEtBQUssUUFBUSxjQUFjO0FBQUEsVUFDbEU7QUFDQSxlQUFLLEtBQUssSUFBSSxLQUFLLFFBQVEsVUFBVSxJQUFJLEtBQUssWUFBWTtBQUMxRCxlQUFLLEtBQUssSUFBSSxLQUFLLFFBQVEsVUFBVSxJQUFJLEtBQUssWUFBWTtBQUMxRCxlQUFLLEtBQUssS0FBSztBQUNmLGVBQUssS0FBSyxLQUFLO0FBQ2YsZUFBSyxXQUFXLFVBQVUsVUFBVSxRQUFRLE9BQU87QUFBQSxRQUNyRCxPQUFPO0FBRUwsZUFBSyxRQUFRO0FBQ2IsZUFBSyxtQkFBbUIsS0FBSyxLQUFLLEdBQUcsS0FBSyxLQUFLLEdBQUcsUUFBUSxPQUFPO0FBQ2pFLGVBQUssVUFBVSxXQUFXLEtBQUs7QUFDL0IsZUFBSyxVQUFVLFNBQVMsSUFBSTtBQUM1QixlQUFLLFdBQVcsVUFBVSxhQUFhLFFBQVEsT0FBTztBQUFBLFFBQ3hEO0FBQ0E7QUFBQSxNQUNGO0FBR0EsWUFBTSxjQUFjLEtBQUssSUFBSSxLQUFLLEtBQUssQ0FBQyxJQUFJLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxDQUFDLElBQUk7QUFDM0UsWUFBTSxVQUFVLEtBQUssZ0JBQWdCLEtBQU8sZUFBZSxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssRUFBRSxJQUFJO0FBQ3pGLFlBQU0sY0FBYyxLQUFLLGFBQWEsS0FBSyxLQUFLLFFBQVEsS0FBSyxnQkFBZ0I7QUFFN0UsVUFBSSxlQUFlLFdBQVcsYUFBYTtBQUN6QyxjQUFNLE9BQW9CLEtBQUssYUFBYSxRQUFRLGNBQWMsYUFBYTtBQUMvRSxhQUFLLFFBQVE7QUFDYixhQUFLLFdBQVcsVUFBVSxNQUFNLFFBQVEsT0FBTztBQUFBLE1BQ2pEO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQW1CLElBQVksSUFBWSxlQUE2QjtBQUM5RSxXQUFLLFlBQVk7QUFDakIsWUFBTSxXQUFXLEtBQUssY0FBYyxJQUFJLEVBQUU7QUFDMUMsWUFBTSxRQUFRO0FBQ2QsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxNQUFPLEtBQUssS0FBSyxJQUFJLElBQUssU0FBUyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQ2hFLGNBQU0sT0FBTyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU8sS0FBSyxJQUFJLEtBQUssZ0JBQWdCLENBQUc7QUFDMUUsY0FBTSxRQUFRLEtBQUssSUFDaEIsTUFBTSxTQUFTLEdBQUcsU0FBUyxHQUFHLGNBQWMsRUFDNUMsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxDQUFDLEVBQ1YsVUFBVSxPQUFPLEtBQUssT0FBTyxJQUFJLFFBQVEsS0FBSyxTQUFTLEVBQ3ZELFlBQVksS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLLENBQUM7QUFFMUMsYUFBSyxPQUFPLEtBQUs7QUFBQSxVQUNmLFFBQVE7QUFBQSxVQUNSLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFVBQ3BCLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFVBQ3BCLFdBQVcsS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQ2xDLE1BQU0sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQzlCLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsaUJBQVcsS0FBSyxLQUFLLFFBQVE7QUFDM0IsVUFBRSxPQUFPLFFBQVE7QUFBQSxNQUNuQjtBQUNBLFdBQUssU0FBUyxDQUFDO0FBQUEsSUFDakI7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxVQUFJLENBQUMsS0FBSyxhQUFhLENBQUMsS0FBSyxhQUFhLENBQUMsS0FBSyxZQUFhO0FBRTdELFlBQU0sZUFBZSxLQUFLLGNBQWMsS0FBSyxRQUFRLFVBQVUsR0FBRyxLQUFLLFFBQVEsVUFBVSxDQUFDO0FBQzFGLFlBQU0sZUFBaUIsS0FBSyxRQUFRLGVBQWUsSUFBSyxtQkFBb0IsS0FBSztBQUNqRixXQUFLLFVBQVUsWUFBWSxhQUFhLEdBQUcsYUFBYSxDQUFDLEVBQUUsZUFBZSxjQUFjLFlBQVk7QUFFcEcsWUFBTSxjQUFjLEtBQUssY0FBYyxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUMvRCxZQUFNLGVBQWlCLEtBQUssUUFBUSxjQUFjLElBQUssbUJBQW9CLEtBQUs7QUFDaEYsV0FBSyxVQUFVLFlBQVksWUFBWSxHQUFHLFlBQVksQ0FBQyxFQUFFLGVBQWUsY0FBYyxZQUFZO0FBRWxHLFVBQUksS0FBSyxVQUFVLFVBQVU7QUFDM0IsYUFBSyxVQUFVLFlBQVk7QUFBQSxNQUM3QjtBQUdBLFlBQU0sY0FBYyxLQUFLLGNBQWMsTUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLFdBQVcsR0FBRyxJQUFJLENBQUM7QUFDckYsWUFBTSxZQUFZLEtBQUssS0FBSztBQUM1QixXQUFLLFlBQVksWUFBWSxZQUFZLEdBQUcsWUFBWSxDQUFDLEVBQUUsZUFBZSxXQUFXLFNBQVM7QUFHOUYsWUFBTSxXQUNKLEtBQUssZ0JBQWdCLGFBQWEsUUFBUSxLQUFLLFNBQVMsVUFBVSxXQUFXO0FBQy9FLFdBQUssVUFBVSxXQUFXLFFBQVE7QUFDbEMsVUFBSSxVQUFVO0FBQ1osY0FBTSxJQUFJLEtBQUssUUFBUTtBQUN2QixhQUFLLFVBQVU7QUFBQSxVQUNiLFlBQU8sRUFBRSxXQUFXLGlCQUFZLEVBQUUsY0FBYyxjQUFjLEVBQUUsVUFBVTtBQUFBLFFBQzVFO0FBQ0EsYUFBSyxVQUFVO0FBQUEsVUFDYixhQUFhO0FBQUEsVUFDYixhQUFhLEtBQUssS0FBSyxRQUFRLGVBQWUsTUFBTSxLQUFLO0FBQUEsUUFDM0Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsMkJBQWlDO0FBQ3ZDLFdBQUssUUFBUSxNQUFNO0FBQ25CLFdBQUssU0FBUyxNQUFNO0FBQ3BCLFlBQU0sS0FBSyxLQUFLLE1BQU0sUUFBUTtBQUM5QixZQUFNLEtBQUssS0FBSyxNQUFNLFNBQVM7QUFFL0IsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsY0FBTSxLQUFLLE9BQU8sT0FBTyxLQUFLLElBQUksS0FBSyxXQUFXLE1BQU0sRUFBRSxZQUFZO0FBQ3RFLGFBQUssUUFBUSxVQUFVLFVBQVUsRUFBRSxRQUFRLEVBQUU7QUFDN0MsYUFBSyxRQUFRLFdBQVcsS0FBSyxFQUFFLEdBQUcsS0FBSyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQUEsTUFDakQ7QUFHQSxZQUFNLFFBQVEsSUFBSSxLQUFLLElBQUksS0FBSyxXQUFXLENBQUcsSUFBSTtBQUNsRCxZQUFNLElBQUksTUFBTSxLQUFLLElBQUksS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU0sSUFBSSxNQUFNO0FBQ3RFLFdBQUssUUFBUSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQ3hDLFdBQUssUUFBUSxhQUFhLEtBQUssSUFBSSxLQUFLLEdBQUcsQ0FBQztBQUFBLElBQzlDO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsV0FBSyxRQUFRLE1BQU07QUFDbkIsV0FBSyxTQUFTLE1BQU07QUFHcEIsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsY0FBTSxLQUFLLEtBQUssY0FBYyxFQUFFLElBQUksS0FBSyxFQUFFLElBQUksR0FBRztBQUNsRCxjQUFNLEtBQUssT0FBTyxPQUFPLEtBQUssSUFBSSxLQUFLLFdBQVcsTUFBTSxFQUFFLFlBQVk7QUFDdEUsYUFBSyxRQUFRLFVBQVUsVUFBVSxFQUFFLFFBQVEsRUFBRTtBQUM3QyxhQUFLLFFBQVEsV0FBVyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQztBQUFBLE1BQ3pDO0FBR0EsaUJBQVcsU0FBUyxLQUFLLFFBQVEsWUFBWTtBQUMzQyxjQUFNLE1BQU0sS0FBSyxjQUFjLE1BQU0sR0FBRyxNQUFNLENBQUM7QUFDL0MsY0FBTSxJQUFJLE1BQU0sU0FBUyxLQUFLO0FBRTlCLGFBQUssUUFBUSxVQUFVLFNBQVUsSUFBSTtBQUNyQyxhQUFLLFFBQVEsV0FBVyxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUM7QUFDdkMsYUFBSyxRQUFRLFVBQVUsU0FBVSxJQUFJO0FBQ3JDLGFBQUssUUFBUSxXQUFXLElBQUksSUFBSSxJQUFJLE1BQU0sSUFBSSxJQUFJLElBQUksTUFBTSxJQUFJLElBQUk7QUFDcEUsYUFBSyxRQUFRLFVBQVUsVUFBVSxJQUFJO0FBQ3JDLGFBQUssUUFBUSxXQUFXLElBQUksSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksTUFBTSxJQUFJLElBQUk7QUFDbkUsYUFBSyxRQUFRLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDMUMsYUFBSyxRQUFRLGFBQWEsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDO0FBQUEsTUFDM0M7QUFHQSxZQUFNLFVBQVUsS0FBSyxRQUFRLFVBQVUsTUFBTSxLQUFLLEtBQUssUUFBUSxVQUFVLE1BQU07QUFDL0UsVUFBSSxTQUFTO0FBQ1gsY0FBTSxPQUFPLEtBQUssTUFBTSxLQUFLLFFBQVEsVUFBVSxHQUFHLEtBQUssUUFBUSxVQUFVLENBQUM7QUFDMUUsY0FBTSxLQUFLLEtBQUssUUFBUSxVQUFVLElBQUk7QUFDdEMsY0FBTSxLQUFLLEtBQUssUUFBUSxVQUFVLElBQUk7QUFDdEMsbUJBQVcsS0FBSyxLQUFLLGFBQWE7QUFDaEMsZ0JBQU0sS0FBSyxLQUFLLGNBQWMsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUN0QyxnQkFBTSxLQUFLLEtBQUssY0FBYyxFQUFFLElBQUksS0FBSyxFQUFFLEtBQUssRUFBRSxJQUFJLEtBQUssRUFBRSxHQUFHO0FBQ2hFLGVBQUssUUFBUSxVQUFVLEtBQUssU0FBVSxFQUFFLEtBQUs7QUFDN0MsZUFBSyxRQUFRLFlBQVksR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDakQ7QUFHQSxZQUFJLEtBQUssU0FBUyxVQUFVLFNBQVM7QUFDbkMscUJBQVcsTUFBTSxDQUFDLE1BQU0sR0FBRyxHQUFHLEdBQUc7QUFDL0Isa0JBQU0sS0FBSyxLQUFLLGNBQWMsSUFBSSxJQUFJO0FBQ3RDLGtCQUFNLEtBQUssS0FBSyxjQUFjLEtBQUssS0FBSyxJQUFJLE9BQU8sS0FBSyxFQUFFO0FBQzFELGlCQUFLLFNBQVMsVUFBVSxHQUFHLFNBQVUsR0FBRztBQUN4QyxpQkFBSyxTQUFTLFlBQVksR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ2hELGlCQUFLLFNBQVMsVUFBVSxTQUFVLEdBQUc7QUFDckMsaUJBQUssU0FBUyxXQUFXLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRztBQUFBLFVBQzFDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLGVBQWUsS0FBSyxjQUFjLEtBQUssUUFBUSxVQUFVLEdBQUcsS0FBSyxRQUFRLFVBQVUsQ0FBQztBQUcxRixVQUFJLEtBQUssU0FBUyxVQUFVLFNBQVM7QUFDbkMsbUJBQVcsUUFBUSxDQUFDLEtBQUssS0FBSyxHQUFHLEdBQUc7QUFDbEMsZUFBSyxRQUFRLFVBQVUsR0FBRyxTQUFVLElBQUk7QUFDeEMsZUFBSyxRQUFRO0FBQUEsWUFDWCxhQUFhO0FBQUEsWUFDYixhQUFhO0FBQUEsWUFDYixLQUFLLFFBQVEsZUFBZSxPQUFPLEtBQUs7QUFBQSxVQUMxQztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsWUFBTSxZQUFZLGVBQWUsS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLEVBQUU7QUFDM0QsVUFBSSxZQUFZO0FBQ2hCLFVBQUksS0FBSyxVQUFVLFVBQVU7QUFDM0IsWUFBSSxLQUFLLFdBQVcsWUFBWSxPQUFPO0FBQ3JDLHNCQUFZO0FBQUEsUUFDZCxXQUFXLEtBQUssV0FBVyxpQkFBaUIsc0JBQXNCO0FBQ2hFLHNCQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0YsV0FBVyxLQUFLLFVBQVUsVUFBVTtBQUNsQyxvQkFBWSxZQUFZLHVCQUF1QixVQUFXO0FBQUEsTUFDNUQsV0FBVyxLQUFLLFVBQVUsYUFBYTtBQUNyQyxvQkFBWTtBQUFBLE1BQ2QsV0FBVyxLQUFLLFVBQVUsY0FBYyxLQUFLLFVBQVUsVUFBVTtBQUMvRCxvQkFBWTtBQUFBLE1BQ2Q7QUFFQSxZQUFNLFFBQVEsSUFBSSxLQUFLLElBQUksS0FBSyxXQUFXLEdBQUcsSUFBSTtBQUNsRCxZQUFNLGFBQWEsS0FBSyxRQUFRLGVBQWUsTUFBTSxLQUFLLFlBQVk7QUFDdEUsV0FBSyxRQUFRLFVBQVUsR0FBRyxXQUFXLElBQUk7QUFDekMsV0FBSyxRQUFRLGFBQWEsYUFBYSxHQUFHLGFBQWEsR0FBRyxZQUFZLENBQUM7QUFDdkUsV0FBSyxRQUFRLFVBQVUsS0FBSyxXQUFXLElBQUk7QUFDM0MsV0FBSyxRQUFRLGFBQWEsYUFBYSxHQUFHLGFBQWEsR0FBRyxTQUFTO0FBR25FLFVBQUksS0FBSyxVQUFVLFlBQVksS0FBSyxXQUFXLE9BQU8sU0FBUyxHQUFHO0FBQ2hFLGNBQU0sV0FBVyxRQUFRLEtBQUssU0FBUyxVQUFVLFVBQVU7QUFDM0QsY0FBTSxTQUFTLFdBQ1gsS0FBSyxXQUFXLE9BQU8sU0FDdkIsS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLEtBQUssV0FBVyxPQUFPLFNBQVMsSUFBSSxDQUFDO0FBRWpFLGlCQUFTLElBQUksR0FBRyxJQUFJLFFBQVEsS0FBSztBQUMvQixnQkFBTSxLQUFLLEtBQUssY0FBYyxLQUFLLFdBQVcsT0FBTyxDQUFDLEVBQUUsR0FBRyxLQUFLLFdBQVcsT0FBTyxDQUFDLEVBQUUsQ0FBQztBQUN0RixnQkFBTSxPQUFPLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxNQUFNO0FBQ3ZDLGdCQUFNLFdBQVcsV0FBVyxPQUFPLE9BQU8sT0FBTyxPQUFPLE9BQU87QUFDL0QsZUFBSyxTQUFTLFVBQVUsV0FBVyxRQUFRO0FBQzNDLGVBQUssU0FBUyxXQUFXLEdBQUcsR0FBRyxHQUFHLEdBQUcsSUFBSSxNQUFNLElBQUksTUFBTSxHQUFHO0FBQUEsUUFDOUQ7QUFHQSxjQUFNLFVBQVUsS0FBSyxjQUFjLEtBQUssS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzNELGNBQU0sTUFBTyxLQUFLLFdBQVcsS0FBSyxLQUFNO0FBQ3hDLGNBQU0sWUFBWSxLQUFLLEtBQUssYUFBYSxNQUFNLEtBQUs7QUFDcEQsY0FBTSxPQUFPLFFBQVEsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQ3pDLGNBQU0sT0FBTyxRQUFRLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUN6QyxhQUFLLFNBQVMsVUFBVSxLQUFLLFdBQVcsSUFBSTtBQUM1QyxhQUFLLFNBQVMsWUFBWSxRQUFRLEdBQUcsUUFBUSxHQUFHLE1BQU0sSUFBSTtBQUMxRCxhQUFLLFNBQVMsVUFBVSxXQUFXLElBQUk7QUFDdkMsYUFBSyxTQUFTLFdBQVcsTUFBTSxNQUFNLEdBQUc7QUFHeEMsWUFBSSxZQUFZLEtBQUssV0FBVyxVQUFVO0FBQ3hDLGdCQUFNLEtBQUssS0FBSyxjQUFjLEtBQUssV0FBVyxTQUFTLEdBQUcsS0FBSyxXQUFXLFNBQVMsQ0FBQztBQUNwRixlQUFLLFNBQVMsVUFBVSxHQUFHLFdBQVcsR0FBRztBQUN6QyxlQUFLLFNBQVMsYUFBYSxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxRQUMxQztBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssWUFBWSxTQUFTLEtBQUssS0FBSyxVQUFVLFVBQVU7QUFDMUQsaUJBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxZQUFZLFFBQVEsS0FBSztBQUNoRCxnQkFBTSxLQUFLLEtBQUssY0FBYyxLQUFLLFlBQVksSUFBSSxDQUFDLEVBQUUsR0FBRyxLQUFLLFlBQVksSUFBSSxDQUFDLEVBQUUsQ0FBQztBQUNsRixnQkFBTSxLQUFLLEtBQUssY0FBYyxLQUFLLFlBQVksQ0FBQyxFQUFFLEdBQUcsS0FBSyxZQUFZLENBQUMsRUFBRSxDQUFDO0FBQzFFLGdCQUFNLElBQUssSUFBSSxLQUFLLFlBQVksU0FBVTtBQUMxQyxlQUFLLFFBQVEsVUFBVSxLQUFLLFdBQVcsQ0FBQztBQUN4QyxlQUFLLFFBQVEsWUFBWSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxRQUNqRDtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssVUFBVSxZQUFZLEtBQUssaUJBQWlCLE1BQU07QUFDekQsY0FBTSxTQUFTLEtBQUssS0FBSyxJQUFJLEtBQUssUUFBUSxVQUFVLEtBQUs7QUFDekQsY0FBTSxTQUFTLEtBQUssS0FBSyxJQUFJLEtBQUssUUFBUSxVQUFVLEtBQUs7QUFDekQsY0FBTSxTQUFTLEtBQUssY0FBYyxPQUFPLEtBQUs7QUFDOUMsYUFBSyxTQUFTLFVBQVUsU0FBVSxLQUFLLGlCQUFpQixJQUFJO0FBQzVELGFBQUssU0FBUyxXQUFXLE9BQU8sR0FBRyxPQUFPLEdBQUcsS0FBSyxLQUFLLFNBQVM7QUFDaEUsYUFBSyxTQUFTLFVBQVUsS0FBSyxVQUFVLEtBQUssaUJBQWlCLEdBQUc7QUFDaEUsYUFBSyxTQUFTLGFBQWEsT0FBTyxHQUFHLE9BQU8sSUFBSSxNQUFNLElBQUksS0FBSyxrQkFBa0IsTUFBTSxLQUFLLFNBQVM7QUFBQSxNQUN2RztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUVwdEJBLFdBQVMsR0FBMEIsSUFBZTtBQUNoRCxVQUFNLE9BQU8sU0FBUyxlQUFlLEVBQUU7QUFDdkMsUUFBSSxDQUFDLEtBQU0sT0FBTSxJQUFJLE1BQU0sdUJBQXVCLEVBQUUsRUFBRTtBQUN0RCxXQUFPO0FBQUEsRUFDVDtBQUVPLE1BQU0sU0FBTixNQUFhO0FBQUEsSUFDVixlQUFlLEdBQW1CLGVBQWU7QUFBQSxJQUNqRCxXQUFXLEdBQXNCLFdBQVc7QUFBQSxJQUM1QyxvQkFBb0IsR0FBbUIscUJBQXFCO0FBQUEsSUFFNUQsU0FBUyxHQUFtQixTQUFTO0FBQUEsSUFDckMsY0FBYyxHQUFvQixlQUFlO0FBQUEsSUFDakQsZ0JBQWdCLEdBQW9CLGlCQUFpQjtBQUFBLElBQ3JELGtCQUFrQixHQUFtQixtQkFBbUI7QUFBQSxJQUN4RCxnQkFBZ0IsR0FBbUIsaUJBQWlCO0FBQUEsSUFDcEQsYUFBYSxHQUFvQixhQUFhO0FBQUEsSUFFOUMsa0JBQWtCLEdBQXNCLGtCQUFrQjtBQUFBLElBQzFELFlBQVksR0FBc0IsWUFBWTtBQUFBLElBQzlDLFVBQVUsR0FBc0IsVUFBVTtBQUFBLElBRTFDLGtCQUFrQixHQUFtQixrQkFBa0I7QUFBQSxJQUN2RCxlQUFlLEdBQW9CLGVBQWU7QUFBQSxJQUNsRCxnQkFBZ0IsR0FBb0IsZ0JBQWdCO0FBQUEsSUFFcEQsZ0JBQWdCLEdBQW1CLGdCQUFnQjtBQUFBLElBQ25ELGlCQUFpQixHQUFxQixpQkFBaUI7QUFBQSxJQUN2RCxjQUFjLEdBQW9CLGNBQWM7QUFBQSxJQUVoRCxjQUFjLEdBQXFCLGNBQWM7QUFBQSxJQUNqRCxXQUFXLEdBQW9CLFdBQVc7QUFBQSxJQUUxQyxZQUFZLEdBQXNCLFlBQVk7QUFBQSxJQUM5QyxXQUFXLEdBQXNCLFdBQVc7QUFBQSxJQUU1QyxpQkFBaUIsR0FBbUIsaUJBQWlCO0FBQUEsSUFDckQsa0JBQWtCLEdBQW9CLG1CQUFtQjtBQUFBLElBQ3pELG1CQUFtQixHQUFvQixvQkFBb0I7QUFBQSxJQUUzRCxnQkFBZ0IsR0FBbUIsZ0JBQWdCO0FBQUEsSUFDbkQsaUJBQWlCLEdBQW1CLGlCQUFpQjtBQUFBLElBQ3JELGdCQUFnQixHQUF1QixnQkFBZ0I7QUFBQSxJQUN2RCxlQUFlLEdBQXlCLGVBQWU7QUFBQSxJQUN2RCxtQkFBbUIsR0FBbUIsbUJBQW1CO0FBQUEsSUFDekQsZ0JBQWdCLEdBQXNCLGlCQUFpQjtBQUFBLElBRXZELGVBQWUsR0FBbUIsZUFBZTtBQUFBLElBQ2pELGdCQUFnQixHQUFtQixnQkFBZ0I7QUFBQSxJQUNuRCxlQUFlLEdBQXVCLGVBQWU7QUFBQSxJQUNyRCxjQUFjLEdBQXlCLGNBQWM7QUFBQSxJQUNyRCxlQUFlLEdBQW9CLGVBQWU7QUFBQSxJQUNsRCxpQkFBaUIsR0FBb0IsaUJBQWlCO0FBQUEsSUFDdEQsY0FBYyxHQUFtQixjQUFjO0FBQUEsSUFDL0Msa0JBQWtCLEdBQXNCLG1CQUFtQjtBQUFBLElBQzNELGlCQUFpQixHQUFzQixrQkFBa0I7QUFBQSxJQUV6RCxvQkFBb0IsR0FBbUIsb0JBQW9CO0FBQUEsSUFDM0QsY0FBYyxHQUFtQixjQUFjO0FBQUEsSUFDL0MsdUJBQXVCLEdBQXNCLHdCQUF3QjtBQUFBLElBRXJFLGdCQUFnQixHQUFtQixnQkFBZ0I7QUFBQSxJQUNuRCxjQUFjLEdBQW1CLGNBQWM7QUFBQSxJQUMvQyxtQkFBbUIsR0FBc0Isb0JBQW9CO0FBQUEsSUFFN0Q7QUFBQSxJQUVSLFlBQVksV0FBd0I7QUFDbEMsV0FBSyxZQUFZO0FBR2pCLFlBQU0sV0FBVyxPQUFPLGFBQWEsbUJBQW1CLEdBQUc7QUFDM0QsVUFBSSxVQUFVO0FBQ1osYUFBSyxrQkFBa0IsY0FBYztBQUFBLE1BQ3ZDO0FBRUEsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLFFBQVEsQ0FBQztBQUN0RSxXQUFLLGVBQWUsaUJBQWlCLFNBQVMsTUFBTTtBQUNsRCxjQUFNLElBQUksV0FBVyxLQUFLLGVBQWUsS0FBSztBQUM5QyxhQUFLLFVBQVUsaUJBQWlCLENBQUM7QUFBQSxNQUNuQyxDQUFDO0FBQ0QsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU07QUFDL0MsY0FBTSxJQUFJLFdBQVcsS0FBSyxZQUFZLEtBQUs7QUFDM0MsYUFBSyxVQUFVLGNBQWMsQ0FBQztBQUFBLE1BQ2hDLENBQUM7QUFDRCxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFVBQVUsU0FBUyxDQUFDO0FBQ3hFLFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssVUFBVSxRQUFRLENBQUM7QUFDdEUsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLGFBQWEsQ0FBQztBQUUxRSxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxhQUFLLGFBQWE7QUFDbEIsYUFBSyxVQUFVLG9CQUFvQjtBQUFBLE1BQ3JDLENBQUM7QUFFRCxXQUFLLGdCQUFnQixpQkFBaUIsU0FBUyxNQUFNO0FBQ25ELGFBQUssWUFBWTtBQUNqQixhQUFLLFVBQVUsUUFBUTtBQUFBLE1BQ3pCLENBQUM7QUFFRCxXQUFLLGVBQWUsaUJBQWlCLFNBQVMsTUFBTTtBQUNsRCxhQUFLLFlBQVk7QUFDakIsYUFBSyxVQUFVLGNBQWM7QUFBQSxNQUMvQixDQUFDO0FBRUQsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxhQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFDekMsYUFBSyxrQkFBa0IsVUFBVSxPQUFPLFFBQVE7QUFBQSxNQUNsRCxDQUFDO0FBQ0QsV0FBSyxxQkFBcUIsaUJBQWlCLFNBQVMsTUFBTTtBQUN4RCxhQUFLLGtCQUFrQixVQUFVLElBQUksUUFBUTtBQUFBLE1BQy9DLENBQUM7QUFFRCxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTTtBQUM3QyxhQUFLLGtCQUFrQixVQUFVLElBQUksUUFBUTtBQUM3QyxhQUFLLGNBQWMsVUFBVSxPQUFPLFFBQVE7QUFBQSxNQUM5QyxDQUFDO0FBQ0QsV0FBSyxpQkFBaUIsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRCxhQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUMzQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsU0FBUyxPQUFzQjtBQUM3QixXQUFLLFNBQVMsV0FBVyxDQUFDO0FBQUEsSUFDNUI7QUFBQSxJQUVBLFlBQWtCO0FBQ2hCLFdBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUMzQyxXQUFLLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbEMsV0FBSyxnQkFBZ0IsVUFBVSxJQUFJLFFBQVE7QUFDM0MsV0FBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQzFDLFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFQSxlQUFxQjtBQUNuQixXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxPQUFPLFVBQVUsT0FBTyxRQUFRO0FBQ3JDLFdBQUssZ0JBQWdCLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDaEQ7QUFBQSxJQUVBLGdCQUFzQjtBQUNwQixXQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFDekMsV0FBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLFdBQUssa0JBQWtCLFVBQVUsSUFBSSxRQUFRO0FBQzdDLFdBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUFBLElBQzNDO0FBQUEsSUFFQSxpQkFBMEI7QUFDeEIsYUFDRSxDQUFDLEtBQUssY0FBYyxVQUFVLFNBQVMsUUFBUSxLQUMvQyxDQUFDLEtBQUssYUFBYSxVQUFVLFNBQVMsUUFBUSxLQUM5QyxDQUFDLEtBQUssa0JBQWtCLFVBQVUsU0FBUyxRQUFRLEtBQ25ELENBQUMsS0FBSyxjQUFjLFVBQVUsU0FBUyxRQUFRO0FBQUEsSUFFbkQ7QUFBQSxJQUVBLGlCQUFpQixTQUF3QixNQUFzQjtBQUM3RCxXQUFLLFlBQVksY0FBYyxRQUFRO0FBQ3ZDLFdBQUssY0FBYyxjQUFjLEdBQUcsUUFBUSxFQUFFLE1BQU0sU0FBUyxNQUFNO0FBQ25FLFdBQUssZ0JBQWdCLGNBQWMsUUFBUTtBQUMzQyxXQUFLLGNBQWMsY0FBYyxRQUFRO0FBQ3pDLFdBQUssbUJBQW1CLE1BQU0sUUFBUSxFQUFFO0FBQUEsSUFDMUM7QUFBQSxJQUVBLG1CQUFtQixNQUFnQixrQkFBZ0M7QUFDakUsV0FBSyxXQUFXLGNBQWMsR0FBRyxLQUFLLFdBQVc7QUFDakQsV0FBSyxRQUFRLGNBQWMsS0FBSyxRQUFRLGVBQWU7QUFHdkQsWUFBTSxlQUFlLHNCQUFzQjtBQUFBLFFBQ3pDLENBQUMsTUFBTSxDQUFDLEtBQUssU0FBUyxFQUFFLEVBQUUsS0FBSyxLQUFLLGVBQWUsRUFBRTtBQUFBLE1BQ3ZEO0FBQ0EsV0FBSyxnQkFBZ0IsVUFBVSxPQUFPLFVBQVUsWUFBWTtBQUc1RCxXQUFLLFlBQVksWUFBWTtBQUM3QixpQkFBVyxNQUFNLHVCQUF1QjtBQUN0QyxjQUFNLFFBQVEsS0FBSyxTQUFTLEdBQUcsRUFBRTtBQUNqQyxjQUFNLGFBQWEsS0FBSyxlQUFlLEdBQUc7QUFDMUMsY0FBTSxNQUFNLFNBQVMsY0FBYyxLQUFLO0FBQ3hDLFlBQUksWUFBWSxlQUFlLFFBQVEsV0FBVyxFQUFFO0FBRXBELGNBQU0sT0FBTyxTQUFTLGNBQWMsS0FBSztBQUN6QyxhQUFLLFlBQVk7QUFDakIsY0FBTSxRQUFRLFNBQVMsY0FBYyxLQUFLO0FBQzFDLGNBQU0sWUFBWTtBQUNsQixjQUFNLGNBQWMsR0FBRztBQUN2QixjQUFNLE9BQU8sU0FBUyxjQUFjLEtBQUs7QUFDekMsYUFBSyxZQUFZO0FBQ2pCLGFBQUssY0FBYyxHQUFHO0FBQ3RCLGFBQUssWUFBWSxLQUFLO0FBQ3RCLGFBQUssWUFBWSxJQUFJO0FBRXJCLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksUUFBUSx5QkFBeUI7QUFDakQsWUFBSSxPQUFPO0FBQ1QsY0FBSSxjQUFjO0FBQ2xCLGNBQUksV0FBVztBQUFBLFFBQ2pCLE9BQU87QUFDTCxjQUFJLGNBQWMsR0FBRyxHQUFHLElBQUk7QUFDNUIsY0FBSSxXQUFXLENBQUM7QUFDaEIsY0FBSSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssVUFBVSxhQUFhLEdBQUcsRUFBRSxDQUFDO0FBQUEsUUFDeEU7QUFFQSxZQUFJLFlBQVksSUFBSTtBQUNwQixZQUFJLFlBQVksR0FBRztBQUNuQixhQUFLLFlBQVksWUFBWSxHQUFHO0FBQUEsTUFDbEM7QUFHQSxXQUFLLFlBQVksWUFBWTtBQUM3QixpQkFBVyxLQUFLLFVBQVU7QUFDeEIsY0FBTSxXQUFXLEVBQUUsTUFBTSxLQUFLO0FBQzlCLGNBQU0sVUFBVSxLQUFLLGdCQUFnQixTQUFTLEVBQUUsRUFBRTtBQUNsRCxjQUFNLFlBQVksRUFBRSxPQUFPO0FBRTNCLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksbUJBQW1CLFlBQVksYUFBYSxFQUFFLEdBQUcsVUFBVSxhQUFhLEVBQUU7QUFDMUYsWUFBSSxXQUFXLENBQUM7QUFDaEIsWUFBSSxZQUFZO0FBQUEseUVBQ21ELFVBQVUsWUFBWSxTQUFTO0FBQUEsWUFDNUYsRUFBRSxVQUFVLElBQUksVUFBVSxrQkFBYSxXQUFXLEtBQUssZUFBVTtBQUFBO0FBQUEsdURBRXRCLEVBQUUsRUFBRSxLQUFLLEVBQUUsS0FBSztBQUFBO0FBRWpFLFlBQUksVUFBVTtBQUNaLGNBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxpQkFBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLGlCQUFLLFVBQVUsZ0JBQWdCLEVBQUUsRUFBRTtBQUFBLFVBQ3JDLENBQUM7QUFBQSxRQUNIO0FBQ0EsYUFBSyxZQUFZLFlBQVksR0FBRztBQUFBLE1BQ2xDO0FBQUEsSUFDRjtBQUFBLElBRUEsYUFBYSxZQUFvQixVQUFrQixPQUF1QjtBQUN4RSxXQUFLLGVBQWUsUUFBUSxXQUFXLFFBQVEsQ0FBQztBQUNoRCxXQUFLLFlBQVksY0FBYyxHQUFHLFdBQVcsUUFBUSxDQUFDLENBQUM7QUFDdkQsV0FBSyxZQUFZLFVBQVUsT0FBTyxVQUFVLGNBQWMsb0JBQW9CO0FBRTlFLFdBQUssWUFBWSxRQUFRLEtBQUssTUFBTSxRQUFRLEVBQUUsU0FBUztBQUN2RCxZQUFNLE9BQU8sV0FBVyxJQUFJLE1BQU07QUFDbEMsV0FBSyxTQUFTLGNBQWMsR0FBRyxJQUFJLEdBQUcsS0FBSyxNQUFNLFFBQVEsQ0FBQztBQUUxRCxZQUFNLFNBQVMsVUFBVTtBQUN6QixXQUFLLGVBQWUsV0FBVyxDQUFDO0FBQ2hDLFdBQUssWUFBWSxXQUFXLENBQUM7QUFDN0IsV0FBSyxVQUFVLFdBQVcsQ0FBQztBQUFBLElBQzdCO0FBQUEsSUFFQSxnQkFDRSxPQUNBLGFBQ0EsUUFDQSxZQUNBLHNCQUNNO0FBQ04sV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLE1BQU07QUFFbkQsVUFBSSxVQUFVLFVBQVU7QUFDdEIsWUFBSSxXQUFXLFlBQVksT0FBTztBQUNoQyxnQkFBTSxPQUFPLFdBQVcsZ0JBQWdCO0FBQ3hDLGNBQUksQ0FBQyxLQUFNLE1BQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUNuRCxnQkFBTSxXQUFXLHVCQUNiLEdBQUcsV0FBVyxjQUFjLFFBQVEsQ0FBQyxDQUFDLFNBQ3RDLElBQUksV0FBVyxjQUFjLFFBQVEsQ0FBQyxDQUFDO0FBQzNDLGVBQUssY0FBYyxjQUFjLE9BQzdCLFVBQVUsUUFBUSw4QkFDbEIsVUFBVSxRQUFRO0FBQUEsUUFDeEIsV0FBVyxXQUFXLFlBQVksU0FBUztBQUN6QyxlQUFLLGFBQWEsVUFBVSxJQUFJLE1BQU07QUFDdEMsZUFBSyxjQUFjLGNBQWM7QUFBQSxRQUNuQyxPQUFPO0FBQ0wsZUFBSyxhQUFhLFVBQVUsSUFBSSxNQUFNO0FBQ3RDLGVBQUssY0FBYyxjQUFjO0FBQUEsUUFDbkM7QUFDQTtBQUFBLE1BQ0Y7QUFFQSxVQUFJLFVBQVUsVUFBVTtBQUN0QixjQUFNLE9BQU8sY0FBYztBQUMzQixZQUFJLENBQUMsS0FBTSxNQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDbkQsY0FBTSxVQUFVLFNBQVMsc0JBQWlCO0FBQzFDLGFBQUssY0FBYyxjQUFjLFVBQVUsWUFBWSxRQUFRLENBQUMsQ0FBQyxPQUFPLE9BQU87QUFDL0U7QUFBQSxNQUNGO0FBRUEsVUFBSSxVQUFVLFVBQVU7QUFDdEIsYUFBSyxjQUFjLGNBQWM7QUFBQSxNQUNuQyxXQUFXLFVBQVUsYUFBYTtBQUNoQyxhQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsYUFBSyxjQUFjLGNBQWM7QUFBQSxNQUNuQyxPQUFPO0FBQ0wsYUFBSyxhQUFhLFVBQVUsSUFBSSxNQUFNO0FBQ3RDLGFBQUssY0FBYyxjQUFjO0FBQUEsTUFDbkM7QUFBQSxJQUNGO0FBQUEsSUFFQSxlQUFlLE1BQW9CO0FBQ2pDLFdBQUssY0FBYyxVQUFVLE9BQU8sZ0JBQWdCO0FBQ3BELFdBQUssVUFBVSxVQUFVLE9BQU8sZ0JBQWdCO0FBRWhELFVBQUksUUFBUSxLQUFLLE9BQU8sR0FBRztBQUN6QixhQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFDMUM7QUFBQSxNQUNGO0FBRUEsV0FBSyxlQUFlLFVBQVUsT0FBTyxRQUFRO0FBQzdDLFVBQUksU0FBUyxHQUFHO0FBQ2QsYUFBSyxnQkFBZ0IsY0FBYztBQUNuQyxhQUFLLGlCQUFpQixjQUNwQjtBQUNGLGFBQUssY0FBYyxVQUFVLElBQUksZ0JBQWdCO0FBQUEsTUFDbkQsV0FBVyxTQUFTLEdBQUc7QUFDckIsYUFBSyxnQkFBZ0IsY0FBYztBQUNuQyxhQUFLLGlCQUFpQixjQUNwQjtBQUNGLGFBQUssVUFBVSxVQUFVLElBQUksZ0JBQWdCO0FBQUEsTUFDL0MsT0FBTztBQUNMLGFBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzVDO0FBQUEsSUFDRjtBQUFBLElBRUEsb0JBQW9CLFdBQTRCO0FBQzlDLFlBQU0sSUFBaUMsU0FBUyxTQUFTO0FBQ3pELFVBQUksQ0FBQyxFQUFHLFFBQU87QUFDZixXQUFLLGVBQWUsY0FBYyxFQUFFO0FBQ3BDLFdBQUssY0FBYyxjQUFjLEVBQUU7QUFDbkMsV0FBSyxhQUFhLGNBQWMsRUFBRTtBQUNsQyxXQUFLLGlCQUFpQixZQUFZLHdDQUFtQyxFQUFFLFlBQVksY0FBYyxFQUFFLFdBQVc7QUFDOUcsV0FBSyxjQUFjLFVBQVUsT0FBTyxRQUFRO0FBQzVDLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFQSxlQUFxQjtBQUNuQixXQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFBQSxJQUMzQztBQUFBLElBRUEsWUFDRSxNQUNBLGVBQ0EsZUFDQSxTQUNBLGdCQUNNO0FBQ04sV0FBSyxhQUFhLGNBQWMsR0FBRyxjQUFjLFFBQVEsQ0FBQyxDQUFDO0FBQzNELFdBQUssZUFBZSxjQUFjLGdCQUFnQixJQUFJLElBQUksYUFBYSxRQUFRO0FBRS9FLFVBQUksU0FBUyxVQUFVO0FBQ3JCLGFBQUssY0FBYyxjQUFjO0FBQ2pDLGFBQUssY0FBYyxNQUFNLFFBQVE7QUFDakMsYUFBSyxhQUFhLGNBQWM7QUFDaEMsYUFBSyxZQUFZLGNBQ2YsaUJBQWlCLE9BQU8saUJBQWlCLE1BQ3JDLHlGQUNBO0FBQ04sYUFBSyxZQUFZLFlBQVksd0NBQXdDLFFBQVEsV0FBVztBQUN4RixhQUFLLGVBQWUsVUFBVSxPQUFPLFFBQVE7QUFDN0MsYUFBSyxlQUFlLGNBQWMsaUJBQWlCLGtCQUFrQjtBQUFBLE1BQ3ZFLFdBQVcsU0FBUyxhQUFhO0FBQy9CLGFBQUssY0FBYyxjQUFjO0FBQ2pDLGFBQUssY0FBYyxNQUFNLFFBQVE7QUFDakMsYUFBSyxhQUFhLGNBQWM7QUFDaEMsYUFBSyxZQUFZLGNBQ2Y7QUFDRixhQUFLLFlBQVksWUFDZjtBQUNGLGFBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzVDLE9BQU87QUFDTCxhQUFLLGNBQWMsY0FBYyxTQUFTLGFBQWEsa0JBQWtCO0FBQ3pFLGFBQUssY0FBYyxNQUFNLFFBQVE7QUFDakMsYUFBSyxhQUFhLGNBQ2hCLFNBQVMsYUFBYSxvQ0FBb0M7QUFDNUQsYUFBSyxZQUFZLGNBQ2YsU0FBUyxhQUNMLDJIQUNBO0FBQ04sYUFBSyxZQUFZLFlBQ2Y7QUFDRixhQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUM1QztBQUVBLFdBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQzdDO0FBQUEsSUFFQSxjQUFvQjtBQUNsQixXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFBQSxJQUMxQztBQUFBLEVBQ0Y7OztBUHZZQSxNQUFNLFdBQVc7QUFFakIsV0FBUyxZQUFZLEtBQXdCO0FBQzNDLFFBQUksQ0FBQyxPQUFPLE9BQU8sUUFBUSxVQUFVO0FBQ25DLGFBQU8sZ0JBQWdCLFlBQVk7QUFBQSxJQUNyQztBQUNBLFVBQU0sSUFBSTtBQUNWLFVBQU0sS0FBSyxFQUFFLFlBQVksT0FBTyxFQUFFLGFBQWEsV0FBVyxFQUFFLFdBQVcsYUFBYTtBQUNwRixXQUFPO0FBQUEsTUFDTCxlQUFlO0FBQUEsTUFDZixhQUFhLE9BQU8sU0FBUyxFQUFFLFdBQVcsSUFBSSxLQUFLLElBQUksR0FBRyxPQUFPLEVBQUUsV0FBVyxDQUFDLElBQUk7QUFBQSxNQUNuRixpQkFBaUIsT0FBTyxTQUFTLEVBQUUsZUFBZSxJQUM5QyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksU0FBUyxRQUFRLE9BQU8sRUFBRSxlQUFlLENBQUMsQ0FBQyxJQUNoRTtBQUFBLE1BQ0osaUJBQWlCLE1BQU0sUUFBUSxFQUFFLGVBQWUsSUFDNUMsRUFBRSxnQkFBZ0IsT0FBTyxDQUFDLE1BQU0sT0FBTyxTQUFTLENBQUMsQ0FBQyxJQUNsRCxDQUFDO0FBQUEsTUFDTCxVQUFVO0FBQUEsUUFDUixZQUFZLFFBQVEsR0FBRyxVQUFVO0FBQUEsUUFDakMsYUFBYSxRQUFRLEdBQUcsV0FBVztBQUFBLFFBQ25DLFNBQVMsUUFBUSxHQUFHLE9BQU87QUFBQSxNQUM3QjtBQUFBLE1BQ0EsY0FBYyxNQUFNLFFBQVEsRUFBRSxZQUFZLElBQUksQ0FBQyxHQUFHLEVBQUUsWUFBWSxJQUFJLENBQUM7QUFBQSxNQUNyRSxPQUFPLFFBQVEsRUFBRSxLQUFLO0FBQUEsSUFDeEI7QUFBQSxFQUNGO0FBRUEsaUJBQWUsWUFBMkI7QUFFeEMsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCO0FBRUEsVUFBTSxVQUFVLE1BQU0sVUFBMkIsVUFBVSxJQUFJO0FBQy9ELFVBQU0sT0FBaUIsWUFBWSxPQUFPO0FBQzFDLFVBQU0sUUFBUSxJQUFJLFVBQVUsS0FBSyxLQUFLO0FBRXRDLFFBQUksU0FBc0I7QUFDMUIsUUFBSSxvQkFBb0I7QUFDeEIsUUFBSSxhQUFhLFNBQVMsQ0FBQyxFQUFFO0FBQzdCLFFBQUksV0FBVyxTQUFTLENBQUMsRUFBRTtBQUMzQixRQUFJLGVBQWU7QUFDbkIsUUFBSSxhQUFhO0FBQ2pCLFFBQUksaUJBQWdDO0FBRXBDLFVBQU0sUUFBUSxJQUFJLFlBQVk7QUFFOUIsVUFBTSxvQkFBb0IsTUFBcUIsU0FBUyxpQkFBaUI7QUFFekUsVUFBTSxjQUFjLE1BQVk7QUFDOUIsV0FBSyxVQUFVLFVBQVUsSUFBSTtBQUFBLElBQy9CO0FBRUEscUJBQWlCLE9BQU8sRUFBRSxDQUFDLFFBQVEsR0FBRyxLQUFLLElBQUksRUFBRSxZQUFZLEtBQU0sQ0FBQztBQUVwRSxVQUFNLEtBQUssSUFBSSxPQUFPO0FBQUEsTUFDcEIsU0FBUyxNQUFNO0FBQ2IsWUFBSSxDQUFDLFdBQVk7QUFDakIsYUFBSyxNQUFNLGNBQWM7QUFDekIsY0FBTSxLQUFLLE9BQU87QUFDbEIsaUJBQVM7QUFDVCxjQUFNLGVBQWUsU0FBUztBQUM5QixXQUFHLGFBQWE7QUFDaEIsd0JBQWdCLEdBQUcsSUFBSTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxrQkFBa0IsQ0FBQyxNQUFjO0FBQy9CLGFBQUssTUFBTSxjQUFjO0FBQ3pCLHFCQUFhLEtBQUssTUFBTSxlQUFBQyxRQUFPLEtBQUssTUFBTSxHQUFHLEtBQUssQ0FBRyxJQUFJLEVBQUUsSUFBSTtBQUMvRCxjQUFNLGdCQUFnQixZQUFZLFFBQVE7QUFDMUMsY0FBTSxPQUFPLE1BQU0sWUFBWTtBQUMvQixXQUFHLGFBQWEsWUFBWSxVQUFVLEtBQUssS0FBSztBQUdoRCxZQUNFLGlCQUFpQixLQUNqQixrQkFBa0IsRUFBRSxPQUFPLEtBQzNCLEtBQUsscUJBQXFCLFNBQzFCLEtBQUssb0JBQW9CLHNCQUN6QjtBQUNBLHlCQUFlO0FBQ2YsYUFBRyxlQUFlLFlBQVk7QUFDOUIsZ0JBQU0sS0FBSyxRQUFRLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxRQUNyQztBQUFBLE1BQ0Y7QUFBQSxNQUNBLGVBQWUsQ0FBQyxRQUFnQjtBQUM5QixhQUFLLE1BQU0sY0FBYztBQUN6QixtQkFBVyxLQUFLLE1BQU0sZUFBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxLQUFLLEVBQUUsQ0FBQztBQUNyRCxjQUFNLGdCQUFnQixZQUFZLFFBQVE7QUFDMUMsV0FBRyxhQUFhLFlBQVksVUFBVSxNQUFNLFlBQVksRUFBRSxLQUFLO0FBQUEsTUFDakU7QUFBQSxNQUNBLFVBQVUsTUFBTTtBQUNkLGFBQUssTUFBTSxjQUFjO0FBQ3pCLHNCQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLGFBQUssTUFBTSxjQUFjO0FBQ3pCLGNBQU0sS0FBSyxPQUFPO0FBQ2xCLDRCQUFvQjtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxlQUFlLE1BQU07QUFDbkIsYUFBSyxNQUFNLGNBQWM7QUFDekIsY0FBTSxLQUFLLE9BQU87QUFDbEIsY0FBTSxXQUFXLG9CQUFvQixLQUFLLFNBQVM7QUFDbkQsd0JBQWdCLFNBQVMsT0FBTyxFQUFFLElBQUksSUFBSTtBQUFBLE1BQzVDO0FBQUEsTUFDQSxpQkFBaUIsQ0FBQyxPQUFlO0FBQy9CLGFBQUssTUFBTSxjQUFjO0FBQ3pCLGNBQU0sS0FBSyxPQUFPO0FBQ2xCLHdCQUFnQixJQUFJLElBQUk7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsY0FBYyxDQUFDLE9BQWtDO0FBQy9DLGFBQUssTUFBTSxjQUFjO0FBQ3pCLGNBQU0sS0FBSyxzQkFBc0IsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUU7QUFDeEQsWUFBSSxDQUFDLE1BQU0sS0FBSyxTQUFTLEVBQUUsS0FBSyxLQUFLLGNBQWMsR0FBRyxLQUFNO0FBQzVELGFBQUssZUFBZSxHQUFHO0FBQ3ZCLGFBQUssU0FBUyxFQUFFLElBQUk7QUFDcEIsY0FBTSxLQUFLLE1BQU07QUFDakIsb0JBQVk7QUFDWixXQUFHLG1CQUFtQixNQUFNLGtCQUFrQixFQUFFLEVBQUU7QUFDbEQsY0FBTSxvQkFBb0I7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsY0FBYyxNQUFNO0FBQ2xCLGFBQUssTUFBTSxjQUFjO0FBQ3pCLGFBQUssUUFBUSxNQUFNLFdBQVc7QUFDOUIsb0JBQVk7QUFDWixXQUFHLG1CQUFtQixNQUFNLGtCQUFrQixFQUFFLEVBQUU7QUFBQSxNQUNwRDtBQUFBLE1BQ0EscUJBQXFCLE1BQU07QUFDekIsY0FBTSxLQUFLLE9BQU87QUFFbEIsWUFBSSxrQkFBa0IsRUFBRSxPQUFPLEtBQUssaUJBQWlCLEtBQUssQ0FBQyxLQUFLLGdCQUFnQixTQUFTLENBQUMsR0FBRztBQUMzRix5QkFBZTtBQUNmLGFBQUcsZUFBZSxZQUFZO0FBQUEsUUFDaEM7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBRUQsT0FBRyxTQUFTLEtBQUs7QUFFakIsVUFBTSxrQkFBa0IsQ0FBQyxJQUFZLHFCQUFvQztBQUN2RSxVQUFJLG1CQUFtQixNQUFNO0FBQzNCLGVBQU8sYUFBYSxjQUFjO0FBQ2xDLHlCQUFpQjtBQUFBLE1BQ25CO0FBQ0EsWUFBTSxNQUFNLFNBQVMsVUFBVSxDQUFDQyxPQUFNQSxHQUFFLE9BQU8sRUFBRTtBQUNqRCwwQkFBb0IsT0FBTyxJQUFJLE1BQU07QUFDckMsWUFBTSxJQUFJLGtCQUFrQjtBQUM1QixtQkFBYSxFQUFFO0FBQ2YsaUJBQVcsRUFBRTtBQUViLFNBQUcsY0FBYztBQUNqQixTQUFHLGlCQUFpQixHQUFHLElBQUk7QUFDM0IsWUFBTSxZQUFZLEdBQUcsWUFBWSxRQUFRO0FBQ3pDLFNBQUcsYUFBYSxZQUFZLFVBQVUsUUFBUTtBQUU5QyxVQUFJLEVBQUUsT0FBTyxHQUFHO0FBQ2QsdUJBQWU7QUFDZixXQUFHLGVBQWUsQ0FBQztBQUFBLE1BQ3JCLFdBQVcsQ0FBQyxLQUFLLGdCQUFnQixTQUFTLENBQUMsR0FBRztBQUM1Qyx1QkFBZTtBQUNmLFdBQUcsZUFBZSxDQUFDO0FBQUEsTUFDckI7QUFFQSxVQUFJLG9CQUFvQixDQUFDLEtBQUssYUFBYSxTQUFTLEVBQUUsU0FBUyxHQUFHO0FBQ2hFLGFBQUssYUFBYSxLQUFLLEVBQUUsU0FBUztBQUNsQyxvQkFBWTtBQUNaLFdBQUcsb0JBQW9CLEVBQUUsU0FBUztBQUFBLE1BQ3BDLFdBQVcsRUFBRSxPQUFPLEtBQUssQ0FBQyxLQUFLLGdCQUFnQixTQUFTLENBQUMsR0FBRztBQUMxRCx1QkFBZTtBQUNmLFdBQUcsZUFBZSxZQUFZO0FBQUEsTUFDaEM7QUFBQSxJQUNGO0FBRUEsVUFBTSxzQkFBc0IsTUFBWTtBQUN0QyxVQUFJLG1CQUFtQixNQUFNO0FBQzNCLGVBQU8sYUFBYSxjQUFjO0FBQ2xDLHlCQUFpQjtBQUFBLE1BQ25CO0FBQ0EsU0FBRyxZQUFZO0FBQ2YsWUFBTSxnQkFBZ0I7QUFDdEIsU0FBRyxhQUFhLFlBQVksVUFBVSxRQUFRO0FBQUEsSUFDaEQ7QUFFQSxVQUFNLGdCQUFnQixNQUFZO0FBQ2hDLFVBQUksR0FBRyxlQUFlLEVBQUc7QUFDekIsVUFBSSxDQUFDLE1BQU0sT0FBTyxFQUFHO0FBQ3JCLFlBQU0sS0FBSyxRQUFRO0FBQ25CLFVBQUksaUJBQWlCLEtBQUssaUJBQWlCLEdBQUc7QUFDNUMsdUJBQWU7QUFDZixXQUFHLGVBQWUsQ0FBQztBQUFBLE1BQ3JCO0FBQ0EsU0FBRyxhQUFhLFlBQVksVUFBVSxRQUFRO0FBQUEsSUFDaEQ7QUFFQSxVQUFNO0FBQUEsTUFDSjtBQUFBLFFBQ0UsY0FBYyxNQUFNO0FBQ2xCLHVCQUFhO0FBQ2IsYUFBRyxTQUFTLElBQUk7QUFDaEIsYUFBRyxVQUFVO0FBQUEsUUFDZjtBQUFBLFFBQ0EsdUJBQXVCLE1BQU07QUFDM0IsZUFBSyxNQUFNLGNBQWM7QUFBQSxRQUMzQjtBQUFBLFFBQ0EsYUFBYSxDQUFDLFFBQWdCO0FBQzVCLHFCQUFXO0FBQ1gsZ0JBQU0sZ0JBQWdCLFlBQVksUUFBUTtBQUMxQyxhQUFHLGFBQWEsWUFBWSxVQUFVLE1BQU0sWUFBWSxFQUFFLEtBQUs7QUFBQSxRQUNqRTtBQUFBLFFBQ0EsaUJBQWlCLENBQUMsT0FBTyxhQUFhLFFBQVEsZUFBZTtBQUMzRCxhQUFHO0FBQUEsWUFDRDtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0EsS0FBSyxTQUFTO0FBQUEsVUFDaEI7QUFBQSxRQUNGO0FBQUEsUUFDQSxXQUFXLENBQUMsTUFBbUIsa0JBQTBCO0FBQ3ZELGdCQUFNLElBQUksa0JBQWtCO0FBQzVCLGNBQUksU0FBUztBQUViLGNBQUksU0FBUyxVQUFVO0FBQ3JCLGtCQUFNLEtBQUssT0FBTztBQUNsQixrQkFBTSxhQUFhLENBQUMsS0FBSyxnQkFBZ0IsU0FBUyxFQUFFLEVBQUU7QUFDdEQsa0JBQU0sYUFDSixpQkFBaUIsc0JBQXNCLGlCQUFpQixxQkFBcUIsS0FBSztBQUNwRixxQkFBUyxhQUFhLEVBQUUsZ0JBQWdCLGFBQWEsS0FBSyxPQUFPLEVBQUUsZ0JBQWdCLGNBQWMsSUFBSTtBQUNyRyxpQkFBSyxlQUFlO0FBQ3BCLGdCQUFJLFlBQVk7QUFDZCxtQkFBSyxnQkFBZ0IsS0FBSyxFQUFFLEVBQUU7QUFBQSxZQUNoQztBQUNBLGdCQUFJLEVBQUUsS0FBSyxJQUFJLEtBQUssbUJBQW1CLEVBQUUsS0FBSyxTQUFTLFFBQVE7QUFDN0QsbUJBQUssa0JBQWtCLEVBQUUsS0FBSztBQUFBLFlBQ2hDO0FBQ0Esd0JBQVk7QUFDWixlQUFHLG1CQUFtQixNQUFNLEVBQUUsRUFBRTtBQUNoQyxzQkFBVSxVQUFVLEVBQUU7QUFBQSxVQUN4QixXQUFXLFNBQVMsYUFBYTtBQUMvQixrQkFBTSxLQUFLLFNBQVM7QUFDcEIsc0JBQVUsVUFBVSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxVQUNsQyxPQUFPO0FBQ0wsa0JBQU0sS0FBSyxPQUFPO0FBQUEsVUFDcEI7QUFFQSxnQkFBTSxVQUFVLFNBQVMsV0FBVyxNQUFNO0FBQzFDLDJCQUFpQixPQUFPLFdBQVcsTUFBTTtBQUN2Qyw2QkFBaUI7QUFDakIsZUFBRztBQUFBLGNBQ0Q7QUFBQSxjQUNBO0FBQUEsY0FDQTtBQUFBLGNBQ0E7QUFBQSxjQUNBLEVBQUUsT0FBTyxTQUFTO0FBQUEsWUFDcEI7QUFBQSxVQUNGLEdBQUcsT0FBTztBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFHQSxXQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBcUI7QUFDdkQsVUFBSSxXQUFXLFNBQVM7QUFDdEIsWUFBSSxFQUFFLFNBQVMsV0FBVyxFQUFFLFNBQVMsU0FBUztBQUM1QyxZQUFFLGVBQWU7QUFDakIsbUJBQVMsZUFBZSxXQUFXLEdBQUcsTUFBTTtBQUFBLFFBQzlDO0FBQ0E7QUFBQSxNQUNGO0FBRUEsVUFBSSxFQUFFLFNBQVMsUUFBUTtBQUNyQixhQUFLLFFBQVEsTUFBTSxXQUFXO0FBQzlCLG9CQUFZO0FBQ1osV0FBRyxtQkFBbUIsTUFBTSxrQkFBa0IsRUFBRSxFQUFFO0FBQ2xEO0FBQUEsTUFDRjtBQUVBLFVBQUksRUFBRSxTQUFTLFFBQVE7QUFDckIsNEJBQW9CO0FBQ3BCO0FBQUEsTUFDRjtBQUVBLFVBQUksRUFBRSxTQUFTLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDNUMsWUFBSSxHQUFHLGVBQWUsR0FBRztBQUN2QixnQkFBTSxNQUFNLFNBQVMsZUFBZSxpQkFBaUI7QUFDckQsY0FBSSxDQUFDLFNBQVMsZUFBZSxnQkFBZ0IsR0FBRyxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQzVFLGNBQUUsZUFBZTtBQUNqQixpQkFBSyxNQUFNO0FBQUEsVUFDYjtBQUNBO0FBQUEsUUFDRjtBQUNBLFVBQUUsZUFBZTtBQUNqQixzQkFBYztBQUNkO0FBQUEsTUFDRjtBQUVBLFVBQUksTUFBTSxZQUFZLEVBQUUsVUFBVSxZQUFZLEdBQUcsZUFBZSxFQUFHO0FBRW5FLFVBQUksRUFBRSxTQUFTLGdCQUFnQixFQUFFLFNBQVMsUUFBUTtBQUNoRCxVQUFFLGVBQWU7QUFDakIscUJBQWEsS0FBSyxNQUFNLGVBQUFELFFBQU8sS0FBSyxNQUFNLGFBQWEsS0FBSyxLQUFLLENBQUcsSUFBSSxFQUFFLElBQUk7QUFDOUUsY0FBTSxnQkFBZ0IsWUFBWSxRQUFRO0FBQzFDLFdBQUcsYUFBYSxZQUFZLFVBQVUsUUFBUTtBQUFBLE1BQ2hELFdBQVcsRUFBRSxTQUFTLGVBQWUsRUFBRSxTQUFTLFFBQVE7QUFDdEQsVUFBRSxlQUFlO0FBQ2pCLHFCQUFhLEtBQUssTUFBTSxlQUFBQSxRQUFPLEtBQUssTUFBTSxhQUFhLEtBQUssS0FBSyxDQUFHLElBQUksRUFBRSxJQUFJO0FBQzlFLGNBQU0sZ0JBQWdCLFlBQVksUUFBUTtBQUMxQyxXQUFHLGFBQWEsWUFBWSxVQUFVLFFBQVE7QUFBQSxNQUNoRCxXQUFXLEVBQUUsU0FBUyxhQUFhLEVBQUUsU0FBUyxRQUFRO0FBQ3BELFVBQUUsZUFBZTtBQUNqQixtQkFBVyxLQUFLLE1BQU0sZUFBQUEsUUFBTyxLQUFLLE1BQU0sV0FBVyxHQUFHLEtBQUssRUFBRSxDQUFDO0FBQzlELGNBQU0sZ0JBQWdCLFlBQVksUUFBUTtBQUMxQyxXQUFHLGFBQWEsWUFBWSxVQUFVLFFBQVE7QUFBQSxNQUNoRCxXQUFXLEVBQUUsU0FBUyxlQUFlLEVBQUUsU0FBUyxRQUFRO0FBQ3RELFVBQUUsZUFBZTtBQUNqQixtQkFBVyxLQUFLLE1BQU0sZUFBQUEsUUFBTyxLQUFLLE1BQU0sV0FBVyxHQUFHLEtBQUssRUFBRSxDQUFDO0FBQzlELGNBQU0sZ0JBQWdCLFlBQVksUUFBUTtBQUMxQyxXQUFHLGFBQWEsWUFBWSxVQUFVLFFBQVE7QUFBQSxNQUNoRDtBQUFBLElBQ0YsQ0FBQztBQUdELFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsS0FBSztBQUFBLElBQ2YsQ0FBQztBQUdELFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsT0FBTztBQUN4RCxTQUFHLGVBQWU7QUFBQSxJQUNwQixDQUFDO0FBR0QsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLElBQUksUUFBUTtBQUNWLGNBQU0sT0FBTyxNQUFNLFlBQVk7QUFDL0IsZUFBTztBQUFBLFVBQ0w7QUFBQSxVQUNBLE9BQU8sS0FBSztBQUFBLFVBQ1osT0FBTztBQUFBLFVBQ1AsV0FBVyxrQkFBa0IsRUFBRTtBQUFBLFVBQy9CLE9BQU8sS0FBSztBQUFBLFVBQ1o7QUFBQSxVQUNBO0FBQUEsVUFDQSxtQkFBbUIsS0FBSztBQUFBLFVBQ3hCLGtCQUFrQixLQUFLO0FBQUEsVUFDdkI7QUFBQSxVQUNBLFFBQVEsS0FBSztBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sa0JBQWtCLE9BQU87QUFBQSxNQUNqQztBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sVUFBVSxJQUFJO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLFVBQVUsS0FBSztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asc0JBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLDRCQUFvQjtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxZQUFZLEdBQVc7QUFDckIscUJBQWEsS0FBSyxNQUFNLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEdBQUcsS0FBSyxDQUFHLElBQUksRUFBRSxJQUFJO0FBQy9ELGNBQU0sZ0JBQWdCLFlBQVksUUFBUTtBQUMxQyxXQUFHLGFBQWEsWUFBWSxVQUFVLE1BQU0sWUFBWSxFQUFFLEtBQUs7QUFBQSxNQUNqRTtBQUFBLE1BQ0EsU0FBUyxLQUFhO0FBQ3BCLG1CQUFXLEtBQUssTUFBTSxlQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLEtBQUssRUFBRSxDQUFDO0FBQ3JELGNBQU0sZ0JBQWdCLFlBQVksUUFBUTtBQUMxQyxXQUFHLGFBQWEsWUFBWSxVQUFVLE1BQU0sWUFBWSxFQUFFLEtBQUs7QUFBQSxNQUNqRTtBQUFBLE1BQ0EsWUFBWSxJQUFZO0FBQ3RCLHdCQUFnQixJQUFJLEtBQUs7QUFBQSxNQUMzQjtBQUFBLE1BQ0Esa0JBQWtCO0FBQ2hCLFdBQUcsYUFBYTtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAibSJdCn0K
