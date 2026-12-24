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

  // ../tmp/pf-build-phaser-shim-uaNHLR/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-uaNHLR/phaser-global-shim.cjs"(exports, module) {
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
  var AudioController = class {
    audio;
    loaded = false;
    unlocked = false;
    lastSliderTickMs = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "jovian_storm_lab_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          ambient: "assets/audio/jovian_ambient.mp3"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.unlocked) {
        this.unlocked = true;
        this.audio.playBgm("ambient", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const nextMuted = this.audio.toggleMute();
      if (!nextMuted && !this.unlocked) {
        this.unlockAndStartBgm();
      }
      return nextMuted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtx() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playClick() {
      const target = this.getCtx();
      if (!target) return;
      const { ctx, out } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    playSliderTick(value0to100) {
      const nowMs = performance.now();
      if (nowMs - this.lastSliderTickMs < 55) return;
      this.lastSliderTickMs = nowMs;
      const target = this.getCtx();
      if (!target) return;
      const { ctx, out } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const freq = 240 + value0to100 / 100 * 340;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    playThermalSurge() {
      const target = this.getCtx();
      if (!target) return;
      const { ctx, out } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(72, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.45);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.9);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(680, now + 0.45);
      filter.frequency.exponentialRampToValueAtTime(180, now + 0.9);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.92);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.95);
    }
    playPressureRebound() {
      const target = this.getCtx();
      if (!target) return;
      const { ctx, out } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.42);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.44);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.46);
    }
    playMergeSuccess() {
      const target = this.getCtx();
      if (!target) return;
      const { ctx, out } = target;
      const now = ctx.currentTime;
      const notes = [392, 493.88, 587.33];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.38);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    }
    playVortexCollapse() {
      const target = this.getCtx();
      if (!target) return;
      const { ctx, out } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(84, now + 0.65);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.68);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.7);
    }
    playReignite() {
      const target = this.getCtx();
      if (!target) return;
      const { ctx, out } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(240, now);
      filter.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(330, now + 0.38);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.55);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.58);
    }
    playMissionComplete() {
      const target = this.getCtx();
      if (!target) return;
      const { ctx, out } = target;
      const now = ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.09;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
  };

  // src/scenes/JovianScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BANDS = [
    { name: "N. Temperate Belt", direction: -1, speedMul: 0.78, tint: 14924448, vOffset: 0, vectorColor: 16754803 },
    { name: "N. Tropical Zone", direction: 1, speedMul: 0.95, tint: 16774628, vOffset: 0.16, vectorColor: 16770206 },
    { name: "N. Equatorial Belt", direction: -1, speedMul: 1.15, tint: 14261112, vOffset: 0.34, vectorColor: 16747610 },
    { name: "Equatorial Zone", direction: 1, speedMul: 1.32, tint: 16775404, vOffset: 0.5, vectorColor: 16773304 },
    { name: "S. Equatorial Belt", direction: -1, speedMul: 1.12, tint: 14192492, vOffset: 0.67, vectorColor: 16744016 },
    { name: "S. Tropical Zone", direction: 1, speedMul: 0.85, tint: 16246735, vOffset: 0.84, vectorColor: 16769430 }
  ];
  var JovianScene = class extends import_phaser.default.Scene {
    sim;
    // Equatorial View container & objects
    eqContainer;
    bandSprites = [];
    bandLabels = [];
    wisps = [];
    grsMainWrap;
    grsTwinWrap;
    grsMain;
    grsTwin;
    eqGraphics;
    // Polar View container & objects
    polarContainer;
    polarBackdrop;
    polarCenter;
    polarOuter = [];
    polarGraphics;
    polarLabel;
    // Interactive ripples & animation clocks
    ripples = [];
    flowTime = 0;
    polarAngle = 0;
    grsAngle = 0;
    lastW = 1280;
    lastH = 720;
    constructor() {
      super({ key: "JovianScene" });
    }
    bindSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("eq_bands", "assets/backgrounds/eq_bands_base.png");
      this.load.image("polar_bg", "assets/backgrounds/polar_backdrop.png");
      this.load.image("grs", "assets/sprites/great_red_spot.png");
      this.load.image("polar_cyclone", "assets/sprites/polar_cyclone.png");
      this.load.image("cloud_wisp", "assets/sprites/cloud_wisp.png");
    }
    create() {
      this.bandSprites = [];
      this.bandLabels = [];
      this.wisps = [];
      this.polarOuter = [];
      this.ripples = [];
      this.eqContainer = this.add.container(0, 0);
      for (let i = 0; i < BANDS.length; i++) {
        const cfg = BANDS[i];
        const ts = this.add.tileSprite(0, 0, 1280, 140, "eq_bands");
        ts.setOrigin(0, 0);
        ts.setTint(cfg.tint);
        ts.tilePositionY = Math.round(cfg.vOffset * 1024);
        this.eqContainer.add(ts);
        this.bandSprites.push(ts);
      }
      for (let i = 0; i < 12; i++) {
        const wisp = this.add.image(
          i * 173 % 1280,
          (i % BANDS.length + 0.5) * 120,
          "cloud_wisp"
        );
        wisp.setAngle(90);
        wisp.setAlpha(0.32);
        wisp.setBlendMode(import_phaser.default.BlendModes.SCREEN);
        this.eqContainer.add(wisp);
        this.wisps.push({
          sprite: wisp,
          bandIdx: i % BANDS.length,
          baseSpeed: 28 + i % 4 * 14
        });
      }
      this.grsTwin = this.add.image(0, 0, "grs");
      this.grsTwinWrap = this.add.container(640, 360, [this.grsTwin]);
      this.grsTwinWrap.setVisible(false);
      this.eqContainer.add(this.grsTwinWrap);
      this.grsMain = this.add.image(0, 0, "grs");
      this.grsMainWrap = this.add.container(640, 360, [this.grsMain]);
      this.eqContainer.add(this.grsMainWrap);
      this.eqGraphics = this.add.graphics();
      this.eqContainer.add(this.eqGraphics);
      for (let i = 0; i < BANDS.length; i++) {
        const cfg = BANDS[i];
        const arrow = cfg.direction > 0 ? "\u2192" : "\u2190";
        const txt = this.add.text(16, 0, `${arrow} ${cfg.name}`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: cfg.direction > 0 ? "#fff3d1" : "#ffd2b3",
          stroke: "#1b0f0a",
          strokeThickness: 3
        });
        txt.setAlpha(0.78);
        this.eqContainer.add(txt);
        this.bandLabels.push(txt);
      }
      this.polarContainer = this.add.container(0, 0);
      this.polarBackdrop = this.add.image(640, 360, "polar_bg");
      this.polarContainer.add(this.polarBackdrop);
      this.polarGraphics = this.add.graphics();
      this.polarContainer.add(this.polarGraphics);
      this.polarCenter = this.add.image(640, 360, "polar_cyclone");
      this.polarContainer.add(this.polarCenter);
      for (let i = 0; i < 8; i++) {
        const cyc = this.add.image(640, 360, "polar_cyclone");
        this.polarContainer.add(cyc);
        this.polarOuter.push(cyc);
      }
      this.polarLabel = this.add.text(640, 120, "NORTH POLE \u2022 8 CIRCUMPOLAR CYCLONES", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#c9f7ff",
        stroke: "#0a1624",
        strokeThickness: 3
      });
      this.polarLabel.setOrigin(0.5, 0.5);
      this.polarContainer.add(this.polarLabel);
      this.input.on("pointerdown", (pointer) => {
        const isPolar = this.sim?.view === "polar";
        this.ripples.push({
          x: pointer.x,
          y: pointer.y,
          age: 0,
          maxAge: 0.75,
          color: isPolar ? 8319743 : 16766340
        });
      });
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
    }
    layout(w, h) {
      this.lastW = Math.max(320, w);
      this.lastH = Math.max(240, h);
      const bandH = this.lastH / BANDS.length;
      for (let i = 0; i < this.bandSprites.length; i++) {
        const ts = this.bandSprites[i];
        ts.setPosition(0, i * bandH);
        ts.setSize(this.lastW, Math.ceil(bandH) + 2);
        const scaleY = Math.max(0.45, bandH / 180);
        ts.setTileScale(scaleY, scaleY);
        const lbl = this.bandLabels[i];
        if (lbl) {
          lbl.setPosition(16, i * bandH + 10);
          lbl.setVisible(i >= 1 && i <= 4 && this.lastW >= 620 && this.lastH >= 440);
        }
      }
      const coverDim = Math.hypot(this.lastW, this.lastH) * 1.05;
      const polarScale = coverDim / 1024;
      this.polarBackdrop.setPosition(this.lastW * 0.5, this.lastH * 0.5);
      this.polarBackdrop.setScale(polarScale);
      this.polarLabel.setOrigin(0, 0.5);
      this.polarLabel.setPosition(18, this.lastH * 0.46);
      this.polarLabel.setVisible(this.lastW >= 700 && this.lastH >= 460);
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.sim.step(dt);
      this.renderFrame(dt);
    }
    renderFrame(dt) {
      const snap = this.sim.getSnapshot();
      const isPolar = snap.view === "polar";
      this.eqContainer.setVisible(!isPolar);
      this.polarContainer.setVisible(isPolar);
      this.flowTime += dt;
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].age += dt;
        if (this.ripples[i].age >= this.ripples[i].maxAge) {
          this.ripples.splice(i, 1);
        }
      }
      if (!isPolar) {
        this.renderEquatorial(dt, snap);
      } else {
        this.renderPolar(dt, snap);
      }
    }
    renderEquatorial(dt, snap) {
      const w = this.lastW;
      const h = this.lastH;
      const bandH = h / BANDS.length;
      const coriolisFactor = 0.22 + snap.params.coriolis / 100 * 1.85;
      const altNorm = snap.params.cloudAltitude / 100;
      for (let i = 0; i < this.bandSprites.length; i++) {
        const cfg = BANDS[i];
        const ts = this.bandSprites[i];
        const speed = cfg.direction * cfg.speedMul * coriolisFactor * 52;
        ts.tilePositionX -= speed * dt;
        const blurAlpha = snap.params.coriolis < 32 ? 0.86 : 1;
        ts.setAlpha(blurAlpha);
      }
      for (let i = 0; i < this.wisps.length; i++) {
        const wObj = this.wisps[i];
        const cfg = BANDS[wObj.bandIdx];
        const speed = cfg.direction * wObj.baseSpeed * coriolisFactor;
        wObj.sprite.x += speed * dt;
        if (wObj.sprite.x > w + 180) wObj.sprite.x = -180;
        if (wObj.sprite.x < -180) wObj.sprite.x = w + 180;
        wObj.sprite.y = (wObj.bandIdx + 0.5) * bandH + Math.sin(this.flowTime * 1.4 + i) * 6;
        const wScale = (0.35 + altNorm * 0.45) * Math.min(1, w / 900);
        wObj.sprite.setScale(wScale, wScale * 1.5);
        wObj.sprite.setAlpha(0.16 + altNorm * 0.32);
      }
      const grsBaseX = w * 0.5;
      const grsBaseY = h * 0.52;
      const minDim = Math.min(w, h);
      const baseSpriteScale = Math.max(0.28, Math.min(0.6, minDim * 0.4 / 512));
      const finalScale = baseSpriteScale * snap.grsScale;
      this.grsAngle -= dt * snap.grsSpinRate * 0.95;
      const splitDist = snap.twinOffset * Math.min(w * 0.16, 135);
      const orbitAngle = this.flowTime * 1.1;
      if (snap.twinOffset > 0.02) {
        this.grsTwinWrap.setVisible(true);
        const dx = Math.cos(orbitAngle) * splitDist;
        const dy = Math.sin(orbitAngle) * splitDist * 0.25;
        this.grsMainWrap.setPosition(grsBaseX - dx, grsBaseY - dy);
        this.grsTwinWrap.setPosition(grsBaseX + dx, grsBaseY + dy);
        this.grsMainWrap.setScale(finalScale * 1.18, finalScale * 0.78);
        this.grsTwinWrap.setScale(finalScale * 1, finalScale * 0.68);
        this.grsMain.setRotation(this.grsAngle);
        this.grsTwin.setRotation(this.grsAngle * 1.18 + 1.2);
      } else {
        this.grsTwinWrap.setVisible(false);
        this.grsMainWrap.setPosition(grsBaseX, grsBaseY);
        this.grsMainWrap.setScale(finalScale * 1.24, finalScale * 0.8);
        this.grsMain.setRotation(this.grsAngle);
      }
      if (snap.stormState === "dormant") {
        this.grsMain.setTint(10137282);
        this.grsMain.setAlpha(0.72);
      } else if (snap.surgeFlash > 0.1) {
        this.grsMain.setTint(16764830);
        this.grsMain.setAlpha(1);
        this.grsTwin.setTint(16764830);
      } else {
        this.grsMain.clearTint();
        this.grsMain.setAlpha(1);
        this.grsTwin.clearTint();
      }
      const g = this.eqGraphics;
      g.clear();
      for (let b = 1; b < BANDS.length; b++) {
        const seamY = b * bandH;
        g.fillStyle(16113600, 0.12);
        g.fillRect(0, seamY - 10, w, 20);
        g.fillStyle(14261877, 0.14);
        g.fillRect(0, seamY - 4, w, 8);
      }
      const shearWobble = snap.params.coriolis > 72 ? (snap.params.coriolis - 72) / 28 * 14 : snap.params.coriolis < 36 ? (36 - snap.params.coriolis) / 36 * 10 : 2;
      const cols = w < 600 ? 5 : 8;
      const cellW = w / cols;
      for (let b = 0; b < BANDS.length; b++) {
        const cfg = BANDS[b];
        const yMid = (b + 0.5) * bandH;
        const flowSpeed = cfg.direction * cfg.speedMul * coriolisFactor * 78;
        const arrowLen = Math.min(cellW * 0.52, 26 + coriolisFactor * 22);
        const alpha = 0.34 + Math.min(0.45, coriolisFactor * 0.25);
        g.lineStyle(2.2, cfg.vectorColor, alpha);
        for (let c = 0; c <= cols; c++) {
          let xStart = ((c * cellW + this.flowTime * flowSpeed) % (w + cellW) + (w + cellW)) % (w + cellW) - cellW * 0.5;
          const yWave = Math.sin(this.flowTime * 2.4 + c * 1.3 + b) * shearWobble;
          const y = yMid + yWave;
          const xEnd = xStart + cfg.direction * arrowLen;
          g.beginPath();
          g.moveTo(xStart, y);
          g.lineTo(xEnd, y);
          const head = 6;
          g.moveTo(xEnd, y);
          g.lineTo(xEnd - cfg.direction * head, y - head * 0.6);
          g.moveTo(xEnd, y);
          g.lineTo(xEnd - cfg.direction * head, y + head * 0.6);
          g.strokePath();
        }
      }
      if (snap.pressureReboundFlash > 0.01) {
        const t = 1 - snap.pressureReboundFlash;
        const rad = (1 - t * 0.72) * Math.min(w, h) * 0.42;
        g.lineStyle(5, 8319743, snap.pressureReboundFlash * 0.85);
        g.strokeEllipse(grsBaseX, grsBaseY, rad * 2.3, rad * 1.55);
        g.lineStyle(2, 16777215, snap.pressureReboundFlash * 0.6);
        g.strokeEllipse(grsBaseX, grsBaseY, rad * 1.9, rad * 1.25);
      }
      if (snap.reignitionFlash > 0.01) {
        const t = 1 - snap.reignitionFlash;
        const rad = (0.15 + t * 0.55) * Math.min(w, h) * 0.55;
        g.lineStyle(6, 16757575, snap.reignitionFlash * 0.9);
        g.strokeCircle(grsBaseX, grsBaseY, rad);
        g.lineStyle(3, 16773299, snap.reignitionFlash * 0.75);
        g.strokeCircle(grsBaseX, grsBaseY, rad * 0.65);
      }
      if (snap.surgeFlash > 0.01) {
        const t = 1 - snap.surgeFlash;
        const rad = (0.2 + t * 0.65) * Math.min(w, h) * 0.55;
        g.lineStyle(4, 16735810, snap.surgeFlash * 0.85);
        g.strokeEllipse(grsBaseX, grsBaseY, rad * 2.4, rad * 1.2);
      }
      for (const r of this.ripples) {
        const p = r.age / r.maxAge;
        g.lineStyle(2, r.color, (1 - p) * 0.7);
        g.strokeCircle(r.x, r.y, 12 + p * 68);
      }
    }
    renderPolar(dt, snap) {
      const w = this.lastW;
      const h = this.lastH;
      const cx = w * 0.5;
      const cy = h * 0.54;
      const minDim = Math.min(w, h);
      const spinSpeed = 0.14 + snap.params.coriolis / 100 * 0.36;
      this.polarAngle += dt * spinSpeed;
      this.polarBackdrop.setRotation(this.polarAngle * 0.35);
      const cycloneScale = Math.max(0.13, Math.min(0.25, minDim * 0.17 / 512));
      this.polarCenter.setPosition(cx, cy);
      this.polarCenter.setScale(cycloneScale * 1.15);
      this.polarCenter.setRotation(this.polarAngle * 2.2);
      const baseRadius = Math.min(w, h) * 0.205;
      const drift = snap.polarDrift;
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const baseTheta = i / 8 * Math.PI * 2 + this.polarAngle * 0.55;
        const angleJitter = Math.sin(this.flowTime * 1.3 + i * 2.1) * drift * 0.32;
        const radJitter = (Math.cos(this.flowTime * 1.1 + i * 1.7) * 0.3 + 0.18) * drift * baseRadius;
        const r = baseRadius + radJitter;
        const theta = baseTheta + angleJitter;
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        pts.push({ x, y });
        const cyc = this.polarOuter[i];
        cyc.setPosition(x, y);
        cyc.setScale(cycloneScale * 0.94);
        cyc.setRotation(this.polarAngle * 2.5 + i * 0.8);
      }
      const g = this.polarGraphics;
      g.clear();
      const octColor = drift < 0.25 ? 8319743 : drift < 0.55 ? 16764784 : 16739950;
      const octAlpha = Math.max(0.22, 0.72 - drift * 0.35);
      g.lineStyle(2.2, octColor, octAlpha);
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (i === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      }
      g.closePath();
      g.strokePath();
      g.lineStyle(1.2, octColor, octAlpha * 0.45);
      for (const p of pts) {
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(p.x, p.y);
        g.strokePath();
      }
      const ringR = baseRadius * 1.36;
      const arcCount = 12;
      g.lineStyle(2.2, 12122367, 0.5);
      for (let i = 0; i < arcCount; i++) {
        const a0 = i / arcCount * Math.PI * 2 + this.flowTime * (0.4 + spinSpeed);
        const a1 = a0 + 0.26;
        g.beginPath();
        g.arc(cx, cy, ringR, a0, a1, false);
        g.strokePath();
        const ax = cx + Math.cos(a1) * ringR;
        const ay = cy + Math.sin(a1) * ringR;
        const tx = -Math.sin(a1);
        const ty = Math.cos(a1);
        const nx = Math.cos(a1);
        const ny = Math.sin(a1);
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(ax - tx * 6 + nx * 4, ay - ty * 6 + ny * 4);
        g.moveTo(ax, ay);
        g.lineTo(ax - tx * 6 - nx * 4, ay - ty * 6 - ny * 4);
        g.strokePath();
      }
      for (const r of this.ripples) {
        const p = r.age / r.maxAge;
        g.lineStyle(2, r.color, (1 - p) * 0.7);
        g.strokeCircle(r.x, r.y, 12 + p * 68);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/content.ts
  var VOCABULARY = {
    coriolis: {
      id: "coriolis",
      term: "Coriolis Effect",
      definition: "Because Jupiter spins super fast (one full day takes under 10 hours!), moving winds get deflected sideways. This stretches clouds into crisp horizontal jet streams and locks polar storms into geometric patterns.",
      fact: "Real Jupiter Fact: Jupiter is the fastest-spinning planet in our solar system, rotating at over 45,000 km/h at its equator!"
    },
    anticyclone: {
      id: "anticyclone",
      term: "Anticyclone",
      definition: "A giant high-pressure storm that spins outward and counterclockwise in Jupiter's southern hemisphere. The Great Red Spot is the largest anticyclone in our solar system!",
      fact: "Real Jupiter Fact: The Great Red Spot is wider than planet Earth and has been raging for at least 350 years."
    },
    jet_stream: {
      id: "jet_stream",
      term: "Jet Stream",
      definition: 'Fast rivers of wind blowing horizontally around a planet. On Jupiter, bright cream "Zones" blow eastward while darker rust "Belts" blow westward, trapping storms between them like gears.',
      fact: "Real Jupiter Fact: NASA's Juno spacecraft discovered Jupiter's jet streams plunge roughly 3,000 kilometers deep into the planet!"
    },
    upwelling: {
      id: "upwelling",
      term: "Internal Heat Upwelling",
      definition: "Warm gas rising from deep inside Jupiter toward the cold cloud tops. Jupiter radiates more heat from its interior than it gets from the Sun, powering storms and convection.",
      fact: "Real Jupiter Fact: Deep interior heat drives giant ammonia thunderstorms and keeps vortices spinning without any solid ground below."
    },
    ammonia_clouds: {
      id: "ammonia_clouds",
      term: "Ammonia Clouds",
      definition: "The chilly, colorful upper cloud deck of Jupiter made of frozen ammonia crystals. Changing cloud altitude shifts atmospheric pressure, creating waves that can squeeze or compress storms.",
      fact: "Real Jupiter Fact: Sunlight reacts with rising ammonia and trace chemicals to paint Jupiter's cream, ochre, and rust colors."
    },
    polar_polygon: {
      id: "polar_polygon",
      term: "Polar Cyclone Polygon",
      definition: "A geometric ring of storms spinning in lockstep around a planet's pole. At Jupiter's North Pole, eight cyclones form a remarkably stable octagon around one central cyclone!",
      fact: "Real Jupiter Fact: NASA's Juno probe first photographed this giant polar octagon in 2017\u2014and the South Pole has a pentagon of five cyclones!"
    },
    pressure_rebound: {
      id: "pressure_rebound",
      term: "Pressure Rebound",
      definition: "A sudden atmospheric compression wave caused by rapidly shifting cloud-deck altitude. Meteorologists can use this pressure wave to squeeze split twin vortexes back into one storm.",
      fact: "Real Jupiter Fact: Watch out! Over-compressing a storm with too much pressure can shrink it into a dormant eye."
    },
    vortex_collapse: {
      id: "vortex_collapse",
      term: "Vortex Collapse",
      definition: "When a storm is squeezed too hard by high pressure or starved of rising heat, its swirling winds stall and shrink into a small dormant eye until deep heat upwelling restarts it.",
      fact: "Real Jupiter Fact: Astronomers have watched the Great Red Spot slowly shrink over the past century, making its energy balance a hot research mystery."
    }
  };
  var EXPLANATIONS = {
    polar_octagon: {
      id: "polar_octagon",
      tag: "NEW VIEW UNLOCKED \u2022 JUNO POLAR FLYBY",
      title: "Jupiter's Polar Cyclone Octagon",
      body: "Welcome to Jupiter's North Pole! Unlike Earth's polar vortex, Jupiter hosts a geometric octagon of eight Earth-sized cyclones spinning in lockstep around one central cyclone.",
      actionTip: "How to stabilize it: Keep Coriolis Spin in the green zone (42\u201368%). If spin drops too low, the octagon drifts apart!",
      fact: "Real Science: NASA's Juno spacecraft uses infrared cameras (JIRAM) to peer through the polar twilight and track how these eight cyclones repel each other into a crisp polygon."
    },
    thermal_surge: {
      id: "thermal_surge",
      tag: "WEATHER EVENT \u2022 THERMAL SURGE",
      title: "Great Red Spot Split into Twin Vortexes!",
      body: "A sudden surge of deep internal heat just rippled through the South Equatorial Belt, shearing the Great Red Spot into two separate swirling vortexes!",
      actionTip: "How to merge them: Rapidly slide the Ammonia Altitude control up or down to trigger a Pressure Rebound wave that squeezes the twins back together!",
      fact: "Real Science: Giant anticyclones on gas giants can absorb smaller storms\u2014or shed flaking vortices\u2014when deep thermal waves disturb their surrounding jet streams."
    },
    vortex_collapse: {
      id: "vortex_collapse",
      tag: "WEATHER EVENT \u2022 VORTEX COLLAPSE",
      title: "Storm Collapsed into a Dormant Eye!",
      body: "Excess pressure or low internal heat choked the Great Red Spot's wind circulation, shrinking it into a quiet, pale dormant eye.",
      actionTip: "How to restart it: Press the \u26A1 Thermal Re-ignition button to send a deep convective heat pulse up from Jupiter's interior, and keep Heat Upwelling balanced!",
      fact: "Real Science: Without rising warm gas (convection) to replace energy lost to friction and turbulence, even a planet-sized storm slowly winds down."
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "welcome",
      title: "Welcome, Gas-Giant Meteorologist!",
      body: "You are observing Jupiter's swirling atmosphere. Bright cream Zones blow east while rust Belts blow west, trapping the Great Red Spot anticyclone between them.",
      taskText: "Goal: Learn the 3 atmospheric controls to keep Jupiter's weather balanced.",
      isComplete: () => true
    },
    {
      id: "coriolis",
      title: "1. Tune Coriolis Spin",
      body: "Jupiter spins once every ~10 hours! Coriolis Spin creates the counter-flowing jet streams. Too low blurs the bands; too high creates wild shear.",
      taskText: "Try moving the Coriolis Spin slider into the green zone (42\u201368%).",
      highlightControl: "coriolis",
      isComplete: (ctx) => ctx.coriolisMoved && ctx.params.coriolis >= 42 && ctx.params.coriolis <= 68
    },
    {
      id: "heat",
      title: "2. Balance Heat Upwelling",
      body: "Warm gas rising from deep inside Jupiter fuels the Great Red Spot. Too little starves the storm; too much triggers chaotic Thermal Surges.",
      taskText: "Adjust Heat Upwelling into the green zone (42\u201368%).",
      highlightControl: "heat",
      isComplete: (ctx) => ctx.heatMoved && ctx.params.heatUpwelling >= 42 && ctx.params.heatUpwelling <= 68
    },
    {
      id: "altitude",
      title: "3. Ammonia-Cloud Altitude",
      body: "This controls the height and pressure of Jupiter's frozen ammonia cloud deck. Rapidly shifting it triggers a Pressure Rebound wave (great for squeezing split storms together!).",
      taskText: "Move Ammonia Altitude into the green zone (38\u201366%).",
      highlightControl: "altitude",
      isComplete: (ctx) => ctx.altitudeMoved && ctx.params.cloudAltitude >= 38 && ctx.params.cloudAltitude <= 66
    },
    {
      id: "polar",
      title: "4. Inspect the Polar Octagon",
      body: "Jupiter's North Pole has a geometric octagon of 8 cyclones spinning in lockstep! Use the View Switcher at the top to inspect both views anytime.",
      taskText: 'Click "Polar Octagon" in the top View Switcher.',
      highlightControl: "view",
      isComplete: (ctx) => ctx.polarVisited
    },
    {
      id: "ready",
      title: "Ready for Mission 1!",
      body: 'Tap any "?" badge anytime for K\u201312 vocabulary definitions. Watch the top View Switcher for red "!" alerts if weather shifts in the other view.',
      taskText: 'Click "Start Mission 1" to begin your planetary weather research!',
      isComplete: () => true
    }
  ];
  var MISSIONS = [
    {
      id: 1,
      title: "Jet-Stream Calibration",
      shortDesc: "Keep Stability \u2265 75% for 10s",
      targetStability: 75,
      holdDuration: 10,
      enableRandomEvents: false,
      completeBody: "Outstanding calibration! Your balanced Coriolis spin and heat upwelling locked Jupiter's alternating cream zones and rust belts into smooth counter-flowing jet streams.",
      completeFact: "Juno Mission Note: Counter-flowing jet streams act like planetary conveyor belts, keeping the Great Red Spot trapped at 22\xB0 South latitude."
    },
    {
      id: 2,
      title: "Polar Lockstep",
      shortDesc: "Inspect Polar View & hold Stability \u2265 78% for 12s",
      targetStability: 78,
      holdDuration: 12,
      requirePolarVisit: true,
      enableRandomEvents: false,
      completeBody: "Beautiful geometric symmetry! All eight circumpolar cyclones are rotating in steady octagonal lockstep around Jupiter's North Pole.",
      completeFact: "Juno Mission Note: The 8 polar cyclones stay spaced apart because each cyclone's outer wind ring pushes gently against its neighbors."
    },
    {
      id: 3,
      title: "Thermal Surge Recovery",
      shortDesc: "Merge split twins with Pressure Rebound, hold \u2265 75% (12s)",
      targetStability: 75,
      holdDuration: 12,
      scriptedSurgeAt: 2.2,
      enableRandomEvents: false,
      completeBody: "Incredible meteorological reflex! Your rapid Ammonia-Cloud Altitude shift generated a Pressure Rebound wave that squeezed the twin vortexes back into one unified Great Red Spot.",
      completeFact: "Juno Mission Note: Pressure waves (Rossby and gravity waves) travel across Jupiter's cloud decks and reshape storms in real time."
    },
    {
      id: 4,
      title: "Dormant Eye Re-ignition",
      shortDesc: "Use Thermal Re-ignition on collapsed eye, hold \u2265 78% (14s)",
      targetStability: 78,
      holdDuration: 14,
      scriptedCollapseAt: 2.2,
      enableRandomEvents: false,
      completeBody: "Storm restored! Your deep convective heat pulse reignited the dormant eye's anticyclonic rotation, bringing the Great Red Spot back to full strength.",
      completeFact: "Juno Mission Note: Microwave radiometers aboard Juno look hundreds of kilometers beneath the clouds to measure the deep heat roots of the Great Red Spot."
    },
    {
      id: 5,
      title: "Master Jovian Meteorologist",
      shortDesc: "Handle dynamic weather across both views \u2014 hold \u2265 80% (18s)",
      targetStability: 80,
      holdDuration: 18,
      scriptedSurgeAt: 4.5,
      enableRandomEvents: true,
      completeBody: "Congratulations, Chief Jovian Meteorologist! You mastered counter-flowing jet streams, polar cyclone polygons, pressure rebounds, and thermal re-ignition. Feel free to keep experimenting in Open Lab mode!",
      completeFact: "Keep Exploring: Every technique you used\u2014balancing rotation, convection, and cloud-deck pressure\u2014is part of real planetary atmospheric modeling!"
    }
  ];

  // src/simulation.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function bandScore(val, low, high, falloff) {
    if (val >= low && val <= high) return 100;
    const dist = val < low ? low - val : val - high;
    return clamp(100 - dist / falloff * 100, 12, 100);
  }
  var JovianSimulation = class extends eventemitter3_default {
    screen = "title";
    view = "equatorial";
    paused = false;
    score = 0;
    params = {
      coriolis: 55,
      heatUpwelling: 55,
      cloudAltitude: 52
    };
    stormState = "stable";
    stability = 82;
    jetStability = 86;
    grsStability = 84;
    polarStability = 80;
    twinOffset = 0;
    // 0..1
    grsScale = 1;
    // 0.36..1.12
    grsSpinRate = 1;
    polarDrift = 0.08;
    // 0..1
    pressureReboundFlash = 0;
    reignitionFlash = 0;
    surgeFlash = 0;
    otherViewAlert = false;
    otherViewAlertReason = "";
    statusMessage = "Jet streams steady \u2014 Great Red Spot spinning cleanly.";
    statusLevel = "ok";
    tutorialActive = false;
    tutorialStep = 0;
    tutorialCtx = {
      params: this.params,
      view: this.view,
      coriolisMoved: false,
      heatMoved: false,
      altitudeMoved: false,
      polarVisited: false
    };
    missionIndex = 0;
    missionHoldTime = 0;
    missionElapsed = 0;
    allMissionsComplete = false;
    missionVisitedPolar = false;
    scriptedEventFired = false;
    elapsed = 0;
    mergesCompleted = 0;
    reignitionsCompleted = 0;
    // Tracking rapid altitude shifts for Pressure Rebound
    altitudeHistory = [];
    reboundCooldown = 0;
    overheatTimer = 0;
    overcompressTimer = 0;
    starveTimer = 0;
    randomEventTimer = 11;
    polarDisturbance = 0;
    // Track which auto-explanations have already been shown
    shownExplanations = /* @__PURE__ */ new Set();
    startGame(skipTutorial = false) {
      this.screen = "playing";
      this.view = "equatorial";
      this.paused = false;
      this.score = 0;
      this.missionIndex = 0;
      this.missionHoldTime = 0;
      this.missionElapsed = 0;
      this.missionVisitedPolar = false;
      this.scriptedEventFired = false;
      this.allMissionsComplete = false;
      this.stormState = "stable";
      this.twinOffset = 0;
      this.grsScale = 1;
      this.polarDrift = 0.08;
      this.polarDisturbance = 0;
      this.overheatTimer = 0;
      this.overcompressTimer = 0;
      this.starveTimer = 0;
      this.reboundCooldown = 0;
      this.altitudeHistory = [];
      if (skipTutorial) {
        this.tutorialActive = false;
        this.params = { coriolis: 55, heatUpwelling: 55, cloudAltitude: 52 };
      } else {
        this.tutorialActive = true;
        this.tutorialStep = 0;
        this.params = { coriolis: 30, heatUpwelling: 34, cloudAltitude: 28 };
        this.tutorialCtx = {
          params: this.params,
          view: this.view,
          coriolisMoved: false,
          heatMoved: false,
          altitudeMoved: false,
          polarVisited: false
        };
      }
      this.emit("state-changed", this.getSnapshot());
    }
    replayTutorial() {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.view = "equatorial";
      this.params = { coriolis: 30, heatUpwelling: 34, cloudAltitude: 28 };
      this.tutorialCtx = {
        params: this.params,
        view: this.view,
        coriolisMoved: false,
        heatMoved: false,
        altitudeMoved: false,
        polarVisited: false
      };
      this.emit("state-changed", this.getSnapshot());
    }
    skipTutorial() {
      this.tutorialActive = false;
      this.params = { coriolis: 55, heatUpwelling: 55, cloudAltitude: 52 };
      this.missionHoldTime = 0;
      this.missionElapsed = 0;
      this.emit("state-changed", this.getSnapshot());
    }
    advanceTutorial() {
      if (!this.tutorialActive) return;
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep += 1;
        this.emit("state-changed", this.getSnapshot());
      } else {
        this.tutorialActive = false;
        this.view = "equatorial";
        this.missionHoldTime = 0;
        this.missionElapsed = 0;
        this.emit("state-changed", this.getSnapshot());
      }
    }
    setView(nextView) {
      if (this.view === nextView) return;
      this.view = nextView;
      this.tutorialCtx.view = nextView;
      if (nextView === "polar") {
        this.tutorialCtx.polarVisited = true;
        this.missionVisitedPolar = true;
        this.polarDisturbance = Math.max(0, this.polarDisturbance - 0.15);
        this.maybeTriggerExplanation("polar_octagon");
      }
      this.updateOtherViewAlert();
      this.emit("view-changed", nextView);
      this.emit("state-changed", this.getSnapshot());
    }
    setParams(partial) {
      const prevAlt = this.params.cloudAltitude;
      if (typeof partial.coriolis === "number") {
        this.params.coriolis = clamp(Math.round(partial.coriolis), 0, 100);
        this.tutorialCtx.coriolisMoved = true;
      }
      if (typeof partial.heatUpwelling === "number") {
        this.params.heatUpwelling = clamp(Math.round(partial.heatUpwelling), 0, 100);
        this.tutorialCtx.heatMoved = true;
      }
      if (typeof partial.cloudAltitude === "number") {
        this.params.cloudAltitude = clamp(Math.round(partial.cloudAltitude), 0, 100);
        this.tutorialCtx.altitudeMoved = true;
      }
      this.tutorialCtx.params = this.params;
      if (typeof partial.cloudAltitude === "number" && this.params.cloudAltitude !== prevAlt) {
        this.altitudeHistory.push({ t: this.elapsed, v: this.params.cloudAltitude });
        this.altitudeHistory = this.altitudeHistory.filter((p) => this.elapsed - p.t <= 0.65);
        if (this.reboundCooldown <= 0 && this.altitudeHistory.length >= 2) {
          let minV = 100;
          let maxV = 0;
          for (const p of this.altitudeHistory) {
            if (p.v < minV) minV = p.v;
            if (p.v > maxV) maxV = p.v;
          }
          if (maxV - minV >= 22) {
            this.firePressureRebound();
          }
        }
      }
      this.emit("state-changed", this.getSnapshot());
    }
    firePressureRebound() {
      this.reboundCooldown = 1.1;
      this.pressureReboundFlash = 1;
      this.altitudeHistory = [];
      this.emit("sfx", "pressure-rebound");
      if (this.stormState === "split") {
        this.stormState = "stable";
        this.twinOffset = 0;
        this.mergesCompleted += 1;
        this.score += 150;
        this.emit("sfx", "merge-success");
        this.emit("toast", "Pressure Rebound merged the twin vortexes!");
      } else if (this.stormState === "stable" && this.params.cloudAltitude >= 82 && !this.tutorialActive) {
        this.triggerVortexCollapse();
      }
    }
    triggerThermalSurge() {
      if (this.stormState === "split") return;
      this.stormState = "split";
      this.surgeFlash = 1;
      this.twinOffset = Math.max(this.twinOffset, 0.35);
      this.emit("sfx", "thermal-surge");
      this.maybeTriggerExplanation("thermal_surge");
      this.updateOtherViewAlert();
      this.emit("state-changed", this.getSnapshot());
    }
    triggerVortexCollapse() {
      if (this.stormState === "dormant") return;
      this.stormState = "dormant";
      this.twinOffset = 0;
      this.emit("sfx", "vortex-collapse");
      this.maybeTriggerExplanation("vortex_collapse");
      this.updateOtherViewAlert();
      this.emit("state-changed", this.getSnapshot());
    }
    triggerReignition() {
      this.reignitionFlash = 1;
      this.emit("sfx", "reignite");
      if (this.stormState === "dormant") {
        this.stormState = "stable";
        this.starveTimer = 0;
        this.overcompressTimer = 0;
        this.reignitionsCompleted += 1;
        this.score += 150;
        if (this.params.heatUpwelling < 35) {
          this.params.heatUpwelling = 52;
        }
        if (this.params.cloudAltitude > 80) {
          this.params.cloudAltitude = 54;
        }
        this.emit("toast", "Thermal Re-ignition restarted the Great Red Spot!");
      } else if (this.stormState === "stable" && this.params.heatUpwelling > 85 && !this.tutorialActive) {
        this.triggerThermalSurge();
      }
      this.updateOtherViewAlert();
      this.emit("state-changed", this.getSnapshot());
    }
    advanceMission() {
      if (this.missionIndex < MISSIONS.length - 1) {
        this.missionIndex += 1;
        this.missionHoldTime = 0;
        this.missionElapsed = 0;
        this.missionVisitedPolar = this.view === "polar";
        this.scriptedEventFired = false;
        this.paused = false;
      } else {
        this.allMissionsComplete = true;
        this.paused = false;
      }
      this.emit("state-changed", this.getSnapshot());
    }
    maybeTriggerExplanation(id) {
      if (this.shownExplanations.has(id)) return;
      if (this.screen !== "playing") return;
      this.shownExplanations.add(id);
      this.paused = true;
      this.emit("show-explanation", id);
    }
    step(dt) {
      const safeDt = clamp(dt, 0, 0.1);
      this.elapsed += safeDt;
      this.pressureReboundFlash = Math.max(0, this.pressureReboundFlash - safeDt * 1.4);
      this.reignitionFlash = Math.max(0, this.reignitionFlash - safeDt * 1.2);
      this.surgeFlash = Math.max(0, this.surgeFlash - safeDt * 0.9);
      this.reboundCooldown = Math.max(0, this.reboundCooldown - safeDt);
      if (this.screen !== "playing" || this.paused) {
        this.twinOffset += (0 - this.twinOffset) * Math.min(1, safeDt * 3);
        this.grsScale += (1 - this.grsScale) * Math.min(1, safeDt * 3);
        this.grsSpinRate = 1;
        return;
      }
      const targetTwin = this.stormState === "split" ? 1 : 0;
      this.twinOffset += (targetTwin - this.twinOffset) * Math.min(1, safeDt * 3.2);
      const targetScale = this.stormState === "dormant" ? 0.38 : this.stormState === "split" ? 0.72 : 0.9 + this.params.heatUpwelling / 100 * 0.2;
      this.grsScale += (targetScale - this.grsScale) * Math.min(1, safeDt * 2.8);
      const targetSpin = this.stormState === "dormant" ? 0.08 : 0.55 + this.params.coriolis / 100 * 0.85 + this.params.heatUpwelling / 100 * 0.35;
      this.grsSpinRate += (targetSpin - this.grsSpinRate) * Math.min(1, safeDt * 3);
      const coriolisIdeal = bandScore(this.params.coriolis, 42, 68, 42);
      const heatIdeal = bandScore(this.params.heatUpwelling, 42, 68, 42);
      const altIdeal = bandScore(this.params.cloudAltitude, 38, 66, 42);
      const targetPolarDrift = clamp(
        (100 - coriolisIdeal) / 100 * 0.85 + this.polarDisturbance * 0.55,
        0,
        1
      );
      this.polarDrift += (targetPolarDrift - this.polarDrift) * Math.min(1, safeDt * 2.5);
      if (this.view === "polar" && coriolisIdeal >= 80) {
        this.polarDisturbance = Math.max(0, this.polarDisturbance - safeDt * 0.25);
      }
      if (!this.tutorialActive) {
        if (this.params.heatUpwelling >= 86 && this.stormState === "stable") {
          this.overheatTimer += safeDt;
          if (this.overheatTimer >= 3.2) {
            this.overheatTimer = 0;
            this.triggerThermalSurge();
          }
        } else {
          this.overheatTimer = Math.max(0, this.overheatTimer - safeDt * 1.5);
        }
        if (this.params.cloudAltitude >= 88 && this.stormState === "stable") {
          this.overcompressTimer += safeDt;
          if (this.overcompressTimer >= 3.5) {
            this.overcompressTimer = 0;
            this.triggerVortexCollapse();
          }
        } else {
          this.overcompressTimer = Math.max(0, this.overcompressTimer - safeDt * 1.5);
        }
        if (this.params.heatUpwelling <= 14 && this.stormState === "stable") {
          this.starveTimer += safeDt;
          if (this.starveTimer >= 3.8) {
            this.starveTimer = 0;
            this.triggerVortexCollapse();
          }
        } else {
          this.starveTimer = Math.max(0, this.starveTimer - safeDt * 1.5);
        }
        const mission = MISSIONS[this.missionIndex];
        this.missionElapsed += safeDt;
        if (!this.allMissionsComplete && !this.scriptedEventFired) {
          if (mission.scriptedSurgeAt && this.missionElapsed >= mission.scriptedSurgeAt) {
            this.scriptedEventFired = true;
            this.triggerThermalSurge();
          } else if (mission.scriptedCollapseAt && this.missionElapsed >= mission.scriptedCollapseAt) {
            this.scriptedEventFired = true;
            this.triggerVortexCollapse();
          }
        }
        if (mission.enableRandomEvents || this.allMissionsComplete) {
          this.randomEventTimer -= safeDt;
          if (this.randomEventTimer <= 0) {
            this.randomEventTimer = 14 + this.elapsed % 7;
            if (this.stormState === "stable") {
              if (Math.floor(this.elapsed) % 3 === 0) {
                this.polarDisturbance = Math.min(0.85, this.polarDisturbance + 0.55);
              } else {
                this.triggerThermalSurge();
              }
            }
          }
        }
      }
      const targetJet = coriolisIdeal * 0.7 + altIdeal * 0.3;
      const grsPenalty = this.stormState === "split" ? 42 : this.stormState === "dormant" ? 54 : 0;
      const targetGrs = clamp(heatIdeal * 0.55 + altIdeal * 0.45 - grsPenalty, 8, 100);
      const targetPolar = clamp(
        coriolisIdeal * 0.65 + heatIdeal * 0.35 - this.polarDisturbance * 38,
        10,
        100
      );
      this.jetStability += (targetJet - this.jetStability) * Math.min(1, safeDt * 4);
      this.grsStability += (targetGrs - this.grsStability) * Math.min(1, safeDt * 4);
      this.polarStability += (targetPolar - this.polarStability) * Math.min(1, safeDt * 4);
      this.stability = Math.round(
        this.jetStability * 0.35 + this.grsStability * 0.35 + this.polarStability * 0.3
      );
      this.updateStatusAndAlerts();
      if (!this.tutorialActive) {
        if (this.stability >= 70) {
          this.score += safeDt * 8;
        }
        if (!this.allMissionsComplete) {
          const mission = MISSIONS[this.missionIndex];
          const polarOk = !mission.requirePolarVisit || this.missionVisitedPolar;
          const stormOk = this.stormState === "stable";
          if (this.stability >= mission.targetStability && polarOk && stormOk) {
            this.missionHoldTime += safeDt;
            if (this.missionHoldTime >= mission.holdDuration) {
              this.score += 300;
              this.paused = true;
              this.emit("sfx", "mission-complete");
              this.emit("mission-complete", mission);
            }
          } else {
            this.missionHoldTime = Math.max(0, this.missionHoldTime - safeDt * 0.45);
          }
        }
      }
    }
    updateStatusAndAlerts() {
      if (this.stormState === "split") {
        this.statusLevel = "surge";
        this.statusMessage = "Thermal Surge! Great Red Spot split \u2014 rapidly shift Ammonia Altitude for Pressure Rebound!";
      } else if (this.stormState === "dormant") {
        this.statusLevel = "dormant";
        this.statusMessage = "Vortex Collapse! Storm shrank into a dormant eye \u2014 press \u26A1 Thermal Re-ignition!";
      } else if (this.params.coriolis < 38) {
        this.statusLevel = "dormant";
        this.statusMessage = "Coriolis Spin too low \u2014 bands blurring and polar octagon drifting apart.";
      } else if (this.params.coriolis > 74) {
        this.statusLevel = "surge";
        this.statusMessage = "High Coriolis shear \u2014 jet streams turbulent; lower Coriolis Spin slightly.";
      } else if (this.params.heatUpwelling > 82) {
        this.statusLevel = "surge";
        this.statusMessage = "Internal Heat very high \u2014 Thermal Surge risk! Reduce Heat Upwelling.";
      } else if (this.params.cloudAltitude > 84) {
        this.statusLevel = "dormant";
        this.statusMessage = "Cloud deck over-compressed \u2014 Vortex Collapse risk! Lower Ammonia Altitude.";
      } else if (this.polarDisturbance > 0.3) {
        this.statusLevel = "dormant";
        this.statusMessage = "Polar Octagon wobble detected \u2014 switch to Polar View to inspect & stabilize!";
      } else {
        this.statusLevel = "ok";
        this.statusMessage = "Jet streams counter-flowing smoothly \u2014 Great Red Spot & Polar Octagon balanced.";
      }
      this.updateOtherViewAlert();
    }
    updateOtherViewAlert() {
      if (this.view === "polar" && this.stormState !== "stable") {
        this.otherViewAlert = true;
        this.otherViewAlertReason = this.stormState === "split" ? "Thermal Surge in Equatorial View!" : "Vortex Collapse in Equatorial View!";
      } else if (this.view === "equatorial" && (this.polarStability < 62 || this.polarDisturbance > 0.3)) {
        this.otherViewAlert = true;
        this.otherViewAlertReason = "Polar Octagon drifting!";
      } else {
        this.otherViewAlert = false;
        this.otherViewAlertReason = "";
      }
    }
    getSnapshot() {
      const mission = MISSIONS[this.missionIndex];
      return {
        screen: this.screen,
        view: this.view,
        paused: this.paused,
        score: Math.floor(this.score),
        missionIndex: this.missionIndex,
        missionProgress: this.allMissionsComplete ? 1 : clamp(this.missionHoldTime / mission.holdDuration, 0, 1),
        allMissionsComplete: this.allMissionsComplete,
        params: { ...this.params },
        stormState: this.stormState,
        stability: this.stability,
        jetStability: Math.round(this.jetStability),
        grsStability: Math.round(this.grsStability),
        polarStability: Math.round(this.polarStability),
        twinOffset: this.twinOffset,
        grsScale: this.grsScale,
        grsSpinRate: this.grsSpinRate,
        polarDrift: this.polarDrift,
        pressureReboundFlash: this.pressureReboundFlash,
        reignitionFlash: this.reignitionFlash,
        surgeFlash: this.surgeFlash,
        otherViewAlert: this.otherViewAlert,
        otherViewAlertReason: this.otherViewAlertReason,
        statusMessage: this.statusMessage,
        statusLevel: this.statusLevel,
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        elapsed: this.elapsed,
        mergesCompleted: this.mergesCompleted,
        reignitionsCompleted: this.reignitionsCompleted
      };
    }
  };

  // src/ui/HudController.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el;
  }
  var HudController = class {
    sim;
    audio;
    // DOM refs
    titleOverlay = byId("title-overlay");
    hudLayer = byId("hud-layer");
    btnStartTutorial = byId("btn-start-tutorial");
    btnStartDirect = byId("btn-start-direct");
    missionBadge = byId("mission-badge");
    scoreReadout = byId("score-readout");
    missionTitle = byId("mission-title");
    missionDesc = byId("mission-desc");
    missionProgressFill = byId("mission-progress-fill");
    btnViewEq = byId("btn-view-eq");
    btnViewPolar = byId("btn-view-polar");
    alertEq = byId("alert-eq");
    alertPolar = byId("alert-polar");
    stabilityValue = byId("stability-value");
    stabilityBarFill = byId("stability-bar-fill");
    subJets = byId("sub-jets");
    subGrs = byId("sub-grs");
    subPolar = byId("sub-polar");
    statusBanner = byId("status-banner");
    statusText = byId("status-text");
    btnGlossary = byId("btn-glossary");
    btnTutorial = byId("btn-tutorial");
    btnMute = byId("btn-mute");
    muteGlyph = byId("mute-glyph");
    // Tutorial card
    tutorialCard = byId("tutorial-card");
    tutorialStepLabel = byId("tutorial-step-label");
    tutorialTitle = byId("tutorial-title");
    tutorialBody = byId("tutorial-body");
    tutorialTask = byId("tutorial-task");
    btnTutorialSkip = byId("btn-tutorial-skip");
    btnTutorialNext = byId("btn-tutorial-next");
    // Sliders & controls
    ctrlCardCoriolis = byId("ctrl-card-coriolis");
    ctrlCardHeat = byId("ctrl-card-heat");
    ctrlCardAltitude = byId("ctrl-card-altitude");
    sliderCoriolis = byId("slider-coriolis");
    sliderHeat = byId("slider-heat");
    sliderAltitude = byId("slider-altitude");
    valCoriolis = byId("val-coriolis");
    valHeat = byId("val-heat");
    valAltitude = byId("val-altitude");
    btnReignite = byId("btn-reignite");
    reboundPill = byId("rebound-pill");
    // Explanation modal
    expModal = byId("explanation-modal");
    expTag = byId("exp-tag");
    expTitle = byId("exp-title");
    expBody = byId("exp-body");
    expActionTip = byId("exp-action-tip");
    expFact = byId("exp-fact");
    btnExpClose = byId("btn-exp-close");
    // Vocab popover
    vocabPopover = byId("vocab-popover");
    vocabPopTerm = byId("vocab-pop-term");
    vocabPopDef = byId("vocab-pop-def");
    vocabPopFact = byId("vocab-pop-fact");
    btnVocabClose = byId("btn-vocab-close");
    // Glossary modal
    glossaryModal = byId("glossary-modal");
    glossaryList = byId("glossary-list");
    btnGlossaryClose = byId("btn-glossary-close");
    // Mission complete modal
    missionModal = byId("mission-modal");
    missionModalTitle = byId("mission-modal-title");
    missionModalBody = byId("mission-modal-body");
    missionModalFact = byId("mission-modal-fact");
    btnMissionNext = byId("btn-mission-next");
    rafSyncId = 0;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.populateGlossary();
      this.bindDomEvents();
      this.bindSimEvents();
      this.syncFromSnapshot(this.sim.getSnapshot());
      this.startUiLoop();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of Object.values(VOCABULARY)) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.innerHTML = `<h3>${entry.term}</h3><p>${entry.definition}</p><div class="g-fact">${entry.fact}</div>`;
        this.glossaryList.appendChild(card);
      }
    }
    bindDomEvents() {
      const startWith = (skipTutorial) => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.startGame(skipTutorial);
      };
      this.btnStartTutorial.addEventListener("click", () => startWith(false));
      this.btnStartDirect.addEventListener("click", () => startWith(true));
      this.btnViewEq.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.setView("equatorial");
      });
      this.btnViewPolar.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.setView("polar");
      });
      this.sliderCoriolis.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const v = Number(this.sliderCoriolis.value);
        this.audio.playSliderTick(v);
        this.sim.setParams({ coriolis: v });
      });
      this.sliderHeat.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const v = Number(this.sliderHeat.value);
        this.audio.playSliderTick(v);
        this.sim.setParams({ heatUpwelling: v });
      });
      this.sliderAltitude.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const v = Number(this.sliderAltitude.value);
        this.audio.playSliderTick(v);
        this.sim.setParams({ cloudAltitude: v });
      });
      this.btnReignite.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerReignition();
      });
      this.btnTutorialSkip.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.skipTutorial();
      });
      this.btnTutorialNext.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.advanceTutorial();
      });
      this.btnTutorial.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.replayTutorial();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.muteGlyph.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.btnExpClose.addEventListener("click", () => {
        this.audio.playClick();
        this.expModal.classList.add("hidden");
        this.sim.paused = false;
      });
      this.btnMissionNext.addEventListener("click", () => {
        this.audio.playClick();
        this.missionModal.classList.add("hidden");
        this.sim.advanceMission();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.paused = true;
        this.glossaryModal.classList.remove("hidden");
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playClick();
        this.glossaryModal.classList.add("hidden");
        this.sim.paused = false;
      });
      this.btnVocabClose.addEventListener("click", () => {
        this.audio.playClick();
        this.vocabPopover.classList.add("hidden");
      });
      document.querySelectorAll(".vocab-badge").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          const key = btn.dataset.vocab;
          if (key && VOCABULARY[key]) {
            const entry = VOCABULARY[key];
            this.vocabPopTerm.textContent = entry.term;
            this.vocabPopDef.textContent = entry.definition;
            this.vocabPopFact.textContent = entry.fact;
            this.vocabPopover.classList.remove("hidden");
          }
        });
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen !== "playing") {
          if (e.key === "Enter" || e.key === " ") {
            startWith(false);
          }
          return;
        }
        if (e.key === "1") this.sim.setView("equatorial");
        if (e.key === "2") this.sim.setView("polar");
        if (e.key === "r" || e.key === "R") this.sim.triggerReignition();
        if (e.key === "Escape") {
          this.vocabPopover.classList.add("hidden");
          if (!this.glossaryModal.classList.contains("hidden")) {
            this.glossaryModal.classList.add("hidden");
            this.sim.paused = false;
          }
        }
      });
    }
    bindSimEvents() {
      this.sim.on("state-changed", (snap) => {
        this.syncFromSnapshot(snap);
      });
      this.sim.on("sfx", (name) => {
        switch (name) {
          case "thermal-surge":
            this.audio.playThermalSurge();
            break;
          case "pressure-rebound":
            this.audio.playPressureRebound();
            break;
          case "merge-success":
            this.audio.playMergeSuccess();
            break;
          case "vortex-collapse":
            this.audio.playVortexCollapse();
            break;
          case "reignite":
            this.audio.playReignite();
            break;
          case "mission-complete":
            this.audio.playMissionComplete();
            break;
        }
      });
      this.sim.on("show-explanation", (id) => {
        const exp = EXPLANATIONS[id];
        if (!exp) return;
        this.expTag.textContent = exp.tag;
        this.expTitle.textContent = exp.title;
        this.expBody.textContent = exp.body;
        this.expActionTip.textContent = exp.actionTip;
        this.expFact.textContent = exp.fact;
        this.expModal.classList.remove("hidden");
      });
      this.sim.on("mission-complete", (mission) => {
        this.missionModalTitle.textContent = `${mission.title} Complete!`;
        this.missionModalBody.textContent = mission.completeBody;
        this.missionModalFact.textContent = mission.completeFact;
        const isLast = mission.id >= MISSIONS.length;
        this.btnMissionNext.textContent = isLast ? "Enter Open Lab Mode \u2192" : `Start Mission ${mission.id + 1} \u2192`;
        this.missionModal.classList.remove("hidden");
      });
    }
    startUiLoop() {
      const tick = () => {
        if (this.sim.screen === "playing") {
          this.syncFromSnapshot(this.sim.getSnapshot());
        }
        this.rafSyncId = requestAnimationFrame(tick);
      };
      this.rafSyncId = requestAnimationFrame(tick);
    }
    syncFromSnapshot(snap) {
      const isPlaying = snap.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", isPlaying);
      this.hudLayer.classList.toggle("hidden", !isPlaying);
      this.muteGlyph.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      if (!isPlaying) return;
      const mission = MISSIONS[snap.missionIndex];
      this.missionBadge.textContent = snap.allMissionsComplete ? "OPEN LAB MODE" : `MISSION ${mission.id}/${MISSIONS.length}`;
      this.scoreReadout.textContent = `${snap.score} PTS`;
      this.missionTitle.textContent = snap.allMissionsComplete ? "Free Planetary Research" : mission.title;
      this.missionDesc.textContent = snap.allMissionsComplete ? "Experiment with Jupiter's jet streams, storms & polar octagon!" : mission.shortDesc;
      this.missionProgressFill.style.width = `${Math.round(snap.missionProgress * 100)}%`;
      const isEq = snap.view === "equatorial";
      this.btnViewEq.classList.toggle("active", isEq);
      this.btnViewEq.setAttribute("aria-selected", String(isEq));
      this.btnViewPolar.classList.toggle("active", !isEq);
      this.btnViewPolar.setAttribute("aria-selected", String(!isEq));
      this.alertEq.classList.toggle("hidden", !(snap.otherViewAlert && !isEq));
      this.alertPolar.classList.toggle("hidden", !(snap.otherViewAlert && isEq));
      this.stabilityValue.textContent = `${snap.stability}%`;
      this.stabilityValue.style.color = snap.stability >= 75 ? "#4fe39d" : snap.stability >= 50 ? "#f2a649" : "#ff5e5b";
      this.stabilityBarFill.style.width = `${snap.stability}%`;
      this.subJets.textContent = `Jets ${snap.jetStability}%`;
      this.subGrs.textContent = `Red Spot ${snap.grsStability}%`;
      this.subPolar.textContent = `Polar ${snap.polarStability}%`;
      this.statusText.textContent = snap.statusMessage;
      this.statusBanner.classList.toggle("alert-surge", snap.statusLevel === "surge");
      this.statusBanner.classList.toggle("alert-dormant", snap.statusLevel === "dormant");
      if (document.activeElement !== this.sliderCoriolis) {
        this.sliderCoriolis.value = String(snap.params.coriolis);
      }
      if (document.activeElement !== this.sliderHeat) {
        this.sliderHeat.value = String(snap.params.heatUpwelling);
      }
      if (document.activeElement !== this.sliderAltitude) {
        this.sliderAltitude.value = String(snap.params.cloudAltitude);
      }
      this.valCoriolis.textContent = `${snap.params.coriolis}%`;
      this.valHeat.textContent = `${snap.params.heatUpwelling}%`;
      this.valAltitude.textContent = `${snap.params.cloudAltitude}%`;
      this.btnReignite.classList.toggle("urgent", snap.stormState === "dormant");
      const reboundActive = snap.pressureReboundFlash > 0.1;
      this.reboundPill.classList.toggle("fired", reboundActive);
      this.reboundPill.textContent = reboundActive ? "\u26A1 Pressure Rebound Fired!" : snap.stormState === "split" ? "Slide fast to merge twins!" : "Shift fast: Pressure Rebound";
      this.tutorialCard.classList.toggle("hidden", !snap.tutorialActive);
      this.ctrlCardCoriolis.classList.remove("highlight");
      this.ctrlCardHeat.classList.remove("highlight");
      this.ctrlCardAltitude.classList.remove("highlight");
      if (snap.tutorialActive) {
        const step = TUTORIAL_STEPS[snap.tutorialStep];
        const done = step.isComplete(this.sim.tutorialCtx);
        this.tutorialStepLabel.textContent = `TUTORIAL ${snap.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
        this.tutorialTitle.textContent = step.title;
        this.tutorialBody.textContent = step.body;
        this.tutorialTask.textContent = done ? `\u2713 ${step.taskText}` : step.taskText;
        this.tutorialTask.classList.toggle("done", done);
        this.btnTutorialNext.textContent = snap.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Mission 1 \u2192" : "Next Step \u2192";
        if (step.highlightControl === "coriolis") this.ctrlCardCoriolis.classList.add("highlight");
        if (step.highlightControl === "heat") this.ctrlCardHeat.classList.add("highlight");
        if (step.highlightControl === "altitude") this.ctrlCardAltitude.classList.add("highlight");
      }
    }
    destroy() {
      cancelAnimationFrame(this.rafSyncId);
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const sim = new JovianSimulation();
    const audio = new AudioController();
    void audio.init();
    const scene = new JovianScene();
    scene.bindSimulation(sim);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      backgroundColor: "#120d16",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      sim.paused = true;
    });
    phaserGame.canvas?.addEventListener("webglcontextrestored", () => {
      sim.paused = false;
    });
    const hud = new HudController(sim, audio);
    const handle = {
      get state() {
        const snap = sim.getSnapshot();
        return {
          screen: snap.screen,
          score: snap.score,
          lives: snap.stormState === "dormant" ? 1 : 3,
          view: snap.view,
          stormState: snap.stormState,
          stability: snap.stability,
          missionIndex: snap.missionIndex,
          tutorialActive: snap.tutorialActive,
          params: snap.params,
          player: { x: 0.5, y: 0.5 }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        if (scene.sys?.isActive()) {
          scene.renderFrame(0.016);
        }
        hud.syncFromSnapshot(sim.getSnapshot());
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame(skipTutorial = false) {
        sim.startGame(skipTutorial);
        hud.syncFromSnapshot(sim.getSnapshot());
      },
      setView(view) {
        sim.setView(view);
        hud.syncFromSnapshot(sim.getSnapshot());
      },
      setParams(partial) {
        sim.setParams(partial);
        hud.syncFromSnapshot(sim.getSnapshot());
      },
      triggerReignition() {
        sim.triggerReignition();
        hud.syncFromSnapshot(sim.getSnapshot());
      },
      triggerThermalSurge() {
        sim.triggerThermalSurge();
        hud.syncFromSnapshot(sim.getSnapshot());
      },
      triggerVortexCollapse() {
        sim.triggerVortexCollapse();
        hud.syncFromSnapshot(sim.getSnapshot());
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXVhTkhMUi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvSm92aWFuU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvY29udGVudC50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9Db250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBKb3ZpYW5TY2VuZSB9IGZyb20gJy4vc2NlbmVzL0pvdmlhblNjZW5lJztcbmltcG9ydCB7IEpvdmlhblNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBTaW1QYXJhbXMsIFZpZXdNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgSm92aWFuU2ltdWxhdGlvbigpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgSm92aWFuU2NlbmUoKTtcbiAgc2NlbmUuYmluZFNpbXVsYXRpb24oc2ltKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdwaGFzZXItY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTIwZDE2JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0XG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJ1xuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0XG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXVxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgfSk7XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gIH0pO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzbmFwLnN0b3JtU3RhdGUgPT09ICdkb3JtYW50JyA/IDEgOiAzLFxuICAgICAgICB2aWV3OiBzbmFwLnZpZXcsXG4gICAgICAgIHN0b3JtU3RhdGU6IHNuYXAuc3Rvcm1TdGF0ZSxcbiAgICAgICAgc3RhYmlsaXR5OiBzbmFwLnN0YWJpbGl0eSxcbiAgICAgICAgbWlzc2lvbkluZGV4OiBzbmFwLm1pc3Npb25JbmRleCxcbiAgICAgICAgdHV0b3JpYWxBY3RpdmU6IHNuYXAudHV0b3JpYWxBY3RpdmUsXG4gICAgICAgIHBhcmFtczogc25hcC5wYXJhbXMsXG4gICAgICAgIHBsYXllcjogeyB4OiAwLjUsIHk6IDAuNSB9XG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIGlmIChzY2VuZS5zeXM/LmlzQWN0aXZlKCkpIHtcbiAgICAgICAgc2NlbmUucmVuZGVyRnJhbWUoMC4wMTYpO1xuICAgICAgfVxuICAgICAgaHVkLnN5bmNGcm9tU25hcHNob3Qoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZShza2lwVHV0b3JpYWwgPSBmYWxzZSkge1xuICAgICAgc2ltLnN0YXJ0R2FtZShza2lwVHV0b3JpYWwpO1xuICAgICAgaHVkLnN5bmNGcm9tU25hcHNob3Qoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgc2V0Vmlldyh2aWV3OiBWaWV3TW9kZSkge1xuICAgICAgc2ltLnNldFZpZXcodmlldyk7XG4gICAgICBodWQuc3luY0Zyb21TbmFwc2hvdChzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBzZXRQYXJhbXMocGFydGlhbDogUGFydGlhbDxTaW1QYXJhbXM+KSB7XG4gICAgICBzaW0uc2V0UGFyYW1zKHBhcnRpYWwpO1xuICAgICAgaHVkLnN5bmNGcm9tU25hcHNob3Qoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgdHJpZ2dlclJlaWduaXRpb24oKSB7XG4gICAgICBzaW0udHJpZ2dlclJlaWduaXRpb24oKTtcbiAgICAgIGh1ZC5zeW5jRnJvbVNuYXBzaG90KHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIHRyaWdnZXJUaGVybWFsU3VyZ2UoKSB7XG4gICAgICBzaW0udHJpZ2dlclRoZXJtYWxTdXJnZSgpO1xuICAgICAgaHVkLnN5bmNGcm9tU25hcHNob3Qoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgdHJpZ2dlclZvcnRleENvbGxhcHNlKCkge1xuICAgICAgc2ltLnRyaWdnZXJWb3J0ZXhDb2xsYXBzZSgpO1xuICAgICAgaHVkLnN5bmNGcm9tU25hcHNob3Qoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFNsaWRlclRpY2tNcyA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnam92aWFuX3N0b3JtX2xhYl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGFtYmllbnQ6ICdhc3NldHMvYXVkaW8vam92aWFuX2FtYmllbnQubXAzJ1xuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBDb250aW51ZSBncmFjZWZ1bGx5IGlmIGF1ZGlvIGRlY29kZSBmYWlscyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdhbWJpZW50JywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dE11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0TXV0ZWQgJiYgIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHRNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gdGFyZ2V0O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzYwLCBub3cgKyAwLjA2KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIDAuMDEpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA3NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNsaWRlclRpY2sodmFsdWUwdG8xMDA6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0U2xpZGVyVGlja01zIDwgNTUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RTbGlkZXJUaWNrTXMgPSBub3dNcztcblxuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSB0YXJnZXQ7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgY29uc3QgZnJlcSA9IDI0MCArICh2YWx1ZTB0bzEwMCAvIDEwMCkgKiAzNDA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNiwgbm93ICsgMC4wMDgpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA0NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRoZXJtYWxTdXJnZSgpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gdGFyZ2V0O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3Miwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTY1LCBub3cgKyAwLjQ1KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTIsIG5vdyArIDAuOSk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMjAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDY4MCwgbm93ICsgMC40NSk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE4MCwgbm93ICsgMC45KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIG5vdyArIDAuMTQpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjkyKTtcbiAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuOTUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlQcmVzc3VyZVJlYm91bmQoKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCBub3cgKyAwLjE4KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQwLCBub3cgKyAwLjQyKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMiwgbm93ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNDQpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuNDYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlNZXJnZVN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbMzkyLCA0OTMuODgsIDU4Ny4zM107XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA3O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgdCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjM4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Vm9ydGV4Q29sbGFwc2UoKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMxMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoODQsIG5vdyArIDAuNjUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOCwgbm93ICsgMC4wNik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNjgpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuNyk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJlaWduaXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSB0YXJnZXQ7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI0MCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQwMCwgbm93ICsgMC4zNSk7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMTAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDMzMCwgbm93ICsgMC4zOCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCBub3cgKyAwLjA4KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC41NSk7XG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjU4KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TWlzc2lvbkNvbXBsZXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSB0YXJnZXQ7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzQ0MCwgNTU0LjM3LCA2NTkuMjUsIDg4MF07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA5O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgdCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40OCk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEpvdmlhblNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcblxuaW50ZXJmYWNlIEJhbmRDb25maWcge1xuICBuYW1lOiBzdHJpbmc7XG4gIGRpcmVjdGlvbjogMSB8IC0xOyAvLyArMSA9IEVhc3R3YXJkIFpvbmUsIC0xID0gV2VzdHdhcmQgQmVsdFxuICBzcGVlZE11bDogbnVtYmVyO1xuICB0aW50OiBudW1iZXI7XG4gIHZPZmZzZXQ6IG51bWJlcjtcbiAgdmVjdG9yQ29sb3I6IG51bWJlcjtcbn1cblxuY29uc3QgQkFORFM6IEJhbmRDb25maWdbXSA9IFtcbiAgeyBuYW1lOiAnTi4gVGVtcGVyYXRlIEJlbHQnLCBkaXJlY3Rpb246IC0xLCBzcGVlZE11bDogMC43OCwgdGludDogMHhlM2JhYTAsIHZPZmZzZXQ6IDAuMCwgdmVjdG9yQ29sb3I6IDB4ZmZhODczIH0sXG4gIHsgbmFtZTogJ04uIFRyb3BpY2FsIFpvbmUnLCBkaXJlY3Rpb246IDEsIHNwZWVkTXVsOiAwLjk1LCB0aW50OiAweGZmZjVlNCwgdk9mZnNldDogMC4xNiwgdmVjdG9yQ29sb3I6IDB4ZmZlNDllIH0sXG4gIHsgbmFtZTogJ04uIEVxdWF0b3JpYWwgQmVsdCcsIGRpcmVjdGlvbjogLTEsIHNwZWVkTXVsOiAxLjE1LCB0aW50OiAweGQ5OWI3OCwgdk9mZnNldDogMC4zNCwgdmVjdG9yQ29sb3I6IDB4ZmY4YzVhIH0sXG4gIHsgbmFtZTogJ0VxdWF0b3JpYWwgWm9uZScsIGRpcmVjdGlvbjogMSwgc3BlZWRNdWw6IDEuMzIsIHRpbnQ6IDB4ZmZmOGVjLCB2T2Zmc2V0OiAwLjUsIHZlY3RvckNvbG9yOiAweGZmZjBiOCB9LFxuICB7IG5hbWU6ICdTLiBFcXVhdG9yaWFsIEJlbHQnLCBkaXJlY3Rpb246IC0xLCBzcGVlZE11bDogMS4xMiwgdGludDogMHhkODhmNmMsIHZPZmZzZXQ6IDAuNjcsIHZlY3RvckNvbG9yOiAweGZmN2U1MCB9LFxuICB7IG5hbWU6ICdTLiBUcm9waWNhbCBab25lJywgZGlyZWN0aW9uOiAxLCBzcGVlZE11bDogMC44NSwgdGludDogMHhmN2U3Y2YsIHZPZmZzZXQ6IDAuODQsIHZlY3RvckNvbG9yOiAweGZmZTE5NiB9XG5dO1xuXG5pbnRlcmZhY2UgUmlwcGxlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEpvdmlhblNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBKb3ZpYW5TaW11bGF0aW9uO1xuXG4gIC8vIEVxdWF0b3JpYWwgVmlldyBjb250YWluZXIgJiBvYmplY3RzXG4gIHByaXZhdGUgZXFDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJhbmRTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZVtdID0gW107XG4gIHByaXZhdGUgYmFuZExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHdpc3BzOiBBcnJheTx7IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlOyBiYW5kSWR4OiBudW1iZXI7IGJhc2VTcGVlZDogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgZ3JzTWFpbldyYXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdyc1R3aW5XcmFwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBncnNNYWluITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdyc1R3aW4hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZXFHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBQb2xhciBWaWV3IGNvbnRhaW5lciAmIG9iamVjdHNcbiAgcHJpdmF0ZSBwb2xhckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcG9sYXJCYWNrZHJvcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwb2xhckNlbnRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwb2xhck91dGVyOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHBvbGFyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcG9sYXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEludGVyYWN0aXZlIHJpcHBsZXMgJiBhbmltYXRpb24gY2xvY2tzXG4gIHByaXZhdGUgcmlwcGxlczogUmlwcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG93VGltZSA9IDA7XG4gIHByaXZhdGUgcG9sYXJBbmdsZSA9IDA7XG4gIHByaXZhdGUgZ3JzQW5nbGUgPSAwO1xuICBwcml2YXRlIGxhc3RXID0gMTI4MDtcbiAgcHJpdmF0ZSBsYXN0SCA9IDcyMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0pvdmlhblNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU2ltdWxhdGlvbihzaW06IEpvdmlhblNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZXFfYmFuZHMnLCAnYXNzZXRzL2JhY2tncm91bmRzL2VxX2JhbmRzX2Jhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwb2xhcl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvcG9sYXJfYmFja2Ryb3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdncnMnLCAnYXNzZXRzL3Nwcml0ZXMvZ3JlYXRfcmVkX3Nwb3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwb2xhcl9jeWNsb25lJywgJ2Fzc2V0cy9zcHJpdGVzL3BvbGFyX2N5Y2xvbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbG91ZF93aXNwJywgJ2Fzc2V0cy9zcHJpdGVzL2Nsb3VkX3dpc3AucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYmFuZFNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmJhbmRMYWJlbHMgPSBbXTtcbiAgICB0aGlzLndpc3BzID0gW107XG4gICAgdGhpcy5wb2xhck91dGVyID0gW107XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG5cbiAgICAvLyAxLiBFcXVhdG9yaWFsIEJhbmRzIENvbnRhaW5lclxuICAgIHRoaXMuZXFDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IEJBTkRTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjZmcgPSBCQU5EU1tpXTtcbiAgICAgIGNvbnN0IHRzID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCAxMjgwLCAxNDAsICdlcV9iYW5kcycpO1xuICAgICAgdHMuc2V0T3JpZ2luKDAsIDApO1xuICAgICAgdHMuc2V0VGludChjZmcudGludCk7XG4gICAgICB0cy50aWxlUG9zaXRpb25ZID0gTWF0aC5yb3VuZChjZmcudk9mZnNldCAqIDEwMjQpO1xuICAgICAgdGhpcy5lcUNvbnRhaW5lci5hZGQodHMpO1xuICAgICAgdGhpcy5iYW5kU3ByaXRlcy5wdXNoKHRzKTtcbiAgICB9XG5cbiAgICAvLyBBbW1vbmlhIGNsb3VkIHdpc3BzIGZsb2F0aW5nIG92ZXIgYmFuZHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IHdpc3AgPSB0aGlzLmFkZC5pbWFnZShcbiAgICAgICAgKGkgKiAxNzMpICUgMTI4MCxcbiAgICAgICAgKChpICUgQkFORFMubGVuZ3RoKSArIDAuNSkgKiAxMjAsXG4gICAgICAgICdjbG91ZF93aXNwJ1xuICAgICAgKTtcbiAgICAgIHdpc3Auc2V0QW5nbGUoOTApO1xuICAgICAgd2lzcC5zZXRBbHBoYSgwLjMyKTtcbiAgICAgIHdpc3Auc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLlNDUkVFTik7XG4gICAgICB0aGlzLmVxQ29udGFpbmVyLmFkZCh3aXNwKTtcbiAgICAgIHRoaXMud2lzcHMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogd2lzcCxcbiAgICAgICAgYmFuZElkeDogaSAlIEJBTkRTLmxlbmd0aCxcbiAgICAgICAgYmFzZVNwZWVkOiAyOCArIChpICUgNCkgKiAxNFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gR3JlYXQgUmVkIFNwb3QgKyBUd2luIHdyYXBwZWQgaW4gb3ZhbCBjb250YWluZXJzIHNvIHRoZSBzdG9ybSBzdGF5cyBob3Jpem9udGFsbHkgb3ZhbCB3aGlsZSBzcGlubmluZ1xuICAgIHRoaXMuZ3JzVHdpbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdncnMnKTtcbiAgICB0aGlzLmdyc1R3aW5XcmFwID0gdGhpcy5hZGQuY29udGFpbmVyKDY0MCwgMzYwLCBbdGhpcy5ncnNUd2luXSk7XG4gICAgdGhpcy5ncnNUd2luV3JhcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmVxQ29udGFpbmVyLmFkZCh0aGlzLmdyc1R3aW5XcmFwKTtcblxuICAgIHRoaXMuZ3JzTWFpbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdncnMnKTtcbiAgICB0aGlzLmdyc01haW5XcmFwID0gdGhpcy5hZGQuY29udGFpbmVyKDY0MCwgMzYwLCBbdGhpcy5ncnNNYWluXSk7XG4gICAgdGhpcy5lcUNvbnRhaW5lci5hZGQodGhpcy5ncnNNYWluV3JhcCk7XG5cbiAgICAvLyBHbG93aW5nIHdpbmQgdmVjdG9ycyAmIGVmZmVjdCByaW5ncyBsYXllclxuICAgIHRoaXMuZXFHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5lcUNvbnRhaW5lci5hZGQodGhpcy5lcUdyYXBoaWNzKTtcblxuICAgIC8vIFN1YnRsZSBiYW5kIGRpcmVjdGlvbiBsYWJlbHMgKG9ubHkgb24gbWlkZGxlIGJhbmRzIDEuLjQgc28gdGhleSBuZXZlciB0b3VjaCB0b3AvYm90dG9tIEhVRClcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IEJBTkRTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjZmcgPSBCQU5EU1tpXTtcbiAgICAgIGNvbnN0IGFycm93ID0gY2ZnLmRpcmVjdGlvbiA+IDAgPyAnXHUyMTkyJyA6ICdcdTIxOTAnO1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGQudGV4dCgxNiwgMCwgYCR7YXJyb3d9ICR7Y2ZnLm5hbWV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogY2ZnLmRpcmVjdGlvbiA+IDAgPyAnI2ZmZjNkMScgOiAnI2ZmZDJiMycsXG4gICAgICAgIHN0cm9rZTogJyMxYjBmMGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDNcbiAgICAgIH0pO1xuICAgICAgdHh0LnNldEFscGhhKDAuNzgpO1xuICAgICAgdGhpcy5lcUNvbnRhaW5lci5hZGQodHh0KTtcbiAgICAgIHRoaXMuYmFuZExhYmVscy5wdXNoKHR4dCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUG9sYXIgT2N0YWdvbiBDb250YWluZXJcbiAgICB0aGlzLnBvbGFyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgdGhpcy5wb2xhckJhY2tkcm9wID0gdGhpcy5hZGQuaW1hZ2UoNjQwLCAzNjAsICdwb2xhcl9iZycpO1xuICAgIHRoaXMucG9sYXJDb250YWluZXIuYWRkKHRoaXMucG9sYXJCYWNrZHJvcCk7XG5cbiAgICB0aGlzLnBvbGFyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucG9sYXJDb250YWluZXIuYWRkKHRoaXMucG9sYXJHcmFwaGljcyk7XG5cbiAgICB0aGlzLnBvbGFyQ2VudGVyID0gdGhpcy5hZGQuaW1hZ2UoNjQwLCAzNjAsICdwb2xhcl9jeWNsb25lJyk7XG4gICAgdGhpcy5wb2xhckNvbnRhaW5lci5hZGQodGhpcy5wb2xhckNlbnRlcik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgY3ljID0gdGhpcy5hZGQuaW1hZ2UoNjQwLCAzNjAsICdwb2xhcl9jeWNsb25lJyk7XG4gICAgICB0aGlzLnBvbGFyQ29udGFpbmVyLmFkZChjeWMpO1xuICAgICAgdGhpcy5wb2xhck91dGVyLnB1c2goY3ljKTtcbiAgICB9XG5cbiAgICB0aGlzLnBvbGFyTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDY0MCwgMTIwLCAnTk9SVEggUE9MRSBcdTIwMjIgOCBDSVJDVU1QT0xBUiBDWUNMT05FUycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNjOWY3ZmYnLFxuICAgICAgc3Ryb2tlOiAnIzBhMTYyNCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDNcbiAgICB9KTtcbiAgICB0aGlzLnBvbGFyTGFiZWwuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnBvbGFyQ29udGFpbmVyLmFkZCh0aGlzLnBvbGFyTGFiZWwpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgcG9pbnRlciByaXBwbGVzIG9uIGNhbnZhc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBjb25zdCBpc1BvbGFyID0gdGhpcy5zaW0/LnZpZXcgPT09ICdwb2xhcic7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHg6IHBvaW50ZXIueCxcbiAgICAgICAgeTogcG9pbnRlci55LFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIG1heEFnZTogMC43NSxcbiAgICAgICAgY29sb3I6IGlzUG9sYXIgPyAweDdlZjJmZiA6IDB4ZmZkNTg0XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIExheW91dCAmIHJlc2l6ZSBoYW5kbGluZ1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLmxhc3RIID0gTWF0aC5tYXgoMjQwLCBoKTtcblxuICAgIC8vIEVxdWF0b3JpYWwgYmFuZHMgZmlsbCBmdWxsIHZpZXdwb3J0IGhlaWdodFxuICAgIGNvbnN0IGJhbmRIID0gdGhpcy5sYXN0SCAvIEJBTkRTLmxlbmd0aDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYmFuZFNwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHRzID0gdGhpcy5iYW5kU3ByaXRlc1tpXTtcbiAgICAgIHRzLnNldFBvc2l0aW9uKDAsIGkgKiBiYW5kSCk7XG4gICAgICB0cy5zZXRTaXplKHRoaXMubGFzdFcsIE1hdGguY2VpbChiYW5kSCkgKyAyKTtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IE1hdGgubWF4KDAuNDUsIGJhbmRIIC8gMTgwKTtcbiAgICAgIHRzLnNldFRpbGVTY2FsZShzY2FsZVksIHNjYWxlWSk7XG5cbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYmFuZExhYmVsc1tpXTtcbiAgICAgIGlmIChsYmwpIHtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKDE2LCBpICogYmFuZEggKyAxMCk7XG4gICAgICAgIC8vIE9ubHkgc2hvdyBtaWRkbGUgYmFuZHMgMS4uNCBzbyBsYWJlbHMgbmV2ZXIgY29sbGlkZSB3aXRoIHRvcCBtaXNzaW9uIHBhbmVsIG9yIGJvdHRvbSBjb250cm9sIGRlY2tcbiAgICAgICAgbGJsLnNldFZpc2libGUoaSA+PSAxICYmIGkgPD0gNCAmJiB0aGlzLmxhc3RXID49IDYyMCAmJiB0aGlzLmxhc3RIID49IDQ0MCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUG9sYXIgYmFja2Ryb3AgY292ZXJzIHZpZXdwb3J0IHNtb290aGx5XG4gICAgY29uc3QgY292ZXJEaW0gPSBNYXRoLmh5cG90KHRoaXMubGFzdFcsIHRoaXMubGFzdEgpICogMS4wNTtcbiAgICBjb25zdCBwb2xhclNjYWxlID0gY292ZXJEaW0gLyAxMDI0O1xuICAgIHRoaXMucG9sYXJCYWNrZHJvcC5zZXRQb3NpdGlvbih0aGlzLmxhc3RXICogMC41LCB0aGlzLmxhc3RIICogMC41KTtcbiAgICB0aGlzLnBvbGFyQmFja2Ryb3Auc2V0U2NhbGUocG9sYXJTY2FsZSk7XG4gICAgdGhpcy5wb2xhckxhYmVsLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMucG9sYXJMYWJlbC5zZXRQb3NpdGlvbigxOCwgdGhpcy5sYXN0SCAqIDAuNDYpO1xuICAgIHRoaXMucG9sYXJMYWJlbC5zZXRWaXNpYmxlKHRoaXMubGFzdFcgPj0gNzAwICYmIHRoaXMubGFzdEggPj0gNDYwKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgdGhpcy5yZW5kZXJGcmFtZShkdCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyRnJhbWUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGlzUG9sYXIgPSBzbmFwLnZpZXcgPT09ICdwb2xhcic7XG4gICAgdGhpcy5lcUNvbnRhaW5lci5zZXRWaXNpYmxlKCFpc1BvbGFyKTtcbiAgICB0aGlzLnBvbGFyQ29udGFpbmVyLnNldFZpc2libGUoaXNQb2xhcik7XG5cbiAgICB0aGlzLmZsb3dUaW1lICs9IGR0O1xuXG4gICAgLy8gVXBkYXRlIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnJpcHBsZXNbaV0uYWdlICs9IGR0O1xuICAgICAgaWYgKHRoaXMucmlwcGxlc1tpXS5hZ2UgPj0gdGhpcy5yaXBwbGVzW2ldLm1heEFnZSkge1xuICAgICAgICB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghaXNQb2xhcikge1xuICAgICAgdGhpcy5yZW5kZXJFcXVhdG9yaWFsKGR0LCBzbmFwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJQb2xhcihkdCwgc25hcCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFcXVhdG9yaWFsKGR0OiBudW1iZXIsIHNuYXA6IFJldHVyblR5cGU8Sm92aWFuU2ltdWxhdGlvblsnZ2V0U25hcHNob3QnXT4pOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5sYXN0VztcbiAgICBjb25zdCBoID0gdGhpcy5sYXN0SDtcbiAgICBjb25zdCBiYW5kSCA9IGggLyBCQU5EUy5sZW5ndGg7XG5cbiAgICAvLyBDb3Jpb2xpcyBjb250cm9scyBqZXQtc3RyZWFtIHNwZWVkIGFuZCBzaGFycG5lc3NcbiAgICBjb25zdCBjb3Jpb2xpc0ZhY3RvciA9IDAuMjIgKyAoc25hcC5wYXJhbXMuY29yaW9saXMgLyAxMDApICogMS44NTtcbiAgICBjb25zdCBhbHROb3JtID0gc25hcC5wYXJhbXMuY2xvdWRBbHRpdHVkZSAvIDEwMDtcblxuICAgIC8vIFNjcm9sbCBhbHRlcm5hdGluZyBiYW5kc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5iYW5kU3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY2ZnID0gQkFORFNbaV07XG4gICAgICBjb25zdCB0cyA9IHRoaXMuYmFuZFNwcml0ZXNbaV07XG4gICAgICBjb25zdCBzcGVlZCA9IGNmZy5kaXJlY3Rpb24gKiBjZmcuc3BlZWRNdWwgKiBjb3Jpb2xpc0ZhY3RvciAqIDUyO1xuICAgICAgdHMudGlsZVBvc2l0aW9uWCAtPSBzcGVlZCAqIGR0O1xuXG4gICAgICBjb25zdCBibHVyQWxwaGEgPSBzbmFwLnBhcmFtcy5jb3Jpb2xpcyA8IDMyID8gMC44NiA6IDEuMDtcbiAgICAgIHRzLnNldEFscGhhKGJsdXJBbHBoYSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFtbW9uaWEgY2xvdWQgd2lzcHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMud2lzcHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHdPYmogPSB0aGlzLndpc3BzW2ldO1xuICAgICAgY29uc3QgY2ZnID0gQkFORFNbd09iai5iYW5kSWR4XTtcbiAgICAgIGNvbnN0IHNwZWVkID0gY2ZnLmRpcmVjdGlvbiAqIHdPYmouYmFzZVNwZWVkICogY29yaW9saXNGYWN0b3I7XG4gICAgICB3T2JqLnNwcml0ZS54ICs9IHNwZWVkICogZHQ7XG4gICAgICBpZiAod09iai5zcHJpdGUueCA+IHcgKyAxODApIHdPYmouc3ByaXRlLnggPSAtMTgwO1xuICAgICAgaWYgKHdPYmouc3ByaXRlLnggPCAtMTgwKSB3T2JqLnNwcml0ZS54ID0gdyArIDE4MDtcbiAgICAgIHdPYmouc3ByaXRlLnkgPSAod09iai5iYW5kSWR4ICsgMC41KSAqIGJhbmRIICsgTWF0aC5zaW4odGhpcy5mbG93VGltZSAqIDEuNCArIGkpICogNjtcbiAgICAgIGNvbnN0IHdTY2FsZSA9ICgwLjM1ICsgYWx0Tm9ybSAqIDAuNDUpICogTWF0aC5taW4oMSwgdyAvIDkwMCk7XG4gICAgICB3T2JqLnNwcml0ZS5zZXRTY2FsZSh3U2NhbGUsIHdTY2FsZSAqIDEuNSk7XG4gICAgICB3T2JqLnNwcml0ZS5zZXRBbHBoYSgwLjE2ICsgYWx0Tm9ybSAqIDAuMzIpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIGFuZCBhbmltYXRlIEdyZWF0IFJlZCBTcG90IGNsZWFubHkgaW4gY2VudGVyLXNvdXRoIGJhbmRcbiAgICBjb25zdCBncnNCYXNlWCA9IHcgKiAwLjU7XG4gICAgY29uc3QgZ3JzQmFzZVkgPSBoICogMC41MjtcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih3LCBoKTtcbiAgICBjb25zdCBiYXNlU3ByaXRlU2NhbGUgPSBNYXRoLm1heCgwLjI4LCBNYXRoLm1pbigwLjYsIChtaW5EaW0gKiAwLjQpIC8gNTEyKSk7XG4gICAgY29uc3QgZmluYWxTY2FsZSA9IGJhc2VTcHJpdGVTY2FsZSAqIHNuYXAuZ3JzU2NhbGU7XG5cbiAgICB0aGlzLmdyc0FuZ2xlIC09IGR0ICogc25hcC5ncnNTcGluUmF0ZSAqIDAuOTU7IC8vIENvdW50ZXJjbG9ja3dpc2UgYW50aWN5Y2xvbmVcblxuICAgIGNvbnN0IHNwbGl0RGlzdCA9IHNuYXAudHdpbk9mZnNldCAqIE1hdGgubWluKHcgKiAwLjE2LCAxMzUpO1xuICAgIGNvbnN0IG9yYml0QW5nbGUgPSB0aGlzLmZsb3dUaW1lICogMS4xO1xuXG4gICAgaWYgKHNuYXAudHdpbk9mZnNldCA+IDAuMDIpIHtcbiAgICAgIHRoaXMuZ3JzVHdpbldyYXAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGNvbnN0IGR4ID0gTWF0aC5jb3Mob3JiaXRBbmdsZSkgKiBzcGxpdERpc3Q7XG4gICAgICBjb25zdCBkeSA9IE1hdGguc2luKG9yYml0QW5nbGUpICogc3BsaXREaXN0ICogMC4yNTtcbiAgICAgIHRoaXMuZ3JzTWFpbldyYXAuc2V0UG9zaXRpb24oZ3JzQmFzZVggLSBkeCwgZ3JzQmFzZVkgLSBkeSk7XG4gICAgICB0aGlzLmdyc1R3aW5XcmFwLnNldFBvc2l0aW9uKGdyc0Jhc2VYICsgZHgsIGdyc0Jhc2VZICsgZHkpO1xuICAgICAgdGhpcy5ncnNNYWluV3JhcC5zZXRTY2FsZShmaW5hbFNjYWxlICogMS4xOCwgZmluYWxTY2FsZSAqIDAuNzgpO1xuICAgICAgdGhpcy5ncnNUd2luV3JhcC5zZXRTY2FsZShmaW5hbFNjYWxlICogMS4wLCBmaW5hbFNjYWxlICogMC42OCk7XG4gICAgICB0aGlzLmdyc01haW4uc2V0Um90YXRpb24odGhpcy5ncnNBbmdsZSk7XG4gICAgICB0aGlzLmdyc1R3aW4uc2V0Um90YXRpb24odGhpcy5ncnNBbmdsZSAqIDEuMTggKyAxLjIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmdyc1R3aW5XcmFwLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5ncnNNYWluV3JhcC5zZXRQb3NpdGlvbihncnNCYXNlWCwgZ3JzQmFzZVkpO1xuICAgICAgdGhpcy5ncnNNYWluV3JhcC5zZXRTY2FsZShmaW5hbFNjYWxlICogMS4yNCwgZmluYWxTY2FsZSAqIDAuOCk7XG4gICAgICB0aGlzLmdyc01haW4uc2V0Um90YXRpb24odGhpcy5ncnNBbmdsZSk7XG4gICAgfVxuXG4gICAgLy8gVGludCBmb3IgZG9ybWFudCB2cyBhY3RpdmUgdnMgc3VyZ2VcbiAgICBpZiAoc25hcC5zdG9ybVN0YXRlID09PSAnZG9ybWFudCcpIHtcbiAgICAgIHRoaXMuZ3JzTWFpbi5zZXRUaW50KDB4OWFhZWMyKTtcbiAgICAgIHRoaXMuZ3JzTWFpbi5zZXRBbHBoYSgwLjcyKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuc3VyZ2VGbGFzaCA+IDAuMSkge1xuICAgICAgdGhpcy5ncnNNYWluLnNldFRpbnQoMHhmZmNmOWUpO1xuICAgICAgdGhpcy5ncnNNYWluLnNldEFscGhhKDEpO1xuICAgICAgdGhpcy5ncnNUd2luLnNldFRpbnQoMHhmZmNmOWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmdyc01haW4uY2xlYXJUaW50KCk7XG4gICAgICB0aGlzLmdyc01haW4uc2V0QWxwaGEoMSk7XG4gICAgICB0aGlzLmdyc1R3aW4uY2xlYXJUaW50KCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzb2Z0IGJhbmQgc2VhbSBhdG1vc3BoZXJpYyBtaXN0ICsgZ2xvd2luZyB3aW5kIHZlY3RvcnNcbiAgICBjb25zdCBnID0gdGhpcy5lcUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFNvZnRlbiBob3Jpem9udGFsIGJhbmQgYm91bmRhcmllcyB3aXRoIGxheWVyZWQgdHJhbnNsdWNlbnQgYXRtb3NwaGVyaWMgaGF6ZVxuICAgIGZvciAobGV0IGIgPSAxOyBiIDwgQkFORFMubGVuZ3RoOyBiKyspIHtcbiAgICAgIGNvbnN0IHNlYW1ZID0gYiAqIGJhbmRIO1xuICAgICAgZy5maWxsU3R5bGUoMHhmNWRmYzAsIDAuMTIpO1xuICAgICAgZy5maWxsUmVjdCgwLCBzZWFtWSAtIDEwLCB3LCAyMCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGQ5OWU3NSwgMC4xNCk7XG4gICAgICBnLmZpbGxSZWN0KDAsIHNlYW1ZIC0gNCwgdywgOCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2hlYXJXb2JibGUgPVxuICAgICAgc25hcC5wYXJhbXMuY29yaW9saXMgPiA3MlxuICAgICAgICA/ICgoc25hcC5wYXJhbXMuY29yaW9saXMgLSA3MikgLyAyOCkgKiAxNFxuICAgICAgICA6IHNuYXAucGFyYW1zLmNvcmlvbGlzIDwgMzZcbiAgICAgICAgICA/ICgoMzYgLSBzbmFwLnBhcmFtcy5jb3Jpb2xpcykgLyAzNikgKiAxMFxuICAgICAgICAgIDogMjtcblxuICAgIGNvbnN0IGNvbHMgPSB3IDwgNjAwID8gNSA6IDg7XG4gICAgY29uc3QgY2VsbFcgPSB3IC8gY29scztcblxuICAgIGZvciAobGV0IGIgPSAwOyBiIDwgQkFORFMubGVuZ3RoOyBiKyspIHtcbiAgICAgIGNvbnN0IGNmZyA9IEJBTkRTW2JdO1xuICAgICAgY29uc3QgeU1pZCA9IChiICsgMC41KSAqIGJhbmRIO1xuICAgICAgY29uc3QgZmxvd1NwZWVkID0gY2ZnLmRpcmVjdGlvbiAqIGNmZy5zcGVlZE11bCAqIGNvcmlvbGlzRmFjdG9yICogNzg7XG4gICAgICBjb25zdCBhcnJvd0xlbiA9IE1hdGgubWluKGNlbGxXICogMC41MiwgMjYgKyBjb3Jpb2xpc0ZhY3RvciAqIDIyKTtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4zNCArIE1hdGgubWluKDAuNDUsIGNvcmlvbGlzRmFjdG9yICogMC4yNSk7XG5cbiAgICAgIGcubGluZVN0eWxlKDIuMiwgY2ZnLnZlY3RvckNvbG9yLCBhbHBoYSk7XG5cbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDw9IGNvbHM7IGMrKykge1xuICAgICAgICBsZXQgeFN0YXJ0ID0gKChjICogY2VsbFcgKyB0aGlzLmZsb3dUaW1lICogZmxvd1NwZWVkKSAlICh3ICsgY2VsbFcpICsgKHcgKyBjZWxsVykpICUgKHcgKyBjZWxsVykgLSBjZWxsVyAqIDAuNTtcbiAgICAgICAgY29uc3QgeVdhdmUgPSBNYXRoLnNpbih0aGlzLmZsb3dUaW1lICogMi40ICsgYyAqIDEuMyArIGIpICogc2hlYXJXb2JibGU7XG4gICAgICAgIGNvbnN0IHkgPSB5TWlkICsgeVdhdmU7XG4gICAgICAgIGNvbnN0IHhFbmQgPSB4U3RhcnQgKyBjZmcuZGlyZWN0aW9uICogYXJyb3dMZW47XG5cbiAgICAgICAgLy8gR2xvdyBzdHJva2VcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oeFN0YXJ0LCB5KTtcbiAgICAgICAgZy5saW5lVG8oeEVuZCwgeSk7XG4gICAgICAgIC8vIEFycm93aGVhZFxuICAgICAgICBjb25zdCBoZWFkID0gNjtcbiAgICAgICAgZy5tb3ZlVG8oeEVuZCwgeSk7XG4gICAgICAgIGcubGluZVRvKHhFbmQgLSBjZmcuZGlyZWN0aW9uICogaGVhZCwgeSAtIGhlYWQgKiAwLjYpO1xuICAgICAgICBnLm1vdmVUbyh4RW5kLCB5KTtcbiAgICAgICAgZy5saW5lVG8oeEVuZCAtIGNmZy5kaXJlY3Rpb24gKiBoZWFkLCB5ICsgaGVhZCAqIDAuNik7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFByZXNzdXJlIFJlYm91bmQgY29tcHJlc3Npb24gd2F2ZSByaW5nXG4gICAgaWYgKHNuYXAucHJlc3N1cmVSZWJvdW5kRmxhc2ggPiAwLjAxKSB7XG4gICAgICBjb25zdCB0ID0gMSAtIHNuYXAucHJlc3N1cmVSZWJvdW5kRmxhc2g7XG4gICAgICBjb25zdCByYWQgPSAoMSAtIHQgKiAwLjcyKSAqIE1hdGgubWluKHcsIGgpICogMC40MjtcbiAgICAgIGcubGluZVN0eWxlKDUsIDB4N2VmMmZmLCBzbmFwLnByZXNzdXJlUmVib3VuZEZsYXNoICogMC44NSk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UoZ3JzQmFzZVgsIGdyc0Jhc2VZLCByYWQgKiAyLjMsIHJhZCAqIDEuNTUpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIHNuYXAucHJlc3N1cmVSZWJvdW5kRmxhc2ggKiAwLjYpO1xuICAgICAgZy5zdHJva2VFbGxpcHNlKGdyc0Jhc2VYLCBncnNCYXNlWSwgcmFkICogMS45LCByYWQgKiAxLjI1KTtcbiAgICB9XG5cbiAgICAvLyBUaGVybWFsIFJlLWlnbml0aW9uIGV4cGFuZGluZyBnb2xkZW4gY29udmVjdGl2ZSBwdWxzZVxuICAgIGlmIChzbmFwLnJlaWduaXRpb25GbGFzaCA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IHQgPSAxIC0gc25hcC5yZWlnbml0aW9uRmxhc2g7XG4gICAgICBjb25zdCByYWQgPSAoMC4xNSArIHQgKiAwLjU1KSAqIE1hdGgubWluKHcsIGgpICogMC41NTtcbiAgICAgIGcubGluZVN0eWxlKDYsIDB4ZmZiMzQ3LCBzbmFwLnJlaWduaXRpb25GbGFzaCAqIDAuOSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShncnNCYXNlWCwgZ3JzQmFzZVksIHJhZCk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGZmZjBiMywgc25hcC5yZWlnbml0aW9uRmxhc2ggKiAwLjc1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGdyc0Jhc2VYLCBncnNCYXNlWSwgcmFkICogMC42NSk7XG4gICAgfVxuXG4gICAgLy8gVGhlcm1hbCBTdXJnZSB3YXJuaW5nIHJpcHBsZVxuICAgIGlmIChzbmFwLnN1cmdlRmxhc2ggPiAwLjAxKSB7XG4gICAgICBjb25zdCB0ID0gMSAtIHNuYXAuc3VyZ2VGbGFzaDtcbiAgICAgIGNvbnN0IHJhZCA9ICgwLjIgKyB0ICogMC42NSkgKiBNYXRoLm1pbih3LCBoKSAqIDAuNTU7XG4gICAgICBnLmxpbmVTdHlsZSg0LCAweGZmNWU0Miwgc25hcC5zdXJnZUZsYXNoICogMC44NSk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UoZ3JzQmFzZVgsIGdyc0Jhc2VZLCByYWQgKiAyLjQsIHJhZCAqIDEuMik7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJhY3RpdmUgdG91Y2ggcmlwcGxlc1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpcHBsZXMpIHtcbiAgICAgIGNvbnN0IHAgPSByLmFnZSAvIHIubWF4QWdlO1xuICAgICAgZy5saW5lU3R5bGUoMiwgci5jb2xvciwgKDEgLSBwKSAqIDAuNyk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShyLngsIHIueSwgMTIgKyBwICogNjgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUG9sYXIoZHQ6IG51bWJlciwgc25hcDogUmV0dXJuVHlwZTxKb3ZpYW5TaW11bGF0aW9uWydnZXRTbmFwc2hvdCddPik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLmxhc3RXO1xuICAgIGNvbnN0IGggPSB0aGlzLmxhc3RIO1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjU0O1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIGgpO1xuXG4gICAgLy8gR2VudGxlIGJhY2tkcm9wIHJvdGF0aW9uXG4gICAgY29uc3Qgc3BpblNwZWVkID0gMC4xNCArIChzbmFwLnBhcmFtcy5jb3Jpb2xpcyAvIDEwMCkgKiAwLjM2O1xuICAgIHRoaXMucG9sYXJBbmdsZSArPSBkdCAqIHNwaW5TcGVlZDtcbiAgICB0aGlzLnBvbGFyQmFja2Ryb3Auc2V0Um90YXRpb24odGhpcy5wb2xhckFuZ2xlICogMC4zNSk7XG5cbiAgICAvLyBDZW50cmFsIHBvbGFyIGN5Y2xvbmVcbiAgICBjb25zdCBjeWNsb25lU2NhbGUgPSBNYXRoLm1heCgwLjEzLCBNYXRoLm1pbigwLjI1LCAobWluRGltICogMC4xNykgLyA1MTIpKTtcbiAgICB0aGlzLnBvbGFyQ2VudGVyLnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgdGhpcy5wb2xhckNlbnRlci5zZXRTY2FsZShjeWNsb25lU2NhbGUgKiAxLjE1KTtcbiAgICB0aGlzLnBvbGFyQ2VudGVyLnNldFJvdGF0aW9uKHRoaXMucG9sYXJBbmdsZSAqIDIuMik7XG5cbiAgICAvLyA4IG91dGVyIGN5Y2xvbmVzIGFycmFuZ2VkIGluIGEgZ2VvbWV0cmljIG9jdGFnb25cbiAgICBjb25zdCBiYXNlUmFkaXVzID0gTWF0aC5taW4odywgaCkgKiAwLjIwNTtcbiAgICBjb25zdCBkcmlmdCA9IHNuYXAucG9sYXJEcmlmdDtcbiAgICBjb25zdCBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICBjb25zdCBiYXNlVGhldGEgPSAoaSAvIDgpICogTWF0aC5QSSAqIDIgKyB0aGlzLnBvbGFyQW5nbGUgKiAwLjU1O1xuICAgICAgY29uc3QgYW5nbGVKaXR0ZXIgPSBNYXRoLnNpbih0aGlzLmZsb3dUaW1lICogMS4zICsgaSAqIDIuMSkgKiBkcmlmdCAqIDAuMzI7XG4gICAgICBjb25zdCByYWRKaXR0ZXIgPSAoTWF0aC5jb3ModGhpcy5mbG93VGltZSAqIDEuMSArIGkgKiAxLjcpICogMC4zICsgMC4xOCkgKiBkcmlmdCAqIGJhc2VSYWRpdXM7XG4gICAgICBjb25zdCByID0gYmFzZVJhZGl1cyArIHJhZEppdHRlcjtcbiAgICAgIGNvbnN0IHRoZXRhID0gYmFzZVRoZXRhICsgYW5nbGVKaXR0ZXI7XG4gICAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyh0aGV0YSkgKiByO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4odGhldGEpICogcjtcbiAgICAgIHB0cy5wdXNoKHsgeCwgeSB9KTtcblxuICAgICAgY29uc3QgY3ljID0gdGhpcy5wb2xhck91dGVyW2ldO1xuICAgICAgY3ljLnNldFBvc2l0aW9uKHgsIHkpO1xuICAgICAgY3ljLnNldFNjYWxlKGN5Y2xvbmVTY2FsZSAqIDAuOTQpO1xuICAgICAgY3ljLnNldFJvdGF0aW9uKHRoaXMucG9sYXJBbmdsZSAqIDIuNSArIGkgKiAwLjgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgZ2xvd2luZyBnZW9tZXRyaWMgb2N0YWdvbiArIHN3aXJsaW5nIHBvbGFyIHdpbmQgdmVjdG9yc1xuICAgIGNvbnN0IGcgPSB0aGlzLnBvbGFyR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgb2N0Q29sb3IgPSBkcmlmdCA8IDAuMjUgPyAweDdlZjJmZiA6IGRyaWZ0IDwgMC41NSA/IDB4ZmZjZjcwIDogMHhmZjZlNmU7XG4gICAgY29uc3Qgb2N0QWxwaGEgPSBNYXRoLm1heCgwLjIyLCAwLjcyIC0gZHJpZnQgKiAwLjM1KTtcblxuICAgIC8vIENvbm5lY3QgdGhlIDggb3V0ZXIgY3ljbG9uZXMgaW4gYW4gb2N0YWdvblxuICAgIGcubGluZVN0eWxlKDIuMiwgb2N0Q29sb3IsIG9jdEFscGhhKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gcHRzW2ldO1xuICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHAueCwgcC55KTtcbiAgICAgIGVsc2UgZy5saW5lVG8ocC54LCBwLnkpO1xuICAgIH1cbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gUmFkaWFsIGxvY2tzdGVwIHNwb2tlcyBmcm9tIGNlbnRyYWwgY3ljbG9uZVxuICAgIGcubGluZVN0eWxlKDEuMiwgb2N0Q29sb3IsIG9jdEFscGhhICogMC40NSk7XG4gICAgZm9yIChjb25zdCBwIG9mIHB0cykge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKGN4LCBjeSk7XG4gICAgICBnLmxpbmVUbyhwLngsIHAueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBjaXJjdWxhciB3aW5kLXZlY3RvciBhcmNzIGFyb3VuZCB0aGUgb3V0ZXIgb2N0YWdvbiByaW5nXG4gICAgY29uc3QgcmluZ1IgPSBiYXNlUmFkaXVzICogMS4zNjtcbiAgICBjb25zdCBhcmNDb3VudCA9IDEyO1xuICAgIGcubGluZVN0eWxlKDIuMiwgMHhiOGY4ZmYsIDAuNSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhcmNDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhMCA9IChpIC8gYXJjQ291bnQpICogTWF0aC5QSSAqIDIgKyB0aGlzLmZsb3dUaW1lICogKDAuNCArIHNwaW5TcGVlZCk7XG4gICAgICBjb25zdCBhMSA9IGEwICsgMC4yNjtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyhjeCwgY3ksIHJpbmdSLCBhMCwgYTEsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgLy8gU21hbGwgdGFuZ2VudCBhcnJvd2hlYWRcbiAgICAgIGNvbnN0IGF4ID0gY3ggKyBNYXRoLmNvcyhhMSkgKiByaW5nUjtcbiAgICAgIGNvbnN0IGF5ID0gY3kgKyBNYXRoLnNpbihhMSkgKiByaW5nUjtcbiAgICAgIGNvbnN0IHR4ID0gLU1hdGguc2luKGExKTtcbiAgICAgIGNvbnN0IHR5ID0gTWF0aC5jb3MoYTEpO1xuICAgICAgY29uc3QgbnggPSBNYXRoLmNvcyhhMSk7XG4gICAgICBjb25zdCBueSA9IE1hdGguc2luKGExKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhheCwgYXkpO1xuICAgICAgZy5saW5lVG8oYXggLSB0eCAqIDYgKyBueCAqIDQsIGF5IC0gdHkgKiA2ICsgbnkgKiA0KTtcbiAgICAgIGcubW92ZVRvKGF4LCBheSk7XG4gICAgICBnLmxpbmVUbyhheCAtIHR4ICogNiAtIG54ICogNCwgYXkgLSB0eSAqIDYgLSBueSAqIDQpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJhY3RpdmUgdG91Y2ggcmlwcGxlc1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpcHBsZXMpIHtcbiAgICAgIGNvbnN0IHAgPSByLmFnZSAvIHIubWF4QWdlO1xuICAgICAgZy5saW5lU3R5bGUoMiwgci5jb2xvciwgKDEgLSBwKSAqIDAuNyk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShyLngsIHIueSwgMTIgKyBwICogNjgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgRXhwbGFuYXRpb25Db250ZW50LCBNaXNzaW9uU2NlbmFyaW8sIFR1dG9yaWFsU3RlcCwgVm9jYWJFbnRyeSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVk9DQUJVTEFSWTogUmVjb3JkPHN0cmluZywgVm9jYWJFbnRyeT4gPSB7XG4gIGNvcmlvbGlzOiB7XG4gICAgaWQ6ICdjb3Jpb2xpcycsXG4gICAgdGVybTogJ0NvcmlvbGlzIEVmZmVjdCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdCZWNhdXNlIEp1cGl0ZXIgc3BpbnMgc3VwZXIgZmFzdCAob25lIGZ1bGwgZGF5IHRha2VzIHVuZGVyIDEwIGhvdXJzISksIG1vdmluZyB3aW5kcyBnZXQgZGVmbGVjdGVkIHNpZGV3YXlzLiBUaGlzIHN0cmV0Y2hlcyBjbG91ZHMgaW50byBjcmlzcCBob3Jpem9udGFsIGpldCBzdHJlYW1zIGFuZCBsb2NrcyBwb2xhciBzdG9ybXMgaW50byBnZW9tZXRyaWMgcGF0dGVybnMuJyxcbiAgICBmYWN0OiAnUmVhbCBKdXBpdGVyIEZhY3Q6IEp1cGl0ZXIgaXMgdGhlIGZhc3Rlc3Qtc3Bpbm5pbmcgcGxhbmV0IGluIG91ciBzb2xhciBzeXN0ZW0sIHJvdGF0aW5nIGF0IG92ZXIgNDUsMDAwIGttL2ggYXQgaXRzIGVxdWF0b3IhJ1xuICB9LFxuICBhbnRpY3ljbG9uZToge1xuICAgIGlkOiAnYW50aWN5Y2xvbmUnLFxuICAgIHRlcm06ICdBbnRpY3ljbG9uZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGdpYW50IGhpZ2gtcHJlc3N1cmUgc3Rvcm0gdGhhdCBzcGlucyBvdXR3YXJkIGFuZCBjb3VudGVyY2xvY2t3aXNlIGluIEp1cGl0ZXJcXCdzIHNvdXRoZXJuIGhlbWlzcGhlcmUuIFRoZSBHcmVhdCBSZWQgU3BvdCBpcyB0aGUgbGFyZ2VzdCBhbnRpY3ljbG9uZSBpbiBvdXIgc29sYXIgc3lzdGVtIScsXG4gICAgZmFjdDogJ1JlYWwgSnVwaXRlciBGYWN0OiBUaGUgR3JlYXQgUmVkIFNwb3QgaXMgd2lkZXIgdGhhbiBwbGFuZXQgRWFydGggYW5kIGhhcyBiZWVuIHJhZ2luZyBmb3IgYXQgbGVhc3QgMzUwIHllYXJzLidcbiAgfSxcbiAgamV0X3N0cmVhbToge1xuICAgIGlkOiAnamV0X3N0cmVhbScsXG4gICAgdGVybTogJ0pldCBTdHJlYW0nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnRmFzdCByaXZlcnMgb2Ygd2luZCBibG93aW5nIGhvcml6b250YWxseSBhcm91bmQgYSBwbGFuZXQuIE9uIEp1cGl0ZXIsIGJyaWdodCBjcmVhbSBcIlpvbmVzXCIgYmxvdyBlYXN0d2FyZCB3aGlsZSBkYXJrZXIgcnVzdCBcIkJlbHRzXCIgYmxvdyB3ZXN0d2FyZCwgdHJhcHBpbmcgc3Rvcm1zIGJldHdlZW4gdGhlbSBsaWtlIGdlYXJzLicsXG4gICAgZmFjdDogJ1JlYWwgSnVwaXRlciBGYWN0OiBOQVNBXFwncyBKdW5vIHNwYWNlY3JhZnQgZGlzY292ZXJlZCBKdXBpdGVyXFwncyBqZXQgc3RyZWFtcyBwbHVuZ2Ugcm91Z2hseSAzLDAwMCBraWxvbWV0ZXJzIGRlZXAgaW50byB0aGUgcGxhbmV0ISdcbiAgfSxcbiAgdXB3ZWxsaW5nOiB7XG4gICAgaWQ6ICd1cHdlbGxpbmcnLFxuICAgIHRlcm06ICdJbnRlcm5hbCBIZWF0IFVwd2VsbGluZycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdXYXJtIGdhcyByaXNpbmcgZnJvbSBkZWVwIGluc2lkZSBKdXBpdGVyIHRvd2FyZCB0aGUgY29sZCBjbG91ZCB0b3BzLiBKdXBpdGVyIHJhZGlhdGVzIG1vcmUgaGVhdCBmcm9tIGl0cyBpbnRlcmlvciB0aGFuIGl0IGdldHMgZnJvbSB0aGUgU3VuLCBwb3dlcmluZyBzdG9ybXMgYW5kIGNvbnZlY3Rpb24uJyxcbiAgICBmYWN0OiAnUmVhbCBKdXBpdGVyIEZhY3Q6IERlZXAgaW50ZXJpb3IgaGVhdCBkcml2ZXMgZ2lhbnQgYW1tb25pYSB0aHVuZGVyc3Rvcm1zIGFuZCBrZWVwcyB2b3J0aWNlcyBzcGlubmluZyB3aXRob3V0IGFueSBzb2xpZCBncm91bmQgYmVsb3cuJ1xuICB9LFxuICBhbW1vbmlhX2Nsb3Vkczoge1xuICAgIGlkOiAnYW1tb25pYV9jbG91ZHMnLFxuICAgIHRlcm06ICdBbW1vbmlhIENsb3VkcycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgY2hpbGx5LCBjb2xvcmZ1bCB1cHBlciBjbG91ZCBkZWNrIG9mIEp1cGl0ZXIgbWFkZSBvZiBmcm96ZW4gYW1tb25pYSBjcnlzdGFscy4gQ2hhbmdpbmcgY2xvdWQgYWx0aXR1ZGUgc2hpZnRzIGF0bW9zcGhlcmljIHByZXNzdXJlLCBjcmVhdGluZyB3YXZlcyB0aGF0IGNhbiBzcXVlZXplIG9yIGNvbXByZXNzIHN0b3Jtcy4nLFxuICAgIGZhY3Q6ICdSZWFsIEp1cGl0ZXIgRmFjdDogU3VubGlnaHQgcmVhY3RzIHdpdGggcmlzaW5nIGFtbW9uaWEgYW5kIHRyYWNlIGNoZW1pY2FscyB0byBwYWludCBKdXBpdGVyXFwncyBjcmVhbSwgb2NocmUsIGFuZCBydXN0IGNvbG9ycy4nXG4gIH0sXG4gIHBvbGFyX3BvbHlnb246IHtcbiAgICBpZDogJ3BvbGFyX3BvbHlnb24nLFxuICAgIHRlcm06ICdQb2xhciBDeWNsb25lIFBvbHlnb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBnZW9tZXRyaWMgcmluZyBvZiBzdG9ybXMgc3Bpbm5pbmcgaW4gbG9ja3N0ZXAgYXJvdW5kIGEgcGxhbmV0XFwncyBwb2xlLiBBdCBKdXBpdGVyXFwncyBOb3J0aCBQb2xlLCBlaWdodCBjeWNsb25lcyBmb3JtIGEgcmVtYXJrYWJseSBzdGFibGUgb2N0YWdvbiBhcm91bmQgb25lIGNlbnRyYWwgY3ljbG9uZSEnLFxuICAgIGZhY3Q6ICdSZWFsIEp1cGl0ZXIgRmFjdDogTkFTQVxcJ3MgSnVubyBwcm9iZSBmaXJzdCBwaG90b2dyYXBoZWQgdGhpcyBnaWFudCBwb2xhciBvY3RhZ29uIGluIDIwMTdcdTIwMTRhbmQgdGhlIFNvdXRoIFBvbGUgaGFzIGEgcGVudGFnb24gb2YgZml2ZSBjeWNsb25lcyEnXG4gIH0sXG4gIHByZXNzdXJlX3JlYm91bmQ6IHtcbiAgICBpZDogJ3ByZXNzdXJlX3JlYm91bmQnLFxuICAgIHRlcm06ICdQcmVzc3VyZSBSZWJvdW5kJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0Egc3VkZGVuIGF0bW9zcGhlcmljIGNvbXByZXNzaW9uIHdhdmUgY2F1c2VkIGJ5IHJhcGlkbHkgc2hpZnRpbmcgY2xvdWQtZGVjayBhbHRpdHVkZS4gTWV0ZW9yb2xvZ2lzdHMgY2FuIHVzZSB0aGlzIHByZXNzdXJlIHdhdmUgdG8gc3F1ZWV6ZSBzcGxpdCB0d2luIHZvcnRleGVzIGJhY2sgaW50byBvbmUgc3Rvcm0uJyxcbiAgICBmYWN0OiAnUmVhbCBKdXBpdGVyIEZhY3Q6IFdhdGNoIG91dCEgT3Zlci1jb21wcmVzc2luZyBhIHN0b3JtIHdpdGggdG9vIG11Y2ggcHJlc3N1cmUgY2FuIHNocmluayBpdCBpbnRvIGEgZG9ybWFudCBleWUuJ1xuICB9LFxuICB2b3J0ZXhfY29sbGFwc2U6IHtcbiAgICBpZDogJ3ZvcnRleF9jb2xsYXBzZScsXG4gICAgdGVybTogJ1ZvcnRleCBDb2xsYXBzZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIGEgc3Rvcm0gaXMgc3F1ZWV6ZWQgdG9vIGhhcmQgYnkgaGlnaCBwcmVzc3VyZSBvciBzdGFydmVkIG9mIHJpc2luZyBoZWF0LCBpdHMgc3dpcmxpbmcgd2luZHMgc3RhbGwgYW5kIHNocmluayBpbnRvIGEgc21hbGwgZG9ybWFudCBleWUgdW50aWwgZGVlcCBoZWF0IHVwd2VsbGluZyByZXN0YXJ0cyBpdC4nLFxuICAgIGZhY3Q6ICdSZWFsIEp1cGl0ZXIgRmFjdDogQXN0cm9ub21lcnMgaGF2ZSB3YXRjaGVkIHRoZSBHcmVhdCBSZWQgU3BvdCBzbG93bHkgc2hyaW5rIG92ZXIgdGhlIHBhc3QgY2VudHVyeSwgbWFraW5nIGl0cyBlbmVyZ3kgYmFsYW5jZSBhIGhvdCByZXNlYXJjaCBteXN0ZXJ5LidcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IEVYUExBTkFUSU9OUzogUmVjb3JkPEV4cGxhbmF0aW9uQ29udGVudFsnaWQnXSwgRXhwbGFuYXRpb25Db250ZW50PiA9IHtcbiAgcG9sYXJfb2N0YWdvbjoge1xuICAgIGlkOiAncG9sYXJfb2N0YWdvbicsXG4gICAgdGFnOiAnTkVXIFZJRVcgVU5MT0NLRUQgXHUyMDIyIEpVTk8gUE9MQVIgRkxZQlknLFxuICAgIHRpdGxlOiAnSnVwaXRlclxcJ3MgUG9sYXIgQ3ljbG9uZSBPY3RhZ29uJyxcbiAgICBib2R5OiAnV2VsY29tZSB0byBKdXBpdGVyXFwncyBOb3J0aCBQb2xlISBVbmxpa2UgRWFydGhcXCdzIHBvbGFyIHZvcnRleCwgSnVwaXRlciBob3N0cyBhIGdlb21ldHJpYyBvY3RhZ29uIG9mIGVpZ2h0IEVhcnRoLXNpemVkIGN5Y2xvbmVzIHNwaW5uaW5nIGluIGxvY2tzdGVwIGFyb3VuZCBvbmUgY2VudHJhbCBjeWNsb25lLicsXG4gICAgYWN0aW9uVGlwOiAnSG93IHRvIHN0YWJpbGl6ZSBpdDogS2VlcCBDb3Jpb2xpcyBTcGluIGluIHRoZSBncmVlbiB6b25lICg0Mlx1MjAxMzY4JSkuIElmIHNwaW4gZHJvcHMgdG9vIGxvdywgdGhlIG9jdGFnb24gZHJpZnRzIGFwYXJ0IScsXG4gICAgZmFjdDogJ1JlYWwgU2NpZW5jZTogTkFTQVxcJ3MgSnVubyBzcGFjZWNyYWZ0IHVzZXMgaW5mcmFyZWQgY2FtZXJhcyAoSklSQU0pIHRvIHBlZXIgdGhyb3VnaCB0aGUgcG9sYXIgdHdpbGlnaHQgYW5kIHRyYWNrIGhvdyB0aGVzZSBlaWdodCBjeWNsb25lcyByZXBlbCBlYWNoIG90aGVyIGludG8gYSBjcmlzcCBwb2x5Z29uLidcbiAgfSxcbiAgdGhlcm1hbF9zdXJnZToge1xuICAgIGlkOiAndGhlcm1hbF9zdXJnZScsXG4gICAgdGFnOiAnV0VBVEhFUiBFVkVOVCBcdTIwMjIgVEhFUk1BTCBTVVJHRScsXG4gICAgdGl0bGU6ICdHcmVhdCBSZWQgU3BvdCBTcGxpdCBpbnRvIFR3aW4gVm9ydGV4ZXMhJyxcbiAgICBib2R5OiAnQSBzdWRkZW4gc3VyZ2Ugb2YgZGVlcCBpbnRlcm5hbCBoZWF0IGp1c3QgcmlwcGxlZCB0aHJvdWdoIHRoZSBTb3V0aCBFcXVhdG9yaWFsIEJlbHQsIHNoZWFyaW5nIHRoZSBHcmVhdCBSZWQgU3BvdCBpbnRvIHR3byBzZXBhcmF0ZSBzd2lybGluZyB2b3J0ZXhlcyEnLFxuICAgIGFjdGlvblRpcDogJ0hvdyB0byBtZXJnZSB0aGVtOiBSYXBpZGx5IHNsaWRlIHRoZSBBbW1vbmlhIEFsdGl0dWRlIGNvbnRyb2wgdXAgb3IgZG93biB0byB0cmlnZ2VyIGEgUHJlc3N1cmUgUmVib3VuZCB3YXZlIHRoYXQgc3F1ZWV6ZXMgdGhlIHR3aW5zIGJhY2sgdG9nZXRoZXIhJyxcbiAgICBmYWN0OiAnUmVhbCBTY2llbmNlOiBHaWFudCBhbnRpY3ljbG9uZXMgb24gZ2FzIGdpYW50cyBjYW4gYWJzb3JiIHNtYWxsZXIgc3Rvcm1zXHUyMDE0b3Igc2hlZCBmbGFraW5nIHZvcnRpY2VzXHUyMDE0d2hlbiBkZWVwIHRoZXJtYWwgd2F2ZXMgZGlzdHVyYiB0aGVpciBzdXJyb3VuZGluZyBqZXQgc3RyZWFtcy4nXG4gIH0sXG4gIHZvcnRleF9jb2xsYXBzZToge1xuICAgIGlkOiAndm9ydGV4X2NvbGxhcHNlJyxcbiAgICB0YWc6ICdXRUFUSEVSIEVWRU5UIFx1MjAyMiBWT1JURVggQ09MTEFQU0UnLFxuICAgIHRpdGxlOiAnU3Rvcm0gQ29sbGFwc2VkIGludG8gYSBEb3JtYW50IEV5ZSEnLFxuICAgIGJvZHk6ICdFeGNlc3MgcHJlc3N1cmUgb3IgbG93IGludGVybmFsIGhlYXQgY2hva2VkIHRoZSBHcmVhdCBSZWQgU3BvdFxcJ3Mgd2luZCBjaXJjdWxhdGlvbiwgc2hyaW5raW5nIGl0IGludG8gYSBxdWlldCwgcGFsZSBkb3JtYW50IGV5ZS4nLFxuICAgIGFjdGlvblRpcDogJ0hvdyB0byByZXN0YXJ0IGl0OiBQcmVzcyB0aGUgXHUyNkExIFRoZXJtYWwgUmUtaWduaXRpb24gYnV0dG9uIHRvIHNlbmQgYSBkZWVwIGNvbnZlY3RpdmUgaGVhdCBwdWxzZSB1cCBmcm9tIEp1cGl0ZXJcXCdzIGludGVyaW9yLCBhbmQga2VlcCBIZWF0IFVwd2VsbGluZyBiYWxhbmNlZCEnLFxuICAgIGZhY3Q6ICdSZWFsIFNjaWVuY2U6IFdpdGhvdXQgcmlzaW5nIHdhcm0gZ2FzIChjb252ZWN0aW9uKSB0byByZXBsYWNlIGVuZXJneSBsb3N0IHRvIGZyaWN0aW9uIGFuZCB0dXJidWxlbmNlLCBldmVuIGEgcGxhbmV0LXNpemVkIHN0b3JtIHNsb3dseSB3aW5kcyBkb3duLidcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAnd2VsY29tZScsXG4gICAgdGl0bGU6ICdXZWxjb21lLCBHYXMtR2lhbnQgTWV0ZW9yb2xvZ2lzdCEnLFxuICAgIGJvZHk6ICdZb3UgYXJlIG9ic2VydmluZyBKdXBpdGVyXFwncyBzd2lybGluZyBhdG1vc3BoZXJlLiBCcmlnaHQgY3JlYW0gWm9uZXMgYmxvdyBlYXN0IHdoaWxlIHJ1c3QgQmVsdHMgYmxvdyB3ZXN0LCB0cmFwcGluZyB0aGUgR3JlYXQgUmVkIFNwb3QgYW50aWN5Y2xvbmUgYmV0d2VlbiB0aGVtLicsXG4gICAgdGFza1RleHQ6ICdHb2FsOiBMZWFybiB0aGUgMyBhdG1vc3BoZXJpYyBjb250cm9scyB0byBrZWVwIEp1cGl0ZXJcXCdzIHdlYXRoZXIgYmFsYW5jZWQuJyxcbiAgICBpc0NvbXBsZXRlOiAoKSA9PiB0cnVlXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvcmlvbGlzJyxcbiAgICB0aXRsZTogJzEuIFR1bmUgQ29yaW9saXMgU3BpbicsXG4gICAgYm9keTogJ0p1cGl0ZXIgc3BpbnMgb25jZSBldmVyeSB+MTAgaG91cnMhIENvcmlvbGlzIFNwaW4gY3JlYXRlcyB0aGUgY291bnRlci1mbG93aW5nIGpldCBzdHJlYW1zLiBUb28gbG93IGJsdXJzIHRoZSBiYW5kczsgdG9vIGhpZ2ggY3JlYXRlcyB3aWxkIHNoZWFyLicsXG4gICAgdGFza1RleHQ6ICdUcnkgbW92aW5nIHRoZSBDb3Jpb2xpcyBTcGluIHNsaWRlciBpbnRvIHRoZSBncmVlbiB6b25lICg0Mlx1MjAxMzY4JSkuJyxcbiAgICBoaWdobGlnaHRDb250cm9sOiAnY29yaW9saXMnLFxuICAgIGlzQ29tcGxldGU6IChjdHgpID0+IGN0eC5jb3Jpb2xpc01vdmVkICYmIGN0eC5wYXJhbXMuY29yaW9saXMgPj0gNDIgJiYgY3R4LnBhcmFtcy5jb3Jpb2xpcyA8PSA2OFxuICB9LFxuICB7XG4gICAgaWQ6ICdoZWF0JyxcbiAgICB0aXRsZTogJzIuIEJhbGFuY2UgSGVhdCBVcHdlbGxpbmcnLFxuICAgIGJvZHk6ICdXYXJtIGdhcyByaXNpbmcgZnJvbSBkZWVwIGluc2lkZSBKdXBpdGVyIGZ1ZWxzIHRoZSBHcmVhdCBSZWQgU3BvdC4gVG9vIGxpdHRsZSBzdGFydmVzIHRoZSBzdG9ybTsgdG9vIG11Y2ggdHJpZ2dlcnMgY2hhb3RpYyBUaGVybWFsIFN1cmdlcy4nLFxuICAgIHRhc2tUZXh0OiAnQWRqdXN0IEhlYXQgVXB3ZWxsaW5nIGludG8gdGhlIGdyZWVuIHpvbmUgKDQyXHUyMDEzNjglKS4nLFxuICAgIGhpZ2hsaWdodENvbnRyb2w6ICdoZWF0JyxcbiAgICBpc0NvbXBsZXRlOiAoY3R4KSA9PiBjdHguaGVhdE1vdmVkICYmIGN0eC5wYXJhbXMuaGVhdFVwd2VsbGluZyA+PSA0MiAmJiBjdHgucGFyYW1zLmhlYXRVcHdlbGxpbmcgPD0gNjhcbiAgfSxcbiAge1xuICAgIGlkOiAnYWx0aXR1ZGUnLFxuICAgIHRpdGxlOiAnMy4gQW1tb25pYS1DbG91ZCBBbHRpdHVkZScsXG4gICAgYm9keTogJ1RoaXMgY29udHJvbHMgdGhlIGhlaWdodCBhbmQgcHJlc3N1cmUgb2YgSnVwaXRlclxcJ3MgZnJvemVuIGFtbW9uaWEgY2xvdWQgZGVjay4gUmFwaWRseSBzaGlmdGluZyBpdCB0cmlnZ2VycyBhIFByZXNzdXJlIFJlYm91bmQgd2F2ZSAoZ3JlYXQgZm9yIHNxdWVlemluZyBzcGxpdCBzdG9ybXMgdG9nZXRoZXIhKS4nLFxuICAgIHRhc2tUZXh0OiAnTW92ZSBBbW1vbmlhIEFsdGl0dWRlIGludG8gdGhlIGdyZWVuIHpvbmUgKDM4XHUyMDEzNjYlKS4nLFxuICAgIGhpZ2hsaWdodENvbnRyb2w6ICdhbHRpdHVkZScsXG4gICAgaXNDb21wbGV0ZTogKGN0eCkgPT4gY3R4LmFsdGl0dWRlTW92ZWQgJiYgY3R4LnBhcmFtcy5jbG91ZEFsdGl0dWRlID49IDM4ICYmIGN0eC5wYXJhbXMuY2xvdWRBbHRpdHVkZSA8PSA2NlxuICB9LFxuICB7XG4gICAgaWQ6ICdwb2xhcicsXG4gICAgdGl0bGU6ICc0LiBJbnNwZWN0IHRoZSBQb2xhciBPY3RhZ29uJyxcbiAgICBib2R5OiAnSnVwaXRlclxcJ3MgTm9ydGggUG9sZSBoYXMgYSBnZW9tZXRyaWMgb2N0YWdvbiBvZiA4IGN5Y2xvbmVzIHNwaW5uaW5nIGluIGxvY2tzdGVwISBVc2UgdGhlIFZpZXcgU3dpdGNoZXIgYXQgdGhlIHRvcCB0byBpbnNwZWN0IGJvdGggdmlld3MgYW55dGltZS4nLFxuICAgIHRhc2tUZXh0OiAnQ2xpY2sgXCJQb2xhciBPY3RhZ29uXCIgaW4gdGhlIHRvcCBWaWV3IFN3aXRjaGVyLicsXG4gICAgaGlnaGxpZ2h0Q29udHJvbDogJ3ZpZXcnLFxuICAgIGlzQ29tcGxldGU6IChjdHgpID0+IGN0eC5wb2xhclZpc2l0ZWRcbiAgfSxcbiAge1xuICAgIGlkOiAncmVhZHknLFxuICAgIHRpdGxlOiAnUmVhZHkgZm9yIE1pc3Npb24gMSEnLFxuICAgIGJvZHk6ICdUYXAgYW55IFwiP1wiIGJhZGdlIGFueXRpbWUgZm9yIEtcdTIwMTMxMiB2b2NhYnVsYXJ5IGRlZmluaXRpb25zLiBXYXRjaCB0aGUgdG9wIFZpZXcgU3dpdGNoZXIgZm9yIHJlZCBcIiFcIiBhbGVydHMgaWYgd2VhdGhlciBzaGlmdHMgaW4gdGhlIG90aGVyIHZpZXcuJyxcbiAgICB0YXNrVGV4dDogJ0NsaWNrIFwiU3RhcnQgTWlzc2lvbiAxXCIgdG8gYmVnaW4geW91ciBwbGFuZXRhcnkgd2VhdGhlciByZXNlYXJjaCEnLFxuICAgIGlzQ29tcGxldGU6ICgpID0+IHRydWVcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBNaXNzaW9uU2NlbmFyaW9bXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnSmV0LVN0cmVhbSBDYWxpYnJhdGlvbicsXG4gICAgc2hvcnREZXNjOiAnS2VlcCBTdGFiaWxpdHkgXHUyMjY1IDc1JSBmb3IgMTBzJyxcbiAgICB0YXJnZXRTdGFiaWxpdHk6IDc1LFxuICAgIGhvbGREdXJhdGlvbjogMTAsXG4gICAgZW5hYmxlUmFuZG9tRXZlbnRzOiBmYWxzZSxcbiAgICBjb21wbGV0ZUJvZHk6ICdPdXRzdGFuZGluZyBjYWxpYnJhdGlvbiEgWW91ciBiYWxhbmNlZCBDb3Jpb2xpcyBzcGluIGFuZCBoZWF0IHVwd2VsbGluZyBsb2NrZWQgSnVwaXRlclxcJ3MgYWx0ZXJuYXRpbmcgY3JlYW0gem9uZXMgYW5kIHJ1c3QgYmVsdHMgaW50byBzbW9vdGggY291bnRlci1mbG93aW5nIGpldCBzdHJlYW1zLicsXG4gICAgY29tcGxldGVGYWN0OiAnSnVubyBNaXNzaW9uIE5vdGU6IENvdW50ZXItZmxvd2luZyBqZXQgc3RyZWFtcyBhY3QgbGlrZSBwbGFuZXRhcnkgY29udmV5b3IgYmVsdHMsIGtlZXBpbmcgdGhlIEdyZWF0IFJlZCBTcG90IHRyYXBwZWQgYXQgMjJcdTAwQjAgU291dGggbGF0aXR1ZGUuJ1xuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdQb2xhciBMb2Nrc3RlcCcsXG4gICAgc2hvcnREZXNjOiAnSW5zcGVjdCBQb2xhciBWaWV3ICYgaG9sZCBTdGFiaWxpdHkgXHUyMjY1IDc4JSBmb3IgMTJzJyxcbiAgICB0YXJnZXRTdGFiaWxpdHk6IDc4LFxuICAgIGhvbGREdXJhdGlvbjogMTIsXG4gICAgcmVxdWlyZVBvbGFyVmlzaXQ6IHRydWUsXG4gICAgZW5hYmxlUmFuZG9tRXZlbnRzOiBmYWxzZSxcbiAgICBjb21wbGV0ZUJvZHk6ICdCZWF1dGlmdWwgZ2VvbWV0cmljIHN5bW1ldHJ5ISBBbGwgZWlnaHQgY2lyY3VtcG9sYXIgY3ljbG9uZXMgYXJlIHJvdGF0aW5nIGluIHN0ZWFkeSBvY3RhZ29uYWwgbG9ja3N0ZXAgYXJvdW5kIEp1cGl0ZXJcXCdzIE5vcnRoIFBvbGUuJyxcbiAgICBjb21wbGV0ZUZhY3Q6ICdKdW5vIE1pc3Npb24gTm90ZTogVGhlIDggcG9sYXIgY3ljbG9uZXMgc3RheSBzcGFjZWQgYXBhcnQgYmVjYXVzZSBlYWNoIGN5Y2xvbmVcXCdzIG91dGVyIHdpbmQgcmluZyBwdXNoZXMgZ2VudGx5IGFnYWluc3QgaXRzIG5laWdoYm9ycy4nXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ1RoZXJtYWwgU3VyZ2UgUmVjb3ZlcnknLFxuICAgIHNob3J0RGVzYzogJ01lcmdlIHNwbGl0IHR3aW5zIHdpdGggUHJlc3N1cmUgUmVib3VuZCwgaG9sZCBcdTIyNjUgNzUlICgxMnMpJyxcbiAgICB0YXJnZXRTdGFiaWxpdHk6IDc1LFxuICAgIGhvbGREdXJhdGlvbjogMTIsXG4gICAgc2NyaXB0ZWRTdXJnZUF0OiAyLjIsXG4gICAgZW5hYmxlUmFuZG9tRXZlbnRzOiBmYWxzZSxcbiAgICBjb21wbGV0ZUJvZHk6ICdJbmNyZWRpYmxlIG1ldGVvcm9sb2dpY2FsIHJlZmxleCEgWW91ciByYXBpZCBBbW1vbmlhLUNsb3VkIEFsdGl0dWRlIHNoaWZ0IGdlbmVyYXRlZCBhIFByZXNzdXJlIFJlYm91bmQgd2F2ZSB0aGF0IHNxdWVlemVkIHRoZSB0d2luIHZvcnRleGVzIGJhY2sgaW50byBvbmUgdW5pZmllZCBHcmVhdCBSZWQgU3BvdC4nLFxuICAgIGNvbXBsZXRlRmFjdDogJ0p1bm8gTWlzc2lvbiBOb3RlOiBQcmVzc3VyZSB3YXZlcyAoUm9zc2J5IGFuZCBncmF2aXR5IHdhdmVzKSB0cmF2ZWwgYWNyb3NzIEp1cGl0ZXJcXCdzIGNsb3VkIGRlY2tzIGFuZCByZXNoYXBlIHN0b3JtcyBpbiByZWFsIHRpbWUuJ1xuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdEb3JtYW50IEV5ZSBSZS1pZ25pdGlvbicsXG4gICAgc2hvcnREZXNjOiAnVXNlIFRoZXJtYWwgUmUtaWduaXRpb24gb24gY29sbGFwc2VkIGV5ZSwgaG9sZCBcdTIyNjUgNzglICgxNHMpJyxcbiAgICB0YXJnZXRTdGFiaWxpdHk6IDc4LFxuICAgIGhvbGREdXJhdGlvbjogMTQsXG4gICAgc2NyaXB0ZWRDb2xsYXBzZUF0OiAyLjIsXG4gICAgZW5hYmxlUmFuZG9tRXZlbnRzOiBmYWxzZSxcbiAgICBjb21wbGV0ZUJvZHk6ICdTdG9ybSByZXN0b3JlZCEgWW91ciBkZWVwIGNvbnZlY3RpdmUgaGVhdCBwdWxzZSByZWlnbml0ZWQgdGhlIGRvcm1hbnQgZXllXFwncyBhbnRpY3ljbG9uaWMgcm90YXRpb24sIGJyaW5naW5nIHRoZSBHcmVhdCBSZWQgU3BvdCBiYWNrIHRvIGZ1bGwgc3RyZW5ndGguJyxcbiAgICBjb21wbGV0ZUZhY3Q6ICdKdW5vIE1pc3Npb24gTm90ZTogTWljcm93YXZlIHJhZGlvbWV0ZXJzIGFib2FyZCBKdW5vIGxvb2sgaHVuZHJlZHMgb2Yga2lsb21ldGVycyBiZW5lYXRoIHRoZSBjbG91ZHMgdG8gbWVhc3VyZSB0aGUgZGVlcCBoZWF0IHJvb3RzIG9mIHRoZSBHcmVhdCBSZWQgU3BvdC4nXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICB0aXRsZTogJ01hc3RlciBKb3ZpYW4gTWV0ZW9yb2xvZ2lzdCcsXG4gICAgc2hvcnREZXNjOiAnSGFuZGxlIGR5bmFtaWMgd2VhdGhlciBhY3Jvc3MgYm90aCB2aWV3cyBcdTIwMTQgaG9sZCBcdTIyNjUgODAlICgxOHMpJyxcbiAgICB0YXJnZXRTdGFiaWxpdHk6IDgwLFxuICAgIGhvbGREdXJhdGlvbjogMTgsXG4gICAgc2NyaXB0ZWRTdXJnZUF0OiA0LjUsXG4gICAgZW5hYmxlUmFuZG9tRXZlbnRzOiB0cnVlLFxuICAgIGNvbXBsZXRlQm9keTogJ0NvbmdyYXR1bGF0aW9ucywgQ2hpZWYgSm92aWFuIE1ldGVvcm9sb2dpc3QhIFlvdSBtYXN0ZXJlZCBjb3VudGVyLWZsb3dpbmcgamV0IHN0cmVhbXMsIHBvbGFyIGN5Y2xvbmUgcG9seWdvbnMsIHByZXNzdXJlIHJlYm91bmRzLCBhbmQgdGhlcm1hbCByZS1pZ25pdGlvbi4gRmVlbCBmcmVlIHRvIGtlZXAgZXhwZXJpbWVudGluZyBpbiBPcGVuIExhYiBtb2RlIScsXG4gICAgY29tcGxldGVGYWN0OiAnS2VlcCBFeHBsb3Jpbmc6IEV2ZXJ5IHRlY2huaXF1ZSB5b3UgdXNlZFx1MjAxNGJhbGFuY2luZyByb3RhdGlvbiwgY29udmVjdGlvbiwgYW5kIGNsb3VkLWRlY2sgcHJlc3N1cmVcdTIwMTRpcyBwYXJ0IG9mIHJlYWwgcGxhbmV0YXJ5IGF0bW9zcGhlcmljIG1vZGVsaW5nISdcbiAgfVxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgTUlTU0lPTlMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9jb250ZW50JztcbmltcG9ydCB0eXBlIHtcbiAgRXhwbGFuYXRpb25Db250ZW50LFxuICBTY3JlZW5TdGF0ZSxcbiAgU2ltUGFyYW1zLFxuICBTaW1TdGF0ZVNuYXBzaG90LFxuICBTdG9ybVN0YXRlLFxuICBUdXRvcmlhbENoZWNrQ29udGV4dCxcbiAgVmlld01vZGVcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmZ1bmN0aW9uIGJhbmRTY29yZSh2YWw6IG51bWJlciwgbG93OiBudW1iZXIsIGhpZ2g6IG51bWJlciwgZmFsbG9mZjogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKHZhbCA+PSBsb3cgJiYgdmFsIDw9IGhpZ2gpIHJldHVybiAxMDA7XG4gIGNvbnN0IGRpc3QgPSB2YWwgPCBsb3cgPyBsb3cgLSB2YWwgOiB2YWwgLSBoaWdoO1xuICByZXR1cm4gY2xhbXAoMTAwIC0gKGRpc3QgLyBmYWxsb2ZmKSAqIDEwMCwgMTIsIDEwMCk7XG59XG5cbmV4cG9ydCBjbGFzcyBKb3ZpYW5TaW11bGF0aW9uIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgdmlldzogVmlld01vZGUgPSAnZXF1YXRvcmlhbCc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIHNjb3JlID0gMDtcblxuICBwdWJsaWMgcGFyYW1zOiBTaW1QYXJhbXMgPSB7XG4gICAgY29yaW9saXM6IDU1LFxuICAgIGhlYXRVcHdlbGxpbmc6IDU1LFxuICAgIGNsb3VkQWx0aXR1ZGU6IDUyXG4gIH07XG5cbiAgcHVibGljIHN0b3JtU3RhdGU6IFN0b3JtU3RhdGUgPSAnc3RhYmxlJztcbiAgcHVibGljIHN0YWJpbGl0eSA9IDgyO1xuICBwdWJsaWMgamV0U3RhYmlsaXR5ID0gODY7XG4gIHB1YmxpYyBncnNTdGFiaWxpdHkgPSA4NDtcbiAgcHVibGljIHBvbGFyU3RhYmlsaXR5ID0gODA7XG5cbiAgcHVibGljIHR3aW5PZmZzZXQgPSAwOyAvLyAwLi4xXG4gIHB1YmxpYyBncnNTY2FsZSA9IDEuMDsgLy8gMC4zNi4uMS4xMlxuICBwdWJsaWMgZ3JzU3BpblJhdGUgPSAxLjA7XG4gIHB1YmxpYyBwb2xhckRyaWZ0ID0gMC4wODsgLy8gMC4uMVxuXG4gIHB1YmxpYyBwcmVzc3VyZVJlYm91bmRGbGFzaCA9IDA7XG4gIHB1YmxpYyByZWlnbml0aW9uRmxhc2ggPSAwO1xuICBwdWJsaWMgc3VyZ2VGbGFzaCA9IDA7XG5cbiAgcHVibGljIG90aGVyVmlld0FsZXJ0ID0gZmFsc2U7XG4gIHB1YmxpYyBvdGhlclZpZXdBbGVydFJlYXNvbiA9ICcnO1xuICBwdWJsaWMgc3RhdHVzTWVzc2FnZSA9ICdKZXQgc3RyZWFtcyBzdGVhZHkgXHUyMDE0IEdyZWF0IFJlZCBTcG90IHNwaW5uaW5nIGNsZWFubHkuJztcbiAgcHVibGljIHN0YXR1c0xldmVsOiAnb2snIHwgJ3N1cmdlJyB8ICdkb3JtYW50JyA9ICdvayc7XG5cbiAgcHVibGljIHR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwdWJsaWMgdHV0b3JpYWxDdHg6IFR1dG9yaWFsQ2hlY2tDb250ZXh0ID0ge1xuICAgIHBhcmFtczogdGhpcy5wYXJhbXMsXG4gICAgdmlldzogdGhpcy52aWV3LFxuICAgIGNvcmlvbGlzTW92ZWQ6IGZhbHNlLFxuICAgIGhlYXRNb3ZlZDogZmFsc2UsXG4gICAgYWx0aXR1ZGVNb3ZlZDogZmFsc2UsXG4gICAgcG9sYXJWaXNpdGVkOiBmYWxzZVxuICB9O1xuXG4gIHB1YmxpYyBtaXNzaW9uSW5kZXggPSAwO1xuICBwdWJsaWMgbWlzc2lvbkhvbGRUaW1lID0gMDtcbiAgcHVibGljIG1pc3Npb25FbGFwc2VkID0gMDtcbiAgcHVibGljIGFsbE1pc3Npb25zQ29tcGxldGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtaXNzaW9uVmlzaXRlZFBvbGFyID0gZmFsc2U7XG4gIHByaXZhdGUgc2NyaXB0ZWRFdmVudEZpcmVkID0gZmFsc2U7XG5cbiAgcHVibGljIGVsYXBzZWQgPSAwO1xuICBwdWJsaWMgbWVyZ2VzQ29tcGxldGVkID0gMDtcbiAgcHVibGljIHJlaWduaXRpb25zQ29tcGxldGVkID0gMDtcblxuICAvLyBUcmFja2luZyByYXBpZCBhbHRpdHVkZSBzaGlmdHMgZm9yIFByZXNzdXJlIFJlYm91bmRcbiAgcHJpdmF0ZSBhbHRpdHVkZUhpc3Rvcnk6IEFycmF5PHsgdDogbnVtYmVyOyB2OiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSByZWJvdW5kQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIG92ZXJoZWF0VGltZXIgPSAwO1xuICBwcml2YXRlIG92ZXJjb21wcmVzc1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdGFydmVUaW1lciA9IDA7XG4gIHByaXZhdGUgcmFuZG9tRXZlbnRUaW1lciA9IDExO1xuICBwcml2YXRlIHBvbGFyRGlzdHVyYmFuY2UgPSAwO1xuXG4gIC8vIFRyYWNrIHdoaWNoIGF1dG8tZXhwbGFuYXRpb25zIGhhdmUgYWxyZWFkeSBiZWVuIHNob3duXG4gIHByaXZhdGUgc2hvd25FeHBsYW5hdGlvbnMgPSBuZXcgU2V0PEV4cGxhbmF0aW9uQ29udGVudFsnaWQnXT4oKTtcblxuICBwdWJsaWMgc3RhcnRHYW1lKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy52aWV3ID0gJ2VxdWF0b3JpYWwnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSAwO1xuICAgIHRoaXMubWlzc2lvbkhvbGRUaW1lID0gMDtcbiAgICB0aGlzLm1pc3Npb25FbGFwc2VkID0gMDtcbiAgICB0aGlzLm1pc3Npb25WaXNpdGVkUG9sYXIgPSBmYWxzZTtcbiAgICB0aGlzLnNjcmlwdGVkRXZlbnRGaXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWxsTWlzc2lvbnNDb21wbGV0ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1TdGF0ZSA9ICdzdGFibGUnO1xuICAgIHRoaXMudHdpbk9mZnNldCA9IDA7XG4gICAgdGhpcy5ncnNTY2FsZSA9IDEuMDtcbiAgICB0aGlzLnBvbGFyRHJpZnQgPSAwLjA4O1xuICAgIHRoaXMucG9sYXJEaXN0dXJiYW5jZSA9IDA7XG4gICAgdGhpcy5vdmVyaGVhdFRpbWVyID0gMDtcbiAgICB0aGlzLm92ZXJjb21wcmVzc1RpbWVyID0gMDtcbiAgICB0aGlzLnN0YXJ2ZVRpbWVyID0gMDtcbiAgICB0aGlzLnJlYm91bmRDb29sZG93biA9IDA7XG4gICAgdGhpcy5hbHRpdHVkZUhpc3RvcnkgPSBbXTtcblxuICAgIGlmIChza2lwVHV0b3JpYWwpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMucGFyYW1zID0geyBjb3Jpb2xpczogNTUsIGhlYXRVcHdlbGxpbmc6IDU1LCBjbG91ZEFsdGl0dWRlOiA1MiB9O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIC8vIFN0YXJ0IHNsaWdodGx5IG9mZi1iYWxhbmNlIHNvIHRoZSBwbGF5ZXIgc2VlcyBzbGlkZXJzIG1ha2UgYSByZWFsIHZpc3VhbCBkaWZmZXJlbmNlXG4gICAgICB0aGlzLnBhcmFtcyA9IHsgY29yaW9saXM6IDMwLCBoZWF0VXB3ZWxsaW5nOiAzNCwgY2xvdWRBbHRpdHVkZTogMjggfTtcbiAgICAgIHRoaXMudHV0b3JpYWxDdHggPSB7XG4gICAgICAgIHBhcmFtczogdGhpcy5wYXJhbXMsXG4gICAgICAgIHZpZXc6IHRoaXMudmlldyxcbiAgICAgICAgY29yaW9saXNNb3ZlZDogZmFsc2UsXG4gICAgICAgIGhlYXRNb3ZlZDogZmFsc2UsXG4gICAgICAgIGFsdGl0dWRlTW92ZWQ6IGZhbHNlLFxuICAgICAgICBwb2xhclZpc2l0ZWQ6IGZhbHNlXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgcmVwbGF5VHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMudmlldyA9ICdlcXVhdG9yaWFsJztcbiAgICB0aGlzLnBhcmFtcyA9IHsgY29yaW9saXM6IDMwLCBoZWF0VXB3ZWxsaW5nOiAzNCwgY2xvdWRBbHRpdHVkZTogMjggfTtcbiAgICB0aGlzLnR1dG9yaWFsQ3R4ID0ge1xuICAgICAgcGFyYW1zOiB0aGlzLnBhcmFtcyxcbiAgICAgIHZpZXc6IHRoaXMudmlldyxcbiAgICAgIGNvcmlvbGlzTW92ZWQ6IGZhbHNlLFxuICAgICAgaGVhdE1vdmVkOiBmYWxzZSxcbiAgICAgIGFsdGl0dWRlTW92ZWQ6IGZhbHNlLFxuICAgICAgcG9sYXJWaXNpdGVkOiBmYWxzZVxuICAgIH07XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucGFyYW1zID0geyBjb3Jpb2xpczogNTUsIGhlYXRVcHdlbGxpbmc6IDU1LCBjbG91ZEFsdGl0dWRlOiA1MiB9O1xuICAgIHRoaXMubWlzc2lvbkhvbGRUaW1lID0gMDtcbiAgICB0aGlzLm1pc3Npb25FbGFwc2VkID0gMDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy52aWV3ID0gJ2VxdWF0b3JpYWwnO1xuICAgICAgdGhpcy5taXNzaW9uSG9sZFRpbWUgPSAwO1xuICAgICAgdGhpcy5taXNzaW9uRWxhcHNlZCA9IDA7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRWaWV3KG5leHRWaWV3OiBWaWV3TW9kZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnZpZXcgPT09IG5leHRWaWV3KSByZXR1cm47XG4gICAgdGhpcy52aWV3ID0gbmV4dFZpZXc7XG4gICAgdGhpcy50dXRvcmlhbEN0eC52aWV3ID0gbmV4dFZpZXc7XG4gICAgaWYgKG5leHRWaWV3ID09PSAncG9sYXInKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQ3R4LnBvbGFyVmlzaXRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1pc3Npb25WaXNpdGVkUG9sYXIgPSB0cnVlO1xuICAgICAgdGhpcy5wb2xhckRpc3R1cmJhbmNlID0gTWF0aC5tYXgoMCwgdGhpcy5wb2xhckRpc3R1cmJhbmNlIC0gMC4xNSk7XG4gICAgICB0aGlzLm1heWJlVHJpZ2dlckV4cGxhbmF0aW9uKCdwb2xhcl9vY3RhZ29uJyk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlT3RoZXJWaWV3QWxlcnQoKTtcbiAgICB0aGlzLmVtaXQoJ3ZpZXctY2hhbmdlZCcsIG5leHRWaWV3KTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHNldFBhcmFtcyhwYXJ0aWFsOiBQYXJ0aWFsPFNpbVBhcmFtcz4pOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2QWx0ID0gdGhpcy5wYXJhbXMuY2xvdWRBbHRpdHVkZTtcblxuICAgIGlmICh0eXBlb2YgcGFydGlhbC5jb3Jpb2xpcyA9PT0gJ251bWJlcicpIHtcbiAgICAgIHRoaXMucGFyYW1zLmNvcmlvbGlzID0gY2xhbXAoTWF0aC5yb3VuZChwYXJ0aWFsLmNvcmlvbGlzKSwgMCwgMTAwKTtcbiAgICAgIHRoaXMudHV0b3JpYWxDdHguY29yaW9saXNNb3ZlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICh0eXBlb2YgcGFydGlhbC5oZWF0VXB3ZWxsaW5nID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5wYXJhbXMuaGVhdFVwd2VsbGluZyA9IGNsYW1wKE1hdGgucm91bmQocGFydGlhbC5oZWF0VXB3ZWxsaW5nKSwgMCwgMTAwKTtcbiAgICAgIHRoaXMudHV0b3JpYWxDdHguaGVhdE1vdmVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHR5cGVvZiBwYXJ0aWFsLmNsb3VkQWx0aXR1ZGUgPT09ICdudW1iZXInKSB7XG4gICAgICB0aGlzLnBhcmFtcy5jbG91ZEFsdGl0dWRlID0gY2xhbXAoTWF0aC5yb3VuZChwYXJ0aWFsLmNsb3VkQWx0aXR1ZGUpLCAwLCAxMDApO1xuICAgICAgdGhpcy50dXRvcmlhbEN0eC5hbHRpdHVkZU1vdmVkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLnR1dG9yaWFsQ3R4LnBhcmFtcyA9IHRoaXMucGFyYW1zO1xuXG4gICAgLy8gRGV0ZWN0IHJhcGlkIEFtbW9uaWEtQ2xvdWQgQWx0aXR1ZGUgc2hpZnQgZm9yIFByZXNzdXJlIFJlYm91bmRcbiAgICBpZiAodHlwZW9mIHBhcnRpYWwuY2xvdWRBbHRpdHVkZSA9PT0gJ251bWJlcicgJiYgdGhpcy5wYXJhbXMuY2xvdWRBbHRpdHVkZSAhPT0gcHJldkFsdCkge1xuICAgICAgdGhpcy5hbHRpdHVkZUhpc3RvcnkucHVzaCh7IHQ6IHRoaXMuZWxhcHNlZCwgdjogdGhpcy5wYXJhbXMuY2xvdWRBbHRpdHVkZSB9KTtcbiAgICAgIHRoaXMuYWx0aXR1ZGVIaXN0b3J5ID0gdGhpcy5hbHRpdHVkZUhpc3RvcnkuZmlsdGVyKChwKSA9PiB0aGlzLmVsYXBzZWQgLSBwLnQgPD0gMC42NSk7XG4gICAgICBpZiAodGhpcy5yZWJvdW5kQ29vbGRvd24gPD0gMCAmJiB0aGlzLmFsdGl0dWRlSGlzdG9yeS5sZW5ndGggPj0gMikge1xuICAgICAgICBsZXQgbWluViA9IDEwMDtcbiAgICAgICAgbGV0IG1heFYgPSAwO1xuICAgICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5hbHRpdHVkZUhpc3RvcnkpIHtcbiAgICAgICAgICBpZiAocC52IDwgbWluVikgbWluViA9IHAudjtcbiAgICAgICAgICBpZiAocC52ID4gbWF4VikgbWF4ViA9IHAudjtcbiAgICAgICAgfVxuICAgICAgICBpZiAobWF4ViAtIG1pblYgPj0gMjIpIHtcbiAgICAgICAgICB0aGlzLmZpcmVQcmVzc3VyZVJlYm91bmQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGZpcmVQcmVzc3VyZVJlYm91bmQoKTogdm9pZCB7XG4gICAgdGhpcy5yZWJvdW5kQ29vbGRvd24gPSAxLjE7XG4gICAgdGhpcy5wcmVzc3VyZVJlYm91bmRGbGFzaCA9IDEuMDtcbiAgICB0aGlzLmFsdGl0dWRlSGlzdG9yeSA9IFtdO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3ByZXNzdXJlLXJlYm91bmQnKTtcblxuICAgIGlmICh0aGlzLnN0b3JtU3RhdGUgPT09ICdzcGxpdCcpIHtcbiAgICAgIC8vIFNxdWVlemUgc3BsaXQgdHdpbiB2b3J0ZXhlcyBiYWNrIHRvZ2V0aGVyIVxuICAgICAgdGhpcy5zdG9ybVN0YXRlID0gJ3N0YWJsZSc7XG4gICAgICB0aGlzLnR3aW5PZmZzZXQgPSAwO1xuICAgICAgdGhpcy5tZXJnZXNDb21wbGV0ZWQgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnbWVyZ2Utc3VjY2VzcycpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdQcmVzc3VyZSBSZWJvdW5kIG1lcmdlZCB0aGUgdHdpbiB2b3J0ZXhlcyEnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3Rvcm1TdGF0ZSA9PT0gJ3N0YWJsZScgJiYgdGhpcy5wYXJhbXMuY2xvdWRBbHRpdHVkZSA+PSA4MiAmJiAhdGhpcy50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgLy8gT3Zlci1jb21wcmVzc2luZyBhIGhlYWx0aHkgc3Rvcm0gdHJpZ2dlcnMgVm9ydGV4IENvbGxhcHNlIVxuICAgICAgdGhpcy50cmlnZ2VyVm9ydGV4Q29sbGFwc2UoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclRoZXJtYWxTdXJnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdG9ybVN0YXRlID09PSAnc3BsaXQnKSByZXR1cm47XG4gICAgdGhpcy5zdG9ybVN0YXRlID0gJ3NwbGl0JztcbiAgICB0aGlzLnN1cmdlRmxhc2ggPSAxLjA7XG4gICAgdGhpcy50d2luT2Zmc2V0ID0gTWF0aC5tYXgodGhpcy50d2luT2Zmc2V0LCAwLjM1KTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICd0aGVybWFsLXN1cmdlJyk7XG4gICAgdGhpcy5tYXliZVRyaWdnZXJFeHBsYW5hdGlvbigndGhlcm1hbF9zdXJnZScpO1xuICAgIHRoaXMudXBkYXRlT3RoZXJWaWV3QWxlcnQoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJWb3J0ZXhDb2xsYXBzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdG9ybVN0YXRlID09PSAnZG9ybWFudCcpIHJldHVybjtcbiAgICB0aGlzLnN0b3JtU3RhdGUgPSAnZG9ybWFudCc7XG4gICAgdGhpcy50d2luT2Zmc2V0ID0gMDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICd2b3J0ZXgtY29sbGFwc2UnKTtcbiAgICB0aGlzLm1heWJlVHJpZ2dlckV4cGxhbmF0aW9uKCd2b3J0ZXhfY29sbGFwc2UnKTtcbiAgICB0aGlzLnVwZGF0ZU90aGVyVmlld0FsZXJ0KCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUmVpZ25pdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnJlaWduaXRpb25GbGFzaCA9IDEuMDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdyZWlnbml0ZScpO1xuXG4gICAgaWYgKHRoaXMuc3Rvcm1TdGF0ZSA9PT0gJ2Rvcm1hbnQnKSB7XG4gICAgICB0aGlzLnN0b3JtU3RhdGUgPSAnc3RhYmxlJztcbiAgICAgIHRoaXMuc3RhcnZlVGltZXIgPSAwO1xuICAgICAgdGhpcy5vdmVyY29tcHJlc3NUaW1lciA9IDA7XG4gICAgICB0aGlzLnJlaWduaXRpb25zQ29tcGxldGVkICs9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgIC8vIE51ZGdlIGhlYXQgdXB3ZWxsaW5nIHNsaWdodGx5IGludG8gYSBoZWFsdGh5IGJhc2VsaW5lIGlmIGNvbXBsZXRlbHkgc3RhcnZlZFxuICAgICAgaWYgKHRoaXMucGFyYW1zLmhlYXRVcHdlbGxpbmcgPCAzNSkge1xuICAgICAgICB0aGlzLnBhcmFtcy5oZWF0VXB3ZWxsaW5nID0gNTI7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5wYXJhbXMuY2xvdWRBbHRpdHVkZSA+IDgwKSB7XG4gICAgICAgIHRoaXMucGFyYW1zLmNsb3VkQWx0aXR1ZGUgPSA1NDtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnVGhlcm1hbCBSZS1pZ25pdGlvbiByZXN0YXJ0ZWQgdGhlIEdyZWF0IFJlZCBTcG90IScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdG9ybVN0YXRlID09PSAnc3RhYmxlJyAmJiB0aGlzLnBhcmFtcy5oZWF0VXB3ZWxsaW5nID4gODUgJiYgIXRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIC8vIE92ZXJoZWF0aW5nIGEgaGVhbHRoeSBzdG9ybSB3aXRoIGV4dHJhIHB1bHNlIGNhbiBjYXVzZSBhIHRoZXJtYWwgc3VyZ2VcbiAgICAgIHRoaXMudHJpZ2dlclRoZXJtYWxTdXJnZSgpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlT3RoZXJWaWV3QWxlcnQoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VNaXNzaW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1pc3Npb25JbmRleCA8IE1JU1NJT05TLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMubWlzc2lvbkluZGV4ICs9IDE7XG4gICAgICB0aGlzLm1pc3Npb25Ib2xkVGltZSA9IDA7XG4gICAgICB0aGlzLm1pc3Npb25FbGFwc2VkID0gMDtcbiAgICAgIHRoaXMubWlzc2lvblZpc2l0ZWRQb2xhciA9IHRoaXMudmlldyA9PT0gJ3BvbGFyJztcbiAgICAgIHRoaXMuc2NyaXB0ZWRFdmVudEZpcmVkID0gZmFsc2U7XG4gICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFsbE1pc3Npb25zQ29tcGxldGUgPSB0cnVlO1xuICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVUcmlnZ2VyRXhwbGFuYXRpb24oaWQ6IEV4cGxhbmF0aW9uQ29udGVudFsnaWQnXSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNob3duRXhwbGFuYXRpb25zLmhhcyhpZCkpIHJldHVybjtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2hvd25FeHBsYW5hdGlvbnMuYWRkKGlkKTtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCdzaG93LWV4cGxhbmF0aW9uJywgaWQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IGNsYW1wKGR0LCAwLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBzYWZlRHQ7XG5cbiAgICAvLyBEZWNheSB2aXN1YWwgZWZmZWN0IGZsYXNoZXMgZXZlbiB3aGVuIHBhdXNlZC90aXRsZVxuICAgIHRoaXMucHJlc3N1cmVSZWJvdW5kRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnByZXNzdXJlUmVib3VuZEZsYXNoIC0gc2FmZUR0ICogMS40KTtcbiAgICB0aGlzLnJlaWduaXRpb25GbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMucmVpZ25pdGlvbkZsYXNoIC0gc2FmZUR0ICogMS4yKTtcbiAgICB0aGlzLnN1cmdlRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnN1cmdlRmxhc2ggLSBzYWZlRHQgKiAwLjkpO1xuICAgIHRoaXMucmVib3VuZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5yZWJvdW5kQ29vbGRvd24gLSBzYWZlRHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgIC8vIEtlZXAgYW1iaWVudCB2aXN1YWwgdGFyZ2V0cyBzbW9vdGggb24gdGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLnR3aW5PZmZzZXQgKz0gKDAgLSB0aGlzLnR3aW5PZmZzZXQpICogTWF0aC5taW4oMSwgc2FmZUR0ICogMyk7XG4gICAgICB0aGlzLmdyc1NjYWxlICs9ICgxLjAgLSB0aGlzLmdyc1NjYWxlKSAqIE1hdGgubWluKDEsIHNhZmVEdCAqIDMpO1xuICAgICAgdGhpcy5ncnNTcGluUmF0ZSA9IDEuMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAxLiBVcGRhdGUgc3Rvcm0gc3RhdGUga2luZW1hdGljc1xuICAgIGNvbnN0IHRhcmdldFR3aW4gPSB0aGlzLnN0b3JtU3RhdGUgPT09ICdzcGxpdCcgPyAxLjAgOiAwLjA7XG4gICAgdGhpcy50d2luT2Zmc2V0ICs9ICh0YXJnZXRUd2luIC0gdGhpcy50d2luT2Zmc2V0KSAqIE1hdGgubWluKDEsIHNhZmVEdCAqIDMuMik7XG5cbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9XG4gICAgICB0aGlzLnN0b3JtU3RhdGUgPT09ICdkb3JtYW50J1xuICAgICAgICA/IDAuMzhcbiAgICAgICAgOiB0aGlzLnN0b3JtU3RhdGUgPT09ICdzcGxpdCdcbiAgICAgICAgICA/IDAuNzJcbiAgICAgICAgICA6IDAuOSArICh0aGlzLnBhcmFtcy5oZWF0VXB3ZWxsaW5nIC8gMTAwKSAqIDAuMjtcbiAgICB0aGlzLmdyc1NjYWxlICs9ICh0YXJnZXRTY2FsZSAtIHRoaXMuZ3JzU2NhbGUpICogTWF0aC5taW4oMSwgc2FmZUR0ICogMi44KTtcblxuICAgIGNvbnN0IHRhcmdldFNwaW4gPVxuICAgICAgdGhpcy5zdG9ybVN0YXRlID09PSAnZG9ybWFudCdcbiAgICAgICAgPyAwLjA4XG4gICAgICAgIDogMC41NSArICh0aGlzLnBhcmFtcy5jb3Jpb2xpcyAvIDEwMCkgKiAwLjg1ICsgKHRoaXMucGFyYW1zLmhlYXRVcHdlbGxpbmcgLyAxMDApICogMC4zNTtcbiAgICB0aGlzLmdyc1NwaW5SYXRlICs9ICh0YXJnZXRTcGluIC0gdGhpcy5ncnNTcGluUmF0ZSkgKiBNYXRoLm1pbigxLCBzYWZlRHQgKiAzLjApO1xuXG4gICAgLy8gMi4gUG9sYXIgT2N0YWdvbiBkcmlmdCBwaHlzaWNzXG4gICAgY29uc3QgY29yaW9saXNJZGVhbCA9IGJhbmRTY29yZSh0aGlzLnBhcmFtcy5jb3Jpb2xpcywgNDIsIDY4LCA0Mik7XG4gICAgY29uc3QgaGVhdElkZWFsID0gYmFuZFNjb3JlKHRoaXMucGFyYW1zLmhlYXRVcHdlbGxpbmcsIDQyLCA2OCwgNDIpO1xuICAgIGNvbnN0IGFsdElkZWFsID0gYmFuZFNjb3JlKHRoaXMucGFyYW1zLmNsb3VkQWx0aXR1ZGUsIDM4LCA2NiwgNDIpO1xuXG4gICAgY29uc3QgdGFyZ2V0UG9sYXJEcmlmdCA9IGNsYW1wKFxuICAgICAgKDEwMCAtIGNvcmlvbGlzSWRlYWwpIC8gMTAwICogMC44NSArIHRoaXMucG9sYXJEaXN0dXJiYW5jZSAqIDAuNTUsXG4gICAgICAwLFxuICAgICAgMVxuICAgICk7XG4gICAgdGhpcy5wb2xhckRyaWZ0ICs9ICh0YXJnZXRQb2xhckRyaWZ0IC0gdGhpcy5wb2xhckRyaWZ0KSAqIE1hdGgubWluKDEsIHNhZmVEdCAqIDIuNSk7XG5cbiAgICBpZiAodGhpcy52aWV3ID09PSAncG9sYXInICYmIGNvcmlvbGlzSWRlYWwgPj0gODApIHtcbiAgICAgIHRoaXMucG9sYXJEaXN0dXJiYW5jZSA9IE1hdGgubWF4KDAsIHRoaXMucG9sYXJEaXN0dXJiYW5jZSAtIHNhZmVEdCAqIDAuMjUpO1xuICAgIH1cblxuICAgIC8vIDMuIFJpc2sgdGltZXJzIChvbmx5IGFjdGl2ZSBvdXRzaWRlIHR1dG9yaWFsKVxuICAgIGlmICghdGhpcy50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgLy8gRXhjZXNzaXZlIGhlYXQgLT4gVGhlcm1hbCBTdXJnZVxuICAgICAgaWYgKHRoaXMucGFyYW1zLmhlYXRVcHdlbGxpbmcgPj0gODYgJiYgdGhpcy5zdG9ybVN0YXRlID09PSAnc3RhYmxlJykge1xuICAgICAgICB0aGlzLm92ZXJoZWF0VGltZXIgKz0gc2FmZUR0O1xuICAgICAgICBpZiAodGhpcy5vdmVyaGVhdFRpbWVyID49IDMuMikge1xuICAgICAgICAgIHRoaXMub3ZlcmhlYXRUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyVGhlcm1hbFN1cmdlKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMub3ZlcmhlYXRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMub3ZlcmhlYXRUaW1lciAtIHNhZmVEdCAqIDEuNSk7XG4gICAgICB9XG5cbiAgICAgIC8vIE92ZXItY29tcHJlc3Npb24gb3IgaGVhdCBzdGFydmF0aW9uIC0+IFZvcnRleCBDb2xsYXBzZVxuICAgICAgaWYgKHRoaXMucGFyYW1zLmNsb3VkQWx0aXR1ZGUgPj0gODggJiYgdGhpcy5zdG9ybVN0YXRlID09PSAnc3RhYmxlJykge1xuICAgICAgICB0aGlzLm92ZXJjb21wcmVzc1RpbWVyICs9IHNhZmVEdDtcbiAgICAgICAgaWYgKHRoaXMub3ZlcmNvbXByZXNzVGltZXIgPj0gMy41KSB7XG4gICAgICAgICAgdGhpcy5vdmVyY29tcHJlc3NUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyVm9ydGV4Q29sbGFwc2UoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5vdmVyY29tcHJlc3NUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMub3ZlcmNvbXByZXNzVGltZXIgLSBzYWZlRHQgKiAxLjUpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5wYXJhbXMuaGVhdFVwd2VsbGluZyA8PSAxNCAmJiB0aGlzLnN0b3JtU3RhdGUgPT09ICdzdGFibGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnZlVGltZXIgKz0gc2FmZUR0O1xuICAgICAgICBpZiAodGhpcy5zdGFydmVUaW1lciA+PSAzLjgpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ2ZVRpbWVyID0gMDtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJWb3J0ZXhDb2xsYXBzZSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YXJ2ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFydmVUaW1lciAtIHNhZmVEdCAqIDEuNSk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1pc3Npb24gc2NyaXB0ZWQgJiByYW5kb20gd2VhdGhlciBldmVudHNcbiAgICAgIGNvbnN0IG1pc3Npb24gPSBNSVNTSU9OU1t0aGlzLm1pc3Npb25JbmRleF07XG4gICAgICB0aGlzLm1pc3Npb25FbGFwc2VkICs9IHNhZmVEdDtcblxuICAgICAgaWYgKCF0aGlzLmFsbE1pc3Npb25zQ29tcGxldGUgJiYgIXRoaXMuc2NyaXB0ZWRFdmVudEZpcmVkKSB7XG4gICAgICAgIGlmIChtaXNzaW9uLnNjcmlwdGVkU3VyZ2VBdCAmJiB0aGlzLm1pc3Npb25FbGFwc2VkID49IG1pc3Npb24uc2NyaXB0ZWRTdXJnZUF0KSB7XG4gICAgICAgICAgdGhpcy5zY3JpcHRlZEV2ZW50RmlyZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMudHJpZ2dlclRoZXJtYWxTdXJnZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKG1pc3Npb24uc2NyaXB0ZWRDb2xsYXBzZUF0ICYmIHRoaXMubWlzc2lvbkVsYXBzZWQgPj0gbWlzc2lvbi5zY3JpcHRlZENvbGxhcHNlQXQpIHtcbiAgICAgICAgICB0aGlzLnNjcmlwdGVkRXZlbnRGaXJlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyVm9ydGV4Q29sbGFwc2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAobWlzc2lvbi5lbmFibGVSYW5kb21FdmVudHMgfHwgdGhpcy5hbGxNaXNzaW9uc0NvbXBsZXRlKSB7XG4gICAgICAgIHRoaXMucmFuZG9tRXZlbnRUaW1lciAtPSBzYWZlRHQ7XG4gICAgICAgIGlmICh0aGlzLnJhbmRvbUV2ZW50VGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMucmFuZG9tRXZlbnRUaW1lciA9IDE0ICsgKHRoaXMuZWxhcHNlZCAlIDcpO1xuICAgICAgICAgIGlmICh0aGlzLnN0b3JtU3RhdGUgPT09ICdzdGFibGUnKSB7XG4gICAgICAgICAgICBpZiAoTWF0aC5mbG9vcih0aGlzLmVsYXBzZWQpICUgMyA9PT0gMCkge1xuICAgICAgICAgICAgICB0aGlzLnBvbGFyRGlzdHVyYmFuY2UgPSBNYXRoLm1pbigwLjg1LCB0aGlzLnBvbGFyRGlzdHVyYmFuY2UgKyAwLjU1KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRoaXMudHJpZ2dlclRoZXJtYWxTdXJnZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFN0YWJpbGl0eSBzY29yaW5nXG4gICAgY29uc3QgdGFyZ2V0SmV0ID0gY29yaW9saXNJZGVhbCAqIDAuNyArIGFsdElkZWFsICogMC4zO1xuICAgIGNvbnN0IGdyc1BlbmFsdHkgPVxuICAgICAgdGhpcy5zdG9ybVN0YXRlID09PSAnc3BsaXQnID8gNDIgOiB0aGlzLnN0b3JtU3RhdGUgPT09ICdkb3JtYW50JyA/IDU0IDogMDtcbiAgICBjb25zdCB0YXJnZXRHcnMgPSBjbGFtcChoZWF0SWRlYWwgKiAwLjU1ICsgYWx0SWRlYWwgKiAwLjQ1IC0gZ3JzUGVuYWx0eSwgOCwgMTAwKTtcbiAgICBjb25zdCB0YXJnZXRQb2xhciA9IGNsYW1wKFxuICAgICAgY29yaW9saXNJZGVhbCAqIDAuNjUgKyBoZWF0SWRlYWwgKiAwLjM1IC0gdGhpcy5wb2xhckRpc3R1cmJhbmNlICogMzgsXG4gICAgICAxMCxcbiAgICAgIDEwMFxuICAgICk7XG5cbiAgICB0aGlzLmpldFN0YWJpbGl0eSArPSAodGFyZ2V0SmV0IC0gdGhpcy5qZXRTdGFiaWxpdHkpICogTWF0aC5taW4oMSwgc2FmZUR0ICogNCk7XG4gICAgdGhpcy5ncnNTdGFiaWxpdHkgKz0gKHRhcmdldEdycyAtIHRoaXMuZ3JzU3RhYmlsaXR5KSAqIE1hdGgubWluKDEsIHNhZmVEdCAqIDQpO1xuICAgIHRoaXMucG9sYXJTdGFiaWxpdHkgKz0gKHRhcmdldFBvbGFyIC0gdGhpcy5wb2xhclN0YWJpbGl0eSkgKiBNYXRoLm1pbigxLCBzYWZlRHQgKiA0KTtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IE1hdGgucm91bmQoXG4gICAgICB0aGlzLmpldFN0YWJpbGl0eSAqIDAuMzUgKyB0aGlzLmdyc1N0YWJpbGl0eSAqIDAuMzUgKyB0aGlzLnBvbGFyU3RhYmlsaXR5ICogMC4zXG4gICAgKTtcblxuICAgIC8vIDUuIFN0YXR1cyBtZXNzYWdlcyAmIE90aGVyLXZpZXcgYWxlcnRzXG4gICAgdGhpcy51cGRhdGVTdGF0dXNBbmRBbGVydHMoKTtcblxuICAgIC8vIDYuIE1pc3Npb24gcHJvZ3Jlc3MgJiB0ZWxlbWV0cnkgc2NvcmVcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIGlmICh0aGlzLnN0YWJpbGl0eSA+PSA3MCkge1xuICAgICAgICB0aGlzLnNjb3JlICs9IHNhZmVEdCAqIDg7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYWxsTWlzc2lvbnNDb21wbGV0ZSkge1xuICAgICAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuICAgICAgICBjb25zdCBwb2xhck9rID0gIW1pc3Npb24ucmVxdWlyZVBvbGFyVmlzaXQgfHwgdGhpcy5taXNzaW9uVmlzaXRlZFBvbGFyO1xuICAgICAgICBjb25zdCBzdG9ybU9rID0gdGhpcy5zdG9ybVN0YXRlID09PSAnc3RhYmxlJztcbiAgICAgICAgaWYgKHRoaXMuc3RhYmlsaXR5ID49IG1pc3Npb24udGFyZ2V0U3RhYmlsaXR5ICYmIHBvbGFyT2sgJiYgc3Rvcm1Paykge1xuICAgICAgICAgIHRoaXMubWlzc2lvbkhvbGRUaW1lICs9IHNhZmVEdDtcbiAgICAgICAgICBpZiAodGhpcy5taXNzaW9uSG9sZFRpbWUgPj0gbWlzc2lvbi5ob2xkRHVyYXRpb24pIHtcbiAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgICAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnbWlzc2lvbi1jb21wbGV0ZScpO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCdtaXNzaW9uLWNvbXBsZXRlJywgbWlzc2lvbik7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMubWlzc2lvbkhvbGRUaW1lID0gTWF0aC5tYXgoMCwgdGhpcy5taXNzaW9uSG9sZFRpbWUgLSBzYWZlRHQgKiAwLjQ1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RhdHVzQW5kQWxlcnRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0b3JtU3RhdGUgPT09ICdzcGxpdCcpIHtcbiAgICAgIHRoaXMuc3RhdHVzTGV2ZWwgPSAnc3VyZ2UnO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID1cbiAgICAgICAgJ1RoZXJtYWwgU3VyZ2UhIEdyZWF0IFJlZCBTcG90IHNwbGl0IFx1MjAxNCByYXBpZGx5IHNoaWZ0IEFtbW9uaWEgQWx0aXR1ZGUgZm9yIFByZXNzdXJlIFJlYm91bmQhJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3Rvcm1TdGF0ZSA9PT0gJ2Rvcm1hbnQnKSB7XG4gICAgICB0aGlzLnN0YXR1c0xldmVsID0gJ2Rvcm1hbnQnO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID1cbiAgICAgICAgJ1ZvcnRleCBDb2xsYXBzZSEgU3Rvcm0gc2hyYW5rIGludG8gYSBkb3JtYW50IGV5ZSBcdTIwMTQgcHJlc3MgXHUyNkExIFRoZXJtYWwgUmUtaWduaXRpb24hJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGFyYW1zLmNvcmlvbGlzIDwgMzgpIHtcbiAgICAgIHRoaXMuc3RhdHVzTGV2ZWwgPSAnZG9ybWFudCc7XG4gICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSAnQ29yaW9saXMgU3BpbiB0b28gbG93IFx1MjAxNCBiYW5kcyBibHVycmluZyBhbmQgcG9sYXIgb2N0YWdvbiBkcmlmdGluZyBhcGFydC4nO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wYXJhbXMuY29yaW9saXMgPiA3NCkge1xuICAgICAgdGhpcy5zdGF0dXNMZXZlbCA9ICdzdXJnZSc7XG4gICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSAnSGlnaCBDb3Jpb2xpcyBzaGVhciBcdTIwMTQgamV0IHN0cmVhbXMgdHVyYnVsZW50OyBsb3dlciBDb3Jpb2xpcyBTcGluIHNsaWdodGx5Lic7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBhcmFtcy5oZWF0VXB3ZWxsaW5nID4gODIpIHtcbiAgICAgIHRoaXMuc3RhdHVzTGV2ZWwgPSAnc3VyZ2UnO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ0ludGVybmFsIEhlYXQgdmVyeSBoaWdoIFx1MjAxNCBUaGVybWFsIFN1cmdlIHJpc2shIFJlZHVjZSBIZWF0IFVwd2VsbGluZy4nO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wYXJhbXMuY2xvdWRBbHRpdHVkZSA+IDg0KSB7XG4gICAgICB0aGlzLnN0YXR1c0xldmVsID0gJ2Rvcm1hbnQnO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ0Nsb3VkIGRlY2sgb3Zlci1jb21wcmVzc2VkIFx1MjAxNCBWb3J0ZXggQ29sbGFwc2UgcmlzayEgTG93ZXIgQW1tb25pYSBBbHRpdHVkZS4nO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wb2xhckRpc3R1cmJhbmNlID4gMC4zKSB7XG4gICAgICB0aGlzLnN0YXR1c0xldmVsID0gJ2Rvcm1hbnQnO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ1BvbGFyIE9jdGFnb24gd29iYmxlIGRldGVjdGVkIFx1MjAxNCBzd2l0Y2ggdG8gUG9sYXIgVmlldyB0byBpbnNwZWN0ICYgc3RhYmlsaXplISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzTGV2ZWwgPSAnb2snO1xuICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gJ0pldCBzdHJlYW1zIGNvdW50ZXItZmxvd2luZyBzbW9vdGhseSBcdTIwMTQgR3JlYXQgUmVkIFNwb3QgJiBQb2xhciBPY3RhZ29uIGJhbGFuY2VkLic7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVPdGhlclZpZXdBbGVydCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVPdGhlclZpZXdBbGVydCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52aWV3ID09PSAncG9sYXInICYmIHRoaXMuc3Rvcm1TdGF0ZSAhPT0gJ3N0YWJsZScpIHtcbiAgICAgIHRoaXMub3RoZXJWaWV3QWxlcnQgPSB0cnVlO1xuICAgICAgdGhpcy5vdGhlclZpZXdBbGVydFJlYXNvbiA9XG4gICAgICAgIHRoaXMuc3Rvcm1TdGF0ZSA9PT0gJ3NwbGl0JyA/ICdUaGVybWFsIFN1cmdlIGluIEVxdWF0b3JpYWwgVmlldyEnIDogJ1ZvcnRleCBDb2xsYXBzZSBpbiBFcXVhdG9yaWFsIFZpZXchJztcbiAgICB9IGVsc2UgaWYgKHRoaXMudmlldyA9PT0gJ2VxdWF0b3JpYWwnICYmICh0aGlzLnBvbGFyU3RhYmlsaXR5IDwgNjIgfHwgdGhpcy5wb2xhckRpc3R1cmJhbmNlID4gMC4zKSkge1xuICAgICAgdGhpcy5vdGhlclZpZXdBbGVydCA9IHRydWU7XG4gICAgICB0aGlzLm90aGVyVmlld0FsZXJ0UmVhc29uID0gJ1BvbGFyIE9jdGFnb24gZHJpZnRpbmchJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vdGhlclZpZXdBbGVydCA9IGZhbHNlO1xuICAgICAgdGhpcy5vdGhlclZpZXdBbGVydFJlYXNvbiA9ICcnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgdmlldzogdGhpcy52aWV3LFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHRoaXMuc2NvcmUpLFxuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgIG1pc3Npb25Qcm9ncmVzczogdGhpcy5hbGxNaXNzaW9uc0NvbXBsZXRlXG4gICAgICAgID8gMVxuICAgICAgICA6IGNsYW1wKHRoaXMubWlzc2lvbkhvbGRUaW1lIC8gbWlzc2lvbi5ob2xkRHVyYXRpb24sIDAsIDEpLFxuICAgICAgYWxsTWlzc2lvbnNDb21wbGV0ZTogdGhpcy5hbGxNaXNzaW9uc0NvbXBsZXRlLFxuICAgICAgcGFyYW1zOiB7IC4uLnRoaXMucGFyYW1zIH0sXG4gICAgICBzdG9ybVN0YXRlOiB0aGlzLnN0b3JtU3RhdGUsXG4gICAgICBzdGFiaWxpdHk6IHRoaXMuc3RhYmlsaXR5LFxuICAgICAgamV0U3RhYmlsaXR5OiBNYXRoLnJvdW5kKHRoaXMuamV0U3RhYmlsaXR5KSxcbiAgICAgIGdyc1N0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLmdyc1N0YWJpbGl0eSksXG4gICAgICBwb2xhclN0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnBvbGFyU3RhYmlsaXR5KSxcbiAgICAgIHR3aW5PZmZzZXQ6IHRoaXMudHdpbk9mZnNldCxcbiAgICAgIGdyc1NjYWxlOiB0aGlzLmdyc1NjYWxlLFxuICAgICAgZ3JzU3BpblJhdGU6IHRoaXMuZ3JzU3BpblJhdGUsXG4gICAgICBwb2xhckRyaWZ0OiB0aGlzLnBvbGFyRHJpZnQsXG4gICAgICBwcmVzc3VyZVJlYm91bmRGbGFzaDogdGhpcy5wcmVzc3VyZVJlYm91bmRGbGFzaCxcbiAgICAgIHJlaWduaXRpb25GbGFzaDogdGhpcy5yZWlnbml0aW9uRmxhc2gsXG4gICAgICBzdXJnZUZsYXNoOiB0aGlzLnN1cmdlRmxhc2gsXG4gICAgICBvdGhlclZpZXdBbGVydDogdGhpcy5vdGhlclZpZXdBbGVydCxcbiAgICAgIG90aGVyVmlld0FsZXJ0UmVhc29uOiB0aGlzLm90aGVyVmlld0FsZXJ0UmVhc29uLFxuICAgICAgc3RhdHVzTWVzc2FnZTogdGhpcy5zdGF0dXNNZXNzYWdlLFxuICAgICAgc3RhdHVzTGV2ZWw6IHRoaXMuc3RhdHVzTGV2ZWwsXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogdGhpcy50dXRvcmlhbEFjdGl2ZSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBlbGFwc2VkOiB0aGlzLmVsYXBzZWQsXG4gICAgICBtZXJnZXNDb21wbGV0ZWQ6IHRoaXMubWVyZ2VzQ29tcGxldGVkLFxuICAgICAgcmVpZ25pdGlvbnNDb21wbGV0ZWQ6IHRoaXMucmVpZ25pdGlvbnNDb21wbGV0ZWRcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBFWFBMQU5BVElPTlMsIE1JU1NJT05TLCBUVVRPUklBTF9TVEVQUywgVk9DQUJVTEFSWSB9IGZyb20gJy4uL2NvbnRlbnQnO1xuaW1wb3J0IHR5cGUgeyBKb3ZpYW5TaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEV4cGxhbmF0aW9uQ29udGVudCwgTWlzc2lvblNjZW5hcmlvLCBTaW1TdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5mdW5jdGlvbiBieUlkPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQge1xuICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIEhVRCBlbGVtZW50ICMke2lkfWApO1xuICByZXR1cm4gZWwgYXMgVDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogSm92aWFuU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9Db250cm9sbGVyO1xuXG4gIC8vIERPTSByZWZzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLW92ZXJsYXknKTtcbiAgcHJpdmF0ZSBodWRMYXllciA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtbGF5ZXInKTtcbiAgcHJpdmF0ZSBidG5TdGFydFR1dG9yaWFsID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydC10dXRvcmlhbCcpO1xuICBwcml2YXRlIGJ0blN0YXJ0RGlyZWN0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydC1kaXJlY3QnKTtcblxuICBwcml2YXRlIG1pc3Npb25CYWRnZSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignbWlzc2lvbi1iYWRnZScpO1xuICBwcml2YXRlIHNjb3JlUmVhZG91dCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50Pignc2NvcmUtcmVhZG91dCcpO1xuICBwcml2YXRlIG1pc3Npb25UaXRsZSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdtaXNzaW9uLXRpdGxlJyk7XG4gIHByaXZhdGUgbWlzc2lvbkRlc2MgPSBieUlkPEhUTUxEaXZFbGVtZW50PignbWlzc2lvbi1kZXNjJyk7XG4gIHByaXZhdGUgbWlzc2lvblByb2dyZXNzRmlsbCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdtaXNzaW9uLXByb2dyZXNzLWZpbGwnKTtcblxuICBwcml2YXRlIGJ0blZpZXdFcSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdmlldy1lcScpO1xuICBwcml2YXRlIGJ0blZpZXdQb2xhciA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdmlldy1wb2xhcicpO1xuICBwcml2YXRlIGFsZXJ0RXEgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2FsZXJ0LWVxJyk7XG4gIHByaXZhdGUgYWxlcnRQb2xhciA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignYWxlcnQtcG9sYXInKTtcblxuICBwcml2YXRlIHN0YWJpbGl0eVZhbHVlID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdGFiaWxpdHktdmFsdWUnKTtcbiAgcHJpdmF0ZSBzdGFiaWxpdHlCYXJGaWxsID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3N0YWJpbGl0eS1iYXItZmlsbCcpO1xuICBwcml2YXRlIHN1YkpldHMgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi1qZXRzJyk7XG4gIHByaXZhdGUgc3ViR3JzID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdWItZ3JzJyk7XG4gIHByaXZhdGUgc3ViUG9sYXIgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi1wb2xhcicpO1xuXG4gIHByaXZhdGUgc3RhdHVzQmFubmVyID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3N0YXR1cy1iYW5uZXInKTtcbiAgcHJpdmF0ZSBzdGF0dXNUZXh0ID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdGF0dXMtdGV4dCcpO1xuXG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWdsb3NzYXJ5Jyk7XG4gIHByaXZhdGUgYnRuVHV0b3JpYWwgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXR1dG9yaWFsJyk7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuICBwcml2YXRlIG11dGVHbHlwaCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignbXV0ZS1nbHlwaCcpO1xuXG4gIC8vIFR1dG9yaWFsIGNhcmRcbiAgcHJpdmF0ZSB0dXRvcmlhbENhcmQgPSBieUlkPEhUTUxFbGVtZW50PigndHV0b3JpYWwtY2FyZCcpO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcExhYmVsID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd0dXRvcmlhbC1zdGVwLWxhYmVsJyk7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZSA9IGJ5SWQ8SFRNTEhlYWRpbmdFbGVtZW50PigndHV0b3JpYWwtdGl0bGUnKTtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJvZHkgPSBieUlkPEhUTUxQYXJhZ3JhcGhFbGVtZW50PigndHV0b3JpYWwtYm9keScpO1xuICBwcml2YXRlIHR1dG9yaWFsVGFzayA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd0dXRvcmlhbC10YXNrJyk7XG4gIHByaXZhdGUgYnRuVHV0b3JpYWxTa2lwID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi10dXRvcmlhbC1za2lwJyk7XG4gIHByaXZhdGUgYnRuVHV0b3JpYWxOZXh0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi10dXRvcmlhbC1uZXh0Jyk7XG5cbiAgLy8gU2xpZGVycyAmIGNvbnRyb2xzXG4gIHByaXZhdGUgY3RybENhcmRDb3Jpb2xpcyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdjdHJsLWNhcmQtY29yaW9saXMnKTtcbiAgcHJpdmF0ZSBjdHJsQ2FyZEhlYXQgPSBieUlkPEhUTUxEaXZFbGVtZW50PignY3RybC1jYXJkLWhlYXQnKTtcbiAgcHJpdmF0ZSBjdHJsQ2FyZEFsdGl0dWRlID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2N0cmwtY2FyZC1hbHRpdHVkZScpO1xuICBwcml2YXRlIHNsaWRlckNvcmlvbGlzID0gYnlJZDxIVE1MSW5wdXRFbGVtZW50Pignc2xpZGVyLWNvcmlvbGlzJyk7XG4gIHByaXZhdGUgc2xpZGVySGVhdCA9IGJ5SWQ8SFRNTElucHV0RWxlbWVudD4oJ3NsaWRlci1oZWF0Jyk7XG4gIHByaXZhdGUgc2xpZGVyQWx0aXR1ZGUgPSBieUlkPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItYWx0aXR1ZGUnKTtcbiAgcHJpdmF0ZSB2YWxDb3Jpb2xpcyA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PigndmFsLWNvcmlvbGlzJyk7XG4gIHByaXZhdGUgdmFsSGVhdCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PigndmFsLWhlYXQnKTtcbiAgcHJpdmF0ZSB2YWxBbHRpdHVkZSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PigndmFsLWFsdGl0dWRlJyk7XG4gIHByaXZhdGUgYnRuUmVpZ25pdGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlaWduaXRlJyk7XG4gIHByaXZhdGUgcmVib3VuZFBpbGwgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3JlYm91bmQtcGlsbCcpO1xuXG4gIC8vIEV4cGxhbmF0aW9uIG1vZGFsXG4gIHByaXZhdGUgZXhwTW9kYWwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZXhwbGFuYXRpb24tbW9kYWwnKTtcbiAgcHJpdmF0ZSBleHBUYWcgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZXhwLXRhZycpO1xuICBwcml2YXRlIGV4cFRpdGxlID0gYnlJZDxIVE1MSGVhZGluZ0VsZW1lbnQ+KCdleHAtdGl0bGUnKTtcbiAgcHJpdmF0ZSBleHBCb2R5ID0gYnlJZDxIVE1MUGFyYWdyYXBoRWxlbWVudD4oJ2V4cC1ib2R5Jyk7XG4gIHByaXZhdGUgZXhwQWN0aW9uVGlwID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2V4cC1hY3Rpb24tdGlwJyk7XG4gIHByaXZhdGUgZXhwRmFjdCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdleHAtZmFjdCcpO1xuICBwcml2YXRlIGJ0bkV4cENsb3NlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1leHAtY2xvc2UnKTtcblxuICAvLyBWb2NhYiBwb3BvdmVyXG4gIHByaXZhdGUgdm9jYWJQb3BvdmVyID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3ZvY2FiLXBvcG92ZXInKTtcbiAgcHJpdmF0ZSB2b2NhYlBvcFRlcm0gPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3ZvY2FiLXBvcC10ZXJtJyk7XG4gIHByaXZhdGUgdm9jYWJQb3BEZWYgPSBieUlkPEhUTUxQYXJhZ3JhcGhFbGVtZW50Pigndm9jYWItcG9wLWRlZicpO1xuICBwcml2YXRlIHZvY2FiUG9wRmFjdCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd2b2NhYi1wb3AtZmFjdCcpO1xuICBwcml2YXRlIGJ0blZvY2FiQ2xvc2UgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXZvY2FiLWNsb3NlJyk7XG5cbiAgLy8gR2xvc3NhcnkgbW9kYWxcbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2dsb3NzYXJ5LW1vZGFsJyk7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeUNsb3NlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1nbG9zc2FyeS1jbG9zZScpO1xuXG4gIC8vIE1pc3Npb24gY29tcGxldGUgbW9kYWxcbiAgcHJpdmF0ZSBtaXNzaW9uTW9kYWwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignbWlzc2lvbi1tb2RhbCcpO1xuICBwcml2YXRlIG1pc3Npb25Nb2RhbFRpdGxlID0gYnlJZDxIVE1MSGVhZGluZ0VsZW1lbnQ+KCdtaXNzaW9uLW1vZGFsLXRpdGxlJyk7XG4gIHByaXZhdGUgbWlzc2lvbk1vZGFsQm9keSA9IGJ5SWQ8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdtaXNzaW9uLW1vZGFsLWJvZHknKTtcbiAgcHJpdmF0ZSBtaXNzaW9uTW9kYWxGYWN0ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ21pc3Npb24tbW9kYWwtZmFjdCcpO1xuICBwcml2YXRlIGJ0bk1pc3Npb25OZXh0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1taXNzaW9uLW5leHQnKTtcblxuICBwcml2YXRlIHJhZlN5bmNJZCA9IDA7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBKb3ZpYW5TaW11bGF0aW9uLCBhdWRpbzogQXVkaW9Db250cm9sbGVyKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZERvbUV2ZW50cygpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMuc3luY0Zyb21TbmFwc2hvdCh0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB0aGlzLnN0YXJ0VWlMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBPYmplY3QudmFsdWVzKFZPQ0FCVUxBUlkpKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYDxoMz4ke2VudHJ5LnRlcm19PC9oMz48cD4ke2VudHJ5LmRlZmluaXRpb259PC9wPjxkaXYgY2xhc3M9XCJnLWZhY3RcIj4ke2VudHJ5LmZhY3R9PC9kaXY+YDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbUV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydFdpdGggPSAoc2tpcFR1dG9yaWFsOiBib29sZWFuKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRHYW1lKHNraXBUdXRvcmlhbCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnRUdXRvcmlhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHN0YXJ0V2l0aChmYWxzZSkpO1xuICAgIHRoaXMuYnRuU3RhcnREaXJlY3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzdGFydFdpdGgodHJ1ZSkpO1xuXG4gICAgdGhpcy5idG5WaWV3RXEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc2V0VmlldygnZXF1YXRvcmlhbCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WaWV3UG9sYXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc2V0VmlldygncG9sYXInKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyQ29yaW9saXMuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCB2ID0gTnVtYmVyKHRoaXMuc2xpZGVyQ29yaW9saXMudmFsdWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljayh2KTtcbiAgICAgIHRoaXMuc2ltLnNldFBhcmFtcyh7IGNvcmlvbGlzOiB2IH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJIZWF0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgdiA9IE51bWJlcih0aGlzLnNsaWRlckhlYXQudmFsdWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljayh2KTtcbiAgICAgIHRoaXMuc2ltLnNldFBhcmFtcyh7IGhlYXRVcHdlbGxpbmc6IHYgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlckFsdGl0dWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgdiA9IE51bWJlcih0aGlzLnNsaWRlckFsdGl0dWRlLnZhbHVlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNsaWRlclRpY2sodik7XG4gICAgICB0aGlzLnNpbS5zZXRQYXJhbXMoeyBjbG91ZEFsdGl0dWRlOiB2IH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZWlnbml0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJSZWlnbml0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dG9yaWFsU2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0b3JpYWxOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRvcmlhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5yZXBsYXlUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUdseXBoLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FeHBDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmV4cE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk1pc3Npb25OZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMubWlzc2lvbk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uYWR2YW5jZU1pc3Npb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVm9jYWJDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnZvY2FiUG9wb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudm9jYWItYmFkZ2UnKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgY29uc3Qga2V5ID0gYnRuLmRhdGFzZXQudm9jYWI7XG4gICAgICAgIGlmIChrZXkgJiYgVk9DQUJVTEFSWVtrZXldKSB7XG4gICAgICAgICAgY29uc3QgZW50cnkgPSBWT0NBQlVMQVJZW2tleV07XG4gICAgICAgICAgdGhpcy52b2NhYlBvcFRlcm0udGV4dENvbnRlbnQgPSBlbnRyeS50ZXJtO1xuICAgICAgICAgIHRoaXMudm9jYWJQb3BEZWYudGV4dENvbnRlbnQgPSBlbnRyeS5kZWZpbml0aW9uO1xuICAgICAgICAgIHRoaXMudm9jYWJQb3BGYWN0LnRleHRDb250ZW50ID0gZW50cnkuZmFjdDtcbiAgICAgICAgICB0aGlzLnZvY2FiUG9wb3Zlci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGFjY2Vzc2liaWxpdHkgJiBxdWljayBwbGF5dGVzdGluZ1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIHN0YXJ0V2l0aChmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuc2ltLnNldFZpZXcoJ2VxdWF0b3JpYWwnKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJzInKSB0aGlzLnNpbS5zZXRWaWV3KCdwb2xhcicpO1xuICAgICAgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykgdGhpcy5zaW0udHJpZ2dlclJlaWduaXRpb24oKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy52b2NhYlBvcG92ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIGlmICghdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbignc3RhdGUtY2hhbmdlZCcsIChzbmFwOiBTaW1TdGF0ZVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnN5bmNGcm9tU25hcHNob3Qoc25hcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignc2Z4JywgKG5hbWU6IHN0cmluZykgPT4ge1xuICAgICAgc3dpdGNoIChuYW1lKSB7XG4gICAgICAgIGNhc2UgJ3RoZXJtYWwtc3VyZ2UnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVRoZXJtYWxTdXJnZSgpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdwcmVzc3VyZS1yZWJvdW5kJzpcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQcmVzc3VyZVJlYm91bmQoKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnbWVyZ2Utc3VjY2Vzcyc6XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5TWVyZ2VTdWNjZXNzKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3ZvcnRleC1jb2xsYXBzZSc6XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Vm9ydGV4Q29sbGFwc2UoKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAncmVpZ25pdGUnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVJlaWduaXRlKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ21pc3Npb24tY29tcGxldGUnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheU1pc3Npb25Db21wbGV0ZSgpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3Nob3ctZXhwbGFuYXRpb24nLCAoaWQ6IEV4cGxhbmF0aW9uQ29udGVudFsnaWQnXSkgPT4ge1xuICAgICAgY29uc3QgZXhwID0gRVhQTEFOQVRJT05TW2lkXTtcbiAgICAgIGlmICghZXhwKSByZXR1cm47XG4gICAgICB0aGlzLmV4cFRhZy50ZXh0Q29udGVudCA9IGV4cC50YWc7XG4gICAgICB0aGlzLmV4cFRpdGxlLnRleHRDb250ZW50ID0gZXhwLnRpdGxlO1xuICAgICAgdGhpcy5leHBCb2R5LnRleHRDb250ZW50ID0gZXhwLmJvZHk7XG4gICAgICB0aGlzLmV4cEFjdGlvblRpcC50ZXh0Q29udGVudCA9IGV4cC5hY3Rpb25UaXA7XG4gICAgICB0aGlzLmV4cEZhY3QudGV4dENvbnRlbnQgPSBleHAuZmFjdDtcbiAgICAgIHRoaXMuZXhwTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignbWlzc2lvbi1jb21wbGV0ZScsIChtaXNzaW9uOiBNaXNzaW9uU2NlbmFyaW8pID0+IHtcbiAgICAgIHRoaXMubWlzc2lvbk1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLnRpdGxlfSBDb21wbGV0ZSFgO1xuICAgICAgdGhpcy5taXNzaW9uTW9kYWxCb2R5LnRleHRDb250ZW50ID0gbWlzc2lvbi5jb21wbGV0ZUJvZHk7XG4gICAgICB0aGlzLm1pc3Npb25Nb2RhbEZhY3QudGV4dENvbnRlbnQgPSBtaXNzaW9uLmNvbXBsZXRlRmFjdDtcbiAgICAgIGNvbnN0IGlzTGFzdCA9IG1pc3Npb24uaWQgPj0gTUlTU0lPTlMubGVuZ3RoO1xuICAgICAgdGhpcy5idG5NaXNzaW9uTmV4dC50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdFbnRlciBPcGVuIExhYiBNb2RlIFx1MjE5MicgOiBgU3RhcnQgTWlzc2lvbiAke21pc3Npb24uaWQgKyAxfSBcdTIxOTJgO1xuICAgICAgdGhpcy5taXNzaW9uTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0VWlMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zeW5jRnJvbVNuYXBzaG90KHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgfVxuICAgICAgdGhpcy5yYWZTeW5jSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZlN5bmNJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jRnJvbVNuYXBzaG90KHNuYXA6IFNpbVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzUGxheWluZyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICB0aGlzLm11dGVHbHlwaC50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcblxuICAgIGlmICghaXNQbGF5aW5nKSByZXR1cm47XG5cbiAgICAvLyBNaXNzaW9uIHBhbmVsXG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3NuYXAubWlzc2lvbkluZGV4XTtcbiAgICB0aGlzLm1pc3Npb25CYWRnZS50ZXh0Q29udGVudCA9IHNuYXAuYWxsTWlzc2lvbnNDb21wbGV0ZVxuICAgICAgPyAnT1BFTiBMQUIgTU9ERSdcbiAgICAgIDogYE1JU1NJT04gJHttaXNzaW9uLmlkfS8ke01JU1NJT05TLmxlbmd0aH1gO1xuICAgIHRoaXMuc2NvcmVSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7c25hcC5zY29yZX0gUFRTYDtcbiAgICB0aGlzLm1pc3Npb25UaXRsZS50ZXh0Q29udGVudCA9IHNuYXAuYWxsTWlzc2lvbnNDb21wbGV0ZVxuICAgICAgPyAnRnJlZSBQbGFuZXRhcnkgUmVzZWFyY2gnXG4gICAgICA6IG1pc3Npb24udGl0bGU7XG4gICAgdGhpcy5taXNzaW9uRGVzYy50ZXh0Q29udGVudCA9IHNuYXAuYWxsTWlzc2lvbnNDb21wbGV0ZVxuICAgICAgPyAnRXhwZXJpbWVudCB3aXRoIEp1cGl0ZXJcXCdzIGpldCBzdHJlYW1zLCBzdG9ybXMgJiBwb2xhciBvY3RhZ29uISdcbiAgICAgIDogbWlzc2lvbi5zaG9ydERlc2M7XG4gICAgdGhpcy5taXNzaW9uUHJvZ3Jlc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChzbmFwLm1pc3Npb25Qcm9ncmVzcyAqIDEwMCl9JWA7XG5cbiAgICAvLyBWaWV3IHN3aXRjaGVyICYgb3RoZXItdmlldyBtaW5pLWluZGljYXRvclxuICAgIGNvbnN0IGlzRXEgPSBzbmFwLnZpZXcgPT09ICdlcXVhdG9yaWFsJztcbiAgICB0aGlzLmJ0blZpZXdFcS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpc0VxKTtcbiAgICB0aGlzLmJ0blZpZXdFcS5zZXRBdHRyaWJ1dGUoJ2FyaWEtc2VsZWN0ZWQnLCBTdHJpbmcoaXNFcSkpO1xuICAgIHRoaXMuYnRuVmlld1BvbGFyLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFpc0VxKTtcbiAgICB0aGlzLmJ0blZpZXdQb2xhci5zZXRBdHRyaWJ1dGUoJ2FyaWEtc2VsZWN0ZWQnLCBTdHJpbmcoIWlzRXEpKTtcblxuICAgIHRoaXMuYWxlcnRFcS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhKHNuYXAub3RoZXJWaWV3QWxlcnQgJiYgIWlzRXEpKTtcbiAgICB0aGlzLmFsZXJ0UG9sYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIShzbmFwLm90aGVyVmlld0FsZXJ0ICYmIGlzRXEpKTtcblxuICAgIC8vIFN0YWJpbGl0eSByZWFkb3V0XG4gICAgdGhpcy5zdGFiaWxpdHlWYWx1ZS50ZXh0Q29udGVudCA9IGAke3NuYXAuc3RhYmlsaXR5fSVgO1xuICAgIHRoaXMuc3RhYmlsaXR5VmFsdWUuc3R5bGUuY29sb3IgPVxuICAgICAgc25hcC5zdGFiaWxpdHkgPj0gNzUgPyAnIzRmZTM5ZCcgOiBzbmFwLnN0YWJpbGl0eSA+PSA1MCA/ICcjZjJhNjQ5JyA6ICcjZmY1ZTViJztcbiAgICB0aGlzLnN0YWJpbGl0eUJhckZpbGwuc3R5bGUud2lkdGggPSBgJHtzbmFwLnN0YWJpbGl0eX0lYDtcbiAgICB0aGlzLnN1YkpldHMudGV4dENvbnRlbnQgPSBgSmV0cyAke3NuYXAuamV0U3RhYmlsaXR5fSVgO1xuICAgIHRoaXMuc3ViR3JzLnRleHRDb250ZW50ID0gYFJlZCBTcG90ICR7c25hcC5ncnNTdGFiaWxpdHl9JWA7XG4gICAgdGhpcy5zdWJQb2xhci50ZXh0Q29udGVudCA9IGBQb2xhciAke3NuYXAucG9sYXJTdGFiaWxpdHl9JWA7XG5cbiAgICAvLyBTdGF0dXMgYmFubmVyXG4gICAgdGhpcy5zdGF0dXNUZXh0LnRleHRDb250ZW50ID0gc25hcC5zdGF0dXNNZXNzYWdlO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0LXN1cmdlJywgc25hcC5zdGF0dXNMZXZlbCA9PT0gJ3N1cmdlJyk7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnYWxlcnQtZG9ybWFudCcsIHNuYXAuc3RhdHVzTGV2ZWwgPT09ICdkb3JtYW50Jyk7XG5cbiAgICAvLyBTeW5jIHNsaWRlcnMgKGF2b2lkIHN0b21waW5nIGFjdGl2ZSBkcmFnKVxuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnNsaWRlckNvcmlvbGlzKSB7XG4gICAgICB0aGlzLnNsaWRlckNvcmlvbGlzLnZhbHVlID0gU3RyaW5nKHNuYXAucGFyYW1zLmNvcmlvbGlzKTtcbiAgICB9XG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuc2xpZGVySGVhdCkge1xuICAgICAgdGhpcy5zbGlkZXJIZWF0LnZhbHVlID0gU3RyaW5nKHNuYXAucGFyYW1zLmhlYXRVcHdlbGxpbmcpO1xuICAgIH1cbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJBbHRpdHVkZSkge1xuICAgICAgdGhpcy5zbGlkZXJBbHRpdHVkZS52YWx1ZSA9IFN0cmluZyhzbmFwLnBhcmFtcy5jbG91ZEFsdGl0dWRlKTtcbiAgICB9XG4gICAgdGhpcy52YWxDb3Jpb2xpcy50ZXh0Q29udGVudCA9IGAke3NuYXAucGFyYW1zLmNvcmlvbGlzfSVgO1xuICAgIHRoaXMudmFsSGVhdC50ZXh0Q29udGVudCA9IGAke3NuYXAucGFyYW1zLmhlYXRVcHdlbGxpbmd9JWA7XG4gICAgdGhpcy52YWxBbHRpdHVkZS50ZXh0Q29udGVudCA9IGAke3NuYXAucGFyYW1zLmNsb3VkQWx0aXR1ZGV9JWA7XG5cbiAgICAvLyBVcmdlbnQgcHVsc2Ugb24gVGhlcm1hbCBSZS1pZ25pdGlvbiB3aGVuIGRvcm1hbnRcbiAgICB0aGlzLmJ0blJlaWduaXRlLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHNuYXAuc3Rvcm1TdGF0ZSA9PT0gJ2Rvcm1hbnQnKTtcblxuICAgIC8vIFByZXNzdXJlIFJlYm91bmQgcGlsbCBmZWVkYmFja1xuICAgIGNvbnN0IHJlYm91bmRBY3RpdmUgPSBzbmFwLnByZXNzdXJlUmVib3VuZEZsYXNoID4gMC4xO1xuICAgIHRoaXMucmVib3VuZFBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnZmlyZWQnLCByZWJvdW5kQWN0aXZlKTtcbiAgICB0aGlzLnJlYm91bmRQaWxsLnRleHRDb250ZW50ID0gcmVib3VuZEFjdGl2ZVxuICAgICAgPyAnXHUyNkExIFByZXNzdXJlIFJlYm91bmQgRmlyZWQhJ1xuICAgICAgOiBzbmFwLnN0b3JtU3RhdGUgPT09ICdzcGxpdCdcbiAgICAgICAgPyAnU2xpZGUgZmFzdCB0byBtZXJnZSB0d2lucyEnXG4gICAgICAgIDogJ1NoaWZ0IGZhc3Q6IFByZXNzdXJlIFJlYm91bmQnO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgQ2FyZFxuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzbmFwLnR1dG9yaWFsQWN0aXZlKTtcbiAgICB0aGlzLmN0cmxDYXJkQ29yaW9saXMuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0Jyk7XG4gICAgdGhpcy5jdHJsQ2FyZEhlYXQuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0Jyk7XG4gICAgdGhpcy5jdHJsQ2FyZEFsdGl0dWRlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodCcpO1xuXG4gICAgaWYgKHNuYXAudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzbmFwLnR1dG9yaWFsU3RlcF07XG4gICAgICBjb25zdCBkb25lID0gc3RlcC5pc0NvbXBsZXRlKHRoaXMuc2ltLnR1dG9yaWFsQ3R4KTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwTGFiZWwudGV4dENvbnRlbnQgPSBgVFVUT1JJQUwgJHtzbmFwLnR1dG9yaWFsU3RlcCArIDF9IC8gJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMudHV0b3JpYWxUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgICB0aGlzLnR1dG9yaWFsQm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICAgIHRoaXMudHV0b3JpYWxUYXNrLnRleHRDb250ZW50ID0gZG9uZSA/IGBcdTI3MTMgJHtzdGVwLnRhc2tUZXh0fWAgOiBzdGVwLnRhc2tUZXh0O1xuICAgICAgdGhpcy50dXRvcmlhbFRhc2suY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIGRvbmUpO1xuICAgICAgdGhpcy5idG5UdXRvcmlhbE5leHQudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBNaXNzaW9uIDEgXHUyMTkyJyA6ICdOZXh0IFN0ZXAgXHUyMTkyJztcblxuICAgICAgaWYgKHN0ZXAuaGlnaGxpZ2h0Q29udHJvbCA9PT0gJ2NvcmlvbGlzJykgdGhpcy5jdHJsQ2FyZENvcmlvbGlzLmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodCcpO1xuICAgICAgaWYgKHN0ZXAuaGlnaGxpZ2h0Q29udHJvbCA9PT0gJ2hlYXQnKSB0aGlzLmN0cmxDYXJkSGVhdC5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQnKTtcbiAgICAgIGlmIChzdGVwLmhpZ2hsaWdodENvbnRyb2wgPT09ICdhbHRpdHVkZScpIHRoaXMuY3RybENhcmRBbHRpdHVkZS5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZlN5bmNJZCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtBQUs7QUFDaEMsWUFBSSxFQUFFLFFBQVEsaUJBQWlCLEVBQUcsU0FBUSxVQUFVLElBQUksT0FBTztBQUFBLFlBQzFELFFBQU8sUUFBUSxRQUFRLEdBQUc7QUFBQSxNQUNqQztBQVNBLGVBQVNBLGdCQUFlO0FBQ3RCLGFBQUssVUFBVSxJQUFJLE9BQU87QUFDMUIsYUFBSyxlQUFlO0FBQUEsTUFDdEI7QUFTQSxNQUFBQSxjQUFhLFVBQVUsYUFBYSxTQUFTLGFBQWE7QUFDeEQsWUFBSSxRQUFRLENBQUMsR0FDVCxRQUNBO0FBRUosWUFBSSxLQUFLLGlCQUFpQixFQUFHLFFBQU87QUFFcEMsYUFBSyxRQUFTLFNBQVMsS0FBSyxTQUFVO0FBQ3BDLGNBQUksSUFBSSxLQUFLLFFBQVEsSUFBSSxFQUFHLE9BQU0sS0FBSyxTQUFTLEtBQUssTUFBTSxDQUFDLElBQUksSUFBSTtBQUFBLFFBQ3RFO0FBRUEsWUFBSSxPQUFPLHVCQUF1QjtBQUNoQyxpQkFBTyxNQUFNLE9BQU8sT0FBTyxzQkFBc0IsTUFBTSxDQUFDO0FBQUEsUUFDMUQ7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxZQUFZLFNBQVMsVUFBVSxPQUFPO0FBQzNELFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUSxPQUNoQyxXQUFXLEtBQUssUUFBUSxHQUFHO0FBRS9CLFlBQUksQ0FBQyxTQUFVLFFBQU8sQ0FBQztBQUN2QixZQUFJLFNBQVMsR0FBSSxRQUFPLENBQUMsU0FBUyxFQUFFO0FBRXBDLGlCQUFTLElBQUksR0FBRyxJQUFJLFNBQVMsUUFBUSxLQUFLLElBQUksTUFBTSxDQUFDLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDbEUsYUFBRyxDQUFDLElBQUksU0FBUyxDQUFDLEVBQUU7QUFBQSxRQUN0QjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLGdCQUFnQixTQUFTLGNBQWMsT0FBTztBQUNuRSxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVEsT0FDaEMsWUFBWSxLQUFLLFFBQVEsR0FBRztBQUVoQyxZQUFJLENBQUMsVUFBVyxRQUFPO0FBQ3ZCLFlBQUksVUFBVSxHQUFJLFFBQU87QUFDekIsZUFBTyxVQUFVO0FBQUEsTUFDbkI7QUFTQSxNQUFBQSxjQUFhLFVBQVUsT0FBTyxTQUFTLEtBQUssT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUk7QUFDckUsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxLQUFLLFFBQVEsR0FBRyxFQUFHLFFBQU87QUFFL0IsWUFBSSxZQUFZLEtBQUssUUFBUSxHQUFHLEdBQzVCLE1BQU0sVUFBVSxRQUNoQixNQUNBO0FBRUosWUFBSSxVQUFVLElBQUk7QUFDaEIsY0FBSSxVQUFVLEtBQU0sTUFBSyxlQUFlLE9BQU8sVUFBVSxJQUFJLFFBQVcsSUFBSTtBQUU1RSxrQkFBUSxLQUFLO0FBQUEsWUFDWCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxPQUFPLEdBQUc7QUFBQSxZQUNyRCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLEVBQUUsR0FBRztBQUFBLFlBQ3pELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUM3RCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUNqRSxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQ3JFLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxVQUMzRTtBQUVBLGVBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxNQUFNLE1BQUssQ0FBQyxHQUFHLElBQUksS0FBSyxLQUFLO0FBQ2xELGlCQUFLLElBQUksQ0FBQyxJQUFJLFVBQVUsQ0FBQztBQUFBLFVBQzNCO0FBRUEsb0JBQVUsR0FBRyxNQUFNLFVBQVUsU0FBUyxJQUFJO0FBQUEsUUFDNUMsT0FBTztBQUNMLGNBQUksU0FBUyxVQUFVLFFBQ25CO0FBRUosZUFBSyxJQUFJLEdBQUcsSUFBSSxRQUFRLEtBQUs7QUFDM0IsZ0JBQUksVUFBVSxDQUFDLEVBQUUsS0FBTSxNQUFLLGVBQWUsT0FBTyxVQUFVLENBQUMsRUFBRSxJQUFJLFFBQVcsSUFBSTtBQUVsRixvQkFBUSxLQUFLO0FBQUEsY0FDWCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxPQUFPO0FBQUc7QUFBQSxjQUNwRCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFBRztBQUFBLGNBQ3hELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSSxFQUFFO0FBQUc7QUFBQSxjQUM1RCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUksSUFBSSxFQUFFO0FBQUc7QUFBQSxjQUNoRTtBQUNFLG9CQUFJLENBQUMsS0FBTSxNQUFLLElBQUksR0FBRyxPQUFPLElBQUksTUFBTSxNQUFLLENBQUMsR0FBRyxJQUFJLEtBQUssS0FBSztBQUM3RCx1QkFBSyxJQUFJLENBQUMsSUFBSSxVQUFVLENBQUM7QUFBQSxnQkFDM0I7QUFFQSwwQkFBVSxDQUFDLEVBQUUsR0FBRyxNQUFNLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSTtBQUFBLFlBQ3BEO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVdBLE1BQUFBLGNBQWEsVUFBVSxLQUFLLFNBQVMsR0FBRyxPQUFPLElBQUksU0FBUztBQUMxRCxlQUFPLFlBQVksTUFBTSxPQUFPLElBQUksU0FBUyxLQUFLO0FBQUEsTUFDcEQ7QUFXQSxNQUFBQSxjQUFhLFVBQVUsT0FBTyxTQUFTLEtBQUssT0FBTyxJQUFJLFNBQVM7QUFDOUQsZUFBTyxZQUFZLE1BQU0sT0FBTyxJQUFJLFNBQVMsSUFBSTtBQUFBLE1BQ25EO0FBWUEsTUFBQUEsY0FBYSxVQUFVLGlCQUFpQixTQUFTLGVBQWUsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN4RixZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLEtBQUssUUFBUSxHQUFHLEVBQUcsUUFBTztBQUMvQixZQUFJLENBQUMsSUFBSTtBQUNQLHFCQUFXLE1BQU0sR0FBRztBQUNwQixpQkFBTztBQUFBLFFBQ1Q7QUFFQSxZQUFJLFlBQVksS0FBSyxRQUFRLEdBQUc7QUFFaEMsWUFBSSxVQUFVLElBQUk7QUFDaEIsY0FDRSxVQUFVLE9BQU8sT0FDaEIsQ0FBQyxRQUFRLFVBQVUsVUFDbkIsQ0FBQyxXQUFXLFVBQVUsWUFBWSxVQUNuQztBQUNBLHVCQUFXLE1BQU0sR0FBRztBQUFBLFVBQ3RCO0FBQUEsUUFDRixPQUFPO0FBQ0wsbUJBQVMsSUFBSSxHQUFHLFNBQVMsQ0FBQyxHQUFHLFNBQVMsVUFBVSxRQUFRLElBQUksUUFBUSxLQUFLO0FBQ3ZFLGdCQUNFLFVBQVUsQ0FBQyxFQUFFLE9BQU8sTUFDbkIsUUFBUSxDQUFDLFVBQVUsQ0FBQyxFQUFFLFFBQ3RCLFdBQVcsVUFBVSxDQUFDLEVBQUUsWUFBWSxTQUNyQztBQUNBLHFCQUFPLEtBQUssVUFBVSxDQUFDLENBQUM7QUFBQSxZQUMxQjtBQUFBLFVBQ0Y7QUFLQSxjQUFJLE9BQU8sT0FBUSxNQUFLLFFBQVEsR0FBRyxJQUFJLE9BQU8sV0FBVyxJQUFJLE9BQU8sQ0FBQyxJQUFJO0FBQUEsY0FDcEUsWUFBVyxNQUFNLEdBQUc7QUFBQSxRQUMzQjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLHFCQUFxQixTQUFTLG1CQUFtQixPQUFPO0FBQzdFLFlBQUk7QUFFSixZQUFJLE9BQU87QUFDVCxnQkFBTSxTQUFTLFNBQVMsUUFBUTtBQUNoQyxjQUFJLEtBQUssUUFBUSxHQUFHLEVBQUcsWUFBVyxNQUFNLEdBQUc7QUFBQSxRQUM3QyxPQUFPO0FBQ0wsZUFBSyxVQUFVLElBQUksT0FBTztBQUMxQixlQUFLLGVBQWU7QUFBQSxRQUN0QjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBS0EsTUFBQUEsY0FBYSxVQUFVLE1BQU1BLGNBQWEsVUFBVTtBQUNwRCxNQUFBQSxjQUFhLFVBQVUsY0FBY0EsY0FBYSxVQUFVO0FBSzVELE1BQUFBLGNBQWEsV0FBVztBQUt4QixNQUFBQSxjQUFhLGVBQWVBO0FBSzVCLFVBQUksZ0JBQWdCLE9BQU8sUUFBUTtBQUNqQyxlQUFPLFVBQVVBO0FBQUEsTUFDbkI7QUFBQTtBQUFBOzs7QUMvVUEsTUFBQUMsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUOzs7QUN4RkEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMWJPLE1BQU0sa0JBQU4sTUFBc0I7QUFBQSxJQUNuQjtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsV0FBVztBQUFBLElBQ1gsbUJBQW1CO0FBQUEsSUFFM0IsY0FBYztBQUNaLFdBQUssUUFBUSxZQUFZO0FBQUEsUUFDdkIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQWEsT0FBc0I7QUFDakMsVUFBSSxLQUFLLE9BQVE7QUFDakIsV0FBSyxTQUFTO0FBQ2QsVUFBSTtBQUNGLGNBQU0sS0FBSyxNQUFNLEtBQUs7QUFBQSxVQUNwQixTQUFTO0FBQUEsUUFDWCxDQUFDO0FBQUEsTUFDSCxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixXQUFLLE1BQU0sT0FBTztBQUNsQixVQUFJLENBQUMsS0FBSyxVQUFVO0FBQ2xCLGFBQUssV0FBVztBQUNoQixhQUFLLE1BQU0sUUFBUSxXQUFXLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ3pFO0FBQUEsSUFDRjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxNQUFNLE9BQU87QUFDbEIsWUFBTSxZQUFZLEtBQUssTUFBTSxXQUFXO0FBQ3hDLFVBQUksQ0FBQyxhQUFhLENBQUMsS0FBSyxVQUFVO0FBQ2hDLGFBQUssa0JBQWtCO0FBQUEsTUFDekI7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLLE1BQU0sUUFBUTtBQUFBLElBQzVCO0FBQUEsSUFFUSxTQUFzRDtBQUM1RCxVQUFJLEtBQUssTUFBTSxRQUFRLEVBQUcsUUFBTztBQUNqQyxZQUFNLE1BQU0sS0FBSyxNQUFNO0FBQ3ZCLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsVUFBSSxDQUFDLE9BQU8sQ0FBQyxPQUFPLElBQUksVUFBVSxVQUFXLFFBQU87QUFDcEQsYUFBTyxFQUFFLEtBQUssSUFBSTtBQUFBLElBQ3BCO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixZQUFNLFNBQVMsS0FBSyxPQUFPO0FBQzNCLFVBQUksQ0FBQyxPQUFRO0FBQ2IsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBQ2hCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLEtBQUssR0FBRztBQUNyQyxVQUFJLFVBQVUsNkJBQTZCLEtBQUssTUFBTSxJQUFJO0FBQzFELFdBQUssS0FBSyxlQUFlLE1BQU8sR0FBRztBQUNuQyxXQUFLLEtBQUssd0JBQXdCLE1BQU0sTUFBTSxJQUFJO0FBQ2xELFdBQUssS0FBSyw2QkFBNkIsTUFBTyxNQUFNLEtBQUs7QUFDekQsVUFBSSxRQUFRLElBQUk7QUFDaEIsV0FBSyxRQUFRLEdBQUc7QUFDaEIsVUFBSSxNQUFNLEdBQUc7QUFDYixVQUFJLEtBQUssTUFBTSxJQUFJO0FBQUEsSUFDckI7QUFBQSxJQUVPLGVBQWUsYUFBMkI7QUFDL0MsWUFBTSxRQUFRLFlBQVksSUFBSTtBQUM5QixVQUFJLFFBQVEsS0FBSyxtQkFBbUIsR0FBSTtBQUN4QyxXQUFLLG1CQUFtQjtBQUV4QixZQUFNLFNBQVMsS0FBSyxPQUFPO0FBQzNCLFVBQUksQ0FBQyxPQUFRO0FBQ2IsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBQ2hCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFVBQUksT0FBTztBQUNYLFlBQU0sT0FBTyxNQUFPLGNBQWMsTUFBTztBQUN6QyxVQUFJLFVBQVUsZUFBZSxNQUFNLEdBQUc7QUFDdEMsV0FBSyxLQUFLLGVBQWUsTUFBTyxHQUFHO0FBQ25DLFdBQUssS0FBSyx3QkFBd0IsTUFBTSxNQUFNLElBQUs7QUFDbkQsV0FBSyxLQUFLLDZCQUE2QixNQUFPLE1BQU0sS0FBSztBQUN6RCxVQUFJLFFBQVEsSUFBSTtBQUNoQixXQUFLLFFBQVEsR0FBRztBQUNoQixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8sbUJBQXlCO0FBQzlCLFlBQU0sU0FBUyxLQUFLLE9BQU87QUFDM0IsVUFBSSxDQUFDLE9BQVE7QUFDYixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFDaEIsWUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLFlBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLElBQUksR0FBRztBQUNwQyxVQUFJLFVBQVUsNkJBQTZCLEtBQUssTUFBTSxJQUFJO0FBQzFELFVBQUksVUFBVSw2QkFBNkIsSUFBSSxNQUFNLEdBQUc7QUFDeEQsYUFBTyxPQUFPO0FBQ2QsYUFBTyxVQUFVLGVBQWUsS0FBSyxHQUFHO0FBQ3hDLGFBQU8sVUFBVSw2QkFBNkIsS0FBSyxNQUFNLElBQUk7QUFDN0QsYUFBTyxVQUFVLDZCQUE2QixLQUFLLE1BQU0sR0FBRztBQUM1RCxXQUFLLEtBQUssZUFBZSxNQUFPLEdBQUc7QUFDbkMsV0FBSyxLQUFLLHdCQUF3QixNQUFNLE1BQU0sSUFBSTtBQUNsRCxXQUFLLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBQ3hELFVBQUksUUFBUSxNQUFNO0FBQ2xCLGFBQU8sUUFBUSxJQUFJO0FBQ25CLFdBQUssUUFBUSxHQUFHO0FBQ2hCLFVBQUksTUFBTSxHQUFHO0FBQ2IsVUFBSSxLQUFLLE1BQU0sSUFBSTtBQUFBLElBQ3JCO0FBQUEsSUFFTyxzQkFBNEI7QUFDakMsWUFBTSxTQUFTLEtBQUssT0FBTztBQUMzQixVQUFJLENBQUMsT0FBUTtBQUNiLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLE1BQU0sSUFBSTtBQUNoQixZQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsWUFBTSxPQUFPLElBQUksV0FBVztBQUM1QixVQUFJLE9BQU87QUFDWCxVQUFJLFVBQVUsZUFBZSxLQUFLLEdBQUc7QUFDckMsVUFBSSxVQUFVLDZCQUE2QixLQUFLLE1BQU0sSUFBSTtBQUMxRCxVQUFJLFVBQVUsNkJBQTZCLEtBQUssTUFBTSxJQUFJO0FBQzFELFdBQUssS0FBSyxlQUFlLE1BQU8sR0FBRztBQUNuQyxXQUFLLEtBQUssd0JBQXdCLEtBQUssTUFBTSxJQUFJO0FBQ2pELFdBQUssS0FBSyw2QkFBNkIsTUFBTyxNQUFNLElBQUk7QUFDeEQsVUFBSSxRQUFRLElBQUk7QUFDaEIsV0FBSyxRQUFRLEdBQUc7QUFDaEIsVUFBSSxNQUFNLEdBQUc7QUFDYixVQUFJLEtBQUssTUFBTSxJQUFJO0FBQUEsSUFDckI7QUFBQSxJQUVPLG1CQUF5QjtBQUM5QixZQUFNLFNBQVMsS0FBSyxPQUFPO0FBQzNCLFVBQUksQ0FBQyxPQUFRO0FBQ2IsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBQ2hCLFlBQU0sUUFBUSxDQUFDLEtBQUssUUFBUSxNQUFNO0FBQ2xDLFlBQU0sUUFBUSxDQUFDLE1BQU0sTUFBTTtBQUN6QixjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixZQUFJLE9BQU87QUFDWCxjQUFNLElBQUksTUFBTSxJQUFJO0FBQ3BCLFlBQUksVUFBVSxlQUFlLE1BQU0sQ0FBQztBQUNwQyxhQUFLLEtBQUssZUFBZSxNQUFPLENBQUM7QUFDakMsYUFBSyxLQUFLLHdCQUF3QixNQUFNLElBQUksSUFBSTtBQUNoRCxhQUFLLEtBQUssNkJBQTZCLE1BQU8sSUFBSSxJQUFJO0FBQ3RELFlBQUksUUFBUSxJQUFJO0FBQ2hCLGFBQUssUUFBUSxHQUFHO0FBQ2hCLFlBQUksTUFBTSxDQUFDO0FBQ1gsWUFBSSxLQUFLLElBQUksR0FBRztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxxQkFBMkI7QUFDaEMsWUFBTSxTQUFTLEtBQUssT0FBTztBQUMzQixVQUFJLENBQUMsT0FBUTtBQUNiLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLE1BQU0sSUFBSTtBQUNoQixZQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsWUFBTSxPQUFPLElBQUksV0FBVztBQUM1QixVQUFJLE9BQU87QUFDWCxVQUFJLFVBQVUsZUFBZSxLQUFLLEdBQUc7QUFDckMsVUFBSSxVQUFVLDZCQUE2QixJQUFJLE1BQU0sSUFBSTtBQUN6RCxXQUFLLEtBQUssZUFBZSxNQUFPLEdBQUc7QUFDbkMsV0FBSyxLQUFLLHdCQUF3QixNQUFNLE1BQU0sSUFBSTtBQUNsRCxXQUFLLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBQ3hELFVBQUksUUFBUSxJQUFJO0FBQ2hCLFdBQUssUUFBUSxHQUFHO0FBQ2hCLFVBQUksTUFBTSxHQUFHO0FBQ2IsVUFBSSxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3BCO0FBQUEsSUFFTyxlQUFxQjtBQUMxQixZQUFNLFNBQVMsS0FBSyxPQUFPO0FBQzNCLFVBQUksQ0FBQyxPQUFRO0FBQ2IsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBQ2hCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFVBQUksT0FBTztBQUNYLFlBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxhQUFPLE9BQU87QUFDZCxhQUFPLFVBQVUsZUFBZSxLQUFLLEdBQUc7QUFDeEMsYUFBTyxVQUFVLDZCQUE2QixNQUFNLE1BQU0sSUFBSTtBQUM5RCxVQUFJLFVBQVUsZUFBZSxLQUFLLEdBQUc7QUFDckMsVUFBSSxVQUFVLDZCQUE2QixLQUFLLE1BQU0sSUFBSTtBQUMxRCxXQUFLLEtBQUssZUFBZSxNQUFPLEdBQUc7QUFDbkMsV0FBSyxLQUFLLHdCQUF3QixNQUFNLE1BQU0sSUFBSTtBQUNsRCxXQUFLLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBQ3hELFVBQUksUUFBUSxNQUFNO0FBQ2xCLGFBQU8sUUFBUSxJQUFJO0FBQ25CLFdBQUssUUFBUSxHQUFHO0FBQ2hCLFVBQUksTUFBTSxHQUFHO0FBQ2IsVUFBSSxLQUFLLE1BQU0sSUFBSTtBQUFBLElBQ3JCO0FBQUEsSUFFTyxzQkFBNEI7QUFDakMsWUFBTSxTQUFTLEtBQUssT0FBTztBQUMzQixVQUFJLENBQUMsT0FBUTtBQUNiLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLE1BQU0sSUFBSTtBQUNoQixZQUFNLFFBQVEsQ0FBQyxLQUFLLFFBQVEsUUFBUSxHQUFHO0FBQ3ZDLFlBQU0sUUFBUSxDQUFDLE1BQU0sTUFBTTtBQUN6QixjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixZQUFJLE9BQU87QUFDWCxjQUFNLElBQUksTUFBTSxJQUFJO0FBQ3BCLFlBQUksVUFBVSxlQUFlLE1BQU0sQ0FBQztBQUNwQyxhQUFLLEtBQUssZUFBZSxNQUFPLENBQUM7QUFDakMsYUFBSyxLQUFLLHdCQUF3QixNQUFNLElBQUksSUFBSTtBQUNoRCxhQUFLLEtBQUssNkJBQTZCLE1BQU8sSUFBSSxJQUFJO0FBQ3RELFlBQUksUUFBUSxJQUFJO0FBQ2hCLGFBQUssUUFBUSxHQUFHO0FBQ2hCLFlBQUksTUFBTSxDQUFDO0FBQ1gsWUFBSSxLQUFLLElBQUksSUFBSTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjs7O0FDeE9BLHNCQUFtQjtBQVluQixNQUFNLFFBQXNCO0FBQUEsSUFDMUIsRUFBRSxNQUFNLHFCQUFxQixXQUFXLElBQUksVUFBVSxNQUFNLE1BQU0sVUFBVSxTQUFTLEdBQUssYUFBYSxTQUFTO0FBQUEsSUFDaEgsRUFBRSxNQUFNLG9CQUFvQixXQUFXLEdBQUcsVUFBVSxNQUFNLE1BQU0sVUFBVSxTQUFTLE1BQU0sYUFBYSxTQUFTO0FBQUEsSUFDL0csRUFBRSxNQUFNLHNCQUFzQixXQUFXLElBQUksVUFBVSxNQUFNLE1BQU0sVUFBVSxTQUFTLE1BQU0sYUFBYSxTQUFTO0FBQUEsSUFDbEgsRUFBRSxNQUFNLG1CQUFtQixXQUFXLEdBQUcsVUFBVSxNQUFNLE1BQU0sVUFBVSxTQUFTLEtBQUssYUFBYSxTQUFTO0FBQUEsSUFDN0csRUFBRSxNQUFNLHNCQUFzQixXQUFXLElBQUksVUFBVSxNQUFNLE1BQU0sVUFBVSxTQUFTLE1BQU0sYUFBYSxTQUFTO0FBQUEsSUFDbEgsRUFBRSxNQUFNLG9CQUFvQixXQUFXLEdBQUcsVUFBVSxNQUFNLE1BQU0sVUFBVSxTQUFTLE1BQU0sYUFBYSxTQUFTO0FBQUEsRUFDakg7QUFVTyxNQUFNLGNBQU4sY0FBMEIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDcEM7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBLGNBQStDLENBQUM7QUFBQSxJQUNoRCxhQUF3QyxDQUFDO0FBQUEsSUFDekMsUUFBeUYsQ0FBQztBQUFBLElBQzFGO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxhQUF5QyxDQUFDO0FBQUEsSUFDMUM7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLFVBQW9CLENBQUM7QUFBQSxJQUNyQixXQUFXO0FBQUEsSUFDWCxhQUFhO0FBQUEsSUFDYixXQUFXO0FBQUEsSUFDWCxRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFFaEIsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLGNBQWMsQ0FBQztBQUFBLElBQzlCO0FBQUEsSUFFTyxlQUFlLEtBQTZCO0FBQ2pELFdBQUssTUFBTTtBQUFBLElBQ2I7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLFlBQVksc0NBQXNDO0FBQ2xFLFdBQUssS0FBSyxNQUFNLFlBQVksdUNBQXVDO0FBQ25FLFdBQUssS0FBSyxNQUFNLE9BQU8sbUNBQW1DO0FBQzFELFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFBQSxJQUMvRDtBQUFBLElBRU8sU0FBZTtBQUNwQixXQUFLLGNBQWMsQ0FBQztBQUNwQixXQUFLLGFBQWEsQ0FBQztBQUNuQixXQUFLLFFBQVEsQ0FBQztBQUNkLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssVUFBVSxDQUFDO0FBR2hCLFdBQUssY0FBYyxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFFMUMsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLFFBQVEsS0FBSztBQUNyQyxjQUFNLE1BQU0sTUFBTSxDQUFDO0FBQ25CLGNBQU0sS0FBSyxLQUFLLElBQUksV0FBVyxHQUFHLEdBQUcsTUFBTSxLQUFLLFVBQVU7QUFDMUQsV0FBRyxVQUFVLEdBQUcsQ0FBQztBQUNqQixXQUFHLFFBQVEsSUFBSSxJQUFJO0FBQ25CLFdBQUcsZ0JBQWdCLEtBQUssTUFBTSxJQUFJLFVBQVUsSUFBSTtBQUNoRCxhQUFLLFlBQVksSUFBSSxFQUFFO0FBQ3ZCLGFBQUssWUFBWSxLQUFLLEVBQUU7QUFBQSxNQUMxQjtBQUdBLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sT0FBTyxLQUFLLElBQUk7QUFBQSxVQUNuQixJQUFJLE1BQU87QUFBQSxXQUNWLElBQUksTUFBTSxTQUFVLE9BQU87QUFBQSxVQUM3QjtBQUFBLFFBQ0Y7QUFDQSxhQUFLLFNBQVMsRUFBRTtBQUNoQixhQUFLLFNBQVMsSUFBSTtBQUNsQixhQUFLLGFBQWEsY0FBQUEsUUFBTyxXQUFXLE1BQU07QUFDMUMsYUFBSyxZQUFZLElBQUksSUFBSTtBQUN6QixhQUFLLE1BQU0sS0FBSztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsU0FBUyxJQUFJLE1BQU07QUFBQSxVQUNuQixXQUFXLEtBQU0sSUFBSSxJQUFLO0FBQUEsUUFDNUIsQ0FBQztBQUFBLE1BQ0g7QUFHQSxXQUFLLFVBQVUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLEtBQUs7QUFDekMsV0FBSyxjQUFjLEtBQUssSUFBSSxVQUFVLEtBQUssS0FBSyxDQUFDLEtBQUssT0FBTyxDQUFDO0FBQzlELFdBQUssWUFBWSxXQUFXLEtBQUs7QUFDakMsV0FBSyxZQUFZLElBQUksS0FBSyxXQUFXO0FBRXJDLFdBQUssVUFBVSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsS0FBSztBQUN6QyxXQUFLLGNBQWMsS0FBSyxJQUFJLFVBQVUsS0FBSyxLQUFLLENBQUMsS0FBSyxPQUFPLENBQUM7QUFDOUQsV0FBSyxZQUFZLElBQUksS0FBSyxXQUFXO0FBR3JDLFdBQUssYUFBYSxLQUFLLElBQUksU0FBUztBQUNwQyxXQUFLLFlBQVksSUFBSSxLQUFLLFVBQVU7QUFHcEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLFFBQVEsS0FBSztBQUNyQyxjQUFNLE1BQU0sTUFBTSxDQUFDO0FBQ25CLGNBQU0sUUFBUSxJQUFJLFlBQVksSUFBSSxXQUFNO0FBQ3hDLGNBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsR0FBRyxLQUFLLElBQUksSUFBSSxJQUFJLElBQUk7QUFBQSxVQUN2RCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPLElBQUksWUFBWSxJQUFJLFlBQVk7QUFBQSxVQUN2QyxRQUFRO0FBQUEsVUFDUixpQkFBaUI7QUFBQSxRQUNuQixDQUFDO0FBQ0QsWUFBSSxTQUFTLElBQUk7QUFDakIsYUFBSyxZQUFZLElBQUksR0FBRztBQUN4QixhQUFLLFdBQVcsS0FBSyxHQUFHO0FBQUEsTUFDMUI7QUFHQSxXQUFLLGlCQUFpQixLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFFN0MsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLE1BQU0sS0FBSyxLQUFLLFVBQVU7QUFDeEQsV0FBSyxlQUFlLElBQUksS0FBSyxhQUFhO0FBRTFDLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxTQUFTO0FBQ3ZDLFdBQUssZUFBZSxJQUFJLEtBQUssYUFBYTtBQUUxQyxXQUFLLGNBQWMsS0FBSyxJQUFJLE1BQU0sS0FBSyxLQUFLLGVBQWU7QUFDM0QsV0FBSyxlQUFlLElBQUksS0FBSyxXQUFXO0FBRXhDLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sTUFBTSxLQUFLLElBQUksTUFBTSxLQUFLLEtBQUssZUFBZTtBQUNwRCxhQUFLLGVBQWUsSUFBSSxHQUFHO0FBQzNCLGFBQUssV0FBVyxLQUFLLEdBQUc7QUFBQSxNQUMxQjtBQUVBLFdBQUssYUFBYSxLQUFLLElBQUksS0FBSyxLQUFLLEtBQUssNENBQXVDO0FBQUEsUUFDL0UsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQztBQUNELFdBQUssV0FBVyxVQUFVLEtBQUssR0FBRztBQUNsQyxXQUFLLGVBQWUsSUFBSSxLQUFLLFVBQVU7QUFHdkMsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELGNBQU0sVUFBVSxLQUFLLEtBQUssU0FBUztBQUNuQyxhQUFLLFFBQVEsS0FBSztBQUFBLFVBQ2hCLEdBQUcsUUFBUTtBQUFBLFVBQ1gsR0FBRyxRQUFRO0FBQUEsVUFDWCxLQUFLO0FBQUEsVUFDTCxRQUFRO0FBQUEsVUFDUixPQUFPLFVBQVUsVUFBVztBQUFBLFFBQzlCLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLE9BQU8sS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDL0MsWUFBTSxXQUFXLENBQUMsYUFBa0M7QUFDbEQsYUFBSyxPQUFPLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFBQSxNQUM3QztBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsUUFBUTtBQUNoQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxNQUFNLElBQUksVUFBVSxRQUFRO0FBQUEsTUFDbkMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLE9BQU8sR0FBVyxHQUFpQjtBQUN6QyxXQUFLLFFBQVEsS0FBSyxJQUFJLEtBQUssQ0FBQztBQUM1QixXQUFLLFFBQVEsS0FBSyxJQUFJLEtBQUssQ0FBQztBQUc1QixZQUFNLFFBQVEsS0FBSyxRQUFRLE1BQU07QUFDakMsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFlBQVksUUFBUSxLQUFLO0FBQ2hELGNBQU0sS0FBSyxLQUFLLFlBQVksQ0FBQztBQUM3QixXQUFHLFlBQVksR0FBRyxJQUFJLEtBQUs7QUFDM0IsV0FBRyxRQUFRLEtBQUssT0FBTyxLQUFLLEtBQUssS0FBSyxJQUFJLENBQUM7QUFDM0MsY0FBTSxTQUFTLEtBQUssSUFBSSxNQUFNLFFBQVEsR0FBRztBQUN6QyxXQUFHLGFBQWEsUUFBUSxNQUFNO0FBRTlCLGNBQU0sTUFBTSxLQUFLLFdBQVcsQ0FBQztBQUM3QixZQUFJLEtBQUs7QUFDUCxjQUFJLFlBQVksSUFBSSxJQUFJLFFBQVEsRUFBRTtBQUVsQyxjQUFJLFdBQVcsS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLFNBQVMsT0FBTyxLQUFLLFNBQVMsR0FBRztBQUFBLFFBQzNFO0FBQUEsTUFDRjtBQUdBLFlBQU0sV0FBVyxLQUFLLE1BQU0sS0FBSyxPQUFPLEtBQUssS0FBSyxJQUFJO0FBQ3RELFlBQU0sYUFBYSxXQUFXO0FBQzlCLFdBQUssY0FBYyxZQUFZLEtBQUssUUFBUSxLQUFLLEtBQUssUUFBUSxHQUFHO0FBQ2pFLFdBQUssY0FBYyxTQUFTLFVBQVU7QUFDdEMsV0FBSyxXQUFXLFVBQVUsR0FBRyxHQUFHO0FBQ2hDLFdBQUssV0FBVyxZQUFZLElBQUksS0FBSyxRQUFRLElBQUk7QUFDakQsV0FBSyxXQUFXLFdBQVcsS0FBSyxTQUFTLE9BQU8sS0FBSyxTQUFTLEdBQUc7QUFBQSxJQUNuRTtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFVBQUksQ0FBQyxLQUFLLElBQUs7QUFDZixZQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsS0FBTSxJQUFJO0FBQ3RDLFdBQUssSUFBSSxLQUFLLEVBQUU7QUFDaEIsV0FBSyxZQUFZLEVBQUU7QUFBQSxJQUNyQjtBQUFBLElBRU8sWUFBWSxJQUFrQjtBQUNuQyxZQUFNLE9BQU8sS0FBSyxJQUFJLFlBQVk7QUFDbEMsWUFBTSxVQUFVLEtBQUssU0FBUztBQUM5QixXQUFLLFlBQVksV0FBVyxDQUFDLE9BQU87QUFDcEMsV0FBSyxlQUFlLFdBQVcsT0FBTztBQUV0QyxXQUFLLFlBQVk7QUFHakIsZUFBUyxJQUFJLEtBQUssUUFBUSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDakQsYUFBSyxRQUFRLENBQUMsRUFBRSxPQUFPO0FBQ3ZCLFlBQUksS0FBSyxRQUFRLENBQUMsRUFBRSxPQUFPLEtBQUssUUFBUSxDQUFDLEVBQUUsUUFBUTtBQUNqRCxlQUFLLFFBQVEsT0FBTyxHQUFHLENBQUM7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLENBQUMsU0FBUztBQUNaLGFBQUssaUJBQWlCLElBQUksSUFBSTtBQUFBLE1BQ2hDLE9BQU87QUFDTCxhQUFLLFlBQVksSUFBSSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBaUIsSUFBWSxNQUF5RDtBQUM1RixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLElBQUksTUFBTTtBQUd4QixZQUFNLGlCQUFpQixPQUFRLEtBQUssT0FBTyxXQUFXLE1BQU87QUFDN0QsWUFBTSxVQUFVLEtBQUssT0FBTyxnQkFBZ0I7QUFHNUMsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFlBQVksUUFBUSxLQUFLO0FBQ2hELGNBQU0sTUFBTSxNQUFNLENBQUM7QUFDbkIsY0FBTSxLQUFLLEtBQUssWUFBWSxDQUFDO0FBQzdCLGNBQU0sUUFBUSxJQUFJLFlBQVksSUFBSSxXQUFXLGlCQUFpQjtBQUM5RCxXQUFHLGlCQUFpQixRQUFRO0FBRTVCLGNBQU0sWUFBWSxLQUFLLE9BQU8sV0FBVyxLQUFLLE9BQU87QUFDckQsV0FBRyxTQUFTLFNBQVM7QUFBQSxNQUN2QjtBQUdBLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxNQUFNLFFBQVEsS0FBSztBQUMxQyxjQUFNLE9BQU8sS0FBSyxNQUFNLENBQUM7QUFDekIsY0FBTSxNQUFNLE1BQU0sS0FBSyxPQUFPO0FBQzlCLGNBQU0sUUFBUSxJQUFJLFlBQVksS0FBSyxZQUFZO0FBQy9DLGFBQUssT0FBTyxLQUFLLFFBQVE7QUFDekIsWUFBSSxLQUFLLE9BQU8sSUFBSSxJQUFJLElBQUssTUFBSyxPQUFPLElBQUk7QUFDN0MsWUFBSSxLQUFLLE9BQU8sSUFBSSxLQUFNLE1BQUssT0FBTyxJQUFJLElBQUk7QUFDOUMsYUFBSyxPQUFPLEtBQUssS0FBSyxVQUFVLE9BQU8sUUFBUSxLQUFLLElBQUksS0FBSyxXQUFXLE1BQU0sQ0FBQyxJQUFJO0FBQ25GLGNBQU0sVUFBVSxPQUFPLFVBQVUsUUFBUSxLQUFLLElBQUksR0FBRyxJQUFJLEdBQUc7QUFDNUQsYUFBSyxPQUFPLFNBQVMsUUFBUSxTQUFTLEdBQUc7QUFDekMsYUFBSyxPQUFPLFNBQVMsT0FBTyxVQUFVLElBQUk7QUFBQSxNQUM1QztBQUdBLFlBQU0sV0FBVyxJQUFJO0FBQ3JCLFlBQU0sV0FBVyxJQUFJO0FBQ3JCLFlBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxDQUFDO0FBQzVCLFlBQU0sa0JBQWtCLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFNLFNBQVMsTUFBTyxHQUFHLENBQUM7QUFDMUUsWUFBTSxhQUFhLGtCQUFrQixLQUFLO0FBRTFDLFdBQUssWUFBWSxLQUFLLEtBQUssY0FBYztBQUV6QyxZQUFNLFlBQVksS0FBSyxhQUFhLEtBQUssSUFBSSxJQUFJLE1BQU0sR0FBRztBQUMxRCxZQUFNLGFBQWEsS0FBSyxXQUFXO0FBRW5DLFVBQUksS0FBSyxhQUFhLE1BQU07QUFDMUIsYUFBSyxZQUFZLFdBQVcsSUFBSTtBQUNoQyxjQUFNLEtBQUssS0FBSyxJQUFJLFVBQVUsSUFBSTtBQUNsQyxjQUFNLEtBQUssS0FBSyxJQUFJLFVBQVUsSUFBSSxZQUFZO0FBQzlDLGFBQUssWUFBWSxZQUFZLFdBQVcsSUFBSSxXQUFXLEVBQUU7QUFDekQsYUFBSyxZQUFZLFlBQVksV0FBVyxJQUFJLFdBQVcsRUFBRTtBQUN6RCxhQUFLLFlBQVksU0FBUyxhQUFhLE1BQU0sYUFBYSxJQUFJO0FBQzlELGFBQUssWUFBWSxTQUFTLGFBQWEsR0FBSyxhQUFhLElBQUk7QUFDN0QsYUFBSyxRQUFRLFlBQVksS0FBSyxRQUFRO0FBQ3RDLGFBQUssUUFBUSxZQUFZLEtBQUssV0FBVyxPQUFPLEdBQUc7QUFBQSxNQUNyRCxPQUFPO0FBQ0wsYUFBSyxZQUFZLFdBQVcsS0FBSztBQUNqQyxhQUFLLFlBQVksWUFBWSxVQUFVLFFBQVE7QUFDL0MsYUFBSyxZQUFZLFNBQVMsYUFBYSxNQUFNLGFBQWEsR0FBRztBQUM3RCxhQUFLLFFBQVEsWUFBWSxLQUFLLFFBQVE7QUFBQSxNQUN4QztBQUdBLFVBQUksS0FBSyxlQUFlLFdBQVc7QUFDakMsYUFBSyxRQUFRLFFBQVEsUUFBUTtBQUM3QixhQUFLLFFBQVEsU0FBUyxJQUFJO0FBQUEsTUFDNUIsV0FBVyxLQUFLLGFBQWEsS0FBSztBQUNoQyxhQUFLLFFBQVEsUUFBUSxRQUFRO0FBQzdCLGFBQUssUUFBUSxTQUFTLENBQUM7QUFDdkIsYUFBSyxRQUFRLFFBQVEsUUFBUTtBQUFBLE1BQy9CLE9BQU87QUFDTCxhQUFLLFFBQVEsVUFBVTtBQUN2QixhQUFLLFFBQVEsU0FBUyxDQUFDO0FBQ3ZCLGFBQUssUUFBUSxVQUFVO0FBQUEsTUFDekI7QUFHQSxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUdSLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxRQUFRLEtBQUs7QUFDckMsY0FBTSxRQUFRLElBQUk7QUFDbEIsVUFBRSxVQUFVLFVBQVUsSUFBSTtBQUMxQixVQUFFLFNBQVMsR0FBRyxRQUFRLElBQUksR0FBRyxFQUFFO0FBQy9CLFVBQUUsVUFBVSxVQUFVLElBQUk7QUFDMUIsVUFBRSxTQUFTLEdBQUcsUUFBUSxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQy9CO0FBRUEsWUFBTSxjQUNKLEtBQUssT0FBTyxXQUFXLE1BQ2pCLEtBQUssT0FBTyxXQUFXLE1BQU0sS0FBTSxLQUNyQyxLQUFLLE9BQU8sV0FBVyxNQUNuQixLQUFLLEtBQUssT0FBTyxZQUFZLEtBQU0sS0FDckM7QUFFUixZQUFNLE9BQU8sSUFBSSxNQUFNLElBQUk7QUFDM0IsWUFBTSxRQUFRLElBQUk7QUFFbEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLFFBQVEsS0FBSztBQUNyQyxjQUFNLE1BQU0sTUFBTSxDQUFDO0FBQ25CLGNBQU0sUUFBUSxJQUFJLE9BQU87QUFDekIsY0FBTSxZQUFZLElBQUksWUFBWSxJQUFJLFdBQVcsaUJBQWlCO0FBQ2xFLGNBQU0sV0FBVyxLQUFLLElBQUksUUFBUSxNQUFNLEtBQUssaUJBQWlCLEVBQUU7QUFDaEUsY0FBTSxRQUFRLE9BQU8sS0FBSyxJQUFJLE1BQU0saUJBQWlCLElBQUk7QUFFekQsVUFBRSxVQUFVLEtBQUssSUFBSSxhQUFhLEtBQUs7QUFFdkMsaUJBQVMsSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLO0FBQzlCLGNBQUksV0FBVyxJQUFJLFFBQVEsS0FBSyxXQUFXLGNBQWMsSUFBSSxVQUFVLElBQUksV0FBVyxJQUFJLFNBQVMsUUFBUTtBQUMzRyxnQkFBTSxRQUFRLEtBQUssSUFBSSxLQUFLLFdBQVcsTUFBTSxJQUFJLE1BQU0sQ0FBQyxJQUFJO0FBQzVELGdCQUFNLElBQUksT0FBTztBQUNqQixnQkFBTSxPQUFPLFNBQVMsSUFBSSxZQUFZO0FBR3RDLFlBQUUsVUFBVTtBQUNaLFlBQUUsT0FBTyxRQUFRLENBQUM7QUFDbEIsWUFBRSxPQUFPLE1BQU0sQ0FBQztBQUVoQixnQkFBTSxPQUFPO0FBQ2IsWUFBRSxPQUFPLE1BQU0sQ0FBQztBQUNoQixZQUFFLE9BQU8sT0FBTyxJQUFJLFlBQVksTUFBTSxJQUFJLE9BQU8sR0FBRztBQUNwRCxZQUFFLE9BQU8sTUFBTSxDQUFDO0FBQ2hCLFlBQUUsT0FBTyxPQUFPLElBQUksWUFBWSxNQUFNLElBQUksT0FBTyxHQUFHO0FBQ3BELFlBQUUsV0FBVztBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLHVCQUF1QixNQUFNO0FBQ3BDLGNBQU0sSUFBSSxJQUFJLEtBQUs7QUFDbkIsY0FBTSxPQUFPLElBQUksSUFBSSxRQUFRLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSTtBQUM5QyxVQUFFLFVBQVUsR0FBRyxTQUFVLEtBQUssdUJBQXVCLElBQUk7QUFDekQsVUFBRSxjQUFjLFVBQVUsVUFBVSxNQUFNLEtBQUssTUFBTSxJQUFJO0FBQ3pELFVBQUUsVUFBVSxHQUFHLFVBQVUsS0FBSyx1QkFBdUIsR0FBRztBQUN4RCxVQUFFLGNBQWMsVUFBVSxVQUFVLE1BQU0sS0FBSyxNQUFNLElBQUk7QUFBQSxNQUMzRDtBQUdBLFVBQUksS0FBSyxrQkFBa0IsTUFBTTtBQUMvQixjQUFNLElBQUksSUFBSSxLQUFLO0FBQ25CLGNBQU0sT0FBTyxPQUFPLElBQUksUUFBUSxLQUFLLElBQUksR0FBRyxDQUFDLElBQUk7QUFDakQsVUFBRSxVQUFVLEdBQUcsVUFBVSxLQUFLLGtCQUFrQixHQUFHO0FBQ25ELFVBQUUsYUFBYSxVQUFVLFVBQVUsR0FBRztBQUN0QyxVQUFFLFVBQVUsR0FBRyxVQUFVLEtBQUssa0JBQWtCLElBQUk7QUFDcEQsVUFBRSxhQUFhLFVBQVUsVUFBVSxNQUFNLElBQUk7QUFBQSxNQUMvQztBQUdBLFVBQUksS0FBSyxhQUFhLE1BQU07QUFDMUIsY0FBTSxJQUFJLElBQUksS0FBSztBQUNuQixjQUFNLE9BQU8sTUFBTSxJQUFJLFFBQVEsS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBQ2hELFVBQUUsVUFBVSxHQUFHLFVBQVUsS0FBSyxhQUFhLElBQUk7QUFDL0MsVUFBRSxjQUFjLFVBQVUsVUFBVSxNQUFNLEtBQUssTUFBTSxHQUFHO0FBQUEsTUFDMUQ7QUFHQSxpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixjQUFNLElBQUksRUFBRSxNQUFNLEVBQUU7QUFDcEIsVUFBRSxVQUFVLEdBQUcsRUFBRSxRQUFRLElBQUksS0FBSyxHQUFHO0FBQ3JDLFVBQUUsYUFBYSxFQUFFLEdBQUcsRUFBRSxHQUFHLEtBQUssSUFBSSxFQUFFO0FBQUEsTUFDdEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxZQUFZLElBQVksTUFBeUQ7QUFDdkYsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sS0FBSyxJQUFJO0FBQ2YsWUFBTSxLQUFLLElBQUk7QUFDZixZQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsQ0FBQztBQUc1QixZQUFNLFlBQVksT0FBUSxLQUFLLE9BQU8sV0FBVyxNQUFPO0FBQ3hELFdBQUssY0FBYyxLQUFLO0FBQ3hCLFdBQUssY0FBYyxZQUFZLEtBQUssYUFBYSxJQUFJO0FBR3JELFlBQU0sZUFBZSxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksTUFBTyxTQUFTLE9BQVEsR0FBRyxDQUFDO0FBQ3pFLFdBQUssWUFBWSxZQUFZLElBQUksRUFBRTtBQUNuQyxXQUFLLFlBQVksU0FBUyxlQUFlLElBQUk7QUFDN0MsV0FBSyxZQUFZLFlBQVksS0FBSyxhQUFhLEdBQUc7QUFHbEQsWUFBTSxhQUFhLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSTtBQUNwQyxZQUFNLFFBQVEsS0FBSztBQUNuQixZQUFNLE1BQXVDLENBQUM7QUFFOUMsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxZQUFhLElBQUksSUFBSyxLQUFLLEtBQUssSUFBSSxLQUFLLGFBQWE7QUFDNUQsY0FBTSxjQUFjLEtBQUssSUFBSSxLQUFLLFdBQVcsTUFBTSxJQUFJLEdBQUcsSUFBSSxRQUFRO0FBQ3RFLGNBQU0sYUFBYSxLQUFLLElBQUksS0FBSyxXQUFXLE1BQU0sSUFBSSxHQUFHLElBQUksTUFBTSxRQUFRLFFBQVE7QUFDbkYsY0FBTSxJQUFJLGFBQWE7QUFDdkIsY0FBTSxRQUFRLFlBQVk7QUFDMUIsY0FBTSxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSTtBQUNqQyxjQUFNLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQ2pDLFlBQUksS0FBSyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBRWpCLGNBQU0sTUFBTSxLQUFLLFdBQVcsQ0FBQztBQUM3QixZQUFJLFlBQVksR0FBRyxDQUFDO0FBQ3BCLFlBQUksU0FBUyxlQUFlLElBQUk7QUFDaEMsWUFBSSxZQUFZLEtBQUssYUFBYSxNQUFNLElBQUksR0FBRztBQUFBLE1BQ2pEO0FBR0EsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFFUixZQUFNLFdBQVcsUUFBUSxPQUFPLFVBQVcsUUFBUSxPQUFPLFdBQVc7QUFDckUsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLE9BQU8sUUFBUSxJQUFJO0FBR25ELFFBQUUsVUFBVSxLQUFLLFVBQVUsUUFBUTtBQUNuQyxRQUFFLFVBQVU7QUFDWixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksUUFBUSxLQUFLO0FBQ25DLGNBQU0sSUFBSSxJQUFJLENBQUM7QUFDZixZQUFJLE1BQU0sRUFBRyxHQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLFlBQ3pCLEdBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQUEsTUFDeEI7QUFDQSxRQUFFLFVBQVU7QUFDWixRQUFFLFdBQVc7QUFHYixRQUFFLFVBQVUsS0FBSyxVQUFVLFdBQVcsSUFBSTtBQUMxQyxpQkFBVyxLQUFLLEtBQUs7QUFDbkIsVUFBRSxVQUFVO0FBQ1osVUFBRSxPQUFPLElBQUksRUFBRTtBQUNmLFVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ2pCLFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFHQSxZQUFNLFFBQVEsYUFBYTtBQUMzQixZQUFNLFdBQVc7QUFDakIsUUFBRSxVQUFVLEtBQUssVUFBVSxHQUFHO0FBQzlCLGVBQVMsSUFBSSxHQUFHLElBQUksVUFBVSxLQUFLO0FBQ2pDLGNBQU0sS0FBTSxJQUFJLFdBQVksS0FBSyxLQUFLLElBQUksS0FBSyxZQUFZLE1BQU07QUFDakUsY0FBTSxLQUFLLEtBQUs7QUFDaEIsVUFBRSxVQUFVO0FBQ1osVUFBRSxJQUFJLElBQUksSUFBSSxPQUFPLElBQUksSUFBSSxLQUFLO0FBQ2xDLFVBQUUsV0FBVztBQUViLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxFQUFFLElBQUk7QUFDL0IsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLEVBQUUsSUFBSTtBQUMvQixjQUFNLEtBQUssQ0FBQyxLQUFLLElBQUksRUFBRTtBQUN2QixjQUFNLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFDdEIsY0FBTSxLQUFLLEtBQUssSUFBSSxFQUFFO0FBQ3RCLGNBQU0sS0FBSyxLQUFLLElBQUksRUFBRTtBQUN0QixVQUFFLFVBQVU7QUFDWixVQUFFLE9BQU8sSUFBSSxFQUFFO0FBQ2YsVUFBRSxPQUFPLEtBQUssS0FBSyxJQUFJLEtBQUssR0FBRyxLQUFLLEtBQUssSUFBSSxLQUFLLENBQUM7QUFDbkQsVUFBRSxPQUFPLElBQUksRUFBRTtBQUNmLFVBQUUsT0FBTyxLQUFLLEtBQUssSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLElBQUksS0FBSyxDQUFDO0FBQ25ELFVBQUUsV0FBVztBQUFBLE1BQ2Y7QUFHQSxpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixjQUFNLElBQUksRUFBRSxNQUFNLEVBQUU7QUFDcEIsVUFBRSxVQUFVLEdBQUcsRUFBRSxRQUFRLElBQUksS0FBSyxHQUFHO0FBQ3JDLFVBQUUsYUFBYSxFQUFFLEdBQUcsRUFBRSxHQUFHLEtBQUssSUFBSSxFQUFFO0FBQUEsTUFDdEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDdmdCQSxxQkFBeUI7QUFHekIsTUFBTyx3QkFBUSxhQUFBQzs7O0FDRFIsTUFBTSxhQUF5QztBQUFBLElBQ3BELFVBQVU7QUFBQSxNQUNSLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxhQUFhO0FBQUEsTUFDWCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUNFO0FBQUEsTUFDRixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EsWUFBWTtBQUFBLE1BQ1YsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxnQkFBZ0I7QUFBQSxNQUNkLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxlQUFlO0FBQUEsTUFDYixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUNFO0FBQUEsTUFDRixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0Esa0JBQWtCO0FBQUEsTUFDaEIsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBLGlCQUFpQjtBQUFBLE1BQ2YsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsTUFBTTtBQUFBLElBQ1I7QUFBQSxFQUNGO0FBRU8sTUFBTSxlQUFxRTtBQUFBLElBQ2hGLGVBQWU7QUFBQSxNQUNiLElBQUk7QUFBQSxNQUNKLEtBQUs7QUFBQSxNQUNMLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQSxlQUFlO0FBQUEsTUFDYixJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EsaUJBQWlCO0FBQUEsTUFDZixJQUFJO0FBQUEsTUFDSixLQUFLO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxNQUFNO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGlCQUFpQztBQUFBLElBQzVDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUFZLE1BQU07QUFBQSxJQUNwQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVksQ0FBQyxRQUFRLElBQUksaUJBQWlCLElBQUksT0FBTyxZQUFZLE1BQU0sSUFBSSxPQUFPLFlBQVk7QUFBQSxJQUNoRztBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVksQ0FBQyxRQUFRLElBQUksYUFBYSxJQUFJLE9BQU8saUJBQWlCLE1BQU0sSUFBSSxPQUFPLGlCQUFpQjtBQUFBLElBQ3RHO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1Ysa0JBQWtCO0FBQUEsTUFDbEIsWUFBWSxDQUFDLFFBQVEsSUFBSSxpQkFBaUIsSUFBSSxPQUFPLGlCQUFpQixNQUFNLElBQUksT0FBTyxpQkFBaUI7QUFBQSxJQUMxRztBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVksQ0FBQyxRQUFRLElBQUk7QUFBQSxJQUMzQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQVksTUFBTTtBQUFBLElBQ3BCO0FBQUEsRUFDRjtBQUVPLE1BQU0sV0FBOEI7QUFBQSxJQUN6QztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFDakIsY0FBYztBQUFBLE1BQ2Qsb0JBQW9CO0FBQUEsTUFDcEIsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFDakIsY0FBYztBQUFBLE1BQ2QsbUJBQW1CO0FBQUEsTUFDbkIsb0JBQW9CO0FBQUEsTUFDcEIsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFDakIsY0FBYztBQUFBLE1BQ2QsaUJBQWlCO0FBQUEsTUFDakIsb0JBQW9CO0FBQUEsTUFDcEIsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFDakIsY0FBYztBQUFBLE1BQ2Qsb0JBQW9CO0FBQUEsTUFDcEIsb0JBQW9CO0FBQUEsTUFDcEIsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFDakIsY0FBYztBQUFBLE1BQ2QsaUJBQWlCO0FBQUEsTUFDakIsb0JBQW9CO0FBQUEsTUFDcEIsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLElBQ2hCO0FBQUEsRUFDRjs7O0FDcExBLFdBQVMsTUFBTSxHQUFXLEtBQWEsS0FBcUI7QUFDMUQsV0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxDQUFDLENBQUM7QUFBQSxFQUN2QztBQUVBLFdBQVMsVUFBVSxLQUFhLEtBQWEsTUFBYyxTQUF5QjtBQUNsRixRQUFJLE9BQU8sT0FBTyxPQUFPLEtBQU0sUUFBTztBQUN0QyxVQUFNLE9BQU8sTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNO0FBQzNDLFdBQU8sTUFBTSxNQUFPLE9BQU8sVUFBVyxLQUFLLElBQUksR0FBRztBQUFBLEVBQ3BEO0FBRU8sTUFBTSxtQkFBTixjQUErQixzQkFBYTtBQUFBLElBQzFDLFNBQXNCO0FBQUEsSUFDdEIsT0FBaUI7QUFBQSxJQUNqQixTQUFTO0FBQUEsSUFDVCxRQUFRO0FBQUEsSUFFUixTQUFvQjtBQUFBLE1BQ3pCLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLGVBQWU7QUFBQSxJQUNqQjtBQUFBLElBRU8sYUFBeUI7QUFBQSxJQUN6QixZQUFZO0FBQUEsSUFDWixlQUFlO0FBQUEsSUFDZixlQUFlO0FBQUEsSUFDZixpQkFBaUI7QUFBQSxJQUVqQixhQUFhO0FBQUE7QUFBQSxJQUNiLFdBQVc7QUFBQTtBQUFBLElBQ1gsY0FBYztBQUFBLElBQ2QsYUFBYTtBQUFBO0FBQUEsSUFFYix1QkFBdUI7QUFBQSxJQUN2QixrQkFBa0I7QUFBQSxJQUNsQixhQUFhO0FBQUEsSUFFYixpQkFBaUI7QUFBQSxJQUNqQix1QkFBdUI7QUFBQSxJQUN2QixnQkFBZ0I7QUFBQSxJQUNoQixjQUEwQztBQUFBLElBRTFDLGlCQUFpQjtBQUFBLElBQ2pCLGVBQWU7QUFBQSxJQUNmLGNBQW9DO0FBQUEsTUFDekMsUUFBUSxLQUFLO0FBQUEsTUFDYixNQUFNLEtBQUs7QUFBQSxNQUNYLGVBQWU7QUFBQSxNQUNmLFdBQVc7QUFBQSxNQUNYLGVBQWU7QUFBQSxNQUNmLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBRU8sZUFBZTtBQUFBLElBQ2Ysa0JBQWtCO0FBQUEsSUFDbEIsaUJBQWlCO0FBQUEsSUFDakIsc0JBQXNCO0FBQUEsSUFDckIsc0JBQXNCO0FBQUEsSUFDdEIscUJBQXFCO0FBQUEsSUFFdEIsVUFBVTtBQUFBLElBQ1Ysa0JBQWtCO0FBQUEsSUFDbEIsdUJBQXVCO0FBQUE7QUFBQSxJQUd0QixrQkFBbUQsQ0FBQztBQUFBLElBQ3BELGtCQUFrQjtBQUFBLElBQ2xCLGdCQUFnQjtBQUFBLElBQ2hCLG9CQUFvQjtBQUFBLElBQ3BCLGNBQWM7QUFBQSxJQUNkLG1CQUFtQjtBQUFBLElBQ25CLG1CQUFtQjtBQUFBO0FBQUEsSUFHbkIsb0JBQW9CLG9CQUFJLElBQThCO0FBQUEsSUFFdkQsVUFBVSxlQUFlLE9BQWE7QUFDM0MsV0FBSyxTQUFTO0FBQ2QsV0FBSyxPQUFPO0FBQ1osV0FBSyxTQUFTO0FBQ2QsV0FBSyxRQUFRO0FBQ2IsV0FBSyxlQUFlO0FBQ3BCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssc0JBQXNCO0FBQzNCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssYUFBYTtBQUNsQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssYUFBYTtBQUNsQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLG9CQUFvQjtBQUN6QixXQUFLLGNBQWM7QUFDbkIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxrQkFBa0IsQ0FBQztBQUV4QixVQUFJLGNBQWM7QUFDaEIsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxTQUFTLEVBQUUsVUFBVSxJQUFJLGVBQWUsSUFBSSxlQUFlLEdBQUc7QUFBQSxNQUNyRSxPQUFPO0FBQ0wsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxlQUFlO0FBRXBCLGFBQUssU0FBUyxFQUFFLFVBQVUsSUFBSSxlQUFlLElBQUksZUFBZSxHQUFHO0FBQ25FLGFBQUssY0FBYztBQUFBLFVBQ2pCLFFBQVEsS0FBSztBQUFBLFVBQ2IsTUFBTSxLQUFLO0FBQUEsVUFDWCxlQUFlO0FBQUEsVUFDZixXQUFXO0FBQUEsVUFDWCxlQUFlO0FBQUEsVUFDZixjQUFjO0FBQUEsUUFDaEI7QUFBQSxNQUNGO0FBRUEsV0FBSyxLQUFLLGlCQUFpQixLQUFLLFlBQVksQ0FBQztBQUFBLElBQy9DO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssT0FBTztBQUNaLFdBQUssU0FBUyxFQUFFLFVBQVUsSUFBSSxlQUFlLElBQUksZUFBZSxHQUFHO0FBQ25FLFdBQUssY0FBYztBQUFBLFFBQ2pCLFFBQVEsS0FBSztBQUFBLFFBQ2IsTUFBTSxLQUFLO0FBQUEsUUFDWCxlQUFlO0FBQUEsUUFDZixXQUFXO0FBQUEsUUFDWCxlQUFlO0FBQUEsUUFDZixjQUFjO0FBQUEsTUFDaEI7QUFDQSxXQUFLLEtBQUssaUJBQWlCLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDL0M7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssU0FBUyxFQUFFLFVBQVUsSUFBSSxlQUFlLElBQUksZUFBZSxHQUFHO0FBQ25FLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssS0FBSyxpQkFBaUIsS0FBSyxZQUFZLENBQUM7QUFBQSxJQUMvQztBQUFBLElBRU8sa0JBQXdCO0FBQzdCLFVBQUksQ0FBQyxLQUFLLGVBQWdCO0FBQzFCLFVBQUksS0FBSyxlQUFlLGVBQWUsU0FBUyxHQUFHO0FBQ2pELGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUssS0FBSyxpQkFBaUIsS0FBSyxZQUFZLENBQUM7QUFBQSxNQUMvQyxPQUFPO0FBQ0wsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxPQUFPO0FBQ1osYUFBSyxrQkFBa0I7QUFDdkIsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxLQUFLLGlCQUFpQixLQUFLLFlBQVksQ0FBQztBQUFBLE1BQy9DO0FBQUEsSUFDRjtBQUFBLElBRU8sUUFBUSxVQUEwQjtBQUN2QyxVQUFJLEtBQUssU0FBUyxTQUFVO0FBQzVCLFdBQUssT0FBTztBQUNaLFdBQUssWUFBWSxPQUFPO0FBQ3hCLFVBQUksYUFBYSxTQUFTO0FBQ3hCLGFBQUssWUFBWSxlQUFlO0FBQ2hDLGFBQUssc0JBQXNCO0FBQzNCLGFBQUssbUJBQW1CLEtBQUssSUFBSSxHQUFHLEtBQUssbUJBQW1CLElBQUk7QUFDaEUsYUFBSyx3QkFBd0IsZUFBZTtBQUFBLE1BQzlDO0FBQ0EsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxLQUFLLGdCQUFnQixRQUFRO0FBQ2xDLFdBQUssS0FBSyxpQkFBaUIsS0FBSyxZQUFZLENBQUM7QUFBQSxJQUMvQztBQUFBLElBRU8sVUFBVSxTQUFtQztBQUNsRCxZQUFNLFVBQVUsS0FBSyxPQUFPO0FBRTVCLFVBQUksT0FBTyxRQUFRLGFBQWEsVUFBVTtBQUN4QyxhQUFLLE9BQU8sV0FBVyxNQUFNLEtBQUssTUFBTSxRQUFRLFFBQVEsR0FBRyxHQUFHLEdBQUc7QUFDakUsYUFBSyxZQUFZLGdCQUFnQjtBQUFBLE1BQ25DO0FBQ0EsVUFBSSxPQUFPLFFBQVEsa0JBQWtCLFVBQVU7QUFDN0MsYUFBSyxPQUFPLGdCQUFnQixNQUFNLEtBQUssTUFBTSxRQUFRLGFBQWEsR0FBRyxHQUFHLEdBQUc7QUFDM0UsYUFBSyxZQUFZLFlBQVk7QUFBQSxNQUMvQjtBQUNBLFVBQUksT0FBTyxRQUFRLGtCQUFrQixVQUFVO0FBQzdDLGFBQUssT0FBTyxnQkFBZ0IsTUFBTSxLQUFLLE1BQU0sUUFBUSxhQUFhLEdBQUcsR0FBRyxHQUFHO0FBQzNFLGFBQUssWUFBWSxnQkFBZ0I7QUFBQSxNQUNuQztBQUVBLFdBQUssWUFBWSxTQUFTLEtBQUs7QUFHL0IsVUFBSSxPQUFPLFFBQVEsa0JBQWtCLFlBQVksS0FBSyxPQUFPLGtCQUFrQixTQUFTO0FBQ3RGLGFBQUssZ0JBQWdCLEtBQUssRUFBRSxHQUFHLEtBQUssU0FBUyxHQUFHLEtBQUssT0FBTyxjQUFjLENBQUM7QUFDM0UsYUFBSyxrQkFBa0IsS0FBSyxnQkFBZ0IsT0FBTyxDQUFDLE1BQU0sS0FBSyxVQUFVLEVBQUUsS0FBSyxJQUFJO0FBQ3BGLFlBQUksS0FBSyxtQkFBbUIsS0FBSyxLQUFLLGdCQUFnQixVQUFVLEdBQUc7QUFDakUsY0FBSSxPQUFPO0FBQ1gsY0FBSSxPQUFPO0FBQ1gscUJBQVcsS0FBSyxLQUFLLGlCQUFpQjtBQUNwQyxnQkFBSSxFQUFFLElBQUksS0FBTSxRQUFPLEVBQUU7QUFDekIsZ0JBQUksRUFBRSxJQUFJLEtBQU0sUUFBTyxFQUFFO0FBQUEsVUFDM0I7QUFDQSxjQUFJLE9BQU8sUUFBUSxJQUFJO0FBQ3JCLGlCQUFLLG9CQUFvQjtBQUFBLFVBQzNCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLEtBQUssaUJBQWlCLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDL0M7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxXQUFLLGtCQUFrQjtBQUN2QixXQUFLLHVCQUF1QjtBQUM1QixXQUFLLGtCQUFrQixDQUFDO0FBQ3hCLFdBQUssS0FBSyxPQUFPLGtCQUFrQjtBQUVuQyxVQUFJLEtBQUssZUFBZSxTQUFTO0FBRS9CLGFBQUssYUFBYTtBQUNsQixhQUFLLGFBQWE7QUFDbEIsYUFBSyxtQkFBbUI7QUFDeEIsYUFBSyxTQUFTO0FBQ2QsYUFBSyxLQUFLLE9BQU8sZUFBZTtBQUNoQyxhQUFLLEtBQUssU0FBUyw0Q0FBNEM7QUFBQSxNQUNqRSxXQUFXLEtBQUssZUFBZSxZQUFZLEtBQUssT0FBTyxpQkFBaUIsTUFBTSxDQUFDLEtBQUssZ0JBQWdCO0FBRWxHLGFBQUssc0JBQXNCO0FBQUEsTUFDN0I7QUFBQSxJQUNGO0FBQUEsSUFFTyxzQkFBNEI7QUFDakMsVUFBSSxLQUFLLGVBQWUsUUFBUztBQUNqQyxXQUFLLGFBQWE7QUFDbEIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssYUFBYSxLQUFLLElBQUksS0FBSyxZQUFZLElBQUk7QUFDaEQsV0FBSyxLQUFLLE9BQU8sZUFBZTtBQUNoQyxXQUFLLHdCQUF3QixlQUFlO0FBQzVDLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssS0FBSyxpQkFBaUIsS0FBSyxZQUFZLENBQUM7QUFBQSxJQUMvQztBQUFBLElBRU8sd0JBQThCO0FBQ25DLFVBQUksS0FBSyxlQUFlLFVBQVc7QUFDbkMsV0FBSyxhQUFhO0FBQ2xCLFdBQUssYUFBYTtBQUNsQixXQUFLLEtBQUssT0FBTyxpQkFBaUI7QUFDbEMsV0FBSyx3QkFBd0IsaUJBQWlCO0FBQzlDLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssS0FBSyxpQkFBaUIsS0FBSyxZQUFZLENBQUM7QUFBQSxJQUMvQztBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssS0FBSyxPQUFPLFVBQVU7QUFFM0IsVUFBSSxLQUFLLGVBQWUsV0FBVztBQUNqQyxhQUFLLGFBQWE7QUFDbEIsYUFBSyxjQUFjO0FBQ25CLGFBQUssb0JBQW9CO0FBQ3pCLGFBQUssd0JBQXdCO0FBQzdCLGFBQUssU0FBUztBQUVkLFlBQUksS0FBSyxPQUFPLGdCQUFnQixJQUFJO0FBQ2xDLGVBQUssT0FBTyxnQkFBZ0I7QUFBQSxRQUM5QjtBQUNBLFlBQUksS0FBSyxPQUFPLGdCQUFnQixJQUFJO0FBQ2xDLGVBQUssT0FBTyxnQkFBZ0I7QUFBQSxRQUM5QjtBQUNBLGFBQUssS0FBSyxTQUFTLG1EQUFtRDtBQUFBLE1BQ3hFLFdBQVcsS0FBSyxlQUFlLFlBQVksS0FBSyxPQUFPLGdCQUFnQixNQUFNLENBQUMsS0FBSyxnQkFBZ0I7QUFFakcsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQjtBQUVBLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssS0FBSyxpQkFBaUIsS0FBSyxZQUFZLENBQUM7QUFBQSxJQUMvQztBQUFBLElBRU8saUJBQXVCO0FBQzVCLFVBQUksS0FBSyxlQUFlLFNBQVMsU0FBUyxHQUFHO0FBQzNDLGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUssa0JBQWtCO0FBQ3ZCLGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssc0JBQXNCLEtBQUssU0FBUztBQUN6QyxhQUFLLHFCQUFxQjtBQUMxQixhQUFLLFNBQVM7QUFBQSxNQUNoQixPQUFPO0FBQ0wsYUFBSyxzQkFBc0I7QUFDM0IsYUFBSyxTQUFTO0FBQUEsTUFDaEI7QUFDQSxXQUFLLEtBQUssaUJBQWlCLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDL0M7QUFBQSxJQUVRLHdCQUF3QixJQUFvQztBQUNsRSxVQUFJLEtBQUssa0JBQWtCLElBQUksRUFBRSxFQUFHO0FBQ3BDLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsV0FBSyxrQkFBa0IsSUFBSSxFQUFFO0FBQzdCLFdBQUssU0FBUztBQUNkLFdBQUssS0FBSyxvQkFBb0IsRUFBRTtBQUFBLElBQ2xDO0FBQUEsSUFFTyxLQUFLLElBQWtCO0FBQzVCLFlBQU0sU0FBUyxNQUFNLElBQUksR0FBRyxHQUFHO0FBQy9CLFdBQUssV0FBVztBQUdoQixXQUFLLHVCQUF1QixLQUFLLElBQUksR0FBRyxLQUFLLHVCQUF1QixTQUFTLEdBQUc7QUFDaEYsV0FBSyxrQkFBa0IsS0FBSyxJQUFJLEdBQUcsS0FBSyxrQkFBa0IsU0FBUyxHQUFHO0FBQ3RFLFdBQUssYUFBYSxLQUFLLElBQUksR0FBRyxLQUFLLGFBQWEsU0FBUyxHQUFHO0FBQzVELFdBQUssa0JBQWtCLEtBQUssSUFBSSxHQUFHLEtBQUssa0JBQWtCLE1BQU07QUFFaEUsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFFBQVE7QUFFNUMsYUFBSyxlQUFlLElBQUksS0FBSyxjQUFjLEtBQUssSUFBSSxHQUFHLFNBQVMsQ0FBQztBQUNqRSxhQUFLLGFBQWEsSUFBTSxLQUFLLFlBQVksS0FBSyxJQUFJLEdBQUcsU0FBUyxDQUFDO0FBQy9ELGFBQUssY0FBYztBQUNuQjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLGFBQWEsS0FBSyxlQUFlLFVBQVUsSUFBTTtBQUN2RCxXQUFLLGVBQWUsYUFBYSxLQUFLLGNBQWMsS0FBSyxJQUFJLEdBQUcsU0FBUyxHQUFHO0FBRTVFLFlBQU0sY0FDSixLQUFLLGVBQWUsWUFDaEIsT0FDQSxLQUFLLGVBQWUsVUFDbEIsT0FDQSxNQUFPLEtBQUssT0FBTyxnQkFBZ0IsTUFBTztBQUNsRCxXQUFLLGFBQWEsY0FBYyxLQUFLLFlBQVksS0FBSyxJQUFJLEdBQUcsU0FBUyxHQUFHO0FBRXpFLFlBQU0sYUFDSixLQUFLLGVBQWUsWUFDaEIsT0FDQSxPQUFRLEtBQUssT0FBTyxXQUFXLE1BQU8sT0FBUSxLQUFLLE9BQU8sZ0JBQWdCLE1BQU87QUFDdkYsV0FBSyxnQkFBZ0IsYUFBYSxLQUFLLGVBQWUsS0FBSyxJQUFJLEdBQUcsU0FBUyxDQUFHO0FBRzlFLFlBQU0sZ0JBQWdCLFVBQVUsS0FBSyxPQUFPLFVBQVUsSUFBSSxJQUFJLEVBQUU7QUFDaEUsWUFBTSxZQUFZLFVBQVUsS0FBSyxPQUFPLGVBQWUsSUFBSSxJQUFJLEVBQUU7QUFDakUsWUFBTSxXQUFXLFVBQVUsS0FBSyxPQUFPLGVBQWUsSUFBSSxJQUFJLEVBQUU7QUFFaEUsWUFBTSxtQkFBbUI7QUFBQSxTQUN0QixNQUFNLGlCQUFpQixNQUFNLE9BQU8sS0FBSyxtQkFBbUI7QUFBQSxRQUM3RDtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxlQUFlLG1CQUFtQixLQUFLLGNBQWMsS0FBSyxJQUFJLEdBQUcsU0FBUyxHQUFHO0FBRWxGLFVBQUksS0FBSyxTQUFTLFdBQVcsaUJBQWlCLElBQUk7QUFDaEQsYUFBSyxtQkFBbUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxtQkFBbUIsU0FBUyxJQUFJO0FBQUEsTUFDM0U7QUFHQSxVQUFJLENBQUMsS0FBSyxnQkFBZ0I7QUFFeEIsWUFBSSxLQUFLLE9BQU8saUJBQWlCLE1BQU0sS0FBSyxlQUFlLFVBQVU7QUFDbkUsZUFBSyxpQkFBaUI7QUFDdEIsY0FBSSxLQUFLLGlCQUFpQixLQUFLO0FBQzdCLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxvQkFBb0I7QUFBQSxVQUMzQjtBQUFBLFFBQ0YsT0FBTztBQUNMLGVBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUssZ0JBQWdCLFNBQVMsR0FBRztBQUFBLFFBQ3BFO0FBR0EsWUFBSSxLQUFLLE9BQU8saUJBQWlCLE1BQU0sS0FBSyxlQUFlLFVBQVU7QUFDbkUsZUFBSyxxQkFBcUI7QUFDMUIsY0FBSSxLQUFLLHFCQUFxQixLQUFLO0FBQ2pDLGlCQUFLLG9CQUFvQjtBQUN6QixpQkFBSyxzQkFBc0I7QUFBQSxVQUM3QjtBQUFBLFFBQ0YsT0FBTztBQUNMLGVBQUssb0JBQW9CLEtBQUssSUFBSSxHQUFHLEtBQUssb0JBQW9CLFNBQVMsR0FBRztBQUFBLFFBQzVFO0FBRUEsWUFBSSxLQUFLLE9BQU8saUJBQWlCLE1BQU0sS0FBSyxlQUFlLFVBQVU7QUFDbkUsZUFBSyxlQUFlO0FBQ3BCLGNBQUksS0FBSyxlQUFlLEtBQUs7QUFDM0IsaUJBQUssY0FBYztBQUNuQixpQkFBSyxzQkFBc0I7QUFBQSxVQUM3QjtBQUFBLFFBQ0YsT0FBTztBQUNMLGVBQUssY0FBYyxLQUFLLElBQUksR0FBRyxLQUFLLGNBQWMsU0FBUyxHQUFHO0FBQUEsUUFDaEU7QUFHQSxjQUFNLFVBQVUsU0FBUyxLQUFLLFlBQVk7QUFDMUMsYUFBSyxrQkFBa0I7QUFFdkIsWUFBSSxDQUFDLEtBQUssdUJBQXVCLENBQUMsS0FBSyxvQkFBb0I7QUFDekQsY0FBSSxRQUFRLG1CQUFtQixLQUFLLGtCQUFrQixRQUFRLGlCQUFpQjtBQUM3RSxpQkFBSyxxQkFBcUI7QUFDMUIsaUJBQUssb0JBQW9CO0FBQUEsVUFDM0IsV0FBVyxRQUFRLHNCQUFzQixLQUFLLGtCQUFrQixRQUFRLG9CQUFvQjtBQUMxRixpQkFBSyxxQkFBcUI7QUFDMUIsaUJBQUssc0JBQXNCO0FBQUEsVUFDN0I7QUFBQSxRQUNGO0FBRUEsWUFBSSxRQUFRLHNCQUFzQixLQUFLLHFCQUFxQjtBQUMxRCxlQUFLLG9CQUFvQjtBQUN6QixjQUFJLEtBQUssb0JBQW9CLEdBQUc7QUFDOUIsaUJBQUssbUJBQW1CLEtBQU0sS0FBSyxVQUFVO0FBQzdDLGdCQUFJLEtBQUssZUFBZSxVQUFVO0FBQ2hDLGtCQUFJLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxNQUFNLEdBQUc7QUFDdEMscUJBQUssbUJBQW1CLEtBQUssSUFBSSxNQUFNLEtBQUssbUJBQW1CLElBQUk7QUFBQSxjQUNyRSxPQUFPO0FBQ0wscUJBQUssb0JBQW9CO0FBQUEsY0FDM0I7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsWUFBTSxZQUFZLGdCQUFnQixNQUFNLFdBQVc7QUFDbkQsWUFBTSxhQUNKLEtBQUssZUFBZSxVQUFVLEtBQUssS0FBSyxlQUFlLFlBQVksS0FBSztBQUMxRSxZQUFNLFlBQVksTUFBTSxZQUFZLE9BQU8sV0FBVyxPQUFPLFlBQVksR0FBRyxHQUFHO0FBQy9FLFlBQU0sY0FBYztBQUFBLFFBQ2xCLGdCQUFnQixPQUFPLFlBQVksT0FBTyxLQUFLLG1CQUFtQjtBQUFBLFFBQ2xFO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFFQSxXQUFLLGlCQUFpQixZQUFZLEtBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLFNBQVMsQ0FBQztBQUM3RSxXQUFLLGlCQUFpQixZQUFZLEtBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLFNBQVMsQ0FBQztBQUM3RSxXQUFLLG1CQUFtQixjQUFjLEtBQUssa0JBQWtCLEtBQUssSUFBSSxHQUFHLFNBQVMsQ0FBQztBQUNuRixXQUFLLFlBQVksS0FBSztBQUFBLFFBQ3BCLEtBQUssZUFBZSxPQUFPLEtBQUssZUFBZSxPQUFPLEtBQUssaUJBQWlCO0FBQUEsTUFDOUU7QUFHQSxXQUFLLHNCQUFzQjtBQUczQixVQUFJLENBQUMsS0FBSyxnQkFBZ0I7QUFDeEIsWUFBSSxLQUFLLGFBQWEsSUFBSTtBQUN4QixlQUFLLFNBQVMsU0FBUztBQUFBLFFBQ3pCO0FBQ0EsWUFBSSxDQUFDLEtBQUsscUJBQXFCO0FBQzdCLGdCQUFNLFVBQVUsU0FBUyxLQUFLLFlBQVk7QUFDMUMsZ0JBQU0sVUFBVSxDQUFDLFFBQVEscUJBQXFCLEtBQUs7QUFDbkQsZ0JBQU0sVUFBVSxLQUFLLGVBQWU7QUFDcEMsY0FBSSxLQUFLLGFBQWEsUUFBUSxtQkFBbUIsV0FBVyxTQUFTO0FBQ25FLGlCQUFLLG1CQUFtQjtBQUN4QixnQkFBSSxLQUFLLG1CQUFtQixRQUFRLGNBQWM7QUFDaEQsbUJBQUssU0FBUztBQUNkLG1CQUFLLFNBQVM7QUFDZCxtQkFBSyxLQUFLLE9BQU8sa0JBQWtCO0FBQ25DLG1CQUFLLEtBQUssb0JBQW9CLE9BQU87QUFBQSxZQUN2QztBQUFBLFVBQ0YsT0FBTztBQUNMLGlCQUFLLGtCQUFrQixLQUFLLElBQUksR0FBRyxLQUFLLGtCQUFrQixTQUFTLElBQUk7QUFBQSxVQUN6RTtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFVBQUksS0FBSyxlQUFlLFNBQVM7QUFDL0IsYUFBSyxjQUFjO0FBQ25CLGFBQUssZ0JBQ0g7QUFBQSxNQUNKLFdBQVcsS0FBSyxlQUFlLFdBQVc7QUFDeEMsYUFBSyxjQUFjO0FBQ25CLGFBQUssZ0JBQ0g7QUFBQSxNQUNKLFdBQVcsS0FBSyxPQUFPLFdBQVcsSUFBSTtBQUNwQyxhQUFLLGNBQWM7QUFDbkIsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QixXQUFXLEtBQUssT0FBTyxXQUFXLElBQUk7QUFDcEMsYUFBSyxjQUFjO0FBQ25CLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsV0FBVyxLQUFLLE9BQU8sZ0JBQWdCLElBQUk7QUFDekMsYUFBSyxjQUFjO0FBQ25CLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsV0FBVyxLQUFLLE9BQU8sZ0JBQWdCLElBQUk7QUFDekMsYUFBSyxjQUFjO0FBQ25CLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsV0FBVyxLQUFLLG1CQUFtQixLQUFLO0FBQ3RDLGFBQUssY0FBYztBQUNuQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLE9BQU87QUFDTCxhQUFLLGNBQWM7QUFDbkIsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QjtBQUVBLFdBQUsscUJBQXFCO0FBQUEsSUFDNUI7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxVQUFJLEtBQUssU0FBUyxXQUFXLEtBQUssZUFBZSxVQUFVO0FBQ3pELGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssdUJBQ0gsS0FBSyxlQUFlLFVBQVUsc0NBQXNDO0FBQUEsTUFDeEUsV0FBVyxLQUFLLFNBQVMsaUJBQWlCLEtBQUssaUJBQWlCLE1BQU0sS0FBSyxtQkFBbUIsTUFBTTtBQUNsRyxhQUFLLGlCQUFpQjtBQUN0QixhQUFLLHVCQUF1QjtBQUFBLE1BQzlCLE9BQU87QUFDTCxhQUFLLGlCQUFpQjtBQUN0QixhQUFLLHVCQUF1QjtBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLElBRU8sY0FBZ0M7QUFDckMsWUFBTSxVQUFVLFNBQVMsS0FBSyxZQUFZO0FBQzFDLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsTUFBTSxLQUFLO0FBQUEsUUFDWCxRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSyxNQUFNLEtBQUssS0FBSztBQUFBLFFBQzVCLGNBQWMsS0FBSztBQUFBLFFBQ25CLGlCQUFpQixLQUFLLHNCQUNsQixJQUNBLE1BQU0sS0FBSyxrQkFBa0IsUUFBUSxjQUFjLEdBQUcsQ0FBQztBQUFBLFFBQzNELHFCQUFxQixLQUFLO0FBQUEsUUFDMUIsUUFBUSxFQUFFLEdBQUcsS0FBSyxPQUFPO0FBQUEsUUFDekIsWUFBWSxLQUFLO0FBQUEsUUFDakIsV0FBVyxLQUFLO0FBQUEsUUFDaEIsY0FBYyxLQUFLLE1BQU0sS0FBSyxZQUFZO0FBQUEsUUFDMUMsY0FBYyxLQUFLLE1BQU0sS0FBSyxZQUFZO0FBQUEsUUFDMUMsZ0JBQWdCLEtBQUssTUFBTSxLQUFLLGNBQWM7QUFBQSxRQUM5QyxZQUFZLEtBQUs7QUFBQSxRQUNqQixVQUFVLEtBQUs7QUFBQSxRQUNmLGFBQWEsS0FBSztBQUFBLFFBQ2xCLFlBQVksS0FBSztBQUFBLFFBQ2pCLHNCQUFzQixLQUFLO0FBQUEsUUFDM0IsaUJBQWlCLEtBQUs7QUFBQSxRQUN0QixZQUFZLEtBQUs7QUFBQSxRQUNqQixnQkFBZ0IsS0FBSztBQUFBLFFBQ3JCLHNCQUFzQixLQUFLO0FBQUEsUUFDM0IsZUFBZSxLQUFLO0FBQUEsUUFDcEIsYUFBYSxLQUFLO0FBQUEsUUFDbEIsZ0JBQWdCLEtBQUs7QUFBQSxRQUNyQixjQUFjLEtBQUs7QUFBQSxRQUNuQixTQUFTLEtBQUs7QUFBQSxRQUNkLGlCQUFpQixLQUFLO0FBQUEsUUFDdEIsc0JBQXNCLEtBQUs7QUFBQSxNQUM3QjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUN0aUJBLFdBQVMsS0FBNEIsSUFBZTtBQUNsRCxVQUFNLEtBQUssU0FBUyxlQUFlLEVBQUU7QUFDckMsUUFBSSxDQUFDLEdBQUksT0FBTSxJQUFJLE1BQU0sd0JBQXdCLEVBQUUsRUFBRTtBQUNyRCxXQUFPO0FBQUEsRUFDVDtBQUVPLE1BQU0sZ0JBQU4sTUFBb0I7QUFBQSxJQUNqQjtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsZUFBZSxLQUFxQixlQUFlO0FBQUEsSUFDbkQsV0FBVyxLQUFxQixXQUFXO0FBQUEsSUFDM0MsbUJBQW1CLEtBQXdCLG9CQUFvQjtBQUFBLElBQy9ELGlCQUFpQixLQUF3QixrQkFBa0I7QUFBQSxJQUUzRCxlQUFlLEtBQXNCLGVBQWU7QUFBQSxJQUNwRCxlQUFlLEtBQXNCLGVBQWU7QUFBQSxJQUNwRCxlQUFlLEtBQXFCLGVBQWU7QUFBQSxJQUNuRCxjQUFjLEtBQXFCLGNBQWM7QUFBQSxJQUNqRCxzQkFBc0IsS0FBcUIsdUJBQXVCO0FBQUEsSUFFbEUsWUFBWSxLQUF3QixhQUFhO0FBQUEsSUFDakQsZUFBZSxLQUF3QixnQkFBZ0I7QUFBQSxJQUN2RCxVQUFVLEtBQXNCLFVBQVU7QUFBQSxJQUMxQyxhQUFhLEtBQXNCLGFBQWE7QUFBQSxJQUVoRCxpQkFBaUIsS0FBc0IsaUJBQWlCO0FBQUEsSUFDeEQsbUJBQW1CLEtBQXFCLG9CQUFvQjtBQUFBLElBQzVELFVBQVUsS0FBc0IsVUFBVTtBQUFBLElBQzFDLFNBQVMsS0FBc0IsU0FBUztBQUFBLElBQ3hDLFdBQVcsS0FBc0IsV0FBVztBQUFBLElBRTVDLGVBQWUsS0FBcUIsZUFBZTtBQUFBLElBQ25ELGFBQWEsS0FBc0IsYUFBYTtBQUFBLElBRWhELGNBQWMsS0FBd0IsY0FBYztBQUFBLElBQ3BELGNBQWMsS0FBd0IsY0FBYztBQUFBLElBQ3BELFVBQVUsS0FBd0IsVUFBVTtBQUFBLElBQzVDLFlBQVksS0FBc0IsWUFBWTtBQUFBO0FBQUEsSUFHOUMsZUFBZSxLQUFrQixlQUFlO0FBQUEsSUFDaEQsb0JBQW9CLEtBQXNCLHFCQUFxQjtBQUFBLElBQy9ELGdCQUFnQixLQUF5QixnQkFBZ0I7QUFBQSxJQUN6RCxlQUFlLEtBQTJCLGVBQWU7QUFBQSxJQUN6RCxlQUFlLEtBQXFCLGVBQWU7QUFBQSxJQUNuRCxrQkFBa0IsS0FBd0IsbUJBQW1CO0FBQUEsSUFDN0Qsa0JBQWtCLEtBQXdCLG1CQUFtQjtBQUFBO0FBQUEsSUFHN0QsbUJBQW1CLEtBQXFCLG9CQUFvQjtBQUFBLElBQzVELGVBQWUsS0FBcUIsZ0JBQWdCO0FBQUEsSUFDcEQsbUJBQW1CLEtBQXFCLG9CQUFvQjtBQUFBLElBQzVELGlCQUFpQixLQUF1QixpQkFBaUI7QUFBQSxJQUN6RCxhQUFhLEtBQXVCLGFBQWE7QUFBQSxJQUNqRCxpQkFBaUIsS0FBdUIsaUJBQWlCO0FBQUEsSUFDekQsY0FBYyxLQUFzQixjQUFjO0FBQUEsSUFDbEQsVUFBVSxLQUFzQixVQUFVO0FBQUEsSUFDMUMsY0FBYyxLQUFzQixjQUFjO0FBQUEsSUFDbEQsY0FBYyxLQUF3QixjQUFjO0FBQUEsSUFDcEQsY0FBYyxLQUFzQixjQUFjO0FBQUE7QUFBQSxJQUdsRCxXQUFXLEtBQXFCLG1CQUFtQjtBQUFBLElBQ25ELFNBQVMsS0FBcUIsU0FBUztBQUFBLElBQ3ZDLFdBQVcsS0FBeUIsV0FBVztBQUFBLElBQy9DLFVBQVUsS0FBMkIsVUFBVTtBQUFBLElBQy9DLGVBQWUsS0FBcUIsZ0JBQWdCO0FBQUEsSUFDcEQsVUFBVSxLQUFxQixVQUFVO0FBQUEsSUFDekMsY0FBYyxLQUF3QixlQUFlO0FBQUE7QUFBQSxJQUdyRCxlQUFlLEtBQXFCLGVBQWU7QUFBQSxJQUNuRCxlQUFlLEtBQXNCLGdCQUFnQjtBQUFBLElBQ3JELGNBQWMsS0FBMkIsZUFBZTtBQUFBLElBQ3hELGVBQWUsS0FBcUIsZ0JBQWdCO0FBQUEsSUFDcEQsZ0JBQWdCLEtBQXdCLGlCQUFpQjtBQUFBO0FBQUEsSUFHekQsZ0JBQWdCLEtBQXFCLGdCQUFnQjtBQUFBLElBQ3JELGVBQWUsS0FBcUIsZUFBZTtBQUFBLElBQ25ELG1CQUFtQixLQUF3QixvQkFBb0I7QUFBQTtBQUFBLElBRy9ELGVBQWUsS0FBcUIsZUFBZTtBQUFBLElBQ25ELG9CQUFvQixLQUF5QixxQkFBcUI7QUFBQSxJQUNsRSxtQkFBbUIsS0FBMkIsb0JBQW9CO0FBQUEsSUFDbEUsbUJBQW1CLEtBQXFCLG9CQUFvQjtBQUFBLElBQzVELGlCQUFpQixLQUF3QixrQkFBa0I7QUFBQSxJQUUzRCxZQUFZO0FBQUEsSUFFcEIsWUFBWSxLQUF1QixPQUF3QjtBQUN6RCxXQUFLLE1BQU07QUFDWCxXQUFLLFFBQVE7QUFDYixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGNBQWM7QUFDbkIsV0FBSyxjQUFjO0FBQ25CLFdBQUssaUJBQWlCLEtBQUssSUFBSSxZQUFZLENBQUM7QUFDNUMsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixXQUFLLGFBQWEsWUFBWTtBQUM5QixpQkFBVyxTQUFTLE9BQU8sT0FBTyxVQUFVLEdBQUc7QUFDN0MsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUNqQixhQUFLLFlBQVksT0FBTyxNQUFNLElBQUksV0FBVyxNQUFNLFVBQVUsMkJBQTJCLE1BQU0sSUFBSTtBQUNsRyxhQUFLLGFBQWEsWUFBWSxJQUFJO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsWUFBTSxZQUFZLENBQUMsaUJBQTBCO0FBQzNDLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFVBQVU7QUFDckIsYUFBSyxJQUFJLFVBQVUsWUFBWTtBQUFBLE1BQ2pDO0FBRUEsV0FBSyxpQkFBaUIsaUJBQWlCLFNBQVMsTUFBTSxVQUFVLEtBQUssQ0FBQztBQUN0RSxXQUFLLGVBQWUsaUJBQWlCLFNBQVMsTUFBTSxVQUFVLElBQUksQ0FBQztBQUVuRSxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTTtBQUM3QyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxVQUFVO0FBQ3JCLGFBQUssSUFBSSxRQUFRLFlBQVk7QUFBQSxNQUMvQixDQUFDO0FBRUQsV0FBSyxhQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDaEQsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0sVUFBVTtBQUNyQixhQUFLLElBQUksUUFBUSxPQUFPO0FBQUEsTUFDMUIsQ0FBQztBQUVELFdBQUssZUFBZSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xELGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsY0FBTSxJQUFJLE9BQU8sS0FBSyxlQUFlLEtBQUs7QUFDMUMsYUFBSyxNQUFNLGVBQWUsQ0FBQztBQUMzQixhQUFLLElBQUksVUFBVSxFQUFFLFVBQVUsRUFBRSxDQUFDO0FBQUEsTUFDcEMsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsY0FBTSxJQUFJLE9BQU8sS0FBSyxXQUFXLEtBQUs7QUFDdEMsYUFBSyxNQUFNLGVBQWUsQ0FBQztBQUMzQixhQUFLLElBQUksVUFBVSxFQUFFLGVBQWUsRUFBRSxDQUFDO0FBQUEsTUFDekMsQ0FBQztBQUVELFdBQUssZUFBZSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xELGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsY0FBTSxJQUFJLE9BQU8sS0FBSyxlQUFlLEtBQUs7QUFDMUMsYUFBSyxNQUFNLGVBQWUsQ0FBQztBQUMzQixhQUFLLElBQUksVUFBVSxFQUFFLGVBQWUsRUFBRSxDQUFDO0FBQUEsTUFDekMsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxJQUFJLGtCQUFrQjtBQUFBLE1BQzdCLENBQUM7QUFFRCxXQUFLLGdCQUFnQixpQkFBaUIsU0FBUyxNQUFNO0FBQ25ELGFBQUssTUFBTSxVQUFVO0FBQ3JCLGFBQUssSUFBSSxhQUFhO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU07QUFDbkQsYUFBSyxNQUFNLFVBQVU7QUFDckIsYUFBSyxJQUFJLGdCQUFnQjtBQUFBLE1BQzNCLENBQUM7QUFFRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxhQUFLLE1BQU0sVUFBVTtBQUNyQixhQUFLLElBQUksZUFBZTtBQUFBLE1BQzFCLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxjQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsYUFBSyxVQUFVLGNBQWMsUUFBUSxjQUFPO0FBQUEsTUFDOUMsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLGFBQUssTUFBTSxVQUFVO0FBQ3JCLGFBQUssU0FBUyxVQUFVLElBQUksUUFBUTtBQUNwQyxhQUFLLElBQUksU0FBUztBQUFBLE1BQ3BCLENBQUM7QUFFRCxXQUFLLGVBQWUsaUJBQWlCLFNBQVMsTUFBTTtBQUNsRCxhQUFLLE1BQU0sVUFBVTtBQUNyQixhQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsYUFBSyxJQUFJLGVBQWU7QUFBQSxNQUMxQixDQUFDO0FBRUQsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU07QUFDL0MsYUFBSyxNQUFNLFVBQVU7QUFDckIsYUFBSyxJQUFJLFNBQVM7QUFDbEIsYUFBSyxjQUFjLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDOUMsQ0FBQztBQUVELFdBQUssaUJBQWlCLGlCQUFpQixTQUFTLE1BQU07QUFDcEQsYUFBSyxNQUFNLFVBQVU7QUFDckIsYUFBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLGFBQUssSUFBSSxTQUFTO0FBQUEsTUFDcEIsQ0FBQztBQUVELFdBQUssY0FBYyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2pELGFBQUssTUFBTSxVQUFVO0FBQ3JCLGFBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzFDLENBQUM7QUFFRCxlQUFTLGlCQUFvQyxjQUFjLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDNUUsWUFBSSxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDbkMsWUFBRSxnQkFBZ0I7QUFDbEIsZUFBSyxNQUFNLGtCQUFrQjtBQUM3QixlQUFLLE1BQU0sVUFBVTtBQUNyQixnQkFBTSxNQUFNLElBQUksUUFBUTtBQUN4QixjQUFJLE9BQU8sV0FBVyxHQUFHLEdBQUc7QUFDMUIsa0JBQU0sUUFBUSxXQUFXLEdBQUc7QUFDNUIsaUJBQUssYUFBYSxjQUFjLE1BQU07QUFDdEMsaUJBQUssWUFBWSxjQUFjLE1BQU07QUFDckMsaUJBQUssYUFBYSxjQUFjLE1BQU07QUFDdEMsaUJBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUFBLFVBQzdDO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBR0QsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsWUFBSSxLQUFLLElBQUksV0FBVyxXQUFXO0FBQ2pDLGNBQUksRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLEtBQUs7QUFDdEMsc0JBQVUsS0FBSztBQUFBLFVBQ2pCO0FBQ0E7QUFBQSxRQUNGO0FBQ0EsWUFBSSxFQUFFLFFBQVEsSUFBSyxNQUFLLElBQUksUUFBUSxZQUFZO0FBQ2hELFlBQUksRUFBRSxRQUFRLElBQUssTUFBSyxJQUFJLFFBQVEsT0FBTztBQUMzQyxZQUFJLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxJQUFLLE1BQUssSUFBSSxrQkFBa0I7QUFDL0QsWUFBSSxFQUFFLFFBQVEsVUFBVTtBQUN0QixlQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsY0FBSSxDQUFDLEtBQUssY0FBYyxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQ3BELGlCQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFDekMsaUJBQUssSUFBSSxTQUFTO0FBQUEsVUFDcEI7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssSUFBSSxHQUFHLGlCQUFpQixDQUFDLFNBQTJCO0FBQ3ZELGFBQUssaUJBQWlCLElBQUk7QUFBQSxNQUM1QixDQUFDO0FBRUQsV0FBSyxJQUFJLEdBQUcsT0FBTyxDQUFDLFNBQWlCO0FBQ25DLGdCQUFRLE1BQU07QUFBQSxVQUNaLEtBQUs7QUFDSCxpQkFBSyxNQUFNLGlCQUFpQjtBQUM1QjtBQUFBLFVBQ0YsS0FBSztBQUNILGlCQUFLLE1BQU0sb0JBQW9CO0FBQy9CO0FBQUEsVUFDRixLQUFLO0FBQ0gsaUJBQUssTUFBTSxpQkFBaUI7QUFDNUI7QUFBQSxVQUNGLEtBQUs7QUFDSCxpQkFBSyxNQUFNLG1CQUFtQjtBQUM5QjtBQUFBLFVBQ0YsS0FBSztBQUNILGlCQUFLLE1BQU0sYUFBYTtBQUN4QjtBQUFBLFVBQ0YsS0FBSztBQUNILGlCQUFLLE1BQU0sb0JBQW9CO0FBQy9CO0FBQUEsUUFDSjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssSUFBSSxHQUFHLG9CQUFvQixDQUFDLE9BQWlDO0FBQ2hFLGNBQU0sTUFBTSxhQUFhLEVBQUU7QUFDM0IsWUFBSSxDQUFDLElBQUs7QUFDVixhQUFLLE9BQU8sY0FBYyxJQUFJO0FBQzlCLGFBQUssU0FBUyxjQUFjLElBQUk7QUFDaEMsYUFBSyxRQUFRLGNBQWMsSUFBSTtBQUMvQixhQUFLLGFBQWEsY0FBYyxJQUFJO0FBQ3BDLGFBQUssUUFBUSxjQUFjLElBQUk7QUFDL0IsYUFBSyxTQUFTLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDekMsQ0FBQztBQUVELFdBQUssSUFBSSxHQUFHLG9CQUFvQixDQUFDLFlBQTZCO0FBQzVELGFBQUssa0JBQWtCLGNBQWMsR0FBRyxRQUFRLEtBQUs7QUFDckQsYUFBSyxpQkFBaUIsY0FBYyxRQUFRO0FBQzVDLGFBQUssaUJBQWlCLGNBQWMsUUFBUTtBQUM1QyxjQUFNLFNBQVMsUUFBUSxNQUFNLFNBQVM7QUFDdEMsYUFBSyxlQUFlLGNBQWMsU0FBUywrQkFBMEIsaUJBQWlCLFFBQVEsS0FBSyxDQUFDO0FBQ3BHLGFBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUFBLE1BQzdDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLE9BQU8sTUFBTTtBQUNqQixZQUFJLEtBQUssSUFBSSxXQUFXLFdBQVc7QUFDakMsZUFBSyxpQkFBaUIsS0FBSyxJQUFJLFlBQVksQ0FBQztBQUFBLFFBQzlDO0FBQ0EsYUFBSyxZQUFZLHNCQUFzQixJQUFJO0FBQUEsTUFDN0M7QUFDQSxXQUFLLFlBQVksc0JBQXNCLElBQUk7QUFBQSxJQUM3QztBQUFBLElBRU8saUJBQWlCLE1BQThCO0FBQ3BELFlBQU0sWUFBWSxLQUFLLFdBQVc7QUFDbEMsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLFNBQVM7QUFDdEQsV0FBSyxTQUFTLFVBQVUsT0FBTyxVQUFVLENBQUMsU0FBUztBQUNuRCxXQUFLLFVBQVUsY0FBYyxLQUFLLE1BQU0sUUFBUSxJQUFJLGNBQU87QUFFM0QsVUFBSSxDQUFDLFVBQVc7QUFHaEIsWUFBTSxVQUFVLFNBQVMsS0FBSyxZQUFZO0FBQzFDLFdBQUssYUFBYSxjQUFjLEtBQUssc0JBQ2pDLGtCQUNBLFdBQVcsUUFBUSxFQUFFLElBQUksU0FBUyxNQUFNO0FBQzVDLFdBQUssYUFBYSxjQUFjLEdBQUcsS0FBSyxLQUFLO0FBQzdDLFdBQUssYUFBYSxjQUFjLEtBQUssc0JBQ2pDLDRCQUNBLFFBQVE7QUFDWixXQUFLLFlBQVksY0FBYyxLQUFLLHNCQUNoQyxtRUFDQSxRQUFRO0FBQ1osV0FBSyxvQkFBb0IsTUFBTSxRQUFRLEdBQUcsS0FBSyxNQUFNLEtBQUssa0JBQWtCLEdBQUcsQ0FBQztBQUdoRixZQUFNLE9BQU8sS0FBSyxTQUFTO0FBQzNCLFdBQUssVUFBVSxVQUFVLE9BQU8sVUFBVSxJQUFJO0FBQzlDLFdBQUssVUFBVSxhQUFhLGlCQUFpQixPQUFPLElBQUksQ0FBQztBQUN6RCxXQUFLLGFBQWEsVUFBVSxPQUFPLFVBQVUsQ0FBQyxJQUFJO0FBQ2xELFdBQUssYUFBYSxhQUFhLGlCQUFpQixPQUFPLENBQUMsSUFBSSxDQUFDO0FBRTdELFdBQUssUUFBUSxVQUFVLE9BQU8sVUFBVSxFQUFFLEtBQUssa0JBQWtCLENBQUMsS0FBSztBQUN2RSxXQUFLLFdBQVcsVUFBVSxPQUFPLFVBQVUsRUFBRSxLQUFLLGtCQUFrQixLQUFLO0FBR3pFLFdBQUssZUFBZSxjQUFjLEdBQUcsS0FBSyxTQUFTO0FBQ25ELFdBQUssZUFBZSxNQUFNLFFBQ3hCLEtBQUssYUFBYSxLQUFLLFlBQVksS0FBSyxhQUFhLEtBQUssWUFBWTtBQUN4RSxXQUFLLGlCQUFpQixNQUFNLFFBQVEsR0FBRyxLQUFLLFNBQVM7QUFDckQsV0FBSyxRQUFRLGNBQWMsUUFBUSxLQUFLLFlBQVk7QUFDcEQsV0FBSyxPQUFPLGNBQWMsWUFBWSxLQUFLLFlBQVk7QUFDdkQsV0FBSyxTQUFTLGNBQWMsU0FBUyxLQUFLLGNBQWM7QUFHeEQsV0FBSyxXQUFXLGNBQWMsS0FBSztBQUNuQyxXQUFLLGFBQWEsVUFBVSxPQUFPLGVBQWUsS0FBSyxnQkFBZ0IsT0FBTztBQUM5RSxXQUFLLGFBQWEsVUFBVSxPQUFPLGlCQUFpQixLQUFLLGdCQUFnQixTQUFTO0FBR2xGLFVBQUksU0FBUyxrQkFBa0IsS0FBSyxnQkFBZ0I7QUFDbEQsYUFBSyxlQUFlLFFBQVEsT0FBTyxLQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3pEO0FBQ0EsVUFBSSxTQUFTLGtCQUFrQixLQUFLLFlBQVk7QUFDOUMsYUFBSyxXQUFXLFFBQVEsT0FBTyxLQUFLLE9BQU8sYUFBYTtBQUFBLE1BQzFEO0FBQ0EsVUFBSSxTQUFTLGtCQUFrQixLQUFLLGdCQUFnQjtBQUNsRCxhQUFLLGVBQWUsUUFBUSxPQUFPLEtBQUssT0FBTyxhQUFhO0FBQUEsTUFDOUQ7QUFDQSxXQUFLLFlBQVksY0FBYyxHQUFHLEtBQUssT0FBTyxRQUFRO0FBQ3RELFdBQUssUUFBUSxjQUFjLEdBQUcsS0FBSyxPQUFPLGFBQWE7QUFDdkQsV0FBSyxZQUFZLGNBQWMsR0FBRyxLQUFLLE9BQU8sYUFBYTtBQUczRCxXQUFLLFlBQVksVUFBVSxPQUFPLFVBQVUsS0FBSyxlQUFlLFNBQVM7QUFHekUsWUFBTSxnQkFBZ0IsS0FBSyx1QkFBdUI7QUFDbEQsV0FBSyxZQUFZLFVBQVUsT0FBTyxTQUFTLGFBQWE7QUFDeEQsV0FBSyxZQUFZLGNBQWMsZ0JBQzNCLG1DQUNBLEtBQUssZUFBZSxVQUNsQiwrQkFDQTtBQUdOLFdBQUssYUFBYSxVQUFVLE9BQU8sVUFBVSxDQUFDLEtBQUssY0FBYztBQUNqRSxXQUFLLGlCQUFpQixVQUFVLE9BQU8sV0FBVztBQUNsRCxXQUFLLGFBQWEsVUFBVSxPQUFPLFdBQVc7QUFDOUMsV0FBSyxpQkFBaUIsVUFBVSxPQUFPLFdBQVc7QUFFbEQsVUFBSSxLQUFLLGdCQUFnQjtBQUN2QixjQUFNLE9BQU8sZUFBZSxLQUFLLFlBQVk7QUFDN0MsY0FBTSxPQUFPLEtBQUssV0FBVyxLQUFLLElBQUksV0FBVztBQUNqRCxhQUFLLGtCQUFrQixjQUFjLFlBQVksS0FBSyxlQUFlLENBQUMsTUFBTSxlQUFlLE1BQU07QUFDakcsYUFBSyxjQUFjLGNBQWMsS0FBSztBQUN0QyxhQUFLLGFBQWEsY0FBYyxLQUFLO0FBQ3JDLGFBQUssYUFBYSxjQUFjLE9BQU8sVUFBSyxLQUFLLFFBQVEsS0FBSyxLQUFLO0FBQ25FLGFBQUssYUFBYSxVQUFVLE9BQU8sUUFBUSxJQUFJO0FBQy9DLGFBQUssZ0JBQWdCLGNBQ25CLEtBQUssaUJBQWlCLGVBQWUsU0FBUyxJQUFJLDJCQUFzQjtBQUUxRSxZQUFJLEtBQUsscUJBQXFCLFdBQVksTUFBSyxpQkFBaUIsVUFBVSxJQUFJLFdBQVc7QUFDekYsWUFBSSxLQUFLLHFCQUFxQixPQUFRLE1BQUssYUFBYSxVQUFVLElBQUksV0FBVztBQUNqRixZQUFJLEtBQUsscUJBQXFCLFdBQVksTUFBSyxpQkFBaUIsVUFBVSxJQUFJLFdBQVc7QUFBQSxNQUMzRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLDJCQUFxQixLQUFLLFNBQVM7QUFBQSxJQUNyQztBQUFBLEVBQ0Y7OztBUmxaQSxXQUFTLCtCQUErQixNQUF5QjtBQUMvRCxVQUFNLFFBQVMsS0FBSyxVQUFrQjtBQUN0QyxVQUFNLFlBQVksT0FBTyxVQUFVLHFCQUFxQjtBQUN4RCxVQUFNLFdBQVcsT0FBTyxVQUFVLG9CQUFvQjtBQUN0RCxRQUFJLENBQUMsYUFBYSxDQUFDLFlBQVksU0FBUyxpQkFBa0I7QUFDMUQsYUFBUyxtQkFBbUI7QUFDNUIsVUFBTSxVQUFVLFNBQVM7QUFDekIsYUFBUyxNQUFNLFNBQXFCLEtBQVUsSUFBUyxJQUFTO0FBQzlELGNBQVEsS0FBSyxNQUFNLEtBQUssSUFBSSxFQUFFO0FBQzlCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLEdBQUcsUUFBUTtBQUN6QixZQUFNLFdBQ0osQ0FBQyxHQUFHLGFBQ0osT0FBTyxVQUFVLGVBQUFDLFFBQU8sU0FBUyxTQUFTLFVBQzFDLE9BQU8sVUFBVSxlQUFBQSxRQUFPLFNBQVMsU0FBUyxVQUMxQyxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU87QUFDWCxnQkFBVSxlQUFlLFlBQVksQ0FBQztBQUN0QyxVQUFJLFVBQVU7QUFDWixjQUFNLElBQUksS0FBSyxTQUFTO0FBQ3hCLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFlBQU0sU0FBUyxNQUFNO0FBQUEsSUFDdkI7QUFFQSxVQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFNBQUssTUFBTSxLQUFLO0FBRWhCLFVBQU0sUUFBUSxJQUFJLFlBQVk7QUFDOUIsVUFBTSxlQUFlLEdBQUc7QUFFeEIsVUFBTSxhQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLO0FBQUEsTUFDakMsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLE9BQU8sQ0FBQyxLQUFLO0FBQUEsSUFDZixDQUFDO0FBR0QsZUFBVyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQzdELFFBQUUsZUFBZTtBQUNqQixVQUFJLFNBQVM7QUFBQSxJQUNmLENBQUM7QUFDRCxlQUFXLFFBQVEsaUJBQWlCLHdCQUF3QixNQUFNO0FBQ2hFLFVBQUksU0FBUztBQUFBLElBQ2YsQ0FBQztBQUVELFVBQU0sTUFBTSxJQUFJLGNBQWMsS0FBSyxLQUFLO0FBR3hDLFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixjQUFNLE9BQU8sSUFBSSxZQUFZO0FBQzdCLGVBQU87QUFBQSxVQUNMLFFBQVEsS0FBSztBQUFBLFVBQ2IsT0FBTyxLQUFLO0FBQUEsVUFDWixPQUFPLEtBQUssZUFBZSxZQUFZLElBQUk7QUFBQSxVQUMzQyxNQUFNLEtBQUs7QUFBQSxVQUNYLFlBQVksS0FBSztBQUFBLFVBQ2pCLFdBQVcsS0FBSztBQUFBLFVBQ2hCLGNBQWMsS0FBSztBQUFBLFVBQ25CLGdCQUFnQixLQUFLO0FBQUEsVUFDckIsUUFBUSxLQUFLO0FBQUEsVUFDYixRQUFRLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQzNCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxZQUFJLE1BQU0sS0FBSyxTQUFTLEdBQUc7QUFDekIsZ0JBQU0sWUFBWSxLQUFLO0FBQUEsUUFDekI7QUFDQSxZQUFJLGlCQUFpQixJQUFJLFlBQVksQ0FBQztBQUFBLE1BQ3hDO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFVBQVUsZUFBZSxPQUFPO0FBQzlCLFlBQUksVUFBVSxZQUFZO0FBQzFCLFlBQUksaUJBQWlCLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDeEM7QUFBQSxNQUNBLFFBQVEsTUFBZ0I7QUFDdEIsWUFBSSxRQUFRLElBQUk7QUFDaEIsWUFBSSxpQkFBaUIsSUFBSSxZQUFZLENBQUM7QUFBQSxNQUN4QztBQUFBLE1BQ0EsVUFBVSxTQUE2QjtBQUNyQyxZQUFJLFVBQVUsT0FBTztBQUNyQixZQUFJLGlCQUFpQixJQUFJLFlBQVksQ0FBQztBQUFBLE1BQ3hDO0FBQUEsTUFDQSxvQkFBb0I7QUFDbEIsWUFBSSxrQkFBa0I7QUFDdEIsWUFBSSxpQkFBaUIsSUFBSSxZQUFZLENBQUM7QUFBQSxNQUN4QztBQUFBLE1BQ0Esc0JBQXNCO0FBQ3BCLFlBQUksb0JBQW9CO0FBQ3hCLFlBQUksaUJBQWlCLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDeEM7QUFBQSxNQUNBLHdCQUF3QjtBQUN0QixZQUFJLHNCQUFzQjtBQUMxQixZQUFJLGlCQUFpQixJQUFJLFlBQVksQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
