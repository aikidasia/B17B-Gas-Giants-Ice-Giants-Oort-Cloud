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

  // ../tmp/pf-build-phaser-shim-OrpMrE/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-OrpMrE/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/SoundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "deep_space_louvers_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_deep_space.mp3",
        louver: "assets/audio/louver_click.wav",
        rhu_pickup: "assets/audio/rhu_pickup.wav",
        rhu_snap: "assets/audio/rhu_snap.wav",
        boost: "assets/audio/battery_boost.wav",
        warning: "assets/audio/warning_chime.wav",
        repair_step: "assets/audio/repair_step.wav",
        repair_done: "assets/audio/repair_complete.wav",
        phase_done: "assets/audio/phase_complete.wav",
        ui: "assets/audio/ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, volume = 1, rate = 1) {
      this.audio.unlock();
      this.audio.playSfx(key, { volume, rate, jitter: 0.04 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/SpacecraftScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/education.ts
  var OPTIMAL_MIN_TEMP = 10;
  var OPTIMAL_MAX_TEMP = 25;
  var CRITICAL_MIN_TEMP = 2;
  var CRITICAL_MAX_TEMP = 33;
  var CONCEPT_CARDS = {
    vacuum_thermos: {
      id: "vacuum_thermos",
      eyebrow: "THERMAL SCIENCE \u2022 LESSON 1",
      title: "Deep Space Is a Giant Thermos Bottle!",
      body: "Outer space is freezing (\u2212230\xB0C), yet spacecraft can easily overheat! Because space is a vacuum with no air to carry heat away, a probe wrapped in shiny gold MLI (Multi-Layer Insulation) foil traps its own electronics warmth\u2014just like hot soup in a thermos.",
      takeaway: "<strong>Your Job:</strong> Keep all 3 spacecraft bays inside the <strong>10\u201325\xB0C</strong> green safe zone by balancing trapped warmth with radiating heat out to space."
    },
    louvers_rhu: {
      id: "louvers_rhu",
      eyebrow: "SPACECRAFT HARDWARE \u2022 CONTROLS",
      title: "Louvers & Radioisotope Heaters (RHUs)",
      body: "Each bay has motorized metal venetian-blind <strong>thermal louvers</strong>. Open them (+) to radiate extra heat into space, or close them (\u2212) to trap warmth inside. You also have 3 glowing <strong>RHUs</strong>\u2014tiny plutonium warm capsules you can drag (or tap) between bays to warm up chilly spots!",
      takeaway: "<strong>Pro Engineer Tip:</strong> Smooth, steady adjustments prevent mechanical wear and earn a higher Engineering Rating!"
    },
    jupiter_eclipse: {
      id: "jupiter_eclipse",
      eyebrow: "PHASE 1 \u2022 JUPITER FLYBY (5.2 AU)",
      title: "Solar Eclipse \u2014 Sudden Deep Freeze!",
      body: "Our probe is slipping behind Jupiter's massive shadow! Sunlight vanishes instantly and the outer hull plunges toward \u2212180\xB0C. Close louvers on cooling bays and drag an RHU heater into any bay dropping near 10\xB0C.",
      takeaway: "<strong>Remember:</strong> If a bay drops fast during a crisis, tap a <strong>Reserve Power Cell</strong> button below for an instant electric heater boost."
    },
    science_burst: {
      id: "science_burst",
      eyebrow: "FLYBY ALERT \u2022 WASTE HEAT SURGE",
      title: "Science Instruments Active \u2014 Heat Surge!",
      body: "Cameras, magnetometers, and radio transmitters are firing at full power! Inside our gold-foil thermos, all that electrical power turns into waste heat. Open the radiator louvers on hot bays so infrared heat can escape into deep space!",
      takeaway: "<strong>Watch the Science Bay:</strong> Science bursts heat up the Science Instrument Bay fastest\u2014open its louvers to 75\u2013100% until the burst ends."
    },
    hibernation: {
      id: "hibernation",
      eyebrow: "PHASE 2 \u2022 10-YEAR HIBERNATION CRUISE",
      title: "Coasting Across the Outer Solar System",
      body: "Between Jupiter (5.2 AU) and Pluto (39 AU), sunlight fades to a faint star. Most instruments sleep while our RTG nuclear power boom and gold MLI blankets keep the Flight Computer cozy. Years pass quickly in cruise mode\u2014find a calm, balanced louver setting!",
      takeaway: "<strong>Efficiency Challenge:</strong> Fewer louver adjustments during the 10-year cruise saves actuator life and boosts your final Engineering Rating."
    },
    pluto_40au: {
      id: "pluto_40au",
      eyebrow: "PHASE 3 \u2022 PLUTO ENCOUNTER (40 AU)",
      title: "Extreme Cold at \u2212230\xB0C & Final Flyby!",
      body: "Welcome to 40 AU\u201440 times farther from the Sun than Earth, where sunlight is 1,600\xD7 dimmer! First, survive the bitter \u2212230\xB0C approach; then handle our final high-power Pluto Imaging Burst as we snap photos of Pluto's icy nitrogen heart!",
      takeaway: "<strong>Final Stretch:</strong> Keep bays cozy during approach, then open louvers swiftly when Pluto imaging cameras power up!"
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "MLI (Gold Foil Blanket)",
      def: "Multi-Layer Insulation\u2014thin sheets of gold-colored Kapton foil that reflect heat like an emergency space blanket, protecting electronics from extreme cold and heat."
    },
    {
      term: "Vacuum Insulation",
      def: "Empty space has no air molecules to blow heat away (no convection). Heat can only leave a spacecraft by shining out as invisible infrared light (radiation)."
    },
    {
      term: "Thermal Louvers",
      def: "Motorized metal blinds mounted on the spacecraft hull. Closing them traps warmth inside; opening them exposes radiator plates that beam extra heat out to space."
    },
    {
      term: "RTG (Radioisotope Thermoelectric Generator)",
      def: "A nuclear battery on the spacecraft's side boom that turns natural radioactive warmth into steady electricity and helpful waste heat\u2014even 40 AU from the Sun."
    },
    {
      term: "RHU (Radioisotope Heater Unit)",
      def: "A tiny, thumb-sized capsule of plutonium-238 that produces ~1 watt of gentle, reliable warmth for decades without needing any electricity."
    },
    {
      term: "AU (Astronomical Unit)",
      def: "The average distance from Earth to the Sun (~150 million km). Jupiter is at 5.2 AU, and Pluto orbits near 40 AU!"
    },
    {
      term: "Reserve Power Cells",
      def: "Backup batteries that power electric survival heaters during sudden cold emergencies. Preserving battery charge earns a top Engineering Rating."
    }
  ];
  var DIAGNOSTIC_SCRIPTS = {
    jammed_louver: {
      type: "jammed_louver",
      title: "Fault: Jammed Thermal Louver Actuator",
      description: "Cold vacuum lubricants stiffened a bimetallic louver hinge! Follow the 3-step spacecraft diagnostic checklist to free the louver.",
      steps: [
        {
          label: "Step 1 \u2014 Inspect Actuator Current",
          detail: "Check motor draw telemetry to confirm the louver blade is mechanically stuck rather than unpowered.",
          actionLabel: "Scan Current"
        },
        {
          label: "Step 2 \u2014 Pulse De-Ice Heater",
          detail: "Send a brief 2-second warm pulse to the hinge bearing to soften frozen space-grade lubricant.",
          actionLabel: "Warm Hinge"
        },
        {
          label: "Step 3 \u2014 Cycle & Verify Blade Motion",
          detail: "Command a test sweep to confirm smooth louver rotation and restore full manual control.",
          actionLabel: "Cycle Louver"
        }
      ]
    },
    sensor_drift: {
      type: "sensor_drift",
      title: "Fault: Thermistor Sensor Drift",
      description: "Cosmic rays nudged a bay's temperature sensor calibration, causing its digital readout to wobble! Run the 3-step recalibration wizard.",
      steps: [
        {
          label: "Step 1 \u2014 Compare Backup Thermistor",
          detail: "Cross-check the noisy primary thermistor against the bay's secondary reference diode.",
          actionLabel: "Compare Sensors"
        },
        {
          label: "Step 2 \u2014 Flush Cosmic-Ray Bit Flip",
          detail: "Reset the analog-to-digital converter register in the Flight Computer.",
          actionLabel: "Reset Register"
        },
        {
          label: "Step 3 \u2014 Lock Calibration Offset",
          detail: "Apply the verified temperature offset so the bay gauge reports true \xB0C again.",
          actionLabel: "Lock Calibration"
        }
      ]
    }
  };
  var MISSION_PHASES = [
    {
      id: "tutorial",
      name: "Orbital Thermal Checkout",
      shortName: "Checkout",
      durationSec: 120,
      startAu: 1.5,
      endAu: 2,
      baseAmbientTemp: -130,
      introConceptId: "vacuum_thermos",
      events: []
    },
    {
      id: "jupiter",
      name: "Phase 1: Jupiter Flyby & Eclipse",
      shortName: "Jupiter Flyby",
      durationSec: 52,
      startAu: 5,
      endAu: 5.5,
      baseAmbientTemp: -150,
      introConceptId: "jupiter_eclipse",
      events: [
        {
          startRatio: 0.05,
          endRatio: 0.42,
          tag: "SOLAR ECLIPSE",
          label: "In Jupiter's shadow (\u2212185\xB0C)! Close louvers & route RHUs to cold bays.",
          tone: "cold",
          ambientDelta: -35,
          bayHeatDeltas: { computer: -1.6, science: -2.2, comms: -1.9 }
        },
        {
          startRatio: 0.48,
          endRatio: 0.92,
          tag: "SCIENCE BURST",
          label: "Jupiter magnetosphere & camera burst! Open Science & Comms louvers to vent heat.",
          tone: "hot",
          ambientDelta: 10,
          bayHeatDeltas: { computer: 1.4, science: 4, comms: 2.6 },
          conceptId: "science_burst"
        }
      ],
      faultTrigger: {
        atRatio: 0.58,
        bayId: "science",
        type: "jammed_louver"
      }
    },
    {
      id: "hibernation",
      name: "Phase 2: 10-Year Hibernation Cruise",
      shortName: "10-Yr Cruise",
      durationSec: 44,
      startAu: 5.5,
      endAu: 39,
      baseAmbientTemp: -210,
      introConceptId: "hibernation",
      events: [
        {
          startRatio: 0.12,
          endRatio: 0.55,
          tag: "DEEP CRUISE",
          label: "Years 2\u20136: Instruments asleep at \u2212215\xB0C. Find a calm, steady louver balance!",
          tone: "cold",
          ambientDelta: -10,
          bayHeatDeltas: { computer: -0.9, science: -1.7, comms: -1.3 }
        },
        {
          startRatio: 0.62,
          endRatio: 0.92,
          tag: "WAKEUP CHECK",
          label: "Year 9: Radioing home to Earth! Comms Bay warming up.",
          tone: "hot",
          ambientDelta: -15,
          bayHeatDeltas: { computer: 0.5, science: -1, comms: 2.5 }
        }
      ],
      faultTrigger: {
        atRatio: 0.42,
        bayId: "computer",
        type: "sensor_drift"
      }
    },
    {
      id: "pluto",
      name: "Phase 3: Pluto Encounter (40 AU)",
      shortName: "Pluto 40 AU",
      durationSec: 50,
      startAu: 39.2,
      endAu: 40.1,
      baseAmbientTemp: -230,
      introConceptId: "pluto_40au",
      events: [
        {
          startRatio: 0.04,
          endRatio: 0.42,
          tag: "40 AU FREEZE",
          label: "Extreme \u2212230\xB0C cold approaching Pluto! Keep bays warm with RHUs & closed louvers.",
          tone: "cold",
          ambientDelta: -5,
          bayHeatDeltas: { computer: -2.2, science: -2.6, comms: -2.4 }
        },
        {
          startRatio: 0.48,
          endRatio: 0.94,
          tag: "PLUTO FLYBY",
          label: "Pluto Nitrogen-Heart Imaging Burst! Vent rapid heat from Science & CPU bays!",
          tone: "hot",
          ambientDelta: 0,
          bayHeatDeltas: { computer: 2.6, science: 4.5, comms: 2.8 }
        }
      ]
    }
  ];

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/ThermalSim.ts
  var BAY_IDS = ["computer", "science", "comms"];
  var ThermalSim = class extends eventemitter3_default {
    screen = "title";
    phaseIndex = 0;
    phaseTime = 0;
    totalElapsed = 0;
    bays;
    rhus;
    battery = 100;
    integrity = 100;
    heatmapEnabled = false;
    louverMoves = 0;
    faultsFixed = 0;
    optimalBaySeconds = 0;
    totalBaySeconds = 0;
    score = 0;
    tutorial = {
      adjustedLouver: false,
      movedRhu: false,
      toggledHeatmap: false,
      usedBoost: false
    };
    modalOpen = false;
    userPaused = false;
    activeConcept = null;
    activeDiagnosticBay = null;
    shownConcepts = /* @__PURE__ */ new Set();
    faultSpawnedForPhase = /* @__PURE__ */ new Set();
    warningCooldown = 0;
    sensorDriftClock = 0;
    constructor() {
      super();
      this.bays = this.createInitialBays();
      this.rhus = this.createInitialRhus();
    }
    createInitialBays() {
      return {
        computer: {
          id: "computer",
          name: "Flight Computer Bay",
          shortName: "FLIGHT CPU",
          temp: 18.5,
          displayedTemp: 18.5,
          louverStep: 2,
          louverAngle: 0.5,
          boostTimer: 0,
          baseHeat: 3.1,
          eventHeatDelta: 0,
          fault: null
        },
        science: {
          id: "science",
          name: "Science Instrument Bay",
          shortName: "SCIENCE",
          temp: 15,
          displayedTemp: 15,
          louverStep: 1,
          louverAngle: 0.25,
          boostTimer: 0,
          baseHeat: 2.3,
          eventHeatDelta: 0,
          fault: null
        },
        comms: {
          id: "comms",
          name: "Comms & Propulsion Bay",
          shortName: "COMMS/PROP",
          temp: 17.5,
          displayedTemp: 17.5,
          louverStep: 2,
          louverAngle: 0.5,
          boostTimer: 0,
          baseHeat: 2.7,
          eventHeatDelta: 0,
          fault: null
        }
      };
    }
    createInitialRhus() {
      return [
        { id: "rhu-1", label: "RHU-1", bayId: "computer" },
        { id: "rhu-2", label: "RHU-2", bayId: null },
        { id: "rhu-3", label: "RHU-3", bayId: null }
      ];
    }
    get currentPhase() {
      return MISSION_PHASES[Math.min(this.phaseIndex, MISSION_PHASES.length - 1)];
    }
    get phaseProgress() {
      if (this.currentPhase.id === "tutorial") {
        const done = (this.tutorial.adjustedLouver ? 1 : 0) + (this.tutorial.movedRhu ? 1 : 0) + (this.tutorial.toggledHeatmap ? 1 : 0) + (this.tutorial.usedBoost ? 1 : 0);
        return done / 4;
      }
      return Math.min(1, this.phaseTime / this.currentPhase.durationSec);
    }
    get distanceAu() {
      const p = this.currentPhase;
      return p.startAu + (p.endAu - p.startAu) * this.phaseProgress;
    }
    get activeEvent() {
      const r = this.phaseProgress;
      for (const ev of this.currentPhase.events) {
        if (r >= ev.startRatio && r <= ev.endRatio) return ev;
      }
      return null;
    }
    get ambientTemp() {
      const ev = this.activeEvent;
      return this.currentPhase.baseAmbientTemp + (ev ? ev.ambientDelta : 0);
    }
    get activeFault() {
      for (const id of BAY_IDS) {
        if (this.bays[id].fault && !this.bays[id].fault.resolved) {
          return this.bays[id].fault;
        }
      }
      return null;
    }
    get isRunning() {
      return this.screen === "playing" && !this.modalOpen && !this.userPaused;
    }
    startMission(skipTutorial = false) {
      this.screen = "playing";
      this.phaseIndex = skipTutorial ? 1 : 0;
      this.phaseTime = 0;
      this.totalElapsed = 0;
      this.bays = this.createInitialBays();
      this.rhus = this.createInitialRhus();
      this.battery = 100;
      this.integrity = 100;
      this.heatmapEnabled = false;
      this.louverMoves = 0;
      this.faultsFixed = 0;
      this.optimalBaySeconds = 0;
      this.totalBaySeconds = 0;
      this.score = 0;
      this.modalOpen = false;
      this.userPaused = false;
      this.activeConcept = null;
      this.activeDiagnosticBay = null;
      this.shownConcepts.clear();
      this.faultSpawnedForPhase.clear();
      this.warningCooldown = 0;
      this.tutorial = {
        adjustedLouver: false,
        movedRhu: false,
        toggledHeatmap: false,
        usedBoost: false
      };
      if (!skipTutorial) {
        this.bays.science.temp = 12.2;
        this.bays.computer.temp = 21.8;
      }
      this.emit("phaseChanged", this.currentPhase);
      this.triggerConcept(this.currentPhase.introConceptId);
      this.emit("stateChanged");
    }
    skipTutorial() {
      if (this.currentPhase.id !== "tutorial") return;
      this.advancePhase();
    }
    triggerConcept(conceptId) {
      if (this.shownConcepts.has(conceptId)) return;
      const card = CONCEPT_CARDS[conceptId];
      if (!card) return;
      this.shownConcepts.add(conceptId);
      this.activeConcept = card;
      this.modalOpen = true;
      this.emit("concept", card);
    }
    dismissConcept() {
      const prevId = this.activeConcept?.id;
      this.activeConcept = null;
      this.modalOpen = this.activeDiagnosticBay !== null;
      if (prevId === "vacuum_thermos" && this.currentPhase.id === "tutorial") {
        this.triggerConcept("louvers_rhu");
        return;
      }
      this.emit("stateChanged");
    }
    openDiagnostic(bayId) {
      const f = this.bays[bayId].fault;
      if (!f || f.resolved) return;
      this.activeDiagnosticBay = bayId;
      this.modalOpen = true;
      this.emit("stateChanged");
    }
    closeDiagnostic() {
      this.activeDiagnosticBay = null;
      this.modalOpen = this.activeConcept !== null;
      this.emit("stateChanged");
    }
    advanceDiagnosticStep() {
      if (!this.activeDiagnosticBay) return false;
      const bay = this.bays[this.activeDiagnosticBay];
      const fault = bay.fault;
      if (!fault || fault.resolved) return false;
      fault.stepIndex += 1;
      if (fault.stepIndex >= 3) {
        fault.resolved = true;
        bay.fault = null;
        this.faultsFixed += 1;
        this.score += 250;
        const fixedBay = bay.id;
        this.activeDiagnosticBay = null;
        this.modalOpen = this.activeConcept !== null;
        this.emit("faultResolved", fixedBay);
        this.emit("stateChanged");
        return true;
      }
      this.emit("stateChanged");
      return false;
    }
    getRhuCount(bayId) {
      let count = 0;
      for (const r of this.rhus) {
        if (r.bayId === bayId) count++;
      }
      return count;
    }
    adjustLouver(bayId, delta) {
      if (this.screen !== "playing") return false;
      const bay = this.bays[bayId];
      if (bay.fault && bay.fault.type === "jammed_louver" && !bay.fault.resolved) {
        this.openDiagnostic(bayId);
        return false;
      }
      const next = Math.max(0, Math.min(4, bay.louverStep + delta));
      if (next === bay.louverStep) return false;
      bay.louverStep = next;
      if (this.currentPhase.id !== "tutorial") {
        this.louverMoves += 1;
      } else {
        this.tutorial.adjustedLouver = true;
        this.checkTutorialComplete();
      }
      this.emit("stateChanged");
      return true;
    }
    setLouver(bayId, step) {
      const bay = this.bays[bayId];
      return this.adjustLouver(bayId, step - bay.louverStep);
    }
    moveRhu(rhuId, targetBay) {
      if (this.screen !== "playing") return false;
      const rhu = this.rhus.find((r) => r.id === rhuId);
      if (!rhu) return false;
      if (rhu.bayId === targetBay) return false;
      rhu.bayId = targetBay;
      if (this.currentPhase.id === "tutorial" && targetBay !== null) {
        this.tutorial.movedRhu = true;
        this.checkTutorialComplete();
      }
      this.emit("stateChanged");
      return true;
    }
    toggleHeatmap() {
      this.heatmapEnabled = !this.heatmapEnabled;
      if (this.screen === "playing" && this.currentPhase.id === "tutorial" && this.heatmapEnabled) {
        this.tutorial.toggledHeatmap = true;
        this.checkTutorialComplete();
      }
      this.emit("stateChanged");
      return this.heatmapEnabled;
    }
    activateBoost(bayId) {
      if (this.screen !== "playing") return false;
      if (this.battery < 20) return false;
      const bay = this.bays[bayId];
      if (bay.boostTimer > 2) return false;
      this.battery = Math.max(0, this.battery - 20);
      bay.boostTimer = 7;
      if (this.currentPhase.id === "tutorial") {
        this.tutorial.usedBoost = true;
        this.checkTutorialComplete();
      }
      this.emit("stateChanged");
      return true;
    }
    togglePause() {
      if (this.screen !== "playing") return false;
      this.userPaused = !this.userPaused;
      this.emit("stateChanged");
      return this.userPaused;
    }
    checkTutorialComplete() {
      if (this.currentPhase.id !== "tutorial") return;
      const t = this.tutorial;
      if (t.adjustedLouver && t.movedRhu && t.toggledHeatmap && t.usedBoost) {
        this.battery = 100;
        this.louverMoves = 0;
        this.integrity = 100;
        this.advancePhase();
      }
    }
    advancePhase() {
      this.phaseIndex += 1;
      this.phaseTime = 0;
      if (this.phaseIndex >= MISSION_PHASES.length) {
        this.finishMission(true);
        return;
      }
      for (const id of BAY_IDS) {
        const b = this.bays[id];
        b.fault = null;
        b.boostTimer = 0;
        b.temp = Math.max(12, Math.min(23, b.temp));
        b.displayedTemp = b.temp;
      }
      this.emit("phaseChanged", this.currentPhase);
      this.triggerConcept(this.currentPhase.introConceptId);
      this.emit("stateChanged");
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.1);
      for (const id of BAY_IDS) {
        const bay = this.bays[id];
        const targetAngle = bay.louverStep / 4;
        bay.louverAngle += (targetAngle - bay.louverAngle) * Math.min(1, clampedDt * 9);
      }
      if (!this.isRunning) return;
      this.totalElapsed += clampedDt;
      this.sensorDriftClock += clampedDt;
      if (this.warningCooldown > 0) this.warningCooldown -= clampedDt;
      const phase = this.currentPhase;
      if (phase.id !== "tutorial") {
        this.phaseTime += clampedDt;
      }
      const ev = this.activeEvent;
      if (ev && ev.conceptId && !this.shownConcepts.has(ev.conceptId)) {
        this.triggerConcept(ev.conceptId);
      }
      if (phase.faultTrigger && !this.faultSpawnedForPhase.has(phase.id) && this.phaseProgress >= phase.faultTrigger.atRatio) {
        this.faultSpawnedForPhase.add(phase.id);
        const { bayId, type } = phase.faultTrigger;
        const fault = {
          type,
          bayId,
          stepIndex: 0,
          resolved: false
        };
        this.bays[bayId].fault = fault;
        this.emit("fault", fault);
      }
      const amb = this.ambientTemp;
      let criticalThisFrame = false;
      for (const id of BAY_IDS) {
        const bay = this.bays[id];
        const rhuCount = this.getRhuCount(id);
        if (bay.boostTimer > 0) {
          bay.boostTimer = Math.max(0, bay.boostTimer - clampedDt);
        }
        const evDelta = ev?.bayHeatDeltas[id] ?? 0;
        bay.eventHeatDelta = evDelta;
        const rhuHeat = rhuCount * 1.45;
        const boostHeat = bay.boostTimer > 0 ? 4.2 : 0;
        const heatIn = bay.baseHeat + rhuHeat + boostHeat + evDelta;
        const tempAboveSpace = Math.max(20, bay.temp - amb);
        const mliLeak = tempAboveSpace * 52e-4;
        const louverRadiation = bay.louverAngle * tempAboveSpace * 0.022;
        const thermalMass = 2.6;
        const dT = (heatIn - mliLeak - louverRadiation) / thermalMass;
        bay.temp = Math.max(-40, Math.min(65, bay.temp + dT * clampedDt));
        if (phase.id === "tutorial") {
          bay.temp = Math.max(7, Math.min(28, bay.temp));
        }
        if (bay.fault && bay.fault.type === "sensor_drift" && !bay.fault.resolved) {
          bay.displayedTemp = bay.temp + Math.sin(this.sensorDriftClock * 5.2) * 9.5;
        } else {
          bay.displayedTemp = bay.temp;
        }
        if (phase.id !== "tutorial") {
          this.totalBaySeconds += clampedDt;
          if (bay.temp >= OPTIMAL_MIN_TEMP && bay.temp <= OPTIMAL_MAX_TEMP) {
            this.optimalBaySeconds += clampedDt;
            this.score += clampedDt * 8;
          } else if (bay.temp < CRITICAL_MIN_TEMP || bay.temp > CRITICAL_MAX_TEMP) {
            criticalThisFrame = true;
            this.integrity = Math.max(0, this.integrity - clampedDt * 3.8);
            if (this.warningCooldown <= 0) {
              this.warningCooldown = 3.2;
              this.emit("warning", id, bay.temp < CRITICAL_MIN_TEMP ? "cold" : "hot");
            }
          }
        }
      }
      if (!criticalThisFrame && phase.id !== "tutorial" && this.integrity < 100) {
        this.integrity = Math.min(100, this.integrity + clampedDt * 0.35);
      }
      if (this.integrity <= 0) {
        this.finishMission(false);
        return;
      }
      if (phase.id !== "tutorial" && this.phaseTime >= phase.durationSec) {
        this.advancePhase();
      }
    }
    computeReport(victory) {
      const optimalPercent = this.totalBaySeconds > 0 ? Math.round(this.optimalBaySeconds / this.totalBaySeconds * 100) : 100;
      const batteryPercent = Math.round(this.battery);
      const louverEfficiency = Math.max(0, Math.min(100, 100 - Math.max(0, this.louverMoves - 22) * 2.5));
      const composite = optimalPercent * 0.5 + batteryPercent * 0.25 + louverEfficiency * 0.25 + (victory ? 0 : -35);
      let grade = "C";
      if (victory && composite >= 88) grade = "S";
      else if (victory && composite >= 76) grade = "A";
      else if (victory && composite >= 62) grade = "B";
      else if (victory) grade = "C";
      else grade = "D";
      const finalScore = Math.round(
        this.score + batteryPercent * 6 + louverEfficiency * 5 + (victory ? 500 : 0)
      );
      const summary = victory ? grade === "S" ? "Master Deep-Space Thermal Engineer!" : grade === "A" ? "Stellar Outer-System Thermal Control!" : "Pluto Flyby Data Successfully Returned!" : "Thermal Limits Exceeded \u2014 Safe Mode Engaged";
      const detail = victory ? `You guided the probe across 40 AU to Pluto while keeping electronics in the 10\u201325\xB0C safe zone ${optimalPercent}% of the mission with ${batteryPercent}% reserve power left.` : "Extreme temperatures triggered spacecraft safe mode. Try closing louvers sooner during eclipses and routing RHUs to cold bays!";
      return {
        victory,
        grade,
        score: finalScore,
        optimalPercent,
        louverMoves: this.louverMoves,
        batteryPercent,
        faultsFixed: this.faultsFixed,
        summary,
        detail
      };
    }
    finishMission(victory) {
      this.screen = "gameover";
      this.modalOpen = true;
      const report = this.computeReport(victory);
      this.score = report.score;
      this.emit("gameover", report);
      this.emit("stateChanged");
    }
  };

  // src/scenes/SpacecraftScene.ts
  var SpacecraftScene = class extends import_phaser.default.Scene {
    sim;
    soundMgr;
    bgImage;
    starGraphics;
    stars = [];
    planetJupiter;
    planetPluto;
    eclipseTint;
    hullImage;
    conduitGraphics;
    particleGraphics;
    particles = [];
    bayVisuals;
    dockContainer;
    dockBg;
    dockLabel;
    dockSlotWorldPositions = [];
    dockWorldRect = new import_phaser.default.Geom.Rectangle();
    rhuVisuals = [];
    selectedRhuId = null;
    heatmapLegend;
    clock = 0;
    constructor() {
      super({ key: "SpacecraftScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.soundMgr = data.soundMgr;
      this.selectedRhuId = null;
      this.particles = [];
    }
    preload() {
      this.load.image("deep_space", "assets/backgrounds/deep_space.png");
      this.load.image("spacecraft_hull", "assets/sprites/spacecraft_hull.png");
      this.load.image("rhu_pellet", "assets/sprites/rhu_pellet.png");
      this.load.image("planet_jupiter", "assets/sprites/planet_jupiter.png");
      this.load.image("planet_pluto", "assets/sprites/planet_pluto.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "deep_space").setOrigin(0.5);
      this.starGraphics = this.add.graphics();
      this.stars = [];
      for (let i = 0; i < 70; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.8 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 1.8
        });
      }
      this.planetJupiter = this.add.image(0, 0, "planet_jupiter").setAlpha(0);
      this.planetPluto = this.add.image(0, 0, "planet_pluto").setAlpha(0);
      this.eclipseTint = this.add.rectangle(0, 0, 100, 100, 132631, 0).setOrigin(0);
      this.hullImage = this.add.image(0, 0, "spacecraft_hull").setOrigin(0.5).setAlpha(0.92);
      this.conduitGraphics = this.add.graphics();
      this.particleGraphics = this.add.graphics();
      this.bayVisuals = {
        computer: this.createBayVisual("computer"),
        science: this.createBayVisual("science"),
        comms: this.createBayVisual("comms")
      };
      this.dockContainer = this.add.container(0, 0);
      this.dockBg = this.add.graphics();
      this.dockLabel = this.add.text(0, 0, "RTG HEATER DOCK \u2014 Drag or Tap RHU to Route Heat", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fde047"
      }).setOrigin(0.5);
      this.dockContainer.add([this.dockBg, this.dockLabel]);
      this.rhuVisuals = this.sim.rhus.map((rhu) => this.createRhuVisual(rhu.id, rhu.label));
      this.heatmapLegend = this.createHeatmapLegend();
      this.input.on("dragstart", (_pointer, go) => {
        const rhu = this.rhuVisuals.find((r) => r.container === go);
        if (!rhu || this.sim.screen !== "playing" || this.sim.modalOpen) return;
        rhu.dragging = true;
        this.selectedRhuId = rhu.id;
        rhu.container.setDepth(50);
        rhu.container.setScale(1.14);
        this.soundMgr.play("rhu_pickup", 0.8);
      });
      this.input.on(
        "drag",
        (_pointer, go, dragX, dragY) => {
          const rhu = this.rhuVisuals.find((r) => r.container === go);
          if (!rhu || !rhu.dragging) return;
          rhu.container.setPosition(dragX, dragY);
        }
      );
      this.input.on("dragend", (_pointer, go) => {
        const rhu = this.rhuVisuals.find((r) => r.container === go);
        if (!rhu || !rhu.dragging) return;
        rhu.dragging = false;
        rhu.container.setDepth(20);
        rhu.container.setScale(1);
        this.handleRhuDrop(rhu.id, rhu.container.x, rhu.container.y);
      });
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    createBayVisual(id) {
      const bay = this.sim.bays[id];
      const root = this.add.container(0, 0).setDepth(10);
      const bgPanel = this.add.graphics();
      const boostGlow = this.add.graphics();
      const louverGraphics = this.add.graphics();
      const thermometerGfx = this.add.graphics();
      const rhuZone = this.add.graphics();
      const heatmapOverlay = this.add.graphics();
      const titleText = this.add.text(0, 0, bay.shortName, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fde047"
      }).setOrigin(0, 0.5);
      const tempText = this.add.text(0, 0, "18.0\xB0C", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(1, 0.5);
      const statusText = this.add.text(0, 0, "OPTIMAL", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "10px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0, 0.5);
      const louverPctText = this.add.text(0, 0, "LOUVER 50%", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#cbd5e1"
      }).setOrigin(0.5);
      const btnClose = this.createLouverButton("\u2212 CLOSE", () => {
        if (this.sim.adjustLouver(id, -1)) {
          this.soundMgr.play("louver", 0.85, 0.9);
        } else {
          this.soundMgr.play("ui", 0.4, 0.7);
        }
      });
      const btnOpen = this.createLouverButton("+ OPEN", () => {
        if (this.sim.adjustLouver(id, 1)) {
          this.soundMgr.play("louver", 0.85, 1.12);
        } else {
          this.soundMgr.play("ui", 0.4, 0.7);
        }
      });
      const faultBadge = this.add.container(0, 0).setVisible(false);
      const faultBg = this.add.graphics();
      faultBg.fillStyle(16096779, 0.95);
      faultBg.fillRoundedRect(-54, -14, 108, 28, 7);
      faultBg.lineStyle(2, 16707722, 1);
      faultBg.strokeRoundedRect(-54, -14, 108, 28, 7);
      const faultTxt = this.add.text(0, 0, "\u{1F527} FIX FAULT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#0b1120"
      }).setOrigin(0.5);
      faultBadge.add([faultBg, faultTxt]);
      faultBadge.setInteractive(new import_phaser.default.Geom.Rectangle(-54, -14, 108, 28), import_phaser.default.Geom.Rectangle.Contains);
      faultBadge.on("pointerdown", () => {
        this.soundMgr.play("ui", 0.7);
        this.sim.openDiagnostic(id);
      });
      root.add([
        bgPanel,
        boostGlow,
        louverGraphics,
        thermometerGfx,
        rhuZone,
        heatmapOverlay,
        titleText,
        tempText,
        statusText,
        louverPctText,
        btnClose,
        btnOpen,
        faultBadge
      ]);
      return {
        id,
        root,
        bgPanel,
        heatmapOverlay,
        louverGraphics,
        thermometerGfx,
        titleText,
        tempText,
        statusText,
        louverPctText,
        btnClose,
        btnOpen,
        rhuZone,
        rhuSlotCenter: { x: 0, y: 0 },
        faultBadge,
        boostGlow,
        width: 220,
        height: 220,
        worldRect: new import_phaser.default.Geom.Rectangle()
      };
    }
    createLouverButton(label, onClick) {
      const c = this.add.container(0, 0);
      const g = this.add.graphics();
      const w = 78;
      const h = 34;
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? 1981023 : 991805, 0.95);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
        g.lineStyle(1.5, hover ? 16638023 : 3718648, 0.85);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f1f5f9"
      }).setOrigin(0.5);
      c.add([g, txt]);
      c.setInteractive(new import_phaser.default.Geom.Rectangle(-w / 2, -h / 2, w, h), import_phaser.default.Geom.Rectangle.Contains);
      c.on("pointerover", () => draw(true));
      c.on("pointerout", () => draw(false));
      c.on("pointerdown", () => {
        if (this.sim.modalOpen || this.sim.screen !== "playing") return;
        onClick();
      });
      return c;
    }
    createRhuVisual(id, labelText) {
      const container = this.add.container(0, 0).setDepth(20);
      const halo = this.add.circle(0, 0, 26, 16096779, 0.28);
      const sprite = this.add.image(0, 0, "rhu_pellet").setDisplaySize(44, 44);
      const label = this.add.text(0, 26, labelText, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "10px",
        fontStyle: "bold",
        color: "#fef08a",
        backgroundColor: "#0b1528cc",
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5);
      container.add([halo, sprite, label]);
      container.setInteractive(new import_phaser.default.Geom.Circle(0, 0, 28), import_phaser.default.Geom.Circle.Contains);
      this.input.setDraggable(container);
      container.on("pointerdown", () => {
        if (this.sim.screen !== "playing" || this.sim.modalOpen) return;
        this.selectedRhuId = this.selectedRhuId === id ? null : id;
      });
      return {
        id,
        container,
        sprite,
        halo,
        label,
        dragging: false
      };
    }
    createHeatmapLegend() {
      const c = this.add.container(0, 0).setDepth(25).setVisible(false);
      const g = this.add.graphics();
      g.fillStyle(594208, 0.94);
      g.fillRoundedRect(-156, -15, 312, 30, 8);
      g.lineStyle(1, 3718648, 0.65);
      g.strokeRoundedRect(-156, -15, 312, 30, 8);
      g.fillStyle(3718648, 1);
      g.fillRect(-142, -5, 42, 10);
      g.fillStyle(3462041, 1);
      g.fillRect(-100, -5, 52, 10);
      g.fillStyle(16281969, 1);
      g.fillRect(-48, -5, 42, 10);
      const lbl = this.add.text(2, 0, "COLD | 10\u201325\xB0C | HOT", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "10px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0, 0.5);
      c.add([g, lbl]);
      return c;
    }
    handleRhuDrop(rhuId, x, y) {
      let targetBay = null;
      for (const id of BAY_IDS) {
        const bv = this.bayVisuals[id];
        if (bv.worldRect.contains(x, y)) {
          targetBay = id;
          break;
        }
      }
      if (targetBay === null && !this.dockWorldRect.contains(x, y)) {
        let bestDist = 110;
        for (const id of BAY_IDS) {
          const bv = this.bayVisuals[id];
          const d = import_phaser.default.Math.Distance.Between(x, y, bv.worldRect.centerX, bv.worldRect.centerY);
          if (d < bestDist) {
            bestDist = d;
            targetBay = id;
          }
        }
      }
      const changed = this.sim.moveRhu(rhuId, targetBay);
      if (changed) {
        this.soundMgr.play("rhu_snap", 0.9);
        this.spawnParticles(x, y, 16498468, 12);
      } else {
        this.soundMgr.play("ui", 0.45);
      }
      this.selectedRhuId = null;
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.eclipseTint.setSize(w, h);
      const isPortrait = w < h * 1.08;
      const topSafe = isPortrait ? 206 : 96;
      const bottomSafe = isPortrait ? 156 : 86;
      const availH = Math.max(220, h - topSafe - bottomSafe);
      const centerY = topSafe + availH / 2;
      const hullSize = isPortrait ? Math.min(w * 0.92, availH * 0.68) : Math.min(w * 0.62, availH * 0.96);
      this.hullImage.setPosition(w / 2, centerY - (isPortrait ? 14 : 18)).setDisplaySize(hullSize, hullSize);
      if (!isPortrait) {
        const gap = Math.min(18, w * 0.018);
        const bayW = Math.min(255, Math.max(185, (w - 48 - gap * 2) / 3));
        const bayH = Math.min(238, Math.max(182, availH - 86));
        const totalW = bayW * 3 + gap * 2;
        const startX = (w - totalW) / 2 + bayW / 2;
        const bayY = centerY - 26;
        BAY_IDS.forEach((id, idx) => {
          this.layoutBay(this.bayVisuals[id], startX + idx * (bayW + gap), bayY, bayW, bayH, false);
        });
        const dockW = Math.min(420, totalW);
        const dockH = 66;
        const dockY = bayY + bayH / 2 + 44;
        this.layoutDock(w / 2, dockY, dockW, dockH);
        this.heatmapLegend.setPosition(w / 2, topSafe + 14);
      } else {
        const bayW = Math.min(358, w - 24);
        const dockH = 62;
        const gap = 8;
        const bayH = Math.min(148, Math.max(116, (availH - dockH - gap * 3 - 12) / 3));
        const startY = topSafe + 10 + bayH / 2;
        BAY_IDS.forEach((id, idx) => {
          this.layoutBay(this.bayVisuals[id], w / 2, startY + idx * (bayH + gap), bayW, bayH, true);
        });
        const dockY = startY + 3 * (bayH + gap) - bayH / 2 + dockH / 2 + 2;
        this.layoutDock(w / 2, dockY, bayW, dockH);
        this.heatmapLegend.setPosition(w / 2, topSafe - 4);
      }
      const pScale = Math.min(w, h) * 55e-5;
      this.planetJupiter.setScale(Math.max(0.32, pScale));
      this.planetPluto.setScale(Math.max(0.28, pScale));
    }
    layoutBay(bv, cx, cy, w, h, compact) {
      bv.width = w;
      bv.height = h;
      bv.root.setPosition(cx, cy);
      bv.worldRect.setTo(cx - w / 2, cy - h / 2, w, h);
      bv.bgPanel.clear();
      bv.bgPanel.fillStyle(660518, 0.88);
      bv.bgPanel.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      bv.bgPanel.lineStyle(2, 15381256, 0.72);
      bv.bgPanel.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      bv.root.removeInteractive();
      bv.root.setInteractive(new import_phaser.default.Geom.Rectangle(-w / 2, -h / 2, w, h), import_phaser.default.Geom.Rectangle.Contains);
      bv.root.off("pointerdown");
      bv.root.on("pointerdown", () => {
        if (this.selectedRhuId && this.sim.screen === "playing" && !this.sim.modalOpen) {
          const moved = this.sim.moveRhu(this.selectedRhuId, bv.id);
          if (moved) {
            this.soundMgr.play("rhu_snap", 0.9);
            this.spawnParticles(cx, cy, 16498468, 12);
          }
          this.selectedRhuId = null;
        }
      });
      const padX = 12;
      const topY = -h / 2 + 16;
      bv.titleText.setPosition(-w / 2 + padX, topY).setFontSize(compact ? 13 : 14);
      bv.tempText.setPosition(w / 2 - padX, topY).setFontSize(compact ? 16 : 18);
      bv.statusText.setPosition(-w / 2 + padX, topY + 15);
      if (!compact) {
        bv.louverPctText.setPosition(0, -h / 2 + 56);
        bv.btnClose.setPosition(-44, h / 2 - 24).setScale(1);
        bv.btnOpen.setPosition(44, h / 2 - 24).setScale(1);
        bv.rhuSlotCenter = { x: w / 2 - 44, y: 12 };
        bv.faultBadge.setPosition(0, -10);
      } else {
        bv.louverPctText.setPosition(-w / 2 + 74, -12);
        bv.btnClose.setPosition(-w / 2 + 46, h / 2 - 19).setScale(0.84);
        bv.btnOpen.setPosition(-w / 2 + 124, h / 2 - 19).setScale(0.84);
        bv.rhuSlotCenter = { x: w / 2 - 48, y: 12 };
        bv.faultBadge.setPosition(0, 0);
      }
    }
    layoutDock(cx, cy, w, h) {
      this.dockContainer.setPosition(cx, cy);
      this.dockWorldRect.setTo(cx - w / 2, cy - h / 2, w, h);
      this.dockBg.clear();
      this.dockBg.fillStyle(726572, 0.9);
      this.dockBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.dockBg.lineStyle(1.5, 16096779, 0.55);
      this.dockBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.dockLabel.setPosition(0, -h / 2 + 11);
      this.dockSlotWorldPositions = [
        { x: cx - 72, y: cy + 3 },
        { x: cx, y: cy + 3 },
        { x: cx + 72, y: cy + 3 }
      ];
    }
    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 65;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color,
          size: 2 + Math.random() * 2.5
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.clock += dt;
      this.sim.step(dt);
      const w = this.scale.width;
      const h = this.scale.height;
      this.starGraphics.clear();
      for (const s of this.stars) {
        const alpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(this.clock * s.speed + s.phase));
        this.starGraphics.fillStyle(14870768, alpha);
        this.starGraphics.fillCircle(s.x * w, s.y * h, s.r);
      }
      const phaseId = this.sim.currentPhase.id;
      const prog = this.sim.phaseProgress;
      if (phaseId === "jupiter") {
        this.planetJupiter.setAlpha(0.75).setPosition(w * (0.85 - prog * 0.35), h * 0.34);
        this.planetPluto.setAlpha(0);
      } else if (phaseId === "pluto") {
        this.planetPluto.setAlpha(0.85).setPosition(w * (0.84 - prog * 0.32), h * 0.32);
        this.planetJupiter.setAlpha(0);
      } else {
        this.planetJupiter.setAlpha(phaseId === "hibernation" ? Math.max(0, 0.4 - prog) : 0);
        this.planetPluto.setAlpha(phaseId === "hibernation" ? Math.max(0, (prog - 0.65) * 1.4) : 0);
      }
      const isEclipse = this.sim.activeEvent?.tag === "SOLAR ECLIPSE";
      this.eclipseTint.setFillStyle(132631, isEclipse ? 0.38 : 0);
      this.conduitGraphics.clear();
      const hullX = this.hullImage.x;
      const hullY = this.hullImage.y;
      const pulse = 0.45 + 0.35 * Math.sin(this.clock * 3.5);
      this.conduitGraphics.lineStyle(3, 16096779, pulse);
      for (const id of BAY_IDS) {
        const bv = this.bayVisuals[id];
        this.conduitGraphics.lineBetween(hullX - 110, hullY, bv.root.x, bv.root.y);
      }
      const isPortrait = w < h * 1.08;
      for (const id of BAY_IDS) {
        this.renderBayVisual(this.bayVisuals[id], isPortrait, dt);
      }
      this.updateRhus();
      this.particleGraphics.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const a = 1 - p.life / p.maxLife;
        this.particleGraphics.fillStyle(p.color, a * 0.85);
        this.particleGraphics.fillCircle(p.x, p.y, p.size);
      }
      this.heatmapLegend.setVisible(this.sim.heatmapEnabled && this.sim.screen === "playing");
    }
    renderBayVisual(bv, compact, dt) {
      const bay = this.sim.bays[bv.id];
      const t = bay.displayedTemp;
      const trueT = bay.temp;
      const isOptimal = trueT >= OPTIMAL_MIN_TEMP && trueT <= OPTIMAL_MAX_TEMP;
      const isCold = trueT < OPTIMAL_MIN_TEMP;
      const isHot = trueT > OPTIMAL_MAX_TEMP;
      const tempColorHex = isOptimal ? "#34d399" : isCold ? "#38bdf8" : "#f87171";
      const tempColorInt = isOptimal ? 3462041 : isCold ? 3718648 : 16281969;
      bv.tempText.setText(`${t.toFixed(1)}\xB0C`).setColor(tempColorHex);
      if (bay.fault && !bay.fault.resolved) {
        bv.statusText.setText(bay.fault.type === "jammed_louver" ? "LOUVER JAMMED!" : "SENSOR DRIFT!").setColor("#fbbf24");
      } else if (bay.boostTimer > 0) {
        bv.statusText.setText(`\u26A1 BOOST ${bay.boostTimer.toFixed(1)}s`).setColor("#fde047");
      } else if (isOptimal) {
        bv.statusText.setText("OPTIMAL (10\u201325\xB0C)").setColor("#34d399");
      } else if (isCold) {
        bv.statusText.setText("TOO COLD \u2014 CLOSE/HEAT").setColor("#38bdf8");
      } else {
        bv.statusText.setText("OVERHEATING \u2014 OPEN!").setColor("#f87171");
      }
      bv.louverPctText.setText(`LOUVER ${Math.round(bay.louverStep / 4 * 100)}%`);
      bv.boostGlow.clear();
      if (bay.boostTimer > 0) {
        const a = 0.22 + 0.16 * Math.sin(this.clock * 10);
        bv.boostGlow.lineStyle(4, 16498468, a + 0.4);
        bv.boostGlow.strokeRoundedRect(-bv.width / 2 - 2, -bv.height / 2 - 2, bv.width + 4, bv.height + 4, 13);
      }
      bv.thermometerGfx.clear();
      const barW = bv.width - 24;
      const barX = -bv.width / 2 + 12;
      const barY = -bv.height / 2 + 37;
      const barH = 8;
      bv.thermometerGfx.fillStyle(1976635, 1);
      bv.thermometerGfx.fillRoundedRect(barX, barY, barW, barH, 4);
      const mapT = (val) => import_phaser.default.Math.Clamp((val - -10) / 55, 0, 1);
      const safeX0 = barX + mapT(OPTIMAL_MIN_TEMP) * barW;
      const safeX1 = barX + mapT(OPTIMAL_MAX_TEMP) * barW;
      bv.thermometerGfx.fillStyle(3462041, 0.35);
      bv.thermometerGfx.fillRect(safeX0, barY - 2, safeX1 - safeX0, barH + 4);
      const curX = barX + mapT(t) * barW;
      bv.thermometerGfx.fillStyle(tempColorInt, 0.95);
      bv.thermometerGfx.fillRoundedRect(barX, barY, Math.max(4, curX - barX), barH, 4);
      bv.louverGraphics.clear();
      const lx = compact ? -bv.width / 2 + 14 : -bv.width / 2 + 14;
      const ly = compact ? -2 : -30;
      const lw = compact ? 120 : bv.width - 102;
      const lh = compact ? 28 : 82;
      bv.louverGraphics.fillStyle(132631, 0.95);
      bv.louverGraphics.fillRoundedRect(lx, ly, lw, lh, 6);
      if (bay.louverAngle > 0.05) {
        bv.louverGraphics.fillStyle(isHot ? 16281969 : 3718648, bay.louverAngle * 0.25);
        bv.louverGraphics.fillRoundedRect(lx + 2, ly + 2, lw - 4, lh - 4, 4);
      }
      const bladeCount = compact ? 4 : 6;
      const slotH = lh / bladeCount;
      for (let i = 0; i < bladeCount; i++) {
        const by = ly + i * slotH + slotH / 2;
        const bladeH = Math.max(2.2, (slotH - 2.5) * (1 - bay.louverAngle * 0.82));
        bv.louverGraphics.fillStyle(13938487, 0.92);
        bv.louverGraphics.fillRect(lx + 4, by - bladeH / 2, lw - 8, bladeH);
        bv.louverGraphics.fillStyle(16707722, 0.45);
        bv.louverGraphics.fillRect(lx + 4, by - bladeH / 2, lw - 8, Math.max(1, bladeH * 0.25));
      }
      bv.louverGraphics.lineStyle(1.5, 9741240, 0.7);
      bv.louverGraphics.strokeRoundedRect(lx, ly, lw, lh, 6);
      if (this.sim.isRunning && bay.louverAngle > 0.25 && Math.random() < dt * bay.louverAngle * 5.5) {
        this.particles.push({
          x: bv.root.x + lx + Math.random() * lw,
          y: bv.root.y + ly + Math.random() * lh,
          vx: (Math.random() - 0.5) * 18,
          vy: -16 - Math.random() * 24,
          life: 0,
          maxLife: 0.7,
          color: isHot ? 16281969 : 3718648,
          size: 2.2
        });
      }
      bv.rhuZone.clear();
      const rx = bv.rhuSlotCenter.x;
      const ry = bv.rhuSlotCenter.y;
      const highlightDrop = this.selectedRhuId !== null;
      bv.rhuZone.fillStyle(990774, 0.85);
      bv.rhuZone.fillCircle(rx, ry, 28);
      bv.rhuZone.lineStyle(highlightDrop ? 2.5 : 1.5, highlightDrop ? 16638023 : 16096779, highlightDrop ? 1 : 0.55);
      bv.rhuZone.strokeCircle(rx, ry, 28);
      bv.heatmapOverlay.clear();
      if (this.sim.heatmapEnabled) {
        const heatAlpha = 0.28;
        bv.heatmapOverlay.fillStyle(tempColorInt, heatAlpha);
        bv.heatmapOverlay.fillRoundedRect(-bv.width / 2 + 2, -bv.height / 2 + 2, bv.width - 4, bv.height - 4, 11);
        bv.heatmapOverlay.lineStyle(1.2, tempColorInt, 0.75);
        bv.heatmapOverlay.strokeRoundedRect(-bv.width / 2 + 8, -bv.height / 2 + 8, bv.width - 16, bv.height - 16, 8);
        bv.heatmapOverlay.strokeCircle(rx, ry, 34);
      }
      const hasFault = bay.fault !== null && !bay.fault.resolved;
      bv.faultBadge.setVisible(hasFault);
      if (hasFault) {
        bv.faultBadge.setScale(1 + 0.05 * Math.sin(this.clock * 8));
      }
    }
    updateRhus() {
      const baySlotOffsets = { computer: 0, science: 0, comms: 0 };
      let dockIdx = 0;
      for (const rv of this.rhuVisuals) {
        const model = this.sim.rhus.find((r) => r.id === rv.id);
        if (!model) continue;
        const isSelected = this.selectedRhuId === rv.id;
        rv.halo.setFillStyle(isSelected ? 16638023 : 16096779, isSelected ? 0.55 : 0.26 + 0.1 * Math.sin(this.clock * 4));
        rv.halo.setRadius(isSelected ? 30 : 25);
        if (rv.dragging) continue;
        let targetX = 0;
        let targetY = 0;
        if (model.bayId) {
          const bv = this.bayVisuals[model.bayId];
          const stackIdx = baySlotOffsets[model.bayId]++;
          targetX = bv.root.x + bv.rhuSlotCenter.x + (stackIdx % 2 === 1 ? -14 : stackIdx === 2 ? 14 : 0);
          targetY = bv.root.y + bv.rhuSlotCenter.y + (stackIdx > 0 ? -10 : 0);
        } else {
          const slot = this.dockSlotWorldPositions[dockIdx % this.dockSlotWorldPositions.length];
          dockIdx++;
          if (slot) {
            targetX = slot.x;
            targetY = slot.y;
          }
        }
        rv.container.x += (targetX - rv.container.x) * 0.25;
        rv.container.y += (targetY - rv.container.y) * 0.25;
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    sound;
    // DOM Elements
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    eventBanner = document.getElementById("event-banner");
    bannerTag = document.getElementById("banner-tag");
    bannerText = document.getElementById("banner-text");
    btnSkipTutorial = document.getElementById("btn-skip-tutorial");
    hudPhase = document.getElementById("hud-phase");
    hudDistance = document.getElementById("hud-distance");
    hudAmbient = document.getElementById("hud-ambient");
    hudProgressLabel = document.getElementById("hud-progress-label");
    hudProgressFill = document.getElementById("hud-progress-fill");
    btnDiagnostic = document.getElementById("btn-diagnostic");
    btnHeatmap = document.getElementById("btn-heatmap");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    btnPause = document.getElementById("btn-pause");
    batteryCells = document.getElementById("battery-cells");
    hudBatteryPct = document.getElementById("hud-battery-pct");
    hudIntegrity = document.getElementById("hud-integrity");
    hudMoves = document.getElementById("hud-moves");
    hudScore = document.getElementById("hud-score");
    boostBtns = {
      computer: document.getElementById("btn-boost-computer"),
      science: document.getElementById("btn-boost-science"),
      comms: document.getElementById("btn-boost-comms")
    };
    overlayTitle = document.getElementById("overlay-title");
    overlayConcept = document.getElementById("overlay-concept");
    conceptEyebrow = document.getElementById("concept-eyebrow");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptTakeaway = document.getElementById("concept-takeaway");
    overlayDiagnostic = document.getElementById("overlay-diagnostic");
    diagTitle = document.getElementById("diag-title");
    diagDesc = document.getElementById("diag-desc");
    diagSteps = document.getElementById("diag-steps");
    overlayGlossary = document.getElementById("overlay-glossary");
    glossaryList = document.getElementById("glossary-list");
    overlayDebrief = document.getElementById("overlay-debrief");
    debriefEyebrow = document.getElementById("debrief-eyebrow");
    debriefTitle = document.getElementById("debrief-title");
    debriefGrade = document.getElementById("debrief-grade");
    debriefSummary = document.getElementById("debrief-summary");
    debriefSub = document.getElementById("debrief-sub");
    metricOptimal = document.getElementById("metric-optimal");
    metricMoves = document.getElementById("metric-moves");
    metricBattery = document.getElementById("metric-battery");
    metricScore = document.getElementById("metric-score");
    glossaryOpen = false;
    rafId = 0;
    constructor(sim, sound) {
      this.sim = sim;
      this.sound = sound;
      this.populateGlossary();
      this.bindEvents();
      this.bindSimEvents();
      this.startUiSyncLoop();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
        (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.def}</div>
        </div>
      `
      ).join("");
    }
    bindEvents() {
      document.getElementById("btn-start-tutorial").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("ui", 0.8);
        this.overlayTitle.classList.add("hidden");
        this.sim.startMission(false);
      });
      document.getElementById("btn-start-direct").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("ui", 0.8);
        this.overlayTitle.classList.add("hidden");
        this.sim.startMission(true);
      });
      this.btnSkipTutorial.addEventListener("click", () => {
        this.sound.play("ui", 0.7);
        this.sim.skipTutorial();
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.sound.play("ui", 0.7);
        this.overlayConcept.classList.add("hidden");
        this.sim.dismissConcept();
      });
      this.btnHeatmap.addEventListener("click", () => {
        this.sound.play("ui", 0.75, 1.1);
        this.sim.toggleHeatmap();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.sound.play("ui", 0.7);
        this.glossaryOpen = true;
        this.sim.modalOpen = true;
        this.overlayGlossary.classList.remove("hidden");
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.sound.play("ui", 0.7);
        this.glossaryOpen = false;
        this.overlayGlossary.classList.add("hidden");
        this.sim.modalOpen = this.sim.activeConcept !== null || this.sim.activeDiagnosticBay !== null;
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.btnPause.addEventListener("click", () => {
        this.sound.play("ui", 0.65);
        const paused = this.sim.togglePause();
        this.btnPause.textContent = paused ? "\u25B6" : "\u23F8";
        this.btnPause.classList.toggle("active", paused);
      });
      this.btnDiagnostic.addEventListener("click", () => {
        const f = this.sim.activeFault;
        if (f) {
          this.sound.play("ui", 0.75);
          this.sim.openDiagnostic(f.bayId);
        }
      });
      document.getElementById("btn-diag-close").addEventListener("click", () => {
        this.sound.play("ui", 0.6);
        this.overlayDiagnostic.classList.add("hidden");
        this.sim.closeDiagnostic();
      });
      ["computer", "science", "comms"].forEach((bayId) => {
        this.boostBtns[bayId].addEventListener("click", () => {
          if (this.sim.activateBoost(bayId)) {
            this.sound.play("boost", 0.85);
          }
        });
      });
      document.getElementById("btn-replay").addEventListener("click", () => {
        this.sound.play("ui", 0.8);
        this.overlayDebrief.classList.add("hidden");
        this.sim.startMission(false);
      });
    }
    bindSimEvents() {
      this.sim.on("concept", (card) => {
        this.showConcept(card);
      });
      this.sim.on("phaseChanged", (phase) => {
        if (phase.id !== "tutorial") {
          this.sound.play("phase_done", 0.8);
        }
        this.syncNow();
      });
      this.sim.on("fault", () => {
        this.sound.play("warning", 0.9);
        this.syncNow();
      });
      this.sim.on("faultResolved", () => {
        this.sound.play("repair_done", 0.9);
        this.overlayDiagnostic.classList.add("hidden");
        this.syncNow();
      });
      this.sim.on("warning", () => {
        this.sound.play("warning", 0.75);
      });
      this.sim.on("gameover", (report) => {
        this.sound.play(report.victory ? "phase_done" : "warning", 0.9);
        this.showDebrief(report);
      });
      this.sim.on("stateChanged", () => {
        this.syncNow();
      });
    }
    showConcept(card) {
      this.conceptEyebrow.textContent = card.eyebrow;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.innerHTML = card.body;
      this.conceptTakeaway.innerHTML = card.takeaway;
      this.overlayConcept.classList.remove("hidden");
    }
    renderDiagnosticModal() {
      const bayId = this.sim.activeDiagnosticBay;
      if (!bayId) {
        this.overlayDiagnostic.classList.add("hidden");
        return;
      }
      const bay = this.sim.bays[bayId];
      const fault = bay.fault;
      if (!fault || fault.resolved) {
        this.overlayDiagnostic.classList.add("hidden");
        return;
      }
      const script = DIAGNOSTIC_SCRIPTS[fault.type];
      this.diagTitle.textContent = `${script.title} (${bay.shortName})`;
      this.diagDesc.textContent = script.description;
      this.diagSteps.innerHTML = "";
      script.steps.forEach((st, idx) => {
        const done = idx < fault.stepIndex;
        const active = idx === fault.stepIndex;
        const div = document.createElement("div");
        div.className = `diag-step${done ? " done" : active ? " active" : ""}`;
        div.innerHTML = `
        <div class="diag-step-text">
          <span class="diag-step-num">${st.label}</span>
          ${st.detail}
        </div>
      `;
        if (active) {
          const btn = document.createElement("button");
          btn.className = "btn-primary";
          btn.style.minHeight = "38px";
          btn.style.padding = "8px 14px";
          btn.style.fontSize = "13px";
          btn.textContent = st.actionLabel;
          btn.addEventListener("click", () => {
            this.sound.play("repair_step", 0.85);
            this.sim.advanceDiagnosticStep();
          });
          div.appendChild(btn);
        } else if (done) {
          const tag = document.createElement("span");
          tag.style.color = "#34d399";
          tag.style.fontWeight = "700";
          tag.textContent = "\u2713 DONE";
          div.appendChild(tag);
        }
        this.diagSteps.appendChild(div);
      });
      this.overlayDiagnostic.classList.remove("hidden");
    }
    showDebrief(report) {
      this.debriefEyebrow.textContent = report.victory ? "PLUTO ENCOUNTER COMPLETE \u2022 40 AU" : "THERMAL SAFE MODE TRIGGERED";
      this.debriefTitle.textContent = report.victory ? "Engineering Rating Report" : "Mission Scrubbed";
      this.debriefGrade.textContent = report.grade;
      this.debriefSummary.textContent = report.summary;
      this.debriefSub.textContent = report.detail;
      this.metricOptimal.textContent = `${report.optimalPercent}%`;
      this.metricMoves.textContent = `${report.louverMoves}`;
      this.metricBattery.textContent = `${report.batteryPercent}%`;
      this.metricScore.textContent = `${report.score}`;
      this.overlayDebrief.classList.remove("hidden");
    }
    dismissAllModals() {
      if (!this.overlayConcept.classList.contains("hidden")) {
        this.overlayConcept.classList.add("hidden");
        this.sim.dismissConcept();
      }
      if (!this.overlayGlossary.classList.contains("hidden")) {
        this.glossaryOpen = false;
        this.overlayGlossary.classList.add("hidden");
        this.sim.modalOpen = this.sim.activeConcept !== null || this.sim.activeDiagnosticBay !== null;
      }
    }
    syncNow() {
      const playing = this.sim.screen === "playing";
      this.hudTop.classList.toggle("hidden", !playing);
      this.hudBottom.classList.toggle("hidden", !playing);
      this.overlayTitle.classList.toggle("hidden", this.sim.screen !== "title");
      if (!playing) {
        this.eventBanner.classList.add("hidden");
        return;
      }
      const phase = this.sim.currentPhase;
      const pct = Math.round(this.sim.phaseProgress * 100);
      this.hudPhase.textContent = phase.shortName;
      this.hudDistance.textContent = `${this.sim.distanceAu.toFixed(1)} AU`;
      this.hudAmbient.textContent = `${Math.round(this.sim.ambientTemp)}\xB0C`;
      this.hudProgressLabel.textContent = phase.id === "tutorial" ? `Tasks ${Math.round(this.sim.phaseProgress * 4)}/4` : `Progress ${pct}%`;
      this.hudProgressFill.style.width = `${pct}%`;
      this.btnHeatmap.classList.toggle("active", this.sim.heatmapEnabled);
      this.btnMute.textContent = this.sound.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      const activeFault = this.sim.activeFault;
      this.btnDiagnostic.classList.toggle("hidden", !activeFault);
      if (this.sim.activeDiagnosticBay && !this.glossaryOpen) {
        this.renderDiagnosticModal();
      }
      if (phase.id === "tutorial") {
        const t = this.sim.tutorial;
        let nextStep = "All checks complete! Launching to Jupiter...";
        if (!t.adjustedLouver) {
          nextStep = "Step 1/4: Click \u2212 CLOSE or + OPEN on any bay to adjust its thermal louvers.";
        } else if (!t.movedRhu) {
          nextStep = "Step 2/4: Drag a glowing RHU capsule from the Dock into a bay (or tap RHU then tap a bay).";
        } else if (!t.toggledHeatmap) {
          nextStep = 'Step 3/4: Tap "\u{1F321} Heatmap" in the top bar to inspect color-coded thermal zones.';
        } else if (!t.usedBoost) {
          nextStep = 'Step 4/4: Tap any "\u26A1 Heat" Reserve Power Cell button below to test an emergency boost!';
        }
        this.eventBanner.className = "interactive";
        this.bannerTag.textContent = "TUTORIAL";
        this.bannerText.textContent = nextStep;
        this.btnSkipTutorial.classList.remove("hidden");
      } else if (this.sim.activeEvent) {
        const ev = this.sim.activeEvent;
        this.eventBanner.className = `interactive${ev.tone === "cold" ? " event-cold" : ev.tone === "hot" ? " event-hot" : ""}`;
        this.bannerTag.textContent = ev.tag;
        this.bannerText.textContent = ev.label;
        this.btnSkipTutorial.classList.add("hidden");
      } else {
        this.eventBanner.className = "interactive";
        this.bannerTag.textContent = phase.shortName.toUpperCase();
        this.bannerText.textContent = "Keep all 3 bays inside 10\u201325\xB0C. Minimize louver adjustments to earn an S-rank!";
        this.btnSkipTutorial.classList.add("hidden");
      }
      const filledCount = Math.round(this.sim.battery / 20);
      const cells = this.batteryCells.children;
      for (let i = 0; i < cells.length; i++) {
        cells[i].className = `b-cell${i < filledCount ? filledCount <= 2 ? " low" : " filled" : ""}`;
      }
      this.hudBatteryPct.textContent = `${Math.round(this.sim.battery)}%`;
      this.hudBatteryPct.className = `tele-val ${this.sim.battery <= 40 ? "danger" : "emerald"}`;
      const canBoost = this.sim.battery >= 20 && !this.sim.modalOpen;
      ["computer", "science", "comms"].forEach((id) => {
        this.boostBtns[id].disabled = !canBoost || this.sim.bays[id].boostTimer > 2;
      });
      this.hudIntegrity.textContent = `${Math.round(this.sim.integrity)}%`;
      this.hudIntegrity.className = `tele-val ${this.sim.integrity < 50 ? "danger" : "emerald"}`;
      this.hudMoves.textContent = `${this.sim.louverMoves}`;
      this.hudScore.textContent = `${Math.round(this.sim.score)}`;
    }
    startUiSyncLoop() {
      let lastSync = 0;
      const tick = (now) => {
        if (now - lastSync >= 120) {
          lastSync = now;
          this.syncNow();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    destroy() {
      cancelAnimationFrame(this.rafId);
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    } catch {
    }
    const sim = new ThermalSim();
    const soundMgr = new SoundManager();
    soundMgr.preload().catch(() => {
    });
    const hud = new HudController(sim, soundMgr);
    const container = document.getElementById("game-container");
    const config = {
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060b16",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [SpacecraftScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.scene.start("SpacecraftScene", { sim, soundMgr });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const handle = {
      get state() {
        return {
          screen: sim.screen,
          score: Math.round(sim.score),
          phase: sim.currentPhase.id,
          phaseProgress: Number(sim.phaseProgress.toFixed(3)),
          distanceAu: Number(sim.distanceAu.toFixed(2)),
          ambientTemp: Math.round(sim.ambientTemp),
          battery: Math.round(sim.battery),
          integrity: Math.round(sim.integrity),
          heatmap: sim.heatmapEnabled,
          louverMoves: sim.louverMoves,
          bays: {
            computer: {
              temp: Number(sim.bays.computer.temp.toFixed(1)),
              louverStep: sim.bays.computer.louverStep,
              rhuCount: sim.getRhuCount("computer"),
              fault: sim.bays.computer.fault?.type ?? null
            },
            science: {
              temp: Number(sim.bays.science.temp.toFixed(1)),
              louverStep: sim.bays.science.louverStep,
              rhuCount: sim.getRhuCount("science"),
              fault: sim.bays.science.fault?.type ?? null
            },
            comms: {
              temp: Number(sim.bays.comms.temp.toFixed(1)),
              louverStep: sim.bays.comms.louverStep,
              rhuCount: sim.getRhuCount("comms"),
              fault: sim.bays.comms.fault?.type ?? null
            }
          },
          player: { x: 0, y: 0 },
          lives: Math.ceil(sim.integrity / 34)
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        hud.syncNow();
      },
      pause() {
        sim.userPaused = true;
        hud.syncNow();
      },
      resume() {
        sim.userPaused = false;
        hud.syncNow();
      },
      startMission(skipTutorial = false) {
        sim.startMission(skipTutorial);
        hud.syncNow();
      },
      setLouver(bayId, step) {
        sim.setLouver(bayId, step);
        hud.syncNow();
      },
      moveRhu(rhuId, bayId) {
        sim.moveRhu(rhuId, bayId);
        hud.syncNow();
      },
      toggleHeatmap() {
        sim.toggleHeatmap();
        hud.syncNow();
      },
      activateBoost(bayId) {
        const ok = sim.activateBoost(bayId);
        hud.syncNow();
        return ok;
      },
      dismissModal() {
        hud.dismissAllModals();
        hud.syncNow();
      }
    };
    window.game = handle;
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU9ycE1yRS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kTWFuYWdlci50cyIsICIuLi9zcmMvc2NlbmVzL1NwYWNlY3JhZnRTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltL1RoZXJtYWxTaW0udHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vYXVkaW8vU291bmRNYW5hZ2VyJztcbmltcG9ydCB7IFNwYWNlY3JhZnRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1NwYWNlY3JhZnRTY2VuZSc7XG5pbXBvcnQgeyBUaGVybWFsU2ltIH0gZnJvbSAnLi9zaW0vVGhlcm1hbFNpbSc7XG5pbXBvcnQgeyBCYXlJZCwgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IFRoZXJtYWxTaW0oKTtcbiAgY29uc3Qgc291bmRNZ3IgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4gIHNvdW5kTWdyLnByZWxvYWQoKS5jYXRjaCgoKSA9PiB7XG4gICAgLy8gQXVkaW8gcHJlbG9hZCBmYWlsdXJlcyBhcmUgbm9uLWZhdGFsXG4gIH0pO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNpbSwgc291bmRNZ3IpO1xuXG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpITtcbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYwYjE2JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVJcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInXG4gICAgfSxcbiAgICBzY2VuZTogW1NwYWNlY3JhZnRTY2VuZV1cbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4gIGdhbWUuc2NlbmUuc3RhcnQoJ1NwYWNlY3JhZnRTY2VuZScsIHsgc2ltLCBzb3VuZE1nciB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IE1hdGgucm91bmQoc2ltLnNjb3JlKSxcbiAgICAgICAgcGhhc2U6IHNpbS5jdXJyZW50UGhhc2UuaWQsXG4gICAgICAgIHBoYXNlUHJvZ3Jlc3M6IE51bWJlcihzaW0ucGhhc2VQcm9ncmVzcy50b0ZpeGVkKDMpKSxcbiAgICAgICAgZGlzdGFuY2VBdTogTnVtYmVyKHNpbS5kaXN0YW5jZUF1LnRvRml4ZWQoMikpLFxuICAgICAgICBhbWJpZW50VGVtcDogTWF0aC5yb3VuZChzaW0uYW1iaWVudFRlbXApLFxuICAgICAgICBiYXR0ZXJ5OiBNYXRoLnJvdW5kKHNpbS5iYXR0ZXJ5KSxcbiAgICAgICAgaW50ZWdyaXR5OiBNYXRoLnJvdW5kKHNpbS5pbnRlZ3JpdHkpLFxuICAgICAgICBoZWF0bWFwOiBzaW0uaGVhdG1hcEVuYWJsZWQsXG4gICAgICAgIGxvdXZlck1vdmVzOiBzaW0ubG91dmVyTW92ZXMsXG4gICAgICAgIGJheXM6IHtcbiAgICAgICAgICBjb21wdXRlcjoge1xuICAgICAgICAgICAgdGVtcDogTnVtYmVyKHNpbS5iYXlzLmNvbXB1dGVyLnRlbXAudG9GaXhlZCgxKSksXG4gICAgICAgICAgICBsb3V2ZXJTdGVwOiBzaW0uYmF5cy5jb21wdXRlci5sb3V2ZXJTdGVwLFxuICAgICAgICAgICAgcmh1Q291bnQ6IHNpbS5nZXRSaHVDb3VudCgnY29tcHV0ZXInKSxcbiAgICAgICAgICAgIGZhdWx0OiBzaW0uYmF5cy5jb21wdXRlci5mYXVsdD8udHlwZSA/PyBudWxsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBzY2llbmNlOiB7XG4gICAgICAgICAgICB0ZW1wOiBOdW1iZXIoc2ltLmJheXMuc2NpZW5jZS50ZW1wLnRvRml4ZWQoMSkpLFxuICAgICAgICAgICAgbG91dmVyU3RlcDogc2ltLmJheXMuc2NpZW5jZS5sb3V2ZXJTdGVwLFxuICAgICAgICAgICAgcmh1Q291bnQ6IHNpbS5nZXRSaHVDb3VudCgnc2NpZW5jZScpLFxuICAgICAgICAgICAgZmF1bHQ6IHNpbS5iYXlzLnNjaWVuY2UuZmF1bHQ/LnR5cGUgPz8gbnVsbFxuICAgICAgICAgIH0sXG4gICAgICAgICAgY29tbXM6IHtcbiAgICAgICAgICAgIHRlbXA6IE51bWJlcihzaW0uYmF5cy5jb21tcy50ZW1wLnRvRml4ZWQoMSkpLFxuICAgICAgICAgICAgbG91dmVyU3RlcDogc2ltLmJheXMuY29tbXMubG91dmVyU3RlcCxcbiAgICAgICAgICAgIHJodUNvdW50OiBzaW0uZ2V0Umh1Q291bnQoJ2NvbW1zJyksXG4gICAgICAgICAgICBmYXVsdDogc2ltLmJheXMuY29tbXMuZmF1bHQ/LnR5cGUgPz8gbnVsbFxuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgICAgbGl2ZXM6IE1hdGguY2VpbChzaW0uaW50ZWdyaXR5IC8gMzQpXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgaHVkLnN5bmNOb3coKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnVzZXJQYXVzZWQgPSB0cnVlO1xuICAgICAgaHVkLnN5bmNOb3coKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS51c2VyUGF1c2VkID0gZmFsc2U7XG4gICAgICBodWQuc3luY05vdygpO1xuICAgIH0sXG4gICAgc3RhcnRNaXNzaW9uKHNraXBUdXRvcmlhbCA9IGZhbHNlKSB7XG4gICAgICBzaW0uc3RhcnRNaXNzaW9uKHNraXBUdXRvcmlhbCk7XG4gICAgICBodWQuc3luY05vdygpO1xuICAgIH0sXG4gICAgc2V0TG91dmVyKGJheUlkOiBCYXlJZCwgc3RlcDogbnVtYmVyKSB7XG4gICAgICBzaW0uc2V0TG91dmVyKGJheUlkLCBzdGVwKTtcbiAgICAgIGh1ZC5zeW5jTm93KCk7XG4gICAgfSxcbiAgICBtb3ZlUmh1KHJodUlkOiBzdHJpbmcsIGJheUlkOiBCYXlJZCB8IG51bGwpIHtcbiAgICAgIHNpbS5tb3ZlUmh1KHJodUlkLCBiYXlJZCk7XG4gICAgICBodWQuc3luY05vdygpO1xuICAgIH0sXG4gICAgdG9nZ2xlSGVhdG1hcCgpIHtcbiAgICAgIHNpbS50b2dnbGVIZWF0bWFwKCk7XG4gICAgICBodWQuc3luY05vdygpO1xuICAgIH0sXG4gICAgYWN0aXZhdGVCb29zdChiYXlJZDogQmF5SWQpIHtcbiAgICAgIGNvbnN0IG9rID0gc2ltLmFjdGl2YXRlQm9vc3QoYmF5SWQpO1xuICAgICAgaHVkLnN5bmNOb3coKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIGRpc21pc3NNb2RhbCgpIHtcbiAgICAgIGh1ZC5kaXNtaXNzQWxsTW9kYWxzKCk7XG4gICAgICBodWQuc3luY05vdygpO1xuICAgIH1cbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxuYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkZWVwX3NwYWNlX2xvdXZlcnNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2RlZXBfc3BhY2UubXAzJyxcbiAgICAgIGxvdXZlcjogJ2Fzc2V0cy9hdWRpby9sb3V2ZXJfY2xpY2sud2F2JyxcbiAgICAgIHJodV9waWNrdXA6ICdhc3NldHMvYXVkaW8vcmh1X3BpY2t1cC53YXYnLFxuICAgICAgcmh1X3NuYXA6ICdhc3NldHMvYXVkaW8vcmh1X3NuYXAud2F2JyxcbiAgICAgIGJvb3N0OiAnYXNzZXRzL2F1ZGlvL2JhdHRlcnlfYm9vc3Qud2F2JyxcbiAgICAgIHdhcm5pbmc6ICdhc3NldHMvYXVkaW8vd2FybmluZ19jaGltZS53YXYnLFxuICAgICAgcmVwYWlyX3N0ZXA6ICdhc3NldHMvYXVkaW8vcmVwYWlyX3N0ZXAud2F2JyxcbiAgICAgIHJlcGFpcl9kb25lOiAnYXNzZXRzL2F1ZGlvL3JlcGFpcl9jb21wbGV0ZS53YXYnLFxuICAgICAgcGhhc2VfZG9uZTogJ2Fzc2V0cy9hdWRpby9waGFzZV9jb21wbGV0ZS53YXYnLFxuICAgICAgdWk6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2J1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IHN0cmluZywgdm9sdW1lID0gMS4wLCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHZvbHVtZSwgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBPUFRJTUFMX01BWF9URU1QLCBPUFRJTUFMX01JTl9URU1QIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vU291bmRNYW5hZ2VyJztcbmltcG9ydCB7IEJBWV9JRFMsIFRoZXJtYWxTaW0gfSBmcm9tICcuLi9zaW0vVGhlcm1hbFNpbSc7XG5pbXBvcnQgeyBCYXlJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEJheVZpc3VhbCB7XG4gIGlkOiBCYXlJZDtcbiAgcm9vdDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmdQYW5lbDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBoZWF0bWFwT3ZlcmxheTogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsb3V2ZXJHcmFwaGljczogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0aGVybW9tZXRlckdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0aXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0ZW1wVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsb3V2ZXJQY3RUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYnRuQ2xvc2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJ0bk9wZW46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHJodVpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcmh1U2xvdENlbnRlcjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICBmYXVsdEJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBib29zdEdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHdvcmxkUmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xufVxuXG5pbnRlcmZhY2UgUmh1VmlzdWFsIHtcbiAgaWQ6IHN0cmluZztcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgaGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEhlYXRQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3BhY2VjcmFmdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBUaGVybWFsU2ltO1xuICBwcml2YXRlIHNvdW5kTWdyITogU291bmRNYW5hZ2VyO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhcnM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgcGhhc2U6IG51bWJlcjsgc3BlZWQ6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSBwbGFuZXRKdXBpdGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBsYW5ldFBsdXRvITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGVjbGlwc2VUaW50ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICBwcml2YXRlIGh1bGxJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb25kdWl0R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFydGljbGVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEhlYXRQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBiYXlWaXN1YWxzITogUmVjb3JkPEJheUlkLCBCYXlWaXN1YWw+O1xuICBwcml2YXRlIGRvY2tDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGRvY2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkb2NrTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkb2NrU2xvdFdvcmxkUG9zaXRpb25zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIGRvY2tXb3JsZFJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKCk7XG5cbiAgcHJpdmF0ZSByaHVWaXN1YWxzOiBSaHVWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkUmh1SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhlYXRtYXBMZWdlbmQhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIHByaXZhdGUgY2xvY2sgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3BhY2VjcmFmdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE6IHsgc2ltOiBUaGVybWFsU2ltOyBzb3VuZE1ncjogU291bmRNYW5hZ2VyIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIHRoaXMuc291bmRNZ3IgPSBkYXRhLnNvdW5kTWdyO1xuICAgIHRoaXMuc2VsZWN0ZWRSaHVJZCA9IG51bGw7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVlcF9zcGFjZScsICdhc3NldHMvYmFja2dyb3VuZHMvZGVlcF9zcGFjZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlY3JhZnRfaHVsbCcsICdhc3NldHMvc3ByaXRlcy9zcGFjZWNyYWZ0X2h1bGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyaHVfcGVsbGV0JywgJ2Fzc2V0cy9zcHJpdGVzL3JodV9wZWxsZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFuZXRfanVwaXRlcicsICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfanVwaXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9wbHV0bycsICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfcGx1dG8ucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIDEuIERlZXAgc3BhY2UgYmFja2Ryb3AgJiB0d2lua2xpbmcgc3RhcnNcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVlcF9zcGFjZScpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhckdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA3MDsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMS42LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzcGVlZDogMC44ICsgTWF0aC5yYW5kb20oKSAqIDEuOFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMi4gRW5jb3VudGVyIHBsYW5ldHMgZ2xpZGluZyBpbiBiYWNrZ3JvdW5kXG4gICAgdGhpcy5wbGFuZXRKdXBpdGVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BsYW5ldF9qdXBpdGVyJykuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5wbGFuZXRQbHV0byA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbGFuZXRfcGx1dG8nKS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLmVjbGlwc2VUaW50ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDAyMDYxNywgMCkuc2V0T3JpZ2luKDApO1xuXG4gICAgLy8gMy4gR29sZC1mb2lsIE1MSSBTcGFjZWNyYWZ0IEh1bGxcbiAgICB0aGlzLmh1bGxJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzcGFjZWNyYWZ0X2h1bGwnKS5zZXRPcmlnaW4oMC41KS5zZXRBbHBoYSgwLjkyKTtcbiAgICB0aGlzLmNvbmR1aXRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wYXJ0aWNsZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDQuIENyZWF0ZSB0aGUgMyBzcGFjZWNyYWZ0IGJheSBzY2hlbWF0aWNzXG4gICAgdGhpcy5iYXlWaXN1YWxzID0ge1xuICAgICAgY29tcHV0ZXI6IHRoaXMuY3JlYXRlQmF5VmlzdWFsKCdjb21wdXRlcicpLFxuICAgICAgc2NpZW5jZTogdGhpcy5jcmVhdGVCYXlWaXN1YWwoJ3NjaWVuY2UnKSxcbiAgICAgIGNvbW1zOiB0aGlzLmNyZWF0ZUJheVZpc3VhbCgnY29tbXMnKVxuICAgIH07XG5cbiAgICAvLyA1LiBSVEcgSGVhdGVyIERvY2sgKGhvbGRzIHVuc2xvdHRlZCBSSFVzKVxuICAgIHRoaXMuZG9ja0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmRvY2tCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kb2NrTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JURyBIRUFURVIgRE9DSyBcdTIwMTQgRHJhZyBvciBUYXAgUkhVIHRvIFJvdXRlIEhlYXQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA0NydcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5kb2NrQ29udGFpbmVyLmFkZChbdGhpcy5kb2NrQmcsIHRoaXMuZG9ja0xhYmVsXSk7XG5cbiAgICAvLyA2LiBDcmVhdGUgMyBEcmFnZ2FibGUgUkhVIFVuaXRzXG4gICAgdGhpcy5yaHVWaXN1YWxzID0gdGhpcy5zaW0ucmh1cy5tYXAoKHJodSkgPT4gdGhpcy5jcmVhdGVSaHVWaXN1YWwocmh1LmlkLCByaHUubGFiZWwpKTtcblxuICAgIC8vIDcuIEhlYXRtYXAgTGVnZW5kIFBpbGwgKHNob3duIHdoZW4gaGVhdG1hcCBpcyBhY3RpdmUpXG4gICAgdGhpcy5oZWF0bWFwTGVnZW5kID0gdGhpcy5jcmVhdGVIZWF0bWFwTGVnZW5kKCk7XG5cbiAgICAvLyA4LiBEcmFnICYgRHJvcCBMaXN0ZW5lcnNcbiAgICB0aGlzLmlucHV0Lm9uKCdkcmFnc3RhcnQnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBnbzogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgIGNvbnN0IHJodSA9IHRoaXMucmh1VmlzdWFscy5maW5kKChyKSA9PiByLmNvbnRhaW5lciA9PT0gZ28pO1xuICAgICAgaWYgKCFyaHUgfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ubW9kYWxPcGVuKSByZXR1cm47XG4gICAgICByaHUuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5zZWxlY3RlZFJodUlkID0gcmh1LmlkO1xuICAgICAgcmh1LmNvbnRhaW5lci5zZXREZXB0aCg1MCk7XG4gICAgICByaHUuY29udGFpbmVyLnNldFNjYWxlKDEuMTQpO1xuICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KCdyaHVfcGlja3VwJywgMC44KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnZHJhZycsXG4gICAgICAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBnbzogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgcmh1ID0gdGhpcy5yaHVWaXN1YWxzLmZpbmQoKHIpID0+IHIuY29udGFpbmVyID09PSBnbyk7XG4gICAgICAgIGlmICghcmh1IHx8ICFyaHUuZHJhZ2dpbmcpIHJldHVybjtcbiAgICAgICAgcmh1LmNvbnRhaW5lci5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdkcmFnZW5kJywgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZ286IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0KSA9PiB7XG4gICAgICBjb25zdCByaHUgPSB0aGlzLnJodVZpc3VhbHMuZmluZCgocikgPT4gci5jb250YWluZXIgPT09IGdvKTtcbiAgICAgIGlmICghcmh1IHx8ICFyaHUuZHJhZ2dpbmcpIHJldHVybjtcbiAgICAgIHJodS5kcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgcmh1LmNvbnRhaW5lci5zZXREZXB0aCgyMCk7XG4gICAgICByaHUuY29udGFpbmVyLnNldFNjYWxlKDEuMCk7XG4gICAgICB0aGlzLmhhbmRsZVJodURyb3Aocmh1LmlkLCByaHUuY29udGFpbmVyLngsIHJodS5jb250YWluZXIueSk7XG4gICAgfSk7XG5cbiAgICAvLyBMYXlvdXQgb25jZSBvbiBjcmVhdGUsIHRoZW4gc3Vic2NyaWJlIHRvIHJlc2l6ZSBjbGVhbmx5XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCYXlWaXN1YWwoaWQ6IEJheUlkKTogQmF5VmlzdWFsIHtcbiAgICBjb25zdCBiYXkgPSB0aGlzLnNpbS5iYXlzW2lkXTtcbiAgICBjb25zdCByb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcblxuICAgIGNvbnN0IGJnUGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGJvb3N0R2xvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgbG91dmVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHRoZXJtb21ldGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCByaHVab25lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBoZWF0bWFwT3ZlcmxheSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBjb25zdCB0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgYmF5LnNob3J0TmFtZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3QgdGVtcFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzE4LjBcdTAwQjBDJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzNGQzOTknXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnT1BUSU1BTCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzRkMzk5J1xuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IGxvdXZlclBjdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xPVVZFUiA1MCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMSdcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5DbG9zZSA9IHRoaXMuY3JlYXRlTG91dmVyQnV0dG9uKCdcdTIyMTIgQ0xPU0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uYWRqdXN0TG91dmVyKGlkLCAtMSkpIHtcbiAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KCdsb3V2ZXInLCAwLjg1LCAwLjkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KCd1aScsIDAuNCwgMC43KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGJ0bk9wZW4gPSB0aGlzLmNyZWF0ZUxvdXZlckJ1dHRvbignKyBPUEVOJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLmFkanVzdExvdXZlcihpZCwgMSkpIHtcbiAgICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KCdsb3V2ZXInLCAwLjg1LCAxLjEyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc291bmRNZ3IucGxheSgndWknLCAwLjQsIDAuNyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBGYXVsdCBiYWRnZSAoY2xpY2thYmxlIHRvIG9wZW4gZGlhZ25vc3RpYyB3aXphcmQpXG4gICAgY29uc3QgZmF1bHRCYWRnZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBmYXVsdEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmYXVsdEJnLmZpbGxTdHlsZSgweGY1OWUwYiwgMC45NSk7XG4gICAgZmF1bHRCZy5maWxsUm91bmRlZFJlY3QoLTU0LCAtMTQsIDEwOCwgMjgsIDcpO1xuICAgIGZhdWx0QmcubGluZVN0eWxlKDIsIDB4ZmVmMDhhLCAxKTtcbiAgICBmYXVsdEJnLnN0cm9rZVJvdW5kZWRSZWN0KC01NCwgLTE0LCAxMDgsIDI4LCA3KTtcbiAgICBjb25zdCBmYXVsdFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHVEODNEXHVERDI3IEZJWCBGQVVMVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGIxMTIwJ1xuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBmYXVsdEJhZGdlLmFkZChbZmF1bHRCZywgZmF1bHRUeHRdKTtcbiAgICBmYXVsdEJhZGdlLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTU0LCAtMTQsIDEwOCwgMjgpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIGZhdWx0QmFkZ2Uub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KCd1aScsIDAuNyk7XG4gICAgICB0aGlzLnNpbS5vcGVuRGlhZ25vc3RpYyhpZCk7XG4gICAgfSk7XG5cbiAgICAvLyBUYXAgYmF5IHBhbmVsIHdoZW4gYW4gUkhVIGlzIHNlbGVjdGVkIChvbmUtaGFuZGVkIG1vYmlsZSBhY2Nlc3NpYmlsaXR5KVxuICAgIHJvb3QuYWRkKFtcbiAgICAgIGJnUGFuZWwsXG4gICAgICBib29zdEdsb3csXG4gICAgICBsb3V2ZXJHcmFwaGljcyxcbiAgICAgIHRoZXJtb21ldGVyR2Z4LFxuICAgICAgcmh1Wm9uZSxcbiAgICAgIGhlYXRtYXBPdmVybGF5LFxuICAgICAgdGl0bGVUZXh0LFxuICAgICAgdGVtcFRleHQsXG4gICAgICBzdGF0dXNUZXh0LFxuICAgICAgbG91dmVyUGN0VGV4dCxcbiAgICAgIGJ0bkNsb3NlLFxuICAgICAgYnRuT3BlbixcbiAgICAgIGZhdWx0QmFkZ2VcbiAgICBdKTtcblxuICAgIHJldHVybiB7XG4gICAgICBpZCxcbiAgICAgIHJvb3QsXG4gICAgICBiZ1BhbmVsLFxuICAgICAgaGVhdG1hcE92ZXJsYXksXG4gICAgICBsb3V2ZXJHcmFwaGljcyxcbiAgICAgIHRoZXJtb21ldGVyR2Z4LFxuICAgICAgdGl0bGVUZXh0LFxuICAgICAgdGVtcFRleHQsXG4gICAgICBzdGF0dXNUZXh0LFxuICAgICAgbG91dmVyUGN0VGV4dCxcbiAgICAgIGJ0bkNsb3NlLFxuICAgICAgYnRuT3BlbixcbiAgICAgIHJodVpvbmUsXG4gICAgICByaHVTbG90Q2VudGVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIGZhdWx0QmFkZ2UsXG4gICAgICBib29zdEdsb3csXG4gICAgICB3aWR0aDogMjIwLFxuICAgICAgaGVpZ2h0OiAyMjAsXG4gICAgICB3b3JsZFJlY3Q6IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoKVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUxvdXZlckJ1dHRvbihsYWJlbDogc3RyaW5nLCBvbkNsaWNrOiAoKSA9PiB2b2lkKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCB3ID0gNzg7XG4gICAgY29uc3QgaCA9IDM0O1xuICAgIGNvbnN0IGRyYXcgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGcuZmlsbFN0eWxlKGhvdmVyID8gMHgxZTNhNWYgOiAweDBmMjIzZCwgMC45NSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgNyk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIGhvdmVyID8gMHhmZGUwNDcgOiAweDM4YmRmOCwgMC44NSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA3KTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmMWY1ZjknXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGMuYWRkKFtnLCB0eHRdKTtcbiAgICBjLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLXcgLyAyLCAtaCAvIDIsIHcsIGgpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIGMub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhdyh0cnVlKSk7XG4gICAgYy5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXcoZmFsc2UpKTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5tb2RhbE9wZW4gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUmh1VmlzdWFsKGlkOiBzdHJpbmcsIGxhYmVsVGV4dDogc3RyaW5nKTogUmh1VmlzdWFsIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIGNvbnN0IGhhbG8gPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjYsIDB4ZjU5ZTBiLCAwLjI4KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmh1X3BlbGxldCcpLnNldERpc3BsYXlTaXplKDQ0LCA0NCk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjYsIGxhYmVsVGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxNTI4Y2MnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDEgfVxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb250YWluZXIuYWRkKFtoYWxvLCBzcHJpdGUsIGxhYmVsXSk7XG5cbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLkNpcmNsZSgwLCAwLCAyOCksIFBoYXNlci5HZW9tLkNpcmNsZS5Db250YWlucyk7XG4gICAgdGhpcy5pbnB1dC5zZXREcmFnZ2FibGUoY29udGFpbmVyKTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ubW9kYWxPcGVuKSByZXR1cm47XG4gICAgICB0aGlzLnNlbGVjdGVkUmh1SWQgPSB0aGlzLnNlbGVjdGVkUmh1SWQgPT09IGlkID8gbnVsbCA6IGlkO1xuICAgIH0pO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGlkLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgc3ByaXRlLFxuICAgICAgaGFsbyxcbiAgICAgIGxhYmVsLFxuICAgICAgZHJhZ2dpbmc6IGZhbHNlXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSGVhdG1hcExlZ2VuZCgpOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBnLmZpbGxTdHlsZSgweDA5MTEyMCwgMC45NCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLTE1NiwgLTE1LCAzMTIsIDMwLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC42NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTU2LCAtMTUsIDMxMiwgMzAsIDgpO1xuXG4gICAgLy8gTWluaSBncmFkaWVudCBzd2F0Y2hcbiAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMSk7XG4gICAgZy5maWxsUmVjdCgtMTQyLCAtNSwgNDIsIDEwKTtcbiAgICBnLmZpbGxTdHlsZSgweDM0ZDM5OSwgMSk7XG4gICAgZy5maWxsUmVjdCgtMTAwLCAtNSwgNTIsIDEwKTtcbiAgICBnLmZpbGxTdHlsZSgweGY4NzE3MSwgMSk7XG4gICAgZy5maWxsUmVjdCgtNDgsIC01LCA0MiwgMTApO1xuXG4gICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDIsIDAsICdDT0xEIHwgMTBcdTIwMTMyNVx1MDBCMEMgfCBIT1QnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCdcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgYy5hZGQoW2csIGxibF0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSaHVEcm9wKHJodUlkOiBzdHJpbmcsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHRhcmdldEJheTogQmF5SWQgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEJBWV9JRFMpIHtcbiAgICAgIGNvbnN0IGJ2ID0gdGhpcy5iYXlWaXN1YWxzW2lkXTtcbiAgICAgIGlmIChidi53b3JsZFJlY3QuY29udGFpbnMoeCwgeSkpIHtcbiAgICAgICAgdGFyZ2V0QmF5ID0gaWQ7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0YXJnZXRCYXkgPT09IG51bGwgJiYgIXRoaXMuZG9ja1dvcmxkUmVjdC5jb250YWlucyh4LCB5KSkge1xuICAgICAgLy8gU25hcCB0byBuZWFyZXN0IGJheSBpZiB3aXRoaW4gZ2VuZXJvdXMgcHJveGltaXR5XG4gICAgICBsZXQgYmVzdERpc3QgPSAxMTA7XG4gICAgICBmb3IgKGNvbnN0IGlkIG9mIEJBWV9JRFMpIHtcbiAgICAgICAgY29uc3QgYnYgPSB0aGlzLmJheVZpc3VhbHNbaWRdO1xuICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCBidi53b3JsZFJlY3QuY2VudGVyWCwgYnYud29ybGRSZWN0LmNlbnRlclkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIHRhcmdldEJheSA9IGlkO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgY2hhbmdlZCA9IHRoaXMuc2ltLm1vdmVSaHUocmh1SWQsIHRhcmdldEJheSk7XG4gICAgaWYgKGNoYW5nZWQpIHtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheSgncmh1X3NuYXAnLCAwLjkpO1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyh4LCB5LCAweGZiYmYyNCwgMTIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXkoJ3VpJywgMC40NSk7XG4gICAgfVxuICAgIHRoaXMuc2VsZWN0ZWRSaHVJZCA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gMS4gQmFja2dyb3VuZCBjb3ZlclxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuZWNsaXBzZVRpbnQuc2V0U2l6ZSh3LCBoKTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB3IDwgaCAqIDEuMDg7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzUG9ydHJhaXQgPyAyMDYgOiA5NjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaXNQb3J0cmFpdCA/IDE1NiA6IDg2O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIyMCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICBjb25zdCBjZW50ZXJZID0gdG9wU2FmZSArIGF2YWlsSCAvIDI7XG5cbiAgICAvLyAyLiBIdWxsIHNjaGVtYXRpYyBiYWNrZHJvcCBiZWhpbmQgYmF5c1xuICAgIGNvbnN0IGh1bGxTaXplID0gaXNQb3J0cmFpdCA/IE1hdGgubWluKHcgKiAwLjkyLCBhdmFpbEggKiAwLjY4KSA6IE1hdGgubWluKHcgKiAwLjYyLCBhdmFpbEggKiAwLjk2KTtcbiAgICB0aGlzLmh1bGxJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgY2VudGVyWSAtIChpc1BvcnRyYWl0ID8gMTQgOiAxOCkpLnNldERpc3BsYXlTaXplKGh1bGxTaXplLCBodWxsU2l6ZSk7XG5cbiAgICAvLyAzLiBMYXlvdXQgdGhlIDMgQmF5IFNjaGVtYXRpY3NcbiAgICBpZiAoIWlzUG9ydHJhaXQpIHtcbiAgICAgIGNvbnN0IGdhcCA9IE1hdGgubWluKDE4LCB3ICogMC4wMTgpO1xuICAgICAgY29uc3QgYmF5VyA9IE1hdGgubWluKDI1NSwgTWF0aC5tYXgoMTg1LCAodyAtIDQ4IC0gZ2FwICogMikgLyAzKSk7XG4gICAgICBjb25zdCBiYXlIID0gTWF0aC5taW4oMjM4LCBNYXRoLm1heCgxODIsIGF2YWlsSCAtIDg2KSk7XG4gICAgICBjb25zdCB0b3RhbFcgPSBiYXlXICogMyArIGdhcCAqIDI7XG4gICAgICBjb25zdCBzdGFydFggPSAodyAtIHRvdGFsVykgLyAyICsgYmF5VyAvIDI7XG4gICAgICBjb25zdCBiYXlZID0gY2VudGVyWSAtIDI2O1xuXG4gICAgICBCQVlfSURTLmZvckVhY2goKGlkLCBpZHgpID0+IHtcbiAgICAgICAgdGhpcy5sYXlvdXRCYXkodGhpcy5iYXlWaXN1YWxzW2lkXSwgc3RhcnRYICsgaWR4ICogKGJheVcgKyBnYXApLCBiYXlZLCBiYXlXLCBiYXlILCBmYWxzZSk7XG4gICAgICB9KTtcblxuICAgICAgLy8gUlRHIERvY2sgYmVsb3cgdGhlIDMgYmF5c1xuICAgICAgY29uc3QgZG9ja1cgPSBNYXRoLm1pbig0MjAsIHRvdGFsVyk7XG4gICAgICBjb25zdCBkb2NrSCA9IDY2O1xuICAgICAgY29uc3QgZG9ja1kgPSBiYXlZICsgYmF5SCAvIDIgKyA0NDtcbiAgICAgIHRoaXMubGF5b3V0RG9jayh3IC8gMiwgZG9ja1ksIGRvY2tXLCBkb2NrSCk7XG4gICAgICB0aGlzLmhlYXRtYXBMZWdlbmQuc2V0UG9zaXRpb24odyAvIDIsIHRvcFNhZmUgKyAxNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFBvcnRyYWl0IHBob25lOiBjbGVhbiB2ZXJ0aWNhbCBzdGFjayBvZiAzIHdpZGUgYmF5cyArIGRvY2sgYXQgYm90dG9tXG4gICAgICBjb25zdCBiYXlXID0gTWF0aC5taW4oMzU4LCB3IC0gMjQpO1xuICAgICAgY29uc3QgZG9ja0ggPSA2MjtcbiAgICAgIGNvbnN0IGdhcCA9IDg7XG4gICAgICBjb25zdCBiYXlIID0gTWF0aC5taW4oMTQ4LCBNYXRoLm1heCgxMTYsIChhdmFpbEggLSBkb2NrSCAtIGdhcCAqIDMgLSAxMikgLyAzKSk7XG4gICAgICBjb25zdCBzdGFydFkgPSB0b3BTYWZlICsgMTAgKyBiYXlIIC8gMjtcblxuICAgICAgQkFZX0lEUy5mb3JFYWNoKChpZCwgaWR4KSA9PiB7XG4gICAgICAgIHRoaXMubGF5b3V0QmF5KHRoaXMuYmF5VmlzdWFsc1tpZF0sIHcgLyAyLCBzdGFydFkgKyBpZHggKiAoYmF5SCArIGdhcCksIGJheVcsIGJheUgsIHRydWUpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGRvY2tZID0gc3RhcnRZICsgMyAqIChiYXlIICsgZ2FwKSAtIGJheUggLyAyICsgZG9ja0ggLyAyICsgMjtcbiAgICAgIHRoaXMubGF5b3V0RG9jayh3IC8gMiwgZG9ja1ksIGJheVcsIGRvY2tIKTtcbiAgICAgIHRoaXMuaGVhdG1hcExlZ2VuZC5zZXRQb3NpdGlvbih3IC8gMiwgdG9wU2FmZSAtIDQpO1xuICAgIH1cblxuICAgIC8vIDQuIFBsYW5ldHNcbiAgICBjb25zdCBwU2NhbGUgPSBNYXRoLm1pbih3LCBoKSAqIDAuMDAwNTU7XG4gICAgdGhpcy5wbGFuZXRKdXBpdGVyLnNldFNjYWxlKE1hdGgubWF4KDAuMzIsIHBTY2FsZSkpO1xuICAgIHRoaXMucGxhbmV0UGx1dG8uc2V0U2NhbGUoTWF0aC5tYXgoMC4yOCwgcFNjYWxlKSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEJheShcbiAgICBidjogQmF5VmlzdWFsLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgYnYud2lkdGggPSB3O1xuICAgIGJ2LmhlaWdodCA9IGg7XG4gICAgYnYucm9vdC5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgIGJ2LndvcmxkUmVjdC5zZXRUbyhjeCAtIHcgLyAyLCBjeSAtIGggLyAyLCB3LCBoKTtcblxuICAgIC8vIFBhbmVsIGJhY2tncm91bmQgJiBnb2xkLWZvaWwgY29ybmVyIGJyYWNrZXRzXG4gICAgYnYuYmdQYW5lbC5jbGVhcigpO1xuICAgIGJ2LmJnUGFuZWwuZmlsbFN0eWxlKDB4MGExNDI2LCAwLjg4KTtcbiAgICBidi5iZ1BhbmVsLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuICAgIGJ2LmJnUGFuZWwubGluZVN0eWxlKDIsIDB4ZWFiMzA4LCAwLjcyKTtcbiAgICBidi5iZ1BhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMik7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBjbGljayB0YXJnZXQgZm9yIHRhcC10by1wbGFjZSBzZWxlY3RlZCBSSFVcbiAgICBidi5yb290LnJlbW92ZUludGVyYWN0aXZlKCk7XG4gICAgYnYucm9vdC5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC13IC8gMiwgLWggLyAyLCB3LCBoKSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBidi5yb290Lm9mZigncG9pbnRlcmRvd24nKTtcbiAgICBidi5yb290Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkUmh1SWQgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLm1vZGFsT3Blbikge1xuICAgICAgICBjb25zdCBtb3ZlZCA9IHRoaXMuc2ltLm1vdmVSaHUodGhpcy5zZWxlY3RlZFJodUlkLCBidi5pZCk7XG4gICAgICAgIGlmIChtb3ZlZCkge1xuICAgICAgICAgIHRoaXMuc291bmRNZ3IucGxheSgncmh1X3NuYXAnLCAwLjkpO1xuICAgICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXMoY3gsIGN5LCAweGZiYmYyNCwgMTIpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRSaHVJZCA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBwYWRYID0gMTI7XG4gICAgY29uc3QgdG9wWSA9IC1oIC8gMiArIDE2O1xuXG4gICAgYnYudGl0bGVUZXh0LnNldFBvc2l0aW9uKC13IC8gMiArIHBhZFgsIHRvcFkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMyA6IDE0KTtcbiAgICBidi50ZW1wVGV4dC5zZXRQb3NpdGlvbih3IC8gMiAtIHBhZFgsIHRvcFkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxNiA6IDE4KTtcbiAgICBidi5zdGF0dXNUZXh0LnNldFBvc2l0aW9uKC13IC8gMiArIHBhZFgsIHRvcFkgKyAxNSk7XG5cbiAgICBpZiAoIWNvbXBhY3QpIHtcbiAgICAgIGJ2LmxvdXZlclBjdFRleHQuc2V0UG9zaXRpb24oMCwgLWggLyAyICsgNTYpO1xuICAgICAgYnYuYnRuQ2xvc2Uuc2V0UG9zaXRpb24oLTQ0LCBoIC8gMiAtIDI0KS5zZXRTY2FsZSgxKTtcbiAgICAgIGJ2LmJ0bk9wZW4uc2V0UG9zaXRpb24oNDQsIGggLyAyIC0gMjQpLnNldFNjYWxlKDEpO1xuICAgICAgYnYucmh1U2xvdENlbnRlciA9IHsgeDogdyAvIDIgLSA0NCwgeTogMTIgfTtcbiAgICAgIGJ2LmZhdWx0QmFkZ2Uuc2V0UG9zaXRpb24oMCwgLTEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYnYubG91dmVyUGN0VGV4dC5zZXRQb3NpdGlvbigtdyAvIDIgKyA3NCwgLTEyKTtcbiAgICAgIGJ2LmJ0bkNsb3NlLnNldFBvc2l0aW9uKC13IC8gMiArIDQ2LCBoIC8gMiAtIDE5KS5zZXRTY2FsZSgwLjg0KTtcbiAgICAgIGJ2LmJ0bk9wZW4uc2V0UG9zaXRpb24oLXcgLyAyICsgMTI0LCBoIC8gMiAtIDE5KS5zZXRTY2FsZSgwLjg0KTtcbiAgICAgIGJ2LnJodVNsb3RDZW50ZXIgPSB7IHg6IHcgLyAyIC0gNDgsIHk6IDEyIH07XG4gICAgICBidi5mYXVsdEJhZGdlLnNldFBvc2l0aW9uKDAsIDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0RG9jayhjeDogbnVtYmVyLCBjeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgIHRoaXMuZG9ja1dvcmxkUmVjdC5zZXRUbyhjeCAtIHcgLyAyLCBjeSAtIGggLyAyLCB3LCBoKTtcblxuICAgIHRoaXMuZG9ja0JnLmNsZWFyKCk7XG4gICAgdGhpcy5kb2NrQmcuZmlsbFN0eWxlKDB4MGIxNjJjLCAwLjkpO1xuICAgIHRoaXMuZG9ja0JnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIHRoaXMuZG9ja0JnLmxpbmVTdHlsZSgxLjUsIDB4ZjU5ZTBiLCAwLjU1KTtcbiAgICB0aGlzLmRvY2tCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuXG4gICAgdGhpcy5kb2NrTGFiZWwuc2V0UG9zaXRpb24oMCwgLWggLyAyICsgMTEpO1xuXG4gICAgdGhpcy5kb2NrU2xvdFdvcmxkUG9zaXRpb25zID0gW1xuICAgICAgeyB4OiBjeCAtIDcyLCB5OiBjeSArIDMgfSxcbiAgICAgIHsgeDogY3gsIHk6IGN5ICsgMyB9LFxuICAgICAgeyB4OiBjeCArIDcyLCB5OiBjeSArIDMgfVxuICAgIF07XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFydGljbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMjUgKyBNYXRoLnJhbmRvbSgpICogNjU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMi41XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLmNsb2NrICs9IGR0O1xuXG4gICAgLy8gU3RlcCBzaW11bGF0aW9uXG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBUd2lua2xpbmcgc3RhcnNcbiAgICB0aGlzLnN0YXJHcmFwaGljcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuMjUgKyAwLjYgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5jbG9jayAqIHMuc3BlZWQgKyBzLnBoYXNlKSk7XG4gICAgICB0aGlzLnN0YXJHcmFwaGljcy5maWxsU3R5bGUoMHhlMmU4ZjAsIGFscGhhKTtcbiAgICAgIHRoaXMuc3RhckdyYXBoaWNzLmZpbGxDaXJjbGUocy54ICogdywgcy55ICogaCwgcy5yKTtcbiAgICB9XG5cbiAgICAvLyAyLiBFbmNvdW50ZXIgcGxhbmV0IHZpc3VhbHMgJiBlY2xpcHNlIGRpbW1pbmdcbiAgICBjb25zdCBwaGFzZUlkID0gdGhpcy5zaW0uY3VycmVudFBoYXNlLmlkO1xuICAgIGNvbnN0IHByb2cgPSB0aGlzLnNpbS5waGFzZVByb2dyZXNzO1xuICAgIGlmIChwaGFzZUlkID09PSAnanVwaXRlcicpIHtcbiAgICAgIHRoaXMucGxhbmV0SnVwaXRlci5zZXRBbHBoYSgwLjc1KS5zZXRQb3NpdGlvbih3ICogKDAuODUgLSBwcm9nICogMC4zNSksIGggKiAwLjM0KTtcbiAgICAgIHRoaXMucGxhbmV0UGx1dG8uc2V0QWxwaGEoMCk7XG4gICAgfSBlbHNlIGlmIChwaGFzZUlkID09PSAncGx1dG8nKSB7XG4gICAgICB0aGlzLnBsYW5ldFBsdXRvLnNldEFscGhhKDAuODUpLnNldFBvc2l0aW9uKHcgKiAoMC44NCAtIHByb2cgKiAwLjMyKSwgaCAqIDAuMzIpO1xuICAgICAgdGhpcy5wbGFuZXRKdXBpdGVyLnNldEFscGhhKDApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYW5ldEp1cGl0ZXIuc2V0QWxwaGEocGhhc2VJZCA9PT0gJ2hpYmVybmF0aW9uJyA/IE1hdGgubWF4KDAsIDAuNCAtIHByb2cpIDogMCk7XG4gICAgICB0aGlzLnBsYW5ldFBsdXRvLnNldEFscGhhKHBoYXNlSWQgPT09ICdoaWJlcm5hdGlvbicgPyBNYXRoLm1heCgwLCAocHJvZyAtIDAuNjUpICogMS40KSA6IDApO1xuICAgIH1cblxuICAgIGNvbnN0IGlzRWNsaXBzZSA9IHRoaXMuc2ltLmFjdGl2ZUV2ZW50Py50YWcgPT09ICdTT0xBUiBFQ0xJUFNFJztcbiAgICB0aGlzLmVjbGlwc2VUaW50LnNldEZpbGxTdHlsZSgweDAyMDYxNywgaXNFY2xpcHNlID8gMC4zOCA6IDApO1xuXG4gICAgLy8gMy4gU3VidGxlIGh1bGwgZmxvYXQgJiBnbG93aW5nIFJURyB3YXN0ZS1oZWF0IGNvbmR1aXRzXG4gICAgdGhpcy5jb25kdWl0R3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCBodWxsWCA9IHRoaXMuaHVsbEltYWdlLng7XG4gICAgY29uc3QgaHVsbFkgPSB0aGlzLmh1bGxJbWFnZS55O1xuICAgIGNvbnN0IHB1bHNlID0gMC40NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmNsb2NrICogMy41KTtcbiAgICB0aGlzLmNvbmR1aXRHcmFwaGljcy5saW5lU3R5bGUoMywgMHhmNTllMGIsIHB1bHNlKTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEJBWV9JRFMpIHtcbiAgICAgIGNvbnN0IGJ2ID0gdGhpcy5iYXlWaXN1YWxzW2lkXTtcbiAgICAgIHRoaXMuY29uZHVpdEdyYXBoaWNzLmxpbmVCZXR3ZWVuKGh1bGxYIC0gMTEwLCBodWxsWSwgYnYucm9vdC54LCBidi5yb290LnkpO1xuICAgIH1cblxuICAgIC8vIDQuIFVwZGF0ZSBlYWNoIHNwYWNlY3JhZnQgYmF5IHNjaGVtYXRpY1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB3IDwgaCAqIDEuMDg7XG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfSURTKSB7XG4gICAgICB0aGlzLnJlbmRlckJheVZpc3VhbCh0aGlzLmJheVZpc3VhbHNbaWRdLCBpc1BvcnRyYWl0LCBkdCk7XG4gICAgfVxuXG4gICAgLy8gNS4gVXBkYXRlIFJIVSBwb3NpdGlvbnMgJiB3YXJtIGhhbG9zXG4gICAgdGhpcy51cGRhdGVSaHVzKCk7XG5cbiAgICAvLyA2LiBVcGRhdGUgJiBkcmF3IHRoZXJtYWwgcGFydGljbGVzXG4gICAgdGhpcy5wYXJ0aWNsZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHRoaXMucGFydGljbGVHcmFwaGljcy5maWxsU3R5bGUocC5jb2xvciwgYSAqIDAuODUpO1xuICAgICAgdGhpcy5wYXJ0aWNsZUdyYXBoaWNzLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSk7XG4gICAgfVxuXG4gICAgLy8gNy4gSGVhdG1hcCBsZWdlbmQgdmlzaWJpbGl0eVxuICAgIHRoaXMuaGVhdG1hcExlZ2VuZC5zZXRWaXNpYmxlKHRoaXMuc2ltLmhlYXRtYXBFbmFibGVkICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmF5VmlzdWFsKGJ2OiBCYXlWaXN1YWwsIGNvbXBhY3Q6IGJvb2xlYW4sIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiYXkgPSB0aGlzLnNpbS5iYXlzW2J2LmlkXTtcbiAgICBjb25zdCB0ID0gYmF5LmRpc3BsYXllZFRlbXA7XG4gICAgY29uc3QgdHJ1ZVQgPSBiYXkudGVtcDtcblxuICAgIGNvbnN0IGlzT3B0aW1hbCA9IHRydWVUID49IE9QVElNQUxfTUlOX1RFTVAgJiYgdHJ1ZVQgPD0gT1BUSU1BTF9NQVhfVEVNUDtcbiAgICBjb25zdCBpc0NvbGQgPSB0cnVlVCA8IE9QVElNQUxfTUlOX1RFTVA7XG4gICAgY29uc3QgaXNIb3QgPSB0cnVlVCA+IE9QVElNQUxfTUFYX1RFTVA7XG5cbiAgICBjb25zdCB0ZW1wQ29sb3JIZXggPSBpc09wdGltYWwgPyAnIzM0ZDM5OScgOiBpc0NvbGQgPyAnIzM4YmRmOCcgOiAnI2Y4NzE3MSc7XG4gICAgY29uc3QgdGVtcENvbG9ySW50ID0gaXNPcHRpbWFsID8gMHgzNGQzOTkgOiBpc0NvbGQgPyAweDM4YmRmOCA6IDB4Zjg3MTcxO1xuXG4gICAgYnYudGVtcFRleHQuc2V0VGV4dChgJHt0LnRvRml4ZWQoMSl9XHUwMEIwQ2ApLnNldENvbG9yKHRlbXBDb2xvckhleCk7XG5cbiAgICBpZiAoYmF5LmZhdWx0ICYmICFiYXkuZmF1bHQucmVzb2x2ZWQpIHtcbiAgICAgIGJ2LnN0YXR1c1RleHQuc2V0VGV4dChiYXkuZmF1bHQudHlwZSA9PT0gJ2phbW1lZF9sb3V2ZXInID8gJ0xPVVZFUiBKQU1NRUQhJyA6ICdTRU5TT1IgRFJJRlQhJykuc2V0Q29sb3IoJyNmYmJmMjQnKTtcbiAgICB9IGVsc2UgaWYgKGJheS5ib29zdFRpbWVyID4gMCkge1xuICAgICAgYnYuc3RhdHVzVGV4dC5zZXRUZXh0KGBcdTI2QTEgQk9PU1QgJHtiYXkuYm9vc3RUaW1lci50b0ZpeGVkKDEpfXNgKS5zZXRDb2xvcignI2ZkZTA0NycpO1xuICAgIH0gZWxzZSBpZiAoaXNPcHRpbWFsKSB7XG4gICAgICBidi5zdGF0dXNUZXh0LnNldFRleHQoJ09QVElNQUwgKDEwXHUyMDEzMjVcdTAwQjBDKScpLnNldENvbG9yKCcjMzRkMzk5Jyk7XG4gICAgfSBlbHNlIGlmIChpc0NvbGQpIHtcbiAgICAgIGJ2LnN0YXR1c1RleHQuc2V0VGV4dCgnVE9PIENPTEQgXHUyMDE0IENMT1NFL0hFQVQnKS5zZXRDb2xvcignIzM4YmRmOCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBidi5zdGF0dXNUZXh0LnNldFRleHQoJ09WRVJIRUFUSU5HIFx1MjAxNCBPUEVOIScpLnNldENvbG9yKCcjZjg3MTcxJyk7XG4gICAgfVxuXG4gICAgYnYubG91dmVyUGN0VGV4dC5zZXRUZXh0KGBMT1VWRVIgJHtNYXRoLnJvdW5kKChiYXkubG91dmVyU3RlcCAvIDQpICogMTAwKX0lYCk7XG5cbiAgICAvLyBCb29zdCBnbG93IHJpbmdcbiAgICBidi5ib29zdEdsb3cuY2xlYXIoKTtcbiAgICBpZiAoYmF5LmJvb3N0VGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBhID0gMC4yMiArIDAuMTYgKiBNYXRoLnNpbih0aGlzLmNsb2NrICogMTApO1xuICAgICAgYnYuYm9vc3RHbG93LmxpbmVTdHlsZSg0LCAweGZiYmYyNCwgYSArIDAuNCk7XG4gICAgICBidi5ib29zdEdsb3cuc3Ryb2tlUm91bmRlZFJlY3QoLWJ2LndpZHRoIC8gMiAtIDIsIC1idi5oZWlnaHQgLyAyIC0gMiwgYnYud2lkdGggKyA0LCBidi5oZWlnaHQgKyA0LCAxMyk7XG4gICAgfVxuXG4gICAgLy8gVGhlcm1vbWV0ZXIgYmFyIHdpdGggMTBcdTIwMTMyNVx1MDBCMEMgc2FmZSB6b25lIGJyYWNrZXRcbiAgICBidi50aGVybW9tZXRlckdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGJhclcgPSBidi53aWR0aCAtIDI0O1xuICAgIGNvbnN0IGJhclggPSAtYnYud2lkdGggLyAyICsgMTI7XG4gICAgY29uc3QgYmFyWSA9IC1idi5oZWlnaHQgLyAyICsgMzc7XG4gICAgY29uc3QgYmFySCA9IDg7XG4gICAgYnYudGhlcm1vbWV0ZXJHZnguZmlsbFN0eWxlKDB4MWUyOTNiLCAxKTtcbiAgICBidi50aGVybW9tZXRlckdmeC5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNCk7XG5cbiAgICAvLyBTYWZlIHpvbmUgYmFuZCAobWFwcGVkIGZyb20gLTEwXHUwMEIwQyB0byArNDVcdTAwQjBDKVxuICAgIGNvbnN0IG1hcFQgPSAodmFsOiBudW1iZXIpID0+IFBoYXNlci5NYXRoLkNsYW1wKCh2YWwgLSAtMTApIC8gNTUsIDAsIDEpO1xuICAgIGNvbnN0IHNhZmVYMCA9IGJhclggKyBtYXBUKE9QVElNQUxfTUlOX1RFTVApICogYmFyVztcbiAgICBjb25zdCBzYWZlWDEgPSBiYXJYICsgbWFwVChPUFRJTUFMX01BWF9URU1QKSAqIGJhclc7XG4gICAgYnYudGhlcm1vbWV0ZXJHZnguZmlsbFN0eWxlKDB4MzRkMzk5LCAwLjM1KTtcbiAgICBidi50aGVybW9tZXRlckdmeC5maWxsUmVjdChzYWZlWDAsIGJhclkgLSAyLCBzYWZlWDEgLSBzYWZlWDAsIGJhckggKyA0KTtcblxuICAgIC8vIEZpbGwgdG8gY3VycmVudCB0ZW1wXG4gICAgY29uc3QgY3VyWCA9IGJhclggKyBtYXBUKHQpICogYmFyVztcbiAgICBidi50aGVybW9tZXRlckdmeC5maWxsU3R5bGUodGVtcENvbG9ySW50LCAwLjk1KTtcbiAgICBidi50aGVybW9tZXRlckdmeC5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgTWF0aC5tYXgoNCwgY3VyWCAtIGJhclgpLCBiYXJILCA0KTtcblxuICAgIC8vIE1vdG9yaXplZCBWZW5ldGlhbi1CbGluZCBMb3V2ZXIgQXNzZW1ibHlcbiAgICBidi5sb3V2ZXJHcmFwaGljcy5jbGVhcigpO1xuICAgIGNvbnN0IGx4ID0gY29tcGFjdCA/IC1idi53aWR0aCAvIDIgKyAxNCA6IC1idi53aWR0aCAvIDIgKyAxNDtcbiAgICBjb25zdCBseSA9IGNvbXBhY3QgPyAtMiA6IC0zMDtcbiAgICBjb25zdCBsdyA9IGNvbXBhY3QgPyAxMjAgOiBidi53aWR0aCAtIDEwMjtcbiAgICBjb25zdCBsaCA9IGNvbXBhY3QgPyAyOCA6IDgyO1xuXG4gICAgLy8gRGFyayByYWRpYXRvciBiYWNraW5nIGNhdml0eSBiZWhpbmQgYmxhZGVzXG4gICAgYnYubG91dmVyR3JhcGhpY3MuZmlsbFN0eWxlKDB4MDIwNjE3LCAwLjk1KTtcbiAgICBidi5sb3V2ZXJHcmFwaGljcy5maWxsUm91bmRlZFJlY3QobHgsIGx5LCBsdywgbGgsIDYpO1xuICAgIC8vIFdhcm0gaW5mcmFyZWQgZ2xvdyB2aXNpYmxlIHRocm91Z2ggb3BlbiBsb3V2ZXJzXG4gICAgaWYgKGJheS5sb3V2ZXJBbmdsZSA+IDAuMDUpIHtcbiAgICAgIGJ2LmxvdXZlckdyYXBoaWNzLmZpbGxTdHlsZShpc0hvdCA/IDB4Zjg3MTcxIDogMHgzOGJkZjgsIGJheS5sb3V2ZXJBbmdsZSAqIDAuMjUpO1xuICAgICAgYnYubG91dmVyR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KGx4ICsgMiwgbHkgKyAyLCBsdyAtIDQsIGxoIC0gNCwgNCk7XG4gICAgfVxuXG4gICAgY29uc3QgYmxhZGVDb3VudCA9IGNvbXBhY3QgPyA0IDogNjtcbiAgICBjb25zdCBzbG90SCA9IGxoIC8gYmxhZGVDb3VudDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJsYWRlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYnkgPSBseSArIGkgKiBzbG90SCArIHNsb3RIIC8gMjtcbiAgICAgIC8vIEJsYWRlIHRoaWNrbmVzcyBzaHJpbmtzIGFzIGxvdXZlciBvcGVucyAodGlsdGluZyBlZGdlLW9uIHRvIHNwYWNlISlcbiAgICAgIGNvbnN0IGJsYWRlSCA9IE1hdGgubWF4KDIuMiwgKHNsb3RIIC0gMi41KSAqICgxIC0gYmF5LmxvdXZlckFuZ2xlICogMC44MikpO1xuICAgICAgYnYubG91dmVyR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZDRhZjM3LCAwLjkyKTtcbiAgICAgIGJ2LmxvdXZlckdyYXBoaWNzLmZpbGxSZWN0KGx4ICsgNCwgYnkgLSBibGFkZUggLyAyLCBsdyAtIDgsIGJsYWRlSCk7XG4gICAgICBidi5sb3V2ZXJHcmFwaGljcy5maWxsU3R5bGUoMHhmZWYwOGEsIDAuNDUpO1xuICAgICAgYnYubG91dmVyR3JhcGhpY3MuZmlsbFJlY3QobHggKyA0LCBieSAtIGJsYWRlSCAvIDIsIGx3IC0gOCwgTWF0aC5tYXgoMSwgYmxhZGVIICogMC4yNSkpO1xuICAgIH1cbiAgICBidi5sb3V2ZXJHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweDk0YTNiOCwgMC43KTtcbiAgICBidi5sb3V2ZXJHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdChseCwgbHksIGx3LCBsaCwgNik7XG5cbiAgICAvLyBFbWl0IGluZnJhcmVkIGhlYXQtdmVudCBwYXJ0aWNsZXMgd2hlbiBsb3V2ZXIgaXMgb3BlbiBhbmQgYmF5IGlzIHdhcm1cbiAgICBpZiAodGhpcy5zaW0uaXNSdW5uaW5nICYmIGJheS5sb3V2ZXJBbmdsZSA+IDAuMjUgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogYmF5LmxvdXZlckFuZ2xlICogNS41KSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogYnYucm9vdC54ICsgbHggKyBNYXRoLnJhbmRvbSgpICogbHcsXG4gICAgICAgIHk6IGJ2LnJvb3QueSArIGx5ICsgTWF0aC5yYW5kb20oKSAqIGxoLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgsXG4gICAgICAgIHZ5OiAtMTYgLSBNYXRoLnJhbmRvbSgpICogMjQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNyxcbiAgICAgICAgY29sb3I6IGlzSG90ID8gMHhmODcxNzEgOiAweDM4YmRmOCxcbiAgICAgICAgc2l6ZTogMi4yXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBSSFUgRHJvcCBTbG90IHZpc3VhbFxuICAgIGJ2LnJodVpvbmUuY2xlYXIoKTtcbiAgICBjb25zdCByeCA9IGJ2LnJodVNsb3RDZW50ZXIueDtcbiAgICBjb25zdCByeSA9IGJ2LnJodVNsb3RDZW50ZXIueTtcbiAgICBjb25zdCBoaWdobGlnaHREcm9wID0gdGhpcy5zZWxlY3RlZFJodUlkICE9PSBudWxsO1xuICAgIGJ2LnJodVpvbmUuZmlsbFN0eWxlKDB4MGYxZTM2LCAwLjg1KTtcbiAgICBidi5yaHVab25lLmZpbGxDaXJjbGUocngsIHJ5LCAyOCk7XG4gICAgYnYucmh1Wm9uZS5saW5lU3R5bGUoaGlnaGxpZ2h0RHJvcCA/IDIuNSA6IDEuNSwgaGlnaGxpZ2h0RHJvcCA/IDB4ZmRlMDQ3IDogMHhmNTllMGIsIGhpZ2hsaWdodERyb3AgPyAxIDogMC41NSk7XG4gICAgYnYucmh1Wm9uZS5zdHJva2VDaXJjbGUocngsIHJ5LCAyOCk7XG5cbiAgICAvLyBUaGVybWFsIEhlYXRtYXAgT3ZlcmxheSAodG9nZ2xlYWJsZSBmYWxzZS1jb2xvciB2aWV3KVxuICAgIGJ2LmhlYXRtYXBPdmVybGF5LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2ltLmhlYXRtYXBFbmFibGVkKSB7XG4gICAgICBjb25zdCBoZWF0QWxwaGEgPSAwLjI4O1xuICAgICAgYnYuaGVhdG1hcE92ZXJsYXkuZmlsbFN0eWxlKHRlbXBDb2xvckludCwgaGVhdEFscGhhKTtcbiAgICAgIGJ2LmhlYXRtYXBPdmVybGF5LmZpbGxSb3VuZGVkUmVjdCgtYnYud2lkdGggLyAyICsgMiwgLWJ2LmhlaWdodCAvIDIgKyAyLCBidi53aWR0aCAtIDQsIGJ2LmhlaWdodCAtIDQsIDExKTtcbiAgICAgIC8vIElzb3RoZXJtIHNjaGVtYXRpYyBjb250b3VyIHJpbmdzXG4gICAgICBidi5oZWF0bWFwT3ZlcmxheS5saW5lU3R5bGUoMS4yLCB0ZW1wQ29sb3JJbnQsIDAuNzUpO1xuICAgICAgYnYuaGVhdG1hcE92ZXJsYXkuc3Ryb2tlUm91bmRlZFJlY3QoLWJ2LndpZHRoIC8gMiArIDgsIC1idi5oZWlnaHQgLyAyICsgOCwgYnYud2lkdGggLSAxNiwgYnYuaGVpZ2h0IC0gMTYsIDgpO1xuICAgICAgYnYuaGVhdG1hcE92ZXJsYXkuc3Ryb2tlQ2lyY2xlKHJ4LCByeSwgMzQpO1xuICAgIH1cblxuICAgIC8vIEZhdWx0IEJhZGdlIHZpc2liaWxpdHkgJiBwdWxzZVxuICAgIGNvbnN0IGhhc0ZhdWx0ID0gYmF5LmZhdWx0ICE9PSBudWxsICYmICFiYXkuZmF1bHQucmVzb2x2ZWQ7XG4gICAgYnYuZmF1bHRCYWRnZS5zZXRWaXNpYmxlKGhhc0ZhdWx0KTtcbiAgICBpZiAoaGFzRmF1bHQpIHtcbiAgICAgIGJ2LmZhdWx0QmFkZ2Uuc2V0U2NhbGUoMSArIDAuMDUgKiBNYXRoLnNpbih0aGlzLmNsb2NrICogOCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmh1cygpOiB2b2lkIHtcbiAgICBjb25zdCBiYXlTbG90T2Zmc2V0czogUmVjb3JkPEJheUlkLCBudW1iZXI+ID0geyBjb21wdXRlcjogMCwgc2NpZW5jZTogMCwgY29tbXM6IDAgfTtcbiAgICBsZXQgZG9ja0lkeCA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHJ2IG9mIHRoaXMucmh1VmlzdWFscykge1xuICAgICAgY29uc3QgbW9kZWwgPSB0aGlzLnNpbS5yaHVzLmZpbmQoKHIpID0+IHIuaWQgPT09IHJ2LmlkKTtcbiAgICAgIGlmICghbW9kZWwpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBIYWxvIGdsb3cgcHVsc2VcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkUmh1SWQgPT09IHJ2LmlkO1xuICAgICAgcnYuaGFsby5zZXRGaWxsU3R5bGUoaXNTZWxlY3RlZCA/IDB4ZmRlMDQ3IDogMHhmNTllMGIsIGlzU2VsZWN0ZWQgPyAwLjU1IDogMC4yNiArIDAuMSAqIE1hdGguc2luKHRoaXMuY2xvY2sgKiA0KSk7XG4gICAgICBydi5oYWxvLnNldFJhZGl1cyhpc1NlbGVjdGVkID8gMzAgOiAyNSk7XG5cbiAgICAgIGlmIChydi5kcmFnZ2luZykgY29udGludWU7XG5cbiAgICAgIGxldCB0YXJnZXRYID0gMDtcbiAgICAgIGxldCB0YXJnZXRZID0gMDtcbiAgICAgIGlmIChtb2RlbC5iYXlJZCkge1xuICAgICAgICBjb25zdCBidiA9IHRoaXMuYmF5VmlzdWFsc1ttb2RlbC5iYXlJZF07XG4gICAgICAgIGNvbnN0IHN0YWNrSWR4ID0gYmF5U2xvdE9mZnNldHNbbW9kZWwuYmF5SWRdKys7XG4gICAgICAgIHRhcmdldFggPSBidi5yb290LnggKyBidi5yaHVTbG90Q2VudGVyLnggKyAoc3RhY2tJZHggJSAyID09PSAxID8gLTE0IDogc3RhY2tJZHggPT09IDIgPyAxNCA6IDApO1xuICAgICAgICB0YXJnZXRZID0gYnYucm9vdC55ICsgYnYucmh1U2xvdENlbnRlci55ICsgKHN0YWNrSWR4ID4gMCA/IC0xMCA6IDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuZG9ja1Nsb3RXb3JsZFBvc2l0aW9uc1tkb2NrSWR4ICUgdGhpcy5kb2NrU2xvdFdvcmxkUG9zaXRpb25zLmxlbmd0aF07XG4gICAgICAgIGRvY2tJZHgrKztcbiAgICAgICAgaWYgKHNsb3QpIHtcbiAgICAgICAgICB0YXJnZXRYID0gc2xvdC54O1xuICAgICAgICAgIHRhcmdldFkgPSBzbG90Lnk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcnYuY29udGFpbmVyLnggKz0gKHRhcmdldFggLSBydi5jb250YWluZXIueCkgKiAwLjI1O1xuICAgICAgcnYuY29udGFpbmVyLnkgKz0gKHRhcmdldFkgLSBydi5jb250YWluZXIueSkgKiAwLjI1O1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENvbmNlcHRDYXJkLCBEaWFnbm9zdGljU2NyaXB0LCBGYXVsdFR5cGUsIFBoYXNlQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgT1BUSU1BTF9NSU5fVEVNUCA9IDEwO1xuZXhwb3J0IGNvbnN0IE9QVElNQUxfTUFYX1RFTVAgPSAyNTtcbmV4cG9ydCBjb25zdCBDUklUSUNBTF9NSU5fVEVNUCA9IDI7XG5leHBvcnQgY29uc3QgQ1JJVElDQUxfTUFYX1RFTVAgPSAzMztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfQ0FSRFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRDYXJkPiA9IHtcbiAgdmFjdXVtX3RoZXJtb3M6IHtcbiAgICBpZDogJ3ZhY3V1bV90aGVybW9zJyxcbiAgICBleWVicm93OiAnVEhFUk1BTCBTQ0lFTkNFIFx1MjAyMiBMRVNTT04gMScsXG4gICAgdGl0bGU6ICdEZWVwIFNwYWNlIElzIGEgR2lhbnQgVGhlcm1vcyBCb3R0bGUhJyxcbiAgICBib2R5OiAnT3V0ZXIgc3BhY2UgaXMgZnJlZXppbmcgKFx1MjIxMjIzMFx1MDBCMEMpLCB5ZXQgc3BhY2VjcmFmdCBjYW4gZWFzaWx5IG92ZXJoZWF0ISBCZWNhdXNlIHNwYWNlIGlzIGEgdmFjdXVtIHdpdGggbm8gYWlyIHRvIGNhcnJ5IGhlYXQgYXdheSwgYSBwcm9iZSB3cmFwcGVkIGluIHNoaW55IGdvbGQgTUxJIChNdWx0aS1MYXllciBJbnN1bGF0aW9uKSBmb2lsIHRyYXBzIGl0cyBvd24gZWxlY3Ryb25pY3Mgd2FybXRoXHUyMDE0anVzdCBsaWtlIGhvdCBzb3VwIGluIGEgdGhlcm1vcy4nLFxuICAgIHRha2Vhd2F5OiAnPHN0cm9uZz5Zb3VyIEpvYjo8L3N0cm9uZz4gS2VlcCBhbGwgMyBzcGFjZWNyYWZ0IGJheXMgaW5zaWRlIHRoZSA8c3Ryb25nPjEwXHUyMDEzMjVcdTAwQjBDPC9zdHJvbmc+IGdyZWVuIHNhZmUgem9uZSBieSBiYWxhbmNpbmcgdHJhcHBlZCB3YXJtdGggd2l0aCByYWRpYXRpbmcgaGVhdCBvdXQgdG8gc3BhY2UuJ1xuICB9LFxuICBsb3V2ZXJzX3JodToge1xuICAgIGlkOiAnbG91dmVyc19yaHUnLFxuICAgIGV5ZWJyb3c6ICdTUEFDRUNSQUZUIEhBUkRXQVJFIFx1MjAyMiBDT05UUk9MUycsXG4gICAgdGl0bGU6ICdMb3V2ZXJzICYgUmFkaW9pc290b3BlIEhlYXRlcnMgKFJIVXMpJyxcbiAgICBib2R5OiAnRWFjaCBiYXkgaGFzIG1vdG9yaXplZCBtZXRhbCB2ZW5ldGlhbi1ibGluZCA8c3Ryb25nPnRoZXJtYWwgbG91dmVyczwvc3Ryb25nPi4gT3BlbiB0aGVtICgrKSB0byByYWRpYXRlIGV4dHJhIGhlYXQgaW50byBzcGFjZSwgb3IgY2xvc2UgdGhlbSAoXHUyMjEyKSB0byB0cmFwIHdhcm10aCBpbnNpZGUuIFlvdSBhbHNvIGhhdmUgMyBnbG93aW5nIDxzdHJvbmc+UkhVczwvc3Ryb25nPlx1MjAxNHRpbnkgcGx1dG9uaXVtIHdhcm0gY2Fwc3VsZXMgeW91IGNhbiBkcmFnIChvciB0YXApIGJldHdlZW4gYmF5cyB0byB3YXJtIHVwIGNoaWxseSBzcG90cyEnLFxuICAgIHRha2Vhd2F5OiAnPHN0cm9uZz5Qcm8gRW5naW5lZXIgVGlwOjwvc3Ryb25nPiBTbW9vdGgsIHN0ZWFkeSBhZGp1c3RtZW50cyBwcmV2ZW50IG1lY2hhbmljYWwgd2VhciBhbmQgZWFybiBhIGhpZ2hlciBFbmdpbmVlcmluZyBSYXRpbmchJ1xuICB9LFxuICBqdXBpdGVyX2VjbGlwc2U6IHtcbiAgICBpZDogJ2p1cGl0ZXJfZWNsaXBzZScsXG4gICAgZXllYnJvdzogJ1BIQVNFIDEgXHUyMDIyIEpVUElURVIgRkxZQlkgKDUuMiBBVSknLFxuICAgIHRpdGxlOiAnU29sYXIgRWNsaXBzZSBcdTIwMTQgU3VkZGVuIERlZXAgRnJlZXplIScsXG4gICAgYm9keTogJ091ciBwcm9iZSBpcyBzbGlwcGluZyBiZWhpbmQgSnVwaXRlclxcJ3MgbWFzc2l2ZSBzaGFkb3chIFN1bmxpZ2h0IHZhbmlzaGVzIGluc3RhbnRseSBhbmQgdGhlIG91dGVyIGh1bGwgcGx1bmdlcyB0b3dhcmQgXHUyMjEyMTgwXHUwMEIwQy4gQ2xvc2UgbG91dmVycyBvbiBjb29saW5nIGJheXMgYW5kIGRyYWcgYW4gUkhVIGhlYXRlciBpbnRvIGFueSBiYXkgZHJvcHBpbmcgbmVhciAxMFx1MDBCMEMuJyxcbiAgICB0YWtlYXdheTogJzxzdHJvbmc+UmVtZW1iZXI6PC9zdHJvbmc+IElmIGEgYmF5IGRyb3BzIGZhc3QgZHVyaW5nIGEgY3Jpc2lzLCB0YXAgYSA8c3Ryb25nPlJlc2VydmUgUG93ZXIgQ2VsbDwvc3Ryb25nPiBidXR0b24gYmVsb3cgZm9yIGFuIGluc3RhbnQgZWxlY3RyaWMgaGVhdGVyIGJvb3N0LidcbiAgfSxcbiAgc2NpZW5jZV9idXJzdDoge1xuICAgIGlkOiAnc2NpZW5jZV9idXJzdCcsXG4gICAgZXllYnJvdzogJ0ZMWUJZIEFMRVJUIFx1MjAyMiBXQVNURSBIRUFUIFNVUkdFJyxcbiAgICB0aXRsZTogJ1NjaWVuY2UgSW5zdHJ1bWVudHMgQWN0aXZlIFx1MjAxNCBIZWF0IFN1cmdlIScsXG4gICAgYm9keTogJ0NhbWVyYXMsIG1hZ25ldG9tZXRlcnMsIGFuZCByYWRpbyB0cmFuc21pdHRlcnMgYXJlIGZpcmluZyBhdCBmdWxsIHBvd2VyISBJbnNpZGUgb3VyIGdvbGQtZm9pbCB0aGVybW9zLCBhbGwgdGhhdCBlbGVjdHJpY2FsIHBvd2VyIHR1cm5zIGludG8gd2FzdGUgaGVhdC4gT3BlbiB0aGUgcmFkaWF0b3IgbG91dmVycyBvbiBob3QgYmF5cyBzbyBpbmZyYXJlZCBoZWF0IGNhbiBlc2NhcGUgaW50byBkZWVwIHNwYWNlIScsXG4gICAgdGFrZWF3YXk6ICc8c3Ryb25nPldhdGNoIHRoZSBTY2llbmNlIEJheTo8L3N0cm9uZz4gU2NpZW5jZSBidXJzdHMgaGVhdCB1cCB0aGUgU2NpZW5jZSBJbnN0cnVtZW50IEJheSBmYXN0ZXN0XHUyMDE0b3BlbiBpdHMgbG91dmVycyB0byA3NVx1MjAxMzEwMCUgdW50aWwgdGhlIGJ1cnN0IGVuZHMuJ1xuICB9LFxuICBoaWJlcm5hdGlvbjoge1xuICAgIGlkOiAnaGliZXJuYXRpb24nLFxuICAgIGV5ZWJyb3c6ICdQSEFTRSAyIFx1MjAyMiAxMC1ZRUFSIEhJQkVSTkFUSU9OIENSVUlTRScsXG4gICAgdGl0bGU6ICdDb2FzdGluZyBBY3Jvc3MgdGhlIE91dGVyIFNvbGFyIFN5c3RlbScsXG4gICAgYm9keTogJ0JldHdlZW4gSnVwaXRlciAoNS4yIEFVKSBhbmQgUGx1dG8gKDM5IEFVKSwgc3VubGlnaHQgZmFkZXMgdG8gYSBmYWludCBzdGFyLiBNb3N0IGluc3RydW1lbnRzIHNsZWVwIHdoaWxlIG91ciBSVEcgbnVjbGVhciBwb3dlciBib29tIGFuZCBnb2xkIE1MSSBibGFua2V0cyBrZWVwIHRoZSBGbGlnaHQgQ29tcHV0ZXIgY296eS4gWWVhcnMgcGFzcyBxdWlja2x5IGluIGNydWlzZSBtb2RlXHUyMDE0ZmluZCBhIGNhbG0sIGJhbGFuY2VkIGxvdXZlciBzZXR0aW5nIScsXG4gICAgdGFrZWF3YXk6ICc8c3Ryb25nPkVmZmljaWVuY3kgQ2hhbGxlbmdlOjwvc3Ryb25nPiBGZXdlciBsb3V2ZXIgYWRqdXN0bWVudHMgZHVyaW5nIHRoZSAxMC15ZWFyIGNydWlzZSBzYXZlcyBhY3R1YXRvciBsaWZlIGFuZCBib29zdHMgeW91ciBmaW5hbCBFbmdpbmVlcmluZyBSYXRpbmcuJ1xuICB9LFxuICBwbHV0b180MGF1OiB7XG4gICAgaWQ6ICdwbHV0b180MGF1JyxcbiAgICBleWVicm93OiAnUEhBU0UgMyBcdTIwMjIgUExVVE8gRU5DT1VOVEVSICg0MCBBVSknLFxuICAgIHRpdGxlOiAnRXh0cmVtZSBDb2xkIGF0IFx1MjIxMjIzMFx1MDBCMEMgJiBGaW5hbCBGbHlieSEnLFxuICAgIGJvZHk6ICdXZWxjb21lIHRvIDQwIEFVXHUyMDE0NDAgdGltZXMgZmFydGhlciBmcm9tIHRoZSBTdW4gdGhhbiBFYXJ0aCwgd2hlcmUgc3VubGlnaHQgaXMgMSw2MDBcdTAwRDcgZGltbWVyISBGaXJzdCwgc3Vydml2ZSB0aGUgYml0dGVyIFx1MjIxMjIzMFx1MDBCMEMgYXBwcm9hY2g7IHRoZW4gaGFuZGxlIG91ciBmaW5hbCBoaWdoLXBvd2VyIFBsdXRvIEltYWdpbmcgQnVyc3QgYXMgd2Ugc25hcCBwaG90b3Mgb2YgUGx1dG9cXCdzIGljeSBuaXRyb2dlbiBoZWFydCEnLFxuICAgIHRha2Vhd2F5OiAnPHN0cm9uZz5GaW5hbCBTdHJldGNoOjwvc3Ryb25nPiBLZWVwIGJheXMgY296eSBkdXJpbmcgYXBwcm9hY2gsIHRoZW4gb3BlbiBsb3V2ZXJzIHN3aWZ0bHkgd2hlbiBQbHV0byBpbWFnaW5nIGNhbWVyYXMgcG93ZXIgdXAhJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IHsgdGVybTogc3RyaW5nOyBkZWY6IHN0cmluZyB9W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnTUxJIChHb2xkIEZvaWwgQmxhbmtldCknLFxuICAgIGRlZjogJ011bHRpLUxheWVyIEluc3VsYXRpb25cdTIwMTR0aGluIHNoZWV0cyBvZiBnb2xkLWNvbG9yZWQgS2FwdG9uIGZvaWwgdGhhdCByZWZsZWN0IGhlYXQgbGlrZSBhbiBlbWVyZ2VuY3kgc3BhY2UgYmxhbmtldCwgcHJvdGVjdGluZyBlbGVjdHJvbmljcyBmcm9tIGV4dHJlbWUgY29sZCBhbmQgaGVhdC4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVmFjdXVtIEluc3VsYXRpb24nLFxuICAgIGRlZjogJ0VtcHR5IHNwYWNlIGhhcyBubyBhaXIgbW9sZWN1bGVzIHRvIGJsb3cgaGVhdCBhd2F5IChubyBjb252ZWN0aW9uKS4gSGVhdCBjYW4gb25seSBsZWF2ZSBhIHNwYWNlY3JhZnQgYnkgc2hpbmluZyBvdXQgYXMgaW52aXNpYmxlIGluZnJhcmVkIGxpZ2h0IChyYWRpYXRpb24pLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUaGVybWFsIExvdXZlcnMnLFxuICAgIGRlZjogJ01vdG9yaXplZCBtZXRhbCBibGluZHMgbW91bnRlZCBvbiB0aGUgc3BhY2VjcmFmdCBodWxsLiBDbG9zaW5nIHRoZW0gdHJhcHMgd2FybXRoIGluc2lkZTsgb3BlbmluZyB0aGVtIGV4cG9zZXMgcmFkaWF0b3IgcGxhdGVzIHRoYXQgYmVhbSBleHRyYSBoZWF0IG91dCB0byBzcGFjZS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUlRHIChSYWRpb2lzb3RvcGUgVGhlcm1vZWxlY3RyaWMgR2VuZXJhdG9yKScsXG4gICAgZGVmOiAnQSBudWNsZWFyIGJhdHRlcnkgb24gdGhlIHNwYWNlY3JhZnRcXCdzIHNpZGUgYm9vbSB0aGF0IHR1cm5zIG5hdHVyYWwgcmFkaW9hY3RpdmUgd2FybXRoIGludG8gc3RlYWR5IGVsZWN0cmljaXR5IGFuZCBoZWxwZnVsIHdhc3RlIGhlYXRcdTIwMTRldmVuIDQwIEFVIGZyb20gdGhlIFN1bi4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUkhVIChSYWRpb2lzb3RvcGUgSGVhdGVyIFVuaXQpJyxcbiAgICBkZWY6ICdBIHRpbnksIHRodW1iLXNpemVkIGNhcHN1bGUgb2YgcGx1dG9uaXVtLTIzOCB0aGF0IHByb2R1Y2VzIH4xIHdhdHQgb2YgZ2VudGxlLCByZWxpYWJsZSB3YXJtdGggZm9yIGRlY2FkZXMgd2l0aG91dCBuZWVkaW5nIGFueSBlbGVjdHJpY2l0eS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQVUgKEFzdHJvbm9taWNhbCBVbml0KScsXG4gICAgZGVmOiAnVGhlIGF2ZXJhZ2UgZGlzdGFuY2UgZnJvbSBFYXJ0aCB0byB0aGUgU3VuICh+MTUwIG1pbGxpb24ga20pLiBKdXBpdGVyIGlzIGF0IDUuMiBBVSwgYW5kIFBsdXRvIG9yYml0cyBuZWFyIDQwIEFVISdcbiAgfSxcbiAge1xuICAgIHRlcm06ICdSZXNlcnZlIFBvd2VyIENlbGxzJyxcbiAgICBkZWY6ICdCYWNrdXAgYmF0dGVyaWVzIHRoYXQgcG93ZXIgZWxlY3RyaWMgc3Vydml2YWwgaGVhdGVycyBkdXJpbmcgc3VkZGVuIGNvbGQgZW1lcmdlbmNpZXMuIFByZXNlcnZpbmcgYmF0dGVyeSBjaGFyZ2UgZWFybnMgYSB0b3AgRW5naW5lZXJpbmcgUmF0aW5nLidcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IERJQUdOT1NUSUNfU0NSSVBUUzogUmVjb3JkPEZhdWx0VHlwZSwgRGlhZ25vc3RpY1NjcmlwdD4gPSB7XG4gIGphbW1lZF9sb3V2ZXI6IHtcbiAgICB0eXBlOiAnamFtbWVkX2xvdXZlcicsXG4gICAgdGl0bGU6ICdGYXVsdDogSmFtbWVkIFRoZXJtYWwgTG91dmVyIEFjdHVhdG9yJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NvbGQgdmFjdXVtIGx1YnJpY2FudHMgc3RpZmZlbmVkIGEgYmltZXRhbGxpYyBsb3V2ZXIgaGluZ2UhIEZvbGxvdyB0aGUgMy1zdGVwIHNwYWNlY3JhZnQgZGlhZ25vc3RpYyBjaGVja2xpc3QgdG8gZnJlZSB0aGUgbG91dmVyLicsXG4gICAgc3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdTdGVwIDEgXHUyMDE0IEluc3BlY3QgQWN0dWF0b3IgQ3VycmVudCcsXG4gICAgICAgIGRldGFpbDogJ0NoZWNrIG1vdG9yIGRyYXcgdGVsZW1ldHJ5IHRvIGNvbmZpcm0gdGhlIGxvdXZlciBibGFkZSBpcyBtZWNoYW5pY2FsbHkgc3R1Y2sgcmF0aGVyIHRoYW4gdW5wb3dlcmVkLicsXG4gICAgICAgIGFjdGlvbkxhYmVsOiAnU2NhbiBDdXJyZW50J1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdTdGVwIDIgXHUyMDE0IFB1bHNlIERlLUljZSBIZWF0ZXInLFxuICAgICAgICBkZXRhaWw6ICdTZW5kIGEgYnJpZWYgMi1zZWNvbmQgd2FybSBwdWxzZSB0byB0aGUgaGluZ2UgYmVhcmluZyB0byBzb2Z0ZW4gZnJvemVuIHNwYWNlLWdyYWRlIGx1YnJpY2FudC4nLFxuICAgICAgICBhY3Rpb25MYWJlbDogJ1dhcm0gSGluZ2UnXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ1N0ZXAgMyBcdTIwMTQgQ3ljbGUgJiBWZXJpZnkgQmxhZGUgTW90aW9uJyxcbiAgICAgICAgZGV0YWlsOiAnQ29tbWFuZCBhIHRlc3Qgc3dlZXAgdG8gY29uZmlybSBzbW9vdGggbG91dmVyIHJvdGF0aW9uIGFuZCByZXN0b3JlIGZ1bGwgbWFudWFsIGNvbnRyb2wuJyxcbiAgICAgICAgYWN0aW9uTGFiZWw6ICdDeWNsZSBMb3V2ZXInXG4gICAgICB9XG4gICAgXVxuICB9LFxuICBzZW5zb3JfZHJpZnQ6IHtcbiAgICB0eXBlOiAnc2Vuc29yX2RyaWZ0JyxcbiAgICB0aXRsZTogJ0ZhdWx0OiBUaGVybWlzdG9yIFNlbnNvciBEcmlmdCcsXG4gICAgZGVzY3JpcHRpb246ICdDb3NtaWMgcmF5cyBudWRnZWQgYSBiYXlcXCdzIHRlbXBlcmF0dXJlIHNlbnNvciBjYWxpYnJhdGlvbiwgY2F1c2luZyBpdHMgZGlnaXRhbCByZWFkb3V0IHRvIHdvYmJsZSEgUnVuIHRoZSAzLXN0ZXAgcmVjYWxpYnJhdGlvbiB3aXphcmQuJyxcbiAgICBzdGVwczogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ1N0ZXAgMSBcdTIwMTQgQ29tcGFyZSBCYWNrdXAgVGhlcm1pc3RvcicsXG4gICAgICAgIGRldGFpbDogJ0Nyb3NzLWNoZWNrIHRoZSBub2lzeSBwcmltYXJ5IHRoZXJtaXN0b3IgYWdhaW5zdCB0aGUgYmF5XFwncyBzZWNvbmRhcnkgcmVmZXJlbmNlIGRpb2RlLicsXG4gICAgICAgIGFjdGlvbkxhYmVsOiAnQ29tcGFyZSBTZW5zb3JzJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdTdGVwIDIgXHUyMDE0IEZsdXNoIENvc21pYy1SYXkgQml0IEZsaXAnLFxuICAgICAgICBkZXRhaWw6ICdSZXNldCB0aGUgYW5hbG9nLXRvLWRpZ2l0YWwgY29udmVydGVyIHJlZ2lzdGVyIGluIHRoZSBGbGlnaHQgQ29tcHV0ZXIuJyxcbiAgICAgICAgYWN0aW9uTGFiZWw6ICdSZXNldCBSZWdpc3RlcidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnU3RlcCAzIFx1MjAxNCBMb2NrIENhbGlicmF0aW9uIE9mZnNldCcsXG4gICAgICAgIGRldGFpbDogJ0FwcGx5IHRoZSB2ZXJpZmllZCB0ZW1wZXJhdHVyZSBvZmZzZXQgc28gdGhlIGJheSBnYXVnZSByZXBvcnRzIHRydWUgXHUwMEIwQyBhZ2Fpbi4nLFxuICAgICAgICBhY3Rpb25MYWJlbDogJ0xvY2sgQ2FsaWJyYXRpb24nXG4gICAgICB9XG4gICAgXVxuICB9XG59O1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTl9QSEFTRVM6IFBoYXNlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3R1dG9yaWFsJyxcbiAgICBuYW1lOiAnT3JiaXRhbCBUaGVybWFsIENoZWNrb3V0JyxcbiAgICBzaG9ydE5hbWU6ICdDaGVja291dCcsXG4gICAgZHVyYXRpb25TZWM6IDEyMCxcbiAgICBzdGFydEF1OiAxLjUsXG4gICAgZW5kQXU6IDIuMCxcbiAgICBiYXNlQW1iaWVudFRlbXA6IC0xMzAsXG4gICAgaW50cm9Db25jZXB0SWQ6ICd2YWN1dW1fdGhlcm1vcycsXG4gICAgZXZlbnRzOiBbXVxuICB9LFxuICB7XG4gICAgaWQ6ICdqdXBpdGVyJyxcbiAgICBuYW1lOiAnUGhhc2UgMTogSnVwaXRlciBGbHlieSAmIEVjbGlwc2UnLFxuICAgIHNob3J0TmFtZTogJ0p1cGl0ZXIgRmx5YnknLFxuICAgIGR1cmF0aW9uU2VjOiA1MixcbiAgICBzdGFydEF1OiA1LjAsXG4gICAgZW5kQXU6IDUuNSxcbiAgICBiYXNlQW1iaWVudFRlbXA6IC0xNTAsXG4gICAgaW50cm9Db25jZXB0SWQ6ICdqdXBpdGVyX2VjbGlwc2UnLFxuICAgIGV2ZW50czogW1xuICAgICAge1xuICAgICAgICBzdGFydFJhdGlvOiAwLjA1LFxuICAgICAgICBlbmRSYXRpbzogMC40MixcbiAgICAgICAgdGFnOiAnU09MQVIgRUNMSVBTRScsXG4gICAgICAgIGxhYmVsOiAnSW4gSnVwaXRlclxcJ3Mgc2hhZG93IChcdTIyMTIxODVcdTAwQjBDKSEgQ2xvc2UgbG91dmVycyAmIHJvdXRlIFJIVXMgdG8gY29sZCBiYXlzLicsXG4gICAgICAgIHRvbmU6ICdjb2xkJyxcbiAgICAgICAgYW1iaWVudERlbHRhOiAtMzUsXG4gICAgICAgIGJheUhlYXREZWx0YXM6IHsgY29tcHV0ZXI6IC0xLjYsIHNjaWVuY2U6IC0yLjIsIGNvbW1zOiAtMS45IH1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHN0YXJ0UmF0aW86IDAuNDgsXG4gICAgICAgIGVuZFJhdGlvOiAwLjkyLFxuICAgICAgICB0YWc6ICdTQ0lFTkNFIEJVUlNUJyxcbiAgICAgICAgbGFiZWw6ICdKdXBpdGVyIG1hZ25ldG9zcGhlcmUgJiBjYW1lcmEgYnVyc3QhIE9wZW4gU2NpZW5jZSAmIENvbW1zIGxvdXZlcnMgdG8gdmVudCBoZWF0LicsXG4gICAgICAgIHRvbmU6ICdob3QnLFxuICAgICAgICBhbWJpZW50RGVsdGE6IDEwLFxuICAgICAgICBiYXlIZWF0RGVsdGFzOiB7IGNvbXB1dGVyOiAxLjQsIHNjaWVuY2U6IDQuMCwgY29tbXM6IDIuNiB9LFxuICAgICAgICBjb25jZXB0SWQ6ICdzY2llbmNlX2J1cnN0J1xuICAgICAgfVxuICAgIF0sXG4gICAgZmF1bHRUcmlnZ2VyOiB7XG4gICAgICBhdFJhdGlvOiAwLjU4LFxuICAgICAgYmF5SWQ6ICdzY2llbmNlJyxcbiAgICAgIHR5cGU6ICdqYW1tZWRfbG91dmVyJ1xuICAgIH1cbiAgfSxcbiAge1xuICAgIGlkOiAnaGliZXJuYXRpb24nLFxuICAgIG5hbWU6ICdQaGFzZSAyOiAxMC1ZZWFyIEhpYmVybmF0aW9uIENydWlzZScsXG4gICAgc2hvcnROYW1lOiAnMTAtWXIgQ3J1aXNlJyxcbiAgICBkdXJhdGlvblNlYzogNDQsXG4gICAgc3RhcnRBdTogNS41LFxuICAgIGVuZEF1OiAzOS4wLFxuICAgIGJhc2VBbWJpZW50VGVtcDogLTIxMCxcbiAgICBpbnRyb0NvbmNlcHRJZDogJ2hpYmVybmF0aW9uJyxcbiAgICBldmVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgc3RhcnRSYXRpbzogMC4xMixcbiAgICAgICAgZW5kUmF0aW86IDAuNTUsXG4gICAgICAgIHRhZzogJ0RFRVAgQ1JVSVNFJyxcbiAgICAgICAgbGFiZWw6ICdZZWFycyAyXHUyMDEzNjogSW5zdHJ1bWVudHMgYXNsZWVwIGF0IFx1MjIxMjIxNVx1MDBCMEMuIEZpbmQgYSBjYWxtLCBzdGVhZHkgbG91dmVyIGJhbGFuY2UhJyxcbiAgICAgICAgdG9uZTogJ2NvbGQnLFxuICAgICAgICBhbWJpZW50RGVsdGE6IC0xMCxcbiAgICAgICAgYmF5SGVhdERlbHRhczogeyBjb21wdXRlcjogLTAuOSwgc2NpZW5jZTogLTEuNywgY29tbXM6IC0xLjMgfVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc3RhcnRSYXRpbzogMC42MixcbiAgICAgICAgZW5kUmF0aW86IDAuOTIsXG4gICAgICAgIHRhZzogJ1dBS0VVUCBDSEVDSycsXG4gICAgICAgIGxhYmVsOiAnWWVhciA5OiBSYWRpb2luZyBob21lIHRvIEVhcnRoISBDb21tcyBCYXkgd2FybWluZyB1cC4nLFxuICAgICAgICB0b25lOiAnaG90JyxcbiAgICAgICAgYW1iaWVudERlbHRhOiAtMTUsXG4gICAgICAgIGJheUhlYXREZWx0YXM6IHsgY29tcHV0ZXI6IDAuNSwgc2NpZW5jZTogLTEuMCwgY29tbXM6IDIuNSB9XG4gICAgICB9XG4gICAgXSxcbiAgICBmYXVsdFRyaWdnZXI6IHtcbiAgICAgIGF0UmF0aW86IDAuNDIsXG4gICAgICBiYXlJZDogJ2NvbXB1dGVyJyxcbiAgICAgIHR5cGU6ICdzZW5zb3JfZHJpZnQnXG4gICAgfVxuICB9LFxuICB7XG4gICAgaWQ6ICdwbHV0bycsXG4gICAgbmFtZTogJ1BoYXNlIDM6IFBsdXRvIEVuY291bnRlciAoNDAgQVUpJyxcbiAgICBzaG9ydE5hbWU6ICdQbHV0byA0MCBBVScsXG4gICAgZHVyYXRpb25TZWM6IDUwLFxuICAgIHN0YXJ0QXU6IDM5LjIsXG4gICAgZW5kQXU6IDQwLjEsXG4gICAgYmFzZUFtYmllbnRUZW1wOiAtMjMwLFxuICAgIGludHJvQ29uY2VwdElkOiAncGx1dG9fNDBhdScsXG4gICAgZXZlbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHN0YXJ0UmF0aW86IDAuMDQsXG4gICAgICAgIGVuZFJhdGlvOiAwLjQyLFxuICAgICAgICB0YWc6ICc0MCBBVSBGUkVFWkUnLFxuICAgICAgICBsYWJlbDogJ0V4dHJlbWUgXHUyMjEyMjMwXHUwMEIwQyBjb2xkIGFwcHJvYWNoaW5nIFBsdXRvISBLZWVwIGJheXMgd2FybSB3aXRoIFJIVXMgJiBjbG9zZWQgbG91dmVycy4nLFxuICAgICAgICB0b25lOiAnY29sZCcsXG4gICAgICAgIGFtYmllbnREZWx0YTogLTUsXG4gICAgICAgIGJheUhlYXREZWx0YXM6IHsgY29tcHV0ZXI6IC0yLjIsIHNjaWVuY2U6IC0yLjYsIGNvbW1zOiAtMi40IH1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHN0YXJ0UmF0aW86IDAuNDgsXG4gICAgICAgIGVuZFJhdGlvOiAwLjk0LFxuICAgICAgICB0YWc6ICdQTFVUTyBGTFlCWScsXG4gICAgICAgIGxhYmVsOiAnUGx1dG8gTml0cm9nZW4tSGVhcnQgSW1hZ2luZyBCdXJzdCEgVmVudCByYXBpZCBoZWF0IGZyb20gU2NpZW5jZSAmIENQVSBiYXlzIScsXG4gICAgICAgIHRvbmU6ICdob3QnLFxuICAgICAgICBhbWJpZW50RGVsdGE6IDAsXG4gICAgICAgIGJheUhlYXREZWx0YXM6IHsgY29tcHV0ZXI6IDIuNiwgc2NpZW5jZTogNC41LCBjb21tczogMi44IH1cbiAgICAgIH1cbiAgICBdXG4gIH1cbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIENPTkNFUFRfQ0FSRFMsXG4gIENSSVRJQ0FMX01BWF9URU1QLFxuICBDUklUSUNBTF9NSU5fVEVNUCxcbiAgTUlTU0lPTl9QSEFTRVMsXG4gIE9QVElNQUxfTUFYX1RFTVAsXG4gIE9QVElNQUxfTUlOX1RFTVBcbn0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHtcbiAgQmF5SWQsXG4gIEJheVN0YXRlLFxuICBDb25jZXB0Q2FyZCxcbiAgRW5naW5lZXJpbmdSZXBvcnQsXG4gIEZhdWx0U3RhdGUsXG4gIEdhbWVTY3JlZW4sXG4gIE1pc3Npb25QaGFzZUV2ZW50LFxuICBQaGFzZUNvbmZpZyxcbiAgUGhhc2VJZCxcbiAgUmh1U3RhdGUsXG4gIFR1dG9yaWFsUHJvZ3Jlc3Ncbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFZX0lEUzogQmF5SWRbXSA9IFsnY29tcHV0ZXInLCAnc2NpZW5jZScsICdjb21tcyddO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIGNvbmNlcHQ6IChjYXJkOiBDb25jZXB0Q2FyZCkgPT4gdm9pZDtcbiAgZmF1bHQ6IChmYXVsdDogRmF1bHRTdGF0ZSkgPT4gdm9pZDtcbiAgZmF1bHRSZXNvbHZlZDogKGJheUlkOiBCYXlJZCkgPT4gdm9pZDtcbiAgcGhhc2VDaGFuZ2VkOiAocGhhc2U6IFBoYXNlQ29uZmlnKSA9PiB2b2lkO1xuICB3YXJuaW5nOiAoYmF5SWQ6IEJheUlkLCBraW5kOiAnY29sZCcgfCAnaG90JykgPT4gdm9pZDtcbiAgZ2FtZW92ZXI6IChyZXBvcnQ6IEVuZ2luZWVyaW5nUmVwb3J0KSA9PiB2b2lkO1xuICBzdGF0ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBUaGVybWFsU2ltIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHVibGljIHBoYXNlSW5kZXggPSAwO1xuICBwdWJsaWMgcGhhc2VUaW1lID0gMDtcbiAgcHVibGljIHRvdGFsRWxhcHNlZCA9IDA7XG5cbiAgcHVibGljIGJheXM6IFJlY29yZDxCYXlJZCwgQmF5U3RhdGU+O1xuICBwdWJsaWMgcmh1czogUmh1U3RhdGVbXTtcbiAgcHVibGljIGJhdHRlcnkgPSAxMDA7XG4gIHB1YmxpYyBpbnRlZ3JpdHkgPSAxMDA7XG4gIHB1YmxpYyBoZWF0bWFwRW5hYmxlZCA9IGZhbHNlO1xuICBwdWJsaWMgbG91dmVyTW92ZXMgPSAwO1xuICBwdWJsaWMgZmF1bHRzRml4ZWQgPSAwO1xuXG4gIHB1YmxpYyBvcHRpbWFsQmF5U2Vjb25kcyA9IDA7XG4gIHB1YmxpYyB0b3RhbEJheVNlY29uZHMgPSAwO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuXG4gIHB1YmxpYyB0dXRvcmlhbDogVHV0b3JpYWxQcm9ncmVzcyA9IHtcbiAgICBhZGp1c3RlZExvdXZlcjogZmFsc2UsXG4gICAgbW92ZWRSaHU6IGZhbHNlLFxuICAgIHRvZ2dsZWRIZWF0bWFwOiBmYWxzZSxcbiAgICB1c2VkQm9vc3Q6IGZhbHNlXG4gIH07XG5cbiAgcHVibGljIG1vZGFsT3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgdXNlclBhdXNlZCA9IGZhbHNlO1xuICBwdWJsaWMgYWN0aXZlQ29uY2VwdDogQ29uY2VwdENhcmQgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGFjdGl2ZURpYWdub3N0aWNCYXk6IEJheUlkIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzaG93bkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgZmF1bHRTcGF3bmVkRm9yUGhhc2UgPSBuZXcgU2V0PFBoYXNlSWQ+KCk7XG4gIHByaXZhdGUgd2FybmluZ0Nvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBzZW5zb3JEcmlmdENsb2NrID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuYmF5cyA9IHRoaXMuY3JlYXRlSW5pdGlhbEJheXMoKTtcbiAgICB0aGlzLnJodXMgPSB0aGlzLmNyZWF0ZUluaXRpYWxSaHVzKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxCYXlzKCk6IFJlY29yZDxCYXlJZCwgQmF5U3RhdGU+IHtcbiAgICByZXR1cm4ge1xuICAgICAgY29tcHV0ZXI6IHtcbiAgICAgICAgaWQ6ICdjb21wdXRlcicsXG4gICAgICAgIG5hbWU6ICdGbGlnaHQgQ29tcHV0ZXIgQmF5JyxcbiAgICAgICAgc2hvcnROYW1lOiAnRkxJR0hUIENQVScsXG4gICAgICAgIHRlbXA6IDE4LjUsXG4gICAgICAgIGRpc3BsYXllZFRlbXA6IDE4LjUsXG4gICAgICAgIGxvdXZlclN0ZXA6IDIsXG4gICAgICAgIGxvdXZlckFuZ2xlOiAwLjUsXG4gICAgICAgIGJvb3N0VGltZXI6IDAsXG4gICAgICAgIGJhc2VIZWF0OiAzLjEsXG4gICAgICAgIGV2ZW50SGVhdERlbHRhOiAwLFxuICAgICAgICBmYXVsdDogbnVsbFxuICAgICAgfSxcbiAgICAgIHNjaWVuY2U6IHtcbiAgICAgICAgaWQ6ICdzY2llbmNlJyxcbiAgICAgICAgbmFtZTogJ1NjaWVuY2UgSW5zdHJ1bWVudCBCYXknLFxuICAgICAgICBzaG9ydE5hbWU6ICdTQ0lFTkNFJyxcbiAgICAgICAgdGVtcDogMTUuMCxcbiAgICAgICAgZGlzcGxheWVkVGVtcDogMTUuMCxcbiAgICAgICAgbG91dmVyU3RlcDogMSxcbiAgICAgICAgbG91dmVyQW5nbGU6IDAuMjUsXG4gICAgICAgIGJvb3N0VGltZXI6IDAsXG4gICAgICAgIGJhc2VIZWF0OiAyLjMsXG4gICAgICAgIGV2ZW50SGVhdERlbHRhOiAwLFxuICAgICAgICBmYXVsdDogbnVsbFxuICAgICAgfSxcbiAgICAgIGNvbW1zOiB7XG4gICAgICAgIGlkOiAnY29tbXMnLFxuICAgICAgICBuYW1lOiAnQ29tbXMgJiBQcm9wdWxzaW9uIEJheScsXG4gICAgICAgIHNob3J0TmFtZTogJ0NPTU1TL1BST1AnLFxuICAgICAgICB0ZW1wOiAxNy41LFxuICAgICAgICBkaXNwbGF5ZWRUZW1wOiAxNy41LFxuICAgICAgICBsb3V2ZXJTdGVwOiAyLFxuICAgICAgICBsb3V2ZXJBbmdsZTogMC41LFxuICAgICAgICBib29zdFRpbWVyOiAwLFxuICAgICAgICBiYXNlSGVhdDogMi43LFxuICAgICAgICBldmVudEhlYXREZWx0YTogMCxcbiAgICAgICAgZmF1bHQ6IG51bGxcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsUmh1cygpOiBSaHVTdGF0ZVtdIHtcbiAgICByZXR1cm4gW1xuICAgICAgeyBpZDogJ3JodS0xJywgbGFiZWw6ICdSSFUtMScsIGJheUlkOiAnY29tcHV0ZXInIH0sXG4gICAgICB7IGlkOiAncmh1LTInLCBsYWJlbDogJ1JIVS0yJywgYmF5SWQ6IG51bGwgfSxcbiAgICAgIHsgaWQ6ICdyaHUtMycsIGxhYmVsOiAnUkhVLTMnLCBiYXlJZDogbnVsbCB9XG4gICAgXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgY3VycmVudFBoYXNlKCk6IFBoYXNlQ29uZmlnIHtcbiAgICByZXR1cm4gTUlTU0lPTl9QSEFTRVNbTWF0aC5taW4odGhpcy5waGFzZUluZGV4LCBNSVNTSU9OX1BIQVNFUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwdWJsaWMgZ2V0IHBoYXNlUHJvZ3Jlc3MoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5jdXJyZW50UGhhc2UuaWQgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIGNvbnN0IGRvbmUgPVxuICAgICAgICAodGhpcy50dXRvcmlhbC5hZGp1c3RlZExvdXZlciA/IDEgOiAwKSArXG4gICAgICAgICh0aGlzLnR1dG9yaWFsLm1vdmVkUmh1ID8gMSA6IDApICtcbiAgICAgICAgKHRoaXMudHV0b3JpYWwudG9nZ2xlZEhlYXRtYXAgPyAxIDogMCkgK1xuICAgICAgICAodGhpcy50dXRvcmlhbC51c2VkQm9vc3QgPyAxIDogMCk7XG4gICAgICByZXR1cm4gZG9uZSAvIDQ7XG4gICAgfVxuICAgIHJldHVybiBNYXRoLm1pbigxLCB0aGlzLnBoYXNlVGltZSAvIHRoaXMuY3VycmVudFBoYXNlLmR1cmF0aW9uU2VjKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgZGlzdGFuY2VBdSgpOiBudW1iZXIge1xuICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRQaGFzZTtcbiAgICByZXR1cm4gcC5zdGFydEF1ICsgKHAuZW5kQXUgLSBwLnN0YXJ0QXUpICogdGhpcy5waGFzZVByb2dyZXNzO1xuICB9XG5cbiAgcHVibGljIGdldCBhY3RpdmVFdmVudCgpOiBNaXNzaW9uUGhhc2VFdmVudCB8IG51bGwge1xuICAgIGNvbnN0IHIgPSB0aGlzLnBoYXNlUHJvZ3Jlc3M7XG4gICAgZm9yIChjb25zdCBldiBvZiB0aGlzLmN1cnJlbnRQaGFzZS5ldmVudHMpIHtcbiAgICAgIGlmIChyID49IGV2LnN0YXJ0UmF0aW8gJiYgciA8PSBldi5lbmRSYXRpbykgcmV0dXJuIGV2O1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgYW1iaWVudFRlbXAoKTogbnVtYmVyIHtcbiAgICBjb25zdCBldiA9IHRoaXMuYWN0aXZlRXZlbnQ7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudFBoYXNlLmJhc2VBbWJpZW50VGVtcCArIChldiA/IGV2LmFtYmllbnREZWx0YSA6IDApO1xuICB9XG5cbiAgcHVibGljIGdldCBhY3RpdmVGYXVsdCgpOiBGYXVsdFN0YXRlIHwgbnVsbCB7XG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfSURTKSB7XG4gICAgICBpZiAodGhpcy5iYXlzW2lkXS5mYXVsdCAmJiAhdGhpcy5iYXlzW2lkXS5mYXVsdCEucmVzb2x2ZWQpIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuYmF5c1tpZF0uZmF1bHQhO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgaXNSdW5uaW5nKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1vZGFsT3BlbiAmJiAhdGhpcy51c2VyUGF1c2VkO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TWlzc2lvbihza2lwVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGhhc2VJbmRleCA9IHNraXBUdXRvcmlhbCA/IDEgOiAwO1xuICAgIHRoaXMucGhhc2VUaW1lID0gMDtcbiAgICB0aGlzLnRvdGFsRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5iYXlzID0gdGhpcy5jcmVhdGVJbml0aWFsQmF5cygpO1xuICAgIHRoaXMucmh1cyA9IHRoaXMuY3JlYXRlSW5pdGlhbFJodXMoKTtcbiAgICB0aGlzLmJhdHRlcnkgPSAxMDA7XG4gICAgdGhpcy5pbnRlZ3JpdHkgPSAxMDA7XG4gICAgdGhpcy5oZWF0bWFwRW5hYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMubG91dmVyTW92ZXMgPSAwO1xuICAgIHRoaXMuZmF1bHRzRml4ZWQgPSAwO1xuICAgIHRoaXMub3B0aW1hbEJheVNlY29uZHMgPSAwO1xuICAgIHRoaXMudG90YWxCYXlTZWNvbmRzID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMudXNlclBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVEaWFnbm9zdGljQmF5ID0gbnVsbDtcbiAgICB0aGlzLnNob3duQ29uY2VwdHMuY2xlYXIoKTtcbiAgICB0aGlzLmZhdWx0U3Bhd25lZEZvclBoYXNlLmNsZWFyKCk7XG4gICAgdGhpcy53YXJuaW5nQ29vbGRvd24gPSAwO1xuICAgIHRoaXMudHV0b3JpYWwgPSB7XG4gICAgICBhZGp1c3RlZExvdXZlcjogZmFsc2UsXG4gICAgICBtb3ZlZFJodTogZmFsc2UsXG4gICAgICB0b2dnbGVkSGVhdG1hcDogZmFsc2UsXG4gICAgICB1c2VkQm9vc3Q6IGZhbHNlXG4gICAgfTtcblxuICAgIGlmICghc2tpcFR1dG9yaWFsKSB7XG4gICAgICAvLyBTZXQgU2NpZW5jZSBiYXkgc2xpZ2h0bHkgY2hpbGx5IHNvIG1vdmluZyBhbiBSSFUgZmVlbHMgaW1tZWRpYXRlbHkgaGVscGZ1bFxuICAgICAgdGhpcy5iYXlzLnNjaWVuY2UudGVtcCA9IDEyLjI7XG4gICAgICB0aGlzLmJheXMuY29tcHV0ZXIudGVtcCA9IDIxLjg7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdwaGFzZUNoYW5nZWQnLCB0aGlzLmN1cnJlbnRQaGFzZSk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdCh0aGlzLmN1cnJlbnRQaGFzZS5pbnRyb0NvbmNlcHRJZCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3VycmVudFBoYXNlLmlkICE9PSAndHV0b3JpYWwnKSByZXR1cm47XG4gICAgdGhpcy5hZHZhbmNlUGhhc2UoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNob3duQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9DQVJEU1tjb25jZXB0SWRdO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuICAgIHRoaXMuc2hvd25Db25jZXB0cy5hZGQoY29uY2VwdElkKTtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBjYXJkO1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2NvbmNlcHQnLCBjYXJkKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNtaXNzQ29uY2VwdCgpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2SWQgPSB0aGlzLmFjdGl2ZUNvbmNlcHQ/LmlkO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSB0aGlzLmFjdGl2ZURpYWdub3N0aWNCYXkgIT09IG51bGw7XG4gICAgLy8gQ2hhaW4gdGhlIGxvdXZlcnMvUkhVIGV4cGxhbmF0aW9uIHJpZ2h0IGFmdGVyIHZhY3V1bV90aGVybW9zIGR1cmluZyB0dXRvcmlhbFxuICAgIGlmIChwcmV2SWQgPT09ICd2YWN1dW1fdGhlcm1vcycgJiYgdGhpcy5jdXJyZW50UGhhc2UuaWQgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2xvdXZlcnNfcmh1Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkRpYWdub3N0aWMoYmF5SWQ6IEJheUlkKTogdm9pZCB7XG4gICAgY29uc3QgZiA9IHRoaXMuYmF5c1tiYXlJZF0uZmF1bHQ7XG4gICAgaWYgKCFmIHx8IGYucmVzb2x2ZWQpIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZURpYWdub3N0aWNCYXkgPSBiYXlJZDtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZURpYWdub3N0aWMoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVEaWFnbm9zdGljQmF5ID0gbnVsbDtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRoaXMuYWN0aXZlQ29uY2VwdCAhPT0gbnVsbDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VEaWFnbm9zdGljU3RlcCgpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlRGlhZ25vc3RpY0JheSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGJheSA9IHRoaXMuYmF5c1t0aGlzLmFjdGl2ZURpYWdub3N0aWNCYXldO1xuICAgIGNvbnN0IGZhdWx0ID0gYmF5LmZhdWx0O1xuICAgIGlmICghZmF1bHQgfHwgZmF1bHQucmVzb2x2ZWQpIHJldHVybiBmYWxzZTtcblxuICAgIGZhdWx0LnN0ZXBJbmRleCArPSAxO1xuICAgIGlmIChmYXVsdC5zdGVwSW5kZXggPj0gMykge1xuICAgICAgZmF1bHQucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgYmF5LmZhdWx0ID0gbnVsbDtcbiAgICAgIHRoaXMuZmF1bHRzRml4ZWQgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgY29uc3QgZml4ZWRCYXkgPSBiYXkuaWQ7XG4gICAgICB0aGlzLmFjdGl2ZURpYWdub3N0aWNCYXkgPSBudWxsO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSB0aGlzLmFjdGl2ZUNvbmNlcHQgIT09IG51bGw7XG4gICAgICB0aGlzLmVtaXQoJ2ZhdWx0UmVzb2x2ZWQnLCBmaXhlZEJheSk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGdldFJodUNvdW50KGJheUlkOiBCYXlJZCk6IG51bWJlciB7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaHVzKSB7XG4gICAgICBpZiAoci5iYXlJZCA9PT0gYmF5SWQpIGNvdW50Kys7XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHB1YmxpYyBhZGp1c3RMb3V2ZXIoYmF5SWQ6IEJheUlkLCBkZWx0YTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBiYXkgPSB0aGlzLmJheXNbYmF5SWRdO1xuICAgIGlmIChiYXkuZmF1bHQgJiYgYmF5LmZhdWx0LnR5cGUgPT09ICdqYW1tZWRfbG91dmVyJyAmJiAhYmF5LmZhdWx0LnJlc29sdmVkKSB7XG4gICAgICB0aGlzLm9wZW5EaWFnbm9zdGljKGJheUlkKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDQsIGJheS5sb3V2ZXJTdGVwICsgZGVsdGEpKTtcbiAgICBpZiAobmV4dCA9PT0gYmF5LmxvdXZlclN0ZXApIHJldHVybiBmYWxzZTtcbiAgICBiYXkubG91dmVyU3RlcCA9IG5leHQ7XG4gICAgaWYgKHRoaXMuY3VycmVudFBoYXNlLmlkICE9PSAndHV0b3JpYWwnKSB7XG4gICAgICB0aGlzLmxvdXZlck1vdmVzICs9IDE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWwuYWRqdXN0ZWRMb3V2ZXIgPSB0cnVlO1xuICAgICAgdGhpcy5jaGVja1R1dG9yaWFsQ29tcGxldGUoKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRMb3V2ZXIoYmF5SWQ6IEJheUlkLCBzdGVwOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBiYXkgPSB0aGlzLmJheXNbYmF5SWRdO1xuICAgIHJldHVybiB0aGlzLmFkanVzdExvdXZlcihiYXlJZCwgc3RlcCAtIGJheS5sb3V2ZXJTdGVwKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3ZlUmh1KHJodUlkOiBzdHJpbmcsIHRhcmdldEJheTogQmF5SWQgfCBudWxsKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCByaHUgPSB0aGlzLnJodXMuZmluZCgocikgPT4gci5pZCA9PT0gcmh1SWQpO1xuICAgIGlmICghcmh1KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHJodS5iYXlJZCA9PT0gdGFyZ2V0QmF5KSByZXR1cm4gZmFsc2U7XG4gICAgcmh1LmJheUlkID0gdGFyZ2V0QmF5O1xuICAgIGlmICh0aGlzLmN1cnJlbnRQaGFzZS5pZCA9PT0gJ3R1dG9yaWFsJyAmJiB0YXJnZXRCYXkgIT09IG51bGwpIHtcbiAgICAgIHRoaXMudHV0b3JpYWwubW92ZWRSaHUgPSB0cnVlO1xuICAgICAgdGhpcy5jaGVja1R1dG9yaWFsQ29tcGxldGUoKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVIZWF0bWFwKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuaGVhdG1hcEVuYWJsZWQgPSAhdGhpcy5oZWF0bWFwRW5hYmxlZDtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmN1cnJlbnRQaGFzZS5pZCA9PT0gJ3R1dG9yaWFsJyAmJiB0aGlzLmhlYXRtYXBFbmFibGVkKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsLnRvZ2dsZWRIZWF0bWFwID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2hlY2tUdXRvcmlhbENvbXBsZXRlKCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRoaXMuaGVhdG1hcEVuYWJsZWQ7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVCb29zdChiYXlJZDogQmF5SWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmJhdHRlcnkgPCAyMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGJheSA9IHRoaXMuYmF5c1tiYXlJZF07XG4gICAgaWYgKGJheS5ib29zdFRpbWVyID4gMikgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5iYXR0ZXJ5ID0gTWF0aC5tYXgoMCwgdGhpcy5iYXR0ZXJ5IC0gMjApO1xuICAgIGJheS5ib29zdFRpbWVyID0gNy4wO1xuICAgIGlmICh0aGlzLmN1cnJlbnRQaGFzZS5pZCA9PT0gJ3R1dG9yaWFsJykge1xuICAgICAgdGhpcy50dXRvcmlhbC51c2VkQm9vc3QgPSB0cnVlO1xuICAgICAgdGhpcy5jaGVja1R1dG9yaWFsQ29tcGxldGUoKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVQYXVzZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMudXNlclBhdXNlZCA9ICF0aGlzLnVzZXJQYXVzZWQ7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdGhpcy51c2VyUGF1c2VkO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1R1dG9yaWFsQ29tcGxldGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3VycmVudFBoYXNlLmlkICE9PSAndHV0b3JpYWwnKSByZXR1cm47XG4gICAgY29uc3QgdCA9IHRoaXMudHV0b3JpYWw7XG4gICAgaWYgKHQuYWRqdXN0ZWRMb3V2ZXIgJiYgdC5tb3ZlZFJodSAmJiB0LnRvZ2dsZWRIZWF0bWFwICYmIHQudXNlZEJvb3N0KSB7XG4gICAgICAvLyBSZWZ1bmQgdHV0b3JpYWwgYmF0dGVyeSAmIHJlc2V0IHdlYXIgYmVmb3JlIHJlYWwgbWlzc2lvbiBiZWdpbnNcbiAgICAgIHRoaXMuYmF0dGVyeSA9IDEwMDtcbiAgICAgIHRoaXMubG91dmVyTW92ZXMgPSAwO1xuICAgICAgdGhpcy5pbnRlZ3JpdHkgPSAxMDA7XG4gICAgICB0aGlzLmFkdmFuY2VQaGFzZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVBoYXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2VJbmRleCArPSAxO1xuICAgIHRoaXMucGhhc2VUaW1lID0gMDtcblxuICAgIGlmICh0aGlzLnBoYXNlSW5kZXggPj0gTUlTU0lPTl9QSEFTRVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmZpbmlzaE1pc3Npb24odHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gR2VudGx5IHN0YWJpbGl6ZSBiYXkgdGVtcGVyYXR1cmVzIHNsaWdodGx5IGJldHdlZW4gbWlzc2lvbiBsZWdzXG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfSURTKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5iYXlzW2lkXTtcbiAgICAgIGIuZmF1bHQgPSBudWxsO1xuICAgICAgYi5ib29zdFRpbWVyID0gMDtcbiAgICAgIGIudGVtcCA9IE1hdGgubWF4KDEyLCBNYXRoLm1pbigyMywgYi50ZW1wKSk7XG4gICAgICBiLmRpc3BsYXllZFRlbXAgPSBiLnRlbXA7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdwaGFzZUNoYW5nZWQnLCB0aGlzLmN1cnJlbnRQaGFzZSk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdCh0aGlzLmN1cnJlbnRQaGFzZS5pbnRyb0NvbmNlcHRJZCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcblxuICAgIC8vIEFsd2F5cyBzbW9vdGhseSBhbmltYXRlIGxvdXZlciBibGFkZSBhbmdsZXMgZXZlbiBpZiBwYXVzZWQgbGlnaHRseVxuICAgIGZvciAoY29uc3QgaWQgb2YgQkFZX0lEUykge1xuICAgICAgY29uc3QgYmF5ID0gdGhpcy5iYXlzW2lkXTtcbiAgICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gYmF5LmxvdXZlclN0ZXAgLyA0O1xuICAgICAgYmF5LmxvdXZlckFuZ2xlICs9ICh0YXJnZXRBbmdsZSAtIGJheS5sb3V2ZXJBbmdsZSkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA5KTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuaXNSdW5uaW5nKSByZXR1cm47XG5cbiAgICB0aGlzLnRvdGFsRWxhcHNlZCArPSBjbGFtcGVkRHQ7XG4gICAgdGhpcy5zZW5zb3JEcmlmdENsb2NrICs9IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy53YXJuaW5nQ29vbGRvd24gPiAwKSB0aGlzLndhcm5pbmdDb29sZG93biAtPSBjbGFtcGVkRHQ7XG5cbiAgICBjb25zdCBwaGFzZSA9IHRoaXMuY3VycmVudFBoYXNlO1xuICAgIGlmIChwaGFzZS5pZCAhPT0gJ3R1dG9yaWFsJykge1xuICAgICAgdGhpcy5waGFzZVRpbWUgKz0gY2xhbXBlZER0O1xuICAgIH1cblxuICAgIC8vIENoZWNrIHNjcmlwdGVkIGV2ZW50IGNvbmNlcHRzXG4gICAgY29uc3QgZXYgPSB0aGlzLmFjdGl2ZUV2ZW50O1xuICAgIGlmIChldiAmJiBldi5jb25jZXB0SWQgJiYgIXRoaXMuc2hvd25Db25jZXB0cy5oYXMoZXYuY29uY2VwdElkKSkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdChldi5jb25jZXB0SWQpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHNjcmlwdGVkIGZhdWx0IHRyaWdnZXJcbiAgICBpZiAoXG4gICAgICBwaGFzZS5mYXVsdFRyaWdnZXIgJiZcbiAgICAgICF0aGlzLmZhdWx0U3Bhd25lZEZvclBoYXNlLmhhcyhwaGFzZS5pZCkgJiZcbiAgICAgIHRoaXMucGhhc2VQcm9ncmVzcyA+PSBwaGFzZS5mYXVsdFRyaWdnZXIuYXRSYXRpb1xuICAgICkge1xuICAgICAgdGhpcy5mYXVsdFNwYXduZWRGb3JQaGFzZS5hZGQocGhhc2UuaWQpO1xuICAgICAgY29uc3QgeyBiYXlJZCwgdHlwZSB9ID0gcGhhc2UuZmF1bHRUcmlnZ2VyO1xuICAgICAgY29uc3QgZmF1bHQ6IEZhdWx0U3RhdGUgPSB7XG4gICAgICAgIHR5cGUsXG4gICAgICAgIGJheUlkLFxuICAgICAgICBzdGVwSW5kZXg6IDAsXG4gICAgICAgIHJlc29sdmVkOiBmYWxzZVxuICAgICAgfTtcbiAgICAgIHRoaXMuYmF5c1tiYXlJZF0uZmF1bHQgPSBmYXVsdDtcbiAgICAgIHRoaXMuZW1pdCgnZmF1bHQnLCBmYXVsdCk7XG4gICAgfVxuXG4gICAgLy8gVGhlcm1hbCBwaHlzaWNzIHVwZGF0ZSBmb3IgZWFjaCBiYXlcbiAgICBjb25zdCBhbWIgPSB0aGlzLmFtYmllbnRUZW1wO1xuICAgIGxldCBjcml0aWNhbFRoaXNGcmFtZSA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCBpZCBvZiBCQVlfSURTKSB7XG4gICAgICBjb25zdCBiYXkgPSB0aGlzLmJheXNbaWRdO1xuICAgICAgY29uc3Qgcmh1Q291bnQgPSB0aGlzLmdldFJodUNvdW50KGlkKTtcblxuICAgICAgaWYgKGJheS5ib29zdFRpbWVyID4gMCkge1xuICAgICAgICBiYXkuYm9vc3RUaW1lciA9IE1hdGgubWF4KDAsIGJheS5ib29zdFRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZXZEZWx0YSA9IGV2Py5iYXlIZWF0RGVsdGFzW2lkXSA/PyAwO1xuICAgICAgYmF5LmV2ZW50SGVhdERlbHRhID0gZXZEZWx0YTtcblxuICAgICAgLy8gSGVhdCBpbnB1dHMgKFx1MDBCMEMvcyBlcXVpdmFsZW50IGJlZm9yZSB0aGVybWFsIG1hc3MpXG4gICAgICBjb25zdCByaHVIZWF0ID0gcmh1Q291bnQgKiAxLjQ1O1xuICAgICAgY29uc3QgYm9vc3RIZWF0ID0gYmF5LmJvb3N0VGltZXIgPiAwID8gNC4yIDogMDtcbiAgICAgIGNvbnN0IGhlYXRJbiA9IGJheS5iYXNlSGVhdCArIHJodUhlYXQgKyBib29zdEhlYXQgKyBldkRlbHRhO1xuXG4gICAgICAvLyBWYWN1dW0gaW5zdWxhdGlvbjogTUxJIGdvbGQgZm9pbCBrZWVwcyBwYXNzaXZlIGxlYWsgdGlueTtcbiAgICAgIC8vIG1vdG9yaXplZCBsb3V2ZXJzIHJhZGlhdGUgaGVhdCBwcm9wb3J0aW9uYWxseSB0byBvcGVubmVzcyBhbmQgZGVsdGEtVCB0byBkZWVwIHNwYWNlLlxuICAgICAgY29uc3QgdGVtcEFib3ZlU3BhY2UgPSBNYXRoLm1heCgyMCwgYmF5LnRlbXAgLSBhbWIpO1xuICAgICAgY29uc3QgbWxpTGVhayA9IHRlbXBBYm92ZVNwYWNlICogMC4wMDUyO1xuICAgICAgY29uc3QgbG91dmVyUmFkaWF0aW9uID0gYmF5LmxvdXZlckFuZ2xlICogdGVtcEFib3ZlU3BhY2UgKiAwLjAyMjtcblxuICAgICAgY29uc3QgdGhlcm1hbE1hc3MgPSAyLjY7XG4gICAgICBjb25zdCBkVCA9IChoZWF0SW4gLSBtbGlMZWFrIC0gbG91dmVyUmFkaWF0aW9uKSAvIHRoZXJtYWxNYXNzO1xuXG4gICAgICBiYXkudGVtcCA9IE1hdGgubWF4KC00MCwgTWF0aC5taW4oNjUsIGJheS50ZW1wICsgZFQgKiBjbGFtcGVkRHQpKTtcblxuICAgICAgLy8gRHVyaW5nIHR1dG9yaWFsLCBjbGFtcCBnZW50bHkgc28gcGxheWVycyBjYW4gZXhwbG9yZSBzYWZlbHkgd2l0aG91dCBmYWlsaW5nXG4gICAgICBpZiAocGhhc2UuaWQgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgICAgYmF5LnRlbXAgPSBNYXRoLm1heCg3LCBNYXRoLm1pbigyOCwgYmF5LnRlbXApKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGlzcGxheWVkIHRlbXBlcmF0dXJlIHdvYmJsZXMgaWYgdGhlcm1pc3RvciBzZW5zb3IgZHJpZnQgZmF1bHQgaXMgYWN0aXZlXG4gICAgICBpZiAoYmF5LmZhdWx0ICYmIGJheS5mYXVsdC50eXBlID09PSAnc2Vuc29yX2RyaWZ0JyAmJiAhYmF5LmZhdWx0LnJlc29sdmVkKSB7XG4gICAgICAgIGJheS5kaXNwbGF5ZWRUZW1wID0gYmF5LnRlbXAgKyBNYXRoLnNpbih0aGlzLnNlbnNvckRyaWZ0Q2xvY2sgKiA1LjIpICogOS41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYmF5LmRpc3BsYXllZFRlbXAgPSBiYXkudGVtcDtcbiAgICAgIH1cblxuICAgICAgLy8gU2NvcmluZyAmIGludGVncml0eSB0cmFja2luZyAobm9uLXR1dG9yaWFsIHBoYXNlcylcbiAgICAgIGlmIChwaGFzZS5pZCAhPT0gJ3R1dG9yaWFsJykge1xuICAgICAgICB0aGlzLnRvdGFsQmF5U2Vjb25kcyArPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChiYXkudGVtcCA+PSBPUFRJTUFMX01JTl9URU1QICYmIGJheS50ZW1wIDw9IE9QVElNQUxfTUFYX1RFTVApIHtcbiAgICAgICAgICB0aGlzLm9wdGltYWxCYXlTZWNvbmRzICs9IGNsYW1wZWREdDtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IGNsYW1wZWREdCAqIDg7XG4gICAgICAgIH0gZWxzZSBpZiAoYmF5LnRlbXAgPCBDUklUSUNBTF9NSU5fVEVNUCB8fCBiYXkudGVtcCA+IENSSVRJQ0FMX01BWF9URU1QKSB7XG4gICAgICAgICAgY3JpdGljYWxUaGlzRnJhbWUgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5pbnRlZ3JpdHkgLSBjbGFtcGVkRHQgKiAzLjgpO1xuICAgICAgICAgIGlmICh0aGlzLndhcm5pbmdDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLndhcm5pbmdDb29sZG93biA9IDMuMjtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnd2FybmluZycsIGlkLCBiYXkudGVtcCA8IENSSVRJQ0FMX01JTl9URU1QID8gJ2NvbGQnIDogJ2hvdCcpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghY3JpdGljYWxUaGlzRnJhbWUgJiYgcGhhc2UuaWQgIT09ICd0dXRvcmlhbCcgJiYgdGhpcy5pbnRlZ3JpdHkgPCAxMDApIHtcbiAgICAgIC8vIFRpbnkgc2VsZi1zdGFiaWxpemF0aW9uIHdoZW4gYWxsIGJheXMgYXJlIG91dCBvZiBjcml0aWNhbCBkYW5nZXJcbiAgICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmludGVncml0eSArIGNsYW1wZWREdCAqIDAuMzUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmludGVncml0eSA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaE1pc3Npb24oZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChwaGFzZS5pZCAhPT0gJ3R1dG9yaWFsJyAmJiB0aGlzLnBoYXNlVGltZSA+PSBwaGFzZS5kdXJhdGlvblNlYykge1xuICAgICAgdGhpcy5hZHZhbmNlUGhhc2UoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZVJlcG9ydCh2aWN0b3J5OiBib29sZWFuKTogRW5naW5lZXJpbmdSZXBvcnQge1xuICAgIGNvbnN0IG9wdGltYWxQZXJjZW50ID1cbiAgICAgIHRoaXMudG90YWxCYXlTZWNvbmRzID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoKHRoaXMub3B0aW1hbEJheVNlY29uZHMgLyB0aGlzLnRvdGFsQmF5U2Vjb25kcykgKiAxMDApXG4gICAgICAgIDogMTAwO1xuICAgIGNvbnN0IGJhdHRlcnlQZXJjZW50ID0gTWF0aC5yb3VuZCh0aGlzLmJhdHRlcnkpO1xuICAgIC8vIElkZWFsIGxvdXZlciBtb3ZlcyBvdmVyIDMgcGhhc2VzIGlzIDw9IDI0OyBleGNlc3MgcmVkdWNlcyBlZmZpY2llbmN5IHNsaWdodGx5XG4gICAgY29uc3QgbG91dmVyRWZmaWNpZW5jeSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgMTAwIC0gTWF0aC5tYXgoMCwgdGhpcy5sb3V2ZXJNb3ZlcyAtIDIyKSAqIDIuNSkpO1xuXG4gICAgY29uc3QgY29tcG9zaXRlID1cbiAgICAgIG9wdGltYWxQZXJjZW50ICogMC41ICsgYmF0dGVyeVBlcmNlbnQgKiAwLjI1ICsgbG91dmVyRWZmaWNpZW5jeSAqIDAuMjUgKyAodmljdG9yeSA/IDAgOiAtMzUpO1xuXG4gICAgbGV0IGdyYWRlOiBFbmdpbmVlcmluZ1JlcG9ydFsnZ3JhZGUnXSA9ICdDJztcbiAgICBpZiAodmljdG9yeSAmJiBjb21wb3NpdGUgPj0gODgpIGdyYWRlID0gJ1MnO1xuICAgIGVsc2UgaWYgKHZpY3RvcnkgJiYgY29tcG9zaXRlID49IDc2KSBncmFkZSA9ICdBJztcbiAgICBlbHNlIGlmICh2aWN0b3J5ICYmIGNvbXBvc2l0ZSA+PSA2MikgZ3JhZGUgPSAnQic7XG4gICAgZWxzZSBpZiAodmljdG9yeSkgZ3JhZGUgPSAnQyc7XG4gICAgZWxzZSBncmFkZSA9ICdEJztcblxuICAgIGNvbnN0IGZpbmFsU2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgICAgdGhpcy5zY29yZSArIGJhdHRlcnlQZXJjZW50ICogNiArIGxvdXZlckVmZmljaWVuY3kgKiA1ICsgKHZpY3RvcnkgPyA1MDAgOiAwKVxuICAgICk7XG5cbiAgICBjb25zdCBzdW1tYXJ5ID0gdmljdG9yeVxuICAgICAgPyBncmFkZSA9PT0gJ1MnXG4gICAgICAgID8gJ01hc3RlciBEZWVwLVNwYWNlIFRoZXJtYWwgRW5naW5lZXIhJ1xuICAgICAgICA6IGdyYWRlID09PSAnQSdcbiAgICAgICAgICA/ICdTdGVsbGFyIE91dGVyLVN5c3RlbSBUaGVybWFsIENvbnRyb2whJ1xuICAgICAgICAgIDogJ1BsdXRvIEZseWJ5IERhdGEgU3VjY2Vzc2Z1bGx5IFJldHVybmVkISdcbiAgICAgIDogJ1RoZXJtYWwgTGltaXRzIEV4Y2VlZGVkIFx1MjAxNCBTYWZlIE1vZGUgRW5nYWdlZCc7XG5cbiAgICBjb25zdCBkZXRhaWwgPSB2aWN0b3J5XG4gICAgICA/IGBZb3UgZ3VpZGVkIHRoZSBwcm9iZSBhY3Jvc3MgNDAgQVUgdG8gUGx1dG8gd2hpbGUga2VlcGluZyBlbGVjdHJvbmljcyBpbiB0aGUgMTBcdTIwMTMyNVx1MDBCMEMgc2FmZSB6b25lICR7b3B0aW1hbFBlcmNlbnR9JSBvZiB0aGUgbWlzc2lvbiB3aXRoICR7YmF0dGVyeVBlcmNlbnR9JSByZXNlcnZlIHBvd2VyIGxlZnQuYFxuICAgICAgOiAnRXh0cmVtZSB0ZW1wZXJhdHVyZXMgdHJpZ2dlcmVkIHNwYWNlY3JhZnQgc2FmZSBtb2RlLiBUcnkgY2xvc2luZyBsb3V2ZXJzIHNvb25lciBkdXJpbmcgZWNsaXBzZXMgYW5kIHJvdXRpbmcgUkhVcyB0byBjb2xkIGJheXMhJztcblxuICAgIHJldHVybiB7XG4gICAgICB2aWN0b3J5LFxuICAgICAgZ3JhZGUsXG4gICAgICBzY29yZTogZmluYWxTY29yZSxcbiAgICAgIG9wdGltYWxQZXJjZW50LFxuICAgICAgbG91dmVyTW92ZXM6IHRoaXMubG91dmVyTW92ZXMsXG4gICAgICBiYXR0ZXJ5UGVyY2VudCxcbiAgICAgIGZhdWx0c0ZpeGVkOiB0aGlzLmZhdWx0c0ZpeGVkLFxuICAgICAgc3VtbWFyeSxcbiAgICAgIGRldGFpbFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaE1pc3Npb24odmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgY29uc3QgcmVwb3J0ID0gdGhpcy5jb21wdXRlUmVwb3J0KHZpY3RvcnkpO1xuICAgIHRoaXMuc2NvcmUgPSByZXBvcnQuc2NvcmU7XG4gICAgdGhpcy5lbWl0KCdnYW1lb3ZlcicsIHJlcG9ydCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERJQUdOT1NUSUNfU0NSSVBUUywgR0xPU1NBUllfVEVSTVMgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuaW1wb3J0IHsgVGhlcm1hbFNpbSB9IGZyb20gJy4uL3NpbS9UaGVybWFsU2ltJztcbmltcG9ydCB7IEJheUlkLCBDb25jZXB0Q2FyZCwgRW5naW5lZXJpbmdSZXBvcnQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IFRoZXJtYWxTaW07XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kTWFuYWdlcjtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBldmVudEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1iYW5uZXInKSE7XG4gIHByaXZhdGUgYmFubmVyVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhbm5lci10YWcnKSE7XG4gIHByaXZhdGUgYmFubmVyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItdGV4dCcpITtcbiAgcHJpdmF0ZSBidG5Ta2lwVHV0b3JpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0b3JpYWwnKSE7XG5cbiAgcHJpdmF0ZSBodWRQaGFzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGhhc2UnKSE7XG4gIHByaXZhdGUgaHVkRGlzdGFuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRpc3RhbmNlJykhO1xuICBwcml2YXRlIGh1ZEFtYmllbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFtYmllbnQnKSE7XG4gIHByaXZhdGUgaHVkUHJvZ3Jlc3NMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MtbGFiZWwnKSE7XG4gIHByaXZhdGUgaHVkUHJvZ3Jlc3NGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcy1maWxsJykhO1xuXG4gIHByaXZhdGUgYnRuRGlhZ25vc3RpYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlhZ25vc3RpYycpITtcbiAgcHJpdmF0ZSBidG5IZWF0bWFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWF0bWFwJykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIGJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpITtcblxuICBwcml2YXRlIGJhdHRlcnlDZWxscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXR0ZXJ5LWNlbGxzJykhO1xuICBwcml2YXRlIGh1ZEJhdHRlcnlQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhdHRlcnktcGN0JykhO1xuICBwcml2YXRlIGh1ZEludGVncml0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaW50ZWdyaXR5JykhO1xuICBwcml2YXRlIGh1ZE1vdmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb3ZlcycpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG5cbiAgcHJpdmF0ZSBib29zdEJ0bnM6IFJlY29yZDxCYXlJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+ID0ge1xuICAgIGNvbXB1dGVyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJvb3N0LWNvbXB1dGVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgc2NpZW5jZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ib29zdC1zY2llbmNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgY29tbXM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYm9vc3QtY29tbXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudFxuICB9O1xuXG4gIHByaXZhdGUgb3ZlcmxheVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktdGl0bGUnKSE7XG4gIHByaXZhdGUgb3ZlcmxheUNvbmNlcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1jb25jZXB0JykhO1xuICBwcml2YXRlIGNvbmNlcHRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZXllYnJvdycpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdFRha2Vhd2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGFrZWF3YXknKSE7XG5cbiAgcHJpdmF0ZSBvdmVybGF5RGlhZ25vc3RpYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LWRpYWdub3N0aWMnKSE7XG4gIHByaXZhdGUgZGlhZ1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWctdGl0bGUnKSE7XG4gIHByaXZhdGUgZGlhZ0Rlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhZy1kZXNjJykhO1xuICBwcml2YXRlIGRpYWdTdGVwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFnLXN0ZXBzJykhO1xuXG4gIHByaXZhdGUgb3ZlcmxheUdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktZ2xvc3NhcnknKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG5cbiAgcHJpdmF0ZSBvdmVybGF5RGVicmllZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LWRlYnJpZWYnKSE7XG4gIHByaXZhdGUgZGVicmllZkV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi1leWVicm93JykhO1xuICBwcml2YXRlIGRlYnJpZWZUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLXRpdGxlJykhO1xuICBwcml2YXRlIGRlYnJpZWZHcmFkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLWdyYWRlJykhO1xuICBwcml2YXRlIGRlYnJpZWZTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBkZWJyaWVmU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtc3ViJykhO1xuICBwcml2YXRlIG1ldHJpY09wdGltYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0cmljLW9wdGltYWwnKSE7XG4gIHByaXZhdGUgbWV0cmljTW92ZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0cmljLW1vdmVzJykhO1xuICBwcml2YXRlIG1ldHJpY0JhdHRlcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0cmljLWJhdHRlcnknKSE7XG4gIHByaXZhdGUgbWV0cmljU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0cmljLXNjb3JlJykhO1xuXG4gIHByaXZhdGUgZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogVGhlcm1hbFNpbSwgc291bmQ6IFNvdW5kTWFuYWdlcikge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmJpbmRTaW1FdmVudHMoKTtcbiAgICB0aGlzLnN0YXJ0VWlTeW5jTG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9IEdMT1NTQVJZX1RFUk1TLm1hcChcbiAgICAgIChnKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2cudGVybX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtnLmRlZn08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgKS5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXR1dG9yaWFsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aScsIDAuOCk7XG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TWlzc2lvbihmYWxzZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWRpcmVjdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWknLCAwLjgpO1xuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydE1pc3Npb24odHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNraXBUdXRvcmlhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWknLCAwLjcpO1xuICAgICAgdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpJywgMC43KTtcbiAgICAgIHRoaXMub3ZlcmxheUNvbmNlcHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZWF0bWFwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aScsIDAuNzUsIDEuMSk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVIZWF0bWFwKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aScsIDAuNyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IHRydWU7XG4gICAgICB0aGlzLnNpbS5tb2RhbE9wZW4gPSB0cnVlO1xuICAgICAgdGhpcy5vdmVybGF5R2xvc3NhcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aScsIDAuNyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5vdmVybGF5R2xvc3NhcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5tb2RhbE9wZW4gPSB0aGlzLnNpbS5hY3RpdmVDb25jZXB0ICE9PSBudWxsIHx8IHRoaXMuc2ltLmFjdGl2ZURpYWdub3N0aWNCYXkgIT09IG51bGw7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWknLCAwLjY1KTtcbiAgICAgIGNvbnN0IHBhdXNlZCA9IHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB0aGlzLmJ0blBhdXNlLnRleHRDb250ZW50ID0gcGF1c2VkID8gJ1x1MjVCNicgOiAnXHUyM0Y4JztcbiAgICAgIHRoaXMuYnRuUGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcGF1c2VkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRGlhZ25vc3RpYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGYgPSB0aGlzLnNpbS5hY3RpdmVGYXVsdDtcbiAgICAgIGlmIChmKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgndWknLCAwLjc1KTtcbiAgICAgICAgdGhpcy5zaW0ub3BlbkRpYWdub3N0aWMoZi5iYXlJZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpYWctY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpJywgMC42KTtcbiAgICAgIHRoaXMub3ZlcmxheURpYWdub3N0aWMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5jbG9zZURpYWdub3N0aWMoKTtcbiAgICB9KTtcblxuICAgIChbJ2NvbXB1dGVyJywgJ3NjaWVuY2UnLCAnY29tbXMnXSBhcyBCYXlJZFtdKS5mb3JFYWNoKChiYXlJZCkgPT4ge1xuICAgICAgdGhpcy5ib29zdEJ0bnNbYmF5SWRdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0uYWN0aXZhdGVCb29zdChiYXlJZCkpIHtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ2Jvb3N0JywgMC44NSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpJywgMC44KTtcbiAgICAgIHRoaXMub3ZlcmxheURlYnJpZWYuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydE1pc3Npb24oZmFsc2UpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU2ltRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLm9uKCdjb25jZXB0JywgKGNhcmQ6IENvbmNlcHRDYXJkKSA9PiB7XG4gICAgICB0aGlzLnNob3dDb25jZXB0KGNhcmQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3BoYXNlQ2hhbmdlZCcsIChwaGFzZSkgPT4ge1xuICAgICAgaWYgKHBoYXNlLmlkICE9PSAndHV0b3JpYWwnKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgncGhhc2VfZG9uZScsIDAuOCk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNOb3coKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdmYXVsdCcsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnd2FybmluZycsIDAuOSk7XG4gICAgICB0aGlzLnN5bmNOb3coKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdmYXVsdFJlc29sdmVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdyZXBhaXJfZG9uZScsIDAuOSk7XG4gICAgICB0aGlzLm92ZXJsYXlEaWFnbm9zdGljLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTm93KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignd2FybmluZycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnd2FybmluZycsIDAuNzUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2dhbWVvdmVyJywgKHJlcG9ydDogRW5naW5lZXJpbmdSZXBvcnQpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheShyZXBvcnQudmljdG9yeSA/ICdwaGFzZV9kb25lJyA6ICd3YXJuaW5nJywgMC45KTtcbiAgICAgIHRoaXMuc2hvd0RlYnJpZWYocmVwb3J0KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnN5bmNOb3coKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHQoY2FyZDogQ29uY2VwdENhcmQpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRFeWVicm93LnRleHRDb250ZW50ID0gY2FyZC5leWVicm93O1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LmlubmVySFRNTCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRUYWtlYXdheS5pbm5lckhUTUwgPSBjYXJkLnRha2Vhd2F5O1xuICAgIHRoaXMub3ZlcmxheUNvbmNlcHQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRpYWdub3N0aWNNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBiYXlJZCA9IHRoaXMuc2ltLmFjdGl2ZURpYWdub3N0aWNCYXk7XG4gICAgaWYgKCFiYXlJZCkge1xuICAgICAgdGhpcy5vdmVybGF5RGlhZ25vc3RpYy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgYmF5ID0gdGhpcy5zaW0uYmF5c1tiYXlJZF07XG4gICAgY29uc3QgZmF1bHQgPSBiYXkuZmF1bHQ7XG4gICAgaWYgKCFmYXVsdCB8fCBmYXVsdC5yZXNvbHZlZCkge1xuICAgICAgdGhpcy5vdmVybGF5RGlhZ25vc3RpYy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzY3JpcHQgPSBESUFHTk9TVElDX1NDUklQVFNbZmF1bHQudHlwZV07XG4gICAgdGhpcy5kaWFnVGl0bGUudGV4dENvbnRlbnQgPSBgJHtzY3JpcHQudGl0bGV9ICgke2JheS5zaG9ydE5hbWV9KWA7XG4gICAgdGhpcy5kaWFnRGVzYy50ZXh0Q29udGVudCA9IHNjcmlwdC5kZXNjcmlwdGlvbjtcblxuICAgIHRoaXMuZGlhZ1N0ZXBzLmlubmVySFRNTCA9ICcnO1xuICAgIHNjcmlwdC5zdGVwcy5mb3JFYWNoKChzdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBkb25lID0gaWR4IDwgZmF1bHQuc3RlcEluZGV4O1xuICAgICAgY29uc3QgYWN0aXZlID0gaWR4ID09PSBmYXVsdC5zdGVwSW5kZXg7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSBgZGlhZy1zdGVwJHtkb25lID8gJyBkb25lJyA6IGFjdGl2ZSA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhZy1zdGVwLXRleHRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImRpYWctc3RlcC1udW1cIj4ke3N0LmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAke3N0LmRldGFpbH1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgICAgIGJ0bi5zdHlsZS5taW5IZWlnaHQgPSAnMzhweCc7XG4gICAgICAgIGJ0bi5zdHlsZS5wYWRkaW5nID0gJzhweCAxNHB4JztcbiAgICAgICAgYnRuLnN0eWxlLmZvbnRTaXplID0gJzEzcHgnO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBzdC5hY3Rpb25MYWJlbDtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc291bmQucGxheSgncmVwYWlyX3N0ZXAnLCAwLjg1KTtcbiAgICAgICAgICB0aGlzLnNpbS5hZHZhbmNlRGlhZ25vc3RpY1N0ZXAoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGRpdi5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfSBlbHNlIGlmIChkb25lKSB7XG4gICAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgdGFnLnN0eWxlLmNvbG9yID0gJyMzNGQzOTknO1xuICAgICAgICB0YWcuc3R5bGUuZm9udFdlaWdodCA9ICc3MDAnO1xuICAgICAgICB0YWcudGV4dENvbnRlbnQgPSAnXHUyNzEzIERPTkUnO1xuICAgICAgICBkaXYuYXBwZW5kQ2hpbGQodGFnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGlhZ1N0ZXBzLmFwcGVuZENoaWxkKGRpdik7XG4gICAgfSk7XG5cbiAgICB0aGlzLm92ZXJsYXlEaWFnbm9zdGljLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RGVicmllZihyZXBvcnQ6IEVuZ2luZWVyaW5nUmVwb3J0KTogdm9pZCB7XG4gICAgdGhpcy5kZWJyaWVmRXllYnJvdy50ZXh0Q29udGVudCA9IHJlcG9ydC52aWN0b3J5XG4gICAgICA/ICdQTFVUTyBFTkNPVU5URVIgQ09NUExFVEUgXHUyMDIyIDQwIEFVJ1xuICAgICAgOiAnVEhFUk1BTCBTQUZFIE1PREUgVFJJR0dFUkVEJztcbiAgICB0aGlzLmRlYnJpZWZUaXRsZS50ZXh0Q29udGVudCA9IHJlcG9ydC52aWN0b3J5ID8gJ0VuZ2luZWVyaW5nIFJhdGluZyBSZXBvcnQnIDogJ01pc3Npb24gU2NydWJiZWQnO1xuICAgIHRoaXMuZGVicmllZkdyYWRlLnRleHRDb250ZW50ID0gcmVwb3J0LmdyYWRlO1xuICAgIHRoaXMuZGVicmllZlN1bW1hcnkudGV4dENvbnRlbnQgPSByZXBvcnQuc3VtbWFyeTtcbiAgICB0aGlzLmRlYnJpZWZTdWIudGV4dENvbnRlbnQgPSByZXBvcnQuZGV0YWlsO1xuICAgIHRoaXMubWV0cmljT3B0aW1hbC50ZXh0Q29udGVudCA9IGAke3JlcG9ydC5vcHRpbWFsUGVyY2VudH0lYDtcbiAgICB0aGlzLm1ldHJpY01vdmVzLnRleHRDb250ZW50ID0gYCR7cmVwb3J0LmxvdXZlck1vdmVzfWA7XG4gICAgdGhpcy5tZXRyaWNCYXR0ZXJ5LnRleHRDb250ZW50ID0gYCR7cmVwb3J0LmJhdHRlcnlQZXJjZW50fSVgO1xuICAgIHRoaXMubWV0cmljU2NvcmUudGV4dENvbnRlbnQgPSBgJHtyZXBvcnQuc2NvcmV9YDtcbiAgICB0aGlzLm92ZXJsYXlEZWJyaWVmLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NBbGxNb2RhbHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm92ZXJsYXlDb25jZXB0LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMub3ZlcmxheUNvbmNlcHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMub3ZlcmxheUdsb3NzYXJ5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLm92ZXJsYXlHbG9zc2FyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLm1vZGFsT3BlbiA9IHRoaXMuc2ltLmFjdGl2ZUNvbmNlcHQgIT09IG51bGwgfHwgdGhpcy5zaW0uYWN0aXZlRGlhZ25vc3RpY0JheSAhPT0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY05vdygpOiB2b2lkIHtcbiAgICBjb25zdCBwbGF5aW5nID0gdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXBsYXlpbmcpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFwbGF5aW5nKTtcbiAgICB0aGlzLm92ZXJsYXlUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNpbS5zY3JlZW4gIT09ICd0aXRsZScpO1xuXG4gICAgaWYgKCFwbGF5aW5nKSB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHBoYXNlID0gdGhpcy5zaW0uY3VycmVudFBoYXNlO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQodGhpcy5zaW0ucGhhc2VQcm9ncmVzcyAqIDEwMCk7XG4gICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9IHBoYXNlLnNob3J0TmFtZTtcbiAgICB0aGlzLmh1ZERpc3RhbmNlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uZGlzdGFuY2VBdS50b0ZpeGVkKDEpfSBBVWA7XG4gICAgdGhpcy5odWRBbWJpZW50LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLnNpbS5hbWJpZW50VGVtcCl9XHUwMEIwQ2A7XG4gICAgdGhpcy5odWRQcm9ncmVzc0xhYmVsLnRleHRDb250ZW50ID1cbiAgICAgIHBoYXNlLmlkID09PSAndHV0b3JpYWwnID8gYFRhc2tzICR7TWF0aC5yb3VuZCh0aGlzLnNpbS5waGFzZVByb2dyZXNzICogNCl9LzRgIDogYFByb2dyZXNzICR7cGN0fSVgO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuXG4gICAgLy8gSGVhdG1hcCBidXR0b24gc3RhdGVcbiAgICB0aGlzLmJ0bkhlYXRtYXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaW0uaGVhdG1hcEVuYWJsZWQpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcblxuICAgIC8vIERpYWdub3N0aWMgYWxlcnQgYnV0dG9uXG4gICAgY29uc3QgYWN0aXZlRmF1bHQgPSB0aGlzLnNpbS5hY3RpdmVGYXVsdDtcbiAgICB0aGlzLmJ0bkRpYWdub3N0aWMuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWFjdGl2ZUZhdWx0KTtcblxuICAgIGlmICh0aGlzLnNpbS5hY3RpdmVEaWFnbm9zdGljQmF5ICYmICF0aGlzLmdsb3NzYXJ5T3Blbikge1xuICAgICAgdGhpcy5yZW5kZXJEaWFnbm9zdGljTW9kYWwoKTtcbiAgICB9XG5cbiAgICAvLyBFdmVudCBvciBUdXRvcmlhbCBCYW5uZXJcbiAgICBpZiAocGhhc2UuaWQgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50dXRvcmlhbDtcbiAgICAgIGxldCBuZXh0U3RlcCA9ICdBbGwgY2hlY2tzIGNvbXBsZXRlISBMYXVuY2hpbmcgdG8gSnVwaXRlci4uLic7XG4gICAgICBpZiAoIXQuYWRqdXN0ZWRMb3V2ZXIpIHtcbiAgICAgICAgbmV4dFN0ZXAgPSAnU3RlcCAxLzQ6IENsaWNrIFx1MjIxMiBDTE9TRSBvciArIE9QRU4gb24gYW55IGJheSB0byBhZGp1c3QgaXRzIHRoZXJtYWwgbG91dmVycy4nO1xuICAgICAgfSBlbHNlIGlmICghdC5tb3ZlZFJodSkge1xuICAgICAgICBuZXh0U3RlcCA9ICdTdGVwIDIvNDogRHJhZyBhIGdsb3dpbmcgUkhVIGNhcHN1bGUgZnJvbSB0aGUgRG9jayBpbnRvIGEgYmF5IChvciB0YXAgUkhVIHRoZW4gdGFwIGEgYmF5KS4nO1xuICAgICAgfSBlbHNlIGlmICghdC50b2dnbGVkSGVhdG1hcCkge1xuICAgICAgICBuZXh0U3RlcCA9ICdTdGVwIDMvNDogVGFwIFwiXHVEODNDXHVERjIxIEhlYXRtYXBcIiBpbiB0aGUgdG9wIGJhciB0byBpbnNwZWN0IGNvbG9yLWNvZGVkIHRoZXJtYWwgem9uZXMuJztcbiAgICAgIH0gZWxzZSBpZiAoIXQudXNlZEJvb3N0KSB7XG4gICAgICAgIG5leHRTdGVwID0gJ1N0ZXAgNC80OiBUYXAgYW55IFwiXHUyNkExIEhlYXRcIiBSZXNlcnZlIFBvd2VyIENlbGwgYnV0dG9uIGJlbG93IHRvIHRlc3QgYW4gZW1lcmdlbmN5IGJvb3N0ISc7XG4gICAgICB9XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTmFtZSA9ICdpbnRlcmFjdGl2ZSc7XG4gICAgICB0aGlzLmJhbm5lclRhZy50ZXh0Q29udGVudCA9ICdUVVRPUklBTCc7XG4gICAgICB0aGlzLmJhbm5lclRleHQudGV4dENvbnRlbnQgPSBuZXh0U3RlcDtcbiAgICAgIHRoaXMuYnRuU2tpcFR1dG9yaWFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0uYWN0aXZlRXZlbnQpIHtcbiAgICAgIGNvbnN0IGV2ID0gdGhpcy5zaW0uYWN0aXZlRXZlbnQ7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTmFtZSA9IGBpbnRlcmFjdGl2ZSR7ZXYudG9uZSA9PT0gJ2NvbGQnID8gJyBldmVudC1jb2xkJyA6IGV2LnRvbmUgPT09ICdob3QnID8gJyBldmVudC1ob3QnIDogJyd9YDtcbiAgICAgIHRoaXMuYmFubmVyVGFnLnRleHRDb250ZW50ID0gZXYudGFnO1xuICAgICAgdGhpcy5iYW5uZXJUZXh0LnRleHRDb250ZW50ID0gZXYubGFiZWw7XG4gICAgICB0aGlzLmJ0blNraXBUdXRvcmlhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc05hbWUgPSAnaW50ZXJhY3RpdmUnO1xuICAgICAgdGhpcy5iYW5uZXJUYWcudGV4dENvbnRlbnQgPSBwaGFzZS5zaG9ydE5hbWUudG9VcHBlckNhc2UoKTtcbiAgICAgIHRoaXMuYmFubmVyVGV4dC50ZXh0Q29udGVudCA9ICdLZWVwIGFsbCAzIGJheXMgaW5zaWRlIDEwXHUyMDEzMjVcdTAwQjBDLiBNaW5pbWl6ZSBsb3V2ZXIgYWRqdXN0bWVudHMgdG8gZWFybiBhbiBTLXJhbmshJztcbiAgICAgIHRoaXMuYnRuU2tpcFR1dG9yaWFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIEJhdHRlcnkgcmVzZXJ2ZSBjZWxscyAoNSBjZWxscyA9IDIwJSBlYWNoKVxuICAgIGNvbnN0IGZpbGxlZENvdW50ID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5iYXR0ZXJ5IC8gMjApO1xuICAgIGNvbnN0IGNlbGxzID0gdGhpcy5iYXR0ZXJ5Q2VsbHMuY2hpbGRyZW47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjZWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgY2VsbHNbaV0uY2xhc3NOYW1lID0gYGItY2VsbCR7aSA8IGZpbGxlZENvdW50ID8gKGZpbGxlZENvdW50IDw9IDIgPyAnIGxvdycgOiAnIGZpbGxlZCcpIDogJyd9YDtcbiAgICB9XG4gICAgdGhpcy5odWRCYXR0ZXJ5UGN0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLnNpbS5iYXR0ZXJ5KX0lYDtcbiAgICB0aGlzLmh1ZEJhdHRlcnlQY3QuY2xhc3NOYW1lID0gYHRlbGUtdmFsICR7dGhpcy5zaW0uYmF0dGVyeSA8PSA0MCA/ICdkYW5nZXInIDogJ2VtZXJhbGQnfWA7XG5cbiAgICBjb25zdCBjYW5Cb29zdCA9IHRoaXMuc2ltLmJhdHRlcnkgPj0gMjAgJiYgIXRoaXMuc2ltLm1vZGFsT3BlbjtcbiAgICAoWydjb21wdXRlcicsICdzY2llbmNlJywgJ2NvbW1zJ10gYXMgQmF5SWRbXSkuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIHRoaXMuYm9vc3RCdG5zW2lkXS5kaXNhYmxlZCA9ICFjYW5Cb29zdCB8fCB0aGlzLnNpbS5iYXlzW2lkXS5ib29zdFRpbWVyID4gMjtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkSW50ZWdyaXR5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLnNpbS5pbnRlZ3JpdHkpfSVgO1xuICAgIHRoaXMuaHVkSW50ZWdyaXR5LmNsYXNzTmFtZSA9IGB0ZWxlLXZhbCAke3RoaXMuc2ltLmludGVncml0eSA8IDUwID8gJ2RhbmdlcicgOiAnZW1lcmFsZCd9YDtcbiAgICB0aGlzLmh1ZE1vdmVzLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ubG91dmVyTW92ZXN9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLnNpbS5zY29yZSl9YDtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRVaVN5bmNMb29wKCk6IHZvaWQge1xuICAgIGxldCBsYXN0U3luYyA9IDA7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKG5vdyAtIGxhc3RTeW5jID49IDEyMCkge1xuICAgICAgICBsYXN0U3luYyA9IG5vdztcbiAgICAgICAgdGhpcy5zeW5jTm93KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtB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
