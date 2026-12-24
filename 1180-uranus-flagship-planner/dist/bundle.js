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

  // ../tmp/pf-build-phaser-shim-SwQ9Pl/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-SwQ9Pl/phaser-global-shim.cjs"(exports, module) {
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
  var MissionAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "uranus_flagship_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_mission.mp3",
        click: "assets/audio/sfx_click.wav",
        beep: "assets/audio/sfx_beep.wav",
        launch: "assets/audio/sfx_launch.wav",
        slingshot: "assets/audio/sfx_slingshot.wav",
        card: "assets/audio/sfx_card.wav",
        alert: "assets/audio/sfx_alert.wav",
        probe: "assets/audio/sfx_probe.wav",
        milestone: "assets/audio/sfx_milestone.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    play(name, volume) {
      this.audio.unlock();
      this.audio.playSfx(name, { volume });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/OrbitalMapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/missionData.ts
  var LAUNCH_WINDOWS = [
    {
      id: "2031-optimal",
      year: 2031,
      name: "2031 Jupiter Slingshot",
      tag: "RECOMMENDED",
      travelYears: 12.6,
      deltaVCost: 380,
      startingRtgWatts: 420,
      earthAngleDeg: -145,
      jupiterAngleDeg: -38,
      uranusAngleDeg: 32,
      recommended: true,
      summary: "Prime planetary alignment! Jupiter gives a huge free speed boost, saving fuel for Miranda & Ariel."
    },
    {
      id: "2032-fast",
      year: 2032,
      name: "2032 Fast-Transfer",
      tag: "HIGH FUEL",
      travelYears: 11.8,
      deltaVCost: 610,
      startingRtgWatts: 420,
      earthAngleDeg: -125,
      jupiterAngleDeg: -12,
      uranusAngleDeg: 40,
      recommended: false,
      summary: "Arrives 10 months sooner with fresher RTG power, but spends much more Delta-v rocket fuel at launch."
    },
    {
      id: "2033-backup",
      year: 2033,
      name: "2033 Extended Assist",
      tag: "LONG CRUISE",
      travelYears: 13.6,
      deltaVCost: 490,
      startingRtgWatts: 410,
      earthAngleDeg: -108,
      jupiterAngleDeg: 14,
      uranusAngleDeg: 48,
      recommended: false,
      summary: "Backup alignment with a longer 13.6-year cruise\u2014requires careful RTG power savings along the way."
    }
  ];
  var EDUCATIONAL_CONCEPTS = {
    principal_investigator: {
      id: "principal_investigator",
      term: "Principal Investigator (PI)",
      tag: "MISSION ROLE",
      title: "Welcome, Principal Investigator!",
      plainExplanation: "You are the lead scientist and mission director of humanity's first dedicated Uranus Orbiter & Probe. Only Voyager 2 ever flew briefly past Uranus in 1986\u2014now it is your job to guide our flagship across 13 years of deep space!",
      realWorldNote: "In the 2023\u20132032 Planetary Science Decadal Survey, NASA and scientists ranked a Uranus Orbiter & Probe as the #1 highest-priority flagship mission for the 2030s."
    },
    launch_window: {
      id: "launch_window",
      term: "Launch Window",
      tag: "ORBITAL TIMING",
      title: "Why Does a Launch Window Matter?",
      plainExplanation: "Planets are always moving around the Sun like runners on different tracks. A Launch Window is the exact time when Earth, Jupiter, and Uranus line up so our spacecraft can hitch a ride using far less rocket fuel.",
      realWorldNote: "In the early 2030s (especially 2031\u20132032), Jupiter sits in the perfect spot to slingshot a heavy Uranus flagship without needing a giant extra rocket stage."
    },
    rtg_power: {
      id: "rtg_power",
      term: "RTG Power Budget",
      tag: "SPACECRAFT POWER",
      title: "How Does an RTG Power the Ship?",
      plainExplanation: "Uranus is 19 times farther from the Sun than Earth, where sunlight is nearly 400 times dimmer\u2014so solar panels will not work! An RTG (Radioisotope Thermoelectric Generator) is a safe nuclear battery that turns gentle heat into steady electricity, slowly fading over 13 years.",
      realWorldNote: "Real outer-planet missions like Voyager 2, Cassini, and New Horizons all relied on Plutonium-238 RTGs paired with rechargeable batteries for peak power bursts."
    },
    delta_v: {
      id: "delta_v",
      term: "Delta-v (Velocity Change)",
      tag: "ROCKET FUEL",
      title: "What is Delta-v?",
      plainExplanation: 'In space there is no air to slow you down, so we measure rocket fuel as Delta-v ("change in speed" in meters per second). Every turn, brake, or orbit change spends Delta-v from your tank.',
      realWorldNote: "Mission planners budget every single meter per second of Delta-v years before launch so the orbiter still has enough fuel to tour Uranus's moons after arrival."
    },
    gravity_assist: {
      id: "gravity_assist",
      term: "Gravity Assist (Slingshot)",
      tag: "ORBITAL PHYSICS",
      title: "How Does a Jupiter Slingshot Work?",
      plainExplanation: "When our spacecraft swings right behind giant planet Jupiter, Jupiter's huge gravity pulls the ship forward\u2014like a skateboarder grabbing the back of a moving bus for a free speed boost! This cuts years off the trip without burning extra fuel.",
      realWorldNote: "Jupiter's gravity assist is what makes a 12-to-13-year trip to Uranus possible for a large flagship orbiter carrying both science instruments and an entry probe."
    },
    cruise_events: {
      id: "cruise_events",
      term: "Deep-Space Cruise Ops",
      tag: "SYSTEMS ENGINEERING",
      title: "Handling Unexpected Cruise Events",
      plainExplanation: "Even in quiet deep space, solar storms, freezing temperatures, and tiny dust grains can stress spacecraft hardware. When an alert card pops up, pick a smart fix to protect your battery, RTG power, and instruments.",
      realWorldNote: "Because radio signals take up to 2.7 hours to reach Uranus, real flight teams design smart power-saving fixes and automated safing routines."
    },
    atmospheric_probe: {
      id: "atmospheric_probe",
      term: "Atmospheric Entry Probe",
      tag: "URANUS SCIENCE",
      title: "Dropping a Probe Into Uranus's Clouds!",
      plainExplanation: "An atmospheric probe is a tough, cone-shaped mini-spacecraft with a heat shield. It plunges straight into Uranus's freezing blue-cyan clouds to measure temperature, methane gas, and 900 km/h supersonic winds before pressure crushes it.",
      realWorldNote: "Scientists have never directly sampled an ice giant's atmosphere! Measuring Uranus's helium, methane, and noble gases reveals how our entire solar system formed."
    },
    relay_timing: {
      id: "relay_timing",
      term: "Probe Relay Timing",
      tag: "COMMUNICATIONS",
      title: "Catching the Probe's Radio Signal",
      plainExplanation: "The tiny entry probe does not have a big enough dish to radio Earth directly. Instead, it beams its discoveries upward to our Flagship Orbiter\u2014so the orbiter MUST fly overhead in the cyan relay cone while the probe descends!",
      realWorldNote: "This exact relay choreography was used by Cassini & Huygens at Titan and Galileo at Jupiter\u2014timing it right maximizes every precious gigabit of atmospheric data."
    },
    icy_moons: {
      id: "icy_moons",
      term: "Icy Moon Tour (Miranda & Ariel)",
      tag: "MOON CHOREOGRAPHY",
      title: "Touring Miranda & Ariel",
      plainExplanation: "Uranus has 28 moons, and Miranda and Ariel are two of the most exciting! Miranda has Verona Rupes\u2014the tallest cliff in the solar system (20 km high)\u2014while Ariel has smooth young icy canyons that hint at a hidden underground ocean.",
      realWorldNote: "By carefully choosing flyby altitude and instrument power, the flagship's magnetometer can detect electric currents from salty oceans hidden beneath the ice!"
    }
  };
  var CRUISE_EVENT_CARDS = [
    {
      id: "solar_storm",
      leg: "jupiter",
      triggerProgress: 0.34,
      title: "Solar Particle Storm Ahead",
      description: "A burst of high-energy particles from the Sun is sweeping across the inner cruise path. How should Flight Control protect the flagship?",
      options: [
        {
          id: "safe_shield",
          label: "Point High-Gain Dish Sunward (Shield Mode)",
          description: "Uses the big antenna as a shield and pauses science sensors temporarily.",
          badges: [
            { text: "-12% Battery", tone: "neg" },
            { text: "+100% Safety", tone: "pos" }
          ],
          effect: { battery: -12, health: 4, score: 80 },
          outcomeToast: "Dish shielded electronics cleanly from the solar storm!"
        },
        {
          id: "sample_storm",
          label: "Keep Magnetometer On & Sample Storm",
          description: "Collects rare heliophysics telemetry, but stresses onboard power buses.",
          badges: [
            { text: "+35 Gb Telemetry", tone: "gold" },
            { text: "-18% Battery", tone: "neg" },
            { text: "-6% Health", tone: "neg" }
          ],
          effect: { telemetry: 35, battery: -18, health: -6, score: 130 },
          outcomeToast: "Captured bonus solar-wind telemetry (+35 Gb)!"
        },
        {
          id: "thruster_dodge",
          label: "Trim Attitude with Thrusters",
          description: "Spends a tiny burst of Delta-v fuel to save battery power.",
          badges: [
            { text: "-35 m/s Delta-v", tone: "neg" },
            { text: "+8% Battery", tone: "pos" }
          ],
          effect: { deltaV: -35, battery: 8, score: 70 },
          outcomeToast: "Attitude trimmed using thrusters\u2014battery preserved!"
        }
      ]
    },
    {
      id: "reaction_wheel",
      leg: "jupiter",
      triggerProgress: 0.72,
      title: "Reaction Wheel Friction Spike",
      description: "Spinning flywheels keep the spacecraft pointed accurately without burning fuel, and Wheel #2 is running cold and stiff.",
      options: [
        {
          id: "warm_bearing",
          label: "Pulse Bearing Heater",
          description: "Warms the lubricant back to optimal temperature using battery reserves.",
          badges: [
            { text: "-14% Battery", tone: "neg" },
            { text: "+6% Health", tone: "pos" }
          ],
          effect: { battery: -14, health: 6, score: 90 },
          outcomeToast: "Wheel #2 warmed smoothly\u2014pointing precision restored!"
        },
        {
          id: "desaturate",
          label: "Unload Momentum with RCS Thrusters",
          description: "Uses a small rocket puff to relieve torque and recharge batteries.",
          badges: [
            { text: "-45 m/s Delta-v", tone: "neg" },
            { text: "+10% Battery", tone: "pos" }
          ],
          effect: { deltaV: -45, battery: 10, score: 85 },
          outcomeToast: "Momentum unloaded cleanly via RCS thrusters!"
        }
      ]
    },
    {
      id: "rtg_shunt",
      leg: "uranus",
      triggerProgress: 0.3,
      title: "Deep-Space Chill: RTG Heat Shunt",
      description: "Out past Saturn, space is -220\xB0C! Your RTG power has naturally faded a bit, and fuel lines need extra warmth.",
      options: [
        {
          id: "route_waste_heat",
          label: "Reroute RTG Waste Heat Louvers",
          description: "Clever engineering! Directs warm RTG radiator heat to the propellant tank.",
          badges: [
            { text: "+14 W RTG Efficiency", tone: "pos" },
            { text: "-8% Battery", tone: "neg" }
          ],
          effect: { rtgBonus: 14, battery: -8, score: 120 },
          outcomeToast: "Waste-heat louvers boosted usable RTG budget (+14 W)!"
        },
        {
          id: "hibernate_science",
          label: "Enter Science Hibernation",
          description: "Sleeps non-essential instruments to top off your batteries for Uranus.",
          badges: [
            { text: "+22% Battery", tone: "pos" },
            { text: "+15 Gb Housekeep", tone: "gold" }
          ],
          effect: { battery: 22, telemetry: 15, score: 95 },
          outcomeToast: "Hibernation mode recharged batteries to healthy margins!"
        }
      ]
    },
    {
      id: "dsn_link",
      leg: "uranus",
      triggerProgress: 0.68,
      title: "Deep Space Network Optical Link",
      description: "Earth's giant 70-meter Deep Space Network antennas just locked onto your flagship for a rare high-speed calibration pass.",
      options: [
        {
          id: "optical_cal",
          label: "Run Laser Telemetry Calibration",
          description: "Spends battery power now to permanently boost science data collection.",
          badges: [
            { text: "+55 Gb Telemetry", tone: "gold" },
            { text: "-15% Battery", tone: "neg" }
          ],
          effect: { telemetry: 55, battery: -15, score: 150 },
          outcomeToast: "Optical link calibrated! +55 Gb outer-system telemetry logged."
        },
        {
          id: "nav_fix",
          label: "Precision Optical Navigation Fix",
          description: "Uses distant stars + Uranus to trim your approach and save arrival fuel.",
          badges: [
            { text: "+85 m/s Delta-v Saved", tone: "pos" },
            { text: "+20 Gb Telemetry", tone: "gold" }
          ],
          effect: { deltaV: 85, telemetry: 20, score: 140 },
          outcomeToast: "Pinpoint navigation fix saved +85 m/s of arrival Delta-v!"
        }
      ]
    }
  ];
  var MANEUVER_PUZZLES = [
    {
      id: "puzzle_hohmann",
      index: 0,
      title: "Puzzle 1: Earth-to-Jupiter Transfer",
      view: "solar",
      goalText: "Adjust Launch Angle and Delta-v Thrust so the cyan orbital arc intercepts Jupiter's golden capture ring!",
      hintText: "Follow the glowing gold flight arrows: aim slightly ahead of Jupiter (~32\xB0 lead) with balanced thrust (~410 m/s).",
      paramALabel: "Launch Lead Angle",
      paramAMin: 0,
      paramAMax: 70,
      paramADefault: 12,
      paramAUnit: "\xB0",
      paramBLabel: "Transfer Delta-v",
      paramBMin: 250,
      paramBMax: 600,
      paramBDefault: 310,
      paramBUnit: " m/s",
      targetA: 34,
      targetB: 415,
      tolA: 9,
      tolB: 50,
      successNote: "Bullseye! By aiming where Jupiter WILL be (not where it is today), your Hohmann transfer saves massive rocket fuel."
    },
    {
      id: "puzzle_slingshot",
      index: 1,
      title: "Puzzle 2: Jupiter Gravity Assist",
      view: "solar",
      goalText: "Tune your Flyby Corridor and Trim Burn so Jupiter's gravity bends your path directly into Uranus's arrival gate!",
      hintText: "Pass close behind Jupiter (~22% corridor) with a light trim burn (~120 m/s) to sling straight toward Uranus.",
      paramALabel: "Flyby Corridor Depth",
      paramAMin: 5,
      paramAMax: 60,
      paramADefault: 45,
      paramAUnit: "%",
      paramBLabel: "Periapsis Trim Burn",
      paramBMin: 40,
      paramBMax: 240,
      paramBDefault: 200,
      paramBUnit: " m/s",
      targetA: 22,
      targetB: 120,
      tolA: 9,
      tolB: 38,
      successNote: "Perfect Gravity Assist! Jupiter's orbital speed whipped the flagship outward toward Uranus almost for free."
    },
    {
      id: "puzzle_relay",
      index: 2,
      title: "Puzzle 3: Uranus Probe Relay Timing",
      view: "uranus",
      goalText: "Time the Probe Release Lead and Orbiter Speed so the Flagship stays inside the cyan relay cone during cloud descent!",
      hintText: "Release the probe ~28\xB0 ahead of periapsis and match orbiter speed (~65%) so the radio beam stays locked.",
      paramALabel: "Probe Release Lead",
      paramAMin: 5,
      paramAMax: 60,
      paramADefault: 48,
      paramAUnit: "\xB0",
      paramBLabel: "Orbiter Relay Speed",
      paramBMin: 20,
      paramBMax: 100,
      paramBDefault: 35,
      paramBUnit: "%",
      targetA: 28,
      targetB: 65,
      tolA: 9,
      tolB: 15,
      successNote: "Relay Lock Confirmed! Your orbiter hovered overhead just long enough to capture 100% of the probe's methane cloud telemetry."
    }
  ];
  var ATMOSPHERIC_DATA = {
    temperatureProfile: [
      { altKm: 300, tempK: 110, label: "Thermosphere" },
      { altKm: 180, tempK: 75, label: "Stratosphere" },
      { altKm: 90, tempK: 49, label: "Tropopause (49 K!)" },
      { altKm: 40, tempK: 68, label: "Methane Cloud Deck" },
      { altKm: 0, tempK: 105, label: "H2S Ice Clouds" },
      { altKm: -60, tempK: 165, label: "Deep Pressurized Layer" }
    ],
    composition: [
      { gas: "Hydrogen (H2)", pct: 82.5, color: "#00e5ff" },
      { gas: "Helium (He)", pct: 15.2, color: "#f5b841" },
      { gas: "Methane (CH4)", pct: 2.3, color: "#34d399" }
    ],
    windSpeeds: [
      { depthBar: "0.5 bar", kmh: 410 },
      { depthBar: "1.5 bar", kmh: 620 },
      { depthBar: "4.0 bar", kmh: 880 },
      { depthBar: "8.0 bar", kmh: 740 }
    ]
  };

  // src/scenes/OrbitalMapScene.ts
  var OrbitalMapScene = class extends import_phaser.default.Scene {
    engine;
    bgImage;
    gfx;
    fxGfx;
    sunSprite;
    earthSprite;
    jupiterSprite;
    uranusSprite;
    mirandaSprite;
    arielSprite;
    flagshipSprite;
    probeSprite;
    labels = {};
    animClock = 0;
    shipPos = { x: 0, y: 0 };
    onResizeBound;
    constructor() {
      super({ key: "OrbitalMapScene" });
    }
    bindEngine(engine) {
      this.engine = engine;
    }
    getShipPosition() {
      return { x: Math.round(this.shipPos.x), y: Math.round(this.shipPos.y) };
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_bg.png");
      this.load.image("sun", "assets/sprites/sun.png");
      this.load.image("earth", "assets/sprites/earth.png");
      this.load.image("jupiter", "assets/sprites/jupiter.png");
      this.load.image("uranus", "assets/sprites/uranus.png");
      this.load.image("flagship", "assets/sprites/flagship.png");
      this.load.image("probe", "assets/sprites/probe.png");
      this.load.image("miranda", "assets/sprites/miranda.png");
      this.load.image("ariel", "assets/sprites/ariel.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "space_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.gfx = this.add.graphics().setDepth(2);
      this.fxGfx = this.add.graphics().setDepth(5);
      this.sunSprite = this.add.image(0, 0, "sun").setDepth(4);
      this.earthSprite = this.add.image(0, 0, "earth").setDepth(4);
      this.jupiterSprite = this.add.image(0, 0, "jupiter").setDepth(4);
      this.uranusSprite = this.add.image(0, 0, "uranus").setDepth(4);
      this.mirandaSprite = this.add.image(0, 0, "miranda").setDepth(4);
      this.arielSprite = this.add.image(0, 0, "ariel").setDepth(4);
      this.flagshipSprite = this.add.image(0, 0, "flagship").setDepth(6);
      this.probeSprite = this.add.image(0, 0, "probe").setDepth(6);
      const labelStyle = {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#bfe8ff",
        backgroundColor: "rgba(5, 13, 27, 0.72)",
        padding: { x: 5, y: 2 }
      };
      for (const key of ["sun", "earth", "jupiter", "uranus", "miranda", "ariel", "flagship"]) {
        const txt = this.add.text(0, 0, key.toUpperCase(), labelStyle).setOrigin(0.5, 0).setDepth(7);
        this.labels[key] = txt;
      }
      this.layoutBackground();
      this.onResizeBound = () => this.layoutBackground();
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.events.emit("scene-ready");
    }
    layoutBackground() {
      if (!this.bgImage) return;
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / Math.max(1, this.bgImage.width);
      const scaleY = h / Math.max(1, this.bgImage.height);
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }
    getMapCenterAndRadius(snap) {
      const w = this.scale.width;
      const h = this.scale.height;
      if (snap.screen === "title") {
        return { cx: w * 0.5, cy: h * 0.52, maxR: Math.min(w, h) * 0.42 };
      }
      if (w <= 680) {
        return {
          cx: w * 0.5,
          cy: h * 0.48,
          maxR: Math.min(w * 0.43, h * 0.22)
        };
      }
      const leftInset = w <= 960 ? 225 : 262;
      const rightInset = w <= 960 ? 278 : 326;
      const topInset = h <= 500 ? 84 : 112;
      const usableW = Math.max(220, w - leftInset - rightInset);
      const usableH = Math.max(200, h - topInset - 22);
      return {
        cx: leftInset + usableW * 0.5,
        cy: topInset + usableH * 0.5,
        maxR: Math.min(usableW, usableH) * 0.45
      };
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.animClock += dt;
      if (!this.engine) return;
      this.engine.step(dt);
      const snap = this.engine.getSnapshot();
      this.gfx.clear();
      this.fxGfx.clear();
      const isUranusLocal = snap.mode === "campaign" && (snap.phase === "uranus_probe" || snap.phase === "uranus_moons" || snap.phase === "mission_complete") || snap.mode === "puzzle" && MANEUVER_PUZZLES[snap.activePuzzleIndex]?.view === "uranus";
      if (isUranusLocal) {
        this.renderUranusLocalView(snap);
      } else {
        this.renderSolarSystemView(snap);
      }
    }
    renderSolarSystemView(snap) {
      const { cx, cy, maxR } = this.getMapCenterAndRadius(snap);
      const rEarth = maxR * 0.34;
      const rJupiter = maxR * 0.66;
      const rUranus = maxR * 0.96;
      this.sunSprite.setVisible(true);
      this.earthSprite.setVisible(true);
      this.jupiterSprite.setVisible(true);
      this.uranusSprite.setVisible(true);
      this.mirandaSprite.setVisible(false);
      this.arielSprite.setVisible(false);
      this.probeSprite.setVisible(false);
      this.labels.sun.setVisible(true);
      this.labels.earth.setVisible(true);
      this.labels.jupiter.setVisible(true);
      this.labels.uranus.setVisible(true);
      this.labels.miranda.setVisible(false);
      this.labels.ariel.setVisible(false);
      this.gfx.lineStyle(1.5, 58879, 0.24);
      this.gfx.strokeCircle(cx, cy, rEarth);
      this.gfx.lineStyle(1.5, 16103489, 0.26);
      this.gfx.strokeCircle(cx, cy, rJupiter);
      this.gfx.lineStyle(1.7, 3718648, 0.32);
      this.gfx.strokeCircle(cx, cy, rUranus);
      const win = LAUNCH_WINDOWS.find((w) => w.id === snap.selectedWindowId) ?? LAUNCH_WINDOWS[0];
      const idleSpin = snap.screen === "title" ? this.animClock * 0.12 : 0;
      const earthRad = import_phaser.default.Math.DegToRad(win.earthAngleDeg) + idleSpin * 1.4;
      const jupRad = import_phaser.default.Math.DegToRad(win.jupiterAngleDeg) + idleSpin * 0.6;
      const uraRad = import_phaser.default.Math.DegToRad(win.uranusAngleDeg) + idleSpin * 0.25;
      const earthPos = {
        x: cx + Math.cos(earthRad) * rEarth,
        y: cy + Math.sin(earthRad) * rEarth
      };
      const jupPos = {
        x: cx + Math.cos(jupRad) * rJupiter,
        y: cy + Math.sin(jupRad) * rJupiter
      };
      const uraPos = {
        x: cx + Math.cos(uraRad) * rUranus,
        y: cy + Math.sin(uraRad) * rUranus
      };
      const bodyScale = Math.max(0.11, Math.min(0.24, maxR / 980));
      this.sunSprite.setPosition(cx, cy).setScale(bodyScale * 1.15);
      this.earthSprite.setPosition(earthPos.x, earthPos.y).setScale(bodyScale * 0.72);
      this.jupiterSprite.setPosition(jupPos.x, jupPos.y).setScale(bodyScale * 1.05);
      this.uranusSprite.setPosition(uraPos.x, uraPos.y).setScale(bodyScale * 0.95);
      this.labels.sun.setPosition(cx, cy + bodyScale * 145);
      this.labels.earth.setPosition(earthPos.x, earthPos.y + bodyScale * 105);
      this.labels.jupiter.setPosition(jupPos.x, jupPos.y + bodyScale * 140);
      this.labels.uranus.setPosition(uraPos.x, uraPos.y + bodyScale * 135);
      if (snap.mode === "puzzle") {
        this.renderSolarPuzzleOverlay(snap, cx, cy, rEarth, rJupiter, rUranus, earthPos, jupPos, uraPos, bodyScale);
        return;
      }
      const ctrl1 = {
        x: (earthPos.x + jupPos.x) * 0.5 + (cy - earthPos.y) * 0.36,
        y: (earthPos.y + jupPos.y) * 0.5 - (cx - earthPos.x) * 0.36
      };
      const ctrl2 = {
        x: (jupPos.x + uraPos.x) * 0.5 - (jupPos.y - cy) * 0.42,
        y: (jupPos.y + uraPos.y) * 0.5 + (jupPos.x - cx) * 0.42
      };
      const leg1Pts = this.sampleQuadBezier(earthPos, ctrl1, jupPos, 48);
      const leg2Pts = this.sampleQuadBezier(jupPos, ctrl2, uraPos, 56);
      const leg1Color = snap.milestones.jupiter ? 3462041 : 58879;
      this.drawGlowingPath(leg1Pts, leg1Color, 2.5, 0.85);
      const leg2Color = snap.phase === "cruise_uranus" || snap.phase === "jupiter_slingshot" ? 16103489 : 58879;
      this.drawGlowingPath(leg2Pts, leg2Color, 2.2, snap.milestones.launch ? 0.8 : 0.42);
      if (snap.phase === "tutorial_welcome" || snap.phase === "tutorial_window" || snap.phase === "tutorial_rtg" || snap.phase === "launch_planning") {
        this.drawAnimatedFlightArrows(leg1Pts, 16765286, 4);
        this.drawAnimatedFlightArrows(leg2Pts, 58879, 3);
        const pulse = 1 + Math.sin(this.animClock * 4) * 0.1;
        this.fxGfx.lineStyle(2, 16765286, 0.8);
        this.fxGfx.strokeCircle(jupPos.x, jupPos.y, bodyScale * 175 * pulse);
      } else if (snap.phase === "jupiter_slingshot") {
        this.drawAnimatedFlightArrows(leg2Pts, 16765286, 5);
        const corridorRadius = snap.slingshotCorridor === "close" ? bodyScale * 150 : snap.slingshotCorridor === "balanced" ? bodyScale * 185 : bodyScale * 225;
        this.fxGfx.lineStyle(2.5, 16765286, 0.9);
        this.fxGfx.strokeCircle(jupPos.x, jupPos.y, corridorRadius);
      }
      let pos = earthPos;
      let angle = 0;
      if (snap.screen === "title") {
        const t = this.animClock * 0.08 % 1;
        const sample = this.evalQuadBezier(earthPos, ctrl1, jupPos, t);
        pos = sample.pos;
        angle = sample.angle;
      } else if (snap.phase === "cruise_jupiter") {
        const sample = this.evalQuadBezier(earthPos, ctrl1, jupPos, snap.legProgress);
        pos = sample.pos;
        angle = sample.angle;
      } else if (snap.phase === "jupiter_slingshot") {
        const sample = this.evalQuadBezier(earthPos, ctrl1, jupPos, 0.98);
        pos = sample.pos;
        angle = sample.angle;
      } else if (snap.phase === "cruise_uranus") {
        const sample = this.evalQuadBezier(jupPos, ctrl2, uraPos, snap.legProgress);
        pos = sample.pos;
        angle = sample.angle;
      } else {
        const sample = this.evalQuadBezier(earthPos, ctrl1, jupPos, 0.04);
        pos = sample.pos;
        angle = sample.angle;
      }
      this.shipPos = pos;
      this.flagshipSprite.setVisible(true).setPosition(pos.x, pos.y).setRotation(angle).setScale(bodyScale * 0.78);
      const nearEarth = import_phaser.default.Math.Distance.Between(pos.x, pos.y, earthPos.x, earthPos.y) < 52;
      this.labels.flagship.setVisible(snap.screen !== "title").setText("FLAGSHIP").setPosition(pos.x, nearEarth ? pos.y - bodyScale * 135 : pos.y + bodyScale * 100);
      if (snap.phase === "cruise_jupiter" || snap.phase === "cruise_uranus") {
        const tailX = pos.x - Math.cos(angle) * (bodyScale * 85);
        const tailY = pos.y - Math.sin(angle) * (bodyScale * 85);
        this.fxGfx.fillStyle(58879, 0.45 + 0.3 * Math.sin(this.animClock * 16));
        this.fxGfx.fillCircle(tailX, tailY, 5.5);
      }
    }
    renderSolarPuzzleOverlay(snap, cx, cy, _rEarth, _rJupiter, _rUranus, earthPos, jupPos, uraPos, bodyScale) {
      const puzzle = MANEUVER_PUZZLES[snap.activePuzzleIndex] ?? MANEUVER_PUZZLES[0];
      const start = puzzle.index === 0 ? earthPos : jupPos;
      const goal = puzzle.index === 0 ? jupPos : uraPos;
      const idealCtrl = {
        x: (start.x + goal.x) * 0.5 + (cy - start.y) * 0.34,
        y: (start.y + goal.y) * 0.5 - (cx - start.x) * 0.34
      };
      const idealPts = this.sampleQuadBezier(start, idealCtrl, goal, 44);
      this.drawAnimatedFlightArrows(idealPts, 16103489, 4);
      this.fxGfx.lineStyle(2.5, 3462041, 0.9);
      this.fxGfx.strokeCircle(goal.x, goal.y, bodyScale * 175);
      const errA = (snap.puzzleParamA - puzzle.targetA) / Math.max(1, puzzle.tolA);
      const errB = (snap.puzzleParamB - puzzle.targetB) / Math.max(1, puzzle.tolB);
      const endOffset = {
        x: goal.x + errA * 24,
        y: goal.y + errB * 22
      };
      const playerCtrl = {
        x: idealCtrl.x + errA * 18,
        y: idealCtrl.y - errB * 18
      };
      const playerPts = this.sampleQuadBezier(start, playerCtrl, endOffset, 44);
      const inTarget = Math.abs(errA) <= 1 && Math.abs(errB) <= 1;
      this.drawGlowingPath(playerPts, inTarget ? 3462041 : 58879, 3, 0.95);
      const t = snap.puzzleResult === "testing" ? snap.puzzleTestProgress : snap.puzzleResult === "success" ? 1 : 0.04;
      const sample = this.evalQuadBezier(start, playerCtrl, endOffset, t);
      this.shipPos = sample.pos;
      this.flagshipSprite.setVisible(true).setPosition(sample.pos.x, sample.pos.y).setRotation(sample.angle).setScale(bodyScale * 0.85);
      this.labels.flagship.setVisible(true).setText("TEST CRAFT").setPosition(sample.pos.x, sample.pos.y + bodyScale * 100);
    }
    renderUranusLocalView(snap) {
      const { cx, cy, maxR } = this.getMapCenterAndRadius(snap);
      const rOrbiter = maxR * 0.48;
      const rMiranda = maxR * 0.72;
      const rAriel = maxR * 0.94;
      const bodyScale = Math.max(0.14, Math.min(0.28, maxR / 820));
      this.sunSprite.setVisible(false);
      this.earthSprite.setVisible(false);
      this.jupiterSprite.setVisible(false);
      this.labels.sun.setVisible(false);
      this.labels.earth.setVisible(false);
      this.labels.jupiter.setVisible(false);
      this.uranusSprite.setVisible(true).setPosition(cx, cy).setScale(bodyScale * 1.9);
      this.labels.uranus.setVisible(true).setText("URANUS").setPosition(cx, cy + bodyScale * 235);
      this.gfx.lineStyle(1.8, 58879, 0.45);
      this.gfx.strokeCircle(cx, cy, rOrbiter);
      this.gfx.lineStyle(1.4, 8246268, 0.32);
      this.gfx.strokeCircle(cx, cy, rMiranda);
      this.gfx.lineStyle(1.4, 16103489, 0.32);
      this.gfx.strokeCircle(cx, cy, rAriel);
      const mirPos = {
        x: cx + Math.cos(snap.mirandaAngle) * rMiranda,
        y: cy + Math.sin(snap.mirandaAngle) * rMiranda
      };
      const ariPos = {
        x: cx + Math.cos(snap.arielAngle) * rAriel,
        y: cy + Math.sin(snap.arielAngle) * rAriel
      };
      this.mirandaSprite.setVisible(true).setPosition(mirPos.x, mirPos.y).setScale(bodyScale * 0.75);
      this.arielSprite.setVisible(true).setPosition(ariPos.x, ariPos.y).setScale(bodyScale * 0.85);
      this.labels.miranda.setVisible(true).setText(snap.mirandaDone ? "MIRANDA \u2713" : "MIRANDA").setPosition(mirPos.x, mirPos.y + bodyScale * 105);
      this.labels.ariel.setVisible(true).setText(snap.arielDone ? "ARIEL \u2713" : "ARIEL").setPosition(ariPos.x, ariPos.y + bodyScale * 115);
      if (snap.phase === "uranus_probe" || snap.mode === "puzzle") {
        const coneColor = snap.relayAligned || snap.mode === "puzzle" ? 3462041 : 58879;
        this.fxGfx.fillStyle(coneColor, 0.14);
        this.fxGfx.slice(cx, cy, rOrbiter * 1.12, -1.15, 0.05, false);
        this.fxGfx.fillPath();
        this.fxGfx.lineStyle(2, coneColor, 0.75);
        this.fxGfx.beginPath();
        this.fxGfx.arc(cx, cy, rOrbiter * 1.12, -1.15, 0.05, false);
        this.fxGfx.strokePath();
      }
      let orbAngle = snap.orbiterAngle;
      let orbRadius = rOrbiter;
      if (snap.mode === "puzzle") {
        const puzzle = MANEUVER_PUZZLES[snap.activePuzzleIndex];
        const leadRad = -0.55 - (snap.puzzleParamA - puzzle.targetA) * 0.025;
        orbAngle = leadRad + snap.puzzleTestProgress * (snap.puzzleParamB / 100) * 1.2;
      } else if (snap.activeMoonFlyby !== "none") {
        const targetPos = snap.activeMoonFlyby === "miranda" ? mirPos : ariPos;
        const targetAngle = Math.atan2(targetPos.y - cy, targetPos.x - cx);
        const targetDist = snap.activeMoonFlyby === "miranda" ? rMiranda : rAriel;
        const swing = Math.sin(snap.moonFlybyProgress * Math.PI);
        orbAngle = targetAngle - (1 - snap.moonFlybyProgress) * 0.6;
        orbRadius = import_phaser.default.Math.Linear(rOrbiter, targetDist - 12, swing);
        this.fxGfx.lineStyle(2, 16765286, 0.85 * swing);
        this.fxGfx.strokeCircle(targetPos.x, targetPos.y, bodyScale * (110 + 70 * swing));
      }
      const shipX = cx + Math.cos(orbAngle) * orbRadius;
      const shipY = cy + Math.sin(orbAngle) * orbRadius;
      const tangent = orbAngle + Math.PI * 0.5;
      this.shipPos = { x: shipX, y: shipY };
      this.flagshipSprite.setVisible(true).setPosition(shipX, shipY).setRotation(tangent).setScale(bodyScale * 0.82);
      this.labels.flagship.setVisible(true).setText("FLAGSHIP").setPosition(shipX, shipY + bodyScale * 105);
      const showProbe = snap.mode === "campaign" && snap.phase === "uranus_probe" && snap.probeDeployed && !snap.probeFinished || snap.mode === "puzzle" && snap.puzzleResult === "testing";
      if (showProbe) {
        const prog = snap.mode === "puzzle" ? snap.puzzleTestProgress : snap.probeProgress;
        const entryAngle = -0.55;
        const startDist = rOrbiter * 0.92;
        const endDist = bodyScale * 95;
        const pDist = import_phaser.default.Math.Linear(startDist, endDist, prog);
        const px = cx + Math.cos(entryAngle) * pDist;
        const py = cy + Math.sin(entryAngle) * pDist;
        this.probeSprite.setVisible(true).setPosition(px, py).setRotation(entryAngle + Math.PI).setScale(bodyScale * 0.55);
        const beamColor = snap.relayAligned ? 3462041 : 16103489;
        this.fxGfx.lineStyle(2, beamColor, 0.78);
        this.fxGfx.lineBetween(px, py, shipX, shipY);
        const ringR = 14 + this.animClock * 42 % 32;
        this.fxGfx.lineStyle(1.6, beamColor, Math.max(0, 1 - ringR / 46));
        this.fxGfx.strokeCircle(px, py, ringR);
      } else {
        this.probeSprite.setVisible(false);
      }
    }
    sampleQuadBezier(p0, p1, p2, steps) {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        pts.push({
          x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
          y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
        });
      }
      return pts;
    }
    evalQuadBezier(p0, p1, p2, t) {
      const u = 1 - t;
      const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
      const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
      const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
      const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
      return { pos: { x, y }, angle: Math.atan2(dy, dx) };
    }
    drawGlowingPath(pts, color, width, alpha) {
      if (pts.length < 2) return;
      this.gfx.lineStyle(width + 4, color, alpha * 0.22);
      this.gfx.beginPath();
      this.gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) this.gfx.lineTo(pts[i].x, pts[i].y);
      this.gfx.strokePath();
      this.gfx.lineStyle(width, color, alpha);
      this.gfx.beginPath();
      this.gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) this.gfx.lineTo(pts[i].x, pts[i].y);
      this.gfx.strokePath();
    }
    drawAnimatedFlightArrows(pts, color, count) {
      if (pts.length < 4) return;
      const flow = this.animClock * 0.28 % 1;
      for (let i = 0; i < count; i++) {
        const frac = (i / count + flow) % 1;
        const idx = Math.min(pts.length - 2, Math.floor(frac * (pts.length - 1)));
        const a = pts[idx];
        const b = pts[idx + 1];
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const sz = 8;
        this.fxGfx.lineStyle(2.4, color, 0.92);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(
          a.x - Math.cos(ang - 0.55) * sz,
          a.y - Math.sin(ang - 0.55) * sz
        );
        this.fxGfx.lineTo(a.x, a.y);
        this.fxGfx.lineTo(
          a.x - Math.cos(ang + 0.55) * sz,
          a.y - Math.sin(ang + 0.55) * sz
        );
        this.fxGfx.strokePath();
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation/MissionEngine.ts
  var BEST_SCORE_KEY = "uranus_flagship_best_score_v1";
  var MissionEngine = class extends eventemitter3_default {
    screen = "title";
    mode = "campaign";
    phase = "tutorial_welcome";
    year = 2031;
    startYear = 2031;
    score = 0;
    bestScore = 0;
    telemetryGb = 0;
    rtgBaseWatts = 420;
    rtgBonusWatts = 0;
    rtgWatts = 420;
    batteryPct = 92;
    deltaV = 1480;
    deltaVMax = 1600;
    healthPct = 100;
    speedMultiplier = 1;
    pausedByUser = false;
    selectedWindowId = LAUNCH_WINDOWS[0].id;
    powerAlloc = {
      navPropulsion: 130,
      science: 110,
      heaters: 120
    };
    legProgress = 0;
    slingshotCorridor = "balanced";
    slingshotPhase = 0.25;
    slingshotDir = 1;
    graphsUnlocked = false;
    probeDataPct = 0;
    probeDeployed = false;
    probeFinished = false;
    probeProgress = 0;
    orbiterAngle = -Math.PI * 0.65;
    mirandaAngle = 0.4;
    arielAngle = 2.5;
    mirandaDone = false;
    arielDone = false;
    activeMoonFlyby = "none";
    moonFlybyProgress = 0;
    moonFlybyBonus = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    activeConcept = null;
    triggeredCards = /* @__PURE__ */ new Set();
    activeChoiceCard = null;
    completedPuzzles = /* @__PURE__ */ new Set();
    activePuzzleIndex = 0;
    puzzleParamA = MANEUVER_PUZZLES[0].paramADefault;
    puzzleParamB = MANEUVER_PUZZLES[0].paramBDefault;
    puzzleResult = "idle";
    puzzleTestProgress = 0;
    milestones = {
      launch: false,
      jupiter: false,
      uranus: false,
      probe: false,
      moons: false
    };
    constructor() {
      super();
      void this.hydrateBestScore();
    }
    async hydrateBestScore() {
      const saved = await loadState(BEST_SCORE_KEY, 0);
      if (Number.isFinite(saved) && saved > this.bestScore) {
        this.bestScore = Math.round(saved);
        this.emitState();
      }
    }
    persistBestScore() {
      if (this.score > this.bestScore) {
        this.bestScore = Math.round(this.score);
        void saveState(BEST_SCORE_KEY, this.bestScore);
      }
    }
    getSelectedWindow() {
      return LAUNCH_WINDOWS.find((w) => w.id === this.selectedWindowId) ?? LAUNCH_WINDOWS[0];
    }
    getActivePuzzle() {
      return MANEUVER_PUZZLES[this.activePuzzleIndex] ?? MANEUVER_PUZZLES[0];
    }
    getNetPowerWatts() {
      const used = this.powerAlloc.navPropulsion + this.powerAlloc.science + this.powerAlloc.heaters;
      return Math.round(this.rtgWatts - used);
    }
    isRelayAligned() {
      let a = (this.orbiterAngle + Math.PI) % (Math.PI * 2) - Math.PI;
      if (a < -Math.PI) a += Math.PI * 2;
      return a >= -1.15 && a <= 0.05;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        mode: this.mode,
        phase: this.phase,
        year: Number(this.year.toFixed(1)),
        score: Math.round(this.score),
        bestScore: this.bestScore,
        telemetryGb: Math.round(this.telemetryGb),
        rtgWatts: Math.round(this.rtgWatts),
        rtgMaxWatts: 450,
        batteryPct: Math.round(this.batteryPct),
        deltaV: Math.round(this.deltaV),
        deltaVMax: this.deltaVMax,
        healthPct: Math.round(this.healthPct),
        speedMultiplier: this.pausedByUser ? 0 : this.speedMultiplier,
        selectedWindowId: this.selectedWindowId,
        powerAlloc: { ...this.powerAlloc },
        netPowerWatts: this.getNetPowerWatts(),
        legProgress: this.legProgress,
        slingshotCorridor: this.slingshotCorridor,
        slingshotPhase: this.slingshotPhase,
        graphsUnlocked: this.graphsUnlocked,
        probeDataPct: Math.round(this.probeDataPct),
        probeDeployed: this.probeDeployed,
        probeFinished: this.probeFinished,
        probeProgress: this.probeProgress,
        orbiterAngle: this.orbiterAngle,
        mirandaAngle: this.mirandaAngle,
        arielAngle: this.arielAngle,
        relayAligned: this.isRelayAligned(),
        mirandaDone: this.mirandaDone,
        arielDone: this.arielDone,
        activeMoonFlyby: this.activeMoonFlyby,
        moonFlybyProgress: this.moonFlybyProgress,
        activeConcept: this.activeConcept,
        activeChoiceCard: this.activeChoiceCard,
        completedPuzzles: Array.from(this.completedPuzzles),
        activePuzzleIndex: this.activePuzzleIndex,
        puzzleParamA: this.puzzleParamA,
        puzzleParamB: this.puzzleParamB,
        puzzleResult: this.puzzleResult,
        puzzleTestProgress: this.puzzleTestProgress,
        milestones: { ...this.milestones }
      };
    }
    emitState() {
      this.emit("state", this.getSnapshot());
    }
    startNewCampaign(skipTutorial = false) {
      this.screen = "playing";
      this.mode = "campaign";
      this.phase = skipTutorial ? "launch_planning" : "tutorial_welcome";
      this.selectedWindowId = LAUNCH_WINDOWS[0].id;
      const win = this.getSelectedWindow();
      this.year = win.year;
      this.startYear = win.year;
      this.score = 0;
      this.telemetryGb = 0;
      this.rtgBaseWatts = win.startingRtgWatts;
      this.rtgBonusWatts = 0;
      this.rtgWatts = win.startingRtgWatts;
      this.batteryPct = 92;
      this.deltaV = 1480;
      this.healthPct = 100;
      this.speedMultiplier = 1;
      this.pausedByUser = false;
      this.powerAlloc = { navPropulsion: 130, science: 110, heaters: 120 };
      this.legProgress = 0;
      this.slingshotCorridor = "balanced";
      this.slingshotPhase = 0.25;
      this.graphsUnlocked = false;
      this.probeDataPct = 0;
      this.probeDeployed = false;
      this.probeFinished = false;
      this.probeProgress = 0;
      this.orbiterAngle = -Math.PI * 0.65;
      this.mirandaDone = false;
      this.arielDone = false;
      this.activeMoonFlyby = "none";
      this.moonFlybyProgress = 0;
      this.triggeredCards.clear();
      this.activeChoiceCard = null;
      this.activeConcept = null;
      this.milestones = {
        launch: false,
        jupiter: false,
        uranus: false,
        probe: false,
        moons: false
      };
      this.emit("sfx", "beep");
      this.emitState();
    }
    cycleLaunchWindow(dir) {
      const idx = LAUNCH_WINDOWS.findIndex((w) => w.id === this.selectedWindowId);
      const next = (idx + dir + LAUNCH_WINDOWS.length) % LAUNCH_WINDOWS.length;
      this.selectLaunchWindow(LAUNCH_WINDOWS[next].id);
    }
    triggerPrimaryAction() {
      if (this.activeConcept) {
        this.dismissConcept();
        return;
      }
      if (this.activeChoiceCard) {
        this.resolveChoiceOption(this.activeChoiceCard.options[0].id);
        return;
      }
      if (this.mode === "puzzle") {
        this.testPuzzleBurn();
        return;
      }
      switch (this.phase) {
        case "tutorial_welcome":
        case "tutorial_window":
        case "tutorial_rtg":
          this.advanceTutorialStep();
          break;
        case "launch_planning":
          this.launchFlagship();
          break;
        case "jupiter_slingshot":
          this.executeJupiterSlingshot();
          break;
        case "uranus_probe":
          if (!this.probeDeployed) this.releaseAtmosphericProbe();
          else if (this.probeFinished) this.proceedToMoonTour();
          break;
        case "uranus_moons":
          if (!this.mirandaDone) this.startMoonFlyby("miranda", "standard");
          else if (!this.arielDone) this.startMoonFlyby("ariel", "standard");
          break;
      }
    }
    openManeuverLab(puzzleIndex = 0) {
      this.screen = "playing";
      this.mode = "puzzle";
      this.selectPuzzle(puzzleIndex);
      this.emit("sfx", "beep");
      this.emitState();
    }
    returnToCampaign() {
      this.mode = "campaign";
      if (this.screen === "title") {
        this.startNewCampaign(false);
        return;
      }
      this.emit("sfx", "click");
      this.emitState();
    }
    selectPuzzle(index) {
      const clamped = Math.max(0, Math.min(MANEUVER_PUZZLES.length - 1, index));
      this.activePuzzleIndex = clamped;
      const p = this.getActivePuzzle();
      this.puzzleParamA = p.paramADefault;
      this.puzzleParamB = p.paramBDefault;
      this.puzzleResult = "idle";
      this.puzzleTestProgress = 0;
      this.emitState();
    }
    setPuzzleParams(a, b) {
      this.puzzleParamA = a;
      this.puzzleParamB = b;
      if (this.puzzleResult !== "idle") {
        this.puzzleResult = "idle";
        this.puzzleTestProgress = 0;
      }
      this.emitState();
    }
    testPuzzleBurn() {
      this.puzzleResult = "testing";
      this.puzzleTestProgress = 0;
      this.emit("sfx", "launch");
      this.emitState();
    }
    triggerConcept(conceptId, force = false) {
      const c = EDUCATIONAL_CONCEPTS[conceptId];
      if (!c) return;
      if (!force && this.seenConcepts.has(conceptId)) return;
      this.seenConcepts.add(conceptId);
      this.activeConcept = c;
      this.emit("sfx", "card");
      this.emitState();
    }
    dismissConcept() {
      this.activeConcept = null;
      this.emit("sfx", "click");
      this.emitState();
    }
    advanceTutorialStep() {
      if (this.phase === "tutorial_welcome") {
        this.phase = "tutorial_window";
        this.triggerConcept("launch_window");
      } else if (this.phase === "tutorial_window") {
        this.phase = "tutorial_rtg";
        this.triggerConcept("rtg_power");
      } else if (this.phase === "tutorial_rtg") {
        this.phase = "launch_planning";
        this.emit("toast", "Guided Dry Run complete! Ready for 2030s Launch.");
        this.emit("sfx", "milestone");
      }
      this.emitState();
    }
    selectLaunchWindow(windowId) {
      const win = LAUNCH_WINDOWS.find((w) => w.id === windowId);
      if (!win) return;
      this.selectedWindowId = win.id;
      this.year = win.year;
      this.startYear = win.year;
      this.rtgBaseWatts = win.startingRtgWatts;
      this.rtgWatts = win.startingRtgWatts + this.rtgBonusWatts;
      this.emit("sfx", "click");
      this.emitState();
    }
    setPowerAllocation(key, watts) {
      this.powerAlloc[key] = Math.max(40, Math.min(220, Math.round(watts)));
      this.emitState();
    }
    setSpeed(mult) {
      if (mult === 0) {
        this.pausedByUser = true;
      } else {
        this.pausedByUser = false;
        this.speedMultiplier = mult;
      }
      this.emit("sfx", "click");
      this.emitState();
    }
    pause() {
      this.pausedByUser = true;
      this.emitState();
    }
    resume() {
      this.pausedByUser = false;
      this.emitState();
    }
    launchFlagship() {
      const win = this.getSelectedWindow();
      this.deltaV = Math.max(200, this.deltaV - win.deltaVCost);
      this.milestones.launch = true;
      this.score += win.recommended ? 220 : 150;
      this.telemetryGb += 25;
      this.legProgress = 0;
      this.phase = "cruise_jupiter";
      this.emit("sfx", "launch");
      this.emit("toast", `Liftoff (${win.year})! Bound for Jupiter Gravity Assist.`);
      this.triggerConcept("cruise_events");
      this.persistBestScore();
      this.emitState();
    }
    resolveChoiceOption(optionId) {
      if (!this.activeChoiceCard) return;
      const opt = this.activeChoiceCard.options.find(
        (o) => o.id === optionId
      );
      if (!opt) return;
      const fx = opt.effect;
      if (fx.battery) this.batteryPct = Math.max(8, Math.min(100, this.batteryPct + fx.battery));
      if (fx.deltaV) this.deltaV = Math.max(100, Math.min(this.deltaVMax, this.deltaV + fx.deltaV));
      if (fx.rtgBonus) this.rtgBonusWatts += fx.rtgBonus;
      if (fx.health) this.healthPct = Math.max(25, Math.min(100, this.healthPct + fx.health));
      if (fx.telemetry) this.telemetryGb += fx.telemetry;
      if (fx.score) this.score += fx.score;
      this.recomputeRtgWatts();
      this.activeChoiceCard = null;
      this.emit("sfx", "beep");
      this.emit("toast", opt.outcomeToast);
      this.persistBestScore();
      this.emitState();
    }
    setSlingshotCorridor(corridor) {
      this.slingshotCorridor = corridor;
      this.emit("sfx", "click");
      this.emitState();
    }
    executeJupiterSlingshot() {
      if (this.phase !== "jupiter_slingshot") return;
      const distFromSweetSpot = Math.abs(this.slingshotPhase - 0.5);
      const perfect = distFromSweetSpot <= 0.16;
      let dvBonus = 0;
      let healthDelta = 0;
      let scoreAdd = 200;
      if (this.slingshotCorridor === "close") {
        dvBonus = perfect ? 160 : 90;
        healthDelta = perfect ? -2 : -8;
        scoreAdd = perfect ? 340 : 220;
      } else if (this.slingshotCorridor === "balanced") {
        dvBonus = perfect ? 110 : 60;
        healthDelta = 0;
        scoreAdd = perfect ? 290 : 200;
      } else {
        dvBonus = 40;
        healthDelta = 2;
        scoreAdd = 175;
      }
      this.deltaV = Math.min(this.deltaVMax, this.deltaV + dvBonus);
      this.healthPct = Math.max(30, Math.min(100, this.healthPct + healthDelta));
      this.telemetryGb += perfect ? 65 : 40;
      this.score += scoreAdd;
      this.milestones.jupiter = true;
      this.legProgress = 0;
      this.phase = "cruise_uranus";
      this.emit("sfx", "slingshot");
      this.emit(
        "toast",
        perfect ? `Precision Jupiter Slingshot! +${dvBonus} m/s saved, heading to Uranus!` : `Jupiter Gravity Assist complete (+${dvBonus} m/s saved)!`
      );
      this.persistBestScore();
      this.emitState();
    }
    releaseAtmosphericProbe() {
      if (this.phase !== "uranus_probe" || this.probeDeployed) return;
      this.probeDeployed = true;
      this.probeProgress = 0;
      this.probeDataPct = 0;
      this.emit("sfx", "probe");
      this.emit("toast", "Atmospheric Probe released! Keep orbiter relay locked!");
      this.emitState();
    }
    proceedToMoonTour() {
      if (this.phase !== "uranus_probe" || !this.probeFinished) return;
      this.phase = "uranus_moons";
      this.triggerConcept("icy_moons");
      this.emit("sfx", "beep");
      this.emitState();
    }
    startMoonFlyby(moon, altitude) {
      if (this.phase !== "uranus_moons" || this.activeMoonFlyby !== "none") return;
      if (moon === "miranda" && this.mirandaDone) return;
      if (moon === "ariel" && this.arielDone) return;
      const dvCost = altitude === "low" ? 140 : 80;
      const batCost = altitude === "low" ? 16 : 9;
      this.deltaV = Math.max(40, this.deltaV - dvCost);
      this.batteryPct = Math.max(10, this.batteryPct - batCost);
      this.activeMoonFlyby = moon;
      this.moonFlybyProgress = 0;
      this.moonFlybyBonus = altitude === "low" ? 160 : 105;
      this.emit("sfx", "slingshot");
      this.emit(
        "toast",
        `Executing ${altitude === "low" ? "Low-Altitude" : "Standard"} ${moon === "miranda" ? "Miranda" : "Ariel"} Flyby!`
      );
      this.emitState();
    }
    skipToPhase(targetPhase) {
      this.screen = "playing";
      this.mode = "campaign";
      this.activeConcept = null;
      this.activeChoiceCard = null;
      this.phase = targetPhase;
      if (targetPhase === "cruise_jupiter") {
        this.milestones.launch = true;
        this.year = 2032.8;
        this.legProgress = 0.45;
      } else if (targetPhase === "jupiter_slingshot") {
        this.milestones.launch = true;
        this.year = 2035.1;
        this.legProgress = 1;
      } else if (targetPhase === "cruise_uranus") {
        this.milestones.launch = true;
        this.milestones.jupiter = true;
        this.year = 2039.2;
        this.legProgress = 0.5;
      } else if (targetPhase === "uranus_probe") {
        this.milestones.launch = true;
        this.milestones.jupiter = true;
        this.milestones.uranus = true;
        this.graphsUnlocked = true;
        this.telemetryGb = Math.max(this.telemetryGb, 220);
        this.year = 2043.6;
      } else if (targetPhase === "uranus_moons") {
        this.milestones.launch = true;
        this.milestones.jupiter = true;
        this.milestones.uranus = true;
        this.milestones.probe = true;
        this.graphsUnlocked = true;
        this.probeFinished = true;
        this.probeDataPct = 94;
        this.telemetryGb = Math.max(this.telemetryGb, 380);
        this.year = 2044.1;
      } else if (targetPhase === "mission_complete") {
        this.milestones = { launch: true, jupiter: true, uranus: true, probe: true, moons: true };
        this.graphsUnlocked = true;
        this.telemetryGb = Math.max(this.telemetryGb, 640);
        this.score = Math.max(this.score, 1480);
        this.year = 2044.5;
        this.screen = "gameover";
      }
      this.recomputeRtgWatts();
      this.emitState();
    }
    recomputeRtgWatts() {
      const elapsedYears = Math.max(0, this.year - this.startYear);
      const decayFactor = Math.pow(0.5, elapsedYears / 46);
      this.rtgWatts = Math.max(260, this.rtgBaseWatts * decayFactor + this.rtgBonusWatts);
    }
    step(dtSeconds) {
      const dt = Math.max(0, Math.min(0.25, dtSeconds));
      this.mirandaAngle += dt * 0.42;
      this.arielAngle += dt * 0.24;
      if (this.screen !== "playing") return;
      if (this.mode === "puzzle") {
        if (this.puzzleResult === "testing") {
          this.puzzleTestProgress += dt * 0.65;
          if (this.puzzleTestProgress >= 1) {
            this.puzzleTestProgress = 1;
            const p = this.getActivePuzzle();
            const okA = Math.abs(this.puzzleParamA - p.targetA) <= p.tolA;
            const okB = Math.abs(this.puzzleParamB - p.targetB) <= p.tolB;
            if (okA && okB) {
              this.puzzleResult = "success";
              if (!this.completedPuzzles.has(p.id)) {
                this.completedPuzzles.add(p.id);
                this.telemetryGb += 45;
                this.score += 180;
                this.persistBestScore();
              }
              this.emit("sfx", "milestone");
              this.emit("toast", `${p.title} Solved! +45 Gb Telemetry`);
            } else {
              this.puzzleResult = "miss";
              this.emit("sfx", "alert");
              this.emit("toast", "Trajectory missed the target gate \u2014 adjust sliders and retry!");
            }
            this.emitState();
          }
        }
        return;
      }
      if (this.activeConcept || this.activeChoiceCard) return;
      if (this.phase === "jupiter_slingshot") {
        this.slingshotPhase += dt * 0.46 * this.slingshotDir;
        if (this.slingshotPhase >= 1) {
          this.slingshotPhase = 1;
          this.slingshotDir = -1;
        } else if (this.slingshotPhase <= 0) {
          this.slingshotPhase = 0;
          this.slingshotDir = 1;
        }
        this.emitState();
        return;
      }
      if (this.phase === "uranus_probe" || this.phase === "uranus_moons") {
        this.orbiterAngle += dt * 0.58;
        if (this.phase === "uranus_probe" && this.probeDeployed && !this.probeFinished) {
          this.probeProgress += dt * 0.22;
          const aligned = this.isRelayAligned();
          const dataRate = aligned ? 26 : 9;
          this.probeDataPct = Math.min(100, this.probeDataPct + dt * dataRate);
          this.telemetryGb += dt * (aligned ? 34 : 11);
          if (this.probeProgress >= 1) {
            this.probeProgress = 1;
            this.probeFinished = true;
            this.milestones.probe = true;
            const bonusScore = Math.round(this.probeDataPct * 3.2);
            this.score += bonusScore;
            this.emit("sfx", "milestone");
            this.emit(
              "toast",
              `Probe descent complete! ${Math.round(this.probeDataPct)}% atmospheric data relayed!`
            );
            this.persistBestScore();
          }
        }
        if (this.phase === "uranus_moons" && this.activeMoonFlyby !== "none") {
          this.moonFlybyProgress += dt * 0.34;
          if (this.moonFlybyProgress >= 1) {
            const moon = this.activeMoonFlyby;
            this.activeMoonFlyby = "none";
            this.moonFlybyProgress = 0;
            if (moon === "miranda") this.mirandaDone = true;
            if (moon === "ariel") this.arielDone = true;
            this.telemetryGb += this.moonFlybyBonus;
            this.score += this.moonFlybyBonus * 2;
            this.year += 0.2;
            this.recomputeRtgWatts();
            this.emit("sfx", "milestone");
            this.emit(
              "toast",
              `${moon === "miranda" ? "Miranda" : "Ariel"} flyby complete! +${this.moonFlybyBonus} Gb science!`
            );
            if (this.mirandaDone && this.arielDone) {
              this.milestones.moons = true;
              this.phase = "mission_complete";
              this.screen = "gameover";
              this.score += Math.round(this.batteryPct * 2 + this.healthPct * 3);
              this.persistBestScore();
              this.emit("sfx", "milestone");
            }
          }
        }
        this.emitState();
        return;
      }
      if (this.phase === "cruise_jupiter" || this.phase === "cruise_uranus") {
        if (this.pausedByUser) return;
        const win = this.getSelectedWindow();
        const legDurationSimSec = this.phase === "cruise_jupiter" ? 11.5 : 15;
        const legYears = this.phase === "cruise_jupiter" ? win.travelYears * 0.32 : win.travelYears * 0.68;
        const stepProg = dt * this.speedMultiplier / legDurationSimSec;
        this.legProgress = Math.min(1, this.legProgress + stepProg);
        this.year += stepProg * legYears;
        this.recomputeRtgWatts();
        const netW = this.getNetPowerWatts();
        this.batteryPct = Math.max(
          5,
          Math.min(100, this.batteryPct + netW * 0.045 * dt * this.speedMultiplier)
        );
        if (this.batteryPct > 12) {
          this.telemetryGb += this.powerAlloc.science / 100 * 2.2 * dt * this.speedMultiplier;
        } else {
          this.healthPct = Math.max(25, this.healthPct - 2.2 * dt * this.speedMultiplier);
        }
        const legKey = this.phase === "cruise_jupiter" ? "jupiter" : "uranus";
        for (const card of CRUISE_EVENT_CARDS) {
          if (card.leg === legKey && !this.triggeredCards.has(card.id) && this.legProgress >= card.triggerProgress) {
            this.triggeredCards.add(card.id);
            this.activeChoiceCard = card;
            this.emit("sfx", "alert");
            this.emitState();
            return;
          }
        }
        if (this.legProgress >= 1) {
          if (this.phase === "cruise_jupiter") {
            this.phase = "jupiter_slingshot";
            this.triggerConcept("gravity_assist");
            this.emit("toast", "Approaching Jupiter! Prepare Gravity Assist Slingshot.");
          } else {
            this.phase = "uranus_probe";
            this.milestones.uranus = true;
            this.graphsUnlocked = true;
            this.telemetryGb += 120;
            this.score += 360;
            this.persistBestScore();
            this.emit("sfx", "milestone");
            this.emit(
              "toast",
              "Uranus Orbit Achieved! +120 Gb Telemetry Boost \u2014 Atmospheric Graphs UNLOCKED!"
            );
            this.triggerConcept("atmospheric_probe");
          }
        }
        this.emitState();
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    engine;
    audio;
    lastCommandRenderKey = "";
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    objectiveBanner = document.getElementById("objective-banner");
    objectiveText = document.getElementById("objective-text");
    panelTelemetry = document.getElementById("panel-telemetry");
    panelCommand = document.getElementById("panel-command");
    commandTitle = document.getElementById("command-title");
    commandBadge = document.getElementById("command-badge");
    commandBody = document.getElementById("command-body");
    modalConcept = document.getElementById("modal-concept");
    modalChoice = document.getElementById("modal-choice");
    modalGraphs = document.getElementById("modal-graphs");
    modalGlossary = document.getElementById("modal-glossary");
    modalReport = document.getElementById("modal-report");
    toastContainer = document.getElementById("toast-container");
    constructor(engine, audio) {
      this.engine = engine;
      this.audio = audio;
      this.bindStaticButtons();
      this.buildGlossary();
      this.engine.on("state", (snap) => this.render(snap));
      this.engine.on("sfx", (name) => this.audio.play(name));
      this.engine.on("toast", (msg) => this.showToast(msg));
      this.render(this.engine.getSnapshot());
    }
    bindStaticButtons() {
      document.getElementById("btn-start-mission").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.engine.startNewCampaign(false);
      });
      document.getElementById("btn-open-lab").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.engine.openManeuverLab(0);
      });
      document.getElementById("btn-title-glossary").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.openGlossary();
      });
      document.getElementById("btn-hud-glossary").addEventListener("click", () => {
        this.audio.play("click");
        this.openGlossary();
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.audio.play("click");
        this.modalGlossary.classList.add("hidden");
        this.syncModalOpenState();
      });
      document.getElementById("btn-hud-graphs").addEventListener("click", () => {
        this.audio.play("click");
        this.openGraphs(this.engine.getSnapshot());
      });
      document.getElementById("btn-graphs-close").addEventListener("click", () => {
        this.audio.play("click");
        this.modalGraphs.classList.add("hidden");
        this.syncModalOpenState();
      });
      document.getElementById("btn-hud-lab").addEventListener("click", () => {
        const snap = this.engine.getSnapshot();
        if (snap.mode === "puzzle") {
          this.engine.returnToCampaign();
        } else {
          this.engine.openManeuverLab(snap.activePuzzleIndex);
        }
      });
      document.getElementById("btn-hud-mute").addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        const icon = document.getElementById("mute-icon");
        icon.textContent = muted ? "\u2715" : "\u266A";
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.engine.dismissConcept();
      });
      document.getElementById("btn-toggle-telemetry").addEventListener("click", () => {
        this.panelTelemetry.classList.toggle("collapsed");
        const btn = document.getElementById("btn-toggle-telemetry");
        btn.textContent = this.panelTelemetry.classList.contains("collapsed") ? "SHOW" : "HIDE";
      });
      document.getElementById("btn-report-graphs").addEventListener("click", () => {
        this.audio.play("click");
        this.openGraphs(this.engine.getSnapshot());
      });
      document.getElementById("btn-report-lab").addEventListener("click", () => {
        this.modalReport.classList.add("hidden");
        this.engine.openManeuverLab(0);
      });
      document.getElementById("btn-report-restart").addEventListener("click", () => {
        this.modalReport.classList.add("hidden");
        this.engine.startNewCampaign(false);
      });
      document.querySelectorAll(".term-help").forEach((btn) => {
        btn.addEventListener("click", () => {
          const conceptId = btn.dataset.concept;
          if (conceptId) this.engine.triggerConcept(conceptId, true);
        });
      });
      window.addEventListener("keydown", (e) => {
        const snap = this.engine.getSnapshot();
        if (snap.screen === "title") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.audio.unlockAndStartBgm();
            this.engine.startNewCampaign(false);
          }
          return;
        }
        if (e.code === "ArrowRight" || e.code === "KeyD") {
          if (snap.phase === "tutorial_window" || snap.phase === "launch_planning") {
            this.engine.cycleLaunchWindow(1);
          } else if (snap.phase === "cruise_jupiter" || snap.phase === "cruise_uranus") {
            this.engine.setSpeed(2);
          }
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          if (snap.phase === "tutorial_window" || snap.phase === "launch_planning") {
            this.engine.cycleLaunchWindow(-1);
          } else if (snap.phase === "cruise_jupiter" || snap.phase === "cruise_uranus") {
            this.engine.setSpeed(1);
          }
        } else if (e.code === "Space" || e.code === "Enter") {
          if (document.activeElement?.tagName !== "BUTTON") {
            e.preventDefault();
            this.engine.triggerPrimaryAction();
          }
        }
      });
    }
    syncModalOpenState() {
      const uiLayer = document.getElementById("ui-layer");
      const anyOpen = !this.modalConcept.classList.contains("hidden") || !this.modalChoice.classList.contains("hidden") || !this.modalGraphs.classList.contains("hidden") || !this.modalGlossary.classList.contains("hidden") || !this.modalReport.classList.contains("hidden");
      uiLayer.classList.toggle("modal-open", anyOpen);
    }
    showToast(msg) {
      const el = document.createElement("div");
      el.className = "toast";
      el.textContent = msg;
      this.toastContainer.appendChild(el);
      window.setTimeout(() => el.remove(), 3400);
    }
    openGlossary() {
      this.modalGlossary.classList.remove("hidden");
      this.syncModalOpenState();
    }
    buildGlossary() {
      const list = document.getElementById("glossary-list");
      list.innerHTML = Object.values(EDUCATIONAL_CONCEPTS).map(
        (c) => `
        <div class="glossary-item">
          <div class="glossary-term">${c.term}</div>
          <p class="glossary-def">${c.plainExplanation}</p>
        </div>`
      ).join("");
    }
    openGraphs(snap) {
      const statusNote = document.getElementById("graphs-status-note");
      const grid = document.getElementById("graphs-grid");
      if (!snap.graphsUnlocked) {
        statusNote.textContent = "Locked until Uranus Orbit Arrival! Reach Uranus in the 13-year campaign to receive a Mission Telemetry Boost and unlock live atmospheric graphs.";
        grid.innerHTML = `
        <div class="graph-box">
          <h3>Temperature vs. Altitude</h3>
          <p class="graph-caption">Awaiting Uranus Arrival telemetry...</p>
        </div>
        <div class="graph-box">
          <h3>Methane &amp; Ice-Giant Gas Mix</h3>
          <p class="graph-caption">Awaiting Uranus Arrival telemetry...</p>
        </div>
        <div class="graph-box">
          <h3>Supersonic Zonal Winds</h3>
          <p class="graph-caption">Awaiting Uranus Arrival telemetry...</p>
        </div>`;
      } else {
        const probeDetail = snap.probeFinished ? `Enhanced with ${snap.probeDataPct}% direct Atmospheric Entry Probe descent data!` : "Unlocked via Uranus Orbit Arrival telemetry boost! Drop the Atmospheric Probe to enrich deep-cloud data.";
        statusNote.textContent = probeDetail;
        const tempPoints = ATMOSPHERIC_DATA.temperatureProfile.map((pt, i) => {
          const x = 34 + pt.tempK / 180 * 150;
          const y = 18 + i * 24;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(" ");
        const compBars = ATMOSPHERIC_DATA.composition.map(
          (c, i) => `
          <text x="4" y="${26 + i * 42}" fill="#cfe4f5" font-size="11" font-family="Space Mono">${c.gas} (${c.pct}%)</text>
          <rect x="4" y="${32 + i * 42}" width="192" height="12" rx="4" fill="#0b1d36"/>
          <rect x="4" y="${32 + i * 42}" width="${Math.max(10, c.pct / 100 * 192).toFixed(1)}" height="12" rx="4" fill="${c.color}"/>`
        ).join("");
        const windBars = ATMOSPHERIC_DATA.windSpeeds.map(
          (w, i) => `
          <text x="4" y="${22 + i * 33}" fill="#cfe4f5" font-size="10.5" font-family="Space Mono">${w.depthBar}</text>
          <rect x="60" y="${12 + i * 33}" width="84" height="12" rx="4" fill="#0b1d36"/>
          <rect x="60" y="${12 + i * 33}" width="${(w.kmh / 950 * 84).toFixed(1)}" height="12" rx="4" fill="#00e5ff"/>
          <text x="196" y="${22 + i * 33}" text-anchor="end" fill="#ffd166" font-size="10" font-family="Space Mono">${w.kmh} km/h</text>`
        ).join("");
        grid.innerHTML = `
        <div class="graph-box">
          <h3>Temperature vs. Altitude</h3>
          <svg viewBox="0 0 200 155" width="100%" height="155" aria-label="Uranus temperature profile">
            <line x1="28" y1="10" x2="28" y2="140" stroke="#265077" stroke-width="1"/>
            <line x1="28" y1="140" x2="194" y2="140" stroke="#265077" stroke-width="1"/>
            <polyline fill="none" stroke="#00e5ff" stroke-width="2.5" points="${tempPoints}"/>
            ${ATMOSPHERIC_DATA.temperatureProfile.map((pt, i) => {
          const x = 34 + pt.tempK / 180 * 150;
          const y = 18 + i * 24;
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#ffd166"/>`;
        }).join("")}
            <text x="86" y="69" fill="#ffd166" font-size="9.5" font-family="Space Mono">49K Tropopause</text>
            <text x="30" y="152" fill="#8fb2ce" font-size="9.5" font-family="Space Mono">40K</text>
            <text x="194" y="152" text-anchor="end" fill="#8fb2ce" font-size="9.5" font-family="Space Mono">170K</text>
          </svg>
          <p class="graph-caption">Uranus reaches 49 Kelvin (-224\xB0C) at its tropopause\u2014the coldest planetary atmosphere in our Solar System!</p>
        </div>
        <div class="graph-box">
          <h3>Ice-Giant Gas Composition</h3>
          <svg viewBox="0 0 200 155" width="100%" height="155" aria-label="Uranus gas composition">
            ${compBars}
          </svg>
          <p class="graph-caption">Methane (CH4) absorbs red sunlight and reflects crisp cyan-blue light back into space.</p>
        </div>
        <div class="graph-box">
          <h3>Supersonic Wind Speeds</h3>
          <svg viewBox="0 0 200 155" width="100%" height="155" aria-label="Uranus wind speeds">
            ${windBars}
          </svg>
          <p class="graph-caption">Jet streams whip around Uranus at nearly 900 km/h\u2014faster than a commercial jetliner!</p>
        </div>`;
      }
      this.modalGraphs.classList.remove("hidden");
      this.syncModalOpenState();
    }
    render(snap) {
      const onTitle = snap.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !onTitle);
      this.topBar.classList.toggle("hidden", onTitle);
      this.objectiveBanner.classList.toggle("hidden", onTitle);
      this.panelTelemetry.classList.toggle("hidden", onTitle);
      this.panelCommand.classList.toggle("hidden", onTitle);
      const bestEl = document.getElementById("title-best-score");
      bestEl.textContent = snap.bestScore > 0 ? `BEST MISSION SCORE: ${snap.bestScore}` : "BEST MISSION SCORE: --";
      if (onTitle) return;
      document.getElementById("hud-year").textContent = snap.year.toFixed(1);
      document.getElementById("hud-telemetry").textContent = `${snap.telemetryGb} Gb`;
      document.getElementById("hud-phase").textContent = snap.mode === "puzzle" ? "MANEUVER LAB" : this.formatPhaseLabel(snap.phase);
      const btnGraphs = document.getElementById("btn-hud-graphs");
      btnGraphs.classList.toggle("locked", !snap.graphsUnlocked);
      btnGraphs.classList.toggle("unlocked-glow", snap.graphsUnlocked);
      const btnLab = document.getElementById("btn-hud-lab");
      btnLab.innerHTML = snap.mode === "puzzle" ? '<span class="chip-icon">&#8592;</span> CAMPAIGN' : '<span class="chip-icon">&#9737;</span> LAB';
      document.getElementById("val-rtg").textContent = `${snap.rtgWatts} W`;
      document.getElementById("bar-rtg").style.width = `${Math.min(
        100,
        snap.rtgWatts / snap.rtgMaxWatts * 100
      ).toFixed(1)}%`;
      document.getElementById("val-battery").textContent = `${snap.batteryPct}%`;
      const barBat = document.getElementById("bar-battery");
      barBat.style.width = `${snap.batteryPct}%`;
      barBat.className = `meter-fill ${snap.batteryPct < 25 ? "coral-fill" : "gold-fill"}`;
      const netW = snap.netPowerWatts;
      document.getElementById("sub-battery").textContent = netW >= 0 ? `Net flow: +${netW} W (Charging)` : `Net flow: ${netW} W (Draining battery!)`;
      document.getElementById("val-deltav").textContent = `${snap.deltaV.toLocaleString()} m/s`;
      document.getElementById("bar-deltav").style.width = `${Math.min(
        100,
        snap.deltaV / snap.deltaVMax * 100
      ).toFixed(1)}%`;
      document.getElementById("val-health").textContent = `${snap.healthPct}%`;
      document.getElementById("bar-health").style.width = `${snap.healthPct}%`;
      document.getElementById("ms-launch").classList.toggle("done", snap.milestones.launch);
      document.getElementById("ms-jupiter").classList.toggle("done", snap.milestones.jupiter);
      document.getElementById("ms-uranus").classList.toggle("done", snap.milestones.uranus);
      document.getElementById("ms-probe").classList.toggle("done", snap.milestones.probe);
      document.getElementById("ms-moons").classList.toggle("done", snap.milestones.moons);
      this.objectiveText.textContent = this.getObjectiveCopy(snap);
      if (snap.activeConcept) {
        document.getElementById("concept-tag").textContent = snap.activeConcept.tag;
        document.getElementById("concept-title").textContent = snap.activeConcept.title;
        document.getElementById("concept-plain").textContent = snap.activeConcept.plainExplanation;
        document.getElementById("concept-realworld").textContent = snap.activeConcept.realWorldNote;
        this.modalConcept.classList.remove("hidden");
      } else {
        this.modalConcept.classList.add("hidden");
      }
      if (snap.activeChoiceCard) {
        this.renderChoiceModal(snap);
        this.modalChoice.classList.remove("hidden");
      } else {
        this.modalChoice.classList.add("hidden");
      }
      if (snap.phase === "mission_complete" && snap.mode === "campaign") {
        this.renderReportModal(snap);
        this.modalReport.classList.remove("hidden");
      } else {
        this.modalReport.classList.add("hidden");
      }
      this.renderCommandPanel(snap);
    }
    renderChoiceModal(snap) {
      const card = snap.activeChoiceCard;
      if (this.modalChoice.dataset.cardId === card.id) return;
      this.modalChoice.dataset.cardId = card.id;
      document.getElementById("choice-year").textContent = `YEAR ${snap.year.toFixed(1)}`;
      document.getElementById("choice-title").textContent = card.title;
      document.getElementById("choice-desc").textContent = card.description;
      const list = document.getElementById("choice-options");
      list.innerHTML = "";
      for (const opt of card.options) {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.innerHTML = `
        <div class="choice-btn-title">${opt.label}</div>
        <div class="choice-btn-desc">${opt.description}</div>
        <div class="choice-effects">
          ${opt.badges.map((b) => `<span class="fx-badge fx-${b.tone}">${b.text}</span>`).join("")}
        </div>`;
        btn.addEventListener("click", () => {
          this.modalChoice.dataset.cardId = "";
          this.engine.resolveChoiceOption(opt.id);
        });
        list.appendChild(btn);
      }
    }
    renderReportModal(snap) {
      const grade = snap.score >= 1350 ? "S" : snap.score >= 1050 ? "A" : snap.score >= 800 ? "B" : "C";
      document.getElementById("report-grade-pill").textContent = `GRADE: ${grade}`;
      document.getElementById("report-summary").textContent = "Congratulations, Principal Investigator! Your 13-year Uranus Flagship mission completed its Jupiter slingshot, dropped an atmospheric probe into Uranus's clouds, and toured Miranda & Ariel.";
      document.getElementById("report-stats").innerHTML = `
      <div class="report-stat">
        <div class="report-stat-label">MISSION SCORE</div>
        <div class="report-stat-val">${snap.score}</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">SCIENCE TELEMETRY</div>
        <div class="report-stat-val">${snap.telemetryGb} Gb</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">PROBE RELAY CAPTURE</div>
        <div class="report-stat-val">${snap.probeDataPct}%</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">FINAL RTG OUTPUT</div>
        <div class="report-stat-val">${snap.rtgWatts} W</div>
      </div>`;
    }
    renderCommandPanel(snap) {
      const renderKey = snap.mode === "puzzle" ? `puzzle:${snap.activePuzzleIndex}:${snap.puzzleResult}:${snap.completedPuzzles.length}` : `camp:${snap.phase}:${snap.selectedWindowId}:${snap.slingshotCorridor}:${snap.speedMultiplier}:${snap.probeDeployed}:${snap.probeFinished}:${snap.mirandaDone}:${snap.arielDone}:${snap.activeMoonFlyby}`;
      if (renderKey === this.lastCommandRenderKey) {
        this.updateLiveCommandGauges(snap);
        return;
      }
      this.lastCommandRenderKey = renderKey;
      if (snap.mode === "puzzle") {
        this.renderManeuverLabPanel(snap);
        return;
      }
      switch (snap.phase) {
        case "tutorial_welcome":
          this.commandTitle.textContent = "GUIDED DRY RUN";
          this.commandBadge.textContent = "STEP 1 / 3";
          this.commandBody.innerHTML = `
          <p class="cmd-copy">Follow the <strong>glowing gold flight arrows</strong> on the orbital map! They trace our 13-year path from Earth to Jupiter, then out to cyan ice giant Uranus.</p>
          <div class="cmd-callout">Before we launch the real flagship, let's practice picking a 2030s launch window and balancing RTG power.</div>
          <button id="btn-tut-next" class="btn-primary btn-full">START GUIDED DRY RUN \u2192</button>
          <button id="btn-tut-lab" class="btn-secondary btn-full">TRY MANEUVER LAB PUZZLES</button>`;
          document.getElementById("btn-tut-next").addEventListener("click", () => {
            this.engine.advanceTutorialStep();
          });
          document.getElementById("btn-tut-lab").addEventListener("click", () => {
            this.engine.openManeuverLab(0);
          });
          break;
        case "tutorial_window":
          this.commandTitle.textContent = "DRY RUN: LAUNCH WINDOW";
          this.commandBadge.textContent = "STEP 2 / 3";
          this.commandBody.innerHTML = `
          <p class="cmd-copy">Tap a 2030s launch window below and watch the planets + cyan flight arrows shift on the map!</p>
          ${this.buildWindowCardsHtml(snap.selectedWindowId)}
          <button id="btn-tut-next" class="btn-primary btn-full">CONFIRM WINDOW \u2192</button>`;
          this.bindWindowCardClicks();
          document.getElementById("btn-tut-next").addEventListener("click", () => {
            this.engine.advanceTutorialStep();
          });
          break;
        case "tutorial_rtg":
          this.commandTitle.textContent = "DRY RUN: RTG BUDGET";
          this.commandBadge.textContent = "STEP 3 / 3";
          this.commandBody.innerHTML = `
          <p class="cmd-copy">Your nuclear RTG produces <strong class="cyan-text">${snap.rtgWatts} W</strong>. Keep total load at or below RTG output so your battery stays charged!</p>
          ${this.buildPowerSlidersHtml(snap)}
          <button id="btn-tut-next" class="btn-primary btn-full">FINISH DRY RUN \u2192</button>`;
          this.bindPowerSliders();
          document.getElementById("btn-tut-next").addEventListener("click", () => {
            this.engine.advanceTutorialStep();
          });
          break;
        case "launch_planning":
          this.commandTitle.textContent = "2030s LAUNCH PREP";
          this.commandBadge.textContent = "READY";
          this.commandBody.innerHTML = `
          <p class="cmd-copy">Select your final launch window and verify your RTG power budget before ignition.</p>
          ${this.buildWindowCardsHtml(snap.selectedWindowId)}
          <button id="btn-launch-now" class="btn-primary btn-full">LAUNCH FLAGSHIP \u{1F680}</button>`;
          this.bindWindowCardClicks();
          document.getElementById("btn-launch-now").addEventListener("click", () => {
            this.engine.launchFlagship();
          });
          break;
        case "cruise_jupiter":
        case "cruise_uranus":
          this.commandTitle.textContent = snap.phase === "cruise_jupiter" ? "CRUISE TO JUPITER" : "DEEP-SPACE TO URANUS";
          this.commandBadge.textContent = `${Math.round(snap.legProgress * 100)}%`;
          this.commandBody.innerHTML = `
          <div class="meter-block">
            <div class="meter-row">
              <span class="meter-label">LEG PROGRESS</span>
              <span id="live-leg-pct" class="mono cyan-text">${Math.round(snap.legProgress * 100)}%</span>
            </div>
            <div class="meter-track"><div id="live-leg-bar" class="meter-fill cyan-fill" style="width:${Math.round(
            snap.legProgress * 100
          )}%"></div></div>
          </div>
          <div class="speed-row">
            <button class="speed-btn ${snap.speedMultiplier === 0 ? "active" : ""}" data-spd="0">PAUSE</button>
            <button class="speed-btn ${snap.speedMultiplier === 1 ? "active" : ""}" data-spd="1">1\xD7 CRUISE</button>
            <button class="speed-btn ${snap.speedMultiplier === 2 ? "active" : ""}" data-spd="2">2\xD7 FAST</button>
          </div>
          ${this.buildPowerSlidersHtml(snap)}
          <p class="meter-sub">Tip: Watch your RTG output fade each year\u2014trim Science or Heaters if battery starts draining!</p>`;
          this.bindPowerSliders();
          this.commandBody.querySelectorAll(".speed-btn").forEach((b) => {
            b.addEventListener("click", () => this.engine.setSpeed(Number(b.dataset.spd)));
          });
          break;
        case "jupiter_slingshot":
          this.commandTitle.textContent = "JUPITER SLINGSHOT";
          this.commandBadge.textContent = "GRAVITY ASSIST";
          this.commandBody.innerHTML = `
          <p class="cmd-copy">Pick your flyby corridor behind Jupiter, then fire the Slingshot Burn when the marker enters the <strong class="emerald-text">GREEN SWEET SPOT</strong>!</p>
          <div class="speed-row">
            <button class="speed-btn ${snap.slingshotCorridor === "close" ? "active" : ""}" data-cor="close">CLOSE<br/>+160 m/s</button>
            <button class="speed-btn ${snap.slingshotCorridor === "balanced" ? "active" : ""}" data-cor="balanced">BALANCED<br/>+110 m/s</button>
            <button class="speed-btn ${snap.slingshotCorridor === "wide" ? "active" : ""}" data-cor="wide">SAFE WIDE<br/>+40 m/s</button>
          </div>
          <div class="relay-meter">
            <div class="meter-row">
              <span class="meter-label">PERIAPSIS ALIGNMENT</span>
              <span id="live-sling-txt" class="mono gold-text">SYNCING...</span>
            </div>
            <div class="meter-track" style="position:relative;height:14px;">
              <div style="position:absolute;left:34%;width:32%;top:0;bottom:0;background:rgba(52,211,153,0.38);"></div>
              <div id="live-sling-marker" style="position:absolute;top:0;bottom:0;width:8px;background:#ffd166;border-radius:3px;left:${Math.round(
            snap.slingshotPhase * 92
          )}%;"></div>
            </div>
          </div>
          <button id="btn-slingshot-burn" class="btn-primary btn-full">EXECUTE SLINGSHOT BURN</button>`;
          this.commandBody.querySelectorAll("[data-cor]").forEach((b) => {
            b.addEventListener(
              "click",
              () => this.engine.setSlingshotCorridor(b.dataset.cor)
            );
          });
          document.getElementById("btn-slingshot-burn").addEventListener("click", () => {
            this.engine.executeJupiterSlingshot();
          });
          break;
        case "uranus_probe":
          this.commandTitle.textContent = "ATMOSPHERIC PROBE";
          this.commandBadge.textContent = snap.probeFinished ? "COMPLETE" : "RELAY ACTIVE";
          this.commandBody.innerHTML = `
          <p class="cmd-copy">Wait for the Flagship to enter the glowing <strong class="emerald-text">CYAN RELAY CONE</strong> above Uranus, then release the Atmospheric Probe to capture methane-cloud telemetry!</p>
          <div class="relay-meter">
            <div class="meter-row">
              <span class="meter-label">ORBITER RELAY LOCK <button class="term-help" data-concept="relay_timing">?</button></span>
              <span id="live-relay-status" class="mono ${snap.relayAligned ? "emerald-text" : "gold-text"}">${snap.relayAligned ? "LOCKED" : "WAITING"}</span>
            </div>
            <div class="meter-row">
              <span class="meter-label">PROBE DATA CAPTURED</span>
              <span id="live-probe-pct" class="mono cyan-text">${snap.probeDataPct}%</span>
            </div>
            <div class="meter-track"><div id="live-probe-bar" class="meter-fill emerald-fill" style="width:${snap.probeDataPct}%"></div></div>
          </div>
          ${!snap.probeDeployed ? '<button id="btn-release-probe" class="btn-primary btn-full">RELEASE ENTRY PROBE</button>' : snap.probeFinished ? '<button id="btn-next-moons" class="btn-primary btn-full">START MIRANDA & ARIEL TOUR \u2192</button>' : '<button class="btn-secondary btn-full" disabled>RECEIVING PROBE TELEMETRY...</button>'}
          <button id="btn-open-graphs-inline" class="btn-secondary btn-full">OPEN ATMOSPHERIC GRAPHS</button>`;
          this.commandBody.querySelectorAll(".term-help").forEach((btn) => {
            btn.addEventListener("click", () => this.engine.triggerConcept("relay_timing", true));
          });
          document.getElementById("btn-release-probe")?.addEventListener("click", () => {
            this.engine.releaseAtmosphericProbe();
          });
          document.getElementById("btn-next-moons")?.addEventListener("click", () => {
            this.engine.proceedToMoonTour();
          });
          document.getElementById("btn-open-graphs-inline")?.addEventListener("click", () => {
            this.openGraphs(this.engine.getSnapshot());
          });
          break;
        case "uranus_moons":
          this.commandTitle.textContent = "ICY MOON TOUR";
          this.commandBadge.textContent = `${(snap.mirandaDone ? 1 : 0) + (snap.arielDone ? 1 : 0)} / 2`;
          this.commandBody.innerHTML = `
          <p class="cmd-copy">Choreograph flybys of <strong>Miranda</strong> (giant Verona Rupes ice cliffs) and <strong>Ariel</strong> (young canyons &amp; possible subsurface ocean)!</p>
          <div class="option-card ${snap.mirandaDone ? "selected" : ""}">
            <div class="option-head">
              <span>MIRANDA FLYBY</span>
              <span class="option-tag">${snap.mirandaDone ? "COMPLETE \u2713" : "READY"}</span>
            </div>
            <div class="option-meta">Low pass gives +160 Gb science (-140 m/s \u0394v); Standard gives +105 Gb (-80 m/s \u0394v).</div>
            ${!snap.mirandaDone && snap.activeMoonFlyby === "none" ? `<div class="speed-row" style="grid-template-columns:1fr 1fr;margin-top:6px;">
                     <button class="speed-btn" id="btn-mir-low">LOW PASS</button>
                     <button class="speed-btn" id="btn-mir-std">STANDARD</button>
                   </div>` : ""}
          </div>
          <div class="option-card ${snap.arielDone ? "selected" : ""}">
            <div class="option-head">
              <span>ARIEL FLYBY</span>
              <span class="option-tag">${snap.arielDone ? "COMPLETE \u2713" : "READY"}</span>
            </div>
            <div class="option-meta">Low pass scans hidden ocean currents (+160 Gb); Standard gives +105 Gb.</div>
            ${!snap.arielDone && snap.activeMoonFlyby === "none" ? `<div class="speed-row" style="grid-template-columns:1fr 1fr;margin-top:6px;">
                     <button class="speed-btn" id="btn-ari-low">LOW PASS</button>
                     <button class="speed-btn" id="btn-ari-std">STANDARD</button>
                   </div>` : ""}
          </div>
          ${snap.activeMoonFlyby !== "none" ? `<div class="cmd-callout">Executing close science flyby of ${snap.activeMoonFlyby.toUpperCase()}...</div>` : ""}`;
          document.getElementById("btn-mir-low")?.addEventListener("click", () => {
            this.engine.startMoonFlyby("miranda", "low");
          });
          document.getElementById("btn-mir-std")?.addEventListener("click", () => {
            this.engine.startMoonFlyby("miranda", "standard");
          });
          document.getElementById("btn-ari-low")?.addEventListener("click", () => {
            this.engine.startMoonFlyby("ariel", "low");
          });
          document.getElementById("btn-ari-std")?.addEventListener("click", () => {
            this.engine.startMoonFlyby("ariel", "standard");
          });
          break;
        case "mission_complete":
          this.commandTitle.textContent = "CAMPAIGN COMPLETE";
          this.commandBadge.textContent = "SUCCESS";
          this.commandBody.innerHTML = `
          <p class="cmd-copy">All primary objectives achieved across the 13-year Uranus Flagship mission!</p>
          <button id="btn-cmd-graphs" class="btn-primary btn-full">VIEW ATMOSPHERIC GRAPHS</button>`;
          document.getElementById("btn-cmd-graphs").addEventListener("click", () => {
            this.openGraphs(this.engine.getSnapshot());
          });
          break;
      }
    }
    renderManeuverLabPanel(snap) {
      const p = MANEUVER_PUZZLES[snap.activePuzzleIndex] ?? MANEUVER_PUZZLES[0];
      this.commandTitle.textContent = "MANEUVER LAB";
      this.commandBadge.textContent = `${snap.completedPuzzles.length} / ${MANEUVER_PUZZLES.length} SOLVED`;
      this.commandBody.innerHTML = `
      <div class="speed-row">
        ${MANEUVER_PUZZLES.map(
        (pz, i) => `<button class="speed-btn ${i === snap.activePuzzleIndex ? "active" : ""}" data-pz="${i}">
              #${i + 1} ${snap.completedPuzzles.includes(pz.id) ? "\u2713" : ""}
            </button>`
      ).join("")}
      </div>
      <p class="cmd-copy"><strong>${p.title}</strong><br/>${p.goalText}</p>
      <div class="slider-group">
        <div class="slider-head">
          <span>${p.paramALabel}</span>
          <span id="pz-val-a" class="mono cyan-text">${snap.puzzleParamA}${p.paramAUnit}</span>
        </div>
        <input id="pz-slider-a" type="range" min="${p.paramAMin}" max="${p.paramAMax}" value="${snap.puzzleParamA}" />
      </div>
      <div class="slider-group">
        <div class="slider-head">
          <span>${p.paramBLabel}</span>
          <span id="pz-val-b" class="mono gold-text">${snap.puzzleParamB}${p.paramBUnit}</span>
        </div>
        <input id="pz-slider-b" type="range" min="${p.paramBMin}" max="${p.paramBMax}" value="${snap.puzzleParamB}" />
      </div>
      <div class="cmd-callout">${snap.puzzleResult === "success" ? p.successNote : p.hintText}</div>
      <button id="btn-pz-test" class="btn-primary btn-full">${snap.puzzleResult === "testing" ? "SIMULATING BURN..." : "TEST ORBITAL MANEUVER"}</button>
      <button id="btn-pz-back" class="btn-secondary btn-full">RETURN TO CAMPAIGN</button>`;
      this.commandBody.querySelectorAll("[data-pz]").forEach((b) => {
        b.addEventListener("click", () => this.engine.selectPuzzle(Number(b.dataset.pz)));
      });
      const slA = document.getElementById("pz-slider-a");
      const slB = document.getElementById("pz-slider-b");
      const onInput = () => {
        const a = Number(slA.value);
        const b = Number(slB.value);
        document.getElementById("pz-val-a").textContent = `${a}${p.paramAUnit}`;
        document.getElementById("pz-val-b").textContent = `${b}${p.paramBUnit}`;
        this.engine.setPuzzleParams(a, b);
      };
      slA.addEventListener("input", onInput);
      slB.addEventListener("input", onInput);
      document.getElementById("btn-pz-test").addEventListener("click", () => {
        this.engine.testPuzzleBurn();
      });
      document.getElementById("btn-pz-back").addEventListener("click", () => {
        this.engine.returnToCampaign();
      });
    }
    updateLiveCommandGauges(snap) {
      const legPct = document.getElementById("live-leg-pct");
      const legBar = document.getElementById("live-leg-bar");
      if (legPct && legBar) {
        const pct = Math.round(snap.legProgress * 100);
        legPct.textContent = `${pct}%`;
        legBar.style.width = `${pct}%`;
        this.commandBadge.textContent = `${pct}%`;
      }
      const slingMarker = document.getElementById("live-sling-marker");
      const slingTxt = document.getElementById("live-sling-txt");
      if (slingMarker && slingTxt) {
        slingMarker.style.left = `${Math.round(snap.slingshotPhase * 92)}%`;
        const inZone = Math.abs(snap.slingshotPhase - 0.5) <= 0.16;
        slingTxt.textContent = inZone ? "IN SWEET SPOT!" : "ALIGNING...";
        slingTxt.className = `mono ${inZone ? "emerald-text" : "gold-text"}`;
      }
      const relayStatus = document.getElementById("live-relay-status");
      const probePct = document.getElementById("live-probe-pct");
      const probeBar = document.getElementById("live-probe-bar");
      if (relayStatus) {
        relayStatus.textContent = snap.relayAligned ? "LOCKED \u2713" : "WAITING";
        relayStatus.className = `mono ${snap.relayAligned ? "emerald-text" : "gold-text"}`;
      }
      if (probePct && probeBar) {
        probePct.textContent = `${snap.probeDataPct}%`;
        probeBar.style.width = `${snap.probeDataPct}%`;
      }
    }
    buildWindowCardsHtml(selectedId) {
      return LAUNCH_WINDOWS.map(
        (w) => `
      <button class="option-card ${w.id === selectedId ? "selected" : ""}" data-win="${w.id}">
        <div class="option-head">
          <span>${w.name}</span>
          <span class="option-tag">${w.tag}</span>
        </div>
        <div class="option-meta">${w.travelYears} yrs \xB7 ${w.deltaVCost} m/s \u0394v \xB7 ${w.startingRtgWatts} W RTG</div>
        <div class="option-meta">${w.summary}</div>
      </button>`
      ).join("");
    }
    bindWindowCardClicks() {
      this.commandBody.querySelectorAll("[data-win]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.dataset.win) this.engine.selectLaunchWindow(btn.dataset.win);
        });
      });
    }
    buildPowerSlidersHtml(snap) {
      return `
      <div class="slider-group">
        <div class="slider-head"><span>Nav &amp; Guidance</span><span id="lbl-nav" class="mono cyan-text">${snap.powerAlloc.navPropulsion} W</span></div>
        <input id="sl-nav" type="range" min="60" max="180" value="${snap.powerAlloc.navPropulsion}" />
        <div class="slider-head"><span>Science Instruments</span><span id="lbl-sci" class="mono gold-text">${snap.powerAlloc.science} W</span></div>
        <input id="sl-sci" type="range" min="40" max="180" value="${snap.powerAlloc.science}" />
        <div class="slider-head"><span>Thermal Heaters</span><span id="lbl-heat" class="mono">${snap.powerAlloc.heaters} W</span></div>
        <input id="sl-heat" type="range" min="60" max="180" value="${snap.powerAlloc.heaters}" />
      </div>`;
    }
    bindPowerSliders() {
      const slNav = document.getElementById("sl-nav");
      const slSci = document.getElementById("sl-sci");
      const slHeat = document.getElementById("sl-heat");
      slNav?.addEventListener("input", () => {
        document.getElementById("lbl-nav").textContent = `${slNav.value} W`;
        this.engine.setPowerAllocation("navPropulsion", Number(slNav.value));
      });
      slSci?.addEventListener("input", () => {
        document.getElementById("lbl-sci").textContent = `${slSci.value} W`;
        this.engine.setPowerAllocation("science", Number(slSci.value));
      });
      slHeat?.addEventListener("input", () => {
        document.getElementById("lbl-heat").textContent = `${slHeat.value} W`;
        this.engine.setPowerAllocation("heaters", Number(slHeat.value));
      });
    }
    formatPhaseLabel(phase) {
      const map = {
        tutorial_welcome: "DRY RUN 1/3",
        tutorial_window: "DRY RUN 2/3",
        tutorial_rtg: "DRY RUN 3/3",
        launch_planning: "LAUNCH PREP",
        cruise_jupiter: "TO JUPITER",
        jupiter_slingshot: "SLINGSHOT",
        cruise_uranus: "TO URANUS",
        uranus_probe: "PROBE DROP",
        uranus_moons: "MOON TOUR",
        mission_complete: "COMPLETE"
      };
      return map[phase];
    }
    getObjectiveCopy(snap) {
      if (snap.mode === "puzzle") {
        return `Maneuver Lab: ${MANEUVER_PUZZLES[snap.activePuzzleIndex]?.title ?? "Practice"}`;
      }
      switch (snap.phase) {
        case "tutorial_welcome":
          return "Guided Dry Run: Follow the gold flight arrows to preview our 13-year Uranus mission.";
        case "tutorial_window":
          return "Dry Run Step 2: Compare 2030s launch windows to align Earth and Jupiter.";
        case "tutorial_rtg":
          return "Dry Run Step 3: Balance your RTG power budget so batteries stay charged.";
        case "launch_planning":
          return "Final Check: Confirm your 2030s launch window and launch the Uranus Flagship!";
        case "cruise_jupiter":
          return "Inner Cruise: Manage RTG power and resolve cruise alerts on the way to Jupiter.";
        case "jupiter_slingshot":
          return "Jupiter Gravity Assist: Time your burn in the green sweet spot for a free speed boost!";
        case "cruise_uranus":
          return "Outer Cruise: Cross the freezing outer solar system to reach Uranus and unlock Graphs!";
        case "uranus_probe":
          return "Uranus Arrival: Align the orbiter in the cyan relay cone and release the Atmospheric Probe!";
        case "uranus_moons":
          return "Icy Moon Tour: Choreograph flybys of Miranda and Ariel to complete your campaign!";
        case "mission_complete":
          return "13-Year Flagship Mission Complete! Inspect your unlocked Uranus Atmospheric Graphs.";
      }
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const engine = new MissionEngine();
    const audio = new MissionAudio();
    void audio.preload();
    const mapScene = new OrbitalMapScene();
    mapScene.bindEngine(engine);
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050c18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [mapScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    new HudController(engine, audio);
    const handle = {
      get state() {
        const s = engine.getSnapshot();
        return {
          screen: s.screen,
          score: s.score,
          lives: s.healthPct,
          phase: s.phase,
          mode: s.mode,
          year: s.year,
          telemetryGb: s.telemetryGb,
          graphsUnlocked: s.graphsUnlocked,
          player: mapScene.getShipPosition()
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 20));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          engine.step(dt);
        }
      },
      pause() {
        engine.pause();
      },
      resume() {
        engine.resume();
      },
      startCampaign() {
        engine.startNewCampaign(false);
      },
      openLab() {
        engine.openManeuverLab(0);
      },
      skipToPhase(phase) {
        engine.skipToPhase(phase);
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVN3UTlQbC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvT3JiaXRhbE1hcFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL21pc3Npb25EYXRhLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbXVsYXRpb24vTWlzc2lvbkVuZ2luZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTWlzc2lvbkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBPcmJpdGFsTWFwU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PcmJpdGFsTWFwU2NlbmUnO1xuaW1wb3J0IHsgTWlzc2lvbkVuZ2luZSB9IGZyb20gJy4vc2ltdWxhdGlvbi9NaXNzaW9uRW5naW5lJztcbmltcG9ydCB0eXBlIHsgQ2FtcGFpZ25QaGFzZSwgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIENvbnRpbnVlIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgQVBJIHJlamVjdHNcbiAgfVxuXG4gIGNvbnN0IGVuZ2luZSA9IG5ldyBNaXNzaW9uRW5naW5lKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IE1pc3Npb25BdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBtYXBTY2VuZSA9IG5ldyBPcmJpdGFsTWFwU2NlbmUoKTtcbiAgbWFwU2NlbmUuYmluZEVuZ2luZShlbmdpbmUpO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTBjMTgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFttYXBTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIG5ldyBIdWRDb250cm9sbGVyKGVuZ2luZSwgYXVkaW8pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBlbmdpbmUuZ2V0U25hcHNob3QoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzLnNjb3JlLFxuICAgICAgICBsaXZlczogcy5oZWFsdGhQY3QsXG4gICAgICAgIHBoYXNlOiBzLnBoYXNlLFxuICAgICAgICBtb2RlOiBzLm1vZGUsXG4gICAgICAgIHllYXI6IHMueWVhcixcbiAgICAgICAgdGVsZW1ldHJ5R2I6IHMudGVsZW1ldHJ5R2IsXG4gICAgICAgIGdyYXBoc1VubG9ja2VkOiBzLmdyYXBoc1VubG9ja2VkLFxuICAgICAgICBwbGF5ZXI6IG1hcFNjZW5lLmdldFNoaXBQb3NpdGlvbigpLFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogMjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGVuZ2luZS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZW5naW5lLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBlbmdpbmUucmVzdW1lKCk7XG4gICAgfSxcbiAgICBzdGFydENhbXBhaWduKCkge1xuICAgICAgZW5naW5lLnN0YXJ0TmV3Q2FtcGFpZ24oZmFsc2UpO1xuICAgIH0sXG4gICAgb3BlbkxhYigpIHtcbiAgICAgIGVuZ2luZS5vcGVuTWFuZXV2ZXJMYWIoMCk7XG4gICAgfSxcbiAgICBza2lwVG9QaGFzZShwaGFzZTogQ2FtcGFpZ25QaGFzZSkge1xuICAgICAgZW5naW5lLnNraXBUb1BoYXNlKHBoYXNlKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdjbGljaydcbiAgfCAnYmVlcCdcbiAgfCAnbGF1bmNoJ1xuICB8ICdzbGluZ3Nob3QnXG4gIHwgJ2NhcmQnXG4gIHwgJ2FsZXJ0J1xuICB8ICdwcm9iZSdcbiAgfCAnbWlsZXN0b25lJztcblxuZXhwb3J0IGNsYXNzIE1pc3Npb25BdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndXJhbnVzX2ZsYWdzaGlwX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbWlzc2lvbi5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBiZWVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9iZWVwLndhdicsXG4gICAgICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLFxuICAgICAgc2xpbmdzaG90OiAnYXNzZXRzL2F1ZGlvL3NmeF9zbGluZ3Nob3Qud2F2JyxcbiAgICAgIGNhcmQ6ICdhc3NldHMvYXVkaW8vc2Z4X2NhcmQud2F2JyxcbiAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICAgICAgcHJvYmU6ICdhc3NldHMvYXVkaW8vc2Z4X3Byb2JlLndhdicsXG4gICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vc2Z4X21pbGVzdG9uZS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCB2b2x1bWU/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChuYW1lLCB7IHZvbHVtZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExBVU5DSF9XSU5ET1dTLCBNQU5FVVZFUl9QVVpaTEVTIH0gZnJvbSAnLi4vZGF0YS9taXNzaW9uRGF0YSc7XG5pbXBvcnQgdHlwZSB7IE1pc3Npb25FbmdpbmUgfSBmcm9tICcuLi9zaW11bGF0aW9uL01pc3Npb25FbmdpbmUnO1xuaW1wb3J0IHR5cGUgeyBNaXNzaW9uU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBWZWMyIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBPcmJpdGFsTWFwU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGVuZ2luZSE6IE1pc3Npb25FbmdpbmU7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBzdW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZWFydGhTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUganVwaXRlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB1cmFudXNTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbWlyYW5kYVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhcmllbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmbGFnc2hpcFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcm9iZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIGxhYmVsczogUmVjb3JkPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+ID0ge307XG4gIHByaXZhdGUgYW5pbUNsb2NrID0gMDtcbiAgcHJpdmF0ZSBzaGlwUG9zOiBWZWMyID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdPcmJpdGFsTWFwU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRFbmdpbmUoZW5naW5lOiBNaXNzaW9uRW5naW5lKTogdm9pZCB7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2hpcFBvc2l0aW9uKCk6IFZlYzIge1xuICAgIHJldHVybiB7IHg6IE1hdGgucm91bmQodGhpcy5zaGlwUG9zLngpLCB5OiBNYXRoLnJvdW5kKHRoaXMuc2hpcFBvcy55KSB9O1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc3BhY2VfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdW4nLCAnYXNzZXRzL3Nwcml0ZXMvc3VuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZWFydGgnLCAnYXNzZXRzL3Nwcml0ZXMvZWFydGgucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdqdXBpdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2p1cGl0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd1cmFudXMnLCAnYXNzZXRzL3Nwcml0ZXMvdXJhbnVzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmxhZ3NoaXAnLCAnYXNzZXRzL3Nwcml0ZXMvZmxhZ3NoaXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZScsICdhc3NldHMvc3ByaXRlcy9wcm9iZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21pcmFuZGEnLCAnYXNzZXRzL3Nwcml0ZXMvbWlyYW5kYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FyaWVsJywgJ2Fzc2V0cy9zcHJpdGVzL2FyaWVsLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BhY2VfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcblxuICAgIHRoaXMuc3VuU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1bicpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZWFydGhTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZWFydGgnKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmp1cGl0ZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnanVwaXRlcicpLnNldERlcHRoKDQpO1xuICAgIHRoaXMudXJhbnVzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3VyYW51cycpLnNldERlcHRoKDQpO1xuICAgIHRoaXMubWlyYW5kYVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtaXJhbmRhJykuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5hcmllbFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdhcmllbCcpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZmxhZ3NoaXBTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZmxhZ3NoaXAnKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnByb2JlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Byb2JlJykuc2V0RGVwdGgoNik7XG5cbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjYmZlOGZmJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNSwgMTMsIDI3LCAwLjcyKScsXG4gICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBrZXkgb2YgWydzdW4nLCAnZWFydGgnLCAnanVwaXRlcicsICd1cmFudXMnLCAnbWlyYW5kYScsICdhcmllbCcsICdmbGFnc2hpcCddKSB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBrZXkudG9VcHBlckNhc2UoKSwgbGFiZWxTdHlsZSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMubGFiZWxzW2tleV0gPSB0eHQ7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRCYWNrZ3JvdW5kKCk7XG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5sYXlvdXRCYWNrZ3JvdW5kKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzY2VuZS1yZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KTtcbiAgICBjb25zdCBzY2FsZVggPSB3IC8gTWF0aC5tYXgoMSwgdGhpcy5iZ0ltYWdlLndpZHRoKTtcbiAgICBjb25zdCBzY2FsZVkgPSBoIC8gTWF0aC5tYXgoMSwgdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gIH1cblxuICBwcml2YXRlIGdldE1hcENlbnRlckFuZFJhZGl1cyhzbmFwOiBNaXNzaW9uU25hcHNob3QpOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IG1heFI6IG51bWJlciB9IHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHJldHVybiB7IGN4OiB3ICogMC41LCBjeTogaCAqIDAuNTIsIG1heFI6IE1hdGgubWluKHcsIGgpICogMC40MiB9O1xuICAgIH1cblxuICAgIGlmICh3IDw9IDY4MCkge1xuICAgICAgLy8gUG9ydHJhaXQgcGhvbmU6IG9wZW4gYXJlYSBiZXR3ZWVuIHRvcCB0ZWxlbWV0cnkgYW5kIGJvdHRvbSBjb21tYW5kIHBhbmVsXG4gICAgICByZXR1cm4ge1xuICAgICAgICBjeDogdyAqIDAuNSxcbiAgICAgICAgY3k6IGggKiAwLjQ4LFxuICAgICAgICBtYXhSOiBNYXRoLm1pbih3ICogMC40MywgaCAqIDAuMjIpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBEZXNrdG9wIC8gTGFuZHNjYXBlOiBjZW50ZXIgYmV0d2VlbiBsZWZ0IHRlbGVtZXRyeSAoMjQ4cHgpIGFuZCByaWdodCBjb21tYW5kICgzMTJweClcbiAgICBjb25zdCBsZWZ0SW5zZXQgPSB3IDw9IDk2MCA/IDIyNSA6IDI2MjtcbiAgICBjb25zdCByaWdodEluc2V0ID0gdyA8PSA5NjAgPyAyNzggOiAzMjY7XG4gICAgY29uc3QgdG9wSW5zZXQgPSBoIDw9IDUwMCA/IDg0IDogMTEyO1xuICAgIGNvbnN0IHVzYWJsZVcgPSBNYXRoLm1heCgyMjAsIHcgLSBsZWZ0SW5zZXQgLSByaWdodEluc2V0KTtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMjAwLCBoIC0gdG9wSW5zZXQgLSAyMik7XG4gICAgcmV0dXJuIHtcbiAgICAgIGN4OiBsZWZ0SW5zZXQgKyB1c2FibGVXICogMC41LFxuICAgICAgY3k6IHRvcEluc2V0ICsgdXNhYmxlSCAqIDAuNSxcbiAgICAgIG1heFI6IE1hdGgubWluKHVzYWJsZVcsIHVzYWJsZUgpICogMC40NSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuYW5pbUNsb2NrICs9IGR0O1xuICAgIGlmICghdGhpcy5lbmdpbmUpIHJldHVybjtcblxuICAgIHRoaXMuZW5naW5lLnN0ZXAoZHQpO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmVuZ2luZS5nZXRTbmFwc2hvdCgpO1xuXG4gICAgdGhpcy5nZnguY2xlYXIoKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBpc1VyYW51c0xvY2FsID1cbiAgICAgIChzbmFwLm1vZGUgPT09ICdjYW1wYWlnbicgJiZcbiAgICAgICAgKHNuYXAucGhhc2UgPT09ICd1cmFudXNfcHJvYmUnIHx8XG4gICAgICAgICAgc25hcC5waGFzZSA9PT0gJ3VyYW51c19tb29ucycgfHxcbiAgICAgICAgICBzbmFwLnBoYXNlID09PSAnbWlzc2lvbl9jb21wbGV0ZScpKSB8fFxuICAgICAgKHNuYXAubW9kZSA9PT0gJ3B1enpsZScgJiZcbiAgICAgICAgTUFORVVWRVJfUFVaWkxFU1tzbmFwLmFjdGl2ZVB1enpsZUluZGV4XT8udmlldyA9PT0gJ3VyYW51cycpO1xuXG4gICAgaWYgKGlzVXJhbnVzTG9jYWwpIHtcbiAgICAgIHRoaXMucmVuZGVyVXJhbnVzTG9jYWxWaWV3KHNuYXApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlclNvbGFyU3lzdGVtVmlldyhzbmFwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNvbGFyU3lzdGVtVmlldyhzbmFwOiBNaXNzaW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgbWF4UiB9ID0gdGhpcy5nZXRNYXBDZW50ZXJBbmRSYWRpdXMoc25hcCk7XG4gICAgY29uc3QgckVhcnRoID0gbWF4UiAqIDAuMzQ7XG4gICAgY29uc3Qgckp1cGl0ZXIgPSBtYXhSICogMC42NjtcbiAgICBjb25zdCByVXJhbnVzID0gbWF4UiAqIDAuOTY7XG5cbiAgICAvLyBTaG93IHNvbGFyIGJvZGllcywgaGlkZSBVcmFudXMgbG9jYWwgbW9vbnMvcHJvYmVcbiAgICB0aGlzLnN1blNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuZWFydGhTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmp1cGl0ZXJTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnVyYW51c1Nwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMubWlyYW5kYVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmFyaWVsU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sYWJlbHMuc3VuLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5sYWJlbHMuZWFydGguc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmxhYmVscy5qdXBpdGVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5sYWJlbHMudXJhbnVzLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5sYWJlbHMubWlyYW5kYS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmxhYmVscy5hcmllbC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIERyYXcgY3Jpc3AgY3lhbiBvcmJpdCByaW5nc1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgxLjUsIDB4MDBlNWZmLCAwLjI0KTtcbiAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCByRWFydGgpO1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZjViODQxLCAwLjI2KTtcbiAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCBySnVwaXRlcik7XG4gICAgdGhpcy5nZngubGluZVN0eWxlKDEuNywgMHgzOGJkZjgsIDAuMzIpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIHJVcmFudXMpO1xuXG4gICAgLy8gQ29tcHV0ZSBwbGFuZXRhcnkgcG9zaXRpb25zXG4gICAgY29uc3Qgd2luID1cbiAgICAgIExBVU5DSF9XSU5ET1dTLmZpbmQoKHcpID0+IHcuaWQgPT09IHNuYXAuc2VsZWN0ZWRXaW5kb3dJZCkgPz8gTEFVTkNIX1dJTkRPV1NbMF07XG4gICAgY29uc3QgaWRsZVNwaW4gPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IHRoaXMuYW5pbUNsb2NrICogMC4xMiA6IDA7XG4gICAgY29uc3QgZWFydGhSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCh3aW4uZWFydGhBbmdsZURlZykgKyBpZGxlU3BpbiAqIDEuNDtcbiAgICBjb25zdCBqdXBSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCh3aW4uanVwaXRlckFuZ2xlRGVnKSArIGlkbGVTcGluICogMC42O1xuICAgIGNvbnN0IHVyYVJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHdpbi51cmFudXNBbmdsZURlZykgKyBpZGxlU3BpbiAqIDAuMjU7XG5cbiAgICBjb25zdCBlYXJ0aFBvczogVmVjMiA9IHtcbiAgICAgIHg6IGN4ICsgTWF0aC5jb3MoZWFydGhSYWQpICogckVhcnRoLFxuICAgICAgeTogY3kgKyBNYXRoLnNpbihlYXJ0aFJhZCkgKiByRWFydGgsXG4gICAgfTtcbiAgICBjb25zdCBqdXBQb3M6IFZlYzIgPSB7XG4gICAgICB4OiBjeCArIE1hdGguY29zKGp1cFJhZCkgKiBySnVwaXRlcixcbiAgICAgIHk6IGN5ICsgTWF0aC5zaW4oanVwUmFkKSAqIHJKdXBpdGVyLFxuICAgIH07XG4gICAgY29uc3QgdXJhUG9zOiBWZWMyID0ge1xuICAgICAgeDogY3ggKyBNYXRoLmNvcyh1cmFSYWQpICogclVyYW51cyxcbiAgICAgIHk6IGN5ICsgTWF0aC5zaW4odXJhUmFkKSAqIHJVcmFudXMsXG4gICAgfTtcblxuICAgIGNvbnN0IGJvZHlTY2FsZSA9IE1hdGgubWF4KDAuMTEsIE1hdGgubWluKDAuMjQsIG1heFIgLyA5ODApKTtcbiAgICB0aGlzLnN1blNwcml0ZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGJvZHlTY2FsZSAqIDEuMTUpO1xuICAgIHRoaXMuZWFydGhTcHJpdGUuc2V0UG9zaXRpb24oZWFydGhQb3MueCwgZWFydGhQb3MueSkuc2V0U2NhbGUoYm9keVNjYWxlICogMC43Mik7XG4gICAgdGhpcy5qdXBpdGVyU3ByaXRlLnNldFBvc2l0aW9uKGp1cFBvcy54LCBqdXBQb3MueSkuc2V0U2NhbGUoYm9keVNjYWxlICogMS4wNSk7XG4gICAgdGhpcy51cmFudXNTcHJpdGUuc2V0UG9zaXRpb24odXJhUG9zLngsIHVyYVBvcy55KS5zZXRTY2FsZShib2R5U2NhbGUgKiAwLjk1KTtcblxuICAgIHRoaXMubGFiZWxzLnN1bi5zZXRQb3NpdGlvbihjeCwgY3kgKyBib2R5U2NhbGUgKiAxNDUpO1xuICAgIHRoaXMubGFiZWxzLmVhcnRoLnNldFBvc2l0aW9uKGVhcnRoUG9zLngsIGVhcnRoUG9zLnkgKyBib2R5U2NhbGUgKiAxMDUpO1xuICAgIHRoaXMubGFiZWxzLmp1cGl0ZXIuc2V0UG9zaXRpb24oanVwUG9zLngsIGp1cFBvcy55ICsgYm9keVNjYWxlICogMTQwKTtcbiAgICB0aGlzLmxhYmVscy51cmFudXMuc2V0UG9zaXRpb24odXJhUG9zLngsIHVyYVBvcy55ICsgYm9keVNjYWxlICogMTM1KTtcblxuICAgIC8vIEhhbmRsZSBNYW5ldXZlciBMYWIgU29sYXIgUHV6emxlcyAoMCAmIDEpXG4gICAgaWYgKHNuYXAubW9kZSA9PT0gJ3B1enpsZScpIHtcbiAgICAgIHRoaXMucmVuZGVyU29sYXJQdXp6bGVPdmVybGF5KHNuYXAsIGN4LCBjeSwgckVhcnRoLCBySnVwaXRlciwgclVyYW51cywgZWFydGhQb3MsIGp1cFBvcywgdXJhUG9zLCBib2R5U2NhbGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENhbXBhaWduIFNvbGFyIFRyYWplY3RvcnkgU3BsaW5lc1xuICAgIGNvbnN0IGN0cmwxOiBWZWMyID0ge1xuICAgICAgeDogKGVhcnRoUG9zLnggKyBqdXBQb3MueCkgKiAwLjUgKyAoY3kgLSBlYXJ0aFBvcy55KSAqIDAuMzYsXG4gICAgICB5OiAoZWFydGhQb3MueSArIGp1cFBvcy55KSAqIDAuNSAtIChjeCAtIGVhcnRoUG9zLngpICogMC4zNixcbiAgICB9O1xuICAgIGNvbnN0IGN0cmwyOiBWZWMyID0ge1xuICAgICAgeDogKGp1cFBvcy54ICsgdXJhUG9zLngpICogMC41IC0gKGp1cFBvcy55IC0gY3kpICogMC40MixcbiAgICAgIHk6IChqdXBQb3MueSArIHVyYVBvcy55KSAqIDAuNSArIChqdXBQb3MueCAtIGN4KSAqIDAuNDIsXG4gICAgfTtcblxuICAgIGNvbnN0IGxlZzFQdHMgPSB0aGlzLnNhbXBsZVF1YWRCZXppZXIoZWFydGhQb3MsIGN0cmwxLCBqdXBQb3MsIDQ4KTtcbiAgICBjb25zdCBsZWcyUHRzID0gdGhpcy5zYW1wbGVRdWFkQmV6aWVyKGp1cFBvcywgY3RybDIsIHVyYVBvcywgNTYpO1xuXG4gICAgLy8gRHJhdyBMZWcgMSAoRWFydGggLT4gSnVwaXRlcilcbiAgICBjb25zdCBsZWcxQ29sb3IgPSBzbmFwLm1pbGVzdG9uZXMuanVwaXRlciA/IDB4MzRkMzk5IDogMHgwMGU1ZmY7XG4gICAgdGhpcy5kcmF3R2xvd2luZ1BhdGgobGVnMVB0cywgbGVnMUNvbG9yLCAyLjUsIDAuODUpO1xuXG4gICAgLy8gRHJhdyBMZWcgMiAoSnVwaXRlciAtPiBVcmFudXMpXG4gICAgY29uc3QgbGVnMkNvbG9yID1cbiAgICAgIHNuYXAucGhhc2UgPT09ICdjcnVpc2VfdXJhbnVzJyB8fCBzbmFwLnBoYXNlID09PSAnanVwaXRlcl9zbGluZ3Nob3QnXG4gICAgICAgID8gMHhmNWI4NDFcbiAgICAgICAgOiAweDAwZTVmZjtcbiAgICB0aGlzLmRyYXdHbG93aW5nUGF0aChsZWcyUHRzLCBsZWcyQ29sb3IsIDIuMiwgc25hcC5taWxlc3RvbmVzLmxhdW5jaCA/IDAuOCA6IDAuNDIpO1xuXG4gICAgLy8gVmlzdWFsIEZsaWdodCBBcnJvd3MgZHVyaW5nIEd1aWRlZCBEcnkgUnVuLCBMYXVuY2ggUGxhbm5pbmcsIGFuZCBKdXBpdGVyIFNsaW5nc2hvdCFcbiAgICBpZiAoXG4gICAgICBzbmFwLnBoYXNlID09PSAndHV0b3JpYWxfd2VsY29tZScgfHxcbiAgICAgIHNuYXAucGhhc2UgPT09ICd0dXRvcmlhbF93aW5kb3cnIHx8XG4gICAgICBzbmFwLnBoYXNlID09PSAndHV0b3JpYWxfcnRnJyB8fFxuICAgICAgc25hcC5waGFzZSA9PT0gJ2xhdW5jaF9wbGFubmluZydcbiAgICApIHtcbiAgICAgIHRoaXMuZHJhd0FuaW1hdGVkRmxpZ2h0QXJyb3dzKGxlZzFQdHMsIDB4ZmZkMTY2LCA0KTtcbiAgICAgIHRoaXMuZHJhd0FuaW1hdGVkRmxpZ2h0QXJyb3dzKGxlZzJQdHMsIDB4MDBlNWZmLCAzKTtcbiAgICAgIC8vIEhpZ2hsaWdodCBKdXBpdGVyIHNsaW5nc2hvdCBjYXB0dXJlIHJpbmdcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuYW5pbUNsb2NrICogNCkgKiAwLjE7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCAweGZmZDE2NiwgMC44KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGp1cFBvcy54LCBqdXBQb3MueSwgYm9keVNjYWxlICogMTc1ICogcHVsc2UpO1xuICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ2p1cGl0ZXJfc2xpbmdzaG90Jykge1xuICAgICAgdGhpcy5kcmF3QW5pbWF0ZWRGbGlnaHRBcnJvd3MobGVnMlB0cywgMHhmZmQxNjYsIDUpO1xuICAgICAgLy8gU2xpbmdzaG90IGNvcnJpZG9yIHJpbmcgYXJvdW5kIEp1cGl0ZXJcbiAgICAgIGNvbnN0IGNvcnJpZG9yUmFkaXVzID1cbiAgICAgICAgc25hcC5zbGluZ3Nob3RDb3JyaWRvciA9PT0gJ2Nsb3NlJ1xuICAgICAgICAgID8gYm9keVNjYWxlICogMTUwXG4gICAgICAgICAgOiBzbmFwLnNsaW5nc2hvdENvcnJpZG9yID09PSAnYmFsYW5jZWQnXG4gICAgICAgICAgPyBib2R5U2NhbGUgKiAxODVcbiAgICAgICAgICA6IGJvZHlTY2FsZSAqIDIyNTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuNSwgMHhmZmQxNjYsIDAuOSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShqdXBQb3MueCwganVwUG9zLnksIGNvcnJpZG9yUmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBGbGFnc2hpcCBwb3NpdGlvbiBhbG9uZyB0cmFqZWN0b3J5XG4gICAgbGV0IHBvcyA9IGVhcnRoUG9zO1xuICAgIGxldCBhbmdsZSA9IDA7XG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCB0ID0gKHRoaXMuYW5pbUNsb2NrICogMC4wOCkgJSAxO1xuICAgICAgY29uc3Qgc2FtcGxlID0gdGhpcy5ldmFsUXVhZEJlemllcihlYXJ0aFBvcywgY3RybDEsIGp1cFBvcywgdCk7XG4gICAgICBwb3MgPSBzYW1wbGUucG9zO1xuICAgICAgYW5nbGUgPSBzYW1wbGUuYW5nbGU7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAnY3J1aXNlX2p1cGl0ZXInKSB7XG4gICAgICBjb25zdCBzYW1wbGUgPSB0aGlzLmV2YWxRdWFkQmV6aWVyKGVhcnRoUG9zLCBjdHJsMSwganVwUG9zLCBzbmFwLmxlZ1Byb2dyZXNzKTtcbiAgICAgIHBvcyA9IHNhbXBsZS5wb3M7XG4gICAgICBhbmdsZSA9IHNhbXBsZS5hbmdsZTtcbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdqdXBpdGVyX3NsaW5nc2hvdCcpIHtcbiAgICAgIGNvbnN0IHNhbXBsZSA9IHRoaXMuZXZhbFF1YWRCZXppZXIoZWFydGhQb3MsIGN0cmwxLCBqdXBQb3MsIDAuOTgpO1xuICAgICAgcG9zID0gc2FtcGxlLnBvcztcbiAgICAgIGFuZ2xlID0gc2FtcGxlLmFuZ2xlO1xuICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ2NydWlzZV91cmFudXMnKSB7XG4gICAgICBjb25zdCBzYW1wbGUgPSB0aGlzLmV2YWxRdWFkQmV6aWVyKGp1cFBvcywgY3RybDIsIHVyYVBvcywgc25hcC5sZWdQcm9ncmVzcyk7XG4gICAgICBwb3MgPSBzYW1wbGUucG9zO1xuICAgICAgYW5nbGUgPSBzYW1wbGUuYW5nbGU7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNhbXBsZSA9IHRoaXMuZXZhbFF1YWRCZXppZXIoZWFydGhQb3MsIGN0cmwxLCBqdXBQb3MsIDAuMDQpO1xuICAgICAgcG9zID0gc2FtcGxlLnBvcztcbiAgICAgIGFuZ2xlID0gc2FtcGxlLmFuZ2xlO1xuICAgIH1cblxuICAgIHRoaXMuc2hpcFBvcyA9IHBvcztcbiAgICB0aGlzLmZsYWdzaGlwU3ByaXRlXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSlcbiAgICAgIC5zZXRSb3RhdGlvbihhbmdsZSlcbiAgICAgIC5zZXRTY2FsZShib2R5U2NhbGUgKiAwLjc4KTtcbiAgICBjb25zdCBuZWFyRWFydGggPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBvcy54LCBwb3MueSwgZWFydGhQb3MueCwgZWFydGhQb3MueSkgPCA1MjtcbiAgICB0aGlzLmxhYmVscy5mbGFnc2hpcFxuICAgICAgLnNldFZpc2libGUoc25hcC5zY3JlZW4gIT09ICd0aXRsZScpXG4gICAgICAuc2V0VGV4dCgnRkxBR1NISVAnKVxuICAgICAgLnNldFBvc2l0aW9uKHBvcy54LCBuZWFyRWFydGggPyBwb3MueSAtIGJvZHlTY2FsZSAqIDEzNSA6IHBvcy55ICsgYm9keVNjYWxlICogMTAwKTtcblxuICAgIC8vIFRocnVzdGVyIGdsb3cgZHVyaW5nIGFjdGl2ZSBjcnVpc2VcbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ2NydWlzZV9qdXBpdGVyJyB8fCBzbmFwLnBoYXNlID09PSAnY3J1aXNlX3VyYW51cycpIHtcbiAgICAgIGNvbnN0IHRhaWxYID0gcG9zLnggLSBNYXRoLmNvcyhhbmdsZSkgKiAoYm9keVNjYWxlICogODUpO1xuICAgICAgY29uc3QgdGFpbFkgPSBwb3MueSAtIE1hdGguc2luKGFuZ2xlKSAqIChib2R5U2NhbGUgKiA4NSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweDAwZTVmZiwgMC40NSArIDAuMyAqIE1hdGguc2luKHRoaXMuYW5pbUNsb2NrICogMTYpKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZSh0YWlsWCwgdGFpbFksIDUuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTb2xhclB1enpsZU92ZXJsYXkoXG4gICAgc25hcDogTWlzc2lvblNuYXBzaG90LFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBfckVhcnRoOiBudW1iZXIsXG4gICAgX3JKdXBpdGVyOiBudW1iZXIsXG4gICAgX3JVcmFudXM6IG51bWJlcixcbiAgICBlYXJ0aFBvczogVmVjMixcbiAgICBqdXBQb3M6IFZlYzIsXG4gICAgdXJhUG9zOiBWZWMyLFxuICAgIGJvZHlTY2FsZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB1enpsZSA9IE1BTkVVVkVSX1BVWlpMRVNbc25hcC5hY3RpdmVQdXp6bGVJbmRleF0gPz8gTUFORVVWRVJfUFVaWkxFU1swXTtcbiAgICBjb25zdCBzdGFydCA9IHB1enpsZS5pbmRleCA9PT0gMCA/IGVhcnRoUG9zIDoganVwUG9zO1xuICAgIGNvbnN0IGdvYWwgPSBwdXp6bGUuaW5kZXggPT09IDAgPyBqdXBQb3MgOiB1cmFQb3M7XG5cbiAgICAvLyBJZGVhbCBjdXJ2ZVxuICAgIGNvbnN0IGlkZWFsQ3RybDogVmVjMiA9IHtcbiAgICAgIHg6IChzdGFydC54ICsgZ29hbC54KSAqIDAuNSArIChjeSAtIHN0YXJ0LnkpICogMC4zNCxcbiAgICAgIHk6IChzdGFydC55ICsgZ29hbC55KSAqIDAuNSAtIChjeCAtIHN0YXJ0LngpICogMC4zNCxcbiAgICB9O1xuICAgIGNvbnN0IGlkZWFsUHRzID0gdGhpcy5zYW1wbGVRdWFkQmV6aWVyKHN0YXJ0LCBpZGVhbEN0cmwsIGdvYWwsIDQ0KTtcbiAgICB0aGlzLmRyYXdBbmltYXRlZEZsaWdodEFycm93cyhpZGVhbFB0cywgMHhmNWI4NDEsIDQpO1xuXG4gICAgLy8gVGFyZ2V0IGdhdGUgcmluZyBhdCBnb2FsXG4gICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMi41LCAweDM0ZDM5OSwgMC45KTtcbiAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShnb2FsLngsIGdvYWwueSwgYm9keVNjYWxlICogMTc1KTtcblxuICAgIC8vIFBsYXllcidzIGxpdmUgcHJlZGljdGVkIGN1cnZlIGJhc2VkIG9uIHNsaWRlcnNcbiAgICBjb25zdCBlcnJBID0gKHNuYXAucHV6emxlUGFyYW1BIC0gcHV6emxlLnRhcmdldEEpIC8gTWF0aC5tYXgoMSwgcHV6emxlLnRvbEEpO1xuICAgIGNvbnN0IGVyckIgPSAoc25hcC5wdXp6bGVQYXJhbUIgLSBwdXp6bGUudGFyZ2V0QikgLyBNYXRoLm1heCgxLCBwdXp6bGUudG9sQik7XG4gICAgY29uc3QgZW5kT2Zmc2V0OiBWZWMyID0ge1xuICAgICAgeDogZ29hbC54ICsgZXJyQSAqIDI0LFxuICAgICAgeTogZ29hbC55ICsgZXJyQiAqIDIyLFxuICAgIH07XG4gICAgY29uc3QgcGxheWVyQ3RybDogVmVjMiA9IHtcbiAgICAgIHg6IGlkZWFsQ3RybC54ICsgZXJyQSAqIDE4LFxuICAgICAgeTogaWRlYWxDdHJsLnkgLSBlcnJCICogMTgsXG4gICAgfTtcbiAgICBjb25zdCBwbGF5ZXJQdHMgPSB0aGlzLnNhbXBsZVF1YWRCZXppZXIoc3RhcnQsIHBsYXllckN0cmwsIGVuZE9mZnNldCwgNDQpO1xuICAgIGNvbnN0IGluVGFyZ2V0ID0gTWF0aC5hYnMoZXJyQSkgPD0gMSAmJiBNYXRoLmFicyhlcnJCKSA8PSAxO1xuICAgIHRoaXMuZHJhd0dsb3dpbmdQYXRoKHBsYXllclB0cywgaW5UYXJnZXQgPyAweDM0ZDM5OSA6IDB4MDBlNWZmLCAzLCAwLjk1KTtcblxuICAgIGNvbnN0IHQgPSBzbmFwLnB1enpsZVJlc3VsdCA9PT0gJ3Rlc3RpbmcnID8gc25hcC5wdXp6bGVUZXN0UHJvZ3Jlc3MgOiBzbmFwLnB1enpsZVJlc3VsdCA9PT0gJ3N1Y2Nlc3MnID8gMSA6IDAuMDQ7XG4gICAgY29uc3Qgc2FtcGxlID0gdGhpcy5ldmFsUXVhZEJlemllcihzdGFydCwgcGxheWVyQ3RybCwgZW5kT2Zmc2V0LCB0KTtcbiAgICB0aGlzLnNoaXBQb3MgPSBzYW1wbGUucG9zO1xuICAgIHRoaXMuZmxhZ3NoaXBTcHJpdGVcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAuc2V0UG9zaXRpb24oc2FtcGxlLnBvcy54LCBzYW1wbGUucG9zLnkpXG4gICAgICAuc2V0Um90YXRpb24oc2FtcGxlLmFuZ2xlKVxuICAgICAgLnNldFNjYWxlKGJvZHlTY2FsZSAqIDAuODUpO1xuICAgIHRoaXMubGFiZWxzLmZsYWdzaGlwXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgLnNldFRleHQoJ1RFU1QgQ1JBRlQnKVxuICAgICAgLnNldFBvc2l0aW9uKHNhbXBsZS5wb3MueCwgc2FtcGxlLnBvcy55ICsgYm9keVNjYWxlICogMTAwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVXJhbnVzTG9jYWxWaWV3KHNuYXA6IE1pc3Npb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3gsIGN5LCBtYXhSIH0gPSB0aGlzLmdldE1hcENlbnRlckFuZFJhZGl1cyhzbmFwKTtcbiAgICBjb25zdCByT3JiaXRlciA9IG1heFIgKiAwLjQ4O1xuICAgIGNvbnN0IHJNaXJhbmRhID0gbWF4UiAqIDAuNzI7XG4gICAgY29uc3QgckFyaWVsID0gbWF4UiAqIDAuOTQ7XG4gICAgY29uc3QgYm9keVNjYWxlID0gTWF0aC5tYXgoMC4xNCwgTWF0aC5taW4oMC4yOCwgbWF4UiAvIDgyMCkpO1xuXG4gICAgLy8gSGlkZSBpbm5lciBzb2xhciBzeXN0ZW0gcGxhbmV0cywgc2hvdyBVcmFudXMgbG9jYWwgc3lzdGVtXG4gICAgdGhpcy5zdW5TcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5lYXJ0aFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmp1cGl0ZXJTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sYWJlbHMuc3VuLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMubGFiZWxzLmVhcnRoLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMubGFiZWxzLmp1cGl0ZXIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnVyYW51c1Nwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUoYm9keVNjYWxlICogMS45KTtcbiAgICB0aGlzLmxhYmVscy51cmFudXMuc2V0VmlzaWJsZSh0cnVlKS5zZXRUZXh0KCdVUkFOVVMnKS5zZXRQb3NpdGlvbihjeCwgY3kgKyBib2R5U2NhbGUgKiAyMzUpO1xuXG4gICAgLy8gRHJhdyBjeWFuIG9yYml0YWwgcmluZ3MgZm9yIEZsYWdzaGlwLCBNaXJhbmRhLCBhbmQgQXJpZWxcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMS44LCAweDAwZTVmZiwgMC40NSk7XG4gICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgck9yYml0ZXIpO1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgxLjQsIDB4N2RkM2ZjLCAwLjMyKTtcbiAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCByTWlyYW5kYSk7XG4gICAgdGhpcy5nZngubGluZVN0eWxlKDEuNCwgMHhmNWI4NDEsIDAuMzIpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIHJBcmllbCk7XG5cbiAgICBjb25zdCBtaXJQb3M6IFZlYzIgPSB7XG4gICAgICB4OiBjeCArIE1hdGguY29zKHNuYXAubWlyYW5kYUFuZ2xlKSAqIHJNaXJhbmRhLFxuICAgICAgeTogY3kgKyBNYXRoLnNpbihzbmFwLm1pcmFuZGFBbmdsZSkgKiByTWlyYW5kYSxcbiAgICB9O1xuICAgIGNvbnN0IGFyaVBvczogVmVjMiA9IHtcbiAgICAgIHg6IGN4ICsgTWF0aC5jb3Moc25hcC5hcmllbEFuZ2xlKSAqIHJBcmllbCxcbiAgICAgIHk6IGN5ICsgTWF0aC5zaW4oc25hcC5hcmllbEFuZ2xlKSAqIHJBcmllbCxcbiAgICB9O1xuXG4gICAgdGhpcy5taXJhbmRhU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24obWlyUG9zLngsIG1pclBvcy55KS5zZXRTY2FsZShib2R5U2NhbGUgKiAwLjc1KTtcbiAgICB0aGlzLmFyaWVsU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24oYXJpUG9zLngsIGFyaVBvcy55KS5zZXRTY2FsZShib2R5U2NhbGUgKiAwLjg1KTtcbiAgICB0aGlzLmxhYmVscy5taXJhbmRhXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgLnNldFRleHQoc25hcC5taXJhbmRhRG9uZSA/ICdNSVJBTkRBIFx1MjcxMycgOiAnTUlSQU5EQScpXG4gICAgICAuc2V0UG9zaXRpb24obWlyUG9zLngsIG1pclBvcy55ICsgYm9keVNjYWxlICogMTA1KTtcbiAgICB0aGlzLmxhYmVscy5hcmllbFxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5zZXRUZXh0KHNuYXAuYXJpZWxEb25lID8gJ0FSSUVMIFx1MjcxMycgOiAnQVJJRUwnKVxuICAgICAgLnNldFBvc2l0aW9uKGFyaVBvcy54LCBhcmlQb3MueSArIGJvZHlTY2FsZSAqIDExNSk7XG5cbiAgICAvLyBSZWxheSBDb25lIFpvbmUgKHVwcGVyLXJpZ2h0IHdlZGdlIG92ZXIgVXJhbnVzIGVudHJ5IHBvaW50KVxuICAgIGlmIChzbmFwLnBoYXNlID09PSAndXJhbnVzX3Byb2JlJyB8fCBzbmFwLm1vZGUgPT09ICdwdXp6bGUnKSB7XG4gICAgICBjb25zdCBjb25lQ29sb3IgPSBzbmFwLnJlbGF5QWxpZ25lZCB8fCBzbmFwLm1vZGUgPT09ICdwdXp6bGUnID8gMHgzNGQzOTkgOiAweDAwZTVmZjtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKGNvbmVDb2xvciwgMC4xNCk7XG4gICAgICB0aGlzLmZ4R2Z4LnNsaWNlKGN4LCBjeSwgck9yYml0ZXIgKiAxLjEyLCAtMS4xNSwgMC4wNSwgZmFsc2UpO1xuICAgICAgdGhpcy5meEdmeC5maWxsUGF0aCgpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgY29uZUNvbG9yLCAwLjc1KTtcbiAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmZ4R2Z4LmFyYyhjeCwgY3ksIHJPcmJpdGVyICogMS4xMiwgLTEuMTUsIDAuMDUsIGZhbHNlKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIEZsYWdzaGlwIHBvc2l0aW9uIChlaXRoZXIgb3JiaXRpbmcgVXJhbnVzIG9yIHN3aW5naW5nIG91dCB0byBNaXJhbmRhL0FyaWVsKVxuICAgIGxldCBvcmJBbmdsZSA9IHNuYXAub3JiaXRlckFuZ2xlO1xuICAgIGxldCBvcmJSYWRpdXMgPSByT3JiaXRlcjtcblxuICAgIGlmIChzbmFwLm1vZGUgPT09ICdwdXp6bGUnKSB7XG4gICAgICBjb25zdCBwdXp6bGUgPSBNQU5FVVZFUl9QVVpaTEVTW3NuYXAuYWN0aXZlUHV6emxlSW5kZXhdO1xuICAgICAgY29uc3QgbGVhZFJhZCA9IC0wLjU1IC0gKHNuYXAucHV6emxlUGFyYW1BIC0gcHV6emxlLnRhcmdldEEpICogMC4wMjU7XG4gICAgICBvcmJBbmdsZSA9IGxlYWRSYWQgKyBzbmFwLnB1enpsZVRlc3RQcm9ncmVzcyAqIChzbmFwLnB1enpsZVBhcmFtQiAvIDEwMCkgKiAxLjI7XG4gICAgfSBlbHNlIGlmIChzbmFwLmFjdGl2ZU1vb25GbHlieSAhPT0gJ25vbmUnKSB7XG4gICAgICBjb25zdCB0YXJnZXRQb3MgPSBzbmFwLmFjdGl2ZU1vb25GbHlieSA9PT0gJ21pcmFuZGEnID8gbWlyUG9zIDogYXJpUG9zO1xuICAgICAgY29uc3QgdGFyZ2V0QW5nbGUgPSBNYXRoLmF0YW4yKHRhcmdldFBvcy55IC0gY3ksIHRhcmdldFBvcy54IC0gY3gpO1xuICAgICAgY29uc3QgdGFyZ2V0RGlzdCA9IHNuYXAuYWN0aXZlTW9vbkZseWJ5ID09PSAnbWlyYW5kYScgPyByTWlyYW5kYSA6IHJBcmllbDtcbiAgICAgIGNvbnN0IHN3aW5nID0gTWF0aC5zaW4oc25hcC5tb29uRmx5YnlQcm9ncmVzcyAqIE1hdGguUEkpO1xuICAgICAgb3JiQW5nbGUgPSB0YXJnZXRBbmdsZSAtICgxIC0gc25hcC5tb29uRmx5YnlQcm9ncmVzcykgKiAwLjY7XG4gICAgICBvcmJSYWRpdXMgPSBQaGFzZXIuTWF0aC5MaW5lYXIock9yYml0ZXIsIHRhcmdldERpc3QgLSAxMiwgc3dpbmcpO1xuICAgICAgLy8gRHJhdyBzY2FuIHB1bHNlIGFyb3VuZCB0YXJnZXQgbW9vblxuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgMHhmZmQxNjYsIDAuODUgKiBzd2luZyk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZSh0YXJnZXRQb3MueCwgdGFyZ2V0UG9zLnksIGJvZHlTY2FsZSAqICgxMTAgKyA3MCAqIHN3aW5nKSk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2hpcFggPSBjeCArIE1hdGguY29zKG9yYkFuZ2xlKSAqIG9yYlJhZGl1cztcbiAgICBjb25zdCBzaGlwWSA9IGN5ICsgTWF0aC5zaW4ob3JiQW5nbGUpICogb3JiUmFkaXVzO1xuICAgIGNvbnN0IHRhbmdlbnQgPSBvcmJBbmdsZSArIE1hdGguUEkgKiAwLjU7XG5cbiAgICB0aGlzLnNoaXBQb3MgPSB7IHg6IHNoaXBYLCB5OiBzaGlwWSB9O1xuICAgIHRoaXMuZmxhZ3NoaXBTcHJpdGVcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAuc2V0UG9zaXRpb24oc2hpcFgsIHNoaXBZKVxuICAgICAgLnNldFJvdGF0aW9uKHRhbmdlbnQpXG4gICAgICAuc2V0U2NhbGUoYm9keVNjYWxlICogMC44Mik7XG4gICAgdGhpcy5sYWJlbHMuZmxhZ3NoaXBcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAuc2V0VGV4dCgnRkxBR1NISVAnKVxuICAgICAgLnNldFBvc2l0aW9uKHNoaXBYLCBzaGlwWSArIGJvZHlTY2FsZSAqIDEwNSk7XG5cbiAgICAvLyBBdG1vc3BoZXJpYyBFbnRyeSBQcm9iZSBEZXNjZW50IEFuaW1hdGlvblxuICAgIGNvbnN0IHNob3dQcm9iZSA9XG4gICAgICAoc25hcC5tb2RlID09PSAnY2FtcGFpZ24nICYmIHNuYXAucGhhc2UgPT09ICd1cmFudXNfcHJvYmUnICYmIHNuYXAucHJvYmVEZXBsb3llZCAmJiAhc25hcC5wcm9iZUZpbmlzaGVkKSB8fFxuICAgICAgKHNuYXAubW9kZSA9PT0gJ3B1enpsZScgJiYgc25hcC5wdXp6bGVSZXN1bHQgPT09ICd0ZXN0aW5nJyk7XG5cbiAgICBpZiAoc2hvd1Byb2JlKSB7XG4gICAgICBjb25zdCBwcm9nID0gc25hcC5tb2RlID09PSAncHV6emxlJyA/IHNuYXAucHV6emxlVGVzdFByb2dyZXNzIDogc25hcC5wcm9iZVByb2dyZXNzO1xuICAgICAgY29uc3QgZW50cnlBbmdsZSA9IC0wLjU1O1xuICAgICAgY29uc3Qgc3RhcnREaXN0ID0gck9yYml0ZXIgKiAwLjkyO1xuICAgICAgY29uc3QgZW5kRGlzdCA9IGJvZHlTY2FsZSAqIDk1O1xuICAgICAgY29uc3QgcERpc3QgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnREaXN0LCBlbmREaXN0LCBwcm9nKTtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhlbnRyeUFuZ2xlKSAqIHBEaXN0O1xuICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKGVudHJ5QW5nbGUpICogcERpc3Q7XG5cbiAgICAgIHRoaXMucHJvYmVTcHJpdGVcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHB4LCBweSlcbiAgICAgICAgLnNldFJvdGF0aW9uKGVudHJ5QW5nbGUgKyBNYXRoLlBJKVxuICAgICAgICAuc2V0U2NhbGUoYm9keVNjYWxlICogMC41NSk7XG5cbiAgICAgIC8vIFJhZGlvIHJlbGF5IGJlYW0gYmV0d2VlbiBQcm9iZSBhbmQgRmxhZ3NoaXBcbiAgICAgIGNvbnN0IGJlYW1Db2xvciA9IHNuYXAucmVsYXlBbGlnbmVkID8gMHgzNGQzOTkgOiAweGY1Yjg0MTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIsIGJlYW1Db2xvciwgMC43OCk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKHB4LCBweSwgc2hpcFgsIHNoaXBZKTtcbiAgICAgIGNvbnN0IHJpbmdSID0gMTQgKyAoKHRoaXMuYW5pbUNsb2NrICogNDIpICUgMzIpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMS42LCBiZWFtQ29sb3IsIE1hdGgubWF4KDAsIDEgLSByaW5nUiAvIDQ2KSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShweCwgcHksIHJpbmdSKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNhbXBsZVF1YWRCZXppZXIocDA6IFZlYzIsIHAxOiBWZWMyLCBwMjogVmVjMiwgc3RlcHM6IG51bWJlcik6IFZlYzJbXSB7XG4gICAgY29uc3QgcHRzOiBWZWMyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgdSA9IDEgLSB0O1xuICAgICAgcHRzLnB1c2goe1xuICAgICAgICB4OiB1ICogdSAqIHAwLnggKyAyICogdSAqIHQgKiBwMS54ICsgdCAqIHQgKiBwMi54LFxuICAgICAgICB5OiB1ICogdSAqIHAwLnkgKyAyICogdSAqIHQgKiBwMS55ICsgdCAqIHQgKiBwMi55LFxuICAgICAgfSk7XG4gICAgfVxuICAgIHJldHVybiBwdHM7XG4gIH1cblxuICBwcml2YXRlIGV2YWxRdWFkQmV6aWVyKHAwOiBWZWMyLCBwMTogVmVjMiwgcDI6IFZlYzIsIHQ6IG51bWJlcik6IHsgcG9zOiBWZWMyOyBhbmdsZTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHUgPSAxIC0gdDtcbiAgICBjb25zdCB4ID0gdSAqIHUgKiBwMC54ICsgMiAqIHUgKiB0ICogcDEueCArIHQgKiB0ICogcDIueDtcbiAgICBjb25zdCB5ID0gdSAqIHUgKiBwMC55ICsgMiAqIHUgKiB0ICogcDEueSArIHQgKiB0ICogcDIueTtcbiAgICBjb25zdCBkeCA9IDIgKiB1ICogKHAxLnggLSBwMC54KSArIDIgKiB0ICogKHAyLnggLSBwMS54KTtcbiAgICBjb25zdCBkeSA9IDIgKiB1ICogKHAxLnkgLSBwMC55KSArIDIgKiB0ICogKHAyLnkgLSBwMS55KTtcbiAgICByZXR1cm4geyBwb3M6IHsgeCwgeSB9LCBhbmdsZTogTWF0aC5hdGFuMihkeSwgZHgpIH07XG4gIH1cblxuICBwcml2YXRlIGRyYXdHbG93aW5nUGF0aChwdHM6IFZlYzJbXSwgY29sb3I6IG51bWJlciwgd2lkdGg6IG51bWJlciwgYWxwaGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIC8vIE91dGVyIHNvZnQgZ2xvd1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSh3aWR0aCArIDQsIGNvbG9yLCBhbHBoYSAqIDAuMjIpO1xuICAgIHRoaXMuZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuZ2Z4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB0aGlzLmdmeC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB0aGlzLmdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDcmlzcCBpbm5lciBvcmJpdGFsIGxpbmVcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgdGhpcy5nZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5nZngubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHRoaXMuZ2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FuaW1hdGVkRmxpZ2h0QXJyb3dzKHB0czogVmVjMltdLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHB0cy5sZW5ndGggPCA0KSByZXR1cm47XG4gICAgY29uc3QgZmxvdyA9ICh0aGlzLmFuaW1DbG9jayAqIDAuMjgpICUgMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSAoaSAvIGNvdW50ICsgZmxvdykgJSAxO1xuICAgICAgY29uc3QgaWR4ID0gTWF0aC5taW4ocHRzLmxlbmd0aCAtIDIsIE1hdGguZmxvb3IoZnJhYyAqIChwdHMubGVuZ3RoIC0gMSkpKTtcbiAgICAgIGNvbnN0IGEgPSBwdHNbaWR4XTtcbiAgICAgIGNvbnN0IGIgPSBwdHNbaWR4ICsgMV07XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKGIueSAtIGEueSwgYi54IC0gYS54KTtcbiAgICAgIGNvbnN0IHN6ID0gODtcblxuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMi40LCBjb2xvciwgMC45Mik7XG4gICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oXG4gICAgICAgIGEueCAtIE1hdGguY29zKGFuZyAtIDAuNTUpICogc3osXG4gICAgICAgIGEueSAtIE1hdGguc2luKGFuZyAtIDAuNTUpICogc3pcbiAgICAgICk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhhLngsIGEueSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhcbiAgICAgICAgYS54IC0gTWF0aC5jb3MoYW5nICsgMC41NSkgKiBzeixcbiAgICAgICAgYS55IC0gTWF0aC5zaW4oYW5nICsgMC41NSkgKiBzelxuICAgICAgKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ3J1aXNlRXZlbnRDYXJkLFxuICBFZHVjYXRpb25hbENvbmNlcHQsXG4gIExhdW5jaFdpbmRvd09wdGlvbixcbiAgTWFuZXV2ZXJQdXp6bGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExBVU5DSF9XSU5ET1dTOiBMYXVuY2hXaW5kb3dPcHRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAnMjAzMS1vcHRpbWFsJyxcbiAgICB5ZWFyOiAyMDMxLFxuICAgIG5hbWU6ICcyMDMxIEp1cGl0ZXIgU2xpbmdzaG90JyxcbiAgICB0YWc6ICdSRUNPTU1FTkRFRCcsXG4gICAgdHJhdmVsWWVhcnM6IDEyLjYsXG4gICAgZGVsdGFWQ29zdDogMzgwLFxuICAgIHN0YXJ0aW5nUnRnV2F0dHM6IDQyMCxcbiAgICBlYXJ0aEFuZ2xlRGVnOiAtMTQ1LFxuICAgIGp1cGl0ZXJBbmdsZURlZzogLTM4LFxuICAgIHVyYW51c0FuZ2xlRGVnOiAzMixcbiAgICByZWNvbW1lbmRlZDogdHJ1ZSxcbiAgICBzdW1tYXJ5OiAnUHJpbWUgcGxhbmV0YXJ5IGFsaWdubWVudCEgSnVwaXRlciBnaXZlcyBhIGh1Z2UgZnJlZSBzcGVlZCBib29zdCwgc2F2aW5nIGZ1ZWwgZm9yIE1pcmFuZGEgJiBBcmllbC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICcyMDMyLWZhc3QnLFxuICAgIHllYXI6IDIwMzIsXG4gICAgbmFtZTogJzIwMzIgRmFzdC1UcmFuc2ZlcicsXG4gICAgdGFnOiAnSElHSCBGVUVMJyxcbiAgICB0cmF2ZWxZZWFyczogMTEuOCxcbiAgICBkZWx0YVZDb3N0OiA2MTAsXG4gICAgc3RhcnRpbmdSdGdXYXR0czogNDIwLFxuICAgIGVhcnRoQW5nbGVEZWc6IC0xMjUsXG4gICAganVwaXRlckFuZ2xlRGVnOiAtMTIsXG4gICAgdXJhbnVzQW5nbGVEZWc6IDQwLFxuICAgIHJlY29tbWVuZGVkOiBmYWxzZSxcbiAgICBzdW1tYXJ5OiAnQXJyaXZlcyAxMCBtb250aHMgc29vbmVyIHdpdGggZnJlc2hlciBSVEcgcG93ZXIsIGJ1dCBzcGVuZHMgbXVjaCBtb3JlIERlbHRhLXYgcm9ja2V0IGZ1ZWwgYXQgbGF1bmNoLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJzIwMzMtYmFja3VwJyxcbiAgICB5ZWFyOiAyMDMzLFxuICAgIG5hbWU6ICcyMDMzIEV4dGVuZGVkIEFzc2lzdCcsXG4gICAgdGFnOiAnTE9ORyBDUlVJU0UnLFxuICAgIHRyYXZlbFllYXJzOiAxMy42LFxuICAgIGRlbHRhVkNvc3Q6IDQ5MCxcbiAgICBzdGFydGluZ1J0Z1dhdHRzOiA0MTAsXG4gICAgZWFydGhBbmdsZURlZzogLTEwOCxcbiAgICBqdXBpdGVyQW5nbGVEZWc6IDE0LFxuICAgIHVyYW51c0FuZ2xlRGVnOiA0OCxcbiAgICByZWNvbW1lbmRlZDogZmFsc2UsXG4gICAgc3VtbWFyeTogJ0JhY2t1cCBhbGlnbm1lbnQgd2l0aCBhIGxvbmdlciAxMy42LXllYXIgY3J1aXNlXHUyMDE0cmVxdWlyZXMgY2FyZWZ1bCBSVEcgcG93ZXIgc2F2aW5ncyBhbG9uZyB0aGUgd2F5LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRURVQ0FUSU9OQUxfQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIEVkdWNhdGlvbmFsQ29uY2VwdD4gPSB7XG4gIHByaW5jaXBhbF9pbnZlc3RpZ2F0b3I6IHtcbiAgICBpZDogJ3ByaW5jaXBhbF9pbnZlc3RpZ2F0b3InLFxuICAgIHRlcm06ICdQcmluY2lwYWwgSW52ZXN0aWdhdG9yIChQSSknLFxuICAgIHRhZzogJ01JU1NJT04gUk9MRScsXG4gICAgdGl0bGU6ICdXZWxjb21lLCBQcmluY2lwYWwgSW52ZXN0aWdhdG9yIScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdZb3UgYXJlIHRoZSBsZWFkIHNjaWVudGlzdCBhbmQgbWlzc2lvbiBkaXJlY3RvciBvZiBodW1hbml0eVxcJ3MgZmlyc3QgZGVkaWNhdGVkIFVyYW51cyBPcmJpdGVyICYgUHJvYmUuIE9ubHkgVm95YWdlciAyIGV2ZXIgZmxldyBicmllZmx5IHBhc3QgVXJhbnVzIGluIDE5ODZcdTIwMTRub3cgaXQgaXMgeW91ciBqb2IgdG8gZ3VpZGUgb3VyIGZsYWdzaGlwIGFjcm9zcyAxMyB5ZWFycyBvZiBkZWVwIHNwYWNlIScsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdJbiB0aGUgMjAyM1x1MjAxMzIwMzIgUGxhbmV0YXJ5IFNjaWVuY2UgRGVjYWRhbCBTdXJ2ZXksIE5BU0EgYW5kIHNjaWVudGlzdHMgcmFua2VkIGEgVXJhbnVzIE9yYml0ZXIgJiBQcm9iZSBhcyB0aGUgIzEgaGlnaGVzdC1wcmlvcml0eSBmbGFnc2hpcCBtaXNzaW9uIGZvciB0aGUgMjAzMHMuJyxcbiAgfSxcbiAgbGF1bmNoX3dpbmRvdzoge1xuICAgIGlkOiAnbGF1bmNoX3dpbmRvdycsXG4gICAgdGVybTogJ0xhdW5jaCBXaW5kb3cnLFxuICAgIHRhZzogJ09SQklUQUwgVElNSU5HJyxcbiAgICB0aXRsZTogJ1doeSBEb2VzIGEgTGF1bmNoIFdpbmRvdyBNYXR0ZXI/JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1BsYW5ldHMgYXJlIGFsd2F5cyBtb3ZpbmcgYXJvdW5kIHRoZSBTdW4gbGlrZSBydW5uZXJzIG9uIGRpZmZlcmVudCB0cmFja3MuIEEgTGF1bmNoIFdpbmRvdyBpcyB0aGUgZXhhY3QgdGltZSB3aGVuIEVhcnRoLCBKdXBpdGVyLCBhbmQgVXJhbnVzIGxpbmUgdXAgc28gb3VyIHNwYWNlY3JhZnQgY2FuIGhpdGNoIGEgcmlkZSB1c2luZyBmYXIgbGVzcyByb2NrZXQgZnVlbC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnSW4gdGhlIGVhcmx5IDIwMzBzIChlc3BlY2lhbGx5IDIwMzFcdTIwMTMyMDMyKSwgSnVwaXRlciBzaXRzIGluIHRoZSBwZXJmZWN0IHNwb3QgdG8gc2xpbmdzaG90IGEgaGVhdnkgVXJhbnVzIGZsYWdzaGlwIHdpdGhvdXQgbmVlZGluZyBhIGdpYW50IGV4dHJhIHJvY2tldCBzdGFnZS4nLFxuICB9LFxuICBydGdfcG93ZXI6IHtcbiAgICBpZDogJ3J0Z19wb3dlcicsXG4gICAgdGVybTogJ1JURyBQb3dlciBCdWRnZXQnLFxuICAgIHRhZzogJ1NQQUNFQ1JBRlQgUE9XRVInLFxuICAgIHRpdGxlOiAnSG93IERvZXMgYW4gUlRHIFBvd2VyIHRoZSBTaGlwPycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdVcmFudXMgaXMgMTkgdGltZXMgZmFydGhlciBmcm9tIHRoZSBTdW4gdGhhbiBFYXJ0aCwgd2hlcmUgc3VubGlnaHQgaXMgbmVhcmx5IDQwMCB0aW1lcyBkaW1tZXJcdTIwMTRzbyBzb2xhciBwYW5lbHMgd2lsbCBub3Qgd29yayEgQW4gUlRHIChSYWRpb2lzb3RvcGUgVGhlcm1vZWxlY3RyaWMgR2VuZXJhdG9yKSBpcyBhIHNhZmUgbnVjbGVhciBiYXR0ZXJ5IHRoYXQgdHVybnMgZ2VudGxlIGhlYXQgaW50byBzdGVhZHkgZWxlY3RyaWNpdHksIHNsb3dseSBmYWRpbmcgb3ZlciAxMyB5ZWFycy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnUmVhbCBvdXRlci1wbGFuZXQgbWlzc2lvbnMgbGlrZSBWb3lhZ2VyIDIsIENhc3NpbmksIGFuZCBOZXcgSG9yaXpvbnMgYWxsIHJlbGllZCBvbiBQbHV0b25pdW0tMjM4IFJUR3MgcGFpcmVkIHdpdGggcmVjaGFyZ2VhYmxlIGJhdHRlcmllcyBmb3IgcGVhayBwb3dlciBidXJzdHMuJyxcbiAgfSxcbiAgZGVsdGFfdjoge1xuICAgIGlkOiAnZGVsdGFfdicsXG4gICAgdGVybTogJ0RlbHRhLXYgKFZlbG9jaXR5IENoYW5nZSknLFxuICAgIHRhZzogJ1JPQ0tFVCBGVUVMJyxcbiAgICB0aXRsZTogJ1doYXQgaXMgRGVsdGEtdj8nLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnSW4gc3BhY2UgdGhlcmUgaXMgbm8gYWlyIHRvIHNsb3cgeW91IGRvd24sIHNvIHdlIG1lYXN1cmUgcm9ja2V0IGZ1ZWwgYXMgRGVsdGEtdiAoXCJjaGFuZ2UgaW4gc3BlZWRcIiBpbiBtZXRlcnMgcGVyIHNlY29uZCkuIEV2ZXJ5IHR1cm4sIGJyYWtlLCBvciBvcmJpdCBjaGFuZ2Ugc3BlbmRzIERlbHRhLXYgZnJvbSB5b3VyIHRhbmsuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ01pc3Npb24gcGxhbm5lcnMgYnVkZ2V0IGV2ZXJ5IHNpbmdsZSBtZXRlciBwZXIgc2Vjb25kIG9mIERlbHRhLXYgeWVhcnMgYmVmb3JlIGxhdW5jaCBzbyB0aGUgb3JiaXRlciBzdGlsbCBoYXMgZW5vdWdoIGZ1ZWwgdG8gdG91ciBVcmFudXNcXCdzIG1vb25zIGFmdGVyIGFycml2YWwuJyxcbiAgfSxcbiAgZ3Jhdml0eV9hc3Npc3Q6IHtcbiAgICBpZDogJ2dyYXZpdHlfYXNzaXN0JyxcbiAgICB0ZXJtOiAnR3Jhdml0eSBBc3Npc3QgKFNsaW5nc2hvdCknLFxuICAgIHRhZzogJ09SQklUQUwgUEhZU0lDUycsXG4gICAgdGl0bGU6ICdIb3cgRG9lcyBhIEp1cGl0ZXIgU2xpbmdzaG90IFdvcms/JyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1doZW4gb3VyIHNwYWNlY3JhZnQgc3dpbmdzIHJpZ2h0IGJlaGluZCBnaWFudCBwbGFuZXQgSnVwaXRlciwgSnVwaXRlclxcJ3MgaHVnZSBncmF2aXR5IHB1bGxzIHRoZSBzaGlwIGZvcndhcmRcdTIwMTRsaWtlIGEgc2thdGVib2FyZGVyIGdyYWJiaW5nIHRoZSBiYWNrIG9mIGEgbW92aW5nIGJ1cyBmb3IgYSBmcmVlIHNwZWVkIGJvb3N0ISBUaGlzIGN1dHMgeWVhcnMgb2ZmIHRoZSB0cmlwIHdpdGhvdXQgYnVybmluZyBleHRyYSBmdWVsLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdKdXBpdGVyXFwncyBncmF2aXR5IGFzc2lzdCBpcyB3aGF0IG1ha2VzIGEgMTItdG8tMTMteWVhciB0cmlwIHRvIFVyYW51cyBwb3NzaWJsZSBmb3IgYSBsYXJnZSBmbGFnc2hpcCBvcmJpdGVyIGNhcnJ5aW5nIGJvdGggc2NpZW5jZSBpbnN0cnVtZW50cyBhbmQgYW4gZW50cnkgcHJvYmUuJyxcbiAgfSxcbiAgY3J1aXNlX2V2ZW50czoge1xuICAgIGlkOiAnY3J1aXNlX2V2ZW50cycsXG4gICAgdGVybTogJ0RlZXAtU3BhY2UgQ3J1aXNlIE9wcycsXG4gICAgdGFnOiAnU1lTVEVNUyBFTkdJTkVFUklORycsXG4gICAgdGl0bGU6ICdIYW5kbGluZyBVbmV4cGVjdGVkIENydWlzZSBFdmVudHMnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnRXZlbiBpbiBxdWlldCBkZWVwIHNwYWNlLCBzb2xhciBzdG9ybXMsIGZyZWV6aW5nIHRlbXBlcmF0dXJlcywgYW5kIHRpbnkgZHVzdCBncmFpbnMgY2FuIHN0cmVzcyBzcGFjZWNyYWZ0IGhhcmR3YXJlLiBXaGVuIGFuIGFsZXJ0IGNhcmQgcG9wcyB1cCwgcGljayBhIHNtYXJ0IGZpeCB0byBwcm90ZWN0IHlvdXIgYmF0dGVyeSwgUlRHIHBvd2VyLCBhbmQgaW5zdHJ1bWVudHMuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ0JlY2F1c2UgcmFkaW8gc2lnbmFscyB0YWtlIHVwIHRvIDIuNyBob3VycyB0byByZWFjaCBVcmFudXMsIHJlYWwgZmxpZ2h0IHRlYW1zIGRlc2lnbiBzbWFydCBwb3dlci1zYXZpbmcgZml4ZXMgYW5kIGF1dG9tYXRlZCBzYWZpbmcgcm91dGluZXMuJyxcbiAgfSxcbiAgYXRtb3NwaGVyaWNfcHJvYmU6IHtcbiAgICBpZDogJ2F0bW9zcGhlcmljX3Byb2JlJyxcbiAgICB0ZXJtOiAnQXRtb3NwaGVyaWMgRW50cnkgUHJvYmUnLFxuICAgIHRhZzogJ1VSQU5VUyBTQ0lFTkNFJyxcbiAgICB0aXRsZTogJ0Ryb3BwaW5nIGEgUHJvYmUgSW50byBVcmFudXNcXCdzIENsb3VkcyEnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnQW4gYXRtb3NwaGVyaWMgcHJvYmUgaXMgYSB0b3VnaCwgY29uZS1zaGFwZWQgbWluaS1zcGFjZWNyYWZ0IHdpdGggYSBoZWF0IHNoaWVsZC4gSXQgcGx1bmdlcyBzdHJhaWdodCBpbnRvIFVyYW51c1xcJ3MgZnJlZXppbmcgYmx1ZS1jeWFuIGNsb3VkcyB0byBtZWFzdXJlIHRlbXBlcmF0dXJlLCBtZXRoYW5lIGdhcywgYW5kIDkwMCBrbS9oIHN1cGVyc29uaWMgd2luZHMgYmVmb3JlIHByZXNzdXJlIGNydXNoZXMgaXQuJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1NjaWVudGlzdHMgaGF2ZSBuZXZlciBkaXJlY3RseSBzYW1wbGVkIGFuIGljZSBnaWFudFxcJ3MgYXRtb3NwaGVyZSEgTWVhc3VyaW5nIFVyYW51c1xcJ3MgaGVsaXVtLCBtZXRoYW5lLCBhbmQgbm9ibGUgZ2FzZXMgcmV2ZWFscyBob3cgb3VyIGVudGlyZSBzb2xhciBzeXN0ZW0gZm9ybWVkLicsXG4gIH0sXG4gIHJlbGF5X3RpbWluZzoge1xuICAgIGlkOiAncmVsYXlfdGltaW5nJyxcbiAgICB0ZXJtOiAnUHJvYmUgUmVsYXkgVGltaW5nJyxcbiAgICB0YWc6ICdDT01NVU5JQ0FUSU9OUycsXG4gICAgdGl0bGU6ICdDYXRjaGluZyB0aGUgUHJvYmVcXCdzIFJhZGlvIFNpZ25hbCcsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdUaGUgdGlueSBlbnRyeSBwcm9iZSBkb2VzIG5vdCBoYXZlIGEgYmlnIGVub3VnaCBkaXNoIHRvIHJhZGlvIEVhcnRoIGRpcmVjdGx5LiBJbnN0ZWFkLCBpdCBiZWFtcyBpdHMgZGlzY292ZXJpZXMgdXB3YXJkIHRvIG91ciBGbGFnc2hpcCBPcmJpdGVyXHUyMDE0c28gdGhlIG9yYml0ZXIgTVVTVCBmbHkgb3ZlcmhlYWQgaW4gdGhlIGN5YW4gcmVsYXkgY29uZSB3aGlsZSB0aGUgcHJvYmUgZGVzY2VuZHMhJyxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1RoaXMgZXhhY3QgcmVsYXkgY2hvcmVvZ3JhcGh5IHdhcyB1c2VkIGJ5IENhc3NpbmkgJiBIdXlnZW5zIGF0IFRpdGFuIGFuZCBHYWxpbGVvIGF0IEp1cGl0ZXJcdTIwMTR0aW1pbmcgaXQgcmlnaHQgbWF4aW1pemVzIGV2ZXJ5IHByZWNpb3VzIGdpZ2FiaXQgb2YgYXRtb3NwaGVyaWMgZGF0YS4nLFxuICB9LFxuICBpY3lfbW9vbnM6IHtcbiAgICBpZDogJ2ljeV9tb29ucycsXG4gICAgdGVybTogJ0ljeSBNb29uIFRvdXIgKE1pcmFuZGEgJiBBcmllbCknLFxuICAgIHRhZzogJ01PT04gQ0hPUkVPR1JBUEhZJyxcbiAgICB0aXRsZTogJ1RvdXJpbmcgTWlyYW5kYSAmIEFyaWVsJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1VyYW51cyBoYXMgMjggbW9vbnMsIGFuZCBNaXJhbmRhIGFuZCBBcmllbCBhcmUgdHdvIG9mIHRoZSBtb3N0IGV4Y2l0aW5nISBNaXJhbmRhIGhhcyBWZXJvbmEgUnVwZXNcdTIwMTR0aGUgdGFsbGVzdCBjbGlmZiBpbiB0aGUgc29sYXIgc3lzdGVtICgyMCBrbSBoaWdoKVx1MjAxNHdoaWxlIEFyaWVsIGhhcyBzbW9vdGggeW91bmcgaWN5IGNhbnlvbnMgdGhhdCBoaW50IGF0IGEgaGlkZGVuIHVuZGVyZ3JvdW5kIG9jZWFuLicsXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdCeSBjYXJlZnVsbHkgY2hvb3NpbmcgZmx5YnkgYWx0aXR1ZGUgYW5kIGluc3RydW1lbnQgcG93ZXIsIHRoZSBmbGFnc2hpcFxcJ3MgbWFnbmV0b21ldGVyIGNhbiBkZXRlY3QgZWxlY3RyaWMgY3VycmVudHMgZnJvbSBzYWx0eSBvY2VhbnMgaGlkZGVuIGJlbmVhdGggdGhlIGljZSEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENSVUlTRV9FVkVOVF9DQVJEUzogQ3J1aXNlRXZlbnRDYXJkW10gPSBbXG4gIHtcbiAgICBpZDogJ3NvbGFyX3N0b3JtJyxcbiAgICBsZWc6ICdqdXBpdGVyJyxcbiAgICB0cmlnZ2VyUHJvZ3Jlc3M6IDAuMzQsXG4gICAgdGl0bGU6ICdTb2xhciBQYXJ0aWNsZSBTdG9ybSBBaGVhZCcsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQSBidXJzdCBvZiBoaWdoLWVuZXJneSBwYXJ0aWNsZXMgZnJvbSB0aGUgU3VuIGlzIHN3ZWVwaW5nIGFjcm9zcyB0aGUgaW5uZXIgY3J1aXNlIHBhdGguIEhvdyBzaG91bGQgRmxpZ2h0IENvbnRyb2wgcHJvdGVjdCB0aGUgZmxhZ3NoaXA/JyxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2FmZV9zaGllbGQnLFxuICAgICAgICBsYWJlbDogJ1BvaW50IEhpZ2gtR2FpbiBEaXNoIFN1bndhcmQgKFNoaWVsZCBNb2RlKScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVXNlcyB0aGUgYmlnIGFudGVubmEgYXMgYSBzaGllbGQgYW5kIHBhdXNlcyBzY2llbmNlIHNlbnNvcnMgdGVtcG9yYXJpbHkuJyxcbiAgICAgICAgYmFkZ2VzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnLTEyJSBCYXR0ZXJ5JywgdG9uZTogJ25lZycgfSxcbiAgICAgICAgICB7IHRleHQ6ICcrMTAwJSBTYWZldHknLCB0b25lOiAncG9zJyB9LFxuICAgICAgICBdLFxuICAgICAgICBlZmZlY3Q6IHsgYmF0dGVyeTogLTEyLCBoZWFsdGg6IDQsIHNjb3JlOiA4MCB9LFxuICAgICAgICBvdXRjb21lVG9hc3Q6ICdEaXNoIHNoaWVsZGVkIGVsZWN0cm9uaWNzIGNsZWFubHkgZnJvbSB0aGUgc29sYXIgc3Rvcm0hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2FtcGxlX3N0b3JtJyxcbiAgICAgICAgbGFiZWw6ICdLZWVwIE1hZ25ldG9tZXRlciBPbiAmIFNhbXBsZSBTdG9ybScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQ29sbGVjdHMgcmFyZSBoZWxpb3BoeXNpY3MgdGVsZW1ldHJ5LCBidXQgc3RyZXNzZXMgb25ib2FyZCBwb3dlciBidXNlcy4nLFxuICAgICAgICBiYWRnZXM6IFtcbiAgICAgICAgICB7IHRleHQ6ICcrMzUgR2IgVGVsZW1ldHJ5JywgdG9uZTogJ2dvbGQnIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnLTE4JSBCYXR0ZXJ5JywgdG9uZTogJ25lZycgfSxcbiAgICAgICAgICB7IHRleHQ6ICctNiUgSGVhbHRoJywgdG9uZTogJ25lZycgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZWZmZWN0OiB7IHRlbGVtZXRyeTogMzUsIGJhdHRlcnk6IC0xOCwgaGVhbHRoOiAtNiwgc2NvcmU6IDEzMCB9LFxuICAgICAgICBvdXRjb21lVG9hc3Q6ICdDYXB0dXJlZCBib251cyBzb2xhci13aW5kIHRlbGVtZXRyeSAoKzM1IEdiKSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0aHJ1c3Rlcl9kb2RnZScsXG4gICAgICAgIGxhYmVsOiAnVHJpbSBBdHRpdHVkZSB3aXRoIFRocnVzdGVycycsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU3BlbmRzIGEgdGlueSBidXJzdCBvZiBEZWx0YS12IGZ1ZWwgdG8gc2F2ZSBiYXR0ZXJ5IHBvd2VyLicsXG4gICAgICAgIGJhZGdlczogW1xuICAgICAgICAgIHsgdGV4dDogJy0zNSBtL3MgRGVsdGEtdicsIHRvbmU6ICduZWcnIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnKzglIEJhdHRlcnknLCB0b25lOiAncG9zJyB9LFxuICAgICAgICBdLFxuICAgICAgICBlZmZlY3Q6IHsgZGVsdGFWOiAtMzUsIGJhdHRlcnk6IDgsIHNjb3JlOiA3MCB9LFxuICAgICAgICBvdXRjb21lVG9hc3Q6ICdBdHRpdHVkZSB0cmltbWVkIHVzaW5nIHRocnVzdGVyc1x1MjAxNGJhdHRlcnkgcHJlc2VydmVkIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlYWN0aW9uX3doZWVsJyxcbiAgICBsZWc6ICdqdXBpdGVyJyxcbiAgICB0cmlnZ2VyUHJvZ3Jlc3M6IDAuNzIsXG4gICAgdGl0bGU6ICdSZWFjdGlvbiBXaGVlbCBGcmljdGlvbiBTcGlrZScsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnU3Bpbm5pbmcgZmx5d2hlZWxzIGtlZXAgdGhlIHNwYWNlY3JhZnQgcG9pbnRlZCBhY2N1cmF0ZWx5IHdpdGhvdXQgYnVybmluZyBmdWVsLCBhbmQgV2hlZWwgIzIgaXMgcnVubmluZyBjb2xkIGFuZCBzdGlmZi4nLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3YXJtX2JlYXJpbmcnLFxuICAgICAgICBsYWJlbDogJ1B1bHNlIEJlYXJpbmcgSGVhdGVyJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdXYXJtcyB0aGUgbHVicmljYW50IGJhY2sgdG8gb3B0aW1hbCB0ZW1wZXJhdHVyZSB1c2luZyBiYXR0ZXJ5IHJlc2VydmVzLicsXG4gICAgICAgIGJhZGdlczogW1xuICAgICAgICAgIHsgdGV4dDogJy0xNCUgQmF0dGVyeScsIHRvbmU6ICduZWcnIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnKzYlIEhlYWx0aCcsIHRvbmU6ICdwb3MnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGVmZmVjdDogeyBiYXR0ZXJ5OiAtMTQsIGhlYWx0aDogNiwgc2NvcmU6IDkwIH0sXG4gICAgICAgIG91dGNvbWVUb2FzdDogJ1doZWVsICMyIHdhcm1lZCBzbW9vdGhseVx1MjAxNHBvaW50aW5nIHByZWNpc2lvbiByZXN0b3JlZCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkZXNhdHVyYXRlJyxcbiAgICAgICAgbGFiZWw6ICdVbmxvYWQgTW9tZW50dW0gd2l0aCBSQ1MgVGhydXN0ZXJzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdVc2VzIGEgc21hbGwgcm9ja2V0IHB1ZmYgdG8gcmVsaWV2ZSB0b3JxdWUgYW5kIHJlY2hhcmdlIGJhdHRlcmllcy4nLFxuICAgICAgICBiYWRnZXM6IFtcbiAgICAgICAgICB7IHRleHQ6ICctNDUgbS9zIERlbHRhLXYnLCB0b25lOiAnbmVnJyB9LFxuICAgICAgICAgIHsgdGV4dDogJysxMCUgQmF0dGVyeScsIHRvbmU6ICdwb3MnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGVmZmVjdDogeyBkZWx0YVY6IC00NSwgYmF0dGVyeTogMTAsIHNjb3JlOiA4NSB9LFxuICAgICAgICBvdXRjb21lVG9hc3Q6ICdNb21lbnR1bSB1bmxvYWRlZCBjbGVhbmx5IHZpYSBSQ1MgdGhydXN0ZXJzIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3J0Z19zaHVudCcsXG4gICAgbGVnOiAndXJhbnVzJyxcbiAgICB0cmlnZ2VyUHJvZ3Jlc3M6IDAuMzAsXG4gICAgdGl0bGU6ICdEZWVwLVNwYWNlIENoaWxsOiBSVEcgSGVhdCBTaHVudCcsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnT3V0IHBhc3QgU2F0dXJuLCBzcGFjZSBpcyAtMjIwXHUwMEIwQyEgWW91ciBSVEcgcG93ZXIgaGFzIG5hdHVyYWxseSBmYWRlZCBhIGJpdCwgYW5kIGZ1ZWwgbGluZXMgbmVlZCBleHRyYSB3YXJtdGguJyxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncm91dGVfd2FzdGVfaGVhdCcsXG4gICAgICAgIGxhYmVsOiAnUmVyb3V0ZSBSVEcgV2FzdGUgSGVhdCBMb3V2ZXJzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdDbGV2ZXIgZW5naW5lZXJpbmchIERpcmVjdHMgd2FybSBSVEcgcmFkaWF0b3IgaGVhdCB0byB0aGUgcHJvcGVsbGFudCB0YW5rLicsXG4gICAgICAgIGJhZGdlczogW1xuICAgICAgICAgIHsgdGV4dDogJysxNCBXIFJURyBFZmZpY2llbmN5JywgdG9uZTogJ3BvcycgfSxcbiAgICAgICAgICB7IHRleHQ6ICctOCUgQmF0dGVyeScsIHRvbmU6ICduZWcnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGVmZmVjdDogeyBydGdCb251czogMTQsIGJhdHRlcnk6IC04LCBzY29yZTogMTIwIH0sXG4gICAgICAgIG91dGNvbWVUb2FzdDogJ1dhc3RlLWhlYXQgbG91dmVycyBib29zdGVkIHVzYWJsZSBSVEcgYnVkZ2V0ICgrMTQgVykhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaGliZXJuYXRlX3NjaWVuY2UnLFxuICAgICAgICBsYWJlbDogJ0VudGVyIFNjaWVuY2UgSGliZXJuYXRpb24nLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NsZWVwcyBub24tZXNzZW50aWFsIGluc3RydW1lbnRzIHRvIHRvcCBvZmYgeW91ciBiYXR0ZXJpZXMgZm9yIFVyYW51cy4nLFxuICAgICAgICBiYWRnZXM6IFtcbiAgICAgICAgICB7IHRleHQ6ICcrMjIlIEJhdHRlcnknLCB0b25lOiAncG9zJyB9LFxuICAgICAgICAgIHsgdGV4dDogJysxNSBHYiBIb3VzZWtlZXAnLCB0b25lOiAnZ29sZCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZWZmZWN0OiB7IGJhdHRlcnk6IDIyLCB0ZWxlbWV0cnk6IDE1LCBzY29yZTogOTUgfSxcbiAgICAgICAgb3V0Y29tZVRvYXN0OiAnSGliZXJuYXRpb24gbW9kZSByZWNoYXJnZWQgYmF0dGVyaWVzIHRvIGhlYWx0aHkgbWFyZ2lucyEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkc25fbGluaycsXG4gICAgbGVnOiAndXJhbnVzJyxcbiAgICB0cmlnZ2VyUHJvZ3Jlc3M6IDAuNjgsXG4gICAgdGl0bGU6ICdEZWVwIFNwYWNlIE5ldHdvcmsgT3B0aWNhbCBMaW5rJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdFYXJ0aFxcJ3MgZ2lhbnQgNzAtbWV0ZXIgRGVlcCBTcGFjZSBOZXR3b3JrIGFudGVubmFzIGp1c3QgbG9ja2VkIG9udG8geW91ciBmbGFnc2hpcCBmb3IgYSByYXJlIGhpZ2gtc3BlZWQgY2FsaWJyYXRpb24gcGFzcy4nLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHRpY2FsX2NhbCcsXG4gICAgICAgIGxhYmVsOiAnUnVuIExhc2VyIFRlbGVtZXRyeSBDYWxpYnJhdGlvbicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU3BlbmRzIGJhdHRlcnkgcG93ZXIgbm93IHRvIHBlcm1hbmVudGx5IGJvb3N0IHNjaWVuY2UgZGF0YSBjb2xsZWN0aW9uLicsXG4gICAgICAgIGJhZGdlczogW1xuICAgICAgICAgIHsgdGV4dDogJys1NSBHYiBUZWxlbWV0cnknLCB0b25lOiAnZ29sZCcgfSxcbiAgICAgICAgICB7IHRleHQ6ICctMTUlIEJhdHRlcnknLCB0b25lOiAnbmVnJyB9LFxuICAgICAgICBdLFxuICAgICAgICBlZmZlY3Q6IHsgdGVsZW1ldHJ5OiA1NSwgYmF0dGVyeTogLTE1LCBzY29yZTogMTUwIH0sXG4gICAgICAgIG91dGNvbWVUb2FzdDogJ09wdGljYWwgbGluayBjYWxpYnJhdGVkISArNTUgR2Igb3V0ZXItc3lzdGVtIHRlbGVtZXRyeSBsb2dnZWQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbmF2X2ZpeCcsXG4gICAgICAgIGxhYmVsOiAnUHJlY2lzaW9uIE9wdGljYWwgTmF2aWdhdGlvbiBGaXgnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1VzZXMgZGlzdGFudCBzdGFycyArIFVyYW51cyB0byB0cmltIHlvdXIgYXBwcm9hY2ggYW5kIHNhdmUgYXJyaXZhbCBmdWVsLicsXG4gICAgICAgIGJhZGdlczogW1xuICAgICAgICAgIHsgdGV4dDogJys4NSBtL3MgRGVsdGEtdiBTYXZlZCcsIHRvbmU6ICdwb3MnIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnKzIwIEdiIFRlbGVtZXRyeScsIHRvbmU6ICdnb2xkJyB9LFxuICAgICAgICBdLFxuICAgICAgICBlZmZlY3Q6IHsgZGVsdGFWOiA4NSwgdGVsZW1ldHJ5OiAyMCwgc2NvcmU6IDE0MCB9LFxuICAgICAgICBvdXRjb21lVG9hc3Q6ICdQaW5wb2ludCBuYXZpZ2F0aW9uIGZpeCBzYXZlZCArODUgbS9zIG9mIGFycml2YWwgRGVsdGEtdiEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IE1BTkVVVkVSX1BVWlpMRVM6IE1hbmV1dmVyUHV6emxlW10gPSBbXG4gIHtcbiAgICBpZDogJ3B1enpsZV9ob2htYW5uJyxcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ1B1enpsZSAxOiBFYXJ0aC10by1KdXBpdGVyIFRyYW5zZmVyJyxcbiAgICB2aWV3OiAnc29sYXInLFxuICAgIGdvYWxUZXh0OiAnQWRqdXN0IExhdW5jaCBBbmdsZSBhbmQgRGVsdGEtdiBUaHJ1c3Qgc28gdGhlIGN5YW4gb3JiaXRhbCBhcmMgaW50ZXJjZXB0cyBKdXBpdGVyXFwncyBnb2xkZW4gY2FwdHVyZSByaW5nIScsXG4gICAgaGludFRleHQ6ICdGb2xsb3cgdGhlIGdsb3dpbmcgZ29sZCBmbGlnaHQgYXJyb3dzOiBhaW0gc2xpZ2h0bHkgYWhlYWQgb2YgSnVwaXRlciAofjMyXHUwMEIwIGxlYWQpIHdpdGggYmFsYW5jZWQgdGhydXN0ICh+NDEwIG0vcykuJyxcbiAgICBwYXJhbUFMYWJlbDogJ0xhdW5jaCBMZWFkIEFuZ2xlJyxcbiAgICBwYXJhbUFNaW46IDAsXG4gICAgcGFyYW1BTWF4OiA3MCxcbiAgICBwYXJhbUFEZWZhdWx0OiAxMixcbiAgICBwYXJhbUFVbml0OiAnXHUwMEIwJyxcbiAgICBwYXJhbUJMYWJlbDogJ1RyYW5zZmVyIERlbHRhLXYnLFxuICAgIHBhcmFtQk1pbjogMjUwLFxuICAgIHBhcmFtQk1heDogNjAwLFxuICAgIHBhcmFtQkRlZmF1bHQ6IDMxMCxcbiAgICBwYXJhbUJVbml0OiAnIG0vcycsXG4gICAgdGFyZ2V0QTogMzQsXG4gICAgdGFyZ2V0QjogNDE1LFxuICAgIHRvbEE6IDksXG4gICAgdG9sQjogNTAsXG4gICAgc3VjY2Vzc05vdGU6ICdCdWxsc2V5ZSEgQnkgYWltaW5nIHdoZXJlIEp1cGl0ZXIgV0lMTCBiZSAobm90IHdoZXJlIGl0IGlzIHRvZGF5KSwgeW91ciBIb2htYW5uIHRyYW5zZmVyIHNhdmVzIG1hc3NpdmUgcm9ja2V0IGZ1ZWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHV6emxlX3NsaW5nc2hvdCcsXG4gICAgaW5kZXg6IDEsXG4gICAgdGl0bGU6ICdQdXp6bGUgMjogSnVwaXRlciBHcmF2aXR5IEFzc2lzdCcsXG4gICAgdmlldzogJ3NvbGFyJyxcbiAgICBnb2FsVGV4dDogJ1R1bmUgeW91ciBGbHlieSBDb3JyaWRvciBhbmQgVHJpbSBCdXJuIHNvIEp1cGl0ZXJcXCdzIGdyYXZpdHkgYmVuZHMgeW91ciBwYXRoIGRpcmVjdGx5IGludG8gVXJhbnVzXFwncyBhcnJpdmFsIGdhdGUhJyxcbiAgICBoaW50VGV4dDogJ1Bhc3MgY2xvc2UgYmVoaW5kIEp1cGl0ZXIgKH4yMiUgY29ycmlkb3IpIHdpdGggYSBsaWdodCB0cmltIGJ1cm4gKH4xMjAgbS9zKSB0byBzbGluZyBzdHJhaWdodCB0b3dhcmQgVXJhbnVzLicsXG4gICAgcGFyYW1BTGFiZWw6ICdGbHlieSBDb3JyaWRvciBEZXB0aCcsXG4gICAgcGFyYW1BTWluOiA1LFxuICAgIHBhcmFtQU1heDogNjAsXG4gICAgcGFyYW1BRGVmYXVsdDogNDUsXG4gICAgcGFyYW1BVW5pdDogJyUnLFxuICAgIHBhcmFtQkxhYmVsOiAnUGVyaWFwc2lzIFRyaW0gQnVybicsXG4gICAgcGFyYW1CTWluOiA0MCxcbiAgICBwYXJhbUJNYXg6IDI0MCxcbiAgICBwYXJhbUJEZWZhdWx0OiAyMDAsXG4gICAgcGFyYW1CVW5pdDogJyBtL3MnLFxuICAgIHRhcmdldEE6IDIyLFxuICAgIHRhcmdldEI6IDEyMCxcbiAgICB0b2xBOiA5LFxuICAgIHRvbEI6IDM4LFxuICAgIHN1Y2Nlc3NOb3RlOiAnUGVyZmVjdCBHcmF2aXR5IEFzc2lzdCEgSnVwaXRlclxcJ3Mgb3JiaXRhbCBzcGVlZCB3aGlwcGVkIHRoZSBmbGFnc2hpcCBvdXR3YXJkIHRvd2FyZCBVcmFudXMgYWxtb3N0IGZvciBmcmVlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B1enpsZV9yZWxheScsXG4gICAgaW5kZXg6IDIsXG4gICAgdGl0bGU6ICdQdXp6bGUgMzogVXJhbnVzIFByb2JlIFJlbGF5IFRpbWluZycsXG4gICAgdmlldzogJ3VyYW51cycsXG4gICAgZ29hbFRleHQ6ICdUaW1lIHRoZSBQcm9iZSBSZWxlYXNlIExlYWQgYW5kIE9yYml0ZXIgU3BlZWQgc28gdGhlIEZsYWdzaGlwIHN0YXlzIGluc2lkZSB0aGUgY3lhbiByZWxheSBjb25lIGR1cmluZyBjbG91ZCBkZXNjZW50IScsXG4gICAgaGludFRleHQ6ICdSZWxlYXNlIHRoZSBwcm9iZSB+MjhcdTAwQjAgYWhlYWQgb2YgcGVyaWFwc2lzIGFuZCBtYXRjaCBvcmJpdGVyIHNwZWVkICh+NjUlKSBzbyB0aGUgcmFkaW8gYmVhbSBzdGF5cyBsb2NrZWQuJyxcbiAgICBwYXJhbUFMYWJlbDogJ1Byb2JlIFJlbGVhc2UgTGVhZCcsXG4gICAgcGFyYW1BTWluOiA1LFxuICAgIHBhcmFtQU1heDogNjAsXG4gICAgcGFyYW1BRGVmYXVsdDogNDgsXG4gICAgcGFyYW1BVW5pdDogJ1x1MDBCMCcsXG4gICAgcGFyYW1CTGFiZWw6ICdPcmJpdGVyIFJlbGF5IFNwZWVkJyxcbiAgICBwYXJhbUJNaW46IDIwLFxuICAgIHBhcmFtQk1heDogMTAwLFxuICAgIHBhcmFtQkRlZmF1bHQ6IDM1LFxuICAgIHBhcmFtQlVuaXQ6ICclJyxcbiAgICB0YXJnZXRBOiAyOCxcbiAgICB0YXJnZXRCOiA2NSxcbiAgICB0b2xBOiA5LFxuICAgIHRvbEI6IDE1LFxuICAgIHN1Y2Nlc3NOb3RlOiAnUmVsYXkgTG9jayBDb25maXJtZWQhIFlvdXIgb3JiaXRlciBob3ZlcmVkIG92ZXJoZWFkIGp1c3QgbG9uZyBlbm91Z2ggdG8gY2FwdHVyZSAxMDAlIG9mIHRoZSBwcm9iZVxcJ3MgbWV0aGFuZSBjbG91ZCB0ZWxlbWV0cnkuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBBVE1PU1BIRVJJQ19EQVRBID0ge1xuICB0ZW1wZXJhdHVyZVByb2ZpbGU6IFtcbiAgICB7IGFsdEttOiAzMDAsIHRlbXBLOiAxMTAsIGxhYmVsOiAnVGhlcm1vc3BoZXJlJyB9LFxuICAgIHsgYWx0S206IDE4MCwgdGVtcEs6IDc1LCBsYWJlbDogJ1N0cmF0b3NwaGVyZScgfSxcbiAgICB7IGFsdEttOiA5MCwgdGVtcEs6IDQ5LCBsYWJlbDogJ1Ryb3BvcGF1c2UgKDQ5IEshKScgfSxcbiAgICB7IGFsdEttOiA0MCwgdGVtcEs6IDY4LCBsYWJlbDogJ01ldGhhbmUgQ2xvdWQgRGVjaycgfSxcbiAgICB7IGFsdEttOiAwLCB0ZW1wSzogMTA1LCBsYWJlbDogJ0gyUyBJY2UgQ2xvdWRzJyB9LFxuICAgIHsgYWx0S206IC02MCwgdGVtcEs6IDE2NSwgbGFiZWw6ICdEZWVwIFByZXNzdXJpemVkIExheWVyJyB9LFxuICBdLFxuICBjb21wb3NpdGlvbjogW1xuICAgIHsgZ2FzOiAnSHlkcm9nZW4gKEgyKScsIHBjdDogODIuNSwgY29sb3I6ICcjMDBlNWZmJyB9LFxuICAgIHsgZ2FzOiAnSGVsaXVtIChIZSknLCBwY3Q6IDE1LjIsIGNvbG9yOiAnI2Y1Yjg0MScgfSxcbiAgICB7IGdhczogJ01ldGhhbmUgKENINCknLCBwY3Q6IDIuMywgY29sb3I6ICcjMzRkMzk5JyB9LFxuICBdLFxuICB3aW5kU3BlZWRzOiBbXG4gICAgeyBkZXB0aEJhcjogJzAuNSBiYXInLCBrbWg6IDQxMCB9LFxuICAgIHsgZGVwdGhCYXI6ICcxLjUgYmFyJywga21oOiA2MjAgfSxcbiAgICB7IGRlcHRoQmFyOiAnNC4wIGJhcicsIGttaDogODgwIH0sXG4gICAgeyBkZXB0aEJhcjogJzguMCBiYXInLCBrbWg6IDc0MCB9LFxuICBdLFxufTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIENSVUlTRV9FVkVOVF9DQVJEUyxcbiAgRURVQ0FUSU9OQUxfQ09OQ0VQVFMsXG4gIExBVU5DSF9XSU5ET1dTLFxuICBNQU5FVVZFUl9QVVpaTEVTLFxufSBmcm9tICcuLi9kYXRhL21pc3Npb25EYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgQ2FtcGFpZ25QaGFzZSxcbiAgQ2hvaWNlT3B0aW9uLFxuICBDcnVpc2VFdmVudENhcmQsXG4gIEVkdWNhdGlvbmFsQ29uY2VwdCxcbiAgR2FtZU1vZGUsXG4gIExhdW5jaFdpbmRvd09wdGlvbixcbiAgTWFuZXV2ZXJQdXp6bGUsXG4gIE1pc3Npb25TbmFwc2hvdCxcbiAgUG93ZXJBbGxvY2F0aW9uLFxuICBTY3JlZW5TdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBCRVNUX1NDT1JFX0tFWSA9ICd1cmFudXNfZmxhZ3NoaXBfYmVzdF9zY29yZV92MSc7XG5cbmV4cG9ydCBjbGFzcyBNaXNzaW9uRW5naW5lIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtb2RlOiBHYW1lTW9kZSA9ICdjYW1wYWlnbic7XG4gIHByaXZhdGUgcGhhc2U6IENhbXBhaWduUGhhc2UgPSAndHV0b3JpYWxfd2VsY29tZSc7XG4gIHByaXZhdGUgeWVhciA9IDIwMzEuMDtcbiAgcHJpdmF0ZSBzdGFydFllYXIgPSAyMDMxLjA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG4gIHByaXZhdGUgdGVsZW1ldHJ5R2IgPSAwO1xuXG4gIHByaXZhdGUgcnRnQmFzZVdhdHRzID0gNDIwO1xuICBwcml2YXRlIHJ0Z0JvbnVzV2F0dHMgPSAwO1xuICBwcml2YXRlIHJ0Z1dhdHRzID0gNDIwO1xuICBwcml2YXRlIGJhdHRlcnlQY3QgPSA5MjtcbiAgcHJpdmF0ZSBkZWx0YVYgPSAxNDgwO1xuICBwcml2YXRlIGRlbHRhVk1heCA9IDE2MDA7XG4gIHByaXZhdGUgaGVhbHRoUGN0ID0gMTAwO1xuXG4gIHByaXZhdGUgc3BlZWRNdWx0aXBsaWVyID0gMTtcbiAgcHJpdmF0ZSBwYXVzZWRCeVVzZXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFdpbmRvd0lkID0gTEFVTkNIX1dJTkRPV1NbMF0uaWQ7XG4gIHByaXZhdGUgcG93ZXJBbGxvYzogUG93ZXJBbGxvY2F0aW9uID0ge1xuICAgIG5hdlByb3B1bHNpb246IDEzMCxcbiAgICBzY2llbmNlOiAxMTAsXG4gICAgaGVhdGVyczogMTIwLFxuICB9O1xuXG4gIHByaXZhdGUgbGVnUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHNsaW5nc2hvdENvcnJpZG9yOiAnY2xvc2UnIHwgJ2JhbGFuY2VkJyB8ICd3aWRlJyA9ICdiYWxhbmNlZCc7XG4gIHByaXZhdGUgc2xpbmdzaG90UGhhc2UgPSAwLjI1O1xuICBwcml2YXRlIHNsaW5nc2hvdERpciA9IDE7XG5cbiAgcHJpdmF0ZSBncmFwaHNVbmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIHByb2JlRGF0YVBjdCA9IDA7XG4gIHByaXZhdGUgcHJvYmVEZXBsb3llZCA9IGZhbHNlO1xuICBwcml2YXRlIHByb2JlRmluaXNoZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcm9iZVByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBvcmJpdGVyQW5nbGUgPSAtTWF0aC5QSSAqIDAuNjU7XG4gIHByaXZhdGUgbWlyYW5kYUFuZ2xlID0gMC40O1xuICBwcml2YXRlIGFyaWVsQW5nbGUgPSAyLjU7XG5cbiAgcHJpdmF0ZSBtaXJhbmRhRG9uZSA9IGZhbHNlO1xuICBwcml2YXRlIGFyaWVsRG9uZSA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZU1vb25GbHlieTogJ25vbmUnIHwgJ21pcmFuZGEnIHwgJ2FyaWVsJyA9ICdub25lJztcbiAgcHJpdmF0ZSBtb29uRmx5YnlQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgbW9vbkZseWJ5Qm9udXMgPSAwO1xuXG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgYWN0aXZlQ29uY2VwdDogRWR1Y2F0aW9uYWxDb25jZXB0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdHJpZ2dlcmVkQ2FyZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBhY3RpdmVDaG9pY2VDYXJkOiBDcnVpc2VFdmVudENhcmQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGNvbXBsZXRlZFB1enpsZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBhY3RpdmVQdXp6bGVJbmRleCA9IDA7XG4gIHByaXZhdGUgcHV6emxlUGFyYW1BID0gTUFORVVWRVJfUFVaWkxFU1swXS5wYXJhbUFEZWZhdWx0O1xuICBwcml2YXRlIHB1enpsZVBhcmFtQiA9IE1BTkVVVkVSX1BVWlpMRVNbMF0ucGFyYW1CRGVmYXVsdDtcbiAgcHJpdmF0ZSBwdXp6bGVSZXN1bHQ6ICdpZGxlJyB8ICd0ZXN0aW5nJyB8ICdzdWNjZXNzJyB8ICdtaXNzJyA9ICdpZGxlJztcbiAgcHJpdmF0ZSBwdXp6bGVUZXN0UHJvZ3Jlc3MgPSAwO1xuXG4gIHByaXZhdGUgbWlsZXN0b25lcyA9IHtcbiAgICBsYXVuY2g6IGZhbHNlLFxuICAgIGp1cGl0ZXI6IGZhbHNlLFxuICAgIHVyYW51czogZmFsc2UsXG4gICAgcHJvYmU6IGZhbHNlLFxuICAgIG1vb25zOiBmYWxzZSxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlQmVzdFNjb3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVCZXN0U2NvcmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihCRVNUX1NDT1JFX0tFWSwgMCk7XG4gICAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZCkgJiYgc2F2ZWQgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLnJvdW5kKHNhdmVkKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0QmVzdFNjb3JlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5yb3VuZCh0aGlzLnNjb3JlKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKEJFU1RfU0NPUkVfS0VZLCB0aGlzLmJlc3RTY29yZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNlbGVjdGVkV2luZG93KCk6IExhdW5jaFdpbmRvd09wdGlvbiB7XG4gICAgcmV0dXJuIExBVU5DSF9XSU5ET1dTLmZpbmQoKHcpID0+IHcuaWQgPT09IHRoaXMuc2VsZWN0ZWRXaW5kb3dJZCkgPz8gTEFVTkNIX1dJTkRPV1NbMF07XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlUHV6emxlKCk6IE1hbmV1dmVyUHV6emxlIHtcbiAgICByZXR1cm4gTUFORVVWRVJfUFVaWkxFU1t0aGlzLmFjdGl2ZVB1enpsZUluZGV4XSA/PyBNQU5FVVZFUl9QVVpaTEVTWzBdO1xuICB9XG5cbiAgcHVibGljIGdldE5ldFBvd2VyV2F0dHMoKTogbnVtYmVyIHtcbiAgICBjb25zdCB1c2VkID1cbiAgICAgIHRoaXMucG93ZXJBbGxvYy5uYXZQcm9wdWxzaW9uICsgdGhpcy5wb3dlckFsbG9jLnNjaWVuY2UgKyB0aGlzLnBvd2VyQWxsb2MuaGVhdGVycztcbiAgICByZXR1cm4gTWF0aC5yb3VuZCh0aGlzLnJ0Z1dhdHRzIC0gdXNlZCk7XG4gIH1cblxuICBwdWJsaWMgaXNSZWxheUFsaWduZWQoKTogYm9vbGVhbiB7XG4gICAgLy8gU3dlZXQgc3BvdCB3aGVuIG9yYml0ZXJBbmdsZSAobm9ybWFsaXplZCAtUEkuLlBJKSBpcyBpbiB1cHBlci1yaWdodCBjb25lIG5lYXIgVXJhbnVzIGVudHJ5IHBvaW50ICgtMC45NS4uLTAuMTUgcmFkKVxuICAgIGxldCBhID0gKCh0aGlzLm9yYml0ZXJBbmdsZSArIE1hdGguUEkpICUgKE1hdGguUEkgKiAyKSkgLSBNYXRoLlBJO1xuICAgIGlmIChhIDwgLU1hdGguUEkpIGEgKz0gTWF0aC5QSSAqIDI7XG4gICAgcmV0dXJuIGEgPj0gLTEuMTUgJiYgYSA8PSAwLjA1O1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IE1pc3Npb25TbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHllYXI6IE51bWJlcih0aGlzLnllYXIudG9GaXhlZCgxKSksXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICB0ZWxlbWV0cnlHYjogTWF0aC5yb3VuZCh0aGlzLnRlbGVtZXRyeUdiKSxcbiAgICAgIHJ0Z1dhdHRzOiBNYXRoLnJvdW5kKHRoaXMucnRnV2F0dHMpLFxuICAgICAgcnRnTWF4V2F0dHM6IDQ1MCxcbiAgICAgIGJhdHRlcnlQY3Q6IE1hdGgucm91bmQodGhpcy5iYXR0ZXJ5UGN0KSxcbiAgICAgIGRlbHRhVjogTWF0aC5yb3VuZCh0aGlzLmRlbHRhViksXG4gICAgICBkZWx0YVZNYXg6IHRoaXMuZGVsdGFWTWF4LFxuICAgICAgaGVhbHRoUGN0OiBNYXRoLnJvdW5kKHRoaXMuaGVhbHRoUGN0KSxcbiAgICAgIHNwZWVkTXVsdGlwbGllcjogdGhpcy5wYXVzZWRCeVVzZXIgPyAwIDogdGhpcy5zcGVlZE11bHRpcGxpZXIsXG4gICAgICBzZWxlY3RlZFdpbmRvd0lkOiB0aGlzLnNlbGVjdGVkV2luZG93SWQsXG4gICAgICBwb3dlckFsbG9jOiB7IC4uLnRoaXMucG93ZXJBbGxvYyB9LFxuICAgICAgbmV0UG93ZXJXYXR0czogdGhpcy5nZXROZXRQb3dlcldhdHRzKCksXG4gICAgICBsZWdQcm9ncmVzczogdGhpcy5sZWdQcm9ncmVzcyxcbiAgICAgIHNsaW5nc2hvdENvcnJpZG9yOiB0aGlzLnNsaW5nc2hvdENvcnJpZG9yLFxuICAgICAgc2xpbmdzaG90UGhhc2U6IHRoaXMuc2xpbmdzaG90UGhhc2UsXG4gICAgICBncmFwaHNVbmxvY2tlZDogdGhpcy5ncmFwaHNVbmxvY2tlZCxcbiAgICAgIHByb2JlRGF0YVBjdDogTWF0aC5yb3VuZCh0aGlzLnByb2JlRGF0YVBjdCksXG4gICAgICBwcm9iZURlcGxveWVkOiB0aGlzLnByb2JlRGVwbG95ZWQsXG4gICAgICBwcm9iZUZpbmlzaGVkOiB0aGlzLnByb2JlRmluaXNoZWQsXG4gICAgICBwcm9iZVByb2dyZXNzOiB0aGlzLnByb2JlUHJvZ3Jlc3MsXG4gICAgICBvcmJpdGVyQW5nbGU6IHRoaXMub3JiaXRlckFuZ2xlLFxuICAgICAgbWlyYW5kYUFuZ2xlOiB0aGlzLm1pcmFuZGFBbmdsZSxcbiAgICAgIGFyaWVsQW5nbGU6IHRoaXMuYXJpZWxBbmdsZSxcbiAgICAgIHJlbGF5QWxpZ25lZDogdGhpcy5pc1JlbGF5QWxpZ25lZCgpLFxuICAgICAgbWlyYW5kYURvbmU6IHRoaXMubWlyYW5kYURvbmUsXG4gICAgICBhcmllbERvbmU6IHRoaXMuYXJpZWxEb25lLFxuICAgICAgYWN0aXZlTW9vbkZseWJ5OiB0aGlzLmFjdGl2ZU1vb25GbHlieSxcbiAgICAgIG1vb25GbHlieVByb2dyZXNzOiB0aGlzLm1vb25GbHlieVByb2dyZXNzLFxuICAgICAgYWN0aXZlQ29uY2VwdDogdGhpcy5hY3RpdmVDb25jZXB0LFxuICAgICAgYWN0aXZlQ2hvaWNlQ2FyZDogdGhpcy5hY3RpdmVDaG9pY2VDYXJkLFxuICAgICAgY29tcGxldGVkUHV6emxlczogQXJyYXkuZnJvbSh0aGlzLmNvbXBsZXRlZFB1enpsZXMpLFxuICAgICAgYWN0aXZlUHV6emxlSW5kZXg6IHRoaXMuYWN0aXZlUHV6emxlSW5kZXgsXG4gICAgICBwdXp6bGVQYXJhbUE6IHRoaXMucHV6emxlUGFyYW1BLFxuICAgICAgcHV6emxlUGFyYW1COiB0aGlzLnB1enpsZVBhcmFtQixcbiAgICAgIHB1enpsZVJlc3VsdDogdGhpcy5wdXp6bGVSZXN1bHQsXG4gICAgICBwdXp6bGVUZXN0UHJvZ3Jlc3M6IHRoaXMucHV6emxlVGVzdFByb2dyZXNzLFxuICAgICAgbWlsZXN0b25lczogeyAuLi50aGlzLm1pbGVzdG9uZXMgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0NhbXBhaWduKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5tb2RlID0gJ2NhbXBhaWduJztcbiAgICB0aGlzLnBoYXNlID0gc2tpcFR1dG9yaWFsID8gJ2xhdW5jaF9wbGFubmluZycgOiAndHV0b3JpYWxfd2VsY29tZSc7XG4gICAgdGhpcy5zZWxlY3RlZFdpbmRvd0lkID0gTEFVTkNIX1dJTkRPV1NbMF0uaWQ7XG4gICAgY29uc3Qgd2luID0gdGhpcy5nZXRTZWxlY3RlZFdpbmRvdygpO1xuICAgIHRoaXMueWVhciA9IHdpbi55ZWFyO1xuICAgIHRoaXMuc3RhcnRZZWFyID0gd2luLnllYXI7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50ZWxlbWV0cnlHYiA9IDA7XG4gICAgdGhpcy5ydGdCYXNlV2F0dHMgPSB3aW4uc3RhcnRpbmdSdGdXYXR0cztcbiAgICB0aGlzLnJ0Z0JvbnVzV2F0dHMgPSAwO1xuICAgIHRoaXMucnRnV2F0dHMgPSB3aW4uc3RhcnRpbmdSdGdXYXR0cztcbiAgICB0aGlzLmJhdHRlcnlQY3QgPSA5MjtcbiAgICB0aGlzLmRlbHRhViA9IDE0ODA7XG4gICAgdGhpcy5oZWFsdGhQY3QgPSAxMDA7XG4gICAgdGhpcy5zcGVlZE11bHRpcGxpZXIgPSAxO1xuICAgIHRoaXMucGF1c2VkQnlVc2VyID0gZmFsc2U7XG4gICAgdGhpcy5wb3dlckFsbG9jID0geyBuYXZQcm9wdWxzaW9uOiAxMzAsIHNjaWVuY2U6IDExMCwgaGVhdGVyczogMTIwIH07XG4gICAgdGhpcy5sZWdQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5zbGluZ3Nob3RDb3JyaWRvciA9ICdiYWxhbmNlZCc7XG4gICAgdGhpcy5zbGluZ3Nob3RQaGFzZSA9IDAuMjU7XG4gICAgdGhpcy5ncmFwaHNVbmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMucHJvYmVEYXRhUGN0ID0gMDtcbiAgICB0aGlzLnByb2JlRGVwbG95ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnByb2JlRmluaXNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLnByb2JlUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMub3JiaXRlckFuZ2xlID0gLU1hdGguUEkgKiAwLjY1O1xuICAgIHRoaXMubWlyYW5kYURvbmUgPSBmYWxzZTtcbiAgICB0aGlzLmFyaWVsRG9uZSA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlTW9vbkZseWJ5ID0gJ25vbmUnO1xuICAgIHRoaXMubW9vbkZseWJ5UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMudHJpZ2dlcmVkQ2FyZHMuY2xlYXIoKTtcbiAgICB0aGlzLmFjdGl2ZUNob2ljZUNhcmQgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy5taWxlc3RvbmVzID0ge1xuICAgICAgbGF1bmNoOiBmYWxzZSxcbiAgICAgIGp1cGl0ZXI6IGZhbHNlLFxuICAgICAgdXJhbnVzOiBmYWxzZSxcbiAgICAgIHByb2JlOiBmYWxzZSxcbiAgICAgIG1vb25zOiBmYWxzZSxcbiAgICB9O1xuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAnYmVlcCcpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgY3ljbGVMYXVuY2hXaW5kb3coZGlyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBMQVVOQ0hfV0lORE9XUy5maW5kSW5kZXgoKHcpID0+IHcuaWQgPT09IHRoaXMuc2VsZWN0ZWRXaW5kb3dJZCk7XG4gICAgY29uc3QgbmV4dCA9IChpZHggKyBkaXIgKyBMQVVOQ0hfV0lORE9XUy5sZW5ndGgpICUgTEFVTkNIX1dJTkRPV1MubGVuZ3RoO1xuICAgIHRoaXMuc2VsZWN0TGF1bmNoV2luZG93KExBVU5DSF9XSU5ET1dTW25leHRdLmlkKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUHJpbWFyeUFjdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICB0aGlzLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmFjdGl2ZUNob2ljZUNhcmQpIHtcbiAgICAgIHRoaXMucmVzb2x2ZUNob2ljZU9wdGlvbih0aGlzLmFjdGl2ZUNob2ljZUNhcmQub3B0aW9uc1swXS5pZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdwdXp6bGUnKSB7XG4gICAgICB0aGlzLnRlc3RQdXp6bGVCdXJuKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN3aXRjaCAodGhpcy5waGFzZSkge1xuICAgICAgY2FzZSAndHV0b3JpYWxfd2VsY29tZSc6XG4gICAgICBjYXNlICd0dXRvcmlhbF93aW5kb3cnOlxuICAgICAgY2FzZSAndHV0b3JpYWxfcnRnJzpcbiAgICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWxTdGVwKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnbGF1bmNoX3BsYW5uaW5nJzpcbiAgICAgICAgdGhpcy5sYXVuY2hGbGFnc2hpcCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2p1cGl0ZXJfc2xpbmdzaG90JzpcbiAgICAgICAgdGhpcy5leGVjdXRlSnVwaXRlclNsaW5nc2hvdCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3VyYW51c19wcm9iZSc6XG4gICAgICAgIGlmICghdGhpcy5wcm9iZURlcGxveWVkKSB0aGlzLnJlbGVhc2VBdG1vc3BoZXJpY1Byb2JlKCk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMucHJvYmVGaW5pc2hlZCkgdGhpcy5wcm9jZWVkVG9Nb29uVG91cigpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3VyYW51c19tb29ucyc6XG4gICAgICAgIGlmICghdGhpcy5taXJhbmRhRG9uZSkgdGhpcy5zdGFydE1vb25GbHlieSgnbWlyYW5kYScsICdzdGFuZGFyZCcpO1xuICAgICAgICBlbHNlIGlmICghdGhpcy5hcmllbERvbmUpIHRoaXMuc3RhcnRNb29uRmx5YnkoJ2FyaWVsJywgJ3N0YW5kYXJkJyk7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvcGVuTWFuZXV2ZXJMYWIocHV6emxlSW5kZXggPSAwKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5tb2RlID0gJ3B1enpsZSc7XG4gICAgdGhpcy5zZWxlY3RQdXp6bGUocHV6emxlSW5kZXgpO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2JlZXAnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJldHVyblRvQ2FtcGFpZ24oKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gJ2NhbXBhaWduJztcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc3RhcnROZXdDYW1wYWlnbihmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RQdXp6bGUoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihNQU5FVVZFUl9QVVpaTEVTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5hY3RpdmVQdXp6bGVJbmRleCA9IGNsYW1wZWQ7XG4gICAgY29uc3QgcCA9IHRoaXMuZ2V0QWN0aXZlUHV6emxlKCk7XG4gICAgdGhpcy5wdXp6bGVQYXJhbUEgPSBwLnBhcmFtQURlZmF1bHQ7XG4gICAgdGhpcy5wdXp6bGVQYXJhbUIgPSBwLnBhcmFtQkRlZmF1bHQ7XG4gICAgdGhpcy5wdXp6bGVSZXN1bHQgPSAnaWRsZSc7XG4gICAgdGhpcy5wdXp6bGVUZXN0UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UHV6emxlUGFyYW1zKGE6IG51bWJlciwgYjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wdXp6bGVQYXJhbUEgPSBhO1xuICAgIHRoaXMucHV6emxlUGFyYW1CID0gYjtcbiAgICBpZiAodGhpcy5wdXp6bGVSZXN1bHQgIT09ICdpZGxlJykge1xuICAgICAgdGhpcy5wdXp6bGVSZXN1bHQgPSAnaWRsZSc7XG4gICAgICB0aGlzLnB1enpsZVRlc3RQcm9ncmVzcyA9IDA7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdGVzdFB1enpsZUJ1cm4oKTogdm9pZCB7XG4gICAgdGhpcy5wdXp6bGVSZXN1bHQgPSAndGVzdGluZyc7XG4gICAgdGhpcy5wdXp6bGVUZXN0UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2xhdW5jaCcpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcsIGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gRURVQ0FUSU9OQUxfQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWMpIHJldHVybjtcbiAgICBpZiAoIWZvcmNlICYmIHRoaXMuc2VlbkNvbmNlcHRzLmhhcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gYztcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjYXJkJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzQ29uY2VwdCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlVHV0b3JpYWxTdGVwKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAndHV0b3JpYWxfd2VsY29tZScpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAndHV0b3JpYWxfd2luZG93JztcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2xhdW5jaF93aW5kb3cnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd0dXRvcmlhbF93aW5kb3cnKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3R1dG9yaWFsX3J0Zyc7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdydGdfcG93ZXInKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd0dXRvcmlhbF9ydGcnKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ2xhdW5jaF9wbGFubmluZyc7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0d1aWRlZCBEcnkgUnVuIGNvbXBsZXRlISBSZWFkeSBmb3IgMjAzMHMgTGF1bmNoLicpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnbWlsZXN0b25lJyk7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0TGF1bmNoV2luZG93KHdpbmRvd0lkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB3aW4gPSBMQVVOQ0hfV0lORE9XUy5maW5kKCh3KSA9PiB3LmlkID09PSB3aW5kb3dJZCk7XG4gICAgaWYgKCF3aW4pIHJldHVybjtcbiAgICB0aGlzLnNlbGVjdGVkV2luZG93SWQgPSB3aW4uaWQ7XG4gICAgdGhpcy55ZWFyID0gd2luLnllYXI7XG4gICAgdGhpcy5zdGFydFllYXIgPSB3aW4ueWVhcjtcbiAgICB0aGlzLnJ0Z0Jhc2VXYXR0cyA9IHdpbi5zdGFydGluZ1J0Z1dhdHRzO1xuICAgIHRoaXMucnRnV2F0dHMgPSB3aW4uc3RhcnRpbmdSdGdXYXR0cyArIHRoaXMucnRnQm9udXNXYXR0cztcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UG93ZXJBbGxvY2F0aW9uKGtleToga2V5b2YgUG93ZXJBbGxvY2F0aW9uLCB3YXR0czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wb3dlckFsbG9jW2tleV0gPSBNYXRoLm1heCg0MCwgTWF0aC5taW4oMjIwLCBNYXRoLnJvdW5kKHdhdHRzKSkpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3BlZWQobXVsdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKG11bHQgPT09IDApIHtcbiAgICAgIHRoaXMucGF1c2VkQnlVc2VyID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wYXVzZWRCeVVzZXIgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3BlZWRNdWx0aXBsaWVyID0gbXVsdDtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkQnlVc2VyID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZEJ5VXNlciA9IGZhbHNlO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoRmxhZ3NoaXAoKTogdm9pZCB7XG4gICAgY29uc3Qgd2luID0gdGhpcy5nZXRTZWxlY3RlZFdpbmRvdygpO1xuICAgIHRoaXMuZGVsdGFWID0gTWF0aC5tYXgoMjAwLCB0aGlzLmRlbHRhViAtIHdpbi5kZWx0YVZDb3N0KTtcbiAgICB0aGlzLm1pbGVzdG9uZXMubGF1bmNoID0gdHJ1ZTtcbiAgICB0aGlzLnNjb3JlICs9IHdpbi5yZWNvbW1lbmRlZCA/IDIyMCA6IDE1MDtcbiAgICB0aGlzLnRlbGVtZXRyeUdiICs9IDI1O1xuICAgIHRoaXMubGVnUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMucGhhc2UgPSAnY3J1aXNlX2p1cGl0ZXInO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2xhdW5jaCcpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTGlmdG9mZiAoJHt3aW4ueWVhcn0pISBCb3VuZCBmb3IgSnVwaXRlciBHcmF2aXR5IEFzc2lzdC5gKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdjcnVpc2VfZXZlbnRzJyk7XG4gICAgdGhpcy5wZXJzaXN0QmVzdFNjb3JlKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlQ2hvaWNlT3B0aW9uKG9wdGlvbklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ2hvaWNlQ2FyZCkgcmV0dXJuO1xuICAgIGNvbnN0IG9wdDogQ2hvaWNlT3B0aW9uIHwgdW5kZWZpbmVkID0gdGhpcy5hY3RpdmVDaG9pY2VDYXJkLm9wdGlvbnMuZmluZChcbiAgICAgIChvKSA9PiBvLmlkID09PSBvcHRpb25JZFxuICAgICk7XG4gICAgaWYgKCFvcHQpIHJldHVybjtcblxuICAgIGNvbnN0IGZ4ID0gb3B0LmVmZmVjdDtcbiAgICBpZiAoZnguYmF0dGVyeSkgdGhpcy5iYXR0ZXJ5UGN0ID0gTWF0aC5tYXgoOCwgTWF0aC5taW4oMTAwLCB0aGlzLmJhdHRlcnlQY3QgKyBmeC5iYXR0ZXJ5KSk7XG4gICAgaWYgKGZ4LmRlbHRhVikgdGhpcy5kZWx0YVYgPSBNYXRoLm1heCgxMDAsIE1hdGgubWluKHRoaXMuZGVsdGFWTWF4LCB0aGlzLmRlbHRhViArIGZ4LmRlbHRhVikpO1xuICAgIGlmIChmeC5ydGdCb251cykgdGhpcy5ydGdCb251c1dhdHRzICs9IGZ4LnJ0Z0JvbnVzO1xuICAgIGlmIChmeC5oZWFsdGgpIHRoaXMuaGVhbHRoUGN0ID0gTWF0aC5tYXgoMjUsIE1hdGgubWluKDEwMCwgdGhpcy5oZWFsdGhQY3QgKyBmeC5oZWFsdGgpKTtcbiAgICBpZiAoZngudGVsZW1ldHJ5KSB0aGlzLnRlbGVtZXRyeUdiICs9IGZ4LnRlbGVtZXRyeTtcbiAgICBpZiAoZnguc2NvcmUpIHRoaXMuc2NvcmUgKz0gZnguc2NvcmU7XG5cbiAgICB0aGlzLnJlY29tcHV0ZVJ0Z1dhdHRzKCk7XG4gICAgdGhpcy5hY3RpdmVDaG9pY2VDYXJkID0gbnVsbDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdiZWVwJyk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIG9wdC5vdXRjb21lVG9hc3QpO1xuICAgIHRoaXMucGVyc2lzdEJlc3RTY29yZSgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2xpbmdzaG90Q29ycmlkb3IoY29ycmlkb3I6ICdjbG9zZScgfCAnYmFsYW5jZWQnIHwgJ3dpZGUnKTogdm9pZCB7XG4gICAgdGhpcy5zbGluZ3Nob3RDb3JyaWRvciA9IGNvcnJpZG9yO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBleGVjdXRlSnVwaXRlclNsaW5nc2hvdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2p1cGl0ZXJfc2xpbmdzaG90JykgcmV0dXJuO1xuICAgIGNvbnN0IGRpc3RGcm9tU3dlZXRTcG90ID0gTWF0aC5hYnModGhpcy5zbGluZ3Nob3RQaGFzZSAtIDAuNSk7XG4gICAgY29uc3QgcGVyZmVjdCA9IGRpc3RGcm9tU3dlZXRTcG90IDw9IDAuMTY7XG5cbiAgICBsZXQgZHZCb251cyA9IDA7XG4gICAgbGV0IGhlYWx0aERlbHRhID0gMDtcbiAgICBsZXQgc2NvcmVBZGQgPSAyMDA7XG5cbiAgICBpZiAodGhpcy5zbGluZ3Nob3RDb3JyaWRvciA9PT0gJ2Nsb3NlJykge1xuICAgICAgZHZCb251cyA9IHBlcmZlY3QgPyAxNjAgOiA5MDtcbiAgICAgIGhlYWx0aERlbHRhID0gcGVyZmVjdCA/IC0yIDogLTg7XG4gICAgICBzY29yZUFkZCA9IHBlcmZlY3QgPyAzNDAgOiAyMjA7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNsaW5nc2hvdENvcnJpZG9yID09PSAnYmFsYW5jZWQnKSB7XG4gICAgICBkdkJvbnVzID0gcGVyZmVjdCA/IDExMCA6IDYwO1xuICAgICAgaGVhbHRoRGVsdGEgPSAwO1xuICAgICAgc2NvcmVBZGQgPSBwZXJmZWN0ID8gMjkwIDogMjAwO1xuICAgIH0gZWxzZSB7XG4gICAgICBkdkJvbnVzID0gNDA7XG4gICAgICBoZWFsdGhEZWx0YSA9IDI7XG4gICAgICBzY29yZUFkZCA9IDE3NTtcbiAgICB9XG5cbiAgICB0aGlzLmRlbHRhViA9IE1hdGgubWluKHRoaXMuZGVsdGFWTWF4LCB0aGlzLmRlbHRhViArIGR2Qm9udXMpO1xuICAgIHRoaXMuaGVhbHRoUGN0ID0gTWF0aC5tYXgoMzAsIE1hdGgubWluKDEwMCwgdGhpcy5oZWFsdGhQY3QgKyBoZWFsdGhEZWx0YSkpO1xuICAgIHRoaXMudGVsZW1ldHJ5R2IgKz0gcGVyZmVjdCA/IDY1IDogNDA7XG4gICAgdGhpcy5zY29yZSArPSBzY29yZUFkZDtcbiAgICB0aGlzLm1pbGVzdG9uZXMuanVwaXRlciA9IHRydWU7XG4gICAgdGhpcy5sZWdQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5waGFzZSA9ICdjcnVpc2VfdXJhbnVzJztcblxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NsaW5nc2hvdCcpO1xuICAgIHRoaXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICBwZXJmZWN0XG4gICAgICAgID8gYFByZWNpc2lvbiBKdXBpdGVyIFNsaW5nc2hvdCEgKyR7ZHZCb251c30gbS9zIHNhdmVkLCBoZWFkaW5nIHRvIFVyYW51cyFgXG4gICAgICAgIDogYEp1cGl0ZXIgR3Jhdml0eSBBc3Npc3QgY29tcGxldGUgKCske2R2Qm9udXN9IG0vcyBzYXZlZCkhYFxuICAgICk7XG4gICAgdGhpcy5wZXJzaXN0QmVzdFNjb3JlKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZWxlYXNlQXRtb3NwaGVyaWNQcm9iZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3VyYW51c19wcm9iZScgfHwgdGhpcy5wcm9iZURlcGxveWVkKSByZXR1cm47XG4gICAgdGhpcy5wcm9iZURlcGxveWVkID0gdHJ1ZTtcbiAgICB0aGlzLnByb2JlUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMucHJvYmVEYXRhUGN0ID0gMDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdwcm9iZScpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQXRtb3NwaGVyaWMgUHJvYmUgcmVsZWFzZWQhIEtlZXAgb3JiaXRlciByZWxheSBsb2NrZWQhJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBwcm9jZWVkVG9Nb29uVG91cigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3VyYW51c19wcm9iZScgfHwgIXRoaXMucHJvYmVGaW5pc2hlZCkgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAndXJhbnVzX21vb25zJztcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdpY3lfbW9vbnMnKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdiZWVwJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1vb25GbHlieShtb29uOiAnbWlyYW5kYScgfCAnYXJpZWwnLCBhbHRpdHVkZTogJ2xvdycgfCAnc3RhbmRhcmQnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICd1cmFudXNfbW9vbnMnIHx8IHRoaXMuYWN0aXZlTW9vbkZseWJ5ICE9PSAnbm9uZScpIHJldHVybjtcbiAgICBpZiAobW9vbiA9PT0gJ21pcmFuZGEnICYmIHRoaXMubWlyYW5kYURvbmUpIHJldHVybjtcbiAgICBpZiAobW9vbiA9PT0gJ2FyaWVsJyAmJiB0aGlzLmFyaWVsRG9uZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgZHZDb3N0ID0gYWx0aXR1ZGUgPT09ICdsb3cnID8gMTQwIDogODA7XG4gICAgY29uc3QgYmF0Q29zdCA9IGFsdGl0dWRlID09PSAnbG93JyA/IDE2IDogOTtcbiAgICB0aGlzLmRlbHRhViA9IE1hdGgubWF4KDQwLCB0aGlzLmRlbHRhViAtIGR2Q29zdCk7XG4gICAgdGhpcy5iYXR0ZXJ5UGN0ID0gTWF0aC5tYXgoMTAsIHRoaXMuYmF0dGVyeVBjdCAtIGJhdENvc3QpO1xuICAgIHRoaXMuYWN0aXZlTW9vbkZseWJ5ID0gbW9vbjtcbiAgICB0aGlzLm1vb25GbHlieVByb2dyZXNzID0gMDtcbiAgICB0aGlzLm1vb25GbHlieUJvbnVzID0gYWx0aXR1ZGUgPT09ICdsb3cnID8gMTYwIDogMTA1O1xuXG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2xpbmdzaG90Jyk7XG4gICAgdGhpcy5lbWl0KFxuICAgICAgJ3RvYXN0JyxcbiAgICAgIGBFeGVjdXRpbmcgJHthbHRpdHVkZSA9PT0gJ2xvdycgPyAnTG93LUFsdGl0dWRlJyA6ICdTdGFuZGFyZCd9ICR7XG4gICAgICAgIG1vb24gPT09ICdtaXJhbmRhJyA/ICdNaXJhbmRhJyA6ICdBcmllbCdcbiAgICAgIH0gRmx5YnkhYFxuICAgICk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVG9QaGFzZSh0YXJnZXRQaGFzZTogQ2FtcGFpZ25QaGFzZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubW9kZSA9ICdjYW1wYWlnbic7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZUNob2ljZUNhcmQgPSBudWxsO1xuICAgIHRoaXMucGhhc2UgPSB0YXJnZXRQaGFzZTtcbiAgICBpZiAodGFyZ2V0UGhhc2UgPT09ICdjcnVpc2VfanVwaXRlcicpIHtcbiAgICAgIHRoaXMubWlsZXN0b25lcy5sYXVuY2ggPSB0cnVlO1xuICAgICAgdGhpcy55ZWFyID0gMjAzMi44O1xuICAgICAgdGhpcy5sZWdQcm9ncmVzcyA9IDAuNDU7XG4gICAgfSBlbHNlIGlmICh0YXJnZXRQaGFzZSA9PT0gJ2p1cGl0ZXJfc2xpbmdzaG90Jykge1xuICAgICAgdGhpcy5taWxlc3RvbmVzLmxhdW5jaCA9IHRydWU7XG4gICAgICB0aGlzLnllYXIgPSAyMDM1LjE7XG4gICAgICB0aGlzLmxlZ1Byb2dyZXNzID0gMTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldFBoYXNlID09PSAnY3J1aXNlX3VyYW51cycpIHtcbiAgICAgIHRoaXMubWlsZXN0b25lcy5sYXVuY2ggPSB0cnVlO1xuICAgICAgdGhpcy5taWxlc3RvbmVzLmp1cGl0ZXIgPSB0cnVlO1xuICAgICAgdGhpcy55ZWFyID0gMjAzOS4yO1xuICAgICAgdGhpcy5sZWdQcm9ncmVzcyA9IDAuNTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldFBoYXNlID09PSAndXJhbnVzX3Byb2JlJykge1xuICAgICAgdGhpcy5taWxlc3RvbmVzLmxhdW5jaCA9IHRydWU7XG4gICAgICB0aGlzLm1pbGVzdG9uZXMuanVwaXRlciA9IHRydWU7XG4gICAgICB0aGlzLm1pbGVzdG9uZXMudXJhbnVzID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ3JhcGhzVW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy50ZWxlbWV0cnlHYiA9IE1hdGgubWF4KHRoaXMudGVsZW1ldHJ5R2IsIDIyMCk7XG4gICAgICB0aGlzLnllYXIgPSAyMDQzLjY7XG4gICAgfSBlbHNlIGlmICh0YXJnZXRQaGFzZSA9PT0gJ3VyYW51c19tb29ucycpIHtcbiAgICAgIHRoaXMubWlsZXN0b25lcy5sYXVuY2ggPSB0cnVlO1xuICAgICAgdGhpcy5taWxlc3RvbmVzLmp1cGl0ZXIgPSB0cnVlO1xuICAgICAgdGhpcy5taWxlc3RvbmVzLnVyYW51cyA9IHRydWU7XG4gICAgICB0aGlzLm1pbGVzdG9uZXMucHJvYmUgPSB0cnVlO1xuICAgICAgdGhpcy5ncmFwaHNVbmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnByb2JlRmluaXNoZWQgPSB0cnVlO1xuICAgICAgdGhpcy5wcm9iZURhdGFQY3QgPSA5NDtcbiAgICAgIHRoaXMudGVsZW1ldHJ5R2IgPSBNYXRoLm1heCh0aGlzLnRlbGVtZXRyeUdiLCAzODApO1xuICAgICAgdGhpcy55ZWFyID0gMjA0NC4xO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0UGhhc2UgPT09ICdtaXNzaW9uX2NvbXBsZXRlJykge1xuICAgICAgdGhpcy5taWxlc3RvbmVzID0geyBsYXVuY2g6IHRydWUsIGp1cGl0ZXI6IHRydWUsIHVyYW51czogdHJ1ZSwgcHJvYmU6IHRydWUsIG1vb25zOiB0cnVlIH07XG4gICAgICB0aGlzLmdyYXBoc1VubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMudGVsZW1ldHJ5R2IgPSBNYXRoLm1heCh0aGlzLnRlbGVtZXRyeUdiLCA2NDApO1xuICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KHRoaXMuc2NvcmUsIDE0ODApO1xuICAgICAgdGhpcy55ZWFyID0gMjA0NC41O1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZVJ0Z1dhdHRzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlUnRnV2F0dHMoKTogdm9pZCB7XG4gICAgY29uc3QgZWxhcHNlZFllYXJzID0gTWF0aC5tYXgoMCwgdGhpcy55ZWFyIC0gdGhpcy5zdGFydFllYXIpO1xuICAgIC8vIFJlYWxpc3RpYyBQbHV0b25pdW0tMjM4IGRlY2F5IHNjYWxlZCBmb3IgdGFuZ2libGUgMTMteWVhciBnYW1lcGxheSAofjQyMFcgLT4gfjM0NVcpXG4gICAgY29uc3QgZGVjYXlGYWN0b3IgPSBNYXRoLnBvdygwLjUsIGVsYXBzZWRZZWFycyAvIDQ2KTtcbiAgICB0aGlzLnJ0Z1dhdHRzID0gTWF0aC5tYXgoMjYwLCB0aGlzLnJ0Z0Jhc2VXYXR0cyAqIGRlY2F5RmFjdG9yICsgdGhpcy5ydGdCb251c1dhdHRzKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigwLjI1LCBkdFNlY29uZHMpKTtcblxuICAgIC8vIEdlbnRsZSBvcmJpdGFsIG1vdGlvbiBldmVuIG9uIHRpdGxlIHNjcmVlblxuICAgIHRoaXMubWlyYW5kYUFuZ2xlICs9IGR0ICogMC40MjtcbiAgICB0aGlzLmFyaWVsQW5nbGUgKz0gZHQgKiAwLjI0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIFB1enpsZSBtb2RlIHRlc3RpbmcgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3B1enpsZScpIHtcbiAgICAgIGlmICh0aGlzLnB1enpsZVJlc3VsdCA9PT0gJ3Rlc3RpbmcnKSB7XG4gICAgICAgIHRoaXMucHV6emxlVGVzdFByb2dyZXNzICs9IGR0ICogMC42NTtcbiAgICAgICAgaWYgKHRoaXMucHV6emxlVGVzdFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICB0aGlzLnB1enpsZVRlc3RQcm9ncmVzcyA9IDE7XG4gICAgICAgICAgY29uc3QgcCA9IHRoaXMuZ2V0QWN0aXZlUHV6emxlKCk7XG4gICAgICAgICAgY29uc3Qgb2tBID0gTWF0aC5hYnModGhpcy5wdXp6bGVQYXJhbUEgLSBwLnRhcmdldEEpIDw9IHAudG9sQTtcbiAgICAgICAgICBjb25zdCBva0IgPSBNYXRoLmFicyh0aGlzLnB1enpsZVBhcmFtQiAtIHAudGFyZ2V0QikgPD0gcC50b2xCO1xuICAgICAgICAgIGlmIChva0EgJiYgb2tCKSB7XG4gICAgICAgICAgICB0aGlzLnB1enpsZVJlc3VsdCA9ICdzdWNjZXNzJztcbiAgICAgICAgICAgIGlmICghdGhpcy5jb21wbGV0ZWRQdXp6bGVzLmhhcyhwLmlkKSkge1xuICAgICAgICAgICAgICB0aGlzLmNvbXBsZXRlZFB1enpsZXMuYWRkKHAuaWQpO1xuICAgICAgICAgICAgICB0aGlzLnRlbGVtZXRyeUdiICs9IDQ1O1xuICAgICAgICAgICAgICB0aGlzLnNjb3JlICs9IDE4MDtcbiAgICAgICAgICAgICAgdGhpcy5wZXJzaXN0QmVzdFNjb3JlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdtaWxlc3RvbmUnKTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtwLnRpdGxlfSBTb2x2ZWQhICs0NSBHYiBUZWxlbWV0cnlgKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5wdXp6bGVSZXN1bHQgPSAnbWlzcyc7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdUcmFqZWN0b3J5IG1pc3NlZCB0aGUgdGFyZ2V0IGdhdGUgXHUyMDE0IGFkanVzdCBzbGlkZXJzIGFuZCByZXRyeSEnKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBhdXNlIHNpbXVsYXRpb24gd2hlbiBhbiBlZHVjYXRpb25hbCBwb3B1cCBvciBjaG9pY2UgY2FyZCBpcyBvcGVuXG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdCB8fCB0aGlzLmFjdGl2ZUNob2ljZUNhcmQpIHJldHVybjtcblxuICAgIC8vIFNsaW5nc2hvdCBvc2NpbGxhdGluZyBhbGlnbm1lbnQgaW5kaWNhdG9yXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdqdXBpdGVyX3NsaW5nc2hvdCcpIHtcbiAgICAgIHRoaXMuc2xpbmdzaG90UGhhc2UgKz0gZHQgKiAwLjQ2ICogdGhpcy5zbGluZ3Nob3REaXI7XG4gICAgICBpZiAodGhpcy5zbGluZ3Nob3RQaGFzZSA+PSAxKSB7XG4gICAgICAgIHRoaXMuc2xpbmdzaG90UGhhc2UgPSAxO1xuICAgICAgICB0aGlzLnNsaW5nc2hvdERpciA9IC0xO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNsaW5nc2hvdFBoYXNlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zbGluZ3Nob3RQaGFzZSA9IDA7XG4gICAgICAgIHRoaXMuc2xpbmdzaG90RGlyID0gMTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVXJhbnVzIGxvY2FsIHZpZXc6IG9yYml0ZXIgb3JiaXRzIFVyYW51cyBjb250aW51b3VzbHlcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3VyYW51c19wcm9iZScgfHwgdGhpcy5waGFzZSA9PT0gJ3VyYW51c19tb29ucycpIHtcbiAgICAgIHRoaXMub3JiaXRlckFuZ2xlICs9IGR0ICogMC41ODtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndXJhbnVzX3Byb2JlJyAmJiB0aGlzLnByb2JlRGVwbG95ZWQgJiYgIXRoaXMucHJvYmVGaW5pc2hlZCkge1xuICAgICAgICB0aGlzLnByb2JlUHJvZ3Jlc3MgKz0gZHQgKiAwLjIyO1xuICAgICAgICBjb25zdCBhbGlnbmVkID0gdGhpcy5pc1JlbGF5QWxpZ25lZCgpO1xuICAgICAgICBjb25zdCBkYXRhUmF0ZSA9IGFsaWduZWQgPyAyNiA6IDk7XG4gICAgICAgIHRoaXMucHJvYmVEYXRhUGN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLnByb2JlRGF0YVBjdCArIGR0ICogZGF0YVJhdGUpO1xuICAgICAgICB0aGlzLnRlbGVtZXRyeUdiICs9IGR0ICogKGFsaWduZWQgPyAzNCA6IDExKTtcbiAgICAgICAgaWYgKHRoaXMucHJvYmVQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5wcm9iZVByb2dyZXNzID0gMTtcbiAgICAgICAgICB0aGlzLnByb2JlRmluaXNoZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMubWlsZXN0b25lcy5wcm9iZSA9IHRydWU7XG4gICAgICAgICAgY29uc3QgYm9udXNTY29yZSA9IE1hdGgucm91bmQodGhpcy5wcm9iZURhdGFQY3QgKiAzLjIpO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXNTY29yZTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdtaWxlc3RvbmUnKTtcbiAgICAgICAgICB0aGlzLmVtaXQoXG4gICAgICAgICAgICAndG9hc3QnLFxuICAgICAgICAgICAgYFByb2JlIGRlc2NlbnQgY29tcGxldGUhICR7TWF0aC5yb3VuZCh0aGlzLnByb2JlRGF0YVBjdCl9JSBhdG1vc3BoZXJpYyBkYXRhIHJlbGF5ZWQhYFxuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy5wZXJzaXN0QmVzdFNjb3JlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd1cmFudXNfbW9vbnMnICYmIHRoaXMuYWN0aXZlTW9vbkZseWJ5ICE9PSAnbm9uZScpIHtcbiAgICAgICAgdGhpcy5tb29uRmx5YnlQcm9ncmVzcyArPSBkdCAqIDAuMzQ7XG4gICAgICAgIGlmICh0aGlzLm1vb25GbHlieVByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICBjb25zdCBtb29uID0gdGhpcy5hY3RpdmVNb29uRmx5Ynk7XG4gICAgICAgICAgdGhpcy5hY3RpdmVNb29uRmx5YnkgPSAnbm9uZSc7XG4gICAgICAgICAgdGhpcy5tb29uRmx5YnlQcm9ncmVzcyA9IDA7XG4gICAgICAgICAgaWYgKG1vb24gPT09ICdtaXJhbmRhJykgdGhpcy5taXJhbmRhRG9uZSA9IHRydWU7XG4gICAgICAgICAgaWYgKG1vb24gPT09ICdhcmllbCcpIHRoaXMuYXJpZWxEb25lID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnRlbGVtZXRyeUdiICs9IHRoaXMubW9vbkZseWJ5Qm9udXM7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSB0aGlzLm1vb25GbHlieUJvbnVzICogMjtcbiAgICAgICAgICB0aGlzLnllYXIgKz0gMC4yO1xuICAgICAgICAgIHRoaXMucmVjb21wdXRlUnRnV2F0dHMoKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdtaWxlc3RvbmUnKTtcbiAgICAgICAgICB0aGlzLmVtaXQoXG4gICAgICAgICAgICAndG9hc3QnLFxuICAgICAgICAgICAgYCR7bW9vbiA9PT0gJ21pcmFuZGEnID8gJ01pcmFuZGEnIDogJ0FyaWVsJ30gZmx5YnkgY29tcGxldGUhICske3RoaXMubW9vbkZseWJ5Qm9udXN9IEdiIHNjaWVuY2UhYFxuICAgICAgICAgICk7XG5cbiAgICAgICAgICBpZiAodGhpcy5taXJhbmRhRG9uZSAmJiB0aGlzLmFyaWVsRG9uZSkge1xuICAgICAgICAgICAgdGhpcy5taWxlc3RvbmVzLm1vb25zID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMucGhhc2UgPSAnbWlzc2lvbl9jb21wbGV0ZSc7XG4gICAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy5iYXR0ZXJ5UGN0ICogMiArIHRoaXMuaGVhbHRoUGN0ICogMyk7XG4gICAgICAgICAgICB0aGlzLnBlcnNpc3RCZXN0U2NvcmUoKTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ21pbGVzdG9uZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDcnVpc2UgcGhhc2VzXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdjcnVpc2VfanVwaXRlcicgfHwgdGhpcy5waGFzZSA9PT0gJ2NydWlzZV91cmFudXMnKSB7XG4gICAgICBpZiAodGhpcy5wYXVzZWRCeVVzZXIpIHJldHVybjtcbiAgICAgIGNvbnN0IHdpbiA9IHRoaXMuZ2V0U2VsZWN0ZWRXaW5kb3coKTtcbiAgICAgIGNvbnN0IGxlZ0R1cmF0aW9uU2ltU2VjID0gdGhpcy5waGFzZSA9PT0gJ2NydWlzZV9qdXBpdGVyJyA/IDExLjUgOiAxNS4wO1xuICAgICAgY29uc3QgbGVnWWVhcnMgPVxuICAgICAgICB0aGlzLnBoYXNlID09PSAnY3J1aXNlX2p1cGl0ZXInID8gd2luLnRyYXZlbFllYXJzICogMC4zMiA6IHdpbi50cmF2ZWxZZWFycyAqIDAuNjg7XG5cbiAgICAgIGNvbnN0IHN0ZXBQcm9nID0gKGR0ICogdGhpcy5zcGVlZE11bHRpcGxpZXIpIC8gbGVnRHVyYXRpb25TaW1TZWM7XG4gICAgICB0aGlzLmxlZ1Byb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5sZWdQcm9ncmVzcyArIHN0ZXBQcm9nKTtcbiAgICAgIHRoaXMueWVhciArPSBzdGVwUHJvZyAqIGxlZ1llYXJzO1xuICAgICAgdGhpcy5yZWNvbXB1dGVSdGdXYXR0cygpO1xuXG4gICAgICAvLyBCYXR0ZXJ5IGNoYXJnZS9kaXNjaGFyZ2UgZnJvbSBSVEcgcG93ZXIgYnVkZ2V0XG4gICAgICBjb25zdCBuZXRXID0gdGhpcy5nZXROZXRQb3dlcldhdHRzKCk7XG4gICAgICB0aGlzLmJhdHRlcnlQY3QgPSBNYXRoLm1heChcbiAgICAgICAgNSxcbiAgICAgICAgTWF0aC5taW4oMTAwLCB0aGlzLmJhdHRlcnlQY3QgKyAobmV0VyAqIDAuMDQ1KSAqIGR0ICogdGhpcy5zcGVlZE11bHRpcGxpZXIpXG4gICAgICApO1xuICAgICAgLy8gU2NpZW5jZSBhbGxvY2F0aW9uIGdlbmVyYXRlcyBwYXNzaXZlIGNydWlzZSB0ZWxlbWV0cnkgaWYgYmF0dGVyeSA+IDEyJVxuICAgICAgaWYgKHRoaXMuYmF0dGVyeVBjdCA+IDEyKSB7XG4gICAgICAgIHRoaXMudGVsZW1ldHJ5R2IgKz0gKHRoaXMucG93ZXJBbGxvYy5zY2llbmNlIC8gMTAwKSAqIDIuMiAqIGR0ICogdGhpcy5zcGVlZE11bHRpcGxpZXI7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhlYWx0aFBjdCA9IE1hdGgubWF4KDI1LCB0aGlzLmhlYWx0aFBjdCAtIDIuMiAqIGR0ICogdGhpcy5zcGVlZE11bHRpcGxpZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBjcnVpc2UgY2hvaWNlIGNhcmRzXG4gICAgICBjb25zdCBsZWdLZXkgPSB0aGlzLnBoYXNlID09PSAnY3J1aXNlX2p1cGl0ZXInID8gJ2p1cGl0ZXInIDogJ3VyYW51cyc7XG4gICAgICBmb3IgKGNvbnN0IGNhcmQgb2YgQ1JVSVNFX0VWRU5UX0NBUkRTKSB7XG4gICAgICAgIGlmIChcbiAgICAgICAgICBjYXJkLmxlZyA9PT0gbGVnS2V5ICYmXG4gICAgICAgICAgIXRoaXMudHJpZ2dlcmVkQ2FyZHMuaGFzKGNhcmQuaWQpICYmXG4gICAgICAgICAgdGhpcy5sZWdQcm9ncmVzcyA+PSBjYXJkLnRyaWdnZXJQcm9ncmVzc1xuICAgICAgICApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJlZENhcmRzLmFkZChjYXJkLmlkKTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZUNob2ljZUNhcmQgPSBjYXJkO1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2FsZXJ0Jyk7XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgbGVnIGNvbXBsZXRpb25cbiAgICAgIGlmICh0aGlzLmxlZ1Byb2dyZXNzID49IDEpIHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdjcnVpc2VfanVwaXRlcicpIHtcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ2p1cGl0ZXJfc2xpbmdzaG90JztcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdncmF2aXR5X2Fzc2lzdCcpO1xuICAgICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQXBwcm9hY2hpbmcgSnVwaXRlciEgUHJlcGFyZSBHcmF2aXR5IEFzc2lzdCBTbGluZ3Nob3QuJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5waGFzZSA9ICd1cmFudXNfcHJvYmUnO1xuICAgICAgICAgIHRoaXMubWlsZXN0b25lcy51cmFudXMgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuZ3JhcGhzVW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMudGVsZW1ldHJ5R2IgKz0gMTIwO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMzYwO1xuICAgICAgICAgIHRoaXMucGVyc2lzdEJlc3RTY29yZSgpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ21pbGVzdG9uZScpO1xuICAgICAgICAgIHRoaXMuZW1pdChcbiAgICAgICAgICAgICd0b2FzdCcsXG4gICAgICAgICAgICAnVXJhbnVzIE9yYml0IEFjaGlldmVkISArMTIwIEdiIFRlbGVtZXRyeSBCb29zdCBcdTIwMTQgQXRtb3NwaGVyaWMgR3JhcGhzIFVOTE9DS0VEISdcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2F0bW9zcGhlcmljX3Byb2JlJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQVRNT1NQSEVSSUNfREFUQSxcbiAgRURVQ0FUSU9OQUxfQ09OQ0VQVFMsXG4gIExBVU5DSF9XSU5ET1dTLFxuICBNQU5FVVZFUl9QVVpaTEVTLFxufSBmcm9tICcuLi9kYXRhL21pc3Npb25EYXRhJztcbmltcG9ydCB0eXBlIHsgTWlzc2lvbkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBNaXNzaW9uRW5naW5lIH0gZnJvbSAnLi4vc2ltdWxhdGlvbi9NaXNzaW9uRW5naW5lJztcbmltcG9ydCB0eXBlIHsgTWlzc2lvblNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgZW5naW5lOiBNaXNzaW9uRW5naW5lO1xuICBwcml2YXRlIGF1ZGlvOiBNaXNzaW9uQXVkaW87XG4gIHByaXZhdGUgbGFzdENvbW1hbmRSZW5kZXJLZXkgPSAnJztcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0b3BCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWJhcicpITtcbiAgcHJpdmF0ZSBvYmplY3RpdmVCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JqZWN0aXZlLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBvYmplY3RpdmVUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iamVjdGl2ZS10ZXh0JykhO1xuICBwcml2YXRlIHBhbmVsVGVsZW1ldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLXRlbGVtZXRyeScpITtcbiAgcHJpdmF0ZSBwYW5lbENvbW1hbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtY29tbWFuZCcpITtcbiAgcHJpdmF0ZSBjb21tYW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tbWFuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb21tYW5kQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tbWFuZC1iYWRnZScpITtcbiAgcHJpdmF0ZSBjb21tYW5kQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21tYW5kLWJvZHknKSE7XG5cbiAgcHJpdmF0ZSBtb2RhbENvbmNlcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29uY2VwdCcpITtcbiAgcHJpdmF0ZSBtb2RhbENob2ljZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jaG9pY2UnKSE7XG4gIHByaXZhdGUgbW9kYWxHcmFwaHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZ3JhcGhzJykhO1xuICBwcml2YXRlIG1vZGFsR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZ2xvc3NhcnknKSE7XG4gIHByaXZhdGUgbW9kYWxSZXBvcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmVwb3J0JykhO1xuICBwcml2YXRlIHRvYXN0Q29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWNvbnRhaW5lcicpITtcblxuICBjb25zdHJ1Y3RvcihlbmdpbmU6IE1pc3Npb25FbmdpbmUsIGF1ZGlvOiBNaXNzaW9uQXVkaW8pIHtcbiAgICB0aGlzLmVuZ2luZSA9IGVuZ2luZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5iaW5kU3RhdGljQnV0dG9ucygpO1xuICAgIHRoaXMuYnVpbGRHbG9zc2FyeSgpO1xuXG4gICAgdGhpcy5lbmdpbmUub24oJ3N0YXRlJywgKHNuYXA6IE1pc3Npb25TbmFwc2hvdCkgPT4gdGhpcy5yZW5kZXIoc25hcCkpO1xuICAgIHRoaXMuZW5naW5lLm9uKCdzZngnLCAobmFtZTogUGFyYW1ldGVyczxNaXNzaW9uQXVkaW9bJ3BsYXknXT5bMF0pID0+IHRoaXMuYXVkaW8ucGxheShuYW1lKSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ3RvYXN0JywgKG1zZzogc3RyaW5nKSA9PiB0aGlzLnNob3dUb2FzdChtc2cpKTtcblxuICAgIHRoaXMucmVuZGVyKHRoaXMuZW5naW5lLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljQnV0dG9ucygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LW1pc3Npb24nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmVuZ2luZS5zdGFydE5ld0NhbXBhaWduKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3Blbi1sYWInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmVuZ2luZS5vcGVuTWFuZXV2ZXJMYWIoMCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taHVkLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm1vZGFsR2xvc3NhcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNNb2RhbE9wZW5TdGF0ZSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1odWQtZ3JhcGhzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR3JhcGhzKHRoaXMuZW5naW5lLmdldFNuYXBzaG90KCkpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ncmFwaHMtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm1vZGFsR3JhcGhzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxPcGVuU3RhdGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taHVkLWxhYicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLmVuZ2luZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgaWYgKHNuYXAubW9kZSA9PT0gJ3B1enpsZScpIHtcbiAgICAgICAgdGhpcy5lbmdpbmUucmV0dXJuVG9DYW1wYWlnbigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbmdpbmUub3Blbk1hbmV1dmVyTGFiKHNuYXAuYWN0aXZlUHV6emxlSW5kZXgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1odWQtbXV0ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBjb25zdCBpY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtaWNvbicpITtcbiAgICAgIGljb24udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdTI3MTUnIDogJ1x1MjY2QSc7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuZ2luZS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtdGVsZW1ldHJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wYW5lbFRlbGVtZXRyeS5jbGFzc0xpc3QudG9nZ2xlKCdjb2xsYXBzZWQnKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9nZ2xlLXRlbGVtZXRyeScpITtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHRoaXMucGFuZWxUZWxlbWV0cnkuY2xhc3NMaXN0LmNvbnRhaW5zKCdjb2xsYXBzZWQnKSA/ICdTSE9XJyA6ICdISURFJztcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwb3J0LWdyYXBocycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkdyYXBocyh0aGlzLmVuZ2luZS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwb3J0LWxhYicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubW9kYWxSZXBvcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVuZ2luZS5vcGVuTWFuZXV2ZXJMYWIoMCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcG9ydC1yZXN0YXJ0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5tb2RhbFJlcG9ydC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0TmV3Q2FtcGFpZ24oZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5saW5lIFwiP1wiIGhlbHAgYmFkZ2VzIG9uIHRlbGVtZXRyeSBtZXRlcnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRlcm0taGVscCcpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBjb25jZXB0SWQgPSBidG4uZGF0YXNldC5jb25jZXB0O1xuICAgICAgICBpZiAoY29uY2VwdElkKSB0aGlzLmVuZ2luZS50cmlnZ2VyQ29uY2VwdChjb25jZXB0SWQsIHRydWUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLmVuZ2luZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zdGFydE5ld0NhbXBhaWduKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5jb2RlID09PSAnQXJyb3dSaWdodCcgfHwgZS5jb2RlID09PSAnS2V5RCcpIHtcbiAgICAgICAgaWYgKHNuYXAucGhhc2UgPT09ICd0dXRvcmlhbF93aW5kb3cnIHx8IHNuYXAucGhhc2UgPT09ICdsYXVuY2hfcGxhbm5pbmcnKSB7XG4gICAgICAgICAgdGhpcy5lbmdpbmUuY3ljbGVMYXVuY2hXaW5kb3coMSk7XG4gICAgICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ2NydWlzZV9qdXBpdGVyJyB8fCBzbmFwLnBoYXNlID09PSAnY3J1aXNlX3VyYW51cycpIHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zZXRTcGVlZCgyKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGUuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgIGlmIChzbmFwLnBoYXNlID09PSAndHV0b3JpYWxfd2luZG93JyB8fCBzbmFwLnBoYXNlID09PSAnbGF1bmNoX3BsYW5uaW5nJykge1xuICAgICAgICAgIHRoaXMuZW5naW5lLmN5Y2xlTGF1bmNoV2luZG93KC0xKTtcbiAgICAgICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAnY3J1aXNlX2p1cGl0ZXInIHx8IHNuYXAucGhhc2UgPT09ICdjcnVpc2VfdXJhbnVzJykge1xuICAgICAgICAgIHRoaXMuZW5naW5lLnNldFNwZWVkKDEpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQ/LnRhZ05hbWUgIT09ICdCVVRUT04nKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZW5naW5lLnRyaWdnZXJQcmltYXJ5QWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY01vZGFsT3BlblN0YXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gICAgY29uc3QgYW55T3BlbiA9XG4gICAgICAhdGhpcy5tb2RhbENvbmNlcHQuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMubW9kYWxDaG9pY2UuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMubW9kYWxHcmFwaHMuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMubW9kYWxHbG9zc2FyeS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5tb2RhbFJlcG9ydC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICAgIHVpTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnbW9kYWwtb3BlbicsIGFueU9wZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGVsLmNsYXNzTmFtZSA9ICd0b2FzdCc7XG4gICAgZWwudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5hcHBlbmRDaGlsZChlbCk7XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gZWwucmVtb3ZlKCksIDM0MDApO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEdsb3NzYXJ5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsT3BlblN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgY29uc3QgbGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICAgIGxpc3QuaW5uZXJIVE1MID0gT2JqZWN0LnZhbHVlcyhFRFVDQVRJT05BTF9DT05DRVBUUylcbiAgICAgIC5tYXAoXG4gICAgICAgIChjKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2MudGVybX08L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Yy5wbGFpbkV4cGxhbmF0aW9ufTwvcD5cbiAgICAgICAgPC9kaXY+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR3JhcGhzKHNuYXA6IE1pc3Npb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXR1c05vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhcGhzLXN0YXR1cy1ub3RlJykhO1xuICAgIGNvbnN0IGdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhcGhzLWdyaWQnKSE7XG5cbiAgICBpZiAoIXNuYXAuZ3JhcGhzVW5sb2NrZWQpIHtcbiAgICAgIHN0YXR1c05vdGUudGV4dENvbnRlbnQgPVxuICAgICAgICAnTG9ja2VkIHVudGlsIFVyYW51cyBPcmJpdCBBcnJpdmFsISBSZWFjaCBVcmFudXMgaW4gdGhlIDEzLXllYXIgY2FtcGFpZ24gdG8gcmVjZWl2ZSBhIE1pc3Npb24gVGVsZW1ldHJ5IEJvb3N0IGFuZCB1bmxvY2sgbGl2ZSBhdG1vc3BoZXJpYyBncmFwaHMuJztcbiAgICAgIGdyaWQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhcGgtYm94XCI+XG4gICAgICAgICAgPGgzPlRlbXBlcmF0dXJlIHZzLiBBbHRpdHVkZTwvaDM+XG4gICAgICAgICAgPHAgY2xhc3M9XCJncmFwaC1jYXB0aW9uXCI+QXdhaXRpbmcgVXJhbnVzIEFycml2YWwgdGVsZW1ldHJ5Li4uPC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdyYXBoLWJveFwiPlxuICAgICAgICAgIDxoMz5NZXRoYW5lICZhbXA7IEljZS1HaWFudCBHYXMgTWl4PC9oMz5cbiAgICAgICAgICA8cCBjbGFzcz1cImdyYXBoLWNhcHRpb25cIj5Bd2FpdGluZyBVcmFudXMgQXJyaXZhbCB0ZWxlbWV0cnkuLi48L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ3JhcGgtYm94XCI+XG4gICAgICAgICAgPGgzPlN1cGVyc29uaWMgWm9uYWwgV2luZHM8L2gzPlxuICAgICAgICAgIDxwIGNsYXNzPVwiZ3JhcGgtY2FwdGlvblwiPkF3YWl0aW5nIFVyYW51cyBBcnJpdmFsIHRlbGVtZXRyeS4uLjwvcD5cbiAgICAgICAgPC9kaXY+YDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcHJvYmVEZXRhaWwgPSBzbmFwLnByb2JlRmluaXNoZWRcbiAgICAgICAgPyBgRW5oYW5jZWQgd2l0aCAke3NuYXAucHJvYmVEYXRhUGN0fSUgZGlyZWN0IEF0bW9zcGhlcmljIEVudHJ5IFByb2JlIGRlc2NlbnQgZGF0YSFgXG4gICAgICAgIDogJ1VubG9ja2VkIHZpYSBVcmFudXMgT3JiaXQgQXJyaXZhbCB0ZWxlbWV0cnkgYm9vc3QhIERyb3AgdGhlIEF0bW9zcGhlcmljIFByb2JlIHRvIGVucmljaCBkZWVwLWNsb3VkIGRhdGEuJztcbiAgICAgIHN0YXR1c05vdGUudGV4dENvbnRlbnQgPSBwcm9iZURldGFpbDtcblxuICAgICAgY29uc3QgdGVtcFBvaW50cyA9IEFUTU9TUEhFUklDX0RBVEEudGVtcGVyYXR1cmVQcm9maWxlXG4gICAgICAgIC5tYXAoKHB0LCBpKSA9PiB7XG4gICAgICAgICAgY29uc3QgeCA9IDM0ICsgKHB0LnRlbXBLIC8gMTgwKSAqIDE1MDtcbiAgICAgICAgICBjb25zdCB5ID0gMTggKyBpICogMjQ7XG4gICAgICAgICAgcmV0dXJuIGAke3gudG9GaXhlZCgxKX0sJHt5LnRvRml4ZWQoMSl9YDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJyAnKTtcblxuICAgICAgY29uc3QgY29tcEJhcnMgPSBBVE1PU1BIRVJJQ19EQVRBLmNvbXBvc2l0aW9uXG4gICAgICAgIC5tYXAoXG4gICAgICAgICAgKGMsIGkpID0+IGBcbiAgICAgICAgICA8dGV4dCB4PVwiNFwiIHk9XCIkezI2ICsgaSAqIDQyfVwiIGZpbGw9XCIjY2ZlNGY1XCIgZm9udC1zaXplPVwiMTFcIiBmb250LWZhbWlseT1cIlNwYWNlIE1vbm9cIj4ke2MuZ2FzfSAoJHtjLnBjdH0lKTwvdGV4dD5cbiAgICAgICAgICA8cmVjdCB4PVwiNFwiIHk9XCIkezMyICsgaSAqIDQyfVwiIHdpZHRoPVwiMTkyXCIgaGVpZ2h0PVwiMTJcIiByeD1cIjRcIiBmaWxsPVwiIzBiMWQzNlwiLz5cbiAgICAgICAgICA8cmVjdCB4PVwiNFwiIHk9XCIkezMyICsgaSAqIDQyfVwiIHdpZHRoPVwiJHtNYXRoLm1heCgxMCwgKGMucGN0IC8gMTAwKSAqIDE5MikudG9GaXhlZCgxKX1cIiBoZWlnaHQ9XCIxMlwiIHJ4PVwiNFwiIGZpbGw9XCIke2MuY29sb3J9XCIvPmBcbiAgICAgICAgKVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIGNvbnN0IHdpbmRCYXJzID0gQVRNT1NQSEVSSUNfREFUQS53aW5kU3BlZWRzXG4gICAgICAgIC5tYXAoXG4gICAgICAgICAgKHcsIGkpID0+IGBcbiAgICAgICAgICA8dGV4dCB4PVwiNFwiIHk9XCIkezIyICsgaSAqIDMzfVwiIGZpbGw9XCIjY2ZlNGY1XCIgZm9udC1zaXplPVwiMTAuNVwiIGZvbnQtZmFtaWx5PVwiU3BhY2UgTW9ub1wiPiR7dy5kZXB0aEJhcn08L3RleHQ+XG4gICAgICAgICAgPHJlY3QgeD1cIjYwXCIgeT1cIiR7MTIgKyBpICogMzN9XCIgd2lkdGg9XCI4NFwiIGhlaWdodD1cIjEyXCIgcng9XCI0XCIgZmlsbD1cIiMwYjFkMzZcIi8+XG4gICAgICAgICAgPHJlY3QgeD1cIjYwXCIgeT1cIiR7MTIgKyBpICogMzN9XCIgd2lkdGg9XCIkeygody5rbWggLyA5NTApICogODQpLnRvRml4ZWQoMSl9XCIgaGVpZ2h0PVwiMTJcIiByeD1cIjRcIiBmaWxsPVwiIzAwZTVmZlwiLz5cbiAgICAgICAgICA8dGV4dCB4PVwiMTk2XCIgeT1cIiR7MjIgKyBpICogMzN9XCIgdGV4dC1hbmNob3I9XCJlbmRcIiBmaWxsPVwiI2ZmZDE2NlwiIGZvbnQtc2l6ZT1cIjEwXCIgZm9udC1mYW1pbHk9XCJTcGFjZSBNb25vXCI+JHt3LmttaH0ga20vaDwvdGV4dD5gXG4gICAgICAgIClcbiAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICBncmlkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdyYXBoLWJveFwiPlxuICAgICAgICAgIDxoMz5UZW1wZXJhdHVyZSB2cy4gQWx0aXR1ZGU8L2gzPlxuICAgICAgICAgIDxzdmcgdmlld0JveD1cIjAgMCAyMDAgMTU1XCIgd2lkdGg9XCIxMDAlXCIgaGVpZ2h0PVwiMTU1XCIgYXJpYS1sYWJlbD1cIlVyYW51cyB0ZW1wZXJhdHVyZSBwcm9maWxlXCI+XG4gICAgICAgICAgICA8bGluZSB4MT1cIjI4XCIgeTE9XCIxMFwiIHgyPVwiMjhcIiB5Mj1cIjE0MFwiIHN0cm9rZT1cIiMyNjUwNzdcIiBzdHJva2Utd2lkdGg9XCIxXCIvPlxuICAgICAgICAgICAgPGxpbmUgeDE9XCIyOFwiIHkxPVwiMTQwXCIgeDI9XCIxOTRcIiB5Mj1cIjE0MFwiIHN0cm9rZT1cIiMyNjUwNzdcIiBzdHJva2Utd2lkdGg9XCIxXCIvPlxuICAgICAgICAgICAgPHBvbHlsaW5lIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzAwZTVmZlwiIHN0cm9rZS13aWR0aD1cIjIuNVwiIHBvaW50cz1cIiR7dGVtcFBvaW50c31cIi8+XG4gICAgICAgICAgICAke0FUTU9TUEhFUklDX0RBVEEudGVtcGVyYXR1cmVQcm9maWxlXG4gICAgICAgICAgICAgIC5tYXAoKHB0LCBpKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgeCA9IDM0ICsgKHB0LnRlbXBLIC8gMTgwKSAqIDE1MDtcbiAgICAgICAgICAgICAgICBjb25zdCB5ID0gMTggKyBpICogMjQ7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGA8Y2lyY2xlIGN4PVwiJHt4LnRvRml4ZWQoMSl9XCIgY3k9XCIke3kudG9GaXhlZCgxKX1cIiByPVwiMy41XCIgZmlsbD1cIiNmZmQxNjZcIi8+YDtcbiAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICAgICAgPHRleHQgeD1cIjg2XCIgeT1cIjY5XCIgZmlsbD1cIiNmZmQxNjZcIiBmb250LXNpemU9XCI5LjVcIiBmb250LWZhbWlseT1cIlNwYWNlIE1vbm9cIj40OUsgVHJvcG9wYXVzZTwvdGV4dD5cbiAgICAgICAgICAgIDx0ZXh0IHg9XCIzMFwiIHk9XCIxNTJcIiBmaWxsPVwiIzhmYjJjZVwiIGZvbnQtc2l6ZT1cIjkuNVwiIGZvbnQtZmFtaWx5PVwiU3BhY2UgTW9ub1wiPjQwSzwvdGV4dD5cbiAgICAgICAgICAgIDx0ZXh0IHg9XCIxOTRcIiB5PVwiMTUyXCIgdGV4dC1hbmNob3I9XCJlbmRcIiBmaWxsPVwiIzhmYjJjZVwiIGZvbnQtc2l6ZT1cIjkuNVwiIGZvbnQtZmFtaWx5PVwiU3BhY2UgTW9ub1wiPjE3MEs8L3RleHQ+XG4gICAgICAgICAgPC9zdmc+XG4gICAgICAgICAgPHAgY2xhc3M9XCJncmFwaC1jYXB0aW9uXCI+VXJhbnVzIHJlYWNoZXMgNDkgS2VsdmluICgtMjI0XHUwMEIwQykgYXQgaXRzIHRyb3BvcGF1c2VcdTIwMTR0aGUgY29sZGVzdCBwbGFuZXRhcnkgYXRtb3NwaGVyZSBpbiBvdXIgU29sYXIgU3lzdGVtITwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJncmFwaC1ib3hcIj5cbiAgICAgICAgICA8aDM+SWNlLUdpYW50IEdhcyBDb21wb3NpdGlvbjwvaDM+XG4gICAgICAgICAgPHN2ZyB2aWV3Qm94PVwiMCAwIDIwMCAxNTVcIiB3aWR0aD1cIjEwMCVcIiBoZWlnaHQ9XCIxNTVcIiBhcmlhLWxhYmVsPVwiVXJhbnVzIGdhcyBjb21wb3NpdGlvblwiPlxuICAgICAgICAgICAgJHtjb21wQmFyc31cbiAgICAgICAgICA8L3N2Zz5cbiAgICAgICAgICA8cCBjbGFzcz1cImdyYXBoLWNhcHRpb25cIj5NZXRoYW5lIChDSDQpIGFic29yYnMgcmVkIHN1bmxpZ2h0IGFuZCByZWZsZWN0cyBjcmlzcCBjeWFuLWJsdWUgbGlnaHQgYmFjayBpbnRvIHNwYWNlLjwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJncmFwaC1ib3hcIj5cbiAgICAgICAgICA8aDM+U3VwZXJzb25pYyBXaW5kIFNwZWVkczwvaDM+XG4gICAgICAgICAgPHN2ZyB2aWV3Qm94PVwiMCAwIDIwMCAxNTVcIiB3aWR0aD1cIjEwMCVcIiBoZWlnaHQ9XCIxNTVcIiBhcmlhLWxhYmVsPVwiVXJhbnVzIHdpbmQgc3BlZWRzXCI+XG4gICAgICAgICAgICAke3dpbmRCYXJzfVxuICAgICAgICAgIDwvc3ZnPlxuICAgICAgICAgIDxwIGNsYXNzPVwiZ3JhcGgtY2FwdGlvblwiPkpldCBzdHJlYW1zIHdoaXAgYXJvdW5kIFVyYW51cyBhdCBuZWFybHkgOTAwIGttL2hcdTIwMTRmYXN0ZXIgdGhhbiBhIGNvbW1lcmNpYWwgamV0bGluZXIhPC9wPlxuICAgICAgICA8L2Rpdj5gO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxHcmFwaHMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jTW9kYWxPcGVuU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKHNuYXA6IE1pc3Npb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIFRpdGxlIHNjcmVlbiB2cyBnYW1lcGxheSB2aXNpYmlsaXR5XG4gICAgY29uc3Qgb25UaXRsZSA9IHNuYXAuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFvblRpdGxlKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvblRpdGxlKTtcbiAgICB0aGlzLm9iamVjdGl2ZUJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvblRpdGxlKTtcbiAgICB0aGlzLnBhbmVsVGVsZW1ldHJ5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG9uVGl0bGUpO1xuICAgIHRoaXMucGFuZWxDb21tYW5kLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG9uVGl0bGUpO1xuXG4gICAgY29uc3QgYmVzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKSE7XG4gICAgYmVzdEVsLnRleHRDb250ZW50ID1cbiAgICAgIHNuYXAuYmVzdFNjb3JlID4gMCA/IGBCRVNUIE1JU1NJT04gU0NPUkU6ICR7c25hcC5iZXN0U2NvcmV9YCA6ICdCRVNUIE1JU1NJT04gU0NPUkU6IC0tJztcblxuICAgIGlmIChvblRpdGxlKSByZXR1cm47XG5cbiAgICAvLyBUb3AgYmFyIHN0YXRzXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyJykhLnRleHRDb250ZW50ID0gc25hcC55ZWFyLnRvRml4ZWQoMSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZWxlbWV0cnknKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRlbGVtZXRyeUdifSBHYmA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1waGFzZScpIS50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwLm1vZGUgPT09ICdwdXp6bGUnID8gJ01BTkVVVkVSIExBQicgOiB0aGlzLmZvcm1hdFBoYXNlTGFiZWwoc25hcC5waGFzZSk7XG5cbiAgICBjb25zdCBidG5HcmFwaHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWh1ZC1ncmFwaHMnKSE7XG4gICAgYnRuR3JhcGhzLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFzbmFwLmdyYXBoc1VubG9ja2VkKTtcbiAgICBidG5HcmFwaHMuY2xhc3NMaXN0LnRvZ2dsZSgndW5sb2NrZWQtZ2xvdycsIHNuYXAuZ3JhcGhzVW5sb2NrZWQpO1xuXG4gICAgY29uc3QgYnRuTGFiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1odWQtbGFiJykhO1xuICAgIGJ0bkxhYi5pbm5lckhUTUwgPVxuICAgICAgc25hcC5tb2RlID09PSAncHV6emxlJ1xuICAgICAgICA/ICc8c3BhbiBjbGFzcz1cImNoaXAtaWNvblwiPiYjODU5Mjs8L3NwYW4+IENBTVBBSUdOJ1xuICAgICAgICA6ICc8c3BhbiBjbGFzcz1cImNoaXAtaWNvblwiPiYjOTczNzs8L3NwYW4+IExBQic7XG5cbiAgICAvLyBUZWxlbWV0cnkgbWV0ZXJzXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1ydGcnKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLnJ0Z1dhdHRzfSBXYDtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1ydGcnKSBhcyBIVE1MRWxlbWVudCkuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbihcbiAgICAgIDEwMCxcbiAgICAgIChzbmFwLnJ0Z1dhdHRzIC8gc25hcC5ydGdNYXhXYXR0cykgKiAxMDBcbiAgICApLnRvRml4ZWQoMSl9JWA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJhdHRlcnknKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLmJhdHRlcnlQY3R9JWA7XG4gICAgY29uc3QgYmFyQmF0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1iYXR0ZXJ5JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgYmFyQmF0LnN0eWxlLndpZHRoID0gYCR7c25hcC5iYXR0ZXJ5UGN0fSVgO1xuICAgIGJhckJhdC5jbGFzc05hbWUgPSBgbWV0ZXItZmlsbCAke3NuYXAuYmF0dGVyeVBjdCA8IDI1ID8gJ2NvcmFsLWZpbGwnIDogJ2dvbGQtZmlsbCd9YDtcblxuICAgIGNvbnN0IG5ldFcgPSBzbmFwLm5ldFBvd2VyV2F0dHM7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1Yi1iYXR0ZXJ5JykhLnRleHRDb250ZW50ID1cbiAgICAgIG5ldFcgPj0gMFxuICAgICAgICA/IGBOZXQgZmxvdzogKyR7bmV0V30gVyAoQ2hhcmdpbmcpYFxuICAgICAgICA6IGBOZXQgZmxvdzogJHtuZXRXfSBXIChEcmFpbmluZyBiYXR0ZXJ5ISlgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kZWx0YXYnKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLmRlbHRhVi50b0xvY2FsZVN0cmluZygpfSBtL3NgO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWRlbHRhdicpIGFzIEhUTUxFbGVtZW50KS5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKFxuICAgICAgMTAwLFxuICAgICAgKHNuYXAuZGVsdGFWIC8gc25hcC5kZWx0YVZNYXgpICogMTAwXG4gICAgKS50b0ZpeGVkKDEpfSVgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1oZWFsdGgnKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLmhlYWx0aFBjdH0lYDtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1oZWFsdGgnKSBhcyBIVE1MRWxlbWVudCkuc3R5bGUud2lkdGggPSBgJHtzbmFwLmhlYWx0aFBjdH0lYDtcblxuICAgIC8vIE1pbGVzdG9uZXNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXMtbGF1bmNoJykhLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBzbmFwLm1pbGVzdG9uZXMubGF1bmNoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXMtanVwaXRlcicpIS5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgc25hcC5taWxlc3RvbmVzLmp1cGl0ZXIpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtcy11cmFudXMnKSEuY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIHNuYXAubWlsZXN0b25lcy51cmFudXMpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtcy1wcm9iZScpIS5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgc25hcC5taWxlc3RvbmVzLnByb2JlKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXMtbW9vbnMnKSEuY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIHNuYXAubWlsZXN0b25lcy5tb29ucyk7XG5cbiAgICAvLyBPYmplY3RpdmUgYmFubmVyXG4gICAgdGhpcy5vYmplY3RpdmVUZXh0LnRleHRDb250ZW50ID0gdGhpcy5nZXRPYmplY3RpdmVDb3B5KHNuYXApO1xuXG4gICAgLy8gRWR1Y2F0aW9uYWwgQ29uY2VwdCBNb2RhbFxuICAgIGlmIChzbmFwLmFjdGl2ZUNvbmNlcHQpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRhZycpIS50ZXh0Q29udGVudCA9IHNuYXAuYWN0aXZlQ29uY2VwdC50YWc7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpIS50ZXh0Q29udGVudCA9IHNuYXAuYWN0aXZlQ29uY2VwdC50aXRsZTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXBsYWluJykhLnRleHRDb250ZW50ID0gc25hcC5hY3RpdmVDb25jZXB0LnBsYWluRXhwbGFuYXRpb247XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1yZWFsd29ybGQnKSEudGV4dENvbnRlbnQgPSBzbmFwLmFjdGl2ZUNvbmNlcHQucmVhbFdvcmxkTm90ZTtcbiAgICAgIHRoaXMubW9kYWxDb25jZXB0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsQ29uY2VwdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBDcnVpc2UgQ2hvaWNlIENhcmQgTW9kYWxcbiAgICBpZiAoc25hcC5hY3RpdmVDaG9pY2VDYXJkKSB7XG4gICAgICB0aGlzLnJlbmRlckNob2ljZU1vZGFsKHNuYXApO1xuICAgICAgdGhpcy5tb2RhbENob2ljZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbENob2ljZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBNaXNzaW9uIENvbXBsZXRlIFJlcG9ydCBNb2RhbFxuICAgIGlmIChzbmFwLnBoYXNlID09PSAnbWlzc2lvbl9jb21wbGV0ZScgJiYgc25hcC5tb2RlID09PSAnY2FtcGFpZ24nKSB7XG4gICAgICB0aGlzLnJlbmRlclJlcG9ydE1vZGFsKHNuYXApO1xuICAgICAgdGhpcy5tb2RhbFJlcG9ydC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbFJlcG9ydC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBDb21tYW5kIFBhbmVsIChyZWJ1aWxkIG9ubHkgd2hlbiBzdHJ1Y3R1cmFsIHN0YXRlIGNoYW5nZXMsIHVwZGF0ZSBsaXZlIGdhdWdlcyBzbW9vdGhseSlcbiAgICB0aGlzLnJlbmRlckNvbW1hbmRQYW5lbChzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2hvaWNlTW9kYWwoc25hcDogTWlzc2lvblNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IHNuYXAuYWN0aXZlQ2hvaWNlQ2FyZCE7XG4gICAgaWYgKHRoaXMubW9kYWxDaG9pY2UuZGF0YXNldC5jYXJkSWQgPT09IGNhcmQuaWQpIHJldHVybjtcbiAgICB0aGlzLm1vZGFsQ2hvaWNlLmRhdGFzZXQuY2FyZElkID0gY2FyZC5pZDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaG9pY2UteWVhcicpIS50ZXh0Q29udGVudCA9IGBZRUFSICR7c25hcC55ZWFyLnRvRml4ZWQoMSl9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hvaWNlLXRpdGxlJykhLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hvaWNlLWRlc2MnKSEudGV4dENvbnRlbnQgPSBjYXJkLmRlc2NyaXB0aW9uO1xuXG4gICAgY29uc3QgbGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaG9pY2Utb3B0aW9ucycpITtcbiAgICBsaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgb3B0IG9mIGNhcmQub3B0aW9ucykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2Nob2ljZS1idG4nO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1idG4tdGl0bGVcIj4ke29wdC5sYWJlbH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1idG4tZGVzY1wiPiR7b3B0LmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWVmZmVjdHNcIj5cbiAgICAgICAgICAke29wdC5iYWRnZXMubWFwKChiKSA9PiBgPHNwYW4gY2xhc3M9XCJmeC1iYWRnZSBmeC0ke2IudG9uZX1cIj4ke2IudGV4dH08L3NwYW4+YCkuam9pbignJyl9XG4gICAgICAgIDwvZGl2PmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMubW9kYWxDaG9pY2UuZGF0YXNldC5jYXJkSWQgPSAnJztcbiAgICAgICAgdGhpcy5lbmdpbmUucmVzb2x2ZUNob2ljZU9wdGlvbihvcHQuaWQpO1xuICAgICAgfSk7XG4gICAgICBsaXN0LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSZXBvcnRNb2RhbChzbmFwOiBNaXNzaW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBncmFkZSA9XG4gICAgICBzbmFwLnNjb3JlID49IDEzNTAgPyAnUycgOiBzbmFwLnNjb3JlID49IDEwNTAgPyAnQScgOiBzbmFwLnNjb3JlID49IDgwMCA/ICdCJyA6ICdDJztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LWdyYWRlLXBpbGwnKSEudGV4dENvbnRlbnQgPSBgR1JBREU6ICR7Z3JhZGV9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LXN1bW1hcnknKSEudGV4dENvbnRlbnQgPVxuICAgICAgJ0NvbmdyYXR1bGF0aW9ucywgUHJpbmNpcGFsIEludmVzdGlnYXRvciEgWW91ciAxMy15ZWFyIFVyYW51cyBGbGFnc2hpcCBtaXNzaW9uIGNvbXBsZXRlZCBpdHMgSnVwaXRlciBzbGluZ3Nob3QsIGRyb3BwZWQgYW4gYXRtb3NwaGVyaWMgcHJvYmUgaW50byBVcmFudXNcXCdzIGNsb3VkcywgYW5kIHRvdXJlZCBNaXJhbmRhICYgQXJpZWwuJztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LXN0YXRzJykhLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtbGFiZWxcIj5NSVNTSU9OIFNDT1JFPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdC12YWxcIj4ke3NuYXAuc2NvcmV9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtbGFiZWxcIj5TQ0lFTkNFIFRFTEVNRVRSWTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtdmFsXCI+JHtzbmFwLnRlbGVtZXRyeUdifSBHYjwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1zdGF0LWxhYmVsXCI+UFJPQkUgUkVMQVkgQ0FQVFVSRTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtdmFsXCI+JHtzbmFwLnByb2JlRGF0YVBjdH0lPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXQtbGFiZWxcIj5GSU5BTCBSVEcgT1VUUFVUPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdC12YWxcIj4ke3NuYXAucnRnV2F0dHN9IFc8L2Rpdj5cbiAgICAgIDwvZGl2PmA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbW1hbmRQYW5lbChzbmFwOiBNaXNzaW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCByZW5kZXJLZXkgPVxuICAgICAgc25hcC5tb2RlID09PSAncHV6emxlJ1xuICAgICAgICA/IGBwdXp6bGU6JHtzbmFwLmFjdGl2ZVB1enpsZUluZGV4fToke3NuYXAucHV6emxlUmVzdWx0fToke3NuYXAuY29tcGxldGVkUHV6emxlcy5sZW5ndGh9YFxuICAgICAgICA6IGBjYW1wOiR7c25hcC5waGFzZX06JHtzbmFwLnNlbGVjdGVkV2luZG93SWR9OiR7c25hcC5zbGluZ3Nob3RDb3JyaWRvcn06JHtzbmFwLnNwZWVkTXVsdGlwbGllcn06JHtzbmFwLnByb2JlRGVwbG95ZWR9OiR7c25hcC5wcm9iZUZpbmlzaGVkfToke3NuYXAubWlyYW5kYURvbmV9OiR7c25hcC5hcmllbERvbmV9OiR7c25hcC5hY3RpdmVNb29uRmx5Ynl9YDtcblxuICAgIGlmIChyZW5kZXJLZXkgPT09IHRoaXMubGFzdENvbW1hbmRSZW5kZXJLZXkpIHtcbiAgICAgIHRoaXMudXBkYXRlTGl2ZUNvbW1hbmRHYXVnZXMoc25hcCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubGFzdENvbW1hbmRSZW5kZXJLZXkgPSByZW5kZXJLZXk7XG5cbiAgICBpZiAoc25hcC5tb2RlID09PSAncHV6emxlJykge1xuICAgICAgdGhpcy5yZW5kZXJNYW5ldXZlckxhYlBhbmVsKHNuYXApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHN3aXRjaCAoc25hcC5waGFzZSkge1xuICAgICAgY2FzZSAndHV0b3JpYWxfd2VsY29tZSc6XG4gICAgICAgIHRoaXMuY29tbWFuZFRpdGxlLnRleHRDb250ZW50ID0gJ0dVSURFRCBEUlkgUlVOJztcbiAgICAgICAgdGhpcy5jb21tYW5kQmFkZ2UudGV4dENvbnRlbnQgPSAnU1RFUCAxIC8gMyc7XG4gICAgICAgIHRoaXMuY29tbWFuZEJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxwIGNsYXNzPVwiY21kLWNvcHlcIj5Gb2xsb3cgdGhlIDxzdHJvbmc+Z2xvd2luZyBnb2xkIGZsaWdodCBhcnJvd3M8L3N0cm9uZz4gb24gdGhlIG9yYml0YWwgbWFwISBUaGV5IHRyYWNlIG91ciAxMy15ZWFyIHBhdGggZnJvbSBFYXJ0aCB0byBKdXBpdGVyLCB0aGVuIG91dCB0byBjeWFuIGljZSBnaWFudCBVcmFudXMuPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjbWQtY2FsbG91dFwiPkJlZm9yZSB3ZSBsYXVuY2ggdGhlIHJlYWwgZmxhZ3NoaXAsIGxldCdzIHByYWN0aWNlIHBpY2tpbmcgYSAyMDMwcyBsYXVuY2ggd2luZG93IGFuZCBiYWxhbmNpbmcgUlRHIHBvd2VyLjwvZGl2PlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdHV0LW5leHRcIiBjbGFzcz1cImJ0bi1wcmltYXJ5IGJ0bi1mdWxsXCI+U1RBUlQgR1VJREVEIERSWSBSVU4gXHUyMTkyPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10dXQtbGFiXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5IGJ0bi1mdWxsXCI+VFJZIE1BTkVVVkVSIExBQiBQVVpaTEVTPC9idXR0b24+YDtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5hZHZhbmNlVHV0b3JpYWxTdGVwKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1sYWInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5lbmdpbmUub3Blbk1hbmV1dmVyTGFiKDApO1xuICAgICAgICB9KTtcbiAgICAgICAgYnJlYWs7XG5cbiAgICAgIGNhc2UgJ3R1dG9yaWFsX3dpbmRvdyc6XG4gICAgICAgIHRoaXMuY29tbWFuZFRpdGxlLnRleHRDb250ZW50ID0gJ0RSWSBSVU46IExBVU5DSCBXSU5ET1cnO1xuICAgICAgICB0aGlzLmNvbW1hbmRCYWRnZS50ZXh0Q29udGVudCA9ICdTVEVQIDIgLyAzJztcbiAgICAgICAgdGhpcy5jb21tYW5kQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPHAgY2xhc3M9XCJjbWQtY29weVwiPlRhcCBhIDIwMzBzIGxhdW5jaCB3aW5kb3cgYmVsb3cgYW5kIHdhdGNoIHRoZSBwbGFuZXRzICsgY3lhbiBmbGlnaHQgYXJyb3dzIHNoaWZ0IG9uIHRoZSBtYXAhPC9wPlxuICAgICAgICAgICR7dGhpcy5idWlsZFdpbmRvd0NhcmRzSHRtbChzbmFwLnNlbGVjdGVkV2luZG93SWQpfVxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdHV0LW5leHRcIiBjbGFzcz1cImJ0bi1wcmltYXJ5IGJ0bi1mdWxsXCI+Q09ORklSTSBXSU5ET1cgXHUyMTkyPC9idXR0b24+YDtcbiAgICAgICAgdGhpcy5iaW5kV2luZG93Q2FyZENsaWNrcygpO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuZW5naW5lLmFkdmFuY2VUdXRvcmlhbFN0ZXAoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJyZWFrO1xuXG4gICAgICBjYXNlICd0dXRvcmlhbF9ydGcnOlxuICAgICAgICB0aGlzLmNvbW1hbmRUaXRsZS50ZXh0Q29udGVudCA9ICdEUlkgUlVOOiBSVEcgQlVER0VUJztcbiAgICAgICAgdGhpcy5jb21tYW5kQmFkZ2UudGV4dENvbnRlbnQgPSAnU1RFUCAzIC8gMyc7XG4gICAgICAgIHRoaXMuY29tbWFuZEJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxwIGNsYXNzPVwiY21kLWNvcHlcIj5Zb3VyIG51Y2xlYXIgUlRHIHByb2R1Y2VzIDxzdHJvbmcgY2xhc3M9XCJjeWFuLXRleHRcIj4ke3NuYXAucnRnV2F0dHN9IFc8L3N0cm9uZz4uIEtlZXAgdG90YWwgbG9hZCBhdCBvciBiZWxvdyBSVEcgb3V0cHV0IHNvIHlvdXIgYmF0dGVyeSBzdGF5cyBjaGFyZ2VkITwvcD5cbiAgICAgICAgICAke3RoaXMuYnVpbGRQb3dlclNsaWRlcnNIdG1sKHNuYXApfVxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdHV0LW5leHRcIiBjbGFzcz1cImJ0bi1wcmltYXJ5IGJ0bi1mdWxsXCI+RklOSVNIIERSWSBSVU4gXHUyMTkyPC9idXR0b24+YDtcbiAgICAgICAgdGhpcy5iaW5kUG93ZXJTbGlkZXJzKCk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5lbmdpbmUuYWR2YW5jZVR1dG9yaWFsU3RlcCgpO1xuICAgICAgICB9KTtcbiAgICAgICAgYnJlYWs7XG5cbiAgICAgIGNhc2UgJ2xhdW5jaF9wbGFubmluZyc6XG4gICAgICAgIHRoaXMuY29tbWFuZFRpdGxlLnRleHRDb250ZW50ID0gJzIwMzBzIExBVU5DSCBQUkVQJztcbiAgICAgICAgdGhpcy5jb21tYW5kQmFkZ2UudGV4dENvbnRlbnQgPSAnUkVBRFknO1xuICAgICAgICB0aGlzLmNvbW1hbmRCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8cCBjbGFzcz1cImNtZC1jb3B5XCI+U2VsZWN0IHlvdXIgZmluYWwgbGF1bmNoIHdpbmRvdyBhbmQgdmVyaWZ5IHlvdXIgUlRHIHBvd2VyIGJ1ZGdldCBiZWZvcmUgaWduaXRpb24uPC9wPlxuICAgICAgICAgICR7dGhpcy5idWlsZFdpbmRvd0NhcmRzSHRtbChzbmFwLnNlbGVjdGVkV2luZG93SWQpfVxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tbGF1bmNoLW5vd1wiIGNsYXNzPVwiYnRuLXByaW1hcnkgYnRuLWZ1bGxcIj5MQVVOQ0ggRkxBR1NISVAgXHVEODNEXHVERTgwPC9idXR0b24+YDtcbiAgICAgICAgdGhpcy5iaW5kV2luZG93Q2FyZENsaWNrcygpO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdW5jaC1ub3cnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5lbmdpbmUubGF1bmNoRmxhZ3NoaXAoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJyZWFrO1xuXG4gICAgICBjYXNlICdjcnVpc2VfanVwaXRlcic6XG4gICAgICBjYXNlICdjcnVpc2VfdXJhbnVzJzpcbiAgICAgICAgdGhpcy5jb21tYW5kVGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgICAgIHNuYXAucGhhc2UgPT09ICdjcnVpc2VfanVwaXRlcicgPyAnQ1JVSVNFIFRPIEpVUElURVInIDogJ0RFRVAtU1BBQ0UgVE8gVVJBTlVTJztcbiAgICAgICAgdGhpcy5jb21tYW5kQmFkZ2UudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNuYXAubGVnUHJvZ3Jlc3MgKiAxMDApfSVgO1xuICAgICAgICB0aGlzLmNvbW1hbmRCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItYmxvY2tcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRlci1sYWJlbFwiPkxFRyBQUk9HUkVTUzwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJsaXZlLWxlZy1wY3RcIiBjbGFzcz1cIm1vbm8gY3lhbi10ZXh0XCI+JHtNYXRoLnJvdW5kKHNuYXAubGVnUHJvZ3Jlc3MgKiAxMDApfSU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10cmFja1wiPjxkaXYgaWQ9XCJsaXZlLWxlZy1iYXJcIiBjbGFzcz1cIm1ldGVyLWZpbGwgY3lhbi1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke01hdGgucm91bmQoXG4gICAgICAgICAgICAgIHNuYXAubGVnUHJvZ3Jlc3MgKiAxMDBcbiAgICAgICAgICAgICl9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVlZC1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzcGVlZC1idG4gJHtzbmFwLnNwZWVkTXVsdGlwbGllciA9PT0gMCA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1zcGQ9XCIwXCI+UEFVU0U8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzcGVlZC1idG4gJHtzbmFwLnNwZWVkTXVsdGlwbGllciA9PT0gMSA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1zcGQ9XCIxXCI+MVx1MDBENyBDUlVJU0U8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzcGVlZC1idG4gJHtzbmFwLnNwZWVkTXVsdGlwbGllciA9PT0gMiA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1zcGQ9XCIyXCI+Mlx1MDBENyBGQVNUPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHt0aGlzLmJ1aWxkUG93ZXJTbGlkZXJzSHRtbChzbmFwKX1cbiAgICAgICAgICA8cCBjbGFzcz1cIm1ldGVyLXN1YlwiPlRpcDogV2F0Y2ggeW91ciBSVEcgb3V0cHV0IGZhZGUgZWFjaCB5ZWFyXHUyMDE0dHJpbSBTY2llbmNlIG9yIEhlYXRlcnMgaWYgYmF0dGVyeSBzdGFydHMgZHJhaW5pbmchPC9wPmA7XG4gICAgICAgIHRoaXMuYmluZFBvd2VyU2xpZGVycygpO1xuICAgICAgICB0aGlzLmNvbW1hbmRCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc3BlZWQtYnRuJykuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgICAgIGIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5zZXRTcGVlZChOdW1iZXIoYi5kYXRhc2V0LnNwZCkpKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJyZWFrO1xuXG4gICAgICBjYXNlICdqdXBpdGVyX3NsaW5nc2hvdCc6XG4gICAgICAgIHRoaXMuY29tbWFuZFRpdGxlLnRleHRDb250ZW50ID0gJ0pVUElURVIgU0xJTkdTSE9UJztcbiAgICAgICAgdGhpcy5jb21tYW5kQmFkZ2UudGV4dENvbnRlbnQgPSAnR1JBVklUWSBBU1NJU1QnO1xuICAgICAgICB0aGlzLmNvbW1hbmRCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8cCBjbGFzcz1cImNtZC1jb3B5XCI+UGljayB5b3VyIGZseWJ5IGNvcnJpZG9yIGJlaGluZCBKdXBpdGVyLCB0aGVuIGZpcmUgdGhlIFNsaW5nc2hvdCBCdXJuIHdoZW4gdGhlIG1hcmtlciBlbnRlcnMgdGhlIDxzdHJvbmcgY2xhc3M9XCJlbWVyYWxkLXRleHRcIj5HUkVFTiBTV0VFVCBTUE9UPC9zdHJvbmc+ITwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlZWQtcm93XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3BlZWQtYnRuICR7c25hcC5zbGluZ3Nob3RDb3JyaWRvciA9PT0gJ2Nsb3NlJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1jb3I9XCJjbG9zZVwiPkNMT1NFPGJyLz4rMTYwIG0vczwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNwZWVkLWJ0biAke3NuYXAuc2xpbmdzaG90Q29ycmlkb3IgPT09ICdiYWxhbmNlZCcgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtY29yPVwiYmFsYW5jZWRcIj5CQUxBTkNFRDxici8+KzExMCBtL3M8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzcGVlZC1idG4gJHtzbmFwLnNsaW5nc2hvdENvcnJpZG9yID09PSAnd2lkZScgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtY29yPVwid2lkZVwiPlNBRkUgV0lERTxici8+KzQwIG0vczwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWxheS1tZXRlclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXJvd1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldGVyLWxhYmVsXCI+UEVSSUFQU0lTIEFMSUdOTUVOVDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJsaXZlLXNsaW5nLXR4dFwiIGNsYXNzPVwibW9ubyBnb2xkLXRleHRcIj5TWU5DSU5HLi4uPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItdHJhY2tcIiBzdHlsZT1cInBvc2l0aW9uOnJlbGF0aXZlO2hlaWdodDoxNHB4O1wiPlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwicG9zaXRpb246YWJzb2x1dGU7bGVmdDozNCU7d2lkdGg6MzIlO3RvcDowO2JvdHRvbTowO2JhY2tncm91bmQ6cmdiYSg1MiwyMTEsMTUzLDAuMzgpO1wiPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGlkPVwibGl2ZS1zbGluZy1tYXJrZXJcIiBzdHlsZT1cInBvc2l0aW9uOmFic29sdXRlO3RvcDowO2JvdHRvbTowO3dpZHRoOjhweDtiYWNrZ3JvdW5kOiNmZmQxNjY7Ym9yZGVyLXJhZGl1czozcHg7bGVmdDoke01hdGgucm91bmQoXG4gICAgICAgICAgICAgICAgc25hcC5zbGluZ3Nob3RQaGFzZSAqIDkyXG4gICAgICAgICAgICAgICl9JTtcIj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tc2xpbmdzaG90LWJ1cm5cIiBjbGFzcz1cImJ0bi1wcmltYXJ5IGJ0bi1mdWxsXCI+RVhFQ1VURSBTTElOR1NIT1QgQlVSTjwvYnV0dG9uPmA7XG4gICAgICAgIHRoaXMuY29tbWFuZEJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWNvcl0nKS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICAgICAgYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+XG4gICAgICAgICAgICB0aGlzLmVuZ2luZS5zZXRTbGluZ3Nob3RDb3JyaWRvcihiLmRhdGFzZXQuY29yIGFzICdjbG9zZScgfCAnYmFsYW5jZWQnIHwgJ3dpZGUnKVxuICAgICAgICAgICk7XG4gICAgICAgIH0pO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNsaW5nc2hvdC1idXJuJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuZW5naW5lLmV4ZWN1dGVKdXBpdGVyU2xpbmdzaG90KCk7XG4gICAgICAgIH0pO1xuICAgICAgICBicmVhaztcblxuICAgICAgY2FzZSAndXJhbnVzX3Byb2JlJzpcbiAgICAgICAgdGhpcy5jb21tYW5kVGl0bGUudGV4dENvbnRlbnQgPSAnQVRNT1NQSEVSSUMgUFJPQkUnO1xuICAgICAgICB0aGlzLmNvbW1hbmRCYWRnZS50ZXh0Q29udGVudCA9IHNuYXAucHJvYmVGaW5pc2hlZCA/ICdDT01QTEVURScgOiAnUkVMQVkgQUNUSVZFJztcbiAgICAgICAgdGhpcy5jb21tYW5kQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPHAgY2xhc3M9XCJjbWQtY29weVwiPldhaXQgZm9yIHRoZSBGbGFnc2hpcCB0byBlbnRlciB0aGUgZ2xvd2luZyA8c3Ryb25nIGNsYXNzPVwiZW1lcmFsZC10ZXh0XCI+Q1lBTiBSRUxBWSBDT05FPC9zdHJvbmc+IGFib3ZlIFVyYW51cywgdGhlbiByZWxlYXNlIHRoZSBBdG1vc3BoZXJpYyBQcm9iZSB0byBjYXB0dXJlIG1ldGhhbmUtY2xvdWQgdGVsZW1ldHJ5ITwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVsYXktbWV0ZXJcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRlci1sYWJlbFwiPk9SQklURVIgUkVMQVkgTE9DSyA8YnV0dG9uIGNsYXNzPVwidGVybS1oZWxwXCIgZGF0YS1jb25jZXB0PVwicmVsYXlfdGltaW5nXCI+PzwvYnV0dG9uPjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJsaXZlLXJlbGF5LXN0YXR1c1wiIGNsYXNzPVwibW9ubyAke1xuICAgICAgICAgICAgICAgIHNuYXAucmVsYXlBbGlnbmVkID8gJ2VtZXJhbGQtdGV4dCcgOiAnZ29sZC10ZXh0J1xuICAgICAgICAgICAgICB9XCI+JHtzbmFwLnJlbGF5QWxpZ25lZCA/ICdMT0NLRUQnIDogJ1dBSVRJTkcnfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXJvd1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldGVyLWxhYmVsXCI+UFJPQkUgREFUQSBDQVBUVVJFRDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJsaXZlLXByb2JlLXBjdFwiIGNsYXNzPVwibW9ubyBjeWFuLXRleHRcIj4ke3NuYXAucHJvYmVEYXRhUGN0fSU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10cmFja1wiPjxkaXYgaWQ9XCJsaXZlLXByb2JlLWJhclwiIGNsYXNzPVwibWV0ZXItZmlsbCBlbWVyYWxkLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7XG4gICAgICAgICAgICAgIHNuYXAucHJvYmVEYXRhUGN0XG4gICAgICAgICAgICB9JVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7XG4gICAgICAgICAgICAhc25hcC5wcm9iZURlcGxveWVkXG4gICAgICAgICAgICAgID8gJzxidXR0b24gaWQ9XCJidG4tcmVsZWFzZS1wcm9iZVwiIGNsYXNzPVwiYnRuLXByaW1hcnkgYnRuLWZ1bGxcIj5SRUxFQVNFIEVOVFJZIFBST0JFPC9idXR0b24+J1xuICAgICAgICAgICAgICA6IHNuYXAucHJvYmVGaW5pc2hlZFxuICAgICAgICAgICAgICA/ICc8YnV0dG9uIGlkPVwiYnRuLW5leHQtbW9vbnNcIiBjbGFzcz1cImJ0bi1wcmltYXJ5IGJ0bi1mdWxsXCI+U1RBUlQgTUlSQU5EQSAmIEFSSUVMIFRPVVIgXHUyMTkyPC9idXR0b24+J1xuICAgICAgICAgICAgICA6ICc8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeSBidG4tZnVsbFwiIGRpc2FibGVkPlJFQ0VJVklORyBQUk9CRSBURUxFTUVUUlkuLi48L2J1dHRvbj4nXG4gICAgICAgICAgfVxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tb3Blbi1ncmFwaHMtaW5saW5lXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5IGJ0bi1mdWxsXCI+T1BFTiBBVE1PU1BIRVJJQyBHUkFQSFM8L2J1dHRvbj5gO1xuICAgICAgICB0aGlzLmNvbW1hbmRCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudGVybS1oZWxwJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbmdpbmUudHJpZ2dlckNvbmNlcHQoJ3JlbGF5X3RpbWluZycsIHRydWUpKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVsZWFzZS1wcm9iZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5yZWxlYXNlQXRtb3NwaGVyaWNQcm9iZSgpO1xuICAgICAgICB9KTtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LW1vb25zJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuZW5naW5lLnByb2NlZWRUb01vb25Ub3VyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9wZW4tZ3JhcGhzLWlubGluZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLm9wZW5HcmFwaHModGhpcy5lbmdpbmUuZ2V0U25hcHNob3QoKSk7XG4gICAgICAgIH0pO1xuICAgICAgICBicmVhaztcblxuICAgICAgY2FzZSAndXJhbnVzX21vb25zJzpcbiAgICAgICAgdGhpcy5jb21tYW5kVGl0bGUudGV4dENvbnRlbnQgPSAnSUNZIE1PT04gVE9VUic7XG4gICAgICAgIHRoaXMuY29tbWFuZEJhZGdlLnRleHRDb250ZW50ID0gYCR7KHNuYXAubWlyYW5kYURvbmUgPyAxIDogMCkgKyAoc25hcC5hcmllbERvbmUgPyAxIDogMCl9IC8gMmA7XG4gICAgICAgIHRoaXMuY29tbWFuZEJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxwIGNsYXNzPVwiY21kLWNvcHlcIj5DaG9yZW9ncmFwaCBmbHlieXMgb2YgPHN0cm9uZz5NaXJhbmRhPC9zdHJvbmc+IChnaWFudCBWZXJvbmEgUnVwZXMgaWNlIGNsaWZmcykgYW5kIDxzdHJvbmc+QXJpZWw8L3N0cm9uZz4gKHlvdW5nIGNhbnlvbnMgJmFtcDsgcG9zc2libGUgc3Vic3VyZmFjZSBvY2VhbikhPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpb24tY2FyZCAke3NuYXAubWlyYW5kYURvbmUgPyAnc2VsZWN0ZWQnIDogJyd9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwib3B0aW9uLWhlYWRcIj5cbiAgICAgICAgICAgICAgPHNwYW4+TUlSQU5EQSBGTFlCWTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJvcHRpb24tdGFnXCI+JHtzbmFwLm1pcmFuZGFEb25lID8gJ0NPTVBMRVRFIFx1MjcxMycgOiAnUkVBRFknfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm9wdGlvbi1tZXRhXCI+TG93IHBhc3MgZ2l2ZXMgKzE2MCBHYiBzY2llbmNlICgtMTQwIG0vcyBcdTAzOTR2KTsgU3RhbmRhcmQgZ2l2ZXMgKzEwNSBHYiAoLTgwIG0vcyBcdTAzOTR2KS48L2Rpdj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICFzbmFwLm1pcmFuZGFEb25lICYmIHNuYXAuYWN0aXZlTW9vbkZseWJ5ID09PSAnbm9uZSdcbiAgICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwic3BlZWQtcm93XCIgc3R5bGU9XCJncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyIDFmcjttYXJnaW4tdG9wOjZweDtcIj5cbiAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzcGVlZC1idG5cIiBpZD1cImJ0bi1taXItbG93XCI+TE9XIFBBU1M8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzcGVlZC1idG5cIiBpZD1cImJ0bi1taXItc3RkXCI+U1RBTkRBUkQ8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpb24tY2FyZCAke3NuYXAuYXJpZWxEb25lID8gJ3NlbGVjdGVkJyA6ICcnfVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm9wdGlvbi1oZWFkXCI+XG4gICAgICAgICAgICAgIDxzcGFuPkFSSUVMIEZMWUJZPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm9wdGlvbi10YWdcIj4ke3NuYXAuYXJpZWxEb25lID8gJ0NPTVBMRVRFIFx1MjcxMycgOiAnUkVBRFknfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm9wdGlvbi1tZXRhXCI+TG93IHBhc3Mgc2NhbnMgaGlkZGVuIG9jZWFuIGN1cnJlbnRzICgrMTYwIEdiKTsgU3RhbmRhcmQgZ2l2ZXMgKzEwNSBHYi48L2Rpdj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICFzbmFwLmFyaWVsRG9uZSAmJiBzbmFwLmFjdGl2ZU1vb25GbHlieSA9PT0gJ25vbmUnXG4gICAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cInNwZWVkLXJvd1wiIHN0eWxlPVwiZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnI7bWFyZ2luLXRvcDo2cHg7XCI+XG4gICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3BlZWQtYnRuXCIgaWQ9XCJidG4tYXJpLWxvd1wiPkxPVyBQQVNTPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3BlZWQtYnRuXCIgaWQ9XCJidG4tYXJpLXN0ZFwiPlNUQU5EQVJEPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgPC9kaXY+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgc25hcC5hY3RpdmVNb29uRmx5YnkgIT09ICdub25lJ1xuICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiY21kLWNhbGxvdXRcIj5FeGVjdXRpbmcgY2xvc2Ugc2NpZW5jZSBmbHlieSBvZiAke3NuYXAuYWN0aXZlTW9vbkZseWJ5LnRvVXBwZXJDYXNlKCl9Li4uPC9kaXY+YFxuICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgfWA7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWlyLWxvdycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zdGFydE1vb25GbHlieSgnbWlyYW5kYScsICdsb3cnKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWlyLXN0ZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zdGFydE1vb25GbHlieSgnbWlyYW5kYScsICdzdGFuZGFyZCcpO1xuICAgICAgICB9KTtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hcmktbG93Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuZW5naW5lLnN0YXJ0TW9vbkZseWJ5KCdhcmllbCcsICdsb3cnKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXJpLXN0ZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zdGFydE1vb25GbHlieSgnYXJpZWwnLCAnc3RhbmRhcmQnKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJyZWFrO1xuXG4gICAgICBjYXNlICdtaXNzaW9uX2NvbXBsZXRlJzpcbiAgICAgICAgdGhpcy5jb21tYW5kVGl0bGUudGV4dENvbnRlbnQgPSAnQ0FNUEFJR04gQ09NUExFVEUnO1xuICAgICAgICB0aGlzLmNvbW1hbmRCYWRnZS50ZXh0Q29udGVudCA9ICdTVUNDRVNTJztcbiAgICAgICAgdGhpcy5jb21tYW5kQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPHAgY2xhc3M9XCJjbWQtY29weVwiPkFsbCBwcmltYXJ5IG9iamVjdGl2ZXMgYWNoaWV2ZWQgYWNyb3NzIHRoZSAxMy15ZWFyIFVyYW51cyBGbGFnc2hpcCBtaXNzaW9uITwvcD5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNtZC1ncmFwaHNcIiBjbGFzcz1cImJ0bi1wcmltYXJ5IGJ0bi1mdWxsXCI+VklFVyBBVE1PU1BIRVJJQyBHUkFQSFM8L2J1dHRvbj5gO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNtZC1ncmFwaHMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5vcGVuR3JhcGhzKHRoaXMuZW5naW5lLmdldFNuYXBzaG90KCkpO1xuICAgICAgICB9KTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNYW5ldXZlckxhYlBhbmVsKHNuYXA6IE1pc3Npb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSBNQU5FVVZFUl9QVVpaTEVTW3NuYXAuYWN0aXZlUHV6emxlSW5kZXhdID8/IE1BTkVVVkVSX1BVWlpMRVNbMF07XG4gICAgdGhpcy5jb21tYW5kVGl0bGUudGV4dENvbnRlbnQgPSAnTUFORVVWRVIgTEFCJztcbiAgICB0aGlzLmNvbW1hbmRCYWRnZS50ZXh0Q29udGVudCA9IGAke3NuYXAuY29tcGxldGVkUHV6emxlcy5sZW5ndGh9IC8gJHtNQU5FVVZFUl9QVVpaTEVTLmxlbmd0aH0gU09MVkVEYDtcbiAgICB0aGlzLmNvbW1hbmRCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzcGVlZC1yb3dcIj5cbiAgICAgICAgJHtNQU5FVVZFUl9QVVpaTEVTLm1hcChcbiAgICAgICAgICAocHosIGkpID0+XG4gICAgICAgICAgICBgPGJ1dHRvbiBjbGFzcz1cInNwZWVkLWJ0biAke2kgPT09IHNuYXAuYWN0aXZlUHV6emxlSW5kZXggPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtcHo9XCIke2l9XCI+XG4gICAgICAgICAgICAgICMke2kgKyAxfSAke3NuYXAuY29tcGxldGVkUHV6emxlcy5pbmNsdWRlcyhwei5pZCkgPyAnXHUyNzEzJyA6ICcnfVxuICAgICAgICAgICAgPC9idXR0b24+YFxuICAgICAgICApLmpvaW4oJycpfVxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cImNtZC1jb3B5XCI+PHN0cm9uZz4ke3AudGl0bGV9PC9zdHJvbmc+PGJyLz4ke3AuZ29hbFRleHR9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWhlYWRcIj5cbiAgICAgICAgICA8c3Bhbj4ke3AucGFyYW1BTGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGlkPVwicHotdmFsLWFcIiBjbGFzcz1cIm1vbm8gY3lhbi10ZXh0XCI+JHtzbmFwLnB1enpsZVBhcmFtQX0ke3AucGFyYW1BVW5pdH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8aW5wdXQgaWQ9XCJwei1zbGlkZXItYVwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIiR7cC5wYXJhbUFNaW59XCIgbWF4PVwiJHtwLnBhcmFtQU1heH1cIiB2YWx1ZT1cIiR7c25hcC5wdXp6bGVQYXJhbUF9XCIgLz5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWhlYWRcIj5cbiAgICAgICAgICA8c3Bhbj4ke3AucGFyYW1CTGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGlkPVwicHotdmFsLWJcIiBjbGFzcz1cIm1vbm8gZ29sZC10ZXh0XCI+JHtzbmFwLnB1enpsZVBhcmFtQn0ke3AucGFyYW1CVW5pdH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8aW5wdXQgaWQ9XCJwei1zbGlkZXItYlwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIiR7cC5wYXJhbUJNaW59XCIgbWF4PVwiJHtwLnBhcmFtQk1heH1cIiB2YWx1ZT1cIiR7c25hcC5wdXp6bGVQYXJhbUJ9XCIgLz5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNtZC1jYWxsb3V0XCI+JHtcbiAgICAgICAgc25hcC5wdXp6bGVSZXN1bHQgPT09ICdzdWNjZXNzJyA/IHAuc3VjY2Vzc05vdGUgOiBwLmhpbnRUZXh0XG4gICAgICB9PC9kaXY+XG4gICAgICA8YnV0dG9uIGlkPVwiYnRuLXB6LXRlc3RcIiBjbGFzcz1cImJ0bi1wcmltYXJ5IGJ0bi1mdWxsXCI+JHtcbiAgICAgICAgc25hcC5wdXp6bGVSZXN1bHQgPT09ICd0ZXN0aW5nJyA/ICdTSU1VTEFUSU5HIEJVUk4uLi4nIDogJ1RFU1QgT1JCSVRBTCBNQU5FVVZFUidcbiAgICAgIH08L2J1dHRvbj5cbiAgICAgIDxidXR0b24gaWQ9XCJidG4tcHotYmFja1wiIGNsYXNzPVwiYnRuLXNlY29uZGFyeSBidG4tZnVsbFwiPlJFVFVSTiBUTyBDQU1QQUlHTjwvYnV0dG9uPmA7XG5cbiAgICB0aGlzLmNvbW1hbmRCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1wel0nKS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICBiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbmdpbmUuc2VsZWN0UHV6emxlKE51bWJlcihiLmRhdGFzZXQucHopKSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzbEEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHotc2xpZGVyLWEnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIGNvbnN0IHNsQiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwei1zbGlkZXItYicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgY29uc3Qgb25JbnB1dCA9ICgpID0+IHtcbiAgICAgIGNvbnN0IGEgPSBOdW1iZXIoc2xBLnZhbHVlKTtcbiAgICAgIGNvbnN0IGIgPSBOdW1iZXIoc2xCLnZhbHVlKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwei12YWwtYScpIS50ZXh0Q29udGVudCA9IGAke2F9JHtwLnBhcmFtQVVuaXR9YDtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwei12YWwtYicpIS50ZXh0Q29udGVudCA9IGAke2J9JHtwLnBhcmFtQlVuaXR9YDtcbiAgICAgIHRoaXMuZW5naW5lLnNldFB1enpsZVBhcmFtcyhhLCBiKTtcbiAgICB9O1xuICAgIHNsQS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIG9uSW5wdXQpO1xuICAgIHNsQi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIG9uSW5wdXQpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wei10ZXN0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbmdpbmUudGVzdFB1enpsZUJ1cm4oKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXB6LWJhY2snKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuZ2luZS5yZXR1cm5Ub0NhbXBhaWduKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxpdmVDb21tYW5kR2F1Z2VzKHNuYXA6IE1pc3Npb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGxlZ1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaXZlLWxlZy1wY3QnKTtcbiAgICBjb25zdCBsZWdCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1sZWctYmFyJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChsZWdQY3QgJiYgbGVnQmFyKSB7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHNuYXAubGVnUHJvZ3Jlc3MgKiAxMDApO1xuICAgICAgbGVnUGN0LnRleHRDb250ZW50ID0gYCR7cGN0fSVgO1xuICAgICAgbGVnQmFyLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgICAgdGhpcy5jb21tYW5kQmFkZ2UudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG4gICAgfVxuXG4gICAgY29uc3Qgc2xpbmdNYXJrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1zbGluZy1tYXJrZXInKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3Qgc2xpbmdUeHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1zbGluZy10eHQnKTtcbiAgICBpZiAoc2xpbmdNYXJrZXIgJiYgc2xpbmdUeHQpIHtcbiAgICAgIHNsaW5nTWFya2VyLnN0eWxlLmxlZnQgPSBgJHtNYXRoLnJvdW5kKHNuYXAuc2xpbmdzaG90UGhhc2UgKiA5Mil9JWA7XG4gICAgICBjb25zdCBpblpvbmUgPSBNYXRoLmFicyhzbmFwLnNsaW5nc2hvdFBoYXNlIC0gMC41KSA8PSAwLjE2O1xuICAgICAgc2xpbmdUeHQudGV4dENvbnRlbnQgPSBpblpvbmUgPyAnSU4gU1dFRVQgU1BPVCEnIDogJ0FMSUdOSU5HLi4uJztcbiAgICAgIHNsaW5nVHh0LmNsYXNzTmFtZSA9IGBtb25vICR7aW5ab25lID8gJ2VtZXJhbGQtdGV4dCcgOiAnZ29sZC10ZXh0J31gO1xuICAgIH1cblxuICAgIGNvbnN0IHJlbGF5U3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xpdmUtcmVsYXktc3RhdHVzJyk7XG4gICAgY29uc3QgcHJvYmVQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGl2ZS1wcm9iZS1wY3QnKTtcbiAgICBjb25zdCBwcm9iZUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaXZlLXByb2JlLWJhcicpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAocmVsYXlTdGF0dXMpIHtcbiAgICAgIHJlbGF5U3RhdHVzLnRleHRDb250ZW50ID0gc25hcC5yZWxheUFsaWduZWQgPyAnTE9DS0VEIFx1MjcxMycgOiAnV0FJVElORyc7XG4gICAgICByZWxheVN0YXR1cy5jbGFzc05hbWUgPSBgbW9ubyAke3NuYXAucmVsYXlBbGlnbmVkID8gJ2VtZXJhbGQtdGV4dCcgOiAnZ29sZC10ZXh0J31gO1xuICAgIH1cbiAgICBpZiAocHJvYmVQY3QgJiYgcHJvYmVCYXIpIHtcbiAgICAgIHByb2JlUGN0LnRleHRDb250ZW50ID0gYCR7c25hcC5wcm9iZURhdGFQY3R9JWA7XG4gICAgICBwcm9iZUJhci5zdHlsZS53aWR0aCA9IGAke3NuYXAucHJvYmVEYXRhUGN0fSVgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRXaW5kb3dDYXJkc0h0bWwoc2VsZWN0ZWRJZDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gTEFVTkNIX1dJTkRPV1MubWFwKFxuICAgICAgKHcpID0+IGBcbiAgICAgIDxidXR0b24gY2xhc3M9XCJvcHRpb24tY2FyZCAke3cuaWQgPT09IHNlbGVjdGVkSWQgPyAnc2VsZWN0ZWQnIDogJyd9XCIgZGF0YS13aW49XCIke3cuaWR9XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpb24taGVhZFwiPlxuICAgICAgICAgIDxzcGFuPiR7dy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm9wdGlvbi10YWdcIj4ke3cudGFnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJvcHRpb24tbWV0YVwiPiR7dy50cmF2ZWxZZWFyc30geXJzIFx1MDBCNyAke3cuZGVsdGFWQ29zdH0gbS9zIFx1MDM5NHYgXHUwMEI3ICR7dy5zdGFydGluZ1J0Z1dhdHRzfSBXIFJURzwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwib3B0aW9uLW1ldGFcIj4ke3cuc3VtbWFyeX08L2Rpdj5cbiAgICAgIDwvYnV0dG9uPmBcbiAgICApLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kV2luZG93Q2FyZENsaWNrcygpOiB2b2lkIHtcbiAgICB0aGlzLmNvbW1hbmRCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS13aW5dJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChidG4uZGF0YXNldC53aW4pIHRoaXMuZW5naW5lLnNlbGVjdExhdW5jaFdpbmRvdyhidG4uZGF0YXNldC53aW4pO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUG93ZXJTbGlkZXJzSHRtbChzbmFwOiBNaXNzaW9uU25hcHNob3QpOiBzdHJpbmcge1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWdyb3VwXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItaGVhZFwiPjxzcGFuPk5hdiAmYW1wOyBHdWlkYW5jZTwvc3Bhbj48c3BhbiBpZD1cImxibC1uYXZcIiBjbGFzcz1cIm1vbm8gY3lhbi10ZXh0XCI+JHtzbmFwLnBvd2VyQWxsb2MubmF2UHJvcHVsc2lvbn0gVzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGlucHV0IGlkPVwic2wtbmF2XCIgdHlwZT1cInJhbmdlXCIgbWluPVwiNjBcIiBtYXg9XCIxODBcIiB2YWx1ZT1cIiR7c25hcC5wb3dlckFsbG9jLm5hdlByb3B1bHNpb259XCIgLz5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1oZWFkXCI+PHNwYW4+U2NpZW5jZSBJbnN0cnVtZW50czwvc3Bhbj48c3BhbiBpZD1cImxibC1zY2lcIiBjbGFzcz1cIm1vbm8gZ29sZC10ZXh0XCI+JHtzbmFwLnBvd2VyQWxsb2Muc2NpZW5jZX0gVzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGlucHV0IGlkPVwic2wtc2NpXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiNDBcIiBtYXg9XCIxODBcIiB2YWx1ZT1cIiR7c25hcC5wb3dlckFsbG9jLnNjaWVuY2V9XCIgLz5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1oZWFkXCI+PHNwYW4+VGhlcm1hbCBIZWF0ZXJzPC9zcGFuPjxzcGFuIGlkPVwibGJsLWhlYXRcIiBjbGFzcz1cIm1vbm9cIj4ke3NuYXAucG93ZXJBbGxvYy5oZWF0ZXJzfSBXPC9zcGFuPjwvZGl2PlxuICAgICAgICA8aW5wdXQgaWQ9XCJzbC1oZWF0XCIgdHlwZT1cInJhbmdlXCIgbWluPVwiNjBcIiBtYXg9XCIxODBcIiB2YWx1ZT1cIiR7c25hcC5wb3dlckFsbG9jLmhlYXRlcnN9XCIgLz5cbiAgICAgIDwvZGl2PmA7XG4gIH1cblxuICBwcml2YXRlIGJpbmRQb3dlclNsaWRlcnMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2xOYXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtbmF2JykgYXMgSFRNTElucHV0RWxlbWVudCB8IG51bGw7XG4gICAgY29uc3Qgc2xTY2kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtc2NpJykgYXMgSFRNTElucHV0RWxlbWVudCB8IG51bGw7XG4gICAgY29uc3Qgc2xIZWF0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLWhlYXQnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcblxuICAgIHNsTmF2Py5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtbmF2JykhLnRleHRDb250ZW50ID0gYCR7c2xOYXYudmFsdWV9IFdgO1xuICAgICAgdGhpcy5lbmdpbmUuc2V0UG93ZXJBbGxvY2F0aW9uKCduYXZQcm9wdWxzaW9uJywgTnVtYmVyKHNsTmF2LnZhbHVlKSk7XG4gICAgfSk7XG4gICAgc2xTY2k/LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1zY2knKSEudGV4dENvbnRlbnQgPSBgJHtzbFNjaS52YWx1ZX0gV2A7XG4gICAgICB0aGlzLmVuZ2luZS5zZXRQb3dlckFsbG9jYXRpb24oJ3NjaWVuY2UnLCBOdW1iZXIoc2xTY2kudmFsdWUpKTtcbiAgICB9KTtcbiAgICBzbEhlYXQ/LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1oZWF0JykhLnRleHRDb250ZW50ID0gYCR7c2xIZWF0LnZhbHVlfSBXYDtcbiAgICAgIHRoaXMuZW5naW5lLnNldFBvd2VyQWxsb2NhdGlvbignaGVhdGVycycsIE51bWJlcihzbEhlYXQudmFsdWUpKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZm9ybWF0UGhhc2VMYWJlbChwaGFzZTogTWlzc2lvblNuYXBzaG90WydwaGFzZSddKTogc3RyaW5nIHtcbiAgICBjb25zdCBtYXA6IFJlY29yZDxNaXNzaW9uU25hcHNob3RbJ3BoYXNlJ10sIHN0cmluZz4gPSB7XG4gICAgICB0dXRvcmlhbF93ZWxjb21lOiAnRFJZIFJVTiAxLzMnLFxuICAgICAgdHV0b3JpYWxfd2luZG93OiAnRFJZIFJVTiAyLzMnLFxuICAgICAgdHV0b3JpYWxfcnRnOiAnRFJZIFJVTiAzLzMnLFxuICAgICAgbGF1bmNoX3BsYW5uaW5nOiAnTEFVTkNIIFBSRVAnLFxuICAgICAgY3J1aXNlX2p1cGl0ZXI6ICdUTyBKVVBJVEVSJyxcbiAgICAgIGp1cGl0ZXJfc2xpbmdzaG90OiAnU0xJTkdTSE9UJyxcbiAgICAgIGNydWlzZV91cmFudXM6ICdUTyBVUkFOVVMnLFxuICAgICAgdXJhbnVzX3Byb2JlOiAnUFJPQkUgRFJPUCcsXG4gICAgICB1cmFudXNfbW9vbnM6ICdNT09OIFRPVVInLFxuICAgICAgbWlzc2lvbl9jb21wbGV0ZTogJ0NPTVBMRVRFJyxcbiAgICB9O1xuICAgIHJldHVybiBtYXBbcGhhc2VdO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRPYmplY3RpdmVDb3B5KHNuYXA6IE1pc3Npb25TbmFwc2hvdCk6IHN0cmluZyB7XG4gICAgaWYgKHNuYXAubW9kZSA9PT0gJ3B1enpsZScpIHtcbiAgICAgIHJldHVybiBgTWFuZXV2ZXIgTGFiOiAke01BTkVVVkVSX1BVWlpMRVNbc25hcC5hY3RpdmVQdXp6bGVJbmRleF0/LnRpdGxlID8/ICdQcmFjdGljZSd9YDtcbiAgICB9XG4gICAgc3dpdGNoIChzbmFwLnBoYXNlKSB7XG4gICAgICBjYXNlICd0dXRvcmlhbF93ZWxjb21lJzpcbiAgICAgICAgcmV0dXJuICdHdWlkZWQgRHJ5IFJ1bjogRm9sbG93IHRoZSBnb2xkIGZsaWdodCBhcnJvd3MgdG8gcHJldmlldyBvdXIgMTMteWVhciBVcmFudXMgbWlzc2lvbi4nO1xuICAgICAgY2FzZSAndHV0b3JpYWxfd2luZG93JzpcbiAgICAgICAgcmV0dXJuICdEcnkgUnVuIFN0ZXAgMjogQ29tcGFyZSAyMDMwcyBsYXVuY2ggd2luZG93cyB0byBhbGlnbiBFYXJ0aCBhbmQgSnVwaXRlci4nO1xuICAgICAgY2FzZSAndHV0b3JpYWxfcnRnJzpcbiAgICAgICAgcmV0dXJuICdEcnkgUnVuIFN0ZXAgMzogQmFsYW5jZSB5b3VyIFJURyBwb3dlciBidWRnZXQgc28gYmF0dGVyaWVzIHN0YXkgY2hhcmdlZC4nO1xuICAgICAgY2FzZSAnbGF1bmNoX3BsYW5uaW5nJzpcbiAgICAgICAgcmV0dXJuICdGaW5hbCBDaGVjazogQ29uZmlybSB5b3VyIDIwMzBzIGxhdW5jaCB3aW5kb3cgYW5kIGxhdW5jaCB0aGUgVXJhbnVzIEZsYWdzaGlwISc7XG4gICAgICBjYXNlICdjcnVpc2VfanVwaXRlcic6XG4gICAgICAgIHJldHVybiAnSW5uZXIgQ3J1aXNlOiBNYW5hZ2UgUlRHIHBvd2VyIGFuZCByZXNvbHZlIGNydWlzZSBhbGVydHMgb24gdGhlIHdheSB0byBKdXBpdGVyLic7XG4gICAgICBjYXNlICdqdXBpdGVyX3NsaW5nc2hvdCc6XG4gICAgICAgIHJldHVybiAnSnVwaXRlciBHcmF2aXR5IEFzc2lzdDogVGltZSB5b3VyIGJ1cm4gaW4gdGhlIGdyZWVuIHN3ZWV0IHNwb3QgZm9yIGEgZnJlZSBzcGVlZCBib29zdCEnO1xuICAgICAgY2FzZSAnY3J1aXNlX3VyYW51cyc6XG4gICAgICAgIHJldHVybiAnT3V0ZXIgQ3J1aXNlOiBDcm9zcyB0aGUgZnJlZXppbmcgb3V0ZXIgc29sYXIgc3lzdGVtIHRvIHJlYWNoIFVyYW51cyBhbmQgdW5sb2NrIEdyYXBocyEnO1xuICAgICAgY2FzZSAndXJhbnVzX3Byb2JlJzpcbiAgICAgICAgcmV0dXJuICdVcmFudXMgQXJyaXZhbDogQWxpZ24gdGhlIG9yYml0ZXIgaW4gdGhlIGN5YW4gcmVsYXkgY29uZSBhbmQgcmVsZWFzZSB0aGUgQXRtb3NwaGVyaWMgUHJvYmUhJztcbiAgICAgIGNhc2UgJ3VyYW51c19tb29ucyc6XG4gICAgICAgIHJldHVybiAnSWN5IE1vb24gVG91cjogQ2hvcmVvZ3JhcGggZmx5YnlzIG9mIE1pcmFuZGEgYW5kIEFyaWVsIHRvIGNvbXBsZXRlIHlvdXIgY2FtcGFpZ24hJztcbiAgICAgIGNhc2UgJ21pc3Npb25fY29tcGxldGUnOlxuICAgICAgICByZXR1cm4gJzEzLVllYXIgRmxhZ3NoaXAgTWlzc2lvbiBDb21wbGV0ZSEgSW5zcGVjdCB5b3VyIHVubG9ja2VkIFVyYW51cyBBdG1vc3BoZXJpYyBHcmFwaHMuJztcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFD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QWMsUUFBUSxLQUFLO0FBRy9CLFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixjQUFNLElBQUksT0FBTyxZQUFZO0FBQzdCLGVBQU87QUFBQSxVQUNMLFFBQVEsRUFBRTtBQUFBLFVBQ1YsT0FBTyxFQUFFO0FBQUEsVUFDVCxPQUFPLEVBQUU7QUFBQSxVQUNULE9BQU8sRUFBRTtBQUFBLFVBQ1QsTUFBTSxFQUFFO0FBQUEsVUFDUixNQUFNLEVBQUU7QUFBQSxVQUNSLGFBQWEsRUFBRTtBQUFBLFVBQ2YsZ0JBQWdCLEVBQUU7QUFBQSxVQUNsQixRQUFRLFNBQVMsZ0JBQWdCO0FBQUEsUUFDbkM7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFPLEtBQUssRUFBRTtBQUFBLFFBQ2hCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGVBQU8sTUFBTTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVM7QUFDUCxlQUFPLE9BQU87QUFBQSxNQUNoQjtBQUFBLE1BQ0EsZ0JBQWdCO0FBQ2QsZUFBTyxpQkFBaUIsS0FBSztBQUFBLE1BQy9CO0FBQUEsTUFDQSxVQUFVO0FBQ1IsZUFBTyxnQkFBZ0IsQ0FBQztBQUFBLE1BQzFCO0FBQUEsTUFDQSxZQUFZLE9BQXNCO0FBQ2hDLGVBQU8sWUFBWSxLQUFLO0FBQUEsTUFDMUI7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
