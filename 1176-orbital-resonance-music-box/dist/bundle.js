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

  // ../tmp/pf-build-phaser-shim-nLCVh5/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-nLCVh5/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/OrreryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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

  // src/data/resonances.ts
  var TUNING_FORKS = {
    "1:1": {
      id: "1:1",
      label: "1:1",
      numerator: 1,
      denominator: 1,
      freqRatio: 1,
      speedMultiplier: 1,
      intervalName: "Unison (Base Pulse)",
      shortInterval: "Root",
      color: 6809849,
      hexColor: "#67e8f9",
      unlockedByDefault: true,
      plainExplanation: "One full lap for every one beat cycle \u2014 the steady anchor note that other orbits harmonize with."
    },
    "3:2": {
      id: "3:2",
      label: "3:2",
      numerator: 3,
      denominator: 2,
      freqRatio: 1.5,
      speedMultiplier: 2 / 3,
      intervalName: "Perfect Fifth",
      shortInterval: "5th",
      color: 15780213,
      hexColor: "#f0c975",
      unlockedByDefault: true,
      plainExplanation: "Neptune makes 3 laps for every 2 laps of Pluto. In music, 3:2 is a warm, heroic Perfect Fifth chord!"
    },
    "2:1": {
      id: "2:1",
      label: "2:1",
      numerator: 2,
      denominator: 1,
      freqRatio: 2,
      speedMultiplier: 2,
      intervalName: "Octave",
      shortInterval: "Octave",
      color: 7268279,
      hexColor: "#6ee7b7",
      unlockedByDefault: true,
      plainExplanation: "Two laps for every one lap of a neighbor \u2014 a crystal-clear musical Octave, just like Jupiter\u2019s moons Io and Europa."
    },
    "4:1": {
      id: "4:1",
      label: "4:1",
      numerator: 4,
      denominator: 1,
      freqRatio: 4,
      speedMultiplier: 4,
      intervalName: "Double Octave",
      shortInterval: "2x Oct",
      color: 16498468,
      hexColor: "#fbbf24",
      unlockedByDefault: true,
      plainExplanation: "Four laps for every one lap of Ganymede \u2014 completing the famous 1:2:4 Galilean Moon harmony!"
    },
    "4:3": {
      id: "4:3",
      label: "4:3",
      numerator: 4,
      denominator: 3,
      freqRatio: 4 / 3,
      speedMultiplier: 3 / 4,
      intervalName: "Perfect Fourth",
      shortInterval: "4th",
      color: 10980346,
      hexColor: "#a78bfa",
      unlockedByDefault: false,
      plainExplanation: "Four laps to three laps \u2014 a bright, uplifting Perfect Fourth found in Saturn\u2019s icy moons and exoplanet chains."
    },
    "5:4": {
      id: "5:4",
      label: "5:4",
      numerator: 5,
      denominator: 4,
      freqRatio: 5 / 4,
      speedMultiplier: 4 / 5,
      intervalName: "Major Third",
      shortInterval: "Maj 3rd",
      color: 16020150,
      hexColor: "#f472b6",
      unlockedByDefault: false,
      plainExplanation: "Five laps to four laps \u2014 a sweet, joyful Major Third that turns two orbits into a full musical triad!"
    },
    "8:5": {
      id: "8:5",
      label: "8:5",
      numerator: 8,
      denominator: 5,
      freqRatio: 8 / 5,
      speedMultiplier: 5 / 8,
      intervalName: "Golden Sixth",
      shortInterval: "Min 6th",
      color: 16478597,
      hexColor: "#fb7185",
      unlockedByDefault: false,
      plainExplanation: "Eight laps to five laps \u2014 the rare, dreamy exoplanet interval discovered in the real TRAPPIST-1 star system!"
    }
  };
  var FORK_ORDER = ["1:1", "5:4", "4:3", "3:2", "8:5", "2:1", "4:1"];
  var CHALLENGE_STAGES = [
    {
      id: "neptune_pluto",
      index: 0,
      title: "Neptune & Pluto",
      subtitle: "Lock 3:2 Crossing Resonance",
      centerSprite: "sun_star",
      centerName: "The Sun",
      bpm: 78,
      durationSec: 55,
      targetStability: 90,
      requiredLockHits: 4,
      unlockForkId: "4:3",
      introLessonId: "resonance_basics",
      bodies: [
        {
          id: "neptune",
          name: "Neptune",
          spriteKey: "planet_neptune",
          orbitRadiusFactor: 0.58,
          sizeFactor: 1,
          targetRatio: "1:1",
          initialRatio: "1:1",
          initialAngle: -Math.PI * 0.5,
          accentColor: 3718648,
          lockedInitially: true
        },
        {
          id: "pluto",
          name: "Pluto",
          spriteKey: "planet_pluto",
          orbitRadiusFactor: 0.72,
          eccentricity: 0.34,
          // Visually crosses inside Neptune's orbit!
          ellipseRotation: 0.25,
          sizeFactor: 0.72,
          targetRatio: "3:2",
          initialRatio: "chaotic",
          initialChaoticSpeed: 0.83,
          initialAngle: Math.PI * 0.45,
          accentColor: 15780213,
          lockedInitially: false
        }
      ]
    },
    {
      id: "galilean_moons",
      index: 1,
      title: "Galilean Moons",
      subtitle: "Jupiter 1:2:4 Laplace Chain",
      centerSprite: "planet_jupiter",
      centerName: "Jupiter",
      bpm: 84,
      durationSec: 65,
      targetStability: 90,
      requiredLockHits: 4,
      unlockForkId: "5:4",
      introLessonId: "galilean_chain",
      bodies: [
        {
          id: "ganymede",
          name: "Ganymede",
          spriteKey: "moon_ganymede",
          orbitRadiusFactor: 0.86,
          sizeFactor: 0.92,
          targetRatio: "1:1",
          initialRatio: "1:1",
          initialAngle: 0,
          accentColor: 12891645,
          lockedInitially: true
        },
        {
          id: "europa",
          name: "Europa",
          spriteKey: "moon_europa",
          orbitRadiusFactor: 0.62,
          sizeFactor: 0.78,
          targetRatio: "2:1",
          initialRatio: "chaotic",
          initialChaoticSpeed: 1.68,
          initialAngle: Math.PI * 0.7,
          accentColor: 6809849,
          lockedInitially: false
        },
        {
          id: "io",
          name: "Io",
          spriteKey: "moon_io",
          orbitRadiusFactor: 0.39,
          sizeFactor: 0.74,
          targetRatio: "4:1",
          initialRatio: "chaotic",
          initialChaoticSpeed: 3.42,
          initialAngle: -Math.PI * 0.4,
          accentColor: 16498468,
          lockedInitially: false
        }
      ]
    },
    {
      id: "saturn_shepherds",
      index: 2,
      title: "Ring Harmonies",
      subtitle: "Tune 4:3 & 3:2 Resonant Moons",
      centerSprite: "sun_star",
      centerName: "Ringed Giant",
      bpm: 88,
      durationSec: 70,
      targetStability: 92,
      requiredLockHits: 4,
      unlockForkId: "8:5",
      introLessonId: "tuning_forks_guide",
      bodies: [
        {
          id: "anchor_moon",
          name: "Mimas",
          spriteKey: "moon_ganymede",
          orbitRadiusFactor: 0.42,
          sizeFactor: 0.76,
          targetRatio: "1:1",
          initialRatio: "1:1",
          initialAngle: -Math.PI * 0.25,
          accentColor: 6809849,
          lockedInitially: true
        },
        {
          id: "fourth_moon",
          name: "Enceladus",
          spriteKey: "moon_europa",
          orbitRadiusFactor: 0.66,
          sizeFactor: 0.84,
          targetRatio: "4:3",
          initialRatio: "chaotic",
          initialChaoticSpeed: 0.62,
          initialAngle: Math.PI * 0.5,
          accentColor: 10980346,
          lockedInitially: false
        },
        {
          id: "fifth_moon",
          name: "Tethys",
          spriteKey: "planet_neptune",
          orbitRadiusFactor: 0.88,
          sizeFactor: 0.82,
          targetRatio: "3:2",
          initialRatio: "chaotic",
          initialChaoticSpeed: 0.54,
          initialAngle: Math.PI * 1.25,
          accentColor: 15780213,
          lockedInitially: false
        }
      ]
    },
    {
      id: "trappist_1",
      index: 3,
      title: "TRAPPIST-1 Symphony",
      subtitle: "Lock 5:4, 4:3 & 8:5 Exoplanets",
      centerSprite: "sun_star",
      centerName: "TRAPPIST-1",
      bpm: 92,
      durationSec: 80,
      targetStability: 92,
      requiredLockHits: 4,
      unlockForkId: null,
      introLessonId: "trappist_symphony",
      bodies: [
        {
          id: "trap_b",
          name: "World b",
          spriteKey: "moon_io",
          orbitRadiusFactor: 0.34,
          sizeFactor: 0.68,
          targetRatio: "1:1",
          initialRatio: "1:1",
          initialAngle: 0,
          accentColor: 16498468,
          lockedInitially: true
        },
        {
          id: "trap_c",
          name: "World c",
          spriteKey: "planet_trappist",
          orbitRadiusFactor: 0.52,
          sizeFactor: 0.78,
          targetRatio: "5:4",
          initialRatio: "chaotic",
          initialChaoticSpeed: 0.91,
          initialAngle: Math.PI * 0.65,
          accentColor: 16020150,
          lockedInitially: false
        },
        {
          id: "trap_d",
          name: "World d",
          spriteKey: "planet_pluto",
          orbitRadiusFactor: 0.71,
          sizeFactor: 0.76,
          targetRatio: "4:3",
          initialRatio: "chaotic",
          initialChaoticSpeed: 0.61,
          initialAngle: Math.PI * 1.35,
          accentColor: 10980346,
          lockedInitially: false
        },
        {
          id: "trap_e",
          name: "World e",
          spriteKey: "planet_neptune",
          orbitRadiusFactor: 0.9,
          sizeFactor: 0.84,
          targetRatio: "8:5",
          initialRatio: "chaotic",
          initialChaoticSpeed: 0.49,
          initialAngle: Math.PI * 1.85,
          accentColor: 16478597,
          lockedInitially: false
        }
      ]
    }
  ];
  var POPUP_LESSONS = {
    resonance_basics: {
      id: "resonance_basics",
      kicker: "Astronomy Concept",
      title: "What Is Orbital Resonance?",
      emblem: "assets/sprites/planet_pluto.png",
      bodyHtml: "<strong>Orbital Resonance</strong> happens when two worlds pull on each other with gravity on a regular, repeating beat \u2014 just like giving a friend on a playground swing a gentle push at the exact same moment each swing.<br/><br/>Pluto\u2019s oval path actually crosses Neptune\u2019s orbit, yet they <strong>never collide</strong> because Neptune finishes <strong>3 laps</strong> for every <strong>2 laps</strong> Pluto makes (a <strong>3:2 integer ratio</strong>).",
      calloutHtml: "<strong>How to Play:</strong> Pick the matching <strong>Tuning Fork</strong> at the bottom, tap the wobbling planet, then tap it right as the <strong>Cosmic Pendulum</strong> swings through the gold star at the center!",
      buttonLabel: "Let\u2019s Tune the Orbits!"
    },
    integer_ratios: {
      id: "integer_ratios",
      kicker: "Math Meets Music",
      title: "Integer Ratios = Musical Chords",
      emblem: "assets/sprites/tuning_fork.png",
      bodyHtml: "An <strong>Integer Ratio</strong> is a simple comparison of whole numbers, like <strong>3:2</strong> or <strong>2:1</strong>. When guitar strings or piano hammers vibrate in simple whole-number ratios, our ears hear pleasant musical chords!<br/><br/>In space, orbits locked in a <strong>3:2 ratio</strong> form a musical <strong>Perfect Fifth</strong>, and a <strong>2:1 ratio</strong> forms an <strong>Octave</strong>.",
      calloutHtml: "<strong>Watch the Wave Ring:</strong> As stability rises, the central wave ring glows brighter and smooth musical petals appear. Missing a beat ripples it with red static!",
      buttonLabel: "Got It!"
    },
    galilean_chain: {
      id: "galilean_chain",
      kicker: "Real Solar System",
      title: "Jupiter\u2019s 1:2:4 Moon Clockwork",
      emblem: "assets/sprites/planet_jupiter.png",
      bodyHtml: "Around Jupiter, three huge moons dance in a triple lock called a <strong>Laplace Resonance</strong>. For every <strong>1 lap</strong> of Ganymede, Europa makes <strong>2 laps</strong>, and volcanic Io makes <strong>4 laps</strong>.<br/><br/>Because they meet at predictable spots, they never all line up on the same side at once!",
      calloutHtml: "<strong>Your Goal:</strong> Assign the <strong>2:1</strong> fork to Europa and the <strong>4:1</strong> fork to Io, then tap each moon on beat with the pendulum to lock the harmony.",
      buttonLabel: "Stabilize the Moons!"
    },
    tuning_forks_guide: {
      id: "tuning_forks_guide",
      kicker: "New Instrument Unlocked",
      title: "Using Resonant Tuning Forks",
      emblem: "assets/sprites/tuning_fork.png",
      bodyHtml: "Real astronomers and musicians both use <strong>frequency ratios</strong> to spot hidden patterns. Your newly unlocked <strong>4:3 (Perfect Fourth)</strong> and <strong>5:4 (Major Third)</strong> tuning forks let you lock trickier multi-world systems.<br/><br/>Look at each wobbling moon\u2019s badge to see which whole-number ratio it needs.",
      calloutHtml: "<strong>Tip:</strong> Click a Tuning Fork first, then click the planet that needs it \u2014 or click a planet to select it and press its matching Tuning Fork!",
      buttonLabel: "Begin Tuning!"
    },
    trappist_symphony: {
      id: "trappist_symphony",
      kicker: "Deep Space Discovery",
      title: "The TRAPPIST-1 Exoplanet Chain",
      emblem: "assets/sprites/planet_trappist.png",
      bodyHtml: "40 light-years away, seven Earth-sized planets orbit a tiny red star called <strong>TRAPPIST-1</strong>. Every single planet is linked in the longest known orbital resonance chain in the universe (using <strong>8:5</strong>, <strong>5:4</strong>, <strong>4:3</strong>, and <strong>3:2</strong>)!<br/><br/>Astronomers literally turned TRAPPIST-1\u2019s orbits into music to study how the system stayed peaceful for billions of years.",
      calloutHtml: "<strong>Final Challenge:</strong> Tune Worlds c, d, and e to their target ratios and tap them on beat before stability collapses!",
      buttonLabel: "Play the Symphony!"
    },
    chaos_ejection: {
      id: "chaos_ejection",
      kicker: "Gravitational Chaos",
      title: "Why Unstable Orbits Eject",
      emblem: "assets/sprites/moon_io.png",
      bodyHtml: "When two orbits don\u2019t match a clean whole-number ratio \u2014 or when repeated mistimed tugs shake the system \u2014 gravity pulls randomly instead of rhythmically. That buildup of mismatched tugs can fling a moon right out of its orbit!",
      calloutHtml: "<strong>Try Again:</strong> Select the target Tuning Fork early so the planet stops wobbling, then tap right when the pendulum crosses the gold star.",
      buttonLabel: "Try Again"
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Orbital Resonance",
      def: "When two orbiting worlds exert regular, repeating gravitational tugs on each other, locking their orbital periods into a steady pattern."
    },
    {
      term: "Integer Ratio (Whole-Number Ratio)",
      def: "A simple fraction made of whole numbers, like 3:2 or 2:1. Neptune completes 3 orbits for every 2 orbits of Pluto."
    },
    {
      term: "Conjunction",
      def: "The moment two orbiting bodies pass closest to each other along the same line from their star. Resonant worlds always have conjunctions at safe, repeating points."
    },
    {
      term: "Harmonic Interval",
      def: "The musical distance between two notes whose frequencies share a simple ratio: 2:1 is an Octave, 3:2 is a Perfect Fifth, 4:3 is a Perfect Fourth, and 5:4 is a Major Third."
    },
    {
      term: "Laplace Resonance (1:2:4)",
      def: "A three-body resonance discovered around Jupiter: Ganymede (1 lap), Europa (2 laps), and Io (4 laps) stay locked together like meshing clock gears."
    },
    {
      term: "Gravitational Chaos",
      def: "Unpredictable tugs from mismatched orbits that make paths wobble wildly and can eventually eject a moon or planet from the system."
    }
  ];

  // src/audio/HarmonySynth.ts
  var ROOT_FREQ = 261.63;
  var HarmonySynth = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    padMaster = null;
    padFilter = null;
    padVoices = /* @__PURE__ */ new Map();
    lastStability = 0.5;
    activeRatiosKey = "";
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.85,
        muteStorageKey: "orbital_resonance_muted",
        defaultSfxMinGapMs: 25
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          cosmic_bgm: "assets/audio/cosmic_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("cosmic_bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlock() {
      this.audio.unlock();
      this.ensurePadBus();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("cosmic_bgm", { loop: true, volume: 0.24, fadeMs: 1200 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    ensurePadBus() {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.padMaster) return;
      this.padFilter = ctx.createBiquadFilter();
      this.padFilter.type = "lowpass";
      this.padFilter.frequency.value = 650;
      this.padFilter.Q.value = 0.9;
      this.padMaster = ctx.createGain();
      this.padMaster.gain.value = 1e-4;
      this.padFilter.connect(this.padMaster);
      this.padMaster.connect(sfxGain);
    }
    /**
     * Updates the sustained orchestral harmonic chord so it swells in richness
     * and brightness as stability rises, and dims when stability falls.
     */
    updateHarmonicPad(ratios, stability01, isPlaying) {
      const ctx = this.audio.context;
      if (!ctx || !this.padMaster || !this.padFilter) return;
      const now = ctx.currentTime;
      const clampedStab = Math.max(0, Math.min(1, stability01));
      this.lastStability = clampedStab;
      const uniqueRatios = Array.from(new Set(ratios)).sort();
      const key = uniqueRatios.join(",");
      if (key !== this.activeRatiosKey) {
        this.activeRatiosKey = key;
        for (const [ratioId, voice] of this.padVoices.entries()) {
          if (!uniqueRatios.includes(ratioId)) {
            voice.gain.gain.cancelScheduledValues(now);
            voice.gain.gain.setTargetAtTime(1e-4, now, 0.18);
            try {
              voice.osc1.stop(now + 0.65);
              voice.osc2.stop(now + 0.65);
            } catch {
            }
            this.padVoices.delete(ratioId);
          }
        }
        for (const ratioId of uniqueRatios) {
          if (this.padVoices.has(ratioId)) continue;
          const def = TUNING_FORKS[ratioId];
          if (!def) continue;
          let freq = ROOT_FREQ * def.freqRatio;
          if (freq > 600) freq *= 0.5;
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          osc1.type = "triangle";
          osc2.type = "sine";
          osc1.frequency.value = freq;
          osc2.frequency.value = freq * 1.003;
          const vGain = ctx.createGain();
          vGain.gain.value = 1e-4;
          vGain.gain.setTargetAtTime(0.11 / Math.max(1, Math.sqrt(uniqueRatios.length)), now, 0.25);
          osc1.connect(vGain);
          osc2.connect(vGain);
          vGain.connect(this.padFilter);
          osc1.start(now);
          osc2.start(now);
          this.padVoices.set(ratioId, { osc1, osc2, gain: vGain, ratioId });
        }
      }
      const targetGain = isPlaying && uniqueRatios.length > 0 ? 0.04 + clampedStab * 0.24 : 1e-4;
      const targetCutoff = 380 + clampedStab * 2200;
      this.padMaster.gain.setTargetAtTime(targetGain, now, 0.18);
      this.padFilter.frequency.setTargetAtTime(targetCutoff, now, 0.2);
    }
    /** Soft brass escapement tick on pendulum center crossing */
    playPendulumTick(accent) {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(accent ? 880 : 660, now);
      osc.frequency.exponentialRampToValueAtTime(accent ? 440 : 330, now + 0.035);
      gain.gain.setValueAtTime(accent ? 0.08 : 0.045, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.045);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    /** Warm music-box celesta chime when hitting a beat or locking a resonance */
    playHarmonyChime(ratioId, quality) {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      const def = TUNING_FORKS[ratioId] ?? TUNING_FORKS["1:1"];
      let baseFreq = ROOT_FREQ * def.freqRatio;
      if (baseFreq > 900) baseFreq *= 0.5;
      const now = ctx.currentTime;
      const volume = quality === "perfect" ? 0.22 : quality === "good" ? 0.15 : 0.07;
      const decay = quality === "perfect" ? 1.15 : quality === "good" ? 0.8 : 0.55;
      const freqs = quality === "perfect" ? [baseFreq, baseFreq * 2, baseFreq * 1.5] : [baseFreq, baseFreq * 2];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(f, now);
        const amp = idx === 0 ? volume : volume * (idx === 1 ? 0.35 : 0.22);
        gain.gain.setValueAtTime(1e-4, now);
        gain.gain.linearRampToValueAtTime(amp, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + decay);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + decay + 0.04);
      });
    }
    /** Play a full harmonic chord preview (for tuning fork selection & unlocks) */
    playChordPreview(ratioId) {
      this.unlock();
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      const def = TUNING_FORKS[ratioId];
      if (!def) return;
      const notes = [ROOT_FREQ, ROOT_FREQ * def.freqRatio];
      const now = ctx.currentTime;
      notes.forEach((freq, i) => {
        const start = now + i * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq > 900 ? freq * 0.5 : freq, start);
        gain.gain.setValueAtTime(1e-4, start);
        gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, start + 1);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + 1.05);
      });
    }
    /** Discordant red-static burst & tritone clash when a beat is missed or moon destabilizes */
    playDiscordantClash(severity) {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime;
      const dur = severity === "eject" ? 0.65 : 0.24;
      const bufLen = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.45));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = severity === "eject" ? 900 : 1400;
      filter.Q.value = 1.6;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(severity === "eject" ? 0.24 : 0.14, now);
      nGain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      noise.start(now);
      const clashFreqs = severity === "eject" ? [185, 261.63, 277.18] : [233.08, 329.63];
      clashFreqs.forEach((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, now);
        if (severity === "eject") {
          osc.frequency.exponentialRampToValueAtTime(f * 0.45, now + dur);
        }
        gain.gain.setValueAtTime(severity === "eject" ? 0.1 : 0.075, now);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + dur + 0.03);
      });
    }
    /** Celebration arpeggio on stage clear / tuning fork unlock */
    playVictoryFanfare() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      const arpeggio = [261.63, 329.63, 392, 523.25, 659.25];
      const now = ctx.currentTime;
      arpeggio.forEach((freq, idx) => {
        const start = now + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-4, start);
        gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, start + 0.85);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + 0.9);
      });
    }
    getLastStability() {
      return this.lastStability;
    }
  };

  // src/systems/Storage.ts
  var SAVE_KEY = "orbital_resonance_save_v1";
  function createDefaultSave() {
    const defaultForks = FORK_ORDER.filter((id) => TUNING_FORKS[id].unlockedByDefault);
    return {
      schemaVersion: 1,
      highScore: 0,
      tutorialCompleted: false,
      highestStageCleared: -1,
      unlockedForks: defaultForks,
      seenLessons: []
    };
  }
  async function hydrateSave() {
    const fallback = createDefaultSave();
    const raw = await loadState(SAVE_KEY, fallback);
    if (!raw || typeof raw !== "object") return fallback;
    const validForks = Array.isArray(raw.unlockedForks) ? raw.unlockedForks.filter((f) => f in TUNING_FORKS) : fallback.unlockedForks;
    const mergedForks = Array.from(/* @__PURE__ */ new Set([...fallback.unlockedForks, ...validForks]));
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      tutorialCompleted: Boolean(raw.tutorialCompleted),
      highestStageCleared: Number.isFinite(raw.highestStageCleared) ? Math.max(-1, Number(raw.highestStageCleared)) : -1,
      unlockedForks: mergedForks,
      seenLessons: Array.isArray(raw.seenLessons) ? raw.seenLessons.filter((s) => typeof s === "string") : []
    };
  }
  async function persistSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({
        [SAVE_KEY]: getSnapshot()
      }),
      { intervalMs: 12e3 }
    );
  }

  // src/ui/OverlayController.ts
  var OverlayController = class {
    cb;
    titleOverlay;
    titleStats;
    uiRoot;
    hudStageTitle;
    hudStageRatio;
    hudStabilityPct;
    hudStabilityFill;
    hudTimerPill;
    hudTimer;
    hudScorePill;
    hudScore;
    btnMute;
    coachBanner;
    coachStep;
    coachText;
    dockBar;
    modalBackdrop;
    modalEmblem;
    modalKicker;
    modalTitle;
    modalBody;
    modalCallout;
    modalActions;
    lastDockSignature = "";
    modalOpen = false;
    isTouchDevice = false;
    constructor(callbacks) {
      this.cb = callbacks;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.titleOverlay = this.el("title-overlay");
      this.titleStats = this.el("title-stats");
      this.uiRoot = this.el("ui-root");
      this.hudStageTitle = this.el("hud-stage-title");
      this.hudStageRatio = this.el("hud-stage-ratio");
      this.hudStabilityPct = this.el("hud-stability-pct");
      this.hudStabilityFill = this.el("hud-stability-fill");
      this.hudTimerPill = this.el("hud-timer-pill");
      this.hudTimer = this.el("hud-timer");
      this.hudScorePill = this.el("hud-score-pill");
      this.hudScore = this.el("hud-score");
      this.btnMute = this.el("btn-mute");
      this.coachBanner = this.el("coach-banner");
      this.coachStep = this.el("coach-step");
      this.coachText = this.el("coach-text");
      this.dockBar = this.el("dock-bar");
      this.modalBackdrop = this.el("modal-backdrop");
      this.modalEmblem = this.el("modal-emblem");
      this.modalKicker = this.el("modal-kicker");
      this.modalTitle = this.el("modal-title");
      this.modalBody = this.el("modal-body");
      this.modalCallout = this.el("modal-callout");
      this.modalActions = this.el("modal-actions");
      this.bindStaticButtons();
    }
    el(id) {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing required UI element #${id}`);
      return node;
    }
    bindStaticButtons() {
      this.el("btn-start-tutorial").onclick = () => {
        this.cb.onStartMode("tutorial", 0);
      };
      this.el("btn-start-challenge").onclick = () => {
        this.cb.onStartMode("challenge", 0);
      };
      this.el("btn-start-sandbox").onclick = () => {
        this.cb.onStartMode("sandbox", 0);
      };
      this.el("btn-title-glossary").onclick = () => {
        this.showGlossaryModal();
      };
      this.el("btn-glossary").onclick = () => {
        this.showGlossaryModal();
      };
      this.btnMute.onclick = () => {
        this.cb.onToggleMute();
      };
      this.el("btn-home").onclick = () => {
        this.closeModal();
        this.cb.onReturnHome();
      };
    }
    updateTitleStats(save) {
      const unlocked = save.unlockedForks.length;
      const total = FORK_ORDER.length;
      this.titleStats.textContent = `Tuning Forks: ${unlocked} / ${total} \u2022 Best Harmony: ${save.highScore}`;
    }
    renderHud(snap) {
      const isTitle = snap.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.uiRoot.classList.toggle("hidden", isTitle);
      if (isTitle) return;
      this.hudStageTitle.textContent = snap.stageTitle;
      this.hudStageRatio.textContent = snap.stageSubtitle;
      const stab = Math.round(Math.max(0, Math.min(100, snap.stability)));
      this.hudStabilityPct.textContent = `${stab}%`;
      this.hudStabilityFill.style.width = `${stab}%`;
      this.hudStabilityFill.classList.toggle("danger", stab < 35);
      const showTimer = snap.mode === "challenge";
      this.hudTimerPill.classList.toggle("hidden", !showTimer);
      if (showTimer) {
        this.hudTimer.textContent = `${Math.max(0, Math.ceil(snap.timeRemaining))}s`;
      }
      const showScore = snap.mode !== "sandbox";
      this.hudScorePill.classList.toggle("hidden", !showScore);
      if (showScore) {
        this.hudScore.textContent = `${snap.score}`;
      }
      this.btnMute.textContent = snap.muted ? "MUTE" : "SFX";
      if (snap.coachBodyText) {
        this.coachBanner.classList.remove("hidden");
        this.coachStep.textContent = snap.coachStepText;
        this.coachText.textContent = snap.coachBodyText;
      } else {
        this.coachBanner.classList.add("hidden");
      }
      const dockSig = [
        snap.mode,
        snap.selectedFork,
        snap.unlockedForks.join(","),
        snap.sandboxAutoPlay ? "1" : "0",
        snap.sandboxChaos ? "1" : "0",
        snap.bpm,
        snap.bodyCount
      ].join("|");
      if (dockSig !== this.lastDockSignature) {
        this.lastDockSignature = dockSig;
        this.rebuildDock(snap);
      }
    }
    rebuildDock(snap) {
      this.dockBar.innerHTML = "";
      const availableForks = snap.mode === "sandbox" ? FORK_ORDER : FORK_ORDER.filter((id) => id !== "1:1");
      for (const forkId of availableForks) {
        const def = TUNING_FORKS[forkId];
        const unlocked = snap.mode === "sandbox" || snap.unlockedForks.includes(forkId);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "fork-btn";
        if (snap.selectedFork === forkId) btn.classList.add("active");
        if (!unlocked) btn.classList.add("locked");
        btn.disabled = !unlocked;
        btn.title = unlocked ? `${def.label} (${def.intervalName}) \u2014 ${def.plainExplanation}` : `Unlock ${def.label} by clearing Challenge stages`;
        btn.innerHTML = `
        <img src="assets/sprites/tuning_fork.png" alt="" />
        <span class="fork-btn-text">
          <span class="fork-ratio">${def.label}</span>
          <span class="fork-interval">${unlocked ? def.shortInterval : "Locked"}</span>
        </span>
      `;
        btn.addEventListener("click", () => {
          if (!unlocked) return;
          this.cb.onSelectFork(forkId);
        });
        this.dockBar.appendChild(btn);
      }
      if (snap.mode === "sandbox") {
        const addBtn = this.makeSandboxChip(`+ World (${snap.bodyCount}/5)`, false, false, () => {
          this.cb.onSandboxAddBody();
        });
        const remBtn = this.makeSandboxChip("- World", false, false, () => {
          this.cb.onSandboxRemoveBody();
        });
        const autoBtn = this.makeSandboxChip(
          snap.sandboxAutoPlay ? "Auto-Chime: ON" : "Auto-Chime: OFF",
          snap.sandboxAutoPlay,
          false,
          () => this.cb.onSandboxToggleAutoPlay()
        );
        const chaosBtn = this.makeSandboxChip(
          snap.sandboxChaos ? "Chaos Drift: ON" : "Test Chaos",
          snap.sandboxChaos,
          true,
          () => this.cb.onSandboxToggleChaos()
        );
        const slowBtn = this.makeSandboxChip(
          `BPM ${snap.bpm} -`,
          false,
          false,
          () => this.cb.onSandboxAdjustBpm(-8)
        );
        const fastBtn = this.makeSandboxChip(
          "+",
          false,
          false,
          () => this.cb.onSandboxAdjustBpm(8)
        );
        this.dockBar.append(addBtn, remBtn, autoBtn, chaosBtn, slowBtn, fastBtn);
      } else {
        const tapBtn = document.createElement("button");
        tapBtn.type = "button";
        tapBtn.className = "tap-beat-btn";
        tapBtn.textContent = this.isTouchDevice ? "TAP BEAT" : "TAP BEAT [SPACE]";
        tapBtn.addEventListener("click", () => {
          this.cb.onBeatTap();
        });
        this.dockBar.appendChild(tapBtn);
      }
    }
    makeSandboxChip(label, active, warn, onClick) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sandbox-chip";
      if (active) btn.classList.add("active");
      if (warn) btn.classList.add("warn");
      btn.textContent = label;
      btn.addEventListener("click", onClick);
      return btn;
    }
    isModalOpen() {
      return this.modalOpen;
    }
    closeModal() {
      if (!this.modalOpen) return;
      this.modalOpen = false;
      this.modalBackdrop.classList.add("hidden");
      this.cb.onModalClosed();
    }
    showLessonModal(lesson, onConfirm) {
      this.modalOpen = true;
      this.modalEmblem.src = lesson.emblem;
      this.modalKicker.textContent = lesson.kicker;
      this.modalTitle.textContent = lesson.title;
      this.modalBody.innerHTML = lesson.bodyHtml;
      this.modalCallout.innerHTML = lesson.calloutHtml;
      this.modalCallout.classList.remove("hidden");
      this.modalActions.innerHTML = "";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-primary";
      btn.textContent = lesson.buttonLabel;
      btn.addEventListener("click", () => {
        this.closeModal();
        onConfirm?.();
      });
      this.modalActions.appendChild(btn);
      this.modalBackdrop.classList.remove("hidden");
    }
    showStageClearModal(opts) {
      this.modalOpen = true;
      this.modalEmblem.src = opts.unlockedFork ? "assets/sprites/tuning_fork.png" : "assets/sprites/sun_star.png";
      this.modalKicker.textContent = opts.unlockedFork ? "New Tuning Fork Unlocked!" : "Harmony Locked!";
      this.modalTitle.textContent = opts.title;
      if (opts.unlockedFork) {
        const def = TUNING_FORKS[opts.unlockedFork];
        this.modalBody.innerHTML = `Your resonant orbits stayed rock-steady! Score: <strong>${opts.score}</strong>.<br/><br/>You unlocked the <strong>${def.label} Tuning Fork (${def.intervalName})</strong> \u2014 ${def.plainExplanation}`;
        this.modalCallout.innerHTML = `<strong>Real-World Harmony:</strong> Tap "Hear Chord" to listen to the ${def.label} musical interval, then use it in the next star system or Cosmic Sandbox!`;
        this.modalCallout.classList.remove("hidden");
      } else {
        this.modalBody.innerHTML = `Brilliant celestial composing! You stabilized the entire resonant chain with a harmony score of <strong>${opts.score}</strong>.`;
        this.modalCallout.innerHTML = "<strong>Cosmic Sandbox Ready:</strong> Try combining all your unlocked ratios (3:2, 4:3, 5:4, 8:5, 2:1, 4:1) to compose your own solar system music box!";
        this.modalCallout.classList.remove("hidden");
      }
      this.modalActions.innerHTML = "";
      if (opts.unlockedFork) {
        const previewBtn = document.createElement("button");
        previewBtn.type = "button";
        previewBtn.className = "btn-secondary";
        previewBtn.textContent = `Hear ${opts.unlockedFork} Chord`;
        previewBtn.addEventListener("click", () => this.cb.onPreviewFork(opts.unlockedFork));
        this.modalActions.appendChild(previewBtn);
      }
      const sandboxBtn = document.createElement("button");
      sandboxBtn.type = "button";
      sandboxBtn.className = "btn-secondary";
      sandboxBtn.textContent = "Cosmic Sandbox";
      sandboxBtn.addEventListener("click", () => {
        this.closeModal();
        opts.onSandbox();
      });
      this.modalActions.appendChild(sandboxBtn);
      if (opts.hasNextStage) {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "btn-primary";
        nextBtn.textContent = "Next Star System";
        nextBtn.addEventListener("click", () => {
          this.closeModal();
          opts.onNext();
        });
        this.modalActions.appendChild(nextBtn);
      } else {
        const menuBtn = document.createElement("button");
        menuBtn.type = "button";
        menuBtn.className = "btn-primary";
        menuBtn.textContent = "Main Menu";
        menuBtn.addEventListener("click", () => {
          this.closeModal();
          opts.onMenu();
        });
        this.modalActions.appendChild(menuBtn);
      }
      this.modalBackdrop.classList.remove("hidden");
    }
    showGameOverModal(opts) {
      this.modalOpen = true;
      this.modalEmblem.src = "assets/sprites/moon_io.png";
      this.modalKicker.textContent = "Orbit Destabilized";
      this.modalTitle.textContent = "Gravitational Chaos!";
      this.modalBody.innerHTML = `${opts.reason}<br/><br/>Harmony Score: <strong>${opts.score}</strong>`;
      this.modalCallout.innerHTML = "<strong>Composer Tip:</strong> Match each wobbling world with its target <strong>Integer Ratio</strong> tuning fork first, then tap right as the cosmic pendulum passes through the golden star!";
      this.modalCallout.classList.remove("hidden");
      this.modalActions.innerHTML = "";
      const menuBtn = document.createElement("button");
      menuBtn.type = "button";
      menuBtn.className = "btn-secondary";
      menuBtn.textContent = "Main Menu";
      menuBtn.addEventListener("click", () => {
        this.closeModal();
        opts.onMenu();
      });
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn-primary";
      retryBtn.textContent = "Retry System";
      retryBtn.addEventListener("click", () => {
        this.closeModal();
        opts.onRetry();
      });
      this.modalActions.append(menuBtn, retryBtn);
      this.modalBackdrop.classList.remove("hidden");
    }
    showGlossaryModal() {
      this.modalOpen = true;
      this.modalEmblem.src = "assets/sprites/sun_star.png";
      this.modalKicker.textContent = "Student & Parent Guide";
      this.modalTitle.textContent = "Orbital Resonance Glossary";
      this.modalBody.innerHTML = GLOSSARY_ENTRIES.map(
        (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.def}</div>
        </div>
      `
      ).join("");
      this.modalCallout.classList.add("hidden");
      this.modalActions.innerHTML = "";
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "btn-primary";
      closeBtn.textContent = "Back to Orrery";
      closeBtn.addEventListener("click", () => this.closeModal());
      this.modalActions.appendChild(closeBtn);
      this.modalBackdrop.classList.remove("hidden");
    }
  };

  // src/scenes/OrreryScene.ts
  var SANDBOX_SPRITES = [
    "planet_neptune",
    "planet_pluto",
    "moon_io",
    "moon_europa",
    "moon_ganymede",
    "planet_trappist"
  ];
  var OrreryScene = class extends import_phaser.default.Scene {
    synth;
    overlay;
    saveData = createDefaultSave();
    unsubscribeAutoSave = null;
    // Game state
    screen = "title";
    mode = "tutorial";
    stageIndex = 0;
    currentStage = CHALLENGE_STAGES[0];
    paused = false;
    // Simulation state
    bodies = [];
    stability = 72;
    score = 0;
    combo = 0;
    timeRemaining = 55;
    bpm = 78;
    beatPhase = 0;
    // 0..1 per beat; 0.0 / 1.0 = center apex crossing!
    beatIndex = 0;
    simTime = 0;
    staticRedIntensity = 0;
    // 0..1 red static glitch on wave ring when beat missed
    waveBrightness = 0.78;
    // 0..1 brightness of central wave ring
    // Selection & tuning
    selectedFork = "3:2";
    selectedBodyId = null;
    // Tutorial state
    tutorialStep = 0;
    // 0: tap Neptune x3, 1: tune Pluto to 3:2, 2: tap Pluto x3, 3: done
    tutorialProgress = 0;
    tutorialGoal = 3;
    // Sandbox state
    sandboxAutoPlay = true;
    sandboxChaos = false;
    // Visuals
    bgImage;
    orbitGfx;
    waveGfx;
    pendulumGfx;
    fxGfx;
    centerSprite;
    bodySprites = /* @__PURE__ */ new Map();
    bodyLabels = /* @__PURE__ */ new Map();
    pendulumLabel;
    conjunctionFlashes = [];
    ripples = [];
    floatingTexts = [];
    // Layout geometry (recomputed on resize)
    cx = 640;
    cy = 360;
    maxOrbitRadius = 220;
    pendPivotX = 1140;
    pendPivotY = 170;
    pendLength = 210;
    // Input & gamepad
    prevGamepadButtons = false;
    hudThrottle = 0;
    stageFinished = false;
    constructor() {
      super({ key: "OrreryScene" });
    }
    init() {
      this.screen = "title";
      this.mode = "tutorial";
      this.stageIndex = 0;
      this.paused = false;
      this.stageFinished = false;
      this.bodies = [];
      this.bodySprites.clear();
      this.bodyLabels.clear();
      this.conjunctionFlashes = [];
      this.ripples = [];
      this.floatingTexts = [];
    }
    preload() {
      this.load.image("cosmic_bg", "assets/backgrounds/cosmic_orrery_bg.png");
      this.load.image("sun_star", "assets/sprites/sun_star.png");
      this.load.image("planet_neptune", "assets/sprites/planet_neptune.png");
      this.load.image("planet_pluto", "assets/sprites/planet_pluto.png");
      this.load.image("planet_jupiter", "assets/sprites/planet_jupiter.png");
      this.load.image("moon_io", "assets/sprites/moon_io.png");
      this.load.image("moon_europa", "assets/sprites/moon_europa.png");
      this.load.image("moon_ganymede", "assets/sprites/moon_ganymede.png");
      this.load.image("planet_trappist", "assets/sprites/planet_trappist.png");
      this.load.image("tuning_fork", "assets/sprites/tuning_fork.png");
    }
    create() {
      this.synth = new HarmonySynth();
      void this.synth.preload();
      this.overlay = new OverlayController({
        onStartMode: (mode, idx) => this.startMode(mode, idx ?? 0),
        onSelectFork: (fork) => this.handleSelectFork(fork),
        onBeatTap: () => this.triggerBeatTap(),
        onReturnHome: () => this.returnToTitle(),
        onToggleMute: () => {
          this.synth.unlock();
          this.synth.toggleMute();
          this.pushHud();
        },
        onModalClosed: () => {
          this.paused = false;
          this.pushHud();
        },
        onSandboxAddBody: () => this.sandboxAddBody(),
        onSandboxRemoveBody: () => this.sandboxRemoveBody(),
        onSandboxToggleAutoPlay: () => {
          this.synth.unlock();
          this.sandboxAutoPlay = !this.sandboxAutoPlay;
          this.pushHud();
        },
        onSandboxToggleChaos: () => {
          this.synth.unlock();
          this.sandboxChaos = !this.sandboxChaos;
          this.applySandboxChaos();
          this.pushHud();
        },
        onSandboxAdjustBpm: (delta) => {
          this.bpm = import_phaser.default.Math.Clamp(this.bpm + delta, 56, 128);
          this.syncBodyAngularSpeeds();
          this.pushHud();
        },
        onPreviewFork: (fork) => {
          this.synth.playChordPreview(fork);
        }
      });
      this.bgImage = this.add.image(0, 0, "cosmic_bg").setOrigin(0.5).setDepth(0);
      this.orbitGfx = this.add.graphics().setDepth(2);
      this.waveGfx = this.add.graphics().setDepth(4);
      this.fxGfx = this.add.graphics().setDepth(6);
      this.pendulumGfx = this.add.graphics().setDepth(12);
      this.centerSprite = this.add.image(0, 0, "sun_star").setOrigin(0.5).setDepth(8);
      this.pendulumLabel = this.add.text(0, 0, "BEAT PENDULUM", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#f0c975",
        stroke: "#070b18",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(13);
      this.updateLayout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.input.on("pointerdown", (pointer) => {
        this.synth.unlock();
        if (this.screen !== "playing" || this.paused || this.overlay.isModalOpen()) return;
        this.handleCanvasTap(pointer.x, pointer.y);
      });
      const handlePrimaryKey = () => {
        this.synth.unlock();
        if (this.screen === "title") {
          this.startMode("tutorial", 0);
          return;
        }
        if (this.overlay.isModalOpen()) {
          this.overlay.closeModal();
          return;
        }
        if (this.screen === "playing" && !this.paused) {
          this.triggerBeatTap();
        }
      };
      this.input.keyboard?.on("keydown-SPACE", handlePrimaryKey);
      this.input.keyboard?.on("keydown-ENTER", handlePrimaryKey);
      for (let i = 1; i <= 5; i++) {
        this.input.keyboard?.on(`keydown-${i}`, () => {
          this.synth.unlock();
          if (this.screen !== "playing" || this.paused || this.overlay.isModalOpen()) return;
          const body = this.bodies[i - 1];
          if (body && !body.ejected) {
            this.selectedBodyId = body.id;
            this.triggerBeatTap(body.id);
          }
        });
      }
      void hydrateSave().then((loaded) => {
        this.saveData = loaded;
        this.overlay.updateTitleStats(this.saveData);
        this.pushHud();
      });
      this.unsubscribeAutoSave = bindAutoSave(() => this.saveData);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.setupTitleShowcase();
      this.registerWindowGame();
      this.pushHud();
    }
    registerWindowGame() {
      window.game = {
        state: {
          screen: this.screen,
          mode: this.mode,
          score: this.score,
          lives: this.stability > 0 ? 1 : 0,
          stability: this.stability,
          combo: this.combo,
          stageIndex: this.stageIndex,
          tutorialStep: this.tutorialStep,
          modalOpen: this.overlay.isModalOpen(),
          player: { x: this.cx, y: this.cy }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.renderScene();
          this.syncWindowGameState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startMode: (mode, stageIdx = 0) => {
          this.startMode(mode, stageIdx);
        },
        triggerBeatTap: (bodyId) => this.triggerBeatTap(bodyId),
        dismissModal: () => {
          this.overlay.closeModal();
        }
      };
    }
    syncWindowGameState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.mode = this.mode;
      window.game.state.score = this.score;
      window.game.state.lives = this.stability > 0 ? 1 : 0;
      window.game.state.stability = Math.round(this.stability);
      window.game.state.combo = this.combo;
      window.game.state.stageIndex = this.stageIndex;
      window.game.state.tutorialStep = this.tutorialStep;
      window.game.state.modalOpen = this.overlay.isModalOpen();
      window.game.state.player = { x: Math.round(this.cx), y: Math.round(this.cy) };
    }
    updateLayout(w, h) {
      const isPortrait = h > w * 1.05;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      if (isPortrait) {
        this.cx = w * 0.48;
        this.cy = h * 0.45;
        this.maxOrbitRadius = Math.min(w * 0.41, h * 0.24);
        this.pendPivotX = w - Math.max(66, w * 0.17);
        this.pendPivotY = h * 0.18;
        this.pendLength = Math.min(108, h * 0.13);
      } else {
        const pendMargin = Math.min(145, w * 0.13);
        this.cx = (w - pendMargin * 0.65) * 0.5;
        this.cy = h * 0.48;
        this.maxOrbitRadius = Math.min((w - pendMargin * 1.4) * 0.42, h * 0.34);
        this.pendPivotX = w - pendMargin * 0.58;
        this.pendPivotY = Math.max(110, h * 0.24);
        this.pendLength = Math.min(220, h * 0.38);
      }
      const starSize = Math.max(54, this.maxOrbitRadius * 0.36);
      this.centerSprite.setPosition(this.cx, this.cy).setDisplaySize(starSize, starSize);
      this.pendulumLabel.setPosition(this.pendPivotX, this.pendPivotY - 18);
    }
    setupTitleShowcase() {
      this.screen = "title";
      this.currentStage = CHALLENGE_STAGES[0];
      this.bpm = 74;
      this.stability = 88;
      this.waveBrightness = 0.9;
      this.staticRedIntensity = 0;
      this.centerSprite.setTexture("sun_star");
      const showcaseTemplates = CHALLENGE_STAGES[0].bodies.map((b) => ({
        ...b,
        initialRatio: b.targetRatio,
        lockedInitially: true
      }));
      this.buildBodiesFromTemplates(showcaseTemplates, 3);
    }
    returnToTitle() {
      this.paused = false;
      this.stageFinished = false;
      this.setupTitleShowcase();
      this.synth.updateHarmonicPad([], 0, false);
      this.overlay.updateTitleStats(this.saveData);
      this.pushHud();
      this.syncWindowGameState();
    }
    startMode(mode, stageIdx = 0) {
      this.synth.unlock();
      this.mode = mode;
      this.screen = "playing";
      this.paused = false;
      this.stageFinished = false;
      this.score = 0;
      this.combo = 0;
      this.staticRedIntensity = 0;
      this.beatPhase = 0;
      this.beatIndex = 0;
      if (mode === "tutorial") {
        this.stageIndex = 0;
        this.currentStage = CHALLENGE_STAGES[0];
        this.bpm = 72;
        this.stability = 72;
        this.tutorialStep = 0;
        this.tutorialProgress = 0;
        this.tutorialGoal = 3;
        this.selectedFork = "3:2";
        this.centerSprite.setTexture(this.currentStage.centerSprite);
        this.buildBodiesFromTemplates(this.currentStage.bodies, 3);
        this.selectedBodyId = "neptune";
        this.paused = true;
        this.overlay.showLessonModal(POPUP_LESSONS.resonance_basics, () => {
          this.markLessonSeen("resonance_basics");
        });
      } else if (mode === "challenge") {
        this.stageIndex = import_phaser.default.Math.Clamp(stageIdx, 0, CHALLENGE_STAGES.length - 1);
        this.currentStage = CHALLENGE_STAGES[this.stageIndex];
        this.bpm = this.currentStage.bpm;
        this.timeRemaining = this.currentStage.durationSec;
        this.stability = 68;
        this.centerSprite.setTexture(this.currentStage.centerSprite);
        this.buildBodiesFromTemplates(
          this.currentStage.bodies,
          this.currentStage.requiredLockHits
        );
        const firstUnlockedBody = this.bodies.find((b) => !b.locked);
        this.selectedBodyId = firstUnlockedBody?.id ?? this.bodies[0]?.id ?? null;
        this.selectedFork = firstUnlockedBody?.targetRatio ?? "3:2";
        const lesson = POPUP_LESSONS[this.currentStage.introLessonId];
        if (lesson && !this.saveData.seenLessons.includes(lesson.id)) {
          this.paused = true;
          this.overlay.showLessonModal(lesson, () => {
            this.markLessonSeen(lesson.id);
          });
        }
      } else {
        this.stageIndex = 0;
        this.bpm = 82;
        this.stability = 95;
        this.sandboxAutoPlay = true;
        this.sandboxChaos = false;
        this.selectedFork = "3:2";
        this.centerSprite.setTexture("sun_star");
        this.buildBodiesFromTemplates(
          [
            {
              id: "sb_1",
              name: "Anchor",
              spriteKey: "planet_neptune",
              orbitRadiusFactor: 0.44,
              sizeFactor: 0.92,
              targetRatio: "1:1",
              initialRatio: "1:1",
              initialAngle: 0,
              accentColor: 6809849,
              lockedInitially: true
            },
            {
              id: "sb_2",
              name: "Harmony II",
              spriteKey: "planet_pluto",
              orbitRadiusFactor: 0.66,
              eccentricity: 0.28,
              ellipseRotation: 0.2,
              sizeFactor: 0.78,
              targetRatio: "3:2",
              initialRatio: "3:2",
              initialAngle: Math.PI * 0.6,
              accentColor: 15780213,
              lockedInitially: true
            },
            {
              id: "sb_3",
              name: "Harmony III",
              spriteKey: "moon_europa",
              orbitRadiusFactor: 0.86,
              sizeFactor: 0.76,
              targetRatio: "5:4",
              initialRatio: "5:4",
              initialAngle: Math.PI * 1.3,
              accentColor: 16020150,
              lockedInitially: true
            }
          ],
          1
        );
        this.selectedBodyId = "sb_2";
      }
      this.pushHud();
      this.syncWindowGameState();
    }
    markLessonSeen(lessonId) {
      if (!this.saveData.seenLessons.includes(lessonId)) {
        this.saveData.seenLessons.push(lessonId);
        void persistSave(this.saveData);
      }
    }
    buildBodiesFromTemplates(templates, requiredHits) {
      for (const spr of this.bodySprites.values()) spr.destroy();
      for (const lbl of this.bodyLabels.values()) lbl.destroy();
      this.bodySprites.clear();
      this.bodyLabels.clear();
      const baseOmega = this.getBaseAngularSpeed();
      this.bodies = templates.map((tpl) => {
        const assigned = tpl.initialRatio;
        const speedMult = assigned === "chaotic" ? tpl.initialChaoticSpeed ?? 0.77 : TUNING_FORKS[assigned].speedMultiplier;
        const body = {
          id: tpl.id,
          name: tpl.name,
          spriteKey: tpl.spriteKey,
          orbitRadiusFactor: tpl.orbitRadiusFactor,
          eccentricity: tpl.eccentricity ?? 0,
          ellipseRotation: tpl.ellipseRotation ?? 0,
          sizeFactor: tpl.sizeFactor,
          accentColor: tpl.accentColor,
          targetRatio: tpl.targetRatio,
          assignedRatio: assigned,
          angularSpeed: baseOmega * speedMult,
          angle: tpl.initialAngle,
          prevAngle: tpl.initialAngle,
          stability: tpl.lockedInitially ? 92 : 52,
          lockHits: tpl.lockedInitially ? requiredHits : 0,
          requiredHits,
          locked: Boolean(tpl.lockedInitially),
          ejected: false,
          ejectX: 0,
          ejectY: 0,
          ejectVx: 0,
          ejectVy: 0,
          pulseGlow: 0,
          errorFlash: 0,
          wobblePhase: Math.random() * Math.PI * 2
        };
        const sprite = this.add.image(this.cx, this.cy, body.spriteKey).setOrigin(0.5).setDepth(10);
        this.bodySprites.set(body.id, sprite);
        const label = this.add.text(this.cx, this.cy, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#f8fafc",
          backgroundColor: "rgba(7,11,24,0.72)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0).setDepth(11);
        this.bodyLabels.set(body.id, label);
        return body;
      });
    }
    getBaseAngularSpeed() {
      return Math.PI * 2 / (60 / this.bpm * 4);
    }
    syncBodyAngularSpeeds() {
      const baseOmega = this.getBaseAngularSpeed();
      for (const b of this.bodies) {
        if (b.assignedRatio === "chaotic") {
          b.angularSpeed = baseOmega * 0.79;
        } else {
          b.angularSpeed = baseOmega * TUNING_FORKS[b.assignedRatio].speedMultiplier;
        }
      }
    }
    getBodyPosition(b) {
      if (b.ejected) {
        return { x: b.ejectX, y: b.ejectY };
      }
      const a = b.orbitRadiusFactor * this.maxOrbitRadius;
      const e = b.eccentricity;
      const semiMinor = a * Math.sqrt(Math.max(0.2, 1 - e * e));
      const focalOffset = a * e;
      const wobble = b.assignedRatio === "chaotic" ? Math.sin(b.wobblePhase * 5.2) * 7 + Math.cos(b.wobblePhase * 8.1) * 3.5 : 0;
      const localX = Math.cos(b.angle) * (a + wobble) - focalOffset;
      const localY = Math.sin(b.angle) * (semiMinor + wobble);
      const cosR = Math.cos(b.ellipseRotation);
      const sinR = Math.sin(b.ellipseRotation);
      return {
        x: this.cx + localX * cosR - localY * sinR,
        y: this.cy + localX * sinR + localY * cosR
      };
    }
    handleSelectFork(fork) {
      this.synth.unlock();
      this.selectedFork = fork;
      this.synth.playChordPreview(fork);
      const target = this.bodies.find((b) => b.id === this.selectedBodyId && !b.ejected);
      if (target) {
        this.applyForkToBody(target, fork);
      }
      this.pushHud();
    }
    applyForkToBody(body, fork) {
      const baseOmega = this.getBaseAngularSpeed();
      const forkDef = TUNING_FORKS[fork];
      if (this.mode === "sandbox") {
        body.assignedRatio = fork;
        body.targetRatio = fork;
        body.angularSpeed = baseOmega * forkDef.speedMultiplier;
        body.locked = true;
        body.pulseGlow = 1;
        const pos2 = this.getBodyPosition(body);
        this.spawnRipple(pos2.x, pos2.y, forkDef.color, 64);
        this.spawnFloatingText(pos2.x, pos2.y - 26, `${fork} ${forkDef.shortInterval}`, forkDef.hexColor);
        return;
      }
      if (body.locked) return;
      body.assignedRatio = fork;
      body.angularSpeed = baseOmega * forkDef.speedMultiplier;
      body.pulseGlow = 0.85;
      const pos = this.getBodyPosition(body);
      this.spawnRipple(pos.x, pos.y, forkDef.color, 58);
      if (fork === body.targetRatio) {
        this.spawnFloatingText(pos.x, pos.y - 28, `Tuned ${fork}! Tap on Beat!`, "#67e8f9");
        if (this.mode === "tutorial" && this.tutorialStep === 1 && body.id === "pluto") {
          this.tutorialStep = 2;
          this.tutorialProgress = 0;
          this.tutorialGoal = 3;
          this.selectedBodyId = "pluto";
          if (!this.saveData.seenLessons.includes("integer_ratios")) {
            this.paused = true;
            this.overlay.showLessonModal(POPUP_LESSONS.integer_ratios, () => {
              this.markLessonSeen("integer_ratios");
            });
          }
        }
      } else {
        this.spawnFloatingText(
          pos.x,
          pos.y - 28,
          `Needs ${body.targetRatio} Fork`,
          "#fbbf24"
        );
      }
    }
    handleCanvasTap(px, py) {
      let closestBody = null;
      let closestDist = 56;
      for (const b of this.bodies) {
        if (b.ejected) continue;
        const pos = this.getBodyPosition(b);
        const d = import_phaser.default.Math.Distance.Between(px, py, pos.x, pos.y);
        if (d < closestDist) {
          closestDist = d;
          closestBody = b;
        }
      }
      if (closestBody) {
        this.selectedBodyId = closestBody.id;
        if (this.mode === "sandbox") {
          if (closestBody.assignedRatio !== this.selectedFork) {
            this.applyForkToBody(closestBody, this.selectedFork);
          } else {
            const pos = this.getBodyPosition(closestBody);
            const def = TUNING_FORKS[this.selectedFork];
            closestBody.pulseGlow = 1;
            this.synth.playHarmonyChime(this.selectedFork, "perfect");
            this.spawnRipple(pos.x, pos.y, def.color, 72);
          }
          this.pushHud();
          return;
        }
        if (!closestBody.locked && closestBody.assignedRatio !== closestBody.targetRatio && this.selectedFork === closestBody.targetRatio) {
          this.applyForkToBody(closestBody, this.selectedFork);
          this.pushHud();
          return;
        }
        this.triggerBeatTap(closestBody.id);
        return;
      }
      this.triggerBeatTap();
    }
    /**
     * Evaluates rhythm timing against the swinging cosmic pendulum's center crossing
     * (beatPhase near 0.0 or 1.0).
     */
    triggerBeatTap(explicitBodyId) {
      if (this.screen !== "playing" || this.paused || this.stageFinished) return "ignored";
      this.synth.unlock();
      const distToBeat = Math.min(this.beatPhase, 1 - this.beatPhase);
      let body = this.bodies.find((b) => b.id === explicitBodyId && !b.ejected) ?? this.bodies.find((b) => b.id === this.selectedBodyId && !b.ejected) ?? this.bodies.find((b) => !b.locked && !b.ejected) ?? this.bodies[0];
      if (!body) return "none";
      if (this.mode !== "sandbox" && !body.locked && body.assignedRatio !== body.targetRatio && this.selectedFork === body.targetRatio) {
        this.applyForkToBody(body, this.selectedFork);
      }
      const pos = this.getBodyPosition(body);
      const ratioForSound = body.assignedRatio === "chaotic" ? "1:1" : body.assignedRatio;
      if (distToBeat <= 0.16) {
        return this.resolveBeatHit(body, pos, ratioForSound, "perfect");
      } else if (distToBeat <= 0.31) {
        return this.resolveBeatHit(body, pos, ratioForSound, "good");
      } else {
        this.combo = 0;
        this.staticRedIntensity = 1;
        this.waveBrightness = Math.max(0.22, this.waveBrightness - 0.32);
        body.errorFlash = 1;
        if (this.mode === "challenge") {
          this.stability = Math.max(0, this.stability - 8);
        } else if (this.mode === "tutorial") {
          this.stability = Math.max(35, this.stability - 4);
        }
        this.synth.playDiscordantClash("miss");
        this.spawnRipple(pos.x, pos.y, 16478597, 62);
        this.spawnFloatingText(pos.x, pos.y - 26, "Off Beat!", "#fb7185");
        this.pushHud();
        this.syncWindowGameState();
        return "miss";
      }
    }
    resolveBeatHit(body, pos, ratioForSound, quality) {
      const isTunedCorrectly = this.mode === "sandbox" || body.assignedRatio === body.targetRatio;
      if (!isTunedCorrectly) {
        this.staticRedIntensity = 0.7;
        body.errorFlash = 0.9;
        this.synth.playDiscordantClash("miss");
        this.spawnFloatingText(
          pos.x,
          pos.y - 28,
          `Pick ${body.targetRatio} Fork First!`,
          "#fbbf24"
        );
        return "wrong_ratio";
      }
      this.combo += 1;
      const isPerfect = quality === "perfect";
      const pts = (isPerfect ? 120 : 75) + Math.min(100, this.combo * 15);
      this.score += pts;
      this.stability = Math.min(100, this.stability + (isPerfect ? 7.5 : 4.5));
      this.waveBrightness = Math.min(1, this.waveBrightness + 0.18);
      this.staticRedIntensity = Math.max(0, this.staticRedIntensity - 0.4);
      body.pulseGlow = 1;
      body.stability = Math.min(100, body.stability + 18);
      this.synth.playHarmonyChime(ratioForSound, quality);
      this.spawnRipple(pos.x, pos.y, isPerfect ? 15780213 : 6809849, isPerfect ? 86 : 64);
      this.spawnFloatingText(
        pos.x,
        pos.y - 28,
        isPerfect ? `PERFECT! +${pts}` : `GOOD! +${pts}`,
        isPerfect ? "#f0c975" : "#67e8f9"
      );
      if (this.mode === "tutorial") {
        if (this.tutorialStep === 0 && body.id === "neptune") {
          this.tutorialProgress += 1;
          if (this.tutorialProgress >= this.tutorialGoal) {
            this.tutorialStep = 1;
            this.tutorialProgress = 0;
            this.selectedBodyId = "pluto";
            this.selectedFork = "3:2";
          }
        } else if (this.tutorialStep === 2 && body.id === "pluto") {
          this.tutorialProgress += 1;
          body.lockHits = this.tutorialProgress;
          if (this.tutorialProgress >= this.tutorialGoal) {
            body.locked = true;
            this.tutorialStep = 3;
            this.completeTutorial();
          }
        }
      } else if (this.mode === "challenge") {
        if (!body.locked) {
          body.lockHits += 1;
          if (body.lockHits >= body.requiredHits) {
            body.locked = true;
            this.spawnFloatingText(pos.x, pos.y - 46, `${body.name} LOCKED!`, "#6ee7b7");
            const nextBody = this.bodies.find((b) => !b.locked && !b.ejected);
            if (nextBody) {
              this.selectedBodyId = nextBody.id;
              if (this.saveData.unlockedForks.includes(nextBody.targetRatio)) {
                this.selectedFork = nextBody.targetRatio;
              }
            }
          }
        }
        this.checkChallengeWin();
      }
      this.pushHud();
      this.syncWindowGameState();
      return quality;
    }
    completeTutorial() {
      this.stageFinished = true;
      this.saveData.tutorialCompleted = true;
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      void persistSave(this.saveData);
      this.synth.playVictoryFanfare();
      this.paused = true;
      this.overlay.showStageClearModal({
        title: "Neptune & Pluto Locked (3:2)!",
        score: this.score,
        unlockedFork: null,
        hasNextStage: true,
        onNext: () => this.startMode("challenge", 0),
        onSandbox: () => this.startMode("sandbox", 0),
        onMenu: () => this.returnToTitle()
      });
    }
    checkChallengeWin() {
      if (this.stageFinished) return;
      const allLocked = this.bodies.every((b) => b.locked && !b.ejected);
      if (!allLocked) return;
      this.stageFinished = true;
      const timeBonus = Math.round(this.timeRemaining * 15);
      this.score += timeBonus;
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.highestStageCleared = Math.max(
        this.saveData.highestStageCleared,
        this.stageIndex
      );
      let newlyUnlocked = null;
      if (this.currentStage.unlockForkId && !this.saveData.unlockedForks.includes(this.currentStage.unlockForkId)) {
        newlyUnlocked = this.currentStage.unlockForkId;
        this.saveData.unlockedForks.push(newlyUnlocked);
      }
      void persistSave(this.saveData);
      this.synth.playVictoryFanfare();
      const hasNext = this.stageIndex + 1 < CHALLENGE_STAGES.length;
      this.paused = true;
      this.overlay.showStageClearModal({
        title: `${this.currentStage.title} Harmonized!`,
        score: this.score,
        unlockedFork: newlyUnlocked,
        hasNextStage: hasNext,
        onNext: () => this.startMode("challenge", this.stageIndex + 1),
        onSandbox: () => this.startMode("sandbox", 0),
        onMenu: () => this.returnToTitle()
      });
    }
    triggerEjectionGameOver(reason) {
      if (this.stageFinished) return;
      this.stageFinished = true;
      this.screen = "gameover";
      this.staticRedIntensity = 1;
      this.waveBrightness = 0.2;
      this.synth.playDiscordantClash("eject");
      this.synth.updateHarmonicPad([], 0, false);
      const target = this.bodies.find((b) => !b.locked) ?? this.bodies[this.bodies.length - 1];
      if (target && !target.ejected) {
        const pos = this.getBodyPosition(target);
        target.ejected = true;
        target.ejectX = pos.x;
        target.ejectY = pos.y;
        const dx = pos.x - this.cx;
        const dy = pos.y - this.cy;
        const len = Math.max(1, Math.hypot(dx, dy));
        target.ejectVx = dx / len * 240 - dy / len * 140;
        target.ejectVy = dy / len * 240 + dx / len * 140;
      }
      this.paused = true;
      this.overlay.showGameOverModal({
        reason,
        score: this.score,
        onRetry: () => this.startMode(this.mode, this.stageIndex),
        onMenu: () => this.returnToTitle()
      });
      this.pushHud();
      this.syncWindowGameState();
    }
    // ---------------- Sandbox Controls ----------------
    sandboxAddBody() {
      if (this.bodies.length >= 5) return;
      this.synth.unlock();
      const idx = this.bodies.length;
      const ratioChoices = ["3:2", "2:1", "4:3", "5:4", "8:5"];
      const ratio = ratioChoices[idx % ratioChoices.length];
      const forkDef = TUNING_FORKS[ratio];
      const baseOmega = this.getBaseAngularSpeed();
      const id = `sb_${Date.now()}_${idx}`;
      const spriteKey = SANDBOX_SPRITES[idx % SANDBOX_SPRITES.length];
      const newBody = {
        id,
        name: `World ${idx + 1}`,
        spriteKey,
        orbitRadiusFactor: 0.34 + idx * 0.145,
        eccentricity: idx === 1 ? 0.24 : 0,
        ellipseRotation: idx * 0.5,
        sizeFactor: 0.78,
        accentColor: forkDef.color,
        targetRatio: ratio,
        assignedRatio: this.sandboxChaos ? "chaotic" : ratio,
        angularSpeed: baseOmega * (this.sandboxChaos ? 0.81 : forkDef.speedMultiplier),
        angle: idx * 1.1,
        prevAngle: idx * 1.1,
        stability: 95,
        lockHits: 1,
        requiredHits: 1,
        locked: !this.sandboxChaos,
        ejected: false,
        ejectX: 0,
        ejectY: 0,
        ejectVx: 0,
        ejectVy: 0,
        pulseGlow: 1,
        errorFlash: 0,
        wobblePhase: 0
      };
      this.bodies.push(newBody);
      const sprite = this.add.image(this.cx, this.cy, spriteKey).setOrigin(0.5).setDepth(10);
      this.bodySprites.set(id, sprite);
      const label = this.add.text(this.cx, this.cy, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#f8fafc",
        backgroundColor: "rgba(7,11,24,0.72)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 0).setDepth(11);
      this.bodyLabels.set(id, label);
      this.selectedBodyId = id;
      this.synth.playChordPreview(ratio);
      this.pushHud();
    }
    sandboxRemoveBody() {
      if (this.bodies.length <= 1) return;
      const removed = this.bodies.pop();
      if (!removed) return;
      this.bodySprites.get(removed.id)?.destroy();
      this.bodyLabels.get(removed.id)?.destroy();
      this.bodySprites.delete(removed.id);
      this.bodyLabels.delete(removed.id);
      if (this.selectedBodyId === removed.id) {
        this.selectedBodyId = this.bodies[this.bodies.length - 1]?.id ?? null;
      }
      this.pushHud();
    }
    applySandboxChaos() {
      const baseOmega = this.getBaseAngularSpeed();
      for (let i = 1; i < this.bodies.length; i++) {
        const b = this.bodies[i];
        if (this.sandboxChaos) {
          b.assignedRatio = "chaotic";
          b.angularSpeed = baseOmega * (0.71 + i * 0.17);
          b.locked = false;
        } else {
          b.assignedRatio = b.targetRatio;
          b.angularSpeed = baseOmega * TUNING_FORKS[b.targetRatio].speedMultiplier;
          b.locked = true;
        }
      }
      if (this.sandboxChaos) {
        this.staticRedIntensity = 0.85;
        this.stability = 32;
        this.synth.playDiscordantClash("miss");
      } else {
        this.staticRedIntensity = 0;
        this.stability = 95;
        this.synth.playHarmonyChime("3:2", "perfect");
      }
    }
    // ---------------- Main Loop ----------------
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.pollHardwareGamepad();
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderScene();
      this.hudThrottle += dt;
      if (this.hudThrottle >= 0.1) {
        this.hudThrottle = 0;
        this.pushHud();
        this.syncWindowGameState();
      }
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      let pressed = false;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed) {
          pressed = true;
          break;
        }
      }
      if (pressed && !this.prevGamepadButtons) {
        this.synth.unlock();
        if (this.overlay.isModalOpen()) {
          this.overlay.closeModal();
        } else if (this.screen === "playing" && !this.paused) {
          this.triggerBeatTap();
        }
      }
      this.prevGamepadButtons = pressed;
    }
    stepSimulation(dt) {
      this.simTime += dt;
      const beatsPerSec = this.bpm / 60;
      const prevPhase = this.beatPhase;
      this.beatPhase = (this.beatPhase + dt * beatsPerSec) % 1;
      if (this.beatPhase < prevPhase) {
        this.beatIndex += 1;
        if (this.screen === "playing") {
          this.synth.playPendulumTick(this.beatIndex % 4 === 0);
          if (this.mode === "sandbox" && this.sandboxAutoPlay) {
            if (this.sandboxChaos) {
              this.staticRedIntensity = 0.65;
              this.synth.playDiscordantClash("miss");
            } else {
              const b = this.bodies[this.beatIndex % this.bodies.length];
              if (b && b.assignedRatio !== "chaotic") {
                b.pulseGlow = 0.9;
                this.synth.playHarmonyChime(b.assignedRatio, "conjunction");
                const pos = this.getBodyPosition(b);
                this.spawnRipple(pos.x, pos.y, TUNING_FORKS[b.assignedRatio].color, 54);
              }
            }
          }
        }
      }
      this.staticRedIntensity = Math.max(0, this.staticRedIntensity - dt * 1.45);
      const targetBright = this.sandboxChaos ? 0.35 : 0.35 + this.stability / 100 * 0.65;
      this.waveBrightness += (targetBright - this.waveBrightness) * Math.min(1, dt * 4);
      let chaoticCount = 0;
      for (const b of this.bodies) {
        if (b.ejected) {
          b.ejectX += b.ejectVx * dt;
          b.ejectY += b.ejectVy * dt;
          continue;
        }
        b.prevAngle = b.angle;
        b.angle = (b.angle + b.angularSpeed * dt) % (Math.PI * 2);
        b.wobblePhase += dt;
        b.pulseGlow = Math.max(0, b.pulseGlow - dt * 2.2);
        b.errorFlash = Math.max(0, b.errorFlash - dt * 2.6);
        if (b.assignedRatio === "chaotic") chaoticCount += 1;
      }
      for (let i = 0; i < this.bodies.length; i++) {
        for (let j = i + 1; j < this.bodies.length; j++) {
          const a = this.bodies[i];
          const b = this.bodies[j];
          if (a.ejected || b.ejected || a.assignedRatio === "chaotic" || b.assignedRatio === "chaotic") {
            continue;
          }
          const diff = Math.abs(import_phaser.default.Math.Angle.Wrap(a.angle - b.angle));
          if (diff < 0.06 && Math.abs(import_phaser.default.Math.Angle.Wrap(a.prevAngle - b.prevAngle)) >= 0.06) {
            const p1 = this.getBodyPosition(a);
            const p2 = this.getBodyPosition(b);
            this.conjunctionFlashes.push({
              x1: p1.x,
              y1: p1.y,
              x2: p2.x,
              y2: p2.y,
              color: 15780213,
              alpha: 0.95
            });
            if (this.screen === "playing") {
              this.synth.playHarmonyChime(b.assignedRatio, "conjunction");
            }
          }
        }
      }
      if (this.screen === "playing" && this.mode === "challenge" && !this.stageFinished && !this.paused && !this.overlay.isModalOpen()) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        const drainRate = chaoticCount * 1.65 + (this.bodies.some((b) => !b.locked) ? 0.7 : 0);
        this.stability = Math.max(0, this.stability - drainRate * dt);
        if (chaoticCount > 0) {
          this.staticRedIntensity = Math.max(this.staticRedIntensity, 0.22);
        }
        if (this.stability <= 0) {
          this.triggerEjectionGameOver(
            "Stability collapsed from chaotic gravitational tugs, ejecting an unstable world!"
          );
        } else if (this.timeRemaining <= 0) {
          this.triggerEjectionGameOver(
            "Time ran out before every orbital resonance could be locked!"
          );
        }
      }
      if (this.screen === "playing") {
        const activeRatios = this.bodies.filter((b) => !b.ejected && b.assignedRatio !== "chaotic").map((b) => b.assignedRatio);
        this.synth.updateHarmonicPad(activeRatios, this.stability / 100, !this.sandboxChaos);
      } else {
        this.synth.updateHarmonicPad([], 0, false);
      }
      for (let i = this.conjunctionFlashes.length - 1; i >= 0; i--) {
        this.conjunctionFlashes[i].alpha -= dt * 1.6;
        if (this.conjunctionFlashes[i].alpha <= 0) this.conjunctionFlashes.splice(i, 1);
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 7);
        r.alpha -= dt * 1.9;
        if (r.alpha <= 0) this.ripples.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y -= dt * 28;
        ft.obj.setPosition(ft.x, ft.y).setAlpha(Math.max(0, ft.life / ft.maxLife));
        if (ft.life <= 0) {
          ft.obj.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
    }
    // ---------------- Rendering ----------------
    renderScene() {
      this.orbitGfx.clear();
      this.waveGfx.clear();
      this.fxGfx.clear();
      this.pendulumGfx.clear();
      this.centerSprite.setRotation(this.simTime * 0.14);
      this.drawOrbitalPaths();
      this.drawMusicalWaveRing();
      this.drawBodies();
      this.drawConjunctionsAndRipples();
      const showPendulum = this.screen === "playing";
      this.pendulumLabel.setVisible(showPendulum);
      if (showPendulum) {
        this.drawCosmicPendulum();
      }
    }
    drawOrbitalPaths() {
      for (const b of this.bodies) {
        if (b.ejected) continue;
        const a = b.orbitRadiusFactor * this.maxOrbitRadius;
        const e = b.eccentricity;
        const semiMinor = a * Math.sqrt(Math.max(0.2, 1 - e * e));
        const focalOffset = a * e;
        const cosR = Math.cos(b.ellipseRotation);
        const sinR = Math.sin(b.ellipseRotation);
        const isChaotic = b.assignedRatio === "chaotic";
        const isSelected = b.id === this.selectedBodyId && this.screen === "playing";
        const ringColor = isChaotic ? 16478597 : b.locked ? b.accentColor : 9741240;
        const alpha = isSelected ? 0.72 : b.locked ? 0.48 : 0.34;
        this.orbitGfx.lineStyle(isSelected ? 5 : 3.5, ringColor, alpha * 0.32);
        this.strokeEllipsePath(a, semiMinor, focalOffset, cosR, sinR, isChaotic);
        this.orbitGfx.lineStyle(isSelected ? 2 : 1.4, ringColor, alpha);
        this.strokeEllipsePath(a, semiMinor, focalOffset, cosR, sinR, isChaotic);
      }
    }
    strokeEllipsePath(a, b, focalOffset, cosR, sinR, jitter) {
      const segs = 72;
      this.orbitGfx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const th = i / segs * Math.PI * 2;
        const j = jitter ? Math.sin(th * 9 + this.simTime * 11) * 3.5 : 0;
        const lx = Math.cos(th) * (a + j) - focalOffset;
        const ly = Math.sin(th) * (b + j);
        const wx = this.cx + lx * cosR - ly * sinR;
        const wy = this.cy + lx * sinR + ly * cosR;
        if (i === 0) this.orbitGfx.moveTo(wx, wy);
        else this.orbitGfx.lineTo(wx, wy);
      }
      this.orbitGfx.closePath();
      this.orbitGfx.strokePath();
    }
    /**
     * Central Musical Wave-Ring Oscilloscope!
     * Glows brighter & smoother as stability increases; ripples with jagged red static
     * and drops in brightness when a beat is missed or orbits are chaotic.
     */
    drawMusicalWaveRing() {
      const baseR = this.maxOrbitRadius * 0.255;
      const segments = 128;
      const redAmt = this.staticRedIntensity;
      const bright = this.waveBrightness;
      const harmonics = [];
      for (const b of this.bodies) {
        if (b.ejected) continue;
        if (b.assignedRatio !== "chaotic") {
          const def = TUNING_FORKS[b.assignedRatio];
          harmonics.push({
            freq: Math.round(def.numerator * 2),
            amp: (b.locked ? 7.5 : 4.2) * bright,
            phase: this.simTime * (1.8 + def.freqRatio)
          });
        }
      }
      if (harmonics.length === 0) {
        harmonics.push({ freq: 4, amp: 4 * bright, phase: this.simTime * 2 });
      }
      const mainColor = redAmt > 0.35 ? 16478597 : bright > 0.72 ? 15780213 : 6809849;
      const glowColor = redAmt > 0.35 ? 16007006 : 3718648;
      const mainAlpha = import_phaser.default.Math.Clamp(0.28 + bright * 0.72, 0.22, 1);
      for (let pass = 0; pass < 2; pass++) {
        const isHalo = pass === 0;
        this.waveGfx.lineStyle(
          isHalo ? 7 : 2.4,
          isHalo ? glowColor : mainColor,
          isHalo ? mainAlpha * 0.28 : mainAlpha
        );
        this.waveGfx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const theta = i / segments * Math.PI * 2;
          let offset = 0;
          for (const h of harmonics) {
            offset += Math.sin(theta * h.freq - h.phase) * h.amp;
          }
          if (redAmt > 0.05) {
            const staticSpike = Math.sin(theta * 29 + this.simTime * 42) * Math.cos(theta * 17 - this.simTime * 31) * 16 * redAmt;
            offset += staticSpike;
          }
          const beatBump = Math.exp(-Math.min(this.beatPhase, 1 - this.beatPhase) * 10) * 4 * bright;
          const r = baseR + offset * 0.55 + beatBump;
          const x = this.cx + Math.cos(theta) * r;
          const y = this.cy + Math.sin(theta) * r;
          if (i === 0) this.waveGfx.moveTo(x, y);
          else this.waveGfx.lineTo(x, y);
        }
        this.waveGfx.closePath();
        this.waveGfx.strokePath();
      }
    }
    drawBodies() {
      const distToBeat = Math.min(this.beatPhase, 1 - this.beatPhase);
      const beatCueProgress = 1 - this.beatPhase;
      for (const b of this.bodies) {
        const sprite = this.bodySprites.get(b.id);
        const label = this.bodyLabels.get(b.id);
        if (!sprite || !label) continue;
        const pos = this.getBodyPosition(b);
        const diameter = Math.max(30, this.maxOrbitRadius * 0.19 * b.sizeFactor);
        const pulseScale = 1 + b.pulseGlow * 0.22;
        sprite.setPosition(pos.x, pos.y).setDisplaySize(diameter * pulseScale, diameter * pulseScale);
        if (b.errorFlash > 0.1) {
          sprite.setTint(16478597).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else {
          sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
        const isTutorialTarget = this.mode === "tutorial" && (this.tutorialStep === 0 && b.id === "neptune" || this.tutorialStep >= 1 && b.id === "pluto");
        const isSelected = b.id === this.selectedBodyId;
        if (this.screen === "playing" && !b.ejected && (isSelected || isTutorialTarget || !b.locked)) {
          const ringR = diameter * 0.56 + beatCueProgress * 26;
          const inWindow = distToBeat <= 0.18;
          const cueColor = b.assignedRatio === "chaotic" && this.mode !== "sandbox" ? 16478597 : inWindow ? 15780213 : 6809849;
          this.fxGfx.lineStyle(inWindow ? 3 : 1.8, cueColor, inWindow ? 0.95 : 0.45);
          this.fxGfx.strokeCircle(pos.x, pos.y, ringR);
        }
        if (b.ejected) {
          label.setVisible(false);
        } else {
          label.setVisible(true);
          let badge = b.name;
          if (this.screen === "playing") {
            if (b.assignedRatio === "chaotic") {
              badge = `${b.name} \u2022 Needs ${b.targetRatio}`;
              label.setColor("#fb7185");
            } else if (b.locked) {
              badge = `${b.name} ${b.assignedRatio}`;
              label.setColor("#6ee7b7");
            } else {
              badge = `${b.name} ${b.assignedRatio} (${b.lockHits}/${b.requiredHits})`;
              label.setColor("#f0c975");
            }
          } else {
            badge = `${b.name} ${b.targetRatio}`;
            label.setColor("#cbd5e1");
          }
          label.setText(badge).setPosition(pos.x, pos.y + diameter * 0.56 + 3);
        }
      }
    }
    /**
     * Swinging Cosmic Pendulum at the edge of the screen.
     * Angle = maxAngle * sin(beatPhase * PI) -> crosses center (0 rad) right on every beat!
     */
    drawCosmicPendulum() {
      const px = this.pendPivotX;
      const py = this.pendPivotY;
      const L = this.pendLength;
      const maxAngle = 0.44;
      const dir = this.beatIndex % 2 === 0 ? 1 : -1;
      const angle = dir * maxAngle * Math.sin(this.beatPhase * Math.PI);
      const bobX = px + Math.sin(angle) * L;
      const bobY = py + Math.cos(angle) * L;
      const gateX = px;
      const gateY = py + L;
      const distToBeat = Math.min(this.beatPhase, 1 - this.beatPhase);
      const inSweetSpot = distToBeat <= 0.16;
      this.pendulumGfx.lineStyle(2, 15780213, 0.25);
      this.pendulumGfx.beginPath();
      this.pendulumGfx.arc(px, py, L, Math.PI * 0.5 - maxAngle, Math.PI * 0.5 + maxAngle, false);
      this.pendulumGfx.strokePath();
      const gateColor = this.staticRedIntensity > 0.4 ? 16478597 : inSweetSpot ? 15780213 : 6809849;
      this.pendulumGfx.lineStyle(inSweetSpot ? 3.5 : 2, gateColor, inSweetSpot ? 0.95 : 0.55);
      this.pendulumGfx.strokeCircle(gateX, gateY, inSweetSpot ? 17 : 13);
      if (inSweetSpot) {
        this.pendulumGfx.fillStyle(15780213, 0.28);
        this.pendulumGfx.fillCircle(gateX, gateY, 22);
      }
      this.pendulumGfx.fillStyle(15780213, 0.95);
      this.pendulumGfx.fillCircle(px, py, 6);
      this.pendulumGfx.lineStyle(2.5, 15780213, 0.8);
      this.pendulumGfx.beginPath();
      this.pendulumGfx.moveTo(px, py);
      this.pendulumGfx.lineTo(bobX, bobY);
      this.pendulumGfx.strokePath();
      this.pendulumGfx.fillStyle(gateColor, 0.3);
      this.pendulumGfx.fillCircle(bobX, bobY, 16);
      this.pendulumGfx.fillStyle(16317180, 0.95);
      this.pendulumGfx.fillCircle(bobX, bobY, 8);
      this.pendulumGfx.lineStyle(2, 15780213, 1);
      this.pendulumGfx.strokeCircle(bobX, bobY, 10);
    }
    drawConjunctionsAndRipples() {
      for (const c of this.conjunctionFlashes) {
        this.fxGfx.lineStyle(2.5, c.color, c.alpha);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(c.x1, c.y1);
        this.fxGfx.lineTo(c.x2, c.y2);
        this.fxGfx.strokePath();
      }
      for (const r of this.ripples) {
        this.fxGfx.lineStyle(2.5, r.color, r.alpha);
        this.fxGfx.strokeCircle(r.x, r.y, r.radius);
      }
    }
    spawnRipple(x, y, color, maxRadius) {
      this.ripples.push({ x, y, radius: 14, maxRadius, color, alpha: 0.9 });
    }
    spawnFloatingText(x, y, text, color) {
      const obj = this.add.text(x, y, text, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color,
        stroke: "#070b18",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(16);
      this.floatingTexts.push({ x, y, text, color, life: 1, maxLife: 1, obj });
    }
    getCoachCopy() {
      if (this.mode === "tutorial") {
        if (this.tutorialStep === 0) {
          return {
            step: `Tutorial Step 1 of 3 (${this.tutorialProgress}/${this.tutorialGoal})`,
            body: "Tap Neptune (or press Space) right as the Cosmic Pendulum swings through the gold ring!"
          };
        }
        if (this.tutorialStep === 1) {
          return {
            step: "Tutorial Step 2 of 3",
            body: "Pluto is wobbling! Click the 3:2 Tuning Fork below, then tap Pluto to tune its orbit."
          };
        }
        if (this.tutorialStep === 2) {
          return {
            step: `Tutorial Step 3 of 3 (${this.tutorialProgress}/${this.tutorialGoal})`,
            body: "Now tap Pluto on beat 3 times to lock the 3:2 Perfect Fifth chord!"
          };
        }
        return {
          step: "Tutorial Complete",
          body: "Neptune and Pluto are locked in a peaceful 3:2 orbital resonance!"
        };
      }
      if (this.mode === "sandbox") {
        return {
          step: "Cosmic Sandbox",
          body: "Tap any planet to select it, then pick any Integer Ratio tuning fork below to hear its musical chord."
        };
      }
      const nextUnlocked = this.bodies.find((b) => !b.locked && !b.ejected);
      if (nextUnlocked && nextUnlocked.assignedRatio !== nextUnlocked.targetRatio) {
        return {
          step: `Stage ${this.stageIndex + 1} of ${CHALLENGE_STAGES.length}`,
          body: `Select the ${nextUnlocked.targetRatio} Tuning Fork and tap ${nextUnlocked.name} to stop its chaotic wobble!`
        };
      }
      if (nextUnlocked) {
        return {
          step: `Stage ${this.stageIndex + 1} of ${CHALLENGE_STAGES.length}`,
          body: `Tap ${nextUnlocked.name} on beat (${nextUnlocked.lockHits}/${nextUnlocked.requiredHits}) to lock its ${nextUnlocked.targetRatio} harmony!`
        };
      }
      return { step: "", body: "" };
    }
    pushHud() {
      const coach = this.getCoachCopy();
      const stageTitle = this.mode === "sandbox" ? "Cosmic Sandbox" : this.mode === "tutorial" ? "Guided Tutorial: Neptune & Pluto" : this.currentStage.title;
      const stageSubtitle = this.mode === "sandbox" ? `Free Composition \u2022 ${this.bpm} BPM` : this.currentStage.subtitle;
      const snap = {
        screen: this.screen,
        mode: this.mode,
        stageIndex: this.stageIndex,
        stageTitle,
        stageSubtitle,
        stability: this.stability,
        score: this.score,
        combo: this.combo,
        timeRemaining: this.timeRemaining,
        bpm: this.bpm,
        selectedFork: this.selectedFork,
        selectedBodyId: this.selectedBodyId,
        unlockedForks: this.saveData.unlockedForks,
        tutorialStep: this.tutorialStep,
        tutorialProgress: this.tutorialProgress,
        tutorialGoal: this.tutorialGoal,
        coachStepText: coach.step,
        coachBodyText: coach.body,
        sandboxAutoPlay: this.sandboxAutoPlay,
        sandboxChaos: this.sandboxChaos,
        bodyCount: this.bodies.length,
        muted: this.synth.isMuted(),
        modalOpen: this.overlay.isModalOpen()
      };
      this.overlay.renderHud(snap);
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
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#070b18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [OrreryScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW5MQ1ZoNS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvT3JyZXJ5U2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhL3Jlc29uYW5jZXMudHMiLCAiLi4vc3JjL2F1ZGlvL0hhcm1vbnlTeW50aC50cyIsICIuLi9zcmMvc3lzdGVtcy9TdG9yYWdlLnRzIiwgIi4uL3NyYy91aS9PdmVybGF5Q29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBPcnJlcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL09ycmVyeVNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gY29udGludWUgaWYgZm9udCBBUEkgdW5hdmFpbGFibGVcbiAgICB9XG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzBiMTgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbT3JyZXJ5U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBIYXJtb255U3ludGggfSBmcm9tICcuLi9hdWRpby9IYXJtb255U3ludGgnO1xuaW1wb3J0IHsgQ0hBTExFTkdFX1NUQUdFUywgRk9SS19PUkRFUiwgUE9QVVBfTEVTU09OUywgVFVOSU5HX0ZPUktTIH0gZnJvbSAnLi4vZGF0YS9yZXNvbmFuY2VzJztcbmltcG9ydCB7IGJpbmRBdXRvU2F2ZSwgY3JlYXRlRGVmYXVsdFNhdmUsIGh5ZHJhdGVTYXZlLCBwZXJzaXN0U2F2ZSB9IGZyb20gJy4uL3N5c3RlbXMvU3RvcmFnZSc7XG5pbXBvcnQge1xuICBCb2R5VGVtcGxhdGUsXG4gIEdhbWVNb2RlLFxuICBHYW1lU2NyZWVuLFxuICBIdWRTbmFwc2hvdCxcbiAgT3JiaXRhbEJvZHlTdGF0ZSxcbiAgUmF0aW9JZCxcbiAgU2F2ZURhdGEsXG4gIFN0YWdlRGVmLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBPdmVybGF5Q29udHJvbGxlciB9IGZyb20gJy4uL3VpL092ZXJsYXlDb250cm9sbGVyJztcblxuaW50ZXJmYWNlIENvbmp1bmN0aW9uRmxhc2gge1xuICB4MTogbnVtYmVyO1xuICB5MTogbnVtYmVyO1xuICB4MjogbnVtYmVyO1xuICB5MjogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdGZWVkYmFjayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB0ZXh0OiBzdHJpbmc7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgUmlwcGxlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmNvbnN0IFNBTkRCT1hfU1BSSVRFUyA9IFtcbiAgJ3BsYW5ldF9uZXB0dW5lJyxcbiAgJ3BsYW5ldF9wbHV0bycsXG4gICdtb29uX2lvJyxcbiAgJ21vb25fZXVyb3BhJyxcbiAgJ21vb25fZ2FueW1lZGUnLFxuICAncGxhbmV0X3RyYXBwaXN0Jyxcbl07XG5cbmV4cG9ydCBjbGFzcyBPcnJlcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc3ludGghOiBIYXJtb255U3ludGg7XG4gIHByaXZhdGUgb3ZlcmxheSE6IE92ZXJsYXlDb250cm9sbGVyO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbW9kZTogR2FtZU1vZGUgPSAndHV0b3JpYWwnO1xuICBwcml2YXRlIHN0YWdlSW5kZXggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRTdGFnZTogU3RhZ2VEZWYgPSBDSEFMTEVOR0VfU1RBR0VTWzBdO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIFNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBib2RpZXM6IE9yYml0YWxCb2R5U3RhdGVbXSA9IFtdO1xuICBwcml2YXRlIHN0YWJpbGl0eSA9IDcyO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IDU1O1xuICBwcml2YXRlIGJwbSA9IDc4O1xuICBwcml2YXRlIGJlYXRQaGFzZSA9IDA7IC8vIDAuLjEgcGVyIGJlYXQ7IDAuMCAvIDEuMCA9IGNlbnRlciBhcGV4IGNyb3NzaW5nIVxuICBwcml2YXRlIGJlYXRJbmRleCA9IDA7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgc3RhdGljUmVkSW50ZW5zaXR5ID0gMDsgLy8gMC4uMSByZWQgc3RhdGljIGdsaXRjaCBvbiB3YXZlIHJpbmcgd2hlbiBiZWF0IG1pc3NlZFxuICBwcml2YXRlIHdhdmVCcmlnaHRuZXNzID0gMC43ODsgLy8gMC4uMSBicmlnaHRuZXNzIG9mIGNlbnRyYWwgd2F2ZSByaW5nXG5cbiAgLy8gU2VsZWN0aW9uICYgdHVuaW5nXG4gIHByaXZhdGUgc2VsZWN0ZWRGb3JrOiBSYXRpb0lkID0gJzM6Mic7XG4gIHByaXZhdGUgc2VsZWN0ZWRCb2R5SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFR1dG9yaWFsIHN0YXRlXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDsgLy8gMDogdGFwIE5lcHR1bmUgeDMsIDE6IHR1bmUgUGx1dG8gdG8gMzoyLCAyOiB0YXAgUGx1dG8geDMsIDM6IGRvbmVcbiAgcHJpdmF0ZSB0dXRvcmlhbFByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEdvYWwgPSAzO1xuXG4gIC8vIFNhbmRib3ggc3RhdGVcbiAgcHJpdmF0ZSBzYW5kYm94QXV0b1BsYXkgPSB0cnVlO1xuICBwcml2YXRlIHNhbmRib3hDaGFvcyA9IGZhbHNlO1xuXG4gIC8vIFZpc3VhbHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG9yYml0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhdmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGVuZHVsdW1HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2VudGVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJvZHlTcHJpdGVzOiBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGJvZHlMYWJlbHM6IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBwZW5kdWx1bUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29uanVuY3Rpb25GbGFzaGVzOiBDb25qdW5jdGlvbkZsYXNoW10gPSBbXTtcbiAgcHJpdmF0ZSByaXBwbGVzOiBSaXBwbGVSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ1RleHRzOiBGbG9hdGluZ0ZlZWRiYWNrW10gPSBbXTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgKHJlY29tcHV0ZWQgb24gcmVzaXplKVxuICBwcml2YXRlIGN4ID0gNjQwO1xuICBwcml2YXRlIGN5ID0gMzYwO1xuICBwcml2YXRlIG1heE9yYml0UmFkaXVzID0gMjIwO1xuICBwcml2YXRlIHBlbmRQaXZvdFggPSAxMTQwO1xuICBwcml2YXRlIHBlbmRQaXZvdFkgPSAxNzA7XG4gIHByaXZhdGUgcGVuZExlbmd0aCA9IDIxMDtcblxuICAvLyBJbnB1dCAmIGdhbWVwYWRcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnMgPSBmYWxzZTtcbiAgcHJpdmF0ZSBodWRUaHJvdHRsZSA9IDA7XG4gIHByaXZhdGUgc3RhZ2VGaW5pc2hlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT3JyZXJ5U2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5tb2RlID0gJ3R1dG9yaWFsJztcbiAgICB0aGlzLnN0YWdlSW5kZXggPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFnZUZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy5ib2RpZXMgPSBbXTtcbiAgICB0aGlzLmJvZHlTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5ib2R5TGFiZWxzLmNsZWFyKCk7XG4gICAgdGhpcy5jb25qdW5jdGlvbkZsYXNoZXMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSBbXTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3NtaWNfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2Nvc21pY19vcnJlcnlfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdW5fc3RhcicsICdhc3NldHMvc3ByaXRlcy9zdW5fc3Rhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9uZXB0dW5lJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9uZXB0dW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhbmV0X3BsdXRvJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9wbHV0by5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9qdXBpdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9qdXBpdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9vbl9pbycsICdhc3NldHMvc3ByaXRlcy9tb29uX2lvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9vbl9ldXJvcGEnLCAnYXNzZXRzL3Nwcml0ZXMvbW9vbl9ldXJvcGEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb29uX2dhbnltZWRlJywgJ2Fzc2V0cy9zcHJpdGVzL21vb25fZ2FueW1lZGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFuZXRfdHJhcHBpc3QnLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3RyYXBwaXN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHVuaW5nX2ZvcmsnLCAnYXNzZXRzL3Nwcml0ZXMvdHVuaW5nX2ZvcmsucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aCA9IG5ldyBIYXJtb255U3ludGgoKTtcbiAgICB2b2lkIHRoaXMuc3ludGgucHJlbG9hZCgpO1xuXG4gICAgdGhpcy5vdmVybGF5ID0gbmV3IE92ZXJsYXlDb250cm9sbGVyKHtcbiAgICAgIG9uU3RhcnRNb2RlOiAobW9kZSwgaWR4KSA9PiB0aGlzLnN0YXJ0TW9kZShtb2RlLCBpZHggPz8gMCksXG4gICAgICBvblNlbGVjdEZvcms6IChmb3JrKSA9PiB0aGlzLmhhbmRsZVNlbGVjdEZvcmsoZm9yayksXG4gICAgICBvbkJlYXRUYXA6ICgpID0+IHRoaXMudHJpZ2dlckJlYXRUYXAoKSxcbiAgICAgIG9uUmV0dXJuSG9tZTogKCkgPT4gdGhpcy5yZXR1cm5Ub1RpdGxlKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zeW50aC51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zeW50aC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMucHVzaEh1ZCgpO1xuICAgICAgfSxcbiAgICAgIG9uTW9kYWxDbG9zZWQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5wdXNoSHVkKCk7XG4gICAgICB9LFxuICAgICAgb25TYW5kYm94QWRkQm9keTogKCkgPT4gdGhpcy5zYW5kYm94QWRkQm9keSgpLFxuICAgICAgb25TYW5kYm94UmVtb3ZlQm9keTogKCkgPT4gdGhpcy5zYW5kYm94UmVtb3ZlQm9keSgpLFxuICAgICAgb25TYW5kYm94VG9nZ2xlQXV0b1BsYXk6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zeW50aC51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zYW5kYm94QXV0b1BsYXkgPSAhdGhpcy5zYW5kYm94QXV0b1BsYXk7XG4gICAgICAgIHRoaXMucHVzaEh1ZCgpO1xuICAgICAgfSxcbiAgICAgIG9uU2FuZGJveFRvZ2dsZUNoYW9zOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3ludGgudW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2FuZGJveENoYW9zID0gIXRoaXMuc2FuZGJveENoYW9zO1xuICAgICAgICB0aGlzLmFwcGx5U2FuZGJveENoYW9zKCk7XG4gICAgICAgIHRoaXMucHVzaEh1ZCgpO1xuICAgICAgfSxcbiAgICAgIG9uU2FuZGJveEFkanVzdEJwbTogKGRlbHRhKSA9PiB7XG4gICAgICAgIHRoaXMuYnBtID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5icG0gKyBkZWx0YSwgNTYsIDEyOCk7XG4gICAgICAgIHRoaXMuc3luY0JvZHlBbmd1bGFyU3BlZWRzKCk7XG4gICAgICAgIHRoaXMucHVzaEh1ZCgpO1xuICAgICAgfSxcbiAgICAgIG9uUHJldmlld0Zvcms6IChmb3JrKSA9PiB7XG4gICAgICAgIHRoaXMuc3ludGgucGxheUNob3JkUHJldmlldyhmb3JrKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGltYWdlXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Nvc21pY19iZycpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gTGF5ZXJlZCB2ZWN0b3IgZ3JhcGhpY3MgZm9yIGdsb3dpbmcgb3JiaXRzLCBvc2NpbGxvc2NvcGUgd2F2ZSByaW5nLCBwZW5kdWx1bSwgYW5kIFZGWFxuICAgIHRoaXMub3JiaXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMud2F2ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5wZW5kdWx1bUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gQ2VudHJhbCBzdGFyL3BsYW5ldCBzcHJpdGVcbiAgICB0aGlzLmNlbnRlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdW5fc3RhcicpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDgpO1xuXG4gICAgdGhpcy5wZW5kdWx1bUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCRUFUIFBFTkRVTFVNJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmMGM5NzUnLFxuICAgICAgICBzdHJva2U6ICcjMDcwYjE4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEzKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gb24gdGhlIGNhbnZhc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnN5bnRoLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5vdmVybGF5LmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgIHRoaXMuaGFuZGxlQ2FudmFzVGFwKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIGNvbnN0IGhhbmRsZVByaW1hcnlLZXkgPSAoKSA9PiB7XG4gICAgICB0aGlzLnN5bnRoLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRNb2RlKCd0dXRvcmlhbCcsIDApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5vdmVybGF5LmlzTW9kYWxPcGVuKCkpIHtcbiAgICAgICAgdGhpcy5vdmVybGF5LmNsb3NlTW9kYWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckJlYXRUYXAoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgaGFuZGxlUHJpbWFyeUtleSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCBoYW5kbGVQcmltYXJ5S2V5KTtcblxuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IDU7IGkrKykge1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oYGtleWRvd24tJHtpfWAsICgpID0+IHtcbiAgICAgICAgdGhpcy5zeW50aC51bmxvY2soKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5vdmVybGF5LmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgICAgY29uc3QgYm9keSA9IHRoaXMuYm9kaWVzW2kgLSAxXTtcbiAgICAgICAgaWYgKGJvZHkgJiYgIWJvZHkuZWplY3RlZCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRCb2R5SWQgPSBib2R5LmlkO1xuICAgICAgICAgIHRoaXMudHJpZ2dlckJlYXRUYXAoYm9keS5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIExvYWQgc2F2ZSAmIGJpbmQgYXV0by1zYXZlXG4gICAgdm9pZCBoeWRyYXRlU2F2ZSgpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IGxvYWRlZDtcbiAgICAgIHRoaXMub3ZlcmxheS51cGRhdGVUaXRsZVN0YXRzKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy5wdXNoSHVkKCk7XG4gICAgfSk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gYmluZEF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEJvb3QgaW50byBsaXZlIGFuaW1hdGVkIE5lcHR1bmUtUGx1dG8gdGl0bGUgc2hvd2Nhc2UhXG4gICAgdGhpcy5zZXR1cFRpdGxlU2hvd2Nhc2UoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93R2FtZSgpO1xuICAgIHRoaXMucHVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0dhbWUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBsaXZlczogdGhpcy5zdGFiaWxpdHkgPiAwID8gMSA6IDAsXG4gICAgICAgIHN0YWJpbGl0eTogdGhpcy5zdGFiaWxpdHksXG4gICAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgICBzdGFnZUluZGV4OiB0aGlzLnN0YWdlSW5kZXgsXG4gICAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICAgIG1vZGFsT3BlbjogdGhpcy5vdmVybGF5LmlzTW9kYWxPcGVuKCksXG4gICAgICAgIHBsYXllcjogeyB4OiB0aGlzLmN4LCB5OiB0aGlzLmN5IH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyU2NlbmUoKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TW9kZTogKG1vZGU6IEdhbWVNb2RlLCBzdGFnZUlkeCA9IDApID0+IHtcbiAgICAgICAgdGhpcy5zdGFydE1vZGUobW9kZSwgc3RhZ2VJZHgpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJCZWF0VGFwOiAoYm9keUlkPzogc3RyaW5nKSA9PiB0aGlzLnRyaWdnZXJCZWF0VGFwKGJvZHlJZCksXG4gICAgICBkaXNtaXNzTW9kYWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5vdmVybGF5LmNsb3NlTW9kYWwoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0dhbWVTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUubW9kZSA9IHRoaXMubW9kZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSB0aGlzLnN0YWJpbGl0eSA+IDAgPyAxIDogMDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zdGFiaWxpdHkgPSBNYXRoLnJvdW5kKHRoaXMuc3RhYmlsaXR5KTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jb21ibyA9IHRoaXMuY29tYm87XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc3RhZ2VJbmRleCA9IHRoaXMuc3RhZ2VJbmRleDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50dXRvcmlhbFN0ZXAgPSB0aGlzLnR1dG9yaWFsU3RlcDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5tb2RhbE9wZW4gPSB0aGlzLm92ZXJsYXkuaXNNb2RhbE9wZW4oKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSB7IHg6IE1hdGgucm91bmQodGhpcy5jeCksIHk6IE1hdGgucm91bmQodGhpcy5jeSkgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgdGhpcy5jeCA9IHcgKiAwLjQ4O1xuICAgICAgdGhpcy5jeSA9IGggKiAwLjQ1O1xuICAgICAgdGhpcy5tYXhPcmJpdFJhZGl1cyA9IE1hdGgubWluKHcgKiAwLjQxLCBoICogMC4yNCk7XG4gICAgICAvLyBQbGFjZSBzd2luZ2luZyBwZW5kdWx1bSBvbiByaWdodCBlZGdlIHdpdGggZnVsbCBzd2luZyBjbGVhcmFuY2VcbiAgICAgIHRoaXMucGVuZFBpdm90WCA9IHcgLSBNYXRoLm1heCg2NiwgdyAqIDAuMTcpO1xuICAgICAgdGhpcy5wZW5kUGl2b3RZID0gaCAqIDAuMTg7XG4gICAgICB0aGlzLnBlbmRMZW5ndGggPSBNYXRoLm1pbigxMDgsIGggKiAwLjEzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmVzZXJ2ZSByaWdodCBzdHJpcCBmb3IgdGhlIHN3aW5naW5nIGNvc21pYyBwZW5kdWx1bVxuICAgICAgY29uc3QgcGVuZE1hcmdpbiA9IE1hdGgubWluKDE0NSwgdyAqIDAuMTMpO1xuICAgICAgdGhpcy5jeCA9ICh3IC0gcGVuZE1hcmdpbiAqIDAuNjUpICogMC41O1xuICAgICAgdGhpcy5jeSA9IGggKiAwLjQ4O1xuICAgICAgdGhpcy5tYXhPcmJpdFJhZGl1cyA9IE1hdGgubWluKCh3IC0gcGVuZE1hcmdpbiAqIDEuNCkgKiAwLjQyLCBoICogMC4zNCk7XG4gICAgICB0aGlzLnBlbmRQaXZvdFggPSB3IC0gcGVuZE1hcmdpbiAqIDAuNTg7XG4gICAgICB0aGlzLnBlbmRQaXZvdFkgPSBNYXRoLm1heCgxMTAsIGggKiAwLjI0KTtcbiAgICAgIHRoaXMucGVuZExlbmd0aCA9IE1hdGgubWluKDIyMCwgaCAqIDAuMzgpO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXJTaXplID0gTWF0aC5tYXgoNTQsIHRoaXMubWF4T3JiaXRSYWRpdXMgKiAwLjM2KTtcbiAgICB0aGlzLmNlbnRlclNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmN4LCB0aGlzLmN5KS5zZXREaXNwbGF5U2l6ZShzdGFyU2l6ZSwgc3RhclNpemUpO1xuXG4gICAgdGhpcy5wZW5kdWx1bUxhYmVsLnNldFBvc2l0aW9uKHRoaXMucGVuZFBpdm90WCwgdGhpcy5wZW5kUGl2b3RZIC0gMTgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFRpdGxlU2hvd2Nhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuY3VycmVudFN0YWdlID0gQ0hBTExFTkdFX1NUQUdFU1swXTtcbiAgICB0aGlzLmJwbSA9IDc0O1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gODg7XG4gICAgdGhpcy53YXZlQnJpZ2h0bmVzcyA9IDAuOTtcbiAgICB0aGlzLnN0YXRpY1JlZEludGVuc2l0eSA9IDA7XG4gICAgdGhpcy5jZW50ZXJTcHJpdGUuc2V0VGV4dHVyZSgnc3VuX3N0YXInKTtcblxuICAgIC8vIFNob3djYXNlIE5lcHR1bmUgJiBQbHV0byBsb2NrZWQgaW4gMzoyIGhhcm1vbnkgb24gdGl0bGUgc2NyZWVuXG4gICAgY29uc3Qgc2hvd2Nhc2VUZW1wbGF0ZXM6IEJvZHlUZW1wbGF0ZVtdID0gQ0hBTExFTkdFX1NUQUdFU1swXS5ib2RpZXMubWFwKChiKSA9PiAoe1xuICAgICAgLi4uYixcbiAgICAgIGluaXRpYWxSYXRpbzogYi50YXJnZXRSYXRpbyxcbiAgICAgIGxvY2tlZEluaXRpYWxseTogdHJ1ZSxcbiAgICB9KSk7XG4gICAgdGhpcy5idWlsZEJvZGllc0Zyb21UZW1wbGF0ZXMoc2hvd2Nhc2VUZW1wbGF0ZXMsIDMpO1xuICB9XG5cbiAgcmV0dXJuVG9UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhZ2VGaW5pc2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dXBUaXRsZVNob3djYXNlKCk7XG4gICAgdGhpcy5zeW50aC51cGRhdGVIYXJtb25pY1BhZChbXSwgMCwgZmFsc2UpO1xuICAgIHRoaXMub3ZlcmxheS51cGRhdGVUaXRsZVN0YXRzKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMucHVzaEh1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICB9XG5cbiAgc3RhcnRNb2RlKG1vZGU6IEdhbWVNb2RlLCBzdGFnZUlkeCA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnN5bnRoLnVubG9jaygpO1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YWdlRmluaXNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLnN0YXRpY1JlZEludGVuc2l0eSA9IDA7XG4gICAgdGhpcy5iZWF0UGhhc2UgPSAwO1xuICAgIHRoaXMuYmVhdEluZGV4ID0gMDtcblxuICAgIGlmIChtb2RlID09PSAndHV0b3JpYWwnKSB7XG4gICAgICB0aGlzLnN0YWdlSW5kZXggPSAwO1xuICAgICAgdGhpcy5jdXJyZW50U3RhZ2UgPSBDSEFMTEVOR0VfU1RBR0VTWzBdO1xuICAgICAgdGhpcy5icG0gPSA3MjsgLy8gZ2VudGxlIHRlYWNoaW5nIHRlbXBvXG4gICAgICB0aGlzLnN0YWJpbGl0eSA9IDcyO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy50dXRvcmlhbFByb2dyZXNzID0gMDtcbiAgICAgIHRoaXMudHV0b3JpYWxHb2FsID0gMztcbiAgICAgIHRoaXMuc2VsZWN0ZWRGb3JrID0gJzM6Mic7XG4gICAgICB0aGlzLmNlbnRlclNwcml0ZS5zZXRUZXh0dXJlKHRoaXMuY3VycmVudFN0YWdlLmNlbnRlclNwcml0ZSk7XG4gICAgICB0aGlzLmJ1aWxkQm9kaWVzRnJvbVRlbXBsYXRlcyh0aGlzLmN1cnJlbnRTdGFnZS5ib2RpZXMsIDMpO1xuICAgICAgdGhpcy5zZWxlY3RlZEJvZHlJZCA9ICduZXB0dW5lJztcblxuICAgICAgLy8gU2hvdyBpbnRyb2R1Y3RvcnkgcG9wLXVwIGV4cGxhaW5pbmcgT3JiaXRhbCBSZXNvbmFuY2UhXG4gICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB0aGlzLm92ZXJsYXkuc2hvd0xlc3Nvbk1vZGFsKFBPUFVQX0xFU1NPTlMucmVzb25hbmNlX2Jhc2ljcywgKCkgPT4ge1xuICAgICAgICB0aGlzLm1hcmtMZXNzb25TZWVuKCdyZXNvbmFuY2VfYmFzaWNzJyk7XG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdjaGFsbGVuZ2UnKSB7XG4gICAgICB0aGlzLnN0YWdlSW5kZXggPSBQaGFzZXIuTWF0aC5DbGFtcChzdGFnZUlkeCwgMCwgQ0hBTExFTkdFX1NUQUdFUy5sZW5ndGggLSAxKTtcbiAgICAgIHRoaXMuY3VycmVudFN0YWdlID0gQ0hBTExFTkdFX1NUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgICAgdGhpcy5icG0gPSB0aGlzLmN1cnJlbnRTdGFnZS5icG07XG4gICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSB0aGlzLmN1cnJlbnRTdGFnZS5kdXJhdGlvblNlYztcbiAgICAgIHRoaXMuc3RhYmlsaXR5ID0gNjg7XG4gICAgICB0aGlzLmNlbnRlclNwcml0ZS5zZXRUZXh0dXJlKHRoaXMuY3VycmVudFN0YWdlLmNlbnRlclNwcml0ZSk7XG4gICAgICB0aGlzLmJ1aWxkQm9kaWVzRnJvbVRlbXBsYXRlcyhcbiAgICAgICAgdGhpcy5jdXJyZW50U3RhZ2UuYm9kaWVzLFxuICAgICAgICB0aGlzLmN1cnJlbnRTdGFnZS5yZXF1aXJlZExvY2tIaXRzXG4gICAgICApO1xuICAgICAgY29uc3QgZmlyc3RVbmxvY2tlZEJvZHkgPSB0aGlzLmJvZGllcy5maW5kKChiKSA9PiAhYi5sb2NrZWQpO1xuICAgICAgdGhpcy5zZWxlY3RlZEJvZHlJZCA9IGZpcnN0VW5sb2NrZWRCb2R5Py5pZCA/PyB0aGlzLmJvZGllc1swXT8uaWQgPz8gbnVsbDtcbiAgICAgIHRoaXMuc2VsZWN0ZWRGb3JrID0gZmlyc3RVbmxvY2tlZEJvZHk/LnRhcmdldFJhdGlvID8/ICczOjInO1xuXG4gICAgICAvLyBUcmlnZ2VyIGd1aWRlZCBwb3AtdXAgZXhwbGFuYXRpb24gZm9yIHRoaXMgc3lzdGVtIGlmIG5ld1xuICAgICAgY29uc3QgbGVzc29uID0gUE9QVVBfTEVTU09OU1t0aGlzLmN1cnJlbnRTdGFnZS5pbnRyb0xlc3NvbklkXTtcbiAgICAgIGlmIChsZXNzb24gJiYgIXRoaXMuc2F2ZURhdGEuc2Vlbkxlc3NvbnMuaW5jbHVkZXMobGVzc29uLmlkKSkge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHRoaXMub3ZlcmxheS5zaG93TGVzc29uTW9kYWwobGVzc29uLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5tYXJrTGVzc29uU2VlbihsZXNzb24uaWQpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ29zbWljIFNhbmRib3hcbiAgICAgIHRoaXMuc3RhZ2VJbmRleCA9IDA7XG4gICAgICB0aGlzLmJwbSA9IDgyO1xuICAgICAgdGhpcy5zdGFiaWxpdHkgPSA5NTtcbiAgICAgIHRoaXMuc2FuZGJveEF1dG9QbGF5ID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2FuZGJveENoYW9zID0gZmFsc2U7XG4gICAgICB0aGlzLnNlbGVjdGVkRm9yayA9ICczOjInO1xuICAgICAgdGhpcy5jZW50ZXJTcHJpdGUuc2V0VGV4dHVyZSgnc3VuX3N0YXInKTtcbiAgICAgIHRoaXMuYnVpbGRCb2RpZXNGcm9tVGVtcGxhdGVzKFxuICAgICAgICBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzYl8xJyxcbiAgICAgICAgICAgIG5hbWU6ICdBbmNob3InLFxuICAgICAgICAgICAgc3ByaXRlS2V5OiAncGxhbmV0X25lcHR1bmUnLFxuICAgICAgICAgICAgb3JiaXRSYWRpdXNGYWN0b3I6IDAuNDQsXG4gICAgICAgICAgICBzaXplRmFjdG9yOiAwLjkyLFxuICAgICAgICAgICAgdGFyZ2V0UmF0aW86ICcxOjEnLFxuICAgICAgICAgICAgaW5pdGlhbFJhdGlvOiAnMToxJyxcbiAgICAgICAgICAgIGluaXRpYWxBbmdsZTogMCxcbiAgICAgICAgICAgIGFjY2VudENvbG9yOiAweDY3ZThmOSxcbiAgICAgICAgICAgIGxvY2tlZEluaXRpYWxseTogdHJ1ZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnc2JfMicsXG4gICAgICAgICAgICBuYW1lOiAnSGFybW9ueSBJSScsXG4gICAgICAgICAgICBzcHJpdGVLZXk6ICdwbGFuZXRfcGx1dG8nLFxuICAgICAgICAgICAgb3JiaXRSYWRpdXNGYWN0b3I6IDAuNjYsXG4gICAgICAgICAgICBlY2NlbnRyaWNpdHk6IDAuMjgsXG4gICAgICAgICAgICBlbGxpcHNlUm90YXRpb246IDAuMixcbiAgICAgICAgICAgIHNpemVGYWN0b3I6IDAuNzgsXG4gICAgICAgICAgICB0YXJnZXRSYXRpbzogJzM6MicsXG4gICAgICAgICAgICBpbml0aWFsUmF0aW86ICczOjInLFxuICAgICAgICAgICAgaW5pdGlhbEFuZ2xlOiBNYXRoLlBJICogMC42LFxuICAgICAgICAgICAgYWNjZW50Q29sb3I6IDB4ZjBjOTc1LFxuICAgICAgICAgICAgbG9ja2VkSW5pdGlhbGx5OiB0cnVlLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzYl8zJyxcbiAgICAgICAgICAgIG5hbWU6ICdIYXJtb255IElJSScsXG4gICAgICAgICAgICBzcHJpdGVLZXk6ICdtb29uX2V1cm9wYScsXG4gICAgICAgICAgICBvcmJpdFJhZGl1c0ZhY3RvcjogMC44NixcbiAgICAgICAgICAgIHNpemVGYWN0b3I6IDAuNzYsXG4gICAgICAgICAgICB0YXJnZXRSYXRpbzogJzU6NCcsXG4gICAgICAgICAgICBpbml0aWFsUmF0aW86ICc1OjQnLFxuICAgICAgICAgICAgaW5pdGlhbEFuZ2xlOiBNYXRoLlBJICogMS4zLFxuICAgICAgICAgICAgYWNjZW50Q29sb3I6IDB4ZjQ3MmI2LFxuICAgICAgICAgICAgbG9ja2VkSW5pdGlhbGx5OiB0cnVlLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIDFcbiAgICAgICk7XG4gICAgICB0aGlzLnNlbGVjdGVkQm9keUlkID0gJ3NiXzInO1xuICAgIH1cblxuICAgIHRoaXMucHVzaEh1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXJrTGVzc29uU2VlbihsZXNzb25JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnNlZW5MZXNzb25zLmluY2x1ZGVzKGxlc3NvbklkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5zZWVuTGVzc29ucy5wdXNoKGxlc3NvbklkKTtcbiAgICAgIHZvaWQgcGVyc2lzdFNhdmUodGhpcy5zYXZlRGF0YSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJvZGllc0Zyb21UZW1wbGF0ZXModGVtcGxhdGVzOiBCb2R5VGVtcGxhdGVbXSwgcmVxdWlyZWRIaXRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBDbGVhbiB1cCBleGlzdGluZyBzcHJpdGVzIGFuZCBsYWJlbHNcbiAgICBmb3IgKGNvbnN0IHNwciBvZiB0aGlzLmJvZHlTcHJpdGVzLnZhbHVlcygpKSBzcHIuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMuYm9keUxhYmVscy52YWx1ZXMoKSkgbGJsLmRlc3Ryb3koKTtcbiAgICB0aGlzLmJvZHlTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5ib2R5TGFiZWxzLmNsZWFyKCk7XG5cbiAgICBjb25zdCBiYXNlT21lZ2EgPSB0aGlzLmdldEJhc2VBbmd1bGFyU3BlZWQoKTtcblxuICAgIHRoaXMuYm9kaWVzID0gdGVtcGxhdGVzLm1hcCgodHBsKSA9PiB7XG4gICAgICBjb25zdCBhc3NpZ25lZCA9IHRwbC5pbml0aWFsUmF0aW87XG4gICAgICBjb25zdCBzcGVlZE11bHQgPVxuICAgICAgICBhc3NpZ25lZCA9PT0gJ2NoYW90aWMnXG4gICAgICAgICAgPyB0cGwuaW5pdGlhbENoYW90aWNTcGVlZCA/PyAwLjc3XG4gICAgICAgICAgOiBUVU5JTkdfRk9SS1NbYXNzaWduZWRdLnNwZWVkTXVsdGlwbGllcjtcblxuICAgICAgY29uc3QgYm9keTogT3JiaXRhbEJvZHlTdGF0ZSA9IHtcbiAgICAgICAgaWQ6IHRwbC5pZCxcbiAgICAgICAgbmFtZTogdHBsLm5hbWUsXG4gICAgICAgIHNwcml0ZUtleTogdHBsLnNwcml0ZUtleSxcbiAgICAgICAgb3JiaXRSYWRpdXNGYWN0b3I6IHRwbC5vcmJpdFJhZGl1c0ZhY3RvcixcbiAgICAgICAgZWNjZW50cmljaXR5OiB0cGwuZWNjZW50cmljaXR5ID8/IDAsXG4gICAgICAgIGVsbGlwc2VSb3RhdGlvbjogdHBsLmVsbGlwc2VSb3RhdGlvbiA/PyAwLFxuICAgICAgICBzaXplRmFjdG9yOiB0cGwuc2l6ZUZhY3RvcixcbiAgICAgICAgYWNjZW50Q29sb3I6IHRwbC5hY2NlbnRDb2xvcixcbiAgICAgICAgdGFyZ2V0UmF0aW86IHRwbC50YXJnZXRSYXRpbyxcbiAgICAgICAgYXNzaWduZWRSYXRpbzogYXNzaWduZWQsXG4gICAgICAgIGFuZ3VsYXJTcGVlZDogYmFzZU9tZWdhICogc3BlZWRNdWx0LFxuICAgICAgICBhbmdsZTogdHBsLmluaXRpYWxBbmdsZSxcbiAgICAgICAgcHJldkFuZ2xlOiB0cGwuaW5pdGlhbEFuZ2xlLFxuICAgICAgICBzdGFiaWxpdHk6IHRwbC5sb2NrZWRJbml0aWFsbHkgPyA5MiA6IDUyLFxuICAgICAgICBsb2NrSGl0czogdHBsLmxvY2tlZEluaXRpYWxseSA/IHJlcXVpcmVkSGl0cyA6IDAsXG4gICAgICAgIHJlcXVpcmVkSGl0cyxcbiAgICAgICAgbG9ja2VkOiBCb29sZWFuKHRwbC5sb2NrZWRJbml0aWFsbHkpLFxuICAgICAgICBlamVjdGVkOiBmYWxzZSxcbiAgICAgICAgZWplY3RYOiAwLFxuICAgICAgICBlamVjdFk6IDAsXG4gICAgICAgIGVqZWN0Vng6IDAsXG4gICAgICAgIGVqZWN0Vnk6IDAsXG4gICAgICAgIHB1bHNlR2xvdzogMCxcbiAgICAgICAgZXJyb3JGbGFzaDogMCxcbiAgICAgICAgd29iYmxlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMuY3gsIHRoaXMuY3ksIGJvZHkuc3ByaXRlS2V5KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMCk7XG4gICAgICB0aGlzLmJvZHlTcHJpdGVzLnNldChib2R5LmlkLCBzcHJpdGUpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHRoaXMuY3gsIHRoaXMuY3ksICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg3LDExLDI0LDAuNzIpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgICB0aGlzLmJvZHlMYWJlbHMuc2V0KGJvZHkuaWQsIGxhYmVsKTtcblxuICAgICAgcmV0dXJuIGJvZHk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldEJhc2VBbmd1bGFyU3BlZWQoKTogbnVtYmVyIHtcbiAgICAvLyAxIGJlYXQgPSAoNjAgLyBicG0pIHNlY29uZHM7IGJhc2Ugb3JiaXQgbWFrZXMgMSBmdWxsIGxhcCBldmVyeSA0IGJlYXRzXG4gICAgcmV0dXJuIChNYXRoLlBJICogMikgLyAoKDYwIC8gdGhpcy5icG0pICogNCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNCb2R5QW5ndWxhclNwZWVkcygpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlT21lZ2EgPSB0aGlzLmdldEJhc2VBbmd1bGFyU3BlZWQoKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2RpZXMpIHtcbiAgICAgIGlmIChiLmFzc2lnbmVkUmF0aW8gPT09ICdjaGFvdGljJykge1xuICAgICAgICBiLmFuZ3VsYXJTcGVlZCA9IGJhc2VPbWVnYSAqIDAuNzk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBiLmFuZ3VsYXJTcGVlZCA9IGJhc2VPbWVnYSAqIFRVTklOR19GT1JLU1tiLmFzc2lnbmVkUmF0aW9dLnNwZWVkTXVsdGlwbGllcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEJvZHlQb3NpdGlvbihiOiBPcmJpdGFsQm9keVN0YXRlKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBpZiAoYi5lamVjdGVkKSB7XG4gICAgICByZXR1cm4geyB4OiBiLmVqZWN0WCwgeTogYi5lamVjdFkgfTtcbiAgICB9XG4gICAgY29uc3QgYSA9IGIub3JiaXRSYWRpdXNGYWN0b3IgKiB0aGlzLm1heE9yYml0UmFkaXVzO1xuICAgIGNvbnN0IGUgPSBiLmVjY2VudHJpY2l0eTtcbiAgICBjb25zdCBzZW1pTWlub3IgPSBhICogTWF0aC5zcXJ0KE1hdGgubWF4KDAuMiwgMSAtIGUgKiBlKSk7XG4gICAgY29uc3QgZm9jYWxPZmZzZXQgPSBhICogZTtcblxuICAgIC8vIFNsaWdodCByYWRpYWwgd29iYmxlIHdoZW4gY2hhb3RpYyAvIHVudHVuZWRcbiAgICBjb25zdCB3b2JibGUgPVxuICAgICAgYi5hc3NpZ25lZFJhdGlvID09PSAnY2hhb3RpYydcbiAgICAgICAgPyBNYXRoLnNpbihiLndvYmJsZVBoYXNlICogNS4yKSAqIDcgKyBNYXRoLmNvcyhiLndvYmJsZVBoYXNlICogOC4xKSAqIDMuNVxuICAgICAgICA6IDA7XG5cbiAgICBjb25zdCBsb2NhbFggPSBNYXRoLmNvcyhiLmFuZ2xlKSAqIChhICsgd29iYmxlKSAtIGZvY2FsT2Zmc2V0O1xuICAgIGNvbnN0IGxvY2FsWSA9IE1hdGguc2luKGIuYW5nbGUpICogKHNlbWlNaW5vciArIHdvYmJsZSk7XG5cbiAgICBjb25zdCBjb3NSID0gTWF0aC5jb3MoYi5lbGxpcHNlUm90YXRpb24pO1xuICAgIGNvbnN0IHNpblIgPSBNYXRoLnNpbihiLmVsbGlwc2VSb3RhdGlvbik7XG5cbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5jeCArIGxvY2FsWCAqIGNvc1IgLSBsb2NhbFkgKiBzaW5SLFxuICAgICAgeTogdGhpcy5jeSArIGxvY2FsWCAqIHNpblIgKyBsb2NhbFkgKiBjb3NSLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNlbGVjdEZvcmsoZm9yazogUmF0aW9JZCk6IHZvaWQge1xuICAgIHRoaXMuc3ludGgudW5sb2NrKCk7XG4gICAgdGhpcy5zZWxlY3RlZEZvcmsgPSBmb3JrO1xuICAgIHRoaXMuc3ludGgucGxheUNob3JkUHJldmlldyhmb3JrKTtcblxuICAgIC8vIElmIGEgYm9keSBpcyBjdXJyZW50bHkgc2VsZWN0ZWQsIGltbWVkaWF0ZWx5IHR1bmUgaXQhXG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5ib2RpZXMuZmluZCgoYikgPT4gYi5pZCA9PT0gdGhpcy5zZWxlY3RlZEJvZHlJZCAmJiAhYi5lamVjdGVkKTtcbiAgICBpZiAodGFyZ2V0KSB7XG4gICAgICB0aGlzLmFwcGx5Rm9ya1RvQm9keSh0YXJnZXQsIGZvcmspO1xuICAgIH1cbiAgICB0aGlzLnB1c2hIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlGb3JrVG9Cb2R5KGJvZHk6IE9yYml0YWxCb2R5U3RhdGUsIGZvcms6IFJhdGlvSWQpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlT21lZ2EgPSB0aGlzLmdldEJhc2VBbmd1bGFyU3BlZWQoKTtcbiAgICBjb25zdCBmb3JrRGVmID0gVFVOSU5HX0ZPUktTW2ZvcmtdO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnKSB7XG4gICAgICBib2R5LmFzc2lnbmVkUmF0aW8gPSBmb3JrO1xuICAgICAgYm9keS50YXJnZXRSYXRpbyA9IGZvcms7XG4gICAgICBib2R5LmFuZ3VsYXJTcGVlZCA9IGJhc2VPbWVnYSAqIGZvcmtEZWYuc3BlZWRNdWx0aXBsaWVyO1xuICAgICAgYm9keS5sb2NrZWQgPSB0cnVlO1xuICAgICAgYm9keS5wdWxzZUdsb3cgPSAxO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRCb2R5UG9zaXRpb24oYm9keSk7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHBvcy54LCBwb3MueSwgZm9ya0RlZi5jb2xvciwgNjQpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwb3MueCwgcG9zLnkgLSAyNiwgYCR7Zm9ya30gJHtmb3JrRGVmLnNob3J0SW50ZXJ2YWx9YCwgZm9ya0RlZi5oZXhDb2xvcik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVHV0b3JpYWwgb3IgQ2hhbGxlbmdlXG4gICAgaWYgKGJvZHkubG9ja2VkKSByZXR1cm47XG5cbiAgICBib2R5LmFzc2lnbmVkUmF0aW8gPSBmb3JrO1xuICAgIGJvZHkuYW5ndWxhclNwZWVkID0gYmFzZU9tZWdhICogZm9ya0RlZi5zcGVlZE11bHRpcGxpZXI7XG4gICAgYm9keS5wdWxzZUdsb3cgPSAwLjg1O1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Qm9keVBvc2l0aW9uKGJvZHkpO1xuICAgIHRoaXMuc3Bhd25SaXBwbGUocG9zLngsIHBvcy55LCBmb3JrRGVmLmNvbG9yLCA1OCk7XG5cbiAgICBpZiAoZm9yayA9PT0gYm9keS50YXJnZXRSYXRpbykge1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwb3MueCwgcG9zLnkgLSAyOCwgYFR1bmVkICR7Zm9ya30hIFRhcCBvbiBCZWF0IWAsICcjNjdlOGY5Jyk7XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAndHV0b3JpYWwnICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIGJvZHkuaWQgPT09ICdwbHV0bycpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgICB0aGlzLnR1dG9yaWFsUHJvZ3Jlc3MgPSAwO1xuICAgICAgICB0aGlzLnR1dG9yaWFsR29hbCA9IDM7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRCb2R5SWQgPSAncGx1dG8nO1xuICAgICAgICAvLyBJbnRyb2R1Y2UgaW50ZWdlciByYXRpb3MgLT4gbXVzaWNhbCBjaG9yZHMgcG9wdXBcbiAgICAgICAgaWYgKCF0aGlzLnNhdmVEYXRhLnNlZW5MZXNzb25zLmluY2x1ZGVzKCdpbnRlZ2VyX3JhdGlvcycpKSB7XG4gICAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMub3ZlcmxheS5zaG93TGVzc29uTW9kYWwoUE9QVVBfTEVTU09OUy5pbnRlZ2VyX3JhdGlvcywgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5tYXJrTGVzc29uU2VlbignaW50ZWdlcl9yYXRpb3MnKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICBwb3MueCxcbiAgICAgICAgcG9zLnkgLSAyOCxcbiAgICAgICAgYE5lZWRzICR7Ym9keS50YXJnZXRSYXRpb30gRm9ya2AsXG4gICAgICAgICcjZmJiZjI0J1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNhbnZhc1RhcChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ2hlY2sgaWYgcGxheWVyIHRhcHBlZCBhIHBsYW5ldC9tb29uIChnZW5lcm91cyA0OHB4IHRvdWNoIHJhZGl1cylcbiAgICBsZXQgY2xvc2VzdEJvZHk6IE9yYml0YWxCb2R5U3RhdGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgY2xvc2VzdERpc3QgPSA1NjtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2RpZXMpIHtcbiAgICAgIGlmIChiLmVqZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRCb2R5UG9zaXRpb24oYik7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIHBvcy54LCBwb3MueSk7XG4gICAgICBpZiAoZCA8IGNsb3Nlc3REaXN0KSB7XG4gICAgICAgIGNsb3Nlc3REaXN0ID0gZDtcbiAgICAgICAgY2xvc2VzdEJvZHkgPSBiO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChjbG9zZXN0Qm9keSkge1xuICAgICAgdGhpcy5zZWxlY3RlZEJvZHlJZCA9IGNsb3Nlc3RCb2R5LmlkO1xuXG4gICAgICAvLyBJbiBTYW5kYm94LCB0YXBwaW5nIGEgYm9keSBhc3NpZ25zIHRoZSBzZWxlY3RlZCBmb3JrIGFuZCBjaGltZXMgaXRcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICdzYW5kYm94Jykge1xuICAgICAgICBpZiAoY2xvc2VzdEJvZHkuYXNzaWduZWRSYXRpbyAhPT0gdGhpcy5zZWxlY3RlZEZvcmspIHtcbiAgICAgICAgICB0aGlzLmFwcGx5Rm9ya1RvQm9keShjbG9zZXN0Qm9keSwgdGhpcy5zZWxlY3RlZEZvcmspO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Qm9keVBvc2l0aW9uKGNsb3Nlc3RCb2R5KTtcbiAgICAgICAgICBjb25zdCBkZWYgPSBUVU5JTkdfRk9SS1NbdGhpcy5zZWxlY3RlZEZvcmtdO1xuICAgICAgICAgIGNsb3Nlc3RCb2R5LnB1bHNlR2xvdyA9IDE7XG4gICAgICAgICAgdGhpcy5zeW50aC5wbGF5SGFybW9ueUNoaW1lKHRoaXMuc2VsZWN0ZWRGb3JrLCAncGVyZmVjdCcpO1xuICAgICAgICAgIHRoaXMuc3Bhd25SaXBwbGUocG9zLngsIHBvcy55LCBkZWYuY29sb3IsIDcyKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnB1c2hIdWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBJbiBUdXRvcmlhbCBzdGVwIDEsIHRhcHBpbmcgUGx1dG8gd2l0aCAzOjIgc2VsZWN0ZWQgdHVuZXMgUGx1dG8gaW1tZWRpYXRlbHlcbiAgICAgIGlmIChcbiAgICAgICAgIWNsb3Nlc3RCb2R5LmxvY2tlZCAmJlxuICAgICAgICBjbG9zZXN0Qm9keS5hc3NpZ25lZFJhdGlvICE9PSBjbG9zZXN0Qm9keS50YXJnZXRSYXRpbyAmJlxuICAgICAgICB0aGlzLnNlbGVjdGVkRm9yayA9PT0gY2xvc2VzdEJvZHkudGFyZ2V0UmF0aW9cbiAgICAgICkge1xuICAgICAgICB0aGlzLmFwcGx5Rm9ya1RvQm9keShjbG9zZXN0Qm9keSwgdGhpcy5zZWxlY3RlZEZvcmspO1xuICAgICAgICB0aGlzLnB1c2hIdWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UgdHJlYXQgdGhlIHRhcCBhcyBhIHJoeXRobSBiZWF0IHRhcCBvbiB0aGF0IGJvZHkhXG4gICAgICB0aGlzLnRyaWdnZXJCZWF0VGFwKGNsb3Nlc3RCb2R5LmlkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBUYXBwaW5nIG9wZW4gc3BhY2Ugb3IgcGVuZHVsdW0gYWxzbyBjb3VudHMgYXMgYSBiZWF0IHRhcCBvbiB0aGUgYWN0aXZlIGJvZHlcbiAgICB0aGlzLnRyaWdnZXJCZWF0VGFwKCk7XG4gIH1cblxuICAvKipcbiAgICogRXZhbHVhdGVzIHJoeXRobSB0aW1pbmcgYWdhaW5zdCB0aGUgc3dpbmdpbmcgY29zbWljIHBlbmR1bHVtJ3MgY2VudGVyIGNyb3NzaW5nXG4gICAqIChiZWF0UGhhc2UgbmVhciAwLjAgb3IgMS4wKS5cbiAgICovXG4gIHRyaWdnZXJCZWF0VGFwKGV4cGxpY2l0Qm9keUlkPzogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLnN0YWdlRmluaXNoZWQpIHJldHVybiAnaWdub3JlZCc7XG4gICAgdGhpcy5zeW50aC51bmxvY2soKTtcblxuICAgIC8vIERpc3RhbmNlIHRvIG5lYXJlc3QgYmVhdCBhcGV4ICgwLjAgPSBleGFjdCBjZW50ZXIgY3Jvc3NpbmcpXG4gICAgY29uc3QgZGlzdFRvQmVhdCA9IE1hdGgubWluKHRoaXMuYmVhdFBoYXNlLCAxIC0gdGhpcy5iZWF0UGhhc2UpO1xuXG4gICAgLy8gQ2hvb3NlIHRhcmdldCBib2R5XG4gICAgbGV0IGJvZHkgPVxuICAgICAgdGhpcy5ib2RpZXMuZmluZCgoYikgPT4gYi5pZCA9PT0gZXhwbGljaXRCb2R5SWQgJiYgIWIuZWplY3RlZCkgPz9cbiAgICAgIHRoaXMuYm9kaWVzLmZpbmQoKGIpID0+IGIuaWQgPT09IHRoaXMuc2VsZWN0ZWRCb2R5SWQgJiYgIWIuZWplY3RlZCkgPz9cbiAgICAgIHRoaXMuYm9kaWVzLmZpbmQoKGIpID0+ICFiLmxvY2tlZCAmJiAhYi5lamVjdGVkKSA/P1xuICAgICAgdGhpcy5ib2RpZXNbMF07XG5cbiAgICBpZiAoIWJvZHkpIHJldHVybiAnbm9uZSc7XG5cbiAgICAvLyBJbiBDaGFsbGVuZ2UvVHV0b3JpYWwsIGlmIHRoZSBib2R5IGlzbid0IHR1bmVkIHRvIGl0cyB0YXJnZXQgcmF0aW8geWV0LCBhdXRvLXR1bmUgaWYgc2VsZWN0ZWQgZm9yayBtYXRjaGVzXG4gICAgaWYgKFxuICAgICAgdGhpcy5tb2RlICE9PSAnc2FuZGJveCcgJiZcbiAgICAgICFib2R5LmxvY2tlZCAmJlxuICAgICAgYm9keS5hc3NpZ25lZFJhdGlvICE9PSBib2R5LnRhcmdldFJhdGlvICYmXG4gICAgICB0aGlzLnNlbGVjdGVkRm9yayA9PT0gYm9keS50YXJnZXRSYXRpb1xuICAgICkge1xuICAgICAgdGhpcy5hcHBseUZvcmtUb0JvZHkoYm9keSwgdGhpcy5zZWxlY3RlZEZvcmspO1xuICAgIH1cblxuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Qm9keVBvc2l0aW9uKGJvZHkpO1xuICAgIGNvbnN0IHJhdGlvRm9yU291bmQ6IFJhdGlvSWQgPVxuICAgICAgYm9keS5hc3NpZ25lZFJhdGlvID09PSAnY2hhb3RpYycgPyAnMToxJyA6IGJvZHkuYXNzaWduZWRSYXRpbztcblxuICAgIC8vIEdlbmVyb3VzLCBraWQtZnJpZW5kbHkgcmh5dGhtIHdpbmRvd3M6XG4gICAgLy8gUGVyZmVjdCA8PSAwLjE2IG9mIGJlYXQsIEdvb2QgPD0gMC4zMCBvZiBiZWF0LCBlbHNlIE1pc3NcbiAgICBpZiAoZGlzdFRvQmVhdCA8PSAwLjE2KSB7XG4gICAgICByZXR1cm4gdGhpcy5yZXNvbHZlQmVhdEhpdChib2R5LCBwb3MsIHJhdGlvRm9yU291bmQsICdwZXJmZWN0Jyk7XG4gICAgfSBlbHNlIGlmIChkaXN0VG9CZWF0IDw9IDAuMzEpIHtcbiAgICAgIHJldHVybiB0aGlzLnJlc29sdmVCZWF0SGl0KGJvZHksIHBvcywgcmF0aW9Gb3JTb3VuZCwgJ2dvb2QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTWlzc2VkIGJlYXQgLT4gcmVkIHN0YXRpYyByaXBwbGUgb24gd2F2ZSByaW5nICYgYnJpZ2h0bmVzcyBkcm9wIVxuICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICB0aGlzLnN0YXRpY1JlZEludGVuc2l0eSA9IDEuMDtcbiAgICAgIHRoaXMud2F2ZUJyaWdodG5lc3MgPSBNYXRoLm1heCgwLjIyLCB0aGlzLndhdmVCcmlnaHRuZXNzIC0gMC4zMik7XG4gICAgICBib2R5LmVycm9yRmxhc2ggPSAxLjA7XG5cbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICdjaGFsbGVuZ2UnKSB7XG4gICAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHkgLSA4KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAndHV0b3JpYWwnKSB7XG4gICAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMzUsIHRoaXMuc3RhYmlsaXR5IC0gNCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3ludGgucGxheURpc2NvcmRhbnRDbGFzaCgnbWlzcycpO1xuICAgICAgdGhpcy5zcGF3blJpcHBsZShwb3MueCwgcG9zLnksIDB4ZmI3MTg1LCA2Mik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHBvcy54LCBwb3MueSAtIDI2LCAnT2ZmIEJlYXQhJywgJyNmYjcxODUnKTtcbiAgICAgIHRoaXMucHVzaEh1ZCgpO1xuICAgICAgdGhpcy5zeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gICAgICByZXR1cm4gJ21pc3MnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUJlYXRIaXQoXG4gICAgYm9keTogT3JiaXRhbEJvZHlTdGF0ZSxcbiAgICBwb3M6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgICByYXRpb0ZvclNvdW5kOiBSYXRpb0lkLFxuICAgIHF1YWxpdHk6ICdwZXJmZWN0JyB8ICdnb29kJ1xuICApOiBzdHJpbmcge1xuICAgIGNvbnN0IGlzVHVuZWRDb3JyZWN0bHkgPVxuICAgICAgdGhpcy5tb2RlID09PSAnc2FuZGJveCcgfHwgYm9keS5hc3NpZ25lZFJhdGlvID09PSBib2R5LnRhcmdldFJhdGlvO1xuXG4gICAgaWYgKCFpc1R1bmVkQ29ycmVjdGx5KSB7XG4gICAgICAvLyBUYXBwZWQgb24gYmVhdCwgYnV0IHdyb25nIHR1bmluZyBmb3JrIGlzIG9uIHRoaXMgcGxhbmV0IVxuICAgICAgdGhpcy5zdGF0aWNSZWRJbnRlbnNpdHkgPSAwLjc7XG4gICAgICBib2R5LmVycm9yRmxhc2ggPSAwLjk7XG4gICAgICB0aGlzLnN5bnRoLnBsYXlEaXNjb3JkYW50Q2xhc2goJ21pc3MnKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHBvcy54LFxuICAgICAgICBwb3MueSAtIDI4LFxuICAgICAgICBgUGljayAke2JvZHkudGFyZ2V0UmF0aW99IEZvcmsgRmlyc3QhYCxcbiAgICAgICAgJyNmYmJmMjQnXG4gICAgICApO1xuICAgICAgcmV0dXJuICd3cm9uZ19yYXRpbyc7XG4gICAgfVxuXG4gICAgdGhpcy5jb21ibyArPSAxO1xuICAgIGNvbnN0IGlzUGVyZmVjdCA9IHF1YWxpdHkgPT09ICdwZXJmZWN0JztcbiAgICBjb25zdCBwdHMgPSAoaXNQZXJmZWN0ID8gMTIwIDogNzUpICsgTWF0aC5taW4oMTAwLCB0aGlzLmNvbWJvICogMTUpO1xuICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YWJpbGl0eSArIChpc1BlcmZlY3QgPyA3LjUgOiA0LjUpKTtcbiAgICB0aGlzLndhdmVCcmlnaHRuZXNzID0gTWF0aC5taW4oMS4wLCB0aGlzLndhdmVCcmlnaHRuZXNzICsgMC4xOCk7XG4gICAgdGhpcy5zdGF0aWNSZWRJbnRlbnNpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRpY1JlZEludGVuc2l0eSAtIDAuNCk7XG4gICAgYm9keS5wdWxzZUdsb3cgPSAxLjA7XG4gICAgYm9keS5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIGJvZHkuc3RhYmlsaXR5ICsgMTgpO1xuXG4gICAgdGhpcy5zeW50aC5wbGF5SGFybW9ueUNoaW1lKHJhdGlvRm9yU291bmQsIHF1YWxpdHkpO1xuICAgIHRoaXMuc3Bhd25SaXBwbGUocG9zLngsIHBvcy55LCBpc1BlcmZlY3QgPyAweGYwYzk3NSA6IDB4NjdlOGY5LCBpc1BlcmZlY3QgPyA4NiA6IDY0KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgcG9zLngsXG4gICAgICBwb3MueSAtIDI4LFxuICAgICAgaXNQZXJmZWN0ID8gYFBFUkZFQ1QhICske3B0c31gIDogYEdPT0QhICske3B0c31gLFxuICAgICAgaXNQZXJmZWN0ID8gJyNmMGM5NzUnIDogJyM2N2U4ZjknXG4gICAgKTtcblxuICAgIC8vIFR1dG9yaWFsIHByb2dyZXNzaW9uXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3R1dG9yaWFsJykge1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAwICYmIGJvZHkuaWQgPT09ICduZXB0dW5lJykge1xuICAgICAgICB0aGlzLnR1dG9yaWFsUHJvZ3Jlc3MgKz0gMTtcbiAgICAgICAgaWYgKHRoaXMudHV0b3JpYWxQcm9ncmVzcyA+PSB0aGlzLnR1dG9yaWFsR29hbCkge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsUHJvZ3Jlc3MgPSAwO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRCb2R5SWQgPSAncGx1dG8nO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRGb3JrID0gJzM6Mic7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIgJiYgYm9keS5pZCA9PT0gJ3BsdXRvJykge1xuICAgICAgICB0aGlzLnR1dG9yaWFsUHJvZ3Jlc3MgKz0gMTtcbiAgICAgICAgYm9keS5sb2NrSGl0cyA9IHRoaXMudHV0b3JpYWxQcm9ncmVzcztcbiAgICAgICAgaWYgKHRoaXMudHV0b3JpYWxQcm9ncmVzcyA+PSB0aGlzLnR1dG9yaWFsR29hbCkge1xuICAgICAgICAgIGJvZHkubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ2NoYWxsZW5nZScpIHtcbiAgICAgIGlmICghYm9keS5sb2NrZWQpIHtcbiAgICAgICAgYm9keS5sb2NrSGl0cyArPSAxO1xuICAgICAgICBpZiAoYm9keS5sb2NrSGl0cyA+PSBib2R5LnJlcXVpcmVkSGl0cykge1xuICAgICAgICAgIGJvZHkubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHBvcy54LCBwb3MueSAtIDQ2LCBgJHtib2R5Lm5hbWV9IExPQ0tFRCFgLCAnIzZlZTdiNycpO1xuICAgICAgICAgIC8vIEF1dG8tc2VsZWN0IG5leHQgdW5sb2NrZWQgYm9keSBmb3Igc21vb3RoIGZsb3dcbiAgICAgICAgICBjb25zdCBuZXh0Qm9keSA9IHRoaXMuYm9kaWVzLmZpbmQoKGIpID0+ICFiLmxvY2tlZCAmJiAhYi5lamVjdGVkKTtcbiAgICAgICAgICBpZiAobmV4dEJvZHkpIHtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRCb2R5SWQgPSBuZXh0Qm9keS5pZDtcbiAgICAgICAgICAgIGlmICh0aGlzLnNhdmVEYXRhLnVubG9ja2VkRm9ya3MuaW5jbHVkZXMobmV4dEJvZHkudGFyZ2V0UmF0aW8pKSB7XG4gICAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRGb3JrID0gbmV4dEJvZHkudGFyZ2V0UmF0aW87XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmNoZWNrQ2hhbGxlbmdlV2luKCk7XG4gICAgfVxuXG4gICAgdGhpcy5wdXNoSHVkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gICAgcmV0dXJuIHF1YWxpdHk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUZpbmlzaGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB2b2lkIHBlcnNpc3RTYXZlKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMuc3ludGgucGxheVZpY3RvcnlGYW5mYXJlKCk7XG5cbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5vdmVybGF5LnNob3dTdGFnZUNsZWFyTW9kYWwoe1xuICAgICAgdGl0bGU6ICdOZXB0dW5lICYgUGx1dG8gTG9ja2VkICgzOjIpIScsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHVubG9ja2VkRm9yazogbnVsbCxcbiAgICAgIGhhc05leHRTdGFnZTogdHJ1ZSxcbiAgICAgIG9uTmV4dDogKCkgPT4gdGhpcy5zdGFydE1vZGUoJ2NoYWxsZW5nZScsIDApLFxuICAgICAgb25TYW5kYm94OiAoKSA9PiB0aGlzLnN0YXJ0TW9kZSgnc2FuZGJveCcsIDApLFxuICAgICAgb25NZW51OiAoKSA9PiB0aGlzLnJldHVyblRvVGl0bGUoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tDaGFsbGVuZ2VXaW4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhZ2VGaW5pc2hlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGFsbExvY2tlZCA9IHRoaXMuYm9kaWVzLmV2ZXJ5KChiKSA9PiBiLmxvY2tlZCAmJiAhYi5lamVjdGVkKTtcbiAgICBpZiAoIWFsbExvY2tlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zdGFnZUZpbmlzaGVkID0gdHJ1ZTtcbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDE1KTtcbiAgICB0aGlzLnNjb3JlICs9IHRpbWVCb251cztcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hlc3RTdGFnZUNsZWFyZWQgPSBNYXRoLm1heChcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdFN0YWdlQ2xlYXJlZCxcbiAgICAgIHRoaXMuc3RhZ2VJbmRleFxuICAgICk7XG5cbiAgICBsZXQgbmV3bHlVbmxvY2tlZDogUmF0aW9JZCB8IG51bGwgPSBudWxsO1xuICAgIGlmIChcbiAgICAgIHRoaXMuY3VycmVudFN0YWdlLnVubG9ja0ZvcmtJZCAmJlxuICAgICAgIXRoaXMuc2F2ZURhdGEudW5sb2NrZWRGb3Jrcy5pbmNsdWRlcyh0aGlzLmN1cnJlbnRTdGFnZS51bmxvY2tGb3JrSWQpXG4gICAgKSB7XG4gICAgICBuZXdseVVubG9ja2VkID0gdGhpcy5jdXJyZW50U3RhZ2UudW5sb2NrRm9ya0lkO1xuICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZEZvcmtzLnB1c2gobmV3bHlVbmxvY2tlZCk7XG4gICAgfVxuXG4gICAgdm9pZCBwZXJzaXN0U2F2ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLnN5bnRoLnBsYXlWaWN0b3J5RmFuZmFyZSgpO1xuXG4gICAgY29uc3QgaGFzTmV4dCA9IHRoaXMuc3RhZ2VJbmRleCArIDEgPCBDSEFMTEVOR0VfU1RBR0VTLmxlbmd0aDtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5vdmVybGF5LnNob3dTdGFnZUNsZWFyTW9kYWwoe1xuICAgICAgdGl0bGU6IGAke3RoaXMuY3VycmVudFN0YWdlLnRpdGxlfSBIYXJtb25pemVkIWAsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHVubG9ja2VkRm9yazogbmV3bHlVbmxvY2tlZCxcbiAgICAgIGhhc05leHRTdGFnZTogaGFzTmV4dCxcbiAgICAgIG9uTmV4dDogKCkgPT4gdGhpcy5zdGFydE1vZGUoJ2NoYWxsZW5nZScsIHRoaXMuc3RhZ2VJbmRleCArIDEpLFxuICAgICAgb25TYW5kYm94OiAoKSA9PiB0aGlzLnN0YXJ0TW9kZSgnc2FuZGJveCcsIDApLFxuICAgICAgb25NZW51OiAoKSA9PiB0aGlzLnJldHVyblRvVGl0bGUoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckVqZWN0aW9uR2FtZU92ZXIocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFnZUZpbmlzaGVkKSByZXR1cm47XG4gICAgdGhpcy5zdGFnZUZpbmlzaGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zdGF0aWNSZWRJbnRlbnNpdHkgPSAxLjA7XG4gICAgdGhpcy53YXZlQnJpZ2h0bmVzcyA9IDAuMjtcbiAgICB0aGlzLnN5bnRoLnBsYXlEaXNjb3JkYW50Q2xhc2goJ2VqZWN0Jyk7XG4gICAgdGhpcy5zeW50aC51cGRhdGVIYXJtb25pY1BhZChbXSwgMCwgZmFsc2UpO1xuXG4gICAgLy8gRWplY3QgYW55IHVubG9ja2VkIGJvZHkgZHJhbWF0aWNhbGx5XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5ib2RpZXMuZmluZCgoYikgPT4gIWIubG9ja2VkKSA/PyB0aGlzLmJvZGllc1t0aGlzLmJvZGllcy5sZW5ndGggLSAxXTtcbiAgICBpZiAodGFyZ2V0ICYmICF0YXJnZXQuZWplY3RlZCkge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRCb2R5UG9zaXRpb24odGFyZ2V0KTtcbiAgICAgIHRhcmdldC5lamVjdGVkID0gdHJ1ZTtcbiAgICAgIHRhcmdldC5lamVjdFggPSBwb3MueDtcbiAgICAgIHRhcmdldC5lamVjdFkgPSBwb3MueTtcbiAgICAgIGNvbnN0IGR4ID0gcG9zLnggLSB0aGlzLmN4O1xuICAgICAgY29uc3QgZHkgPSBwb3MueSAtIHRoaXMuY3k7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLm1heCgxLCBNYXRoLmh5cG90KGR4LCBkeSkpO1xuICAgICAgdGFyZ2V0LmVqZWN0VnggPSAoZHggLyBsZW4pICogMjQwIC0gKGR5IC8gbGVuKSAqIDE0MDtcbiAgICAgIHRhcmdldC5lamVjdFZ5ID0gKGR5IC8gbGVuKSAqIDI0MCArIChkeCAvIGxlbikgKiAxNDA7XG4gICAgfVxuXG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMub3ZlcmxheS5zaG93R2FtZU92ZXJNb2RhbCh7XG4gICAgICByZWFzb24sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIG9uUmV0cnk6ICgpID0+IHRoaXMuc3RhcnRNb2RlKHRoaXMubW9kZSwgdGhpcy5zdGFnZUluZGV4KSxcbiAgICAgIG9uTWVudTogKCkgPT4gdGhpcy5yZXR1cm5Ub1RpdGxlKCksXG4gICAgfSk7XG4gICAgdGhpcy5wdXNoSHVkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tIFNhbmRib3ggQ29udHJvbHMgLS0tLS0tLS0tLS0tLS0tLVxuICBwcml2YXRlIHNhbmRib3hBZGRCb2R5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJvZGllcy5sZW5ndGggPj0gNSkgcmV0dXJuO1xuICAgIHRoaXMuc3ludGgudW5sb2NrKCk7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5ib2RpZXMubGVuZ3RoO1xuICAgIGNvbnN0IHJhdGlvQ2hvaWNlczogUmF0aW9JZFtdID0gWyczOjInLCAnMjoxJywgJzQ6MycsICc1OjQnLCAnODo1J107XG4gICAgY29uc3QgcmF0aW8gPSByYXRpb0Nob2ljZXNbaWR4ICUgcmF0aW9DaG9pY2VzLmxlbmd0aF07XG4gICAgY29uc3QgZm9ya0RlZiA9IFRVTklOR19GT1JLU1tyYXRpb107XG4gICAgY29uc3QgYmFzZU9tZWdhID0gdGhpcy5nZXRCYXNlQW5ndWxhclNwZWVkKCk7XG5cbiAgICBjb25zdCBpZCA9IGBzYl8ke0RhdGUubm93KCl9XyR7aWR4fWA7XG4gICAgY29uc3Qgc3ByaXRlS2V5ID0gU0FOREJPWF9TUFJJVEVTW2lkeCAlIFNBTkRCT1hfU1BSSVRFUy5sZW5ndGhdO1xuICAgIGNvbnN0IG5ld0JvZHk6IE9yYml0YWxCb2R5U3RhdGUgPSB7XG4gICAgICBpZCxcbiAgICAgIG5hbWU6IGBXb3JsZCAke2lkeCArIDF9YCxcbiAgICAgIHNwcml0ZUtleSxcbiAgICAgIG9yYml0UmFkaXVzRmFjdG9yOiAwLjM0ICsgaWR4ICogMC4xNDUsXG4gICAgICBlY2NlbnRyaWNpdHk6IGlkeCA9PT0gMSA/IDAuMjQgOiAwLFxuICAgICAgZWxsaXBzZVJvdGF0aW9uOiBpZHggKiAwLjUsXG4gICAgICBzaXplRmFjdG9yOiAwLjc4LFxuICAgICAgYWNjZW50Q29sb3I6IGZvcmtEZWYuY29sb3IsXG4gICAgICB0YXJnZXRSYXRpbzogcmF0aW8sXG4gICAgICBhc3NpZ25lZFJhdGlvOiB0aGlzLnNhbmRib3hDaGFvcyA/ICdjaGFvdGljJyA6IHJhdGlvLFxuICAgICAgYW5ndWxhclNwZWVkOiBiYXNlT21lZ2EgKiAodGhpcy5zYW5kYm94Q2hhb3MgPyAwLjgxIDogZm9ya0RlZi5zcGVlZE11bHRpcGxpZXIpLFxuICAgICAgYW5nbGU6IGlkeCAqIDEuMSxcbiAgICAgIHByZXZBbmdsZTogaWR4ICogMS4xLFxuICAgICAgc3RhYmlsaXR5OiA5NSxcbiAgICAgIGxvY2tIaXRzOiAxLFxuICAgICAgcmVxdWlyZWRIaXRzOiAxLFxuICAgICAgbG9ja2VkOiAhdGhpcy5zYW5kYm94Q2hhb3MsXG4gICAgICBlamVjdGVkOiBmYWxzZSxcbiAgICAgIGVqZWN0WDogMCxcbiAgICAgIGVqZWN0WTogMCxcbiAgICAgIGVqZWN0Vng6IDAsXG4gICAgICBlamVjdFZ5OiAwLFxuICAgICAgcHVsc2VHbG93OiAxLFxuICAgICAgZXJyb3JGbGFzaDogMCxcbiAgICAgIHdvYmJsZVBoYXNlOiAwLFxuICAgIH07XG5cbiAgICB0aGlzLmJvZGllcy5wdXNoKG5ld0JvZHkpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMuY3gsIHRoaXMuY3ksIHNwcml0ZUtleSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuYm9keVNwcml0ZXMuc2V0KGlkLCBzcHJpdGUpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMuY3gsIHRoaXMuY3ksICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNywxMSwyNCwwLjcyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDExKTtcbiAgICB0aGlzLmJvZHlMYWJlbHMuc2V0KGlkLCBsYWJlbCk7XG4gICAgdGhpcy5zZWxlY3RlZEJvZHlJZCA9IGlkO1xuICAgIHRoaXMuc3ludGgucGxheUNob3JkUHJldmlldyhyYXRpbyk7XG4gICAgdGhpcy5wdXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNhbmRib3hSZW1vdmVCb2R5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJvZGllcy5sZW5ndGggPD0gMSkgcmV0dXJuO1xuICAgIGNvbnN0IHJlbW92ZWQgPSB0aGlzLmJvZGllcy5wb3AoKTtcbiAgICBpZiAoIXJlbW92ZWQpIHJldHVybjtcbiAgICB0aGlzLmJvZHlTcHJpdGVzLmdldChyZW1vdmVkLmlkKT8uZGVzdHJveSgpO1xuICAgIHRoaXMuYm9keUxhYmVscy5nZXQocmVtb3ZlZC5pZCk/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmJvZHlTcHJpdGVzLmRlbGV0ZShyZW1vdmVkLmlkKTtcbiAgICB0aGlzLmJvZHlMYWJlbHMuZGVsZXRlKHJlbW92ZWQuaWQpO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkQm9keUlkID09PSByZW1vdmVkLmlkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQm9keUlkID0gdGhpcy5ib2RpZXNbdGhpcy5ib2RpZXMubGVuZ3RoIC0gMV0/LmlkID8/IG51bGw7XG4gICAgfVxuICAgIHRoaXMucHVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVNhbmRib3hDaGFvcygpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlT21lZ2EgPSB0aGlzLmdldEJhc2VBbmd1bGFyU3BlZWQoKTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMuYm9kaWVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5ib2RpZXNbaV07XG4gICAgICBpZiAodGhpcy5zYW5kYm94Q2hhb3MpIHtcbiAgICAgICAgYi5hc3NpZ25lZFJhdGlvID0gJ2NoYW90aWMnO1xuICAgICAgICBiLmFuZ3VsYXJTcGVlZCA9IGJhc2VPbWVnYSAqICgwLjcxICsgaSAqIDAuMTcpO1xuICAgICAgICBiLmxvY2tlZCA9IGZhbHNlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYi5hc3NpZ25lZFJhdGlvID0gYi50YXJnZXRSYXRpbztcbiAgICAgICAgYi5hbmd1bGFyU3BlZWQgPSBiYXNlT21lZ2EgKiBUVU5JTkdfRk9SS1NbYi50YXJnZXRSYXRpb10uc3BlZWRNdWx0aXBsaWVyO1xuICAgICAgICBiLmxvY2tlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnNhbmRib3hDaGFvcykge1xuICAgICAgdGhpcy5zdGF0aWNSZWRJbnRlbnNpdHkgPSAwLjg1O1xuICAgICAgdGhpcy5zdGFiaWxpdHkgPSAzMjtcbiAgICAgIHRoaXMuc3ludGgucGxheURpc2NvcmRhbnRDbGFzaCgnbWlzcycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRpY1JlZEludGVuc2l0eSA9IDA7XG4gICAgICB0aGlzLnN0YWJpbGl0eSA9IDk1O1xuICAgICAgdGhpcy5zeW50aC5wbGF5SGFybW9ueUNoaW1lKCczOjInLCAncGVyZmVjdCcpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0gTWFpbiBMb29wIC0tLS0tLS0tLS0tLS0tLS1cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGFNcyAvIDEwMDApO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyU2NlbmUoKTtcblxuICAgIHRoaXMuaHVkVGhyb3R0bGUgKz0gZHQ7XG4gICAgaWYgKHRoaXMuaHVkVGhyb3R0bGUgPj0gMC4xKSB7XG4gICAgICB0aGlzLmh1ZFRocm90dGxlID0gMDtcbiAgICAgIHRoaXMucHVzaEh1ZCgpO1xuICAgICAgdGhpcy5zeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGxldCBwcmVzc2VkID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKSB7XG4gICAgICAgIHByZXNzZWQgPSB0cnVlO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHByZXNzZWQgJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zKSB7XG4gICAgICB0aGlzLnN5bnRoLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMub3ZlcmxheS5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgIHRoaXMub3ZlcmxheS5jbG9zZU1vZGFsKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckJlYXRUYXAoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBwcmVzc2VkO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gQWR2YW5jZSBiZWF0IHBlbmR1bHVtIGNsb2NrXG4gICAgY29uc3QgYmVhdHNQZXJTZWMgPSB0aGlzLmJwbSAvIDYwO1xuICAgIGNvbnN0IHByZXZQaGFzZSA9IHRoaXMuYmVhdFBoYXNlO1xuICAgIHRoaXMuYmVhdFBoYXNlID0gKHRoaXMuYmVhdFBoYXNlICsgZHQgKiBiZWF0c1BlclNlYykgJSAxO1xuXG4gICAgLy8gRGV0ZWN0IGV4YWN0IGJlYXQgY3Jvc3NpbmcgKHBoYXNlIHdyYXBzIDEgLT4gMClcbiAgICBpZiAodGhpcy5iZWF0UGhhc2UgPCBwcmV2UGhhc2UpIHtcbiAgICAgIHRoaXMuYmVhdEluZGV4ICs9IDE7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnN5bnRoLnBsYXlQZW5kdWx1bVRpY2sodGhpcy5iZWF0SW5kZXggJSA0ID09PSAwKTtcbiAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnICYmIHRoaXMuc2FuZGJveEF1dG9QbGF5KSB7XG4gICAgICAgICAgaWYgKHRoaXMuc2FuZGJveENoYW9zKSB7XG4gICAgICAgICAgICB0aGlzLnN0YXRpY1JlZEludGVuc2l0eSA9IDAuNjU7XG4gICAgICAgICAgICB0aGlzLnN5bnRoLnBsYXlEaXNjb3JkYW50Q2xhc2goJ21pc3MnKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY29uc3QgYiA9IHRoaXMuYm9kaWVzW3RoaXMuYmVhdEluZGV4ICUgdGhpcy5ib2RpZXMubGVuZ3RoXTtcbiAgICAgICAgICAgIGlmIChiICYmIGIuYXNzaWduZWRSYXRpbyAhPT0gJ2NoYW90aWMnKSB7XG4gICAgICAgICAgICAgIGIucHVsc2VHbG93ID0gMC45O1xuICAgICAgICAgICAgICB0aGlzLnN5bnRoLnBsYXlIYXJtb255Q2hpbWUoYi5hc3NpZ25lZFJhdGlvLCAnY29uanVuY3Rpb24nKTtcbiAgICAgICAgICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRCb2R5UG9zaXRpb24oYik7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25SaXBwbGUocG9zLngsIHBvcy55LCBUVU5JTkdfRk9SS1NbYi5hc3NpZ25lZFJhdGlvXS5jb2xvciwgNTQpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERlY2F5IHZpc3VhbCBlZmZlY3RzXG4gICAgdGhpcy5zdGF0aWNSZWRJbnRlbnNpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRpY1JlZEludGVuc2l0eSAtIGR0ICogMS40NSk7XG4gICAgY29uc3QgdGFyZ2V0QnJpZ2h0ID0gdGhpcy5zYW5kYm94Q2hhb3NcbiAgICAgID8gMC4zNVxuICAgICAgOiAwLjM1ICsgKHRoaXMuc3RhYmlsaXR5IC8gMTAwKSAqIDAuNjU7XG4gICAgdGhpcy53YXZlQnJpZ2h0bmVzcyArPSAodGFyZ2V0QnJpZ2h0IC0gdGhpcy53YXZlQnJpZ2h0bmVzcykgKiBNYXRoLm1pbigxLCBkdCAqIDQpO1xuXG4gICAgLy8gQWR2YW5jZSBjZWxlc3RpYWwgYm9kaWVzXG4gICAgbGV0IGNoYW90aWNDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5lamVjdGVkKSB7XG4gICAgICAgIGIuZWplY3RYICs9IGIuZWplY3RWeCAqIGR0O1xuICAgICAgICBiLmVqZWN0WSArPSBiLmVqZWN0VnkgKiBkdDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBiLnByZXZBbmdsZSA9IGIuYW5nbGU7XG4gICAgICBiLmFuZ2xlID0gKGIuYW5nbGUgKyBiLmFuZ3VsYXJTcGVlZCAqIGR0KSAlIChNYXRoLlBJICogMik7XG4gICAgICBiLndvYmJsZVBoYXNlICs9IGR0O1xuICAgICAgYi5wdWxzZUdsb3cgPSBNYXRoLm1heCgwLCBiLnB1bHNlR2xvdyAtIGR0ICogMi4yKTtcbiAgICAgIGIuZXJyb3JGbGFzaCA9IE1hdGgubWF4KDAsIGIuZXJyb3JGbGFzaCAtIGR0ICogMi42KTtcbiAgICAgIGlmIChiLmFzc2lnbmVkUmF0aW8gPT09ICdjaGFvdGljJykgY2hhb3RpY0NvdW50ICs9IDE7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgcGxhbmV0YXJ5IGNvbmp1bmN0aW9ucyAod2hlbiB0d28gbG9ja2VkIGJvZGllcyBjcm9zcyB0aGUgc2FtZSByYWRpYWwgYW5nbGUpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJvZGllcy5sZW5ndGg7IGkrKykge1xuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgdGhpcy5ib2RpZXMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMuYm9kaWVzW2ldO1xuICAgICAgICBjb25zdCBiID0gdGhpcy5ib2RpZXNbal07XG4gICAgICAgIGlmIChhLmVqZWN0ZWQgfHwgYi5lamVjdGVkIHx8IGEuYXNzaWduZWRSYXRpbyA9PT0gJ2NoYW90aWMnIHx8IGIuYXNzaWduZWRSYXRpbyA9PT0gJ2NoYW90aWMnKSB7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKFBoYXNlci5NYXRoLkFuZ2xlLldyYXAoYS5hbmdsZSAtIGIuYW5nbGUpKTtcbiAgICAgICAgaWYgKGRpZmYgPCAwLjA2ICYmIE1hdGguYWJzKFBoYXNlci5NYXRoLkFuZ2xlLldyYXAoYS5wcmV2QW5nbGUgLSBiLnByZXZBbmdsZSkpID49IDAuMDYpIHtcbiAgICAgICAgICBjb25zdCBwMSA9IHRoaXMuZ2V0Qm9keVBvc2l0aW9uKGEpO1xuICAgICAgICAgIGNvbnN0IHAyID0gdGhpcy5nZXRCb2R5UG9zaXRpb24oYik7XG4gICAgICAgICAgdGhpcy5jb25qdW5jdGlvbkZsYXNoZXMucHVzaCh7XG4gICAgICAgICAgICB4MTogcDEueCxcbiAgICAgICAgICAgIHkxOiBwMS55LFxuICAgICAgICAgICAgeDI6IHAyLngsXG4gICAgICAgICAgICB5MjogcDIueSxcbiAgICAgICAgICAgIGNvbG9yOiAweGYwYzk3NSxcbiAgICAgICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgICB0aGlzLnN5bnRoLnBsYXlIYXJtb255Q2hpbWUoYi5hc3NpZ25lZFJhdGlvLCAnY29uanVuY3Rpb24nKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFsbGVuZ2UgbW9kZSBzdGFiaWxpdHkgZHJhaW4gJiBjb3VudGRvd24gKHBhdXNlZCB3aGlsZSByZWFkaW5nIGV4cGxhbmF0aW9uIG1vZGFscylcbiAgICBpZiAoXG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICB0aGlzLm1vZGUgPT09ICdjaGFsbGVuZ2UnICYmXG4gICAgICAhdGhpcy5zdGFnZUZpbmlzaGVkICYmXG4gICAgICAhdGhpcy5wYXVzZWQgJiZcbiAgICAgICF0aGlzLm92ZXJsYXkuaXNNb2RhbE9wZW4oKVxuICAgICkge1xuICAgICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHQpO1xuICAgICAgLy8gQ2hhb3RpYyAodW50dW5lZCkgd29ybGRzIGRyYWluIHN0YWJpbGl0eSBub3RpY2VhYmx5OyB0dW5lZCB1bmxvY2tlZCB3b3JsZHMgZHJhaW4gdmVyeSBnZW50bHlcbiAgICAgIGNvbnN0IGRyYWluUmF0ZSA9IGNoYW90aWNDb3VudCAqIDEuNjUgKyAodGhpcy5ib2RpZXMuc29tZSgoYikgPT4gIWIubG9ja2VkKSA/IDAuNyA6IDApO1xuICAgICAgdGhpcy5zdGFiaWxpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0YWJpbGl0eSAtIGRyYWluUmF0ZSAqIGR0KTtcbiAgICAgIGlmIChjaGFvdGljQ291bnQgPiAwKSB7XG4gICAgICAgIHRoaXMuc3RhdGljUmVkSW50ZW5zaXR5ID0gTWF0aC5tYXgodGhpcy5zdGF0aWNSZWRJbnRlbnNpdHksIDAuMjIpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdGFiaWxpdHkgPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJFamVjdGlvbkdhbWVPdmVyKFxuICAgICAgICAgICdTdGFiaWxpdHkgY29sbGFwc2VkIGZyb20gY2hhb3RpYyBncmF2aXRhdGlvbmFsIHR1Z3MsIGVqZWN0aW5nIGFuIHVuc3RhYmxlIHdvcmxkISdcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyRWplY3Rpb25HYW1lT3ZlcihcbiAgICAgICAgICAnVGltZSByYW4gb3V0IGJlZm9yZSBldmVyeSBvcmJpdGFsIHJlc29uYW5jZSBjb3VsZCBiZSBsb2NrZWQhJ1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzdXN0YWluZWQgb3JjaGVzdHJhbCBoYXJtb25pYyBwYWRcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYWN0aXZlUmF0aW9zOiBSYXRpb0lkW10gPSB0aGlzLmJvZGllc1xuICAgICAgICAuZmlsdGVyKChiKSA9PiAhYi5lamVjdGVkICYmIGIuYXNzaWduZWRSYXRpbyAhPT0gJ2NoYW90aWMnKVxuICAgICAgICAubWFwKChiKSA9PiBiLmFzc2lnbmVkUmF0aW8gYXMgUmF0aW9JZCk7XG4gICAgICB0aGlzLnN5bnRoLnVwZGF0ZUhhcm1vbmljUGFkKGFjdGl2ZVJhdGlvcywgdGhpcy5zdGFiaWxpdHkgLyAxMDAsICF0aGlzLnNhbmRib3hDaGFvcyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3ludGgudXBkYXRlSGFybW9uaWNQYWQoW10sIDAsIGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgVkZYIGxpc3RzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29uanVuY3Rpb25GbGFzaGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLmNvbmp1bmN0aW9uRmxhc2hlc1tpXS5hbHBoYSAtPSBkdCAqIDEuNjtcbiAgICAgIGlmICh0aGlzLmNvbmp1bmN0aW9uRmxhc2hlc1tpXS5hbHBoYSA8PSAwKSB0aGlzLmNvbmp1bmN0aW9uRmxhc2hlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICByLnJhZGl1cyArPSAoci5tYXhSYWRpdXMgLSByLnJhZGl1cykgKiBNYXRoLm1pbigxLCBkdCAqIDcpO1xuICAgICAgci5hbHBoYSAtPSBkdCAqIDEuOTtcbiAgICAgIGlmIChyLmFscGhhIDw9IDApIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nVGV4dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZ0ID0gdGhpcy5mbG9hdGluZ1RleHRzW2ldO1xuICAgICAgZnQubGlmZSAtPSBkdDtcbiAgICAgIGZ0LnkgLT0gZHQgKiAyODtcbiAgICAgIGZ0Lm9iai5zZXRQb3NpdGlvbihmdC54LCBmdC55KS5zZXRBbHBoYShNYXRoLm1heCgwLCBmdC5saWZlIC8gZnQubWF4TGlmZSkpO1xuICAgICAgaWYgKGZ0LmxpZmUgPD0gMCkge1xuICAgICAgICBmdC5vYmouZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0gUmVuZGVyaW5nIC0tLS0tLS0tLS0tLS0tLS1cbiAgcHJpdmF0ZSByZW5kZXJTY2VuZSgpOiB2b2lkIHtcbiAgICB0aGlzLm9yYml0R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy53YXZlR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuICAgIHRoaXMucGVuZHVsdW1HZnguY2xlYXIoKTtcblxuICAgIC8vIEdlbnRsZSByb3RhdGlvbiBvbiBjZW50cmFsIHN0YXJcbiAgICB0aGlzLmNlbnRlclNwcml0ZS5zZXRSb3RhdGlvbih0aGlzLnNpbVRpbWUgKiAwLjE0KTtcblxuICAgIHRoaXMuZHJhd09yYml0YWxQYXRocygpO1xuICAgIHRoaXMuZHJhd011c2ljYWxXYXZlUmluZygpO1xuICAgIHRoaXMuZHJhd0JvZGllcygpO1xuICAgIHRoaXMuZHJhd0Nvbmp1bmN0aW9uc0FuZFJpcHBsZXMoKTtcblxuICAgIC8vIFNob3cgc3dpbmdpbmcgY29zbWljIHBlbmR1bHVtIGR1cmluZyBnYW1lcGxheSAoYW5kIHNvZnRseSBvbiB0aXRsZSlcbiAgICBjb25zdCBzaG93UGVuZHVsdW0gPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGVuZHVsdW1MYWJlbC5zZXRWaXNpYmxlKHNob3dQZW5kdWx1bSk7XG4gICAgaWYgKHNob3dQZW5kdWx1bSkge1xuICAgICAgdGhpcy5kcmF3Q29zbWljUGVuZHVsdW0oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGFsUGF0aHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5lamVjdGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGEgPSBiLm9yYml0UmFkaXVzRmFjdG9yICogdGhpcy5tYXhPcmJpdFJhZGl1cztcbiAgICAgIGNvbnN0IGUgPSBiLmVjY2VudHJpY2l0eTtcbiAgICAgIGNvbnN0IHNlbWlNaW5vciA9IGEgKiBNYXRoLnNxcnQoTWF0aC5tYXgoMC4yLCAxIC0gZSAqIGUpKTtcbiAgICAgIGNvbnN0IGZvY2FsT2Zmc2V0ID0gYSAqIGU7XG4gICAgICBjb25zdCBjb3NSID0gTWF0aC5jb3MoYi5lbGxpcHNlUm90YXRpb24pO1xuICAgICAgY29uc3Qgc2luUiA9IE1hdGguc2luKGIuZWxsaXBzZVJvdGF0aW9uKTtcblxuICAgICAgY29uc3QgaXNDaGFvdGljID0gYi5hc3NpZ25lZFJhdGlvID09PSAnY2hhb3RpYyc7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gYi5pZCA9PT0gdGhpcy5zZWxlY3RlZEJvZHlJZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgICAgY29uc3QgcmluZ0NvbG9yID0gaXNDaGFvdGljXG4gICAgICAgID8gMHhmYjcxODVcbiAgICAgICAgOiBiLmxvY2tlZFxuICAgICAgICAgID8gYi5hY2NlbnRDb2xvclxuICAgICAgICAgIDogMHg5NGEzYjg7XG4gICAgICBjb25zdCBhbHBoYSA9IGlzU2VsZWN0ZWQgPyAwLjcyIDogYi5sb2NrZWQgPyAwLjQ4IDogMC4zNDtcblxuICAgICAgLy8gT3V0ZXIgZ2xvdyBwYXNzXG4gICAgICB0aGlzLm9yYml0R2Z4LmxpbmVTdHlsZShpc1NlbGVjdGVkID8gNSA6IDMuNSwgcmluZ0NvbG9yLCBhbHBoYSAqIDAuMzIpO1xuICAgICAgdGhpcy5zdHJva2VFbGxpcHNlUGF0aChhLCBzZW1pTWlub3IsIGZvY2FsT2Zmc2V0LCBjb3NSLCBzaW5SLCBpc0NoYW90aWMpO1xuXG4gICAgICAvLyBDcmlzcCBpbm5lciByaW5nXG4gICAgICB0aGlzLm9yYml0R2Z4LmxpbmVTdHlsZShpc1NlbGVjdGVkID8gMiA6IDEuNCwgcmluZ0NvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLnN0cm9rZUVsbGlwc2VQYXRoKGEsIHNlbWlNaW5vciwgZm9jYWxPZmZzZXQsIGNvc1IsIHNpblIsIGlzQ2hhb3RpYyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VFbGxpcHNlUGF0aChcbiAgICBhOiBudW1iZXIsXG4gICAgYjogbnVtYmVyLFxuICAgIGZvY2FsT2Zmc2V0OiBudW1iZXIsXG4gICAgY29zUjogbnVtYmVyLFxuICAgIHNpblI6IG51bWJlcixcbiAgICBqaXR0ZXI6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2VncyA9IDcyO1xuICAgIHRoaXMub3JiaXRHZnguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnczsgaSsrKSB7XG4gICAgICBjb25zdCB0aCA9IChpIC8gc2VncykgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGogPSBqaXR0ZXIgPyBNYXRoLnNpbih0aCAqIDkgKyB0aGlzLnNpbVRpbWUgKiAxMSkgKiAzLjUgOiAwO1xuICAgICAgY29uc3QgbHggPSBNYXRoLmNvcyh0aCkgKiAoYSArIGopIC0gZm9jYWxPZmZzZXQ7XG4gICAgICBjb25zdCBseSA9IE1hdGguc2luKHRoKSAqIChiICsgaik7XG4gICAgICBjb25zdCB3eCA9IHRoaXMuY3ggKyBseCAqIGNvc1IgLSBseSAqIHNpblI7XG4gICAgICBjb25zdCB3eSA9IHRoaXMuY3kgKyBseCAqIHNpblIgKyBseSAqIGNvc1I7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy5vcmJpdEdmeC5tb3ZlVG8od3gsIHd5KTtcbiAgICAgIGVsc2UgdGhpcy5vcmJpdEdmeC5saW5lVG8od3gsIHd5KTtcbiAgICB9XG4gICAgdGhpcy5vcmJpdEdmeC5jbG9zZVBhdGgoKTtcbiAgICB0aGlzLm9yYml0R2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBDZW50cmFsIE11c2ljYWwgV2F2ZS1SaW5nIE9zY2lsbG9zY29wZSFcbiAgICogR2xvd3MgYnJpZ2h0ZXIgJiBzbW9vdGhlciBhcyBzdGFiaWxpdHkgaW5jcmVhc2VzOyByaXBwbGVzIHdpdGggamFnZ2VkIHJlZCBzdGF0aWNcbiAgICogYW5kIGRyb3BzIGluIGJyaWdodG5lc3Mgd2hlbiBhIGJlYXQgaXMgbWlzc2VkIG9yIG9yYml0cyBhcmUgY2hhb3RpYy5cbiAgICovXG4gIHByaXZhdGUgZHJhd011c2ljYWxXYXZlUmluZygpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlUiA9IHRoaXMubWF4T3JiaXRSYWRpdXMgKiAwLjI1NTtcbiAgICBjb25zdCBzZWdtZW50cyA9IDEyODtcbiAgICBjb25zdCByZWRBbXQgPSB0aGlzLnN0YXRpY1JlZEludGVuc2l0eTtcbiAgICBjb25zdCBicmlnaHQgPSB0aGlzLndhdmVCcmlnaHRuZXNzO1xuXG4gICAgLy8gQ29sbGVjdCBoYXJtb25pYyBmcmVxdWVuY2llcyBmcm9tIGFjdGl2ZSBub24tY2hhb3RpYyBib2RpZXNcbiAgICBjb25zdCBoYXJtb25pY3M6IEFycmF5PHsgZnJlcTogbnVtYmVyOyBhbXA6IG51bWJlcjsgcGhhc2U6IG51bWJlciB9PiA9IFtdO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvZGllcykge1xuICAgICAgaWYgKGIuZWplY3RlZCkgY29udGludWU7XG4gICAgICBpZiAoYi5hc3NpZ25lZFJhdGlvICE9PSAnY2hhb3RpYycpIHtcbiAgICAgICAgY29uc3QgZGVmID0gVFVOSU5HX0ZPUktTW2IuYXNzaWduZWRSYXRpb107XG4gICAgICAgIGhhcm1vbmljcy5wdXNoKHtcbiAgICAgICAgICBmcmVxOiBNYXRoLnJvdW5kKGRlZi5udW1lcmF0b3IgKiAyKSxcbiAgICAgICAgICBhbXA6IChiLmxvY2tlZCA/IDcuNSA6IDQuMikgKiBicmlnaHQsXG4gICAgICAgICAgcGhhc2U6IHRoaXMuc2ltVGltZSAqICgxLjggKyBkZWYuZnJlcVJhdGlvKSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChoYXJtb25pY3MubGVuZ3RoID09PSAwKSB7XG4gICAgICBoYXJtb25pY3MucHVzaCh7IGZyZXE6IDQsIGFtcDogNCAqIGJyaWdodCwgcGhhc2U6IHRoaXMuc2ltVGltZSAqIDIgfSk7XG4gICAgfVxuXG4gICAgLy8gQ29sb3IgYmxlbmRzIGJldHdlZW4gcmFkaWFudCBnb2xkL2N5YW4gYW5kIGhhcnNoIGNyaW1zb24gcmVkIHN0YXRpY1xuICAgIGNvbnN0IG1haW5Db2xvciA9IHJlZEFtdCA+IDAuMzUgPyAweGZiNzE4NSA6IGJyaWdodCA+IDAuNzIgPyAweGYwYzk3NSA6IDB4NjdlOGY5O1xuICAgIGNvbnN0IGdsb3dDb2xvciA9IHJlZEFtdCA+IDAuMzUgPyAweGY0M2Y1ZSA6IDB4MzhiZGY4O1xuICAgIGNvbnN0IG1haW5BbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKDAuMjggKyBicmlnaHQgKiAwLjcyLCAwLjIyLCAxLjApO1xuXG4gICAgLy8gRHJhdyBvdXRlciBzb2Z0IGhhbG8gKyBjcmlzcCBjb3JlIHdhdmVmb3JtXG4gICAgZm9yIChsZXQgcGFzcyA9IDA7IHBhc3MgPCAyOyBwYXNzKyspIHtcbiAgICAgIGNvbnN0IGlzSGFsbyA9IHBhc3MgPT09IDA7XG4gICAgICB0aGlzLndhdmVHZngubGluZVN0eWxlKFxuICAgICAgICBpc0hhbG8gPyA3IDogMi40LFxuICAgICAgICBpc0hhbG8gPyBnbG93Q29sb3IgOiBtYWluQ29sb3IsXG4gICAgICAgIGlzSGFsbyA/IG1haW5BbHBoYSAqIDAuMjggOiBtYWluQWxwaGFcbiAgICAgICk7XG4gICAgICB0aGlzLndhdmVHZnguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdtZW50czsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gKGkgLyBzZWdtZW50cykgKiBNYXRoLlBJICogMjtcbiAgICAgICAgbGV0IG9mZnNldCA9IDA7XG4gICAgICAgIGZvciAoY29uc3QgaCBvZiBoYXJtb25pY3MpIHtcbiAgICAgICAgICBvZmZzZXQgKz0gTWF0aC5zaW4odGhldGEgKiBoLmZyZXEgLSBoLnBoYXNlKSAqIGguYW1wO1xuICAgICAgICB9XG4gICAgICAgIC8vIEphZ2dlZCByZWQgc3RhdGljIGludGVyZmVyZW5jZSBvbiBtaXNzZWQgYmVhdCAvIGNoYW9zXG4gICAgICAgIGlmIChyZWRBbXQgPiAwLjA1KSB7XG4gICAgICAgICAgY29uc3Qgc3RhdGljU3Bpa2UgPVxuICAgICAgICAgICAgTWF0aC5zaW4odGhldGEgKiAyOSArIHRoaXMuc2ltVGltZSAqIDQyKSAqXG4gICAgICAgICAgICBNYXRoLmNvcyh0aGV0YSAqIDE3IC0gdGhpcy5zaW1UaW1lICogMzEpICpcbiAgICAgICAgICAgIDE2ICpcbiAgICAgICAgICAgIHJlZEFtdDtcbiAgICAgICAgICBvZmZzZXQgKz0gc3RhdGljU3Bpa2U7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU3VidGxlIGJlYXQgcHVsc2Ugb24gdGhlIHdhdmUgcmluZ1xuICAgICAgICBjb25zdCBiZWF0QnVtcCA9IE1hdGguZXhwKC1NYXRoLm1pbih0aGlzLmJlYXRQaGFzZSwgMSAtIHRoaXMuYmVhdFBoYXNlKSAqIDEwKSAqIDQgKiBicmlnaHQ7XG4gICAgICAgIGNvbnN0IHIgPSBiYXNlUiArIG9mZnNldCAqIDAuNTUgKyBiZWF0QnVtcDtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMuY3ggKyBNYXRoLmNvcyh0aGV0YSkgKiByO1xuICAgICAgICBjb25zdCB5ID0gdGhpcy5jeSArIE1hdGguc2luKHRoZXRhKSAqIHI7XG4gICAgICAgIGlmIChpID09PSAwKSB0aGlzLndhdmVHZngubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIHRoaXMud2F2ZUdmeC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICB0aGlzLndhdmVHZnguY2xvc2VQYXRoKCk7XG4gICAgICB0aGlzLndhdmVHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JvZGllcygpOiB2b2lkIHtcbiAgICBjb25zdCBkaXN0VG9CZWF0ID0gTWF0aC5taW4odGhpcy5iZWF0UGhhc2UsIDEgLSB0aGlzLmJlYXRQaGFzZSk7XG4gICAgY29uc3QgYmVhdEN1ZVByb2dyZXNzID0gMSAtIHRoaXMuYmVhdFBoYXNlOyAvLyBzaHJpbmtzIHRvd2FyZCAwIHJpZ2h0IG9uIHRoZSBiZWF0XG5cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2RpZXMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYm9keVNwcml0ZXMuZ2V0KGIuaWQpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmJvZHlMYWJlbHMuZ2V0KGIuaWQpO1xuICAgICAgaWYgKCFzcHJpdGUgfHwgIWxhYmVsKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRCb2R5UG9zaXRpb24oYik7XG4gICAgICBjb25zdCBkaWFtZXRlciA9IE1hdGgubWF4KDMwLCB0aGlzLm1heE9yYml0UmFkaXVzICogMC4xOSAqIGIuc2l6ZUZhY3Rvcik7XG4gICAgICBjb25zdCBwdWxzZVNjYWxlID0gMSArIGIucHVsc2VHbG93ICogMC4yMjtcbiAgICAgIHNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldERpc3BsYXlTaXplKGRpYW1ldGVyICogcHVsc2VTY2FsZSwgZGlhbWV0ZXIgKiBwdWxzZVNjYWxlKTtcblxuICAgICAgaWYgKGIuZXJyb3JGbGFzaCA+IDAuMSkge1xuICAgICAgICBzcHJpdGUuc2V0VGludCgweGZiNzE4NSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbnRyYWN0aW5nIGdvbGRlbiBiZWF0LXRhcmdldCByaW5nIGFyb3VuZCBhY3RpdmUvc2VsZWN0ZWQgYm9keSBkdXJpbmcgZ2FtZXBsYXlcbiAgICAgIGNvbnN0IGlzVHV0b3JpYWxUYXJnZXQgPVxuICAgICAgICB0aGlzLm1vZGUgPT09ICd0dXRvcmlhbCcgJiZcbiAgICAgICAgKCh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiBiLmlkID09PSAnbmVwdHVuZScpIHx8XG4gICAgICAgICAgKHRoaXMudHV0b3JpYWxTdGVwID49IDEgJiYgYi5pZCA9PT0gJ3BsdXRvJykpO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGIuaWQgPT09IHRoaXMuc2VsZWN0ZWRCb2R5SWQ7XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFiLmVqZWN0ZWQgJiYgKGlzU2VsZWN0ZWQgfHwgaXNUdXRvcmlhbFRhcmdldCB8fCAhYi5sb2NrZWQpKSB7XG4gICAgICAgIGNvbnN0IHJpbmdSID0gZGlhbWV0ZXIgKiAwLjU2ICsgYmVhdEN1ZVByb2dyZXNzICogMjY7XG4gICAgICAgIGNvbnN0IGluV2luZG93ID0gZGlzdFRvQmVhdCA8PSAwLjE4O1xuICAgICAgICBjb25zdCBjdWVDb2xvciA9XG4gICAgICAgICAgYi5hc3NpZ25lZFJhdGlvID09PSAnY2hhb3RpYycgJiYgdGhpcy5tb2RlICE9PSAnc2FuZGJveCdcbiAgICAgICAgICAgID8gMHhmYjcxODVcbiAgICAgICAgICAgIDogaW5XaW5kb3dcbiAgICAgICAgICAgICAgPyAweGYwYzk3NVxuICAgICAgICAgICAgICA6IDB4NjdlOGY5O1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZShpbldpbmRvdyA/IDMgOiAxLjgsIGN1ZUNvbG9yLCBpbldpbmRvdyA/IDAuOTUgOiAwLjQ1KTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCByaW5nUik7XG4gICAgICB9XG5cbiAgICAgIC8vIENyaXNwIHJhdGlvIGJhZGdlIGJlbG93IHBsYW5ldFxuICAgICAgaWYgKGIuZWplY3RlZCkge1xuICAgICAgICBsYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGxldCBiYWRnZSA9IGIubmFtZTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBpZiAoYi5hc3NpZ25lZFJhdGlvID09PSAnY2hhb3RpYycpIHtcbiAgICAgICAgICAgIGJhZGdlID0gYCR7Yi5uYW1lfSBcdTIwMjIgTmVlZHMgJHtiLnRhcmdldFJhdGlvfWA7XG4gICAgICAgICAgICBsYWJlbC5zZXRDb2xvcignI2ZiNzE4NScpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoYi5sb2NrZWQpIHtcbiAgICAgICAgICAgIGJhZGdlID0gYCR7Yi5uYW1lfSAke2IuYXNzaWduZWRSYXRpb31gO1xuICAgICAgICAgICAgbGFiZWwuc2V0Q29sb3IoJyM2ZWU3YjcnKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgYmFkZ2UgPSBgJHtiLm5hbWV9ICR7Yi5hc3NpZ25lZFJhdGlvfSAoJHtiLmxvY2tIaXRzfS8ke2IucmVxdWlyZWRIaXRzfSlgO1xuICAgICAgICAgICAgbGFiZWwuc2V0Q29sb3IoJyNmMGM5NzUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYmFkZ2UgPSBgJHtiLm5hbWV9ICR7Yi50YXJnZXRSYXRpb31gO1xuICAgICAgICAgIGxhYmVsLnNldENvbG9yKCcjY2JkNWUxJyk7XG4gICAgICAgIH1cbiAgICAgICAgbGFiZWwuc2V0VGV4dChiYWRnZSkuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55ICsgZGlhbWV0ZXIgKiAwLjU2ICsgMyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFN3aW5naW5nIENvc21pYyBQZW5kdWx1bSBhdCB0aGUgZWRnZSBvZiB0aGUgc2NyZWVuLlxuICAgKiBBbmdsZSA9IG1heEFuZ2xlICogc2luKGJlYXRQaGFzZSAqIFBJKSAtPiBjcm9zc2VzIGNlbnRlciAoMCByYWQpIHJpZ2h0IG9uIGV2ZXJ5IGJlYXQhXG4gICAqL1xuICBwcml2YXRlIGRyYXdDb3NtaWNQZW5kdWx1bSgpOiB2b2lkIHtcbiAgICBjb25zdCBweCA9IHRoaXMucGVuZFBpdm90WDtcbiAgICBjb25zdCBweSA9IHRoaXMucGVuZFBpdm90WTtcbiAgICBjb25zdCBMID0gdGhpcy5wZW5kTGVuZ3RoO1xuICAgIGNvbnN0IG1heEFuZ2xlID0gMC40NDtcbiAgICAvLyBBbHRlcm5hdGUgc3dpbmcgZGlyZWN0aW9uIGVhY2ggYmVhdCBzbyBtb3Rpb24gaXMgYSBzbW9vdGggY29udGludW91cyBwZW5kdWx1bSFcbiAgICBjb25zdCBkaXIgPSB0aGlzLmJlYXRJbmRleCAlIDIgPT09IDAgPyAxIDogLTE7XG4gICAgY29uc3QgYW5nbGUgPSBkaXIgKiBtYXhBbmdsZSAqIE1hdGguc2luKHRoaXMuYmVhdFBoYXNlICogTWF0aC5QSSk7XG5cbiAgICBjb25zdCBib2JYID0gcHggKyBNYXRoLnNpbihhbmdsZSkgKiBMO1xuICAgIGNvbnN0IGJvYlkgPSBweSArIE1hdGguY29zKGFuZ2xlKSAqIEw7XG4gICAgY29uc3QgZ2F0ZVggPSBweDtcbiAgICBjb25zdCBnYXRlWSA9IHB5ICsgTDtcblxuICAgIGNvbnN0IGRpc3RUb0JlYXQgPSBNYXRoLm1pbih0aGlzLmJlYXRQaGFzZSwgMSAtIHRoaXMuYmVhdFBoYXNlKTtcbiAgICBjb25zdCBpblN3ZWV0U3BvdCA9IGRpc3RUb0JlYXQgPD0gMC4xNjtcblxuICAgIC8vIFN1YnRsZSBicmFzcyBhcmMgdHJhY2tcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LmxpbmVTdHlsZSgyLCAweGYwYzk3NSwgMC4yNSk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LmFyYyhweCwgcHksIEwsIE1hdGguUEkgKiAwLjUgLSBtYXhBbmdsZSwgTWF0aC5QSSAqIDAuNSArIG1heEFuZ2xlLCBmYWxzZSk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBTd2VldC1zcG90IEJlYXQgR2F0ZSBhdCBjZW50ZXIgYXBleFxuICAgIGNvbnN0IGdhdGVDb2xvciA9IHRoaXMuc3RhdGljUmVkSW50ZW5zaXR5ID4gMC40ID8gMHhmYjcxODUgOiBpblN3ZWV0U3BvdCA/IDB4ZjBjOTc1IDogMHg2N2U4Zjk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5saW5lU3R5bGUoaW5Td2VldFNwb3QgPyAzLjUgOiAyLCBnYXRlQ29sb3IsIGluU3dlZXRTcG90ID8gMC45NSA6IDAuNTUpO1xuICAgIHRoaXMucGVuZHVsdW1HZnguc3Ryb2tlQ2lyY2xlKGdhdGVYLCBnYXRlWSwgaW5Td2VldFNwb3QgPyAxNyA6IDEzKTtcbiAgICBpZiAoaW5Td2VldFNwb3QpIHtcbiAgICAgIHRoaXMucGVuZHVsdW1HZnguZmlsbFN0eWxlKDB4ZjBjOTc1LCAwLjI4KTtcbiAgICAgIHRoaXMucGVuZHVsdW1HZnguZmlsbENpcmNsZShnYXRlWCwgZ2F0ZVksIDIyKTtcbiAgICB9XG5cbiAgICAvLyBQaXZvdCBmaW5pYWxcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LmZpbGxTdHlsZSgweGYwYzk3NSwgMC45NSk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5maWxsQ2lyY2xlKHB4LCBweSwgNik7XG5cbiAgICAvLyBQZW5kdWx1bSByb2RcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZjBjOTc1LCAwLjgpO1xuICAgIHRoaXMucGVuZHVsdW1HZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5tb3ZlVG8ocHgsIHB5KTtcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LmxpbmVUbyhib2JYLCBib2JZKTtcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEx1bWlub3VzIGNyeXN0YWwgYm9iXG4gICAgdGhpcy5wZW5kdWx1bUdmeC5maWxsU3R5bGUoZ2F0ZUNvbG9yLCAwLjMpO1xuICAgIHRoaXMucGVuZHVsdW1HZnguZmlsbENpcmNsZShib2JYLCBib2JZLCAxNik7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5maWxsU3R5bGUoMHhmOGZhZmMsIDAuOTUpO1xuICAgIHRoaXMucGVuZHVsdW1HZnguZmlsbENpcmNsZShib2JYLCBib2JZLCA4KTtcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LmxpbmVTdHlsZSgyLCAweGYwYzk3NSwgMSk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5zdHJva2VDaXJjbGUoYm9iWCwgYm9iWSwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29uanVuY3Rpb25zQW5kUmlwcGxlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb25qdW5jdGlvbkZsYXNoZXMpIHtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuNSwgYy5jb2xvciwgYy5hbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oYy54MSwgYy55MSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhjLngyLCBjLnkyKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLjUsIHIuY29sb3IsIHIuYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUoci54LCByLnksIHIucmFkaXVzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUmlwcGxlKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBtYXhSYWRpdXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmlwcGxlcy5wdXNoKHsgeCwgeSwgcmFkaXVzOiAxNCwgbWF4UmFkaXVzLCBjb2xvciwgYWxwaGE6IDAuOSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IG9iaiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDcwYjE4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7IHgsIHksIHRleHQsIGNvbG9yLCBsaWZlOiAxLjAsIG1heExpZmU6IDEuMCwgb2JqIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDb2FjaENvcHkoKTogeyBzdGVwOiBzdHJpbmc7IGJvZHk6IHN0cmluZyB9IHtcbiAgICBpZiAodGhpcy5tb2RlID09PSAndHV0b3JpYWwnKSB7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzdGVwOiBgVHV0b3JpYWwgU3RlcCAxIG9mIDMgKCR7dGhpcy50dXRvcmlhbFByb2dyZXNzfS8ke3RoaXMudHV0b3JpYWxHb2FsfSlgLFxuICAgICAgICAgIGJvZHk6ICdUYXAgTmVwdHVuZSAob3IgcHJlc3MgU3BhY2UpIHJpZ2h0IGFzIHRoZSBDb3NtaWMgUGVuZHVsdW0gc3dpbmdzIHRocm91Z2ggdGhlIGdvbGQgcmluZyEnLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc3RlcDogJ1R1dG9yaWFsIFN0ZXAgMiBvZiAzJyxcbiAgICAgICAgICBib2R5OiAnUGx1dG8gaXMgd29iYmxpbmchIENsaWNrIHRoZSAzOjIgVHVuaW5nIEZvcmsgYmVsb3csIHRoZW4gdGFwIFBsdXRvIHRvIHR1bmUgaXRzIG9yYml0LicsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzdGVwOiBgVHV0b3JpYWwgU3RlcCAzIG9mIDMgKCR7dGhpcy50dXRvcmlhbFByb2dyZXNzfS8ke3RoaXMudHV0b3JpYWxHb2FsfSlgLFxuICAgICAgICAgIGJvZHk6ICdOb3cgdGFwIFBsdXRvIG9uIGJlYXQgMyB0aW1lcyB0byBsb2NrIHRoZSAzOjIgUGVyZmVjdCBGaWZ0aCBjaG9yZCEnLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc3RlcDogJ1R1dG9yaWFsIENvbXBsZXRlJyxcbiAgICAgICAgYm9keTogJ05lcHR1bmUgYW5kIFBsdXRvIGFyZSBsb2NrZWQgaW4gYSBwZWFjZWZ1bCAzOjIgb3JiaXRhbCByZXNvbmFuY2UhJyxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzdGVwOiAnQ29zbWljIFNhbmRib3gnLFxuICAgICAgICBib2R5OiAnVGFwIGFueSBwbGFuZXQgdG8gc2VsZWN0IGl0LCB0aGVuIHBpY2sgYW55IEludGVnZXIgUmF0aW8gdHVuaW5nIGZvcmsgYmVsb3cgdG8gaGVhciBpdHMgbXVzaWNhbCBjaG9yZC4nLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBDaGFsbGVuZ2UgbW9kZSBoZWxwZnVsIGxpdmUgY3VlXG4gICAgY29uc3QgbmV4dFVubG9ja2VkID0gdGhpcy5ib2RpZXMuZmluZCgoYikgPT4gIWIubG9ja2VkICYmICFiLmVqZWN0ZWQpO1xuICAgIGlmIChuZXh0VW5sb2NrZWQgJiYgbmV4dFVubG9ja2VkLmFzc2lnbmVkUmF0aW8gIT09IG5leHRVbmxvY2tlZC50YXJnZXRSYXRpbykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc3RlcDogYFN0YWdlICR7dGhpcy5zdGFnZUluZGV4ICsgMX0gb2YgJHtDSEFMTEVOR0VfU1RBR0VTLmxlbmd0aH1gLFxuICAgICAgICBib2R5OiBgU2VsZWN0IHRoZSAke25leHRVbmxvY2tlZC50YXJnZXRSYXRpb30gVHVuaW5nIEZvcmsgYW5kIHRhcCAke25leHRVbmxvY2tlZC5uYW1lfSB0byBzdG9wIGl0cyBjaGFvdGljIHdvYmJsZSFgLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKG5leHRVbmxvY2tlZCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc3RlcDogYFN0YWdlICR7dGhpcy5zdGFnZUluZGV4ICsgMX0gb2YgJHtDSEFMTEVOR0VfU1RBR0VTLmxlbmd0aH1gLFxuICAgICAgICBib2R5OiBgVGFwICR7bmV4dFVubG9ja2VkLm5hbWV9IG9uIGJlYXQgKCR7bmV4dFVubG9ja2VkLmxvY2tIaXRzfS8ke25leHRVbmxvY2tlZC5yZXF1aXJlZEhpdHN9KSB0byBsb2NrIGl0cyAke25leHRVbmxvY2tlZC50YXJnZXRSYXRpb30gaGFybW9ueSFgLFxuICAgICAgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgc3RlcDogJycsIGJvZHk6ICcnIH07XG4gIH1cblxuICBwcml2YXRlIHB1c2hIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgY29hY2ggPSB0aGlzLmdldENvYWNoQ29weSgpO1xuICAgIGNvbnN0IHN0YWdlVGl0bGUgPVxuICAgICAgdGhpcy5tb2RlID09PSAnc2FuZGJveCdcbiAgICAgICAgPyAnQ29zbWljIFNhbmRib3gnXG4gICAgICAgIDogdGhpcy5tb2RlID09PSAndHV0b3JpYWwnXG4gICAgICAgICAgPyAnR3VpZGVkIFR1dG9yaWFsOiBOZXB0dW5lICYgUGx1dG8nXG4gICAgICAgICAgOiB0aGlzLmN1cnJlbnRTdGFnZS50aXRsZTtcbiAgICBjb25zdCBzdGFnZVN1YnRpdGxlID1cbiAgICAgIHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnXG4gICAgICAgID8gYEZyZWUgQ29tcG9zaXRpb24gXHUyMDIyICR7dGhpcy5icG19IEJQTWBcbiAgICAgICAgOiB0aGlzLmN1cnJlbnRTdGFnZS5zdWJ0aXRsZTtcblxuICAgIGNvbnN0IHNuYXA6IEh1ZFNuYXBzaG90ID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIHN0YWdlSW5kZXg6IHRoaXMuc3RhZ2VJbmRleCxcbiAgICAgIHN0YWdlVGl0bGUsXG4gICAgICBzdGFnZVN1YnRpdGxlLFxuICAgICAgc3RhYmlsaXR5OiB0aGlzLnN0YWJpbGl0eSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICB0aW1lUmVtYWluaW5nOiB0aGlzLnRpbWVSZW1haW5pbmcsXG4gICAgICBicG06IHRoaXMuYnBtLFxuICAgICAgc2VsZWN0ZWRGb3JrOiB0aGlzLnNlbGVjdGVkRm9yayxcbiAgICAgIHNlbGVjdGVkQm9keUlkOiB0aGlzLnNlbGVjdGVkQm9keUlkLFxuICAgICAgdW5sb2NrZWRGb3JrczogdGhpcy5zYXZlRGF0YS51bmxvY2tlZEZvcmtzLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIHR1dG9yaWFsUHJvZ3Jlc3M6IHRoaXMudHV0b3JpYWxQcm9ncmVzcyxcbiAgICAgIHR1dG9yaWFsR29hbDogdGhpcy50dXRvcmlhbEdvYWwsXG4gICAgICBjb2FjaFN0ZXBUZXh0OiBjb2FjaC5zdGVwLFxuICAgICAgY29hY2hCb2R5VGV4dDogY29hY2guYm9keSxcbiAgICAgIHNhbmRib3hBdXRvUGxheTogdGhpcy5zYW5kYm94QXV0b1BsYXksXG4gICAgICBzYW5kYm94Q2hhb3M6IHRoaXMuc2FuZGJveENoYW9zLFxuICAgICAgYm9keUNvdW50OiB0aGlzLmJvZGllcy5sZW5ndGgsXG4gICAgICBtdXRlZDogdGhpcy5zeW50aC5pc011dGVkKCksXG4gICAgICBtb2RhbE9wZW46IHRoaXMub3ZlcmxheS5pc01vZGFsT3BlbigpLFxuICAgIH07XG4gICAgdGhpcy5vdmVybGF5LnJlbmRlckh1ZChzbmFwKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBQb3B1cExlc3NvbiwgUmF0aW9JZCwgU3RhZ2VEZWYsIFR1bmluZ0ZvcmtEZWYgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVU5JTkdfRk9SS1M6IFJlY29yZDxSYXRpb0lkLCBUdW5pbmdGb3JrRGVmPiA9IHtcbiAgJzE6MSc6IHtcbiAgICBpZDogJzE6MScsXG4gICAgbGFiZWw6ICcxOjEnLFxuICAgIG51bWVyYXRvcjogMSxcbiAgICBkZW5vbWluYXRvcjogMSxcbiAgICBmcmVxUmF0aW86IDEuMCxcbiAgICBzcGVlZE11bHRpcGxpZXI6IDEuMCxcbiAgICBpbnRlcnZhbE5hbWU6ICdVbmlzb24gKEJhc2UgUHVsc2UpJyxcbiAgICBzaG9ydEludGVydmFsOiAnUm9vdCcsXG4gICAgY29sb3I6IDB4NjdlOGY5LFxuICAgIGhleENvbG9yOiAnIzY3ZThmOScsXG4gICAgdW5sb2NrZWRCeURlZmF1bHQ6IHRydWUsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjogJ09uZSBmdWxsIGxhcCBmb3IgZXZlcnkgb25lIGJlYXQgY3ljbGUgXHUyMDE0IHRoZSBzdGVhZHkgYW5jaG9yIG5vdGUgdGhhdCBvdGhlciBvcmJpdHMgaGFybW9uaXplIHdpdGguJyxcbiAgfSxcbiAgJzM6Mic6IHtcbiAgICBpZDogJzM6MicsXG4gICAgbGFiZWw6ICczOjInLFxuICAgIG51bWVyYXRvcjogMyxcbiAgICBkZW5vbWluYXRvcjogMixcbiAgICBmcmVxUmF0aW86IDEuNSxcbiAgICBzcGVlZE11bHRpcGxpZXI6IDIgLyAzLFxuICAgIGludGVydmFsTmFtZTogJ1BlcmZlY3QgRmlmdGgnLFxuICAgIHNob3J0SW50ZXJ2YWw6ICc1dGgnLFxuICAgIGNvbG9yOiAweGYwYzk3NSxcbiAgICBoZXhDb2xvcjogJyNmMGM5NzUnLFxuICAgIHVubG9ja2VkQnlEZWZhdWx0OiB0cnVlLFxuICAgIHBsYWluRXhwbGFuYXRpb246ICdOZXB0dW5lIG1ha2VzIDMgbGFwcyBmb3IgZXZlcnkgMiBsYXBzIG9mIFBsdXRvLiBJbiBtdXNpYywgMzoyIGlzIGEgd2FybSwgaGVyb2ljIFBlcmZlY3QgRmlmdGggY2hvcmQhJyxcbiAgfSxcbiAgJzI6MSc6IHtcbiAgICBpZDogJzI6MScsXG4gICAgbGFiZWw6ICcyOjEnLFxuICAgIG51bWVyYXRvcjogMixcbiAgICBkZW5vbWluYXRvcjogMSxcbiAgICBmcmVxUmF0aW86IDIuMCxcbiAgICBzcGVlZE11bHRpcGxpZXI6IDIuMCxcbiAgICBpbnRlcnZhbE5hbWU6ICdPY3RhdmUnLFxuICAgIHNob3J0SW50ZXJ2YWw6ICdPY3RhdmUnLFxuICAgIGNvbG9yOiAweDZlZTdiNyxcbiAgICBoZXhDb2xvcjogJyM2ZWU3YjcnLFxuICAgIHVubG9ja2VkQnlEZWZhdWx0OiB0cnVlLFxuICAgIHBsYWluRXhwbGFuYXRpb246ICdUd28gbGFwcyBmb3IgZXZlcnkgb25lIGxhcCBvZiBhIG5laWdoYm9yIFx1MjAxNCBhIGNyeXN0YWwtY2xlYXIgbXVzaWNhbCBPY3RhdmUsIGp1c3QgbGlrZSBKdXBpdGVyXHUyMDE5cyBtb29ucyBJbyBhbmQgRXVyb3BhLicsXG4gIH0sXG4gICc0OjEnOiB7XG4gICAgaWQ6ICc0OjEnLFxuICAgIGxhYmVsOiAnNDoxJyxcbiAgICBudW1lcmF0b3I6IDQsXG4gICAgZGVub21pbmF0b3I6IDEsXG4gICAgZnJlcVJhdGlvOiA0LjAsXG4gICAgc3BlZWRNdWx0aXBsaWVyOiA0LjAsXG4gICAgaW50ZXJ2YWxOYW1lOiAnRG91YmxlIE9jdGF2ZScsXG4gICAgc2hvcnRJbnRlcnZhbDogJzJ4IE9jdCcsXG4gICAgY29sb3I6IDB4ZmJiZjI0LFxuICAgIGhleENvbG9yOiAnI2ZiYmYyNCcsXG4gICAgdW5sb2NrZWRCeURlZmF1bHQ6IHRydWUsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjogJ0ZvdXIgbGFwcyBmb3IgZXZlcnkgb25lIGxhcCBvZiBHYW55bWVkZSBcdTIwMTQgY29tcGxldGluZyB0aGUgZmFtb3VzIDE6Mjo0IEdhbGlsZWFuIE1vb24gaGFybW9ueSEnLFxuICB9LFxuICAnNDozJzoge1xuICAgIGlkOiAnNDozJyxcbiAgICBsYWJlbDogJzQ6MycsXG4gICAgbnVtZXJhdG9yOiA0LFxuICAgIGRlbm9taW5hdG9yOiAzLFxuICAgIGZyZXFSYXRpbzogNCAvIDMsXG4gICAgc3BlZWRNdWx0aXBsaWVyOiAzIC8gNCxcbiAgICBpbnRlcnZhbE5hbWU6ICdQZXJmZWN0IEZvdXJ0aCcsXG4gICAgc2hvcnRJbnRlcnZhbDogJzR0aCcsXG4gICAgY29sb3I6IDB4YTc4YmZhLFxuICAgIGhleENvbG9yOiAnI2E3OGJmYScsXG4gICAgdW5sb2NrZWRCeURlZmF1bHQ6IGZhbHNlLFxuICAgIHBsYWluRXhwbGFuYXRpb246ICdGb3VyIGxhcHMgdG8gdGhyZWUgbGFwcyBcdTIwMTQgYSBicmlnaHQsIHVwbGlmdGluZyBQZXJmZWN0IEZvdXJ0aCBmb3VuZCBpbiBTYXR1cm5cdTIwMTlzIGljeSBtb29ucyBhbmQgZXhvcGxhbmV0IGNoYWlucy4nLFxuICB9LFxuICAnNTo0Jzoge1xuICAgIGlkOiAnNTo0JyxcbiAgICBsYWJlbDogJzU6NCcsXG4gICAgbnVtZXJhdG9yOiA1LFxuICAgIGRlbm9taW5hdG9yOiA0LFxuICAgIGZyZXFSYXRpbzogNSAvIDQsXG4gICAgc3BlZWRNdWx0aXBsaWVyOiA0IC8gNSxcbiAgICBpbnRlcnZhbE5hbWU6ICdNYWpvciBUaGlyZCcsXG4gICAgc2hvcnRJbnRlcnZhbDogJ01haiAzcmQnLFxuICAgIGNvbG9yOiAweGY0NzJiNixcbiAgICBoZXhDb2xvcjogJyNmNDcyYjYnLFxuICAgIHVubG9ja2VkQnlEZWZhdWx0OiBmYWxzZSxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOiAnRml2ZSBsYXBzIHRvIGZvdXIgbGFwcyBcdTIwMTQgYSBzd2VldCwgam95ZnVsIE1ham9yIFRoaXJkIHRoYXQgdHVybnMgdHdvIG9yYml0cyBpbnRvIGEgZnVsbCBtdXNpY2FsIHRyaWFkIScsXG4gIH0sXG4gICc4OjUnOiB7XG4gICAgaWQ6ICc4OjUnLFxuICAgIGxhYmVsOiAnODo1JyxcbiAgICBudW1lcmF0b3I6IDgsXG4gICAgZGVub21pbmF0b3I6IDUsXG4gICAgZnJlcVJhdGlvOiA4IC8gNSxcbiAgICBzcGVlZE11bHRpcGxpZXI6IDUgLyA4LFxuICAgIGludGVydmFsTmFtZTogJ0dvbGRlbiBTaXh0aCcsXG4gICAgc2hvcnRJbnRlcnZhbDogJ01pbiA2dGgnLFxuICAgIGNvbG9yOiAweGZiNzE4NSxcbiAgICBoZXhDb2xvcjogJyNmYjcxODUnLFxuICAgIHVubG9ja2VkQnlEZWZhdWx0OiBmYWxzZSxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOiAnRWlnaHQgbGFwcyB0byBmaXZlIGxhcHMgXHUyMDE0IHRoZSByYXJlLCBkcmVhbXkgZXhvcGxhbmV0IGludGVydmFsIGRpc2NvdmVyZWQgaW4gdGhlIHJlYWwgVFJBUFBJU1QtMSBzdGFyIHN5c3RlbSEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEZPUktfT1JERVI6IFJhdGlvSWRbXSA9IFsnMToxJywgJzU6NCcsICc0OjMnLCAnMzoyJywgJzg6NScsICcyOjEnLCAnNDoxJ107XG5cbmV4cG9ydCBjb25zdCBDSEFMTEVOR0VfU1RBR0VTOiBTdGFnZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICduZXB0dW5lX3BsdXRvJyxcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ05lcHR1bmUgJiBQbHV0bycsXG4gICAgc3VidGl0bGU6ICdMb2NrIDM6MiBDcm9zc2luZyBSZXNvbmFuY2UnLFxuICAgIGNlbnRlclNwcml0ZTogJ3N1bl9zdGFyJyxcbiAgICBjZW50ZXJOYW1lOiAnVGhlIFN1bicsXG4gICAgYnBtOiA3OCxcbiAgICBkdXJhdGlvblNlYzogNTUsXG4gICAgdGFyZ2V0U3RhYmlsaXR5OiA5MCxcbiAgICByZXF1aXJlZExvY2tIaXRzOiA0LFxuICAgIHVubG9ja0ZvcmtJZDogJzQ6MycsXG4gICAgaW50cm9MZXNzb25JZDogJ3Jlc29uYW5jZV9iYXNpY3MnLFxuICAgIGJvZGllczogW1xuICAgICAge1xuICAgICAgICBpZDogJ25lcHR1bmUnLFxuICAgICAgICBuYW1lOiAnTmVwdHVuZScsXG4gICAgICAgIHNwcml0ZUtleTogJ3BsYW5ldF9uZXB0dW5lJyxcbiAgICAgICAgb3JiaXRSYWRpdXNGYWN0b3I6IDAuNTgsXG4gICAgICAgIHNpemVGYWN0b3I6IDEuMCxcbiAgICAgICAgdGFyZ2V0UmF0aW86ICcxOjEnLFxuICAgICAgICBpbml0aWFsUmF0aW86ICcxOjEnLFxuICAgICAgICBpbml0aWFsQW5nbGU6IC1NYXRoLlBJICogMC41LFxuICAgICAgICBhY2NlbnRDb2xvcjogMHgzOGJkZjgsXG4gICAgICAgIGxvY2tlZEluaXRpYWxseTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncGx1dG8nLFxuICAgICAgICBuYW1lOiAnUGx1dG8nLFxuICAgICAgICBzcHJpdGVLZXk6ICdwbGFuZXRfcGx1dG8nLFxuICAgICAgICBvcmJpdFJhZGl1c0ZhY3RvcjogMC43MixcbiAgICAgICAgZWNjZW50cmljaXR5OiAwLjM0LCAvLyBWaXN1YWxseSBjcm9zc2VzIGluc2lkZSBOZXB0dW5lJ3Mgb3JiaXQhXG4gICAgICAgIGVsbGlwc2VSb3RhdGlvbjogMC4yNSxcbiAgICAgICAgc2l6ZUZhY3RvcjogMC43MixcbiAgICAgICAgdGFyZ2V0UmF0aW86ICczOjInLFxuICAgICAgICBpbml0aWFsUmF0aW86ICdjaGFvdGljJyxcbiAgICAgICAgaW5pdGlhbENoYW90aWNTcGVlZDogMC44MyxcbiAgICAgICAgaW5pdGlhbEFuZ2xlOiBNYXRoLlBJICogMC40NSxcbiAgICAgICAgYWNjZW50Q29sb3I6IDB4ZjBjOTc1LFxuICAgICAgICBsb2NrZWRJbml0aWFsbHk6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnYWxpbGVhbl9tb29ucycsXG4gICAgaW5kZXg6IDEsXG4gICAgdGl0bGU6ICdHYWxpbGVhbiBNb29ucycsXG4gICAgc3VidGl0bGU6ICdKdXBpdGVyIDE6Mjo0IExhcGxhY2UgQ2hhaW4nLFxuICAgIGNlbnRlclNwcml0ZTogJ3BsYW5ldF9qdXBpdGVyJyxcbiAgICBjZW50ZXJOYW1lOiAnSnVwaXRlcicsXG4gICAgYnBtOiA4NCxcbiAgICBkdXJhdGlvblNlYzogNjUsXG4gICAgdGFyZ2V0U3RhYmlsaXR5OiA5MCxcbiAgICByZXF1aXJlZExvY2tIaXRzOiA0LFxuICAgIHVubG9ja0ZvcmtJZDogJzU6NCcsXG4gICAgaW50cm9MZXNzb25JZDogJ2dhbGlsZWFuX2NoYWluJyxcbiAgICBib2RpZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnYW55bWVkZScsXG4gICAgICAgIG5hbWU6ICdHYW55bWVkZScsXG4gICAgICAgIHNwcml0ZUtleTogJ21vb25fZ2FueW1lZGUnLFxuICAgICAgICBvcmJpdFJhZGl1c0ZhY3RvcjogMC44NixcbiAgICAgICAgc2l6ZUZhY3RvcjogMC45MixcbiAgICAgICAgdGFyZ2V0UmF0aW86ICcxOjEnLFxuICAgICAgICBpbml0aWFsUmF0aW86ICcxOjEnLFxuICAgICAgICBpbml0aWFsQW5nbGU6IDAsXG4gICAgICAgIGFjY2VudENvbG9yOiAweGM0YjVmZCxcbiAgICAgICAgbG9ja2VkSW5pdGlhbGx5OiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdldXJvcGEnLFxuICAgICAgICBuYW1lOiAnRXVyb3BhJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9vbl9ldXJvcGEnLFxuICAgICAgICBvcmJpdFJhZGl1c0ZhY3RvcjogMC42MixcbiAgICAgICAgc2l6ZUZhY3RvcjogMC43OCxcbiAgICAgICAgdGFyZ2V0UmF0aW86ICcyOjEnLFxuICAgICAgICBpbml0aWFsUmF0aW86ICdjaGFvdGljJyxcbiAgICAgICAgaW5pdGlhbENoYW90aWNTcGVlZDogMS42OCxcbiAgICAgICAgaW5pdGlhbEFuZ2xlOiBNYXRoLlBJICogMC43LFxuICAgICAgICBhY2NlbnRDb2xvcjogMHg2N2U4ZjksXG4gICAgICAgIGxvY2tlZEluaXRpYWxseTogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2lvJyxcbiAgICAgICAgbmFtZTogJ0lvJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9vbl9pbycsXG4gICAgICAgIG9yYml0UmFkaXVzRmFjdG9yOiAwLjM5LFxuICAgICAgICBzaXplRmFjdG9yOiAwLjc0LFxuICAgICAgICB0YXJnZXRSYXRpbzogJzQ6MScsXG4gICAgICAgIGluaXRpYWxSYXRpbzogJ2NoYW90aWMnLFxuICAgICAgICBpbml0aWFsQ2hhb3RpY1NwZWVkOiAzLjQyLFxuICAgICAgICBpbml0aWFsQW5nbGU6IC1NYXRoLlBJICogMC40LFxuICAgICAgICBhY2NlbnRDb2xvcjogMHhmYmJmMjQsXG4gICAgICAgIGxvY2tlZEluaXRpYWxseTogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhdHVybl9zaGVwaGVyZHMnLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnUmluZyBIYXJtb25pZXMnLFxuICAgIHN1YnRpdGxlOiAnVHVuZSA0OjMgJiAzOjIgUmVzb25hbnQgTW9vbnMnLFxuICAgIGNlbnRlclNwcml0ZTogJ3N1bl9zdGFyJyxcbiAgICBjZW50ZXJOYW1lOiAnUmluZ2VkIEdpYW50JyxcbiAgICBicG06IDg4LFxuICAgIGR1cmF0aW9uU2VjOiA3MCxcbiAgICB0YXJnZXRTdGFiaWxpdHk6IDkyLFxuICAgIHJlcXVpcmVkTG9ja0hpdHM6IDQsXG4gICAgdW5sb2NrRm9ya0lkOiAnODo1JyxcbiAgICBpbnRyb0xlc3NvbklkOiAndHVuaW5nX2ZvcmtzX2d1aWRlJyxcbiAgICBib2RpZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhbmNob3JfbW9vbicsXG4gICAgICAgIG5hbWU6ICdNaW1hcycsXG4gICAgICAgIHNwcml0ZUtleTogJ21vb25fZ2FueW1lZGUnLFxuICAgICAgICBvcmJpdFJhZGl1c0ZhY3RvcjogMC40MixcbiAgICAgICAgc2l6ZUZhY3RvcjogMC43NixcbiAgICAgICAgdGFyZ2V0UmF0aW86ICcxOjEnLFxuICAgICAgICBpbml0aWFsUmF0aW86ICcxOjEnLFxuICAgICAgICBpbml0aWFsQW5nbGU6IC1NYXRoLlBJICogMC4yNSxcbiAgICAgICAgYWNjZW50Q29sb3I6IDB4NjdlOGY5LFxuICAgICAgICBsb2NrZWRJbml0aWFsbHk6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZvdXJ0aF9tb29uJyxcbiAgICAgICAgbmFtZTogJ0VuY2VsYWR1cycsXG4gICAgICAgIHNwcml0ZUtleTogJ21vb25fZXVyb3BhJyxcbiAgICAgICAgb3JiaXRSYWRpdXNGYWN0b3I6IDAuNjYsXG4gICAgICAgIHNpemVGYWN0b3I6IDAuODQsXG4gICAgICAgIHRhcmdldFJhdGlvOiAnNDozJyxcbiAgICAgICAgaW5pdGlhbFJhdGlvOiAnY2hhb3RpYycsXG4gICAgICAgIGluaXRpYWxDaGFvdGljU3BlZWQ6IDAuNjIsXG4gICAgICAgIGluaXRpYWxBbmdsZTogTWF0aC5QSSAqIDAuNSxcbiAgICAgICAgYWNjZW50Q29sb3I6IDB4YTc4YmZhLFxuICAgICAgICBsb2NrZWRJbml0aWFsbHk6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmaWZ0aF9tb29uJyxcbiAgICAgICAgbmFtZTogJ1RldGh5cycsXG4gICAgICAgIHNwcml0ZUtleTogJ3BsYW5ldF9uZXB0dW5lJyxcbiAgICAgICAgb3JiaXRSYWRpdXNGYWN0b3I6IDAuODgsXG4gICAgICAgIHNpemVGYWN0b3I6IDAuODIsXG4gICAgICAgIHRhcmdldFJhdGlvOiAnMzoyJyxcbiAgICAgICAgaW5pdGlhbFJhdGlvOiAnY2hhb3RpYycsXG4gICAgICAgIGluaXRpYWxDaGFvdGljU3BlZWQ6IDAuNTQsXG4gICAgICAgIGluaXRpYWxBbmdsZTogTWF0aC5QSSAqIDEuMjUsXG4gICAgICAgIGFjY2VudENvbG9yOiAweGYwYzk3NSxcbiAgICAgICAgbG9ja2VkSW5pdGlhbGx5OiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAndHJhcHBpc3RfMScsXG4gICAgaW5kZXg6IDMsXG4gICAgdGl0bGU6ICdUUkFQUElTVC0xIFN5bXBob255JyxcbiAgICBzdWJ0aXRsZTogJ0xvY2sgNTo0LCA0OjMgJiA4OjUgRXhvcGxhbmV0cycsXG4gICAgY2VudGVyU3ByaXRlOiAnc3VuX3N0YXInLFxuICAgIGNlbnRlck5hbWU6ICdUUkFQUElTVC0xJyxcbiAgICBicG06IDkyLFxuICAgIGR1cmF0aW9uU2VjOiA4MCxcbiAgICB0YXJnZXRTdGFiaWxpdHk6IDkyLFxuICAgIHJlcXVpcmVkTG9ja0hpdHM6IDQsXG4gICAgdW5sb2NrRm9ya0lkOiBudWxsLFxuICAgIGludHJvTGVzc29uSWQ6ICd0cmFwcGlzdF9zeW1waG9ueScsXG4gICAgYm9kaWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndHJhcF9iJyxcbiAgICAgICAgbmFtZTogJ1dvcmxkIGInLFxuICAgICAgICBzcHJpdGVLZXk6ICdtb29uX2lvJyxcbiAgICAgICAgb3JiaXRSYWRpdXNGYWN0b3I6IDAuMzQsXG4gICAgICAgIHNpemVGYWN0b3I6IDAuNjgsXG4gICAgICAgIHRhcmdldFJhdGlvOiAnMToxJyxcbiAgICAgICAgaW5pdGlhbFJhdGlvOiAnMToxJyxcbiAgICAgICAgaW5pdGlhbEFuZ2xlOiAwLFxuICAgICAgICBhY2NlbnRDb2xvcjogMHhmYmJmMjQsXG4gICAgICAgIGxvY2tlZEluaXRpYWxseTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHJhcF9jJyxcbiAgICAgICAgbmFtZTogJ1dvcmxkIGMnLFxuICAgICAgICBzcHJpdGVLZXk6ICdwbGFuZXRfdHJhcHBpc3QnLFxuICAgICAgICBvcmJpdFJhZGl1c0ZhY3RvcjogMC41MixcbiAgICAgICAgc2l6ZUZhY3RvcjogMC43OCxcbiAgICAgICAgdGFyZ2V0UmF0aW86ICc1OjQnLFxuICAgICAgICBpbml0aWFsUmF0aW86ICdjaGFvdGljJyxcbiAgICAgICAgaW5pdGlhbENoYW90aWNTcGVlZDogMC45MSxcbiAgICAgICAgaW5pdGlhbEFuZ2xlOiBNYXRoLlBJICogMC42NSxcbiAgICAgICAgYWNjZW50Q29sb3I6IDB4ZjQ3MmI2LFxuICAgICAgICBsb2NrZWRJbml0aWFsbHk6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0cmFwX2QnLFxuICAgICAgICBuYW1lOiAnV29ybGQgZCcsXG4gICAgICAgIHNwcml0ZUtleTogJ3BsYW5ldF9wbHV0bycsXG4gICAgICAgIG9yYml0UmFkaXVzRmFjdG9yOiAwLjcxLFxuICAgICAgICBzaXplRmFjdG9yOiAwLjc2LFxuICAgICAgICB0YXJnZXRSYXRpbzogJzQ6MycsXG4gICAgICAgIGluaXRpYWxSYXRpbzogJ2NoYW90aWMnLFxuICAgICAgICBpbml0aWFsQ2hhb3RpY1NwZWVkOiAwLjYxLFxuICAgICAgICBpbml0aWFsQW5nbGU6IE1hdGguUEkgKiAxLjM1LFxuICAgICAgICBhY2NlbnRDb2xvcjogMHhhNzhiZmEsXG4gICAgICAgIGxvY2tlZEluaXRpYWxseTogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RyYXBfZScsXG4gICAgICAgIG5hbWU6ICdXb3JsZCBlJyxcbiAgICAgICAgc3ByaXRlS2V5OiAncGxhbmV0X25lcHR1bmUnLFxuICAgICAgICBvcmJpdFJhZGl1c0ZhY3RvcjogMC45LFxuICAgICAgICBzaXplRmFjdG9yOiAwLjg0LFxuICAgICAgICB0YXJnZXRSYXRpbzogJzg6NScsXG4gICAgICAgIGluaXRpYWxSYXRpbzogJ2NoYW90aWMnLFxuICAgICAgICBpbml0aWFsQ2hhb3RpY1NwZWVkOiAwLjQ5LFxuICAgICAgICBpbml0aWFsQW5nbGU6IE1hdGguUEkgKiAxLjg1LFxuICAgICAgICBhY2NlbnRDb2xvcjogMHhmYjcxODUsXG4gICAgICAgIGxvY2tlZEluaXRpYWxseTogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUE9QVVBfTEVTU09OUzogUmVjb3JkPHN0cmluZywgUG9wdXBMZXNzb24+ID0ge1xuICByZXNvbmFuY2VfYmFzaWNzOiB7XG4gICAgaWQ6ICdyZXNvbmFuY2VfYmFzaWNzJyxcbiAgICBraWNrZXI6ICdBc3Ryb25vbXkgQ29uY2VwdCcsXG4gICAgdGl0bGU6ICdXaGF0IElzIE9yYml0YWwgUmVzb25hbmNlPycsXG4gICAgZW1ibGVtOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3BsdXRvLnBuZycsXG4gICAgYm9keUh0bWw6XG4gICAgICAnPHN0cm9uZz5PcmJpdGFsIFJlc29uYW5jZTwvc3Ryb25nPiBoYXBwZW5zIHdoZW4gdHdvIHdvcmxkcyBwdWxsIG9uIGVhY2ggb3RoZXIgd2l0aCBncmF2aXR5IG9uIGEgcmVndWxhciwgcmVwZWF0aW5nIGJlYXQgXHUyMDE0IGp1c3QgbGlrZSBnaXZpbmcgYSBmcmllbmQgb24gYSBwbGF5Z3JvdW5kIHN3aW5nIGEgZ2VudGxlIHB1c2ggYXQgdGhlIGV4YWN0IHNhbWUgbW9tZW50IGVhY2ggc3dpbmcuPGJyLz48YnIvPlBsdXRvXHUyMDE5cyBvdmFsIHBhdGggYWN0dWFsbHkgY3Jvc3NlcyBOZXB0dW5lXHUyMDE5cyBvcmJpdCwgeWV0IHRoZXkgPHN0cm9uZz5uZXZlciBjb2xsaWRlPC9zdHJvbmc+IGJlY2F1c2UgTmVwdHVuZSBmaW5pc2hlcyA8c3Ryb25nPjMgbGFwczwvc3Ryb25nPiBmb3IgZXZlcnkgPHN0cm9uZz4yIGxhcHM8L3N0cm9uZz4gUGx1dG8gbWFrZXMgKGEgPHN0cm9uZz4zOjIgaW50ZWdlciByYXRpbzwvc3Ryb25nPikuJyxcbiAgICBjYWxsb3V0SHRtbDpcbiAgICAgICc8c3Ryb25nPkhvdyB0byBQbGF5Ojwvc3Ryb25nPiBQaWNrIHRoZSBtYXRjaGluZyA8c3Ryb25nPlR1bmluZyBGb3JrPC9zdHJvbmc+IGF0IHRoZSBib3R0b20sIHRhcCB0aGUgd29iYmxpbmcgcGxhbmV0LCB0aGVuIHRhcCBpdCByaWdodCBhcyB0aGUgPHN0cm9uZz5Db3NtaWMgUGVuZHVsdW08L3N0cm9uZz4gc3dpbmdzIHRocm91Z2ggdGhlIGdvbGQgc3RhciBhdCB0aGUgY2VudGVyIScsXG4gICAgYnV0dG9uTGFiZWw6ICdMZXRcdTIwMTlzIFR1bmUgdGhlIE9yYml0cyEnLFxuICB9LFxuICBpbnRlZ2VyX3JhdGlvczoge1xuICAgIGlkOiAnaW50ZWdlcl9yYXRpb3MnLFxuICAgIGtpY2tlcjogJ01hdGggTWVldHMgTXVzaWMnLFxuICAgIHRpdGxlOiAnSW50ZWdlciBSYXRpb3MgPSBNdXNpY2FsIENob3JkcycsXG4gICAgZW1ibGVtOiAnYXNzZXRzL3Nwcml0ZXMvdHVuaW5nX2ZvcmsucG5nJyxcbiAgICBib2R5SHRtbDpcbiAgICAgICdBbiA8c3Ryb25nPkludGVnZXIgUmF0aW88L3N0cm9uZz4gaXMgYSBzaW1wbGUgY29tcGFyaXNvbiBvZiB3aG9sZSBudW1iZXJzLCBsaWtlIDxzdHJvbmc+MzoyPC9zdHJvbmc+IG9yIDxzdHJvbmc+MjoxPC9zdHJvbmc+LiBXaGVuIGd1aXRhciBzdHJpbmdzIG9yIHBpYW5vIGhhbW1lcnMgdmlicmF0ZSBpbiBzaW1wbGUgd2hvbGUtbnVtYmVyIHJhdGlvcywgb3VyIGVhcnMgaGVhciBwbGVhc2FudCBtdXNpY2FsIGNob3JkcyE8YnIvPjxici8+SW4gc3BhY2UsIG9yYml0cyBsb2NrZWQgaW4gYSA8c3Ryb25nPjM6MiByYXRpbzwvc3Ryb25nPiBmb3JtIGEgbXVzaWNhbCA8c3Ryb25nPlBlcmZlY3QgRmlmdGg8L3N0cm9uZz4sIGFuZCBhIDxzdHJvbmc+MjoxIHJhdGlvPC9zdHJvbmc+IGZvcm1zIGFuIDxzdHJvbmc+T2N0YXZlPC9zdHJvbmc+LicsXG4gICAgY2FsbG91dEh0bWw6XG4gICAgICAnPHN0cm9uZz5XYXRjaCB0aGUgV2F2ZSBSaW5nOjwvc3Ryb25nPiBBcyBzdGFiaWxpdHkgcmlzZXMsIHRoZSBjZW50cmFsIHdhdmUgcmluZyBnbG93cyBicmlnaHRlciBhbmQgc21vb3RoIG11c2ljYWwgcGV0YWxzIGFwcGVhci4gTWlzc2luZyBhIGJlYXQgcmlwcGxlcyBpdCB3aXRoIHJlZCBzdGF0aWMhJyxcbiAgICBidXR0b25MYWJlbDogJ0dvdCBJdCEnLFxuICB9LFxuICBnYWxpbGVhbl9jaGFpbjoge1xuICAgIGlkOiAnZ2FsaWxlYW5fY2hhaW4nLFxuICAgIGtpY2tlcjogJ1JlYWwgU29sYXIgU3lzdGVtJyxcbiAgICB0aXRsZTogJ0p1cGl0ZXJcdTIwMTlzIDE6Mjo0IE1vb24gQ2xvY2t3b3JrJyxcbiAgICBlbWJsZW06ICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfanVwaXRlci5wbmcnLFxuICAgIGJvZHlIdG1sOlxuICAgICAgJ0Fyb3VuZCBKdXBpdGVyLCB0aHJlZSBodWdlIG1vb25zIGRhbmNlIGluIGEgdHJpcGxlIGxvY2sgY2FsbGVkIGEgPHN0cm9uZz5MYXBsYWNlIFJlc29uYW5jZTwvc3Ryb25nPi4gRm9yIGV2ZXJ5IDxzdHJvbmc+MSBsYXA8L3N0cm9uZz4gb2YgR2FueW1lZGUsIEV1cm9wYSBtYWtlcyA8c3Ryb25nPjIgbGFwczwvc3Ryb25nPiwgYW5kIHZvbGNhbmljIElvIG1ha2VzIDxzdHJvbmc+NCBsYXBzPC9zdHJvbmc+Ljxici8+PGJyLz5CZWNhdXNlIHRoZXkgbWVldCBhdCBwcmVkaWN0YWJsZSBzcG90cywgdGhleSBuZXZlciBhbGwgbGluZSB1cCBvbiB0aGUgc2FtZSBzaWRlIGF0IG9uY2UhJyxcbiAgICBjYWxsb3V0SHRtbDpcbiAgICAgICc8c3Ryb25nPllvdXIgR29hbDo8L3N0cm9uZz4gQXNzaWduIHRoZSA8c3Ryb25nPjI6MTwvc3Ryb25nPiBmb3JrIHRvIEV1cm9wYSBhbmQgdGhlIDxzdHJvbmc+NDoxPC9zdHJvbmc+IGZvcmsgdG8gSW8sIHRoZW4gdGFwIGVhY2ggbW9vbiBvbiBiZWF0IHdpdGggdGhlIHBlbmR1bHVtIHRvIGxvY2sgdGhlIGhhcm1vbnkuJyxcbiAgICBidXR0b25MYWJlbDogJ1N0YWJpbGl6ZSB0aGUgTW9vbnMhJyxcbiAgfSxcbiAgdHVuaW5nX2ZvcmtzX2d1aWRlOiB7XG4gICAgaWQ6ICd0dW5pbmdfZm9ya3NfZ3VpZGUnLFxuICAgIGtpY2tlcjogJ05ldyBJbnN0cnVtZW50IFVubG9ja2VkJyxcbiAgICB0aXRsZTogJ1VzaW5nIFJlc29uYW50IFR1bmluZyBGb3JrcycsXG4gICAgZW1ibGVtOiAnYXNzZXRzL3Nwcml0ZXMvdHVuaW5nX2ZvcmsucG5nJyxcbiAgICBib2R5SHRtbDpcbiAgICAgICdSZWFsIGFzdHJvbm9tZXJzIGFuZCBtdXNpY2lhbnMgYm90aCB1c2UgPHN0cm9uZz5mcmVxdWVuY3kgcmF0aW9zPC9zdHJvbmc+IHRvIHNwb3QgaGlkZGVuIHBhdHRlcm5zLiBZb3VyIG5ld2x5IHVubG9ja2VkIDxzdHJvbmc+NDozIChQZXJmZWN0IEZvdXJ0aCk8L3N0cm9uZz4gYW5kIDxzdHJvbmc+NTo0IChNYWpvciBUaGlyZCk8L3N0cm9uZz4gdHVuaW5nIGZvcmtzIGxldCB5b3UgbG9jayB0cmlja2llciBtdWx0aS13b3JsZCBzeXN0ZW1zLjxici8+PGJyLz5Mb29rIGF0IGVhY2ggd29iYmxpbmcgbW9vblx1MjAxOXMgYmFkZ2UgdG8gc2VlIHdoaWNoIHdob2xlLW51bWJlciByYXRpbyBpdCBuZWVkcy4nLFxuICAgIGNhbGxvdXRIdG1sOlxuICAgICAgJzxzdHJvbmc+VGlwOjwvc3Ryb25nPiBDbGljayBhIFR1bmluZyBGb3JrIGZpcnN0LCB0aGVuIGNsaWNrIHRoZSBwbGFuZXQgdGhhdCBuZWVkcyBpdCBcdTIwMTQgb3IgY2xpY2sgYSBwbGFuZXQgdG8gc2VsZWN0IGl0IGFuZCBwcmVzcyBpdHMgbWF0Y2hpbmcgVHVuaW5nIEZvcmshJyxcbiAgICBidXR0b25MYWJlbDogJ0JlZ2luIFR1bmluZyEnLFxuICB9LFxuICB0cmFwcGlzdF9zeW1waG9ueToge1xuICAgIGlkOiAndHJhcHBpc3Rfc3ltcGhvbnknLFxuICAgIGtpY2tlcjogJ0RlZXAgU3BhY2UgRGlzY292ZXJ5JyxcbiAgICB0aXRsZTogJ1RoZSBUUkFQUElTVC0xIEV4b3BsYW5ldCBDaGFpbicsXG4gICAgZW1ibGVtOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3RyYXBwaXN0LnBuZycsXG4gICAgYm9keUh0bWw6XG4gICAgICAnNDAgbGlnaHQteWVhcnMgYXdheSwgc2V2ZW4gRWFydGgtc2l6ZWQgcGxhbmV0cyBvcmJpdCBhIHRpbnkgcmVkIHN0YXIgY2FsbGVkIDxzdHJvbmc+VFJBUFBJU1QtMTwvc3Ryb25nPi4gRXZlcnkgc2luZ2xlIHBsYW5ldCBpcyBsaW5rZWQgaW4gdGhlIGxvbmdlc3Qga25vd24gb3JiaXRhbCByZXNvbmFuY2UgY2hhaW4gaW4gdGhlIHVuaXZlcnNlICh1c2luZyA8c3Ryb25nPjg6NTwvc3Ryb25nPiwgPHN0cm9uZz41OjQ8L3N0cm9uZz4sIDxzdHJvbmc+NDozPC9zdHJvbmc+LCBhbmQgPHN0cm9uZz4zOjI8L3N0cm9uZz4pITxici8+PGJyLz5Bc3Ryb25vbWVycyBsaXRlcmFsbHkgdHVybmVkIFRSQVBQSVNULTFcdTIwMTlzIG9yYml0cyBpbnRvIG11c2ljIHRvIHN0dWR5IGhvdyB0aGUgc3lzdGVtIHN0YXllZCBwZWFjZWZ1bCBmb3IgYmlsbGlvbnMgb2YgeWVhcnMuJyxcbiAgICBjYWxsb3V0SHRtbDpcbiAgICAgICc8c3Ryb25nPkZpbmFsIENoYWxsZW5nZTo8L3N0cm9uZz4gVHVuZSBXb3JsZHMgYywgZCwgYW5kIGUgdG8gdGhlaXIgdGFyZ2V0IHJhdGlvcyBhbmQgdGFwIHRoZW0gb24gYmVhdCBiZWZvcmUgc3RhYmlsaXR5IGNvbGxhcHNlcyEnLFxuICAgIGJ1dHRvbkxhYmVsOiAnUGxheSB0aGUgU3ltcGhvbnkhJyxcbiAgfSxcbiAgY2hhb3NfZWplY3Rpb246IHtcbiAgICBpZDogJ2NoYW9zX2VqZWN0aW9uJyxcbiAgICBraWNrZXI6ICdHcmF2aXRhdGlvbmFsIENoYW9zJyxcbiAgICB0aXRsZTogJ1doeSBVbnN0YWJsZSBPcmJpdHMgRWplY3QnLFxuICAgIGVtYmxlbTogJ2Fzc2V0cy9zcHJpdGVzL21vb25faW8ucG5nJyxcbiAgICBib2R5SHRtbDpcbiAgICAgICdXaGVuIHR3byBvcmJpdHMgZG9uXHUyMDE5dCBtYXRjaCBhIGNsZWFuIHdob2xlLW51bWJlciByYXRpbyBcdTIwMTQgb3Igd2hlbiByZXBlYXRlZCBtaXN0aW1lZCB0dWdzIHNoYWtlIHRoZSBzeXN0ZW0gXHUyMDE0IGdyYXZpdHkgcHVsbHMgcmFuZG9tbHkgaW5zdGVhZCBvZiByaHl0aG1pY2FsbHkuIFRoYXQgYnVpbGR1cCBvZiBtaXNtYXRjaGVkIHR1Z3MgY2FuIGZsaW5nIGEgbW9vbiByaWdodCBvdXQgb2YgaXRzIG9yYml0IScsXG4gICAgY2FsbG91dEh0bWw6XG4gICAgICAnPHN0cm9uZz5UcnkgQWdhaW46PC9zdHJvbmc+IFNlbGVjdCB0aGUgdGFyZ2V0IFR1bmluZyBGb3JrIGVhcmx5IHNvIHRoZSBwbGFuZXQgc3RvcHMgd29iYmxpbmcsIHRoZW4gdGFwIHJpZ2h0IHdoZW4gdGhlIHBlbmR1bHVtIGNyb3NzZXMgdGhlIGdvbGQgc3Rhci4nLFxuICAgIGJ1dHRvbkxhYmVsOiAnVHJ5IEFnYWluJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBBcnJheTx7IHRlcm06IHN0cmluZzsgZGVmOiBzdHJpbmcgfT4gPSBbXG4gIHtcbiAgICB0ZXJtOiAnT3JiaXRhbCBSZXNvbmFuY2UnLFxuICAgIGRlZjogJ1doZW4gdHdvIG9yYml0aW5nIHdvcmxkcyBleGVydCByZWd1bGFyLCByZXBlYXRpbmcgZ3Jhdml0YXRpb25hbCB0dWdzIG9uIGVhY2ggb3RoZXIsIGxvY2tpbmcgdGhlaXIgb3JiaXRhbCBwZXJpb2RzIGludG8gYSBzdGVhZHkgcGF0dGVybi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0ludGVnZXIgUmF0aW8gKFdob2xlLU51bWJlciBSYXRpbyknLFxuICAgIGRlZjogJ0Egc2ltcGxlIGZyYWN0aW9uIG1hZGUgb2Ygd2hvbGUgbnVtYmVycywgbGlrZSAzOjIgb3IgMjoxLiBOZXB0dW5lIGNvbXBsZXRlcyAzIG9yYml0cyBmb3IgZXZlcnkgMiBvcmJpdHMgb2YgUGx1dG8uJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDb25qdW5jdGlvbicsXG4gICAgZGVmOiAnVGhlIG1vbWVudCB0d28gb3JiaXRpbmcgYm9kaWVzIHBhc3MgY2xvc2VzdCB0byBlYWNoIG90aGVyIGFsb25nIHRoZSBzYW1lIGxpbmUgZnJvbSB0aGVpciBzdGFyLiBSZXNvbmFudCB3b3JsZHMgYWx3YXlzIGhhdmUgY29uanVuY3Rpb25zIGF0IHNhZmUsIHJlcGVhdGluZyBwb2ludHMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdIYXJtb25pYyBJbnRlcnZhbCcsXG4gICAgZGVmOiAnVGhlIG11c2ljYWwgZGlzdGFuY2UgYmV0d2VlbiB0d28gbm90ZXMgd2hvc2UgZnJlcXVlbmNpZXMgc2hhcmUgYSBzaW1wbGUgcmF0aW86IDI6MSBpcyBhbiBPY3RhdmUsIDM6MiBpcyBhIFBlcmZlY3QgRmlmdGgsIDQ6MyBpcyBhIFBlcmZlY3QgRm91cnRoLCBhbmQgNTo0IGlzIGEgTWFqb3IgVGhpcmQuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdMYXBsYWNlIFJlc29uYW5jZSAoMToyOjQpJyxcbiAgICBkZWY6ICdBIHRocmVlLWJvZHkgcmVzb25hbmNlIGRpc2NvdmVyZWQgYXJvdW5kIEp1cGl0ZXI6IEdhbnltZWRlICgxIGxhcCksIEV1cm9wYSAoMiBsYXBzKSwgYW5kIElvICg0IGxhcHMpIHN0YXkgbG9ja2VkIHRvZ2V0aGVyIGxpa2UgbWVzaGluZyBjbG9jayBnZWFycy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0dyYXZpdGF0aW9uYWwgQ2hhb3MnLFxuICAgIGRlZjogJ1VucHJlZGljdGFibGUgdHVncyBmcm9tIG1pc21hdGNoZWQgb3JiaXRzIHRoYXQgbWFrZSBwYXRocyB3b2JibGUgd2lsZGx5IGFuZCBjYW4gZXZlbnR1YWxseSBlamVjdCBhIG1vb24gb3IgcGxhbmV0IGZyb20gdGhlIHN5c3RlbS4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IFRVTklOR19GT1JLUyB9IGZyb20gJy4uL2RhdGEvcmVzb25hbmNlcyc7XG5pbXBvcnQgeyBSYXRpb0lkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBST09UX0ZSRVEgPSAyNjEuNjM7IC8vIEM0XG5cbmludGVyZmFjZSBQYWRWb2ljZSB7XG4gIG9zYzE6IE9zY2lsbGF0b3JOb2RlO1xuICBvc2MyOiBPc2NpbGxhdG9yTm9kZTtcbiAgZ2FpbjogR2Fpbk5vZGU7XG4gIHJhdGlvSWQ6IFJhdGlvSWQ7XG59XG5cbi8qKlxuICogUmljaCBXZWIgQXVkaW8gb3JjaGVzdHJhbCAmIG11c2ljLWJveCBzeW50aGVzaXplciBsYXllcmVkIG92ZXJcbiAqIEBwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8gZm9yIGFtYmllbnQgY29zbWljIEJHTSwgaGFybW9uaWMgY2hvcmQgc3dlbGxzLFxuICogY2VsZXN0YSBiZWF0IGNoaW1lcywgYW5kIGRpc2NvcmRhbnQgc3RhdGljIGNsYXNoZXMuXG4gKi9cbmV4cG9ydCBjbGFzcyBIYXJtb255U3ludGgge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBhZE1hc3RlcjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYWRGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYWRWb2ljZXM6IE1hcDxSYXRpb0lkLCBQYWRWb2ljZT4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgbGFzdFN0YWJpbGl0eSA9IDAuNTtcbiAgcHJpdmF0ZSBhY3RpdmVSYXRpb3NLZXkgPSAnJztcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjg1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdvcmJpdGFsX3Jlc29uYW5jZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDI1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgY29zbWljX2JnbTogJ2Fzc2V0cy9hdWRpby9jb3NtaWNfYmdtLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnY29zbWljX2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmVuc3VyZVBhZEJ1cygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdjb3NtaWNfYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjQsIGZhZGVNczogMTIwMCB9KTtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVBhZEJ1cygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4R2FpbiA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLnBhZE1hc3RlcikgcmV0dXJuO1xuXG4gICAgdGhpcy5wYWRGaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgdGhpcy5wYWRGaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICB0aGlzLnBhZEZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA2NTA7XG4gICAgdGhpcy5wYWRGaWx0ZXIuUS52YWx1ZSA9IDAuOTtcblxuICAgIHRoaXMucGFkTWFzdGVyID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICB0aGlzLnBhZE1hc3Rlci5nYWluLnZhbHVlID0gMC4wMDAxO1xuXG4gICAgdGhpcy5wYWRGaWx0ZXIuY29ubmVjdCh0aGlzLnBhZE1hc3Rlcik7XG4gICAgdGhpcy5wYWRNYXN0ZXIuY29ubmVjdChzZnhHYWluKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBVcGRhdGVzIHRoZSBzdXN0YWluZWQgb3JjaGVzdHJhbCBoYXJtb25pYyBjaG9yZCBzbyBpdCBzd2VsbHMgaW4gcmljaG5lc3NcbiAgICogYW5kIGJyaWdodG5lc3MgYXMgc3RhYmlsaXR5IHJpc2VzLCBhbmQgZGltcyB3aGVuIHN0YWJpbGl0eSBmYWxscy5cbiAgICovXG4gIHVwZGF0ZUhhcm1vbmljUGFkKHJhdGlvczogUmF0aW9JZFtdLCBzdGFiaWxpdHkwMTogbnVtYmVyLCBpc1BsYXlpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgaWYgKCFjdHggfHwgIXRoaXMucGFkTWFzdGVyIHx8ICF0aGlzLnBhZEZpbHRlcikgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNsYW1wZWRTdGFiID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgc3RhYmlsaXR5MDEpKTtcbiAgICB0aGlzLmxhc3RTdGFiaWxpdHkgPSBjbGFtcGVkU3RhYjtcblxuICAgIGNvbnN0IHVuaXF1ZVJhdGlvcyA9IEFycmF5LmZyb20obmV3IFNldChyYXRpb3MpKS5zb3J0KCk7XG4gICAgY29uc3Qga2V5ID0gdW5pcXVlUmF0aW9zLmpvaW4oJywnKTtcblxuICAgIGlmIChrZXkgIT09IHRoaXMuYWN0aXZlUmF0aW9zS2V5KSB7XG4gICAgICB0aGlzLmFjdGl2ZVJhdGlvc0tleSA9IGtleTtcbiAgICAgIC8vIFJlbW92ZSB2b2ljZXMgbm8gbG9uZ2VyIGFjdGl2ZVxuICAgICAgZm9yIChjb25zdCBbcmF0aW9JZCwgdm9pY2VdIG9mIHRoaXMucGFkVm9pY2VzLmVudHJpZXMoKSkge1xuICAgICAgICBpZiAoIXVuaXF1ZVJhdGlvcy5pbmNsdWRlcyhyYXRpb0lkKSkge1xuICAgICAgICAgIHZvaWNlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMobm93KTtcbiAgICAgICAgICB2b2ljZS5nYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMDAwMSwgbm93LCAwLjE4KTtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdm9pY2Uub3NjMS5zdG9wKG5vdyArIDAuNjUpO1xuICAgICAgICAgICAgdm9pY2Uub3NjMi5zdG9wKG5vdyArIDAuNjUpO1xuICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgLy8gYWxyZWFkeSBzdG9wcGVkXG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMucGFkVm9pY2VzLmRlbGV0ZShyYXRpb0lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgLy8gQWRkIG5ldyB2b2ljZXNcbiAgICAgIGZvciAoY29uc3QgcmF0aW9JZCBvZiB1bmlxdWVSYXRpb3MpIHtcbiAgICAgICAgaWYgKHRoaXMucGFkVm9pY2VzLmhhcyhyYXRpb0lkKSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGRlZiA9IFRVTklOR19GT1JLU1tyYXRpb0lkXTtcbiAgICAgICAgaWYgKCFkZWYpIGNvbnRpbnVlO1xuICAgICAgICAvLyBLZWVwIHBhZCBpbiB3YXJtIG9yY2hlc3RyYWwgcmVnaXN0ZXIgKG9jdGF2ZSBiZWxvdyBoaWdoIDQ6MSlcbiAgICAgICAgbGV0IGZyZXEgPSBST09UX0ZSRVEgKiBkZWYuZnJlcVJhdGlvO1xuICAgICAgICBpZiAoZnJlcSA+IDYwMCkgZnJlcSAqPSAwLjU7XG5cbiAgICAgICAgY29uc3Qgb3NjMSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBvc2MxLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBvc2MyLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIG9zYzEuZnJlcXVlbmN5LnZhbHVlID0gZnJlcTtcbiAgICAgICAgb3NjMi5mcmVxdWVuY3kudmFsdWUgPSBmcmVxICogMS4wMDM7IC8vIGdlbnRsZSBvcmNoZXN0cmFsIGNob3J1c1xuXG4gICAgICAgIGNvbnN0IHZHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgdkdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDAwMTtcbiAgICAgICAgdkdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4xMSAvIE1hdGgubWF4KDEsIE1hdGguc3FydCh1bmlxdWVSYXRpb3MubGVuZ3RoKSksIG5vdywgMC4yNSk7XG5cbiAgICAgICAgb3NjMS5jb25uZWN0KHZHYWluKTtcbiAgICAgICAgb3NjMi5jb25uZWN0KHZHYWluKTtcbiAgICAgICAgdkdhaW4uY29ubmVjdCh0aGlzLnBhZEZpbHRlcik7XG4gICAgICAgIG9zYzEuc3RhcnQobm93KTtcbiAgICAgICAgb3NjMi5zdGFydChub3cpO1xuXG4gICAgICAgIHRoaXMucGFkVm9pY2VzLnNldChyYXRpb0lkLCB7IG9zYzEsIG9zYzIsIGdhaW46IHZHYWluLCByYXRpb0lkIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldEdhaW4gPSBpc1BsYXlpbmcgJiYgdW5pcXVlUmF0aW9zLmxlbmd0aCA+IDAgPyAwLjA0ICsgY2xhbXBlZFN0YWIgKiAwLjI0IDogMC4wMDAxO1xuICAgIGNvbnN0IHRhcmdldEN1dG9mZiA9IDM4MCArIGNsYW1wZWRTdGFiICogMjIwMDtcbiAgICB0aGlzLnBhZE1hc3Rlci5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHYWluLCBub3csIDAuMTgpO1xuICAgIHRoaXMucGFkRmlsdGVyLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0Q3V0b2ZmLCBub3csIDAuMik7XG4gIH1cblxuICAvKiogU29mdCBicmFzcyBlc2NhcGVtZW50IHRpY2sgb24gcGVuZHVsdW0gY2VudGVyIGNyb3NzaW5nICovXG4gIHBsYXlQZW5kdWx1bVRpY2soYWNjZW50OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYWNjZW50ID8gODgwIDogNjYwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShhY2NlbnQgPyA0NDAgOiAzMzAsIG5vdyArIDAuMDM1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShhY2NlbnQgPyAwLjA4IDogMC4wNDUsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjA0NSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNSk7XG4gIH1cblxuICAvKiogV2FybSBtdXNpYy1ib3ggY2VsZXN0YSBjaGltZSB3aGVuIGhpdHRpbmcgYSBiZWF0IG9yIGxvY2tpbmcgYSByZXNvbmFuY2UgKi9cbiAgcGxheUhhcm1vbnlDaGltZShyYXRpb0lkOiBSYXRpb0lkLCBxdWFsaXR5OiAncGVyZmVjdCcgfCAnZ29vZCcgfCAnY29uanVuY3Rpb24nKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcblxuICAgIGNvbnN0IGRlZiA9IFRVTklOR19GT1JLU1tyYXRpb0lkXSA/PyBUVU5JTkdfRk9SS1NbJzE6MSddO1xuICAgIGxldCBiYXNlRnJlcSA9IFJPT1RfRlJFUSAqIGRlZi5mcmVxUmF0aW87XG4gICAgaWYgKGJhc2VGcmVxID4gOTAwKSBiYXNlRnJlcSAqPSAwLjU7XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgdm9sdW1lID0gcXVhbGl0eSA9PT0gJ3BlcmZlY3QnID8gMC4yMiA6IHF1YWxpdHkgPT09ICdnb29kJyA/IDAuMTUgOiAwLjA3O1xuICAgIGNvbnN0IGRlY2F5ID0gcXVhbGl0eSA9PT0gJ3BlcmZlY3QnID8gMS4xNSA6IHF1YWxpdHkgPT09ICdnb29kJyA/IDAuOCA6IDAuNTU7XG5cbiAgICAvLyBGdW5kYW1lbnRhbCArIGJlbGwgb3ZlcnRvbmVcbiAgICBjb25zdCBmcmVxcyA9IHF1YWxpdHkgPT09ICdwZXJmZWN0JyA/IFtiYXNlRnJlcSwgYmFzZUZyZXEgKiAyLCBiYXNlRnJlcSAqIDEuNV0gOiBbYmFzZUZyZXEsIGJhc2VGcmVxICogMl07XG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGlkeCA9PT0gMCA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIG5vdyk7XG5cbiAgICAgIGNvbnN0IGFtcCA9IGlkeCA9PT0gMCA/IHZvbHVtZSA6IHZvbHVtZSAqIChpZHggPT09IDEgPyAwLjM1IDogMC4yMik7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGFtcCwgbm93ICsgMC4wMTIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkZWNheSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyBkZWNheSArIDAuMDQpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIFBsYXkgYSBmdWxsIGhhcm1vbmljIGNob3JkIHByZXZpZXcgKGZvciB0dW5pbmcgZm9yayBzZWxlY3Rpb24gJiB1bmxvY2tzKSAqL1xuICBwbGF5Q2hvcmRQcmV2aWV3KHJhdGlvSWQ6IFJhdGlvSWQpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9jaygpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0KSByZXR1cm47XG5cbiAgICBjb25zdCBkZWYgPSBUVU5JTkdfRk9SS1NbcmF0aW9JZF07XG4gICAgaWYgKCFkZWYpIHJldHVybjtcbiAgICBjb25zdCBub3RlcyA9IFtST09UX0ZSRVEsIFJPT1RfRlJFUSAqIGRlZi5mcmVxUmF0aW9dO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gbm93ICsgaSAqIDAuMDg7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEgPiA5MDAgPyBmcmVxICogMC41IDogZnJlcSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHN0YXJ0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0ICsgMS4wKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgMS4wNSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogRGlzY29yZGFudCByZWQtc3RhdGljIGJ1cnN0ICYgdHJpdG9uZSBjbGFzaCB3aGVuIGEgYmVhdCBpcyBtaXNzZWQgb3IgbW9vbiBkZXN0YWJpbGl6ZXMgKi9cbiAgcGxheURpc2NvcmRhbnRDbGFzaChzZXZlcml0eTogJ21pc3MnIHwgJ2VqZWN0Jyk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0KSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgZHVyID0gc2V2ZXJpdHkgPT09ICdlamVjdCcgPyAwLjY1IDogMC4yNDtcblxuICAgIC8vIDEuIEZpbHRlcmVkIHN0YXRpYyBub2lzZSBidXJzdFxuICAgIGNvbnN0IGJ1ZkxlbiA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiBkdXIpO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmTGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZkxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgtaSAvIChidWZMZW4gKiAwLjQ1KSk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IHNldmVyaXR5ID09PSAnZWplY3QnID8gOTAwIDogMTQwMDtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuNjtcblxuICAgIGNvbnN0IG5HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBuR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHNldmVyaXR5ID09PSAnZWplY3QnID8gMC4yNCA6IDAuMTQsIG5vdyk7XG4gICAgbkdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgZHVyKTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChuR2Fpbik7XG4gICAgbkdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuXG4gICAgLy8gMi4gRGV0dW5lZCB0cml0b25lIHNhd3Rvb3RoIGNsYXNoXG4gICAgY29uc3QgY2xhc2hGcmVxcyA9IHNldmVyaXR5ID09PSAnZWplY3QnID8gWzE4NSwgMjYxLjYzLCAyNzcuMThdIDogWzIzMy4wOCwgMzI5LjYzXTtcbiAgICBjbGFzaEZyZXFzLmZvckVhY2goKGYpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93KTtcbiAgICAgIGlmIChzZXZlcml0eSA9PT0gJ2VqZWN0Jykge1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZiAqIDAuNDUsIG5vdyArIGR1cik7XG4gICAgICB9XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoc2V2ZXJpdHkgPT09ICdlamVjdCcgPyAwLjEgOiAwLjA3NSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgZHVyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyBkdXIgKyAwLjAzKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBDZWxlYnJhdGlvbiBhcnBlZ2dpbyBvbiBzdGFnZSBjbGVhciAvIHR1bmluZyBmb3JrIHVubG9jayAqL1xuICBwbGF5VmljdG9yeUZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcblxuICAgIGNvbnN0IGFycGVnZ2lvID0gWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNTIzLjI1LCA2NTkuMjVdO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBhcnBlZ2dpby5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gbm93ICsgaWR4ICogMC4wOTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHN0YXJ0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydCArIDAuODUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjkpO1xuICAgIH0pO1xuICB9XG5cbiAgZ2V0TGFzdFN0YWJpbGl0eSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmxhc3RTdGFiaWxpdHk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgRk9SS19PUkRFUiwgVFVOSU5HX0ZPUktTIH0gZnJvbSAnLi4vZGF0YS9yZXNvbmFuY2VzJztcbmltcG9ydCB7IFJhdGlvSWQsIFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdvcmJpdGFsX3Jlc29uYW5jZV9zYXZlX3YxJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRTYXZlKCk6IFNhdmVEYXRhIHtcbiAgY29uc3QgZGVmYXVsdEZvcmtzID0gRk9SS19PUkRFUi5maWx0ZXIoKGlkKSA9PiBUVU5JTkdfRk9SS1NbaWRdLnVubG9ja2VkQnlEZWZhdWx0KTtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogMCxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gICAgaGlnaGVzdFN0YWdlQ2xlYXJlZDogLTEsXG4gICAgdW5sb2NrZWRGb3JrczogZGVmYXVsdEZvcmtzLFxuICAgIHNlZW5MZXNzb25zOiBbXSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgZmFsbGJhY2sgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBmYWxsYmFjayk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gZmFsbGJhY2s7XG5cbiAgY29uc3QgdmFsaWRGb3JrcyA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkRm9ya3MpXG4gICAgPyAocmF3LnVubG9ja2VkRm9ya3MuZmlsdGVyKChmKTogZiBpcyBSYXRpb0lkID0+IGYgaW4gVFVOSU5HX0ZPUktTKSBhcyBSYXRpb0lkW10pXG4gICAgOiBmYWxsYmFjay51bmxvY2tlZEZvcmtzO1xuXG4gIC8vIEVuc3VyZSBkZWZhdWx0IGZvcmtzIGFyZSBhbHdheXMgcHJlc2VudFxuICBjb25zdCBtZXJnZWRGb3JrcyA9IEFycmF5LmZyb20obmV3IFNldChbLi4uZmFsbGJhY2sudW5sb2NrZWRGb3JrcywgLi4udmFsaWRGb3Jrc10pKTtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihyYXcudHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgIGhpZ2hlc3RTdGFnZUNsZWFyZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaGVzdFN0YWdlQ2xlYXJlZClcbiAgICAgID8gTWF0aC5tYXgoLTEsIE51bWJlcihyYXcuaGlnaGVzdFN0YWdlQ2xlYXJlZCkpXG4gICAgICA6IC0xLFxuICAgIHVubG9ja2VkRm9ya3M6IG1lcmdlZEZvcmtzLFxuICAgIHNlZW5MZXNzb25zOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuTGVzc29ucylcbiAgICAgID8gcmF3LnNlZW5MZXNzb25zLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgKTtcbn1cbiIsICJpbXBvcnQgeyBGT1JLX09SREVSLCBHTE9TU0FSWV9FTlRSSUVTLCBUVU5JTkdfRk9SS1MgfSBmcm9tICcuLi9kYXRhL3Jlc29uYW5jZXMnO1xuaW1wb3J0IHsgR2FtZU1vZGUsIEh1ZFNuYXBzaG90LCBQb3B1cExlc3NvbiwgUmF0aW9JZCwgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgT3ZlcmxheUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRNb2RlOiAobW9kZTogR2FtZU1vZGUsIHN0YWdlSW5kZXg/OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2VsZWN0Rm9yazogKGZvcms6IFJhdGlvSWQpID0+IHZvaWQ7XG4gIG9uQmVhdFRhcDogKCkgPT4gdm9pZDtcbiAgb25SZXR1cm5Ib21lOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxDbG9zZWQ6ICgpID0+IHZvaWQ7XG4gIG9uU2FuZGJveEFkZEJvZHk6ICgpID0+IHZvaWQ7XG4gIG9uU2FuZGJveFJlbW92ZUJvZHk6ICgpID0+IHZvaWQ7XG4gIG9uU2FuZGJveFRvZ2dsZUF1dG9QbGF5OiAoKSA9PiB2b2lkO1xuICBvblNhbmRib3hUb2dnbGVDaGFvczogKCkgPT4gdm9pZDtcbiAgb25TYW5kYm94QWRqdXN0QnBtOiAoZGVsdGE6IG51bWJlcikgPT4gdm9pZDtcbiAgb25QcmV2aWV3Rm9yazogKGZvcms6IFJhdGlvSWQpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBPdmVybGF5Q29udHJvbGxlciB7XG4gIHByaXZhdGUgY2I6IE92ZXJsYXlDYWxsYmFja3M7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZVN0YXRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1aVJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0YWdlVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0YWdlUmF0aW86IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0YWJpbGl0eVBjdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RhYmlsaXR5RmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVGltZXJQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUaW1lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmVQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29hY2hCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvYWNoU3RlcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29hY2hUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkb2NrQmFyOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsRW1ibGVtOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsS2lja2VyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ2FsbG91dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxBY3Rpb25zOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGxhc3REb2NrU2lnbmF0dXJlID0gJyc7XG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogT3ZlcmxheUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuZWwoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLnRpdGxlU3RhdHMgPSB0aGlzLmVsKCd0aXRsZS1zdGF0cycpO1xuICAgIHRoaXMudWlSb290ID0gdGhpcy5lbCgndWktcm9vdCcpO1xuICAgIHRoaXMuaHVkU3RhZ2VUaXRsZSA9IHRoaXMuZWwoJ2h1ZC1zdGFnZS10aXRsZScpO1xuICAgIHRoaXMuaHVkU3RhZ2VSYXRpbyA9IHRoaXMuZWwoJ2h1ZC1zdGFnZS1yYXRpbycpO1xuICAgIHRoaXMuaHVkU3RhYmlsaXR5UGN0ID0gdGhpcy5lbCgnaHVkLXN0YWJpbGl0eS1wY3QnKTtcbiAgICB0aGlzLmh1ZFN0YWJpbGl0eUZpbGwgPSB0aGlzLmVsKCdodWQtc3RhYmlsaXR5LWZpbGwnKTtcbiAgICB0aGlzLmh1ZFRpbWVyUGlsbCA9IHRoaXMuZWwoJ2h1ZC10aW1lci1waWxsJyk7XG4gICAgdGhpcy5odWRUaW1lciA9IHRoaXMuZWwoJ2h1ZC10aW1lcicpO1xuICAgIHRoaXMuaHVkU2NvcmVQaWxsID0gdGhpcy5lbCgnaHVkLXNjb3JlLXBpbGwnKTtcbiAgICB0aGlzLmh1ZFNjb3JlID0gdGhpcy5lbCgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5idG5NdXRlID0gdGhpcy5lbCgnYnRuLW11dGUnKTtcbiAgICB0aGlzLmNvYWNoQmFubmVyID0gdGhpcy5lbCgnY29hY2gtYmFubmVyJyk7XG4gICAgdGhpcy5jb2FjaFN0ZXAgPSB0aGlzLmVsKCdjb2FjaC1zdGVwJyk7XG4gICAgdGhpcy5jb2FjaFRleHQgPSB0aGlzLmVsKCdjb2FjaC10ZXh0Jyk7XG4gICAgdGhpcy5kb2NrQmFyID0gdGhpcy5lbCgnZG9jay1iYXInKTtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcCA9IHRoaXMuZWwoJ21vZGFsLWJhY2tkcm9wJyk7XG4gICAgdGhpcy5tb2RhbEVtYmxlbSA9IHRoaXMuZWwoJ21vZGFsLWVtYmxlbScpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gICAgdGhpcy5tb2RhbEtpY2tlciA9IHRoaXMuZWwoJ21vZGFsLWtpY2tlcicpO1xuICAgIHRoaXMubW9kYWxUaXRsZSA9IHRoaXMuZWwoJ21vZGFsLXRpdGxlJyk7XG4gICAgdGhpcy5tb2RhbEJvZHkgPSB0aGlzLmVsKCdtb2RhbC1ib2R5Jyk7XG4gICAgdGhpcy5tb2RhbENhbGxvdXQgPSB0aGlzLmVsKCdtb2RhbC1jYWxsb3V0Jyk7XG4gICAgdGhpcy5tb2RhbEFjdGlvbnMgPSB0aGlzLmVsKCdtb2RhbC1hY3Rpb25zJyk7XG5cbiAgICB0aGlzLmJpbmRTdGF0aWNCdXR0b25zKCk7XG4gIH1cblxuICBwcml2YXRlIGVsKGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIW5vZGUpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyByZXF1aXJlZCBVSSBlbGVtZW50ICMke2lkfWApO1xuICAgIHJldHVybiBub2RlO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljQnV0dG9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmVsKCdidG4tc3RhcnQtdHV0b3JpYWwnKS5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TW9kZSgndHV0b3JpYWwnLCAwKTtcbiAgICB9O1xuICAgIHRoaXMuZWwoJ2J0bi1zdGFydC1jaGFsbGVuZ2UnKS5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TW9kZSgnY2hhbGxlbmdlJywgMCk7XG4gICAgfTtcbiAgICB0aGlzLmVsKCdidG4tc3RhcnQtc2FuZGJveCcpLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRNb2RlKCdzYW5kYm94JywgMCk7XG4gICAgfTtcbiAgICB0aGlzLmVsKCdidG4tdGl0bGUtZ2xvc3NhcnknKS5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgdGhpcy5zaG93R2xvc3NhcnlNb2RhbCgpO1xuICAgIH07XG4gICAgdGhpcy5lbCgnYnRuLWdsb3NzYXJ5Jykub25jbGljayA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2hvd0dsb3NzYXJ5TW9kYWwoKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuTXV0ZS5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICB9O1xuICAgIHRoaXMuZWwoJ2J0bi1ob21lJykub25jbGljayA9ICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYi5vblJldHVybkhvbWUoKTtcbiAgICB9O1xuICB9XG5cbiAgdXBkYXRlVGl0bGVTdGF0cyhzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIGNvbnN0IHVubG9ja2VkID0gc2F2ZS51bmxvY2tlZEZvcmtzLmxlbmd0aDtcbiAgICBjb25zdCB0b3RhbCA9IEZPUktfT1JERVIubGVuZ3RoO1xuICAgIHRoaXMudGl0bGVTdGF0cy50ZXh0Q29udGVudCA9IGBUdW5pbmcgRm9ya3M6ICR7dW5sb2NrZWR9IC8gJHt0b3RhbH0gXHUyMDIyIEJlc3QgSGFybW9ueTogJHtzYXZlLmhpZ2hTY29yZX1gO1xuICB9XG5cbiAgcmVuZGVySHVkKHNuYXA6IEh1ZFNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHNuYXAuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICBpZiAoaXNUaXRsZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5odWRTdGFnZVRpdGxlLnRleHRDb250ZW50ID0gc25hcC5zdGFnZVRpdGxlO1xuICAgIHRoaXMuaHVkU3RhZ2VSYXRpby50ZXh0Q29udGVudCA9IHNuYXAuc3RhZ2VTdWJ0aXRsZTtcblxuICAgIGNvbnN0IHN0YWIgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc25hcC5zdGFiaWxpdHkpKSk7XG4gICAgdGhpcy5odWRTdGFiaWxpdHlQY3QudGV4dENvbnRlbnQgPSBgJHtzdGFifSVgO1xuICAgIHRoaXMuaHVkU3RhYmlsaXR5RmlsbC5zdHlsZS53aWR0aCA9IGAke3N0YWJ9JWA7XG4gICAgdGhpcy5odWRTdGFiaWxpdHlGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIHN0YWIgPCAzNSk7XG5cbiAgICBjb25zdCBzaG93VGltZXIgPSBzbmFwLm1vZGUgPT09ICdjaGFsbGVuZ2UnO1xuICAgIHRoaXMuaHVkVGltZXJQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93VGltZXIpO1xuICAgIGlmIChzaG93VGltZXIpIHtcbiAgICAgIHRoaXMuaHVkVGltZXIudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCgwLCBNYXRoLmNlaWwoc25hcC50aW1lUmVtYWluaW5nKSl9c2A7XG4gICAgfVxuXG4gICAgY29uc3Qgc2hvd1Njb3JlID0gc25hcC5tb2RlICE9PSAnc2FuZGJveCc7XG4gICAgdGhpcy5odWRTY29yZVBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dTY29yZSk7XG4gICAgaWYgKHNob3dTY29yZSkge1xuICAgICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmV9YDtcbiAgICB9XG5cbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBzbmFwLm11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG5cbiAgICAvLyBUdXRvcmlhbCBvciBTYW5kYm94IGNvYWNoIGJhbm5lclxuICAgIGlmIChzbmFwLmNvYWNoQm9keVRleHQpIHtcbiAgICAgIHRoaXMuY29hY2hCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNvYWNoU3RlcC50ZXh0Q29udGVudCA9IHNuYXAuY29hY2hTdGVwVGV4dDtcbiAgICAgIHRoaXMuY29hY2hUZXh0LnRleHRDb250ZW50ID0gc25hcC5jb2FjaEJvZHlUZXh0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvYWNoQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFJlYnVpbGQgZG9jayBvbmx5IHdoZW4gcmVsZXZhbnQgZG9jayBzdGF0ZSBjaGFuZ2VzXG4gICAgY29uc3QgZG9ja1NpZyA9IFtcbiAgICAgIHNuYXAubW9kZSxcbiAgICAgIHNuYXAuc2VsZWN0ZWRGb3JrLFxuICAgICAgc25hcC51bmxvY2tlZEZvcmtzLmpvaW4oJywnKSxcbiAgICAgIHNuYXAuc2FuZGJveEF1dG9QbGF5ID8gJzEnIDogJzAnLFxuICAgICAgc25hcC5zYW5kYm94Q2hhb3MgPyAnMScgOiAnMCcsXG4gICAgICBzbmFwLmJwbSxcbiAgICAgIHNuYXAuYm9keUNvdW50LFxuICAgIF0uam9pbignfCcpO1xuXG4gICAgaWYgKGRvY2tTaWcgIT09IHRoaXMubGFzdERvY2tTaWduYXR1cmUpIHtcbiAgICAgIHRoaXMubGFzdERvY2tTaWduYXR1cmUgPSBkb2NrU2lnO1xuICAgICAgdGhpcy5yZWJ1aWxkRG9jayhzbmFwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGREb2NrKHNuYXA6IEh1ZFNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5kb2NrQmFyLmlubmVySFRNTCA9ICcnO1xuXG4gICAgLy8gVHVuaW5nIGZvcmsgYnV0dG9uc1xuICAgIGNvbnN0IGF2YWlsYWJsZUZvcmtzID1cbiAgICAgIHNuYXAubW9kZSA9PT0gJ3NhbmRib3gnID8gRk9SS19PUkRFUiA6IEZPUktfT1JERVIuZmlsdGVyKChpZCkgPT4gaWQgIT09ICcxOjEnKTtcblxuICAgIGZvciAoY29uc3QgZm9ya0lkIG9mIGF2YWlsYWJsZUZvcmtzKSB7XG4gICAgICBjb25zdCBkZWYgPSBUVU5JTkdfRk9SS1NbZm9ya0lkXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gc25hcC5tb2RlID09PSAnc2FuZGJveCcgfHwgc25hcC51bmxvY2tlZEZvcmtzLmluY2x1ZGVzKGZvcmtJZCk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2ZvcmstYnRuJztcbiAgICAgIGlmIChzbmFwLnNlbGVjdGVkRm9yayA9PT0gZm9ya0lkKSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAoIXVubG9ja2VkKSBidG4uY2xhc3NMaXN0LmFkZCgnbG9ja2VkJyk7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhdW5sb2NrZWQ7XG4gICAgICBidG4udGl0bGUgPSB1bmxvY2tlZFxuICAgICAgICA/IGAke2RlZi5sYWJlbH0gKCR7ZGVmLmludGVydmFsTmFtZX0pIFx1MjAxNCAke2RlZi5wbGFpbkV4cGxhbmF0aW9ufWBcbiAgICAgICAgOiBgVW5sb2NrICR7ZGVmLmxhYmVsfSBieSBjbGVhcmluZyBDaGFsbGVuZ2Ugc3RhZ2VzYDtcblxuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy90dW5pbmdfZm9yay5wbmdcIiBhbHQ9XCJcIiAvPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImZvcmstYnRuLXRleHRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImZvcmstcmF0aW9cIj4ke2RlZi5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJmb3JrLWludGVydmFsXCI+JHt1bmxvY2tlZCA/IGRlZi5zaG9ydEludGVydmFsIDogJ0xvY2tlZCd9PC9zcGFuPlxuICAgICAgICA8L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoIXVubG9ja2VkKSByZXR1cm47XG4gICAgICAgIHRoaXMuY2Iub25TZWxlY3RGb3JrKGZvcmtJZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZG9ja0Jhci5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIC8vIFNhbmRib3ggY29udHJvbHMgb3IgcHJpbWFyeSBCZWF0IFRhcCBidXR0b25cbiAgICBpZiAoc25hcC5tb2RlID09PSAnc2FuZGJveCcpIHtcbiAgICAgIGNvbnN0IGFkZEJ0biA9IHRoaXMubWFrZVNhbmRib3hDaGlwKGArIFdvcmxkICgke3NuYXAuYm9keUNvdW50fS81KWAsIGZhbHNlLCBmYWxzZSwgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uU2FuZGJveEFkZEJvZHkoKTtcbiAgICAgIH0pO1xuICAgICAgY29uc3QgcmVtQnRuID0gdGhpcy5tYWtlU2FuZGJveENoaXAoJy0gV29ybGQnLCBmYWxzZSwgZmFsc2UsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYi5vblNhbmRib3hSZW1vdmVCb2R5KCk7XG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGF1dG9CdG4gPSB0aGlzLm1ha2VTYW5kYm94Q2hpcChcbiAgICAgICAgc25hcC5zYW5kYm94QXV0b1BsYXkgPyAnQXV0by1DaGltZTogT04nIDogJ0F1dG8tQ2hpbWU6IE9GRicsXG4gICAgICAgIHNuYXAuc2FuZGJveEF1dG9QbGF5LFxuICAgICAgICBmYWxzZSxcbiAgICAgICAgKCkgPT4gdGhpcy5jYi5vblNhbmRib3hUb2dnbGVBdXRvUGxheSgpXG4gICAgICApO1xuICAgICAgY29uc3QgY2hhb3NCdG4gPSB0aGlzLm1ha2VTYW5kYm94Q2hpcChcbiAgICAgICAgc25hcC5zYW5kYm94Q2hhb3MgPyAnQ2hhb3MgRHJpZnQ6IE9OJyA6ICdUZXN0IENoYW9zJyxcbiAgICAgICAgc25hcC5zYW5kYm94Q2hhb3MsXG4gICAgICAgIHRydWUsXG4gICAgICAgICgpID0+IHRoaXMuY2Iub25TYW5kYm94VG9nZ2xlQ2hhb3MoKVxuICAgICAgKTtcbiAgICAgIGNvbnN0IHNsb3dCdG4gPSB0aGlzLm1ha2VTYW5kYm94Q2hpcChgQlBNICR7c25hcC5icG19IC1gLCBmYWxzZSwgZmFsc2UsICgpID0+XG4gICAgICAgIHRoaXMuY2Iub25TYW5kYm94QWRqdXN0QnBtKC04KVxuICAgICAgKTtcbiAgICAgIGNvbnN0IGZhc3RCdG4gPSB0aGlzLm1ha2VTYW5kYm94Q2hpcCgnKycsIGZhbHNlLCBmYWxzZSwgKCkgPT5cbiAgICAgICAgdGhpcy5jYi5vblNhbmRib3hBZGp1c3RCcG0oOClcbiAgICAgICk7XG4gICAgICB0aGlzLmRvY2tCYXIuYXBwZW5kKGFkZEJ0biwgcmVtQnRuLCBhdXRvQnRuLCBjaGFvc0J0biwgc2xvd0J0biwgZmFzdEJ0bik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHRhcEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgdGFwQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIHRhcEJ0bi5jbGFzc05hbWUgPSAndGFwLWJlYXQtYnRuJztcbiAgICAgIHRhcEJ0bi50ZXh0Q29udGVudCA9IHRoaXMuaXNUb3VjaERldmljZSA/ICdUQVAgQkVBVCcgOiAnVEFQIEJFQVQgW1NQQUNFXSc7XG4gICAgICB0YXBCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2Iub25CZWF0VGFwKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZG9ja0Jhci5hcHBlbmRDaGlsZCh0YXBCdG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWFrZVNhbmRib3hDaGlwKFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgYWN0aXZlOiBib29sZWFuLFxuICAgIHdhcm46IGJvb2xlYW4sXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBIVE1MQnV0dG9uRWxlbWVudCB7XG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBidG4uY2xhc3NOYW1lID0gJ3NhbmRib3gtY2hpcCc7XG4gICAgaWYgKGFjdGl2ZSkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgIGlmICh3YXJuKSBidG4uY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgIGJ0bi50ZXh0Q29udGVudCA9IGxhYmVsO1xuICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIG9uQ2xpY2spO1xuICAgIHJldHVybiBidG47XG4gIH1cblxuICBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tb2RhbE9wZW47XG4gIH1cblxuICBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5tb2RhbE9wZW4pIHJldHVybjtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNiLm9uTW9kYWxDbG9zZWQoKTtcbiAgfVxuXG4gIHNob3dMZXNzb25Nb2RhbChsZXNzb246IFBvcHVwTGVzc29uLCBvbkNvbmZpcm0/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMubW9kYWxFbWJsZW0uc3JjID0gbGVzc29uLmVtYmxlbTtcbiAgICB0aGlzLm1vZGFsS2lja2VyLnRleHRDb250ZW50ID0gbGVzc29uLmtpY2tlcjtcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBsZXNzb24udGl0bGU7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID0gbGVzc29uLmJvZHlIdG1sO1xuICAgIHRoaXMubW9kYWxDYWxsb3V0LmlubmVySFRNTCA9IGxlc3Nvbi5jYWxsb3V0SHRtbDtcbiAgICB0aGlzLm1vZGFsQ2FsbG91dC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMubW9kYWxBY3Rpb25zLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgYnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgYnRuLnRleHRDb250ZW50ID0gbGVzc29uLmJ1dHRvbkxhYmVsO1xuICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgb25Db25maXJtPy4oKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsQWN0aW9ucy5hcHBlbmRDaGlsZChidG4pO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dTdGFnZUNsZWFyTW9kYWwob3B0czoge1xuICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICB1bmxvY2tlZEZvcms6IFJhdGlvSWQgfCBudWxsO1xuICAgIGhhc05leHRTdGFnZTogYm9vbGVhbjtcbiAgICBvbk5leHQ6ICgpID0+IHZvaWQ7XG4gICAgb25TYW5kYm94OiAoKSA9PiB2b2lkO1xuICAgIG9uTWVudTogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsRW1ibGVtLnNyYyA9IG9wdHMudW5sb2NrZWRGb3JrXG4gICAgICA/ICdhc3NldHMvc3ByaXRlcy90dW5pbmdfZm9yay5wbmcnXG4gICAgICA6ICdhc3NldHMvc3ByaXRlcy9zdW5fc3Rhci5wbmcnO1xuICAgIHRoaXMubW9kYWxLaWNrZXIudGV4dENvbnRlbnQgPSBvcHRzLnVubG9ja2VkRm9yayA/ICdOZXcgVHVuaW5nIEZvcmsgVW5sb2NrZWQhJyA6ICdIYXJtb255IExvY2tlZCEnO1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IG9wdHMudGl0bGU7XG5cbiAgICBpZiAob3B0cy51bmxvY2tlZEZvcmspIHtcbiAgICAgIGNvbnN0IGRlZiA9IFRVTklOR19GT1JLU1tvcHRzLnVubG9ja2VkRm9ya107XG4gICAgICB0aGlzLm1vZGFsQm9keS5pbm5lckhUTUwgPSBgWW91ciByZXNvbmFudCBvcmJpdHMgc3RheWVkIHJvY2stc3RlYWR5ISBTY29yZTogPHN0cm9uZz4ke29wdHMuc2NvcmV9PC9zdHJvbmc+Ljxici8+PGJyLz5Zb3UgdW5sb2NrZWQgdGhlIDxzdHJvbmc+JHtkZWYubGFiZWx9IFR1bmluZyBGb3JrICgke2RlZi5pbnRlcnZhbE5hbWV9KTwvc3Ryb25nPiBcdTIwMTQgJHtkZWYucGxhaW5FeHBsYW5hdGlvbn1gO1xuICAgICAgdGhpcy5tb2RhbENhbGxvdXQuaW5uZXJIVE1MID0gYDxzdHJvbmc+UmVhbC1Xb3JsZCBIYXJtb255Ojwvc3Ryb25nPiBUYXAgXCJIZWFyIENob3JkXCIgdG8gbGlzdGVuIHRvIHRoZSAke2RlZi5sYWJlbH0gbXVzaWNhbCBpbnRlcnZhbCwgdGhlbiB1c2UgaXQgaW4gdGhlIG5leHQgc3RhciBzeXN0ZW0gb3IgQ29zbWljIFNhbmRib3ghYDtcbiAgICAgIHRoaXMubW9kYWxDYWxsb3V0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsQm9keS5pbm5lckhUTUwgPSBgQnJpbGxpYW50IGNlbGVzdGlhbCBjb21wb3NpbmchIFlvdSBzdGFiaWxpemVkIHRoZSBlbnRpcmUgcmVzb25hbnQgY2hhaW4gd2l0aCBhIGhhcm1vbnkgc2NvcmUgb2YgPHN0cm9uZz4ke29wdHMuc2NvcmV9PC9zdHJvbmc+LmA7XG4gICAgICB0aGlzLm1vZGFsQ2FsbG91dC5pbm5lckhUTUwgPVxuICAgICAgICAnPHN0cm9uZz5Db3NtaWMgU2FuZGJveCBSZWFkeTo8L3N0cm9uZz4gVHJ5IGNvbWJpbmluZyBhbGwgeW91ciB1bmxvY2tlZCByYXRpb3MgKDM6MiwgNDozLCA1OjQsIDg6NSwgMjoxLCA0OjEpIHRvIGNvbXBvc2UgeW91ciBvd24gc29sYXIgc3lzdGVtIG11c2ljIGJveCEnO1xuICAgICAgdGhpcy5tb2RhbENhbGxvdXQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbEFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKG9wdHMudW5sb2NrZWRGb3JrKSB7XG4gICAgICBjb25zdCBwcmV2aWV3QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBwcmV2aWV3QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIHByZXZpZXdCdG4uY2xhc3NOYW1lID0gJ2J0bi1zZWNvbmRhcnknO1xuICAgICAgcHJldmlld0J0bi50ZXh0Q29udGVudCA9IGBIZWFyICR7b3B0cy51bmxvY2tlZEZvcmt9IENob3JkYDtcbiAgICAgIHByZXZpZXdCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUHJldmlld0Zvcmsob3B0cy51bmxvY2tlZEZvcmshKSk7XG4gICAgICB0aGlzLm1vZGFsQWN0aW9ucy5hcHBlbmRDaGlsZChwcmV2aWV3QnRuKTtcbiAgICB9XG5cbiAgICBjb25zdCBzYW5kYm94QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgc2FuZGJveEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgc2FuZGJveEJ0bi5jbGFzc05hbWUgPSAnYnRuLXNlY29uZGFyeSc7XG4gICAgc2FuZGJveEJ0bi50ZXh0Q29udGVudCA9ICdDb3NtaWMgU2FuZGJveCc7XG4gICAgc2FuZGJveEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgb3B0cy5vblNhbmRib3goKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsQWN0aW9ucy5hcHBlbmRDaGlsZChzYW5kYm94QnRuKTtcblxuICAgIGlmIChvcHRzLmhhc05leHRTdGFnZSkge1xuICAgICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgbmV4dEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBuZXh0QnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gJ05leHQgU3RhciBTeXN0ZW0nO1xuICAgICAgbmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIG9wdHMub25OZXh0KCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubW9kYWxBY3Rpb25zLmFwcGVuZENoaWxkKG5leHRCdG4pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtZW51QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBtZW51QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIG1lbnVCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICAgIG1lbnVCdG4udGV4dENvbnRlbnQgPSAnTWFpbiBNZW51JztcbiAgICAgIG1lbnVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICBvcHRzLm9uTWVudSgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLm1vZGFsQWN0aW9ucy5hcHBlbmRDaGlsZChtZW51QnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93R2FtZU92ZXJNb2RhbChvcHRzOiB7XG4gICAgcmVhc29uOiBzdHJpbmc7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBvblJldHJ5OiAoKSA9PiB2b2lkO1xuICAgIG9uTWVudTogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsRW1ibGVtLnNyYyA9ICdhc3NldHMvc3ByaXRlcy9tb29uX2lvLnBuZyc7XG4gICAgdGhpcy5tb2RhbEtpY2tlci50ZXh0Q29udGVudCA9ICdPcmJpdCBEZXN0YWJpbGl6ZWQnO1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdHcmF2aXRhdGlvbmFsIENoYW9zISc7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID0gYCR7b3B0cy5yZWFzb259PGJyLz48YnIvPkhhcm1vbnkgU2NvcmU6IDxzdHJvbmc+JHtvcHRzLnNjb3JlfTwvc3Ryb25nPmA7XG4gICAgdGhpcy5tb2RhbENhbGxvdXQuaW5uZXJIVE1MID1cbiAgICAgICc8c3Ryb25nPkNvbXBvc2VyIFRpcDo8L3N0cm9uZz4gTWF0Y2ggZWFjaCB3b2JibGluZyB3b3JsZCB3aXRoIGl0cyB0YXJnZXQgPHN0cm9uZz5JbnRlZ2VyIFJhdGlvPC9zdHJvbmc+IHR1bmluZyBmb3JrIGZpcnN0LCB0aGVuIHRhcCByaWdodCBhcyB0aGUgY29zbWljIHBlbmR1bHVtIHBhc3NlcyB0aHJvdWdoIHRoZSBnb2xkZW4gc3RhciEnO1xuICAgIHRoaXMubW9kYWxDYWxsb3V0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5tb2RhbEFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgbWVudUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIG1lbnVCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIG1lbnVCdG4uY2xhc3NOYW1lID0gJ2J0bi1zZWNvbmRhcnknO1xuICAgIG1lbnVCdG4udGV4dENvbnRlbnQgPSAnTWFpbiBNZW51JztcbiAgICBtZW51QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBvcHRzLm9uTWVudSgpO1xuICAgIH0pO1xuICAgIGNvbnN0IHJldHJ5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgcmV0cnlCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIHJldHJ5QnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgcmV0cnlCdG4udGV4dENvbnRlbnQgPSAnUmV0cnkgU3lzdGVtJztcbiAgICByZXRyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgb3B0cy5vblJldHJ5KCk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbEFjdGlvbnMuYXBwZW5kKG1lbnVCdG4sIHJldHJ5QnRuKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93R2xvc3NhcnlNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5tb2RhbEVtYmxlbS5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvc3VuX3N0YXIucG5nJztcbiAgICB0aGlzLm1vZGFsS2lja2VyLnRleHRDb250ZW50ID0gJ1N0dWRlbnQgJiBQYXJlbnQgR3VpZGUnO1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdPcmJpdGFsIFJlc29uYW5jZSBHbG9zc2FyeSc7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID0gR0xPU1NBUllfRU5UUklFUy5tYXAoXG4gICAgICAoZykgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtnLnRlcm19PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Zy5kZWZ9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYFxuICAgICkuam9pbignJyk7XG4gICAgdGhpcy5tb2RhbENhbGxvdXQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLm1vZGFsQWN0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBjbG9zZUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGNsb3NlQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBjbG9zZUJ0bi5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgIGNsb3NlQnRuLnRleHRDb250ZW50ID0gJ0JhY2sgdG8gT3JyZXJ5JztcbiAgICBjbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgICB0aGlzLm1vZGFsQWN0aW9ucy5hcHBlbmRDaGlsZChjbG9zZUJ0bik7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxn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
