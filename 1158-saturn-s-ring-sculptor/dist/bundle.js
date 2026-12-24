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
  var SoundEngine = class {
    audio;
    bgmStarted = false;
    loaded = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "saturn_ring_sculptor_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/saturn_ambient.mp3"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playUiClick() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.06);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.08);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    playMoonPlace(pitchFactor = 1) {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq * pitchFactor, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.16 / (idx * 0.35 + 1), t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.42);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }
    playTensionPulse(tension) {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const baseFreq = 260 + tension * 220;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.18);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.07 + tension * 0.06, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.24);
    }
    playResonanceRipple() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const chord = [293.66, 440, 554.37, 659.25, 880, 1174.66];
      chord.forEach((freq, idx) => {
        const t = now + idx * 0.05;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.015, t + 0.85);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 1.05);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 1.1);
      });
    }
    playConceptChime() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      [587.33, 880].forEach((freq, idx) => {
        const t = now + idx * 0.07;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.36);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    playCalibrateSuccess() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
        const t = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.6);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.65);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/types.ts
  var SATURN_RADIUS = 0.23;
  var RING_BANDS = [
    { id: "C", name: "C Ring", innerR: 0.28, outerR: 0.37, baseAlpha: 0.28, ivoryTint: "#cfc7bc", particleDensity: 0.14 },
    { id: "B", name: "B Ring", innerR: 0.37, outerR: 0.56, baseAlpha: 0.82, ivoryTint: "#f7f0dc", particleDensity: 0.4 },
    { id: "A_inner", name: "A Ring (Inner)", innerR: 0.605, outerR: 0.724, baseAlpha: 0.68, ivoryTint: "#efe5cd", particleDensity: 0.22 },
    { id: "A_mid", name: "A Ring (Outer)", innerR: 0.768, outerR: 0.822, baseAlpha: 0.64, ivoryTint: "#ece0c4", particleDensity: 0.12 },
    { id: "A_rim", name: "A Ring Rim", innerR: 0.85, outerR: 0.87, baseAlpha: 0.56, ivoryTint: "#f4ead2", particleDensity: 0.05 },
    { id: "F", name: "F Ring", innerR: 0.902, outerR: 0.922, baseAlpha: 0.52, ivoryTint: "#ffe8ad", particleDensity: 0.07 }
  ];
  var RING_GAPS = [
    {
      id: "encke",
      name: "Encke Gap",
      innerR: 0.724,
      outerR: 0.768,
      centerR: 0.746,
      realWidthKm: 325,
      idealMoon: "pan"
    },
    {
      id: "keeler",
      name: "Keeler Gap",
      innerR: 0.822,
      outerR: 0.85,
      centerR: 0.836,
      realWidthKm: 42,
      idealMoon: "daphnis"
    },
    {
      id: "f_edge",
      name: "F Ring Corridor",
      innerR: 0.872,
      outerR: 0.902,
      centerR: 0.887,
      realWidthKm: 500,
      idealMoon: "prometheus"
    }
  ];
  var MOON_CATALOG = [
    {
      id: "pan",
      name: "Pan",
      diameterKm: 35,
      specialty: "Encke Gap",
      targetGap: "encke",
      color: "#fff6d6",
      glowColor: "#f2c15a",
      wakeStrength: 1,
      tensionRate: 0.34,
      unlockStep: 1,
      shortBlurb: "Sculpts crisp wave wakes inside the Encke Gap."
    },
    {
      id: "daphnis",
      name: "Daphnis",
      diameterKm: 8,
      specialty: "Keeler Gap",
      targetGap: "keeler",
      color: "#dff2ff",
      glowColor: "#8ec5ff",
      wakeStrength: 1.35,
      tensionRate: 0.42,
      unlockStep: 2,
      shortBlurb: "Lifts towering vertical ice waves along the Keeler Gap."
    },
    {
      id: "prometheus",
      name: "Prometheus",
      diameterKm: 86,
      specialty: "F Ring Edge",
      targetGap: "f_edge",
      color: "#ffe0b5",
      glowColor: "#ffbe6b",
      wakeStrength: 1.2,
      tensionRate: 0.5,
      unlockStep: 3,
      shortBlurb: "Herds the braided F Ring and charges golden ripples fast."
    }
  ];
  var MISSION_STEPS = [
    {
      step: 1,
      title: "Mission 1 of 4 \u2022 Sculpt the Encke Gap",
      instructionDesktop: "Select Pan below and click inside the highlighted Encke Gap to carve a rippling ice-wave wake.",
      instructionTouch: "Tap Pan below, then tap inside the glowing Encke Gap to carve an ice-wave wake."
    },
    {
      step: 2,
      title: "Mission 2 of 4 \u2022 Sculpt the Keeler Gap",
      instructionDesktop: "Select Daphnis below and click inside the outer Keeler Gap to lift towering vertical ice waves.",
      instructionTouch: "Tap Daphnis below, then tap inside the glowing Keeler Gap to lift vertical ice waves."
    },
    {
      step: 3,
      title: "Mission 3 of 4 \u2022 Golden Resonance Ripple",
      instructionDesktop: "Drag Pan or Daphnis closer to a gap edge until the ridge glows gold, releasing a Resonance Ripple to clear dust!",
      instructionTouch: "Drag Pan or Daphnis near a gap edge until the ridge glows gold and releases a Resonance Ripple!"
    },
    {
      step: 4,
      title: "Mission 4 of 4 \u2022 Estimate Ring Age",
      instructionDesktop: "Open the Ring Age Lab (top-right) to measure micrometeorite dust darkening and calibrate Saturn's ring age.",
      instructionTouch: "Tap Ring Age Lab (top-right) to measure dust darkening and calibrate Saturn's ring age."
    },
    {
      step: 5,
      title: "Master Ring Sculptor \u2022 Free-Sculpt Lab",
      instructionDesktop: "All missions complete! Place Prometheus, drag moons to sculpt giant golden ripples, or add dust showers to experiment.",
      instructionTouch: "All missions complete! Place Prometheus, sculpt golden ripples, or test dust showers in Free-Sculpt Lab."
    }
  ];
  var CONCEPTS = {
    shepherd_moons: {
      id: "shepherd_moons",
      tag: "Orbital Dynamics",
      title: "Shepherd Moons",
      body: "Shepherd moons are tiny icy moons that orbit right inside or beside Saturn's rings. Like sheepdogs herding a flock, their gravity nudges stray ice boulders back into neat lanes and keeps ring edges razor-sharp.",
      fact: "Real Saturn Fact: Pan is only about 35 km wide and has a flat equatorial ridge made of ring ice it swept up, making it look like a cosmic ravioli!"
    },
    encke_keeler_gaps: {
      id: "encke_keeler_gaps",
      tag: "Ring Architecture",
      title: "Encke & Keeler Gaps",
      body: "The Encke Gap (325 km wide) and Keeler Gap (42 km wide) are clear circular lanes carved inside Saturn's outer A Ring. Without tiny shepherd moons orbiting inside them, nearby ice boulders would slowly drift back in and erase the gaps.",
      fact: "Real Saturn Fact: Saturn's main rings span 282,000 km across\u2014almost the distance from Earth to the Moon\u2014yet are typically only 10 meters thick!"
    },
    vertical_ice_waves: {
      id: "vertical_ice_waves",
      tag: "Gravity Waves",
      title: "Vertical Ice-Wave Wakes",
      body: "Because inner ring boulders orbit faster than outer ones, a shepherd moon's gravity pulls passing ice into repeating scalloped waves along both gap walls. Tilted moons like Daphnis even lift the flat 10-meter ring vertically into towering icy mountains!",
      fact: "Real Saturn Fact: Daphnis is only 8 km wide, yet its gravity lifts vertical ice waves up to 2.5 kilometers tall\u2014casting dramatic shadows across the rings!"
    },
    resonance_ripples: {
      id: "resonance_ripples",
      tag: "Orbital Resonance",
      title: "Golden Resonance Ripples",
      body: "When a shepherd moon drifts close to a ring edge, its rhythmic gravitational tug builds peak tension in a towering ridge of ice boulders. When that energy releases, a concentric resonance wave ripples outward across the rings, jostling ice chunks and shaking loose dark surface dust.",
      fact: "Real Saturn Fact: Gravitational resonances from Saturn's moons create spiral density waves and bending waves that travel for hundreds of kilometers through the rings."
    },
    micrometeorite_dust: {
      id: "micrometeorite_dust",
      tag: "Planetary Age Clock",
      title: "Micrometeorite Dust & Ring Age",
      body: "Saturn's rings are 99% pure, sparkling water-ice snowballs and boulders. Over millions of years, dark space dust (micrometeorites) rains onto the ice and slowly darkens it. By measuring how bright or dusty the rings are, astronomers can estimate how old they are!",
      fact: "Real Saturn Fact: NASA's Cassini spacecraft measured how clean the rings still are and discovered they are surprisingly young\u2014likely only 100 to 400 million years old, meaning dinosaurs were already walking on Earth before Saturn got its rings!"
    },
    spokes_propellers: {
      id: "spokes_propellers",
      tag: "Hidden Ring Wonders",
      title: "Spokes & Propellers",
      body: 'Look closely at the B Ring and A Ring: faint radial shadows called "spokes" are clouds of electrically charged ice dust hovering above the ring plane, while tiny S-shaped "propellers" mark hidden boulder-sized moonlets too small to carve a full gap.',
      fact: "Real Saturn Fact: Spokes appear and vanish in just a few hours as Saturn's magnetic field interacts with sunlight and tiny icy dust grains."
    }
  };

  // src/simulation.ts
  var RING_MIN_R = 0.28;
  var RING_MAX_R = 0.93;
  var DUST_RADIAL = 24;
  var DUST_ANGULAR = 48;
  var RING_EDGES = [0.37, 0.56, 0.605, 0.724, 0.768, 0.822, 0.85, 0.87, 0.902, 0.922];
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var RingSimulation = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    modalPaused = false;
    simTime = 0;
    speedMultiplier = 1;
    score = 0;
    highScore = 0;
    missionStep = 1;
    sandboxMode = false;
    selectedMoon = "pan";
    ripplesTriggered = 0;
    calibrationsCompleted = 0;
    moons;
    boulders = [];
    ripples = [];
    spokes = [];
    propellers = [];
    dustGrid;
    unlockedConcepts = /* @__PURE__ */ new Set();
    nextRippleId = 1;
    pulseTimer = 0;
    spokeTimer = 3.5;
    rng = mulberry32(11582026);
    constructor() {
      super();
      this.dustGrid = new Float32Array(DUST_RADIAL * DUST_ANGULAR);
      this.moons = this.createInitialMoons();
      this.initDust(0.18);
      this.initBoulders();
      this.initPropellers();
      this.initSpokes();
    }
    createInitialMoons() {
      const make = (id, defaultR) => ({
        id,
        placed: false,
        r: defaultR,
        theta: -Math.PI * 0.25,
        omega: this.keplerOmega(defaultR),
        tension: 0,
        edgeProximity: 0,
        nearestEdgeR: defaultR,
        waveHeightKm: 0,
        ridgePulsePhase: 0,
        rippleCooldown: 0
      });
      return {
        pan: make("pan", 0.746),
        daphnis: make("daphnis", 0.836),
        prometheus: make("prometheus", 0.887)
      };
    }
    keplerOmega(r) {
      const clamped = Math.max(0.25, r);
      return 0.24 / Math.pow(clamped, 1.45);
    }
    initDust(baseLevel) {
      for (let ir = 0; ir < DUST_RADIAL; ir++) {
        for (let ia = 0; ia < DUST_ANGULAR; ia++) {
          const wave = 0.03 * Math.sin(ia * 0.45 + ir * 0.7);
          this.dustGrid[ir * DUST_ANGULAR + ia] = Math.max(0.04, Math.min(0.95, baseLevel + wave));
        }
      }
    }
    initBoulders() {
      this.boulders = [];
      const total = 1800;
      for (const band of RING_BANDS) {
        const count = Math.max(40, Math.round(total * band.particleDensity));
        const zone = band.id === "C" ? "C" : band.id === "B" ? "B" : band.id === "F" ? "F" : "A";
        for (let i = 0; i < count; i++) {
          const u = this.rng();
          const r = band.innerR + u * (band.outerR - band.innerR);
          const theta = this.rng() * Math.PI * 2;
          this.boulders.push({
            r,
            theta,
            omega: this.keplerOmega(r) * (0.96 + this.rng() * 0.08),
            size: zone === "B" ? 1.1 + this.rng() * 1.6 : 0.85 + this.rng() * 1.4,
            baseBrightness: 0.55 + this.rng() * 0.45,
            ringZone: zone,
            shimmerPhase: this.rng() * Math.PI * 2
          });
        }
      }
    }
    initPropellers() {
      this.propellers = [
        { r: 0.655, theta: 0.8, omega: this.keplerOmega(0.655), size: 0.015 },
        { r: 0.688, theta: 2.75, omega: this.keplerOmega(0.688), size: 0.013 },
        { r: 0.794, theta: 4.5, omega: this.keplerOmega(0.794), size: 0.014 }
      ];
    }
    initSpokes() {
      this.spokes = [
        { theta: 1.1, width: 0.16, alpha: 0, life: 2, maxLife: 11 },
        { theta: 3.9, width: 0.2, alpha: 0, life: 6, maxLife: 13 }
      ];
    }
    startMission(sandbox = false) {
      this.screen = "playing";
      this.sandboxMode = sandbox;
      this.missionStep = sandbox ? 5 : 1;
      this.selectedMoon = "pan";
      this.paused = false;
      this.modalPaused = false;
      this.emit("stateChanged");
    }
    resetRun() {
      this.score = 0;
      this.ripplesTriggered = 0;
      this.calibrationsCompleted = 0;
      this.missionStep = this.sandboxMode ? 5 : 1;
      this.moons = this.createInitialMoons();
      this.ripples = [];
      this.initDust(0.18);
      this.selectedMoon = "pan";
      this.emit("stateChanged");
    }
    getDustAt(r, theta) {
      const rNorm = (r - RING_MIN_R) / (RING_MAX_R - RING_MIN_R);
      const ir = Math.max(0, Math.min(DUST_RADIAL - 1, Math.floor(rNorm * DUST_RADIAL)));
      let a = theta % (Math.PI * 2);
      if (a < 0) a += Math.PI * 2;
      const ia = Math.floor(a / (Math.PI * 2) * DUST_ANGULAR) % DUST_ANGULAR;
      return this.dustGrid[ir * DUST_ANGULAR + ia];
    }
    addDustShower(amount = 0.16) {
      for (let i = 0; i < this.dustGrid.length; i++) {
        this.dustGrid[i] = Math.min(0.88, this.dustGrid[i] + amount * (0.75 + this.rng() * 0.5));
      }
      this.emit("toast", "Micrometeorite dust shower darkened the rings!");
      this.emit("stateChanged");
    }
    isMoonUnlocked(id) {
      if (this.sandboxMode || this.missionStep >= 5) return true;
      const def = MOON_CATALOG.find((m) => m.id === id);
      if (!def) return false;
      return this.missionStep >= def.unlockStep;
    }
    placeMoonAt(id, rawR, theta, isDrag = false) {
      if (!this.isMoonUnlocked(id)) return false;
      const moon = this.moons[id];
      const def = MOON_CATALOG.find((m) => m.id === id);
      let r = Math.max(SATURN_RADIUS + 0.08, Math.min(0.925, rawR));
      if (!isDrag) {
        for (const gap of RING_GAPS) {
          if (Math.abs(r - gap.centerR) < 0.036) {
            r = gap.centerR;
            break;
          }
        }
      }
      const wasPlaced = moon.placed;
      moon.placed = true;
      moon.r = r;
      moon.theta = theta;
      moon.omega = this.keplerOmega(r);
      this.selectedMoon = id;
      this.updateMoonEdgeMetrics(moon, def);
      const targetGap = RING_GAPS.find((g) => g.id === def.targetGap);
      const inTargetGap = r >= targetGap.innerR - 0.018 && r <= targetGap.outerR + 0.018;
      if (!wasPlaced) {
        this.score += inTargetGap ? 150 : 75;
        this.highScore = Math.max(this.highScore, this.score);
        this.emit("moonPlaced", id, inTargetGap);
        if (id === "pan") {
          this.unlockConcept("shepherd_moons");
          if (this.missionStep === 1 && inTargetGap) {
            this.advanceMission(2);
            this.emit("toast", "Encke Gap sculpted! Pan is carving rhythmic ice-wave wakes.");
          }
        } else if (id === "daphnis") {
          this.unlockConcept("vertical_ice_waves");
          if (this.missionStep === 2 && inTargetGap) {
            this.advanceMission(3);
            this.emit("toast", "Keeler Gap sculpted! Now drag a moon near a gap wall to charge a Golden Ripple.");
          }
        } else if (id === "prometheus") {
          this.unlockConcept("spokes_propellers");
          this.emit("toast", "Prometheus deployed along the outer F Ring!");
        }
      }
      this.emit("stateChanged");
      return true;
    }
    unlockConcept(id) {
      if (this.unlockedConcepts.has(id)) return;
      this.unlockedConcepts.add(id);
      this.emit("conceptUnlocked", id);
    }
    advanceMission(nextStep) {
      if (nextStep <= this.missionStep) return;
      this.missionStep = nextStep;
      if (this.missionStep >= 5) {
        this.sandboxMode = true;
      }
      this.emit("missionAdvanced", this.missionStep);
      this.emit("stateChanged");
    }
    updateMoonEdgeMetrics(moon, def) {
      let minDist = 999;
      let nearestEdge = moon.r;
      for (const edge of RING_EDGES) {
        const d = Math.abs(moon.r - edge);
        if (d < minDist) {
          minDist = d;
          nearestEdge = edge;
        }
      }
      moon.nearestEdgeR = nearestEdge;
      const prox = Math.max(0, Math.min(1, 1 - minDist / 0.026));
      moon.edgeProximity = prox;
      moon.waveHeightKm = Number(((0.35 + prox * 1.55) * def.wakeStrength).toFixed(2));
    }
    triggerResonance(moonId) {
      let target = null;
      if (moonId) {
        const m = this.moons[moonId];
        if (m && m.placed && m.tension >= 0.65) target = m;
      } else {
        for (const m of Object.values(this.moons)) {
          if (m.placed && m.tension >= 0.65 && (!target || m.tension > target.tension)) {
            target = m;
          }
        }
      }
      if (!target) return false;
      const ripple = {
        id: this.nextRippleId++,
        originR: target.nearestEdgeR || target.r,
        originTheta: target.theta,
        innerWaveR: target.nearestEdgeR || target.r,
        outerWaveR: target.nearestEdgeR || target.r,
        speed: 0.24,
        age: 0,
        maxAge: 2.9,
        strength: Math.max(0.75, target.tension),
        dustClearedCount: 0
      };
      target.tension = 0;
      target.rippleCooldown = 2;
      this.ripples.push(ripple);
      this.ripplesTriggered += 1;
      this.score += 220;
      this.highScore = Math.max(this.highScore, this.score);
      this.unlockConcept("resonance_ripples");
      if (this.missionStep === 3) {
        this.advanceMission(4);
        this.emit("toast", "Golden Resonance Ripple released! Dust swept clean\u2014now open Ring Age Lab.");
      } else {
        this.emit("toast", "Golden Resonance Ripple sweeping micrometeorite dust!");
      }
      this.emit("rippleReleased", ripple, target.id);
      this.emit("stateChanged");
      return true;
    }
    calibrateAge(playerGuessMyr) {
      const telemetry = this.getTelemetry();
      const expectedMyr = telemetry.estimatedAgeMyr;
      const diff = Math.abs(playerGuessMyr - expectedMyr);
      const ok = diff <= 45;
      if (ok) {
        this.calibrationsCompleted += 1;
        this.score += 300;
        this.highScore = Math.max(this.highScore, this.score);
        this.unlockConcept("micrometeorite_dust");
        if (this.missionStep === 4) {
          this.advanceMission(5);
          this.emit("toast", "Ring Age calibrated! Free-Sculpt Lab & Prometheus unlocked!");
        } else {
          this.emit("toast", `Calibration logged! Rings appear ~${expectedMyr} Myr old.`);
        }
        this.emit("stateChanged");
      }
      return { ok, expectedMyr, diff };
    }
    getTelemetry() {
      let dustSum = 0;
      for (let i = 0; i < this.dustGrid.length; i++) {
        dustSum += this.dustGrid[i];
      }
      const avgDust = dustSum / this.dustGrid.length;
      const dustPct = Math.round(avgDust * 1e3) / 10;
      const icePurityPct = Math.max(0, Math.round((100 - dustPct) * 10) / 10);
      const estimatedAgeMyr = Math.round(dustPct * 12);
      let maxWave = 0;
      let peakTension = 0;
      let readyRippleMoonId = null;
      for (const m of Object.values(this.moons)) {
        if (!m.placed) continue;
        if (m.waveHeightKm > maxWave) maxWave = m.waveHeightKm;
        if (m.tension > peakTension) {
          peakTension = m.tension;
          if (m.tension >= 0.72) {
            readyRippleMoonId = m.id;
          }
        }
      }
      return {
        waveHeightKm: Number(maxWave.toFixed(2)),
        dustPct,
        icePurityPct,
        estimatedAgeMyr,
        peakTension,
        readyRippleMoonId
      };
    }
    step(rawDt) {
      const dt = Math.min(0.05, Math.max(0, rawDt)) * (this.screen === "playing" ? this.speedMultiplier : 0.55);
      if (this.paused || dt <= 0) return;
      this.simTime += dt;
      for (let i = 0; i < this.boulders.length; i++) {
        const b = this.boulders[i];
        b.theta += b.omega * dt;
        if (b.theta > Math.PI * 2) b.theta -= Math.PI * 2;
      }
      for (const p of this.propellers) {
        p.theta = (p.theta + p.omega * dt) % (Math.PI * 2);
      }
      this.spokeTimer -= dt;
      if (this.spokeTimer <= 0 && this.spokes.length < 3) {
        this.spokeTimer = 6 + this.rng() * 6;
        this.spokes.push({
          theta: this.rng() * Math.PI * 2,
          width: 0.14 + this.rng() * 0.12,
          alpha: 0,
          life: 0,
          maxLife: 10 + this.rng() * 6
        });
      }
      for (let i = this.spokes.length - 1; i >= 0; i--) {
        const s = this.spokes[i];
        s.life += dt;
        s.theta = (s.theta + 0.18 * dt) % (Math.PI * 2);
        const t = s.life / s.maxLife;
        s.alpha = t < 0.25 ? t / 0.25 : t > 0.75 ? (1 - t) / 0.25 : 1;
        if (s.life >= s.maxLife) {
          this.spokes.splice(i, 1);
        }
      }
      if (this.screen !== "playing" || this.modalPaused) return;
      const dustRate = 38e-4 * dt;
      for (let i = 0; i < this.dustGrid.length; i++) {
        if (this.dustGrid[i] < 0.85) {
          this.dustGrid[i] = Math.min(0.85, this.dustGrid[i] + dustRate);
        }
      }
      let maxPulseTension = 0;
      for (const def of MOON_CATALOG) {
        const moon = this.moons[def.id];
        if (!moon.placed) continue;
        moon.theta = (moon.theta + moon.omega * dt) % (Math.PI * 2);
        moon.ridgePulsePhase += dt * (3 + moon.tension * 5);
        if (moon.rippleCooldown > 0) {
          moon.rippleCooldown = Math.max(0, moon.rippleCooldown - dt);
        }
        this.updateMoonEdgeMetrics(moon, def);
        if (moon.rippleCooldown <= 0 && moon.edgeProximity > 0.35) {
          const gain = (moon.edgeProximity - 0.25) * def.tensionRate * dt;
          moon.tension = Math.min(1, moon.tension + gain);
          if (moon.tension > maxPulseTension) {
            maxPulseTension = moon.tension;
          }
          if (moon.tension >= 1) {
            this.triggerResonance(moon.id);
          }
        } else {
          moon.tension = Math.max(0, moon.tension - 0.12 * dt);
        }
      }
      if (maxPulseTension > 0.45) {
        this.pulseTimer -= dt;
        if (this.pulseTimer <= 0) {
          this.pulseTimer = Math.max(0.28, 0.85 - maxPulseTension * 0.5);
          this.emit("tensionPulse", maxPulseTension);
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rip = this.ripples[i];
        rip.age += dt;
        rip.outerWaveR += rip.speed * dt;
        rip.innerWaveR -= rip.speed * 0.82 * dt;
        const bandWidth = 0.032;
        for (let ir = 0; ir < DUST_RADIAL; ir++) {
          const bandR = RING_MIN_R + (ir + 0.5) / DUST_RADIAL * (RING_MAX_R - RING_MIN_R);
          const hitOuter = Math.abs(bandR - rip.outerWaveR) < bandWidth;
          const hitInner = Math.abs(bandR - rip.innerWaveR) < bandWidth;
          if (hitOuter || hitInner) {
            const cleanRate = 2.1 * rip.strength * dt;
            for (let ia = 0; ia < DUST_ANGULAR; ia++) {
              const idx = ir * DUST_ANGULAR + ia;
              const prev = this.dustGrid[idx];
              if (prev > 0.03) {
                this.dustGrid[idx] = Math.max(0.03, prev - cleanRate);
                rip.dustClearedCount += 1;
              }
            }
          }
        }
        if (rip.age >= rip.maxAge) {
          this.ripples.splice(i, 1);
        }
      }
    }
  };

  // src/renderer.ts
  var RingRenderer = class {
    canvas;
    ctx;
    stars = [];
    view = { width: 1280, height: 720, cx: 640, cy: 360, scale: 320 };
    hoveredGapId = null;
    draggingMoonId = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
      this.generateStars();
      this.resize();
    }
    generateStars() {
      const tints = ["#fff9eb", "#dbe9ff", "#ffe9b8", "#c8d7ff"];
      let seed = 987654321;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      this.stars = [];
      for (let i = 0; i < 160; i++) {
        this.stars.push({
          x: rand(),
          y: rand(),
          r: 0.6 + rand() * 1.5,
          alpha: 0.22 + rand() * 0.68,
          phase: rand() * Math.PI * 2,
          tint: tints[Math.floor(rand() * tints.length)]
        });
      }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.round(width * dpr);
      this.canvas.height = Math.round(height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isPortrait = height > width;
      const usableH = height - (isPortrait ? 210 : 145);
      const usableW = width - (isPortrait ? 24 : 60);
      const scale = Math.max(115, Math.min(usableW, usableH) * 0.51);
      this.view = {
        width,
        height,
        cx: width * 0.5,
        cy: isPortrait ? height * 0.5 : height * 0.51,
        scale
      };
    }
    screenToPolar(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left - this.view.cx;
      const y = clientY - rect.top - this.view.cy;
      const r = Math.hypot(x, y) / this.view.scale;
      let theta = Math.atan2(y, x);
      if (theta < 0) theta += Math.PI * 2;
      return { r, theta };
    }
    polarToScreen(r, theta) {
      return {
        x: this.view.cx + Math.cos(theta) * r * this.view.scale,
        y: this.view.cy + Math.sin(theta) * r * this.view.scale
      };
    }
    render(sim) {
      const ctx = this.ctx;
      const { width, height, cx, cy, scale } = this.view;
      const bgGrad = ctx.createRadialGradient(cx, cy, scale * 0.08, cx, cy, Math.max(width, height) * 0.78);
      bgGrad.addColorStop(0, "#131b42");
      bgGrad.addColorStop(0.45, "#0b102c");
      bgGrad.addColorStop(1, "#050816");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      this.drawStars(ctx, sim.simTime, width, height);
      this.drawOrbitalCompass(ctx, cx, cy, scale);
      this.drawRingBands(ctx, sim, cx, cy, scale);
      this.drawSpokes(ctx, sim, cx, cy, scale);
      this.drawGapGuides(ctx, sim, cx, cy, scale);
      this.drawIceBoulders(ctx, sim, cx, cy, scale);
      this.drawPropellers(ctx, sim, cx, cy, scale);
      this.drawIceWaveWakes(ctx, sim, cx, cy, scale);
      this.drawResonanceRipples(ctx, sim, cx, cy, scale);
      this.drawSaturnShadow(ctx, cx, cy, scale);
      this.drawShepherdMoons(ctx, sim, cx, cy, scale);
      this.drawSaturnGlobe(ctx, cx, cy, scale, sim.simTime);
      if (sim.screen === "playing") {
        this.drawZoneLabels(ctx, sim, cx, cy, scale);
      }
    }
    drawStars(ctx, t, w, h) {
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const twinkle = 0.65 + 0.35 * Math.sin(t * 1.4 + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawOrbitalCompass(ctx, cx, cy, scale) {
      ctx.save();
      ctx.strokeStyle = "rgba(142, 197, 255, 0.11)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 0.965, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2;
        const r0 = scale * 0.955;
        const r1 = scale * (i % 6 === 0 ? 0.985 : 0.972);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawRingBands(ctx, sim, cx, cy, scale) {
      ctx.save();
      for (const band of RING_BANDS) {
        const midR = (band.innerR + band.outerR) * 0.5;
        const thickness = (band.outerR - band.innerR) * scale;
        ctx.beginPath();
        ctx.arc(cx, cy, midR * scale, 0, Math.PI * 2);
        ctx.lineWidth = thickness;
        ctx.strokeStyle = band.ivoryTint;
        ctx.globalAlpha = band.baseAlpha * 0.32;
        ctx.stroke();
        const subRings = band.id === "B" ? 6 : band.id.startsWith("A") ? 3 : 1;
        for (let s = 0; s < subRings; s++) {
          const rr = band.innerR + (s + 0.5) / subRings * (band.outerR - band.innerR);
          ctx.beginPath();
          ctx.arc(cx, cy, rr * scale, 0, Math.PI * 2);
          ctx.lineWidth = Math.max(1, thickness / (subRings * 2.4));
          ctx.strokeStyle = s % 2 === 0 ? "#fff7e0" : "#ebd8a7";
          ctx.globalAlpha = band.baseAlpha * 0.22;
          ctx.stroke();
        }
      }
      const ringMin = 0.28;
      const ringMax = 0.93;
      const dr = (ringMax - ringMin) / DUST_RADIAL;
      const da = Math.PI * 2 / DUST_ANGULAR;
      for (let ir = 0; ir < DUST_RADIAL; ir++) {
        const rMid = ringMin + (ir + 0.5) * dr;
        if (rMid > 0.562 && rMid < 0.603 || rMid > 0.726 && rMid < 0.766 || rMid > 0.824 && rMid < 0.848) {
          continue;
        }
        for (let ia = 0; ia < DUST_ANGULAR; ia++) {
          const dust = sim.dustGrid[ir * DUST_ANGULAR + ia];
          if (dust < 0.08) continue;
          ctx.beginPath();
          ctx.arc(cx, cy, rMid * scale, ia * da, (ia + 1) * da + 0.015);
          ctx.lineWidth = dr * scale + 1.2;
          ctx.strokeStyle = "#1b1633";
          ctx.globalAlpha = Math.min(0.62, (dust - 0.06) * 0.72);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawSpokes(ctx, sim, cx, cy, scale) {
      ctx.save();
      for (const s of sim.spokes) {
        if (s.alpha <= 0.02) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, 0.465 * scale, s.theta - s.width * 0.5, s.theta + s.width * 0.5);
        ctx.lineWidth = 0.145 * scale;
        ctx.strokeStyle = "#252046";
        ctx.globalAlpha = s.alpha * 0.28;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawGapGuides(ctx, sim, cx, cy, scale) {
      ctx.save();
      for (const gap of RING_GAPS) {
        const isMissionTarget = sim.screen === "playing" && (sim.missionStep === 1 && gap.id === "encke" || sim.missionStep === 2 && gap.id === "keeler");
        const isHovered = this.hoveredGapId === gap.id;
        const isDragging = this.draggingMoonId !== null;
        if (!isMissionTarget && !isHovered && !isDragging) {
          ctx.strokeStyle = "rgba(242, 193, 90, 0.16)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, gap.innerR * scale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, gap.outerR * scale, 0, Math.PI * 2);
          ctx.stroke();
          continue;
        }
        const pulse = 0.55 + 0.45 * Math.sin(sim.simTime * 4);
        ctx.beginPath();
        ctx.arc(cx, cy, gap.centerR * scale, 0, Math.PI * 2);
        ctx.lineWidth = (gap.outerR - gap.innerR) * scale;
        ctx.strokeStyle = isMissionTarget ? `rgba(255, 225, 143, ${0.14 + pulse * 0.16})` : "rgba(142, 197, 255, 0.14)";
        ctx.stroke();
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, gap.centerR * scale, 0, Math.PI * 2);
        ctx.lineWidth = isMissionTarget ? 2 : 1.2;
        ctx.strokeStyle = isMissionTarget ? `rgba(255, 225, 143, ${0.55 + pulse * 0.4})` : "rgba(142, 197, 255, 0.48)";
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    drawIceBoulders(ctx, sim, cx, cy, scale) {
      const t = sim.simTime;
      const placedMoons = Object.values(sim.moons).filter((m) => m.placed);
      for (let i = 0; i < sim.boulders.length; i++) {
        const b = sim.boulders[i];
        let rDraw = b.r;
        let goldBoost = 0;
        for (let m = 0; m < placedMoons.length; m++) {
          const moon = placedMoons[m];
          const dr = b.r - moon.r;
          if (Math.abs(dr) < 0.048) {
            let dTheta = b.theta - moon.theta;
            while (dTheta > Math.PI) dTheta -= Math.PI * 2;
            while (dTheta < -Math.PI) dTheta += Math.PI * 2;
            const wakeSign = dr < 0 ? 1 : -1;
            const along = dTheta * wakeSign;
            if (along > -0.15 && along < 1.35) {
              const env = Math.exp(-Math.max(0, along) * 2.1) * (1 - Math.abs(dr) / 0.048);
              rDraw += Math.sin(along * 18 - t * 2) * 9e-3 * env * (1 + moon.tension * 0.8);
              goldBoost = Math.max(goldBoost, env * (0.4 + moon.tension * 0.6));
            }
          }
        }
        for (let k = 0; k < sim.ripples.length; k++) {
          const rip = sim.ripples[k];
          if (Math.abs(b.r - rip.outerWaveR) < 0.018 || Math.abs(b.r - rip.innerWaveR) < 0.018) {
            goldBoost = Math.max(goldBoost, 0.9);
          }
        }
        const dust = sim.getDustAt(b.r, b.theta);
        const shimmer = 0.72 + 0.28 * Math.sin(t * 2.8 + b.shimmerPhase);
        const x = cx + Math.cos(b.theta) * rDraw * scale;
        const y = cy + Math.sin(b.theta) * rDraw * scale;
        if (goldBoost > 0.25) {
          ctx.fillStyle = `rgba(255, 228, 148, ${Math.min(1, 0.55 + goldBoost * 0.45)})`;
        } else {
          const purity = Math.max(0.18, 1 - dust * 0.82);
          const cr = Math.round(135 + 120 * purity);
          const cg = Math.round(125 + 122 * purity);
          const cb = Math.round(165 + 68 * purity);
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${b.baseBrightness * shimmer * (0.45 + 0.55 * purity)})`;
        }
        const sz = b.size * (1 + goldBoost * 0.55);
        ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
      }
    }
    drawPropellers(ctx, sim, cx, cy, scale) {
      ctx.save();
      for (const p of sim.propellers) {
        const x = cx + Math.cos(p.theta) * p.r * scale;
        const y = cy + Math.sin(p.theta) * p.r * scale;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.theta + Math.PI * 0.5);
        ctx.strokeStyle = "rgba(255, 244, 212, 0.62)";
        ctx.lineWidth = 1.6;
        const len = p.size * scale;
        ctx.beginPath();
        ctx.moveTo(-len, -2.5);
        ctx.quadraticCurveTo(-len * 0.3, -4, 0, 0);
        ctx.quadraticCurveTo(len * 0.3, 4, len, 2.5);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    drawIceWaveWakes(ctx, sim, cx, cy, scale) {
      ctx.save();
      for (const def of MOON_CATALOG) {
        const moon = sim.moons[def.id];
        if (!moon.placed) continue;
        const innerEdgeR = moon.r - 0.022;
        const outerEdgeR = moon.r + 0.022;
        this.drawSingleWaveEdge(ctx, moon, innerEdgeR, 1, def.wakeStrength, sim.simTime, cx, cy, scale);
        this.drawSingleWaveEdge(ctx, moon, outerEdgeR, -1, def.wakeStrength, sim.simTime, cx, cy, scale);
        if (moon.tension > 0.08) {
          const ridgeR = moon.nearestEdgeR * scale;
          const pulse = 0.6 + 0.4 * Math.sin(moon.ridgePulsePhase);
          const ridgeArc = 0.14 + moon.tension * 0.24;
          const ridgeLift = (6 + moon.tension * 18) * (0.85 + pulse * 0.25);
          ctx.save();
          ctx.shadowColor = "#ffd76b";
          ctx.shadowBlur = 14 + moon.tension * 20;
          ctx.strokeStyle = `rgba(255, 224, 128, ${0.35 + moon.tension * 0.65})`;
          ctx.lineWidth = 2.5 + moon.tension * 3.5;
          ctx.beginPath();
          const steps = 26;
          for (let i = 0; i <= steps; i++) {
            const u = i / steps * 2 - 1;
            const angle = moon.theta + u * ridgeArc;
            const bell = Math.cos(u * Math.PI * 0.5);
            const peak = bell * bell * ridgeLift * (0.7 + 0.3 * Math.sin(u * 10 + sim.simTime * 8));
            const rad = ridgeR + (moon.nearestEdgeR > moon.r ? peak : -peak);
            const px = cx + Math.cos(angle) * rad;
            const py = cy + Math.sin(angle) * rad;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }
    drawSingleWaveEdge(ctx, moon, edgeR, direction, strength, time, cx, cy, scale) {
      const arcSpan = 1.25;
      const segments = 56;
      const baseAmp = (8e-3 + moon.edgeProximity * 0.011 + moon.tension * 8e-3) * strength;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const f = i / segments;
        const angle = moon.theta + direction * f * arcSpan;
        const envelope = Math.sin(Math.min(1, f * 5) * Math.PI * 0.5) * Math.exp(-f * 2.2);
        const wave = Math.sin(f * 26 - time * 3.5) * baseAmp * envelope;
        const rr = (edgeR + wave) * scale;
        const x = cx + Math.cos(angle) * rr;
        const y = cy + Math.sin(angle) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const glowAlpha = 0.55 + moon.tension * 0.42;
      ctx.strokeStyle = moon.tension > 0.35 ? `rgba(255, 224, 138, ${glowAlpha})` : `rgba(255, 249, 230, ${glowAlpha})`;
      ctx.lineWidth = 2.2 + moon.tension * 1.6;
      ctx.shadowColor = moon.tension > 0.35 ? "#f2c15a" : "#ffe8a8";
      ctx.shadowBlur = 10 + moon.tension * 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(255, 238, 176, ${0.28 + moon.tension * 0.4})`;
      ctx.lineWidth = 1.2;
      for (let i = 4; i < segments; i += 5) {
        const f = i / segments;
        const angle = moon.theta + direction * f * arcSpan;
        const envelope = Math.sin(Math.min(1, f * 5) * Math.PI * 0.5) * Math.exp(-f * 2.2);
        const wave = Math.sin(f * 26 - time * 3.5) * baseAmp * envelope;
        if (Math.abs(wave) < 2e-3) continue;
        const r0 = edgeR * scale;
        const r1 = (edgeR + wave * 1.45) * scale;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
        ctx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawResonanceRipples(ctx, sim, cx, cy, scale) {
      ctx.save();
      for (const rip of sim.ripples) {
        const progress = rip.age / rip.maxAge;
        const alpha = Math.max(0, (1 - progress) * (1 - progress * 0.3));
        const drawRing = (rNorm, widthPx) => {
          if (rNorm < SATURN_RADIUS + 0.03 || rNorm > 0.98) return;
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, rNorm * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 228, 138, ${alpha * 0.9})`;
          ctx.lineWidth = widthPx;
          ctx.shadowColor = "#ffd66b";
          ctx.shadowBlur = 18;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, (rNorm - 0.012) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 250, 235, ${alpha * 0.48})`;
          ctx.lineWidth = Math.max(1, widthPx * 0.45);
          ctx.stroke();
          ctx.restore();
        };
        drawRing(rip.outerWaveR, 3.6 * (1 - progress * 0.5));
        drawRing(rip.innerWaveR, 2.8 * (1 - progress * 0.5));
      }
      ctx.restore();
    }
    drawSaturnShadow(ctx, cx, cy, scale) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-Math.PI * 0.22);
      const shadowGrad = ctx.createLinearGradient(0, 0, scale * 0.95, 0);
      shadowGrad.addColorStop(0, "rgba(4, 6, 18, 0.72)");
      shadowGrad.addColorStop(0.75, "rgba(4, 6, 18, 0.48)");
      shadowGrad.addColorStop(1, "rgba(4, 6, 18, 0)");
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.rect(0, -SATURN_RADIUS * scale * 0.96, scale * 0.94, SATURN_RADIUS * scale * 1.92);
      ctx.fill();
      ctx.restore();
    }
    drawShepherdMoons(ctx, sim, cx, cy, scale) {
      ctx.save();
      for (const def of MOON_CATALOG) {
        const moon = sim.moons[def.id];
        if (!moon.placed) continue;
        const x = cx + Math.cos(moon.theta) * moon.r * scale;
        const y = cy + Math.sin(moon.theta) * moon.r * scale;
        const isSelected = sim.selectedMoon === def.id;
        const baseRadius = def.id === "prometheus" ? 7.5 : def.id === "pan" ? 6.5 : 5.5;
        if (moon.tension > 0.03) {
          ctx.beginPath();
          ctx.arc(x, y, baseRadius + 9, -Math.PI * 0.5, -Math.PI * 0.5 + moon.tension * Math.PI * 2);
          ctx.strokeStyle = moon.tension >= 0.72 ? "#ffe48a" : "#f2c15a";
          ctx.lineWidth = 3;
          ctx.shadowColor = "#ffd66b";
          ctx.shadowBlur = 10;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(x, y, baseRadius + 5.5, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255, 245, 212, 0.65)";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.save();
        ctx.shadowColor = moon.tension > 0.4 ? "#ffe082" : def.glowColor;
        ctx.shadowBlur = 12 + moon.tension * 14;
        ctx.fillStyle = def.color;
        ctx.beginPath();
        ctx.arc(x, y, baseRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.font = "700 12px ChakraPetch, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(8, 12, 32, 0.78)";
        const label = def.name;
        const tw = ctx.measureText(label).width + 10;
        ctx.fillRect(x - tw * 0.5, y - baseRadius - 24, tw, 17);
        ctx.fillStyle = moon.tension >= 0.72 ? "#ffe48a" : "#f8f2e2";
        ctx.fillText(label, x, y - baseRadius - 11);
      }
      ctx.restore();
    }
    drawSaturnGlobe(ctx, cx, cy, scale, time) {
      const r = SATURN_RADIUS * scale;
      ctx.save();
      const aura = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.24);
      aura.addColorStop(0, "rgba(242, 193, 90, 0.28)");
      aura.addColorStop(1, "rgba(242, 193, 90, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const base = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.28, r * 0.1, cx, cy, r * 1.15);
      base.addColorStop(0, "#fff7e0");
      base.addColorStop(0.42, "#e8cb8b");
      base.addColorStop(0.78, "#b58d4f");
      base.addColorStop(1, "#3b2e3d");
      ctx.fillStyle = base;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      const bandRadii = [0.84, 0.68, 0.52, 0.35];
      bandRadii.forEach((br, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r * br, 0, Math.PI * 2);
        ctx.strokeStyle = idx % 2 === 0 ? "rgba(255, 248, 224, 0.22)" : "rgba(122, 92, 54, 0.22)";
        ctx.lineWidth = r * 0.085;
        ctx.stroke();
      });
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.04);
      ctx.beginPath();
      const hexR = r * 0.24;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2;
        const hx = Math.cos(a) * hexR;
        const hy = Math.sin(a) * hexR;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(142, 197, 255, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "rgba(54, 78, 128, 0.32)";
      ctx.fill();
      ctx.restore();
      const nightGrad = ctx.createLinearGradient(cx - r * 0.6, cy + r * 0.6, cx + r * 0.9, cy - r * 0.8);
      nightGrad.addColorStop(0, "rgba(6, 9, 24, 0)");
      nightGrad.addColorStop(0.55, "rgba(6, 9, 24, 0.14)");
      nightGrad.addColorStop(1, "rgba(6, 9, 24, 0.72)");
      ctx.fillStyle = nightGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 236, 178, 0.42)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    drawZoneLabels(ctx, sim, cx, cy, scale) {
      ctx.save();
      ctx.font = "700 11px SpaceMono, monospace";
      ctx.textAlign = "center";
      const labels = [
        { text: "CASSINI DIV.", r: 0.582, angle: -Math.PI * 0.68, highlight: false },
        { text: "ENCKE GAP", r: 0.746, angle: Math.PI * 0.22, highlight: sim.missionStep === 1 },
        { text: "KEELER GAP", r: 0.836, angle: Math.PI * 0.78, highlight: sim.missionStep === 2 },
        { text: "F RING", r: 0.912, angle: -Math.PI * 0.25, highlight: false }
      ];
      for (const lbl of labels) {
        const x = cx + Math.cos(lbl.angle) * lbl.r * scale;
        const y = cy + Math.sin(lbl.angle) * lbl.r * scale;
        const tw = ctx.measureText(lbl.text).width + 10;
        ctx.fillStyle = lbl.highlight ? "rgba(54, 42, 16, 0.88)" : "rgba(9, 14, 34, 0.72)";
        ctx.fillRect(x - tw * 0.5, y - 9, tw, 16);
        if (lbl.highlight) {
          ctx.strokeStyle = "rgba(255, 225, 143, 0.8)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x - tw * 0.5, y - 9, tw, 16);
        }
        ctx.fillStyle = lbl.highlight ? "#ffe48a" : "rgba(224, 218, 205, 0.82)";
        ctx.fillText(lbl.text, x, y + 3);
      }
      ctx.restore();
    }
  };

  // src/ui.ts
  var UIController = class {
    sim;
    sound;
    isTouch = false;
    // DOM elements
    titleOverlay;
    uiRoot;
    missionStepTag;
    missionText;
    telWave;
    telDust;
    telAge;
    telScore;
    moonDock;
    btnAgeTool;
    btnGuide;
    btnMute;
    btnTriggerRipple;
    btnDustBurst;
    btnSpeed;
    agePanel;
    estIcePct;
    estDustBar;
    estDustVal;
    estSliderVal;
    ageSlider;
    estFeedback;
    conceptModal;
    conceptTag;
    conceptTitle;
    conceptBody;
    conceptFact;
    guideModal;
    guideList;
    toastBanner;
    toastTimeout = null;
    conceptQueue = [];
    activeConcept = null;
    constructor(sim, sound) {
      this.sim = sim;
      this.sound = sound;
      this.isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.titleOverlay = document.getElementById("title-overlay");
      this.uiRoot = document.getElementById("ui-root");
      this.missionStepTag = document.getElementById("mission-step-tag");
      this.missionText = document.getElementById("mission-text");
      this.telWave = document.getElementById("tel-wave");
      this.telDust = document.getElementById("tel-dust");
      this.telAge = document.getElementById("tel-age");
      this.telScore = document.getElementById("tel-score");
      this.moonDock = document.getElementById("moon-dock");
      this.btnAgeTool = document.getElementById("btn-age-tool");
      this.btnGuide = document.getElementById("btn-guide");
      this.btnMute = document.getElementById("btn-mute");
      this.btnTriggerRipple = document.getElementById("btn-trigger-ripple");
      this.btnDustBurst = document.getElementById("btn-dust-burst");
      this.btnSpeed = document.getElementById("btn-speed");
      this.agePanel = document.getElementById("age-panel");
      this.estIcePct = document.getElementById("est-ice-pct");
      this.estDustBar = document.getElementById("est-dust-bar");
      this.estDustVal = document.getElementById("est-dust-val");
      this.estSliderVal = document.getElementById("est-slider-val");
      this.ageSlider = document.getElementById("age-slider");
      this.estFeedback = document.getElementById("est-feedback");
      this.conceptModal = document.getElementById("concept-modal");
      this.conceptTag = document.getElementById("concept-tag");
      this.conceptTitle = document.getElementById("concept-title");
      this.conceptBody = document.getElementById("concept-body");
      this.conceptFact = document.getElementById("concept-fact");
      this.guideModal = document.getElementById("guide-modal");
      this.guideList = document.getElementById("guide-list");
      this.toastBanner = document.getElementById("toast-banner");
      this.bindEvents();
      this.renderMoonDock();
      this.updateMuteLabel();
    }
    bindEvents() {
      document.getElementById("btn-start-mission")?.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.startGame(false);
      });
      document.getElementById("btn-start-sandbox")?.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.startGame(true);
      });
      this.btnAgeTool.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.toggleAgePanel();
      });
      document.getElementById("btn-close-age")?.addEventListener("click", () => {
        this.sound.playUiClick();
        this.agePanel.classList.add("hidden");
        this.btnAgeTool.classList.remove("active");
      });
      this.ageSlider.addEventListener("input", () => {
        this.estSliderVal.textContent = `${this.ageSlider.value} Myr`;
      });
      document.getElementById("btn-calibrate")?.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        const val = Number(this.ageSlider.value);
        const res = this.sim.calibrateAge(val);
        if (res.ok) {
          this.sound.playCalibrateSuccess();
          this.estFeedback.className = "feedback-box success";
          this.estFeedback.innerHTML = `<strong>Spot on!</strong> At this dust level, Saturn's rings appear ~<strong>${res.expectedMyr} Million Years</strong> old\u2014far younger than Saturn itself (4,500 Myr)!`;
        } else {
          this.sound.playUiClick();
          const hint = val < res.expectedMyr ? "higher" : "lower";
          this.estFeedback.className = "feedback-box";
          this.estFeedback.innerHTML = `Close! Try sliding <strong>${hint}</strong> toward <strong>Dust% \xD7 12 Myr</strong> (around ${Math.round(res.expectedMyr / 10) * 10} Myr).`;
        }
        this.refreshHud();
      });
      this.btnGuide.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.openGuideModal();
      });
      const closeGuide = () => {
        this.sound.playUiClick();
        this.guideModal.classList.add("hidden");
        this.sim.modalPaused = this.activeConcept !== null;
      };
      document.getElementById("btn-close-guide")?.addEventListener("click", closeGuide);
      document.getElementById("btn-guide-done")?.addEventListener("click", closeGuide);
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteLabel();
      });
      this.btnTriggerRipple.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sim.triggerResonance();
      });
      this.btnDustBurst.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.sim.addDustShower(0.16);
      });
      this.btnSpeed.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 1.8 : this.sim.speedMultiplier === 1.8 ? 0.5 : 1;
        this.btnSpeed.textContent = `${this.sim.speedMultiplier}x Speed`;
      });
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => {
        this.sound.playUiClick();
        this.dismissConceptModal();
      });
      this.sim.on("conceptUnlocked", (id) => {
        this.enqueueConcept(id);
      });
      this.sim.on("missionAdvanced", () => {
        this.renderMoonDock();
        this.refreshHud();
      });
      this.sim.on("moonPlaced", (moonId) => {
        this.sound.playMoonPlace(moonId === "daphnis" ? 1.25 : moonId === "prometheus" ? 0.85 : 1);
        this.renderMoonDock();
        this.refreshHud();
      });
      this.sim.on("rippleReleased", () => {
        this.sound.playResonanceRipple();
        this.refreshHud();
      });
      this.sim.on("tensionPulse", (tension) => {
        this.sound.playTensionPulse(tension);
      });
      this.sim.on("toast", (msg) => {
        this.showToast(msg);
      });
      this.sim.on("stateChanged", () => {
        this.renderMoonDock();
        this.refreshHud();
      });
    }
    startGame(sandbox) {
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.sim.startMission(sandbox);
      this.renderMoonDock();
      this.refreshHud();
      if (sandbox) {
        this.showToast("Free-Sculpt Lab active! All shepherd moons unlocked.");
      }
    }
    toggleAgePanel() {
      const isHidden = this.agePanel.classList.toggle("hidden");
      this.btnAgeTool.classList.toggle("active", !isHidden);
      if (!isHidden) {
        this.refreshTelemetry();
      }
    }
    openGuideModal() {
      this.guideList.innerHTML = "";
      const allConcepts = Object.values(CONCEPTS);
      for (const c of allConcepts) {
        const unlocked = this.sim.unlockedConcepts.has(c.id) || this.sim.sandboxMode;
        const div = document.createElement("div");
        div.className = "guide-entry";
        div.innerHTML = `
        <h4>${c.title} ${unlocked ? "" : '<span style="color:#8ec5ff;font-size:11px;font-weight:400;">(Discover in Lab)</span>'}</h4>
        <p>${c.body}</p>
        <p style="margin-top:6px;color:#f2c15a;font-size:12px;">${c.fact}</p>
      `;
        this.guideList.appendChild(div);
      }
      this.guideModal.classList.remove("hidden");
      this.sim.modalPaused = true;
    }
    enqueueConcept(id) {
      if (this.activeConcept === id || this.conceptQueue.includes(id)) return;
      this.conceptQueue.push(id);
      if (!this.activeConcept) {
        this.showNextConcept();
      }
    }
    showNextConcept() {
      const next = this.conceptQueue.shift() ?? null;
      this.activeConcept = next;
      if (!next) {
        this.conceptModal.classList.add("hidden");
        this.sim.modalPaused = !this.guideModal.classList.contains("hidden");
        return;
      }
      const entry = CONCEPTS[next];
      this.conceptTag.textContent = `New Discovery \u2022 ${entry.tag}`;
      this.conceptTitle.textContent = entry.title;
      this.conceptBody.textContent = entry.body;
      this.conceptFact.innerHTML = `<strong>${entry.fact.split(":")[0]}:</strong>${entry.fact.slice(entry.fact.indexOf(":") + 1)}`;
      this.conceptModal.classList.remove("hidden");
      this.sim.modalPaused = true;
      this.sound.playConceptChime();
    }
    dismissConceptModal() {
      this.showNextConcept();
    }
    isModalOpen() {
      return !this.conceptModal.classList.contains("hidden") || !this.guideModal.classList.contains("hidden");
    }
    showToast(message) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.add("visible");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
        this.toastTimeout = null;
      }, 3600);
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.sound.isMuted() ? "Muted" : "SFX On";
    }
    renderMoonDock() {
      this.moonDock.innerHTML = "";
      for (const def of MOON_CATALOG) {
        const moon = this.sim.moons[def.id];
        const unlocked = this.sim.isMoonUnlocked(def.id);
        const selected = this.sim.selectedMoon === def.id;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `moon-card${selected ? " selected" : ""}${moon.placed ? " placed" : ""}${unlocked ? "" : " locked"}`;
        btn.disabled = !unlocked;
        btn.setAttribute("data-moon", def.id);
        const statusText = !unlocked ? `Unlocks Step ${def.unlockStep}` : moon.placed ? `${def.specialty} \u2022 Active` : `${def.specialty} \u2022 Place`;
        btn.innerHTML = `
        <span class="moon-dot" style="background: radial-gradient(circle at 35% 35%, #ffffff, ${def.color} 55%, ${def.glowColor});"></span>
        <span class="moon-info">
          <span class="moon-name">${def.name} <span style="font-weight:400;font-size:11px;color:#c9c3b8;">${def.diameterKm}km</span></span>
          <span class="moon-sub">${statusText}</span>
        </span>
      `;
        btn.addEventListener("click", () => {
          if (!unlocked) return;
          this.sound.unlockAndStartBgm();
          this.sound.playUiClick();
          this.sim.selectedMoon = def.id;
          this.renderMoonDock();
        });
        this.moonDock.appendChild(btn);
      }
    }
    refreshHud() {
      const step = MISSION_STEPS[Math.min(MISSION_STEPS.length - 1, Math.max(0, this.sim.missionStep - 1))];
      this.missionStepTag.textContent = step.title;
      this.missionText.textContent = this.isTouch ? step.instructionTouch : step.instructionDesktop;
      this.btnAgeTool.classList.toggle("pulse-attention", this.sim.missionStep === 4 && this.agePanel.classList.contains("hidden"));
      this.btnDustBurst.classList.toggle("hidden", this.sim.missionStep < 4 && !this.sim.sandboxMode);
      this.refreshTelemetry();
    }
    refreshTelemetry() {
      const t = this.sim.getTelemetry();
      this.telWave.textContent = `${t.waveHeightKm.toFixed(1)} km`;
      this.telDust.textContent = `${Math.round(t.dustPct)}%`;
      this.telAge.textContent = `${t.estimatedAgeMyr} Myr`;
      this.telScore.textContent = `${this.sim.score}`;
      this.btnTriggerRipple.classList.toggle("hidden", t.readyRippleMoonId === null);
      if (!this.agePanel.classList.contains("hidden")) {
        this.estIcePct.textContent = `${Math.round(t.icePurityPct)}%`;
        this.estDustVal.textContent = `${t.dustPct.toFixed(1)}%`;
        this.estDustBar.style.width = `${Math.min(100, Math.max(2, t.dustPct))}%`;
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    highScore: 0,
    bestMissionStep: 1
  };
  async function bootstrap() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 400))
      ]);
    }
    const canvas = document.getElementById("game-canvas");
    if (!canvas) throw new Error("Missing #game-canvas");
    const sound = new SoundEngine();
    sound.preload();
    const sim = new RingSimulation();
    const renderer = new RingRenderer(canvas);
    const ui = new UIController(sim, sound);
    try {
      const saved = await loadState("saturn_ring_sculptor_v1", DEFAULT_SAVE);
      if (saved && typeof saved === "object") {
        sim.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
      }
    } catch {
    }
    const unsubscribeAutoSave = registerAutoSave(
      () => ({
        saturn_ring_sculptor_v1: {
          highScore: Math.max(sim.highScore, sim.score),
          bestMissionStep: sim.missionStep
        }
      }),
      { intervalMs: 15e3 }
    );
    sim.on("missionAdvanced", () => {
      saveState("saturn_ring_sculptor_v1", {
        highScore: Math.max(sim.highScore, sim.score),
        bestMissionStep: sim.missionStep
      }).catch(() => {
      });
    });
    let activePointerId = null;
    let draggingMoon = null;
    const findMoonNear = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      let best = null;
      let bestDist = 30;
      for (const def of MOON_CATALOG) {
        const m = sim.moons[def.id];
        if (!m.placed) continue;
        const pos = renderer.polarToScreen(m.r, m.theta);
        const d = Math.hypot(px - pos.x, py - pos.y);
        if (d < bestDist) {
          bestDist = d;
          best = def.id;
        }
      }
      return best;
    };
    canvas.addEventListener("pointerdown", (ev) => {
      if (sim.screen !== "playing" || ui.isModalOpen()) return;
      sound.unlockAndStartBgm();
      const hitMoon = findMoonNear(ev.clientX, ev.clientY);
      activePointerId = ev.pointerId;
      canvas.setPointerCapture?.(ev.pointerId);
      if (hitMoon) {
        sim.selectedMoon = hitMoon;
        draggingMoon = hitMoon;
        renderer.draggingMoonId = hitMoon;
        ui.renderMoonDock();
        return;
      }
      const { r, theta } = renderer.screenToPolar(ev.clientX, ev.clientY);
      if (r >= 0.28 && r <= 0.96) {
        const placed = sim.placeMoonAt(sim.selectedMoon, r, theta, false);
        if (placed) {
          draggingMoon = sim.selectedMoon;
          renderer.draggingMoonId = sim.selectedMoon;
        }
      }
    });
    canvas.addEventListener("pointermove", (ev) => {
      if (sim.screen !== "playing") return;
      const { r, theta } = renderer.screenToPolar(ev.clientX, ev.clientY);
      let hovered = null;
      for (const gap of RING_GAPS) {
        if (r >= gap.innerR - 0.015 && r <= gap.outerR + 0.015) {
          hovered = gap.id;
          break;
        }
      }
      renderer.hoveredGapId = hovered;
      if (draggingMoon && activePointerId === ev.pointerId) {
        sim.placeMoonAt(draggingMoon, r, theta, true);
      }
    });
    const endDrag = (ev) => {
      if (activePointerId !== ev.pointerId) return;
      activePointerId = null;
      draggingMoon = null;
      renderer.draggingMoonId = null;
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    window.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && ui.isModalOpen()) {
        ui.dismissConceptModal();
        return;
      }
      if (sim.screen !== "playing") {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          sound.unlockAndStartBgm();
          ui.startGame(false);
        }
        return;
      }
      if (ev.key === "1" && sim.isMoonUnlocked("pan")) {
        sim.selectedMoon = "pan";
        ui.renderMoonDock();
      } else if (ev.key === "2" && sim.isMoonUnlocked("daphnis")) {
        sim.selectedMoon = "daphnis";
        ui.renderMoonDock();
      } else if (ev.key === "3" && sim.isMoonUnlocked("prometheus")) {
        sim.selectedMoon = "prometheus";
        ui.renderMoonDock();
      } else if (ev.key === " " && !ui.isModalOpen()) {
        ev.preventDefault();
        sim.triggerResonance();
      } else if (ev.key.toLowerCase() === "m") {
        sound.toggleMute();
      } else if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
        const m = sim.moons[sim.selectedMoon];
        if (m.placed) {
          const delta = ev.key === "ArrowUp" ? 8e-3 : -8e-3;
          sim.placeMoonAt(sim.selectedMoon, m.r + delta, m.theta, true);
        }
      }
    });
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    const syncGameState = () => {
      const tel = sim.getTelemetry();
      const placedCount = Object.values(sim.moons).filter((m) => m.placed).length;
      window.game.state.screen = sim.screen;
      window.game.state.score = sim.score;
      window.game.state.lives = 3;
      window.game.state.player.selectedMoon = sim.selectedMoon;
      window.game.state.player.placedMoons = placedCount;
      window.game.state.player.ripplesTriggered = sim.ripplesTriggered;
      window.game.state.player.calibrations = sim.calibrationsCompleted;
      window.game.state.missionStep = sim.missionStep;
      window.game.state.sandboxMode = sim.sandboxMode;
      window.game.state.dustPct = tel.dustPct;
      window.game.state.estimatedAgeMyr = tel.estimatedAgeMyr;
      window.game.state.waveHeightKm = tel.waveHeightKm;
    };
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        player: {
          selectedMoon: "pan",
          placedMoons: 0,
          ripplesTriggered: 0,
          calibrations: 0
        },
        missionStep: 1,
        sandboxMode: false,
        dustPct: 18,
        estimatedAgeMyr: 216,
        waveHeightKm: 0
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        renderer.render(sim);
        ui.refreshTelemetry();
        syncGameState();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      placeMoonAt(id, r, theta) {
        const ok = sim.placeMoonAt(id, r, theta, false);
        syncGameState();
        return ok;
      },
      triggerResonance(id) {
        const ok = sim.triggerResonance(id);
        syncGameState();
        return ok;
      },
      calibrateAge(myr) {
        const res = sim.calibrateAge(myr);
        syncGameState();
        return { ok: res.ok, expectedMyr: res.expectedMyr };
      }
    };
    let lastTs = performance.now();
    let hudTimer = 0;
    const frame = (ts) => {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - lastTs) / 1e3));
      lastTs = ts;
      if (sim.screen === "playing" && navigator.getGamepads) {
        const pads = navigator.getGamepads();
        const pad = pads?.[0];
        if (pad) {
          const m = sim.moons[sim.selectedMoon];
          if (m.placed && Math.abs(pad.axes[1]) > 0.25) {
            sim.placeMoonAt(sim.selectedMoon, m.r - pad.axes[1] * 0.08 * dt, m.theta, true);
          }
          if (pad.buttons[0]?.pressed) {
            sim.triggerResonance();
          }
        }
      }
      sim.step(dt);
      renderer.render(sim);
      hudTimer += dt;
      if (hudTimer >= 0.15) {
        hudTimer = 0;
        ui.refreshTelemetry();
        syncGameState();
      }
      requestAnimationFrame(frame);
    };
    syncGameState();
    requestAnimationFrame(frame);
    window.addEventListener("beforeunload", () => {
      window.removeEventListener("resize", onResize);
      unsubscribeAutoSave();
      sound.dispose();
    });
  }
  bootstrap().catch((err) => {
    console.error("Failed to start Saturn Ring Sculptor:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzYXR1cm5fcmluZ19zY3VscHRvcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vc2F0dXJuX2FtYmllbnQubXAzJyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIHByZWxvYWQgZmFpbHVyZXMgaW4gaGVhZGxlc3Mvb2ZmbGluZSBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eEFuZE91dCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2NjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDk5MCwgbm93ICsgMC4wNik7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjA4KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDkpO1xuICB9XG5cbiAgcHVibGljIHBsYXlNb29uUGxhY2UocGl0Y2hGYWN0b3IgPSAxKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcblxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDQ1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxICogcGl0Y2hGYWN0b3IsIHQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2IC8gKGlkeCAqIDAuMzUgKyAxKSwgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgdCArIDAuNDIpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNDUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlUZW5zaW9uUHVsc2UodGVuc2lvbjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBiYXNlRnJlcSA9IDI2MCArIHRlbnNpb24gKiAyMjA7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuMTgsIG5vdyArIDAuMTgpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNyArIHRlbnNpb24gKiAwLjA2LCBub3cgKyAwLjAzKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMjIpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yNCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJlc29uYW5jZVJpcHBsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIEx1c2ggY2VsZXN0aWFsIGdvbGRlbiBoYXJwICYgYmVsbCBzd2VlcFxuICAgIGNvbnN0IGNob3JkID0gWzI5My42NiwgNDQwLjAsIDU1NC4zNywgNjU5LjI1LCA4ODAuMCwgMTE3NC42Nl07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaWR4ICUgMiA9PT0gMCA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAxLjAxNSwgdCArIDAuODUpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE1LCB0ICsgMC4wMjUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMS4wNSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMS4xKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29uY2VwdENoaW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgWzU4Ny4zMywgODgwLjBdLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDc7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEyLCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyAwLjM2KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjM4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2FsaWJyYXRlU3VjY2VzcygpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNV0uZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNTU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgdCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMC42KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjY1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiZXhwb3J0IHR5cGUgU2NyZWVuU3RhdGUgPSAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJztcblxuZXhwb3J0IHR5cGUgTW9vbklkID0gJ3BhbicgfCAnZGFwaG5pcycgfCAncHJvbWV0aGV1cyc7XG5cbmV4cG9ydCB0eXBlIENvbmNlcHRJZCA9XG4gIHwgJ3NoZXBoZXJkX21vb25zJ1xuICB8ICdlbmNrZV9rZWVsZXJfZ2FwcydcbiAgfCAndmVydGljYWxfaWNlX3dhdmVzJ1xuICB8ICdyZXNvbmFuY2VfcmlwcGxlcydcbiAgfCAnbWljcm9tZXRlb3JpdGVfZHVzdCdcbiAgfCAnc3Bva2VzX3Byb3BlbGxlcnMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJpbmdCYW5kQ29uZmlnIHtcbiAgaWQ6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBpbm5lclI6IG51bWJlcjtcbiAgb3V0ZXJSOiBudW1iZXI7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xuICBpdm9yeVRpbnQ6IHN0cmluZztcbiAgcGFydGljbGVEZW5zaXR5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FwQ29uZmlnIHtcbiAgaWQ6ICdlbmNrZScgfCAna2VlbGVyJyB8ICdmX2VkZ2UnO1xuICBuYW1lOiBzdHJpbmc7XG4gIGlubmVyUjogbnVtYmVyO1xuICBvdXRlclI6IG51bWJlcjtcbiAgY2VudGVyUjogbnVtYmVyO1xuICByZWFsV2lkdGhLbTogbnVtYmVyO1xuICBpZGVhbE1vb246IE1vb25JZDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNb29uRGVmaW5pdGlvbiB7XG4gIGlkOiBNb29uSWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgZGlhbWV0ZXJLbTogbnVtYmVyO1xuICBzcGVjaWFsdHk6IHN0cmluZztcbiAgdGFyZ2V0R2FwOiAnZW5ja2UnIHwgJ2tlZWxlcicgfCAnZl9lZGdlJztcbiAgY29sb3I6IHN0cmluZztcbiAgZ2xvd0NvbG9yOiBzdHJpbmc7XG4gIHdha2VTdHJlbmd0aDogbnVtYmVyO1xuICB0ZW5zaW9uUmF0ZTogbnVtYmVyO1xuICB1bmxvY2tTdGVwOiBudW1iZXI7XG4gIHNob3J0Qmx1cmI6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTaGVwaGVyZE1vb24ge1xuICBpZDogTW9vbklkO1xuICBwbGFjZWQ6IGJvb2xlYW47XG4gIHI6IG51bWJlcjsgICAgICAgICAgIC8vIE5vcm1hbGl6ZWQgb3JiaXRhbCByYWRpdXMgKDAuLjEpXG4gIHRoZXRhOiBudW1iZXI7ICAgICAgIC8vIEFuZ2xlIGluIHJhZGlhbnNcbiAgb21lZ2E6IG51bWJlcjsgICAgICAgLy8gQW5ndWxhciB2ZWxvY2l0eSAocmFkL3MpXG4gIHRlbnNpb246IG51bWJlcjsgICAgIC8vIDAuLjEgZ3Jhdml0YXRpb25hbCBlZGdlIHRlbnNpb25cbiAgZWRnZVByb3hpbWl0eTogbnVtYmVyOyAvLyAwLi4xIGhvdyBjbG9zZSB0byBhIHJpbmcgZWRnZVxuICBuZWFyZXN0RWRnZVI6IG51bWJlcjtcbiAgd2F2ZUhlaWdodEttOiBudW1iZXI7IC8vIExpdmUgY29tcHV0ZWQgdmVydGljYWwgaWNlLXdhdmUgaGVpZ2h0ICgwLi4yLjgga20pXG4gIHJpZGdlUHVsc2VQaGFzZTogbnVtYmVyO1xuICByaXBwbGVDb29sZG93bjogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEljZUJvdWxkZXIge1xuICByOiBudW1iZXI7XG4gIHRoZXRhOiBudW1iZXI7XG4gIG9tZWdhOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYmFzZUJyaWdodG5lc3M6IG51bWJlcjtcbiAgcmluZ1pvbmU6ICdDJyB8ICdCJyB8ICdBJyB8ICdGJztcbiAgc2hpbW1lclBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVzb25hbmNlUmlwcGxlIHtcbiAgaWQ6IG51bWJlcjtcbiAgb3JpZ2luUjogbnVtYmVyO1xuICBvcmlnaW5UaGV0YTogbnVtYmVyO1xuICBpbm5lcldhdmVSOiBudW1iZXI7XG4gIG91dGVyV2F2ZVI6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xuICBzdHJlbmd0aDogbnVtYmVyO1xuICBkdXN0Q2xlYXJlZENvdW50OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmluZ1Nwb2tlIHtcbiAgdGhldGE6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmluZ1Byb3BlbGxlciB7XG4gIHI6IG51bWJlcjtcbiAgdGhldGE6IG51bWJlcjtcbiAgb21lZ2E6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENvbmNlcHRFbnRyeSB7XG4gIGlkOiBDb25jZXB0SWQ7XG4gIHRhZzogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIGZhY3Q6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNaXNzaW9uU3RlcCB7XG4gIHN0ZXA6IG51bWJlcjtcbiAgdGl0bGU6IHN0cmluZztcbiAgaW5zdHJ1Y3Rpb25EZXNrdG9wOiBzdHJpbmc7XG4gIGluc3RydWN0aW9uVG91Y2g6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTaW1UZWxlbWV0cnkge1xuICB3YXZlSGVpZ2h0S206IG51bWJlcjtcbiAgZHVzdFBjdDogbnVtYmVyO1xuICBpY2VQdXJpdHlQY3Q6IG51bWJlcjtcbiAgZXN0aW1hdGVkQWdlTXlyOiBudW1iZXI7XG4gIHBlYWtUZW5zaW9uOiBudW1iZXI7XG4gIHJlYWR5UmlwcGxlTW9vbklkOiBNb29uSWQgfCBudWxsO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogU2NyZWVuU3RhdGU7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBsaXZlczogbnVtYmVyO1xuICAgIHBsYXllcjoge1xuICAgICAgc2VsZWN0ZWRNb29uOiBNb29uSWQ7XG4gICAgICBwbGFjZWRNb29uczogbnVtYmVyO1xuICAgICAgcmlwcGxlc1RyaWdnZXJlZDogbnVtYmVyO1xuICAgICAgY2FsaWJyYXRpb25zOiBudW1iZXI7XG4gICAgfTtcbiAgICBtaXNzaW9uU3RlcDogbnVtYmVyO1xuICAgIHNhbmRib3hNb2RlOiBib29sZWFuO1xuICAgIGR1c3RQY3Q6IG51bWJlcjtcbiAgICBlc3RpbWF0ZWRBZ2VNeXI6IG51bWJlcjtcbiAgICB3YXZlSGVpZ2h0S206IG51bWJlcjtcbiAgfTtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBwbGFjZU1vb25BdChpZDogTW9vbklkLCByOiBudW1iZXIsIHRoZXRhOiBudW1iZXIpOiBib29sZWFuO1xuICB0cmlnZ2VyUmVzb25hbmNlKGlkPzogTW9vbklkKTogYm9vbGVhbjtcbiAgY2FsaWJyYXRlQWdlKG15cjogbnVtYmVyKTogeyBvazogYm9vbGVhbjsgZXhwZWN0ZWRNeXI6IG51bWJlciB9O1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBTQVRVUk5fUkFESVVTID0gMC4yMztcblxuZXhwb3J0IGNvbnN0IFJJTkdfQkFORFM6IFJpbmdCYW5kQ29uZmlnW10gPSBbXG4gIHsgaWQ6ICdDJywgbmFtZTogJ0MgUmluZycsIGlubmVyUjogMC4yOCwgb3V0ZXJSOiAwLjM3LCBiYXNlQWxwaGE6IDAuMjgsIGl2b3J5VGludDogJyNjZmM3YmMnLCBwYXJ0aWNsZURlbnNpdHk6IDAuMTQgfSxcbiAgeyBpZDogJ0InLCBuYW1lOiAnQiBSaW5nJywgaW5uZXJSOiAwLjM3LCBvdXRlclI6IDAuNTYsIGJhc2VBbHBoYTogMC44MiwgaXZvcnlUaW50OiAnI2Y3ZjBkYycsIHBhcnRpY2xlRGVuc2l0eTogMC40MCB9LFxuICB7IGlkOiAnQV9pbm5lcicsIG5hbWU6ICdBIFJpbmcgKElubmVyKScsIGlubmVyUjogMC42MDUsIG91dGVyUjogMC43MjQsIGJhc2VBbHBoYTogMC42OCwgaXZvcnlUaW50OiAnI2VmZTVjZCcsIHBhcnRpY2xlRGVuc2l0eTogMC4yMiB9LFxuICB7IGlkOiAnQV9taWQnLCBuYW1lOiAnQSBSaW5nIChPdXRlciknLCBpbm5lclI6IDAuNzY4LCBvdXRlclI6IDAuODIyLCBiYXNlQWxwaGE6IDAuNjQsIGl2b3J5VGludDogJyNlY2UwYzQnLCBwYXJ0aWNsZURlbnNpdHk6IDAuMTIgfSxcbiAgeyBpZDogJ0FfcmltJywgbmFtZTogJ0EgUmluZyBSaW0nLCBpbm5lclI6IDAuODUwLCBvdXRlclI6IDAuODcwLCBiYXNlQWxwaGE6IDAuNTYsIGl2b3J5VGludDogJyNmNGVhZDInLCBwYXJ0aWNsZURlbnNpdHk6IDAuMDUgfSxcbiAgeyBpZDogJ0YnLCBuYW1lOiAnRiBSaW5nJywgaW5uZXJSOiAwLjkwMiwgb3V0ZXJSOiAwLjkyMiwgYmFzZUFscGhhOiAwLjUyLCBpdm9yeVRpbnQ6ICcjZmZlOGFkJywgcGFydGljbGVEZW5zaXR5OiAwLjA3IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUklOR19HQVBTOiBHYXBDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnZW5ja2UnLFxuICAgIG5hbWU6ICdFbmNrZSBHYXAnLFxuICAgIGlubmVyUjogMC43MjQsXG4gICAgb3V0ZXJSOiAwLjc2OCxcbiAgICBjZW50ZXJSOiAwLjc0NixcbiAgICByZWFsV2lkdGhLbTogMzI1LFxuICAgIGlkZWFsTW9vbjogJ3BhbicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2tlZWxlcicsXG4gICAgbmFtZTogJ0tlZWxlciBHYXAnLFxuICAgIGlubmVyUjogMC44MjIsXG4gICAgb3V0ZXJSOiAwLjg1MCxcbiAgICBjZW50ZXJSOiAwLjgzNixcbiAgICByZWFsV2lkdGhLbTogNDIsXG4gICAgaWRlYWxNb29uOiAnZGFwaG5pcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZfZWRnZScsXG4gICAgbmFtZTogJ0YgUmluZyBDb3JyaWRvcicsXG4gICAgaW5uZXJSOiAwLjg3MixcbiAgICBvdXRlclI6IDAuOTAyLFxuICAgIGNlbnRlclI6IDAuODg3LFxuICAgIHJlYWxXaWR0aEttOiA1MDAsXG4gICAgaWRlYWxNb29uOiAncHJvbWV0aGV1cycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTU9PTl9DQVRBTE9HOiBNb29uRGVmaW5pdGlvbltdID0gW1xuICB7XG4gICAgaWQ6ICdwYW4nLFxuICAgIG5hbWU6ICdQYW4nLFxuICAgIGRpYW1ldGVyS206IDM1LFxuICAgIHNwZWNpYWx0eTogJ0VuY2tlIEdhcCcsXG4gICAgdGFyZ2V0R2FwOiAnZW5ja2UnLFxuICAgIGNvbG9yOiAnI2ZmZjZkNicsXG4gICAgZ2xvd0NvbG9yOiAnI2YyYzE1YScsXG4gICAgd2FrZVN0cmVuZ3RoOiAxLjAsXG4gICAgdGVuc2lvblJhdGU6IDAuMzQsXG4gICAgdW5sb2NrU3RlcDogMSxcbiAgICBzaG9ydEJsdXJiOiAnU2N1bHB0cyBjcmlzcCB3YXZlIHdha2VzIGluc2lkZSB0aGUgRW5ja2UgR2FwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RhcGhuaXMnLFxuICAgIG5hbWU6ICdEYXBobmlzJyxcbiAgICBkaWFtZXRlckttOiA4LFxuICAgIHNwZWNpYWx0eTogJ0tlZWxlciBHYXAnLFxuICAgIHRhcmdldEdhcDogJ2tlZWxlcicsXG4gICAgY29sb3I6ICcjZGZmMmZmJyxcbiAgICBnbG93Q29sb3I6ICcjOGVjNWZmJyxcbiAgICB3YWtlU3RyZW5ndGg6IDEuMzUsXG4gICAgdGVuc2lvblJhdGU6IDAuNDIsXG4gICAgdW5sb2NrU3RlcDogMixcbiAgICBzaG9ydEJsdXJiOiAnTGlmdHMgdG93ZXJpbmcgdmVydGljYWwgaWNlIHdhdmVzIGFsb25nIHRoZSBLZWVsZXIgR2FwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Byb21ldGhldXMnLFxuICAgIG5hbWU6ICdQcm9tZXRoZXVzJyxcbiAgICBkaWFtZXRlckttOiA4NixcbiAgICBzcGVjaWFsdHk6ICdGIFJpbmcgRWRnZScsXG4gICAgdGFyZ2V0R2FwOiAnZl9lZGdlJyxcbiAgICBjb2xvcjogJyNmZmUwYjUnLFxuICAgIGdsb3dDb2xvcjogJyNmZmJlNmInLFxuICAgIHdha2VTdHJlbmd0aDogMS4yLFxuICAgIHRlbnNpb25SYXRlOiAwLjUwLFxuICAgIHVubG9ja1N0ZXA6IDMsXG4gICAgc2hvcnRCbHVyYjogJ0hlcmRzIHRoZSBicmFpZGVkIEYgUmluZyBhbmQgY2hhcmdlcyBnb2xkZW4gcmlwcGxlcyBmYXN0LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTl9TVEVQUzogTWlzc2lvblN0ZXBbXSA9IFtcbiAge1xuICAgIHN0ZXA6IDEsXG4gICAgdGl0bGU6ICdNaXNzaW9uIDEgb2YgNCBcdTIwMjIgU2N1bHB0IHRoZSBFbmNrZSBHYXAnLFxuICAgIGluc3RydWN0aW9uRGVza3RvcDogJ1NlbGVjdCBQYW4gYmVsb3cgYW5kIGNsaWNrIGluc2lkZSB0aGUgaGlnaGxpZ2h0ZWQgRW5ja2UgR2FwIHRvIGNhcnZlIGEgcmlwcGxpbmcgaWNlLXdhdmUgd2FrZS4nLFxuICAgIGluc3RydWN0aW9uVG91Y2g6ICdUYXAgUGFuIGJlbG93LCB0aGVuIHRhcCBpbnNpZGUgdGhlIGdsb3dpbmcgRW5ja2UgR2FwIHRvIGNhcnZlIGFuIGljZS13YXZlIHdha2UuJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDIsXG4gICAgdGl0bGU6ICdNaXNzaW9uIDIgb2YgNCBcdTIwMjIgU2N1bHB0IHRoZSBLZWVsZXIgR2FwJyxcbiAgICBpbnN0cnVjdGlvbkRlc2t0b3A6ICdTZWxlY3QgRGFwaG5pcyBiZWxvdyBhbmQgY2xpY2sgaW5zaWRlIHRoZSBvdXRlciBLZWVsZXIgR2FwIHRvIGxpZnQgdG93ZXJpbmcgdmVydGljYWwgaWNlIHdhdmVzLicsXG4gICAgaW5zdHJ1Y3Rpb25Ub3VjaDogJ1RhcCBEYXBobmlzIGJlbG93LCB0aGVuIHRhcCBpbnNpZGUgdGhlIGdsb3dpbmcgS2VlbGVyIEdhcCB0byBsaWZ0IHZlcnRpY2FsIGljZSB3YXZlcy4nLFxuICB9LFxuICB7XG4gICAgc3RlcDogMyxcbiAgICB0aXRsZTogJ01pc3Npb24gMyBvZiA0IFx1MjAyMiBHb2xkZW4gUmVzb25hbmNlIFJpcHBsZScsXG4gICAgaW5zdHJ1Y3Rpb25EZXNrdG9wOiAnRHJhZyBQYW4gb3IgRGFwaG5pcyBjbG9zZXIgdG8gYSBnYXAgZWRnZSB1bnRpbCB0aGUgcmlkZ2UgZ2xvd3MgZ29sZCwgcmVsZWFzaW5nIGEgUmVzb25hbmNlIFJpcHBsZSB0byBjbGVhciBkdXN0IScsXG4gICAgaW5zdHJ1Y3Rpb25Ub3VjaDogJ0RyYWcgUGFuIG9yIERhcGhuaXMgbmVhciBhIGdhcCBlZGdlIHVudGlsIHRoZSByaWRnZSBnbG93cyBnb2xkIGFuZCByZWxlYXNlcyBhIFJlc29uYW5jZSBSaXBwbGUhJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDQsXG4gICAgdGl0bGU6ICdNaXNzaW9uIDQgb2YgNCBcdTIwMjIgRXN0aW1hdGUgUmluZyBBZ2UnLFxuICAgIGluc3RydWN0aW9uRGVza3RvcDogJ09wZW4gdGhlIFJpbmcgQWdlIExhYiAodG9wLXJpZ2h0KSB0byBtZWFzdXJlIG1pY3JvbWV0ZW9yaXRlIGR1c3QgZGFya2VuaW5nIGFuZCBjYWxpYnJhdGUgU2F0dXJuXFwncyByaW5nIGFnZS4nLFxuICAgIGluc3RydWN0aW9uVG91Y2g6ICdUYXAgUmluZyBBZ2UgTGFiICh0b3AtcmlnaHQpIHRvIG1lYXN1cmUgZHVzdCBkYXJrZW5pbmcgYW5kIGNhbGlicmF0ZSBTYXR1cm5cXCdzIHJpbmcgYWdlLicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiA1LFxuICAgIHRpdGxlOiAnTWFzdGVyIFJpbmcgU2N1bHB0b3IgXHUyMDIyIEZyZWUtU2N1bHB0IExhYicsXG4gICAgaW5zdHJ1Y3Rpb25EZXNrdG9wOiAnQWxsIG1pc3Npb25zIGNvbXBsZXRlISBQbGFjZSBQcm9tZXRoZXVzLCBkcmFnIG1vb25zIHRvIHNjdWxwdCBnaWFudCBnb2xkZW4gcmlwcGxlcywgb3IgYWRkIGR1c3Qgc2hvd2VycyB0byBleHBlcmltZW50LicsXG4gICAgaW5zdHJ1Y3Rpb25Ub3VjaDogJ0FsbCBtaXNzaW9ucyBjb21wbGV0ZSEgUGxhY2UgUHJvbWV0aGV1cywgc2N1bHB0IGdvbGRlbiByaXBwbGVzLCBvciB0ZXN0IGR1c3Qgc2hvd2VycyBpbiBGcmVlLVNjdWxwdCBMYWIuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdEVudHJ5PiA9IHtcbiAgc2hlcGhlcmRfbW9vbnM6IHtcbiAgICBpZDogJ3NoZXBoZXJkX21vb25zJyxcbiAgICB0YWc6ICdPcmJpdGFsIER5bmFtaWNzJyxcbiAgICB0aXRsZTogJ1NoZXBoZXJkIE1vb25zJyxcbiAgICBib2R5OiAnU2hlcGhlcmQgbW9vbnMgYXJlIHRpbnkgaWN5IG1vb25zIHRoYXQgb3JiaXQgcmlnaHQgaW5zaWRlIG9yIGJlc2lkZSBTYXR1cm5cXCdzIHJpbmdzLiBMaWtlIHNoZWVwZG9ncyBoZXJkaW5nIGEgZmxvY2ssIHRoZWlyIGdyYXZpdHkgbnVkZ2VzIHN0cmF5IGljZSBib3VsZGVycyBiYWNrIGludG8gbmVhdCBsYW5lcyBhbmQga2VlcHMgcmluZyBlZGdlcyByYXpvci1zaGFycC4nLFxuICAgIGZhY3Q6ICdSZWFsIFNhdHVybiBGYWN0OiBQYW4gaXMgb25seSBhYm91dCAzNSBrbSB3aWRlIGFuZCBoYXMgYSBmbGF0IGVxdWF0b3JpYWwgcmlkZ2UgbWFkZSBvZiByaW5nIGljZSBpdCBzd2VwdCB1cCwgbWFraW5nIGl0IGxvb2sgbGlrZSBhIGNvc21pYyByYXZpb2xpIScsXG4gIH0sXG4gIGVuY2tlX2tlZWxlcl9nYXBzOiB7XG4gICAgaWQ6ICdlbmNrZV9rZWVsZXJfZ2FwcycsXG4gICAgdGFnOiAnUmluZyBBcmNoaXRlY3R1cmUnLFxuICAgIHRpdGxlOiAnRW5ja2UgJiBLZWVsZXIgR2FwcycsXG4gICAgYm9keTogJ1RoZSBFbmNrZSBHYXAgKDMyNSBrbSB3aWRlKSBhbmQgS2VlbGVyIEdhcCAoNDIga20gd2lkZSkgYXJlIGNsZWFyIGNpcmN1bGFyIGxhbmVzIGNhcnZlZCBpbnNpZGUgU2F0dXJuXFwncyBvdXRlciBBIFJpbmcuIFdpdGhvdXQgdGlueSBzaGVwaGVyZCBtb29ucyBvcmJpdGluZyBpbnNpZGUgdGhlbSwgbmVhcmJ5IGljZSBib3VsZGVycyB3b3VsZCBzbG93bHkgZHJpZnQgYmFjayBpbiBhbmQgZXJhc2UgdGhlIGdhcHMuJyxcbiAgICBmYWN0OiAnUmVhbCBTYXR1cm4gRmFjdDogU2F0dXJuXFwncyBtYWluIHJpbmdzIHNwYW4gMjgyLDAwMCBrbSBhY3Jvc3NcdTIwMTRhbG1vc3QgdGhlIGRpc3RhbmNlIGZyb20gRWFydGggdG8gdGhlIE1vb25cdTIwMTR5ZXQgYXJlIHR5cGljYWxseSBvbmx5IDEwIG1ldGVycyB0aGljayEnLFxuICB9LFxuICB2ZXJ0aWNhbF9pY2Vfd2F2ZXM6IHtcbiAgICBpZDogJ3ZlcnRpY2FsX2ljZV93YXZlcycsXG4gICAgdGFnOiAnR3Jhdml0eSBXYXZlcycsXG4gICAgdGl0bGU6ICdWZXJ0aWNhbCBJY2UtV2F2ZSBXYWtlcycsXG4gICAgYm9keTogJ0JlY2F1c2UgaW5uZXIgcmluZyBib3VsZGVycyBvcmJpdCBmYXN0ZXIgdGhhbiBvdXRlciBvbmVzLCBhIHNoZXBoZXJkIG1vb25cXCdzIGdyYXZpdHkgcHVsbHMgcGFzc2luZyBpY2UgaW50byByZXBlYXRpbmcgc2NhbGxvcGVkIHdhdmVzIGFsb25nIGJvdGggZ2FwIHdhbGxzLiBUaWx0ZWQgbW9vbnMgbGlrZSBEYXBobmlzIGV2ZW4gbGlmdCB0aGUgZmxhdCAxMC1tZXRlciByaW5nIHZlcnRpY2FsbHkgaW50byB0b3dlcmluZyBpY3kgbW91bnRhaW5zIScsXG4gICAgZmFjdDogJ1JlYWwgU2F0dXJuIEZhY3Q6IERhcGhuaXMgaXMgb25seSA4IGttIHdpZGUsIHlldCBpdHMgZ3Jhdml0eSBsaWZ0cyB2ZXJ0aWNhbCBpY2Ugd2F2ZXMgdXAgdG8gMi41IGtpbG9tZXRlcnMgdGFsbFx1MjAxNGNhc3RpbmcgZHJhbWF0aWMgc2hhZG93cyBhY3Jvc3MgdGhlIHJpbmdzIScsXG4gIH0sXG4gIHJlc29uYW5jZV9yaXBwbGVzOiB7XG4gICAgaWQ6ICdyZXNvbmFuY2VfcmlwcGxlcycsXG4gICAgdGFnOiAnT3JiaXRhbCBSZXNvbmFuY2UnLFxuICAgIHRpdGxlOiAnR29sZGVuIFJlc29uYW5jZSBSaXBwbGVzJyxcbiAgICBib2R5OiAnV2hlbiBhIHNoZXBoZXJkIG1vb24gZHJpZnRzIGNsb3NlIHRvIGEgcmluZyBlZGdlLCBpdHMgcmh5dGhtaWMgZ3Jhdml0YXRpb25hbCB0dWcgYnVpbGRzIHBlYWsgdGVuc2lvbiBpbiBhIHRvd2VyaW5nIHJpZGdlIG9mIGljZSBib3VsZGVycy4gV2hlbiB0aGF0IGVuZXJneSByZWxlYXNlcywgYSBjb25jZW50cmljIHJlc29uYW5jZSB3YXZlIHJpcHBsZXMgb3V0d2FyZCBhY3Jvc3MgdGhlIHJpbmdzLCBqb3N0bGluZyBpY2UgY2h1bmtzIGFuZCBzaGFraW5nIGxvb3NlIGRhcmsgc3VyZmFjZSBkdXN0LicsXG4gICAgZmFjdDogJ1JlYWwgU2F0dXJuIEZhY3Q6IEdyYXZpdGF0aW9uYWwgcmVzb25hbmNlcyBmcm9tIFNhdHVyblxcJ3MgbW9vbnMgY3JlYXRlIHNwaXJhbCBkZW5zaXR5IHdhdmVzIGFuZCBiZW5kaW5nIHdhdmVzIHRoYXQgdHJhdmVsIGZvciBodW5kcmVkcyBvZiBraWxvbWV0ZXJzIHRocm91Z2ggdGhlIHJpbmdzLicsXG4gIH0sXG4gIG1pY3JvbWV0ZW9yaXRlX2R1c3Q6IHtcbiAgICBpZDogJ21pY3JvbWV0ZW9yaXRlX2R1c3QnLFxuICAgIHRhZzogJ1BsYW5ldGFyeSBBZ2UgQ2xvY2snLFxuICAgIHRpdGxlOiAnTWljcm9tZXRlb3JpdGUgRHVzdCAmIFJpbmcgQWdlJyxcbiAgICBib2R5OiAnU2F0dXJuXFwncyByaW5ncyBhcmUgOTklIHB1cmUsIHNwYXJrbGluZyB3YXRlci1pY2Ugc25vd2JhbGxzIGFuZCBib3VsZGVycy4gT3ZlciBtaWxsaW9ucyBvZiB5ZWFycywgZGFyayBzcGFjZSBkdXN0IChtaWNyb21ldGVvcml0ZXMpIHJhaW5zIG9udG8gdGhlIGljZSBhbmQgc2xvd2x5IGRhcmtlbnMgaXQuIEJ5IG1lYXN1cmluZyBob3cgYnJpZ2h0IG9yIGR1c3R5IHRoZSByaW5ncyBhcmUsIGFzdHJvbm9tZXJzIGNhbiBlc3RpbWF0ZSBob3cgb2xkIHRoZXkgYXJlIScsXG4gICAgZmFjdDogJ1JlYWwgU2F0dXJuIEZhY3Q6IE5BU0FcXCdzIENhc3Npbmkgc3BhY2VjcmFmdCBtZWFzdXJlZCBob3cgY2xlYW4gdGhlIHJpbmdzIHN0aWxsIGFyZSBhbmQgZGlzY292ZXJlZCB0aGV5IGFyZSBzdXJwcmlzaW5nbHkgeW91bmdcdTIwMTRsaWtlbHkgb25seSAxMDAgdG8gNDAwIG1pbGxpb24geWVhcnMgb2xkLCBtZWFuaW5nIGRpbm9zYXVycyB3ZXJlIGFscmVhZHkgd2Fsa2luZyBvbiBFYXJ0aCBiZWZvcmUgU2F0dXJuIGdvdCBpdHMgcmluZ3MhJyxcbiAgfSxcbiAgc3Bva2VzX3Byb3BlbGxlcnM6IHtcbiAgICBpZDogJ3Nwb2tlc19wcm9wZWxsZXJzJyxcbiAgICB0YWc6ICdIaWRkZW4gUmluZyBXb25kZXJzJyxcbiAgICB0aXRsZTogJ1Nwb2tlcyAmIFByb3BlbGxlcnMnLFxuICAgIGJvZHk6ICdMb29rIGNsb3NlbHkgYXQgdGhlIEIgUmluZyBhbmQgQSBSaW5nOiBmYWludCByYWRpYWwgc2hhZG93cyBjYWxsZWQgXCJzcG9rZXNcIiBhcmUgY2xvdWRzIG9mIGVsZWN0cmljYWxseSBjaGFyZ2VkIGljZSBkdXN0IGhvdmVyaW5nIGFib3ZlIHRoZSByaW5nIHBsYW5lLCB3aGlsZSB0aW55IFMtc2hhcGVkIFwicHJvcGVsbGVyc1wiIG1hcmsgaGlkZGVuIGJvdWxkZXItc2l6ZWQgbW9vbmxldHMgdG9vIHNtYWxsIHRvIGNhcnZlIGEgZnVsbCBnYXAuJyxcbiAgICBmYWN0OiAnUmVhbCBTYXR1cm4gRmFjdDogU3Bva2VzIGFwcGVhciBhbmQgdmFuaXNoIGluIGp1c3QgYSBmZXcgaG91cnMgYXMgU2F0dXJuXFwncyBtYWduZXRpYyBmaWVsZCBpbnRlcmFjdHMgd2l0aCBzdW5saWdodCBhbmQgdGlueSBpY3kgZHVzdCBncmFpbnMuJyxcbiAgfSxcbn07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIE1PT05fQ0FUQUxPRyxcbiAgUklOR19CQU5EUyxcbiAgUklOR19HQVBTLFxuICBTQVRVUk5fUkFESVVTLFxuICB0eXBlIENvbmNlcHRJZCxcbiAgdHlwZSBJY2VCb3VsZGVyLFxuICB0eXBlIE1vb25JZCxcbiAgdHlwZSBSZXNvbmFuY2VSaXBwbGUsXG4gIHR5cGUgUmluZ1Byb3BlbGxlcixcbiAgdHlwZSBSaW5nU3Bva2UsXG4gIHR5cGUgU2NyZWVuU3RhdGUsXG4gIHR5cGUgU2hlcGhlcmRNb29uLFxuICB0eXBlIFNpbVRlbGVtZXRyeSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgY29uY2VwdFVubG9ja2VkOiAoaWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgbWlzc2lvbkFkdmFuY2VkOiAobmV3U3RlcDogbnVtYmVyKSA9PiB2b2lkO1xuICByaXBwbGVSZWxlYXNlZDogKHJpcHBsZTogUmVzb25hbmNlUmlwcGxlLCBtb29uSWQ6IE1vb25JZCkgPT4gdm9pZDtcbiAgbW9vblBsYWNlZDogKG1vb25JZDogTW9vbklkLCBpblRhcmdldEdhcDogYm9vbGVhbikgPT4gdm9pZDtcbiAgdGVuc2lvblB1bHNlOiAodGVuc2lvbjogbnVtYmVyKSA9PiB2b2lkO1xuICB0b2FzdDogKG1lc3NhZ2U6IHN0cmluZykgPT4gdm9pZDtcbiAgc3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBSSU5HX01JTl9SID0gMC4yODtcbmNvbnN0IFJJTkdfTUFYX1IgPSAwLjkzO1xuZXhwb3J0IGNvbnN0IERVU1RfUkFESUFMID0gMjQ7XG5leHBvcnQgY29uc3QgRFVTVF9BTkdVTEFSID0gNDg7XG5cbmNvbnN0IFJJTkdfRURHRVMgPSBbMC4zNywgMC41NiwgMC42MDUsIDAuNzI0LCAwLjc2OCwgMC44MjIsIDAuODUwLCAwLjg3MCwgMC45MDIsIDAuOTIyXTtcblxuZnVuY3Rpb24gbXVsYmVycnkzMihzZWVkOiBudW1iZXIpOiAoKSA9PiBudW1iZXIge1xuICBsZXQgYSA9IHNlZWQgPj4+IDA7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgYSB8PSAwO1xuICAgIGEgPSAoYSArIDB4NmQyYjc5ZjUpIHwgMDtcbiAgICBsZXQgdCA9IE1hdGguaW11bChhIF4gKGEgPj4+IDE1KSwgMSB8IGEpO1xuICAgIHQgPSAodCArIE1hdGguaW11bCh0IF4gKHQgPj4+IDcpLCA2MSB8IHQpKSBeIHQ7XG4gICAgcmV0dXJuICgodCBeICh0ID4+PiAxNCkpID4+PiAwKSAvIDQyOTQ5NjcyOTY7XG4gIH07XG59XG5cbmV4cG9ydCBjbGFzcyBSaW5nU2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBtb2RhbFBhdXNlZCA9IGZhbHNlO1xuICBwdWJsaWMgc2ltVGltZSA9IDA7XG4gIHB1YmxpYyBzcGVlZE11bHRpcGxpZXIgPSAxO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgaGlnaFNjb3JlID0gMDtcbiAgcHVibGljIG1pc3Npb25TdGVwID0gMTtcbiAgcHVibGljIHNhbmRib3hNb2RlID0gZmFsc2U7XG4gIHB1YmxpYyBzZWxlY3RlZE1vb246IE1vb25JZCA9ICdwYW4nO1xuICBwdWJsaWMgcmlwcGxlc1RyaWdnZXJlZCA9IDA7XG4gIHB1YmxpYyBjYWxpYnJhdGlvbnNDb21wbGV0ZWQgPSAwO1xuXG4gIHB1YmxpYyBtb29uczogUmVjb3JkPE1vb25JZCwgU2hlcGhlcmRNb29uPjtcbiAgcHVibGljIGJvdWxkZXJzOiBJY2VCb3VsZGVyW10gPSBbXTtcbiAgcHVibGljIHJpcHBsZXM6IFJlc29uYW5jZVJpcHBsZVtdID0gW107XG4gIHB1YmxpYyBzcG9rZXM6IFJpbmdTcG9rZVtdID0gW107XG4gIHB1YmxpYyBwcm9wZWxsZXJzOiBSaW5nUHJvcGVsbGVyW10gPSBbXTtcbiAgcHVibGljIGR1c3RHcmlkOiBGbG9hdDMyQXJyYXk7XG4gIHB1YmxpYyB1bmxvY2tlZENvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG5cbiAgcHJpdmF0ZSBuZXh0UmlwcGxlSWQgPSAxO1xuICBwcml2YXRlIHB1bHNlVGltZXIgPSAwO1xuICBwcml2YXRlIHNwb2tlVGltZXIgPSAzLjU7XG4gIHByaXZhdGUgcm5nID0gbXVsYmVycnkzMigxMTU4MjAyNik7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmR1c3RHcmlkID0gbmV3IEZsb2F0MzJBcnJheShEVVNUX1JBRElBTCAqIERVU1RfQU5HVUxBUik7XG4gICAgdGhpcy5tb29ucyA9IHRoaXMuY3JlYXRlSW5pdGlhbE1vb25zKCk7XG4gICAgdGhpcy5pbml0RHVzdCgwLjE4KTtcbiAgICB0aGlzLmluaXRCb3VsZGVycygpO1xuICAgIHRoaXMuaW5pdFByb3BlbGxlcnMoKTtcbiAgICB0aGlzLmluaXRTcG9rZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbE1vb25zKCk6IFJlY29yZDxNb29uSWQsIFNoZXBoZXJkTW9vbj4ge1xuICAgIGNvbnN0IG1ha2UgPSAoaWQ6IE1vb25JZCwgZGVmYXVsdFI6IG51bWJlcik6IFNoZXBoZXJkTW9vbiA9PiAoe1xuICAgICAgaWQsXG4gICAgICBwbGFjZWQ6IGZhbHNlLFxuICAgICAgcjogZGVmYXVsdFIsXG4gICAgICB0aGV0YTogLU1hdGguUEkgKiAwLjI1LFxuICAgICAgb21lZ2E6IHRoaXMua2VwbGVyT21lZ2EoZGVmYXVsdFIpLFxuICAgICAgdGVuc2lvbjogMCxcbiAgICAgIGVkZ2VQcm94aW1pdHk6IDAsXG4gICAgICBuZWFyZXN0RWRnZVI6IGRlZmF1bHRSLFxuICAgICAgd2F2ZUhlaWdodEttOiAwLFxuICAgICAgcmlkZ2VQdWxzZVBoYXNlOiAwLFxuICAgICAgcmlwcGxlQ29vbGRvd246IDAsXG4gICAgfSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHBhbjogbWFrZSgncGFuJywgMC43NDYpLFxuICAgICAgZGFwaG5pczogbWFrZSgnZGFwaG5pcycsIDAuODM2KSxcbiAgICAgIHByb21ldGhldXM6IG1ha2UoJ3Byb21ldGhldXMnLCAwLjg4NyksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBrZXBsZXJPbWVnYShyOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLjI1LCByKTtcbiAgICByZXR1cm4gMC4yNCAvIE1hdGgucG93KGNsYW1wZWQsIDEuNDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0RHVzdChiYXNlTGV2ZWw6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGlyID0gMDsgaXIgPCBEVVNUX1JBRElBTDsgaXIrKykge1xuICAgICAgZm9yIChsZXQgaWEgPSAwOyBpYSA8IERVU1RfQU5HVUxBUjsgaWErKykge1xuICAgICAgICBjb25zdCB3YXZlID0gMC4wMyAqIE1hdGguc2luKGlhICogMC40NSArIGlyICogMC43KTtcbiAgICAgICAgdGhpcy5kdXN0R3JpZFtpciAqIERVU1RfQU5HVUxBUiArIGlhXSA9IE1hdGgubWF4KDAuMDQsIE1hdGgubWluKDAuOTUsIGJhc2VMZXZlbCArIHdhdmUpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRCb3VsZGVycygpOiB2b2lkIHtcbiAgICB0aGlzLmJvdWxkZXJzID0gW107XG4gICAgY29uc3QgdG90YWwgPSAxODAwO1xuICAgIGZvciAoY29uc3QgYmFuZCBvZiBSSU5HX0JBTkRTKSB7XG4gICAgICBjb25zdCBjb3VudCA9IE1hdGgubWF4KDQwLCBNYXRoLnJvdW5kKHRvdGFsICogYmFuZC5wYXJ0aWNsZURlbnNpdHkpKTtcbiAgICAgIGNvbnN0IHpvbmU6ICdDJyB8ICdCJyB8ICdBJyB8ICdGJyA9XG4gICAgICAgIGJhbmQuaWQgPT09ICdDJyA/ICdDJyA6IGJhbmQuaWQgPT09ICdCJyA/ICdCJyA6IGJhbmQuaWQgPT09ICdGJyA/ICdGJyA6ICdBJztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCB1ID0gdGhpcy5ybmcoKTtcbiAgICAgICAgY29uc3QgciA9IGJhbmQuaW5uZXJSICsgdSAqIChiYW5kLm91dGVyUiAtIGJhbmQuaW5uZXJSKTtcbiAgICAgICAgY29uc3QgdGhldGEgPSB0aGlzLnJuZygpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIHRoaXMuYm91bGRlcnMucHVzaCh7XG4gICAgICAgICAgcixcbiAgICAgICAgICB0aGV0YSxcbiAgICAgICAgICBvbWVnYTogdGhpcy5rZXBsZXJPbWVnYShyKSAqICgwLjk2ICsgdGhpcy5ybmcoKSAqIDAuMDgpLFxuICAgICAgICAgIHNpemU6IHpvbmUgPT09ICdCJyA/IDEuMSArIHRoaXMucm5nKCkgKiAxLjYgOiAwLjg1ICsgdGhpcy5ybmcoKSAqIDEuNCxcbiAgICAgICAgICBiYXNlQnJpZ2h0bmVzczogMC41NSArIHRoaXMucm5nKCkgKiAwLjQ1LFxuICAgICAgICAgIHJpbmdab25lOiB6b25lLFxuICAgICAgICAgIHNoaW1tZXJQaGFzZTogdGhpcy5ybmcoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRQcm9wZWxsZXJzKCk6IHZvaWQge1xuICAgIHRoaXMucHJvcGVsbGVycyA9IFtcbiAgICAgIHsgcjogMC42NTUsIHRoZXRhOiAwLjgsIG9tZWdhOiB0aGlzLmtlcGxlck9tZWdhKDAuNjU1KSwgc2l6ZTogMC4wMTUgfSxcbiAgICAgIHsgcjogMC42ODgsIHRoZXRhOiAyLjc1LCBvbWVnYTogdGhpcy5rZXBsZXJPbWVnYSgwLjY4OCksIHNpemU6IDAuMDEzIH0sXG4gICAgICB7IHI6IDAuNzk0LCB0aGV0YTogNC41LCBvbWVnYTogdGhpcy5rZXBsZXJPbWVnYSgwLjc5NCksIHNpemU6IDAuMDE0IH0sXG4gICAgXTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFNwb2tlcygpOiB2b2lkIHtcbiAgICB0aGlzLnNwb2tlcyA9IFtcbiAgICAgIHsgdGhldGE6IDEuMSwgd2lkdGg6IDAuMTYsIGFscGhhOiAwLCBsaWZlOiAyLCBtYXhMaWZlOiAxMSB9LFxuICAgICAgeyB0aGV0YTogMy45LCB3aWR0aDogMC4yMCwgYWxwaGE6IDAsIGxpZmU6IDYsIG1heExpZmU6IDEzIH0sXG4gICAgXTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24oc2FuZGJveCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zYW5kYm94TW9kZSA9IHNhbmRib3g7XG4gICAgdGhpcy5taXNzaW9uU3RlcCA9IHNhbmRib3ggPyA1IDogMTtcbiAgICB0aGlzLnNlbGVjdGVkTW9vbiA9ICdwYW4nO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5yaXBwbGVzVHJpZ2dlcmVkID0gMDtcbiAgICB0aGlzLmNhbGlicmF0aW9uc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5taXNzaW9uU3RlcCA9IHRoaXMuc2FuZGJveE1vZGUgPyA1IDogMTtcbiAgICB0aGlzLm1vb25zID0gdGhpcy5jcmVhdGVJbml0aWFsTW9vbnMoKTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmluaXREdXN0KDAuMTgpO1xuICAgIHRoaXMuc2VsZWN0ZWRNb29uID0gJ3Bhbic7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXREdXN0QXQocjogbnVtYmVyLCB0aGV0YTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCByTm9ybSA9IChyIC0gUklOR19NSU5fUikgLyAoUklOR19NQVhfUiAtIFJJTkdfTUlOX1IpO1xuICAgIGNvbnN0IGlyID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oRFVTVF9SQURJQUwgLSAxLCBNYXRoLmZsb29yKHJOb3JtICogRFVTVF9SQURJQUwpKSk7XG4gICAgbGV0IGEgPSB0aGV0YSAlIChNYXRoLlBJICogMik7XG4gICAgaWYgKGEgPCAwKSBhICs9IE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGlhID0gTWF0aC5mbG9vcigoYSAvIChNYXRoLlBJICogMikpICogRFVTVF9BTkdVTEFSKSAlIERVU1RfQU5HVUxBUjtcbiAgICByZXR1cm4gdGhpcy5kdXN0R3JpZFtpciAqIERVU1RfQU5HVUxBUiArIGlhXTtcbiAgfVxuXG4gIHB1YmxpYyBhZGREdXN0U2hvd2VyKGFtb3VudCA9IDAuMTYpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZHVzdEdyaWQubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdEdyaWRbaV0gPSBNYXRoLm1pbigwLjg4LCB0aGlzLmR1c3RHcmlkW2ldICsgYW1vdW50ICogKDAuNzUgKyB0aGlzLnJuZygpICogMC41KSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnTWljcm9tZXRlb3JpdGUgZHVzdCBzaG93ZXIgZGFya2VuZWQgdGhlIHJpbmdzIScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgaXNNb29uVW5sb2NrZWQoaWQ6IE1vb25JZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNhbmRib3hNb2RlIHx8IHRoaXMubWlzc2lvblN0ZXAgPj0gNSkgcmV0dXJuIHRydWU7XG4gICAgY29uc3QgZGVmID0gTU9PTl9DQVRBTE9HLmZpbmQoKG0pID0+IG0uaWQgPT09IGlkKTtcbiAgICBpZiAoIWRlZikgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLm1pc3Npb25TdGVwID49IGRlZi51bmxvY2tTdGVwO1xuICB9XG5cbiAgcHVibGljIHBsYWNlTW9vbkF0KGlkOiBNb29uSWQsIHJhd1I6IG51bWJlciwgdGhldGE6IG51bWJlciwgaXNEcmFnID0gZmFsc2UpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuaXNNb29uVW5sb2NrZWQoaWQpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbW9vbiA9IHRoaXMubW9vbnNbaWRdO1xuICAgIGNvbnN0IGRlZiA9IE1PT05fQ0FUQUxPRy5maW5kKChtKSA9PiBtLmlkID09PSBpZCkhO1xuXG4gICAgbGV0IHIgPSBNYXRoLm1heChTQVRVUk5fUkFESVVTICsgMC4wOCwgTWF0aC5taW4oMC45MjUsIHJhd1IpKTtcblxuICAgIC8vIEdlbnRsZSBtYWduZXRpYyBzbmFwIHRvIGdhcCBjZW50ZXIgb24gaW5pdGlhbCBjbGljayAobm90IHdoaWxlIGZpbmUtZHJhZ2dpbmcgdG8gYW4gZWRnZSlcbiAgICBpZiAoIWlzRHJhZykge1xuICAgICAgZm9yIChjb25zdCBnYXAgb2YgUklOR19HQVBTKSB7XG4gICAgICAgIGlmIChNYXRoLmFicyhyIC0gZ2FwLmNlbnRlclIpIDwgMC4wMzYpIHtcbiAgICAgICAgICByID0gZ2FwLmNlbnRlclI7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB3YXNQbGFjZWQgPSBtb29uLnBsYWNlZDtcbiAgICBtb29uLnBsYWNlZCA9IHRydWU7XG4gICAgbW9vbi5yID0gcjtcbiAgICBtb29uLnRoZXRhID0gdGhldGE7XG4gICAgbW9vbi5vbWVnYSA9IHRoaXMua2VwbGVyT21lZ2Eocik7XG4gICAgdGhpcy5zZWxlY3RlZE1vb24gPSBpZDtcblxuICAgIHRoaXMudXBkYXRlTW9vbkVkZ2VNZXRyaWNzKG1vb24sIGRlZik7XG5cbiAgICBjb25zdCB0YXJnZXRHYXAgPSBSSU5HX0dBUFMuZmluZCgoZykgPT4gZy5pZCA9PT0gZGVmLnRhcmdldEdhcCkhO1xuICAgIGNvbnN0IGluVGFyZ2V0R2FwID0gciA+PSB0YXJnZXRHYXAuaW5uZXJSIC0gMC4wMTggJiYgciA8PSB0YXJnZXRHYXAub3V0ZXJSICsgMC4wMTg7XG5cbiAgICBpZiAoIXdhc1BsYWNlZCkge1xuICAgICAgdGhpcy5zY29yZSArPSBpblRhcmdldEdhcCA/IDE1MCA6IDc1O1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICB0aGlzLmVtaXQoJ21vb25QbGFjZWQnLCBpZCwgaW5UYXJnZXRHYXApO1xuXG4gICAgICAvLyBVbmxvY2sgZWR1Y2F0aW9uYWwgY29uY2VwdHMgJiBhZHZhbmNlIG1pc3Npb24gc3RlcHNcbiAgICAgIGlmIChpZCA9PT0gJ3BhbicpIHtcbiAgICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdzaGVwaGVyZF9tb29ucycpO1xuICAgICAgICBpZiAodGhpcy5taXNzaW9uU3RlcCA9PT0gMSAmJiBpblRhcmdldEdhcCkge1xuICAgICAgICAgIHRoaXMuYWR2YW5jZU1pc3Npb24oMik7XG4gICAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdFbmNrZSBHYXAgc2N1bHB0ZWQhIFBhbiBpcyBjYXJ2aW5nIHJoeXRobWljIGljZS13YXZlIHdha2VzLicpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGlkID09PSAnZGFwaG5pcycpIHtcbiAgICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCd2ZXJ0aWNhbF9pY2Vfd2F2ZXMnKTtcbiAgICAgICAgaWYgKHRoaXMubWlzc2lvblN0ZXAgPT09IDIgJiYgaW5UYXJnZXRHYXApIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VNaXNzaW9uKDMpO1xuICAgICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnS2VlbGVyIEdhcCBzY3VscHRlZCEgTm93IGRyYWcgYSBtb29uIG5lYXIgYSBnYXAgd2FsbCB0byBjaGFyZ2UgYSBHb2xkZW4gUmlwcGxlLicpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGlkID09PSAncHJvbWV0aGV1cycpIHtcbiAgICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdzcG9rZXNfcHJvcGVsbGVycycpO1xuICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1Byb21ldGhldXMgZGVwbG95ZWQgYWxvbmcgdGhlIG91dGVyIEYgUmluZyEnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0NvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkQ29uY2VwdHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWRDb25jZXB0cy5hZGQoaWQpO1xuICAgIHRoaXMuZW1pdCgnY29uY2VwdFVubG9ja2VkJywgaWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlTWlzc2lvbihuZXh0U3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKG5leHRTdGVwIDw9IHRoaXMubWlzc2lvblN0ZXApIHJldHVybjtcbiAgICB0aGlzLm1pc3Npb25TdGVwID0gbmV4dFN0ZXA7XG4gICAgaWYgKHRoaXMubWlzc2lvblN0ZXAgPj0gNSkge1xuICAgICAgdGhpcy5zYW5kYm94TW9kZSA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnbWlzc2lvbkFkdmFuY2VkJywgdGhpcy5taXNzaW9uU3RlcCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTW9vbkVkZ2VNZXRyaWNzKG1vb246IFNoZXBoZXJkTW9vbiwgZGVmOiAodHlwZW9mIE1PT05fQ0FUQUxPRylbbnVtYmVyXSk6IHZvaWQge1xuICAgIGxldCBtaW5EaXN0ID0gOTk5O1xuICAgIGxldCBuZWFyZXN0RWRnZSA9IG1vb24ucjtcbiAgICBmb3IgKGNvbnN0IGVkZ2Ugb2YgUklOR19FREdFUykge1xuICAgICAgY29uc3QgZCA9IE1hdGguYWJzKG1vb24uciAtIGVkZ2UpO1xuICAgICAgaWYgKGQgPCBtaW5EaXN0KSB7XG4gICAgICAgIG1pbkRpc3QgPSBkO1xuICAgICAgICBuZWFyZXN0RWRnZSA9IGVkZ2U7XG4gICAgICB9XG4gICAgfVxuICAgIG1vb24ubmVhcmVzdEVkZ2VSID0gbmVhcmVzdEVkZ2U7XG4gICAgLy8gUHJveGltaXR5IHJhbXBzIHNtb290aGx5IHdoZW4gd2l0aGluIDAuMDI1IG9mIGFueSByaW5nIGVkZ2VcbiAgICBjb25zdCBwcm94ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIG1pbkRpc3QgLyAwLjAyNikpO1xuICAgIG1vb24uZWRnZVByb3hpbWl0eSA9IHByb3g7XG4gICAgLy8gTGl2ZSB2ZXJ0aWNhbCBpY2Utd2F2ZSBoZWlnaHQgaW4ga20gKHJlYWxpc3RpYyBEYXBobmlzIHVwIHRvIH4yLjUga20pXG4gICAgbW9vbi53YXZlSGVpZ2h0S20gPSBOdW1iZXIoKCgwLjM1ICsgcHJveCAqIDEuNTUpICogZGVmLndha2VTdHJlbmd0aCkudG9GaXhlZCgyKSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclJlc29uYW5jZShtb29uSWQ/OiBNb29uSWQpOiBib29sZWFuIHtcbiAgICBsZXQgdGFyZ2V0OiBTaGVwaGVyZE1vb24gfCBudWxsID0gbnVsbDtcbiAgICBpZiAobW9vbklkKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5tb29uc1ttb29uSWRdO1xuICAgICAgaWYgKG0gJiYgbS5wbGFjZWQgJiYgbS50ZW5zaW9uID49IDAuNjUpIHRhcmdldCA9IG07XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFBpY2sgaGlnaGVzdC10ZW5zaW9uIHBsYWNlZCBtb29uXG4gICAgICBmb3IgKGNvbnN0IG0gb2YgT2JqZWN0LnZhbHVlcyh0aGlzLm1vb25zKSkge1xuICAgICAgICBpZiAobS5wbGFjZWQgJiYgbS50ZW5zaW9uID49IDAuNjUgJiYgKCF0YXJnZXQgfHwgbS50ZW5zaW9uID4gdGFyZ2V0LnRlbnNpb24pKSB7XG4gICAgICAgICAgdGFyZ2V0ID0gbTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgcmlwcGxlOiBSZXNvbmFuY2VSaXBwbGUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0UmlwcGxlSWQrKyxcbiAgICAgIG9yaWdpblI6IHRhcmdldC5uZWFyZXN0RWRnZVIgfHwgdGFyZ2V0LnIsXG4gICAgICBvcmlnaW5UaGV0YTogdGFyZ2V0LnRoZXRhLFxuICAgICAgaW5uZXJXYXZlUjogdGFyZ2V0Lm5lYXJlc3RFZGdlUiB8fCB0YXJnZXQucixcbiAgICAgIG91dGVyV2F2ZVI6IHRhcmdldC5uZWFyZXN0RWRnZVIgfHwgdGFyZ2V0LnIsXG4gICAgICBzcGVlZDogMC4yNCxcbiAgICAgIGFnZTogMCxcbiAgICAgIG1heEFnZTogMi45LFxuICAgICAgc3RyZW5ndGg6IE1hdGgubWF4KDAuNzUsIHRhcmdldC50ZW5zaW9uKSxcbiAgICAgIGR1c3RDbGVhcmVkQ291bnQ6IDAsXG4gICAgfTtcblxuICAgIHRhcmdldC50ZW5zaW9uID0gMDtcbiAgICB0YXJnZXQucmlwcGxlQ29vbGRvd24gPSAyLjA7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2gocmlwcGxlKTtcbiAgICB0aGlzLnJpcHBsZXNUcmlnZ2VyZWQgKz0gMTtcbiAgICB0aGlzLnNjb3JlICs9IDIyMDtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcblxuICAgIHRoaXMudW5sb2NrQ29uY2VwdCgncmVzb25hbmNlX3JpcHBsZXMnKTtcbiAgICBpZiAodGhpcy5taXNzaW9uU3RlcCA9PT0gMykge1xuICAgICAgdGhpcy5hZHZhbmNlTWlzc2lvbig0KTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnR29sZGVuIFJlc29uYW5jZSBSaXBwbGUgcmVsZWFzZWQhIER1c3Qgc3dlcHQgY2xlYW5cdTIwMTRub3cgb3BlbiBSaW5nIEFnZSBMYWIuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnR29sZGVuIFJlc29uYW5jZSBSaXBwbGUgc3dlZXBpbmcgbWljcm9tZXRlb3JpdGUgZHVzdCEnKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3JpcHBsZVJlbGVhc2VkJywgcmlwcGxlLCB0YXJnZXQuaWQpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY2FsaWJyYXRlQWdlKHBsYXllckd1ZXNzTXlyOiBudW1iZXIpOiB7IG9rOiBib29sZWFuOyBleHBlY3RlZE15cjogbnVtYmVyOyBkaWZmOiBudW1iZXIgfSB7XG4gICAgY29uc3QgdGVsZW1ldHJ5ID0gdGhpcy5nZXRUZWxlbWV0cnkoKTtcbiAgICBjb25zdCBleHBlY3RlZE15ciA9IHRlbGVtZXRyeS5lc3RpbWF0ZWRBZ2VNeXI7XG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHBsYXllckd1ZXNzTXlyIC0gZXhwZWN0ZWRNeXIpO1xuICAgIGNvbnN0IG9rID0gZGlmZiA8PSA0NTtcblxuICAgIGlmIChvaykge1xuICAgICAgdGhpcy5jYWxpYnJhdGlvbnNDb21wbGV0ZWQgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ21pY3JvbWV0ZW9yaXRlX2R1c3QnKTtcbiAgICAgIGlmICh0aGlzLm1pc3Npb25TdGVwID09PSA0KSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZU1pc3Npb24oNSk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnUmluZyBBZ2UgY2FsaWJyYXRlZCEgRnJlZS1TY3VscHQgTGFiICYgUHJvbWV0aGV1cyB1bmxvY2tlZCEnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgQ2FsaWJyYXRpb24gbG9nZ2VkISBSaW5ncyBhcHBlYXIgfiR7ZXhwZWN0ZWRNeXJ9IE15ciBvbGQuYCk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIH1cblxuICAgIHJldHVybiB7IG9rLCBleHBlY3RlZE15ciwgZGlmZiB9O1xuICB9XG5cbiAgcHVibGljIGdldFRlbGVtZXRyeSgpOiBTaW1UZWxlbWV0cnkge1xuICAgIGxldCBkdXN0U3VtID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZHVzdEdyaWQubGVuZ3RoOyBpKyspIHtcbiAgICAgIGR1c3RTdW0gKz0gdGhpcy5kdXN0R3JpZFtpXTtcbiAgICB9XG4gICAgY29uc3QgYXZnRHVzdCA9IGR1c3RTdW0gLyB0aGlzLmR1c3RHcmlkLmxlbmd0aDtcbiAgICBjb25zdCBkdXN0UGN0ID0gTWF0aC5yb3VuZChhdmdEdXN0ICogMTAwMCkgLyAxMDsgLy8gMSBkZWNpbWFsXG4gICAgY29uc3QgaWNlUHVyaXR5UGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgoMTAwIC0gZHVzdFBjdCkgKiAxMCkgLyAxMCk7XG4gICAgY29uc3QgZXN0aW1hdGVkQWdlTXlyID0gTWF0aC5yb3VuZChkdXN0UGN0ICogMTIpO1xuXG4gICAgbGV0IG1heFdhdmUgPSAwO1xuICAgIGxldCBwZWFrVGVuc2lvbiA9IDA7XG4gICAgbGV0IHJlYWR5UmlwcGxlTW9vbklkOiBNb29uSWQgfCBudWxsID0gbnVsbDtcblxuICAgIGZvciAoY29uc3QgbSBvZiBPYmplY3QudmFsdWVzKHRoaXMubW9vbnMpKSB7XG4gICAgICBpZiAoIW0ucGxhY2VkKSBjb250aW51ZTtcbiAgICAgIGlmIChtLndhdmVIZWlnaHRLbSA+IG1heFdhdmUpIG1heFdhdmUgPSBtLndhdmVIZWlnaHRLbTtcbiAgICAgIGlmIChtLnRlbnNpb24gPiBwZWFrVGVuc2lvbikge1xuICAgICAgICBwZWFrVGVuc2lvbiA9IG0udGVuc2lvbjtcbiAgICAgICAgaWYgKG0udGVuc2lvbiA+PSAwLjcyKSB7XG4gICAgICAgICAgcmVhZHlSaXBwbGVNb29uSWQgPSBtLmlkO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIHdhdmVIZWlnaHRLbTogTnVtYmVyKG1heFdhdmUudG9GaXhlZCgyKSksXG4gICAgICBkdXN0UGN0LFxuICAgICAgaWNlUHVyaXR5UGN0LFxuICAgICAgZXN0aW1hdGVkQWdlTXlyLFxuICAgICAgcGVha1RlbnNpb24sXG4gICAgICByZWFkeVJpcHBsZU1vb25JZCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXAocmF3RHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgcmF3RHQpKSAqICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gdGhpcy5zcGVlZE11bHRpcGxpZXIgOiAwLjU1KTtcbiAgICBpZiAodGhpcy5wYXVzZWQgfHwgZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gMS4gT3JiaXQgd2F0ZXItaWNlIGJvdWxkZXJzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJvdWxkZXJzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5ib3VsZGVyc1tpXTtcbiAgICAgIGIudGhldGEgKz0gYi5vbWVnYSAqIGR0O1xuICAgICAgaWYgKGIudGhldGEgPiBNYXRoLlBJICogMikgYi50aGV0YSAtPSBNYXRoLlBJICogMjtcbiAgICB9XG5cbiAgICAvLyAyLiBPcmJpdCBwcm9wZWxsZXJzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJvcGVsbGVycykge1xuICAgICAgcC50aGV0YSA9IChwLnRoZXRhICsgcC5vbWVnYSAqIGR0KSAlIChNYXRoLlBJICogMik7XG4gICAgfVxuXG4gICAgLy8gMy4gVXBkYXRlIHRyYW5zaWVudCBlbGVjdHJvc3RhdGljIHNwb2tlcyBpbiBCIFJpbmdcbiAgICB0aGlzLnNwb2tlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuc3Bva2VUaW1lciA8PSAwICYmIHRoaXMuc3Bva2VzLmxlbmd0aCA8IDMpIHtcbiAgICAgIHRoaXMuc3Bva2VUaW1lciA9IDYgKyB0aGlzLnJuZygpICogNjtcbiAgICAgIHRoaXMuc3Bva2VzLnB1c2goe1xuICAgICAgICB0aGV0YTogdGhpcy5ybmcoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB3aWR0aDogMC4xNCArIHRoaXMucm5nKCkgKiAwLjEyLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMTAgKyB0aGlzLnJuZygpICogNixcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcG9rZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwb2tlc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIHMudGhldGEgPSAocy50aGV0YSArIDAuMTggKiBkdCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3QgdCA9IHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIHMuYWxwaGEgPSB0IDwgMC4yNSA/IHQgLyAwLjI1IDogdCA+IDAuNzUgPyAoMSAtIHQpIC8gMC4yNSA6IDE7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwb2tlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbFBhdXNlZCkgcmV0dXJuO1xuXG4gICAgLy8gNC4gQWNjdW11bGF0ZSBzdWJ0bGUgbWljcm9tZXRlb3JpdGUgZHVzdCBvdmVyIHRpbWVcbiAgICBjb25zdCBkdXN0UmF0ZSA9IDAuMDAzOCAqIGR0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5kdXN0R3JpZC5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuZHVzdEdyaWRbaV0gPCAwLjg1KSB7XG4gICAgICAgIHRoaXMuZHVzdEdyaWRbaV0gPSBNYXRoLm1pbigwLjg1LCB0aGlzLmR1c3RHcmlkW2ldICsgZHVzdFJhdGUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIE9yYml0IHBsYWNlZCBzaGVwaGVyZCBtb29ucyAmIHVwZGF0ZSBncmF2aXRhdGlvbmFsIHRlbnNpb25cbiAgICBsZXQgbWF4UHVsc2VUZW5zaW9uID0gMDtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBNT09OX0NBVEFMT0cpIHtcbiAgICAgIGNvbnN0IG1vb24gPSB0aGlzLm1vb25zW2RlZi5pZF07XG4gICAgICBpZiAoIW1vb24ucGxhY2VkKSBjb250aW51ZTtcblxuICAgICAgbW9vbi50aGV0YSA9IChtb29uLnRoZXRhICsgbW9vbi5vbWVnYSAqIGR0KSAlIChNYXRoLlBJICogMik7XG4gICAgICBtb29uLnJpZGdlUHVsc2VQaGFzZSArPSBkdCAqICgzLjAgKyBtb29uLnRlbnNpb24gKiA1LjApO1xuICAgICAgaWYgKG1vb24ucmlwcGxlQ29vbGRvd24gPiAwKSB7XG4gICAgICAgIG1vb24ucmlwcGxlQ29vbGRvd24gPSBNYXRoLm1heCgwLCBtb29uLnJpcHBsZUNvb2xkb3duIC0gZHQpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnVwZGF0ZU1vb25FZGdlTWV0cmljcyhtb29uLCBkZWYpO1xuXG4gICAgICAvLyBCdWlsZCB0ZW5zaW9uIHdoZW4gc2hlcGhlcmQgbW9vbiBkcmlmdHMgY2xvc2UgdG8gYSByaW5nIGVkZ2VcbiAgICAgIGlmIChtb29uLnJpcHBsZUNvb2xkb3duIDw9IDAgJiYgbW9vbi5lZGdlUHJveGltaXR5ID4gMC4zNSkge1xuICAgICAgICBjb25zdCBnYWluID0gKG1vb24uZWRnZVByb3hpbWl0eSAtIDAuMjUpICogZGVmLnRlbnNpb25SYXRlICogZHQ7XG4gICAgICAgIG1vb24udGVuc2lvbiA9IE1hdGgubWluKDEsIG1vb24udGVuc2lvbiArIGdhaW4pO1xuICAgICAgICBpZiAobW9vbi50ZW5zaW9uID4gbWF4UHVsc2VUZW5zaW9uKSB7XG4gICAgICAgICAgbWF4UHVsc2VUZW5zaW9uID0gbW9vbi50ZW5zaW9uO1xuICAgICAgICB9XG4gICAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdW5sZWFzaCBHb2xkZW4gUmVzb25hbmNlIFJpcHBsZSBhdCBwZWFrIHRlbnNpb24hXG4gICAgICAgIGlmIChtb29uLnRlbnNpb24gPj0gMSkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlclJlc29uYW5jZShtb29uLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbW9vbi50ZW5zaW9uID0gTWF0aC5tYXgoMCwgbW9vbi50ZW5zaW9uIC0gMC4xMiAqIGR0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAobWF4UHVsc2VUZW5zaW9uID4gMC40NSkge1xuICAgICAgdGhpcy5wdWxzZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucHVsc2VUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucHVsc2VUaW1lciA9IE1hdGgubWF4KDAuMjgsIDAuODUgLSBtYXhQdWxzZVRlbnNpb24gKiAwLjUpO1xuICAgICAgICB0aGlzLmVtaXQoJ3RlbnNpb25QdWxzZScsIG1heFB1bHNlVGVuc2lvbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gQWR2YW5jZSBleHBhbmRpbmcgUmVzb25hbmNlIFJpbmcgUmlwcGxlcyAmIHN3ZWVwIG1pY3JvbWV0ZW9yaXRlIGR1c3RcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByaXAgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICByaXAuYWdlICs9IGR0O1xuICAgICAgcmlwLm91dGVyV2F2ZVIgKz0gcmlwLnNwZWVkICogZHQ7XG4gICAgICByaXAuaW5uZXJXYXZlUiAtPSByaXAuc3BlZWQgKiAwLjgyICogZHQ7XG5cbiAgICAgIC8vIENsZWFyIGR1c3QgaW4gcmFkaWFsIGJhbmRzIHRvdWNoZWQgYnkgZXhwYW5kaW5nIGlubmVyIG9yIG91dGVyIHdhdmUgZnJvbnRzXG4gICAgICBjb25zdCBiYW5kV2lkdGggPSAwLjAzMjtcbiAgICAgIGZvciAobGV0IGlyID0gMDsgaXIgPCBEVVNUX1JBRElBTDsgaXIrKykge1xuICAgICAgICBjb25zdCBiYW5kUiA9IFJJTkdfTUlOX1IgKyAoKGlyICsgMC41KSAvIERVU1RfUkFESUFMKSAqIChSSU5HX01BWF9SIC0gUklOR19NSU5fUik7XG4gICAgICAgIGNvbnN0IGhpdE91dGVyID0gTWF0aC5hYnMoYmFuZFIgLSByaXAub3V0ZXJXYXZlUikgPCBiYW5kV2lkdGg7XG4gICAgICAgIGNvbnN0IGhpdElubmVyID0gTWF0aC5hYnMoYmFuZFIgLSByaXAuaW5uZXJXYXZlUikgPCBiYW5kV2lkdGg7XG4gICAgICAgIGlmIChoaXRPdXRlciB8fCBoaXRJbm5lcikge1xuICAgICAgICAgIGNvbnN0IGNsZWFuUmF0ZSA9IDIuMSAqIHJpcC5zdHJlbmd0aCAqIGR0O1xuICAgICAgICAgIGZvciAobGV0IGlhID0gMDsgaWEgPCBEVVNUX0FOR1VMQVI7IGlhKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGlkeCA9IGlyICogRFVTVF9BTkdVTEFSICsgaWE7XG4gICAgICAgICAgICBjb25zdCBwcmV2ID0gdGhpcy5kdXN0R3JpZFtpZHhdO1xuICAgICAgICAgICAgaWYgKHByZXYgPiAwLjAzKSB7XG4gICAgICAgICAgICAgIHRoaXMuZHVzdEdyaWRbaWR4XSA9IE1hdGgubWF4KDAuMDMsIHByZXYgLSBjbGVhblJhdGUpO1xuICAgICAgICAgICAgICByaXAuZHVzdENsZWFyZWRDb3VudCArPSAxO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAocmlwLmFnZSA+PSByaXAubWF4QWdlKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgRFVTVF9BTkdVTEFSLFxuICBEVVNUX1JBRElBTCxcbiAgdHlwZSBSaW5nU2ltdWxhdGlvbixcbn0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7XG4gIE1PT05fQ0FUQUxPRyxcbiAgUklOR19CQU5EUyxcbiAgUklOR19HQVBTLFxuICBTQVRVUk5fUkFESVVTLFxuICB0eXBlIE1vb25JZCxcbiAgdHlwZSBTaGVwaGVyZE1vb24sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3RhciB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHRpbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBWaWV3cG9ydFRyYW5zZm9ybSB7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBjeDogbnVtYmVyO1xuICBjeTogbnVtYmVyO1xuICBzY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgUmluZ1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHN0YXJzOiBTdGFyW10gPSBbXTtcbiAgcHVibGljIHZpZXc6IFZpZXdwb3J0VHJhbnNmb3JtID0geyB3aWR0aDogMTI4MCwgaGVpZ2h0OiA3MjAsIGN4OiA2NDAsIGN5OiAzNjAsIHNjYWxlOiAzMjAgfTtcbiAgcHVibGljIGhvdmVyZWRHYXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBkcmFnZ2luZ01vb25JZDogTW9vbklkIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5nZW5lcmF0ZVN0YXJzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2VuZXJhdGVTdGFycygpOiB2b2lkIHtcbiAgICBjb25zdCB0aW50cyA9IFsnI2ZmZjllYicsICcjZGJlOWZmJywgJyNmZmU5YjgnLCAnI2M4ZDdmZiddO1xuICAgIGxldCBzZWVkID0gOTg3NjU0MzIxO1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgICByZXR1cm4gc2VlZCAvIDQyOTQ5NjcyOTY7XG4gICAgfTtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjA7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogcmFuZCgpLFxuICAgICAgICB5OiByYW5kKCksXG4gICAgICAgIHI6IDAuNiArIHJhbmQoKSAqIDEuNSxcbiAgICAgICAgYWxwaGE6IDAuMjIgKyByYW5kKCkgKiAwLjY4LFxuICAgICAgICBwaGFzZTogcmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHRpbnQ6IHRpbnRzW01hdGguZmxvb3IocmFuZCgpICogdGludHMubGVuZ3RoKV0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHdpZHRoID0gTWF0aC5tYXgoMSwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIGNvbnN0IGhlaWdodCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lckhlaWdodCk7XG5cbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQod2lkdGggKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaGVpZ2h0ICogZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgLy8gUmVzZXJ2ZSBjbGVhbiBicmVhdGhpbmcgcm9vbSBmb3IgdG9wL2JvdHRvbSBIVUQgd2l0aG91dCBzcXVhc2hpbmcgdGhlIHJpbmcgZGlzY1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoZWlnaHQgPiB3aWR0aDtcbiAgICBjb25zdCB1c2FibGVIID0gaGVpZ2h0IC0gKGlzUG9ydHJhaXQgPyAyMTAgOiAxNDUpO1xuICAgIGNvbnN0IHVzYWJsZVcgPSB3aWR0aCAtIChpc1BvcnRyYWl0ID8gMjQgOiA2MCk7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCgxMTUsIE1hdGgubWluKHVzYWJsZVcsIHVzYWJsZUgpICogMC41MSk7XG5cbiAgICB0aGlzLnZpZXcgPSB7XG4gICAgICB3aWR0aCxcbiAgICAgIGhlaWdodCxcbiAgICAgIGN4OiB3aWR0aCAqIDAuNSxcbiAgICAgIGN5OiBpc1BvcnRyYWl0ID8gaGVpZ2h0ICogMC41MCA6IGhlaWdodCAqIDAuNTEsXG4gICAgICBzY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNjcmVlblRvUG9sYXIoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB7IHI6IG51bWJlcjsgdGhldGE6IG51bWJlciB9IHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9IGNsaWVudFggLSByZWN0LmxlZnQgLSB0aGlzLnZpZXcuY3g7XG4gICAgY29uc3QgeSA9IGNsaWVudFkgLSByZWN0LnRvcCAtIHRoaXMudmlldy5jeTtcbiAgICBjb25zdCByID0gTWF0aC5oeXBvdCh4LCB5KSAvIHRoaXMudmlldy5zY2FsZTtcbiAgICBsZXQgdGhldGEgPSBNYXRoLmF0YW4yKHksIHgpO1xuICAgIGlmICh0aGV0YSA8IDApIHRoZXRhICs9IE1hdGguUEkgKiAyO1xuICAgIHJldHVybiB7IHIsIHRoZXRhIH07XG4gIH1cblxuICBwdWJsaWMgcG9sYXJUb1NjcmVlbihyOiBudW1iZXIsIHRoZXRhOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLnZpZXcuY3ggKyBNYXRoLmNvcyh0aGV0YSkgKiByICogdGhpcy52aWV3LnNjYWxlLFxuICAgICAgeTogdGhpcy52aWV3LmN5ICsgTWF0aC5zaW4odGhldGEpICogciAqIHRoaXMudmlldy5zY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzaW06IFJpbmdTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBjeCwgY3ksIHNjYWxlIH0gPSB0aGlzLnZpZXc7XG5cbiAgICAvLyAxLiBEZWVwIGluZGlnbyBzcGFjZSBiYWNrZ3JvdW5kIHdpdGggbHVtaW5vdXMgY2VudGVyIGdsb3dcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBzY2FsZSAqIDAuMDgsIGN4LCBjeSwgTWF0aC5tYXgod2lkdGgsIGhlaWdodCkgKiAwLjc4KTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMTMxYjQyJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAnIzBiMTAyYycpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTA4MTYnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIDIuIFR3aW5rbGluZyBzdGFyZmllbGRcbiAgICB0aGlzLmRyYXdTdGFycyhjdHgsIHNpbS5zaW1UaW1lLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIDMuIFN1YnRsZSBvdXRlciBvcmJpdGFsIGNvb3JkaW5hdGUgdGlja3MgKGFzdHJvbm9teSB2ZWN0b3IgZmVlbClcbiAgICB0aGlzLmRyYXdPcmJpdGFsQ29tcGFzcyhjdHgsIGN4LCBjeSwgc2NhbGUpO1xuXG4gICAgLy8gNC4gTWFpbiBsdW1pbm91cyByaW5nIGJhbmRzIHdpdGggbGl2ZSBkdXN0IHNoYWRpbmdcbiAgICB0aGlzLmRyYXdSaW5nQmFuZHMoY3R4LCBzaW0sIGN4LCBjeSwgc2NhbGUpO1xuXG4gICAgLy8gNS4gRWxlY3Ryb3N0YXRpYyBCLVJpbmcgU3Bva2VzXG4gICAgdGhpcy5kcmF3U3Bva2VzKGN0eCwgc2ltLCBjeCwgY3ksIHNjYWxlKTtcblxuICAgIC8vIDYuIEhpZ2hsaWdodGVkIEVuY2tlIC8gS2VlbGVyIC8gRi1SaW5nIGd1aWRhbmNlIGFyY3MgZHVyaW5nIG9uYm9hcmRpbmcgb3IgZHJhZ2dpbmdcbiAgICB0aGlzLmRyYXdHYXBHdWlkZXMoY3R4LCBzaW0sIGN4LCBjeSwgc2NhbGUpO1xuXG4gICAgLy8gNy4gU2hpbW1lcmluZyB3YXRlci1pY2UgYm91bGRlcnMgKDEsODAwIHBhcnRpY2xlcylcbiAgICB0aGlzLmRyYXdJY2VCb3VsZGVycyhjdHgsIHNpbSwgY3gsIGN5LCBzY2FsZSk7XG5cbiAgICAvLyA4LiBBLVJpbmcgUHJvcGVsbGVycyAoUy1zaGFwZWQgd2FrZSBsb2JlcylcbiAgICB0aGlzLmRyYXdQcm9wZWxsZXJzKGN0eCwgc2ltLCBjeCwgY3ksIHNjYWxlKTtcblxuICAgIC8vIDkuIFZlcnRpY2FsIEljZS1XYXZlIFdha2VzICYgR29sZGVuIFRlbnNpb24gUmlkZ2VzIGFyb3VuZCBTaGVwaGVyZCBNb29uc1xuICAgIHRoaXMuZHJhd0ljZVdhdmVXYWtlcyhjdHgsIHNpbSwgY3gsIGN5LCBzY2FsZSk7XG5cbiAgICAvLyAxMC4gRXhwYW5kaW5nIEdvbGRlbiBSZXNvbmFuY2UgUmluZyBSaXBwbGVzXG4gICAgdGhpcy5kcmF3UmVzb25hbmNlUmlwcGxlcyhjdHgsIHNpbSwgY3gsIGN5LCBzY2FsZSk7XG5cbiAgICAvLyAxMS4gU2F0dXJuIHBsYW5ldCBzaGFkb3cgYWNyb3NzIHRoZSB1cHBlci1yaWdodCByaW5nc1xuICAgIHRoaXMuZHJhd1NhdHVyblNoYWRvdyhjdHgsIGN4LCBjeSwgc2NhbGUpO1xuXG4gICAgLy8gMTIuIFBsYWNlZCBTaGVwaGVyZCBNb29ucyB3aXRoIHRlbnNpb24gZ2F1Z2UgcmluZ3MgJiBuYW1lcGxhdGVzXG4gICAgdGhpcy5kcmF3U2hlcGhlcmRNb29ucyhjdHgsIHNpbSwgY3gsIGN5LCBzY2FsZSk7XG5cbiAgICAvLyAxMy4gU2F0dXJuIHBsYW5ldCBnbG9iZSBhdCBjZW50ZXJcbiAgICB0aGlzLmRyYXdTYXR1cm5HbG9iZShjdHgsIGN4LCBjeSwgc2NhbGUsIHNpbS5zaW1UaW1lKTtcblxuICAgIC8vIDE0LiBDcmlzcCBhc3Ryb25vbWljYWwgem9uZSBsYWJlbHMgKEVuY2tlIEdhcCwgS2VlbGVyIEdhcCwgQ2Fzc2luaSBEaXYpXG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5kcmF3Wm9uZUxhYmVscyhjdHgsIHNpbSwgY3gsIGN5LCBzY2FsZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHQ6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc3RhcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnN0YXJzW2ldO1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odCAqIDEuNCArIHMucGhhc2UpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gcy5hbHBoYSAqIHR3aW5rbGU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy50aW50O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLnggKiB3LCBzLnkgKiBoLCBzLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGFsQ29tcGFzcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY3g6IG51bWJlciwgY3k6IG51bWJlciwgc2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQyLCAxOTcsIDI1NSwgMC4xMSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgOF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgc2NhbGUgKiAwLjk2NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gRGVncmVlIHRpY2tzIGFyb3VuZCBvdXRlciBjb21wYXNzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyAyNCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHIwID0gc2NhbGUgKiAwLjk1NTtcbiAgICAgIGNvbnN0IHIxID0gc2NhbGUgKiAoaSAlIDYgPT09IDAgPyAwLjk4NSA6IDAuOTcyKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggKyBNYXRoLmNvcyhhKSAqIHIwLCBjeSArIE1hdGguc2luKGEpICogcjApO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKGEpICogcjEsIGN5ICsgTWF0aC5zaW4oYSkgKiByMSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaW5nQmFuZHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBSaW5nU2ltdWxhdGlvbixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IGJhbmQgb2YgUklOR19CQU5EUykge1xuICAgICAgY29uc3QgbWlkUiA9IChiYW5kLmlubmVyUiArIGJhbmQub3V0ZXJSKSAqIDAuNTtcbiAgICAgIGNvbnN0IHRoaWNrbmVzcyA9IChiYW5kLm91dGVyUiAtIGJhbmQuaW5uZXJSKSAqIHNjYWxlO1xuXG4gICAgICAvLyBCYXNlIGx1bWlub3VzIGl2b3J5LWdvbGQgcmluZyBhbm51bHVzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgbWlkUiAqIHNjYWxlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHgubGluZVdpZHRoID0gdGhpY2tuZXNzO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYmFuZC5pdm9yeVRpbnQ7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBiYW5kLmJhc2VBbHBoYSAqIDAuMzI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEZpbmUgY29uY2VudHJpYyByaW5nbGV0cyBpbnNpZGUgQiBhbmQgQSByaW5nc1xuICAgICAgY29uc3Qgc3ViUmluZ3MgPSBiYW5kLmlkID09PSAnQicgPyA2IDogYmFuZC5pZC5zdGFydHNXaXRoKCdBJykgPyAzIDogMTtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc3ViUmluZ3M7IHMrKykge1xuICAgICAgICBjb25zdCByciA9IGJhbmQuaW5uZXJSICsgKChzICsgMC41KSAvIHN1YlJpbmdzKSAqIChiYW5kLm91dGVyUiAtIGJhbmQuaW5uZXJSKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgcnIgKiBzY2FsZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMSwgdGhpY2tuZXNzIC8gKHN1YlJpbmdzICogMi40KSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHMgJSAyID09PSAwID8gJyNmZmY3ZTAnIDogJyNlYmQ4YTcnO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBiYW5kLmJhc2VBbHBoYSAqIDAuMjI7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBPdmVybGF5IGR5bmFtaWMgbWljcm9tZXRlb3JpdGUgZHVzdCBkYXJrZW5pbmcgc2VjdG9yc1xuICAgIGNvbnN0IHJpbmdNaW4gPSAwLjI4O1xuICAgIGNvbnN0IHJpbmdNYXggPSAwLjkzO1xuICAgIGNvbnN0IGRyID0gKHJpbmdNYXggLSByaW5nTWluKSAvIERVU1RfUkFESUFMO1xuICAgIGNvbnN0IGRhID0gKE1hdGguUEkgKiAyKSAvIERVU1RfQU5HVUxBUjtcblxuICAgIGZvciAobGV0IGlyID0gMDsgaXIgPCBEVVNUX1JBRElBTDsgaXIrKykge1xuICAgICAgY29uc3Qgck1pZCA9IHJpbmdNaW4gKyAoaXIgKyAwLjUpICogZHI7XG4gICAgICAvLyBTa2lwIENhc3NpbmkgRGl2aXNpb24gJiBnYXBzIHNvIGdhcHMgcmVtYWluIGNyaXNwIGRhcmsgaW5kaWdvIHNwYWNlXG4gICAgICBpZiAoKHJNaWQgPiAwLjU2MiAmJiByTWlkIDwgMC42MDMpIHx8IChyTWlkID4gMC43MjYgJiYgck1pZCA8IDAuNzY2KSB8fCAock1pZCA+IDAuODI0ICYmIHJNaWQgPCAwLjg0OCkpIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBmb3IgKGxldCBpYSA9IDA7IGlhIDwgRFVTVF9BTkdVTEFSOyBpYSsrKSB7XG4gICAgICAgIGNvbnN0IGR1c3QgPSBzaW0uZHVzdEdyaWRbaXIgKiBEVVNUX0FOR1VMQVIgKyBpYV07XG4gICAgICAgIGlmIChkdXN0IDwgMC4wOCkgY29udGludWU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIHJNaWQgKiBzY2FsZSwgaWEgKiBkYSwgKGlhICsgMSkgKiBkYSArIDAuMDE1KTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IGRyICogc2NhbGUgKyAxLjI7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMWIxNjMzJztcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5taW4oMC42MiwgKGR1c3QgLSAwLjA2KSAqIDAuNzIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Nwb2tlcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IFJpbmdTaW11bGF0aW9uLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzY2FsZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgcyBvZiBzaW0uc3Bva2VzKSB7XG4gICAgICBpZiAocy5hbHBoYSA8PSAwLjAyKSBjb250aW51ZTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCAwLjQ2NSAqIHNjYWxlLCBzLnRoZXRhIC0gcy53aWR0aCAqIDAuNSwgcy50aGV0YSArIHMud2lkdGggKiAwLjUpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDAuMTQ1ICogc2NhbGU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzI1MjA0Nic7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzLmFscGhhICogMC4yODtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhcEd1aWRlcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IFJpbmdTaW11bGF0aW9uLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzY2FsZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgZ2FwIG9mIFJJTkdfR0FQUykge1xuICAgICAgY29uc3QgaXNNaXNzaW9uVGFyZ2V0ID1cbiAgICAgICAgc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAgICgoc2ltLm1pc3Npb25TdGVwID09PSAxICYmIGdhcC5pZCA9PT0gJ2VuY2tlJykgfHxcbiAgICAgICAgICAoc2ltLm1pc3Npb25TdGVwID09PSAyICYmIGdhcC5pZCA9PT0gJ2tlZWxlcicpKTtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZEdhcElkID09PSBnYXAuaWQ7XG4gICAgICBjb25zdCBpc0RyYWdnaW5nID0gdGhpcy5kcmFnZ2luZ01vb25JZCAhPT0gbnVsbDtcblxuICAgICAgaWYgKCFpc01pc3Npb25UYXJnZXQgJiYgIWlzSG92ZXJlZCAmJiAhaXNEcmFnZ2luZykge1xuICAgICAgICAvLyBTdWJ0bGUgcmF6b3ItdGhpbiBnYXAgZWRnZSBzaGltbWVyXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0MiwgMTkzLCA5MCwgMC4xNiknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgZ2FwLmlubmVyUiAqIHNjYWxlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgZ2FwLm91dGVyUiAqIHNjYWxlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbihzaW0uc2ltVGltZSAqIDQuMCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgZ2FwLmNlbnRlclIgKiBzY2FsZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IChnYXAub3V0ZXJSIC0gZ2FwLmlubmVyUikgKiBzY2FsZTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzTWlzc2lvblRhcmdldFxuICAgICAgICA/IGByZ2JhKDI1NSwgMjI1LCAxNDMsICR7MC4xNCArIHB1bHNlICogMC4xNn0pYFxuICAgICAgICA6ICdyZ2JhKDE0MiwgMTk3LCAyNTUsIDAuMTQpJztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA2XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgZ2FwLmNlbnRlclIgKiBzY2FsZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzTWlzc2lvblRhcmdldCA/IDIgOiAxLjI7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc01pc3Npb25UYXJnZXRcbiAgICAgICAgPyBgcmdiYSgyNTUsIDIyNSwgMTQzLCAkezAuNTUgKyBwdWxzZSAqIDAuNH0pYFxuICAgICAgICA6ICdyZ2JhKDE0MiwgMTk3LCAyNTUsIDAuNDgpJztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdJY2VCb3VsZGVycyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IFJpbmdTaW11bGF0aW9uLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzY2FsZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gc2ltLnNpbVRpbWU7XG4gICAgY29uc3QgcGxhY2VkTW9vbnMgPSBPYmplY3QudmFsdWVzKHNpbS5tb29ucykuZmlsdGVyKChtKSA9PiBtLnBsYWNlZCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNpbS5ib3VsZGVycy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYiA9IHNpbS5ib3VsZGVyc1tpXTtcbiAgICAgIGxldCByRHJhdyA9IGIucjtcbiAgICAgIGxldCBnb2xkQm9vc3QgPSAwO1xuXG4gICAgICAvLyBTdWJ0bGUgZ3Jhdml0YXRpb25hbCB3YXZlIGRlZmxlY3Rpb24gZm9yIGJvdWxkZXJzIG5lYXIgcGxhY2VkIHNoZXBoZXJkIG1vb25zXG4gICAgICBmb3IgKGxldCBtID0gMDsgbSA8IHBsYWNlZE1vb25zLmxlbmd0aDsgbSsrKSB7XG4gICAgICAgIGNvbnN0IG1vb24gPSBwbGFjZWRNb29uc1ttXTtcbiAgICAgICAgY29uc3QgZHIgPSBiLnIgLSBtb29uLnI7XG4gICAgICAgIGlmIChNYXRoLmFicyhkcikgPCAwLjA0OCkge1xuICAgICAgICAgIGxldCBkVGhldGEgPSBiLnRoZXRhIC0gbW9vbi50aGV0YTtcbiAgICAgICAgICB3aGlsZSAoZFRoZXRhID4gTWF0aC5QSSkgZFRoZXRhIC09IE1hdGguUEkgKiAyO1xuICAgICAgICAgIHdoaWxlIChkVGhldGEgPCAtTWF0aC5QSSkgZFRoZXRhICs9IE1hdGguUEkgKiAyO1xuICAgICAgICAgIC8vIElubmVyIGljZSB0cmFpbHMgYWhlYWQgKGRUaGV0YSA+IDApLCBvdXRlciBpY2UgdHJhaWxzIGJlaGluZCAoZFRoZXRhIDwgMClcbiAgICAgICAgICBjb25zdCB3YWtlU2lnbiA9IGRyIDwgMCA/IDEgOiAtMTtcbiAgICAgICAgICBjb25zdCBhbG9uZyA9IGRUaGV0YSAqIHdha2VTaWduO1xuICAgICAgICAgIGlmIChhbG9uZyA+IC0wLjE1ICYmIGFsb25nIDwgMS4zNSkge1xuICAgICAgICAgICAgY29uc3QgZW52ID0gTWF0aC5leHAoLU1hdGgubWF4KDAsIGFsb25nKSAqIDIuMSkgKiAoMSAtIE1hdGguYWJzKGRyKSAvIDAuMDQ4KTtcbiAgICAgICAgICAgIHJEcmF3ICs9IE1hdGguc2luKGFsb25nICogMTggLSB0ICogMikgKiAwLjAwOSAqIGVudiAqICgxICsgbW9vbi50ZW5zaW9uICogMC44KTtcbiAgICAgICAgICAgIGdvbGRCb29zdCA9IE1hdGgubWF4KGdvbGRCb29zdCwgZW52ICogKDAuNCArIG1vb24udGVuc2lvbiAqIDAuNikpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZXNvbmFuY2UgcmlwcGxlIGxpZnRcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgc2ltLnJpcHBsZXMubGVuZ3RoOyBrKyspIHtcbiAgICAgICAgY29uc3QgcmlwID0gc2ltLnJpcHBsZXNba107XG4gICAgICAgIGlmIChNYXRoLmFicyhiLnIgLSByaXAub3V0ZXJXYXZlUikgPCAwLjAxOCB8fCBNYXRoLmFicyhiLnIgLSByaXAuaW5uZXJXYXZlUikgPCAwLjAxOCkge1xuICAgICAgICAgIGdvbGRCb29zdCA9IE1hdGgubWF4KGdvbGRCb29zdCwgMC45KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBkdXN0ID0gc2ltLmdldER1c3RBdChiLnIsIGIudGhldGEpO1xuICAgICAgY29uc3Qgc2hpbW1lciA9IDAuNzIgKyAwLjI4ICogTWF0aC5zaW4odCAqIDIuOCArIGIuc2hpbW1lclBoYXNlKTtcbiAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKGIudGhldGEpICogckRyYXcgKiBzY2FsZTtcbiAgICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKGIudGhldGEpICogckRyYXcgKiBzY2FsZTtcblxuICAgICAgaWYgKGdvbGRCb29zdCA+IDAuMjUpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjI4LCAxNDgsICR7TWF0aC5taW4oMSwgMC41NSArIGdvbGRCb29zdCAqIDAuNDUpfSlgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gSW50ZXJwb2xhdGUgcHVyZSBzcGFya2xpbmcgaXZvcnktd2hpdGUgdG93YXJkIGR1c3R5IGxhdmVuZGVyLXNsYXRlXG4gICAgICAgIGNvbnN0IHB1cml0eSA9IE1hdGgubWF4KDAuMTgsIDEgLSBkdXN0ICogMC44Mik7XG4gICAgICAgIGNvbnN0IGNyID0gTWF0aC5yb3VuZCgxMzUgKyAxMjAgKiBwdXJpdHkpO1xuICAgICAgICBjb25zdCBjZyA9IE1hdGgucm91bmQoMTI1ICsgMTIyICogcHVyaXR5KTtcbiAgICAgICAgY29uc3QgY2IgPSBNYXRoLnJvdW5kKDE2NSArIDY4ICogcHVyaXR5KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKCR7Y3J9LCAke2NnfSwgJHtjYn0sICR7Yi5iYXNlQnJpZ2h0bmVzcyAqIHNoaW1tZXIgKiAoMC40NSArIDAuNTUgKiBwdXJpdHkpfSlgO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzeiA9IGIuc2l6ZSAqICgxICsgZ29sZEJvb3N0ICogMC41NSk7XG4gICAgICBjdHguZmlsbFJlY3QoeCAtIHN6ICogMC41LCB5IC0gc3ogKiAwLjUsIHN6LCBzeik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHJvcGVsbGVycyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IFJpbmdTaW11bGF0aW9uLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzY2FsZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgcCBvZiBzaW0ucHJvcGVsbGVycykge1xuICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MocC50aGV0YSkgKiBwLnIgKiBzY2FsZTtcbiAgICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKHAudGhldGEpICogcC5yICogc2NhbGU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSh4LCB5KTtcbiAgICAgIGN0eC5yb3RhdGUocC50aGV0YSArIE1hdGguUEkgKiAwLjUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNDQsIDIxMiwgMC42MiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGNvbnN0IGxlbiA9IHAuc2l6ZSAqIHNjYWxlO1xuICAgICAgLy8gVHdpbiBTLXNoYXBlZCBwcm9wZWxsZXIgbG9iZXNcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLWxlbiwgLTIuNSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygtbGVuICogMC4zLCAtNCwgMCwgMCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhsZW4gKiAwLjMsIDQsIGxlbiwgMi41KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdJY2VXYXZlV2FrZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBSaW5nU2ltdWxhdGlvbixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBNT09OX0NBVEFMT0cpIHtcbiAgICAgIGNvbnN0IG1vb24gPSBzaW0ubW9vbnNbZGVmLmlkXTtcbiAgICAgIGlmICghbW9vbi5wbGFjZWQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBpbm5lckVkZ2VSID0gbW9vbi5yIC0gMC4wMjI7XG4gICAgICBjb25zdCBvdXRlckVkZ2VSID0gbW9vbi5yICsgMC4wMjI7XG5cbiAgICAgIC8vIERyYXcgc2NhbGxvcGVkIHZlcnRpY2FsIGljZS13YXZlIHdha2UgYWxvbmcgaW5uZXIgZWRnZSAobGVhZGluZykgYW5kIG91dGVyIGVkZ2UgKHRyYWlsaW5nKVxuICAgICAgdGhpcy5kcmF3U2luZ2xlV2F2ZUVkZ2UoY3R4LCBtb29uLCBpbm5lckVkZ2VSLCAxLCBkZWYud2FrZVN0cmVuZ3RoLCBzaW0uc2ltVGltZSwgY3gsIGN5LCBzY2FsZSk7XG4gICAgICB0aGlzLmRyYXdTaW5nbGVXYXZlRWRnZShjdHgsIG1vb24sIG91dGVyRWRnZVIsIC0xLCBkZWYud2FrZVN0cmVuZ3RoLCBzaW0uc2ltVGltZSwgY3gsIGN5LCBzY2FsZSk7XG5cbiAgICAgIC8vIFRvd2VyaW5nIGdsb3dpbmcgdmVydGljYWwgZ29sZGVuIHJpZGdlIHdoZW4gdGVuc2lvbiBidWlsZHMgbmVhciBhbiBlZGdlIVxuICAgICAgaWYgKG1vb24udGVuc2lvbiA+IDAuMDgpIHtcbiAgICAgICAgY29uc3QgcmlkZ2VSID0gbW9vbi5uZWFyZXN0RWRnZVIgKiBzY2FsZTtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjYgKyAwLjQgKiBNYXRoLnNpbihtb29uLnJpZGdlUHVsc2VQaGFzZSk7XG4gICAgICAgIGNvbnN0IHJpZGdlQXJjID0gMC4xNCArIG1vb24udGVuc2lvbiAqIDAuMjQ7XG4gICAgICAgIGNvbnN0IHJpZGdlTGlmdCA9ICg2ICsgbW9vbi50ZW5zaW9uICogMTgpICogKDAuODUgKyBwdWxzZSAqIDAuMjUpO1xuXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZmZkNzZiJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNCArIG1vb24udGVuc2lvbiAqIDIwO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDIyNCwgMTI4LCAkezAuMzUgKyBtb29uLnRlbnNpb24gKiAwLjY1fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi41ICsgbW9vbi50ZW5zaW9uICogMy41O1xuXG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSAyNjtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHUgPSAoaSAvIHN0ZXBzKSAqIDIgLSAxOyAvLyAtMS4uMVxuICAgICAgICAgIGNvbnN0IGFuZ2xlID0gbW9vbi50aGV0YSArIHUgKiByaWRnZUFyYztcbiAgICAgICAgICBjb25zdCBiZWxsID0gTWF0aC5jb3ModSAqIE1hdGguUEkgKiAwLjUpO1xuICAgICAgICAgIGNvbnN0IHBlYWsgPSBiZWxsICogYmVsbCAqIHJpZGdlTGlmdCAqICgwLjcgKyAwLjMgKiBNYXRoLnNpbih1ICogMTAgKyBzaW0uc2ltVGltZSAqIDgpKTtcbiAgICAgICAgICBjb25zdCByYWQgPSByaWRnZVIgKyAobW9vbi5uZWFyZXN0RWRnZVIgPiBtb29uLnIgPyBwZWFrIDogLXBlYWspO1xuICAgICAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiByYWQ7XG4gICAgICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKGFuZ2xlKSAqIHJhZDtcbiAgICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NpbmdsZVdhdmVFZGdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIG1vb246IFNoZXBoZXJkTW9vbixcbiAgICBlZGdlUjogbnVtYmVyLFxuICAgIGRpcmVjdGlvbjogMSB8IC0xLFxuICAgIHN0cmVuZ3RoOiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzY2FsZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBhcmNTcGFuID0gMS4yNTtcbiAgICBjb25zdCBzZWdtZW50cyA9IDU2O1xuICAgIGNvbnN0IGJhc2VBbXAgPSAoMC4wMDggKyBtb29uLmVkZ2VQcm94aW1pdHkgKiAwLjAxMSArIG1vb24udGVuc2lvbiAqIDAuMDA4KSAqIHN0cmVuZ3RoO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnbWVudHM7IGkrKykge1xuICAgICAgY29uc3QgZiA9IGkgLyBzZWdtZW50cztcbiAgICAgIGNvbnN0IGFuZ2xlID0gbW9vbi50aGV0YSArIGRpcmVjdGlvbiAqIGYgKiBhcmNTcGFuO1xuICAgICAgY29uc3QgZW52ZWxvcGUgPSBNYXRoLnNpbihNYXRoLm1pbigxLCBmICogNSkgKiBNYXRoLlBJICogMC41KSAqIE1hdGguZXhwKC1mICogMi4yKTtcbiAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbihmICogMjYgLSB0aW1lICogMy41KSAqIGJhc2VBbXAgKiBlbnZlbG9wZTtcbiAgICAgIGNvbnN0IHJyID0gKGVkZ2VSICsgd2F2ZSkgKiBzY2FsZTtcbiAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKGFuZ2xlKSAqIHJyO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogcnI7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG5cbiAgICBjb25zdCBnbG93QWxwaGEgPSAwLjU1ICsgbW9vbi50ZW5zaW9uICogMC40MjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBtb29uLnRlbnNpb24gPiAwLjM1XG4gICAgICA/IGByZ2JhKDI1NSwgMjI0LCAxMzgsICR7Z2xvd0FscGhhfSlgXG4gICAgICA6IGByZ2JhKDI1NSwgMjQ5LCAyMzAsICR7Z2xvd0FscGhhfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjIgKyBtb29uLnRlbnNpb24gKiAxLjY7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gbW9vbi50ZW5zaW9uID4gMC4zNSA/ICcjZjJjMTVhJyA6ICcjZmZlOGE4JztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwICsgbW9vbi50ZW5zaW9uICogMTI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIHZlcnRpY2FsIGljZS13YXZlIGNyZXN0IHNoaW1tZXIgdGlja3MgZm9yIDNEIGhlaWdodCByZWFkYWJpbGl0eVxuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDIzOCwgMTc2LCAkezAuMjggKyBtb29uLnRlbnNpb24gKiAwLjR9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBmb3IgKGxldCBpID0gNDsgaSA8IHNlZ21lbnRzOyBpICs9IDUpIHtcbiAgICAgIGNvbnN0IGYgPSBpIC8gc2VnbWVudHM7XG4gICAgICBjb25zdCBhbmdsZSA9IG1vb24udGhldGEgKyBkaXJlY3Rpb24gKiBmICogYXJjU3BhbjtcbiAgICAgIGNvbnN0IGVudmVsb3BlID0gTWF0aC5zaW4oTWF0aC5taW4oMSwgZiAqIDUpICogTWF0aC5QSSAqIDAuNSkgKiBNYXRoLmV4cCgtZiAqIDIuMik7XG4gICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4oZiAqIDI2IC0gdGltZSAqIDMuNSkgKiBiYXNlQW1wICogZW52ZWxvcGU7XG4gICAgICBpZiAoTWF0aC5hYnMod2F2ZSkgPCAwLjAwMikgY29udGludWU7XG4gICAgICBjb25zdCByMCA9IGVkZ2VSICogc2NhbGU7XG4gICAgICBjb25zdCByMSA9IChlZGdlUiArIHdhdmUgKiAxLjQ1KSAqIHNjYWxlO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCArIE1hdGguY29zKGFuZ2xlKSAqIHIwLCBjeSArIE1hdGguc2luKGFuZ2xlKSAqIHIwKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiByMSwgY3kgKyBNYXRoLnNpbihhbmdsZSkgKiByMSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSZXNvbmFuY2VSaXBwbGVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogUmluZ1NpbXVsYXRpb24sXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHNjYWxlOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCByaXAgb2Ygc2ltLnJpcHBsZXMpIHtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gcmlwLmFnZSAvIHJpcC5tYXhBZ2U7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsICgxIC0gcHJvZ3Jlc3MpICogKDEgLSBwcm9ncmVzcyAqIDAuMykpO1xuXG4gICAgICBjb25zdCBkcmF3UmluZyA9IChyTm9ybTogbnVtYmVyLCB3aWR0aFB4OiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHJOb3JtIDwgU0FUVVJOX1JBRElVUyArIDAuMDMgfHwgck5vcm0gPiAwLjk4KSByZXR1cm47XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIHJOb3JtICogc2NhbGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyMjgsIDEzOCwgJHthbHBoYSAqIDAuOX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IHdpZHRoUHg7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZmZkNjZiJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxODtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIElubmVyIGNyaXNwIGl2b3J5IGhhcm1vbmljIGVjaG9cbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgKHJOb3JtIC0gMC4wMTIpICogc2NhbGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyNTAsIDIzNSwgJHthbHBoYSAqIDAuNDh9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLCB3aWR0aFB4ICogMC40NSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH07XG5cbiAgICAgIGRyYXdSaW5nKHJpcC5vdXRlcldhdmVSLCAzLjYgKiAoMSAtIHByb2dyZXNzICogMC41KSk7XG4gICAgICBkcmF3UmluZyhyaXAuaW5uZXJXYXZlUiwgMi44ICogKDEgLSBwcm9ncmVzcyAqIDAuNSkpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2F0dXJuU2hhZG93KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBzY2FsZTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gU3VidGxlIHBsYW5ldGFyeSBzaGFkb3cgY2FzdCBvbnRvIHRoZSB1cHBlci1yaWdodCByaW5nc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGN0eC5yb3RhdGUoLU1hdGguUEkgKiAwLjIyKTtcbiAgICBjb25zdCBzaGFkb3dHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIHNjYWxlICogMC45NSwgMCk7XG4gICAgc2hhZG93R3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNCwgNiwgMTgsIDAuNzIpJyk7XG4gICAgc2hhZG93R3JhZC5hZGRDb2xvclN0b3AoMC43NSwgJ3JnYmEoNCwgNiwgMTgsIDAuNDgpJyk7XG4gICAgc2hhZG93R3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNCwgNiwgMTgsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNoYWRvd0dyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yZWN0KDAsIC1TQVRVUk5fUkFESVVTICogc2NhbGUgKiAwLjk2LCBzY2FsZSAqIDAuOTQsIFNBVFVSTl9SQURJVVMgKiBzY2FsZSAqIDEuOTIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NoZXBoZXJkTW9vbnMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBSaW5nU2ltdWxhdGlvbixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBNT09OX0NBVEFMT0cpIHtcbiAgICAgIGNvbnN0IG1vb24gPSBzaW0ubW9vbnNbZGVmLmlkXTtcbiAgICAgIGlmICghbW9vbi5wbGFjZWQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyhtb29uLnRoZXRhKSAqIG1vb24uciAqIHNjYWxlO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4obW9vbi50aGV0YSkgKiBtb29uLnIgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzaW0uc2VsZWN0ZWRNb29uID09PSBkZWYuaWQ7XG4gICAgICBjb25zdCBiYXNlUmFkaXVzID0gZGVmLmlkID09PSAncHJvbWV0aGV1cycgPyA3LjUgOiBkZWYuaWQgPT09ICdwYW4nID8gNi41IDogNS41O1xuXG4gICAgICAvLyBUZW5zaW9uIGFyYyByaW5nIGFyb3VuZCB0aGUgbW9vblxuICAgICAgaWYgKG1vb24udGVuc2lvbiA+IDAuMDMpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHgsIHksIGJhc2VSYWRpdXMgKyA5LCAtTWF0aC5QSSAqIDAuNSwgLU1hdGguUEkgKiAwLjUgKyBtb29uLnRlbnNpb24gKiBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IG1vb24udGVuc2lvbiA+PSAwLjcyID8gJyNmZmU0OGEnIDogJyNmMmMxNWEnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmZmQ2NmInO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0aW9uIGhhbG9cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh4LCB5LCBiYXNlUmFkaXVzICsgNS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjQ1LCAyMTIsIDAuNjUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBNb29uIGJvZHlcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBtb29uLnRlbnNpb24gPiAwLjQgPyAnI2ZmZTA4MicgOiBkZWYuZ2xvd0NvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMiArIG1vb24udGVuc2lvbiAqIDE0O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGRlZi5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgYmFzZVJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIENsZWFuIGRpZWdldGljIGxhYmVsXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMTIsIDMyLCAwLjc4KSc7XG4gICAgICBjb25zdCBsYWJlbCA9IGRlZi5uYW1lO1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoICsgMTA7XG4gICAgICBjdHguZmlsbFJlY3QoeCAtIHR3ICogMC41LCB5IC0gYmFzZVJhZGl1cyAtIDI0LCB0dywgMTcpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IG1vb24udGVuc2lvbiA+PSAwLjcyID8gJyNmZmU0OGEnIDogJyNmOGYyZTInO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCB4LCB5IC0gYmFzZVJhZGl1cyAtIDExKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NhdHVybkdsb2JlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzY2FsZTogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgciA9IFNBVFVSTl9SQURJVVMgKiBzY2FsZTtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gU29mdCBnb2xkZW4gYXRtb3NwaGVyaWMgYXVyYVxuICAgIGNvbnN0IGF1cmEgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCByICogMC44NSwgY3gsIGN5LCByICogMS4yNCk7XG4gICAgYXVyYS5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQyLCAxOTMsIDkwLCAwLjI4KScpO1xuICAgIGF1cmEuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0MiwgMTkzLCA5MCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYXVyYTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAxLjI0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENsaXAgdG8gcGxhbmV0IGRpc2NcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gSXZvcnktZ29sZCBhdG1vc3BoZXJpYyBiYXNlIGdyYWRpZW50XG4gICAgY29uc3QgYmFzZSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCAtIHIgKiAwLjMyLCBjeSAtIHIgKiAwLjI4LCByICogMC4xLCBjeCwgY3ksIHIgKiAxLjE1KTtcbiAgICBiYXNlLmFkZENvbG9yU3RvcCgwLCAnI2ZmZjdlMCcpO1xuICAgIGJhc2UuYWRkQ29sb3JTdG9wKDAuNDIsICcjZThjYjhiJyk7XG4gICAgYmFzZS5hZGRDb2xvclN0b3AoMC43OCwgJyNiNThkNGYnKTtcbiAgICBiYXNlLmFkZENvbG9yU3RvcCgxLCAnIzNiMmUzZCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYXNlO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHIsIGN5IC0gciwgciAqIDIsIHIgKiAyKTtcblxuICAgIC8vIFN1YnRsZSBjb25jZW50cmljIHBvbGFyIGF0bW9zcGhlcmljIGJhbmRzICh0b3AtZG93biB2aWV3IG9mIFNhdHVybidzIHBvbGUhKVxuICAgIGNvbnN0IGJhbmRSYWRpaSA9IFswLjg0LCAwLjY4LCAwLjUyLCAwLjM1XTtcbiAgICBiYW5kUmFkaWkuZm9yRWFjaCgoYnIsIGlkeCkgPT4ge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHIgKiBiciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaWR4ICUgMiA9PT0gMCA/ICdyZ2JhKDI1NSwgMjQ4LCAyMjQsIDAuMjIpJyA6ICdyZ2JhKDEyMiwgOTIsIDU0LCAwLjIyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gciAqIDAuMDg1O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gSWNvbmljIE5vcnRoIFBvbGFyIEhleGFnb24hXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZSh0aW1lICogMC4wNCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IGhleFIgPSByICogMC4yNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gNikgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGh4ID0gTWF0aC5jb3MoYSkgKiBoZXhSO1xuICAgICAgY29uc3QgaHkgPSBNYXRoLnNpbihhKSAqIGhleFI7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhoeCwgaHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKGh4LCBoeSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDIsIDE5NywgMjU1LCAwLjQyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU0LCA3OCwgMTI4LCAwLjMyKSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU29mdCBjcmVzY2VudCBuaWdodC1zaWRlIHNoYWRvdyBtYXRjaGluZyB0aGUgcmluZyBzaGFkb3cgYW5nbGVcbiAgICBjb25zdCBuaWdodEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY3ggLSByICogMC42LCBjeSArIHIgKiAwLjYsIGN4ICsgciAqIDAuOSwgY3kgLSByICogMC44KTtcbiAgICBuaWdodEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDYsIDksIDI0LCAwKScpO1xuICAgIG5pZ2h0R3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoNiwgOSwgMjQsIDAuMTQpJyk7XG4gICAgbmlnaHRHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg2LCA5LCAyNCwgMC43MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbmlnaHRHcmFkO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHIsIGN5IC0gciwgciAqIDIsIHIgKiAyKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDcmlzcCByaW0gb3V0bGluZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjM2LCAxNzgsIDAuNDIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1pvbmVMYWJlbHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBSaW5nU2ltdWxhdGlvbixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuXG4gICAgY29uc3QgbGFiZWxzID0gW1xuICAgICAgeyB0ZXh0OiAnQ0FTU0lOSSBESVYuJywgcjogMC41ODIsIGFuZ2xlOiAtTWF0aC5QSSAqIDAuNjgsIGhpZ2hsaWdodDogZmFsc2UgfSxcbiAgICAgIHsgdGV4dDogJ0VOQ0tFIEdBUCcsIHI6IDAuNzQ2LCBhbmdsZTogTWF0aC5QSSAqIDAuMjIsIGhpZ2hsaWdodDogc2ltLm1pc3Npb25TdGVwID09PSAxIH0sXG4gICAgICB7IHRleHQ6ICdLRUVMRVIgR0FQJywgcjogMC44MzYsIGFuZ2xlOiBNYXRoLlBJICogMC43OCwgaGlnaGxpZ2h0OiBzaW0ubWlzc2lvblN0ZXAgPT09IDIgfSxcbiAgICAgIHsgdGV4dDogJ0YgUklORycsIHI6IDAuOTEyLCBhbmdsZTogLU1hdGguUEkgKiAwLjI1LCBoaWdobGlnaHQ6IGZhbHNlIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgbGJsIG9mIGxhYmVscykge1xuICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MobGJsLmFuZ2xlKSAqIGxibC5yICogc2NhbGU7XG4gICAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbihsYmwuYW5nbGUpICogbGJsLnIgKiBzY2FsZTtcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxibC50ZXh0KS53aWR0aCArIDEwO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gbGJsLmhpZ2hsaWdodCA/ICdyZ2JhKDU0LCA0MiwgMTYsIDAuODgpJyA6ICdyZ2JhKDksIDE0LCAzNCwgMC43MiknO1xuICAgICAgY3R4LmZpbGxSZWN0KHggLSB0dyAqIDAuNSwgeSAtIDksIHR3LCAxNik7XG4gICAgICBpZiAobGJsLmhpZ2hsaWdodCkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyNSwgMTQzLCAwLjgpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KHggLSB0dyAqIDAuNSwgeSAtIDksIHR3LCAxNik7XG4gICAgICB9XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBsYmwuaGlnaGxpZ2h0ID8gJyNmZmU0OGEnIDogJ3JnYmEoMjI0LCAyMTgsIDIwNSwgMC44MiknO1xuICAgICAgY3R4LmZpbGxUZXh0KGxibC50ZXh0LCB4LCB5ICsgMyk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFJpbmdTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7XG4gIENPTkNFUFRTLFxuICBNSVNTSU9OX1NURVBTLFxuICBNT09OX0NBVEFMT0csXG4gIHR5cGUgQ29uY2VwdElkLFxuICB0eXBlIE1vb25JZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogUmluZ1NpbXVsYXRpb247XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIGlzVG91Y2ggPSBmYWxzZTtcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHVpUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlzc2lvblN0ZXBUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pc3Npb25UZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxXYXZlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxEdXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxBZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb29uRG9jazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQWdlVG9vbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR3VpZGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRyaWdnZXJSaXBwbGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkR1c3RCdXJzdDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYWdlUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVzdEljZVBjdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXN0RHVzdEJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXN0RHVzdFZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXN0U2xpZGVyVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhZ2VTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgZXN0RmVlZGJhY2s6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0RmFjdDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBndWlkZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBndWlkZUxpc3Q6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0VGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogUmluZ1NpbXVsYXRpb24sIHNvdW5kOiBTb3VuZEVuZ2luZSkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLmlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMudWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKSE7XG4gICAgdGhpcy5taXNzaW9uU3RlcFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLXN0ZXAtdGFnJykhO1xuICAgIHRoaXMubWlzc2lvblRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlzc2lvbi10ZXh0JykhO1xuICAgIHRoaXMudGVsV2F2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWwtd2F2ZScpITtcbiAgICB0aGlzLnRlbER1c3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLWR1c3QnKSE7XG4gICAgdGhpcy50ZWxBZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLWFnZScpITtcbiAgICB0aGlzLnRlbFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbC1zY29yZScpITtcbiAgICB0aGlzLm1vb25Eb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vb24tZG9jaycpITtcbiAgICB0aGlzLmJ0bkFnZVRvb2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFnZS10b29sJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blRyaWdnZXJSaXBwbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRyaWdnZXItcmlwcGxlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5EdXN0QnVyc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWR1c3QtYnVyc3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5hZ2VQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhZ2UtcGFuZWwnKSE7XG4gICAgdGhpcy5lc3RJY2VQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXN0LWljZS1wY3QnKSE7XG4gICAgdGhpcy5lc3REdXN0QmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VzdC1kdXN0LWJhcicpITtcbiAgICB0aGlzLmVzdER1c3RWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXN0LWR1c3QtdmFsJykhO1xuICAgIHRoaXMuZXN0U2xpZGVyVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VzdC1zbGlkZXItdmFsJykhO1xuICAgIHRoaXMuYWdlU2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FnZS1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuZXN0RmVlZGJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXN0LWZlZWRiYWNrJykhO1xuXG4gICAgdGhpcy5jb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgICB0aGlzLmNvbmNlcHRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10YWcnKSE7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgICB0aGlzLmNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgICB0aGlzLmNvbmNlcHRGYWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZmFjdCcpITtcblxuICAgIHRoaXMuZ3VpZGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1tb2RhbCcpITtcbiAgICB0aGlzLmd1aWRlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1saXN0JykhO1xuICAgIHRoaXMudG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJNb29uRG9jaygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1taXNzaW9uJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1zYW5kYm94Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydEdhbWUodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFnZVRvb2wuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnRvZ2dsZUFnZVBhbmVsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWFnZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuYWdlUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0bkFnZVRvb2wuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFnZVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuZXN0U2xpZGVyVmFsLnRleHRDb250ZW50ID0gYCR7dGhpcy5hZ2VTbGlkZXIudmFsdWV9IE15cmA7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhbGlicmF0ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLmFnZVNsaWRlci52YWx1ZSk7XG4gICAgICBjb25zdCByZXMgPSB0aGlzLnNpbS5jYWxpYnJhdGVBZ2UodmFsKTtcbiAgICAgIGlmIChyZXMub2spIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2FsaWJyYXRlU3VjY2VzcygpO1xuICAgICAgICB0aGlzLmVzdEZlZWRiYWNrLmNsYXNzTmFtZSA9ICdmZWVkYmFjay1ib3ggc3VjY2Vzcyc7XG4gICAgICAgIHRoaXMuZXN0RmVlZGJhY2suaW5uZXJIVE1MID0gYDxzdHJvbmc+U3BvdCBvbiE8L3N0cm9uZz4gQXQgdGhpcyBkdXN0IGxldmVsLCBTYXR1cm4ncyByaW5ncyBhcHBlYXIgfjxzdHJvbmc+JHtyZXMuZXhwZWN0ZWRNeXJ9IE1pbGxpb24gWWVhcnM8L3N0cm9uZz4gb2xkXHUyMDE0ZmFyIHlvdW5nZXIgdGhhbiBTYXR1cm4gaXRzZWxmICg0LDUwMCBNeXIpIWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IGhpbnQgPSB2YWwgPCByZXMuZXhwZWN0ZWRNeXIgPyAnaGlnaGVyJyA6ICdsb3dlcic7XG4gICAgICAgIHRoaXMuZXN0RmVlZGJhY2suY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJveCc7XG4gICAgICAgIHRoaXMuZXN0RmVlZGJhY2suaW5uZXJIVE1MID0gYENsb3NlISBUcnkgc2xpZGluZyA8c3Ryb25nPiR7aGludH08L3N0cm9uZz4gdG93YXJkIDxzdHJvbmc+RHVzdCUgXHUwMEQ3IDEyIE15cjwvc3Ryb25nPiAoYXJvdW5kICR7TWF0aC5yb3VuZChyZXMuZXhwZWN0ZWRNeXIgLyAxMCkgKiAxMH0gTXlyKS5gO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR3VpZGVNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgY2xvc2VHdWlkZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLm1vZGFsUGF1c2VkID0gdGhpcy5hY3RpdmVDb25jZXB0ICE9PSBudWxsO1xuICAgIH07XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1ndWlkZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlR3VpZGUpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtZG9uZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlR3VpZGUpO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UcmlnZ2VyUmlwcGxlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0udHJpZ2dlclJlc29uYW5jZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EdXN0QnVyc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5hZGREdXN0U2hvd2VyKDAuMTYpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnNwZWVkTXVsdGlwbGllciA9IHRoaXMuc2ltLnNwZWVkTXVsdGlwbGllciA9PT0gMSA/IDEuOCA6IHRoaXMuc2ltLnNwZWVkTXVsdGlwbGllciA9PT0gMS44ID8gMC41IDogMTtcbiAgICAgIHRoaXMuYnRuU3BlZWQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5zcGVlZE11bHRpcGxpZXJ9eCBTcGVlZGA7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmRpc21pc3NDb25jZXB0TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIC8vIFNpbXVsYXRpb24gZXZlbnRzXG4gICAgdGhpcy5zaW0ub24oJ2NvbmNlcHRVbmxvY2tlZCcsIChpZCkgPT4ge1xuICAgICAgdGhpcy5lbnF1ZXVlQ29uY2VwdChpZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignbWlzc2lvbkFkdmFuY2VkJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJNb29uRG9jaygpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignbW9vblBsYWNlZCcsIChtb29uSWQpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheU1vb25QbGFjZShtb29uSWQgPT09ICdkYXBobmlzJyA/IDEuMjUgOiBtb29uSWQgPT09ICdwcm9tZXRoZXVzJyA/IDAuODUgOiAxLjApO1xuICAgICAgdGhpcy5yZW5kZXJNb29uRG9jaygpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbigncmlwcGxlUmVsZWFzZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlSZXNvbmFuY2VSaXBwbGUoKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3RlbnNpb25QdWxzZScsICh0ZW5zaW9uKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUZW5zaW9uUHVsc2UodGVuc2lvbik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbigndG9hc3QnLCAobXNnKSA9PiB7XG4gICAgICB0aGlzLnNob3dUb2FzdChtc2cpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyTW9vbkRvY2soKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZShzYW5kYm94OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0uc3RhcnRNaXNzaW9uKHNhbmRib3gpO1xuICAgIHRoaXMucmVuZGVyTW9vbkRvY2soKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIGlmIChzYW5kYm94KSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnRnJlZS1TY3VscHQgTGFiIGFjdGl2ZSEgQWxsIHNoZXBoZXJkIG1vb25zIHVubG9ja2VkLicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVBZ2VQYW5lbCgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0hpZGRlbiA9IHRoaXMuYWdlUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5idG5BZ2VUb29sLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFpc0hpZGRlbik7XG4gICAgaWYgKCFpc0hpZGRlbikge1xuICAgICAgdGhpcy5yZWZyZXNoVGVsZW1ldHJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5HdWlkZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGFsbENvbmNlcHRzID0gT2JqZWN0LnZhbHVlcyhDT05DRVBUUyk7XG4gICAgZm9yIChjb25zdCBjIG9mIGFsbENvbmNlcHRzKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2ltLnVubG9ja2VkQ29uY2VwdHMuaGFzKGMuaWQpIHx8IHRoaXMuc2ltLnNhbmRib3hNb2RlO1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2d1aWRlLWVudHJ5JztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxoND4ke2MudGl0bGV9ICR7dW5sb2NrZWQgPyAnJyA6ICc8c3BhbiBzdHlsZT1cImNvbG9yOiM4ZWM1ZmY7Zm9udC1zaXplOjExcHg7Zm9udC13ZWlnaHQ6NDAwO1wiPihEaXNjb3ZlciBpbiBMYWIpPC9zcGFuPid9PC9oND5cbiAgICAgICAgPHA+JHtjLmJvZHl9PC9wPlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbi10b3A6NnB4O2NvbG9yOiNmMmMxNWE7Zm9udC1zaXplOjEycHg7XCI+JHtjLmZhY3R9PC9wPlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ3VpZGVMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpbS5tb2RhbFBhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwcml2YXRlIGVucXVldWVDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0ID09PSBpZCB8fCB0aGlzLmNvbmNlcHRRdWV1ZS5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGlkKTtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgdGhpcy5zaG93TmV4dENvbmNlcHQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dOZXh0Q29uY2VwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKSA/PyBudWxsO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG5leHQ7XG4gICAgaWYgKCFuZXh0KSB7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLm1vZGFsUGF1c2VkID0gIXRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbbmV4dF07XG4gICAgdGhpcy5jb25jZXB0VGFnLnRleHRDb250ZW50ID0gYE5ldyBEaXNjb3ZlcnkgXHUyMDIyICR7ZW50cnkudGFnfWA7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBlbnRyeS50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gZW50cnkuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRGYWN0LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7ZW50cnkuZmFjdC5zcGxpdCgnOicpWzBdfTo8L3N0cm9uZz4ke2VudHJ5LmZhY3Quc2xpY2UoZW50cnkuZmFjdC5pbmRleE9mKCc6JykgKyAxKX1gO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2ltLm1vZGFsUGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLnNvdW5kLnBsYXlDb25jZXB0Q2hpbWUoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzQ29uY2VwdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd05leHRDb25jZXB0KCk7XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuICF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8ICF0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gbnVsbDtcbiAgICB9LCAzNjAwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTRlggT24nO1xuICB9XG5cbiAgcHVibGljIHJlbmRlck1vb25Eb2NrKCk6IHZvaWQge1xuICAgIHRoaXMubW9vbkRvY2suaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgTU9PTl9DQVRBTE9HKSB7XG4gICAgICBjb25zdCBtb29uID0gdGhpcy5zaW0ubW9vbnNbZGVmLmlkXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zaW0uaXNNb29uVW5sb2NrZWQoZGVmLmlkKTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5zaW0uc2VsZWN0ZWRNb29uID09PSBkZWYuaWQ7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgbW9vbi1jYXJkJHtzZWxlY3RlZCA/ICcgc2VsZWN0ZWQnIDogJyd9JHttb29uLnBsYWNlZCA/ICcgcGxhY2VkJyA6ICcnfSR7dW5sb2NrZWQgPyAnJyA6ICcgbG9ja2VkJ31gO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnZGF0YS1tb29uJywgZGVmLmlkKTtcblxuICAgICAgY29uc3Qgc3RhdHVzVGV4dCA9ICF1bmxvY2tlZFxuICAgICAgICA/IGBVbmxvY2tzIFN0ZXAgJHtkZWYudW5sb2NrU3RlcH1gXG4gICAgICAgIDogbW9vbi5wbGFjZWRcbiAgICAgICAgICA/IGAke2RlZi5zcGVjaWFsdHl9IFx1MjAyMiBBY3RpdmVgXG4gICAgICAgICAgOiBgJHtkZWYuc3BlY2lhbHR5fSBcdTIwMjIgUGxhY2VgO1xuXG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cIm1vb24tZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiByYWRpYWwtZ3JhZGllbnQoY2lyY2xlIGF0IDM1JSAzNSUsICNmZmZmZmYsICR7ZGVmLmNvbG9yfSA1NSUsICR7ZGVmLmdsb3dDb2xvcn0pO1wiPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJtb29uLWluZm9cIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vb24tbmFtZVwiPiR7ZGVmLm5hbWV9IDxzcGFuIHN0eWxlPVwiZm9udC13ZWlnaHQ6NDAwO2ZvbnQtc2l6ZToxMXB4O2NvbG9yOiNjOWMzYjg7XCI+JHtkZWYuZGlhbWV0ZXJLbX1rbTwvc3Bhbj48L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb29uLXN1YlwiPiR7c3RhdHVzVGV4dH08L3NwYW4+XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgIGA7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCF1bmxvY2tlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0ZWRNb29uID0gZGVmLmlkIGFzIE1vb25JZDtcbiAgICAgICAgdGhpcy5yZW5kZXJNb29uRG9jaygpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMubW9vbkRvY2suYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVmcmVzaEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gTUlTU0lPTl9TVEVQU1tNYXRoLm1pbihNSVNTSU9OX1NURVBTLmxlbmd0aCAtIDEsIE1hdGgubWF4KDAsIHRoaXMuc2ltLm1pc3Npb25TdGVwIC0gMSkpXTtcbiAgICB0aGlzLm1pc3Npb25TdGVwVGFnLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLm1pc3Npb25UZXh0LnRleHRDb250ZW50ID0gdGhpcy5pc1RvdWNoID8gc3RlcC5pbnN0cnVjdGlvblRvdWNoIDogc3RlcC5pbnN0cnVjdGlvbkRlc2t0b3A7XG5cbiAgICAvLyBIaWdobGlnaHQgUmluZyBBZ2UgTGFiIGJ1dHRvbiBvbiBNaXNzaW9uIDRcbiAgICB0aGlzLmJ0bkFnZVRvb2wuY2xhc3NMaXN0LnRvZ2dsZSgncHVsc2UtYXR0ZW50aW9uJywgdGhpcy5zaW0ubWlzc2lvblN0ZXAgPT09IDQgJiYgdGhpcy5hZ2VQYW5lbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKTtcblxuICAgIC8vIFNob3cgRHVzdCBTaG93ZXIgYnV0dG9uIGluIEZyZWUtU2N1bHB0IExhYiBvciBhZnRlciBTdGVwIDNcbiAgICB0aGlzLmJ0bkR1c3RCdXJzdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNpbS5taXNzaW9uU3RlcCA8IDQgJiYgIXRoaXMuc2ltLnNhbmRib3hNb2RlKTtcblxuICAgIHRoaXMucmVmcmVzaFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIHJlZnJlc2hUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuc2ltLmdldFRlbGVtZXRyeSgpO1xuICAgIHRoaXMudGVsV2F2ZS50ZXh0Q29udGVudCA9IGAke3Qud2F2ZUhlaWdodEttLnRvRml4ZWQoMSl9IGttYDtcbiAgICB0aGlzLnRlbER1c3QudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHQuZHVzdFBjdCl9JWA7XG4gICAgdGhpcy50ZWxBZ2UudGV4dENvbnRlbnQgPSBgJHt0LmVzdGltYXRlZEFnZU15cn0gTXlyYDtcbiAgICB0aGlzLnRlbFNjb3JlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uc2NvcmV9YDtcblxuICAgIC8vIFNob3cgY29udGV4dHVhbCBSZWxlYXNlIEdvbGRlbiBSaXBwbGUgYnV0dG9uIHdoZW4gYW55IG1vb24gaGFzIGhpZ2ggZWRnZSB0ZW5zaW9uXG4gICAgdGhpcy5idG5UcmlnZ2VyUmlwcGxlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHQucmVhZHlSaXBwbGVNb29uSWQgPT09IG51bGwpO1xuXG4gICAgLy8gVXBkYXRlIFJpbmcgQWdlIEVzdGltYXRvciBsaXZlIG1ldGVycyBpZiBvcGVuXG4gICAgaWYgKCF0aGlzLmFnZVBhbmVsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuZXN0SWNlUGN0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0LmljZVB1cml0eVBjdCl9JWA7XG4gICAgICB0aGlzLmVzdER1c3RWYWwudGV4dENvbnRlbnQgPSBgJHt0LmR1c3RQY3QudG9GaXhlZCgxKX0lYDtcbiAgICAgIHRoaXMuZXN0RHVzdEJhci5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgTWF0aC5tYXgoMiwgdC5kdXN0UGN0KSl9JWA7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBSaW5nUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IFJpbmdTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IE1PT05fQ0FUQUxPRywgUklOR19HQVBTLCB0eXBlIE1vb25JZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5cbmludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgaGlnaFNjb3JlOiBudW1iZXI7XG4gIGJlc3RNaXNzaW9uU3RlcDogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdE1pc3Npb25TdGVwOiAxLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIHRvIGxvYWQgYmVmb3JlIGZpcnN0IGNhbnZhcyB0ZXh0IGRyYXdcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB3aW5kb3cuc2V0VGltZW91dChyZXNvbHZlLCA0MDApKSxcbiAgICBdKTtcbiAgfVxuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFjYW52YXMpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZ2FtZS1jYW52YXMnKTtcblxuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZEVuZ2luZSgpO1xuICBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IFJpbmdTaW11bGF0aW9uKCk7XG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IFJpbmdSZW5kZXJlcihjYW52YXMpO1xuICBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoc2ltLCBzb3VuZCk7XG5cbiAgLy8gSHlkcmF0ZSBwZXJzaXN0ZW50IGhpZ2ggc2NvcmUgdmlhIHBsYXRmb3JtIHN0b3JhZ2VcbiAgdHJ5IHtcbiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPignc2F0dXJuX3Jpbmdfc2N1bHB0b3JfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICBzaW0uaGlnaFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyBzYXZlZC5oaWdoU2NvcmUgOiAwO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHN0b3JhZ2UgZmFpbHVyZXNcbiAgfVxuXG4gIGNvbnN0IHVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+ICh7XG4gICAgICBzYXR1cm5fcmluZ19zY3VscHRvcl92MToge1xuICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHNpbS5oaWdoU2NvcmUsIHNpbS5zY29yZSksXG4gICAgICAgIGJlc3RNaXNzaW9uU3RlcDogc2ltLm1pc3Npb25TdGVwLFxuICAgICAgfSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH0sXG4gICk7XG5cbiAgc2ltLm9uKCdtaXNzaW9uQWR2YW5jZWQnLCAoKSA9PiB7XG4gICAgc2F2ZVN0YXRlKCdzYXR1cm5fcmluZ19zY3VscHRvcl92MScsIHtcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoc2ltLmhpZ2hTY29yZSwgc2ltLnNjb3JlKSxcbiAgICAgIGJlc3RNaXNzaW9uU3RlcDogc2ltLm1pc3Npb25TdGVwLFxuICAgIH0pLmNhdGNoKCgpID0+IHt9KTtcbiAgfSk7XG5cbiAgLy8gUG9pbnRlciBpbnRlcmFjdGlvbjogY2xpY2svdGFwIHRvIHBsYWNlIG9yIHNlbGVjdCBhIHNoZXBoZXJkIG1vb24sIGRyYWcgdG8gc2N1bHB0IHJhZGlhbCBvcmJpdFxuICBsZXQgYWN0aXZlUG9pbnRlcklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRyYWdnaW5nTW9vbjogTW9vbklkIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3QgZmluZE1vb25OZWFyID0gKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogTW9vbklkIHwgbnVsbCA9PiB7XG4gICAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBweCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgcHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgbGV0IGJlc3Q6IE1vb25JZCB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IDMwOyAvLyBHZW5lcm91cyAzMHB4IHRvdWNoIGdyYWIgcmFkaXVzXG5cbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBNT09OX0NBVEFMT0cpIHtcbiAgICAgIGNvbnN0IG0gPSBzaW0ubW9vbnNbZGVmLmlkXTtcbiAgICAgIGlmICghbS5wbGFjZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcG9zID0gcmVuZGVyZXIucG9sYXJUb1NjcmVlbihtLnIsIG0udGhldGEpO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocHggLSBwb3MueCwgcHkgLSBwb3MueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IGRlZi5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH07XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB1aS5pc01vZGFsT3BlbigpKSByZXR1cm47XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IGhpdE1vb24gPSBmaW5kTW9vbk5lYXIoZXYuY2xpZW50WCwgZXYuY2xpZW50WSk7XG4gICAgYWN0aXZlUG9pbnRlcklkID0gZXYucG9pbnRlcklkO1xuICAgIGNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZT8uKGV2LnBvaW50ZXJJZCk7XG5cbiAgICBpZiAoaGl0TW9vbikge1xuICAgICAgLy8gSWYgbW9vbiBpcyByZWFkeSBmb3IgYSBHb2xkZW4gUmlwcGxlIGFuZCB0YXBwZWQgY2xlYW5seSwgcmVsZWFzZSBpdCBvciBzdGFydCBkcmFnZ2luZ1xuICAgICAgc2ltLnNlbGVjdGVkTW9vbiA9IGhpdE1vb247XG4gICAgICBkcmFnZ2luZ01vb24gPSBoaXRNb29uO1xuICAgICAgcmVuZGVyZXIuZHJhZ2dpbmdNb29uSWQgPSBoaXRNb29uO1xuICAgICAgdWkucmVuZGVyTW9vbkRvY2soKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB7IHIsIHRoZXRhIH0gPSByZW5kZXJlci5zY3JlZW5Ub1BvbGFyKGV2LmNsaWVudFgsIGV2LmNsaWVudFkpO1xuICAgIGlmIChyID49IDAuMjggJiYgciA8PSAwLjk2KSB7XG4gICAgICBjb25zdCBwbGFjZWQgPSBzaW0ucGxhY2VNb29uQXQoc2ltLnNlbGVjdGVkTW9vbiwgciwgdGhldGEsIGZhbHNlKTtcbiAgICAgIGlmIChwbGFjZWQpIHtcbiAgICAgICAgZHJhZ2dpbmdNb29uID0gc2ltLnNlbGVjdGVkTW9vbjtcbiAgICAgICAgcmVuZGVyZXIuZHJhZ2dpbmdNb29uSWQgPSBzaW0uc2VsZWN0ZWRNb29uO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGV2KSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHsgciwgdGhldGEgfSA9IHJlbmRlcmVyLnNjcmVlblRvUG9sYXIoZXYuY2xpZW50WCwgZXYuY2xpZW50WSk7XG5cbiAgICAvLyBIaWdobGlnaHQgaG92ZXJlZCBnYXBcbiAgICBsZXQgaG92ZXJlZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBnYXAgb2YgUklOR19HQVBTKSB7XG4gICAgICBpZiAociA+PSBnYXAuaW5uZXJSIC0gMC4wMTUgJiYgciA8PSBnYXAub3V0ZXJSICsgMC4wMTUpIHtcbiAgICAgICAgaG92ZXJlZCA9IGdhcC5pZDtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICAgIHJlbmRlcmVyLmhvdmVyZWRHYXBJZCA9IGhvdmVyZWQ7XG5cbiAgICBpZiAoZHJhZ2dpbmdNb29uICYmIGFjdGl2ZVBvaW50ZXJJZCA9PT0gZXYucG9pbnRlcklkKSB7XG4gICAgICBzaW0ucGxhY2VNb29uQXQoZHJhZ2dpbmdNb29uLCByLCB0aGV0YSwgdHJ1ZSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBlbmREcmFnID0gKGV2OiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICBpZiAoYWN0aXZlUG9pbnRlcklkICE9PSBldi5wb2ludGVySWQpIHJldHVybjtcbiAgICBhY3RpdmVQb2ludGVySWQgPSBudWxsO1xuICAgIGRyYWdnaW5nTW9vbiA9IG51bGw7XG4gICAgcmVuZGVyZXIuZHJhZ2dpbmdNb29uSWQgPSBudWxsO1xuICB9O1xuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wICYgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgIGlmIChldi5rZXkgPT09ICdFc2NhcGUnICYmIHVpLmlzTW9kYWxPcGVuKCkpIHtcbiAgICAgIHVpLmRpc21pc3NDb25jZXB0TW9kYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB1aS5zdGFydEdhbWUoZmFsc2UpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZXYua2V5ID09PSAnMScgJiYgc2ltLmlzTW9vblVubG9ja2VkKCdwYW4nKSkge1xuICAgICAgc2ltLnNlbGVjdGVkTW9vbiA9ICdwYW4nO1xuICAgICAgdWkucmVuZGVyTW9vbkRvY2soKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJzInICYmIHNpbS5pc01vb25VbmxvY2tlZCgnZGFwaG5pcycpKSB7XG4gICAgICBzaW0uc2VsZWN0ZWRNb29uID0gJ2RhcGhuaXMnO1xuICAgICAgdWkucmVuZGVyTW9vbkRvY2soKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJzMnICYmIHNpbS5pc01vb25VbmxvY2tlZCgncHJvbWV0aGV1cycpKSB7XG4gICAgICBzaW0uc2VsZWN0ZWRNb29uID0gJ3Byb21ldGhldXMnO1xuICAgICAgdWkucmVuZGVyTW9vbkRvY2soKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJyAnICYmICF1aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc2ltLnRyaWdnZXJSZXNvbmFuY2UoKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgIHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93VXAnIHx8IGV2LmtleSA9PT0gJ0Fycm93RG93bicpIHtcbiAgICAgIGNvbnN0IG0gPSBzaW0ubW9vbnNbc2ltLnNlbGVjdGVkTW9vbl07XG4gICAgICBpZiAobS5wbGFjZWQpIHtcbiAgICAgICAgY29uc3QgZGVsdGEgPSBldi5rZXkgPT09ICdBcnJvd1VwJyA/IDAuMDA4IDogLTAuMDA4O1xuICAgICAgICBzaW0ucGxhY2VNb29uQXQoc2ltLnNlbGVjdGVkTW9vbiwgbS5yICsgZGVsdGEsIG0udGhldGEsIHRydWUpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gUmVzcG9uc2l2ZSB2aWV3cG9ydCByZXNpemVcbiAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiByZW5kZXJlci5yZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICBjb25zdCBzeW5jR2FtZVN0YXRlID0gKCkgPT4ge1xuICAgIGNvbnN0IHRlbCA9IHNpbS5nZXRUZWxlbWV0cnkoKTtcbiAgICBjb25zdCBwbGFjZWRDb3VudCA9IE9iamVjdC52YWx1ZXMoc2ltLm1vb25zKS5maWx0ZXIoKG0pID0+IG0ucGxhY2VkKS5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUhLnN0YXRlLnNjcmVlbiA9IHNpbS5zY3JlZW47XG4gICAgd2luZG93LmdhbWUhLnN0YXRlLnNjb3JlID0gc2ltLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lIS5zdGF0ZS5saXZlcyA9IDM7XG4gICAgd2luZG93LmdhbWUhLnN0YXRlLnBsYXllci5zZWxlY3RlZE1vb24gPSBzaW0uc2VsZWN0ZWRNb29uO1xuICAgIHdpbmRvdy5nYW1lIS5zdGF0ZS5wbGF5ZXIucGxhY2VkTW9vbnMgPSBwbGFjZWRDb3VudDtcbiAgICB3aW5kb3cuZ2FtZSEuc3RhdGUucGxheWVyLnJpcHBsZXNUcmlnZ2VyZWQgPSBzaW0ucmlwcGxlc1RyaWdnZXJlZDtcbiAgICB3aW5kb3cuZ2FtZSEuc3RhdGUucGxheWVyLmNhbGlicmF0aW9ucyA9IHNpbS5jYWxpYnJhdGlvbnNDb21wbGV0ZWQ7XG4gICAgd2luZG93LmdhbWUhLnN0YXRlLm1pc3Npb25TdGVwID0gc2ltLm1pc3Npb25TdGVwO1xuICAgIHdpbmRvdy5nYW1lIS5zdGF0ZS5zYW5kYm94TW9kZSA9IHNpbS5zYW5kYm94TW9kZTtcbiAgICB3aW5kb3cuZ2FtZSEuc3RhdGUuZHVzdFBjdCA9IHRlbC5kdXN0UGN0O1xuICAgIHdpbmRvdy5nYW1lIS5zdGF0ZS5lc3RpbWF0ZWRBZ2VNeXIgPSB0ZWwuZXN0aW1hdGVkQWdlTXlyO1xuICAgIHdpbmRvdy5nYW1lIS5zdGF0ZS53YXZlSGVpZ2h0S20gPSB0ZWwud2F2ZUhlaWdodEttO1xuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNlbGVjdGVkTW9vbjogJ3BhbicsXG4gICAgICAgIHBsYWNlZE1vb25zOiAwLFxuICAgICAgICByaXBwbGVzVHJpZ2dlcmVkOiAwLFxuICAgICAgICBjYWxpYnJhdGlvbnM6IDAsXG4gICAgICB9LFxuICAgICAgbWlzc2lvblN0ZXA6IDEsXG4gICAgICBzYW5kYm94TW9kZTogZmFsc2UsXG4gICAgICBkdXN0UGN0OiAxOCxcbiAgICAgIGVzdGltYXRlZEFnZU15cjogMjE2LFxuICAgICAgd2F2ZUhlaWdodEttOiAwLFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgICAgIHVpLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgICAgIHN5bmNHYW1lU3RhdGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBwbGFjZU1vb25BdChpZDogTW9vbklkLCByOiBudW1iZXIsIHRoZXRhOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLnBsYWNlTW9vbkF0KGlkLCByLCB0aGV0YSwgZmFsc2UpO1xuICAgICAgc3luY0dhbWVTdGF0ZSgpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgdHJpZ2dlclJlc29uYW5jZShpZD86IE1vb25JZCkge1xuICAgICAgY29uc3Qgb2sgPSBzaW0udHJpZ2dlclJlc29uYW5jZShpZCk7XG4gICAgICBzeW5jR2FtZVN0YXRlKCk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfSxcbiAgICBjYWxpYnJhdGVBZ2UobXlyOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHJlcyA9IHNpbS5jYWxpYnJhdGVBZ2UobXlyKTtcbiAgICAgIHN5bmNHYW1lU3RhdGUoKTtcbiAgICAgIHJldHVybiB7IG9rOiByZXMub2ssIGV4cGVjdGVkTXlyOiByZXMuZXhwZWN0ZWRNeXIgfTtcbiAgICB9LFxuICB9O1xuXG4gIC8vIE1haW4gNjBmcHMgYW5pbWF0aW9uIGxvb3BcbiAgbGV0IGxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBsZXQgaHVkVGltZXIgPSAwO1xuXG4gIGNvbnN0IGZyYW1lID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAodHMgLSBsYXN0VHMpIC8gMTAwMCkpO1xuICAgIGxhc3RUcyA9IHRzO1xuXG4gICAgLy8gT3B0aW9uYWwgaGFyZHdhcmUgZ2FtZXBhZCByYWRpYWwgbnVkZ2UgJiB0cmlnZ2VyIHN1cHBvcnRcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIG5hdmlnYXRvci5nZXRHYW1lcGFkcykge1xuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgICAgaWYgKHBhZCkge1xuICAgICAgICBjb25zdCBtID0gc2ltLm1vb25zW3NpbS5zZWxlY3RlZE1vb25dO1xuICAgICAgICBpZiAobS5wbGFjZWQgJiYgTWF0aC5hYnMocGFkLmF4ZXNbMV0pID4gMC4yNSkge1xuICAgICAgICAgIHNpbS5wbGFjZU1vb25BdChzaW0uc2VsZWN0ZWRNb29uLCBtLnIgLSBwYWQuYXhlc1sxXSAqIDAuMDggKiBkdCwgbS50aGV0YSwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgc2ltLnRyaWdnZXJSZXNvbmFuY2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHNpbS5zdGVwKGR0KTtcbiAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcblxuICAgIGh1ZFRpbWVyICs9IGR0O1xuICAgIGlmIChodWRUaW1lciA+PSAwLjE1KSB7XG4gICAgICBodWRUaW1lciA9IDA7XG4gICAgICB1aS5yZWZyZXNoVGVsZW1ldHJ5KCk7XG4gICAgICBzeW5jR2FtZVN0YXRlKCk7XG4gICAgfVxuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfTtcblxuICBzeW5jR2FtZVN0YXRlKCk7XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICBzb3VuZC5kaXNwb3NlKCk7XG4gIH0pO1xufVxuXG5ib290c3RyYXAoKS5jYXRjaCgoZXJyKSA9PiB7XG4gIGNvbnNvbGUuZXJyb3IoJ0ZhaWxlZCB0byBzdGFydCBTYXR1cm4gUmluZyBTY3VscHRvcjonLCBlcnIpO1xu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
