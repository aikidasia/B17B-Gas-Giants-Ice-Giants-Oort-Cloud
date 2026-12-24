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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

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

  // src/audio/sfx.ts
  var SCULPTOR_FREQ = {
    impacts: 330,
    volcanism: 392,
    tectonics: 440,
    erosion: 523.25
  };
  var GameAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "orbital_terrain_sorter_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/bgm_orbital_lab.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.26, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      const next = this.manager.toggleMute();
      if (!next && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.26, fadeMs: 300 });
      }
      return next;
    }
    getCtx() {
      if (this.manager.isMuted()) return null;
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out) return null;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      return { ctx, out };
    }
    playUiClick() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playToolToggle(active) {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "sine";
      const f0 = active ? 520 : 780;
      const f1 = active ? 980 : 480;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.11);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    playGateSnap(sculptor) {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "square";
      const base = SCULPTOR_FREQ[sculptor];
      osc.frequency.setValueAtTime(base * 0.5, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.85, now + 0.04);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playCorrect(streak) {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const semitoneBoost = Math.min(streak, 8);
      const root = 523.25 * Math.pow(2, semitoneBoost / 24);
      const notes = [root, root * 1.25, root * 1.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.045;
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
        osc.connect(gain).connect(a.out);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
    playWrong() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const osc2 = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "sawtooth";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(145, now + 0.18);
      osc2.frequency.setValueAtTime(155, now);
      osc2.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(a.out);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.23);
      osc2.stop(now + 0.23);
    }
    playConveyorTick() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.03);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.035);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.04);
    }
    playWorldDeduced(correct) {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const freqs = correct ? [392, 493.88, 587.33, 783.99] : [311.13, 277.18, 233.08];
      freqs.forEach((f, idx) => {
        const t = now + idx * 0.08;
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = correct ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(correct ? 0.17 : 0.11, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
        osc.connect(gain).connect(a.out);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
  };

  // src/data/geologyData.ts
  var SCULPTORS = {
    impacts: {
      id: "impacts",
      label: "Impacts",
      keyHint: "1",
      color: "#f59e0b",
      bgTint: "rgba(245, 158, 11, 0.18)",
      shortHint: "Craters, raised rims, central peaks & ejecta rays"
    },
    volcanism: {
      id: "volcanism",
      label: "Volcanism",
      keyHint: "2",
      color: "#ef4444",
      bgTint: "rgba(239, 68, 68, 0.18)",
      shortHint: "Shield domes, calderas, lava flows & icy cryodomes"
    },
    tectonics: {
      id: "tectonics",
      label: "Tectonics",
      keyHint: "3",
      color: "#a855f7",
      bgTint: "rgba(168, 85, 247, 0.18)",
      shortHint: "Rift valleys, fault scarps, grabens & ridge belts"
    },
    erosion: {
      id: "erosion",
      label: "Erosion",
      keyHint: "4",
      color: "#06b6d4",
      bgTint: "rgba(6, 182, 212, 0.18)",
      shortHint: "Braided rivers, wind dunes, yardangs & deltas"
    }
  };
  var SCULPTOR_ORDER = [
    "impacts",
    "volcanism",
    "tectonics",
    "erosion"
  ];
  var WORLDS = [
    {
      id: "moon",
      name: "The Moon",
      shiftNumber: 1,
      tagline: "Ancient Airless Impact Record",
      material: "Silicate Rock & Basalt",
      atmosphere: "None (Airless Vacuum)",
      cloudObscured: false,
      dominantSculptors: ["impacts", "volcanism"],
      planetColor: "#94a3b8",
      planetBand: "#64748b",
      palette: {
        base: "#6f7682",
        mid: "#8b93a0",
        high: "#cbd5e1",
        shadow: "#272c35",
        accent: "#e2e8f0"
      },
      deductionClue: "Airless rocky world covered in bright rayed impact craters and dark ancient basalt lava plains.",
      realWorldFact: "Because the Moon has no wind or liquid water, impact craters and astronauts\u2019 footprints can last for millions of years without eroding!",
      tileTemplates: [
        {
          featureKind: "crater_rays",
          dominantSculptor: "impacts",
          title: "Rayed Impact Crater",
          clueTag: "Bright radial ejecta streaks around circular bowl",
          correctiveTip: "Star-like streaks (ejecta rays) spraying outward from a circular bowl are a hallmark of an Impact crater.",
          elevationProfile: [0.48, 0.5, 0.54, 0.72, 0.42, 0.2, 0.16, 0.22, 0.16, 0.2, 0.42, 0.72, 0.54, 0.5, 0.48, 0.47]
        },
        {
          featureKind: "central_peak_crater",
          dominantSculptor: "impacts",
          title: "Central-Peak Crater",
          clueTag: "Terraced circular rim with rebounding middle mountain",
          correctiveTip: "A sharp central peak inside a circular bowl forms when rock rebounds right after a huge meteorite Impact.",
          elevationProfile: [0.45, 0.48, 0.65, 0.76, 0.35, 0.18, 0.24, 0.56, 0.54, 0.24, 0.18, 0.35, 0.76, 0.65, 0.48, 0.45]
        },
        {
          featureKind: "lava_channels",
          dominantSculptor: "volcanism",
          title: "Sinuous Basalt Rille",
          clueTag: "Dark smooth lava plain with winding molten channel",
          correctiveTip: "Smooth dark rock plains with winding collapsed lava tubes are shaped by ancient Volcanism.",
          elevationProfile: [0.52, 0.53, 0.52, 0.5, 0.46, 0.32, 0.28, 0.35, 0.48, 0.52, 0.54, 0.53, 0.52, 0.52, 0.51, 0.52]
        },
        {
          featureKind: "multi_ring_basin",
          dominantSculptor: "impacts",
          title: "Multi-Ring Basin",
          clueTag: "Giant concentric shockwave rings",
          correctiveTip: "Concentric bullseye rings spanning hundreds of kilometers are carved by massive asteroid Impacts.",
          elevationProfile: [0.5, 0.64, 0.44, 0.68, 0.36, 0.22, 0.18, 0.2, 0.18, 0.22, 0.36, 0.68, 0.44, 0.64, 0.5, 0.49]
        }
      ]
    },
    {
      id: "mars",
      name: "Mars",
      shiftNumber: 2,
      tagline: "Red Planet of Giant Volcanoes & Ancient Rivers",
      material: "Iron-Oxide Basalt Rock",
      atmosphere: "Thin Carbon Dioxide (Clear)",
      cloudObscured: false,
      dominantSculptors: ["volcanism", "erosion", "tectonics"],
      planetColor: "#d96b43",
      planetBand: "#9f3f22",
      palette: {
        base: "#9c4c33",
        mid: "#c06848",
        high: "#e8a27c",
        shadow: "#421d14",
        accent: "#f5cba7"
      },
      deductionClue: "Rust-red rocky world with massive shield volcanoes, a continent-wide rift canyon, and dry ancient riverbeds.",
      realWorldFact: "Mars hosts Olympus Mons\u2014a shield volcano three times taller than Mt. Everest\u2014and dry braided valleys that prove liquid water once flowed there.",
      tileTemplates: [
        {
          featureKind: "shield_volcano",
          dominantSculptor: "volcanism",
          title: "Giant Shield Volcano",
          clueTag: "Broad gently sloping mountain with summit caldera",
          correctiveTip: "Notice the broad dome rising high above the plains in Relief view\u2014that is a Shield Volcano built by runny lava!",
          elevationProfile: [0.22, 0.28, 0.38, 0.52, 0.66, 0.8, 0.88, 0.68, 0.68, 0.88, 0.8, 0.66, 0.52, 0.38, 0.28, 0.22]
        },
        {
          featureKind: "rift_valley",
          dominantSculptor: "tectonics",
          title: "Canyon Rift System",
          clueTag: "Straight deep chasm with steep parallel walls",
          correctiveTip: "Straight, sharp-walled canyons splitting the crust apart are carved by Tectonics, not rivers.",
          elevationProfile: [0.72, 0.73, 0.72, 0.7, 0.66, 0.24, 0.14, 0.13, 0.14, 0.24, 0.66, 0.7, 0.72, 0.73, 0.72, 0.72]
        },
        {
          featureKind: "braided_river",
          dominantSculptor: "erosion",
          title: "Ancient Outflow Valley",
          clueTag: "Branching teardrop islands & winding dry channels",
          correctiveTip: "Branching channels with streamlined teardrop islands are classic signs of water Erosion.",
          elevationProfile: [0.62, 0.6, 0.58, 0.42, 0.38, 0.48, 0.32, 0.28, 0.44, 0.34, 0.42, 0.58, 0.6, 0.62, 0.63, 0.62]
        },
        {
          featureKind: "wind_dunes",
          dominantSculptor: "erosion",
          title: "Barchan Sand Dunes",
          clueTag: "Crescent-shaped ridges sculpted by steady winds",
          correctiveTip: "Repeating crescent ripples aligned in one direction are wind-blown sand dunes\u2014pure Erosion!",
          elevationProfile: [0.42, 0.52, 0.6, 0.44, 0.42, 0.54, 0.62, 0.45, 0.43, 0.55, 0.63, 0.45, 0.42, 0.52, 0.6, 0.44]
        },
        {
          featureKind: "central_peak_crater",
          dominantSculptor: "impacts",
          title: "Rampart Impact Crater",
          clueTag: "Circular bowl with raised rim & central rebound peak",
          correctiveTip: "Use Relief Scanner: a sunken floor below the surrounding plain plus a raised rim means Impact!",
          elevationProfile: [0.5, 0.52, 0.68, 0.74, 0.32, 0.2, 0.28, 0.52, 0.5, 0.28, 0.2, 0.32, 0.74, 0.68, 0.52, 0.5]
        }
      ]
    },
    {
      id: "venus",
      name: "Venus",
      shiftNumber: 3,
      tagline: "Cloud-Shrouded Volcanic Greenhouse",
      material: "Basalt Rock (Superheated)",
      atmosphere: "Thick Opaque Sulfuric Clouds",
      cloudObscured: true,
      dominantSculptors: ["volcanism", "tectonics"],
      planetColor: "#e2b969",
      planetBand: "#b8893c",
      palette: {
        base: "#8a6b35",
        mid: "#b58d47",
        high: "#e8c97e",
        shadow: "#382913",
        accent: "#fde68a",
        cloud: "#e8d7a8",
        cloudSwirl: "#d1b575"
      },
      deductionClue: "Hidden under thick yellow clouds\u2014Radar reveals vast volcanic lava domes and wrinkled tectonic ridge belts.",
      realWorldFact: "Because Venus is wrapped in permanent clouds, NASA\u2019s Magellan spacecraft mapped almost the entire planet using imaging radar!",
      tileTemplates: [
        {
          featureKind: "caldera_pit",
          dominantSculptor: "volcanism",
          title: "Pancake Lava Dome",
          clueTag: "Thick circular volcanic dome with collapsed center",
          correctiveTip: "Toggle Radar Mode! Thick dome edges with radiating lava aprons are classic Volcanism on Venus.",
          cloudObscured: true,
          elevationProfile: [0.3, 0.32, 0.36, 0.68, 0.76, 0.74, 0.58, 0.52, 0.58, 0.74, 0.76, 0.68, 0.36, 0.32, 0.3, 0.3]
        },
        {
          featureKind: "ridge_belt",
          dominantSculptor: "tectonics",
          title: "Tessera Ridge Belt",
          clueTag: "Radar-bright crinkled crust folds & intersecting fractures",
          correctiveTip: "Bright parallel crumpled ridges in Radar Mode show crust squeezed and buckled by Tectonics.",
          cloudObscured: true,
          elevationProfile: [0.42, 0.62, 0.45, 0.68, 0.48, 0.72, 0.44, 0.66, 0.46, 0.7, 0.44, 0.64, 0.46, 0.6, 0.44, 0.42]
        },
        {
          featureKind: "lava_channels",
          dominantSculptor: "volcanism",
          title: "Vast Lava Plain",
          clueTag: "Radar-dark smooth plains fed by bright lava streams",
          correctiveTip: "Long winding lava channels feeding radar-dark plains are created by widespread Volcanism.",
          cloudObscured: true,
          elevationProfile: [0.48, 0.49, 0.48, 0.46, 0.34, 0.3, 0.34, 0.46, 0.48, 0.5, 0.49, 0.48, 0.48, 0.49, 0.48, 0.48]
        },
        {
          featureKind: "graben_trough",
          dominantSculptor: "tectonics",
          title: "Stretched Graben Rift",
          clueTag: "Dropped fault block between bright parallel cliff lines",
          correctiveTip: "Parallel radar-bright cliff walls with a sunken block between them form a tectonic Graben.",
          cloudObscured: true,
          elevationProfile: [0.68, 0.69, 0.68, 0.66, 0.32, 0.28, 0.28, 0.29, 0.28, 0.28, 0.32, 0.66, 0.68, 0.69, 0.68, 0.68]
        }
      ]
    },
    {
      id: "mercury",
      name: "Mercury",
      shiftNumber: 4,
      tagline: "Shrinking Iron-Core World",
      material: "Dense Silicate Rock & Iron Core",
      atmosphere: "None (Ultra-Thin Exosphere)",
      cloudObscured: false,
      dominantSculptors: ["impacts", "tectonics"],
      planetColor: "#8c8680",
      planetBand: "#5d5853",
      palette: {
        base: "#5c5854",
        mid: "#7d7771",
        high: "#b5afa8",
        shadow: "#23201e",
        accent: "#d6d1cb"
      },
      deductionClue: "Airless dark-gray rocky world packed with multi-ring basins and giant curved tectonic cliffs from planetary shrinkage.",
      realWorldFact: "As Mercury\u2019s huge iron core cooled and contracted, its rocky crust wrinkled like a drying apple, forming cliffs (lobate scarps) up to 3 km tall!",
      tileTemplates: [
        {
          featureKind: "fault_scarp",
          dominantSculptor: "tectonics",
          title: "Lobate Thrust Scarp",
          clueTag: "Long curved cliff where shrinking crust buckled upward",
          correctiveTip: "A single sweeping cliff casting a sharp shadow across the terrain is a thrust fault scarp\u2014Tectonics!",
          elevationProfile: [0.34, 0.35, 0.36, 0.37, 0.38, 0.4, 0.68, 0.72, 0.7, 0.68, 0.66, 0.65, 0.64, 0.63, 0.62, 0.62]
        },
        {
          featureKind: "multi_ring_basin",
          dominantSculptor: "impacts",
          title: "Caloris-Type Basin",
          clueTag: "Massive ringed crater floor with fractured rim",
          correctiveTip: "Giant concentric circular rings are unmistakable signatures of an asteroid Impact basin.",
          elevationProfile: [0.54, 0.7, 0.46, 0.72, 0.38, 0.2, 0.16, 0.18, 0.16, 0.2, 0.38, 0.72, 0.46, 0.7, 0.54, 0.52]
        },
        {
          featureKind: "crater_rays",
          dominantSculptor: "impacts",
          title: "Fresh Rayed Crater",
          clueTag: "Bright radial ejecta blanket over dark gray plains",
          correctiveTip: "Bright radial streaks blasting outward from a circular pit always indicate an Impact.",
          elevationProfile: [0.46, 0.48, 0.54, 0.7, 0.38, 0.18, 0.15, 0.2, 0.15, 0.18, 0.38, 0.7, 0.54, 0.48, 0.46, 0.46]
        },
        {
          featureKind: "fault_scarp",
          dominantSculptor: "tectonics",
          secondarySculptor: "impacts",
          title: "Scarp Cutting Crater",
          clueTag: "Curved thrust cliff slicing straight across an older crater",
          correctiveTip: "When a long thrust cliff slices across terrain, crust compression (Tectonics) is the dominant sculptor.",
          elevationProfile: [0.32, 0.34, 0.36, 0.38, 0.4, 0.68, 0.74, 0.72, 0.7, 0.68, 0.66, 0.65, 0.64, 0.63, 0.62, 0.62]
        }
      ]
    },
    {
      id: "io",
      name: "Io",
      shiftNumber: 5,
      tagline: "Tidal-Heated Volcanic Furnace",
      material: "Sulfur-Coated Silicate Rock",
      atmosphere: "Thin Sulfur Dioxide Plumes",
      cloudObscured: false,
      dominantSculptors: ["volcanism", "tectonics"],
      planetColor: "#e5c64f",
      planetBand: "#b87e22",
      palette: {
        base: "#a89638",
        mid: "#d4be4c",
        high: "#f5e88c",
        shadow: "#382a10",
        accent: "#ef4444"
      },
      deductionClue: "Sulfur-yellow moon constantly resurfaced by dark lava calderas and glowing flows\u2014almost no impact craters survive!",
      realWorldFact: "Jupiter\u2019s immense gravity stretches and squeezes Io like a stress ball, melting its interior and fueling over 400 active volcanoes!",
      tileTemplates: [
        {
          featureKind: "caldera_pit",
          dominantSculptor: "volcanism",
          secondarySculptor: "tectonics",
          title: "Active Sulfur Patera",
          clueTag: "Irregular dark lava lake with glowing rim & radial flows",
          correctiveTip: "Dark scalloped lava lakes with bright flows pouring outward are active Volcanic calderas.",
          elevationProfile: [0.54, 0.56, 0.6, 0.64, 0.42, 0.32, 0.3, 0.31, 0.3, 0.32, 0.42, 0.64, 0.6, 0.56, 0.54, 0.54]
        },
        {
          featureKind: "lava_channels",
          dominantSculptor: "volcanism",
          secondarySculptor: "impacts",
          title: "Fresh Lava Overprint",
          clueTag: "Branching dark magma rivers burying older surface",
          correctiveTip: "Even with subtle older markings underneath, fresh dark magma flows mean Volcanism dominates!",
          elevationProfile: [0.5, 0.52, 0.55, 0.58, 0.54, 0.46, 0.44, 0.48, 0.54, 0.56, 0.52, 0.5, 0.49, 0.5, 0.5, 0.5]
        },
        {
          featureKind: "fault_scarp",
          dominantSculptor: "tectonics",
          secondarySculptor: "volcanism",
          title: "Tilted Thrust Mountain",
          clueTag: "Sharp fractured crustal block shoved skyward",
          correctiveTip: "Huge jagged mountain blocks pushed up along straight fault lines are formed by Tectonics.",
          elevationProfile: [0.3, 0.32, 0.36, 0.42, 0.52, 0.78, 0.84, 0.76, 0.64, 0.52, 0.44, 0.38, 0.34, 0.32, 0.31, 0.3]
        },
        {
          featureKind: "shield_volcano",
          dominantSculptor: "volcanism",
          title: "Plume-Ringed Vent",
          clueTag: "Central dark vent surrounded by bright fallout ring",
          correctiveTip: "A raised volcanic cone with a central glowing vent and radial lava aprons is Volcanism.",
          elevationProfile: [0.28, 0.34, 0.44, 0.56, 0.68, 0.8, 0.84, 0.64, 0.64, 0.84, 0.8, 0.68, 0.56, 0.44, 0.34, 0.28]
        }
      ]
    },
    {
      id: "europa",
      name: "Europa",
      shiftNumber: 6,
      tagline: "Fractured Ice Shell Over Global Ocean",
      material: "Water-Ice Crust Over Liquid Ocean",
      atmosphere: "Ultra-Thin Oxygen Exosphere",
      cloudObscured: false,
      dominantSculptors: ["tectonics", "volcanism"],
      planetColor: "#cbe4f2",
      planetBand: "#9c7258",
      palette: {
        base: "#8db4c9",
        mid: "#b9d8e8",
        high: "#e8f5fc",
        shadow: "#3b4e5c",
        accent: "#b86f52"
      },
      deductionClue: "Smooth icy shell crisscrossed by rust-tinted tectonic cracks and smooth cryovolcanic ice domes.",
      realWorldFact: "On icy moons like Europa, solid water ice acts like bedrock while warm slushy ice from below erupts as cryovolcanism!",
      tileTemplates: [
        {
          featureKind: "ridge_belt",
          dominantSculptor: "tectonics",
          title: "Double Ice Ridges",
          clueTag: "Crisscrossing reddish-brown fractures in bright water ice",
          correctiveTip: "Long straight crisscrossing double ridges are fractures opened and squeezed by icy Tectonics.",
          elevationProfile: [0.46, 0.48, 0.64, 0.42, 0.64, 0.48, 0.46, 0.48, 0.66, 0.4, 0.66, 0.48, 0.46, 0.48, 0.47, 0.46]
        },
        {
          featureKind: "graben_trough",
          dominantSculptor: "tectonics",
          secondarySculptor: "volcanism",
          title: "Ice-Pull Band",
          clueTag: "Ice plates pulling apart like Earth\u2019s mid-ocean ridges",
          correctiveTip: "Parallel bands where an icy crust stretches apart are a classic example of icy Tectonics.",
          elevationProfile: [0.66, 0.66, 0.64, 0.6, 0.34, 0.3, 0.32, 0.34, 0.32, 0.3, 0.34, 0.6, 0.64, 0.66, 0.66, 0.66]
        },
        {
          featureKind: "cryovolcano_dome",
          dominantSculptor: "volcanism",
          secondarySculptor: "tectonics",
          title: "Cryovolcanic Ice Dome",
          clueTag: "Smooth warm-ice blister pushing up through fractured crust",
          correctiveTip: "Warm slushy ice erupting to form a smooth circular dome is Cryovolcanism\u2014sort into Volcanism!",
          elevationProfile: [0.34, 0.36, 0.42, 0.56, 0.72, 0.82, 0.86, 0.82, 0.82, 0.86, 0.82, 0.72, 0.56, 0.42, 0.36, 0.34]
        },
        {
          featureKind: "rift_valley",
          dominantSculptor: "tectonics",
          title: "Chaos Fracture Zone",
          clueTag: "Broken ice rafts separated by deep linear rifts",
          correctiveTip: "Sharp linear cracks breaking an ice sheet into drifting blocks are powered by Tectonics.",
          elevationProfile: [0.68, 0.68, 0.66, 0.62, 0.24, 0.18, 0.2, 0.18, 0.24, 0.62, 0.66, 0.68, 0.68, 0.66, 0.66, 0.68]
        }
      ]
    },
    {
      id: "titan",
      name: "Titan",
      shiftNumber: 7,
      tagline: "Hazy World of Methane Rivers & Ice Bedrock",
      material: "Water-Ice Bedrock & Liquid Methane",
      atmosphere: "Dense Orange Nitrogen-Methane Haze",
      cloudObscured: true,
      dominantSculptors: ["erosion", "volcanism"],
      planetColor: "#d98a36",
      planetBand: "#a65e1c",
      palette: {
        base: "#7a5832",
        mid: "#a67a44",
        high: "#d6ab6d",
        shadow: "#2b1e10",
        accent: "#38bdf8",
        cloud: "#d98a36",
        cloudSwirl: "#b8681f"
      },
      deductionClue: "Wrapped in thick orange haze\u2014Radar reveals liquid methane rivers, shoreline deltas, and hydrocarbon dunes!",
      realWorldFact: "Titan is the only world besides Earth with rain, rivers, and lakes on its surface\u2014except the rain is liquid methane and the pebbles are frozen water ice!",
      tileTemplates: [
        {
          featureKind: "methane_delta",
          dominantSculptor: "erosion",
          title: "Methane River Delta",
          clueTag: "Radar-dark winding river feeding into a flat liquid sea",
          correctiveTip: "Switch to Radar Mode! Winding channels fanning into a dark smooth basin are liquid methane Erosion.",
          cloudObscured: true,
          elevationProfile: [0.64, 0.62, 0.58, 0.48, 0.42, 0.32, 0.24, 0.2, 0.2, 0.22, 0.26, 0.34, 0.44, 0.56, 0.6, 0.62]
        },
        {
          featureKind: "wind_dunes",
          dominantSculptor: "erosion",
          secondarySculptor: "tectonics",
          title: "Hydrocarbon Dune Sea",
          clueTag: "Long parallel wind-swept sand ridges across icy plains",
          correctiveTip: "Parallel sweeping dune streaks in Radar Mode are sculpted by atmospheric wind Erosion!",
          cloudObscured: true,
          elevationProfile: [0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.56, 0.44, 0.44]
        },
        {
          featureKind: "cryovolcano_dome",
          dominantSculptor: "volcanism",
          title: "Icy Cryovolcano",
          clueTag: "Radar-bright broad ice mountain with summit pit",
          correctiveTip: "A broad radar-bright dome with a summit vent on an icy world is Cryovolcanism (Volcanism)!",
          cloudObscured: true,
          elevationProfile: [0.26, 0.32, 0.42, 0.56, 0.72, 0.84, 0.86, 0.66, 0.66, 0.86, 0.84, 0.72, 0.56, 0.42, 0.32, 0.26]
        },
        {
          featureKind: "braided_river",
          dominantSculptor: "erosion",
          secondarySculptor: "impacts",
          title: "Incised Methane Canyon",
          clueTag: "Branching drainage network carving into icy hills",
          correctiveTip: "Tree-like branching networks cutting downhill are carved by flowing liquid Erosion.",
          cloudObscured: true,
          elevationProfile: [0.66, 0.64, 0.54, 0.38, 0.46, 0.3, 0.24, 0.36, 0.28, 0.42, 0.54, 0.62, 0.65, 0.66, 0.66, 0.66]
        }
      ]
    },
    {
      id: "earth",
      name: "Earth",
      shiftNumber: 8,
      tagline: "Living Engine of All Four Sculptors",
      material: "Silicate Rock, Liquid Water & Active Plates",
      atmosphere: "Nitrogen-Oxygen Weather System",
      cloudObscured: false,
      dominantSculptors: ["erosion", "tectonics", "volcanism", "impacts"],
      planetColor: "#3b82f6",
      planetBand: "#22c55e",
      palette: {
        base: "#3b6e5c",
        mid: "#5a8f6f",
        high: "#c9b88b",
        shadow: "#1b3838",
        accent: "#38bdf8"
      },
      deductionClue: "Active rocky ocean world where plate tectonics, volcanoes, rushing rivers, and wind constantly recycle the crust.",
      realWorldFact: "Earth is shaped by all four geological sculptors at once\u2014which is why studying Earth helps geologists decode every other planet in our Solar System!",
      tileTemplates: [
        {
          featureKind: "yardangs",
          dominantSculptor: "erosion",
          title: "Desert Yardang Field",
          clueTag: "Streamlined wind-carved rock fins aligned like ship hulls",
          correctiveTip: "Long, sleek rock ridges carved by sandblasting winds are Yardangs\u2014a classic Erosion landform.",
          elevationProfile: [0.42, 0.58, 0.44, 0.4, 0.6, 0.42, 0.4, 0.62, 0.44, 0.4, 0.58, 0.44, 0.42, 0.56, 0.44, 0.42]
        },
        {
          featureKind: "rift_valley",
          dominantSculptor: "tectonics",
          secondarySculptor: "erosion",
          title: "Continental Rift Valley",
          clueTag: "Steep stepped fault cliffs pulling a continent apart",
          correctiveTip: "Stepped parallel fault walls dropping a wide valley floor mean active plate Tectonics!",
          elevationProfile: [0.74, 0.74, 0.72, 0.6, 0.48, 0.24, 0.18, 0.18, 0.18, 0.24, 0.48, 0.6, 0.72, 0.74, 0.74, 0.74]
        },
        {
          featureKind: "shield_volcano",
          dominantSculptor: "volcanism",
          secondarySculptor: "erosion",
          title: "Oceanic Shield Island",
          clueTag: "Broad basaltic mountain with dark summit caldera",
          correctiveTip: "A broad volcanic mountain with radiating lava ribs and a summit caldera is built by Volcanism.",
          elevationProfile: [0.2, 0.28, 0.4, 0.54, 0.7, 0.82, 0.88, 0.68, 0.68, 0.88, 0.82, 0.7, 0.54, 0.4, 0.28, 0.2]
        },
        {
          featureKind: "central_peak_crater",
          dominantSculptor: "impacts",
          secondarySculptor: "erosion",
          title: "Eroded Impact Structure",
          clueTag: "Circular shock ring & central uplift weathered by time",
          correctiveTip: "Even when weathered by rain, a circular shock ring with a central uplift is an ancient Impact!",
          elevationProfile: [0.48, 0.5, 0.62, 0.68, 0.36, 0.26, 0.32, 0.52, 0.5, 0.32, 0.26, 0.36, 0.68, 0.62, 0.5, 0.48]
        },
        {
          featureKind: "braided_river",
          dominantSculptor: "erosion",
          title: "Glacial Braided River",
          clueTag: "Interweaving silver water channels & gravel bars",
          correctiveTip: "Interweaving channels splitting and rejoining around sediment bars are sculpted by water Erosion.",
          elevationProfile: [0.6, 0.58, 0.46, 0.36, 0.44, 0.3, 0.26, 0.4, 0.32, 0.44, 0.56, 0.6, 0.62, 0.6, 0.6, 0.6]
        }
      ]
    }
  ];
  var WORLD_BY_ID = Object.fromEntries(
    WORLDS.map((w) => [w.id, w])
  );
  var CONCEPT_POPUPS = {
    tutorial_welcome: {
      id: "tutorial_welcome",
      badge: "MISSION BRIEFING \u2022 STEP 1",
      title: "Four Universal Geological Sculptors",
      body: "Every rocky and icy world in our Solar System is shaped by the same four processes: Impacts, Volcanism, Tectonics, and Erosion. Unlabeled orbital tiles are arriving on the belt\u2014sort each tile into its matching gate before it reaches the end!",
      tip: "Click or tap any gate button below (or press keys 1\u20134, or drag a tile straight to its gate).",
      vocabTerm: "Comparative Planetology",
      vocabDef: "Studying landforms on Earth and other planets side-by-side to learn how worlds evolve."
    },
    relief_scanner: {
      id: "relief_scanner",
      badge: "NEW TOOL UNLOCKED \u2022 SHIFT 2",
      title: "Relief & Slope Scanner",
      body: "From straight above, a sunken Impact Crater and a tall Shield Volcano can both look circular! Activate the Relief Scanner to overlay elevation contour lines and a live height cross-section along the bottom of every tile.",
      tip: 'Press [E] or tap "Relief Scan" anytime: craters dip below the plain with a raised rim, while volcanoes rise like domes!',
      vocabTerm: "Topographic Relief",
      vocabDef: "The height difference between the highest peaks and lowest valleys on a planet\u2019s surface."
    },
    radar_mode: {
      id: "radar_mode",
      badge: "NEW TOOL UNLOCKED \u2022 SHIFT 3",
      title: "Orbital Radar Imaging (SAR)",
      body: "This mystery world is wrapped in thick, opaque clouds\u2014regular optical cameras only see blank cloud swirls! Switch to Radar Mode to beam radio waves straight through the atmosphere and map the solid terrain beneath.",
      tip: 'Press [R] or tap "Radar" to see through clouds. Bright radar = rough cliffs/lava; dark radar = smooth plains or liquid.',
      vocabTerm: "Synthetic Aperture Radar (SAR)",
      vocabDef: "A spacecraft instrument that bounces radio waves off a planet\u2019s surface to make detailed maps through thick clouds or darkness."
    },
    overlapping_features: {
      id: "overlapping_features",
      badge: "FIELD TECHNIQUE \u2022 SHIFT 5",
      title: "Overlapping Surface History",
      body: "Real planetary surfaces are layered like a scrapbook! From now on, some tiles show two processes at once\u2014such as fresh lava burying old craters, or a fault cliff cutting across a basin. Identify the dominant sculptor reshaping the tile.",
      tip: "Use the Relief Scanner and check which landform cuts across or covers the other\u2014in geology, the younger feature cuts the older one!",
      vocabTerm: "Cross-Cutting Relationships",
      vocabDef: "A real geology rule: if a lava flow or fault crack cuts across another feature, that lava or fault happened more recently."
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Impact Basin",
      sculptor: "impacts",
      definition: "A giant circular bowl (often with multiple rings) blasted into a planet\u2019s crust by a high-speed asteroid or comet.",
      example: "Caloris Basin on Mercury and Mare Orientale on the Moon."
    },
    {
      term: "Ejecta Rays",
      sculptor: "impacts",
      definition: "Bright streaks of pulverized rock or ice thrown far outward in a star pattern during a meteorite impact.",
      example: "Tycho Crater\u2019s bright rays visible on the Moon with binoculars."
    },
    {
      term: "Central Peak",
      sculptor: "impacts",
      definition: "A mountain in the middle of a large crater formed when deeply compressed rock springs back upward right after impact.",
      example: "Gale Crater on Mars (home of the Curiosity rover)."
    },
    {
      term: "Shield Volcano",
      sculptor: "volcanism",
      definition: "A wide, gently sloping volcanic mountain built layer by layer from runny basalt lava flows.",
      example: "Mauna Loa on Earth and Olympus Mons on Mars."
    },
    {
      term: "Caldera",
      sculptor: "volcanism",
      definition: "A large bowl-shaped collapse pit at the top of a volcano where the roof sank after magma drained out below.",
      example: "K\u012Blauea on Earth and Loki Patera on Io."
    },
    {
      term: "Cryovolcanism",
      sculptor: "volcanism",
      definition: "\u201CIce volcanism\u201D on cold outer worlds, where slushy water, ammonia, or methane erupts instead of molten rock.",
      example: "Smooth ice domes on Europa and icy peaks on Titan."
    },
    {
      term: "Rift Valley",
      sculptor: "tectonics",
      definition: "A deep, straight-walled chasm formed when a planet\u2019s crust stretches and pulls apart along huge fractures.",
      example: "East African Rift on Earth and Valles Marineris on Mars."
    },
    {
      term: "Graben",
      sculptor: "tectonics",
      definition: "A flat-floored trough created when a block of crust drops down between two parallel fault cracks.",
      example: "Stretched plains on Venus, Mars, and Europa."
    },
    {
      term: "Fault Scarp",
      sculptor: "tectonics",
      definition: "A steep, sweeping cliff created when rock layers are shoved up and over each other as a planet\u2019s crust compresses.",
      example: "Giant lobate scarps on shrinking Mercury."
    },
    {
      term: "Braided Channel",
      sculptor: "erosion",
      definition: "A network of winding river paths that split and rejoin around teardrop-shaped islands of gravel or ice.",
      example: "Glacial rivers in Alaska, ancient Mars valleys, and Titan\u2019s methane rivers."
    },
    {
      term: "Yardang",
      sculptor: "erosion",
      definition: "A streamlined ridge of rock carved by relentless desert winds carrying sand grains\u2014shaped like an upside-down boat hull.",
      example: "Lut Desert on Earth and Medusae Fossae on Mars."
    },
    {
      term: "Radar Imaging (SAR)",
      sculptor: "tool",
      definition: "Bouncing radio pulses off a world\u2019s surface to map terrain through thick clouds. Rough terrain glows bright; smooth flats look dark.",
      example: "Used by NASA\u2019s Magellan at Venus and Cassini at Titan."
    },
    {
      term: "Topographic Relief",
      sculptor: "tool",
      definition: "Measuring elevation highs and lows (shown with contour lines and cross-sections) to tell sunken craters apart from tall volcanic domes.",
      example: "Laser altimeters orbiting the Moon and Mars."
    }
  ];

  // src/render/tileRenderer.ts
  function seededRand(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function getPalette(tile, sensorMode) {
    if (sensorMode === "radar") {
      return {
        base: "#0d1b33",
        mid: "#16355e",
        high: "#38bdf8",
        shadow: "#050b16",
        accent: "#fbbf24",
        isRadar: true
      };
    }
    const world = WORLD_BY_ID[tile.worldId];
    return {
      base: world.palette.base,
      mid: world.palette.mid,
      high: world.palette.high,
      shadow: world.palette.shadow,
      accent: world.palette.accent,
      isRadar: false
    };
  }
  function drawFeature(ctx, kind, size, pal, seed, worldId, alpha = 1) {
    const rand = seededRand(seed);
    const cx = size * 0.5;
    const cy = size * 0.48;
    const r = size * 0.32;
    ctx.save();
    ctx.globalAlpha *= alpha;
    switch (kind) {
      case "crater_rays": {
        const rayCount = 13;
        for (let i = 0; i < rayCount; i++) {
          const ang = i / rayCount * Math.PI * 2 + (rand() - 0.5) * 0.25;
          const len = r * (1.35 + rand() * 0.75);
          const spread = 0.045 + rand() * 0.05;
          const grad = ctx.createLinearGradient(
            cx,
            cy,
            cx + Math.cos(ang) * len,
            cy + Math.sin(ang) * len
          );
          grad.addColorStop(0, pal.isRadar ? "rgba(251,191,36,0.75)" : pal.accent);
          grad.addColorStop(0.55, pal.isRadar ? "rgba(56,189,248,0.35)" : pal.high);
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang - spread) * r * 0.52, cy + Math.sin(ang - spread) * r * 0.52);
          ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
          ctx.lineTo(cx + Math.cos(ang + spread) * r * 0.52, cy + Math.sin(ang + spread) * r * 0.52);
          ctx.closePath();
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = pal.high;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.mid;
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
        ctx.clip();
        ctx.beginPath();
        ctx.arc(cx + r * 0.14, cy + r * 0.14, r * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.shadow;
        ctx.globalAlpha *= 0.75;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + r * 0.24, cy + r * 0.24, r * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = pal.base;
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.54, 0, Math.PI * 2);
        ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.lineWidth = Math.max(2, size * 0.018);
        ctx.stroke();
        break;
      }
      case "central_peak_crater": {
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.98, 0, Math.PI * 2);
        ctx.fillStyle = pal.mid;
        ctx.globalAlpha *= 0.55;
        ctx.fill();
        ctx.globalAlpha /= 0.55;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2);
        ctx.fillStyle = pal.high;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.64, 0, Math.PI * 2);
        ctx.fillStyle = pal.shadow;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + r * 0.08, cy + r * 0.08, r * 0.56, 0, Math.PI * 2);
        ctx.fillStyle = pal.base;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.54, 0, Math.PI * 2);
        ctx.strokeStyle = pal.mid;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.14);
        ctx.lineTo(cx + r * 0.28, cy + r * 0.18);
        ctx.lineTo(cx - r * 0.06, cy + r * 0.2);
        ctx.closePath();
        ctx.fillStyle = pal.shadow;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.fill();
        break;
      }
      case "multi_ring_basin": {
        const rings = [0.98, 0.72, 0.44];
        rings.forEach((mult, idx) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r * mult, 0, Math.PI * 2);
          ctx.fillStyle = idx === 2 ? pal.shadow : idx === 1 ? pal.base : pal.mid;
          ctx.fill();
          ctx.strokeStyle = pal.isRadar ? idx === 0 ? pal.high : pal.accent : pal.high;
          ctx.lineWidth = Math.max(2, size * (0.022 - idx * 4e-3));
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx + 3, cy + 3, r * mult * 0.94, 0.2, Math.PI * 1.1);
          ctx.strokeStyle = pal.shadow;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
        ctx.fillStyle = pal.isRadar ? "#081224" : pal.shadow;
        ctx.globalAlpha *= 0.65;
        ctx.fill();
        break;
      }
      case "shield_volcano": {
        const layers = 6;
        for (let i = 0; i < layers; i++) {
          const t = i / (layers - 1);
          const rad = r * (1.08 - t * 0.72);
          ctx.beginPath();
          ctx.ellipse(
            cx - t * 3,
            cy - t * 3,
            rad * 1.06,
            rad * 0.94,
            0.3,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = i < 2 ? pal.mid : i < 4 ? pal.high : pal.accent;
          ctx.globalAlpha *= 0.38;
          ctx.fill();
          ctx.globalAlpha /= 0.38;
          ctx.strokeStyle = pal.isRadar ? pal.high : pal.shadow;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * Math.PI * 2 + 0.2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r * 0.24, cy + Math.sin(a) * r * 0.24);
          ctx.quadraticCurveTo(
            cx + Math.cos(a + 0.14) * r * 0.62,
            cy + Math.sin(a + 0.14) * r * 0.62,
            cx + Math.cos(a - 0.05) * r * 1.02,
            cy + Math.sin(a - 0.05) * r * 1.02
          );
          ctx.strokeStyle = pal.isRadar ? pal.accent : pal.shadow;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 3, r * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = pal.shadow;
        ctx.fill();
        ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        if (worldId === "io" && !pal.isRadar) {
          ctx.beginPath();
          ctx.arc(cx - 3, cy - 3, r * 0.1, 0, Math.PI * 2);
          ctx.fillStyle = "#f97316";
          ctx.fill();
        }
        break;
      }
      case "caldera_pit": {
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * Math.PI * 2 + rand() * 0.3;
          const len = r * (0.85 + rand() * 0.35);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.quadraticCurveTo(
            cx + Math.cos(a + 0.25) * len * 0.6,
            cy + Math.sin(a + 0.25) * len * 0.6,
            cx + Math.cos(a) * len,
            cy + Math.sin(a) * len
          );
          ctx.strokeStyle = pal.isRadar ? pal.accent : pal.shadow;
          ctx.lineWidth = Math.max(4, size * 0.042);
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.beginPath();
        const pts = 18;
        for (let i = 0; i <= pts; i++) {
          const a = i / pts * Math.PI * 2;
          const wobble = r * (0.48 + Math.sin(a * 5 + seed) * 0.06);
          const px = cx + Math.cos(a) * wobble;
          const py = cy + Math.sin(a) * wobble;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = pal.isRadar ? "#0a1930" : pal.shadow;
        ctx.fill();
        ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = pal.isRadar ? "rgba(56,189,248,0.45)" : worldId === "io" ? "#ef4444" : pal.mid;
        ctx.fill();
        break;
      }
      case "lava_channels": {
        ctx.fillStyle = pal.isRadar ? "#091529" : pal.shadow;
        ctx.globalAlpha *= 0.35;
        ctx.fillRect(size * 0.08, size * 0.1, size * 0.84, size * 0.78);
        ctx.globalAlpha /= 0.35;
        for (let c = 0; c < 2; c++) {
          const yOff = (c - 0.5) * size * 0.24;
          ctx.beginPath();
          ctx.moveTo(size * 0.06, cy + yOff - 12);
          ctx.bezierCurveTo(
            size * 0.32,
            cy + yOff + 28,
            size * 0.62,
            cy + yOff - 32,
            size * 0.94,
            cy + yOff + 10
          );
          ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
          ctx.lineWidth = Math.max(8, size * 0.075);
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.strokeStyle = pal.isRadar ? "#061021" : pal.shadow;
          ctx.lineWidth = Math.max(4, size * 0.038);
          ctx.stroke();
          if (worldId === "io" && !pal.isRadar) {
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        }
        break;
      }
      case "cryovolcano_dome": {
        for (let i = 0; i < 4; i++) {
          const rad = r * (0.95 - i * 0.2);
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fillStyle = pal.isRadar ? i % 2 === 0 ? "rgba(56,189,248,0.28)" : "rgba(251,191,36,0.22)" : i % 2 === 0 ? pal.mid : pal.high;
          ctx.fill();
          ctx.strokeStyle = pal.isRadar ? pal.high : pal.accent;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 0.55);
        grad.addColorStop(0, pal.isRadar ? "#fbbf24" : "#ffffff");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = pal.shadow;
        ctx.fill();
        break;
      }
      case "rift_valley": {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.42);
        const len = size * 0.92;
        const w = size * 0.24;
        ctx.fillStyle = pal.high;
        ctx.fillRect(-len * 0.5, -w * 0.72, len, w * 0.22);
        ctx.fillRect(-len * 0.5, w * 0.5, len, w * 0.22);
        ctx.fillStyle = pal.shadow;
        ctx.fillRect(-len * 0.5, -w * 0.5, len, w);
        ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.fillRect(-len * 0.5, w * 0.26, len, w * 0.24);
        ctx.strokeStyle = pal.isRadar ? pal.high : pal.mid;
        ctx.lineWidth = 1.6;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(-len * 0.45, i * 6);
          ctx.lineTo(len * 0.45, i * 6 + (i % 2 === 0 ? 4 : -4));
          ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case "fault_scarp": {
        ctx.beginPath();
        ctx.moveTo(size * 0.14, size * 0.12);
        ctx.quadraticCurveTo(size * 0.62, size * 0.42, size * 0.28, size * 0.86);
        ctx.strokeStyle = pal.shadow;
        ctx.lineWidth = Math.max(12, size * 0.11);
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(size * 0.11, size * 0.12);
        ctx.quadraticCurveTo(size * 0.58, size * 0.42, size * 0.24, size * 0.86);
        ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.lineWidth = Math.max(4, size * 0.036);
        ctx.stroke();
        for (let k = 1; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(size * (0.11 + k * 0.14), size * 0.16);
          ctx.quadraticCurveTo(
            size * (0.58 + k * 0.11),
            size * 0.42,
            size * (0.24 + k * 0.14),
            size * 0.82
          );
          ctx.strokeStyle = pal.isRadar ? pal.high : pal.mid;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        break;
      }
      case "graben_trough": {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(0.35);
        const len = size * 0.9;
        for (const offset of [-size * 0.16, size * 0.14]) {
          const w = size * 0.13;
          ctx.fillStyle = pal.shadow;
          ctx.fillRect(-len * 0.5, offset - w * 0.5, len, w);
          ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
          ctx.fillRect(-len * 0.5, offset - w * 0.5 - 3, len, 3.5);
          ctx.fillRect(-len * 0.5, offset + w * 0.5, len, 3.5);
        }
        ctx.restore();
        break;
      }
      case "ridge_belt": {
        ctx.save();
        ctx.translate(cx, cy);
        const angles = worldId === "europa" ? [-0.55, 0.48, 0.08] : [-0.28, -0.22];
        angles.forEach((ang, aIdx) => {
          ctx.save();
          ctx.rotate(ang);
          const count = worldId === "europa" ? 3 : 6;
          for (let i = 0; i < count; i++) {
            const y = (i - (count - 1) / 2) * (size * (worldId === "europa" ? 0.16 : 0.1));
            ctx.beginPath();
            ctx.moveTo(-size * 0.5, y);
            ctx.bezierCurveTo(
              -size * 0.16,
              y + (i % 2 === 0 ? 8 : -8),
              size * 0.18,
              y - (i % 2 === 0 ? 8 : -8),
              size * 0.5,
              y
            );
            ctx.strokeStyle = pal.shadow;
            ctx.lineWidth = 6;
            ctx.stroke();
            ctx.strokeStyle = worldId === "europa" && !pal.isRadar ? pal.accent : aIdx % 2 === 0 ? pal.high : pal.accent;
            ctx.lineWidth = 2.4;
            ctx.stroke();
          }
          ctx.restore();
        });
        ctx.restore();
        break;
      }
      case "braided_river": {
        const threads = 5;
        for (let t = 0; t < threads; t++) {
          const phase = t * 1.15;
          ctx.beginPath();
          ctx.moveTo(size * 0.06, cy + (t - 2) * 8);
          for (let s = 1; s <= 6; s++) {
            const x = size * (0.06 + s / 6 * 0.88);
            const y = cy + Math.sin(s * 1.2 + phase) * size * 0.14 + (t - 2) * 5;
            ctx.lineTo(x, y);
          }
          ctx.strokeStyle = pal.isRadar ? "#071426" : worldId === "earth" ? "#38bdf8" : pal.shadow;
          ctx.lineWidth = Math.max(4, size * 0.032);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke();
          ctx.strokeStyle = pal.isRadar ? pal.high : pal.high;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        for (let i = 0; i < 4; i++) {
          const ix = size * (0.24 + i * 0.17);
          const iy = cy + (i % 2 === 0 ? -10 : 12);
          ctx.beginPath();
          ctx.ellipse(ix, iy, size * 0.065, size * 0.028, 0.12, 0, Math.PI * 2);
          ctx.fillStyle = pal.high;
          ctx.fill();
        }
        break;
      }
      case "wind_dunes": {
        const rows = 4;
        const cols = 3;
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const dx = size * (0.2 + col * 0.29 + row % 2 * 0.11);
            const dy = size * (0.18 + row * 0.21);
            const dr = size * 0.095;
            ctx.beginPath();
            ctx.arc(dx, dy, dr, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.quadraticCurveTo(dx + dr * 0.22, dy, dx, dy - dr);
            ctx.closePath();
            ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(dx + 3, dy, dr * 0.82, -Math.PI * 0.35, Math.PI * 0.35);
            ctx.strokeStyle = pal.shadow;
            ctx.lineWidth = 3;
            ctx.stroke();
          }
        }
        break;
      }
      case "yardangs": {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.32);
        for (let i = -3; i <= 3; i++) {
          const y = i * size * 0.1;
          const xOff = i % 2 * size * 0.08;
          const len = size * (0.28 + (i + 4) % 3 * 0.08);
          ctx.beginPath();
          ctx.ellipse(xOff + 4, y + 4, len * 0.5, size * 0.028, 0, 0, Math.PI * 2);
          ctx.fillStyle = pal.shadow;
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(xOff, y, len * 0.5, size * 0.025, 0, 0, Math.PI * 2);
          ctx.fillStyle = pal.isRadar ? pal.accent : pal.high;
          ctx.fill();
        }
        ctx.restore();
        break;
      }
      case "methane_delta": {
        ctx.beginPath();
        ctx.moveTo(size * 0.52, size * 0.92);
        ctx.quadraticCurveTo(size * 0.55, size * 0.52, size * 0.92, size * 0.44);
        ctx.lineTo(size * 0.92, size * 0.92);
        ctx.closePath();
        ctx.fillStyle = pal.isRadar ? "#040a17" : "#1e3a5f";
        ctx.fill();
        ctx.strokeStyle = pal.isRadar ? pal.high : pal.accent;
        ctx.lineWidth = 2;
        ctx.stroke();
        const branches = [
          [0.62, 0.62],
          [0.72, 0.56],
          [0.58, 0.75]
        ];
        ctx.beginPath();
        ctx.moveTo(size * 0.1, size * 0.14);
        ctx.bezierCurveTo(size * 0.25, size * 0.42, size * 0.42, size * 0.28, size * 0.56, size * 0.54);
        ctx.strokeStyle = pal.isRadar ? "#061224" : "#38bdf8";
        ctx.lineWidth = Math.max(6, size * 0.055);
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.strokeStyle = pal.isRadar ? pal.accent : pal.high;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        branches.forEach(([bx, by]) => {
          ctx.beginPath();
          ctx.moveTo(size * 0.54, size * 0.52);
          ctx.quadraticCurveTo(size * 0.6, size * 0.62, size * bx, size * by);
          ctx.strokeStyle = pal.isRadar ? "#061224" : "#38bdf8";
          ctx.lineWidth = 4;
          ctx.stroke();
        });
        break;
      }
    }
    ctx.restore();
  }
  function drawCloudCover(ctx, size, worldId, time) {
    const world = WORLD_BY_ID[worldId];
    const baseCol = world?.palette.cloud ?? "#e5d4a1";
    const swirlCol = world?.palette.cloudSwirl ?? "#c2a45f";
    ctx.save();
    ctx.fillStyle = baseCol;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 7; i++) {
      const y = i / 6 * size;
      const shift = Math.sin(time * 0.9 + i * 1.1) * 10;
      ctx.beginPath();
      ctx.moveTo(-10, y);
      ctx.bezierCurveTo(
        size * 0.3,
        y + 18 + shift,
        size * 0.7,
        y - 18 - shift,
        size + 10,
        y + 6
      );
      ctx.strokeStyle = swirlCol;
      ctx.lineWidth = size * 0.14;
      ctx.globalAlpha = 0.45;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const pillH = Math.max(24, size * 0.16);
    const pillY = size * 0.5 - pillH * 0.5;
    ctx.fillStyle = "rgba(10, 18, 32, 0.86)";
    ctx.fillRect(size * 0.08, pillY, size * 0.84, pillH);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(size * 0.08, pillY, size * 0.84, pillH);
    ctx.fillStyle = "#fbbf24";
    ctx.font = `700 ${Math.max(10, Math.round(size * 0.075))}px "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("OPAQUE CLOUDS", size * 0.5, pillY + pillH * 0.34);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = `700 ${Math.max(9, Math.round(size * 0.062))}px "Chakra Petch", sans-serif`;
    ctx.fillText("SWITCH TO RADAR [R]", size * 0.5, pillY + pillH * 0.74);
    ctx.restore();
  }
  function drawReliefOverlay(ctx, tile, size) {
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.44, size * (0.12 * i), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.75)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(size * 0.08, size * 0.48);
    ctx.lineTo(size * 0.92, size * 0.48);
    ctx.stroke();
    const boxH = size * 0.22;
    const boxY = size - boxH - 4;
    const boxX = 6;
    const boxW = size - 12;
    ctx.fillStyle = "rgba(6, 14, 28, 0.88)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    const midY = boxY + boxH * 0.5;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.beginPath();
    ctx.moveTo(boxX + 2, midY);
    ctx.lineTo(boxX + boxW - 2, midY);
    ctx.stroke();
    const prof = tile.elevationProfile;
    ctx.beginPath();
    prof.forEach((v, idx) => {
      const px = boxX + 4 + idx / (prof.length - 1) * (boxW - 8);
      const py = boxY + boxH - 3 - v * (boxH - 6);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.lineTo(boxX + boxW - 4, boxY + boxH - 2);
    ctx.lineTo(boxX + 4, boxY + boxH - 2);
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(0, boxY, 0, boxY + boxH);
    fillGrad.addColorStop(0, "rgba(251, 191, 36, 0.45)");
    fillGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.3)");
    fillGrad.addColorStop(1, "rgba(14, 165, 233, 0.08)");
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.fillStyle = "#bae6fd";
    ctx.font = `700 ${Math.max(8, Math.round(size * 0.055))}px "Space Mono", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("ELEV PROFILE", boxX + 4, boxY + 2);
    ctx.restore();
  }
  function drawTerrainTileCard(ctx, tile, x, y, size, sensorMode, reliefActive, isTarget, time) {
    const pal = getPalette(tile, sensorMode);
    const pad = Math.max(5, Math.round(size * 0.045));
    const inner = size - pad * 2;
    const radius = 10;
    ctx.save();
    ctx.translate(x - size * 0.5, y - size * 0.5);
    ctx.shadowColor = isTarget ? "rgba(56, 189, 248, 0.55)" : "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = isTarget ? 18 : 10;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, radius);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.shadowColor = "transparent";
    let borderCol = isTarget ? "#38bdf8" : "#334155";
    let borderW = isTarget ? 3 : 1.5;
    if (tile.sortingState === "sorted_correct") {
      borderCol = "#22c55e";
      borderW = 3.5;
    } else if (tile.sortingState === "sorted_wrong" || tile.sortingState === "missed") {
      borderCol = "#ef4444";
      borderW = 3.5;
    }
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = borderW;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, inner, inner, radius - 3);
    ctx.clip();
    ctx.translate(pad, pad);
    if (tile.cloudObscured && sensorMode === "optical") {
      drawCloudCover(ctx, inner, tile.worldId, time);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, inner, inner);
      bgGrad.addColorStop(0, pal.mid);
      bgGrad.addColorStop(1, pal.base);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, inner, inner);
      const rand = seededRand(tile.seed + 77);
      ctx.strokeStyle = pal.isRadar ? "rgba(56, 189, 248, 0.14)" : "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        const ry = rand() * inner;
        ctx.moveTo(0, ry);
        ctx.bezierCurveTo(
          inner * 0.35,
          ry + (rand() - 0.5) * 28,
          inner * 0.65,
          ry + (rand() - 0.5) * 28,
          inner,
          ry + (rand() - 0.5) * 16
        );
        ctx.stroke();
      }
      if (tile.secondarySculptor) {
        const secKind = tile.secondarySculptor === "impacts" ? "crater_rays" : tile.secondarySculptor === "tectonics" ? "graben_trough" : tile.secondarySculptor === "volcanism" ? "lava_channels" : "wind_dunes";
        drawFeature(ctx, secKind, inner, pal, tile.seed + 313, tile.worldId, 0.28);
      }
      drawFeature(ctx, tile.featureKind, inner, pal, tile.seed, tile.worldId, 1);
      if (pal.isRadar) {
        const scanY = (time * 42 + tile.seed) % inner;
        const scanGrad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 4);
        scanGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        scanGrad.addColorStop(1, "rgba(56, 189, 248, 0.32)");
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 12, inner, 16);
      }
      if (reliefActive) {
        drawReliefOverlay(ctx, tile, inner);
      }
    }
    ctx.strokeStyle = "rgba(226, 232, 240, 0.45)";
    ctx.lineWidth = 1.2;
    const tick = 8;
    ctx.beginPath();
    ctx.moveTo(5, 5 + tick);
    ctx.lineTo(5, 5);
    ctx.lineTo(5 + tick, 5);
    ctx.moveTo(inner - 5 - tick, 5);
    ctx.lineTo(inner - 5, 5);
    ctx.lineTo(inner - 5, 5 + tick);
    ctx.stroke();
    const tagText = tile.cloudObscured && sensorMode === "optical" ? "OPTICAL" : sensorMode === "radar" ? "SAR RADAR" : "OPTICAL";
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(6, 6, 56, 15);
    ctx.fillStyle = sensorMode === "radar" ? "#38bdf8" : "#e2e8f0";
    ctx.font = '700 9px "Space Mono", monospace';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(tagText, 10, 14);
    if (tile.secondarySculptor && !(tile.cloudObscured && sensorMode === "optical")) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.fillRect(inner - 54, 6, 48, 15);
      ctx.fillStyle = "#fbbf24";
      ctx.textAlign = "right";
      ctx.fillText("MULTI", inner - 10, 14);
    }
    if (isTarget && tile.sortingState === "belt") {
      const pulse = 0.65 + Math.sin(time * 6) * 0.35;
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, inner - 2, inner - 2);
    }
    ctx.restore();
    if (tile.sortingState === "sorted_correct" || tile.sortingState === "sorted_wrong") {
      const sc = SCULPTORS[tile.dominantSculptor];
      ctx.fillStyle = tile.sortingState === "sorted_correct" ? "rgba(34, 197, 94, 0.25)" : "rgba(239, 68, 68, 0.28)";
      ctx.beginPath();
      ctx.roundRect(0, 0, size, size, radius);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${Math.max(11, Math.round(size * 0.11))}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        tile.sortingState === "sorted_correct" ? `\u2713 ${sc.label.toUpperCase()}` : "\u2717 MISSED",
        size * 0.5,
        size * 0.5
      );
    }
    ctx.restore();
  }

  // src/engine/game.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    discoveredWorlds: [],
    tutorialCompleted: false
  };
  var OrbitalTerrainGame = class extends eventemitter3_default {
    canvas;
    ctx;
    audio;
    bgImage = null;
    rafId = 0;
    lastTimestamp = 0;
    elapsedTime = 0;
    conveyorOffset = 0;
    tickAccumulator = 0;
    // Layout metrics in CSS px
    viewW = 1280;
    viewH = 720;
    beltY = 340;
    beltH = 220;
    beltLeft = 60;
    beltRight = 1220;
    tileSize = 160;
    // Game state
    screen = "title";
    score = 0;
    highScore = 0;
    lives = 4;
    maxLives = 4;
    streak = 0;
    bestStreak = 0;
    shiftIndex = 0;
    tilesSortedInShift = 0;
    tilesRequiredInShift = 5;
    correctCount = 0;
    totalAttempts = 0;
    sensorMode = "optical";
    radarUnlocked = false;
    reliefUnlocked = false;
    reliefActive = false;
    isPaused = false;
    glossaryOpen = false;
    activePopup = null;
    shownPopups = /* @__PURE__ */ new Set();
    tutorialStep = 0;
    discoveredWorlds = /* @__PURE__ */ new Set();
    tutorialCompleted = false;
    // Active tiles & shift queue
    nextTileId = 1;
    tiles = [];
    spawnTimer = 0;
    tileQueueIndex = 0;
    shiftEvidence = this.createEmptyEvidence("moon");
    deductionCandidates = [];
    // Visual juice
    particles = [];
    banners = [];
    screenFlash = { color: "#22c55e", alpha: 0 };
    // Pointer drag state
    draggingTileId = null;
    dragStartX = 0;
    dragStartY = 0;
    // Gamepad edge detection
    prevGamepadButtons = [];
    // Auto-save cleanup
    unsubAutoSave = null;
    resizeHandler;
    constructor(canvas) {
      super();
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.audio = new GameAudio();
      this.resizeHandler = () => this.handleResize();
      window.addEventListener("resize", this.resizeHandler);
      this.bindCanvasPointer();
      this.handleResize();
      this.loadBackdrop();
      this.spawnTitleShowcaseTiles();
    }
    async init() {
      await this.audio.preload();
      const saved = await loadState("orbital_terrain_save", DEFAULT_SAVE);
      if (saved && typeof saved === "object") {
        this.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
        this.bestStreak = Number.isFinite(saved.bestStreak) ? saved.bestStreak : 0;
        this.tutorialCompleted = Boolean(saved.tutorialCompleted);
        if (Array.isArray(saved.discoveredWorlds)) {
          saved.discoveredWorlds.forEach((w) => {
            if (WORLD_BY_ID[w]) this.discoveredWorlds.add(w);
          });
        }
      }
      this.unsubAutoSave = registerAutoSave(
        () => ({
          orbital_terrain_save: this.buildSaveSnapshot()
        }),
        { intervalMs: 12e3 }
      );
      this.emitState();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.highScore, this.score),
        bestStreak: Math.max(this.bestStreak, this.streak),
        discoveredWorlds: Array.from(this.discoveredWorlds),
        tutorialCompleted: this.tutorialCompleted
      };
    }
    persistProgress() {
      this.highScore = Math.max(this.highScore, this.score);
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      saveState("orbital_terrain_save", this.buildSaveSnapshot()).catch(() => {
      });
    }
    loadBackdrop() {
      const img = new Image();
      img.src = "assets/bg_orbital_lab.png";
      img.onload = () => {
        this.bgImage = img;
      };
    }
    handleResize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewW = Math.max(320, window.innerWidth);
      this.viewH = Math.max(320, window.innerHeight);
      this.canvas.width = Math.round(this.viewW * dpr);
      this.canvas.height = Math.round(this.viewH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isPortrait = this.viewH > this.viewW;
      const isShort = this.viewH < 500;
      const topSafe = isShort ? 58 : isPortrait ? 92 : 76;
      const bottomSafe = isShort ? 118 : isPortrait ? 198 : 162;
      const availH = Math.max(120, this.viewH - topSafe - bottomSafe);
      this.beltY = topSafe + availH * 0.5;
      this.tileSize = Math.round(
        Math.max(108, Math.min(184, availH * 0.78, this.viewW * (isPortrait ? 0.42 : 0.22)))
      );
      this.beltH = Math.round(this.tileSize * 1.18);
      this.beltLeft = Math.max(18, Math.round(this.viewW * 0.04));
      this.beltRight = this.viewW - this.beltLeft;
    }
    bindCanvasPointer() {
      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing" || this.isPaused || this.activePopup || this.glossaryOpen) {
          return;
        }
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const beltTiles = this.getActiveBeltTiles();
        for (const tile of beltTiles) {
          const half = tile.screenSize * 0.52;
          if (px >= tile.screenX - half && px <= tile.screenX + half && py >= tile.screenY - half && py <= tile.screenY + half) {
            tile.isDragging = true;
            tile.dragX = px;
            tile.dragY = py;
            this.draggingTileId = tile.id;
            this.dragStartX = px;
            this.dragStartY = py;
            this.canvas.setPointerCapture(e.pointerId);
            this.audio.playUiClick();
            return;
          }
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.draggingTileId === null) return;
        const tile = this.tiles.find((t) => t.id === this.draggingTileId);
        if (!tile) return;
        const rect = this.canvas.getBoundingClientRect();
        tile.dragX = e.clientX - rect.left;
        tile.dragY = e.clientY - rect.top;
      });
      const endDrag = (e) => {
        if (this.draggingTileId === null) return;
        const tile = this.tiles.find((t) => t.id === this.draggingTileId);
        this.draggingTileId = null;
        if (!tile) return;
        tile.isDragging = false;
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const dy = py - this.dragStartY;
        const dropZoneY = this.beltY + this.beltH * 0.45;
        if (py >= dropZoneY || dy > 55) {
          const idx = Math.max(
            0,
            Math.min(3, Math.floor(px / Math.max(1, this.viewW) * 4))
          );
          const chosen = SCULPTOR_ORDER[idx];
          this.sortSpecificTile(tile, chosen);
        }
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    spawnTitleShowcaseTiles() {
      this.tiles = [];
      const sampleWorlds = ["moon", "mars", "europa", "earth"];
      sampleWorlds.forEach((wid, i) => {
        const world = WORLD_BY_ID[wid];
        const tpl = world.tileTemplates[0];
        this.tiles.push({
          id: this.nextTileId++,
          worldId: wid,
          featureKind: tpl.featureKind,
          dominantSculptor: tpl.dominantSculptor,
          secondarySculptor: tpl.secondarySculptor,
          title: tpl.title,
          clueTag: tpl.clueTag,
          correctiveTip: tpl.correctiveTip,
          elevationProfile: tpl.elevationProfile,
          cloudObscured: false,
          seed: 100 + i * 73,
          progress: 0.14 + i * 0.25,
          screenX: 0,
          screenY: this.beltY,
          screenSize: this.tileSize,
          isDragging: false,
          dragX: 0,
          dragY: 0,
          sortingState: "belt",
          sortTargetX: 0,
          sortTargetY: 0,
          sortAnimTime: 0,
          sortColor: "#38bdf8"
        });
      });
    }
    createEmptyEvidence(worldId) {
      const world = WORLD_BY_ID[worldId];
      return {
        counts: { impacts: 0, volcanism: 0, tectonics: 0, erosion: 0 },
        material: world.material,
        atmosphere: world.atmosphere,
        sampleNotes: []
      };
    }
    getCurrentWorld() {
      return WORLDS[Math.min(this.shiftIndex, WORLDS.length - 1)];
    }
    getBeltSpeed() {
      if (this.tutorialStep > 0) return 0.022;
      return 0.048 + this.shiftIndex * 75e-4;
    }
    startGame(skipTutorial = false) {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.screen = "playing";
      this.score = 0;
      this.lives = this.maxLives;
      this.streak = 0;
      this.shiftIndex = 0;
      this.correctCount = 0;
      this.totalAttempts = 0;
      this.sensorMode = "optical";
      this.radarUnlocked = false;
      this.reliefUnlocked = false;
      this.reliefActive = false;
      this.isPaused = false;
      this.glossaryOpen = false;
      this.shownPopups.clear();
      this.particles = [];
      this.banners = [];
      this.setupShift(0);
      if (!skipTutorial && !this.tutorialCompleted) {
        this.tutorialStep = 1;
        this.showConceptPopup("tutorial_welcome");
      } else {
        this.tutorialStep = 0;
        this.activePopup = null;
      }
      this.emitState();
    }
    setupShift(index) {
      this.shiftIndex = index;
      const world = this.getCurrentWorld();
      this.tiles = [];
      this.tilesSortedInShift = 0;
      this.tilesRequiredInShift = index === 0 ? 4 : index < 3 ? 5 : 6;
      this.tileQueueIndex = 0;
      this.spawnTimer = 0.25;
      this.shiftEvidence = this.createEmptyEvidence(world.id);
      if (index >= 1 && !this.reliefUnlocked) {
        this.reliefUnlocked = true;
        this.reliefActive = true;
        this.showConceptPopup("relief_scanner");
      }
      if (index >= 2 && !this.radarUnlocked) {
        this.radarUnlocked = true;
        this.sensorMode = "optical";
        this.showConceptPopup("radar_mode");
      }
      if (index === 4) {
        this.showConceptPopup("overlapping_features");
      }
      this.spawnNextTile(0.18);
    }
    showConceptPopup(key) {
      if (this.shownPopups.has(key)) return;
      const pop = CONCEPT_POPUPS[key];
      if (!pop) return;
      this.shownPopups.add(key);
      this.activePopup = pop;
      this.emitState();
    }
    dismissPopup() {
      if (!this.activePopup) return;
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.activePopup = null;
      this.emitState();
    }
    skipTutorial() {
      this.tutorialStep = 0;
      this.tutorialCompleted = true;
      this.activePopup = null;
      this.persistProgress();
      this.emitState();
    }
    setSensorMode(mode) {
      this.audio.unlockAndStartBgm();
      if (mode === "radar" && !this.radarUnlocked) return;
      if (this.sensorMode === mode) return;
      this.sensorMode = mode;
      this.audio.playToolToggle(mode === "radar");
      this.emitState();
    }
    toggleReliefScanner() {
      this.audio.unlockAndStartBgm();
      if (!this.reliefUnlocked) return;
      this.reliefActive = !this.reliefActive;
      this.audio.playToolToggle(this.reliefActive);
      this.emitState();
    }
    pause() {
      if (this.screen !== "playing") return;
      this.isPaused = true;
      this.emitState();
    }
    resume() {
      this.isPaused = false;
      this.emitState();
    }
    openGlossary() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.glossaryOpen = true;
      this.emit("glossaryToggle", true);
      this.emitState();
    }
    closeGlossary() {
      this.audio.playUiClick();
      this.glossaryOpen = false;
      this.emit("glossaryToggle", false);
      this.emitState();
    }
    getDiscoveredWorlds() {
      return Array.from(this.discoveredWorlds);
    }
    spawnNextTile(initialProgress = 0.04) {
      const world = this.getCurrentWorld();
      const templates = world.tileTemplates;
      const tpl = templates[this.tileQueueIndex % templates.length];
      this.tileQueueIndex++;
      const tile = {
        id: this.nextTileId++,
        worldId: world.id,
        featureKind: tpl.featureKind,
        dominantSculptor: tpl.dominantSculptor,
        secondarySculptor: tpl.secondarySculptor,
        title: tpl.title,
        clueTag: tpl.clueTag,
        correctiveTip: tpl.correctiveTip,
        elevationProfile: tpl.elevationProfile,
        cloudObscured: Boolean(tpl.cloudObscured ?? world.cloudObscured),
        seed: 1e3 + this.nextTileId * 97 + this.shiftIndex * 31,
        progress: initialProgress,
        screenX: this.beltLeft,
        screenY: this.beltY,
        screenSize: this.tileSize,
        isDragging: false,
        dragX: 0,
        dragY: 0,
        sortingState: "belt",
        sortTargetX: 0,
        sortTargetY: 0,
        sortAnimTime: 0,
        sortColor: "#38bdf8"
      };
      this.tiles.push(tile);
    }
    getActiveBeltTiles() {
      return this.tiles.filter((t) => t.sortingState === "belt").sort((a, b) => b.progress - a.progress);
    }
    sortActiveTile(sculptor) {
      this.audio.unlockAndStartBgm();
      if (this.screen !== "playing" || this.isPaused || this.activePopup || this.glossaryOpen) {
        return false;
      }
      const beltTiles = this.getActiveBeltTiles();
      if (beltTiles.length === 0) return false;
      return this.sortSpecificTile(beltTiles[0], sculptor);
    }
    sortSpecificTile(tile, chosen) {
      if (tile.sortingState !== "belt") return false;
      const gateIdx = SCULPTOR_ORDER.indexOf(chosen);
      tile.sortTargetX = (gateIdx + 0.5) / 4 * this.viewW;
      tile.sortTargetY = this.viewH - 72;
      tile.sortAnimTime = 0;
      this.totalAttempts++;
      this.audio.playGateSnap(chosen);
      const isCorrect = tile.dominantSculptor === chosen;
      const actualMeta = SCULPTORS[tile.dominantSculptor];
      if (isCorrect) {
        tile.sortingState = "sorted_correct";
        tile.sortColor = "#22c55e";
        this.streak++;
        this.correctCount++;
        this.tilesSortedInShift++;
        const speedBonus = Math.round((1 - tile.progress) * 40);
        const streakBonus = Math.min(this.streak, 6) * 20;
        const pts = 100 + speedBonus + streakBonus;
        this.score += pts;
        this.shiftEvidence.counts[tile.dominantSculptor]++;
        if (!this.shiftEvidence.sampleNotes.includes(tile.title)) {
          this.shiftEvidence.sampleNotes.push(tile.title);
        }
        this.audio.playCorrect(this.streak);
        this.triggerFlash("#22c55e", 0.16);
        this.spawnParticles(tile.screenX, tile.screenY, actualMeta.color, 18);
        this.banners.push({
          x: Math.max(120, Math.min(this.viewW - 120, tile.screenX)),
          y: this.beltY - this.beltH * 0.5 - 24,
          text: `+${pts}  ${actualMeta.label.toUpperCase()}!`,
          subtext: tile.title,
          color: "#4ade80",
          life: 0,
          maxLife: 1.15
        });
        this.emit("feedbackToast", {
          kind: "correct",
          title: `Matched: ${tile.title} \u2192 ${actualMeta.label}`,
          detail: tile.clueTag
        });
        if (navigator.vibrate) {
          try {
            navigator.vibrate(14);
          } catch {
          }
        }
        if (this.tutorialStep === 1) {
          this.tutorialStep = 2;
        } else if (this.tutorialStep === 2 && this.tilesSortedInShift >= 2) {
          this.tutorialStep = 0;
          this.tutorialCompleted = true;
        }
        this.persistProgress();
        if (this.tilesSortedInShift >= this.tilesRequiredInShift) {
          this.enterWorldDeduction();
        }
      } else {
        tile.sortingState = "sorted_wrong";
        tile.sortColor = "#ef4444";
        this.streak = 0;
        this.lives = Math.max(0, this.lives - 1);
        this.audio.playWrong();
        this.triggerFlash("#ef4444", 0.22);
        this.spawnParticles(tile.screenX, tile.screenY, "#ef4444", 14);
        this.banners.push({
          x: tile.screenX,
          y: tile.screenY - this.tileSize * 0.45,
          text: `ACTUAL: ${actualMeta.label.toUpperCase()}`,
          subtext: tile.title,
          color: "#f87171",
          life: 0,
          maxLife: 1.5
        });
        this.emit("feedbackToast", {
          kind: "wrong",
          title: `Not ${SCULPTORS[chosen].label} \u2014 That\u2019s ${actualMeta.label}!`,
          detail: tile.correctiveTip
        });
        if (this.lives <= 0) {
          this.triggerGameOver();
        }
      }
      if (this.screen === "playing" && this.getActiveBeltTiles().length === 0) {
        this.spawnTimer = Math.min(this.spawnTimer, 0.35);
      }
      this.emitState();
      return isCorrect;
    }
    enterWorldDeduction() {
      this.screen = "deduction";
      this.tutorialStep = 0;
      this.tutorialCompleted = true;
      const actual = this.getCurrentWorld();
      const others = WORLDS.filter((w) => w.id !== actual.id);
      const shuffled = [...others].sort((a, b) => {
        const ha = (a.shiftNumber * 37 + this.shiftIndex * 13) % 19;
        const hb = (b.shiftNumber * 37 + this.shiftIndex * 13) % 19;
        return ha - hb;
      });
      this.deductionCandidates = [actual, ...shuffled.slice(0, 3)].sort(
        (a, b) => a.name.localeCompare(b.name)
      );
      this.emit("deductionReady", {
        world: actual,
        candidates: this.deductionCandidates,
        evidence: this.shiftEvidence
      });
      this.emitState();
    }
    selectWorldDeduction(worldId) {
      if (this.screen !== "deduction") return false;
      const actual = this.getCurrentWorld();
      const chosen = WORLD_BY_ID[worldId] ?? actual;
      const correct = chosen.id === actual.id;
      this.discoveredWorlds.add(actual.id);
      const bonus = correct ? 350 + this.shiftIndex * 50 : 100;
      this.score += bonus;
      this.audio.playWorldDeduced(correct);
      this.persistProgress();
      this.emit("deductionResult", {
        correct,
        chosen,
        actual,
        bonus
      });
      this.emitState();
      return correct;
    }
    advanceToNextShift() {
      this.audio.playUiClick();
      if (this.shiftIndex + 1 >= WORLDS.length) {
        this.screen = "victory";
        this.persistProgress();
        this.emitState();
        return;
      }
      this.screen = "playing";
      this.lives = Math.min(this.maxLives, this.lives + 1);
      this.setupShift(this.shiftIndex + 1);
      this.emitState();
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.persistProgress();
      this.emitState();
    }
    triggerFlash(color, alpha) {
      this.screenFlash.color = color;
      this.screenFlash.alpha = alpha;
    }
    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2 + Math.random() * 0.4;
        const spd = 70 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 35,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color,
          size: 3 + Math.random() * 4
        });
      }
    }
    pollGamepad() {
      if (this.screen !== "playing" || this.isPaused || this.activePopup || this.glossaryOpen) {
        return;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
      const justPressed = (idx) => Boolean(pressed[idx] && !this.prevGamepadButtons[idx]);
      if (justPressed(0)) this.sortActiveTile("impacts");
      else if (justPressed(1)) this.sortActiveTile("volcanism");
      else if (justPressed(2)) this.sortActiveTile("tectonics");
      else if (justPressed(3)) this.sortActiveTile("erosion");
      else if (justPressed(4) && this.radarUnlocked) {
        this.setSensorMode(this.sensorMode === "optical" ? "radar" : "optical");
      } else if (justPressed(5) && this.reliefUnlocked) {
        this.toggleReliefScanner();
      }
      this.prevGamepadButtons = pressed;
    }
    loop(ts) {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastTimestamp) / 1e3));
      this.lastTimestamp = ts;
      this.pollGamepad();
      this.step(dt);
      this.render();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.step(dt);
      }
      this.render();
    }
    step(dt) {
      this.elapsedTime += dt;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        if (p.life >= p.maxLife) this.particles.splice(i, 1);
      }
      for (let i = this.banners.length - 1; i >= 0; i--) {
        const b = this.banners[i];
        b.life += dt;
        b.y -= 28 * dt;
        if (b.life >= b.maxLife) this.banners.splice(i, 1);
      }
      if (this.screenFlash.alpha > 0) {
        this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - dt * 0.9);
      }
      if (this.screen === "title") {
        this.conveyorOffset = (this.conveyorOffset + dt * 44) % 48;
        for (const tile of this.tiles) {
          tile.progress += dt * 0.045;
          if (tile.progress > 1.08) tile.progress = -0.08;
        }
        return;
      }
      if (this.screen !== "playing" || this.isPaused || this.activePopup || this.glossaryOpen) {
        return;
      }
      const speed = this.getBeltSpeed();
      this.conveyorOffset = (this.conveyorOffset + dt * speed * (this.beltRight - this.beltLeft)) % 48;
      this.tickAccumulator += dt;
      if (this.tickAccumulator >= 0.72) {
        this.tickAccumulator = 0;
        this.audio.playConveyorTick();
      }
      this.spawnTimer -= dt;
      const beltTiles = this.getActiveBeltTiles();
      const leftmost = beltTiles.reduce((min, t) => Math.min(min, t.progress), 1);
      const minSpacing = Math.max(0.28, this.tileSize * 1.28 / Math.max(300, this.beltRight - this.beltLeft));
      if (this.spawnTimer <= 0 && beltTiles.length < 3 && leftmost > minSpacing) {
        this.spawnNextTile(0.03);
        this.spawnTimer = Math.max(1.3, 2.7 - this.shiftIndex * 0.16);
      }
      for (let i = this.tiles.length - 1; i >= 0; i--) {
        const tile = this.tiles[i];
        if (tile.sortingState === "belt") {
          if (!tile.isDragging) {
            tile.progress += speed * dt;
          }
          if (tile.progress >= 0.97) {
            tile.sortingState = "missed";
            tile.sortAnimTime = 0;
            this.streak = 0;
            this.totalAttempts++;
            this.lives = Math.max(0, this.lives - 1);
            this.audio.playWrong();
            this.triggerFlash("#ef4444", 0.24);
            this.emit("feedbackToast", {
              kind: "wrong",
              title: `Missed Tile: ${tile.title}`,
              detail: `Belonged in ${SCULPTORS[tile.dominantSculptor].label}. ${tile.correctiveTip}`
            });
            if (this.lives <= 0) {
              this.triggerGameOver();
            }
            this.emitState();
          }
        } else {
          tile.sortAnimTime += dt;
          if (tile.sortAnimTime >= 0.42) {
            this.tiles.splice(i, 1);
          }
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;
      ctx.fillStyle = "#070d19";
      ctx.fillRect(0, 0, w, h);
      if (this.bgImage) {
        const imgRatio = this.bgImage.width / this.bgImage.height;
        const viewRatio = w / h;
        let dw = w;
        let dh = h;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          dh = w / imgRatio;
          dy = (h - dh) * 0.5;
        } else {
          dw = h * imgRatio;
          dx = (w - dw) * 0.5;
        }
        ctx.save();
        ctx.globalAlpha = 0.48;
        ctx.drawImage(this.bgImage, dx, dy, dw, dh);
        ctx.restore();
      }
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.15, w * 0.5, h * 0.5, w * 0.72);
      vig.addColorStop(0, "rgba(7, 13, 25, 0.12)");
      vig.addColorStop(1, "rgba(4, 8, 16, 0.78)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      this.renderConveyorBelt(ctx);
      const activeTarget = this.getActiveBeltTiles()[0] ?? null;
      const travelSpan = this.beltRight - this.beltLeft - this.tileSize * 0.5;
      for (const tile of this.tiles) {
        let cx = this.beltLeft + this.tileSize * 0.25 + tile.progress * travelSpan;
        let cy = this.beltY;
        let drawSize = this.tileSize;
        let alpha = 1;
        if (tile.isDragging) {
          cx = tile.dragX;
          cy = tile.dragY;
          drawSize = this.tileSize * 1.06;
        } else if (tile.sortingState === "sorted_correct" || tile.sortingState === "sorted_wrong") {
          const t = Math.min(1, tile.sortAnimTime / 0.42);
          const ease = 1 - Math.pow(1 - t, 3);
          cx = cx + (tile.sortTargetX - cx) * ease;
          cy = cy + (tile.sortTargetY - cy) * ease;
          drawSize = this.tileSize * (1 - ease * 0.35);
          alpha = 1 - ease * 0.85;
        } else if (tile.sortingState === "missed") {
          const t = Math.min(1, tile.sortAnimTime / 0.42);
          cx += t * 80;
          alpha = 1 - t;
        }
        tile.screenX = cx;
        tile.screenY = cy;
        tile.screenSize = drawSize;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        drawTerrainTileCard(
          ctx,
          tile,
          cx,
          cy,
          drawSize,
          this.screen === "title" ? "optical" : this.sensorMode,
          this.screen === "playing" && this.reliefActive,
          this.screen === "playing" && activeTarget?.id === tile.id,
          this.elapsedTime
        );
        ctx.restore();
      }
      if (this.screen === "playing" && activeTarget && activeTarget.progress > 0.72) {
        const urgency = Math.min(1, (activeTarget.progress - 0.72) / 0.25);
        const pulse = 0.5 + Math.sin(this.elapsedTime * 14) * 0.5;
        ctx.save();
        ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + urgency * pulse * 0.3})`;
        ctx.fillRect(this.beltRight - 36, this.beltY - this.beltH * 0.5, 36, this.beltH);
        ctx.restore();
      }
      for (const p of this.particles) {
        const a = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const b of this.banners) {
        const a = Math.max(0, 1 - b.life / b.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.textAlign = "center";
        ctx.font = '700 18px "Chakra Petch", sans-serif';
        ctx.fillStyle = "rgba(7, 13, 25, 0.85)";
        ctx.fillText(b.text, b.x + 1, b.y + 1);
        ctx.fillStyle = b.color;
        ctx.fillText(b.text, b.x, b.y);
        if (b.subtext) {
          ctx.font = '600 12px "Space Mono", monospace';
          ctx.fillStyle = "#e2e8f0";
          ctx.fillText(b.subtext, b.x, b.y + 18);
        }
        ctx.restore();
      }
      if (this.screenFlash.alpha > 0) {
        ctx.save();
        ctx.fillStyle = this.screenFlash.color;
        ctx.globalAlpha = this.screenFlash.alpha;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
    renderConveyorBelt(ctx) {
      const left = this.beltLeft;
      const right = this.beltRight;
      const width = right - left;
      const top = this.beltY - this.beltH * 0.5;
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.beginPath();
      ctx.roundRect(left - 8, top - 12, width + 16, this.beltH + 24, 14);
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.32)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(left, top, width, this.beltH, 8);
      ctx.clip();
      const beltGrad = ctx.createLinearGradient(0, top, 0, top + this.beltH);
      beltGrad.addColorStop(0, "#0f172a");
      beltGrad.addColorStop(0.5, "#1e293b");
      beltGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = beltGrad;
      ctx.fillRect(left, top, width, this.beltH);
      const step = 48;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 2;
      for (let x = left - step + this.conveyorOffset; x < right + step; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, top + this.beltH);
        ctx.stroke();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
        ctx.beginPath();
        ctx.moveTo(x + 14, this.beltY - 12);
        ctx.lineTo(x + 24, this.beltY);
        ctx.lineTo(x + 14, this.beltY + 12);
        ctx.stroke();
        ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      }
      const hazardW = 28;
      ctx.fillStyle = "rgba(239, 68, 68, 0.22)";
      ctx.fillRect(right - hazardW, top, hazardW, this.beltH);
      ctx.strokeStyle = "rgba(248, 113, 113, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(right - hazardW, top);
      ctx.lineTo(right - hazardW, top + this.beltH);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#94a3b8";
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("ORBITAL FEED INTAKE \u25B8", left + 8, top - 5);
      ctx.textAlign = "right";
      ctx.fillStyle = "#f87171";
      ctx.fillText("SORT DEADLINE \u25B8", right - 8, top - 5);
      ctx.restore();
    }
    getStateSnapshot() {
      const active = this.getActiveBeltTiles()[0] ?? null;
      const world = this.getCurrentWorld();
      return {
        screen: this.screen,
        score: this.score,
        highScore: Math.max(this.highScore, this.score),
        lives: this.lives,
        maxLives: this.maxLives,
        streak: this.streak,
        bestStreak: Math.max(this.bestStreak, this.streak),
        shiftIndex: this.shiftIndex,
        totalShifts: WORLDS.length,
        worldId: world.id,
        tilesSortedInShift: this.tilesSortedInShift,
        tilesRequiredInShift: this.tilesRequiredInShift,
        correctCount: this.correctCount,
        totalAttempts: this.totalAttempts,
        sensorMode: this.sensorMode,
        radarUnlocked: this.radarUnlocked,
        reliefUnlocked: this.reliefUnlocked,
        reliefActive: this.reliefActive,
        isPaused: this.isPaused,
        activePopup: this.activePopup,
        tutorialStep: this.tutorialStep,
        player: {
          activeTileId: active?.id ?? null,
          activeTileSculptor: active?.dominantSculptor ?? null,
          beltSpeed: this.getBeltSpeed()
        }
      };
    }
    emitState() {
      this.emit("stateChanged", this.getStateSnapshot());
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.resizeHandler);
      this.unsubAutoSave?.();
      this.audio.manager.dispose();
    }
  };

  // src/ui/hud.ts
  var SCULPTOR_SVG = {
    impacts: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/></svg>`,
    volcanism: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19l6-11h6l6 11H3z"/><path d="M9 8c0-2 1.5-3 3-3s3 1 3 3"/><path d="M12 5V2"/></svg>`,
    tectonics: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16l6-5 3 4 5-7 6 5"/><path d="M2 20h20"/><path d="M9 7l3-4 3 4"/></svg>`,
    erosion: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 8c3-2 6 2 9 0s6 2 11 0"/><path d="M2 13c3-2 6 2 9 0s6 2 11 0"/><path d="M2 18c3-2 6 2 9 0s6 2 11 0"/></svg>`
  };
  var HudController = class {
    game;
    isCoarse = false;
    toastTimer = null;
    glossaryTab = "glossary";
    lastPopupId = null;
    // DOM refs
    elTitleOverlay;
    elTitleBest;
    elTopHud;
    elBottomDock;
    elShiftBadge;
    elProgressText;
    elProgressFill;
    elScoreVal;
    elStreakVal;
    elLivesWrap;
    elMuteBtn;
    elPauseBtn;
    elOpticalBtn;
    elRadarBtn;
    elReliefBtn;
    elSensorClue;
    elTutorialStrip;
    elToast;
    elPopupModal;
    elDeductionModal;
    elGlossaryModal;
    elEndModal;
    elPauseModal;
    constructor(game) {
      this.game = game;
      this.isCoarse = window.matchMedia("(pointer: coarse)").matches;
      this.cacheElements();
      this.buildGateButtons();
      this.bindControls();
      this.bindGameEvents();
      this.bindKeyboard();
    }
    cacheElements() {
      const q = (id) => document.getElementById(id);
      this.elTitleOverlay = q("titleOverlay");
      this.elTitleBest = q("titleBestScore");
      this.elTopHud = q("topHud");
      this.elBottomDock = q("bottomDock");
      this.elShiftBadge = q("hudShiftBadge");
      this.elProgressText = q("hudProgressText");
      this.elProgressFill = q("hudProgressFill");
      this.elScoreVal = q("hudScoreVal");
      this.elStreakVal = q("hudStreakVal");
      this.elLivesWrap = q("hudLivesWrap");
      this.elMuteBtn = q("btnMute");
      this.elPauseBtn = q("btnPause");
      this.elOpticalBtn = q("btnOptical");
      this.elRadarBtn = q("btnRadar");
      this.elReliefBtn = q("btnRelief");
      this.elSensorClue = q("sensorClueText");
      this.elTutorialStrip = q("tutorialStrip");
      this.elToast = q("feedbackToast");
      this.elPopupModal = q("popupModal");
      this.elDeductionModal = q("deductionModal");
      this.elGlossaryModal = q("glossaryModal");
      this.elEndModal = q("endModal");
      this.elPauseModal = q("pauseModal");
    }
    buildGateButtons() {
      const grid = document.getElementById("gatesGrid");
      if (!grid) return;
      grid.innerHTML = "";
      SCULPTOR_ORDER.forEach((sc) => {
        const meta = SCULPTORS[sc];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `gate-btn gate-${sc}`;
        btn.dataset.sculptor = sc;
        btn.style.setProperty("--gate-color", meta.color);
        btn.style.setProperty("--gate-tint", meta.bgTint);
        btn.innerHTML = `
        <span class="gate-icon">${SCULPTOR_SVG[sc]}</span>
        <span class="gate-copy">
          <span class="gate-label">${meta.label}</span>
          <span class="gate-hint">${meta.shortHint}</span>
        </span>
        <span class="gate-key">${this.isCoarse ? "TAP" : meta.keyHint}</span>
      `;
        btn.addEventListener("click", () => {
          this.game.sortActiveTile(sc);
          btn.classList.remove("gate-pulse");
          void btn.offsetWidth;
          btn.classList.add("gate-pulse");
        });
        grid.appendChild(btn);
      });
    }
    bindControls() {
      document.getElementById("btnStartShift")?.addEventListener("click", () => {
        this.game.startGame(false);
      });
      document.getElementById("btnTitleGlossary")?.addEventListener("click", () => {
        this.game.openGlossary();
      });
      document.getElementById("btnHudGlossary")?.addEventListener("click", () => {
        this.game.openGlossary();
      });
      this.elMuteBtn.addEventListener("click", () => {
        const muted = this.game.audio.toggleMute();
        this.updateMuteIcon(muted);
      });
      this.elPauseBtn.addEventListener("click", () => {
        const st = this.game.getStateSnapshot();
        if (st.isPaused) this.game.resume();
        else this.game.pause();
      });
      document.getElementById("btnResumeGame")?.addEventListener("click", () => {
        this.game.resume();
      });
      document.getElementById("btnRestartFromPause")?.addEventListener("click", () => {
        this.game.startGame(true);
      });
      this.elOpticalBtn.addEventListener("click", () => {
        this.game.setSensorMode("optical");
      });
      this.elRadarBtn.addEventListener("click", () => {
        this.game.setSensorMode("radar");
      });
      this.elReliefBtn.addEventListener("click", () => {
        this.game.toggleReliefScanner();
      });
      document.getElementById("btnCloseGlossary")?.addEventListener("click", () => {
        this.game.closeGlossary();
      });
      document.getElementById("tabGlossaryTerms")?.addEventListener("click", () => {
        this.glossaryTab = "glossary";
        this.renderGlossaryContent();
      });
      document.getElementById("tabGlossaryWorlds")?.addEventListener("click", () => {
        this.glossaryTab = "worlds";
        this.renderGlossaryContent();
      });
      document.getElementById("btnPlayAgain")?.addEventListener("click", () => {
        this.game.startGame(true);
      });
      document.getElementById("btnEndGlossary")?.addEventListener("click", () => {
        this.game.openGlossary();
      });
    }
    bindGameEvents() {
      this.game.on("stateChanged", (state) => this.syncState(state));
      this.game.on("feedbackToast", (payload) => this.showToast(payload));
      this.game.on("deductionReady", (payload) => this.renderDeductionModal(payload));
      this.game.on("deductionResult", (payload) => this.renderDeductionResult(payload));
      this.game.on("glossaryToggle", (open) => {
        if (open) {
          this.renderGlossaryContent();
          this.elGlossaryModal.classList.remove("hidden");
        } else {
          this.elGlossaryModal.classList.add("hidden");
        }
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        const st = this.game.getStateSnapshot();
        if (e.key === "Escape") {
          if (!this.elGlossaryModal.classList.contains("hidden")) {
            this.game.closeGlossary();
            return;
          }
          if (st.activePopup) {
            this.game.dismissPopup();
            return;
          }
          if (st.screen === "playing") {
            if (st.isPaused) this.game.resume();
            else this.game.pause();
          }
          return;
        }
        if (st.activePopup && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.game.dismissPopup();
          return;
        }
        if (st.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.game.startGame(false);
          return;
        }
        if (st.screen !== "playing" || st.isPaused || st.activePopup) return;
        if (e.key === "1") this.game.sortActiveTile("impacts");
        else if (e.key === "2") this.game.sortActiveTile("volcanism");
        else if (e.key === "3") this.game.sortActiveTile("tectonics");
        else if (e.key === "4") this.game.sortActiveTile("erosion");
        else if (e.key === "o" || e.key === "O") this.game.setSensorMode("optical");
        else if (e.key === "r" || e.key === "R") this.game.setSensorMode("radar");
        else if (e.key === "e" || e.key === "E") this.game.toggleReliefScanner();
        else if (e.key === "g" || e.key === "G") this.game.openGlossary();
      });
    }
    updateMuteIcon(muted) {
      this.elMuteBtn.innerHTML = muted ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>` : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
      this.elMuteBtn.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
    }
    syncState(state) {
      const onTitle = state.screen === "title";
      this.elTitleOverlay.classList.toggle("hidden", !onTitle);
      this.elTopHud.classList.toggle("hidden", onTitle);
      this.elBottomDock.classList.toggle("hidden", state.screen !== "playing");
      this.elTitleBest.textContent = state.highScore > 0 ? `BEST SCORE: ${state.highScore.toLocaleString()}` : "8 SOLAR SYSTEM WORLDS";
      this.elShiftBadge.textContent = `SHIFT ${state.shiftIndex + 1}/${state.totalShifts} \u2022 MYSTERY WORLD`;
      this.elProgressText.textContent = `${state.tilesSortedInShift}/${state.tilesRequiredInShift} TILES`;
      const pct = Math.min(
        100,
        Math.round(state.tilesSortedInShift / Math.max(1, state.tilesRequiredInShift) * 100)
      );
      this.elProgressFill.style.width = `${pct}%`;
      this.elScoreVal.textContent = state.score.toLocaleString();
      this.elStreakVal.textContent = state.streak > 1 ? `\xD7${state.streak}` : "\u2014";
      this.elLivesWrap.innerHTML = "";
      for (let i = 0; i < state.maxLives; i++) {
        const pip = document.createElement("span");
        pip.className = i < state.lives ? "life-pip active" : "life-pip lost";
        pip.textContent = "\u25C6";
        this.elLivesWrap.appendChild(pip);
      }
      this.updateMuteIcon(this.game.audio.isMuted());
      this.elOpticalBtn.classList.toggle("active", state.sensorMode === "optical");
      this.elRadarBtn.classList.toggle("active", state.sensorMode === "radar");
      this.elRadarBtn.disabled = !state.radarUnlocked;
      this.elRadarBtn.classList.toggle("locked", !state.radarUnlocked);
      const world = this.game.getCurrentWorld();
      const needsRadar = world.cloudObscured && state.sensorMode === "optical" && state.radarUnlocked;
      this.elRadarBtn.classList.toggle("attention", needsRadar);
      this.elReliefBtn.classList.toggle("active", state.reliefActive);
      this.elReliefBtn.disabled = !state.reliefUnlocked;
      this.elReliefBtn.classList.toggle("locked", !state.reliefUnlocked);
      this.elSensorClue.textContent = `SURFACE: ${world.material}  \u2022  ATMO: ${world.atmosphere}`;
      if (state.screen === "playing" && state.tutorialStep > 0 && !state.activePopup) {
        this.elTutorialStrip.classList.remove("hidden");
        const sc = state.player.activeTileSculptor;
        if (state.tutorialStep === 1 && sc) {
          const meta = SCULPTORS[sc];
          this.elTutorialStrip.innerHTML = `<strong>TUTORIAL:</strong> Look at the highlighted tile\u2014sort it into <span style="color:${meta.color};font-weight:700">${meta.label.toUpperCase()}</span> (${this.isCoarse ? "tap the gate below or drag the tile down" : `press [${meta.keyHint}] or click ${meta.label}`}).`;
        } else {
          this.elTutorialStrip.innerHTML = `<strong>TUTORIAL:</strong> Great work! Sort the remaining tiles to gather clues and deduce this Mystery World.`;
        }
      } else {
        this.elTutorialStrip.classList.add("hidden");
      }
      if (state.activePopup) {
        if (this.lastPopupId !== state.activePopup.id) {
          this.lastPopupId = state.activePopup.id;
          this.renderConceptPopup(state.activePopup, state.tutorialStep > 0);
        }
        this.elPopupModal.classList.remove("hidden");
      } else {
        this.lastPopupId = null;
        this.elPopupModal.classList.add("hidden");
      }
      this.elPauseModal.classList.toggle(
        "hidden",
        !(state.screen === "playing" && state.isPaused && !state.activePopup)
      );
      this.elDeductionModal.classList.toggle("hidden", state.screen !== "deduction");
      if (state.screen === "gameover" || state.screen === "victory") {
        this.renderEndModal(state);
        this.elEndModal.classList.remove("hidden");
      } else {
        this.elEndModal.classList.add("hidden");
      }
    }
    renderConceptPopup(popup, isTutorial) {
      const vocabHtml = popup.vocabTerm && popup.vocabDef ? `<div class="vocab-box">
             <div class="vocab-label">FIELD GUIDE VOCABULARY \u2022 ${popup.vocabTerm}</div>
             <div class="vocab-def">${popup.vocabDef}</div>
           </div>` : "";
      this.elPopupModal.innerHTML = `
      <div class="modal-card concept-card">
        <div class="modal-badge">${popup.badge}</div>
        <h2 class="modal-title">${popup.title}</h2>
        <p class="modal-body">${popup.body}</p>
        <div class="modal-tip"><strong>TIP:</strong> ${popup.tip}</div>
        ${vocabHtml}
        <div class="modal-actions">
          ${isTutorial ? '<button type="button" id="btnSkipTutorial" class="btn-secondary">Skip Tutorial</button>' : ""}
          <button type="button" id="btnDismissPopup" class="btn-primary">Got It \u2014 Continue \u25B8</button>
        </div>
      </div>
    `;
      document.getElementById("btnDismissPopup")?.addEventListener("click", () => {
        this.game.dismissPopup();
      });
      document.getElementById("btnSkipTutorial")?.addEventListener("click", () => {
        this.game.skipTutorial();
      });
    }
    showToast(payload) {
      this.elToast.className = `feedback-toast toast-${payload.kind}`;
      this.elToast.innerHTML = `
      <div class="toast-title">${payload.title}</div>
      <div class="toast-detail">${payload.detail}</div>
    `;
      this.elToast.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.elToast.classList.add("hidden");
      }, payload.kind === "wrong" ? 4200 : 2400);
    }
    renderDeductionModal(payload) {
      const { candidates, evidence } = payload;
      const barsHtml = SCULPTOR_ORDER.map((sc) => {
        const m = SCULPTORS[sc];
        const count = evidence.counts[sc];
        return `<span class="ev-chip" style="border-color:${m.color};color:${m.color}">${m.label}: <strong>${count}</strong></span>`;
      }).join("");
      const cardsHtml = candidates.map(
        (c) => `
      <button type="button" class="world-choice-btn" data-world="${c.id}">
        <span class="planet-orb" style="background:radial-gradient(circle at 32% 32%, ${c.planetColor}, ${c.planetBand} 70%, #0f172a)"></span>
        <span class="world-choice-info">
          <span class="world-choice-name">${c.name}</span>
          <span class="world-choice-meta">${c.material}</span>
          <span class="world-choice-clue">${c.tagline}</span>
        </span>
      </button>
    `
      ).join("");
      this.elDeductionModal.innerHTML = `
      <div class="modal-card deduction-card">
        <div class="modal-badge">SHIFT COMPLETE \u2022 MYSTERY WORLD DEDUCTION</div>
        <h2 class="modal-title">Which Solar System World Did You Map?</h2>
        <div class="evidence-panel">
          <div class="ev-row"><strong>Surface:</strong> ${evidence.material} &nbsp;|&nbsp; <strong>Atmosphere:</strong> ${evidence.atmosphere}</div>
          <div class="ev-chips">${barsHtml}</div>
        </div>
        <div class="world-choice-grid">${cardsHtml}</div>
      </div>
    `;
      this.elDeductionModal.querySelectorAll(".world-choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const wid = btn.dataset.world;
          this.game.selectWorldDeduction(wid);
        });
      });
    }
    renderDeductionResult(payload) {
      const { correct, actual, bonus } = payload;
      const isLast = actual.shiftNumber >= WORLDS.length;
      this.elDeductionModal.innerHTML = `
      <div class="modal-card deduction-card">
        <div class="modal-badge ${correct ? "badge-good" : "badge-warn"}">
          ${correct ? `\u2713 WORLD DECODED  +${bonus} PTS` : `WORLD IDENTIFIED  +${bonus} PTS`}
        </div>
        <div class="reveal-header">
          <span class="planet-orb orb-lg" style="background:radial-gradient(circle at 32% 32%, ${actual.planetColor}, ${actual.planetBand} 70%, #0f172a)"></span>
          <div>
            <h2 class="modal-title" style="margin:0">${actual.name}</h2>
            <div class="reveal-tagline">${actual.tagline}</div>
          </div>
        </div>
        <p class="modal-body">${actual.deductionClue}</p>
        <div class="vocab-box">
          <div class="vocab-label">REAL-WORLD PLANETARY SCIENCE</div>
          <div class="vocab-def">${actual.realWorldFact}</div>
        </div>
        <div class="modal-actions">
          <button type="button" id="btnNextShift" class="btn-primary">
            ${isLast ? "Finish Expedition \u25B8" : `Launch Shift ${actual.shiftNumber + 1} \u25B8`}
          </button>
        </div>
      </div>
    `;
      document.getElementById("btnNextShift")?.addEventListener("click", () => {
        this.game.advanceToNextShift();
      });
    }
    renderGlossaryContent() {
      const body = document.getElementById("glossaryBody");
      const tabTerms = document.getElementById("tabGlossaryTerms");
      const tabWorlds = document.getElementById("tabGlossaryWorlds");
      if (!body || !tabTerms || !tabWorlds) return;
      tabTerms.classList.toggle("active", this.glossaryTab === "glossary");
      tabWorlds.classList.toggle("active", this.glossaryTab === "worlds");
      if (this.glossaryTab === "glossary") {
        body.innerHTML = GLOSSARY_ENTRIES.map((g) => {
          const badgeColor = g.sculptor === "tool" ? "#38bdf8" : SCULPTORS[g.sculptor].color;
          const badgeLabel = g.sculptor === "tool" ? "INSTRUMENT" : SCULPTORS[g.sculptor].label.toUpperCase();
          return `
          <div class="glossary-item">
            <div class="glossary-item-head">
              <strong>${g.term}</strong>
              <span class="glossary-tag" style="color:${badgeColor};border-color:${badgeColor}">${badgeLabel}</span>
            </div>
            <p class="glossary-def">${g.definition}</p>
            <div class="glossary-ex"><em>Example:</em> ${g.example}</div>
          </div>
        `;
        }).join("");
      } else {
        const discovered = new Set(this.game.getDiscoveredWorlds());
        body.innerHTML = WORLDS.map((w) => {
          const unlocked = discovered.has(w.id);
          const sculpts = w.dominantSculptors.map((s) => SCULPTORS[s].label).join(" \u2022 ");
          return `
          <div class="glossary-item ${unlocked ? "" : "world-locked"}">
            <div class="glossary-item-head">
              <span class="world-row-title">
                <span class="planet-orb orb-sm" style="background:radial-gradient(circle at 32% 32%, ${w.planetColor}, ${w.planetBand} 70%, #0f172a)"></span>
                <strong>Shift ${w.shiftNumber}: ${unlocked ? w.name : "Undiscovered World"}</strong>
              </span>
              <span class="glossary-tag">${unlocked ? "DECODED" : "LOCKED"}</span>
            </div>
            <p class="glossary-def">${unlocked ? w.deductionClue : "Complete this orbital shift to unlock full planetary telemetry."}</p>
            ${unlocked ? `<div class="glossary-ex"><strong>Dominant Sculptors:</strong> ${sculpts} &nbsp;|&nbsp; <strong>Surface:</strong> ${w.material}</div>` : ""}
          </div>
        `;
        }).join("");
      }
    }
    renderEndModal(state) {
      const isVictory = state.screen === "victory";
      const acc = state.totalAttempts > 0 ? Math.round(state.correctCount / state.totalAttempts * 100) : 0;
      const titleEl = document.getElementById("endModalTitle");
      const badgeEl = document.getElementById("endModalBadge");
      const statsEl = document.getElementById("endModalStats");
      if (titleEl) {
        titleEl.textContent = isVictory ? "Solar System Survey Complete!" : "Orbital Shift Ended";
      }
      if (badgeEl) {
        badgeEl.textContent = isVictory ? "ALL 8 WORLDS DECODED" : `REACHED SHIFT ${state.shiftIndex + 1} OF ${state.totalShifts}`;
      }
      if (statsEl) {
        statsEl.innerHTML = `
        <div class="stat-tile"><span class="stat-k">SCORE</span><span class="stat-v">${state.score.toLocaleString()}</span></div>
        <div class="stat-tile"><span class="stat-k">BEST</span><span class="stat-v">${state.highScore.toLocaleString()}</span></div>
        <div class="stat-tile"><span class="stat-k">ACCURACY</span><span class="stat-v">${acc}%</span></div>
        <div class="stat-tile"><span class="stat-k">BEST STREAK</span><span class="stat-v">\xD7${state.bestStreak}</span></div>
      `;
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      throw new Error("Missing #gameCanvas element");
    }
    const game = new OrbitalTerrainGame(canvas);
    new HudController(game);
    const handle = {
      get state() {
        return game.getStateSnapshot();
      },
      sim(seconds) {
        game.sim(seconds);
      },
      pause() {
        game.pause();
      },
      resume() {
        game.resume();
      },
      startGame(skipTutorial) {
        game.startGame(skipTutorial);
      },
      sortActiveTile(sculptor) {
        return game.sortActiveTile(sculptor);
      },
      selectWorldDeduction(worldId) {
        return game.selectWorldDeduction(worldId);
      },
      setSensorMode(mode) {
        game.setSensorMode(mode);
      },
      toggleReliefScanner() {
        game.toggleReliefScanner();
      },
      dismissPopup() {
        game.dismissPopup();
      },
      openGlossary() {
        game.openGlossary();
      },
      closeGlossary() {
        game.closeGlossary();
      }
    };
    window.game = handle;
    window.addEventListener("beforeunload", () => {
      game.dispose();
    });
    await game.init();
  }
  bootstrap().catch((err) => {
    console.error("[OrbitalTerrainSorter] Boot error:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zZngudHMiLCAiLi4vc3JjL2RhdGEvZ2VvbG9neURhdGEudHMiLCAiLi4vc3JjL3JlbmRlci90aWxlUmVuZGVyZXIudHMiLCAiLi4vc3JjL2VuZ2luZS9nYW1lLnRzIiwgIi4uL3NyYy91aS9odWQudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFNjdWxwdG9yIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBTQ1VMUFRPUl9GUkVROiBSZWNvcmQ8U2N1bHB0b3IsIG51bWJlcj4gPSB7XG4gIGltcGFjdHM6IDMzMCxcbiAgdm9sY2FuaXNtOiAzOTIsXG4gIHRlY3RvbmljczogNDQwLFxuICBlcm9zaW9uOiA1MjMuMjUsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHVibGljIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdvcmJpdGFsX3RlcnJhaW5fc29ydGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX29yYml0YWxfbGFiLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjYsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjYsIGZhZGVNczogMzAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0KSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWEpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBhLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2ODAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkyMCwgbm93ICsgMC4wNDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA1NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgcGxheVRvb2xUb2dnbGUoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgY29uc3QgZjAgPSBhY3RpdmUgPyA1MjAgOiA3ODA7XG4gICAgY29uc3QgZjEgPSBhY3RpdmUgPyA5ODAgOiA0ODA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZjEsIG5vdyArIDAuMDkpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjExKTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5R2F0ZVNuYXAoc2N1bHB0b3I6IFNjdWxwdG9yKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc3F1YXJlJztcbiAgICBjb25zdCBiYXNlID0gU0NVTFBUT1JfRlJFUVtzY3VscHRvcl07XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlICogMC41LCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlICogMC44NSwgbm93ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDcsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDU1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29ycmVjdChzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHNlbWl0b25lQm9vc3QgPSBNYXRoLm1pbihzdHJlYWssIDgpO1xuICAgIGNvbnN0IHJvb3QgPSA1MjMuMjUgKiBNYXRoLnBvdygyLCBzZW1pdG9uZUJvb3N0IC8gMjQpO1xuICAgIGNvbnN0IG5vdGVzID0gW3Jvb3QsIHJvb3QgKiAxLjI1LCByb290ICogMS41XTtcblxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNDU7XG4gICAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yMik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjI0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V3JvbmcoKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zYzIgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjMi50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIxMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQ1LCBub3cgKyAwLjE4KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNTUsIG5vdyk7XG4gICAgb3NjMi5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMTAsIG5vdyArIDAuMTgpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIyKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBvc2MyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGEub3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2MyLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yMyk7XG4gICAgb3NjMi5zdG9wKG5vdyArIDAuMjMpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb252ZXlvclRpY2soKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMjUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDY1LCBub3cgKyAwLjAzKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMzUsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDM1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V29ybGREZWR1Y2VkKGNvcnJlY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWEpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBhLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IGNvcnJlY3RcbiAgICAgID8gWzM5MiwgNDkzLjg4LCA1ODcuMzMsIDc4My45OV1cbiAgICAgIDogWzMxMS4xMywgMjc3LjE4LCAyMzMuMDhdO1xuICAgIGZyZXFzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDg7XG4gICAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBjb3JyZWN0ID8gJ3RyaWFuZ2xlJyA6ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKGNvcnJlY3QgPyAwLjE3IDogMC4xMSwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzQpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNik7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRQb3B1cCxcbiAgR2xvc3NhcnlFbnRyeSxcbiAgU2N1bHB0b3IsXG4gIFNjdWxwdG9yTWV0YSxcbiAgV29ybGRJZCxcbiAgV29ybGRTcGVjLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTQ1VMUFRPUlM6IFJlY29yZDxTY3VscHRvciwgU2N1bHB0b3JNZXRhPiA9IHtcbiAgaW1wYWN0czoge1xuICAgIGlkOiAnaW1wYWN0cycsXG4gICAgbGFiZWw6ICdJbXBhY3RzJyxcbiAgICBrZXlIaW50OiAnMScsXG4gICAgY29sb3I6ICcjZjU5ZTBiJyxcbiAgICBiZ1RpbnQ6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4xOCknLFxuICAgIHNob3J0SGludDogJ0NyYXRlcnMsIHJhaXNlZCByaW1zLCBjZW50cmFsIHBlYWtzICYgZWplY3RhIHJheXMnLFxuICB9LFxuICB2b2xjYW5pc206IHtcbiAgICBpZDogJ3ZvbGNhbmlzbScsXG4gICAgbGFiZWw6ICdWb2xjYW5pc20nLFxuICAgIGtleUhpbnQ6ICcyJyxcbiAgICBjb2xvcjogJyNlZjQ0NDQnLFxuICAgIGJnVGludDogJ3JnYmEoMjM5LCA2OCwgNjgsIDAuMTgpJyxcbiAgICBzaG9ydEhpbnQ6ICdTaGllbGQgZG9tZXMsIGNhbGRlcmFzLCBsYXZhIGZsb3dzICYgaWN5IGNyeW9kb21lcycsXG4gIH0sXG4gIHRlY3Rvbmljczoge1xuICAgIGlkOiAndGVjdG9uaWNzJyxcbiAgICBsYWJlbDogJ1RlY3RvbmljcycsXG4gICAga2V5SGludDogJzMnLFxuICAgIGNvbG9yOiAnI2E4NTVmNycsXG4gICAgYmdUaW50OiAncmdiYSgxNjgsIDg1LCAyNDcsIDAuMTgpJyxcbiAgICBzaG9ydEhpbnQ6ICdSaWZ0IHZhbGxleXMsIGZhdWx0IHNjYXJwcywgZ3JhYmVucyAmIHJpZGdlIGJlbHRzJyxcbiAgfSxcbiAgZXJvc2lvbjoge1xuICAgIGlkOiAnZXJvc2lvbicsXG4gICAgbGFiZWw6ICdFcm9zaW9uJyxcbiAgICBrZXlIaW50OiAnNCcsXG4gICAgY29sb3I6ICcjMDZiNmQ0JyxcbiAgICBiZ1RpbnQ6ICdyZ2JhKDYsIDE4MiwgMjEyLCAwLjE4KScsXG4gICAgc2hvcnRIaW50OiAnQnJhaWRlZCByaXZlcnMsIHdpbmQgZHVuZXMsIHlhcmRhbmdzICYgZGVsdGFzJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTQ1VMUFRPUl9PUkRFUjogU2N1bHB0b3JbXSA9IFtcbiAgJ2ltcGFjdHMnLFxuICAndm9sY2FuaXNtJyxcbiAgJ3RlY3RvbmljcycsXG4gICdlcm9zaW9uJyxcbl07XG5cbmV4cG9ydCBjb25zdCBXT1JMRFM6IFdvcmxkU3BlY1tdID0gW1xuICB7XG4gICAgaWQ6ICdtb29uJyxcbiAgICBuYW1lOiAnVGhlIE1vb24nLFxuICAgIHNoaWZ0TnVtYmVyOiAxLFxuICAgIHRhZ2xpbmU6ICdBbmNpZW50IEFpcmxlc3MgSW1wYWN0IFJlY29yZCcsXG4gICAgbWF0ZXJpYWw6ICdTaWxpY2F0ZSBSb2NrICYgQmFzYWx0JyxcbiAgICBhdG1vc3BoZXJlOiAnTm9uZSAoQWlybGVzcyBWYWN1dW0pJyxcbiAgICBjbG91ZE9ic2N1cmVkOiBmYWxzZSxcbiAgICBkb21pbmFudFNjdWxwdG9yczogWydpbXBhY3RzJywgJ3ZvbGNhbmlzbSddLFxuICAgIHBsYW5ldENvbG9yOiAnIzk0YTNiOCcsXG4gICAgcGxhbmV0QmFuZDogJyM2NDc0OGInLFxuICAgIHBhbGV0dGU6IHtcbiAgICAgIGJhc2U6ICcjNmY3NjgyJyxcbiAgICAgIG1pZDogJyM4YjkzYTAnLFxuICAgICAgaGlnaDogJyNjYmQ1ZTEnLFxuICAgICAgc2hhZG93OiAnIzI3MmMzNScsXG4gICAgICBhY2NlbnQ6ICcjZTJlOGYwJyxcbiAgICB9LFxuICAgIGRlZHVjdGlvbkNsdWU6XG4gICAgICAnQWlybGVzcyByb2NreSB3b3JsZCBjb3ZlcmVkIGluIGJyaWdodCByYXllZCBpbXBhY3QgY3JhdGVycyBhbmQgZGFyayBhbmNpZW50IGJhc2FsdCBsYXZhIHBsYWlucy4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnQmVjYXVzZSB0aGUgTW9vbiBoYXMgbm8gd2luZCBvciBsaXF1aWQgd2F0ZXIsIGltcGFjdCBjcmF0ZXJzIGFuZCBhc3Ryb25hdXRzXHUyMDE5IGZvb3RwcmludHMgY2FuIGxhc3QgZm9yIG1pbGxpb25zIG9mIHllYXJzIHdpdGhvdXQgZXJvZGluZyEnLFxuICAgIHRpbGVUZW1wbGF0ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdjcmF0ZXJfcmF5cycsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICdpbXBhY3RzJyxcbiAgICAgICAgdGl0bGU6ICdSYXllZCBJbXBhY3QgQ3JhdGVyJyxcbiAgICAgICAgY2x1ZVRhZzogJ0JyaWdodCByYWRpYWwgZWplY3RhIHN0cmVha3MgYXJvdW5kIGNpcmN1bGFyIGJvd2wnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdTdGFyLWxpa2Ugc3RyZWFrcyAoZWplY3RhIHJheXMpIHNwcmF5aW5nIG91dHdhcmQgZnJvbSBhIGNpcmN1bGFyIGJvd2wgYXJlIGEgaGFsbG1hcmsgb2YgYW4gSW1wYWN0IGNyYXRlci4nLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC40OCwgMC41LCAwLjU0LCAwLjcyLCAwLjQyLCAwLjIsIDAuMTYsIDAuMjIsIDAuMTYsIDAuMiwgMC40MiwgMC43MiwgMC41NCwgMC41LCAwLjQ4LCAwLjQ3XSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnY2VudHJhbF9wZWFrX2NyYXRlcicsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICdpbXBhY3RzJyxcbiAgICAgICAgdGl0bGU6ICdDZW50cmFsLVBlYWsgQ3JhdGVyJyxcbiAgICAgICAgY2x1ZVRhZzogJ1RlcnJhY2VkIGNpcmN1bGFyIHJpbSB3aXRoIHJlYm91bmRpbmcgbWlkZGxlIG1vdW50YWluJyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnQSBzaGFycCBjZW50cmFsIHBlYWsgaW5zaWRlIGEgY2lyY3VsYXIgYm93bCBmb3JtcyB3aGVuIHJvY2sgcmVib3VuZHMgcmlnaHQgYWZ0ZXIgYSBodWdlIG1ldGVvcml0ZSBJbXBhY3QuJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNDUsIDAuNDgsIDAuNjUsIDAuNzYsIDAuMzUsIDAuMTgsIDAuMjQsIDAuNTYsIDAuNTQsIDAuMjQsIDAuMTgsIDAuMzUsIDAuNzYsIDAuNjUsIDAuNDgsIDAuNDVdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdsYXZhX2NoYW5uZWxzJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3ZvbGNhbmlzbScsXG4gICAgICAgIHRpdGxlOiAnU2ludW91cyBCYXNhbHQgUmlsbGUnLFxuICAgICAgICBjbHVlVGFnOiAnRGFyayBzbW9vdGggbGF2YSBwbGFpbiB3aXRoIHdpbmRpbmcgbW9sdGVuIGNoYW5uZWwnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdTbW9vdGggZGFyayByb2NrIHBsYWlucyB3aXRoIHdpbmRpbmcgY29sbGFwc2VkIGxhdmEgdHViZXMgYXJlIHNoYXBlZCBieSBhbmNpZW50IFZvbGNhbmlzbS4nLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC41MiwgMC41MywgMC41MiwgMC41LCAwLjQ2LCAwLjMyLCAwLjI4LCAwLjM1LCAwLjQ4LCAwLjUyLCAwLjU0LCAwLjUzLCAwLjUyLCAwLjUyLCAwLjUxLCAwLjUyXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnbXVsdGlfcmluZ19iYXNpbicsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICdpbXBhY3RzJyxcbiAgICAgICAgdGl0bGU6ICdNdWx0aS1SaW5nIEJhc2luJyxcbiAgICAgICAgY2x1ZVRhZzogJ0dpYW50IGNvbmNlbnRyaWMgc2hvY2t3YXZlIHJpbmdzJyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnQ29uY2VudHJpYyBidWxsc2V5ZSByaW5ncyBzcGFubmluZyBodW5kcmVkcyBvZiBraWxvbWV0ZXJzIGFyZSBjYXJ2ZWQgYnkgbWFzc2l2ZSBhc3Rlcm9pZCBJbXBhY3RzLicsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjUsIDAuNjQsIDAuNDQsIDAuNjgsIDAuMzYsIDAuMjIsIDAuMTgsIDAuMiwgMC4xOCwgMC4yMiwgMC4zNiwgMC42OCwgMC40NCwgMC42NCwgMC41LCAwLjQ5XSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFycycsXG4gICAgbmFtZTogJ01hcnMnLFxuICAgIHNoaWZ0TnVtYmVyOiAyLFxuICAgIHRhZ2xpbmU6ICdSZWQgUGxhbmV0IG9mIEdpYW50IFZvbGNhbm9lcyAmIEFuY2llbnQgUml2ZXJzJyxcbiAgICBtYXRlcmlhbDogJ0lyb24tT3hpZGUgQmFzYWx0IFJvY2snLFxuICAgIGF0bW9zcGhlcmU6ICdUaGluIENhcmJvbiBEaW94aWRlIChDbGVhciknLFxuICAgIGNsb3VkT2JzY3VyZWQ6IGZhbHNlLFxuICAgIGRvbWluYW50U2N1bHB0b3JzOiBbJ3ZvbGNhbmlzbScsICdlcm9zaW9uJywgJ3RlY3RvbmljcyddLFxuICAgIHBsYW5ldENvbG9yOiAnI2Q5NmI0MycsXG4gICAgcGxhbmV0QmFuZDogJyM5ZjNmMjInLFxuICAgIHBhbGV0dGU6IHtcbiAgICAgIGJhc2U6ICcjOWM0YzMzJyxcbiAgICAgIG1pZDogJyNjMDY4NDgnLFxuICAgICAgaGlnaDogJyNlOGEyN2MnLFxuICAgICAgc2hhZG93OiAnIzQyMWQxNCcsXG4gICAgICBhY2NlbnQ6ICcjZjVjYmE3JyxcbiAgICB9LFxuICAgIGRlZHVjdGlvbkNsdWU6XG4gICAgICAnUnVzdC1yZWQgcm9ja3kgd29ybGQgd2l0aCBtYXNzaXZlIHNoaWVsZCB2b2xjYW5vZXMsIGEgY29udGluZW50LXdpZGUgcmlmdCBjYW55b24sIGFuZCBkcnkgYW5jaWVudCByaXZlcmJlZHMuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ01hcnMgaG9zdHMgT2x5bXB1cyBNb25zXHUyMDE0YSBzaGllbGQgdm9sY2FubyB0aHJlZSB0aW1lcyB0YWxsZXIgdGhhbiBNdC4gRXZlcmVzdFx1MjAxNGFuZCBkcnkgYnJhaWRlZCB2YWxsZXlzIHRoYXQgcHJvdmUgbGlxdWlkIHdhdGVyIG9uY2UgZmxvd2VkIHRoZXJlLicsXG4gICAgdGlsZVRlbXBsYXRlczogW1xuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ3NoaWVsZF92b2xjYW5vJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3ZvbGNhbmlzbScsXG4gICAgICAgIHRpdGxlOiAnR2lhbnQgU2hpZWxkIFZvbGNhbm8nLFxuICAgICAgICBjbHVlVGFnOiAnQnJvYWQgZ2VudGx5IHNsb3BpbmcgbW91bnRhaW4gd2l0aCBzdW1taXQgY2FsZGVyYScsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ05vdGljZSB0aGUgYnJvYWQgZG9tZSByaXNpbmcgaGlnaCBhYm92ZSB0aGUgcGxhaW5zIGluIFJlbGllZiB2aWV3XHUyMDE0dGhhdCBpcyBhIFNoaWVsZCBWb2xjYW5vIGJ1aWx0IGJ5IHJ1bm55IGxhdmEhJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuMjIsIDAuMjgsIDAuMzgsIDAuNTIsIDAuNjYsIDAuOCwgMC44OCwgMC42OCwgMC42OCwgMC44OCwgMC44LCAwLjY2LCAwLjUyLCAwLjM4LCAwLjI4LCAwLjIyXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAncmlmdF92YWxsZXknLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAndGVjdG9uaWNzJyxcbiAgICAgICAgdGl0bGU6ICdDYW55b24gUmlmdCBTeXN0ZW0nLFxuICAgICAgICBjbHVlVGFnOiAnU3RyYWlnaHQgZGVlcCBjaGFzbSB3aXRoIHN0ZWVwIHBhcmFsbGVsIHdhbGxzJyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnU3RyYWlnaHQsIHNoYXJwLXdhbGxlZCBjYW55b25zIHNwbGl0dGluZyB0aGUgY3J1c3QgYXBhcnQgYXJlIGNhcnZlZCBieSBUZWN0b25pY3MsIG5vdCByaXZlcnMuJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNzIsIDAuNzMsIDAuNzIsIDAuNywgMC42NiwgMC4yNCwgMC4xNCwgMC4xMywgMC4xNCwgMC4yNCwgMC42NiwgMC43LCAwLjcyLCAwLjczLCAwLjcyLCAwLjcyXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnYnJhaWRlZF9yaXZlcicsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICdlcm9zaW9uJyxcbiAgICAgICAgdGl0bGU6ICdBbmNpZW50IE91dGZsb3cgVmFsbGV5JyxcbiAgICAgICAgY2x1ZVRhZzogJ0JyYW5jaGluZyB0ZWFyZHJvcCBpc2xhbmRzICYgd2luZGluZyBkcnkgY2hhbm5lbHMnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdCcmFuY2hpbmcgY2hhbm5lbHMgd2l0aCBzdHJlYW1saW5lZCB0ZWFyZHJvcCBpc2xhbmRzIGFyZSBjbGFzc2ljIHNpZ25zIG9mIHdhdGVyIEVyb3Npb24uJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNjIsIDAuNiwgMC41OCwgMC40MiwgMC4zOCwgMC40OCwgMC4zMiwgMC4yOCwgMC40NCwgMC4zNCwgMC40MiwgMC41OCwgMC42LCAwLjYyLCAwLjYzLCAwLjYyXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnd2luZF9kdW5lcycsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICdlcm9zaW9uJyxcbiAgICAgICAgdGl0bGU6ICdCYXJjaGFuIFNhbmQgRHVuZXMnLFxuICAgICAgICBjbHVlVGFnOiAnQ3Jlc2NlbnQtc2hhcGVkIHJpZGdlcyBzY3VscHRlZCBieSBzdGVhZHkgd2luZHMnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdSZXBlYXRpbmcgY3Jlc2NlbnQgcmlwcGxlcyBhbGlnbmVkIGluIG9uZSBkaXJlY3Rpb24gYXJlIHdpbmQtYmxvd24gc2FuZCBkdW5lc1x1MjAxNHB1cmUgRXJvc2lvbiEnLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC40MiwgMC41MiwgMC42LCAwLjQ0LCAwLjQyLCAwLjU0LCAwLjYyLCAwLjQ1LCAwLjQzLCAwLjU1LCAwLjYzLCAwLjQ1LCAwLjQyLCAwLjUyLCAwLjYsIDAuNDRdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdjZW50cmFsX3BlYWtfY3JhdGVyJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ2ltcGFjdHMnLFxuICAgICAgICB0aXRsZTogJ1JhbXBhcnQgSW1wYWN0IENyYXRlcicsXG4gICAgICAgIGNsdWVUYWc6ICdDaXJjdWxhciBib3dsIHdpdGggcmFpc2VkIHJpbSAmIGNlbnRyYWwgcmVib3VuZCBwZWFrJyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnVXNlIFJlbGllZiBTY2FubmVyOiBhIHN1bmtlbiBmbG9vciBiZWxvdyB0aGUgc3Vycm91bmRpbmcgcGxhaW4gcGx1cyBhIHJhaXNlZCByaW0gbWVhbnMgSW1wYWN0IScsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjUsIDAuNTIsIDAuNjgsIDAuNzQsIDAuMzIsIDAuMiwgMC4yOCwgMC41MiwgMC41LCAwLjI4LCAwLjIsIDAuMzIsIDAuNzQsIDAuNjgsIDAuNTIsIDAuNV0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZlbnVzJyxcbiAgICBuYW1lOiAnVmVudXMnLFxuICAgIHNoaWZ0TnVtYmVyOiAzLFxuICAgIHRhZ2xpbmU6ICdDbG91ZC1TaHJvdWRlZCBWb2xjYW5pYyBHcmVlbmhvdXNlJyxcbiAgICBtYXRlcmlhbDogJ0Jhc2FsdCBSb2NrIChTdXBlcmhlYXRlZCknLFxuICAgIGF0bW9zcGhlcmU6ICdUaGljayBPcGFxdWUgU3VsZnVyaWMgQ2xvdWRzJyxcbiAgICBjbG91ZE9ic2N1cmVkOiB0cnVlLFxuICAgIGRvbWluYW50U2N1bHB0b3JzOiBbJ3ZvbGNhbmlzbScsICd0ZWN0b25pY3MnXSxcbiAgICBwbGFuZXRDb2xvcjogJyNlMmI5NjknLFxuICAgIHBsYW5ldEJhbmQ6ICcjYjg4OTNjJyxcbiAgICBwYWxldHRlOiB7XG4gICAgICBiYXNlOiAnIzhhNmIzNScsXG4gICAgICBtaWQ6ICcjYjU4ZDQ3JyxcbiAgICAgIGhpZ2g6ICcjZThjOTdlJyxcbiAgICAgIHNoYWRvdzogJyMzODI5MTMnLFxuICAgICAgYWNjZW50OiAnI2ZkZTY4YScsXG4gICAgICBjbG91ZDogJyNlOGQ3YTgnLFxuICAgICAgY2xvdWRTd2lybDogJyNkMWI1NzUnLFxuICAgIH0sXG4gICAgZGVkdWN0aW9uQ2x1ZTpcbiAgICAgICdIaWRkZW4gdW5kZXIgdGhpY2sgeWVsbG93IGNsb3Vkc1x1MjAxNFJhZGFyIHJldmVhbHMgdmFzdCB2b2xjYW5pYyBsYXZhIGRvbWVzIGFuZCB3cmlua2xlZCB0ZWN0b25pYyByaWRnZSBiZWx0cy4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnQmVjYXVzZSBWZW51cyBpcyB3cmFwcGVkIGluIHBlcm1hbmVudCBjbG91ZHMsIE5BU0FcdTIwMTlzIE1hZ2VsbGFuIHNwYWNlY3JhZnQgbWFwcGVkIGFsbW9zdCB0aGUgZW50aXJlIHBsYW5ldCB1c2luZyBpbWFnaW5nIHJhZGFyIScsXG4gICAgdGlsZVRlbXBsYXRlczogW1xuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ2NhbGRlcmFfcGl0JyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3ZvbGNhbmlzbScsXG4gICAgICAgIHRpdGxlOiAnUGFuY2FrZSBMYXZhIERvbWUnLFxuICAgICAgICBjbHVlVGFnOiAnVGhpY2sgY2lyY3VsYXIgdm9sY2FuaWMgZG9tZSB3aXRoIGNvbGxhcHNlZCBjZW50ZXInLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdUb2dnbGUgUmFkYXIgTW9kZSEgVGhpY2sgZG9tZSBlZGdlcyB3aXRoIHJhZGlhdGluZyBsYXZhIGFwcm9ucyBhcmUgY2xhc3NpYyBWb2xjYW5pc20gb24gVmVudXMuJyxcbiAgICAgICAgY2xvdWRPYnNjdXJlZDogdHJ1ZSxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuMywgMC4zMiwgMC4zNiwgMC42OCwgMC43NiwgMC43NCwgMC41OCwgMC41MiwgMC41OCwgMC43NCwgMC43NiwgMC42OCwgMC4zNiwgMC4zMiwgMC4zLCAwLjNdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdyaWRnZV9iZWx0JyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3RlY3RvbmljcycsXG4gICAgICAgIHRpdGxlOiAnVGVzc2VyYSBSaWRnZSBCZWx0JyxcbiAgICAgICAgY2x1ZVRhZzogJ1JhZGFyLWJyaWdodCBjcmlua2xlZCBjcnVzdCBmb2xkcyAmIGludGVyc2VjdGluZyBmcmFjdHVyZXMnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdCcmlnaHQgcGFyYWxsZWwgY3J1bXBsZWQgcmlkZ2VzIGluIFJhZGFyIE1vZGUgc2hvdyBjcnVzdCBzcXVlZXplZCBhbmQgYnVja2xlZCBieSBUZWN0b25pY3MuJyxcbiAgICAgICAgY2xvdWRPYnNjdXJlZDogdHJ1ZSxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNDIsIDAuNjIsIDAuNDUsIDAuNjgsIDAuNDgsIDAuNzIsIDAuNDQsIDAuNjYsIDAuNDYsIDAuNywgMC40NCwgMC42NCwgMC40NiwgMC42LCAwLjQ0LCAwLjQyXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnbGF2YV9jaGFubmVscycsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICd2b2xjYW5pc20nLFxuICAgICAgICB0aXRsZTogJ1Zhc3QgTGF2YSBQbGFpbicsXG4gICAgICAgIGNsdWVUYWc6ICdSYWRhci1kYXJrIHNtb290aCBwbGFpbnMgZmVkIGJ5IGJyaWdodCBsYXZhIHN0cmVhbXMnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdMb25nIHdpbmRpbmcgbGF2YSBjaGFubmVscyBmZWVkaW5nIHJhZGFyLWRhcmsgcGxhaW5zIGFyZSBjcmVhdGVkIGJ5IHdpZGVzcHJlYWQgVm9sY2FuaXNtLicsXG4gICAgICAgIGNsb3VkT2JzY3VyZWQ6IHRydWUsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjQ4LCAwLjQ5LCAwLjQ4LCAwLjQ2LCAwLjM0LCAwLjMsIDAuMzQsIDAuNDYsIDAuNDgsIDAuNSwgMC40OSwgMC40OCwgMC40OCwgMC40OSwgMC40OCwgMC40OF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ2dyYWJlbl90cm91Z2gnLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAndGVjdG9uaWNzJyxcbiAgICAgICAgdGl0bGU6ICdTdHJldGNoZWQgR3JhYmVuIFJpZnQnLFxuICAgICAgICBjbHVlVGFnOiAnRHJvcHBlZCBmYXVsdCBibG9jayBiZXR3ZWVuIGJyaWdodCBwYXJhbGxlbCBjbGlmZiBsaW5lcycsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ1BhcmFsbGVsIHJhZGFyLWJyaWdodCBjbGlmZiB3YWxscyB3aXRoIGEgc3Vua2VuIGJsb2NrIGJldHdlZW4gdGhlbSBmb3JtIGEgdGVjdG9uaWMgR3JhYmVuLicsXG4gICAgICAgIGNsb3VkT2JzY3VyZWQ6IHRydWUsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjY4LCAwLjY5LCAwLjY4LCAwLjY2LCAwLjMyLCAwLjI4LCAwLjI4LCAwLjI5LCAwLjI4LCAwLjI4LCAwLjMyLCAwLjY2LCAwLjY4LCAwLjY5LCAwLjY4LCAwLjY4XSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWVyY3VyeScsXG4gICAgbmFtZTogJ01lcmN1cnknLFxuICAgIHNoaWZ0TnVtYmVyOiA0LFxuICAgIHRhZ2xpbmU6ICdTaHJpbmtpbmcgSXJvbi1Db3JlIFdvcmxkJyxcbiAgICBtYXRlcmlhbDogJ0RlbnNlIFNpbGljYXRlIFJvY2sgJiBJcm9uIENvcmUnLFxuICAgIGF0bW9zcGhlcmU6ICdOb25lIChVbHRyYS1UaGluIEV4b3NwaGVyZSknLFxuICAgIGNsb3VkT2JzY3VyZWQ6IGZhbHNlLFxuICAgIGRvbWluYW50U2N1bHB0b3JzOiBbJ2ltcGFjdHMnLCAndGVjdG9uaWNzJ10sXG4gICAgcGxhbmV0Q29sb3I6ICcjOGM4NjgwJyxcbiAgICBwbGFuZXRCYW5kOiAnIzVkNTg1MycsXG4gICAgcGFsZXR0ZToge1xuICAgICAgYmFzZTogJyM1YzU4NTQnLFxuICAgICAgbWlkOiAnIzdkNzc3MScsXG4gICAgICBoaWdoOiAnI2I1YWZhOCcsXG4gICAgICBzaGFkb3c6ICcjMjMyMDFlJyxcbiAgICAgIGFjY2VudDogJyNkNmQxY2InLFxuICAgIH0sXG4gICAgZGVkdWN0aW9uQ2x1ZTpcbiAgICAgICdBaXJsZXNzIGRhcmstZ3JheSByb2NreSB3b3JsZCBwYWNrZWQgd2l0aCBtdWx0aS1yaW5nIGJhc2lucyBhbmQgZ2lhbnQgY3VydmVkIHRlY3RvbmljIGNsaWZmcyBmcm9tIHBsYW5ldGFyeSBzaHJpbmthZ2UuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0FzIE1lcmN1cnlcdTIwMTlzIGh1Z2UgaXJvbiBjb3JlIGNvb2xlZCBhbmQgY29udHJhY3RlZCwgaXRzIHJvY2t5IGNydXN0IHdyaW5rbGVkIGxpa2UgYSBkcnlpbmcgYXBwbGUsIGZvcm1pbmcgY2xpZmZzIChsb2JhdGUgc2NhcnBzKSB1cCB0byAzIGttIHRhbGwhJyxcbiAgICB0aWxlVGVtcGxhdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnZmF1bHRfc2NhcnAnLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAndGVjdG9uaWNzJyxcbiAgICAgICAgdGl0bGU6ICdMb2JhdGUgVGhydXN0IFNjYXJwJyxcbiAgICAgICAgY2x1ZVRhZzogJ0xvbmcgY3VydmVkIGNsaWZmIHdoZXJlIHNocmlua2luZyBjcnVzdCBidWNrbGVkIHVwd2FyZCcsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ0Egc2luZ2xlIHN3ZWVwaW5nIGNsaWZmIGNhc3RpbmcgYSBzaGFycCBzaGFkb3cgYWNyb3NzIHRoZSB0ZXJyYWluIGlzIGEgdGhydXN0IGZhdWx0IHNjYXJwXHUyMDE0VGVjdG9uaWNzIScsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjM0LCAwLjM1LCAwLjM2LCAwLjM3LCAwLjM4LCAwLjQsIDAuNjgsIDAuNzIsIDAuNywgMC42OCwgMC42NiwgMC42NSwgMC42NCwgMC42MywgMC42MiwgMC42Ml0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ211bHRpX3JpbmdfYmFzaW4nLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAnaW1wYWN0cycsXG4gICAgICAgIHRpdGxlOiAnQ2Fsb3Jpcy1UeXBlIEJhc2luJyxcbiAgICAgICAgY2x1ZVRhZzogJ01hc3NpdmUgcmluZ2VkIGNyYXRlciBmbG9vciB3aXRoIGZyYWN0dXJlZCByaW0nLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdHaWFudCBjb25jZW50cmljIGNpcmN1bGFyIHJpbmdzIGFyZSB1bm1pc3Rha2FibGUgc2lnbmF0dXJlcyBvZiBhbiBhc3Rlcm9pZCBJbXBhY3QgYmFzaW4uJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNTQsIDAuNywgMC40NiwgMC43MiwgMC4zOCwgMC4yLCAwLjE2LCAwLjE4LCAwLjE2LCAwLjIsIDAuMzgsIDAuNzIsIDAuNDYsIDAuNywgMC41NCwgMC41Ml0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ2NyYXRlcl9yYXlzJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ2ltcGFjdHMnLFxuICAgICAgICB0aXRsZTogJ0ZyZXNoIFJheWVkIENyYXRlcicsXG4gICAgICAgIGNsdWVUYWc6ICdCcmlnaHQgcmFkaWFsIGVqZWN0YSBibGFua2V0IG92ZXIgZGFyayBncmF5IHBsYWlucycsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ0JyaWdodCByYWRpYWwgc3RyZWFrcyBibGFzdGluZyBvdXR3YXJkIGZyb20gYSBjaXJjdWxhciBwaXQgYWx3YXlzIGluZGljYXRlIGFuIEltcGFjdC4nLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC40NiwgMC40OCwgMC41NCwgMC43LCAwLjM4LCAwLjE4LCAwLjE1LCAwLjIsIDAuMTUsIDAuMTgsIDAuMzgsIDAuNywgMC41NCwgMC40OCwgMC40NiwgMC40Nl0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ2ZhdWx0X3NjYXJwJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3RlY3RvbmljcycsXG4gICAgICAgIHNlY29uZGFyeVNjdWxwdG9yOiAnaW1wYWN0cycsXG4gICAgICAgIHRpdGxlOiAnU2NhcnAgQ3V0dGluZyBDcmF0ZXInLFxuICAgICAgICBjbHVlVGFnOiAnQ3VydmVkIHRocnVzdCBjbGlmZiBzbGljaW5nIHN0cmFpZ2h0IGFjcm9zcyBhbiBvbGRlciBjcmF0ZXInLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdXaGVuIGEgbG9uZyB0aHJ1c3QgY2xpZmYgc2xpY2VzIGFjcm9zcyB0ZXJyYWluLCBjcnVzdCBjb21wcmVzc2lvbiAoVGVjdG9uaWNzKSBpcyB0aGUgZG9taW5hbnQgc2N1bHB0b3IuJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuMzIsIDAuMzQsIDAuMzYsIDAuMzgsIDAuNCwgMC42OCwgMC43NCwgMC43MiwgMC43LCAwLjY4LCAwLjY2LCAwLjY1LCAwLjY0LCAwLjYzLCAwLjYyLCAwLjYyXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW8nLFxuICAgIG5hbWU6ICdJbycsXG4gICAgc2hpZnROdW1iZXI6IDUsXG4gICAgdGFnbGluZTogJ1RpZGFsLUhlYXRlZCBWb2xjYW5pYyBGdXJuYWNlJyxcbiAgICBtYXRlcmlhbDogJ1N1bGZ1ci1Db2F0ZWQgU2lsaWNhdGUgUm9jaycsXG4gICAgYXRtb3NwaGVyZTogJ1RoaW4gU3VsZnVyIERpb3hpZGUgUGx1bWVzJyxcbiAgICBjbG91ZE9ic2N1cmVkOiBmYWxzZSxcbiAgICBkb21pbmFudFNjdWxwdG9yczogWyd2b2xjYW5pc20nLCAndGVjdG9uaWNzJ10sXG4gICAgcGxhbmV0Q29sb3I6ICcjZTVjNjRmJyxcbiAgICBwbGFuZXRCYW5kOiAnI2I4N2UyMicsXG4gICAgcGFsZXR0ZToge1xuICAgICAgYmFzZTogJyNhODk2MzgnLFxuICAgICAgbWlkOiAnI2Q0YmU0YycsXG4gICAgICBoaWdoOiAnI2Y1ZTg4YycsXG4gICAgICBzaGFkb3c6ICcjMzgyYTEwJyxcbiAgICAgIGFjY2VudDogJyNlZjQ0NDQnLFxuICAgIH0sXG4gICAgZGVkdWN0aW9uQ2x1ZTpcbiAgICAgICdTdWxmdXIteWVsbG93IG1vb24gY29uc3RhbnRseSByZXN1cmZhY2VkIGJ5IGRhcmsgbGF2YSBjYWxkZXJhcyBhbmQgZ2xvd2luZyBmbG93c1x1MjAxNGFsbW9zdCBubyBpbXBhY3QgY3JhdGVycyBzdXJ2aXZlIScsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdKdXBpdGVyXHUyMDE5cyBpbW1lbnNlIGdyYXZpdHkgc3RyZXRjaGVzIGFuZCBzcXVlZXplcyBJbyBsaWtlIGEgc3RyZXNzIGJhbGwsIG1lbHRpbmcgaXRzIGludGVyaW9yIGFuZCBmdWVsaW5nIG92ZXIgNDAwIGFjdGl2ZSB2b2xjYW5vZXMhJyxcbiAgICB0aWxlVGVtcGxhdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnY2FsZGVyYV9waXQnLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAndm9sY2FuaXNtJyxcbiAgICAgICAgc2Vjb25kYXJ5U2N1bHB0b3I6ICd0ZWN0b25pY3MnLFxuICAgICAgICB0aXRsZTogJ0FjdGl2ZSBTdWxmdXIgUGF0ZXJhJyxcbiAgICAgICAgY2x1ZVRhZzogJ0lycmVndWxhciBkYXJrIGxhdmEgbGFrZSB3aXRoIGdsb3dpbmcgcmltICYgcmFkaWFsIGZsb3dzJyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnRGFyayBzY2FsbG9wZWQgbGF2YSBsYWtlcyB3aXRoIGJyaWdodCBmbG93cyBwb3VyaW5nIG91dHdhcmQgYXJlIGFjdGl2ZSBWb2xjYW5pYyBjYWxkZXJhcy4nLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC41NCwgMC41NiwgMC42LCAwLjY0LCAwLjQyLCAwLjMyLCAwLjMsIDAuMzEsIDAuMywgMC4zMiwgMC40MiwgMC42NCwgMC42LCAwLjU2LCAwLjU0LCAwLjU0XSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnbGF2YV9jaGFubmVscycsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICd2b2xjYW5pc20nLFxuICAgICAgICBzZWNvbmRhcnlTY3VscHRvcjogJ2ltcGFjdHMnLFxuICAgICAgICB0aXRsZTogJ0ZyZXNoIExhdmEgT3ZlcnByaW50JyxcbiAgICAgICAgY2x1ZVRhZzogJ0JyYW5jaGluZyBkYXJrIG1hZ21hIHJpdmVycyBidXJ5aW5nIG9sZGVyIHN1cmZhY2UnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdFdmVuIHdpdGggc3VidGxlIG9sZGVyIG1hcmtpbmdzIHVuZGVybmVhdGgsIGZyZXNoIGRhcmsgbWFnbWEgZmxvd3MgbWVhbiBWb2xjYW5pc20gZG9taW5hdGVzIScsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjUsIDAuNTIsIDAuNTUsIDAuNTgsIDAuNTQsIDAuNDYsIDAuNDQsIDAuNDgsIDAuNTQsIDAuNTYsIDAuNTIsIDAuNSwgMC40OSwgMC41LCAwLjUsIDAuNV0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ2ZhdWx0X3NjYXJwJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3RlY3RvbmljcycsXG4gICAgICAgIHNlY29uZGFyeVNjdWxwdG9yOiAndm9sY2FuaXNtJyxcbiAgICAgICAgdGl0bGU6ICdUaWx0ZWQgVGhydXN0IE1vdW50YWluJyxcbiAgICAgICAgY2x1ZVRhZzogJ1NoYXJwIGZyYWN0dXJlZCBjcnVzdGFsIGJsb2NrIHNob3ZlZCBza3l3YXJkJyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnSHVnZSBqYWdnZWQgbW91bnRhaW4gYmxvY2tzIHB1c2hlZCB1cCBhbG9uZyBzdHJhaWdodCBmYXVsdCBsaW5lcyBhcmUgZm9ybWVkIGJ5IFRlY3Rvbmljcy4nLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC4zLCAwLjMyLCAwLjM2LCAwLjQyLCAwLjUyLCAwLjc4LCAwLjg0LCAwLjc2LCAwLjY0LCAwLjUyLCAwLjQ0LCAwLjM4LCAwLjM0LCAwLjMyLCAwLjMxLCAwLjNdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdzaGllbGRfdm9sY2FubycsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICd2b2xjYW5pc20nLFxuICAgICAgICB0aXRsZTogJ1BsdW1lLVJpbmdlZCBWZW50JyxcbiAgICAgICAgY2x1ZVRhZzogJ0NlbnRyYWwgZGFyayB2ZW50IHN1cnJvdW5kZWQgYnkgYnJpZ2h0IGZhbGxvdXQgcmluZycsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ0EgcmFpc2VkIHZvbGNhbmljIGNvbmUgd2l0aCBhIGNlbnRyYWwgZ2xvd2luZyB2ZW50IGFuZCByYWRpYWwgbGF2YSBhcHJvbnMgaXMgVm9sY2FuaXNtLicsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjI4LCAwLjM0LCAwLjQ0LCAwLjU2LCAwLjY4LCAwLjgsIDAuODQsIDAuNjQsIDAuNjQsIDAuODQsIDAuOCwgMC42OCwgMC41NiwgMC40NCwgMC4zNCwgMC4yOF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V1cm9wYScsXG4gICAgbmFtZTogJ0V1cm9wYScsXG4gICAgc2hpZnROdW1iZXI6IDYsXG4gICAgdGFnbGluZTogJ0ZyYWN0dXJlZCBJY2UgU2hlbGwgT3ZlciBHbG9iYWwgT2NlYW4nLFxuICAgIG1hdGVyaWFsOiAnV2F0ZXItSWNlIENydXN0IE92ZXIgTGlxdWlkIE9jZWFuJyxcbiAgICBhdG1vc3BoZXJlOiAnVWx0cmEtVGhpbiBPeHlnZW4gRXhvc3BoZXJlJyxcbiAgICBjbG91ZE9ic2N1cmVkOiBmYWxzZSxcbiAgICBkb21pbmFudFNjdWxwdG9yczogWyd0ZWN0b25pY3MnLCAndm9sY2FuaXNtJ10sXG4gICAgcGxhbmV0Q29sb3I6ICcjY2JlNGYyJyxcbiAgICBwbGFuZXRCYW5kOiAnIzljNzI1OCcsXG4gICAgcGFsZXR0ZToge1xuICAgICAgYmFzZTogJyM4ZGI0YzknLFxuICAgICAgbWlkOiAnI2I5ZDhlOCcsXG4gICAgICBoaWdoOiAnI2U4ZjVmYycsXG4gICAgICBzaGFkb3c6ICcjM2I0ZTVjJyxcbiAgICAgIGFjY2VudDogJyNiODZmNTInLFxuICAgIH0sXG4gICAgZGVkdWN0aW9uQ2x1ZTpcbiAgICAgICdTbW9vdGggaWN5IHNoZWxsIGNyaXNzY3Jvc3NlZCBieSBydXN0LXRpbnRlZCB0ZWN0b25pYyBjcmFja3MgYW5kIHNtb290aCBjcnlvdm9sY2FuaWMgaWNlIGRvbWVzLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdPbiBpY3kgbW9vbnMgbGlrZSBFdXJvcGEsIHNvbGlkIHdhdGVyIGljZSBhY3RzIGxpa2UgYmVkcm9jayB3aGlsZSB3YXJtIHNsdXNoeSBpY2UgZnJvbSBiZWxvdyBlcnVwdHMgYXMgY3J5b3ZvbGNhbmlzbSEnLFxuICAgIHRpbGVUZW1wbGF0ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdyaWRnZV9iZWx0JyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3RlY3RvbmljcycsXG4gICAgICAgIHRpdGxlOiAnRG91YmxlIEljZSBSaWRnZXMnLFxuICAgICAgICBjbHVlVGFnOiAnQ3Jpc3Njcm9zc2luZyByZWRkaXNoLWJyb3duIGZyYWN0dXJlcyBpbiBicmlnaHQgd2F0ZXIgaWNlJyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnTG9uZyBzdHJhaWdodCBjcmlzc2Nyb3NzaW5nIGRvdWJsZSByaWRnZXMgYXJlIGZyYWN0dXJlcyBvcGVuZWQgYW5kIHNxdWVlemVkIGJ5IGljeSBUZWN0b25pY3MuJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNDYsIDAuNDgsIDAuNjQsIDAuNDIsIDAuNjQsIDAuNDgsIDAuNDYsIDAuNDgsIDAuNjYsIDAuNCwgMC42NiwgMC40OCwgMC40NiwgMC40OCwgMC40NywgMC40Nl0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ2dyYWJlbl90cm91Z2gnLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAndGVjdG9uaWNzJyxcbiAgICAgICAgc2Vjb25kYXJ5U2N1bHB0b3I6ICd2b2xjYW5pc20nLFxuICAgICAgICB0aXRsZTogJ0ljZS1QdWxsIEJhbmQnLFxuICAgICAgICBjbHVlVGFnOiAnSWNlIHBsYXRlcyBwdWxsaW5nIGFwYXJ0IGxpa2UgRWFydGhcdTIwMTlzIG1pZC1vY2VhbiByaWRnZXMnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdQYXJhbGxlbCBiYW5kcyB3aGVyZSBhbiBpY3kgY3J1c3Qgc3RyZXRjaGVzIGFwYXJ0IGFyZSBhIGNsYXNzaWMgZXhhbXBsZSBvZiBpY3kgVGVjdG9uaWNzLicsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjY2LCAwLjY2LCAwLjY0LCAwLjYsIDAuMzQsIDAuMywgMC4zMiwgMC4zNCwgMC4zMiwgMC4zLCAwLjM0LCAwLjYsIDAuNjQsIDAuNjYsIDAuNjYsIDAuNjZdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdjcnlvdm9sY2Fub19kb21lJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3ZvbGNhbmlzbScsXG4gICAgICAgIHNlY29uZGFyeVNjdWxwdG9yOiAndGVjdG9uaWNzJyxcbiAgICAgICAgdGl0bGU6ICdDcnlvdm9sY2FuaWMgSWNlIERvbWUnLFxuICAgICAgICBjbHVlVGFnOiAnU21vb3RoIHdhcm0taWNlIGJsaXN0ZXIgcHVzaGluZyB1cCB0aHJvdWdoIGZyYWN0dXJlZCBjcnVzdCcsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ1dhcm0gc2x1c2h5IGljZSBlcnVwdGluZyB0byBmb3JtIGEgc21vb3RoIGNpcmN1bGFyIGRvbWUgaXMgQ3J5b3ZvbGNhbmlzbVx1MjAxNHNvcnQgaW50byBWb2xjYW5pc20hJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuMzQsIDAuMzYsIDAuNDIsIDAuNTYsIDAuNzIsIDAuODIsIDAuODYsIDAuODIsIDAuODIsIDAuODYsIDAuODIsIDAuNzIsIDAuNTYsIDAuNDIsIDAuMzYsIDAuMzRdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdyaWZ0X3ZhbGxleScsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICd0ZWN0b25pY3MnLFxuICAgICAgICB0aXRsZTogJ0NoYW9zIEZyYWN0dXJlIFpvbmUnLFxuICAgICAgICBjbHVlVGFnOiAnQnJva2VuIGljZSByYWZ0cyBzZXBhcmF0ZWQgYnkgZGVlcCBsaW5lYXIgcmlmdHMnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdTaGFycCBsaW5lYXIgY3JhY2tzIGJyZWFraW5nIGFuIGljZSBzaGVldCBpbnRvIGRyaWZ0aW5nIGJsb2NrcyBhcmUgcG93ZXJlZCBieSBUZWN0b25pY3MuJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNjgsIDAuNjgsIDAuNjYsIDAuNjIsIDAuMjQsIDAuMTgsIDAuMiwgMC4xOCwgMC4yNCwgMC42MiwgMC42NiwgMC42OCwgMC42OCwgMC42NiwgMC42NiwgMC42OF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RpdGFuJyxcbiAgICBuYW1lOiAnVGl0YW4nLFxuICAgIHNoaWZ0TnVtYmVyOiA3LFxuICAgIHRhZ2xpbmU6ICdIYXp5IFdvcmxkIG9mIE1ldGhhbmUgUml2ZXJzICYgSWNlIEJlZHJvY2snLFxuICAgIG1hdGVyaWFsOiAnV2F0ZXItSWNlIEJlZHJvY2sgJiBMaXF1aWQgTWV0aGFuZScsXG4gICAgYXRtb3NwaGVyZTogJ0RlbnNlIE9yYW5nZSBOaXRyb2dlbi1NZXRoYW5lIEhhemUnLFxuICAgIGNsb3VkT2JzY3VyZWQ6IHRydWUsXG4gICAgZG9taW5hbnRTY3VscHRvcnM6IFsnZXJvc2lvbicsICd2b2xjYW5pc20nXSxcbiAgICBwbGFuZXRDb2xvcjogJyNkOThhMzYnLFxuICAgIHBsYW5ldEJhbmQ6ICcjYTY1ZTFjJyxcbiAgICBwYWxldHRlOiB7XG4gICAgICBiYXNlOiAnIzdhNTgzMicsXG4gICAgICBtaWQ6ICcjYTY3YTQ0JyxcbiAgICAgIGhpZ2g6ICcjZDZhYjZkJyxcbiAgICAgIHNoYWRvdzogJyMyYjFlMTAnLFxuICAgICAgYWNjZW50OiAnIzM4YmRmOCcsXG4gICAgICBjbG91ZDogJyNkOThhMzYnLFxuICAgICAgY2xvdWRTd2lybDogJyNiODY4MWYnLFxuICAgIH0sXG4gICAgZGVkdWN0aW9uQ2x1ZTpcbiAgICAgICdXcmFwcGVkIGluIHRoaWNrIG9yYW5nZSBoYXplXHUyMDE0UmFkYXIgcmV2ZWFscyBsaXF1aWQgbWV0aGFuZSByaXZlcnMsIHNob3JlbGluZSBkZWx0YXMsIGFuZCBoeWRyb2NhcmJvbiBkdW5lcyEnLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnVGl0YW4gaXMgdGhlIG9ubHkgd29ybGQgYmVzaWRlcyBFYXJ0aCB3aXRoIHJhaW4sIHJpdmVycywgYW5kIGxha2VzIG9uIGl0cyBzdXJmYWNlXHUyMDE0ZXhjZXB0IHRoZSByYWluIGlzIGxpcXVpZCBtZXRoYW5lIGFuZCB0aGUgcGViYmxlcyBhcmUgZnJvemVuIHdhdGVyIGljZSEnLFxuICAgIHRpbGVUZW1wbGF0ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdtZXRoYW5lX2RlbHRhJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ2Vyb3Npb24nLFxuICAgICAgICB0aXRsZTogJ01ldGhhbmUgUml2ZXIgRGVsdGEnLFxuICAgICAgICBjbHVlVGFnOiAnUmFkYXItZGFyayB3aW5kaW5nIHJpdmVyIGZlZWRpbmcgaW50byBhIGZsYXQgbGlxdWlkIHNlYScsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ1N3aXRjaCB0byBSYWRhciBNb2RlISBXaW5kaW5nIGNoYW5uZWxzIGZhbm5pbmcgaW50byBhIGRhcmsgc21vb3RoIGJhc2luIGFyZSBsaXF1aWQgbWV0aGFuZSBFcm9zaW9uLicsXG4gICAgICAgIGNsb3VkT2JzY3VyZWQ6IHRydWUsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IFswLjY0LCAwLjYyLCAwLjU4LCAwLjQ4LCAwLjQyLCAwLjMyLCAwLjI0LCAwLjIsIDAuMiwgMC4yMiwgMC4yNiwgMC4zNCwgMC40NCwgMC41NiwgMC42LCAwLjYyXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAnd2luZF9kdW5lcycsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICdlcm9zaW9uJyxcbiAgICAgICAgc2Vjb25kYXJ5U2N1bHB0b3I6ICd0ZWN0b25pY3MnLFxuICAgICAgICB0aXRsZTogJ0h5ZHJvY2FyYm9uIER1bmUgU2VhJyxcbiAgICAgICAgY2x1ZVRhZzogJ0xvbmcgcGFyYWxsZWwgd2luZC1zd2VwdCBzYW5kIHJpZGdlcyBhY3Jvc3MgaWN5IHBsYWlucycsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ1BhcmFsbGVsIHN3ZWVwaW5nIGR1bmUgc3RyZWFrcyBpbiBSYWRhciBNb2RlIGFyZSBzY3VscHRlZCBieSBhdG1vc3BoZXJpYyB3aW5kIEVyb3Npb24hJyxcbiAgICAgICAgY2xvdWRPYnNjdXJlZDogdHJ1ZSxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNDQsIDAuNTYsIDAuNDQsIDAuNTYsIDAuNDQsIDAuNTYsIDAuNDQsIDAuNTYsIDAuNDQsIDAuNTYsIDAuNDQsIDAuNTYsIDAuNDQsIDAuNTYsIDAuNDQsIDAuNDRdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdjcnlvdm9sY2Fub19kb21lJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ3ZvbGNhbmlzbScsXG4gICAgICAgIHRpdGxlOiAnSWN5IENyeW92b2xjYW5vJyxcbiAgICAgICAgY2x1ZVRhZzogJ1JhZGFyLWJyaWdodCBicm9hZCBpY2UgbW91bnRhaW4gd2l0aCBzdW1taXQgcGl0JyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnQSBicm9hZCByYWRhci1icmlnaHQgZG9tZSB3aXRoIGEgc3VtbWl0IHZlbnQgb24gYW4gaWN5IHdvcmxkIGlzIENyeW92b2xjYW5pc20gKFZvbGNhbmlzbSkhJyxcbiAgICAgICAgY2xvdWRPYnNjdXJlZDogdHJ1ZSxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuMjYsIDAuMzIsIDAuNDIsIDAuNTYsIDAuNzIsIDAuODQsIDAuODYsIDAuNjYsIDAuNjYsIDAuODYsIDAuODQsIDAuNzIsIDAuNTYsIDAuNDIsIDAuMzIsIDAuMjZdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdicmFpZGVkX3JpdmVyJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ2Vyb3Npb24nLFxuICAgICAgICBzZWNvbmRhcnlTY3VscHRvcjogJ2ltcGFjdHMnLFxuICAgICAgICB0aXRsZTogJ0luY2lzZWQgTWV0aGFuZSBDYW55b24nLFxuICAgICAgICBjbHVlVGFnOiAnQnJhbmNoaW5nIGRyYWluYWdlIG5ldHdvcmsgY2FydmluZyBpbnRvIGljeSBoaWxscycsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ1RyZWUtbGlrZSBicmFuY2hpbmcgbmV0d29ya3MgY3V0dGluZyBkb3duaGlsbCBhcmUgY2FydmVkIGJ5IGZsb3dpbmcgbGlxdWlkIEVyb3Npb24uJyxcbiAgICAgICAgY2xvdWRPYnNjdXJlZDogdHJ1ZSxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuNjYsIDAuNjQsIDAuNTQsIDAuMzgsIDAuNDYsIDAuMywgMC4yNCwgMC4zNiwgMC4yOCwgMC40MiwgMC41NCwgMC42MiwgMC42NSwgMC42NiwgMC42NiwgMC42Nl0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VhcnRoJyxcbiAgICBuYW1lOiAnRWFydGgnLFxuICAgIHNoaWZ0TnVtYmVyOiA4LFxuICAgIHRhZ2xpbmU6ICdMaXZpbmcgRW5naW5lIG9mIEFsbCBGb3VyIFNjdWxwdG9ycycsXG4gICAgbWF0ZXJpYWw6ICdTaWxpY2F0ZSBSb2NrLCBMaXF1aWQgV2F0ZXIgJiBBY3RpdmUgUGxhdGVzJyxcbiAgICBhdG1vc3BoZXJlOiAnTml0cm9nZW4tT3h5Z2VuIFdlYXRoZXIgU3lzdGVtJyxcbiAgICBjbG91ZE9ic2N1cmVkOiBmYWxzZSxcbiAgICBkb21pbmFudFNjdWxwdG9yczogWydlcm9zaW9uJywgJ3RlY3RvbmljcycsICd2b2xjYW5pc20nLCAnaW1wYWN0cyddLFxuICAgIHBsYW5ldENvbG9yOiAnIzNiODJmNicsXG4gICAgcGxhbmV0QmFuZDogJyMyMmM1NWUnLFxuICAgIHBhbGV0dGU6IHtcbiAgICAgIGJhc2U6ICcjM2I2ZTVjJyxcbiAgICAgIG1pZDogJyM1YThmNmYnLFxuICAgICAgaGlnaDogJyNjOWI4OGInLFxuICAgICAgc2hhZG93OiAnIzFiMzgzOCcsXG4gICAgICBhY2NlbnQ6ICcjMzhiZGY4JyxcbiAgICB9LFxuICAgIGRlZHVjdGlvbkNsdWU6XG4gICAgICAnQWN0aXZlIHJvY2t5IG9jZWFuIHdvcmxkIHdoZXJlIHBsYXRlIHRlY3Rvbmljcywgdm9sY2Fub2VzLCBydXNoaW5nIHJpdmVycywgYW5kIHdpbmQgY29uc3RhbnRseSByZWN5Y2xlIHRoZSBjcnVzdC4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnRWFydGggaXMgc2hhcGVkIGJ5IGFsbCBmb3VyIGdlb2xvZ2ljYWwgc2N1bHB0b3JzIGF0IG9uY2VcdTIwMTR3aGljaCBpcyB3aHkgc3R1ZHlpbmcgRWFydGggaGVscHMgZ2VvbG9naXN0cyBkZWNvZGUgZXZlcnkgb3RoZXIgcGxhbmV0IGluIG91ciBTb2xhciBTeXN0ZW0hJyxcbiAgICB0aWxlVGVtcGxhdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAneWFyZGFuZ3MnLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAnZXJvc2lvbicsXG4gICAgICAgIHRpdGxlOiAnRGVzZXJ0IFlhcmRhbmcgRmllbGQnLFxuICAgICAgICBjbHVlVGFnOiAnU3RyZWFtbGluZWQgd2luZC1jYXJ2ZWQgcm9jayBmaW5zIGFsaWduZWQgbGlrZSBzaGlwIGh1bGxzJyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnTG9uZywgc2xlZWsgcm9jayByaWRnZXMgY2FydmVkIGJ5IHNhbmRibGFzdGluZyB3aW5kcyBhcmUgWWFyZGFuZ3NcdTIwMTRhIGNsYXNzaWMgRXJvc2lvbiBsYW5kZm9ybS4nLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC40MiwgMC41OCwgMC40NCwgMC40LCAwLjYsIDAuNDIsIDAuNCwgMC42MiwgMC40NCwgMC40LCAwLjU4LCAwLjQ0LCAwLjQyLCAwLjU2LCAwLjQ0LCAwLjQyXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGZlYXR1cmVLaW5kOiAncmlmdF92YWxsZXknLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAndGVjdG9uaWNzJyxcbiAgICAgICAgc2Vjb25kYXJ5U2N1bHB0b3I6ICdlcm9zaW9uJyxcbiAgICAgICAgdGl0bGU6ICdDb250aW5lbnRhbCBSaWZ0IFZhbGxleScsXG4gICAgICAgIGNsdWVUYWc6ICdTdGVlcCBzdGVwcGVkIGZhdWx0IGNsaWZmcyBwdWxsaW5nIGEgY29udGluZW50IGFwYXJ0JyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDpcbiAgICAgICAgICAnU3RlcHBlZCBwYXJhbGxlbCBmYXVsdCB3YWxscyBkcm9wcGluZyBhIHdpZGUgdmFsbGV5IGZsb29yIG1lYW4gYWN0aXZlIHBsYXRlIFRlY3RvbmljcyEnLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC43NCwgMC43NCwgMC43MiwgMC42LCAwLjQ4LCAwLjI0LCAwLjE4LCAwLjE4LCAwLjE4LCAwLjI0LCAwLjQ4LCAwLjYsIDAuNzIsIDAuNzQsIDAuNzQsIDAuNzRdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdzaGllbGRfdm9sY2FubycsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6ICd2b2xjYW5pc20nLFxuICAgICAgICBzZWNvbmRhcnlTY3VscHRvcjogJ2Vyb3Npb24nLFxuICAgICAgICB0aXRsZTogJ09jZWFuaWMgU2hpZWxkIElzbGFuZCcsXG4gICAgICAgIGNsdWVUYWc6ICdCcm9hZCBiYXNhbHRpYyBtb3VudGFpbiB3aXRoIGRhcmsgc3VtbWl0IGNhbGRlcmEnLFxuICAgICAgICBjb3JyZWN0aXZlVGlwOlxuICAgICAgICAgICdBIGJyb2FkIHZvbGNhbmljIG1vdW50YWluIHdpdGggcmFkaWF0aW5nIGxhdmEgcmlicyBhbmQgYSBzdW1taXQgY2FsZGVyYSBpcyBidWlsdCBieSBWb2xjYW5pc20uJyxcbiAgICAgICAgZWxldmF0aW9uUHJvZmlsZTogWzAuMiwgMC4yOCwgMC40LCAwLjU0LCAwLjcsIDAuODIsIDAuODgsIDAuNjgsIDAuNjgsIDAuODgsIDAuODIsIDAuNywgMC41NCwgMC40LCAwLjI4LCAwLjJdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmVhdHVyZUtpbmQ6ICdjZW50cmFsX3BlYWtfY3JhdGVyJyxcbiAgICAgICAgZG9taW5hbnRTY3VscHRvcjogJ2ltcGFjdHMnLFxuICAgICAgICBzZWNvbmRhcnlTY3VscHRvcjogJ2Vyb3Npb24nLFxuICAgICAgICB0aXRsZTogJ0Vyb2RlZCBJbXBhY3QgU3RydWN0dXJlJyxcbiAgICAgICAgY2x1ZVRhZzogJ0NpcmN1bGFyIHNob2NrIHJpbmcgJiBjZW50cmFsIHVwbGlmdCB3ZWF0aGVyZWQgYnkgdGltZScsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ0V2ZW4gd2hlbiB3ZWF0aGVyZWQgYnkgcmFpbiwgYSBjaXJjdWxhciBzaG9jayByaW5nIHdpdGggYSBjZW50cmFsIHVwbGlmdCBpcyBhbiBhbmNpZW50IEltcGFjdCEnLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC40OCwgMC41LCAwLjYyLCAwLjY4LCAwLjM2LCAwLjI2LCAwLjMyLCAwLjUyLCAwLjUsIDAuMzIsIDAuMjYsIDAuMzYsIDAuNjgsIDAuNjIsIDAuNSwgMC40OF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBmZWF0dXJlS2luZDogJ2JyYWlkZWRfcml2ZXInLFxuICAgICAgICBkb21pbmFudFNjdWxwdG9yOiAnZXJvc2lvbicsXG4gICAgICAgIHRpdGxlOiAnR2xhY2lhbCBCcmFpZGVkIFJpdmVyJyxcbiAgICAgICAgY2x1ZVRhZzogJ0ludGVyd2VhdmluZyBzaWx2ZXIgd2F0ZXIgY2hhbm5lbHMgJiBncmF2ZWwgYmFycycsXG4gICAgICAgIGNvcnJlY3RpdmVUaXA6XG4gICAgICAgICAgJ0ludGVyd2VhdmluZyBjaGFubmVscyBzcGxpdHRpbmcgYW5kIHJlam9pbmluZyBhcm91bmQgc2VkaW1lbnQgYmFycyBhcmUgc2N1bHB0ZWQgYnkgd2F0ZXIgRXJvc2lvbi4nLFxuICAgICAgICBlbGV2YXRpb25Qcm9maWxlOiBbMC42LCAwLjU4LCAwLjQ2LCAwLjM2LCAwLjQ0LCAwLjMsIDAuMjYsIDAuNCwgMC4zMiwgMC40NCwgMC41NiwgMC42LCAwLjYyLCAwLjYsIDAuNiwgMC42XSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9CWV9JRDogUmVjb3JkPFdvcmxkSWQsIFdvcmxkU3BlYz4gPSBPYmplY3QuZnJvbUVudHJpZXMoXG4gIFdPUkxEUy5tYXAoKHcpID0+IFt3LmlkLCB3XSlcbikgYXMgUmVjb3JkPFdvcmxkSWQsIFdvcmxkU3BlYz47XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgdHV0b3JpYWxfd2VsY29tZToge1xuICAgIGlkOiAndHV0b3JpYWxfd2VsY29tZScsXG4gICAgYmFkZ2U6ICdNSVNTSU9OIEJSSUVGSU5HIFx1MjAyMiBTVEVQIDEnLFxuICAgIHRpdGxlOiAnRm91ciBVbml2ZXJzYWwgR2VvbG9naWNhbCBTY3VscHRvcnMnLFxuICAgIGJvZHk6ICdFdmVyeSByb2NreSBhbmQgaWN5IHdvcmxkIGluIG91ciBTb2xhciBTeXN0ZW0gaXMgc2hhcGVkIGJ5IHRoZSBzYW1lIGZvdXIgcHJvY2Vzc2VzOiBJbXBhY3RzLCBWb2xjYW5pc20sIFRlY3RvbmljcywgYW5kIEVyb3Npb24uIFVubGFiZWxlZCBvcmJpdGFsIHRpbGVzIGFyZSBhcnJpdmluZyBvbiB0aGUgYmVsdFx1MjAxNHNvcnQgZWFjaCB0aWxlIGludG8gaXRzIG1hdGNoaW5nIGdhdGUgYmVmb3JlIGl0IHJlYWNoZXMgdGhlIGVuZCEnLFxuICAgIHRpcDogJ0NsaWNrIG9yIHRhcCBhbnkgZ2F0ZSBidXR0b24gYmVsb3cgKG9yIHByZXNzIGtleXMgMVx1MjAxMzQsIG9yIGRyYWcgYSB0aWxlIHN0cmFpZ2h0IHRvIGl0cyBnYXRlKS4nLFxuICAgIHZvY2FiVGVybTogJ0NvbXBhcmF0aXZlIFBsYW5ldG9sb2d5JyxcbiAgICB2b2NhYkRlZjogJ1N0dWR5aW5nIGxhbmRmb3JtcyBvbiBFYXJ0aCBhbmQgb3RoZXIgcGxhbmV0cyBzaWRlLWJ5LXNpZGUgdG8gbGVhcm4gaG93IHdvcmxkcyBldm9sdmUuJyxcbiAgfSxcbiAgcmVsaWVmX3NjYW5uZXI6IHtcbiAgICBpZDogJ3JlbGllZl9zY2FubmVyJyxcbiAgICBiYWRnZTogJ05FVyBUT09MIFVOTE9DS0VEIFx1MjAyMiBTSElGVCAyJyxcbiAgICB0aXRsZTogJ1JlbGllZiAmIFNsb3BlIFNjYW5uZXInLFxuICAgIGJvZHk6ICdGcm9tIHN0cmFpZ2h0IGFib3ZlLCBhIHN1bmtlbiBJbXBhY3QgQ3JhdGVyIGFuZCBhIHRhbGwgU2hpZWxkIFZvbGNhbm8gY2FuIGJvdGggbG9vayBjaXJjdWxhciEgQWN0aXZhdGUgdGhlIFJlbGllZiBTY2FubmVyIHRvIG92ZXJsYXkgZWxldmF0aW9uIGNvbnRvdXIgbGluZXMgYW5kIGEgbGl2ZSBoZWlnaHQgY3Jvc3Mtc2VjdGlvbiBhbG9uZyB0aGUgYm90dG9tIG9mIGV2ZXJ5IHRpbGUuJyxcbiAgICB0aXA6ICdQcmVzcyBbRV0gb3IgdGFwIFwiUmVsaWVmIFNjYW5cIiBhbnl0aW1lOiBjcmF0ZXJzIGRpcCBiZWxvdyB0aGUgcGxhaW4gd2l0aCBhIHJhaXNlZCByaW0sIHdoaWxlIHZvbGNhbm9lcyByaXNlIGxpa2UgZG9tZXMhJyxcbiAgICB2b2NhYlRlcm06ICdUb3BvZ3JhcGhpYyBSZWxpZWYnLFxuICAgIHZvY2FiRGVmOiAnVGhlIGhlaWdodCBkaWZmZXJlbmNlIGJldHdlZW4gdGhlIGhpZ2hlc3QgcGVha3MgYW5kIGxvd2VzdCB2YWxsZXlzIG9uIGEgcGxhbmV0XHUyMDE5cyBzdXJmYWNlLicsXG4gIH0sXG4gIHJhZGFyX21vZGU6IHtcbiAgICBpZDogJ3JhZGFyX21vZGUnLFxuICAgIGJhZGdlOiAnTkVXIFRPT0wgVU5MT0NLRUQgXHUyMDIyIFNISUZUIDMnLFxuICAgIHRpdGxlOiAnT3JiaXRhbCBSYWRhciBJbWFnaW5nIChTQVIpJyxcbiAgICBib2R5OiAnVGhpcyBteXN0ZXJ5IHdvcmxkIGlzIHdyYXBwZWQgaW4gdGhpY2ssIG9wYXF1ZSBjbG91ZHNcdTIwMTRyZWd1bGFyIG9wdGljYWwgY2FtZXJhcyBvbmx5IHNlZSBibGFuayBjbG91ZCBzd2lybHMhIFN3aXRjaCB0byBSYWRhciBNb2RlIHRvIGJlYW0gcmFkaW8gd2F2ZXMgc3RyYWlnaHQgdGhyb3VnaCB0aGUgYXRtb3NwaGVyZSBhbmQgbWFwIHRoZSBzb2xpZCB0ZXJyYWluIGJlbmVhdGguJyxcbiAgICB0aXA6ICdQcmVzcyBbUl0gb3IgdGFwIFwiUmFkYXJcIiB0byBzZWUgdGhyb3VnaCBjbG91ZHMuIEJyaWdodCByYWRhciA9IHJvdWdoIGNsaWZmcy9sYXZhOyBkYXJrIHJhZGFyID0gc21vb3RoIHBsYWlucyBvciBsaXF1aWQuJyxcbiAgICB2b2NhYlRlcm06ICdTeW50aGV0aWMgQXBlcnR1cmUgUmFkYXIgKFNBUiknLFxuICAgIHZvY2FiRGVmOiAnQSBzcGFjZWNyYWZ0IGluc3RydW1lbnQgdGhhdCBib3VuY2VzIHJhZGlvIHdhdmVzIG9mZiBhIHBsYW5ldFx1MjAxOXMgc3VyZmFjZSB0byBtYWtlIGRldGFpbGVkIG1hcHMgdGhyb3VnaCB0aGljayBjbG91ZHMgb3IgZGFya25lc3MuJyxcbiAgfSxcbiAgb3ZlcmxhcHBpbmdfZmVhdHVyZXM6IHtcbiAgICBpZDogJ292ZXJsYXBwaW5nX2ZlYXR1cmVzJyxcbiAgICBiYWRnZTogJ0ZJRUxEIFRFQ0hOSVFVRSBcdTIwMjIgU0hJRlQgNScsXG4gICAgdGl0bGU6ICdPdmVybGFwcGluZyBTdXJmYWNlIEhpc3RvcnknLFxuICAgIGJvZHk6ICdSZWFsIHBsYW5ldGFyeSBzdXJmYWNlcyBhcmUgbGF5ZXJlZCBsaWtlIGEgc2NyYXBib29rISBGcm9tIG5vdyBvbiwgc29tZSB0aWxlcyBzaG93IHR3byBwcm9jZXNzZXMgYXQgb25jZVx1MjAxNHN1Y2ggYXMgZnJlc2ggbGF2YSBidXJ5aW5nIG9sZCBjcmF0ZXJzLCBvciBhIGZhdWx0IGNsaWZmIGN1dHRpbmcgYWNyb3NzIGEgYmFzaW4uIElkZW50aWZ5IHRoZSBkb21pbmFudCBzY3VscHRvciByZXNoYXBpbmcgdGhlIHRpbGUuJyxcbiAgICB0aXA6ICdVc2UgdGhlIFJlbGllZiBTY2FubmVyIGFuZCBjaGVjayB3aGljaCBsYW5kZm9ybSBjdXRzIGFjcm9zcyBvciBjb3ZlcnMgdGhlIG90aGVyXHUyMDE0aW4gZ2VvbG9neSwgdGhlIHlvdW5nZXIgZmVhdHVyZSBjdXRzIHRoZSBvbGRlciBvbmUhJyxcbiAgICB2b2NhYlRlcm06ICdDcm9zcy1DdXR0aW5nIFJlbGF0aW9uc2hpcHMnLFxuICAgIHZvY2FiRGVmOiAnQSByZWFsIGdlb2xvZ3kgcnVsZTogaWYgYSBsYXZhIGZsb3cgb3IgZmF1bHQgY3JhY2sgY3V0cyBhY3Jvc3MgYW5vdGhlciBmZWF0dXJlLCB0aGF0IGxhdmEgb3IgZmF1bHQgaGFwcGVuZWQgbW9yZSByZWNlbnRseS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIHRlcm06ICdJbXBhY3QgQmFzaW4nLFxuICAgIHNjdWxwdG9yOiAnaW1wYWN0cycsXG4gICAgZGVmaW5pdGlvbjogJ0EgZ2lhbnQgY2lyY3VsYXIgYm93bCAob2Z0ZW4gd2l0aCBtdWx0aXBsZSByaW5ncykgYmxhc3RlZCBpbnRvIGEgcGxhbmV0XHUyMDE5cyBjcnVzdCBieSBhIGhpZ2gtc3BlZWQgYXN0ZXJvaWQgb3IgY29tZXQuJyxcbiAgICBleGFtcGxlOiAnQ2Fsb3JpcyBCYXNpbiBvbiBNZXJjdXJ5IGFuZCBNYXJlIE9yaWVudGFsZSBvbiB0aGUgTW9vbi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VqZWN0YSBSYXlzJyxcbiAgICBzY3VscHRvcjogJ2ltcGFjdHMnLFxuICAgIGRlZmluaXRpb246ICdCcmlnaHQgc3RyZWFrcyBvZiBwdWx2ZXJpemVkIHJvY2sgb3IgaWNlIHRocm93biBmYXIgb3V0d2FyZCBpbiBhIHN0YXIgcGF0dGVybiBkdXJpbmcgYSBtZXRlb3JpdGUgaW1wYWN0LicsXG4gICAgZXhhbXBsZTogJ1R5Y2hvIENyYXRlclx1MjAxOXMgYnJpZ2h0IHJheXMgdmlzaWJsZSBvbiB0aGUgTW9vbiB3aXRoIGJpbm9jdWxhcnMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdDZW50cmFsIFBlYWsnLFxuICAgIHNjdWxwdG9yOiAnaW1wYWN0cycsXG4gICAgZGVmaW5pdGlvbjogJ0EgbW91bnRhaW4gaW4gdGhlIG1pZGRsZSBvZiBhIGxhcmdlIGNyYXRlciBmb3JtZWQgd2hlbiBkZWVwbHkgY29tcHJlc3NlZCByb2NrIHNwcmluZ3MgYmFjayB1cHdhcmQgcmlnaHQgYWZ0ZXIgaW1wYWN0LicsXG4gICAgZXhhbXBsZTogJ0dhbGUgQ3JhdGVyIG9uIE1hcnMgKGhvbWUgb2YgdGhlIEN1cmlvc2l0eSByb3ZlcikuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTaGllbGQgVm9sY2FubycsXG4gICAgc2N1bHB0b3I6ICd2b2xjYW5pc20nLFxuICAgIGRlZmluaXRpb246ICdBIHdpZGUsIGdlbnRseSBzbG9waW5nIHZvbGNhbmljIG1vdW50YWluIGJ1aWx0IGxheWVyIGJ5IGxheWVyIGZyb20gcnVubnkgYmFzYWx0IGxhdmEgZmxvd3MuJyxcbiAgICBleGFtcGxlOiAnTWF1bmEgTG9hIG9uIEVhcnRoIGFuZCBPbHltcHVzIE1vbnMgb24gTWFycy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0NhbGRlcmEnLFxuICAgIHNjdWxwdG9yOiAndm9sY2FuaXNtJyxcbiAgICBkZWZpbml0aW9uOiAnQSBsYXJnZSBib3dsLXNoYXBlZCBjb2xsYXBzZSBwaXQgYXQgdGhlIHRvcCBvZiBhIHZvbGNhbm8gd2hlcmUgdGhlIHJvb2Ygc2FuayBhZnRlciBtYWdtYSBkcmFpbmVkIG91dCBiZWxvdy4nLFxuICAgIGV4YW1wbGU6ICdLXHUwMTJCbGF1ZWEgb24gRWFydGggYW5kIExva2kgUGF0ZXJhIG9uIElvLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ3J5b3ZvbGNhbmlzbScsXG4gICAgc2N1bHB0b3I6ICd2b2xjYW5pc20nLFxuICAgIGRlZmluaXRpb246ICdcdTIwMUNJY2Ugdm9sY2FuaXNtXHUyMDFEIG9uIGNvbGQgb3V0ZXIgd29ybGRzLCB3aGVyZSBzbHVzaHkgd2F0ZXIsIGFtbW9uaWEsIG9yIG1ldGhhbmUgZXJ1cHRzIGluc3RlYWQgb2YgbW9sdGVuIHJvY2suJyxcbiAgICBleGFtcGxlOiAnU21vb3RoIGljZSBkb21lcyBvbiBFdXJvcGEgYW5kIGljeSBwZWFrcyBvbiBUaXRhbi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1JpZnQgVmFsbGV5JyxcbiAgICBzY3VscHRvcjogJ3RlY3RvbmljcycsXG4gICAgZGVmaW5pdGlvbjogJ0EgZGVlcCwgc3RyYWlnaHQtd2FsbGVkIGNoYXNtIGZvcm1lZCB3aGVuIGEgcGxhbmV0XHUyMDE5cyBjcnVzdCBzdHJldGNoZXMgYW5kIHB1bGxzIGFwYXJ0IGFsb25nIGh1Z2UgZnJhY3R1cmVzLicsXG4gICAgZXhhbXBsZTogJ0Vhc3QgQWZyaWNhbiBSaWZ0IG9uIEVhcnRoIGFuZCBWYWxsZXMgTWFyaW5lcmlzIG9uIE1hcnMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdHcmFiZW4nLFxuICAgIHNjdWxwdG9yOiAndGVjdG9uaWNzJyxcbiAgICBkZWZpbml0aW9uOiAnQSBmbGF0LWZsb29yZWQgdHJvdWdoIGNyZWF0ZWQgd2hlbiBhIGJsb2NrIG9mIGNydXN0IGRyb3BzIGRvd24gYmV0d2VlbiB0d28gcGFyYWxsZWwgZmF1bHQgY3JhY2tzLicsXG4gICAgZXhhbXBsZTogJ1N0cmV0Y2hlZCBwbGFpbnMgb24gVmVudXMsIE1hcnMsIGFuZCBFdXJvcGEuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdGYXVsdCBTY2FycCcsXG4gICAgc2N1bHB0b3I6ICd0ZWN0b25pY3MnLFxuICAgIGRlZmluaXRpb246ICdBIHN0ZWVwLCBzd2VlcGluZyBjbGlmZiBjcmVhdGVkIHdoZW4gcm9jayBsYXllcnMgYXJlIHNob3ZlZCB1cCBhbmQgb3ZlciBlYWNoIG90aGVyIGFzIGEgcGxhbmV0XHUyMDE5cyBjcnVzdCBjb21wcmVzc2VzLicsXG4gICAgZXhhbXBsZTogJ0dpYW50IGxvYmF0ZSBzY2FycHMgb24gc2hyaW5raW5nIE1lcmN1cnkuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdCcmFpZGVkIENoYW5uZWwnLFxuICAgIHNjdWxwdG9yOiAnZXJvc2lvbicsXG4gICAgZGVmaW5pdGlvbjogJ0EgbmV0d29yayBvZiB3aW5kaW5nIHJpdmVyIHBhdGhzIHRoYXQgc3BsaXQgYW5kIHJlam9pbiBhcm91bmQgdGVhcmRyb3Atc2hhcGVkIGlzbGFuZHMgb2YgZ3JhdmVsIG9yIGljZS4nLFxuICAgIGV4YW1wbGU6ICdHbGFjaWFsIHJpdmVycyBpbiBBbGFza2EsIGFuY2llbnQgTWFycyB2YWxsZXlzLCBhbmQgVGl0YW5cdTIwMTlzIG1ldGhhbmUgcml2ZXJzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnWWFyZGFuZycsXG4gICAgc2N1bHB0b3I6ICdlcm9zaW9uJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzdHJlYW1saW5lZCByaWRnZSBvZiByb2NrIGNhcnZlZCBieSByZWxlbnRsZXNzIGRlc2VydCB3aW5kcyBjYXJyeWluZyBzYW5kIGdyYWluc1x1MjAxNHNoYXBlZCBsaWtlIGFuIHVwc2lkZS1kb3duIGJvYXQgaHVsbC4nLFxuICAgIGV4YW1wbGU6ICdMdXQgRGVzZXJ0IG9uIEVhcnRoIGFuZCBNZWR1c2FlIEZvc3NhZSBvbiBNYXJzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUmFkYXIgSW1hZ2luZyAoU0FSKScsXG4gICAgc2N1bHB0b3I6ICd0b29sJyxcbiAgICBkZWZpbml0aW9uOiAnQm91bmNpbmcgcmFkaW8gcHVsc2VzIG9mZiBhIHdvcmxkXHUyMDE5cyBzdXJmYWNlIHRvIG1hcCB0ZXJyYWluIHRocm91Z2ggdGhpY2sgY2xvdWRzLiBSb3VnaCB0ZXJyYWluIGdsb3dzIGJyaWdodDsgc21vb3RoIGZsYXRzIGxvb2sgZGFyay4nLFxuICAgIGV4YW1wbGU6ICdVc2VkIGJ5IE5BU0FcdTIwMTlzIE1hZ2VsbGFuIGF0IFZlbnVzIGFuZCBDYXNzaW5pIGF0IFRpdGFuLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVG9wb2dyYXBoaWMgUmVsaWVmJyxcbiAgICBzY3VscHRvcjogJ3Rvb2wnLFxuICAgIGRlZmluaXRpb246ICdNZWFzdXJpbmcgZWxldmF0aW9uIGhpZ2hzIGFuZCBsb3dzIChzaG93biB3aXRoIGNvbnRvdXIgbGluZXMgYW5kIGNyb3NzLXNlY3Rpb25zKSB0byB0ZWxsIHN1bmtlbiBjcmF0ZXJzIGFwYXJ0IGZyb20gdGFsbCB2b2xjYW5pYyBkb21lcy4nLFxuICAgIGV4YW1wbGU6ICdMYXNlciBhbHRpbWV0ZXJzIG9yYml0aW5nIHRoZSBNb29uIGFuZCBNYXJzLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNDVUxQVE9SUywgV09STERfQllfSUQgfSBmcm9tICcuLi9kYXRhL2dlb2xvZ3lEYXRhJztcbmltcG9ydCB0eXBlIHsgRmVhdHVyZUtpbmQsIFNlbnNvck1vZGUsIFRlcnJhaW5UaWxlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5mdW5jdGlvbiBzZWVkZWRSYW5kKHNlZWQ6IG51bWJlcik6ICgpID0+IG51bWJlciB7XG4gIGxldCBzID0gKHNlZWQgPj4+IDApIHx8IDE7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgcyA9IChzICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiBzIC8gNDI5NDk2NzI5NjtcbiAgfTtcbn1cblxuaW50ZXJmYWNlIFJlbmRlclBhbGV0dGUge1xuICBiYXNlOiBzdHJpbmc7XG4gIG1pZDogc3RyaW5nO1xuICBoaWdoOiBzdHJpbmc7XG4gIHNoYWRvdzogc3RyaW5nO1xuICBhY2NlbnQ6IHN0cmluZztcbiAgaXNSYWRhcjogYm9vbGVhbjtcbn1cblxuZnVuY3Rpb24gZ2V0UGFsZXR0ZSh0aWxlOiBUZXJyYWluVGlsZSwgc2Vuc29yTW9kZTogU2Vuc29yTW9kZSk6IFJlbmRlclBhbGV0dGUge1xuICBpZiAoc2Vuc29yTW9kZSA9PT0gJ3JhZGFyJykge1xuICAgIHJldHVybiB7XG4gICAgICBiYXNlOiAnIzBkMWIzMycsXG4gICAgICBtaWQ6ICcjMTYzNTVlJyxcbiAgICAgIGhpZ2g6ICcjMzhiZGY4JyxcbiAgICAgIHNoYWRvdzogJyMwNTBiMTYnLFxuICAgICAgYWNjZW50OiAnI2ZiYmYyNCcsXG4gICAgICBpc1JhZGFyOiB0cnVlLFxuICAgIH07XG4gIH1cbiAgY29uc3Qgd29ybGQgPSBXT1JMRF9CWV9JRFt0aWxlLndvcmxkSWRdO1xuICByZXR1cm4ge1xuICAgIGJhc2U6IHdvcmxkLnBhbGV0dGUuYmFzZSxcbiAgICBtaWQ6IHdvcmxkLnBhbGV0dGUubWlkLFxuICAgIGhpZ2g6IHdvcmxkLnBhbGV0dGUuaGlnaCxcbiAgICBzaGFkb3c6IHdvcmxkLnBhbGV0dGUuc2hhZG93LFxuICAgIGFjY2VudDogd29ybGQucGFsZXR0ZS5hY2NlbnQsXG4gICAgaXNSYWRhcjogZmFsc2UsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGRyYXdGZWF0dXJlKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAga2luZDogRmVhdHVyZUtpbmQsXG4gIHNpemU6IG51bWJlcixcbiAgcGFsOiBSZW5kZXJQYWxldHRlLFxuICBzZWVkOiBudW1iZXIsXG4gIHdvcmxkSWQ6IHN0cmluZyxcbiAgYWxwaGEgPSAxXG4pOiB2b2lkIHtcbiAgY29uc3QgcmFuZCA9IHNlZWRlZFJhbmQoc2VlZCk7XG4gIGNvbnN0IGN4ID0gc2l6ZSAqIDAuNTtcbiAgY29uc3QgY3kgPSBzaXplICogMC40ODtcbiAgY29uc3QgciA9IHNpemUgKiAwLjMyO1xuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5nbG9iYWxBbHBoYSAqPSBhbHBoYTtcblxuICBzd2l0Y2ggKGtpbmQpIHtcbiAgICBjYXNlICdjcmF0ZXJfcmF5cyc6IHtcbiAgICAgIC8vIEJyaWdodCByYWRpYWwgZWplY3RhIHJheXNcbiAgICAgIGNvbnN0IHJheUNvdW50ID0gMTM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJheUNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyByYXlDb3VudCkgKiBNYXRoLlBJICogMiArIChyYW5kKCkgLSAwLjUpICogMC4yNTtcbiAgICAgICAgY29uc3QgbGVuID0gciAqICgxLjM1ICsgcmFuZCgpICogMC43NSk7XG4gICAgICAgIGNvbnN0IHNwcmVhZCA9IDAuMDQ1ICsgcmFuZCgpICogMC4wNTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChcbiAgICAgICAgICBjeCxcbiAgICAgICAgICBjeSxcbiAgICAgICAgICBjeCArIE1hdGguY29zKGFuZykgKiBsZW4sXG4gICAgICAgICAgY3kgKyBNYXRoLnNpbihhbmcpICogbGVuXG4gICAgICAgICk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHBhbC5pc1JhZGFyID8gJ3JnYmEoMjUxLDE5MSwzNiwwLjc1KScgOiBwYWwuYWNjZW50KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgcGFsLmlzUmFkYXIgPyAncmdiYSg1NiwxODksMjQ4LDAuMzUpJyA6IHBhbC5oaWdoKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhjeCArIE1hdGguY29zKGFuZyAtIHNwcmVhZCkgKiByICogMC41MiwgY3kgKyBNYXRoLnNpbihhbmcgLSBzcHJlYWQpICogciAqIDAuNTIpO1xuICAgICAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3MoYW5nKSAqIGxlbiwgY3kgKyBNYXRoLnNpbihhbmcpICogbGVuKTtcbiAgICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKGFuZyArIHNwcmVhZCkgKiByICogMC41MiwgY3kgKyBNYXRoLnNpbihhbmcgKyBzcHJlYWQpICogciAqIDAuNTIpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICAvLyBPdXRlciByYWlzZWQgcmltIGhpZ2hsaWdodFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjYyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLmhpZ2g7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgLy8gQ3JhdGVyIGJvd2xcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByICogMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLm1pZDtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBEaXJlY3Rpb25hbCBpbm5lciBzaGFkb3cgKHN1biBmcm9tIHRvcC1sZWZ0KVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByICogMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguY2xpcCgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCArIHIgKiAwLjE0LCBjeSArIHIgKiAwLjE0LCByICogMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLnNoYWRvdztcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSAqPSAwLjc1O1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3ggKyByICogMC4yNCwgY3kgKyByICogMC4yNCwgciAqIDAuNDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuYmFzZTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgLy8gUmltIHN0cm9rZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjU0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuaXNSYWRhciA/IHBhbC5hY2NlbnQgOiBwYWwuaGlnaDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLCBzaXplICogMC4wMTgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnY2VudHJhbF9wZWFrX2NyYXRlcic6IHtcbiAgICAgIC8vIE91dGVyIGVqZWN0YSBhcHJvblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjk4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLm1pZDtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSAqPSAwLjU1O1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSAvPSAwLjU1O1xuXG4gICAgICAvLyBUZXJyYWNlZCByaW1cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByICogMC43NiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhbC5oaWdoO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjY0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLnNoYWRvdztcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3ggKyByICogMC4wOCwgY3kgKyByICogMC4wOCwgciAqIDAuNTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuYmFzZTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIElubmVyIHRlcnJhY2UgcmluZ1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjU0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwubWlkO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQ2VudHJhbCByZWJvdW5kIHBlYWsgKyBzaGFkb3dcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gciAqIDAuMTQpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIHIgKiAwLjI4LCBjeSArIHIgKiAwLjE4KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggLSByICogMC4wNiwgY3kgKyByICogMC4yKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuc2hhZG93O1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjE2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLmlzUmFkYXIgPyBwYWwuYWNjZW50IDogcGFsLmhpZ2g7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbXVsdGlfcmluZ19iYXNpbic6IHtcbiAgICAgIGNvbnN0IHJpbmdzID0gWzAuOTgsIDAuNzIsIDAuNDRdO1xuICAgICAgcmluZ3MuZm9yRWFjaCgobXVsdCwgaWR4KSA9PiB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiBtdWx0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBpZHggPT09IDIgPyBwYWwuc2hhZG93IDogaWR4ID09PSAxID8gcGFsLmJhc2UgOiBwYWwubWlkO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuaXNSYWRhclxuICAgICAgICAgID8gaWR4ID09PSAwXG4gICAgICAgICAgICA/IHBhbC5oaWdoXG4gICAgICAgICAgICA6IHBhbC5hY2NlbnRcbiAgICAgICAgICA6IHBhbC5oaWdoO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMiwgc2l6ZSAqICgwLjAyMiAtIGlkeCAqIDAuMDA0KSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBTaGFkb3cgb2Zmc2V0IHJpbmdcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4ICsgMywgY3kgKyAzLCByICogbXVsdCAqIDAuOTQsIDAuMiwgTWF0aC5QSSAqIDEuMSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5zaGFkb3c7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9KTtcbiAgICAgIC8vIEZsb29kZWQgY2VudGVyIHBsYWluXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciAqIDAuMzYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuaXNSYWRhciA/ICcjMDgxMjI0JyA6IHBhbC5zaGFkb3c7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgKj0gMC42NTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzaGllbGRfdm9sY2Fubyc6IHtcbiAgICAgIC8vIEJyb2FkIGdlbnRseSBzbG9waW5nIGNvbmNlbnRyaWMgZmxhbmtzXG4gICAgICBjb25zdCBsYXllcnMgPSA2O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsYXllcnM7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gaSAvIChsYXllcnMgLSAxKTtcbiAgICAgICAgY29uc3QgcmFkID0gciAqICgxLjA4IC0gdCAqIDAuNzIpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKFxuICAgICAgICAgIGN4IC0gdCAqIDMsXG4gICAgICAgICAgY3kgLSB0ICogMyxcbiAgICAgICAgICByYWQgKiAxLjA2LFxuICAgICAgICAgIHJhZCAqIDAuOTQsXG4gICAgICAgICAgMC4zLFxuICAgICAgICAgIDAsXG4gICAgICAgICAgTWF0aC5QSSAqIDJcbiAgICAgICAgKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGkgPCAyID8gcGFsLm1pZCA6IGkgPCA0ID8gcGFsLmhpZ2ggOiBwYWwuYWNjZW50O1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgKj0gMC4zODtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhIC89IDAuMzg7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyID8gcGFsLmhpZ2ggOiBwYWwuc2hhZG93O1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgLy8gUmFkaWFsIGxhdmEgcmlic1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpIC8gOCkgKiBNYXRoLlBJICogMiArIDAuMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGN4ICsgTWF0aC5jb3MoYSkgKiByICogMC4yNCwgY3kgKyBNYXRoLnNpbihhKSAqIHIgKiAwLjI0KTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oXG4gICAgICAgICAgY3ggKyBNYXRoLmNvcyhhICsgMC4xNCkgKiByICogMC42MixcbiAgICAgICAgICBjeSArIE1hdGguc2luKGEgKyAwLjE0KSAqIHIgKiAwLjYyLFxuICAgICAgICAgIGN4ICsgTWF0aC5jb3MoYSAtIDAuMDUpICogciAqIDEuMDIsXG4gICAgICAgICAgY3kgKyBNYXRoLnNpbihhIC0gMC4wNSkgKiByICogMS4wMlxuICAgICAgICApO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuaXNSYWRhciA/IHBhbC5hY2NlbnQgOiBwYWwuc2hhZG93O1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICAvLyBTdW1taXQgY2FsZGVyYVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCAtIDMsIGN5IC0gMywgciAqIDAuMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuc2hhZG93O1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyID8gcGFsLmFjY2VudCA6IHBhbC5oaWdoO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEdsb3dpbmcgbWFnbWEgdmVudCBvbiBJb1xuICAgICAgaWYgKHdvcmxkSWQgPT09ICdpbycgJiYgIXBhbC5pc1JhZGFyKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCAtIDMsIGN5IC0gMywgciAqIDAuMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmOTczMTYnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnY2FsZGVyYV9waXQnOiB7XG4gICAgICAvLyBGbG93aW5nIGxhdmEgbG9iZXMgcmFkaWF0aW5nIG91dHdhcmRcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAvIDcpICogTWF0aC5QSSAqIDIgKyByYW5kKCkgKiAwLjM7XG4gICAgICAgIGNvbnN0IGxlbiA9IHIgKiAoMC44NSArIHJhbmQoKSAqIDAuMzUpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oXG4gICAgICAgICAgY3ggKyBNYXRoLmNvcyhhICsgMC4yNSkgKiBsZW4gKiAwLjYsXG4gICAgICAgICAgY3kgKyBNYXRoLnNpbihhICsgMC4yNSkgKiBsZW4gKiAwLjYsXG4gICAgICAgICAgY3ggKyBNYXRoLmNvcyhhKSAqIGxlbixcbiAgICAgICAgICBjeSArIE1hdGguc2luKGEpICogbGVuXG4gICAgICAgICk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyID8gcGFsLmFjY2VudCA6IHBhbC5zaGFkb3c7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCg0LCBzaXplICogMC4wNDIpO1xuICAgICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIC8vIFNjYWxsb3BlZCBjYWxkZXJhIC8gcGFuY2FrZSBkb21lIHJpbVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3QgcHRzID0gMTg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBwdHM7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgLyBwdHMpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHdvYmJsZSA9IHIgKiAoMC40OCArIE1hdGguc2luKGEgKiA1ICsgc2VlZCkgKiAwLjA2KTtcbiAgICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKGEpICogd29iYmxlO1xuICAgICAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oYSkgKiB3b2JibGU7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhbC5pc1JhZGFyID8gJyMwYTE5MzAnIDogcGFsLnNoYWRvdztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuaXNSYWRhciA/IHBhbC5hY2NlbnQgOiBwYWwuaGlnaDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBJbm5lciBnbG93aW5nIGxhdmEgbGFrZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjI0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLmlzUmFkYXJcbiAgICAgICAgPyAncmdiYSg1NiwxODksMjQ4LDAuNDUpJ1xuICAgICAgICA6IHdvcmxkSWQgPT09ICdpbydcbiAgICAgICAgICA/ICcjZWY0NDQ0J1xuICAgICAgICAgIDogcGFsLm1pZDtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdsYXZhX2NoYW5uZWxzJzoge1xuICAgICAgLy8gU21vb3RoIGRhcmsgbGF2YSBmbG9vZCBwbGFpblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhbC5pc1JhZGFyID8gJyMwOTE1MjknIDogcGFsLnNoYWRvdztcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSAqPSAwLjM1O1xuICAgICAgY3R4LmZpbGxSZWN0KHNpemUgKiAwLjA4LCBzaXplICogMC4xLCBzaXplICogMC44NCwgc2l6ZSAqIDAuNzgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhIC89IDAuMzU7XG5cbiAgICAgIC8vIFNpbnVvdXMgbWVhbmRlcmluZyBsYXZhIHJpbGxlcyB3aXRoIHJhaXNlZCBsZXZlZXNcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgMjsgYysrKSB7XG4gICAgICAgIGNvbnN0IHlPZmYgPSAoYyAtIDAuNSkgKiBzaXplICogMC4yNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHNpemUgKiAwLjA2LCBjeSArIHlPZmYgLSAxMik7XG4gICAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKFxuICAgICAgICAgIHNpemUgKiAwLjMyLFxuICAgICAgICAgIGN5ICsgeU9mZiArIDI4LFxuICAgICAgICAgIHNpemUgKiAwLjYyLFxuICAgICAgICAgIGN5ICsgeU9mZiAtIDMyLFxuICAgICAgICAgIHNpemUgKiAwLjk0LFxuICAgICAgICAgIGN5ICsgeU9mZiArIDEwXG4gICAgICAgICk7XG4gICAgICAgIC8vIFJhaXNlZCBsZXZlZVxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuaXNSYWRhciA/IHBhbC5hY2NlbnQgOiBwYWwuaGlnaDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDgsIHNpemUgKiAwLjA3NSk7XG4gICAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIERhcmsgbW9sdGVuIGNoYW5uZWwgY2VudGVyXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyID8gJyMwNjEwMjEnIDogcGFsLnNoYWRvdztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDQsIHNpemUgKiAwLjAzOCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICBpZiAod29ybGRJZCA9PT0gJ2lvJyAmJiAhcGFsLmlzUmFkYXIpIHtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y5NzMxNic7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2NyeW92b2xjYW5vX2RvbWUnOiB7XG4gICAgICAvLyBTbW9vdGggYmxpc3RlciBkb21lIHdpdGggY29uY2VudHJpYyBmcm9zdCBsb2Jlc1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgICAgY29uc3QgcmFkID0gciAqICgwLjk1IC0gaSAqIDAuMik7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIHJhZCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gcGFsLmlzUmFkYXJcbiAgICAgICAgICA/IGkgJSAyID09PSAwXG4gICAgICAgICAgICA/ICdyZ2JhKDU2LDE4OSwyNDgsMC4yOCknXG4gICAgICAgICAgICA6ICdyZ2JhKDI1MSwxOTEsMzYsMC4yMiknXG4gICAgICAgICAgOiBpICUgMiA9PT0gMFxuICAgICAgICAgICAgPyBwYWwubWlkXG4gICAgICAgICAgICA6IHBhbC5oaWdoO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuaXNSYWRhciA/IHBhbC5oaWdoIDogcGFsLmFjY2VudDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgLy8gRnJvc3QgcGx1bWUgaGFsb1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDIsIGN4LCBjeSwgciAqIDAuNTUpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgcGFsLmlzUmFkYXIgPyAnI2ZiYmYyNCcgOiAnI2ZmZmZmZicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjU1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgLy8gQ2VudHJhbCB2ZW50XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciAqIDAuMTIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuc2hhZG93O1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3JpZnRfdmFsbGV5Jzoge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAgIGN0eC5yb3RhdGUoLTAuNDIpO1xuICAgICAgY29uc3QgbGVuID0gc2l6ZSAqIDAuOTI7XG4gICAgICBjb25zdCB3ID0gc2l6ZSAqIDAuMjQ7XG5cbiAgICAgIC8vIE91dGVyIHN0ZXBwZWQgZmF1bHQgc2hvdWxkZXJzXG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLmhpZ2g7XG4gICAgICBjdHguZmlsbFJlY3QoLWxlbiAqIDAuNSwgLXcgKiAwLjcyLCBsZW4sIHcgKiAwLjIyKTtcbiAgICAgIGN0eC5maWxsUmVjdCgtbGVuICogMC41LCB3ICogMC41LCBsZW4sIHcgKiAwLjIyKTtcblxuICAgICAgLy8gRGVlcCBjaGFzbSBmbG9vclxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhbC5zaGFkb3c7XG4gICAgICBjdHguZmlsbFJlY3QoLWxlbiAqIDAuNSwgLXcgKiAwLjUsIGxlbiwgdyk7XG5cbiAgICAgIC8vIFN1bmxpdCBsb3dlciBzY2FycCB3YWxsXG4gICAgICBjdHguZmlsbFN0eWxlID0gcGFsLmlzUmFkYXIgPyBwYWwuYWNjZW50IDogcGFsLmhpZ2g7XG4gICAgICBjdHguZmlsbFJlY3QoLWxlbiAqIDAuNSwgdyAqIDAuMjYsIGxlbiwgdyAqIDAuMjQpO1xuXG4gICAgICAvLyBGcmFjdHVyZSBjcmFja3MgYWxvbmcgcmlmdCBmbG9vclxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsLmlzUmFkYXIgPyBwYWwuaGlnaCA6IHBhbC5taWQ7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgZm9yIChsZXQgaSA9IC0yOyBpIDw9IDI7IGkrKykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oLWxlbiAqIDAuNDUsIGkgKiA2KTtcbiAgICAgICAgY3R4LmxpbmVUbyhsZW4gKiAwLjQ1LCBpICogNiArIChpICUgMiA9PT0gMCA/IDQgOiAtNCkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnZmF1bHRfc2NhcnAnOiB7XG4gICAgICAvLyBTd2VlcGluZyBjdXJ2ZWQgbG9iYXRlIHRocnVzdCBjbGlmZlxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzaXplICogMC4xNCwgc2l6ZSAqIDAuMTIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oc2l6ZSAqIDAuNjIsIHNpemUgKiAwLjQyLCBzaXplICogMC4yOCwgc2l6ZSAqIDAuODYpO1xuICAgICAgLy8gU2hhZG93IGFwcm9uXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuc2hhZG93O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEyLCBzaXplICogMC4xMSk7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFN1bmxpdCBjcmVzdCByaWRnZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzaXplICogMC4xMSwgc2l6ZSAqIDAuMTIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oc2l6ZSAqIDAuNTgsIHNpemUgKiAwLjQyLCBzaXplICogMC4yNCwgc2l6ZSAqIDAuODYpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsLmlzUmFkYXIgPyBwYWwuYWNjZW50IDogcGFsLmhpZ2g7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoNCwgc2l6ZSAqIDAuMDM2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gU2Vjb25kYXJ5IHBhcmFsbGVsIGNvbXByZXNzaW9uIHdyaW5rbGVzXG4gICAgICBmb3IgKGxldCBrID0gMTsgayA8PSAyOyBrKyspIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHNpemUgKiAoMC4xMSArIGsgKiAwLjE0KSwgc2l6ZSAqIDAuMTYpO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhcbiAgICAgICAgICBzaXplICogKDAuNTggKyBrICogMC4xMSksXG4gICAgICAgICAgc2l6ZSAqIDAuNDIsXG4gICAgICAgICAgc2l6ZSAqICgwLjI0ICsgayAqIDAuMTQpLFxuICAgICAgICAgIHNpemUgKiAwLjgyXG4gICAgICAgICk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyID8gcGFsLmhpZ2ggOiBwYWwubWlkO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnZ3JhYmVuX3Ryb3VnaCc6IHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgICBjdHgucm90YXRlKDAuMzUpO1xuICAgICAgY29uc3QgbGVuID0gc2l6ZSAqIDAuOTtcbiAgICAgIGZvciAoY29uc3Qgb2Zmc2V0IG9mIFstc2l6ZSAqIDAuMTYsIHNpemUgKiAwLjE0XSkge1xuICAgICAgICBjb25zdCB3ID0gc2l6ZSAqIDAuMTM7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuc2hhZG93O1xuICAgICAgICBjdHguZmlsbFJlY3QoLWxlbiAqIDAuNSwgb2Zmc2V0IC0gdyAqIDAuNSwgbGVuLCB3KTtcbiAgICAgICAgLy8gQnJpZ2h0IHBhcmFsbGVsIGZhdWx0IGVkZ2VzXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuaXNSYWRhciA/IHBhbC5hY2NlbnQgOiBwYWwuaGlnaDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KC1sZW4gKiAwLjUsIG9mZnNldCAtIHcgKiAwLjUgLSAzLCBsZW4sIDMuNSk7XG4gICAgICAgIGN0eC5maWxsUmVjdCgtbGVuICogMC41LCBvZmZzZXQgKyB3ICogMC41LCBsZW4sIDMuNSk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncmlkZ2VfYmVsdCc6IHtcbiAgICAgIC8vIEludGVyc2VjdGluZyBvciB0aWdodGx5IHBhY2tlZCBwYXJhbGxlbCB0ZWN0b25pYyByaWRnZXNcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgICBjb25zdCBhbmdsZXMgPSB3b3JsZElkID09PSAnZXVyb3BhJyA/IFstMC41NSwgMC40OCwgMC4wOF0gOiBbLTAuMjgsIC0wLjIyXTtcbiAgICAgIGFuZ2xlcy5mb3JFYWNoKChhbmcsIGFJZHgpID0+IHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnJvdGF0ZShhbmcpO1xuICAgICAgICBjb25zdCBjb3VudCA9IHdvcmxkSWQgPT09ICdldXJvcGEnID8gMyA6IDY7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHkgPSAoaSAtIChjb3VudCAtIDEpIC8gMikgKiAoc2l6ZSAqICh3b3JsZElkID09PSAnZXVyb3BhJyA/IDAuMTYgOiAwLjEpKTtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbygtc2l6ZSAqIDAuNSwgeSk7XG4gICAgICAgICAgY3R4LmJlemllckN1cnZlVG8oXG4gICAgICAgICAgICAtc2l6ZSAqIDAuMTYsXG4gICAgICAgICAgICB5ICsgKGkgJSAyID09PSAwID8gOCA6IC04KSxcbiAgICAgICAgICAgIHNpemUgKiAwLjE4LFxuICAgICAgICAgICAgeSAtIChpICUgMiA9PT0gMCA/IDggOiAtOCksXG4gICAgICAgICAgICBzaXplICogMC41LFxuICAgICAgICAgICAgeVxuICAgICAgICAgICk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsLnNoYWRvdztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgICAgIHdvcmxkSWQgPT09ICdldXJvcGEnICYmICFwYWwuaXNSYWRhclxuICAgICAgICAgICAgICA/IHBhbC5hY2NlbnRcbiAgICAgICAgICAgICAgOiBhSWR4ICUgMiA9PT0gMFxuICAgICAgICAgICAgICAgID8gcGFsLmhpZ2hcbiAgICAgICAgICAgICAgICA6IHBhbC5hY2NlbnQ7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH0pO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JyYWlkZWRfcml2ZXInOiB7XG4gICAgICAvLyBNdWx0aS10aHJlYWQgd2VhdmluZyByaXZlciBjaGFubmVscyB3aXRoIHRlYXJkcm9wIGlzbGFuZHNcbiAgICAgIGNvbnN0IHRocmVhZHMgPSA1O1xuICAgICAgZm9yIChsZXQgdCA9IDA7IHQgPCB0aHJlYWRzOyB0KyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSB0ICogMS4xNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHNpemUgKiAwLjA2LCBjeSArICh0IC0gMikgKiA4KTtcbiAgICAgICAgZm9yIChsZXQgcyA9IDE7IHMgPD0gNjsgcysrKSB7XG4gICAgICAgICAgY29uc3QgeCA9IHNpemUgKiAoMC4wNiArIChzIC8gNikgKiAwLjg4KTtcbiAgICAgICAgICBjb25zdCB5ID1cbiAgICAgICAgICAgIGN5ICtcbiAgICAgICAgICAgIE1hdGguc2luKHMgKiAxLjIgKyBwaGFzZSkgKiBzaXplICogMC4xNCArXG4gICAgICAgICAgICAodCAtIDIpICogNTtcbiAgICAgICAgICBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyXG4gICAgICAgICAgPyAnIzA3MTQyNidcbiAgICAgICAgICA6IHdvcmxkSWQgPT09ICdlYXJ0aCdcbiAgICAgICAgICAgID8gJyMzOGJkZjgnXG4gICAgICAgICAgICA6IHBhbC5zaGFkb3c7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCg0LCBzaXplICogMC4wMzIpO1xuICAgICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBIaWdobGlnaHRlZCBiYW5rIGVkZ2VcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsLmlzUmFkYXIgPyBwYWwuaGlnaCA6IHBhbC5oaWdoO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICAvLyBUZWFyZHJvcCBzZWRpbWVudCBpc2xhbmRzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBjb25zdCBpeCA9IHNpemUgKiAoMC4yNCArIGkgKiAwLjE3KTtcbiAgICAgICAgY29uc3QgaXkgPSBjeSArIChpICUgMiA9PT0gMCA/IC0xMCA6IDEyKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZShpeCwgaXksIHNpemUgKiAwLjA2NSwgc2l6ZSAqIDAuMDI4LCAwLjEyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuaGlnaDtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3dpbmRfZHVuZXMnOiB7XG4gICAgICAvLyBSZXBlYXRpbmcgY3Jlc2NlbnQgYmFyY2hhbiBkdW5lc1xuICAgICAgY29uc3Qgcm93cyA9IDQ7XG4gICAgICBjb25zdCBjb2xzID0gMztcbiAgICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IHJvd3M7IHJvdysrKSB7XG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IGNvbHM7IGNvbCsrKSB7XG4gICAgICAgICAgY29uc3QgZHggPSBzaXplICogKDAuMiArIGNvbCAqIDAuMjkgKyAocm93ICUgMikgKiAwLjExKTtcbiAgICAgICAgICBjb25zdCBkeSA9IHNpemUgKiAoMC4xOCArIHJvdyAqIDAuMjEpO1xuICAgICAgICAgIGNvbnN0IGRyID0gc2l6ZSAqIDAuMDk1O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKGR4LCBkeSwgZHIsIC1NYXRoLlBJICogMC40NSwgTWF0aC5QSSAqIDAuNDUpO1xuICAgICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGR4ICsgZHIgKiAwLjIyLCBkeSwgZHgsIGR5IC0gZHIpO1xuICAgICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gcGFsLmlzUmFkYXIgPyBwYWwuYWNjZW50IDogcGFsLmhpZ2g7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICAvLyBTbGlwIGZhY2Ugc2hhZG93XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoZHggKyAzLCBkeSwgZHIgKiAwLjgyLCAtTWF0aC5QSSAqIDAuMzUsIE1hdGguUEkgKiAwLjM1KTtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuc2hhZG93O1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAneWFyZGFuZ3MnOiB7XG4gICAgICAvLyBTdHJlYW1saW5lZCB3aW5kLWNhcnZlZCByb2NrIGZpbnMgYWxpZ25lZCBkaWFnb25hbGx5XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgY3R4LnJvdGF0ZSgtMC4zMik7XG4gICAgICBmb3IgKGxldCBpID0gLTM7IGkgPD0gMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHkgPSBpICogc2l6ZSAqIDAuMTtcbiAgICAgICAgY29uc3QgeE9mZiA9IChpICUgMikgKiBzaXplICogMC4wODtcbiAgICAgICAgY29uc3QgbGVuID0gc2l6ZSAqICgwLjI4ICsgKChpICsgNCkgJSAzKSAqIDAuMDgpO1xuICAgICAgICAvLyBTaGFkb3dcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZSh4T2ZmICsgNCwgeSArIDQsIGxlbiAqIDAuNSwgc2l6ZSAqIDAuMDI4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBwYWwuc2hhZG93O1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICAvLyBGaW4gcmlkZ2VcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZSh4T2ZmLCB5LCBsZW4gKiAwLjUsIHNpemUgKiAwLjAyNSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gcGFsLmlzUmFkYXIgPyBwYWwuYWNjZW50IDogcGFsLmhpZ2g7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbWV0aGFuZV9kZWx0YSc6IHtcbiAgICAgIC8vIFJhZGFyLWRhcmsgbGlxdWlkIG1ldGhhbmUgbGFrZSBvbiBsb3dlciByaWdodFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzaXplICogMC41Miwgc2l6ZSAqIDAuOTIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oc2l6ZSAqIDAuNTUsIHNpemUgKiAwLjUyLCBzaXplICogMC45Miwgc2l6ZSAqIDAuNDQpO1xuICAgICAgY3R4LmxpbmVUbyhzaXplICogMC45Miwgc2l6ZSAqIDAuOTIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhbC5pc1JhZGFyID8gJyMwNDBhMTcnIDogJyMxZTNhNWYnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyID8gcGFsLmhpZ2ggOiBwYWwuYWNjZW50O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFdpbmRpbmcgbWV0aGFuZSByaXZlciBicmFuY2hpbmcgaW50byBkZWx0YSBmaW5nZXJzXG4gICAgICBjb25zdCBicmFuY2hlcyA9IFtcbiAgICAgICAgWzAuNjIsIDAuNjJdLFxuICAgICAgICBbMC43MiwgMC41Nl0sXG4gICAgICAgIFswLjU4LCAwLjc1XSxcbiAgICAgIF07XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHNpemUgKiAwLjEsIHNpemUgKiAwLjE0KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKHNpemUgKiAwLjI1LCBzaXplICogMC40Miwgc2l6ZSAqIDAuNDIsIHNpemUgKiAwLjI4LCBzaXplICogMC41Niwgc2l6ZSAqIDAuNTQpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsLmlzUmFkYXIgPyAnIzA2MTIyNCcgOiAnIzM4YmRmOCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoNiwgc2l6ZSAqIDAuMDU1KTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyID8gcGFsLmFjY2VudCA6IHBhbC5oaWdoO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgYnJhbmNoZXMuZm9yRWFjaCgoW2J4LCBieV0pID0+IHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHNpemUgKiAwLjU0LCBzaXplICogMC41Mik7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHNpemUgKiAwLjYsIHNpemUgKiAwLjYyLCBzaXplICogYngsIHNpemUgKiBieSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhbC5pc1JhZGFyID8gJyMwNjEyMjQnIDogJyMzOGJkZjgnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSk7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3Q2xvdWRDb3ZlcihcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHNpemU6IG51bWJlcixcbiAgd29ybGRJZDogc3RyaW5nLFxuICB0aW1lOiBudW1iZXJcbik6IHZvaWQge1xuICBjb25zdCB3b3JsZCA9IFdPUkxEX0JZX0lEW3dvcmxkSWQgYXMga2V5b2YgdHlwZW9mIFdPUkxEX0JZX0lEXTtcbiAgY29uc3QgYmFzZUNvbCA9IHdvcmxkPy5wYWxldHRlLmNsb3VkID8/ICcjZTVkNGExJztcbiAgY29uc3Qgc3dpcmxDb2wgPSB3b3JsZD8ucGFsZXR0ZS5jbG91ZFN3aXJsID8/ICcjYzJhNDVmJztcblxuICBjdHguc2F2ZSgpO1xuICBjdHguZmlsbFN0eWxlID0gYmFzZUNvbDtcbiAgY3R4LmZpbGxSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuXG4gIC8vIFNvZnQgc3dpcmxpbmcgcGxhbmV0YXJ5IGNsb3VkIGJhbmRzXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNzsgaSsrKSB7XG4gICAgY29uc3QgeSA9IChpIC8gNikgKiBzaXplO1xuICAgIGNvbnN0IHNoaWZ0ID0gTWF0aC5zaW4odGltZSAqIDAuOSArIGkgKiAxLjEpICogMTA7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLTEwLCB5KTtcbiAgICBjdHguYmV6aWVyQ3VydmVUbyhcbiAgICAgIHNpemUgKiAwLjMsXG4gICAgICB5ICsgMTggKyBzaGlmdCxcbiAgICAgIHNpemUgKiAwLjcsXG4gICAgICB5IC0gMTggLSBzaGlmdCxcbiAgICAgIHNpemUgKyAxMCxcbiAgICAgIHkgKyA2XG4gICAgKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzd2lybENvbDtcbiAgICBjdHgubGluZVdpZHRoID0gc2l6ZSAqIDAuMTQ7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC40NTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBDcmlzcCB0ZWxlbWV0cnkgd2FybmluZyBwaWxsXG4gIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gIGNvbnN0IHBpbGxIID0gTWF0aC5tYXgoMjQsIHNpemUgKiAwLjE2KTtcbiAgY29uc3QgcGlsbFkgPSBzaXplICogMC41IC0gcGlsbEggKiAwLjU7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMCwgMTgsIDMyLCAwLjg2KSc7XG4gIGN0eC5maWxsUmVjdChzaXplICogMC4wOCwgcGlsbFksIHNpemUgKiAwLjg0LCBwaWxsSCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjZmJiZjI0JztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgY3R4LnN0cm9rZVJlY3Qoc2l6ZSAqIDAuMDgsIHBpbGxZLCBzaXplICogMC44NCwgcGlsbEgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZiYmYyNCc7XG4gIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDEwLCBNYXRoLnJvdW5kKHNpemUgKiAwLjA3NSkpfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgY3R4LmZpbGxUZXh0KCdPUEFRVUUgQ0xPVURTJywgc2l6ZSAqIDAuNSwgcGlsbFkgKyBwaWxsSCAqIDAuMzQpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSAnI2UyZThmMCc7XG4gIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDksIE1hdGgucm91bmQoc2l6ZSAqIDAuMDYyKSl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gIGN0eC5maWxsVGV4dCgnU1dJVENIIFRPIFJBREFSIFtSXScsIHNpemUgKiAwLjUsIHBpbGxZICsgcGlsbEggKiAwLjc0KTtcblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3UmVsaWVmT3ZlcmxheShcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHRpbGU6IFRlcnJhaW5UaWxlLFxuICBzaXplOiBudW1iZXJcbik6IHZvaWQge1xuICBjdHguc2F2ZSgpO1xuICAvLyBIeXBzb21ldHJpYyBjb250b3VyIHJpbmdzIGFjcm9zcyB2aWV3cG9ydFxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICBmb3IgKGxldCBpID0gMTsgaSA8PSAzOyBpKyspIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzaXplICogMC41LCBzaXplICogMC40NCwgc2l6ZSAqICgwLjEyICogaSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbiAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAvLyBDcm9zcy1zZWN0aW9uIHNjYW4gbGluZSBhY3Jvc3MgY2VudGVyXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MCwgMjA0LCAyMSwgMC43NSknO1xuICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHNpemUgKiAwLjA4LCBzaXplICogMC40OCk7XG4gIGN0eC5saW5lVG8oc2l6ZSAqIDAuOTIsIHNpemUgKiAwLjQ4KTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEVsZXZhdGlvbiBwcm9maWxlIG1pbmktY2hhcnQgYWxvbmcgYm90dG9tIG9mIHRpbGVcbiAgY29uc3QgYm94SCA9IHNpemUgKiAwLjIyO1xuICBjb25zdCBib3hZID0gc2l6ZSAtIGJveEggLSA0O1xuICBjb25zdCBib3hYID0gNjtcbiAgY29uc3QgYm94VyA9IHNpemUgLSAxMjtcblxuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgMTQsIDI4LCAwLjg4KSc7XG4gIGN0eC5maWxsUmVjdChib3hYLCBib3hZLCBib3hXLCBib3hIKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjcpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGN0eC5zdHJva2VSZWN0KGJveFgsIGJveFksIGJveFcsIGJveEgpO1xuXG4gIC8vIEJhc2VsaW5lIHJlZmVyZW5jZSAocGxhaW4gbGV2ZWwgPSAwLjUpXG4gIGNvbnN0IG1pZFkgPSBib3hZICsgYm94SCAqIDAuNTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4zNSknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oYm94WCArIDIsIG1pZFkpO1xuICBjdHgubGluZVRvKGJveFggKyBib3hXIC0gMiwgbWlkWSk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBQcm9maWxlIGZpbGwgJiBsaW5lXG4gIGNvbnN0IHByb2YgPSB0aWxlLmVsZXZhdGlvblByb2ZpbGU7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgcHJvZi5mb3JFYWNoKCh2LCBpZHgpID0+IHtcbiAgICBjb25zdCBweCA9IGJveFggKyA0ICsgKGlkeCAvIChwcm9mLmxlbmd0aCAtIDEpKSAqIChib3hXIC0gOCk7XG4gICAgY29uc3QgcHkgPSBib3hZICsgYm94SCAtIDMgLSB2ICogKGJveEggLSA2KTtcbiAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gIH0pO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4YmRmOCc7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gRmlsbCB1bmRlciBjdXJ2ZVxuICBjdHgubGluZVRvKGJveFggKyBib3hXIC0gNCwgYm94WSArIGJveEggLSAyKTtcbiAgY3R4LmxpbmVUbyhib3hYICsgNCwgYm94WSArIGJveEggLSAyKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjb25zdCBmaWxsR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBib3hZLCAwLCBib3hZICsgYm94SCk7XG4gIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNDUpJyk7XG4gIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zKScpO1xuICBmaWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTQsIDE2NSwgMjMzLCAwLjA4KScpO1xuICBjdHguZmlsbFN0eWxlID0gZmlsbEdyYWQ7XG4gIGN0eC5maWxsKCk7XG5cbiAgY3R4LmZpbGxTdHlsZSA9ICcjYmFlNmZkJztcbiAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5tYXgoOCwgTWF0aC5yb3VuZChzaXplICogMC4wNTUpKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICBjdHguZmlsbFRleHQoJ0VMRVYgUFJPRklMRScsIGJveFggKyA0LCBib3hZICsgMik7XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRyYXdUZXJyYWluVGlsZUNhcmQoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB0aWxlOiBUZXJyYWluVGlsZSxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHNpemU6IG51bWJlcixcbiAgc2Vuc29yTW9kZTogU2Vuc29yTW9kZSxcbiAgcmVsaWVmQWN0aXZlOiBib29sZWFuLFxuICBpc1RhcmdldDogYm9vbGVhbixcbiAgdGltZTogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgcGFsID0gZ2V0UGFsZXR0ZSh0aWxlLCBzZW5zb3JNb2RlKTtcbiAgY29uc3QgcGFkID0gTWF0aC5tYXgoNSwgTWF0aC5yb3VuZChzaXplICogMC4wNDUpKTtcbiAgY29uc3QgaW5uZXIgPSBzaXplIC0gcGFkICogMjtcbiAgY29uc3QgcmFkaXVzID0gMTA7XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZSh4IC0gc2l6ZSAqIDAuNSwgeSAtIHNpemUgKiAwLjUpO1xuXG4gIC8vIERyb3Agc2hhZG93XG4gIGN0eC5zaGFkb3dDb2xvciA9IGlzVGFyZ2V0ID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjU1KScgOiAncmdiYSgwLCAwLCAwLCAwLjU1KSc7XG4gIGN0eC5zaGFkb3dCbHVyID0gaXNUYXJnZXQgPyAxOCA6IDEwO1xuICBjdHguc2hhZG93T2Zmc2V0WSA9IDQ7XG5cbiAgLy8gT3V0ZXIgY2FyZCBjaGFzc2lzXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LnJvdW5kUmVjdCgwLCAwLCBzaXplLCBzaXplLCByYWRpdXMpO1xuICBjdHguZmlsbFN0eWxlID0gJyMwZjE3MmEnO1xuICBjdHguZmlsbCgpO1xuICBjdHguc2hhZG93Q29sb3IgPSAndHJhbnNwYXJlbnQnO1xuXG4gIC8vIEFjdGl2ZSB0YXJnZXQgcHVsc2luZyByaW0gb3Igc29ydC1mZWVkYmFjayByaW1cbiAgbGV0IGJvcmRlckNvbCA9IGlzVGFyZ2V0ID8gJyMzOGJkZjgnIDogJyMzMzQxNTUnO1xuICBsZXQgYm9yZGVyVyA9IGlzVGFyZ2V0ID8gMyA6IDEuNTtcbiAgaWYgKHRpbGUuc29ydGluZ1N0YXRlID09PSAnc29ydGVkX2NvcnJlY3QnKSB7XG4gICAgYm9yZGVyQ29sID0gJyMyMmM1NWUnO1xuICAgIGJvcmRlclcgPSAzLjU7XG4gIH0gZWxzZSBpZiAodGlsZS5zb3J0aW5nU3RhdGUgPT09ICdzb3J0ZWRfd3JvbmcnIHx8IHRpbGUuc29ydGluZ1N0YXRlID09PSAnbWlzc2VkJykge1xuICAgIGJvcmRlckNvbCA9ICcjZWY0NDQ0JztcbiAgICBib3JkZXJXID0gMy41O1xuICB9XG4gIGN0eC5zdHJva2VTdHlsZSA9IGJvcmRlckNvbDtcbiAgY3R4LmxpbmVXaWR0aCA9IGJvcmRlclc7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBJbm5lciBjbGlwcGVkIG9yYml0YWwgdmlld3BvcnRcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgucm91bmRSZWN0KHBhZCwgcGFkLCBpbm5lciwgaW5uZXIsIHJhZGl1cyAtIDMpO1xuICBjdHguY2xpcCgpO1xuICBjdHgudHJhbnNsYXRlKHBhZCwgcGFkKTtcblxuICBpZiAodGlsZS5jbG91ZE9ic2N1cmVkICYmIHNlbnNvck1vZGUgPT09ICdvcHRpY2FsJykge1xuICAgIGRyYXdDbG91ZENvdmVyKGN0eCwgaW5uZXIsIHRpbGUud29ybGRJZCwgdGltZSk7XG4gIH0gZWxzZSB7XG4gICAgLy8gQmFzZSBwbGFuZXRhcnkgcmVnb2xpdGggZmlsbFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCBpbm5lciwgaW5uZXIpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgcGFsLm1pZCk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCBwYWwuYmFzZSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgaW5uZXIsIGlubmVyKTtcblxuICAgIC8vIFN1YnRsZSBnZW9tZXRyaWMgcmVsaWVmIGNvbnRvdXIgYmFja2dyb3VuZCBsaW5lc1xuICAgIGNvbnN0IHJhbmQgPSBzZWVkZWRSYW5kKHRpbGUuc2VlZCArIDc3KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWwuaXNSYWRhclxuICAgICAgPyAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTQpJ1xuICAgICAgOiAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHJ5ID0gcmFuZCgpICogaW5uZXI7XG4gICAgICBjdHgubW92ZVRvKDAsIHJ5KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKFxuICAgICAgICBpbm5lciAqIDAuMzUsXG4gICAgICAgIHJ5ICsgKHJhbmQoKSAtIDAuNSkgKiAyOCxcbiAgICAgICAgaW5uZXIgKiAwLjY1LFxuICAgICAgICByeSArIChyYW5kKCkgLSAwLjUpICogMjgsXG4gICAgICAgIGlubmVyLFxuICAgICAgICByeSArIChyYW5kKCkgLSAwLjUpICogMTZcbiAgICAgICk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gT3B0aW9uYWwgZmFpbnQgc2Vjb25kYXJ5IGJhY2tncm91bmQgZmVhdHVyZSAob3ZlcmxhcHBpbmcgcGxhbmV0YXJ5IGhpc3RvcnkhKVxuICAgIGlmICh0aWxlLnNlY29uZGFyeVNjdWxwdG9yKSB7XG4gICAgICBjb25zdCBzZWNLaW5kOiBGZWF0dXJlS2luZCA9XG4gICAgICAgIHRpbGUuc2Vjb25kYXJ5U2N1bHB0b3IgPT09ICdpbXBhY3RzJ1xuICAgICAgICAgID8gJ2NyYXRlcl9yYXlzJ1xuICAgICAgICAgIDogdGlsZS5zZWNvbmRhcnlTY3VscHRvciA9PT0gJ3RlY3RvbmljcydcbiAgICAgICAgICAgID8gJ2dyYWJlbl90cm91Z2gnXG4gICAgICAgICAgICA6IHRpbGUuc2Vjb25kYXJ5U2N1bHB0b3IgPT09ICd2b2xjYW5pc20nXG4gICAgICAgICAgICAgID8gJ2xhdmFfY2hhbm5lbHMnXG4gICAgICAgICAgICAgIDogJ3dpbmRfZHVuZXMnO1xuICAgICAgZHJhd0ZlYXR1cmUoY3R4LCBzZWNLaW5kLCBpbm5lciwgcGFsLCB0aWxlLnNlZWQgKyAzMTMsIHRpbGUud29ybGRJZCwgMC4yOCk7XG4gICAgfVxuXG4gICAgLy8gRG9taW5hbnQgZ2VvbG9naWNhbCBsYW5kZm9ybVxuICAgIGRyYXdGZWF0dXJlKGN0eCwgdGlsZS5mZWF0dXJlS2luZCwgaW5uZXIsIHBhbCwgdGlsZS5zZWVkLCB0aWxlLndvcmxkSWQsIDEpO1xuXG4gICAgLy8gUmFkYXIgc2NhbmxpbmUgc3dlZXBcbiAgICBpZiAocGFsLmlzUmFkYXIpIHtcbiAgICAgIGNvbnN0IHNjYW5ZID0gKCh0aW1lICogNDIgKyB0aWxlLnNlZWQpICUgaW5uZXIpO1xuICAgICAgY29uc3Qgc2NhbkdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgc2NhblkgLSAxMiwgMCwgc2NhblkgKyA0KTtcbiAgICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjMyKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNjYW5HcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIHNjYW5ZIC0gMTIsIGlubmVyLCAxNik7XG4gICAgfVxuXG4gICAgLy8gUmVsaWVmIC8gU2xvcGUgU2Nhbm5lciBvdmVybGF5XG4gICAgaWYgKHJlbGllZkFjdGl2ZSkge1xuICAgICAgZHJhd1JlbGllZk92ZXJsYXkoY3R4LCB0aWxlLCBpbm5lcik7XG4gICAgfVxuICB9XG5cbiAgLy8gU3VidGxlIGNvcm5lciB0ZWxlbWV0cnkgcmV0aWNsZSAmIHNjYWxlIGJhclxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjYsIDIzMiwgMjQwLCAwLjQ1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gIGNvbnN0IHRpY2sgPSA4O1xuICAvLyBUb3AtbGVmdCBicmFja2V0XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyg1LCA1ICsgdGljayk7XG4gIGN0eC5saW5lVG8oNSwgNSk7XG4gIGN0eC5saW5lVG8oNSArIHRpY2ssIDUpO1xuICAvLyBUb3AtcmlnaHQgYnJhY2tldFxuICBjdHgubW92ZVRvKGlubmVyIC0gNSAtIHRpY2ssIDUpO1xuICBjdHgubGluZVRvKGlubmVyIC0gNSwgNSk7XG4gIGN0eC5saW5lVG8oaW5uZXIgLSA1LCA1ICsgdGljayk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBUb3AgdGVsZW1ldHJ5IGJhZGdlOiBPcHRpY2FsIHZzIFJhZGFyXG4gIGNvbnN0IHRhZ1RleHQgPVxuICAgIHRpbGUuY2xvdWRPYnNjdXJlZCAmJiBzZW5zb3JNb2RlID09PSAnb3B0aWNhbCdcbiAgICAgID8gJ09QVElDQUwnXG4gICAgICA6IHNlbnNvck1vZGUgPT09ICdyYWRhcidcbiAgICAgICAgPyAnU0FSIFJBREFSJ1xuICAgICAgICA6ICdPUFRJQ0FMJztcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuNzIpJztcbiAgY3R4LmZpbGxSZWN0KDYsIDYsIDU2LCAxNSk7XG4gIGN0eC5maWxsU3R5bGUgPSBzZW5zb3JNb2RlID09PSAncmFkYXInID8gJyMzOGJkZjgnIDogJyNlMmU4ZjAnO1xuICBjdHguZm9udCA9ICc3MDAgOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gIGN0eC5maWxsVGV4dCh0YWdUZXh0LCAxMCwgMTQpO1xuXG4gIC8vIE92ZXJsYXBwaW5nIGZlYXR1cmUgaW5kaWNhdG9yIGJhZGdlICh3aGVuIHByZXNlbnQgJiB2aXNpYmxlKVxuICBpZiAodGlsZS5zZWNvbmRhcnlTY3VscHRvciAmJiAhKHRpbGUuY2xvdWRPYnNjdXJlZCAmJiBzZW5zb3JNb2RlID09PSAnb3B0aWNhbCcpKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuNzgpJztcbiAgICBjdHguZmlsbFJlY3QoaW5uZXIgLSA1NCwgNiwgNDgsIDE1KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dCgnTVVMVEknLCBpbm5lciAtIDEwLCAxNCk7XG4gIH1cblxuICAvLyBBY3RpdmUgdGFyZ2V0IGNvcm5lciBiYWRnZVxuICBpZiAoaXNUYXJnZXQgJiYgdGlsZS5zb3J0aW5nU3RhdGUgPT09ICdiZWx0Jykge1xuICAgIGNvbnN0IHB1bHNlID0gMC42NSArIE1hdGguc2luKHRpbWUgKiA2KSAqIDAuMzU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNTYsIDE4OSwgMjQ4LCAke3B1bHNlfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2VSZWN0KDEsIDEsIGlubmVyIC0gMiwgaW5uZXIgLSAyKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCBpbm5lciBjbGlwXG5cbiAgLy8gU29ydGVkIGNvbG9yIGZsYXNoIG92ZXJsYXlcbiAgaWYgKHRpbGUuc29ydGluZ1N0YXRlID09PSAnc29ydGVkX2NvcnJlY3QnIHx8IHRpbGUuc29ydGluZ1N0YXRlID09PSAnc29ydGVkX3dyb25nJykge1xuICAgIGNvbnN0IHNjID0gU0NVTFBUT1JTW3RpbGUuZG9taW5hbnRTY3VscHRvcl07XG4gICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICB0aWxlLnNvcnRpbmdTdGF0ZSA9PT0gJ3NvcnRlZF9jb3JyZWN0J1xuICAgICAgICA/ICdyZ2JhKDM0LCAxOTcsIDk0LCAwLjI1KSdcbiAgICAgICAgOiAncmdiYSgyMzksIDY4LCA2OCwgMC4yOCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KDAsIDAsIHNpemUsIHNpemUsIHJhZGl1cyk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5tYXgoMTEsIE1hdGgucm91bmQoc2l6ZSAqIDAuMTEpKX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIHRpbGUuc29ydGluZ1N0YXRlID09PSAnc29ydGVkX2NvcnJlY3QnID8gYFx1MjcxMyAke3NjLmxhYmVsLnRvVXBwZXJDYXNlKCl9YCA6ICdcdTI3MTcgTUlTU0VEJyxcbiAgICAgIHNpemUgKiAwLjUsXG4gICAgICBzaXplICogMC41XG4gICAgKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvL3NmeCc7XG5pbXBvcnQge1xuICBDT05DRVBUX1BPUFVQUyxcbiAgU0NVTFBUT1JTLFxuICBTQ1VMUFRPUl9PUkRFUixcbiAgV09STERTLFxuICBXT1JMRF9CWV9JRCxcbn0gZnJvbSAnLi4vZGF0YS9nZW9sb2d5RGF0YSc7XG5pbXBvcnQgeyBkcmF3VGVycmFpblRpbGVDYXJkIH0gZnJvbSAnLi4vcmVuZGVyL3RpbGVSZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRQb3B1cCxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNhdmVkUHJvZ3Jlc3MsXG4gIFNjdWxwdG9yLFxuICBTZW5zb3JNb2RlLFxuICBTaGlmdEV2aWRlbmNlLFxuICBUZXJyYWluVGlsZSxcbiAgV29ybGRJZCxcbiAgV29ybGRTcGVjLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdCYW5uZXIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdGV4dDogc3RyaW5nO1xuICBzdWJ0ZXh0Pzogc3RyaW5nO1xuICBjb2xvcjogc3RyaW5nO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlZFByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIGRpc2NvdmVyZWRXb3JsZHM6IFtdLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIGZlZWRiYWNrVG9hc3Q6IChwYXlsb2FkOiB7XG4gICAga2luZDogJ2NvcnJlY3QnIHwgJ3dyb25nJyB8ICdpbmZvJztcbiAgICB0aXRsZTogc3RyaW5nO1xuICAgIGRldGFpbDogc3RyaW5nO1xuICB9KSA9PiB2b2lkO1xuICBkZWR1Y3Rpb25SZWFkeTogKHBheWxvYWQ6IHtcbiAgICB3b3JsZDogV29ybGRTcGVjO1xuICAgIGNhbmRpZGF0ZXM6IFdvcmxkU3BlY1tdO1xuICAgIGV2aWRlbmNlOiBTaGlmdEV2aWRlbmNlO1xuICB9KSA9PiB2b2lkO1xuICBkZWR1Y3Rpb25SZXN1bHQ6IChwYXlsb2FkOiB7XG4gICAgY29ycmVjdDogYm9vbGVhbjtcbiAgICBjaG9zZW46IFdvcmxkU3BlYztcbiAgICBhY3R1YWw6IFdvcmxkU3BlYztcbiAgICBib251czogbnVtYmVyO1xuICB9KSA9PiB2b2lkO1xuICBnbG9zc2FyeVRvZ2dsZTogKG9wZW46IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBPcmJpdGFsVGVycmFpbkdhbWUgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4ge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHB1YmxpYyByZWFkb25seSBhdWRpbzogR2FtZUF1ZGlvO1xuXG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgY29udmV5b3JPZmZzZXQgPSAwO1xuICBwcml2YXRlIHRpY2tBY2N1bXVsYXRvciA9IDA7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3MgaW4gQ1NTIHB4XG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGJlbHRZID0gMzQwO1xuICBwcml2YXRlIGJlbHRIID0gMjIwO1xuICBwcml2YXRlIGJlbHRMZWZ0ID0gNjA7XG4gIHByaXZhdGUgYmVsdFJpZ2h0ID0gMTIyMDtcbiAgcHJpdmF0ZSB0aWxlU2l6ZSA9IDE2MDtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4TGl2ZXMgPSA0O1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgc2hpZnRJbmRleCA9IDA7XG4gIHByaXZhdGUgdGlsZXNTb3J0ZWRJblNoaWZ0ID0gMDtcbiAgcHJpdmF0ZSB0aWxlc1JlcXVpcmVkSW5TaGlmdCA9IDU7XG4gIHByaXZhdGUgY29ycmVjdENvdW50ID0gMDtcbiAgcHJpdmF0ZSB0b3RhbEF0dGVtcHRzID0gMDtcblxuICBwcml2YXRlIHNlbnNvck1vZGU6IFNlbnNvck1vZGUgPSAnb3B0aWNhbCc7XG4gIHByaXZhdGUgcmFkYXJVbmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJlbGllZlVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmVsaWVmQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnbG9zc2FyeU9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBhY3RpdmVQb3B1cDogQ29uY2VwdFBvcHVwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2hvd25Qb3B1cHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwcml2YXRlIGRpc2NvdmVyZWRXb3JsZHMgPSBuZXcgU2V0PFdvcmxkSWQ+KCk7XG4gIHByaXZhdGUgdHV0b3JpYWxDb21wbGV0ZWQgPSBmYWxzZTtcblxuICAvLyBBY3RpdmUgdGlsZXMgJiBzaGlmdCBxdWV1ZVxuICBwcml2YXRlIG5leHRUaWxlSWQgPSAxO1xuICBwcml2YXRlIHRpbGVzOiBUZXJyYWluVGlsZVtdID0gW107XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgdGlsZVF1ZXVlSW5kZXggPSAwO1xuICBwcml2YXRlIHNoaWZ0RXZpZGVuY2U6IFNoaWZ0RXZpZGVuY2UgPSB0aGlzLmNyZWF0ZUVtcHR5RXZpZGVuY2UoJ21vb24nKTtcbiAgcHJpdmF0ZSBkZWR1Y3Rpb25DYW5kaWRhdGVzOiBXb3JsZFNwZWNbXSA9IFtdO1xuXG4gIC8vIFZpc3VhbCBqdWljZVxuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGJhbm5lcnM6IEZsb2F0aW5nQmFubmVyW10gPSBbXTtcbiAgcHJpdmF0ZSBzY3JlZW5GbGFzaCA9IHsgY29sb3I6ICcjMjJjNTVlJywgYWxwaGE6IDAgfTtcblxuICAvLyBQb2ludGVyIGRyYWcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnZ2luZ1RpbGVJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG5cbiAgLy8gR2FtZXBhZCBlZGdlIGRldGVjdGlvblxuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gQXV0by1zYXZlIGNsZWFudXBcbiAgcHJpdmF0ZSB1bnN1YkF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyOiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuYmluZENhbnZhc1BvaW50ZXIoKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMubG9hZEJhY2tkcm9wKCk7XG4gICAgdGhpcy5zcGF3blRpdGxlU2hvd2Nhc2VUaWxlcygpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRQcm9ncmVzcz4oJ29yYml0YWxfdGVycmFpbl9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICBpZiAoc2F2ZWQgJiYgdHlwZW9mIHNhdmVkID09PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuaGlnaFNjb3JlKSA/IHNhdmVkLmhpZ2hTY29yZSA6IDA7XG4gICAgICB0aGlzLmJlc3RTdHJlYWsgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFN0cmVhaykgPyBzYXZlZC5iZXN0U3RyZWFrIDogMDtcbiAgICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZWQgPSBCb29sZWFuKHNhdmVkLnR1dG9yaWFsQ29tcGxldGVkKTtcbiAgICAgIGlmIChBcnJheS5pc0FycmF5KHNhdmVkLmRpc2NvdmVyZWRXb3JsZHMpKSB7XG4gICAgICAgIHNhdmVkLmRpc2NvdmVyZWRXb3JsZHMuZm9yRWFjaCgodykgPT4ge1xuICAgICAgICAgIGlmIChXT1JMRF9CWV9JRFt3XSkgdGhpcy5kaXNjb3ZlcmVkV29ybGRzLmFkZCh3KTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIG9yYml0YWxfdGVycmFpbl9zYXZlOiB0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHRzKSA9PiB0aGlzLmxvb3AodHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlU25hcHNob3QoKTogU2F2ZWRQcm9ncmVzcyB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RTdHJlYWs6IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspLFxuICAgICAgZGlzY292ZXJlZFdvcmxkczogQXJyYXkuZnJvbSh0aGlzLmRpc2NvdmVyZWRXb3JsZHMpLFxuICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IHRoaXMudHV0b3JpYWxDb21wbGV0ZWQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFByb2dyZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgIHNhdmVTdGF0ZSgnb3JiaXRhbF90ZXJyYWluX3NhdmUnLCB0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCkpLmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEJhY2tkcm9wKCk6IHZvaWQge1xuICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgIGltZy5zcmMgPSAnYXNzZXRzL2JnX29yYml0YWxfbGFiLnBuZyc7XG4gICAgaW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdJbWFnZSA9IGltZztcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMudmlld1cgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy52aWV3SCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB0aGlzLnZpZXdIID4gdGhpcy52aWV3VztcbiAgICBjb25zdCBpc1Nob3J0ID0gdGhpcy52aWV3SCA8IDUwMDtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNTaG9ydCA/IDU4IDogaXNQb3J0cmFpdCA/IDkyIDogNzY7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzU2hvcnQgPyAxMTggOiBpc1BvcnRyYWl0ID8gMTk4IDogMTYyO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDEyMCwgdGhpcy52aWV3SCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcblxuICAgIHRoaXMuYmVsdFkgPSB0b3BTYWZlICsgYXZhaWxIICogMC41O1xuICAgIHRoaXMudGlsZVNpemUgPSBNYXRoLnJvdW5kKFxuICAgICAgTWF0aC5tYXgoMTA4LCBNYXRoLm1pbigxODQsIGF2YWlsSCAqIDAuNzgsIHRoaXMudmlld1cgKiAoaXNQb3J0cmFpdCA/IDAuNDIgOiAwLjIyKSkpXG4gICAgKTtcbiAgICB0aGlzLmJlbHRIID0gTWF0aC5yb3VuZCh0aGlzLnRpbGVTaXplICogMS4xOCk7XG4gICAgdGhpcy5iZWx0TGVmdCA9IE1hdGgubWF4KDE4LCBNYXRoLnJvdW5kKHRoaXMudmlld1cgKiAwLjA0KSk7XG4gICAgdGhpcy5iZWx0UmlnaHQgPSB0aGlzLnZpZXdXIC0gdGhpcy5iZWx0TGVmdDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENhbnZhc1BvaW50ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCB8fCB0aGlzLmFjdGl2ZVBvcHVwIHx8IHRoaXMuZ2xvc3NhcnlPcGVuKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHB4ID0gZS5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgY29uc3QgcHkgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcblxuICAgICAgLy8gSGl0IHRlc3QgZnJvbnRtb3N0IGJlbHQgdGlsZXNcbiAgICAgIGNvbnN0IGJlbHRUaWxlcyA9IHRoaXMuZ2V0QWN0aXZlQmVsdFRpbGVzKCk7XG4gICAgICBmb3IgKGNvbnN0IHRpbGUgb2YgYmVsdFRpbGVzKSB7XG4gICAgICAgIGNvbnN0IGhhbGYgPSB0aWxlLnNjcmVlblNpemUgKiAwLjUyO1xuICAgICAgICBpZiAoXG4gICAgICAgICAgcHggPj0gdGlsZS5zY3JlZW5YIC0gaGFsZiAmJlxuICAgICAgICAgIHB4IDw9IHRpbGUuc2NyZWVuWCArIGhhbGYgJiZcbiAgICAgICAgICBweSA+PSB0aWxlLnNjcmVlblkgLSBoYWxmICYmXG4gICAgICAgICAgcHkgPD0gdGlsZS5zY3JlZW5ZICsgaGFsZlxuICAgICAgICApIHtcbiAgICAgICAgICB0aWxlLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICAgIHRpbGUuZHJhZ1ggPSBweDtcbiAgICAgICAgICB0aWxlLmRyYWdZID0gcHk7XG4gICAgICAgICAgdGhpcy5kcmFnZ2luZ1RpbGVJZCA9IHRpbGUuaWQ7XG4gICAgICAgICAgdGhpcy5kcmFnU3RhcnRYID0gcHg7XG4gICAgICAgICAgdGhpcy5kcmFnU3RhcnRZID0gcHk7XG4gICAgICAgICAgdGhpcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nVGlsZUlkID09PSBudWxsKSByZXR1cm47XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy50aWxlcy5maW5kKCh0KSA9PiB0LmlkID09PSB0aGlzLmRyYWdnaW5nVGlsZUlkKTtcbiAgICAgIGlmICghdGlsZSkgcmV0dXJuO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGlsZS5kcmFnWCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIHRpbGUuZHJhZ1kgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ1RpbGVJZCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgICAgY29uc3QgdGlsZSA9IHRoaXMudGlsZXMuZmluZCgodCkgPT4gdC5pZCA9PT0gdGhpcy5kcmFnZ2luZ1RpbGVJZCk7XG4gICAgICB0aGlzLmRyYWdnaW5nVGlsZUlkID0gbnVsbDtcbiAgICAgIGlmICghdGlsZSkgcmV0dXJuO1xuICAgICAgdGlsZS5pc0RyYWdnaW5nID0gZmFsc2U7XG5cbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHB4ID0gZS5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgY29uc3QgcHkgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcblxuICAgICAgLy8gQ2hlY2sgaWYgZHJvcHBlZCBvbnRvIG9uZSBvZiB0aGUgZm91ciBib3R0b20gZ2F0ZSB6b25lcyAob3IgZmxpY2tlZCBkb3dud2FyZClcbiAgICAgIGNvbnN0IGR5ID0gcHkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgICBjb25zdCBkcm9wWm9uZVkgPSB0aGlzLmJlbHRZICsgdGhpcy5iZWx0SCAqIDAuNDU7XG4gICAgICBpZiAocHkgPj0gZHJvcFpvbmVZIHx8IGR5ID4gNTUpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoXG4gICAgICAgICAgMCxcbiAgICAgICAgICBNYXRoLm1pbigzLCBNYXRoLmZsb29yKChweCAvIE1hdGgubWF4KDEsIHRoaXMudmlld1cpKSAqIDQpKVxuICAgICAgICApO1xuICAgICAgICBjb25zdCBjaG9zZW4gPSBTQ1VMUFRPUl9PUkRFUltpZHhdO1xuICAgICAgICB0aGlzLnNvcnRTcGVjaWZpY1RpbGUodGlsZSwgY2hvc2VuKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blRpdGxlU2hvd2Nhc2VUaWxlcygpOiB2b2lkIHtcbiAgICB0aGlzLnRpbGVzID0gW107XG4gICAgY29uc3Qgc2FtcGxlV29ybGRzOiBXb3JsZElkW10gPSBbJ21vb24nLCAnbWFycycsICdldXJvcGEnLCAnZWFydGgnXTtcbiAgICBzYW1wbGVXb3JsZHMuZm9yRWFjaCgod2lkLCBpKSA9PiB7XG4gICAgICBjb25zdCB3b3JsZCA9IFdPUkxEX0JZX0lEW3dpZF07XG4gICAgICBjb25zdCB0cGwgPSB3b3JsZC50aWxlVGVtcGxhdGVzWzBdO1xuICAgICAgdGhpcy50aWxlcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dFRpbGVJZCsrLFxuICAgICAgICB3b3JsZElkOiB3aWQsXG4gICAgICAgIGZlYXR1cmVLaW5kOiB0cGwuZmVhdHVyZUtpbmQsXG4gICAgICAgIGRvbWluYW50U2N1bHB0b3I6IHRwbC5kb21pbmFudFNjdWxwdG9yLFxuICAgICAgICBzZWNvbmRhcnlTY3VscHRvcjogdHBsLnNlY29uZGFyeVNjdWxwdG9yLFxuICAgICAgICB0aXRsZTogdHBsLnRpdGxlLFxuICAgICAgICBjbHVlVGFnOiB0cGwuY2x1ZVRhZyxcbiAgICAgICAgY29ycmVjdGl2ZVRpcDogdHBsLmNvcnJlY3RpdmVUaXAsXG4gICAgICAgIGVsZXZhdGlvblByb2ZpbGU6IHRwbC5lbGV2YXRpb25Qcm9maWxlLFxuICAgICAgICBjbG91ZE9ic2N1cmVkOiBmYWxzZSxcbiAgICAgICAgc2VlZDogMTAwICsgaSAqIDczLFxuICAgICAgICBwcm9ncmVzczogMC4xNCArIGkgKiAwLjI1LFxuICAgICAgICBzY3JlZW5YOiAwLFxuICAgICAgICBzY3JlZW5ZOiB0aGlzLmJlbHRZLFxuICAgICAgICBzY3JlZW5TaXplOiB0aGlzLnRpbGVTaXplLFxuICAgICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgICAgZHJhZ1g6IDAsXG4gICAgICAgIGRyYWdZOiAwLFxuICAgICAgICBzb3J0aW5nU3RhdGU6ICdiZWx0JyxcbiAgICAgICAgc29ydFRhcmdldFg6IDAsXG4gICAgICAgIHNvcnRUYXJnZXRZOiAwLFxuICAgICAgICBzb3J0QW5pbVRpbWU6IDAsXG4gICAgICAgIHNvcnRDb2xvcjogJyMzOGJkZjgnLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVtcHR5RXZpZGVuY2Uod29ybGRJZDogV29ybGRJZCk6IFNoaWZ0RXZpZGVuY2Uge1xuICAgIGNvbnN0IHdvcmxkID0gV09STERfQllfSURbd29ybGRJZF07XG4gICAgcmV0dXJuIHtcbiAgICAgIGNvdW50czogeyBpbXBhY3RzOiAwLCB2b2xjYW5pc206IDAsIHRlY3RvbmljczogMCwgZXJvc2lvbjogMCB9LFxuICAgICAgbWF0ZXJpYWw6IHdvcmxkLm1hdGVyaWFsLFxuICAgICAgYXRtb3NwaGVyZTogd29ybGQuYXRtb3NwaGVyZSxcbiAgICAgIHNhbXBsZU5vdGVzOiBbXSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRXb3JsZCgpOiBXb3JsZFNwZWMge1xuICAgIHJldHVybiBXT1JMRFNbTWF0aC5taW4odGhpcy5zaGlmdEluZGV4LCBXT1JMRFMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHVibGljIGdldEJlbHRTcGVlZCgpOiBudW1iZXIge1xuICAgIC8vIE5vcm1hbGl6ZWQgcHJvZ3Jlc3MgcGVyIHNlY29uZCAoMS4wID0gZnVsbCBiZWx0IHRyYXZlcnNhbClcbiAgICAvLyBHZW50bGUgb24gU2hpZnQgMSAoZXNwZWNpYWxseSBkdXJpbmcgdHV0b3JpYWwpLCByYW1wcyBicmlza2x5IGJ5IFNoaWZ0IDhcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPiAwKSByZXR1cm4gMC4wMjI7XG4gICAgcmV0dXJuIDAuMDQ4ICsgdGhpcy5zaGlmdEluZGV4ICogMC4wMDc1O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZShza2lwVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gdGhpcy5tYXhMaXZlcztcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zaGlmdEluZGV4ID0gMDtcbiAgICB0aGlzLmNvcnJlY3RDb3VudCA9IDA7XG4gICAgdGhpcy50b3RhbEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLnNlbnNvck1vZGUgPSAnb3B0aWNhbCc7XG4gICAgdGhpcy5yYWRhclVubG9ja2VkID0gZmFsc2U7XG4gICAgdGhpcy5yZWxpZWZVbmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMucmVsaWVmQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5zaG93blBvcHVwcy5jbGVhcigpO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5iYW5uZXJzID0gW107XG5cbiAgICB0aGlzLnNldHVwU2hpZnQoMCk7XG5cbiAgICBpZiAoIXNraXBUdXRvcmlhbCAmJiAhdGhpcy50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgICAgdGhpcy5zaG93Q29uY2VwdFBvcHVwKCd0dXRvcmlhbF93ZWxjb21lJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwU2hpZnQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2hpZnRJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IHdvcmxkID0gdGhpcy5nZXRDdXJyZW50V29ybGQoKTtcbiAgICB0aGlzLnRpbGVzID0gW107XG4gICAgdGhpcy50aWxlc1NvcnRlZEluU2hpZnQgPSAwO1xuICAgIHRoaXMudGlsZXNSZXF1aXJlZEluU2hpZnQgPSBpbmRleCA9PT0gMCA/IDQgOiBpbmRleCA8IDMgPyA1IDogNjtcbiAgICB0aGlzLnRpbGVRdWV1ZUluZGV4ID0gMDtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjI1O1xuICAgIHRoaXMuc2hpZnRFdmlkZW5jZSA9IHRoaXMuY3JlYXRlRW1wdHlFdmlkZW5jZSh3b3JsZC5pZCk7XG5cbiAgICAvLyBQcm9ncmVzc2l2ZSB0b29sIHVubG9ja3MgJiBhdXRvbWF0aWMgY29uY2VwdCBwb3B1cHNcbiAgICBpZiAoaW5kZXggPj0gMSAmJiAhdGhpcy5yZWxpZWZVbmxvY2tlZCkge1xuICAgICAgdGhpcy5yZWxpZWZVbmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnJlbGllZkFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnNob3dDb25jZXB0UG9wdXAoJ3JlbGllZl9zY2FubmVyJyk7XG4gICAgfVxuICAgIGlmIChpbmRleCA+PSAyICYmICF0aGlzLnJhZGFyVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMucmFkYXJVbmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnNlbnNvck1vZGUgPSAnb3B0aWNhbCc7IC8vIExldCBwbGF5ZXIgZXhwZXJpZW5jZSB0b2dnbGluZyBSYWRhciFcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHRQb3B1cCgncmFkYXJfbW9kZScpO1xuICAgIH1cbiAgICBpZiAoaW5kZXggPT09IDQpIHtcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHRQb3B1cCgnb3ZlcmxhcHBpbmdfZmVhdHVyZXMnKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biB0aGUgZmlyc3QgdGlsZSBpbW1lZGlhdGVseSBzbyB0aGUgYmVsdCBpcyBuZXZlciBlbXB0eVxuICAgIHRoaXMuc3Bhd25OZXh0VGlsZSgwLjE4KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRQb3B1cChrZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNob3duUG9wdXBzLmhhcyhrZXkpKSByZXR1cm47XG4gICAgY29uc3QgcG9wID0gQ09OQ0VQVF9QT1BVUFNba2V5XTtcbiAgICBpZiAoIXBvcCkgcmV0dXJuO1xuICAgIHRoaXMuc2hvd25Qb3B1cHMuYWRkKGtleSk7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IHBvcDtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NQb3B1cCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlUG9wdXApIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2Vuc29yTW9kZShtb2RlOiBTZW5zb3JNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmIChtb2RlID09PSAncmFkYXInICYmICF0aGlzLnJhZGFyVW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5zZW5zb3JNb2RlID09PSBtb2RlKSByZXR1cm47XG4gICAgdGhpcy5zZW5zb3JNb2RlID0gbW9kZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlUb29sVG9nZ2xlKG1vZGUgPT09ICdyYWRhcicpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUmVsaWVmU2Nhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKCF0aGlzLnJlbGllZlVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5yZWxpZWZBY3RpdmUgPSAhdGhpcy5yZWxpZWZBY3RpdmU7XG4gICAgdGhpcy5hdWRpby5wbGF5VG9vbFRvZ2dsZSh0aGlzLnJlbGllZkFjdGl2ZSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuaXNQYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2dsb3NzYXJ5VG9nZ2xlJywgdHJ1ZSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnZ2xvc3NhcnlUb2dnbGUnLCBmYWxzZSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXREaXNjb3ZlcmVkV29ybGRzKCk6IFdvcmxkSWRbXSB7XG4gICAgcmV0dXJuIEFycmF5LmZyb20odGhpcy5kaXNjb3ZlcmVkV29ybGRzKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25OZXh0VGlsZShpbml0aWFsUHJvZ3Jlc3MgPSAwLjA0KTogdm9pZCB7XG4gICAgY29uc3Qgd29ybGQgPSB0aGlzLmdldEN1cnJlbnRXb3JsZCgpO1xuICAgIGNvbnN0IHRlbXBsYXRlcyA9IHdvcmxkLnRpbGVUZW1wbGF0ZXM7XG4gICAgY29uc3QgdHBsID0gdGVtcGxhdGVzW3RoaXMudGlsZVF1ZXVlSW5kZXggJSB0ZW1wbGF0ZXMubGVuZ3RoXTtcbiAgICB0aGlzLnRpbGVRdWV1ZUluZGV4Kys7XG5cbiAgICBjb25zdCB0aWxlOiBUZXJyYWluVGlsZSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRUaWxlSWQrKyxcbiAgICAgIHdvcmxkSWQ6IHdvcmxkLmlkLFxuICAgICAgZmVhdHVyZUtpbmQ6IHRwbC5mZWF0dXJlS2luZCxcbiAgICAgIGRvbWluYW50U2N1bHB0b3I6IHRwbC5kb21pbmFudFNjdWxwdG9yLFxuICAgICAgc2Vjb25kYXJ5U2N1bHB0b3I6IHRwbC5zZWNvbmRhcnlTY3VscHRvcixcbiAgICAgIHRpdGxlOiB0cGwudGl0bGUsXG4gICAgICBjbHVlVGFnOiB0cGwuY2x1ZVRhZyxcbiAgICAgIGNvcnJlY3RpdmVUaXA6IHRwbC5jb3JyZWN0aXZlVGlwLFxuICAgICAgZWxldmF0aW9uUHJvZmlsZTogdHBsLmVsZXZhdGlvblByb2ZpbGUsXG4gICAgICBjbG91ZE9ic2N1cmVkOiBCb29sZWFuKHRwbC5jbG91ZE9ic2N1cmVkID8/IHdvcmxkLmNsb3VkT2JzY3VyZWQpLFxuICAgICAgc2VlZDogMTAwMCArIHRoaXMubmV4dFRpbGVJZCAqIDk3ICsgdGhpcy5zaGlmdEluZGV4ICogMzEsXG4gICAgICBwcm9ncmVzczogaW5pdGlhbFByb2dyZXNzLFxuICAgICAgc2NyZWVuWDogdGhpcy5iZWx0TGVmdCxcbiAgICAgIHNjcmVlblk6IHRoaXMuYmVsdFksXG4gICAgICBzY3JlZW5TaXplOiB0aGlzLnRpbGVTaXplLFxuICAgICAgaXNEcmFnZ2luZzogZmFsc2UsXG4gICAgICBkcmFnWDogMCxcbiAgICAgIGRyYWdZOiAwLFxuICAgICAgc29ydGluZ1N0YXRlOiAnYmVsdCcsXG4gICAgICBzb3J0VGFyZ2V0WDogMCxcbiAgICAgIHNvcnRUYXJnZXRZOiAwLFxuICAgICAgc29ydEFuaW1UaW1lOiAwLFxuICAgICAgc29ydENvbG9yOiAnIzM4YmRmOCcsXG4gICAgfTtcbiAgICB0aGlzLnRpbGVzLnB1c2godGlsZSk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZUJlbHRUaWxlcygpOiBUZXJyYWluVGlsZVtdIHtcbiAgICByZXR1cm4gdGhpcy50aWxlc1xuICAgICAgLmZpbHRlcigodCkgPT4gdC5zb3J0aW5nU3RhdGUgPT09ICdiZWx0JylcbiAgICAgIC5zb3J0KChhLCBiKSA9PiBiLnByb2dyZXNzIC0gYS5wcm9ncmVzcyk7XG4gIH1cblxuICBwdWJsaWMgc29ydEFjdGl2ZVRpbGUoc2N1bHB0b3I6IFNjdWxwdG9yKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNQYXVzZWQgfHwgdGhpcy5hY3RpdmVQb3B1cCB8fCB0aGlzLmdsb3NzYXJ5T3Blbikge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCBiZWx0VGlsZXMgPSB0aGlzLmdldEFjdGl2ZUJlbHRUaWxlcygpO1xuICAgIGlmIChiZWx0VGlsZXMubGVuZ3RoID09PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRoaXMuc29ydFNwZWNpZmljVGlsZShiZWx0VGlsZXNbMF0sIHNjdWxwdG9yKTtcbiAgfVxuXG4gIHByaXZhdGUgc29ydFNwZWNpZmljVGlsZSh0aWxlOiBUZXJyYWluVGlsZSwgY2hvc2VuOiBTY3VscHRvcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aWxlLnNvcnRpbmdTdGF0ZSAhPT0gJ2JlbHQnKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBnYXRlSWR4ID0gU0NVTFBUT1JfT1JERVIuaW5kZXhPZihjaG9zZW4pO1xuICAgIHRpbGUuc29ydFRhcmdldFggPSAoKGdhdGVJZHggKyAwLjUpIC8gNCkgKiB0aGlzLnZpZXdXO1xuICAgIHRpbGUuc29ydFRhcmdldFkgPSB0aGlzLnZpZXdIIC0gNzI7XG4gICAgdGlsZS5zb3J0QW5pbVRpbWUgPSAwO1xuXG4gICAgdGhpcy50b3RhbEF0dGVtcHRzKys7XG4gICAgdGhpcy5hdWRpby5wbGF5R2F0ZVNuYXAoY2hvc2VuKTtcblxuICAgIGNvbnN0IGlzQ29ycmVjdCA9IHRpbGUuZG9taW5hbnRTY3VscHRvciA9PT0gY2hvc2VuO1xuICAgIGNvbnN0IGFjdHVhbE1ldGEgPSBTQ1VMUFRPUlNbdGlsZS5kb21pbmFudFNjdWxwdG9yXTtcblxuICAgIGlmIChpc0NvcnJlY3QpIHtcbiAgICAgIHRpbGUuc29ydGluZ1N0YXRlID0gJ3NvcnRlZF9jb3JyZWN0JztcbiAgICAgIHRpbGUuc29ydENvbG9yID0gJyMyMmM1NWUnO1xuICAgICAgdGhpcy5zdHJlYWsrKztcbiAgICAgIHRoaXMuY29ycmVjdENvdW50Kys7XG4gICAgICB0aGlzLnRpbGVzU29ydGVkSW5TaGlmdCsrO1xuXG4gICAgICBjb25zdCBzcGVlZEJvbnVzID0gTWF0aC5yb3VuZCgoMSAtIHRpbGUucHJvZ3Jlc3MpICogNDApO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbih0aGlzLnN0cmVhaywgNikgKiAyMDtcbiAgICAgIGNvbnN0IHB0cyA9IDEwMCArIHNwZWVkQm9udXMgKyBzdHJlYWtCb251cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgICB0aGlzLnNoaWZ0RXZpZGVuY2UuY291bnRzW3RpbGUuZG9taW5hbnRTY3VscHRvcl0rKztcbiAgICAgIGlmICghdGhpcy5zaGlmdEV2aWRlbmNlLnNhbXBsZU5vdGVzLmluY2x1ZGVzKHRpbGUudGl0bGUpKSB7XG4gICAgICAgIHRoaXMuc2hpZnRFdmlkZW5jZS5zYW1wbGVOb3Rlcy5wdXNoKHRpbGUudGl0bGUpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDb3JyZWN0KHRoaXMuc3RyZWFrKTtcbiAgICAgIHRoaXMudHJpZ2dlckZsYXNoKCcjMjJjNTVlJywgMC4xNik7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHRpbGUuc2NyZWVuWCwgdGlsZS5zY3JlZW5ZLCBhY3R1YWxNZXRhLmNvbG9yLCAxOCk7XG4gICAgICB0aGlzLmJhbm5lcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgubWF4KDEyMCwgTWF0aC5taW4odGhpcy52aWV3VyAtIDEyMCwgdGlsZS5zY3JlZW5YKSksXG4gICAgICAgIHk6IHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIICogMC41IC0gMjQsXG4gICAgICAgIHRleHQ6IGArJHtwdHN9ICAke2FjdHVhbE1ldGEubGFiZWwudG9VcHBlckNhc2UoKX0hYCxcbiAgICAgICAgc3VidGV4dDogdGlsZS50aXRsZSxcbiAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4xNSxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrVG9hc3QnLCB7XG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgdGl0bGU6IGBNYXRjaGVkOiAke3RpbGUudGl0bGV9IFx1MjE5MiAke2FjdHVhbE1ldGEubGFiZWx9YCxcbiAgICAgICAgZGV0YWlsOiB0aWxlLmNsdWVUYWcsXG4gICAgICB9KTtcblxuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTQpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBpZ25vcmVcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBBZHZhbmNlIHR1dG9yaWFsIHN0ZXAgb24gZmlyc3QgY29ycmVjdCBzb3J0XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiB0aGlzLnRpbGVzU29ydGVkSW5TaGlmdCA+PSAyKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgICAgdGhpcy50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIHNoaWZ0IHNvcnRpbmcgZ29hbCByZWFjaGVkIC0+IE15c3RlcnkgV29ybGQgRGVkdWN0aW9uIVxuICAgICAgaWYgKHRoaXMudGlsZXNTb3J0ZWRJblNoaWZ0ID49IHRoaXMudGlsZXNSZXF1aXJlZEluU2hpZnQpIHtcbiAgICAgICAgdGhpcy5lbnRlcldvcmxkRGVkdWN0aW9uKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRpbGUuc29ydGluZ1N0YXRlID0gJ3NvcnRlZF93cm9uZyc7XG4gICAgICB0aWxlLnNvcnRDb2xvciA9ICcjZWY0NDQ0JztcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVdyb25nKCk7XG4gICAgICB0aGlzLnRyaWdnZXJGbGFzaCgnI2VmNDQ0NCcsIDAuMjIpO1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyh0aWxlLnNjcmVlblgsIHRpbGUuc2NyZWVuWSwgJyNlZjQ0NDQnLCAxNCk7XG4gICAgICB0aGlzLmJhbm5lcnMucHVzaCh7XG4gICAgICAgIHg6IHRpbGUuc2NyZWVuWCxcbiAgICAgICAgeTogdGlsZS5zY3JlZW5ZIC0gdGhpcy50aWxlU2l6ZSAqIDAuNDUsXG4gICAgICAgIHRleHQ6IGBBQ1RVQUw6ICR7YWN0dWFsTWV0YS5sYWJlbC50b1VwcGVyQ2FzZSgpfWAsXG4gICAgICAgIHN1YnRleHQ6IHRpbGUudGl0bGUsXG4gICAgICAgIGNvbG9yOiAnI2Y4NzE3MScsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuNSxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrVG9hc3QnLCB7XG4gICAgICAgIGtpbmQ6ICd3cm9uZycsXG4gICAgICAgIHRpdGxlOiBgTm90ICR7U0NVTFBUT1JTW2Nob3Nlbl0ubGFiZWx9IFx1MjAxNCBUaGF0XHUyMDE5cyAke2FjdHVhbE1ldGEubGFiZWx9IWAsXG4gICAgICAgIGRldGFpbDogdGlsZS5jb3JyZWN0aXZlVGlwLFxuICAgICAgfSk7XG5cbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBLZWVwIGJlbHQgcG9wdWxhdGVkIGlmIHNoaWZ0IHN0aWxsIGFjdGl2ZVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuZ2V0QWN0aXZlQmVsdFRpbGVzKCkubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSBNYXRoLm1pbih0aGlzLnNwYXduVGltZXIsIDAuMzUpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIGlzQ29ycmVjdDtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJXb3JsZERlZHVjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdkZWR1Y3Rpb24nO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICBjb25zdCBhY3R1YWwgPSB0aGlzLmdldEN1cnJlbnRXb3JsZCgpO1xuXG4gICAgLy8gUGljayAzIHBsYXVzaWJsZSBkaXN0cmFjdG9yIHdvcmxkcyBkZXRlcm1pbmlzdGljYWxseSBtaXhlZCB3aXRoIGFjdHVhbFxuICAgIGNvbnN0IG90aGVycyA9IFdPUkxEUy5maWx0ZXIoKHcpID0+IHcuaWQgIT09IGFjdHVhbC5pZCk7XG4gICAgY29uc3Qgc2h1ZmZsZWQgPSBbLi4ub3RoZXJzXS5zb3J0KChhLCBiKSA9PiB7XG4gICAgICBjb25zdCBoYSA9IChhLnNoaWZ0TnVtYmVyICogMzcgKyB0aGlzLnNoaWZ0SW5kZXggKiAxMykgJSAxOTtcbiAgICAgIGNvbnN0IGhiID0gKGIuc2hpZnROdW1iZXIgKiAzNyArIHRoaXMuc2hpZnRJbmRleCAqIDEzKSAlIDE5O1xuICAgICAgcmV0dXJuIGhhIC0gaGI7XG4gICAgfSk7XG4gICAgdGhpcy5kZWR1Y3Rpb25DYW5kaWRhdGVzID0gW2FjdHVhbCwgLi4uc2h1ZmZsZWQuc2xpY2UoMCwgMyldLnNvcnQoKGEsIGIpID0+XG4gICAgICBhLm5hbWUubG9jYWxlQ29tcGFyZShiLm5hbWUpXG4gICAgKTtcblxuICAgIHRoaXMuZW1pdCgnZGVkdWN0aW9uUmVhZHknLCB7XG4gICAgICB3b3JsZDogYWN0dWFsLFxuICAgICAgY2FuZGlkYXRlczogdGhpcy5kZWR1Y3Rpb25DYW5kaWRhdGVzLFxuICAgICAgZXZpZGVuY2U6IHRoaXMuc2hpZnRFdmlkZW5jZSxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFdvcmxkRGVkdWN0aW9uKHdvcmxkSWQ6IFdvcmxkSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdkZWR1Y3Rpb24nKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYWN0dWFsID0gdGhpcy5nZXRDdXJyZW50V29ybGQoKTtcbiAgICBjb25zdCBjaG9zZW4gPSBXT1JMRF9CWV9JRFt3b3JsZElkXSA/PyBhY3R1YWw7XG4gICAgY29uc3QgY29ycmVjdCA9IGNob3Nlbi5pZCA9PT0gYWN0dWFsLmlkO1xuXG4gICAgdGhpcy5kaXNjb3ZlcmVkV29ybGRzLmFkZChhY3R1YWwuaWQpO1xuICAgIGNvbnN0IGJvbnVzID0gY29ycmVjdCA/IDM1MCArIHRoaXMuc2hpZnRJbmRleCAqIDUwIDogMTAwO1xuICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgdGhpcy5hdWRpby5wbGF5V29ybGREZWR1Y2VkKGNvcnJlY3QpO1xuICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG5cbiAgICB0aGlzLmVtaXQoJ2RlZHVjdGlvblJlc3VsdCcsIHtcbiAgICAgIGNvcnJlY3QsXG4gICAgICBjaG9zZW4sXG4gICAgICBhY3R1YWwsXG4gICAgICBib251cyxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiBjb3JyZWN0O1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VUb05leHRTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgaWYgKHRoaXMuc2hpZnRJbmRleCArIDEgPj0gV09STERTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgLy8gUmVzdG9yZSAxIHNoaWVsZCBpbnRlZ3JpdHkgYmV0d2VlbiBzaGlmdHMgYXMgYSByZXdhcmRcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5taW4odGhpcy5tYXhMaXZlcywgdGhpcy5saXZlcyArIDEpO1xuICAgIHRoaXMuc2V0dXBTaGlmdCh0aGlzLnNoaWZ0SW5kZXggKyAxKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckZsYXNoKGNvbG9yOiBzdHJpbmcsIGFscGhhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbkZsYXNoLmNvbG9yID0gY29sb3I7XG4gICAgdGhpcy5zY3JlZW5GbGFzaC5hbHBoYSA9IGFscGhhO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhcnRpY2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gY291bnQpICogTWF0aC5QSSAqIDIgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkIC0gMzUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCB8fCB0aGlzLmFjdGl2ZVBvcHVwIHx8IHRoaXMuZ2xvc3NhcnlPcGVuKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IEJvb2xlYW4oYj8ucHJlc3NlZCkpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PlxuICAgICAgQm9vbGVhbihwcmVzc2VkW2lkeF0gJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF0pO1xuXG4gICAgLy8gU3RhbmRhcmQgQUJYWSAtPiA0IHNvcnRpbmcgZ2F0ZXNcbiAgICBpZiAoanVzdFByZXNzZWQoMCkpIHRoaXMuc29ydEFjdGl2ZVRpbGUoJ2ltcGFjdHMnKTtcbiAgICBlbHNlIGlmIChqdXN0UHJlc3NlZCgxKSkgdGhpcy5zb3J0QWN0aXZlVGlsZSgndm9sY2FuaXNtJyk7XG4gICAgZWxzZSBpZiAoanVzdFByZXNzZWQoMikpIHRoaXMuc29ydEFjdGl2ZVRpbGUoJ3RlY3RvbmljcycpO1xuICAgIGVsc2UgaWYgKGp1c3RQcmVzc2VkKDMpKSB0aGlzLnNvcnRBY3RpdmVUaWxlKCdlcm9zaW9uJyk7XG4gICAgZWxzZSBpZiAoanVzdFByZXNzZWQoNCkgJiYgdGhpcy5yYWRhclVubG9ja2VkKSB7XG4gICAgICB0aGlzLnNldFNlbnNvck1vZGUodGhpcy5zZW5zb3JNb2RlID09PSAnb3B0aWNhbCcgPyAncmFkYXInIDogJ29wdGljYWwnKTtcbiAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDUpICYmIHRoaXMucmVsaWVmVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudG9nZ2xlUmVsaWVmU2Nhbm5lcigpO1xuICAgIH1cblxuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gcHJlc3NlZDtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCh0czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKHRzIC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0cztcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgdGhpcy5zdGVwKGR0KTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXMgJiBmbG9hdGluZyBiYW5uZXJzIGV2ZW4gd2hlbiBwYXVzZWQvbW9kYWxcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eSArPSAyNjAgKiBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmFubmVycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYmFubmVyc1tpXTtcbiAgICAgIGIubGlmZSArPSBkdDtcbiAgICAgIGIueSAtPSAyOCAqIGR0O1xuICAgICAgaWYgKGIubGlmZSA+PSBiLm1heExpZmUpIHRoaXMuYmFubmVycy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuRmxhc2guYWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLnNjcmVlbkZsYXNoLmFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5zY3JlZW5GbGFzaC5hbHBoYSAtIGR0ICogMC45KTtcbiAgICB9XG5cbiAgICAvLyBUaXRsZSBzY3JlZW4gbGl2ZSBhbmltYXRlZCBjb252ZXlvciBzaG93Y2FzZVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5jb252ZXlvck9mZnNldCA9ICh0aGlzLmNvbnZleW9yT2Zmc2V0ICsgZHQgKiA0NCkgJSA0ODtcbiAgICAgIGZvciAoY29uc3QgdGlsZSBvZiB0aGlzLnRpbGVzKSB7XG4gICAgICAgIHRpbGUucHJvZ3Jlc3MgKz0gZHQgKiAwLjA0NTtcbiAgICAgICAgaWYgKHRpbGUucHJvZ3Jlc3MgPiAxLjA4KSB0aWxlLnByb2dyZXNzID0gLTAuMDg7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCB8fCB0aGlzLmFjdGl2ZVBvcHVwIHx8IHRoaXMuZ2xvc3NhcnlPcGVuKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc3BlZWQgPSB0aGlzLmdldEJlbHRTcGVlZCgpO1xuICAgIHRoaXMuY29udmV5b3JPZmZzZXQgPSAodGhpcy5jb252ZXlvck9mZnNldCArIGR0ICogc3BlZWQgKiAodGhpcy5iZWx0UmlnaHQgLSB0aGlzLmJlbHRMZWZ0KSkgJSA0ODtcblxuICAgIHRoaXMudGlja0FjY3VtdWxhdG9yICs9IGR0O1xuICAgIGlmICh0aGlzLnRpY2tBY2N1bXVsYXRvciA+PSAwLjcyKSB7XG4gICAgICB0aGlzLnRpY2tBY2N1bXVsYXRvciA9IDA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDb252ZXlvclRpY2soKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBwYWNpbmc6IGVuc3VyZSBjb21mb3J0YWJsZSBub24tb3ZlcmxhcHBpbmcgc3BhY2luZyBiZXR3ZWVuIHRpbGVzXG4gICAgdGhpcy5zcGF3blRpbWVyIC09IGR0O1xuICAgIGNvbnN0IGJlbHRUaWxlcyA9IHRoaXMuZ2V0QWN0aXZlQmVsdFRpbGVzKCk7XG4gICAgY29uc3QgbGVmdG1vc3QgPSBiZWx0VGlsZXMucmVkdWNlKChtaW4sIHQpID0+IE1hdGgubWluKG1pbiwgdC5wcm9ncmVzcyksIDEpO1xuICAgIGNvbnN0IG1pblNwYWNpbmcgPSBNYXRoLm1heCgwLjI4LCAodGhpcy50aWxlU2l6ZSAqIDEuMjgpIC8gTWF0aC5tYXgoMzAwLCB0aGlzLmJlbHRSaWdodCAtIHRoaXMuYmVsdExlZnQpKTtcbiAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDAgJiYgYmVsdFRpbGVzLmxlbmd0aCA8IDMgJiYgbGVmdG1vc3QgPiBtaW5TcGFjaW5nKSB7XG4gICAgICB0aGlzLnNwYXduTmV4dFRpbGUoMC4wMyk7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSBNYXRoLm1heCgxLjMsIDIuNyAtIHRoaXMuc2hpZnRJbmRleCAqIDAuMTYpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgdGlsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy50aWxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdGlsZSA9IHRoaXMudGlsZXNbaV07XG4gICAgICBpZiAodGlsZS5zb3J0aW5nU3RhdGUgPT09ICdiZWx0Jykge1xuICAgICAgICBpZiAoIXRpbGUuaXNEcmFnZ2luZykge1xuICAgICAgICAgIHRpbGUucHJvZ3Jlc3MgKz0gc3BlZWQgKiBkdDtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGlsZS5wcm9ncmVzcyA+PSAwLjk3KSB7XG4gICAgICAgICAgLy8gTWlzc2VkIHRpbGUgcmVhY2hlZCB0aGUgZW5kIG9mIHRoZSBiZWx0IVxuICAgICAgICAgIHRpbGUuc29ydGluZ1N0YXRlID0gJ21pc3NlZCc7XG4gICAgICAgICAgdGlsZS5zb3J0QW5pbVRpbWUgPSAwO1xuICAgICAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgICAgICB0aGlzLnRvdGFsQXR0ZW1wdHMrKztcbiAgICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVdyb25nKCk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyRmxhc2goJyNlZjQ0NDQnLCAwLjI0KTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrVG9hc3QnLCB7XG4gICAgICAgICAgICBraW5kOiAnd3JvbmcnLFxuICAgICAgICAgICAgdGl0bGU6IGBNaXNzZWQgVGlsZTogJHt0aWxlLnRpdGxlfWAsXG4gICAgICAgICAgICBkZXRhaWw6IGBCZWxvbmdlZCBpbiAke1NDVUxQVE9SU1t0aWxlLmRvbWluYW50U2N1bHB0b3JdLmxhYmVsfS4gJHt0aWxlLmNvcnJlY3RpdmVUaXB9YCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aWxlLnNvcnRBbmltVGltZSArPSBkdDtcbiAgICAgICAgaWYgKHRpbGUuc29ydEFuaW1UaW1lID49IDAuNDIpIHtcbiAgICAgICAgICB0aGlzLnRpbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuXG4gICAgLy8gMS4gRGVlcCBvcmJpdGFsIGxhYiBiYWNrZHJvcFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MGQxOSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgY29uc3QgaW1nUmF0aW8gPSB0aGlzLmJnSW1hZ2Uud2lkdGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld1JhdGlvID0gdyAvIGg7XG4gICAgICBsZXQgZHcgPSB3O1xuICAgICAgbGV0IGRoID0gaDtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKHZpZXdSYXRpbyA+IGltZ1JhdGlvKSB7XG4gICAgICAgIGRoID0gdyAvIGltZ1JhdGlvO1xuICAgICAgICBkeSA9IChoIC0gZGgpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHcgPSBoICogaW1nUmF0aW87XG4gICAgICAgIGR4ID0gKHcgLSBkdykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC40ODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBkYXJrIHZpZ25ldHRlIGZvciBjcmlzcCBmb3JlZ3JvdW5kIGNvbnRyYXN0XG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjQ4LCB3ICogMC4xNSwgdyAqIDAuNSwgaCAqIDAuNSwgdyAqIDAuNzIpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNywgMTMsIDI1LCAwLjEyKScpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNCwgOCwgMTYsIDAuNzgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHZpZztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAyLiBDb252ZXlvciBCZWx0IEFzc2VtYmx5XG4gICAgdGhpcy5yZW5kZXJDb252ZXlvckJlbHQoY3R4KTtcblxuICAgIC8vIDMuIFRlcnJhaW4gVGlsZXMgb24gQmVsdFxuICAgIGNvbnN0IGFjdGl2ZVRhcmdldCA9IHRoaXMuZ2V0QWN0aXZlQmVsdFRpbGVzKClbMF0gPz8gbnVsbDtcbiAgICBjb25zdCB0cmF2ZWxTcGFuID0gdGhpcy5iZWx0UmlnaHQgLSB0aGlzLmJlbHRMZWZ0IC0gdGhpcy50aWxlU2l6ZSAqIDAuNTtcblxuICAgIGZvciAoY29uc3QgdGlsZSBvZiB0aGlzLnRpbGVzKSB7XG4gICAgICBsZXQgY3ggPSB0aGlzLmJlbHRMZWZ0ICsgdGhpcy50aWxlU2l6ZSAqIDAuMjUgKyB0aWxlLnByb2dyZXNzICogdHJhdmVsU3BhbjtcbiAgICAgIGxldCBjeSA9IHRoaXMuYmVsdFk7XG4gICAgICBsZXQgZHJhd1NpemUgPSB0aGlzLnRpbGVTaXplO1xuICAgICAgbGV0IGFscGhhID0gMTtcblxuICAgICAgaWYgKHRpbGUuaXNEcmFnZ2luZykge1xuICAgICAgICBjeCA9IHRpbGUuZHJhZ1g7XG4gICAgICAgIGN5ID0gdGlsZS5kcmFnWTtcbiAgICAgICAgZHJhd1NpemUgPSB0aGlzLnRpbGVTaXplICogMS4wNjtcbiAgICAgIH0gZWxzZSBpZiAodGlsZS5zb3J0aW5nU3RhdGUgPT09ICdzb3J0ZWRfY29ycmVjdCcgfHwgdGlsZS5zb3J0aW5nU3RhdGUgPT09ICdzb3J0ZWRfd3JvbmcnKSB7XG4gICAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCB0aWxlLnNvcnRBbmltVGltZSAvIDAuNDIpO1xuICAgICAgICBjb25zdCBlYXNlID0gMSAtIE1hdGgucG93KDEgLSB0LCAzKTtcbiAgICAgICAgY3ggPSBjeCArICh0aWxlLnNvcnRUYXJnZXRYIC0gY3gpICogZWFzZTtcbiAgICAgICAgY3kgPSBjeSArICh0aWxlLnNvcnRUYXJnZXRZIC0gY3kpICogZWFzZTtcbiAgICAgICAgZHJhd1NpemUgPSB0aGlzLnRpbGVTaXplICogKDEgLSBlYXNlICogMC4zNSk7XG4gICAgICAgIGFscGhhID0gMSAtIGVhc2UgKiAwLjg1O1xuICAgICAgfSBlbHNlIGlmICh0aWxlLnNvcnRpbmdTdGF0ZSA9PT0gJ21pc3NlZCcpIHtcbiAgICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHRpbGUuc29ydEFuaW1UaW1lIC8gMC40Mik7XG4gICAgICAgIGN4ICs9IHQgKiA4MDtcbiAgICAgICAgYWxwaGEgPSAxIC0gdDtcbiAgICAgIH1cblxuICAgICAgdGlsZS5zY3JlZW5YID0gY3g7XG4gICAgICB0aWxlLnNjcmVlblkgPSBjeTtcbiAgICAgIHRpbGUuc2NyZWVuU2l6ZSA9IGRyYXdTaXplO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgYWxwaGEpO1xuICAgICAgZHJhd1RlcnJhaW5UaWxlQ2FyZChcbiAgICAgICAgY3R4LFxuICAgICAgICB0aWxlLFxuICAgICAgICBjeCxcbiAgICAgICAgY3ksXG4gICAgICAgIGRyYXdTaXplLFxuICAgICAgICB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/ICdvcHRpY2FsJyA6IHRoaXMuc2Vuc29yTW9kZSxcbiAgICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnJlbGllZkFjdGl2ZSxcbiAgICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBhY3RpdmVUYXJnZXQ/LmlkID09PSB0aWxlLmlkLFxuICAgICAgICB0aGlzLmVsYXBzZWRUaW1lXG4gICAgICApO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBVcmdlbmN5IFdhcm5pbmcgSW5kaWNhdG9yIHdoZW4gZnJvbnQgdGlsZSBuZWFycyBlbmQgb2YgYmVsdFxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIGFjdGl2ZVRhcmdldCAmJiBhY3RpdmVUYXJnZXQucHJvZ3Jlc3MgPiAwLjcyKSB7XG4gICAgICBjb25zdCB1cmdlbmN5ID0gTWF0aC5taW4oMSwgKGFjdGl2ZVRhcmdldC5wcm9ncmVzcyAtIDAuNzIpIC8gMC4yNSk7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxNCkgKiAwLjU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDIzOSwgNjgsIDY4LCAkezAuMTggKyB1cmdlbmN5ICogcHVsc2UgKiAwLjN9KWA7XG4gICAgICBjdHguZmlsbFJlY3QodGhpcy5iZWx0UmlnaHQgLSAzNiwgdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggKiAwLjUsIDM2LCB0aGlzLmJlbHRIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNS4gUGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUgKiBhLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA2LiBGbG9hdGluZyBTY29yZS9GZWVkYmFjayBCYW5uZXJzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmFubmVycykge1xuICAgICAgY29uc3QgYSA9IE1hdGgubWF4KDAsIDEgLSBiLmxpZmUgLyBiLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGE7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMThweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxMywgMjUsIDAuODUpJztcbiAgICAgIGN0eC5maWxsVGV4dChiLnRleHQsIGIueCArIDEsIGIueSArIDEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGIuY29sb3I7XG4gICAgICBjdHguZmlsbFRleHQoYi50ZXh0LCBiLngsIGIueSk7XG4gICAgICBpZiAoYi5zdWJ0ZXh0KSB7XG4gICAgICAgIGN0eC5mb250ID0gJzYwMCAxMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNlMmU4ZjAnO1xuICAgICAgICBjdHguZmlsbFRleHQoYi5zdWJ0ZXh0LCBiLngsIGIueSArIDE4KTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNy4gU2NyZWVuIEZlZWRiYWNrIEZsYXNoXG4gICAgaWYgKHRoaXMuc2NyZWVuRmxhc2guYWxwaGEgPiAwKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMuc2NyZWVuRmxhc2guY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSB0aGlzLnNjcmVlbkZsYXNoLmFscGhhO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbnZleW9yQmVsdChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmJlbHRMZWZ0O1xuICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5iZWx0UmlnaHQ7XG4gICAgY29uc3Qgd2lkdGggPSByaWdodCAtIGxlZnQ7XG4gICAgY29uc3QgdG9wID0gdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggKiAwLjU7XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gQmVsdCBvdXRlciBtZXRhbGxpYyBmcmFtZVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjkpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChsZWZ0IC0gOCwgdG9wIC0gMTIsIHdpZHRoICsgMTYsIHRoaXMuYmVsdEggKyAyNCwgMTQpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjMyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQmVsdCB0cmFjayBzdXJmYWNlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChsZWZ0LCB0b3AsIHdpZHRoLCB0aGlzLmJlbHRILCA4KTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgY29uc3QgYmVsdEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgdG9wLCAwLCB0b3AgKyB0aGlzLmJlbHRIKTtcbiAgICBiZWx0R3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwZjE3MmEnKTtcbiAgICBiZWx0R3JhZC5hZGRDb2xvclN0b3AoMC41LCAnIzFlMjkzYicpO1xuICAgIGJlbHRHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzBmMTcyYScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZWx0R3JhZDtcbiAgICBjdHguZmlsbFJlY3QobGVmdCwgdG9wLCB3aWR0aCwgdGhpcy5iZWx0SCk7XG5cbiAgICAvLyBNb3ZpbmcgYmVsdCBzbGF0cyAmIGRpcmVjdGlvbmFsIGNoZXZyb25zXG4gICAgY29uc3Qgc3RlcCA9IDQ4O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBmb3IgKGxldCB4ID0gbGVmdCAtIHN0ZXAgKyB0aGlzLmNvbnZleW9yT2Zmc2V0OyB4IDwgcmlnaHQgKyBzdGVwOyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgdG9wKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgdG9wICsgdGhpcy5iZWx0SCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBkaXJlY3Rpb25hbCBjaGV2cm9uXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTYpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCArIDE0LCB0aGlzLmJlbHRZIC0gMTIpO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgMjQsIHRoaXMuYmVsdFkpO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgMTQsIHRoaXMuYmVsdFkgKyAxMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjE0KSc7XG4gICAgfVxuXG4gICAgLy8gRW5kLW9mLWJlbHQgaGF6YXJkIHN0cmlwZXMgb24gcmlnaHQgZWRnZVxuICAgIGNvbnN0IGhhemFyZFcgPSAyODtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjM5LCA2OCwgNjgsIDAuMjIpJztcbiAgICBjdHguZmlsbFJlY3QocmlnaHQgLSBoYXphcmRXLCB0b3AsIGhhemFyZFcsIHRoaXMuYmVsdEgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0OCwgMTEzLCAxMTMsIDAuNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJpZ2h0IC0gaGF6YXJkVywgdG9wKTtcbiAgICBjdHgubGluZVRvKHJpZ2h0IC0gaGF6YXJkVywgdG9wICsgdGhpcy5iZWx0SCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTsgLy8gZW5kIGJlbHQgY2xpcFxuXG4gICAgLy8gVG9wICYgYm90dG9tIHJhaWwgdGVsZW1ldHJ5IGxhYmVsc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdPUkJJVEFMIEZFRUQgSU5UQUtFIFx1MjVCOCcsIGxlZnQgKyA4LCB0b3AgLSA1KTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4NzE3MSc7XG4gICAgY3R4LmZpbGxUZXh0KCdTT1JUIERFQURMSU5FIFx1MjVCOCcsIHJpZ2h0IC0gOCwgdG9wIC0gNSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlQmVsdFRpbGVzKClbMF0gPz8gbnVsbDtcbiAgICBjb25zdCB3b3JsZCA9IHRoaXMuZ2V0Q3VycmVudFdvcmxkKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKSxcbiAgICAgIHNoaWZ0SW5kZXg6IHRoaXMuc2hpZnRJbmRleCxcbiAgICAgIHRvdGFsU2hpZnRzOiBXT1JMRFMubGVuZ3RoLFxuICAgICAgd29ybGRJZDogd29ybGQuaWQsXG4gICAgICB0aWxlc1NvcnRlZEluU2hpZnQ6IHRoaXMudGlsZXNTb3J0ZWRJblNoaWZ0LFxuICAgICAgdGlsZXNSZXF1aXJlZEluU2hpZnQ6IHRoaXMudGlsZXNSZXF1aXJlZEluU2hpZnQsXG4gICAgICBjb3JyZWN0Q291bnQ6IHRoaXMuY29ycmVjdENvdW50LFxuICAgICAgdG90YWxBdHRlbXB0czogdGhpcy50b3RhbEF0dGVtcHRzLFxuICAgICAgc2Vuc29yTW9kZTogdGhpcy5zZW5zb3JNb2RlLFxuICAgICAgcmFkYXJVbmxvY2tlZDogdGhpcy5yYWRhclVubG9ja2VkLFxuICAgICAgcmVsaWVmVW5sb2NrZWQ6IHRoaXMucmVsaWVmVW5sb2NrZWQsXG4gICAgICByZWxpZWZBY3RpdmU6IHRoaXMucmVsaWVmQWN0aXZlLFxuICAgICAgaXNQYXVzZWQ6IHRoaXMuaXNQYXVzZWQsXG4gICAgICBhY3RpdmVQb3B1cDogdGhpcy5hY3RpdmVQb3B1cCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYWN0aXZlVGlsZUlkOiBhY3RpdmU/LmlkID8/IG51bGwsXG4gICAgICAgIGFjdGl2ZVRpbGVTY3VscHRvcjogYWN0aXZlPy5kb21pbmFudFNjdWxwdG9yID8/IG51bGwsXG4gICAgICAgIGJlbHRTcGVlZDogdGhpcy5nZXRCZWx0U3BlZWQoKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy51bnN1YkF1dG9TYXZlPy4oKTtcbiAgICB0aGlzLmF1ZGlvLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgR0xPU1NBUllfRU5UUklFUyxcbiAgU0NVTFBUT1JTLFxuICBTQ1VMUFRPUl9PUkRFUixcbiAgV09STERTLFxufSBmcm9tICcuLi9kYXRhL2dlb2xvZ3lEYXRhJztcbmltcG9ydCB0eXBlIHsgT3JiaXRhbFRlcnJhaW5HYW1lIH0gZnJvbSAnLi4vZW5naW5lL2dhbWUnO1xuaW1wb3J0IHR5cGUge1xuICBDb25jZXB0UG9wdXAsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBTY3VscHRvcixcbiAgU2hpZnRFdmlkZW5jZSxcbiAgV29ybGRTcGVjLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNDVUxQVE9SX1NWRzogUmVjb3JkPFNjdWxwdG9yLCBzdHJpbmc+ID0ge1xuICBpbXBhY3RzOiBgPHN2ZyB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiPjxjaXJjbGUgY3g9XCIxMlwiIGN5PVwiMTJcIiByPVwiNVwiLz48cGF0aCBkPVwiTTEyIDJ2M00xMiAxOXYzTTIgMTJoM00xOSAxMmgzTTQuOSA0LjlsMi4yIDIuMk0xNi45IDE2LjlsMi4yIDIuMk0xOS4xIDQuOWwtMi4yIDIuMk03LjEgMTYuOWwtMi4yIDIuMlwiLz48L3N2Zz5gLFxuICB2b2xjYW5pc206IGA8c3ZnIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cGF0aCBkPVwiTTMgMTlsNi0xMWg2bDYgMTFIM3pcIi8+PHBhdGggZD1cIk05IDhjMC0yIDEuNS0zIDMtM3MzIDEgMyAzXCIvPjxwYXRoIGQ9XCJNMTIgNVYyXCIvPjwvc3ZnPmAsXG4gIHRlY3RvbmljczogYDxzdmcgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwYXRoIGQ9XCJNMiAxNmw2LTUgMyA0IDUtNyA2IDVcIi8+PHBhdGggZD1cIk0yIDIwaDIwXCIvPjxwYXRoIGQ9XCJNOSA3bDMtNCAzIDRcIi8+PC9zdmc+YCxcbiAgZXJvc2lvbjogYDxzdmcgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIj48cGF0aCBkPVwiTTIgOGMzLTIgNiAyIDkgMHM2IDIgMTEgMFwiLz48cGF0aCBkPVwiTTIgMTNjMy0yIDYgMiA5IDBzNiAyIDExIDBcIi8+PHBhdGggZD1cIk0yIDE4YzMtMiA2IDIgOSAwczYgMiAxMSAwXCIvPjwvc3ZnPmAsXG59O1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgZ2FtZTogT3JiaXRhbFRlcnJhaW5HYW1lO1xuICBwcml2YXRlIGlzQ29hcnNlID0gZmFsc2U7XG4gIHByaXZhdGUgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZ2xvc3NhcnlUYWI6ICdnbG9zc2FyeScgfCAnd29ybGRzJyA9ICdnbG9zc2FyeSc7XG4gIHByaXZhdGUgbGFzdFBvcHVwSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSByZWZzXG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpdGxlQmVzdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVG9wSHVkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCb3R0b21Eb2NrITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTaGlmdEJhZGdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQcm9ncmVzc1RleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFByb2dyZXNzRmlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU2NvcmVWYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0cmVha1ZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTGl2ZXNXcmFwITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNdXRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQYXVzZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsT3B0aWNhbEJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsUmFkYXJCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlbGllZkJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsU2Vuc29yQ2x1ZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHV0b3JpYWxTdHJpcCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVG9hc3QhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBvcHVwTW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbERlZHVjdGlvbk1vZGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHbG9zc2FyeU1vZGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxFbmRNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUGF1c2VNb2RhbCE6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGdhbWU6IE9yYml0YWxUZXJyYWluR2FtZSkge1xuICAgIHRoaXMuZ2FtZSA9IGdhbWU7XG4gICAgdGhpcy5pc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5jYWNoZUVsZW1lbnRzKCk7XG4gICAgdGhpcy5idWlsZEdhdGVCdXR0b25zKCk7XG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLmJpbmRHYW1lRXZlbnRzKCk7XG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2FjaGVFbGVtZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBxID0gPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZykgPT5cbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSBhcyBUO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkgPSBxKCd0aXRsZU92ZXJsYXknKTtcbiAgICB0aGlzLmVsVGl0bGVCZXN0ID0gcSgndGl0bGVCZXN0U2NvcmUnKTtcbiAgICB0aGlzLmVsVG9wSHVkID0gcSgndG9wSHVkJyk7XG4gICAgdGhpcy5lbEJvdHRvbURvY2sgPSBxKCdib3R0b21Eb2NrJyk7XG4gICAgdGhpcy5lbFNoaWZ0QmFkZ2UgPSBxKCdodWRTaGlmdEJhZGdlJyk7XG4gICAgdGhpcy5lbFByb2dyZXNzVGV4dCA9IHEoJ2h1ZFByb2dyZXNzVGV4dCcpO1xuICAgIHRoaXMuZWxQcm9ncmVzc0ZpbGwgPSBxKCdodWRQcm9ncmVzc0ZpbGwnKTtcbiAgICB0aGlzLmVsU2NvcmVWYWwgPSBxKCdodWRTY29yZVZhbCcpO1xuICAgIHRoaXMuZWxTdHJlYWtWYWwgPSBxKCdodWRTdHJlYWtWYWwnKTtcbiAgICB0aGlzLmVsTGl2ZXNXcmFwID0gcSgnaHVkTGl2ZXNXcmFwJyk7XG4gICAgdGhpcy5lbE11dGVCdG4gPSBxKCdidG5NdXRlJyk7XG4gICAgdGhpcy5lbFBhdXNlQnRuID0gcSgnYnRuUGF1c2UnKTtcbiAgICB0aGlzLmVsT3B0aWNhbEJ0biA9IHEoJ2J0bk9wdGljYWwnKTtcbiAgICB0aGlzLmVsUmFkYXJCdG4gPSBxKCdidG5SYWRhcicpO1xuICAgIHRoaXMuZWxSZWxpZWZCdG4gPSBxKCdidG5SZWxpZWYnKTtcbiAgICB0aGlzLmVsU2Vuc29yQ2x1ZSA9IHEoJ3NlbnNvckNsdWVUZXh0Jyk7XG4gICAgdGhpcy5lbFR1dG9yaWFsU3RyaXAgPSBxKCd0dXRvcmlhbFN0cmlwJyk7XG4gICAgdGhpcy5lbFRvYXN0ID0gcSgnZmVlZGJhY2tUb2FzdCcpO1xuICAgIHRoaXMuZWxQb3B1cE1vZGFsID0gcSgncG9wdXBNb2RhbCcpO1xuICAgIHRoaXMuZWxEZWR1Y3Rpb25Nb2RhbCA9IHEoJ2RlZHVjdGlvbk1vZGFsJyk7XG4gICAgdGhpcy5lbEdsb3NzYXJ5TW9kYWwgPSBxKCdnbG9zc2FyeU1vZGFsJyk7XG4gICAgdGhpcy5lbEVuZE1vZGFsID0gcSgnZW5kTW9kYWwnKTtcbiAgICB0aGlzLmVsUGF1c2VNb2RhbCA9IHEoJ3BhdXNlTW9kYWwnKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHYXRlQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdGVzR3JpZCcpO1xuICAgIGlmICghZ3JpZCkgcmV0dXJuO1xuICAgIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgU0NVTFBUT1JfT1JERVIuZm9yRWFjaCgoc2MpID0+IHtcbiAgICAgIGNvbnN0IG1ldGEgPSBTQ1VMUFRPUlNbc2NdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBnYXRlLWJ0biBnYXRlLSR7c2N9YDtcbiAgICAgIGJ0bi5kYXRhc2V0LnNjdWxwdG9yID0gc2M7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tZ2F0ZS1jb2xvcicsIG1ldGEuY29sb3IpO1xuICAgICAgYnRuLnN0eWxlLnNldFByb3BlcnR5KCctLWdhdGUtdGludCcsIG1ldGEuYmdUaW50KTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F0ZS1pY29uXCI+JHtTQ1VMUFRPUl9TVkdbc2NdfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXRlLWNvcHlcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdhdGUtbGFiZWxcIj4ke21ldGEubGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2F0ZS1oaW50XCI+JHttZXRhLnNob3J0SGludH08L3NwYW4+XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJnYXRlLWtleVwiPiR7dGhpcy5pc0NvYXJzZSA/ICdUQVAnIDogbWV0YS5rZXlIaW50fTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZ2FtZS5zb3J0QWN0aXZlVGlsZShzYyk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdnYXRlLXB1bHNlJyk7XG4gICAgICAgIHZvaWQgYnRuLm9mZnNldFdpZHRoO1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnZ2F0ZS1wdWxzZScpO1xuICAgICAgfSk7XG4gICAgICBncmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuU3RhcnRTaGlmdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS5zdGFydEdhbWUoZmFsc2UpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5UaXRsZUdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5nYW1lLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5IdWRHbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5nYW1lLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24obXV0ZWQpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxQYXVzZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5nYW1lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIGlmIChzdC5pc1BhdXNlZCkgdGhpcy5nYW1lLnJlc3VtZSgpO1xuICAgICAgZWxzZSB0aGlzLmdhbWUucGF1c2UoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuUmVzdW1lR2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS5yZXN1bWUoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuUmVzdGFydEZyb21QYXVzZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS5zdGFydEdhbWUodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsT3B0aWNhbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS5zZXRTZW5zb3JNb2RlKCdvcHRpY2FsJyk7XG4gICAgfSk7XG4gICAgdGhpcy5lbFJhZGFyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5nYW1lLnNldFNlbnNvck1vZGUoJ3JhZGFyJyk7XG4gICAgfSk7XG4gICAgdGhpcy5lbFJlbGllZkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS50b2dnbGVSZWxpZWZTY2FubmVyKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuQ2xvc2VHbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS5jbG9zZUdsb3NzYXJ5KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYkdsb3NzYXJ5VGVybXMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdsb3NzYXJ5VGFiID0gJ2dsb3NzYXJ5JztcbiAgICAgIHRoaXMucmVuZGVyR2xvc3NhcnlDb250ZW50KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYkdsb3NzYXJ5V29ybGRzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5nbG9zc2FyeVRhYiA9ICd3b3JsZHMnO1xuICAgICAgdGhpcy5yZW5kZXJHbG9zc2FyeUNvbnRlbnQoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5QbGF5QWdhaW4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdhbWUuc3RhcnRHYW1lKHRydWUpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5FbmRHbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEdhbWVFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc3RhdGUpID0+IHRoaXMuc3luY1N0YXRlKHN0YXRlKSk7XG4gICAgdGhpcy5nYW1lLm9uKCdmZWVkYmFja1RvYXN0JywgKHBheWxvYWQpID0+IHRoaXMuc2hvd1RvYXN0KHBheWxvYWQpKTtcbiAgICB0aGlzLmdhbWUub24oJ2RlZHVjdGlvblJlYWR5JywgKHBheWxvYWQpID0+IHRoaXMucmVuZGVyRGVkdWN0aW9uTW9kYWwocGF5bG9hZCkpO1xuICAgIHRoaXMuZ2FtZS5vbignZGVkdWN0aW9uUmVzdWx0JywgKHBheWxvYWQpID0+IHRoaXMucmVuZGVyRGVkdWN0aW9uUmVzdWx0KHBheWxvYWQpKTtcbiAgICB0aGlzLmdhbWUub24oJ2dsb3NzYXJ5VG9nZ2xlJywgKG9wZW4pID0+IHtcbiAgICAgIGlmIChvcGVuKSB7XG4gICAgICAgIHRoaXMucmVuZGVyR2xvc3NhcnlDb250ZW50KCk7XG4gICAgICAgIHRoaXMuZWxHbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbEdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuZ2FtZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICghdGhpcy5lbEdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIHRoaXMuZ2FtZS5jbG9zZUdsb3NzYXJ5KCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmIChzdC5hY3RpdmVQb3B1cCkge1xuICAgICAgICAgIHRoaXMuZ2FtZS5kaXNtaXNzUG9wdXAoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHN0LnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgaWYgKHN0LmlzUGF1c2VkKSB0aGlzLmdhbWUucmVzdW1lKCk7XG4gICAgICAgICAgZWxzZSB0aGlzLmdhbWUucGF1c2UoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzdC5hY3RpdmVQb3B1cCAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmdhbWUuZGlzbWlzc1BvcHVwKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHN0LnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmdhbWUuc3RhcnRHYW1lKGZhbHNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc3Quc2NyZWVuICE9PSAncGxheWluZycgfHwgc3QuaXNQYXVzZWQgfHwgc3QuYWN0aXZlUG9wdXApIHJldHVybjtcblxuICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuZ2FtZS5zb3J0QWN0aXZlVGlsZSgnaW1wYWN0cycpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5nYW1lLnNvcnRBY3RpdmVUaWxlKCd2b2xjYW5pc20nKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHRoaXMuZ2FtZS5zb3J0QWN0aXZlVGlsZSgndGVjdG9uaWNzJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSB0aGlzLmdhbWUuc29ydEFjdGl2ZVRpbGUoJ2Vyb3Npb24nKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnbycgfHwgZS5rZXkgPT09ICdPJykgdGhpcy5nYW1lLnNldFNlbnNvck1vZGUoJ29wdGljYWwnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykgdGhpcy5nYW1lLnNldFNlbnNvck1vZGUoJ3JhZGFyJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ2UnIHx8IGUua2V5ID09PSAnRScpIHRoaXMuZ2FtZS50b2dnbGVSZWxpZWZTY2FubmVyKCk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ2cnIHx8IGUua2V5ID09PSAnRycpIHRoaXMuZ2FtZS5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmVsTXV0ZUJ0bi5pbm5lckhUTUwgPSBtdXRlZFxuICAgICAgPyBgPHN2ZyB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMThcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCIvPjxsaW5lIHgxPVwiMjNcIiB5MT1cIjlcIiB4Mj1cIjE3XCIgeTI9XCIxNVwiLz48bGluZSB4MT1cIjE3XCIgeTE9XCI5XCIgeDI9XCIyM1wiIHkyPVwiMTVcIi8+PC9zdmc+YFxuICAgICAgOiBgPHN2ZyB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMThcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCIvPjxwYXRoIGQ9XCJNMTUuNTQgOC40NmE1IDUgMCAwIDEgMCA3LjA3XCIvPjxwYXRoIGQ9XCJNMTkuMDcgNC45M2ExMCAxMCAwIDAgMSAwIDE0LjE0XCIvPjwvc3ZnPmA7XG4gICAgdGhpcy5lbE11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgbXV0ZWQgPyAnVW5tdXRlIGF1ZGlvJyA6ICdNdXRlIGF1ZGlvJyk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNTdGF0ZShzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSBvdmVybGF5IHZpc2liaWxpdHlcbiAgICBjb25zdCBvblRpdGxlID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIW9uVGl0bGUpO1xuICAgIHRoaXMuZWxUb3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgb25UaXRsZSk7XG4gICAgdGhpcy5lbEJvdHRvbURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpO1xuXG4gICAgdGhpcy5lbFRpdGxlQmVzdC50ZXh0Q29udGVudCA9XG4gICAgICBzdGF0ZS5oaWdoU2NvcmUgPiAwID8gYEJFU1QgU0NPUkU6ICR7c3RhdGUuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9YCA6ICc4IFNPTEFSIFNZU1RFTSBXT1JMRFMnO1xuXG4gICAgLy8gVG9wIEhVRCB2YWx1ZXNcbiAgICB0aGlzLmVsU2hpZnRCYWRnZS50ZXh0Q29udGVudCA9IGBTSElGVCAke3N0YXRlLnNoaWZ0SW5kZXggKyAxfS8ke3N0YXRlLnRvdGFsU2hpZnRzfSBcdTIwMjIgTVlTVEVSWSBXT1JMRGA7XG4gICAgdGhpcy5lbFByb2dyZXNzVGV4dC50ZXh0Q29udGVudCA9IGAke3N0YXRlLnRpbGVzU29ydGVkSW5TaGlmdH0vJHtzdGF0ZS50aWxlc1JlcXVpcmVkSW5TaGlmdH0gVElMRVNgO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKFxuICAgICAgMTAwLFxuICAgICAgTWF0aC5yb3VuZCgoc3RhdGUudGlsZXNTb3J0ZWRJblNoaWZ0IC8gTWF0aC5tYXgoMSwgc3RhdGUudGlsZXNSZXF1aXJlZEluU2hpZnQpKSAqIDEwMClcbiAgICApO1xuICAgIHRoaXMuZWxQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgICB0aGlzLmVsU2NvcmVWYWwudGV4dENvbnRlbnQgPSBzdGF0ZS5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMuZWxTdHJlYWtWYWwudGV4dENvbnRlbnQgPSBzdGF0ZS5zdHJlYWsgPiAxID8gYFx1MDBENyR7c3RhdGUuc3RyZWFrfWAgOiAnXHUyMDE0JztcblxuICAgIC8vIFNoaWVsZCBpbnRlZ3JpdHkgaGVhcnRzXG4gICAgdGhpcy5lbExpdmVzV3JhcC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YXRlLm1heExpdmVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHBpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHBpcC5jbGFzc05hbWUgPSBpIDwgc3RhdGUubGl2ZXMgPyAnbGlmZS1waXAgYWN0aXZlJyA6ICdsaWZlLXBpcCBsb3N0JztcbiAgICAgIHBpcC50ZXh0Q29udGVudCA9ICdcdTI1QzYnO1xuICAgICAgdGhpcy5lbExpdmVzV3JhcC5hcHBlbmRDaGlsZChwaXApO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlTXV0ZUljb24odGhpcy5nYW1lLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICAvLyBTZW5zb3IgdG9vbCBidXR0b25zXG4gICAgdGhpcy5lbE9wdGljYWxCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUuc2Vuc29yTW9kZSA9PT0gJ29wdGljYWwnKTtcbiAgICB0aGlzLmVsUmFkYXJCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUuc2Vuc29yTW9kZSA9PT0gJ3JhZGFyJyk7XG4gICAgdGhpcy5lbFJhZGFyQnRuLmRpc2FibGVkID0gIXN0YXRlLnJhZGFyVW5sb2NrZWQ7XG4gICAgdGhpcy5lbFJhZGFyQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFzdGF0ZS5yYWRhclVubG9ja2VkKTtcblxuICAgIGNvbnN0IHdvcmxkID0gdGhpcy5nYW1lLmdldEN1cnJlbnRXb3JsZCgpO1xuICAgIGNvbnN0IG5lZWRzUmFkYXIgPSB3b3JsZC5jbG91ZE9ic2N1cmVkICYmIHN0YXRlLnNlbnNvck1vZGUgPT09ICdvcHRpY2FsJyAmJiBzdGF0ZS5yYWRhclVubG9ja2VkO1xuICAgIHRoaXMuZWxSYWRhckJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhdHRlbnRpb24nLCBuZWVkc1JhZGFyKTtcblxuICAgIHRoaXMuZWxSZWxpZWZCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUucmVsaWVmQWN0aXZlKTtcbiAgICB0aGlzLmVsUmVsaWVmQnRuLmRpc2FibGVkID0gIXN0YXRlLnJlbGllZlVubG9ja2VkO1xuICAgIHRoaXMuZWxSZWxpZWZCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgIXN0YXRlLnJlbGllZlVubG9ja2VkKTtcblxuICAgIC8vIExpdmUgc2Vuc29yIHRlbGVtZXRyeSBjbHVlXG4gICAgdGhpcy5lbFNlbnNvckNsdWUudGV4dENvbnRlbnQgPSBgU1VSRkFDRTogJHt3b3JsZC5tYXRlcmlhbH0gIFx1MjAyMiAgQVRNTzogJHt3b3JsZC5hdG1vc3BoZXJlfWA7XG5cbiAgICAvLyBUdXRvcmlhbCBpbmxpbmUgaGludCBiYW5uZXJcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgc3RhdGUudHV0b3JpYWxTdGVwID4gMCAmJiAhc3RhdGUuYWN0aXZlUG9wdXApIHtcbiAgICAgIHRoaXMuZWxUdXRvcmlhbFN0cmlwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3Qgc2MgPSBzdGF0ZS5wbGF5ZXIuYWN0aXZlVGlsZVNjdWxwdG9yO1xuICAgICAgaWYgKHN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiBzYykge1xuICAgICAgICBjb25zdCBtZXRhID0gU0NVTFBUT1JTW3NjXTtcbiAgICAgICAgdGhpcy5lbFR1dG9yaWFsU3RyaXAuaW5uZXJIVE1MID0gYDxzdHJvbmc+VFVUT1JJQUw6PC9zdHJvbmc+IExvb2sgYXQgdGhlIGhpZ2hsaWdodGVkIHRpbGVcdTIwMTRzb3J0IGl0IGludG8gPHNwYW4gc3R5bGU9XCJjb2xvcjoke21ldGEuY29sb3J9O2ZvbnQtd2VpZ2h0OjcwMFwiPiR7bWV0YS5sYWJlbC50b1VwcGVyQ2FzZSgpfTwvc3Bhbj4gKCR7dGhpcy5pc0NvYXJzZSA/ICd0YXAgdGhlIGdhdGUgYmVsb3cgb3IgZHJhZyB0aGUgdGlsZSBkb3duJyA6IGBwcmVzcyBbJHttZXRhLmtleUhpbnR9XSBvciBjbGljayAke21ldGEubGFiZWx9YH0pLmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmVsVHV0b3JpYWxTdHJpcC5pbm5lckhUTUwgPSBgPHN0cm9uZz5UVVRPUklBTDo8L3N0cm9uZz4gR3JlYXQgd29yayEgU29ydCB0aGUgcmVtYWluaW5nIHRpbGVzIHRvIGdhdGhlciBjbHVlcyBhbmQgZGVkdWNlIHRoaXMgTXlzdGVyeSBXb3JsZC5gO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsVHV0b3JpYWxTdHJpcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBDb25jZXB0IFBvcHVwIE1vZGFsXG4gICAgaWYgKHN0YXRlLmFjdGl2ZVBvcHVwKSB7XG4gICAgICBpZiAodGhpcy5sYXN0UG9wdXBJZCAhPT0gc3RhdGUuYWN0aXZlUG9wdXAuaWQpIHtcbiAgICAgICAgdGhpcy5sYXN0UG9wdXBJZCA9IHN0YXRlLmFjdGl2ZVBvcHVwLmlkO1xuICAgICAgICB0aGlzLnJlbmRlckNvbmNlcHRQb3B1cChzdGF0ZS5hY3RpdmVQb3B1cCwgc3RhdGUudHV0b3JpYWxTdGVwID4gMCk7XG4gICAgICB9XG4gICAgICB0aGlzLmVsUG9wdXBNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYXN0UG9wdXBJZCA9IG51bGw7XG4gICAgICB0aGlzLmVsUG9wdXBNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBQYXVzZSBtb2RhbFxuICAgIHRoaXMuZWxQYXVzZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoXG4gICAgICAnaGlkZGVuJyxcbiAgICAgICEoc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgc3RhdGUuaXNQYXVzZWQgJiYgIXN0YXRlLmFjdGl2ZVBvcHVwKVxuICAgICk7XG5cbiAgICAvLyBEZWR1Y3Rpb24gbW9kYWwgdmlzaWJpbGl0eVxuICAgIHRoaXMuZWxEZWR1Y3Rpb25Nb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICdkZWR1Y3Rpb24nKTtcblxuICAgIC8vIEVuZCAvIFZpY3RvcnkgbW9kYWxcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnJlbmRlckVuZE1vZGFsKHN0YXRlKTtcbiAgICAgIHRoaXMuZWxFbmRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29uY2VwdFBvcHVwKHBvcHVwOiBDb25jZXB0UG9wdXAsIGlzVHV0b3JpYWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB2b2NhYkh0bWwgPVxuICAgICAgcG9wdXAudm9jYWJUZXJtICYmIHBvcHVwLnZvY2FiRGVmXG4gICAgICAgID8gYDxkaXYgY2xhc3M9XCJ2b2NhYi1ib3hcIj5cbiAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9jYWItbGFiZWxcIj5GSUVMRCBHVUlERSBWT0NBQlVMQVJZIFx1MjAyMiAke3BvcHVwLnZvY2FiVGVybX08L2Rpdj5cbiAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9jYWItZGVmXCI+JHtwb3B1cC52b2NhYkRlZn08L2Rpdj5cbiAgICAgICAgICAgPC9kaXY+YFxuICAgICAgICA6ICcnO1xuXG4gICAgdGhpcy5lbFBvcHVwTW9kYWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmQgY29uY2VwdC1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPiR7cG9wdXAuYmFkZ2V9PC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtwb3B1cC50aXRsZX08L2gyPlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke3BvcHVwLmJvZHl9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGlwXCI+PHN0cm9uZz5USVA6PC9zdHJvbmc+ICR7cG9wdXAudGlwfTwvZGl2PlxuICAgICAgICAke3ZvY2FiSHRtbH1cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICAke2lzVHV0b3JpYWwgPyAnPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgaWQ9XCJidG5Ta2lwVHV0b3JpYWxcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIj5Ta2lwIFR1dG9yaWFsPC9idXR0b24+JyA6ICcnfVxuICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGlkPVwiYnRuRGlzbWlzc1BvcHVwXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiPkdvdCBJdCBcdTIwMTQgQ29udGludWUgXHUyNUI4PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5EaXNtaXNzUG9wdXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdhbWUuZGlzbWlzc1BvcHVwKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0blNraXBUdXRvcmlhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2FtZS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KHBheWxvYWQ6IHtcbiAgICBraW5kOiAnY29ycmVjdCcgfCAnd3JvbmcnIHwgJ2luZm8nO1xuICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgZGV0YWlsOiBzdHJpbmc7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmVsVG9hc3QuY2xhc3NOYW1lID0gYGZlZWRiYWNrLXRvYXN0IHRvYXN0LSR7cGF5bG9hZC5raW5kfWA7XG4gICAgdGhpcy5lbFRvYXN0LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0b2FzdC10aXRsZVwiPiR7cGF5bG9hZC50aXRsZX08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0b2FzdC1kZXRhaWxcIj4ke3BheWxvYWQuZGV0YWlsfTwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5lbFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgcGF5bG9hZC5raW5kID09PSAnd3JvbmcnID8gNDIwMCA6IDI0MDApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEZWR1Y3Rpb25Nb2RhbChwYXlsb2FkOiB7XG4gICAgd29ybGQ6IFdvcmxkU3BlYztcbiAgICBjYW5kaWRhdGVzOiBXb3JsZFNwZWNbXTtcbiAgICBldmlkZW5jZTogU2hpZnRFdmlkZW5jZTtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IHsgY2FuZGlkYXRlcywgZXZpZGVuY2UgfSA9IHBheWxvYWQ7XG4gICAgY29uc3QgYmFyc0h0bWwgPSBTQ1VMUFRPUl9PUkRFUi5tYXAoKHNjKSA9PiB7XG4gICAgICBjb25zdCBtID0gU0NVTFBUT1JTW3NjXTtcbiAgICAgIGNvbnN0IGNvdW50ID0gZXZpZGVuY2UuY291bnRzW3NjXTtcbiAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJldi1jaGlwXCIgc3R5bGU9XCJib3JkZXItY29sb3I6JHttLmNvbG9yfTtjb2xvcjoke20uY29sb3J9XCI+JHttLmxhYmVsfTogPHN0cm9uZz4ke2NvdW50fTwvc3Ryb25nPjwvc3Bhbj5gO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgY2FyZHNIdG1sID0gY2FuZGlkYXRlc1xuICAgICAgLm1hcChcbiAgICAgICAgKGMpID0+IGBcbiAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwid29ybGQtY2hvaWNlLWJ0blwiIGRhdGEtd29ybGQ9XCIke2MuaWR9XCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwicGxhbmV0LW9yYlwiIHN0eWxlPVwiYmFja2dyb3VuZDpyYWRpYWwtZ3JhZGllbnQoY2lyY2xlIGF0IDMyJSAzMiUsICR7Yy5wbGFuZXRDb2xvcn0sICR7Yy5wbGFuZXRCYW5kfSA3MCUsICMwZjE3MmEpXCI+PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cIndvcmxkLWNob2ljZS1pbmZvXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3b3JsZC1jaG9pY2UtbmFtZVwiPiR7Yy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIndvcmxkLWNob2ljZS1tZXRhXCI+JHtjLm1hdGVyaWFsfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIndvcmxkLWNob2ljZS1jbHVlXCI+JHtjLnRhZ2xpbmV9PC9zcGFuPlxuICAgICAgICA8L3NwYW4+XG4gICAgICA8L2J1dHRvbj5cbiAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLmVsRGVkdWN0aW9uTW9kYWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmQgZGVkdWN0aW9uLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+U0hJRlQgQ09NUExFVEUgXHUyMDIyIE1ZU1RFUlkgV09STEQgREVEVUNUSU9OPC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+V2hpY2ggU29sYXIgU3lzdGVtIFdvcmxkIERpZCBZb3UgTWFwPzwvaDI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJldmlkZW5jZS1wYW5lbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJldi1yb3dcIj48c3Ryb25nPlN1cmZhY2U6PC9zdHJvbmc+ICR7ZXZpZGVuY2UubWF0ZXJpYWx9ICZuYnNwO3wmbmJzcDsgPHN0cm9uZz5BdG1vc3BoZXJlOjwvc3Ryb25nPiAke2V2aWRlbmNlLmF0bW9zcGhlcmV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImV2LWNoaXBzXCI+JHtiYXJzSHRtbH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ3b3JsZC1jaG9pY2UtZ3JpZFwiPiR7Y2FyZHNIdG1sfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuZWxEZWR1Y3Rpb25Nb2RhbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLndvcmxkLWNob2ljZS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3Qgd2lkID0gYnRuLmRhdGFzZXQud29ybGQgYXMgV29ybGRTcGVjWydpZCddO1xuICAgICAgICB0aGlzLmdhbWUuc2VsZWN0V29ybGREZWR1Y3Rpb24od2lkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEZWR1Y3Rpb25SZXN1bHQocGF5bG9hZDoge1xuICAgIGNvcnJlY3Q6IGJvb2xlYW47XG4gICAgY2hvc2VuOiBXb3JsZFNwZWM7XG4gICAgYWN0dWFsOiBXb3JsZFNwZWM7XG4gICAgYm9udXM6IG51bWJlcjtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IHsgY29ycmVjdCwgYWN0dWFsLCBib251cyB9ID0gcGF5bG9hZDtcbiAgICBjb25zdCBpc0xhc3QgPSBhY3R1YWwuc2hpZnROdW1iZXIgPj0gV09STERTLmxlbmd0aDtcblxuICAgIHRoaXMuZWxEZWR1Y3Rpb25Nb2RhbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCBkZWR1Y3Rpb24tY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2UgJHtjb3JyZWN0ID8gJ2JhZGdlLWdvb2QnIDogJ2JhZGdlLXdhcm4nfVwiPlxuICAgICAgICAgICR7Y29ycmVjdCA/IGBcdTI3MTMgV09STEQgREVDT0RFRCAgKyR7Ym9udXN9IFBUU2AgOiBgV09STEQgSURFTlRJRklFRCAgKyR7Ym9udXN9IFBUU2B9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmV2ZWFsLWhlYWRlclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGxhbmV0LW9yYiBvcmItbGdcIiBzdHlsZT1cImJhY2tncm91bmQ6cmFkaWFsLWdyYWRpZW50KGNpcmNsZSBhdCAzMiUgMzIlLCAke2FjdHVhbC5wbGFuZXRDb2xvcn0sICR7YWN0dWFsLnBsYW5ldEJhbmR9IDcwJSwgIzBmMTcyYSlcIj48L3NwYW4+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCIgc3R5bGU9XCJtYXJnaW46MFwiPiR7YWN0dWFsLm5hbWV9PC9oMj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXZlYWwtdGFnbGluZVwiPiR7YWN0dWFsLnRhZ2xpbmV9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2FjdHVhbC5kZWR1Y3Rpb25DbHVlfTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi1sYWJlbFwiPlJFQUwtV09STEQgUExBTkVUQVJZIFNDSUVOQ0U8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidm9jYWItZGVmXCI+JHthY3R1YWwucmVhbFdvcmxkRmFjdH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgaWQ9XCJidG5OZXh0U2hpZnRcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCI+XG4gICAgICAgICAgICAke2lzTGFzdCA/ICdGaW5pc2ggRXhwZWRpdGlvbiBcdTI1QjgnIDogYExhdW5jaCBTaGlmdCAke2FjdHVhbC5zaGlmdE51bWJlciArIDF9IFx1MjVCOGB9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5OZXh0U2hpZnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdhbWUuYWR2YW5jZVRvTmV4dFNoaWZ0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdsb3NzYXJ5Q29udGVudCgpOiB2b2lkIHtcbiAgICBjb25zdCBib2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5Qm9keScpO1xuICAgIGNvbnN0IHRhYlRlcm1zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYkdsb3NzYXJ5VGVybXMnKTtcbiAgICBjb25zdCB0YWJXb3JsZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiR2xvc3NhcnlXb3JsZHMnKTtcbiAgICBpZiAoIWJvZHkgfHwgIXRhYlRlcm1zIHx8ICF0YWJXb3JsZHMpIHJldHVybjtcblxuICAgIHRhYlRlcm1zLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuZ2xvc3NhcnlUYWIgPT09ICdnbG9zc2FyeScpO1xuICAgIHRhYldvcmxkcy5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLmdsb3NzYXJ5VGFiID09PSAnd29ybGRzJyk7XG5cbiAgICBpZiAodGhpcy5nbG9zc2FyeVRhYiA9PT0gJ2dsb3NzYXJ5Jykge1xuICAgICAgYm9keS5pbm5lckhUTUwgPSBHTE9TU0FSWV9FTlRSSUVTLm1hcCgoZykgPT4ge1xuICAgICAgICBjb25zdCBiYWRnZUNvbG9yID1cbiAgICAgICAgICBnLnNjdWxwdG9yID09PSAndG9vbCcgPyAnIzM4YmRmOCcgOiBTQ1VMUFRPUlNbZy5zY3VscHRvcl0uY29sb3I7XG4gICAgICAgIGNvbnN0IGJhZGdlTGFiZWwgPVxuICAgICAgICAgIGcuc2N1bHB0b3IgPT09ICd0b29sJyA/ICdJTlNUUlVNRU5UJyA6IFNDVUxQVE9SU1tnLnNjdWxwdG9yXS5sYWJlbC50b1VwcGVyQ2FzZSgpO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbS1oZWFkXCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+JHtnLnRlcm19PC9zdHJvbmc+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktdGFnXCIgc3R5bGU9XCJjb2xvcjoke2JhZGdlQ29sb3J9O2JvcmRlci1jb2xvcjoke2JhZGdlQ29sb3J9XCI+JHtiYWRnZUxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2cuZGVmaW5pdGlvbn08L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZXhcIj48ZW0+RXhhbXBsZTo8L2VtPiAke2cuZXhhbXBsZX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pLmpvaW4oJycpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBkaXNjb3ZlcmVkID0gbmV3IFNldCh0aGlzLmdhbWUuZ2V0RGlzY292ZXJlZFdvcmxkcygpKTtcbiAgICAgIGJvZHkuaW5uZXJIVE1MID0gV09STERTLm1hcCgodykgPT4ge1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IGRpc2NvdmVyZWQuaGFzKHcuaWQpO1xuICAgICAgICBjb25zdCBzY3VscHRzID0gdy5kb21pbmFudFNjdWxwdG9yc1xuICAgICAgICAgIC5tYXAoKHMpID0+IFNDVUxQVE9SU1tzXS5sYWJlbClcbiAgICAgICAgICAuam9pbignIFx1MjAyMiAnKTtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbSAke3VubG9ja2VkID8gJycgOiAnd29ybGQtbG9ja2VkJ31cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtLWhlYWRcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3b3JsZC1yb3ctdGl0bGVcIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBsYW5ldC1vcmIgb3JiLXNtXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOnJhZGlhbC1ncmFkaWVudChjaXJjbGUgYXQgMzIlIDMyJSwgJHt3LnBsYW5ldENvbG9yfSwgJHt3LnBsYW5ldEJhbmR9IDcwJSwgIzBmMTcyYSlcIj48L3NwYW4+XG4gICAgICAgICAgICAgICAgPHN0cm9uZz5TaGlmdCAke3cuc2hpZnROdW1iZXJ9OiAke3VubG9ja2VkID8gdy5uYW1lIDogJ1VuZGlzY292ZXJlZCBXb3JsZCd9PC9zdHJvbmc+XG4gICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10YWdcIj4ke3VubG9ja2VkID8gJ0RFQ09ERUQnIDogJ0xPQ0tFRCd9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7dW5sb2NrZWQgPyB3LmRlZHVjdGlvbkNsdWUgOiAnQ29tcGxldGUgdGhpcyBvcmJpdGFsIHNoaWZ0IHRvIHVubG9jayBmdWxsIHBsYW5ldGFyeSB0ZWxlbWV0cnkuJ308L3A+XG4gICAgICAgICAgICAke3VubG9ja2VkID8gYDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1leFwiPjxzdHJvbmc+RG9taW5hbnQgU2N1bHB0b3JzOjwvc3Ryb25nPiAke3NjdWxwdHN9ICZuYnNwO3wmbmJzcDsgPHN0cm9uZz5TdXJmYWNlOjwvc3Ryb25nPiAke3cubWF0ZXJpYWx9PC9kaXY+YCA6ICcnfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSkuam9pbignJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbmRNb2RhbChzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1ZpY3RvcnkgPSBzdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5JztcbiAgICBjb25zdCBhY2MgPVxuICAgICAgc3RhdGUudG90YWxBdHRlbXB0cyA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKChzdGF0ZS5jb3JyZWN0Q291bnQgLyBzdGF0ZS50b3RhbEF0dGVtcHRzKSAqIDEwMClcbiAgICAgICAgOiAwO1xuICAgIGNvbnN0IHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kTW9kYWxUaXRsZScpO1xuICAgIGNvbnN0IGJhZGdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kTW9kYWxCYWRnZScpO1xuICAgIGNvbnN0IHN0YXRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kTW9kYWxTdGF0cycpO1xuICAgIGlmICh0aXRsZUVsKSB7XG4gICAgICB0aXRsZUVsLnRleHRDb250ZW50ID0gaXNWaWN0b3J5XG4gICAgICAgID8gJ1NvbGFyIFN5c3RlbSBTdXJ2ZXkgQ29tcGxldGUhJ1xuICAgICAgICA6ICdPcmJpdGFsIFNoaWZ0IEVuZGVkJztcbiAgICB9XG4gICAgaWYgKGJhZGdlRWwpIHtcbiAgICAgIGJhZGdlRWwudGV4dENvbnRlbnQgPSBpc1ZpY3RvcnlcbiAgICAgICAgPyAnQUxMIDggV09STERTIERFQ09ERUQnXG4gICAgICAgIDogYFJFQUNIRUQgU0hJRlQgJHtzdGF0ZS5zaGlmdEluZGV4ICsgMX0gT0YgJHtzdGF0ZS50b3RhbFNoaWZ0c31gO1xuICAgIH1cbiAgICBpZiAoc3RhdHNFbCkge1xuICAgICAgc3RhdHNFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48c3BhbiBjbGFzcz1cInN0YXQta1wiPlNDT1JFPC9zcGFuPjxzcGFuIGNsYXNzPVwic3RhdC12XCI+JHtzdGF0ZS5zY29yZS50b0xvY2FsZVN0cmluZygpfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtdGlsZVwiPjxzcGFuIGNsYXNzPVwic3RhdC1rXCI+QkVTVDwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtdlwiPiR7c3RhdGUuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9PC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC10aWxlXCI+PHNwYW4gY2xhc3M9XCJzdGF0LWtcIj5BQ0NVUkFDWTwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtdlwiPiR7YWNjfSU8L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXRpbGVcIj48c3BhbiBjbGFzcz1cInN0YXQta1wiPkJFU1QgU1RSRUFLPC9zcGFuPjxzcGFuIGNsYXNzPVwic3RhdC12XCI+XHUwMEQ3JHtzdGF0ZS5iZXN0U3RyZWFrfTwvc3Bhbj48L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgT3JiaXRhbFRlcnJhaW5HYW1lIH0gZnJvbSAnLi9lbmdpbmUvZ2FtZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9odWQnO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBpZiBmb250cyBBUEkgaXMgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lQ2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBpZiAoIWNhbnZhcykge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZ2FtZUNhbnZhcyBlbGVtZW50Jyk7XG4gIH1cblxuICBjb25zdCBnYW1lID0gbmV3IE9yYml0YWxUZXJyYWluR2FtZShjYW52YXMpO1xuICBuZXcgSHVkQ29udHJvbGxlcihnYW1lKTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGdhbWUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgZ2FtZS5zaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUucGF1c2UoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUucmVzdW1lKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoc2tpcFR1dG9yaWFsPzogYm9vbGVhbikge1xuICAgICAgZ2FtZS5zdGFydEdhbWUoc2tpcFR1dG9yaWFsKTtcbiAgICB9LFxuICAgIHNvcnRBY3RpdmVUaWxlKHNjdWxwdG9yKSB7XG4gICAgICByZXR1cm4gZ2FtZS5zb3J0QWN0aXZlVGlsZShzY3VscHRvcik7XG4gICAgfSxcbiAgICBzZWxlY3RXb3JsZERlZHVjdGlvbih3b3JsZElkKSB7XG4gICAgICByZXR1cm4gZ2FtZS5zZWxlY3RXb3JsZERlZHVjdGlvbih3b3JsZElkKTtcbiAgICB9LFxuICAgIHNldFNlbnNvck1vZGUobW9kZSkge1xuICAgICAgZ2FtZS5zZXRTZW5zb3JNb2RlKG1vZGUpO1xuICAgIH0sXG4gICAgdG9nZ2xlUmVsaWVmU2Nhbm5lcigpIHtcbiAgICAgIGdhbWUudG9nZ2xlUmVsaWVmU2Nhbm5lcigpO1xuICAgIH0sXG4gICAgZGlzbWlzc1BvcHVwKCkge1xuICAgICAgZ2FtZS5kaXNtaXNzUG9wdXAoKTtcbiAgICB9LFxuICAgIG9wZW5HbG9zc2FyeSgpIHtcbiAgICAgIGdhbWUub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSxcbiAgICBjbG9zZUdsb3NzYXJ5KCkge1xuICAgICAgZ2FtZS5jbG9zZUdsb3NzYXJ5KCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcblxuICAvLyBIYW5kbGUgV2ViR0wvY2FudmFzIGNvbnRleHQgdGVhcmRvd24gY2xlYW5seVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignYmVmb3JldW5sb2FkJywgKCkgPT4ge1xuICAgIGdhbWUuZGlzcG9zZSgpO1xuICB9KTtcblxuICBhd2FpdCBnYW1lLmluaXQoKTtcbn1cblxuYm9vdHN0cmFwKCkuY2F0Y2goKGVycikgPT4ge1xuICBjb25zb2xlLmVycm9yKCdbT3JiaXRhbFRlcnJhaW5Tb3J0ZXJdIEJvb3QgZXJyb3I6JywgZXJyKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMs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a0I7QUFBQSxVQUNsQixPQUFPO0FBQUEsVUFDUCxTQUFTO0FBQUEsVUFDVCxlQUNFO0FBQUEsVUFDRixrQkFBa0IsQ0FBQyxNQUFNLE1BQU0sTUFBTSxLQUFLLEtBQUssTUFBTSxLQUFLLE1BQU0sTUFBTSxLQUFLLE1BQU0sTUFBTSxNQUFNLE1BQU0sTUFBTSxJQUFJO0FBQUEsUUFDL0c7QUFBQSxRQUNBO0FBQUEsVUFDRSxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixtQkFBbUI7QUFBQSxVQUNuQixPQUFPO0FBQUEsVUFDUCxTQUFTO0FBQUEsVUFDVCxlQUNFO0FBQUEsVUFDRixrQkFBa0IsQ0FBQyxNQUFNLE1BQU0sTUFBTSxLQUFLLE1BQU0sTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sS0FBSyxNQUFNLE1BQU0sTUFBTSxJQUFJO0FBQUEsUUFDakg7QUFBQSxRQUNBO0FBQUEsVUFDRSxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixtQkFBbUI7QUFBQSxVQUNuQixPQUFPO0FBQUEsVUFDUCxTQUFTO0FBQUEsVUFDVCxlQUNFO0FBQUEsVUFDRixrQkFBa0IsQ0FBQyxLQUFLLE1BQU0sS0FBSyxNQUFNLEtBQUssTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sS0FBSyxNQUFNLEtBQUssTUFBTSxHQUFHO0FBQUEsUUFDN0c7QUFBQSxRQUNBO0FBQUEsVUFDRSxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixtQkFBbUI7QUFBQSxVQUNuQixPQUFPO0FBQUEsVUFDUCxTQUFTO0FBQUEsVUFDVCxlQUNFO0FBQUEsVUFDRixrQkFBa0IsQ0FBQyxNQUFNLEtBQUssTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sS0FBSyxNQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sS0FBSyxJQUFJO0FBQUEsUUFDaEg7QUFBQSxRQUNBO0FBQUEsVUFDRSxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixPQUFPO0FBQUEsVUFDUCxTQUFTO0FBQUEsVUFDVCxlQUNFO0FBQUEsVUFDRixrQkFBa0IsQ0FBQyxLQUFLLE1BQU0sTUFBTSxNQUFNLE1BQU0sS0FBSyxNQUFNLEtBQUssTUFBTSxNQUFNLE1BQU0sS0FBSyxNQUFNLEtBQUssS0FBSyxHQUFHO0FBQUEsUUFDNUc7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGNBQTBDLE9BQU87QUFBQSxJQUM1RCxPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsRUFBRSxJQUFJLENBQUMsQ0FBQztBQUFBLEVBQzdCO0FBRU8sTUFBTSxpQkFBK0M7QUFBQSxJQUMxRCxrQkFBa0I7QUFBQSxNQUNoQixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsZ0JBQWdCO0FBQUEsTUFDZCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsWUFBWTtBQUFBLE1BQ1YsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLE1BQ0wsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBLHNCQUFzQjtBQUFBLE1BQ3BCLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxJQUNaO0FBQUEsRUFDRjtBQUVPLE1BQU0sbUJBQW9DO0FBQUEsSUFDL0M7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFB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QUksU0FBUztBQUNYLGdCQUFRLFlBQVk7QUFBQSx1RkFDNkQsTUFBTSxNQUFNLGVBQWUsQ0FBQztBQUFBLHNGQUM3QixNQUFNLFVBQVUsZUFBZSxDQUFDO0FBQUEsMEZBQzVCLEdBQUc7QUFBQSxpR0FDQyxNQUFNLFVBQVU7QUFBQTtBQUFBLE1BRTFHO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3JpQkEsaUJBQWUsWUFBMkI7QUFDeEMsUUFBSTtBQUNGLFlBQU0sU0FBUyxNQUFNO0FBQUEsSUFDdkIsUUFBUTtBQUFBLElBRVI7QUFFQSxVQUFNLFNBQVMsU0FBUyxlQUFlLFlBQVk7QUFDbkQsUUFBSSxDQUFDLFFBQVE7QUFDWCxZQUFNLElBQUksTUFBTSw2QkFBNkI7QUFBQSxJQUMvQztBQUVBLFVBQU0sT0FBTyxJQUFJLG1CQUFtQixNQUFNO0FBQzFDLFFBQUksY0FBYyxJQUFJO0FBRXRCLFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixlQUFPLEtBQUssaUJBQWlCO0FBQUEsTUFDL0I7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsYUFBSyxJQUFJLE9BQU87QUFBQSxNQUNsQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGFBQUssTUFBTTtBQUFBLE1BQ2I7QUFBQSxNQUNBLFNBQVM7QUFDUCxhQUFLLE9BQU87QUFBQSxNQUNkO0FBQUEsTUFDQSxVQUFVLGNBQXdCO0FBQ2hDLGFBQUssVUFBVSxZQUFZO0FBQUEsTUFDN0I7QUFBQSxNQUNBLGVBQWUsVUFBVTtBQUN2QixlQUFPLEtBQUssZUFBZSxRQUFRO0FBQUEsTUFDckM7QUFBQSxNQUNBLHFCQUFxQixTQUFTO0FBQzVCLGVBQU8sS0FBSyxxQkFBcUIsT0FBTztBQUFBLE1BQzFDO0FBQUEsTUFDQSxjQUFjLE1BQU07QUFDbEIsYUFBSyxjQUFjLElBQUk7QUFBQSxNQUN6QjtBQUFBLE1BQ0Esc0JBQXNCO0FBQ3BCLGFBQUssb0JBQW9CO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGVBQWU7QUFDYixhQUFLLGFBQWE7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsZUFBZTtBQUNiLGFBQUssYUFBYTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxhQUFLLGNBQWM7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFHZCxXQUFPLGlCQUFpQixnQkFBZ0IsTUFBTTtBQUM1QyxXQUFLLFFBQVE7QUFBQSxJQUNmLENBQUM7QUFFRCxVQUFNLEtBQUssS0FBSztBQUFBLEVBQ2xCO0FBRUEsWUFBVSxFQUFFLE1BQU0sQ0FBQyxRQUFRO0FBQ3pCLFlBQVEsTUFBTSxzQ0FBc0MsR0FBRztBQUFBLEVBQ3pELENBQUM7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJFdmVudEVtaXR0ZXIiXQp9Cg==
