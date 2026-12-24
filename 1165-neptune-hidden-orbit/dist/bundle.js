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

  // ../tmp/pf-build-phaser-shim-z7bGK1/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-z7bGK1/phaser-global-shim.cjs"(exports, module) {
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
  var ObservatoryAudio = class {
    manager;
    bgmStarted = false;
    lastTickTime = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "neptune_hidden_orbit_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async init() {
      await this.manager.load({
        bgm: "assets/audio/observatory_bgm.mp3"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    getSfxTarget() {
      if (this.manager.isMuted()) return null;
      const ctx = this.manager.context;
      const dest = this.manager.sfxGain;
      if (!ctx || !dest || ctx.state !== "running") return null;
      return { ctx, dest };
    }
    /** Crisp mechanical brass gear click for astrolabe / sliders */
    playBrassClick(pitchMultiplier = 1) {
      const target = this.getSfxTarget();
      if (!target) return;
      const { ctx, dest } = target;
      const now = ctx.currentTime;
      if (now - this.lastTickTime < 0.045) return;
      this.lastTickTime = now;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(340 * pitchMultiplier, now + 0.04);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    /** Soft chalkboard tap for educational cards & wiggle inspection */
    playChalkTap() {
      const target = this.getSfxTarget();
      if (!target) return;
      const { ctx, dest } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.07);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    /** Telescope brass shutter click + focus chime */
    playTelescopeShutter() {
      const target = this.getSfxTarget();
      if (!target) return;
      const { ctx, dest } = target;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.06);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1600, now);
      filter.Q.setValueAtTime(2.5, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.35, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      noise.start(now);
      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1180, now + 0.02);
      oGain.gain.setValueAtTime(0.12, now + 0.02);
      oGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc.connect(oGain);
      oGain.connect(dest);
      osc.start(now + 0.02);
      osc.stop(now + 0.24);
    }
    /** Celebratory discovery fanfare (warm chamber brass/harp arpeggio) */
    playDiscoveryFanfare() {
      const target = this.getSfxTarget();
      if (!target) return;
      const { ctx, dest } = target;
      const now = ctx.currentTime;
      const notes = [392, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.11;
        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc2.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        osc2.frequency.setValueAtTime(freq * 2, start);
        const dur = idx === notes.length - 1 ? 0.95 : 0.42;
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.22, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + dur);
        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc2.start(start);
        osc.stop(start + dur + 0.05);
        osc2.stop(start + dur + 0.05);
      });
    }
    /** Supersonic methane wind whoosh + atmospheric probe ping */
    playWindWhoosh(intensity = 1) {
      const target = this.getSfxTarget();
      if (!target) return;
      const { ctx, dest } = target;
      const now = ctx.currentTime;
      const dur = 0.48;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(1100 * intensity, now + 0.18);
      filter.frequency.exponentialRampToValueAtTime(340, now + dur);
      filter.Q.setValueAtTime(3.2, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.26, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + dur);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start(now);
      const ping = ctx.createOscillator();
      const pGain = ctx.createGain();
      ping.type = "sine";
      ping.frequency.setValueAtTime(880, now + 0.06);
      ping.frequency.exponentialRampToValueAtTime(1320, now + 0.22);
      pGain.gain.setValueAtTime(0.16, now + 0.06);
      pGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.34);
      ping.connect(pGain);
      pGain.connect(dest);
      ping.start(now + 0.06);
      ping.stop(now + 0.36);
    }
    /** Soft warning buzz when an action isn't ready yet */
    playSoftWarn() {
      const target = this.getSfxTarget();
      if (!target) return;
      const { ctx, dest } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(165, now + 0.14);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.18);
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/ObservatoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  function shortestAngleDiff(a, b) {
    let d = (a - b + 540) % 360 - 180;
    if (d < -180) d += 360;
    return d;
  }
  function wrapDeg(deg) {
    return (deg % 360 + 360) % 360;
  }
  var ObservatoryScene = class extends import_phaser.default.Scene {
    hooks;
    simState;
    // Layout geometry (recomputed on resize)
    viewW = 1280;
    viewH = 720;
    centerX = 640;
    centerY = 340;
    plotRadius = 210;
    // Background & sprites
    bgImage;
    gfxBack;
    gfxFront;
    sunSprite;
    uranusSprite;
    neptuneSprite;
    probeSprite;
    darkSpotSprites = [];
    // Canvas labels (degree markers & floating year labels)
    degreeLabels = [];
    uranusLabel;
    hiddenLabel;
    // Phase 1 data
    residuals = [];
    uranusOrbitAngleDeg = 0;
    draggingAstrolabe = false;
    lastClickLonTick = -999;
    // Phase 2 data
    skyStars = [];
    trueLatOffset = 0.08;
    draggingSky = false;
    lastPointerX = 0;
    lastPointerY = 0;
    signalLabel = "Scanning\u2026";
    shutterFlashAlpha = 0;
    // Phase 3 data
    windBands = [];
    darkSpots = [];
    windStreaks = [];
    draggingProbe = false;
    scanPulseRadius = 0;
    scanPulseAlpha = 0;
    // Keyboard
    cursors;
    keyW;
    keyA;
    keyS;
    keyD;
    keySpace;
    elapsedSec = 0;
    paused = false;
    constructor() {
      super("ObservatoryScene");
    }
    bindHooks(hooks) {
      this.hooks = hooks;
    }
    preload() {
      this.load.image("starfield_bg", "assets/backgrounds/starfield_bg.png");
      this.load.image("sun", "assets/sprites/sun.png");
      this.load.image("uranus", "assets/sprites/uranus.png");
      this.load.image("neptune", "assets/sprites/neptune.png");
      this.load.image("probe", "assets/sprites/probe.png");
      this.load.image("dark_spot", "assets/sprites/dark_spot.png");
    }
    create() {
      this.paused = false;
      this.elapsedSec = 0;
      this.draggingAstrolabe = false;
      this.draggingSky = false;
      this.draggingProbe = false;
      this.lastClickLonTick = -999;
      this.darkSpotSprites = [];
      this.degreeLabels = [];
      this.bgImage = this.add.image(0, 0, "starfield_bg").setDepth(0);
      this.gfxBack = this.add.graphics().setDepth(2);
      this.sunSprite = this.add.image(0, 0, "sun").setDepth(4);
      this.uranusSprite = this.add.image(0, 0, "uranus").setDepth(6);
      this.neptuneSprite = this.add.image(0, 0, "neptune").setDepth(5);
      this.probeSprite = this.add.image(0, 0, "probe").setDepth(10);
      for (let i = 0; i < 2; i++) {
        const sp = this.add.image(0, 0, "dark_spot").setDepth(7).setVisible(false);
        this.darkSpotSprites.push(sp);
      }
      this.gfxFront = this.add.graphics().setDepth(12);
      const cardinals = ["0\xB0", "90\xB0", "180\xB0", "270\xB0"];
      for (const lbl of cardinals) {
        const t = this.add.text(0, 0, lbl, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          color: "#F3D97E",
          stroke: "#0A1628",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(13);
        this.degreeLabels.push(t);
      }
      this.uranusLabel = this.add.text(0, 0, "URANUS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#9CF3FF",
        stroke: "#0A1628",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(13);
      this.hiddenLabel = this.add.text(0, 0, "PREDICTED PLANET ?", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#F3D97E",
        stroke: "#0A1628",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(13);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyW = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyS = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
      }
      this.input.on("pointerdown", this.handlePointerDown, this);
      this.input.on("pointermove", this.handlePointerMove, this);
      this.input.on("pointerup", this.handlePointerUp, this);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.input.off("pointerdown", this.handlePointerDown, this);
        this.input.off("pointermove", this.handlePointerMove, this);
        this.input.off("pointerup", this.handlePointerUp, this);
      });
      this.initNewSimulation(false, 0);
      this.layout(this.scale.width, this.scale.height);
    }
    initNewSimulation(startPlaying, bestScore = 0) {
      const possibleLons = [318, 326, 44, 132, 224, 296];
      const trueLon = possibleLons[Math.floor(Math.random() * possibleLons.length)];
      const trueMass = 17;
      const initialGuessLon = wrapDeg(trueLon + 135);
      this.trueLatOffset = (Math.random() - 0.5) * 0.36;
      this.uranusOrbitAngleDeg = wrapDeg(trueLon - 40);
      const offsets = [-64, -30, 0, 32, 66];
      const years = [1802, 1814, 1824, 1835, 1846];
      this.residuals = offsets.map((off, idx) => {
        const angleDeg = wrapDeg(trueLon + off);
        const distFactor = Math.cos(off * Math.PI / 140);
        const residualArcsec = Math.round((32 + 95 * Math.max(0.2, distFactor)) * 10) / 10;
        return {
          id: idx,
          year: years[idx],
          angleDeg,
          residualArcsec,
          pullDirectionDeg: trueLon,
          inspected: false,
          label: `${years[idx]} (+${Math.round(residualArcsec)}")`
        };
      });
      this.skyStars = [];
      const starColors = [16777215, 16773836, 14216447, 16770229, 12114175];
      for (let i = 0; i < 145; i++) {
        const lonOff = (Math.random() - 0.5) * 52;
        const latOff = (Math.random() - 0.5) * 2.4;
        if (Math.hypot(lonOff, (latOff - this.trueLatOffset) * 14) < 2.2) continue;
        this.skyStars.push({
          lonOffsetDeg: lonOff,
          latOffset: latOff,
          size: 0.9 + Math.random() * 2.1,
          baseAlpha: 0.38 + Math.random() * 0.55,
          twinkleSpeed: 2.2 + Math.random() * 5.2,
          twinklePhase: Math.random() * Math.PI * 2,
          color: starColors[i % starColors.length]
        });
      }
      this.windBands = [
        {
          id: 0,
          name: "Northern Polar Jet",
          latMin: -0.92,
          latMax: -0.32,
          speedKmh: 1240,
          direction: 1,
          measured: false,
          fact: "High-latitude jets whip frozen methane clouds eastward at 1,240 km/h!"
        },
        {
          id: 1,
          name: "Equatorial Supersonic Jet",
          latMin: -0.32,
          latMax: 0.32,
          speedKmh: 2100,
          direction: -1,
          measured: false,
          fact: "2,100 km/h! Fastest sustained planetary winds in our Solar System!"
        },
        {
          id: 2,
          name: "Southern Storm Belt",
          latMin: 0.32,
          latMax: 0.92,
          speedKmh: 1680,
          direction: -1,
          measured: false,
          fact: "Internal planetary heat fuels 1,680 km/h winds and giant dark vortices!"
        }
      ];
      this.darkSpots = [
        {
          id: 0,
          normX: -0.28,
          normY: 0.42,
          driftSpeed: -0.055,
          scanned: false,
          lifePhase: 0.2,
          name: "Great Dark Spot Alpha"
        },
        {
          id: 1,
          normX: 0.32,
          normY: -0.45,
          driftSpeed: 0.045,
          scanned: false,
          lifePhase: 2.1,
          name: "Northern Dark Vortex"
        }
      ];
      this.windStreaks = [];
      for (let i = 0; i < 42; i++) {
        const bandIdx = i % 3;
        const b = this.windBands[bandIdx];
        this.windStreaks.push({
          bandIdx,
          x: (Math.random() - 0.5) * 1.8,
          yOffset: b.latMin + 0.08 + Math.random() * (b.latMax - b.latMin - 0.16),
          length: 0.14 + Math.random() * 0.22,
          speed: (0.28 + b.speedKmh / 2100 * 0.65) * b.direction,
          alpha: 0.28 + Math.random() * 0.45
        });
      }
      const prevBest = this.simState?.bestScore ?? bestScore;
      const prevTutorial = this.simState?.tutorialCompleted ?? false;
      const prevConcepts = this.simState?.seenConcepts ?? [];
      this.simState = {
        screen: startPlaying ? "playing" : "title",
        phase: 1,
        score: 0,
        bestScore: Math.max(prevBest, bestScore),
        lives: 3,
        trueLongitudeDeg: trueLon,
        trueMassEarth: trueMass,
        predictedLongitudeDeg: initialGuessLon,
        predictedMassEarth: 12,
        fitPercent: 0,
        inspectedCount: 0,
        totalWiggles: this.residuals.length,
        telescopeLonDeg: wrapDeg(initialGuessLon + 6),
        telescopeLatOffset: -0.22,
        neptuneFound: false,
        angularErrorDeg: 0,
        probeX: 0,
        probeY: 0,
        bandsMeasured: 0,
        spotsScanned: 0,
        currentBandName: "Equatorial Supersonic Jet",
        currentWindKmh: 2100,
        tutorialCompleted: prevTutorial,
        seenConcepts: [...prevConcepts],
        player: {
          longitude: initialGuessLon,
          mass: 12,
          probeX: 0,
          probeY: 0
        }
      };
      this.recomputeFit();
      this.syncVisibility();
      this.emitState();
    }
    setBestScore(best) {
      if (this.simState) {
        this.simState.bestScore = Math.max(this.simState.bestScore, best);
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    startExpedition() {
      this.simState.screen = "playing";
      this.syncVisibility();
      this.emitState();
    }
    setPhase(phase) {
      this.simState.phase = phase;
      if (phase === 2) {
        const predDiff = shortestAngleDiff(this.simState.predictedLongitudeDeg, this.simState.trueLongitudeDeg);
        const clampedOffset = import_phaser.default.Math.Clamp(predDiff, -9, 9);
        const searchNudge = Math.abs(clampedOffset) < 2.5 ? -5.5 : clampedOffset;
        this.simState.telescopeLonDeg = wrapDeg(this.simState.trueLongitudeDeg + searchNudge);
        this.simState.telescopeLatOffset = -0.2;
        this.simState.neptuneFound = false;
        this.updateTelescopeSignal();
        this.triggerConceptOnce("triangulation");
      } else if (phase === 3) {
        this.simState.probeX = 0;
        this.simState.probeY = 0;
        this.updateProbeTelemetry();
        this.triggerConceptOnce("supersonic_winds");
      }
      this.syncVisibility();
      this.layout(this.viewW, this.viewH);
      this.emitState();
    }
    setPredictedLongitude(deg) {
      const wrapped = wrapDeg(deg);
      this.simState.predictedLongitudeDeg = wrapped;
      this.simState.player.longitude = wrapped;
      const tick = Math.floor(wrapped / 4);
      if (tick !== this.lastClickLonTick) {
        this.lastClickLonTick = tick;
        this.hooks?.audio.playBrassClick(0.95 + wrapped / 360 * 0.25);
      }
      this.recomputeFit();
      this.emitState();
    }
    setPredictedMass(mass) {
      const clamped = Math.max(5, Math.min(30, Math.round(mass)));
      if (clamped !== this.simState.predictedMassEarth) {
        this.simState.predictedMassEarth = clamped;
        this.simState.player.mass = clamped;
        this.hooks?.audio.playBrassClick(0.85 + (clamped - 5) / 25 * 0.4);
        this.recomputeFit();
        this.emitState();
      }
    }
    lockPrediction() {
      if (this.simState.phase !== 1) return;
      if (this.simState.inspectedCount < 3) {
        this.hooks?.audio.playSoftWarn();
        this.hooks?.onToast("Inspect at least 3 glowing cyan orbital wiggles first!");
        return;
      }
      if (this.simState.fitPercent < 85) {
        this.hooks?.audio.playSoftWarn();
        this.hooks?.onToast("Rotate the Brass Astrolabe & adjust Mass until Gravity Fit exceeds 85%!");
        return;
      }
      const angErr = Math.abs(shortestAngleDiff(this.simState.predictedLongitudeDeg, this.simState.trueLongitudeDeg));
      this.simState.angularErrorDeg = angErr;
      const phase1Bonus = Math.round(300 + this.simState.fitPercent * 3);
      this.simState.score += phase1Bonus;
      this.hooks?.audio.playDiscoveryFanfare();
      this.hooks?.onToast(`Coordinates locked (${Math.round(this.simState.predictedLongitudeDeg)}\xB0)! Aiming Observatory Telescope\u2026`);
      this.setPhase(2);
    }
    panTelescope(dlon, dlat) {
      if (this.simState.phase !== 2) return;
      this.simState.telescopeLonDeg = wrapDeg(this.simState.telescopeLonDeg + dlon);
      this.simState.telescopeLatOffset = import_phaser.default.Math.Clamp(this.simState.telescopeLatOffset + dlat, -0.95, 0.95);
      this.hooks?.audio.playBrassClick(1.1);
      this.updateTelescopeSignal();
      this.emitState();
    }
    captureTelescopeTarget() {
      if (this.simState.phase !== 2 || this.simState.neptuneFound) return;
      this.hooks?.audio.playTelescopeShutter();
      this.shutterFlashAlpha = 0.75;
      const dist = this.getTelescopeTargetDistance();
      if (dist <= 3.6) {
        this.simState.neptuneFound = true;
        this.simState.score += 500;
        this.simState.bestScore = Math.max(this.simState.bestScore, this.simState.score);
        this.hooks?.audio.playDiscoveryFanfare();
        this.emitState();
        this.hooks?.onDiscoveryComplete(this.simState);
      } else if (dist <= 9) {
        this.hooks?.onToast("Close! Center the steady cobalt-blue disc inside the brass reticle.");
      } else {
        this.hooks?.onToast("Only twinkling stars here. Pan toward your predicted longitude!");
      }
    }
    performProbeScan() {
      if (this.simState.phase !== 3) return;
      this.scanPulseRadius = 18;
      this.scanPulseAlpha = 1;
      let loggedSomething = false;
      for (const spot of this.darkSpots) {
        const d = Math.hypot(this.simState.probeX - spot.normX, this.simState.probeY - spot.normY);
        if (d < 0.28) {
          if (!spot.scanned) {
            spot.scanned = true;
            this.simState.spotsScanned++;
            this.simState.score += 250;
            loggedSomething = true;
            this.hooks?.audio.playWindWhoosh(1.25);
            this.hooks?.onToast(`Scanned ${spot.name}! Earth-sized transient storm logged.`);
            this.triggerConceptOnce("great_dark_spot");
          } else {
            this.hooks?.onToast(`${spot.name} already logged\u2014move to another vortex or wind band!`);
            loggedSomething = true;
          }
          break;
        }
      }
      const band = this.getWindBandAt(this.simState.probeY);
      if (band && !band.measured) {
        band.measured = true;
        this.simState.bandsMeasured++;
        this.simState.score += 200;
        loggedSomething = true;
        this.hooks?.audio.playWindWhoosh(band.speedKmh / 1600);
        this.hooks?.onToast(`${band.name}: ${band.speedKmh.toLocaleString()} km/h logged! ${band.fact}`);
      } else if (!loggedSomething && band) {
        this.hooks?.audio.playWindWhoosh(0.8);
        this.hooks?.onToast(`${band.name} already measured\u2014steer probe to another latitude band or Dark Spot!`);
      }
      this.simState.bestScore = Math.max(this.simState.bestScore, this.simState.score);
      this.emitState();
      if (this.simState.bandsMeasured >= 3 && this.simState.spotsScanned >= 2) {
        this.simState.screen = "gameover";
        this.simState.score += 300;
        this.simState.bestScore = Math.max(this.simState.bestScore, this.simState.score);
        this.hooks?.audio.playDiscoveryFanfare();
        this.emitState();
        this.hooks?.onExpeditionVictory(this.simState);
      }
    }
    simStep(seconds) {
      const dt = Math.max(0, Math.min(seconds, 5));
      const steps = Math.max(1, Math.ceil(dt / 0.05));
      const stepDt = dt / steps;
      for (let i = 0; i < steps; i++) {
        this.advanceSimulation(stepDt);
      }
      this.renderFrame();
    }
    recomputeFit() {
      const angErr = Math.abs(shortestAngleDiff(this.simState.predictedLongitudeDeg, this.simState.trueLongitudeDeg));
      const massErr = Math.abs(this.simState.predictedMassEarth - this.simState.trueMassEarth);
      const angScore = Math.max(0, 1 - angErr / 48);
      const massScore = Math.max(0, 1 - massErr / 16);
      this.simState.fitPercent = Math.round((angScore * 0.78 + massScore * 0.22) * 100);
    }
    getTelescopeTargetDistance() {
      const dLon = shortestAngleDiff(this.simState.telescopeLonDeg, this.simState.trueLongitudeDeg);
      const dLat = (this.simState.telescopeLatOffset - this.trueLatOffset) * 14;
      return Math.hypot(dLon, dLat);
    }
    updateTelescopeSignal() {
      const dist = this.getTelescopeTargetDistance();
      if (dist <= 3.6) {
        this.signalLabel = "Cobalt Target Locked!";
      } else if (dist <= 9) {
        this.signalLabel = "Steady Blue Disc Nearby";
      } else {
        this.signalLabel = "Twinkling Starfield";
      }
    }
    getWindBandAt(normY) {
      return this.windBands.find((b) => normY >= b.latMin && normY <= b.latMax) ?? this.windBands[1];
    }
    updateProbeTelemetry() {
      const band = this.getWindBandAt(this.simState.probeY);
      if (band) {
        this.simState.currentBandName = band.name;
        this.simState.currentWindKmh = band.speedKmh;
      }
      this.simState.player.probeX = Math.round(this.simState.probeX * 100) / 100;
      this.simState.player.probeY = Math.round(this.simState.probeY * 100) / 100;
    }
    triggerConceptOnce(concept) {
      if (!this.simState.seenConcepts.includes(concept)) {
        this.simState.seenConcepts.push(concept);
        this.hooks?.onTriggerConcept(concept);
      }
    }
    emitState() {
      this.hooks?.onStateChanged(this.simState, this.signalLabel);
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(320, height);
      if (this.bgImage) {
        this.bgImage.setPosition(this.viewW / 2, this.viewH / 2);
        const scaleX = this.viewW / this.bgImage.width;
        const scaleY = this.viewH / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      const isPortraitPhone = this.viewW < 640 && this.viewH > this.viewW;
      const topSafe = isPortraitPhone ? 156 : this.viewH < 500 ? 64 : 96;
      const bottomSafe = isPortraitPhone ? 286 : this.viewH < 500 ? 94 : 154;
      const availH = Math.max(150, this.viewH - topSafe - bottomSafe);
      const availW = Math.max(220, this.viewW - 44);
      this.centerX = this.viewW / 2;
      this.centerY = topSafe + availH / 2;
      this.plotRadius = Math.max(85, Math.min(availW, availH) * 0.44);
      this.sunSprite.setPosition(this.centerX, this.centerY);
      this.sunSprite.setDisplaySize(this.plotRadius * 0.24, this.plotRadius * 0.24);
      this.uranusSprite.setDisplaySize(this.plotRadius * 0.145, this.plotRadius * 0.145);
      if (this.simState?.phase === 3) {
        const neptuneDiam = this.plotRadius * 1.92;
        this.neptuneSprite.setPosition(this.centerX, this.centerY);
        this.neptuneSprite.setDisplaySize(neptuneDiam, neptuneDiam);
        this.probeSprite.setDisplaySize(this.plotRadius * 0.26, this.plotRadius * 0.26);
        for (const sp of this.darkSpotSprites) {
          sp.setDisplaySize(this.plotRadius * 0.44, this.plotRadius * 0.29);
        }
      } else if (this.simState?.phase === 2) {
        const discSize = Math.max(16, this.plotRadius * 0.11);
        this.neptuneSprite.setDisplaySize(discSize, discSize);
      } else {
        this.neptuneSprite.setDisplaySize(this.plotRadius * 0.14, this.plotRadius * 0.14);
      }
      const lblR = this.plotRadius * 1.11;
      const angles = [0, 90, 180, 270];
      this.degreeLabels.forEach((lbl, idx) => {
        const rad = import_phaser.default.Math.DegToRad(angles[idx] - 90);
        lbl.setPosition(this.centerX + Math.cos(rad) * lblR, this.centerY + Math.sin(rad) * lblR);
      });
    }
    syncVisibility() {
      const p = this.simState.phase;
      const isPhase1 = p === 1;
      const isPhase2 = p === 2;
      const isPhase3 = p === 3;
      this.sunSprite.setVisible(isPhase1);
      this.uranusSprite.setVisible(isPhase1);
      this.uranusLabel.setVisible(isPhase1);
      this.hiddenLabel.setVisible(isPhase1);
      this.degreeLabels.forEach((l) => l.setVisible(isPhase1));
      this.neptuneSprite.setVisible(isPhase2 || isPhase3);
      this.probeSprite.setVisible(isPhase3);
      this.darkSpotSprites.forEach((sp) => sp.setVisible(isPhase3));
    }
    handlePointerDown(pointer) {
      if (this.paused || this.simState.screen !== "playing") return;
      const px = pointer.x;
      const py = pointer.y;
      if (this.simState.phase === 1) {
        const uranusR = this.plotRadius * 0.62;
        for (const res of this.residuals) {
          const pos = this.getResidualScreenPos(res, uranusR);
          if (import_phaser.default.Math.Distance.Between(px, py, pos.x, pos.y) <= Math.max(26, this.plotRadius * 0.13)) {
            if (!res.inspected) {
              res.inspected = true;
              this.simState.inspectedCount++;
              this.simState.score += 75;
              this.hooks?.audio.playChalkTap();
              this.hooks?.onToast(`Logged ${res.year} observation: Uranus pulled +${res.residualArcsec}" off-path!`);
              if (this.simState.inspectedCount === 1) {
                this.triggerConceptOnce("orbital_residuals");
              } else if (this.simState.inspectedCount === 3) {
                this.triggerConceptOnce("gravitational_perturbation");
              }
              this.emitState();
            } else {
              this.hooks?.audio.playChalkTap();
              this.hooks?.onToast(`${res.year}: Gravitational pull detected toward ~${Math.round(res.pullDirectionDeg)}\xB0 sector.`);
            }
            return;
          }
        }
        const distFromCenter = import_phaser.default.Math.Distance.Between(px, py, this.centerX, this.centerY);
        if (distFromCenter > this.plotRadius * 0.25 && distFromCenter < this.plotRadius * 1.35) {
          this.draggingAstrolabe = true;
          this.updateAstrolabeFromPointer(px, py);
        }
      } else if (this.simState.phase === 2) {
        const neptunePos = this.getTelescopeObjectPos(0, this.trueLatOffset);
        const distToCenter = import_phaser.default.Math.Distance.Between(px, py, this.centerX, this.centerY);
        if (distToCenter <= this.plotRadius * 0.98 && import_phaser.default.Math.Distance.Between(px, py, neptunePos.x, neptunePos.y) <= 28) {
          this.simState.telescopeLonDeg = this.simState.trueLongitudeDeg;
          this.simState.telescopeLatOffset = this.trueLatOffset;
          this.updateTelescopeSignal();
          this.captureTelescopeTarget();
          return;
        }
        this.draggingSky = true;
        this.lastPointerX = px;
        this.lastPointerY = py;
      } else if (this.simState.phase === 3) {
        this.draggingProbe = true;
        this.moveProbeToPointer(px, py);
      }
    }
    handlePointerMove(pointer) {
      if (this.paused || this.simState.screen !== "playing" || !pointer.isDown) return;
      if (this.simState.phase === 1 && this.draggingAstrolabe) {
        this.updateAstrolabeFromPointer(pointer.x, pointer.y);
      } else if (this.simState.phase === 2 && this.draggingSky) {
        const dx = pointer.x - this.lastPointerX;
        const dy = pointer.y - this.lastPointerY;
        this.lastPointerX = pointer.x;
        this.lastPointerY = pointer.y;
        const degPerPx = 22 / Math.max(100, this.plotRadius * 2);
        const latPerPx = 1.6 / Math.max(100, this.plotRadius * 2);
        this.simState.telescopeLonDeg = wrapDeg(this.simState.telescopeLonDeg - dx * degPerPx);
        this.simState.telescopeLatOffset = import_phaser.default.Math.Clamp(
          this.simState.telescopeLatOffset - dy * latPerPx,
          -0.95,
          0.95
        );
        this.updateTelescopeSignal();
        this.emitState();
      } else if (this.simState.phase === 3 && this.draggingProbe) {
        this.moveProbeToPointer(pointer.x, pointer.y);
      }
    }
    handlePointerUp() {
      this.draggingAstrolabe = false;
      this.draggingSky = false;
      this.draggingProbe = false;
    }
    updateAstrolabeFromPointer(px, py) {
      const rad = Math.atan2(py - this.centerY, px - this.centerX);
      const deg = wrapDeg(import_phaser.default.Math.RadToDeg(rad) + 90);
      this.setPredictedLongitude(deg);
    }
    moveProbeToPointer(px, py) {
      const r = this.plotRadius * 0.92;
      let nx = (px - this.centerX) / r;
      let ny = (py - this.centerY) / r;
      const mag = Math.hypot(nx, ny);
      if (mag > 0.88) {
        nx = nx / mag * 0.88;
        ny = ny / mag * 0.88;
      }
      this.simState.probeX = nx;
      this.simState.probeY = ny;
      this.updateProbeTelemetry();
      this.emitState();
    }
    getResidualScreenPos(res, uranusR) {
      const rad = import_phaser.default.Math.DegToRad(res.angleDeg - 90);
      const wiggleOffset = res.residualArcsec / 127 * (this.plotRadius * 0.085);
      const r = uranusR + wiggleOffset;
      return {
        x: this.centerX + Math.cos(rad) * r,
        y: this.centerY + Math.sin(rad) * r
      };
    }
    getTelescopeObjectPos(lonOffsetFromTrue, latOffset) {
      const objLon = wrapDeg(this.simState.trueLongitudeDeg + lonOffsetFromTrue);
      const dLon = shortestAngleDiff(objLon, this.simState.telescopeLonDeg);
      const dLat = latOffset - this.simState.telescopeLatOffset;
      const pxPerDeg = this.plotRadius * 2 / 22;
      const pxPerLat = this.plotRadius * 2 / 1.6;
      return {
        x: this.centerX + dLon * pxPerDeg,
        y: this.centerY + dLat * pxPerLat
      };
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      if (!this.paused) {
        this.handleKeyboard(dt);
        this.advanceSimulation(dt);
      }
      this.renderFrame();
    }
    handleKeyboard(dt) {
      if (this.simState.screen !== "playing") return;
      const left = this.cursors?.left.isDown || this.keyA?.isDown;
      const right = this.cursors?.right.isDown || this.keyD?.isDown;
      const up = this.cursors?.up.isDown || this.keyW?.isDown;
      const down = this.cursors?.down.isDown || this.keyS?.isDown;
      if (this.simState.phase === 1) {
        if (left) this.setPredictedLongitude(this.simState.predictedLongitudeDeg - 65 * dt);
        if (right) this.setPredictedLongitude(this.simState.predictedLongitudeDeg + 65 * dt);
        if (up && Math.floor(this.elapsedSec * 8) !== Math.floor((this.elapsedSec + dt) * 8)) {
          this.setPredictedMass(this.simState.predictedMassEarth + 1);
        }
        if (down && Math.floor(this.elapsedSec * 8) !== Math.floor((this.elapsedSec + dt) * 8)) {
          this.setPredictedMass(this.simState.predictedMassEarth - 1);
        }
      } else if (this.simState.phase === 2) {
        let moved = false;
        if (left) {
          this.simState.telescopeLonDeg = wrapDeg(this.simState.telescopeLonDeg - 14 * dt);
          moved = true;
        }
        if (right) {
          this.simState.telescopeLonDeg = wrapDeg(this.simState.telescopeLonDeg + 14 * dt);
          moved = true;
        }
        if (up) {
          this.simState.telescopeLatOffset = import_phaser.default.Math.Clamp(this.simState.telescopeLatOffset - 0.85 * dt, -0.95, 0.95);
          moved = true;
        }
        if (down) {
          this.simState.telescopeLatOffset = import_phaser.default.Math.Clamp(this.simState.telescopeLatOffset + 0.85 * dt, -0.95, 0.95);
          moved = true;
        }
        if (moved) {
          this.updateTelescopeSignal();
          this.emitState();
        }
        if (this.keySpace && import_phaser.default.Input.Keyboard.JustDown(this.keySpace)) {
          this.captureTelescopeTarget();
        }
      } else if (this.simState.phase === 3) {
        let moved = false;
        const spd = 0.95 * dt;
        if (left) {
          this.simState.probeX -= spd;
          moved = true;
        }
        if (right) {
          this.simState.probeX += spd;
          moved = true;
        }
        if (up) {
          this.simState.probeY -= spd;
          moved = true;
        }
        if (down) {
          this.simState.probeY += spd;
          moved = true;
        }
        if (moved) {
          const mag = Math.hypot(this.simState.probeX, this.simState.probeY);
          if (mag > 0.88) {
            this.simState.probeX = this.simState.probeX / mag * 0.88;
            this.simState.probeY = this.simState.probeY / mag * 0.88;
          }
          this.updateProbeTelemetry();
          this.emitState();
        }
        if (this.keySpace && import_phaser.default.Input.Keyboard.JustDown(this.keySpace)) {
          this.performProbeScan();
        }
      }
    }
    advanceSimulation(dt) {
      this.elapsedSec += dt;
      this.uranusOrbitAngleDeg = wrapDeg(this.uranusOrbitAngleDeg + 7.5 * dt);
      this.sunSprite.rotation += 0.14 * dt;
      if (this.shutterFlashAlpha > 0) {
        this.shutterFlashAlpha = Math.max(0, this.shutterFlashAlpha - dt * 2.4);
      }
      if (this.scanPulseAlpha > 0) {
        this.scanPulseRadius += 190 * dt;
        this.scanPulseAlpha = Math.max(0, this.scanPulseAlpha - dt * 1.6);
      }
      if (this.simState.phase === 3) {
        for (const s of this.windStreaks) {
          s.x += s.speed * dt;
          if (s.x > 1.05) s.x = -1.05;
          if (s.x < -1.05) s.x = 1.05;
        }
        for (const spot of this.darkSpots) {
          spot.normX += spot.driftSpeed * dt;
          if (spot.normX < -0.58) spot.normX = 0.58;
          if (spot.normX > 0.58) spot.normX = -0.58;
          spot.lifePhase += dt * 1.1;
        }
      }
    }
    renderFrame() {
      this.gfxBack.clear();
      this.gfxFront.clear();
      if (this.simState.phase === 1) {
        this.renderPhase1();
      } else if (this.simState.phase === 2) {
        this.renderPhase2();
      } else {
        this.renderPhase3();
      }
    }
    renderPhase1() {
      const cx = this.centerX;
      const cy = this.centerY;
      const R = this.plotRadius;
      const uranusR = R * 0.62;
      const neptuneOrbitR = R * 0.94;
      this.gfxBack.fillStyle(661032, 0.72);
      this.gfxBack.fillCircle(cx, cy, R * 1.06);
      this.gfxBack.lineStyle(1, 13938487, 0.22);
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = import_phaser.default.Math.DegToRad(deg - 90);
        this.gfxBack.lineBetween(cx + Math.cos(rad) * R * 0.16, cy + Math.sin(rad) * R * 0.16, cx + Math.cos(rad) * R * 1.03, cy + Math.sin(rad) * R * 1.03);
      }
      this.gfxBack.strokeCircle(cx, cy, R * 0.34);
      this.gfxBack.strokeCircle(cx, cy, R * 0.8);
      this.gfxBack.lineStyle(4, 12092939, 0.9);
      this.gfxBack.strokeCircle(cx, cy, R * 1.03);
      this.gfxBack.lineStyle(1.5, 15980926, 0.95);
      this.gfxBack.strokeCircle(cx, cy, R * 0.99);
      for (let deg = 0; deg < 360; deg += 5) {
        const rad = import_phaser.default.Math.DegToRad(deg - 90);
        const major = deg % 30 === 0;
        const inner = major ? R * 0.95 : R * 0.99;
        const outer = R * 1.04;
        this.gfxBack.lineStyle(major ? 2 : 1, major ? 15980926 : 13938487, major ? 0.9 : 0.45);
        this.gfxBack.lineBetween(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner, cx + Math.cos(rad) * outer, cy + Math.sin(rad) * outer);
      }
      this.gfxBack.lineStyle(2, 13938487, 0.72);
      for (let deg = 0; deg < 360; deg += 8) {
        const a1 = import_phaser.default.Math.DegToRad(deg - 90);
        const a2 = import_phaser.default.Math.DegToRad(deg + 4 - 90);
        this.gfxBack.lineBetween(cx + Math.cos(a1) * uranusR, cy + Math.sin(a1) * uranusR, cx + Math.cos(a2) * uranusR, cy + Math.sin(a2) * uranusR);
      }
      this.gfxBack.lineStyle(2.5, 5169900, 0.82);
      this.gfxBack.beginPath();
      for (let deg = 0; deg <= 360; deg += 4) {
        const diff = Math.abs(shortestAngleDiff(deg, this.simState.trueLongitudeDeg));
        const bulge = Math.max(0, Math.cos(Math.min(diff, 90) * Math.PI / 180)) * (R * 0.085);
        const r = uranusR + bulge;
        const rad = import_phaser.default.Math.DegToRad(deg - 90);
        const x = cx + Math.cos(rad) * r;
        const y = cy + Math.sin(rad) * r;
        if (deg === 0) this.gfxBack.moveTo(x, y);
        else this.gfxBack.lineTo(x, y);
      }
      this.gfxBack.strokePath();
      const uDiff = Math.abs(shortestAngleDiff(this.uranusOrbitAngleDeg, this.simState.trueLongitudeDeg));
      const uBulge = Math.max(0, Math.cos(Math.min(uDiff, 90) * Math.PI / 180)) * (R * 0.085);
      const uRad = import_phaser.default.Math.DegToRad(this.uranusOrbitAngleDeg - 90);
      const ux = cx + Math.cos(uRad) * (uranusR + uBulge);
      const uy = cy + Math.sin(uRad) * (uranusR + uBulge);
      this.uranusSprite.setPosition(ux, uy);
      this.uranusLabel.setPosition(ux, uy - this.plotRadius * 0.11);
      const predRad = import_phaser.default.Math.DegToRad(this.simState.predictedLongitudeDeg - 90);
      const predX = cx + Math.cos(predRad) * neptuneOrbitR;
      const predY = cy + Math.sin(predRad) * neptuneOrbitR;
      this.gfxFront.lineStyle(2, 15980926, 0.55);
      this.gfxFront.lineBetween(cx, cy, predX, predY);
      const massRadius = 11 + (this.simState.predictedMassEarth - 5) / 25 * 14;
      this.gfxFront.fillStyle(1789912, 0.45);
      this.gfxFront.fillCircle(predX, predY, massRadius);
      this.gfxFront.lineStyle(2.5, 15980926, 1);
      this.gfxFront.strokeCircle(predX, predY, massRadius);
      this.gfxFront.lineStyle(1.5, 5169900, 0.9);
      this.gfxFront.strokeCircle(predX, predY, massRadius + 4 + Math.sin(this.elapsedSec * 4) * 2);
      this.hiddenLabel.setPosition(predX, predY - massRadius - 14);
      this.hiddenLabel.setText(`PREDICTED (${Math.round(this.simState.predictedLongitudeDeg)}\xB0)`);
      for (const res of this.residuals) {
        const pos = this.getResidualScreenPos(res, uranusR);
        const pulse = 1 + Math.sin(this.elapsedSec * 4.5 + res.id) * 0.2;
        if (res.inspected) {
          const trueRad = import_phaser.default.Math.DegToRad(this.simState.trueLongitudeDeg - 90);
          const trueTargetX = cx + Math.cos(trueRad) * neptuneOrbitR;
          const trueTargetY = cy + Math.sin(trueRad) * neptuneOrbitR;
          const obsAngle = Math.atan2(trueTargetY - pos.y, trueTargetX - pos.x);
          const arrowLen = R * 0.24;
          const tipX = pos.x + Math.cos(obsAngle) * arrowLen;
          const tipY = pos.y + Math.sin(obsAngle) * arrowLen;
          this.gfxFront.lineStyle(3, 5169900, 0.95);
          this.gfxFront.lineBetween(pos.x, pos.y, tipX, tipY);
          this.drawArrowHead(this.gfxFront, tipX, tipY, obsAngle, 8, 5169900);
          const predAngle = Math.atan2(predY - pos.y, predX - pos.x);
          const predLen = arrowLen * (0.55 + this.simState.predictedMassEarth / 30 * 0.72);
          const pTipX = pos.x + Math.cos(predAngle) * predLen;
          const pTipY = pos.y + Math.sin(predAngle) * predLen;
          this.gfxFront.lineStyle(2, 15980926, 0.85);
          this.gfxFront.lineBetween(pos.x, pos.y, pTipX, pTipY);
          this.drawArrowHead(this.gfxFront, pTipX, pTipY, predAngle, 6, 15980926);
          this.gfxFront.fillStyle(5169900, 1);
          this.gfxFront.fillCircle(pos.x, pos.y, 7);
          this.gfxFront.lineStyle(2, 16777215, 1);
          this.gfxFront.strokeCircle(pos.x, pos.y, 7);
        } else {
          this.gfxFront.lineStyle(2, 5169900, 0.65);
          this.gfxFront.strokeCircle(pos.x, pos.y, 12 * pulse);
          this.gfxFront.fillStyle(5169900, 0.9);
          this.gfxFront.fillCircle(pos.x, pos.y, 6);
        }
      }
    }
    renderPhase2() {
      const cx = this.centerX;
      const cy = this.centerY;
      const R = this.plotRadius * 1.02;
      this.gfxBack.fillStyle(330518, 0.72);
      this.gfxBack.fillRect(0, 0, this.viewW, this.viewH);
      this.gfxBack.fillStyle(264727, 0.98);
      this.gfxBack.fillCircle(cx, cy, R);
      const pxPerDeg = this.plotRadius * 2 / 22;
      const pxPerLat = this.plotRadius * 2 / 1.6;
      for (const st of this.skyStars) {
        let dLon = shortestAngleDiff(wrapDeg(this.simState.trueLongitudeDeg + st.lonOffsetDeg), this.simState.telescopeLonDeg);
        dLon = ((dLon + 18) % 36 + 36) % 36 - 18;
        const dLat = st.latOffset - this.simState.telescopeLatOffset;
        const sx = cx + dLon * pxPerDeg;
        const sy = cy + dLat * pxPerLat;
        if (import_phaser.default.Math.Distance.Between(sx, sy, cx, cy) > R - 7) continue;
        const twinkle = 0.52 + 0.48 * Math.sin(this.elapsedSec * st.twinkleSpeed + st.twinklePhase);
        this.gfxBack.fillStyle(st.color, st.baseAlpha * twinkle);
        this.gfxBack.fillCircle(sx, sy, st.size);
      }
      const nepPos = this.getTelescopeObjectPos(0, this.trueLatOffset);
      const inView = import_phaser.default.Math.Distance.Between(nepPos.x, nepPos.y, cx, cy) <= R - 10;
      this.neptuneSprite.setVisible(inView);
      if (inView) {
        this.neptuneSprite.setPosition(nepPos.x, nepPos.y);
        this.gfxBack.fillStyle(2980852, 0.34);
        this.gfxBack.fillCircle(nepPos.x, nepPos.y, this.neptuneSprite.displayWidth * 0.76);
      }
      this.gfxFront.lineStyle(12, 330518, 0.95);
      this.gfxFront.strokeCircle(cx, cy, R + 8);
      this.gfxFront.lineStyle(7, 9069832, 1);
      this.gfxFront.strokeCircle(cx, cy, R + 2);
      this.gfxFront.lineStyle(3, 15980926, 1);
      this.gfxFront.strokeCircle(cx, cy, R - 2);
      const targetDist = this.getTelescopeTargetDistance();
      const locked = targetDist <= 3.6;
      const reticleColor = locked ? 5169900 : 13938487;
      this.gfxFront.lineStyle(1.5, reticleColor, 0.55);
      this.gfxFront.lineBetween(cx - R + 10, cy, cx - 26, cy);
      this.gfxFront.lineBetween(cx + 26, cy, cx + R - 10, cy);
      this.gfxFront.lineBetween(cx, cy - R + 10, cx, cy - 26);
      this.gfxFront.lineBetween(cx, cy + 26, cx, cy + R - 10);
      this.gfxFront.lineStyle(locked ? 2.5 : 1.5, reticleColor, locked ? 0.95 : 0.7);
      this.gfxFront.strokeCircle(cx, cy, 26);
      this.gfxFront.strokeCircle(cx, cy, R * 0.52);
      if (this.shutterFlashAlpha > 0) {
        this.gfxFront.fillStyle(16115396, this.shutterFlashAlpha);
        this.gfxFront.fillCircle(cx, cy, R);
      }
    }
    renderPhase3() {
      const cx = this.centerX;
      const cy = this.centerY;
      const R = this.plotRadius * 0.96;
      this.gfxBack.fillStyle(1789912, 0.22);
      this.gfxBack.fillCircle(cx, cy, R * 1.12);
      for (const st of this.windStreaks) {
        const band = this.windBands[st.bandIdx];
        const y = cy + st.yOffset * R;
        const halfChord = Math.sqrt(Math.max(0, 1 - st.yOffset * st.yOffset)) * R * 0.94;
        const x1 = cx + st.x * halfChord;
        const x2 = x1 + st.length * R * band.direction;
        const clampedX1 = import_phaser.default.Math.Clamp(x1, cx - halfChord, cx + halfChord);
        const clampedX2 = import_phaser.default.Math.Clamp(x2, cx - halfChord, cx + halfChord);
        if (Math.abs(clampedX2 - clampedX1) < 4) continue;
        const color = band.measured ? 6220500 : 10875900;
        this.gfxFront.lineStyle(band.id === 1 ? 2.6 : 1.8, color, st.alpha);
        this.gfxFront.lineBetween(clampedX1, y, clampedX2, y);
      }
      this.gfxFront.lineStyle(1.5, 13938487, 0.55);
      for (const latY of [-0.32, 0.32]) {
        const y = cy + latY * R;
        const halfChord = Math.sqrt(1 - latY * latY) * R;
        this.gfxFront.lineBetween(cx - halfChord, y, cx + halfChord, y);
      }
      this.gfxFront.lineStyle(3, 13938487, 0.85);
      this.gfxFront.strokeCircle(cx, cy, R * 1.03);
      this.darkSpots.forEach((spot, idx) => {
        const sp = this.darkSpotSprites[idx];
        if (!sp) return;
        const sx = cx + spot.normX * R;
        const sy = cy + spot.normY * R;
        sp.setPosition(sx, sy);
        sp.setAlpha(0.75 + 0.2 * Math.sin(spot.lifePhase));
        this.gfxFront.lineStyle(2, spot.scanned ? 6220500 : 15980926, spot.scanned ? 0.9 : 0.75);
        this.gfxFront.strokeEllipse(sx, sy, sp.displayWidth * 0.95, sp.displayHeight * 0.95);
      });
      const px = cx + this.simState.probeX * R;
      const py = cy + this.simState.probeY * R;
      this.probeSprite.setPosition(px, py);
      this.probeSprite.rotation = Math.sin(this.elapsedSec * 3) * 0.08;
      if (this.scanPulseAlpha > 0) {
        this.gfxFront.lineStyle(3, 5169900, this.scanPulseAlpha);
        this.gfxFront.strokeCircle(px, py, this.scanPulseRadius);
      }
    }
    drawArrowHead(gfx, tipX, tipY, angle, size, color) {
      const a1 = angle + Math.PI * 0.78;
      const a2 = angle - Math.PI * 0.78;
      gfx.fillStyle(color, 1);
      gfx.fillTriangle(
        tipX,
        tipY,
        tipX + Math.cos(a1) * size,
        tipY + Math.sin(a1) * size,
        tipX + Math.cos(a2) * size,
        tipY + Math.sin(a2) * size
      );
    }
  };

  // src/education.ts
  var TUTORIAL_STEPS = [
    {
      badge: "INTERACTIVE TUTORIAL \u2022 STEP 1 OF 3",
      title: "Spot the Orbital Wiggles",
      body: "Look at the glowing cyan dots along Uranus\u2019s orbit. Each dot marks a year when Uranus drifted slightly away from its expected path. Tap or click at least 3 cyan dots to inspect which direction an invisible force is pulling Uranus!",
      vocab: "<strong>Orbital Residual:</strong> The tiny wobble between where a planet <em>should</em> be (dashed gold path) and where astronomers <em>actually</em> see it."
    },
    {
      badge: "INTERACTIVE TUTORIAL \u2022 STEP 2 OF 3",
      title: "Rotate the Brass Astrolabe",
      body: "Drag the golden brass astrolabe ring directly on the star chart\u2014or use the Longitude & Mass sliders below\u2014until your predicted gravity arrows line up with Uranus\u2019s observed wiggles and reach over 85% Gravity Fit.",
      vocab: "<strong>Triangulation:</strong> Using multiple clues (several years of orbital tugs) to pinpoint the exact location of an unseen object."
    },
    {
      badge: "INTERACTIVE TUTORIAL \u2022 STEP 3 OF 3",
      title: "Aim the Observatory Telescope",
      body: "Once your coordinates are locked, look through the brass telescope eyepiece! Drag the night sky (or use arrow buttons) to find the steady cobalt-blue disc of Neptune\u2014unlike twinkling stars, planets shine with calm, steady light.",
      vocab: "<strong>First-Night Discovery:</strong> In 1846, astronomers pointed a telescope at the exact spot predicted on paper and found Neptune within a single hour!"
    }
  ];
  var CONCEPT_CARDS = {
    orbital_residuals: {
      id: "orbital_residuals",
      badge: "CONCEPT 1 \u2022 ORBITAL RESIDUALS",
      title: "Why Is Uranus Wobbling?",
      body: "After Uranus was discovered, astronomers carefully charted its path for decades. Yet year after year, Uranus sped up slightly, then slowed down\u2014refusing to stay on its predicted gold line! Something massive and unseen had to be tugging on it from farther out in space.",
      vocab: "<strong>Plain English:</strong> An <em>orbital residual</em> is like noticing a sailboat drifting sideways even when the wheel is straight\u2014a hidden current is pulling it!"
    },
    gravitational_perturbation: {
      id: "gravitational_perturbation",
      badge: "CONCEPT 2 \u2022 GRAVITATIONAL PERTURBATION",
      title: "Invisible Gravity Tugs",
      body: "Every planet pulls on every other planet through gravity. When Uranus approaches an unseen outer planet, gravity tugs it forward; after Uranus passes by, gravity pulls it backward. Now rotate your Brass Astrolabe and adjust the planet\u2019s Mass until the Gravity Fit exceeds 85%!",
      vocab: "<strong>Gravitational Perturbation:</strong> A gentle gravitational tug from a neighboring planet that nudges an orbit slightly off-course."
    },
    triangulation: {
      id: "triangulation",
      badge: "CONCEPT 3 \u2022 TELESCOPE TRIANGULATION",
      title: "Scanning the Predicted Sector",
      body: "Your math narrowed down the entire 360\xB0 sky to one tiny target sector! Pan the circular brass eyepiece around your predicted longitude. Background stars twinkle and stay pinpoint-sharp, while Neptune appears as a tiny, steady cobalt-blue disc.",
      vocab: "<strong>Celestial Longitude:</strong> A 0\xB0\u2013360\xB0 compass angle around the Sun that tells astronomers exactly where along the sky to point their telescope."
    },
    supersonic_winds: {
      id: "supersonic_winds",
      badge: "CONCEPT 4 \u2022 SUPERSONIC METHANE WINDS",
      title: "Fastest Winds in the Solar System!",
      body: 'Welcome to Neptune\u2019s upper atmosphere! Even though Neptune is 30 times farther from the Sun than Earth, its internal heat drives screaming jet streams up to 2,100 km/h\u2014faster than the speed of sound on Earth! Move your brass probe across 3 different latitude bands and click "Scan Reading".',
      vocab: "<strong>Methane Ice Clouds:</strong> Methane gas absorbs red sunlight and reflects deep blue light, giving Neptune its vivid cobalt color."
    },
    great_dark_spot: {
      id: "great_dark_spot",
      badge: "CONCEPT 5 \u2022 THE GREAT DARK SPOT",
      title: "Giant Transient Storms",
      body: "You spotted a Great Dark Spot\u2014an Earth-sized anti-cyclonic storm system! Unlike Jupiter\u2019s centuries-old Great Red Spot, Neptune\u2019s dark spots are transient: they form, drift across the blue clouds, and vanish within a few years.",
      vocab: "<strong>Transient Storm:</strong> A temporary giant hurricane in Neptune\u2019s atmosphere framed by bright white high-altitude methane cirrus clouds."
    }
  };
  var GLOSSARY_ITEMS = [
    {
      term: "Orbital Residual",
      definition: "The tiny difference (wobble) between where gravity equations say a planet should be and where astronomers actually observe it."
    },
    {
      term: "Gravitational Perturbation",
      definition: "The gentle gravitational pull that one planet exerts on another, causing small shifts in speed and orbital shape."
    },
    {
      term: "Triangulation & Astrolabe",
      definition: "Using angles from multiple observations\u2014measured with a graduated brass degree ring\u2014to calculate the exact position of an unseen target."
    },
    {
      term: "Earth Mass (M\u2295)",
      definition: "A unit comparing a planet\u2019s mass to Earth. Neptune is about 17 times as massive as Earth (17 M\u2295)!"
    },
    {
      term: "Supersonic Methane Winds",
      definition: "High-speed atmospheric jet streams on Neptune reaching 2,100 km/h\u2014faster than the speed of sound\u2014whipping bright methane-ice clouds across the globe."
    },
    {
      term: "Great Dark Spot",
      definition: "A massive, Earth-sized dark blue storm vortex on Neptune that forms and disappears over a few years."
    }
  ];

  // src/ui.ts
  function el(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing UI element #${id}`);
    return node;
  }
  var UIController = class {
    cb;
    tutorialIndex = 0;
    toastTimer = null;
    // Cached DOM refs
    titleOverlay = el("title-overlay");
    hudTop = el("hud-top");
    hudBottom = el("hud-bottom");
    phaseKicker = el("hud-phase-kicker");
    phaseTitle = el("hud-phase-title");
    phaseObjective = el("hud-phase-objective");
    hudScore = el("hud-score");
    btnMute = el("btn-mute");
    toastBanner = el("toast-banner");
    // Docks
    dockPhase1 = el("dock-phase1");
    dockPhase2 = el("dock-phase2");
    dockPhase3 = el("dock-phase3");
    // Phase 1 controls
    sliderLon = el("slider-longitude");
    valLon = el("val-longitude");
    sliderMass = el("slider-mass");
    valMass = el("val-mass");
    valFit = el("val-fit");
    fitBarFill = el("fit-bar-fill");
    chkWiggles = el("chk-wiggles");
    chkAlign = el("chk-align");
    chkLock = el("chk-lock");
    btnLock = el("btn-lock-prediction");
    // Phase 2 controls
    telPredicted = el("tel-predicted");
    telAim = el("tel-aim");
    telSignal = el("tel-signal");
    // Phase 3 controls
    atmoBand = el("atmo-band");
    atmoSpeed = el("atmo-speed");
    atmoBandsCount = el("atmo-bands-count");
    atmoSpotsCount = el("atmo-spots-count");
    // Modals
    tutorialModal = el("tutorial-modal");
    tutBadge = el("tut-badge");
    tutTitle = el("tut-title");
    tutBody = el("tut-body");
    tutVocab = el("tut-vocab");
    tutDots = el("tut-dots");
    btnTutNext = el("btn-tut-next");
    conceptModal = el("concept-modal");
    conceptBadge = el("concept-badge");
    conceptTitle = el("concept-title");
    conceptBody = el("concept-body");
    conceptVocab = el("concept-vocab");
    discoveryModal = el("discovery-modal");
    discPredLon = el("disc-pred-lon");
    discTrueLon = el("disc-true-lon");
    discError = el("disc-error");
    discMass = el("disc-mass");
    victoryModal = el("victory-modal");
    vicScore = el("vic-score");
    vicBest = el("vic-best");
    vicBands = el("vic-bands");
    vicSpots = el("vic-spots");
    glossaryModal = el("glossary-modal");
    glossaryList = el("glossary-list");
    constructor(cb) {
      this.cb = cb;
      this.buildGlossary();
      this.bindEvents();
    }
    buildGlossary() {
      this.glossaryList.innerHTML = GLOSSARY_ITEMS.map(
        (item) => `
        <div class="glossary-item">
          <h3>${item.term}</h3>
          <p>${item.definition}</p>
        </div>
      `
      ).join("");
    }
    bindEvents() {
      el("btn-start-game").addEventListener("click", () => {
        this.cb.onStartExpedition();
      });
      el("btn-reset").addEventListener("click", () => {
        this.cb.onUiClick();
        this.cb.onReset();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMuteIcon(muted);
      });
      el("btn-glossary").addEventListener("click", () => {
        this.cb.onUiClick();
        this.setHudVisible(false);
        this.glossaryModal.classList.remove("hidden");
      });
      el("btn-glossary-close").addEventListener("click", () => {
        this.cb.onUiClick();
        this.glossaryModal.classList.add("hidden");
        this.setHudVisible(true);
      });
      this.sliderLon.addEventListener("input", () => {
        this.cb.onLongitudeChange(Number(this.sliderLon.value));
      });
      el("btn-lon-minus").addEventListener("click", () => {
        const next = (Number(this.sliderLon.value) - 3 + 360) % 360;
        this.cb.onLongitudeChange(next);
      });
      el("btn-lon-plus").addEventListener("click", () => {
        const next = (Number(this.sliderLon.value) + 3) % 360;
        this.cb.onLongitudeChange(next);
      });
      this.sliderMass.addEventListener("input", () => {
        this.cb.onMassChange(Number(this.sliderMass.value));
      });
      el("btn-mass-minus").addEventListener("click", () => {
        this.cb.onMassChange(Math.max(5, Number(this.sliderMass.value) - 1));
      });
      el("btn-mass-plus").addEventListener("click", () => {
        this.cb.onMassChange(Math.min(30, Number(this.sliderMass.value) + 1));
      });
      this.btnLock.addEventListener("click", () => {
        this.cb.onLockPrediction();
      });
      el("btn-pan-left").addEventListener("click", () => this.cb.onPanTelescope(-2.5, 0));
      el("btn-pan-right").addEventListener("click", () => this.cb.onPanTelescope(2.5, 0));
      el("btn-pan-up").addEventListener("click", () => this.cb.onPanTelescope(0, -0.14));
      el("btn-pan-down").addEventListener("click", () => this.cb.onPanTelescope(0, 0.14));
      el("btn-capture-planet").addEventListener("click", () => this.cb.onCapturePlanet());
      el("btn-enter-phase3").addEventListener("click", () => {
        this.discoveryModal.classList.add("hidden");
        this.cb.onEnterPhase3();
      });
      el("btn-probe-scan").addEventListener("click", () => this.cb.onProbeScan());
      el("btn-play-again").addEventListener("click", () => {
        this.victoryModal.classList.add("hidden");
        this.cb.onPlayAgain();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.cb.onUiClick();
        if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
          this.tutorialIndex++;
          this.renderTutorialStep();
        } else {
          this.tutorialModal.classList.add("hidden");
          this.cb.onTutorialDone();
        }
      });
      el("btn-tut-skip").addEventListener("click", () => {
        this.cb.onUiClick();
        this.tutorialModal.classList.add("hidden");
        this.cb.onTutorialDone();
      });
      el("btn-concept-ok").addEventListener("click", () => {
        this.cb.onUiClick();
        this.conceptModal.classList.add("hidden");
        this.cb.onConceptDismissed();
      });
    }
    setMuteIcon(muted) {
      this.btnMute.textContent = muted ? "\u266A OFF" : "\u266A ON";
    }
    setHudVisible(visible) {
      this.hudTop.classList.toggle("hidden", !visible);
      this.hudBottom.classList.toggle("hidden", !visible);
    }
    isFullscreenModalOpen() {
      return !this.conceptModal.classList.contains("hidden") || !this.discoveryModal.classList.contains("hidden") || !this.victoryModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden");
    }
    showTitle(visible) {
      this.titleOverlay.classList.toggle("hidden", !visible);
      this.setHudVisible(!visible);
    }
    showTutorial() {
      this.tutorialIndex = 0;
      this.renderTutorialStep();
      this.tutorialModal.classList.remove("hidden");
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      this.tutBadge.textContent = step.badge;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutVocab.innerHTML = step.vocab;
      this.btnTutNext.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? "Got it!" : "Next \u2192";
      this.tutDots.innerHTML = TUTORIAL_STEPS.map(
        (_, i) => `<span class="step-dot ${i === this.tutorialIndex ? "active" : ""}"></span>`
      ).join("");
    }
    showConcept(conceptId) {
      const card = CONCEPT_CARDS[conceptId];
      this.conceptBadge.textContent = card.badge;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.textContent = card.body;
      this.conceptVocab.innerHTML = card.vocab;
      this.setHudVisible(false);
      this.conceptModal.classList.remove("hidden");
    }
    showDiscoveryReveal(state) {
      this.discPredLon.textContent = `${Math.round(state.predictedLongitudeDeg)}\xB0`;
      this.discTrueLon.textContent = `${Math.round(state.trueLongitudeDeg)}\xB0`;
      this.discError.textContent = state.angularErrorDeg <= 1.5 ? `${state.angularErrorDeg.toFixed(1)}\xB0 off \u2014 Bullseye!` : `${state.angularErrorDeg.toFixed(1)}\xB0 off \u2014 Found!`;
      this.discMass.textContent = `${state.predictedMassEarth} M\u2295 (True: ${state.trueMassEarth} M\u2295)`;
      this.setHudVisible(false);
      this.discoveryModal.classList.remove("hidden");
    }
    showVictory(state) {
      this.vicScore.textContent = state.score.toLocaleString();
      this.vicBest.textContent = state.bestScore.toLocaleString();
      this.vicBands.textContent = `${state.bandsMeasured} / 3`;
      this.vicSpots.textContent = `${state.spotsScanned} / 2`;
      this.setHudVisible(false);
      this.victoryModal.classList.remove("hidden");
    }
    hideAllModals() {
      this.tutorialModal.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.discoveryModal.classList.add("hidden");
      this.victoryModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
    }
    showToast(message, durationMs = 2600) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
        this.toastTimer = null;
      }, durationMs);
    }
    syncState(state, signalLabel) {
      this.hudScore.textContent = String(state.score);
      const showHud = state.screen !== "title" && !this.isFullscreenModalOpen();
      this.setHudVisible(showHud);
      this.dockPhase1.classList.toggle("hidden", state.phase !== 1);
      this.dockPhase2.classList.toggle("hidden", state.phase !== 2);
      this.dockPhase3.classList.toggle("hidden", state.phase !== 3);
      if (state.phase === 1) {
        this.phaseKicker.textContent = "PHASE 1 OF 3 \u2022 ASTROMETRY PLOTTER";
        this.phaseTitle.textContent = "Orbital Residual Analysis";
        if (state.inspectedCount < 3) {
          this.phaseObjective.textContent = `Tap/click ${3 - state.inspectedCount} more glowing cyan wiggle(s) on Uranus\u2019s orbit.`;
        } else if (state.fitPercent < 85) {
          this.phaseObjective.textContent = "Drag the brass astrolabe ring & adjust Mass until Gravity Fit exceeds 85%.";
        } else {
          this.phaseObjective.textContent = 'Strong match! Click "Lock Prediction" to aim the observatory telescope.';
        }
        const lonInt = Math.round((state.predictedLongitudeDeg % 360 + 360) % 360);
        this.sliderLon.value = String(lonInt);
        this.valLon.textContent = `${lonInt}\xB0`;
        this.sliderMass.value = String(Math.round(state.predictedMassEarth));
        this.valMass.textContent = `${Math.round(state.predictedMassEarth)} M\u2295`;
        this.valFit.textContent = `${Math.round(state.fitPercent)}%`;
        this.fitBarFill.style.width = `${Math.max(4, Math.min(100, state.fitPercent))}%`;
        const wigglesDone = state.inspectedCount >= 3;
        const alignDone = state.fitPercent >= 85;
        this.chkWiggles.textContent = `${wigglesDone ? "\u2713" : "\u25CB"} Inspect 3 Orbital Wiggles (${Math.min(state.inspectedCount, 3)}/3)`;
        this.chkWiggles.classList.toggle("done", wigglesDone);
        this.chkAlign.textContent = `${alignDone ? "\u2713" : "\u25CB"} Align Astrolabe & Mass (${Math.round(state.fitPercent)}%)`;
        this.chkAlign.classList.toggle("done", alignDone);
        this.chkLock.classList.toggle("done", false);
      } else if (state.phase === 2) {
        this.phaseKicker.textContent = "PHASE 2 OF 3 \u2022 OBSERVATORY TELESCOPE";
        this.phaseTitle.textContent = "First-Night Sky Search";
        this.phaseObjective.textContent = "Drag the sky or use arrows to center the steady cobalt-blue planet, then click Capture.";
        this.telPredicted.textContent = `${Math.round(state.predictedLongitudeDeg)}\xB0`;
        this.telAim.textContent = `${((state.telescopeLonDeg % 360 + 360) % 360).toFixed(1)}\xB0`;
        if (signalLabel) {
          this.telSignal.textContent = signalLabel;
        }
      } else {
        this.phaseKicker.textContent = "PHASE 3 OF 3 \u2022 ATMOSPHERIC RADAR";
        this.phaseTitle.textContent = "Neptune Wind & Storm Explorer";
        this.phaseObjective.textContent = "Move the brass probe across 3 wind bands & 2 Great Dark Spots, then click Scan Reading.";
        this.atmoBand.textContent = state.currentBandName;
        this.atmoSpeed.textContent = `${state.currentWindKmh.toLocaleString()} km/h`;
        this.atmoBandsCount.textContent = `${state.bandsMeasured} / 3`;
        this.atmoSpotsCount.textContent = `${state.spotsScanned} / 2`;
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new ObservatoryAudio();
    void audio.init();
    const savedBest = await loadState("neptune_best_score", 0);
    const scene = new ObservatoryScene();
    const ui = new UIController({
      onStartExpedition: () => {
        audio.unlockAndStartBgm();
        audio.playChalkTap();
        ui.showTitle(false);
        scene.startExpedition();
        if (!scene.simState.tutorialCompleted) {
          ui.showTutorial();
        }
      },
      onReset: () => {
        audio.unlockAndStartBgm();
        ui.hideAllModals();
        scene.setPaused(false);
        scene.initNewSimulation(true, scene.simState.bestScore);
        ui.showToast("New orbital simulation generated! Inspect 3 cyan wiggles.");
      },
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        return audio.toggleMute();
      },
      onLongitudeChange: (deg) => {
        audio.unlockAndStartBgm();
        scene.setPredictedLongitude(deg);
      },
      onMassChange: (mass) => {
        audio.unlockAndStartBgm();
        scene.setPredictedMass(mass);
      },
      onLockPrediction: () => {
        audio.unlockAndStartBgm();
        scene.lockPrediction();
      },
      onPanTelescope: (dlon, dlat) => {
        audio.unlockAndStartBgm();
        scene.panTelescope(dlon, dlat);
      },
      onCapturePlanet: () => {
        audio.unlockAndStartBgm();
        scene.captureTelescopeTarget();
      },
      onEnterPhase3: () => {
        audio.unlockAndStartBgm();
        audio.playChalkTap();
        scene.setPaused(false);
        scene.setPhase(3);
      },
      onProbeScan: () => {
        audio.unlockAndStartBgm();
        scene.performProbeScan();
      },
      onPlayAgain: () => {
        audio.unlockAndStartBgm();
        audio.playChalkTap();
        ui.hideAllModals();
        scene.setPaused(false);
        scene.initNewSimulation(true, scene.simState.bestScore);
        ui.showToast("Fresh hidden orbit calculated! Ready for a new discovery.");
      },
      onTutorialDone: () => {
        scene.simState.tutorialCompleted = true;
        scene.setPaused(false);
      },
      onConceptDismissed: () => {
        scene.setPaused(false);
      },
      onUiClick: () => {
        audio.unlockAndStartBgm();
        audio.playChalkTap();
      }
    });
    ui.setMuteIcon(audio.isMuted());
    scene.bindHooks({
      audio,
      onStateChanged: (state, signalLabel) => {
        ui.syncState(state, signalLabel);
      },
      onTriggerConcept: (concept) => {
        scene.setPaused(true);
        audio.playChalkTap();
        ui.showConcept(concept);
      },
      onToast: (message) => {
        ui.showToast(message);
      },
      onDiscoveryComplete: (state) => {
        scene.setPaused(true);
        void saveState("neptune_best_score", state.bestScore);
        ui.showDiscoveryReveal(state);
      },
      onExpeditionVictory: (state) => {
        scene.setPaused(true);
        void saveState("neptune_best_score", state.bestScore);
        ui.showVictory(state);
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0A1628",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.events.once("ready", () => {
      const waitForScene = () => {
        if (scene.simState) {
          scene.setBestScore(savedBest);
          ui.syncState(scene.simState);
          ui.showTitle(true);
          registerAutoSave(
            () => ({
              neptune_best_score: scene.simState.bestScore
            }),
            { intervalMs: 15e3 }
          );
          window.game = {
            get state() {
              return scene.simState;
            },
            sim(seconds) {
              scene.simStep(seconds);
            },
            pause() {
              scene.setPaused(true);
            },
            resume() {
              scene.setPaused(false);
            },
            startExpedition() {
              audio.unlockAndStartBgm();
              ui.showTitle(false);
              scene.startExpedition();
              scene.simState.tutorialCompleted = true;
              scene.setPaused(false);
            },
            resetSimulation() {
              ui.hideAllModals();
              scene.setPaused(false);
              scene.initNewSimulation(true, scene.simState.bestScore);
            },
            setPhase(phase) {
              ui.hideAllModals();
              ui.showTitle(false);
              scene.simState.screen = "playing";
              scene.setPaused(false);
              scene.setPhase(phase);
            }
          };
        } else {
          requestAnimationFrame(waitForScene);
        }
      };
      waitForScene();
    });
    window.addEventListener("keydown", (e) => {
      if (scene.simState?.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        audio.unlockAndStartBgm();
        audio.playChalkTap();
        ui.showTitle(false);
        scene.startExpedition();
        if (!scene.simState.tutorialCompleted) {
          ui.showTutorial();
        }
      }
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXo3YkdLMS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lLnRzIiwgIi4uL3NyYy9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT2JzZXJ2YXRvcnlTY2VuZSc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcbmltcG9ydCB0eXBlIHsgR2FtZVBoYXNlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgT0ZMIGZvbnRzIHNvIENhbnZhcy9QaGFzZXIgdHlwb2dyYXBoeSByZW5kZXJzIGNsZWFubHkgb24gZmlyc3QgZnJhbWVcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBldmVuIGlmIEZvbnRGYWNlU2V0IHJlamVjdHNcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IE9ic2VydmF0b3J5QXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3Qgc2F2ZWRCZXN0ID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oJ25lcHR1bmVfYmVzdF9zY29yZScsIDApO1xuICBjb25zdCBzY2VuZSA9IG5ldyBPYnNlcnZhdG9yeVNjZW5lKCk7XG5cbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKHtcbiAgICBvblN0YXJ0RXhwZWRpdGlvbjogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlDaGFsa1RhcCgpO1xuICAgICAgdWkuc2hvd1RpdGxlKGZhbHNlKTtcbiAgICAgIHNjZW5lLnN0YXJ0RXhwZWRpdGlvbigpO1xuICAgICAgaWYgKCFzY2VuZS5zaW1TdGF0ZS50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgICB1aS5zaG93VHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uUmVzZXQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB1aS5oaWRlQWxsTW9kYWxzKCk7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgc2NlbmUuaW5pdE5ld1NpbXVsYXRpb24odHJ1ZSwgc2NlbmUuc2ltU3RhdGUuYmVzdFNjb3JlKTtcbiAgICAgIHVpLnNob3dUb2FzdCgnTmV3IG9yYml0YWwgc2ltdWxhdGlvbiBnZW5lcmF0ZWQhIEluc3BlY3QgMyBjeWFuIHdpZ2dsZXMuJyk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICByZXR1cm4gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIH0sXG4gICAgb25Mb25naXR1ZGVDaGFuZ2U6IChkZWcpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzY2VuZS5zZXRQcmVkaWN0ZWRMb25naXR1ZGUoZGVnKTtcbiAgICB9LFxuICAgIG9uTWFzc0NoYW5nZTogKG1hc3MpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzY2VuZS5zZXRQcmVkaWN0ZWRNYXNzKG1hc3MpO1xuICAgIH0sXG4gICAgb25Mb2NrUHJlZGljdGlvbjogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNjZW5lLmxvY2tQcmVkaWN0aW9uKCk7XG4gICAgfSxcbiAgICBvblBhblRlbGVzY29wZTogKGRsb24sIGRsYXQpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzY2VuZS5wYW5UZWxlc2NvcGUoZGxvbiwgZGxhdCk7XG4gICAgfSxcbiAgICBvbkNhcHR1cmVQbGFuZXQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzY2VuZS5jYXB0dXJlVGVsZXNjb3BlVGFyZ2V0KCk7XG4gICAgfSxcbiAgICBvbkVudGVyUGhhc2UzOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheUNoYWxrVGFwKCk7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgc2NlbmUuc2V0UGhhc2UoMyk7XG4gICAgfSxcbiAgICBvblByb2JlU2NhbjogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNjZW5lLnBlcmZvcm1Qcm9iZVNjYW4oKTtcbiAgICB9LFxuICAgIG9uUGxheUFnYWluOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheUNoYWxrVGFwKCk7XG4gICAgICB1aS5oaWRlQWxsTW9kYWxzKCk7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgc2NlbmUuaW5pdE5ld1NpbXVsYXRpb24odHJ1ZSwgc2NlbmUuc2ltU3RhdGUuYmVzdFNjb3JlKTtcbiAgICAgIHVpLnNob3dUb2FzdCgnRnJlc2ggaGlkZGVuIG9yYml0IGNhbGN1bGF0ZWQhIFJlYWR5IGZvciBhIG5ldyBkaXNjb3ZlcnkuJyk7XG4gICAgfSxcbiAgICBvblR1dG9yaWFsRG9uZTogKCkgPT4ge1xuICAgICAgc2NlbmUuc2ltU3RhdGUudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIG9uQ29uY2VwdERpc21pc3NlZDogKCkgPT4ge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIG9uVWlDbGljazogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlDaGFsa1RhcCgpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHVpLnNldE11dGVJY29uKGF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgc2NlbmUuYmluZEhvb2tzKHtcbiAgICBhdWRpbyxcbiAgICBvblN0YXRlQ2hhbmdlZDogKHN0YXRlLCBzaWduYWxMYWJlbCkgPT4ge1xuICAgICAgdWkuc3luY1N0YXRlKHN0YXRlLCBzaWduYWxMYWJlbCk7XG4gICAgfSxcbiAgICBvblRyaWdnZXJDb25jZXB0OiAoY29uY2VwdCkgPT4ge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgYXVkaW8ucGxheUNoYWxrVGFwKCk7XG4gICAgICB1aS5zaG93Q29uY2VwdChjb25jZXB0KTtcbiAgICB9LFxuICAgIG9uVG9hc3Q6IChtZXNzYWdlKSA9PiB7XG4gICAgICB1aS5zaG93VG9hc3QobWVzc2FnZSk7XG4gICAgfSxcbiAgICBvbkRpc2NvdmVyeUNvbXBsZXRlOiAoc3RhdGUpID0+IHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCduZXB0dW5lX2Jlc3Rfc2NvcmUnLCBzdGF0ZS5iZXN0U2NvcmUpO1xuICAgICAgdWkuc2hvd0Rpc2NvdmVyeVJldmVhbChzdGF0ZSk7XG4gICAgfSxcbiAgICBvbkV4cGVkaXRpb25WaWN0b3J5OiAoc3RhdGUpID0+IHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCduZXB0dW5lX2Jlc3Rfc2NvcmUnLCBzdGF0ZS5iZXN0U2NvcmUpO1xuICAgICAgdWkuc2hvd1ZpY3Rvcnkoc3RhdGUpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMEExNjI4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgaGVpZ2h0OiAnMTAwJScsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBXYWl0IHVudGlsIHNjZW5lIGZpbmlzaGVzIGNyZWF0ZSgpIGJlZm9yZSBzeW5jaW5nIHNhdmVkIGJlc3Qgc2NvcmUgJiBleHBvc2luZyB3aW5kb3cuZ2FtZVxuICBwaGFzZXJHYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCB3YWl0Rm9yU2NlbmUgPSAoKTogdm9pZCA9PiB7XG4gICAgICBpZiAoc2NlbmUuc2ltU3RhdGUpIHtcbiAgICAgICAgc2NlbmUuc2V0QmVzdFNjb3JlKHNhdmVkQmVzdCk7XG4gICAgICAgIHVpLnN5bmNTdGF0ZShzY2VuZS5zaW1TdGF0ZSk7XG4gICAgICAgIHVpLnNob3dUaXRsZSh0cnVlKTtcblxuICAgICAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgICAgICgpID0+ICh7XG4gICAgICAgICAgICBuZXB0dW5lX2Jlc3Rfc2NvcmU6IHNjZW5lLnNpbVN0YXRlLmJlc3RTY29yZSxcbiAgICAgICAgICB9KSxcbiAgICAgICAgICB7IGludGVydmFsTXM6IDE1MDAwIH0sXG4gICAgICAgICk7XG5cbiAgICAgICAgd2luZG93LmdhbWUgPSB7XG4gICAgICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICAgICAgcmV0dXJuIHNjZW5lLnNpbVN0YXRlO1xuICAgICAgICAgIH0sXG4gICAgICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICAgICAgc2NlbmUuc2ltU3RlcChzZWNvbmRzKTtcbiAgICAgICAgICB9LFxuICAgICAgICAgIHBhdXNlKCkge1xuICAgICAgICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgICAgIH0sXG4gICAgICAgICAgcmVzdW1lKCkge1xuICAgICAgICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgICAgICB9LFxuICAgICAgICAgIHN0YXJ0RXhwZWRpdGlvbigpIHtcbiAgICAgICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgICB1aS5zaG93VGl0bGUoZmFsc2UpO1xuICAgICAgICAgICAgc2NlbmUuc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgICAgICAgICBzY2VuZS5zaW1TdGF0ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgICAgIH0sXG4gICAgICAgICAgcmVzZXRTaW11bGF0aW9uKCkge1xuICAgICAgICAgICAgdWkuaGlkZUFsbE1vZGFscygpO1xuICAgICAgICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgICAgICAgIHNjZW5lLmluaXROZXdTaW11bGF0aW9uKHRydWUsIHNjZW5lLnNpbVN0YXRlLmJlc3RTY29yZSk7XG4gICAgICAgICAgfSxcbiAgICAgICAgICBzZXRQaGFzZShwaGFzZTogR2FtZVBoYXNlKSB7XG4gICAgICAgICAgICB1aS5oaWRlQWxsTW9kYWxzKCk7XG4gICAgICAgICAgICB1aS5zaG93VGl0bGUoZmFsc2UpO1xuICAgICAgICAgICAgc2NlbmUuc2ltU3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgICAgICAgIHNjZW5lLnNldFBoYXNlKHBoYXNlKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHdhaXRGb3JTY2VuZSk7XG4gICAgICB9XG4gICAgfTtcbiAgICB3YWl0Rm9yU2NlbmUoKTtcbiAgfSk7XG5cbiAgLy8gQWxsb3cgRW50ZXIgLyBTcGFjZSB0byBzdGFydCBmcm9tIHRpdGxlIHNjcmVlbiBjbGVhbmx5XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoc2NlbmUuc2ltU3RhdGU/LnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5Q2hhbGtUYXAoKTtcbiAgICAgIHVpLnNob3dUaXRsZShmYWxzZSk7XG4gICAgICBzY2VuZS5zdGFydEV4cGVkaXRpb24oKTtcbiAgICAgIGlmICghc2NlbmUuc2ltU3RhdGUudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgICAgdWkuc2hvd1R1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeUF1ZGlvIHtcbiAgcHJpdmF0ZSByZWFkb25seSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUaWNrVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjYyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICduZXB0dW5lX2hpZGRlbl9vcmJpdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vb2JzZXJ2YXRvcnlfYmdtLm1wMycsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldFNmeFRhcmdldCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBkZXN0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBkZXN0IH07XG4gIH1cblxuICAvKiogQ3Jpc3AgbWVjaGFuaWNhbCBicmFzcyBnZWFyIGNsaWNrIGZvciBhc3Ryb2xhYmUgLyBzbGlkZXJzICovXG4gIHBsYXlCcmFzc0NsaWNrKHBpdGNoTXVsdGlwbGllciA9IDEpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFNmeFRhcmdldCgpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFRpY2tUaW1lIDwgMC4wNDUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RUaWNrVGltZSA9IG5vdztcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTIwICogcGl0Y2hNdWx0aXBsaWVyLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzNDAgKiBwaXRjaE11bHRpcGxpZXIsIG5vdyArIDAuMDQpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDQ1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1KTtcbiAgfVxuXG4gIC8qKiBTb2Z0IGNoYWxrYm9hcmQgdGFwIGZvciBlZHVjYXRpb25hbCBjYXJkcyAmIHdpZ2dsZSBpbnNwZWN0aW9uICovXG4gIHBsYXlDaGFsa1RhcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFNmeFRhcmdldCgpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3ODAsIG5vdyArIDAuMDcpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNSk7XG4gIH1cblxuICAvKiogVGVsZXNjb3BlIGJyYXNzIHNodXR0ZXIgY2xpY2sgKyBmb2N1cyBjaGltZSAqL1xuICBwbGF5VGVsZXNjb3BlU2h1dHRlcigpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFNmeFRhcmdldCgpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBNZWNoYW5pY2FsIHNodXR0ZXIgY2xpY2sgKGZpbHRlcmVkIG5vaXNlIGJ1cnN0KVxuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4wNik7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5leHAoLWkgLyAoYnVmZmVyU2l6ZSAqIDAuMjUpKTtcbiAgICB9XG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2MDAsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMi41LCBub3cpO1xuXG4gICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zNSwgbm93KTtcbiAgICBuR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KG5HYWluKTtcbiAgICBuR2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAvLyBTdWJ0bGUgbWV0YWxsaWMgcmluZ1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgb0dhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTE4MCwgbm93ICsgMC4wMik7XG4gICAgb0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCBub3cgKyAwLjAyKTtcbiAgICBvR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjIpO1xuICAgIG9zYy5jb25uZWN0KG9HYWluKTtcbiAgICBvR2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cgKyAwLjAyKTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI0KTtcbiAgfVxuXG4gIC8qKiBDZWxlYnJhdG9yeSBkaXNjb3ZlcnkgZmFuZmFyZSAod2FybSBjaGFtYmVyIGJyYXNzL2hhcnAgYXJwZWdnaW8pICovXG4gIHBsYXlEaXNjb3ZlcnlGYW5mYXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0U2Z4VGFyZ2V0KCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZGVzdCB9ID0gdGFyZ2V0O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG5vdGVzID0gWzM5Mi4wLCA0OTMuODgsIDU4Ny4zMywgNzgzLjk5LCA5ODcuNzddOyAvLyBHNCBCNCBENSBHNSBCNVxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyBpZHggKiAwLjExO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYzIudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgb3NjMi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSAqIDIsIHN0YXJ0KTtcblxuICAgICAgY29uc3QgZHVyID0gaWR4ID09PSBub3Rlcy5sZW5ndGggLSAxID8gMC45NSA6IDAuNDI7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIyLCBzdGFydCArIDAuMDMpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0ICsgZHVyKTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBvc2MyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG5cbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2MyLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgZHVyICsgMC4wNSk7XG4gICAgICBvc2MyLnN0b3Aoc3RhcnQgKyBkdXIgKyAwLjA1KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTdXBlcnNvbmljIG1ldGhhbmUgd2luZCB3aG9vc2ggKyBhdG1vc3BoZXJpYyBwcm9iZSBwaW5nICovXG4gIHBsYXlXaW5kV2hvb3NoKGludGVuc2l0eSA9IDEpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFNmeFRhcmdldCgpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGRlc3QgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBkdXIgPSAwLjQ4O1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgIH1cblxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyODAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExMDAgKiBpbnRlbnNpdHksIG5vdyArIDAuMTgpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzNDAsIG5vdyArIGR1cik7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMy4yLCBub3cpO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjI2LCBub3cgKyAwLjEyKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgZHVyKTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcblxuICAgIC8vIFByb2JlIHRlbGVtZXRyeSBwaW5nXG4gICAgY29uc3QgcGluZyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgcEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHBpbmcudHlwZSA9ICdzaW5lJztcbiAgICBwaW5nLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuMDYpO1xuICAgIHBpbmcuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTMyMCwgbm93ICsgMC4yMik7XG4gICAgcEdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cgKyAwLjA2KTtcbiAgICBwR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzQpO1xuICAgIHBpbmcuY29ubmVjdChwR2Fpbik7XG4gICAgcEdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBwaW5nLnN0YXJ0KG5vdyArIDAuMDYpO1xuICAgIHBpbmcuc3RvcChub3cgKyAwLjM2KTtcbiAgfVxuXG4gIC8qKiBTb2Z0IHdhcm5pbmcgYnV6eiB3aGVuIGFuIGFjdGlvbiBpc24ndCByZWFkeSB5ZXQgKi9cbiAgcGxheVNvZnRXYXJuKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0U2Z4VGFyZ2V0KCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZGVzdCB9ID0gdGFyZ2V0O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjEwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTY1LCBub3cgKyAwLjE0KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE2KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE4KTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgT2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHtcbiAgQ29uY2VwdElkLFxuICBEYXJrU3BvdEVudGl0eSxcbiAgR2FtZVBoYXNlLFxuICBSZXNpZHVhbFBvaW50LFxuICBTaW11bGF0aW9uU3RhdGUsXG4gIFdpbmRCYW5kLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVIb29rcyB7XG4gIGF1ZGlvOiBPYnNlcnZhdG9yeUF1ZGlvO1xuICBvblN0YXRlQ2hhbmdlZDogKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsIHNpZ25hbExhYmVsPzogc3RyaW5nKSA9PiB2b2lkO1xuICBvblRyaWdnZXJDb25jZXB0OiAoY29uY2VwdDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICBvblRvYXN0OiAobWVzc2FnZTogc3RyaW5nKSA9PiB2b2lkO1xuICBvbkRpc2NvdmVyeUNvbXBsZXRlOiAoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSkgPT4gdm9pZDtcbiAgb25FeHBlZGl0aW9uVmljdG9yeTogKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBCYWNrZ3JvdW5kU3RhciB7XG4gIGxvbk9mZnNldERlZzogbnVtYmVyOyAvLyAtMjYuLisyNiBmcm9tIHRydWVMb25naXR1ZGVcbiAgbGF0T2Zmc2V0OiBudW1iZXI7IC8vIC0xLjM1Li4rMS4zNVxuICBzaXplOiBudW1iZXI7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xuICB0d2lua2xlU3BlZWQ6IG51bWJlcjtcbiAgdHdpbmtsZVBoYXNlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBXaW5kU3RyZWFrIHtcbiAgYmFuZElkeDogbnVtYmVyO1xuICB4OiBudW1iZXI7IC8vIC0xLi4xXG4gIHlPZmZzZXQ6IG51bWJlcjsgLy8gd2l0aGluIGJhbmRcbiAgbGVuZ3RoOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmZ1bmN0aW9uIHNob3J0ZXN0QW5nbGVEaWZmKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IGQgPSAoKGEgLSBiICsgNTQwKSAlIDM2MCkgLSAxODA7XG4gIGlmIChkIDwgLTE4MCkgZCArPSAzNjA7XG4gIHJldHVybiBkO1xufVxuXG5mdW5jdGlvbiB3cmFwRGVnKGRlZzogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuICgoZGVnICUgMzYwKSArIDM2MCkgJSAzNjA7XG59XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBob29rcyE6IFNjZW5lSG9va3M7XG4gIHB1YmxpYyBzaW1TdGF0ZSE6IFNpbXVsYXRpb25TdGF0ZTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgKHJlY29tcHV0ZWQgb24gcmVzaXplKVxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBjZW50ZXJYID0gNjQwO1xuICBwcml2YXRlIGNlbnRlclkgPSAzNDA7XG4gIHByaXZhdGUgcGxvdFJhZGl1cyA9IDIxMDtcblxuICAvLyBCYWNrZ3JvdW5kICYgc3ByaXRlc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2Z4QmFjayE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnZnhGcm9udCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdXJhbnVzU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG5lcHR1bmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJvYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGFya1Nwb3RTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuXG4gIC8vIENhbnZhcyBsYWJlbHMgKGRlZ3JlZSBtYXJrZXJzICYgZmxvYXRpbmcgeWVhciBsYWJlbHMpXG4gIHByaXZhdGUgZGVncmVlTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgdXJhbnVzTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaWRkZW5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFBoYXNlIDEgZGF0YVxuICBwcml2YXRlIHJlc2lkdWFsczogUmVzaWR1YWxQb2ludFtdID0gW107XG4gIHByaXZhdGUgdXJhbnVzT3JiaXRBbmdsZURlZyA9IDA7XG4gIHByaXZhdGUgZHJhZ2dpbmdBc3Ryb2xhYmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0Q2xpY2tMb25UaWNrID0gLTk5OTtcblxuICAvLyBQaGFzZSAyIGRhdGFcbiAgcHJpdmF0ZSBza3lTdGFyczogQmFja2dyb3VuZFN0YXJbXSA9IFtdO1xuICBwcml2YXRlIHRydWVMYXRPZmZzZXQgPSAwLjA4O1xuICBwcml2YXRlIGRyYWdnaW5nU2t5ID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFBvaW50ZXJYID0gMDtcbiAgcHJpdmF0ZSBsYXN0UG9pbnRlclkgPSAwO1xuICBwcml2YXRlIHNpZ25hbExhYmVsID0gJ1NjYW5uaW5nXHUyMDI2JztcbiAgcHJpdmF0ZSBzaHV0dGVyRmxhc2hBbHBoYSA9IDA7XG5cbiAgLy8gUGhhc2UgMyBkYXRhXG4gIHByaXZhdGUgd2luZEJhbmRzOiBXaW5kQmFuZFtdID0gW107XG4gIHByaXZhdGUgZGFya1Nwb3RzOiBEYXJrU3BvdEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgd2luZFN0cmVha3M6IFdpbmRTdHJlYWtbXSA9IFtdO1xuICBwcml2YXRlIGRyYWdnaW5nUHJvYmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY2FuUHVsc2VSYWRpdXMgPSAwO1xuICBwcml2YXRlIHNjYW5QdWxzZUFscGhhID0gMDtcblxuICAvLyBLZXlib2FyZFxuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlXPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlBPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTcGFjZT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG5cbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignT2JzZXJ2YXRvcnlTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGJpbmRIb29rcyhob29rczogU2NlbmVIb29rcyk6IHZvaWQge1xuICAgIHRoaXMuaG9va3MgPSBob29rcztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFyZmllbGRfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3N0YXJmaWVsZF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1bicsICdhc3NldHMvc3ByaXRlcy9zdW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd1cmFudXMnLCAnYXNzZXRzL3Nwcml0ZXMvdXJhbnVzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmVwdHVuZScsICdhc3NldHMvc3ByaXRlcy9uZXB0dW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvYmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkYXJrX3Nwb3QnLCAnYXNzZXRzL3Nwcml0ZXMvZGFya19zcG90LnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLmRyYWdnaW5nQXN0cm9sYWJlID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnZ2luZ1NreSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ2dpbmdQcm9iZSA9IGZhbHNlO1xuICAgIHRoaXMubGFzdENsaWNrTG9uVGljayA9IC05OTk7XG4gICAgdGhpcy5kYXJrU3BvdFNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmRlZ3JlZUxhYmVscyA9IFtdO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0YXJmaWVsZF9iZycpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZ2Z4QmFjayA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICB0aGlzLnN1blNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdW4nKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLnVyYW51c1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd1cmFudXMnKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLm5lcHR1bmVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbmVwdHVuZScpLnNldERlcHRoKDUpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJvYmUnKS5zZXREZXB0aCgxMCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGFya19zcG90Jykuc2V0RGVwdGgoNykuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmRhcmtTcG90U3ByaXRlcy5wdXNoKHNwKTtcbiAgICB9XG5cbiAgICB0aGlzLmdmeEZyb250ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyBFbmdyYXZlZCBicmFzcyBkZWdyZWUgbGFiZWxzICgwLCA5MCwgMTgwLCAyNzApXG4gICAgY29uc3QgY2FyZGluYWxzID0gWycwXHUwMEIwJywgJzkwXHUwMEIwJywgJzE4MFx1MDBCMCcsICcyNzBcdTAwQjAnXTtcbiAgICBmb3IgKGNvbnN0IGxibCBvZiBjYXJkaW5hbHMpIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBsYmwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjRjNEOTdFJyxcbiAgICAgICAgICBzdHJva2U6ICcjMEExNjI4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTMpO1xuICAgICAgdGhpcy5kZWdyZWVMYWJlbHMucHVzaCh0KTtcbiAgICB9XG5cbiAgICB0aGlzLnVyYW51c0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdVUkFOVVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzlDRjNGRicsXG4gICAgICAgIHN0cm9rZTogJyMwQTE2MjgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgdGhpcy5oaWRkZW5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUFJFRElDVEVEIFBMQU5FVCA/Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNGM0Q5N0UnLFxuICAgICAgICBzdHJva2U6ICcjMEExNjI4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEzKTtcblxuICAgIC8vIEtleWJvYXJkIGJpbmRpbmdzXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlXID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpO1xuICAgICAgdGhpcy5rZXlBID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpO1xuICAgICAgdGhpcy5rZXlTID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpO1xuICAgICAgdGhpcy5rZXlEID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpO1xuICAgICAgdGhpcy5rZXlTcGFjZSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSk7XG4gICAgfVxuXG4gICAgLy8gUG9pbnRlciBpbnRlcmFjdGlvbnNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlUG9pbnRlckRvd24sIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXAsIHRoaXMpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemVcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJkb3duJywgdGhpcy5oYW5kbGVQb2ludGVyRG93biwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcm1vdmUnLCB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlLCB0aGlzKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVydXAnLCB0aGlzLmhhbmRsZVBvaW50ZXJVcCwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmluaXROZXdTaW11bGF0aW9uKGZhbHNlLCAwKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gIH1cblxuICBwdWJsaWMgaW5pdE5ld1NpbXVsYXRpb24oc3RhcnRQbGF5aW5nOiBib29sZWFuLCBiZXN0U2NvcmUgPSAwKTogdm9pZCB7XG4gICAgLy8gUGljayBhIGZyZXNoIGhpZGRlbiBOZXB0dW5lIGxvbmdpdHVkZSAoa2VlcCBoaXN0b3JpY2FsbHkgZXZvY2F0aXZlIHJhbmdlIG9yIHZhcmllZClcbiAgICBjb25zdCBwb3NzaWJsZUxvbnMgPSBbMzE4LCAzMjYsIDQ0LCAxMzIsIDIyNCwgMjk2XTtcbiAgICBjb25zdCB0cnVlTG9uID0gcG9zc2libGVMb25zW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvc3NpYmxlTG9ucy5sZW5ndGgpXTtcbiAgICBjb25zdCB0cnVlTWFzcyA9IDE3OyAvLyBSZWFsIE5lcHR1bmUgaXMgfjE3LjE1IEVhcnRoIG1hc3Nlc1xuICAgIGNvbnN0IGluaXRpYWxHdWVzc0xvbiA9IHdyYXBEZWcodHJ1ZUxvbiArIDEzNSk7XG5cbiAgICB0aGlzLnRydWVMYXRPZmZzZXQgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM2O1xuICAgIHRoaXMudXJhbnVzT3JiaXRBbmdsZURlZyA9IHdyYXBEZWcodHJ1ZUxvbiAtIDQwKTtcblxuICAgIC8vIEJ1aWxkIDUgaW5zcGVjdGFibGUgb3JiaXRhbCByZXNpZHVhbCBwb2ludHMgY2VudGVyZWQgYXJvdW5kIHRoZSBoaWRkZW4gcGxhbmV0J3MgcHVsbCB6b25lXG4gICAgY29uc3Qgb2Zmc2V0cyA9IFstNjQsIC0zMCwgMCwgMzIsIDY2XTtcbiAgICBjb25zdCB5ZWFycyA9IFsxODAyLCAxODE0LCAxODI0LCAxODM1LCAxODQ2XTtcbiAgICB0aGlzLnJlc2lkdWFscyA9IG9mZnNldHMubWFwKChvZmYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYW5nbGVEZWcgPSB3cmFwRGVnKHRydWVMb24gKyBvZmYpO1xuICAgICAgLy8gUmVzaWR1YWwgaXMgc3Ryb25nZXN0IG5lYXIgY29uanVuY3Rpb24gKG9mZiB+IDApXG4gICAgICBjb25zdCBkaXN0RmFjdG9yID0gTWF0aC5jb3MoKG9mZiAqIE1hdGguUEkpIC8gMTQwKTtcbiAgICAgIGNvbnN0IHJlc2lkdWFsQXJjc2VjID0gTWF0aC5yb3VuZCgoMzIgKyA5NSAqIE1hdGgubWF4KDAuMiwgZGlzdEZhY3RvcikpICogMTApIC8gMTA7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZDogaWR4LFxuICAgICAgICB5ZWFyOiB5ZWFyc1tpZHhdLFxuICAgICAgICBhbmdsZURlZyxcbiAgICAgICAgcmVzaWR1YWxBcmNzZWMsXG4gICAgICAgIHB1bGxEaXJlY3Rpb25EZWc6IHRydWVMb24sXG4gICAgICAgIGluc3BlY3RlZDogZmFsc2UsXG4gICAgICAgIGxhYmVsOiBgJHt5ZWFyc1tpZHhdfSAoKyR7TWF0aC5yb3VuZChyZXNpZHVhbEFyY3NlYyl9XCIpYCxcbiAgICAgIH07XG4gICAgfSk7XG5cbiAgICAvLyBHZW5lcmF0ZSBQaGFzZSAyIHN0YXJmaWVsZFxuICAgIHRoaXMuc2t5U3RhcnMgPSBbXTtcbiAgICBjb25zdCBzdGFyQ29sb3JzID0gWzB4ZmZmZmZmLCAweGZmZjJjYywgMHhkOGVjZmYsIDB4ZmZlNGI1LCAweGI4ZDhmZl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDU7IGkrKykge1xuICAgICAgY29uc3QgbG9uT2ZmID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNTI7XG4gICAgICBjb25zdCBsYXRPZmYgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyLjQ7XG4gICAgICAvLyBLZWVwIGEgc21hbGwgY2xlYXIgaGFsbyBhcm91bmQgTmVwdHVuZSBzbyBpdCByZWFkcyB1bm1pc3Rha2FibHlcbiAgICAgIGlmIChNYXRoLmh5cG90KGxvbk9mZiwgKGxhdE9mZiAtIHRoaXMudHJ1ZUxhdE9mZnNldCkgKiAxNCkgPCAyLjIpIGNvbnRpbnVlO1xuICAgICAgdGhpcy5za3lTdGFycy5wdXNoKHtcbiAgICAgICAgbG9uT2Zmc2V0RGVnOiBsb25PZmYsXG4gICAgICAgIGxhdE9mZnNldDogbGF0T2ZmLFxuICAgICAgICBzaXplOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMi4xLFxuICAgICAgICBiYXNlQWxwaGE6IDAuMzggKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgdHdpbmtsZVNwZWVkOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogNS4yLFxuICAgICAgICB0d2lua2xlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgY29sb3I6IHN0YXJDb2xvcnNbaSAlIHN0YXJDb2xvcnMubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEdlbmVyYXRlIFBoYXNlIDMgd2luZCBiYW5kcyAmIEdyZWF0IERhcmsgU3BvdHNcbiAgICB0aGlzLndpbmRCYW5kcyA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6IDAsXG4gICAgICAgIG5hbWU6ICdOb3J0aGVybiBQb2xhciBKZXQnLFxuICAgICAgICBsYXRNaW46IC0wLjkyLFxuICAgICAgICBsYXRNYXg6IC0wLjMyLFxuICAgICAgICBzcGVlZEttaDogMTI0MCxcbiAgICAgICAgZGlyZWN0aW9uOiAxLFxuICAgICAgICBtZWFzdXJlZDogZmFsc2UsXG4gICAgICAgIGZhY3Q6ICdIaWdoLWxhdGl0dWRlIGpldHMgd2hpcCBmcm96ZW4gbWV0aGFuZSBjbG91ZHMgZWFzdHdhcmQgYXQgMSwyNDAga20vaCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6IDEsXG4gICAgICAgIG5hbWU6ICdFcXVhdG9yaWFsIFN1cGVyc29uaWMgSmV0JyxcbiAgICAgICAgbGF0TWluOiAtMC4zMixcbiAgICAgICAgbGF0TWF4OiAwLjMyLFxuICAgICAgICBzcGVlZEttaDogMjEwMCxcbiAgICAgICAgZGlyZWN0aW9uOiAtMSxcbiAgICAgICAgbWVhc3VyZWQ6IGZhbHNlLFxuICAgICAgICBmYWN0OiAnMiwxMDAga20vaCEgRmFzdGVzdCBzdXN0YWluZWQgcGxhbmV0YXJ5IHdpbmRzIGluIG91ciBTb2xhciBTeXN0ZW0hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAyLFxuICAgICAgICBuYW1lOiAnU291dGhlcm4gU3Rvcm0gQmVsdCcsXG4gICAgICAgIGxhdE1pbjogMC4zMixcbiAgICAgICAgbGF0TWF4OiAwLjkyLFxuICAgICAgICBzcGVlZEttaDogMTY4MCxcbiAgICAgICAgZGlyZWN0aW9uOiAtMSxcbiAgICAgICAgbWVhc3VyZWQ6IGZhbHNlLFxuICAgICAgICBmYWN0OiAnSW50ZXJuYWwgcGxhbmV0YXJ5IGhlYXQgZnVlbHMgMSw2ODAga20vaCB3aW5kcyBhbmQgZ2lhbnQgZGFyayB2b3J0aWNlcyEnLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgdGhpcy5kYXJrU3BvdHMgPSBbXG4gICAgICB7XG4gICAgICAgIGlkOiAwLFxuICAgICAgICBub3JtWDogLTAuMjgsXG4gICAgICAgIG5vcm1ZOiAwLjQyLFxuICAgICAgICBkcmlmdFNwZWVkOiAtMC4wNTUsXG4gICAgICAgIHNjYW5uZWQ6IGZhbHNlLFxuICAgICAgICBsaWZlUGhhc2U6IDAuMixcbiAgICAgICAgbmFtZTogJ0dyZWF0IERhcmsgU3BvdCBBbHBoYScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogMSxcbiAgICAgICAgbm9ybVg6IDAuMzIsXG4gICAgICAgIG5vcm1ZOiAtMC40NSxcbiAgICAgICAgZHJpZnRTcGVlZDogMC4wNDUsXG4gICAgICAgIHNjYW5uZWQ6IGZhbHNlLFxuICAgICAgICBsaWZlUGhhc2U6IDIuMSxcbiAgICAgICAgbmFtZTogJ05vcnRoZXJuIERhcmsgVm9ydGV4JyxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIHRoaXMud2luZFN0cmVha3MgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIGNvbnN0IGJhbmRJZHggPSBpICUgMztcbiAgICAgIGNvbnN0IGIgPSB0aGlzLndpbmRCYW5kc1tiYW5kSWR4XTtcbiAgICAgIHRoaXMud2luZFN0cmVha3MucHVzaCh7XG4gICAgICAgIGJhbmRJZHgsXG4gICAgICAgIHg6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuOCxcbiAgICAgICAgeU9mZnNldDogYi5sYXRNaW4gKyAwLjA4ICsgTWF0aC5yYW5kb20oKSAqIChiLmxhdE1heCAtIGIubGF0TWluIC0gMC4xNiksXG4gICAgICAgIGxlbmd0aDogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjIyLFxuICAgICAgICBzcGVlZDogKDAuMjggKyAoYi5zcGVlZEttaCAvIDIxMDApICogMC42NSkgKiBiLmRpcmVjdGlvbixcbiAgICAgICAgYWxwaGE6IDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZCZXN0ID0gdGhpcy5zaW1TdGF0ZT8uYmVzdFNjb3JlID8/IGJlc3RTY29yZTtcbiAgICBjb25zdCBwcmV2VHV0b3JpYWwgPSB0aGlzLnNpbVN0YXRlPy50dXRvcmlhbENvbXBsZXRlZCA/PyBmYWxzZTtcbiAgICBjb25zdCBwcmV2Q29uY2VwdHMgPSB0aGlzLnNpbVN0YXRlPy5zZWVuQ29uY2VwdHMgPz8gW107XG5cbiAgICB0aGlzLnNpbVN0YXRlID0ge1xuICAgICAgc2NyZWVuOiBzdGFydFBsYXlpbmcgPyAncGxheWluZycgOiAndGl0bGUnLFxuICAgICAgcGhhc2U6IDEsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgocHJldkJlc3QsIGJlc3RTY29yZSksXG4gICAgICBsaXZlczogMyxcbiAgICAgIHRydWVMb25naXR1ZGVEZWc6IHRydWVMb24sXG4gICAgICB0cnVlTWFzc0VhcnRoOiB0cnVlTWFzcyxcbiAgICAgIHByZWRpY3RlZExvbmdpdHVkZURlZzogaW5pdGlhbEd1ZXNzTG9uLFxuICAgICAgcHJlZGljdGVkTWFzc0VhcnRoOiAxMixcbiAgICAgIGZpdFBlcmNlbnQ6IDAsXG4gICAgICBpbnNwZWN0ZWRDb3VudDogMCxcbiAgICAgIHRvdGFsV2lnZ2xlczogdGhpcy5yZXNpZHVhbHMubGVuZ3RoLFxuICAgICAgdGVsZXNjb3BlTG9uRGVnOiB3cmFwRGVnKGluaXRpYWxHdWVzc0xvbiArIDYpLFxuICAgICAgdGVsZXNjb3BlTGF0T2Zmc2V0OiAtMC4yMixcbiAgICAgIG5lcHR1bmVGb3VuZDogZmFsc2UsXG4gICAgICBhbmd1bGFyRXJyb3JEZWc6IDAsXG4gICAgICBwcm9iZVg6IDAsXG4gICAgICBwcm9iZVk6IDAsXG4gICAgICBiYW5kc01lYXN1cmVkOiAwLFxuICAgICAgc3BvdHNTY2FubmVkOiAwLFxuICAgICAgY3VycmVudEJhbmROYW1lOiAnRXF1YXRvcmlhbCBTdXBlcnNvbmljIEpldCcsXG4gICAgICBjdXJyZW50V2luZEttaDogMjEwMCxcbiAgICAgIHR1dG9yaWFsQ29tcGxldGVkOiBwcmV2VHV0b3JpYWwsXG4gICAgICBzZWVuQ29uY2VwdHM6IFsuLi5wcmV2Q29uY2VwdHNdLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGxvbmdpdHVkZTogaW5pdGlhbEd1ZXNzTG9uLFxuICAgICAgICBtYXNzOiAxMixcbiAgICAgICAgcHJvYmVYOiAwLFxuICAgICAgICBwcm9iZVk6IDAsXG4gICAgICB9LFxuICAgIH07XG5cbiAgICB0aGlzLnJlY29tcHV0ZUZpdCgpO1xuICAgIHRoaXMuc3luY1Zpc2liaWxpdHkoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNldEJlc3RTY29yZShiZXN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW1TdGF0ZSkge1xuICAgICAgdGhpcy5zaW1TdGF0ZS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNpbVN0YXRlLmJlc3RTY29yZSwgYmVzdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RXhwZWRpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN5bmNWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQaGFzZShwaGFzZTogR2FtZVBoYXNlKTogdm9pZCB7XG4gICAgdGhpcy5zaW1TdGF0ZS5waGFzZSA9IHBoYXNlO1xuICAgIGlmIChwaGFzZSA9PT0gMikge1xuICAgICAgLy8gQWltIHRlbGVzY29wZSBuZWFyIHByZWRpY3RlZCBjb29yZGluYXRlcyAoYW5kIHdpdGhpbiBcdTAwQjExMFx1MDBCMCBvZiB0cnVlIE5lcHR1bmUgc28gaXQncyBhbHdheXMgc2VhcmNoYWJsZSlcbiAgICAgIGNvbnN0IHByZWREaWZmID0gc2hvcnRlc3RBbmdsZURpZmYodGhpcy5zaW1TdGF0ZS5wcmVkaWN0ZWRMb25naXR1ZGVEZWcsIHRoaXMuc2ltU3RhdGUudHJ1ZUxvbmdpdHVkZURlZyk7XG4gICAgICBjb25zdCBjbGFtcGVkT2Zmc2V0ID0gUGhhc2VyLk1hdGguQ2xhbXAocHJlZERpZmYsIC05LCA5KTtcbiAgICAgIGNvbnN0IHNlYXJjaE51ZGdlID0gTWF0aC5hYnMoY2xhbXBlZE9mZnNldCkgPCAyLjUgPyAtNS41IDogY2xhbXBlZE9mZnNldDtcbiAgICAgIHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTG9uRGVnID0gd3JhcERlZyh0aGlzLnNpbVN0YXRlLnRydWVMb25naXR1ZGVEZWcgKyBzZWFyY2hOdWRnZSk7XG4gICAgICB0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxhdE9mZnNldCA9IC0wLjI7XG4gICAgICB0aGlzLnNpbVN0YXRlLm5lcHR1bmVGb3VuZCA9IGZhbHNlO1xuICAgICAgdGhpcy51cGRhdGVUZWxlc2NvcGVTaWduYWwoKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCd0cmlhbmd1bGF0aW9uJyk7XG4gICAgfSBlbHNlIGlmIChwaGFzZSA9PT0gMykge1xuICAgICAgdGhpcy5zaW1TdGF0ZS5wcm9iZVggPSAwO1xuICAgICAgdGhpcy5zaW1TdGF0ZS5wcm9iZVkgPSAwO1xuICAgICAgdGhpcy51cGRhdGVQcm9iZVRlbGVtZXRyeSgpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3N1cGVyc29uaWNfd2luZHMnKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jVmlzaWJpbGl0eSgpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UHJlZGljdGVkTG9uZ2l0dWRlKGRlZzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgd3JhcHBlZCA9IHdyYXBEZWcoZGVnKTtcbiAgICB0aGlzLnNpbVN0YXRlLnByZWRpY3RlZExvbmdpdHVkZURlZyA9IHdyYXBwZWQ7XG4gICAgdGhpcy5zaW1TdGF0ZS5wbGF5ZXIubG9uZ2l0dWRlID0gd3JhcHBlZDtcbiAgICBjb25zdCB0aWNrID0gTWF0aC5mbG9vcih3cmFwcGVkIC8gNCk7XG4gICAgaWYgKHRpY2sgIT09IHRoaXMubGFzdENsaWNrTG9uVGljaykge1xuICAgICAgdGhpcy5sYXN0Q2xpY2tMb25UaWNrID0gdGljaztcbiAgICAgIHRoaXMuaG9va3M/LmF1ZGlvLnBsYXlCcmFzc0NsaWNrKDAuOTUgKyAod3JhcHBlZCAvIDM2MCkgKiAwLjI1KTtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVGaXQoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFByZWRpY3RlZE1hc3MobWFzczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDUsIE1hdGgubWluKDMwLCBNYXRoLnJvdW5kKG1hc3MpKSk7XG4gICAgaWYgKGNsYW1wZWQgIT09IHRoaXMuc2ltU3RhdGUucHJlZGljdGVkTWFzc0VhcnRoKSB7XG4gICAgICB0aGlzLnNpbVN0YXRlLnByZWRpY3RlZE1hc3NFYXJ0aCA9IGNsYW1wZWQ7XG4gICAgICB0aGlzLnNpbVN0YXRlLnBsYXllci5tYXNzID0gY2xhbXBlZDtcbiAgICAgIHRoaXMuaG9va3M/LmF1ZGlvLnBsYXlCcmFzc0NsaWNrKDAuODUgKyAoKGNsYW1wZWQgLSA1KSAvIDI1KSAqIDAuNCk7XG4gICAgICB0aGlzLnJlY29tcHV0ZUZpdCgpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbG9ja1ByZWRpY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltU3RhdGUucGhhc2UgIT09IDEpIHJldHVybjtcbiAgICBpZiAodGhpcy5zaW1TdGF0ZS5pbnNwZWN0ZWRDb3VudCA8IDMpIHtcbiAgICAgIHRoaXMuaG9va3M/LmF1ZGlvLnBsYXlTb2Z0V2FybigpO1xuICAgICAgdGhpcy5ob29rcz8ub25Ub2FzdCgnSW5zcGVjdCBhdCBsZWFzdCAzIGdsb3dpbmcgY3lhbiBvcmJpdGFsIHdpZ2dsZXMgZmlyc3QhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNpbVN0YXRlLmZpdFBlcmNlbnQgPCA4NSkge1xuICAgICAgdGhpcy5ob29rcz8uYXVkaW8ucGxheVNvZnRXYXJuKCk7XG4gICAgICB0aGlzLmhvb2tzPy5vblRvYXN0KCdSb3RhdGUgdGhlIEJyYXNzIEFzdHJvbGFiZSAmIGFkanVzdCBNYXNzIHVudGlsIEdyYXZpdHkgRml0IGV4Y2VlZHMgODUlIScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGFuZ0VyciA9IE1hdGguYWJzKHNob3J0ZXN0QW5nbGVEaWZmKHRoaXMuc2ltU3RhdGUucHJlZGljdGVkTG9uZ2l0dWRlRGVnLCB0aGlzLnNpbVN0YXRlLnRydWVMb25naXR1ZGVEZWcpKTtcbiAgICB0aGlzLnNpbVN0YXRlLmFuZ3VsYXJFcnJvckRlZyA9IGFuZ0VycjtcbiAgICBjb25zdCBwaGFzZTFCb251cyA9IE1hdGgucm91bmQoMzAwICsgdGhpcy5zaW1TdGF0ZS5maXRQZXJjZW50ICogMyk7XG4gICAgdGhpcy5zaW1TdGF0ZS5zY29yZSArPSBwaGFzZTFCb251cztcbiAgICB0aGlzLmhvb2tzPy5hdWRpby5wbGF5RGlzY292ZXJ5RmFuZmFyZSgpO1xuICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoYENvb3JkaW5hdGVzIGxvY2tlZCAoJHtNYXRoLnJvdW5kKHRoaXMuc2ltU3RhdGUucHJlZGljdGVkTG9uZ2l0dWRlRGVnKX1cdTAwQjApISBBaW1pbmcgT2JzZXJ2YXRvcnkgVGVsZXNjb3BlXHUyMDI2YCk7XG4gICAgdGhpcy5zZXRQaGFzZSgyKTtcbiAgfVxuXG4gIHB1YmxpYyBwYW5UZWxlc2NvcGUoZGxvbjogbnVtYmVyLCBkbGF0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW1TdGF0ZS5waGFzZSAhPT0gMikgcmV0dXJuO1xuICAgIHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTG9uRGVnID0gd3JhcERlZyh0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxvbkRlZyArIGRsb24pO1xuICAgIHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTGF0T2Zmc2V0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5zaW1TdGF0ZS50ZWxlc2NvcGVMYXRPZmZzZXQgKyBkbGF0LCAtMC45NSwgMC45NSk7XG4gICAgdGhpcy5ob29rcz8uYXVkaW8ucGxheUJyYXNzQ2xpY2soMS4xKTtcbiAgICB0aGlzLnVwZGF0ZVRlbGVzY29wZVNpZ25hbCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgY2FwdHVyZVRlbGVzY29wZVRhcmdldCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW1TdGF0ZS5waGFzZSAhPT0gMiB8fCB0aGlzLnNpbVN0YXRlLm5lcHR1bmVGb3VuZCkgcmV0dXJuO1xuICAgIHRoaXMuaG9va3M/LmF1ZGlvLnBsYXlUZWxlc2NvcGVTaHV0dGVyKCk7XG4gICAgdGhpcy5zaHV0dGVyRmxhc2hBbHBoYSA9IDAuNzU7XG5cbiAgICBjb25zdCBkaXN0ID0gdGhpcy5nZXRUZWxlc2NvcGVUYXJnZXREaXN0YW5jZSgpO1xuICAgIGlmIChkaXN0IDw9IDMuNikge1xuICAgICAgdGhpcy5zaW1TdGF0ZS5uZXB0dW5lRm91bmQgPSB0cnVlO1xuICAgICAgdGhpcy5zaW1TdGF0ZS5zY29yZSArPSA1MDA7XG4gICAgICB0aGlzLnNpbVN0YXRlLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuc2ltU3RhdGUuYmVzdFNjb3JlLCB0aGlzLnNpbVN0YXRlLnNjb3JlKTtcbiAgICAgIHRoaXMuaG9va3M/LmF1ZGlvLnBsYXlEaXNjb3ZlcnlGYW5mYXJlKCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgdGhpcy5ob29rcz8ub25EaXNjb3ZlcnlDb21wbGV0ZSh0aGlzLnNpbVN0YXRlKTtcbiAgICB9IGVsc2UgaWYgKGRpc3QgPD0gOS4wKSB7XG4gICAgICB0aGlzLmhvb2tzPy5vblRvYXN0KCdDbG9zZSEgQ2VudGVyIHRoZSBzdGVhZHkgY29iYWx0LWJsdWUgZGlzYyBpbnNpZGUgdGhlIGJyYXNzIHJldGljbGUuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoJ09ubHkgdHdpbmtsaW5nIHN0YXJzIGhlcmUuIFBhbiB0b3dhcmQgeW91ciBwcmVkaWN0ZWQgbG9uZ2l0dWRlIScpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwZXJmb3JtUHJvYmVTY2FuKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbVN0YXRlLnBoYXNlICE9PSAzKSByZXR1cm47XG4gICAgdGhpcy5zY2FuUHVsc2VSYWRpdXMgPSAxODtcbiAgICB0aGlzLnNjYW5QdWxzZUFscGhhID0gMS4wO1xuXG4gICAgbGV0IGxvZ2dlZFNvbWV0aGluZyA9IGZhbHNlO1xuXG4gICAgLy8gQ2hlY2sgR3JlYXQgRGFyayBTcG90cyBmaXJzdFxuICAgIGZvciAoY29uc3Qgc3BvdCBvZiB0aGlzLmRhcmtTcG90cykge1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QodGhpcy5zaW1TdGF0ZS5wcm9iZVggLSBzcG90Lm5vcm1YLCB0aGlzLnNpbVN0YXRlLnByb2JlWSAtIHNwb3Qubm9ybVkpO1xuICAgICAgaWYgKGQgPCAwLjI4KSB7XG4gICAgICAgIGlmICghc3BvdC5zY2FubmVkKSB7XG4gICAgICAgICAgc3BvdC5zY2FubmVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnNpbVN0YXRlLnNwb3RzU2Nhbm5lZCsrO1xuICAgICAgICAgIHRoaXMuc2ltU3RhdGUuc2NvcmUgKz0gMjUwO1xuICAgICAgICAgIGxvZ2dlZFNvbWV0aGluZyA9IHRydWU7XG4gICAgICAgICAgdGhpcy5ob29rcz8uYXVkaW8ucGxheVdpbmRXaG9vc2goMS4yNSk7XG4gICAgICAgICAgdGhpcy5ob29rcz8ub25Ub2FzdChgU2Nhbm5lZCAke3Nwb3QubmFtZX0hIEVhcnRoLXNpemVkIHRyYW5zaWVudCBzdG9ybSBsb2dnZWQuYCk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2dyZWF0X2Rhcmtfc3BvdCcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoYCR7c3BvdC5uYW1lfSBhbHJlYWR5IGxvZ2dlZFx1MjAxNG1vdmUgdG8gYW5vdGhlciB2b3J0ZXggb3Igd2luZCBiYW5kIWApO1xuICAgICAgICAgIGxvZ2dlZFNvbWV0aGluZyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgY3VycmVudCB3aW5kIGJhbmRcbiAgICBjb25zdCBiYW5kID0gdGhpcy5nZXRXaW5kQmFuZEF0KHRoaXMuc2ltU3RhdGUucHJvYmVZKTtcbiAgICBpZiAoYmFuZCAmJiAhYmFuZC5tZWFzdXJlZCkge1xuICAgICAgYmFuZC5tZWFzdXJlZCA9IHRydWU7XG4gICAgICB0aGlzLnNpbVN0YXRlLmJhbmRzTWVhc3VyZWQrKztcbiAgICAgIHRoaXMuc2ltU3RhdGUuc2NvcmUgKz0gMjAwO1xuICAgICAgbG9nZ2VkU29tZXRoaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuaG9va3M/LmF1ZGlvLnBsYXlXaW5kV2hvb3NoKGJhbmQuc3BlZWRLbWggLyAxNjAwKTtcbiAgICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoYCR7YmFuZC5uYW1lfTogJHtiYW5kLnNwZWVkS21oLnRvTG9jYWxlU3RyaW5nKCl9IGttL2ggbG9nZ2VkISAke2JhbmQuZmFjdH1gKTtcbiAgICB9IGVsc2UgaWYgKCFsb2dnZWRTb21ldGhpbmcgJiYgYmFuZCkge1xuICAgICAgdGhpcy5ob29rcz8uYXVkaW8ucGxheVdpbmRXaG9vc2goMC44KTtcbiAgICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoYCR7YmFuZC5uYW1lfSBhbHJlYWR5IG1lYXN1cmVkXHUyMDE0c3RlZXIgcHJvYmUgdG8gYW5vdGhlciBsYXRpdHVkZSBiYW5kIG9yIERhcmsgU3BvdCFgKTtcbiAgICB9XG5cbiAgICB0aGlzLnNpbVN0YXRlLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuc2ltU3RhdGUuYmVzdFNjb3JlLCB0aGlzLnNpbVN0YXRlLnNjb3JlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuXG4gICAgLy8gQ2hlY2sgZXhwZWRpdGlvbiBjb21wbGV0aW9uXG4gICAgaWYgKHRoaXMuc2ltU3RhdGUuYmFuZHNNZWFzdXJlZCA+PSAzICYmIHRoaXMuc2ltU3RhdGUuc3BvdHNTY2FubmVkID49IDIpIHtcbiAgICAgIHRoaXMuc2ltU3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc2ltU3RhdGUuc2NvcmUgKz0gMzAwO1xuICAgICAgdGhpcy5zaW1TdGF0ZS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNpbVN0YXRlLmJlc3RTY29yZSwgdGhpcy5zaW1TdGF0ZS5zY29yZSk7XG4gICAgICB0aGlzLmhvb2tzPy5hdWRpby5wbGF5RGlzY292ZXJ5RmFuZmFyZSgpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHRoaXMuaG9va3M/Lm9uRXhwZWRpdGlvblZpY3RvcnkodGhpcy5zaW1TdGF0ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNpbVN0ZXAoc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihzZWNvbmRzLCA1KSk7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoZHQgLyAwLjA1KSk7XG4gICAgY29uc3Qgc3RlcER0ID0gZHQgLyBzdGVwcztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIHRoaXMuYWR2YW5jZVNpbXVsYXRpb24oc3RlcER0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVGaXQoKTogdm9pZCB7XG4gICAgY29uc3QgYW5nRXJyID0gTWF0aC5hYnMoc2hvcnRlc3RBbmdsZURpZmYodGhpcy5zaW1TdGF0ZS5wcmVkaWN0ZWRMb25naXR1ZGVEZWcsIHRoaXMuc2ltU3RhdGUudHJ1ZUxvbmdpdHVkZURlZykpO1xuICAgIGNvbnN0IG1hc3NFcnIgPSBNYXRoLmFicyh0aGlzLnNpbVN0YXRlLnByZWRpY3RlZE1hc3NFYXJ0aCAtIHRoaXMuc2ltU3RhdGUudHJ1ZU1hc3NFYXJ0aCk7XG5cbiAgICAvLyBTbW9vdGgsIGludHVpdGl2ZSBlZHVjYXRpb25hbCBmaXQgc2NvcmU6IDc1JSBsb25naXR1ZGUgYWxpZ25tZW50ICsgMjUlIG1hc3MgZXN0aW1hdGVcbiAgICBjb25zdCBhbmdTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBhbmdFcnIgLyA0OCk7XG4gICAgY29uc3QgbWFzc1Njb3JlID0gTWF0aC5tYXgoMCwgMSAtIG1hc3NFcnIgLyAxNik7XG4gICAgdGhpcy5zaW1TdGF0ZS5maXRQZXJjZW50ID0gTWF0aC5yb3VuZCgoYW5nU2NvcmUgKiAwLjc4ICsgbWFzc1Njb3JlICogMC4yMikgKiAxMDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUZWxlc2NvcGVUYXJnZXREaXN0YW5jZSgpOiBudW1iZXIge1xuICAgIGNvbnN0IGRMb24gPSBzaG9ydGVzdEFuZ2xlRGlmZih0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxvbkRlZywgdGhpcy5zaW1TdGF0ZS50cnVlTG9uZ2l0dWRlRGVnKTtcbiAgICBjb25zdCBkTGF0ID0gKHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTGF0T2Zmc2V0IC0gdGhpcy50cnVlTGF0T2Zmc2V0KSAqIDE0O1xuICAgIHJldHVybiBNYXRoLmh5cG90KGRMb24sIGRMYXQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUZWxlc2NvcGVTaWduYWwoKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdCA9IHRoaXMuZ2V0VGVsZXNjb3BlVGFyZ2V0RGlzdGFuY2UoKTtcbiAgICBpZiAoZGlzdCA8PSAzLjYpIHtcbiAgICAgIHRoaXMuc2lnbmFsTGFiZWwgPSAnQ29iYWx0IFRhcmdldCBMb2NrZWQhJztcbiAgICB9IGVsc2UgaWYgKGRpc3QgPD0gOS4wKSB7XG4gICAgICB0aGlzLnNpZ25hbExhYmVsID0gJ1N0ZWFkeSBCbHVlIERpc2MgTmVhcmJ5JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaWduYWxMYWJlbCA9ICdUd2lua2xpbmcgU3RhcmZpZWxkJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFdpbmRCYW5kQXQobm9ybVk6IG51bWJlcik6IFdpbmRCYW5kIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy53aW5kQmFuZHMuZmluZCgoYikgPT4gbm9ybVkgPj0gYi5sYXRNaW4gJiYgbm9ybVkgPD0gYi5sYXRNYXgpID8/IHRoaXMud2luZEJhbmRzWzFdO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQcm9iZVRlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBiYW5kID0gdGhpcy5nZXRXaW5kQmFuZEF0KHRoaXMuc2ltU3RhdGUucHJvYmVZKTtcbiAgICBpZiAoYmFuZCkge1xuICAgICAgdGhpcy5zaW1TdGF0ZS5jdXJyZW50QmFuZE5hbWUgPSBiYW5kLm5hbWU7XG4gICAgICB0aGlzLnNpbVN0YXRlLmN1cnJlbnRXaW5kS21oID0gYmFuZC5zcGVlZEttaDtcbiAgICB9XG4gICAgdGhpcy5zaW1TdGF0ZS5wbGF5ZXIucHJvYmVYID0gTWF0aC5yb3VuZCh0aGlzLnNpbVN0YXRlLnByb2JlWCAqIDEwMCkgLyAxMDA7XG4gICAgdGhpcy5zaW1TdGF0ZS5wbGF5ZXIucHJvYmVZID0gTWF0aC5yb3VuZCh0aGlzLnNpbVN0YXRlLnByb2JlWSAqIDEwMCkgLyAxMDA7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0T25jZShjb25jZXB0OiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2ltU3RhdGUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHQpKSB7XG4gICAgICB0aGlzLnNpbVN0YXRlLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHQpO1xuICAgICAgdGhpcy5ob29rcz8ub25UcmlnZ2VyQ29uY2VwdChjb25jZXB0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmhvb2tzPy5vblN0YXRlQ2hhbmdlZCh0aGlzLnNpbVN0YXRlLCB0aGlzLnNpZ25hbExhYmVsKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMzIwLCBoZWlnaHQpO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBjbGVhbmx5XG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMik7XG4gICAgICBjb25zdCBzY2FsZVggPSB0aGlzLnZpZXdXIC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgICAgY29uc3Qgc2NhbGVZID0gdGhpcy52aWV3SCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpKTtcbiAgICB9XG5cbiAgICAvLyBSZXNlcnZlIHNhZmUgdG9wICYgYm90dG9tIGJhbmRzIGZvciBIVUQgc28gdGhlIGFzdHJvbWV0cnkgcGxvdHRlciAvIHRlbGVzY29wZSAvIE5lcHR1bmUgbmV2ZXIgY2xpcCFcbiAgICBjb25zdCBpc1BvcnRyYWl0UGhvbmUgPSB0aGlzLnZpZXdXIDwgNjQwICYmIHRoaXMudmlld0ggPiB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBpc1BvcnRyYWl0UGhvbmUgPyAxNTYgOiB0aGlzLnZpZXdIIDwgNTAwID8gNjQgOiA5NjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaXNQb3J0cmFpdFBob25lID8gMjg2IDogdGhpcy52aWV3SCA8IDUwMCA/IDk0IDogMTU0O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE1MCwgdGhpcy52aWV3SCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHRoaXMudmlld1cgLSA0NCk7XG5cbiAgICB0aGlzLmNlbnRlclggPSB0aGlzLnZpZXdXIC8gMjtcbiAgICB0aGlzLmNlbnRlclkgPSB0b3BTYWZlICsgYXZhaWxIIC8gMjtcbiAgICB0aGlzLnBsb3RSYWRpdXMgPSBNYXRoLm1heCg4NSwgTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40NCk7XG5cbiAgICAvLyBTY2FsZSBzcHJpdGVzIHByb3BvcnRpb25hbGx5IHRvIHBsb3RSYWRpdXNcbiAgICB0aGlzLnN1blNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSk7XG4gICAgdGhpcy5zdW5TcHJpdGUuc2V0RGlzcGxheVNpemUodGhpcy5wbG90UmFkaXVzICogMC4yNCwgdGhpcy5wbG90UmFkaXVzICogMC4yNCk7XG5cbiAgICB0aGlzLnVyYW51c1Nwcml0ZS5zZXREaXNwbGF5U2l6ZSh0aGlzLnBsb3RSYWRpdXMgKiAwLjE0NSwgdGhpcy5wbG90UmFkaXVzICogMC4xNDUpO1xuXG4gICAgaWYgKHRoaXMuc2ltU3RhdGU/LnBoYXNlID09PSAzKSB7XG4gICAgICBjb25zdCBuZXB0dW5lRGlhbSA9IHRoaXMucGxvdFJhZGl1cyAqIDEuOTI7XG4gICAgICB0aGlzLm5lcHR1bmVTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkpO1xuICAgICAgdGhpcy5uZXB0dW5lU3ByaXRlLnNldERpc3BsYXlTaXplKG5lcHR1bmVEaWFtLCBuZXB0dW5lRGlhbSk7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldERpc3BsYXlTaXplKHRoaXMucGxvdFJhZGl1cyAqIDAuMjYsIHRoaXMucGxvdFJhZGl1cyAqIDAuMjYpO1xuICAgICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmRhcmtTcG90U3ByaXRlcykge1xuICAgICAgICBzcC5zZXREaXNwbGF5U2l6ZSh0aGlzLnBsb3RSYWRpdXMgKiAwLjQ0LCB0aGlzLnBsb3RSYWRpdXMgKiAwLjI5KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltU3RhdGU/LnBoYXNlID09PSAyKSB7XG4gICAgICBjb25zdCBkaXNjU2l6ZSA9IE1hdGgubWF4KDE2LCB0aGlzLnBsb3RSYWRpdXMgKiAwLjExKTtcbiAgICAgIHRoaXMubmVwdHVuZVNwcml0ZS5zZXREaXNwbGF5U2l6ZShkaXNjU2l6ZSwgZGlzY1NpemUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm5lcHR1bmVTcHJpdGUuc2V0RGlzcGxheVNpemUodGhpcy5wbG90UmFkaXVzICogMC4xNCwgdGhpcy5wbG90UmFkaXVzICogMC4xNCk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gY2FyZGluYWwgZGVncmVlIGxhYmVscyBvdXRzaWRlIGFzdHJvbGFiZSByaW5nXG4gICAgY29uc3QgbGJsUiA9IHRoaXMucGxvdFJhZGl1cyAqIDEuMTE7XG4gICAgY29uc3QgYW5nbGVzID0gWzAsIDkwLCAxODAsIDI3MF07XG4gICAgdGhpcy5kZWdyZWVMYWJlbHMuZm9yRWFjaCgobGJsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKGFuZ2xlc1tpZHhdIC0gOTApO1xuICAgICAgbGJsLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCArIE1hdGguY29zKHJhZCkgKiBsYmxSLCB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihyYWQpICogbGJsUik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNWaXNpYmlsaXR5KCk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLnNpbVN0YXRlLnBoYXNlO1xuICAgIGNvbnN0IGlzUGhhc2UxID0gcCA9PT0gMTtcbiAgICBjb25zdCBpc1BoYXNlMiA9IHAgPT09IDI7XG4gICAgY29uc3QgaXNQaGFzZTMgPSBwID09PSAzO1xuXG4gICAgdGhpcy5zdW5TcHJpdGUuc2V0VmlzaWJsZShpc1BoYXNlMSk7XG4gICAgdGhpcy51cmFudXNTcHJpdGUuc2V0VmlzaWJsZShpc1BoYXNlMSk7XG4gICAgdGhpcy51cmFudXNMYWJlbC5zZXRWaXNpYmxlKGlzUGhhc2UxKTtcbiAgICB0aGlzLmhpZGRlbkxhYmVsLnNldFZpc2libGUoaXNQaGFzZTEpO1xuICAgIHRoaXMuZGVncmVlTGFiZWxzLmZvckVhY2goKGwpID0+IGwuc2V0VmlzaWJsZShpc1BoYXNlMSkpO1xuXG4gICAgdGhpcy5uZXB0dW5lU3ByaXRlLnNldFZpc2libGUoaXNQaGFzZTIgfHwgaXNQaGFzZTMpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0VmlzaWJsZShpc1BoYXNlMyk7XG4gICAgdGhpcy5kYXJrU3BvdFNwcml0ZXMuZm9yRWFjaCgoc3ApID0+IHNwLnNldFZpc2libGUoaXNQaGFzZTMpKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlckRvd24ocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQgfHwgdGhpcy5zaW1TdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgcHggPSBwb2ludGVyLng7XG4gICAgY29uc3QgcHkgPSBwb2ludGVyLnk7XG5cbiAgICBpZiAodGhpcy5zaW1TdGF0ZS5waGFzZSA9PT0gMSkge1xuICAgICAgLy8gMS4gQ2hlY2sgaWYgY2xpY2tpbmcgYW4gb3JiaXRhbCByZXNpZHVhbCBtYXJrZXJcbiAgICAgIGNvbnN0IHVyYW51c1IgPSB0aGlzLnBsb3RSYWRpdXMgKiAwLjYyO1xuICAgICAgZm9yIChjb25zdCByZXMgb2YgdGhpcy5yZXNpZHVhbHMpIHtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRSZXNpZHVhbFNjcmVlblBvcyhyZXMsIHVyYW51c1IpO1xuICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIHBvcy54LCBwb3MueSkgPD0gTWF0aC5tYXgoMjYsIHRoaXMucGxvdFJhZGl1cyAqIDAuMTMpKSB7XG4gICAgICAgICAgaWYgKCFyZXMuaW5zcGVjdGVkKSB7XG4gICAgICAgICAgICByZXMuaW5zcGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuc2ltU3RhdGUuaW5zcGVjdGVkQ291bnQrKztcbiAgICAgICAgICAgIHRoaXMuc2ltU3RhdGUuc2NvcmUgKz0gNzU7XG4gICAgICAgICAgICB0aGlzLmhvb2tzPy5hdWRpby5wbGF5Q2hhbGtUYXAoKTtcbiAgICAgICAgICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoYExvZ2dlZCAke3Jlcy55ZWFyfSBvYnNlcnZhdGlvbjogVXJhbnVzIHB1bGxlZCArJHtyZXMucmVzaWR1YWxBcmNzZWN9XCIgb2ZmLXBhdGghYCk7XG4gICAgICAgICAgICBpZiAodGhpcy5zaW1TdGF0ZS5pbnNwZWN0ZWRDb3VudCA9PT0gMSkge1xuICAgICAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnb3JiaXRhbF9yZXNpZHVhbHMnKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAodGhpcy5zaW1TdGF0ZS5pbnNwZWN0ZWRDb3VudCA9PT0gMykge1xuICAgICAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnZ3Jhdml0YXRpb25hbF9wZXJ0dXJiYXRpb24nKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuaG9va3M/LmF1ZGlvLnBsYXlDaGFsa1RhcCgpO1xuICAgICAgICAgICAgdGhpcy5ob29rcz8ub25Ub2FzdChgJHtyZXMueWVhcn06IEdyYXZpdGF0aW9uYWwgcHVsbCBkZXRlY3RlZCB0b3dhcmQgfiR7TWF0aC5yb3VuZChyZXMucHVsbERpcmVjdGlvbkRlZyl9XHUwMEIwIHNlY3Rvci5gKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIDIuIE90aGVyd2lzZSBzdGFydCBkcmFnZ2luZyB0aGUgYnJhc3MgYXN0cm9sYWJlIHJpbmdcbiAgICAgIGNvbnN0IGRpc3RGcm9tQ2VudGVyID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZKTtcbiAgICAgIGlmIChkaXN0RnJvbUNlbnRlciA+IHRoaXMucGxvdFJhZGl1cyAqIDAuMjUgJiYgZGlzdEZyb21DZW50ZXIgPCB0aGlzLnBsb3RSYWRpdXMgKiAxLjM1KSB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdBc3Ryb2xhYmUgPSB0cnVlO1xuICAgICAgICB0aGlzLnVwZGF0ZUFzdHJvbGFiZUZyb21Qb2ludGVyKHB4LCBweSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnNpbVN0YXRlLnBoYXNlID09PSAyKSB7XG4gICAgICAvLyBDaGVjayBpZiBkaXJlY3RseSBjbGlja2luZyBvbiBOZXB0dW5lIGluc2lkZSB0aGUgZXllcGllY2VcbiAgICAgIGNvbnN0IG5lcHR1bmVQb3MgPSB0aGlzLmdldFRlbGVzY29wZU9iamVjdFBvcygwLCB0aGlzLnRydWVMYXRPZmZzZXQpO1xuICAgICAgY29uc3QgZGlzdFRvQ2VudGVyID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZKTtcbiAgICAgIGlmIChcbiAgICAgICAgZGlzdFRvQ2VudGVyIDw9IHRoaXMucGxvdFJhZGl1cyAqIDAuOTggJiZcbiAgICAgICAgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIG5lcHR1bmVQb3MueCwgbmVwdHVuZVBvcy55KSA8PSAyOFxuICAgICAgKSB7XG4gICAgICAgIC8vIENlbnRlciBzbW9vdGhseSBvbnRvIE5lcHR1bmUgYW5kIGNhcHR1cmUhXG4gICAgICAgIHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTG9uRGVnID0gdGhpcy5zaW1TdGF0ZS50cnVlTG9uZ2l0dWRlRGVnO1xuICAgICAgICB0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxhdE9mZnNldCA9IHRoaXMudHJ1ZUxhdE9mZnNldDtcbiAgICAgICAgdGhpcy51cGRhdGVUZWxlc2NvcGVTaWduYWwoKTtcbiAgICAgICAgdGhpcy5jYXB0dXJlVGVsZXNjb3BlVGFyZ2V0KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgdGhpcy5kcmFnZ2luZ1NreSA9IHRydWU7XG4gICAgICB0aGlzLmxhc3RQb2ludGVyWCA9IHB4O1xuICAgICAgdGhpcy5sYXN0UG9pbnRlclkgPSBweTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltU3RhdGUucGhhc2UgPT09IDMpIHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdQcm9iZSA9IHRydWU7XG4gICAgICB0aGlzLm1vdmVQcm9iZVRvUG9pbnRlcihweCwgcHkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQgfHwgdGhpcy5zaW1TdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhcG9pbnRlci5pc0Rvd24pIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNpbVN0YXRlLnBoYXNlID09PSAxICYmIHRoaXMuZHJhZ2dpbmdBc3Ryb2xhYmUpIHtcbiAgICAgIHRoaXMudXBkYXRlQXN0cm9sYWJlRnJvbVBvaW50ZXIocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW1TdGF0ZS5waGFzZSA9PT0gMiAmJiB0aGlzLmRyYWdnaW5nU2t5KSB7XG4gICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMubGFzdFBvaW50ZXJYO1xuICAgICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSB0aGlzLmxhc3RQb2ludGVyWTtcbiAgICAgIHRoaXMubGFzdFBvaW50ZXJYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5sYXN0UG9pbnRlclkgPSBwb2ludGVyLnk7XG5cbiAgICAgIGNvbnN0IGRlZ1BlclB4ID0gMjIgLyBNYXRoLm1heCgxMDAsIHRoaXMucGxvdFJhZGl1cyAqIDIpO1xuICAgICAgY29uc3QgbGF0UGVyUHggPSAxLjYgLyBNYXRoLm1heCgxMDAsIHRoaXMucGxvdFJhZGl1cyAqIDIpO1xuICAgICAgdGhpcy5zaW1TdGF0ZS50ZWxlc2NvcGVMb25EZWcgPSB3cmFwRGVnKHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTG9uRGVnIC0gZHggKiBkZWdQZXJQeCk7XG4gICAgICB0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxhdE9mZnNldCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICB0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxhdE9mZnNldCAtIGR5ICogbGF0UGVyUHgsXG4gICAgICAgIC0wLjk1LFxuICAgICAgICAwLjk1LFxuICAgICAgKTtcbiAgICAgIHRoaXMudXBkYXRlVGVsZXNjb3BlU2lnbmFsKCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW1TdGF0ZS5waGFzZSA9PT0gMyAmJiB0aGlzLmRyYWdnaW5nUHJvYmUpIHtcbiAgICAgIHRoaXMubW92ZVByb2JlVG9Qb2ludGVyKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcCgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdnaW5nQXN0cm9sYWJlID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnZ2luZ1NreSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ2dpbmdQcm9iZSA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBc3Ryb2xhYmVGcm9tUG9pbnRlcihweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmFkID0gTWF0aC5hdGFuMihweSAtIHRoaXMuY2VudGVyWSwgcHggLSB0aGlzLmNlbnRlclgpO1xuICAgIGNvbnN0IGRlZyA9IHdyYXBEZWcoUGhhc2VyLk1hdGguUmFkVG9EZWcocmFkKSArIDkwKTtcbiAgICB0aGlzLnNldFByZWRpY3RlZExvbmdpdHVkZShkZWcpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3ZlUHJvYmVUb1BvaW50ZXIocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLnBsb3RSYWRpdXMgKiAwLjkyO1xuICAgIGxldCBueCA9IChweCAtIHRoaXMuY2VudGVyWCkgLyByO1xuICAgIGxldCBueSA9IChweSAtIHRoaXMuY2VudGVyWSkgLyByO1xuICAgIGNvbnN0IG1hZyA9IE1hdGguaHlwb3QobngsIG55KTtcbiAgICBpZiAobWFnID4gMC44OCkge1xuICAgICAgbnggPSAobnggLyBtYWcpICogMC44ODtcbiAgICAgIG55ID0gKG55IC8gbWFnKSAqIDAuODg7XG4gICAgfVxuICAgIHRoaXMuc2ltU3RhdGUucHJvYmVYID0gbng7XG4gICAgdGhpcy5zaW1TdGF0ZS5wcm9iZVkgPSBueTtcbiAgICB0aGlzLnVwZGF0ZVByb2JlVGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UmVzaWR1YWxTY3JlZW5Qb3MocmVzOiBSZXNpZHVhbFBvaW50LCB1cmFudXNSOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHJlcy5hbmdsZURlZyAtIDkwKTtcbiAgICAvLyBFeGFnZ2VyYXRlIG91dHdhcmQgd2lnZ2xlIHNvIEstMTIgc3R1ZGVudHMgY2xlYXJseSBzZWUgVXJhbnVzIGRldmlhdGluZyBmcm9tIHRoZSBnb2xkIGNpcmNsZVxuICAgIGNvbnN0IHdpZ2dsZU9mZnNldCA9IChyZXMucmVzaWR1YWxBcmNzZWMgLyAxMjcpICogKHRoaXMucGxvdFJhZGl1cyAqIDAuMDg1KTtcbiAgICBjb25zdCByID0gdXJhbnVzUiArIHdpZ2dsZU9mZnNldDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5jZW50ZXJYICsgTWF0aC5jb3MocmFkKSAqIHIsXG4gICAgICB5OiB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihyYWQpICogcixcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUZWxlc2NvcGVPYmplY3RQb3MobG9uT2Zmc2V0RnJvbVRydWU6IG51bWJlciwgbGF0T2Zmc2V0OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IG9iakxvbiA9IHdyYXBEZWcodGhpcy5zaW1TdGF0ZS50cnVlTG9uZ2l0dWRlRGVnICsgbG9uT2Zmc2V0RnJvbVRydWUpO1xuICAgIGNvbnN0IGRMb24gPSBzaG9ydGVzdEFuZ2xlRGlmZihvYmpMb24sIHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTG9uRGVnKTtcbiAgICBjb25zdCBkTGF0ID0gbGF0T2Zmc2V0IC0gdGhpcy5zaW1TdGF0ZS50ZWxlc2NvcGVMYXRPZmZzZXQ7XG5cbiAgICBjb25zdCBweFBlckRlZyA9ICh0aGlzLnBsb3RSYWRpdXMgKiAyKSAvIDIyO1xuICAgIGNvbnN0IHB4UGVyTGF0ID0gKHRoaXMucGxvdFJhZGl1cyAqIDIpIC8gMS42O1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmNlbnRlclggKyBkTG9uICogcHhQZXJEZWcsXG4gICAgICB5OiB0aGlzLmNlbnRlclkgKyBkTGF0ICogcHhQZXJMYXQsXG4gICAgfTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuaGFuZGxlS2V5Ym9hcmQoZHQpO1xuICAgICAgdGhpcy5hZHZhbmNlU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5Ym9hcmQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleUE/LmlzRG93bjtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5RD8uaXNEb3duO1xuICAgIGNvbnN0IHVwID0gdGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy5rZXlXPy5pc0Rvd247XG4gICAgY29uc3QgZG93biA9IHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlTPy5pc0Rvd247XG5cbiAgICBpZiAodGhpcy5zaW1TdGF0ZS5waGFzZSA9PT0gMSkge1xuICAgICAgaWYgKGxlZnQpIHRoaXMuc2V0UHJlZGljdGVkTG9uZ2l0dWRlKHRoaXMuc2ltU3RhdGUucHJlZGljdGVkTG9uZ2l0dWRlRGVnIC0gNjUgKiBkdCk7XG4gICAgICBpZiAocmlnaHQpIHRoaXMuc2V0UHJlZGljdGVkTG9uZ2l0dWRlKHRoaXMuc2ltU3RhdGUucHJlZGljdGVkTG9uZ2l0dWRlRGVnICsgNjUgKiBkdCk7XG4gICAgICBpZiAodXAgJiYgTWF0aC5mbG9vcih0aGlzLmVsYXBzZWRTZWMgKiA4KSAhPT0gTWF0aC5mbG9vcigodGhpcy5lbGFwc2VkU2VjICsgZHQpICogOCkpIHtcbiAgICAgICAgdGhpcy5zZXRQcmVkaWN0ZWRNYXNzKHRoaXMuc2ltU3RhdGUucHJlZGljdGVkTWFzc0VhcnRoICsgMSk7XG4gICAgICB9XG4gICAgICBpZiAoZG93biAmJiBNYXRoLmZsb29yKHRoaXMuZWxhcHNlZFNlYyAqIDgpICE9PSBNYXRoLmZsb29yKCh0aGlzLmVsYXBzZWRTZWMgKyBkdCkgKiA4KSkge1xuICAgICAgICB0aGlzLnNldFByZWRpY3RlZE1hc3ModGhpcy5zaW1TdGF0ZS5wcmVkaWN0ZWRNYXNzRWFydGggLSAxKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltU3RhdGUucGhhc2UgPT09IDIpIHtcbiAgICAgIGxldCBtb3ZlZCA9IGZhbHNlO1xuICAgICAgaWYgKGxlZnQpIHtcbiAgICAgICAgdGhpcy5zaW1TdGF0ZS50ZWxlc2NvcGVMb25EZWcgPSB3cmFwRGVnKHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTG9uRGVnIC0gMTQgKiBkdCk7XG4gICAgICAgIG1vdmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChyaWdodCkge1xuICAgICAgICB0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxvbkRlZyA9IHdyYXBEZWcodGhpcy5zaW1TdGF0ZS50ZWxlc2NvcGVMb25EZWcgKyAxNCAqIGR0KTtcbiAgICAgICAgbW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHVwKSB7XG4gICAgICAgIHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTGF0T2Zmc2V0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5zaW1TdGF0ZS50ZWxlc2NvcGVMYXRPZmZzZXQgLSAwLjg1ICogZHQsIC0wLjk1LCAwLjk1KTtcbiAgICAgICAgbW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKGRvd24pIHtcbiAgICAgICAgdGhpcy5zaW1TdGF0ZS50ZWxlc2NvcGVMYXRPZmZzZXQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxhdE9mZnNldCArIDAuODUgKiBkdCwgLTAuOTUsIDAuOTUpO1xuICAgICAgICBtb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAobW92ZWQpIHtcbiAgICAgICAgdGhpcy51cGRhdGVUZWxlc2NvcGVTaWduYWwoKTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmtleVNwYWNlICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVNwYWNlKSkge1xuICAgICAgICB0aGlzLmNhcHR1cmVUZWxlc2NvcGVUYXJnZXQoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltU3RhdGUucGhhc2UgPT09IDMpIHtcbiAgICAgIGxldCBtb3ZlZCA9IGZhbHNlO1xuICAgICAgY29uc3Qgc3BkID0gMC45NSAqIGR0O1xuICAgICAgaWYgKGxlZnQpIHtcbiAgICAgICAgdGhpcy5zaW1TdGF0ZS5wcm9iZVggLT0gc3BkO1xuICAgICAgICBtb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAocmlnaHQpIHtcbiAgICAgICAgdGhpcy5zaW1TdGF0ZS5wcm9iZVggKz0gc3BkO1xuICAgICAgICBtb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodXApIHtcbiAgICAgICAgdGhpcy5zaW1TdGF0ZS5wcm9iZVkgLT0gc3BkO1xuICAgICAgICBtb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAoZG93bikge1xuICAgICAgICB0aGlzLnNpbVN0YXRlLnByb2JlWSArPSBzcGQ7XG4gICAgICAgIG1vdmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChtb3ZlZCkge1xuICAgICAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KHRoaXMuc2ltU3RhdGUucHJvYmVYLCB0aGlzLnNpbVN0YXRlLnByb2JlWSk7XG4gICAgICAgIGlmIChtYWcgPiAwLjg4KSB7XG4gICAgICAgICAgdGhpcy5zaW1TdGF0ZS5wcm9iZVggPSAodGhpcy5zaW1TdGF0ZS5wcm9iZVggLyBtYWcpICogMC44ODtcbiAgICAgICAgICB0aGlzLnNpbVN0YXRlLnByb2JlWSA9ICh0aGlzLnNpbVN0YXRlLnByb2JlWSAvIG1hZykgKiAwLjg4O1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudXBkYXRlUHJvYmVUZWxlbWV0cnkoKTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmtleVNwYWNlICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVNwYWNlKSkge1xuICAgICAgICB0aGlzLnBlcmZvcm1Qcm9iZVNjYW4oKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgb3JiaXRhbCBtb3Rpb24gb2YgVXJhbnVzICYgU3VuIGNvcm9uYSBzcGluXG4gICAgdGhpcy51cmFudXNPcmJpdEFuZ2xlRGVnID0gd3JhcERlZyh0aGlzLnVyYW51c09yYml0QW5nbGVEZWcgKyA3LjUgKiBkdCk7XG4gICAgdGhpcy5zdW5TcHJpdGUucm90YXRpb24gKz0gMC4xNCAqIGR0O1xuXG4gICAgaWYgKHRoaXMuc2h1dHRlckZsYXNoQWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLnNodXR0ZXJGbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5zaHV0dGVyRmxhc2hBbHBoYSAtIGR0ICogMi40KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY2FuUHVsc2VBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuc2NhblB1bHNlUmFkaXVzICs9IDE5MCAqIGR0O1xuICAgICAgdGhpcy5zY2FuUHVsc2VBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuc2NhblB1bHNlQWxwaGEgLSBkdCAqIDEuNik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltU3RhdGUucGhhc2UgPT09IDMpIHtcbiAgICAgIC8vIEFuaW1hdGUgc3VwZXJzb25pYyBtZXRoYW5lIHdpbmQgc3RyZWFrc1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgICAgcy54ICs9IHMuc3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKHMueCA+IDEuMDUpIHMueCA9IC0xLjA1O1xuICAgICAgICBpZiAocy54IDwgLTEuMDUpIHMueCA9IDEuMDU7XG4gICAgICB9XG4gICAgICAvLyBEcmlmdCB0cmFuc2llbnQgR3JlYXQgRGFyayBTcG90cyBhY3Jvc3MgTmVwdHVuZSdzIGZhY2VcbiAgICAgIGZvciAoY29uc3Qgc3BvdCBvZiB0aGlzLmRhcmtTcG90cykge1xuICAgICAgICBzcG90Lm5vcm1YICs9IHNwb3QuZHJpZnRTcGVlZCAqIGR0O1xuICAgICAgICBpZiAoc3BvdC5ub3JtWCA8IC0wLjU4KSBzcG90Lm5vcm1YID0gMC41ODtcbiAgICAgICAgaWYgKHNwb3Qubm9ybVggPiAwLjU4KSBzcG90Lm5vcm1YID0gLTAuNTg7XG4gICAgICAgIHNwb3QubGlmZVBoYXNlICs9IGR0ICogMS4xO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5nZnhCYWNrLmNsZWFyKCk7XG4gICAgdGhpcy5nZnhGcm9udC5jbGVhcigpO1xuXG4gICAgaWYgKHRoaXMuc2ltU3RhdGUucGhhc2UgPT09IDEpIHtcbiAgICAgIHRoaXMucmVuZGVyUGhhc2UxKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNpbVN0YXRlLnBoYXNlID09PSAyKSB7XG4gICAgICB0aGlzLnJlbmRlclBoYXNlMigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlclBoYXNlMygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGhhc2UxKCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5jZW50ZXJYO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5jZW50ZXJZO1xuICAgIGNvbnN0IFIgPSB0aGlzLnBsb3RSYWRpdXM7XG4gICAgY29uc3QgdXJhbnVzUiA9IFIgKiAwLjYyO1xuICAgIGNvbnN0IG5lcHR1bmVPcmJpdFIgPSBSICogMC45NDtcblxuICAgIC8vIDEuIERlZXAtY29iYWx0IHJhZGFyIGJhY2tkcm9wIGRpc2NcbiAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKDB4MGExNjI4LCAwLjcyKTtcbiAgICB0aGlzLmdmeEJhY2suZmlsbENpcmNsZShjeCwgY3ksIFIgKiAxLjA2KTtcblxuICAgIC8vIDIuIEJyYXNzIGFzdHJvbWV0cnkgcmFkaWFsIHNwb2tlcyAoZXZlcnkgMzAgZGVnKSAmIGNvbmNlbnRyaWMgcmluZ3NcbiAgICB0aGlzLmdmeEJhY2subGluZVN0eWxlKDEsIDB4ZDRhZjM3LCAwLjIyKTtcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSAzMCkge1xuICAgICAgY29uc3QgcmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoZGVnIC0gOTApO1xuICAgICAgdGhpcy5nZnhCYWNrLmxpbmVCZXR3ZWVuKGN4ICsgTWF0aC5jb3MocmFkKSAqIFIgKiAwLjE2LCBjeSArIE1hdGguc2luKHJhZCkgKiBSICogMC4xNiwgY3ggKyBNYXRoLmNvcyhyYWQpICogUiAqIDEuMDMsIGN5ICsgTWF0aC5zaW4ocmFkKSAqIFIgKiAxLjAzKTtcbiAgICB9XG4gICAgdGhpcy5nZnhCYWNrLnN0cm9rZUNpcmNsZShjeCwgY3ksIFIgKiAwLjM0KTtcbiAgICB0aGlzLmdmeEJhY2suc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgUiAqIDAuODApO1xuXG4gICAgLy8gMy4gT3V0ZXIgQnJhc3MgQXN0cm9sYWJlIFJpbmcgd2l0aCA3MiBlbmdyYXZlZCBkZWdyZWUgdGlja3NcbiAgICB0aGlzLmdmeEJhY2subGluZVN0eWxlKDQsIDB4Yjg4NjBiLCAwLjkpO1xuICAgIHRoaXMuZ2Z4QmFjay5zdHJva2VDaXJjbGUoY3gsIGN5LCBSICogMS4wMyk7XG4gICAgdGhpcy5nZnhCYWNrLmxpbmVTdHlsZSgxLjUsIDB4ZjNkOTdlLCAwLjk1KTtcbiAgICB0aGlzLmdmeEJhY2suc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgUiAqIDAuOTkpO1xuXG4gICAgZm9yIChsZXQgZGVnID0gMDsgZGVnIDwgMzYwOyBkZWcgKz0gNSkge1xuICAgICAgY29uc3QgcmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoZGVnIC0gOTApO1xuICAgICAgY29uc3QgbWFqb3IgPSBkZWcgJSAzMCA9PT0gMDtcbiAgICAgIGNvbnN0IGlubmVyID0gbWFqb3IgPyBSICogMC45NSA6IFIgKiAwLjk5O1xuICAgICAgY29uc3Qgb3V0ZXIgPSBSICogMS4wNDtcbiAgICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUobWFqb3IgPyAyIDogMSwgbWFqb3IgPyAweGYzZDk3ZSA6IDB4ZDRhZjM3LCBtYWpvciA/IDAuOSA6IDAuNDUpO1xuICAgICAgdGhpcy5nZnhCYWNrLmxpbmVCZXR3ZWVuKGN4ICsgTWF0aC5jb3MocmFkKSAqIGlubmVyLCBjeSArIE1hdGguc2luKHJhZCkgKiBpbm5lciwgY3ggKyBNYXRoLmNvcyhyYWQpICogb3V0ZXIsIGN5ICsgTWF0aC5zaW4ocmFkKSAqIG91dGVyKTtcbiAgICB9XG5cbiAgICAvLyA0LiBVcmFudXMgUHJlZGljdGVkIENsYXNzaWNhbCBPcmJpdCAoZGFzaGVkIGdvbGQpXG4gICAgdGhpcy5nZnhCYWNrLmxpbmVTdHlsZSgyLCAweGQ0YWYzNywgMC43Mik7XG4gICAgZm9yIChsZXQgZGVnID0gMDsgZGVnIDwgMzYwOyBkZWcgKz0gOCkge1xuICAgICAgY29uc3QgYTEgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChkZWcgLSA5MCk7XG4gICAgICBjb25zdCBhMiA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKGRlZyArIDQgLSA5MCk7XG4gICAgICB0aGlzLmdmeEJhY2subGluZUJldHdlZW4oY3ggKyBNYXRoLmNvcyhhMSkgKiB1cmFudXNSLCBjeSArIE1hdGguc2luKGExKSAqIHVyYW51c1IsIGN4ICsgTWF0aC5jb3MoYTIpICogdXJhbnVzUiwgY3kgKyBNYXRoLnNpbihhMikgKiB1cmFudXNSKTtcbiAgICB9XG5cbiAgICAvLyA1LiBVcmFudXMgQWN0dWFsIE9ic2VydmVkIFBhdGggKGdsb3dpbmcgY3lhbiB3aXRoIHN1YnRsZSBwZXJ0dXJiYXRpb24gYnVsZ2UgbmVhciB0cnVlTG9uZ2l0dWRlKVxuICAgIHRoaXMuZ2Z4QmFjay5saW5lU3R5bGUoMi41LCAweDRlZTJlYywgMC44Mik7XG4gICAgdGhpcy5nZnhCYWNrLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGRlZyA9IDA7IGRlZyA8PSAzNjA7IGRlZyArPSA0KSB7XG4gICAgICBjb25zdCBkaWZmID0gTWF0aC5hYnMoc2hvcnRlc3RBbmdsZURpZmYoZGVnLCB0aGlzLnNpbVN0YXRlLnRydWVMb25naXR1ZGVEZWcpKTtcbiAgICAgIGNvbnN0IGJ1bGdlID0gTWF0aC5tYXgoMCwgTWF0aC5jb3MoKE1hdGgubWluKGRpZmYsIDkwKSAqIE1hdGguUEkpIC8gMTgwKSkgKiAoUiAqIDAuMDg1KTtcbiAgICAgIGNvbnN0IHIgPSB1cmFudXNSICsgYnVsZ2U7XG4gICAgICBjb25zdCByYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChkZWcgLSA5MCk7XG4gICAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyhyYWQpICogcjtcbiAgICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKHJhZCkgKiByO1xuICAgICAgaWYgKGRlZyA9PT0gMCkgdGhpcy5nZnhCYWNrLm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgdGhpcy5nZnhCYWNrLmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgdGhpcy5nZnhCYWNrLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIDYuIFBvc2l0aW9uIG9yYml0aW5nIFVyYW51cyBzcHJpdGVcbiAgICBjb25zdCB1RGlmZiA9IE1hdGguYWJzKHNob3J0ZXN0QW5nbGVEaWZmKHRoaXMudXJhbnVzT3JiaXRBbmdsZURlZywgdGhpcy5zaW1TdGF0ZS50cnVlTG9uZ2l0dWRlRGVnKSk7XG4gICAgY29uc3QgdUJ1bGdlID0gTWF0aC5tYXgoMCwgTWF0aC5jb3MoKE1hdGgubWluKHVEaWZmLCA5MCkgKiBNYXRoLlBJKSAvIDE4MCkpICogKFIgKiAwLjA4NSk7XG4gICAgY29uc3QgdVJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHRoaXMudXJhbnVzT3JiaXRBbmdsZURlZyAtIDkwKTtcbiAgICBjb25zdCB1eCA9IGN4ICsgTWF0aC5jb3ModVJhZCkgKiAodXJhbnVzUiArIHVCdWxnZSk7XG4gICAgY29uc3QgdXkgPSBjeSArIE1hdGguc2luKHVSYWQpICogKHVyYW51c1IgKyB1QnVsZ2UpO1xuICAgIHRoaXMudXJhbnVzU3ByaXRlLnNldFBvc2l0aW9uKHV4LCB1eSk7XG4gICAgdGhpcy51cmFudXNMYWJlbC5zZXRQb3NpdGlvbih1eCwgdXkgLSB0aGlzLnBsb3RSYWRpdXMgKiAwLjExKTtcblxuICAgIC8vIDcuIFBsYXllcidzIEJyYXNzIEFzdHJvbGFiZSBTaWdodGluZyBMaW5lICYgUHJlZGljdGVkIEhpZGRlbiBQbGFuZXQgTWFya2VyXG4gICAgY29uc3QgcHJlZFJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHRoaXMuc2ltU3RhdGUucHJlZGljdGVkTG9uZ2l0dWRlRGVnIC0gOTApO1xuICAgIGNvbnN0IHByZWRYID0gY3ggKyBNYXRoLmNvcyhwcmVkUmFkKSAqIG5lcHR1bmVPcmJpdFI7XG4gICAgY29uc3QgcHJlZFkgPSBjeSArIE1hdGguc2luKHByZWRSYWQpICogbmVwdHVuZU9yYml0UjtcblxuICAgIC8vIEJyYXNzIHNpZ2h0aW5nIGFybSBmcm9tIFN1biB0byBvdXRlciByaW5nXG4gICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMiwgMHhmM2Q5N2UsIDAuNTUpO1xuICAgIHRoaXMuZ2Z4RnJvbnQubGluZUJldHdlZW4oY3gsIGN5LCBwcmVkWCwgcHJlZFkpO1xuXG4gICAgLy8gUHJlZGljdGVkIHBsYW5ldCBnaG9zdCBoYWxvIChzY2FsZWQgZ2VudGx5IGJ5IGVzdGltYXRlZCBtYXNzKVxuICAgIGNvbnN0IG1hc3NSYWRpdXMgPSAxMSArICgodGhpcy5zaW1TdGF0ZS5wcmVkaWN0ZWRNYXNzRWFydGggLSA1KSAvIDI1KSAqIDE0O1xuICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbFN0eWxlKDB4MWI0ZmQ4LCAwLjQ1KTtcbiAgICB0aGlzLmdmeEZyb250LmZpbGxDaXJjbGUocHJlZFgsIHByZWRZLCBtYXNzUmFkaXVzKTtcbiAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSgyLjUsIDB4ZjNkOTdlLCAxKTtcbiAgICB0aGlzLmdmeEZyb250LnN0cm9rZUNpcmNsZShwcmVkWCwgcHJlZFksIG1hc3NSYWRpdXMpO1xuICAgIHRoaXMuZ2Z4RnJvbnQubGluZVN0eWxlKDEuNSwgMHg0ZWUyZWMsIDAuOSk7XG4gICAgdGhpcy5nZnhGcm9udC5zdHJva2VDaXJjbGUocHJlZFgsIHByZWRZLCBtYXNzUmFkaXVzICsgNCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDQpICogMik7XG5cbiAgICB0aGlzLmhpZGRlbkxhYmVsLnNldFBvc2l0aW9uKHByZWRYLCBwcmVkWSAtIG1hc3NSYWRpdXMgLSAxNCk7XG4gICAgdGhpcy5oaWRkZW5MYWJlbC5zZXRUZXh0KGBQUkVESUNURUQgKCR7TWF0aC5yb3VuZCh0aGlzLnNpbVN0YXRlLnByZWRpY3RlZExvbmdpdHVkZURlZyl9XHUwMEIwKWApO1xuXG4gICAgLy8gOC4gQ2xpY2thYmxlIE9yYml0YWwgUmVzaWR1YWwgV2lnZ2xlIE1hcmtlcnMgKyBHcmF2aXR5IFR1ZyBWZWN0b3JzXG4gICAgZm9yIChjb25zdCByZXMgb2YgdGhpcy5yZXNpZHVhbHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0UmVzaWR1YWxTY3JlZW5Qb3MocmVzLCB1cmFudXNSKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDQuNSArIHJlcy5pZCkgKiAwLjI7XG5cbiAgICAgIGlmIChyZXMuaW5zcGVjdGVkKSB7XG4gICAgICAgIC8vIE9ic2VydmVkIGdyYXZpdHkgdHVnIGFycm93IChjeWFuLCBwb2ludGluZyB0b3dhcmQgdHJ1ZSBOZXB0dW5lIHNlY3RvcilcbiAgICAgICAgY29uc3QgdHJ1ZVJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHRoaXMuc2ltU3RhdGUudHJ1ZUxvbmdpdHVkZURlZyAtIDkwKTtcbiAgICAgICAgY29uc3QgdHJ1ZVRhcmdldFggPSBjeCArIE1hdGguY29zKHRydWVSYWQpICogbmVwdHVuZU9yYml0UjtcbiAgICAgICAgY29uc3QgdHJ1ZVRhcmdldFkgPSBjeSArIE1hdGguc2luKHRydWVSYWQpICogbmVwdHVuZU9yYml0UjtcbiAgICAgICAgY29uc3Qgb2JzQW5nbGUgPSBNYXRoLmF0YW4yKHRydWVUYXJnZXRZIC0gcG9zLnksIHRydWVUYXJnZXRYIC0gcG9zLngpO1xuICAgICAgICBjb25zdCBhcnJvd0xlbiA9IFIgKiAwLjI0O1xuICAgICAgICBjb25zdCB0aXBYID0gcG9zLnggKyBNYXRoLmNvcyhvYnNBbmdsZSkgKiBhcnJvd0xlbjtcbiAgICAgICAgY29uc3QgdGlwWSA9IHBvcy55ICsgTWF0aC5zaW4ob2JzQW5nbGUpICogYXJyb3dMZW47XG5cbiAgICAgICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMywgMHg0ZWUyZWMsIDAuOTUpO1xuICAgICAgICB0aGlzLmdmeEZyb250LmxpbmVCZXR3ZWVuKHBvcy54LCBwb3MueSwgdGlwWCwgdGlwWSk7XG4gICAgICAgIHRoaXMuZHJhd0Fycm93SGVhZCh0aGlzLmdmeEZyb250LCB0aXBYLCB0aXBZLCBvYnNBbmdsZSwgOCwgMHg0ZWUyZWMpO1xuXG4gICAgICAgIC8vIFBsYXllcidzIHByZWRpY3RlZCBncmF2aXR5IHR1ZyBhcnJvdyAoZ29sZCwgcG9pbnRpbmcgdG93YXJkIHBsYXllcidzIHByZWRpY3RlZCBwbGFuZXQpXG4gICAgICAgIGNvbnN0IHByZWRBbmdsZSA9IE1hdGguYXRhbjIocHJlZFkgLSBwb3MueSwgcHJlZFggLSBwb3MueCk7XG4gICAgICAgIGNvbnN0IHByZWRMZW4gPSBhcnJvd0xlbiAqICgwLjU1ICsgKHRoaXMuc2ltU3RhdGUucHJlZGljdGVkTWFzc0VhcnRoIC8gMzApICogMC43Mik7XG4gICAgICAgIGNvbnN0IHBUaXBYID0gcG9zLnggKyBNYXRoLmNvcyhwcmVkQW5nbGUpICogcHJlZExlbjtcbiAgICAgICAgY29uc3QgcFRpcFkgPSBwb3MueSArIE1hdGguc2luKHByZWRBbmdsZSkgKiBwcmVkTGVuO1xuXG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZVN0eWxlKDIsIDB4ZjNkOTdlLCAwLjg1KTtcbiAgICAgICAgdGhpcy5nZnhGcm9udC5saW5lQmV0d2Vlbihwb3MueCwgcG9zLnksIHBUaXBYLCBwVGlwWSk7XG4gICAgICAgIHRoaXMuZHJhd0Fycm93SGVhZCh0aGlzLmdmeEZyb250LCBwVGlwWCwgcFRpcFksIHByZWRBbmdsZSwgNiwgMHhmM2Q5N2UpO1xuXG4gICAgICAgIC8vIEluc3BlY3RlZCBzb2xpZCBjeWFuIG5vZGVcbiAgICAgICAgdGhpcy5nZnhGcm9udC5maWxsU3R5bGUoMHg0ZWUyZWMsIDEpO1xuICAgICAgICB0aGlzLmdmeEZyb250LmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCA3KTtcbiAgICAgICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDEpO1xuICAgICAgICB0aGlzLmdmeEZyb250LnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIDcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gVW5pbnNwZWN0ZWQgcHVsc2luZyBjeWFuIG1hcmtlciBpbnZpdGluZyBjbGlja1xuICAgICAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSgyLCAweDRlZTJlYywgMC42NSk7XG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgMTIgKiBwdWxzZSk7XG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbFN0eWxlKDB4NGVlMmVjLCAwLjkpO1xuICAgICAgICB0aGlzLmdmeEZyb250LmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCA2KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBoYXNlMigpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuY2VudGVyWDtcbiAgICBjb25zdCBjeSA9IHRoaXMuY2VudGVyWTtcbiAgICBjb25zdCBSID0gdGhpcy5wbG90UmFkaXVzICogMS4wMjtcblxuICAgIC8vIDEuIFN1YnRsZSBkYXJrIHZpZ25ldHRlIG92ZXIgZnVsbCB2aWV3cG9ydCBiZWhpbmQgZXllcGllY2UgKHplcm8gcmFkaWFsIHN0cm9rZSBhcnRpZmFjdHMpXG4gICAgdGhpcy5nZnhCYWNrLmZpbGxTdHlsZSgweDA1MGIxNiwgMC43Mik7XG4gICAgdGhpcy5nZnhCYWNrLmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgLy8gMi4gRGVlcCBuaWdodC1za3kgY2lyY3VsYXIgZXllcGllY2UgaW50ZXJpb3JcbiAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKDB4MDQwYTE3LCAwLjk4KTtcbiAgICB0aGlzLmdmeEJhY2suZmlsbENpcmNsZShjeCwgY3ksIFIpO1xuXG4gICAgLy8gMy4gVHdpbmtsaW5nIGJhY2tncm91bmQgc3RhcnMgc2VhbWxlc3NseSB0aWxlZCB3aXRoaW4gZXllcGllY2UgY2lyY2xlXG4gICAgY29uc3QgcHhQZXJEZWcgPSAodGhpcy5wbG90UmFkaXVzICogMikgLyAyMjtcbiAgICBjb25zdCBweFBlckxhdCA9ICh0aGlzLnBsb3RSYWRpdXMgKiAyKSAvIDEuNjtcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc2t5U3RhcnMpIHtcbiAgICAgIGxldCBkTG9uID0gc2hvcnRlc3RBbmdsZURpZmYod3JhcERlZyh0aGlzLnNpbVN0YXRlLnRydWVMb25naXR1ZGVEZWcgKyBzdC5sb25PZmZzZXREZWcpLCB0aGlzLnNpbVN0YXRlLnRlbGVzY29wZUxvbkRlZyk7XG4gICAgICAvLyBXcmFwIHN0YXJzIG1vZHVsbyAzNlx1MDBCMCBzbyB0aGUgZXllcGllY2UgYWx3YXlzIGhhcyByaWNoIHN0YXJzIG5vIG1hdHRlciBob3cgZmFyIHlvdSBwYW5cbiAgICAgIGRMb24gPSAoKCgoZExvbiArIDE4KSAlIDM2KSArIDM2KSAlIDM2KSAtIDE4O1xuICAgICAgY29uc3QgZExhdCA9IHN0LmxhdE9mZnNldCAtIHRoaXMuc2ltU3RhdGUudGVsZXNjb3BlTGF0T2Zmc2V0O1xuICAgICAgY29uc3Qgc3ggPSBjeCArIGRMb24gKiBweFBlckRlZztcbiAgICAgIGNvbnN0IHN5ID0gY3kgKyBkTGF0ICogcHhQZXJMYXQ7XG4gICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihzeCwgc3ksIGN4LCBjeSkgPiBSIC0gNykgY29udGludWU7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC41MiArIDAuNDggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiBzdC50d2lua2xlU3BlZWQgKyBzdC50d2lua2xlUGhhc2UpO1xuICAgICAgdGhpcy5nZnhCYWNrLmZpbGxTdHlsZShzdC5jb2xvciwgc3QuYmFzZUFscGhhICogdHdpbmtsZSk7XG4gICAgICB0aGlzLmdmeEJhY2suZmlsbENpcmNsZShzeCwgc3ksIHN0LnNpemUpO1xuICAgIH1cblxuICAgIC8vIDQuIFBvc2l0aW9uIHN0ZWFkeSBjb2JhbHQtYmx1ZSBOZXB0dW5lIGRpc2MgKHZpc2libGUgb25seSB3aGVuIGluc2lkZSBleWVwaWVjZSlcbiAgICBjb25zdCBuZXBQb3MgPSB0aGlzLmdldFRlbGVzY29wZU9iamVjdFBvcygwLCB0aGlzLnRydWVMYXRPZmZzZXQpO1xuICAgIGNvbnN0IGluVmlldyA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4obmVwUG9zLngsIG5lcFBvcy55LCBjeCwgY3kpIDw9IFIgLSAxMDtcbiAgICB0aGlzLm5lcHR1bmVTcHJpdGUuc2V0VmlzaWJsZShpblZpZXcpO1xuICAgIGlmIChpblZpZXcpIHtcbiAgICAgIHRoaXMubmVwdHVuZVNwcml0ZS5zZXRQb3NpdGlvbihuZXBQb3MueCwgbmVwUG9zLnkpO1xuICAgICAgLy8gQ2FsbSwgc3RlYWR5IHJveWFsLWJsdWUgcGxhbmV0YXJ5IGhhbG8gKG5vIHR3aW5rbGluZyEpXG4gICAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKDB4MmQ3YmY0LCAwLjM0KTtcbiAgICAgIHRoaXMuZ2Z4QmFjay5maWxsQ2lyY2xlKG5lcFBvcy54LCBuZXBQb3MueSwgdGhpcy5uZXB0dW5lU3ByaXRlLmRpc3BsYXlXaWR0aCAqIDAuNzYpO1xuICAgIH1cblxuICAgIC8vIDUuIE9ybmF0ZSBCcmFzcyBUZWxlc2NvcGUgRXllcGllY2UgUmltXG4gICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMTIsIDB4MDUwYjE2LCAwLjk1KTtcbiAgICB0aGlzLmdmeEZyb250LnN0cm9rZUNpcmNsZShjeCwgY3ksIFIgKyA4KTtcbiAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSg3LCAweDhhNjUwOCwgMSk7XG4gICAgdGhpcy5nZnhGcm9udC5zdHJva2VDaXJjbGUoY3gsIGN5LCBSICsgMik7XG4gICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMywgMHhmM2Q5N2UsIDEpO1xuICAgIHRoaXMuZ2Z4RnJvbnQuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgUiAtIDIpO1xuXG4gICAgLy8gNi4gUHJlY2lzaW9uIEJyYXNzIENyb3NzaGFpciAmIFRhcmdldCBSaW5nXG4gICAgY29uc3QgdGFyZ2V0RGlzdCA9IHRoaXMuZ2V0VGVsZXNjb3BlVGFyZ2V0RGlzdGFuY2UoKTtcbiAgICBjb25zdCBsb2NrZWQgPSB0YXJnZXREaXN0IDw9IDMuNjtcbiAgICBjb25zdCByZXRpY2xlQ29sb3IgPSBsb2NrZWQgPyAweDRlZTJlYyA6IDB4ZDRhZjM3O1xuXG4gICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMS41LCByZXRpY2xlQ29sb3IsIDAuNTUpO1xuICAgIHRoaXMuZ2Z4RnJvbnQubGluZUJldHdlZW4oY3ggLSBSICsgMTAsIGN5LCBjeCAtIDI2LCBjeSk7XG4gICAgdGhpcy5nZnhGcm9udC5saW5lQmV0d2VlbihjeCArIDI2LCBjeSwgY3ggKyBSIC0gMTAsIGN5KTtcbiAgICB0aGlzLmdmeEZyb250LmxpbmVCZXR3ZWVuKGN4LCBjeSAtIFIgKyAxMCwgY3gsIGN5IC0gMjYpO1xuICAgIHRoaXMuZ2Z4RnJvbnQubGluZUJldHdlZW4oY3gsIGN5ICsgMjYsIGN4LCBjeSArIFIgLSAxMCk7XG5cbiAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZShsb2NrZWQgPyAyLjUgOiAxLjUsIHJldGljbGVDb2xvciwgbG9ja2VkID8gMC45NSA6IDAuNyk7XG4gICAgdGhpcy5nZnhGcm9udC5zdHJva2VDaXJjbGUoY3gsIGN5LCAyNik7XG4gICAgdGhpcy5nZnhGcm9udC5zdHJva2VDaXJjbGUoY3gsIGN5LCBSICogMC41Mik7XG5cbiAgICAvLyBTdWJ0bGUgc2h1dHRlciBmbGFzaCBvbiBjYXB0dXJlXG4gICAgaWYgKHRoaXMuc2h1dHRlckZsYXNoQWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLmdmeEZyb250LmZpbGxTdHlsZSgweGY1ZTZjNCwgdGhpcy5zaHV0dGVyRmxhc2hBbHBoYSk7XG4gICAgICB0aGlzLmdmeEZyb250LmZpbGxDaXJjbGUoY3gsIGN5LCBSKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBoYXNlMygpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuY2VudGVyWDtcbiAgICBjb25zdCBjeSA9IHRoaXMuY2VudGVyWTtcbiAgICBjb25zdCBSID0gdGhpcy5wbG90UmFkaXVzICogMC45NjtcblxuICAgIC8vIDEuIFN1YnRsZSBjb2JhbHQgYXRtb3NwaGVyaWMgZ2xvdyBiZWhpbmQgTmVwdHVuZVxuICAgIHRoaXMuZ2Z4QmFjay5maWxsU3R5bGUoMHgxYjRmZDgsIDAuMjIpO1xuICAgIHRoaXMuZ2Z4QmFjay5maWxsQ2lyY2xlKGN4LCBjeSwgUiAqIDEuMTIpO1xuXG4gICAgLy8gMi4gU3VwZXJzb25pYyBtZXRoYW5lIHdpbmQgc3RyZWFtbGluZXMgYWNyb3NzIE5lcHR1bmUncyBmYWNlXG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLndpbmRTdHJlYWtzKSB7XG4gICAgICBjb25zdCBiYW5kID0gdGhpcy53aW5kQmFuZHNbc3QuYmFuZElkeF07XG4gICAgICBjb25zdCB5ID0gY3kgKyBzdC55T2Zmc2V0ICogUjtcbiAgICAgIGNvbnN0IGhhbGZDaG9yZCA9IE1hdGguc3FydChNYXRoLm1heCgwLCAxIC0gc3QueU9mZnNldCAqIHN0LnlPZmZzZXQpKSAqIFIgKiAwLjk0O1xuICAgICAgY29uc3QgeDEgPSBjeCArIHN0LnggKiBoYWxmQ2hvcmQ7XG4gICAgICBjb25zdCB4MiA9IHgxICsgc3QubGVuZ3RoICogUiAqIGJhbmQuZGlyZWN0aW9uO1xuICAgICAgY29uc3QgY2xhbXBlZFgxID0gUGhhc2VyLk1hdGguQ2xhbXAoeDEsIGN4IC0gaGFsZkNob3JkLCBjeCArIGhhbGZDaG9yZCk7XG4gICAgICBjb25zdCBjbGFtcGVkWDIgPSBQaGFzZXIuTWF0aC5DbGFtcCh4MiwgY3ggLSBoYWxmQ2hvcmQsIGN4ICsgaGFsZkNob3JkKTtcbiAgICAgIGlmIChNYXRoLmFicyhjbGFtcGVkWDIgLSBjbGFtcGVkWDEpIDwgNCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNvbG9yID0gYmFuZC5tZWFzdXJlZCA/IDB4NWVlYWQ0IDogMHhhNWYzZmM7XG4gICAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZShiYW5kLmlkID09PSAxID8gMi42IDogMS44LCBjb2xvciwgc3QuYWxwaGEpO1xuICAgICAgdGhpcy5nZnhGcm9udC5saW5lQmV0d2VlbihjbGFtcGVkWDEsIHksIGNsYW1wZWRYMiwgeSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQnJhc3MgYXRtb3NwaGVyaWMgbGF0aXR1ZGUgZGl2aWRlciBhcmNzXG4gICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMS41LCAweGQ0YWYzNywgMC41NSk7XG4gICAgZm9yIChjb25zdCBsYXRZIG9mIFstMC4zMiwgMC4zMl0pIHtcbiAgICAgIGNvbnN0IHkgPSBjeSArIGxhdFkgKiBSO1xuICAgICAgY29uc3QgaGFsZkNob3JkID0gTWF0aC5zcXJ0KDEgLSBsYXRZICogbGF0WSkgKiBSO1xuICAgICAgdGhpcy5nZnhGcm9udC5saW5lQmV0d2VlbihjeCAtIGhhbGZDaG9yZCwgeSwgY3ggKyBoYWxmQ2hvcmQsIHkpO1xuICAgIH1cblxuICAgIC8vIE91dGVyIGJyYXNzIGF0bW9zcGhlcmljIHJhZGFyIHJpbmdcbiAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSgzLCAweGQ0YWYzNywgMC44NSk7XG4gICAgdGhpcy5nZnhGcm9udC5zdHJva2VDaXJjbGUoY3gsIGN5LCBSICogMS4wMyk7XG5cbiAgICAvLyA0LiBQb3NpdGlvbiBkcmlmdGluZyBHcmVhdCBEYXJrIFNwb3Qgc3ByaXRlc1xuICAgIHRoaXMuZGFya1Nwb3RzLmZvckVhY2goKHNwb3QsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmRhcmtTcG90U3ByaXRlc1tpZHhdO1xuICAgICAgaWYgKCFzcCkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3ggPSBjeCArIHNwb3Qubm9ybVggKiBSO1xuICAgICAgY29uc3Qgc3kgPSBjeSArIHNwb3Qubm9ybVkgKiBSO1xuICAgICAgc3Auc2V0UG9zaXRpb24oc3gsIHN5KTtcbiAgICAgIHNwLnNldEFscGhhKDAuNzUgKyAwLjIgKiBNYXRoLnNpbihzcG90LmxpZmVQaGFzZSkpO1xuXG4gICAgICAvLyBIaWdobGlnaHQgcmluZyBhcm91bmQgZWFjaCBEYXJrIFNwb3RcbiAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZVN0eWxlKDIsIHNwb3Quc2Nhbm5lZCA/IDB4NWVlYWQ0IDogMHhmM2Q5N2UsIHNwb3Quc2Nhbm5lZCA/IDAuOSA6IDAuNzUpO1xuICAgICAgdGhpcy5nZnhGcm9udC5zdHJva2VFbGxpcHNlKHN4LCBzeSwgc3AuZGlzcGxheVdpZHRoICogMC45NSwgc3AuZGlzcGxheUhlaWdodCAqIDAuOTUpO1xuICAgIH0pO1xuXG4gICAgLy8gNS4gUG9zaXRpb24gc3RlZXJhYmxlIGJyYXNzIGF0bW9zcGhlcmljIHByb2JlXG4gICAgY29uc3QgcHggPSBjeCArIHRoaXMuc2ltU3RhdGUucHJvYmVYICogUjtcbiAgICBjb25zdCBweSA9IGN5ICsgdGhpcy5zaW1TdGF0ZS5wcm9iZVkgKiBSO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMykgKiAwLjA4O1xuXG4gICAgLy8gU2NhbiBwdWxzZSB3YXZlXG4gICAgaWYgKHRoaXMuc2NhblB1bHNlQWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSgzLCAweDRlZTJlYywgdGhpcy5zY2FuUHVsc2VBbHBoYSk7XG4gICAgICB0aGlzLmdmeEZyb250LnN0cm9rZUNpcmNsZShweCwgcHksIHRoaXMuc2NhblB1bHNlUmFkaXVzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBcnJvd0hlYWQoXG4gICAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgdGlwWDogbnVtYmVyLFxuICAgIHRpcFk6IG51bWJlcixcbiAgICBhbmdsZTogbnVtYmVyLFxuICAgIHNpemU6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBhMSA9IGFuZ2xlICsgTWF0aC5QSSAqIDAuNzg7XG4gICAgY29uc3QgYTIgPSBhbmdsZSAtIE1hdGguUEkgKiAwLjc4O1xuICAgIGdmeC5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgIGdmeC5maWxsVHJpYW5nbGUoXG4gICAgICB0aXBYLFxuICAgICAgdGlwWSxcbiAgICAgIHRpcFggKyBNYXRoLmNvcyhhMSkgKiBzaXplLFxuICAgICAgdGlwWSArIE1hdGguc2luKGExKSAqIHNpemUsXG4gICAgICB0aXBYICsgTWF0aC5jb3MoYTIpICogc2l6ZSxcbiAgICAgIHRpcFkgKyBNYXRoLnNpbihhMikgKiBzaXplLFxuICAgICk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcCB7XG4gIGJhZGdlOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbiAgdm9jYWI6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb25jZXB0Q2FyZCB7XG4gIGlkOiBDb25jZXB0SWQ7XG4gIGJhZGdlOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbiAgdm9jYWI6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGJhZGdlOiAnSU5URVJBQ1RJVkUgVFVUT1JJQUwgXHUyMDIyIFNURVAgMSBPRiAzJyxcbiAgICB0aXRsZTogJ1Nwb3QgdGhlIE9yYml0YWwgV2lnZ2xlcycsXG4gICAgYm9keTogJ0xvb2sgYXQgdGhlIGdsb3dpbmcgY3lhbiBkb3RzIGFsb25nIFVyYW51c1x1MjAxOXMgb3JiaXQuIEVhY2ggZG90IG1hcmtzIGEgeWVhciB3aGVuIFVyYW51cyBkcmlmdGVkIHNsaWdodGx5IGF3YXkgZnJvbSBpdHMgZXhwZWN0ZWQgcGF0aC4gVGFwIG9yIGNsaWNrIGF0IGxlYXN0IDMgY3lhbiBkb3RzIHRvIGluc3BlY3Qgd2hpY2ggZGlyZWN0aW9uIGFuIGludmlzaWJsZSBmb3JjZSBpcyBwdWxsaW5nIFVyYW51cyEnLFxuICAgIHZvY2FiOiAnPHN0cm9uZz5PcmJpdGFsIFJlc2lkdWFsOjwvc3Ryb25nPiBUaGUgdGlueSB3b2JibGUgYmV0d2VlbiB3aGVyZSBhIHBsYW5ldCA8ZW0+c2hvdWxkPC9lbT4gYmUgKGRhc2hlZCBnb2xkIHBhdGgpIGFuZCB3aGVyZSBhc3Ryb25vbWVycyA8ZW0+YWN0dWFsbHk8L2VtPiBzZWUgaXQuJyxcbiAgfSxcbiAge1xuICAgIGJhZGdlOiAnSU5URVJBQ1RJVkUgVFVUT1JJQUwgXHUyMDIyIFNURVAgMiBPRiAzJyxcbiAgICB0aXRsZTogJ1JvdGF0ZSB0aGUgQnJhc3MgQXN0cm9sYWJlJyxcbiAgICBib2R5OiAnRHJhZyB0aGUgZ29sZGVuIGJyYXNzIGFzdHJvbGFiZSByaW5nIGRpcmVjdGx5IG9uIHRoZSBzdGFyIGNoYXJ0XHUyMDE0b3IgdXNlIHRoZSBMb25naXR1ZGUgJiBNYXNzIHNsaWRlcnMgYmVsb3dcdTIwMTR1bnRpbCB5b3VyIHByZWRpY3RlZCBncmF2aXR5IGFycm93cyBsaW5lIHVwIHdpdGggVXJhbnVzXHUyMDE5cyBvYnNlcnZlZCB3aWdnbGVzIGFuZCByZWFjaCBvdmVyIDg1JSBHcmF2aXR5IEZpdC4nLFxuICAgIHZvY2FiOiAnPHN0cm9uZz5Ucmlhbmd1bGF0aW9uOjwvc3Ryb25nPiBVc2luZyBtdWx0aXBsZSBjbHVlcyAoc2V2ZXJhbCB5ZWFycyBvZiBvcmJpdGFsIHR1Z3MpIHRvIHBpbnBvaW50IHRoZSBleGFjdCBsb2NhdGlvbiBvZiBhbiB1bnNlZW4gb2JqZWN0LicsXG4gIH0sXG4gIHtcbiAgICBiYWRnZTogJ0lOVEVSQUNUSVZFIFRVVE9SSUFMIFx1MjAyMiBTVEVQIDMgT0YgMycsXG4gICAgdGl0bGU6ICdBaW0gdGhlIE9ic2VydmF0b3J5IFRlbGVzY29wZScsXG4gICAgYm9keTogJ09uY2UgeW91ciBjb29yZGluYXRlcyBhcmUgbG9ja2VkLCBsb29rIHRocm91Z2ggdGhlIGJyYXNzIHRlbGVzY29wZSBleWVwaWVjZSEgRHJhZyB0aGUgbmlnaHQgc2t5IChvciB1c2UgYXJyb3cgYnV0dG9ucykgdG8gZmluZCB0aGUgc3RlYWR5IGNvYmFsdC1ibHVlIGRpc2Mgb2YgTmVwdHVuZVx1MjAxNHVubGlrZSB0d2lua2xpbmcgc3RhcnMsIHBsYW5ldHMgc2hpbmUgd2l0aCBjYWxtLCBzdGVhZHkgbGlnaHQuJyxcbiAgICB2b2NhYjogJzxzdHJvbmc+Rmlyc3QtTmlnaHQgRGlzY292ZXJ5Ojwvc3Ryb25nPiBJbiAxODQ2LCBhc3Ryb25vbWVycyBwb2ludGVkIGEgdGVsZXNjb3BlIGF0IHRoZSBleGFjdCBzcG90IHByZWRpY3RlZCBvbiBwYXBlciBhbmQgZm91bmQgTmVwdHVuZSB3aXRoaW4gYSBzaW5nbGUgaG91ciEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRDYXJkPiA9IHtcbiAgb3JiaXRhbF9yZXNpZHVhbHM6IHtcbiAgICBpZDogJ29yYml0YWxfcmVzaWR1YWxzJyxcbiAgICBiYWRnZTogJ0NPTkNFUFQgMSBcdTIwMjIgT1JCSVRBTCBSRVNJRFVBTFMnLFxuICAgIHRpdGxlOiAnV2h5IElzIFVyYW51cyBXb2JibGluZz8nLFxuICAgIGJvZHk6ICdBZnRlciBVcmFudXMgd2FzIGRpc2NvdmVyZWQsIGFzdHJvbm9tZXJzIGNhcmVmdWxseSBjaGFydGVkIGl0cyBwYXRoIGZvciBkZWNhZGVzLiBZZXQgeWVhciBhZnRlciB5ZWFyLCBVcmFudXMgc3BlZCB1cCBzbGlnaHRseSwgdGhlbiBzbG93ZWQgZG93blx1MjAxNHJlZnVzaW5nIHRvIHN0YXkgb24gaXRzIHByZWRpY3RlZCBnb2xkIGxpbmUhIFNvbWV0aGluZyBtYXNzaXZlIGFuZCB1bnNlZW4gaGFkIHRvIGJlIHR1Z2dpbmcgb24gaXQgZnJvbSBmYXJ0aGVyIG91dCBpbiBzcGFjZS4nLFxuICAgIHZvY2FiOiAnPHN0cm9uZz5QbGFpbiBFbmdsaXNoOjwvc3Ryb25nPiBBbiA8ZW0+b3JiaXRhbCByZXNpZHVhbDwvZW0+IGlzIGxpa2Ugbm90aWNpbmcgYSBzYWlsYm9hdCBkcmlmdGluZyBzaWRld2F5cyBldmVuIHdoZW4gdGhlIHdoZWVsIGlzIHN0cmFpZ2h0XHUyMDE0YSBoaWRkZW4gY3VycmVudCBpcyBwdWxsaW5nIGl0IScsXG4gIH0sXG4gIGdyYXZpdGF0aW9uYWxfcGVydHVyYmF0aW9uOiB7XG4gICAgaWQ6ICdncmF2aXRhdGlvbmFsX3BlcnR1cmJhdGlvbicsXG4gICAgYmFkZ2U6ICdDT05DRVBUIDIgXHUyMDIyIEdSQVZJVEFUSU9OQUwgUEVSVFVSQkFUSU9OJyxcbiAgICB0aXRsZTogJ0ludmlzaWJsZSBHcmF2aXR5IFR1Z3MnLFxuICAgIGJvZHk6ICdFdmVyeSBwbGFuZXQgcHVsbHMgb24gZXZlcnkgb3RoZXIgcGxhbmV0IHRocm91Z2ggZ3Jhdml0eS4gV2hlbiBVcmFudXMgYXBwcm9hY2hlcyBhbiB1bnNlZW4gb3V0ZXIgcGxhbmV0LCBncmF2aXR5IHR1Z3MgaXQgZm9yd2FyZDsgYWZ0ZXIgVXJhbnVzIHBhc3NlcyBieSwgZ3Jhdml0eSBwdWxscyBpdCBiYWNrd2FyZC4gTm93IHJvdGF0ZSB5b3VyIEJyYXNzIEFzdHJvbGFiZSBhbmQgYWRqdXN0IHRoZSBwbGFuZXRcdTIwMTlzIE1hc3MgdW50aWwgdGhlIEdyYXZpdHkgRml0IGV4Y2VlZHMgODUlIScsXG4gICAgdm9jYWI6ICc8c3Ryb25nPkdyYXZpdGF0aW9uYWwgUGVydHVyYmF0aW9uOjwvc3Ryb25nPiBBIGdlbnRsZSBncmF2aXRhdGlvbmFsIHR1ZyBmcm9tIGEgbmVpZ2hib3JpbmcgcGxhbmV0IHRoYXQgbnVkZ2VzIGFuIG9yYml0IHNsaWdodGx5IG9mZi1jb3Vyc2UuJyxcbiAgfSxcbiAgdHJpYW5ndWxhdGlvbjoge1xuICAgIGlkOiAndHJpYW5ndWxhdGlvbicsXG4gICAgYmFkZ2U6ICdDT05DRVBUIDMgXHUyMDIyIFRFTEVTQ09QRSBUUklBTkdVTEFUSU9OJyxcbiAgICB0aXRsZTogJ1NjYW5uaW5nIHRoZSBQcmVkaWN0ZWQgU2VjdG9yJyxcbiAgICBib2R5OiAnWW91ciBtYXRoIG5hcnJvd2VkIGRvd24gdGhlIGVudGlyZSAzNjBcdTAwQjAgc2t5IHRvIG9uZSB0aW55IHRhcmdldCBzZWN0b3IhIFBhbiB0aGUgY2lyY3VsYXIgYnJhc3MgZXllcGllY2UgYXJvdW5kIHlvdXIgcHJlZGljdGVkIGxvbmdpdHVkZS4gQmFja2dyb3VuZCBzdGFycyB0d2lua2xlIGFuZCBzdGF5IHBpbnBvaW50LXNoYXJwLCB3aGlsZSBOZXB0dW5lIGFwcGVhcnMgYXMgYSB0aW55LCBzdGVhZHkgY29iYWx0LWJsdWUgZGlzYy4nLFxuICAgIHZvY2FiOiAnPHN0cm9uZz5DZWxlc3RpYWwgTG9uZ2l0dWRlOjwvc3Ryb25nPiBBIDBcdTAwQjBcdTIwMTMzNjBcdTAwQjAgY29tcGFzcyBhbmdsZSBhcm91bmQgdGhlIFN1biB0aGF0IHRlbGxzIGFzdHJvbm9tZXJzIGV4YWN0bHkgd2hlcmUgYWxvbmcgdGhlIHNreSB0byBwb2ludCB0aGVpciB0ZWxlc2NvcGUuJyxcbiAgfSxcbiAgc3VwZXJzb25pY193aW5kczoge1xuICAgIGlkOiAnc3VwZXJzb25pY193aW5kcycsXG4gICAgYmFkZ2U6ICdDT05DRVBUIDQgXHUyMDIyIFNVUEVSU09OSUMgTUVUSEFORSBXSU5EUycsXG4gICAgdGl0bGU6ICdGYXN0ZXN0IFdpbmRzIGluIHRoZSBTb2xhciBTeXN0ZW0hJyxcbiAgICBib2R5OiAnV2VsY29tZSB0byBOZXB0dW5lXHUyMDE5cyB1cHBlciBhdG1vc3BoZXJlISBFdmVuIHRob3VnaCBOZXB0dW5lIGlzIDMwIHRpbWVzIGZhcnRoZXIgZnJvbSB0aGUgU3VuIHRoYW4gRWFydGgsIGl0cyBpbnRlcm5hbCBoZWF0IGRyaXZlcyBzY3JlYW1pbmcgamV0IHN0cmVhbXMgdXAgdG8gMiwxMDAga20vaFx1MjAxNGZhc3RlciB0aGFuIHRoZSBzcGVlZCBvZiBzb3VuZCBvbiBFYXJ0aCEgTW92ZSB5b3VyIGJyYXNzIHByb2JlIGFjcm9zcyAzIGRpZmZlcmVudCBsYXRpdHVkZSBiYW5kcyBhbmQgY2xpY2sgXCJTY2FuIFJlYWRpbmdcIi4nLFxuICAgIHZvY2FiOiAnPHN0cm9uZz5NZXRoYW5lIEljZSBDbG91ZHM6PC9zdHJvbmc+IE1ldGhhbmUgZ2FzIGFic29yYnMgcmVkIHN1bmxpZ2h0IGFuZCByZWZsZWN0cyBkZWVwIGJsdWUgbGlnaHQsIGdpdmluZyBOZXB0dW5lIGl0cyB2aXZpZCBjb2JhbHQgY29sb3IuJyxcbiAgfSxcbiAgZ3JlYXRfZGFya19zcG90OiB7XG4gICAgaWQ6ICdncmVhdF9kYXJrX3Nwb3QnLFxuICAgIGJhZGdlOiAnQ09OQ0VQVCA1IFx1MjAyMiBUSEUgR1JFQVQgREFSSyBTUE9UJyxcbiAgICB0aXRsZTogJ0dpYW50IFRyYW5zaWVudCBTdG9ybXMnLFxuICAgIGJvZHk6ICdZb3Ugc3BvdHRlZCBhIEdyZWF0IERhcmsgU3BvdFx1MjAxNGFuIEVhcnRoLXNpemVkIGFudGktY3ljbG9uaWMgc3Rvcm0gc3lzdGVtISBVbmxpa2UgSnVwaXRlclx1MjAxOXMgY2VudHVyaWVzLW9sZCBHcmVhdCBSZWQgU3BvdCwgTmVwdHVuZVx1MjAxOXMgZGFyayBzcG90cyBhcmUgdHJhbnNpZW50OiB0aGV5IGZvcm0sIGRyaWZ0IGFjcm9zcyB0aGUgYmx1ZSBjbG91ZHMsIGFuZCB2YW5pc2ggd2l0aGluIGEgZmV3IHllYXJzLicsXG4gICAgdm9jYWI6ICc8c3Ryb25nPlRyYW5zaWVudCBTdG9ybTo8L3N0cm9uZz4gQSB0ZW1wb3JhcnkgZ2lhbnQgaHVycmljYW5lIGluIE5lcHR1bmVcdTIwMTlzIGF0bW9zcGhlcmUgZnJhbWVkIGJ5IGJyaWdodCB3aGl0ZSBoaWdoLWFsdGl0dWRlIG1ldGhhbmUgY2lycnVzIGNsb3Vkcy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0lURU1TOiBBcnJheTx7IHRlcm06IHN0cmluZzsgZGVmaW5pdGlvbjogc3RyaW5nIH0+ID0gW1xuICB7XG4gICAgdGVybTogJ09yYml0YWwgUmVzaWR1YWwnLFxuICAgIGRlZmluaXRpb246ICdUaGUgdGlueSBkaWZmZXJlbmNlICh3b2JibGUpIGJldHdlZW4gd2hlcmUgZ3Jhdml0eSBlcXVhdGlvbnMgc2F5IGEgcGxhbmV0IHNob3VsZCBiZSBhbmQgd2hlcmUgYXN0cm9ub21lcnMgYWN0dWFsbHkgb2JzZXJ2ZSBpdC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0dyYXZpdGF0aW9uYWwgUGVydHVyYmF0aW9uJyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIGdlbnRsZSBncmF2aXRhdGlvbmFsIHB1bGwgdGhhdCBvbmUgcGxhbmV0IGV4ZXJ0cyBvbiBhbm90aGVyLCBjYXVzaW5nIHNtYWxsIHNoaWZ0cyBpbiBzcGVlZCBhbmQgb3JiaXRhbCBzaGFwZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RyaWFuZ3VsYXRpb24gJiBBc3Ryb2xhYmUnLFxuICAgIGRlZmluaXRpb246ICdVc2luZyBhbmdsZXMgZnJvbSBtdWx0aXBsZSBvYnNlcnZhdGlvbnNcdTIwMTRtZWFzdXJlZCB3aXRoIGEgZ3JhZHVhdGVkIGJyYXNzIGRlZ3JlZSByaW5nXHUyMDE0dG8gY2FsY3VsYXRlIHRoZSBleGFjdCBwb3NpdGlvbiBvZiBhbiB1bnNlZW4gdGFyZ2V0LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRWFydGggTWFzcyAoTVx1MjI5NSknLFxuICAgIGRlZmluaXRpb246ICdBIHVuaXQgY29tcGFyaW5nIGEgcGxhbmV0XHUyMDE5cyBtYXNzIHRvIEVhcnRoLiBOZXB0dW5lIGlzIGFib3V0IDE3IHRpbWVzIGFzIG1hc3NpdmUgYXMgRWFydGggKDE3IE1cdTIyOTUpIScsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3VwZXJzb25pYyBNZXRoYW5lIFdpbmRzJyxcbiAgICBkZWZpbml0aW9uOiAnSGlnaC1zcGVlZCBhdG1vc3BoZXJpYyBqZXQgc3RyZWFtcyBvbiBOZXB0dW5lIHJlYWNoaW5nIDIsMTAwIGttL2hcdTIwMTRmYXN0ZXIgdGhhbiB0aGUgc3BlZWQgb2Ygc291bmRcdTIwMTR3aGlwcGluZyBicmlnaHQgbWV0aGFuZS1pY2UgY2xvdWRzIGFjcm9zcyB0aGUgZ2xvYmUuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdHcmVhdCBEYXJrIFNwb3QnLFxuICAgIGRlZmluaXRpb246ICdBIG1hc3NpdmUsIEVhcnRoLXNpemVkIGRhcmsgYmx1ZSBzdG9ybSB2b3J0ZXggb24gTmVwdHVuZSB0aGF0IGZvcm1zIGFuZCBkaXNhcHBlYXJzIG92ZXIgYSBmZXcgeWVhcnMuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVF9DQVJEUywgR0xPU1NBUllfSVRFTVMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydEV4cGVkaXRpb246ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25Mb25naXR1ZGVDaGFuZ2U6IChkZWc6IG51bWJlcikgPT4gdm9pZDtcbiAgb25NYXNzQ2hhbmdlOiAobWFzczogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxvY2tQcmVkaWN0aW9uOiAoKSA9PiB2b2lkO1xuICBvblBhblRlbGVzY29wZTogKGRsb246IG51bWJlciwgZGxhdDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNhcHR1cmVQbGFuZXQ6ICgpID0+IHZvaWQ7XG4gIG9uRW50ZXJQaGFzZTM6ICgpID0+IHZvaWQ7XG4gIG9uUHJvYmVTY2FuOiAoKSA9PiB2b2lkO1xuICBvblBsYXlBZ2FpbjogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbERvbmU6ICgpID0+IHZvaWQ7XG4gIG9uQ29uY2VwdERpc21pc3NlZDogKCkgPT4gdm9pZDtcbiAgb25VaUNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5mdW5jdGlvbiBlbDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFub2RlKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgVUkgZWxlbWVudCAjJHtpZH1gKTtcbiAgcmV0dXJuIG5vZGUgYXMgVDtcbn1cblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgcmVhZG9ubHkgY2I6IFVJQ2FsbGJhY2tzO1xuICBwcml2YXRlIHR1dG9yaWFsSW5kZXggPSAwO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENhY2hlZCBET00gcmVmc1xuICBwcml2YXRlIHJlYWRvbmx5IHRpdGxlT3ZlcmxheSA9IGVsPEhUTUxEaXZFbGVtZW50PigndGl0bGUtb3ZlcmxheScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFRvcCA9IGVsPEhUTUxEaXZFbGVtZW50PignaHVkLXRvcCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZEJvdHRvbSA9IGVsPEhUTUxEaXZFbGVtZW50PignaHVkLWJvdHRvbScpO1xuICBwcml2YXRlIHJlYWRvbmx5IHBoYXNlS2lja2VyID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdodWQtcGhhc2Uta2lja2VyJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGhhc2VUaXRsZSA9IGVsPEhUTUxEaXZFbGVtZW50PignaHVkLXBoYXNlLXRpdGxlJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGhhc2VPYmplY3RpdmUgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2h1ZC1waGFzZS1vYmplY3RpdmUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRTY29yZSA9IGVsPEhUTUxFbGVtZW50PignaHVkLXNjb3JlJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuTXV0ZSA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSB0b2FzdEJhbm5lciA9IGVsPEhUTUxEaXZFbGVtZW50PigndG9hc3QtYmFubmVyJyk7XG5cbiAgLy8gRG9ja3NcbiAgcHJpdmF0ZSByZWFkb25seSBkb2NrUGhhc2UxID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdkb2NrLXBoYXNlMScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGRvY2tQaGFzZTIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2RvY2stcGhhc2UyJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZG9ja1BoYXNlMyA9IGVsPEhUTUxEaXZFbGVtZW50PignZG9jay1waGFzZTMnKTtcblxuICAvLyBQaGFzZSAxIGNvbnRyb2xzXG4gIHByaXZhdGUgcmVhZG9ubHkgc2xpZGVyTG9uID0gZWw8SFRNTElucHV0RWxlbWVudD4oJ3NsaWRlci1sb25naXR1ZGUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxMb24gPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtbG9uZ2l0dWRlJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2xpZGVyTWFzcyA9IGVsPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItbWFzcycpO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbE1hc3MgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtbWFzcycpO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbEZpdCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1maXQnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBmaXRCYXJGaWxsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdmaXQtYmFyLWZpbGwnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBjaGtXaWdnbGVzID0gZWw8SFRNTFNwYW5FbGVtZW50PignY2hrLXdpZ2dsZXMnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBjaGtBbGlnbiA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2Noay1hbGlnbicpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNoa0xvY2sgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdjaGstbG9jaycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkxvY2sgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1sb2NrLXByZWRpY3Rpb24nKTtcblxuICAvLyBQaGFzZSAyIGNvbnRyb2xzXG4gIHByaXZhdGUgcmVhZG9ubHkgdGVsUHJlZGljdGVkID0gZWw8SFRNTFNwYW5FbGVtZW50PigndGVsLXByZWRpY3RlZCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IHRlbEFpbSA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3RlbC1haW0nKTtcbiAgcHJpdmF0ZSByZWFkb25seSB0ZWxTaWduYWwgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd0ZWwtc2lnbmFsJyk7XG5cbiAgLy8gUGhhc2UgMyBjb250cm9sc1xuICBwcml2YXRlIHJlYWRvbmx5IGF0bW9CYW5kID0gZWw8SFRNTFNwYW5FbGVtZW50PignYXRtby1iYW5kJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYXRtb1NwZWVkID0gZWw8SFRNTFNwYW5FbGVtZW50PignYXRtby1zcGVlZCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGF0bW9CYW5kc0NvdW50ID0gZWw8SFRNTFNwYW5FbGVtZW50PignYXRtby1iYW5kcy1jb3VudCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGF0bW9TcG90c0NvdW50ID0gZWw8SFRNTFNwYW5FbGVtZW50PignYXRtby1zcG90cy1jb3VudCcpO1xuXG4gIC8vIE1vZGFsc1xuICBwcml2YXRlIHJlYWRvbmx5IHR1dG9yaWFsTW9kYWwgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3R1dG9yaWFsLW1vZGFsJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0QmFkZ2UgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3R1dC1iYWRnZScpO1xuICBwcml2YXRlIHJlYWRvbmx5IHR1dFRpdGxlID0gZWw8SFRNTEhlYWRpbmdFbGVtZW50PigndHV0LXRpdGxlJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0Qm9keSA9IGVsPEhUTUxQYXJhZ3JhcGhFbGVtZW50PigndHV0LWJvZHknKTtcbiAgcHJpdmF0ZSByZWFkb25seSB0dXRWb2NhYiA9IGVsPEhUTUxEaXZFbGVtZW50PigndHV0LXZvY2FiJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdHV0RG90cyA9IGVsPEhUTUxEaXZFbGVtZW50PigndHV0LWRvdHMnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5UdXROZXh0ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdHV0LW5leHQnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRNb2RhbCA9IGVsPEhUTUxEaXZFbGVtZW50PignY29uY2VwdC1tb2RhbCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRCYWRnZSA9IGVsPEhUTUxEaXZFbGVtZW50PignY29uY2VwdC1iYWRnZScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbmNlcHRUaXRsZSA9IGVsPEhUTUxIZWFkaW5nRWxlbWVudD4oJ2NvbmNlcHQtdGl0bGUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBjb25jZXB0Qm9keSA9IGVsPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignY29uY2VwdC1ib2R5Jyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uY2VwdFZvY2FiID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdjb25jZXB0LXZvY2FiJyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBkaXNjb3ZlcnlNb2RhbCA9IGVsPEhUTUxEaXZFbGVtZW50PignZGlzY292ZXJ5LW1vZGFsJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGlzY1ByZWRMb24gPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2Rpc2MtcHJlZC1sb24nKTtcbiAgcHJpdmF0ZSByZWFkb25seSBkaXNjVHJ1ZUxvbiA9IGVsPEhUTUxEaXZFbGVtZW50PignZGlzYy10cnVlLWxvbicpO1xuICBwcml2YXRlIHJlYWRvbmx5IGRpc2NFcnJvciA9IGVsPEhUTUxEaXZFbGVtZW50PignZGlzYy1lcnJvcicpO1xuICBwcml2YXRlIHJlYWRvbmx5IGRpc2NNYXNzID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdkaXNjLW1hc3MnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHZpY3RvcnlNb2RhbCA9IGVsPEhUTUxEaXZFbGVtZW50PigndmljdG9yeS1tb2RhbCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IHZpY1Njb3JlID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd2aWMtc2NvcmUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSB2aWNCZXN0ID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd2aWMtYmVzdCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IHZpY0JhbmRzID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd2aWMtYmFuZHMnKTtcbiAgcHJpdmF0ZSByZWFkb25seSB2aWNTcG90cyA9IGVsPEhUTUxEaXZFbGVtZW50PigndmljLXNwb3RzJyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBnbG9zc2FyeU1vZGFsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdnbG9zc2FyeS1tb2RhbCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGdsb3NzYXJ5TGlzdCA9IGVsPEhUTUxEaXZFbGVtZW50PignZ2xvc3NhcnktbGlzdCcpO1xuXG4gIGNvbnN0cnVjdG9yKGNiOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgICB0aGlzLmJ1aWxkR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSBHTE9TU0FSWV9JVEVNUy5tYXAoXG4gICAgICAoaXRlbSkgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbVwiPlxuICAgICAgICAgIDxoMz4ke2l0ZW0udGVybX08L2gzPlxuICAgICAgICAgIDxwPiR7aXRlbS5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgLFxuICAgICkuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RhcnQtZ2FtZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0RXhwZWRpdGlvbigpO1xuICAgIH0pO1xuXG4gICAgZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVzZXQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uUmVzZXQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZUljb24obXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZ2xvc3NhcnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLnNldEh1ZFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZ2xvc3NhcnktY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNldEh1ZFZpc2libGUodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBQaGFzZSAxIGlucHV0c1xuICAgIHRoaXMuc2xpZGVyTG9uLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkxvbmdpdHVkZUNoYW5nZShOdW1iZXIodGhpcy5zbGlkZXJMb24udmFsdWUpKTtcbiAgICB9KTtcbiAgICBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1sb24tbWludXMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSAoTnVtYmVyKHRoaXMuc2xpZGVyTG9uLnZhbHVlKSAtIDMgKyAzNjApICUgMzYwO1xuICAgICAgdGhpcy5jYi5vbkxvbmdpdHVkZUNoYW5nZShuZXh0KTtcbiAgICB9KTtcbiAgICBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1sb24tcGx1cycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dCA9IChOdW1iZXIodGhpcy5zbGlkZXJMb24udmFsdWUpICsgMykgJSAzNjA7XG4gICAgICB0aGlzLmNiLm9uTG9uZ2l0dWRlQ2hhbmdlKG5leHQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJNYXNzLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbk1hc3NDaGFuZ2UoTnVtYmVyKHRoaXMuc2xpZGVyTWFzcy52YWx1ZSkpO1xuICAgIH0pO1xuICAgIGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW1hc3MtbWludXMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25NYXNzQ2hhbmdlKE1hdGgubWF4KDUsIE51bWJlcih0aGlzLnNsaWRlck1hc3MudmFsdWUpIC0gMSkpO1xuICAgIH0pO1xuICAgIGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW1hc3MtcGx1cycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbk1hc3NDaGFuZ2UoTWF0aC5taW4oMzAsIE51bWJlcih0aGlzLnNsaWRlck1hc3MudmFsdWUpICsgMSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Mb2NrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkxvY2tQcmVkaWN0aW9uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBQaGFzZSAyIGNvbnRyb2xzXG4gICAgZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcGFuLWxlZnQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25QYW5UZWxlc2NvcGUoLTIuNSwgMCkpO1xuICAgIGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXBhbi1yaWdodCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblBhblRlbGVzY29wZSgyLjUsIDApKTtcbiAgICBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wYW4tdXAnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25QYW5UZWxlc2NvcGUoMCwgLTAuMTQpKTtcbiAgICBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wYW4tZG93bicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblBhblRlbGVzY29wZSgwLCAwLjE0KSk7XG4gICAgZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY2FwdHVyZS1wbGFuZXQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25DYXB0dXJlUGxhbmV0KCkpO1xuXG4gICAgLy8gRGlzY292ZXJ5IG1vZGFsIC0+IFBoYXNlIDNcbiAgICBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1lbnRlci1waGFzZTMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZGlzY292ZXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNiLm9uRW50ZXJQaGFzZTMoKTtcbiAgICB9KTtcblxuICAgIC8vIFBoYXNlIDMgc2NhblxuICAgIGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXByb2JlLXNjYW4nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Qcm9iZVNjYW4oKSk7XG5cbiAgICAvLyBWaWN0b3J5IC0+IFBsYXkgYWdhaW5cbiAgICBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wbGF5LWFnYWluJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25QbGF5QWdhaW4oKTtcbiAgICB9KTtcblxuICAgIC8vIFR1dG9yaWFsIHdpemFyZFxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsSW5kZXgrKztcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5jYi5vblR1dG9yaWFsRG9uZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdHV0LXNraXAnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLnR1dG9yaWFsTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNiLm9uVHV0b3JpYWxEb25lKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDb25jZXB0IG1vZGFsXG4gICAgZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY29uY2VwdC1vaycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYi5vbkNvbmNlcHREaXNtaXNzZWQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHNldE11dGVJY29uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHUyNjZBIE9GRicgOiAnXHUyNjZBIE9OJztcbiAgfVxuXG4gIHByaXZhdGUgc2V0SHVkVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpc2libGUpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF2aXNpYmxlKTtcbiAgfVxuXG4gIGlzRnVsbHNjcmVlbk1vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmRpc2NvdmVyeU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJylcbiAgICApO1xuICB9XG5cbiAgc2hvd1RpdGxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdmlzaWJsZSk7XG4gICAgdGhpcy5zZXRIdWRWaXNpYmxlKCF2aXNpYmxlKTtcbiAgfVxuXG4gIHNob3dUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAwO1xuICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxJbmRleF07XG4gICAgdGhpcy50dXRCYWRnZS50ZXh0Q29udGVudCA9IHN0ZXAuYmFkZ2U7XG4gICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMudHV0Vm9jYWIuaW5uZXJIVE1MID0gc3RlcC52b2NhYjtcbiAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy50dXRvcmlhbEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0dvdCBpdCEnIDogJ05leHQgXHUyMTkyJztcbiAgICB0aGlzLnR1dERvdHMuaW5uZXJIVE1MID0gVFVUT1JJQUxfU1RFUFMubWFwKFxuICAgICAgKF8sIGkpID0+IGA8c3BhbiBjbGFzcz1cInN0ZXAtZG90ICR7aSA9PT0gdGhpcy50dXRvcmlhbEluZGV4ID8gJ2FjdGl2ZScgOiAnJ31cIj48L3NwYW4+YCxcbiAgICApLmpvaW4oJycpO1xuICB9XG5cbiAgc2hvd0NvbmNlcHQoY29uY2VwdElkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9DQVJEU1tjb25jZXB0SWRdO1xuICAgIHRoaXMuY29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gY2FyZC5iYWRnZTtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGNhcmQudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRWb2NhYi5pbm5lckhUTUwgPSBjYXJkLnZvY2FiO1xuICAgIHRoaXMuc2V0SHVkVmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93RGlzY292ZXJ5UmV2ZWFsKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmRpc2NQcmVkTG9uLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5wcmVkaWN0ZWRMb25naXR1ZGVEZWcpfVx1MDBCMGA7XG4gICAgdGhpcy5kaXNjVHJ1ZUxvbi50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUudHJ1ZUxvbmdpdHVkZURlZyl9XHUwMEIwYDtcbiAgICB0aGlzLmRpc2NFcnJvci50ZXh0Q29udGVudCA9XG4gICAgICBzdGF0ZS5hbmd1bGFyRXJyb3JEZWcgPD0gMS41XG4gICAgICAgID8gYCR7c3RhdGUuYW5ndWxhckVycm9yRGVnLnRvRml4ZWQoMSl9XHUwMEIwIG9mZiBcdTIwMTQgQnVsbHNleWUhYFxuICAgICAgICA6IGAke3N0YXRlLmFuZ3VsYXJFcnJvckRlZy50b0ZpeGVkKDEpfVx1MDBCMCBvZmYgXHUyMDE0IEZvdW5kIWA7XG4gICAgdGhpcy5kaXNjTWFzcy50ZXh0Q29udGVudCA9IGAke3N0YXRlLnByZWRpY3RlZE1hc3NFYXJ0aH0gTVx1MjI5NSAoVHJ1ZTogJHtzdGF0ZS50cnVlTWFzc0VhcnRofSBNXHUyMjk1KWA7XG4gICAgdGhpcy5zZXRIdWRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmRpc2NvdmVyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgc2hvd1ZpY3Rvcnkoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMudmljU2NvcmUudGV4dENvbnRlbnQgPSBzdGF0ZS5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMudmljQmVzdC50ZXh0Q29udGVudCA9IHN0YXRlLmJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMudmljQmFuZHMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5iYW5kc01lYXN1cmVkfSAvIDNgO1xuICAgIHRoaXMudmljU3BvdHMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zcG90c1NjYW5uZWR9IC8gMmA7XG4gICAgdGhpcy5zZXRIdWRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVBbGxNb2RhbHMoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZGlzY292ZXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgZHVyYXRpb25NcyA9IDI2MDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBzeW5jU3RhdGUoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSwgc2lnbmFsTGFiZWw/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcblxuICAgIGNvbnN0IHNob3dIdWQgPSBzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScgJiYgIXRoaXMuaXNGdWxsc2NyZWVuTW9kYWxPcGVuKCk7XG4gICAgdGhpcy5zZXRIdWRWaXNpYmxlKHNob3dIdWQpO1xuXG4gICAgdGhpcy5kb2NrUGhhc2UxLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnBoYXNlICE9PSAxKTtcbiAgICB0aGlzLmRvY2tQaGFzZTIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUucGhhc2UgIT09IDIpO1xuICAgIHRoaXMuZG9ja1BoYXNlMy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5waGFzZSAhPT0gMyk7XG5cbiAgICBpZiAoc3RhdGUucGhhc2UgPT09IDEpIHtcbiAgICAgIHRoaXMucGhhc2VLaWNrZXIudGV4dENvbnRlbnQgPSAnUEhBU0UgMSBPRiAzIFx1MjAyMiBBU1RST01FVFJZIFBMT1RURVInO1xuICAgICAgdGhpcy5waGFzZVRpdGxlLnRleHRDb250ZW50ID0gJ09yYml0YWwgUmVzaWR1YWwgQW5hbHlzaXMnO1xuICAgICAgaWYgKHN0YXRlLmluc3BlY3RlZENvdW50IDwgMykge1xuICAgICAgICB0aGlzLnBoYXNlT2JqZWN0aXZlLnRleHRDb250ZW50ID0gYFRhcC9jbGljayAkezMgLSBzdGF0ZS5pbnNwZWN0ZWRDb3VudH0gbW9yZSBnbG93aW5nIGN5YW4gd2lnZ2xlKHMpIG9uIFVyYW51c1x1MjAxOXMgb3JiaXQuYDtcbiAgICAgIH0gZWxzZSBpZiAoc3RhdGUuZml0UGVyY2VudCA8IDg1KSB7XG4gICAgICAgIHRoaXMucGhhc2VPYmplY3RpdmUudGV4dENvbnRlbnQgPSAnRHJhZyB0aGUgYnJhc3MgYXN0cm9sYWJlIHJpbmcgJiBhZGp1c3QgTWFzcyB1bnRpbCBHcmF2aXR5IEZpdCBleGNlZWRzIDg1JS4nO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5waGFzZU9iamVjdGl2ZS50ZXh0Q29udGVudCA9ICdTdHJvbmcgbWF0Y2ghIENsaWNrIFwiTG9jayBQcmVkaWN0aW9uXCIgdG8gYWltIHRoZSBvYnNlcnZhdG9yeSB0ZWxlc2NvcGUuJztcbiAgICAgIH1cblxuICAgICAgY29uc3QgbG9uSW50ID0gTWF0aC5yb3VuZCgoKHN0YXRlLnByZWRpY3RlZExvbmdpdHVkZURlZyAlIDM2MCkgKyAzNjApICUgMzYwKTtcbiAgICAgIHRoaXMuc2xpZGVyTG9uLnZhbHVlID0gU3RyaW5nKGxvbkludCk7XG4gICAgICB0aGlzLnZhbExvbi50ZXh0Q29udGVudCA9IGAke2xvbkludH1cdTAwQjBgO1xuICAgICAgdGhpcy5zbGlkZXJNYXNzLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUucHJlZGljdGVkTWFzc0VhcnRoKSk7XG4gICAgICB0aGlzLnZhbE1hc3MudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRlLnByZWRpY3RlZE1hc3NFYXJ0aCl9IE1cdTIyOTVgO1xuICAgICAgdGhpcy52YWxGaXQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRlLmZpdFBlcmNlbnQpfSVgO1xuICAgICAgdGhpcy5maXRCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoNCwgTWF0aC5taW4oMTAwLCBzdGF0ZS5maXRQZXJjZW50KSl9JWA7XG5cbiAgICAgIGNvbnN0IHdpZ2dsZXNEb25lID0gc3RhdGUuaW5zcGVjdGVkQ291bnQgPj0gMztcbiAgICAgIGNvbnN0IGFsaWduRG9uZSA9IHN0YXRlLmZpdFBlcmNlbnQgPj0gODU7XG4gICAgICB0aGlzLmNoa1dpZ2dsZXMudGV4dENvbnRlbnQgPSBgJHt3aWdnbGVzRG9uZSA/ICdcdTI3MTMnIDogJ1x1MjVDQid9IEluc3BlY3QgMyBPcmJpdGFsIFdpZ2dsZXMgKCR7TWF0aC5taW4oc3RhdGUuaW5zcGVjdGVkQ291bnQsIDMpfS8zKWA7XG4gICAgICB0aGlzLmNoa1dpZ2dsZXMuY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIHdpZ2dsZXNEb25lKTtcbiAgICAgIHRoaXMuY2hrQWxpZ24udGV4dENvbnRlbnQgPSBgJHthbGlnbkRvbmUgPyAnXHUyNzEzJyA6ICdcdTI1Q0InfSBBbGlnbiBBc3Ryb2xhYmUgJiBNYXNzICgke01hdGgucm91bmQoc3RhdGUuZml0UGVyY2VudCl9JSlgO1xuICAgICAgdGhpcy5jaGtBbGlnbi5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgYWxpZ25Eb25lKTtcbiAgICAgIHRoaXMuY2hrTG9jay5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUucGhhc2UgPT09IDIpIHtcbiAgICAgIHRoaXMucGhhc2VLaWNrZXIudGV4dENvbnRlbnQgPSAnUEhBU0UgMiBPRiAzIFx1MjAyMiBPQlNFUlZBVE9SWSBURUxFU0NPUEUnO1xuICAgICAgdGhpcy5waGFzZVRpdGxlLnRleHRDb250ZW50ID0gJ0ZpcnN0LU5pZ2h0IFNreSBTZWFyY2gnO1xuICAgICAgdGhpcy5waGFzZU9iamVjdGl2ZS50ZXh0Q29udGVudCA9ICdEcmFnIHRoZSBza3kgb3IgdXNlIGFycm93cyB0byBjZW50ZXIgdGhlIHN0ZWFkeSBjb2JhbHQtYmx1ZSBwbGFuZXQsIHRoZW4gY2xpY2sgQ2FwdHVyZS4nO1xuXG4gICAgICB0aGlzLnRlbFByZWRpY3RlZC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUucHJlZGljdGVkTG9uZ2l0dWRlRGVnKX1cdTAwQjBgO1xuICAgICAgdGhpcy50ZWxBaW0udGV4dENvbnRlbnQgPSBgJHsoKChzdGF0ZS50ZWxlc2NvcGVMb25EZWcgJSAzNjApICsgMzYwKSAlIDM2MCkudG9GaXhlZCgxKX1cdTAwQjBgO1xuICAgICAgaWYgKHNpZ25hbExhYmVsKSB7XG4gICAgICAgIHRoaXMudGVsU2lnbmFsLnRleHRDb250ZW50ID0gc2lnbmFsTGFiZWw7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGhhc2VLaWNrZXIudGV4dENvbnRlbnQgPSAnUEhBU0UgMyBPRiAzIFx1MjAyMiBBVE1PU1BIRVJJQyBSQURBUic7XG4gICAgICB0aGlzLnBoYXNlVGl0bGUudGV4dENvbnRlbnQgPSAnTmVwdHVuZSBXaW5kICYgU3Rvcm0gRXhwbG9yZXInO1xuICAgICAgdGhpcy5waGFzZU9iamVjdGl2ZS50ZXh0Q29udGVudCA9ICdNb3ZlIHRoZSBicmFzcyBwcm9iZSBhY3Jvc3MgMyB3aW5kIGJhbmRzICYgMiBHcmVhdCBEYXJrIFNwb3RzLCB0aGVuIGNsaWNrIFNjYW4gUmVhZGluZy4nO1xuXG4gICAgICB0aGlzLmF0bW9CYW5kLnRleHRDb250ZW50ID0gc3RhdGUuY3VycmVudEJhbmROYW1lO1xuICAgICAgdGhpcy5hdG1vU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5jdXJyZW50V2luZEttaC50b0xvY2FsZVN0cmluZygpfSBrbS9oYDtcbiAgICAgIHRoaXMuYXRtb0JhbmRzQ291bnQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5iYW5kc01lYXN1cmVkfSAvIDNgO1xuICAgICAgdGhpcy5hdG1vU3BvdHNDb3VudC50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNwb3RzU2Nhbm5lZH0gLyAyYDtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxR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TSxhQUFhLFNBQVM7QUFDNUIsYUFBRyxVQUFVLE1BQU0sUUFBUTtBQUMzQixhQUFHLFVBQVUsSUFBSTtBQUVqQjtBQUFBLFlBQ0UsT0FBTztBQUFBLGNBQ0wsb0JBQW9CLE1BQU0sU0FBUztBQUFBLFlBQ3JDO0FBQUEsWUFDQSxFQUFFLFlBQVksS0FBTTtBQUFBLFVBQ3RCO0FBRUEsaUJBQU8sT0FBTztBQUFBLFlBQ1osSUFBSSxRQUFRO0FBQ1YscUJBQU8sTUFBTTtBQUFBLFlBQ2Y7QUFBQSxZQUNBLElBQUksU0FBaUI7QUFDbkIsb0JBQU0sUUFBUSxPQUFPO0FBQUEsWUFDdkI7QUFBQSxZQUNBLFFBQVE7QUFDTixvQkFBTSxVQUFVLElBQUk7QUFBQSxZQUN0QjtBQUFBLFlBQ0EsU0FBUztBQUNQLG9CQUFNLFVBQVUsS0FBSztBQUFBLFlBQ3ZCO0FBQUEsWUFDQSxrQkFBa0I7QUFDaEIsb0JBQU0sa0JBQWtCO0FBQ3hCLGlCQUFHLFVBQVUsS0FBSztBQUNsQixvQkFBTSxnQkFBZ0I7QUFDdEIsb0JBQU0sU0FBUyxvQkFBb0I7QUFDbkMsb0JBQU0sVUFBVSxLQUFLO0FBQUEsWUFDdkI7QUFBQSxZQUNBLGtCQUFrQjtBQUNoQixpQkFBRyxjQUFjO0FBQ2pCLG9CQUFNLFVBQVUsS0FBSztBQUNyQixvQkFBTSxrQkFBa0IsTUFBTSxNQUFNLFNBQVMsU0FBUztBQUFBLFlBQ3hEO0FBQUEsWUFDQSxTQUFTLE9BQWtCO0FBQ3pCLGlCQUFHLGNBQWM7QUFDakIsaUJBQUcsVUFBVSxLQUFLO0FBQ2xCLG9CQUFNLFNBQVMsU0FBUztBQUN4QixvQkFBTSxVQUFVLEtBQUs7QUFDckIsb0JBQU0sU0FBUyxLQUFLO0FBQUEsWUFDdEI7QUFBQSxVQUNGO0FBQUEsUUFDRixPQUFPO0FBQ0wsZ0NBQXNCLFlBQVk7QUFBQSxRQUNwQztBQUFBLE1BQ0Y7QUFDQSxtQkFBYTtBQUFBLElBQ2YsQ0FBQztBQUdELFdBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLFVBQUksTUFBTSxVQUFVLFdBQVcsWUFBWSxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVEsTUFBTTtBQUM5RSxVQUFFLGVBQWU7QUFDakIsY0FBTSxrQkFBa0I7QUFDeEIsY0FBTSxhQUFhO0FBQ25CLFdBQUcsVUFBVSxLQUFLO0FBQ2xCLGNBQU0sZ0JBQWdCO0FBQ3RCLFlBQUksQ0FBQyxNQUFNLFNBQVMsbUJBQW1CO0FBQ3JDLGFBQUcsYUFBYTtBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
