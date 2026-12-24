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

  // ../tmp/pf-build-phaser-shim-kdz2Yp/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-kdz2Yp/phaser-global-shim.cjs"(exports, module) {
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
  var CommandAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    unlocked = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.55,
        muteStorageKey: "grand_tour_command_mute"
      });
    }
    async init() {
      try {
        const res = await this.mgr.load({ bgm: "assets/audio/deep_space_bgm.mp3" });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.mgr.unlock();
        this.unlocked = true;
      }
      if (!this.bgmStarted && this.bgmLoaded) {
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 1200 });
        this.bgmStarted = true;
      }
    }
    toggleMute() {
      this.unlockAndStartBgm();
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    playSfx(name) {
      if (this.mgr.isMuted()) return;
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out) return;
      const now = ctx.currentTime;
      try {
        switch (name) {
          case "click":
            this.tone(ctx, out, 680, 860, 0.055, "triangle", 0.18, now);
            break;
          case "dish":
            this.tone(ctx, out, 420, 740, 0.11, "sine", 0.22, now);
            this.tone(ctx, out, 740, 990, 0.1, "sine", 0.15, now + 0.06);
            break;
          case "radar":
            this.tone(ctx, out, 920, 1480, 0.14, "sine", 0.24, now);
            this.tone(ctx, out, 1480, 620, 0.18, "sine", 0.14, now + 0.11);
            break;
          case "grav":
            this.tone(ctx, out, 280, 880, 0.28, "sawtooth", 0.18, now);
            this.tone(ctx, out, 560, 1180, 0.25, "triangle", 0.2, now + 0.08);
            break;
          case "rotor":
            this.tone(ctx, out, 180, 260, 0.18, "triangle", 0.22, now);
            this.tone(ctx, out, 260, 320, 0.16, "sine", 0.14, now + 0.08);
            break;
          case "chute":
            this.tone(ctx, out, 520, 310, 0.16, "sine", 0.22, now);
            this.tone(ctx, out, 640, 960, 0.14, "triangle", 0.18, now + 0.1);
            break;
          case "lock":
            this.tone(ctx, out, 587, 880, 0.1, "sine", 0.22, now);
            this.tone(ctx, out, 880, 1175, 0.14, "sine", 0.22, now + 0.09);
            break;
          case "alarm":
            this.tone(ctx, out, 520, 440, 0.16, "sawtooth", 0.2, now);
            this.tone(ctx, out, 520, 440, 0.16, "sawtooth", 0.2, now + 0.22);
            break;
          case "error":
            this.tone(ctx, out, 240, 150, 0.14, "sawtooth", 0.18, now);
            break;
          case "badge":
            this.tone(ctx, out, 523.25, 523.25, 0.1, "triangle", 0.22, now);
            this.tone(ctx, out, 659.25, 659.25, 0.1, "triangle", 0.22, now + 0.09);
            this.tone(ctx, out, 783.99, 783.99, 0.14, "triangle", 0.24, now + 0.18);
            this.tone(ctx, out, 1046.5, 1046.5, 0.26, "sine", 0.25, now + 0.28);
            break;
          case "victory":
            [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
              this.tone(ctx, out, freq, freq, 0.24, "triangle", 0.22, now + i * 0.1);
            });
            break;
        }
      } catch {
      }
    }
    tone(ctx, dest, startFreq, endFreq, duration, type, peakGain, startTime) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, startTime);
      if (startFreq !== endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
      }
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }
  };

  // src/scene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var CommandDeckScene = class extends import_phaser.default.Scene {
    sim;
    getViewportRects;
    bgSpace;
    titanBg;
    uranusBg;
    europaMoon;
    clipperSprite;
    rotorSprite;
    uranusSprite;
    voyagerSprite;
    gfx;
    stars = [];
    constructor() {
      super({ key: "CommandDeckScene" });
    }
    bindDependencies(sim, getRects) {
      this.sim = sim;
      this.getViewportRects = getRects;
    }
    preload() {
      this.load.image("deep_space", "assets/backgrounds/deep_space.png");
      this.load.image("titan_surface", "assets/backgrounds/titan_surface.png");
      this.load.image("uranus_clouds", "assets/backgrounds/uranus_clouds.png");
      this.load.image("europa_moon", "assets/sprites/europa_moon.png");
      this.load.image("clipper_probe", "assets/sprites/clipper_probe.png");
      this.load.image("titan_rotorcraft", "assets/sprites/titan_rotorcraft.png");
      this.load.image("uranus_probe", "assets/sprites/uranus_probe.png");
      this.load.image("voyager_probe", "assets/sprites/voyager_probe.png");
    }
    create() {
      this.bgSpace = this.add.image(0, 0, "deep_space").setOrigin(0.5, 0.5).setDepth(0);
      this.titanBg = this.add.image(0, 0, "titan_surface").setOrigin(0.5, 0.5).setDepth(2).setAlpha(0.75);
      this.uranusBg = this.add.image(0, 0, "uranus_clouds").setOrigin(0.5, 0.5).setDepth(2).setAlpha(0.84);
      this.gfx = this.add.graphics().setDepth(5);
      this.europaMoon = this.add.image(0, 0, "europa_moon").setDepth(6);
      this.clipperSprite = this.add.image(0, 0, "clipper_probe").setDepth(8);
      this.rotorSprite = this.add.image(0, 0, "titan_rotorcraft").setDepth(8);
      this.uranusSprite = this.add.image(0, 0, "uranus_probe").setDepth(8);
      this.voyagerSprite = this.add.image(0, 0, "voyager_probe").setDepth(8);
      this.stars = [];
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.8 + Math.random() * 1.4,
          a: 0.25 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2
        });
      }
      const handleResize = () => this.layoutBackdrop();
      this.scale.on("resize", handleResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", handleResize);
      });
      this.layoutBackdrop();
    }
    layoutBackdrop() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (!this.bgSpace) return;
      const scale = Math.max(w / this.bgSpace.width, h / this.bgSpace.height);
      this.bgSpace.setPosition(w / 2, h / 2).setScale(scale);
    }
    update(_time, delta) {
      if (!this.sim || !this.getViewportRects) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.sim.step(dt);
      const w = this.scale.width;
      const h = this.scale.height;
      const t = _time / 1e3;
      this.gfx.clear();
      for (const st of this.stars) {
        const alpha = st.a * (0.65 + 0.35 * Math.sin(t * 1.8 + st.phase));
        this.gfx.fillStyle(14742270, alpha);
        this.gfx.fillCircle(st.x * w, st.y * h, st.r);
      }
      const rects = this.getViewportRects();
      this.renderEuropa(rects.europa, t);
      this.renderTitan(rects.titan, t);
      this.renderUranus(rects.uranus, t);
      this.renderVoyager(rects.voyager, t);
    }
    renderEuropa(rect, t) {
      const visible = rect.visible && rect.w > 24 && rect.h > 24;
      this.europaMoon.setVisible(visible);
      this.clipperSprite.setVisible(visible);
      if (!visible) return;
      const eu = this.sim.state.europa;
      const cx = rect.x + rect.w * 0.5;
      const cy = rect.y + rect.h * 0.52;
      const minDim = Math.min(rect.w, rect.h);
      this.gfx.fillStyle(397348, 0.55);
      this.gfx.fillRect(rect.x, rect.y, rect.w, rect.h);
      const moonR = minDim * 0.17;
      const innerR = minDim * 0.31;
      const outerR = minDim * 0.43;
      this.gfx.lineStyle(1, 3718648, 0.22);
      this.gfx.strokeCircle(cx, cy, innerR);
      this.gfx.strokeCircle(cx, cy, outerR);
      this.gfx.lineStyle(1, 3718648, 0.12);
      this.gfx.lineBetween(cx - outerR - 8, cy, cx + outerR + 8, cy);
      this.gfx.lineBetween(cx, cy - outerR - 8, cx, cy + outerR + 8);
      const radSpan = eu.radSpikeActive ? 0.85 : 0.58;
      const radColor = eu.radSpikeActive ? 16007006 : 14753096;
      const radAlpha = eu.radSpikeActive ? 0.55 + 0.25 * Math.sin(t * 10) : 0.34;
      this.gfx.lineStyle(Math.max(8, minDim * 0.06), radColor, radAlpha);
      this.gfx.beginPath();
      this.gfx.arc(cx, cy, innerR, eu.radBeltAngle - radSpan, eu.radBeltAngle + radSpan, false);
      this.gfx.strokePath();
      const plumeX = cx + Math.cos(eu.plumeAngle) * innerR;
      const plumeY = cy + Math.sin(eu.plumeAngle) * innerR;
      const plumePulse = 0.65 + 0.35 * Math.sin(t * 5);
      this.gfx.fillStyle(3718648, 0.26 * plumePulse);
      this.gfx.fillCircle(plumeX, plumeY, minDim * 0.085);
      this.gfx.lineStyle(2, 8246268, 0.85);
      this.gfx.strokeCircle(plumeX, plumeY, minDim * 0.055 * (0.9 + 0.2 * plumePulse));
      if (eu.gravWindowActive) {
        const goldAlpha = 0.55 + 0.35 * Math.sin(t * 7);
        this.gfx.lineStyle(Math.max(6, minDim * 0.045), 16498468, goldAlpha);
        this.gfx.beginPath();
        this.gfx.arc(
          cx,
          cy,
          eu.innerOrbit ? innerR : outerR,
          eu.gravWindowAngle - 0.65,
          eu.gravWindowAngle + 0.65,
          false
        );
        this.gfx.strokePath();
      }
      const moonScale = moonR * 2.15 / 383;
      this.europaMoon.setPosition(cx, cy).setScale(moonScale).setRotation(t * 0.06);
      const probeR = eu.innerOrbit ? innerR : outerR;
      const px = cx + Math.cos(eu.orbitAngle) * probeR;
      const py = cy + Math.sin(eu.orbitAngle) * probeR;
      const probeScale = Math.max(0.18, minDim * 0.21 / 256);
      this.clipperSprite.setPosition(px, py).setScale(probeScale).setRotation(eu.orbitAngle + Math.PI / 2);
      if (eu.radarPulseTimer > 0) {
        const p = 1 - eu.radarPulseTimer / 0.7;
        this.gfx.lineStyle(2.5, 3718648, (1 - p) * 0.9);
        this.gfx.strokeCircle(px, py, 10 + p * minDim * 0.25);
      }
      if (eu.inRadiation) {
        this.gfx.lineStyle(2, 16007006, 0.85);
        this.gfx.strokeCircle(px, py, minDim * 0.1);
      }
    }
    fitCoverImage(img, rect) {
      const texW = img.width;
      const texH = img.height;
      const targetRatio = rect.w / Math.max(1, rect.h);
      const texRatio = texW / Math.max(1, texH);
      let cropX = 0;
      let cropY = 0;
      let cropW = texW;
      let cropH = texH;
      if (targetRatio > texRatio) {
        cropH = texW / targetRatio;
        cropY = (texH - cropH) * 0.5;
      } else {
        cropW = texH * targetRatio;
        cropX = (texW - cropW) * 0.5;
      }
      img.setCrop(cropX, cropY, cropW, cropH).setPosition(rect.x + rect.w / 2, rect.y + rect.h / 2).setScale(rect.w / cropW, rect.h / cropH);
    }
    renderTitan(rect, t) {
      const visible = rect.visible && rect.w > 24 && rect.h > 24;
      this.titanBg.setVisible(visible);
      this.rotorSprite.setVisible(visible);
      if (!visible) return;
      const ti = this.sim.state.titan;
      this.fitCoverImage(this.titanBg, rect);
      this.gfx.fillStyle(725538, 0.34);
      this.gfx.fillRect(rect.x, rect.y, rect.w, rect.h);
      const gustCount = ti.squallActive ? 14 : 6;
      const wx = Math.cos(ti.windAngle);
      const wy = Math.sin(ti.windAngle);
      this.gfx.lineStyle(ti.squallActive ? 2.2 : 1.3, 16498468, 0.22 + ti.windStrength * 0.38);
      for (let i = 0; i < gustCount; i++) {
        const seed = (i * 0.37 + t * (0.25 + ti.windStrength * 0.5)) % 1;
        const sx = rect.x + (i * 79 + seed * rect.w) % rect.w;
        const sy = rect.y + (i * 53 + seed * rect.h * 0.4) % rect.h;
        const len = 18 + ti.windStrength * 26;
        this.gfx.lineBetween(sx, sy, sx + wx * len, sy + wy * len);
      }
      const minDim = Math.min(rect.w, rect.h);
      const rx = rect.x + ti.x * rect.w;
      const ry = rect.y + ti.y * rect.h;
      for (const site of ti.sites) {
        const sx = rect.x + site.nx * rect.w;
        const sy = rect.y + site.ny * rect.h;
        const isTarget = site.id === ti.targetSite;
        const done = site.sampled >= 100;
        if (isTarget && ti.flying) {
          this.gfx.lineStyle(1.5, 3718648, 0.65);
          this.gfx.lineBetween(rx, ry, sx, sy);
        }
        const siteR = Math.max(11, minDim * 0.072);
        this.gfx.fillStyle(done ? 1096065 : isTarget ? 3718648 : 16096779, 0.24);
        this.gfx.fillCircle(sx, sy, siteR);
        this.gfx.lineStyle(2, done ? 3462041 : isTarget ? 8246268 : 16498468, 0.9);
        this.gfx.strokeCircle(sx, sy, siteR);
        if (site.sampled > 0) {
          this.gfx.lineStyle(3, 3462041, 1);
          this.gfx.beginPath();
          this.gfx.arc(sx, sy, siteR + 4, -Math.PI / 2, -Math.PI / 2 + site.sampled / 100 * Math.PI * 2, false);
          this.gfx.strokePath();
        }
      }
      const target = ti.sites[ti.targetSite];
      const angle = ti.flying ? Math.atan2((target.ny - ti.y) * rect.h, (target.nx - ti.x) * rect.w) : 0;
      const rotorScale = Math.max(0.19, minDim * 0.23 / 256);
      this.rotorSprite.setPosition(rx, ry).setScale(rotorScale).setRotation(angle);
      if (ti.flying) {
        this.gfx.lineStyle(1.5, 8246268, 0.55 + 0.35 * Math.sin(t * 18));
        this.gfx.strokeCircle(rx, ry, minDim * 0.11);
      } else {
        this.gfx.lineStyle(1.5, 3462041, 0.65);
        this.gfx.strokeCircle(rx, ry, minDim * 0.085);
      }
    }
    renderUranus(rect, t) {
      const visible = rect.visible && rect.w > 24 && rect.h > 24;
      this.uranusBg.setVisible(visible);
      this.uranusSprite.setVisible(visible);
      if (!visible) return;
      const ur = this.sim.state.uranus;
      this.fitCoverImage(this.uranusBg, rect);
      this.gfx.fillStyle(266790, 0.3);
      this.gfx.fillRect(rect.x, rect.y, rect.w, rect.h);
      const centerY = rect.y + rect.h * (0.5 + ur.targetCorridorCenter * 0.28);
      const bandHalfH = rect.h * 0.17;
      this.gfx.fillStyle(16007006, 0.14);
      this.gfx.fillRect(rect.x, rect.y, rect.w, Math.max(0, centerY - bandHalfH - rect.y));
      this.gfx.fillRect(
        rect.x,
        centerY + bandHalfH,
        rect.w,
        Math.max(0, rect.y + rect.h - (centerY + bandHalfH))
      );
      this.gfx.fillStyle(1096065, 0.18);
      this.gfx.fillRect(rect.x, centerY - bandHalfH, rect.w, bandHalfH * 2);
      this.gfx.lineStyle(1.5, 3462041, 0.72);
      this.gfx.lineBetween(rect.x, centerY - bandHalfH, rect.x + rect.w, centerY - bandHalfH);
      this.gfx.lineBetween(rect.x, centerY + bandHalfH, rect.x + rect.w, centerY + bandHalfH);
      const px = rect.x + rect.w * (0.22 + (1 - ur.altitude / 100) * 0.58);
      const py = rect.y + rect.h * (0.5 + ur.entryAngle * 0.34);
      const minDim = Math.min(rect.w, rect.h);
      if (ur.chuteDeployed) {
        const cx = px - minDim * 0.18;
        const cy = py - minDim * 0.04;
        this.gfx.lineStyle(1.5, 14742270, 0.85);
        this.gfx.lineBetween(px - 8, py, cx, cy - 14);
        this.gfx.lineBetween(px - 8, py, cx, cy + 14);
        this.gfx.fillStyle(3718648, 0.6);
        this.gfx.fillCircle(cx, cy, minDim * 0.08);
      }
      const heatAlpha = 0.22 + ur.heatLevel * 0.62;
      const heatColor = ur.heatLevel > 0.6 ? 16007006 : 16096779;
      this.gfx.fillStyle(heatColor, heatAlpha);
      this.gfx.fillCircle(px + minDim * 0.08, py, minDim * (0.055 + ur.heatLevel * 0.045));
      const probeScale = Math.max(0.18, minDim * 0.25 / 256);
      this.uranusSprite.setPosition(px, py).setScale(probeScale).setRotation(ur.entryAngle * 0.45);
      if (ur.packetPulseTimer > 0) {
        const p = 1 - ur.packetPulseTimer / 0.85;
        this.gfx.lineStyle(2, 8246268, (1 - p) * 0.95);
        this.gfx.strokeCircle(px, py, 12 + p * minDim * 0.32);
      }
    }
    renderVoyager(rect, t) {
      const visible = rect.visible && rect.w > 24 && rect.h > 24;
      this.voyagerSprite.setVisible(visible);
      if (!visible) return;
      const vo = this.sim.state.voyager;
      this.gfx.fillStyle(330010, 0.68);
      this.gfx.fillRect(rect.x, rect.y, rect.w, rect.h);
      const hpX = rect.x + rect.w * 0.24;
      this.gfx.lineStyle(3, 10980346, 0.55);
      this.gfx.beginPath();
      this.gfx.arc(hpX - rect.w * 0.35, rect.y + rect.h * 0.5, rect.w * 0.46, -0.75, 0.75, false);
      this.gfx.strokePath();
      const minDim = Math.min(rect.w, rect.h);
      const vx = rect.x + rect.w * 0.72;
      const vy = rect.y + rect.h * 0.34 + Math.sin(t * 1.4) * 4;
      const vScale = Math.max(0.2, minDim * 0.3 / 256);
      this.voyagerSprite.setPosition(vx, vy).setScale(vScale).setRotation(-0.2 + Math.sin(t * 0.7) * 0.05);
      if (vo.lockPulseTimer > 0) {
        const p = 1 - vo.lockPulseTimer / 0.8;
        this.gfx.lineStyle(2.5, 3462041, (1 - p) * 0.95);
        this.gfx.strokeCircle(vx, vy, 14 + p * minDim * 0.32);
      }
      const scopeX = rect.x + 14;
      const scopeW = rect.w - 28;
      const scopeY = rect.y + rect.h * 0.74;
      const scopeAmp = Math.max(12, rect.h * 0.14);
      this.gfx.lineStyle(1, 3718648, 0.22);
      this.gfx.lineBetween(scopeX, scopeY, scopeX + scopeW, scopeY);
      this.gfx.lineStyle(2, 16498468, 0.88);
      this.gfx.beginPath();
      const targetCycles = 1.5 + vo.targetFreq * 5.5;
      const steps = 44;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const sx = scopeX + u * scopeW;
        const sy = scopeY + Math.sin(u * Math.PI * 2 * targetCycles - t * 3.5) * scopeAmp * 0.82;
        if (i === 0) this.gfx.moveTo(sx, sy);
        else this.gfx.lineTo(sx, sy);
      }
      this.gfx.strokePath();
      const alignedColor = vo.aligned ? 3462041 : 3718648;
      this.gfx.lineStyle(2.4, alignedColor, 0.95);
      this.gfx.beginPath();
      const dishCycles = 1.5 + vo.dishFreq * 5.5;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const sx = scopeX + u * scopeW;
        const sy = scopeY + Math.sin(u * Math.PI * 2 * dishCycles - t * 3.5) * scopeAmp * 0.82;
        if (i === 0) this.gfx.moveTo(sx, sy);
        else this.gfx.lineTo(sx, sy);
      }
      this.gfx.strokePath();
      const markerY = rect.y + rect.h - 10;
      this.gfx.fillStyle(16498468, 0.9);
      this.gfx.fillCircle(scopeX + vo.targetFreq * scopeW, markerY, 4.5);
      this.gfx.fillStyle(alignedColor, 1);
      this.gfx.fillCircle(scopeX + vo.dishFreq * scopeW, markerY, 5.5);
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data.ts
  var GLOSSARY_TERMS = [
    {
      id: "dsn",
      term: "DSN (Deep Space Network)",
      shortLabel: "DSN",
      definition: "A worldwide network of giant radio dish antennas (in California, Spain, and Australia) that talks to spacecraft millions or billions of miles away.",
      realWorld: "Because Earth rotates, NASA spaces three DSN complexes 120\xB0 apart so at least one dish can always see a distant probe."
    },
    {
      id: "rtg",
      term: "RTG (Radioisotope Thermoelectric Generator)",
      shortLabel: "RTG",
      definition: "A nuclear battery that turns heat from natural radioactive decay into steady electricity\u2014no sunlight required!",
      realWorld: "Out past Jupiter, sunlight is 25\xD7 to 900\xD7 dimmer than on Earth, so spacecraft like Voyager and Dragonfly rely on RTGs."
    },
    {
      id: "gravity_assist",
      term: "Gravity Assist (Slingshot)",
      shortLabel: "Gravity Assist",
      definition: "Flying close to a moving planet so its gravity pulls and accelerates your spacecraft, giving you a huge speed boost without burning extra fuel.",
      realWorld: "Voyager 2 used a once-in-176-years alignment of Jupiter, Saturn, Uranus, and Neptune to complete the real Grand Tour."
    },
    {
      id: "heliopause",
      term: "Heliopause",
      shortLabel: "Heliopause",
      definition: "The outer edge of the Sun\u2019s magnetic bubble (the heliosphere), where the solar wind slows down and interstellar space begins.",
      realWorld: "Voyager 1 and Voyager 2 are the only human-made spacecraft to cross the Heliopause and send back data from interstellar space."
    },
    {
      id: "radiation_belt",
      term: "Radiation Belt",
      shortLabel: "Radiation Belt",
      definition: "A doughnut-shaped zone of fast, electrically charged particles trapped by a planet\u2019s powerful magnetic field that can scramble spacecraft computers.",
      realWorld: "Jupiter\u2019s radiation belts are thousands of times stronger than Earth\u2019s\u2014Europa Clipper dips in briefly for science, then loops back out to safety."
    },
    {
      id: "aerobraking",
      term: "Atmospheric Entry & Heat Shield",
      shortLabel: "Entry Shield",
      definition: "Using a planet\u2019s thick gases to slow down a fast-moving probe while a heat-resistant nose cone absorbs intense friction heat.",
      realWorld: "Uranus tilts nearly sideways (98\xB0!), creating extreme seasonal winds and icy methane cloud layers for an entry probe to measure."
    }
  ];
  var BADGE_DEFS = [
    {
      id: "europa_complete",
      icon: "\u{1F9CA}",
      name: "Ice Plume Hunter",
      description: "Complete 100% ice-radar science at Jupiter\u2019s moon Europa."
    },
    {
      id: "titan_complete",
      icon: "\u{1F681}",
      name: "Methane Aviator",
      description: "Complete 100% rotorcraft sampling across Saturn\u2019s moon Titan."
    },
    {
      id: "uranus_complete",
      icon: "\u{1F300}",
      name: "Ice Giant Diver",
      description: "Complete 100% atmospheric descent telemetry at Uranus."
    },
    {
      id: "voyager_complete",
      icon: "\u{1F4E1}",
      name: "Interstellar Listener",
      description: "Lock 100% deep-space whispers from Voyager beyond the Heliopause."
    },
    {
      id: "slingshot_nav",
      icon: "\u2728",
      name: "Slingshot Navigator",
      description: "Nail 2 golden Gravity-Assist burns at Europa."
    },
    {
      id: "storm_commander",
      icon: "\u{1F6E1}\uFE0F",
      name: "Storm Commander",
      description: "Resolve 2 Emergency Scramble crises cleanly."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      eyebrow: "BRIEFING 1 OF 5 \u2022 YOUR FLEET",
      title: "Welcome, Outer Solar System Commander!",
      body: "You are directing FOUR real-world robotic missions at once: Europa Clipper (Jupiter), Titan Rotorcraft (Saturn), Uranus Atmospheric Probe, and Voyager beyond the Heliopause. Reach 100% Science (SCI) on all four consoles to complete the Grand Tour!",
      realWorld: "Real NASA flight teams use multi-screen mission control rooms to track health, power, and science across the solar system simultaneously."
    },
    {
      eyebrow: "BRIEFING 2 OF 5 \u2022 DEEP SPACE NETWORK",
      title: "Share 3 Giant DSN Dishes",
      body: "Look at the top bar: you have 3 Deep Space Network (DSN) radio dishes on Earth. Click +DISH on any console to link a dish! Linked consoles upload science much faster and keep Voyager\u2019s faint interstellar signal alive. Click again to cycle dishes (0 \u2192 1 \u2192 2 \u2192 0).",
      realWorld: "Earth\u2019s DSN dishes are 70 meters wide\u2014nearly the size of a football field\u2014and must be scheduled carefully among dozens of active spacecraft.",
      highlightMission: "dsn"
    },
    {
      eyebrow: "BRIEFING 3 OF 5 \u2022 EUROPA & TITAN",
      title: "Radar Plumes & Nuclear Rotorcraft",
      body: "Console 1 (Europa): Switch between INNER Orbit (scans cyan ice plumes & catches golden Gravity-Assist windows) and OUTER Orbit (safe from red radiation belts). Console 2 (Titan): Tap any glowing landing site or click FLY NEXT SITE, then LAND / SAMPLE to drill while your nuclear RTG recharges!",
      realWorld: "Titan\u2019s thick nitrogen atmosphere and low gravity make flying a nuclear quadcopter easier than flying a helicopter on Earth!",
      highlightMission: "europa"
    },
    {
      eyebrow: "BRIEFING 4 OF 5 \u2022 URANUS & VOYAGER",
      title: "Sideways Clouds & Interstellar Whispers",
      body: "Console 3 (Uranus): Use PITCH UP / PITCH DN to keep the entry probe inside the green corridor so the heat shield stays cool, then hit CHUTE / BEAM to transmit science packets. Console 4 (Voyager): Use TUNE - / TUNE + to match your cyan wave with Voyager\u2019s faint gold whisper, then hit LOCK SIGNAL!",
      realWorld: "Voyager\u2019s radio signal is billions of times weaker than a smartphone battery by the time it reaches Earth\u2014over 20 light-hours away!",
      highlightMission: "voyager"
    },
    {
      eyebrow: "BRIEFING 5 OF 5 \u2022 CRISES & GLOSSARY",
      title: "Watch for Solar Storms & Use the Glossary",
      body: "Space is dynamic! When a red EMERGENCY SCRAMBLE banner flashes, click it to reroute shields and protect your fleet. Hover or tap any purple Glossary chip at the bottom anytime for plain-language explanations. Ready to command?",
      realWorld: "Every term in the Glossary connects your in-game decisions to real planetary science and spacecraft engineering."
    }
  ];
  var CONCEPT_POPUPS = {
    grav_assist: {
      id: "grav_assist",
      eyebrow: "NEW SYSTEM \u2022 ORBITAL MECHANICS",
      title: "Gravity-Assist Window Open!",
      body: "A golden arc just appeared around Europa! Hit GRAV ASSIST on Console 1 while Clipper is inside the gold zone to steal a tiny bit of orbital energy\u2014recharging +35% RTG power and boosting science for free!",
      realWorld: "Mission planners time gravity-assist flybys to the exact second so probes can reach the outer planets using much smaller rockets."
    },
    radiation_belt: {
      id: "radiation_belt",
      eyebrow: "HAZARD ALERT \u2022 JUPITER MAGNETOSPHERE",
      title: "Radiation Belt Surge!",
      body: "Jupiter\u2019s magnetic field traps intense radiation. When red radiation arcs sweep over Clipper in Inner Orbit, click SWITCH ORBIT to pull back to the safer Outer Orbit until the danger passes!",
      realWorld: "Europa Clipper\u2019s sensitive electronics sit inside a thick titanium-aluminum vault to survive Jupiter\u2019s harsh radiation environment."
    },
    titan_squall: {
      id: "titan_squall",
      eyebrow: "WEATHER ALERT \u2022 TITAN ATMOSPHERE",
      title: "Methane Wind Squall!",
      body: "Amber wind gusts are sweeping across Titan\u2019s dunes and methane seas. Flying against heavy wind drains your RTG battery faster\u2014click LAND / SAMPLE to shelter on the surface and recharge safely!",
      realWorld: "Titan is the only world besides Earth with liquid rivers, lakes, and rain\u2014except its rain is icy liquid methane at -179\xB0C!"
    },
    uranus_chute: {
      id: "uranus_chute",
      eyebrow: "DESCENT MILESTONE \u2022 URANUS",
      title: "Cloud Deck Reached \u2014 Deploy Chute!",
      body: "Your Uranus entry probe has pierced the upper haze into the cyan methane clouds! Click CHUTE / BEAM to deploy the drogue parachute and stream atmospheric science packets back to Earth.",
      realWorld: "Deploying a parachute slows the probe down so its sensors have time to sniff Uranus\u2019s gases before deep atmospheric pressure crushes it."
    }
  };

  // src/simulation.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function angleDiff(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  }
  var GrandTourSimulation = class extends eventemitter3_default {
    state;
    crisisCounter = 0;
    constructor(initialHighScore = 0, initialBadges = []) {
      super();
      this.state = this.createInitialState(initialHighScore, initialBadges);
    }
    createInitialState(highScore, unlockedBadges) {
      return {
        screen: "title",
        paused: false,
        elapsed: 0,
        score: 0,
        highScore,
        dsnTotal: 3,
        dsnAssigned: { europa: 0, titan: 0, uranus: 0, voyager: 0 },
        europa: {
          science: 0,
          health: 100,
          rtg: 85,
          orbitAngle: 0,
          innerOrbit: true,
          plumeAngle: 1.15,
          radBeltAngle: 3.9,
          radSpikeActive: false,
          gravWindowAngle: 5.1,
          gravWindowActive: false,
          gravWindowTimer: 11,
          radarPulseTimer: 0,
          inPlume: false,
          inRadiation: false,
          complete: false
        },
        titan: {
          science: 0,
          health: 100,
          rtg: 90,
          x: 0.24,
          y: 0.62,
          targetSite: 0,
          flying: false,
          windAngle: 0.4,
          windStrength: 0.25,
          squallActive: false,
          sites: [
            { id: 0, name: "Kraken Shore", nx: 0.24, ny: 0.62, sampled: 0 },
            { id: 1, name: "Shangri-La Dunes", nx: 0.56, ny: 0.34, sampled: 0 },
            { id: 2, name: "Selk Crater", nx: 0.78, ny: 0.68, sampled: 0 }
          ],
          complete: false
        },
        uranus: {
          science: 0,
          health: 100,
          rtg: 88,
          altitude: 100,
          entryAngle: 0.04,
          targetCorridorCenter: 0,
          chuteDeployed: false,
          chuteCooldown: 0,
          heatLevel: 0.2,
          packetPulseTimer: 0,
          complete: false
        },
        voyager: {
          science: 0,
          health: 100,
          rtg: 82,
          targetFreq: 0.55,
          dishFreq: 0.48,
          driftVel: 0.045,
          aligned: true,
          lockPulseTimer: 0,
          complete: false
        },
        activeCrisis: null,
        crisisCooldown: 26,
        gravAssistsHit: 0,
        crisesResolved: 0,
        unlockedBadges: [...unlockedBadges],
        seenConcepts: [],
        logMessage: "Fleet standing by. Assign DSN dishes and begin Outer Solar System science!",
        failReason: "",
        tutorialActive: false,
        tutorialStep: 0
      };
    }
    startNewRun(showTutorial) {
      const prevHigh = Math.max(this.state.highScore, this.state.score);
      const prevBadges = [...this.state.unlockedBadges];
      this.state = this.createInitialState(prevHigh, prevBadges);
      this.state.screen = "playing";
      this.state.tutorialActive = showTutorial;
      this.state.tutorialStep = 0;
      this.state.paused = false;
      this.state.dsnAssigned.voyager = 1;
      this.state.logMessage = "Grand Tour launched! 1 DSN dish linked to Voyager; 2 dishes free to assign.";
    }
    getDsnUsed() {
      const a = this.state.dsnAssigned;
      return a.europa + a.titan + a.uranus + a.voyager;
    }
    getDsnFree() {
      return Math.max(0, this.state.dsnTotal - this.getDsnUsed());
    }
    getTourProgress() {
      const s = this.state;
      return Math.round((s.europa.science + s.titan.science + s.uranus.science + s.voyager.science) / 4);
    }
    cycleDish(mission) {
      if (this.state.screen !== "playing") return;
      const current = this.state.dsnAssigned[mission];
      const free = this.getDsnFree();
      if (current < 2 && free > 0) {
        this.state.dsnAssigned[mission] = current + 1;
        this.emit("sfx", "dish");
        this.state.logMessage = `DSN Dish linked to ${mission.toUpperCase()} (${this.state.dsnAssigned[mission]} active).`;
      } else if (current > 0) {
        this.state.dsnAssigned[mission] = 0;
        this.emit("sfx", "click");
        this.state.logMessage = `DSN Dishes released from ${mission.toUpperCase()} back to pool.`;
      } else {
        this.emit("sfx", "error");
        this.emit("toast", "All 3 DSN Dishes are in use! Click a linked console to release one.");
      }
    }
    assignDish(mission, delta) {
      if (delta > 0 && this.getDsnFree() > 0 && this.state.dsnAssigned[mission] < 2) {
        this.state.dsnAssigned[mission] += 1;
        this.emit("sfx", "dish");
      } else if (delta < 0 && this.state.dsnAssigned[mission] > 0) {
        this.state.dsnAssigned[mission] -= 1;
        this.emit("sfx", "click");
      }
    }
    // --- Console 1: Europa Controls ---
    europaToggleOrbit() {
      if (this.state.screen !== "playing" || this.state.europa.complete) return;
      const eu = this.state.europa;
      if (eu.rtg < 6) {
        this.emit("sfx", "error");
        this.emit("toast", "Europa RTG low! Wait a moment to recharge.");
        return;
      }
      eu.innerOrbit = !eu.innerOrbit;
      eu.rtg = clamp(eu.rtg - 6, 0, 100);
      this.emit("sfx", "click");
      this.state.logMessage = eu.innerOrbit ? "Europa Clipper dropped to INNER ORBIT \u2014 ready for ice-plume radar scans!" : "Europa Clipper climbed to OUTER ORBIT \u2014 shielded from Jupiter radiation.";
    }
    europaPulseRadar() {
      if (this.state.screen !== "playing" || this.state.europa.complete) return;
      const eu = this.state.europa;
      if (eu.rtg < 10) {
        this.emit("sfx", "error");
        this.emit("toast", "Europa RTG power too low for Radar Pulse!");
        return;
      }
      eu.rtg = clamp(eu.rtg - 10, 0, 100);
      eu.radarPulseTimer = 0.7;
      const dsnMult = 1 + this.state.dsnAssigned.europa * 0.65;
      if (eu.inPlume && eu.innerOrbit) {
        const gain = 18 * dsnMult;
        eu.science = clamp(eu.science + gain, 0, 100);
        this.state.score += Math.round(gain * 12);
        eu.plumeAngle = (eu.plumeAngle + 1.9 + Math.random() * 1.6) % (Math.PI * 2);
        this.emit("sfx", "radar");
        this.state.logMessage = `ICE PLUME SAMPLED! +${Math.round(gain)}% Europa Science uploaded.`;
      } else {
        const gain = (eu.innerOrbit ? 5 : 2.5) * dsnMult;
        eu.science = clamp(eu.science + gain, 0, 100);
        this.state.score += Math.round(gain * 6);
        this.emit("sfx", "click");
        this.state.logMessage = eu.innerOrbit ? "Surface ice scanned. Wait until Clipper passes the glowing cyan plume for huge science!" : "Distant scan from Outer Orbit. Drop to Inner Orbit to catch plumes.";
      }
      this.checkMilestones();
    }
    europaGravAssist() {
      if (this.state.screen !== "playing" || this.state.europa.complete) return;
      const eu = this.state.europa;
      const inZone = eu.gravWindowActive && angleDiff(eu.orbitAngle, eu.gravWindowAngle) < 0.75;
      if (inZone) {
        eu.gravWindowActive = false;
        eu.gravWindowTimer = 17;
        eu.rtg = clamp(eu.rtg + 38, 0, 100);
        eu.health = clamp(eu.health + 12, 0, 100);
        const gain = 16 * (1 + this.state.dsnAssigned.europa * 0.4);
        eu.science = clamp(eu.science + gain, 0, 100);
        this.state.score += 320;
        this.state.gravAssistsHit += 1;
        this.emit("sfx", "grav");
        this.emit("toast", "GRAVITY ASSIST NAILED! +38% RTG Power & Science Boost!");
        this.state.logMessage = "Perfect Jupiter-Europa slingshot burn! Free velocity and RTG recharge!";
        if (this.state.gravAssistsHit >= 2) {
          this.unlockBadge("slingshot_nav");
        }
        this.checkMilestones();
      } else {
        this.emit("sfx", "error");
        this.emit("toast", "Wait until Clipper enters the glowing GOLD Gravity-Assist arc!");
      }
    }
    // --- Console 2: Titan Controls ---
    titanSelectSite(siteIndex) {
      if (this.state.screen !== "playing" || this.state.titan.complete) return;
      const ti = this.state.titan;
      if (ti.rtg < 14) {
        this.emit("sfx", "error");
        this.emit("toast", "Rotorcraft RTG battery low! Stay landed to recharge.");
        return;
      }
      if (typeof siteIndex === "number" && siteIndex >= 0 && siteIndex < ti.sites.length) {
        ti.targetSite = siteIndex;
      } else {
        const next = ti.sites.findIndex((s, i) => i !== ti.targetSite && s.sampled < 100);
        ti.targetSite = next >= 0 ? next : (ti.targetSite + 1) % ti.sites.length;
      }
      ti.flying = true;
      this.emit("sfx", "rotor");
      this.state.logMessage = `Titan Rotorcraft lifting off toward ${ti.sites[ti.targetSite].name}!`;
    }
    titanLandOrSample() {
      if (this.state.screen !== "playing" || this.state.titan.complete) return;
      const ti = this.state.titan;
      ti.flying = false;
      const site = ti.sites[ti.targetSite];
      const dist = Math.hypot(ti.x - site.nx, ti.y - site.ny);
      if (dist < 0.14) {
        const dsnMult = 1 + this.state.dsnAssigned.titan * 0.55;
        const gain = 14 * dsnMult;
        site.sampled = clamp(site.sampled + gain * 1.4, 0, 100);
        ti.science = clamp(ti.science + gain, 0, 100);
        ti.rtg = clamp(ti.rtg + 12, 0, 100);
        this.state.score += Math.round(gain * 11);
        this.emit("sfx", "lock");
        this.state.logMessage = `Drilled methane-ice core at ${site.name}! +${Math.round(gain)}% Titan Science.`;
        this.checkMilestones();
      } else {
        this.emit("sfx", "click");
        this.state.logMessage = "Rotorcraft touched down safely to shelter from winds and recharge RTG.";
      }
    }
    // --- Console 3: Uranus Controls ---
    uranusPitch(delta) {
      if (this.state.screen !== "playing" || this.state.uranus.complete) return;
      const ur = this.state.uranus;
      ur.entryAngle = clamp(ur.entryAngle + delta, -1, 1);
      ur.rtg = clamp(ur.rtg - 2.5, 0, 100);
      this.emit("sfx", "click");
    }
    uranusDeployChuteOrBeam() {
      if (this.state.screen !== "playing" || this.state.uranus.complete) return;
      const ur = this.state.uranus;
      if (ur.chuteCooldown > 0) {
        this.emit("sfx", "error");
        return;
      }
      if (ur.rtg < 10) {
        this.emit("sfx", "error");
        this.emit("toast", "Uranus RTG capacitor charging \u2014 wait 1 second.");
        return;
      }
      ur.rtg = clamp(ur.rtg - 10, 0, 100);
      ur.chuteDeployed = true;
      ur.chuteCooldown = 1.6;
      ur.packetPulseTimer = 0.85;
      const inCorridor = Math.abs(ur.entryAngle - ur.targetCorridorCenter) < 0.34;
      const dsnMult = 1 + this.state.dsnAssigned.uranus * 0.65;
      const gain = (inCorridor ? 16 : 7) * dsnMult;
      ur.science = clamp(ur.science + gain, 0, 100);
      ur.health = clamp(ur.health + (inCorridor ? 7 : 0), 0, 100);
      this.state.score += Math.round(gain * 12);
      this.emit("sfx", "chute");
      this.state.logMessage = inCorridor ? `Chute stabilized! Beamed +${Math.round(gain)}% Uranus cloud chemistry to Earth!` : `Packet transmitted (+${Math.round(gain)}%). Pitch into the green corridor for full signal!`;
      this.checkMilestones();
    }
    // --- Console 4: Voyager Controls ---
    voyagerTune(delta) {
      if (this.state.screen !== "playing" || this.state.voyager.complete) return;
      const vo = this.state.voyager;
      vo.dishFreq = clamp(vo.dishFreq + delta, 0.08, 0.92);
      this.emit("sfx", "click");
    }
    voyagerSetFreq(freq) {
      if (this.state.screen !== "playing" || this.state.voyager.complete) return;
      this.state.voyager.dishFreq = clamp(freq, 0.08, 0.92);
    }
    voyagerLockPing() {
      if (this.state.screen !== "playing" || this.state.voyager.complete) return;
      const vo = this.state.voyager;
      const diff = Math.abs(vo.dishFreq - vo.targetFreq);
      const dishes = this.state.dsnAssigned.voyager;
      if (diff < 0.12) {
        const mult = dishes === 0 ? 0.65 : 1 + dishes * 0.8;
        const gain = 14 * mult;
        vo.science = clamp(vo.science + gain, 0, 100);
        vo.health = clamp(vo.health + (dishes > 0 ? 18 : 8), 0, 100);
        vo.rtg = clamp(vo.rtg - 6, 0, 100);
        vo.lockPulseTimer = 0.8;
        this.state.score += Math.round(gain * 13);
        this.emit("sfx", "lock");
        this.state.logMessage = dishes > 0 ? `INTERSTELLAR WHISPER LOCKED! +${Math.round(gain)}% Voyager Heliopause data!` : `Faint whisper caught (+${Math.round(gain)}%). Assign a DSN Dish to Console 4 for stronger lock!`;
        this.checkMilestones();
      } else {
        this.emit("sfx", "error");
        this.emit("toast", "Use TUNE - / TUNE + to line up the cyan wave with Voyager\u2019s gold wave!");
      }
    }
    // --- Crisis Mini-Game ---
    clickCrisisNode(index) {
      const crisis = this.state.activeCrisis;
      if (!crisis || crisis.resolved) return;
      const node = crisis.nodes[index];
      if (!node || node.cleared) return;
      node.cleared = true;
      this.emit("sfx", "dish");
      if (crisis.nodes.every((n) => n.cleared)) {
        crisis.resolved = true;
        this.state.crisesResolved += 1;
        this.state.score += 350;
        ["europa", "titan", "uranus", "voyager"].forEach((m) => {
          this.state[m].health = clamp(this.state[m].health + 10, 0, 100);
          this.state[m].rtg = clamp(this.state[m].rtg + 12, 0, 100);
        });
        this.state.europa.radSpikeActive = false;
        this.state.titan.squallActive = false;
        this.state.activeCrisis = null;
        this.state.crisisCooldown = 32;
        this.emit("sfx", "badge");
        this.emit("toast", "CRISIS RESOLVED! +350 Score & Fleet Stabilized!");
        this.state.logMessage = `Emergency Scramble cleared! All outer-system spacecraft nominal.`;
        this.emit("crisisEnded", true);
        if (this.state.crisesResolved >= 2) {
          this.unlockBadge("storm_commander");
        }
      }
    }
    triggerConceptOnce(conceptId) {
      if (this.state.tutorialActive) return;
      if (!CONCEPT_POPUPS[conceptId]) return;
      if (this.state.seenConcepts.includes(conceptId)) return;
      this.state.seenConcepts.push(conceptId);
      this.state.paused = true;
      this.emit("concept", conceptId);
    }
    unlockBadge(badgeId) {
      if (this.state.unlockedBadges.includes(badgeId)) return;
      this.state.unlockedBadges.push(badgeId);
      const def = BADGE_DEFS.find((b) => b.id === badgeId);
      this.emit("sfx", "badge");
      if (def) {
        this.emit("toast", `BADGE UNLOCKED: ${def.icon} ${def.name}!`);
      }
      this.emit("badgeUnlocked", badgeId);
    }
    checkMilestones() {
      const s = this.state;
      const checks = [
        ["europa", "europa_complete"],
        ["titan", "titan_complete"],
        ["uranus", "uranus_complete"],
        ["voyager", "voyager_complete"]
      ];
      for (const [m, badgeId] of checks) {
        if (!s[m].complete && s[m].science >= 100) {
          s[m].complete = true;
          s[m].science = 100;
          s[m].health = Math.max(s[m].health, 80);
          if (s.dsnAssigned[m] > 0) {
            s.dsnAssigned[m] = 0;
          }
          s.score += 500;
          this.unlockBadge(badgeId);
          s.logMessage = `${m.toUpperCase()} MISSION COMPLETE! DSN dishes freed for remaining voyages!`;
        }
      }
      if (s.europa.complete && s.titan.complete && s.uranus.complete && s.voyager.complete) {
        s.screen = "victory";
        s.score += 1e3;
        s.highScore = Math.max(s.highScore, s.score);
        this.emit("sfx", "victory");
        this.emit("ended", true, "All four Outer Solar System flagship missions achieved 100% science!");
      }
    }
    spawnCrisis() {
      const types = ["solar_storm", "rad_spike", "methane_squall", "signal_fade"];
      const pick = types[this.crisisCounter % types.length];
      this.crisisCounter += 1;
      let crisis;
      if (pick === "solar_storm") {
        crisis = {
          id: `crisis_${this.crisisCounter}`,
          type: "solar_storm",
          eyebrow: "EMERGENCY SCRAMBLE \u2022 SOLAR STORM",
          title: "Coronal Mass Ejection Reroute!",
          description: "A fast wave of charged solar particles is sweeping past Jupiter and Saturn! Tap all 3 magnetic-shield relay nodes below before the timer runs out to protect fleet electronics.",
          realWorld: "Space weather forecasters watch the Sun constantly so NASA can place deep-space probes into Safe Mode before a solar storm hits.",
          mission: "all",
          timeLeft: 14,
          duration: 14,
          nodes: [
            { label: "SHIELD BUS A", cleared: false },
            { label: "REROUTE RTG", cleared: false },
            { label: "SAFE ANTENNA", cleared: false }
          ],
          resolved: false
        };
      } else if (pick === "rad_spike") {
        this.state.europa.radSpikeActive = true;
        crisis = {
          id: `crisis_${this.crisisCounter}`,
          type: "rad_spike",
          eyebrow: "EMERGENCY SCRAMBLE \u2022 JUPITER",
          title: "Europa Radiation Belt Surge!",
          description: "Jupiter\u2019s magnetic field just surged around Europa! Activate the 3 radiation-vault safeguards below to keep Clipper\u2019s ice-radar computer safe.",
          realWorld: "Jupiter\u2019s magnetosphere is the largest structure in the solar system\u2014if you could see it from Earth, it would look bigger than the full Moon!",
          mission: "europa",
          timeLeft: 13,
          duration: 13,
          nodes: [
            { label: "VAULT SEAL", cleared: false },
            { label: "DUMP CHARGE", cleared: false },
            { label: "TRIM ORBIT", cleared: false }
          ],
          resolved: false
        };
      } else if (pick === "methane_squall") {
        this.state.titan.squallActive = true;
        crisis = {
          id: `crisis_${this.crisisCounter}`,
          type: "methane_squall",
          eyebrow: "EMERGENCY SCRAMBLE \u2022 TITAN",
          title: "Kraken Mare Methane Squall!",
          description: "Sudden dense methane gusts are buffeting the Titan Rotorcraft! Engage all 3 rotor stabilization relays below to steady the drone.",
          realWorld: "Titan\u2019s thick haze hides seasonal storms that can drop liquid methane rain and carve canyons into water-ice bedrock.",
          mission: "titan",
          timeLeft: 13,
          duration: 13,
          nodes: [
            { label: "GYRO LOCK", cleared: false },
            { label: "ROTOR TRIM", cleared: false },
            { label: "DUNE SHELTER", cleared: false }
          ],
          resolved: false
        };
      } else {
        crisis = {
          id: `crisis_${this.crisisCounter}`,
          type: "signal_fade",
          eyebrow: "EMERGENCY SCRAMBLE \u2022 HELIOPAUSE",
          title: "Interstellar Plasma Signal Fade!",
          description: "A pocket of dense interstellar plasma is scattering Voyager\u2019s faint whisper! Boost all 3 Deep Space Network receiver amplifiers below to restore lock.",
          realWorld: "When Voyager\u2019s radio waves pass through interstellar plasma, scientists actually measure the distortion to calculate how dense space is between stars!",
          mission: "voyager",
          timeLeft: 13,
          duration: 13,
          nodes: [
            { label: "GOLDSTONE AMP", cleared: false },
            { label: "MADRID ARRAY", cleared: false },
            { label: "CANBERRA LOCK", cleared: false }
          ],
          resolved: false
        };
      }
      this.state.activeCrisis = crisis;
      this.emit("sfx", "alarm");
      this.state.logMessage = `ALERT: ${crisis.title} Click the red banner to respond!`;
      this.emit("crisisStarted", crisis);
    }
    step(dt) {
      const s = this.state;
      if (s.screen !== "playing" || s.paused) return;
      const clampedDt = Math.min(dt, 0.1);
      s.elapsed += clampedDt;
      const eu = s.europa;
      if (!eu.complete) {
        const orbitSpeed = eu.innerOrbit ? 0.92 : 0.48;
        eu.orbitAngle = (eu.orbitAngle + orbitSpeed * clampedDt) % (Math.PI * 2);
        eu.radBeltAngle = (eu.radBeltAngle + 0.34 * clampedDt) % (Math.PI * 2);
        eu.radarPulseTimer = Math.max(0, eu.radarPulseTimer - clampedDt);
        eu.inPlume = eu.innerOrbit && angleDiff(eu.orbitAngle, eu.plumeAngle) < 0.48;
        eu.inRadiation = eu.innerOrbit && angleDiff(eu.orbitAngle, eu.radBeltAngle) < (eu.radSpikeActive ? 0.85 : 0.58);
        eu.rtg = clamp(eu.rtg + (eu.innerOrbit ? 5.2 : 8) * clampedDt, 0, 100);
        if (s.dsnAssigned.europa > 0) {
          eu.science = clamp(eu.science + (1.1 + s.dsnAssigned.europa * 0.9) * clampedDt, 0, 100);
        }
        if (eu.inRadiation) {
          const dmg = eu.radSpikeActive ? 6.5 : 3.2;
          eu.health = clamp(eu.health - dmg * clampedDt, 0, 100);
          if (s.elapsed > 14 && !s.seenConcepts.includes("radiation_belt")) {
            this.triggerConceptOnce("radiation_belt");
          }
        } else {
          eu.health = clamp(eu.health + 1.2 * clampedDt, 0, 100);
        }
        eu.gravWindowTimer -= clampedDt;
        if (eu.gravWindowTimer <= 0) {
          eu.gravWindowActive = !eu.gravWindowActive;
          eu.gravWindowTimer = eu.gravWindowActive ? 9.5 : 14;
          if (eu.gravWindowActive) {
            eu.gravWindowAngle = (eu.orbitAngle + 1.45) % (Math.PI * 2);
            this.state.logMessage = "GOLDEN GRAVITY-ASSIST WINDOW open at Europa! Hit GRAV ASSIST inside the gold arc!";
            this.triggerConceptOnce("grav_assist");
          }
        }
      }
      const ti = s.titan;
      if (!ti.complete) {
        ti.windAngle = (ti.windAngle + 0.18 * clampedDt) % (Math.PI * 2);
        ti.windStrength = ti.squallActive ? 0.92 : 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(s.elapsed * 0.45));
        if (ti.windStrength > 0.58 && s.elapsed > 20 && !s.seenConcepts.includes("titan_squall")) {
          this.triggerConceptOnce("titan_squall");
        }
        const target = ti.sites[ti.targetSite];
        if (ti.flying) {
          const dx = target.nx - ti.x;
          const dy = target.ny - ti.y;
          const dist = Math.hypot(dx, dy);
          const speed = 0.24 * (1 - ti.windStrength * 0.28);
          if (dist < 0.025) {
            ti.x = target.nx;
            ti.y = target.ny;
            ti.flying = false;
            this.state.logMessage = `Titan Rotorcraft arrived at ${target.name}! Click LAND / SAMPLE to drill!`;
          } else {
            ti.x += dx / dist * speed * clampedDt;
            ti.y += dy / dist * speed * clampedDt;
          }
          const drain = 7.5 + ti.windStrength * 7.5;
          ti.rtg = clamp(ti.rtg - drain * clampedDt, 0, 100);
          if (ti.windStrength > 0.72) {
            ti.health = clamp(ti.health - 3.6 * clampedDt, 0, 100);
          }
          if (ti.rtg <= 2) {
            ti.flying = false;
            ti.health = clamp(ti.health - 5, 0, 100);
            this.state.logMessage = "Titan Rotorcraft auto-landed on low RTG battery to recharge!";
          }
        } else {
          ti.rtg = clamp(ti.rtg + 12.5 * clampedDt, 0, 100);
          ti.health = clamp(ti.health + 1.8 * clampedDt, 0, 100);
          const dist = Math.hypot(ti.x - target.nx, ti.y - target.ny);
          if (dist < 0.12 && target.sampled < 100) {
            const dsnMult = 1 + s.dsnAssigned.titan * 0.8;
            const passive = 2 * dsnMult * clampedDt;
            target.sampled = clamp(target.sampled + passive * 1.4, 0, 100);
            ti.science = clamp(ti.science + passive, 0, 100);
          }
        }
      }
      const ur = s.uranus;
      if (!ur.complete) {
        ur.chuteCooldown = Math.max(0, ur.chuteCooldown - clampedDt);
        ur.packetPulseTimer = Math.max(0, ur.packetPulseTimer - clampedDt);
        ur.rtg = clamp(ur.rtg + 7.5 * clampedDt, 0, 100);
        ur.targetCorridorCenter = 0.25 * Math.sin(s.elapsed * 0.32);
        const windPush = 0.16 * Math.sin(s.elapsed * 0.75 + 1.2);
        ur.entryAngle = clamp(ur.entryAngle + windPush * clampedDt, -1, 1);
        const err = Math.abs(ur.entryAngle - ur.targetCorridorCenter);
        const inCorridor = err < 0.34;
        if (inCorridor) {
          ur.heatLevel = clamp(ur.heatLevel - 0.35 * clampedDt, 0.12, 1);
          ur.health = clamp(ur.health + 1 * clampedDt, 0, 100);
          const dsnMult = 1 + s.dsnAssigned.uranus * 0.85;
          ur.science = clamp(ur.science + 1.8 * dsnMult * clampedDt, 0, 100);
        } else {
          ur.heatLevel = clamp(ur.heatLevel + 0.45 * clampedDt, 0.12, 1);
          ur.health = clamp(ur.health - (3 + err * 3.8) * clampedDt, 0, 100);
        }
        const fallRate = ur.chuteDeployed ? 2.8 : 5.2;
        ur.altitude -= fallRate * clampedDt;
        if (ur.altitude < 68 && !s.seenConcepts.includes("uranus_chute") && s.elapsed > 8) {
          this.triggerConceptOnce("uranus_chute");
        }
        if (ur.altitude < 12) {
          ur.altitude = 92;
          ur.chuteDeployed = false;
        }
      }
      const vo = s.voyager;
      if (!vo.complete) {
        vo.lockPulseTimer = Math.max(0, vo.lockPulseTimer - clampedDt);
        vo.rtg = clamp(vo.rtg + 5.5 * clampedDt, 0, 100);
        vo.targetFreq += vo.driftVel * clampedDt;
        if (vo.targetFreq > 0.86 || vo.targetFreq < 0.14) {
          vo.driftVel = -vo.driftVel;
          vo.targetFreq = clamp(vo.targetFreq, 0.14, 0.86);
        }
        const diff = Math.abs(vo.dishFreq - vo.targetFreq);
        vo.aligned = diff < 0.12;
        const dishes = s.dsnAssigned.voyager;
        if (vo.aligned && dishes > 0) {
          const gain = (2.1 + dishes * 1.4) * clampedDt;
          vo.science = clamp(vo.science + gain, 0, 100);
          vo.health = clamp(vo.health + 2.8 * clampedDt, 0, 100);
        } else if (vo.aligned && dishes === 0) {
          vo.science = clamp(vo.science + 0.65 * clampedDt, 0, 100);
          vo.health = clamp(vo.health - 1.2 * clampedDt, 0, 100);
        } else {
          const decay = dishes > 0 ? 1.5 : 3.1;
          vo.health = clamp(vo.health - decay * clampedDt, 0, 100);
        }
      }
      if (s.activeCrisis && !s.activeCrisis.resolved) {
        s.activeCrisis.timeLeft -= clampedDt;
        if (s.activeCrisis.timeLeft <= 0) {
          const failed = s.activeCrisis;
          s.activeCrisis = null;
          s.crisisCooldown = 28;
          s.europa.radSpikeActive = false;
          s.titan.squallActive = false;
          if (failed.mission === "all") {
            ["europa", "titan", "uranus", "voyager"].forEach((m) => {
              if (!s[m].complete) s[m].health = clamp(s[m].health - 14, 0, 100);
            });
          } else if (!s[failed.mission].complete) {
            s[failed.mission].health = clamp(s[failed.mission].health - 20, 0, 100);
          }
          this.emit("sfx", "error");
          this.emit("toast", `${failed.title} hit the fleet! Check probe health!`);
          this.emit("crisisEnded", false);
        }
      } else {
        s.crisisCooldown -= clampedDt;
        if (s.crisisCooldown <= 0) {
          this.spawnCrisis();
        }
      }
      this.checkMilestones();
      if (s.screen !== "playing") return;
      const probes = [
        ["europa", "Europa Clipper electronics were overwhelmed by Jupiter\u2019s radiation belts."],
        ["titan", "Titan Rotorcraft lost structural integrity in a methane squall."],
        ["uranus", "Uranus Entry Probe heat shield burned through outside the green entry corridor."],
        ["voyager", "Voyager\u2019s faint interstellar signal was lost beyond the Heliopause."]
      ];
      for (const [m, reason] of probes) {
        if (!s[m].complete && s[m].health <= 0) {
          s.screen = "gameover";
          s.failReason = reason;
          s.highScore = Math.max(s.highScore, s.score);
          this.emit("sfx", "error");
          this.emit("ended", false, reason);
          break;
        }
      }
    }
  };

  // src/ui.ts
  var CommandDeckUI = class {
    sim;
    audio;
    onSaveRequest;
    activeMobileMission = "europa";
    toastTimer = null;
    modalMode = "none";
    // Cached DOM references
    vpElements;
    cardElements;
    constructor(sim, audio, onSaveRequest) {
      this.sim = sim;
      this.audio = audio;
      this.onSaveRequest = onSaveRequest;
      this.vpElements = {
        europa: document.getElementById("vp-europa"),
        titan: document.getElementById("vp-titan"),
        uranus: document.getElementById("vp-uranus"),
        voyager: document.getElementById("vp-voyager")
      };
      this.cardElements = {
        europa: document.getElementById("card-europa"),
        titan: document.getElementById("card-titan"),
        uranus: document.getElementById("card-uranus"),
        voyager: document.getElementById("card-voyager")
      };
      this.buildStaticStrips();
      this.bindControls();
      this.bindSimEvents();
    }
    getViewportRects() {
      const out = {};
      ["europa", "titan", "uranus", "voyager"].forEach((m) => {
        const el = this.vpElements[m];
        const r = el.getBoundingClientRect();
        out[m] = {
          x: r.left,
          y: r.top,
          w: r.width,
          h: r.height,
          visible: r.width > 10 && r.height > 10
        };
      });
      return out;
    }
    buildStaticStrips() {
      const glossStrip = document.getElementById("glossary-strip");
      glossStrip.innerHTML = "";
      for (const term of GLOSSARY_TERMS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "glossary-chip";
        btn.textContent = term.shortLabel;
        btn.title = term.definition;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.openGlossary(term.id);
        });
        glossStrip.appendChild(btn);
      }
      const badgeStrip = document.getElementById("badges-strip");
      badgeStrip.innerHTML = "";
      for (const b of BADGE_DEFS) {
        const pip = document.createElement("div");
        pip.className = "badge-pip";
        pip.id = `badge-pip-${b.id}`;
        pip.textContent = b.icon;
        pip.title = `${b.name}: ${b.description}`;
        pip.addEventListener("click", () => {
          this.showToast(`${b.icon} ${b.name} \u2014 ${b.description}`);
        });
        badgeStrip.appendChild(pip);
      }
    }
    bindControls() {
      const startBtn = document.getElementById("btn-start-mission");
      startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.startMissionFlow(false);
      });
      document.getElementById("title-overlay").addEventListener("click", () => {
        if (this.sim.state.screen === "title") {
          this.startMissionFlow(false);
        }
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.openGlossary();
      });
      document.getElementById("btn-tutorial").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.state.tutorialActive = true;
        this.sim.state.tutorialStep = 0;
        this.sim.state.paused = true;
        this.renderTutorialModal();
      });
      document.getElementById("btn-pause").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.state.screen !== "playing" || this.modalMode !== "none") return;
        this.sim.state.paused = !this.sim.state.paused;
        this.audio.playSfx("click");
        this.sync();
      });
      document.getElementById("btn-mute").addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        document.getElementById("btn-mute").textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      });
      document.querySelectorAll("#mobile-tabs .mobile-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          const mission = btn.dataset.mission;
          this.setMobileMission(mission);
          this.audio.playSfx("click");
        });
      });
      ["europa", "titan", "uranus", "voyager"].forEach((m) => {
        document.getElementById(`dsn-btn-${m}`).addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.sim.cycleDish(m);
          this.sync();
        });
      });
      document.getElementById("act-europa-orbit").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.europaToggleOrbit();
      });
      document.getElementById("act-europa-radar").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.europaPulseRadar();
      });
      document.getElementById("act-europa-grav").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.europaGravAssist();
      });
      this.vpElements.europa.addEventListener("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.state.europa.gravWindowActive) {
          this.sim.europaGravAssist();
        } else {
          this.sim.europaPulseRadar();
        }
      });
      document.getElementById("act-titan-next").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.titanSelectSite();
      });
      document.getElementById("act-titan-land").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.titanLandOrSample();
      });
      this.vpElements.titan.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        const rect = this.vpElements.titan.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        let bestIdx = 0;
        let bestDist = Infinity;
        this.sim.state.titan.sites.forEach((s, idx) => {
          const d = Math.hypot(s.nx - nx, s.ny - ny);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        this.sim.titanSelectSite(bestIdx);
      });
      document.getElementById("act-uranus-up").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.uranusPitch(-0.18);
      });
      document.getElementById("act-uranus-dn").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.uranusPitch(0.18);
      });
      document.getElementById("act-uranus-chute").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.uranusDeployChuteOrBeam();
      });
      this.vpElements.uranus.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        const rect = this.vpElements.uranus.getBoundingClientRect();
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        if (ny < 0.45) this.sim.uranusPitch(-0.18);
        else if (ny > 0.55) this.sim.uranusPitch(0.18);
        else this.sim.uranusDeployChuteOrBeam();
      });
      document.getElementById("act-voyager-left").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.voyagerTune(-0.07);
      });
      document.getElementById("act-voyager-right").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.voyagerTune(0.07);
      });
      document.getElementById("act-voyager-lock").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.voyagerLockPing();
      });
      this.vpElements.voyager.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        const rect = this.vpElements.voyager.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        this.sim.voyagerSetFreq(nx);
        if (this.sim.state.voyager.aligned) {
          this.sim.voyagerLockPing();
        }
      });
      document.getElementById("crisis-banner").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.state.activeCrisis) {
          this.openCrisisModal(this.sim.state.activeCrisis);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.state.screen !== "playing" || this.modalMode !== "none") return;
        const k = e.key.toLowerCase();
        if (k === "1") this.sim.cycleDish("europa");
        else if (k === "2") this.sim.cycleDish("titan");
        else if (k === "3") this.sim.cycleDish("uranus");
        else if (k === "4") this.sim.cycleDish("voyager");
        else if (k === "q") this.sim.europaPulseRadar();
        else if (k === "a") this.sim.europaToggleOrbit();
        else if (k === "g") this.sim.europaGravAssist();
        else if (k === "w") this.sim.titanSelectSite();
        else if (k === "s") this.sim.titanLandOrSample();
        else if (k === "e" || k === "arrowup") this.sim.uranusPitch(-0.16);
        else if (k === "r" || k === "arrowdown") this.sim.uranusPitch(0.16);
        else if (k === " ") {
          e.preventDefault();
          this.sim.uranusDeployChuteOrBeam();
        } else if (k === "arrowleft") this.sim.voyagerTune(-0.06);
        else if (k === "arrowright") this.sim.voyagerTune(0.06);
        else if (k === "enter") this.sim.voyagerLockPing();
      });
    }
    bindSimEvents() {
      this.sim.on("sfx", (name) => this.audio.playSfx(name));
      this.sim.on("toast", (msg) => this.showToast(msg));
      this.sim.on("concept", (id) => this.openConceptModal(id));
      this.sim.on("crisisStarted", (crisis) => {
        const banner = document.getElementById("crisis-banner");
        document.getElementById("crisis-banner-title").textContent = crisis.title;
        banner.classList.add("show");
      });
      this.sim.on("crisisEnded", () => {
        document.getElementById("crisis-banner").classList.remove("show");
        if (this.modalMode === "crisis") {
          this.closeModal();
        }
      });
      this.sim.on("badgeUnlocked", () => {
        this.onSaveRequest();
        this.sync();
      });
      this.sim.on("ended", (victory, reason) => {
        this.onSaveRequest();
        this.openEndModal(victory, reason);
      });
    }
    startMissionFlow(skipTutorial = false) {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("dish");
      document.getElementById("title-overlay").classList.remove("show");
      document.getElementById("hud-root").classList.remove("hidden-on-title");
      document.getElementById("crisis-banner").classList.remove("show");
      this.closeModal();
      this.sim.startNewRun(!skipTutorial);
      if (!skipTutorial) {
        this.renderTutorialModal();
      }
      this.sync();
    }
    setMobileMission(mission) {
      this.activeMobileMission = mission;
      ["europa", "titan", "uranus", "voyager"].forEach((m) => {
        this.cardElements[m].classList.toggle("mobile-active", m === mission);
      });
      document.querySelectorAll("#mobile-tabs .mobile-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mission === mission);
      });
    }
    showToast(msg) {
      const el = document.getElementById("toast-bar");
      el.textContent = msg;
      el.classList.add("show");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        el.classList.remove("show");
      }, 3200);
    }
    clearHighlights() {
      Object.values(this.cardElements).forEach((el) => el.classList.remove("tutorial-highlight"));
    }
    closeModal() {
      this.modalMode = "none";
      this.clearHighlights();
      document.getElementById("modal-overlay").classList.remove("show");
      document.getElementById("modal-card").classList.remove("crisis-card");
      document.getElementById("tutorial-dock").classList.remove("show");
      if (this.sim.state.screen === "playing") {
        this.sim.state.tutorialActive = false;
        this.sim.state.paused = false;
      }
    }
    renderTutorialModal() {
      const stepIdx = this.sim.state.tutorialStep;
      const step = TUTORIAL_STEPS[stepIdx];
      if (!step) {
        this.closeModal();
        return;
      }
      this.modalMode = "none";
      document.getElementById("modal-overlay").classList.remove("show");
      this.clearHighlights();
      if (step.highlightMission && step.highlightMission !== "dsn") {
        this.cardElements[step.highlightMission].classList.add("tutorial-highlight");
      }
      const dock = document.getElementById("tutorial-dock");
      document.getElementById("tut-eyebrow").textContent = `${step.eyebrow} \u2014 ${step.title}`;
      document.getElementById("tut-body").textContent = step.body;
      const skipBtn = document.getElementById("tut-skip");
      const nextBtn = document.getElementById("tut-next");
      nextBtn.textContent = stepIdx < TUTORIAL_STEPS.length - 1 ? "NEXT \u2192" : "DONE";
      skipBtn.onclick = () => {
        this.audio.playSfx("click");
        this.closeModal();
      };
      nextBtn.onclick = () => {
        this.audio.playSfx("dish");
        if (stepIdx < TUTORIAL_STEPS.length - 1) {
          this.sim.state.tutorialStep += 1;
          this.renderTutorialModal();
        } else {
          this.closeModal();
        }
      };
      dock.classList.add("show");
    }
    openConceptModal(conceptId) {
      const c = CONCEPT_POPUPS[conceptId];
      if (!c) return;
      this.modalMode = "concept";
      const overlay = document.getElementById("modal-overlay");
      document.getElementById("modal-card").classList.remove("crisis-card");
      document.getElementById("modal-eyebrow").textContent = c.eyebrow;
      document.getElementById("modal-title").textContent = c.title;
      document.getElementById("modal-body").textContent = c.body;
      const rw = document.getElementById("modal-real-world");
      rw.style.display = "block";
      rw.innerHTML = `<strong>Real-World Connection:</strong> ${c.realWorld}`;
      document.getElementById("modal-custom-area").innerHTML = "";
      const footer = document.getElementById("modal-footer");
      footer.innerHTML = "";
      const okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = "btn-deck accent-emerald";
      okBtn.textContent = "GOT IT \u2014 RESUME";
      okBtn.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
      footer.appendChild(okBtn);
      overlay.classList.add("show");
    }
    openGlossary(focusTermId) {
      this.modalMode = "glossary";
      if (this.sim.state.screen === "playing") {
        this.sim.state.paused = true;
      }
      const overlay = document.getElementById("modal-overlay");
      document.getElementById("modal-card").classList.remove("crisis-card");
      document.getElementById("modal-eyebrow").textContent = "K\u201312 MISSION GLOSSARY";
      document.getElementById("modal-title").textContent = "Outer Solar System Field Guide";
      document.getElementById("modal-body").textContent = "Plain-language explanations of the spacecraft engineering and planetary science powering your four voyages:";
      document.getElementById("modal-real-world").style.display = "none";
      const custom = document.getElementById("modal-custom-area");
      const list = document.createElement("div");
      list.className = "glossary-list";
      const ordered = focusTermId ? [
        ...GLOSSARY_TERMS.filter((t) => t.id === focusTermId),
        ...GLOSSARY_TERMS.filter((t) => t.id !== focusTermId)
      ] : GLOSSARY_TERMS;
      for (const item of ordered) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `<h4>${item.term}</h4><p>${item.definition}<br/><strong style="color:#7dd3fc">Real World:</strong> ${item.realWorld}</p>`;
        list.appendChild(div);
      }
      custom.innerHTML = "";
      custom.appendChild(list);
      const footer = document.getElementById("modal-footer");
      footer.innerHTML = "";
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "btn-deck accent-emerald";
      closeBtn.textContent = "CLOSE GLOSSARY";
      closeBtn.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
      footer.appendChild(closeBtn);
      overlay.classList.add("show");
    }
    openCrisisModal(crisis) {
      this.modalMode = "crisis";
      const overlay = document.getElementById("modal-overlay");
      document.getElementById("modal-card").classList.add("crisis-card");
      document.getElementById("modal-eyebrow").textContent = crisis.eyebrow;
      document.getElementById("modal-title").textContent = crisis.title;
      document.getElementById("modal-body").textContent = crisis.description;
      const rw = document.getElementById("modal-real-world");
      rw.style.display = "block";
      rw.innerHTML = `<strong>Real-World Context:</strong> ${crisis.realWorld}`;
      const custom = document.getElementById("modal-custom-area");
      custom.innerHTML = `
      <div class="crisis-timer-bar"><div class="crisis-timer-fill" id="crisis-modal-timer" style="width:100%"></div></div>
      <div class="scramble-grid" id="crisis-scramble-grid"></div>
    `;
      const grid = document.getElementById("crisis-scramble-grid");
      crisis.nodes.forEach((node, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `scramble-node${node.cleared ? " cleared" : ""}`;
        btn.textContent = node.cleared ? `\u2713 ${node.label}` : node.label;
        btn.addEventListener("click", () => {
          this.sim.clickCrisisNode(idx);
          if (this.sim.state.activeCrisis) {
            btn.classList.add("cleared");
            btn.textContent = `\u2713 ${node.label}`;
          }
        });
        grid.appendChild(btn);
      });
      const footer = document.getElementById("modal-footer");
      footer.innerHTML = "";
      const hideBtn = document.createElement("button");
      hideBtn.type = "button";
      hideBtn.className = "btn-deck";
      hideBtn.textContent = "MINIMIZE";
      hideBtn.addEventListener("click", () => {
        this.modalMode = "none";
        document.getElementById("modal-overlay").classList.remove("show");
      });
      footer.appendChild(hideBtn);
      overlay.classList.add("show");
    }
    openEndModal(victory, reason) {
      this.modalMode = "end";
      const overlay = document.getElementById("modal-overlay");
      const card = document.getElementById("modal-card");
      card.classList.toggle("crisis-card", !victory);
      document.getElementById("modal-eyebrow").textContent = victory ? "GRAND TOUR ACHIEVED" : "MISSION ANOMALY DEBRIEF";
      document.getElementById("modal-title").textContent = victory ? "Outer Solar System Conquered!" : "Voyage Interrupted";
      document.getElementById("modal-body").textContent = `${reason} Final Score: ${this.sim.state.score} (Best: ${this.sim.state.highScore}). Badges Earned: ${this.sim.state.unlockedBadges.length}/${BADGE_DEFS.length}.`;
      const rw = document.getElementById("modal-real-world");
      rw.style.display = "block";
      rw.innerHTML = victory ? "<strong>Commander Commendation:</strong> Just like NASA\u2019s real outer-planet teams, you balanced Deep Space Network antennas, RTG nuclear power, and gravity assists across billions of kilometers!" : "<strong>Flight Director Tip:</strong> Keep at least 1 DSN dish on Voyager, pull Europa Clipper to Outer Orbit during red radiation spikes, and pitch Uranus into the green corridor!";
      document.getElementById("modal-custom-area").innerHTML = "";
      const footer = document.getElementById("modal-footer");
      footer.innerHTML = "";
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn-primary-cta";
      retryBtn.textContent = victory ? "FLY NEW GRAND TOUR" : "RETRY MISSION";
      retryBtn.addEventListener("click", () => {
        this.startMissionFlow(true);
      });
      footer.appendChild(retryBtn);
      overlay.classList.add("show");
    }
    sync() {
      const s = this.sim.state;
      const free = this.sim.getDsnFree();
      const used = this.sim.getDsnUsed();
      document.getElementById("hud-tour-pct").textContent = `${this.sim.getTourProgress()}%`;
      document.getElementById("hud-score").textContent = `${s.score}`;
      document.getElementById("title-best-score").textContent = `${Math.max(s.highScore, s.score)}`;
      document.getElementById("dsn-free-label").textContent = `${free}/${s.dsnTotal} FREE`;
      document.getElementById("btn-pause").textContent = s.paused ? "RESUME" : "PAUSE";
      document.getElementById("log-text").textContent = s.logMessage;
      const dots = document.querySelectorAll("#dsn-dish-dots .dish-dot");
      dots.forEach((dot, i) => {
        dot.classList.toggle("used", i < used);
      });
      ["europa", "titan", "uranus", "voyager"].forEach((m) => {
        const data = s[m];
        const dishes = s.dsnAssigned[m];
        const sciEl = document.getElementById(`bar-${m}-sci`);
        const hpEl = document.getElementById(`bar-${m}-hp`);
        const rtgEl = document.getElementById(`bar-${m}-rtg`);
        sciEl.style.width = `${Math.round(data.science)}%`;
        hpEl.style.width = `${Math.round(data.health)}%`;
        hpEl.classList.toggle("low", data.health < 35);
        rtgEl.style.width = `${Math.round(data.rtg)}%`;
        const dsnBtn = document.getElementById(`dsn-btn-${m}`);
        dsnBtn.textContent = dishes > 0 ? `DISH \xD7${dishes}` : "+DISH";
        dsnBtn.classList.toggle("active", dishes > 0);
        const card = this.cardElements[m];
        card.classList.toggle("dsn-linked", dishes > 0 && !data.complete);
        card.classList.toggle("complete-state", data.complete);
        card.classList.toggle("alert-state", !data.complete && data.health < 35);
        document.getElementById(`done-${m}`).classList.toggle("show", data.complete);
        const mtab = document.getElementById(`mtab-${m}`);
        if (mtab) {
          mtab.textContent = data.complete ? "DONE" : `${Math.round(data.science)}%`;
          const tabBtn = mtab.parentElement;
          tabBtn.classList.toggle("alert", !data.complete && data.health < 35);
          tabBtn.classList.toggle("done", data.complete);
        }
      });
      const eu = s.europa;
      document.getElementById("status-europa").textContent = eu.gravWindowActive ? "\u2605 GRAVITY-ASSIST WINDOW OPEN!" : eu.inRadiation ? "\u26A0 RADIATION BELT \u2014 PULL OUT!" : eu.inPlume ? "ICE PLUME DETECTED \u2014 PULSE RADAR!" : `${eu.innerOrbit ? "INNER" : "OUTER"} ORBIT \u2022 ${Math.round(eu.science)}% SCI`;
      document.getElementById("act-europa-grav").classList.toggle("glow-pulse", eu.gravWindowActive);
      const ti = s.titan;
      const site = ti.sites[ti.targetSite];
      document.getElementById("status-titan").textContent = ti.squallActive ? "\u26A0 METHANE SQUALL \u2014 LAND NOW!" : ti.flying ? `FLYING TO ${site.name.toUpperCase()}` : `AT ${site.name.toUpperCase()} \u2022 ${Math.round(site.sampled)}%`;
      const ur = s.uranus;
      const inCorr = Math.abs(ur.entryAngle - ur.targetCorridorCenter) < 0.34;
      document.getElementById("status-uranus").textContent = inCorr ? `GREEN CORRIDOR \u2022 ALT ${Math.round(ur.altitude)}KM` : ur.entryAngle > ur.targetCorridorCenter ? "\u26A0 TOO STEEP \u2014 PITCH UP!" : "\u26A0 TOO SHALLOW \u2014 PITCH DN!";
      const vo = s.voyager;
      document.getElementById("status-voyager").textContent = vo.aligned ? `WAVE ALIGNED! ${s.dsnAssigned.voyager > 0 ? "LOCKING SIGNAL" : "ADD DSN DISH!"}` : `TUNE WAVE \u2022 ${s.dsnAssigned.voyager} DISH LINKED`;
      for (const b of BADGE_DEFS) {
        const pip = document.getElementById(`badge-pip-${b.id}`);
        if (pip) {
          pip.classList.toggle("unlocked", s.unlockedBadges.includes(b.id));
        }
      }
      if (this.modalMode === "crisis" && s.activeCrisis) {
        const timerEl = document.getElementById("crisis-modal-timer");
        if (timerEl) {
          const pct = Math.max(0, s.activeCrisis.timeLeft / s.activeCrisis.duration * 100);
          timerEl.style.width = `${pct}%`;
        }
      }
    }
  };

  // src/main.ts
  var DEFAULT_PERSIST = {
    highScore: 0,
    unlockedBadges: []
  };
  function boot() {
    const audio = new CommandAudio();
    void audio.init();
    const sim = new GrandTourSimulation(0, []);
    const persistNow = () => {
      void saveState("grand_tour_records", {
        highScore: Math.max(sim.state.highScore, sim.state.score),
        unlockedBadges: [...sim.state.unlockedBadges]
      });
    };
    const ui = new CommandDeckUI(sim, audio, persistNow);
    void loadState("grand_tour_records", DEFAULT_PERSIST).then((saved) => {
      if (saved && Number.isFinite(saved.highScore)) {
        sim.state.highScore = Math.max(sim.state.highScore, saved.highScore);
      }
      if (saved && Array.isArray(saved.unlockedBadges)) {
        for (const b of saved.unlockedBadges) {
          if (!sim.state.unlockedBadges.includes(b)) {
            sim.state.unlockedBadges.push(b);
          }
        }
      }
      ui.sync();
    });
    registerAutoSave(
      () => ({
        grand_tour_records: {
          highScore: Math.max(sim.state.highScore, sim.state.score),
          unlockedBadges: [...sim.state.unlockedBadges]
        }
      }),
      { intervalMs: 12e3 }
    );
    const scene = new CommandDeckScene();
    scene.bindDependencies(sim, () => ui.getViewportRects());
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-canvas-host",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050a18",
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
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const syncLoop = () => {
      ui.sync();
      window.requestAnimationFrame(syncLoop);
    };
    window.requestAnimationFrame(syncLoop);
    window.game = {
      get state() {
        const s = sim.state;
        const aliveProbes = ["europa", "titan", "uranus", "voyager"].filter(
          (m) => s[m].health > 0
        ).length;
        return {
          screen: s.screen === "victory" ? "gameover" : s.screen,
          score: s.score,
          lives: aliveProbes,
          tourProgress: sim.getTourProgress(),
          dsnFree: sim.getDsnFree(),
          paused: s.paused,
          activeCrisis: s.activeCrisis ? s.activeCrisis.type : null,
          badges: [...s.unlockedBadges],
          player: {
            europaScience: Math.round(s.europa.science),
            titanScience: Math.round(s.titan.science),
            uranusScience: Math.round(s.uranus.science),
            voyagerScience: Math.round(s.voyager.science)
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        const wasPaused = sim.state.paused;
        sim.state.paused = false;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        sim.state.paused = wasPaused;
        ui.sync();
      },
      pause() {
        sim.state.paused = true;
        ui.sync();
      },
      resume() {
        sim.state.paused = false;
        ui.sync();
      },
      startMission(skipTutorial = true) {
        ui.startMissionFlow(skipTutorial);
      },
      assignDish(mission, delta) {
        sim.assignDish(mission, delta);
        ui.sync();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWtkejJZcC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IENvbW1hbmRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ29tbWFuZERlY2tTY2VuZSB9IGZyb20gJy4vc2NlbmUnO1xuaW1wb3J0IHsgR3JhbmRUb3VyU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBDb21tYW5kRGVja1VJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7IE1pc3Npb25JZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGVyc2lzdGVkRGF0YSB7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICB1bmxvY2tlZEJhZGdlczogc3RyaW5nW107XG59XG5cbmNvbnN0IERFRkFVTFRfUEVSU0lTVDogUGVyc2lzdGVkRGF0YSA9IHtcbiAgaGlnaFNjb3JlOiAwLFxuICB1bmxvY2tlZEJhZGdlczogW11cbn07XG5cbmZ1bmN0aW9uIGJvb3QoKTogdm9pZCB7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IENvbW1hbmRBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBjb25zdCBzaW0gPSBuZXcgR3JhbmRUb3VyU2ltdWxhdGlvbigwLCBbXSk7XG5cbiAgY29uc3QgcGVyc2lzdE5vdyA9ICgpID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZTxQZXJzaXN0ZWREYXRhPignZ3JhbmRfdG91cl9yZWNvcmRzJywge1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChzaW0uc3RhdGUuaGlnaFNjb3JlLCBzaW0uc3RhdGUuc2NvcmUpLFxuICAgICAgdW5sb2NrZWRCYWRnZXM6IFsuLi5zaW0uc3RhdGUudW5sb2NrZWRCYWRnZXNdXG4gICAgfSk7XG4gIH07XG5cbiAgY29uc3QgdWkgPSBuZXcgQ29tbWFuZERlY2tVSShzaW0sIGF1ZGlvLCBwZXJzaXN0Tm93KTtcblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlZCByZWNvcmRzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgU3RhcnQgQ1RBIG9yIGJvb3RcbiAgdm9pZCBsb2FkU3RhdGU8UGVyc2lzdGVkRGF0YT4oJ2dyYW5kX3RvdXJfcmVjb3JkcycsIERFRkFVTFRfUEVSU0lTVCkudGhlbigoc2F2ZWQpID0+IHtcbiAgICBpZiAoc2F2ZWQgJiYgTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkpIHtcbiAgICAgIHNpbS5zdGF0ZS5oaWdoU2NvcmUgPSBNYXRoLm1heChzaW0uc3RhdGUuaGlnaFNjb3JlLCBzYXZlZC5oaWdoU2NvcmUpO1xuICAgIH1cbiAgICBpZiAoc2F2ZWQgJiYgQXJyYXkuaXNBcnJheShzYXZlZC51bmxvY2tlZEJhZGdlcykpIHtcbiAgICAgIGZvciAoY29uc3QgYiBvZiBzYXZlZC51bmxvY2tlZEJhZGdlcykge1xuICAgICAgICBpZiAoIXNpbS5zdGF0ZS51bmxvY2tlZEJhZGdlcy5pbmNsdWRlcyhiKSkge1xuICAgICAgICAgIHNpbS5zdGF0ZS51bmxvY2tlZEJhZGdlcy5wdXNoKGIpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHVpLnN5bmMoKTtcbiAgfSk7XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgZ3JhbmRfdG91cl9yZWNvcmRzOiB7XG4gICAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoc2ltLnN0YXRlLmhpZ2hTY29yZSwgc2ltLnN0YXRlLnNjb3JlKSxcbiAgICAgICAgdW5sb2NrZWRCYWRnZXM6IFsuLi5zaW0uc3RhdGUudW5sb2NrZWRCYWRnZXNdXG4gICAgICB9XG4gICAgfSksXG4gICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgQ29tbWFuZERlY2tTY2VuZSgpO1xuICBzY2VuZS5iaW5kRGVwZW5kZW5jaWVzKHNpbSwgKCkgPT4gdWkuZ2V0Vmlld3BvcnRSZWN0cygpKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNhbnZhcy1ob3N0JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA1MGExOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJ1xuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV1cbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBTbW9vdGggSFVEIHN5bmMgbG9vcFxuICBjb25zdCBzeW5jTG9vcCA9ICgpID0+IHtcbiAgICB1aS5zeW5jKCk7XG4gICAgd2luZG93LnJlcXVlc3RBbmltYXRpb25GcmFtZShzeW5jTG9vcCk7XG4gIH07XG4gIHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUoc3luY0xvb3ApO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgcyA9IHNpbS5zdGF0ZTtcbiAgICAgIGNvbnN0IGFsaXZlUHJvYmVzID0gKFsnZXVyb3BhJywgJ3RpdGFuJywgJ3VyYW51cycsICd2b3lhZ2VyJ10gYXMgTWlzc2lvbklkW10pLmZpbHRlcihcbiAgICAgICAgKG0pID0+IHNbbV0uaGVhbHRoID4gMFxuICAgICAgKS5sZW5ndGg7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHMuc2NyZWVuID09PSAndmljdG9yeScgPyAnZ2FtZW92ZXInIDogcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzLnNjb3JlLFxuICAgICAgICBsaXZlczogYWxpdmVQcm9iZXMsXG4gICAgICAgIHRvdXJQcm9ncmVzczogc2ltLmdldFRvdXJQcm9ncmVzcygpLFxuICAgICAgICBkc25GcmVlOiBzaW0uZ2V0RHNuRnJlZSgpLFxuICAgICAgICBwYXVzZWQ6IHMucGF1c2VkLFxuICAgICAgICBhY3RpdmVDcmlzaXM6IHMuYWN0aXZlQ3Jpc2lzID8gcy5hY3RpdmVDcmlzaXMudHlwZSA6IG51bGwsXG4gICAgICAgIGJhZGdlczogWy4uLnMudW5sb2NrZWRCYWRnZXNdLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBldXJvcGFTY2llbmNlOiBNYXRoLnJvdW5kKHMuZXVyb3BhLnNjaWVuY2UpLFxuICAgICAgICAgIHRpdGFuU2NpZW5jZTogTWF0aC5yb3VuZChzLnRpdGFuLnNjaWVuY2UpLFxuICAgICAgICAgIHVyYW51c1NjaWVuY2U6IE1hdGgucm91bmQocy51cmFudXMuc2NpZW5jZSksXG4gICAgICAgICAgdm95YWdlclNjaWVuY2U6IE1hdGgucm91bmQocy52b3lhZ2VyLnNjaWVuY2UpXG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGNvbnN0IHdhc1BhdXNlZCA9IHNpbS5zdGF0ZS5wYXVzZWQ7XG4gICAgICBzaW0uc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgc2ltLnN0YXRlLnBhdXNlZCA9IHdhc1BhdXNlZDtcbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICBzdGFydE1pc3Npb24oc2tpcFR1dG9yaWFsID0gdHJ1ZSkge1xuICAgICAgdWkuc3RhcnRNaXNzaW9uRmxvdyhza2lwVHV0b3JpYWwpO1xuICAgIH0sXG4gICAgYXNzaWduRGlzaChtaXNzaW9uOiBNaXNzaW9uSWQsIGRlbHRhOiBudW1iZXIpIHtcbiAgICAgIHNpbS5hc3NpZ25EaXNoKG1pc3Npb24sIGRlbHRhKTtcbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9XG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdkaXNoJ1xuICB8ICdyYWRhcidcbiAgfCAnZ3JhdidcbiAgfCAncm90b3InXG4gIHwgJ2NodXRlJ1xuICB8ICdsb2NrJ1xuICB8ICdhbGFybSdcbiAgfCAnYmFkZ2UnXG4gIHwgJ2Vycm9yJ1xuICB8ICd2aWN0b3J5JztcblxuZXhwb3J0IGNsYXNzIENvbW1hbmRBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2dyYW5kX3RvdXJfY29tbWFuZF9tdXRlJ1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWdyLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vZGVlcF9zcGFjZV9iZ20ubXAzJyB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiAxMjAwIH0pO1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTZngobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1nci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIHRyeSB7XG4gICAgICBzd2l0Y2ggKG5hbWUpIHtcbiAgICAgICAgY2FzZSAnY2xpY2snOlxuICAgICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgNjgwLCA4NjAsIDAuMDU1LCAndHJpYW5nbGUnLCAwLjE4LCBub3cpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdkaXNoJzpcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDQyMCwgNzQwLCAwLjExLCAnc2luZScsIDAuMjIsIG5vdyk7XG4gICAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCA3NDAsIDk5MCwgMC4xLCAnc2luZScsIDAuMTUsIG5vdyArIDAuMDYpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdyYWRhcic6XG4gICAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCA5MjAsIDE0ODAsIDAuMTQsICdzaW5lJywgMC4yNCwgbm93KTtcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDE0ODAsIDYyMCwgMC4xOCwgJ3NpbmUnLCAwLjE0LCBub3cgKyAwLjExKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnZ3Jhdic6XG4gICAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAyODAsIDg4MCwgMC4yOCwgJ3Nhd3Rvb3RoJywgMC4xOCwgbm93KTtcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDU2MCwgMTE4MCwgMC4yNSwgJ3RyaWFuZ2xlJywgMC4yLCBub3cgKyAwLjA4KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAncm90b3InOlxuICAgICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgMTgwLCAyNjAsIDAuMTgsICd0cmlhbmdsZScsIDAuMjIsIG5vdyk7XG4gICAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAyNjAsIDMyMCwgMC4xNiwgJ3NpbmUnLCAwLjE0LCBub3cgKyAwLjA4KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnY2h1dGUnOlxuICAgICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgNTIwLCAzMTAsIDAuMTYsICdzaW5lJywgMC4yMiwgbm93KTtcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDY0MCwgOTYwLCAwLjE0LCAndHJpYW5nbGUnLCAwLjE4LCBub3cgKyAwLjEpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdsb2NrJzpcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDU4NywgODgwLCAwLjEsICdzaW5lJywgMC4yMiwgbm93KTtcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDg4MCwgMTE3NSwgMC4xNCwgJ3NpbmUnLCAwLjIyLCBub3cgKyAwLjA5KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnYWxhcm0nOlxuICAgICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgNTIwLCA0NDAsIDAuMTYsICdzYXd0b290aCcsIDAuMiwgbm93KTtcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDUyMCwgNDQwLCAwLjE2LCAnc2F3dG9vdGgnLCAwLjIsIG5vdyArIDAuMjIpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdlcnJvcic6XG4gICAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCAyNDAsIDE1MCwgMC4xNCwgJ3Nhd3Rvb3RoJywgMC4xOCwgbm93KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnYmFkZ2UnOlxuICAgICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgNTIzLjI1LCA1MjMuMjUsIDAuMSwgJ3RyaWFuZ2xlJywgMC4yMiwgbm93KTtcbiAgICAgICAgICB0aGlzLnRvbmUoY3R4LCBvdXQsIDY1OS4yNSwgNjU5LjI1LCAwLjEsICd0cmlhbmdsZScsIDAuMjIsIG5vdyArIDAuMDkpO1xuICAgICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgNzgzLjk5LCA3ODMuOTksIDAuMTQsICd0cmlhbmdsZScsIDAuMjQsIG5vdyArIDAuMTgpO1xuICAgICAgICAgIHRoaXMudG9uZShjdHgsIG91dCwgMTA0Ni41LCAxMDQ2LjUsIDAuMjYsICdzaW5lJywgMC4yNSwgbm93ICsgMC4yOCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3ZpY3RvcnknOlxuICAgICAgICAgIFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNV0uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgICAgICAgdGhpcy50b25lKGN0eCwgb3V0LCBmcmVxLCBmcmVxLCAwLjI0LCAndHJpYW5nbGUnLCAwLjIyLCBub3cgKyBpICogMC4xKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyBzY2hlZHVsaW5nIGVkZ2UgY2FzZXNcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvbmUoXG4gICAgY3R4OiBBdWRpb0NvbnRleHQsXG4gICAgZGVzdDogQXVkaW9Ob2RlLFxuICAgIHN0YXJ0RnJlcTogbnVtYmVyLFxuICAgIGVuZEZyZXE6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIHBlYWtHYWluOiBudW1iZXIsXG4gICAgc3RhcnRUaW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShzdGFydEZyZXEsIHN0YXJ0VGltZSk7XG4gICAgaWYgKHN0YXJ0RnJlcSAhPT0gZW5kRnJlcSkge1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDQwLCBlbmRGcmVxKSwgc3RhcnRUaW1lICsgZHVyYXRpb24pO1xuICAgIH1cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwZWFrR2Fpbiwgc3RhcnRUaW1lICsgMC4wMTUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lICsgZHVyYXRpb24pO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQoc3RhcnRUaW1lKTtcbiAgICBvc2Muc3RvcChzdGFydFRpbWUgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBHcmFuZFRvdXJTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgTWlzc2lvbklkLCBWaWV3cG9ydFJlY3QgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIENvbW1hbmREZWNrU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IEdyYW5kVG91clNpbXVsYXRpb247XG4gIHByaXZhdGUgZ2V0Vmlld3BvcnRSZWN0cyE6ICgpID0+IFJlY29yZDxNaXNzaW9uSWQsIFZpZXdwb3J0UmVjdD47XG5cbiAgcHJpdmF0ZSBiZ1NwYWNlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpdGFuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdXJhbnVzQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBldXJvcGFNb29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNsaXBwZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcm90b3JTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdXJhbnVzU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZveWFnZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBnZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhcnM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgYTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQ29tbWFuZERlY2tTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZERlcGVuZGVuY2llcyhcbiAgICBzaW06IEdyYW5kVG91clNpbXVsYXRpb24sXG4gICAgZ2V0UmVjdHM6ICgpID0+IFJlY29yZDxNaXNzaW9uSWQsIFZpZXdwb3J0UmVjdD5cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5nZXRWaWV3cG9ydFJlY3RzID0gZ2V0UmVjdHM7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlZXBfc3BhY2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2RlZXBfc3BhY2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aXRhbl9zdXJmYWNlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aXRhbl9zdXJmYWNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndXJhbnVzX2Nsb3VkcycsICdhc3NldHMvYmFja2dyb3VuZHMvdXJhbnVzX2Nsb3Vkcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2V1cm9wYV9tb29uJywgJ2Fzc2V0cy9zcHJpdGVzL2V1cm9wYV9tb29uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2xpcHBlcl9wcm9iZScsICdhc3NldHMvc3ByaXRlcy9jbGlwcGVyX3Byb2JlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGl0YW5fcm90b3JjcmFmdCcsICdhc3NldHMvc3ByaXRlcy90aXRhbl9yb3RvcmNyYWZ0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndXJhbnVzX3Byb2JlJywgJ2Fzc2V0cy9zcHJpdGVzL3VyYW51c19wcm9iZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZveWFnZXJfcHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvdm95YWdlcl9wcm9iZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZ1NwYWNlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RlZXBfc3BhY2UnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gQ29uc29sZSAyICYgMyBwbGFuZXRhcnkgYmFja2Ryb3BzIGZpdHRlZCBjbGVhbmx5IHRvIHRoZWlyIERPTSB2aWV3cG9ydCBzbG90c1xuICAgIHRoaXMudGl0YW5CZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0aXRhbl9zdXJmYWNlJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyKS5zZXRBbHBoYSgwLjc1KTtcbiAgICB0aGlzLnVyYW51c0JnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3VyYW51c19jbG91ZHMnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDIpLnNldEFscGhhKDAuODQpO1xuXG4gICAgLy8gVGVsZW1ldHJ5IGdyYXBoaWNzIGxheWVyXG4gICAgdGhpcy5nZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gU3ByaXRlc1xuICAgIHRoaXMuZXVyb3BhTW9vbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdldXJvcGFfbW9vbicpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuY2xpcHBlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjbGlwcGVyX3Byb2JlJykuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5yb3RvclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0aXRhbl9yb3RvcmNyYWZ0Jykuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy51cmFudXNTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndXJhbnVzX3Byb2JlJykuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy52b3lhZ2VyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZveWFnZXJfcHJvYmUnKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIFN1YnRsZSB0d2lua2xpbmcgc3RhcnNcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NTsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICBhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDJcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGhhbmRsZVJlc2l6ZSA9ICgpID0+IHRoaXMubGF5b3V0QmFja2Ryb3AoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dEJhY2tkcm9wKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEJhY2tkcm9wKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBpZiAoIXRoaXMuYmdTcGFjZSkgcmV0dXJuO1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmdTcGFjZS53aWR0aCwgaCAvIHRoaXMuYmdTcGFjZS5oZWlnaHQpO1xuICAgIHRoaXMuYmdTcGFjZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKHNjYWxlKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0gfHwgIXRoaXMuZ2V0Vmlld3BvcnRSZWN0cykgcmV0dXJuO1xuXG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHQgPSBfdGltZSAvIDEwMDA7XG5cbiAgICB0aGlzLmdmeC5jbGVhcigpO1xuXG4gICAgLy8gVHdpbmtsaW5nIGRlZXAtc3BhY2Ugc3RhcnNcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gc3QuYSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHQgKiAxLjggKyBzdC5waGFzZSkpO1xuICAgICAgdGhpcy5nZnguZmlsbFN0eWxlKDB4ZTBmMmZlLCBhbHBoYSk7XG4gICAgICB0aGlzLmdmeC5maWxsQ2lyY2xlKHN0LnggKiB3LCBzdC55ICogaCwgc3Qucik7XG4gICAgfVxuXG4gICAgY29uc3QgcmVjdHMgPSB0aGlzLmdldFZpZXdwb3J0UmVjdHMoKTtcbiAgICB0aGlzLnJlbmRlckV1cm9wYShyZWN0cy5ldXJvcGEsIHQpO1xuICAgIHRoaXMucmVuZGVyVGl0YW4ocmVjdHMudGl0YW4sIHQpO1xuICAgIHRoaXMucmVuZGVyVXJhbnVzKHJlY3RzLnVyYW51cywgdCk7XG4gICAgdGhpcy5yZW5kZXJWb3lhZ2VyKHJlY3RzLnZveWFnZXIsIHQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFdXJvcGEocmVjdDogVmlld3BvcnRSZWN0LCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB2aXNpYmxlID0gcmVjdC52aXNpYmxlICYmIHJlY3QudyA+IDI0ICYmIHJlY3QuaCA+IDI0O1xuICAgIHRoaXMuZXVyb3BhTW9vbi5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMuY2xpcHBlclNwcml0ZS5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIGlmICghdmlzaWJsZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgZXUgPSB0aGlzLnNpbS5zdGF0ZS5ldXJvcGE7XG4gICAgY29uc3QgY3ggPSByZWN0LnggKyByZWN0LncgKiAwLjU7XG4gICAgY29uc3QgY3kgPSByZWN0LnkgKyByZWN0LmggKiAwLjUyO1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHJlY3QudywgcmVjdC5oKTtcblxuICAgIC8vIFN1YnRsZSBkYXJrIHJhZGFyIGJhY2tkcm9wIGluc2lkZSB2aWV3cG9ydFxuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweDA2MTAyNCwgMC41NSk7XG4gICAgdGhpcy5nZnguZmlsbFJlY3QocmVjdC54LCByZWN0LnksIHJlY3QudywgcmVjdC5oKTtcblxuICAgIC8vIFN1YnRsZSByYWRhciBncmlkIHJpbmdzXG4gICAgY29uc3QgbW9vblIgPSBtaW5EaW0gKiAwLjE3O1xuICAgIGNvbnN0IGlubmVyUiA9IG1pbkRpbSAqIDAuMzE7XG4gICAgY29uc3Qgb3V0ZXJSID0gbWluRGltICogMC40MztcblxuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC4yMik7XG4gICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgaW5uZXJSKTtcbiAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCBvdXRlclIpO1xuXG4gICAgLy8gQ3Jvc3NoYWlyc1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC4xMik7XG4gICAgdGhpcy5nZngubGluZUJldHdlZW4oY3ggLSBvdXRlclIgLSA4LCBjeSwgY3ggKyBvdXRlclIgKyA4LCBjeSk7XG4gICAgdGhpcy5nZngubGluZUJldHdlZW4oY3gsIGN5IC0gb3V0ZXJSIC0gOCwgY3gsIGN5ICsgb3V0ZXJSICsgOCk7XG5cbiAgICAvLyBSYWRpYXRpb24gQmVsdCBEYW5nZXIgQXJjIChpbm5lciBvcmJpdCB6b25lKVxuICAgIGNvbnN0IHJhZFNwYW4gPSBldS5yYWRTcGlrZUFjdGl2ZSA/IDAuODUgOiAwLjU4O1xuICAgIGNvbnN0IHJhZENvbG9yID0gZXUucmFkU3Bpa2VBY3RpdmUgPyAweGY0M2Y1ZSA6IDB4ZTExZDQ4O1xuICAgIGNvbnN0IHJhZEFscGhhID0gZXUucmFkU3Bpa2VBY3RpdmUgPyAwLjU1ICsgMC4yNSAqIE1hdGguc2luKHQgKiAxMCkgOiAwLjM0O1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZShNYXRoLm1heCg4LCBtaW5EaW0gKiAwLjA2KSwgcmFkQ29sb3IsIHJhZEFscGhhKTtcbiAgICB0aGlzLmdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmdmeC5hcmMoY3gsIGN5LCBpbm5lclIsIGV1LnJhZEJlbHRBbmdsZSAtIHJhZFNwYW4sIGV1LnJhZEJlbHRBbmdsZSArIHJhZFNwYW4sIGZhbHNlKTtcbiAgICB0aGlzLmdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBHbG93aW5nIEN5YW4gSWNlIFBsdW1lIGVydXB0aW5nIGZyb20gRXVyb3BhXG4gICAgY29uc3QgcGx1bWVYID0gY3ggKyBNYXRoLmNvcyhldS5wbHVtZUFuZ2xlKSAqIGlubmVyUjtcbiAgICBjb25zdCBwbHVtZVkgPSBjeSArIE1hdGguc2luKGV1LnBsdW1lQW5nbGUpICogaW5uZXJSO1xuICAgIGNvbnN0IHBsdW1lUHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHQgKiA1KTtcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHgzOGJkZjgsIDAuMjYgKiBwbHVtZVB1bHNlKTtcbiAgICB0aGlzLmdmeC5maWxsQ2lyY2xlKHBsdW1lWCwgcGx1bWVZLCBtaW5EaW0gKiAwLjA4NSk7XG4gICAgdGhpcy5nZngubGluZVN0eWxlKDIsIDB4N2RkM2ZjLCAwLjg1KTtcbiAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUocGx1bWVYLCBwbHVtZVksIG1pbkRpbSAqIDAuMDU1ICogKDAuOSArIDAuMiAqIHBsdW1lUHVsc2UpKTtcblxuICAgIC8vIEdvbGRlbiBHcmF2aXR5LUFzc2lzdCBXaW5kb3cgQXJjXG4gICAgaWYgKGV1LmdyYXZXaW5kb3dBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGdvbGRBbHBoYSA9IDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odCAqIDcpO1xuICAgICAgdGhpcy5nZngubGluZVN0eWxlKE1hdGgubWF4KDYsIG1pbkRpbSAqIDAuMDQ1KSwgMHhmYmJmMjQsIGdvbGRBbHBoYSk7XG4gICAgICB0aGlzLmdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZ2Z4LmFyYyhcbiAgICAgICAgY3gsXG4gICAgICAgIGN5LFxuICAgICAgICBldS5pbm5lck9yYml0ID8gaW5uZXJSIDogb3V0ZXJSLFxuICAgICAgICBldS5ncmF2V2luZG93QW5nbGUgLSAwLjY1LFxuICAgICAgICBldS5ncmF2V2luZG93QW5nbGUgKyAwLjY1LFxuICAgICAgICBmYWxzZVxuICAgICAgKTtcbiAgICAgIHRoaXMuZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBFdXJvcGEgTW9vbiBTcHJpdGVcbiAgICBjb25zdCBtb29uU2NhbGUgPSAobW9vblIgKiAyLjE1KSAvIDM4MztcbiAgICB0aGlzLmV1cm9wYU1vb24uc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShtb29uU2NhbGUpLnNldFJvdGF0aW9uKHQgKiAwLjA2KTtcblxuICAgIC8vIENsaXBwZXIgT3JiaXRlciBTcHJpdGVcbiAgICBjb25zdCBwcm9iZVIgPSBldS5pbm5lck9yYml0ID8gaW5uZXJSIDogb3V0ZXJSO1xuICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhldS5vcmJpdEFuZ2xlKSAqIHByb2JlUjtcbiAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oZXUub3JiaXRBbmdsZSkgKiBwcm9iZVI7XG4gICAgY29uc3QgcHJvYmVTY2FsZSA9IE1hdGgubWF4KDAuMTgsIChtaW5EaW0gKiAwLjIxKSAvIDI1Nik7XG4gICAgdGhpcy5jbGlwcGVyU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24ocHgsIHB5KVxuICAgICAgLnNldFNjYWxlKHByb2JlU2NhbGUpXG4gICAgICAuc2V0Um90YXRpb24oZXUub3JiaXRBbmdsZSArIE1hdGguUEkgLyAyKTtcblxuICAgIC8vIFJhZGFyIFB1bHNlIFJpbmcgVkZYXG4gICAgaWYgKGV1LnJhZGFyUHVsc2VUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHAgPSAxIC0gZXUucmFkYXJQdWxzZVRpbWVyIC8gMC43O1xuICAgICAgdGhpcy5nZngubGluZVN0eWxlKDIuNSwgMHgzOGJkZjgsICgxIC0gcCkgKiAwLjkpO1xuICAgICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKHB4LCBweSwgMTAgKyBwICogbWluRGltICogMC4yNSk7XG4gICAgfVxuXG4gICAgLy8gUmFkaWF0aW9uIGhpdCByaW5nXG4gICAgaWYgKGV1LmluUmFkaWF0aW9uKSB7XG4gICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMiwgMHhmNDNmNWUsIDAuODUpO1xuICAgICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKHB4LCBweSwgbWluRGltICogMC4xKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpdENvdmVySW1hZ2UoaW1nOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UsIHJlY3Q6IFZpZXdwb3J0UmVjdCk6IHZvaWQge1xuICAgIGNvbnN0IHRleFcgPSBpbWcud2lkdGg7XG4gICAgY29uc3QgdGV4SCA9IGltZy5oZWlnaHQ7XG4gICAgY29uc3QgdGFyZ2V0UmF0aW8gPSByZWN0LncgLyBNYXRoLm1heCgxLCByZWN0LmgpO1xuICAgIGNvbnN0IHRleFJhdGlvID0gdGV4VyAvIE1hdGgubWF4KDEsIHRleEgpO1xuICAgIGxldCBjcm9wWCA9IDA7XG4gICAgbGV0IGNyb3BZID0gMDtcbiAgICBsZXQgY3JvcFcgPSB0ZXhXO1xuICAgIGxldCBjcm9wSCA9IHRleEg7XG4gICAgaWYgKHRhcmdldFJhdGlvID4gdGV4UmF0aW8pIHtcbiAgICAgIGNyb3BIID0gdGV4VyAvIHRhcmdldFJhdGlvO1xuICAgICAgY3JvcFkgPSAodGV4SCAtIGNyb3BIKSAqIDAuNTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3JvcFcgPSB0ZXhIICogdGFyZ2V0UmF0aW87XG4gICAgICBjcm9wWCA9ICh0ZXhXIC0gY3JvcFcpICogMC41O1xuICAgIH1cbiAgICBpbWdcbiAgICAgIC5zZXRDcm9wKGNyb3BYLCBjcm9wWSwgY3JvcFcsIGNyb3BIKVxuICAgICAgLnNldFBvc2l0aW9uKHJlY3QueCArIHJlY3QudyAvIDIsIHJlY3QueSArIHJlY3QuaCAvIDIpXG4gICAgICAuc2V0U2NhbGUocmVjdC53IC8gY3JvcFcsIHJlY3QuaCAvIGNyb3BIKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0YW4ocmVjdDogVmlld3BvcnRSZWN0LCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB2aXNpYmxlID0gcmVjdC52aXNpYmxlICYmIHJlY3QudyA+IDI0ICYmIHJlY3QuaCA+IDI0O1xuICAgIHRoaXMudGl0YW5CZy5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMucm90b3JTcHJpdGUuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICBpZiAoIXZpc2libGUpIHJldHVybjtcblxuICAgIGNvbnN0IHRpID0gdGhpcy5zaW0uc3RhdGUudGl0YW47XG4gICAgdGhpcy5maXRDb3ZlckltYWdlKHRoaXMudGl0YW5CZywgcmVjdCk7XG5cbiAgICAvLyBEYXJrIHRhY3RpY2FsIHRpbnQgb3ZlcmxheVxuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweDBiMTIyMiwgMC4zNCk7XG4gICAgdGhpcy5nZnguZmlsbFJlY3QocmVjdC54LCByZWN0LnksIHJlY3QudywgcmVjdC5oKTtcblxuICAgIC8vIEFuaW1hdGVkIFdpbmQgR3VzdCBTdHJlYWtzXG4gICAgY29uc3QgZ3VzdENvdW50ID0gdGkuc3F1YWxsQWN0aXZlID8gMTQgOiA2O1xuICAgIGNvbnN0IHd4ID0gTWF0aC5jb3ModGkud2luZEFuZ2xlKTtcbiAgICBjb25zdCB3eSA9IE1hdGguc2luKHRpLndpbmRBbmdsZSk7XG4gICAgdGhpcy5nZngubGluZVN0eWxlKHRpLnNxdWFsbEFjdGl2ZSA/IDIuMiA6IDEuMywgMHhmYmJmMjQsIDAuMjIgKyB0aS53aW5kU3RyZW5ndGggKiAwLjM4KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGd1c3RDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzZWVkID0gKGkgKiAwLjM3ICsgdCAqICgwLjI1ICsgdGkud2luZFN0cmVuZ3RoICogMC41KSkgJSAxO1xuICAgICAgY29uc3Qgc3ggPSByZWN0LnggKyAoKGkgKiA3OSArIHNlZWQgKiByZWN0LncpICUgcmVjdC53KTtcbiAgICAgIGNvbnN0IHN5ID0gcmVjdC55ICsgKChpICogNTMgKyBzZWVkICogcmVjdC5oICogMC40KSAlIHJlY3QuaCk7XG4gICAgICBjb25zdCBsZW4gPSAxOCArIHRpLndpbmRTdHJlbmd0aCAqIDI2O1xuICAgICAgdGhpcy5nZngubGluZUJldHdlZW4oc3gsIHN5LCBzeCArIHd4ICogbGVuLCBzeSArIHd5ICogbGVuKTtcbiAgICB9XG5cbiAgICAvLyBTYW1wbGluZyBTaXRlc1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHJlY3QudywgcmVjdC5oKTtcbiAgICBjb25zdCByeCA9IHJlY3QueCArIHRpLnggKiByZWN0Lnc7XG4gICAgY29uc3QgcnkgPSByZWN0LnkgKyB0aS55ICogcmVjdC5oO1xuXG4gICAgZm9yIChjb25zdCBzaXRlIG9mIHRpLnNpdGVzKSB7XG4gICAgICBjb25zdCBzeCA9IHJlY3QueCArIHNpdGUubnggKiByZWN0Lnc7XG4gICAgICBjb25zdCBzeSA9IHJlY3QueSArIHNpdGUubnkgKiByZWN0Lmg7XG4gICAgICBjb25zdCBpc1RhcmdldCA9IHNpdGUuaWQgPT09IHRpLnRhcmdldFNpdGU7XG4gICAgICBjb25zdCBkb25lID0gc2l0ZS5zYW1wbGVkID49IDEwMDtcblxuICAgICAgLy8gVGFyZ2V0IGZsaWdodCB2ZWN0b3IgbGluZVxuICAgICAgaWYgKGlzVGFyZ2V0ICYmIHRpLmZseWluZykge1xuICAgICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC42NSk7XG4gICAgICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKHJ4LCByeSwgc3gsIHN5KTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2l0ZVIgPSBNYXRoLm1heCgxMSwgbWluRGltICogMC4wNzIpO1xuICAgICAgdGhpcy5nZnguZmlsbFN0eWxlKGRvbmUgPyAweDEwYjk4MSA6IGlzVGFyZ2V0ID8gMHgzOGJkZjggOiAweGY1OWUwYiwgMC4yNCk7XG4gICAgICB0aGlzLmdmeC5maWxsQ2lyY2xlKHN4LCBzeSwgc2l0ZVIpO1xuXG4gICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMiwgZG9uZSA/IDB4MzRkMzk5IDogaXNUYXJnZXQgPyAweDdkZDNmYyA6IDB4ZmJiZjI0LCAwLjkpO1xuICAgICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgc2l0ZVIpO1xuXG4gICAgICAvLyBTYW1wbGUgcHJvZ3Jlc3MgYXJjXG4gICAgICBpZiAoc2l0ZS5zYW1wbGVkID4gMCkge1xuICAgICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMywgMHgzNGQzOTksIDEpO1xuICAgICAgICB0aGlzLmdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5nZnguYXJjKHN4LCBzeSwgc2l0ZVIgKyA0LCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIChzaXRlLnNhbXBsZWQgLyAxMDApICogTWF0aC5QSSAqIDIsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5nZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJvdG9yY3JhZnQgU3ByaXRlXG4gICAgY29uc3QgdGFyZ2V0ID0gdGkuc2l0ZXNbdGkudGFyZ2V0U2l0ZV07XG4gICAgY29uc3QgYW5nbGUgPSB0aS5mbHlpbmdcbiAgICAgID8gTWF0aC5hdGFuMigodGFyZ2V0Lm55IC0gdGkueSkgKiByZWN0LmgsICh0YXJnZXQubnggLSB0aS54KSAqIHJlY3QudylcbiAgICAgIDogMDtcbiAgICBjb25zdCByb3RvclNjYWxlID0gTWF0aC5tYXgoMC4xOSwgKG1pbkRpbSAqIDAuMjMpIC8gMjU2KTtcbiAgICB0aGlzLnJvdG9yU3ByaXRlLnNldFBvc2l0aW9uKHJ4LCByeSkuc2V0U2NhbGUocm90b3JTY2FsZSkuc2V0Um90YXRpb24oYW5nbGUpO1xuXG4gICAgLy8gQWN0aXZlIGZsaWdodCAvIHNhbXBsaW5nIHJpbmdcbiAgICBpZiAodGkuZmx5aW5nKSB7XG4gICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMS41LCAweDdkZDNmYywgMC41NSArIDAuMzUgKiBNYXRoLnNpbih0ICogMTgpKTtcbiAgICAgIHRoaXMuZ2Z4LnN0cm9rZUNpcmNsZShyeCwgcnksIG1pbkRpbSAqIDAuMTEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMS41LCAweDM0ZDM5OSwgMC42NSk7XG4gICAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUocngsIHJ5LCBtaW5EaW0gKiAwLjA4NSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcmFudXMocmVjdDogVmlld3BvcnRSZWN0LCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB2aXNpYmxlID0gcmVjdC52aXNpYmxlICYmIHJlY3QudyA+IDI0ICYmIHJlY3QuaCA+IDI0O1xuICAgIHRoaXMudXJhbnVzQmcuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLnVyYW51c1Nwcml0ZS5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIGlmICghdmlzaWJsZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdXIgPSB0aGlzLnNpbS5zdGF0ZS51cmFudXM7XG4gICAgdGhpcy5maXRDb3ZlckltYWdlKHRoaXMudXJhbnVzQmcsIHJlY3QpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgb3ZlcmxheSBmb3IgSFVEIGxlZ2liaWxpdHlcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHgwNDEyMjYsIDAuMyk7XG4gICAgdGhpcy5nZnguZmlsbFJlY3QocmVjdC54LCByZWN0LnksIHJlY3QudywgcmVjdC5oKTtcblxuICAgIC8vIEVudHJ5IENvcnJpZG9yIEJhbmQgKEdyZWVuIE9wdGltYWwgWm9uZSlcbiAgICBjb25zdCBjZW50ZXJZID0gcmVjdC55ICsgcmVjdC5oICogKDAuNSArIHVyLnRhcmdldENvcnJpZG9yQ2VudGVyICogMC4yOCk7XG4gICAgY29uc3QgYmFuZEhhbGZIID0gcmVjdC5oICogMC4xNztcblxuICAgIC8vIERhbmdlciB6b25lcyB0b3AvYm90dG9tIHRpbnRcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHhmNDNmNWUsIDAuMTQpO1xuICAgIHRoaXMuZ2Z4LmZpbGxSZWN0KHJlY3QueCwgcmVjdC55LCByZWN0LncsIE1hdGgubWF4KDAsIGNlbnRlclkgLSBiYW5kSGFsZkggLSByZWN0LnkpKTtcbiAgICB0aGlzLmdmeC5maWxsUmVjdChcbiAgICAgIHJlY3QueCxcbiAgICAgIGNlbnRlclkgKyBiYW5kSGFsZkgsXG4gICAgICByZWN0LncsXG4gICAgICBNYXRoLm1heCgwLCByZWN0LnkgKyByZWN0LmggLSAoY2VudGVyWSArIGJhbmRIYWxmSCkpXG4gICAgKTtcblxuICAgIC8vIE9wdGltYWwgR3JlZW4gQ29ycmlkb3JcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHgxMGI5ODEsIDAuMTgpO1xuICAgIHRoaXMuZ2Z4LmZpbGxSZWN0KHJlY3QueCwgY2VudGVyWSAtIGJhbmRIYWxmSCwgcmVjdC53LCBiYW5kSGFsZkggKiAyKTtcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMS41LCAweDM0ZDM5OSwgMC43Mik7XG4gICAgdGhpcy5nZngubGluZUJldHdlZW4ocmVjdC54LCBjZW50ZXJZIC0gYmFuZEhhbGZILCByZWN0LnggKyByZWN0LncsIGNlbnRlclkgLSBiYW5kSGFsZkgpO1xuICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKHJlY3QueCwgY2VudGVyWSArIGJhbmRIYWxmSCwgcmVjdC54ICsgcmVjdC53LCBjZW50ZXJZICsgYmFuZEhhbGZIKTtcblxuICAgIC8vIFByb2JlIHBvc2l0aW9uIGFsb25nIHNpZGV3YXlzIHRpbHRlZCBkZXNjZW50XG4gICAgY29uc3QgcHggPSByZWN0LnggKyByZWN0LncgKiAoMC4yMiArICgxIC0gdXIuYWx0aXR1ZGUgLyAxMDApICogMC41OCk7XG4gICAgY29uc3QgcHkgPSByZWN0LnkgKyByZWN0LmggKiAoMC41ICsgdXIuZW50cnlBbmdsZSAqIDAuMzQpO1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHJlY3QudywgcmVjdC5oKTtcblxuICAgIC8vIFBhcmFjaHV0ZSBjYW5vcHkgd2hlbiBkZXBsb3llZFxuICAgIGlmICh1ci5jaHV0ZURlcGxveWVkKSB7XG4gICAgICBjb25zdCBjeCA9IHB4IC0gbWluRGltICogMC4xODtcbiAgICAgIGNvbnN0IGN5ID0gcHkgLSBtaW5EaW0gKiAwLjA0O1xuICAgICAgdGhpcy5nZngubGluZVN0eWxlKDEuNSwgMHhlMGYyZmUsIDAuODUpO1xuICAgICAgdGhpcy5nZngubGluZUJldHdlZW4ocHggLSA4LCBweSwgY3gsIGN5IC0gMTQpO1xuICAgICAgdGhpcy5nZngubGluZUJldHdlZW4ocHggLSA4LCBweSwgY3gsIGN5ICsgMTQpO1xuICAgICAgdGhpcy5nZnguZmlsbFN0eWxlKDB4MzhiZGY4LCAwLjYpO1xuICAgICAgdGhpcy5nZnguZmlsbENpcmNsZShjeCwgY3ksIG1pbkRpbSAqIDAuMDgpO1xuICAgIH1cblxuICAgIC8vIEhlYXQtc2hpZWxkIHBsYXNtYSBnbG93IG9uIGxlYWRpbmcgbm9zZVxuICAgIGNvbnN0IGhlYXRBbHBoYSA9IDAuMjIgKyB1ci5oZWF0TGV2ZWwgKiAwLjYyO1xuICAgIGNvbnN0IGhlYXRDb2xvciA9IHVyLmhlYXRMZXZlbCA+IDAuNiA/IDB4ZjQzZjVlIDogMHhmNTllMGI7XG4gICAgdGhpcy5nZnguZmlsbFN0eWxlKGhlYXRDb2xvciwgaGVhdEFscGhhKTtcbiAgICB0aGlzLmdmeC5maWxsQ2lyY2xlKHB4ICsgbWluRGltICogMC4wOCwgcHksIG1pbkRpbSAqICgwLjA1NSArIHVyLmhlYXRMZXZlbCAqIDAuMDQ1KSk7XG5cbiAgICBjb25zdCBwcm9iZVNjYWxlID0gTWF0aC5tYXgoMC4xOCwgKG1pbkRpbSAqIDAuMjUpIC8gMjU2KTtcbiAgICB0aGlzLnVyYW51c1Nwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHB4LCBweSlcbiAgICAgIC5zZXRTY2FsZShwcm9iZVNjYWxlKVxuICAgICAgLnNldFJvdGF0aW9uKHVyLmVudHJ5QW5nbGUgKiAwLjQ1KTtcblxuICAgIC8vIFNjaWVuY2UgUGFja2V0IFRyYW5zbWlzc2lvbiBQdWxzZVxuICAgIGlmICh1ci5wYWNrZXRQdWxzZVRpbWVyID4gMCkge1xuICAgICAgY29uc3QgcCA9IDEgLSB1ci5wYWNrZXRQdWxzZVRpbWVyIC8gMC44NTtcbiAgICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgyLCAweDdkZDNmYywgKDEgLSBwKSAqIDAuOTUpO1xuICAgICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKHB4LCBweSwgMTIgKyBwICogbWluRGltICogMC4zMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJWb3lhZ2VyKHJlY3Q6IFZpZXdwb3J0UmVjdCwgdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdmlzaWJsZSA9IHJlY3QudmlzaWJsZSAmJiByZWN0LncgPiAyNCAmJiByZWN0LmggPiAyNDtcbiAgICB0aGlzLnZveWFnZXJTcHJpdGUuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICBpZiAoIXZpc2libGUpIHJldHVybjtcblxuICAgIGNvbnN0IHZvID0gdGhpcy5zaW0uc3RhdGUudm95YWdlcjtcblxuICAgIC8vIERlZXAgSW50ZXJzdGVsbGFyIFNwYWNlIHBhbmVsIHRpbnRcbiAgICB0aGlzLmdmeC5maWxsU3R5bGUoMHgwNTA5MWEsIDAuNjgpO1xuICAgIHRoaXMuZ2Z4LmZpbGxSZWN0KHJlY3QueCwgcmVjdC55LCByZWN0LncsIHJlY3QuaCk7XG5cbiAgICAvLyBHbG93aW5nIFZpb2xldCBIZWxpb3BhdXNlIEJvdW5kYXJ5IEFyY1xuICAgIGNvbnN0IGhwWCA9IHJlY3QueCArIHJlY3QudyAqIDAuMjQ7XG4gICAgdGhpcy5nZngubGluZVN0eWxlKDMsIDB4YTc4YmZhLCAwLjU1KTtcbiAgICB0aGlzLmdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmdmeC5hcmMoaHBYIC0gcmVjdC53ICogMC4zNSwgcmVjdC55ICsgcmVjdC5oICogMC41LCByZWN0LncgKiAwLjQ2LCAtMC43NSwgMC43NSwgZmFsc2UpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFZveWFnZXIgU3ByaXRlIGRyaWZ0aW5nIGJleW9uZCBIZWxpb3BhdXNlXG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4ocmVjdC53LCByZWN0LmgpO1xuICAgIGNvbnN0IHZ4ID0gcmVjdC54ICsgcmVjdC53ICogMC43MjtcbiAgICBjb25zdCB2eSA9IHJlY3QueSArIHJlY3QuaCAqIDAuMzQgKyBNYXRoLnNpbih0ICogMS40KSAqIDQ7XG4gICAgY29uc3QgdlNjYWxlID0gTWF0aC5tYXgoMC4yLCAobWluRGltICogMC4zKSAvIDI1Nik7XG4gICAgdGhpcy52b3lhZ2VyU3ByaXRlLnNldFBvc2l0aW9uKHZ4LCB2eSkuc2V0U2NhbGUodlNjYWxlKS5zZXRSb3RhdGlvbigtMC4yICsgTWF0aC5zaW4odCAqIDAuNykgKiAwLjA1KTtcblxuICAgIC8vIExvY2sgU2lnbmFsIFB1bHNlXG4gICAgaWYgKHZvLmxvY2tQdWxzZVRpbWVyID4gMCkge1xuICAgICAgY29uc3QgcCA9IDEgLSB2by5sb2NrUHVsc2VUaW1lciAvIDAuODtcbiAgICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgyLjUsIDB4MzRkMzk5LCAoMSAtIHApICogMC45NSk7XG4gICAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUodngsIHZ5LCAxNCArIHAgKiBtaW5EaW0gKiAwLjMyKTtcbiAgICB9XG5cbiAgICAvLyBMaXZlIERTTiBDYXJyaWVyLVdhdmUgT3NjaWxsb3Njb3BlIGluIGxvd2VyIGhhbGZcbiAgICBjb25zdCBzY29wZVggPSByZWN0LnggKyAxNDtcbiAgICBjb25zdCBzY29wZVcgPSByZWN0LncgLSAyODtcbiAgICBjb25zdCBzY29wZVkgPSByZWN0LnkgKyByZWN0LmggKiAwLjc0O1xuICAgIGNvbnN0IHNjb3BlQW1wID0gTWF0aC5tYXgoMTIsIHJlY3QuaCAqIDAuMTQpO1xuXG4gICAgLy8gU2NvcGUgYmFzZWxpbmVcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuMjIpO1xuICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKHNjb3BlWCwgc2NvcGVZLCBzY29wZVggKyBzY29wZVcsIHNjb3BlWSk7XG5cbiAgICAvLyBUYXJnZXQgR29sZCBJbnRlcnN0ZWxsYXIgV2hpc3BlciBXYXZlXG4gICAgdGhpcy5nZngubGluZVN0eWxlKDIsIDB4ZmJiZjI0LCAwLjg4KTtcbiAgICB0aGlzLmdmeC5iZWdpblBhdGgoKTtcbiAgICBjb25zdCB0YXJnZXRDeWNsZXMgPSAxLjUgKyB2by50YXJnZXRGcmVxICogNS41O1xuICAgIGNvbnN0IHN0ZXBzID0gNDQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdSA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHN4ID0gc2NvcGVYICsgdSAqIHNjb3BlVztcbiAgICAgIGNvbnN0IHN5ID0gc2NvcGVZICsgTWF0aC5zaW4odSAqIE1hdGguUEkgKiAyICogdGFyZ2V0Q3ljbGVzIC0gdCAqIDMuNSkgKiBzY29wZUFtcCAqIDAuODI7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy5nZngubW92ZVRvKHN4LCBzeSk7XG4gICAgICBlbHNlIHRoaXMuZ2Z4LmxpbmVUbyhzeCwgc3kpO1xuICAgIH1cbiAgICB0aGlzLmdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBQbGF5ZXIgQ3lhbiBEU04gVHVuaW5nIFdhdmUgKHR1cm5zIGVtZXJhbGQgd2hlbiBhbGlnbmVkISlcbiAgICBjb25zdCBhbGlnbmVkQ29sb3IgPSB2by5hbGlnbmVkID8gMHgzNGQzOTkgOiAweDM4YmRmODtcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMi40LCBhbGlnbmVkQ29sb3IsIDAuOTUpO1xuICAgIHRoaXMuZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IGRpc2hDeWNsZXMgPSAxLjUgKyB2by5kaXNoRnJlcSAqIDUuNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB1ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3Qgc3ggPSBzY29wZVggKyB1ICogc2NvcGVXO1xuICAgICAgY29uc3Qgc3kgPSBzY29wZVkgKyBNYXRoLnNpbih1ICogTWF0aC5QSSAqIDIgKiBkaXNoQ3ljbGVzIC0gdCAqIDMuNSkgKiBzY29wZUFtcCAqIDAuODI7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy5nZngubW92ZVRvKHN4LCBzeSk7XG4gICAgICBlbHNlIHRoaXMuZ2Z4LmxpbmVUbyhzeCwgc3kpO1xuICAgIH1cbiAgICB0aGlzLmdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBUYXJnZXQgJiBEaXNoIEZyZXF1ZW5jeSBNYXJrZXJzIGFsb25nIGJvdHRvbSBlZGdlXG4gICAgY29uc3QgbWFya2VyWSA9IHJlY3QueSArIHJlY3QuaCAtIDEwO1xuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweGZiYmYyNCwgMC45KTtcbiAgICB0aGlzLmdmeC5maWxsQ2lyY2xlKHNjb3BlWCArIHZvLnRhcmdldEZyZXEgKiBzY29wZVcsIG1hcmtlclksIDQuNSk7XG4gICAgdGhpcy5nZnguZmlsbFN0eWxlKGFsaWduZWRDb2xvciwgMSk7XG4gICAgdGhpcy5nZnguZmlsbENpcmNsZShzY29wZVggKyB2by5kaXNoRnJlcSAqIHNjb3BlVywgbWFya2VyWSwgNS41KTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IEJhZGdlRGVmLCBDb25jZXB0UG9wdXAsIEdsb3NzYXJ5VGVybSwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9URVJNUzogR2xvc3NhcnlUZXJtW10gPSBbXG4gIHtcbiAgICBpZDogJ2RzbicsXG4gICAgdGVybTogJ0RTTiAoRGVlcCBTcGFjZSBOZXR3b3JrKScsXG4gICAgc2hvcnRMYWJlbDogJ0RTTicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHdvcmxkd2lkZSBuZXR3b3JrIG9mIGdpYW50IHJhZGlvIGRpc2ggYW50ZW5uYXMgKGluIENhbGlmb3JuaWEsIFNwYWluLCBhbmQgQXVzdHJhbGlhKSB0aGF0IHRhbGtzIHRvIHNwYWNlY3JhZnQgbWlsbGlvbnMgb3IgYmlsbGlvbnMgb2YgbWlsZXMgYXdheS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdCZWNhdXNlIEVhcnRoIHJvdGF0ZXMsIE5BU0Egc3BhY2VzIHRocmVlIERTTiBjb21wbGV4ZXMgMTIwXHUwMEIwIGFwYXJ0IHNvIGF0IGxlYXN0IG9uZSBkaXNoIGNhbiBhbHdheXMgc2VlIGEgZGlzdGFudCBwcm9iZS4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3J0ZycsXG4gICAgdGVybTogJ1JURyAoUmFkaW9pc290b3BlIFRoZXJtb2VsZWN0cmljIEdlbmVyYXRvciknLFxuICAgIHNob3J0TGFiZWw6ICdSVEcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBudWNsZWFyIGJhdHRlcnkgdGhhdCB0dXJucyBoZWF0IGZyb20gbmF0dXJhbCByYWRpb2FjdGl2ZSBkZWNheSBpbnRvIHN0ZWFkeSBlbGVjdHJpY2l0eVx1MjAxNG5vIHN1bmxpZ2h0IHJlcXVpcmVkIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ091dCBwYXN0IEp1cGl0ZXIsIHN1bmxpZ2h0IGlzIDI1XHUwMEQ3IHRvIDkwMFx1MDBENyBkaW1tZXIgdGhhbiBvbiBFYXJ0aCwgc28gc3BhY2VjcmFmdCBsaWtlIFZveWFnZXIgYW5kIERyYWdvbmZseSByZWx5IG9uIFJUR3MuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdncmF2aXR5X2Fzc2lzdCcsXG4gICAgdGVybTogJ0dyYXZpdHkgQXNzaXN0IChTbGluZ3Nob3QpJyxcbiAgICBzaG9ydExhYmVsOiAnR3Jhdml0eSBBc3Npc3QnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnRmx5aW5nIGNsb3NlIHRvIGEgbW92aW5nIHBsYW5ldCBzbyBpdHMgZ3Jhdml0eSBwdWxscyBhbmQgYWNjZWxlcmF0ZXMgeW91ciBzcGFjZWNyYWZ0LCBnaXZpbmcgeW91IGEgaHVnZSBzcGVlZCBib29zdCB3aXRob3V0IGJ1cm5pbmcgZXh0cmEgZnVlbC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdWb3lhZ2VyIDIgdXNlZCBhIG9uY2UtaW4tMTc2LXllYXJzIGFsaWdubWVudCBvZiBKdXBpdGVyLCBTYXR1cm4sIFVyYW51cywgYW5kIE5lcHR1bmUgdG8gY29tcGxldGUgdGhlIHJlYWwgR3JhbmQgVG91ci4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hlbGlvcGF1c2UnLFxuICAgIHRlcm06ICdIZWxpb3BhdXNlJyxcbiAgICBzaG9ydExhYmVsOiAnSGVsaW9wYXVzZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgb3V0ZXIgZWRnZSBvZiB0aGUgU3VuXHUyMDE5cyBtYWduZXRpYyBidWJibGUgKHRoZSBoZWxpb3NwaGVyZSksIHdoZXJlIHRoZSBzb2xhciB3aW5kIHNsb3dzIGRvd24gYW5kIGludGVyc3RlbGxhciBzcGFjZSBiZWdpbnMuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnVm95YWdlciAxIGFuZCBWb3lhZ2VyIDIgYXJlIHRoZSBvbmx5IGh1bWFuLW1hZGUgc3BhY2VjcmFmdCB0byBjcm9zcyB0aGUgSGVsaW9wYXVzZSBhbmQgc2VuZCBiYWNrIGRhdGEgZnJvbSBpbnRlcnN0ZWxsYXIgc3BhY2UuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdyYWRpYXRpb25fYmVsdCcsXG4gICAgdGVybTogJ1JhZGlhdGlvbiBCZWx0JyxcbiAgICBzaG9ydExhYmVsOiAnUmFkaWF0aW9uIEJlbHQnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBkb3VnaG51dC1zaGFwZWQgem9uZSBvZiBmYXN0LCBlbGVjdHJpY2FsbHkgY2hhcmdlZCBwYXJ0aWNsZXMgdHJhcHBlZCBieSBhIHBsYW5ldFx1MjAxOXMgcG93ZXJmdWwgbWFnbmV0aWMgZmllbGQgdGhhdCBjYW4gc2NyYW1ibGUgc3BhY2VjcmFmdCBjb21wdXRlcnMuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnSnVwaXRlclx1MjAxOXMgcmFkaWF0aW9uIGJlbHRzIGFyZSB0aG91c2FuZHMgb2YgdGltZXMgc3Ryb25nZXIgdGhhbiBFYXJ0aFx1MjAxOXNcdTIwMTRFdXJvcGEgQ2xpcHBlciBkaXBzIGluIGJyaWVmbHkgZm9yIHNjaWVuY2UsIHRoZW4gbG9vcHMgYmFjayBvdXQgdG8gc2FmZXR5LidcbiAgfSxcbiAge1xuICAgIGlkOiAnYWVyb2JyYWtpbmcnLFxuICAgIHRlcm06ICdBdG1vc3BoZXJpYyBFbnRyeSAmIEhlYXQgU2hpZWxkJyxcbiAgICBzaG9ydExhYmVsOiAnRW50cnkgU2hpZWxkJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1VzaW5nIGEgcGxhbmV0XHUyMDE5cyB0aGljayBnYXNlcyB0byBzbG93IGRvd24gYSBmYXN0LW1vdmluZyBwcm9iZSB3aGlsZSBhIGhlYXQtcmVzaXN0YW50IG5vc2UgY29uZSBhYnNvcmJzIGludGVuc2UgZnJpY3Rpb24gaGVhdC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdVcmFudXMgdGlsdHMgbmVhcmx5IHNpZGV3YXlzICg5OFx1MDBCMCEpLCBjcmVhdGluZyBleHRyZW1lIHNlYXNvbmFsIHdpbmRzIGFuZCBpY3kgbWV0aGFuZSBjbG91ZCBsYXllcnMgZm9yIGFuIGVudHJ5IHByb2JlIHRvIG1lYXN1cmUuJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgQkFER0VfREVGUzogQmFkZ2VEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnZXVyb3BhX2NvbXBsZXRlJyxcbiAgICBpY29uOiAnXHVEODNFXHVERENBJyxcbiAgICBuYW1lOiAnSWNlIFBsdW1lIEh1bnRlcicsXG4gICAgZGVzY3JpcHRpb246ICdDb21wbGV0ZSAxMDAlIGljZS1yYWRhciBzY2llbmNlIGF0IEp1cGl0ZXJcdTIwMTlzIG1vb24gRXVyb3BhLidcbiAgfSxcbiAge1xuICAgIGlkOiAndGl0YW5fY29tcGxldGUnLFxuICAgIGljb246ICdcdUQ4M0RcdURFODEnLFxuICAgIG5hbWU6ICdNZXRoYW5lIEF2aWF0b3InLFxuICAgIGRlc2NyaXB0aW9uOiAnQ29tcGxldGUgMTAwJSByb3RvcmNyYWZ0IHNhbXBsaW5nIGFjcm9zcyBTYXR1cm5cdTIwMTlzIG1vb24gVGl0YW4uJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd1cmFudXNfY29tcGxldGUnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMDAnLFxuICAgIG5hbWU6ICdJY2UgR2lhbnQgRGl2ZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnQ29tcGxldGUgMTAwJSBhdG1vc3BoZXJpYyBkZXNjZW50IHRlbGVtZXRyeSBhdCBVcmFudXMuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd2b3lhZ2VyX2NvbXBsZXRlJyxcbiAgICBpY29uOiAnXHVEODNEXHVEQ0UxJyxcbiAgICBuYW1lOiAnSW50ZXJzdGVsbGFyIExpc3RlbmVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xvY2sgMTAwJSBkZWVwLXNwYWNlIHdoaXNwZXJzIGZyb20gVm95YWdlciBiZXlvbmQgdGhlIEhlbGlvcGF1c2UuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdzbGluZ3Nob3RfbmF2JyxcbiAgICBpY29uOiAnXHUyNzI4JyxcbiAgICBuYW1lOiAnU2xpbmdzaG90IE5hdmlnYXRvcicsXG4gICAgZGVzY3JpcHRpb246ICdOYWlsIDIgZ29sZGVuIEdyYXZpdHktQXNzaXN0IGJ1cm5zIGF0IEV1cm9wYS4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0b3JtX2NvbW1hbmRlcicsXG4gICAgaWNvbjogJ1x1RDgzRFx1REVFMVx1RkUwRicsXG4gICAgbmFtZTogJ1N0b3JtIENvbW1hbmRlcicsXG4gICAgZGVzY3JpcHRpb246ICdSZXNvbHZlIDIgRW1lcmdlbmN5IFNjcmFtYmxlIGNyaXNlcyBjbGVhbmx5LidcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGV5ZWJyb3c6ICdCUklFRklORyAxIE9GIDUgXHUyMDIyIFlPVVIgRkxFRVQnLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgT3V0ZXIgU29sYXIgU3lzdGVtIENvbW1hbmRlciEnLFxuICAgIGJvZHk6ICdZb3UgYXJlIGRpcmVjdGluZyBGT1VSIHJlYWwtd29ybGQgcm9ib3RpYyBtaXNzaW9ucyBhdCBvbmNlOiBFdXJvcGEgQ2xpcHBlciAoSnVwaXRlciksIFRpdGFuIFJvdG9yY3JhZnQgKFNhdHVybiksIFVyYW51cyBBdG1vc3BoZXJpYyBQcm9iZSwgYW5kIFZveWFnZXIgYmV5b25kIHRoZSBIZWxpb3BhdXNlLiBSZWFjaCAxMDAlIFNjaWVuY2UgKFNDSSkgb24gYWxsIGZvdXIgY29uc29sZXMgdG8gY29tcGxldGUgdGhlIEdyYW5kIFRvdXIhJyxcbiAgICByZWFsV29ybGQ6ICdSZWFsIE5BU0EgZmxpZ2h0IHRlYW1zIHVzZSBtdWx0aS1zY3JlZW4gbWlzc2lvbiBjb250cm9sIHJvb21zIHRvIHRyYWNrIGhlYWx0aCwgcG93ZXIsIGFuZCBzY2llbmNlIGFjcm9zcyB0aGUgc29sYXIgc3lzdGVtIHNpbXVsdGFuZW91c2x5LidcbiAgfSxcbiAge1xuICAgIGV5ZWJyb3c6ICdCUklFRklORyAyIE9GIDUgXHUyMDIyIERFRVAgU1BBQ0UgTkVUV09SSycsXG4gICAgdGl0bGU6ICdTaGFyZSAzIEdpYW50IERTTiBEaXNoZXMnLFxuICAgIGJvZHk6ICdMb29rIGF0IHRoZSB0b3AgYmFyOiB5b3UgaGF2ZSAzIERlZXAgU3BhY2UgTmV0d29yayAoRFNOKSByYWRpbyBkaXNoZXMgb24gRWFydGguIENsaWNrICtESVNIIG9uIGFueSBjb25zb2xlIHRvIGxpbmsgYSBkaXNoISBMaW5rZWQgY29uc29sZXMgdXBsb2FkIHNjaWVuY2UgbXVjaCBmYXN0ZXIgYW5kIGtlZXAgVm95YWdlclx1MjAxOXMgZmFpbnQgaW50ZXJzdGVsbGFyIHNpZ25hbCBhbGl2ZS4gQ2xpY2sgYWdhaW4gdG8gY3ljbGUgZGlzaGVzICgwIFx1MjE5MiAxIFx1MjE5MiAyIFx1MjE5MiAwKS4nLFxuICAgIHJlYWxXb3JsZDogJ0VhcnRoXHUyMDE5cyBEU04gZGlzaGVzIGFyZSA3MCBtZXRlcnMgd2lkZVx1MjAxNG5lYXJseSB0aGUgc2l6ZSBvZiBhIGZvb3RiYWxsIGZpZWxkXHUyMDE0YW5kIG11c3QgYmUgc2NoZWR1bGVkIGNhcmVmdWxseSBhbW9uZyBkb3plbnMgb2YgYWN0aXZlIHNwYWNlY3JhZnQuJyxcbiAgICBoaWdobGlnaHRNaXNzaW9uOiAnZHNuJ1xuICB9LFxuICB7XG4gICAgZXllYnJvdzogJ0JSSUVGSU5HIDMgT0YgNSBcdTIwMjIgRVVST1BBICYgVElUQU4nLFxuICAgIHRpdGxlOiAnUmFkYXIgUGx1bWVzICYgTnVjbGVhciBSb3RvcmNyYWZ0JyxcbiAgICBib2R5OiAnQ29uc29sZSAxIChFdXJvcGEpOiBTd2l0Y2ggYmV0d2VlbiBJTk5FUiBPcmJpdCAoc2NhbnMgY3lhbiBpY2UgcGx1bWVzICYgY2F0Y2hlcyBnb2xkZW4gR3Jhdml0eS1Bc3Npc3Qgd2luZG93cykgYW5kIE9VVEVSIE9yYml0IChzYWZlIGZyb20gcmVkIHJhZGlhdGlvbiBiZWx0cykuIENvbnNvbGUgMiAoVGl0YW4pOiBUYXAgYW55IGdsb3dpbmcgbGFuZGluZyBzaXRlIG9yIGNsaWNrIEZMWSBORVhUIFNJVEUsIHRoZW4gTEFORCAvIFNBTVBMRSB0byBkcmlsbCB3aGlsZSB5b3VyIG51Y2xlYXIgUlRHIHJlY2hhcmdlcyEnLFxuICAgIHJlYWxXb3JsZDogJ1RpdGFuXHUyMDE5cyB0aGljayBuaXRyb2dlbiBhdG1vc3BoZXJlIGFuZCBsb3cgZ3Jhdml0eSBtYWtlIGZseWluZyBhIG51Y2xlYXIgcXVhZGNvcHRlciBlYXNpZXIgdGhhbiBmbHlpbmcgYSBoZWxpY29wdGVyIG9uIEVhcnRoIScsXG4gICAgaGlnaGxpZ2h0TWlzc2lvbjogJ2V1cm9wYSdcbiAgfSxcbiAge1xuICAgIGV5ZWJyb3c6ICdCUklFRklORyA0IE9GIDUgXHUyMDIyIFVSQU5VUyAmIFZPWUFHRVInLFxuICAgIHRpdGxlOiAnU2lkZXdheXMgQ2xvdWRzICYgSW50ZXJzdGVsbGFyIFdoaXNwZXJzJyxcbiAgICBib2R5OiAnQ29uc29sZSAzIChVcmFudXMpOiBVc2UgUElUQ0ggVVAgLyBQSVRDSCBETiB0byBrZWVwIHRoZSBlbnRyeSBwcm9iZSBpbnNpZGUgdGhlIGdyZWVuIGNvcnJpZG9yIHNvIHRoZSBoZWF0IHNoaWVsZCBzdGF5cyBjb29sLCB0aGVuIGhpdCBDSFVURSAvIEJFQU0gdG8gdHJhbnNtaXQgc2NpZW5jZSBwYWNrZXRzLiBDb25zb2xlIDQgKFZveWFnZXIpOiBVc2UgVFVORSAtIC8gVFVORSArIHRvIG1hdGNoIHlvdXIgY3lhbiB3YXZlIHdpdGggVm95YWdlclx1MjAxOXMgZmFpbnQgZ29sZCB3aGlzcGVyLCB0aGVuIGhpdCBMT0NLIFNJR05BTCEnLFxuICAgIHJlYWxXb3JsZDogJ1ZveWFnZXJcdTIwMTlzIHJhZGlvIHNpZ25hbCBpcyBiaWxsaW9ucyBvZiB0aW1lcyB3ZWFrZXIgdGhhbiBhIHNtYXJ0cGhvbmUgYmF0dGVyeSBieSB0aGUgdGltZSBpdCByZWFjaGVzIEVhcnRoXHUyMDE0b3ZlciAyMCBsaWdodC1ob3VycyBhd2F5IScsXG4gICAgaGlnaGxpZ2h0TWlzc2lvbjogJ3ZveWFnZXInXG4gIH0sXG4gIHtcbiAgICBleWVicm93OiAnQlJJRUZJTkcgNSBPRiA1IFx1MjAyMiBDUklTRVMgJiBHTE9TU0FSWScsXG4gICAgdGl0bGU6ICdXYXRjaCBmb3IgU29sYXIgU3Rvcm1zICYgVXNlIHRoZSBHbG9zc2FyeScsXG4gICAgYm9keTogJ1NwYWNlIGlzIGR5bmFtaWMhIFdoZW4gYSByZWQgRU1FUkdFTkNZIFNDUkFNQkxFIGJhbm5lciBmbGFzaGVzLCBjbGljayBpdCB0byByZXJvdXRlIHNoaWVsZHMgYW5kIHByb3RlY3QgeW91ciBmbGVldC4gSG92ZXIgb3IgdGFwIGFueSBwdXJwbGUgR2xvc3NhcnkgY2hpcCBhdCB0aGUgYm90dG9tIGFueXRpbWUgZm9yIHBsYWluLWxhbmd1YWdlIGV4cGxhbmF0aW9ucy4gUmVhZHkgdG8gY29tbWFuZD8nLFxuICAgIHJlYWxXb3JsZDogJ0V2ZXJ5IHRlcm0gaW4gdGhlIEdsb3NzYXJ5IGNvbm5lY3RzIHlvdXIgaW4tZ2FtZSBkZWNpc2lvbnMgdG8gcmVhbCBwbGFuZXRhcnkgc2NpZW5jZSBhbmQgc3BhY2VjcmFmdCBlbmdpbmVlcmluZy4nXG4gIH1cbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgZ3Jhdl9hc3Npc3Q6IHtcbiAgICBpZDogJ2dyYXZfYXNzaXN0JyxcbiAgICBleWVicm93OiAnTkVXIFNZU1RFTSBcdTIwMjIgT1JCSVRBTCBNRUNIQU5JQ1MnLFxuICAgIHRpdGxlOiAnR3Jhdml0eS1Bc3Npc3QgV2luZG93IE9wZW4hJyxcbiAgICBib2R5OiAnQSBnb2xkZW4gYXJjIGp1c3QgYXBwZWFyZWQgYXJvdW5kIEV1cm9wYSEgSGl0IEdSQVYgQVNTSVNUIG9uIENvbnNvbGUgMSB3aGlsZSBDbGlwcGVyIGlzIGluc2lkZSB0aGUgZ29sZCB6b25lIHRvIHN0ZWFsIGEgdGlueSBiaXQgb2Ygb3JiaXRhbCBlbmVyZ3lcdTIwMTRyZWNoYXJnaW5nICszNSUgUlRHIHBvd2VyIGFuZCBib29zdGluZyBzY2llbmNlIGZvciBmcmVlIScsXG4gICAgcmVhbFdvcmxkOiAnTWlzc2lvbiBwbGFubmVycyB0aW1lIGdyYXZpdHktYXNzaXN0IGZseWJ5cyB0byB0aGUgZXhhY3Qgc2Vjb25kIHNvIHByb2JlcyBjYW4gcmVhY2ggdGhlIG91dGVyIHBsYW5ldHMgdXNpbmcgbXVjaCBzbWFsbGVyIHJvY2tldHMuJ1xuICB9LFxuICByYWRpYXRpb25fYmVsdDoge1xuICAgIGlkOiAncmFkaWF0aW9uX2JlbHQnLFxuICAgIGV5ZWJyb3c6ICdIQVpBUkQgQUxFUlQgXHUyMDIyIEpVUElURVIgTUFHTkVUT1NQSEVSRScsXG4gICAgdGl0bGU6ICdSYWRpYXRpb24gQmVsdCBTdXJnZSEnLFxuICAgIGJvZHk6ICdKdXBpdGVyXHUyMDE5cyBtYWduZXRpYyBmaWVsZCB0cmFwcyBpbnRlbnNlIHJhZGlhdGlvbi4gV2hlbiByZWQgcmFkaWF0aW9uIGFyY3Mgc3dlZXAgb3ZlciBDbGlwcGVyIGluIElubmVyIE9yYml0LCBjbGljayBTV0lUQ0ggT1JCSVQgdG8gcHVsbCBiYWNrIHRvIHRoZSBzYWZlciBPdXRlciBPcmJpdCB1bnRpbCB0aGUgZGFuZ2VyIHBhc3NlcyEnLFxuICAgIHJlYWxXb3JsZDogJ0V1cm9wYSBDbGlwcGVyXHUyMDE5cyBzZW5zaXRpdmUgZWxlY3Ryb25pY3Mgc2l0IGluc2lkZSBhIHRoaWNrIHRpdGFuaXVtLWFsdW1pbnVtIHZhdWx0IHRvIHN1cnZpdmUgSnVwaXRlclx1MjAxOXMgaGFyc2ggcmFkaWF0aW9uIGVudmlyb25tZW50LidcbiAgfSxcbiAgdGl0YW5fc3F1YWxsOiB7XG4gICAgaWQ6ICd0aXRhbl9zcXVhbGwnLFxuICAgIGV5ZWJyb3c6ICdXRUFUSEVSIEFMRVJUIFx1MjAyMiBUSVRBTiBBVE1PU1BIRVJFJyxcbiAgICB0aXRsZTogJ01ldGhhbmUgV2luZCBTcXVhbGwhJyxcbiAgICBib2R5OiAnQW1iZXIgd2luZCBndXN0cyBhcmUgc3dlZXBpbmcgYWNyb3NzIFRpdGFuXHUyMDE5cyBkdW5lcyBhbmQgbWV0aGFuZSBzZWFzLiBGbHlpbmcgYWdhaW5zdCBoZWF2eSB3aW5kIGRyYWlucyB5b3VyIFJURyBiYXR0ZXJ5IGZhc3Rlclx1MjAxNGNsaWNrIExBTkQgLyBTQU1QTEUgdG8gc2hlbHRlciBvbiB0aGUgc3VyZmFjZSBhbmQgcmVjaGFyZ2Ugc2FmZWx5IScsXG4gICAgcmVhbFdvcmxkOiAnVGl0YW4gaXMgdGhlIG9ubHkgd29ybGQgYmVzaWRlcyBFYXJ0aCB3aXRoIGxpcXVpZCByaXZlcnMsIGxha2VzLCBhbmQgcmFpblx1MjAxNGV4Y2VwdCBpdHMgcmFpbiBpcyBpY3kgbGlxdWlkIG1ldGhhbmUgYXQgLTE3OVx1MDBCMEMhJ1xuICB9LFxuICB1cmFudXNfY2h1dGU6IHtcbiAgICBpZDogJ3VyYW51c19jaHV0ZScsXG4gICAgZXllYnJvdzogJ0RFU0NFTlQgTUlMRVNUT05FIFx1MjAyMiBVUkFOVVMnLFxuICAgIHRpdGxlOiAnQ2xvdWQgRGVjayBSZWFjaGVkIFx1MjAxNCBEZXBsb3kgQ2h1dGUhJyxcbiAgICBib2R5OiAnWW91ciBVcmFudXMgZW50cnkgcHJvYmUgaGFzIHBpZXJjZWQgdGhlIHVwcGVyIGhhemUgaW50byB0aGUgY3lhbiBtZXRoYW5lIGNsb3VkcyEgQ2xpY2sgQ0hVVEUgLyBCRUFNIHRvIGRlcGxveSB0aGUgZHJvZ3VlIHBhcmFjaHV0ZSBhbmQgc3RyZWFtIGF0bW9zcGhlcmljIHNjaWVuY2UgcGFja2V0cyBiYWNrIHRvIEVhcnRoLicsXG4gICAgcmVhbFdvcmxkOiAnRGVwbG95aW5nIGEgcGFyYWNodXRlIHNsb3dzIHRoZSBwcm9iZSBkb3duIHNvIGl0cyBzZW5zb3JzIGhhdmUgdGltZSB0byBzbmlmZiBVcmFudXNcdTIwMTlzIGdhc2VzIGJlZm9yZSBkZWVwIGF0bW9zcGhlcmljIHByZXNzdXJlIGNydXNoZXMgaXQuJ1xuICB9XG59O1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBCQURHRV9ERUZTLCBDT05DRVBUX1BPUFVQUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IFNmeE5hbWUgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgQ3Jpc2lzRXZlbnQsIE1pc3Npb25JZCwgU2ltdWxhdGlvblN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmZ1bmN0aW9uIGFuZ2xlRGlmZihhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBkID0gKGEgLSBiKSAlIChNYXRoLlBJICogMik7XG4gIGlmIChkID4gTWF0aC5QSSkgZCAtPSBNYXRoLlBJICogMjtcbiAgaWYgKGQgPCAtTWF0aC5QSSkgZCArPSBNYXRoLlBJICogMjtcbiAgcmV0dXJuIE1hdGguYWJzKGQpO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHNmeDogKG5hbWU6IFNmeE5hbWUpID0+IHZvaWQ7XG4gIHRvYXN0OiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGNvbmNlcHQ6IChjb25jZXB0SWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgY3Jpc2lzU3RhcnRlZDogKGNyaXNpczogQ3Jpc2lzRXZlbnQpID0+IHZvaWQ7XG4gIGNyaXNpc0VuZGVkOiAocmVzb2x2ZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIGJhZGdlVW5sb2NrZWQ6IChiYWRnZUlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGVuZGVkOiAodmljdG9yeTogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHcmFuZFRvdXJTaW11bGF0aW9uIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBwdWJsaWMgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZTtcbiAgcHJpdmF0ZSBjcmlzaXNDb3VudGVyID0gMDtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsSGlnaFNjb3JlID0gMCwgaW5pdGlhbEJhZGdlczogc3RyaW5nW10gPSBbXSkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKGluaXRpYWxIaWdoU2NvcmUsIGluaXRpYWxCYWRnZXMpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZUluaXRpYWxTdGF0ZShoaWdoU2NvcmU6IG51bWJlciwgdW5sb2NrZWRCYWRnZXM6IHN0cmluZ1tdKTogU2ltdWxhdGlvblN0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgcGF1c2VkOiBmYWxzZSxcbiAgICAgIGVsYXBzZWQ6IDAsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGhpZ2hTY29yZSxcbiAgICAgIGRzblRvdGFsOiAzLFxuICAgICAgZHNuQXNzaWduZWQ6IHsgZXVyb3BhOiAwLCB0aXRhbjogMCwgdXJhbnVzOiAwLCB2b3lhZ2VyOiAwIH0sXG4gICAgICBldXJvcGE6IHtcbiAgICAgICAgc2NpZW5jZTogMCxcbiAgICAgICAgaGVhbHRoOiAxMDAsXG4gICAgICAgIHJ0ZzogODUsXG4gICAgICAgIG9yYml0QW5nbGU6IDAsXG4gICAgICAgIGlubmVyT3JiaXQ6IHRydWUsXG4gICAgICAgIHBsdW1lQW5nbGU6IDEuMTUsXG4gICAgICAgIHJhZEJlbHRBbmdsZTogMy45LFxuICAgICAgICByYWRTcGlrZUFjdGl2ZTogZmFsc2UsXG4gICAgICAgIGdyYXZXaW5kb3dBbmdsZTogNS4xLFxuICAgICAgICBncmF2V2luZG93QWN0aXZlOiBmYWxzZSxcbiAgICAgICAgZ3JhdldpbmRvd1RpbWVyOiAxMSxcbiAgICAgICAgcmFkYXJQdWxzZVRpbWVyOiAwLFxuICAgICAgICBpblBsdW1lOiBmYWxzZSxcbiAgICAgICAgaW5SYWRpYXRpb246IGZhbHNlLFxuICAgICAgICBjb21wbGV0ZTogZmFsc2VcbiAgICAgIH0sXG4gICAgICB0aXRhbjoge1xuICAgICAgICBzY2llbmNlOiAwLFxuICAgICAgICBoZWFsdGg6IDEwMCxcbiAgICAgICAgcnRnOiA5MCxcbiAgICAgICAgeDogMC4yNCxcbiAgICAgICAgeTogMC42MixcbiAgICAgICAgdGFyZ2V0U2l0ZTogMCxcbiAgICAgICAgZmx5aW5nOiBmYWxzZSxcbiAgICAgICAgd2luZEFuZ2xlOiAwLjQsXG4gICAgICAgIHdpbmRTdHJlbmd0aDogMC4yNSxcbiAgICAgICAgc3F1YWxsQWN0aXZlOiBmYWxzZSxcbiAgICAgICAgc2l0ZXM6IFtcbiAgICAgICAgICB7IGlkOiAwLCBuYW1lOiAnS3Jha2VuIFNob3JlJywgbng6IDAuMjQsIG55OiAwLjYyLCBzYW1wbGVkOiAwIH0sXG4gICAgICAgICAgeyBpZDogMSwgbmFtZTogJ1NoYW5ncmktTGEgRHVuZXMnLCBueDogMC41Niwgbnk6IDAuMzQsIHNhbXBsZWQ6IDAgfSxcbiAgICAgICAgICB7IGlkOiAyLCBuYW1lOiAnU2VsayBDcmF0ZXInLCBueDogMC43OCwgbnk6IDAuNjgsIHNhbXBsZWQ6IDAgfVxuICAgICAgICBdLFxuICAgICAgICBjb21wbGV0ZTogZmFsc2VcbiAgICAgIH0sXG4gICAgICB1cmFudXM6IHtcbiAgICAgICAgc2NpZW5jZTogMCxcbiAgICAgICAgaGVhbHRoOiAxMDAsXG4gICAgICAgIHJ0ZzogODgsXG4gICAgICAgIGFsdGl0dWRlOiAxMDAsXG4gICAgICAgIGVudHJ5QW5nbGU6IDAuMDQsXG4gICAgICAgIHRhcmdldENvcnJpZG9yQ2VudGVyOiAwLFxuICAgICAgICBjaHV0ZURlcGxveWVkOiBmYWxzZSxcbiAgICAgICAgY2h1dGVDb29sZG93bjogMCxcbiAgICAgICAgaGVhdExldmVsOiAwLjIsXG4gICAgICAgIHBhY2tldFB1bHNlVGltZXI6IDAsXG4gICAgICAgIGNvbXBsZXRlOiBmYWxzZVxuICAgICAgfSxcbiAgICAgIHZveWFnZXI6IHtcbiAgICAgICAgc2NpZW5jZTogMCxcbiAgICAgICAgaGVhbHRoOiAxMDAsXG4gICAgICAgIHJ0ZzogODIsXG4gICAgICAgIHRhcmdldEZyZXE6IDAuNTUsXG4gICAgICAgIGRpc2hGcmVxOiAwLjQ4LFxuICAgICAgICBkcmlmdFZlbDogMC4wNDUsXG4gICAgICAgIGFsaWduZWQ6IHRydWUsXG4gICAgICAgIGxvY2tQdWxzZVRpbWVyOiAwLFxuICAgICAgICBjb21wbGV0ZTogZmFsc2VcbiAgICAgIH0sXG4gICAgICBhY3RpdmVDcmlzaXM6IG51bGwsXG4gICAgICBjcmlzaXNDb29sZG93bjogMjYsXG4gICAgICBncmF2QXNzaXN0c0hpdDogMCxcbiAgICAgIGNyaXNlc1Jlc29sdmVkOiAwLFxuICAgICAgdW5sb2NrZWRCYWRnZXM6IFsuLi51bmxvY2tlZEJhZGdlc10sXG4gICAgICBzZWVuQ29uY2VwdHM6IFtdLFxuICAgICAgbG9nTWVzc2FnZTogJ0ZsZWV0IHN0YW5kaW5nIGJ5LiBBc3NpZ24gRFNOIGRpc2hlcyBhbmQgYmVnaW4gT3V0ZXIgU29sYXIgU3lzdGVtIHNjaWVuY2UhJyxcbiAgICAgIGZhaWxSZWFzb246ICcnLFxuICAgICAgdHV0b3JpYWxBY3RpdmU6IGZhbHNlLFxuICAgICAgdHV0b3JpYWxTdGVwOiAwXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bihzaG93VHV0b3JpYWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2SGlnaCA9IE1hdGgubWF4KHRoaXMuc3RhdGUuaGlnaFNjb3JlLCB0aGlzLnN0YXRlLnNjb3JlKTtcbiAgICBjb25zdCBwcmV2QmFkZ2VzID0gWy4uLnRoaXMuc3RhdGUudW5sb2NrZWRCYWRnZXNdO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZShwcmV2SGlnaCwgcHJldkJhZGdlcyk7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSA9IHNob3dUdXRvcmlhbDtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAvLyBTdGFydCB3aXRoIDEgZGlzaCBvbiBWb3lhZ2VyIHNvIG5ldyBwbGF5ZXJzIGFyZW4ndCBpbW1lZGlhdGVseSBwdW5pc2hlZFxuICAgIHRoaXMuc3RhdGUuZHNuQXNzaWduZWQudm95YWdlciA9IDE7XG4gICAgdGhpcy5zdGF0ZS5sb2dNZXNzYWdlID0gJ0dyYW5kIFRvdXIgbGF1bmNoZWQhIDEgRFNOIGRpc2ggbGlua2VkIHRvIFZveWFnZXI7IDIgZGlzaGVzIGZyZWUgdG8gYXNzaWduLic7XG4gIH1cblxuICBwdWJsaWMgZ2V0RHNuVXNlZCgpOiBudW1iZXIge1xuICAgIGNvbnN0IGEgPSB0aGlzLnN0YXRlLmRzbkFzc2lnbmVkO1xuICAgIHJldHVybiBhLmV1cm9wYSArIGEudGl0YW4gKyBhLnVyYW51cyArIGEudm95YWdlcjtcbiAgfVxuXG4gIHB1YmxpYyBnZXREc25GcmVlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuZHNuVG90YWwgLSB0aGlzLmdldERzblVzZWQoKSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0VG91clByb2dyZXNzKCk6IG51bWJlciB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoKHMuZXVyb3BhLnNjaWVuY2UgKyBzLnRpdGFuLnNjaWVuY2UgKyBzLnVyYW51cy5zY2llbmNlICsgcy52b3lhZ2VyLnNjaWVuY2UpIC8gNCk7XG4gIH1cblxuICBwdWJsaWMgY3ljbGVEaXNoKG1pc3Npb246IE1pc3Npb25JZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgY3VycmVudCA9IHRoaXMuc3RhdGUuZHNuQXNzaWduZWRbbWlzc2lvbl07XG4gICAgY29uc3QgZnJlZSA9IHRoaXMuZ2V0RHNuRnJlZSgpO1xuICAgIGlmIChjdXJyZW50IDwgMiAmJiBmcmVlID4gMCkge1xuICAgICAgdGhpcy5zdGF0ZS5kc25Bc3NpZ25lZFttaXNzaW9uXSA9IGN1cnJlbnQgKyAxO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZGlzaCcpO1xuICAgICAgdGhpcy5zdGF0ZS5sb2dNZXNzYWdlID0gYERTTiBEaXNoIGxpbmtlZCB0byAke21pc3Npb24udG9VcHBlckNhc2UoKX0gKCR7dGhpcy5zdGF0ZS5kc25Bc3NpZ25lZFttaXNzaW9uXX0gYWN0aXZlKS5gO1xuICAgIH0gZWxzZSBpZiAoY3VycmVudCA+IDApIHtcbiAgICAgIHRoaXMuc3RhdGUuZHNuQXNzaWduZWRbbWlzc2lvbl0gPSAwO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhdGUubG9nTWVzc2FnZSA9IGBEU04gRGlzaGVzIHJlbGVhc2VkIGZyb20gJHttaXNzaW9uLnRvVXBwZXJDYXNlKCl9IGJhY2sgdG8gcG9vbC5gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdlcnJvcicpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdBbGwgMyBEU04gRGlzaGVzIGFyZSBpbiB1c2UhIENsaWNrIGEgbGlua2VkIGNvbnNvbGUgdG8gcmVsZWFzZSBvbmUuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGFzc2lnbkRpc2gobWlzc2lvbjogTWlzc2lvbklkLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGRlbHRhID4gMCAmJiB0aGlzLmdldERzbkZyZWUoKSA+IDAgJiYgdGhpcy5zdGF0ZS5kc25Bc3NpZ25lZFttaXNzaW9uXSA8IDIpIHtcbiAgICAgIHRoaXMuc3RhdGUuZHNuQXNzaWduZWRbbWlzc2lvbl0gKz0gMTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Rpc2gnKTtcbiAgICB9IGVsc2UgaWYgKGRlbHRhIDwgMCAmJiB0aGlzLnN0YXRlLmRzbkFzc2lnbmVkW21pc3Npb25dID4gMCkge1xuICAgICAgdGhpcy5zdGF0ZS5kc25Bc3NpZ25lZFttaXNzaW9uXSAtPSAxO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gQ29uc29sZSAxOiBFdXJvcGEgQ29udHJvbHMgLS0tXG4gIHB1YmxpYyBldXJvcGFUb2dnbGVPcmJpdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLmV1cm9wYS5jb21wbGV0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IGV1ID0gdGhpcy5zdGF0ZS5ldXJvcGE7XG4gICAgaWYgKGV1LnJ0ZyA8IDYpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Vycm9yJyk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0V1cm9wYSBSVEcgbG93ISBXYWl0IGEgbW9tZW50IHRvIHJlY2hhcmdlLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBldS5pbm5lck9yYml0ID0gIWV1LmlubmVyT3JiaXQ7XG4gICAgZXUucnRnID0gY2xhbXAoZXUucnRnIC0gNiwgMCwgMTAwKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgIHRoaXMuc3RhdGUubG9nTWVzc2FnZSA9IGV1LmlubmVyT3JiaXRcbiAgICAgID8gJ0V1cm9wYSBDbGlwcGVyIGRyb3BwZWQgdG8gSU5ORVIgT1JCSVQgXHUyMDE0IHJlYWR5IGZvciBpY2UtcGx1bWUgcmFkYXIgc2NhbnMhJ1xuICAgICAgOiAnRXVyb3BhIENsaXBwZXIgY2xpbWJlZCB0byBPVVRFUiBPUkJJVCBcdTIwMTQgc2hpZWxkZWQgZnJvbSBKdXBpdGVyIHJhZGlhdGlvbi4nO1xuICB9XG5cbiAgcHVibGljIGV1cm9wYVB1bHNlUmFkYXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS5ldXJvcGEuY29tcGxldGUpIHJldHVybjtcbiAgICBjb25zdCBldSA9IHRoaXMuc3RhdGUuZXVyb3BhO1xuICAgIGlmIChldS5ydGcgPCAxMCkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZXJyb3InKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnRXVyb3BhIFJURyBwb3dlciB0b28gbG93IGZvciBSYWRhciBQdWxzZSEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgZXUucnRnID0gY2xhbXAoZXUucnRnIC0gMTAsIDAsIDEwMCk7XG4gICAgZXUucmFkYXJQdWxzZVRpbWVyID0gMC43O1xuICAgIGNvbnN0IGRzbk11bHQgPSAxICsgdGhpcy5zdGF0ZS5kc25Bc3NpZ25lZC5ldXJvcGEgKiAwLjY1O1xuICAgIGlmIChldS5pblBsdW1lICYmIGV1LmlubmVyT3JiaXQpIHtcbiAgICAgIGNvbnN0IGdhaW4gPSAxOCAqIGRzbk11bHQ7XG4gICAgICBldS5zY2llbmNlID0gY2xhbXAoZXUuc2NpZW5jZSArIGdhaW4sIDAsIDEwMCk7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IE1hdGgucm91bmQoZ2FpbiAqIDEyKTtcbiAgICAgIGV1LnBsdW1lQW5nbGUgPSAoZXUucGx1bWVBbmdsZSArIDEuOSArIE1hdGgucmFuZG9tKCkgKiAxLjYpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3JhZGFyJyk7XG4gICAgICB0aGlzLnN0YXRlLmxvZ01lc3NhZ2UgPSBgSUNFIFBMVU1FIFNBTVBMRUQhICske01hdGgucm91bmQoZ2Fpbil9JSBFdXJvcGEgU2NpZW5jZSB1cGxvYWRlZC5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBnYWluID0gKGV1LmlubmVyT3JiaXQgPyA1IDogMi41KSAqIGRzbk11bHQ7XG4gICAgICBldS5zY2llbmNlID0gY2xhbXAoZXUuc2NpZW5jZSArIGdhaW4sIDAsIDEwMCk7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IE1hdGgucm91bmQoZ2FpbiAqIDYpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhdGUubG9nTWVzc2FnZSA9IGV1LmlubmVyT3JiaXRcbiAgICAgICAgPyAnU3VyZmFjZSBpY2Ugc2Nhbm5lZC4gV2FpdCB1bnRpbCBDbGlwcGVyIHBhc3NlcyB0aGUgZ2xvd2luZyBjeWFuIHBsdW1lIGZvciBodWdlIHNjaWVuY2UhJ1xuICAgICAgICA6ICdEaXN0YW50IHNjYW4gZnJvbSBPdXRlciBPcmJpdC4gRHJvcCB0byBJbm5lciBPcmJpdCB0byBjYXRjaCBwbHVtZXMuJztcbiAgICB9XG4gICAgdGhpcy5jaGVja01pbGVzdG9uZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBldXJvcGFHcmF2QXNzaXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuZXVyb3BhLmNvbXBsZXRlKSByZXR1cm47XG4gICAgY29uc3QgZXUgPSB0aGlzLnN0YXRlLmV1cm9wYTtcbiAgICBjb25zdCBpblpvbmUgPSBldS5ncmF2V2luZG93QWN0aXZlICYmIGFuZ2xlRGlmZihldS5vcmJpdEFuZ2xlLCBldS5ncmF2V2luZG93QW5nbGUpIDwgMC43NTtcbiAgICBpZiAoaW5ab25lKSB7XG4gICAgICBldS5ncmF2V2luZG93QWN0aXZlID0gZmFsc2U7XG4gICAgICBldS5ncmF2V2luZG93VGltZXIgPSAxNztcbiAgICAgIGV1LnJ0ZyA9IGNsYW1wKGV1LnJ0ZyArIDM4LCAwLCAxMDApO1xuICAgICAgZXUuaGVhbHRoID0gY2xhbXAoZXUuaGVhbHRoICsgMTIsIDAsIDEwMCk7XG4gICAgICBjb25zdCBnYWluID0gMTYgKiAoMSArIHRoaXMuc3RhdGUuZHNuQXNzaWduZWQuZXVyb3BhICogMC40KTtcbiAgICAgIGV1LnNjaWVuY2UgPSBjbGFtcChldS5zY2llbmNlICsgZ2FpbiwgMCwgMTAwKTtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMzIwO1xuICAgICAgdGhpcy5zdGF0ZS5ncmF2QXNzaXN0c0hpdCArPSAxO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZ3JhdicpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdHUkFWSVRZIEFTU0lTVCBOQUlMRUQhICszOCUgUlRHIFBvd2VyICYgU2NpZW5jZSBCb29zdCEnKTtcbiAgICAgIHRoaXMuc3RhdGUubG9nTWVzc2FnZSA9ICdQZXJmZWN0IEp1cGl0ZXItRXVyb3BhIHNsaW5nc2hvdCBidXJuISBGcmVlIHZlbG9jaXR5IGFuZCBSVEcgcmVjaGFyZ2UhJztcbiAgICAgIGlmICh0aGlzLnN0YXRlLmdyYXZBc3Npc3RzSGl0ID49IDIpIHtcbiAgICAgICAgdGhpcy51bmxvY2tCYWRnZSgnc2xpbmdzaG90X25hdicpO1xuICAgICAgfVxuICAgICAgdGhpcy5jaGVja01pbGVzdG9uZXMoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZXJyb3InKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnV2FpdCB1bnRpbCBDbGlwcGVyIGVudGVycyB0aGUgZ2xvd2luZyBHT0xEIEdyYXZpdHktQXNzaXN0IGFyYyEnKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gQ29uc29sZSAyOiBUaXRhbiBDb250cm9scyAtLS1cbiAgcHVibGljIHRpdGFuU2VsZWN0U2l0ZShzaXRlSW5kZXg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnRpdGFuLmNvbXBsZXRlKSByZXR1cm47XG4gICAgY29uc3QgdGkgPSB0aGlzLnN0YXRlLnRpdGFuO1xuICAgIGlmICh0aS5ydGcgPCAxNCkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZXJyb3InKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnUm90b3JjcmFmdCBSVEcgYmF0dGVyeSBsb3chIFN0YXkgbGFuZGVkIHRvIHJlY2hhcmdlLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodHlwZW9mIHNpdGVJbmRleCA9PT0gJ251bWJlcicgJiYgc2l0ZUluZGV4ID49IDAgJiYgc2l0ZUluZGV4IDwgdGkuc2l0ZXMubGVuZ3RoKSB7XG4gICAgICB0aS50YXJnZXRTaXRlID0gc2l0ZUluZGV4O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQaWNrIG5leHQgaW5jb21wbGV0ZSBzaXRlXG4gICAgICBjb25zdCBuZXh0ID0gdGkuc2l0ZXMuZmluZEluZGV4KChzLCBpKSA9PiBpICE9PSB0aS50YXJnZXRTaXRlICYmIHMuc2FtcGxlZCA8IDEwMCk7XG4gICAgICB0aS50YXJnZXRTaXRlID0gbmV4dCA+PSAwID8gbmV4dCA6ICh0aS50YXJnZXRTaXRlICsgMSkgJSB0aS5zaXRlcy5sZW5ndGg7XG4gICAgfVxuICAgIHRpLmZseWluZyA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAncm90b3InKTtcbiAgICB0aGlzLnN0YXRlLmxvZ01lc3NhZ2UgPSBgVGl0YW4gUm90b3JjcmFmdCBsaWZ0aW5nIG9mZiB0b3dhcmQgJHt0aS5zaXRlc1t0aS50YXJnZXRTaXRlXS5uYW1lfSFgO1xuICB9XG5cbiAgcHVibGljIHRpdGFuTGFuZE9yU2FtcGxlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUudGl0YW4uY29tcGxldGUpIHJldHVybjtcbiAgICBjb25zdCB0aSA9IHRoaXMuc3RhdGUudGl0YW47XG4gICAgdGkuZmx5aW5nID0gZmFsc2U7XG4gICAgY29uc3Qgc2l0ZSA9IHRpLnNpdGVzW3RpLnRhcmdldFNpdGVdO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHRpLnggLSBzaXRlLm54LCB0aS55IC0gc2l0ZS5ueSk7XG4gICAgaWYgKGRpc3QgPCAwLjE0KSB7XG4gICAgICBjb25zdCBkc25NdWx0ID0gMSArIHRoaXMuc3RhdGUuZHNuQXNzaWduZWQudGl0YW4gKiAwLjU1O1xuICAgICAgY29uc3QgZ2FpbiA9IDE0ICogZHNuTXVsdDtcbiAgICAgIHNpdGUuc2FtcGxlZCA9IGNsYW1wKHNpdGUuc2FtcGxlZCArIGdhaW4gKiAxLjQsIDAsIDEwMCk7XG4gICAgICB0aS5zY2llbmNlID0gY2xhbXAodGkuc2NpZW5jZSArIGdhaW4sIDAsIDEwMCk7XG4gICAgICB0aS5ydGcgPSBjbGFtcCh0aS5ydGcgKyAxMiwgMCwgMTAwKTtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gTWF0aC5yb3VuZChnYWluICogMTEpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnbG9jaycpO1xuICAgICAgdGhpcy5zdGF0ZS5sb2dNZXNzYWdlID0gYERyaWxsZWQgbWV0aGFuZS1pY2UgY29yZSBhdCAke3NpdGUubmFtZX0hICske01hdGgucm91bmQoZ2Fpbil9JSBUaXRhbiBTY2llbmNlLmA7XG4gICAgICB0aGlzLmNoZWNrTWlsZXN0b25lcygpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgICAgdGhpcy5zdGF0ZS5sb2dNZXNzYWdlID0gJ1JvdG9yY3JhZnQgdG91Y2hlZCBkb3duIHNhZmVseSB0byBzaGVsdGVyIGZyb20gd2luZHMgYW5kIHJlY2hhcmdlIFJURy4nO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLSBDb25zb2xlIDM6IFVyYW51cyBDb250cm9scyAtLS1cbiAgcHVibGljIHVyYW51c1BpdGNoKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnVyYW51cy5jb21wbGV0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IHVyID0gdGhpcy5zdGF0ZS51cmFudXM7XG4gICAgdXIuZW50cnlBbmdsZSA9IGNsYW1wKHVyLmVudHJ5QW5nbGUgKyBkZWx0YSwgLTEsIDEpO1xuICAgIHVyLnJ0ZyA9IGNsYW1wKHVyLnJ0ZyAtIDIuNSwgMCwgMTAwKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICB9XG5cbiAgcHVibGljIHVyYW51c0RlcGxveUNodXRlT3JCZWFtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUudXJhbnVzLmNvbXBsZXRlKSByZXR1cm47XG4gICAgY29uc3QgdXIgPSB0aGlzLnN0YXRlLnVyYW51cztcbiAgICBpZiAodXIuY2h1dGVDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh1ci5ydGcgPCAxMCkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZXJyb3InKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnVXJhbnVzIFJURyBjYXBhY2l0b3IgY2hhcmdpbmcgXHUyMDE0IHdhaXQgMSBzZWNvbmQuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHVyLnJ0ZyA9IGNsYW1wKHVyLnJ0ZyAtIDEwLCAwLCAxMDApO1xuICAgIHVyLmNodXRlRGVwbG95ZWQgPSB0cnVlO1xuICAgIHVyLmNodXRlQ29vbGRvd24gPSAxLjY7XG4gICAgdXIucGFja2V0UHVsc2VUaW1lciA9IDAuODU7XG4gICAgY29uc3QgaW5Db3JyaWRvciA9IE1hdGguYWJzKHVyLmVudHJ5QW5nbGUgLSB1ci50YXJnZXRDb3JyaWRvckNlbnRlcikgPCAwLjM0O1xuICAgIGNvbnN0IGRzbk11bHQgPSAxICsgdGhpcy5zdGF0ZS5kc25Bc3NpZ25lZC51cmFudXMgKiAwLjY1O1xuICAgIGNvbnN0IGdhaW4gPSAoaW5Db3JyaWRvciA/IDE2IDogNykgKiBkc25NdWx0O1xuICAgIHVyLnNjaWVuY2UgPSBjbGFtcCh1ci5zY2llbmNlICsgZ2FpbiwgMCwgMTAwKTtcbiAgICB1ci5oZWFsdGggPSBjbGFtcCh1ci5oZWFsdGggKyAoaW5Db3JyaWRvciA/IDcgOiAwKSwgMCwgMTAwKTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlICs9IE1hdGgucm91bmQoZ2FpbiAqIDEyKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjaHV0ZScpO1xuICAgIHRoaXMuc3RhdGUubG9nTWVzc2FnZSA9IGluQ29ycmlkb3JcbiAgICAgID8gYENodXRlIHN0YWJpbGl6ZWQhIEJlYW1lZCArJHtNYXRoLnJvdW5kKGdhaW4pfSUgVXJhbnVzIGNsb3VkIGNoZW1pc3RyeSB0byBFYXJ0aCFgXG4gICAgICA6IGBQYWNrZXQgdHJhbnNtaXR0ZWQgKCske01hdGgucm91bmQoZ2Fpbil9JSkuIFBpdGNoIGludG8gdGhlIGdyZWVuIGNvcnJpZG9yIGZvciBmdWxsIHNpZ25hbCFgO1xuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVzKCk7XG4gIH1cblxuICAvLyAtLS0gQ29uc29sZSA0OiBWb3lhZ2VyIENvbnRyb2xzIC0tLVxuICBwdWJsaWMgdm95YWdlclR1bmUoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUudm95YWdlci5jb21wbGV0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IHZvID0gdGhpcy5zdGF0ZS52b3lhZ2VyO1xuICAgIHZvLmRpc2hGcmVxID0gY2xhbXAodm8uZGlzaEZyZXEgKyBkZWx0YSwgMC4wOCwgMC45Mik7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgfVxuXG4gIHB1YmxpYyB2b3lhZ2VyU2V0RnJlcShmcmVxOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLnZveWFnZXIuY29tcGxldGUpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnZveWFnZXIuZGlzaEZyZXEgPSBjbGFtcChmcmVxLCAwLjA4LCAwLjkyKTtcbiAgfVxuXG4gIHB1YmxpYyB2b3lhZ2VyTG9ja1BpbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS52b3lhZ2VyLmNvbXBsZXRlKSByZXR1cm47XG4gICAgY29uc3Qgdm8gPSB0aGlzLnN0YXRlLnZveWFnZXI7XG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHZvLmRpc2hGcmVxIC0gdm8udGFyZ2V0RnJlcSk7XG4gICAgY29uc3QgZGlzaGVzID0gdGhpcy5zdGF0ZS5kc25Bc3NpZ25lZC52b3lhZ2VyO1xuICAgIGlmIChkaWZmIDwgMC4xMikge1xuICAgICAgY29uc3QgbXVsdCA9IGRpc2hlcyA9PT0gMCA/IDAuNjUgOiAxICsgZGlzaGVzICogMC44O1xuICAgICAgY29uc3QgZ2FpbiA9IDE0ICogbXVsdDtcbiAgICAgIHZvLnNjaWVuY2UgPSBjbGFtcCh2by5zY2llbmNlICsgZ2FpbiwgMCwgMTAwKTtcbiAgICAgIHZvLmhlYWx0aCA9IGNsYW1wKHZvLmhlYWx0aCArIChkaXNoZXMgPiAwID8gMTggOiA4KSwgMCwgMTAwKTtcbiAgICAgIHZvLnJ0ZyA9IGNsYW1wKHZvLnJ0ZyAtIDYsIDAsIDEwMCk7XG4gICAgICB2by5sb2NrUHVsc2VUaW1lciA9IDAuODtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gTWF0aC5yb3VuZChnYWluICogMTMpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnbG9jaycpO1xuICAgICAgdGhpcy5zdGF0ZS5sb2dNZXNzYWdlID1cbiAgICAgICAgZGlzaGVzID4gMFxuICAgICAgICAgID8gYElOVEVSU1RFTExBUiBXSElTUEVSIExPQ0tFRCEgKyR7TWF0aC5yb3VuZChnYWluKX0lIFZveWFnZXIgSGVsaW9wYXVzZSBkYXRhIWBcbiAgICAgICAgICA6IGBGYWludCB3aGlzcGVyIGNhdWdodCAoKyR7TWF0aC5yb3VuZChnYWluKX0lKS4gQXNzaWduIGEgRFNOIERpc2ggdG8gQ29uc29sZSA0IGZvciBzdHJvbmdlciBsb2NrIWA7XG4gICAgICB0aGlzLmNoZWNrTWlsZXN0b25lcygpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdlcnJvcicpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdVc2UgVFVORSAtIC8gVFVORSArIHRvIGxpbmUgdXAgdGhlIGN5YW4gd2F2ZSB3aXRoIFZveWFnZXJcdTIwMTlzIGdvbGQgd2F2ZSEnKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gQ3Jpc2lzIE1pbmktR2FtZSAtLS1cbiAgcHVibGljIGNsaWNrQ3Jpc2lzTm9kZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3Jpc2lzID0gdGhpcy5zdGF0ZS5hY3RpdmVDcmlzaXM7XG4gICAgaWYgKCFjcmlzaXMgfHwgY3Jpc2lzLnJlc29sdmVkKSByZXR1cm47XG4gICAgY29uc3Qgbm9kZSA9IGNyaXNpcy5ub2Rlc1tpbmRleF07XG4gICAgaWYgKCFub2RlIHx8IG5vZGUuY2xlYXJlZCkgcmV0dXJuO1xuICAgIG5vZGUuY2xlYXJlZCA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnZGlzaCcpO1xuXG4gICAgaWYgKGNyaXNpcy5ub2Rlcy5ldmVyeSgobikgPT4gbi5jbGVhcmVkKSkge1xuICAgICAgY3Jpc2lzLnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3RhdGUuY3Jpc2VzUmVzb2x2ZWQgKz0gMTtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMzUwO1xuICAgICAgLy8gUmV3YXJkIGZsZWV0IGhlYWx0aCAmIFJUR1xuICAgICAgKFsnZXVyb3BhJywgJ3RpdGFuJywgJ3VyYW51cycsICd2b3lhZ2VyJ10gYXMgTWlzc2lvbklkW10pLmZvckVhY2goKG0pID0+IHtcbiAgICAgICAgdGhpcy5zdGF0ZVttXS5oZWFsdGggPSBjbGFtcCh0aGlzLnN0YXRlW21dLmhlYWx0aCArIDEwLCAwLCAxMDApO1xuICAgICAgICB0aGlzLnN0YXRlW21dLnJ0ZyA9IGNsYW1wKHRoaXMuc3RhdGVbbV0ucnRnICsgMTIsIDAsIDEwMCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3RhdGUuZXVyb3BhLnJhZFNwaWtlQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnN0YXRlLnRpdGFuLnNxdWFsbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zdGF0ZS5hY3RpdmVDcmlzaXMgPSBudWxsO1xuICAgICAgdGhpcy5zdGF0ZS5jcmlzaXNDb29sZG93biA9IDMyO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYmFkZ2UnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQ1JJU0lTIFJFU09MVkVEISArMzUwIFNjb3JlICYgRmxlZXQgU3RhYmlsaXplZCEnKTtcbiAgICAgIHRoaXMuc3RhdGUubG9nTWVzc2FnZSA9IGBFbWVyZ2VuY3kgU2NyYW1ibGUgY2xlYXJlZCEgQWxsIG91dGVyLXN5c3RlbSBzcGFjZWNyYWZ0IG5vbWluYWwuYDtcbiAgICAgIHRoaXMuZW1pdCgnY3Jpc2lzRW5kZWQnLCB0cnVlKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmNyaXNlc1Jlc29sdmVkID49IDIpIHtcbiAgICAgICAgdGhpcy51bmxvY2tCYWRnZSgnc3Rvcm1fY29tbWFuZGVyJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdE9uY2UoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbEFjdGl2ZSkgcmV0dXJuO1xuICAgIGlmICghQ09OQ0VQVF9QT1BVUFNbY29uY2VwdElkXSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5zZWVuQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgIHRoaXMuc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2NvbmNlcHQnLCBjb25jZXB0SWQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tCYWRnZShiYWRnZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS51bmxvY2tlZEJhZGdlcy5pbmNsdWRlcyhiYWRnZUlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUudW5sb2NrZWRCYWRnZXMucHVzaChiYWRnZUlkKTtcbiAgICBjb25zdCBkZWYgPSBCQURHRV9ERUZTLmZpbmQoKGIpID0+IGIuaWQgPT09IGJhZGdlSWQpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2JhZGdlJyk7XG4gICAgaWYgKGRlZikge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBCQURHRSBVTkxPQ0tFRDogJHtkZWYuaWNvbn0gJHtkZWYubmFtZX0hYCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnYmFkZ2VVbmxvY2tlZCcsIGJhZGdlSWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pbGVzdG9uZXMoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3QgY2hlY2tzOiBbTWlzc2lvbklkLCBzdHJpbmddW10gPSBbXG4gICAgICBbJ2V1cm9wYScsICdldXJvcGFfY29tcGxldGUnXSxcbiAgICAgIFsndGl0YW4nLCAndGl0YW5fY29tcGxldGUnXSxcbiAgICAgIFsndXJhbnVzJywgJ3VyYW51c19jb21wbGV0ZSddLFxuICAgICAgWyd2b3lhZ2VyJywgJ3ZveWFnZXJfY29tcGxldGUnXVxuICAgIF07XG4gICAgZm9yIChjb25zdCBbbSwgYmFkZ2VJZF0gb2YgY2hlY2tzKSB7XG4gICAgICBpZiAoIXNbbV0uY29tcGxldGUgJiYgc1ttXS5zY2llbmNlID49IDEwMCkge1xuICAgICAgICBzW21dLmNvbXBsZXRlID0gdHJ1ZTtcbiAgICAgICAgc1ttXS5zY2llbmNlID0gMTAwO1xuICAgICAgICBzW21dLmhlYWx0aCA9IE1hdGgubWF4KHNbbV0uaGVhbHRoLCA4MCk7XG4gICAgICAgIC8vIEF1dG8tcmVsZWFzZSBEU04gZGlzaGVzIGZyb20gY29tcGxldGVkIG1pc3Npb25zIVxuICAgICAgICBpZiAocy5kc25Bc3NpZ25lZFttXSA+IDApIHtcbiAgICAgICAgICBzLmRzbkFzc2lnbmVkW21dID0gMDtcbiAgICAgICAgfVxuICAgICAgICBzLnNjb3JlICs9IDUwMDtcbiAgICAgICAgdGhpcy51bmxvY2tCYWRnZShiYWRnZUlkKTtcbiAgICAgICAgcy5sb2dNZXNzYWdlID0gYCR7bS50b1VwcGVyQ2FzZSgpfSBNSVNTSU9OIENPTVBMRVRFISBEU04gZGlzaGVzIGZyZWVkIGZvciByZW1haW5pbmcgdm95YWdlcyFgO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzLmV1cm9wYS5jb21wbGV0ZSAmJiBzLnRpdGFuLmNvbXBsZXRlICYmIHMudXJhbnVzLmNvbXBsZXRlICYmIHMudm95YWdlci5jb21wbGV0ZSkge1xuICAgICAgcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICBzLnNjb3JlICs9IDEwMDA7XG4gICAgICBzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHMuaGlnaFNjb3JlLCBzLnNjb3JlKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3ZpY3RvcnknKTtcbiAgICAgIHRoaXMuZW1pdCgnZW5kZWQnLCB0cnVlLCAnQWxsIGZvdXIgT3V0ZXIgU29sYXIgU3lzdGVtIGZsYWdzaGlwIG1pc3Npb25zIGFjaGlldmVkIDEwMCUgc2NpZW5jZSEnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3Jpc2lzKCk6IHZvaWQge1xuICAgIGNvbnN0IHR5cGVzOiBDcmlzaXNFdmVudFsndHlwZSddW10gPSBbJ3NvbGFyX3N0b3JtJywgJ3JhZF9zcGlrZScsICdtZXRoYW5lX3NxdWFsbCcsICdzaWduYWxfZmFkZSddO1xuICAgIGNvbnN0IHBpY2sgPSB0eXBlc1t0aGlzLmNyaXNpc0NvdW50ZXIgJSB0eXBlcy5sZW5ndGhdO1xuICAgIHRoaXMuY3Jpc2lzQ291bnRlciArPSAxO1xuXG4gICAgbGV0IGNyaXNpczogQ3Jpc2lzRXZlbnQ7XG4gICAgaWYgKHBpY2sgPT09ICdzb2xhcl9zdG9ybScpIHtcbiAgICAgIGNyaXNpcyA9IHtcbiAgICAgICAgaWQ6IGBjcmlzaXNfJHt0aGlzLmNyaXNpc0NvdW50ZXJ9YCxcbiAgICAgICAgdHlwZTogJ3NvbGFyX3N0b3JtJyxcbiAgICAgICAgZXllYnJvdzogJ0VNRVJHRU5DWSBTQ1JBTUJMRSBcdTIwMjIgU09MQVIgU1RPUk0nLFxuICAgICAgICB0aXRsZTogJ0Nvcm9uYWwgTWFzcyBFamVjdGlvbiBSZXJvdXRlIScsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdBIGZhc3Qgd2F2ZSBvZiBjaGFyZ2VkIHNvbGFyIHBhcnRpY2xlcyBpcyBzd2VlcGluZyBwYXN0IEp1cGl0ZXIgYW5kIFNhdHVybiEgVGFwIGFsbCAzIG1hZ25ldGljLXNoaWVsZCByZWxheSBub2RlcyBiZWxvdyBiZWZvcmUgdGhlIHRpbWVyIHJ1bnMgb3V0IHRvIHByb3RlY3QgZmxlZXQgZWxlY3Ryb25pY3MuJyxcbiAgICAgICAgcmVhbFdvcmxkOlxuICAgICAgICAgICdTcGFjZSB3ZWF0aGVyIGZvcmVjYXN0ZXJzIHdhdGNoIHRoZSBTdW4gY29uc3RhbnRseSBzbyBOQVNBIGNhbiBwbGFjZSBkZWVwLXNwYWNlIHByb2JlcyBpbnRvIFNhZmUgTW9kZSBiZWZvcmUgYSBzb2xhciBzdG9ybSBoaXRzLicsXG4gICAgICAgIG1pc3Npb246ICdhbGwnLFxuICAgICAgICB0aW1lTGVmdDogMTQsXG4gICAgICAgIGR1cmF0aW9uOiAxNCxcbiAgICAgICAgbm9kZXM6IFtcbiAgICAgICAgICB7IGxhYmVsOiAnU0hJRUxEIEJVUyBBJywgY2xlYXJlZDogZmFsc2UgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnUkVST1VURSBSVEcnLCBjbGVhcmVkOiBmYWxzZSB9LFxuICAgICAgICAgIHsgbGFiZWw6ICdTQUZFIEFOVEVOTkEnLCBjbGVhcmVkOiBmYWxzZSB9XG4gICAgICAgIF0sXG4gICAgICAgIHJlc29sdmVkOiBmYWxzZVxuICAgICAgfTtcbiAgICB9IGVsc2UgaWYgKHBpY2sgPT09ICdyYWRfc3Bpa2UnKSB7XG4gICAgICB0aGlzLnN0YXRlLmV1cm9wYS5yYWRTcGlrZUFjdGl2ZSA9IHRydWU7XG4gICAgICBjcmlzaXMgPSB7XG4gICAgICAgIGlkOiBgY3Jpc2lzXyR7dGhpcy5jcmlzaXNDb3VudGVyfWAsXG4gICAgICAgIHR5cGU6ICdyYWRfc3Bpa2UnLFxuICAgICAgICBleWVicm93OiAnRU1FUkdFTkNZIFNDUkFNQkxFIFx1MjAyMiBKVVBJVEVSJyxcbiAgICAgICAgdGl0bGU6ICdFdXJvcGEgUmFkaWF0aW9uIEJlbHQgU3VyZ2UhJyxcbiAgICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICAgJ0p1cGl0ZXJcdTIwMTlzIG1hZ25ldGljIGZpZWxkIGp1c3Qgc3VyZ2VkIGFyb3VuZCBFdXJvcGEhIEFjdGl2YXRlIHRoZSAzIHJhZGlhdGlvbi12YXVsdCBzYWZlZ3VhcmRzIGJlbG93IHRvIGtlZXAgQ2xpcHBlclx1MjAxOXMgaWNlLXJhZGFyIGNvbXB1dGVyIHNhZmUuJyxcbiAgICAgICAgcmVhbFdvcmxkOlxuICAgICAgICAgICdKdXBpdGVyXHUyMDE5cyBtYWduZXRvc3BoZXJlIGlzIHRoZSBsYXJnZXN0IHN0cnVjdHVyZSBpbiB0aGUgc29sYXIgc3lzdGVtXHUyMDE0aWYgeW91IGNvdWxkIHNlZSBpdCBmcm9tIEVhcnRoLCBpdCB3b3VsZCBsb29rIGJpZ2dlciB0aGFuIHRoZSBmdWxsIE1vb24hJyxcbiAgICAgICAgbWlzc2lvbjogJ2V1cm9wYScsXG4gICAgICAgIHRpbWVMZWZ0OiAxMyxcbiAgICAgICAgZHVyYXRpb246IDEzLFxuICAgICAgICBub2RlczogW1xuICAgICAgICAgIHsgbGFiZWw6ICdWQVVMVCBTRUFMJywgY2xlYXJlZDogZmFsc2UgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnRFVNUCBDSEFSR0UnLCBjbGVhcmVkOiBmYWxzZSB9LFxuICAgICAgICAgIHsgbGFiZWw6ICdUUklNIE9SQklUJywgY2xlYXJlZDogZmFsc2UgfVxuICAgICAgICBdLFxuICAgICAgICByZXNvbHZlZDogZmFsc2VcbiAgICAgIH07XG4gICAgfSBlbHNlIGlmIChwaWNrID09PSAnbWV0aGFuZV9zcXVhbGwnKSB7XG4gICAgICB0aGlzLnN0YXRlLnRpdGFuLnNxdWFsbEFjdGl2ZSA9IHRydWU7XG4gICAgICBjcmlzaXMgPSB7XG4gICAgICAgIGlkOiBgY3Jpc2lzXyR7dGhpcy5jcmlzaXNDb3VudGVyfWAsXG4gICAgICAgIHR5cGU6ICdtZXRoYW5lX3NxdWFsbCcsXG4gICAgICAgIGV5ZWJyb3c6ICdFTUVSR0VOQ1kgU0NSQU1CTEUgXHUyMDIyIFRJVEFOJyxcbiAgICAgICAgdGl0bGU6ICdLcmFrZW4gTWFyZSBNZXRoYW5lIFNxdWFsbCEnLFxuICAgICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgICAnU3VkZGVuIGRlbnNlIG1ldGhhbmUgZ3VzdHMgYXJlIGJ1ZmZldGluZyB0aGUgVGl0YW4gUm90b3JjcmFmdCEgRW5nYWdlIGFsbCAzIHJvdG9yIHN0YWJpbGl6YXRpb24gcmVsYXlzIGJlbG93IHRvIHN0ZWFkeSB0aGUgZHJvbmUuJyxcbiAgICAgICAgcmVhbFdvcmxkOlxuICAgICAgICAgICdUaXRhblx1MjAxOXMgdGhpY2sgaGF6ZSBoaWRlcyBzZWFzb25hbCBzdG9ybXMgdGhhdCBjYW4gZHJvcCBsaXF1aWQgbWV0aGFuZSByYWluIGFuZCBjYXJ2ZSBjYW55b25zIGludG8gd2F0ZXItaWNlIGJlZHJvY2suJyxcbiAgICAgICAgbWlzc2lvbjogJ3RpdGFuJyxcbiAgICAgICAgdGltZUxlZnQ6IDEzLFxuICAgICAgICBkdXJhdGlvbjogMTMsXG4gICAgICAgIG5vZGVzOiBbXG4gICAgICAgICAgeyBsYWJlbDogJ0dZUk8gTE9DSycsIGNsZWFyZWQ6IGZhbHNlIH0sXG4gICAgICAgICAgeyBsYWJlbDogJ1JPVE9SIFRSSU0nLCBjbGVhcmVkOiBmYWxzZSB9LFxuICAgICAgICAgIHsgbGFiZWw6ICdEVU5FIFNIRUxURVInLCBjbGVhcmVkOiBmYWxzZSB9XG4gICAgICAgIF0sXG4gICAgICAgIHJlc29sdmVkOiBmYWxzZVxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3Jpc2lzID0ge1xuICAgICAgICBpZDogYGNyaXNpc18ke3RoaXMuY3Jpc2lzQ291bnRlcn1gLFxuICAgICAgICB0eXBlOiAnc2lnbmFsX2ZhZGUnLFxuICAgICAgICBleWVicm93OiAnRU1FUkdFTkNZIFNDUkFNQkxFIFx1MjAyMiBIRUxJT1BBVVNFJyxcbiAgICAgICAgdGl0bGU6ICdJbnRlcnN0ZWxsYXIgUGxhc21hIFNpZ25hbCBGYWRlIScsXG4gICAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAgICdBIHBvY2tldCBvZiBkZW5zZSBpbnRlcnN0ZWxsYXIgcGxhc21hIGlzIHNjYXR0ZXJpbmcgVm95YWdlclx1MjAxOXMgZmFpbnQgd2hpc3BlciEgQm9vc3QgYWxsIDMgRGVlcCBTcGFjZSBOZXR3b3JrIHJlY2VpdmVyIGFtcGxpZmllcnMgYmVsb3cgdG8gcmVzdG9yZSBsb2NrLicsXG4gICAgICAgIHJlYWxXb3JsZDpcbiAgICAgICAgICAnV2hlbiBWb3lhZ2VyXHUyMDE5cyByYWRpbyB3YXZlcyBwYXNzIHRocm91Z2ggaW50ZXJzdGVsbGFyIHBsYXNtYSwgc2NpZW50aXN0cyBhY3R1YWxseSBtZWFzdXJlIHRoZSBkaXN0b3J0aW9uIHRvIGNhbGN1bGF0ZSBob3cgZGVuc2Ugc3BhY2UgaXMgYmV0d2VlbiBzdGFycyEnLFxuICAgICAgICBtaXNzaW9uOiAndm95YWdlcicsXG4gICAgICAgIHRpbWVMZWZ0OiAxMyxcbiAgICAgICAgZHVyYXRpb246IDEzLFxuICAgICAgICBub2RlczogW1xuICAgICAgICAgIHsgbGFiZWw6ICdHT0xEU1RPTkUgQU1QJywgY2xlYXJlZDogZmFsc2UgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnTUFEUklEIEFSUkFZJywgY2xlYXJlZDogZmFsc2UgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnQ0FOQkVSUkEgTE9DSycsIGNsZWFyZWQ6IGZhbHNlIH1cbiAgICAgICAgXSxcbiAgICAgICAgcmVzb2x2ZWQ6IGZhbHNlXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGUuYWN0aXZlQ3Jpc2lzID0gY3Jpc2lzO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsYXJtJyk7XG4gICAgdGhpcy5zdGF0ZS5sb2dNZXNzYWdlID0gYEFMRVJUOiAke2NyaXNpcy50aXRsZX0gQ2xpY2sgdGhlIHJlZCBiYW5uZXIgdG8gcmVzcG9uZCFgO1xuICAgIHRoaXMuZW1pdCgnY3Jpc2lzU3RhcnRlZCcsIGNyaXNpcyk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgaWYgKHMuc2NyZWVuICE9PSAncGxheWluZycgfHwgcy5wYXVzZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIHMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyAxLiBVcGRhdGUgRXVyb3BhIChDb25zb2xlIDEpXG4gICAgY29uc3QgZXUgPSBzLmV1cm9wYTtcbiAgICBpZiAoIWV1LmNvbXBsZXRlKSB7XG4gICAgICBjb25zdCBvcmJpdFNwZWVkID0gZXUuaW5uZXJPcmJpdCA/IDAuOTIgOiAwLjQ4O1xuICAgICAgZXUub3JiaXRBbmdsZSA9IChldS5vcmJpdEFuZ2xlICsgb3JiaXRTcGVlZCAqIGNsYW1wZWREdCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgZXUucmFkQmVsdEFuZ2xlID0gKGV1LnJhZEJlbHRBbmdsZSArIDAuMzQgKiBjbGFtcGVkRHQpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgIGV1LnJhZGFyUHVsc2VUaW1lciA9IE1hdGgubWF4KDAsIGV1LnJhZGFyUHVsc2VUaW1lciAtIGNsYW1wZWREdCk7XG5cbiAgICAgIGV1LmluUGx1bWUgPSBldS5pbm5lck9yYml0ICYmIGFuZ2xlRGlmZihldS5vcmJpdEFuZ2xlLCBldS5wbHVtZUFuZ2xlKSA8IDAuNDg7XG4gICAgICBldS5pblJhZGlhdGlvbiA9IGV1LmlubmVyT3JiaXQgJiYgYW5nbGVEaWZmKGV1Lm9yYml0QW5nbGUsIGV1LnJhZEJlbHRBbmdsZSkgPCAoZXUucmFkU3Bpa2VBY3RpdmUgPyAwLjg1IDogMC41OCk7XG5cbiAgICAgIC8vIFJURyBzdGVhZHkgdHJpY2tsZSByZWNoYXJnZVxuICAgICAgZXUucnRnID0gY2xhbXAoZXUucnRnICsgKGV1LmlubmVyT3JiaXQgPyA1LjIgOiA4LjApICogY2xhbXBlZER0LCAwLCAxMDApO1xuXG4gICAgICAvLyBQYXNzaXZlIHNjaWVuY2UgdHJpY2tsZSB3aGVuIERTTiBsaW5rZWRcbiAgICAgIGlmIChzLmRzbkFzc2lnbmVkLmV1cm9wYSA+IDApIHtcbiAgICAgICAgZXUuc2NpZW5jZSA9IGNsYW1wKGV1LnNjaWVuY2UgKyAoMS4xICsgcy5kc25Bc3NpZ25lZC5ldXJvcGEgKiAwLjkpICogY2xhbXBlZER0LCAwLCAxMDApO1xuICAgICAgfVxuXG4gICAgICBpZiAoZXUuaW5SYWRpYXRpb24pIHtcbiAgICAgICAgY29uc3QgZG1nID0gZXUucmFkU3Bpa2VBY3RpdmUgPyA2LjUgOiAzLjI7XG4gICAgICAgIGV1LmhlYWx0aCA9IGNsYW1wKGV1LmhlYWx0aCAtIGRtZyAqIGNsYW1wZWREdCwgMCwgMTAwKTtcbiAgICAgICAgaWYgKHMuZWxhcHNlZCA+IDE0ICYmICFzLnNlZW5Db25jZXB0cy5pbmNsdWRlcygncmFkaWF0aW9uX2JlbHQnKSkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdyYWRpYXRpb25fYmVsdCcpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBldS5oZWFsdGggPSBjbGFtcChldS5oZWFsdGggKyAxLjIgKiBjbGFtcGVkRHQsIDAsIDEwMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdyYXZpdHkgQXNzaXN0IFdpbmRvdyBjeWNsZVxuICAgICAgZXUuZ3JhdldpbmRvd1RpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIGlmIChldS5ncmF2V2luZG93VGltZXIgPD0gMCkge1xuICAgICAgICBldS5ncmF2V2luZG93QWN0aXZlID0gIWV1LmdyYXZXaW5kb3dBY3RpdmU7XG4gICAgICAgIGV1LmdyYXZXaW5kb3dUaW1lciA9IGV1LmdyYXZXaW5kb3dBY3RpdmUgPyA5LjUgOiAxNDtcbiAgICAgICAgaWYgKGV1LmdyYXZXaW5kb3dBY3RpdmUpIHtcbiAgICAgICAgICBldS5ncmF2V2luZG93QW5nbGUgPSAoZXUub3JiaXRBbmdsZSArIDEuNDUpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgICAgICB0aGlzLnN0YXRlLmxvZ01lc3NhZ2UgPSAnR09MREVOIEdSQVZJVFktQVNTSVNUIFdJTkRPVyBvcGVuIGF0IEV1cm9wYSEgSGl0IEdSQVYgQVNTSVNUIGluc2lkZSB0aGUgZ29sZCBhcmMhJztcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnZ3Jhdl9hc3Npc3QnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFVwZGF0ZSBUaXRhbiAoQ29uc29sZSAyKVxuICAgIGNvbnN0IHRpID0gcy50aXRhbjtcbiAgICBpZiAoIXRpLmNvbXBsZXRlKSB7XG4gICAgICB0aS53aW5kQW5nbGUgPSAodGkud2luZEFuZ2xlICsgMC4xOCAqIGNsYW1wZWREdCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgdGkud2luZFN0cmVuZ3RoID0gdGkuc3F1YWxsQWN0aXZlXG4gICAgICAgID8gMC45MlxuICAgICAgICA6IDAuMjUgKyAwLjM1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHMuZWxhcHNlZCAqIDAuNDUpKTtcblxuICAgICAgaWYgKHRpLndpbmRTdHJlbmd0aCA+IDAuNTggJiYgcy5lbGFwc2VkID4gMjAgJiYgIXMuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCd0aXRhbl9zcXVhbGwnKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgndGl0YW5fc3F1YWxsJyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRhcmdldCA9IHRpLnNpdGVzW3RpLnRhcmdldFNpdGVdO1xuICAgICAgaWYgKHRpLmZseWluZykge1xuICAgICAgICBjb25zdCBkeCA9IHRhcmdldC5ueCAtIHRpLng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGFyZ2V0Lm55IC0gdGkueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAwLjI0ICogKDEgLSB0aS53aW5kU3RyZW5ndGggKiAwLjI4KTtcbiAgICAgICAgaWYgKGRpc3QgPCAwLjAyNSkge1xuICAgICAgICAgIHRpLnggPSB0YXJnZXQubng7XG4gICAgICAgICAgdGkueSA9IHRhcmdldC5ueTtcbiAgICAgICAgICB0aS5mbHlpbmcgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnN0YXRlLmxvZ01lc3NhZ2UgPSBgVGl0YW4gUm90b3JjcmFmdCBhcnJpdmVkIGF0ICR7dGFyZ2V0Lm5hbWV9ISBDbGljayBMQU5EIC8gU0FNUExFIHRvIGRyaWxsIWA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGkueCArPSAoZHggLyBkaXN0KSAqIHNwZWVkICogY2xhbXBlZER0O1xuICAgICAgICAgIHRpLnkgKz0gKGR5IC8gZGlzdCkgKiBzcGVlZCAqIGNsYW1wZWREdDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBkcmFpbiA9IDcuNSArIHRpLndpbmRTdHJlbmd0aCAqIDcuNTtcbiAgICAgICAgdGkucnRnID0gY2xhbXAodGkucnRnIC0gZHJhaW4gKiBjbGFtcGVkRHQsIDAsIDEwMCk7XG4gICAgICAgIGlmICh0aS53aW5kU3RyZW5ndGggPiAwLjcyKSB7XG4gICAgICAgICAgdGkuaGVhbHRoID0gY2xhbXAodGkuaGVhbHRoIC0gMy42ICogY2xhbXBlZER0LCAwLCAxMDApO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aS5ydGcgPD0gMikge1xuICAgICAgICAgIHRpLmZseWluZyA9IGZhbHNlO1xuICAgICAgICAgIHRpLmhlYWx0aCA9IGNsYW1wKHRpLmhlYWx0aCAtIDUsIDAsIDEwMCk7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5sb2dNZXNzYWdlID0gJ1RpdGFuIFJvdG9yY3JhZnQgYXV0by1sYW5kZWQgb24gbG93IFJURyBiYXR0ZXJ5IHRvIHJlY2hhcmdlISc7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIExhbmRlZDogc3RlYWR5IG51Y2xlYXIgUlRHIHJlY2hhcmdlICYgcGFzc2l2ZSBzYW1wbGluZyBpZiBhdCBhIHNpdGVcbiAgICAgICAgdGkucnRnID0gY2xhbXAodGkucnRnICsgMTIuNSAqIGNsYW1wZWREdCwgMCwgMTAwKTtcbiAgICAgICAgdGkuaGVhbHRoID0gY2xhbXAodGkuaGVhbHRoICsgMS44ICogY2xhbXBlZER0LCAwLCAxMDApO1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh0aS54IC0gdGFyZ2V0Lm54LCB0aS55IC0gdGFyZ2V0Lm55KTtcbiAgICAgICAgaWYgKGRpc3QgPCAwLjEyICYmIHRhcmdldC5zYW1wbGVkIDwgMTAwKSB7XG4gICAgICAgICAgY29uc3QgZHNuTXVsdCA9IDEgKyBzLmRzbkFzc2lnbmVkLnRpdGFuICogMC44O1xuICAgICAgICAgIGNvbnN0IHBhc3NpdmUgPSAyLjAgKiBkc25NdWx0ICogY2xhbXBlZER0O1xuICAgICAgICAgIHRhcmdldC5zYW1wbGVkID0gY2xhbXAodGFyZ2V0LnNhbXBsZWQgKyBwYXNzaXZlICogMS40LCAwLCAxMDApO1xuICAgICAgICAgIHRpLnNjaWVuY2UgPSBjbGFtcCh0aS5zY2llbmNlICsgcGFzc2l2ZSwgMCwgMTAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFVwZGF0ZSBVcmFudXMgKENvbnNvbGUgMylcbiAgICBjb25zdCB1ciA9IHMudXJhbnVzO1xuICAgIGlmICghdXIuY29tcGxldGUpIHtcbiAgICAgIHVyLmNodXRlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB1ci5jaHV0ZUNvb2xkb3duIC0gY2xhbXBlZER0KTtcbiAgICAgIHVyLnBhY2tldFB1bHNlVGltZXIgPSBNYXRoLm1heCgwLCB1ci5wYWNrZXRQdWxzZVRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgIHVyLnJ0ZyA9IGNsYW1wKHVyLnJ0ZyArIDcuNSAqIGNsYW1wZWREdCwgMCwgMTAwKTtcblxuICAgICAgLy8gR2VudGxlIGF0bW9zcGhlcmljIHR1cmJ1bGVuY2UgZHJpZnRzIGVudHJ5IGFuZ2xlIHNsb3dseVxuICAgICAgdXIudGFyZ2V0Q29ycmlkb3JDZW50ZXIgPSAwLjI1ICogTWF0aC5zaW4ocy5lbGFwc2VkICogMC4zMik7XG4gICAgICBjb25zdCB3aW5kUHVzaCA9IDAuMTYgKiBNYXRoLnNpbihzLmVsYXBzZWQgKiAwLjc1ICsgMS4yKTtcbiAgICAgIHVyLmVudHJ5QW5nbGUgPSBjbGFtcCh1ci5lbnRyeUFuZ2xlICsgd2luZFB1c2ggKiBjbGFtcGVkRHQsIC0xLCAxKTtcblxuICAgICAgY29uc3QgZXJyID0gTWF0aC5hYnModXIuZW50cnlBbmdsZSAtIHVyLnRhcmdldENvcnJpZG9yQ2VudGVyKTtcbiAgICAgIGNvbnN0IGluQ29ycmlkb3IgPSBlcnIgPCAwLjM0O1xuXG4gICAgICBpZiAoaW5Db3JyaWRvcikge1xuICAgICAgICB1ci5oZWF0TGV2ZWwgPSBjbGFtcCh1ci5oZWF0TGV2ZWwgLSAwLjM1ICogY2xhbXBlZER0LCAwLjEyLCAxKTtcbiAgICAgICAgdXIuaGVhbHRoID0gY2xhbXAodXIuaGVhbHRoICsgMS4wICogY2xhbXBlZER0LCAwLCAxMDApO1xuICAgICAgICBjb25zdCBkc25NdWx0ID0gMSArIHMuZHNuQXNzaWduZWQudXJhbnVzICogMC44NTtcbiAgICAgICAgdXIuc2NpZW5jZSA9IGNsYW1wKHVyLnNjaWVuY2UgKyAxLjggKiBkc25NdWx0ICogY2xhbXBlZER0LCAwLCAxMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdXIuaGVhdExldmVsID0gY2xhbXAodXIuaGVhdExldmVsICsgMC40NSAqIGNsYW1wZWREdCwgMC4xMiwgMSk7XG4gICAgICAgIHVyLmhlYWx0aCA9IGNsYW1wKHVyLmhlYWx0aCAtICgzLjAgKyBlcnIgKiAzLjgpICogY2xhbXBlZER0LCAwLCAxMDApO1xuICAgICAgfVxuXG4gICAgICAvLyBBbHRpdHVkZSBkZXNjZW5kcyBzbW9vdGhseSBhbmQgbG9vcHMgdGhyb3VnaCBjbG91ZCBsYXllcnNcbiAgICAgIGNvbnN0IGZhbGxSYXRlID0gdXIuY2h1dGVEZXBsb3llZCA/IDIuOCA6IDUuMjtcbiAgICAgIHVyLmFsdGl0dWRlIC09IGZhbGxSYXRlICogY2xhbXBlZER0O1xuICAgICAgaWYgKHVyLmFsdGl0dWRlIDwgNjggJiYgIXMuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCd1cmFudXNfY2h1dGUnKSAmJiBzLmVsYXBzZWQgPiA4KSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCd1cmFudXNfY2h1dGUnKTtcbiAgICAgIH1cbiAgICAgIGlmICh1ci5hbHRpdHVkZSA8IDEyKSB7XG4gICAgICAgIHVyLmFsdGl0dWRlID0gOTI7XG4gICAgICAgIHVyLmNodXRlRGVwbG95ZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBVcGRhdGUgVm95YWdlciAoQ29uc29sZSA0KVxuICAgIGNvbnN0IHZvID0gcy52b3lhZ2VyO1xuICAgIGlmICghdm8uY29tcGxldGUpIHtcbiAgICAgIHZvLmxvY2tQdWxzZVRpbWVyID0gTWF0aC5tYXgoMCwgdm8ubG9ja1B1bHNlVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgdm8ucnRnID0gY2xhbXAodm8ucnRnICsgNS41ICogY2xhbXBlZER0LCAwLCAxMDApO1xuXG4gICAgICAvLyBTbG93bHkgZHJpZnQgaW50ZXJzdGVsbGFyIHRhcmdldCBmcmVxdWVuY3lcbiAgICAgIHZvLnRhcmdldEZyZXEgKz0gdm8uZHJpZnRWZWwgKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAodm8udGFyZ2V0RnJlcSA+IDAuODYgfHwgdm8udGFyZ2V0RnJlcSA8IDAuMTQpIHtcbiAgICAgICAgdm8uZHJpZnRWZWwgPSAtdm8uZHJpZnRWZWw7XG4gICAgICAgIHZvLnRhcmdldEZyZXEgPSBjbGFtcCh2by50YXJnZXRGcmVxLCAwLjE0LCAwLjg2KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHZvLmRpc2hGcmVxIC0gdm8udGFyZ2V0RnJlcSk7XG4gICAgICB2by5hbGlnbmVkID0gZGlmZiA8IDAuMTI7XG4gICAgICBjb25zdCBkaXNoZXMgPSBzLmRzbkFzc2lnbmVkLnZveWFnZXI7XG5cbiAgICAgIGlmICh2by5hbGlnbmVkICYmIGRpc2hlcyA+IDApIHtcbiAgICAgICAgY29uc3QgZ2FpbiA9ICgyLjEgKyBkaXNoZXMgKiAxLjQpICogY2xhbXBlZER0O1xuICAgICAgICB2by5zY2llbmNlID0gY2xhbXAodm8uc2NpZW5jZSArIGdhaW4sIDAsIDEwMCk7XG4gICAgICAgIHZvLmhlYWx0aCA9IGNsYW1wKHZvLmhlYWx0aCArIDIuOCAqIGNsYW1wZWREdCwgMCwgMTAwKTtcbiAgICAgIH0gZWxzZSBpZiAodm8uYWxpZ25lZCAmJiBkaXNoZXMgPT09IDApIHtcbiAgICAgICAgdm8uc2NpZW5jZSA9IGNsYW1wKHZvLnNjaWVuY2UgKyAwLjY1ICogY2xhbXBlZER0LCAwLCAxMDApO1xuICAgICAgICB2by5oZWFsdGggPSBjbGFtcCh2by5oZWFsdGggLSAxLjIgKiBjbGFtcGVkRHQsIDAsIDEwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBkZWNheSA9IGRpc2hlcyA+IDAgPyAxLjUgOiAzLjE7XG4gICAgICAgIHZvLmhlYWx0aCA9IGNsYW1wKHZvLmhlYWx0aCAtIGRlY2F5ICogY2xhbXBlZER0LCAwLCAxMDApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFVwZGF0ZSBBY3RpdmUgQ3Jpc2lzIG9yIENvb2xkb3duXG4gICAgaWYgKHMuYWN0aXZlQ3Jpc2lzICYmICFzLmFjdGl2ZUNyaXNpcy5yZXNvbHZlZCkge1xuICAgICAgcy5hY3RpdmVDcmlzaXMudGltZUxlZnQgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHMuYWN0aXZlQ3Jpc2lzLnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgY29uc3QgZmFpbGVkID0gcy5hY3RpdmVDcmlzaXM7XG4gICAgICAgIHMuYWN0aXZlQ3Jpc2lzID0gbnVsbDtcbiAgICAgICAgcy5jcmlzaXNDb29sZG93biA9IDI4O1xuICAgICAgICBzLmV1cm9wYS5yYWRTcGlrZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICBzLnRpdGFuLnNxdWFsbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAvLyBBcHBseSBjcmlzaXMgcGVuYWx0eVxuICAgICAgICBpZiAoZmFpbGVkLm1pc3Npb24gPT09ICdhbGwnKSB7XG4gICAgICAgICAgKFsnZXVyb3BhJywgJ3RpdGFuJywgJ3VyYW51cycsICd2b3lhZ2VyJ10gYXMgTWlzc2lvbklkW10pLmZvckVhY2goKG0pID0+IHtcbiAgICAgICAgICAgIGlmICghc1ttXS5jb21wbGV0ZSkgc1ttXS5oZWFsdGggPSBjbGFtcChzW21dLmhlYWx0aCAtIDE0LCAwLCAxMDApO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2UgaWYgKCFzW2ZhaWxlZC5taXNzaW9uXS5jb21wbGV0ZSkge1xuICAgICAgICAgIHNbZmFpbGVkLm1pc3Npb25dLmhlYWx0aCA9IGNsYW1wKHNbZmFpbGVkLm1pc3Npb25dLmhlYWx0aCAtIDIwLCAwLCAxMDApO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Vycm9yJyk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtmYWlsZWQudGl0bGV9IGhpdCB0aGUgZmxlZXQhIENoZWNrIHByb2JlIGhlYWx0aCFgKTtcbiAgICAgICAgdGhpcy5lbWl0KCdjcmlzaXNFbmRlZCcsIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcy5jcmlzaXNDb29sZG93biAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocy5jcmlzaXNDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DcmlzaXMoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBDaGVjayBNaWxlc3RvbmVzICYgRmFpbHVyZVxuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVzKCk7XG4gICAgaWYgKHMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IHByb2JlczogW01pc3Npb25JZCwgc3RyaW5nXVtdID0gW1xuICAgICAgWydldXJvcGEnLCAnRXVyb3BhIENsaXBwZXIgZWxlY3Ryb25pY3Mgd2VyZSBvdmVyd2hlbG1lZCBieSBKdXBpdGVyXHUyMDE5cyByYWRpYXRpb24gYmVsdHMuJ10sXG4gICAgICBbJ3RpdGFuJywgJ1RpdGFuIFJvdG9yY3JhZnQgbG9zdCBzdHJ1Y3R1cmFsIGludGVncml0eSBpbiBhIG1ldGhhbmUgc3F1YWxsLiddLFxuICAgICAgWyd1cmFudXMnLCAnVXJhbnVzIEVudHJ5IFByb2JlIGhlYXQgc2hpZWxkIGJ1cm5lZCB0aHJvdWdoIG91dHNpZGUgdGhlIGdyZWVuIGVudHJ5IGNvcnJpZG9yLiddLFxuICAgICAgWyd2b3lhZ2VyJywgJ1ZveWFnZXJcdTIwMTlzIGZhaW50IGludGVyc3RlbGxhciBzaWduYWwgd2FzIGxvc3QgYmV5b25kIHRoZSBIZWxpb3BhdXNlLiddXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgW20sIHJlYXNvbl0gb2YgcHJvYmVzKSB7XG4gICAgICBpZiAoIXNbbV0uY29tcGxldGUgJiYgc1ttXS5oZWFsdGggPD0gMCkge1xuICAgICAgICBzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHMuZmFpbFJlYXNvbiA9IHJlYXNvbjtcbiAgICAgICAgcy5oaWdoU2NvcmUgPSBNYXRoLm1heChzLmhpZ2hTY29yZSwgcy5zY29yZSk7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Vycm9yJyk7XG4gICAgICAgIHRoaXMuZW1pdCgnZW5kZWQnLCBmYWxzZSwgcmVhc29uKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQkFER0VfREVGUywgQ09OQ0VQVF9QT1BVUFMsIEdMT1NTQVJZX1RFUk1TLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IENvbW1hbmRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBHcmFuZFRvdXJTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgQ3Jpc2lzRXZlbnQsIE1pc3Npb25JZCwgVmlld3BvcnRSZWN0IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBDb21tYW5kRGVja1VJIHtcbiAgcHJpdmF0ZSBzaW06IEdyYW5kVG91clNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IENvbW1hbmRBdWRpbztcbiAgcHJpdmF0ZSBvblNhdmVSZXF1ZXN0OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYWN0aXZlTW9iaWxlTWlzc2lvbjogTWlzc2lvbklkID0gJ2V1cm9wYSc7XG4gIHByaXZhdGUgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbW9kYWxNb2RlOiAnbm9uZScgfCAndHV0b3JpYWwnIHwgJ2NvbmNlcHQnIHwgJ2dsb3NzYXJ5JyB8ICdjcmlzaXMnIHwgJ2VuZCcgPSAnbm9uZSc7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdnBFbGVtZW50czogUmVjb3JkPE1pc3Npb25JZCwgSFRNTEVsZW1lbnQ+O1xuICBwcml2YXRlIGNhcmRFbGVtZW50czogUmVjb3JkPE1pc3Npb25JZCwgSFRNTEVsZW1lbnQ+O1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogR3JhbmRUb3VyU2ltdWxhdGlvbiwgYXVkaW86IENvbW1hbmRBdWRpbywgb25TYXZlUmVxdWVzdDogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLm9uU2F2ZVJlcXVlc3QgPSBvblNhdmVSZXF1ZXN0O1xuXG4gICAgdGhpcy52cEVsZW1lbnRzID0ge1xuICAgICAgZXVyb3BhOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndnAtZXVyb3BhJykhLFxuICAgICAgdGl0YW46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2cC10aXRhbicpISxcbiAgICAgIHVyYW51czogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZwLXVyYW51cycpISxcbiAgICAgIHZveWFnZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2cC12b3lhZ2VyJykhXG4gICAgfTtcblxuICAgIHRoaXMuY2FyZEVsZW1lbnRzID0ge1xuICAgICAgZXVyb3BhOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1ldXJvcGEnKSEsXG4gICAgICB0aXRhbjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtdGl0YW4nKSEsXG4gICAgICB1cmFudXM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXVyYW51cycpISxcbiAgICAgIHZveWFnZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXZveWFnZXInKSFcbiAgICB9O1xuXG4gICAgdGhpcy5idWlsZFN0YXRpY1N0cmlwcygpO1xuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kU2ltRXZlbnRzKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Vmlld3BvcnRSZWN0cygpOiBSZWNvcmQ8TWlzc2lvbklkLCBWaWV3cG9ydFJlY3Q+IHtcbiAgICBjb25zdCBvdXQgPSB7fSBhcyBSZWNvcmQ8TWlzc2lvbklkLCBWaWV3cG9ydFJlY3Q+O1xuICAgIChbJ2V1cm9wYScsICd0aXRhbicsICd1cmFudXMnLCAndm95YWdlciddIGFzIE1pc3Npb25JZFtdKS5mb3JFYWNoKChtKSA9PiB7XG4gICAgICBjb25zdCBlbCA9IHRoaXMudnBFbGVtZW50c1ttXTtcbiAgICAgIGNvbnN0IHIgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIG91dFttXSA9IHtcbiAgICAgICAgeDogci5sZWZ0LFxuICAgICAgICB5OiByLnRvcCxcbiAgICAgICAgdzogci53aWR0aCxcbiAgICAgICAgaDogci5oZWlnaHQsXG4gICAgICAgIHZpc2libGU6IHIud2lkdGggPiAxMCAmJiByLmhlaWdodCA+IDEwXG4gICAgICB9O1xuICAgIH0pO1xuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGljU3RyaXBzKCk6IHZvaWQge1xuICAgIGNvbnN0IGdsb3NzU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3Nhcnktc3RyaXAnKSE7XG4gICAgZ2xvc3NTdHJpcC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHRlcm0gb2YgR0xPU1NBUllfVEVSTVMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZ2xvc3NhcnktY2hpcCc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSB0ZXJtLnNob3J0TGFiZWw7XG4gICAgICBidG4udGl0bGUgPSB0ZXJtLmRlZmluaXRpb247XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLm9wZW5HbG9zc2FyeSh0ZXJtLmlkKTtcbiAgICAgIH0pO1xuICAgICAgZ2xvc3NTdHJpcC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIGNvbnN0IGJhZGdlU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFkZ2VzLXN0cmlwJykhO1xuICAgIGJhZGdlU3RyaXAuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBiIG9mIEJBREdFX0RFRlMpIHtcbiAgICAgIGNvbnN0IHBpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcGlwLmNsYXNzTmFtZSA9ICdiYWRnZS1waXAnO1xuICAgICAgcGlwLmlkID0gYGJhZGdlLXBpcC0ke2IuaWR9YDtcbiAgICAgIHBpcC50ZXh0Q29udGVudCA9IGIuaWNvbjtcbiAgICAgIHBpcC50aXRsZSA9IGAke2IubmFtZX06ICR7Yi5kZXNjcmlwdGlvbn1gO1xuICAgICAgcGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgJHtiLmljb259ICR7Yi5uYW1lfSBcdTIwMTQgJHtiLmRlc2NyaXB0aW9ufWApO1xuICAgICAgfSk7XG4gICAgICBiYWRnZVN0cmlwLmFwcGVuZENoaWxkKHBpcCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgQ1RBIChidXR0b24gYW5kIHRhcC1hbnl3aGVyZSBvbiB0aXRsZSBvdmVybGF5KVxuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1taXNzaW9uJykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLnN0YXJ0TWlzc2lvbkZsb3coZmFsc2UpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0TWlzc2lvbkZsb3coZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVG9wIGJhciBhY3Rpb25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dG9yaWFsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc3RhdGUudHV0b3JpYWxBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5zaW0uc3RhdGUudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMuc2ltLnN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgICB0aGlzLnJlbmRlclR1dG9yaWFsTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbE1vZGUgIT09ICdub25lJykgcmV0dXJuO1xuICAgICAgdGhpcy5zaW0uc3RhdGUucGF1c2VkID0gIXRoaXMuc2ltLnN0YXRlLnBhdXNlZDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPIE9GRicgOiAnQVVESU8gT04nO1xuICAgIH0pO1xuXG4gICAgLy8gTW9iaWxlIHBvcnRyYWl0IHN3aXRjaGVyIHRhYnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignI21vYmlsZS10YWJzIC5tb2JpbGUtdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgbWlzc2lvbiA9IGJ0bi5kYXRhc2V0Lm1pc3Npb24gYXMgTWlzc2lvbklkO1xuICAgICAgICB0aGlzLnNldE1vYmlsZU1pc3Npb24obWlzc2lvbik7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gRFNOIERpc2ggYnV0dG9uc1xuICAgIChbJ2V1cm9wYScsICd0aXRhbicsICd1cmFudXMnLCAndm95YWdlciddIGFzIE1pc3Npb25JZFtdKS5mb3JFYWNoKChtKSA9PiB7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgZHNuLWJ0bi0ke219YCkhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2ltLmN5Y2xlRGlzaChtKTtcbiAgICAgICAgdGhpcy5zeW5jKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIENvbnNvbGUgMTogRXVyb3BhXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdC1ldXJvcGEtb3JiaXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5ldXJvcGFUb2dnbGVPcmJpdCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3QtZXVyb3BhLXJhZGFyJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uZXVyb3BhUHVsc2VSYWRhcigpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3QtZXVyb3BhLWdyYXYnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5ldXJvcGFHcmF2QXNzaXN0KCk7XG4gICAgfSk7XG4gICAgdGhpcy52cEVsZW1lbnRzLmV1cm9wYS5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5ldXJvcGEuZ3JhdldpbmRvd0FjdGl2ZSkge1xuICAgICAgICB0aGlzLnNpbS5ldXJvcGFHcmF2QXNzaXN0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNpbS5ldXJvcGFQdWxzZVJhZGFyKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBDb25zb2xlIDI6IFRpdGFuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdC10aXRhbi1uZXh0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0udGl0YW5TZWxlY3RTaXRlKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdC10aXRhbi1sYW5kJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0udGl0YW5MYW5kT3JTYW1wbGUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnZwRWxlbWVudHMudGl0YW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMudnBFbGVtZW50cy50aXRhbi5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IG54ID0gKGUuY2xpZW50WCAtIHJlY3QubGVmdCkgLyBNYXRoLm1heCgxLCByZWN0LndpZHRoKTtcbiAgICAgIGNvbnN0IG55ID0gKGUuY2xpZW50WSAtIHJlY3QudG9wKSAvIE1hdGgubWF4KDEsIHJlY3QuaGVpZ2h0KTtcbiAgICAgIC8vIEZpbmQgY2xvc2VzdCBzaXRlXG4gICAgICBsZXQgYmVzdElkeCA9IDA7XG4gICAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICAgIHRoaXMuc2ltLnN0YXRlLnRpdGFuLnNpdGVzLmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChzLm54IC0gbngsIHMubnkgLSBueSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdElkeCA9IGlkeDtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLnNpbS50aXRhblNlbGVjdFNpdGUoYmVzdElkeCk7XG4gICAgfSk7XG5cbiAgICAvLyBDb25zb2xlIDM6IFVyYW51c1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3QtdXJhbnVzLXVwJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0udXJhbnVzUGl0Y2goLTAuMTgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3QtdXJhbnVzLWRuJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0udXJhbnVzUGl0Y2goMC4xOCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdC11cmFudXMtY2h1dGUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS51cmFudXNEZXBsb3lDaHV0ZU9yQmVhbSgpO1xuICAgIH0pO1xuICAgIHRoaXMudnBFbGVtZW50cy51cmFudXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMudnBFbGVtZW50cy51cmFudXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBueSA9IChlLmNsaWVudFkgLSByZWN0LnRvcCkgLyBNYXRoLm1heCgxLCByZWN0LmhlaWdodCk7XG4gICAgICBpZiAobnkgPCAwLjQ1KSB0aGlzLnNpbS51cmFudXNQaXRjaCgtMC4xOCk7XG4gICAgICBlbHNlIGlmIChueSA+IDAuNTUpIHRoaXMuc2ltLnVyYW51c1BpdGNoKDAuMTgpO1xuICAgICAgZWxzZSB0aGlzLnNpbS51cmFudXNEZXBsb3lDaHV0ZU9yQmVhbSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29uc29sZSA0OiBWb3lhZ2VyXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdC12b3lhZ2VyLWxlZnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS52b3lhZ2VyVHVuZSgtMC4wNyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdC12b3lhZ2VyLXJpZ2h0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0udm95YWdlclR1bmUoMC4wNyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdC12b3lhZ2VyLWxvY2snKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS52b3lhZ2VyTG9ja1BpbmcoKTtcbiAgICB9KTtcbiAgICB0aGlzLnZwRWxlbWVudHMudm95YWdlci5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy52cEVsZW1lbnRzLnZveWFnZXIuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBueCA9IChlLmNsaWVudFggLSByZWN0LmxlZnQpIC8gTWF0aC5tYXgoMSwgcmVjdC53aWR0aCk7XG4gICAgICB0aGlzLnNpbS52b3lhZ2VyU2V0RnJlcShueCk7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUudm95YWdlci5hbGlnbmVkKSB7XG4gICAgICAgIHRoaXMuc2ltLnZveWFnZXJMb2NrUGluZygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ3Jpc2lzIEJhbm5lciBDbGlja1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtYmFubmVyJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLmFjdGl2ZUNyaXNpcykge1xuICAgICAgICB0aGlzLm9wZW5DcmlzaXNNb2RhbCh0aGlzLnNpbS5zdGF0ZS5hY3RpdmVDcmlzaXMpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGNvbW1hbmRlcnNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbE1vZGUgIT09ICdub25lJykgcmV0dXJuO1xuICAgICAgY29uc3QgayA9IGUua2V5LnRvTG93ZXJDYXNlKCk7XG4gICAgICBpZiAoayA9PT0gJzEnKSB0aGlzLnNpbS5jeWNsZURpc2goJ2V1cm9wYScpO1xuICAgICAgZWxzZSBpZiAoayA9PT0gJzInKSB0aGlzLnNpbS5jeWNsZURpc2goJ3RpdGFuJyk7XG4gICAgICBlbHNlIGlmIChrID09PSAnMycpIHRoaXMuc2ltLmN5Y2xlRGlzaCgndXJhbnVzJyk7XG4gICAgICBlbHNlIGlmIChrID09PSAnNCcpIHRoaXMuc2ltLmN5Y2xlRGlzaCgndm95YWdlcicpO1xuICAgICAgZWxzZSBpZiAoayA9PT0gJ3EnKSB0aGlzLnNpbS5ldXJvcGFQdWxzZVJhZGFyKCk7XG4gICAgICBlbHNlIGlmIChrID09PSAnYScpIHRoaXMuc2ltLmV1cm9wYVRvZ2dsZU9yYml0KCk7XG4gICAgICBlbHNlIGlmIChrID09PSAnZycpIHRoaXMuc2ltLmV1cm9wYUdyYXZBc3Npc3QoKTtcbiAgICAgIGVsc2UgaWYgKGsgPT09ICd3JykgdGhpcy5zaW0udGl0YW5TZWxlY3RTaXRlKCk7XG4gICAgICBlbHNlIGlmIChrID09PSAncycpIHRoaXMuc2ltLnRpdGFuTGFuZE9yU2FtcGxlKCk7XG4gICAgICBlbHNlIGlmIChrID09PSAnZScgfHwgayA9PT0gJ2Fycm93dXAnKSB0aGlzLnNpbS51cmFudXNQaXRjaCgtMC4xNik7XG4gICAgICBlbHNlIGlmIChrID09PSAncicgfHwgayA9PT0gJ2Fycm93ZG93bicpIHRoaXMuc2ltLnVyYW51c1BpdGNoKDAuMTYpO1xuICAgICAgZWxzZSBpZiAoayA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zaW0udXJhbnVzRGVwbG95Q2h1dGVPckJlYW0oKTtcbiAgICAgIH0gZWxzZSBpZiAoayA9PT0gJ2Fycm93bGVmdCcpIHRoaXMuc2ltLnZveWFnZXJUdW5lKC0wLjA2KTtcbiAgICAgIGVsc2UgaWYgKGsgPT09ICdhcnJvd3JpZ2h0JykgdGhpcy5zaW0udm95YWdlclR1bmUoMC4wNik7XG4gICAgICBlbHNlIGlmIChrID09PSAnZW50ZXInKSB0aGlzLnNpbS52b3lhZ2VyTG9ja1BpbmcoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbignc2Z4JywgKG5hbWUpID0+IHRoaXMuYXVkaW8ucGxheVNmeChuYW1lKSk7XG4gICAgdGhpcy5zaW0ub24oJ3RvYXN0JywgKG1zZykgPT4gdGhpcy5zaG93VG9hc3QobXNnKSk7XG4gICAgdGhpcy5zaW0ub24oJ2NvbmNlcHQnLCAoaWQpID0+IHRoaXMub3BlbkNvbmNlcHRNb2RhbChpZCkpO1xuICAgIHRoaXMuc2ltLm9uKCdjcmlzaXNTdGFydGVkJywgKGNyaXNpcykgPT4ge1xuICAgICAgY29uc3QgYmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyaXNpcy1iYW5uZXInKSE7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLWJhbm5lci10aXRsZScpIS50ZXh0Q29udGVudCA9IGNyaXNpcy50aXRsZTtcbiAgICAgIGJhbm5lci5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ2NyaXNpc0VuZGVkJywgKCkgPT4ge1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyaXNpcy1iYW5uZXInKSEuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgICAgaWYgKHRoaXMubW9kYWxNb2RlID09PSAnY3Jpc2lzJykge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignYmFkZ2VVbmxvY2tlZCcsICgpID0+IHtcbiAgICAgIHRoaXMub25TYXZlUmVxdWVzdCgpO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ2VuZGVkJywgKHZpY3RvcnksIHJlYXNvbikgPT4ge1xuICAgICAgdGhpcy5vblNhdmVSZXF1ZXN0KCk7XG4gICAgICB0aGlzLm9wZW5FbmRNb2RhbCh2aWN0b3J5LCByZWFzb24pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TWlzc2lvbkZsb3coc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkaXNoJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSEuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpIS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tb24tdGl0bGUnKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLWJhbm5lcicpIS5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgdGhpcy5zaW0uc3RhcnROZXdSdW4oIXNraXBUdXRvcmlhbCk7XG4gICAgaWYgKCFza2lwVHV0b3JpYWwpIHtcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxNb2RhbCgpO1xuICAgIH1cbiAgICB0aGlzLnN5bmMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0TW9iaWxlTWlzc2lvbihtaXNzaW9uOiBNaXNzaW9uSWQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vYmlsZU1pc3Npb24gPSBtaXNzaW9uO1xuICAgIChbJ2V1cm9wYScsICd0aXRhbicsICd1cmFudXMnLCAndm95YWdlciddIGFzIE1pc3Npb25JZFtdKS5mb3JFYWNoKChtKSA9PiB7XG4gICAgICB0aGlzLmNhcmRFbGVtZW50c1ttXS5jbGFzc0xpc3QudG9nZ2xlKCdtb2JpbGUtYWN0aXZlJywgbSA9PT0gbWlzc2lvbik7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJyNtb2JpbGUtdGFicyAubW9iaWxlLXRhYicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0Lm1pc3Npb24gPT09IG1pc3Npb24pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhcicpITtcbiAgICBlbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICBlbC5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfSwgMzIwMCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFySGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBPYmplY3QudmFsdWVzKHRoaXMuY2FyZEVsZW1lbnRzKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtaGlnaGxpZ2h0JykpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxNb2RlID0gJ25vbmUnO1xuICAgIHRoaXMuY2xlYXJIaWdobGlnaHRzKCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSEuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jYXJkJykhLmNsYXNzTGlzdC5yZW1vdmUoJ2NyaXNpcy1jYXJkJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWRvY2snKSEuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaW0uc3RhdGUudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2ltLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwSWR4ID0gdGhpcy5zaW0uc3RhdGUudHV0b3JpYWxTdGVwO1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGVwSWR4XTtcbiAgICBpZiAoIXN0ZXApIHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLm1vZGFsTW9kZSA9ICdub25lJztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtb3ZlcmxheScpIS5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgdGhpcy5jbGVhckhpZ2hsaWdodHMoKTtcbiAgICBpZiAoc3RlcC5oaWdobGlnaHRNaXNzaW9uICYmIHN0ZXAuaGlnaGxpZ2h0TWlzc2lvbiAhPT0gJ2RzbicpIHtcbiAgICAgIHRoaXMuY2FyZEVsZW1lbnRzW3N0ZXAuaGlnaGxpZ2h0TWlzc2lvbl0uY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgfVxuXG4gICAgY29uc3QgZG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1kb2NrJykhO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtZXllYnJvdycpIS50ZXh0Q29udGVudCA9IGAke3N0ZXAuZXllYnJvd30gXHUyMDE0ICR7c3RlcC50aXRsZX1gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpIS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcblxuICAgIGNvbnN0IHNraXBCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXNraXAnKSE7XG4gICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbmV4dCcpITtcbiAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gc3RlcElkeCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnTkVYVCBcdTIxOTInIDogJ0RPTkUnO1xuXG4gICAgc2tpcEJ0bi5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfTtcbiAgICBuZXh0QnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Rpc2gnKTtcbiAgICAgIGlmIChzdGVwSWR4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnNpbS5zdGF0ZS50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbE1vZGFsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgZG9jay5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db25jZXB0TW9kYWwoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gQ09OQ0VQVF9QT1BVUFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWMpIHJldHVybjtcbiAgICB0aGlzLm1vZGFsTW9kZSA9ICdjb25jZXB0JztcbiAgICBjb25zdCBvdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSE7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSEuY2xhc3NMaXN0LnJlbW92ZSgnY3Jpc2lzLWNhcmQnKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZXllYnJvdycpIS50ZXh0Q29udGVudCA9IGMuZXllYnJvdztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSEudGV4dENvbnRlbnQgPSBjLnRpdGxlO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykhLnRleHRDb250ZW50ID0gYy5ib2R5O1xuXG4gICAgY29uc3QgcncgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmVhbC13b3JsZCcpITtcbiAgICBydy5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICBydy5pbm5lckhUTUwgPSBgPHN0cm9uZz5SZWFsLVdvcmxkIENvbm5lY3Rpb246PC9zdHJvbmc+ICR7Yy5yZWFsV29ybGR9YDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jdXN0b20tYXJlYScpIS5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IGZvb3RlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1mb290ZXInKSE7XG4gICAgZm9vdGVyLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IG9rQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgb2tCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIG9rQnRuLmNsYXNzTmFtZSA9ICdidG4tZGVjayBhY2NlbnQtZW1lcmFsZCc7XG4gICAgb2tCdG4udGV4dENvbnRlbnQgPSAnR09UIElUIFx1MjAxNCBSRVNVTUUnO1xuICAgIG9rQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgZm9vdGVyLmFwcGVuZENoaWxkKG9rQnRuKTtcbiAgICBvdmVybGF5LmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5KGZvY3VzVGVybUlkPzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE1vZGUgPSAnZ2xvc3NhcnknO1xuICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaW0uc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgY29uc3Qgb3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1vdmVybGF5JykhO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jYXJkJykhLmNsYXNzTGlzdC5yZW1vdmUoJ2NyaXNpcy1jYXJkJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWV5ZWJyb3cnKSEudGV4dENvbnRlbnQgPSAnS1x1MjAxMzEyIE1JU1NJT04gR0xPU1NBUlknO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpIS50ZXh0Q29udGVudCA9ICdPdXRlciBTb2xhciBTeXN0ZW0gRmllbGQgR3VpZGUnO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykhLnRleHRDb250ZW50ID1cbiAgICAgICdQbGFpbi1sYW5ndWFnZSBleHBsYW5hdGlvbnMgb2YgdGhlIHNwYWNlY3JhZnQgZW5naW5lZXJpbmcgYW5kIHBsYW5ldGFyeSBzY2llbmNlIHBvd2VyaW5nIHlvdXIgZm91ciB2b3lhZ2VzOic7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXJlYWwtd29ybGQnKSEuc3R5bGUuZGlzcGxheSA9ICdub25lJztcblxuICAgIGNvbnN0IGN1c3RvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jdXN0b20tYXJlYScpITtcbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgbGlzdC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktbGlzdCc7XG5cbiAgICBjb25zdCBvcmRlcmVkID0gZm9jdXNUZXJtSWRcbiAgICAgID8gW1xuICAgICAgICAgIC4uLkdMT1NTQVJZX1RFUk1TLmZpbHRlcigodCkgPT4gdC5pZCA9PT0gZm9jdXNUZXJtSWQpLFxuICAgICAgICAgIC4uLkdMT1NTQVJZX1RFUk1TLmZpbHRlcigodCkgPT4gdC5pZCAhPT0gZm9jdXNUZXJtSWQpXG4gICAgICAgIF1cbiAgICAgIDogR0xPU1NBUllfVEVSTVM7XG5cbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2Ygb3JkZXJlZCkge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8aDQ+JHtpdGVtLnRlcm19PC9oND48cD4ke2l0ZW0uZGVmaW5pdGlvbn08YnIvPjxzdHJvbmcgc3R5bGU9XCJjb2xvcjojN2RkM2ZjXCI+UmVhbCBXb3JsZDo8L3N0cm9uZz4gJHtpdGVtLnJlYWxXb3JsZH08L3A+YDtcbiAgICAgIGxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gICAgY3VzdG9tLmlubmVySFRNTCA9ICcnO1xuICAgIGN1c3RvbS5hcHBlbmRDaGlsZChsaXN0KTtcblxuICAgIGNvbnN0IGZvb3RlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1mb290ZXInKSE7XG4gICAgZm9vdGVyLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGNsb3NlQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgY2xvc2VCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIGNsb3NlQnRuLmNsYXNzTmFtZSA9ICdidG4tZGVjayBhY2NlbnQtZW1lcmFsZCc7XG4gICAgY2xvc2VCdG4udGV4dENvbnRlbnQgPSAnQ0xPU0UgR0xPU1NBUlknO1xuICAgIGNsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgZm9vdGVyLmFwcGVuZENoaWxkKGNsb3NlQnRuKTtcbiAgICBvdmVybGF5LmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNyaXNpc01vZGFsKGNyaXNpczogQ3Jpc2lzRXZlbnQpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsTW9kZSA9ICdjcmlzaXMnO1xuICAgIGNvbnN0IG92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtb3ZlcmxheScpITtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZCcpIS5jbGFzc0xpc3QuYWRkKCdjcmlzaXMtY2FyZCcpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1leWVicm93JykhLnRleHRDb250ZW50ID0gY3Jpc2lzLmV5ZWJyb3c7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhLnRleHRDb250ZW50ID0gY3Jpc2lzLnRpdGxlO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykhLnRleHRDb250ZW50ID0gY3Jpc2lzLmRlc2NyaXB0aW9uO1xuXG4gICAgY29uc3QgcncgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmVhbC13b3JsZCcpITtcbiAgICBydy5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICBydy5pbm5lckhUTUwgPSBgPHN0cm9uZz5SZWFsLVdvcmxkIENvbnRleHQ6PC9zdHJvbmc+ICR7Y3Jpc2lzLnJlYWxXb3JsZH1gO1xuXG4gICAgY29uc3QgY3VzdG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWN1c3RvbS1hcmVhJykhO1xuICAgIGN1c3RvbS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiY3Jpc2lzLXRpbWVyLWJhclwiPjxkaXYgY2xhc3M9XCJjcmlzaXMtdGltZXItZmlsbFwiIGlkPVwiY3Jpc2lzLW1vZGFsLXRpbWVyXCIgc3R5bGU9XCJ3aWR0aDoxMDAlXCI+PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic2NyYW1ibGUtZ3JpZFwiIGlkPVwiY3Jpc2lzLXNjcmFtYmxlLWdyaWRcIj48L2Rpdj5cbiAgICBgO1xuICAgIGNvbnN0IGdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLXNjcmFtYmxlLWdyaWQnKSE7XG4gICAgY3Jpc2lzLm5vZGVzLmZvckVhY2goKG5vZGUsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBzY3JhbWJsZS1ub2RlJHtub2RlLmNsZWFyZWQgPyAnIGNsZWFyZWQnIDogJyd9YDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IG5vZGUuY2xlYXJlZCA/IGBcdTI3MTMgJHtub2RlLmxhYmVsfWAgOiBub2RlLmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS5jbGlja0NyaXNpc05vZGUoaWR4KTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLmFjdGl2ZUNyaXNpcykge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdjbGVhcmVkJyk7XG4gICAgICAgICAgYnRuLnRleHRDb250ZW50ID0gYFx1MjcxMyAke25vZGUubGFiZWx9YDtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBncmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG5cbiAgICBjb25zdCBmb290ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZm9vdGVyJykhO1xuICAgIGZvb3Rlci5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBoaWRlQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgaGlkZUJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgaGlkZUJ0bi5jbGFzc05hbWUgPSAnYnRuLWRlY2snO1xuICAgIGhpZGVCdG4udGV4dENvbnRlbnQgPSAnTUlOSU1JWkUnO1xuICAgIGhpZGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsTW9kZSA9ICdub25lJztcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1vdmVybGF5JykhLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICB9KTtcbiAgICBmb290ZXIuYXBwZW5kQ2hpbGQoaGlkZUJ0bik7XG5cbiAgICBvdmVybGF5LmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkVuZE1vZGFsKHZpY3Rvcnk6IGJvb2xlYW4sIHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE1vZGUgPSAnZW5kJztcbiAgICBjb25zdCBvdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSE7XG4gICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jYXJkJykhO1xuICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnY3Jpc2lzLWNhcmQnLCAhdmljdG9yeSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZXllYnJvdycpIS50ZXh0Q29udGVudCA9IHZpY3RvcnlcbiAgICAgID8gJ0dSQU5EIFRPVVIgQUNISUVWRUQnXG4gICAgICA6ICdNSVNTSU9OIEFOT01BTFkgREVCUklFRic7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhLnRleHRDb250ZW50ID0gdmljdG9yeVxuICAgICAgPyAnT3V0ZXIgU29sYXIgU3lzdGVtIENvbnF1ZXJlZCEnXG4gICAgICA6ICdWb3lhZ2UgSW50ZXJydXB0ZWQnO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykhLnRleHRDb250ZW50ID0gYCR7cmVhc29ufSBGaW5hbCBTY29yZTogJHt0aGlzLnNpbS5zdGF0ZS5zY29yZX0gKEJlc3Q6ICR7dGhpcy5zaW0uc3RhdGUuaGlnaFNjb3JlfSkuIEJhZGdlcyBFYXJuZWQ6ICR7dGhpcy5zaW0uc3RhdGUudW5sb2NrZWRCYWRnZXMubGVuZ3RofS8ke0JBREdFX0RFRlMubGVuZ3RofS5gO1xuXG4gICAgY29uc3QgcncgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmVhbC13b3JsZCcpITtcbiAgICBydy5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICBydy5pbm5lckhUTUwgPSB2aWN0b3J5XG4gICAgICA/ICc8c3Ryb25nPkNvbW1hbmRlciBDb21tZW5kYXRpb246PC9zdHJvbmc+IEp1c3QgbGlrZSBOQVNBXHUyMDE5cyByZWFsIG91dGVyLXBsYW5ldCB0ZWFtcywgeW91IGJhbGFuY2VkIERlZXAgU3BhY2UgTmV0d29yayBhbnRlbm5hcywgUlRHIG51Y2xlYXIgcG93ZXIsIGFuZCBncmF2aXR5IGFzc2lzdHMgYWNyb3NzIGJpbGxpb25zIG9mIGtpbG9tZXRlcnMhJ1xuICAgICAgOiAnPHN0cm9uZz5GbGlnaHQgRGlyZWN0b3IgVGlwOjwvc3Ryb25nPiBLZWVwIGF0IGxlYXN0IDEgRFNOIGRpc2ggb24gVm95YWdlciwgcHVsbCBFdXJvcGEgQ2xpcHBlciB0byBPdXRlciBPcmJpdCBkdXJpbmcgcmVkIHJhZGlhdGlvbiBzcGlrZXMsIGFuZCBwaXRjaCBVcmFudXMgaW50byB0aGUgZ3JlZW4gY29ycmlkb3IhJztcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jdXN0b20tYXJlYScpIS5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IGZvb3RlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1mb290ZXInKSE7XG4gICAgZm9vdGVyLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IHJldHJ5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgcmV0cnlCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIHJldHJ5QnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeS1jdGEnO1xuICAgIHJldHJ5QnRuLnRleHRDb250ZW50ID0gdmljdG9yeSA/ICdGTFkgTkVXIEdSQU5EIFRPVVInIDogJ1JFVFJZIE1JU1NJT04nO1xuICAgIHJldHJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydE1pc3Npb25GbG93KHRydWUpO1xuICAgIH0pO1xuICAgIGZvb3Rlci5hcHBlbmRDaGlsZChyZXRyeUJ0bik7XG5cbiAgICBvdmVybGF5LmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBjb25zdCBmcmVlID0gdGhpcy5zaW0uZ2V0RHNuRnJlZSgpO1xuICAgIGNvbnN0IHVzZWQgPSB0aGlzLnNpbS5nZXREc25Vc2VkKCk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvdXItcGN0JykhLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uZ2V0VG91clByb2dyZXNzKCl9JWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIS50ZXh0Q29udGVudCA9IGAke3Muc2NvcmV9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1zY29yZScpIS50ZXh0Q29udGVudCA9IGAke01hdGgubWF4KHMuaGlnaFNjb3JlLCBzLnNjb3JlKX1gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkc24tZnJlZS1sYWJlbCcpIS50ZXh0Q29udGVudCA9IGAke2ZyZWV9LyR7cy5kc25Ub3RhbH0gRlJFRWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIS50ZXh0Q29udGVudCA9IHMucGF1c2VkID8gJ1JFU1VNRScgOiAnUEFVU0UnO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2ctdGV4dCcpIS50ZXh0Q29udGVudCA9IHMubG9nTWVzc2FnZTtcblxuICAgIGNvbnN0IGRvdHMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcjZHNuLWRpc2gtZG90cyAuZGlzaC1kb3QnKTtcbiAgICBkb3RzLmZvckVhY2goKGRvdCwgaSkgPT4ge1xuICAgICAgZG90LmNsYXNzTGlzdC50b2dnbGUoJ3VzZWQnLCBpIDwgdXNlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBVcGRhdGUgZWFjaCBjb25zb2xlJ3MgbWV0ZXJzLCBiYWRnZXMsIERTTiBidXR0b25zLCBhbmQgc3RhdHVzIGNoaXBzXG4gICAgKFsnZXVyb3BhJywgJ3RpdGFuJywgJ3VyYW51cycsICd2b3lhZ2VyJ10gYXMgTWlzc2lvbklkW10pLmZvckVhY2goKG0pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBzW21dO1xuICAgICAgY29uc3QgZGlzaGVzID0gcy5kc25Bc3NpZ25lZFttXTtcbiAgICAgIGNvbnN0IHNjaUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGJhci0ke219LXNjaWApITtcbiAgICAgIGNvbnN0IGhwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYmFyLSR7bX0taHBgKSE7XG4gICAgICBjb25zdCBydGdFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBiYXItJHttfS1ydGdgKSE7XG5cbiAgICAgIHNjaUVsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChkYXRhLnNjaWVuY2UpfSVgO1xuICAgICAgaHBFbC5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoZGF0YS5oZWFsdGgpfSVgO1xuICAgICAgaHBFbC5jbGFzc0xpc3QudG9nZ2xlKCdsb3cnLCBkYXRhLmhlYWx0aCA8IDM1KTtcbiAgICAgIHJ0Z0VsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChkYXRhLnJ0Zyl9JWA7XG5cbiAgICAgIGNvbnN0IGRzbkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBkc24tYnRuLSR7bX1gKSE7XG4gICAgICBkc25CdG4udGV4dENvbnRlbnQgPSBkaXNoZXMgPiAwID8gYERJU0ggXHUwMEQ3JHtkaXNoZXN9YCA6ICcrRElTSCc7XG4gICAgICBkc25CdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgZGlzaGVzID4gMCk7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNhcmRFbGVtZW50c1ttXTtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnZHNuLWxpbmtlZCcsIGRpc2hlcyA+IDAgJiYgIWRhdGEuY29tcGxldGUpO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdjb21wbGV0ZS1zdGF0ZScsIGRhdGEuY29tcGxldGUpO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdhbGVydC1zdGF0ZScsICFkYXRhLmNvbXBsZXRlICYmIGRhdGEuaGVhbHRoIDwgMzUpO1xuXG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgZG9uZS0ke219YCkhLmNsYXNzTGlzdC50b2dnbGUoJ3Nob3cnLCBkYXRhLmNvbXBsZXRlKTtcblxuICAgICAgLy8gTW9iaWxlIHRhYiBzdW1tYXJ5XG4gICAgICBjb25zdCBtdGFiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYG10YWItJHttfWApO1xuICAgICAgaWYgKG10YWIpIHtcbiAgICAgICAgbXRhYi50ZXh0Q29udGVudCA9IGRhdGEuY29tcGxldGUgPyAnRE9ORScgOiBgJHtNYXRoLnJvdW5kKGRhdGEuc2NpZW5jZSl9JWA7XG4gICAgICAgIGNvbnN0IHRhYkJ0biA9IG10YWIucGFyZW50RWxlbWVudCE7XG4gICAgICAgIHRhYkJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhbGVydCcsICFkYXRhLmNvbXBsZXRlICYmIGRhdGEuaGVhbHRoIDwgMzUpO1xuICAgICAgICB0YWJCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIGRhdGEuY29tcGxldGUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gSW5kaXZpZHVhbCBjb25zb2xlIHN0YXR1cyBjaGlwcyAmIGdsb3dpbmcgYWN0aW9uIGJ1dHRvbnNcbiAgICBjb25zdCBldSA9IHMuZXVyb3BhO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtZXVyb3BhJykhLnRleHRDb250ZW50ID0gZXUuZ3JhdldpbmRvd0FjdGl2ZVxuICAgICAgPyAnXHUyNjA1IEdSQVZJVFktQVNTSVNUIFdJTkRPVyBPUEVOISdcbiAgICAgIDogZXUuaW5SYWRpYXRpb25cbiAgICAgICAgPyAnXHUyNkEwIFJBRElBVElPTiBCRUxUIFx1MjAxNCBQVUxMIE9VVCEnXG4gICAgICAgIDogZXUuaW5QbHVtZVxuICAgICAgICAgID8gJ0lDRSBQTFVNRSBERVRFQ1RFRCBcdTIwMTQgUFVMU0UgUkFEQVIhJ1xuICAgICAgICAgIDogYCR7ZXUuaW5uZXJPcmJpdCA/ICdJTk5FUicgOiAnT1VURVInfSBPUkJJVCBcdTIwMjIgJHtNYXRoLnJvdW5kKGV1LnNjaWVuY2UpfSUgU0NJYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0LWV1cm9wYS1ncmF2JykhLmNsYXNzTGlzdC50b2dnbGUoJ2dsb3ctcHVsc2UnLCBldS5ncmF2V2luZG93QWN0aXZlKTtcblxuICAgIGNvbnN0IHRpID0gcy50aXRhbjtcbiAgICBjb25zdCBzaXRlID0gdGkuc2l0ZXNbdGkudGFyZ2V0U2l0ZV07XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy10aXRhbicpIS50ZXh0Q29udGVudCA9IHRpLnNxdWFsbEFjdGl2ZVxuICAgICAgPyAnXHUyNkEwIE1FVEhBTkUgU1FVQUxMIFx1MjAxNCBMQU5EIE5PVyEnXG4gICAgICA6IHRpLmZseWluZ1xuICAgICAgICA/IGBGTFlJTkcgVE8gJHtzaXRlLm5hbWUudG9VcHBlckNhc2UoKX1gXG4gICAgICAgIDogYEFUICR7c2l0ZS5uYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAyMiAke01hdGgucm91bmQoc2l0ZS5zYW1wbGVkKX0lYDtcblxuICAgIGNvbnN0IHVyID0gcy51cmFudXM7XG4gICAgY29uc3QgaW5Db3JyID0gTWF0aC5hYnModXIuZW50cnlBbmdsZSAtIHVyLnRhcmdldENvcnJpZG9yQ2VudGVyKSA8IDAuMzQ7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy11cmFudXMnKSEudGV4dENvbnRlbnQgPSBpbkNvcnJcbiAgICAgID8gYEdSRUVOIENPUlJJRE9SIFx1MjAyMiBBTFQgJHtNYXRoLnJvdW5kKHVyLmFsdGl0dWRlKX1LTWBcbiAgICAgIDogdXIuZW50cnlBbmdsZSA+IHVyLnRhcmdldENvcnJpZG9yQ2VudGVyXG4gICAgICAgID8gJ1x1MjZBMCBUT08gU1RFRVAgXHUyMDE0IFBJVENIIFVQISdcbiAgICAgICAgOiAnXHUyNkEwIFRPTyBTSEFMTE9XIFx1MjAxNCBQSVRDSCBETiEnO1xuXG4gICAgY29uc3Qgdm8gPSBzLnZveWFnZXI7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy12b3lhZ2VyJykhLnRleHRDb250ZW50ID0gdm8uYWxpZ25lZFxuICAgICAgPyBgV0FWRSBBTElHTkVEISAke3MuZHNuQXNzaWduZWQudm95YWdlciA+IDAgPyAnTE9DS0lORyBTSUdOQUwnIDogJ0FERCBEU04gRElTSCEnfWBcbiAgICAgIDogYFRVTkUgV0FWRSBcdTIwMjIgJHtzLmRzbkFzc2lnbmVkLnZveWFnZXJ9IERJU0ggTElOS0VEYDtcblxuICAgIC8vIEJhZGdlcyBzdHJpcFxuICAgIGZvciAoY29uc3QgYiBvZiBCQURHRV9ERUZTKSB7XG4gICAgICBjb25zdCBwaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgYmFkZ2UtcGlwLSR7Yi5pZH1gKTtcbiAgICAgIGlmIChwaXApIHtcbiAgICAgICAgcGlwLmNsYXNzTGlzdC50b2dnbGUoJ3VubG9ja2VkJywgcy51bmxvY2tlZEJhZGdlcy5pbmNsdWRlcyhiLmlkKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3Jpc2lzIG1vZGFsIHRpbWVyIGJhclxuICAgIGlmICh0aGlzLm1vZGFsTW9kZSA9PT0gJ2NyaXNpcycgJiYgcy5hY3RpdmVDcmlzaXMpIHtcbiAgICAgIGNvbnN0IHRpbWVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLW1vZGFsLXRpbWVyJyk7XG4gICAgICBpZiAodGltZXJFbCkge1xuICAgICAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCAocy5hY3RpdmVDcmlzaXMudGltZUxlZnQgLyBzLmFjdGl2ZUNyaXNpcy5kdXJhdGlvbikgKiAxMDApO1xuICAgICAgICB0aW1lckVsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdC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dkIsRUFBRTtBQUNGLGVBQU87QUFBQSxVQUNMLFFBQVEsRUFBRSxXQUFXLFlBQVksYUFBYSxFQUFFO0FBQUEsVUFDaEQsT0FBTyxFQUFFO0FBQUEsVUFDVCxPQUFPO0FBQUEsVUFDUCxjQUFjLElBQUksZ0JBQWdCO0FBQUEsVUFDbEMsU0FBUyxJQUFJLFdBQVc7QUFBQSxVQUN4QixRQUFRLEVBQUU7QUFBQSxVQUNWLGNBQWMsRUFBRSxlQUFlLEVBQUUsYUFBYSxPQUFPO0FBQUEsVUFDckQsUUFBUSxDQUFDLEdBQUcsRUFBRSxjQUFjO0FBQUEsVUFDNUIsUUFBUTtBQUFBLFlBQ04sZUFBZSxLQUFLLE1BQU0sRUFBRSxPQUFPLE9BQU87QUFBQSxZQUMxQyxjQUFjLEtBQUssTUFBTSxFQUFFLE1BQU0sT0FBTztBQUFBLFlBQ3hDLGVBQWUsS0FBSyxNQUFNLEVBQUUsT0FBTyxPQUFPO0FBQUEsWUFDMUMsZ0JBQWdCLEtBQUssTUFBTSxFQUFFLFFBQVEsT0FBTztBQUFBLFVBQzlDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixjQUFNLFlBQVksSUFBSSxNQUFNO0FBQzVCLFlBQUksTUFBTSxTQUFTO0FBQ25CLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxZQUFJLE1BQU0sU0FBUztBQUNuQixXQUFHLEtBQUs7QUFBQSxNQUNWO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxNQUFNLFNBQVM7QUFDbkIsV0FBRyxLQUFLO0FBQUEsTUFDVjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksTUFBTSxTQUFTO0FBQ25CLFdBQUcsS0FBSztBQUFBLE1BQ1Y7QUFBQSxNQUNBLGFBQWEsZUFBZSxNQUFNO0FBQ2hDLFdBQUcsaUJBQWlCLFlBQVk7QUFBQSxNQUNsQztBQUFBLE1BQ0EsV0FBVyxTQUFvQixPQUFlO0FBQzVDLFlBQUksV0FBVyxTQUFTLEtBQUs7QUFDN0IsV0FBRyxLQUFLO0FBQUEsTUFDVjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
