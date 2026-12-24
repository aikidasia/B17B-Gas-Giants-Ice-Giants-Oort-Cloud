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

  // ../tmp/pf-build-phaser-shim-MaXoe5/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-MaXoe5/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/orbitalSim.ts
  function wrapAngle(rad) {
    let a = (rad + Math.PI) % (Math.PI * 2);
    if (a <= 0) a += Math.PI * 2;
    return a - Math.PI;
  }
  var OrbitalSimulation = class _OrbitalSimulation extends eventemitter3_default {
    static SIM_SECONDS_PER_YEAR = 2.6;
    static NOMINAL_SEP = 0.24;
    static K_SHEAR = 6;
    // rad / (simYear * unitDr)
    static G_EFF = 0.0933;
    // Tuned for ~24 deg closest approach
    static SOFTENING_SQ = 64e-4;
    // epsilon^2
    static MAX_SAFE_OFFSET = 0.42;
    static COLLISION_DIST = 0.135;
    screen = "title";
    simYears = 0;
    cleanSwaps = 0;
    bestSwaps = 0;
    energy = 75;
    maxEnergy = 100;
    massRatio = 4;
    // m_Janus / m_Epimetheus
    timeScale = 1;
    selectedMoon = "epimetheus";
    swapFlashTimer = 0;
    orbitLostReason = null;
    lostMoonName = "";
    tutorialStep = -1;
    activeConcept = null;
    pausedForModal = false;
    janus;
    epimetheus;
    asteroid;
    seenConcepts = /* @__PURE__ */ new Set();
    lastSignSep = 1;
    // sign of (epimetheus.dr - janus.dr)
    swapCooldownYears = 0;
    nextAsteroidAtYear = 5.2;
    asteroidCounter = 0;
    trailTimer = 0;
    subStepAccum = 0;
    constructor(initialBestSwaps = 0) {
      super();
      this.bestSwaps = initialBestSwaps;
      this.reset("title");
    }
    get score() {
      return this.cleanSwaps * 100 + Math.floor(this.simYears * 10);
    }
    getMassFractions() {
      const fJ = 1 / (1 + this.massRatio);
      const fE = this.massRatio / (1 + this.massRatio);
      return { fJ, fE };
    }
    reset(targetScreen = "playing", keepSeenConcepts = true) {
      this.screen = targetScreen;
      this.simYears = 0;
      this.cleanSwaps = 0;
      this.energy = 75;
      this.timeScale = 1;
      this.swapFlashTimer = 0;
      this.orbitLostReason = null;
      this.lostMoonName = "";
      this.pausedForModal = false;
      this.activeConcept = null;
      this.swapCooldownYears = 0.8;
      this.nextAsteroidAtYear = 5;
      this.asteroidCounter = 0;
      this.trailTimer = 0;
      this.subStepAccum = 0;
      if (!keepSeenConcepts) {
        this.seenConcepts.clear();
      }
      const { fJ, fE } = this.getMassFractions();
      const sep = _OrbitalSimulation.NOMINAL_SEP;
      this.janus = {
        id: "janus",
        name: "Janus",
        dr: -fJ * sep,
        vr: 0,
        theta: -2.45,
        idealDr: -fJ * sep,
        offTrackError: 0,
        trail: [],
        nudgeFlash: 0
      };
      this.epimetheus = {
        id: "epimetheus",
        name: "Epimetheus",
        dr: fE * sep,
        vr: 0,
        theta: -0.65,
        idealDr: fE * sep,
        offTrackError: 0,
        trail: [],
        nudgeFlash: 0
      };
      this.lastSignSep = 1;
      this.asteroid = {
        active: false,
        phase: "warning",
        targetMoon: "epimetheus",
        timeToImpact: 0,
        progress: 0,
        x: 2.2,
        y: 0,
        startX: 2.2,
        startY: 0,
        endX: -2.2,
        endY: 0,
        impactX: 1,
        impactY: 0,
        impulseApplied: false,
        knockDir: 1
      };
      this.recordTrailPoints();
      this.emit("stateChanged");
    }
    setMassRatio(ratio, triggerPopup = true) {
      const clamped = Math.max(0.5, Math.min(8, Math.round(ratio * 2) / 2));
      if (Math.abs(clamped - this.massRatio) < 1e-3) return;
      const currentSep = this.epimetheus.dr - this.janus.dr;
      const cmDrift = this.getCenterOfMassDrift();
      this.massRatio = clamped;
      const { fJ, fE } = this.getMassFractions();
      this.janus.dr = cmDrift - fJ * currentSep;
      this.epimetheus.dr = cmDrift + fE * currentSep;
      this.updateIdealOffsets();
      if (triggerPopup && this.screen === "playing") {
        this.maybeTriggerConcept("mass_ratio");
      }
      this.emit("stateChanged");
    }
    setTimeScale(scale) {
      this.timeScale = scale;
      this.emit("stateChanged");
    }
    selectMoon(moonId) {
      this.selectedMoon = moonId;
      this.emit("stateChanged");
    }
    getMoon(moonId) {
      return moonId === "janus" ? this.janus : this.epimetheus;
    }
    getCenterOfMassDrift() {
      const { fJ, fE } = this.getMassFractions();
      return fE * this.janus.dr + fJ * this.epimetheus.dr;
    }
    maybeTriggerConcept(conceptId) {
      if (this.seenConcepts.has(conceptId)) return;
      if (this.tutorialStep >= 0) return;
      this.seenConcepts.add(conceptId);
      this.activeConcept = conceptId;
      this.pausedForModal = true;
      this.emit("concept", conceptId);
      this.emit("stateChanged");
    }
    dismissConcept() {
      this.activeConcept = null;
      this.pausedForModal = false;
      this.emit("stateChanged");
    }
    /**
     * Apply radial nudge to a moon (dir: -1 inward, +1 outward)
     */
    applyDirectionalNudge(moonId, radialDelta) {
      const cost = 12;
      if (this.screen !== "playing" || this.energy < cost) return false;
      const moon = this.getMoon(moonId);
      this.energy = Math.max(0, this.energy - cost);
      moon.dr += radialDelta;
      moon.vr *= 0.35;
      moon.nudgeFlash = 0.55;
      this.selectedMoon = moonId;
      this.updateIdealOffsets();
      this.emit("nudge", moonId, cost, false);
      this.maybeTriggerConcept("energy_nudge");
      this.emit("stateChanged");
      return true;
    }
    /**
     * Apply a custom 2D drag-vector nudge (from moon position toward drag vector in normalized units)
     */
    applyVectorNudge(moonId, normDx, normDy) {
      const cost = 12;
      if (this.screen !== "playing" || this.energy < cost) return false;
      const moon = this.getMoon(moonId);
      const cosT = Math.cos(moon.theta);
      const sinT = Math.sin(moon.theta);
      const radialProj = normDx * cosT + normDy * sinT;
      const tangentProj = -normDx * sinT + normDy * cosT;
      const clampedRadial = Math.max(-0.12, Math.min(0.12, radialProj * 0.45));
      const clampedTheta = Math.max(-0.18, Math.min(0.18, tangentProj * 0.25));
      this.energy = Math.max(0, this.energy - cost);
      moon.dr += clampedRadial;
      moon.theta = wrapAngle(moon.theta + clampedTheta);
      moon.vr *= 0.25;
      moon.nudgeFlash = 0.55;
      this.selectedMoon = moonId;
      this.updateIdealOffsets();
      this.emit("nudge", moonId, cost, false);
      this.maybeTriggerConcept("energy_nudge");
      this.emit("stateChanged");
      return true;
    }
    /**
     * Smart-assist stabilize nudge: guides moon strongly back toward its ideal horseshoe lane
     */
    applyStabilizeNudge(moonId) {
      const cost = 18;
      if (this.screen !== "playing" || this.energy < cost) return false;
      const moon = this.getMoon(moonId);
      this.energy = Math.max(0, this.energy - cost);
      this.updateIdealOffsets();
      moon.dr = moon.dr + (moon.idealDr - moon.dr) * 0.82;
      moon.vr *= 0.1;
      moon.nudgeFlash = 0.65;
      this.selectedMoon = moonId;
      this.updateIdealOffsets();
      this.emit("nudge", moonId, cost, true);
      this.maybeTriggerConcept("energy_nudge");
      this.emit("stateChanged");
      return true;
    }
    spawnRogueAsteroid(forcedTarget) {
      if (this.asteroid.active) return;
      this.asteroidCounter++;
      const targetMoon = forcedTarget ?? (this.asteroidCounter % 2 === 1 ? "epimetheus" : "janus");
      const moon = this.getMoon(targetMoon);
      const warningRealSec = 3.6;
      const leadSimYears = warningRealSec / _OrbitalSimulation.SIM_SECONDS_PER_YEAR * Math.max(1, this.timeScale);
      const predictedTheta = wrapAngle(moon.theta - _OrbitalSimulation.K_SHEAR * moon.dr * leadSimYears * 0.72);
      const predictedR = 1 + moon.dr;
      const impactX = Math.cos(predictedTheta) * predictedR;
      const impactY = Math.sin(predictedTheta) * predictedR;
      const approachAngle = predictedTheta + 0.85;
      const dirX = Math.cos(approachAngle);
      const dirY = Math.sin(approachAngle);
      const startX = impactX + dirX * 1.35;
      const startY = impactY + dirY * 1.35;
      const endX = impactX - dirX * 1.45;
      const endY = impactY - dirY * 1.45;
      const knockDir = moon.dr >= 0 ? 1 : -1;
      this.asteroid = {
        active: true,
        phase: "warning",
        targetMoon,
        timeToImpact: warningRealSec,
        progress: 0,
        x: startX,
        y: startY,
        startX,
        startY,
        endX,
        endY,
        impactX,
        impactY,
        impulseApplied: false,
        knockDir
      };
      this.selectedMoon = targetMoon;
      this.emit("asteroidWarning", targetMoon);
      this.maybeTriggerConcept("perturbation");
      this.emit("stateChanged");
    }
    /**
     * Advance simulation by dtReal seconds (real-time frame delta).
     */
    step(dtReal) {
      const clampedDt = Math.min(dtReal, 0.1);
      if (this.swapFlashTimer > 0) {
        this.swapFlashTimer = Math.max(0, this.swapFlashTimer - clampedDt);
      }
      if (this.janus.nudgeFlash > 0) {
        this.janus.nudgeFlash = Math.max(0, this.janus.nudgeFlash - clampedDt);
      }
      if (this.epimetheus.nudgeFlash > 0) {
        this.epimetheus.nudgeFlash = Math.max(0, this.epimetheus.nudgeFlash - clampedDt);
      }
      if (this.screen === "title") {
        this.integrateFixed(clampedDt * 1.1, false);
        return;
      }
      if (this.screen !== "playing" || this.pausedForModal || this.timeScale === 0) {
        return;
      }
      const effectiveScale = this.tutorialStep >= 0 ? 0.85 : this.timeScale;
      this.integrateFixed(clampedDt * effectiveScale, this.tutorialStep < 0);
    }
    integrateFixed(scaledRealDt, allowHazards) {
      const FIXED_DT = 1 / 120;
      this.subStepAccum += scaledRealDt;
      let steps = 0;
      while (this.subStepAccum >= FIXED_DT && steps < 32) {
        this.subStepAccum -= FIXED_DT;
        this.subStep(FIXED_DT, allowHazards);
        steps++;
        if (this.screen !== "playing" && this.screen !== "title") break;
      }
    }
    subStep(dtReal, allowHazards) {
      const dtYears = dtReal / _OrbitalSimulation.SIM_SECONDS_PER_YEAR;
      this.simYears += dtYears;
      if (this.swapCooldownYears > 0) {
        this.swapCooldownYears = Math.max(0, this.swapCooldownYears - dtYears);
      }
      const { fJ, fE } = this.getMassFractions();
      const dTheta = wrapAngle(this.epimetheus.theta - this.janus.theta);
      const distSq = 2 * (1 - Math.cos(dTheta)) + _OrbitalSimulation.SOFTENING_SQ;
      const gravTorque = _OrbitalSimulation.G_EFF * Math.sin(dTheta) / Math.pow(distSq, 1.5);
      this.janus.dr += (fJ * gravTorque + this.janus.vr) * dtYears;
      this.epimetheus.dr += (-fE * gravTorque + this.epimetheus.vr) * dtYears;
      const vrDecay = Math.exp(-0.55 * dtYears);
      this.janus.vr *= vrDecay;
      this.epimetheus.vr *= vrDecay;
      this.janus.theta = wrapAngle(
        this.janus.theta - _OrbitalSimulation.K_SHEAR * this.janus.dr * dtYears
      );
      this.epimetheus.theta = wrapAngle(
        this.epimetheus.theta - _OrbitalSimulation.K_SHEAR * this.epimetheus.dr * dtYears
      );
      if (this.screen === "playing" && this.energy < this.maxEnergy) {
        this.energy = Math.min(this.maxEnergy, this.energy + dtYears * 1.4);
      }
      this.updateIdealOffsets();
      const sep = this.epimetheus.dr - this.janus.dr;
      const newSign = sep >= 0 ? 1 : -1;
      if (newSign !== this.lastSignSep && Math.abs(sep) > 0.015 && this.swapCooldownYears <= 0) {
        this.lastSignSep = newSign;
        this.swapCooldownYears = 1.6;
        if (this.screen === "playing") {
          this.cleanSwaps += 1;
          if (this.cleanSwaps > this.bestSwaps) {
            this.bestSwaps = this.cleanSwaps;
          }
          const gain = 25;
          this.energy = Math.min(this.maxEnergy, this.energy + gain);
          this.swapFlashTimer = 2;
          this.emit("swap", this.cleanSwaps, gain);
          this.maybeTriggerConcept("lane_swap");
          this.emit("stateChanged");
        }
      }
      this.trailTimer += dtReal;
      if (this.trailTimer >= 0.045) {
        this.trailTimer = 0;
        this.recordTrailPoints();
      }
      if (allowHazards && this.screen === "playing") {
        if (!this.asteroid.active && this.simYears >= this.nextAsteroidAtYear) {
          this.spawnRogueAsteroid();
          this.nextAsteroidAtYear = this.simYears + 5.2;
        } else if (this.asteroid.active) {
          this.stepAsteroid(dtReal);
        }
        this.checkOrbitIntegrity();
      }
    }
    stepAsteroid(dtReal) {
      const a = this.asteroid;
      if (a.phase === "warning") {
        a.timeToImpact -= dtReal;
        if (a.timeToImpact <= 0) {
          a.phase = "flyby";
          a.progress = 0;
        }
        return;
      }
      a.progress += dtReal / 1.8;
      const t = Math.min(1, a.progress);
      a.x = a.startX + (a.endX - a.startX) * t;
      a.y = a.startY + (a.endY - a.startY) * t;
      if (!a.impulseApplied && t >= 0.48) {
        a.impulseApplied = true;
        const moon = this.getMoon(a.targetMoon);
        const knockStrength = 0.145;
        moon.dr += a.knockDir * knockStrength;
        moon.vr += a.knockDir * 0.085;
        this.updateIdealOffsets();
        this.emit("asteroidImpact", a.targetMoon, a.knockDir);
        this.emit("stateChanged");
      }
      if (a.progress >= 1) {
        a.active = false;
        this.emit("stateChanged");
      }
    }
    updateIdealOffsets() {
      const { fJ, fE } = this.getMassFractions();
      const sepSign = this.epimetheus.dr - this.janus.dr >= 0 ? 1 : -1;
      this.janus.idealDr = -fJ * _OrbitalSimulation.NOMINAL_SEP * sepSign;
      this.epimetheus.idealDr = fE * _OrbitalSimulation.NOMINAL_SEP * sepSign;
      this.janus.offTrackError = Math.abs(this.janus.dr - this.janus.idealDr);
      this.epimetheus.offTrackError = Math.abs(this.epimetheus.dr - this.epimetheus.idealDr);
    }
    checkOrbitIntegrity() {
      const jx = Math.cos(this.janus.theta) * (1 + this.janus.dr);
      const jy = Math.sin(this.janus.theta) * (1 + this.janus.dr);
      const ex = Math.cos(this.epimetheus.theta) * (1 + this.epimetheus.dr);
      const ey = Math.sin(this.epimetheus.theta) * (1 + this.epimetheus.dr);
      const dist = Math.hypot(ex - jx, ey - jy);
      if (dist < _OrbitalSimulation.COLLISION_DIST) {
        this.triggerOrbitLost("collision", "Janus & Epimetheus");
        return;
      }
      if (Math.abs(this.janus.dr) > _OrbitalSimulation.MAX_SAFE_OFFSET) {
        this.triggerOrbitLost("escape", "Janus");
        return;
      }
      if (Math.abs(this.epimetheus.dr) > _OrbitalSimulation.MAX_SAFE_OFFSET) {
        this.triggerOrbitLost("escape", "Epimetheus");
      }
    }
    triggerOrbitLost(reason, moonName) {
      this.screen = "gameover";
      this.orbitLostReason = reason;
      this.lostMoonName = moonName;
      this.asteroid.active = false;
      this.emit("orbitLost", reason, moonName);
      this.emit("stateChanged");
    }
    recordTrailPoints() {
      const maxLen = 190;
      this.janus.trail.push({ r: 1 + this.janus.dr, theta: this.janus.theta });
      if (this.janus.trail.length > maxLen) this.janus.trail.shift();
      this.epimetheus.trail.push({ r: 1 + this.epimetheus.dr, theta: this.epimetheus.theta });
      if (this.epimetheus.trail.length > maxLen) this.epimetheus.trail.shift();
    }
    getSnapshot() {
      return {
        screen: this.screen,
        simYears: this.simYears,
        cleanSwaps: this.cleanSwaps,
        bestSwaps: this.bestSwaps,
        score: this.score,
        energy: this.energy,
        maxEnergy: this.maxEnergy,
        massRatio: this.massRatio,
        timeScale: this.timeScale,
        selectedMoon: this.selectedMoon,
        janusInner: this.janus.dr < this.epimetheus.dr,
        swapFlashTimer: this.swapFlashTimer,
        orbitLostReason: this.orbitLostReason,
        lostMoonName: this.lostMoonName,
        tutorialStep: this.tutorialStep,
        activeConcept: this.activeConcept,
        janus: this.janus,
        epimetheus: this.epimetheus,
        asteroid: this.asteroid
      };
    }
  };

  // src/scenes/OrbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var OrbitalScene = class extends import_phaser.default.Scene {
    sim;
    onUserInteraction;
    bgImage;
    trackGfx;
    fxGfx;
    saturnSprite;
    janusSprite;
    epimetheusSprite;
    asteroidSprite;
    janusLabel;
    epimetheusLabel;
    asteroidLabel;
    centerX = 640;
    centerY = 360;
    orbitRadiusPx = 220;
    draggingMoon = null;
    dragCurrentX = 0;
    dragCurrentY = 0;
    particles = [];
    pulseClock = 0;
    gamepadCooldown = 0;
    resizeHandler;
    swapListener;
    impactListener;
    nudgeListener;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    bindSimulation(sim, onUserInteraction) {
      this.sim = sim;
      this.onUserInteraction = onUserInteraction;
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_bg.png");
      this.load.image("saturn", "assets/sprites/saturn.png");
      this.load.image("janus", "assets/sprites/janus.png");
      this.load.image("epimetheus", "assets/sprites/epimetheus.png");
      this.load.image("asteroid", "assets/sprites/asteroid.png");
    }
    create() {
      this.particles = [];
      this.draggingMoon = null;
      this.pulseClock = 0;
      this.bgImage = this.add.image(0, 0, "space_bg").setOrigin(0.5);
      this.trackGfx = this.add.graphics();
      this.saturnSprite = this.add.image(0, 0, "saturn").setOrigin(0.5);
      this.janusSprite = this.add.image(0, 0, "janus").setOrigin(0.5);
      this.epimetheusSprite = this.add.image(0, 0, "epimetheus").setOrigin(0.5);
      this.asteroidSprite = this.add.image(0, 0, "asteroid").setOrigin(0.5).setVisible(false);
      this.fxGfx = this.add.graphics();
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#edf6ff",
        stroke: "#040a18",
        strokeThickness: 4
      };
      this.janusLabel = this.add.text(0, 0, "JANUS", { ...labelStyle, color: "#79f2ff" }).setOrigin(0.5, 0);
      this.epimetheusLabel = this.add.text(0, 0, "EPIMETHEUS", { ...labelStyle, color: "#ffd984" }).setOrigin(0.5, 0);
      this.asteroidLabel = this.add.text(0, 0, "", { ...labelStyle, color: "#ff8a7a", fontSize: "13px" }).setOrigin(0.5, 1).setVisible(false);
      this.updateLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.on("pointerdown", (pointer) => {
        this.onUserInteraction?.();
        if (!this.sim || this.sim.screen !== "playing" || this.sim.pausedForModal) return;
        const hitMoon = this.findMoonAt(pointer.x, pointer.y);
        if (hitMoon) {
          this.sim.selectMoon(hitMoon);
          this.draggingMoon = hitMoon;
          this.dragCurrentX = pointer.x;
          this.dragCurrentY = pointer.y;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.draggingMoon && pointer.isDown) {
          this.dragCurrentX = pointer.x;
          this.dragCurrentY = pointer.y;
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.draggingMoon) return;
        const moonId = this.draggingMoon;
        this.draggingMoon = null;
        const moonPos = this.moonToScreen(moonId);
        const dx = pointer.x - moonPos.x;
        const dy = pointer.y - moonPos.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= 18) {
          const normDx = dx / this.orbitRadiusPx;
          const normDy = dy / this.orbitRadiusPx;
          this.sim.applyVectorNudge(moonId, normDx, normDy);
        }
      });
      if (this.sim) {
        this.swapListener = () => {
          const jPos = this.moonToScreen("janus");
          const ePos = this.moonToScreen("epimetheus");
          const midX = (jPos.x + ePos.x) * 0.5;
          const midY = (jPos.y + ePos.y) * 0.5;
          this.spawnBurst(midX, midY, 6222518, 22);
          this.spawnBurst(jPos.x, jPos.y, 6088959, 12);
          this.spawnBurst(ePos.x, ePos.y, 16763491, 12);
        };
        this.impactListener = (targetMoon) => {
          const pos = this.moonToScreen(targetMoon);
          this.spawnBurst(pos.x, pos.y, 16739159, 24);
          this.cameras.main.shake(180, 5e-3);
        };
        this.nudgeListener = (moonId, _cost, isStabilize) => {
          const pos = this.moonToScreen(moonId);
          this.spawnBurst(pos.x, pos.y, isStabilize ? 6222518 : 6088959, 16);
        };
        this.sim.on("swap", this.swapListener);
        this.sim.on("asteroidImpact", this.impactListener);
        this.sim.on("nudge", this.nudgeListener);
      }
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.sim) {
          if (this.swapListener) this.sim.off("swap", this.swapListener);
          if (this.impactListener) this.sim.off("asteroidImpact", this.impactListener);
          if (this.nudgeListener) this.sim.off("nudge", this.nudgeListener);
        }
      });
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.08);
      this.pulseClock += dt;
      this.sim.step(dt);
      this.pollGamepad(dt);
      this.updateParticles(dt);
      this.renderOrbitalWorld();
    }
    updateLayout(width, height) {
      this.centerX = width * 0.5;
      const isPortrait = height > width * 1.1;
      this.centerY = isPortrait ? height * 0.45 : height * 0.5;
      const topReserve = height < 460 ? 52 : 82;
      const bottomReserve = isPortrait ? 185 : height < 460 ? 64 : 112;
      const usableH = Math.max(180, height - topReserve - bottomReserve);
      const usableW = Math.max(220, width - 48);
      const minDim = Math.min(usableW, usableH);
      this.orbitRadiusPx = Math.max(85, Math.min(275, minDim * 0.365));
      if (this.bgImage) {
        this.bgImage.setPosition(width * 0.5, height * 0.5);
        const scaleX = width / this.bgImage.width;
        const scaleY = height / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      if (this.saturnSprite) {
        this.saturnSprite.setPosition(this.centerX, this.centerY);
        const saturnTargetPx = this.orbitRadiusPx * 0.88;
        this.saturnSprite.setScale(saturnTargetPx / 512);
      }
      const moonBasePx = Math.max(24, Math.min(44, this.orbitRadiusPx * 0.175));
      if (this.janusSprite) {
        this.janusSprite.setScale(moonBasePx * 1.06 / 256);
      }
      if (this.epimetheusSprite) {
        this.epimetheusSprite.setScale(moonBasePx * 0.9 / 256);
      }
      if (this.asteroidSprite) {
        this.asteroidSprite.setScale(moonBasePx * 0.88 / 256);
      }
    }
    moonToScreen(moonId) {
      const m = this.sim.getMoon(moonId);
      const rPx = (1 + m.dr) * this.orbitRadiusPx;
      return {
        x: this.centerX + Math.cos(m.theta) * rPx,
        y: this.centerY + Math.sin(m.theta) * rPx
      };
    }
    findMoonAt(px, py) {
      const hitRadius = Math.max(36, this.orbitRadiusPx * 0.19);
      const jPos = this.moonToScreen("janus");
      const ePos = this.moonToScreen("epimetheus");
      const dJ = Math.hypot(px - jPos.x, py - jPos.y);
      const dE = Math.hypot(px - ePos.x, py - ePos.y);
      if (dJ <= hitRadius && dJ <= dE) return "janus";
      if (dE <= hitRadius) return "epimetheus";
      return null;
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      if (this.sim.screen !== "playing" || this.sim.pausedForModal) return;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      if (pad.buttons[0]?.pressed) {
        this.sim.applyStabilizeNudge(this.sim.selectedMoon);
        this.gamepadCooldown = 0.35;
      } else if (pad.buttons[1]?.pressed) {
        this.sim.selectMoon(this.sim.selectedMoon === "janus" ? "epimetheus" : "janus");
        this.gamepadCooldown = 0.3;
      } else if (pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.6) {
        this.sim.applyDirectionalNudge(this.sim.selectedMoon, 0.07);
        this.gamepadCooldown = 0.3;
      } else if (pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.6) {
        this.sim.applyDirectionalNudge(this.sim.selectedMoon, -0.07);
        this.gamepadCooldown = 0.3;
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.35;
        const spd = 35 + Math.random() * 95;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
          color,
          size: 2.2 + Math.random() * 2.5
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }
    renderOrbitalWorld() {
      const g = this.trackGfx;
      const fx = this.fxGfx;
      g.clear();
      fx.clear();
      const cx = this.centerX;
      const cy = this.centerY;
      const R0 = this.orbitRadiusPx;
      const { fJ, fE } = this.sim.getMassFractions();
      const sep = OrbitalSimulation.NOMINAL_SEP;
      const safeInner = (1 - OrbitalSimulation.MAX_SAFE_OFFSET) * R0;
      const safeOuter = (1 + OrbitalSimulation.MAX_SAFE_OFFSET) * R0;
      g.lineStyle(1, 3892121, 0.22);
      g.strokeCircle(cx, cy, safeInner);
      g.strokeCircle(cx, cy, safeOuter);
      g.lineStyle(1.2, 7583487, 0.22);
      for (let i = 0; i < 36; i++) {
        const ang = i / 36 * Math.PI * 2;
        const rA = R0 - 4;
        const rB = R0 + 4;
        g.beginPath();
        g.moveTo(cx + Math.cos(ang) * rA, cy + Math.sin(ang) * rA);
        g.lineTo(cx + Math.cos(ang) * rB, cy + Math.sin(ang) * rB);
        g.strokePath();
      }
      this.drawDashedCircle(g, cx, cy, R0, 7977215, 0.34, 48);
      const jInnerR = (1 - fJ * sep) * R0;
      const jOuterR = (1 + fJ * sep) * R0;
      const eInnerR = (1 - fE * sep) * R0;
      const eOuterR = (1 + fE * sep) * R0;
      this.drawHorseshoeGuide(g, cx, cy, eInnerR, eOuterR, 16763491, 0.22, 0.38);
      this.drawHorseshoeGuide(g, cx, cy, jInnerR, jOuterR, 6088959, 0.26, 0.38);
      this.drawMoonTrail(g, this.sim.epimetheus.trail, 16763491);
      this.drawMoonTrail(g, this.sim.janus.trail, 6088959);
      this.saturnSprite.rotation += 12e-4;
      const jPos = this.moonToScreen("janus");
      const ePos = this.moonToScreen("epimetheus");
      this.janusSprite.setPosition(jPos.x, jPos.y);
      this.janusSprite.rotation = this.sim.janus.theta + 0.5;
      this.epimetheusSprite.setPosition(ePos.x, ePos.y);
      this.epimetheusSprite.rotation = this.sim.epimetheus.theta + 1.2;
      this.drawMoonDecorations(fx, "janus", jPos.x, jPos.y, 6088959);
      this.drawMoonDecorations(fx, "epimetheus", ePos.x, ePos.y, 16763491);
      const labelOffset = Math.max(20, R0 * 0.125);
      this.janusLabel.setPosition(jPos.x, jPos.y + labelOffset);
      this.epimetheusLabel.setPosition(ePos.x, ePos.y + labelOffset);
      const distPx = Math.hypot(ePos.x - jPos.x, ePos.y - jPos.y);
      const swapRangePx = R0 * 0.72;
      if (distPx < swapRangePx || this.sim.swapFlashTimer > 0) {
        const proximity = Math.max(0, 1 - distPx / swapRangePx);
        const beamAlpha = Math.min(0.9, Math.max(proximity * 0.75, this.sim.swapFlashTimer * 0.45));
        fx.lineStyle(6, 6222518, beamAlpha * 0.3);
        fx.beginPath();
        fx.moveTo(jPos.x, jPos.y);
        fx.lineTo(ePos.x, ePos.y);
        fx.strokePath();
        fx.lineStyle(2, 12124144, beamAlpha);
        fx.beginPath();
        fx.moveTo(jPos.x, jPos.y);
        fx.lineTo(ePos.x, ePos.y);
        fx.strokePath();
      }
      const ast = this.sim.asteroid;
      if (ast.active) {
        const sx = cx + ast.startX * R0;
        const sy = cy + ast.startY * R0;
        const ex = cx + ast.endX * R0;
        const ey = cy + ast.endY * R0;
        const ix = cx + ast.impactX * R0;
        const iy = cy + ast.impactY * R0;
        this.drawDashedLine(fx, sx, sy, ex, ey, 16739159, 0.72, 10, 8);
        const pulse = 1 + 0.18 * Math.sin(this.pulseClock * 9);
        fx.lineStyle(2, 16739159, 0.85);
        fx.strokeCircle(ix, iy, 16 * pulse);
        fx.lineStyle(1.5, 16757671, 0.6);
        fx.strokeCircle(ix, iy, 25 * pulse);
        if (ast.phase === "warning") {
          this.asteroidSprite.setVisible(false);
          this.asteroidLabel.setVisible(true).setPosition(ix, iy - 22).setText(`ROGUE ASTEROID ${Math.max(0.1, ast.timeToImpact).toFixed(1)}s`);
        } else {
          const ax = cx + ast.x * R0;
          const ay = cy + ast.y * R0;
          this.asteroidSprite.setVisible(true).setPosition(ax, ay);
          this.asteroidSprite.rotation += 0.08;
          this.asteroidLabel.setVisible(true).setPosition(ax, ay - 22).setText("ROGUE ASTEROID");
        }
      } else {
        this.asteroidSprite.setVisible(false);
        this.asteroidLabel.setVisible(false);
      }
      if (this.draggingMoon) {
        const origin = this.moonToScreen(this.draggingMoon);
        const dx = this.dragCurrentX - origin.x;
        const dy = this.dragCurrentY - origin.y;
        const len = Math.hypot(dx, dy);
        if (len >= 12) {
          const clampedLen = Math.min(len, 110);
          const ux = dx / len;
          const uy = dy / len;
          const tipX = origin.x + ux * clampedLen;
          const tipY = origin.y + uy * clampedLen;
          fx.lineStyle(4, 6222518, 0.9);
          fx.beginPath();
          fx.moveTo(origin.x, origin.y);
          fx.lineTo(tipX, tipY);
          fx.strokePath();
          const headLen = 12;
          const a1 = Math.atan2(uy, ux) + 2.55;
          const a2 = Math.atan2(uy, ux) - 2.55;
          fx.fillStyle(6222518, 0.95);
          fx.fillTriangle(
            tipX,
            tipY,
            tipX + Math.cos(a1) * headLen,
            tipY + Math.sin(a1) * headLen,
            tipX + Math.cos(a2) * headLen,
            tipY + Math.sin(a2) * headLen
          );
        }
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        fx.fillStyle(p.color, alpha);
        fx.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
    drawMoonDecorations(fx, moonId, x, y, color) {
      const m = this.sim.getMoon(moonId);
      const isSelected = this.sim.selectedMoon === moonId && this.sim.screen === "playing";
      const baseR = Math.max(18, this.orbitRadiusPx * 0.115);
      if (isSelected) {
        const pulse = 1 + 0.08 * Math.sin(this.pulseClock * 5);
        fx.lineStyle(2, color, 0.85);
        fx.strokeCircle(x, y, baseR * 1.25 * pulse);
      }
      if (m.nudgeFlash > 0) {
        const expand = 1 + (0.65 - m.nudgeFlash) * 1.5;
        fx.lineStyle(3, 6222518, Math.min(1, m.nudgeFlash * 1.6));
        fx.strokeCircle(x, y, baseR * expand);
      }
      if (m.offTrackError > 0.055 && this.sim.screen === "playing") {
        const severity = Math.min(1, (m.offTrackError - 0.055) / 0.16);
        const alertColor = severity > 0.5 ? 16739159 : 16763491;
        const pulse = 1 + 0.16 * Math.sin(this.pulseClock * 10);
        fx.lineStyle(2.5, alertColor, 0.9);
        fx.strokeCircle(x, y, baseR * 1.45 * pulse);
        const idealR = (1 + m.idealDr) * this.orbitRadiusPx;
        const ix = this.centerX + Math.cos(m.theta) * idealR;
        const iy = this.centerY + Math.sin(m.theta) * idealR;
        fx.lineStyle(2, 6222518, 0.85);
        fx.beginPath();
        fx.moveTo(x, y);
        fx.lineTo(ix, iy);
        fx.strokePath();
        fx.fillStyle(6222518, 0.9);
        fx.fillCircle(ix, iy, 4.5);
      }
    }
    drawHorseshoeGuide(g, cx, cy, innerR, outerR, color, alpha, gapAngle) {
      const midR = (innerR + outerR) * 0.5;
      const capR = Math.max(2, (outerR - innerR) * 0.5);
      const cap1X = cx + Math.cos(gapAngle) * midR;
      const cap1Y = cy + Math.sin(gapAngle) * midR;
      const cap2X = cx + Math.cos(-gapAngle) * midR;
      const cap2Y = cy + Math.sin(-gapAngle) * midR;
      const strokePass = (width, passAlpha) => {
        g.lineStyle(width, color, passAlpha);
        g.beginPath();
        g.arc(cx, cy, innerR, gapAngle, Math.PI * 2 - gapAngle, false);
        g.strokePath();
        g.beginPath();
        g.arc(cx, cy, outerR, gapAngle, Math.PI * 2 - gapAngle, false);
        g.strokePath();
        g.beginPath();
        g.arc(cap1X, cap1Y, capR, gapAngle - Math.PI, gapAngle, false);
        g.strokePath();
        g.beginPath();
        g.arc(cap2X, cap2Y, capR, -gapAngle, -gapAngle + Math.PI, false);
        g.strokePath();
      };
      strokePass(7, alpha * 0.25);
      strokePass(2.5, alpha);
    }
    drawMoonTrail(g, trail, color) {
      if (trail.length < 2) return;
      const cx = this.centerX;
      const cy = this.centerY;
      const R0 = this.orbitRadiusPx;
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const t = i / trail.length;
        const x0 = cx + Math.cos(p0.theta) * p0.r * R0;
        const y0 = cy + Math.sin(p0.theta) * p0.r * R0;
        const x1 = cx + Math.cos(p1.theta) * p1.r * R0;
        const y1 = cy + Math.sin(p1.theta) * p1.r * R0;
        g.lineStyle(1.5 + t * 3.5, color, t * 0.8);
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.strokePath();
      }
    }
    drawDashedCircle(g, cx, cy, r, color, alpha, segments) {
      g.lineStyle(1.2, color, alpha);
      const step = Math.PI * 2 / segments;
      for (let i = 0; i < segments; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.55;
        g.beginPath();
        g.arc(cx, cy, r, a0, a1, false);
        g.strokePath();
      }
    }
    drawDashedLine(g, x0, y0, x1, y1, color, alpha, dashLen, gapLen) {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const total = Math.hypot(dx, dy);
      if (total < 1) return;
      const ux = dx / total;
      const uy = dy / total;
      g.lineStyle(2.2, color, alpha);
      let dist = 0;
      while (dist < total) {
        const segEnd = Math.min(total, dist + dashLen);
        g.beginPath();
        g.moveTo(x0 + ux * dist, y0 + uy * dist);
        g.lineTo(x0 + ux * segEnd, y0 + uy * segEnd);
        g.strokePath();
        dist += dashLen + gapLen;
      }
    }
  };

  // src/education.ts
  var TUTORIAL_STEPS = [
    {
      badge: "Step 1 of 3 \xB7 Rotating Frame",
      title: "Welcome to Saturn\u2019s Orbital Dance!",
      body: "Instead of watching Saturn\u2019s moons blur in fast circles, our camera spins along with their average orbit. In this rotating frame, Janus (cyan) and Epimetheus (gold) trace glowing horseshoe tracks!",
      hint: "Inner lane = orbits faster (counter-clockwise). Outer lane = orbits slower (clockwise).",
      cta: "Next \u2192"
    },
    {
      badge: "Step 2 of 3 \xB7 Co-Orbital Swap",
      title: "Polite Dancers Every 4 Years",
      body: "Because the inner moon moves faster, it catches up to the outer moon every ~4 simulated years. Gravity tugs them: the inner moon gains energy and rises to the outer lane, while the outer moon drops inward\u2014no collision!",
      hint: "Each clean swap earns +25 Orbital Energy and increases your Clean Swaps score.",
      cta: "Next \u2192"
    },
    {
      badge: "Step 3 of 3 \xB7 Energy Nudges",
      title: "Defend Against Rogue Asteroids",
      body: "Watch for dashed red warning paths! A passing rogue asteroid will knock a moon slightly off its horseshoe track. Spend Orbital Energy by dragging from the moon or pressing Inward / Outward / Stabilize to guide it safely back.",
      hint: "You can also test different Mass Ratios anytime to see how horseshoe widths change!",
      cta: "Start!"
    }
  ];
  var CONCEPT_POPUPS = {
    rotating_frame: {
      id: "rotating_frame",
      tag: "Orbital Concept \xB7 Perspective",
      title: "Rotating Reference Frame",
      body: "Imagine standing on a merry-go-round while watching two friends walk around it. By spinning our view at the moons\u2019 average speed, their circular orbits turn into clear horseshoe-shaped paths.",
      fact: "Real-World Astronomy: Mission planners at NASA and ESA use rotating frames to plot Lagrange points and co-orbital paths for space telescopes.",
      glossaryTerm: "Rotating Reference Frame",
      glossaryShort: "A spinning point of view that rotates at the same average speed as an orbit, making relative motion easy to see."
    },
    lane_swap: {
      id: "lane_swap",
      tag: "Orbital Concept \xB7 Co-Orbital Dance",
      title: "Clean Horseshoe Lane Swap!",
      body: "You just witnessed a co-orbital exchange! As the faster inner moon approached from behind, gravity pulled it forward\u2014giving it energy to climb into the slower outer lane. Meanwhile, the outer moon lost energy and dropped into the faster inner lane.",
      fact: "Real Saturn Fact: Janus and Epimetheus really trade lanes every 4 years, never getting closer than about 15,000 km!",
      glossaryTerm: "Co-Orbital / Horseshoe Orbit",
      glossaryShort: "Two moons sharing nearly the same orbit that swap inner and outer lanes via gravity, tracing U-shaped horseshoe paths."
    },
    mass_ratio: {
      id: "mass_ratio",
      tag: "Orbital Concept \xB7 Gravity & Leverage",
      title: "Mass Ratio & Conservation",
      body: "Changing the mass ratio changes how far each moon shifts during a swap. Like a seesaw, the lighter moon moves much farther radially while the heavier moon barely budges!",
      fact: "Real Saturn Fact: Janus is about 4 times more massive than Epimetheus, so Epimetheus shifts ~80 km each swap while Janus only shifts ~20 km.",
      glossaryTerm: "Mass Ratio",
      glossaryShort: "Comparing how heavy one moon is to its partner. The lighter moon takes a wider swing during every lane swap."
    },
    perturbation: {
      id: "perturbation",
      tag: "Alert \xB7 Gravitational Perturbation",
      title: "Rogue Asteroid Incoming!",
      body: "A rogue third body is sweeping through Saturn\u2019s outer ring zone! Its gravity will tug one moon slightly off its clean horseshoe track. Watch the dashed trajectory line and prepare to nudge the moon back.",
      fact: 'Real-World Science: Even a tiny gravitational "perturbation" (nudge) from a passing body can slowly build up and destabilize an orbit if left uncorrected.',
      glossaryTerm: "Gravitational Perturbation",
      glossaryShort: "An outside gravitational pull from a third object (like a rogue asteroid) that nudges a moon off its ideal path."
    },
    energy_nudge: {
      id: "energy_nudge",
      tag: "Orbital Concept \xB7 Delta-v Maneuver",
      title: "Orbital Energy Nudge",
      body: "Your thruster nudge added or removed orbital energy (called delta-v) to steer the moon back onto its glowing horseshoe corridor. Keeping both moons near their ideal lanes preserves 1:1 orbital resonance!",
      fact: 'Real Spacecraft Workflow: Satellites perform small "station-keeping" thruster burns just like this to stay safely in their assigned orbital lanes.',
      glossaryTerm: "Orbital Resonance & Delta-v",
      glossaryShort: "Resonance is a repeating gravitational rhythm; delta-v is a controlled speed or energy nudge used to keep an orbit stable."
    }
  };
  var GLOSSARY_ORDER = [
    "rotating_frame",
    "lane_swap",
    "mass_ratio",
    "perturbation",
    "energy_nudge"
  ];

  // src/uiController.ts
  var STORAGE_KEY = "horseshoe_moon_dance_v1";
  var UIController = class {
    sim;
    audio;
    audioStarted = false;
    lastBannerText = "";
    bannerTimer = 0;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    alertBanner = document.getElementById("alert-banner");
    tutorialCard = document.getElementById("tutorial-card");
    conceptModal = document.getElementById("concept-modal");
    glossaryModal = document.getElementById("glossary-modal");
    gameoverModal = document.getElementById("gameover-modal");
    statYears = document.getElementById("stat-years");
    statSwaps = document.getElementById("stat-swaps");
    statEnergyText = document.getElementById("stat-energy-text");
    energyBarFill = document.getElementById("energy-bar-fill");
    laneStatusText = document.getElementById("lane-status-text");
    massSlider = document.getElementById("mass-ratio-slider");
    massReadout = document.getElementById("mass-ratio-readout");
    selectedMoonBadge = document.getElementById("selected-moon-badge");
    btnSelectJanus = document.getElementById("btn-select-janus");
    btnSelectEpimetheus = document.getElementById("btn-select-epimetheus");
    btnNudgeIn = document.getElementById("btn-nudge-in");
    btnNudgeOut = document.getElementById("btn-nudge-out");
    btnNudgeStabilize = document.getElementById("btn-nudge-stabilize");
    btnMute = document.getElementById("btn-mute");
    nudgeHintLine = document.getElementById("nudge-hint-line");
    speedButtons = {
      0: document.getElementById("btn-speed-0"),
      1: document.getElementById("btn-speed-1"),
      2: document.getElementById("btn-speed-2"),
      4: document.getElementById("btn-speed-4")
    };
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.populateGlossary();
      this.bindControls();
      this.bindSimEvents();
      this.adaptTouchCopy();
      this.syncUI();
    }
    unlockAudio() {
      this.audio.unlock();
      if (!this.audioStarted) {
        this.audioStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playClick() {
      this.unlockAudio();
      this.audio.playSfx("click", { volume: 0.45, minGapMs: 40 });
    }
    adaptTouchCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.nudgeHintLine.textContent = "Tip: Drag directly from a moon to aim a nudge, or tap buttons.";
      }
    }
    populateGlossary() {
      const list = document.getElementById("glossary-list");
      list.innerHTML = GLOSSARY_ORDER.map((id) => {
        const c = CONCEPT_POPUPS[id];
        return `
        <div class="glossary-item">
          <div class="glossary-term">${c.glossaryTerm}</div>
          <div class="glossary-def">${c.glossaryShort}</div>
        </div>
      `;
      }).join("");
    }
    bindControls() {
      document.getElementById("btn-start-game").addEventListener("click", () => {
        this.playClick();
        this.startGame(true);
      });
      document.getElementById("btn-start-sandbox").addEventListener("click", () => {
        this.playClick();
        this.startGame(false);
      });
      document.getElementById("btn-tut-next").addEventListener("click", () => {
        this.playClick();
        if (this.sim.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.sim.tutorialStep += 1;
        } else {
          this.sim.tutorialStep = -1;
        }
        this.syncUI();
      });
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.playClick();
        this.sim.tutorialStep = -1;
        this.syncUI();
      });
      document.getElementById("btn-concept-close").addEventListener("click", () => {
        this.playClick();
        this.sim.dismissConcept();
        this.syncUI();
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.playClick();
        this.sim.pausedForModal = true;
        this.glossaryModal.classList.remove("hidden");
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.playClick();
        this.glossaryModal.classList.add("hidden");
        if (!this.sim.activeConcept) {
          this.sim.pausedForModal = false;
        }
      });
      for (const scale of [0, 1, 2, 4]) {
        this.speedButtons[scale].addEventListener("click", () => {
          this.playClick();
          this.sim.setTimeScale(scale);
          this.syncUI();
        });
      }
      this.btnMute.addEventListener("click", () => {
        this.unlockAudio();
        this.audio.toggleMute();
        this.syncMuteLabel();
      });
      this.massSlider.addEventListener("input", () => {
        this.unlockAudio();
        this.sim.setMassRatio(parseFloat(this.massSlider.value), false);
        this.syncUI();
      });
      this.massSlider.addEventListener("change", () => {
        this.playClick();
        this.sim.setMassRatio(parseFloat(this.massSlider.value), true);
        this.syncUI();
      });
      document.querySelectorAll("[data-ratio]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.playClick();
          const ratio = parseFloat(btn.dataset.ratio || "4");
          this.sim.setMassRatio(ratio, true);
          this.syncUI();
        });
      });
      this.btnSelectJanus.addEventListener("click", () => {
        this.playClick();
        this.sim.selectMoon("janus");
        this.syncUI();
      });
      this.btnSelectEpimetheus.addEventListener("click", () => {
        this.playClick();
        this.sim.selectMoon("epimetheus");
        this.syncUI();
      });
      this.btnNudgeIn.addEventListener("click", () => {
        this.unlockAudio();
        this.sim.applyDirectionalNudge(this.sim.selectedMoon, -0.075);
        this.syncUI();
      });
      this.btnNudgeOut.addEventListener("click", () => {
        this.unlockAudio();
        this.sim.applyDirectionalNudge(this.sim.selectedMoon, 0.075);
        this.syncUI();
      });
      this.btnNudgeStabilize.addEventListener("click", () => {
        this.unlockAudio();
        this.sim.applyStabilizeNudge(this.sim.selectedMoon);
        this.syncUI();
      });
      document.getElementById("btn-retry-game").addEventListener("click", () => {
        this.playClick();
        this.gameoverModal.classList.add("hidden");
        this.sim.reset("playing", true);
        this.sim.tutorialStep = -1;
        this.syncUI();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.playClick();
          this.startGame(true);
          return;
        }
        if (this.sim.screen === "gameover" && (e.key === "Enter" || e.key === "r" || e.key === "R")) {
          e.preventDefault();
          this.playClick();
          this.gameoverModal.classList.add("hidden");
          this.sim.reset("playing", true);
          this.syncUI();
          return;
        }
        if (this.sim.screen !== "playing") return;
        if (this.sim.activeConcept && (e.key === "Enter" || e.key === "Escape")) {
          this.sim.dismissConcept();
          this.syncUI();
          return;
        }
        if (this.sim.pausedForModal) return;
        if (e.key === "1") this.sim.setTimeScale(1);
        else if (e.key === "2") this.sim.setTimeScale(2);
        else if (e.key === "3" || e.key === "4") this.sim.setTimeScale(4);
        else if (e.key === "0" || e.key === "p" || e.key === "P") {
          this.sim.setTimeScale(this.sim.timeScale === 0 ? 1 : 0);
        } else if (e.key === "Tab") {
          e.preventDefault();
          this.sim.selectMoon(this.sim.selectedMoon === "janus" ? "epimetheus" : "janus");
        } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          this.unlockAudio();
          this.sim.applyDirectionalNudge(this.sim.selectedMoon, 0.075);
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          this.unlockAudio();
          this.sim.applyDirectionalNudge(this.sim.selectedMoon, -0.075);
        } else if (e.key === " ") {
          e.preventDefault();
          this.unlockAudio();
          this.sim.applyStabilizeNudge(this.sim.selectedMoon);
        }
        this.syncUI();
      });
    }
    bindSimEvents() {
      this.sim.on("swap", (swaps, energyGain) => {
        this.audio.playSfx("swap", { volume: 0.65 });
        this.showBanner(`Clean Lane Swap #${swaps}! +${energyGain} Orbital Energy`, true, 2.4);
        void saveState(STORAGE_KEY, { bestSwaps: this.sim.bestSwaps });
      });
      this.sim.on("asteroidWarning", (targetMoon) => {
        this.audio.playSfx("alert", { volume: 0.6 });
        const name = targetMoon === "janus" ? "Janus" : "Epimetheus";
        this.showBanner(`WARNING: Rogue Asteroid approaching ${name}!`, false, 3.6);
      });
      this.sim.on("asteroidImpact", (targetMoon) => {
        this.audio.playSfx("impact", { volume: 0.7 });
        const name = targetMoon === "janus" ? "Janus" : "Epimetheus";
        this.showBanner(`${name} knocked off course! Use Orbital Energy to nudge it back!`, false, 3.5);
        navigator.vibrate?.(25);
      });
      this.sim.on("nudge", () => {
        this.audio.playSfx("nudge", { volume: 0.6, minGapMs: 80 });
        navigator.vibrate?.(12);
      });
      this.sim.on("concept", (conceptId) => {
        this.openConceptModal(conceptId);
      });
      this.sim.on("orbitLost", (reason, moonName) => {
        this.audio.playSfx("lost", { volume: 0.7 });
        this.openGameOverModal(reason, moonName);
        void saveState(STORAGE_KEY, { bestSwaps: this.sim.bestSwaps });
      });
      this.sim.on("stateChanged", () => {
        this.syncUI();
      });
    }
    startGame(withTutorial) {
      this.unlockAudio();
      this.titleOverlay.classList.add("hidden");
      this.gameoverModal.classList.add("hidden");
      this.sim.reset("playing", !withTutorial);
      this.sim.tutorialStep = withTutorial ? 0 : -1;
      this.syncUI();
    }
    showBanner(text, isSwap, durationSec) {
      this.lastBannerText = text;
      this.bannerTimer = durationSec;
      this.alertBanner.textContent = text;
      this.alertBanner.classList.toggle("swap-banner", isSwap);
      this.alertBanner.classList.remove("hidden");
    }
    openConceptModal(conceptId) {
      const data = CONCEPT_POPUPS[conceptId];
      document.getElementById("concept-tag").textContent = data.tag;
      document.getElementById("concept-title").textContent = data.title;
      document.getElementById("concept-body").textContent = data.body;
      document.getElementById("concept-fact").textContent = data.fact;
      this.conceptModal.classList.remove("hidden");
    }
    openGameOverModal(reason, moonName) {
      const titleEl = document.getElementById("gameover-title");
      const reasonEl = document.getElementById("gameover-reason");
      const tipEl = document.getElementById("gameover-tip");
      if (reason === "collision") {
        titleEl.textContent = "Moons Collided!";
        reasonEl.textContent = "Janus and Epimetheus approached each other too fast after a gravitational perturbation and crossed inside their safe swap distance.";
        tipEl.textContent = "Choreographer Tip: After a rogue asteroid strikes, spend Orbital Energy to nudge the knocked moon back onto its glowing horseshoe corridor before the next 4-year swap!";
      } else {
        titleEl.textContent = `${moonName} Drifted Out of Resonance!`;
        reasonEl.textContent = `${moonName} drifted too far outside Saturn's shared co-orbital horseshoe zone, breaking the 1:1 orbital dance.`;
        tipEl.textContent = "Choreographer Tip: Watch for the pulsing warning ring and green ideal-track dot on a perturbed moon\u2014use Stabilize or drag toward the dot!";
      }
      document.getElementById("go-years").textContent = this.sim.simYears.toFixed(1);
      document.getElementById("go-swaps").textContent = String(this.sim.cleanSwaps);
      document.getElementById("go-best").textContent = String(this.sim.bestSwaps);
      this.gameoverModal.classList.remove("hidden");
    }
    syncMuteLabel() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
      this.btnMute.classList.toggle("active", !muted);
    }
    tickFrame(dt) {
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0 && !this.sim.asteroid.active) {
          this.alertBanner.classList.add("hidden");
          this.lastBannerText = "";
        }
      }
      if (this.sim.screen === "playing") {
        this.statYears.textContent = this.sim.simYears.toFixed(1);
        this.statSwaps.textContent = String(this.sim.cleanSwaps);
        const energyInt = Math.floor(this.sim.energy);
        this.statEnergyText.textContent = `${energyInt} / ${this.sim.maxEnergy}`;
        this.energyBarFill.style.width = `${this.sim.energy / this.sim.maxEnergy * 100}%`;
        const janusInner = this.sim.janus.dr < this.sim.epimetheus.dr;
        this.laneStatusText.textContent = janusInner ? "Janus Inner \xB7 Epimetheus Outer" : "Epimetheus Inner \xB7 Janus Outer";
        this.btnNudgeIn.disabled = this.sim.energy < 12;
        this.btnNudgeOut.disabled = this.sim.energy < 12;
        this.btnNudgeStabilize.disabled = this.sim.energy < 18;
      }
    }
    syncUI() {
      const isPlaying = this.sim.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", this.sim.screen !== "title");
      this.hudTop.classList.toggle("hidden", !isPlaying);
      this.hudBottom.classList.toggle("hidden", !isPlaying || this.sim.tutorialStep >= 0);
      if (isPlaying && this.sim.tutorialStep >= 0 && this.sim.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[this.sim.tutorialStep];
        document.getElementById("tut-step-badge").textContent = step.badge;
        document.getElementById("tut-title").textContent = step.title;
        document.getElementById("tut-body").textContent = step.body;
        document.getElementById("tut-hint").textContent = step.hint;
        document.getElementById("btn-tut-next").textContent = step.cta;
        this.tutorialCard.classList.remove("hidden");
      } else {
        this.tutorialCard.classList.add("hidden");
      }
      if (!this.sim.activeConcept) {
        this.conceptModal.classList.add("hidden");
      }
      for (const scale of [0, 1, 2, 4]) {
        this.speedButtons[scale].classList.toggle("active", this.sim.timeScale === scale);
      }
      this.massSlider.value = String(this.sim.massRatio);
      this.massReadout.textContent = `${this.sim.massRatio.toFixed(1)} : 1`;
      document.querySelectorAll("[data-ratio]").forEach((btn) => {
        const r = parseFloat(btn.dataset.ratio || "4");
        btn.classList.toggle("active", Math.abs(r - this.sim.massRatio) < 0.05);
      });
      const targetName = this.sim.selectedMoon === "janus" ? "Janus" : "Epimetheus";
      this.selectedMoonBadge.textContent = `Target: ${targetName}`;
      this.selectedMoonBadge.style.color = this.sim.selectedMoon === "janus" ? "var(--cyan)" : "var(--gold)";
      this.btnSelectJanus.classList.toggle("active", this.sim.selectedMoon === "janus");
      this.btnSelectEpimetheus.classList.toggle("active", this.sim.selectedMoon === "epimetheus");
      this.syncMuteLabel();
    }
  };

  // src/main.ts
  var STORAGE_KEY2 = "horseshoe_moon_dance_v1";
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const saved = await loadState(STORAGE_KEY2, { bestSwaps: 0 });
    const sim = new OrbitalSimulation(saved.bestSwaps ?? 0);
    const audio = createAudio({
      bgmVolume: 0.35,
      sfxVolume: 0.7,
      muteStorageKey: "horseshoe_moon_dance_muted"
    });
    void audio.load({
      bgm: "assets/audio/ambient_space.mp3",
      swap: "assets/audio/swap_chime.wav",
      alert: "assets/audio/alert_ping.wav",
      nudge: "assets/audio/nudge_whoosh.wav",
      click: "assets/audio/ui_click.wav",
      impact: "assets/audio/asteroid_hit.wav",
      lost: "assets/audio/orbit_lost.wav"
    });
    const ui = new UIController(sim, audio);
    const orbitalScene = new OrbitalScene();
    orbitalScene.bindSimulation(sim, () => ui.unlockAudio());
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#060b18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [orbitalScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    let lastTs = performance.now();
    const hudLoop = (now) => {
      const dt = Math.min((now - lastTs) / 1e3, 0.1);
      lastTs = now;
      ui.tickFrame(dt);
      requestAnimationFrame(hudLoop);
    };
    requestAnimationFrame(hudLoop);
    window.game = {
      get state() {
        const m = sim.getMoon(sim.selectedMoon);
        return {
          screen: sim.screen,
          score: sim.score,
          lives: sim.screen === "gameover" ? 0 : 1,
          simYears: Number(sim.simYears.toFixed(2)),
          cleanSwaps: sim.cleanSwaps,
          energy: Math.round(sim.energy),
          massRatio: sim.massRatio,
          timeScale: sim.timeScale,
          asteroidActive: sim.asteroid.active,
          player: {
            x: Number((Math.cos(m.theta) * (1 + m.dr)).toFixed(3)),
            y: Number((Math.sin(m.theta) * (1 + m.dr)).toFixed(3)),
            selectedMoon: sim.selectedMoon
          }
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          sim.step(step);
        }
        ui.tickFrame(seconds);
        ui.syncUI();
      },
      pause() {
        sim.setTimeScale(0);
      },
      resume() {
        if (sim.timeScale === 0) sim.setTimeScale(1);
      },
      triggerAsteroidNow() {
        sim.spawnRogueAsteroid();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU1hWG9lNS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvb3JiaXRhbFNpbS50cyIsICIuLi9zcmMvc2NlbmVzL09yYml0YWxTY2VuZS50cyIsICIuLi9zcmMvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy91aUNvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE9yYml0YWxTaW11bGF0aW9uIH0gZnJvbSAnLi9vcmJpdGFsU2ltJztcbmltcG9ydCB7IE9yYml0YWxTY2VuZSB9IGZyb20gJy4vc2NlbmVzL09yYml0YWxTY2VuZSc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpQ29udHJvbGxlcic7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2hvcnNlc2hvZV9tb29uX2RhbmNlX3YxJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBvZmZsaW5lIENoYWtyYVBldGNoIGZvbnQgYmVmb3JlIGNyZWF0aW5nIGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCBBUEkgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPHsgYmVzdFN3YXBzPzogbnVtYmVyIH0+KFNUT1JBR0VfS0VZLCB7IGJlc3RTd2FwczogMCB9KTtcbiAgY29uc3Qgc2ltID0gbmV3IE9yYml0YWxTaW11bGF0aW9uKHNhdmVkLmJlc3RTd2FwcyA/PyAwKTtcblxuICBjb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzUsXG4gICAgc2Z4Vm9sdW1lOiAwLjcsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdob3JzZXNob2VfbW9vbl9kYW5jZV9tdXRlZCcsXG4gIH0pO1xuXG4gIC8vIFByZWxvYWQgQkdNIGFuZCBTRlggYnVmZmVycyAocGxheWJhY2sgYmVnaW5zIHN0cmljdGx5IGFmdGVyIGZpcnN0IHVzZXIgZ2VzdHVyZSlcbiAgdm9pZCBhdWRpby5sb2FkKHtcbiAgICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9zcGFjZS5tcDMnLFxuICAgIHN3YXA6ICdhc3NldHMvYXVkaW8vc3dhcF9jaGltZS53YXYnLFxuICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL2FsZXJ0X3Bpbmcud2F2JyxcbiAgICBudWRnZTogJ2Fzc2V0cy9hdWRpby9udWRnZV93aG9vc2gud2F2JyxcbiAgICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgIGltcGFjdDogJ2Fzc2V0cy9hdWRpby9hc3Rlcm9pZF9oaXQud2F2JyxcbiAgICBsb3N0OiAnYXNzZXRzL2F1ZGlvL29yYml0X2xvc3Qud2F2JyxcbiAgfSk7XG5cbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuICBjb25zdCBvcmJpdGFsU2NlbmUgPSBuZXcgT3JiaXRhbFNjZW5lKCk7XG4gIG9yYml0YWxTY2VuZS5iaW5kU2ltdWxhdGlvbihzaW0sICgpID0+IHVpLnVubG9ja0F1ZGlvKCkpO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYwYjE4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW29yYml0YWxTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIFN5bmMgbGlnaHR3ZWlnaHQgbGl2ZSB0ZWxlbWV0cnkgYXQgYW5pbWF0aW9uIGZyYW1lIHJhdGVcbiAgbGV0IGxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBjb25zdCBodWRMb29wID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gbGFzdFRzKSAvIDEwMDAsIDAuMSk7XG4gICAgbGFzdFRzID0gbm93O1xuICAgIHVpLnRpY2tGcmFtZShkdCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGh1ZExvb3ApO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoaHVkTG9vcCk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvc3RhdGUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgbSA9IHNpbS5nZXRNb29uKHNpbS5zZWxlY3RlZE1vb24pO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzaW0uc2NyZWVuLFxuICAgICAgICBzY29yZTogc2ltLnNjb3JlLFxuICAgICAgICBsaXZlczogc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxLFxuICAgICAgICBzaW1ZZWFyczogTnVtYmVyKHNpbS5zaW1ZZWFycy50b0ZpeGVkKDIpKSxcbiAgICAgICAgY2xlYW5Td2Fwczogc2ltLmNsZWFuU3dhcHMsXG4gICAgICAgIGVuZXJneTogTWF0aC5yb3VuZChzaW0uZW5lcmd5KSxcbiAgICAgICAgbWFzc1JhdGlvOiBzaW0ubWFzc1JhdGlvLFxuICAgICAgICB0aW1lU2NhbGU6IHNpbS50aW1lU2NhbGUsXG4gICAgICAgIGFzdGVyb2lkQWN0aXZlOiBzaW0uYXN0ZXJvaWQuYWN0aXZlLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBOdW1iZXIoKE1hdGguY29zKG0udGhldGEpICogKDEgKyBtLmRyKSkudG9GaXhlZCgzKSksXG4gICAgICAgICAgeTogTnVtYmVyKChNYXRoLnNpbihtLnRoZXRhKSAqICgxICsgbS5kcikpLnRvRml4ZWQoMykpLFxuICAgICAgICAgIHNlbGVjdGVkTW9vbjogc2ltLnNlbGVjdGVkTW9vbixcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoc3RlcCk7XG4gICAgICB9XG4gICAgICB1aS50aWNrRnJhbWUoc2Vjb25kcyk7XG4gICAgICB1aS5zeW5jVUkoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFRpbWVTY2FsZSgwKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGlmIChzaW0udGltZVNjYWxlID09PSAwKSBzaW0uc2V0VGltZVNjYWxlKDEpO1xuICAgIH0sXG4gICAgdHJpZ2dlckFzdGVyb2lkTm93KCkge1xuICAgICAgc2ltLnNwYXduUm9ndWVBc3Rlcm9pZCgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHRJZCxcbiAgTW9vbklkLFxuICBNb29uU3RhdGUsXG4gIE9yYml0TG9zdFJlYXNvbixcbiAgUm9ndWVBc3Rlcm9pZFN0YXRlLFxuICBTY3JlZW5Nb2RlLFxuICBTaW1TbmFwc2hvdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRNYXAge1xuICBzd2FwOiAoc3dhcHM6IG51bWJlciwgZW5lcmd5R2FpbjogbnVtYmVyKSA9PiB2b2lkO1xuICBhc3Rlcm9pZFdhcm5pbmc6ICh0YXJnZXRNb29uOiBNb29uSWQpID0+IHZvaWQ7XG4gIGFzdGVyb2lkSW1wYWN0OiAodGFyZ2V0TW9vbjogTW9vbklkLCBrbm9ja0RpcjogbnVtYmVyKSA9PiB2b2lkO1xuICBudWRnZTogKG1vb25JZDogTW9vbklkLCBjb3N0OiBudW1iZXIsIGlzU3RhYmlsaXplOiBib29sZWFuKSA9PiB2b2lkO1xuICBvcmJpdExvc3Q6IChyZWFzb246IE9yYml0TG9zdFJlYXNvbiwgbW9vbk5hbWU6IHN0cmluZykgPT4gdm9pZDtcbiAgY29uY2VwdDogKGNvbmNlcHRJZDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICBzdGF0ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG59XG5cbi8qKlxuICogTm9ybWFsaXplIGFuZ2xlIHRvICgtUEksIFBJXVxuICovXG5leHBvcnQgZnVuY3Rpb24gd3JhcEFuZ2xlKHJhZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IGEgPSAocmFkICsgTWF0aC5QSSkgJSAoTWF0aC5QSSAqIDIpO1xuICBpZiAoYSA8PSAwKSBhICs9IE1hdGguUEkgKiAyO1xuICByZXR1cm4gYSAtIE1hdGguUEk7XG59XG5cbi8qKlxuICogMkQgUm90YXRpbmctRnJhbWUgQ28tT3JiaXRhbCBIb3JzZXNob2UgU2ltdWxhdGlvbiAoRGVybW90dCAmIE11cnJheSBndWlkaW5nLWNlbnRlciBtb2RlbClcbiAqXG4gKiBVbml0czpcbiAqICAtIFJlZmVyZW5jZSBvcmJpdGFsIHJhZGl1cyBSMCA9IDEuMFxuICogIC0gMSBzaW11bGF0ZWQgeWVhciA9IFNJTV9TRUNPTkRTX1BFUl9ZRUFSIHJlYWwgc2Vjb25kcyBhdCAxeCBzcGVlZFxuICogIC0gTm9taW5hbCByYWRpYWwgc2VwYXJhdGlvbiBBMCA9IDAuMjQgLT4gc3dhcHMgb2NjdXIgZXZlcnkgfjQuMCBzaW11bGF0ZWQgeWVhcnNcbiAqL1xuZXhwb3J0IGNsYXNzIE9yYml0YWxTaW11bGF0aW9uIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50TWFwPiB7XG4gIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgU0lNX1NFQ09ORFNfUEVSX1lFQVIgPSAyLjY7XG4gIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgTk9NSU5BTF9TRVAgPSAwLjI0O1xuICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IEtfU0hFQVIgPSA2LjA7IC8vIHJhZCAvIChzaW1ZZWFyICogdW5pdERyKVxuICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IEdfRUZGID0gMC4wOTMzOyAvLyBUdW5lZCBmb3IgfjI0IGRlZyBjbG9zZXN0IGFwcHJvYWNoXG4gIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgU09GVEVOSU5HX1NRID0gMC4wMDY0OyAvLyBlcHNpbG9uXjJcbiAgcHVibGljIHN0YXRpYyByZWFkb25seSBNQVhfU0FGRV9PRkZTRVQgPSAwLjQyO1xuICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IENPTExJU0lPTl9ESVNUID0gMC4xMzU7XG5cbiAgcHVibGljIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzaW1ZZWFycyA9IDA7XG4gIHB1YmxpYyBjbGVhblN3YXBzID0gMDtcbiAgcHVibGljIGJlc3RTd2FwcyA9IDA7XG4gIHB1YmxpYyBlbmVyZ3kgPSA3NTtcbiAgcHVibGljIG1heEVuZXJneSA9IDEwMDtcbiAgcHVibGljIG1hc3NSYXRpbyA9IDQuMDsgLy8gbV9KYW51cyAvIG1fRXBpbWV0aGV1c1xuICBwdWJsaWMgdGltZVNjYWxlID0gMTtcbiAgcHVibGljIHNlbGVjdGVkTW9vbjogTW9vbklkID0gJ2VwaW1ldGhldXMnO1xuICBwdWJsaWMgc3dhcEZsYXNoVGltZXIgPSAwO1xuICBwdWJsaWMgb3JiaXRMb3N0UmVhc29uOiBPcmJpdExvc3RSZWFzb24gPSBudWxsO1xuICBwdWJsaWMgbG9zdE1vb25OYW1lID0gJyc7XG4gIHB1YmxpYyB0dXRvcmlhbFN0ZXAgPSAtMTtcbiAgcHVibGljIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgcGF1c2VkRm9yTW9kYWwgPSBmYWxzZTtcblxuICBwdWJsaWMgamFudXMhOiBNb29uU3RhdGU7XG4gIHB1YmxpYyBlcGltZXRoZXVzITogTW9vblN0YXRlO1xuICBwdWJsaWMgYXN0ZXJvaWQhOiBSb2d1ZUFzdGVyb2lkU3RhdGU7XG5cbiAgcHJpdmF0ZSBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcbiAgcHJpdmF0ZSBsYXN0U2lnblNlcCA9IDE7IC8vIHNpZ24gb2YgKGVwaW1ldGhldXMuZHIgLSBqYW51cy5kcilcbiAgcHJpdmF0ZSBzd2FwQ29vbGRvd25ZZWFycyA9IDA7XG4gIHByaXZhdGUgbmV4dEFzdGVyb2lkQXRZZWFyID0gNS4yO1xuICBwcml2YXRlIGFzdGVyb2lkQ291bnRlciA9IDA7XG4gIHByaXZhdGUgdHJhaWxUaW1lciA9IDA7XG4gIHByaXZhdGUgc3ViU3RlcEFjY3VtID0gMDtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsQmVzdFN3YXBzID0gMCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5iZXN0U3dhcHMgPSBpbml0aWFsQmVzdFN3YXBzO1xuICAgIHRoaXMucmVzZXQoJ3RpdGxlJyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHNjb3JlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuY2xlYW5Td2FwcyAqIDEwMCArIE1hdGguZmxvb3IodGhpcy5zaW1ZZWFycyAqIDEwKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNYXNzRnJhY3Rpb25zKCk6IHsgZko6IG51bWJlcjsgZkU6IG51bWJlciB9IHtcbiAgICAvLyBIZWF2aWVyIG1vb24gbW92ZXMgbGVzcyByYWRpYWxseTogZkogPSBtRSAvIChtSiArIG1FKSA9IDEgLyAoMSArIHEpXG4gICAgY29uc3QgZkogPSAxIC8gKDEgKyB0aGlzLm1hc3NSYXRpbyk7XG4gICAgY29uc3QgZkUgPSB0aGlzLm1hc3NSYXRpbyAvICgxICsgdGhpcy5tYXNzUmF0aW8pO1xuICAgIHJldHVybiB7IGZKLCBmRSB9O1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHRhcmdldFNjcmVlbjogU2NyZWVuTW9kZSA9ICdwbGF5aW5nJywga2VlcFNlZW5Db25jZXB0cyA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHRhcmdldFNjcmVlbjtcbiAgICB0aGlzLnNpbVllYXJzID0gMDtcbiAgICB0aGlzLmNsZWFuU3dhcHMgPSAwO1xuICAgIHRoaXMuZW5lcmd5ID0gNzU7XG4gICAgdGhpcy50aW1lU2NhbGUgPSAxO1xuICAgIHRoaXMuc3dhcEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMub3JiaXRMb3N0UmVhc29uID0gbnVsbDtcbiAgICB0aGlzLmxvc3RNb29uTmFtZSA9ICcnO1xuICAgIHRoaXMucGF1c2VkRm9yTW9kYWwgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIHRoaXMuc3dhcENvb2xkb3duWWVhcnMgPSAwLjg7XG4gICAgdGhpcy5uZXh0QXN0ZXJvaWRBdFllYXIgPSA1LjA7XG4gICAgdGhpcy5hc3Rlcm9pZENvdW50ZXIgPSAwO1xuICAgIHRoaXMudHJhaWxUaW1lciA9IDA7XG4gICAgdGhpcy5zdWJTdGVwQWNjdW0gPSAwO1xuXG4gICAgaWYgKCFrZWVwU2VlbkNvbmNlcHRzKSB7XG4gICAgICB0aGlzLnNlZW5Db25jZXB0cy5jbGVhcigpO1xuICAgIH1cblxuICAgIGNvbnN0IHsgZkosIGZFIH0gPSB0aGlzLmdldE1hc3NGcmFjdGlvbnMoKTtcbiAgICBjb25zdCBzZXAgPSBPcmJpdGFsU2ltdWxhdGlvbi5OT01JTkFMX1NFUDtcblxuICAgIC8vIFN0YXJ0IHdpdGggSmFudXMgaW4gdGhlIGlubmVyIGxhbmUgKHVwcGVyLWxlZnQpIGNhdGNoaW5nIHVwIHRvIEVwaW1ldGhldXMgKHVwcGVyLXJpZ2h0KVxuICAgIHRoaXMuamFudXMgPSB7XG4gICAgICBpZDogJ2phbnVzJyxcbiAgICAgIG5hbWU6ICdKYW51cycsXG4gICAgICBkcjogLWZKICogc2VwLFxuICAgICAgdnI6IDAsXG4gICAgICB0aGV0YTogLTIuNDUsXG4gICAgICBpZGVhbERyOiAtZkogKiBzZXAsXG4gICAgICBvZmZUcmFja0Vycm9yOiAwLFxuICAgICAgdHJhaWw6IFtdLFxuICAgICAgbnVkZ2VGbGFzaDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5lcGltZXRoZXVzID0ge1xuICAgICAgaWQ6ICdlcGltZXRoZXVzJyxcbiAgICAgIG5hbWU6ICdFcGltZXRoZXVzJyxcbiAgICAgIGRyOiBmRSAqIHNlcCxcbiAgICAgIHZyOiAwLFxuICAgICAgdGhldGE6IC0wLjY1LFxuICAgICAgaWRlYWxEcjogZkUgKiBzZXAsXG4gICAgICBvZmZUcmFja0Vycm9yOiAwLFxuICAgICAgdHJhaWw6IFtdLFxuICAgICAgbnVkZ2VGbGFzaDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5sYXN0U2lnblNlcCA9IDE7IC8vIGVwaW1ldGhldXMgb3V0ZXIgKCspLCBqYW51cyBpbm5lciAoLSlcblxuICAgIHRoaXMuYXN0ZXJvaWQgPSB7XG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgcGhhc2U6ICd3YXJuaW5nJyxcbiAgICAgIHRhcmdldE1vb246ICdlcGltZXRoZXVzJyxcbiAgICAgIHRpbWVUb0ltcGFjdDogMCxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgeDogMi4yLFxuICAgICAgeTogMCxcbiAgICAgIHN0YXJ0WDogMi4yLFxuICAgICAgc3RhcnRZOiAwLFxuICAgICAgZW5kWDogLTIuMixcbiAgICAgIGVuZFk6IDAsXG4gICAgICBpbXBhY3RYOiAxLjAsXG4gICAgICBpbXBhY3RZOiAwLFxuICAgICAgaW1wdWxzZUFwcGxpZWQ6IGZhbHNlLFxuICAgICAga25vY2tEaXI6IDEsXG4gICAgfTtcblxuICAgIC8vIFNlZWQgc2hvcnQgaW5pdGlhbCB0cmFpbCBzbyBhcmNzIGxvb2sgYWxpdmUgaW1tZWRpYXRlbHlcbiAgICB0aGlzLnJlY29yZFRyYWlsUG9pbnRzKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNYXNzUmF0aW8ocmF0aW86IG51bWJlciwgdHJpZ2dlclBvcHVwID0gdHJ1ZSk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLjUsIE1hdGgubWluKDguMCwgTWF0aC5yb3VuZChyYXRpbyAqIDIpIC8gMikpO1xuICAgIGlmIChNYXRoLmFicyhjbGFtcGVkIC0gdGhpcy5tYXNzUmF0aW8pIDwgMC4wMDEpIHJldHVybjtcblxuICAgIC8vIFByZXNlcnZlIGN1cnJlbnQgcmFkaWFsIHNlcGFyYXRpb24gJiBzaWduLCBzbW9vdGhseSByZWJhbGFuY2UgYXJvdW5kIG1lYW4gb3JiaXRcbiAgICBjb25zdCBjdXJyZW50U2VwID0gdGhpcy5lcGltZXRoZXVzLmRyIC0gdGhpcy5qYW51cy5kcjtcbiAgICBjb25zdCBjbURyaWZ0ID0gdGhpcy5nZXRDZW50ZXJPZk1hc3NEcmlmdCgpO1xuICAgIHRoaXMubWFzc1JhdGlvID0gY2xhbXBlZDtcbiAgICBjb25zdCB7IGZKLCBmRSB9ID0gdGhpcy5nZXRNYXNzRnJhY3Rpb25zKCk7XG5cbiAgICB0aGlzLmphbnVzLmRyID0gY21EcmlmdCAtIGZKICogY3VycmVudFNlcDtcbiAgICB0aGlzLmVwaW1ldGhldXMuZHIgPSBjbURyaWZ0ICsgZkUgKiBjdXJyZW50U2VwO1xuICAgIHRoaXMudXBkYXRlSWRlYWxPZmZzZXRzKCk7XG5cbiAgICBpZiAodHJpZ2dlclBvcHVwICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnbWFzc19yYXRpbycpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNldFRpbWVTY2FsZShzY2FsZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lU2NhbGUgPSBzY2FsZTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdE1vb24obW9vbklkOiBNb29uSWQpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkTW9vbiA9IG1vb25JZDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGdldE1vb24obW9vbklkOiBNb29uSWQpOiBNb29uU3RhdGUge1xuICAgIHJldHVybiBtb29uSWQgPT09ICdqYW51cycgPyB0aGlzLmphbnVzIDogdGhpcy5lcGltZXRoZXVzO1xuICB9XG5cbiAgcHVibGljIGdldENlbnRlck9mTWFzc0RyaWZ0KCk6IG51bWJlciB7XG4gICAgY29uc3QgeyBmSiwgZkUgfSA9IHRoaXMuZ2V0TWFzc0ZyYWN0aW9ucygpO1xuICAgIC8vIENlbnRlciBvZiBtYXNzIHJhZGlhbCBvZmZzZXQgPSAobUoqZHJKICsgbUUqZHJFKS8obUorbUUpID0gZkUqZHJKICsgZkoqZHJFXG4gICAgcmV0dXJuIGZFICogdGhpcy5qYW51cy5kciArIGZKICogdGhpcy5lcGltZXRoZXVzLmRyO1xuICB9XG5cbiAgcHVibGljIG1heWJlVHJpZ2dlckNvbmNlcHQoY29uY2VwdElkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gMCkgcmV0dXJuOyAvLyBEb24ndCBpbnRlcnJ1cHQgb25ib2FyZGluZyB3aXphcmRcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoY29uY2VwdElkKTtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBjb25jZXB0SWQ7XG4gICAgdGhpcy5wYXVzZWRGb3JNb2RhbCA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCdjb25jZXB0JywgY29uY2VwdElkKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NDb25jZXB0KCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy5wYXVzZWRGb3JNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICAvKipcbiAgICogQXBwbHkgcmFkaWFsIG51ZGdlIHRvIGEgbW9vbiAoZGlyOiAtMSBpbndhcmQsICsxIG91dHdhcmQpXG4gICAqL1xuICBwdWJsaWMgYXBwbHlEaXJlY3Rpb25hbE51ZGdlKG1vb25JZDogTW9vbklkLCByYWRpYWxEZWx0YTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY29zdCA9IDEyO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZW5lcmd5IDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG1vb24gPSB0aGlzLmdldE1vb24obW9vbklkKTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gY29zdCk7XG4gICAgbW9vbi5kciArPSByYWRpYWxEZWx0YTtcbiAgICBtb29uLnZyICo9IDAuMzU7XG4gICAgbW9vbi5udWRnZUZsYXNoID0gMC41NTtcbiAgICB0aGlzLnNlbGVjdGVkTW9vbiA9IG1vb25JZDtcbiAgICB0aGlzLnVwZGF0ZUlkZWFsT2Zmc2V0cygpO1xuICAgIHRoaXMuZW1pdCgnbnVkZ2UnLCBtb29uSWQsIGNvc3QsIGZhbHNlKTtcbiAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2VuZXJneV9udWRnZScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvKipcbiAgICogQXBwbHkgYSBjdXN0b20gMkQgZHJhZy12ZWN0b3IgbnVkZ2UgKGZyb20gbW9vbiBwb3NpdGlvbiB0b3dhcmQgZHJhZyB2ZWN0b3IgaW4gbm9ybWFsaXplZCB1bml0cylcbiAgICovXG4gIHB1YmxpYyBhcHBseVZlY3Rvck51ZGdlKG1vb25JZDogTW9vbklkLCBub3JtRHg6IG51bWJlciwgbm9ybUR5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBjb3N0ID0gMTI7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5lbmVyZ3kgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbW9vbiA9IHRoaXMuZ2V0TW9vbihtb29uSWQpO1xuICAgIGNvbnN0IGNvc1QgPSBNYXRoLmNvcyhtb29uLnRoZXRhKTtcbiAgICBjb25zdCBzaW5UID0gTWF0aC5zaW4obW9vbi50aGV0YSk7XG4gICAgLy8gUHJvamVjdCBkcmFnIHZlY3RvciBvbnRvIHJhZGlhbCBvdXR3YXJkIHVuaXQgdmVjdG9yIChjb3NULCBzaW5UKSBhbmQgdGFuZ2VudGlhbCAoLXNpblQsIGNvc1QpXG4gICAgY29uc3QgcmFkaWFsUHJvaiA9IG5vcm1EeCAqIGNvc1QgKyBub3JtRHkgKiBzaW5UO1xuICAgIGNvbnN0IHRhbmdlbnRQcm9qID0gLW5vcm1EeCAqIHNpblQgKyBub3JtRHkgKiBjb3NUO1xuXG4gICAgY29uc3QgY2xhbXBlZFJhZGlhbCA9IE1hdGgubWF4KC0wLjEyLCBNYXRoLm1pbigwLjEyLCByYWRpYWxQcm9qICogMC40NSkpO1xuICAgIGNvbnN0IGNsYW1wZWRUaGV0YSA9IE1hdGgubWF4KC0wLjE4LCBNYXRoLm1pbigwLjE4LCB0YW5nZW50UHJvaiAqIDAuMjUpKTtcblxuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSBjb3N0KTtcbiAgICBtb29uLmRyICs9IGNsYW1wZWRSYWRpYWw7XG4gICAgbW9vbi50aGV0YSA9IHdyYXBBbmdsZShtb29uLnRoZXRhICsgY2xhbXBlZFRoZXRhKTtcbiAgICBtb29uLnZyICo9IDAuMjU7XG4gICAgbW9vbi5udWRnZUZsYXNoID0gMC41NTtcbiAgICB0aGlzLnNlbGVjdGVkTW9vbiA9IG1vb25JZDtcbiAgICB0aGlzLnVwZGF0ZUlkZWFsT2Zmc2V0cygpO1xuICAgIHRoaXMuZW1pdCgnbnVkZ2UnLCBtb29uSWQsIGNvc3QsIGZhbHNlKTtcbiAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2VuZXJneV9udWRnZScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvKipcbiAgICogU21hcnQtYXNzaXN0IHN0YWJpbGl6ZSBudWRnZTogZ3VpZGVzIG1vb24gc3Ryb25nbHkgYmFjayB0b3dhcmQgaXRzIGlkZWFsIGhvcnNlc2hvZSBsYW5lXG4gICAqL1xuICBwdWJsaWMgYXBwbHlTdGFiaWxpemVOdWRnZShtb29uSWQ6IE1vb25JZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGNvc3QgPSAxODtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmVuZXJneSA8IGNvc3QpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBtb29uID0gdGhpcy5nZXRNb29uKG1vb25JZCk7XG4gICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLmVuZXJneSAtIGNvc3QpO1xuICAgIHRoaXMudXBkYXRlSWRlYWxPZmZzZXRzKCk7XG4gICAgLy8gUHVsbCA4MiUgb2YgdGhlIHdheSBiYWNrIHRvIGlkZWFsRHIgYW5kIGRhbXAgcmFkaWFsIHdvYmJsZVxuICAgIG1vb24uZHIgPSBtb29uLmRyICsgKG1vb24uaWRlYWxEciAtIG1vb24uZHIpICogMC44MjtcbiAgICBtb29uLnZyICo9IDAuMTtcbiAgICBtb29uLm51ZGdlRmxhc2ggPSAwLjY1O1xuICAgIHRoaXMuc2VsZWN0ZWRNb29uID0gbW9vbklkO1xuICAgIHRoaXMudXBkYXRlSWRlYWxPZmZzZXRzKCk7XG4gICAgdGhpcy5lbWl0KCdudWRnZScsIG1vb25JZCwgY29zdCwgdHJ1ZSk7XG4gICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdlbmVyZ3lfbnVkZ2UnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNwYXduUm9ndWVBc3Rlcm9pZChmb3JjZWRUYXJnZXQ/OiBNb29uSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hc3Rlcm9pZC5hY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLmFzdGVyb2lkQ291bnRlcisrO1xuICAgIGNvbnN0IHRhcmdldE1vb246IE1vb25JZCA9XG4gICAgICBmb3JjZWRUYXJnZXQgPz8gKHRoaXMuYXN0ZXJvaWRDb3VudGVyICUgMiA9PT0gMSA/ICdlcGltZXRoZXVzJyA6ICdqYW51cycpO1xuICAgIGNvbnN0IG1vb24gPSB0aGlzLmdldE1vb24odGFyZ2V0TW9vbik7XG5cbiAgICAvLyBQcmVkaWN0IHdoZXJlIHRhcmdldCBtb29uIHdpbGwgYmUgaW4gfjMuNCByZWFsIHNlY29uZHMgKH4xLjMgc2ltIHllYXJzIGF0IDF4KVxuICAgIGNvbnN0IHdhcm5pbmdSZWFsU2VjID0gMy42O1xuICAgIGNvbnN0IGxlYWRTaW1ZZWFycyA9ICh3YXJuaW5nUmVhbFNlYyAvIE9yYml0YWxTaW11bGF0aW9uLlNJTV9TRUNPTkRTX1BFUl9ZRUFSKSAqIE1hdGgubWF4KDEsIHRoaXMudGltZVNjYWxlKTtcbiAgICBjb25zdCBwcmVkaWN0ZWRUaGV0YSA9IHdyYXBBbmdsZShtb29uLnRoZXRhIC0gT3JiaXRhbFNpbXVsYXRpb24uS19TSEVBUiAqIG1vb24uZHIgKiBsZWFkU2ltWWVhcnMgKiAwLjcyKTtcbiAgICBjb25zdCBwcmVkaWN0ZWRSID0gMS4wICsgbW9vbi5kcjtcblxuICAgIGNvbnN0IGltcGFjdFggPSBNYXRoLmNvcyhwcmVkaWN0ZWRUaGV0YSkgKiBwcmVkaWN0ZWRSO1xuICAgIGNvbnN0IGltcGFjdFkgPSBNYXRoLnNpbihwcmVkaWN0ZWRUaGV0YSkgKiBwcmVkaWN0ZWRSO1xuXG4gICAgLy8gVGFuZ2VudC1pc2ggY3Jvc3NpbmcgcGF0aCBmcm9tIG91dHNpZGUgdGhlIHN5c3RlbSB0aHJvdWdoIGltcGFjdCBwb2ludFxuICAgIGNvbnN0IGFwcHJvYWNoQW5nbGUgPSBwcmVkaWN0ZWRUaGV0YSArIDAuODU7XG4gICAgY29uc3QgZGlyWCA9IE1hdGguY29zKGFwcHJvYWNoQW5nbGUpO1xuICAgIGNvbnN0IGRpclkgPSBNYXRoLnNpbihhcHByb2FjaEFuZ2xlKTtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IGltcGFjdFggKyBkaXJYICogMS4zNTtcbiAgICBjb25zdCBzdGFydFkgPSBpbXBhY3RZICsgZGlyWSAqIDEuMzU7XG4gICAgY29uc3QgZW5kWCA9IGltcGFjdFggLSBkaXJYICogMS40NTtcbiAgICBjb25zdCBlbmRZID0gaW1wYWN0WSAtIGRpclkgKiAxLjQ1O1xuXG4gICAgLy8gS25vY2sgYXdheSBmcm9tIGlkZWFsIHRyYWNrIChvdXR3YXJkIGlmIGFscmVhZHkgcG9zaXRpdmUsIGlud2FyZCBpZiBuZWdhdGl2ZSlcbiAgICBjb25zdCBrbm9ja0RpciA9IG1vb24uZHIgPj0gMCA/IDEgOiAtMTtcblxuICAgIHRoaXMuYXN0ZXJvaWQgPSB7XG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICBwaGFzZTogJ3dhcm5pbmcnLFxuICAgICAgdGFyZ2V0TW9vbixcbiAgICAgIHRpbWVUb0ltcGFjdDogd2FybmluZ1JlYWxTZWMsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIHg6IHN0YXJ0WCxcbiAgICAgIHk6IHN0YXJ0WSxcbiAgICAgIHN0YXJ0WCxcbiAgICAgIHN0YXJ0WSxcbiAgICAgIGVuZFgsXG4gICAgICBlbmRZLFxuICAgICAgaW1wYWN0WCxcbiAgICAgIGltcGFjdFksXG4gICAgICBpbXB1bHNlQXBwbGllZDogZmFsc2UsXG4gICAgICBrbm9ja0RpcixcbiAgICB9O1xuXG4gICAgdGhpcy5zZWxlY3RlZE1vb24gPSB0YXJnZXRNb29uO1xuICAgIHRoaXMuZW1pdCgnYXN0ZXJvaWRXYXJuaW5nJywgdGFyZ2V0TW9vbik7XG4gICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdwZXJ0dXJiYXRpb24nKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgLyoqXG4gICAqIEFkdmFuY2Ugc2ltdWxhdGlvbiBieSBkdFJlYWwgc2Vjb25kcyAocmVhbC10aW1lIGZyYW1lIGRlbHRhKS5cbiAgICovXG4gIHB1YmxpYyBzdGVwKGR0UmVhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHRSZWFsLCAwLjEpO1xuICAgIGlmICh0aGlzLnN3YXBGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zd2FwRmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc3dhcEZsYXNoVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5qYW51cy5udWRnZUZsYXNoID4gMCkge1xuICAgICAgdGhpcy5qYW51cy5udWRnZUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5qYW51cy5udWRnZUZsYXNoIC0gY2xhbXBlZER0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZXBpbWV0aGV1cy5udWRnZUZsYXNoID4gMCkge1xuICAgICAgdGhpcy5lcGltZXRoZXVzLm51ZGdlRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmVwaW1ldGhldXMubnVkZ2VGbGFzaCAtIGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gT24gdGl0bGUgc2NyZWVuLCBydW4gZ2VudGxlIGxpdmUgc2hvd2Nhc2Ugb3JiaXRhbCBkYW5jZSBhdCAxLjF4IVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5pbnRlZ3JhdGVGaXhlZChjbGFtcGVkRHQgKiAxLjEsIGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZEZvck1vZGFsIHx8IHRoaXMudGltZVNjYWxlID09PSAwKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRHVyaW5nIHR1dG9yaWFsLCBydW4gYXQgZ2VudGxlIDAuODV4IHdpdGggbm8gYXN0ZXJvaWRzIHNvIHBsYXllciBjYW4gd2F0Y2ggY2xlYW5seVxuICAgIGNvbnN0IGVmZmVjdGl2ZVNjYWxlID0gdGhpcy50dXRvcmlhbFN0ZXAgPj0gMCA/IDAuODUgOiB0aGlzLnRpbWVTY2FsZTtcbiAgICB0aGlzLmludGVncmF0ZUZpeGVkKGNsYW1wZWREdCAqIGVmZmVjdGl2ZVNjYWxlLCB0aGlzLnR1dG9yaWFsU3RlcCA8IDApO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnRlZ3JhdGVGaXhlZChzY2FsZWRSZWFsRHQ6IG51bWJlciwgYWxsb3dIYXphcmRzOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgRklYRURfRFQgPSAxIC8gMTIwO1xuICAgIHRoaXMuc3ViU3RlcEFjY3VtICs9IHNjYWxlZFJlYWxEdDtcbiAgICBsZXQgc3RlcHMgPSAwO1xuICAgIHdoaWxlICh0aGlzLnN1YlN0ZXBBY2N1bSA+PSBGSVhFRF9EVCAmJiBzdGVwcyA8IDMyKSB7XG4gICAgICB0aGlzLnN1YlN0ZXBBY2N1bSAtPSBGSVhFRF9EVDtcbiAgICAgIHRoaXMuc3ViU3RlcChGSVhFRF9EVCwgYWxsb3dIYXphcmRzKTtcbiAgICAgIHN0ZXBzKys7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyAmJiB0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdWJTdGVwKGR0UmVhbDogbnVtYmVyLCBhbGxvd0hhemFyZHM6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBkdFllYXJzID0gZHRSZWFsIC8gT3JiaXRhbFNpbXVsYXRpb24uU0lNX1NFQ09ORFNfUEVSX1lFQVI7XG4gICAgdGhpcy5zaW1ZZWFycyArPSBkdFllYXJzO1xuICAgIGlmICh0aGlzLnN3YXBDb29sZG93blllYXJzID4gMCkge1xuICAgICAgdGhpcy5zd2FwQ29vbGRvd25ZZWFycyA9IE1hdGgubWF4KDAsIHRoaXMuc3dhcENvb2xkb3duWWVhcnMgLSBkdFllYXJzKTtcbiAgICB9XG5cbiAgICBjb25zdCB7IGZKLCBmRSB9ID0gdGhpcy5nZXRNYXNzRnJhY3Rpb25zKCk7XG4gICAgY29uc3QgZFRoZXRhID0gd3JhcEFuZ2xlKHRoaXMuZXBpbWV0aGV1cy50aGV0YSAtIHRoaXMuamFudXMudGhldGEpO1xuXG4gICAgLy8gRGVybW90dCAmIE11cnJheSBjby1vcmJpdGFsIGdyYXZpdGF0aW9uYWwgZXhjaGFuZ2UgdG9ycXVlXG4gICAgY29uc3QgZGlzdFNxID0gMiAqICgxIC0gTWF0aC5jb3MoZFRoZXRhKSkgKyBPcmJpdGFsU2ltdWxhdGlvbi5TT0ZURU5JTkdfU1E7XG4gICAgY29uc3QgZ3JhdlRvcnF1ZSA9XG4gICAgICAoT3JiaXRhbFNpbXVsYXRpb24uR19FRkYgKiBNYXRoLnNpbihkVGhldGEpKSAvIE1hdGgucG93KGRpc3RTcSwgMS41KTtcblxuICAgIC8vIFJhZGlhbCBkeW5hbWljczogZ3VpZGluZy1jZW50ZXIgZXhjaGFuZ2UgKyByZXNpZHVhbCBwZXJ0dXJiYXRpb24gdmVsb2NpdHlcbiAgICB0aGlzLmphbnVzLmRyICs9IChmSiAqIGdyYXZUb3JxdWUgKyB0aGlzLmphbnVzLnZyKSAqIGR0WWVhcnM7XG4gICAgdGhpcy5lcGltZXRoZXVzLmRyICs9ICgtZkUgKiBncmF2VG9ycXVlICsgdGhpcy5lcGltZXRoZXVzLnZyKSAqIGR0WWVhcnM7XG5cbiAgICAvLyBHZW50bGUgbmF0dXJhbCBkYW1waW5nIG9uIHZyIHNvIGFzdGVyb2lkIGltcHVsc2UgY3JlYXRlcyBhIGNsZWFyLCByZWFkYWJsZSBkcmlmdFxuICAgIGNvbnN0IHZyRGVjYXkgPSBNYXRoLmV4cCgtMC41NSAqIGR0WWVhcnMpO1xuICAgIHRoaXMuamFudXMudnIgKj0gdnJEZWNheTtcbiAgICB0aGlzLmVwaW1ldGhldXMudnIgKj0gdnJEZWNheTtcblxuICAgIC8vIEtlcGxlcmlhbiBzaGVhciBpbiByb3RhdGluZyBmcmFtZVxuICAgIHRoaXMuamFudXMudGhldGEgPSB3cmFwQW5nbGUoXG4gICAgICB0aGlzLmphbnVzLnRoZXRhIC0gT3JiaXRhbFNpbXVsYXRpb24uS19TSEVBUiAqIHRoaXMuamFudXMuZHIgKiBkdFllYXJzXG4gICAgKTtcbiAgICB0aGlzLmVwaW1ldGhldXMudGhldGEgPSB3cmFwQW5nbGUoXG4gICAgICB0aGlzLmVwaW1ldGhldXMudGhldGEgLSBPcmJpdGFsU2ltdWxhdGlvbi5LX1NIRUFSICogdGhpcy5lcGltZXRoZXVzLmRyICogZHRZZWFyc1xuICAgICk7XG5cbiAgICAvLyBQYXNzaXZlIHRpbnkgZW5lcmd5IHRyaWNrbGUgc28gcGxheWVyIG5ldmVyIGdldHMgcGVybWFuZW50bHkgc29mdC1sb2NrZWRcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmVuZXJneSA8IHRoaXMubWF4RW5lcmd5KSB7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIGR0WWVhcnMgKiAxLjQpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlSWRlYWxPZmZzZXRzKCk7XG5cbiAgICAvLyBEZXRlY3QgY2xlYW4gbGFuZSBzd2FwIChlcGltZXRoZXVzLmRyIC0gamFudXMuZHIgZmxpcHMgc2lnbiB3aGlsZSBuZWFyIGNvbmp1bmN0aW9uKVxuICAgIGNvbnN0IHNlcCA9IHRoaXMuZXBpbWV0aGV1cy5kciAtIHRoaXMuamFudXMuZHI7XG4gICAgY29uc3QgbmV3U2lnbiA9IHNlcCA+PSAwID8gMSA6IC0xO1xuICAgIGlmIChcbiAgICAgIG5ld1NpZ24gIT09IHRoaXMubGFzdFNpZ25TZXAgJiZcbiAgICAgIE1hdGguYWJzKHNlcCkgPiAwLjAxNSAmJlxuICAgICAgdGhpcy5zd2FwQ29vbGRvd25ZZWFycyA8PSAwXG4gICAgKSB7XG4gICAgICB0aGlzLmxhc3RTaWduU2VwID0gbmV3U2lnbjtcbiAgICAgIHRoaXMuc3dhcENvb2xkb3duWWVhcnMgPSAxLjY7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmNsZWFuU3dhcHMgKz0gMTtcbiAgICAgICAgaWYgKHRoaXMuY2xlYW5Td2FwcyA+IHRoaXMuYmVzdFN3YXBzKSB7XG4gICAgICAgICAgdGhpcy5iZXN0U3dhcHMgPSB0aGlzLmNsZWFuU3dhcHM7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgZ2FpbiA9IDI1O1xuICAgICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIGdhaW4pO1xuICAgICAgICB0aGlzLnN3YXBGbGFzaFRpbWVyID0gMi4wO1xuICAgICAgICB0aGlzLmVtaXQoJ3N3YXAnLCB0aGlzLmNsZWFuU3dhcHMsIGdhaW4pO1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2xhbmVfc3dhcCcpO1xuICAgICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlY29yZCBnbG93aW5nIHRyYWlsIHBvaW50c1xuICAgIHRoaXMudHJhaWxUaW1lciArPSBkdFJlYWw7XG4gICAgaWYgKHRoaXMudHJhaWxUaW1lciA+PSAwLjA0NSkge1xuICAgICAgdGhpcy50cmFpbFRpbWVyID0gMDtcbiAgICAgIHRoaXMucmVjb3JkVHJhaWxQb2ludHMoKTtcbiAgICB9XG5cbiAgICAvLyBSb2d1ZSBBc3Rlcm9pZCBsaWZlY3ljbGVcbiAgICBpZiAoYWxsb3dIYXphcmRzICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICghdGhpcy5hc3Rlcm9pZC5hY3RpdmUgJiYgdGhpcy5zaW1ZZWFycyA+PSB0aGlzLm5leHRBc3Rlcm9pZEF0WWVhcikge1xuICAgICAgICB0aGlzLnNwYXduUm9ndWVBc3Rlcm9pZCgpO1xuICAgICAgICB0aGlzLm5leHRBc3Rlcm9pZEF0WWVhciA9IHRoaXMuc2ltWWVhcnMgKyA1LjI7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYXN0ZXJvaWQuYWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc3RlcEFzdGVyb2lkKGR0UmVhbCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGZhaWx1cmUgY29uZGl0aW9ucyAoQ29sbGlzaW9uIG9yIEVzY2FwZWQgUmVzb25hbmNlKVxuICAgICAgdGhpcy5jaGVja09yYml0SW50ZWdyaXR5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwQXN0ZXJvaWQoZHRSZWFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5hc3Rlcm9pZDtcbiAgICBpZiAoYS5waGFzZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICBhLnRpbWVUb0ltcGFjdCAtPSBkdFJlYWw7XG4gICAgICBpZiAoYS50aW1lVG9JbXBhY3QgPD0gMCkge1xuICAgICAgICBhLnBoYXNlID0gJ2ZseWJ5JztcbiAgICAgICAgYS5wcm9ncmVzcyA9IDA7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRmx5YnkgbGFzdHMgfjEuOHNcbiAgICBhLnByb2dyZXNzICs9IGR0UmVhbCAvIDEuODtcbiAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgYS5wcm9ncmVzcyk7XG4gICAgYS54ID0gYS5zdGFydFggKyAoYS5lbmRYIC0gYS5zdGFydFgpICogdDtcbiAgICBhLnkgPSBhLnN0YXJ0WSArIChhLmVuZFkgLSBhLnN0YXJ0WSkgKiB0O1xuXG4gICAgLy8gQXBwbHkgZ3Jhdml0YXRpb25hbCBwZXJ0dXJiYXRpb24gYXQgbWlkcG9pbnQgb2YgZmx5YnlcbiAgICBpZiAoIWEuaW1wdWxzZUFwcGxpZWQgJiYgdCA+PSAwLjQ4KSB7XG4gICAgICBhLmltcHVsc2VBcHBsaWVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IG1vb24gPSB0aGlzLmdldE1vb24oYS50YXJnZXRNb29uKTtcbiAgICAgIC8vIEtub2NrIG1vb24gbm90aWNlYWJseSBvZmYtdHJhY2sgc28gcGxheWVyIGhhcyBhIGNsZWFyLCBleGNpdGluZyByZXNjdWUgdGFzayFcbiAgICAgIGNvbnN0IGtub2NrU3RyZW5ndGggPSAwLjE0NTtcbiAgICAgIG1vb24uZHIgKz0gYS5rbm9ja0RpciAqIGtub2NrU3RyZW5ndGg7XG4gICAgICBtb29uLnZyICs9IGEua25vY2tEaXIgKiAwLjA4NTtcbiAgICAgIHRoaXMudXBkYXRlSWRlYWxPZmZzZXRzKCk7XG4gICAgICB0aGlzLmVtaXQoJ2FzdGVyb2lkSW1wYWN0JywgYS50YXJnZXRNb29uLCBhLmtub2NrRGlyKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfVxuXG4gICAgaWYgKGEucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgYS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVJZGVhbE9mZnNldHMoKTogdm9pZCB7XG4gICAgY29uc3QgeyBmSiwgZkUgfSA9IHRoaXMuZ2V0TWFzc0ZyYWN0aW9ucygpO1xuICAgIGNvbnN0IHNlcFNpZ24gPSB0aGlzLmVwaW1ldGhldXMuZHIgLSB0aGlzLmphbnVzLmRyID49IDAgPyAxIDogLTE7XG4gICAgdGhpcy5qYW51cy5pZGVhbERyID0gLWZKICogT3JiaXRhbFNpbXVsYXRpb24uTk9NSU5BTF9TRVAgKiBzZXBTaWduO1xuICAgIHRoaXMuZXBpbWV0aGV1cy5pZGVhbERyID0gZkUgKiBPcmJpdGFsU2ltdWxhdGlvbi5OT01JTkFMX1NFUCAqIHNlcFNpZ247XG5cbiAgICB0aGlzLmphbnVzLm9mZlRyYWNrRXJyb3IgPSBNYXRoLmFicyh0aGlzLmphbnVzLmRyIC0gdGhpcy5qYW51cy5pZGVhbERyKTtcbiAgICB0aGlzLmVwaW1ldGhldXMub2ZmVHJhY2tFcnJvciA9IE1hdGguYWJzKHRoaXMuZXBpbWV0aGV1cy5kciAtIHRoaXMuZXBpbWV0aGV1cy5pZGVhbERyKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tPcmJpdEludGVncml0eSgpOiB2b2lkIHtcbiAgICAvLyAxLiBDaGVjayBtb29uLXRvLW1vb24gY29sbGlzaW9uXG4gICAgY29uc3QganggPSBNYXRoLmNvcyh0aGlzLmphbnVzLnRoZXRhKSAqICgxICsgdGhpcy5qYW51cy5kcik7XG4gICAgY29uc3QgankgPSBNYXRoLnNpbih0aGlzLmphbnVzLnRoZXRhKSAqICgxICsgdGhpcy5qYW51cy5kcik7XG4gICAgY29uc3QgZXggPSBNYXRoLmNvcyh0aGlzLmVwaW1ldGhldXMudGhldGEpICogKDEgKyB0aGlzLmVwaW1ldGhldXMuZHIpO1xuICAgIGNvbnN0IGV5ID0gTWF0aC5zaW4odGhpcy5lcGltZXRoZXVzLnRoZXRhKSAqICgxICsgdGhpcy5lcGltZXRoZXVzLmRyKTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChleCAtIGp4LCBleSAtIGp5KTtcblxuICAgIGlmIChkaXN0IDwgT3JiaXRhbFNpbXVsYXRpb24uQ09MTElTSU9OX0RJU1QpIHtcbiAgICAgIHRoaXMudHJpZ2dlck9yYml0TG9zdCgnY29sbGlzaW9uJywgJ0phbnVzICYgRXBpbWV0aGV1cycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIHJhZGlhbCBlc2NhcGUgZnJvbSBjby1vcmJpdGFsIGNvcnJpZG9yXG4gICAgaWYgKE1hdGguYWJzKHRoaXMuamFudXMuZHIpID4gT3JiaXRhbFNpbXVsYXRpb24uTUFYX1NBRkVfT0ZGU0VUKSB7XG4gICAgICB0aGlzLnRyaWdnZXJPcmJpdExvc3QoJ2VzY2FwZScsICdKYW51cycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoTWF0aC5hYnModGhpcy5lcGltZXRoZXVzLmRyKSA+IE9yYml0YWxTaW11bGF0aW9uLk1BWF9TQUZFX09GRlNFVCkge1xuICAgICAgdGhpcy50cmlnZ2VyT3JiaXRMb3N0KCdlc2NhcGUnLCAnRXBpbWV0aGV1cycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck9yYml0TG9zdChyZWFzb246IE9yYml0TG9zdFJlYXNvbiwgbW9vbk5hbWU6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLm9yYml0TG9zdFJlYXNvbiA9IHJlYXNvbjtcbiAgICB0aGlzLmxvc3RNb29uTmFtZSA9IG1vb25OYW1lO1xuICAgIHRoaXMuYXN0ZXJvaWQuYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0KCdvcmJpdExvc3QnLCByZWFzb24sIG1vb25OYW1lKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRUcmFpbFBvaW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBtYXhMZW4gPSAxOTA7XG4gICAgdGhpcy5qYW51cy50cmFpbC5wdXNoKHsgcjogMSArIHRoaXMuamFudXMuZHIsIHRoZXRhOiB0aGlzLmphbnVzLnRoZXRhIH0pO1xuICAgIGlmICh0aGlzLmphbnVzLnRyYWlsLmxlbmd0aCA+IG1heExlbikgdGhpcy5qYW51cy50cmFpbC5zaGlmdCgpO1xuXG4gICAgdGhpcy5lcGltZXRoZXVzLnRyYWlsLnB1c2goeyByOiAxICsgdGhpcy5lcGltZXRoZXVzLmRyLCB0aGV0YTogdGhpcy5lcGltZXRoZXVzLnRoZXRhIH0pO1xuICAgIGlmICh0aGlzLmVwaW1ldGhldXMudHJhaWwubGVuZ3RoID4gbWF4TGVuKSB0aGlzLmVwaW1ldGhldXMudHJhaWwuc2hpZnQoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzaW1ZZWFyczogdGhpcy5zaW1ZZWFycyxcbiAgICAgIGNsZWFuU3dhcHM6IHRoaXMuY2xlYW5Td2FwcyxcbiAgICAgIGJlc3RTd2FwczogdGhpcy5iZXN0U3dhcHMsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGVuZXJneTogdGhpcy5lbmVyZ3ksXG4gICAgICBtYXhFbmVyZ3k6IHRoaXMubWF4RW5lcmd5LFxuICAgICAgbWFzc1JhdGlvOiB0aGlzLm1hc3NSYXRpbyxcbiAgICAgIHRpbWVTY2FsZTogdGhpcy50aW1lU2NhbGUsXG4gICAgICBzZWxlY3RlZE1vb246IHRoaXMuc2VsZWN0ZWRNb29uLFxuICAgICAgamFudXNJbm5lcjogdGhpcy5qYW51cy5kciA8IHRoaXMuZXBpbWV0aGV1cy5kcixcbiAgICAgIHN3YXBGbGFzaFRpbWVyOiB0aGlzLnN3YXBGbGFzaFRpbWVyLFxuICAgICAgb3JiaXRMb3N0UmVhc29uOiB0aGlzLm9yYml0TG9zdFJlYXNvbixcbiAgICAgIGxvc3RNb29uTmFtZTogdGhpcy5sb3N0TW9vbk5hbWUsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgYWN0aXZlQ29uY2VwdDogdGhpcy5hY3RpdmVDb25jZXB0LFxuICAgICAgamFudXM6IHRoaXMuamFudXMsXG4gICAgICBlcGltZXRoZXVzOiB0aGlzLmVwaW1ldGhldXMsXG4gICAgICBhc3Rlcm9pZDogdGhpcy5hc3Rlcm9pZCxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgT3JiaXRhbFNpbXVsYXRpb24gfSBmcm9tICcuLi9vcmJpdGFsU2ltJztcbmltcG9ydCB0eXBlIHsgTW9vbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgT3JiaXRhbFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBPcmJpdGFsU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBvblVzZXJJbnRlcmFjdGlvbj86ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRyYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNhdHVyblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBqYW51c1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlcGltZXRoZXVzU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFzdGVyb2lkU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgamFudXNMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVwaW1ldGhldXNMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFzdGVyb2lkTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgY2VudGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSBvcmJpdFJhZGl1c1B4ID0gMjIwO1xuXG4gIHByaXZhdGUgZHJhZ2dpbmdNb29uOiBNb29uSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnQ3VycmVudFggPSAwO1xuICBwcml2YXRlIGRyYWdDdXJyZW50WSA9IDA7XG5cbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHB1bHNlQ2xvY2sgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIHN3YXBMaXN0ZW5lcj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgaW1wYWN0TGlzdGVuZXI/OiAodGFyZ2V0TW9vbjogTW9vbklkKSA9PiB2b2lkO1xuICBwcml2YXRlIG51ZGdlTGlzdGVuZXI/OiAobW9vbklkOiBNb29uSWQsIF9jb3N0OiBudW1iZXIsIGlzU3RhYmlsaXplOiBib29sZWFuKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT3JiaXRhbFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU2ltdWxhdGlvbihzaW06IE9yYml0YWxTaW11bGF0aW9uLCBvblVzZXJJbnRlcmFjdGlvbj86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uVXNlckludGVyYWN0aW9uID0gb25Vc2VySW50ZXJhY3Rpb247XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NhdHVybicsICdhc3NldHMvc3ByaXRlcy9zYXR1cm4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdqYW51cycsICdhc3NldHMvc3ByaXRlcy9qYW51cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VwaW1ldGhldXMnLCAnYXNzZXRzL3Nwcml0ZXMvZXBpbWV0aGV1cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FzdGVyb2lkJywgJ2Fzc2V0cy9zcHJpdGVzL2FzdGVyb2lkLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuZHJhZ2dpbmdNb29uID0gbnVsbDtcbiAgICB0aGlzLnB1bHNlQ2xvY2sgPSAwO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwYWNlX2JnJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnNhdHVyblNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzYXR1cm4nKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmphbnVzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2phbnVzJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5lcGltZXRoZXVzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2VwaW1ldGhldXMnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmFzdGVyb2lkU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FzdGVyb2lkJykuc2V0T3JpZ2luKDAuNSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNlZGY2ZmYnLFxuICAgICAgc3Ryb2tlOiAnIzA0MGExOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfTtcblxuICAgIHRoaXMuamFudXNMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0pBTlVTJywgeyAuLi5sYWJlbFN0eWxlLCBjb2xvcjogJyM3OWYyZmYnIH0pLnNldE9yaWdpbigwLjUsIDApO1xuICAgIHRoaXMuZXBpbWV0aGV1c0xhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnRVBJTUVUSEVVUycsIHsgLi4ubGFiZWxTdHlsZSwgY29sb3I6ICcjZmZkOTg0JyB9KS5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICB0aGlzLmFzdGVyb2lkTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHsgLi4ubGFiZWxTdHlsZSwgY29sb3I6ICcjZmY4YTdhJywgZm9udFNpemU6ICcxM3B4JyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnVwZGF0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIERpcmVjdCBwb2ludGVyIHRhcCAmIGRyYWctdG8tbnVkZ2Ugb24gY2FudmFzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMub25Vc2VySW50ZXJhY3Rpb24/LigpO1xuICAgICAgaWYgKCF0aGlzLnNpbSB8fCB0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbS5wYXVzZWRGb3JNb2RhbCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBoaXRNb29uID0gdGhpcy5maW5kTW9vbkF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmIChoaXRNb29uKSB7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdE1vb24oaGl0TW9vbik7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdNb29uID0gaGl0TW9vbjtcbiAgICAgICAgdGhpcy5kcmFnQ3VycmVudFggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMuZHJhZ0N1cnJlbnRZID0gcG9pbnRlci55O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nTW9vbiAmJiBwb2ludGVyLmlzRG93bikge1xuICAgICAgICB0aGlzLmRyYWdDdXJyZW50WCA9IHBvaW50ZXIueDtcbiAgICAgICAgdGhpcy5kcmFnQ3VycmVudFkgPSBwb2ludGVyLnk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ01vb24pIHJldHVybjtcbiAgICAgIGNvbnN0IG1vb25JZCA9IHRoaXMuZHJhZ2dpbmdNb29uO1xuICAgICAgdGhpcy5kcmFnZ2luZ01vb24gPSBudWxsO1xuXG4gICAgICBjb25zdCBtb29uUG9zID0gdGhpcy5tb29uVG9TY3JlZW4obW9vbklkKTtcbiAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gbW9vblBvcy54O1xuICAgICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSBtb29uUG9zLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgICAvLyBBcHBseSB2ZWN0b3IgbnVkZ2UgaWYgcGxheWVyIGRyYWdnZWQgYXQgbGVhc3QgMThweFxuICAgICAgaWYgKGRpc3QgPj0gMTgpIHtcbiAgICAgICAgY29uc3Qgbm9ybUR4ID0gZHggLyB0aGlzLm9yYml0UmFkaXVzUHg7XG4gICAgICAgIGNvbnN0IG5vcm1EeSA9IGR5IC8gdGhpcy5vcmJpdFJhZGl1c1B4O1xuICAgICAgICB0aGlzLnNpbS5hcHBseVZlY3Rvck51ZGdlKG1vb25JZCwgbm9ybUR4LCBub3JtRHkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2ltdWxhdGlvbiBWRlggZXZlbnQgaG9va3NcbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuc3dhcExpc3RlbmVyID0gKCkgPT4ge1xuICAgICAgICBjb25zdCBqUG9zID0gdGhpcy5tb29uVG9TY3JlZW4oJ2phbnVzJyk7XG4gICAgICAgIGNvbnN0IGVQb3MgPSB0aGlzLm1vb25Ub1NjcmVlbignZXBpbWV0aGV1cycpO1xuICAgICAgICBjb25zdCBtaWRYID0gKGpQb3MueCArIGVQb3MueCkgKiAwLjU7XG4gICAgICAgIGNvbnN0IG1pZFkgPSAoalBvcy55ICsgZVBvcy55KSAqIDAuNTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KG1pZFgsIG1pZFksIDB4NWVmMmI2LCAyMik7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChqUG9zLngsIGpQb3MueSwgMHg1Y2U4ZmYsIDEyKTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KGVQb3MueCwgZVBvcy55LCAweGZmY2E2MywgMTIpO1xuICAgICAgfTtcbiAgICAgIHRoaXMuaW1wYWN0TGlzdGVuZXIgPSAodGFyZ2V0TW9vbjogTW9vbklkKSA9PiB7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMubW9vblRvU2NyZWVuKHRhcmdldE1vb24pO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QocG9zLngsIHBvcy55LCAweGZmNmI1NywgMjQpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA1KTtcbiAgICAgIH07XG4gICAgICB0aGlzLm51ZGdlTGlzdGVuZXIgPSAobW9vbklkOiBNb29uSWQsIF9jb3N0OiBudW1iZXIsIGlzU3RhYmlsaXplOiBib29sZWFuKSA9PiB7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMubW9vblRvU2NyZWVuKG1vb25JZCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChwb3MueCwgcG9zLnksIGlzU3RhYmlsaXplID8gMHg1ZWYyYjYgOiAweDVjZThmZiwgMTYpO1xuICAgICAgfTtcblxuICAgICAgdGhpcy5zaW0ub24oJ3N3YXAnLCB0aGlzLnN3YXBMaXN0ZW5lcik7XG4gICAgICB0aGlzLnNpbS5vbignYXN0ZXJvaWRJbXBhY3QnLCB0aGlzLmltcGFjdExpc3RlbmVyKTtcbiAgICAgIHRoaXMuc2ltLm9uKCdudWRnZScsIHRoaXMubnVkZ2VMaXN0ZW5lcik7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICAgIGlmICh0aGlzLnN3YXBMaXN0ZW5lcikgdGhpcy5zaW0ub2ZmKCdzd2FwJywgdGhpcy5zd2FwTGlzdGVuZXIpO1xuICAgICAgICBpZiAodGhpcy5pbXBhY3RMaXN0ZW5lcikgdGhpcy5zaW0ub2ZmKCdhc3Rlcm9pZEltcGFjdCcsIHRoaXMuaW1wYWN0TGlzdGVuZXIpO1xuICAgICAgICBpZiAodGhpcy5udWRnZUxpc3RlbmVyKSB0aGlzLnNpbS5vZmYoJ251ZGdlJywgdGhpcy5udWRnZUxpc3RlbmVyKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wOCk7XG4gICAgdGhpcy5wdWxzZUNsb2NrICs9IGR0O1xuXG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMucmVuZGVyT3JiaXRhbFdvcmxkKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jZW50ZXJYID0gd2lkdGggKiAwLjU7XG4gICAgLy8gU2xpZ2h0IHVwd2FyZCBvZmZzZXQgb24gbmFycm93IHBvcnRyYWl0IHBob25lcyB0byBsZWF2ZSByb29tIGZvciBib3R0b20gZG9ja1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoZWlnaHQgPiB3aWR0aCAqIDEuMTtcbiAgICB0aGlzLmNlbnRlclkgPSBpc1BvcnRyYWl0ID8gaGVpZ2h0ICogMC40NSA6IGhlaWdodCAqIDAuNTtcblxuICAgIC8vIEZpdCBmdWxsIGhvcnNlc2hvZSBvdXRlciByYWRpdXMgKH4xLjM4ICogUjApIGluc2lkZSBzYWZlIHZpZXdwb3J0IGFyZWFcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaGVpZ2h0IDwgNDYwID8gNTIgOiA4MjtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gaXNQb3J0cmFpdCA/IDE4NSA6IGhlaWdodCA8IDQ2MCA/IDY0IDogMTEyO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxODAsIGhlaWdodCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcbiAgICBjb25zdCB1c2FibGVXID0gTWF0aC5tYXgoMjIwLCB3aWR0aCAtIDQ4KTtcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih1c2FibGVXLCB1c2FibGVIKTtcbiAgICB0aGlzLm9yYml0UmFkaXVzUHggPSBNYXRoLm1heCg4NSwgTWF0aC5taW4oMjc1LCBtaW5EaW0gKiAwLjM2NSkpO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBzZWFtbGVzc2x5XG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gd2lkdGggLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgICBjb25zdCBzY2FsZVkgPSBoZWlnaHQgLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgLy8gU2NhbGUgU2F0dXJuIGFuZCBtb29ucyBwcm9wb3J0aW9uYWxseSB0byBvcmJpdFJhZGl1c1B4XG4gICAgaWYgKHRoaXMuc2F0dXJuU3ByaXRlKSB7XG4gICAgICB0aGlzLnNhdHVyblNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSk7XG4gICAgICBjb25zdCBzYXR1cm5UYXJnZXRQeCA9IHRoaXMub3JiaXRSYWRpdXNQeCAqIDAuODg7XG4gICAgICB0aGlzLnNhdHVyblNwcml0ZS5zZXRTY2FsZShzYXR1cm5UYXJnZXRQeCAvIDUxMik7XG4gICAgfVxuXG4gICAgY29uc3QgbW9vbkJhc2VQeCA9IE1hdGgubWF4KDI0LCBNYXRoLm1pbig0NCwgdGhpcy5vcmJpdFJhZGl1c1B4ICogMC4xNzUpKTtcbiAgICBpZiAodGhpcy5qYW51c1Nwcml0ZSkge1xuICAgICAgdGhpcy5qYW51c1Nwcml0ZS5zZXRTY2FsZSgobW9vbkJhc2VQeCAqIDEuMDYpIC8gMjU2KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZXBpbWV0aGV1c1Nwcml0ZSkge1xuICAgICAgdGhpcy5lcGltZXRoZXVzU3ByaXRlLnNldFNjYWxlKChtb29uQmFzZVB4ICogMC45KSAvIDI1Nik7XG4gICAgfVxuICAgIGlmICh0aGlzLmFzdGVyb2lkU3ByaXRlKSB7XG4gICAgICB0aGlzLmFzdGVyb2lkU3ByaXRlLnNldFNjYWxlKChtb29uQmFzZVB4ICogMC44OCkgLyAyNTYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbW9vblRvU2NyZWVuKG1vb25JZDogTW9vbklkKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBtID0gdGhpcy5zaW0uZ2V0TW9vbihtb29uSWQpO1xuICAgIGNvbnN0IHJQeCA9ICgxLjAgKyBtLmRyKSAqIHRoaXMub3JiaXRSYWRpdXNQeDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5jZW50ZXJYICsgTWF0aC5jb3MobS50aGV0YSkgKiByUHgsXG4gICAgICB5OiB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihtLnRoZXRhKSAqIHJQeCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTW9vbkF0KHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBNb29uSWQgfCBudWxsIHtcbiAgICBjb25zdCBoaXRSYWRpdXMgPSBNYXRoLm1heCgzNiwgdGhpcy5vcmJpdFJhZGl1c1B4ICogMC4xOSk7XG4gICAgY29uc3QgalBvcyA9IHRoaXMubW9vblRvU2NyZWVuKCdqYW51cycpO1xuICAgIGNvbnN0IGVQb3MgPSB0aGlzLm1vb25Ub1NjcmVlbignZXBpbWV0aGV1cycpO1xuICAgIGNvbnN0IGRKID0gTWF0aC5oeXBvdChweCAtIGpQb3MueCwgcHkgLSBqUG9zLnkpO1xuICAgIGNvbnN0IGRFID0gTWF0aC5oeXBvdChweCAtIGVQb3MueCwgcHkgLSBlUG9zLnkpO1xuICAgIGlmIChkSiA8PSBoaXRSYWRpdXMgJiYgZEogPD0gZEUpIHJldHVybiAnamFudXMnO1xuICAgIGlmIChkRSA8PSBoaXRSYWRpdXMpIHJldHVybiAnZXBpbWV0aGV1cyc7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biAtPSBkdDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLnBhdXNlZEZvck1vZGFsKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgLy8gQSBidXR0b24gKDApOiBTdGFiaWxpemUgc2VsZWN0ZWQgbW9vbjsgQiBidXR0b24gKDEpOiBzd2l0Y2ggbW9vbjsgRC1wYWQgdXAvZG93bjogb3V0d2FyZC9pbndhcmRcbiAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuc2ltLmFwcGx5U3RhYmlsaXplTnVkZ2UodGhpcy5zaW0uc2VsZWN0ZWRNb29uKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLnNpbS5zZWxlY3RNb29uKHRoaXMuc2ltLnNlbGVjdGVkTW9vbiA9PT0gJ2phbnVzJyA/ICdlcGltZXRoZXVzJyA6ICdqYW51cycpO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM7XG4gICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1sxMl0/LnByZXNzZWQgfHwgKHBhZC5heGVzWzFdID8/IDApIDwgLTAuNikge1xuICAgICAgdGhpcy5zaW0uYXBwbHlEaXJlY3Rpb25hbE51ZGdlKHRoaXMuc2ltLnNlbGVjdGVkTW9vbiwgMC4wNyk7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMztcbiAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCB8fCAocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjYpIHtcbiAgICAgIHRoaXMuc2ltLmFwcGx5RGlyZWN0aW9uYWxOdWRnZSh0aGlzLnNpbS5zZWxlY3RlZE1vb24sIC0wLjA3KTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BkID0gMzUgKyBNYXRoLnJhbmRvbSgpICogOTU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gMC45NTtcbiAgICAgIHAudnkgKj0gMC45NTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJPcmJpdGFsV29ybGQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudHJhY2tHZng7XG4gICAgY29uc3QgZnggPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLmNlbnRlclg7XG4gICAgY29uc3QgY3kgPSB0aGlzLmNlbnRlclk7XG4gICAgY29uc3QgUjAgPSB0aGlzLm9yYml0UmFkaXVzUHg7XG4gICAgY29uc3QgeyBmSiwgZkUgfSA9IHRoaXMuc2ltLmdldE1hc3NGcmFjdGlvbnMoKTtcbiAgICBjb25zdCBzZXAgPSBPcmJpdGFsU2ltdWxhdGlvbi5OT01JTkFMX1NFUDtcblxuICAgIC8vIDEuIFNhZmUgY28tb3JiaXRhbCBjb3JyaWRvciAmIG1lYW4gcmVmZXJlbmNlIG9yYml0XG4gICAgY29uc3Qgc2FmZUlubmVyID0gKDEgLSBPcmJpdGFsU2ltdWxhdGlvbi5NQVhfU0FGRV9PRkZTRVQpICogUjA7XG4gICAgY29uc3Qgc2FmZU91dGVyID0gKDEgKyBPcmJpdGFsU2ltdWxhdGlvbi5NQVhfU0FGRV9PRkZTRVQpICogUjA7XG4gICAgZy5saW5lU3R5bGUoMSwgMHgzYjYzOTksIDAuMjIpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgc2FmZUlubmVyKTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHNhZmVPdXRlcik7XG5cbiAgICAvLyBTdWJ0bGUgZGVncmVlIHRpY2tzIGFyb3VuZCByZWZlcmVuY2Ugb3JiaXRcbiAgICBnLmxpbmVTdHlsZSgxLjIsIDB4NzNiNmZmLCAwLjIyKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gMzYpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCByQSA9IFIwIC0gNDtcbiAgICAgIGNvbnN0IHJCID0gUjAgKyA0O1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKGN4ICsgTWF0aC5jb3MoYW5nKSAqIHJBLCBjeSArIE1hdGguc2luKGFuZykgKiByQSk7XG4gICAgICBnLmxpbmVUbyhjeCArIE1hdGguY29zKGFuZykgKiByQiwgY3kgKyBNYXRoLnNpbihhbmcpICogckIpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gRGFzaGVkIHNoYXJlZCByZWZlcmVuY2Ugb3JiaXQgY2lyY2xlIChSMClcbiAgICB0aGlzLmRyYXdEYXNoZWRDaXJjbGUoZywgY3gsIGN5LCBSMCwgMHg3OWI4ZmYsIDAuMzQsIDQ4KTtcblxuICAgIC8vIDIuIEdsb3dpbmcgSG9yc2VzaG9lIEd1aWRlIFRyYWNrcyAoZHluYW1pY2FsbHkgc2NhbGVkIGJ5IG1hc3MgcmF0aW8hKVxuICAgIGNvbnN0IGpJbm5lclIgPSAoMSAtIGZKICogc2VwKSAqIFIwO1xuICAgIGNvbnN0IGpPdXRlclIgPSAoMSArIGZKICogc2VwKSAqIFIwO1xuICAgIGNvbnN0IGVJbm5lclIgPSAoMSAtIGZFICogc2VwKSAqIFIwO1xuICAgIGNvbnN0IGVPdXRlclIgPSAoMSArIGZFICogc2VwKSAqIFIwO1xuXG4gICAgLy8gRHJhdyB0cmFuc2x1Y2VudCBob3JzZXNob2UgcmliYm9uIGd1aWRlIGZvciBFcGltZXRoZXVzIChnb2xkKSBhbmQgSmFudXMgKGN5YW4pXG4gICAgdGhpcy5kcmF3SG9yc2VzaG9lR3VpZGUoZywgY3gsIGN5LCBlSW5uZXJSLCBlT3V0ZXJSLCAweGZmY2E2MywgMC4yMiwgMC4zOCk7XG4gICAgdGhpcy5kcmF3SG9yc2VzaG9lR3VpZGUoZywgY3gsIGN5LCBqSW5uZXJSLCBqT3V0ZXJSLCAweDVjZThmZiwgMC4yNiwgMC4zOCk7XG5cbiAgICAvLyAzLiBMaXZlIEx1bWlub3VzIE1vb24gVHJhaWxzXG4gICAgdGhpcy5kcmF3TW9vblRyYWlsKGcsIHRoaXMuc2ltLmVwaW1ldGhldXMudHJhaWwsIDB4ZmZjYTYzKTtcbiAgICB0aGlzLmRyYXdNb29uVHJhaWwoZywgdGhpcy5zaW0uamFudXMudHJhaWwsIDB4NWNlOGZmKTtcblxuICAgIC8vIDQuIFVwZGF0ZSBTYXR1cm4gZ2VudGxlIHJvdGF0aW9uXG4gICAgdGhpcy5zYXR1cm5TcHJpdGUucm90YXRpb24gKz0gMC4wMDEyO1xuXG4gICAgLy8gNS4gUG9zaXRpb24gTW9vbnMgJiBkcmF3IHNlbGVjdGlvbiAvIG9mZi10cmFjayByaW5nc1xuICAgIGNvbnN0IGpQb3MgPSB0aGlzLm1vb25Ub1NjcmVlbignamFudXMnKTtcbiAgICBjb25zdCBlUG9zID0gdGhpcy5tb29uVG9TY3JlZW4oJ2VwaW1ldGhldXMnKTtcbiAgICB0aGlzLmphbnVzU3ByaXRlLnNldFBvc2l0aW9uKGpQb3MueCwgalBvcy55KTtcbiAgICB0aGlzLmphbnVzU3ByaXRlLnJvdGF0aW9uID0gdGhpcy5zaW0uamFudXMudGhldGEgKyAwLjU7XG4gICAgdGhpcy5lcGltZXRoZXVzU3ByaXRlLnNldFBvc2l0aW9uKGVQb3MueCwgZVBvcy55KTtcbiAgICB0aGlzLmVwaW1ldGhldXNTcHJpdGUucm90YXRpb24gPSB0aGlzLnNpbS5lcGltZXRoZXVzLnRoZXRhICsgMS4yO1xuXG4gICAgdGhpcy5kcmF3TW9vbkRlY29yYXRpb25zKGZ4LCAnamFudXMnLCBqUG9zLngsIGpQb3MueSwgMHg1Y2U4ZmYpO1xuICAgIHRoaXMuZHJhd01vb25EZWNvcmF0aW9ucyhmeCwgJ2VwaW1ldGhldXMnLCBlUG9zLngsIGVQb3MueSwgMHhmZmNhNjMpO1xuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIGxhYmVsc1xuICAgIGNvbnN0IGxhYmVsT2Zmc2V0ID0gTWF0aC5tYXgoMjAsIFIwICogMC4xMjUpO1xuICAgIHRoaXMuamFudXNMYWJlbC5zZXRQb3NpdGlvbihqUG9zLngsIGpQb3MueSArIGxhYmVsT2Zmc2V0KTtcbiAgICB0aGlzLmVwaW1ldGhldXNMYWJlbC5zZXRQb3NpdGlvbihlUG9zLngsIGVQb3MueSArIGxhYmVsT2Zmc2V0KTtcblxuICAgIC8vIDYuIEdyYXZpdGF0aW9uYWwgRXhjaGFuZ2UgQmVhbSB3aGVuIG1vb25zIGFyZSBuZWFyIGNvbmp1bmN0aW9uIG9yIHN3YXBwaW5nIVxuICAgIGNvbnN0IGRpc3RQeCA9IE1hdGguaHlwb3QoZVBvcy54IC0galBvcy54LCBlUG9zLnkgLSBqUG9zLnkpO1xuICAgIGNvbnN0IHN3YXBSYW5nZVB4ID0gUjAgKiAwLjcyO1xuICAgIGlmIChkaXN0UHggPCBzd2FwUmFuZ2VQeCB8fCB0aGlzLnNpbS5zd2FwRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHByb3hpbWl0eSA9IE1hdGgubWF4KDAsIDEgLSBkaXN0UHggLyBzd2FwUmFuZ2VQeCk7XG4gICAgICBjb25zdCBiZWFtQWxwaGEgPSBNYXRoLm1pbigwLjksIE1hdGgubWF4KHByb3hpbWl0eSAqIDAuNzUsIHRoaXMuc2ltLnN3YXBGbGFzaFRpbWVyICogMC40NSkpO1xuICAgICAgZngubGluZVN0eWxlKDYsIDB4NWVmMmI2LCBiZWFtQWxwaGEgKiAwLjMpO1xuICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICBmeC5tb3ZlVG8oalBvcy54LCBqUG9zLnkpO1xuICAgICAgZngubGluZVRvKGVQb3MueCwgZVBvcy55KTtcbiAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgZngubGluZVN0eWxlKDIsIDB4YjhmZmYwLCBiZWFtQWxwaGEpO1xuICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICBmeC5tb3ZlVG8oalBvcy54LCBqUG9zLnkpO1xuICAgICAgZngubGluZVRvKGVQb3MueCwgZVBvcy55KTtcbiAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyA3LiBSb2d1ZSBBc3Rlcm9pZCAmIERhc2hlZCBXYXJuaW5nIFRyYWplY3RvcnlcbiAgICBjb25zdCBhc3QgPSB0aGlzLnNpbS5hc3Rlcm9pZDtcbiAgICBpZiAoYXN0LmFjdGl2ZSkge1xuICAgICAgY29uc3Qgc3ggPSBjeCArIGFzdC5zdGFydFggKiBSMDtcbiAgICAgIGNvbnN0IHN5ID0gY3kgKyBhc3Quc3RhcnRZICogUjA7XG4gICAgICBjb25zdCBleCA9IGN4ICsgYXN0LmVuZFggKiBSMDtcbiAgICAgIGNvbnN0IGV5ID0gY3kgKyBhc3QuZW5kWSAqIFIwO1xuICAgICAgY29uc3QgaXggPSBjeCArIGFzdC5pbXBhY3RYICogUjA7XG4gICAgICBjb25zdCBpeSA9IGN5ICsgYXN0LmltcGFjdFkgKiBSMDtcblxuICAgICAgLy8gRGFzaGVkIHRyYWplY3Rvcnkgd2FybmluZyBsaW5lXG4gICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGZ4LCBzeCwgc3ksIGV4LCBleSwgMHhmZjZiNTcsIDAuNzIsIDEwLCA4KTtcblxuICAgICAgLy8gUHVsc2luZyBkYW5nZXIgcmV0aWNsZSBhdCBjbG9zZXN0IGFwcHJvYWNoIHBvaW50XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjE4ICogTWF0aC5zaW4odGhpcy5wdWxzZUNsb2NrICogOSk7XG4gICAgICBmeC5saW5lU3R5bGUoMiwgMHhmZjZiNTcsIDAuODUpO1xuICAgICAgZnguc3Ryb2tlQ2lyY2xlKGl4LCBpeSwgMTYgKiBwdWxzZSk7XG4gICAgICBmeC5saW5lU3R5bGUoMS41LCAweGZmYjNhNywgMC42KTtcbiAgICAgIGZ4LnN0cm9rZUNpcmNsZShpeCwgaXksIDI1ICogcHVsc2UpO1xuXG4gICAgICBpZiAoYXN0LnBoYXNlID09PSAnd2FybmluZycpIHtcbiAgICAgICAgdGhpcy5hc3Rlcm9pZFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5hc3Rlcm9pZExhYmVsXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgICAuc2V0UG9zaXRpb24oaXgsIGl5IC0gMjIpXG4gICAgICAgICAgLnNldFRleHQoYFJPR1VFIEFTVEVST0lEICR7TWF0aC5tYXgoMC4xLCBhc3QudGltZVRvSW1wYWN0KS50b0ZpeGVkKDEpfXNgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGF4ID0gY3ggKyBhc3QueCAqIFIwO1xuICAgICAgICBjb25zdCBheSA9IGN5ICsgYXN0LnkgKiBSMDtcbiAgICAgICAgdGhpcy5hc3Rlcm9pZFNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKGF4LCBheSk7XG4gICAgICAgIHRoaXMuYXN0ZXJvaWRTcHJpdGUucm90YXRpb24gKz0gMC4wODtcbiAgICAgICAgdGhpcy5hc3Rlcm9pZExhYmVsLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24oYXgsIGF5IC0gMjIpLnNldFRleHQoJ1JPR1VFIEFTVEVST0lEJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXN0ZXJvaWRTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmFzdGVyb2lkTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gOC4gRHJhZy10by1OdWRnZSBWZWN0b3IgQXJyb3cgUHJldmlld1xuICAgIGlmICh0aGlzLmRyYWdnaW5nTW9vbikge1xuICAgICAgY29uc3Qgb3JpZ2luID0gdGhpcy5tb29uVG9TY3JlZW4odGhpcy5kcmFnZ2luZ01vb24pO1xuICAgICAgY29uc3QgZHggPSB0aGlzLmRyYWdDdXJyZW50WCAtIG9yaWdpbi54O1xuICAgICAgY29uc3QgZHkgPSB0aGlzLmRyYWdDdXJyZW50WSAtIG9yaWdpbi55O1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGxlbiA+PSAxMikge1xuICAgICAgICBjb25zdCBjbGFtcGVkTGVuID0gTWF0aC5taW4obGVuLCAxMTApO1xuICAgICAgICBjb25zdCB1eCA9IGR4IC8gbGVuO1xuICAgICAgICBjb25zdCB1eSA9IGR5IC8gbGVuO1xuICAgICAgICBjb25zdCB0aXBYID0gb3JpZ2luLnggKyB1eCAqIGNsYW1wZWRMZW47XG4gICAgICAgIGNvbnN0IHRpcFkgPSBvcmlnaW4ueSArIHV5ICogY2xhbXBlZExlbjtcblxuICAgICAgICBmeC5saW5lU3R5bGUoNCwgMHg1ZWYyYjYsIDAuOSk7XG4gICAgICAgIGZ4LmJlZ2luUGF0aCgpO1xuICAgICAgICBmeC5tb3ZlVG8ob3JpZ2luLngsIG9yaWdpbi55KTtcbiAgICAgICAgZngubGluZVRvKHRpcFgsIHRpcFkpO1xuICAgICAgICBmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gQXJyb3doZWFkXG4gICAgICAgIGNvbnN0IGhlYWRMZW4gPSAxMjtcbiAgICAgICAgY29uc3QgYTEgPSBNYXRoLmF0YW4yKHV5LCB1eCkgKyAyLjU1O1xuICAgICAgICBjb25zdCBhMiA9IE1hdGguYXRhbjIodXksIHV4KSAtIDIuNTU7XG4gICAgICAgIGZ4LmZpbGxTdHlsZSgweDVlZjJiNiwgMC45NSk7XG4gICAgICAgIGZ4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgICB0aXBYLFxuICAgICAgICAgIHRpcFksXG4gICAgICAgICAgdGlwWCArIE1hdGguY29zKGExKSAqIGhlYWRMZW4sXG4gICAgICAgICAgdGlwWSArIE1hdGguc2luKGExKSAqIGhlYWRMZW4sXG4gICAgICAgICAgdGlwWCArIE1hdGguY29zKGEyKSAqIGhlYWRMZW4sXG4gICAgICAgICAgdGlwWSArIE1hdGguc2luKGEyKSAqIGhlYWRMZW5cbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA5LiBTcGFya2xlIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIGZ4LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqIGFscGhhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdNb29uRGVjb3JhdGlvbnMoXG4gICAgZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBtb29uSWQ6IE1vb25JZCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuc2ltLmdldE1vb24obW9vbklkKTtcbiAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zaW0uc2VsZWN0ZWRNb29uID09PSBtb29uSWQgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgYmFzZVIgPSBNYXRoLm1heCgxOCwgdGhpcy5vcmJpdFJhZGl1c1B4ICogMC4xMTUpO1xuXG4gICAgLy8gU2VsZWN0ZWQgdGFyZ2V0IHJpbmdcbiAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgMC4wOCAqIE1hdGguc2luKHRoaXMucHVsc2VDbG9jayAqIDUpO1xuICAgICAgZngubGluZVN0eWxlKDIsIGNvbG9yLCAwLjg1KTtcbiAgICAgIGZ4LnN0cm9rZUNpcmNsZSh4LCB5LCBiYXNlUiAqIDEuMjUgKiBwdWxzZSk7XG4gICAgfVxuXG4gICAgLy8gVGhydXN0ZXIgbnVkZ2UgZmxhc2ggcmluZ1xuICAgIGlmIChtLm51ZGdlRmxhc2ggPiAwKSB7XG4gICAgICBjb25zdCBleHBhbmQgPSAxICsgKDAuNjUgLSBtLm51ZGdlRmxhc2gpICogMS41O1xuICAgICAgZngubGluZVN0eWxlKDMsIDB4NWVmMmI2LCBNYXRoLm1pbigxLCBtLm51ZGdlRmxhc2ggKiAxLjYpKTtcbiAgICAgIGZ4LnN0cm9rZUNpcmNsZSh4LCB5LCBiYXNlUiAqIGV4cGFuZCk7XG4gICAgfVxuXG4gICAgLy8gT2ZmLXRyYWNrIHBlcnR1cmJhdGlvbiBhbGVydCBoYWxvICsgaWRlYWwtbGFuZSB0YXJnZXQgZ3VpZGVcbiAgICBpZiAobS5vZmZUcmFja0Vycm9yID4gMC4wNTUgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHNldmVyaXR5ID0gTWF0aC5taW4oMSwgKG0ub2ZmVHJhY2tFcnJvciAtIDAuMDU1KSAvIDAuMTYpO1xuICAgICAgY29uc3QgYWxlcnRDb2xvciA9IHNldmVyaXR5ID4gMC41ID8gMHhmZjZiNTcgOiAweGZmY2E2MztcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIDAuMTYgKiBNYXRoLnNpbih0aGlzLnB1bHNlQ2xvY2sgKiAxMCk7XG4gICAgICBmeC5saW5lU3R5bGUoMi41LCBhbGVydENvbG9yLCAwLjkpO1xuICAgICAgZnguc3Ryb2tlQ2lyY2xlKHgsIHksIGJhc2VSICogMS40NSAqIHB1bHNlKTtcblxuICAgICAgLy8gRHJhdyBzaG9ydCBndWlkZSBsaW5lIGZyb20gbW9vbiB0byBpdHMgaWRlYWwgcmFkaWFsIGxhbmVcbiAgICAgIGNvbnN0IGlkZWFsUiA9ICgxLjAgKyBtLmlkZWFsRHIpICogdGhpcy5vcmJpdFJhZGl1c1B4O1xuICAgICAgY29uc3QgaXggPSB0aGlzLmNlbnRlclggKyBNYXRoLmNvcyhtLnRoZXRhKSAqIGlkZWFsUjtcbiAgICAgIGNvbnN0IGl5ID0gdGhpcy5jZW50ZXJZICsgTWF0aC5zaW4obS50aGV0YSkgKiBpZGVhbFI7XG4gICAgICBmeC5saW5lU3R5bGUoMiwgMHg1ZWYyYjYsIDAuODUpO1xuICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICBmeC5tb3ZlVG8oeCwgeSk7XG4gICAgICBmeC5saW5lVG8oaXgsIGl5KTtcbiAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcbiAgICAgIGZ4LmZpbGxTdHlsZSgweDVlZjJiNiwgMC45KTtcbiAgICAgIGZ4LmZpbGxDaXJjbGUoaXgsIGl5LCA0LjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hvcnNlc2hvZUd1aWRlKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgaW5uZXJSOiBudW1iZXIsXG4gICAgb3V0ZXJSOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIGdhcEFuZ2xlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbWlkUiA9IChpbm5lclIgKyBvdXRlclIpICogMC41O1xuICAgIGNvbnN0IGNhcFIgPSBNYXRoLm1heCgyLCAob3V0ZXJSIC0gaW5uZXJSKSAqIDAuNSk7XG4gICAgY29uc3QgY2FwMVggPSBjeCArIE1hdGguY29zKGdhcEFuZ2xlKSAqIG1pZFI7XG4gICAgY29uc3QgY2FwMVkgPSBjeSArIE1hdGguc2luKGdhcEFuZ2xlKSAqIG1pZFI7XG4gICAgY29uc3QgY2FwMlggPSBjeCArIE1hdGguY29zKC1nYXBBbmdsZSkgKiBtaWRSO1xuICAgIGNvbnN0IGNhcDJZID0gY3kgKyBNYXRoLnNpbigtZ2FwQW5nbGUpICogbWlkUjtcblxuICAgIGNvbnN0IHN0cm9rZVBhc3MgPSAod2lkdGg6IG51bWJlciwgcGFzc0FscGhhOiBudW1iZXIpID0+IHtcbiAgICAgIGcubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgcGFzc0FscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyhjeCwgY3ksIGlubmVyUiwgZ2FwQW5nbGUsIE1hdGguUEkgKiAyIC0gZ2FwQW5nbGUsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoY3gsIGN5LCBvdXRlclIsIGdhcEFuZ2xlLCBNYXRoLlBJICogMiAtIGdhcEFuZ2xlLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gU21vb3RoIFUtdHVybiBob3JzZXNob2UgY2FwcyBhdCB0aGUgdHVybmFyb3VuZCBlbmRzXG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoY2FwMVgsIGNhcDFZLCBjYXBSLCBnYXBBbmdsZSAtIE1hdGguUEksIGdhcEFuZ2xlLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKGNhcDJYLCBjYXAyWSwgY2FwUiwgLWdhcEFuZ2xlLCAtZ2FwQW5nbGUgKyBNYXRoLlBJLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9O1xuXG4gICAgLy8gU29mdCBvdXRlciBnbG93ICsgY3Jpc3AgY29yZSB0cmFja1xuICAgIHN0cm9rZVBhc3MoNywgYWxwaGEgKiAwLjI1KTtcbiAgICBzdHJva2VQYXNzKDIuNSwgYWxwaGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TW9vblRyYWlsKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB0cmFpbDogQXJyYXk8eyByOiBudW1iZXI7IHRoZXRhOiBudW1iZXIgfT4sXG4gICAgY29sb3I6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAodHJhaWwubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGNvbnN0IGN4ID0gdGhpcy5jZW50ZXJYO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5jZW50ZXJZO1xuICAgIGNvbnN0IFIwID0gdGhpcy5vcmJpdFJhZGl1c1B4O1xuXG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCB0cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcDAgPSB0cmFpbFtpIC0gMV07XG4gICAgICBjb25zdCBwMSA9IHRyYWlsW2ldO1xuICAgICAgY29uc3QgdCA9IGkgLyB0cmFpbC5sZW5ndGg7XG4gICAgICBjb25zdCB4MCA9IGN4ICsgTWF0aC5jb3MocDAudGhldGEpICogcDAuciAqIFIwO1xuICAgICAgY29uc3QgeTAgPSBjeSArIE1hdGguc2luKHAwLnRoZXRhKSAqIHAwLnIgKiBSMDtcbiAgICAgIGNvbnN0IHgxID0gY3ggKyBNYXRoLmNvcyhwMS50aGV0YSkgKiBwMS5yICogUjA7XG4gICAgICBjb25zdCB5MSA9IGN5ICsgTWF0aC5zaW4ocDEudGhldGEpICogcDEuciAqIFIwO1xuXG4gICAgICBnLmxpbmVTdHlsZSgxLjUgKyB0ICogMy41LCBjb2xvciwgdCAqIDAuOCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeDAsIHkwKTtcbiAgICAgIGcubGluZVRvKHgxLCB5MSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEYXNoZWRDaXJjbGUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIHNlZ21lbnRzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgZy5saW5lU3R5bGUoMS4yLCBjb2xvciwgYWxwaGEpO1xuICAgIGNvbnN0IHN0ZXAgPSAoTWF0aC5QSSAqIDIpIC8gc2VnbWVudHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdtZW50czsgaSsrKSB7XG4gICAgICBjb25zdCBhMCA9IGkgKiBzdGVwO1xuICAgICAgY29uc3QgYTEgPSBhMCArIHN0ZXAgKiAwLjU1O1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKGN4LCBjeSwgciwgYTAsIGExLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEYXNoZWRMaW5lKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBkYXNoTGVuOiBudW1iZXIsXG4gICAgZ2FwTGVuOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSB4MSAtIHgwO1xuICAgIGNvbnN0IGR5ID0geTEgLSB5MDtcbiAgICBjb25zdCB0b3RhbCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAodG90YWwgPCAxKSByZXR1cm47XG4gICAgY29uc3QgdXggPSBkeCAvIHRvdGFsO1xuICAgIGNvbnN0IHV5ID0gZHkgLyB0b3RhbDtcblxuICAgIGcubGluZVN0eWxlKDIuMiwgY29sb3IsIGFscGhhKTtcbiAgICBsZXQgZGlzdCA9IDA7XG4gICAgd2hpbGUgKGRpc3QgPCB0b3RhbCkge1xuICAgICAgY29uc3Qgc2VnRW5kID0gTWF0aC5taW4odG90YWwsIGRpc3QgKyBkYXNoTGVuKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4MCArIHV4ICogZGlzdCwgeTAgKyB1eSAqIGRpc3QpO1xuICAgICAgZy5saW5lVG8oeDAgKyB1eCAqIHNlZ0VuZCwgeTAgKyB1eSAqIHNlZ0VuZCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIGRpc3QgKz0gZGFzaExlbiArIGdhcExlbjtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcERhdGEge1xuICBiYWRnZTogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIGhpbnQ6IHN0cmluZztcbiAgY3RhOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwRGF0YVtdID0gW1xuICB7XG4gICAgYmFkZ2U6ICdTdGVwIDEgb2YgMyBcdTAwQjcgUm90YXRpbmcgRnJhbWUnLFxuICAgIHRpdGxlOiAnV2VsY29tZSB0byBTYXR1cm5cdTIwMTlzIE9yYml0YWwgRGFuY2UhJyxcbiAgICBib2R5OlxuICAgICAgJ0luc3RlYWQgb2Ygd2F0Y2hpbmcgU2F0dXJuXHUyMDE5cyBtb29ucyBibHVyIGluIGZhc3QgY2lyY2xlcywgb3VyIGNhbWVyYSBzcGlucyBhbG9uZyB3aXRoIHRoZWlyIGF2ZXJhZ2Ugb3JiaXQuIEluIHRoaXMgcm90YXRpbmcgZnJhbWUsIEphbnVzIChjeWFuKSBhbmQgRXBpbWV0aGV1cyAoZ29sZCkgdHJhY2UgZ2xvd2luZyBob3JzZXNob2UgdHJhY2tzIScsXG4gICAgaGludDogJ0lubmVyIGxhbmUgPSBvcmJpdHMgZmFzdGVyIChjb3VudGVyLWNsb2Nrd2lzZSkuIE91dGVyIGxhbmUgPSBvcmJpdHMgc2xvd2VyIChjbG9ja3dpc2UpLicsXG4gICAgY3RhOiAnTmV4dCBcdTIxOTInLFxuICB9LFxuICB7XG4gICAgYmFkZ2U6ICdTdGVwIDIgb2YgMyBcdTAwQjcgQ28tT3JiaXRhbCBTd2FwJyxcbiAgICB0aXRsZTogJ1BvbGl0ZSBEYW5jZXJzIEV2ZXJ5IDQgWWVhcnMnLFxuICAgIGJvZHk6XG4gICAgICAnQmVjYXVzZSB0aGUgaW5uZXIgbW9vbiBtb3ZlcyBmYXN0ZXIsIGl0IGNhdGNoZXMgdXAgdG8gdGhlIG91dGVyIG1vb24gZXZlcnkgfjQgc2ltdWxhdGVkIHllYXJzLiBHcmF2aXR5IHR1Z3MgdGhlbTogdGhlIGlubmVyIG1vb24gZ2FpbnMgZW5lcmd5IGFuZCByaXNlcyB0byB0aGUgb3V0ZXIgbGFuZSwgd2hpbGUgdGhlIG91dGVyIG1vb24gZHJvcHMgaW53YXJkXHUyMDE0bm8gY29sbGlzaW9uIScsXG4gICAgaGludDogJ0VhY2ggY2xlYW4gc3dhcCBlYXJucyArMjUgT3JiaXRhbCBFbmVyZ3kgYW5kIGluY3JlYXNlcyB5b3VyIENsZWFuIFN3YXBzIHNjb3JlLicsXG4gICAgY3RhOiAnTmV4dCBcdTIxOTInLFxuICB9LFxuICB7XG4gICAgYmFkZ2U6ICdTdGVwIDMgb2YgMyBcdTAwQjcgRW5lcmd5IE51ZGdlcycsXG4gICAgdGl0bGU6ICdEZWZlbmQgQWdhaW5zdCBSb2d1ZSBBc3Rlcm9pZHMnLFxuICAgIGJvZHk6XG4gICAgICAnV2F0Y2ggZm9yIGRhc2hlZCByZWQgd2FybmluZyBwYXRocyEgQSBwYXNzaW5nIHJvZ3VlIGFzdGVyb2lkIHdpbGwga25vY2sgYSBtb29uIHNsaWdodGx5IG9mZiBpdHMgaG9yc2VzaG9lIHRyYWNrLiBTcGVuZCBPcmJpdGFsIEVuZXJneSBieSBkcmFnZ2luZyBmcm9tIHRoZSBtb29uIG9yIHByZXNzaW5nIElud2FyZCAvIE91dHdhcmQgLyBTdGFiaWxpemUgdG8gZ3VpZGUgaXQgc2FmZWx5IGJhY2suJyxcbiAgICBoaW50OiAnWW91IGNhbiBhbHNvIHRlc3QgZGlmZmVyZW50IE1hc3MgUmF0aW9zIGFueXRpbWUgdG8gc2VlIGhvdyBob3JzZXNob2Ugd2lkdGhzIGNoYW5nZSEnLFxuICAgIGN0YTogJ1N0YXJ0IScsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbmNlcHRQb3B1cERhdGEge1xuICBpZDogQ29uY2VwdElkO1xuICB0YWc6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICBmYWN0OiBzdHJpbmc7XG4gIGdsb3NzYXJ5VGVybTogc3RyaW5nO1xuICBnbG9zc2FyeVNob3J0OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdFBvcHVwRGF0YT4gPSB7XG4gIHJvdGF0aW5nX2ZyYW1lOiB7XG4gICAgaWQ6ICdyb3RhdGluZ19mcmFtZScsXG4gICAgdGFnOiAnT3JiaXRhbCBDb25jZXB0IFx1MDBCNyBQZXJzcGVjdGl2ZScsXG4gICAgdGl0bGU6ICdSb3RhdGluZyBSZWZlcmVuY2UgRnJhbWUnLFxuICAgIGJvZHk6XG4gICAgICAnSW1hZ2luZSBzdGFuZGluZyBvbiBhIG1lcnJ5LWdvLXJvdW5kIHdoaWxlIHdhdGNoaW5nIHR3byBmcmllbmRzIHdhbGsgYXJvdW5kIGl0LiBCeSBzcGlubmluZyBvdXIgdmlldyBhdCB0aGUgbW9vbnNcdTIwMTkgYXZlcmFnZSBzcGVlZCwgdGhlaXIgY2lyY3VsYXIgb3JiaXRzIHR1cm4gaW50byBjbGVhciBob3JzZXNob2Utc2hhcGVkIHBhdGhzLicsXG4gICAgZmFjdDpcbiAgICAgICdSZWFsLVdvcmxkIEFzdHJvbm9teTogTWlzc2lvbiBwbGFubmVycyBhdCBOQVNBIGFuZCBFU0EgdXNlIHJvdGF0aW5nIGZyYW1lcyB0byBwbG90IExhZ3JhbmdlIHBvaW50cyBhbmQgY28tb3JiaXRhbCBwYXRocyBmb3Igc3BhY2UgdGVsZXNjb3Blcy4nLFxuICAgIGdsb3NzYXJ5VGVybTogJ1JvdGF0aW5nIFJlZmVyZW5jZSBGcmFtZScsXG4gICAgZ2xvc3NhcnlTaG9ydDpcbiAgICAgICdBIHNwaW5uaW5nIHBvaW50IG9mIHZpZXcgdGhhdCByb3RhdGVzIGF0IHRoZSBzYW1lIGF2ZXJhZ2Ugc3BlZWQgYXMgYW4gb3JiaXQsIG1ha2luZyByZWxhdGl2ZSBtb3Rpb24gZWFzeSB0byBzZWUuJyxcbiAgfSxcbiAgbGFuZV9zd2FwOiB7XG4gICAgaWQ6ICdsYW5lX3N3YXAnLFxuICAgIHRhZzogJ09yYml0YWwgQ29uY2VwdCBcdTAwQjcgQ28tT3JiaXRhbCBEYW5jZScsXG4gICAgdGl0bGU6ICdDbGVhbiBIb3JzZXNob2UgTGFuZSBTd2FwIScsXG4gICAgYm9keTpcbiAgICAgICdZb3UganVzdCB3aXRuZXNzZWQgYSBjby1vcmJpdGFsIGV4Y2hhbmdlISBBcyB0aGUgZmFzdGVyIGlubmVyIG1vb24gYXBwcm9hY2hlZCBmcm9tIGJlaGluZCwgZ3Jhdml0eSBwdWxsZWQgaXQgZm9yd2FyZFx1MjAxNGdpdmluZyBpdCBlbmVyZ3kgdG8gY2xpbWIgaW50byB0aGUgc2xvd2VyIG91dGVyIGxhbmUuIE1lYW53aGlsZSwgdGhlIG91dGVyIG1vb24gbG9zdCBlbmVyZ3kgYW5kIGRyb3BwZWQgaW50byB0aGUgZmFzdGVyIGlubmVyIGxhbmUuJyxcbiAgICBmYWN0OlxuICAgICAgJ1JlYWwgU2F0dXJuIEZhY3Q6IEphbnVzIGFuZCBFcGltZXRoZXVzIHJlYWxseSB0cmFkZSBsYW5lcyBldmVyeSA0IHllYXJzLCBuZXZlciBnZXR0aW5nIGNsb3NlciB0aGFuIGFib3V0IDE1LDAwMCBrbSEnLFxuICAgIGdsb3NzYXJ5VGVybTogJ0NvLU9yYml0YWwgLyBIb3JzZXNob2UgT3JiaXQnLFxuICAgIGdsb3NzYXJ5U2hvcnQ6XG4gICAgICAnVHdvIG1vb25zIHNoYXJpbmcgbmVhcmx5IHRoZSBzYW1lIG9yYml0IHRoYXQgc3dhcCBpbm5lciBhbmQgb3V0ZXIgbGFuZXMgdmlhIGdyYXZpdHksIHRyYWNpbmcgVS1zaGFwZWQgaG9yc2VzaG9lIHBhdGhzLicsXG4gIH0sXG4gIG1hc3NfcmF0aW86IHtcbiAgICBpZDogJ21hc3NfcmF0aW8nLFxuICAgIHRhZzogJ09yYml0YWwgQ29uY2VwdCBcdTAwQjcgR3Jhdml0eSAmIExldmVyYWdlJyxcbiAgICB0aXRsZTogJ01hc3MgUmF0aW8gJiBDb25zZXJ2YXRpb24nLFxuICAgIGJvZHk6XG4gICAgICAnQ2hhbmdpbmcgdGhlIG1hc3MgcmF0aW8gY2hhbmdlcyBob3cgZmFyIGVhY2ggbW9vbiBzaGlmdHMgZHVyaW5nIGEgc3dhcC4gTGlrZSBhIHNlZXNhdywgdGhlIGxpZ2h0ZXIgbW9vbiBtb3ZlcyBtdWNoIGZhcnRoZXIgcmFkaWFsbHkgd2hpbGUgdGhlIGhlYXZpZXIgbW9vbiBiYXJlbHkgYnVkZ2VzIScsXG4gICAgZmFjdDpcbiAgICAgICdSZWFsIFNhdHVybiBGYWN0OiBKYW51cyBpcyBhYm91dCA0IHRpbWVzIG1vcmUgbWFzc2l2ZSB0aGFuIEVwaW1ldGhldXMsIHNvIEVwaW1ldGhldXMgc2hpZnRzIH44MCBrbSBlYWNoIHN3YXAgd2hpbGUgSmFudXMgb25seSBzaGlmdHMgfjIwIGttLicsXG4gICAgZ2xvc3NhcnlUZXJtOiAnTWFzcyBSYXRpbycsXG4gICAgZ2xvc3NhcnlTaG9ydDpcbiAgICAgICdDb21wYXJpbmcgaG93IGhlYXZ5IG9uZSBtb29uIGlzIHRvIGl0cyBwYXJ0bmVyLiBUaGUgbGlnaHRlciBtb29uIHRha2VzIGEgd2lkZXIgc3dpbmcgZHVyaW5nIGV2ZXJ5IGxhbmUgc3dhcC4nLFxuICB9LFxuICBwZXJ0dXJiYXRpb246IHtcbiAgICBpZDogJ3BlcnR1cmJhdGlvbicsXG4gICAgdGFnOiAnQWxlcnQgXHUwMEI3IEdyYXZpdGF0aW9uYWwgUGVydHVyYmF0aW9uJyxcbiAgICB0aXRsZTogJ1JvZ3VlIEFzdGVyb2lkIEluY29taW5nIScsXG4gICAgYm9keTpcbiAgICAgICdBIHJvZ3VlIHRoaXJkIGJvZHkgaXMgc3dlZXBpbmcgdGhyb3VnaCBTYXR1cm5cdTIwMTlzIG91dGVyIHJpbmcgem9uZSEgSXRzIGdyYXZpdHkgd2lsbCB0dWcgb25lIG1vb24gc2xpZ2h0bHkgb2ZmIGl0cyBjbGVhbiBob3JzZXNob2UgdHJhY2suIFdhdGNoIHRoZSBkYXNoZWQgdHJhamVjdG9yeSBsaW5lIGFuZCBwcmVwYXJlIHRvIG51ZGdlIHRoZSBtb29uIGJhY2suJyxcbiAgICBmYWN0OlxuICAgICAgJ1JlYWwtV29ybGQgU2NpZW5jZTogRXZlbiBhIHRpbnkgZ3Jhdml0YXRpb25hbCBcInBlcnR1cmJhdGlvblwiIChudWRnZSkgZnJvbSBhIHBhc3NpbmcgYm9keSBjYW4gc2xvd2x5IGJ1aWxkIHVwIGFuZCBkZXN0YWJpbGl6ZSBhbiBvcmJpdCBpZiBsZWZ0IHVuY29ycmVjdGVkLicsXG4gICAgZ2xvc3NhcnlUZXJtOiAnR3Jhdml0YXRpb25hbCBQZXJ0dXJiYXRpb24nLFxuICAgIGdsb3NzYXJ5U2hvcnQ6XG4gICAgICAnQW4gb3V0c2lkZSBncmF2aXRhdGlvbmFsIHB1bGwgZnJvbSBhIHRoaXJkIG9iamVjdCAobGlrZSBhIHJvZ3VlIGFzdGVyb2lkKSB0aGF0IG51ZGdlcyBhIG1vb24gb2ZmIGl0cyBpZGVhbCBwYXRoLicsXG4gIH0sXG4gIGVuZXJneV9udWRnZToge1xuICAgIGlkOiAnZW5lcmd5X251ZGdlJyxcbiAgICB0YWc6ICdPcmJpdGFsIENvbmNlcHQgXHUwMEI3IERlbHRhLXYgTWFuZXV2ZXInLFxuICAgIHRpdGxlOiAnT3JiaXRhbCBFbmVyZ3kgTnVkZ2UnLFxuICAgIGJvZHk6XG4gICAgICAnWW91ciB0aHJ1c3RlciBudWRnZSBhZGRlZCBvciByZW1vdmVkIG9yYml0YWwgZW5lcmd5IChjYWxsZWQgZGVsdGEtdikgdG8gc3RlZXIgdGhlIG1vb24gYmFjayBvbnRvIGl0cyBnbG93aW5nIGhvcnNlc2hvZSBjb3JyaWRvci4gS2VlcGluZyBib3RoIG1vb25zIG5lYXIgdGhlaXIgaWRlYWwgbGFuZXMgcHJlc2VydmVzIDE6MSBvcmJpdGFsIHJlc29uYW5jZSEnLFxuICAgIGZhY3Q6XG4gICAgICAnUmVhbCBTcGFjZWNyYWZ0IFdvcmtmbG93OiBTYXRlbGxpdGVzIHBlcmZvcm0gc21hbGwgXCJzdGF0aW9uLWtlZXBpbmdcIiB0aHJ1c3RlciBidXJucyBqdXN0IGxpa2UgdGhpcyB0byBzdGF5IHNhZmVseSBpbiB0aGVpciBhc3NpZ25lZCBvcmJpdGFsIGxhbmVzLicsXG4gICAgZ2xvc3NhcnlUZXJtOiAnT3JiaXRhbCBSZXNvbmFuY2UgJiBEZWx0YS12JyxcbiAgICBnbG9zc2FyeVNob3J0OlxuICAgICAgJ1Jlc29uYW5jZSBpcyBhIHJlcGVhdGluZyBncmF2aXRhdGlvbmFsIHJoeXRobTsgZGVsdGEtdiBpcyBhIGNvbnRyb2xsZWQgc3BlZWQgb3IgZW5lcmd5IG51ZGdlIHVzZWQgdG8ga2VlcCBhbiBvcmJpdCBzdGFibGUuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9PUkRFUjogQ29uY2VwdElkW10gPSBbXG4gICdyb3RhdGluZ19mcmFtZScsXG4gICdsYW5lX3N3YXAnLFxuICAnbWFzc19yYXRpbycsXG4gICdwZXJ0dXJiYXRpb24nLFxuICAnZW5lcmd5X251ZGdlJyxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ09OQ0VQVF9QT1BVUFMsIEdMT1NTQVJZX09SREVSLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZWR1Y2F0aW9uJztcbmltcG9ydCB7IE9yYml0YWxTaW11bGF0aW9uIH0gZnJvbSAnLi9vcmJpdGFsU2ltJztcbmltcG9ydCB0eXBlIHsgQ29uY2VwdElkLCBNb29uSWQsIE9yYml0TG9zdFJlYXNvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdob3JzZXNob2VfbW9vbl9kYW5jZV92MSc7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogT3JiaXRhbFNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBhdWRpb1N0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0QmFubmVyVGV4dCA9ICcnO1xuICBwcml2YXRlIGJhbm5lclRpbWVyID0gMDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBhbGVydEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWNhcmQnKSE7XG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnYW1lb3Zlck1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW1vZGFsJykhO1xuXG4gIHByaXZhdGUgc3RhdFllYXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQteWVhcnMnKSE7XG4gIHByaXZhdGUgc3RhdFN3YXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3dhcHMnKSE7XG4gIHByaXZhdGUgc3RhdEVuZXJneVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1lbmVyZ3ktdGV4dCcpITtcbiAgcHJpdmF0ZSBlbmVyZ3lCYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZXJneS1iYXItZmlsbCcpITtcbiAgcHJpdmF0ZSBsYW5lU3RhdHVzVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYW5lLXN0YXR1cy10ZXh0JykhO1xuXG4gIHByaXZhdGUgbWFzc1NsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXNzLXJhdGlvLXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFzc1JlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWFzcy1yYXRpby1yZWFkb3V0JykhO1xuICBwcml2YXRlIHNlbGVjdGVkTW9vbkJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbGVjdGVkLW1vb24tYmFkZ2UnKSE7XG4gIHByaXZhdGUgYnRuU2VsZWN0SmFudXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNlbGVjdC1qYW51cycpITtcbiAgcHJpdmF0ZSBidG5TZWxlY3RFcGltZXRoZXVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zZWxlY3QtZXBpbWV0aGV1cycpITtcbiAgcHJpdmF0ZSBidG5OdWRnZUluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1udWRnZS1pbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk51ZGdlT3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1udWRnZS1vdXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OdWRnZVN0YWJpbGl6ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbnVkZ2Utc3RhYmlsaXplJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBudWRnZUhpbnRMaW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ251ZGdlLWhpbnQtbGluZScpITtcblxuICBwcml2YXRlIHNwZWVkQnV0dG9uczogUmVjb3JkPG51bWJlciwgSFRNTEVsZW1lbnQ+ID0ge1xuICAgIDA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMCcpISxcbiAgICAxOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTEnKSEsXG4gICAgMjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC0yJykhLFxuICAgIDQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtNCcpISxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcihzaW06IE9yYml0YWxTaW11bGF0aW9uLCBhdWRpbzogQXVkaW9NYW5hZ2VyKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLmJpbmRTaW1FdmVudHMoKTtcbiAgICB0aGlzLmFkYXB0VG91Y2hDb3B5KCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBdWRpbygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5hdWRpb1N0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYXVkaW9TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNDUsIG1pbkdhcE1zOiA0MCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYWRhcHRUb3VjaENvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLm51ZGdlSGludExpbmUudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGlwOiBEcmFnIGRpcmVjdGx5IGZyb20gYSBtb29uIHRvIGFpbSBhIG51ZGdlLCBvciB0YXAgYnV0dG9ucy4nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gICAgbGlzdC5pbm5lckhUTUwgPSBHTE9TU0FSWV9PUkRFUi5tYXAoKGlkKSA9PiB7XG4gICAgICBjb25zdCBjID0gQ09OQ0VQVF9QT1BVUFNbaWRdO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Yy5nbG9zc2FyeVRlcm19PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Yy5nbG9zc2FyeVNob3J0fTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSBzY3JlZW4gYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSh0cnVlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtc2FuZGJveCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZShmYWxzZSk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCB3aXphcmQgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgaWYgKHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5zaW0udHV0b3JpYWxTdGVwICs9IDE7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIC8vIENvbmNlcHQgcG9wLXVwIGNsb3NlXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvc3NhcnkgbW9kYWxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZEZvck1vZGFsID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaWYgKCF0aGlzLnNpbS5hY3RpdmVDb25jZXB0KSB7XG4gICAgICAgIHRoaXMuc2ltLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTcGVlZCBidXR0b25zXG4gICAgZm9yIChjb25zdCBzY2FsZSBvZiBbMCwgMSwgMiwgNF0pIHtcbiAgICAgIHRoaXMuc3BlZWRCdXR0b25zW3NjYWxlXS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zaW0uc2V0VGltZVNjYWxlKHNjYWxlKTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIE1hc3MgcmF0aW8gc2xpZGVyICYgcHJlc2V0c1xuICAgIHRoaXMubWFzc1NsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgIHRoaXMuc2ltLnNldE1hc3NSYXRpbyhwYXJzZUZsb2F0KHRoaXMubWFzc1NsaWRlci52YWx1ZSksIGZhbHNlKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1hc3NTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnNldE1hc3NSYXRpbyhwYXJzZUZsb2F0KHRoaXMubWFzc1NsaWRlci52YWx1ZSksIHRydWUpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1yYXRpb10nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICAgICAgY29uc3QgcmF0aW8gPSBwYXJzZUZsb2F0KGJ0bi5kYXRhc2V0LnJhdGlvIHx8ICc0Jyk7XG4gICAgICAgIHRoaXMuc2ltLnNldE1hc3NSYXRpbyhyYXRpbywgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIE1vb24gc2VsZWN0aW9uICYgTnVkZ2UgYnV0dG9uc1xuICAgIHRoaXMuYnRuU2VsZWN0SmFudXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc2VsZWN0TW9vbignamFudXMnKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNlbGVjdEVwaW1ldGhldXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc2VsZWN0TW9vbignZXBpbWV0aGV1cycpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTnVkZ2VJbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgIHRoaXMuc2ltLmFwcGx5RGlyZWN0aW9uYWxOdWRnZSh0aGlzLnNpbS5zZWxlY3RlZE1vb24sIC0wLjA3NSk7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OdWRnZU91dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgIHRoaXMuc2ltLmFwcGx5RGlyZWN0aW9uYWxOdWRnZSh0aGlzLnNpbS5zZWxlY3RlZE1vb24sIDAuMDc1KTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk51ZGdlU3RhYmlsaXplLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5zaW0uYXBwbHlTdGFiaWxpemVOdWRnZSh0aGlzLnNpbS5zZWxlY3RlZE1vb24pO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcblxuICAgIC8vIEdhbWUgT3ZlciBSZXRyeVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnktZ2FtZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdhbWVvdmVyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5yZXNldCgncGxheWluZycsIHRydWUpO1xuICAgICAgdGhpcy5zaW0udHV0b3JpYWxTdGVwID0gLTE7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSh0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zaW0ucmVzZXQoJ3BsYXlpbmcnLCB0cnVlKTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLnNpbS5hY3RpdmVDb25jZXB0ICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJ0VzY2FwZScpKSB7XG4gICAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2ltLnBhdXNlZEZvck1vZGFsKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnNpbS5zZXRUaW1lU2NhbGUoMSk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB0aGlzLnNpbS5zZXRUaW1lU2NhbGUoMik7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnIHx8IGUua2V5ID09PSAnNCcpIHRoaXMuc2ltLnNldFRpbWVTY2FsZSg0KTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMCcgfHwgZS5rZXkgPT09ICdwJyB8fCBlLmtleSA9PT0gJ1AnKSB7XG4gICAgICAgIHRoaXMuc2ltLnNldFRpbWVTY2FsZSh0aGlzLnNpbS50aW1lU2NhbGUgPT09IDAgPyAxIDogMCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnVGFiJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdE1vb24odGhpcy5zaW0uc2VsZWN0ZWRNb29uID09PSAnamFudXMnID8gJ2VwaW1ldGhldXMnIDogJ2phbnVzJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dVcCcgfHwgZS5rZXkgPT09ICd3JyB8fCBlLmtleSA9PT0gJ1cnKSB7XG4gICAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgICAgdGhpcy5zaW0uYXBwbHlEaXJlY3Rpb25hbE51ZGdlKHRoaXMuc2ltLnNlbGVjdGVkTW9vbiwgMC4wNzUpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93RG93bicgfHwgZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSB7XG4gICAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgICAgdGhpcy5zaW0uYXBwbHlEaXJlY3Rpb25hbE51ZGdlKHRoaXMuc2ltLnNlbGVjdGVkTW9vbiwgLTAuMDc1KTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgICAgdGhpcy5zaW0uYXBwbHlTdGFiaWxpemVOdWRnZSh0aGlzLnNpbS5zZWxlY3RlZE1vb24pO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbignc3dhcCcsIChzd2FwczogbnVtYmVyLCBlbmVyZ3lHYWluOiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3dhcCcsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgdGhpcy5zaG93QmFubmVyKGBDbGVhbiBMYW5lIFN3YXAgIyR7c3dhcHN9ISArJHtlbmVyZ3lHYWlufSBPcmJpdGFsIEVuZXJneWAsIHRydWUsIDIuNCk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgeyBiZXN0U3dhcHM6IHRoaXMuc2ltLmJlc3RTd2FwcyB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdhc3Rlcm9pZFdhcm5pbmcnLCAodGFyZ2V0TW9vbjogTW9vbklkKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2FsZXJ0JywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICAgIGNvbnN0IG5hbWUgPSB0YXJnZXRNb29uID09PSAnamFudXMnID8gJ0phbnVzJyA6ICdFcGltZXRoZXVzJztcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihgV0FSTklORzogUm9ndWUgQXN0ZXJvaWQgYXBwcm9hY2hpbmcgJHtuYW1lfSFgLCBmYWxzZSwgMy42KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdhc3Rlcm9pZEltcGFjdCcsICh0YXJnZXRNb29uOiBNb29uSWQpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW1wYWN0JywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgICAgIGNvbnN0IG5hbWUgPSB0YXJnZXRNb29uID09PSAnamFudXMnID8gJ0phbnVzJyA6ICdFcGltZXRoZXVzJztcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihgJHtuYW1lfSBrbm9ja2VkIG9mZiBjb3Vyc2UhIFVzZSBPcmJpdGFsIEVuZXJneSB0byBudWRnZSBpdCBiYWNrIWAsIGZhbHNlLCAzLjUpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignbnVkZ2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ251ZGdlJywgeyB2b2x1bWU6IDAuNiwgbWluR2FwTXM6IDgwIH0pO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignY29uY2VwdCcsIChjb25jZXB0SWQ6IENvbmNlcHRJZCkgPT4ge1xuICAgICAgdGhpcy5vcGVuQ29uY2VwdE1vZGFsKGNvbmNlcHRJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignb3JiaXRMb3N0JywgKHJlYXNvbjogT3JiaXRMb3N0UmVhc29uLCBtb29uTmFtZTogc3RyaW5nKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xvc3QnLCB7IHZvbHVtZTogMC43IH0pO1xuICAgICAgdGhpcy5vcGVuR2FtZU92ZXJNb2RhbChyZWFzb24sIG1vb25OYW1lKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCB7IGJlc3RTd2FwczogdGhpcy5zaW0uYmVzdFN3YXBzIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKHdpdGhUdXRvcmlhbDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdhbWVvdmVyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0ucmVzZXQoJ3BsYXlpbmcnLCAhd2l0aFR1dG9yaWFsKTtcbiAgICB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPSB3aXRoVHV0b3JpYWwgPyAwIDogLTE7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcih0ZXh0OiBzdHJpbmcsIGlzU3dhcDogYm9vbGVhbiwgZHVyYXRpb25TZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGFzdEJhbm5lclRleHQgPSB0ZXh0O1xuICAgIHRoaXMuYmFubmVyVGltZXIgPSBkdXJhdGlvblNlYztcbiAgICB0aGlzLmFsZXJ0QmFubmVyLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ3N3YXAtYmFubmVyJywgaXNTd2FwKTtcbiAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ29uY2VwdE1vZGFsKGNvbmNlcHRJZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgZGF0YSA9IENPTkNFUFRfUE9QVVBTW2NvbmNlcHRJZF07XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGFnJykhLnRleHRDb250ZW50ID0gZGF0YS50YWc7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSEudGV4dENvbnRlbnQgPSBkYXRhLnRpdGxlO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSEudGV4dENvbnRlbnQgPSBkYXRhLmJvZHk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZmFjdCcpIS50ZXh0Q29udGVudCA9IGRhdGEuZmFjdDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkdhbWVPdmVyTW9kYWwocmVhc29uOiBPcmJpdExvc3RSZWFzb24sIG1vb25OYW1lOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0aXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXRpdGxlJykhO1xuICAgIGNvbnN0IHJlYXNvbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXJlYXNvbicpITtcbiAgICBjb25zdCB0aXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci10aXAnKSE7XG5cbiAgICBpZiAocmVhc29uID09PSAnY29sbGlzaW9uJykge1xuICAgICAgdGl0bGVFbC50ZXh0Q29udGVudCA9ICdNb29ucyBDb2xsaWRlZCEnO1xuICAgICAgcmVhc29uRWwudGV4dENvbnRlbnQgPVxuICAgICAgICAnSmFudXMgYW5kIEVwaW1ldGhldXMgYXBwcm9hY2hlZCBlYWNoIG90aGVyIHRvbyBmYXN0IGFmdGVyIGEgZ3Jhdml0YXRpb25hbCBwZXJ0dXJiYXRpb24gYW5kIGNyb3NzZWQgaW5zaWRlIHRoZWlyIHNhZmUgc3dhcCBkaXN0YW5jZS4nO1xuICAgICAgdGlwRWwudGV4dENvbnRlbnQgPVxuICAgICAgICAnQ2hvcmVvZ3JhcGhlciBUaXA6IEFmdGVyIGEgcm9ndWUgYXN0ZXJvaWQgc3RyaWtlcywgc3BlbmQgT3JiaXRhbCBFbmVyZ3kgdG8gbnVkZ2UgdGhlIGtub2NrZWQgbW9vbiBiYWNrIG9udG8gaXRzIGdsb3dpbmcgaG9yc2VzaG9lIGNvcnJpZG9yIGJlZm9yZSB0aGUgbmV4dCA0LXllYXIgc3dhcCEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aXRsZUVsLnRleHRDb250ZW50ID0gYCR7bW9vbk5hbWV9IERyaWZ0ZWQgT3V0IG9mIFJlc29uYW5jZSFgO1xuICAgICAgcmVhc29uRWwudGV4dENvbnRlbnQgPSBgJHttb29uTmFtZX0gZHJpZnRlZCB0b28gZmFyIG91dHNpZGUgU2F0dXJuJ3Mgc2hhcmVkIGNvLW9yYml0YWwgaG9yc2VzaG9lIHpvbmUsIGJyZWFraW5nIHRoZSAxOjEgb3JiaXRhbCBkYW5jZS5gO1xuICAgICAgdGlwRWwudGV4dENvbnRlbnQgPVxuICAgICAgICAnQ2hvcmVvZ3JhcGhlciBUaXA6IFdhdGNoIGZvciB0aGUgcHVsc2luZyB3YXJuaW5nIHJpbmcgYW5kIGdyZWVuIGlkZWFsLXRyYWNrIGRvdCBvbiBhIHBlcnR1cmJlZCBtb29uXHUyMDE0dXNlIFN0YWJpbGl6ZSBvciBkcmFnIHRvd2FyZCB0aGUgZG90ISc7XG4gICAgfVxuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXllYXJzJykhLnRleHRDb250ZW50ID0gdGhpcy5zaW0uc2ltWWVhcnMudG9GaXhlZCgxKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc3dhcHMnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uY2xlYW5Td2Fwcyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWJlc3QnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uYmVzdFN3YXBzKTtcbiAgICB0aGlzLmdhbWVvdmVyTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhbXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIHRpY2tGcmFtZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmJhbm5lclRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPD0gMCAmJiAhdGhpcy5zaW0uYXN0ZXJvaWQuYWN0aXZlKSB7XG4gICAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMubGFzdEJhbm5lclRleHQgPSAnJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3RhdFllYXJzLnRleHRDb250ZW50ID0gdGhpcy5zaW0uc2ltWWVhcnMudG9GaXhlZCgxKTtcbiAgICAgIHRoaXMuc3RhdFN3YXBzLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2ltLmNsZWFuU3dhcHMpO1xuICAgICAgY29uc3QgZW5lcmd5SW50ID0gTWF0aC5mbG9vcih0aGlzLnNpbS5lbmVyZ3kpO1xuICAgICAgdGhpcy5zdGF0RW5lcmd5VGV4dC50ZXh0Q29udGVudCA9IGAke2VuZXJneUludH0gLyAke3RoaXMuc2ltLm1heEVuZXJneX1gO1xuICAgICAgdGhpcy5lbmVyZ3lCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7KHRoaXMuc2ltLmVuZXJneSAvIHRoaXMuc2ltLm1heEVuZXJneSkgKiAxMDB9JWA7XG5cbiAgICAgIGNvbnN0IGphbnVzSW5uZXIgPSB0aGlzLnNpbS5qYW51cy5kciA8IHRoaXMuc2ltLmVwaW1ldGhldXMuZHI7XG4gICAgICB0aGlzLmxhbmVTdGF0dXNUZXh0LnRleHRDb250ZW50ID0gamFudXNJbm5lclxuICAgICAgICA/ICdKYW51cyBJbm5lciBcdTAwQjcgRXBpbWV0aGV1cyBPdXRlcidcbiAgICAgICAgOiAnRXBpbWV0aGV1cyBJbm5lciBcdTAwQjcgSmFudXMgT3V0ZXInO1xuXG4gICAgICB0aGlzLmJ0bk51ZGdlSW4uZGlzYWJsZWQgPSB0aGlzLnNpbS5lbmVyZ3kgPCAxMjtcbiAgICAgIHRoaXMuYnRuTnVkZ2VPdXQuZGlzYWJsZWQgPSB0aGlzLnNpbS5lbmVyZ3kgPCAxMjtcbiAgICAgIHRoaXMuYnRuTnVkZ2VTdGFiaWxpemUuZGlzYWJsZWQgPSB0aGlzLnNpbS5lbmVyZ3kgPCAxODtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY1VJKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyB8fCB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPj0gMCk7XG5cbiAgICAvLyBUdXRvcmlhbCBjYXJkXG4gICAgaWYgKGlzUGxheWluZyAmJiB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPj0gMCAmJiB0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnNpbS50dXRvcmlhbFN0ZXBdO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWJhZGdlJykhLnRleHRDb250ZW50ID0gc3RlcC5iYWRnZTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSEudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhLnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1oaW50JykhLnRleHRDb250ZW50ID0gc3RlcC5oaW50O1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIS50ZXh0Q29udGVudCA9IHN0ZXAuY3RhO1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIENvbmNlcHQgbW9kYWxcbiAgICBpZiAoIXRoaXMuc2ltLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFNwZWVkIGJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IHNjYWxlIG9mIFswLCAxLCAyLCA0XSkge1xuICAgICAgdGhpcy5zcGVlZEJ1dHRvbnNbc2NhbGVdLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnRpbWVTY2FsZSA9PT0gc2NhbGUpO1xuICAgIH1cblxuICAgIC8vIE1hc3MgcmF0aW8gc2xpZGVyICYgcHJlc2V0c1xuICAgIHRoaXMubWFzc1NsaWRlci52YWx1ZSA9IFN0cmluZyh0aGlzLnNpbS5tYXNzUmF0aW8pO1xuICAgIHRoaXMubWFzc1JlYWRvdXQudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5tYXNzUmF0aW8udG9GaXhlZCgxKX0gOiAxYDtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtcmF0aW9dJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCByID0gcGFyc2VGbG9hdChidG4uZGF0YXNldC5yYXRpbyB8fCAnNCcpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIE1hdGguYWJzKHIgLSB0aGlzLnNpbS5tYXNzUmF0aW8pIDwgMC4wNSk7XG4gICAgfSk7XG5cbiAgICAvLyBTZWxlY3RlZCBtb29uIGJ1dHRvbnNcbiAgICBjb25zdCB0YXJnZXROYW1lID0gdGhpcy5zaW0uc2VsZWN0ZWRNb29uID09PSAnamFudXMnID8gJ0phbnVzJyA6ICdFcGltZXRoZXVzJztcbiAgICB0aGlzLnNlbGVjdGVkTW9vbkJhZGdlLnRleHRDb250ZW50ID0gYFRhcmdldDogJHt0YXJnZXROYW1lfWA7XG4gICAgdGhpcy5zZWxlY3RlZE1vb25CYWRnZS5zdHlsZS5jb2xvciA9XG4gICAgICB0aGlzLnNpbS5zZWxlY3RlZE1vb24gPT09ICdqYW51cycgPyAndmFyKC0tY3lhbiknIDogJ3ZhcigtLWdvbGQpJztcbiAgICB0aGlzLmJ0blNlbGVjdEphbnVzLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnNlbGVjdGVkTW9vbiA9PT0gJ2phbnVzJyk7XG4gICAgdGhpcy5idG5TZWxlY3RFcGltZXRoZXVzLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnNlbGVjdGVkTW9vbiA9PT0gJ2VwaW1ldGhldXMnKTtcblxuICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1Ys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QUMvQjtBQUNBLDBCQUFzQixPQUFPO0FBRzdCLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsY0FBTSxJQUFJLElBQUksUUFBUSxJQUFJLFlBQVk7QUFDdEMsZUFBTztBQUFBLFVBQ0wsUUFBUSxJQUFJO0FBQUEsVUFDWixPQUFPLElBQUk7QUFBQSxVQUNYLE9BQU8sSUFBSSxXQUFXLGFBQWEsSUFBSTtBQUFBLFVBQ3ZDLFVBQVUsT0FBTyxJQUFJLFNBQVMsUUFBUSxDQUFDLENBQUM7QUFBQSxVQUN4QyxZQUFZLElBQUk7QUFBQSxVQUNoQixRQUFRLEtBQUssTUFBTSxJQUFJLE1BQU07QUFBQSxVQUM3QixXQUFXLElBQUk7QUFBQSxVQUNmLFdBQVcsSUFBSTtBQUFBLFVBQ2YsZ0JBQWdCLElBQUksU0FBUztBQUFBLFVBQzdCLFFBQVE7QUFBQSxZQUNOLEdBQUcsUUFBUSxLQUFLLElBQUksRUFBRSxLQUFLLEtBQUssSUFBSSxFQUFFLEtBQUssUUFBUSxDQUFDLENBQUM7QUFBQSxZQUNyRCxHQUFHLFFBQVEsS0FBSyxJQUFJLEVBQUUsS0FBSyxLQUFLLElBQUksRUFBRSxLQUFLLFFBQVEsQ0FBQyxDQUFDO0FBQUEsWUFDckQsY0FBYyxJQUFJO0FBQUEsVUFDcEI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQ3BELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssSUFBSTtBQUFBLFFBQ2Y7QUFDQSxXQUFHLFVBQVUsT0FBTztBQUNwQixXQUFHLE9BQU87QUFBQSxNQUNaO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxhQUFhLENBQUM7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksSUFBSSxjQUFjLEVBQUcsS0FBSSxhQUFhLENBQUM7QUFBQSxNQUM3QztBQUFBLE1BQ0EscUJBQXFCO0FBQ25CLFlBQUksbUJBQW1CO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJTVE9SQUdFX0tFWSIsICJQaGFzZXIiXQp9Cg==
