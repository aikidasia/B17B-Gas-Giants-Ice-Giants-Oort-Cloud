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

  // ../tmp/pf-build-phaser-shim-q3EiJ0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-q3EiJ0/phaser-global-shim.cjs"(exports, module) {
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

  // src/systems/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_cosmic.mp3",
    scan: "assets/audio/scan_ping.wav",
    discovery: "assets/audio/discovery_chime.wav",
    aurora: "assets/audio/aurora_shimmer.wav",
    radiation: "assets/audio/radiation_crackle.wav",
    thruster: "assets/audio/thruster_pulse.wav",
    puzzleClick: "assets/audio/puzzle_click.wav",
    puzzleSuccess: "assets/audio/puzzle_success.wav",
    uiClick: "assets/audio/ui_click.wav"
  };
  var AudioSystem = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "juno_polar_plunge_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, opts) {
      if (!this.loaded) return;
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/education.ts
  var TUTORIAL_STEPS = [
    {
      kicker: "MISSION BRIEFING \xB7 STEP 1 OF 3",
      title: "Welcome, Juno Polar Navigator!",
      body: "Jupiter has no solid ground to land on. As you descend 15,000 km inside its glowing cutaway, hydrogen gas gets crushed smoothly into an electrically conducting liquid metal that powers a colossal magnetic field!",
      tip: "Mission Goal: Fill your Magnetosphere Map to 100% by scanning Polar Auroras, Liquid Metallic Hydrogen Dynamos, and Deep Fuzzy-Core Gravity Nodes."
    },
    {
      kicker: "MISSION BRIEFING \xB7 STEP 2 OF 3",
      title: "Duck Under the Radiation Belts",
      body: "Glowing magenta-and-amber Equatorial Radiation Belts wrap around Jupiter\u2019s middle like a giant donut. Flying straight through them spikes radiation and damages your ship!",
      tip: "Flight Controls: Hold S / \u2193 (or tap DIVE) to swoop into the narrow cyan safe gap right under the belts. Hold W / \u2191 (or tap RAISE) to climb back out."
    },
    {
      kicker: "MISSION BRIEFING \xB7 STEP 3 OF 3",
      title: "Scan Anomalies & Reroute Power",
      body: "Press SPACE (or tap SCAN) when near glowing science targets to map them. If radiation spikes degrade an instrument, press R (or tap REROUTE) to solve a quick circuit puzzle.",
      tip: "Pro Tip: Solving a circuit-rerouting puzzle repairs your instrument, awards +150 Science Data, and activates a 10-second Overcharge Boost with a temporary radiation shield!"
    }
  ];
  var EDUCATIONAL_CONCEPTS = {
    metallic_hydrogen: {
      id: "metallic_hydrogen",
      title: "Liquid Metallic Hydrogen",
      shortTag: "DEEP DYNAMO LAYER",
      definition: "About 15,000 km inside Jupiter, crushing pressure squeezes hydrogen gas so tightly that its electrons break free and flow like electricity\u2014turning hydrogen into a hot, shimmering liquid metal.",
      realWorldFact: "Real Juno Fact: This spinning ocean of liquid metallic hydrogen acts like a giant electric dynamo, generating Jupiter\u2019s monster magnetic field\u201420,000 times stronger than Earth\u2019s!",
      unlockHint: "Dive under the equatorial radiation belts and scan a cyan Dynamo Anomaly."
    },
    magnetosphere: {
      id: "magnetosphere",
      title: "Colossal Magnetosphere",
      shortTag: "MAGNETIC BUBBLE",
      definition: "A magnetosphere is the invisible magnetic shield around a planet that traps charged particles and deflects solar wind.",
      realWorldFact: "Real Juno Fact: Jupiter\u2019s magnetosphere is the largest structure in the solar system\u2014if we could see it from Earth, it would look bigger than the full Moon in our night sky!",
      unlockHint: "Map your first magnetic anomaly or reach 25% Magnetosphere Map coverage."
    },
    radiation_belts: {
      id: "radiation_belts",
      title: "Equatorial Radiation Belts",
      shortTag: "HAZARD TORUS",
      definition: "Jupiter\u2019s super-strong magnetic field traps fast-moving electrons and ions in glowing donut-shaped belts around its equator. These belts carry lethal doses of radiation.",
      realWorldFact: "Real Juno Fact: To survive, NASA engineered Juno to fly a daring polar orbit\u2014diving over the poles and ducking underneath the equatorial belts right above the cloud tops!",
      unlockHint: "Graze the glowing equatorial radiation torus or duck cleanly underneath it."
    },
    polar_auroras: {
      id: "polar_auroras",
      title: "Polar X-Ray Auroras",
      shortTag: "NORTH & SOUTH POLES",
      definition: "Just like Earth\u2019s Northern Lights, Jupiter\u2019s auroras glow when charged particles slam into the atmosphere near the poles\u2014except Jupiter\u2019s are hundreds of times brighter and shine in X-rays!",
      realWorldFact: "Real Juno Fact: Unlike Earth\u2019s auroras that come and go with solar storms, Jupiter\u2019s polar auroras never stop glowing because volcanic moon Io constantly feeds plasma into the magnetic field.",
      unlockHint: "Scan a shimmering X-Ray Aurora ribbon over Jupiter\u2019s North or South Pole."
    },
    fuzzy_core: {
      id: "fuzzy_core",
      title: "Deep Fuzzy Core",
      shortTag: "GRAVITY FIELD DISCOVERY",
      definition: 'Scientists once thought Jupiter had a small, solid rocky core. Juno\u2019s gravity measurements revealed a "fuzzy" core\u2014heavy elements mixed smoothly into the swirling liquid metallic hydrogen.',
      realWorldFact: "Real Juno Fact: Juno maps Jupiter\u2019s hidden interior by measuring tiny shifts in its radio signal caused by Jupiter\u2019s gravity tugging on the spacecraft as it plunges past at over 200,000 km/h!",
      unlockHint: "Plunge deep along the cutaway edge and scan a golden-cyan Gravity Node."
    },
    circuit_vault: {
      id: "circuit_vault",
      title: "Titanium Vault & Circuit Redundancy",
      shortTag: "SPACECRAFT ENGINEERING",
      definition: "High-energy radiation can flip computer bits and fry delicate wires. Spacecraft engineers protect electronics with thick shielding and backup circuits that can reroute power around damaged paths.",
      realWorldFact: "Real Juno Fact: Juno\u2019s flight computer sits inside a 400-pound titanium radiation vault\u2014like an armored safe\u2014cutting radiation exposure by 800 times during every polar plunge!",
      unlockHint: "Trigger and open a Circuit-Rerouting Power Puzzle after a radiation spike."
    }
  };
  var CONCEPT_ORDER = [
    "polar_auroras",
    "radiation_belts",
    "metallic_hydrogen",
    "magnetosphere",
    "fuzzy_core",
    "circuit_vault"
  ];
  var INSTRUMENT_META = {
    magnetometer: {
      name: "Magnetometer Array",
      short: "MAG",
      effect: "Scan range reduced until power is rerouted."
    },
    gravity: {
      name: "Gravity Science Sensor",
      short: "GRV",
      effect: "Science Data bonus reduced until power is rerouted."
    },
    thrusters: {
      name: "Ion Thruster Control",
      short: "THR",
      effect: "Orbital steering slowed until power is rerouted."
    }
  };
  var PHASE_NAMES = {
    1: "PHASE 1 \xB7 POLAR AURORA SURVEY",
    2: "PHASE 2 \xB7 DYNAMO BELT DUCK",
    3: "PHASE 3 \xB7 15,000 KM FUZZY CORE"
  };

  // src/systems/circuitPuzzle.ts
  var DIR_N = 1;
  var DIR_E = 2;
  var DIR_S = 4;
  var DIR_W = 8;
  var BASE_MASKS = {
    straight: DIR_W | DIR_E,
    corner: DIR_N | DIR_E,
    tee: DIR_N | DIR_E | DIR_W,
    cross: DIR_N | DIR_E | DIR_S | DIR_W
  };
  function rotateMask(mask, steps) {
    let m = mask;
    const s = (steps % 4 + 4) % 4;
    for (let i = 0; i < s; i++) {
      let next = 0;
      if (m & DIR_N) next |= DIR_E;
      if (m & DIR_E) next |= DIR_S;
      if (m & DIR_S) next |= DIR_W;
      if (m & DIR_W) next |= DIR_N;
      m = next;
    }
    return m;
  }
  function getTileMask(tile) {
    return rotateMask(BASE_MASKS[tile.kind], tile.rotation);
  }
  function classifyMask(mask) {
    const kinds = ["straight", "corner", "tee", "cross"];
    for (const kind of kinds) {
      for (let r = 0; r < 4; r++) {
        if (rotateMask(BASE_MASKS[kind], r) === mask) {
          return { kind, rotation: r };
        }
      }
    }
    return { kind: "cross", rotation: 0 };
  }
  function generateCircuitPuzzle(size) {
    const entryRow = Math.floor(size / 2);
    const exitRow = Math.floor(Math.random() * size);
    const path = [];
    let r = entryRow;
    let c = 0;
    path.push({ r, c });
    const visited = /* @__PURE__ */ new Set([`${r},${c}`]);
    while (c < size - 1) {
      const canUp = r > 0 && !visited.has(`${r - 1},${c}`);
      const canDown = r < size - 1 && !visited.has(`${r + 1},${c}`);
      const roll = Math.random();
      if (roll < 0.45) {
        c += 1;
      } else if (roll < 0.72 && canUp) {
        r -= 1;
      } else if (canDown) {
        r += 1;
      } else if (canUp) {
        r -= 1;
      } else {
        c += 1;
      }
      visited.add(`${r},${c}`);
      path.push({ r, c });
    }
    while (r !== exitRow) {
      r += exitRow > r ? 1 : -1;
      if (!visited.has(`${r},${c}`)) {
        visited.add(`${r},${c}`);
        path.push({ r, c });
      }
    }
    const masks = Array.from({ length: size }, () => Array(size).fill(0));
    masks[entryRow][0] |= DIR_W;
    masks[exitRow][size - 1] |= DIR_E;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      if (b.r === a.r - 1) {
        masks[a.r][a.c] |= DIR_N;
        masks[b.r][b.c] |= DIR_S;
      } else if (b.r === a.r + 1) {
        masks[a.r][a.c] |= DIR_S;
        masks[b.r][b.c] |= DIR_N;
      } else if (b.c === a.c + 1) {
        masks[a.r][a.c] |= DIR_E;
        masks[b.r][b.c] |= DIR_W;
      } else if (b.c === a.c - 1) {
        masks[a.r][a.c] |= DIR_W;
        masks[b.r][b.c] |= DIR_E;
      }
    }
    const tiles = [];
    const decoyKinds = ["straight", "corner", "tee"];
    for (let row = 0; row < size; row++) {
      const rowArr = [];
      for (let col = 0; col < size; col++) {
        if (masks[row][col] !== 0) {
          const classified = classifyMask(masks[row][col]);
          const offset = 1 + Math.floor(Math.random() * 3);
          rowArr.push({
            row,
            col,
            kind: classified.kind,
            rotation: (classified.rotation + offset) % 4,
            powered: false
          });
        } else {
          const kind = decoyKinds[Math.floor(Math.random() * decoyKinds.length)];
          rowArr.push({
            row,
            col,
            kind,
            rotation: Math.floor(Math.random() * 4),
            powered: false
          });
        }
      }
      tiles.push(rowArr);
    }
    const state = {
      size,
      entryRow,
      exitRow,
      tiles,
      solved: false
    };
    evaluateCircuit(state);
    if (state.solved) {
      state.tiles[entryRow][0].rotation = (state.tiles[entryRow][0].rotation + 1) % 4;
      evaluateCircuit(state);
    }
    return state;
  }
  function rotateCircuitTile(state, row, col) {
    const tile = state.tiles[row]?.[col];
    if (!tile || state.solved) return false;
    tile.rotation = (tile.rotation + 1) % 4;
    return evaluateCircuit(state);
  }
  function evaluateCircuit(state) {
    const { size, entryRow, exitRow, tiles } = state;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        tiles[r][c].powered = false;
      }
    }
    const queue = [];
    const startTile = tiles[entryRow][0];
    if (getTileMask(startTile) & DIR_W) {
      startTile.powered = true;
      queue.push({ r: entryRow, c: 0 });
    }
    const dirs = [
      { dr: -1, dc: 0, outBit: DIR_N, inBit: DIR_S },
      { dr: 0, dc: 1, outBit: DIR_E, inBit: DIR_W },
      { dr: 1, dc: 0, outBit: DIR_S, inBit: DIR_N },
      { dr: 0, dc: -1, outBit: DIR_W, inBit: DIR_E }
    ];
    while (queue.length > 0) {
      const cur = queue.shift();
      const curMask = getTileMask(tiles[cur.r][cur.c]);
      for (const d of dirs) {
        if (!(curMask & d.outBit)) continue;
        const nr = cur.r + d.dr;
        const nc = cur.c + d.dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const neighbor = tiles[nr][nc];
        if (neighbor.powered) continue;
        if (getTileMask(neighbor) & d.inBit) {
          neighbor.powered = true;
          queue.push({ r: nr, c: nc });
        }
      }
    }
    const exitTile = tiles[exitRow][size - 1];
    state.solved = exitTile.powered && Boolean(getTileMask(exitTile) & DIR_E);
    return state.solved;
  }

  // src/systems/ui.ts
  var UISystem = class extends eventemitter3_default {
    audio;
    // DOM references
    uiRoot = document.getElementById("ui-root");
    titleScreen = document.getElementById("title-screen");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    statusWrap = document.getElementById("status-banner-wrap");
    bannerOvercharge = document.getElementById("banner-overcharge");
    bannerDegraded = document.getElementById("banner-degraded");
    hudPhase = document.getElementById("hud-phase");
    hudScore = document.getElementById("hud-score");
    hudMapPct = document.getElementById("hud-map-pct");
    barMap = document.getElementById("bar-map");
    hudHull = document.getElementById("hud-hull");
    barHull = document.getElementById("bar-hull");
    hudRad = document.getElementById("hud-rad");
    barRad = document.getElementById("bar-rad");
    hudDepth = document.getElementById("hud-depth");
    hudVel = document.getElementById("hud-vel");
    logCount = document.getElementById("log-count");
    instMag = document.getElementById("inst-mag");
    instGrav = document.getElementById("inst-grav");
    instThr = document.getElementById("inst-thr");
    btnDive = document.getElementById("btn-dive");
    btnRaise = document.getElementById("btn-raise");
    btnScan = document.getElementById("btn-scan");
    btnReroute = document.getElementById("btn-reroute");
    btnMute = document.getElementById("btn-mute");
    hintBar = document.getElementById("hint-bar");
    // Non-blocking Tutorial Strip
    tutorialStrip = document.getElementById("tutorial-strip");
    tutKicker = document.getElementById("tut-kicker");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutDots = document.getElementById("tut-dots");
    btnTutNext = document.getElementById("btn-tut-next");
    modalDiscovery = document.getElementById("modal-discovery");
    discKicker = document.getElementById("disc-kicker");
    discTitle = document.getElementById("disc-title");
    discBody = document.getElementById("disc-body");
    discFact = document.getElementById("disc-fact");
    modalPuzzle = document.getElementById("modal-puzzle");
    puzzleTitle = document.getElementById("puzzle-title");
    puzzleGrid = document.getElementById("puzzle-grid");
    puzzleTargetBadge = document.getElementById("puzzle-target-badge");
    puzzleTargetName = document.getElementById("puzzle-target-name");
    modalLog = document.getElementById("modal-log");
    logList = document.getElementById("log-list");
    modalEnd = document.getElementById("modal-end");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endBody = document.getElementById("end-body");
    endScore = document.getElementById("end-score");
    endMap = document.getElementById("end-map");
    endConcepts = document.getElementById("end-concepts");
    endPuzzles = document.getElementById("end-puzzles");
    endRank = document.getElementById("end-rank");
    btnEndContinue = document.getElementById("btn-end-continue");
    // State
    tutorialIndex = 0;
    activePuzzle = null;
    activePuzzleInst = "magnetometer";
    discoveredSet = /* @__PURE__ */ new Set();
    modalOpenCount = 0;
    isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    thrustState = 0;
    constructor(audio) {
      super();
      this.audio = audio;
      this.applyDeviceCopy();
      this.bindEvents();
      this.syncMuteLabel();
    }
    applyDeviceCopy() {
      if (this.isCoarse) {
        this.btnDive.innerHTML = "DIVE<small>INWARD</small>";
        this.btnRaise.innerHTML = "RAISE<small>OUTWARD</small>";
        this.btnScan.innerHTML = "SCAN<small>PULSE</small>";
        this.btnReroute.innerHTML = "REROUTE<small>FIX</small>";
        this.hintBar.innerHTML = "Tap <strong>DIVE / RAISE</strong> or drag \xB7 Tap <strong>SCAN</strong> near targets";
      }
    }
    bindEvents() {
      document.getElementById("btn-start").addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.play("uiClick");
        this.emit("start", { skipTutorial: false });
      });
      document.getElementById("btn-title-log").addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.play("uiClick");
        this.openMissionLog();
      });
      document.getElementById("btn-log").addEventListener("click", () => {
        this.audio.play("uiClick");
        this.openMissionLog();
      });
      document.getElementById("btn-help").addEventListener("click", () => {
        this.audio.play("uiClick");
        this.openTutorial(0);
      });
      this.btnMute.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteLabel();
      });
      [this.instMag, this.instGrav, this.instThr].forEach((el) => {
        el.addEventListener("click", () => {
          if (!el.classList.contains("degraded")) return;
          const inst = el.dataset.inst;
          this.audio.play("uiClick");
          this.emit("openPuzzle", { instrument: inst });
        });
      });
      this.bannerDegraded.addEventListener("click", () => {
        this.audio.play("uiClick");
        this.emit("openPuzzle", {});
      });
      this.btnReroute.addEventListener("click", () => {
        this.audio.play("uiClick");
        this.emit("openPuzzle", {});
      });
      const bindThrustBtn = (btn, dir) => {
        const start = (e) => {
          e.preventDefault();
          void this.audio.unlockAndStartBgm();
          this.thrustState = dir;
          btn.classList.add("active");
          this.emit("thrust", { dir });
        };
        const stop = (e) => {
          e.preventDefault();
          btn.classList.remove("active");
          if (this.thrustState === dir) {
            this.thrustState = 0;
            this.emit("thrust", { dir: 0 });
          }
        };
        btn.addEventListener("pointerdown", start);
        btn.addEventListener("pointerup", stop);
        btn.addEventListener("pointerleave", stop);
        btn.addEventListener("pointercancel", stop);
      };
      bindThrustBtn(this.btnDive, -1);
      bindThrustBtn(this.btnRaise, 1);
      this.btnScan.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        void this.audio.unlockAndStartBgm();
        this.btnScan.classList.add("active");
        this.emit("scan");
        setTimeout(() => this.btnScan.classList.remove("active"), 140);
      });
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.audio.play("uiClick");
        this.closeTutorial();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.play("uiClick");
        if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
          this.tutorialIndex += 1;
          this.renderTutorialStep();
        } else {
          this.closeTutorial();
        }
      });
      document.getElementById("btn-disc-ok").addEventListener("click", () => {
        this.audio.play("uiClick");
        this.closeDiscovery();
      });
      document.getElementById("btn-puzzle-close").addEventListener("click", () => {
        this.audio.play("uiClick");
        this.closePuzzle();
      });
      document.getElementById("btn-log-close").addEventListener("click", () => {
        this.audio.play("uiClick");
        this.closeMissionLog();
      });
      document.getElementById("btn-end-restart").addEventListener("click", () => {
        this.audio.play("uiClick");
        this.hideEndScreen();
        this.emit("restart");
      });
      this.btnEndContinue.addEventListener("click", () => {
        this.audio.play("uiClick");
        this.hideEndScreen();
        this.emit("continueEndless");
      });
    }
    syncMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    setModalDelta(delta) {
      this.modalOpenCount = Math.max(0, this.modalOpenCount + delta);
      const hasModal = this.modalOpenCount > 0;
      this.uiRoot.classList.toggle("hidden", hasModal);
      this.emit("pauseChange", { paused: hasModal });
    }
    isModalOpen() {
      return this.modalOpenCount > 0;
    }
    showTitle() {
      this.titleScreen.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.statusWrap.classList.add("hidden");
      this.closeTutorial();
      this.hideEndScreen();
    }
    showGameplayHud() {
      this.titleScreen.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
      this.statusWrap.classList.remove("hidden");
    }
    updateHud(snap) {
      this.discoveredSet = new Set(snap.discoveredConcepts);
      this.hudPhase.textContent = snap.phaseName;
      this.hudScore.textContent = `${snap.score} DATA`;
      const mapPct = Math.round(snap.mapProgress);
      this.hudMapPct.textContent = `${mapPct}% (${snap.nodesMapped}/${snap.totalNodes})`;
      this.barMap.style.width = `${Math.min(100, mapPct)}%`;
      const hull = Math.round(snap.hull);
      this.hudHull.textContent = `${hull}%`;
      this.barHull.style.width = `${Math.max(0, Math.min(100, hull))}%`;
      this.barHull.classList.toggle("warn", hull <= 60 && hull > 30);
      this.barHull.classList.toggle("crit", hull <= 30);
      const rad = Math.round(snap.radiation);
      this.hudRad.textContent = `${rad}%`;
      this.barRad.style.width = `${Math.max(0, Math.min(100, rad))}%`;
      if (snap.depthKm >= 0) {
        this.hudDepth.textContent = `+${Math.round(snap.depthKm).toLocaleString()} km`;
        this.hudDepth.style.color = "#8df5ff";
      } else {
        this.hudDepth.textContent = `${Math.round(snap.depthKm).toLocaleString()} km H\u2082`;
        this.hudDepth.style.color = "#2ef2a5";
      }
      this.hudVel.textContent = `${snap.velocityKms.toFixed(1)} km/s`;
      this.logCount.textContent = `${snap.discoveredConcepts.length}/${CONCEPT_ORDER.length}`;
      this.instMag.classList.toggle("degraded", !snap.instruments.magnetometer);
      this.instGrav.classList.toggle("degraded", !snap.instruments.gravity);
      this.instThr.classList.toggle("degraded", !snap.instruments.thrusters);
      const anyDegraded = !snap.instruments.magnetometer || !snap.instruments.gravity || !snap.instruments.thrusters;
      this.bannerDegraded.classList.toggle("hidden", !anyDegraded);
      this.btnReroute.classList.toggle("hidden", !anyDegraded);
      if (snap.overchargeSec > 0) {
        this.bannerOvercharge.classList.remove("hidden");
        this.bannerOvercharge.textContent = `\u26A1 OVERCHARGE BOOST (${snap.overchargeSec.toFixed(1)}s) \xB7 2\xD7 DATA & SHIELD`;
      } else {
        this.bannerOvercharge.classList.add("hidden");
      }
    }
    openTutorial(step = 0) {
      this.tutorialIndex = step;
      this.renderTutorialStep();
      this.tutorialStrip.classList.remove("hidden");
      this.hintBar.classList.add("hidden");
    }
    renderTutorialStep() {
      const s = TUTORIAL_STEPS[this.tutorialIndex];
      this.tutKicker.textContent = `STEP ${this.tutorialIndex + 1}/${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = s.title;
      this.tutBody.textContent = `${s.body} ${s.tip}`;
      this.btnTutNext.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? "Done" : "Next";
      this.tutDots.innerHTML = "";
      TUTORIAL_STEPS.forEach((_, idx) => {
        const dot = document.createElement("span");
        dot.className = idx === this.tutorialIndex ? "step-dot active" : "step-dot";
        this.tutDots.appendChild(dot);
      });
    }
    closeTutorial() {
      if (this.tutorialStrip.classList.contains("hidden")) return;
      this.tutorialStrip.classList.add("hidden");
      this.hintBar.classList.remove("hidden");
    }
    showDiscovery(conceptId) {
      if (!this.modalDiscovery.classList.contains("hidden")) return;
      const concept = EDUCATIONAL_CONCEPTS[conceptId];
      this.discoveredSet.add(conceptId);
      this.discKicker.textContent = `NEW CONCEPT \xB7 ${concept.shortTag}`;
      this.discTitle.textContent = concept.title;
      this.discBody.textContent = concept.definition;
      this.discFact.innerHTML = `<strong>Real-World Connection:</strong> ${concept.realWorldFact.replace("Real Juno Fact: ", "")}`;
      this.modalDiscovery.classList.remove("hidden");
      this.setModalDelta(1);
    }
    closeDiscovery() {
      if (this.modalDiscovery.classList.contains("hidden")) return;
      this.modalDiscovery.classList.add("hidden");
      this.setModalDelta(-1);
    }
    openCircuitPuzzle(instrument, phase) {
      if (!this.modalPuzzle.classList.contains("hidden")) return;
      this.activePuzzleInst = instrument;
      const gridSize = phase >= 3 ? 4 : 3;
      this.activePuzzle = generateCircuitPuzzle(gridSize);
      const meta = INSTRUMENT_META[instrument];
      this.puzzleTitle.textContent = `Reroute Power \u2192 ${meta.name}`;
      this.puzzleTargetName.innerHTML = `${meta.short}<br>ONLINE`;
      this.puzzleTargetBadge.classList.remove("powered");
      this.renderPuzzleGrid();
      this.modalPuzzle.classList.remove("hidden");
      this.setModalDelta(1);
    }
    renderPuzzleGrid() {
      if (!this.activePuzzle) return;
      const { size, tiles, entryRow, exitRow, solved } = this.activePuzzle;
      this.puzzleGrid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
      this.puzzleGrid.innerHTML = "";
      this.puzzleTargetBadge.classList.toggle("powered", solved);
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const tile = tiles[r][c];
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `circuit-cell${tile.powered ? " powered" : ""}`;
          btn.setAttribute("aria-label", `Circuit tile row ${r + 1} col ${c + 1}`);
          btn.innerHTML = this.buildTileSvg(
            getTileMask(tile),
            tile.powered,
            c === 0 && r === entryRow,
            c === size - 1 && r === exitRow
          );
          btn.addEventListener("click", () => {
            if (!this.activePuzzle || this.activePuzzle.solved) return;
            this.audio.play("puzzleClick", { jitter: 0.08 });
            const justSolved = rotateCircuitTile(this.activePuzzle, r, c);
            this.renderPuzzleGrid();
            if (justSolved) {
              this.audio.play("puzzleSuccess");
              setTimeout(() => {
                this.closePuzzle();
                this.emit("puzzleSolved", { instrument: this.activePuzzleInst });
              }, 420);
            }
          });
          this.puzzleGrid.appendChild(btn);
        }
      }
    }
    buildTileSvg(mask, powered, isEntry, isExit) {
      const stroke = powered ? "#38e2ff" : "#536ca8";
      const glow = powered ? 'filter="drop-shadow(0 0 4px #38e2ff)"' : "";
      const lines = [];
      if (mask & DIR_N) lines.push('<line x1="32" y1="32" x2="32" y2="2" />');
      if (mask & DIR_E) lines.push('<line x1="32" y1="32" x2="62" y2="32" />');
      if (mask & DIR_S) lines.push('<line x1="32" y1="32" x2="32" y2="62" />');
      if (mask & DIR_W) lines.push('<line x1="32" y1="32" x2="2" y2="32" />');
      const entryMarker = isEntry ? '<polygon points="2,24 12,32 2,40" fill="#ffb020" />' : "";
      const exitMarker = isExit ? `<polygon points="52,24 62,32 52,40" fill="${powered ? "#2ef2a5" : "#ff3b9a"}" />` : "";
      return `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <g stroke="${stroke}" stroke-width="8" stroke-linecap="round" ${glow}>
          ${lines.join("")}
        </g>
        <circle cx="32" cy="32" r="7" fill="${powered ? "#d8fbff" : "#314578"}" stroke="${stroke}" stroke-width="2" />
        ${entryMarker}
        ${exitMarker}
      </svg>
    `;
    }
    closePuzzle() {
      if (this.modalPuzzle.classList.contains("hidden")) return;
      this.modalPuzzle.classList.add("hidden");
      this.activePuzzle = null;
      this.setModalDelta(-1);
    }
    openMissionLog() {
      if (!this.modalLog.classList.contains("hidden")) return;
      this.logList.innerHTML = "";
      for (const id of CONCEPT_ORDER) {
        const c = EDUCATIONAL_CONCEPTS[id];
        const unlocked = this.discoveredSet.has(id);
        const item = document.createElement("div");
        item.className = `log-entry${unlocked ? "" : " locked"}`;
        if (unlocked) {
          item.innerHTML = `
          <h4><span>${c.title}</span><small style="color:#2ef2a5;font-size:11px;">MAPPED</small></h4>
          <p>${c.definition}</p>
          <p class="log-fact">\u2605 ${c.realWorldFact}</p>
        `;
        } else {
          item.innerHTML = `
          <h4><span>??? (${c.shortTag})</span><small style="color:#9eb9d9;font-size:11px;">UNDISCOVERED</small></h4>
          <p>Hint: ${c.unlockHint}</p>
        `;
        }
        this.logList.appendChild(item);
      }
      this.modalLog.classList.remove("hidden");
      this.setModalDelta(1);
    }
    closeMissionLog() {
      if (this.modalLog.classList.contains("hidden")) return;
      this.modalLog.classList.add("hidden");
      this.setModalDelta(-1);
    }
    showEndScreen(victory, snap) {
      this.endKicker.textContent = victory ? "JUNO MISSION COMPLETE" : "SAFE MODE ENGAGED";
      this.endTitle.textContent = victory ? "Jupiter\u2019s Magnetosphere Mapped!" : "Radiation Limit Reached";
      this.endBody.textContent = victory ? "Incredible piloting, Navigator! You plunged 15,000 km into Jupiter\u2019s liquid metallic hydrogen dynamo, ducked beneath its lethal radiation belts, and mapped its polar auroras and fuzzy core." : "Intense equatorial radiation forced Juno into Safe Mode to protect its titanium vault. Try diving deeper under the radiation torus and rerouting power when spikes occur!";
      this.endScore.textContent = `${snap.score}`;
      this.endMap.textContent = `${Math.round(snap.mapProgress)}%`;
      this.endConcepts.textContent = `${snap.discoveredConcepts.length}/${CONCEPT_ORDER.length}`;
      this.endPuzzles.textContent = `${snap.puzzlesSolved}`;
      const rank = snap.score >= 2200 ? "Rank: Chief Jovian Dynamo Cartographer" : snap.score >= 1300 ? "Rank: Senior Polar Plunge Navigator" : "Rank: Orbital Magnetosphere Cadet";
      this.endRank.innerHTML = `<strong>${rank}</strong> \u2014 Jupiter\u2019s magnetosphere stretches millions of kilometers into space, powered by its hidden liquid metallic hydrogen ocean.`;
      this.btnEndContinue.classList.toggle("hidden", !victory);
      this.modalEnd.classList.remove("hidden");
      this.setModalDelta(1);
    }
    hideEndScreen() {
      if (this.modalEnd.classList.contains("hidden")) return;
      this.modalEnd.classList.add("hidden");
      this.setModalDelta(-1);
    }
  };

  // src/scenes/OrbitScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var JUPITER_RADIUS = 132;
  var MIN_ORBIT_R = 148;
  var MAX_ORBIT_R = 338;
  var BELT_INNER_R = 194;
  var BELT_OUTER_R = 286;
  var BELT_LAT_LIMIT = 0.48;
  var TOTAL_MISSION_NODES = 12;
  var OrbitScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    // Visual layers
    bgSprite;
    jupiterSprite;
    junoSprite;
    fieldGfx;
    beltGfx;
    auroraGfx;
    orbitGfx;
    nodeGfx;
    fxGfx;
    labelObjects = [];
    // Game State
    screenState = "title";
    paused = false;
    endlessMode = false;
    simTime = 0;
    // Juno Orbital Kinematics
    orbitAngle = -Math.PI / 2;
    // Start above North Pole
    orbitRadius = 248;
    targetRadius = 248;
    radialVel = 0;
    junoX = 0;
    junoY = -248;
    thrustInput = 0;
    keyboardThrust = 0;
    dragActive = false;
    dragStartDist = 0;
    dragStartTargetR = 248;
    // Mission Telemetry & Systems
    score = 0;
    hull = 100;
    radiation = 0;
    nextSpikeThreshold = 42;
    nodesMapped = 0;
    phase = 1;
    puzzlesSolved = 0;
    overchargeSec = 0;
    scanCooldown = 0;
    thrusterSfxTimer = 0;
    radSfxTimer = 0;
    hudSyncTimer = 0;
    safeGapStreak = 0;
    instruments = {
      magnetometer: true,
      gravity: true,
      thrusters: true
    };
    discovered = /* @__PURE__ */ new Set();
    scienceNodes = [];
    scanWaves = [];
    callouts = [];
    torusParticles = [];
    // Keyboard
    cursors;
    keys;
    prevGamepadScan = false;
    prevGamepadRepair = false;
    // Bound resize handler for clean teardown
    onResizeBound = (gameSize) => {
      this.layoutCamera(gameSize.width, gameSize.height);
    };
    constructor() {
      super({ key: "OrbitScene" });
    }
    bindExternalSystems(audio, ui) {
      this.audio = audio;
      this.ui = ui;
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_bg.png");
      this.load.image("jupiter", "assets/sprites/jupiter_cutaway.png");
      this.load.image("juno", "assets/sprites/juno_probe.png");
    }
    create() {
      this.screenState = "title";
      this.paused = false;
      this.endlessMode = false;
      this.simTime = 0;
      this.labelObjects = [];
      this.scanWaves = [];
      this.callouts = [];
      this.scienceNodes = [];
      this.bgSprite = this.add.image(0, 0, "space_bg").setDepth(0);
      this.fieldGfx = this.add.graphics().setDepth(2);
      this.auroraGfx = this.add.graphics().setDepth(3);
      this.jupiterSprite = this.add.image(0, 0, "jupiter").setDepth(4);
      const jupiterScale = JUPITER_RADIUS * 2 / 512;
      this.jupiterSprite.setScale(jupiterScale);
      this.beltGfx = this.add.graphics().setDepth(5);
      this.orbitGfx = this.add.graphics().setDepth(6);
      this.nodeGfx = this.add.graphics().setDepth(7);
      this.junoSprite = this.add.image(0, -this.orbitRadius, "juno").setDepth(9);
      this.junoSprite.setScale(58 / 256);
      this.fxGfx = this.add.graphics().setDepth(10);
      this.createWorldLabels();
      this.torusParticles = [];
      const beltColors = [16726938, 16756768, 3728127, 12616956];
      for (let i = 0; i < 64; i++) {
        this.torusParticles.push({
          side: i % 2 === 0 ? 1 : -1,
          offsetAngle: Math.random() * Math.PI * 2,
          orbitR: 0.2 + Math.random() * 0.8,
          speed: (0.9 + Math.random() * 1.4) * (i % 2 === 0 ? 1 : -1),
          size: 1.8 + Math.random() * 2.6,
          color: beltColors[i % beltColors.length]
        });
      }
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          R: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R),
          L: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.L),
          M: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screenState !== "playing" || this.paused) return;
        void this.audio.unlockAndStartBgm();
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.dragActive = true;
        this.dragStartDist = Math.hypot(worldPt.x, worldPt.y);
        this.dragStartTargetR = this.targetRadius;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.dragActive || this.screenState !== "playing" || this.paused) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const curDist = Math.hypot(worldPt.x, worldPt.y);
        const delta = (curDist - this.dragStartDist) * 0.9;
        this.targetRadius = import_phaser.default.Math.Clamp(this.dragStartTargetR + delta, MIN_ORBIT_R, MAX_ORBIT_R);
      });
      const endDrag = () => {
        this.dragActive = false;
      };
      this.input.on("pointerup", endDrag);
      this.input.on("pointerupoutside", endDrag);
      this.layoutCamera(this.scale.width, this.scale.height);
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResizeBound);
      });
      this.updateJunoPosition();
      this.renderSceneLayers();
      this.ui.showTitle();
    }
    createWorldLabels() {
      const style = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#8df5ff",
        stroke: "#050817",
        strokeThickness: 3,
        align: "center"
      };
      const makeLabel = (x, y, text, color = "#8df5ff") => {
        const t = this.add.text(x, y, text, { ...style, color }).setOrigin(0.5).setDepth(8).setAlpha(0.82);
        this.labelObjects.push(t);
        return t;
      };
      makeLabel(0, -172, "NORTH X-RAY AURORA", "#67e8f9");
      makeLabel(0, 172, "SOUTH X-RAY AURORA", "#67e8f9");
      makeLabel(-242, 0, "RADIATION\nTORUS", "#ff80c0");
      makeLabel(242, 0, "RADIATION\nTORUS", "#ff80c0");
      makeLabel(46, -42, "METALLIC H\u2082\nDYNAMO", "#a5f3fc");
      makeLabel(168, 22, "SAFE\nGAP", "#2ef2a5");
      makeLabel(-168, 22, "SAFE\nGAP", "#2ef2a5");
    }
    layoutCamera(width, height) {
      const cam = this.cameras.main;
      if (!cam) return;
      cam.centerOn(0, 0);
      const minDim = Math.min(width, height);
      const zoom = import_phaser.default.Math.Clamp(minDim / 730, 0.48, 1.35);
      cam.setZoom(zoom);
      if (this.bgSprite) {
        const worldW = width / zoom;
        const worldH = height / zoom;
        const scaleX = worldW / 2048;
        const scaleY = worldH / 1024;
        this.bgSprite.setScale(Math.max(scaleX, scaleY) * 1.05);
      }
    }
    // Public API called by UI & window.game
    startNewMission(skipTutorial = false) {
      this.screenState = "playing";
      this.endlessMode = false;
      this.score = 0;
      this.hull = 100;
      this.radiation = 0;
      this.nextSpikeThreshold = 42;
      this.nodesMapped = 0;
      this.phase = 1;
      this.puzzlesSolved = 0;
      this.overchargeSec = 0;
      this.scanCooldown = 0;
      this.safeGapStreak = 0;
      this.orbitAngle = -Math.PI / 2 - 0.15;
      this.orbitRadius = 246;
      this.targetRadius = 246;
      this.radialVel = 0;
      this.instruments = {
        magnetometer: true,
        gravity: true,
        thrusters: true
      };
      this.discovered.clear();
      this.scanWaves = [];
      this.clearCallouts();
      this.spawnPhaseNodes(1);
      this.ui.showGameplayHud();
      this.syncHud();
      if (!skipTutorial) {
        this.ui.openTutorial(0);
      }
    }
    enableEndlessMode() {
      this.endlessMode = true;
      this.screenState = "playing";
      this.hull = Math.max(this.hull, 65);
      this.spawnPhaseNodes(3);
      this.syncHud();
    }
    setPaused(p) {
      this.paused = p;
    }
    setTouchThrust(dir) {
      this.thrustInput = dir;
    }
    triggerScan() {
      if (this.screenState !== "playing" || this.paused) return;
      if (this.scanCooldown > 0) return;
      this.scanCooldown = 0.45;
      this.audio.play("scan", { jitter: 0.06 });
      const baseRange = this.instruments.magnetometer ? 86 : 54;
      const scanRange = this.overchargeSec > 0 ? baseRange * 1.32 : baseRange;
      this.scanWaves.push({
        x: this.junoX,
        y: this.junoY,
        radius: 14,
        maxRadius: scanRange,
        alpha: 0.95,
        color: this.overchargeSec > 0 ? 3076773 : 3728127
      });
      let mappedAny = false;
      for (const node of this.scienceNodes) {
        if (node.scanned) continue;
        const nx = Math.cos(node.angle) * node.radius;
        const ny = Math.sin(node.angle) * node.radius;
        const dist = Math.hypot(nx - this.junoX, ny - this.junoY);
        if (dist <= scanRange) {
          this.completeNodeScan(node, nx, ny);
          mappedAny = true;
        }
      }
      if (!mappedAny) {
        this.spawnCallout(this.junoX, this.junoY - 24, "PING \xB7 NO TARGET IN RANGE", "#9eb9d9");
      }
    }
    completeNodeScan(node, nx, ny) {
      node.scanned = true;
      node.scanProgress = 1;
      this.nodesMapped += 1;
      let mult = this.overchargeSec > 0 ? 2 : 1;
      if (!this.instruments.gravity && node.kind === "gravity") {
        mult *= 0.6;
      }
      const gained = Math.round(node.value * mult);
      this.score += gained;
      if (node.kind === "aurora") {
        this.audio.play("aurora");
        this.unlockConcept("polar_auroras");
      } else if (node.kind === "dynamo") {
        this.audio.play("discovery");
        this.unlockConcept("metallic_hydrogen");
      } else {
        this.audio.play("discovery");
        this.unlockConcept("fuzzy_core");
      }
      if (this.nodesMapped >= 3) {
        this.unlockConcept("magnetosphere");
      }
      this.spawnCallout(nx, ny - 18, `+${gained} DATA \xB7 ${node.label}`, "#2ef2a5");
      if (navigator.vibrate) {
        navigator.vibrate(15);
      }
      const remaining = this.scienceNodes.filter((n) => !n.scanned).length;
      if (remaining === 0) {
        if (!this.endlessMode && this.nodesMapped >= TOTAL_MISSION_NODES) {
          this.screenState = "gameover";
          this.syncHud();
          this.ui.showEndScreen(true, this.buildHudSnapshot());
          return;
        }
        this.phase = Math.min(3, this.phase + 1);
        this.spawnPhaseNodes(this.phase);
        this.spawnCallout(0, -195, PHASE_NAMES[this.phase], "#38e2ff");
      }
      this.syncHud();
    }
    requestOpenPuzzle(preferred) {
      if (this.screenState !== "playing") return;
      const degradedList = [];
      if (!this.instruments.magnetometer) degradedList.push("magnetometer");
      if (!this.instruments.gravity) degradedList.push("gravity");
      if (!this.instruments.thrusters) degradedList.push("thrusters");
      const target = preferred && !this.instruments[preferred] ? preferred : degradedList[0] ?? preferred ?? "magnetometer";
      this.unlockConcept("circuit_vault");
      this.ui.openCircuitPuzzle(target, this.phase);
    }
    onPuzzleSolved(instrument) {
      this.instruments[instrument] = true;
      this.puzzlesSolved += 1;
      this.score += 150;
      this.hull = Math.min(100, this.hull + 16);
      this.radiation = Math.max(0, this.radiation - 35);
      this.overchargeSec = 10;
      this.spawnCallout(this.junoX, this.junoY - 26, "\u26A1 OVERCHARGE +150 DATA!", "#2ef2a5");
      this.syncHud();
    }
    unlockConcept(id) {
      if (this.discovered.has(id)) return;
      this.discovered.add(id);
      if (!this.ui.isModalOpen() && this.screenState === "playing") {
        this.ui.showDiscovery(id);
      }
      this.syncHud();
    }
    spawnPhaseNodes(phase) {
      const specs = phase === 1 ? [
        { kind: "aurora", angle: -Math.PI / 2 + 0.22, radius: 174, label: "NORTH X-RAY AURORA", value: 110 },
        { kind: "aurora", angle: Math.PI / 2 - 0.18, radius: 174, label: "SOUTH X-RAY AURORA", value: 110 },
        { kind: "dynamo", angle: 0.12, radius: 168, label: "METALLIC H\u2082 DYNAMO", value: 140 },
        { kind: "dynamo", angle: Math.PI - 0.14, radius: 168, label: "DYNAMO FLUX NODE", value: 140 }
      ] : phase === 2 ? [
        { kind: "dynamo", angle: -0.08, radius: 162, label: "EQUATORIAL DYNAMO", value: 160 },
        { kind: "gravity", angle: Math.PI + 0.06, radius: 160, label: "GRAVITY ANOMALY", value: 170 },
        { kind: "aurora", angle: -Math.PI / 2 - 0.22, radius: 166, label: "POLAR STORM RIBBON", value: 130 },
        { kind: "gravity", angle: Math.PI / 2 + 0.2, radius: 168, label: "SOUTH GRAVITY WELL", value: 150 }
      ] : [
        { kind: "gravity", angle: 0.04, radius: 156, label: "15,000 KM FUZZY CORE", value: 210 },
        { kind: "dynamo", angle: Math.PI - 0.05, radius: 156, label: "DEEP DYNAMO CURRENT", value: 200 },
        { kind: "aurora", angle: -Math.PI / 2 + 0.1, radius: 160, label: "X-RAY AURORA CORE", value: 175 },
        { kind: "gravity", angle: Math.PI / 2 - 0.08, radius: 158, label: "CORE MASS HARMONIC", value: 210 }
      ];
      this.scienceNodes = specs.map((s, idx) => ({
        id: `p${phase}_n${idx}_${Date.now()}`,
        kind: s.kind,
        angle: s.angle,
        radius: s.radius,
        scanned: false,
        scanProgress: 0,
        pulsePhase: idx * 1.4,
        label: s.label,
        value: s.value
      }));
    }
    isPointInRadiationBelt(angle, radius) {
      return Math.abs(Math.sin(angle)) < BELT_LAT_LIMIT && radius >= BELT_INNER_R && radius <= BELT_OUTER_R;
    }
    isPointInSafeGap(angle, radius) {
      return Math.abs(Math.sin(angle)) < BELT_LAT_LIMIT && radius < BELT_INNER_R;
    }
    // Deterministic simulation tick (used by both Phaser update and window.game.sim)
    stepSimulation(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.simTime += clampedDt;
      if (this.screenState === "title") {
        this.orbitAngle += clampedDt * 0.42;
        this.orbitRadius = 225 + Math.sin(this.simTime * 0.7) * 42;
        this.updateJunoPosition();
        this.renderSceneLayers();
        return;
      }
      if (this.screenState !== "playing" || this.paused) {
        this.renderSceneLayers();
        return;
      }
      if (this.scanCooldown > 0) this.scanCooldown = Math.max(0, this.scanCooldown - clampedDt);
      if (this.overchargeSec > 0) this.overchargeSec = Math.max(0, this.overchargeSec - clampedDt);
      if (this.thrusterSfxTimer > 0) this.thrusterSfxTimer = Math.max(0, this.thrusterSfxTimer - clampedDt);
      if (this.radSfxTimer > 0) this.radSfxTimer = Math.max(0, this.radSfxTimer - clampedDt);
      const activeThrust = this.keyboardThrust !== 0 ? this.keyboardThrust : this.thrustInput;
      const thrustRate = this.instruments.thrusters ? 135 : 80;
      if (activeThrust !== 0) {
        this.targetRadius = import_phaser.default.Math.Clamp(
          this.targetRadius + activeThrust * thrustRate * clampedDt,
          MIN_ORBIT_R,
          MAX_ORBIT_R
        );
        if (this.thrusterSfxTimer <= 0) {
          this.audio.play("thruster", { volume: 0.35, jitter: 0.08 });
          this.thrusterSfxTimer = 0.24;
        }
      }
      const springK = this.instruments.thrusters ? 7.5 : 4.2;
      const diff = this.targetRadius - this.orbitRadius;
      this.radialVel += diff * springK * clampedDt;
      this.radialVel *= Math.pow(0.08, clampedDt);
      this.orbitRadius = import_phaser.default.Math.Clamp(this.orbitRadius + this.radialVel * clampedDt, MIN_ORBIT_R, MAX_ORBIT_R);
      const speedFactor = Math.pow(235 / this.orbitRadius, 1.15);
      const angularSpeed = 0.56 * speedFactor;
      this.orbitAngle += angularSpeed * clampedDt;
      this.updateJunoPosition();
      const inBelt = this.isPointInRadiationBelt(this.orbitAngle, this.orbitRadius);
      const inGap = this.isPointInSafeGap(this.orbitAngle, this.orbitRadius);
      if (inBelt) {
        this.safeGapStreak = 0;
        const shieldMult = this.overchargeSec > 0 ? 0.2 : 1;
        this.radiation = Math.min(100, this.radiation + 26 * shieldMult * clampedDt);
        this.hull = Math.max(0, this.hull - 11.5 * shieldMult * clampedDt);
        if (this.radSfxTimer <= 0) {
          this.audio.play("radiation", { volume: 0.55, jitter: 0.1 });
          this.radSfxTimer = 0.38;
        }
        if (!this.discovered.has("radiation_belts") && this.radiation > 18) {
          this.unlockConcept("radiation_belts");
        }
        if (this.radiation >= this.nextSpikeThreshold && this.overchargeSec <= 0) {
          this.triggerRadiationSpike();
          this.nextSpikeThreshold = Math.min(95, this.nextSpikeThreshold + 28);
        }
      } else {
        this.radiation = Math.max(0, this.radiation - 9.5 * clampedDt);
        if (this.radiation < 25) {
          this.nextSpikeThreshold = 42;
        }
        if (inGap) {
          this.safeGapStreak += clampedDt;
          if (this.safeGapStreak > 1.2 && !this.discovered.has("radiation_belts")) {
            this.unlockConcept("radiation_belts");
          }
        }
      }
      if (this.hull <= 0) {
        this.hull = 0;
        this.screenState = "gameover";
        this.syncHud();
        this.ui.showEndScreen(false, this.buildHudSnapshot());
        return;
      }
      for (let i = this.scanWaves.length - 1; i >= 0; i--) {
        const w = this.scanWaves[i];
        w.radius += 260 * clampedDt;
        w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);
        if (w.radius >= w.maxRadius) {
          this.scanWaves.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life += clampedDt;
        c.y += c.vy * clampedDt;
        c.text.setPosition(c.x, c.y);
        c.text.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
        if (c.life >= c.maxLife) {
          c.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
      this.hudSyncTimer += clampedDt;
      if (this.hudSyncTimer >= 0.08) {
        this.hudSyncTimer = 0;
        this.syncHud();
      }
      this.renderSceneLayers();
    }
    triggerRadiationSpike() {
      const candidates = [];
      if (this.instruments.magnetometer) candidates.push("magnetometer");
      if (this.instruments.gravity) candidates.push("gravity");
      if (this.instruments.thrusters) candidates.push("thrusters");
      if (candidates.length === 0) return;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      this.instruments[chosen] = false;
      this.cameras.main.shake(220, 8e-3);
      this.spawnCallout(this.junoX, this.junoY - 26, `\u26A1 RADIATION SPIKE! ${chosen.toUpperCase()} DEGRADED`, "#ff3b9a");
      this.syncHud();
    }
    updateJunoPosition() {
      this.junoX = Math.cos(this.orbitAngle) * this.orbitRadius;
      this.junoY = Math.sin(this.orbitAngle) * this.orbitRadius;
      this.junoSprite.setPosition(this.junoX, this.junoY);
      this.junoSprite.setRotation(this.orbitAngle + Math.PI / 2);
    }
    spawnCallout(x, y, msg, color) {
      const text = this.add.text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color,
        stroke: "#050817",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(12);
      this.callouts.push({ x, y, vy: -26, text, life: 0, maxLife: 1.55 });
    }
    clearCallouts() {
      this.callouts.forEach((c) => c.text.destroy());
      this.callouts = [];
    }
    renderSceneLayers() {
      this.drawMagneticFieldLines();
      this.drawPolarAuroras();
      this.drawRadiationBelts();
      this.drawOrbitPreview();
      this.drawScienceNodes();
      this.drawEffects();
    }
    drawMagneticFieldLines() {
      const g = this.fieldGfx;
      g.clear();
      const mapRatio = Math.min(1, this.nodesMapped / TOTAL_MISSION_NODES);
      const baseAlpha = 0.24 + mapRatio * 0.36;
      const shells = [195, 255, 325, 395];
      for (let s = 0; s < shells.length; s++) {
        const L = shells[s];
        const pulse = 0.75 + 0.25 * Math.sin(this.simTime * 1.8 - s * 0.9);
        const color = s % 2 === 0 ? 3728127 : 6514417;
        g.lineStyle(1.4 + mapRatio * 0.8, color, baseAlpha * pulse);
        for (const side of [-1, 1]) {
          g.beginPath();
          const steps = 36;
          for (let i = 0; i <= steps; i++) {
            const lat = -Math.PI / 2 + Math.PI * i / steps;
            const r = L * Math.cos(lat) * Math.cos(lat);
            if (r < JUPITER_RADIUS * 0.86) continue;
            const x = side * r * Math.cos(lat);
            const y = r * Math.sin(lat);
            if (i === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          g.strokePath();
        }
      }
    }
    drawPolarAuroras() {
      const g = this.auroraGfx;
      g.clear();
      const poles = [-1, 1];
      const ribbonColors = [3728127, 3076773, 11032055];
      for (const pole of poles) {
        for (let layer = 0; layer < 3; layer++) {
          const alpha = 0.26 + 0.14 * Math.sin(this.simTime * 3.1 + layer * 1.7 + pole);
          g.lineStyle(4.5 - layer, ribbonColors[layer], alpha);
          g.beginPath();
          const spread = 0.42 + layer * 0.08;
          const steps = 20;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const a = pole * (Math.PI / 2) + (t - 0.5) * spread * 2;
            const wave = Math.sin(t * Math.PI * 3 + this.simTime * 4.2 + layer) * 6;
            const r = JUPITER_RADIUS + 8 + layer * 8 + wave * Math.sin(t * Math.PI);
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            if (i === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          g.strokePath();
        }
      }
    }
    drawRadiationBelts() {
      const g = this.beltGfx;
      g.clear();
      const pulse = 0.82 + 0.18 * Math.sin(this.simTime * 3.5);
      const centerR = (BELT_INNER_R + BELT_OUTER_R) / 2;
      const halfThick = (BELT_OUTER_R - BELT_INNER_R) / 2;
      for (const side of [-1, 1]) {
        const cx = side * centerR;
        g.fillStyle(16726938, 0.16 * pulse);
        g.fillEllipse(cx, 0, halfThick * 2.15, 195);
        g.fillStyle(16756768, 0.18 * pulse);
        g.fillEllipse(cx, 0, halfThick * 1.45, 138);
        g.lineStyle(2, 16726938, 0.52 * pulse);
        g.strokeEllipse(cx, 0, halfThick * 2.05, 188);
        g.lineStyle(1.4, 16756768, 0.45);
        g.strokeEllipse(cx, 0, halfThick * 1.25, 120);
      }
      g.lineStyle(1.5, 16726938, 0.24);
      g.strokeEllipse(0, 0, BELT_OUTER_R * 2, 54);
      g.lineStyle(1.2, 3728127, 0.22);
      g.strokeEllipse(0, 0, BELT_INNER_R * 2, 34);
      for (const p of this.torusParticles) {
        const a = p.offsetAngle + this.simTime * p.speed;
        const cx = p.side * centerR + Math.cos(a) * halfThick * 0.85 * p.orbitR;
        const cy = Math.sin(a) * 84 * p.orbitR;
        g.fillStyle(p.color, 0.72);
        g.fillCircle(cx, cy, p.size);
      }
    }
    drawOrbitPreview() {
      const g = this.orbitGfx;
      g.clear();
      g.lineStyle(1.2, 3076773, 0.24);
      g.strokeCircle(0, 0, (MIN_ORBIT_R + BELT_INNER_R) / 2);
      const segments = 26;
      const arcSpan = 1.85;
      for (let i = 0; i < segments; i += 2) {
        const a1 = this.orbitAngle + i / segments * arcSpan;
        const a2 = this.orbitAngle + (i + 1) / segments * arcSpan;
        const r1 = import_phaser.default.Math.Linear(this.orbitRadius, this.targetRadius, Math.min(1, i / 8));
        const r2 = import_phaser.default.Math.Linear(this.orbitRadius, this.targetRadius, Math.min(1, (i + 1) / 8));
        const danger = this.isPointInRadiationBelt(a1, r1);
        const color = danger ? 16726938 : this.overchargeSec > 0 ? 3076773 : 3728127;
        const alpha = (1 - i / segments) * 0.85;
        g.lineStyle(danger ? 3.2 : 2.2, color, alpha);
        g.beginPath();
        g.moveTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
        g.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2);
        g.strokePath();
      }
    }
    drawScienceNodes() {
      const g = this.nodeGfx;
      g.clear();
      if (this.screenState === "title") return;
      for (const node of this.scienceNodes) {
        if (node.scanned) continue;
        const nx = Math.cos(node.angle) * node.radius;
        const ny = Math.sin(node.angle) * node.radius;
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 4.2 + node.pulsePhase);
        const color = node.kind === "aurora" ? 3076773 : node.kind === "dynamo" ? 3728127 : 16498468;
        g.lineStyle(2, color, 0.35 + 0.45 * (1 - pulse));
        g.strokeCircle(nx, ny, 12 + pulse * 14);
        g.fillStyle(color, 0.9);
        g.fillCircle(nx, ny, 6.5);
        g.fillStyle(16777215, 0.9);
        g.fillCircle(nx, ny, 2.8);
        const scanRange = (this.instruments.magnetometer ? 86 : 54) * (this.overchargeSec > 0 ? 1.32 : 1);
        if (Math.hypot(nx - this.junoX, ny - this.junoY) <= scanRange) {
          g.lineStyle(2.5, 16777215, 0.85);
          g.strokeCircle(nx, ny, 21);
        }
      }
    }
    drawEffects() {
      const g = this.fxGfx;
      g.clear();
      for (const w of this.scanWaves) {
        g.lineStyle(3, w.color, w.alpha);
        g.strokeCircle(w.x, w.y, w.radius);
        g.fillStyle(w.color, w.alpha * 0.14);
        g.fillCircle(w.x, w.y, w.radius);
      }
      if (this.overchargeSec > 0 && this.screenState === "playing") {
        const pulse = 0.65 + 0.35 * Math.sin(this.simTime * 10);
        g.lineStyle(2.5, 3076773, 0.75 * pulse);
        g.strokeCircle(this.junoX, this.junoY, 34);
        g.fillStyle(3728127, 0.12 * pulse);
        g.fillCircle(this.junoX, this.junoY, 34);
      }
      if (this.screenState === "playing" && this.isPointInRadiationBelt(this.orbitAngle, this.orbitRadius)) {
        g.lineStyle(2, 16726938, 0.85);
        for (let i = 0; i < 3; i++) {
          const a = Math.random() * Math.PI * 2;
          g.beginPath();
          g.moveTo(this.junoX, this.junoY);
          g.lineTo(this.junoX + Math.cos(a) * 28, this.junoY + Math.sin(a) * 28);
          g.strokePath();
        }
      }
      const activeThrust = this.keyboardThrust !== 0 ? this.keyboardThrust : this.thrustInput;
      if (this.screenState === "playing" && activeThrust !== 0) {
        const plumeAngle = activeThrust < 0 ? this.orbitAngle : this.orbitAngle + Math.PI;
        const px = this.junoX + Math.cos(plumeAngle) * 26;
        const py = this.junoY + Math.sin(plumeAngle) * 26;
        g.lineStyle(4, 3728127, 0.85);
        g.beginPath();
        g.moveTo(this.junoX, this.junoY);
        g.lineTo(px, py);
        g.strokePath();
      }
    }
    pollGamepad() {
      if (!navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const axisY = pad.axes?.[1] ?? 0;
      if (axisY < -0.35 || pad.buttons?.[12]?.pressed) {
        this.keyboardThrust = 1;
      } else if (axisY > 0.35 || pad.buttons?.[13]?.pressed) {
        this.keyboardThrust = -1;
      }
      const scanBtn = Boolean(pad.buttons?.[0]?.pressed);
      if (scanBtn && !this.prevGamepadScan) {
        this.triggerScan();
      }
      this.prevGamepadScan = scanBtn;
      const repairBtn = Boolean(pad.buttons?.[1]?.pressed || pad.buttons?.[2]?.pressed);
      if (repairBtn && !this.prevGamepadRepair) {
        this.requestOpenPuzzle();
      }
      this.prevGamepadRepair = repairBtn;
    }
    update(_time, delta) {
      this.keyboardThrust = 0;
      if (this.screenState === "playing" && !this.paused && this.cursors && this.keys) {
        if (this.cursors.up.isDown || this.keys.W.isDown) {
          this.keyboardThrust = 1;
        } else if (this.cursors.down.isDown || this.keys.S.isDown) {
          this.keyboardThrust = -1;
        }
        if (import_phaser.default.Input.Keyboard.JustDown(this.keys.SPACE)) {
          void this.audio.unlockAndStartBgm();
          this.triggerScan();
        }
        if (import_phaser.default.Input.Keyboard.JustDown(this.keys.R)) {
          this.requestOpenPuzzle();
        }
        if (import_phaser.default.Input.Keyboard.JustDown(this.keys.L)) {
          this.ui.openMissionLog();
        }
        if (import_phaser.default.Input.Keyboard.JustDown(this.keys.M)) {
          this.audio.toggleMute();
        }
        this.pollGamepad();
      }
      this.stepSimulation(delta / 1e3);
    }
    buildHudSnapshot() {
      const norm = (this.orbitRadius - MIN_ORBIT_R) / (MAX_ORBIT_R - MIN_ORBIT_R);
      const depthKm = -15e3 + norm * 57e3;
      const velocityKms = 34 + (1 - norm) * 24.5;
      return {
        screen: this.screenState,
        score: this.score,
        hull: this.hull,
        radiation: this.radiation,
        mapProgress: Math.min(100, this.nodesMapped / TOTAL_MISSION_NODES * 100),
        nodesMapped: this.nodesMapped,
        totalNodes: TOTAL_MISSION_NODES,
        phase: this.phase,
        phaseName: PHASE_NAMES[this.phase] ?? PHASE_NAMES[3],
        depthKm,
        velocityKms,
        instruments: { ...this.instruments },
        overchargeSec: this.overchargeSec,
        puzzlesSolved: this.puzzlesSolved,
        discoveredConcepts: Array.from(this.discovered),
        inRadiationBelt: this.isPointInRadiationBelt(this.orbitAngle, this.orbitRadius),
        inSafePlungeGap: this.isPointInSafeGap(this.orbitAngle, this.orbitRadius)
      };
    }
    syncHud() {
      if (this.ui) {
        this.ui.updateHud(this.buildHudSnapshot());
      }
    }
    getDebugState() {
      const snap = this.buildHudSnapshot();
      return {
        screen: this.screenState,
        score: this.score,
        lives: Math.ceil(this.hull / 25),
        player: {
          x: Math.round(this.junoX),
          y: Math.round(this.junoY),
          radius: Math.round(this.orbitRadius),
          angle: Number(this.orbitAngle.toFixed(2))
        },
        hull: Math.round(this.hull),
        radiation: Math.round(this.radiation),
        mapProgress: Math.round(snap.mapProgress),
        phase: this.phase,
        puzzlesSolved: this.puzzlesSolved,
        discoveredCount: this.discovered.size
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const audio = new AudioSystem();
    const ui = new UISystem(audio);
    const orbitScene = new OrbitScene();
    orbitScene.bindExternalSystems(audio, ui);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#050817",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [orbitScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          orbitScene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          orbitScene.setPaused(ui.isModalOpen());
        });
      }
    });
    ui.on("start", ({ skipTutorial }) => {
      orbitScene.startNewMission(skipTutorial);
    });
    ui.on("restart", () => {
      orbitScene.startNewMission(true);
    });
    ui.on("continueEndless", () => {
      orbitScene.enableEndlessMode();
    });
    ui.on("thrust", ({ dir }) => {
      orbitScene.setTouchThrust(dir);
    });
    ui.on("scan", () => {
      orbitScene.triggerScan();
    });
    ui.on("openPuzzle", ({ instrument }) => {
      orbitScene.requestOpenPuzzle(instrument);
    });
    ui.on("puzzleSolved", ({ instrument }) => {
      orbitScene.onPuzzleSolved(instrument);
    });
    ui.on("pauseChange", ({ paused }) => {
      orbitScene.setPaused(paused);
    });
    window.game = {
      get state() {
        return orbitScene.getDebugState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          orbitScene.stepSimulation(dt);
        }
      },
      pause() {
        orbitScene.setPaused(true);
      },
      resume() {
        orbitScene.setPaused(false);
      },
      startMission(skipTutorial = true) {
        orbitScene.startNewMission(skipTutorial);
      },
      openPuzzle(inst) {
        orbitScene.requestOpenPuzzle(inst);
      },
      triggerScan() {
        orbitScene.triggerScan();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXEzRWlKMC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3N5c3RlbXMvY2lyY3VpdFB1enpsZS50cyIsICIuLi9zcmMvc3lzdGVtcy91aS50cyIsICIuLi9zcmMvc2NlbmVzL09yYml0U2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IFVJU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL3VpJztcbmltcG9ydCB7IE9yYml0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PcmJpdFNjZW5lJztcbmltcG9ydCB0eXBlIHsgSW5zdHJ1bWVudElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3Igb2ZmbGluZSBPRkwgZm9udHMgc28gQ2FudmFzL1dlYkdMIGxhYmVscyByZW5kZXIgY3Jpc3BseVxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRzIGlmIG5lZWRlZFxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvU3lzdGVtKCk7XG4gIGNvbnN0IHVpID0gbmV3IFVJU3lzdGVtKGF1ZGlvKTtcbiAgY29uc3Qgb3JiaXRTY2VuZSA9IG5ldyBPcmJpdFNjZW5lKCk7XG4gIG9yYml0U2NlbmUuYmluZEV4dGVybmFsU3lzdGVtcyhhdWRpbywgdWkpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDUwODE3JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW29yYml0U2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIG9yYml0U2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIG9yYml0U2NlbmUuc2V0UGF1c2VkKHVpLmlzTW9kYWxPcGVuKCkpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBXaXJlIFVJIGV2ZW50cyB0byBPcmJpdFNjZW5lXG4gIHVpLm9uKCdzdGFydCcsICh7IHNraXBUdXRvcmlhbCB9OiB7IHNraXBUdXRvcmlhbDogYm9vbGVhbiB9KSA9PiB7XG4gICAgb3JiaXRTY2VuZS5zdGFydE5ld01pc3Npb24oc2tpcFR1dG9yaWFsKTtcbiAgfSk7XG5cbiAgdWkub24oJ3Jlc3RhcnQnLCAoKSA9PiB7XG4gICAgb3JiaXRTY2VuZS5zdGFydE5ld01pc3Npb24odHJ1ZSk7XG4gIH0pO1xuXG4gIHVpLm9uKCdjb250aW51ZUVuZGxlc3MnLCAoKSA9PiB7XG4gICAgb3JiaXRTY2VuZS5lbmFibGVFbmRsZXNzTW9kZSgpO1xuICB9KTtcblxuICB1aS5vbigndGhydXN0JywgKHsgZGlyIH06IHsgZGlyOiAtMSB8IDAgfCAxIH0pID0+IHtcbiAgICBvcmJpdFNjZW5lLnNldFRvdWNoVGhydXN0KGRpcik7XG4gIH0pO1xuXG4gIHVpLm9uKCdzY2FuJywgKCkgPT4ge1xuICAgIG9yYml0U2NlbmUudHJpZ2dlclNjYW4oKTtcbiAgfSk7XG5cbiAgdWkub24oJ29wZW5QdXp6bGUnLCAoeyBpbnN0cnVtZW50IH06IHsgaW5zdHJ1bWVudD86IEluc3RydW1lbnRJZCB9KSA9PiB7XG4gICAgb3JiaXRTY2VuZS5yZXF1ZXN0T3BlblB1enpsZShpbnN0cnVtZW50KTtcbiAgfSk7XG5cbiAgdWkub24oJ3B1enpsZVNvbHZlZCcsICh7IGluc3RydW1lbnQgfTogeyBpbnN0cnVtZW50OiBJbnN0cnVtZW50SWQgfSkgPT4ge1xuICAgIG9yYml0U2NlbmUub25QdXp6bGVTb2x2ZWQoaW5zdHJ1bWVudCk7XG4gIH0pO1xuXG4gIHVpLm9uKCdwYXVzZUNoYW5nZScsICh7IHBhdXNlZCB9OiB7IHBhdXNlZDogYm9vbGVhbiB9KSA9PiB7XG4gICAgb3JiaXRTY2VuZS5zZXRQYXVzZWQocGF1c2VkKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gb3JiaXRTY2VuZS5nZXREZWJ1Z1N0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBvcmJpdFNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgb3JiaXRTY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBvcmJpdFNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydE1pc3Npb24oc2tpcFR1dG9yaWFsID0gdHJ1ZSkge1xuICAgICAgb3JiaXRTY2VuZS5zdGFydE5ld01pc3Npb24oc2tpcFR1dG9yaWFsKTtcbiAgICB9LFxuICAgIG9wZW5QdXp6bGUoaW5zdD86IEluc3RydW1lbnRJZCkge1xuICAgICAgb3JiaXRTY2VuZS5yZXF1ZXN0T3BlblB1enpsZShpbnN0KTtcbiAgICB9LFxuICAgIHRyaWdnZXJTY2FuKCkge1xuICAgICAgb3JiaXRTY2VuZS50cmlnZ2VyU2NhbigpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzY2FuJ1xuICB8ICdkaXNjb3ZlcnknXG4gIHwgJ2F1cm9yYSdcbiAgfCAncmFkaWF0aW9uJ1xuICB8ICd0aHJ1c3RlcidcbiAgfCAncHV6emxlQ2xpY2snXG4gIHwgJ3B1enpsZVN1Y2Nlc3MnXG4gIHwgJ3VpQ2xpY2snO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY29zbWljLm1wMycsXG4gIHNjYW46ICdhc3NldHMvYXVkaW8vc2Nhbl9waW5nLndhdicsXG4gIGRpc2NvdmVyeTogJ2Fzc2V0cy9hdWRpby9kaXNjb3ZlcnlfY2hpbWUud2F2JyxcbiAgYXVyb3JhOiAnYXNzZXRzL2F1ZGlvL2F1cm9yYV9zaGltbWVyLndhdicsXG4gIHJhZGlhdGlvbjogJ2Fzc2V0cy9hdWRpby9yYWRpYXRpb25fY3JhY2tsZS53YXYnLFxuICB0aHJ1c3RlcjogJ2Fzc2V0cy9hdWRpby90aHJ1c3Rlcl9wdWxzZS53YXYnLFxuICBwdXp6bGVDbGljazogJ2Fzc2V0cy9hdWRpby9wdXp6bGVfY2xpY2sud2F2JyxcbiAgcHV6emxlU3VjY2VzczogJ2Fzc2V0cy9hdWRpby9wdXp6bGVfc3VjY2Vzcy53YXYnLFxuICB1aUNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9TeXN0ZW0ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnanVub19wb2xhcl9wbHVuZ2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoVFJBQ0tTKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXI7IG1pbkdhcE1zPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIEluc3RydW1lbnRJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBUdXRvcmlhbFN0ZXAge1xuICBraWNrZXI6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICB0aXA6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBFZHVjYXRpb25hbENvbmNlcHQge1xuICBpZDogQ29uY2VwdElkO1xuICB0aXRsZTogc3RyaW5nO1xuICBzaG9ydFRhZzogc3RyaW5nO1xuICBkZWZpbml0aW9uOiBzdHJpbmc7XG4gIHJlYWxXb3JsZEZhY3Q6IHN0cmluZztcbiAgdW5sb2NrSGludDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAga2lja2VyOiAnTUlTU0lPTiBCUklFRklORyBcdTAwQjcgU1RFUCAxIE9GIDMnLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgSnVubyBQb2xhciBOYXZpZ2F0b3IhJyxcbiAgICBib2R5OiAnSnVwaXRlciBoYXMgbm8gc29saWQgZ3JvdW5kIHRvIGxhbmQgb24uIEFzIHlvdSBkZXNjZW5kIDE1LDAwMCBrbSBpbnNpZGUgaXRzIGdsb3dpbmcgY3V0YXdheSwgaHlkcm9nZW4gZ2FzIGdldHMgY3J1c2hlZCBzbW9vdGhseSBpbnRvIGFuIGVsZWN0cmljYWxseSBjb25kdWN0aW5nIGxpcXVpZCBtZXRhbCB0aGF0IHBvd2VycyBhIGNvbG9zc2FsIG1hZ25ldGljIGZpZWxkIScsXG4gICAgdGlwOiAnTWlzc2lvbiBHb2FsOiBGaWxsIHlvdXIgTWFnbmV0b3NwaGVyZSBNYXAgdG8gMTAwJSBieSBzY2FubmluZyBQb2xhciBBdXJvcmFzLCBMaXF1aWQgTWV0YWxsaWMgSHlkcm9nZW4gRHluYW1vcywgYW5kIERlZXAgRnV6enktQ29yZSBHcmF2aXR5IE5vZGVzLicsXG4gIH0sXG4gIHtcbiAgICBraWNrZXI6ICdNSVNTSU9OIEJSSUVGSU5HIFx1MDBCNyBTVEVQIDIgT0YgMycsXG4gICAgdGl0bGU6ICdEdWNrIFVuZGVyIHRoZSBSYWRpYXRpb24gQmVsdHMnLFxuICAgIGJvZHk6ICdHbG93aW5nIG1hZ2VudGEtYW5kLWFtYmVyIEVxdWF0b3JpYWwgUmFkaWF0aW9uIEJlbHRzIHdyYXAgYXJvdW5kIEp1cGl0ZXJcdTIwMTlzIG1pZGRsZSBsaWtlIGEgZ2lhbnQgZG9udXQuIEZseWluZyBzdHJhaWdodCB0aHJvdWdoIHRoZW0gc3Bpa2VzIHJhZGlhdGlvbiBhbmQgZGFtYWdlcyB5b3VyIHNoaXAhJyxcbiAgICB0aXA6ICdGbGlnaHQgQ29udHJvbHM6IEhvbGQgUyAvIFx1MjE5MyAob3IgdGFwIERJVkUpIHRvIHN3b29wIGludG8gdGhlIG5hcnJvdyBjeWFuIHNhZmUgZ2FwIHJpZ2h0IHVuZGVyIHRoZSBiZWx0cy4gSG9sZCBXIC8gXHUyMTkxIChvciB0YXAgUkFJU0UpIHRvIGNsaW1iIGJhY2sgb3V0LicsXG4gIH0sXG4gIHtcbiAgICBraWNrZXI6ICdNSVNTSU9OIEJSSUVGSU5HIFx1MDBCNyBTVEVQIDMgT0YgMycsXG4gICAgdGl0bGU6ICdTY2FuIEFub21hbGllcyAmIFJlcm91dGUgUG93ZXInLFxuICAgIGJvZHk6ICdQcmVzcyBTUEFDRSAob3IgdGFwIFNDQU4pIHdoZW4gbmVhciBnbG93aW5nIHNjaWVuY2UgdGFyZ2V0cyB0byBtYXAgdGhlbS4gSWYgcmFkaWF0aW9uIHNwaWtlcyBkZWdyYWRlIGFuIGluc3RydW1lbnQsIHByZXNzIFIgKG9yIHRhcCBSRVJPVVRFKSB0byBzb2x2ZSBhIHF1aWNrIGNpcmN1aXQgcHV6emxlLicsXG4gICAgdGlwOiAnUHJvIFRpcDogU29sdmluZyBhIGNpcmN1aXQtcmVyb3V0aW5nIHB1enpsZSByZXBhaXJzIHlvdXIgaW5zdHJ1bWVudCwgYXdhcmRzICsxNTAgU2NpZW5jZSBEYXRhLCBhbmQgYWN0aXZhdGVzIGEgMTAtc2Vjb25kIE92ZXJjaGFyZ2UgQm9vc3Qgd2l0aCBhIHRlbXBvcmFyeSByYWRpYXRpb24gc2hpZWxkIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRURVQ0FUSU9OQUxfQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIEVkdWNhdGlvbmFsQ29uY2VwdD4gPSB7XG4gIG1ldGFsbGljX2h5ZHJvZ2VuOiB7XG4gICAgaWQ6ICdtZXRhbGxpY19oeWRyb2dlbicsXG4gICAgdGl0bGU6ICdMaXF1aWQgTWV0YWxsaWMgSHlkcm9nZW4nLFxuICAgIHNob3J0VGFnOiAnREVFUCBEWU5BTU8gTEFZRVInLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQWJvdXQgMTUsMDAwIGttIGluc2lkZSBKdXBpdGVyLCBjcnVzaGluZyBwcmVzc3VyZSBzcXVlZXplcyBoeWRyb2dlbiBnYXMgc28gdGlnaHRseSB0aGF0IGl0cyBlbGVjdHJvbnMgYnJlYWsgZnJlZSBhbmQgZmxvdyBsaWtlIGVsZWN0cmljaXR5XHUyMDE0dHVybmluZyBoeWRyb2dlbiBpbnRvIGEgaG90LCBzaGltbWVyaW5nIGxpcXVpZCBtZXRhbC4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnUmVhbCBKdW5vIEZhY3Q6IFRoaXMgc3Bpbm5pbmcgb2NlYW4gb2YgbGlxdWlkIG1ldGFsbGljIGh5ZHJvZ2VuIGFjdHMgbGlrZSBhIGdpYW50IGVsZWN0cmljIGR5bmFtbywgZ2VuZXJhdGluZyBKdXBpdGVyXHUyMDE5cyBtb25zdGVyIG1hZ25ldGljIGZpZWxkXHUyMDE0MjAsMDAwIHRpbWVzIHN0cm9uZ2VyIHRoYW4gRWFydGhcdTIwMTlzIScsXG4gICAgdW5sb2NrSGludDogJ0RpdmUgdW5kZXIgdGhlIGVxdWF0b3JpYWwgcmFkaWF0aW9uIGJlbHRzIGFuZCBzY2FuIGEgY3lhbiBEeW5hbW8gQW5vbWFseS4nLFxuICB9LFxuICBtYWduZXRvc3BoZXJlOiB7XG4gICAgaWQ6ICdtYWduZXRvc3BoZXJlJyxcbiAgICB0aXRsZTogJ0NvbG9zc2FsIE1hZ25ldG9zcGhlcmUnLFxuICAgIHNob3J0VGFnOiAnTUFHTkVUSUMgQlVCQkxFJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgbWFnbmV0b3NwaGVyZSBpcyB0aGUgaW52aXNpYmxlIG1hZ25ldGljIHNoaWVsZCBhcm91bmQgYSBwbGFuZXQgdGhhdCB0cmFwcyBjaGFyZ2VkIHBhcnRpY2xlcyBhbmQgZGVmbGVjdHMgc29sYXIgd2luZC4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnUmVhbCBKdW5vIEZhY3Q6IEp1cGl0ZXJcdTIwMTlzIG1hZ25ldG9zcGhlcmUgaXMgdGhlIGxhcmdlc3Qgc3RydWN0dXJlIGluIHRoZSBzb2xhciBzeXN0ZW1cdTIwMTRpZiB3ZSBjb3VsZCBzZWUgaXQgZnJvbSBFYXJ0aCwgaXQgd291bGQgbG9vayBiaWdnZXIgdGhhbiB0aGUgZnVsbCBNb29uIGluIG91ciBuaWdodCBza3khJyxcbiAgICB1bmxvY2tIaW50OiAnTWFwIHlvdXIgZmlyc3QgbWFnbmV0aWMgYW5vbWFseSBvciByZWFjaCAyNSUgTWFnbmV0b3NwaGVyZSBNYXAgY292ZXJhZ2UuJyxcbiAgfSxcbiAgcmFkaWF0aW9uX2JlbHRzOiB7XG4gICAgaWQ6ICdyYWRpYXRpb25fYmVsdHMnLFxuICAgIHRpdGxlOiAnRXF1YXRvcmlhbCBSYWRpYXRpb24gQmVsdHMnLFxuICAgIHNob3J0VGFnOiAnSEFaQVJEIFRPUlVTJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0p1cGl0ZXJcdTIwMTlzIHN1cGVyLXN0cm9uZyBtYWduZXRpYyBmaWVsZCB0cmFwcyBmYXN0LW1vdmluZyBlbGVjdHJvbnMgYW5kIGlvbnMgaW4gZ2xvd2luZyBkb251dC1zaGFwZWQgYmVsdHMgYXJvdW5kIGl0cyBlcXVhdG9yLiBUaGVzZSBiZWx0cyBjYXJyeSBsZXRoYWwgZG9zZXMgb2YgcmFkaWF0aW9uLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdSZWFsIEp1bm8gRmFjdDogVG8gc3Vydml2ZSwgTkFTQSBlbmdpbmVlcmVkIEp1bm8gdG8gZmx5IGEgZGFyaW5nIHBvbGFyIG9yYml0XHUyMDE0ZGl2aW5nIG92ZXIgdGhlIHBvbGVzIGFuZCBkdWNraW5nIHVuZGVybmVhdGggdGhlIGVxdWF0b3JpYWwgYmVsdHMgcmlnaHQgYWJvdmUgdGhlIGNsb3VkIHRvcHMhJyxcbiAgICB1bmxvY2tIaW50OiAnR3JhemUgdGhlIGdsb3dpbmcgZXF1YXRvcmlhbCByYWRpYXRpb24gdG9ydXMgb3IgZHVjayBjbGVhbmx5IHVuZGVybmVhdGggaXQuJyxcbiAgfSxcbiAgcG9sYXJfYXVyb3Jhczoge1xuICAgIGlkOiAncG9sYXJfYXVyb3JhcycsXG4gICAgdGl0bGU6ICdQb2xhciBYLVJheSBBdXJvcmFzJyxcbiAgICBzaG9ydFRhZzogJ05PUlRIICYgU09VVEggUE9MRVMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnSnVzdCBsaWtlIEVhcnRoXHUyMDE5cyBOb3J0aGVybiBMaWdodHMsIEp1cGl0ZXJcdTIwMTlzIGF1cm9yYXMgZ2xvdyB3aGVuIGNoYXJnZWQgcGFydGljbGVzIHNsYW0gaW50byB0aGUgYXRtb3NwaGVyZSBuZWFyIHRoZSBwb2xlc1x1MjAxNGV4Y2VwdCBKdXBpdGVyXHUyMDE5cyBhcmUgaHVuZHJlZHMgb2YgdGltZXMgYnJpZ2h0ZXIgYW5kIHNoaW5lIGluIFgtcmF5cyEnLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnUmVhbCBKdW5vIEZhY3Q6IFVubGlrZSBFYXJ0aFx1MjAxOXMgYXVyb3JhcyB0aGF0IGNvbWUgYW5kIGdvIHdpdGggc29sYXIgc3Rvcm1zLCBKdXBpdGVyXHUyMDE5cyBwb2xhciBhdXJvcmFzIG5ldmVyIHN0b3AgZ2xvd2luZyBiZWNhdXNlIHZvbGNhbmljIG1vb24gSW8gY29uc3RhbnRseSBmZWVkcyBwbGFzbWEgaW50byB0aGUgbWFnbmV0aWMgZmllbGQuJyxcbiAgICB1bmxvY2tIaW50OiAnU2NhbiBhIHNoaW1tZXJpbmcgWC1SYXkgQXVyb3JhIHJpYmJvbiBvdmVyIEp1cGl0ZXJcdTIwMTlzIE5vcnRoIG9yIFNvdXRoIFBvbGUuJyxcbiAgfSxcbiAgZnV6enlfY29yZToge1xuICAgIGlkOiAnZnV6enlfY29yZScsXG4gICAgdGl0bGU6ICdEZWVwIEZ1enp5IENvcmUnLFxuICAgIHNob3J0VGFnOiAnR1JBVklUWSBGSUVMRCBESVNDT1ZFUlknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU2NpZW50aXN0cyBvbmNlIHRob3VnaHQgSnVwaXRlciBoYWQgYSBzbWFsbCwgc29saWQgcm9ja3kgY29yZS4gSnVub1x1MjAxOXMgZ3Jhdml0eSBtZWFzdXJlbWVudHMgcmV2ZWFsZWQgYSBcImZ1enp5XCIgY29yZVx1MjAxNGhlYXZ5IGVsZW1lbnRzIG1peGVkIHNtb290aGx5IGludG8gdGhlIHN3aXJsaW5nIGxpcXVpZCBtZXRhbGxpYyBoeWRyb2dlbi4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnUmVhbCBKdW5vIEZhY3Q6IEp1bm8gbWFwcyBKdXBpdGVyXHUyMDE5cyBoaWRkZW4gaW50ZXJpb3IgYnkgbWVhc3VyaW5nIHRpbnkgc2hpZnRzIGluIGl0cyByYWRpbyBzaWduYWwgY2F1c2VkIGJ5IEp1cGl0ZXJcdTIwMTlzIGdyYXZpdHkgdHVnZ2luZyBvbiB0aGUgc3BhY2VjcmFmdCBhcyBpdCBwbHVuZ2VzIHBhc3QgYXQgb3ZlciAyMDAsMDAwIGttL2ghJyxcbiAgICB1bmxvY2tIaW50OiAnUGx1bmdlIGRlZXAgYWxvbmcgdGhlIGN1dGF3YXkgZWRnZSBhbmQgc2NhbiBhIGdvbGRlbi1jeWFuIEdyYXZpdHkgTm9kZS4nLFxuICB9LFxuICBjaXJjdWl0X3ZhdWx0OiB7XG4gICAgaWQ6ICdjaXJjdWl0X3ZhdWx0JyxcbiAgICB0aXRsZTogJ1RpdGFuaXVtIFZhdWx0ICYgQ2lyY3VpdCBSZWR1bmRhbmN5JyxcbiAgICBzaG9ydFRhZzogJ1NQQUNFQ1JBRlQgRU5HSU5FRVJJTkcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnSGlnaC1lbmVyZ3kgcmFkaWF0aW9uIGNhbiBmbGlwIGNvbXB1dGVyIGJpdHMgYW5kIGZyeSBkZWxpY2F0ZSB3aXJlcy4gU3BhY2VjcmFmdCBlbmdpbmVlcnMgcHJvdGVjdCBlbGVjdHJvbmljcyB3aXRoIHRoaWNrIHNoaWVsZGluZyBhbmQgYmFja3VwIGNpcmN1aXRzIHRoYXQgY2FuIHJlcm91dGUgcG93ZXIgYXJvdW5kIGRhbWFnZWQgcGF0aHMuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1JlYWwgSnVubyBGYWN0OiBKdW5vXHUyMDE5cyBmbGlnaHQgY29tcHV0ZXIgc2l0cyBpbnNpZGUgYSA0MDAtcG91bmQgdGl0YW5pdW0gcmFkaWF0aW9uIHZhdWx0XHUyMDE0bGlrZSBhbiBhcm1vcmVkIHNhZmVcdTIwMTRjdXR0aW5nIHJhZGlhdGlvbiBleHBvc3VyZSBieSA4MDAgdGltZXMgZHVyaW5nIGV2ZXJ5IHBvbGFyIHBsdW5nZSEnLFxuICAgIHVubG9ja0hpbnQ6ICdUcmlnZ2VyIGFuZCBvcGVuIGEgQ2lyY3VpdC1SZXJvdXRpbmcgUG93ZXIgUHV6emxlIGFmdGVyIGEgcmFkaWF0aW9uIHNwaWtlLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9PUkRFUjogQ29uY2VwdElkW10gPSBbXG4gICdwb2xhcl9hdXJvcmFzJyxcbiAgJ3JhZGlhdGlvbl9iZWx0cycsXG4gICdtZXRhbGxpY19oeWRyb2dlbicsXG4gICdtYWduZXRvc3BoZXJlJyxcbiAgJ2Z1enp5X2NvcmUnLFxuICAnY2lyY3VpdF92YXVsdCcsXG5dO1xuXG5leHBvcnQgY29uc3QgSU5TVFJVTUVOVF9NRVRBOiBSZWNvcmQ8SW5zdHJ1bWVudElkLCB7IG5hbWU6IHN0cmluZzsgc2hvcnQ6IHN0cmluZzsgZWZmZWN0OiBzdHJpbmcgfT4gPSB7XG4gIG1hZ25ldG9tZXRlcjoge1xuICAgIG5hbWU6ICdNYWduZXRvbWV0ZXIgQXJyYXknLFxuICAgIHNob3J0OiAnTUFHJyxcbiAgICBlZmZlY3Q6ICdTY2FuIHJhbmdlIHJlZHVjZWQgdW50aWwgcG93ZXIgaXMgcmVyb3V0ZWQuJyxcbiAgfSxcbiAgZ3Jhdml0eToge1xuICAgIG5hbWU6ICdHcmF2aXR5IFNjaWVuY2UgU2Vuc29yJyxcbiAgICBzaG9ydDogJ0dSVicsXG4gICAgZWZmZWN0OiAnU2NpZW5jZSBEYXRhIGJvbnVzIHJlZHVjZWQgdW50aWwgcG93ZXIgaXMgcmVyb3V0ZWQuJyxcbiAgfSxcbiAgdGhydXN0ZXJzOiB7XG4gICAgbmFtZTogJ0lvbiBUaHJ1c3RlciBDb250cm9sJyxcbiAgICBzaG9ydDogJ1RIUicsXG4gICAgZWZmZWN0OiAnT3JiaXRhbCBzdGVlcmluZyBzbG93ZWQgdW50aWwgcG93ZXIgaXMgcmVyb3V0ZWQuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBQSEFTRV9OQU1FUzogUmVjb3JkPG51bWJlciwgc3RyaW5nPiA9IHtcbiAgMTogJ1BIQVNFIDEgXHUwMEI3IFBPTEFSIEFVUk9SQSBTVVJWRVknLFxuICAyOiAnUEhBU0UgMiBcdTAwQjcgRFlOQU1PIEJFTFQgRFVDSycsXG4gIDM6ICdQSEFTRSAzIFx1MDBCNyAxNSwwMDAgS00gRlVaWlkgQ09SRScsXG59O1xuIiwgIi8vIEJpdG1hc2sgZm9yIHRpbGUgb3BlbmluZ3M6IE49MSwgRT0yLCBTPTQsIFc9OFxuZXhwb3J0IGNvbnN0IERJUl9OID0gMTtcbmV4cG9ydCBjb25zdCBESVJfRSA9IDI7XG5leHBvcnQgY29uc3QgRElSX1MgPSA0O1xuZXhwb3J0IGNvbnN0IERJUl9XID0gODtcblxuZXhwb3J0IHR5cGUgUGlwZUtpbmQgPSAnc3RyYWlnaHQnIHwgJ2Nvcm5lcicgfCAndGVlJyB8ICdjcm9zcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2lyY3VpdFRpbGUge1xuICByb3c6IG51bWJlcjtcbiAgY29sOiBudW1iZXI7XG4gIGtpbmQ6IFBpcGVLaW5kO1xuICByb3RhdGlvbjogbnVtYmVyOyAvLyAwLCAxLCAyLCAzICg5MCBkZWcgY2xvY2t3aXNlIHN0ZXBzKVxuICBwb3dlcmVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENpcmN1aXRQdXp6bGVTdGF0ZSB7XG4gIHNpemU6IG51bWJlcjtcbiAgZW50cnlSb3c6IG51bWJlcjtcbiAgZXhpdFJvdzogbnVtYmVyO1xuICB0aWxlczogQ2lyY3VpdFRpbGVbXVtdO1xuICBzb2x2ZWQ6IGJvb2xlYW47XG59XG5cbmNvbnN0IEJBU0VfTUFTS1M6IFJlY29yZDxQaXBlS2luZCwgbnVtYmVyPiA9IHtcbiAgc3RyYWlnaHQ6IERJUl9XIHwgRElSX0UsXG4gIGNvcm5lcjogRElSX04gfCBESVJfRSxcbiAgdGVlOiBESVJfTiB8IERJUl9FIHwgRElSX1csXG4gIGNyb3NzOiBESVJfTiB8IERJUl9FIHwgRElSX1MgfCBESVJfVyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiByb3RhdGVNYXNrKG1hc2s6IG51bWJlciwgc3RlcHM6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBtID0gbWFzaztcbiAgY29uc3QgcyA9ICgoc3RlcHMgJSA0KSArIDQpICUgNDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzOyBpKyspIHtcbiAgICBsZXQgbmV4dCA9IDA7XG4gICAgaWYgKG0gJiBESVJfTikgbmV4dCB8PSBESVJfRTtcbiAgICBpZiAobSAmIERJUl9FKSBuZXh0IHw9IERJUl9TO1xuICAgIGlmIChtICYgRElSX1MpIG5leHQgfD0gRElSX1c7XG4gICAgaWYgKG0gJiBESVJfVykgbmV4dCB8PSBESVJfTjtcbiAgICBtID0gbmV4dDtcbiAgfVxuICByZXR1cm4gbTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRpbGVNYXNrKHRpbGU6IENpcmN1aXRUaWxlKTogbnVtYmVyIHtcbiAgcmV0dXJuIHJvdGF0ZU1hc2soQkFTRV9NQVNLU1t0aWxlLmtpbmRdLCB0aWxlLnJvdGF0aW9uKTtcbn1cblxuZnVuY3Rpb24gY2xhc3NpZnlNYXNrKG1hc2s6IG51bWJlcik6IHsga2luZDogUGlwZUtpbmQ7IHJvdGF0aW9uOiBudW1iZXIgfSB7XG4gIGNvbnN0IGtpbmRzOiBQaXBlS2luZFtdID0gWydzdHJhaWdodCcsICdjb3JuZXInLCAndGVlJywgJ2Nyb3NzJ107XG4gIGZvciAoY29uc3Qga2luZCBvZiBraW5kcykge1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgNDsgcisrKSB7XG4gICAgICBpZiAocm90YXRlTWFzayhCQVNFX01BU0tTW2tpbmRdLCByKSA9PT0gbWFzaykge1xuICAgICAgICByZXR1cm4geyBraW5kLCByb3RhdGlvbjogciB9O1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4geyBraW5kOiAnY3Jvc3MnLCByb3RhdGlvbjogMCB9O1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIGd1YXJhbnRlZWQtc29sdmFibGUgTnhOIGNpcmN1aXQgcHV6emxlIGZyb20gKGVudHJ5Um93LCAwKSBbV2VzdCBlZGdlXVxuICogdG8gKGV4aXRSb3csIHNpemUtMSkgW0Vhc3QgZWRnZV0sIHRoZW4gc2NyYW1ibGVzIHJvdGF0aW9ucyBzbyB0aGUgcGxheWVyIG11c3QgcmVyb3V0ZSBwb3dlci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlQ2lyY3VpdFB1enpsZShzaXplOiBudW1iZXIpOiBDaXJjdWl0UHV6emxlU3RhdGUge1xuICBjb25zdCBlbnRyeVJvdyA9IE1hdGguZmxvb3Ioc2l6ZSAvIDIpO1xuICBjb25zdCBleGl0Um93ID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogc2l6ZSk7XG5cbiAgLy8gQnVpbGQgYSBzaW1wbGUgbm9uLW92ZXJsYXBwaW5nIHBhdGggZnJvbSAoZW50cnlSb3csIDApIHRvIChleGl0Um93LCBzaXplIC0gMSlcbiAgY29uc3QgcGF0aDogQXJyYXk8eyByOiBudW1iZXI7IGM6IG51bWJlciB9PiA9IFtdO1xuICBsZXQgciA9IGVudHJ5Um93O1xuICBsZXQgYyA9IDA7XG4gIHBhdGgucHVzaCh7IHIsIGMgfSk7XG5cbiAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPihbYCR7cn0sJHtjfWBdKTtcbiAgd2hpbGUgKGMgPCBzaXplIC0gMSkge1xuICAgIC8vIERlY2lkZSB3aGV0aGVyIHRvIG1vdmUgcmlnaHQgb3Igc3RlcCB2ZXJ0aWNhbGx5XG4gICAgY29uc3QgY2FuVXAgPSByID4gMCAmJiAhdmlzaXRlZC5oYXMoYCR7ciAtIDF9LCR7Y31gKTtcbiAgICBjb25zdCBjYW5Eb3duID0gciA8IHNpemUgLSAxICYmICF2aXNpdGVkLmhhcyhgJHtyICsgMX0sJHtjfWApO1xuICAgIGNvbnN0IHJvbGwgPSBNYXRoLnJhbmRvbSgpO1xuICAgIGlmIChyb2xsIDwgMC40NSkge1xuICAgICAgYyArPSAxO1xuICAgIH0gZWxzZSBpZiAocm9sbCA8IDAuNzIgJiYgY2FuVXApIHtcbiAgICAgIHIgLT0gMTtcbiAgICB9IGVsc2UgaWYgKGNhbkRvd24pIHtcbiAgICAgIHIgKz0gMTtcbiAgICB9IGVsc2UgaWYgKGNhblVwKSB7XG4gICAgICByIC09IDE7XG4gICAgfSBlbHNlIHtcbiAgICAgIGMgKz0gMTtcbiAgICB9XG4gICAgdmlzaXRlZC5hZGQoYCR7cn0sJHtjfWApO1xuICAgIHBhdGgucHVzaCh7IHIsIGMgfSk7XG4gIH1cbiAgLy8gRmluaXNoIHZlcnRpY2FsIGFsaWdubWVudCB0byBleGl0Um93IG9uIHRoZSBsYXN0IGNvbHVtblxuICB3aGlsZSAociAhPT0gZXhpdFJvdykge1xuICAgIHIgKz0gZXhpdFJvdyA+IHIgPyAxIDogLTE7XG4gICAgaWYgKCF2aXNpdGVkLmhhcyhgJHtyfSwke2N9YCkpIHtcbiAgICAgIHZpc2l0ZWQuYWRkKGAke3J9LCR7Y31gKTtcbiAgICAgIHBhdGgucHVzaCh7IHIsIGMgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gQ29tcHV0ZSByZXF1aXJlZCBtYXNrcyBhbG9uZyB0aGUgcGF0aFxuICBjb25zdCBtYXNrczogbnVtYmVyW11bXSA9IEFycmF5LmZyb20oeyBsZW5ndGg6IHNpemUgfSwgKCkgPT4gQXJyYXkoc2l6ZSkuZmlsbCgwKSk7XG4gIG1hc2tzW2VudHJ5Um93XVswXSB8PSBESVJfVztcbiAgbWFza3NbZXhpdFJvd11bc2l6ZSAtIDFdIHw9IERJUl9FO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcGF0aC5sZW5ndGggLSAxOyBpKyspIHtcbiAgICBjb25zdCBhID0gcGF0aFtpXTtcbiAgICBjb25zdCBiID0gcGF0aFtpICsgMV07XG4gICAgaWYgKGIuciA9PT0gYS5yIC0gMSkge1xuICAgICAgbWFza3NbYS5yXVthLmNdIHw9IERJUl9OO1xuICAgICAgbWFza3NbYi5yXVtiLmNdIHw9IERJUl9TO1xuICAgIH0gZWxzZSBpZiAoYi5yID09PSBhLnIgKyAxKSB7XG4gICAgICBtYXNrc1thLnJdW2EuY10gfD0gRElSX1M7XG4gICAgICBtYXNrc1tiLnJdW2IuY10gfD0gRElSX047XG4gICAgfSBlbHNlIGlmIChiLmMgPT09IGEuYyArIDEpIHtcbiAgICAgIG1hc2tzW2Eucl1bYS5jXSB8PSBESVJfRTtcbiAgICAgIG1hc2tzW2Iucl1bYi5jXSB8PSBESVJfVztcbiAgICB9IGVsc2UgaWYgKGIuYyA9PT0gYS5jIC0gMSkge1xuICAgICAgbWFza3NbYS5yXVthLmNdIHw9IERJUl9XO1xuICAgICAgbWFza3NbYi5yXVtiLmNdIHw9IERJUl9FO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHRpbGVzOiBDaXJjdWl0VGlsZVtdW10gPSBbXTtcbiAgY29uc3QgZGVjb3lLaW5kczogUGlwZUtpbmRbXSA9IFsnc3RyYWlnaHQnLCAnY29ybmVyJywgJ3RlZSddO1xuXG4gIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IHNpemU7IHJvdysrKSB7XG4gICAgY29uc3Qgcm93QXJyOiBDaXJjdWl0VGlsZVtdID0gW107XG4gICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgc2l6ZTsgY29sKyspIHtcbiAgICAgIGlmIChtYXNrc1tyb3ddW2NvbF0gIT09IDApIHtcbiAgICAgICAgLy8gT2NjYXNpb25hbGx5IHVwZ3JhZGUgYSAyLXdheSB0aWxlIG9uIHRoZSBwYXRoIHRvIGEgdGVlIGZvciB2aXN1YWwgdmFyaWV0eVxuICAgICAgICBjb25zdCBjbGFzc2lmaWVkID0gY2xhc3NpZnlNYXNrKG1hc2tzW3Jvd11bY29sXSk7XG4gICAgICAgIC8vIFNjcmFtYmxlIHJvdGF0aW9uIGJ5IDEuLjMgc28gdGhlIHB1enpsZSBpc24ndCBhbHJlYWR5IHNvbHZlZFxuICAgICAgICBjb25zdCBvZmZzZXQgPSAxICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMyk7XG4gICAgICAgIHJvd0Fyci5wdXNoKHtcbiAgICAgICAgICByb3csXG4gICAgICAgICAgY29sLFxuICAgICAgICAgIGtpbmQ6IGNsYXNzaWZpZWQua2luZCxcbiAgICAgICAgICByb3RhdGlvbjogKGNsYXNzaWZpZWQucm90YXRpb24gKyBvZmZzZXQpICUgNCxcbiAgICAgICAgICBwb3dlcmVkOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBraW5kID0gZGVjb3lLaW5kc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBkZWNveUtpbmRzLmxlbmd0aCldO1xuICAgICAgICByb3dBcnIucHVzaCh7XG4gICAgICAgICAgcm93LFxuICAgICAgICAgIGNvbCxcbiAgICAgICAgICBraW5kLFxuICAgICAgICAgIHJvdGF0aW9uOiBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiA0KSxcbiAgICAgICAgICBwb3dlcmVkOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRpbGVzLnB1c2gocm93QXJyKTtcbiAgfVxuXG4gIGNvbnN0IHN0YXRlOiBDaXJjdWl0UHV6emxlU3RhdGUgPSB7XG4gICAgc2l6ZSxcbiAgICBlbnRyeVJvdyxcbiAgICBleGl0Um93LFxuICAgIHRpbGVzLFxuICAgIHNvbHZlZDogZmFsc2UsXG4gIH07XG5cbiAgZXZhbHVhdGVDaXJjdWl0KHN0YXRlKTtcbiAgLy8gR3VhcmFudGVlIG5vdCB0cml2aWFsbHkgc29sdmVkIG9uIHNwYXduXG4gIGlmIChzdGF0ZS5zb2x2ZWQpIHtcbiAgICBzdGF0ZS50aWxlc1tlbnRyeVJvd11bMF0ucm90YXRpb24gPSAoc3RhdGUudGlsZXNbZW50cnlSb3ddWzBdLnJvdGF0aW9uICsgMSkgJSA0O1xuICAgIGV2YWx1YXRlQ2lyY3VpdChzdGF0ZSk7XG4gIH1cbiAgcmV0dXJuIHN0YXRlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcm90YXRlQ2lyY3VpdFRpbGUoc3RhdGU6IENpcmN1aXRQdXp6bGVTdGF0ZSwgcm93OiBudW1iZXIsIGNvbDogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGNvbnN0IHRpbGUgPSBzdGF0ZS50aWxlc1tyb3ddPy5bY29sXTtcbiAgaWYgKCF0aWxlIHx8IHN0YXRlLnNvbHZlZCkgcmV0dXJuIGZhbHNlO1xuICB0aWxlLnJvdGF0aW9uID0gKHRpbGUucm90YXRpb24gKyAxKSAlIDQ7XG4gIHJldHVybiBldmFsdWF0ZUNpcmN1aXQoc3RhdGUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVDaXJjdWl0KHN0YXRlOiBDaXJjdWl0UHV6emxlU3RhdGUpOiBib29sZWFuIHtcbiAgY29uc3QgeyBzaXplLCBlbnRyeVJvdywgZXhpdFJvdywgdGlsZXMgfSA9IHN0YXRlO1xuICBmb3IgKGxldCByID0gMDsgciA8IHNpemU7IHIrKykge1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgc2l6ZTsgYysrKSB7XG4gICAgICB0aWxlc1tyXVtjXS5wb3dlcmVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgcXVldWU6IEFycmF5PHsgcjogbnVtYmVyOyBjOiBudW1iZXIgfT4gPSBbXTtcbiAgY29uc3Qgc3RhcnRUaWxlID0gdGlsZXNbZW50cnlSb3ddWzBdO1xuICBpZiAoZ2V0VGlsZU1hc2soc3RhcnRUaWxlKSAmIERJUl9XKSB7XG4gICAgc3RhcnRUaWxlLnBvd2VyZWQgPSB0cnVlO1xuICAgIHF1ZXVlLnB1c2goeyByOiBlbnRyeVJvdywgYzogMCB9KTtcbiAgfVxuXG4gIGNvbnN0IGRpcnMgPSBbXG4gICAgeyBkcjogLTEsIGRjOiAwLCBvdXRCaXQ6IERJUl9OLCBpbkJpdDogRElSX1MgfSxcbiAgICB7IGRyOiAwLCBkYzogMSwgb3V0Qml0OiBESVJfRSwgaW5CaXQ6IERJUl9XIH0sXG4gICAgeyBkcjogMSwgZGM6IDAsIG91dEJpdDogRElSX1MsIGluQml0OiBESVJfTiB9LFxuICAgIHsgZHI6IDAsIGRjOiAtMSwgb3V0Qml0OiBESVJfVywgaW5CaXQ6IERJUl9FIH0sXG4gIF07XG5cbiAgd2hpbGUgKHF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBjdXIgPSBxdWV1ZS5zaGlmdCgpITtcbiAgICBjb25zdCBjdXJNYXNrID0gZ2V0VGlsZU1hc2sodGlsZXNbY3VyLnJdW2N1ci5jXSk7XG4gICAgZm9yIChjb25zdCBkIG9mIGRpcnMpIHtcbiAgICAgIGlmICghKGN1ck1hc2sgJiBkLm91dEJpdCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbnIgPSBjdXIuciArIGQuZHI7XG4gICAgICBjb25zdCBuYyA9IGN1ci5jICsgZC5kYztcbiAgICAgIGlmIChuciA8IDAgfHwgbnIgPj0gc2l6ZSB8fCBuYyA8IDAgfHwgbmMgPj0gc2l6ZSkgY29udGludWU7XG4gICAgICBjb25zdCBuZWlnaGJvciA9IHRpbGVzW25yXVtuY107XG4gICAgICBpZiAobmVpZ2hib3IucG93ZXJlZCkgY29udGludWU7XG4gICAgICBpZiAoZ2V0VGlsZU1hc2sobmVpZ2hib3IpICYgZC5pbkJpdCkge1xuICAgICAgICBuZWlnaGJvci5wb3dlcmVkID0gdHJ1ZTtcbiAgICAgICAgcXVldWUucHVzaCh7IHI6IG5yLCBjOiBuYyB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBleGl0VGlsZSA9IHRpbGVzW2V4aXRSb3ddW3NpemUgLSAxXTtcbiAgc3RhdGUuc29sdmVkID0gZXhpdFRpbGUucG93ZXJlZCAmJiBCb29sZWFuKGdldFRpbGVNYXNrKGV4aXRUaWxlKSAmIERJUl9FKTtcbiAgcmV0dXJuIHN0YXRlLnNvbHZlZDtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQ09OQ0VQVF9PUkRFUixcbiAgRURVQ0FUSU9OQUxfQ09OQ0VQVFMsXG4gIElOU1RSVU1FTlRfTUVUQSxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB7XG4gIERJUl9FLFxuICBESVJfTixcbiAgRElSX1MsXG4gIERJUl9XLFxuICBnZW5lcmF0ZUNpcmN1aXRQdXp6bGUsXG4gIGdldFRpbGVNYXNrLFxuICByb3RhdGVDaXJjdWl0VGlsZSxcbiAgdHlwZSBDaXJjdWl0UHV6emxlU3RhdGUsXG59IGZyb20gJy4vY2lyY3VpdFB1enpsZSc7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRJZCwgSHVkU25hcHNob3QsIEluc3RydW1lbnRJZCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgQXVkaW9TeXN0ZW0gfSBmcm9tICcuL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFVJU3lzdGVtIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9TeXN0ZW07XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gIHByaXZhdGUgc3RhdHVzV3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtYmFubmVyLXdyYXAnKSE7XG4gIHByaXZhdGUgYmFubmVyT3ZlcmNoYXJnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItb3ZlcmNoYXJnZScpITtcbiAgcHJpdmF0ZSBiYW5uZXJEZWdyYWRlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItZGVncmFkZWQnKSE7XG5cbiAgcHJpdmF0ZSBodWRQaGFzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGhhc2UnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZE1hcFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWFwLXBjdCcpITtcbiAgcHJpdmF0ZSBiYXJNYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLW1hcCcpITtcbiAgcHJpdmF0ZSBodWRIdWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1odWxsJykhO1xuICBwcml2YXRlIGJhckh1bGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWh1bGwnKSE7XG4gIHByaXZhdGUgaHVkUmFkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yYWQnKSE7XG4gIHByaXZhdGUgYmFyUmFkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1yYWQnKSE7XG4gIHByaXZhdGUgaHVkRGVwdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRlcHRoJykhO1xuICBwcml2YXRlIGh1ZFZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdmVsJykhO1xuICBwcml2YXRlIGxvZ0NvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvZy1jb3VudCcpITtcblxuICBwcml2YXRlIGluc3RNYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zdC1tYWcnKSE7XG4gIHByaXZhdGUgaW5zdEdyYXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zdC1ncmF2JykhO1xuICBwcml2YXRlIGluc3RUaHIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zdC10aHInKSE7XG5cbiAgcHJpdmF0ZSBidG5EaXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaXZlJykhO1xuICBwcml2YXRlIGJ0blJhaXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yYWlzZScpITtcbiAgcHJpdmF0ZSBidG5TY2FuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zY2FuJykhO1xuICBwcml2YXRlIGJ0blJlcm91dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcm91dGUnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBoaW50QmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtYmFyJykhO1xuXG4gIC8vIE5vbi1ibG9ja2luZyBUdXRvcmlhbCBTdHJpcFxuICBwcml2YXRlIHR1dG9yaWFsU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc3RyaXAnKSE7XG4gIHByaXZhdGUgdHV0S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1raWNrZXInKSE7XG4gIHByaXZhdGUgdHV0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXRpdGxlJykhO1xuICBwcml2YXRlIHR1dEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSE7XG4gIHByaXZhdGUgdHV0RG90cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtZG90cycpITtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpITtcblxuICBwcml2YXRlIG1vZGFsRGlzY292ZXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWRpc2NvdmVyeScpITtcbiAgcHJpdmF0ZSBkaXNjS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2Mta2lja2VyJykhO1xuICBwcml2YXRlIGRpc2NUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjLXRpdGxlJykhO1xuICBwcml2YXRlIGRpc2NCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2MtYm9keScpITtcbiAgcHJpdmF0ZSBkaXNjRmFjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjLWZhY3QnKSE7XG5cbiAgcHJpdmF0ZSBtb2RhbFB1enpsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1wdXp6bGUnKSE7XG4gIHByaXZhdGUgcHV6emxlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHV6emxlLXRpdGxlJykhO1xuICBwcml2YXRlIHB1enpsZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHV6emxlLWdyaWQnKSE7XG4gIHByaXZhdGUgcHV6emxlVGFyZ2V0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHV6emxlLXRhcmdldC1iYWRnZScpITtcbiAgcHJpdmF0ZSBwdXp6bGVUYXJnZXROYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1enpsZS10YXJnZXQtbmFtZScpITtcblxuICBwcml2YXRlIG1vZGFsTG9nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWxvZycpITtcbiAgcHJpdmF0ZSBsb2dMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvZy1saXN0JykhO1xuXG4gIHByaXZhdGUgbW9kYWxFbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZW5kJykhO1xuICBwcml2YXRlIGVuZEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQta2lja2VyJykhO1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbmRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1ib2R5JykhO1xuICBwcml2YXRlIGVuZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zY29yZScpITtcbiAgcHJpdmF0ZSBlbmRNYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLW1hcCcpITtcbiAgcHJpdmF0ZSBlbmRDb25jZXB0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtY29uY2VwdHMnKSE7XG4gIHByaXZhdGUgZW5kUHV6emxlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtcHV6emxlcycpITtcbiAgcHJpdmF0ZSBlbmRSYW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1yYW5rJykhO1xuICBwcml2YXRlIGJ0bkVuZENvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtY29udGludWUnKSE7XG5cbiAgLy8gU3RhdGVcbiAgcHJpdmF0ZSB0dXRvcmlhbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVQdXp6bGU6IENpcmN1aXRQdXp6bGVTdGF0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFjdGl2ZVB1enpsZUluc3Q6IEluc3RydW1lbnRJZCA9ICdtYWduZXRvbWV0ZXInO1xuICBwcml2YXRlIGRpc2NvdmVyZWRTZXQgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcbiAgcHJpdmF0ZSBtb2RhbE9wZW5Db3VudCA9IDA7XG4gIHByaXZhdGUgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gIHByaXZhdGUgdGhydXN0U3RhdGU6IC0xIHwgMCB8IDEgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGF1ZGlvOiBBdWRpb1N5c3RlbSkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuYXBwbHlEZXZpY2VDb3B5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0NvYXJzZSkge1xuICAgICAgdGhpcy5idG5EaXZlLmlubmVySFRNTCA9ICdESVZFPHNtYWxsPklOV0FSRDwvc21hbGw+JztcbiAgICAgIHRoaXMuYnRuUmFpc2UuaW5uZXJIVE1MID0gJ1JBSVNFPHNtYWxsPk9VVFdBUkQ8L3NtYWxsPic7XG4gICAgICB0aGlzLmJ0blNjYW4uaW5uZXJIVE1MID0gJ1NDQU48c21hbGw+UFVMU0U8L3NtYWxsPic7XG4gICAgICB0aGlzLmJ0blJlcm91dGUuaW5uZXJIVE1MID0gJ1JFUk9VVEU8c21hbGw+RklYPC9zbWFsbD4nO1xuICAgICAgdGhpcy5oaW50QmFyLmlubmVySFRNTCA9ICdUYXAgPHN0cm9uZz5ESVZFIC8gUkFJU0U8L3N0cm9uZz4gb3IgZHJhZyBcdTAwQjcgVGFwIDxzdHJvbmc+U0NBTjwvc3Ryb25nPiBuZWFyIHRhcmdldHMnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSBzY3JlZW5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhcnQnLCB7IHNraXBUdXRvcmlhbDogZmFsc2UgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWxvZycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5NaXNzaW9uTG9nKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3AgSFVEIGFjdGlvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvZycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlDbGljaycpO1xuICAgICAgdGhpcy5vcGVuTWlzc2lvbkxvZygpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5UdXRvcmlhbCgwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIEluc3RydW1lbnQgcGlsbHMgLT4gb3BlbiBwdXp6bGUgaWYgZGVncmFkZWRcbiAgICBbdGhpcy5pbnN0TWFnLCB0aGlzLmluc3RHcmF2LCB0aGlzLmluc3RUaHJdLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCFlbC5jbGFzc0xpc3QuY29udGFpbnMoJ2RlZ3JhZGVkJykpIHJldHVybjtcbiAgICAgICAgY29uc3QgaW5zdCA9IGVsLmRhdGFzZXQuaW5zdCBhcyBJbnN0cnVtZW50SWQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlDbGljaycpO1xuICAgICAgICB0aGlzLmVtaXQoJ29wZW5QdXp6bGUnLCB7IGluc3RydW1lbnQ6IGluc3QgfSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYmFubmVyRGVncmFkZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnb3BlblB1enpsZScsIHt9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVyb3V0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlDbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdvcGVuUHV6emxlJywge30pO1xuICAgIH0pO1xuXG4gICAgLy8gRmxpZ2h0IGJ1dHRvbnMgKHBvaW50ZXJkb3duL3VwIGZvciBjb250aW51b3VzIHRocnVzdCBvbiBkZXNrdG9wICYgbW9iaWxlKVxuICAgIGNvbnN0IGJpbmRUaHJ1c3RCdG4gPSAoYnRuOiBIVE1MRWxlbWVudCwgZGlyOiAtMSB8IDEpID0+IHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMudGhydXN0U3RhdGUgPSBkaXI7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgICAgdGhpcy5lbWl0KCd0aHJ1c3QnLCB7IGRpciB9KTtcbiAgICAgIH07XG4gICAgICBjb25zdCBzdG9wID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgICBpZiAodGhpcy50aHJ1c3RTdGF0ZSA9PT0gZGlyKSB7XG4gICAgICAgICAgdGhpcy50aHJ1c3RTdGF0ZSA9IDA7XG4gICAgICAgICAgdGhpcy5lbWl0KCd0aHJ1c3QnLCB7IGRpcjogMCB9KTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHN0YXJ0KTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBzdG9wKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCBzdG9wKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgc3RvcCk7XG4gICAgfTtcblxuICAgIGJpbmRUaHJ1c3RCdG4odGhpcy5idG5EaXZlLCAtMSk7XG4gICAgYmluZFRocnVzdEJ0bih0aGlzLmJ0blJhaXNlLCAxKTtcblxuICAgIHRoaXMuYnRuU2Nhbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYnRuU2Nhbi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuZW1pdCgnc2NhbicpO1xuICAgICAgc2V0VGltZW91dCgoKSA9PiB0aGlzLmJ0blNjYW4uY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyksIDE0MCk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlDbGljaycpO1xuICAgICAgdGhpcy5jbG9zZVR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpQ2xpY2snKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsSW5kZXggPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxJbmRleCArPSAxO1xuICAgICAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jbG9zZVR1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBEaXNjb3ZlcnkgbW9kYWxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpc2Mtb2snKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VEaXNjb3ZlcnkoKTtcbiAgICB9KTtcblxuICAgIC8vIFB1enpsZSBtb2RhbFxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcHV6emxlLWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlUHV6emxlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBMb2cgbW9kYWxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvZy1jbG9zZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlDbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1pc3Npb25Mb2coKTtcbiAgICB9KTtcblxuICAgIC8vIEVuZCBtb2RhbFxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5kLXJlc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuaGlkZUVuZFNjcmVlbigpO1xuICAgICAgdGhpcy5lbWl0KCdyZXN0YXJ0Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkVuZENvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLmhpZGVFbmRTY3JlZW4oKTtcbiAgICAgIHRoaXMuZW1pdCgnY29udGludWVFbmRsZXNzJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHByaXZhdGUgc2V0TW9kYWxEZWx0YShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE9wZW5Db3VudCA9IE1hdGgubWF4KDAsIHRoaXMubW9kYWxPcGVuQ291bnQgKyBkZWx0YSk7XG4gICAgY29uc3QgaGFzTW9kYWwgPSB0aGlzLm1vZGFsT3BlbkNvdW50ID4gMDtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBoYXNNb2RhbCk7XG4gICAgdGhpcy5lbWl0KCdwYXVzZUNoYW5nZScsIHsgcGF1c2VkOiBoYXNNb2RhbCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tb2RhbE9wZW5Db3VudCA+IDA7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdGF0dXNXcmFwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xvc2VUdXRvcmlhbCgpO1xuICAgIHRoaXMuaGlkZUVuZFNjcmVlbigpO1xuICB9XG5cbiAgcHVibGljIHNob3dHYW1lcGxheUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3RhdHVzV3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoc25hcDogSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmRpc2NvdmVyZWRTZXQgPSBuZXcgU2V0KHNuYXAuZGlzY292ZXJlZENvbmNlcHRzKTtcblxuICAgIHRoaXMuaHVkUGhhc2UudGV4dENvbnRlbnQgPSBzbmFwLnBoYXNlTmFtZTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7c25hcC5zY29yZX0gREFUQWA7XG5cbiAgICBjb25zdCBtYXBQY3QgPSBNYXRoLnJvdW5kKHNuYXAubWFwUHJvZ3Jlc3MpO1xuICAgIHRoaXMuaHVkTWFwUGN0LnRleHRDb250ZW50ID0gYCR7bWFwUGN0fSUgKCR7c25hcC5ub2Rlc01hcHBlZH0vJHtzbmFwLnRvdGFsTm9kZXN9KWA7XG4gICAgdGhpcy5iYXJNYXAuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIG1hcFBjdCl9JWA7XG5cbiAgICBjb25zdCBodWxsID0gTWF0aC5yb3VuZChzbmFwLmh1bGwpO1xuICAgIHRoaXMuaHVkSHVsbC50ZXh0Q29udGVudCA9IGAke2h1bGx9JWA7XG4gICAgdGhpcy5iYXJIdWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBodWxsKSl9JWA7XG4gICAgdGhpcy5iYXJIdWxsLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBodWxsIDw9IDYwICYmIGh1bGwgPiAzMCk7XG4gICAgdGhpcy5iYXJIdWxsLmNsYXNzTGlzdC50b2dnbGUoJ2NyaXQnLCBodWxsIDw9IDMwKTtcblxuICAgIGNvbnN0IHJhZCA9IE1hdGgucm91bmQoc25hcC5yYWRpYXRpb24pO1xuICAgIHRoaXMuaHVkUmFkLnRleHRDb250ZW50ID0gYCR7cmFkfSVgO1xuICAgIHRoaXMuYmFyUmFkLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCByYWQpKX0lYDtcblxuICAgIGlmIChzbmFwLmRlcHRoS20gPj0gMCkge1xuICAgICAgdGhpcy5odWREZXB0aC50ZXh0Q29udGVudCA9IGArJHtNYXRoLnJvdW5kKHNuYXAuZGVwdGhLbSkudG9Mb2NhbGVTdHJpbmcoKX0ga21gO1xuICAgICAgdGhpcy5odWREZXB0aC5zdHlsZS5jb2xvciA9ICcjOGRmNWZmJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWREZXB0aC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc25hcC5kZXB0aEttKS50b0xvY2FsZVN0cmluZygpfSBrbSBIXHUyMDgyYDtcbiAgICAgIHRoaXMuaHVkRGVwdGguc3R5bGUuY29sb3IgPSAnIzJlZjJhNSc7XG4gICAgfVxuXG4gICAgdGhpcy5odWRWZWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnZlbG9jaXR5S21zLnRvRml4ZWQoMSl9IGttL3NgO1xuICAgIHRoaXMubG9nQ291bnQudGV4dENvbnRlbnQgPSBgJHtzbmFwLmRpc2NvdmVyZWRDb25jZXB0cy5sZW5ndGh9LyR7Q09OQ0VQVF9PUkRFUi5sZW5ndGh9YDtcblxuICAgIHRoaXMuaW5zdE1hZy5jbGFzc0xpc3QudG9nZ2xlKCdkZWdyYWRlZCcsICFzbmFwLmluc3RydW1lbnRzLm1hZ25ldG9tZXRlcik7XG4gICAgdGhpcy5pbnN0R3Jhdi5jbGFzc0xpc3QudG9nZ2xlKCdkZWdyYWRlZCcsICFzbmFwLmluc3RydW1lbnRzLmdyYXZpdHkpO1xuICAgIHRoaXMuaW5zdFRoci5jbGFzc0xpc3QudG9nZ2xlKCdkZWdyYWRlZCcsICFzbmFwLmluc3RydW1lbnRzLnRocnVzdGVycyk7XG5cbiAgICBjb25zdCBhbnlEZWdyYWRlZCA9XG4gICAgICAhc25hcC5pbnN0cnVtZW50cy5tYWduZXRvbWV0ZXIgfHwgIXNuYXAuaW5zdHJ1bWVudHMuZ3Jhdml0eSB8fCAhc25hcC5pbnN0cnVtZW50cy50aHJ1c3RlcnM7XG5cbiAgICB0aGlzLmJhbm5lckRlZ3JhZGVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFhbnlEZWdyYWRlZCk7XG4gICAgdGhpcy5idG5SZXJvdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFhbnlEZWdyYWRlZCk7XG5cbiAgICBpZiAoc25hcC5vdmVyY2hhcmdlU2VjID4gMCkge1xuICAgICAgdGhpcy5iYW5uZXJPdmVyY2hhcmdlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5iYW5uZXJPdmVyY2hhcmdlLnRleHRDb250ZW50ID0gYFx1MjZBMSBPVkVSQ0hBUkdFIEJPT1NUICgke3NuYXAub3ZlcmNoYXJnZVNlYy50b0ZpeGVkKDEpfXMpIFx1MDBCNyAyXHUwMEQ3IERBVEEgJiBTSElFTERgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJhbm5lck92ZXJjaGFyZ2UuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5UdXRvcmlhbChzdGVwID0gMCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IHN0ZXA7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RyaXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5oaW50QmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxJbmRleF07XG4gICAgdGhpcy50dXRLaWNrZXIudGV4dENvbnRlbnQgPSBgU1RFUCAke3RoaXMudHV0b3JpYWxJbmRleCArIDF9LyR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHMudGl0bGU7XG4gICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gYCR7cy5ib2R5fSAke3MudGlwfWA7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMudHV0b3JpYWxJbmRleCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdEb25lJyA6ICdOZXh0JztcblxuICAgIHRoaXMudHV0RG90cy5pbm5lckhUTUwgPSAnJztcbiAgICBUVVRPUklBTF9TVEVQUy5mb3JFYWNoKChfLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGRvdC5jbGFzc05hbWUgPSBpZHggPT09IHRoaXMudHV0b3JpYWxJbmRleCA/ICdzdGVwLWRvdCBhY3RpdmUnIDogJ3N0ZXAtZG90JztcbiAgICAgIHRoaXMudHV0RG90cy5hcHBlbmRDaGlsZChkb3QpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNsb3NlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdHJpcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgdGhpcy50dXRvcmlhbFN0cmlwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGludEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RGlzY292ZXJ5KGNvbmNlcHRJZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm1vZGFsRGlzY292ZXJ5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICBjb25zdCBjb25jZXB0ID0gRURVQ0FUSU9OQUxfQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICB0aGlzLmRpc2NvdmVyZWRTZXQuYWRkKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5kaXNjS2lja2VyLnRleHRDb250ZW50ID0gYE5FVyBDT05DRVBUIFx1MDBCNyAke2NvbmNlcHQuc2hvcnRUYWd9YDtcbiAgICB0aGlzLmRpc2NUaXRsZS50ZXh0Q29udGVudCA9IGNvbmNlcHQudGl0bGU7XG4gICAgdGhpcy5kaXNjQm9keS50ZXh0Q29udGVudCA9IGNvbmNlcHQuZGVmaW5pdGlvbjtcbiAgICB0aGlzLmRpc2NGYWN0LmlubmVySFRNTCA9IGA8c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtjb25jZXB0LnJlYWxXb3JsZEZhY3QucmVwbGFjZSgnUmVhbCBKdW5vIEZhY3Q6ICcsICcnKX1gO1xuICAgIHRoaXMubW9kYWxEaXNjb3ZlcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRNb2RhbERlbHRhKDEpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlRGlzY292ZXJ5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGFsRGlzY292ZXJ5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICB0aGlzLm1vZGFsRGlzY292ZXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2V0TW9kYWxEZWx0YSgtMSk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkNpcmN1aXRQdXp6bGUoaW5zdHJ1bWVudDogSW5zdHJ1bWVudElkLCBwaGFzZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm1vZGFsUHV6emxlLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZVB1enpsZUluc3QgPSBpbnN0cnVtZW50O1xuICAgIGNvbnN0IGdyaWRTaXplID0gcGhhc2UgPj0gMyA/IDQgOiAzO1xuICAgIHRoaXMuYWN0aXZlUHV6emxlID0gZ2VuZXJhdGVDaXJjdWl0UHV6emxlKGdyaWRTaXplKTtcblxuICAgIGNvbnN0IG1ldGEgPSBJTlNUUlVNRU5UX01FVEFbaW5zdHJ1bWVudF07XG4gICAgdGhpcy5wdXp6bGVUaXRsZS50ZXh0Q29udGVudCA9IGBSZXJvdXRlIFBvd2VyIFx1MjE5MiAke21ldGEubmFtZX1gO1xuICAgIHRoaXMucHV6emxlVGFyZ2V0TmFtZS5pbm5lckhUTUwgPSBgJHttZXRhLnNob3J0fTxicj5PTkxJTkVgO1xuICAgIHRoaXMucHV6emxlVGFyZ2V0QmFkZ2UuY2xhc3NMaXN0LnJlbW92ZSgncG93ZXJlZCcpO1xuXG4gICAgdGhpcy5yZW5kZXJQdXp6bGVHcmlkKCk7XG4gICAgdGhpcy5tb2RhbFB1enpsZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNldE1vZGFsRGVsdGEoMSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclB1enpsZUdyaWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZVB1enpsZSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgc2l6ZSwgdGlsZXMsIGVudHJ5Um93LCBleGl0Um93LCBzb2x2ZWQgfSA9IHRoaXMuYWN0aXZlUHV6emxlO1xuICAgIHRoaXMucHV6emxlR3JpZC5zdHlsZS5ncmlkVGVtcGxhdGVDb2x1bW5zID0gYHJlcGVhdCgke3NpemV9LCAxZnIpYDtcbiAgICB0aGlzLnB1enpsZUdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICB0aGlzLnB1enpsZVRhcmdldEJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ3Bvd2VyZWQnLCBzb2x2ZWQpO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBzaXplOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgc2l6ZTsgYysrKSB7XG4gICAgICAgIGNvbnN0IHRpbGUgPSB0aWxlc1tyXVtjXTtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2lyY3VpdC1jZWxsJHt0aWxlLnBvd2VyZWQgPyAnIHBvd2VyZWQnIDogJyd9YDtcbiAgICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIGBDaXJjdWl0IHRpbGUgcm93ICR7ciArIDF9IGNvbCAke2MgKyAxfWApO1xuICAgICAgICBidG4uaW5uZXJIVE1MID0gdGhpcy5idWlsZFRpbGVTdmcoXG4gICAgICAgICAgZ2V0VGlsZU1hc2sodGlsZSksXG4gICAgICAgICAgdGlsZS5wb3dlcmVkLFxuICAgICAgICAgIGMgPT09IDAgJiYgciA9PT0gZW50cnlSb3csXG4gICAgICAgICAgYyA9PT0gc2l6ZSAtIDEgJiYgciA9PT0gZXhpdFJvd1xuICAgICAgICApO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKCF0aGlzLmFjdGl2ZVB1enpsZSB8fCB0aGlzLmFjdGl2ZVB1enpsZS5zb2x2ZWQpIHJldHVybjtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3B1enpsZUNsaWNrJywgeyBqaXR0ZXI6IDAuMDggfSk7XG4gICAgICAgICAgY29uc3QganVzdFNvbHZlZCA9IHJvdGF0ZUNpcmN1aXRUaWxlKHRoaXMuYWN0aXZlUHV6emxlLCByLCBjKTtcbiAgICAgICAgICB0aGlzLnJlbmRlclB1enpsZUdyaWQoKTtcbiAgICAgICAgICBpZiAoanVzdFNvbHZlZCkge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdwdXp6bGVTdWNjZXNzJyk7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgICAgdGhpcy5jbG9zZVB1enpsZSgpO1xuICAgICAgICAgICAgICB0aGlzLmVtaXQoJ3B1enpsZVNvbHZlZCcsIHsgaW5zdHJ1bWVudDogdGhpcy5hY3RpdmVQdXp6bGVJbnN0IH0pO1xuICAgICAgICAgICAgfSwgNDIwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnB1enpsZUdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGlsZVN2ZyhtYXNrOiBudW1iZXIsIHBvd2VyZWQ6IGJvb2xlYW4sIGlzRW50cnk6IGJvb2xlYW4sIGlzRXhpdDogYm9vbGVhbik6IHN0cmluZyB7XG4gICAgY29uc3Qgc3Ryb2tlID0gcG93ZXJlZCA/ICcjMzhlMmZmJyA6ICcjNTM2Y2E4JztcbiAgICBjb25zdCBnbG93ID0gcG93ZXJlZCA/ICdmaWx0ZXI9XCJkcm9wLXNoYWRvdygwIDAgNHB4ICMzOGUyZmYpXCInIDogJyc7XG4gICAgY29uc3QgbGluZXM6IHN0cmluZ1tdID0gW107XG5cbiAgICBpZiAobWFzayAmIERJUl9OKSBsaW5lcy5wdXNoKCc8bGluZSB4MT1cIjMyXCIgeTE9XCIzMlwiIHgyPVwiMzJcIiB5Mj1cIjJcIiAvPicpO1xuICAgIGlmIChtYXNrICYgRElSX0UpIGxpbmVzLnB1c2goJzxsaW5lIHgxPVwiMzJcIiB5MT1cIjMyXCIgeDI9XCI2MlwiIHkyPVwiMzJcIiAvPicpO1xuICAgIGlmIChtYXNrICYgRElSX1MpIGxpbmVzLnB1c2goJzxsaW5lIHgxPVwiMzJcIiB5MT1cIjMyXCIgeDI9XCIzMlwiIHkyPVwiNjJcIiAvPicpO1xuICAgIGlmIChtYXNrICYgRElSX1cpIGxpbmVzLnB1c2goJzxsaW5lIHgxPVwiMzJcIiB5MT1cIjMyXCIgeDI9XCIyXCIgeTI9XCIzMlwiIC8+Jyk7XG5cbiAgICBjb25zdCBlbnRyeU1hcmtlciA9IGlzRW50cnlcbiAgICAgID8gJzxwb2x5Z29uIHBvaW50cz1cIjIsMjQgMTIsMzIgMiw0MFwiIGZpbGw9XCIjZmZiMDIwXCIgLz4nXG4gICAgICA6ICcnO1xuICAgIGNvbnN0IGV4aXRNYXJrZXIgPSBpc0V4aXRcbiAgICAgID8gYDxwb2x5Z29uIHBvaW50cz1cIjUyLDI0IDYyLDMyIDUyLDQwXCIgZmlsbD1cIiR7cG93ZXJlZCA/ICcjMmVmMmE1JyA6ICcjZmYzYjlhJ31cIiAvPmBcbiAgICAgIDogJyc7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPHN2ZyB2aWV3Qm94PVwiMCAwIDY0IDY0XCIgeG1sbnM9XCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Z1wiPlxuICAgICAgICA8ZyBzdHJva2U9XCIke3N0cm9rZX1cIiBzdHJva2Utd2lkdGg9XCI4XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiICR7Z2xvd30+XG4gICAgICAgICAgJHtsaW5lcy5qb2luKCcnKX1cbiAgICAgICAgPC9nPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMzJcIiBjeT1cIjMyXCIgcj1cIjdcIiBmaWxsPVwiJHtwb3dlcmVkID8gJyNkOGZiZmYnIDogJyMzMTQ1NzgnfVwiIHN0cm9rZT1cIiR7c3Ryb2tlfVwiIHN0cm9rZS13aWR0aD1cIjJcIiAvPlxuICAgICAgICAke2VudHJ5TWFya2VyfVxuICAgICAgICAke2V4aXRNYXJrZXJ9XG4gICAgICA8L3N2Zz5cbiAgICBgO1xuICB9XG5cbiAgcHVibGljIGNsb3NlUHV6emxlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGFsUHV6emxlLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICB0aGlzLm1vZGFsUHV6emxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlUHV6emxlID0gbnVsbDtcbiAgICB0aGlzLnNldE1vZGFsRGVsdGEoLTEpO1xuICB9XG5cbiAgcHVibGljIG9wZW5NaXNzaW9uTG9nKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5tb2RhbExvZy5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgdGhpcy5sb2dMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaWQgb2YgQ09OQ0VQVF9PUkRFUikge1xuICAgICAgY29uc3QgYyA9IEVEVUNBVElPTkFMX0NPTkNFUFRTW2lkXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5kaXNjb3ZlcmVkU2V0LmhhcyhpZCk7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9IGBsb2ctZW50cnkke3VubG9ja2VkID8gJycgOiAnIGxvY2tlZCd9YDtcbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8aDQ+PHNwYW4+JHtjLnRpdGxlfTwvc3Bhbj48c21hbGwgc3R5bGU9XCJjb2xvcjojMmVmMmE1O2ZvbnQtc2l6ZToxMXB4O1wiPk1BUFBFRDwvc21hbGw+PC9oND5cbiAgICAgICAgICA8cD4ke2MuZGVmaW5pdGlvbn08L3A+XG4gICAgICAgICAgPHAgY2xhc3M9XCJsb2ctZmFjdFwiPlx1MjYwNSAke2MucmVhbFdvcmxkRmFjdH08L3A+XG4gICAgICAgIGA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8aDQ+PHNwYW4+Pz8/ICgke2Muc2hvcnRUYWd9KTwvc3Bhbj48c21hbGwgc3R5bGU9XCJjb2xvcjojOWViOWQ5O2ZvbnQtc2l6ZToxMXB4O1wiPlVORElTQ09WRVJFRDwvc21hbGw+PC9oND5cbiAgICAgICAgICA8cD5IaW50OiAke2MudW5sb2NrSGludH08L3A+XG4gICAgICAgIGA7XG4gICAgICB9XG4gICAgICB0aGlzLmxvZ0xpc3QuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuICAgIHRoaXMubW9kYWxMb2cuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRNb2RhbERlbHRhKDEpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlTWlzc2lvbkxvZygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RhbExvZy5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgdGhpcy5tb2RhbExvZy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNldE1vZGFsRGVsdGEoLTEpO1xuICB9XG5cbiAgcHVibGljIHNob3dFbmRTY3JlZW4odmljdG9yeTogYm9vbGVhbiwgc25hcDogSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnSlVOTyBNSVNTSU9OIENPTVBMRVRFJyA6ICdTQUZFIE1PREUgRU5HQUdFRCc7XG4gICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9IHZpY3RvcnlcbiAgICAgID8gJ0p1cGl0ZXJcdTIwMTlzIE1hZ25ldG9zcGhlcmUgTWFwcGVkISdcbiAgICAgIDogJ1JhZGlhdGlvbiBMaW1pdCBSZWFjaGVkJztcbiAgICB0aGlzLmVuZEJvZHkudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/ICdJbmNyZWRpYmxlIHBpbG90aW5nLCBOYXZpZ2F0b3IhIFlvdSBwbHVuZ2VkIDE1LDAwMCBrbSBpbnRvIEp1cGl0ZXJcdTIwMTlzIGxpcXVpZCBtZXRhbGxpYyBoeWRyb2dlbiBkeW5hbW8sIGR1Y2tlZCBiZW5lYXRoIGl0cyBsZXRoYWwgcmFkaWF0aW9uIGJlbHRzLCBhbmQgbWFwcGVkIGl0cyBwb2xhciBhdXJvcmFzIGFuZCBmdXp6eSBjb3JlLidcbiAgICAgIDogJ0ludGVuc2UgZXF1YXRvcmlhbCByYWRpYXRpb24gZm9yY2VkIEp1bm8gaW50byBTYWZlIE1vZGUgdG8gcHJvdGVjdCBpdHMgdGl0YW5pdW0gdmF1bHQuIFRyeSBkaXZpbmcgZGVlcGVyIHVuZGVyIHRoZSByYWRpYXRpb24gdG9ydXMgYW5kIHJlcm91dGluZyBwb3dlciB3aGVuIHNwaWtlcyBvY2N1ciEnO1xuXG4gICAgdGhpcy5lbmRTY29yZS50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmV9YDtcbiAgICB0aGlzLmVuZE1hcC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc25hcC5tYXBQcm9ncmVzcyl9JWA7XG4gICAgdGhpcy5lbmRDb25jZXB0cy50ZXh0Q29udGVudCA9IGAke3NuYXAuZGlzY292ZXJlZENvbmNlcHRzLmxlbmd0aH0vJHtDT05DRVBUX09SREVSLmxlbmd0aH1gO1xuICAgIHRoaXMuZW5kUHV6emxlcy50ZXh0Q29udGVudCA9IGAke3NuYXAucHV6emxlc1NvbHZlZH1gO1xuXG4gICAgY29uc3QgcmFuayA9XG4gICAgICBzbmFwLnNjb3JlID49IDIyMDBcbiAgICAgICAgPyAnUmFuazogQ2hpZWYgSm92aWFuIER5bmFtbyBDYXJ0b2dyYXBoZXInXG4gICAgICAgIDogc25hcC5zY29yZSA+PSAxMzAwXG4gICAgICAgID8gJ1Jhbms6IFNlbmlvciBQb2xhciBQbHVuZ2UgTmF2aWdhdG9yJ1xuICAgICAgICA6ICdSYW5rOiBPcmJpdGFsIE1hZ25ldG9zcGhlcmUgQ2FkZXQnO1xuICAgIHRoaXMuZW5kUmFuay5pbm5lckhUTUwgPSBgPHN0cm9uZz4ke3Jhbmt9PC9zdHJvbmc+IFx1MjAxNCBKdXBpdGVyXHUyMDE5cyBtYWduZXRvc3BoZXJlIHN0cmV0Y2hlcyBtaWxsaW9ucyBvZiBraWxvbWV0ZXJzIGludG8gc3BhY2UsIHBvd2VyZWQgYnkgaXRzIGhpZGRlbiBsaXF1aWQgbWV0YWxsaWMgaHlkcm9nZW4gb2NlYW4uYDtcblxuICAgIHRoaXMuYnRuRW5kQ29udGludWUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpY3RvcnkpO1xuICAgIHRoaXMubW9kYWxFbmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRNb2RhbERlbHRhKDEpO1xuICB9XG5cbiAgcHVibGljIGhpZGVFbmRTY3JlZW4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kYWxFbmQuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuICAgIHRoaXMubW9kYWxFbmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRNb2RhbERlbHRhKC0xKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFBIQVNFX05BTUVTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHR5cGUge1xuICBDb25jZXB0SWQsXG4gIEh1ZFNuYXBzaG90LFxuICBJbnN0cnVtZW50SWQsXG4gIEluc3RydW1lbnRTdGF0ZSxcbiAgU2NpZW5jZU5vZGUsXG4gIFNjaWVuY2VOb2RlS2luZCxcbiAgU2NyZWVuU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgQXVkaW9TeXN0ZW0gfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgVUlTeXN0ZW0gfSBmcm9tICcuLi9zeXN0ZW1zL3VpJztcblxuaW50ZXJmYWNlIFNjYW5XYXZlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nQ2FsbG91dCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUb3J1c1BhcnRpY2xlIHtcbiAgc2lkZTogLTEgfCAxO1xuICBvZmZzZXRBbmdsZTogbnVtYmVyO1xuICBvcmJpdFI6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5jb25zdCBKVVBJVEVSX1JBRElVUyA9IDEzMjtcbmNvbnN0IE1JTl9PUkJJVF9SID0gMTQ4OyAgICAgIC8vIERlZXAgY3V0YXdheSBza2ltICgtMTUsMDAwIGttIG1ldGFsbGljIEgyIHNjYW4gZGVwdGgpXG5jb25zdCBNQVhfT1JCSVRfUiA9IDMzODsgICAgICAvLyBIaWdoIHNhZmUgb3V0ZXIgb3JiaXRcbmNvbnN0IEJFTFRfSU5ORVJfUiA9IDE5NDsgICAgIC8vIFNhZmUgcG9sYXIgcGx1bmdlIGdhcCBzaXRzIGJldHdlZW4gMTQ4IGFuZCAxOTQhXG5jb25zdCBCRUxUX09VVEVSX1IgPSAyODY7XG5jb25zdCBCRUxUX0xBVF9MSU1JVCA9IDAuNDg7ICAvLyB8c2luKGFuZ2xlKXwgPCAwLjQ4IGlzIGVxdWF0b3JpYWwgYmVsdCB6b25lXG5jb25zdCBUT1RBTF9NSVNTSU9OX05PREVTID0gMTI7XG5cbmV4cG9ydCBjbGFzcyBPcmJpdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvU3lzdGVtO1xuICBwcml2YXRlIHVpITogVUlTeXN0ZW07XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGJnU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGp1cGl0ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUganVub1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmaWVsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZWx0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGF1cm9yYUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvcmJpdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBub2RlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhYmVsT2JqZWN0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuXG4gIC8vIEdhbWUgU3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW5TdGF0ZTogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGVuZGxlc3NNb2RlID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG5cbiAgLy8gSnVubyBPcmJpdGFsIEtpbmVtYXRpY3NcbiAgcHJpdmF0ZSBvcmJpdEFuZ2xlID0gLU1hdGguUEkgLyAyOyAvLyBTdGFydCBhYm92ZSBOb3J0aCBQb2xlXG4gIHByaXZhdGUgb3JiaXRSYWRpdXMgPSAyNDg7XG4gIHByaXZhdGUgdGFyZ2V0UmFkaXVzID0gMjQ4O1xuICBwcml2YXRlIHJhZGlhbFZlbCA9IDA7XG4gIHByaXZhdGUganVub1ggPSAwO1xuICBwcml2YXRlIGp1bm9ZID0gLTI0ODtcbiAgcHJpdmF0ZSB0aHJ1c3RJbnB1dDogLTEgfCAwIHwgMSA9IDA7XG4gIHByaXZhdGUga2V5Ym9hcmRUaHJ1c3Q6IC0xIHwgMCB8IDEgPSAwO1xuICBwcml2YXRlIGRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnREaXN0ID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRUYXJnZXRSID0gMjQ4O1xuXG4gIC8vIE1pc3Npb24gVGVsZW1ldHJ5ICYgU3lzdGVtc1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBodWxsID0gMTAwO1xuICBwcml2YXRlIHJhZGlhdGlvbiA9IDA7XG4gIHByaXZhdGUgbmV4dFNwaWtlVGhyZXNob2xkID0gNDI7XG4gIHByaXZhdGUgbm9kZXNNYXBwZWQgPSAwO1xuICBwcml2YXRlIHBoYXNlID0gMTtcbiAgcHJpdmF0ZSBwdXp6bGVzU29sdmVkID0gMDtcbiAgcHJpdmF0ZSBvdmVyY2hhcmdlU2VjID0gMDtcbiAgcHJpdmF0ZSBzY2FuQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHRocnVzdGVyU2Z4VGltZXIgPSAwO1xuICBwcml2YXRlIHJhZFNmeFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBodWRTeW5jVGltZXIgPSAwO1xuICBwcml2YXRlIHNhZmVHYXBTdHJlYWsgPSAwO1xuXG4gIHByaXZhdGUgaW5zdHJ1bWVudHM6IEluc3RydW1lbnRTdGF0ZSA9IHtcbiAgICBtYWduZXRvbWV0ZXI6IHRydWUsXG4gICAgZ3Jhdml0eTogdHJ1ZSxcbiAgICB0aHJ1c3RlcnM6IHRydWUsXG4gIH07XG5cbiAgcHJpdmF0ZSBkaXNjb3ZlcmVkID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIHByaXZhdGUgc2NpZW5jZU5vZGVzOiBTY2llbmNlTm9kZVtdID0gW107XG4gIHByaXZhdGUgc2NhbldhdmVzOiBTY2FuV2F2ZVtdID0gW107XG4gIHByaXZhdGUgY2FsbG91dHM6IEZsb2F0aW5nQ2FsbG91dFtdID0gW107XG4gIHByaXZhdGUgdG9ydXNQYXJ0aWNsZXM6IFRvcnVzUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIEtleWJvYXJkXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXM/OiB7XG4gICAgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNQQUNFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgTDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBNOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHByZXZHYW1lcGFkU2NhbiA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZHYW1lcGFkUmVwYWlyID0gZmFsc2U7XG5cbiAgLy8gQm91bmQgcmVzaXplIGhhbmRsZXIgZm9yIGNsZWFuIHRlYXJkb3duXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgIHRoaXMubGF5b3V0Q2FtZXJhKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT3JiaXRTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZEV4dGVybmFsU3lzdGVtcyhhdWRpbzogQXVkaW9TeXN0ZW0sIHVpOiBVSVN5c3RlbSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnVpID0gdWk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BhY2VfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnanVwaXRlcicsICdhc3NldHMvc3ByaXRlcy9qdXBpdGVyX2N1dGF3YXkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdqdW5vJywgJ2Fzc2V0cy9zcHJpdGVzL2p1bm9fcHJvYmUucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmxhYmVsT2JqZWN0cyA9IFtdO1xuICAgIHRoaXMuc2NhbldhdmVzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMuc2NpZW5jZU5vZGVzID0gW107XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGltYWdlIGNlbnRlcmVkIG9uIHdvcmxkIG9yaWdpblxuICAgIHRoaXMuYmdTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BhY2VfYmcnKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIERpcG9sZSBNYWduZXRpYyBGaWVsZCBMaW5lcyAoYmVoaW5kIEp1cGl0ZXIpXG4gICAgdGhpcy5maWVsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyAzLiBQb2xhciBYLVJheSBBdXJvcmFzIChiZWhpbmQvcmltIG9mIHBvbGVzKVxuICAgIHRoaXMuYXVyb3JhR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIDQuIEp1cGl0ZXIgQ3V0YXdheSBDZW50ZXJwaWVjZVxuICAgIHRoaXMuanVwaXRlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdqdXBpdGVyJykuc2V0RGVwdGgoNCk7XG4gICAgY29uc3QganVwaXRlclNjYWxlID0gKEpVUElURVJfUkFESVVTICogMikgLyA1MTI7XG4gICAgdGhpcy5qdXBpdGVyU3ByaXRlLnNldFNjYWxlKGp1cGl0ZXJTY2FsZSk7XG5cbiAgICAvLyA1LiBFcXVhdG9yaWFsIFJhZGlhdGlvbiBUb3J1cyBSaW5nc1xuICAgIHRoaXMuYmVsdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyA2LiBPcmJpdGFsIFRyYWplY3RvcnkgUHJldmlldyAmIERlcHRoIFJpbmdzXG4gICAgdGhpcy5vcmJpdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyA3LiBTY2llbmNlIFRhcmdldHNcbiAgICB0aGlzLm5vZGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gOC4gSnVubyBTcGFjZWNyYWZ0XG4gICAgdGhpcy5qdW5vU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgLXRoaXMub3JiaXRSYWRpdXMsICdqdW5vJykuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5qdW5vU3ByaXRlLnNldFNjYWxlKDU4IC8gMjU2KTtcblxuICAgIC8vIDkuIFNjYW4gUmluZ3MsIFRocnVzdGVyIFBsdW1lcyAmIFNwYXJrc1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIFN1YnRsZSBpbi13b3JsZCBsYWJlbHMgb24gdGhlIGN1dGF3YXkgZGlhZ3JhbVxuICAgIHRoaXMuY3JlYXRlV29ybGRMYWJlbHMoKTtcblxuICAgIC8vIFNlZWQgZ2xvd2luZyB0b3J1cyBwYXJ0aWNsZXNcbiAgICB0aGlzLnRvcnVzUGFydGljbGVzID0gW107XG4gICAgY29uc3QgYmVsdENvbG9ycyA9IFsweGZmM2I5YSwgMHhmZmIwMjAsIDB4MzhlMmZmLCAweGMwODRmY107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NDsgaSsrKSB7XG4gICAgICB0aGlzLnRvcnVzUGFydGljbGVzLnB1c2goe1xuICAgICAgICBzaWRlOiBpICUgMiA9PT0gMCA/IDEgOiAtMSxcbiAgICAgICAgb2Zmc2V0QW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgb3JiaXRSOiAwLjIgKyBNYXRoLnJhbmRvbSgpICogMC44LFxuICAgICAgICBzcGVlZDogKDAuOSArIE1hdGgucmFuZG9tKCkgKiAxLjQpICogKGkgJSAyID09PSAwID8gMSA6IC0xKSxcbiAgICAgICAgc2l6ZTogMS44ICsgTWF0aC5yYW5kb20oKSAqIDIuNixcbiAgICAgICAgY29sb3I6IGJlbHRDb2xvcnNbaSAlIGJlbHRDb2xvcnMubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIElucHV0IHNldHVwXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgU1BBQ0U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIFI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKSxcbiAgICAgICAgTDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkwpLFxuICAgICAgICBNOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTSksXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIERpcmVjdCBkcmFnLWlud2FyZCAvIGRyYWctb3V0d2FyZCBzdGVlcmluZyBvbiBjYW52YXNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLmRyYWdBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnU3RhcnREaXN0ID0gTWF0aC5oeXBvdCh3b3JsZFB0LngsIHdvcmxkUHQueSk7XG4gICAgICB0aGlzLmRyYWdTdGFydFRhcmdldFIgPSB0aGlzLnRhcmdldFJhZGl1cztcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ0FjdGl2ZSB8fCB0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGNvbnN0IGN1ckRpc3QgPSBNYXRoLmh5cG90KHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICAgIGNvbnN0IGRlbHRhID0gKGN1ckRpc3QgLSB0aGlzLmRyYWdTdGFydERpc3QpICogMC45O1xuICAgICAgdGhpcy50YXJnZXRSYWRpdXMgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmRyYWdTdGFydFRhcmdldFIgKyBkZWx0YSwgTUlOX09SQklUX1IsIE1BWF9PUkJJVF9SKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgICB9O1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cG91dHNpZGUnLCBlbmREcmFnKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgY2FtZXJhIGxheW91dFxuICAgIHRoaXMubGF5b3V0Q2FtZXJhKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB9KTtcblxuICAgIC8vIERyYXcgaW5pdGlhbCBmcmFtZSBpbW1lZGlhdGVseSBmb3IgdGl0bGUgc2NyZWVuIGJhY2tkcm9wXG4gICAgdGhpcy51cGRhdGVKdW5vUG9zaXRpb24oKTtcbiAgICB0aGlzLnJlbmRlclNjZW5lTGF5ZXJzKCk7XG4gICAgdGhpcy51aS5zaG93VGl0bGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlV29ybGRMYWJlbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzhkZjVmZicsXG4gICAgICBzdHJva2U6ICcjMDUwODE3JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9O1xuXG4gICAgY29uc3QgbWFrZUxhYmVsID0gKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yID0gJyM4ZGY1ZmYnKSA9PiB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgeSwgdGV4dCwgeyAuLi5zdHlsZSwgY29sb3IgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCg4KVxuICAgICAgICAuc2V0QWxwaGEoMC44Mik7XG4gICAgICB0aGlzLmxhYmVsT2JqZWN0cy5wdXNoKHQpO1xuICAgICAgcmV0dXJuIHQ7XG4gICAgfTtcblxuICAgIG1ha2VMYWJlbCgwLCAtMTcyLCAnTk9SVEggWC1SQVkgQVVST1JBJywgJyM2N2U4ZjknKTtcbiAgICBtYWtlTGFiZWwoMCwgMTcyLCAnU09VVEggWC1SQVkgQVVST1JBJywgJyM2N2U4ZjknKTtcbiAgICBtYWtlTGFiZWwoLTI0MiwgMCwgJ1JBRElBVElPTlxcblRPUlVTJywgJyNmZjgwYzAnKTtcbiAgICBtYWtlTGFiZWwoMjQyLCAwLCAnUkFESUFUSU9OXFxuVE9SVVMnLCAnI2ZmODBjMCcpO1xuICAgIG1ha2VMYWJlbCg0NiwgLTQyLCAnTUVUQUxMSUMgSFx1MjA4MlxcbkRZTkFNTycsICcjYTVmM2ZjJyk7XG4gICAgbWFrZUxhYmVsKDE2OCwgMjIsICdTQUZFXFxuR0FQJywgJyMyZWYyYTUnKTtcbiAgICBtYWtlTGFiZWwoLTE2OCwgMjIsICdTQUZFXFxuR0FQJywgJyMyZWYyYTUnKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Q2FtZXJhKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjYW0uY2VudGVyT24oMCwgMCk7XG5cbiAgICAvLyBGaXQgYSA3NDB4NzQwIHdvcmxkIHN0YWdlIG5pY2VseSBpbnNpZGUgYW55IGFzcGVjdCByYXRpbyAoZGVza3RvcCwgZWRpdG9yIHBhbmUsIHBvcnRyYWl0L2xhbmRzY2FwZSBwaG9uZSlcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KTtcbiAgICBjb25zdCB6b29tID0gUGhhc2VyLk1hdGguQ2xhbXAobWluRGltIC8gNzMwLCAwLjQ4LCAxLjM1KTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcblxuICAgIC8vIFNjYWxlIGJhY2tncm91bmQgdG8gY292ZXIgZnVsbCB2aWV3cG9ydCBhdCBjdXJyZW50IHpvb21cbiAgICBpZiAodGhpcy5iZ1Nwcml0ZSkge1xuICAgICAgY29uc3Qgd29ybGRXID0gd2lkdGggLyB6b29tO1xuICAgICAgY29uc3Qgd29ybGRIID0gaGVpZ2h0IC8gem9vbTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHdvcmxkVyAvIDIwNDg7XG4gICAgICBjb25zdCBzY2FsZVkgPSB3b3JsZEggLyAxMDI0O1xuICAgICAgdGhpcy5iZ1Nwcml0ZS5zZXRTY2FsZShNYXRoLm1heChzY2FsZVgsIHNjYWxlWSkgKiAxLjA1KTtcbiAgICB9XG4gIH1cblxuICAvLyBQdWJsaWMgQVBJIGNhbGxlZCBieSBVSSAmIHdpbmRvdy5nYW1lXG4gIHB1YmxpYyBzdGFydE5ld01pc3Npb24oc2tpcFR1dG9yaWFsID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmh1bGwgPSAxMDA7XG4gICAgdGhpcy5yYWRpYXRpb24gPSAwO1xuICAgIHRoaXMubmV4dFNwaWtlVGhyZXNob2xkID0gNDI7XG4gICAgdGhpcy5ub2Rlc01hcHBlZCA9IDA7XG4gICAgdGhpcy5waGFzZSA9IDE7XG4gICAgdGhpcy5wdXp6bGVzU29sdmVkID0gMDtcbiAgICB0aGlzLm92ZXJjaGFyZ2VTZWMgPSAwO1xuICAgIHRoaXMuc2NhbkNvb2xkb3duID0gMDtcbiAgICB0aGlzLnNhZmVHYXBTdHJlYWsgPSAwO1xuXG4gICAgdGhpcy5vcmJpdEFuZ2xlID0gLU1hdGguUEkgLyAyIC0gMC4xNTtcbiAgICB0aGlzLm9yYml0UmFkaXVzID0gMjQ2O1xuICAgIHRoaXMudGFyZ2V0UmFkaXVzID0gMjQ2O1xuICAgIHRoaXMucmFkaWFsVmVsID0gMDtcblxuICAgIHRoaXMuaW5zdHJ1bWVudHMgPSB7XG4gICAgICBtYWduZXRvbWV0ZXI6IHRydWUsXG4gICAgICBncmF2aXR5OiB0cnVlLFxuICAgICAgdGhydXN0ZXJzOiB0cnVlLFxuICAgIH07XG4gICAgdGhpcy5kaXNjb3ZlcmVkLmNsZWFyKCk7XG4gICAgdGhpcy5zY2FuV2F2ZXMgPSBbXTtcbiAgICB0aGlzLmNsZWFyQ2FsbG91dHMoKTtcbiAgICB0aGlzLnNwYXduUGhhc2VOb2RlcygxKTtcblxuICAgIHRoaXMudWkuc2hvd0dhbWVwbGF5SHVkKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG5cbiAgICBpZiAoIXNraXBUdXRvcmlhbCkge1xuICAgICAgdGhpcy51aS5vcGVuVHV0b3JpYWwoMCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGVuYWJsZUVuZGxlc3NNb2RlKCk6IHZvaWQge1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSB0cnVlO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgdGhpcy5odWxsID0gTWF0aC5tYXgodGhpcy5odWxsLCA2NSk7XG4gICAgdGhpcy5zcGF3blBoYXNlTm9kZXMoMyk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwdWJsaWMgc2V0VG91Y2hUaHJ1c3QoZGlyOiAtMSB8IDAgfCAxKTogdm9pZCB7XG4gICAgdGhpcy50aHJ1c3RJbnB1dCA9IGRpcjtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2NhbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2NhbkNvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zY2FuQ29vbGRvd24gPSAwLjQ1O1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2NhbicsIHsgaml0dGVyOiAwLjA2IH0pO1xuXG4gICAgY29uc3QgYmFzZVJhbmdlID0gdGhpcy5pbnN0cnVtZW50cy5tYWduZXRvbWV0ZXIgPyA4NiA6IDU0O1xuICAgIGNvbnN0IHNjYW5SYW5nZSA9IHRoaXMub3ZlcmNoYXJnZVNlYyA+IDAgPyBiYXNlUmFuZ2UgKiAxLjMyIDogYmFzZVJhbmdlO1xuXG4gICAgdGhpcy5zY2FuV2F2ZXMucHVzaCh7XG4gICAgICB4OiB0aGlzLmp1bm9YLFxuICAgICAgeTogdGhpcy5qdW5vWSxcbiAgICAgIHJhZGl1czogMTQsXG4gICAgICBtYXhSYWRpdXM6IHNjYW5SYW5nZSxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgY29sb3I6IHRoaXMub3ZlcmNoYXJnZVNlYyA+IDAgPyAweDJlZjJhNSA6IDB4MzhlMmZmLFxuICAgIH0pO1xuXG4gICAgbGV0IG1hcHBlZEFueSA9IGZhbHNlO1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnNjaWVuY2VOb2Rlcykge1xuICAgICAgaWYgKG5vZGUuc2Nhbm5lZCkgY29udGludWU7XG4gICAgICBjb25zdCBueCA9IE1hdGguY29zKG5vZGUuYW5nbGUpICogbm9kZS5yYWRpdXM7XG4gICAgICBjb25zdCBueSA9IE1hdGguc2luKG5vZGUuYW5nbGUpICogbm9kZS5yYWRpdXM7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChueCAtIHRoaXMuanVub1gsIG55IC0gdGhpcy5qdW5vWSk7XG4gICAgICBpZiAoZGlzdCA8PSBzY2FuUmFuZ2UpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZU5vZGVTY2FuKG5vZGUsIG54LCBueSk7XG4gICAgICAgIG1hcHBlZEFueSA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCFtYXBwZWRBbnkpIHtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHRoaXMuanVub1gsIHRoaXMuanVub1kgLSAyNCwgJ1BJTkcgXHUwMEI3IE5PIFRBUkdFVCBJTiBSQU5HRScsICcjOWViOWQ5Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZU5vZGVTY2FuKG5vZGU6IFNjaWVuY2VOb2RlLCBueDogbnVtYmVyLCBueTogbnVtYmVyKTogdm9pZCB7XG4gICAgbm9kZS5zY2FubmVkID0gdHJ1ZTtcbiAgICBub2RlLnNjYW5Qcm9ncmVzcyA9IDE7XG4gICAgdGhpcy5ub2Rlc01hcHBlZCArPSAxO1xuXG4gICAgbGV0IG11bHQgPSB0aGlzLm92ZXJjaGFyZ2VTZWMgPiAwID8gMiA6IDE7XG4gICAgaWYgKCF0aGlzLmluc3RydW1lbnRzLmdyYXZpdHkgJiYgbm9kZS5raW5kID09PSAnZ3Jhdml0eScpIHtcbiAgICAgIG11bHQgKj0gMC42O1xuICAgIH1cbiAgICBjb25zdCBnYWluZWQgPSBNYXRoLnJvdW5kKG5vZGUudmFsdWUgKiBtdWx0KTtcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcblxuICAgIGlmIChub2RlLmtpbmQgPT09ICdhdXJvcmEnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2F1cm9yYScpO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdwb2xhcl9hdXJvcmFzJyk7XG4gICAgfSBlbHNlIGlmIChub2RlLmtpbmQgPT09ICdkeW5hbW8nKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Rpc2NvdmVyeScpO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdtZXRhbGxpY19oeWRyb2dlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Rpc2NvdmVyeScpO1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdmdXp6eV9jb3JlJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubm9kZXNNYXBwZWQgPj0gMykge1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdtYWduZXRvc3BoZXJlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGF3bkNhbGxvdXQobngsIG55IC0gMTgsIGArJHtnYWluZWR9IERBVEEgXHUwMEI3ICR7bm9kZS5sYWJlbH1gLCAnIzJlZjJhNScpO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTUpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHBoYXNlIHByb2dyZXNzaW9uIC8gbWlzc2lvbiB2aWN0b3J5XG4gICAgY29uc3QgcmVtYWluaW5nID0gdGhpcy5zY2llbmNlTm9kZXMuZmlsdGVyKChuKSA9PiAhbi5zY2FubmVkKS5sZW5ndGg7XG4gICAgaWYgKHJlbWFpbmluZyA9PT0gMCkge1xuICAgICAgaWYgKCF0aGlzLmVuZGxlc3NNb2RlICYmIHRoaXMubm9kZXNNYXBwZWQgPj0gVE9UQUxfTUlTU0lPTl9OT0RFUykge1xuICAgICAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICAgIHRoaXMudWkuc2hvd0VuZFNjcmVlbih0cnVlLCB0aGlzLmJ1aWxkSHVkU25hcHNob3QoKSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMucGhhc2UgPSBNYXRoLm1pbigzLCB0aGlzLnBoYXNlICsgMSk7XG4gICAgICB0aGlzLnNwYXduUGhhc2VOb2Rlcyh0aGlzLnBoYXNlKTtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KDAsIC0xOTUsIFBIQVNFX05BTUVTW3RoaXMucGhhc2VdLCAnIzM4ZTJmZicpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHVibGljIHJlcXVlc3RPcGVuUHV6emxlKHByZWZlcnJlZD86IEluc3RydW1lbnRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBkZWdyYWRlZExpc3Q6IEluc3RydW1lbnRJZFtdID0gW107XG4gICAgaWYgKCF0aGlzLmluc3RydW1lbnRzLm1hZ25ldG9tZXRlcikgZGVncmFkZWRMaXN0LnB1c2goJ21hZ25ldG9tZXRlcicpO1xuICAgIGlmICghdGhpcy5pbnN0cnVtZW50cy5ncmF2aXR5KSBkZWdyYWRlZExpc3QucHVzaCgnZ3Jhdml0eScpO1xuICAgIGlmICghdGhpcy5pbnN0cnVtZW50cy50aHJ1c3RlcnMpIGRlZ3JhZGVkTGlzdC5wdXNoKCd0aHJ1c3RlcnMnKTtcblxuICAgIGNvbnN0IHRhcmdldCA9XG4gICAgICBwcmVmZXJyZWQgJiYgIXRoaXMuaW5zdHJ1bWVudHNbcHJlZmVycmVkXVxuICAgICAgICA/IHByZWZlcnJlZFxuICAgICAgICA6IGRlZ3JhZGVkTGlzdFswXSA/PyBwcmVmZXJyZWQgPz8gJ21hZ25ldG9tZXRlcic7XG5cbiAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ2NpcmN1aXRfdmF1bHQnKTtcbiAgICB0aGlzLnVpLm9wZW5DaXJjdWl0UHV6emxlKHRhcmdldCwgdGhpcy5waGFzZSk7XG4gIH1cblxuICBwdWJsaWMgb25QdXp6bGVTb2x2ZWQoaW5zdHJ1bWVudDogSW5zdHJ1bWVudElkKTogdm9pZCB7XG4gICAgdGhpcy5pbnN0cnVtZW50c1tpbnN0cnVtZW50XSA9IHRydWU7XG4gICAgdGhpcy5wdXp6bGVzU29sdmVkICs9IDE7XG4gICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgdGhpcy5odWxsID0gTWF0aC5taW4oMTAwLCB0aGlzLmh1bGwgKyAxNik7XG4gICAgdGhpcy5yYWRpYXRpb24gPSBNYXRoLm1heCgwLCB0aGlzLnJhZGlhdGlvbiAtIDM1KTtcbiAgICB0aGlzLm92ZXJjaGFyZ2VTZWMgPSAxMC4wO1xuICAgIHRoaXMuc3Bhd25DYWxsb3V0KHRoaXMuanVub1gsIHRoaXMuanVub1kgLSAyNiwgJ1x1MjZBMSBPVkVSQ0hBUkdFICsxNTAgREFUQSEnLCAnIzJlZjJhNScpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tDb25jZXB0KGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kaXNjb3ZlcmVkLmhhcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLmRpc2NvdmVyZWQuYWRkKGlkKTtcbiAgICAvLyBTaG93IEstMTIgZWR1Y2F0aW9uYWwgcG9wdXAgaWYgbm8gb3RoZXIgbW9kYWwgaXMgY3VycmVudGx5IG9wZW5cbiAgICBpZiAoIXRoaXMudWkuaXNNb2RhbE9wZW4oKSAmJiB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudWkuc2hvd0Rpc2NvdmVyeShpZCk7XG4gICAgfVxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBoYXNlTm9kZXMocGhhc2U6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwZWNzOiBBcnJheTx7IGtpbmQ6IFNjaWVuY2VOb2RlS2luZDsgYW5nbGU6IG51bWJlcjsgcmFkaXVzOiBudW1iZXI7IGxhYmVsOiBzdHJpbmc7IHZhbHVlOiBudW1iZXIgfT4gPVxuICAgICAgcGhhc2UgPT09IDFcbiAgICAgICAgPyBbXG4gICAgICAgICAgICB7IGtpbmQ6ICdhdXJvcmEnLCBhbmdsZTogLU1hdGguUEkgLyAyICsgMC4yMiwgcmFkaXVzOiAxNzQsIGxhYmVsOiAnTk9SVEggWC1SQVkgQVVST1JBJywgdmFsdWU6IDExMCB9LFxuICAgICAgICAgICAgeyBraW5kOiAnYXVyb3JhJywgYW5nbGU6IE1hdGguUEkgLyAyIC0gMC4xOCwgcmFkaXVzOiAxNzQsIGxhYmVsOiAnU09VVEggWC1SQVkgQVVST1JBJywgdmFsdWU6IDExMCB9LFxuICAgICAgICAgICAgeyBraW5kOiAnZHluYW1vJywgYW5nbGU6IDAuMTIsIHJhZGl1czogMTY4LCBsYWJlbDogJ01FVEFMTElDIEhcdTIwODIgRFlOQU1PJywgdmFsdWU6IDE0MCB9LFxuICAgICAgICAgICAgeyBraW5kOiAnZHluYW1vJywgYW5nbGU6IE1hdGguUEkgLSAwLjE0LCByYWRpdXM6IDE2OCwgbGFiZWw6ICdEWU5BTU8gRkxVWCBOT0RFJywgdmFsdWU6IDE0MCB9LFxuICAgICAgICAgIF1cbiAgICAgICAgOiBwaGFzZSA9PT0gMlxuICAgICAgICA/IFtcbiAgICAgICAgICAgIHsga2luZDogJ2R5bmFtbycsIGFuZ2xlOiAtMC4wOCwgcmFkaXVzOiAxNjIsIGxhYmVsOiAnRVFVQVRPUklBTCBEWU5BTU8nLCB2YWx1ZTogMTYwIH0sXG4gICAgICAgICAgICB7IGtpbmQ6ICdncmF2aXR5JywgYW5nbGU6IE1hdGguUEkgKyAwLjA2LCByYWRpdXM6IDE2MCwgbGFiZWw6ICdHUkFWSVRZIEFOT01BTFknLCB2YWx1ZTogMTcwIH0sXG4gICAgICAgICAgICB7IGtpbmQ6ICdhdXJvcmEnLCBhbmdsZTogLU1hdGguUEkgLyAyIC0gMC4yMiwgcmFkaXVzOiAxNjYsIGxhYmVsOiAnUE9MQVIgU1RPUk0gUklCQk9OJywgdmFsdWU6IDEzMCB9LFxuICAgICAgICAgICAgeyBraW5kOiAnZ3Jhdml0eScsIGFuZ2xlOiBNYXRoLlBJIC8gMiArIDAuMiwgcmFkaXVzOiAxNjgsIGxhYmVsOiAnU09VVEggR1JBVklUWSBXRUxMJywgdmFsdWU6IDE1MCB9LFxuICAgICAgICAgIF1cbiAgICAgICAgOiBbXG4gICAgICAgICAgICB7IGtpbmQ6ICdncmF2aXR5JywgYW5nbGU6IDAuMDQsIHJhZGl1czogMTU2LCBsYWJlbDogJzE1LDAwMCBLTSBGVVpaWSBDT1JFJywgdmFsdWU6IDIxMCB9LFxuICAgICAgICAgICAgeyBraW5kOiAnZHluYW1vJywgYW5nbGU6IE1hdGguUEkgLSAwLjA1LCByYWRpdXM6IDE1NiwgbGFiZWw6ICdERUVQIERZTkFNTyBDVVJSRU5UJywgdmFsdWU6IDIwMCB9LFxuICAgICAgICAgICAgeyBraW5kOiAnYXVyb3JhJywgYW5nbGU6IC1NYXRoLlBJIC8gMiArIDAuMSwgcmFkaXVzOiAxNjAsIGxhYmVsOiAnWC1SQVkgQVVST1JBIENPUkUnLCB2YWx1ZTogMTc1IH0sXG4gICAgICAgICAgICB7IGtpbmQ6ICdncmF2aXR5JywgYW5nbGU6IE1hdGguUEkgLyAyIC0gMC4wOCwgcmFkaXVzOiAxNTgsIGxhYmVsOiAnQ09SRSBNQVNTIEhBUk1PTklDJywgdmFsdWU6IDIxMCB9LFxuICAgICAgICAgIF07XG5cbiAgICB0aGlzLnNjaWVuY2VOb2RlcyA9IHNwZWNzLm1hcCgocywgaWR4KSA9PiAoe1xuICAgICAgaWQ6IGBwJHtwaGFzZX1fbiR7aWR4fV8ke0RhdGUubm93KCl9YCxcbiAgICAgIGtpbmQ6IHMua2luZCxcbiAgICAgIGFuZ2xlOiBzLmFuZ2xlLFxuICAgICAgcmFkaXVzOiBzLnJhZGl1cyxcbiAgICAgIHNjYW5uZWQ6IGZhbHNlLFxuICAgICAgc2NhblByb2dyZXNzOiAwLFxuICAgICAgcHVsc2VQaGFzZTogaWR4ICogMS40LFxuICAgICAgbGFiZWw6IHMubGFiZWwsXG4gICAgICB2YWx1ZTogcy52YWx1ZSxcbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGlzUG9pbnRJblJhZGlhdGlvbkJlbHQoYW5nbGU6IG51bWJlciwgcmFkaXVzOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICByZXR1cm4gTWF0aC5hYnMoTWF0aC5zaW4oYW5nbGUpKSA8IEJFTFRfTEFUX0xJTUlUICYmIHJhZGl1cyA+PSBCRUxUX0lOTkVSX1IgJiYgcmFkaXVzIDw9IEJFTFRfT1VURVJfUjtcbiAgfVxuXG4gIHByaXZhdGUgaXNQb2ludEluU2FmZUdhcChhbmdsZTogbnVtYmVyLCByYWRpdXM6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIHJldHVybiBNYXRoLmFicyhNYXRoLnNpbihhbmdsZSkpIDwgQkVMVF9MQVRfTElNSVQgJiYgcmFkaXVzIDwgQkVMVF9JTk5FUl9SO1xuICB9XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHRpY2sgKHVzZWQgYnkgYm90aCBQaGFzZXIgdXBkYXRlIGFuZCB3aW5kb3cuZ2FtZS5zaW0pXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMuc2ltVGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBHZW50bGUgYW1iaWVudCBvcmJpdCBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5vcmJpdEFuZ2xlICs9IGNsYW1wZWREdCAqIDAuNDI7XG4gICAgICB0aGlzLm9yYml0UmFkaXVzID0gMjI1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC43KSAqIDQyO1xuICAgICAgdGhpcy51cGRhdGVKdW5vUG9zaXRpb24oKTtcbiAgICAgIHRoaXMucmVuZGVyU2NlbmVMYXllcnMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnJlbmRlclNjZW5lTGF5ZXJzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ29vbGRvd25zICYgT3ZlcmNoYXJnZVxuICAgIGlmICh0aGlzLnNjYW5Db29sZG93biA+IDApIHRoaXMuc2NhbkNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zY2FuQ29vbGRvd24gLSBjbGFtcGVkRHQpO1xuICAgIGlmICh0aGlzLm92ZXJjaGFyZ2VTZWMgPiAwKSB0aGlzLm92ZXJjaGFyZ2VTZWMgPSBNYXRoLm1heCgwLCB0aGlzLm92ZXJjaGFyZ2VTZWMgLSBjbGFtcGVkRHQpO1xuICAgIGlmICh0aGlzLnRocnVzdGVyU2Z4VGltZXIgPiAwKSB0aGlzLnRocnVzdGVyU2Z4VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnRocnVzdGVyU2Z4VGltZXIgLSBjbGFtcGVkRHQpO1xuICAgIGlmICh0aGlzLnJhZFNmeFRpbWVyID4gMCkgdGhpcy5yYWRTZnhUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMucmFkU2Z4VGltZXIgLSBjbGFtcGVkRHQpO1xuXG4gICAgLy8gQ29tYmluZSBrZXlib2FyZCArIHRvdWNoICsgZ2FtZXBhZCB0aHJ1c3RcbiAgICBjb25zdCBhY3RpdmVUaHJ1c3QgPSB0aGlzLmtleWJvYXJkVGhydXN0ICE9PSAwID8gdGhpcy5rZXlib2FyZFRocnVzdCA6IHRoaXMudGhydXN0SW5wdXQ7XG4gICAgY29uc3QgdGhydXN0UmF0ZSA9IHRoaXMuaW5zdHJ1bWVudHMudGhydXN0ZXJzID8gMTM1IDogODA7XG5cbiAgICBpZiAoYWN0aXZlVGhydXN0ICE9PSAwKSB7XG4gICAgICB0aGlzLnRhcmdldFJhZGl1cyA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICB0aGlzLnRhcmdldFJhZGl1cyArIGFjdGl2ZVRocnVzdCAqIHRocnVzdFJhdGUgKiBjbGFtcGVkRHQsXG4gICAgICAgIE1JTl9PUkJJVF9SLFxuICAgICAgICBNQVhfT1JCSVRfUlxuICAgICAgKTtcbiAgICAgIGlmICh0aGlzLnRocnVzdGVyU2Z4VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RocnVzdGVyJywgeyB2b2x1bWU6IDAuMzUsIGppdHRlcjogMC4wOCB9KTtcbiAgICAgICAgdGhpcy50aHJ1c3RlclNmeFRpbWVyID0gMC4yNDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTbW9vdGggcmFkaWFsIHNwcmluZyB0b3dhcmQgdGFyZ2V0UmFkaXVzXG4gICAgY29uc3Qgc3ByaW5nSyA9IHRoaXMuaW5zdHJ1bWVudHMudGhydXN0ZXJzID8gNy41IDogNC4yO1xuICAgIGNvbnN0IGRpZmYgPSB0aGlzLnRhcmdldFJhZGl1cyAtIHRoaXMub3JiaXRSYWRpdXM7XG4gICAgdGhpcy5yYWRpYWxWZWwgKz0gZGlmZiAqIHNwcmluZ0sgKiBjbGFtcGVkRHQ7XG4gICAgdGhpcy5yYWRpYWxWZWwgKj0gTWF0aC5wb3coMC4wOCwgY2xhbXBlZER0KTtcbiAgICB0aGlzLm9yYml0UmFkaXVzID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5vcmJpdFJhZGl1cyArIHRoaXMucmFkaWFsVmVsICogY2xhbXBlZER0LCBNSU5fT1JCSVRfUiwgTUFYX09SQklUX1IpO1xuXG4gICAgLy8gS2VwbGVyLWluc3BpcmVkIGFuZ3VsYXIgc3BlZWQgKGZhc3RlciB3aGVuIGRpdmluZyBkZWVwIG5lYXIgSnVwaXRlciEpXG4gICAgY29uc3Qgc3BlZWRGYWN0b3IgPSBNYXRoLnBvdygyMzUgLyB0aGlzLm9yYml0UmFkaXVzLCAxLjE1KTtcbiAgICBjb25zdCBhbmd1bGFyU3BlZWQgPSAwLjU2ICogc3BlZWRGYWN0b3I7XG4gICAgdGhpcy5vcmJpdEFuZ2xlICs9IGFuZ3VsYXJTcGVlZCAqIGNsYW1wZWREdDtcbiAgICB0aGlzLnVwZGF0ZUp1bm9Qb3NpdGlvbigpO1xuXG4gICAgLy8gUmFkaWF0aW9uIEJlbHQgJiBTYWZlIFBsdW5nZSBHYXAgY2hlY2tzXG4gICAgY29uc3QgaW5CZWx0ID0gdGhpcy5pc1BvaW50SW5SYWRpYXRpb25CZWx0KHRoaXMub3JiaXRBbmdsZSwgdGhpcy5vcmJpdFJhZGl1cyk7XG4gICAgY29uc3QgaW5HYXAgPSB0aGlzLmlzUG9pbnRJblNhZmVHYXAodGhpcy5vcmJpdEFuZ2xlLCB0aGlzLm9yYml0UmFkaXVzKTtcblxuICAgIGlmIChpbkJlbHQpIHtcbiAgICAgIHRoaXMuc2FmZUdhcFN0cmVhayA9IDA7XG4gICAgICBjb25zdCBzaGllbGRNdWx0ID0gdGhpcy5vdmVyY2hhcmdlU2VjID4gMCA/IDAuMiA6IDEuMDtcbiAgICAgIHRoaXMucmFkaWF0aW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnJhZGlhdGlvbiArIDI2ICogc2hpZWxkTXVsdCAqIGNsYW1wZWREdCk7XG4gICAgICB0aGlzLmh1bGwgPSBNYXRoLm1heCgwLCB0aGlzLmh1bGwgLSAxMS41ICogc2hpZWxkTXVsdCAqIGNsYW1wZWREdCk7XG5cbiAgICAgIGlmICh0aGlzLnJhZFNmeFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdyYWRpYXRpb24nLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjEgfSk7XG4gICAgICAgIHRoaXMucmFkU2Z4VGltZXIgPSAwLjM4O1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMuZGlzY292ZXJlZC5oYXMoJ3JhZGlhdGlvbl9iZWx0cycpICYmIHRoaXMucmFkaWF0aW9uID4gMTgpIHtcbiAgICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdyYWRpYXRpb25fYmVsdHMnKTtcbiAgICAgIH1cblxuICAgICAgLy8gVHJpZ2dlciBpbnN0cnVtZW50IGRlZ3JhZGF0aW9uIG9uIHJhZGlhdGlvbiBzcGlrZSB0aHJlc2hvbGRzXG4gICAgICBpZiAodGhpcy5yYWRpYXRpb24gPj0gdGhpcy5uZXh0U3Bpa2VUaHJlc2hvbGQgJiYgdGhpcy5vdmVyY2hhcmdlU2VjIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyUmFkaWF0aW9uU3Bpa2UoKTtcbiAgICAgICAgdGhpcy5uZXh0U3Bpa2VUaHJlc2hvbGQgPSBNYXRoLm1pbig5NSwgdGhpcy5uZXh0U3Bpa2VUaHJlc2hvbGQgKyAyOCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIENvb2wgZG93biByYWRpYXRpb24gd2hlbiBjbGVhciBvZiB0aGUgYmVsdHNcbiAgICAgIHRoaXMucmFkaWF0aW9uID0gTWF0aC5tYXgoMCwgdGhpcy5yYWRpYXRpb24gLSA5LjUgKiBjbGFtcGVkRHQpO1xuICAgICAgaWYgKHRoaXMucmFkaWF0aW9uIDwgMjUpIHtcbiAgICAgICAgdGhpcy5uZXh0U3Bpa2VUaHJlc2hvbGQgPSA0MjtcbiAgICAgIH1cbiAgICAgIGlmIChpbkdhcCkge1xuICAgICAgICB0aGlzLnNhZmVHYXBTdHJlYWsgKz0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5zYWZlR2FwU3RyZWFrID4gMS4yICYmICF0aGlzLmRpc2NvdmVyZWQuaGFzKCdyYWRpYXRpb25fYmVsdHMnKSkge1xuICAgICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgncmFkaWF0aW9uX2JlbHRzJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBIdWxsIEZhaWx1cmVcbiAgICBpZiAodGhpcy5odWxsIDw9IDApIHtcbiAgICAgIHRoaXMuaHVsbCA9IDA7XG4gICAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgdGhpcy51aS5zaG93RW5kU2NyZWVuKGZhbHNlLCB0aGlzLmJ1aWxkSHVkU25hcHNob3QoKSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFNjYW4gV2F2ZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zY2FuV2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLnNjYW5XYXZlc1tpXTtcbiAgICAgIHcucmFkaXVzICs9IDI2MCAqIGNsYW1wZWREdDtcbiAgICAgIHcuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gdy5yYWRpdXMgLyB3Lm1heFJhZGl1cyk7XG4gICAgICBpZiAody5yYWRpdXMgPj0gdy5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5zY2FuV2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBGbG9hdGluZyBDYWxsb3V0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBjLnkgKz0gYy52eSAqIGNsYW1wZWREdDtcbiAgICAgIGMudGV4dC5zZXRQb3NpdGlvbihjLngsIGMueSk7XG4gICAgICBjLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIGMubGlmZSAvIGMubWF4TGlmZSkpO1xuICAgICAgaWYgKGMubGlmZSA+PSBjLm1heExpZmUpIHtcbiAgICAgICAgYy50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIEhVRCBhdCB+MTIgSHogZm9yIHNtb290aCByZWFkb3V0cyB3aXRob3V0IERPTSB0aHJhc2hpbmdcbiAgICB0aGlzLmh1ZFN5bmNUaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMuaHVkU3luY1RpbWVyID49IDAuMDgpIHtcbiAgICAgIHRoaXMuaHVkU3luY1RpbWVyID0gMDtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyU2NlbmVMYXllcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclJhZGlhdGlvblNwaWtlKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbmRpZGF0ZXM6IEluc3RydW1lbnRJZFtdID0gW107XG4gICAgaWYgKHRoaXMuaW5zdHJ1bWVudHMubWFnbmV0b21ldGVyKSBjYW5kaWRhdGVzLnB1c2goJ21hZ25ldG9tZXRlcicpO1xuICAgIGlmICh0aGlzLmluc3RydW1lbnRzLmdyYXZpdHkpIGNhbmRpZGF0ZXMucHVzaCgnZ3Jhdml0eScpO1xuICAgIGlmICh0aGlzLmluc3RydW1lbnRzLnRocnVzdGVycykgY2FuZGlkYXRlcy5wdXNoKCd0aHJ1c3RlcnMnKTtcbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IGNob3NlbiA9IGNhbmRpZGF0ZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY2FuZGlkYXRlcy5sZW5ndGgpXTtcbiAgICB0aGlzLmluc3RydW1lbnRzW2Nob3Nlbl0gPSBmYWxzZTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4KTtcbiAgICB0aGlzLnNwYXduQ2FsbG91dCh0aGlzLmp1bm9YLCB0aGlzLmp1bm9ZIC0gMjYsIGBcdTI2QTEgUkFESUFUSU9OIFNQSUtFISAke2Nob3Nlbi50b1VwcGVyQ2FzZSgpfSBERUdSQURFRGAsICcjZmYzYjlhJyk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUp1bm9Qb3NpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmp1bm9YID0gTWF0aC5jb3ModGhpcy5vcmJpdEFuZ2xlKSAqIHRoaXMub3JiaXRSYWRpdXM7XG4gICAgdGhpcy5qdW5vWSA9IE1hdGguc2luKHRoaXMub3JiaXRBbmdsZSkgKiB0aGlzLm9yYml0UmFkaXVzO1xuICAgIHRoaXMuanVub1Nwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmp1bm9YLCB0aGlzLmp1bm9ZKTtcbiAgICAvLyBUYW5nZW50IGRpcmVjdGlvbiBvZiBjb3VudGVyY2xvY2t3aXNlIG9yYml0XG4gICAgdGhpcy5qdW5vU3ByaXRlLnNldFJvdGF0aW9uKHRoaXMub3JiaXRBbmdsZSArIE1hdGguUEkgLyAyKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DYWxsb3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDUwODE3JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goeyB4LCB5LCB2eTogLTI2LCB0ZXh0LCBsaWZlOiAwLCBtYXhMaWZlOiAxLjU1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckNhbGxvdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuY2FsbG91dHMuZm9yRWFjaCgoYykgPT4gYy50ZXh0LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTY2VuZUxheWVycygpOiB2b2lkIHtcbiAgICB0aGlzLmRyYXdNYWduZXRpY0ZpZWxkTGluZXMoKTtcbiAgICB0aGlzLmRyYXdQb2xhckF1cm9yYXMoKTtcbiAgICB0aGlzLmRyYXdSYWRpYXRpb25CZWx0cygpO1xuICAgIHRoaXMuZHJhd09yYml0UHJldmlldygpO1xuICAgIHRoaXMuZHJhd1NjaWVuY2VOb2RlcygpO1xuICAgIHRoaXMuZHJhd0VmZmVjdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01hZ25ldGljRmllbGRMaW5lcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5maWVsZEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgbWFwUmF0aW8gPSBNYXRoLm1pbigxLCB0aGlzLm5vZGVzTWFwcGVkIC8gVE9UQUxfTUlTU0lPTl9OT0RFUyk7XG4gICAgY29uc3QgYmFzZUFscGhhID0gMC4yNCArIG1hcFJhdGlvICogMC4zNjtcblxuICAgIGNvbnN0IHNoZWxscyA9IFsxOTUsIDI1NSwgMzI1LCAzOTVdO1xuICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc2hlbGxzLmxlbmd0aDsgcysrKSB7XG4gICAgICBjb25zdCBMID0gc2hlbGxzW3NdO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjc1ICsgMC4yNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuOCAtIHMgKiAwLjkpO1xuICAgICAgY29uc3QgY29sb3IgPSBzICUgMiA9PT0gMCA/IDB4MzhlMmZmIDogMHg2MzY2ZjE7XG4gICAgICBnLmxpbmVTdHlsZSgxLjQgKyBtYXBSYXRpbyAqIDAuOCwgY29sb3IsIGJhc2VBbHBoYSAqIHB1bHNlKTtcblxuICAgICAgZm9yIChjb25zdCBzaWRlIG9mIFstMSwgMV0pIHtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSAzNjtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGxhdCA9IC1NYXRoLlBJIC8gMiArIChNYXRoLlBJICogaSkgLyBzdGVwcztcbiAgICAgICAgICBjb25zdCByID0gTCAqIE1hdGguY29zKGxhdCkgKiBNYXRoLmNvcyhsYXQpO1xuICAgICAgICAgIGlmIChyIDwgSlVQSVRFUl9SQURJVVMgKiAwLjg2KSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCB4ID0gc2lkZSAqIHIgKiBNYXRoLmNvcyhsYXQpO1xuICAgICAgICAgIGNvbnN0IHkgPSByICogTWF0aC5zaW4obGF0KTtcbiAgICAgICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oeCwgeSk7XG4gICAgICAgICAgZWxzZSBnLmxpbmVUbyh4LCB5KTtcbiAgICAgICAgfVxuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQb2xhckF1cm9yYXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYXVyb3JhR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBwb2xlcyA9IFstMSwgMV07XG4gICAgY29uc3QgcmliYm9uQ29sb3JzID0gWzB4MzhlMmZmLCAweDJlZjJhNSwgMHhhODU1ZjddO1xuXG4gICAgZm9yIChjb25zdCBwb2xlIG9mIHBvbGVzKSB7XG4gICAgICBmb3IgKGxldCBsYXllciA9IDA7IGxheWVyIDwgMzsgbGF5ZXIrKykge1xuICAgICAgICBjb25zdCBhbHBoYSA9IDAuMjYgKyAwLjE0ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMy4xICsgbGF5ZXIgKiAxLjcgKyBwb2xlKTtcbiAgICAgICAgZy5saW5lU3R5bGUoNC41IC0gbGF5ZXIsIHJpYmJvbkNvbG9yc1tsYXllcl0sIGFscGhhKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgY29uc3Qgc3ByZWFkID0gMC40MiArIGxheWVyICogMC4wODtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSAyMDtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICAgICAgY29uc3QgYSA9IHBvbGUgKiAoTWF0aC5QSSAvIDIpICsgKHQgLSAwLjUpICogc3ByZWFkICogMjtcbiAgICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odCAqIE1hdGguUEkgKiAzICsgdGhpcy5zaW1UaW1lICogNC4yICsgbGF5ZXIpICogNjtcbiAgICAgICAgICBjb25zdCByID0gSlVQSVRFUl9SQURJVVMgKyA4ICsgbGF5ZXIgKiA4ICsgd2F2ZSAqIE1hdGguc2luKHQgKiBNYXRoLlBJKTtcbiAgICAgICAgICBjb25zdCB4ID0gTWF0aC5jb3MoYSkgKiByO1xuICAgICAgICAgIGNvbnN0IHkgPSBNYXRoLnNpbihhKSAqIHI7XG4gICAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHgsIHkpO1xuICAgICAgICAgIGVsc2UgZy5saW5lVG8oeCwgeSk7XG4gICAgICAgIH1cbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmFkaWF0aW9uQmVsdHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYmVsdEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBwdWxzZSA9IDAuODIgKyAwLjE4ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMy41KTtcbiAgICBjb25zdCBjZW50ZXJSID0gKEJFTFRfSU5ORVJfUiArIEJFTFRfT1VURVJfUikgLyAyO1xuICAgIGNvbnN0IGhhbGZUaGljayA9IChCRUxUX09VVEVSX1IgLSBCRUxUX0lOTkVSX1IpIC8gMjtcblxuICAgIC8vIERyYXcgbGVmdCBhbmQgcmlnaHQgZ2xvd2luZyBlcXVhdG9yaWFsIHJhZGlhdGlvbiB0b3J1cyBsb2Jlc1xuICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbLTEsIDFdKSB7XG4gICAgICBjb25zdCBjeCA9IHNpZGUgKiBjZW50ZXJSO1xuICAgICAgLy8gT3V0ZXIgbWFnZW50YS1hbWJlciBnbG93XG4gICAgICBnLmZpbGxTdHlsZSgweGZmM2I5YSwgMC4xNiAqIHB1bHNlKTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoY3gsIDAsIGhhbGZUaGljayAqIDIuMTUsIDE5NSk7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZiMDIwLCAwLjE4ICogcHVsc2UpO1xuICAgICAgZy5maWxsRWxsaXBzZShjeCwgMCwgaGFsZlRoaWNrICogMS40NSwgMTM4KTtcblxuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZjNiOWEsIDAuNTIgKiBwdWxzZSk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UoY3gsIDAsIGhhbGZUaGljayAqIDIuMDUsIDE4OCk7XG5cbiAgICAgIGcubGluZVN0eWxlKDEuNCwgMHhmZmIwMjAsIDAuNDUpO1xuICAgICAgZy5zdHJva2VFbGxpcHNlKGN4LCAwLCBoYWxmVGhpY2sgKiAxLjI1LCAxMjApO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSB0cmFuc2x1Y2VudCBlcXVhdG9yaWFsIHJpbmcgYmFuZCBjb25uZWN0aW5nIHRoZSB0b3J1cyBhY3Jvc3MgSnVwaXRlclxuICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZjNiOWEsIDAuMjQpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZSgwLCAwLCBCRUxUX09VVEVSX1IgKiAyLCA1NCk7XG4gICAgZy5saW5lU3R5bGUoMS4yLCAweDM4ZTJmZiwgMC4yMik7XG4gICAgZy5zdHJva2VFbGxpcHNlKDAsIDAsIEJFTFRfSU5ORVJfUiAqIDIsIDM0KTtcblxuICAgIC8vIFN3aXJsaW5nIGNoYXJnZWQgcGFydGljbGVzIGluc2lkZSB0aGUgdG9ydXMgbG9iZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy50b3J1c1BhcnRpY2xlcykge1xuICAgICAgY29uc3QgYSA9IHAub2Zmc2V0QW5nbGUgKyB0aGlzLnNpbVRpbWUgKiBwLnNwZWVkO1xuICAgICAgY29uc3QgY3ggPSBwLnNpZGUgKiBjZW50ZXJSICsgTWF0aC5jb3MoYSkgKiBoYWxmVGhpY2sgKiAwLjg1ICogcC5vcmJpdFI7XG4gICAgICBjb25zdCBjeSA9IE1hdGguc2luKGEpICogODQgKiBwLm9yYml0UjtcbiAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIDAuNzIpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgcC5zaXplKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdFByZXZpZXcoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMub3JiaXRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU3VidGxlIHNhZmUtcGx1bmdlIGNvcnJpZG9yIHJpbmdcbiAgICBnLmxpbmVTdHlsZSgxLjIsIDB4MmVmMmE1LCAwLjI0KTtcbiAgICBnLnN0cm9rZUNpcmNsZSgwLCAwLCAoTUlOX09SQklUX1IgKyBCRUxUX0lOTkVSX1IpIC8gMik7XG5cbiAgICAvLyBEYXNoZWQgcHJlZGljdGVkIHRyYWplY3RvcnkgYXJjIGFoZWFkIG9mIEp1bm8gKH4xMDUgZGVncmVlcylcbiAgICBjb25zdCBzZWdtZW50cyA9IDI2O1xuICAgIGNvbnN0IGFyY1NwYW4gPSAxLjg1O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2VnbWVudHM7IGkgKz0gMikge1xuICAgICAgY29uc3QgYTEgPSB0aGlzLm9yYml0QW5nbGUgKyAoaSAvIHNlZ21lbnRzKSAqIGFyY1NwYW47XG4gICAgICBjb25zdCBhMiA9IHRoaXMub3JiaXRBbmdsZSArICgoaSArIDEpIC8gc2VnbWVudHMpICogYXJjU3BhbjtcbiAgICAgIGNvbnN0IHIxID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMub3JiaXRSYWRpdXMsIHRoaXMudGFyZ2V0UmFkaXVzLCBNYXRoLm1pbigxLCBpIC8gOCkpO1xuICAgICAgY29uc3QgcjIgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5vcmJpdFJhZGl1cywgdGhpcy50YXJnZXRSYWRpdXMsIE1hdGgubWluKDEsIChpICsgMSkgLyA4KSk7XG5cbiAgICAgIGNvbnN0IGRhbmdlciA9IHRoaXMuaXNQb2ludEluUmFkaWF0aW9uQmVsdChhMSwgcjEpO1xuICAgICAgY29uc3QgY29sb3IgPSBkYW5nZXIgPyAweGZmM2I5YSA6IHRoaXMub3ZlcmNoYXJnZVNlYyA+IDAgPyAweDJlZjJhNSA6IDB4MzhlMmZmO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIGkgLyBzZWdtZW50cykgKiAwLjg1O1xuICAgICAgZy5saW5lU3R5bGUoZGFuZ2VyID8gMy4yIDogMi4yLCBjb2xvciwgYWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKE1hdGguY29zKGExKSAqIHIxLCBNYXRoLnNpbihhMSkgKiByMSk7XG4gICAgICBnLmxpbmVUbyhNYXRoLmNvcyhhMikgKiByMiwgTWF0aC5zaW4oYTIpICogcjIpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2NpZW5jZU5vZGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLm5vZGVHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5zY2llbmNlTm9kZXMpIHtcbiAgICAgIGlmIChub2RlLnNjYW5uZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbnggPSBNYXRoLmNvcyhub2RlLmFuZ2xlKSAqIG5vZGUucmFkaXVzO1xuICAgICAgY29uc3QgbnkgPSBNYXRoLnNpbihub2RlLmFuZ2xlKSAqIG5vZGUucmFkaXVzO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0LjIgKyBub2RlLnB1bHNlUGhhc2UpO1xuXG4gICAgICBjb25zdCBjb2xvciA9XG4gICAgICAgIG5vZGUua2luZCA9PT0gJ2F1cm9yYScgPyAweDJlZjJhNSA6IG5vZGUua2luZCA9PT0gJ2R5bmFtbycgPyAweDM4ZTJmZiA6IDB4ZmJiZjI0O1xuXG4gICAgICAvLyBPdXRlciBleHBhbmRpbmcgYmVhY29uIHJpbmdcbiAgICAgIGcubGluZVN0eWxlKDIsIGNvbG9yLCAwLjM1ICsgMC40NSAqICgxIC0gcHVsc2UpKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKG54LCBueSwgMTIgKyBwdWxzZSAqIDE0KTtcblxuICAgICAgLy8gSW5uZXIgZGlhbW9uZC9jb3JlXG4gICAgICBnLmZpbGxTdHlsZShjb2xvciwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZShueCwgbnksIDYuNSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZShueCwgbnksIDIuOCk7XG5cbiAgICAgIC8vIEhpZ2hsaWdodCBpZiBKdW5vIGlzIHdpdGhpbiBzY2FuIHJhbmdlXG4gICAgICBjb25zdCBzY2FuUmFuZ2UgPSAodGhpcy5pbnN0cnVtZW50cy5tYWduZXRvbWV0ZXIgPyA4NiA6IDU0KSAqICh0aGlzLm92ZXJjaGFyZ2VTZWMgPiAwID8gMS4zMiA6IDEpO1xuICAgICAgaWYgKE1hdGguaHlwb3QobnggLSB0aGlzLmp1bm9YLCBueSAtIHRoaXMuanVub1kpIDw9IHNjYW5SYW5nZSkge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjg1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUobngsIG55LCAyMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RWZmZWN0cygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBFeHBhbmRpbmcgTWFnbmV0b21ldGVyIHNjYW4gcmluZ3NcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5zY2FuV2F2ZXMpIHtcbiAgICAgIGcubGluZVN0eWxlKDMsIHcuY29sb3IsIHcuYWxwaGEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUody54LCB3LnksIHcucmFkaXVzKTtcbiAgICAgIGcuZmlsbFN0eWxlKHcuY29sb3IsIHcuYWxwaGEgKiAwLjE0KTtcbiAgICAgIGcuZmlsbENpcmNsZSh3LngsIHcueSwgdy5yYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIE92ZXJjaGFyZ2UgcHJvdGVjdGl2ZSBjeWFuIHNoaWVsZCBhcm91bmQgSnVub1xuICAgIGlmICh0aGlzLm92ZXJjaGFyZ2VTZWMgPiAwICYmIHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEwKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgyZWYyYTUsIDAuNzUgKiBwdWxzZSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmp1bm9YLCB0aGlzLmp1bm9ZLCAzNCk7XG4gICAgICBnLmZpbGxTdHlsZSgweDM4ZTJmZiwgMC4xMiAqIHB1bHNlKTtcbiAgICAgIGcuZmlsbENpcmNsZSh0aGlzLmp1bm9YLCB0aGlzLmp1bm9ZLCAzNCk7XG4gICAgfVxuXG4gICAgLy8gUmFkaWF0aW9uIHNwYXJrcyBpZiBpbnNpZGUgZXF1YXRvcmlhbCBiZWx0XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiB0aGlzLmlzUG9pbnRJblJhZGlhdGlvbkJlbHQodGhpcy5vcmJpdEFuZ2xlLCB0aGlzLm9yYml0UmFkaXVzKSkge1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZjNiOWEsIDAuODUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8odGhpcy5qdW5vWCwgdGhpcy5qdW5vWSk7XG4gICAgICAgIGcubGluZVRvKHRoaXMuanVub1ggKyBNYXRoLmNvcyhhKSAqIDI4LCB0aGlzLmp1bm9ZICsgTWF0aC5zaW4oYSkgKiAyOCk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRocnVzdGVyIGV4aGF1c3QgcGx1bWUgd2hlbiBhZGp1c3Rpbmcgb3JiaXRcbiAgICBjb25zdCBhY3RpdmVUaHJ1c3QgPSB0aGlzLmtleWJvYXJkVGhydXN0ICE9PSAwID8gdGhpcy5rZXlib2FyZFRocnVzdCA6IHRoaXMudGhydXN0SW5wdXQ7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiBhY3RpdmVUaHJ1c3QgIT09IDApIHtcbiAgICAgIC8vIFBsdW1lIHBvaW50cyBvcHBvc2l0ZSByYWRpYWwgdGhydXN0XG4gICAgICBjb25zdCBwbHVtZUFuZ2xlID0gYWN0aXZlVGhydXN0IDwgMCA/IHRoaXMub3JiaXRBbmdsZSA6IHRoaXMub3JiaXRBbmdsZSArIE1hdGguUEk7XG4gICAgICBjb25zdCBweCA9IHRoaXMuanVub1ggKyBNYXRoLmNvcyhwbHVtZUFuZ2xlKSAqIDI2O1xuICAgICAgY29uc3QgcHkgPSB0aGlzLmp1bm9ZICsgTWF0aC5zaW4ocGx1bWVBbmdsZSkgKiAyNjtcbiAgICAgIGcubGluZVN0eWxlKDQsIDB4MzhlMmZmLCAwLjg1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh0aGlzLmp1bm9YLCB0aGlzLmp1bm9ZKTtcbiAgICAgIGcubGluZVRvKHB4LCBweSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICghbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXhpc1kgPSBwYWQuYXhlcz8uWzFdID8/IDA7XG4gICAgaWYgKGF4aXNZIDwgLTAuMzUgfHwgcGFkLmJ1dHRvbnM/LlsxMl0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMua2V5Ym9hcmRUaHJ1c3QgPSAxO1xuICAgIH0gZWxzZSBpZiAoYXhpc1kgPiAwLjM1IHx8IHBhZC5idXR0b25zPy5bMTNdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmtleWJvYXJkVGhydXN0ID0gLTE7XG4gICAgfVxuXG4gICAgY29uc3Qgc2NhbkJ0biA9IEJvb2xlYW4ocGFkLmJ1dHRvbnM/LlswXT8ucHJlc3NlZCk7XG4gICAgaWYgKHNjYW5CdG4gJiYgIXRoaXMucHJldkdhbWVwYWRTY2FuKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTY2FuKCk7XG4gICAgfVxuICAgIHRoaXMucHJldkdhbWVwYWRTY2FuID0gc2NhbkJ0bjtcblxuICAgIGNvbnN0IHJlcGFpckJ0biA9IEJvb2xlYW4ocGFkLmJ1dHRvbnM/LlsxXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9ucz8uWzJdPy5wcmVzc2VkKTtcbiAgICBpZiAocmVwYWlyQnRuICYmICF0aGlzLnByZXZHYW1lcGFkUmVwYWlyKSB7XG4gICAgICB0aGlzLnJlcXVlc3RPcGVuUHV6emxlKCk7XG4gICAgfVxuICAgIHRoaXMucHJldkdhbWVwYWRSZXBhaXIgPSByZXBhaXJCdG47XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFBvbGwga2V5Ym9hcmQgY29udHJvbHNcbiAgICB0aGlzLmtleWJvYXJkVGhydXN0ID0gMDtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCAmJiB0aGlzLmN1cnNvcnMgJiYgdGhpcy5rZXlzKSB7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnVwLmlzRG93biB8fCB0aGlzLmtleXMuVy5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5rZXlib2FyZFRocnVzdCA9IDE7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMuUy5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5rZXlib2FyZFRocnVzdCA9IC0xO1xuICAgICAgfVxuXG4gICAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5TUEFDRSkpIHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMudHJpZ2dlclNjYW4oKTtcbiAgICAgIH1cbiAgICAgIGlmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLlIpKSB7XG4gICAgICAgIHRoaXMucmVxdWVzdE9wZW5QdXp6bGUoKTtcbiAgICAgIH1cbiAgICAgIGlmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLkwpKSB7XG4gICAgICAgIHRoaXMudWkub3Blbk1pc3Npb25Mb2coKTtcbiAgICAgIH1cbiAgICAgIGlmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLk0pKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgfVxuICAgICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICAgIH1cblxuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZGVsdGEgLyAxMDAwKTtcbiAgfVxuXG4gIHB1YmxpYyBidWlsZEh1ZFNuYXBzaG90KCk6IEh1ZFNuYXBzaG90IHtcbiAgICAvLyBDb252ZXJ0IG9yYml0UmFkaXVzICgxNDguLjMzOCkgdG8gaW50dWl0aXZlIERlcHRoL0FsdGl0dWRlICgtMTUsMDAwIGttIGN1dGF3YXkgZGVwdGggdXAgdG8gKzQyLDAwMCBrbSBhbHRpdHVkZSlcbiAgICBjb25zdCBub3JtID0gKHRoaXMub3JiaXRSYWRpdXMgLSBNSU5fT1JCSVRfUikgLyAoTUFYX09SQklUX1IgLSBNSU5fT1JCSVRfUik7XG4gICAgY29uc3QgZGVwdGhLbSA9IC0xNTAwMCArIG5vcm0gKiA1NzAwMDtcbiAgICBjb25zdCB2ZWxvY2l0eUttcyA9IDM0ICsgKDEgLSBub3JtKSAqIDI0LjU7IC8vIH41OC41IGttL3MgYXQgcGVyaWpvdmUgKHJlYWwgSnVubyEpXG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlblN0YXRlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBodWxsOiB0aGlzLmh1bGwsXG4gICAgICByYWRpYXRpb246IHRoaXMucmFkaWF0aW9uLFxuICAgICAgbWFwUHJvZ3Jlc3M6IE1hdGgubWluKDEwMCwgKHRoaXMubm9kZXNNYXBwZWQgLyBUT1RBTF9NSVNTSU9OX05PREVTKSAqIDEwMCksXG4gICAgICBub2Rlc01hcHBlZDogdGhpcy5ub2Rlc01hcHBlZCxcbiAgICAgIHRvdGFsTm9kZXM6IFRPVEFMX01JU1NJT05fTk9ERVMsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHBoYXNlTmFtZTogUEhBU0VfTkFNRVNbdGhpcy5waGFzZV0gPz8gUEhBU0VfTkFNRVNbM10sXG4gICAgICBkZXB0aEttLFxuICAgICAgdmVsb2NpdHlLbXMsXG4gICAgICBpbnN0cnVtZW50czogeyAuLi50aGlzLmluc3RydW1lbnRzIH0sXG4gICAgICBvdmVyY2hhcmdlU2VjOiB0aGlzLm92ZXJjaGFyZ2VTZWMsXG4gICAgICBwdXp6bGVzU29sdmVkOiB0aGlzLnB1enpsZXNTb2x2ZWQsXG4gICAgICBkaXNjb3ZlcmVkQ29uY2VwdHM6IEFycmF5LmZyb20odGhpcy5kaXNjb3ZlcmVkKSxcbiAgICAgIGluUmFkaWF0aW9uQmVsdDogdGhpcy5pc1BvaW50SW5SYWRpYXRpb25CZWx0KHRoaXMub3JiaXRBbmdsZSwgdGhpcy5vcmJpdFJhZGl1cyksXG4gICAgICBpblNhZmVQbHVuZ2VHYXA6IHRoaXMuaXNQb2ludEluU2FmZUdhcCh0aGlzLm9yYml0QW5nbGUsIHRoaXMub3JiaXRSYWRpdXMpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudWkpIHtcbiAgICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuYnVpbGRIdWRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0RGVidWdTdGF0ZSgpIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5idWlsZEh1ZFNuYXBzaG90KCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGguY2VpbCh0aGlzLmh1bGwgLyAyNSksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmp1bm9YKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmp1bm9ZKSxcbiAgICAgICAgcmFkaXVzOiBNYXRoLnJvdW5kKHRoaXMub3JiaXRSYWRpdXMpLFxuICAgICAgICBhbmdsZTogTnVtYmVyKHRoaXMub3JiaXRBbmdsZS50b0ZpeGVkKDIpKSxcbiAgICAgIH0sXG4gICAgICBodWxsOiBNYXRoLnJvdW5kKHRoaXMuaHVsbCksXG4gICAgICByYWRpYXRpb246IE1hdGgucm91bmQodGhpcy5yYWRpYXRpb24pLFxuICAgICAgbWFwUHJvZ3Jlc3M6IE1hdGgucm91bmQoc25hcC5tYXBQcm9ncmVzcyksXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHB1enpsZXNTb2x2ZWQ6IHRoaXMucHV6emxlc1NvbHZlZCxcbiAgICAgIGRpc2NvdmVyZWRDb3VudDogdGhpcy5kaXNjb3ZlcmVkLnNpemUsXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFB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T0FBRyxHQUFHLGVBQWUsQ0FBQyxFQUFFLE9BQU8sTUFBMkI7QUFDeEQsaUJBQVcsVUFBVSxNQUFNO0FBQUEsSUFDN0IsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxXQUFXLGNBQWM7QUFBQSxNQUNsQztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixxQkFBVyxlQUFlLEVBQUU7QUFBQSxRQUM5QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixtQkFBVyxVQUFVLElBQUk7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsU0FBUztBQUNQLG1CQUFXLFVBQVUsS0FBSztBQUFBLE1BQzVCO0FBQUEsTUFDQSxhQUFhLGVBQWUsTUFBTTtBQUNoQyxtQkFBVyxnQkFBZ0IsWUFBWTtBQUFBLE1BQ3pDO0FBQUEsTUFDQSxXQUFXLE1BQXFCO0FBQzlCLG1CQUFXLGtCQUFrQixJQUFJO0FBQUEsTUFDbkM7QUFBQSxNQUNBLGNBQWM7QUFDWixtQkFBVyxZQUFZO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
