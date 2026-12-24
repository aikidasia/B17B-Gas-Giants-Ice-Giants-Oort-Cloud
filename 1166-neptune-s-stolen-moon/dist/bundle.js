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

  // ../tmp/pf-build-phaser-shim-07iV25/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-07iV25/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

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
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "triton_sim_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        ambient_space: "assets/audio/ambient_space.mp3",
        scan_chime: "assets/audio/sfx_scan_chime.wav",
        scan_complete: "assets/audio/sfx_scan_complete.wav",
        ion_boost: "assets/audio/sfx_ion_boost.wav",
        geyser_blast: "assets/audio/sfx_geyser_blast.wav",
        launch: "assets/audio/sfx_launch.wav",
        capture_success: "assets/audio/sfx_capture_success.wav",
        ui_click: "assets/audio/sfx_ui_click.wav",
        roche_shatter: "assets/audio/sfx_roche_shatter.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("ambient_space", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var gameAudio = new GameAudio();

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("space_cobalt", "assets/backgrounds/space_cobalt.png");
      this.load.image("cantaloupe_terrain", "assets/backgrounds/cantaloupe_terrain.png");
      this.load.image("neptune", "assets/sprites/neptune.png");
      this.load.image("triton", "assets/sprites/triton.png");
      this.load.image("twin_dwarf", "assets/sprites/twin_dwarf.png");
      this.load.image("orig_moon", "assets/sprites/orig_moon.png");
      this.load.image("probe", "assets/sprites/probe.png");
      this.load.image("probe_sails", "assets/sprites/probe_sails.png");
      this.load.image("geyser_vent", "assets/sprites/geyser_vent.png");
      void gameAudio.preload();
    }
    create() {
      const tileKeys = ["space_cobalt", "cantaloupe_terrain"];
      for (const key of tileKeys) {
        const tex = this.textures.get(key);
        const glTex = tex?.source?.[0]?.glTexture;
        if (glTex) {
          glTex.wrapS = import_phaser.default.Textures.WrapMode.REPEAT;
          glTex.wrapT = import_phaser.default.Textures.WrapMode.REPEAT;
        }
      }
      this.scene.start("CaptureScene");
    }
  };

  // src/scenes/CaptureScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/store.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    dataPoints: 40,
    // Small starter grant so players see Lab economy immediately
    score: 0,
    highScore: 0,
    captureCompleted: false,
    streaksScannedTotal: 0,
    rocheReached: false,
    unlockedChapters: [],
    seenConcepts: [],
    tutorialCompleted: false,
    upgrades: {
      sensorLevel: 0,
      solarLevel: 0
    }
  };
  var GameStore = class extends eventemitter3_default {
    screen = "title";
    phase = "capture";
    save = structuredClone(DEFAULT_SAVE);
    modalOpen = false;
    // Live telemetry for HUD + window.game.state
    hull = 100;
    energy = 100;
    streaksScanned = 0;
    streaksTarget = 5;
    playerPos = { x: 0, y: 0, vx: 0, vy: 0 };
    unsubscribeAutoSave = null;
    async hydrate() {
      const raw = await loadState("triton_save_v1", DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        const upgrades = raw.upgrades && typeof raw.upgrades === "object" ? raw.upgrades : DEFAULT_SAVE.upgrades;
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          dataPoints: Number.isFinite(raw.dataPoints) ? Math.max(0, Number(raw.dataPoints)) : DEFAULT_SAVE.dataPoints,
          score: Number.isFinite(raw.score) ? Math.max(0, Number(raw.score)) : DEFAULT_SAVE.score,
          highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : DEFAULT_SAVE.highScore,
          streaksScannedTotal: Number.isFinite(raw.streaksScannedTotal) ? Math.max(0, Number(raw.streaksScannedTotal)) : 0,
          unlockedChapters: Array.isArray(raw.unlockedChapters) ? raw.unlockedChapters.filter(Number.isFinite) : [],
          seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === "string") : [],
          upgrades: {
            sensorLevel: Number.isFinite(upgrades.sensorLevel) ? Math.min(2, Math.max(0, Number(upgrades.sensorLevel))) : 0,
            solarLevel: Number.isFinite(upgrades.solarLevel) ? Math.min(2, Math.max(0, Number(upgrades.solarLevel))) : 0
          }
        };
      }
      if (!this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave = registerAutoSave(() => this.save, {
          intervalMs: 12e3,
          key: "triton_save_v1"
        });
      }
      this.emit("stateChanged");
    }
    persist() {
      this.save.highScore = Math.max(this.save.highScore, this.save.score);
      void saveState("triton_save_v1", this.save);
    }
    addReward(data, score) {
      this.save.dataPoints += data;
      this.save.score += score;
      this.save.highScore = Math.max(this.save.highScore, this.save.score);
      this.persist();
      this.emit("stateChanged");
    }
    unlockChapter(chapterId) {
      if (this.save.unlockedChapters.includes(chapterId)) {
        return false;
      }
      this.save.unlockedChapters.push(chapterId);
      this.save.unlockedChapters.sort((a, b) => a - b);
      this.persist();
      this.emit("stateChanged");
      this.emit("chapterUnlocked", chapterId);
      return true;
    }
    triggerConceptOnce(conceptId) {
      if (this.save.seenConcepts.includes(conceptId)) return;
      this.save.seenConcepts.push(conceptId);
      this.persist();
      this.emit("conceptTriggered", conceptId);
    }
    purchaseUpgrade(item) {
      const current = this.save.upgrades[item.key];
      if (current >= item.level || this.save.dataPoints < item.cost) {
        return false;
      }
      this.save.dataPoints -= item.cost;
      this.save.upgrades[item.key] = item.level;
      this.save.score += 75;
      this.persist();
      this.emit("stateChanged");
      this.emit("toast", `Equipped ${item.name}!`);
      return true;
    }
    setPhase(phase) {
      this.phase = phase;
      this.emit("phaseChanged", phase);
      this.emit("stateChanged");
    }
    setScreen(screen) {
      this.screen = screen;
      this.emit("stateChanged");
    }
  };
  var gameStore = new GameStore();

  // src/scenes/CaptureScene.ts
  var CaptureScene = class extends import_phaser2.default.Scene {
    bgTile;
    orbitGfx;
    trailGfx;
    neptune;
    triton;
    twin;
    labelNeptune;
    labelTriton;
    labelTwin;
    labelHint;
    origMoons = [];
    // Layout coordinates (virtual world centered at 0,0, mapped to screen center)
    centerX = 640;
    centerY = 360;
    worldScale = 1;
    // Physics constants (virtual world units)
    GM = 98e5;
    neptuneRadius = 56;
    spawnX = -320;
    spawnY = -145;
    // Player controls
    angleDeg = -32;
    launchSpeed = 248;
    showHint = false;
    // Simulation state
    simMode = "aiming";
    pairPos = { x: -320, y: -145 };
    pairVel = { x: 0, y: 0 };
    pairSpin = 0;
    tritonPos = { x: -320, y: -145 };
    tritonVel = { x: 0, y: 0 };
    twinPos = { x: -320, y: -145 };
    twinVel = { x: 0, y: 0 };
    tritonTrail = [];
    twinTrail = [];
    elapsedSinceSplit = 0;
    orbitSweepRad = 0;
    lastTritonAngle = 0;
    draggingAim = false;
    resizeHandler;
    constructor() {
      super({ key: "CaptureScene" });
    }
    init() {
      this.simMode = "aiming";
      this.origMoons = [];
      this.tritonTrail = [];
      this.twinTrail = [];
      this.elapsedSinceSplit = 0;
      this.orbitSweepRad = 0;
      this.draggingAim = false;
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "space_cobalt").setOrigin(0, 0).setDepth(0);
      this.orbitGfx = this.add.graphics().setDepth(2);
      this.trailGfx = this.add.graphics().setDepth(3);
      this.neptune = this.add.image(0, 0, "neptune").setDepth(5);
      this.triton = this.add.image(0, 0, "triton").setDepth(7);
      this.twin = this.add.image(0, 0, "twin_dwarf").setDepth(6);
      const moonSpecs = [
        { radius: 112, angle: 0.4, speed: 0.92, scale: 0.085 },
        { radius: 152, angle: 2.1, speed: 0.68, scale: 0.095 },
        { radius: 196, angle: 3.9, speed: 0.52, scale: 0.08 },
        { radius: 244, angle: 5.4, speed: 0.41, scale: 0.1 }
      ];
      for (const spec of moonSpecs) {
        const sprite = this.add.image(0, 0, "orig_moon").setDepth(5).setScale(spec.scale);
        this.origMoons.push({
          sprite,
          radius: spec.radius,
          angle: spec.angle,
          speed: spec.speed,
          scattered: false,
          vx: 0,
          vy: 0,
          x: Math.cos(spec.angle) * spec.radius,
          y: Math.sin(spec.angle) * spec.radius,
          trail: []
        });
      }
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#F3F8FF",
        stroke: "#07112B",
        strokeThickness: 3
      };
      this.labelNeptune = this.add.text(0, 0, "NEPTUNE", { ...labelStyle, color: "#38E8FF" }).setOrigin(0.5).setDepth(10);
      this.labelTriton = this.add.text(0, 0, "TRITON", { ...labelStyle, color: "#FFD1E8" }).setOrigin(0.5).setDepth(10);
      this.labelTwin = this.add.text(0, 0, "TWIN", { ...labelStyle, color: "#B6C9E8" }).setOrigin(0.5).setDepth(10);
      this.labelHint = this.add.text(0, 0, "RETROGRADE CAPTURE ZONE \u21BB", { ...labelStyle, fontSize: "12px", color: "#38E8FF" }).setOrigin(0.5).setDepth(10).setVisible(false);
      this.input.on("pointerdown", (pointer) => {
        if (this.simMode !== "aiming" || gameStore.screen !== "playing" || gameStore.modalOpen) return;
        const world = this.screenToWorld(pointer.x, pointer.y);
        const dist = import_phaser2.default.Math.Distance.Between(world.x, world.y, this.spawnX, this.spawnY);
        if (dist < 170) {
          this.draggingAim = true;
          this.updateAimFromPointer(pointer);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingAim || this.simMode !== "aiming") return;
        this.updateAimFromPointer(pointer);
      });
      this.input.on("pointerup", () => {
        this.draggingAim = false;
      });
      this.resetBinary();
      this.applyLayout(w, h);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
    }
    applyLayout(width, height) {
      this.bgTile.setSize(width, height);
      this.centerX = width * 0.52;
      this.centerY = height * 0.5;
      const minDim = Math.min(width / 820, height / 580);
      this.worldScale = import_phaser2.default.Math.Clamp(minDim, 0.42, 1.25);
      this.neptune.setPosition(this.centerX, this.centerY);
      this.neptune.setDisplaySize(this.neptuneRadius * 2.12 * this.worldScale, this.neptuneRadius * 2.12 * this.worldScale);
      this.labelNeptune.setPosition(this.centerX, this.centerY + this.neptuneRadius * 1.18 * this.worldScale);
      const tritonPx = 38 * this.worldScale;
      this.triton.setDisplaySize(tritonPx, tritonPx);
      const twinPx = 33 * this.worldScale;
      this.twin.setDisplaySize(twinPx, twinPx);
      for (const m of this.origMoons) {
        const sz = 20 * this.worldScale;
        m.sprite.setDisplaySize(sz, sz);
      }
    }
    worldToScreen(wx, wy) {
      return {
        x: this.centerX + wx * this.worldScale,
        y: this.centerY + wy * this.worldScale
      };
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.centerX) / this.worldScale,
        y: (sy - this.centerY) / this.worldScale
      };
    }
    updateAimFromPointer(pointer) {
      const world = this.screenToWorld(pointer.x, pointer.y);
      const dx = world.x - this.spawnX;
      const dy = world.y - this.spawnY;
      if (Math.hypot(dx, dy) < 18) return;
      const baseAngle = Math.atan2(-this.spawnY, -this.spawnX);
      const aimAngle = Math.atan2(dy, dx);
      let diffDeg = import_phaser2.default.Math.RadToDeg(import_phaser2.default.Math.Angle.Wrap(aimAngle - baseAngle));
      diffDeg = import_phaser2.default.Math.Clamp(Math.round(diffDeg), -55, 55);
      const speed = import_phaser2.default.Math.Clamp(Math.round(Math.hypot(dx, dy) * 1.45), 150, 310);
      this.angleDeg = diffDeg;
      this.launchSpeed = speed;
      gameStore.emit("stateChanged");
    }
    setAimParams(angleDeg, speed) {
      this.angleDeg = import_phaser2.default.Math.Clamp(angleDeg, -55, 55);
      this.launchSpeed = import_phaser2.default.Math.Clamp(speed, 150, 310);
    }
    toggleHint() {
      this.showHint = !this.showHint;
      return this.showHint;
    }
    resetBinary() {
      this.simMode = "aiming";
      this.pairPos = { x: this.spawnX, y: this.spawnY };
      this.pairVel = { x: 0, y: 0 };
      this.tritonTrail = [];
      this.twinTrail = [];
      this.elapsedSinceSplit = 0;
      this.orbitSweepRad = 0;
      for (const m of this.origMoons) {
        m.scattered = false;
        m.trail = [];
        m.x = Math.cos(m.angle) * m.radius;
        m.y = Math.sin(m.angle) * m.radius;
      }
      gameStore.emit(
        "captureStatus",
        "Aim the Kuiper Belt binary pair past Neptune\u2019s lower side so Triton gets captured backwards (clockwise)!"
      );
    }
    launchBinary() {
      if (this.simMode === "approaching" || this.simMode === "split") return;
      this.resetBinary();
      const baseAngle = Math.atan2(-this.spawnY, -this.spawnX);
      const launchRad = baseAngle + import_phaser2.default.Math.DegToRad(this.angleDeg);
      this.pairVel = {
        x: Math.cos(launchRad) * this.launchSpeed,
        y: Math.sin(launchRad) * this.launchSpeed
      };
      this.simMode = "approaching";
      gameAudio.playSfx("launch");
      gameStore.emit("captureStatus", "Binary dwarf-planet pair approaching Neptune\u2019s gravity well...");
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
    stepSim(dt) {
      this.bgTile.tilePositionX += 5 * dt;
      this.bgTile.tilePositionY += 2 * dt;
      this.neptune.rotation += 0.05 * dt;
      this.pairSpin += 2.8 * dt;
      for (const m of this.origMoons) {
        if (!m.scattered) {
          m.angle -= m.speed * dt;
          m.x = Math.cos(m.angle) * m.radius;
          m.y = Math.sin(m.angle) * m.radius;
        } else {
          const r = Math.hypot(m.x, m.y);
          if (r > 35) {
            const acc = -this.GM / (r * r * r);
            m.vx += m.x * acc * dt;
            m.vy += m.y * acc * dt;
          }
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.trail.length === 0 || import_phaser2.default.Math.Distance.Between(m.trail[m.trail.length - 1].x, m.trail[m.trail.length - 1].y, m.x, m.y) > 8) {
            m.trail.push({ x: m.x, y: m.y });
            if (m.trail.length > 42) m.trail.shift();
          }
        }
        const sp = this.worldToScreen(m.x, m.y);
        m.sprite.setPosition(sp.x, sp.y);
      }
      if (this.simMode === "aiming") {
        const sep = 19;
        this.tritonPos = {
          x: this.pairPos.x + Math.cos(this.pairSpin) * sep,
          y: this.pairPos.y + Math.sin(this.pairSpin) * sep
        };
        this.twinPos = {
          x: this.pairPos.x - Math.cos(this.pairSpin) * sep,
          y: this.pairPos.y - Math.sin(this.pairSpin) * sep
        };
      } else if (this.simMode === "approaching") {
        const subSteps = 4;
        const h = dt / subSteps;
        for (let i = 0; i < subSteps; i++) {
          const r = Math.hypot(this.pairPos.x, this.pairPos.y);
          if (r < this.neptuneRadius + 12) {
            this.handleFailure("Crash! The binary pair plunged straight into Neptune. Aim wider around the planet!");
            break;
          }
          const acc = -this.GM / (r * r * r);
          this.pairVel.x += this.pairPos.x * acc * h;
          this.pairVel.y += this.pairPos.y * acc * h;
          this.pairPos.x += this.pairVel.x * h;
          this.pairPos.y += this.pairVel.y * h;
          if (r < 198) {
            this.triggerBinarySplit();
            break;
          }
          if (r > 640) {
            this.handleFailure("Missed Neptune! Aim closer toward the upper side of Neptune so gravity can pull the binary pair in.");
            break;
          }
        }
        const sep = 19;
        this.tritonPos = {
          x: this.pairPos.x + Math.cos(this.pairSpin) * sep,
          y: this.pairPos.y + Math.sin(this.pairSpin) * sep
        };
        this.twinPos = {
          x: this.pairPos.x - Math.cos(this.pairSpin) * sep,
          y: this.pairPos.y - Math.sin(this.pairSpin) * sep
        };
        this.pushTrail(this.tritonTrail, this.tritonPos, 110);
        this.pushTrail(this.twinTrail, this.twinPos, 80);
      } else if (this.simMode === "split" || this.simMode === "captured") {
        this.elapsedSinceSplit += dt;
        const subSteps = 4;
        const h = dt / subSteps;
        for (let i = 0; i < subSteps; i++) {
          const rt = Math.hypot(this.tritonPos.x, this.tritonPos.y);
          if (rt < this.neptuneRadius + 10) {
            this.handleFailure("Too close! Triton spiraled into Neptune\u2019s atmosphere. Try slightly higher speed or a wider angle.");
            break;
          }
          const accT = -this.GM / (rt * rt * rt);
          this.tritonVel.x += this.tritonPos.x * accT * h;
          this.tritonVel.y += this.tritonPos.y * accT * h;
          this.tritonPos.x += this.tritonVel.x * h;
          this.tritonPos.y += this.tritonVel.y * h;
          const rw = Math.hypot(this.twinPos.x, this.twinPos.y);
          if (rw > 30 && rw < 1400) {
            const accW = -this.GM / (rw * rw * rw);
            this.twinVel.x += this.twinPos.x * accW * h;
            this.twinVel.y += this.twinPos.y * accW * h;
            this.twinPos.x += this.twinVel.x * h;
            this.twinPos.y += this.twinVel.y * h;
          }
        }
        this.pushTrail(this.tritonTrail, this.tritonPos, 180);
        this.pushTrail(this.twinTrail, this.twinPos, 110);
        if (this.simMode === "split") {
          const curAngle = Math.atan2(this.tritonPos.y, this.tritonPos.x);
          const deltaAngle = import_phaser2.default.Math.Angle.Wrap(curAngle - this.lastTritonAngle);
          this.lastTritonAngle = curAngle;
          this.orbitSweepRad += deltaAngle;
          const rt = Math.hypot(this.tritonPos.x, this.tritonPos.y);
          const speedSq = this.tritonVel.x * this.tritonVel.x + this.tritonVel.y * this.tritonVel.y;
          const energy = 0.5 * speedSq - this.GM / rt;
          const angMom = this.tritonPos.x * this.tritonVel.y - this.tritonPos.y * this.tritonVel.x;
          if (rt > 580 && energy >= 0) {
            this.handleFailure("Too fast! Both dwarf planets escaped Neptune\u2019s gravity. Lower the Entry Speed and try again.");
          } else if (this.elapsedSinceSplit > 1.8 && angMom < 0 && energy < 0) {
            this.handleFailure("Captured forward (prograde)! Real Triton orbits backwards (clockwise). Aim higher (negative angle) above Neptune!");
          } else if (energy < 0 && angMom > 0 && this.orbitSweepRad > Math.PI * 1.15) {
            this.handleCaptureSuccess();
          }
        }
      }
      const ts = this.worldToScreen(this.tritonPos.x, this.tritonPos.y);
      const ws = this.worldToScreen(this.twinPos.x, this.twinPos.y);
      this.triton.setPosition(ts.x, ts.y);
      this.twin.setPosition(ws.x, ws.y);
      this.labelTriton.setPosition(ts.x, ts.y - 24 * this.worldScale);
      this.labelTwin.setPosition(ws.x, ws.y - 22 * this.worldScale);
      this.labelTwin.setVisible(Math.hypot(this.twinPos.x, this.twinPos.y) < 520);
      gameStore.playerPos = {
        x: Math.round(this.tritonPos.x),
        y: Math.round(this.tritonPos.y),
        vx: Math.round(this.tritonVel.x),
        vy: Math.round(this.tritonVel.y)
      };
      this.renderGuidesAndTrails();
    }
    triggerBinarySplit() {
      this.simMode = "split";
      this.elapsedSinceSplit = 0;
      this.orbitSweepRad = 0;
      const r = Math.hypot(this.pairPos.x, this.pairPos.y);
      const nx = this.pairPos.x / r;
      const ny = this.pairPos.y / r;
      this.tritonPos = { x: this.pairPos.x - nx * 12, y: this.pairPos.y - ny * 12 };
      this.twinPos = { x: this.pairPos.x + nx * 16, y: this.pairPos.y + ny * 16 };
      const speed = Math.hypot(this.pairVel.x, this.pairVel.y);
      const vxUnit = this.pairVel.x / Math.max(speed, 1);
      const vyUnit = this.pairVel.y / Math.max(speed, 1);
      const angMomSign = this.pairPos.x * this.pairVel.y - this.pairPos.y * this.pairVel.x >= 0 ? 1 : -1;
      const txUnit = -ny * angMomSign;
      const tyUnit = nx * angMomSign;
      const tritonSpeed = speed * 0.78;
      this.tritonVel = {
        x: vxUnit * tritonSpeed * 0.85 + txUnit * tritonSpeed * 0.25,
        y: vyUnit * tritonSpeed * 0.85 + tyUnit * tritonSpeed * 0.25
      };
      const twinSpeed = speed * 1.55;
      this.twinVel = {
        x: vxUnit * twinSpeed + nx * 85,
        y: vyUnit * twinSpeed + ny * 85
      };
      this.lastTritonAngle = Math.atan2(this.tritonPos.y, this.tritonPos.x);
      gameAudio.playSfx("geyser_blast", { volume: 0.45, rate: 1.25 });
      gameStore.emit("captureStatus", "Gravity ripped the binary pair apart! Twin ejected \u2014 watching Triton\u2019s orbit...");
      for (const m of this.origMoons) {
        m.scattered = true;
        const tangAngle = m.angle - Math.PI / 2;
        const baseV = Math.sqrt(this.GM / m.radius);
        const kick = 1.25 + Math.random() * 0.45;
        m.vx = Math.cos(tangAngle) * baseV * kick + (Math.random() - 0.5) * 90;
        m.vy = Math.sin(tangAngle) * baseV * kick + (Math.random() - 0.5) * 90;
      }
    }
    handleCaptureSuccess() {
      this.simMode = "captured";
      gameAudio.playSfx("capture_success");
      const firstTime = !gameStore.save.captureCompleted;
      gameStore.save.captureCompleted = true;
      gameStore.addReward(firstTime ? 100 : 30, firstTime ? 250 : 80);
      gameStore.unlockChapter(1);
      gameStore.emit(
        "captureStatus",
        "RETROGRADE CAPTURE! Triton now orbits Neptune backwards while its twin escaped & original moons scattered! Ready for Phase 2: Crust."
      );
      gameStore.emit("toast", "Retrograde Capture Achieved! +100 Data \u2022 Phase 2 Ready");
    }
    handleFailure(reason) {
      this.simMode = "failed";
      gameStore.emit("captureStatus", reason);
    }
    pushTrail(arr, p, maxLen) {
      if (arr.length === 0 || import_phaser2.default.Math.Distance.Between(arr[arr.length - 1].x, arr[arr.length - 1].y, p.x, p.y) > 6) {
        arr.push({ x: p.x, y: p.y });
        if (arr.length > maxLen) arr.shift();
      }
    }
    renderGuidesAndTrails() {
      this.orbitGfx.clear();
      this.trailGfx.clear();
      for (const m of this.origMoons) {
        this.orbitGfx.lineStyle(1, 3729663, m.scattered ? 0.08 : 0.2);
        this.orbitGfx.strokeCircle(this.centerX, this.centerY, m.radius * this.worldScale);
      }
      const hintAlpha = this.showHint ? 0.55 : 0.16;
      const zonePos = this.worldToScreen(0, -155);
      this.orbitGfx.lineStyle(2, 3729663, hintAlpha);
      this.orbitGfx.strokeCircle(zonePos.x, zonePos.y, 44 * this.worldScale);
      this.labelHint.setVisible(this.showHint && this.simMode === "aiming");
      this.labelHint.setPosition(zonePos.x, zonePos.y - 52 * this.worldScale);
      if (this.simMode === "aiming") {
        const baseAngle = Math.atan2(-this.spawnY, -this.spawnX);
        const launchRad = baseAngle + import_phaser2.default.Math.DegToRad(this.angleDeg);
        let px = this.spawnX;
        let py = this.spawnY;
        let vx = Math.cos(launchRad) * this.launchSpeed;
        let vy = Math.sin(launchRad) * this.launchSpeed;
        const handleWorld = {
          x: this.spawnX + Math.cos(launchRad) * (this.launchSpeed / 1.45),
          y: this.spawnY + Math.sin(launchRad) * (this.launchSpeed / 1.45)
        };
        const startS = this.worldToScreen(this.spawnX, this.spawnY);
        const handleS = this.worldToScreen(handleWorld.x, handleWorld.y);
        this.orbitGfx.lineStyle(2.5, 3729663, 0.85);
        this.orbitGfx.beginPath();
        this.orbitGfx.moveTo(startS.x, startS.y);
        this.orbitGfx.lineTo(handleS.x, handleS.y);
        this.orbitGfx.strokePath();
        this.orbitGfx.fillStyle(3729663, 0.95);
        this.orbitGfx.fillCircle(handleS.x, handleS.y, 7 * this.worldScale);
        const dtStep = 0.04;
        for (let step = 0; step < 52; step++) {
          const r = Math.hypot(px, py);
          if (r < this.neptuneRadius + 8) break;
          const acc = -this.GM / (r * r * r);
          vx += px * acc * dtStep;
          vy += py * acc * dtStep;
          px += vx * dtStep;
          py += vy * dtStep;
          if (step % 2 === 0) {
            const sp = this.worldToScreen(px, py);
            const alpha = Math.max(0.12, 0.8 - step * 0.014);
            this.orbitGfx.fillStyle(16765416, alpha);
            this.orbitGfx.fillCircle(sp.x, sp.y, 2.5 * this.worldScale);
          }
        }
      }
      for (const m of this.origMoons) {
        if (m.trail.length > 1) {
          this.trailGfx.lineStyle(1.5, 8173823, 0.35);
          this.trailGfx.beginPath();
          const p0 = this.worldToScreen(m.trail[0].x, m.trail[0].y);
          this.trailGfx.moveTo(p0.x, p0.y);
          for (let i = 1; i < m.trail.length; i++) {
            const pi = this.worldToScreen(m.trail[i].x, m.trail[i].y);
            this.trailGfx.lineTo(pi.x, pi.y);
          }
          this.trailGfx.strokePath();
        }
      }
      if (this.twinTrail.length > 1) {
        this.trailGfx.lineStyle(2, 11979240, 0.55);
        this.trailGfx.beginPath();
        const p0 = this.worldToScreen(this.twinTrail[0].x, this.twinTrail[0].y);
        this.trailGfx.moveTo(p0.x, p0.y);
        for (let i = 1; i < this.twinTrail.length; i++) {
          const pi = this.worldToScreen(this.twinTrail[i].x, this.twinTrail[i].y);
          this.trailGfx.lineTo(pi.x, pi.y);
        }
        this.trailGfx.strokePath();
      }
      if (this.tritonTrail.length > 1) {
        this.trailGfx.lineStyle(3, this.simMode === "captured" ? 3729663 : 16038100, 0.88);
        this.trailGfx.beginPath();
        const p0 = this.worldToScreen(this.tritonTrail[0].x, this.tritonTrail[0].y);
        this.trailGfx.moveTo(p0.x, p0.y);
        for (let i = 1; i < this.tritonTrail.length; i++) {
          const pi = this.worldToScreen(this.tritonTrail[i].x, this.tritonTrail[i].y);
          this.trailGfx.lineTo(pi.x, pi.y);
        }
        this.trailGfx.strokePath();
      }
    }
  };

  // src/scenes/SurfaceScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var SurfaceScene = class extends import_phaser3.default.Scene {
    terrainTile;
    fxGfx;
    hudGfx;
    probe;
    worldSize = 1800;
    probeX = 900;
    probeY = 900;
    probeVx = 0;
    probeVy = 0;
    probeAngle = -Math.PI / 2;
    hull = 100;
    energy = 100;
    streaksScanned = 0;
    streaksTarget = 5;
    damageFlashTimer = 0;
    chimeCooldown = 0;
    geysers = [];
    particles = [];
    // Input state
    cursors;
    keyW;
    keyA;
    keyS;
    keyD;
    keySpace;
    keyShift;
    touchBoostHeld = false;
    pointerSteerActive = false;
    pointerTargetX = 0;
    pointerTargetY = 0;
    resizeHandler;
    upgradeListener;
    constructor() {
      super({ key: "SurfaceScene" });
    }
    init() {
      this.probeX = this.worldSize / 2;
      this.probeY = this.worldSize / 2;
      this.probeVx = 0;
      this.probeVy = 0;
      this.probeAngle = -Math.PI / 2;
      this.hull = 100;
      this.energy = 100;
      this.streaksScanned = 0;
      this.damageFlashTimer = 0;
      this.chimeCooldown = 0;
      this.touchBoostHeld = false;
      this.pointerSteerActive = false;
      this.geysers = [];
      this.particles = [];
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.cameras.main.setBounds(0, 0, this.worldSize, this.worldSize);
      this.terrainTile = this.add.tileSprite(0, 0, this.worldSize, this.worldSize, "cantaloupe_terrain").setOrigin(0, 0).setTileScale(0.65, 0.65).setDepth(0);
      const placements = [
        { x: 640, y: 740, hidden: false, period: 5.4, offset: 1.2 },
        { x: 1180, y: 720, hidden: false, period: 6, offset: 3.1 },
        { x: 1240, y: 1120, hidden: true, period: 5.2, offset: 0.4 },
        { x: 620, y: 1140, hidden: false, period: 5.8, offset: 2.4 },
        { x: 920, y: 500, hidden: true, period: 4.9, offset: 4 },
        { x: 1460, y: 920, hidden: true, period: 5.5, offset: 1.8 },
        { x: 420, y: 900, hidden: true, period: 5.1, offset: 2.9 },
        { x: 920, y: 1360, hidden: false, period: 6.2, offset: 0.8 }
      ];
      placements.forEach((p, idx) => {
        const windAngle = -0.35 + idx % 3 * 0.14;
        const sprite = this.add.image(p.x, p.y, "geyser_vent").setDepth(2).setDisplaySize(108, 108).setRotation(windAngle);
        this.geysers.push({
          id: idx,
          x: p.x,
          y: p.y,
          sprite,
          hiddenUntilNear: p.hidden,
          scanned: false,
          scanProgress: 0,
          cycleTimer: p.offset,
          cyclePeriod: p.period,
          state: "dormant",
          blastDirX: Math.sin(windAngle),
          blastDirY: -Math.cos(windAngle),
          blastHitCooldown: 0
        });
      });
      this.fxGfx = this.add.graphics().setDepth(4);
      this.probe = this.add.image(this.probeX, this.probeY, "probe").setDepth(6);
      this.syncProbeTexture();
      this.hudGfx = this.add.graphics().setScrollFactor(0).setDepth(9);
      this.cameras.main.startFollow(this.probe, true, 0.12, 0.12);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyW = this.input.keyboard.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W);
        this.keyA = this.input.keyboard.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A);
        this.keyS = this.input.keyboard.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.S);
        this.keyD = this.input.keyboard.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D);
        this.keySpace = this.input.keyboard.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyShift = this.input.keyboard.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SHIFT);
      }
      this.input.on("pointerdown", (pointer) => {
        if (gameStore.modalOpen) return;
        this.pointerSteerActive = true;
        this.pointerTargetX = pointer.worldX;
        this.pointerTargetY = pointer.worldY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerSteerActive) return;
        this.pointerTargetX = pointer.worldX;
        this.pointerTargetY = pointer.worldY;
      });
      this.input.on("pointerup", () => {
        this.pointerSteerActive = false;
      });
      this.upgradeListener = () => {
        this.syncProbeTexture();
      };
      gameStore.on("stateChanged", this.upgradeListener);
      this.applyLayout(w, h);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.upgradeListener) gameStore.off("stateChanged", this.upgradeListener);
      });
      this.emitTelemetry();
    }
    syncProbeTexture() {
      const hasSails = gameStore.save.upgrades.solarLevel >= 1;
      const key = hasSails ? "probe_sails" : "probe";
      if (this.probe.texture.key !== key) {
        this.probe.setTexture(key);
      }
      const baseSize = 72;
      const displaySize = hasSails ? Math.round(baseSize * (225 / 199)) : baseSize;
      this.probe.setDisplaySize(displaySize, displaySize);
    }
    applyLayout(width, height) {
      const zoom = width < 520 || height < 420 ? 0.85 : 1;
      this.cameras.main.setZoom(zoom);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
    stepSim(dt) {
      if (gameStore.modalOpen) return;
      const sensorLvl = gameStore.save.upgrades.sensorLevel;
      const solarLvl = gameStore.save.upgrades.solarLevel;
      let ix = 0;
      let iy = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) ix -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) ix += 1;
      if (this.cursors?.up.isDown || this.keyW?.isDown) iy -= 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown) iy += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      let padBoost = false;
      if (pad) {
        if (Math.abs(pad.axes[0] || 0) > 0.2) ix += pad.axes[0];
        if (Math.abs(pad.axes[1] || 0) > 0.2) iy += pad.axes[1];
        padBoost = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);
      }
      if (ix === 0 && iy === 0 && this.pointerSteerActive) {
        const dx = this.pointerTargetX - this.probeX;
        const dy = this.pointerTargetY - this.probeY;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          ix = dx / dist;
          iy = dy / dist;
        }
      }
      const mag = Math.hypot(ix, iy);
      if (mag > 1) {
        ix /= mag;
        iy /= mag;
      }
      const boostRequested = Boolean(this.keySpace?.isDown || this.keyShift?.isDown || this.touchBoostHeld || padBoost);
      const isBoosting = boostRequested && this.energy > 4;
      if (isBoosting) {
        this.energy = Math.max(0, this.energy - 34 * dt);
        gameAudio.playSfx("ion_boost", { volume: 0.32, minGapMs: 260, jitter: 0.06 });
        const rearX = this.probeX - Math.cos(this.probeAngle) * 28;
        const rearY = this.probeY - Math.sin(this.probeAngle) * 28;
        this.spawnParticle(
          rearX + (Math.random() - 0.5) * 10,
          rearY + (Math.random() - 0.5) * 10,
          -Math.cos(this.probeAngle) * (120 + Math.random() * 80),
          -Math.sin(this.probeAngle) * (120 + Math.random() * 80),
          0.35,
          5,
          3729663
        );
      } else {
        const rechargeRate = solarLvl === 2 ? 32 : solarLvl === 1 ? 25 : 15;
        this.energy = Math.min(100, this.energy + rechargeRate * dt);
        if (solarLvl === 2 && this.hull < 100) {
          this.hull = Math.min(100, this.hull + 3.5 * dt);
        }
      }
      const thrust = isBoosting ? 840 : 490;
      this.probeVx += ix * thrust * dt;
      this.probeVy += iy * thrust * dt;
      const damp = Math.pow(0.14, dt);
      this.probeVx *= damp;
      this.probeVy *= damp;
      const maxSpeed = isBoosting ? 390 : 235;
      const speed = Math.hypot(this.probeVx, this.probeVy);
      if (speed > maxSpeed) {
        this.probeVx = this.probeVx / speed * maxSpeed;
        this.probeVy = this.probeVy / speed * maxSpeed;
      }
      this.probeX = import_phaser3.default.Math.Clamp(this.probeX + this.probeVx * dt, 70, this.worldSize - 70);
      this.probeY = import_phaser3.default.Math.Clamp(this.probeY + this.probeVy * dt, 70, this.worldSize - 70);
      if (speed > 14) {
        const targetAngle = Math.atan2(this.probeVy, this.probeVx);
        this.probeAngle = import_phaser3.default.Math.Angle.RotateTo(this.probeAngle, targetAngle, 9.5 * dt);
      }
      this.probe.setPosition(this.probeX, this.probeY);
      this.probe.setRotation(this.probeAngle + Math.PI / 2);
      if (this.damageFlashTimer > 0) {
        this.damageFlashTimer -= dt;
        if (this.damageFlashTimer <= 0) {
          this.probe.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
      }
      if (this.chimeCooldown > 0) this.chimeCooldown -= dt;
      const scanRange = sensorLvl >= 1 ? 220 : 165;
      const scanRate = sensorLvl >= 2 ? 0.92 : 0.62;
      const telegraphLead = sensorLvl >= 2 ? 2.1 : 1.5;
      this.fxGfx.clear();
      for (const g of this.geysers) {
        if (g.blastHitCooldown > 0) g.blastHitCooldown -= dt;
        g.cycleTimer = (g.cycleTimer + dt) % g.cyclePeriod;
        const eruptStart = g.cyclePeriod - 1.35;
        const telegraphStart = eruptStart - telegraphLead;
        const prevState = g.state;
        if (g.cycleTimer >= eruptStart) {
          g.state = "erupting";
        } else if (g.cycleTimer >= telegraphStart) {
          g.state = "telegraph";
        } else {
          g.state = "dormant";
        }
        const dist = import_phaser3.default.Math.Distance.Between(this.probeX, this.probeY, g.x, g.y);
        const revealed = !g.hiddenUntilNear || sensorLvl >= 1 || g.scanned || dist < 260;
        g.sprite.setAlpha(revealed ? g.scanned ? 0.55 : 0.96 : 0.22);
        if (g.state === "erupting") {
          if (prevState !== "erupting" && dist < 520) {
            gameAudio.playSfx("geyser_blast", { volume: Math.max(0.15, 0.55 - dist / 1e3) });
          }
          if (Math.random() < 0.7) {
            this.spawnParticle(
              g.x + (Math.random() - 0.5) * 24,
              g.y + (Math.random() - 0.5) * 24,
              g.blastDirX * 140 + (Math.random() - 0.5) * 110,
              g.blastDirY * 140 + (Math.random() - 0.5) * 110,
              0.55,
              8 + Math.random() * 6,
              Math.random() < 0.5 ? 16765416 : 3729663
            );
          }
          const blastProg = (g.cycleTimer - eruptStart) / 1.35;
          const blastR = 36 + blastProg * 95;
          this.fxGfx.lineStyle(3, 16739229, 0.85 * (1 - blastProg));
          this.fxGfx.strokeCircle(g.x, g.y, blastR);
          if (dist < 118) {
            const pushAngle = Math.atan2(this.probeY - g.y, this.probeX - g.x);
            const pushForce = isBoosting ? 240 : 620;
            this.probeVx += Math.cos(pushAngle) * pushForce * dt;
            this.probeVy += Math.sin(pushAngle) * pushForce * dt;
            if (g.blastHitCooldown <= 0) {
              g.blastHitCooldown = 1;
              const dmg = isBoosting ? 5 : 14;
              this.hull = Math.max(0, this.hull - dmg);
              this.damageFlashTimer = 0.22;
              this.probe.setTint(16739229).setTintMode(import_phaser3.default.TintModes.FILL);
              this.cameras.main.shake(150, 8e-3);
              if (this.hull <= 0) {
                this.hull = 100;
                gameStore.emit("toast", "Emergency Stabilizers Engaged! Hull restored \u2014 watch for geyser warnings.");
              }
            }
          }
        } else if (g.state === "telegraph" && revealed) {
          const tProg = (g.cycleTimer - telegraphStart) / telegraphLead;
          this.fxGfx.lineStyle(2, 16761963, 0.35 + tProg * 0.55);
          this.fxGfx.strokeCircle(g.x, g.y, 26 + (1 - tProg) * 52);
        }
        if (!g.scanned && dist <= scanRange) {
          g.scanProgress = Math.min(1, g.scanProgress + scanRate * dt);
          this.fxGfx.lineStyle(3, 3729663, 0.85);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(this.probeX, this.probeY);
          this.fxGfx.lineTo(g.x, g.y);
          this.fxGfx.strokePath();
          const pulseT = this.time.now % 500 / 500;
          const px = import_phaser3.default.Math.Linear(g.x, this.probeX, pulseT);
          const py = import_phaser3.default.Math.Linear(g.y, this.probeY, pulseT);
          this.fxGfx.fillStyle(3729663, 1);
          this.fxGfx.fillCircle(px, py, 5);
          this.fxGfx.lineStyle(4, 3729663, 0.95);
          this.fxGfx.beginPath();
          this.fxGfx.arc(g.x, g.y, 52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g.scanProgress, false);
          this.fxGfx.strokePath();
          if (this.chimeCooldown <= 0) {
            this.chimeCooldown = 0.36;
            gameAudio.playSfx("scan_chime", { volume: 0.45, rate: 0.92 + g.scanProgress * 0.35 });
          }
          if (g.scanProgress >= 1) {
            this.completeGeyserScan(g);
          }
        } else if (!g.scanned && g.scanProgress > 0) {
          g.scanProgress = Math.max(0, g.scanProgress - 0.18 * dt);
        }
        if (!g.scanned && revealed) {
          this.fxGfx.lineStyle(1.5, 3729663, 0.38);
          this.fxGfx.strokeCircle(g.x, g.y, 46);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = p.life / p.maxLife;
        this.fxGfx.fillStyle(p.color, alpha * 0.78);
        this.fxGfx.fillCircle(p.x, p.y, p.size * (0.6 + 0.5 * (1 - alpha)));
      }
      this.renderRadarPings(sensorLvl);
      gameStore.playerPos = {
        x: Math.round(this.probeX),
        y: Math.round(this.probeY),
        vx: Math.round(this.probeVx),
        vy: Math.round(this.probeVy)
      };
      this.emitTelemetry();
    }
    completeGeyserScan(g) {
      g.scanned = true;
      this.streaksScanned += 1;
      gameStore.save.streaksScannedTotal += 1;
      gameAudio.playSfx("scan_complete");
      for (let i = 0; i < 14; i++) {
        const a = Math.PI * 2 * i / 14;
        this.spawnParticle(g.x, g.y, Math.cos(a) * 110, Math.sin(a) * 110, 0.55, 5, 3729663);
      }
      gameStore.addReward(35, 120);
      if (this.streaksScanned === 1) {
        gameStore.unlockChapter(2);
      } else if (this.streaksScanned === 3) {
        gameStore.unlockChapter(3);
      } else if (this.streaksScanned === 5) {
        gameStore.addReward(60, 180);
        gameStore.unlockChapter(4);
        gameStore.emit("toast", "Sector Mapped (5/5)! +60 Bonus Data \u2022 Visit Lab or Phase 3: Tidal Doom!");
      } else {
        gameStore.emit("toast", `Nitrogen Geyser Streak Mapped! +35 Data (${this.streaksScanned}/${this.streaksTarget})`);
      }
    }
    renderRadarPings(sensorLvl) {
      this.hudGfx.clear();
      const cam = this.cameras.main;
      const w = this.scale.width;
      const h = this.scale.height;
      const cx = w / 2;
      const cy = h / 2;
      const padX = Math.min(cx - 48, w * 0.42);
      const padY = Math.min(cy - 92, h * 0.34);
      for (const g of this.geysers) {
        if (g.scanned) continue;
        if (g.hiddenUntilNear && sensorLvl < 1) continue;
        const sx = (g.x - cam.scrollX) * cam.zoom;
        const sy = (g.y - cam.scrollY) * cam.zoom;
        if (sx > 30 && sx < w - 30 && sy > 70 && sy < h - 80) continue;
        const angle = Math.atan2(sy - cy, sx - cx);
        const px = cx + Math.cos(angle) * padX;
        const py = cy + Math.sin(angle) * padY;
        this.hudGfx.fillStyle(3729663, 0.85);
        this.hudGfx.fillCircle(px, py, 5);
        this.hudGfx.lineStyle(2, 16765416, 0.85);
        this.hudGfx.strokeCircle(px, py, 9);
      }
    }
    spawnParticle(x, y, vx, vy, life, size, color) {
      if (this.particles.length > 90) return;
      this.particles.push({ x, y, vx, vy, life, maxLife: life, size, color });
    }
    emitTelemetry() {
      gameStore.hull = Math.round(this.hull);
      gameStore.energy = Math.round(this.energy);
      gameStore.streaksScanned = this.streaksScanned;
      gameStore.streaksTarget = this.streaksTarget;
      gameStore.emit("surfaceTelemetry", gameStore.hull, gameStore.energy, this.streaksScanned, this.streaksTarget);
    }
  };

  // src/scenes/TidalScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var TidalScene = class extends import_phaser4.default.Scene {
    bgTile;
    gfx;
    neptune;
    triton;
    labelRoche;
    labelTelemetry;
    centerX = 640;
    centerY = 360;
    worldScale = 1;
    // Orbital parameters (normalized virtual units)
    neptuneRadius = 58;
    rocheRadius = 114;
    initialOrbitRadius = 248;
    orbitRadius = 248;
    orbitAngle = -0.6;
    yearsByr = 0;
    // Billions of years elapsed (target ~3.6 Byr at 1.0x drag)
    spiralTrail = [];
    ringShards = [];
    running = false;
    shattered = false;
    tidalDrag = 1;
    timeScale = 1;
    resizeHandler;
    constructor() {
      super({ key: "TidalScene" });
    }
    init() {
      this.running = false;
      this.shattered = false;
      this.orbitRadius = this.initialOrbitRadius;
      this.orbitAngle = -0.6;
      this.yearsByr = 0;
      this.spiralTrail = [];
      this.ringShards = [];
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "space_cobalt").setOrigin(0, 0).setDepth(0);
      this.gfx = this.add.graphics().setDepth(3);
      this.neptune = this.add.image(0, 0, "neptune").setDepth(5);
      this.triton = this.add.image(0, 0, "triton").setDepth(6);
      const textStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#38E8FF",
        stroke: "#07112B",
        strokeThickness: 3
      };
      this.labelRoche = this.add.text(0, 0, "ROCHE LIMIT (60,000 km)", { ...textStyle, color: "#FF6B9D" }).setOrigin(0.5).setDepth(8);
      this.labelTelemetry = this.add.text(0, 0, "", { ...textStyle, fontSize: "14px", color: "#FFD1E8", align: "center" }).setOrigin(0.5).setDepth(8);
      this.applyLayout(w, h);
      this.emitTelemetry();
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
      });
    }
    applyLayout(width, height) {
      this.bgTile.setSize(width, height);
      this.centerX = width * 0.5;
      this.centerY = height * 0.49;
      this.worldScale = import_phaser4.default.Math.Clamp(Math.min(width / 680, height / 560), 0.46, 1.25);
      this.neptune.setPosition(this.centerX, this.centerY);
      this.neptune.setDisplaySize(this.neptuneRadius * 2.1 * this.worldScale, this.neptuneRadius * 2.1 * this.worldScale);
      const tSize = 36 * this.worldScale;
      this.triton.setDisplaySize(tSize, tSize);
      this.labelRoche.setPosition(this.centerX, this.centerY - (this.rocheRadius + 16) * this.worldScale);
      this.labelTelemetry.setPosition(this.centerX, this.centerY + (this.initialOrbitRadius + 24) * this.worldScale);
    }
    setParams(tidalDrag, timeScale) {
      this.tidalDrag = import_phaser4.default.Math.Clamp(tidalDrag, 0.4, 2.6);
      this.timeScale = import_phaser4.default.Math.Clamp(timeScale, 0.5, 4);
    }
    toggleRunning() {
      if (this.shattered) {
        this.resetOrbit();
      }
      this.running = !this.running;
      if (this.running) {
        gameAudio.playSfx("launch", { rate: 0.9 });
      }
      return this.running;
    }
    startProjection() {
      if (this.shattered) {
        this.resetOrbit();
      }
      this.running = true;
    }
    resetOrbit() {
      this.running = false;
      this.shattered = false;
      this.orbitRadius = this.initialOrbitRadius;
      this.orbitAngle = -0.6;
      this.yearsByr = 0;
      this.spiralTrail = [];
      this.ringShards = [];
      this.triton.setVisible(true);
      this.emitTelemetry();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
    stepSim(dt) {
      this.bgTile.tilePositionX += 4 * dt;
      this.neptune.rotation -= 0.14 * dt;
      if (!this.shattered) {
        const keplerSpeed = 1.25 * Math.pow(this.initialOrbitRadius / Math.max(this.orbitRadius, 60), 1.35);
        const effectiveSpeed = this.running ? keplerSpeed * (1 + this.timeScale * 0.75) : keplerSpeed * 0.45;
        this.orbitAngle += effectiveSpeed * dt;
        if (this.running) {
          const proximityFactor = Math.pow(this.initialOrbitRadius / Math.max(this.orbitRadius, 80), 1.45);
          const decayRate = 11.5 * this.tidalDrag * this.timeScale * proximityFactor;
          this.orbitRadius = Math.max(this.rocheRadius - 2, this.orbitRadius - decayRate * dt);
          this.yearsByr += 0.36 * this.timeScale * dt;
          const wx = Math.cos(this.orbitAngle) * this.orbitRadius;
          const wy = Math.sin(this.orbitAngle) * this.orbitRadius;
          if (this.spiralTrail.length === 0 || import_phaser4.default.Math.Distance.Between(
            this.spiralTrail[this.spiralTrail.length - 1].x,
            this.spiralTrail[this.spiralTrail.length - 1].y,
            wx,
            wy
          ) > 6) {
            this.spiralTrail.push({ x: wx, y: wy });
            if (this.spiralTrail.length > 260) this.spiralTrail.shift();
          }
          if (this.orbitRadius <= this.rocheRadius) {
            this.shatterIntoRings();
          }
        }
        const tx = this.centerX + Math.cos(this.orbitAngle) * this.orbitRadius * this.worldScale;
        const ty = this.centerY + Math.sin(this.orbitAngle) * this.orbitRadius * this.worldScale;
        this.triton.setPosition(tx, ty);
        this.triton.setVisible(true);
        gameStore.playerPos = {
          x: Math.round(Math.cos(this.orbitAngle) * this.orbitRadius),
          y: Math.round(Math.sin(this.orbitAngle) * this.orbitRadius),
          vx: 0,
          vy: 0
        };
      } else {
        for (const s of this.ringShards) {
          s.angle += s.speed * dt;
        }
      }
      this.renderOrbitalDiagram();
      this.emitTelemetry();
    }
    shatterIntoRings() {
      this.shattered = true;
      this.running = false;
      this.triton.setVisible(false);
      gameAudio.playSfx("roche_shatter");
      this.cameras.main.shake(320, 0.01);
      this.ringShards = [];
      for (let i = 0; i < 180; i++) {
        const band = this.rocheRadius + (Math.random() - 0.5) * 34;
        const spread = (Math.random() - 0.5) * Math.PI * 2;
        this.ringShards.push({
          radius: band,
          angle: this.orbitAngle + spread * 0.25 + i / 180 * Math.PI * 2,
          speed: 1.55 + Math.random() * 0.75,
          size: 1.8 + Math.random() * 2.8,
          color: Math.random() < 0.62 ? 16765416 : 3729663,
          alpha: 0.55 + Math.random() * 0.45
        });
      }
      const firstTime = !gameStore.save.rocheReached;
      gameStore.save.rocheReached = true;
      gameStore.addReward(firstTime ? 120 : 35, firstTime ? 300 : 90);
      gameStore.unlockChapter(5);
      gameStore.emit("toast", "Roche Limit Crossed! Triton formed a dazzling new ring system around Neptune!");
    }
    renderOrbitalDiagram() {
      this.gfx.clear();
      this.gfx.lineStyle(1, 3729663, 0.22);
      this.gfx.strokeCircle(this.centerX, this.centerY, this.initialOrbitRadius * this.worldScale);
      this.gfx.lineStyle(2.5, 16739229, 0.75);
      this.gfx.strokeCircle(this.centerX, this.centerY, this.rocheRadius * this.worldScale);
      if (this.spiralTrail.length > 1) {
        this.gfx.lineStyle(2.2, 3729663, 0.72);
        this.gfx.beginPath();
        this.gfx.moveTo(
          this.centerX + this.spiralTrail[0].x * this.worldScale,
          this.centerY + this.spiralTrail[0].y * this.worldScale
        );
        for (let i = 1; i < this.spiralTrail.length; i++) {
          this.gfx.lineTo(
            this.centerX + this.spiralTrail[i].x * this.worldScale,
            this.centerY + this.spiralTrail[i].y * this.worldScale
          );
        }
        this.gfx.strokePath();
      }
      if (!this.shattered) {
        const tx = this.centerX + Math.cos(this.orbitAngle) * this.orbitRadius * this.worldScale;
        const ty = this.centerY + Math.sin(this.orbitAngle) * this.orbitRadius * this.worldScale;
        const bulgeAngle = this.orbitAngle - 0.32;
        const bx = this.centerX + Math.cos(bulgeAngle) * this.neptuneRadius * this.worldScale;
        const by = this.centerY + Math.sin(bulgeAngle) * this.neptuneRadius * this.worldScale;
        this.gfx.lineStyle(2, 16038100, 0.45);
        this.gfx.beginPath();
        this.gfx.moveTo(bx, by);
        this.gfx.lineTo(tx, ty);
        this.gfx.strokePath();
      } else {
        this.gfx.lineStyle(14 * this.worldScale, 16038100, 0.16);
        this.gfx.strokeCircle(this.centerX, this.centerY, this.rocheRadius * this.worldScale);
        for (const s of this.ringShards) {
          const sx = this.centerX + Math.cos(s.angle) * s.radius * this.worldScale;
          const sy = this.centerY + Math.sin(s.angle) * s.radius * this.worldScale;
          this.gfx.fillStyle(s.color, s.alpha);
          this.gfx.fillCircle(sx, sy, s.size * this.worldScale);
        }
      }
    }
    emitTelemetry() {
      const frac = import_phaser4.default.Math.Clamp(
        (this.orbitRadius - this.rocheRadius) / (this.initialOrbitRadius - this.rocheRadius),
        0,
        1
      );
      const distanceKm = Math.round(6e4 + frac * (354759 - 6e4));
      const stressPct = Math.round((1 - frac) * 100);
      if (this.shattered) {
        this.labelTelemetry.setText(
          `RING SYSTEM FORMED \u2022 Elapsed: ${this.yearsByr.toFixed(2)} Billion Years \u2022 Tidal Stress: 100%`
        );
      } else {
        this.labelTelemetry.setText(
          `Orbit Distance: ${distanceKm.toLocaleString()} km  \u2022  Elapsed: ${this.yearsByr.toFixed(2)} Byr  \u2022  Tidal Stress: ${stressPct}%`
        );
      }
      gameStore.emit("tidalTelemetry", distanceKm, this.yearsByr, stressPct, this.shattered);
    }
  };

  // src/content.ts
  var TUTORIAL_STEPS = [
    {
      badge: "Mission Briefing \u2022 Step 1 of 2",
      title: "Welcome, Astrophysicist!",
      body: "Most big moons orbit in the same direction their planet spins. Not Triton! Triton orbits Neptune completely backwards \u2014 proving Neptune stole it from the icy Kuiper Belt beyond Pluto.",
      term: "Retrograde Orbit",
      definition: "An orbit that goes backwards compared to the direction a planet spins. It is a cosmic fingerprint of a captured moon!",
      cta: "Next: How to Play \u2192"
    },
    {
      badge: "Mission Briefing \u2022 Step 2 of 2",
      title: "Your 3-Phase Investigation",
      body: "1) Binary Capture: Aim a twin dwarf-planet pair past Neptune so one twin (Triton) gets captured backwards while the other is flung away. 2) Crust Mapping: Pilot a probe across Triton\u2019s cantaloupe ice to scan dark nitrogen geyser streaks. 3) Tidal Doom: Upgrade your probe in the Lab and project Triton\u2019s inward spiral to the Roche Limit!",
      term: "Binary Pair",
      definition: "Two space objects (like twin dwarf planets) orbiting each other as they travel through space together.",
      cta: "Start Phase 1: Capture!"
    }
  ];
  var CONCEPT_DIALOGS = {
    capture_intro: {
      id: "capture_intro",
      badge: "Phase 1 \u2022 Gravitational Capture",
      title: "Stealing a Moon from a Binary Pair",
      body: "Adjust the Approach Angle and Entry Speed (or drag the glowing cyan aim handle), then press Launch Binary. Aim on the lower-right side of Neptune so Triton swings into a clockwise (backwards) orbit!",
      term: "Gravitational Slingshot",
      definition: "When a binary pair passes close to a giant planet, one twin can steal extra speed and escape while the other loses speed and gets trapped in orbit."
    },
    surface_intro: {
      id: "surface_intro",
      badge: "Phase 2 \u2022 Voyager 2 Surface Mapping",
      title: "Pilot Over Triton\u2019s Cantaloupe Crust",
      body: "Fly your research probe close to the dark nitrogen geyser streaks to lock on with a cyan data stream. Watch out for active geyser eruptions \u2014 they blast turbulent gas that pushes your probe off course! Use Ion Thrusters to boost safely past gusts.",
      term: "Cantaloupe Terrain",
      definition: "Wrinkled, dimpled pink nitrogen ice on Triton that looks just like the skin of a cantaloupe melon, shaped by freezing and thawing icy slush."
    },
    lab_intro: {
      id: "lab_intro",
      badge: "Astrophysics Lab \u2022 Real-World Engineering",
      title: "Deep-Space Probe Upgrades",
      body: "At 30 times Earth\u2019s distance from the Sun, sunlight is 900 times fainter! Spend Research Data to equip Sensor Arrays (detect distant hidden geysers) and ultra-wide Solar Sails (harvest faint sunlight to recharge Ion Thrusters).",
      term: "Ion Thruster",
      definition: "A real spacecraft engine that accelerates electrically charged gas particles for gentle, ultra-efficient thrust in deep space."
    },
    tidal_intro: {
      id: "tidal_intro",
      badge: "Phase 3 \u2022 Orbital Fate Projection",
      title: "Triton\u2019s Slow Inward Tidal Doom",
      body: "Because Earth\u2019s Moon orbits forward, tidal forces slowly push it away. Because Triton orbits backwards, Neptune\u2019s gravity pulls backward on Triton \u2014 slowly dragging it inward toward the glowing Roche Limit!",
      term: "Roche Limit",
      definition: "The closest distance a moon can get to a planet before the planet\u2019s gravity pulls harder on the moon\u2019s near side than its far side, tearing it into a ring!"
    }
  };
  var HISTORICAL_CHAPTERS = [
    {
      id: 1,
      title: "Chapter 1: The Kuiper Belt Heist",
      subtitle: "Captured ~4 Billion Years Ago",
      body: "Triton began life as a Pluto-like twin in the Kuiper Belt. When the binary pair wandered too close to Neptune, gravity ripped them apart \u2014 flinging Triton\u2019s twin into deep space and trapping Triton in a wild backwards orbit that scattered Neptune\u2019s original moons.",
      keyTerm: "Kuiper Belt",
      termDefinition: "A giant icy ring of dwarf planets and frozen worlds orbiting beyond Neptune, including Pluto and Triton\u2019s ancient family."
    },
    {
      id: 2,
      title: "Chapter 2: Voyager 2\u2019s 1989 Flyby",
      subtitle: "First Close-Up of Triton",
      body: "In August 1989, NASA\u2019s Voyager 2 became the only spacecraft ever to visit Neptune and Triton. Scientists expected a dead, heavily cratered ice ball \u2014 instead they photographed young pinkish nitrogen frost and active geysers!",
      keyTerm: "Cryovolcanism",
      termDefinition: "Ice volcanoes that erupt frozen gases like nitrogen, water, or methane instead of hot molten rock."
    },
    {
      id: 3,
      title: "Chapter 3: Sunlit Nitrogen Geysers",
      subtitle: "8-Kilometer-Tall Dark Plumes",
      body: "Even at -235\xB0C, faint sunlight shines through clear nitrogen ice and warms dark dust trapped underneath. Pressure builds until nitrogen gas blasts 8 km straight up, where thin winds blow dark soot streaks across the pink crust.",
      keyTerm: "Nitrogen Geyser",
      termDefinition: "A pressurized jet of sun-warmed nitrogen gas bursting through Triton\u2019s frozen crust and carrying dark carbon-rich dust."
    },
    {
      id: 4,
      title: "Chapter 4: The Wrinkled Cantaloupe Crust",
      subtitle: "A Young, Resurfaced World",
      body: "Triton\u2019s capture stretched and heated its interior with intense tidal friction, melting its insides. As the crust slowly refroze and bubbled, icy plumes created dimpled ridges across the western hemisphere \u2014 the famous Cantaloupe Terrain.",
      keyTerm: "Tidal Heating",
      termDefinition: "Internal warmth created when a planet\u2019s gravity squeezes and stretches a moon as it orbits."
    },
    {
      id: 5,
      title: "Chapter 5: Triton\u2019s Ring Legacy",
      subtitle: "3.6 Billion Years from Now",
      body: "Triton\u2019s backwards orbit is shrinking every year. In roughly 3.6 billion years, tidal decay will pull Triton inside Neptune\u2019s Roche Limit, shattering it into a dazzling ring system rivaling Saturn\u2019s!",
      keyTerm: "Tidal Decay",
      termDefinition: "The gradual shrinking of a retrograde moon\u2019s orbit as gravitational bulges on the planet drain its orbital energy."
    }
  ];
  var GLOSSARY_TERMS = [
    { term: "Retrograde Orbit", plain: "Orbiting backwards compared to the planet\u2019s spin direction." },
    { term: "Prograde Orbit", plain: "Orbiting forwards in the same direction the planet spins." },
    { term: "Binary Pair", plain: "Two worlds orbiting each other while traveling together through space." },
    { term: "Kuiper Belt", plain: "The icy outer frontier beyond Neptune, home to Pluto and dwarf planets." },
    { term: "Cantaloupe Terrain", plain: "Dimpled, melon-like nitrogen ice ridges covering much of Triton." },
    { term: "Nitrogen Geyser", plain: "A cold ice-geyser where sun-warmed nitrogen gas blasts dark streaks onto the surface." },
    { term: "Ion Thruster", plain: "An electric spacecraft engine that gently accelerates ions for high-efficiency boosts." },
    { term: "Tidal Decay", plain: "Slow inward spiraling of a backwards-orbiting moon caused by gravitational drag." },
    { term: "Roche Limit", plain: "The danger radius where a planet\u2019s tidal gravity rips a moon apart into rings." }
  ];
  var UPGRADE_ITEMS = [
    {
      key: "sensorLevel",
      level: 1,
      name: "Wide-Band Sensor Array",
      cost: 60,
      description: "Detects hidden geyser streaks from afar with cyan radar pings and expands scan range by 35%.",
      realWorldNote: "Inspired by infrared spectrometers that spot thermal anomalies on icy moons."
    },
    {
      key: "sensorLevel",
      level: 2,
      name: "Cryo-Resonance Array Mk II",
      cost: 120,
      description: "Scans nitrogen streaks 50% faster and highlights active geyser blast timers earlier.",
      realWorldNote: "Real planetary probes combine radar, ultraviolet, and thermal sensors to map plumes."
    },
    {
      key: "solarLevel",
      level: 1,
      name: "Deep-Space Solar Sails",
      cost: 70,
      description: "Unfurls iridescent photon sails on your probe, boosting Ion Energy recharge by 65%.",
      realWorldNote: "Ultra-thin reflective sails harvest faint sunlight even in the outer solar system."
    },
    {
      key: "solarLevel",
      level: 2,
      name: "Photon Capacitor Sails Mk II",
      cost: 140,
      description: "Doubles Ion Energy recharge and gently repairs hull shielding between geyser blasts.",
      realWorldNote: "High-efficiency solar arrays paired with capacitors power long-duration outer-planet science."
    }
  ];

  // src/ui.ts
  var GameUI = class {
    constructor(cb) {
      this.cb = cb;
      this.bindEvents();
      this.updateDeviceHints();
      this.renderHud();
    }
    cb;
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    objectiveBar = document.getElementById("objective-bar");
    toastBanner = document.getElementById("toast-banner");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalBox = document.getElementById("modal-box");
    hudData = document.getElementById("hud-data");
    hudScore = document.getElementById("hud-score");
    hudChapters = document.getElementById("hud-chapters");
    controlsCapture = document.getElementById("controls-capture");
    controlsSurface = document.getElementById("controls-surface");
    controlsTidal = document.getElementById("controls-tidal");
    btnIonBoost = document.getElementById("btn-ion-boost");
    sliderAngle = document.getElementById("slider-angle");
    sliderSpeed = document.getElementById("slider-speed");
    valAngle = document.getElementById("val-angle");
    valSpeed = document.getElementById("val-speed");
    btnSweetSpot = document.getElementById("btn-sweet-spot");
    valHull = document.getElementById("val-hull");
    barHull = document.getElementById("bar-hull");
    valEnergy = document.getElementById("val-energy");
    barEnergy = document.getElementById("bar-energy");
    valStreaks = document.getElementById("val-streaks");
    surfaceHint = document.getElementById("surface-controls-hint");
    sliderDrag = document.getElementById("slider-drag");
    sliderTimeScale = document.getElementById("slider-timescale");
    valDrag = document.getElementById("val-drag");
    valTimeScale = document.getElementById("val-timescale");
    btnTidalPlay = document.getElementById("btn-tidal-play");
    btnMute = document.getElementById("btn-mute");
    phaseTabs = Array.from(document.querySelectorAll(".phase-tab"));
    toastTimer = null;
    tutorialIndex = 0;
    bindEvents() {
      const startBtn = document.getElementById("btn-start-mission");
      startBtn.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playSfx("ui_click");
        this.cb.onStartMission();
      });
      for (const tab of this.phaseTabs) {
        tab.addEventListener("click", () => {
          const phase = tab.dataset.phase;
          if (!phase) return;
          gameAudio.unlockAndStartBgm();
          gameAudio.playSfx("ui_click");
          this.cb.onSwitchPhase(phase);
        });
      }
      document.getElementById("btn-lab")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.openLabModal();
      });
      document.getElementById("btn-guide")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.openGuideModal();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = gameAudio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "SFX On";
      });
      const syncAim = () => {
        const a = Number(this.sliderAngle.value);
        const s = Number(this.sliderSpeed.value);
        this.valAngle.textContent = `${a > 0 ? "+" : ""}${a}\xB0`;
        this.valSpeed.textContent = `${s} km/s*`;
        this.cb.onCaptureAimChange(a, s);
      };
      this.sliderAngle.addEventListener("input", syncAim);
      this.sliderSpeed.addEventListener("input", syncAim);
      document.getElementById("btn-launch-binary")?.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        this.cb.onLaunchBinary();
      });
      document.getElementById("btn-reset-capture")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.cb.onResetCapture();
      });
      this.btnSweetSpot.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        const active = this.cb.onToggleHint();
        this.btnSweetSpot.classList.toggle("active", active);
      });
      const setBoost = (held) => {
        this.btnIonBoost.classList.toggle("boosting", held);
        this.cb.onTouchBoostChange(held);
      };
      this.btnIonBoost.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        gameAudio.unlockAndStartBgm();
        setBoost(true);
      });
      this.btnIonBoost.addEventListener("pointerup", () => setBoost(false));
      this.btnIonBoost.addEventListener("pointercancel", () => setBoost(false));
      this.btnIonBoost.addEventListener("pointerleave", () => setBoost(false));
      const syncTidal = () => {
        const d = Number(this.sliderDrag.value);
        const t = Number(this.sliderTimeScale.value);
        this.valDrag.textContent = `${d.toFixed(1)}\xD7`;
        this.valTimeScale.textContent = `${t.toFixed(1)}\xD7`;
        this.cb.onTidalParamsChange(d, t);
      };
      this.sliderDrag.addEventListener("input", syncTidal);
      this.sliderTimeScale.addEventListener("input", syncTidal);
      this.btnTidalPlay.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        const running = this.cb.onToggleTidalRun();
        this.btnTidalPlay.textContent = running ? "Pause" : "Run Projection";
      });
      document.getElementById("btn-tidal-reset")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.cb.onResetTidal();
        this.btnTidalPlay.textContent = "Run Projection";
      });
      gameStore.on("stateChanged", () => this.renderHud());
      gameStore.on("phaseChanged", (phase) => this.renderPhaseUI(phase));
      gameStore.on("captureStatus", (msg) => {
        if (gameStore.phase === "capture") {
          this.objectiveBar.innerHTML = `<strong>Phase 1:</strong> ${this.escapeHtml(msg)}`;
        }
      });
      gameStore.on("surfaceTelemetry", (hull, energy, streaks, target) => {
        this.valHull.textContent = `${hull}%`;
        this.barHull.style.width = `${hull}%`;
        this.valEnergy.textContent = `${energy}%`;
        this.barEnergy.style.width = `${energy}%`;
        this.valStreaks.textContent = `${streaks}/${target}`;
      });
      gameStore.on("tidalTelemetry", (_dist, _yr, _stress, shattered) => {
        if (shattered) {
          this.btnTidalPlay.textContent = "Replay Spiral";
        }
      });
      gameStore.on("toast", (msg) => this.showToast(msg));
      gameStore.on("chapterUnlocked", (id) => this.openChapterModal(id));
      gameStore.on("conceptTriggered", (conceptId) => {
        const dialog = CONCEPT_DIALOGS[conceptId];
        if (dialog) this.openConceptModal(dialog.badge, dialog.title, dialog.body, dialog.term, dialog.definition);
      });
    }
    updateDeviceHints() {
      const coarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.surfaceHint.textContent = coarse ? "Drag anywhere to steer \u2022 Hold BOOST" : "WASD/Arrows \u2022 SPACE Ion Boost";
    }
    syncCaptureSliders(angleDeg, speed) {
      this.sliderAngle.value = String(angleDeg);
      this.sliderSpeed.value = String(speed);
      this.valAngle.textContent = `${angleDeg > 0 ? "+" : ""}${angleDeg}\xB0`;
      this.valSpeed.textContent = `${speed} km/s*`;
    }
    showTitle(visible) {
      this.titleOverlay.classList.toggle("hidden", !visible);
      this.uiRoot.classList.toggle("hidden", visible);
    }
    renderHud() {
      this.hudData.textContent = String(gameStore.save.dataPoints);
      this.hudScore.textContent = String(gameStore.save.score);
      this.hudChapters.textContent = `${gameStore.save.unlockedChapters.length}/5`;
      this.btnMute.textContent = gameAudio.isMuted() ? "Muted" : "SFX On";
    }
    renderPhaseUI(phase) {
      for (const tab of this.phaseTabs) {
        tab.classList.toggle("active", tab.dataset.phase === phase);
      }
      this.controlsCapture.classList.toggle("hidden", phase !== "capture");
      this.controlsSurface.classList.toggle("hidden", phase !== "surface");
      this.btnIonBoost.classList.toggle("hidden", phase !== "surface");
      this.controlsTidal.classList.toggle("hidden", phase !== "tidal");
      if (phase === "capture") {
        this.objectiveBar.innerHTML = "<strong>Phase 1:</strong> Adjust angle &amp; speed (or drag the cyan vector) so Neptune captures Triton into a backwards (clockwise) orbit.";
      } else if (phase === "surface") {
        this.objectiveBar.innerHTML = "<strong>Phase 2:</strong> Fly near dark nitrogen geyser streaks to scan them with cyan data streams. Dodge active geyser blasts!";
      } else {
        this.objectiveBar.innerHTML = "<strong>Phase 3:</strong> Adjust Tidal Drag &amp; Time Scale to watch Triton spiral inward to Neptune\u2019s Roche Limit!";
      }
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.add("visible");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
      }, 3400);
    }
    startTutorial() {
      this.tutorialIndex = 0;
      this.renderTutorialStep();
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      if (!step) {
        gameStore.save.tutorialCompleted = true;
        gameStore.persist();
        this.closeModal();
        return;
      }
      this.openModalHtml(`
      <div class="modal-badge">${this.escapeHtml(step.badge)}</div>
      <h2 class="modal-title">${this.escapeHtml(step.title)}</h2>
      <div class="modal-body">
        <p>${this.escapeHtml(step.body)}</p>
        <div class="term-callout">
          <strong>Key Term \u2014 ${this.escapeHtml(step.term)}:</strong> ${this.escapeHtml(step.definition)}
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-skip-tut" class="btn-secondary" type="button">Skip</button>
        <button id="modal-next-tut" class="btn-primary" type="button">${this.escapeHtml(step.cta)}</button>
      </div>
    `);
      document.getElementById("modal-skip-tut")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        gameStore.save.tutorialCompleted = true;
        gameStore.persist();
        this.closeModal();
      });
      document.getElementById("modal-next-tut")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.tutorialIndex += 1;
        this.renderTutorialStep();
      });
    }
    openConceptModal(badge, title, body, term, def) {
      this.openModalHtml(`
      <div class="modal-badge">${this.escapeHtml(badge)}</div>
      <h2 class="modal-title">${this.escapeHtml(title)}</h2>
      <div class="modal-body">
        <p>${this.escapeHtml(body)}</p>
        <div class="term-callout">
          <strong>Plain-Language Term \u2014 ${this.escapeHtml(term)}:</strong> ${this.escapeHtml(def)}
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-close-ok" class="btn-primary" type="button">Got It!</button>
      </div>
    `);
      document.getElementById("modal-close-ok")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.closeModal();
      });
    }
    openChapterModal(chapterId) {
      const ch = HISTORICAL_CHAPTERS.find((c) => c.id === chapterId);
      if (!ch) return;
      const nextAction = chapterId === 1 ? `<button id="modal-go-phase2" class="btn-primary" type="button">Go to Phase 2: Crust \u2192</button>` : chapterId === 4 ? `<button id="modal-go-phase3" class="btn-primary" type="button">Go to Phase 3: Tidal Doom \u2192</button>` : `<button id="modal-close-ok" class="btn-primary" type="button">Continue Mission</button>`;
      this.openModalHtml(`
      <div class="modal-badge">Historical Chapter Unlocked \u2022 ${ch.id} of 5</div>
      <h2 class="modal-title">${this.escapeHtml(ch.title)}</h2>
      <div class="modal-body">
        <p style="color: var(--cyan-glow); font-weight: 700; margin-bottom: 8px;">${this.escapeHtml(ch.subtitle)}</p>
        <p>${this.escapeHtml(ch.body)}</p>
        <div class="term-callout">
          <strong>${this.escapeHtml(ch.keyTerm)}:</strong> ${this.escapeHtml(ch.termDefinition)}
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-close-stay" class="btn-secondary" type="button">Stay Here</button>
        ${nextAction}
      </div>
    `);
      document.getElementById("modal-close-stay")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.closeModal();
      });
      document.getElementById("modal-close-ok")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.closeModal();
      });
      document.getElementById("modal-go-phase2")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.closeModal();
        this.cb.onSwitchPhase("surface");
      });
      document.getElementById("modal-go-phase3")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.closeModal();
        this.cb.onSwitchPhase("tidal");
      });
    }
    openLabModal() {
      const firstTime = !gameStore.save.seenConcepts.includes("lab_intro");
      if (firstTime) {
        gameStore.save.seenConcepts.push("lab_intro");
        gameStore.persist();
      }
      const cards = UPGRADE_ITEMS.map((item, idx) => {
        const current = gameStore.save.upgrades[item.key];
        const owned = current >= item.level;
        const lockedByPrev = item.level === 2 && current < 1;
        const canAfford = gameStore.save.dataPoints >= item.cost;
        const btnLabel = owned ? "Equipped \u2713" : lockedByPrev ? "Requires Tier 1" : `Equip (${item.cost} Data)`;
        return `
        <div class="info-card ${owned ? "unlocked" : ""}">
          <div>
            <h4>${this.escapeHtml(item.name)}</h4>
            <p style="margin-top: 6px;">${this.escapeHtml(item.description)}</p>
            <p style="margin-top: 6px; color: var(--cyan-glow); font-size: 12px;">${this.escapeHtml(item.realWorldNote)}</p>
          </div>
          <button class="btn-secondary lab-buy-btn" data-idx="${idx}" type="button" ${owned || lockedByPrev || !canAfford ? "disabled" : ""}>${btnLabel}</button>
        </div>
      `;
      }).join("");
      this.openModalHtml(`
      <div class="modal-badge">Astrophysics Lab \u2022 Available Data: ${gameStore.save.dataPoints}</div>
      <h2 class="modal-title">Research Probe Upgrades</h2>
      <div class="modal-body">
        <p>Equip real-world deep-space instruments to detect hidden nitrogen geysers from afar and harvest faint outer-solar-system sunlight.</p>
        <div class="card-grid">${cards}</div>
      </div>
      <div class="modal-actions">
        <button id="modal-close-lab" class="btn-primary" type="button">Back to Mission</button>
      </div>
    `);
      this.modalBox.querySelectorAll(".lab-buy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.idx);
          const item = UPGRADE_ITEMS[idx];
          if (item && gameStore.purchaseUpgrade(item)) {
            gameAudio.playSfx("scan_complete");
            this.openLabModal();
          }
        });
      });
      document.getElementById("modal-close-lab")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.closeModal();
      });
    }
    openGuideModal() {
      const chapterCards = HISTORICAL_CHAPTERS.map((ch) => {
        const unlocked = gameStore.save.unlockedChapters.includes(ch.id);
        return `
        <div class="info-card ${unlocked ? "unlocked" : ""}">
          <h4>${unlocked ? this.escapeHtml(ch.title) : `Chapter ${ch.id}: Locked`}</h4>
          <p>${unlocked ? this.escapeHtml(ch.body) : "Complete capture, scan dark nitrogen geyser streaks, or reach the Roche Limit to unlock."}</p>
        </div>
      `;
      }).join("");
      const glossaryRows = GLOSSARY_TERMS.map(
        (g) => `<div class="term-callout"><strong>${this.escapeHtml(g.term)}:</strong> ${this.escapeHtml(g.plain)}</div>`
      ).join("");
      this.openModalHtml(`
      <div class="modal-badge">Astrophysicist Field Guide \u2022 K\u201312 Reference</div>
      <h2 class="modal-title">Historical Chapters &amp; Glossary</h2>
      <div class="modal-body">
        <div class="card-grid">${chapterCards}</div>
        <h3 style="margin: 14px 0 6px; color: var(--cyan-glow); font-size: 16px;">Plain-Language Astronomy Glossary</h3>
        ${glossaryRows}
      </div>
      <div class="modal-actions">
        <button id="modal-close-guide" class="btn-primary" type="button">Close Guide</button>
      </div>
    `);
      document.getElementById("modal-close-guide")?.addEventListener("click", () => {
        gameAudio.playSfx("ui_click");
        this.closeModal();
      });
    }
    openModalHtml(html) {
      gameStore.modalOpen = true;
      this.uiRoot.classList.add("hidden");
      this.modalBox.innerHTML = html;
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      gameStore.modalOpen = false;
      this.modalBackdrop.classList.add("hidden");
      if (gameStore.screen === "playing") {
        this.uiRoot.classList.remove("hidden");
      }
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser5.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser5.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    await gameStore.hydrate();
    const game = new import_phaser5.default.Game({
      type: import_phaser5.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0B1538",
      scale: {
        mode: import_phaser5.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          g.canvas?.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [BootScene, CaptureScene, SurfaceScene, TidalScene]
    });
    const getCaptureScene = () => game.scene.getScene("CaptureScene");
    const getSurfaceScene = () => game.scene.getScene("SurfaceScene");
    const getTidalScene = () => game.scene.getScene("TidalScene");
    const sceneKeyForPhase = (phase) => {
      if (phase === "capture") return "CaptureScene";
      if (phase === "surface") return "SurfaceScene";
      return "TidalScene";
    };
    let ui;
    const switchPhase = (phase) => {
      const targetKey = sceneKeyForPhase(phase);
      const activeKeys = ["CaptureScene", "SurfaceScene", "TidalScene"];
      for (const k of activeKeys) {
        if (k !== targetKey && game.scene.isActive(k)) {
          game.scene.stop(k);
        }
      }
      if (!game.scene.isActive(targetKey)) {
        game.scene.start(targetKey);
      }
      gameStore.setPhase(phase);
      if (phase === "capture") {
        gameStore.triggerConceptOnce("capture_intro");
      } else if (phase === "surface") {
        gameStore.triggerConceptOnce("surface_intro");
      } else if (phase === "tidal") {
        gameStore.triggerConceptOnce("tidal_intro");
      }
    };
    const startMission = () => {
      gameAudio.unlockAndStartBgm();
      gameStore.setScreen("playing");
      ui.showTitle(false);
      ui.renderPhaseUI(gameStore.phase);
      if (!gameStore.save.tutorialCompleted) {
        ui.startTutorial();
      } else {
        gameStore.triggerConceptOnce("capture_intro");
      }
    };
    ui = new GameUI({
      onStartMission: startMission,
      onSwitchPhase: switchPhase,
      onCaptureAimChange: (angleDeg, speed) => {
        getCaptureScene()?.setAimParams(angleDeg, speed);
      },
      onLaunchBinary: () => {
        getCaptureScene()?.launchBinary();
      },
      onResetCapture: () => {
        getCaptureScene()?.resetBinary();
      },
      onToggleHint: () => {
        return getCaptureScene()?.toggleHint() ?? false;
      },
      onTouchBoostChange: (held) => {
        const s = getSurfaceScene();
        if (s) s.touchBoostHeld = held;
      },
      onTidalParamsChange: (drag, timeScale) => {
        getTidalScene()?.setParams(drag, timeScale);
      },
      onToggleTidalRun: () => {
        return getTidalScene()?.toggleRunning() ?? false;
      },
      onResetTidal: () => {
        getTidalScene()?.resetOrbit();
      }
    });
    gameStore.on("stateChanged", () => {
      const cap = getCaptureScene();
      if (cap && gameStore.phase === "capture") {
        ui.syncCaptureSliders(cap.angleDeg, cap.launchSpeed);
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape" && gameStore.modalOpen) {
        ui.closeModal();
      } else if ((e.code === "Enter" || e.code === "Space") && gameStore.screen === "playing" && !gameStore.modalOpen) {
        if (gameStore.phase === "capture") {
          e.preventDefault();
          getCaptureScene()?.launchBinary();
        }
      }
    });
    const handle = {
      get state() {
        return {
          screen: gameStore.screen,
          phase: gameStore.phase,
          score: gameStore.save.score,
          dataPoints: gameStore.save.dataPoints,
          lives: 3,
          hull: gameStore.hull,
          energy: gameStore.energy,
          streaksScanned: gameStore.streaksScanned,
          streaksTarget: gameStore.streaksTarget,
          chaptersUnlocked: gameStore.save.unlockedChapters.length,
          captureCompleted: gameStore.save.captureCompleted,
          rocheReached: gameStore.save.rocheReached,
          modalOpen: gameStore.modalOpen,
          player: { ...gameStore.playerPos }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          if (gameStore.phase === "capture" && game.scene.isActive("CaptureScene")) {
            getCaptureScene()?.stepSim(dt);
          } else if (gameStore.phase === "surface" && game.scene.isActive("SurfaceScene")) {
            getSurfaceScene()?.stepSim(dt);
          } else if (gameStore.phase === "tidal" && game.scene.isActive("TidalScene")) {
            getTidalScene()?.stepSim(dt);
          }
        }
      },
      pause() {
        game.loop.sleep();
      },
      resume() {
        game.loop.wake();
      },
      startMission,
      switchPhase,
      dismissModal() {
        ui.closeModal();
      },
      launchBinary(angleDeg, speed) {
        const cap = getCaptureScene();
        if (!cap) return;
        if (typeof angleDeg === "number" && typeof speed === "number") {
          cap.setAimParams(angleDeg, speed);
          ui.syncCaptureSliders(angleDeg, speed);
        }
        cap.launchBinary();
      },
      runTidalProjection() {
        getTidalScene()?.startProjection();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTA3aVYyNS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2FwdHVyZVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3N0b3JlLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3VyZmFjZVNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGlkYWxTY2VuZS50cyIsICIuLi9zcmMvY29udGVudC50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IENhcHR1cmVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NhcHR1cmVTY2VuZSc7XG5pbXBvcnQgeyBTdXJmYWNlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TdXJmYWNlU2NlbmUnO1xuaW1wb3J0IHsgVGlkYWxTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RpZGFsU2NlbmUnO1xuaW1wb3J0IHsgZ2FtZVN0b3JlIH0gZnJvbSAnLi9zdG9yZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIEdhbWVQaGFzZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgQGZvbnQtZmFjZSBmb250cyBzbyBQaGFzZXIgQ2FudmFzL1dlYkdMIHRleHQgcmVuZGVycyBjbGVhbmx5XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGF3YWl0IGdhbWVTdG9yZS5oeWRyYXRlKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwQjE1MzgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnKTtcbiAgICAgICAgZy5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFtCb290U2NlbmUsIENhcHR1cmVTY2VuZSwgU3VyZmFjZVNjZW5lLCBUaWRhbFNjZW5lXSxcbiAgfSk7XG5cbiAgY29uc3QgZ2V0Q2FwdHVyZVNjZW5lID0gKCkgPT4gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnQ2FwdHVyZVNjZW5lJykgYXMgQ2FwdHVyZVNjZW5lIHwgbnVsbDtcbiAgY29uc3QgZ2V0U3VyZmFjZVNjZW5lID0gKCkgPT4gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnU3VyZmFjZVNjZW5lJykgYXMgU3VyZmFjZVNjZW5lIHwgbnVsbDtcbiAgY29uc3QgZ2V0VGlkYWxTY2VuZSA9ICgpID0+IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1RpZGFsU2NlbmUnKSBhcyBUaWRhbFNjZW5lIHwgbnVsbDtcblxuICBjb25zdCBzY2VuZUtleUZvclBoYXNlID0gKHBoYXNlOiBHYW1lUGhhc2UpOiBzdHJpbmcgPT4ge1xuICAgIGlmIChwaGFzZSA9PT0gJ2NhcHR1cmUnKSByZXR1cm4gJ0NhcHR1cmVTY2VuZSc7XG4gICAgaWYgKHBoYXNlID09PSAnc3VyZmFjZScpIHJldHVybiAnU3VyZmFjZVNjZW5lJztcbiAgICByZXR1cm4gJ1RpZGFsU2NlbmUnO1xuICB9O1xuXG4gIGxldCB1aSE6IEdhbWVVSTtcblxuICBjb25zdCBzd2l0Y2hQaGFzZSA9IChwaGFzZTogR2FtZVBoYXNlKTogdm9pZCA9PiB7XG4gICAgY29uc3QgdGFyZ2V0S2V5ID0gc2NlbmVLZXlGb3JQaGFzZShwaGFzZSk7XG4gICAgY29uc3QgYWN0aXZlS2V5cyA9IFsnQ2FwdHVyZVNjZW5lJywgJ1N1cmZhY2VTY2VuZScsICdUaWRhbFNjZW5lJ107XG4gICAgZm9yIChjb25zdCBrIG9mIGFjdGl2ZUtleXMpIHtcbiAgICAgIGlmIChrICE9PSB0YXJnZXRLZXkgJiYgZ2FtZS5zY2VuZS5pc0FjdGl2ZShrKSkge1xuICAgICAgICBnYW1lLnNjZW5lLnN0b3Aoayk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghZ2FtZS5zY2VuZS5pc0FjdGl2ZSh0YXJnZXRLZXkpKSB7XG4gICAgICBnYW1lLnNjZW5lLnN0YXJ0KHRhcmdldEtleSk7XG4gICAgfVxuICAgIGdhbWVTdG9yZS5zZXRQaGFzZShwaGFzZSk7XG5cbiAgICBpZiAocGhhc2UgPT09ICdjYXB0dXJlJykge1xuICAgICAgZ2FtZVN0b3JlLnRyaWdnZXJDb25jZXB0T25jZSgnY2FwdHVyZV9pbnRybycpO1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdzdXJmYWNlJykge1xuICAgICAgZ2FtZVN0b3JlLnRyaWdnZXJDb25jZXB0T25jZSgnc3VyZmFjZV9pbnRybycpO1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICd0aWRhbCcpIHtcbiAgICAgIGdhbWVTdG9yZS50cmlnZ2VyQ29uY2VwdE9uY2UoJ3RpZGFsX2ludHJvJyk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHN0YXJ0TWlzc2lvbiA9ICgpOiB2b2lkID0+IHtcbiAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBnYW1lU3RvcmUuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdWkuc2hvd1RpdGxlKGZhbHNlKTtcbiAgICB1aS5yZW5kZXJQaGFzZVVJKGdhbWVTdG9yZS5waGFzZSk7XG5cbiAgICBpZiAoIWdhbWVTdG9yZS5zYXZlLnR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgICB1aS5zdGFydFR1dG9yaWFsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdhbWVTdG9yZS50cmlnZ2VyQ29uY2VwdE9uY2UoJ2NhcHR1cmVfaW50cm8nKTtcbiAgICB9XG4gIH07XG5cbiAgdWkgPSBuZXcgR2FtZVVJKHtcbiAgICBvblN0YXJ0TWlzc2lvbjogc3RhcnRNaXNzaW9uLFxuICAgIG9uU3dpdGNoUGhhc2U6IHN3aXRjaFBoYXNlLFxuICAgIG9uQ2FwdHVyZUFpbUNoYW5nZTogKGFuZ2xlRGVnLCBzcGVlZCkgPT4ge1xuICAgICAgZ2V0Q2FwdHVyZVNjZW5lKCk/LnNldEFpbVBhcmFtcyhhbmdsZURlZywgc3BlZWQpO1xuICAgIH0sXG4gICAgb25MYXVuY2hCaW5hcnk6ICgpID0+IHtcbiAgICAgIGdldENhcHR1cmVTY2VuZSgpPy5sYXVuY2hCaW5hcnkoKTtcbiAgICB9LFxuICAgIG9uUmVzZXRDYXB0dXJlOiAoKSA9PiB7XG4gICAgICBnZXRDYXB0dXJlU2NlbmUoKT8ucmVzZXRCaW5hcnkoKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlSGludDogKCkgPT4ge1xuICAgICAgcmV0dXJuIGdldENhcHR1cmVTY2VuZSgpPy50b2dnbGVIaW50KCkgPz8gZmFsc2U7XG4gICAgfSxcbiAgICBvblRvdWNoQm9vc3RDaGFuZ2U6IChoZWxkKSA9PiB7XG4gICAgICBjb25zdCBzID0gZ2V0U3VyZmFjZVNjZW5lKCk7XG4gICAgICBpZiAocykgcy50b3VjaEJvb3N0SGVsZCA9IGhlbGQ7XG4gICAgfSxcbiAgICBvblRpZGFsUGFyYW1zQ2hhbmdlOiAoZHJhZywgdGltZVNjYWxlKSA9PiB7XG4gICAgICBnZXRUaWRhbFNjZW5lKCk/LnNldFBhcmFtcyhkcmFnLCB0aW1lU2NhbGUpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVUaWRhbFJ1bjogKCkgPT4ge1xuICAgICAgcmV0dXJuIGdldFRpZGFsU2NlbmUoKT8udG9nZ2xlUnVubmluZygpID8/IGZhbHNlO1xuICAgIH0sXG4gICAgb25SZXNldFRpZGFsOiAoKSA9PiB7XG4gICAgICBnZXRUaWRhbFNjZW5lKCk/LnJlc2V0T3JiaXQoKTtcbiAgICB9LFxuICB9KTtcblxuICAvLyBTeW5jIHNsaWRlcnMgd2hlbiB1c2VyIGRyYWdzIGFpbSB2ZWN0b3IgZGlyZWN0bHkgb24gY2FudmFzXG4gIGdhbWVTdG9yZS5vbignc3RhdGVDaGFuZ2VkJywgKCkgPT4ge1xuICAgIGNvbnN0IGNhcCA9IGdldENhcHR1cmVTY2VuZSgpO1xuICAgIGlmIChjYXAgJiYgZ2FtZVN0b3JlLnBoYXNlID09PSAnY2FwdHVyZScpIHtcbiAgICAgIHVpLnN5bmNDYXB0dXJlU2xpZGVycyhjYXAuYW5nbGVEZWcsIGNhcC5sYXVuY2hTcGVlZCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKFNwYWNlL0VudGVyIHRvIGxhdW5jaCBpbiBQaGFzZSAxLCBFc2NhcGUgdG8gY2xvc2UgbW9kYWxzKVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ0VzY2FwZScgJiYgZ2FtZVN0b3JlLm1vZGFsT3Blbikge1xuICAgICAgdWkuY2xvc2VNb2RhbCgpO1xuICAgIH0gZWxzZSBpZiAoKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpICYmIGdhbWVTdG9yZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhZ2FtZVN0b3JlLm1vZGFsT3Blbikge1xuICAgICAgaWYgKGdhbWVTdG9yZS5waGFzZSA9PT0gJ2NhcHR1cmUnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZ2V0Q2FwdHVyZVNjZW5lKCk/LmxhdW5jaEJpbmFyeSgpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogZ2FtZVN0b3JlLnNjcmVlbixcbiAgICAgICAgcGhhc2U6IGdhbWVTdG9yZS5waGFzZSxcbiAgICAgICAgc2NvcmU6IGdhbWVTdG9yZS5zYXZlLnNjb3JlLFxuICAgICAgICBkYXRhUG9pbnRzOiBnYW1lU3RvcmUuc2F2ZS5kYXRhUG9pbnRzLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgaHVsbDogZ2FtZVN0b3JlLmh1bGwsXG4gICAgICAgIGVuZXJneTogZ2FtZVN0b3JlLmVuZXJneSxcbiAgICAgICAgc3RyZWFrc1NjYW5uZWQ6IGdhbWVTdG9yZS5zdHJlYWtzU2Nhbm5lZCxcbiAgICAgICAgc3RyZWFrc1RhcmdldDogZ2FtZVN0b3JlLnN0cmVha3NUYXJnZXQsXG4gICAgICAgIGNoYXB0ZXJzVW5sb2NrZWQ6IGdhbWVTdG9yZS5zYXZlLnVubG9ja2VkQ2hhcHRlcnMubGVuZ3RoLFxuICAgICAgICBjYXB0dXJlQ29tcGxldGVkOiBnYW1lU3RvcmUuc2F2ZS5jYXB0dXJlQ29tcGxldGVkLFxuICAgICAgICByb2NoZVJlYWNoZWQ6IGdhbWVTdG9yZS5zYXZlLnJvY2hlUmVhY2hlZCxcbiAgICAgICAgbW9kYWxPcGVuOiBnYW1lU3RvcmUubW9kYWxPcGVuLFxuICAgICAgICBwbGF5ZXI6IHsgLi4uZ2FtZVN0b3JlLnBsYXllclBvcyB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGlmIChnYW1lU3RvcmUucGhhc2UgPT09ICdjYXB0dXJlJyAmJiBnYW1lLnNjZW5lLmlzQWN0aXZlKCdDYXB0dXJlU2NlbmUnKSkge1xuICAgICAgICAgIGdldENhcHR1cmVTY2VuZSgpPy5zdGVwU2ltKGR0KTtcbiAgICAgICAgfSBlbHNlIGlmIChnYW1lU3RvcmUucGhhc2UgPT09ICdzdXJmYWNlJyAmJiBnYW1lLnNjZW5lLmlzQWN0aXZlKCdTdXJmYWNlU2NlbmUnKSkge1xuICAgICAgICAgIGdldFN1cmZhY2VTY2VuZSgpPy5zdGVwU2ltKGR0KTtcbiAgICAgICAgfSBlbHNlIGlmIChnYW1lU3RvcmUucGhhc2UgPT09ICd0aWRhbCcgJiYgZ2FtZS5zY2VuZS5pc0FjdGl2ZSgnVGlkYWxTY2VuZScpKSB7XG4gICAgICAgICAgZ2V0VGlkYWxTY2VuZSgpPy5zdGVwU2ltKGR0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLmxvb3Auc2xlZXAoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUubG9vcC53YWtlKCk7XG4gICAgfSxcbiAgICBzdGFydE1pc3Npb24sXG4gICAgc3dpdGNoUGhhc2UsXG4gICAgZGlzbWlzc01vZGFsKCkge1xuICAgICAgdWkuY2xvc2VNb2RhbCgpO1xuICAgIH0sXG4gICAgbGF1bmNoQmluYXJ5KGFuZ2xlRGVnPzogbnVtYmVyLCBzcGVlZD86IG51bWJlcikge1xuICAgICAgY29uc3QgY2FwID0gZ2V0Q2FwdHVyZVNjZW5lKCk7XG4gICAgICBpZiAoIWNhcCkgcmV0dXJuO1xuICAgICAgaWYgKHR5cGVvZiBhbmdsZURlZyA9PT0gJ251bWJlcicgJiYgdHlwZW9mIHNwZWVkID09PSAnbnVtYmVyJykge1xuICAgICAgICBjYXAuc2V0QWltUGFyYW1zKGFuZ2xlRGVnLCBzcGVlZCk7XG4gICAgICAgIHVpLnN5bmNDYXB0dXJlU2xpZGVycyhhbmdsZURlZywgc3BlZWQpO1xuICAgICAgfVxuICAgICAgY2FwLmxhdW5jaEJpbmFyeSgpO1xuICAgIH0sXG4gICAgcnVuVGlkYWxQcm9qZWN0aW9uKCkge1xuICAgICAgZ2V0VGlkYWxTY2VuZSgpPy5zdGFydFByb2plY3Rpb24oKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc2Nhbl9jaGltZSdcbiAgfCAnc2Nhbl9jb21wbGV0ZSdcbiAgfCAnaW9uX2Jvb3N0J1xuICB8ICdnZXlzZXJfYmxhc3QnXG4gIHwgJ2xhdW5jaCdcbiAgfCAnY2FwdHVyZV9zdWNjZXNzJ1xuICB8ICd1aV9jbGljaydcbiAgfCAncm9jaGVfc2hhdHRlcic7XG5cbmNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjYyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0cml0b25fc2ltX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBhbWJpZW50X3NwYWNlOiAnYXNzZXRzL2F1ZGlvL2FtYmllbnRfc3BhY2UubXAzJyxcbiAgICAgIHNjYW5fY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X3NjYW5fY2hpbWUud2F2JyxcbiAgICAgIHNjYW5fY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2Z4X3NjYW5fY29tcGxldGUud2F2JyxcbiAgICAgIGlvbl9ib29zdDogJ2Fzc2V0cy9hdWRpby9zZnhfaW9uX2Jvb3N0LndhdicsXG4gICAgICBnZXlzZXJfYmxhc3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2dleXNlcl9ibGFzdC53YXYnLFxuICAgICAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9sYXVuY2gud2F2JyxcbiAgICAgIGNhcHR1cmVfc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfY2FwdHVyZV9zdWNjZXNzLndhdicsXG4gICAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2JyxcbiAgICAgIHJvY2hlX3NoYXR0ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3JvY2hlX3NoYXR0ZXIud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2FtYmllbnRfc3BhY2UnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyOyBtaW5HYXBNcz86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVBdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BhY2VfY29iYWx0JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9jb2JhbHQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYW50YWxvdXBlX3RlcnJhaW4nLCAnYXNzZXRzL2JhY2tncm91bmRzL2NhbnRhbG91cGVfdGVycmFpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ25lcHR1bmUnLCAnYXNzZXRzL3Nwcml0ZXMvbmVwdHVuZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyaXRvbicsICdhc3NldHMvc3ByaXRlcy90cml0b24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0d2luX2R3YXJmJywgJ2Fzc2V0cy9zcHJpdGVzL3R3aW5fZHdhcmYucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvcmlnX21vb24nLCAnYXNzZXRzL3Nwcml0ZXMvb3JpZ19tb29uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvYmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZV9zYWlscycsICdhc3NldHMvc3ByaXRlcy9wcm9iZV9zYWlscy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dleXNlcl92ZW50JywgJ2Fzc2V0cy9zcHJpdGVzL2dleXNlcl92ZW50LnBuZycpO1xuXG4gICAgLy8gU3RhcnQgcHJlbG9hZGluZyBXZWJBdWRpbyB0cmFja3MgaW4gcGFyYWxsZWxcbiAgICB2b2lkIGdhbWVBdWRpby5wcmVsb2FkKCk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gRW5zdXJlIHNlYW1sZXNzIGhhcmR3YXJlIHJlcGVhdCBvbiB0aWxlYWJsZSB0ZXh0dXJlc1xuICAgIGNvbnN0IHRpbGVLZXlzID0gWydzcGFjZV9jb2JhbHQnLCAnY2FudGFsb3VwZV90ZXJyYWluJ107XG4gICAgZm9yIChjb25zdCBrZXkgb2YgdGlsZUtleXMpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuZ2V0KGtleSk7XG4gICAgICBjb25zdCBnbFRleCA9ICh0ZXg/LnNvdXJjZT8uWzBdIGFzIGFueSk/LmdsVGV4dHVyZTtcbiAgICAgIGlmIChnbFRleCkge1xuICAgICAgICBnbFRleC53cmFwUyA9IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQ7XG4gICAgICAgIGdsVGV4LndyYXBUID0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdDYXB0dXJlU2NlbmUnKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGdhbWVTdG9yZSB9IGZyb20gJy4uL3N0b3JlJztcblxuaW50ZXJmYWNlIE9yaWdNb29uIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBzY2F0dGVyZWQ6IGJvb2xlYW47XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB0cmFpbDogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9Pjtcbn1cblxuaW50ZXJmYWNlIFZlYzIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENhcHR1cmVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgb3JiaXRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhaWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbmVwdHVuZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cml0b24hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHdpbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsYWJlbE5lcHR1bmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbFRyaXRvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsVHdpbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsSGludCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgb3JpZ01vb25zOiBPcmlnTW9vbltdID0gW107XG5cbiAgLy8gTGF5b3V0IGNvb3JkaW5hdGVzICh2aXJ0dWFsIHdvcmxkIGNlbnRlcmVkIGF0IDAsMCwgbWFwcGVkIHRvIHNjcmVlbiBjZW50ZXIpXG4gIHByaXZhdGUgY2VudGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIHdvcmxkU2NhbGUgPSAxO1xuXG4gIC8vIFBoeXNpY3MgY29uc3RhbnRzICh2aXJ0dWFsIHdvcmxkIHVuaXRzKVxuICBwcml2YXRlIHJlYWRvbmx5IEdNID0gOTgwMDAwMDtcbiAgcHJpdmF0ZSByZWFkb25seSBuZXB0dW5lUmFkaXVzID0gNTY7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3Bhd25YID0gLTMyMDtcbiAgcHJpdmF0ZSByZWFkb25seSBzcGF3blkgPSAtMTQ1O1xuXG4gIC8vIFBsYXllciBjb250cm9sc1xuICBwdWJsaWMgYW5nbGVEZWcgPSAtMzI7XG4gIHB1YmxpYyBsYXVuY2hTcGVlZCA9IDI0ODtcbiAgcHVibGljIHNob3dIaW50ID0gZmFsc2U7XG5cbiAgLy8gU2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNpbU1vZGU6ICdhaW1pbmcnIHwgJ2FwcHJvYWNoaW5nJyB8ICdzcGxpdCcgfCAnY2FwdHVyZWQnIHwgJ2ZhaWxlZCcgPSAnYWltaW5nJztcbiAgcHJpdmF0ZSBwYWlyUG9zOiBWZWMyID0geyB4OiAtMzIwLCB5OiAtMTQ1IH07XG4gIHByaXZhdGUgcGFpclZlbDogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIHBhaXJTcGluID0gMDtcblxuICBwcml2YXRlIHRyaXRvblBvczogVmVjMiA9IHsgeDogLTMyMCwgeTogLTE0NSB9O1xuICBwcml2YXRlIHRyaXRvblZlbDogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIHR3aW5Qb3M6IFZlYzIgPSB7IHg6IC0zMjAsIHk6IC0xNDUgfTtcbiAgcHJpdmF0ZSB0d2luVmVsOiBWZWMyID0geyB4OiAwLCB5OiAwIH07XG5cbiAgcHJpdmF0ZSB0cml0b25UcmFpbDogVmVjMltdID0gW107XG4gIHByaXZhdGUgdHdpblRyYWlsOiBWZWMyW10gPSBbXTtcbiAgcHJpdmF0ZSBlbGFwc2VkU2luY2VTcGxpdCA9IDA7XG4gIHByaXZhdGUgb3JiaXRTd2VlcFJhZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRyaXRvbkFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDYXB0dXJlU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNpbU1vZGUgPSAnYWltaW5nJztcbiAgICB0aGlzLm9yaWdNb29ucyA9IFtdO1xuICAgIHRoaXMudHJpdG9uVHJhaWwgPSBbXTtcbiAgICB0aGlzLnR3aW5UcmFpbCA9IFtdO1xuICAgIHRoaXMuZWxhcHNlZFNpbmNlU3BsaXQgPSAwO1xuICAgIHRoaXMub3JiaXRTd2VlcFJhZCA9IDA7XG4gICAgdGhpcy5kcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnc3BhY2VfY29iYWx0Jykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMub3JiaXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMudHJhaWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgdGhpcy5uZXB0dW5lID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ25lcHR1bmUnKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnRyaXRvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0cml0b24nKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLnR3aW4gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndHdpbl9kd2FyZicpLnNldERlcHRoKDYpO1xuXG4gICAgY29uc3QgbW9vblNwZWNzID0gW1xuICAgICAgeyByYWRpdXM6IDExMiwgYW5nbGU6IDAuNCwgc3BlZWQ6IDAuOTIsIHNjYWxlOiAwLjA4NSB9LFxuICAgICAgeyByYWRpdXM6IDE1MiwgYW5nbGU6IDIuMSwgc3BlZWQ6IDAuNjgsIHNjYWxlOiAwLjA5NSB9LFxuICAgICAgeyByYWRpdXM6IDE5NiwgYW5nbGU6IDMuOSwgc3BlZWQ6IDAuNTIsIHNjYWxlOiAwLjA4IH0sXG4gICAgICB7IHJhZGl1czogMjQ0LCBhbmdsZTogNS40LCBzcGVlZDogMC40MSwgc2NhbGU6IDAuMSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBzcGVjIG9mIG1vb25TcGVjcykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29yaWdfbW9vbicpLnNldERlcHRoKDUpLnNldFNjYWxlKHNwZWMuc2NhbGUpO1xuICAgICAgdGhpcy5vcmlnTW9vbnMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcmFkaXVzOiBzcGVjLnJhZGl1cyxcbiAgICAgICAgYW5nbGU6IHNwZWMuYW5nbGUsXG4gICAgICAgIHNwZWVkOiBzcGVjLnNwZWVkLFxuICAgICAgICBzY2F0dGVyZWQ6IGZhbHNlLFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIHg6IE1hdGguY29zKHNwZWMuYW5nbGUpICogc3BlYy5yYWRpdXMsXG4gICAgICAgIHk6IE1hdGguc2luKHNwZWMuYW5nbGUpICogc3BlYy5yYWRpdXMsXG4gICAgICAgIHRyYWlsOiBbXSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNGM0Y4RkYnLFxuICAgICAgc3Ryb2tlOiAnIzA3MTEyQicsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfTtcblxuICAgIHRoaXMubGFiZWxOZXB0dW5lID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTkVQVFVORScsIHsgLi4ubGFiZWxTdHlsZSwgY29sb3I6ICcjMzhFOEZGJyB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5sYWJlbFRyaXRvbiA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1RSSVRPTicsIHsgLi4ubGFiZWxTdHlsZSwgY29sb3I6ICcjRkZEMUU4JyB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5sYWJlbFR3aW4gPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdUV0lOJywgeyAuLi5sYWJlbFN0eWxlLCBjb2xvcjogJyNCNkM5RTgnIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmxhYmVsSGludCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUkVUUk9HUkFERSBDQVBUVVJFIFpPTkUgXHUyMUJCJywgeyAuLi5sYWJlbFN0eWxlLCBmb250U2l6ZTogJzEycHgnLCBjb2xvcjogJyMzOEU4RkYnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIERpcmVjdCBjYW52YXMgZHJhZy10by1haW0gaW50ZXJhY3Rpb25cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltTW9kZSAhPT0gJ2FpbWluZycgfHwgZ2FtZVN0b3JlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IGdhbWVTdG9yZS5tb2RhbE9wZW4pIHJldHVybjtcbiAgICAgIGNvbnN0IHdvcmxkID0gdGhpcy5zY3JlZW5Ub1dvcmxkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHdvcmxkLngsIHdvcmxkLnksIHRoaXMuc3Bhd25YLCB0aGlzLnNwYXduWSk7XG4gICAgICBpZiAoZGlzdCA8IDE3MCkge1xuICAgICAgICB0aGlzLmRyYWdnaW5nQWltID0gdHJ1ZTtcbiAgICAgICAgdGhpcy51cGRhdGVBaW1Gcm9tUG9pbnRlcihwb2ludGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdBaW0gfHwgdGhpcy5zaW1Nb2RlICE9PSAnYWltaW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy51cGRhdGVBaW1Gcm9tUG9pbnRlcihwb2ludGVyKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVzZXRCaW5hcnkoKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KHcsIGgpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLmNlbnRlclggPSB3aWR0aCAqIDAuNTI7XG4gICAgdGhpcy5jZW50ZXJZID0gaGVpZ2h0ICogMC41O1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHdpZHRoIC8gODIwLCBoZWlnaHQgLyA1ODApO1xuICAgIHRoaXMud29ybGRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKG1pbkRpbSwgMC40MiwgMS4yNSk7XG5cbiAgICB0aGlzLm5lcHR1bmUuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkpO1xuICAgIHRoaXMubmVwdHVuZS5zZXREaXNwbGF5U2l6ZSh0aGlzLm5lcHR1bmVSYWRpdXMgKiAyLjEyICogdGhpcy53b3JsZFNjYWxlLCB0aGlzLm5lcHR1bmVSYWRpdXMgKiAyLjEyICogdGhpcy53b3JsZFNjYWxlKTtcbiAgICB0aGlzLmxhYmVsTmVwdHVuZS5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSArIHRoaXMubmVwdHVuZVJhZGl1cyAqIDEuMTggKiB0aGlzLndvcmxkU2NhbGUpO1xuXG4gICAgY29uc3QgdHJpdG9uUHggPSAzOCAqIHRoaXMud29ybGRTY2FsZTtcbiAgICB0aGlzLnRyaXRvbi5zZXREaXNwbGF5U2l6ZSh0cml0b25QeCwgdHJpdG9uUHgpO1xuICAgIGNvbnN0IHR3aW5QeCA9IDMzICogdGhpcy53b3JsZFNjYWxlO1xuICAgIHRoaXMudHdpbi5zZXREaXNwbGF5U2l6ZSh0d2luUHgsIHR3aW5QeCk7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5vcmlnTW9vbnMpIHtcbiAgICAgIGNvbnN0IHN6ID0gMjAgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgICBtLnNwcml0ZS5zZXREaXNwbGF5U2l6ZShzeiwgc3opO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgd29ybGRUb1NjcmVlbih3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuY2VudGVyWCArIHd4ICogdGhpcy53b3JsZFNjYWxlLFxuICAgICAgeTogdGhpcy5jZW50ZXJZICsgd3kgKiB0aGlzLndvcmxkU2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9Xb3JsZChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChzeCAtIHRoaXMuY2VudGVyWCkgLyB0aGlzLndvcmxkU2NhbGUsXG4gICAgICB5OiAoc3kgLSB0aGlzLmNlbnRlclkpIC8gdGhpcy53b3JsZFNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFpbUZyb21Qb2ludGVyKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgY29uc3Qgd29ybGQgPSB0aGlzLnNjcmVlblRvV29ybGQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGNvbnN0IGR4ID0gd29ybGQueCAtIHRoaXMuc3Bhd25YO1xuICAgIGNvbnN0IGR5ID0gd29ybGQueSAtIHRoaXMuc3Bhd25ZO1xuICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPCAxOCkgcmV0dXJuO1xuICAgIC8vIEJhc2UgZGlyZWN0aW9uIHBvaW50cyB0b3dhcmQgTmVwdHVuZSBmcm9tIHNwYXduXG4gICAgY29uc3QgYmFzZUFuZ2xlID0gTWF0aC5hdGFuMigtdGhpcy5zcGF3blksIC10aGlzLnNwYXduWCk7XG4gICAgY29uc3QgYWltQW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgbGV0IGRpZmZEZWcgPSBQaGFzZXIuTWF0aC5SYWRUb0RlZyhQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKGFpbUFuZ2xlIC0gYmFzZUFuZ2xlKSk7XG4gICAgZGlmZkRlZyA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoZGlmZkRlZyksIC01NSwgNTUpO1xuICAgIGNvbnN0IHNwZWVkID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5yb3VuZChNYXRoLmh5cG90KGR4LCBkeSkgKiAxLjQ1KSwgMTUwLCAzMTApO1xuICAgIHRoaXMuYW5nbGVEZWcgPSBkaWZmRGVnO1xuICAgIHRoaXMubGF1bmNoU3BlZWQgPSBzcGVlZDtcbiAgICBnYW1lU3RvcmUuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0QWltUGFyYW1zKGFuZ2xlRGVnOiBudW1iZXIsIHNwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuZ2xlRGVnID0gUGhhc2VyLk1hdGguQ2xhbXAoYW5nbGVEZWcsIC01NSwgNTUpO1xuICAgIHRoaXMubGF1bmNoU3BlZWQgPSBQaGFzZXIuTWF0aC5DbGFtcChzcGVlZCwgMTUwLCAzMTApO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUhpbnQoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zaG93SGludCA9ICF0aGlzLnNob3dIaW50O1xuICAgIHJldHVybiB0aGlzLnNob3dIaW50O1xuICB9XG5cbiAgcHVibGljIHJlc2V0QmluYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuc2ltTW9kZSA9ICdhaW1pbmcnO1xuICAgIHRoaXMucGFpclBvcyA9IHsgeDogdGhpcy5zcGF3blgsIHk6IHRoaXMuc3Bhd25ZIH07XG4gICAgdGhpcy5wYWlyVmVsID0geyB4OiAwLCB5OiAwIH07XG4gICAgdGhpcy50cml0b25UcmFpbCA9IFtdO1xuICAgIHRoaXMudHdpblRyYWlsID0gW107XG4gICAgdGhpcy5lbGFwc2VkU2luY2VTcGxpdCA9IDA7XG4gICAgdGhpcy5vcmJpdFN3ZWVwUmFkID0gMDtcblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm9yaWdNb29ucykge1xuICAgICAgbS5zY2F0dGVyZWQgPSBmYWxzZTtcbiAgICAgIG0udHJhaWwgPSBbXTtcbiAgICAgIG0ueCA9IE1hdGguY29zKG0uYW5nbGUpICogbS5yYWRpdXM7XG4gICAgICBtLnkgPSBNYXRoLnNpbihtLmFuZ2xlKSAqIG0ucmFkaXVzO1xuICAgIH1cblxuICAgIGdhbWVTdG9yZS5lbWl0KFxuICAgICAgJ2NhcHR1cmVTdGF0dXMnLFxuICAgICAgJ0FpbSB0aGUgS3VpcGVyIEJlbHQgYmluYXJ5IHBhaXIgcGFzdCBOZXB0dW5lXHUyMDE5cyBsb3dlciBzaWRlIHNvIFRyaXRvbiBnZXRzIGNhcHR1cmVkIGJhY2t3YXJkcyAoY2xvY2t3aXNlKSEnXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hCaW5hcnkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltTW9kZSA9PT0gJ2FwcHJvYWNoaW5nJyB8fCB0aGlzLnNpbU1vZGUgPT09ICdzcGxpdCcpIHJldHVybjtcbiAgICB0aGlzLnJlc2V0QmluYXJ5KCk7XG4gICAgY29uc3QgYmFzZUFuZ2xlID0gTWF0aC5hdGFuMigtdGhpcy5zcGF3blksIC10aGlzLnNwYXduWCk7XG4gICAgLy8gUG9zaXRpdmUgYW5nbGVEZWcgYWltcyBiZWxvdyBOZXB0dW5lIChyZXRyb2dyYWRlIGNsb2Nrd2lzZSBzaWRlKVxuICAgIC8vIFdhaXQ6IGxldCdzIGNoZWNrIHNpZ24hIFNwYXduIGlzICgtMzIwLCAtMTQ1KS4gVmVjdG9yIHRvIE5lcHR1bmUgaXMgKCszMjAsICsxNDUpLCBhbmdsZSB+ICsyNC40IGRlZy5cbiAgICAvLyBUbyBwYXNzIEJFTE9XIE5lcHR1bmUgKHkgPiAwIHdoZW4geCB+IDApLCB3ZSB3YW50IGEgTU9SRSBQT1NJVElWRSBhbmdsZSAoKzE1XHUwMEIwIHRvICs0NVx1MDBCMCBvZmZzZXQ/IExldCdzIGNoZWNrISkuXG4gICAgLy8gQWN0dWFsbHkgbGV0J3MgY2hlY2s6IGF0ICgwLCArMTUwKSBtb3ZpbmcgcmlnaHQgKCt2eCwgMCk6IHJ4KnZ5IC0gcnkqdnggPSAwIC0gMTUwKnZ4IDwgMCAoQ09VTlRFUi1DTE9DS1dJU0UhKS5cbiAgICAvLyBBdCAoMCwgLTE1MCkgbW92aW5nIHJpZ2h0ICgrdngsIDApOiByeCp2eSAtIHJ5KnZ4ID0gMCAtICgtMTUwKSp2eCA+IDAgKENMT0NLV0lTRSA9IFJFVFJPR1JBREUhKS5cbiAgICAvLyBBSEEhIEdvb2QgdGhpbmcgd2UgY2hlY2tlZCB0aGUgbWF0aCFcbiAgICAvLyBQYXNzaW5nIEFCT1ZFIE5lcHR1bmUgKHkgPCAwKSB3aGlsZSBtb3ZpbmcgbGVmdC10by1yaWdodCAoK3Z4KSBjdXJ2ZXMgZG93bndhcmQgYXJvdW5kIHRoZSByaWdodCBzaWRlID0gQ0xPQ0tXSVNFIChSZXRyb2dyYWRlKSFcbiAgICAvLyBQYXNzaW5nIEJFTE9XIE5lcHR1bmUgKHkgPiAwKSB3aGlsZSBtb3ZpbmcgbGVmdC10by1yaWdodCAoK3Z4KSBjdXJ2ZXMgdXB3YXJkIGFyb3VuZCB0aGUgcmlnaHQgc2lkZSA9IENPVU5URVItQ0xPQ0tXSVNFIChQcm9ncmFkZSkhXG4gICAgLy8gU28gbmVnYXRpdmUgYW5nbGVEZWcgKC0yNFx1MDBCMCBkZWZhdWx0KSBhaW1zIEFCT1ZFIE5lcHR1bmUgXHUyMTkyIENMT0NLV0lTRSAoUmV0cm9ncmFkZSkhIFRoYXQgbWF0Y2hlcyBvdXIgZGVmYXVsdCBzbGlkZXIgdmFsdWUgLTI0XHUwMEIwIVxuICAgIGNvbnN0IGxhdW5jaFJhZCA9IGJhc2VBbmdsZSArIFBoYXNlci5NYXRoLkRlZ1RvUmFkKHRoaXMuYW5nbGVEZWcpO1xuICAgIHRoaXMucGFpclZlbCA9IHtcbiAgICAgIHg6IE1hdGguY29zKGxhdW5jaFJhZCkgKiB0aGlzLmxhdW5jaFNwZWVkLFxuICAgICAgeTogTWF0aC5zaW4obGF1bmNoUmFkKSAqIHRoaXMubGF1bmNoU3BlZWQsXG4gICAgfTtcbiAgICB0aGlzLnNpbU1vZGUgPSAnYXBwcm9hY2hpbmcnO1xuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdsYXVuY2gnKTtcbiAgICBnYW1lU3RvcmUuZW1pdCgnY2FwdHVyZVN0YXR1cycsICdCaW5hcnkgZHdhcmYtcGxhbmV0IHBhaXIgYXBwcm9hY2hpbmcgTmVwdHVuZVx1MjAxOXMgZ3Jhdml0eSB3ZWxsLi4uJyk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW0oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW0oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gNSAqIGR0O1xuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblkgKz0gMiAqIGR0O1xuICAgIHRoaXMubmVwdHVuZS5yb3RhdGlvbiArPSAwLjA1ICogZHQ7XG4gICAgdGhpcy5wYWlyU3BpbiArPSAyLjggKiBkdDtcblxuICAgIC8vIFVwZGF0ZSBOZXB0dW5lJ3Mgb3JpZ2luYWwgcHJvZ3JhZGUgbW9vbnMgKGNvdW50ZXItY2xvY2t3aXNlOiBhbmdsZSBkZWNyZWFzZXMgaW4gc2NyZWVuIGNvb3JkcylcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5vcmlnTW9vbnMpIHtcbiAgICAgIGlmICghbS5zY2F0dGVyZWQpIHtcbiAgICAgICAgbS5hbmdsZSAtPSBtLnNwZWVkICogZHQ7XG4gICAgICAgIG0ueCA9IE1hdGguY29zKG0uYW5nbGUpICogbS5yYWRpdXM7XG4gICAgICAgIG0ueSA9IE1hdGguc2luKG0uYW5nbGUpICogbS5yYWRpdXM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCByID0gTWF0aC5oeXBvdChtLngsIG0ueSk7XG4gICAgICAgIGlmIChyID4gMzUpIHtcbiAgICAgICAgICBjb25zdCBhY2MgPSAtdGhpcy5HTSAvIChyICogciAqIHIpO1xuICAgICAgICAgIG0udnggKz0gbS54ICogYWNjICogZHQ7XG4gICAgICAgICAgbS52eSArPSBtLnkgKiBhY2MgKiBkdDtcbiAgICAgICAgfVxuICAgICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgICBpZiAobS50cmFpbC5sZW5ndGggPT09IDAgfHwgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihtLnRyYWlsW20udHJhaWwubGVuZ3RoIC0gMV0ueCwgbS50cmFpbFttLnRyYWlsLmxlbmd0aCAtIDFdLnksIG0ueCwgbS55KSA+IDgpIHtcbiAgICAgICAgICBtLnRyYWlsLnB1c2goeyB4OiBtLngsIHk6IG0ueSB9KTtcbiAgICAgICAgICBpZiAobS50cmFpbC5sZW5ndGggPiA0MikgbS50cmFpbC5zaGlmdCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb25zdCBzcCA9IHRoaXMud29ybGRUb1NjcmVlbihtLngsIG0ueSk7XG4gICAgICBtLnNwcml0ZS5zZXRQb3NpdGlvbihzcC54LCBzcC55KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaW1Nb2RlID09PSAnYWltaW5nJykge1xuICAgICAgY29uc3Qgc2VwID0gMTk7XG4gICAgICB0aGlzLnRyaXRvblBvcyA9IHtcbiAgICAgICAgeDogdGhpcy5wYWlyUG9zLnggKyBNYXRoLmNvcyh0aGlzLnBhaXJTcGluKSAqIHNlcCxcbiAgICAgICAgeTogdGhpcy5wYWlyUG9zLnkgKyBNYXRoLnNpbih0aGlzLnBhaXJTcGluKSAqIHNlcCxcbiAgICAgIH07XG4gICAgICB0aGlzLnR3aW5Qb3MgPSB7XG4gICAgICAgIHg6IHRoaXMucGFpclBvcy54IC0gTWF0aC5jb3ModGhpcy5wYWlyU3BpbikgKiBzZXAsXG4gICAgICAgIHk6IHRoaXMucGFpclBvcy55IC0gTWF0aC5zaW4odGhpcy5wYWlyU3BpbikgKiBzZXAsXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW1Nb2RlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICBjb25zdCBzdWJTdGVwcyA9IDQ7XG4gICAgICBjb25zdCBoID0gZHQgLyBzdWJTdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3ViU3RlcHM7IGkrKykge1xuICAgICAgICBjb25zdCByID0gTWF0aC5oeXBvdCh0aGlzLnBhaXJQb3MueCwgdGhpcy5wYWlyUG9zLnkpO1xuICAgICAgICBpZiAociA8IHRoaXMubmVwdHVuZVJhZGl1cyArIDEyKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVGYWlsdXJlKCdDcmFzaCEgVGhlIGJpbmFyeSBwYWlyIHBsdW5nZWQgc3RyYWlnaHQgaW50byBOZXB0dW5lLiBBaW0gd2lkZXIgYXJvdW5kIHRoZSBwbGFuZXQhJyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYWNjID0gLXRoaXMuR00gLyAociAqIHIgKiByKTtcbiAgICAgICAgdGhpcy5wYWlyVmVsLnggKz0gdGhpcy5wYWlyUG9zLnggKiBhY2MgKiBoO1xuICAgICAgICB0aGlzLnBhaXJWZWwueSArPSB0aGlzLnBhaXJQb3MueSAqIGFjYyAqIGg7XG4gICAgICAgIHRoaXMucGFpclBvcy54ICs9IHRoaXMucGFpclZlbC54ICogaDtcbiAgICAgICAgdGhpcy5wYWlyUG9zLnkgKz0gdGhpcy5wYWlyVmVsLnkgKiBoO1xuXG4gICAgICAgIC8vIFRpZGFsIGRpc3J1cHRpb24gem9uZSB0cmlnZ2VycyBiaW5hcnkgc3BsaXQhXG4gICAgICAgIGlmIChyIDwgMTk4KSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQmluYXJ5U3BsaXQoKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBpZiAociA+IDY0MCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlRmFpbHVyZSgnTWlzc2VkIE5lcHR1bmUhIEFpbSBjbG9zZXIgdG93YXJkIHRoZSB1cHBlciBzaWRlIG9mIE5lcHR1bmUgc28gZ3Jhdml0eSBjYW4gcHVsbCB0aGUgYmluYXJ5IHBhaXIgaW4uJyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2VwID0gMTk7XG4gICAgICB0aGlzLnRyaXRvblBvcyA9IHtcbiAgICAgICAgeDogdGhpcy5wYWlyUG9zLnggKyBNYXRoLmNvcyh0aGlzLnBhaXJTcGluKSAqIHNlcCxcbiAgICAgICAgeTogdGhpcy5wYWlyUG9zLnkgKyBNYXRoLnNpbih0aGlzLnBhaXJTcGluKSAqIHNlcCxcbiAgICAgIH07XG4gICAgICB0aGlzLnR3aW5Qb3MgPSB7XG4gICAgICAgIHg6IHRoaXMucGFpclBvcy54IC0gTWF0aC5jb3ModGhpcy5wYWlyU3BpbikgKiBzZXAsXG4gICAgICAgIHk6IHRoaXMucGFpclBvcy55IC0gTWF0aC5zaW4odGhpcy5wYWlyU3BpbikgKiBzZXAsXG4gICAgICB9O1xuICAgICAgdGhpcy5wdXNoVHJhaWwodGhpcy50cml0b25UcmFpbCwgdGhpcy50cml0b25Qb3MsIDExMCk7XG4gICAgICB0aGlzLnB1c2hUcmFpbCh0aGlzLnR3aW5UcmFpbCwgdGhpcy50d2luUG9zLCA4MCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNpbU1vZGUgPT09ICdzcGxpdCcgfHwgdGhpcy5zaW1Nb2RlID09PSAnY2FwdHVyZWQnKSB7XG4gICAgICB0aGlzLmVsYXBzZWRTaW5jZVNwbGl0ICs9IGR0O1xuICAgICAgY29uc3Qgc3ViU3RlcHMgPSA0O1xuICAgICAgY29uc3QgaCA9IGR0IC8gc3ViU3RlcHM7XG5cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3ViU3RlcHM7IGkrKykge1xuICAgICAgICAvLyBUcml0b24gZ3Jhdml0eVxuICAgICAgICBjb25zdCBydCA9IE1hdGguaHlwb3QodGhpcy50cml0b25Qb3MueCwgdGhpcy50cml0b25Qb3MueSk7XG4gICAgICAgIGlmIChydCA8IHRoaXMubmVwdHVuZVJhZGl1cyArIDEwKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVGYWlsdXJlKCdUb28gY2xvc2UhIFRyaXRvbiBzcGlyYWxlZCBpbnRvIE5lcHR1bmVcdTIwMTlzIGF0bW9zcGhlcmUuIFRyeSBzbGlnaHRseSBoaWdoZXIgc3BlZWQgb3IgYSB3aWRlciBhbmdsZS4nKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhY2NUID0gLXRoaXMuR00gLyAocnQgKiBydCAqIHJ0KTtcbiAgICAgICAgdGhpcy50cml0b25WZWwueCArPSB0aGlzLnRyaXRvblBvcy54ICogYWNjVCAqIGg7XG4gICAgICAgIHRoaXMudHJpdG9uVmVsLnkgKz0gdGhpcy50cml0b25Qb3MueSAqIGFjY1QgKiBoO1xuICAgICAgICB0aGlzLnRyaXRvblBvcy54ICs9IHRoaXMudHJpdG9uVmVsLnggKiBoO1xuICAgICAgICB0aGlzLnRyaXRvblBvcy55ICs9IHRoaXMudHJpdG9uVmVsLnkgKiBoO1xuXG4gICAgICAgIC8vIFR3aW4gZ3Jhdml0eSAoZXNjYXBpbmcpXG4gICAgICAgIGNvbnN0IHJ3ID0gTWF0aC5oeXBvdCh0aGlzLnR3aW5Qb3MueCwgdGhpcy50d2luUG9zLnkpO1xuICAgICAgICBpZiAocncgPiAzMCAmJiBydyA8IDE0MDApIHtcbiAgICAgICAgICBjb25zdCBhY2NXID0gLXRoaXMuR00gLyAocncgKiBydyAqIHJ3KTtcbiAgICAgICAgICB0aGlzLnR3aW5WZWwueCArPSB0aGlzLnR3aW5Qb3MueCAqIGFjY1cgKiBoO1xuICAgICAgICAgIHRoaXMudHdpblZlbC55ICs9IHRoaXMudHdpblBvcy55ICogYWNjVyAqIGg7XG4gICAgICAgICAgdGhpcy50d2luUG9zLnggKz0gdGhpcy50d2luVmVsLnggKiBoO1xuICAgICAgICAgIHRoaXMudHdpblBvcy55ICs9IHRoaXMudHdpblZlbC55ICogaDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnB1c2hUcmFpbCh0aGlzLnRyaXRvblRyYWlsLCB0aGlzLnRyaXRvblBvcywgMTgwKTtcbiAgICAgIHRoaXMucHVzaFRyYWlsKHRoaXMudHdpblRyYWlsLCB0aGlzLnR3aW5Qb3MsIDExMCk7XG5cbiAgICAgIGlmICh0aGlzLnNpbU1vZGUgPT09ICdzcGxpdCcpIHtcbiAgICAgICAgY29uc3QgY3VyQW5nbGUgPSBNYXRoLmF0YW4yKHRoaXMudHJpdG9uUG9zLnksIHRoaXMudHJpdG9uUG9zLngpO1xuICAgICAgICBjb25zdCBkZWx0YUFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuV3JhcChjdXJBbmdsZSAtIHRoaXMubGFzdFRyaXRvbkFuZ2xlKTtcbiAgICAgICAgdGhpcy5sYXN0VHJpdG9uQW5nbGUgPSBjdXJBbmdsZTtcbiAgICAgICAgdGhpcy5vcmJpdFN3ZWVwUmFkICs9IGRlbHRhQW5nbGU7IC8vIFBvc2l0aXZlID0gY2xvY2t3aXNlID0gcmV0cm9ncmFkZVxuXG4gICAgICAgIGNvbnN0IHJ0ID0gTWF0aC5oeXBvdCh0aGlzLnRyaXRvblBvcy54LCB0aGlzLnRyaXRvblBvcy55KTtcbiAgICAgICAgY29uc3Qgc3BlZWRTcSA9IHRoaXMudHJpdG9uVmVsLnggKiB0aGlzLnRyaXRvblZlbC54ICsgdGhpcy50cml0b25WZWwueSAqIHRoaXMudHJpdG9uVmVsLnk7XG4gICAgICAgIGNvbnN0IGVuZXJneSA9IDAuNSAqIHNwZWVkU3EgLSB0aGlzLkdNIC8gcnQ7XG4gICAgICAgIGNvbnN0IGFuZ01vbSA9IHRoaXMudHJpdG9uUG9zLnggKiB0aGlzLnRyaXRvblZlbC55IC0gdGhpcy50cml0b25Qb3MueSAqIHRoaXMudHJpdG9uVmVsLng7XG5cbiAgICAgICAgaWYgKHJ0ID4gNTgwICYmIGVuZXJneSA+PSAwKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVGYWlsdXJlKCdUb28gZmFzdCEgQm90aCBkd2FyZiBwbGFuZXRzIGVzY2FwZWQgTmVwdHVuZVx1MjAxOXMgZ3Jhdml0eS4gTG93ZXIgdGhlIEVudHJ5IFNwZWVkIGFuZCB0cnkgYWdhaW4uJyk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5lbGFwc2VkU2luY2VTcGxpdCA+IDEuOCAmJiBhbmdNb20gPCAwICYmIGVuZXJneSA8IDApIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZUZhaWx1cmUoJ0NhcHR1cmVkIGZvcndhcmQgKHByb2dyYWRlKSEgUmVhbCBUcml0b24gb3JiaXRzIGJhY2t3YXJkcyAoY2xvY2t3aXNlKS4gQWltIGhpZ2hlciAobmVnYXRpdmUgYW5nbGUpIGFib3ZlIE5lcHR1bmUhJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoZW5lcmd5IDwgMCAmJiBhbmdNb20gPiAwICYmIHRoaXMub3JiaXRTd2VlcFJhZCA+IE1hdGguUEkgKiAxLjE1KSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVDYXB0dXJlU3VjY2VzcygpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNwcml0ZXMgJiBsYWJlbHNcbiAgICBjb25zdCB0cyA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLnRyaXRvblBvcy54LCB0aGlzLnRyaXRvblBvcy55KTtcbiAgICBjb25zdCB3cyA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLnR3aW5Qb3MueCwgdGhpcy50d2luUG9zLnkpO1xuICAgIHRoaXMudHJpdG9uLnNldFBvc2l0aW9uKHRzLngsIHRzLnkpO1xuICAgIHRoaXMudHdpbi5zZXRQb3NpdGlvbih3cy54LCB3cy55KTtcbiAgICB0aGlzLmxhYmVsVHJpdG9uLnNldFBvc2l0aW9uKHRzLngsIHRzLnkgLSAyNCAqIHRoaXMud29ybGRTY2FsZSk7XG4gICAgdGhpcy5sYWJlbFR3aW4uc2V0UG9zaXRpb24od3MueCwgd3MueSAtIDIyICogdGhpcy53b3JsZFNjYWxlKTtcbiAgICB0aGlzLmxhYmVsVHdpbi5zZXRWaXNpYmxlKE1hdGguaHlwb3QodGhpcy50d2luUG9zLngsIHRoaXMudHdpblBvcy55KSA8IDUyMCk7XG5cbiAgICBnYW1lU3RvcmUucGxheWVyUG9zID0ge1xuICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnRyaXRvblBvcy54KSxcbiAgICAgIHk6IE1hdGgucm91bmQodGhpcy50cml0b25Qb3MueSksXG4gICAgICB2eDogTWF0aC5yb3VuZCh0aGlzLnRyaXRvblZlbC54KSxcbiAgICAgIHZ5OiBNYXRoLnJvdW5kKHRoaXMudHJpdG9uVmVsLnkpLFxuICAgIH07XG5cbiAgICB0aGlzLnJlbmRlckd1aWRlc0FuZFRyYWlscygpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQmluYXJ5U3BsaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zaW1Nb2RlID0gJ3NwbGl0JztcbiAgICB0aGlzLmVsYXBzZWRTaW5jZVNwbGl0ID0gMDtcbiAgICB0aGlzLm9yYml0U3dlZXBSYWQgPSAwO1xuXG4gICAgLy8gUG9zaXRpb24gVHJpdG9uIHNsaWdodGx5IGNsb3NlciB0byBOZXB0dW5lIGFuZCBUd2luIHNsaWdodGx5IGZhcnRoZXJcbiAgICBjb25zdCByID0gTWF0aC5oeXBvdCh0aGlzLnBhaXJQb3MueCwgdGhpcy5wYWlyUG9zLnkpO1xuICAgIGNvbnN0IG54ID0gdGhpcy5wYWlyUG9zLnggLyByO1xuICAgIGNvbnN0IG55ID0gdGhpcy5wYWlyUG9zLnkgLyByO1xuXG4gICAgdGhpcy50cml0b25Qb3MgPSB7IHg6IHRoaXMucGFpclBvcy54IC0gbnggKiAxMiwgeTogdGhpcy5wYWlyUG9zLnkgLSBueSAqIDEyIH07XG4gICAgdGhpcy50d2luUG9zID0geyB4OiB0aGlzLnBhaXJQb3MueCArIG54ICogMTYsIHk6IHRoaXMucGFpclBvcy55ICsgbnkgKiAxNiB9O1xuXG4gICAgLy8gRW5lcmd5IGV4Y2hhbmdlOiBUd2luIHN0ZWFscyBraW5ldGljIGVuZXJneSBhbmQgZ2V0cyBmbHVuZyBvdXQ7IFRyaXRvbiBzbG93cyBkb3duIGludG8gcmV0cm9ncmFkZSBjYXB0dXJlIVxuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLnBhaXJWZWwueCwgdGhpcy5wYWlyVmVsLnkpO1xuICAgIGNvbnN0IHZ4VW5pdCA9IHRoaXMucGFpclZlbC54IC8gTWF0aC5tYXgoc3BlZWQsIDEpO1xuICAgIGNvbnN0IHZ5VW5pdCA9IHRoaXMucGFpclZlbC55IC8gTWF0aC5tYXgoc3BlZWQsIDEpO1xuXG4gICAgLy8gVGFuZ2VudGlhbCBkaXJlY3Rpb24gKGNsb2Nrd2lzZSBhcm91bmQgTmVwdHVuZSBpZiBwYXNzaW5nIGFib3ZlKVxuICAgIGNvbnN0IGFuZ01vbVNpZ24gPSB0aGlzLnBhaXJQb3MueCAqIHRoaXMucGFpclZlbC55IC0gdGhpcy5wYWlyUG9zLnkgKiB0aGlzLnBhaXJWZWwueCA+PSAwID8gMSA6IC0xO1xuICAgIGNvbnN0IHR4VW5pdCA9IC1ueSAqIGFuZ01vbVNpZ247XG4gICAgY29uc3QgdHlVbml0ID0gbnggKiBhbmdNb21TaWduO1xuXG4gICAgLy8gVHJpdG9uIGxvc2VzIH4yMiUgc3BlZWQgKHRyYW5zZmVycmVkIHRvIGl0cyB0d2luISkgYW5kIGRlZmxlY3RzIHNsaWdodGx5IHRhbmdlbnRpYWxseVxuICAgIGNvbnN0IHRyaXRvblNwZWVkID0gc3BlZWQgKiAwLjc4O1xuICAgIHRoaXMudHJpdG9uVmVsID0ge1xuICAgICAgeDogdnhVbml0ICogdHJpdG9uU3BlZWQgKiAwLjg1ICsgdHhVbml0ICogdHJpdG9uU3BlZWQgKiAwLjI1LFxuICAgICAgeTogdnlVbml0ICogdHJpdG9uU3BlZWQgKiAwLjg1ICsgdHlVbml0ICogdHJpdG9uU3BlZWQgKiAwLjI1LFxuICAgIH07XG5cbiAgICAvLyBUd2luIGdhaW5zICs1NSUgc3BlZWQgYW5kIHNsaW5nc2hvdHMgb3V0d2FyZFxuICAgIGNvbnN0IHR3aW5TcGVlZCA9IHNwZWVkICogMS41NTtcbiAgICB0aGlzLnR3aW5WZWwgPSB7XG4gICAgICB4OiB2eFVuaXQgKiB0d2luU3BlZWQgKyBueCAqIDg1LFxuICAgICAgeTogdnlVbml0ICogdHdpblNwZWVkICsgbnkgKiA4NSxcbiAgICB9O1xuXG4gICAgdGhpcy5sYXN0VHJpdG9uQW5nbGUgPSBNYXRoLmF0YW4yKHRoaXMudHJpdG9uUG9zLnksIHRoaXMudHJpdG9uUG9zLngpO1xuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdnZXlzZXJfYmxhc3QnLCB7IHZvbHVtZTogMC40NSwgcmF0ZTogMS4yNSB9KTtcbiAgICBnYW1lU3RvcmUuZW1pdCgnY2FwdHVyZVN0YXR1cycsICdHcmF2aXR5IHJpcHBlZCB0aGUgYmluYXJ5IHBhaXIgYXBhcnQhIFR3aW4gZWplY3RlZCBcdTIwMTQgd2F0Y2hpbmcgVHJpdG9uXHUyMDE5cyBvcmJpdC4uLicpO1xuXG4gICAgLy8gU2NhdHRlciBOZXB0dW5lJ3Mgb3JpZ2luYWwgbW9vbnMhXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMub3JpZ01vb25zKSB7XG4gICAgICBtLnNjYXR0ZXJlZCA9IHRydWU7XG4gICAgICBjb25zdCB0YW5nQW5nbGUgPSBtLmFuZ2xlIC0gTWF0aC5QSSAvIDI7XG4gICAgICBjb25zdCBiYXNlViA9IE1hdGguc3FydCh0aGlzLkdNIC8gbS5yYWRpdXMpO1xuICAgICAgY29uc3Qga2ljayA9IDEuMjUgKyBNYXRoLnJhbmRvbSgpICogMC40NTtcbiAgICAgIG0udnggPSBNYXRoLmNvcyh0YW5nQW5nbGUpICogYmFzZVYgKiBraWNrICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTA7XG4gICAgICBtLnZ5ID0gTWF0aC5zaW4odGFuZ0FuZ2xlKSAqIGJhc2VWICoga2ljayArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2FwdHVyZVN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5zaW1Nb2RlID0gJ2NhcHR1cmVkJztcbiAgICBnYW1lQXVkaW8ucGxheVNmeCgnY2FwdHVyZV9zdWNjZXNzJyk7XG5cbiAgICBjb25zdCBmaXJzdFRpbWUgPSAhZ2FtZVN0b3JlLnNhdmUuY2FwdHVyZUNvbXBsZXRlZDtcbiAgICBnYW1lU3RvcmUuc2F2ZS5jYXB0dXJlQ29tcGxldGVkID0gdHJ1ZTtcbiAgICBnYW1lU3RvcmUuYWRkUmV3YXJkKGZpcnN0VGltZSA/IDEwMCA6IDMwLCBmaXJzdFRpbWUgPyAyNTAgOiA4MCk7XG4gICAgZ2FtZVN0b3JlLnVubG9ja0NoYXB0ZXIoMSk7XG4gICAgZ2FtZVN0b3JlLmVtaXQoXG4gICAgICAnY2FwdHVyZVN0YXR1cycsXG4gICAgICAnUkVUUk9HUkFERSBDQVBUVVJFISBUcml0b24gbm93IG9yYml0cyBOZXB0dW5lIGJhY2t3YXJkcyB3aGlsZSBpdHMgdHdpbiBlc2NhcGVkICYgb3JpZ2luYWwgbW9vbnMgc2NhdHRlcmVkISBSZWFkeSBmb3IgUGhhc2UgMjogQ3J1c3QuJ1xuICAgICk7XG4gICAgZ2FtZVN0b3JlLmVtaXQoJ3RvYXN0JywgJ1JldHJvZ3JhZGUgQ2FwdHVyZSBBY2hpZXZlZCEgKzEwMCBEYXRhIFx1MjAyMiBQaGFzZSAyIFJlYWR5Jyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUZhaWx1cmUocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNpbU1vZGUgPSAnZmFpbGVkJztcbiAgICBnYW1lU3RvcmUuZW1pdCgnY2FwdHVyZVN0YXR1cycsIHJlYXNvbik7XG4gIH1cblxuICBwcml2YXRlIHB1c2hUcmFpbChhcnI6IFZlYzJbXSwgcDogVmVjMiwgbWF4TGVuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoYXJyLmxlbmd0aCA9PT0gMCB8fCBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGFyclthcnIubGVuZ3RoIC0gMV0ueCwgYXJyW2Fyci5sZW5ndGggLSAxXS55LCBwLngsIHAueSkgPiA2KSB7XG4gICAgICBhcnIucHVzaCh7IHg6IHAueCwgeTogcC55IH0pO1xuICAgICAgaWYgKGFyci5sZW5ndGggPiBtYXhMZW4pIGFyci5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR3VpZGVzQW5kVHJhaWxzKCk6IHZvaWQge1xuICAgIHRoaXMub3JiaXRHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRyYWlsR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgTmVwdHVuZSByaW5ncyAmIHByb2dyYWRlIG1vb24gcmluZ3NcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5vcmlnTW9vbnMpIHtcbiAgICAgIHRoaXMub3JiaXRHZngubGluZVN0eWxlKDEsIDB4MzhlOGZmLCBtLnNjYXR0ZXJlZCA/IDAuMDggOiAwLjIpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5zdHJva2VDaXJjbGUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIG0ucmFkaXVzICogdGhpcy53b3JsZFNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBTd2VldCBzcG90IHJldHJvZ3JhZGUgem9uZSBndWlkZSAoc2hvd24gd2hlbiBIaW50IGlzIGFjdGl2ZSBvciB3aGlsZSBhaW1pbmcpXG4gICAgY29uc3QgaGludEFscGhhID0gdGhpcy5zaG93SGludCA/IDAuNTUgOiAwLjE2O1xuICAgIGNvbnN0IHpvbmVQb3MgPSB0aGlzLndvcmxkVG9TY3JlZW4oMCwgLTE1NSk7XG4gICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoMiwgMHgzOGU4ZmYsIGhpbnRBbHBoYSk7XG4gICAgdGhpcy5vcmJpdEdmeC5zdHJva2VDaXJjbGUoem9uZVBvcy54LCB6b25lUG9zLnksIDQ0ICogdGhpcy53b3JsZFNjYWxlKTtcbiAgICB0aGlzLmxhYmVsSGludC5zZXRWaXNpYmxlKHRoaXMuc2hvd0hpbnQgJiYgdGhpcy5zaW1Nb2RlID09PSAnYWltaW5nJyk7XG4gICAgdGhpcy5sYWJlbEhpbnQuc2V0UG9zaXRpb24oem9uZVBvcy54LCB6b25lUG9zLnkgLSA1MiAqIHRoaXMud29ybGRTY2FsZSk7XG5cbiAgICAvLyBQcmVkaWN0ZWQgYXBwcm9hY2ggdHJhamVjdG9yeSB3aGlsZSBhaW1pbmdcbiAgICBpZiAodGhpcy5zaW1Nb2RlID09PSAnYWltaW5nJykge1xuICAgICAgY29uc3QgYmFzZUFuZ2xlID0gTWF0aC5hdGFuMigtdGhpcy5zcGF3blksIC10aGlzLnNwYXduWCk7XG4gICAgICBjb25zdCBsYXVuY2hSYWQgPSBiYXNlQW5nbGUgKyBQaGFzZXIuTWF0aC5EZWdUb1JhZCh0aGlzLmFuZ2xlRGVnKTtcbiAgICAgIGxldCBweCA9IHRoaXMuc3Bhd25YO1xuICAgICAgbGV0IHB5ID0gdGhpcy5zcGF3blk7XG4gICAgICBsZXQgdnggPSBNYXRoLmNvcyhsYXVuY2hSYWQpICogdGhpcy5sYXVuY2hTcGVlZDtcbiAgICAgIGxldCB2eSA9IE1hdGguc2luKGxhdW5jaFJhZCkgKiB0aGlzLmxhdW5jaFNwZWVkO1xuXG4gICAgICAvLyBEcmF3IGFpbSB2ZWN0b3IgaGFuZGxlXG4gICAgICBjb25zdCBoYW5kbGVXb3JsZCA9IHtcbiAgICAgICAgeDogdGhpcy5zcGF3blggKyBNYXRoLmNvcyhsYXVuY2hSYWQpICogKHRoaXMubGF1bmNoU3BlZWQgLyAxLjQ1KSxcbiAgICAgICAgeTogdGhpcy5zcGF3blkgKyBNYXRoLnNpbihsYXVuY2hSYWQpICogKHRoaXMubGF1bmNoU3BlZWQgLyAxLjQ1KSxcbiAgICAgIH07XG4gICAgICBjb25zdCBzdGFydFMgPSB0aGlzLndvcmxkVG9TY3JlZW4odGhpcy5zcGF3blgsIHRoaXMuc3Bhd25ZKTtcbiAgICAgIGNvbnN0IGhhbmRsZVMgPSB0aGlzLndvcmxkVG9TY3JlZW4oaGFuZGxlV29ybGQueCwgaGFuZGxlV29ybGQueSk7XG5cbiAgICAgIHRoaXMub3JiaXRHZngubGluZVN0eWxlKDIuNSwgMHgzOGU4ZmYsIDAuODUpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMub3JiaXRHZngubW92ZVRvKHN0YXJ0Uy54LCBzdGFydFMueSk7XG4gICAgICB0aGlzLm9yYml0R2Z4LmxpbmVUbyhoYW5kbGVTLngsIGhhbmRsZVMueSk7XG4gICAgICB0aGlzLm9yYml0R2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgdGhpcy5vcmJpdEdmeC5maWxsU3R5bGUoMHgzOGU4ZmYsIDAuOTUpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5maWxsQ2lyY2xlKGhhbmRsZVMueCwgaGFuZGxlUy55LCA3ICogdGhpcy53b3JsZFNjYWxlKTtcblxuICAgICAgLy8gRG90dGVkIG9yYml0YWwgcHJldmlld1xuICAgICAgY29uc3QgZHRTdGVwID0gMC4wNDtcbiAgICAgIGZvciAobGV0IHN0ZXAgPSAwOyBzdGVwIDwgNTI7IHN0ZXArKykge1xuICAgICAgICBjb25zdCByID0gTWF0aC5oeXBvdChweCwgcHkpO1xuICAgICAgICBpZiAociA8IHRoaXMubmVwdHVuZVJhZGl1cyArIDgpIGJyZWFrO1xuICAgICAgICBjb25zdCBhY2MgPSAtdGhpcy5HTSAvIChyICogciAqIHIpO1xuICAgICAgICB2eCArPSBweCAqIGFjYyAqIGR0U3RlcDtcbiAgICAgICAgdnkgKz0gcHkgKiBhY2MgKiBkdFN0ZXA7XG4gICAgICAgIHB4ICs9IHZ4ICogZHRTdGVwO1xuICAgICAgICBweSArPSB2eSAqIGR0U3RlcDtcbiAgICAgICAgaWYgKHN0ZXAgJSAyID09PSAwKSB7XG4gICAgICAgICAgY29uc3Qgc3AgPSB0aGlzLndvcmxkVG9TY3JlZW4ocHgsIHB5KTtcbiAgICAgICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAuMTIsIDAuOCAtIHN0ZXAgKiAwLjAxNCk7XG4gICAgICAgICAgdGhpcy5vcmJpdEdmeC5maWxsU3R5bGUoMHhmZmQxZTgsIGFscGhhKTtcbiAgICAgICAgICB0aGlzLm9yYml0R2Z4LmZpbGxDaXJjbGUoc3AueCwgc3AueSwgMi41ICogdGhpcy53b3JsZFNjYWxlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgc2NhdHRlcmVkIG1vb24gdHJhaWxzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMub3JpZ01vb25zKSB7XG4gICAgICBpZiAobS50cmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICAgIHRoaXMudHJhaWxHZngubGluZVN0eWxlKDEuNSwgMHg3Y2I4ZmYsIDAuMzUpO1xuICAgICAgICB0aGlzLnRyYWlsR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjb25zdCBwMCA9IHRoaXMud29ybGRUb1NjcmVlbihtLnRyYWlsWzBdLngsIG0udHJhaWxbMF0ueSk7XG4gICAgICAgIHRoaXMudHJhaWxHZngubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IG0udHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBwaSA9IHRoaXMud29ybGRUb1NjcmVlbihtLnRyYWlsW2ldLngsIG0udHJhaWxbaV0ueSk7XG4gICAgICAgICAgdGhpcy50cmFpbEdmeC5saW5lVG8ocGkueCwgcGkueSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy50cmFpbEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBUd2luIGVzY2FwZSB0cmFpbFxuICAgIGlmICh0aGlzLnR3aW5UcmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICB0aGlzLnRyYWlsR2Z4LmxpbmVTdHlsZSgyLCAweGI2YzllOCwgMC41NSk7XG4gICAgICB0aGlzLnRyYWlsR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3QgcDAgPSB0aGlzLndvcmxkVG9TY3JlZW4odGhpcy50d2luVHJhaWxbMF0ueCwgdGhpcy50d2luVHJhaWxbMF0ueSk7XG4gICAgICB0aGlzLnRyYWlsR2Z4Lm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy50d2luVHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgcGkgPSB0aGlzLndvcmxkVG9TY3JlZW4odGhpcy50d2luVHJhaWxbaV0ueCwgdGhpcy50d2luVHJhaWxbaV0ueSk7XG4gICAgICAgIHRoaXMudHJhaWxHZngubGluZVRvKHBpLngsIHBpLnkpO1xuICAgICAgfVxuICAgICAgdGhpcy50cmFpbEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBUcml0b24gZ2xvd2luZyBmcm9zdHktcGluayArIGN5YW4gdHJhaWxcbiAgICBpZiAodGhpcy50cml0b25UcmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICB0aGlzLnRyYWlsR2Z4LmxpbmVTdHlsZSgzLCB0aGlzLnNpbU1vZGUgPT09ICdjYXB0dXJlZCcgPyAweDM4ZThmZiA6IDB4ZjRiOGQ0LCAwLjg4KTtcbiAgICAgIHRoaXMudHJhaWxHZnguYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCBwMCA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLnRyaXRvblRyYWlsWzBdLngsIHRoaXMudHJpdG9uVHJhaWxbMF0ueSk7XG4gICAgICB0aGlzLnRyYWlsR2Z4Lm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy50cml0b25UcmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwaSA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLnRyaXRvblRyYWlsW2ldLngsIHRoaXMudHJpdG9uVHJhaWxbaV0ueSk7XG4gICAgICAgIHRoaXMudHJhaWxHZngubGluZVRvKHBpLngsIHBpLnkpO1xuICAgICAgfVxuICAgICAgdGhpcy50cmFpbEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVQaGFzZSwgU2F2ZURhdGEsIFNjcmVlbk1vZGUsIFVwZ3JhZGVJdGVtIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBkYXRhUG9pbnRzOiA0MCwgLy8gU21hbGwgc3RhcnRlciBncmFudCBzbyBwbGF5ZXJzIHNlZSBMYWIgZWNvbm9teSBpbW1lZGlhdGVseVxuICBzY29yZTogMCxcbiAgaGlnaFNjb3JlOiAwLFxuICBjYXB0dXJlQ29tcGxldGVkOiBmYWxzZSxcbiAgc3RyZWFrc1NjYW5uZWRUb3RhbDogMCxcbiAgcm9jaGVSZWFjaGVkOiBmYWxzZSxcbiAgdW5sb2NrZWRDaGFwdGVyczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgdXBncmFkZXM6IHtcbiAgICBzZW5zb3JMZXZlbDogMCxcbiAgICBzb2xhckxldmVsOiAwLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBTdG9yZUV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbiAgcGhhc2VDaGFuZ2VkOiAocGhhc2U6IEdhbWVQaGFzZSkgPT4gdm9pZDtcbiAgY2hhcHRlclVubG9ja2VkOiAoY2hhcHRlcklkOiBudW1iZXIpID0+IHZvaWQ7XG4gIGNvbmNlcHRUcmlnZ2VyZWQ6IChjb25jZXB0SWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgdG9hc3Q6IChtZXNzYWdlOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHN1cmZhY2VUZWxlbWV0cnk6IChodWxsOiBudW1iZXIsIGVuZXJneTogbnVtYmVyLCBzdHJlYWtzOiBudW1iZXIsIHRhcmdldDogbnVtYmVyKSA9PiB2b2lkO1xuICBjYXB0dXJlU3RhdHVzOiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHRpZGFsVGVsZW1ldHJ5OiAoZGlzdGFuY2VLbTogbnVtYmVyLCB5ZWFyc0J5cjogbnVtYmVyLCBzdHJlc3NQY3Q6IG51bWJlciwgc2hhdHRlcmVkOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5jbGFzcyBHYW1lU3RvcmUgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U3RvcmVFdmVudHM+IHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwaGFzZTogR2FtZVBoYXNlID0gJ2NhcHR1cmUnO1xuICBwdWJsaWMgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHVibGljIG1vZGFsT3BlbiA9IGZhbHNlO1xuXG4gIC8vIExpdmUgdGVsZW1ldHJ5IGZvciBIVUQgKyB3aW5kb3cuZ2FtZS5zdGF0ZVxuICBwdWJsaWMgaHVsbCA9IDEwMDtcbiAgcHVibGljIGVuZXJneSA9IDEwMDtcbiAgcHVibGljIHN0cmVha3NTY2FubmVkID0gMDtcbiAgcHVibGljIHN0cmVha3NUYXJnZXQgPSA1O1xuICBwdWJsaWMgcGxheWVyUG9zID0geyB4OiAwLCB5OiAwLCB2eDogMCwgdnk6IDAgfTtcblxuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBhc3luYyBoeWRyYXRlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ3RyaXRvbl9zYXZlX3YxJywgREVGQVVMVF9TQVZFKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICBjb25zdCB1cGdyYWRlcyA9IHJhdy51cGdyYWRlcyAmJiB0eXBlb2YgcmF3LnVwZ3JhZGVzID09PSAnb2JqZWN0JyA/IHJhdy51cGdyYWRlcyA6IERFRkFVTFRfU0FWRS51cGdyYWRlcztcbiAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgIC4uLnJhdyxcbiAgICAgICAgZGF0YVBvaW50czogTnVtYmVyLmlzRmluaXRlKHJhdy5kYXRhUG9pbnRzKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuZGF0YVBvaW50cykpIDogREVGQVVMVF9TQVZFLmRhdGFQb2ludHMsXG4gICAgICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LnNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuc2NvcmUpKSA6IERFRkFVTFRfU0FWRS5zY29yZSxcbiAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogREVGQVVMVF9TQVZFLmhpZ2hTY29yZSxcbiAgICAgICAgc3RyZWFrc1NjYW5uZWRUb3RhbDogTnVtYmVyLmlzRmluaXRlKHJhdy5zdHJlYWtzU2Nhbm5lZFRvdGFsKVxuICAgICAgICAgID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5zdHJlYWtzU2Nhbm5lZFRvdGFsKSlcbiAgICAgICAgICA6IDAsXG4gICAgICAgIHVubG9ja2VkQ2hhcHRlcnM6IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkQ2hhcHRlcnMpID8gcmF3LnVubG9ja2VkQ2hhcHRlcnMuZmlsdGVyKE51bWJlci5pc0Zpbml0ZSkgOiBbXSxcbiAgICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gcmF3LnNlZW5Db25jZXB0cy5maWx0ZXIoKHMpID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJykgOiBbXSxcbiAgICAgICAgdXBncmFkZXM6IHtcbiAgICAgICAgICBzZW5zb3JMZXZlbDogTnVtYmVyLmlzRmluaXRlKHVwZ3JhZGVzLnNlbnNvckxldmVsKSA/IE1hdGgubWluKDIsIE1hdGgubWF4KDAsIE51bWJlcih1cGdyYWRlcy5zZW5zb3JMZXZlbCkpKSA6IDAsXG4gICAgICAgICAgc29sYXJMZXZlbDogTnVtYmVyLmlzRmluaXRlKHVwZ3JhZGVzLnNvbGFyTGV2ZWwpID8gTWF0aC5taW4oMiwgTWF0aC5tYXgoMCwgTnVtYmVyKHVwZ3JhZGVzLnNvbGFyTGV2ZWwpKSkgOiAwLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmUsIHtcbiAgICAgICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAgICAgIGtleTogJ3RyaXRvbl9zYXZlX3YxJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHBlcnNpc3QoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2F2ZS5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3RyaXRvbl9zYXZlX3YxJywgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHB1YmxpYyBhZGRSZXdhcmQoZGF0YTogbnVtYmVyLCBzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlLmRhdGFQb2ludHMgKz0gZGF0YTtcbiAgICB0aGlzLnNhdmUuc2NvcmUgKz0gc2NvcmU7XG4gICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2F2ZS5zY29yZSk7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tDaGFwdGVyKGNoYXB0ZXJJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2F2ZS51bmxvY2tlZENoYXB0ZXJzLmluY2x1ZGVzKGNoYXB0ZXJJZCkpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5zYXZlLnVubG9ja2VkQ2hhcHRlcnMucHVzaChjaGFwdGVySWQpO1xuICAgIHRoaXMuc2F2ZS51bmxvY2tlZENoYXB0ZXJzLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHRoaXMuZW1pdCgnY2hhcHRlclVubG9ja2VkJywgY2hhcHRlcklkKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ29uY2VwdE9uY2UoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0VHJpZ2dlcmVkJywgY29uY2VwdElkKTtcbiAgfVxuXG4gIHB1YmxpYyBwdXJjaGFzZVVwZ3JhZGUoaXRlbTogVXBncmFkZUl0ZW0pOiBib29sZWFuIHtcbiAgICBjb25zdCBjdXJyZW50ID0gdGhpcy5zYXZlLnVwZ3JhZGVzW2l0ZW0ua2V5XTtcbiAgICBpZiAoY3VycmVudCA+PSBpdGVtLmxldmVsIHx8IHRoaXMuc2F2ZS5kYXRhUG9pbnRzIDwgaXRlbS5jb3N0KSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuc2F2ZS5kYXRhUG9pbnRzIC09IGl0ZW0uY29zdDtcbiAgICB0aGlzLnNhdmUudXBncmFkZXNbaXRlbS5rZXldID0gaXRlbS5sZXZlbDtcbiAgICB0aGlzLnNhdmUuc2NvcmUgKz0gNzU7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYEVxdWlwcGVkICR7aXRlbS5uYW1lfSFgKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQaGFzZShwaGFzZTogR2FtZVBoYXNlKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9IHBoYXNlO1xuICAgIHRoaXMuZW1pdCgncGhhc2VDaGFuZ2VkJywgcGhhc2UpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NyZWVuKHNjcmVlbjogU2NyZWVuTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gc2NyZWVuO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVTdG9yZSA9IG5ldyBHYW1lU3RvcmUoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnYW1lU3RvcmUgfSBmcm9tICcuLi9zdG9yZSc7XG5cbmludGVyZmFjZSBHZXlzZXJTaXRlIHtcbiAgaWQ6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBoaWRkZW5VbnRpbE5lYXI6IGJvb2xlYW47XG4gIHNjYW5uZWQ6IGJvb2xlYW47XG4gIHNjYW5Qcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xXG4gIGN5Y2xlVGltZXI6IG51bWJlcjtcbiAgY3ljbGVQZXJpb2Q6IG51bWJlcjtcbiAgc3RhdGU6ICdkb3JtYW50JyB8ICd0ZWxlZ3JhcGgnIHwgJ2VydXB0aW5nJztcbiAgYmxhc3REaXJYOiBudW1iZXI7XG4gIGJsYXN0RGlyWTogbnVtYmVyO1xuICBibGFzdEhpdENvb2xkb3duOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBHYXNQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3VyZmFjZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSB0ZXJyYWluVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcm9iZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHdvcmxkU2l6ZSA9IDE4MDA7XG4gIHByaXZhdGUgcHJvYmVYID0gOTAwO1xuICBwcml2YXRlIHByb2JlWSA9IDkwMDtcbiAgcHJpdmF0ZSBwcm9iZVZ4ID0gMDtcbiAgcHJpdmF0ZSBwcm9iZVZ5ID0gMDtcbiAgcHJpdmF0ZSBwcm9iZUFuZ2xlID0gLU1hdGguUEkgLyAyO1xuXG4gIHByaXZhdGUgaHVsbCA9IDEwMDtcbiAgcHJpdmF0ZSBlbmVyZ3kgPSAxMDA7XG4gIHByaXZhdGUgc3RyZWFrc1NjYW5uZWQgPSAwO1xuICBwcml2YXRlIHJlYWRvbmx5IHN0cmVha3NUYXJnZXQgPSA1O1xuICBwcml2YXRlIGRhbWFnZUZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIGNoaW1lQ29vbGRvd24gPSAwO1xuXG4gIHByaXZhdGUgZ2V5c2VyczogR2V5c2VyU2l0ZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBHYXNQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5VyE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5QSE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5UyE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RCE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5U3BhY2UhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVNoaWZ0ITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcblxuICBwdWJsaWMgdG91Y2hCb29zdEhlbGQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyU3RlZXJBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyVGFyZ2V0WCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlclRhcmdldFkgPSAwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgdXBncmFkZUxpc3RlbmVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1N1cmZhY2VTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMucHJvYmVYID0gdGhpcy53b3JsZFNpemUgLyAyO1xuICAgIHRoaXMucHJvYmVZID0gdGhpcy53b3JsZFNpemUgLyAyO1xuICAgIHRoaXMucHJvYmVWeCA9IDA7XG4gICAgdGhpcy5wcm9iZVZ5ID0gMDtcbiAgICB0aGlzLnByb2JlQW5nbGUgPSAtTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5odWxsID0gMTAwO1xuICAgIHRoaXMuZW5lcmd5ID0gMTAwO1xuICAgIHRoaXMuc3RyZWFrc1NjYW5uZWQgPSAwO1xuICAgIHRoaXMuZGFtYWdlRmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5jaGltZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLnRvdWNoQm9vc3RIZWxkID0gZmFsc2U7XG4gICAgdGhpcy5wb2ludGVyU3RlZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmdleXNlcnMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJvdW5kcygwLCAwLCB0aGlzLndvcmxkU2l6ZSwgdGhpcy53b3JsZFNpemUpO1xuXG4gICAgLy8gU2VhbWxlc3MgY2FudGFsb3VwZSBuaXRyb2dlbiBjcnVzdFxuICAgIHRoaXMudGVycmFpblRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy53b3JsZFNpemUsIHRoaXMud29ybGRTaXplLCAnY2FudGFsb3VwZV90ZXJyYWluJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC42NSwgMC42NSlcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIFNwYXduIDggbml0cm9nZW4gZ2V5c2VyIHNpdGVzIGFjcm9zcyB0aGUgY3J1c3RcbiAgICBjb25zdCBwbGFjZW1lbnRzID0gW1xuICAgICAgeyB4OiA2NDAsIHk6IDc0MCwgaGlkZGVuOiBmYWxzZSwgcGVyaW9kOiA1LjQsIG9mZnNldDogMS4yIH0sXG4gICAgICB7IHg6IDExODAsIHk6IDcyMCwgaGlkZGVuOiBmYWxzZSwgcGVyaW9kOiA2LjAsIG9mZnNldDogMy4xIH0sXG4gICAgICB7IHg6IDEyNDAsIHk6IDExMjAsIGhpZGRlbjogdHJ1ZSwgcGVyaW9kOiA1LjIsIG9mZnNldDogMC40IH0sXG4gICAgICB7IHg6IDYyMCwgeTogMTE0MCwgaGlkZGVuOiBmYWxzZSwgcGVyaW9kOiA1LjgsIG9mZnNldDogMi40IH0sXG4gICAgICB7IHg6IDkyMCwgeTogNTAwLCBoaWRkZW46IHRydWUsIHBlcmlvZDogNC45LCBvZmZzZXQ6IDQuMCB9LFxuICAgICAgeyB4OiAxNDYwLCB5OiA5MjAsIGhpZGRlbjogdHJ1ZSwgcGVyaW9kOiA1LjUsIG9mZnNldDogMS44IH0sXG4gICAgICB7IHg6IDQyMCwgeTogOTAwLCBoaWRkZW46IHRydWUsIHBlcmlvZDogNS4xLCBvZmZzZXQ6IDIuOSB9LFxuICAgICAgeyB4OiA5MjAsIHk6IDEzNjAsIGhpZGRlbjogZmFsc2UsIHBlcmlvZDogNi4yLCBvZmZzZXQ6IDAuOCB9LFxuICAgIF07XG5cbiAgICBwbGFjZW1lbnRzLmZvckVhY2goKHAsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgd2luZEFuZ2xlID0gLTAuMzUgKyAoaWR4ICUgMykgKiAwLjE0O1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHAueCwgcC55LCAnZ2V5c2VyX3ZlbnQnKVxuICAgICAgICAuc2V0RGVwdGgoMilcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDEwOCwgMTA4KVxuICAgICAgICAuc2V0Um90YXRpb24od2luZEFuZ2xlKTtcblxuICAgICAgdGhpcy5nZXlzZXJzLnB1c2goe1xuICAgICAgICBpZDogaWR4LFxuICAgICAgICB4OiBwLngsXG4gICAgICAgIHk6IHAueSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBoaWRkZW5VbnRpbE5lYXI6IHAuaGlkZGVuLFxuICAgICAgICBzY2FubmVkOiBmYWxzZSxcbiAgICAgICAgc2NhblByb2dyZXNzOiAwLFxuICAgICAgICBjeWNsZVRpbWVyOiBwLm9mZnNldCxcbiAgICAgICAgY3ljbGVQZXJpb2Q6IHAucGVyaW9kLFxuICAgICAgICBzdGF0ZTogJ2Rvcm1hbnQnLFxuICAgICAgICBibGFzdERpclg6IE1hdGguc2luKHdpbmRBbmdsZSksXG4gICAgICAgIGJsYXN0RGlyWTogLU1hdGguY29zKHdpbmRBbmdsZSksXG4gICAgICAgIGJsYXN0SGl0Q29vbGRvd246IDAsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gUHJvYmUgc3ByaXRlIChzd2FwcyB0byBwcm9iZV9zYWlscyB3aGVuIFNvbGFyIFNhaWxzIHVwZ3JhZGUgaXMgZXF1aXBwZWQpXG4gICAgdGhpcy5wcm9iZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMucHJvYmVYLCB0aGlzLnByb2JlWSwgJ3Byb2JlJykuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5zeW5jUHJvYmVUZXh0dXJlKCk7XG5cbiAgICAvLyBTY3JlZW4tc3BhY2UgcmFkYXIgSFVEIGdyYXBoaWNzIChzY3JvbGxGYWN0b3IgMClcbiAgICB0aGlzLmh1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc3RhcnRGb2xsb3codGhpcy5wcm9iZSwgdHJ1ZSwgMC4xMiwgMC4xMik7XG5cbiAgICAvLyBLZXlib2FyZCBiaW5kaW5nc1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5VyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKTtcbiAgICAgIHRoaXMua2V5QSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKTtcbiAgICAgIHRoaXMua2V5UyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKTtcbiAgICAgIHRoaXMua2V5RCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKTtcbiAgICAgIHRoaXMua2V5U3BhY2UgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgICAgdGhpcy5rZXlTaGlmdCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TSElGVCk7XG4gICAgfVxuXG4gICAgLy8gVG91Y2ggLyBwb2ludGVyIGRyYWctYW55d2hlcmUgc3RlZXJpbmdcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKGdhbWVTdG9yZS5tb2RhbE9wZW4pIHJldHVybjtcbiAgICAgIHRoaXMucG9pbnRlclN0ZWVyQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMucG9pbnRlclRhcmdldFggPSBwb2ludGVyLndvcmxkWDtcbiAgICAgIHRoaXMucG9pbnRlclRhcmdldFkgPSBwb2ludGVyLndvcmxkWTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJTdGVlckFjdGl2ZSkgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0WCA9IHBvaW50ZXIud29ybGRYO1xuICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0WSA9IHBvaW50ZXIud29ybGRZO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlclN0ZWVyQWN0aXZlID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVwZ3JhZGVMaXN0ZW5lciA9ICgpID0+IHtcbiAgICAgIHRoaXMuc3luY1Byb2JlVGV4dHVyZSgpO1xuICAgIH07XG4gICAgZ2FtZVN0b3JlLm9uKCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnVwZ3JhZGVMaXN0ZW5lcik7XG5cbiAgICB0aGlzLmFwcGx5TGF5b3V0KHcsIGgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIGlmICh0aGlzLnVwZ3JhZGVMaXN0ZW5lcikgZ2FtZVN0b3JlLm9mZignc3RhdGVDaGFuZ2VkJywgdGhpcy51cGdyYWRlTGlzdGVuZXIpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNQcm9iZVRleHR1cmUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFzU2FpbHMgPSBnYW1lU3RvcmUuc2F2ZS51cGdyYWRlcy5zb2xhckxldmVsID49IDE7XG4gICAgY29uc3Qga2V5ID0gaGFzU2FpbHMgPyAncHJvYmVfc2FpbHMnIDogJ3Byb2JlJztcbiAgICBpZiAodGhpcy5wcm9iZS50ZXh0dXJlLmtleSAhPT0ga2V5KSB7XG4gICAgICB0aGlzLnByb2JlLnNldFRleHR1cmUoa2V5KTtcbiAgICB9XG4gICAgLy8gS2VlcCBjb3JlIGh1bGwgMToxIHNjYWxlIChiYXNlIGJvZHkgaGVpZ2h0IDIyNXB4IHZzIHNhaWxzIGJvZHkgaGVpZ2h0IDE5OXB4IC0+IHJhdGlvIDEuMTMpXG4gICAgY29uc3QgYmFzZVNpemUgPSA3MjtcbiAgICBjb25zdCBkaXNwbGF5U2l6ZSA9IGhhc1NhaWxzID8gTWF0aC5yb3VuZChiYXNlU2l6ZSAqICgyMjUgLyAxOTkpKSA6IGJhc2VTaXplO1xuICAgIHRoaXMucHJvYmUuc2V0RGlzcGxheVNpemUoZGlzcGxheVNpemUsIGRpc3BsYXlTaXplKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB6b29tID0gd2lkdGggPCA1MjAgfHwgaGVpZ2h0IDwgNDIwID8gMC44NSA6IDEuMDtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKHpvb20pO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoZ2FtZVN0b3JlLm1vZGFsT3BlbikgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2Vuc29yTHZsID0gZ2FtZVN0b3JlLnNhdmUudXBncmFkZXMuc2Vuc29yTGV2ZWw7XG4gICAgY29uc3Qgc29sYXJMdmwgPSBnYW1lU3RvcmUuc2F2ZS51cGdyYWRlcy5zb2xhckxldmVsO1xuXG4gICAgLy8gMS4gR2F0aGVyIHN0ZWVyaW5nIGlucHV0IChrZXlib2FyZCArIGhhcmR3YXJlIGdhbWVwYWQgKyB0b3VjaCBkcmFnKVxuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duIHx8IHRoaXMua2V5QT8uaXNEb3duKSBpeCAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleUQ/LmlzRG93bikgaXggKz0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy5rZXlXPy5pc0Rvd24pIGl5IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlTPy5pc0Rvd24pIGl5ICs9IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgbGV0IHBhZEJvb3N0ID0gZmFsc2U7XG4gICAgaWYgKHBhZCkge1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzBdIHx8IDApID4gMC4yKSBpeCArPSBwYWQuYXhlc1swXTtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1sxXSB8fCAwKSA+IDAuMikgaXkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICBwYWRCb29zdCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbN10/LnByZXNzZWQpO1xuICAgIH1cblxuICAgIGlmIChpeCA9PT0gMCAmJiBpeSA9PT0gMCAmJiB0aGlzLnBvaW50ZXJTdGVlckFjdGl2ZSkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnBvaW50ZXJUYXJnZXRYIC0gdGhpcy5wcm9iZVg7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucG9pbnRlclRhcmdldFkgLSB0aGlzLnByb2JlWTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA+IDE4KSB7XG4gICAgICAgIGl4ID0gZHggLyBkaXN0O1xuICAgICAgICBpeSA9IGR5IC8gZGlzdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KGl4LCBpeSk7XG4gICAgaWYgKG1hZyA+IDEpIHtcbiAgICAgIGl4IC89IG1hZztcbiAgICAgIGl5IC89IG1hZztcbiAgICB9XG5cbiAgICAvLyAyLiBJb24gVGhydXN0ZXIgQm9vc3RcbiAgICBjb25zdCBib29zdFJlcXVlc3RlZCA9IEJvb2xlYW4odGhpcy5rZXlTcGFjZT8uaXNEb3duIHx8IHRoaXMua2V5U2hpZnQ/LmlzRG93biB8fCB0aGlzLnRvdWNoQm9vc3RIZWxkIHx8IHBhZEJvb3N0KTtcbiAgICBjb25zdCBpc0Jvb3N0aW5nID0gYm9vc3RSZXF1ZXN0ZWQgJiYgdGhpcy5lbmVyZ3kgPiA0O1xuXG4gICAgaWYgKGlzQm9vc3RpbmcpIHtcbiAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSAzNCAqIGR0KTtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdpb25fYm9vc3QnLCB7IHZvbHVtZTogMC4zMiwgbWluR2FwTXM6IDI2MCwgaml0dGVyOiAwLjA2IH0pO1xuICAgICAgLy8gU3Bhd24gZ2xvd2luZyBjeWFuIGlvbiBleGhhdXN0IHBhcnRpY2xlc1xuICAgICAgY29uc3QgcmVhclggPSB0aGlzLnByb2JlWCAtIE1hdGguY29zKHRoaXMucHJvYmVBbmdsZSkgKiAyODtcbiAgICAgIGNvbnN0IHJlYXJZID0gdGhpcy5wcm9iZVkgLSBNYXRoLnNpbih0aGlzLnByb2JlQW5nbGUpICogMjg7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGUoXG4gICAgICAgIHJlYXJYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgIHJlYXJZICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgIC1NYXRoLmNvcyh0aGlzLnByb2JlQW5nbGUpICogKDEyMCArIE1hdGgucmFuZG9tKCkgKiA4MCksXG4gICAgICAgIC1NYXRoLnNpbih0aGlzLnByb2JlQW5nbGUpICogKDEyMCArIE1hdGgucmFuZG9tKCkgKiA4MCksXG4gICAgICAgIDAuMzUsXG4gICAgICAgIDUsXG4gICAgICAgIDB4MzhlOGZmXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTb2xhciBTYWlscyBib29zdCBkaXN0YW50IHN1bmxpZ2h0IGhhcnZlc3RpbmchXG4gICAgICBjb25zdCByZWNoYXJnZVJhdGUgPSBzb2xhckx2bCA9PT0gMiA/IDMyIDogc29sYXJMdmwgPT09IDEgPyAyNSA6IDE1O1xuICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIHRoaXMuZW5lcmd5ICsgcmVjaGFyZ2VSYXRlICogZHQpO1xuICAgICAgaWYgKHNvbGFyTHZsID09PSAyICYmIHRoaXMuaHVsbCA8IDEwMCkge1xuICAgICAgICB0aGlzLmh1bGwgPSBNYXRoLm1pbigxMDAsIHRoaXMuaHVsbCArIDMuNSAqIGR0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB0aHJ1c3QgPSBpc0Jvb3N0aW5nID8gODQwIDogNDkwO1xuICAgIHRoaXMucHJvYmVWeCArPSBpeCAqIHRocnVzdCAqIGR0O1xuICAgIHRoaXMucHJvYmVWeSArPSBpeSAqIHRocnVzdCAqIGR0O1xuXG4gICAgLy8gR2VudGxlIG9yYml0YWwgZHJhZ1xuICAgIGNvbnN0IGRhbXAgPSBNYXRoLnBvdygwLjE0LCBkdCk7XG4gICAgdGhpcy5wcm9iZVZ4ICo9IGRhbXA7XG4gICAgdGhpcy5wcm9iZVZ5ICo9IGRhbXA7XG5cbiAgICBjb25zdCBtYXhTcGVlZCA9IGlzQm9vc3RpbmcgPyAzOTAgOiAyMzU7XG4gICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KHRoaXMucHJvYmVWeCwgdGhpcy5wcm9iZVZ5KTtcbiAgICBpZiAoc3BlZWQgPiBtYXhTcGVlZCkge1xuICAgICAgdGhpcy5wcm9iZVZ4ID0gKHRoaXMucHJvYmVWeCAvIHNwZWVkKSAqIG1heFNwZWVkO1xuICAgICAgdGhpcy5wcm9iZVZ5ID0gKHRoaXMucHJvYmVWeSAvIHNwZWVkKSAqIG1heFNwZWVkO1xuICAgIH1cblxuICAgIHRoaXMucHJvYmVYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wcm9iZVggKyB0aGlzLnByb2JlVnggKiBkdCwgNzAsIHRoaXMud29ybGRTaXplIC0gNzApO1xuICAgIHRoaXMucHJvYmVZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wcm9iZVkgKyB0aGlzLnByb2JlVnkgKiBkdCwgNzAsIHRoaXMud29ybGRTaXplIC0gNzApO1xuXG4gICAgaWYgKHNwZWVkID4gMTQpIHtcbiAgICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gTWF0aC5hdGFuMih0aGlzLnByb2JlVnksIHRoaXMucHJvYmVWeCk7XG4gICAgICB0aGlzLnByb2JlQW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5Sb3RhdGVUbyh0aGlzLnByb2JlQW5nbGUsIHRhcmdldEFuZ2xlLCA5LjUgKiBkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5wcm9iZS5zZXRQb3NpdGlvbih0aGlzLnByb2JlWCwgdGhpcy5wcm9iZVkpO1xuICAgIHRoaXMucHJvYmUuc2V0Um90YXRpb24odGhpcy5wcm9iZUFuZ2xlICsgTWF0aC5QSSAvIDIpO1xuXG4gICAgLy8gRGFtYWdlIGZsYXNoIGhhbmRsaW5nIChQaGFzZXIgNCBzYWZlIHRpbnQgbW9kZSlcbiAgICBpZiAodGhpcy5kYW1hZ2VGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5kYW1hZ2VGbGFzaFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZGFtYWdlRmxhc2hUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucHJvYmUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2hpbWVDb29sZG93biA+IDApIHRoaXMuY2hpbWVDb29sZG93biAtPSBkdDtcblxuICAgIC8vIDMuIFVwZGF0ZSBOaXRyb2dlbiBHZXlzZXJzICYgU2Nhbm5pbmdcbiAgICBjb25zdCBzY2FuUmFuZ2UgPSBzZW5zb3JMdmwgPj0gMSA/IDIyMCA6IDE2NTtcbiAgICBjb25zdCBzY2FuUmF0ZSA9IHNlbnNvckx2bCA+PSAyID8gMC45MiA6IDAuNjI7XG4gICAgY29uc3QgdGVsZWdyYXBoTGVhZCA9IHNlbnNvckx2bCA+PSAyID8gMi4xIDogMS41O1xuXG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2V5c2Vycykge1xuICAgICAgaWYgKGcuYmxhc3RIaXRDb29sZG93biA+IDApIGcuYmxhc3RIaXRDb29sZG93biAtPSBkdDtcbiAgICAgIGcuY3ljbGVUaW1lciA9IChnLmN5Y2xlVGltZXIgKyBkdCkgJSBnLmN5Y2xlUGVyaW9kO1xuXG4gICAgICBjb25zdCBlcnVwdFN0YXJ0ID0gZy5jeWNsZVBlcmlvZCAtIDEuMzU7XG4gICAgICBjb25zdCB0ZWxlZ3JhcGhTdGFydCA9IGVydXB0U3RhcnQgLSB0ZWxlZ3JhcGhMZWFkO1xuXG4gICAgICBjb25zdCBwcmV2U3RhdGUgPSBnLnN0YXRlO1xuICAgICAgaWYgKGcuY3ljbGVUaW1lciA+PSBlcnVwdFN0YXJ0KSB7XG4gICAgICAgIGcuc3RhdGUgPSAnZXJ1cHRpbmcnO1xuICAgICAgfSBlbHNlIGlmIChnLmN5Y2xlVGltZXIgPj0gdGVsZWdyYXBoU3RhcnQpIHtcbiAgICAgICAgZy5zdGF0ZSA9ICd0ZWxlZ3JhcGgnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZy5zdGF0ZSA9ICdkb3JtYW50JztcbiAgICAgIH1cblxuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9iZVgsIHRoaXMucHJvYmVZLCBnLngsIGcueSk7XG5cbiAgICAgIC8vIFZpc2liaWxpdHkgb2YgaGlkZGVuIHN0cmVha3MgKFNlbnNvciBBcnJheSByZXZlYWxzIGFsbCBmcm9tIGFmYXIhKVxuICAgICAgY29uc3QgcmV2ZWFsZWQgPSAhZy5oaWRkZW5VbnRpbE5lYXIgfHwgc2Vuc29yTHZsID49IDEgfHwgZy5zY2FubmVkIHx8IGRpc3QgPCAyNjA7XG4gICAgICBnLnNwcml0ZS5zZXRBbHBoYShyZXZlYWxlZCA/IChnLnNjYW5uZWQgPyAwLjU1IDogMC45NikgOiAwLjIyKTtcblxuICAgICAgLy8gRXJ1cHRpb24gYXVkaW8gJiBwYXJ0aWNsZXNcbiAgICAgIGlmIChnLnN0YXRlID09PSAnZXJ1cHRpbmcnKSB7XG4gICAgICAgIGlmIChwcmV2U3RhdGUgIT09ICdlcnVwdGluZycgJiYgZGlzdCA8IDUyMCkge1xuICAgICAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdnZXlzZXJfYmxhc3QnLCB7IHZvbHVtZTogTWF0aC5tYXgoMC4xNSwgMC41NSAtIGRpc3QgLyAxMDAwKSB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZyb3N0eSBuaXRyb2dlbiBwbHVtZSBwYXJ0aWNsZXNcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjcpIHtcbiAgICAgICAgICB0aGlzLnNwYXduUGFydGljbGUoXG4gICAgICAgICAgICBnLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCxcbiAgICAgICAgICAgIGcueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0LFxuICAgICAgICAgICAgZy5ibGFzdERpclggKiAxNDAgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMTAsXG4gICAgICAgICAgICBnLmJsYXN0RGlyWSAqIDE0MCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDExMCxcbiAgICAgICAgICAgIDAuNTUsXG4gICAgICAgICAgICA4ICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgICAgICBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMHhmZmQxZTggOiAweDM4ZThmZlxuICAgICAgICAgICk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFeHBhbmRpbmcgYmxhc3QgcmluZ1xuICAgICAgICBjb25zdCBibGFzdFByb2cgPSAoZy5jeWNsZVRpbWVyIC0gZXJ1cHRTdGFydCkgLyAxLjM1O1xuICAgICAgICBjb25zdCBibGFzdFIgPSAzNiArIGJsYXN0UHJvZyAqIDk1O1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgzLCAweGZmNmI5ZCwgMC44NSAqICgxIC0gYmxhc3RQcm9nKSk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGcueCwgZy55LCBibGFzdFIpO1xuXG4gICAgICAgIC8vIFB1c2ggcHJvYmUgb2ZmIGNvdXJzZSBpZiBjYXVnaHQgaW4gYWN0aXZlIG5pdHJvZ2VuIGJsYXN0IVxuICAgICAgICBpZiAoZGlzdCA8IDExOCkge1xuICAgICAgICAgIGNvbnN0IHB1c2hBbmdsZSA9IE1hdGguYXRhbjIodGhpcy5wcm9iZVkgLSBnLnksIHRoaXMucHJvYmVYIC0gZy54KTtcbiAgICAgICAgICBjb25zdCBwdXNoRm9yY2UgPSBpc0Jvb3N0aW5nID8gMjQwIDogNjIwO1xuICAgICAgICAgIHRoaXMucHJvYmVWeCArPSBNYXRoLmNvcyhwdXNoQW5nbGUpICogcHVzaEZvcmNlICogZHQ7XG4gICAgICAgICAgdGhpcy5wcm9iZVZ5ICs9IE1hdGguc2luKHB1c2hBbmdsZSkgKiBwdXNoRm9yY2UgKiBkdDtcblxuICAgICAgICAgIGlmIChnLmJsYXN0SGl0Q29vbGRvd24gPD0gMCkge1xuICAgICAgICAgICAgZy5ibGFzdEhpdENvb2xkb3duID0gMS4wO1xuICAgICAgICAgICAgY29uc3QgZG1nID0gaXNCb29zdGluZyA/IDUgOiAxNDtcbiAgICAgICAgICAgIHRoaXMuaHVsbCA9IE1hdGgubWF4KDAsIHRoaXMuaHVsbCAtIGRtZyk7XG4gICAgICAgICAgICB0aGlzLmRhbWFnZUZsYXNoVGltZXIgPSAwLjIyO1xuICAgICAgICAgICAgdGhpcy5wcm9iZS5zZXRUaW50KDB4ZmY2YjlkKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTUwLCAwLjAwOCk7XG4gICAgICAgICAgICBpZiAodGhpcy5odWxsIDw9IDApIHtcbiAgICAgICAgICAgICAgdGhpcy5odWxsID0gMTAwO1xuICAgICAgICAgICAgICBnYW1lU3RvcmUuZW1pdCgndG9hc3QnLCAnRW1lcmdlbmN5IFN0YWJpbGl6ZXJzIEVuZ2FnZWQhIEh1bGwgcmVzdG9yZWQgXHUyMDE0IHdhdGNoIGZvciBnZXlzZXIgd2FybmluZ3MuJyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGcuc3RhdGUgPT09ICd0ZWxlZ3JhcGgnICYmIHJldmVhbGVkKSB7XG4gICAgICAgIGNvbnN0IHRQcm9nID0gKGcuY3ljbGVUaW1lciAtIHRlbGVncmFwaFN0YXJ0KSAvIHRlbGVncmFwaExlYWQ7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIsIDB4ZmZjNDZiLCAwLjM1ICsgdFByb2cgKiAwLjU1KTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUoZy54LCBnLnksIDI2ICsgKDEgLSB0UHJvZykgKiA1Mik7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjYW5uaW5nIGRhcmsgbml0cm9nZW4gc3RyZWFrcyFcbiAgICAgIGlmICghZy5zY2FubmVkICYmIGRpc3QgPD0gc2NhblJhbmdlKSB7XG4gICAgICAgIGcuc2NhblByb2dyZXNzID0gTWF0aC5taW4oMSwgZy5zY2FuUHJvZ3Jlc3MgKyBzY2FuUmF0ZSAqIGR0KTtcblxuICAgICAgICAvLyBHbG93aW5nIGN5YW4gZGF0YSBzdHJlYW0gYmVhbSBiZXR3ZWVuIHByb2JlIGFuZCBnZXlzZXIgc3RyZWFrXG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMsIDB4MzhlOGZmLCAwLjg1KTtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8odGhpcy5wcm9iZVgsIHRoaXMucHJvYmVZKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8oZy54LCBnLnkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAvLyBEYXRhIHN0cmVhbSBwdWxzZSBkb3QgdHJhdmVsaW5nIGFsb25nIGJlYW1cbiAgICAgICAgY29uc3QgcHVsc2VUID0gKHRoaXMudGltZS5ub3cgJSA1MDApIC8gNTAwO1xuICAgICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihnLngsIHRoaXMucHJvYmVYLCBwdWxzZVQpO1xuICAgICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcihnLnksIHRoaXMucHJvYmVZLCBwdWxzZVQpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweDM4ZThmZiwgMSk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShweCwgcHksIDUpO1xuXG4gICAgICAgIC8vIFJhZGlhbCBzY2FuIHByb2dyZXNzIGFyYyBhcm91bmQgZ2V5c2VyXG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDQsIDB4MzhlOGZmLCAwLjk1KTtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5hcmMoZy54LCBnLnksIDUyLCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogZy5zY2FuUHJvZ3Jlc3MsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gU29mdCByZXNvbmFuY2UgY2hpbWVzIHdoaWxlIHNjYW5uaW5nXG4gICAgICAgIGlmICh0aGlzLmNoaW1lQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHRoaXMuY2hpbWVDb29sZG93biA9IDAuMzY7XG4gICAgICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3NjYW5fY2hpbWUnLCB7IHZvbHVtZTogMC40NSwgcmF0ZTogMC45MiArIGcuc2NhblByb2dyZXNzICogMC4zNSB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChnLnNjYW5Qcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZUdleXNlclNjYW4oZyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoIWcuc2Nhbm5lZCAmJiBnLnNjYW5Qcm9ncmVzcyA+IDApIHtcbiAgICAgICAgZy5zY2FuUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCBnLnNjYW5Qcm9ncmVzcyAtIDAuMTggKiBkdCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEhpZ2hsaWdodCB1bnNjYW5uZWQgcmV2ZWFsZWQgZ2V5c2VyIHdpdGggc3VidGxlIGN5YW4gcmluZ1xuICAgICAgaWYgKCFnLnNjYW5uZWQgJiYgcmV2ZWFsZWQpIHtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC4zOCk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGcueCwgZy55LCA0Nik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gVXBkYXRlICYgZHJhdyBnYXMvaW9uIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEgKiAwLjc4KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogKDAuNiArIDAuNSAqICgxIC0gYWxwaGEpKSk7XG4gICAgfVxuXG4gICAgLy8gNS4gU2NyZWVuLXNwYWNlIGRpcmVjdGlvbmFsIHJhZGFyIGFycm93cyB0byB1bnNjYW5uZWQgZ2V5c2Vyc1xuICAgIHRoaXMucmVuZGVyUmFkYXJQaW5ncyhzZW5zb3JMdmwpO1xuXG4gICAgLy8gNi4gU3luYyB0ZWxlbWV0cnlcbiAgICBnYW1lU3RvcmUucGxheWVyUG9zID0ge1xuICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnByb2JlWCksXG4gICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVZKSxcbiAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVWeCksXG4gICAgICB2eTogTWF0aC5yb3VuZCh0aGlzLnByb2JlVnkpLFxuICAgIH07XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlR2V5c2VyU2NhbihnOiBHZXlzZXJTaXRlKTogdm9pZCB7XG4gICAgZy5zY2FubmVkID0gdHJ1ZTtcbiAgICB0aGlzLnN0cmVha3NTY2FubmVkICs9IDE7XG4gICAgZ2FtZVN0b3JlLnNhdmUuc3RyZWFrc1NjYW5uZWRUb3RhbCArPSAxO1xuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdzY2FuX2NvbXBsZXRlJyk7XG5cbiAgICAvLyBCdXJzdCBjeWFuIHRlbGVtZXRyeSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDE0O1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKGcueCwgZy55LCBNYXRoLmNvcyhhKSAqIDExMCwgTWF0aC5zaW4oYSkgKiAxMTAsIDAuNTUsIDUsIDB4MzhlOGZmKTtcbiAgICB9XG5cbiAgICBnYW1lU3RvcmUuYWRkUmV3YXJkKDM1LCAxMjApO1xuXG4gICAgLy8gVW5sb2NrIGhpc3RvcmljYWwgY2hhcHRlcnMgb24gc2NhbiBtaWxlc3RvbmVzXG4gICAgaWYgKHRoaXMuc3RyZWFrc1NjYW5uZWQgPT09IDEpIHtcbiAgICAgIGdhbWVTdG9yZS51bmxvY2tDaGFwdGVyKDIpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdHJlYWtzU2Nhbm5lZCA9PT0gMykge1xuICAgICAgZ2FtZVN0b3JlLnVubG9ja0NoYXB0ZXIoMyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0cmVha3NTY2FubmVkID09PSA1KSB7XG4gICAgICBnYW1lU3RvcmUuYWRkUmV3YXJkKDYwLCAxODApO1xuICAgICAgZ2FtZVN0b3JlLnVubG9ja0NoYXB0ZXIoNCk7XG4gICAgICBnYW1lU3RvcmUuZW1pdCgndG9hc3QnLCAnU2VjdG9yIE1hcHBlZCAoNS81KSEgKzYwIEJvbnVzIERhdGEgXHUyMDIyIFZpc2l0IExhYiBvciBQaGFzZSAzOiBUaWRhbCBEb29tIScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnYW1lU3RvcmUuZW1pdCgndG9hc3QnLCBgTml0cm9nZW4gR2V5c2VyIFN0cmVhayBNYXBwZWQhICszNSBEYXRhICgke3RoaXMuc3RyZWFrc1NjYW5uZWR9LyR7dGhpcy5zdHJlYWtzVGFyZ2V0fSlgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJhZGFyUGluZ3Moc2Vuc29yTHZsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWluKGN4IC0gNDgsIHcgKiAwLjQyKTtcbiAgICBjb25zdCBwYWRZID0gTWF0aC5taW4oY3kgLSA5MiwgaCAqIDAuMzQpO1xuXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2V5c2Vycykge1xuICAgICAgaWYgKGcuc2Nhbm5lZCkgY29udGludWU7XG4gICAgICBpZiAoZy5oaWRkZW5VbnRpbE5lYXIgJiYgc2Vuc29yTHZsIDwgMSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHN4ID0gKGcueCAtIGNhbS5zY3JvbGxYKSAqIGNhbS56b29tO1xuICAgICAgY29uc3Qgc3kgPSAoZy55IC0gY2FtLnNjcm9sbFkpICogY2FtLnpvb207XG4gICAgICBpZiAoc3ggPiAzMCAmJiBzeCA8IHcgLSAzMCAmJiBzeSA+IDcwICYmIHN5IDwgaCAtIDgwKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHN5IC0gY3ksIHN4IC0gY3gpO1xuICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKGFuZ2xlKSAqIHBhZFg7XG4gICAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogcGFkWTtcblxuICAgICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MzhlOGZmLCAwLjg1KTtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxDaXJjbGUocHgsIHB5LCA1KTtcbiAgICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgyLCAweGZmZDFlOCwgMC44NSk7XG4gICAgICB0aGlzLmh1ZEdmeC5zdHJva2VDaXJjbGUocHgsIHB5LCA5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFydGljbGUoeDogbnVtYmVyLCB5OiBudW1iZXIsIHZ4OiBudW1iZXIsIHZ5OiBudW1iZXIsIGxpZmU6IG51bWJlciwgc2l6ZTogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGFydGljbGVzLmxlbmd0aCA+IDkwKSByZXR1cm47XG4gICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7IHgsIHksIHZ4LCB2eSwgbGlmZSwgbWF4TGlmZTogbGlmZSwgc2l6ZSwgY29sb3IgfSk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgZ2FtZVN0b3JlLmh1bGwgPSBNYXRoLnJvdW5kKHRoaXMuaHVsbCk7XG4gICAgZ2FtZVN0b3JlLmVuZXJneSA9IE1hdGgucm91bmQodGhpcy5lbmVyZ3kpO1xuICAgIGdhbWVTdG9yZS5zdHJlYWtzU2Nhbm5lZCA9IHRoaXMuc3RyZWFrc1NjYW5uZWQ7XG4gICAgZ2FtZVN0b3JlLnN0cmVha3NUYXJnZXQgPSB0aGlzLnN0cmVha3NUYXJnZXQ7XG4gICAgZ2FtZVN0b3JlLmVtaXQoJ3N1cmZhY2VUZWxlbWV0cnknLCBnYW1lU3RvcmUuaHVsbCwgZ2FtZVN0b3JlLmVuZXJneSwgdGhpcy5zdHJlYWtzU2Nhbm5lZCwgdGhpcy5zdHJlYWtzVGFyZ2V0KTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGdhbWVTdG9yZSB9IGZyb20gJy4uL3N0b3JlJztcblxuaW50ZXJmYWNlIFJpbmdTaGFyZCB7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBUaWRhbFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBnZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbmVwdHVuZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cml0b24hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBsYWJlbFJvY2hlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxUZWxlbWV0cnkhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgY2VudGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSB3b3JsZFNjYWxlID0gMTtcblxuICAvLyBPcmJpdGFsIHBhcmFtZXRlcnMgKG5vcm1hbGl6ZWQgdmlydHVhbCB1bml0cylcbiAgcHJpdmF0ZSByZWFkb25seSBuZXB0dW5lUmFkaXVzID0gNTg7XG4gIHByaXZhdGUgcmVhZG9ubHkgcm9jaGVSYWRpdXMgPSAxMTQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgaW5pdGlhbE9yYml0UmFkaXVzID0gMjQ4O1xuXG4gIHByaXZhdGUgb3JiaXRSYWRpdXMgPSAyNDg7XG4gIHByaXZhdGUgb3JiaXRBbmdsZSA9IC0wLjY7XG4gIHByaXZhdGUgeWVhcnNCeXIgPSAwOyAvLyBCaWxsaW9ucyBvZiB5ZWFycyBlbGFwc2VkICh0YXJnZXQgfjMuNiBCeXIgYXQgMS4weCBkcmFnKVxuICBwcml2YXRlIHNwaXJhbFRyYWlsOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgcmluZ1NoYXJkczogUmluZ1NoYXJkW10gPSBbXTtcblxuICBwdWJsaWMgcnVubmluZyA9IGZhbHNlO1xuICBwdWJsaWMgc2hhdHRlcmVkID0gZmFsc2U7XG4gIHB1YmxpYyB0aWRhbERyYWcgPSAxLjA7XG4gIHB1YmxpYyB0aW1lU2NhbGUgPSAxLjA7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGlkYWxTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMucnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2hhdHRlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5vcmJpdFJhZGl1cyA9IHRoaXMuaW5pdGlhbE9yYml0UmFkaXVzO1xuICAgIHRoaXMub3JiaXRBbmdsZSA9IC0wLjY7XG4gICAgdGhpcy55ZWFyc0J5ciA9IDA7XG4gICAgdGhpcy5zcGlyYWxUcmFpbCA9IFtdO1xuICAgIHRoaXMucmluZ1NoYXJkcyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnc3BhY2VfY29iYWx0Jykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLm5lcHR1bmUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbmVwdHVuZScpLnNldERlcHRoKDUpO1xuICAgIHRoaXMudHJpdG9uID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RyaXRvbicpLnNldERlcHRoKDYpO1xuXG4gICAgY29uc3QgdGV4dFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMzhFOEZGJyxcbiAgICAgIHN0cm9rZTogJyMwNzExMkInLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH07XG5cbiAgICB0aGlzLmxhYmVsUm9jaGUgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdST0NIRSBMSU1JVCAoNjAsMDAwIGttKScsIHsgLi4udGV4dFN0eWxlLCBjb2xvcjogJyNGRjZCOUQnIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDgpO1xuICAgIHRoaXMubGFiZWxUZWxlbWV0cnkgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHsgLi4udGV4dFN0eWxlLCBmb250U2l6ZTogJzE0cHgnLCBjb2xvcjogJyNGRkQxRTgnLCBhbGlnbjogJ2NlbnRlcicgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgdGhpcy5hcHBseUxheW91dCh3LCBoKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuY2VudGVyWCA9IHdpZHRoICogMC41O1xuICAgIHRoaXMuY2VudGVyWSA9IGhlaWdodCAqIDAuNDk7XG4gICAgdGhpcy53b3JsZFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4od2lkdGggLyA2ODAsIGhlaWdodCAvIDU2MCksIDAuNDYsIDEuMjUpO1xuXG4gICAgdGhpcy5uZXB0dW5lLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZKTtcbiAgICB0aGlzLm5lcHR1bmUuc2V0RGlzcGxheVNpemUodGhpcy5uZXB0dW5lUmFkaXVzICogMi4xICogdGhpcy53b3JsZFNjYWxlLCB0aGlzLm5lcHR1bmVSYWRpdXMgKiAyLjEgKiB0aGlzLndvcmxkU2NhbGUpO1xuXG4gICAgY29uc3QgdFNpemUgPSAzNiAqIHRoaXMud29ybGRTY2FsZTtcbiAgICB0aGlzLnRyaXRvbi5zZXREaXNwbGF5U2l6ZSh0U2l6ZSwgdFNpemUpO1xuXG4gICAgdGhpcy5sYWJlbFJvY2hlLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZIC0gKHRoaXMucm9jaGVSYWRpdXMgKyAxNikgKiB0aGlzLndvcmxkU2NhbGUpO1xuICAgIHRoaXMubGFiZWxUZWxlbWV0cnkuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgKyAodGhpcy5pbml0aWFsT3JiaXRSYWRpdXMgKyAyNCkgKiB0aGlzLndvcmxkU2NhbGUpO1xuICB9XG5cbiAgcHVibGljIHNldFBhcmFtcyh0aWRhbERyYWc6IG51bWJlciwgdGltZVNjYWxlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpZGFsRHJhZyA9IFBoYXNlci5NYXRoLkNsYW1wKHRpZGFsRHJhZywgMC40LCAyLjYpO1xuICAgIHRoaXMudGltZVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodGltZVNjYWxlLCAwLjUsIDQuMCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUnVubmluZygpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zaGF0dGVyZWQpIHtcbiAgICAgIHRoaXMucmVzZXRPcmJpdCgpO1xuICAgIH1cbiAgICB0aGlzLnJ1bm5pbmcgPSAhdGhpcy5ydW5uaW5nO1xuICAgIGlmICh0aGlzLnJ1bm5pbmcpIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdsYXVuY2gnLCB7IHJhdGU6IDAuOSB9KTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMucnVubmluZztcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFByb2plY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2hhdHRlcmVkKSB7XG4gICAgICB0aGlzLnJlc2V0T3JiaXQoKTtcbiAgICB9XG4gICAgdGhpcy5ydW5uaW5nID0gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldE9yYml0KCk6IHZvaWQge1xuICAgIHRoaXMucnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2hhdHRlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5vcmJpdFJhZGl1cyA9IHRoaXMuaW5pdGlhbE9yYml0UmFkaXVzO1xuICAgIHRoaXMub3JiaXRBbmdsZSA9IC0wLjY7XG4gICAgdGhpcy55ZWFyc0J5ciA9IDA7XG4gICAgdGhpcy5zcGlyYWxUcmFpbCA9IFtdO1xuICAgIHRoaXMucmluZ1NoYXJkcyA9IFtdO1xuICAgIHRoaXMudHJpdG9uLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW0oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW0oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gNCAqIGR0O1xuICAgIHRoaXMubmVwdHVuZS5yb3RhdGlvbiAtPSAwLjE0ICogZHQ7IC8vIE5lcHR1bmUgc3BpbnMgcHJvZ3JhZGUgKGNvdW50ZXItY2xvY2t3aXNlKVxuXG4gICAgaWYgKCF0aGlzLnNoYXR0ZXJlZCkge1xuICAgICAgLy8gVHJpdG9uIG9yYml0cyByZXRyb2dyYWRlIChjbG9ja3dpc2UgLT4gYW5nbGUgaW5jcmVhc2VzIGluIHNjcmVlbiBjb29yZHMpXG4gICAgICBjb25zdCBrZXBsZXJTcGVlZCA9IDEuMjUgKiBNYXRoLnBvdyh0aGlzLmluaXRpYWxPcmJpdFJhZGl1cyAvIE1hdGgubWF4KHRoaXMub3JiaXRSYWRpdXMsIDYwKSwgMS4zNSk7XG4gICAgICBjb25zdCBlZmZlY3RpdmVTcGVlZCA9IHRoaXMucnVubmluZyA/IGtlcGxlclNwZWVkICogKDEgKyB0aGlzLnRpbWVTY2FsZSAqIDAuNzUpIDoga2VwbGVyU3BlZWQgKiAwLjQ1O1xuICAgICAgdGhpcy5vcmJpdEFuZ2xlICs9IGVmZmVjdGl2ZVNwZWVkICogZHQ7XG5cbiAgICAgIGlmICh0aGlzLnJ1bm5pbmcpIHtcbiAgICAgICAgLy8gVGlkYWwgZGVjYXkgYWNjZWxlcmF0ZXMgYXMgVHJpdG9uIGdldHMgY2xvc2VyIHRvIE5lcHR1bmUgKGludmVyc2UgcG93ZXIgbGF3KVxuICAgICAgICBjb25zdCBwcm94aW1pdHlGYWN0b3IgPSBNYXRoLnBvdyh0aGlzLmluaXRpYWxPcmJpdFJhZGl1cyAvIE1hdGgubWF4KHRoaXMub3JiaXRSYWRpdXMsIDgwKSwgMS40NSk7XG4gICAgICAgIGNvbnN0IGRlY2F5UmF0ZSA9IDExLjUgKiB0aGlzLnRpZGFsRHJhZyAqIHRoaXMudGltZVNjYWxlICogcHJveGltaXR5RmFjdG9yO1xuICAgICAgICB0aGlzLm9yYml0UmFkaXVzID0gTWF0aC5tYXgodGhpcy5yb2NoZVJhZGl1cyAtIDIsIHRoaXMub3JiaXRSYWRpdXMgLSBkZWNheVJhdGUgKiBkdCk7XG4gICAgICAgIHRoaXMueWVhcnNCeXIgKz0gMC4zNiAqIHRoaXMudGltZVNjYWxlICogZHQ7XG5cbiAgICAgICAgY29uc3Qgd3ggPSBNYXRoLmNvcyh0aGlzLm9yYml0QW5nbGUpICogdGhpcy5vcmJpdFJhZGl1cztcbiAgICAgICAgY29uc3Qgd3kgPSBNYXRoLnNpbih0aGlzLm9yYml0QW5nbGUpICogdGhpcy5vcmJpdFJhZGl1cztcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHRoaXMuc3BpcmFsVHJhaWwubGVuZ3RoID09PSAwIHx8XG4gICAgICAgICAgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgICAgICAgIHRoaXMuc3BpcmFsVHJhaWxbdGhpcy5zcGlyYWxUcmFpbC5sZW5ndGggLSAxXS54LFxuICAgICAgICAgICAgdGhpcy5zcGlyYWxUcmFpbFt0aGlzLnNwaXJhbFRyYWlsLmxlbmd0aCAtIDFdLnksXG4gICAgICAgICAgICB3eCxcbiAgICAgICAgICAgIHd5XG4gICAgICAgICAgKSA+IDZcbiAgICAgICAgKSB7XG4gICAgICAgICAgdGhpcy5zcGlyYWxUcmFpbC5wdXNoKHsgeDogd3gsIHk6IHd5IH0pO1xuICAgICAgICAgIGlmICh0aGlzLnNwaXJhbFRyYWlsLmxlbmd0aCA+IDI2MCkgdGhpcy5zcGlyYWxUcmFpbC5zaGlmdCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMub3JiaXRSYWRpdXMgPD0gdGhpcy5yb2NoZVJhZGl1cykge1xuICAgICAgICAgIHRoaXMuc2hhdHRlckludG9SaW5ncygpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHR4ID0gdGhpcy5jZW50ZXJYICsgTWF0aC5jb3ModGhpcy5vcmJpdEFuZ2xlKSAqIHRoaXMub3JiaXRSYWRpdXMgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgICBjb25zdCB0eSA9IHRoaXMuY2VudGVyWSArIE1hdGguc2luKHRoaXMub3JiaXRBbmdsZSkgKiB0aGlzLm9yYml0UmFkaXVzICogdGhpcy53b3JsZFNjYWxlO1xuICAgICAgdGhpcy50cml0b24uc2V0UG9zaXRpb24odHgsIHR5KTtcbiAgICAgIHRoaXMudHJpdG9uLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAgIGdhbWVTdG9yZS5wbGF5ZXJQb3MgPSB7XG4gICAgICAgIHg6IE1hdGgucm91bmQoTWF0aC5jb3ModGhpcy5vcmJpdEFuZ2xlKSAqIHRoaXMub3JiaXRSYWRpdXMpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKE1hdGguc2luKHRoaXMub3JiaXRBbmdsZSkgKiB0aGlzLm9yYml0UmFkaXVzKSxcbiAgICAgICAgdng6IDAsXG4gICAgICAgIHZ5OiAwLFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMucmluZ1NoYXJkcykge1xuICAgICAgICBzLmFuZ2xlICs9IHMuc3BlZWQgKiBkdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlck9yYml0YWxEaWFncmFtKCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHNoYXR0ZXJJbnRvUmluZ3MoKTogdm9pZCB7XG4gICAgdGhpcy5zaGF0dGVyZWQgPSB0cnVlO1xuICAgIHRoaXMucnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMudHJpdG9uLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdyb2NoZV9zaGF0dGVyJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMzIwLCAwLjAxKTtcblxuICAgIC8vIFNwYXduIDE4MCBmcm9zdHktcGluayAmIGN5YW4gaWN5IHJpbmcgZnJhZ21lbnRzXG4gICAgdGhpcy5yaW5nU2hhcmRzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODA7IGkrKykge1xuICAgICAgY29uc3QgYmFuZCA9IHRoaXMucm9jaGVSYWRpdXMgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNDtcbiAgICAgIGNvbnN0IHNwcmVhZCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5yaW5nU2hhcmRzLnB1c2goe1xuICAgICAgICByYWRpdXM6IGJhbmQsXG4gICAgICAgIGFuZ2xlOiB0aGlzLm9yYml0QW5nbGUgKyBzcHJlYWQgKiAwLjI1ICsgKGkgLyAxODApICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAxLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNzUsXG4gICAgICAgIHNpemU6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjgsXG4gICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpIDwgMC42MiA/IDB4ZmZkMWU4IDogMHgzOGU4ZmYsXG4gICAgICAgIGFscGhhOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBmaXJzdFRpbWUgPSAhZ2FtZVN0b3JlLnNhdmUucm9jaGVSZWFjaGVkO1xuICAgIGdhbWVTdG9yZS5zYXZlLnJvY2hlUmVhY2hlZCA9IHRydWU7XG4gICAgZ2FtZVN0b3JlLmFkZFJld2FyZChmaXJzdFRpbWUgPyAxMjAgOiAzNSwgZmlyc3RUaW1lID8gMzAwIDogOTApO1xuICAgIGdhbWVTdG9yZS51bmxvY2tDaGFwdGVyKDUpO1xuICAgIGdhbWVTdG9yZS5lbWl0KCd0b2FzdCcsICdSb2NoZSBMaW1pdCBDcm9zc2VkISBUcml0b24gZm9ybWVkIGEgZGF6emxpbmcgbmV3IHJpbmcgc3lzdGVtIGFyb3VuZCBOZXB0dW5lIScpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJPcmJpdGFsRGlhZ3JhbSgpOiB2b2lkIHtcbiAgICB0aGlzLmdmeC5jbGVhcigpO1xuXG4gICAgLy8gSW5pdGlhbCBvcmJpdCByZWZlcmVuY2UgcmluZ1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgxLCAweDM4ZThmZiwgMC4yMik7XG4gICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCB0aGlzLmluaXRpYWxPcmJpdFJhZGl1cyAqIHRoaXMud29ybGRTY2FsZSk7XG5cbiAgICAvLyBHbG93aW5nIFJvY2hlIExpbWl0IGRhbmdlciByaW5nXG4gICAgdGhpcy5nZngubGluZVN0eWxlKDIuNSwgMHhmZjZiOWQsIDAuNzUpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZUNpcmNsZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgdGhpcy5yb2NoZVJhZGl1cyAqIHRoaXMud29ybGRTY2FsZSk7XG5cbiAgICAvLyBTcGlyYWwgZGVjYXkgdHJhaWxcbiAgICBpZiAodGhpcy5zcGlyYWxUcmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMi4yLCAweDM4ZThmZiwgMC43Mik7XG4gICAgICB0aGlzLmdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZ2Z4Lm1vdmVUbyhcbiAgICAgICAgdGhpcy5jZW50ZXJYICsgdGhpcy5zcGlyYWxUcmFpbFswXS54ICogdGhpcy53b3JsZFNjYWxlLFxuICAgICAgICB0aGlzLmNlbnRlclkgKyB0aGlzLnNwaXJhbFRyYWlsWzBdLnkgKiB0aGlzLndvcmxkU2NhbGVcbiAgICAgICk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMuc3BpcmFsVHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdGhpcy5nZngubGluZVRvKFxuICAgICAgICAgIHRoaXMuY2VudGVyWCArIHRoaXMuc3BpcmFsVHJhaWxbaV0ueCAqIHRoaXMud29ybGRTY2FsZSxcbiAgICAgICAgICB0aGlzLmNlbnRlclkgKyB0aGlzLnNwaXJhbFRyYWlsW2ldLnkgKiB0aGlzLndvcmxkU2NhbGVcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBUaWRhbCBkcmFnIHRldGhlciBhcmMgc2hvd2luZyBOZXB0dW5lJ3MgYmFja3dhcmQgdGlkYWwgYnVsZ2UgcHVsbGluZyBvbiBUcml0b25cbiAgICBpZiAoIXRoaXMuc2hhdHRlcmVkKSB7XG4gICAgICBjb25zdCB0eCA9IHRoaXMuY2VudGVyWCArIE1hdGguY29zKHRoaXMub3JiaXRBbmdsZSkgKiB0aGlzLm9yYml0UmFkaXVzICogdGhpcy53b3JsZFNjYWxlO1xuICAgICAgY29uc3QgdHkgPSB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbih0aGlzLm9yYml0QW5nbGUpICogdGhpcy5vcmJpdFJhZGl1cyAqIHRoaXMud29ybGRTY2FsZTtcbiAgICAgIGNvbnN0IGJ1bGdlQW5nbGUgPSB0aGlzLm9yYml0QW5nbGUgLSAwLjMyO1xuICAgICAgY29uc3QgYnggPSB0aGlzLmNlbnRlclggKyBNYXRoLmNvcyhidWxnZUFuZ2xlKSAqIHRoaXMubmVwdHVuZVJhZGl1cyAqIHRoaXMud29ybGRTY2FsZTtcbiAgICAgIGNvbnN0IGJ5ID0gdGhpcy5jZW50ZXJZICsgTWF0aC5zaW4oYnVsZ2VBbmdsZSkgKiB0aGlzLm5lcHR1bmVSYWRpdXMgKiB0aGlzLndvcmxkU2NhbGU7XG5cbiAgICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgyLCAweGY0YjhkNCwgMC40NSk7XG4gICAgICB0aGlzLmdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZ2Z4Lm1vdmVUbyhieCwgYnkpO1xuICAgICAgdGhpcy5nZngubGluZVRvKHR4LCB0eSk7XG4gICAgICB0aGlzLmdmeC5zdHJva2VQYXRoKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFJlbmRlciBuZXcgVHJpdG9uIHJpbmcgc3lzdGVtIVxuICAgICAgdGhpcy5nZngubGluZVN0eWxlKDE0ICogdGhpcy53b3JsZFNjYWxlLCAweGY0YjhkNCwgMC4xNik7XG4gICAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHRoaXMucm9jaGVSYWRpdXMgKiB0aGlzLndvcmxkU2NhbGUpO1xuXG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5yaW5nU2hhcmRzKSB7XG4gICAgICAgIGNvbnN0IHN4ID0gdGhpcy5jZW50ZXJYICsgTWF0aC5jb3Mocy5hbmdsZSkgKiBzLnJhZGl1cyAqIHRoaXMud29ybGRTY2FsZTtcbiAgICAgICAgY29uc3Qgc3kgPSB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihzLmFuZ2xlKSAqIHMucmFkaXVzICogdGhpcy53b3JsZFNjYWxlO1xuICAgICAgICB0aGlzLmdmeC5maWxsU3R5bGUocy5jb2xvciwgcy5hbHBoYSk7XG4gICAgICAgIHRoaXMuZ2Z4LmZpbGxDaXJjbGUoc3gsIHN5LCBzLnNpemUgKiB0aGlzLndvcmxkU2NhbGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW1pdFRlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBmcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAodGhpcy5vcmJpdFJhZGl1cyAtIHRoaXMucm9jaGVSYWRpdXMpIC8gKHRoaXMuaW5pdGlhbE9yYml0UmFkaXVzIC0gdGhpcy5yb2NoZVJhZGl1cyksXG4gICAgICAwLFxuICAgICAgMVxuICAgICk7XG4gICAgY29uc3QgZGlzdGFuY2VLbSA9IE1hdGgucm91bmQoNjAwMDAgKyBmcmFjICogKDM1NDc1OSAtIDYwMDAwKSk7XG4gICAgY29uc3Qgc3RyZXNzUGN0ID0gTWF0aC5yb3VuZCgoMSAtIGZyYWMpICogMTAwKTtcblxuICAgIGlmICh0aGlzLnNoYXR0ZXJlZCkge1xuICAgICAgdGhpcy5sYWJlbFRlbGVtZXRyeS5zZXRUZXh0KFxuICAgICAgICBgUklORyBTWVNURU0gRk9STUVEIFx1MjAyMiBFbGFwc2VkOiAke3RoaXMueWVhcnNCeXIudG9GaXhlZCgyKX0gQmlsbGlvbiBZZWFycyBcdTIwMjIgVGlkYWwgU3RyZXNzOiAxMDAlYFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYWJlbFRlbGVtZXRyeS5zZXRUZXh0KFxuICAgICAgICBgT3JiaXQgRGlzdGFuY2U6ICR7ZGlzdGFuY2VLbS50b0xvY2FsZVN0cmluZygpfSBrbSAgXHUyMDIyICBFbGFwc2VkOiAke3RoaXMueWVhcnNCeXIudG9GaXhlZCgyKX0gQnlyICBcdTIwMjIgIFRpZGFsIFN0cmVzczogJHtzdHJlc3NQY3R9JWBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgZ2FtZVN0b3JlLmVtaXQoJ3RpZGFsVGVsZW1ldHJ5JywgZGlzdGFuY2VLbSwgdGhpcy55ZWFyc0J5ciwgc3RyZXNzUGN0LCB0aGlzLnNoYXR0ZXJlZCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENoYXB0ZXJJbmZvLCBDb25jZXB0RGlhbG9nLCBHbG9zc2FyeVRlcm0sIFVwZ3JhZGVJdGVtIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogQXJyYXk8e1xuICBiYWRnZTogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIHRlcm06IHN0cmluZztcbiAgZGVmaW5pdGlvbjogc3RyaW5nO1xuICBjdGE6IHN0cmluZztcbn0+ID0gW1xuICB7XG4gICAgYmFkZ2U6ICdNaXNzaW9uIEJyaWVmaW5nIFx1MjAyMiBTdGVwIDEgb2YgMicsXG4gICAgdGl0bGU6ICdXZWxjb21lLCBBc3Ryb3BoeXNpY2lzdCEnLFxuICAgIGJvZHk6ICdNb3N0IGJpZyBtb29ucyBvcmJpdCBpbiB0aGUgc2FtZSBkaXJlY3Rpb24gdGhlaXIgcGxhbmV0IHNwaW5zLiBOb3QgVHJpdG9uISBUcml0b24gb3JiaXRzIE5lcHR1bmUgY29tcGxldGVseSBiYWNrd2FyZHMgXHUyMDE0IHByb3ZpbmcgTmVwdHVuZSBzdG9sZSBpdCBmcm9tIHRoZSBpY3kgS3VpcGVyIEJlbHQgYmV5b25kIFBsdXRvLicsXG4gICAgdGVybTogJ1JldHJvZ3JhZGUgT3JiaXQnLFxuICAgIGRlZmluaXRpb246ICdBbiBvcmJpdCB0aGF0IGdvZXMgYmFja3dhcmRzIGNvbXBhcmVkIHRvIHRoZSBkaXJlY3Rpb24gYSBwbGFuZXQgc3BpbnMuIEl0IGlzIGEgY29zbWljIGZpbmdlcnByaW50IG9mIGEgY2FwdHVyZWQgbW9vbiEnLFxuICAgIGN0YTogJ05leHQ6IEhvdyB0byBQbGF5IFx1MjE5MicsXG4gIH0sXG4gIHtcbiAgICBiYWRnZTogJ01pc3Npb24gQnJpZWZpbmcgXHUyMDIyIFN0ZXAgMiBvZiAyJyxcbiAgICB0aXRsZTogJ1lvdXIgMy1QaGFzZSBJbnZlc3RpZ2F0aW9uJyxcbiAgICBib2R5OiAnMSkgQmluYXJ5IENhcHR1cmU6IEFpbSBhIHR3aW4gZHdhcmYtcGxhbmV0IHBhaXIgcGFzdCBOZXB0dW5lIHNvIG9uZSB0d2luIChUcml0b24pIGdldHMgY2FwdHVyZWQgYmFja3dhcmRzIHdoaWxlIHRoZSBvdGhlciBpcyBmbHVuZyBhd2F5LiAyKSBDcnVzdCBNYXBwaW5nOiBQaWxvdCBhIHByb2JlIGFjcm9zcyBUcml0b25cdTIwMTlzIGNhbnRhbG91cGUgaWNlIHRvIHNjYW4gZGFyayBuaXRyb2dlbiBnZXlzZXIgc3RyZWFrcy4gMykgVGlkYWwgRG9vbTogVXBncmFkZSB5b3VyIHByb2JlIGluIHRoZSBMYWIgYW5kIHByb2plY3QgVHJpdG9uXHUyMDE5cyBpbndhcmQgc3BpcmFsIHRvIHRoZSBSb2NoZSBMaW1pdCEnLFxuICAgIHRlcm06ICdCaW5hcnkgUGFpcicsXG4gICAgZGVmaW5pdGlvbjogJ1R3byBzcGFjZSBvYmplY3RzIChsaWtlIHR3aW4gZHdhcmYgcGxhbmV0cykgb3JiaXRpbmcgZWFjaCBvdGhlciBhcyB0aGV5IHRyYXZlbCB0aHJvdWdoIHNwYWNlIHRvZ2V0aGVyLicsXG4gICAgY3RhOiAnU3RhcnQgUGhhc2UgMTogQ2FwdHVyZSEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfRElBTE9HUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdERpYWxvZz4gPSB7XG4gIGNhcHR1cmVfaW50cm86IHtcbiAgICBpZDogJ2NhcHR1cmVfaW50cm8nLFxuICAgIGJhZGdlOiAnUGhhc2UgMSBcdTIwMjIgR3Jhdml0YXRpb25hbCBDYXB0dXJlJyxcbiAgICB0aXRsZTogJ1N0ZWFsaW5nIGEgTW9vbiBmcm9tIGEgQmluYXJ5IFBhaXInLFxuICAgIGJvZHk6ICdBZGp1c3QgdGhlIEFwcHJvYWNoIEFuZ2xlIGFuZCBFbnRyeSBTcGVlZCAob3IgZHJhZyB0aGUgZ2xvd2luZyBjeWFuIGFpbSBoYW5kbGUpLCB0aGVuIHByZXNzIExhdW5jaCBCaW5hcnkuIEFpbSBvbiB0aGUgbG93ZXItcmlnaHQgc2lkZSBvZiBOZXB0dW5lIHNvIFRyaXRvbiBzd2luZ3MgaW50byBhIGNsb2Nrd2lzZSAoYmFja3dhcmRzKSBvcmJpdCEnLFxuICAgIHRlcm06ICdHcmF2aXRhdGlvbmFsIFNsaW5nc2hvdCcsXG4gICAgZGVmaW5pdGlvbjogJ1doZW4gYSBiaW5hcnkgcGFpciBwYXNzZXMgY2xvc2UgdG8gYSBnaWFudCBwbGFuZXQsIG9uZSB0d2luIGNhbiBzdGVhbCBleHRyYSBzcGVlZCBhbmQgZXNjYXBlIHdoaWxlIHRoZSBvdGhlciBsb3NlcyBzcGVlZCBhbmQgZ2V0cyB0cmFwcGVkIGluIG9yYml0LicsXG4gIH0sXG4gIHN1cmZhY2VfaW50cm86IHtcbiAgICBpZDogJ3N1cmZhY2VfaW50cm8nLFxuICAgIGJhZGdlOiAnUGhhc2UgMiBcdTIwMjIgVm95YWdlciAyIFN1cmZhY2UgTWFwcGluZycsXG4gICAgdGl0bGU6ICdQaWxvdCBPdmVyIFRyaXRvblx1MjAxOXMgQ2FudGFsb3VwZSBDcnVzdCcsXG4gICAgYm9keTogJ0ZseSB5b3VyIHJlc2VhcmNoIHByb2JlIGNsb3NlIHRvIHRoZSBkYXJrIG5pdHJvZ2VuIGdleXNlciBzdHJlYWtzIHRvIGxvY2sgb24gd2l0aCBhIGN5YW4gZGF0YSBzdHJlYW0uIFdhdGNoIG91dCBmb3IgYWN0aXZlIGdleXNlciBlcnVwdGlvbnMgXHUyMDE0IHRoZXkgYmxhc3QgdHVyYnVsZW50IGdhcyB0aGF0IHB1c2hlcyB5b3VyIHByb2JlIG9mZiBjb3Vyc2UhIFVzZSBJb24gVGhydXN0ZXJzIHRvIGJvb3N0IHNhZmVseSBwYXN0IGd1c3RzLicsXG4gICAgdGVybTogJ0NhbnRhbG91cGUgVGVycmFpbicsXG4gICAgZGVmaW5pdGlvbjogJ1dyaW5rbGVkLCBkaW1wbGVkIHBpbmsgbml0cm9nZW4gaWNlIG9uIFRyaXRvbiB0aGF0IGxvb2tzIGp1c3QgbGlrZSB0aGUgc2tpbiBvZiBhIGNhbnRhbG91cGUgbWVsb24sIHNoYXBlZCBieSBmcmVlemluZyBhbmQgdGhhd2luZyBpY3kgc2x1c2guJyxcbiAgfSxcbiAgbGFiX2ludHJvOiB7XG4gICAgaWQ6ICdsYWJfaW50cm8nLFxuICAgIGJhZGdlOiAnQXN0cm9waHlzaWNzIExhYiBcdTIwMjIgUmVhbC1Xb3JsZCBFbmdpbmVlcmluZycsXG4gICAgdGl0bGU6ICdEZWVwLVNwYWNlIFByb2JlIFVwZ3JhZGVzJyxcbiAgICBib2R5OiAnQXQgMzAgdGltZXMgRWFydGhcdTIwMTlzIGRpc3RhbmNlIGZyb20gdGhlIFN1biwgc3VubGlnaHQgaXMgOTAwIHRpbWVzIGZhaW50ZXIhIFNwZW5kIFJlc2VhcmNoIERhdGEgdG8gZXF1aXAgU2Vuc29yIEFycmF5cyAoZGV0ZWN0IGRpc3RhbnQgaGlkZGVuIGdleXNlcnMpIGFuZCB1bHRyYS13aWRlIFNvbGFyIFNhaWxzIChoYXJ2ZXN0IGZhaW50IHN1bmxpZ2h0IHRvIHJlY2hhcmdlIElvbiBUaHJ1c3RlcnMpLicsXG4gICAgdGVybTogJ0lvbiBUaHJ1c3RlcicsXG4gICAgZGVmaW5pdGlvbjogJ0EgcmVhbCBzcGFjZWNyYWZ0IGVuZ2luZSB0aGF0IGFjY2VsZXJhdGVzIGVsZWN0cmljYWxseSBjaGFyZ2VkIGdhcyBwYXJ0aWNsZXMgZm9yIGdlbnRsZSwgdWx0cmEtZWZmaWNpZW50IHRocnVzdCBpbiBkZWVwIHNwYWNlLicsXG4gIH0sXG4gIHRpZGFsX2ludHJvOiB7XG4gICAgaWQ6ICd0aWRhbF9pbnRybycsXG4gICAgYmFkZ2U6ICdQaGFzZSAzIFx1MjAyMiBPcmJpdGFsIEZhdGUgUHJvamVjdGlvbicsXG4gICAgdGl0bGU6ICdUcml0b25cdTIwMTlzIFNsb3cgSW53YXJkIFRpZGFsIERvb20nLFxuICAgIGJvZHk6ICdCZWNhdXNlIEVhcnRoXHUyMDE5cyBNb29uIG9yYml0cyBmb3J3YXJkLCB0aWRhbCBmb3JjZXMgc2xvd2x5IHB1c2ggaXQgYXdheS4gQmVjYXVzZSBUcml0b24gb3JiaXRzIGJhY2t3YXJkcywgTmVwdHVuZVx1MjAxOXMgZ3Jhdml0eSBwdWxscyBiYWNrd2FyZCBvbiBUcml0b24gXHUyMDE0IHNsb3dseSBkcmFnZ2luZyBpdCBpbndhcmQgdG93YXJkIHRoZSBnbG93aW5nIFJvY2hlIExpbWl0IScsXG4gICAgdGVybTogJ1JvY2hlIExpbWl0JyxcbiAgICBkZWZpbml0aW9uOiAnVGhlIGNsb3Nlc3QgZGlzdGFuY2UgYSBtb29uIGNhbiBnZXQgdG8gYSBwbGFuZXQgYmVmb3JlIHRoZSBwbGFuZXRcdTIwMTlzIGdyYXZpdHkgcHVsbHMgaGFyZGVyIG9uIHRoZSBtb29uXHUyMDE5cyBuZWFyIHNpZGUgdGhhbiBpdHMgZmFyIHNpZGUsIHRlYXJpbmcgaXQgaW50byBhIHJpbmchJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBISVNUT1JJQ0FMX0NIQVBURVJTOiBDaGFwdGVySW5mb1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdDaGFwdGVyIDE6IFRoZSBLdWlwZXIgQmVsdCBIZWlzdCcsXG4gICAgc3VidGl0bGU6ICdDYXB0dXJlZCB+NCBCaWxsaW9uIFllYXJzIEFnbycsXG4gICAgYm9keTogJ1RyaXRvbiBiZWdhbiBsaWZlIGFzIGEgUGx1dG8tbGlrZSB0d2luIGluIHRoZSBLdWlwZXIgQmVsdC4gV2hlbiB0aGUgYmluYXJ5IHBhaXIgd2FuZGVyZWQgdG9vIGNsb3NlIHRvIE5lcHR1bmUsIGdyYXZpdHkgcmlwcGVkIHRoZW0gYXBhcnQgXHUyMDE0IGZsaW5naW5nIFRyaXRvblx1MjAxOXMgdHdpbiBpbnRvIGRlZXAgc3BhY2UgYW5kIHRyYXBwaW5nIFRyaXRvbiBpbiBhIHdpbGQgYmFja3dhcmRzIG9yYml0IHRoYXQgc2NhdHRlcmVkIE5lcHR1bmVcdTIwMTlzIG9yaWdpbmFsIG1vb25zLicsXG4gICAga2V5VGVybTogJ0t1aXBlciBCZWx0JyxcbiAgICB0ZXJtRGVmaW5pdGlvbjogJ0EgZ2lhbnQgaWN5IHJpbmcgb2YgZHdhcmYgcGxhbmV0cyBhbmQgZnJvemVuIHdvcmxkcyBvcmJpdGluZyBiZXlvbmQgTmVwdHVuZSwgaW5jbHVkaW5nIFBsdXRvIGFuZCBUcml0b25cdTIwMTlzIGFuY2llbnQgZmFtaWx5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0NoYXB0ZXIgMjogVm95YWdlciAyXHUyMDE5cyAxOTg5IEZseWJ5JyxcbiAgICBzdWJ0aXRsZTogJ0ZpcnN0IENsb3NlLVVwIG9mIFRyaXRvbicsXG4gICAgYm9keTogJ0luIEF1Z3VzdCAxOTg5LCBOQVNBXHUyMDE5cyBWb3lhZ2VyIDIgYmVjYW1lIHRoZSBvbmx5IHNwYWNlY3JhZnQgZXZlciB0byB2aXNpdCBOZXB0dW5lIGFuZCBUcml0b24uIFNjaWVudGlzdHMgZXhwZWN0ZWQgYSBkZWFkLCBoZWF2aWx5IGNyYXRlcmVkIGljZSBiYWxsIFx1MjAxNCBpbnN0ZWFkIHRoZXkgcGhvdG9ncmFwaGVkIHlvdW5nIHBpbmtpc2ggbml0cm9nZW4gZnJvc3QgYW5kIGFjdGl2ZSBnZXlzZXJzIScsXG4gICAga2V5VGVybTogJ0NyeW92b2xjYW5pc20nLFxuICAgIHRlcm1EZWZpbml0aW9uOiAnSWNlIHZvbGNhbm9lcyB0aGF0IGVydXB0IGZyb3plbiBnYXNlcyBsaWtlIG5pdHJvZ2VuLCB3YXRlciwgb3IgbWV0aGFuZSBpbnN0ZWFkIG9mIGhvdCBtb2x0ZW4gcm9jay4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdDaGFwdGVyIDM6IFN1bmxpdCBOaXRyb2dlbiBHZXlzZXJzJyxcbiAgICBzdWJ0aXRsZTogJzgtS2lsb21ldGVyLVRhbGwgRGFyayBQbHVtZXMnLFxuICAgIGJvZHk6ICdFdmVuIGF0IC0yMzVcdTAwQjBDLCBmYWludCBzdW5saWdodCBzaGluZXMgdGhyb3VnaCBjbGVhciBuaXRyb2dlbiBpY2UgYW5kIHdhcm1zIGRhcmsgZHVzdCB0cmFwcGVkIHVuZGVybmVhdGguIFByZXNzdXJlIGJ1aWxkcyB1bnRpbCBuaXRyb2dlbiBnYXMgYmxhc3RzIDgga20gc3RyYWlnaHQgdXAsIHdoZXJlIHRoaW4gd2luZHMgYmxvdyBkYXJrIHNvb3Qgc3RyZWFrcyBhY3Jvc3MgdGhlIHBpbmsgY3J1c3QuJyxcbiAgICBrZXlUZXJtOiAnTml0cm9nZW4gR2V5c2VyJyxcbiAgICB0ZXJtRGVmaW5pdGlvbjogJ0EgcHJlc3N1cml6ZWQgamV0IG9mIHN1bi13YXJtZWQgbml0cm9nZW4gZ2FzIGJ1cnN0aW5nIHRocm91Z2ggVHJpdG9uXHUyMDE5cyBmcm96ZW4gY3J1c3QgYW5kIGNhcnJ5aW5nIGRhcmsgY2FyYm9uLXJpY2ggZHVzdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdDaGFwdGVyIDQ6IFRoZSBXcmlua2xlZCBDYW50YWxvdXBlIENydXN0JyxcbiAgICBzdWJ0aXRsZTogJ0EgWW91bmcsIFJlc3VyZmFjZWQgV29ybGQnLFxuICAgIGJvZHk6ICdUcml0b25cdTIwMTlzIGNhcHR1cmUgc3RyZXRjaGVkIGFuZCBoZWF0ZWQgaXRzIGludGVyaW9yIHdpdGggaW50ZW5zZSB0aWRhbCBmcmljdGlvbiwgbWVsdGluZyBpdHMgaW5zaWRlcy4gQXMgdGhlIGNydXN0IHNsb3dseSByZWZyb3plIGFuZCBidWJibGVkLCBpY3kgcGx1bWVzIGNyZWF0ZWQgZGltcGxlZCByaWRnZXMgYWNyb3NzIHRoZSB3ZXN0ZXJuIGhlbWlzcGhlcmUgXHUyMDE0IHRoZSBmYW1vdXMgQ2FudGFsb3VwZSBUZXJyYWluLicsXG4gICAga2V5VGVybTogJ1RpZGFsIEhlYXRpbmcnLFxuICAgIHRlcm1EZWZpbml0aW9uOiAnSW50ZXJuYWwgd2FybXRoIGNyZWF0ZWQgd2hlbiBhIHBsYW5ldFx1MjAxOXMgZ3Jhdml0eSBzcXVlZXplcyBhbmQgc3RyZXRjaGVzIGEgbW9vbiBhcyBpdCBvcmJpdHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnQ2hhcHRlciA1OiBUcml0b25cdTIwMTlzIFJpbmcgTGVnYWN5JyxcbiAgICBzdWJ0aXRsZTogJzMuNiBCaWxsaW9uIFllYXJzIGZyb20gTm93JyxcbiAgICBib2R5OiAnVHJpdG9uXHUyMDE5cyBiYWNrd2FyZHMgb3JiaXQgaXMgc2hyaW5raW5nIGV2ZXJ5IHllYXIuIEluIHJvdWdobHkgMy42IGJpbGxpb24geWVhcnMsIHRpZGFsIGRlY2F5IHdpbGwgcHVsbCBUcml0b24gaW5zaWRlIE5lcHR1bmVcdTIwMTlzIFJvY2hlIExpbWl0LCBzaGF0dGVyaW5nIGl0IGludG8gYSBkYXp6bGluZyByaW5nIHN5c3RlbSByaXZhbGluZyBTYXR1cm5cdTIwMTlzIScsXG4gICAga2V5VGVybTogJ1RpZGFsIERlY2F5JyxcbiAgICB0ZXJtRGVmaW5pdGlvbjogJ1RoZSBncmFkdWFsIHNocmlua2luZyBvZiBhIHJldHJvZ3JhZGUgbW9vblx1MjAxOXMgb3JiaXQgYXMgZ3Jhdml0YXRpb25hbCBidWxnZXMgb24gdGhlIHBsYW5ldCBkcmFpbiBpdHMgb3JiaXRhbCBlbmVyZ3kuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9URVJNUzogR2xvc3NhcnlUZXJtW10gPSBbXG4gIHsgdGVybTogJ1JldHJvZ3JhZGUgT3JiaXQnLCBwbGFpbjogJ09yYml0aW5nIGJhY2t3YXJkcyBjb21wYXJlZCB0byB0aGUgcGxhbmV0XHUyMDE5cyBzcGluIGRpcmVjdGlvbi4nIH0sXG4gIHsgdGVybTogJ1Byb2dyYWRlIE9yYml0JywgcGxhaW46ICdPcmJpdGluZyBmb3J3YXJkcyBpbiB0aGUgc2FtZSBkaXJlY3Rpb24gdGhlIHBsYW5ldCBzcGlucy4nIH0sXG4gIHsgdGVybTogJ0JpbmFyeSBQYWlyJywgcGxhaW46ICdUd28gd29ybGRzIG9yYml0aW5nIGVhY2ggb3RoZXIgd2hpbGUgdHJhdmVsaW5nIHRvZ2V0aGVyIHRocm91Z2ggc3BhY2UuJyB9LFxuICB7IHRlcm06ICdLdWlwZXIgQmVsdCcsIHBsYWluOiAnVGhlIGljeSBvdXRlciBmcm9udGllciBiZXlvbmQgTmVwdHVuZSwgaG9tZSB0byBQbHV0byBhbmQgZHdhcmYgcGxhbmV0cy4nIH0sXG4gIHsgdGVybTogJ0NhbnRhbG91cGUgVGVycmFpbicsIHBsYWluOiAnRGltcGxlZCwgbWVsb24tbGlrZSBuaXRyb2dlbiBpY2UgcmlkZ2VzIGNvdmVyaW5nIG11Y2ggb2YgVHJpdG9uLicgfSxcbiAgeyB0ZXJtOiAnTml0cm9nZW4gR2V5c2VyJywgcGxhaW46ICdBIGNvbGQgaWNlLWdleXNlciB3aGVyZSBzdW4td2FybWVkIG5pdHJvZ2VuIGdhcyBibGFzdHMgZGFyayBzdHJlYWtzIG9udG8gdGhlIHN1cmZhY2UuJyB9LFxuICB7IHRlcm06ICdJb24gVGhydXN0ZXInLCBwbGFpbjogJ0FuIGVsZWN0cmljIHNwYWNlY3JhZnQgZW5naW5lIHRoYXQgZ2VudGx5IGFjY2VsZXJhdGVzIGlvbnMgZm9yIGhpZ2gtZWZmaWNpZW5jeSBib29zdHMuJyB9LFxuICB7IHRlcm06ICdUaWRhbCBEZWNheScsIHBsYWluOiAnU2xvdyBpbndhcmQgc3BpcmFsaW5nIG9mIGEgYmFja3dhcmRzLW9yYml0aW5nIG1vb24gY2F1c2VkIGJ5IGdyYXZpdGF0aW9uYWwgZHJhZy4nIH0sXG4gIHsgdGVybTogJ1JvY2hlIExpbWl0JywgcGxhaW46ICdUaGUgZGFuZ2VyIHJhZGl1cyB3aGVyZSBhIHBsYW5ldFx1MjAxOXMgdGlkYWwgZ3Jhdml0eSByaXBzIGEgbW9vbiBhcGFydCBpbnRvIHJpbmdzLicgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFX0lURU1TOiBVcGdyYWRlSXRlbVtdID0gW1xuICB7XG4gICAga2V5OiAnc2Vuc29yTGV2ZWwnLFxuICAgIGxldmVsOiAxLFxuICAgIG5hbWU6ICdXaWRlLUJhbmQgU2Vuc29yIEFycmF5JyxcbiAgICBjb3N0OiA2MCxcbiAgICBkZXNjcmlwdGlvbjogJ0RldGVjdHMgaGlkZGVuIGdleXNlciBzdHJlYWtzIGZyb20gYWZhciB3aXRoIGN5YW4gcmFkYXIgcGluZ3MgYW5kIGV4cGFuZHMgc2NhbiByYW5nZSBieSAzNSUuJyxcbiAgICByZWFsV29ybGROb3RlOiAnSW5zcGlyZWQgYnkgaW5mcmFyZWQgc3BlY3Ryb21ldGVycyB0aGF0IHNwb3QgdGhlcm1hbCBhbm9tYWxpZXMgb24gaWN5IG1vb25zLicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdzZW5zb3JMZXZlbCcsXG4gICAgbGV2ZWw6IDIsXG4gICAgbmFtZTogJ0NyeW8tUmVzb25hbmNlIEFycmF5IE1rIElJJyxcbiAgICBjb3N0OiAxMjAsXG4gICAgZGVzY3JpcHRpb246ICdTY2FucyBuaXRyb2dlbiBzdHJlYWtzIDUwJSBmYXN0ZXIgYW5kIGhpZ2hsaWdodHMgYWN0aXZlIGdleXNlciBibGFzdCB0aW1lcnMgZWFybGllci4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdSZWFsIHBsYW5ldGFyeSBwcm9iZXMgY29tYmluZSByYWRhciwgdWx0cmF2aW9sZXQsIGFuZCB0aGVybWFsIHNlbnNvcnMgdG8gbWFwIHBsdW1lcy4nLFxuICB9LFxuICB7XG4gICAga2V5OiAnc29sYXJMZXZlbCcsXG4gICAgbGV2ZWw6IDEsXG4gICAgbmFtZTogJ0RlZXAtU3BhY2UgU29sYXIgU2FpbHMnLFxuICAgIGNvc3Q6IDcwLFxuICAgIGRlc2NyaXB0aW9uOiAnVW5mdXJscyBpcmlkZXNjZW50IHBob3RvbiBzYWlscyBvbiB5b3VyIHByb2JlLCBib29zdGluZyBJb24gRW5lcmd5IHJlY2hhcmdlIGJ5IDY1JS4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdVbHRyYS10aGluIHJlZmxlY3RpdmUgc2FpbHMgaGFydmVzdCBmYWludCBzdW5saWdodCBldmVuIGluIHRoZSBvdXRlciBzb2xhciBzeXN0ZW0uJyxcbiAgfSxcbiAge1xuICAgIGtleTogJ3NvbGFyTGV2ZWwnLFxuICAgIGxldmVsOiAyLFxuICAgIG5hbWU6ICdQaG90b24gQ2FwYWNpdG9yIFNhaWxzIE1rIElJJyxcbiAgICBjb3N0OiAxNDAsXG4gICAgZGVzY3JpcHRpb246ICdEb3VibGVzIElvbiBFbmVyZ3kgcmVjaGFyZ2UgYW5kIGdlbnRseSByZXBhaXJzIGh1bGwgc2hpZWxkaW5nIGJldHdlZW4gZ2V5c2VyIGJsYXN0cy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdIaWdoLWVmZmljaWVuY3kgc29sYXIgYXJyYXlzIHBhaXJlZCB3aXRoIGNhcGFjaXRvcnMgcG93ZXIgbG9uZy1kdXJhdGlvbiBvdXRlci1wbGFuZXQgc2NpZW5jZS4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7XG4gIENPTkNFUFRfRElBTE9HUyxcbiAgR0xPU1NBUllfVEVSTVMsXG4gIEhJU1RPUklDQUxfQ0hBUFRFUlMsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBVUEdSQURFX0lURU1TLFxufSBmcm9tICcuL2NvbnRlbnQnO1xuaW1wb3J0IHsgZ2FtZVN0b3JlIH0gZnJvbSAnLi9zdG9yZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVQaGFzZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpQ2FsbGJhY2tzIHtcbiAgb25TdGFydE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uU3dpdGNoUGhhc2U6IChwaGFzZTogR2FtZVBoYXNlKSA9PiB2b2lkO1xuICBvbkNhcHR1cmVBaW1DaGFuZ2U6IChhbmdsZURlZzogbnVtYmVyLCBzcGVlZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxhdW5jaEJpbmFyeTogKCkgPT4gdm9pZDtcbiAgb25SZXNldENhcHR1cmU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlSGludDogKCkgPT4gYm9vbGVhbjtcbiAgb25Ub3VjaEJvb3N0Q2hhbmdlOiAoaGVsZDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25UaWRhbFBhcmFtc0NoYW5nZTogKGRyYWc6IG51bWJlciwgdGltZVNjYWxlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlVGlkYWxSdW46ICgpID0+IGJvb2xlYW47XG4gIG9uUmVzZXRUaWRhbDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9iamVjdGl2ZUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmplY3RpdmUtYmFyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJveCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkRGF0YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGF0YScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZENoYXB0ZXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jaGFwdGVycycpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY29udHJvbHNDYXB0dXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2xzLWNhcHR1cmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cm9sc1N1cmZhY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbHMtc3VyZmFjZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xzVGlkYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbHMtdGlkYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Jb25Cb29zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taW9uLWJvb3N0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlkZXJBbmdsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYW5nbGUnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1zcGVlZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQW5nbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWFuZ2xlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNwZWVkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3dlZXRTcG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zd2VldC1zcG90JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxIdWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1odWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFySHVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItaHVsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZW5lcmd5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyRW5lcmd5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1lbmVyZ3knKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxTdHJlYWtzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zdHJlYWtzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VyZmFjZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VyZmFjZS1jb250cm9scy1oaW50JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlkZXJEcmFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1kcmFnJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJUaW1lU2NhbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXRpbWVzY2FsZScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsRHJhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZHJhZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFRpbWVTY2FsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdGltZXNjYWxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGlkYWxQbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aWRhbC1wbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcGhhc2VUYWJzID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnBoYXNlLXRhYicpKTtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHR1dG9yaWFsSW5kZXggPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2I6IFVpQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VIaW50cygpO1xuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LW1pc3Npb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRNaXNzaW9uKCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IHRhYiBvZiB0aGlzLnBoYXNlVGFicykge1xuICAgICAgdGFiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBwaGFzZSA9IHRhYi5kYXRhc2V0LnBoYXNlIGFzIEdhbWVQaGFzZTtcbiAgICAgICAgaWYgKCFwaGFzZSkgcmV0dXJuO1xuICAgICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY2Iub25Td2l0Y2hQaGFzZShwaGFzZSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhYicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5vcGVuTGFiTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbkd1aWRlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gZ2FtZUF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlggT24nO1xuICAgIH0pO1xuXG4gICAgLy8gUGhhc2UgMSBjb250cm9sc1xuICAgIGNvbnN0IHN5bmNBaW0gPSAoKSA9PiB7XG4gICAgICBjb25zdCBhID0gTnVtYmVyKHRoaXMuc2xpZGVyQW5nbGUudmFsdWUpO1xuICAgICAgY29uc3QgcyA9IE51bWJlcih0aGlzLnNsaWRlclNwZWVkLnZhbHVlKTtcbiAgICAgIHRoaXMudmFsQW5nbGUudGV4dENvbnRlbnQgPSBgJHthID4gMCA/ICcrJyA6ICcnfSR7YX1cdTAwQjBgO1xuICAgICAgdGhpcy52YWxTcGVlZC50ZXh0Q29udGVudCA9IGAke3N9IGttL3MqYDtcbiAgICAgIHRoaXMuY2Iub25DYXB0dXJlQWltQ2hhbmdlKGEsIHMpO1xuICAgIH07XG4gICAgdGhpcy5zbGlkZXJBbmdsZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIHN5bmNBaW0pO1xuICAgIHRoaXMuc2xpZGVyU3BlZWQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBzeW5jQWltKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoLWJpbmFyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5jYi5vbkxhdW5jaEJpbmFyeSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQtY2FwdHVyZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jYi5vblJlc2V0Q2FwdHVyZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU3dlZXRTcG90LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmNiLm9uVG9nZ2xlSGludCgpO1xuICAgICAgdGhpcy5idG5Td2VldFNwb3QuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYWN0aXZlKTtcbiAgICB9KTtcblxuICAgIC8vIFBoYXNlIDIgdG91Y2ggYm9vc3QgYnV0dG9uXG4gICAgY29uc3Qgc2V0Qm9vc3QgPSAoaGVsZDogYm9vbGVhbikgPT4ge1xuICAgICAgdGhpcy5idG5Jb25Cb29zdC5jbGFzc0xpc3QudG9nZ2xlKCdib29zdGluZycsIGhlbGQpO1xuICAgICAgdGhpcy5jYi5vblRvdWNoQm9vc3RDaGFuZ2UoaGVsZCk7XG4gICAgfTtcbiAgICB0aGlzLmJ0bklvbkJvb3N0LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2V0Qm9vc3QodHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Jb25Cb29zdC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoKSA9PiBzZXRCb29zdChmYWxzZSkpO1xuICAgIHRoaXMuYnRuSW9uQm9vc3QuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHNldEJvb3N0KGZhbHNlKSk7XG4gICAgdGhpcy5idG5Jb25Cb29zdC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiBzZXRCb29zdChmYWxzZSkpO1xuXG4gICAgLy8gUGhhc2UgMyBjb250cm9sc1xuICAgIGNvbnN0IHN5bmNUaWRhbCA9ICgpID0+IHtcbiAgICAgIGNvbnN0IGQgPSBOdW1iZXIodGhpcy5zbGlkZXJEcmFnLnZhbHVlKTtcbiAgICAgIGNvbnN0IHQgPSBOdW1iZXIodGhpcy5zbGlkZXJUaW1lU2NhbGUudmFsdWUpO1xuICAgICAgdGhpcy52YWxEcmFnLnRleHRDb250ZW50ID0gYCR7ZC50b0ZpeGVkKDEpfVx1MDBEN2A7XG4gICAgICB0aGlzLnZhbFRpbWVTY2FsZS50ZXh0Q29udGVudCA9IGAke3QudG9GaXhlZCgxKX1cdTAwRDdgO1xuICAgICAgdGhpcy5jYi5vblRpZGFsUGFyYW1zQ2hhbmdlKGQsIHQpO1xuICAgIH07XG4gICAgdGhpcy5zbGlkZXJEcmFnLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0Jywgc3luY1RpZGFsKTtcbiAgICB0aGlzLnNsaWRlclRpbWVTY2FsZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIHN5bmNUaWRhbCk7XG5cbiAgICB0aGlzLmJ0blRpZGFsUGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgcnVubmluZyA9IHRoaXMuY2Iub25Ub2dnbGVUaWRhbFJ1bigpO1xuICAgICAgdGhpcy5idG5UaWRhbFBsYXkudGV4dENvbnRlbnQgPSBydW5uaW5nID8gJ1BhdXNlJyA6ICdSdW4gUHJvamVjdGlvbic7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aWRhbC1yZXNldCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jYi5vblJlc2V0VGlkYWwoKTtcbiAgICAgIHRoaXMuYnRuVGlkYWxQbGF5LnRleHRDb250ZW50ID0gJ1J1biBQcm9qZWN0aW9uJztcbiAgICB9KTtcblxuICAgIC8vIFN0b3JlIGxpc3RlbmVyc1xuICAgIGdhbWVTdG9yZS5vbignc3RhdGVDaGFuZ2VkJywgKCkgPT4gdGhpcy5yZW5kZXJIdWQoKSk7XG4gICAgZ2FtZVN0b3JlLm9uKCdwaGFzZUNoYW5nZWQnLCAocGhhc2UpID0+IHRoaXMucmVuZGVyUGhhc2VVSShwaGFzZSkpO1xuICAgIGdhbWVTdG9yZS5vbignY2FwdHVyZVN0YXR1cycsIChtc2cpID0+IHtcbiAgICAgIGlmIChnYW1lU3RvcmUucGhhc2UgPT09ICdjYXB0dXJlJykge1xuICAgICAgICB0aGlzLm9iamVjdGl2ZUJhci5pbm5lckhUTUwgPSBgPHN0cm9uZz5QaGFzZSAxOjwvc3Ryb25nPiAke3RoaXMuZXNjYXBlSHRtbChtc2cpfWA7XG4gICAgICB9XG4gICAgfSk7XG4gICAgZ2FtZVN0b3JlLm9uKCdzdXJmYWNlVGVsZW1ldHJ5JywgKGh1bGwsIGVuZXJneSwgc3RyZWFrcywgdGFyZ2V0KSA9PiB7XG4gICAgICB0aGlzLnZhbEh1bGwudGV4dENvbnRlbnQgPSBgJHtodWxsfSVgO1xuICAgICAgdGhpcy5iYXJIdWxsLnN0eWxlLndpZHRoID0gYCR7aHVsbH0lYDtcbiAgICAgIHRoaXMudmFsRW5lcmd5LnRleHRDb250ZW50ID0gYCR7ZW5lcmd5fSVgO1xuICAgICAgdGhpcy5iYXJFbmVyZ3kuc3R5bGUud2lkdGggPSBgJHtlbmVyZ3l9JWA7XG4gICAgICB0aGlzLnZhbFN0cmVha3MudGV4dENvbnRlbnQgPSBgJHtzdHJlYWtzfS8ke3RhcmdldH1gO1xuICAgIH0pO1xuICAgIGdhbWVTdG9yZS5vbigndGlkYWxUZWxlbWV0cnknLCAoX2Rpc3QsIF95ciwgX3N0cmVzcywgc2hhdHRlcmVkKSA9PiB7XG4gICAgICBpZiAoc2hhdHRlcmVkKSB7XG4gICAgICAgIHRoaXMuYnRuVGlkYWxQbGF5LnRleHRDb250ZW50ID0gJ1JlcGxheSBTcGlyYWwnO1xuICAgICAgfVxuICAgIH0pO1xuICAgIGdhbWVTdG9yZS5vbigndG9hc3QnLCAobXNnKSA9PiB0aGlzLnNob3dUb2FzdChtc2cpKTtcbiAgICBnYW1lU3RvcmUub24oJ2NoYXB0ZXJVbmxvY2tlZCcsIChpZCkgPT4gdGhpcy5vcGVuQ2hhcHRlck1vZGFsKGlkKSk7XG4gICAgZ2FtZVN0b3JlLm9uKCdjb25jZXB0VHJpZ2dlcmVkJywgKGNvbmNlcHRJZCkgPT4ge1xuICAgICAgY29uc3QgZGlhbG9nID0gQ09OQ0VQVF9ESUFMT0dTW2NvbmNlcHRJZF07XG4gICAgICBpZiAoZGlhbG9nKSB0aGlzLm9wZW5Db25jZXB0TW9kYWwoZGlhbG9nLmJhZGdlLCBkaWFsb2cudGl0bGUsIGRpYWxvZy5ib2R5LCBkaWFsb2cudGVybSwgZGlhbG9nLmRlZmluaXRpb24pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VIaW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBjb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5zdXJmYWNlSGludC50ZXh0Q29udGVudCA9IGNvYXJzZSA/ICdEcmFnIGFueXdoZXJlIHRvIHN0ZWVyIFx1MjAyMiBIb2xkIEJPT1NUJyA6ICdXQVNEL0Fycm93cyBcdTIwMjIgU1BBQ0UgSW9uIEJvb3N0JztcbiAgfVxuXG4gIHB1YmxpYyBzeW5jQ2FwdHVyZVNsaWRlcnMoYW5nbGVEZWc6IG51bWJlciwgc3BlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2xpZGVyQW5nbGUudmFsdWUgPSBTdHJpbmcoYW5nbGVEZWcpO1xuICAgIHRoaXMuc2xpZGVyU3BlZWQudmFsdWUgPSBTdHJpbmcoc3BlZWQpO1xuICAgIHRoaXMudmFsQW5nbGUudGV4dENvbnRlbnQgPSBgJHthbmdsZURlZyA+IDAgPyAnKycgOiAnJ30ke2FuZ2xlRGVnfVx1MDBCMGA7XG4gICAgdGhpcy52YWxTcGVlZC50ZXh0Q29udGVudCA9IGAke3NwZWVkfSBrbS9zKmA7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdmlzaWJsZSk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdmlzaWJsZSk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVySHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkRGF0YS50ZXh0Q29udGVudCA9IFN0cmluZyhnYW1lU3RvcmUuc2F2ZS5kYXRhUG9pbnRzKTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKGdhbWVTdG9yZS5zYXZlLnNjb3JlKTtcbiAgICB0aGlzLmh1ZENoYXB0ZXJzLnRleHRDb250ZW50ID0gYCR7Z2FtZVN0b3JlLnNhdmUudW5sb2NrZWRDaGFwdGVycy5sZW5ndGh9LzVgO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IGdhbWVBdWRpby5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NGWCBPbic7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyUGhhc2VVSShwaGFzZTogR2FtZVBoYXNlKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0YWIgb2YgdGhpcy5waGFzZVRhYnMpIHtcbiAgICAgIHRhYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0YWIuZGF0YXNldC5waGFzZSA9PT0gcGhhc2UpO1xuICAgIH1cbiAgICB0aGlzLmNvbnRyb2xzQ2FwdHVyZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ2NhcHR1cmUnKTtcbiAgICB0aGlzLmNvbnRyb2xzU3VyZmFjZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ3N1cmZhY2UnKTtcbiAgICB0aGlzLmJ0bklvbkJvb3N0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnc3VyZmFjZScpO1xuICAgIHRoaXMuY29udHJvbHNUaWRhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ3RpZGFsJyk7XG5cbiAgICBpZiAocGhhc2UgPT09ICdjYXB0dXJlJykge1xuICAgICAgdGhpcy5vYmplY3RpdmVCYXIuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+UGhhc2UgMTo8L3N0cm9uZz4gQWRqdXN0IGFuZ2xlICZhbXA7IHNwZWVkIChvciBkcmFnIHRoZSBjeWFuIHZlY3Rvcikgc28gTmVwdHVuZSBjYXB0dXJlcyBUcml0b24gaW50byBhIGJhY2t3YXJkcyAoY2xvY2t3aXNlKSBvcmJpdC4nO1xuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdzdXJmYWNlJykge1xuICAgICAgdGhpcy5vYmplY3RpdmVCYXIuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+UGhhc2UgMjo8L3N0cm9uZz4gRmx5IG5lYXIgZGFyayBuaXRyb2dlbiBnZXlzZXIgc3RyZWFrcyB0byBzY2FuIHRoZW0gd2l0aCBjeWFuIGRhdGEgc3RyZWFtcy4gRG9kZ2UgYWN0aXZlIGdleXNlciBibGFzdHMhJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vYmplY3RpdmVCYXIuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+UGhhc2UgMzo8L3N0cm9uZz4gQWRqdXN0IFRpZGFsIERyYWcgJmFtcDsgVGltZSBTY2FsZSB0byB3YXRjaCBUcml0b24gc3BpcmFsIGlud2FyZCB0byBOZXB0dW5lXHUyMDE5cyBSb2NoZSBMaW1pdCEnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAzNDAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IDA7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsSW5kZXhdO1xuICAgIGlmICghc3RlcCkge1xuICAgICAgZ2FtZVN0b3JlLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgZ2FtZVN0b3JlLnBlcnNpc3QoKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMub3Blbk1vZGFsSHRtbChgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj4ke3RoaXMuZXNjYXBlSHRtbChzdGVwLmJhZGdlKX08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHt0aGlzLmVzY2FwZUh0bWwoc3RlcC50aXRsZSl9PC9oMj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxwPiR7dGhpcy5lc2NhcGVIdG1sKHN0ZXAuYm9keSl9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGVybS1jYWxsb3V0XCI+XG4gICAgICAgICAgPHN0cm9uZz5LZXkgVGVybSBcdTIwMTQgJHt0aGlzLmVzY2FwZUh0bWwoc3RlcC50ZXJtKX06PC9zdHJvbmc+ICR7dGhpcy5lc2NhcGVIdG1sKHN0ZXAuZGVmaW5pdGlvbil9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtc2tpcC10dXRcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+U2tpcDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtbmV4dC10dXRcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7dGhpcy5lc2NhcGVIdG1sKHN0ZXAuY3RhKX08L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXNraXAtdHV0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICBnYW1lU3RvcmUuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICBnYW1lU3RvcmUucGVyc2lzdCgpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW5leHQtdHV0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsSW5kZXggKz0gMTtcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkNvbmNlcHRNb2RhbChiYWRnZTogc3RyaW5nLCB0aXRsZTogc3RyaW5nLCBib2R5OiBzdHJpbmcsIHRlcm06IHN0cmluZywgZGVmOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm9wZW5Nb2RhbEh0bWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+JHt0aGlzLmVzY2FwZUh0bWwoYmFkZ2UpfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3RoaXMuZXNjYXBlSHRtbCh0aXRsZSl9PC9oMj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxwPiR7dGhpcy5lc2NhcGVIdG1sKGJvZHkpfTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRlcm0tY2FsbG91dFwiPlxuICAgICAgICAgIDxzdHJvbmc+UGxhaW4tTGFuZ3VhZ2UgVGVybSBcdTIwMTQgJHt0aGlzLmVzY2FwZUh0bWwodGVybSl9Ojwvc3Ryb25nPiAke3RoaXMuZXNjYXBlSHRtbChkZWYpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNsb3NlLW9rXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2Utb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ2hhcHRlck1vZGFsKGNoYXB0ZXJJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2ggPSBISVNUT1JJQ0FMX0NIQVBURVJTLmZpbmQoKGMpID0+IGMuaWQgPT09IGNoYXB0ZXJJZCk7XG4gICAgaWYgKCFjaCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbmV4dEFjdGlvbiA9XG4gICAgICBjaGFwdGVySWQgPT09IDFcbiAgICAgICAgPyBgPGJ1dHRvbiBpZD1cIm1vZGFsLWdvLXBoYXNlMlwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+R28gdG8gUGhhc2UgMjogQ3J1c3QgXHUyMTkyPC9idXR0b24+YFxuICAgICAgICA6IGNoYXB0ZXJJZCA9PT0gNFxuICAgICAgICAgID8gYDxidXR0b24gaWQ9XCJtb2RhbC1nby1waGFzZTNcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkdvIHRvIFBoYXNlIDM6IFRpZGFsIERvb20gXHUyMTkyPC9idXR0b24+YFxuICAgICAgICAgIDogYDxidXR0b24gaWQ9XCJtb2RhbC1jbG9zZS1va1wiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+Q29udGludWUgTWlzc2lvbjwvYnV0dG9uPmA7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbEh0bWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+SGlzdG9yaWNhbCBDaGFwdGVyIFVubG9ja2VkIFx1MjAyMiAke2NoLmlkfSBvZiA1PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7dGhpcy5lc2NhcGVIdG1sKGNoLnRpdGxlKX08L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPHAgc3R5bGU9XCJjb2xvcjogdmFyKC0tY3lhbi1nbG93KTsgZm9udC13ZWlnaHQ6IDcwMDsgbWFyZ2luLWJvdHRvbTogOHB4O1wiPiR7dGhpcy5lc2NhcGVIdG1sKGNoLnN1YnRpdGxlKX08L3A+XG4gICAgICAgIDxwPiR7dGhpcy5lc2NhcGVIdG1sKGNoLmJvZHkpfTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRlcm0tY2FsbG91dFwiPlxuICAgICAgICAgIDxzdHJvbmc+JHt0aGlzLmVzY2FwZUh0bWwoY2gua2V5VGVybSl9Ojwvc3Ryb25nPiAke3RoaXMuZXNjYXBlSHRtbChjaC50ZXJtRGVmaW5pdGlvbil9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2Utc3RheVwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHR5cGU9XCJidXR0b25cIj5TdGF5IEhlcmU8L2J1dHRvbj5cbiAgICAgICAgJHtuZXh0QWN0aW9ufVxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2Utc3RheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZ28tcGhhc2UyJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2Iub25Td2l0Y2hQaGFzZSgnc3VyZmFjZScpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1nby1waGFzZTMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYi5vblN3aXRjaFBoYXNlKCd0aWRhbCcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5MYWJNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBmaXJzdFRpbWUgPSAhZ2FtZVN0b3JlLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdsYWJfaW50cm8nKTtcbiAgICBpZiAoZmlyc3RUaW1lKSB7XG4gICAgICBnYW1lU3RvcmUuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaCgnbGFiX2ludHJvJyk7XG4gICAgICBnYW1lU3RvcmUucGVyc2lzdCgpO1xuICAgIH1cblxuICAgIGNvbnN0IGNhcmRzID0gVVBHUkFERV9JVEVNUy5tYXAoKGl0ZW0sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY3VycmVudCA9IGdhbWVTdG9yZS5zYXZlLnVwZ3JhZGVzW2l0ZW0ua2V5XTtcbiAgICAgIGNvbnN0IG93bmVkID0gY3VycmVudCA+PSBpdGVtLmxldmVsO1xuICAgICAgY29uc3QgbG9ja2VkQnlQcmV2ID0gaXRlbS5sZXZlbCA9PT0gMiAmJiBjdXJyZW50IDwgMTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IGdhbWVTdG9yZS5zYXZlLmRhdGFQb2ludHMgPj0gaXRlbS5jb3N0O1xuICAgICAgY29uc3QgYnRuTGFiZWwgPSBvd25lZFxuICAgICAgICA/ICdFcXVpcHBlZCBcdTI3MTMnXG4gICAgICAgIDogbG9ja2VkQnlQcmV2XG4gICAgICAgICAgPyAnUmVxdWlyZXMgVGllciAxJ1xuICAgICAgICAgIDogYEVxdWlwICgke2l0ZW0uY29zdH0gRGF0YSlgO1xuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiaW5mby1jYXJkICR7b3duZWQgPyAndW5sb2NrZWQnIDogJyd9XCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxoND4ke3RoaXMuZXNjYXBlSHRtbChpdGVtLm5hbWUpfTwvaDQ+XG4gICAgICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbi10b3A6IDZweDtcIj4ke3RoaXMuZXNjYXBlSHRtbChpdGVtLmRlc2NyaXB0aW9uKX08L3A+XG4gICAgICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbi10b3A6IDZweDsgY29sb3I6IHZhcigtLWN5YW4tZ2xvdyk7IGZvbnQtc2l6ZTogMTJweDtcIj4ke3RoaXMuZXNjYXBlSHRtbChpdGVtLnJlYWxXb3JsZE5vdGUpfTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeSBsYWItYnV5LWJ0blwiIGRhdGEtaWR4PVwiJHtpZHh9XCIgdHlwZT1cImJ1dHRvblwiICR7XG4gICAgICAgICAgICBvd25lZCB8fCBsb2NrZWRCeVByZXYgfHwgIWNhbkFmZm9yZCA/ICdkaXNhYmxlZCcgOiAnJ1xuICAgICAgICAgIH0+JHtidG5MYWJlbH08L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy5vcGVuTW9kYWxIdG1sKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPkFzdHJvcGh5c2ljcyBMYWIgXHUyMDIyIEF2YWlsYWJsZSBEYXRhOiAke2dhbWVTdG9yZS5zYXZlLmRhdGFQb2ludHN9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlJlc2VhcmNoIFByb2JlIFVwZ3JhZGVzPC9oMj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxwPkVxdWlwIHJlYWwtd29ybGQgZGVlcC1zcGFjZSBpbnN0cnVtZW50cyB0byBkZXRlY3QgaGlkZGVuIG5pdHJvZ2VuIGdleXNlcnMgZnJvbSBhZmFyIGFuZCBoYXJ2ZXN0IGZhaW50IG91dGVyLXNvbGFyLXN5c3RlbSBzdW5saWdodC48L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWdyaWRcIj4ke2NhcmRzfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2UtbGFiXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5CYWNrIHRvIE1pc3Npb248L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgdGhpcy5tb2RhbEJveC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmxhYi1idXktYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihidG4uZGF0YXNldC5pZHgpO1xuICAgICAgICBjb25zdCBpdGVtID0gVVBHUkFERV9JVEVNU1tpZHhdO1xuICAgICAgICBpZiAoaXRlbSAmJiBnYW1lU3RvcmUucHVyY2hhc2VVcGdyYWRlKGl0ZW0pKSB7XG4gICAgICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3NjYW5fY29tcGxldGUnKTtcbiAgICAgICAgICB0aGlzLm9wZW5MYWJNb2RhbCgpOyAvLyBSZWZyZXNoIGNhcmRzXG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLWxhYicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3Blbkd1aWRlTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgY2hhcHRlckNhcmRzID0gSElTVE9SSUNBTF9DSEFQVEVSUy5tYXAoKGNoKSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGdhbWVTdG9yZS5zYXZlLnVubG9ja2VkQ2hhcHRlcnMuaW5jbHVkZXMoY2guaWQpO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImluZm8tY2FyZCAke3VubG9ja2VkID8gJ3VubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICAgIDxoND4ke3VubG9ja2VkID8gdGhpcy5lc2NhcGVIdG1sKGNoLnRpdGxlKSA6IGBDaGFwdGVyICR7Y2guaWR9OiBMb2NrZWRgfTwvaDQ+XG4gICAgICAgICAgPHA+JHtcbiAgICAgICAgICAgIHVubG9ja2VkXG4gICAgICAgICAgICAgID8gdGhpcy5lc2NhcGVIdG1sKGNoLmJvZHkpXG4gICAgICAgICAgICAgIDogJ0NvbXBsZXRlIGNhcHR1cmUsIHNjYW4gZGFyayBuaXRyb2dlbiBnZXlzZXIgc3RyZWFrcywgb3IgcmVhY2ggdGhlIFJvY2hlIExpbWl0IHRvIHVubG9jay4nXG4gICAgICAgICAgfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgZ2xvc3NhcnlSb3dzID0gR0xPU1NBUllfVEVSTVMubWFwKFxuICAgICAgKGcpID0+IGA8ZGl2IGNsYXNzPVwidGVybS1jYWxsb3V0XCI+PHN0cm9uZz4ke3RoaXMuZXNjYXBlSHRtbChnLnRlcm0pfTo8L3N0cm9uZz4gJHt0aGlzLmVzY2FwZUh0bWwoZy5wbGFpbil9PC9kaXY+YFxuICAgICkuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbEh0bWwoYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+QXN0cm9waHlzaWNpc3QgRmllbGQgR3VpZGUgXHUyMDIyIEtcdTIwMTMxMiBSZWZlcmVuY2U8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+SGlzdG9yaWNhbCBDaGFwdGVycyAmYW1wOyBHbG9zc2FyeTwvaDI+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1ncmlkXCI+JHtjaGFwdGVyQ2FyZHN9PC9kaXY+XG4gICAgICAgIDxoMyBzdHlsZT1cIm1hcmdpbjogMTRweCAwIDZweDsgY29sb3I6IHZhcigtLWN5YW4tZ2xvdyk7IGZvbnQtc2l6ZTogMTZweDtcIj5QbGFpbi1MYW5ndWFnZSBBc3Ryb25vbXkgR2xvc3Nhcnk8L2gzPlxuICAgICAgICAke2dsb3NzYXJ5Um93c31cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNsb3NlLWd1aWRlXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5DbG9zZSBHdWlkZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2UtZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTW9kYWxIdG1sKGh0bWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGdhbWVTdG9yZS5tb2RhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxCb3guaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICBnYW1lU3RvcmUubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmIChnYW1lU3RvcmUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXNjYXBlSHRtbChzdHI6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHN0clxuICAgICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7JylcbiAgICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7Jyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtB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
