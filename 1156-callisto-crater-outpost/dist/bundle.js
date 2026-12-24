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

  // ../tmp/pf-build-phaser-shim-EAvBhd/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-EAvBhd/phaser-global-shim.cjs"(exports, module) {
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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/callisto_bgm.mp3",
    select: "assets/audio/sfx_select.wav",
    build: "assets/audio/sfx_build.wav",
    upgrade: "assets/audio/sfx_upgrade.wav",
    launch: "assets/audio/sfx_launch.wav",
    upload: "assets/audio/sfx_upload.wav",
    storm_warn: "assets/audio/sfx_storm_warn.wav",
    power_low: "assets/audio/sfx_power_low.wav",
    victory: "assets/audio/sfx_victory.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "callisto_outpost_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(AUDIO_TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.unlock();
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      this.mgr.unlock();
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/scenes/OutpostScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var GRID_COLS = 10;
  var GRID_ROWS = 7;
  var MODULE_ORDER = [
    "power",
    "battery",
    "drill",
    "shelter",
    "pad",
    "lab"
  ];
  var MODULE_CONFIGS = {
    hub: {
      id: "hub",
      name: "Command Hub",
      shortName: "Command",
      spriteKey: "mod_hub",
      costIce: 0,
      upgradeCostIce: 45,
      powerGen: 5,
      powerUse: 1,
      batteryCap: 60,
      iceRate: 1,
      sampleRate: 0.4,
      labUploadSpeed: 0,
      shieldRating: 20,
      buildable: false,
      summary: "Automated core of your Callisto staging base. Provides baseline power, storage, and command telemetry.",
      realWorldNote: "Real outer-planet hubs start with a compact autonomous core that checks health and power budgets before expanding."
    },
    power: {
      id: "power",
      name: "Solar / RTG Array",
      shortName: "Power",
      spriteKey: "mod_power",
      costIce: 20,
      upgradeCostIce: 30,
      powerGen: 6,
      powerUse: 0,
      batteryCap: 0,
      iceRate: 0,
      sampleRate: 0,
      labUploadSpeed: 0,
      shieldRating: 0,
      buildable: true,
      summary: "Generates +6 Power/s (+25% on High Ridges) using a nuclear RTG core paired with high-efficiency outer-system solar wings.",
      realWorldNote: "At Jupiter (5.2x farther from the Sun than Earth), sunlight is 27x weaker\u2014so missions combine solar arrays with RTG heat generators."
    },
    battery: {
      id: "battery",
      name: "Battery Bank",
      shortName: "Battery",
      spriteKey: "mod_battery",
      costIce: 20,
      upgradeCostIce: 25,
      powerGen: 0,
      powerUse: 0,
      batteryCap: 85,
      iceRate: 0,
      sampleRate: 0,
      labUploadSpeed: 0,
      shieldRating: 0,
      buildable: true,
      summary: "Stores +85 extra Battery Reserve so your outpost can run Radiation Lockdowns without a power outage.",
      realWorldNote: "Spacecraft engineers size battery reserves to cover peak power spikes like eclipses, radio bursts, and storm lockdowns."
    },
    drill: {
      id: "drill",
      name: "Ice Core Drill",
      shortName: "Ice Drill",
      spriteKey: "mod_drill",
      costIce: 25,
      upgradeCostIce: 35,
      powerGen: 0,
      powerUse: 2,
      batteryCap: 0,
      iceRate: 3.6,
      sampleRate: 3,
      labUploadSpeed: 0,
      shieldRating: 0,
      buildable: true,
      summary: "Extracts +3.6 Ice/Fuel & Ice Core Samples per sec. Gains +50% output on sparkling cyan Valhalla Ice Rim tiles!",
      realWorldNote: "Callisto\u2019s crust is ~50% water ice! Splitting water (H\u2082O) via electrolysis creates liquid hydrogen and oxygen rocket propellant."
    },
    shelter: {
      id: "shelter",
      name: "Radiation Shelter",
      shortName: "Shelter",
      spriteKey: "mod_shelter",
      costIce: 30,
      upgradeCostIce: 35,
      powerGen: 0,
      powerUse: 1,
      batteryCap: 0,
      iceRate: 0,
      sampleRate: 0,
      labUploadSpeed: 0,
      shieldRating: 45,
      buildable: true,
      summary: "Raises Outpost Shielding (+45%) and lowers power drain during Solar Particle Storm Lockdowns.",
      realWorldNote: "Water ice and dense tungsten alloys absorb high-energy solar protons, keeping delicate electronics and future crews safe."
    },
    pad: {
      id: "pad",
      name: "Shuttle Pad",
      shortName: "Shuttle Pad",
      spriteKey: "mod_pad",
      costIce: 35,
      upgradeCostIce: 40,
      powerGen: 0,
      powerUse: 2,
      batteryCap: 0,
      iceRate: 0,
      sampleRate: 0,
      labUploadSpeed: 0,
      shieldRating: 0,
      buildable: true,
      summary: "Refuels and launches automated science shuttles inward to Ganymede and Europa. Level 2 speeds up shuttle turnarounds by 25%.",
      realWorldNote: "Using Callisto as a low-radiation staging hub lets shuttles make quick science hops into Jupiter\u2019s radiation belts and return safely."
    },
    lab: {
      id: "lab",
      name: "Comms & Lab Dish",
      shortName: "Lab Dish",
      spriteKey: "mod_lab",
      costIce: 30,
      upgradeCostIce: 40,
      powerGen: 0,
      powerUse: 2.5,
      batteryCap: 0,
      iceRate: 0,
      sampleRate: 0,
      labUploadSpeed: 6.5,
      shieldRating: 0,
      buildable: true,
      summary: "Processes Ice Core Samples and auto-uploads Data Bursts (+8% Research each!). Gains +25% speed on High Ridges.",
      realWorldNote: "Deep-space dishes compress spectrometer findings into data packets beamed across 600+ million km to Earth\u2019s Deep Space Network."
    }
  };
  var SHUTTLE_DESTINATIONS = {
    ganymede: {
      id: "ganymede",
      name: "Ganymede",
      orbitRadiusNorm: 0.62,
      deltaVLabel: "Medium \u0394v (2.4 km/s)",
      fuelCostIce: 25,
      durationSec: 13,
      researchReward: 12,
      sampleReward: 22,
      radiationMsvDay: 80,
      summary: "Largest moon in the Solar System\u2014and the only moon with its own magnetic field!",
      scienceFact: "Ganymede\u2019s magnetosphere deflects some of Jupiter\u2019s radiation, making it a medium-risk, medium-fuel research stop."
    },
    europa: {
      id: "europa",
      name: "Europa",
      orbitRadiusNorm: 0.36,
      deltaVLabel: "High \u0394v (4.1 km/s)",
      fuelCostIce: 45,
      durationSec: 20,
      researchReward: 24,
      sampleReward: 40,
      radiationMsvDay: 5400,
      summary: "Cracked icy shell hiding a warm salty global ocean\u2014top target in the search for life!",
      scienceFact: "Europa sits deep inside Jupiter\u2019s radiation belts (5,400 mSv/day vs Callisto\u2019s 0.5 mSv/day), so short robotic shuttle visits from Callisto are much safer."
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "build_power",
      title: "Step 1 of 4: Power Budget",
      instruction: "Select Solar / RTG Array below and tap any open crater tile to generate steady outer-system power.",
      tip: "High Crater Ridges (amber border) give +25% bonus power!",
      highlightModule: "power"
    },
    {
      id: "build_drill",
      title: "Step 2 of 4: Harvest Ancient Ice",
      instruction: "Select Ice Core Drill and place it on the map to mine Water Ice for fuel and collect Ice Core Samples.",
      tip: "Sparkling cyan Valhalla Ice Rim tiles give +50% drill output!",
      highlightModule: "drill"
    },
    {
      id: "build_lab",
      title: "Step 3 of 4: Science & Uploads",
      instruction: "Build a Comms & Lab Dish so your outpost automatically analyzes Ice Core Samples and beams Research to Earth.",
      tip: "Every time Sample Buffer reaches 100%, you earn an automatic +8% Research burst!",
      highlightModule: "lab"
    },
    {
      id: "launch_shuttle",
      title: "Step 4 of 4: Jovian Staging Hub",
      instruction: "Build a Shuttle Pad, then launch an automated shuttle to Ganymede or Europa from the Orbital Map!",
      tip: "Callisto\u2019s low radiation saves shielding costs\u2014spend your Ice Fuel on Delta-v shuttle trips inward.",
      highlightModule: "pad"
    }
  ];
  var POPUP_EXPLANATIONS = {
    first_sample_upload: {
      id: "first_sample_upload",
      badge: "SCIENCE MILESTONE",
      title: "Sample Analysis Bonus Uploaded!",
      body: "Your Comms & Lab Dish just finished scanning a full batch of Ice Core Samples and beamed the data back to Earth for a +8% Research Progress burst!",
      realWorldTip: "Real mission planners automate lab analysis and data compression so spacecraft keep producing discoveries even while engineers sleep.",
      terms: ["ice_core", "valhalla_basin"]
    },
    first_storm_warning: {
      id: "first_storm_warning",
      badge: "SPACE WEATHER ALERT",
      title: "Solar Particle Storm Incoming!",
      body: "Callisto normally sits safely outside Jupiter\u2019s deadly Radiation Belts, keeping daily shielding cheap. However, a Solar Particle Storm is heading our way! Toggle Radiation Lockdown ON when the storm arrives\u2014and make sure you have Battery Reserve and a Radiation Shelter ready.",
      realWorldTip: "During solar storms, astronauts and automated probes enter shielded safe-mode lockdowns powered by backup batteries until particle levels drop.",
      terms: ["solar_storm", "radiation_belt", "power_budget"]
    },
    first_power_outage: {
      id: "first_power_outage",
      badge: "POWER BUDGET WARNING",
      title: "Battery Depleted \u2014 Research Paused!",
      body: "Your Battery Reserve hit 0%! To protect core life-support and flight computers, scientific Research Progress and Sample Uploads have paused until your Power generation exceeds demand and batteries recharge above 10%.",
      realWorldTip: 'In real space missions, power budgets are strict: when energy runs low, science instruments shut down first ("safe mode") until power recovers.',
      terms: ["power_budget", "rtg"]
    },
    first_shuttle_launch: {
      id: "first_shuttle_launch",
      badge: "ORBITAL MECHANICS",
      title: "Jovian Shuttle Launched!",
      body: "Your automated shuttle is heading inward from Callisto! Because Callisto orbits farther from Jupiter, inward trips take more Delta-v (rocket fuel and travel time), but your main base stays safe from Jupiter\u2019s harsh radiation belts.",
      realWorldTip: "Mission architects constantly weigh safety against Delta-v: staging on Callisto trades extra shuttle fuel for a base that can run for years.",
      terms: ["delta_v", "ganymede", "callisto"]
    },
    first_europa_launch: {
      id: "first_europa_launch",
      badge: "DEEP SCIENCE TARGET",
      title: "Inbound to Europa\u2019s Ocean World!",
      body: "Europa receives over 10,000 times more daily radiation than Callisto! By keeping your permanent hub on Callisto and sending quick robotic shuttles to Europa, you capture huge ocean-world science while keeping shielding costs low.",
      realWorldTip: "NASA\u2019s Europa Clipper uses elliptical flybys\u2014dipping briefly into Europa\u2019s radiation zone and retreating\u2014just like your Callisto shuttle!",
      terms: ["europa", "radiation_belt", "delta_v"]
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      id: "callisto",
      term: "Callisto",
      category: "Callisto Geology",
      plainDefinition: "Jupiter\u2019s outermost large moon\u2014an ancient, heavily cratered world of half rock and half water ice.",
      realWorldLink: "Because Callisto orbits 1.88 million km from Jupiter, it sits outside the worst radiation belts, making it NASA\u2019s top candidate for a future human staging base."
    },
    {
      id: "valhalla_basin",
      term: "Valhalla Basin",
      category: "Callisto Geology",
      plainDefinition: "A gigantic 3,800 km multi-ring impact crater on Callisto whose bright rings expose clean water ice just beneath the dark dusty crust.",
      realWorldLink: "Drilling near bright icy crater rims lets future missions harvest water for drinking, breathable oxygen, and rocket fuel."
    },
    {
      id: "radiation_belt",
      term: "Radiation Belt",
      category: "Space Weather",
      plainDefinition: "A donut-shaped zone of trapped high-speed particles around Jupiter\u2019s powerful magnetic field that can damage electronics and living cells.",
      realWorldLink: "Europa gets ~5,400 mSv of radiation per day (lethal in hours), while Callisto gets only ~0.5 mSv/day\u2014saving tons of heavy shielding."
    },
    {
      id: "delta_v",
      term: "Delta-v (\u0394v)",
      category: "Orbital Mechanics",
      plainDefinition: 'Literally "change in velocity"\u2014the amount of rocket push (and fuel) needed to move a spacecraft from one moon\u2019s orbit to another.',
      realWorldLink: "Mission planners budget Delta-v like road-trip gas mileage: going farther inward to Europa costs more Delta-v than hopping to Ganymede."
    },
    {
      id: "rtg",
      term: "RTG (Radioisotope Generator)",
      category: "Outpost Engineering",
      plainDefinition: "A compact nuclear battery that turns natural heat from decaying plutonium into steady electricity\u2014day or night, even far from the Sun.",
      realWorldLink: "Voyager, Curiosity, Perseverance, and Cassini all used RTGs because sunlight gets very faint in the outer Solar System."
    },
    {
      id: "ice_core",
      term: "Ice Core Sample",
      category: "Callisto Geology",
      plainDefinition: "A cylinder of ancient frozen ice drilled from deep underground that preserves clues about a world\u2019s 4-billion-year history.",
      realWorldLink: "Scientists drill ice cores in Antarctica and plan to do the same on icy moons to study ancient chemistry and buried oceans."
    },
    {
      id: "solar_storm",
      term: "Solar Particle Storm",
      category: "Space Weather",
      plainDefinition: "A burst of energetic particles launched by the Sun during a solar flare that sweeps across the Solar System.",
      realWorldLink: "Even on radiation-safe Callisto, outposts monitor space-weather alerts and enter battery-powered Radiation Shelter Lockdowns during storms."
    },
    {
      id: "power_budget",
      term: "Power Budget",
      category: "Outpost Engineering",
      plainDefinition: "The careful balance between how much electricity your outpost generates, how much it spends, and how much it saves in batteries.",
      realWorldLink: "If demand beats supply and batteries hit 0%, real spacecraft enter Safe Mode and pause science instruments until power recovers."
    },
    {
      id: "ganymede",
      term: "Ganymede",
      category: "Orbital Mechanics",
      plainDefinition: "Jupiter\u2019s largest moon (bigger than Mercury!) and the only moon known to generate its own magnetic field.",
      realWorldLink: "ESA\u2019s JUICE spacecraft is traveling right now to study Ganymede\u2019s subsurface ocean and magnetic shield."
    },
    {
      id: "europa",
      term: "Europa",
      category: "Orbital Mechanics",
      plainDefinition: "A smooth, cracked icy moon hiding a vast liquid saltwater ocean beneath its crust\u2014one of the best places to search for alien life.",
      realWorldLink: "Because Europa sits inside Jupiter\u2019s harsh radiation belts, robotic shuttles launched from Callisto can study it with much lower risk."
    }
  ];

  // src/scenes/OutpostScene.ts
  var WORLD_W = 1280;
  var WORLD_H = 720;
  var TILE_SIZE = 74;
  var GRID_W = GRID_COLS * TILE_SIZE;
  var GRID_H = GRID_ROWS * TILE_SIZE;
  var GRID_ORIGIN_X = Math.round((WORLD_W - GRID_W) * 0.5) - 48;
  var GRID_ORIGIN_Y = Math.round((WORLD_H - GRID_H) * 0.5) + 10;
  var OutpostScene = class extends import_phaser.default.Scene {
    sim;
    surfaceImg;
    starfieldGfx;
    gridGfx;
    hoverGfx;
    stormOverlay;
    shieldOverlayGfx;
    moduleVisuals = /* @__PURE__ */ new Map();
    flyingShuttles = [];
    hoverTile = null;
    lastSnap = null;
    starSeeds = [];
    onResizeBound;
    onSimStateBound;
    onFloatTextBound;
    onUploadBeamBound;
    onShuttleLaunchBound;
    onShuttleReturnBound;
    constructor() {
      super({ key: "OutpostScene" });
    }
    setSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("callisto_surface", "assets/backgrounds/callisto_surface.png");
      this.load.image("mod_hub", "assets/sprites/mod_hub.png");
      this.load.image("mod_power", "assets/sprites/mod_power.png");
      this.load.image("mod_battery", "assets/sprites/mod_battery.png");
      this.load.image("mod_drill", "assets/sprites/mod_drill.png");
      this.load.image("mod_shelter", "assets/sprites/mod_shelter.png");
      this.load.image("mod_pad", "assets/sprites/mod_pad.png");
      this.load.image("mod_lab", "assets/sprites/mod_lab.png");
      this.load.image("shuttle", "assets/sprites/shuttle.png");
    }
    create() {
      this.moduleVisuals.clear();
      this.flyingShuttles = [];
      this.hoverTile = null;
      this.starfieldGfx = this.add.graphics().setDepth(0);
      this.starSeeds = [];
      for (let i = 0; i < 90; i++) {
        const seed = (i * 9301 + 49297) % 233280;
        const sx = seed * 17 % WORLD_W;
        const sy = seed * 31 % WORLD_H;
        this.starSeeds.push({
          x: sx,
          y: sy,
          r: i % 3 === 0 ? 1.8 : 1.1,
          phase: i * 0.7 % (Math.PI * 2)
        });
      }
      this.surfaceImg = this.add.image(WORLD_W * 0.5, WORLD_H * 0.5, "callisto_surface").setDepth(1);
      const bgScale = Math.max(WORLD_W / this.surfaceImg.width, WORLD_H / this.surfaceImg.height) * 1.04;
      this.surfaceImg.setScale(bgScale);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.hoverGfx = this.add.graphics().setDepth(5);
      this.shieldOverlayGfx = this.add.graphics().setDepth(18);
      this.stormOverlay = this.add.rectangle(WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W * 1.6, WORLD_H * 1.6, 16743209, 0).setDepth(19);
      this.input.on("pointermove", (pointer) => {
        const cell = this.worldToTile(pointer.worldX, pointer.worldY);
        this.hoverTile = cell;
      });
      this.input.on("pointerdown", (pointer) => {
        if (!this.sim) return;
        const snap = this.sim.getSnapshot();
        if (snap.screen !== "playing" || snap.activePopup) return;
        const cell = this.worldToTile(pointer.worldX, pointer.worldY);
        if (cell) {
          this.sim.selectTile(cell.col, cell.row);
        }
      });
      this.onResizeBound = () => this.updateCameraLayout();
      this.scale.on("resize", this.onResizeBound);
      this.updateCameraLayout();
      if (this.sim) {
        this.onSimStateBound = (snap) => this.syncFromSnapshot(snap);
        this.onFloatTextBound = (p) => this.spawnFloatText(p.col, p.row, p.text, p.color);
        this.onUploadBeamBound = (p) => this.spawnUploadBeam(p.col, p.row);
        this.onShuttleLaunchBound = (p) => this.spawnShuttleAnimation(p.shuttle.padCol, p.shuttle.padRow, true);
        this.onShuttleReturnBound = (p) => this.spawnShuttleAnimation(p.shuttle.padCol, p.shuttle.padRow, false);
        this.sim.on("state", this.onSimStateBound);
        this.sim.on("floatText", this.onFloatTextBound);
        this.sim.on("uploadBeam", this.onUploadBeamBound);
        this.sim.on("shuttleLaunch", this.onShuttleLaunchBound);
        this.sim.on("shuttleReturn", this.onShuttleReturnBound);
        this.syncFromSnapshot(this.sim.getSnapshot());
      }
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.sim) {
          if (this.onSimStateBound) this.sim.off("state", this.onSimStateBound);
          if (this.onFloatTextBound) this.sim.off("floatText", this.onFloatTextBound);
          if (this.onUploadBeamBound) this.sim.off("uploadBeam", this.onUploadBeamBound);
          if (this.onShuttleLaunchBound) this.sim.off("shuttleLaunch", this.onShuttleLaunchBound);
          if (this.onShuttleReturnBound) this.sim.off("shuttleReturn", this.onShuttleReturnBound);
        }
      });
    }
    updateCameraLayout() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const isPortrait = vh > vw;
      const targetW = isPortrait ? GRID_W + 120 : GRID_W + 390;
      const targetH = isPortrait ? GRID_H + 340 : GRID_H + 225;
      const zoom = Math.min(vw / targetW, vh / targetH);
      cam.setZoom(Math.max(0.42, Math.min(1.65, zoom)));
      const centerX = GRID_ORIGIN_X + GRID_W * 0.5 + (isPortrait ? 0 : 95);
      const centerY = GRID_ORIGIN_Y + GRID_H * 0.5 + (isPortrait ? 18 : 8);
      cam.centerOn(centerX, centerY);
    }
    tileToWorld(col, row) {
      return {
        x: GRID_ORIGIN_X + col * TILE_SIZE + TILE_SIZE * 0.5,
        y: GRID_ORIGIN_Y + row * TILE_SIZE + TILE_SIZE * 0.5
      };
    }
    worldToTile(wx, wy) {
      const col = Math.floor((wx - GRID_ORIGIN_X) / TILE_SIZE);
      const row = Math.floor((wy - GRID_ORIGIN_Y) / TILE_SIZE);
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return { col, row };
    }
    syncFromSnapshot(snap) {
      this.lastSnap = snap;
      const activeIds = new Set(snap.modules.map((m) => m.id));
      for (const [id, vis] of this.moduleVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.container.destroy();
          this.moduleVisuals.delete(id);
        }
      }
      for (const mod of snap.modules) {
        const existing = this.moduleVisuals.get(mod.id);
        if (!existing) {
          this.createModuleVisual(mod);
        } else if (existing.level !== mod.level) {
          existing.level = mod.level;
          existing.lvlBadge.setText("LVL 2").setVisible(true);
          this.tweens.add({
            targets: existing.container,
            scale: { from: 1.18, to: 1 },
            duration: 280,
            ease: "Back.easeOut"
          });
        }
      }
      this.drawGrid(snap);
    }
    createModuleVisual(mod) {
      const pos = this.tileToWorld(mod.col, mod.row);
      const cfg = MODULE_CONFIGS[mod.type];
      const container = this.add.container(pos.x, pos.y).setDepth(10);
      const ringColor = mod.type === "hub" ? 4973055 : mod.type === "power" ? 16758861 : mod.type === "shelter" ? 7074168 : 5817599;
      const pulseRing = this.add.circle(0, 0, TILE_SIZE * 0.43, ringColor, 0.14).setStrokeStyle(1.5, ringColor, 0.55);
      const sprite = this.add.image(0, 0, cfg.spriteKey);
      const maxDim = Math.max(sprite.width, sprite.height);
      const targetSize = mod.type === "hub" ? TILE_SIZE * 0.94 : TILE_SIZE * 0.86;
      sprite.setScale(targetSize / maxDim);
      const lvlBadge = this.add.text(TILE_SIZE * 0.28, -TILE_SIZE * 0.34, "LVL 2", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#0b1424",
        backgroundColor: "#ffd166",
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5).setVisible(mod.level === 2);
      container.add([pulseRing, sprite, lvlBadge]);
      container.setScale(0.3);
      this.tweens.add({
        targets: container,
        scale: 1,
        duration: 260,
        ease: "Back.easeOut"
      });
      this.moduleVisuals.set(mod.id, {
        container,
        sprite,
        pulseRing,
        lvlBadge,
        type: mod.type,
        level: mod.level
      });
    }
    drawGrid(snap) {
      const g = this.gridGfx;
      g.clear();
      const placing = snap.selectedBuild !== null;
      for (const tile of snap.tiles) {
        const x = GRID_ORIGIN_X + tile.col * TILE_SIZE;
        const y = GRID_ORIGIN_Y + tile.row * TILE_SIZE;
        const pad = 2;
        if (tile.terrain === "pit") {
          g.fillStyle(396054, 0.36);
          g.fillRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
          g.lineStyle(1.2, 16739179, placing ? 0.45 : 0.2);
          g.strokeRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
          continue;
        }
        if (tile.terrain === "ice_rim") {
          g.fillStyle(4973055, placing && snap.selectedBuild === "drill" ? 0.24 : 0.11);
          g.fillRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
          g.lineStyle(1.4, 8319743, placing && snap.selectedBuild === "drill" ? 0.85 : 0.36);
          g.strokeRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
        } else if (tile.terrain === "ridge") {
          g.fillStyle(16758861, placing && (snap.selectedBuild === "power" || snap.selectedBuild === "lab") ? 0.22 : 0.08);
          g.fillRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
          g.lineStyle(1.4, 16762992, placing && (snap.selectedBuild === "power" || snap.selectedBuild === "lab") ? 0.82 : 0.3);
          g.strokeRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
        } else {
          g.fillStyle(793136, placing && !tile.moduleId ? 0.14 : 0.06);
          g.fillRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
          g.lineStyle(1, 9025248, placing && !tile.moduleId ? 0.32 : 0.16);
          g.strokeRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
        }
        if (snap.selectedTile && snap.selectedTile.col === tile.col && snap.selectedTile.row === tile.row) {
          g.lineStyle(2.8, 16777215, 0.95);
          g.strokeRoundedRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2, 8);
        }
      }
    }
    spawnFloatText(col, row, text, color) {
      const pos = this.tileToWorld(col, row);
      const label = this.add.text(pos.x, pos.y - 26, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#07111f",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(25);
      this.tweens.add({
        targets: label,
        y: pos.y - 68,
        alpha: 0,
        duration: 1350,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    spawnUploadBeam(col, row) {
      const pos = this.tileToWorld(col, row);
      const ring = this.add.circle(pos.x, pos.y, 12, 7074168, 0.25).setDepth(22);
      ring.setStrokeStyle(3, 7074168, 0.95);
      this.tweens.add({
        targets: ring,
        radius: 90,
        alpha: 0,
        duration: 820,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      const beam = this.add.rectangle(pos.x, pos.y - 160, 6, 320, 4973055, 0.7).setDepth(21);
      this.tweens.add({
        targets: beam,
        scaleX: 0.1,
        alpha: 0,
        duration: 700,
        ease: "Quad.easeOut",
        onComplete: () => beam.destroy()
      });
    }
    spawnShuttleAnimation(col, row, goingUp) {
      const pos = this.tileToWorld(col, row);
      const sprite = this.add.image(pos.x, pos.y, "shuttle").setDepth(20);
      const baseScale = TILE_SIZE * 0.72 / Math.max(sprite.width, sprite.height);
      sprite.setScale(baseScale);
      if (!goingUp) {
        sprite.setPosition(pos.x + 120, pos.y - 240);
        sprite.setAngle(205);
      } else {
        sprite.setAngle(24);
      }
      const exhaust = this.add.circle(sprite.x, sprite.y, 10, 4973055, 0.75).setDepth(19);
      this.flyingShuttles.push({
        sprite,
        exhaust,
        progress: 0,
        goingUp,
        startX: pos.x,
        startY: pos.y
      });
    }
    update(time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      if (this.sim) {
        this.sim.step(dt);
      }
      const tSec = time * 1e-3;
      this.starfieldGfx.clear();
      for (const s of this.starSeeds) {
        const alpha = 0.25 + 0.45 * Math.abs(Math.sin(tSec * 1.1 + s.phase));
        this.starfieldGfx.fillStyle(14218239, alpha);
        this.starfieldGfx.fillCircle(s.x, s.y, s.r);
      }
      this.hoverGfx.clear();
      if (this.hoverTile && this.lastSnap?.screen === "playing") {
        const tile = this.lastSnap.tiles[this.hoverTile.row * GRID_COLS + this.hoverTile.col];
        if (tile) {
          const x = GRID_ORIGIN_X + tile.col * TILE_SIZE;
          const y = GRID_ORIGIN_Y + tile.row * TILE_SIZE;
          const canPlace = this.lastSnap.selectedBuild !== null && !tile.moduleId && tile.terrain !== "pit";
          const color = this.lastSnap.selectedBuild !== null ? canPlace ? 7074168 : 16739179 : 4973055;
          this.hoverGfx.lineStyle(2.4, color, 0.9);
          this.hoverGfx.strokeRoundedRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4, 8);
        }
      }
      const snap = this.lastSnap;
      const powered = snap ? !snap.powerOutage : true;
      for (const vis of this.moduleVisuals.values()) {
        const pulse = powered ? 0.12 + 0.12 * Math.sin(tSec * 3.2) : 0.04;
        vis.pulseRing.setFillStyle(vis.pulseRing.fillColor, pulse);
        if (vis.type === "lab" && powered) {
          vis.sprite.setRotation(Math.sin(tSec * 0.7) * 0.16);
        }
        if (snap?.powerOutage) {
          vis.sprite.setAlpha(0.72);
        } else {
          vis.sprite.setAlpha(1);
        }
      }
      this.shieldOverlayGfx.clear();
      if (snap) {
        if (snap.stormPhase === "storm") {
          const shimmer = 0.13 + 0.08 * Math.sin(tSec * 7.5);
          this.stormOverlay.setFillStyle(16739115, shimmer);
        } else if (snap.stormPhase === "warning") {
          const shimmer = 0.05 + 0.04 * Math.sin(tSec * 4.5);
          this.stormOverlay.setFillStyle(16758861, shimmer);
        } else {
          this.stormOverlay.setFillStyle(16743209, 0);
        }
        if (snap.lockdownActive && !snap.powerOutage) {
          const shieldAlpha = 0.32 + 0.18 * Math.sin(tSec * 4);
          for (const mod of snap.modules) {
            const pos = this.tileToWorld(mod.col, mod.row);
            this.shieldOverlayGfx.lineStyle(2.2, 4973055, shieldAlpha);
            this.shieldOverlayGfx.strokeCircle(pos.x, pos.y, TILE_SIZE * 0.5);
            this.shieldOverlayGfx.fillStyle(4973055, 0.08);
            this.shieldOverlayGfx.fillCircle(pos.x, pos.y, TILE_SIZE * 0.5);
          }
        }
      }
      for (let i = this.flyingShuttles.length - 1; i >= 0; i--) {
        const fs = this.flyingShuttles[i];
        fs.progress += dt * 0.65;
        const p = Math.min(1, fs.progress);
        const eased = fs.goingUp ? p * p : 1 - (1 - p) * (1 - p);
        if (fs.goingUp) {
          fs.sprite.setPosition(fs.startX + eased * 145, fs.startY - eased * 310);
          fs.sprite.setAlpha(1 - Math.max(0, (p - 0.65) / 0.35));
          fs.exhaust.setPosition(fs.sprite.x - 10, fs.sprite.y + 18);
          fs.exhaust.setScale(0.8 + 0.6 * Math.sin(tSec * 30));
          fs.exhaust.setAlpha(fs.sprite.alpha * 0.8);
        } else {
          fs.sprite.setPosition(fs.startX + (1 - eased) * 145, fs.startY - (1 - eased) * 310);
          fs.sprite.setAlpha(Math.min(1, p * 2.5));
          fs.exhaust.setPosition(fs.sprite.x + 8, fs.sprite.y - 16);
          fs.exhaust.setAlpha((1 - p) * 0.75);
        }
        if (fs.progress >= 1) {
          fs.sprite.destroy();
          fs.exhaust.destroy();
          this.flyingShuttles.splice(i, 1);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim.ts
  var ICE_RIM_COORDS = /* @__PURE__ */ new Set([
    "1,1",
    "3,1",
    "2,2",
    "5,2",
    "6,2",
    "7,1",
    "8,2",
    "2,5",
    "3,5",
    "7,5"
  ]);
  var RIDGE_COORDS = /* @__PURE__ */ new Set([
    "4,1",
    "5,1",
    "6,3",
    "5,4",
    "6,5",
    "8,4",
    "1,3",
    "1,4",
    "4,5"
  ]);
  var PIT_COORDS = /* @__PURE__ */ new Set(["2,1", "8,1", "7,4"]);
  var STORM_WARNING_SEC = 10;
  var STORM_DURATION_SEC = 14;
  var STORM_INTERVAL_SEC = 48;
  var OutpostSimulation = class extends eventemitter3_default {
    screen = "title";
    simTimeSec = 0;
    speed = 1;
    pausedByModal = false;
    ice = 95;
    battery = 52;
    maxBattery = 60;
    powerGen = 5;
    powerUse = 1;
    netPower = 4;
    sampleBuffer = 0;
    research = 0;
    integrity = 100;
    shieldRating = 20;
    powerOutage = false;
    lockdownActive = false;
    stormPhase = "calm";
    stormTimerSec = 52;
    stormCount = 0;
    tiles = [];
    modules = [];
    shuttles = [];
    selectedBuild = null;
    selectedTile = null;
    tutorialActive = true;
    tutorialStepIndex = 0;
    activePopup = null;
    seenPopups = /* @__PURE__ */ new Set();
    victory = false;
    nextModuleUid = 1;
    nextShuttleUid = 1;
    stats = {
      missionDays: 1,
      modulesBuilt: 0,
      modulesUpgraded: 0,
      shuttlesGanymede: 0,
      shuttlesEuropa: 0,
      sampleUploads: 0,
      stormsSurvived: 0,
      outageSeconds: 0
    };
    constructor() {
      super();
      this.resetWorld("title");
    }
    resetWorld(targetScreen = "playing") {
      this.screen = targetScreen;
      this.simTimeSec = 0;
      this.speed = 1;
      this.pausedByModal = false;
      this.ice = 95;
      this.battery = 52;
      this.sampleBuffer = 0;
      this.research = 0;
      this.integrity = 100;
      this.powerOutage = false;
      this.lockdownActive = false;
      this.stormPhase = "calm";
      this.stormTimerSec = 52;
      this.stormCount = 0;
      this.modules = [];
      this.shuttles = [];
      this.selectedBuild = null;
      this.selectedTile = null;
      this.tutorialActive = true;
      this.tutorialStepIndex = 0;
      this.activePopup = null;
      this.seenPopups.clear();
      this.victory = false;
      this.nextModuleUid = 1;
      this.nextShuttleUid = 1;
      this.stats = {
        missionDays: 1,
        modulesBuilt: 0,
        modulesUpgraded: 0,
        shuttlesGanymede: 0,
        shuttlesEuropa: 0,
        sampleUploads: 0,
        stormsSurvived: 0,
        outageSeconds: 0
      };
      this.tiles = [];
      for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
          const key = `${col},${row}`;
          let terrain = "basin";
          if (PIT_COORDS.has(key)) terrain = "pit";
          else if (ICE_RIM_COORDS.has(key)) terrain = "ice_rim";
          else if (RIDGE_COORDS.has(key)) terrain = "ridge";
          this.tiles.push({ col, row, terrain, moduleId: null });
        }
      }
      this.placeInitialHub(4, 3);
      this.recomputeDerived();
      this.emitState();
    }
    placeInitialHub(col, row) {
      const tile = this.getTile(col, row);
      if (!tile) return;
      const id = `mod_${this.nextModuleUid++}`;
      this.modules.push({
        id,
        type: "hub",
        col,
        row,
        level: 1,
        builtAtSec: 0
      });
      tile.moduleId = id;
    }
    startMission() {
      if (this.screen === "title") {
        this.screen = "playing";
        this.selectedBuild = "power";
        this.emitState();
      } else if (this.screen === "gameover") {
        this.resetWorld("playing");
        this.selectedBuild = "power";
        this.emitState();
      }
    }
    getTile(col, row) {
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return void 0;
      return this.tiles[row * GRID_COLS + col];
    }
    getModuleById(id) {
      if (!id) return void 0;
      return this.modules.find((m) => m.id === id);
    }
    setSpeed(speed) {
      this.speed = speed;
      this.emit("sfx", "select");
      this.emitState();
    }
    setModalPaused(paused) {
      this.pausedByModal = paused;
      this.emitState();
    }
    selectBuild(type) {
      this.selectedBuild = this.selectedBuild === type ? null : type;
      if (this.selectedBuild) {
        this.selectedTile = null;
      }
      this.emit("sfx", "select");
      this.emitState();
    }
    selectTile(col, row) {
      const tile = this.getTile(col, row);
      if (!tile) return;
      if (this.selectedBuild && !tile.moduleId && tile.terrain !== "pit") {
        const ok = this.placeModule(this.selectedBuild, col, row);
        if (ok) return;
      }
      this.selectedTile = { col, row };
      this.emit("sfx", "select");
      this.emitState();
    }
    clearSelection() {
      this.selectedBuild = null;
      this.selectedTile = null;
      this.emitState();
    }
    placeModule(type, col, row) {
      if (this.screen !== "playing") return false;
      const cfg = MODULE_CONFIGS[type];
      if (!cfg || !cfg.buildable) return false;
      const tile = this.getTile(col, row);
      if (!tile) return false;
      if (tile.terrain === "pit") {
        this.emit("toast", { text: "Deep crater pit cannot support foundations.", tone: "warn" });
        return false;
      }
      if (tile.moduleId) {
        this.emit("toast", { text: "Tile already occupied by a module.", tone: "warn" });
        return false;
      }
      if (this.ice < cfg.costIce) {
        this.emit("toast", { text: `Need ${cfg.costIce} Ice/Fuel to build ${cfg.name}.`, tone: "warn" });
        return false;
      }
      this.ice -= cfg.costIce;
      const id = `mod_${this.nextModuleUid++}`;
      this.modules.push({
        id,
        type,
        col,
        row,
        level: 1,
        builtAtSec: this.simTimeSec
      });
      tile.moduleId = id;
      this.stats.modulesBuilt += 1;
      this.selectedTile = { col, row };
      let bonusNote = "";
      if (type === "drill" && tile.terrain === "ice_rim") {
        bonusNote = " (+50% ICE RIM!)";
      } else if ((type === "power" || type === "lab") && tile.terrain === "ridge") {
        bonusNote = " (+25% RIDGE!)";
      }
      this.recomputeDerived();
      this.emit("sfx", "build");
      this.emit("floatText", {
        col,
        row,
        text: `${cfg.shortName} Built${bonusNote}`,
        color: "#4be1ff"
      });
      this.checkTutorialProgress(type);
      this.emitState();
      return true;
    }
    upgradeModule(moduleId) {
      if (this.screen !== "playing") return false;
      const mod = this.getModuleById(moduleId);
      if (!mod || mod.level >= 2) return false;
      const cfg = MODULE_CONFIGS[mod.type];
      if (this.ice < cfg.upgradeCostIce) {
        this.emit("toast", { text: `Need ${cfg.upgradeCostIce} Ice/Fuel to upgrade.`, tone: "warn" });
        return false;
      }
      this.ice -= cfg.upgradeCostIce;
      mod.level = 2;
      this.stats.modulesUpgraded += 1;
      this.recomputeDerived();
      this.emit("sfx", "upgrade");
      this.emit("floatText", {
        col: mod.col,
        row: mod.row,
        text: "UPGRADED LVL 2!",
        color: "#ffd166"
      });
      this.emitState();
      return true;
    }
    demolishModule(moduleId) {
      if (this.screen !== "playing") return false;
      const mod = this.getModuleById(moduleId);
      if (!mod || mod.type === "hub") return false;
      const busy = this.shuttles.some((s) => s.padId === mod.id);
      if (busy) {
        this.emit("toast", { text: "Cannot dismantle pad while its shuttle is in flight.", tone: "warn" });
        return false;
      }
      const cfg = MODULE_CONFIGS[mod.type];
      const refund = Math.round(cfg.costIce * 0.5);
      this.ice += refund;
      const tile = this.getTile(mod.col, mod.row);
      if (tile) tile.moduleId = null;
      this.modules = this.modules.filter((m) => m.id !== mod.id);
      this.recomputeDerived();
      this.emit("sfx", "select");
      this.emit("floatText", {
        col: mod.col,
        row: mod.row,
        text: `+${refund} Ice Salvaged`,
        color: "#94d2ff"
      });
      this.emitState();
      return true;
    }
    toggleLockdown() {
      if (this.screen !== "playing") return;
      this.lockdownActive = !this.lockdownActive;
      this.recomputeDerived();
      this.emit("sfx", "select");
      this.emit("toast", {
        text: this.lockdownActive ? "Radiation Shelter Lockdown ACTIVE \u2014 extra battery draw engaged." : "Radiation Shelter Lockdown disengaged \u2014 normal power mode.",
        tone: this.lockdownActive ? "info" : "good"
      });
      this.emitState();
    }
    launchShuttle(destination, preferredPadId) {
      if (this.screen !== "playing") return false;
      const destCfg = SHUTTLE_DESTINATIONS[destination];
      if (!destCfg) return false;
      const pads = this.modules.filter((m) => m.type === "pad");
      if (pads.length === 0) {
        this.emit("toast", { text: "Build a Shuttle Pad first to launch orbital missions!", tone: "warn" });
        return false;
      }
      const busyPadIds = new Set(this.shuttles.map((s) => s.padId));
      let pad = preferredPadId ? pads.find((p) => p.id === preferredPadId && !busyPadIds.has(p.id)) : void 0;
      if (!pad) {
        pad = pads.find((p) => !busyPadIds.has(p.id));
      }
      if (!pad) {
        this.emit("toast", { text: "All Shuttle Pads have shuttles currently in transit!", tone: "warn" });
        return false;
      }
      if (this.powerOutage) {
        this.emit("toast", { text: "Power Outage! Restore battery above 10% before launch.", tone: "alert" });
        return false;
      }
      if (this.ice < destCfg.fuelCostIce) {
        this.emit("toast", { text: `Need ${destCfg.fuelCostIce} Ice/Fuel for ${destCfg.name} \u0394v burn.`, tone: "warn" });
        return false;
      }
      this.ice -= destCfg.fuelCostIce;
      const durationMult = pad.level === 2 ? 0.75 : 1;
      const shuttle = {
        id: `sh_${this.nextShuttleUid++}`,
        padId: pad.id,
        padCol: pad.col,
        padRow: pad.row,
        destination,
        elapsedSec: 0,
        durationSec: Math.round(destCfg.durationSec * durationMult),
        phase: "outbound"
      };
      this.shuttles.push(shuttle);
      this.emit("sfx", "launch");
      this.emit("shuttleLaunch", { shuttle });
      this.emit("floatText", {
        col: pad.col,
        row: pad.row,
        text: `LAUNCH -> ${destCfg.name.toUpperCase()}`,
        color: "#4be1ff"
      });
      if (this.tutorialActive && this.tutorialStepIndex === 3) {
        this.tutorialActive = false;
        this.emit("toast", {
          text: "Onboarding Complete! Reach 100% Research Readiness to complete the mission.",
          tone: "good"
        });
      }
      if (destination === "europa") {
        this.triggerPopupOnce("first_europa_launch");
      } else {
        this.triggerPopupOnce("first_shuttle_launch");
      }
      this.emitState();
      return true;
    }
    skipTutorial() {
      this.tutorialActive = false;
      this.emit("sfx", "select");
      this.emitState();
    }
    dismissPopup() {
      if (!this.activePopup) return;
      this.activePopup = null;
      this.emit("sfx", "select");
      this.emitState();
    }
    triggerStormNow() {
      if (this.screen !== "playing") return;
      this.stormPhase = "warning";
      this.stormTimerSec = STORM_WARNING_SEC;
      this.emit("sfx", "storm_warn");
      this.triggerPopupOnce("first_storm_warning");
      this.emitState();
    }
    triggerPopupOnce(id) {
      if (this.seenPopups.has(id)) return;
      this.seenPopups.add(id);
      this.activePopup = id;
    }
    checkTutorialProgress(builtType) {
      if (!this.tutorialActive) return;
      const step = TUTORIAL_STEPS[this.tutorialStepIndex];
      if (!step) {
        this.tutorialActive = false;
        return;
      }
      if (this.tutorialStepIndex === 0 && builtType === "power") {
        this.tutorialStepIndex = 1;
        this.selectedBuild = "drill";
      } else if (this.tutorialStepIndex === 1 && builtType === "drill") {
        this.tutorialStepIndex = 2;
        this.selectedBuild = "lab";
      } else if (this.tutorialStepIndex === 2 && builtType === "lab") {
        this.tutorialStepIndex = 3;
        this.selectedBuild = "pad";
      } else if (this.tutorialStepIndex === 3 && builtType === "pad") {
        this.selectedBuild = null;
      }
    }
    recomputeDerived() {
      let gen = 0;
      let use = 0;
      let cap = 0;
      let shield = 0;
      for (const mod of this.modules) {
        const cfg = MODULE_CONFIGS[mod.type];
        const tile = this.getTile(mod.col, mod.row);
        const lvlMult = mod.level === 2 ? 1.6 : 1;
        let pGen = cfg.powerGen * lvlMult;
        if (mod.type === "power" && tile?.terrain === "ridge") {
          pGen *= 1.25;
        }
        gen += pGen;
        use += cfg.powerUse * (mod.level === 2 ? 1.25 : 1);
        cap += cfg.batteryCap * lvlMult;
        shield += cfg.shieldRating * lvlMult;
      }
      if (this.lockdownActive) {
        const shelterCount = this.modules.filter((m) => m.type === "shelter").reduce((acc, m) => acc + (m.level === 2 ? 1.5 : 1), 0);
        const lockdownDraw = Math.max(3.5, 9.5 - shelterCount * 2.2);
        use += lockdownDraw;
      }
      this.powerGen = Math.round(gen * 10) / 10;
      this.powerUse = Math.round(use * 10) / 10;
      this.netPower = Math.round((this.powerGen - this.powerUse) * 10) / 10;
      this.maxBattery = Math.round(cap);
      this.battery = Math.min(this.battery, this.maxBattery);
      this.shieldRating = Math.min(100, Math.round(shield));
    }
    step(rawDt) {
      if (this.screen !== "playing") return;
      if (this.speed === 0 || this.pausedByModal || this.activePopup !== null) return;
      const dt = Math.min(rawDt, 0.25) * this.speed;
      if (dt <= 0) return;
      this.simTimeSec += dt;
      this.stats.missionDays = Math.max(1, Math.floor(this.simTimeSec / 5) + 1);
      this.recomputeDerived();
      this.battery = Math.max(0, Math.min(this.maxBattery, this.battery + this.netPower * dt));
      if (this.battery <= 0.01 && !this.powerOutage) {
        this.powerOutage = true;
        this.emit("sfx", "power_low");
        this.emit("toast", {
          text: "POWER OUTAGE! Research paused until Battery recovers above 10%.",
          tone: "alert"
        });
        this.triggerPopupOnce("first_power_outage");
      } else if (this.powerOutage && this.battery >= this.maxBattery * 0.1 && this.netPower > 0) {
        this.powerOutage = false;
        this.emit("toast", { text: "Power restored! Science labs & uploads resumed.", tone: "good" });
      }
      if (this.powerOutage) {
        this.stats.outageSeconds += dt;
      }
      const stormAllowed = !this.tutorialActive || this.tutorialStepIndex >= 2;
      if (stormAllowed) {
        this.stormTimerSec -= dt;
        if (this.stormPhase === "calm" && this.stormTimerSec <= 0) {
          this.stormPhase = "warning";
          this.stormTimerSec = STORM_WARNING_SEC;
          this.emit("sfx", "storm_warn");
          this.emit("toast", {
            text: "SOLAR PARTICLE STORM in 10s! Prepare batteries & Radiation Lockdown.",
            tone: "warn"
          });
          this.triggerPopupOnce("first_storm_warning");
        } else if (this.stormPhase === "warning" && this.stormTimerSec <= 0) {
          this.stormPhase = "storm";
          this.stormTimerSec = STORM_DURATION_SEC;
          this.stormCount += 1;
          this.emit("sfx", "storm_warn");
          this.emit("toast", {
            text: this.lockdownActive ? "Solar Particle Storm hitting! Lockdown shields holding strong." : "Solar Particle Storm hitting! Activate Radiation Lockdown to protect outpost!",
            tone: this.lockdownActive ? "info" : "alert"
          });
        } else if (this.stormPhase === "storm" && this.stormTimerSec <= 0) {
          this.stormPhase = "calm";
          this.stormTimerSec = STORM_INTERVAL_SEC;
          this.stats.stormsSurvived += 1;
          if (this.lockdownActive) {
            this.lockdownActive = false;
            this.recomputeDerived();
          }
          this.emit("toast", {
            text: "Solar Particle Storm cleared! Lockdown automatically disengaged.",
            tone: "good"
          });
        }
      }
      if (this.stormPhase === "storm") {
        if (this.lockdownActive && !this.powerOutage) {
          const leak = Math.max(0, (40 - this.shieldRating) * 0.012);
          this.integrity = Math.max(25, this.integrity - leak * dt);
        } else {
          const damage = Math.max(0.4, 2.2 - this.shieldRating * 0.015);
          this.integrity = Math.max(20, this.integrity - damage * dt);
        }
      } else if (!this.powerOutage && this.integrity < 100) {
        this.integrity = Math.min(100, this.integrity + 0.8 * dt);
      }
      const stormEfficiency = this.stormPhase === "storm" && !this.lockdownActive ? 0.55 : 1;
      const powerEfficiency = this.powerOutage ? 0.25 : 1;
      let iceGain = 0;
      let sampleGain = 0;
      let labSpeed = 0;
      let primaryLab = null;
      for (const mod of this.modules) {
        const cfg = MODULE_CONFIGS[mod.type];
        const tile = this.getTile(mod.col, mod.row);
        const lvlMult = mod.level === 2 ? 1.6 : 1;
        if (cfg.iceRate > 0) {
          const rimMult = mod.type === "drill" && tile?.terrain === "ice_rim" ? 1.5 : 1;
          iceGain += cfg.iceRate * lvlMult * rimMult * stormEfficiency * powerEfficiency;
        }
        if (cfg.sampleRate > 0) {
          const rimMult = mod.type === "drill" && tile?.terrain === "ice_rim" ? 1.5 : 1;
          sampleGain += cfg.sampleRate * lvlMult * rimMult * stormEfficiency * powerEfficiency;
        }
        if (cfg.labUploadSpeed > 0) {
          const ridgeMult = tile?.terrain === "ridge" ? 1.25 : 1;
          labSpeed += cfg.labUploadSpeed * lvlMult * ridgeMult;
          if (!primaryLab) primaryLab = mod;
        }
      }
      this.ice = Math.min(999, this.ice + iceGain * dt);
      if (!this.powerOutage) {
        if (labSpeed > 0) {
          const analysisRate = (sampleGain * 1.45 + labSpeed * 0.72) * stormEfficiency;
          this.sampleBuffer += analysisRate * dt;
          this.research = Math.min(100, this.research + 0.14 * dt);
          if (this.sampleBuffer >= 100 && primaryLab) {
            this.sampleBuffer -= 100;
            const uploadBonus = 8;
            this.research = Math.min(100, this.research + uploadBonus);
            this.stats.sampleUploads += 1;
            this.emit("sfx", "upload");
            this.emit("uploadBeam", {
              col: primaryLab.col,
              row: primaryLab.row,
              bonus: uploadBonus
            });
            this.emit("floatText", {
              col: primaryLab.col,
              row: primaryLab.row,
              text: `+${uploadBonus}% SAMPLE UPLOAD!`,
              color: "#6bf178"
            });
            this.triggerPopupOnce("first_sample_upload");
          }
        } else {
          this.sampleBuffer = Math.min(85, this.sampleBuffer + sampleGain * dt);
        }
      }
      const finished = [];
      for (const sh of this.shuttles) {
        sh.elapsedSec += dt;
        const frac = sh.elapsedSec / sh.durationSec;
        if (frac < 0.42) sh.phase = "outbound";
        else if (frac < 0.58) sh.phase = "collecting";
        else sh.phase = "returning";
        if (sh.elapsedSec >= sh.durationSec) {
          finished.push(sh);
        }
      }
      for (const sh of finished) {
        this.shuttles = this.shuttles.filter((s) => s.id !== sh.id);
        const destCfg = SHUTTLE_DESTINATIONS[sh.destination];
        if (sh.destination === "ganymede") this.stats.shuttlesGanymede += 1;
        else this.stats.shuttlesEuropa += 1;
        const researchGain = this.powerOutage ? Math.round(destCfg.researchReward * 0.5) : destCfg.researchReward;
        this.research = Math.min(100, this.research + researchGain);
        this.sampleBuffer = Math.min(99, this.sampleBuffer + destCfg.sampleReward);
        this.emit("sfx", "upload");
        this.emit("shuttleReturn", {
          shuttle: sh,
          researchGain,
          sampleGain: destCfg.sampleReward
        });
        this.emit("floatText", {
          col: sh.padCol,
          row: sh.padRow,
          text: `+${researchGain}% ${destCfg.name.toUpperCase()} DATA!`,
          color: "#ffd166"
        });
        this.emit("toast", {
          text: `${destCfg.name} shuttle returned! +${researchGain}% Research & +${destCfg.sampleReward} Ice Samples.`,
          tone: "good"
        });
      }
      if (this.research >= 100 && !this.victory) {
        this.research = 100;
        this.victory = true;
        this.screen = "gameover";
        this.emit("sfx", "victory");
      }
      this.emitState();
    }
    getSnapshot() {
      return {
        screen: this.screen,
        simTimeSec: this.simTimeSec,
        missionDays: this.stats.missionDays,
        speed: this.speed,
        pausedByModal: this.pausedByModal,
        ice: this.ice,
        battery: this.battery,
        maxBattery: this.maxBattery,
        powerGen: this.powerGen,
        powerUse: this.powerUse,
        netPower: this.netPower,
        sampleBuffer: this.sampleBuffer,
        research: this.research,
        integrity: this.integrity,
        shieldRating: this.shieldRating,
        powerOutage: this.powerOutage,
        lockdownActive: this.lockdownActive,
        stormPhase: this.stormPhase,
        stormTimerSec: this.stormTimerSec,
        stormCount: this.stormCount,
        cols: GRID_COLS,
        rows: GRID_ROWS,
        tiles: this.tiles,
        modules: this.modules,
        shuttles: this.shuttles,
        selectedBuild: this.selectedBuild,
        selectedTile: this.selectedTile,
        tutorialActive: this.tutorialActive,
        tutorialStepIndex: this.tutorialStepIndex,
        activePopup: this.activePopup,
        stats: { ...this.stats },
        victory: this.victory
      };
    }
    emitState() {
      this.emit("state", this.getSnapshot());
    }
  };

  // src/ui.ts
  var HUDController = class {
    sim;
    audio;
    glossaryOpen = false;
    orbitalDrawerOpen = false;
    lastPopupId = null;
    lastScreen = null;
    toastTimeout = null;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    hudRoot = document.getElementById("hud-root");
    stormBanner = document.getElementById("storm-banner");
    outageBanner = document.getElementById("outage-banner");
    tutorialCard = document.getElementById("tutorial-card");
    inspectorCard = document.getElementById("inspector-card");
    buildDock = document.getElementById("build-dock");
    orbitalPanel = document.getElementById("orbital-panel");
    orbitalSvgShuttles = document.getElementById("orbital-shuttles-layer");
    shuttleListEl = document.getElementById("active-shuttles-list");
    popupModal = document.getElementById("popup-modal");
    glossaryModal = document.getElementById("glossary-modal");
    victoryModal = document.getElementById("victory-modal");
    toastEl = document.getElementById("hud-toast");
    // Resource readout elements
    valPower = document.getElementById("val-power");
    valBattery = document.getElementById("val-battery");
    barBattery = document.getElementById("bar-battery");
    valIce = document.getElementById("val-ice");
    valSamples = document.getElementById("val-samples");
    barSamples = document.getElementById("bar-samples");
    valResearch = document.getElementById("val-research");
    barResearch = document.getElementById("bar-research");
    valIntegrity = document.getElementById("val-integrity");
    valDay = document.getElementById("val-day");
    // Control buttons
    btnLockdown = document.getElementById("btn-lockdown");
    btnMute = document.getElementById("btn-mute");
    btnOrbitalToggle = document.getElementById("btn-orbital-toggle");
    btnLaunchGanymede = document.getElementById("btn-launch-ganymede");
    btnLaunchEuropa = document.getElementById("btn-launch-europa");
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.buildModuleDockButtons();
      this.buildGlossaryList();
      this.bindControls();
      this.sim.on("state", (snap) => this.render(snap));
      this.sim.on("toast", (payload) => this.showToast(payload.text, payload.tone));
      this.render(this.sim.getSnapshot());
    }
    bindControls() {
      const startBtn = document.getElementById("btn-start-mission");
      startBtn?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("select");
        this.sim.startMission();
      });
      const titleGlossaryBtn = document.getElementById("btn-title-glossary");
      titleGlossaryBtn?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.openGlossary();
      });
      document.getElementById("btn-speed-0")?.addEventListener("click", () => this.sim.setSpeed(0));
      document.getElementById("btn-speed-1")?.addEventListener("click", () => this.sim.setSpeed(1));
      document.getElementById("btn-speed-2")?.addEventListener("click", () => this.sim.setSpeed(2));
      this.btnLockdown.addEventListener("click", () => this.sim.toggleLockdown());
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.audio.play("select");
        this.openGlossary();
      });
      document.getElementById("btn-close-glossary")?.addEventListener("click", () => {
        this.audio.play("select");
        this.closeGlossary();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Audio";
        this.btnMute.classList.toggle("is-muted", muted);
      });
      this.btnOrbitalToggle.addEventListener("click", () => {
        this.audio.play("select");
        this.orbitalDrawerOpen = !this.orbitalDrawerOpen;
        this.orbitalPanel.classList.toggle("mobile-open", this.orbitalDrawerOpen);
        this.btnOrbitalToggle.classList.toggle("active", this.orbitalDrawerOpen);
      });
      document.getElementById("btn-close-orbital")?.addEventListener("click", () => {
        this.orbitalDrawerOpen = false;
        this.orbitalPanel.classList.remove("mobile-open");
        this.btnOrbitalToggle.classList.remove("active");
      });
      this.btnLaunchGanymede.addEventListener("click", () => this.handleLaunch("ganymede"));
      this.btnLaunchEuropa.addEventListener("click", () => this.handleLaunch("europa"));
      document.getElementById("btn-skip-tutorial")?.addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      document.getElementById("btn-dismiss-popup")?.addEventListener("click", () => {
        this.sim.dismissPopup();
      });
      document.getElementById("btn-play-again")?.addEventListener("click", () => {
        this.audio.play("select");
        this.sim.resetWorld("playing");
        this.sim.selectBuild("power");
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (this.glossaryOpen) this.closeGlossary();
          else if (this.sim.getSnapshot().activePopup) this.sim.dismissPopup();
          else this.sim.clearSelection();
        } else if (e.key === " " && this.sim.getSnapshot().screen === "playing" && !this.glossaryOpen && !this.sim.getSnapshot().activePopup) {
          e.preventDefault();
          const cur = this.sim.getSnapshot().speed;
          this.sim.setSpeed(cur === 0 ? 1 : 0);
        }
      });
    }
    handleLaunch(dest) {
      this.sim.launchShuttle(dest);
    }
    buildModuleDockButtons() {
      this.buildDock.innerHTML = "";
      for (const type of MODULE_ORDER) {
        const cfg = MODULE_CONFIGS[type];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "build-btn";
        btn.dataset.module = type;
        btn.innerHTML = `
        <img class="build-icon" src="assets/sprites/${cfg.spriteKey}.png" alt="${cfg.name}" />
        <span class="build-name">${cfg.shortName}</span>
        <span class="build-cost">${cfg.costIce} Ice</span>
      `;
        btn.addEventListener("click", () => {
          this.sim.selectBuild(type);
        });
        this.buildDock.appendChild(btn);
      }
    }
    buildGlossaryList() {
      const container = document.getElementById("glossary-list");
      if (!container) return;
      container.innerHTML = "";
      for (const entry of GLOSSARY_ENTRIES) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.id = `glossary-term-${entry.id}`;
        card.innerHTML = `
        <div class="glossary-item-head">
          <span class="glossary-term">${entry.term}</span>
          <span class="glossary-cat">${entry.category}</span>
        </div>
        <p class="glossary-def">${entry.plainDefinition}</p>
        <p class="glossary-link"><strong>Real-World Mission Link:</strong> ${entry.realWorldLink}</p>
      `;
        container.appendChild(card);
      }
    }
    openGlossary(focusTermId) {
      this.glossaryOpen = true;
      this.glossaryModal.classList.remove("hidden");
      if (this.sim.getSnapshot().screen === "playing") {
        this.sim.setModalPaused(true);
      }
      if (focusTermId) {
        const el = document.getElementById(`glossary-term-${focusTermId}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("highlight-pulse");
          window.setTimeout(() => el.classList.remove("highlight-pulse"), 1400);
        }
      }
    }
    closeGlossary() {
      this.glossaryOpen = false;
      this.glossaryModal.classList.add("hidden");
      if (this.sim.getSnapshot().screen === "playing") {
        this.sim.setModalPaused(false);
      }
    }
    showToast(text, tone) {
      this.toastEl.textContent = text;
      this.toastEl.className = `hud-toast visible tone-${tone}`;
      if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
      this.toastTimeout = window.setTimeout(() => {
        this.toastEl.classList.remove("visible");
      }, 3600);
    }
    render(snap) {
      if (this.lastScreen !== snap.screen) {
        this.lastScreen = snap.screen;
        this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
        this.hudRoot.classList.toggle("hidden", snap.screen !== "playing");
        this.victoryModal.classList.toggle("hidden", snap.screen !== "gameover");
        if (snap.screen === "gameover") {
          this.renderVictorySummary(snap);
        }
      }
      if (snap.screen !== "playing") return;
      const netPrefix = snap.netPower >= 0 ? "+" : "";
      this.valPower.textContent = `${netPrefix}${snap.netPower.toFixed(1)}/s`;
      this.valPower.className = snap.netPower > 0.2 ? "res-val good" : snap.netPower >= -0.05 ? "res-val warn" : "res-val alert";
      const batPct = snap.maxBattery > 0 ? Math.round(snap.battery / snap.maxBattery * 100) : 0;
      this.valBattery.textContent = `${Math.round(snap.battery)}/${snap.maxBattery}`;
      this.barBattery.style.width = `${batPct}%`;
      this.barBattery.className = `res-bar-fill ${batPct <= 15 ? "alert" : batPct <= 40 ? "warn" : "cyan"}`;
      this.valIce.textContent = `${Math.floor(snap.ice)}`;
      const samplePct = Math.min(100, Math.round(snap.sampleBuffer));
      this.valSamples.textContent = `${samplePct}%`;
      this.barSamples.style.width = `${samplePct}%`;
      const resPct = Math.min(100, Math.round(snap.research));
      this.valResearch.textContent = `${resPct}%`;
      this.barResearch.style.width = `${resPct}%`;
      this.valIntegrity.textContent = `${Math.round(snap.integrity)}%`;
      this.valDay.textContent = `SOL ${snap.missionDays}`;
      document.getElementById("btn-speed-0")?.classList.toggle("active", snap.speed === 0);
      document.getElementById("btn-speed-1")?.classList.toggle("active", snap.speed === 1);
      document.getElementById("btn-speed-2")?.classList.toggle("active", snap.speed === 2);
      this.btnLockdown.classList.toggle("active", snap.lockdownActive);
      this.btnLockdown.classList.toggle("storm-pulse", snap.stormPhase !== "calm" && !snap.lockdownActive);
      this.btnLockdown.textContent = snap.lockdownActive ? "Lockdown: ON" : "Lockdown: OFF";
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "Muted" : "Audio";
      this.btnMute.classList.toggle("is-muted", muted);
      if (snap.stormPhase === "warning") {
        this.stormBanner.classList.remove("hidden");
        this.stormBanner.className = "alert-banner warn";
        this.stormBanner.innerHTML = `<strong>SOLAR PARTICLE STORM IN ${Math.ceil(snap.stormTimerSec)}s</strong> \u2014 Prepare Battery Reserve & toggle Radiation Lockdown!`;
      } else if (snap.stormPhase === "storm") {
        this.stormBanner.classList.remove("hidden");
        this.stormBanner.className = snap.lockdownActive ? "alert-banner shielded" : "alert-banner alert";
        this.stormBanner.innerHTML = snap.lockdownActive ? `<strong>SOLAR STORM ACTIVE (${Math.ceil(snap.stormTimerSec)}s)</strong> \u2014 Radiation Lockdown shielding outpost (${snap.shieldRating}% Shield).` : `<strong>SOLAR STORM ACTIVE (${Math.ceil(snap.stormTimerSec)}s)</strong> \u2014 Activate Radiation Lockdown to protect integrity!`;
      } else {
        this.stormBanner.classList.add("hidden");
      }
      if (snap.powerOutage) {
        this.outageBanner.classList.remove("hidden");
      } else {
        this.outageBanner.classList.add("hidden");
      }
      if (snap.tutorialActive && TUTORIAL_STEPS[snap.tutorialStepIndex]) {
        const step = TUTORIAL_STEPS[snap.tutorialStepIndex];
        this.tutorialCard.classList.remove("hidden");
        document.getElementById("tutorial-title").textContent = step.title;
        document.getElementById("tutorial-body").textContent = step.instruction;
        document.getElementById("tutorial-tip").textContent = step.tip;
      } else {
        this.tutorialCard.classList.add("hidden");
      }
      const buttons = this.buildDock.querySelectorAll(".build-btn");
      const highlightMod = snap.tutorialActive && TUTORIAL_STEPS[snap.tutorialStepIndex] ? TUTORIAL_STEPS[snap.tutorialStepIndex].highlightModule : void 0;
      buttons.forEach((btn) => {
        const type = btn.dataset.module;
        const cfg = MODULE_CONFIGS[type];
        btn.classList.toggle("selected", snap.selectedBuild === type);
        btn.classList.toggle("cant-afford", snap.ice < cfg.costIce);
        btn.classList.toggle("tutorial-glow", highlightMod === type && snap.selectedBuild !== type);
      });
      this.renderInspector(snap);
      this.renderOrbitalPanel(snap);
      if (snap.activePopup !== this.lastPopupId) {
        this.lastPopupId = snap.activePopup;
        if (snap.activePopup) {
          this.renderPopupModal(snap.activePopup);
          this.popupModal.classList.remove("hidden");
        } else {
          this.popupModal.classList.add("hidden");
        }
      }
    }
    renderInspector(snap) {
      if (!snap.selectedTile) {
        this.inspectorCard.classList.add("hidden");
        return;
      }
      const tile = snap.tiles[snap.selectedTile.row * snap.cols + snap.selectedTile.col];
      if (!tile) {
        this.inspectorCard.classList.add("hidden");
        return;
      }
      const mod = tile.moduleId ? snap.modules.find((m) => m.id === tile.moduleId) : void 0;
      this.inspectorCard.classList.remove("hidden");
      const terrainLabel = tile.terrain === "ice_rim" ? "Valhalla Ice Rim (+50% Drill)" : tile.terrain === "ridge" ? "High Crater Ridge (+25% Power/Lab)" : tile.terrain === "pit" ? "Deep Crater Pit (Unbuildable)" : "Crater Basin Floor (Standard)";
      if (!mod) {
        this.inspectorCard.innerHTML = `
        <div class="insp-head">
          <span class="insp-title">${terrainLabel}</span>
          <button type="button" class="insp-close" id="btn-insp-close">\u2715</button>
        </div>
        <p class="insp-desc">${tile.terrain === "pit" ? "Steep impact floor\u2014site modules on surrounding crater terraces instead." : "Open Callisto site. Choose a module from the dock below and tap here to build."}</p>
      `;
        document.getElementById("btn-insp-close")?.addEventListener("click", () => this.sim.clearSelection());
        return;
      }
      const cfg = MODULE_CONFIGS[mod.type];
      const canUpgrade = mod.level < 2 && snap.ice >= cfg.upgradeCostIce;
      this.inspectorCard.innerHTML = `
      <div class="insp-head">
        <span class="insp-title">${cfg.name} <span class="lvl-pill">LVL ${mod.level}</span></span>
        <button type="button" class="insp-close" id="btn-insp-close">\u2715</button>
      </div>
      <div class="insp-terrain">${terrainLabel}</div>
      <p class="insp-desc">${cfg.summary}</p>
      <div class="insp-actions">
        ${mod.level < 2 ? `<button type="button" class="btn-small primary" id="btn-insp-upgrade" ${canUpgrade ? "" : "disabled"}>Upgrade (${cfg.upgradeCostIce} Ice)</button>` : `<span class="max-pill">MAX LEVEL</span>`}
        ${mod.type !== "hub" ? `<button type="button" class="btn-small danger" id="btn-insp-salvage">Salvage (+${Math.round(cfg.costIce * 0.5)} Ice)</button>` : ""}
      </div>
    `;
      document.getElementById("btn-insp-close")?.addEventListener("click", () => this.sim.clearSelection());
      document.getElementById("btn-insp-upgrade")?.addEventListener("click", () => this.sim.upgradeModule(mod.id));
      document.getElementById("btn-insp-salvage")?.addEventListener("click", () => this.sim.demolishModule(mod.id));
    }
    renderOrbitalPanel(snap) {
      const pads = snap.modules.filter((m) => m.type === "pad");
      const busyCount = snap.shuttles.length;
      const freePads = Math.max(0, pads.length - busyCount);
      const gan = SHUTTLE_DESTINATIONS.ganymede;
      const eur = SHUTTLE_DESTINATIONS.europa;
      this.btnLaunchGanymede.disabled = freePads === 0 || snap.ice < gan.fuelCostIce || snap.powerOutage;
      this.btnLaunchEuropa.disabled = freePads === 0 || snap.ice < eur.fuelCostIce || snap.powerOutage;
      const padStatusEl = document.getElementById("orbital-pad-status");
      if (padStatusEl) {
        if (pads.length === 0) {
          padStatusEl.textContent = "Build a Shuttle Pad to launch";
        } else {
          padStatusEl.textContent = `${freePads}/${pads.length} Shuttle Pad${pads.length > 1 ? "s" : ""} Ready`;
        }
      }
      let svgMarkup = "";
      for (const sh of snap.shuttles) {
        const frac = Math.min(1, sh.elapsedSec / sh.durationSec);
        const targetX = sh.destination === "europa" ? 104 : 154;
        const callistoX = 216;
        let curX = callistoX;
        if (frac < 0.45) {
          const p = frac / 0.45;
          curX = callistoX + (targetX - callistoX) * p;
        } else if (frac < 0.55) {
          curX = targetX;
        } else {
          const p = (frac - 0.55) / 0.45;
          curX = targetX + (callistoX - targetX) * p;
        }
        const arcY = 56 - Math.sin(frac * Math.PI) * (sh.destination === "europa" ? 24 : 16);
        const color = sh.destination === "europa" ? "#ffd166" : "#4be1ff";
        svgMarkup += `<circle cx="${curX.toFixed(1)}" cy="${arcY.toFixed(1)}" r="4.5" fill="${color}" stroke="#07111f" stroke-width="1.5" />`;
      }
      this.orbitalSvgShuttles.innerHTML = svgMarkup;
      if (snap.shuttles.length === 0) {
        this.shuttleListEl.innerHTML = `<div class="shuttle-empty">No shuttles currently in transit.</div>`;
      } else {
        this.shuttleListEl.innerHTML = snap.shuttles.map((sh) => {
          const pct = Math.min(100, Math.round(sh.elapsedSec / sh.durationSec * 100));
          const name = SHUTTLE_DESTINATIONS[sh.destination].name;
          return `
            <div class="shuttle-row">
              <span>${name} (${sh.phase})</span>
              <span>${pct}%</span>
            </div>
          `;
        }).join("");
      }
    }
    renderPopupModal(id) {
      const content = POPUP_EXPLANATIONS[id];
      document.getElementById("popup-badge").textContent = content.badge;
      document.getElementById("popup-title").textContent = content.title;
      document.getElementById("popup-body").textContent = content.body;
      document.getElementById("popup-realworld").textContent = content.realWorldTip;
      const termsWrap = document.getElementById("popup-terms");
      termsWrap.innerHTML = "";
      for (const termId of content.terms) {
        const entry = GLOSSARY_ENTRIES.find((g) => g.id === termId);
        if (!entry) continue;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "term-chip";
        chip.textContent = `Define: ${entry.term}`;
        chip.addEventListener("click", () => {
          this.audio.play("select");
          this.openGlossary(entry.id);
        });
        termsWrap.appendChild(chip);
      }
    }
    renderVictorySummary(snap) {
      const s = snap.stats;
      const grade = s.outageSeconds < 3 && s.shuttlesEuropa >= 1 ? "A+ Master Mission Planner" : s.outageSeconds < 12 ? "A Outer-System Engineer" : "B+ Jovian Pioneer";
      const grid = document.getElementById("victory-stats");
      if (grid) {
        grid.innerHTML = `
        <div class="v-stat"><span>Mission Grade</span><strong>${grade}</strong></div>
        <div class="v-stat"><span>Mission Duration</span><strong>Sol ${s.missionDays}</strong></div>
        <div class="v-stat"><span>Modules Built</span><strong>${s.modulesBuilt} (${s.modulesUpgraded} Upgraded)</strong></div>
        <div class="v-stat"><span>Shuttles Completed</span><strong>${s.shuttlesGanymede} Ganymede \xB7 ${s.shuttlesEuropa} Europa</strong></div>
        <div class="v-stat"><span>Sample Uploads</span><strong>${s.sampleUploads} Data Bursts</strong></div>
        <div class="v-stat"><span>Solar Storms Weathered</span><strong>${s.stormsSurvived}</strong></div>
      `;
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new OutpostSimulation();
    const audio = new GameAudio();
    void audio.init();
    sim.on("sfx", (key) => audio.play(key));
    const outpostScene = new OutpostScene();
    outpostScene.setSimulation(sim);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#050b16",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [outpostScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    new HUDController(sim, audio);
    const buildPublicState = () => {
      const snap = sim.getSnapshot();
      const hub = snap.modules.find((m) => m.type === "hub");
      return {
        screen: snap.screen,
        score: Math.round(snap.research * 10),
        lives: Math.max(1, Math.round(snap.integrity / 25)),
        research: Math.round(snap.research * 10) / 10,
        ice: Math.round(snap.ice * 10) / 10,
        battery: Math.round(snap.battery * 10) / 10,
        powerOutage: snap.powerOutage,
        stormPhase: snap.stormPhase,
        lockdownActive: snap.lockdownActive,
        moduleCount: snap.modules.length,
        shuttleCount: snap.shuttles.length,
        player: { x: hub ? hub.col : 4, y: hub ? hub.row : 3 }
      };
    };
    window.game = {
      get state() {
        return buildPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 10));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.setSpeed(0);
      },
      resume() {
        sim.setSpeed(1);
      },
      startMission() {
        audio.unlockAndStartBgm();
        sim.startMission();
      },
      resetMission() {
        sim.resetWorld("playing");
      },
      triggerStorm() {
        sim.triggerStormNow();
      },
      placeModule(type, col, row) {
        return sim.placeModule(type, col, row);
      },
      launchShuttle(dest) {
        return sim.launchShuttle(dest);
      },
      toggleLockdown() {
        sim.toggleLockdown();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUVBdkJoZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvT3V0cG9zdFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgT3V0cG9zdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT3V0cG9zdFNjZW5lJztcbmltcG9ydCB7IE91dHBvc3RTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHR5cGUgeyBNb2R1bGVUeXBlLCBTaHV0dGxlRGVzdGluYXRpb25JZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSFVEQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIENoYWtyYVBldGNoIGZvbnQgaXMgcmVhZHkgYmVmb3JlIFBoYXNlciBkcmF3cyBjYW52YXMgbGFiZWxzXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBmb250IHJlYWRpbmVzcyBmYWxsYmFja1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBPdXRwb3N0U2ltdWxhdGlvbigpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgc2ltLm9uKCdzZngnLCAoa2V5KSA9PiBhdWRpby5wbGF5KGtleSkpO1xuXG4gIGNvbnN0IG91dHBvc3RTY2VuZSA9IG5ldyBPdXRwb3N0U2NlbmUoKTtcbiAgb3V0cG9zdFNjZW5lLnNldFNpbXVsYXRpb24oc2ltKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA1MGIxNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbb3V0cG9zdFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIG5ldyBIVURDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgdGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgYnVpbGRQdWJsaWNTdGF0ZSA9ICgpID0+IHtcbiAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgaHViID0gc25hcC5tb2R1bGVzLmZpbmQoKG0pID0+IG0udHlwZSA9PT0gJ2h1YicpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQoc25hcC5yZXNlYXJjaCAqIDEwKSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNuYXAuaW50ZWdyaXR5IC8gMjUpKSxcbiAgICAgIHJlc2VhcmNoOiBNYXRoLnJvdW5kKHNuYXAucmVzZWFyY2ggKiAxMCkgLyAxMCxcbiAgICAgIGljZTogTWF0aC5yb3VuZChzbmFwLmljZSAqIDEwKSAvIDEwLFxuICAgICAgYmF0dGVyeTogTWF0aC5yb3VuZChzbmFwLmJhdHRlcnkgKiAxMCkgLyAxMCxcbiAgICAgIHBvd2VyT3V0YWdlOiBzbmFwLnBvd2VyT3V0YWdlLFxuICAgICAgc3Rvcm1QaGFzZTogc25hcC5zdG9ybVBoYXNlLFxuICAgICAgbG9ja2Rvd25BY3RpdmU6IHNuYXAubG9ja2Rvd25BY3RpdmUsXG4gICAgICBtb2R1bGVDb3VudDogc25hcC5tb2R1bGVzLmxlbmd0aCxcbiAgICAgIHNodXR0bGVDb3VudDogc25hcC5zaHV0dGxlcy5sZW5ndGgsXG4gICAgICBwbGF5ZXI6IHsgeDogaHViID8gaHViLmNvbCA6IDQsIHk6IGh1YiA/IGh1Yi5yb3cgOiAzIH0sXG4gICAgfTtcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gYnVpbGRQdWJsaWNTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDEwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgwKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgxKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbigpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uc3RhcnRNaXNzaW9uKCk7XG4gICAgfSxcbiAgICByZXNldE1pc3Npb24oKSB7XG4gICAgICBzaW0ucmVzZXRXb3JsZCgncGxheWluZycpO1xuICAgIH0sXG4gICAgdHJpZ2dlclN0b3JtKCkge1xuICAgICAgc2ltLnRyaWdnZXJTdG9ybU5vdygpO1xuICAgIH0sXG4gICAgcGxhY2VNb2R1bGUodHlwZTogTW9kdWxlVHlwZSwgY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKSB7XG4gICAgICByZXR1cm4gc2ltLnBsYWNlTW9kdWxlKHR5cGUsIGNvbCwgcm93KTtcbiAgICB9LFxuICAgIGxhdW5jaFNodXR0bGUoZGVzdDogU2h1dHRsZURlc3RpbmF0aW9uSWQpIHtcbiAgICAgIHJldHVybiBzaW0ubGF1bmNoU2h1dHRsZShkZXN0KTtcbiAgICB9LFxuICAgIHRvZ2dsZUxvY2tkb3duKCkge1xuICAgICAgc2ltLnRvZ2dsZUxvY2tkb3duKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NlbGVjdCdcbiAgfCAnYnVpbGQnXG4gIHwgJ3VwZ3JhZGUnXG4gIHwgJ2xhdW5jaCdcbiAgfCAndXBsb2FkJ1xuICB8ICdzdG9ybV93YXJuJ1xuICB8ICdwb3dlcl9sb3cnXG4gIHwgJ3ZpY3RvcnknO1xuXG5jb25zdCBBVURJT19UUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9jYWxsaXN0b19iZ20ubXAzJyxcbiAgc2VsZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9zZWxlY3Qud2F2JyxcbiAgYnVpbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X2J1aWxkLndhdicsXG4gIHVwZ3JhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3VwZ3JhZGUud2F2JyxcbiAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9sYXVuY2gud2F2JyxcbiAgdXBsb2FkOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGxvYWQud2F2JyxcbiAgc3Rvcm1fd2FybjogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rvcm1fd2Fybi53YXYnLFxuICBwb3dlcl9sb3c6ICdhc3NldHMvYXVkaW8vc2Z4X3Bvd2VyX2xvdy53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NhbGxpc3RvX291dHBvc3RfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoQVVESU9fVFJBQ0tTKTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR1JJRF9DT0xTLCBHUklEX1JPV1MsIE1PRFVMRV9DT05GSUdTIH0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IE91dHBvc3RTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltJztcbmltcG9ydCB0eXBlIHsgQWN0aXZlU2h1dHRsZSwgR2FtZVNuYXBzaG90LCBQbGFjZWRNb2R1bGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFdPUkxEX1cgPSAxMjgwO1xuY29uc3QgV09STERfSCA9IDcyMDtcbmNvbnN0IFRJTEVfU0laRSA9IDc0O1xuY29uc3QgR1JJRF9XID0gR1JJRF9DT0xTICogVElMRV9TSVpFO1xuY29uc3QgR1JJRF9IID0gR1JJRF9ST1dTICogVElMRV9TSVpFO1xuY29uc3QgR1JJRF9PUklHSU5fWCA9IE1hdGgucm91bmQoKFdPUkxEX1cgLSBHUklEX1cpICogMC41KSAtIDQ4O1xuY29uc3QgR1JJRF9PUklHSU5fWSA9IE1hdGgucm91bmQoKFdPUkxEX0ggLSBHUklEX0gpICogMC41KSArIDEwO1xuXG5pbnRlcmZhY2UgTW9kdWxlVmlzdWFsIHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHVsc2VSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBsdmxCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHR5cGU6IFBsYWNlZE1vZHVsZVsndHlwZSddO1xuICBsZXZlbDogMSB8IDI7XG59XG5cbmludGVyZmFjZSBGbHlpbmdTaHV0dGxlVmlzdWFsIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGV4aGF1c3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIGdvaW5nVXA6IGJvb2xlYW47XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE91dHBvc3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogT3V0cG9zdFNpbXVsYXRpb247XG4gIHByaXZhdGUgc3VyZmFjZUltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyZmllbGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ3JpZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob3ZlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdG9ybU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHNoaWVsZE92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBtb2R1bGVWaXN1YWxzID0gbmV3IE1hcDxzdHJpbmcsIE1vZHVsZVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBmbHlpbmdTaHV0dGxlczogRmx5aW5nU2h1dHRsZVZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgaG92ZXJUaWxlOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFNuYXA6IEdhbWVTbmFwc2hvdCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc3RhclNlZWRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU2ltU3RhdGVCb3VuZD86IChzbmFwOiBHYW1lU25hcHNob3QpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25GbG9hdFRleHRCb3VuZD86IChwOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlcjsgdGV4dDogc3RyaW5nOyBjb2xvcjogc3RyaW5nIH0pID0+IHZvaWQ7XG4gIHByaXZhdGUgb25VcGxvYWRCZWFtQm91bmQ/OiAocDogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXI7IGJvbnVzOiBudW1iZXIgfSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblNodXR0bGVMYXVuY2hCb3VuZD86IChwOiB7IHNodXR0bGU6IEFjdGl2ZVNodXR0bGUgfSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblNodXR0bGVSZXR1cm5Cb3VuZD86IChwOiB7IHNodXR0bGU6IEFjdGl2ZVNodXR0bGUgfSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ091dHBvc3RTY2VuZScgfSk7XG4gIH1cblxuICBzZXRTaW11bGF0aW9uKHNpbTogT3V0cG9zdFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYWxsaXN0b19zdXJmYWNlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jYWxsaXN0b19zdXJmYWNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9kX2h1YicsICdhc3NldHMvc3ByaXRlcy9tb2RfaHViLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9kX3Bvd2VyJywgJ2Fzc2V0cy9zcHJpdGVzL21vZF9wb3dlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vZF9iYXR0ZXJ5JywgJ2Fzc2V0cy9zcHJpdGVzL21vZF9iYXR0ZXJ5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9kX2RyaWxsJywgJ2Fzc2V0cy9zcHJpdGVzL21vZF9kcmlsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vZF9zaGVsdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL21vZF9zaGVsdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9kX3BhZCcsICdhc3NldHMvc3ByaXRlcy9tb2RfcGFkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9kX2xhYicsICdhc3NldHMvc3ByaXRlcy9tb2RfbGFiLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2h1dHRsZScsICdhc3NldHMvc3ByaXRlcy9zaHV0dGxlLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMubW9kdWxlVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuZmx5aW5nU2h1dHRsZXMgPSBbXTtcbiAgICB0aGlzLmhvdmVyVGlsZSA9IG51bGw7XG5cbiAgICAvLyBTdWJ0bGUgZGVlcC1zcGFjZSBzdGFyZmllbGQgYmVoaW5kIENhbGxpc3RvIHN1cmZhY2VcbiAgICB0aGlzLnN0YXJmaWVsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5zdGFyU2VlZHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDkwOyBpKyspIHtcbiAgICAgIGNvbnN0IHNlZWQgPSAoaSAqIDkzMDEgKyA0OTI5NykgJSAyMzMyODA7XG4gICAgICBjb25zdCBzeCA9ICgoc2VlZCAqIDE3KSAlIFdPUkxEX1cpO1xuICAgICAgY29uc3Qgc3kgPSAoKHNlZWQgKiAzMSkgJSBXT1JMRF9IKTtcbiAgICAgIHRoaXMuc3RhclNlZWRzLnB1c2goe1xuICAgICAgICB4OiBzeCxcbiAgICAgICAgeTogc3ksXG4gICAgICAgIHI6IChpICUgMyA9PT0gMCA/IDEuOCA6IDEuMSksXG4gICAgICAgIHBoYXNlOiAoaSAqIDAuNykgJSAoTWF0aC5QSSAqIDIpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2FsbGlzdG8gVmFsaGFsbGEgc3VyZmFjZSBiYWNrZ3JvdW5kXG4gICAgdGhpcy5zdXJmYWNlSW1nID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShXT1JMRF9XICogMC41LCBXT1JMRF9IICogMC41LCAnY2FsbGlzdG9fc3VyZmFjZScpXG4gICAgICAuc2V0RGVwdGgoMSk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KFdPUkxEX1cgLyB0aGlzLnN1cmZhY2VJbWcud2lkdGgsIFdPUkxEX0ggLyB0aGlzLnN1cmZhY2VJbWcuaGVpZ2h0KSAqIDEuMDQ7XG4gICAgdGhpcy5zdXJmYWNlSW1nLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gVGFjdGljYWwgZ3JpZCAmIGhvdmVyIG92ZXJsYXlzXG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmhvdmVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnNoaWVsZE92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcblxuICAgIC8vIFN0b3JtIHRpbnQgb3ZlcmxheVxuICAgIHRoaXMuc3Rvcm1PdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoV09STERfVyAqIDAuNSwgV09STERfSCAqIDAuNSwgV09STERfVyAqIDEuNiwgV09STERfSCAqIDEuNiwgMHhmZjdiMjksIDApXG4gICAgICAuc2V0RGVwdGgoMTkpO1xuXG4gICAgLy8gSW5wdXQgaGFuZGxpbmcgKGNsaWNrIC8gdGFwIG9uIENhbGxpc3RvIGdyaWQpXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLndvcmxkVG9UaWxlKHBvaW50ZXIud29ybGRYLCBwb2ludGVyLndvcmxkWSk7XG4gICAgICB0aGlzLmhvdmVyVGlsZSA9IGNlbGw7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzbmFwLmFjdGl2ZVBvcHVwKSByZXR1cm47XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy53b3JsZFRvVGlsZShwb2ludGVyLndvcmxkWCwgcG9pbnRlci53b3JsZFkpO1xuICAgICAgaWYgKGNlbGwpIHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0VGlsZShjZWxsLmNvbCwgY2VsbC5yb3cpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgZnJhbWluZ1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dCgpO1xuXG4gICAgLy8gU3Vic2NyaWJlIHRvIHNpbXVsYXRpb24gZXZlbnRzXG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLm9uU2ltU3RhdGVCb3VuZCA9IChzbmFwKSA9PiB0aGlzLnN5bmNGcm9tU25hcHNob3Qoc25hcCk7XG4gICAgICB0aGlzLm9uRmxvYXRUZXh0Qm91bmQgPSAocCkgPT4gdGhpcy5zcGF3bkZsb2F0VGV4dChwLmNvbCwgcC5yb3csIHAudGV4dCwgcC5jb2xvcik7XG4gICAgICB0aGlzLm9uVXBsb2FkQmVhbUJvdW5kID0gKHApID0+IHRoaXMuc3Bhd25VcGxvYWRCZWFtKHAuY29sLCBwLnJvdyk7XG4gICAgICB0aGlzLm9uU2h1dHRsZUxhdW5jaEJvdW5kID0gKHApID0+IHRoaXMuc3Bhd25TaHV0dGxlQW5pbWF0aW9uKHAuc2h1dHRsZS5wYWRDb2wsIHAuc2h1dHRsZS5wYWRSb3csIHRydWUpO1xuICAgICAgdGhpcy5vblNodXR0bGVSZXR1cm5Cb3VuZCA9IChwKSA9PiB0aGlzLnNwYXduU2h1dHRsZUFuaW1hdGlvbihwLnNodXR0bGUucGFkQ29sLCBwLnNodXR0bGUucGFkUm93LCBmYWxzZSk7XG5cbiAgICAgIHRoaXMuc2ltLm9uKCdzdGF0ZScsIHRoaXMub25TaW1TdGF0ZUJvdW5kKTtcbiAgICAgIHRoaXMuc2ltLm9uKCdmbG9hdFRleHQnLCB0aGlzLm9uRmxvYXRUZXh0Qm91bmQpO1xuICAgICAgdGhpcy5zaW0ub24oJ3VwbG9hZEJlYW0nLCB0aGlzLm9uVXBsb2FkQmVhbUJvdW5kKTtcbiAgICAgIHRoaXMuc2ltLm9uKCdzaHV0dGxlTGF1bmNoJywgdGhpcy5vblNodXR0bGVMYXVuY2hCb3VuZCk7XG4gICAgICB0aGlzLnNpbS5vbignc2h1dHRsZVJldHVybicsIHRoaXMub25TaHV0dGxlUmV0dXJuQm91bmQpO1xuXG4gICAgICB0aGlzLnN5bmNGcm9tU25hcHNob3QodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgICAgaWYgKHRoaXMub25TaW1TdGF0ZUJvdW5kKSB0aGlzLnNpbS5vZmYoJ3N0YXRlJywgdGhpcy5vblNpbVN0YXRlQm91bmQpO1xuICAgICAgICBpZiAodGhpcy5vbkZsb2F0VGV4dEJvdW5kKSB0aGlzLnNpbS5vZmYoJ2Zsb2F0VGV4dCcsIHRoaXMub25GbG9hdFRleHRCb3VuZCk7XG4gICAgICAgIGlmICh0aGlzLm9uVXBsb2FkQmVhbUJvdW5kKSB0aGlzLnNpbS5vZmYoJ3VwbG9hZEJlYW0nLCB0aGlzLm9uVXBsb2FkQmVhbUJvdW5kKTtcbiAgICAgICAgaWYgKHRoaXMub25TaHV0dGxlTGF1bmNoQm91bmQpIHRoaXMuc2ltLm9mZignc2h1dHRsZUxhdW5jaCcsIHRoaXMub25TaHV0dGxlTGF1bmNoQm91bmQpO1xuICAgICAgICBpZiAodGhpcy5vblNodXR0bGVSZXR1cm5Cb3VuZCkgdGhpcy5zaW0ub2ZmKCdzaHV0dGxlUmV0dXJuJywgdGhpcy5vblNodXR0bGVSZXR1cm5Cb3VuZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbWVyYUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gRml0IHRoZSB0YWN0aWNhbCBncmlkICsgZ2VuZXJvdXMgQ2FsbGlzdG8gbWFyZ2luIGNsZWFubHkgb24gZGVza3RvcCwgZWRpdG9yIHBhbmUsIGFuZCBwaG9uZXNcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdmggPiB2dztcbiAgICBjb25zdCB0YXJnZXRXID0gaXNQb3J0cmFpdCA/IEdSSURfVyArIDEyMCA6IEdSSURfVyArIDM5MDtcbiAgICBjb25zdCB0YXJnZXRIID0gaXNQb3J0cmFpdCA/IEdSSURfSCArIDM0MCA6IEdSSURfSCArIDIyNTtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4odncgLyB0YXJnZXRXLCB2aCAvIHRhcmdldEgpO1xuICAgIGNhbS5zZXRab29tKE1hdGgubWF4KDAuNDIsIE1hdGgubWluKDEuNjUsIHpvb20pKSk7XG5cbiAgICAvLyBDZW50ZXIgc2xpZ2h0bHkgbGVmdCBvbiB3aWRlIHNjcmVlbnMgc28gcmlnaHQtc2lkZSBKb3ZpYW4gT3JiaXRhbCBQYW5lbCBuZXZlciBvYnNjdXJlcyB0aGUgb3V0cG9zdFxuICAgIGNvbnN0IGNlbnRlclggPSBHUklEX09SSUdJTl9YICsgR1JJRF9XICogMC41ICsgKGlzUG9ydHJhaXQgPyAwIDogOTUpO1xuICAgIGNvbnN0IGNlbnRlclkgPSBHUklEX09SSUdJTl9ZICsgR1JJRF9IICogMC41ICsgKGlzUG9ydHJhaXQgPyAxOCA6IDgpO1xuICAgIGNhbS5jZW50ZXJPbihjZW50ZXJYLCBjZW50ZXJZKTtcbiAgfVxuXG4gIHByaXZhdGUgdGlsZVRvV29ybGQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogR1JJRF9PUklHSU5fWCArIGNvbCAqIFRJTEVfU0laRSArIFRJTEVfU0laRSAqIDAuNSxcbiAgICAgIHk6IEdSSURfT1JJR0lOX1kgKyByb3cgKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgKiAwLjUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgd29ybGRUb1RpbGUod3g6IG51bWJlciwgd3k6IG51bWJlcik6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCBjb2wgPSBNYXRoLmZsb29yKCh3eCAtIEdSSURfT1JJR0lOX1gpIC8gVElMRV9TSVpFKTtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKCh3eSAtIEdSSURfT1JJR0lOX1kpIC8gVElMRV9TSVpFKTtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9DT0xTIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfUk9XUykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY29sLCByb3cgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0Zyb21TbmFwc2hvdChzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTbmFwID0gc25hcDtcblxuICAgIC8vIFJlbW92ZSBkZWxldGVkIG1vZHVsZXNcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0KHNuYXAubW9kdWxlcy5tYXAoKG0pID0+IG0uaWQpKTtcbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLm1vZHVsZVZpc3VhbHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLm1vZHVsZVZpc3VhbHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZGQgb3IgdXBkYXRlIHBsYWNlZCBtb2R1bGVzXG4gICAgZm9yIChjb25zdCBtb2Qgb2Ygc25hcC5tb2R1bGVzKSB7XG4gICAgICBjb25zdCBleGlzdGluZyA9IHRoaXMubW9kdWxlVmlzdWFscy5nZXQobW9kLmlkKTtcbiAgICAgIGlmICghZXhpc3RpbmcpIHtcbiAgICAgICAgdGhpcy5jcmVhdGVNb2R1bGVWaXN1YWwobW9kKTtcbiAgICAgIH0gZWxzZSBpZiAoZXhpc3RpbmcubGV2ZWwgIT09IG1vZC5sZXZlbCkge1xuICAgICAgICBleGlzdGluZy5sZXZlbCA9IG1vZC5sZXZlbDtcbiAgICAgICAgZXhpc3RpbmcubHZsQmFkZ2Uuc2V0VGV4dCgnTFZMIDInKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGV4aXN0aW5nLmNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZTogeyBmcm9tOiAxLjE4LCB0bzogMS4wIH0sXG4gICAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3R3JpZChzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlTW9kdWxlVmlzdWFsKG1vZDogUGxhY2VkTW9kdWxlKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy50aWxlVG9Xb3JsZChtb2QuY29sLCBtb2Qucm93KTtcbiAgICBjb25zdCBjZmcgPSBNT0RVTEVfQ09ORklHU1ttb2QudHlwZV07XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIocG9zLngsIHBvcy55KS5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBTdWJ0bGUgZ2xvd2luZyBwYWQgcmluZyB1bmRlcm5lYXRoXG4gICAgY29uc3QgcmluZ0NvbG9yID1cbiAgICAgIG1vZC50eXBlID09PSAnaHViJ1xuICAgICAgICA/IDB4NGJlMWZmXG4gICAgICAgIDogbW9kLnR5cGUgPT09ICdwb3dlcidcbiAgICAgICAgICA/IDB4ZmZiODRkXG4gICAgICAgICAgOiBtb2QudHlwZSA9PT0gJ3NoZWx0ZXInXG4gICAgICAgICAgICA/IDB4NmJmMTc4XG4gICAgICAgICAgICA6IDB4NThjNGZmO1xuICAgIGNvbnN0IHB1bHNlUmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIFRJTEVfU0laRSAqIDAuNDMsIHJpbmdDb2xvciwgMC4xNClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIHJpbmdDb2xvciwgMC41NSk7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBjZmcuc3ByaXRlS2V5KTtcbiAgICBjb25zdCBtYXhEaW0gPSBNYXRoLm1heChzcHJpdGUud2lkdGgsIHNwcml0ZS5oZWlnaHQpO1xuICAgIGNvbnN0IHRhcmdldFNpemUgPSBtb2QudHlwZSA9PT0gJ2h1YicgPyBUSUxFX1NJWkUgKiAwLjk0IDogVElMRV9TSVpFICogMC44NjtcbiAgICBzcHJpdGUuc2V0U2NhbGUodGFyZ2V0U2l6ZSAvIG1heERpbSk7XG5cbiAgICBjb25zdCBsdmxCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChUSUxFX1NJWkUgKiAwLjI4LCAtVElMRV9TSVpFICogMC4zNCwgJ0xWTCAyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGIxNDI0JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZDE2NicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUobW9kLmxldmVsID09PSAyKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3B1bHNlUmluZywgc3ByaXRlLCBsdmxCYWRnZV0pO1xuXG4gICAgLy8gUG9wLWluIHBsYWNlbWVudCBhbmltYXRpb25cbiAgICBjb250YWluZXIuc2V0U2NhbGUoMC4zKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZHVsZVZpc3VhbHMuc2V0KG1vZC5pZCwge1xuICAgICAgY29udGFpbmVyLFxuICAgICAgc3ByaXRlLFxuICAgICAgcHVsc2VSaW5nLFxuICAgICAgbHZsQmFkZ2UsXG4gICAgICB0eXBlOiBtb2QudHlwZSxcbiAgICAgIGxldmVsOiBtb2QubGV2ZWwsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHcmlkKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyaWRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgcGxhY2luZyA9IHNuYXAuc2VsZWN0ZWRCdWlsZCAhPT0gbnVsbDtcblxuICAgIGZvciAoY29uc3QgdGlsZSBvZiBzbmFwLnRpbGVzKSB7XG4gICAgICBjb25zdCB4ID0gR1JJRF9PUklHSU5fWCArIHRpbGUuY29sICogVElMRV9TSVpFO1xuICAgICAgY29uc3QgeSA9IEdSSURfT1JJR0lOX1kgKyB0aWxlLnJvdyAqIFRJTEVfU0laRTtcbiAgICAgIGNvbnN0IHBhZCA9IDI7XG5cbiAgICAgIGlmICh0aWxlLnRlcnJhaW4gPT09ICdwaXQnKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MDYwYjE2LCAwLjM2KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIHBhZCwgeSArIHBhZCwgVElMRV9TSVpFIC0gcGFkICogMiwgVElMRV9TSVpFIC0gcGFkICogMiwgOCk7XG4gICAgICAgIGcubGluZVN0eWxlKDEuMiwgMHhmZjZiNmIsIHBsYWNpbmcgPyAwLjQ1IDogMC4yKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgcGFkLCB5ICsgcGFkLCBUSUxFX1NJWkUgLSBwYWQgKiAyLCBUSUxFX1NJWkUgLSBwYWQgKiAyLCA4KTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aWxlLnRlcnJhaW4gPT09ICdpY2VfcmltJykge1xuICAgICAgICBnLmZpbGxTdHlsZSgweDRiZTFmZiwgcGxhY2luZyAmJiBzbmFwLnNlbGVjdGVkQnVpbGQgPT09ICdkcmlsbCcgPyAwLjI0IDogMC4xMSk7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggKyBwYWQsIHkgKyBwYWQsIFRJTEVfU0laRSAtIHBhZCAqIDIsIFRJTEVfU0laRSAtIHBhZCAqIDIsIDgpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjQsIDB4N2VmMmZmLCBwbGFjaW5nICYmIHNuYXAuc2VsZWN0ZWRCdWlsZCA9PT0gJ2RyaWxsJyA/IDAuODUgOiAwLjM2KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgcGFkLCB5ICsgcGFkLCBUSUxFX1NJWkUgLSBwYWQgKiAyLCBUSUxFX1NJWkUgLSBwYWQgKiAyLCA4KTtcbiAgICAgIH0gZWxzZSBpZiAodGlsZS50ZXJyYWluID09PSAncmlkZ2UnKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZiODRkLCBwbGFjaW5nICYmIChzbmFwLnNlbGVjdGVkQnVpbGQgPT09ICdwb3dlcicgfHwgc25hcC5zZWxlY3RlZEJ1aWxkID09PSAnbGFiJykgPyAwLjIyIDogMC4wOCk7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggKyBwYWQsIHkgKyBwYWQsIFRJTEVfU0laRSAtIHBhZCAqIDIsIFRJTEVfU0laRSAtIHBhZCAqIDIsIDgpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjQsIDB4ZmZjODcwLCBwbGFjaW5nICYmIChzbmFwLnNlbGVjdGVkQnVpbGQgPT09ICdwb3dlcicgfHwgc25hcC5zZWxlY3RlZEJ1aWxkID09PSAnbGFiJykgPyAwLjgyIDogMC4zKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgcGFkLCB5ICsgcGFkLCBUSUxFX1NJWkUgLSBwYWQgKiAyLCBUSUxFX1NJWkUgLSBwYWQgKiAyLCA4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MGMxYTMwLCBwbGFjaW5nICYmICF0aWxlLm1vZHVsZUlkID8gMC4xNCA6IDAuMDYpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgcGFkLCB5ICsgcGFkLCBUSUxFX1NJWkUgLSBwYWQgKiAyLCBUSUxFX1NJWkUgLSBwYWQgKiAyLCA4KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMSwgMHg4OWI2ZTAsIHBsYWNpbmcgJiYgIXRpbGUubW9kdWxlSWQgPyAwLjMyIDogMC4xNik7XG4gICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCArIHBhZCwgeSArIHBhZCwgVElMRV9TSVpFIC0gcGFkICogMiwgVElMRV9TSVpFIC0gcGFkICogMiwgOCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEhpZ2hsaWdodCBzZWxlY3RlZCB0aWxlXG4gICAgICBpZiAoc25hcC5zZWxlY3RlZFRpbGUgJiYgc25hcC5zZWxlY3RlZFRpbGUuY29sID09PSB0aWxlLmNvbCAmJiBzbmFwLnNlbGVjdGVkVGlsZS5yb3cgPT09IHRpbGUucm93KSB7XG4gICAgICAgIGcubGluZVN0eWxlKDIuOCwgMHhmZmZmZmYsIDAuOTUpO1xuICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHggKyAxLCB5ICsgMSwgVElMRV9TSVpFIC0gMiwgVElMRV9TSVpFIC0gMiwgOCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0VGV4dChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMudGlsZVRvV29ybGQoY29sLCByb3cpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHBvcy54LCBwb3MueSAtIDI2LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTExZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbGFiZWwsXG4gICAgICB5OiBwb3MueSAtIDY4LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTM1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGxhYmVsLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25VcGxvYWRCZWFtKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMudGlsZVRvV29ybGQoY29sLCByb3cpO1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUocG9zLngsIHBvcy55LCAxMiwgMHg2YmYxNzgsIDAuMjUpLnNldERlcHRoKDIyKTtcbiAgICByaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4NmJmMTc4LCAwLjk1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHJhZGl1czogOTAsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA4MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIC8vIERhdGEgYmVhbSBzaG9vdGluZyB1cHdhcmQgdG93YXJkIEVhcnRoL0RlZXAgU3BhY2UgTmV0d29ya1xuICAgIGNvbnN0IGJlYW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUocG9zLngsIHBvcy55IC0gMTYwLCA2LCAzMjAsIDB4NGJlMWZmLCAwLjcpLnNldERlcHRoKDIxKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYmVhbSxcbiAgICAgIHNjYWxlWDogMC4xLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNzAwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBiZWFtLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TaHV0dGxlQW5pbWF0aW9uKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgZ29pbmdVcDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMudGlsZVRvV29ybGQoY29sLCByb3cpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHBvcy54LCBwb3MueSwgJ3NodXR0bGUnKS5zZXREZXB0aCgyMCk7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gKFRJTEVfU0laRSAqIDAuNzIpIC8gTWF0aC5tYXgoc3ByaXRlLndpZHRoLCBzcHJpdGUuaGVpZ2h0KTtcbiAgICBzcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlKTtcbiAgICBpZiAoIWdvaW5nVXApIHtcbiAgICAgIHNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCArIDEyMCwgcG9zLnkgLSAyNDApO1xuICAgICAgc3ByaXRlLnNldEFuZ2xlKDIwNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNwcml0ZS5zZXRBbmdsZSgyNCk7XG4gICAgfVxuXG4gICAgY29uc3QgZXhoYXVzdCA9IHRoaXMuYWRkLmNpcmNsZShzcHJpdGUueCwgc3ByaXRlLnksIDEwLCAweDRiZTFmZiwgMC43NSkuc2V0RGVwdGgoMTkpO1xuICAgIHRoaXMuZmx5aW5nU2h1dHRsZXMucHVzaCh7XG4gICAgICBzcHJpdGUsXG4gICAgICBleGhhdXN0LFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBnb2luZ1VwLFxuICAgICAgc3RhcnRYOiBwb3MueCxcbiAgICAgIHN0YXJ0WTogcG9zLnksXG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGUodGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgc3RhciB0d2lua2xlXG4gICAgY29uc3QgdFNlYyA9IHRpbWUgKiAwLjAwMTtcbiAgICB0aGlzLnN0YXJmaWVsZEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJTZWVkcykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgMC40NSAqIE1hdGguYWJzKE1hdGguc2luKHRTZWMgKiAxLjEgKyBzLnBoYXNlKSk7XG4gICAgICB0aGlzLnN0YXJmaWVsZEdmeC5maWxsU3R5bGUoMHhkOGYzZmYsIGFscGhhKTtcbiAgICAgIHRoaXMuc3RhcmZpZWxkR2Z4LmZpbGxDaXJjbGUocy54LCBzLnksIHMucik7XG4gICAgfVxuXG4gICAgLy8gSG92ZXIgaGlnaGxpZ2h0XG4gICAgdGhpcy5ob3ZlckdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmhvdmVyVGlsZSAmJiB0aGlzLmxhc3RTbmFwPy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgdGlsZSA9IHRoaXMubGFzdFNuYXAudGlsZXNbdGhpcy5ob3ZlclRpbGUucm93ICogR1JJRF9DT0xTICsgdGhpcy5ob3ZlclRpbGUuY29sXTtcbiAgICAgIGlmICh0aWxlKSB7XG4gICAgICAgIGNvbnN0IHggPSBHUklEX09SSUdJTl9YICsgdGlsZS5jb2wgKiBUSUxFX1NJWkU7XG4gICAgICAgIGNvbnN0IHkgPSBHUklEX09SSUdJTl9ZICsgdGlsZS5yb3cgKiBUSUxFX1NJWkU7XG4gICAgICAgIGNvbnN0IGNhblBsYWNlID0gdGhpcy5sYXN0U25hcC5zZWxlY3RlZEJ1aWxkICE9PSBudWxsICYmICF0aWxlLm1vZHVsZUlkICYmIHRpbGUudGVycmFpbiAhPT0gJ3BpdCc7XG4gICAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgICB0aGlzLmxhc3RTbmFwLnNlbGVjdGVkQnVpbGQgIT09IG51bGxcbiAgICAgICAgICAgID8gY2FuUGxhY2VcbiAgICAgICAgICAgICAgPyAweDZiZjE3OFxuICAgICAgICAgICAgICA6IDB4ZmY2YjZiXG4gICAgICAgICAgICA6IDB4NGJlMWZmO1xuICAgICAgICB0aGlzLmhvdmVyR2Z4LmxpbmVTdHlsZSgyLjQsIGNvbG9yLCAwLjkpO1xuICAgICAgICB0aGlzLmhvdmVyR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHggKyAyLCB5ICsgMiwgVElMRV9TSVpFIC0gNCwgVElMRV9TSVpFIC0gNCwgOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBtb2R1bGUgaW5kaWNhdG9ycyAmIHN0b3JtL2xvY2tkb3duIHNoaWVsZHNcbiAgICBjb25zdCBzbmFwID0gdGhpcy5sYXN0U25hcDtcbiAgICBjb25zdCBwb3dlcmVkID0gc25hcCA/ICFzbmFwLnBvd2VyT3V0YWdlIDogdHJ1ZTtcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLm1vZHVsZVZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gcG93ZXJlZCA/IDAuMTIgKyAwLjEyICogTWF0aC5zaW4odFNlYyAqIDMuMikgOiAwLjA0O1xuICAgICAgdmlzLnB1bHNlUmluZy5zZXRGaWxsU3R5bGUodmlzLnB1bHNlUmluZy5maWxsQ29sb3IsIHB1bHNlKTtcbiAgICAgIGlmICh2aXMudHlwZSA9PT0gJ2xhYicgJiYgcG93ZXJlZCkge1xuICAgICAgICB2aXMuc3ByaXRlLnNldFJvdGF0aW9uKE1hdGguc2luKHRTZWMgKiAwLjcpICogMC4xNik7XG4gICAgICB9XG4gICAgICBpZiAoc25hcD8ucG93ZXJPdXRhZ2UpIHtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRBbHBoYSgwLjcyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Rvcm0gYXRtb3NwaGVyZSAmIExvY2tkb3duIHByb3RlY3RpdmUgZG9tZSByaW5nc1xuICAgIHRoaXMuc2hpZWxkT3ZlcmxheUdmeC5jbGVhcigpO1xuICAgIGlmIChzbmFwKSB7XG4gICAgICBpZiAoc25hcC5zdG9ybVBoYXNlID09PSAnc3Rvcm0nKSB7XG4gICAgICAgIGNvbnN0IHNoaW1tZXIgPSAwLjEzICsgMC4wOCAqIE1hdGguc2luKHRTZWMgKiA3LjUpO1xuICAgICAgICB0aGlzLnN0b3JtT3ZlcmxheS5zZXRGaWxsU3R5bGUoMHhmZjZiMmIsIHNoaW1tZXIpO1xuICAgICAgfSBlbHNlIGlmIChzbmFwLnN0b3JtUGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgICBjb25zdCBzaGltbWVyID0gMC4wNSArIDAuMDQgKiBNYXRoLnNpbih0U2VjICogNC41KTtcbiAgICAgICAgdGhpcy5zdG9ybU92ZXJsYXkuc2V0RmlsbFN0eWxlKDB4ZmZiODRkLCBzaGltbWVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3Rvcm1PdmVybGF5LnNldEZpbGxTdHlsZSgweGZmN2IyOSwgMCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChzbmFwLmxvY2tkb3duQWN0aXZlICYmICFzbmFwLnBvd2VyT3V0YWdlKSB7XG4gICAgICAgIGNvbnN0IHNoaWVsZEFscGhhID0gMC4zMiArIDAuMTggKiBNYXRoLnNpbih0U2VjICogNC4wKTtcbiAgICAgICAgZm9yIChjb25zdCBtb2Qgb2Ygc25hcC5tb2R1bGVzKSB7XG4gICAgICAgICAgY29uc3QgcG9zID0gdGhpcy50aWxlVG9Xb3JsZChtb2QuY29sLCBtb2Qucm93KTtcbiAgICAgICAgICB0aGlzLnNoaWVsZE92ZXJsYXlHZngubGluZVN0eWxlKDIuMiwgMHg0YmUxZmYsIHNoaWVsZEFscGhhKTtcbiAgICAgICAgICB0aGlzLnNoaWVsZE92ZXJsYXlHZnguc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgVElMRV9TSVpFICogMC41KTtcbiAgICAgICAgICB0aGlzLnNoaWVsZE92ZXJsYXlHZnguZmlsbFN0eWxlKDB4NGJlMWZmLCAwLjA4KTtcbiAgICAgICAgICB0aGlzLnNoaWVsZE92ZXJsYXlHZnguZmlsbENpcmNsZShwb3MueCwgcG9zLnksIFRJTEVfU0laRSAqIDAuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBbmltYXRlIGxhdW5jaGluZyAvIHJldHVybmluZyBzaHV0dGxlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZseWluZ1NodXR0bGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmcyA9IHRoaXMuZmx5aW5nU2h1dHRsZXNbaV07XG4gICAgICBmcy5wcm9ncmVzcyArPSBkdCAqIDAuNjU7XG4gICAgICBjb25zdCBwID0gTWF0aC5taW4oMSwgZnMucHJvZ3Jlc3MpO1xuICAgICAgY29uc3QgZWFzZWQgPSBmcy5nb2luZ1VwID8gcCAqIHAgOiAxIC0gKDEgLSBwKSAqICgxIC0gcCk7XG5cbiAgICAgIGlmIChmcy5nb2luZ1VwKSB7XG4gICAgICAgIGZzLnNwcml0ZS5zZXRQb3NpdGlvbihmcy5zdGFydFggKyBlYXNlZCAqIDE0NSwgZnMuc3RhcnRZIC0gZWFzZWQgKiAzMTApO1xuICAgICAgICBmcy5zcHJpdGUuc2V0QWxwaGEoMSAtIE1hdGgubWF4KDAsIChwIC0gMC42NSkgLyAwLjM1KSk7XG4gICAgICAgIGZzLmV4aGF1c3Quc2V0UG9zaXRpb24oZnMuc3ByaXRlLnggLSAxMCwgZnMuc3ByaXRlLnkgKyAxOCk7XG4gICAgICAgIGZzLmV4aGF1c3Quc2V0U2NhbGUoMC44ICsgMC42ICogTWF0aC5zaW4odFNlYyAqIDMwKSk7XG4gICAgICAgIGZzLmV4aGF1c3Quc2V0QWxwaGEoZnMuc3ByaXRlLmFscGhhICogMC44KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGZzLnNwcml0ZS5zZXRQb3NpdGlvbihmcy5zdGFydFggKyAoMSAtIGVhc2VkKSAqIDE0NSwgZnMuc3RhcnRZIC0gKDEgLSBlYXNlZCkgKiAzMTApO1xuICAgICAgICBmcy5zcHJpdGUuc2V0QWxwaGEoTWF0aC5taW4oMSwgcCAqIDIuNSkpO1xuICAgICAgICBmcy5leGhhdXN0LnNldFBvc2l0aW9uKGZzLnNwcml0ZS54ICsgOCwgZnMuc3ByaXRlLnkgLSAxNik7XG4gICAgICAgIGZzLmV4aGF1c3Quc2V0QWxwaGEoKDEgLSBwKSAqIDAuNzUpO1xuICAgICAgfVxuXG4gICAgICBpZiAoZnMucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBmcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICBmcy5leGhhdXN0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbHlpbmdTaHV0dGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBHbG9zc2FyeUVudHJ5LFxuICBNb2R1bGVDb25maWcsXG4gIE1vZHVsZVR5cGUsXG4gIFBvcHVwQ29udGVudCxcbiAgUG9wdXBFdmVudElkLFxuICBTaHV0dGxlRGVzdGluYXRpb24sXG4gIFNodXR0bGVEZXN0aW5hdGlvbklkLFxuICBUdXRvcmlhbFN0ZXAsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JJRF9DT0xTID0gMTA7XG5leHBvcnQgY29uc3QgR1JJRF9ST1dTID0gNztcblxuZXhwb3J0IGNvbnN0IE1PRFVMRV9PUkRFUjogTW9kdWxlVHlwZVtdID0gW1xuICAncG93ZXInLFxuICAnYmF0dGVyeScsXG4gICdkcmlsbCcsXG4gICdzaGVsdGVyJyxcbiAgJ3BhZCcsXG4gICdsYWInLFxuXTtcblxuZXhwb3J0IGNvbnN0IE1PRFVMRV9DT05GSUdTOiBSZWNvcmQ8TW9kdWxlVHlwZSwgTW9kdWxlQ29uZmlnPiA9IHtcbiAgaHViOiB7XG4gICAgaWQ6ICdodWInLFxuICAgIG5hbWU6ICdDb21tYW5kIEh1YicsXG4gICAgc2hvcnROYW1lOiAnQ29tbWFuZCcsXG4gICAgc3ByaXRlS2V5OiAnbW9kX2h1YicsXG4gICAgY29zdEljZTogMCxcbiAgICB1cGdyYWRlQ29zdEljZTogNDUsXG4gICAgcG93ZXJHZW46IDUsXG4gICAgcG93ZXJVc2U6IDEsXG4gICAgYmF0dGVyeUNhcDogNjAsXG4gICAgaWNlUmF0ZTogMS4wLFxuICAgIHNhbXBsZVJhdGU6IDAuNCxcbiAgICBsYWJVcGxvYWRTcGVlZDogMCxcbiAgICBzaGllbGRSYXRpbmc6IDIwLFxuICAgIGJ1aWxkYWJsZTogZmFsc2UsXG4gICAgc3VtbWFyeTogJ0F1dG9tYXRlZCBjb3JlIG9mIHlvdXIgQ2FsbGlzdG8gc3RhZ2luZyBiYXNlLiBQcm92aWRlcyBiYXNlbGluZSBwb3dlciwgc3RvcmFnZSwgYW5kIGNvbW1hbmQgdGVsZW1ldHJ5LicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1JlYWwgb3V0ZXItcGxhbmV0IGh1YnMgc3RhcnQgd2l0aCBhIGNvbXBhY3QgYXV0b25vbW91cyBjb3JlIHRoYXQgY2hlY2tzIGhlYWx0aCBhbmQgcG93ZXIgYnVkZ2V0cyBiZWZvcmUgZXhwYW5kaW5nLicsXG4gIH0sXG4gIHBvd2VyOiB7XG4gICAgaWQ6ICdwb3dlcicsXG4gICAgbmFtZTogJ1NvbGFyIC8gUlRHIEFycmF5JyxcbiAgICBzaG9ydE5hbWU6ICdQb3dlcicsXG4gICAgc3ByaXRlS2V5OiAnbW9kX3Bvd2VyJyxcbiAgICBjb3N0SWNlOiAyMCxcbiAgICB1cGdyYWRlQ29zdEljZTogMzAsXG4gICAgcG93ZXJHZW46IDYsXG4gICAgcG93ZXJVc2U6IDAsXG4gICAgYmF0dGVyeUNhcDogMCxcbiAgICBpY2VSYXRlOiAwLFxuICAgIHNhbXBsZVJhdGU6IDAsXG4gICAgbGFiVXBsb2FkU3BlZWQ6IDAsXG4gICAgc2hpZWxkUmF0aW5nOiAwLFxuICAgIGJ1aWxkYWJsZTogdHJ1ZSxcbiAgICBzdW1tYXJ5OiAnR2VuZXJhdGVzICs2IFBvd2VyL3MgKCsyNSUgb24gSGlnaCBSaWRnZXMpIHVzaW5nIGEgbnVjbGVhciBSVEcgY29yZSBwYWlyZWQgd2l0aCBoaWdoLWVmZmljaWVuY3kgb3V0ZXItc3lzdGVtIHNvbGFyIHdpbmdzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ0F0IEp1cGl0ZXIgKDUuMnggZmFydGhlciBmcm9tIHRoZSBTdW4gdGhhbiBFYXJ0aCksIHN1bmxpZ2h0IGlzIDI3eCB3ZWFrZXJcdTIwMTRzbyBtaXNzaW9ucyBjb21iaW5lIHNvbGFyIGFycmF5cyB3aXRoIFJURyBoZWF0IGdlbmVyYXRvcnMuJyxcbiAgfSxcbiAgYmF0dGVyeToge1xuICAgIGlkOiAnYmF0dGVyeScsXG4gICAgbmFtZTogJ0JhdHRlcnkgQmFuaycsXG4gICAgc2hvcnROYW1lOiAnQmF0dGVyeScsXG4gICAgc3ByaXRlS2V5OiAnbW9kX2JhdHRlcnknLFxuICAgIGNvc3RJY2U6IDIwLFxuICAgIHVwZ3JhZGVDb3N0SWNlOiAyNSxcbiAgICBwb3dlckdlbjogMCxcbiAgICBwb3dlclVzZTogMCxcbiAgICBiYXR0ZXJ5Q2FwOiA4NSxcbiAgICBpY2VSYXRlOiAwLFxuICAgIHNhbXBsZVJhdGU6IDAsXG4gICAgbGFiVXBsb2FkU3BlZWQ6IDAsXG4gICAgc2hpZWxkUmF0aW5nOiAwLFxuICAgIGJ1aWxkYWJsZTogdHJ1ZSxcbiAgICBzdW1tYXJ5OiAnU3RvcmVzICs4NSBleHRyYSBCYXR0ZXJ5IFJlc2VydmUgc28geW91ciBvdXRwb3N0IGNhbiBydW4gUmFkaWF0aW9uIExvY2tkb3ducyB3aXRob3V0IGEgcG93ZXIgb3V0YWdlLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1NwYWNlY3JhZnQgZW5naW5lZXJzIHNpemUgYmF0dGVyeSByZXNlcnZlcyB0byBjb3ZlciBwZWFrIHBvd2VyIHNwaWtlcyBsaWtlIGVjbGlwc2VzLCByYWRpbyBidXJzdHMsIGFuZCBzdG9ybSBsb2NrZG93bnMuJyxcbiAgfSxcbiAgZHJpbGw6IHtcbiAgICBpZDogJ2RyaWxsJyxcbiAgICBuYW1lOiAnSWNlIENvcmUgRHJpbGwnLFxuICAgIHNob3J0TmFtZTogJ0ljZSBEcmlsbCcsXG4gICAgc3ByaXRlS2V5OiAnbW9kX2RyaWxsJyxcbiAgICBjb3N0SWNlOiAyNSxcbiAgICB1cGdyYWRlQ29zdEljZTogMzUsXG4gICAgcG93ZXJHZW46IDAsXG4gICAgcG93ZXJVc2U6IDIsXG4gICAgYmF0dGVyeUNhcDogMCxcbiAgICBpY2VSYXRlOiAzLjYsXG4gICAgc2FtcGxlUmF0ZTogMy4wLFxuICAgIGxhYlVwbG9hZFNwZWVkOiAwLFxuICAgIHNoaWVsZFJhdGluZzogMCxcbiAgICBidWlsZGFibGU6IHRydWUsXG4gICAgc3VtbWFyeTogJ0V4dHJhY3RzICszLjYgSWNlL0Z1ZWwgJiBJY2UgQ29yZSBTYW1wbGVzIHBlciBzZWMuIEdhaW5zICs1MCUgb3V0cHV0IG9uIHNwYXJrbGluZyBjeWFuIFZhbGhhbGxhIEljZSBSaW0gdGlsZXMhJyxcbiAgICByZWFsV29ybGROb3RlOiAnQ2FsbGlzdG9cdTIwMTlzIGNydXN0IGlzIH41MCUgd2F0ZXIgaWNlISBTcGxpdHRpbmcgd2F0ZXIgKEhcdTIwODJPKSB2aWEgZWxlY3Ryb2x5c2lzIGNyZWF0ZXMgbGlxdWlkIGh5ZHJvZ2VuIGFuZCBveHlnZW4gcm9ja2V0IHByb3BlbGxhbnQuJyxcbiAgfSxcbiAgc2hlbHRlcjoge1xuICAgIGlkOiAnc2hlbHRlcicsXG4gICAgbmFtZTogJ1JhZGlhdGlvbiBTaGVsdGVyJyxcbiAgICBzaG9ydE5hbWU6ICdTaGVsdGVyJyxcbiAgICBzcHJpdGVLZXk6ICdtb2Rfc2hlbHRlcicsXG4gICAgY29zdEljZTogMzAsXG4gICAgdXBncmFkZUNvc3RJY2U6IDM1LFxuICAgIHBvd2VyR2VuOiAwLFxuICAgIHBvd2VyVXNlOiAxLFxuICAgIGJhdHRlcnlDYXA6IDAsXG4gICAgaWNlUmF0ZTogMCxcbiAgICBzYW1wbGVSYXRlOiAwLFxuICAgIGxhYlVwbG9hZFNwZWVkOiAwLFxuICAgIHNoaWVsZFJhdGluZzogNDUsXG4gICAgYnVpbGRhYmxlOiB0cnVlLFxuICAgIHN1bW1hcnk6ICdSYWlzZXMgT3V0cG9zdCBTaGllbGRpbmcgKCs0NSUpIGFuZCBsb3dlcnMgcG93ZXIgZHJhaW4gZHVyaW5nIFNvbGFyIFBhcnRpY2xlIFN0b3JtIExvY2tkb3ducy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdXYXRlciBpY2UgYW5kIGRlbnNlIHR1bmdzdGVuIGFsbG95cyBhYnNvcmIgaGlnaC1lbmVyZ3kgc29sYXIgcHJvdG9ucywga2VlcGluZyBkZWxpY2F0ZSBlbGVjdHJvbmljcyBhbmQgZnV0dXJlIGNyZXdzIHNhZmUuJyxcbiAgfSxcbiAgcGFkOiB7XG4gICAgaWQ6ICdwYWQnLFxuICAgIG5hbWU6ICdTaHV0dGxlIFBhZCcsXG4gICAgc2hvcnROYW1lOiAnU2h1dHRsZSBQYWQnLFxuICAgIHNwcml0ZUtleTogJ21vZF9wYWQnLFxuICAgIGNvc3RJY2U6IDM1LFxuICAgIHVwZ3JhZGVDb3N0SWNlOiA0MCxcbiAgICBwb3dlckdlbjogMCxcbiAgICBwb3dlclVzZTogMixcbiAgICBiYXR0ZXJ5Q2FwOiAwLFxuICAgIGljZVJhdGU6IDAsXG4gICAgc2FtcGxlUmF0ZTogMCxcbiAgICBsYWJVcGxvYWRTcGVlZDogMCxcbiAgICBzaGllbGRSYXRpbmc6IDAsXG4gICAgYnVpbGRhYmxlOiB0cnVlLFxuICAgIHN1bW1hcnk6ICdSZWZ1ZWxzIGFuZCBsYXVuY2hlcyBhdXRvbWF0ZWQgc2NpZW5jZSBzaHV0dGxlcyBpbndhcmQgdG8gR2FueW1lZGUgYW5kIEV1cm9wYS4gTGV2ZWwgMiBzcGVlZHMgdXAgc2h1dHRsZSB0dXJuYXJvdW5kcyBieSAyNSUuJyxcbiAgICByZWFsV29ybGROb3RlOiAnVXNpbmcgQ2FsbGlzdG8gYXMgYSBsb3ctcmFkaWF0aW9uIHN0YWdpbmcgaHViIGxldHMgc2h1dHRsZXMgbWFrZSBxdWljayBzY2llbmNlIGhvcHMgaW50byBKdXBpdGVyXHUyMDE5cyByYWRpYXRpb24gYmVsdHMgYW5kIHJldHVybiBzYWZlbHkuJyxcbiAgfSxcbiAgbGFiOiB7XG4gICAgaWQ6ICdsYWInLFxuICAgIG5hbWU6ICdDb21tcyAmIExhYiBEaXNoJyxcbiAgICBzaG9ydE5hbWU6ICdMYWIgRGlzaCcsXG4gICAgc3ByaXRlS2V5OiAnbW9kX2xhYicsXG4gICAgY29zdEljZTogMzAsXG4gICAgdXBncmFkZUNvc3RJY2U6IDQwLFxuICAgIHBvd2VyR2VuOiAwLFxuICAgIHBvd2VyVXNlOiAyLjUsXG4gICAgYmF0dGVyeUNhcDogMCxcbiAgICBpY2VSYXRlOiAwLFxuICAgIHNhbXBsZVJhdGU6IDAsXG4gICAgbGFiVXBsb2FkU3BlZWQ6IDYuNSxcbiAgICBzaGllbGRSYXRpbmc6IDAsXG4gICAgYnVpbGRhYmxlOiB0cnVlLFxuICAgIHN1bW1hcnk6ICdQcm9jZXNzZXMgSWNlIENvcmUgU2FtcGxlcyBhbmQgYXV0by11cGxvYWRzIERhdGEgQnVyc3RzICgrOCUgUmVzZWFyY2ggZWFjaCEpLiBHYWlucyArMjUlIHNwZWVkIG9uIEhpZ2ggUmlkZ2VzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ0RlZXAtc3BhY2UgZGlzaGVzIGNvbXByZXNzIHNwZWN0cm9tZXRlciBmaW5kaW5ncyBpbnRvIGRhdGEgcGFja2V0cyBiZWFtZWQgYWNyb3NzIDYwMCsgbWlsbGlvbiBrbSB0byBFYXJ0aFx1MjAxOXMgRGVlcCBTcGFjZSBOZXR3b3JrLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU0hVVFRMRV9ERVNUSU5BVElPTlM6IFJlY29yZDxTaHV0dGxlRGVzdGluYXRpb25JZCwgU2h1dHRsZURlc3RpbmF0aW9uPiA9IHtcbiAgZ2FueW1lZGU6IHtcbiAgICBpZDogJ2dhbnltZWRlJyxcbiAgICBuYW1lOiAnR2FueW1lZGUnLFxuICAgIG9yYml0UmFkaXVzTm9ybTogMC42MixcbiAgICBkZWx0YVZMYWJlbDogJ01lZGl1bSBcdTAzOTR2ICgyLjQga20vcyknLFxuICAgIGZ1ZWxDb3N0SWNlOiAyNSxcbiAgICBkdXJhdGlvblNlYzogMTMsXG4gICAgcmVzZWFyY2hSZXdhcmQ6IDEyLFxuICAgIHNhbXBsZVJld2FyZDogMjIsXG4gICAgcmFkaWF0aW9uTXN2RGF5OiA4MCxcbiAgICBzdW1tYXJ5OiAnTGFyZ2VzdCBtb29uIGluIHRoZSBTb2xhciBTeXN0ZW1cdTIwMTRhbmQgdGhlIG9ubHkgbW9vbiB3aXRoIGl0cyBvd24gbWFnbmV0aWMgZmllbGQhJyxcbiAgICBzY2llbmNlRmFjdDogJ0dhbnltZWRlXHUyMDE5cyBtYWduZXRvc3BoZXJlIGRlZmxlY3RzIHNvbWUgb2YgSnVwaXRlclx1MjAxOXMgcmFkaWF0aW9uLCBtYWtpbmcgaXQgYSBtZWRpdW0tcmlzaywgbWVkaXVtLWZ1ZWwgcmVzZWFyY2ggc3RvcC4nLFxuICB9LFxuICBldXJvcGE6IHtcbiAgICBpZDogJ2V1cm9wYScsXG4gICAgbmFtZTogJ0V1cm9wYScsXG4gICAgb3JiaXRSYWRpdXNOb3JtOiAwLjM2LFxuICAgIGRlbHRhVkxhYmVsOiAnSGlnaCBcdTAzOTR2ICg0LjEga20vcyknLFxuICAgIGZ1ZWxDb3N0SWNlOiA0NSxcbiAgICBkdXJhdGlvblNlYzogMjAsXG4gICAgcmVzZWFyY2hSZXdhcmQ6IDI0LFxuICAgIHNhbXBsZVJld2FyZDogNDAsXG4gICAgcmFkaWF0aW9uTXN2RGF5OiA1NDAwLFxuICAgIHN1bW1hcnk6ICdDcmFja2VkIGljeSBzaGVsbCBoaWRpbmcgYSB3YXJtIHNhbHR5IGdsb2JhbCBvY2Vhblx1MjAxNHRvcCB0YXJnZXQgaW4gdGhlIHNlYXJjaCBmb3IgbGlmZSEnLFxuICAgIHNjaWVuY2VGYWN0OiAnRXVyb3BhIHNpdHMgZGVlcCBpbnNpZGUgSnVwaXRlclx1MjAxOXMgcmFkaWF0aW9uIGJlbHRzICg1LDQwMCBtU3YvZGF5IHZzIENhbGxpc3RvXHUyMDE5cyAwLjUgbVN2L2RheSksIHNvIHNob3J0IHJvYm90aWMgc2h1dHRsZSB2aXNpdHMgZnJvbSBDYWxsaXN0byBhcmUgbXVjaCBzYWZlci4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAnYnVpbGRfcG93ZXInLFxuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDQ6IFBvd2VyIEJ1ZGdldCcsXG4gICAgaW5zdHJ1Y3Rpb246ICdTZWxlY3QgU29sYXIgLyBSVEcgQXJyYXkgYmVsb3cgYW5kIHRhcCBhbnkgb3BlbiBjcmF0ZXIgdGlsZSB0byBnZW5lcmF0ZSBzdGVhZHkgb3V0ZXItc3lzdGVtIHBvd2VyLicsXG4gICAgdGlwOiAnSGlnaCBDcmF0ZXIgUmlkZ2VzIChhbWJlciBib3JkZXIpIGdpdmUgKzI1JSBib251cyBwb3dlciEnLFxuICAgIGhpZ2hsaWdodE1vZHVsZTogJ3Bvd2VyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVpbGRfZHJpbGwnLFxuICAgIHRpdGxlOiAnU3RlcCAyIG9mIDQ6IEhhcnZlc3QgQW5jaWVudCBJY2UnLFxuICAgIGluc3RydWN0aW9uOiAnU2VsZWN0IEljZSBDb3JlIERyaWxsIGFuZCBwbGFjZSBpdCBvbiB0aGUgbWFwIHRvIG1pbmUgV2F0ZXIgSWNlIGZvciBmdWVsIGFuZCBjb2xsZWN0IEljZSBDb3JlIFNhbXBsZXMuJyxcbiAgICB0aXA6ICdTcGFya2xpbmcgY3lhbiBWYWxoYWxsYSBJY2UgUmltIHRpbGVzIGdpdmUgKzUwJSBkcmlsbCBvdXRwdXQhJyxcbiAgICBoaWdobGlnaHRNb2R1bGU6ICdkcmlsbCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2J1aWxkX2xhYicsXG4gICAgdGl0bGU6ICdTdGVwIDMgb2YgNDogU2NpZW5jZSAmIFVwbG9hZHMnLFxuICAgIGluc3RydWN0aW9uOiAnQnVpbGQgYSBDb21tcyAmIExhYiBEaXNoIHNvIHlvdXIgb3V0cG9zdCBhdXRvbWF0aWNhbGx5IGFuYWx5emVzIEljZSBDb3JlIFNhbXBsZXMgYW5kIGJlYW1zIFJlc2VhcmNoIHRvIEVhcnRoLicsXG4gICAgdGlwOiAnRXZlcnkgdGltZSBTYW1wbGUgQnVmZmVyIHJlYWNoZXMgMTAwJSwgeW91IGVhcm4gYW4gYXV0b21hdGljICs4JSBSZXNlYXJjaCBidXJzdCEnLFxuICAgIGhpZ2hsaWdodE1vZHVsZTogJ2xhYicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xhdW5jaF9zaHV0dGxlJyxcbiAgICB0aXRsZTogJ1N0ZXAgNCBvZiA0OiBKb3ZpYW4gU3RhZ2luZyBIdWInLFxuICAgIGluc3RydWN0aW9uOiAnQnVpbGQgYSBTaHV0dGxlIFBhZCwgdGhlbiBsYXVuY2ggYW4gYXV0b21hdGVkIHNodXR0bGUgdG8gR2FueW1lZGUgb3IgRXVyb3BhIGZyb20gdGhlIE9yYml0YWwgTWFwIScsXG4gICAgdGlwOiAnQ2FsbGlzdG9cdTIwMTlzIGxvdyByYWRpYXRpb24gc2F2ZXMgc2hpZWxkaW5nIGNvc3RzXHUyMDE0c3BlbmQgeW91ciBJY2UgRnVlbCBvbiBEZWx0YS12IHNodXR0bGUgdHJpcHMgaW53YXJkLicsXG4gICAgaGlnaGxpZ2h0TW9kdWxlOiAncGFkJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBQT1BVUF9FWFBMQU5BVElPTlM6IFJlY29yZDxQb3B1cEV2ZW50SWQsIFBvcHVwQ29udGVudD4gPSB7XG4gIGZpcnN0X3NhbXBsZV91cGxvYWQ6IHtcbiAgICBpZDogJ2ZpcnN0X3NhbXBsZV91cGxvYWQnLFxuICAgIGJhZGdlOiAnU0NJRU5DRSBNSUxFU1RPTkUnLFxuICAgIHRpdGxlOiAnU2FtcGxlIEFuYWx5c2lzIEJvbnVzIFVwbG9hZGVkIScsXG4gICAgYm9keTogJ1lvdXIgQ29tbXMgJiBMYWIgRGlzaCBqdXN0IGZpbmlzaGVkIHNjYW5uaW5nIGEgZnVsbCBiYXRjaCBvZiBJY2UgQ29yZSBTYW1wbGVzIGFuZCBiZWFtZWQgdGhlIGRhdGEgYmFjayB0byBFYXJ0aCBmb3IgYSArOCUgUmVzZWFyY2ggUHJvZ3Jlc3MgYnVyc3QhJyxcbiAgICByZWFsV29ybGRUaXA6ICdSZWFsIG1pc3Npb24gcGxhbm5lcnMgYXV0b21hdGUgbGFiIGFuYWx5c2lzIGFuZCBkYXRhIGNvbXByZXNzaW9uIHNvIHNwYWNlY3JhZnQga2VlcCBwcm9kdWNpbmcgZGlzY292ZXJpZXMgZXZlbiB3aGlsZSBlbmdpbmVlcnMgc2xlZXAuJyxcbiAgICB0ZXJtczogWydpY2VfY29yZScsICd2YWxoYWxsYV9iYXNpbiddLFxuICB9LFxuICBmaXJzdF9zdG9ybV93YXJuaW5nOiB7XG4gICAgaWQ6ICdmaXJzdF9zdG9ybV93YXJuaW5nJyxcbiAgICBiYWRnZTogJ1NQQUNFIFdFQVRIRVIgQUxFUlQnLFxuICAgIHRpdGxlOiAnU29sYXIgUGFydGljbGUgU3Rvcm0gSW5jb21pbmchJyxcbiAgICBib2R5OiAnQ2FsbGlzdG8gbm9ybWFsbHkgc2l0cyBzYWZlbHkgb3V0c2lkZSBKdXBpdGVyXHUyMDE5cyBkZWFkbHkgUmFkaWF0aW9uIEJlbHRzLCBrZWVwaW5nIGRhaWx5IHNoaWVsZGluZyBjaGVhcC4gSG93ZXZlciwgYSBTb2xhciBQYXJ0aWNsZSBTdG9ybSBpcyBoZWFkaW5nIG91ciB3YXkhIFRvZ2dsZSBSYWRpYXRpb24gTG9ja2Rvd24gT04gd2hlbiB0aGUgc3Rvcm0gYXJyaXZlc1x1MjAxNGFuZCBtYWtlIHN1cmUgeW91IGhhdmUgQmF0dGVyeSBSZXNlcnZlIGFuZCBhIFJhZGlhdGlvbiBTaGVsdGVyIHJlYWR5LicsXG4gICAgcmVhbFdvcmxkVGlwOiAnRHVyaW5nIHNvbGFyIHN0b3JtcywgYXN0cm9uYXV0cyBhbmQgYXV0b21hdGVkIHByb2JlcyBlbnRlciBzaGllbGRlZCBzYWZlLW1vZGUgbG9ja2Rvd25zIHBvd2VyZWQgYnkgYmFja3VwIGJhdHRlcmllcyB1bnRpbCBwYXJ0aWNsZSBsZXZlbHMgZHJvcC4nLFxuICAgIHRlcm1zOiBbJ3NvbGFyX3N0b3JtJywgJ3JhZGlhdGlvbl9iZWx0JywgJ3Bvd2VyX2J1ZGdldCddLFxuICB9LFxuICBmaXJzdF9wb3dlcl9vdXRhZ2U6IHtcbiAgICBpZDogJ2ZpcnN0X3Bvd2VyX291dGFnZScsXG4gICAgYmFkZ2U6ICdQT1dFUiBCVURHRVQgV0FSTklORycsXG4gICAgdGl0bGU6ICdCYXR0ZXJ5IERlcGxldGVkIFx1MjAxNCBSZXNlYXJjaCBQYXVzZWQhJyxcbiAgICBib2R5OiAnWW91ciBCYXR0ZXJ5IFJlc2VydmUgaGl0IDAlISBUbyBwcm90ZWN0IGNvcmUgbGlmZS1zdXBwb3J0IGFuZCBmbGlnaHQgY29tcHV0ZXJzLCBzY2llbnRpZmljIFJlc2VhcmNoIFByb2dyZXNzIGFuZCBTYW1wbGUgVXBsb2FkcyBoYXZlIHBhdXNlZCB1bnRpbCB5b3VyIFBvd2VyIGdlbmVyYXRpb24gZXhjZWVkcyBkZW1hbmQgYW5kIGJhdHRlcmllcyByZWNoYXJnZSBhYm92ZSAxMCUuJyxcbiAgICByZWFsV29ybGRUaXA6ICdJbiByZWFsIHNwYWNlIG1pc3Npb25zLCBwb3dlciBidWRnZXRzIGFyZSBzdHJpY3Q6IHdoZW4gZW5lcmd5IHJ1bnMgbG93LCBzY2llbmNlIGluc3RydW1lbnRzIHNodXQgZG93biBmaXJzdCAoXCJzYWZlIG1vZGVcIikgdW50aWwgcG93ZXIgcmVjb3ZlcnMuJyxcbiAgICB0ZXJtczogWydwb3dlcl9idWRnZXQnLCAncnRnJ10sXG4gIH0sXG4gIGZpcnN0X3NodXR0bGVfbGF1bmNoOiB7XG4gICAgaWQ6ICdmaXJzdF9zaHV0dGxlX2xhdW5jaCcsXG4gICAgYmFkZ2U6ICdPUkJJVEFMIE1FQ0hBTklDUycsXG4gICAgdGl0bGU6ICdKb3ZpYW4gU2h1dHRsZSBMYXVuY2hlZCEnLFxuICAgIGJvZHk6ICdZb3VyIGF1dG9tYXRlZCBzaHV0dGxlIGlzIGhlYWRpbmcgaW53YXJkIGZyb20gQ2FsbGlzdG8hIEJlY2F1c2UgQ2FsbGlzdG8gb3JiaXRzIGZhcnRoZXIgZnJvbSBKdXBpdGVyLCBpbndhcmQgdHJpcHMgdGFrZSBtb3JlIERlbHRhLXYgKHJvY2tldCBmdWVsIGFuZCB0cmF2ZWwgdGltZSksIGJ1dCB5b3VyIG1haW4gYmFzZSBzdGF5cyBzYWZlIGZyb20gSnVwaXRlclx1MjAxOXMgaGFyc2ggcmFkaWF0aW9uIGJlbHRzLicsXG4gICAgcmVhbFdvcmxkVGlwOiAnTWlzc2lvbiBhcmNoaXRlY3RzIGNvbnN0YW50bHkgd2VpZ2ggc2FmZXR5IGFnYWluc3QgRGVsdGEtdjogc3RhZ2luZyBvbiBDYWxsaXN0byB0cmFkZXMgZXh0cmEgc2h1dHRsZSBmdWVsIGZvciBhIGJhc2UgdGhhdCBjYW4gcnVuIGZvciB5ZWFycy4nLFxuICAgIHRlcm1zOiBbJ2RlbHRhX3YnLCAnZ2FueW1lZGUnLCAnY2FsbGlzdG8nXSxcbiAgfSxcbiAgZmlyc3RfZXVyb3BhX2xhdW5jaDoge1xuICAgIGlkOiAnZmlyc3RfZXVyb3BhX2xhdW5jaCcsXG4gICAgYmFkZ2U6ICdERUVQIFNDSUVOQ0UgVEFSR0VUJyxcbiAgICB0aXRsZTogJ0luYm91bmQgdG8gRXVyb3BhXHUyMDE5cyBPY2VhbiBXb3JsZCEnLFxuICAgIGJvZHk6ICdFdXJvcGEgcmVjZWl2ZXMgb3ZlciAxMCwwMDAgdGltZXMgbW9yZSBkYWlseSByYWRpYXRpb24gdGhhbiBDYWxsaXN0byEgQnkga2VlcGluZyB5b3VyIHBlcm1hbmVudCBodWIgb24gQ2FsbGlzdG8gYW5kIHNlbmRpbmcgcXVpY2sgcm9ib3RpYyBzaHV0dGxlcyB0byBFdXJvcGEsIHlvdSBjYXB0dXJlIGh1Z2Ugb2NlYW4td29ybGQgc2NpZW5jZSB3aGlsZSBrZWVwaW5nIHNoaWVsZGluZyBjb3N0cyBsb3cuJyxcbiAgICByZWFsV29ybGRUaXA6ICdOQVNBXHUyMDE5cyBFdXJvcGEgQ2xpcHBlciB1c2VzIGVsbGlwdGljYWwgZmx5YnlzXHUyMDE0ZGlwcGluZyBicmllZmx5IGludG8gRXVyb3BhXHUyMDE5cyByYWRpYXRpb24gem9uZSBhbmQgcmV0cmVhdGluZ1x1MjAxNGp1c3QgbGlrZSB5b3VyIENhbGxpc3RvIHNodXR0bGUhJyxcbiAgICB0ZXJtczogWydldXJvcGEnLCAncmFkaWF0aW9uX2JlbHQnLCAnZGVsdGFfdiddLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnY2FsbGlzdG8nLFxuICAgIHRlcm06ICdDYWxsaXN0bycsXG4gICAgY2F0ZWdvcnk6ICdDYWxsaXN0byBHZW9sb2d5JyxcbiAgICBwbGFpbkRlZmluaXRpb246ICdKdXBpdGVyXHUyMDE5cyBvdXRlcm1vc3QgbGFyZ2UgbW9vblx1MjAxNGFuIGFuY2llbnQsIGhlYXZpbHkgY3JhdGVyZWQgd29ybGQgb2YgaGFsZiByb2NrIGFuZCBoYWxmIHdhdGVyIGljZS4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdCZWNhdXNlIENhbGxpc3RvIG9yYml0cyAxLjg4IG1pbGxpb24ga20gZnJvbSBKdXBpdGVyLCBpdCBzaXRzIG91dHNpZGUgdGhlIHdvcnN0IHJhZGlhdGlvbiBiZWx0cywgbWFraW5nIGl0IE5BU0FcdTIwMTlzIHRvcCBjYW5kaWRhdGUgZm9yIGEgZnV0dXJlIGh1bWFuIHN0YWdpbmcgYmFzZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2YWxoYWxsYV9iYXNpbicsXG4gICAgdGVybTogJ1ZhbGhhbGxhIEJhc2luJyxcbiAgICBjYXRlZ29yeTogJ0NhbGxpc3RvIEdlb2xvZ3knLFxuICAgIHBsYWluRGVmaW5pdGlvbjogJ0EgZ2lnYW50aWMgMyw4MDAga20gbXVsdGktcmluZyBpbXBhY3QgY3JhdGVyIG9uIENhbGxpc3RvIHdob3NlIGJyaWdodCByaW5ncyBleHBvc2UgY2xlYW4gd2F0ZXIgaWNlIGp1c3QgYmVuZWF0aCB0aGUgZGFyayBkdXN0eSBjcnVzdC4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdEcmlsbGluZyBuZWFyIGJyaWdodCBpY3kgY3JhdGVyIHJpbXMgbGV0cyBmdXR1cmUgbWlzc2lvbnMgaGFydmVzdCB3YXRlciBmb3IgZHJpbmtpbmcsIGJyZWF0aGFibGUgb3h5Z2VuLCBhbmQgcm9ja2V0IGZ1ZWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmFkaWF0aW9uX2JlbHQnLFxuICAgIHRlcm06ICdSYWRpYXRpb24gQmVsdCcsXG4gICAgY2F0ZWdvcnk6ICdTcGFjZSBXZWF0aGVyJyxcbiAgICBwbGFpbkRlZmluaXRpb246ICdBIGRvbnV0LXNoYXBlZCB6b25lIG9mIHRyYXBwZWQgaGlnaC1zcGVlZCBwYXJ0aWNsZXMgYXJvdW5kIEp1cGl0ZXJcdTIwMTlzIHBvd2VyZnVsIG1hZ25ldGljIGZpZWxkIHRoYXQgY2FuIGRhbWFnZSBlbGVjdHJvbmljcyBhbmQgbGl2aW5nIGNlbGxzLicsXG4gICAgcmVhbFdvcmxkTGluazogJ0V1cm9wYSBnZXRzIH41LDQwMCBtU3Ygb2YgcmFkaWF0aW9uIHBlciBkYXkgKGxldGhhbCBpbiBob3VycyksIHdoaWxlIENhbGxpc3RvIGdldHMgb25seSB+MC41IG1Tdi9kYXlcdTIwMTRzYXZpbmcgdG9ucyBvZiBoZWF2eSBzaGllbGRpbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVsdGFfdicsXG4gICAgdGVybTogJ0RlbHRhLXYgKFx1MDM5NHYpJyxcbiAgICBjYXRlZ29yeTogJ09yYml0YWwgTWVjaGFuaWNzJyxcbiAgICBwbGFpbkRlZmluaXRpb246ICdMaXRlcmFsbHkgXCJjaGFuZ2UgaW4gdmVsb2NpdHlcIlx1MjAxNHRoZSBhbW91bnQgb2Ygcm9ja2V0IHB1c2ggKGFuZCBmdWVsKSBuZWVkZWQgdG8gbW92ZSBhIHNwYWNlY3JhZnQgZnJvbSBvbmUgbW9vblx1MjAxOXMgb3JiaXQgdG8gYW5vdGhlci4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdNaXNzaW9uIHBsYW5uZXJzIGJ1ZGdldCBEZWx0YS12IGxpa2Ugcm9hZC10cmlwIGdhcyBtaWxlYWdlOiBnb2luZyBmYXJ0aGVyIGlud2FyZCB0byBFdXJvcGEgY29zdHMgbW9yZSBEZWx0YS12IHRoYW4gaG9wcGluZyB0byBHYW55bWVkZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdydGcnLFxuICAgIHRlcm06ICdSVEcgKFJhZGlvaXNvdG9wZSBHZW5lcmF0b3IpJyxcbiAgICBjYXRlZ29yeTogJ091dHBvc3QgRW5naW5lZXJpbmcnLFxuICAgIHBsYWluRGVmaW5pdGlvbjogJ0EgY29tcGFjdCBudWNsZWFyIGJhdHRlcnkgdGhhdCB0dXJucyBuYXR1cmFsIGhlYXQgZnJvbSBkZWNheWluZyBwbHV0b25pdW0gaW50byBzdGVhZHkgZWxlY3RyaWNpdHlcdTIwMTRkYXkgb3IgbmlnaHQsIGV2ZW4gZmFyIGZyb20gdGhlIFN1bi4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdWb3lhZ2VyLCBDdXJpb3NpdHksIFBlcnNldmVyYW5jZSwgYW5kIENhc3NpbmkgYWxsIHVzZWQgUlRHcyBiZWNhdXNlIHN1bmxpZ2h0IGdldHMgdmVyeSBmYWludCBpbiB0aGUgb3V0ZXIgU29sYXIgU3lzdGVtLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ljZV9jb3JlJyxcbiAgICB0ZXJtOiAnSWNlIENvcmUgU2FtcGxlJyxcbiAgICBjYXRlZ29yeTogJ0NhbGxpc3RvIEdlb2xvZ3knLFxuICAgIHBsYWluRGVmaW5pdGlvbjogJ0EgY3lsaW5kZXIgb2YgYW5jaWVudCBmcm96ZW4gaWNlIGRyaWxsZWQgZnJvbSBkZWVwIHVuZGVyZ3JvdW5kIHRoYXQgcHJlc2VydmVzIGNsdWVzIGFib3V0IGEgd29ybGRcdTIwMTlzIDQtYmlsbGlvbi15ZWFyIGhpc3RvcnkuJyxcbiAgICByZWFsV29ybGRMaW5rOiAnU2NpZW50aXN0cyBkcmlsbCBpY2UgY29yZXMgaW4gQW50YXJjdGljYSBhbmQgcGxhbiB0byBkbyB0aGUgc2FtZSBvbiBpY3kgbW9vbnMgdG8gc3R1ZHkgYW5jaWVudCBjaGVtaXN0cnkgYW5kIGJ1cmllZCBvY2VhbnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29sYXJfc3Rvcm0nLFxuICAgIHRlcm06ICdTb2xhciBQYXJ0aWNsZSBTdG9ybScsXG4gICAgY2F0ZWdvcnk6ICdTcGFjZSBXZWF0aGVyJyxcbiAgICBwbGFpbkRlZmluaXRpb246ICdBIGJ1cnN0IG9mIGVuZXJnZXRpYyBwYXJ0aWNsZXMgbGF1bmNoZWQgYnkgdGhlIFN1biBkdXJpbmcgYSBzb2xhciBmbGFyZSB0aGF0IHN3ZWVwcyBhY3Jvc3MgdGhlIFNvbGFyIFN5c3RlbS4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdFdmVuIG9uIHJhZGlhdGlvbi1zYWZlIENhbGxpc3RvLCBvdXRwb3N0cyBtb25pdG9yIHNwYWNlLXdlYXRoZXIgYWxlcnRzIGFuZCBlbnRlciBiYXR0ZXJ5LXBvd2VyZWQgUmFkaWF0aW9uIFNoZWx0ZXIgTG9ja2Rvd25zIGR1cmluZyBzdG9ybXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncG93ZXJfYnVkZ2V0JyxcbiAgICB0ZXJtOiAnUG93ZXIgQnVkZ2V0JyxcbiAgICBjYXRlZ29yeTogJ091dHBvc3QgRW5naW5lZXJpbmcnLFxuICAgIHBsYWluRGVmaW5pdGlvbjogJ1RoZSBjYXJlZnVsIGJhbGFuY2UgYmV0d2VlbiBob3cgbXVjaCBlbGVjdHJpY2l0eSB5b3VyIG91dHBvc3QgZ2VuZXJhdGVzLCBob3cgbXVjaCBpdCBzcGVuZHMsIGFuZCBob3cgbXVjaCBpdCBzYXZlcyBpbiBiYXR0ZXJpZXMuJyxcbiAgICByZWFsV29ybGRMaW5rOiAnSWYgZGVtYW5kIGJlYXRzIHN1cHBseSBhbmQgYmF0dGVyaWVzIGhpdCAwJSwgcmVhbCBzcGFjZWNyYWZ0IGVudGVyIFNhZmUgTW9kZSBhbmQgcGF1c2Ugc2NpZW5jZSBpbnN0cnVtZW50cyB1bnRpbCBwb3dlciByZWNvdmVycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnYW55bWVkZScsXG4gICAgdGVybTogJ0dhbnltZWRlJyxcbiAgICBjYXRlZ29yeTogJ09yYml0YWwgTWVjaGFuaWNzJyxcbiAgICBwbGFpbkRlZmluaXRpb246ICdKdXBpdGVyXHUyMDE5cyBsYXJnZXN0IG1vb24gKGJpZ2dlciB0aGFuIE1lcmN1cnkhKSBhbmQgdGhlIG9ubHkgbW9vbiBrbm93biB0byBnZW5lcmF0ZSBpdHMgb3duIG1hZ25ldGljIGZpZWxkLicsXG4gICAgcmVhbFdvcmxkTGluazogJ0VTQVx1MjAxOXMgSlVJQ0Ugc3BhY2VjcmFmdCBpcyB0cmF2ZWxpbmcgcmlnaHQgbm93IHRvIHN0dWR5IEdhbnltZWRlXHUyMDE5cyBzdWJzdXJmYWNlIG9jZWFuIGFuZCBtYWduZXRpYyBzaGllbGQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXVyb3BhJyxcbiAgICB0ZXJtOiAnRXVyb3BhJyxcbiAgICBjYXRlZ29yeTogJ09yYml0YWwgTWVjaGFuaWNzJyxcbiAgICBwbGFpbkRlZmluaXRpb246ICdBIHNtb290aCwgY3JhY2tlZCBpY3kgbW9vbiBoaWRpbmcgYSB2YXN0IGxpcXVpZCBzYWx0d2F0ZXIgb2NlYW4gYmVuZWF0aCBpdHMgY3J1c3RcdTIwMTRvbmUgb2YgdGhlIGJlc3QgcGxhY2VzIHRvIHNlYXJjaCBmb3IgYWxpZW4gbGlmZS4nLFxuICAgIHJlYWxXb3JsZExpbms6ICdCZWNhdXNlIEV1cm9wYSBzaXRzIGluc2lkZSBKdXBpdGVyXHUyMDE5cyBoYXJzaCByYWRpYXRpb24gYmVsdHMsIHJvYm90aWMgc2h1dHRsZXMgbGF1bmNoZWQgZnJvbSBDYWxsaXN0byBjYW4gc3R1ZHkgaXQgd2l0aCBtdWNoIGxvd2VyIHJpc2suJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEdSSURfQ09MUyxcbiAgR1JJRF9ST1dTLFxuICBNT0RVTEVfQ09ORklHUyxcbiAgU0hVVFRMRV9ERVNUSU5BVElPTlMsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVTaHV0dGxlLFxuICBHYW1lU25hcHNob3QsXG4gIEdyaWRUaWxlLFxuICBNaXNzaW9uU3RhdHMsXG4gIE1vZHVsZVR5cGUsXG4gIFBsYWNlZE1vZHVsZSxcbiAgUG9wdXBFdmVudElkLFxuICBTY3JlZW5Nb2RlLFxuICBTaHV0dGxlRGVzdGluYXRpb25JZCxcbiAgU3Rvcm1QaGFzZSxcbiAgVGlsZVRlcnJhaW4sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHN0YXRlOiAoc25hcDogR2FtZVNuYXBzaG90KSA9PiB2b2lkO1xuICBzZng6IChrZXk6ICdzZWxlY3QnIHwgJ2J1aWxkJyB8ICd1cGdyYWRlJyB8ICdsYXVuY2gnIHwgJ3VwbG9hZCcgfCAnc3Rvcm1fd2FybicgfCAncG93ZXJfbG93JyB8ICd2aWN0b3J5JykgPT4gdm9pZDtcbiAgZmxvYXRUZXh0OiAocGF5bG9hZDogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXI7IHRleHQ6IHN0cmluZzsgY29sb3I6IHN0cmluZyB9KSA9PiB2b2lkO1xuICB1cGxvYWRCZWFtOiAocGF5bG9hZDogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXI7IGJvbnVzOiBudW1iZXIgfSkgPT4gdm9pZDtcbiAgc2h1dHRsZUxhdW5jaDogKHBheWxvYWQ6IHsgc2h1dHRsZTogQWN0aXZlU2h1dHRsZSB9KSA9PiB2b2lkO1xuICBzaHV0dGxlUmV0dXJuOiAocGF5bG9hZDogeyBzaHV0dGxlOiBBY3RpdmVTaHV0dGxlOyByZXNlYXJjaEdhaW46IG51bWJlcjsgc2FtcGxlR2FpbjogbnVtYmVyIH0pID0+IHZvaWQ7XG4gIHRvYXN0OiAocGF5bG9hZDogeyB0ZXh0OiBzdHJpbmc7IHRvbmU6ICdpbmZvJyB8ICdnb29kJyB8ICd3YXJuJyB8ICdhbGVydCcgfSkgPT4gdm9pZDtcbn1cblxuY29uc3QgSUNFX1JJTV9DT09SRFMgPSBuZXcgU2V0KFtcbiAgJzEsMScsICczLDEnLCAnMiwyJywgJzUsMicsICc2LDInLCAnNywxJywgJzgsMicsICcyLDUnLCAnMyw1JywgJzcsNScsXG5dKTtcblxuY29uc3QgUklER0VfQ09PUkRTID0gbmV3IFNldChbXG4gICc0LDEnLCAnNSwxJywgJzYsMycsICc1LDQnLCAnNiw1JywgJzgsNCcsICcxLDMnLCAnMSw0JywgJzQsNScsXG5dKTtcblxuY29uc3QgUElUX0NPT1JEUyA9IG5ldyBTZXQoWycyLDEnLCAnOCwxJywgJzcsNCddKTtcblxuY29uc3QgU1RPUk1fV0FSTklOR19TRUMgPSAxMDtcbmNvbnN0IFNUT1JNX0RVUkFUSU9OX1NFQyA9IDE0O1xuY29uc3QgU1RPUk1fSU5URVJWQUxfU0VDID0gNDg7XG5cbmV4cG9ydCBjbGFzcyBPdXRwb3N0U2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNpbVRpbWVTZWMgPSAwO1xuICBwcml2YXRlIHNwZWVkOiAwIHwgMSB8IDIgPSAxO1xuICBwcml2YXRlIHBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcblxuICBwcml2YXRlIGljZSA9IDk1O1xuICBwcml2YXRlIGJhdHRlcnkgPSA1MjtcbiAgcHJpdmF0ZSBtYXhCYXR0ZXJ5ID0gNjA7XG4gIHByaXZhdGUgcG93ZXJHZW4gPSA1O1xuICBwcml2YXRlIHBvd2VyVXNlID0gMTtcbiAgcHJpdmF0ZSBuZXRQb3dlciA9IDQ7XG4gIHByaXZhdGUgc2FtcGxlQnVmZmVyID0gMDtcbiAgcHJpdmF0ZSByZXNlYXJjaCA9IDA7XG4gIHByaXZhdGUgaW50ZWdyaXR5ID0gMTAwO1xuICBwcml2YXRlIHNoaWVsZFJhdGluZyA9IDIwO1xuXG4gIHByaXZhdGUgcG93ZXJPdXRhZ2UgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2NrZG93bkFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHN0b3JtUGhhc2U6IFN0b3JtUGhhc2UgPSAnY2FsbSc7XG4gIHByaXZhdGUgc3Rvcm1UaW1lclNlYyA9IDUyO1xuICBwcml2YXRlIHN0b3JtQ291bnQgPSAwO1xuXG4gIHByaXZhdGUgdGlsZXM6IEdyaWRUaWxlW10gPSBbXTtcbiAgcHJpdmF0ZSBtb2R1bGVzOiBQbGFjZWRNb2R1bGVbXSA9IFtdO1xuICBwcml2YXRlIHNodXR0bGVzOiBBY3RpdmVTaHV0dGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZEJ1aWxkOiBNb2R1bGVUeXBlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRUaWxlOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwSW5kZXggPSAwO1xuICBwcml2YXRlIGFjdGl2ZVBvcHVwOiBQb3B1cEV2ZW50SWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWVuUG9wdXBzID0gbmV3IFNldDxQb3B1cEV2ZW50SWQ+KCk7XG4gIHByaXZhdGUgdmljdG9yeSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbmV4dE1vZHVsZVVpZCA9IDE7XG4gIHByaXZhdGUgbmV4dFNodXR0bGVVaWQgPSAxO1xuXG4gIHByaXZhdGUgc3RhdHM6IE1pc3Npb25TdGF0cyA9IHtcbiAgICBtaXNzaW9uRGF5czogMSxcbiAgICBtb2R1bGVzQnVpbHQ6IDAsXG4gICAgbW9kdWxlc1VwZ3JhZGVkOiAwLFxuICAgIHNodXR0bGVzR2FueW1lZGU6IDAsXG4gICAgc2h1dHRsZXNFdXJvcGE6IDAsXG4gICAgc2FtcGxlVXBsb2FkczogMCxcbiAgICBzdG9ybXNTdXJ2aXZlZDogMCxcbiAgICBvdXRhZ2VTZWNvbmRzOiAwLFxuICB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5yZXNldFdvcmxkKCd0aXRsZScpO1xuICB9XG5cbiAgcmVzZXRXb3JsZCh0YXJnZXRTY3JlZW46IFNjcmVlbk1vZGUgPSAncGxheWluZycpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHRhcmdldFNjcmVlbjtcbiAgICB0aGlzLnNpbVRpbWVTZWMgPSAwO1xuICAgIHRoaXMuc3BlZWQgPSAxO1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IGZhbHNlO1xuXG4gICAgdGhpcy5pY2UgPSA5NTtcbiAgICB0aGlzLmJhdHRlcnkgPSA1MjtcbiAgICB0aGlzLnNhbXBsZUJ1ZmZlciA9IDA7XG4gICAgdGhpcy5yZXNlYXJjaCA9IDA7XG4gICAgdGhpcy5pbnRlZ3JpdHkgPSAxMDA7XG5cbiAgICB0aGlzLnBvd2VyT3V0YWdlID0gZmFsc2U7XG4gICAgdGhpcy5sb2NrZG93bkFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3Rvcm1QaGFzZSA9ICdjYWxtJztcbiAgICB0aGlzLnN0b3JtVGltZXJTZWMgPSA1MjtcbiAgICB0aGlzLnN0b3JtQ291bnQgPSAwO1xuXG4gICAgdGhpcy5tb2R1bGVzID0gW107XG4gICAgdGhpcy5zaHV0dGxlcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRCdWlsZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFRpbGUgPSBudWxsO1xuXG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IDA7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgdGhpcy5zZWVuUG9wdXBzLmNsZWFyKCk7XG4gICAgdGhpcy52aWN0b3J5ID0gZmFsc2U7XG4gICAgdGhpcy5uZXh0TW9kdWxlVWlkID0gMTtcbiAgICB0aGlzLm5leHRTaHV0dGxlVWlkID0gMTtcblxuICAgIHRoaXMuc3RhdHMgPSB7XG4gICAgICBtaXNzaW9uRGF5czogMSxcbiAgICAgIG1vZHVsZXNCdWlsdDogMCxcbiAgICAgIG1vZHVsZXNVcGdyYWRlZDogMCxcbiAgICAgIHNodXR0bGVzR2FueW1lZGU6IDAsXG4gICAgICBzaHV0dGxlc0V1cm9wYTogMCxcbiAgICAgIHNhbXBsZVVwbG9hZHM6IDAsXG4gICAgICBzdG9ybXNTdXJ2aXZlZDogMCxcbiAgICAgIG91dGFnZVNlY29uZHM6IDAsXG4gICAgfTtcblxuICAgIC8vIEJ1aWxkIDEweDcgZ3JpZCBhbGlnbmVkIHdpdGggQ2FsbGlzdG8gVmFsaGFsbGEgYXJ0d29ya1xuICAgIHRoaXMudGlsZXMgPSBbXTtcbiAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCBHUklEX1JPV1M7IHJvdysrKSB7XG4gICAgICBmb3IgKGxldCBjb2wgPSAwOyBjb2wgPCBHUklEX0NPTFM7IGNvbCsrKSB7XG4gICAgICAgIGNvbnN0IGtleSA9IGAke2NvbH0sJHtyb3d9YDtcbiAgICAgICAgbGV0IHRlcnJhaW46IFRpbGVUZXJyYWluID0gJ2Jhc2luJztcbiAgICAgICAgaWYgKFBJVF9DT09SRFMuaGFzKGtleSkpIHRlcnJhaW4gPSAncGl0JztcbiAgICAgICAgZWxzZSBpZiAoSUNFX1JJTV9DT09SRFMuaGFzKGtleSkpIHRlcnJhaW4gPSAnaWNlX3JpbSc7XG4gICAgICAgIGVsc2UgaWYgKFJJREdFX0NPT1JEUy5oYXMoa2V5KSkgdGVycmFpbiA9ICdyaWRnZSc7XG4gICAgICAgIHRoaXMudGlsZXMucHVzaCh7IGNvbCwgcm93LCB0ZXJyYWluLCBtb2R1bGVJZDogbnVsbCB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQbGFjZSBzdGFydGluZyBDb21tYW5kIEh1YiBhdCAoNCwgMylcbiAgICB0aGlzLnBsYWNlSW5pdGlhbEh1Yig0LCAzKTtcbiAgICB0aGlzLnJlY29tcHV0ZURlcml2ZWQoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZUluaXRpYWxIdWIoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ2V0VGlsZShjb2wsIHJvdyk7XG4gICAgaWYgKCF0aWxlKSByZXR1cm47XG4gICAgY29uc3QgaWQgPSBgbW9kXyR7dGhpcy5uZXh0TW9kdWxlVWlkKyt9YDtcbiAgICB0aGlzLm1vZHVsZXMucHVzaCh7XG4gICAgICBpZCxcbiAgICAgIHR5cGU6ICdodWInLFxuICAgICAgY29sLFxuICAgICAgcm93LFxuICAgICAgbGV2ZWw6IDEsXG4gICAgICBidWlsdEF0U2VjOiAwLFxuICAgIH0pO1xuICAgIHRpbGUubW9kdWxlSWQgPSBpZDtcbiAgfVxuXG4gIHN0YXJ0TWlzc2lvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5zZWxlY3RlZEJ1aWxkID0gJ3Bvd2VyJztcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5yZXNldFdvcmxkKCdwbGF5aW5nJyk7XG4gICAgICB0aGlzLnNlbGVjdGVkQnVpbGQgPSAncG93ZXInO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBnZXRUaWxlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IEdyaWRUaWxlIHwgdW5kZWZpbmVkIHtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9DT0xTIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfUk9XUykgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICByZXR1cm4gdGhpcy50aWxlc1tyb3cgKiBHUklEX0NPTFMgKyBjb2xdO1xuICB9XG5cbiAgZ2V0TW9kdWxlQnlJZChpZDogc3RyaW5nIHwgbnVsbCk6IFBsYWNlZE1vZHVsZSB8IHVuZGVmaW5lZCB7XG4gICAgaWYgKCFpZCkgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICByZXR1cm4gdGhpcy5tb2R1bGVzLmZpbmQoKG0pID0+IG0uaWQgPT09IGlkKTtcbiAgfVxuXG4gIHNldFNwZWVkKHNwZWVkOiAwIHwgMSB8IDIpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWVkID0gc3BlZWQ7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2VsZWN0Jyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHNldE1vZGFsUGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IHBhdXNlZDtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgc2VsZWN0QnVpbGQodHlwZTogTW9kdWxlVHlwZSB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkQnVpbGQgPSB0aGlzLnNlbGVjdGVkQnVpbGQgPT09IHR5cGUgPyBudWxsIDogdHlwZTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZEJ1aWxkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NlbGVjdCcpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBzZWxlY3RUaWxlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdldFRpbGUoY29sLCByb3cpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuO1xuXG4gICAgLy8gSWYgYSBidWlsZCB0b29sIGlzIGFjdGl2ZSBhbmQgdGlsZSBpcyBlbXB0eSAmIGJ1aWxkYWJsZSwgdHJ5IHBsYWNpbmchXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRCdWlsZCAmJiAhdGlsZS5tb2R1bGVJZCAmJiB0aWxlLnRlcnJhaW4gIT09ICdwaXQnKSB7XG4gICAgICBjb25zdCBvayA9IHRoaXMucGxhY2VNb2R1bGUodGhpcy5zZWxlY3RlZEJ1aWxkLCBjb2wsIHJvdyk7XG4gICAgICBpZiAob2spIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IHsgY29sLCByb3cgfTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzZWxlY3QnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgY2xlYXJTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZEJ1aWxkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IG51bGw7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHBsYWNlTW9kdWxlKHR5cGU6IE1vZHVsZVR5cGUsIGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2ZnID0gTU9EVUxFX0NPTkZJR1NbdHlwZV07XG4gICAgaWYgKCFjZmcgfHwgIWNmZy5idWlsZGFibGUpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdldFRpbGUoY29sLCByb3cpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aWxlLnRlcnJhaW4gPT09ICdwaXQnKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiAnRGVlcCBjcmF0ZXIgcGl0IGNhbm5vdCBzdXBwb3J0IGZvdW5kYXRpb25zLicsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKHRpbGUubW9kdWxlSWQpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdUaWxlIGFscmVhZHkgb2NjdXBpZWQgYnkgYSBtb2R1bGUuJywgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAodGhpcy5pY2UgPCBjZmcuY29zdEljZSkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYE5lZWQgJHtjZmcuY29zdEljZX0gSWNlL0Z1ZWwgdG8gYnVpbGQgJHtjZmcubmFtZX0uYCwgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuaWNlIC09IGNmZy5jb3N0SWNlO1xuICAgIGNvbnN0IGlkID0gYG1vZF8ke3RoaXMubmV4dE1vZHVsZVVpZCsrfWA7XG4gICAgdGhpcy5tb2R1bGVzLnB1c2goe1xuICAgICAgaWQsXG4gICAgICB0eXBlLFxuICAgICAgY29sLFxuICAgICAgcm93LFxuICAgICAgbGV2ZWw6IDEsXG4gICAgICBidWlsdEF0U2VjOiB0aGlzLnNpbVRpbWVTZWMsXG4gICAgfSk7XG4gICAgdGlsZS5tb2R1bGVJZCA9IGlkO1xuICAgIHRoaXMuc3RhdHMubW9kdWxlc0J1aWx0ICs9IDE7XG4gICAgdGhpcy5zZWxlY3RlZFRpbGUgPSB7IGNvbCwgcm93IH07XG5cbiAgICBsZXQgYm9udXNOb3RlID0gJyc7XG4gICAgaWYgKHR5cGUgPT09ICdkcmlsbCcgJiYgdGlsZS50ZXJyYWluID09PSAnaWNlX3JpbScpIHtcbiAgICAgIGJvbnVzTm90ZSA9ICcgKCs1MCUgSUNFIFJJTSEpJztcbiAgICB9IGVsc2UgaWYgKCh0eXBlID09PSAncG93ZXInIHx8IHR5cGUgPT09ICdsYWInKSAmJiB0aWxlLnRlcnJhaW4gPT09ICdyaWRnZScpIHtcbiAgICAgIGJvbnVzTm90ZSA9ICcgKCsyNSUgUklER0UhKSc7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVEZXJpdmVkKCk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnYnVpbGQnKTtcbiAgICB0aGlzLmVtaXQoJ2Zsb2F0VGV4dCcsIHtcbiAgICAgIGNvbCxcbiAgICAgIHJvdyxcbiAgICAgIHRleHQ6IGAke2NmZy5zaG9ydE5hbWV9IEJ1aWx0JHtib251c05vdGV9YCxcbiAgICAgIGNvbG9yOiAnIzRiZTFmZicsXG4gICAgfSk7XG5cbiAgICB0aGlzLmNoZWNrVHV0b3JpYWxQcm9ncmVzcyh0eXBlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgdXBncmFkZU1vZHVsZShtb2R1bGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBtb2QgPSB0aGlzLmdldE1vZHVsZUJ5SWQobW9kdWxlSWQpO1xuICAgIGlmICghbW9kIHx8IG1vZC5sZXZlbCA+PSAyKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2ZnID0gTU9EVUxFX0NPTkZJR1NbbW9kLnR5cGVdO1xuICAgIGlmICh0aGlzLmljZSA8IGNmZy51cGdyYWRlQ29zdEljZSkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogYE5lZWQgJHtjZmcudXBncmFkZUNvc3RJY2V9IEljZS9GdWVsIHRvIHVwZ3JhZGUuYCwgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuaWNlIC09IGNmZy51cGdyYWRlQ29zdEljZTtcbiAgICBtb2QubGV2ZWwgPSAyO1xuICAgIHRoaXMuc3RhdHMubW9kdWxlc1VwZ3JhZGVkICs9IDE7XG4gICAgdGhpcy5yZWNvbXB1dGVEZXJpdmVkKCk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAndXBncmFkZScpO1xuICAgIHRoaXMuZW1pdCgnZmxvYXRUZXh0Jywge1xuICAgICAgY29sOiBtb2QuY29sLFxuICAgICAgcm93OiBtb2Qucm93LFxuICAgICAgdGV4dDogJ1VQR1JBREVEIExWTCAyIScsXG4gICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBkZW1vbGlzaE1vZHVsZShtb2R1bGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBtb2QgPSB0aGlzLmdldE1vZHVsZUJ5SWQobW9kdWxlSWQpO1xuICAgIGlmICghbW9kIHx8IG1vZC50eXBlID09PSAnaHViJykgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgYnVzeSA9IHRoaXMuc2h1dHRsZXMuc29tZSgocykgPT4gcy5wYWRJZCA9PT0gbW9kLmlkKTtcbiAgICBpZiAoYnVzeSkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ0Nhbm5vdCBkaXNtYW50bGUgcGFkIHdoaWxlIGl0cyBzaHV0dGxlIGlzIGluIGZsaWdodC4nLCB0b25lOiAnd2FybicgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgY2ZnID0gTU9EVUxFX0NPTkZJR1NbbW9kLnR5cGVdO1xuICAgIGNvbnN0IHJlZnVuZCA9IE1hdGgucm91bmQoY2ZnLmNvc3RJY2UgKiAwLjUpO1xuICAgIHRoaXMuaWNlICs9IHJlZnVuZDtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5nZXRUaWxlKG1vZC5jb2wsIG1vZC5yb3cpO1xuICAgIGlmICh0aWxlKSB0aWxlLm1vZHVsZUlkID0gbnVsbDtcbiAgICB0aGlzLm1vZHVsZXMgPSB0aGlzLm1vZHVsZXMuZmlsdGVyKChtKSA9PiBtLmlkICE9PSBtb2QuaWQpO1xuICAgIHRoaXMucmVjb21wdXRlRGVyaXZlZCgpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NlbGVjdCcpO1xuICAgIHRoaXMuZW1pdCgnZmxvYXRUZXh0Jywge1xuICAgICAgY29sOiBtb2QuY29sLFxuICAgICAgcm93OiBtb2Qucm93LFxuICAgICAgdGV4dDogYCske3JlZnVuZH0gSWNlIFNhbHZhZ2VkYCxcbiAgICAgIGNvbG9yOiAnIzk0ZDJmZicsXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHRvZ2dsZUxvY2tkb3duKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5sb2NrZG93bkFjdGl2ZSA9ICF0aGlzLmxvY2tkb3duQWN0aXZlO1xuICAgIHRoaXMucmVjb21wdXRlRGVyaXZlZCgpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NlbGVjdCcpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICB0ZXh0OiB0aGlzLmxvY2tkb3duQWN0aXZlXG4gICAgICAgID8gJ1JhZGlhdGlvbiBTaGVsdGVyIExvY2tkb3duIEFDVElWRSBcdTIwMTQgZXh0cmEgYmF0dGVyeSBkcmF3IGVuZ2FnZWQuJ1xuICAgICAgICA6ICdSYWRpYXRpb24gU2hlbHRlciBMb2NrZG93biBkaXNlbmdhZ2VkIFx1MjAxNCBub3JtYWwgcG93ZXIgbW9kZS4nLFxuICAgICAgdG9uZTogdGhpcy5sb2NrZG93bkFjdGl2ZSA/ICdpbmZvJyA6ICdnb29kJyxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgbGF1bmNoU2h1dHRsZShkZXN0aW5hdGlvbjogU2h1dHRsZURlc3RpbmF0aW9uSWQsIHByZWZlcnJlZFBhZElkPzogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkZXN0Q2ZnID0gU0hVVFRMRV9ERVNUSU5BVElPTlNbZGVzdGluYXRpb25dO1xuICAgIGlmICghZGVzdENmZykgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgcGFkcyA9IHRoaXMubW9kdWxlcy5maWx0ZXIoKG0pID0+IG0udHlwZSA9PT0gJ3BhZCcpO1xuICAgIGlmIChwYWRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHsgdGV4dDogJ0J1aWxkIGEgU2h1dHRsZSBQYWQgZmlyc3QgdG8gbGF1bmNoIG9yYml0YWwgbWlzc2lvbnMhJywgdG9uZTogJ3dhcm4nIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGJ1c3lQYWRJZHMgPSBuZXcgU2V0KHRoaXMuc2h1dHRsZXMubWFwKChzKSA9PiBzLnBhZElkKSk7XG4gICAgbGV0IHBhZCA9IHByZWZlcnJlZFBhZElkID8gcGFkcy5maW5kKChwKSA9PiBwLmlkID09PSBwcmVmZXJyZWRQYWRJZCAmJiAhYnVzeVBhZElkcy5oYXMocC5pZCkpIDogdW5kZWZpbmVkO1xuICAgIGlmICghcGFkKSB7XG4gICAgICBwYWQgPSBwYWRzLmZpbmQoKHApID0+ICFidXN5UGFkSWRzLmhhcyhwLmlkKSk7XG4gICAgfVxuICAgIGlmICghcGFkKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiAnQWxsIFNodXR0bGUgUGFkcyBoYXZlIHNodXR0bGVzIGN1cnJlbnRseSBpbiB0cmFuc2l0IScsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKHRoaXMucG93ZXJPdXRhZ2UpIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdQb3dlciBPdXRhZ2UhIFJlc3RvcmUgYmF0dGVyeSBhYm92ZSAxMCUgYmVmb3JlIGxhdW5jaC4nLCB0b25lOiAnYWxlcnQnIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAodGhpcy5pY2UgPCBkZXN0Q2ZnLmZ1ZWxDb3N0SWNlKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB0ZXh0OiBgTmVlZCAke2Rlc3RDZmcuZnVlbENvc3RJY2V9IEljZS9GdWVsIGZvciAke2Rlc3RDZmcubmFtZX0gXHUwMzk0diBidXJuLmAsIHRvbmU6ICd3YXJuJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmljZSAtPSBkZXN0Q2ZnLmZ1ZWxDb3N0SWNlO1xuICAgIGNvbnN0IGR1cmF0aW9uTXVsdCA9IHBhZC5sZXZlbCA9PT0gMiA/IDAuNzUgOiAxLjA7XG4gICAgY29uc3Qgc2h1dHRsZTogQWN0aXZlU2h1dHRsZSA9IHtcbiAgICAgIGlkOiBgc2hfJHt0aGlzLm5leHRTaHV0dGxlVWlkKyt9YCxcbiAgICAgIHBhZElkOiBwYWQuaWQsXG4gICAgICBwYWRDb2w6IHBhZC5jb2wsXG4gICAgICBwYWRSb3c6IHBhZC5yb3csXG4gICAgICBkZXN0aW5hdGlvbixcbiAgICAgIGVsYXBzZWRTZWM6IDAsXG4gICAgICBkdXJhdGlvblNlYzogTWF0aC5yb3VuZChkZXN0Q2ZnLmR1cmF0aW9uU2VjICogZHVyYXRpb25NdWx0KSxcbiAgICAgIHBoYXNlOiAnb3V0Ym91bmQnLFxuICAgIH07XG4gICAgdGhpcy5zaHV0dGxlcy5wdXNoKHNodXR0bGUpO1xuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAnbGF1bmNoJyk7XG4gICAgdGhpcy5lbWl0KCdzaHV0dGxlTGF1bmNoJywgeyBzaHV0dGxlIH0pO1xuICAgIHRoaXMuZW1pdCgnZmxvYXRUZXh0Jywge1xuICAgICAgY29sOiBwYWQuY29sLFxuICAgICAgcm93OiBwYWQucm93LFxuICAgICAgdGV4dDogYExBVU5DSCAtPiAke2Rlc3RDZmcubmFtZS50b1VwcGVyQ2FzZSgpfWAsXG4gICAgICBjb2xvcjogJyM0YmUxZmYnLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gMykge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogJ09uYm9hcmRpbmcgQ29tcGxldGUhIFJlYWNoIDEwMCUgUmVzZWFyY2ggUmVhZGluZXNzIHRvIGNvbXBsZXRlIHRoZSBtaXNzaW9uLicsXG4gICAgICAgIHRvbmU6ICdnb29kJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChkZXN0aW5hdGlvbiA9PT0gJ2V1cm9wYScpIHtcbiAgICAgIHRoaXMudHJpZ2dlclBvcHVwT25jZSgnZmlyc3RfZXVyb3BhX2xhdW5jaCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyaWdnZXJQb3B1cE9uY2UoJ2ZpcnN0X3NodXR0bGVfbGF1bmNoJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHNraXBUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2VsZWN0Jyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIGRpc21pc3NQb3B1cCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlUG9wdXApIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gbnVsbDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzZWxlY3QnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgdHJpZ2dlclN0b3JtTm93KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zdG9ybVBoYXNlID0gJ3dhcm5pbmcnO1xuICAgIHRoaXMuc3Rvcm1UaW1lclNlYyA9IFNUT1JNX1dBUk5JTkdfU0VDO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3N0b3JtX3dhcm4nKTtcbiAgICB0aGlzLnRyaWdnZXJQb3B1cE9uY2UoJ2ZpcnN0X3N0b3JtX3dhcm5pbmcnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUG9wdXBPbmNlKGlkOiBQb3B1cEV2ZW50SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuUG9wdXBzLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Qb3B1cHMuYWRkKGlkKTtcbiAgICB0aGlzLmFjdGl2ZVBvcHVwID0gaWQ7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVHV0b3JpYWxQcm9ncmVzcyhidWlsdFR5cGU6IE1vZHVsZVR5cGUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxBY3RpdmUpIHJldHVybjtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBJbmRleF07XG4gICAgaWYgKCFzdGVwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSAwICYmIGJ1aWx0VHlwZSA9PT0gJ3Bvd2VyJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IDE7XG4gICAgICB0aGlzLnNlbGVjdGVkQnVpbGQgPSAnZHJpbGwnO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gMSAmJiBidWlsdFR5cGUgPT09ICdkcmlsbCcpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAyO1xuICAgICAgdGhpcy5zZWxlY3RlZEJ1aWxkID0gJ2xhYic7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSAyICYmIGJ1aWx0VHlwZSA9PT0gJ2xhYicpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAzO1xuICAgICAgdGhpcy5zZWxlY3RlZEJ1aWxkID0gJ3BhZCc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSAzICYmIGJ1aWx0VHlwZSA9PT0gJ3BhZCcpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRCdWlsZCA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVEZXJpdmVkKCk6IHZvaWQge1xuICAgIGxldCBnZW4gPSAwO1xuICAgIGxldCB1c2UgPSAwO1xuICAgIGxldCBjYXAgPSAwO1xuICAgIGxldCBzaGllbGQgPSAwO1xuXG4gICAgZm9yIChjb25zdCBtb2Qgb2YgdGhpcy5tb2R1bGVzKSB7XG4gICAgICBjb25zdCBjZmcgPSBNT0RVTEVfQ09ORklHU1ttb2QudHlwZV07XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5nZXRUaWxlKG1vZC5jb2wsIG1vZC5yb3cpO1xuICAgICAgY29uc3QgbHZsTXVsdCA9IG1vZC5sZXZlbCA9PT0gMiA/IDEuNiA6IDEuMDtcblxuICAgICAgbGV0IHBHZW4gPSBjZmcucG93ZXJHZW4gKiBsdmxNdWx0O1xuICAgICAgaWYgKG1vZC50eXBlID09PSAncG93ZXInICYmIHRpbGU/LnRlcnJhaW4gPT09ICdyaWRnZScpIHtcbiAgICAgICAgcEdlbiAqPSAxLjI1O1xuICAgICAgfVxuICAgICAgZ2VuICs9IHBHZW47XG4gICAgICB1c2UgKz0gY2ZnLnBvd2VyVXNlICogKG1vZC5sZXZlbCA9PT0gMiA/IDEuMjUgOiAxLjApO1xuICAgICAgY2FwICs9IGNmZy5iYXR0ZXJ5Q2FwICogbHZsTXVsdDtcbiAgICAgIHNoaWVsZCArPSBjZmcuc2hpZWxkUmF0aW5nICogbHZsTXVsdDtcbiAgICB9XG5cbiAgICAvLyBMb2NrZG93biBwb3dlciBkcmF3IGlzIHJlZHVjZWQgYnkgUmFkaWF0aW9uIFNoZWx0ZXJzXG4gICAgaWYgKHRoaXMubG9ja2Rvd25BY3RpdmUpIHtcbiAgICAgIGNvbnN0IHNoZWx0ZXJDb3VudCA9IHRoaXMubW9kdWxlc1xuICAgICAgICAuZmlsdGVyKChtKSA9PiBtLnR5cGUgPT09ICdzaGVsdGVyJylcbiAgICAgICAgLnJlZHVjZSgoYWNjLCBtKSA9PiBhY2MgKyAobS5sZXZlbCA9PT0gMiA/IDEuNSA6IDEpLCAwKTtcbiAgICAgIGNvbnN0IGxvY2tkb3duRHJhdyA9IE1hdGgubWF4KDMuNSwgOS41IC0gc2hlbHRlckNvdW50ICogMi4yKTtcbiAgICAgIHVzZSArPSBsb2NrZG93bkRyYXc7XG4gICAgfVxuXG4gICAgdGhpcy5wb3dlckdlbiA9IE1hdGgucm91bmQoZ2VuICogMTApIC8gMTA7XG4gICAgdGhpcy5wb3dlclVzZSA9IE1hdGgucm91bmQodXNlICogMTApIC8gMTA7XG4gICAgdGhpcy5uZXRQb3dlciA9IE1hdGgucm91bmQoKHRoaXMucG93ZXJHZW4gLSB0aGlzLnBvd2VyVXNlKSAqIDEwKSAvIDEwO1xuICAgIHRoaXMubWF4QmF0dGVyeSA9IE1hdGgucm91bmQoY2FwKTtcbiAgICB0aGlzLmJhdHRlcnkgPSBNYXRoLm1pbih0aGlzLmJhdHRlcnksIHRoaXMubWF4QmF0dGVyeSk7XG4gICAgdGhpcy5zaGllbGRSYXRpbmcgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc2hpZWxkKSk7XG4gIH1cblxuICBzdGVwKHJhd0R0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNwZWVkID09PSAwIHx8IHRoaXMucGF1c2VkQnlNb2RhbCB8fCB0aGlzLmFjdGl2ZVBvcHVwICE9PSBudWxsKSByZXR1cm47XG5cbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHJhd0R0LCAwLjI1KSAqIHRoaXMuc3BlZWQ7XG4gICAgaWYgKGR0IDw9IDApIHJldHVybjtcblxuICAgIHRoaXMuc2ltVGltZVNlYyArPSBkdDtcbiAgICB0aGlzLnN0YXRzLm1pc3Npb25EYXlzID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLnNpbVRpbWVTZWMgLyA1KSArIDEpO1xuICAgIHRoaXMucmVjb21wdXRlRGVyaXZlZCgpO1xuXG4gICAgLy8gMS4gQmF0dGVyeSAmIFBvd2VyIE91dGFnZVxuICAgIHRoaXMuYmF0dGVyeSA9IE1hdGgubWF4KDAsIE1hdGgubWluKHRoaXMubWF4QmF0dGVyeSwgdGhpcy5iYXR0ZXJ5ICsgdGhpcy5uZXRQb3dlciAqIGR0KSk7XG4gICAgaWYgKHRoaXMuYmF0dGVyeSA8PSAwLjAxICYmICF0aGlzLnBvd2VyT3V0YWdlKSB7XG4gICAgICB0aGlzLnBvd2VyT3V0YWdlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3Bvd2VyX2xvdycpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogJ1BPV0VSIE9VVEFHRSEgUmVzZWFyY2ggcGF1c2VkIHVudGlsIEJhdHRlcnkgcmVjb3ZlcnMgYWJvdmUgMTAlLicsXG4gICAgICAgIHRvbmU6ICdhbGVydCcsXG4gICAgICB9KTtcbiAgICAgIHRoaXMudHJpZ2dlclBvcHVwT25jZSgnZmlyc3RfcG93ZXJfb3V0YWdlJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBvd2VyT3V0YWdlICYmIHRoaXMuYmF0dGVyeSA+PSB0aGlzLm1heEJhdHRlcnkgKiAwLjEgJiYgdGhpcy5uZXRQb3dlciA+IDApIHtcbiAgICAgIHRoaXMucG93ZXJPdXRhZ2UgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7IHRleHQ6ICdQb3dlciByZXN0b3JlZCEgU2NpZW5jZSBsYWJzICYgdXBsb2FkcyByZXN1bWVkLicsIHRvbmU6ICdnb29kJyB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wb3dlck91dGFnZSkge1xuICAgICAgdGhpcy5zdGF0cy5vdXRhZ2VTZWNvbmRzICs9IGR0O1xuICAgIH1cblxuICAgIC8vIDIuIFNvbGFyIFBhcnRpY2xlIFN0b3JtIGN5Y2xlIChwYXVzZSBjb3VudGRvd24gZHVyaW5nIGVhcmx5IHR1dG9yaWFsIHN0ZXBzIDAtMSlcbiAgICBjb25zdCBzdG9ybUFsbG93ZWQgPSAhdGhpcy50dXRvcmlhbEFjdGl2ZSB8fCB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID49IDI7XG4gICAgaWYgKHN0b3JtQWxsb3dlZCkge1xuICAgICAgdGhpcy5zdG9ybVRpbWVyU2VjIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3Rvcm1QaGFzZSA9PT0gJ2NhbG0nICYmIHRoaXMuc3Rvcm1UaW1lclNlYyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Rvcm1QaGFzZSA9ICd3YXJuaW5nJztcbiAgICAgICAgdGhpcy5zdG9ybVRpbWVyU2VjID0gU1RPUk1fV0FSTklOR19TRUM7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3N0b3JtX3dhcm4nKTtcbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgICB0ZXh0OiAnU09MQVIgUEFSVElDTEUgU1RPUk0gaW4gMTBzISBQcmVwYXJlIGJhdHRlcmllcyAmIFJhZGlhdGlvbiBMb2NrZG93bi4nLFxuICAgICAgICAgIHRvbmU6ICd3YXJuJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMudHJpZ2dlclBvcHVwT25jZSgnZmlyc3Rfc3Rvcm1fd2FybmluZycpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0b3JtUGhhc2UgPT09ICd3YXJuaW5nJyAmJiB0aGlzLnN0b3JtVGltZXJTZWMgPD0gMCkge1xuICAgICAgICB0aGlzLnN0b3JtUGhhc2UgPSAnc3Rvcm0nO1xuICAgICAgICB0aGlzLnN0b3JtVGltZXJTZWMgPSBTVE9STV9EVVJBVElPTl9TRUM7XG4gICAgICAgIHRoaXMuc3Rvcm1Db3VudCArPSAxO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdzdG9ybV93YXJuJyk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgdGV4dDogdGhpcy5sb2NrZG93bkFjdGl2ZVxuICAgICAgICAgICAgPyAnU29sYXIgUGFydGljbGUgU3Rvcm0gaGl0dGluZyEgTG9ja2Rvd24gc2hpZWxkcyBob2xkaW5nIHN0cm9uZy4nXG4gICAgICAgICAgICA6ICdTb2xhciBQYXJ0aWNsZSBTdG9ybSBoaXR0aW5nISBBY3RpdmF0ZSBSYWRpYXRpb24gTG9ja2Rvd24gdG8gcHJvdGVjdCBvdXRwb3N0IScsXG4gICAgICAgICAgdG9uZTogdGhpcy5sb2NrZG93bkFjdGl2ZSA/ICdpbmZvJyA6ICdhbGVydCcsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0b3JtUGhhc2UgPT09ICdzdG9ybScgJiYgdGhpcy5zdG9ybVRpbWVyU2VjIDw9IDApIHtcbiAgICAgICAgdGhpcy5zdG9ybVBoYXNlID0gJ2NhbG0nO1xuICAgICAgICB0aGlzLnN0b3JtVGltZXJTZWMgPSBTVE9STV9JTlRFUlZBTF9TRUM7XG4gICAgICAgIHRoaXMuc3RhdHMuc3Rvcm1zU3Vydml2ZWQgKz0gMTtcbiAgICAgICAgaWYgKHRoaXMubG9ja2Rvd25BY3RpdmUpIHtcbiAgICAgICAgICB0aGlzLmxvY2tkb3duQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5yZWNvbXB1dGVEZXJpdmVkKCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgICB0ZXh0OiAnU29sYXIgUGFydGljbGUgU3Rvcm0gY2xlYXJlZCEgTG9ja2Rvd24gYXV0b21hdGljYWxseSBkaXNlbmdhZ2VkLicsXG4gICAgICAgICAgdG9uZTogJ2dvb2QnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBTdG9ybSBpbXBhY3Qgb24gSW50ZWdyaXR5XG4gICAgaWYgKHRoaXMuc3Rvcm1QaGFzZSA9PT0gJ3N0b3JtJykge1xuICAgICAgaWYgKHRoaXMubG9ja2Rvd25BY3RpdmUgJiYgIXRoaXMucG93ZXJPdXRhZ2UpIHtcbiAgICAgICAgLy8gU2hpZWxkZWQgZHVyaW5nIGFjdGl2ZSBsb2NrZG93blxuICAgICAgICBjb25zdCBsZWFrID0gTWF0aC5tYXgoMCwgKDQwIC0gdGhpcy5zaGllbGRSYXRpbmcpICogMC4wMTIpO1xuICAgICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWF4KDI1LCB0aGlzLmludGVncml0eSAtIGxlYWsgKiBkdCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBVbnNoaWVsZGVkIHN0b3JtIGV4cG9zdXJlIGRyYWlucyBpbnRlZ3JpdHkgJiBzbG93cyB3b3JrXG4gICAgICAgIGNvbnN0IGRhbWFnZSA9IE1hdGgubWF4KDAuNCwgMi4yIC0gdGhpcy5zaGllbGRSYXRpbmcgKiAwLjAxNSk7XG4gICAgICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMjAsIHRoaXMuaW50ZWdyaXR5IC0gZGFtYWdlICogZHQpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIXRoaXMucG93ZXJPdXRhZ2UgJiYgdGhpcy5pbnRlZ3JpdHkgPCAxMDApIHtcbiAgICAgIC8vIEdyYWR1YWwgYXV0b21hdGVkIGh1bGwgc2VsZi1yZXBhaXIgaW4gY2FsbSB3ZWF0aGVyXG4gICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5pbnRlZ3JpdHkgKyAwLjggKiBkdCk7XG4gICAgfVxuXG4gICAgLy8gNC4gUmVzb3VyY2UgUHJvZHVjdGlvbiAoSWNlL0Z1ZWwgJiBJY2UgQ29yZSBTYW1wbGVzKVxuICAgIGNvbnN0IHN0b3JtRWZmaWNpZW5jeSA9IHRoaXMuc3Rvcm1QaGFzZSA9PT0gJ3N0b3JtJyAmJiAhdGhpcy5sb2NrZG93bkFjdGl2ZSA/IDAuNTUgOiAxLjA7XG4gICAgY29uc3QgcG93ZXJFZmZpY2llbmN5ID0gdGhpcy5wb3dlck91dGFnZSA/IDAuMjUgOiAxLjA7XG5cbiAgICBsZXQgaWNlR2FpbiA9IDA7XG4gICAgbGV0IHNhbXBsZUdhaW4gPSAwO1xuICAgIGxldCBsYWJTcGVlZCA9IDA7XG4gICAgbGV0IHByaW1hcnlMYWI6IFBsYWNlZE1vZHVsZSB8IG51bGwgPSBudWxsO1xuXG4gICAgZm9yIChjb25zdCBtb2Qgb2YgdGhpcy5tb2R1bGVzKSB7XG4gICAgICBjb25zdCBjZmcgPSBNT0RVTEVfQ09ORklHU1ttb2QudHlwZV07XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5nZXRUaWxlKG1vZC5jb2wsIG1vZC5yb3cpO1xuICAgICAgY29uc3QgbHZsTXVsdCA9IG1vZC5sZXZlbCA9PT0gMiA/IDEuNiA6IDEuMDtcblxuICAgICAgaWYgKGNmZy5pY2VSYXRlID4gMCkge1xuICAgICAgICBjb25zdCByaW1NdWx0ID0gbW9kLnR5cGUgPT09ICdkcmlsbCcgJiYgdGlsZT8udGVycmFpbiA9PT0gJ2ljZV9yaW0nID8gMS41IDogMS4wO1xuICAgICAgICBpY2VHYWluICs9IGNmZy5pY2VSYXRlICogbHZsTXVsdCAqIHJpbU11bHQgKiBzdG9ybUVmZmljaWVuY3kgKiBwb3dlckVmZmljaWVuY3k7XG4gICAgICB9XG4gICAgICBpZiAoY2ZnLnNhbXBsZVJhdGUgPiAwKSB7XG4gICAgICAgIGNvbnN0IHJpbU11bHQgPSBtb2QudHlwZSA9PT0gJ2RyaWxsJyAmJiB0aWxlPy50ZXJyYWluID09PSAnaWNlX3JpbScgPyAxLjUgOiAxLjA7XG4gICAgICAgIHNhbXBsZUdhaW4gKz0gY2ZnLnNhbXBsZVJhdGUgKiBsdmxNdWx0ICogcmltTXVsdCAqIHN0b3JtRWZmaWNpZW5jeSAqIHBvd2VyRWZmaWNpZW5jeTtcbiAgICAgIH1cbiAgICAgIGlmIChjZmcubGFiVXBsb2FkU3BlZWQgPiAwKSB7XG4gICAgICAgIGNvbnN0IHJpZGdlTXVsdCA9IHRpbGU/LnRlcnJhaW4gPT09ICdyaWRnZScgPyAxLjI1IDogMS4wO1xuICAgICAgICBsYWJTcGVlZCArPSBjZmcubGFiVXBsb2FkU3BlZWQgKiBsdmxNdWx0ICogcmlkZ2VNdWx0O1xuICAgICAgICBpZiAoIXByaW1hcnlMYWIpIHByaW1hcnlMYWIgPSBtb2Q7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5pY2UgPSBNYXRoLm1pbig5OTksIHRoaXMuaWNlICsgaWNlR2FpbiAqIGR0KTtcblxuICAgIC8vIDUuIFNhbXBsZSBBbmFseXNpcyBCb251cyBVcGxvYWQgKFBhdXNlcyBkdXJpbmcgUG93ZXIgT3V0YWdlISlcbiAgICBpZiAoIXRoaXMucG93ZXJPdXRhZ2UpIHtcbiAgICAgIGlmIChsYWJTcGVlZCA+IDApIHtcbiAgICAgICAgLy8gTGFiIHByb2Nlc3NlcyBjb2xsZWN0ZWQgc2FtcGxlcyArIGJhc2VsaW5lIHRlbGVtZXRyeSBhbmFseXNpc1xuICAgICAgICBjb25zdCBhbmFseXNpc1JhdGUgPSAoc2FtcGxlR2FpbiAqIDEuNDUgKyBsYWJTcGVlZCAqIDAuNzIpICogc3Rvcm1FZmZpY2llbmN5O1xuICAgICAgICB0aGlzLnNhbXBsZUJ1ZmZlciArPSBhbmFseXNpc1JhdGUgKiBkdDtcblxuICAgICAgICAvLyBHZW50bGUgY29udGludW91cyBiYXNlbGluZSByZXNlYXJjaCB3aGlsZSBsYWIgaXMgcG93ZXJlZFxuICAgICAgICB0aGlzLnJlc2VhcmNoID0gTWF0aC5taW4oMTAwLCB0aGlzLnJlc2VhcmNoICsgMC4xNCAqIGR0KTtcblxuICAgICAgICBpZiAodGhpcy5zYW1wbGVCdWZmZXIgPj0gMTAwICYmIHByaW1hcnlMYWIpIHtcbiAgICAgICAgICB0aGlzLnNhbXBsZUJ1ZmZlciAtPSAxMDA7XG4gICAgICAgICAgY29uc3QgdXBsb2FkQm9udXMgPSA4O1xuICAgICAgICAgIHRoaXMucmVzZWFyY2ggPSBNYXRoLm1pbigxMDAsIHRoaXMucmVzZWFyY2ggKyB1cGxvYWRCb251cyk7XG4gICAgICAgICAgdGhpcy5zdGF0cy5zYW1wbGVVcGxvYWRzICs9IDE7XG4gICAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAndXBsb2FkJyk7XG4gICAgICAgICAgdGhpcy5lbWl0KCd1cGxvYWRCZWFtJywge1xuICAgICAgICAgICAgY29sOiBwcmltYXJ5TGFiLmNvbCxcbiAgICAgICAgICAgIHJvdzogcHJpbWFyeUxhYi5yb3csXG4gICAgICAgICAgICBib251czogdXBsb2FkQm9udXMsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdmbG9hdFRleHQnLCB7XG4gICAgICAgICAgICBjb2w6IHByaW1hcnlMYWIuY29sLFxuICAgICAgICAgICAgcm93OiBwcmltYXJ5TGFiLnJvdyxcbiAgICAgICAgICAgIHRleHQ6IGArJHt1cGxvYWRCb251c30lIFNBTVBMRSBVUExPQUQhYCxcbiAgICAgICAgICAgIGNvbG9yOiAnIzZiZjE3OCcsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyUG9wdXBPbmNlKCdmaXJzdF9zYW1wbGVfdXBsb2FkJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFdpdGhvdXQgYSBsYWIgZGlzaCwgc2FtcGxlcyBhY2N1bXVsYXRlIHVwIHRvIDg1JSB3YWl0aW5nIGZvciBhbmFseXNpc1xuICAgICAgICB0aGlzLnNhbXBsZUJ1ZmZlciA9IE1hdGgubWluKDg1LCB0aGlzLnNhbXBsZUJ1ZmZlciArIHNhbXBsZUdhaW4gKiBkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gQWN0aXZlIE9yYml0YWwgU2h1dHRsZXNcbiAgICBjb25zdCBmaW5pc2hlZDogQWN0aXZlU2h1dHRsZVtdID0gW107XG4gICAgZm9yIChjb25zdCBzaCBvZiB0aGlzLnNodXR0bGVzKSB7XG4gICAgICBzaC5lbGFwc2VkU2VjICs9IGR0O1xuICAgICAgY29uc3QgZnJhYyA9IHNoLmVsYXBzZWRTZWMgLyBzaC5kdXJhdGlvblNlYztcbiAgICAgIGlmIChmcmFjIDwgMC40Mikgc2gucGhhc2UgPSAnb3V0Ym91bmQnO1xuICAgICAgZWxzZSBpZiAoZnJhYyA8IDAuNTgpIHNoLnBoYXNlID0gJ2NvbGxlY3RpbmcnO1xuICAgICAgZWxzZSBzaC5waGFzZSA9ICdyZXR1cm5pbmcnO1xuXG4gICAgICBpZiAoc2guZWxhcHNlZFNlYyA+PSBzaC5kdXJhdGlvblNlYykge1xuICAgICAgICBmaW5pc2hlZC5wdXNoKHNoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHNoIG9mIGZpbmlzaGVkKSB7XG4gICAgICB0aGlzLnNodXR0bGVzID0gdGhpcy5zaHV0dGxlcy5maWx0ZXIoKHMpID0+IHMuaWQgIT09IHNoLmlkKTtcbiAgICAgIGNvbnN0IGRlc3RDZmcgPSBTSFVUVExFX0RFU1RJTkFUSU9OU1tzaC5kZXN0aW5hdGlvbl07XG4gICAgICBpZiAoc2guZGVzdGluYXRpb24gPT09ICdnYW55bWVkZScpIHRoaXMuc3RhdHMuc2h1dHRsZXNHYW55bWVkZSArPSAxO1xuICAgICAgZWxzZSB0aGlzLnN0YXRzLnNodXR0bGVzRXVyb3BhICs9IDE7XG5cbiAgICAgIGNvbnN0IHJlc2VhcmNoR2FpbiA9IHRoaXMucG93ZXJPdXRhZ2UgPyBNYXRoLnJvdW5kKGRlc3RDZmcucmVzZWFyY2hSZXdhcmQgKiAwLjUpIDogZGVzdENmZy5yZXNlYXJjaFJld2FyZDtcbiAgICAgIHRoaXMucmVzZWFyY2ggPSBNYXRoLm1pbigxMDAsIHRoaXMucmVzZWFyY2ggKyByZXNlYXJjaEdhaW4pO1xuICAgICAgdGhpcy5zYW1wbGVCdWZmZXIgPSBNYXRoLm1pbig5OSwgdGhpcy5zYW1wbGVCdWZmZXIgKyBkZXN0Q2ZnLnNhbXBsZVJld2FyZCk7XG5cbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3VwbG9hZCcpO1xuICAgICAgdGhpcy5lbWl0KCdzaHV0dGxlUmV0dXJuJywge1xuICAgICAgICBzaHV0dGxlOiBzaCxcbiAgICAgICAgcmVzZWFyY2hHYWluLFxuICAgICAgICBzYW1wbGVHYWluOiBkZXN0Q2ZnLnNhbXBsZVJld2FyZCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0KCdmbG9hdFRleHQnLCB7XG4gICAgICAgIGNvbDogc2gucGFkQ29sLFxuICAgICAgICByb3c6IHNoLnBhZFJvdyxcbiAgICAgICAgdGV4dDogYCske3Jlc2VhcmNoR2Fpbn0lICR7ZGVzdENmZy5uYW1lLnRvVXBwZXJDYXNlKCl9IERBVEEhYCxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogYCR7ZGVzdENmZy5uYW1lfSBzaHV0dGxlIHJldHVybmVkISArJHtyZXNlYXJjaEdhaW59JSBSZXNlYXJjaCAmICske2Rlc3RDZmcuc2FtcGxlUmV3YXJkfSBJY2UgU2FtcGxlcy5gLFxuICAgICAgICB0b25lOiAnZ29vZCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA3LiBWaWN0b3J5IGNoZWNrXG4gICAgaWYgKHRoaXMucmVzZWFyY2ggPj0gMTAwICYmICF0aGlzLnZpY3RvcnkpIHtcbiAgICAgIHRoaXMucmVzZWFyY2ggPSAxMDA7XG4gICAgICB0aGlzLnZpY3RvcnkgPSB0cnVlO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndmljdG9yeScpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2ltVGltZVNlYzogdGhpcy5zaW1UaW1lU2VjLFxuICAgICAgbWlzc2lvbkRheXM6IHRoaXMuc3RhdHMubWlzc2lvbkRheXMsXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIHBhdXNlZEJ5TW9kYWw6IHRoaXMucGF1c2VkQnlNb2RhbCxcbiAgICAgIGljZTogdGhpcy5pY2UsXG4gICAgICBiYXR0ZXJ5OiB0aGlzLmJhdHRlcnksXG4gICAgICBtYXhCYXR0ZXJ5OiB0aGlzLm1heEJhdHRlcnksXG4gICAgICBwb3dlckdlbjogdGhpcy5wb3dlckdlbixcbiAgICAgIHBvd2VyVXNlOiB0aGlzLnBvd2VyVXNlLFxuICAgICAgbmV0UG93ZXI6IHRoaXMubmV0UG93ZXIsXG4gICAgICBzYW1wbGVCdWZmZXI6IHRoaXMuc2FtcGxlQnVmZmVyLFxuICAgICAgcmVzZWFyY2g6IHRoaXMucmVzZWFyY2gsXG4gICAgICBpbnRlZ3JpdHk6IHRoaXMuaW50ZWdyaXR5LFxuICAgICAgc2hpZWxkUmF0aW5nOiB0aGlzLnNoaWVsZFJhdGluZyxcbiAgICAgIHBvd2VyT3V0YWdlOiB0aGlzLnBvd2VyT3V0YWdlLFxuICAgICAgbG9ja2Rvd25BY3RpdmU6IHRoaXMubG9ja2Rvd25BY3RpdmUsXG4gICAgICBzdG9ybVBoYXNlOiB0aGlzLnN0b3JtUGhhc2UsXG4gICAgICBzdG9ybVRpbWVyU2VjOiB0aGlzLnN0b3JtVGltZXJTZWMsXG4gICAgICBzdG9ybUNvdW50OiB0aGlzLnN0b3JtQ291bnQsXG4gICAgICBjb2xzOiBHUklEX0NPTFMsXG4gICAgICByb3dzOiBHUklEX1JPV1MsXG4gICAgICB0aWxlczogdGhpcy50aWxlcyxcbiAgICAgIG1vZHVsZXM6IHRoaXMubW9kdWxlcyxcbiAgICAgIHNodXR0bGVzOiB0aGlzLnNodXR0bGVzLFxuICAgICAgc2VsZWN0ZWRCdWlsZDogdGhpcy5zZWxlY3RlZEJ1aWxkLFxuICAgICAgc2VsZWN0ZWRUaWxlOiB0aGlzLnNlbGVjdGVkVGlsZSxcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiB0aGlzLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgdHV0b3JpYWxTdGVwSW5kZXg6IHRoaXMudHV0b3JpYWxTdGVwSW5kZXgsXG4gICAgICBhY3RpdmVQb3B1cDogdGhpcy5hY3RpdmVQb3B1cCxcbiAgICAgIHN0YXRzOiB7IC4uLnRoaXMuc3RhdHMgfSxcbiAgICAgIHZpY3Rvcnk6IHRoaXMudmljdG9yeSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBHTE9TU0FSWV9FTlRSSUVTLFxuICBNT0RVTEVfQ09ORklHUyxcbiAgTU9EVUxFX09SREVSLFxuICBQT1BVUF9FWFBMQU5BVElPTlMsXG4gIFNIVVRUTEVfREVTVElOQVRJT05TLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IE91dHBvc3RTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHR5cGUgeyBHYW1lU25hcHNob3QsIE1vZHVsZVR5cGUsIFNodXR0bGVEZXN0aW5hdGlvbklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIVURDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IE91dHBvc3RTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgb3JiaXRhbERyYXdlck9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UG9wdXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFNjcmVlbjogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdG9ybUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdG9ybS1iYW5uZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvdXRhZ2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3V0YWdlLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdG9yQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItY2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ1aWxkRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWlsZC1kb2NrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3JiaXRhbFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yYml0YWwtcGFuZWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvcmJpdGFsU3ZnU2h1dHRsZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JiaXRhbC1zaHV0dGxlcy1sYXllcicpIGFzIHVua25vd24gYXMgU1ZHR0VsZW1lbnQ7XG4gIHByaXZhdGUgc2h1dHRsZUxpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3RpdmUtc2h1dHRsZXMtbGlzdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvcHVwTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wdXAtbW9kYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b2FzdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIC8vIFJlc291cmNlIHJlYWRvdXQgZWxlbWVudHNcbiAgcHJpdmF0ZSB2YWxQb3dlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcG93ZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxCYXR0ZXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1iYXR0ZXJ5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyQmF0dGVyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItYmF0dGVyeScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEljZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaWNlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsU2FtcGxlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2FtcGxlcycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhclNhbXBsZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXNhbXBsZXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxSZXNlYXJjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcmVzZWFyY2gnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJSZXNlYXJjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItcmVzZWFyY2gnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxJbnRlZ3JpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWludGVncml0eScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbERheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZGF5JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgLy8gQ29udHJvbCBidXR0b25zXG4gIHByaXZhdGUgYnRuTG9ja2Rvd24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2tkb3duJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk9yYml0YWxUb2dnbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9yYml0YWwtdG9nZ2xlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGF1bmNoR2FueW1lZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaC1nYW55bWVkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkxhdW5jaEV1cm9wYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoLWV1cm9wYScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogT3V0cG9zdFNpbXVsYXRpb24sIGF1ZGlvOiBHYW1lQXVkaW8pIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG5cbiAgICB0aGlzLmJ1aWxkTW9kdWxlRG9ja0J1dHRvbnMoKTtcbiAgICB0aGlzLmJ1aWxkR2xvc3NhcnlMaXN0KCk7XG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcblxuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZScsIChzbmFwKSA9PiB0aGlzLnJlbmRlcihzbmFwKSk7XG4gICAgdGhpcy5zaW0ub24oJ3RvYXN0JywgKHBheWxvYWQpID0+IHRoaXMuc2hvd1RvYXN0KHBheWxvYWQudGV4dCwgcGF5bG9hZC50b25lKSk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtbWlzc2lvbicpO1xuICAgIHN0YXJ0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2VsZWN0Jyk7XG4gICAgICB0aGlzLnNpbS5zdGFydE1pc3Npb24oKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBjYXJkIGJhY2tkcm9wIGlmIGRlc2lyZWQsIHdoaWxlIGtlZXBpbmcgYnV0dG9uIHByaW1hcnlcbiAgICBjb25zdCB0aXRsZUdsb3NzYXJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1nbG9zc2FyeScpO1xuICAgIHRpdGxlR2xvc3NhcnlCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNldFNwZWVkKDApKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTEnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZXRTcGVlZCgxKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC0yJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uc2V0U3BlZWQoMikpO1xuXG4gICAgdGhpcy5idG5Mb2NrZG93bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnRvZ2dsZUxvY2tkb3duKCkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2VsZWN0Jyk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2VsZWN0Jyk7XG4gICAgICB0aGlzLmNsb3NlR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnQXVkaW8nO1xuICAgICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW11dGVkJywgbXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5PcmJpdGFsVG9nZ2xlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZWxlY3QnKTtcbiAgICAgIHRoaXMub3JiaXRhbERyYXdlck9wZW4gPSAhdGhpcy5vcmJpdGFsRHJhd2VyT3BlbjtcbiAgICAgIHRoaXMub3JiaXRhbFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1vcGVuJywgdGhpcy5vcmJpdGFsRHJhd2VyT3Blbik7XG4gICAgICB0aGlzLmJ0bk9yYml0YWxUb2dnbGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5vcmJpdGFsRHJhd2VyT3Blbik7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLW9yYml0YWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm9yYml0YWxEcmF3ZXJPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLm9yYml0YWxQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdtb2JpbGUtb3BlbicpO1xuICAgICAgdGhpcy5idG5PcmJpdGFsVG9nZ2xlLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5MYXVuY2hHYW55bWVkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlTGF1bmNoKCdnYW55bWVkZScpKTtcbiAgICB0aGlzLmJ0bkxhdW5jaEV1cm9wYS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlTGF1bmNoKCdldXJvcGEnKSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0b3JpYWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzbWlzcy1wb3B1cCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZWxlY3QnKTtcbiAgICAgIHRoaXMuc2ltLnJlc2V0V29ybGQoJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMuc2ltLnNlbGVjdEJ1aWxkKCdwb3dlcicpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGNvbWZvcnRcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICh0aGlzLmdsb3NzYXJ5T3BlbikgdGhpcy5jbG9zZUdsb3NzYXJ5KCk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuc2ltLmdldFNuYXBzaG90KCkuYWN0aXZlUG9wdXApIHRoaXMuc2ltLmRpc21pc3NQb3B1cCgpO1xuICAgICAgICBlbHNlIHRoaXMuc2ltLmNsZWFyU2VsZWN0aW9uKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcgJiYgdGhpcy5zaW0uZ2V0U25hcHNob3QoKS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5nbG9zc2FyeU9wZW4gJiYgIXRoaXMuc2ltLmdldFNuYXBzaG90KCkuYWN0aXZlUG9wdXApIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBjb25zdCBjdXIgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpLnNwZWVkO1xuICAgICAgICB0aGlzLnNpbS5zZXRTcGVlZChjdXIgPT09IDAgPyAxIDogMCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxhdW5jaChkZXN0OiBTaHV0dGxlRGVzdGluYXRpb25JZCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLmxhdW5jaFNodXR0bGUoZGVzdCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTW9kdWxlRG9ja0J1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5idWlsZERvY2suaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIE1PRFVMRV9PUkRFUikge1xuICAgICAgY29uc3QgY2ZnID0gTU9EVUxFX0NPTkZJR1NbdHlwZV07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2J1aWxkLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5tb2R1bGUgPSB0eXBlO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGltZyBjbGFzcz1cImJ1aWxkLWljb25cIiBzcmM9XCJhc3NldHMvc3ByaXRlcy8ke2NmZy5zcHJpdGVLZXl9LnBuZ1wiIGFsdD1cIiR7Y2ZnLm5hbWV9XCIgLz5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJidWlsZC1uYW1lXCI+JHtjZmcuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJidWlsZC1jb3N0XCI+JHtjZmcuY29zdEljZX0gSWNlPC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0QnVpbGQodHlwZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYnVpbGREb2NrLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdsb3NzYXJ5TGlzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpO1xuICAgIGlmICghY29udGFpbmVyKSByZXR1cm47XG4gICAgY29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgR0xPU1NBUllfRU5UUklFUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBjYXJkLmlkID0gYGdsb3NzYXJ5LXRlcm0tJHtlbnRyeS5pZH1gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtLWhlYWRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2VudHJ5LnRlcm19PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktY2F0XCI+JHtlbnRyeS5jYXRlZ29yeX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7ZW50cnkucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1saW5rXCI+PHN0cm9uZz5SZWFsLVdvcmxkIE1pc3Npb24gTGluazo8L3N0cm9uZz4gJHtlbnRyeS5yZWFsV29ybGRMaW5rfTwvcD5cbiAgICAgIGA7XG4gICAgICBjb250YWluZXIuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgb3Blbkdsb3NzYXJ5KGZvY3VzVGVybUlkPzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeU9wZW4gPSB0cnVlO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5zaW0uZ2V0U25hcHNob3QoKS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQodHJ1ZSk7XG4gICAgfVxuICAgIGlmIChmb2N1c1Rlcm1JZCkge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgZ2xvc3NhcnktdGVybS0ke2ZvY3VzVGVybUlkfWApO1xuICAgICAgaWYgKGVsKSB7XG4gICAgICAgIGVsLnNjcm9sbEludG9WaWV3KHsgYmVoYXZpb3I6ICdzbW9vdGgnLCBibG9jazogJ2NlbnRlcicgfSk7XG4gICAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodC1wdWxzZScpO1xuICAgICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtcHVsc2UnKSwgMTQwMCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY2xvc2VHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5zaW0uZ2V0U25hcHNob3QoKS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaW0uc2V0TW9kYWxQYXVzZWQoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KHRleHQ6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2FsZXJ0Jyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTmFtZSA9IGBodWQtdG9hc3QgdmlzaWJsZSB0b25lLSR7dG9uZX1gO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDM2MDApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gMS4gU2NyZWVuIHZpc2liaWxpdHlcbiAgICBpZiAodGhpcy5sYXN0U2NyZWVuICE9PSBzbmFwLnNjcmVlbikge1xuICAgICAgdGhpcy5sYXN0U2NyZWVuID0gc25hcC5zY3JlZW47XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJWaWN0b3J5U3VtbWFyeShzbmFwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gMi4gVG9wIFJlc291cmNlIEJhclxuICAgIGNvbnN0IG5ldFByZWZpeCA9IHNuYXAubmV0UG93ZXIgPj0gMCA/ICcrJyA6ICcnO1xuICAgIHRoaXMudmFsUG93ZXIudGV4dENvbnRlbnQgPSBgJHtuZXRQcmVmaXh9JHtzbmFwLm5ldFBvd2VyLnRvRml4ZWQoMSl9L3NgO1xuICAgIHRoaXMudmFsUG93ZXIuY2xhc3NOYW1lID1cbiAgICAgIHNuYXAubmV0UG93ZXIgPiAwLjIgPyAncmVzLXZhbCBnb29kJyA6IHNuYXAubmV0UG93ZXIgPj0gLTAuMDUgPyAncmVzLXZhbCB3YXJuJyA6ICdyZXMtdmFsIGFsZXJ0JztcblxuICAgIGNvbnN0IGJhdFBjdCA9IHNuYXAubWF4QmF0dGVyeSA+IDAgPyBNYXRoLnJvdW5kKChzbmFwLmJhdHRlcnkgLyBzbmFwLm1heEJhdHRlcnkpICogMTAwKSA6IDA7XG4gICAgdGhpcy52YWxCYXR0ZXJ5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzbmFwLmJhdHRlcnkpfS8ke3NuYXAubWF4QmF0dGVyeX1gO1xuICAgIHRoaXMuYmFyQmF0dGVyeS5zdHlsZS53aWR0aCA9IGAke2JhdFBjdH0lYDtcbiAgICB0aGlzLmJhckJhdHRlcnkuY2xhc3NOYW1lID0gYHJlcy1iYXItZmlsbCAke2JhdFBjdCA8PSAxNSA/ICdhbGVydCcgOiBiYXRQY3QgPD0gNDAgPyAnd2FybicgOiAnY3lhbid9YDtcblxuICAgIHRoaXMudmFsSWNlLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzbmFwLmljZSl9YDtcblxuICAgIGNvbnN0IHNhbXBsZVBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChzbmFwLnNhbXBsZUJ1ZmZlcikpO1xuICAgIHRoaXMudmFsU2FtcGxlcy50ZXh0Q29udGVudCA9IGAke3NhbXBsZVBjdH0lYDtcbiAgICB0aGlzLmJhclNhbXBsZXMuc3R5bGUud2lkdGggPSBgJHtzYW1wbGVQY3R9JWA7XG5cbiAgICBjb25zdCByZXNQY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc25hcC5yZXNlYXJjaCkpO1xuICAgIHRoaXMudmFsUmVzZWFyY2gudGV4dENvbnRlbnQgPSBgJHtyZXNQY3R9JWA7XG4gICAgdGhpcy5iYXJSZXNlYXJjaC5zdHlsZS53aWR0aCA9IGAke3Jlc1BjdH0lYDtcblxuICAgIHRoaXMudmFsSW50ZWdyaXR5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzbmFwLmludGVncml0eSl9JWA7XG4gICAgdGhpcy52YWxEYXkudGV4dENvbnRlbnQgPSBgU09MICR7c25hcC5taXNzaW9uRGF5c31gO1xuXG4gICAgLy8gU3BlZWQgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMCcpPy5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAwKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTEnKT8uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZCA9PT0gMSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC0yJyk/LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc3BlZWQgPT09IDIpO1xuXG4gICAgLy8gTG9ja2Rvd24gYnV0dG9uXG4gICAgdGhpcy5idG5Mb2NrZG93bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLmxvY2tkb3duQWN0aXZlKTtcbiAgICB0aGlzLmJ0bkxvY2tkb3duLmNsYXNzTGlzdC50b2dnbGUoJ3N0b3JtLXB1bHNlJywgc25hcC5zdG9ybVBoYXNlICE9PSAnY2FsbScgJiYgIXNuYXAubG9ja2Rvd25BY3RpdmUpO1xuICAgIHRoaXMuYnRuTG9ja2Rvd24udGV4dENvbnRlbnQgPSBzbmFwLmxvY2tkb3duQWN0aXZlID8gJ0xvY2tkb3duOiBPTicgOiAnTG9ja2Rvd246IE9GRic7XG5cbiAgICAvLyBNdXRlIGxhYmVsIHN5bmNcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdBdWRpbyc7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW11dGVkJywgbXV0ZWQpO1xuXG4gICAgLy8gMy4gU3Rvcm0gJiBQb3dlciBPdXRhZ2UgQmFubmVyc1xuICAgIGlmIChzbmFwLnN0b3JtUGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgdGhpcy5zdG9ybUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3Rvcm1CYW5uZXIuY2xhc3NOYW1lID0gJ2FsZXJ0LWJhbm5lciB3YXJuJztcbiAgICAgIHRoaXMuc3Rvcm1CYW5uZXIuaW5uZXJIVE1MID0gYDxzdHJvbmc+U09MQVIgUEFSVElDTEUgU1RPUk0gSU4gJHtNYXRoLmNlaWwoc25hcC5zdG9ybVRpbWVyU2VjKX1zPC9zdHJvbmc+IFx1MjAxNCBQcmVwYXJlIEJhdHRlcnkgUmVzZXJ2ZSAmIHRvZ2dsZSBSYWRpYXRpb24gTG9ja2Rvd24hYDtcbiAgICB9IGVsc2UgaWYgKHNuYXAuc3Rvcm1QaGFzZSA9PT0gJ3N0b3JtJykge1xuICAgICAgdGhpcy5zdG9ybUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3Rvcm1CYW5uZXIuY2xhc3NOYW1lID0gc25hcC5sb2NrZG93bkFjdGl2ZSA/ICdhbGVydC1iYW5uZXIgc2hpZWxkZWQnIDogJ2FsZXJ0LWJhbm5lciBhbGVydCc7XG4gICAgICB0aGlzLnN0b3JtQmFubmVyLmlubmVySFRNTCA9IHNuYXAubG9ja2Rvd25BY3RpdmVcbiAgICAgICAgPyBgPHN0cm9uZz5TT0xBUiBTVE9STSBBQ1RJVkUgKCR7TWF0aC5jZWlsKHNuYXAuc3Rvcm1UaW1lclNlYyl9cyk8L3N0cm9uZz4gXHUyMDE0IFJhZGlhdGlvbiBMb2NrZG93biBzaGllbGRpbmcgb3V0cG9zdCAoJHtzbmFwLnNoaWVsZFJhdGluZ30lIFNoaWVsZCkuYFxuICAgICAgICA6IGA8c3Ryb25nPlNPTEFSIFNUT1JNIEFDVElWRSAoJHtNYXRoLmNlaWwoc25hcC5zdG9ybVRpbWVyU2VjKX1zKTwvc3Ryb25nPiBcdTIwMTQgQWN0aXZhdGUgUmFkaWF0aW9uIExvY2tkb3duIHRvIHByb3RlY3QgaW50ZWdyaXR5IWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3Rvcm1CYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAucG93ZXJPdXRhZ2UpIHtcbiAgICAgIHRoaXMub3V0YWdlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm91dGFnZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyA0LiBUdXRvcmlhbCBCYW5uZXJcbiAgICBpZiAoc25hcC50dXRvcmlhbEFjdGl2ZSAmJiBUVVRPUklBTF9TVEVQU1tzbmFwLnR1dG9yaWFsU3RlcEluZGV4XSkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3NuYXAudHV0b3JpYWxTdGVwSW5kZXhdO1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYm9keScpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IHN0ZXAuaW5zdHJ1Y3Rpb247XG4gICAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXRpcCcpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IHN0ZXAudGlwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyA1LiBCdWlsZCBEb2NrIHN0YXRlc1xuICAgIGNvbnN0IGJ1dHRvbnMgPSB0aGlzLmJ1aWxkRG9jay5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmJ1aWxkLWJ0bicpO1xuICAgIGNvbnN0IGhpZ2hsaWdodE1vZCA9XG4gICAgICBzbmFwLnR1dG9yaWFsQWN0aXZlICYmIFRVVE9SSUFMX1NURVBTW3NuYXAudHV0b3JpYWxTdGVwSW5kZXhdXG4gICAgICAgID8gVFVUT1JJQUxfU1RFUFNbc25hcC50dXRvcmlhbFN0ZXBJbmRleF0uaGlnaGxpZ2h0TW9kdWxlXG4gICAgICAgIDogdW5kZWZpbmVkO1xuXG4gICAgYnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHR5cGUgPSBidG4uZGF0YXNldC5tb2R1bGUgYXMgTW9kdWxlVHlwZTtcbiAgICAgIGNvbnN0IGNmZyA9IE1PRFVMRV9DT05GSUdTW3R5cGVdO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgc25hcC5zZWxlY3RlZEJ1aWxkID09PSB0eXBlKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdjYW50LWFmZm9yZCcsIHNuYXAuaWNlIDwgY2ZnLmNvc3RJY2UpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3R1dG9yaWFsLWdsb3cnLCBoaWdobGlnaHRNb2QgPT09IHR5cGUgJiYgc25hcC5zZWxlY3RlZEJ1aWxkICE9PSB0eXBlKTtcbiAgICB9KTtcblxuICAgIC8vIDYuIENvbnRleHR1YWwgVGlsZSAvIE1vZHVsZSBJbnNwZWN0b3JcbiAgICB0aGlzLnJlbmRlckluc3BlY3RvcihzbmFwKTtcblxuICAgIC8vIDcuIEpvdmlhbiBPcmJpdGFsIE1hcCAmIFNodXR0bGUgQnV0dG9uc1xuICAgIHRoaXMucmVuZGVyT3JiaXRhbFBhbmVsKHNuYXApO1xuXG4gICAgLy8gOC4gQXV0b21hdGVkIFBvcC1VcCBFeHBsYW5hdGlvbiBNb2RhbFxuICAgIGlmIChzbmFwLmFjdGl2ZVBvcHVwICE9PSB0aGlzLmxhc3RQb3B1cElkKSB7XG4gICAgICB0aGlzLmxhc3RQb3B1cElkID0gc25hcC5hY3RpdmVQb3B1cDtcbiAgICAgIGlmIChzbmFwLmFjdGl2ZVBvcHVwKSB7XG4gICAgICAgIHRoaXMucmVuZGVyUG9wdXBNb2RhbChzbmFwLmFjdGl2ZVBvcHVwKTtcbiAgICAgICAgdGhpcy5wb3B1cE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wb3B1cE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySW5zcGVjdG9yKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmICghc25hcC5zZWxlY3RlZFRpbGUpIHtcbiAgICAgIHRoaXMuaW5zcGVjdG9yQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgdGlsZSA9IHNuYXAudGlsZXNbc25hcC5zZWxlY3RlZFRpbGUucm93ICogc25hcC5jb2xzICsgc25hcC5zZWxlY3RlZFRpbGUuY29sXTtcbiAgICBpZiAoIXRpbGUpIHtcbiAgICAgIHRoaXMuaW5zcGVjdG9yQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtb2QgPSB0aWxlLm1vZHVsZUlkID8gc25hcC5tb2R1bGVzLmZpbmQoKG0pID0+IG0uaWQgPT09IHRpbGUubW9kdWxlSWQpIDogdW5kZWZpbmVkO1xuICAgIHRoaXMuaW5zcGVjdG9yQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHRlcnJhaW5MYWJlbCA9XG4gICAgICB0aWxlLnRlcnJhaW4gPT09ICdpY2VfcmltJ1xuICAgICAgICA/ICdWYWxoYWxsYSBJY2UgUmltICgrNTAlIERyaWxsKSdcbiAgICAgICAgOiB0aWxlLnRlcnJhaW4gPT09ICdyaWRnZSdcbiAgICAgICAgICA/ICdIaWdoIENyYXRlciBSaWRnZSAoKzI1JSBQb3dlci9MYWIpJ1xuICAgICAgICAgIDogdGlsZS50ZXJyYWluID09PSAncGl0J1xuICAgICAgICAgICAgPyAnRGVlcCBDcmF0ZXIgUGl0IChVbmJ1aWxkYWJsZSknXG4gICAgICAgICAgICA6ICdDcmF0ZXIgQmFzaW4gRmxvb3IgKFN0YW5kYXJkKSc7XG5cbiAgICBpZiAoIW1vZCkge1xuICAgICAgdGhpcy5pbnNwZWN0b3JDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImluc3AtaGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaW5zcC10aXRsZVwiPiR7dGVycmFpbkxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImluc3AtY2xvc2VcIiBpZD1cImJ0bi1pbnNwLWNsb3NlXCI+XHUyNzE1PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImluc3AtZGVzY1wiPiR7XG4gICAgICAgICAgdGlsZS50ZXJyYWluID09PSAncGl0J1xuICAgICAgICAgICAgPyAnU3RlZXAgaW1wYWN0IGZsb29yXHUyMDE0c2l0ZSBtb2R1bGVzIG9uIHN1cnJvdW5kaW5nIGNyYXRlciB0ZXJyYWNlcyBpbnN0ZWFkLidcbiAgICAgICAgICAgIDogJ09wZW4gQ2FsbGlzdG8gc2l0ZS4gQ2hvb3NlIGEgbW9kdWxlIGZyb20gdGhlIGRvY2sgYmVsb3cgYW5kIHRhcCBoZXJlIHRvIGJ1aWxkLidcbiAgICAgICAgfTwvcD5cbiAgICAgIGA7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWluc3AtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5jbGVhclNlbGVjdGlvbigpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjZmcgPSBNT0RVTEVfQ09ORklHU1ttb2QudHlwZV07XG4gICAgY29uc3QgY2FuVXBncmFkZSA9IG1vZC5sZXZlbCA8IDIgJiYgc25hcC5pY2UgPj0gY2ZnLnVwZ3JhZGVDb3N0SWNlO1xuICAgIHRoaXMuaW5zcGVjdG9yQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiaW5zcC1oZWFkXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiaW5zcC10aXRsZVwiPiR7Y2ZnLm5hbWV9IDxzcGFuIGNsYXNzPVwibHZsLXBpbGxcIj5MVkwgJHttb2QubGV2ZWx9PC9zcGFuPjwvc3Bhbj5cbiAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJpbnNwLWNsb3NlXCIgaWQ9XCJidG4taW5zcC1jbG9zZVwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiaW5zcC10ZXJyYWluXCI+JHt0ZXJyYWluTGFiZWx9PC9kaXY+XG4gICAgICA8cCBjbGFzcz1cImluc3AtZGVzY1wiPiR7Y2ZnLnN1bW1hcnl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImluc3AtYWN0aW9uc1wiPlxuICAgICAgICAke1xuICAgICAgICAgIG1vZC5sZXZlbCA8IDJcbiAgICAgICAgICAgID8gYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLXNtYWxsIHByaW1hcnlcIiBpZD1cImJ0bi1pbnNwLXVwZ3JhZGVcIiAke2NhblVwZ3JhZGUgPyAnJyA6ICdkaXNhYmxlZCd9PlVwZ3JhZGUgKCR7Y2ZnLnVwZ3JhZGVDb3N0SWNlfSBJY2UpPC9idXR0b24+YFxuICAgICAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJtYXgtcGlsbFwiPk1BWCBMRVZFTDwvc3Bhbj5gXG4gICAgICAgIH1cbiAgICAgICAgJHtcbiAgICAgICAgICBtb2QudHlwZSAhPT0gJ2h1YidcbiAgICAgICAgICAgID8gYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLXNtYWxsIGRhbmdlclwiIGlkPVwiYnRuLWluc3Atc2FsdmFnZVwiPlNhbHZhZ2UgKCske01hdGgucm91bmQoY2ZnLmNvc3RJY2UgKiAwLjUpfSBJY2UpPC9idXR0b24+YFxuICAgICAgICAgICAgOiAnJ1xuICAgICAgICB9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1pbnNwLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uY2xlYXJTZWxlY3Rpb24oKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1pbnNwLXVwZ3JhZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS51cGdyYWRlTW9kdWxlKG1vZC5pZCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taW5zcC1zYWx2YWdlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uZGVtb2xpc2hNb2R1bGUobW9kLmlkKSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck9yYml0YWxQYW5lbChzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gc25hcC5tb2R1bGVzLmZpbHRlcigobSkgPT4gbS50eXBlID09PSAncGFkJyk7XG4gICAgY29uc3QgYnVzeUNvdW50ID0gc25hcC5zaHV0dGxlcy5sZW5ndGg7XG4gICAgY29uc3QgZnJlZVBhZHMgPSBNYXRoLm1heCgwLCBwYWRzLmxlbmd0aCAtIGJ1c3lDb3VudCk7XG5cbiAgICBjb25zdCBnYW4gPSBTSFVUVExFX0RFU1RJTkFUSU9OUy5nYW55bWVkZTtcbiAgICBjb25zdCBldXIgPSBTSFVUVExFX0RFU1RJTkFUSU9OUy5ldXJvcGE7XG5cbiAgICB0aGlzLmJ0bkxhdW5jaEdhbnltZWRlLmRpc2FibGVkID0gZnJlZVBhZHMgPT09IDAgfHwgc25hcC5pY2UgPCBnYW4uZnVlbENvc3RJY2UgfHwgc25hcC5wb3dlck91dGFnZTtcbiAgICB0aGlzLmJ0bkxhdW5jaEV1cm9wYS5kaXNhYmxlZCA9IGZyZWVQYWRzID09PSAwIHx8IHNuYXAuaWNlIDwgZXVyLmZ1ZWxDb3N0SWNlIHx8IHNuYXAucG93ZXJPdXRhZ2U7XG5cbiAgICBjb25zdCBwYWRTdGF0dXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmJpdGFsLXBhZC1zdGF0dXMnKTtcbiAgICBpZiAocGFkU3RhdHVzRWwpIHtcbiAgICAgIGlmIChwYWRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYWRTdGF0dXNFbC50ZXh0Q29udGVudCA9ICdCdWlsZCBhIFNodXR0bGUgUGFkIHRvIGxhdW5jaCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwYWRTdGF0dXNFbC50ZXh0Q29udGVudCA9IGAke2ZyZWVQYWRzfS8ke3BhZHMubGVuZ3RofSBTaHV0dGxlIFBhZCR7cGFkcy5sZW5ndGggPiAxID8gJ3MnIDogJyd9IFJlYWR5YDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgbGl2ZSBzaHV0dGxlIHBvc2l0aW9ucyBvbiB0aGUgSm92aWFuIFNWRyBtYXAgKEp1cGl0ZXIgYXQgeD0zMCwgeT01NjsgQ2FsbGlzdG8gYXQgeD0yMTYsIHk9NTYpXG4gICAgbGV0IHN2Z01hcmt1cCA9ICcnO1xuICAgIGZvciAoY29uc3Qgc2ggb2Ygc25hcC5zaHV0dGxlcykge1xuICAgICAgY29uc3QgZnJhYyA9IE1hdGgubWluKDEsIHNoLmVsYXBzZWRTZWMgLyBzaC5kdXJhdGlvblNlYyk7XG4gICAgICBjb25zdCB0YXJnZXRYID0gc2guZGVzdGluYXRpb24gPT09ICdldXJvcGEnID8gMTA0IDogMTU0O1xuICAgICAgY29uc3QgY2FsbGlzdG9YID0gMjE2O1xuICAgICAgbGV0IGN1clggPSBjYWxsaXN0b1g7XG4gICAgICBpZiAoZnJhYyA8IDAuNDUpIHtcbiAgICAgICAgY29uc3QgcCA9IGZyYWMgLyAwLjQ1O1xuICAgICAgICBjdXJYID0gY2FsbGlzdG9YICsgKHRhcmdldFggLSBjYWxsaXN0b1gpICogcDtcbiAgICAgIH0gZWxzZSBpZiAoZnJhYyA8IDAuNTUpIHtcbiAgICAgICAgY3VyWCA9IHRhcmdldFg7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBwID0gKGZyYWMgLSAwLjU1KSAvIDAuNDU7XG4gICAgICAgIGN1clggPSB0YXJnZXRYICsgKGNhbGxpc3RvWCAtIHRhcmdldFgpICogcDtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGFyY1kgPSA1NiAtIE1hdGguc2luKGZyYWMgKiBNYXRoLlBJKSAqIChzaC5kZXN0aW5hdGlvbiA9PT0gJ2V1cm9wYScgPyAyNCA6IDE2KTtcbiAgICAgIGNvbnN0IGNvbG9yID0gc2guZGVzdGluYXRpb24gPT09ICdldXJvcGEnID8gJyNmZmQxNjYnIDogJyM0YmUxZmYnO1xuICAgICAgc3ZnTWFya3VwICs9IGA8Y2lyY2xlIGN4PVwiJHtjdXJYLnRvRml4ZWQoMSl9XCIgY3k9XCIke2FyY1kudG9GaXhlZCgxKX1cIiByPVwiNC41XCIgZmlsbD1cIiR7Y29sb3J9XCIgc3Ryb2tlPVwiIzA3MTExZlwiIHN0cm9rZS13aWR0aD1cIjEuNVwiIC8+YDtcbiAgICB9XG4gICAgdGhpcy5vcmJpdGFsU3ZnU2h1dHRsZXMuaW5uZXJIVE1MID0gc3ZnTWFya3VwO1xuXG4gICAgLy8gQWN0aXZlIGZsaWdodHMgbGlzdFxuICAgIGlmIChzbmFwLnNodXR0bGVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zaHV0dGxlTGlzdEVsLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwic2h1dHRsZS1lbXB0eVwiPk5vIHNodXR0bGVzIGN1cnJlbnRseSBpbiB0cmFuc2l0LjwvZGl2PmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2h1dHRsZUxpc3RFbC5pbm5lckhUTUwgPSBzbmFwLnNodXR0bGVzXG4gICAgICAgIC5tYXAoKHNoKSA9PiB7XG4gICAgICAgICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChzaC5lbGFwc2VkU2VjIC8gc2guZHVyYXRpb25TZWMpICogMTAwKSk7XG4gICAgICAgICAgY29uc3QgbmFtZSA9IFNIVVRUTEVfREVTVElOQVRJT05TW3NoLmRlc3RpbmF0aW9uXS5uYW1lO1xuICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2h1dHRsZS1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4+JHtuYW1lfSAoJHtzaC5waGFzZX0pPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj4ke3BjdH0lPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUG9wdXBNb2RhbChpZDoga2V5b2YgdHlwZW9mIFBPUFVQX0VYUExBTkFUSU9OUyk6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRlbnQgPSBQT1BVUF9FWFBMQU5BVElPTlNbaWRdO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wdXAtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBjb250ZW50LmJhZGdlO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wdXAtdGl0bGUnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBjb250ZW50LnRpdGxlO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wdXAtYm9keScpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IGNvbnRlbnQuYm9keTtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvcHVwLXJlYWx3b3JsZCcpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IGNvbnRlbnQucmVhbFdvcmxkVGlwO1xuXG4gICAgY29uc3QgdGVybXNXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvcHVwLXRlcm1zJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGVybXNXcmFwLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdGVybUlkIG9mIGNvbnRlbnQudGVybXMpIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gR0xPU1NBUllfRU5UUklFUy5maW5kKChnKSA9PiBnLmlkID09PSB0ZXJtSWQpO1xuICAgICAgaWYgKCFlbnRyeSkgY29udGludWU7XG4gICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjaGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNoaXAuY2xhc3NOYW1lID0gJ3Rlcm0tY2hpcCc7XG4gICAgICBjaGlwLnRleHRDb250ZW50ID0gYERlZmluZTogJHtlbnRyeS50ZXJtfWA7XG4gICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlbGVjdCcpO1xuICAgICAgICB0aGlzLm9wZW5HbG9zc2FyeShlbnRyeS5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRlcm1zV3JhcC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclZpY3RvcnlTdW1tYXJ5KHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSBzbmFwLnN0YXRzO1xuICAgIGNvbnN0IGdyYWRlID1cbiAgICAgIHMub3V0YWdlU2Vjb25kcyA8IDMgJiYgcy5zaHV0dGxlc0V1cm9wYSA+PSAxXG4gICAgICAgID8gJ0ErIE1hc3RlciBNaXNzaW9uIFBsYW5uZXInXG4gICAgICAgIDogcy5vdXRhZ2VTZWNvbmRzIDwgMTJcbiAgICAgICAgICA/ICdBIE91dGVyLVN5c3RlbSBFbmdpbmVlcidcbiAgICAgICAgICA6ICdCKyBKb3ZpYW4gUGlvbmVlcic7XG5cbiAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3RhdHMnKTtcbiAgICBpZiAoZ3JpZCkge1xuICAgICAgZ3JpZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj48c3Bhbj5NaXNzaW9uIEdyYWRlPC9zcGFuPjxzdHJvbmc+JHtncmFkZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInYtc3RhdFwiPjxzcGFuPk1pc3Npb24gRHVyYXRpb248L3NwYW4+PHN0cm9uZz5Tb2wgJHtzLm1pc3Npb25EYXlzfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidi1zdGF0XCI+PHNwYW4+TW9kdWxlcyBCdWlsdDwvc3Bhbj48c3Ryb25nPiR7cy5tb2R1bGVzQnVpbHR9ICgke3MubW9kdWxlc1VwZ3JhZGVkfSBVcGdyYWRlZCk8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInYtc3RhdFwiPjxzcGFuPlNodXR0bGVzIENvbXBsZXRlZDwvc3Bhbj48c3Ryb25nPiR7cy5zaHV0dGxlc0dhbnltZWRlfSBHYW55bWVkZSBcdTAwQjcgJHtzLnNodXR0bGVzRXVyb3BhfSBFdXJvcGE8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInYtc3RhdFwiPjxzcGFuPlNhbXBsZSBVcGxvYWRzPC9zcGFuPjxzdHJvbmc+JHtzLnNhbXBsZVVwbG9hZHN9IERhdGEgQnVyc3RzPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2LXN0YXRcIj48c3Bhbj5Tb2xhciBTdG9ybXMgV2VhdGhlcmVkPC9zcGFuPjxzdHJvbmc+JHtzLnN0b3Jtc1N1cnZpdmVkfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgYDtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJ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TUFBTSxJQUFJLE1BQU0sRUFBRTtBQUFBLE1BQ3ZEO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUI7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsRUFBRSxDQUFDO0FBQ2pELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTLENBQUM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUyxDQUFDO0FBQUEsTUFDaEI7QUFBQSxNQUNBLGVBQWU7QUFDYixjQUFNLGtCQUFrQjtBQUN4QixZQUFJLGFBQWE7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsZUFBZTtBQUNiLFlBQUksV0FBVyxTQUFTO0FBQUEsTUFDMUI7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLGdCQUFnQjtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxZQUFZLE1BQWtCLEtBQWEsS0FBYTtBQUN0RCxlQUFPLElBQUksWUFBWSxNQUFNLEtBQUssR0FBRztBQUFBLE1BQ3ZDO0FBQUEsTUFDQSxjQUFjLE1BQTRCO0FBQ3hDLGVBQU8sSUFBSSxjQUFjLElBQUk7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsaUJBQWlCO0FBQ2YsWUFBSSxlQUFlO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
