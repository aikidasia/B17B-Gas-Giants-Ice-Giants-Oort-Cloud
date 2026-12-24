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

  // ../tmp/pf-build-phaser-shim-gD6hlz/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-gD6hlz/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/SoundEngine.ts
  var SoundEngine = class {
    audio;
    loaded = false;
    bgmStarted = false;
    pitchEnabled = true;
    // Real-time Plasma-Wave Pitch-Shift Synthesizer nodes (attached to audio.context -> audio.sfxGain)
    plasmaOscMain = null;
    plasmaOscHarm = null;
    plasmaLfo = null;
    plasmaLfoGain = null;
    plasmaFilter = null;
    plasmaGain = null;
    plasmaRunning = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: "beyond_solar_bubble_mute",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/heliosphere_bgm.mp3",
        click: "assets/audio/sfx_click.wav",
        calibrate: "assets/audio/sfx_calibrate.wav",
        shieldOn: "assets/audio/sfx_shield_on.wav",
        deflect: "assets/audio/sfx_deflect.wav",
        hit: "assets/audio/sfx_hit.wav",
        pickup: "assets/audio/sfx_pickup.wav",
        discovery: "assets/audio/sfx_discovery.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.4, fadeMs: 650 });
      }
      this.ensurePlasmaSynth();
    }
    playSfx(key, rate = 1) {
      this.audio.unlock();
      this.audio.playSfx(key, { rate, jitter: 0.03 });
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (next) {
        this.setPlasmaWaveTarget(0.4, 0, false);
      }
      return next;
    }
    isPitchAudioEnabled() {
      return this.pitchEnabled;
    }
    togglePitchAudio() {
      this.pitchEnabled = !this.pitchEnabled;
      if (!this.pitchEnabled) {
        this.setPlasmaWaveTarget(0.4, 0, false);
      }
      return this.pitchEnabled;
    }
    ensurePlasmaSynth() {
      if (this.plasmaRunning) return;
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain) return;
      try {
        const oscMain = ctx.createOscillator();
        oscMain.type = "sine";
        oscMain.frequency.value = 340;
        const oscHarm = ctx.createOscillator();
        oscHarm.type = "triangle";
        oscHarm.frequency.value = 680;
        const harmGain = ctx.createGain();
        harmGain.gain.value = 0.22;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 600;
        filter.Q.value = 2.4;
        const masterGain = ctx.createGain();
        masterGain.gain.value = 1e-4;
        const lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.value = 5.5;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 6;
        lfo.connect(lfoGain);
        lfoGain.connect(oscMain.frequency);
        oscMain.connect(filter);
        oscHarm.connect(harmGain);
        harmGain.connect(filter);
        filter.connect(masterGain);
        masterGain.connect(sfxGain);
        oscMain.start();
        oscHarm.start();
        lfo.start();
        this.plasmaOscMain = oscMain;
        this.plasmaOscHarm = oscHarm;
        this.plasmaLfo = lfo;
        this.plasmaLfoGain = lfoGain;
        this.plasmaFilter = filter;
        this.plasmaGain = masterGain;
        this.plasmaRunning = true;
      } catch {
      }
    }
    /**
     * Smoothly updates the real-time Plasma-Wave audio pitch to reflect local plasma frequency (kHz)
     * and turbulence (0..1), mimicking NASA's Voyager PWS sonification!
     */
    setPlasmaWaveTarget(plasmaFreqKhz, turbulence, active, volumeBoost = 1) {
      if (!this.plasmaRunning) {
        if (active && this.pitchEnabled && !this.audio.isMuted()) {
          this.ensurePlasmaSynth();
        }
        if (!this.plasmaRunning) return;
      }
      const ctx = this.audio.context;
      if (!ctx || !this.plasmaOscMain || !this.plasmaOscHarm || !this.plasmaFilter || !this.plasmaGain || !this.plasmaLfo || !this.plasmaLfoGain) {
        return;
      }
      const now = ctx.currentTime;
      const clampedKhz = Math.max(0.25, Math.min(3.2, plasmaFreqKhz));
      const audibleHz = 180 + clampedKhz * 560;
      this.plasmaOscMain.frequency.setTargetAtTime(audibleHz, now, 0.08);
      this.plasmaOscHarm.frequency.setTargetAtTime(audibleHz * 1.5, now, 0.08);
      this.plasmaFilter.frequency.setTargetAtTime(audibleHz * 1.25, now, 0.08);
      this.plasmaLfo.frequency.setTargetAtTime(4 + turbulence * 12, now, 0.1);
      this.plasmaLfoGain.gain.setTargetAtTime(3 + turbulence * 32, now, 0.1);
      const shouldSound = active && this.pitchEnabled && !this.audio.isMuted();
      const targetVol = shouldSound ? Math.min(0.16, 0.075 * volumeBoost) : 1e-4;
      this.plasmaGain.gain.setTargetAtTime(targetVol, now, 0.1);
    }
    dispose() {
      try {
        this.plasmaOscMain?.stop();
        this.plasmaOscHarm?.stop();
        this.plasmaLfo?.stop();
      } catch {
      }
      this.plasmaRunning = false;
      this.audio.dispose();
    }
  };

  // src/scenes/HeliosphereScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/missionData.ts
  var PROBE_CONFIGS = {
    voyager1: {
      id: "voyager1",
      name: "VOYAGER 1",
      spriteKey: "voyager1",
      crossingYear: 2012,
      startAu: 78,
      terminationShockAu: 94,
      heliopauseAu: 121.6,
      endAu: 131,
      hasDirectPlasmaSensor: false,
      accentColor: 16763735,
      accentHex: "#ffcb57"
    },
    voyager2: {
      id: "voyager2",
      name: "VOYAGER 2",
      spriteKey: "voyager2",
      crossingYear: 2018,
      startAu: 72,
      terminationShockAu: 84,
      heliopauseAu: 119,
      endAu: 129,
      hasDirectPlasmaSensor: true,
      accentColor: 4125362,
      accentHex: "#3ef2b2"
    }
  };
  var ZONE_LABELS = {
    solar_wind: "SOLAR WIND",
    termination_shock: "TERMINATION SHOCK",
    heliosheath: "HELIOSHEATH",
    heliopause: "HELIOPAUSE",
    interstellar: "INTERSTELLAR MEDIUM"
  };
  var EDUCATIONAL_CONCEPTS = {
    heliosphere: {
      id: "heliosphere",
      badge: "SYSTEM ONLINE \u2022 SOLAR BUBBLE",
      title: "Welcome to the Outer Heliosphere",
      body: "Our Sun constantly blows a supersonic stream of charged particles called the solar wind. It inflates a giant protective magnetic bubble around our entire Solar System \u2014 over 120 Astronomical Units (AU) wide!",
      vocabTerm: "Astronomical Unit (AU)",
      vocabDefinition: "The average distance from Earth to the Sun (about 150 million km). Pluto orbits around 39 AU; Voyager is flying beyond 120 AU!"
    },
    termination_shock: {
      id: "termination_shock",
      badge: "BOUNDARY DETECTED \u2022 SHOCKWAVE",
      title: "The Termination Shock",
      body: "Watch your gauges! The supersonic solar wind just slammed into the pressure of interstellar space and suddenly slowed down, just like tap water spreading out and piling up in a ring inside a kitchen sink. Click LOG BOUNDARY when you spot the sudden drop!",
      vocabTerm: "Termination Shock",
      vocabDefinition: "The glowing boundary where solar wind slows abruptly from supersonic speed (~400 km/s) to subsonic speed (~130 km/s), heating up and turning turbulent."
    },
    heliosheath: {
      id: "heliosheath",
      badge: "TURBULENCE AHEAD \u2022 SHIELD READY",
      title: "Entering the Heliosheath",
      body: "You are now inside the bumpy, compressed outer cushion of the Sun\u2019s magnetic bubble. Swirling plasma eddies and high-energy gusts fill this region. Steer around eddies and engage your Magnetic Deflection Shield to protect Voyager\u2019s instruments!",
      vocabTerm: "Heliosheath",
      vocabDefinition: "The turbulent outer layer of the Heliosphere between the Termination Shock and the Heliopause where slowed solar wind piles up against galactic wind."
    },
    heliopause: {
      id: "heliopause",
      badge: "HISTORIC CROSSING \u2022 EDGE OF THE SUN",
      title: "The Heliopause & Galactic Cosmic Rays",
      body: "Look at your Oscilloscope and Cosmic-Ray Counter! Solar wind drops to zero while cold, dense interstellar plasma makes the Plasma-Wave pitch jump high, and Galactic Cosmic Rays surge without the Sun\u2019s shield. Click LOG BOUNDARY to confirm the crossing!",
      vocabTerm: "Heliopause & Cosmic Rays",
      vocabDefinition: "The Heliopause is the true edge of the Sun\u2019s magnetic bubble. Galactic Cosmic Rays are ultra-fast particles from distant exploding stars that flood in once you leave the bubble."
    },
    interstellar: {
      id: "interstellar",
      badge: "BEYOND THE BUBBLE \u2022 DEEP SPACE",
      title: "Interstellar Space Reached!",
      body: "You crossed the Heliopause! Outside the Sun\u2019s magnetic bubble, space is filled with cold, 40\xD7 denser interstellar plasma from the Milky Way galaxy. Listen to the clear high-pitched plasma wave hum as you collect final interstellar readings.",
      vocabTerm: "Interstellar Medium (ISM)",
      vocabDefinition: "The cold, dense gas, magnetic fields, and cosmic rays drifting in the vast space between stars across our galaxy."
    }
  };
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function sampleTelemetry(probe, au, timeSec, turbulenceBoost = 0) {
    const ts = probe.terminationShockAu;
    const hp = probe.heliopauseAu;
    const tsBlend = smoothstep(ts - 1.6, ts + 1.6, au);
    const hpBlend = smoothstep(hp - 1.6, hp + 1.6, au);
    let zone = "solar_wind";
    if (Math.abs(au - ts) <= 2.3) {
      zone = "termination_shock";
    } else if (au > ts + 2.3 && au < hp - 2.3) {
      zone = "heliosheath";
    } else if (Math.abs(au - hp) <= 2.3) {
      zone = "heliopause";
    } else if (au > hp + 2.3) {
      zone = "interstellar";
    }
    const wave1 = Math.sin(timeSec * 3.1) * 0.5 + Math.cos(timeSec * 5.7) * 0.5;
    const wave2 = Math.sin(timeSec * 4.3 + 1.4);
    const baseSolarWind = 405 * (1 - tsBlend) + 132 * tsBlend * (1 - hpBlend);
    const solarWindKmS = Math.max(
      0,
      baseSolarWind + wave1 * (12 * (1 - hpBlend) + turbulenceBoost * 18)
    );
    const baseDensity = 2e-3 * (1 - tsBlend) + 55e-4 * tsBlend * (1 - hpBlend) + 0.082 * hpBlend;
    const plasmaDensityCm3 = Math.max(
      1e-3,
      baseDensity * (1 + wave2 * 0.08 + turbulenceBoost * 0.14)
    );
    const plasmaFreqKhz = 8.98 * Math.sqrt(plasmaDensityCm3) + turbulenceBoost * 0.18 * Math.sin(timeSec * 12);
    const baseGcr = 12 * (1 - tsBlend) + 44 * tsBlend * (1 - hpBlend) + 196 * hpBlend;
    const cosmicRayCtsS = Math.max(
      5,
      baseGcr + wave1 * (4 + hpBlend * 11) + turbulenceBoost * 9
    );
    const sheathFactor = smoothstep(ts - 1.5, ts + 2, au) * (1 - smoothstep(hp - 1.5, hp + 2, au));
    const turbulence = clamp(0.1 + sheathFactor * 0.78 + turbulenceBoost * 0.4, 0, 1);
    let boundaryWindow = "none";
    if (Math.abs(au - ts) <= 3) {
      boundaryWindow = "termination_shock";
    } else if (Math.abs(au - hp) <= 3) {
      boundaryWindow = "heliopause";
    }
    return {
      distanceAu: au,
      zone,
      zoneLabel: ZONE_LABELS[zone],
      solarWindKmS,
      plasmaDensityCm3,
      plasmaFreqKhz,
      cosmicRayCtsS,
      turbulence,
      boundaryWindow
    };
  }

  // src/scenes/HeliosphereScene.ts
  var HeliosphereScene = class extends import_phaser.default.Scene {
    hud;
    soundEngine;
    // Core game state
    screenState = "title";
    probeId = "voyager1";
    probeConfig = PROBE_CONFIGS.voyager1;
    tutorialStep = "repair_antenna";
    distanceAu = 78;
    score = 0;
    integrity = 100;
    shieldActive = false;
    shieldEnergy = 100;
    terminationShockLogged = false;
    heliopauseLogged = false;
    popupOpen = false;
    paused = false;
    shownConcepts = /* @__PURE__ */ new Set();
    simTime = 0;
    turbulenceBoost = 0;
    shieldRipple = 0;
    hitFlashTimer = 0;
    lastTelemetry;
    // Display objects
    bgTile;
    effectsGfx;
    probeSprite;
    probeVx = 0;
    probeVy = 0;
    probeBaseScale = 0.42;
    // Dynamic entities
    streaks = [];
    eddies = [];
    pickups = [];
    eddySpawnTimer = 0;
    pickupSpawnTimer = 0;
    tutorialBurstSpawned = false;
    // Input state
    cursors;
    keys;
    pointerDragActive = false;
    pointerTargetX = 0;
    pointerTargetY = 0;
    resizeHandler;
    listenersBound = false;
    constructor() {
      super({ key: "HeliosphereScene" });
      this.lastTelemetry = sampleTelemetry(this.probeConfig, this.distanceAu, 0, 0);
    }
    attachControllers(hud, soundEngine) {
      this.hud = hud;
      this.soundEngine = soundEngine;
      if (!this.listenersBound) {
        this.listenersBound = true;
        this.bindHudEvents();
      }
    }
    init() {
      this.pointerDragActive = false;
      this.pointerTargetX = 0;
      this.pointerTargetY = 0;
      this.eddies = [];
      this.pickups = [];
    }
    preload() {
      this.load.image("deep_space_bg", "assets/backgrounds/deep_space_bg.png");
      this.load.image("voyager1", "assets/sprites/voyager1.png");
      this.load.image("voyager2", "assets/sprites/voyager2.png");
      this.load.image("plasma_eddy", "assets/sprites/plasma_eddy.png");
      this.load.image("data_packet", "assets/sprites/data_packet.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "deep_space_bg").setOrigin(0, 0);
      this.bgTile.setDepth(0);
      this.effectsGfx = this.add.graphics().setDepth(5);
      this.probeSprite = this.add.image(w * 0.28, h * 0.46, this.probeConfig.spriteKey).setDepth(10);
      this.probeSprite.setInteractive({ useHandCursor: true });
      this.probeSprite.on("pointerdown", () => {
        if (this.screenState === "playing" && this.tutorialStep === "repair_antenna" && !this.popupOpen) {
          this.completeAntennaRepair();
        }
      });
      this.initStreaks();
      this.setupInputs();
      this.layoutForViewport(w, h);
      this.resizeHandler = (gameSize) => {
        this.layoutForViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.hud?.updateFromState(this.getSnapshot(), 0);
    }
    bindHudEvents() {
      this.hud.on("selectProbe", (probe) => {
        this.probeId = probe;
        this.probeConfig = PROBE_CONFIGS[probe];
        if (this.probeSprite) {
          this.probeSprite.setTexture(this.probeConfig.spriteKey);
        }
        this.soundEngine.playSfx("click");
      });
      this.hud.on("startMission", (probe) => {
        this.startMission(probe);
      });
      this.hud.on("replayMission", (probe) => {
        this.startMission(probe);
      });
      this.hud.on("toggleShield", (active) => {
        if (this.screenState !== "playing" || this.popupOpen) return;
        if (this.tutorialStep === "repair_antenna" || this.tutorialStep === "pitch_calibration") return;
        this.setShield(active);
      });
      this.hud.on("logBoundary", () => {
        this.tryLogBoundary();
      });
      this.hud.on("repairAntenna", () => {
        if (this.screenState === "playing" && this.tutorialStep === "repair_antenna") {
          this.completeAntennaRepair();
        }
      });
      this.hud.on("pitchSliderChanged", (khz) => {
        this.soundEngine.unlockAndStartBgm();
        this.soundEngine.setPlasmaWaveTarget(khz, 0.15, true, 1.45);
      });
      this.hud.on("confirmPitchTest", () => {
        if (this.screenState === "playing" && this.tutorialStep === "pitch_calibration") {
          this.soundEngine.playSfx("calibrate");
          this.score += 100;
          this.tutorialStep = "shield_test";
          this.tutorialBurstSpawned = false;
          this.hud.showToast("COUNTERS UNLOCKED! TEST MAG SHIELD");
        }
      });
      this.hud.on("skipTutorial", () => {
        this.skipTutorial();
      });
      this.hud.on("dismissPopup", () => {
        if (this.popupOpen) {
          this.popupOpen = false;
          this.hud.hideEducationalPopup();
          this.soundEngine.playSfx("click");
        }
      });
      this.hud.on("toggleMute", () => {
        const muted = this.soundEngine.toggleMute();
        this.hud.setAudioLabels(muted, this.soundEngine.isPitchAudioEnabled());
      });
      this.hud.on("togglePitchAudio", () => {
        const pitchOn = this.soundEngine.togglePitchAudio();
        this.hud.setAudioLabels(this.soundEngine.isMuted(), pitchOn);
      });
    }
    setupInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        this.keys = {
          w: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          space: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          shift: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT),
          e: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          enter: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
        };
        this.keys.space.on("down", () => {
          if (this.popupOpen) {
            this.popupOpen = false;
            this.hud.hideEducationalPopup();
            this.soundEngine.playSfx("click");
            return;
          }
          if (this.screenState === "title") {
            this.startMission(this.probeId);
            return;
          }
          if (this.screenState === "playing") {
            if (this.tutorialStep === "repair_antenna") {
              this.completeAntennaRepair();
            } else if (this.tutorialStep === "shield_test" || this.tutorialStep === "complete") {
              this.setShield(!this.shieldActive);
            }
          }
        });
        this.keys.e.on("down", () => {
          if (this.screenState === "playing" && !this.popupOpen) {
            if (this.tutorialStep === "repair_antenna") {
              this.completeAntennaRepair();
            } else {
              this.tryLogBoundary();
            }
          }
        });
        this.keys.enter.on("down", () => {
          if (this.popupOpen) {
            this.popupOpen = false;
            this.hud.hideEducationalPopup();
            this.soundEngine.playSfx("click");
          } else if (this.screenState === "title") {
            this.startMission(this.probeId);
          } else if (this.screenState === "playing") {
            this.tryLogBoundary();
          }
        });
      }
      this.input.on("pointerdown", (ptr) => {
        if (this.screenState !== "playing" || this.popupOpen) return;
        this.soundEngine.unlockAndStartBgm();
        this.pointerDragActive = true;
        this.pointerTargetX = ptr.x;
        this.pointerTargetY = ptr.y;
      });
      this.input.on("pointermove", (ptr) => {
        if (this.pointerDragActive && ptr.isDown) {
          this.pointerTargetX = ptr.x;
          this.pointerTargetY = ptr.y;
        }
      });
      this.input.on("pointerup", () => {
        this.pointerDragActive = false;
      });
    }
    layoutForViewport(w, h) {
      if (this.bgTile) {
        this.bgTile.setSize(w, h);
        const scaleY = h / 1024;
        this.bgTile.setTileScale(scaleY, scaleY);
      }
      const minDim = Math.min(w, h);
      this.probeBaseScale = import_phaser.default.Math.Clamp(minDim / 1320, 0.34, 0.56);
      if (this.probeSprite) {
        this.probeSprite.setScale(this.probeBaseScale);
        const bounds = this.getPlayBounds();
        this.probeSprite.x = import_phaser.default.Math.Clamp(this.probeSprite.x, bounds.left, bounds.right);
        this.probeSprite.y = import_phaser.default.Math.Clamp(this.probeSprite.y, bounds.top, bounds.bottom);
      }
    }
    getPlayBounds() {
      const w = this.scale.width;
      const h = this.scale.height;
      const isNarrow = w < 760;
      return {
        left: Math.max(68, w * 0.1),
        right: Math.min(w - 68, w * 0.84),
        top: Math.max(82, h * 0.15),
        bottom: isNarrow ? h - 220 : h - 148
      };
    }
    initStreaks() {
      this.streaks = [];
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      for (let i = 0; i < 65; i++) {
        this.streaks.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 220 + Math.random() * 240,
          vy: (Math.random() - 0.5) * 18,
          len: 16 + Math.random() * 34,
          alpha: 0.25 + Math.random() * 0.55,
          kind: i < 48 ? "solar" : "cosmic"
        });
      }
    }
    clearDynamicEntities() {
      for (const e of this.eddies) e.sprite.destroy();
      for (const p of this.pickups) p.sprite.destroy();
      this.eddies = [];
      this.pickups = [];
    }
    startMission(probe) {
      if (probe) {
        this.probeId = probe;
        this.probeConfig = PROBE_CONFIGS[probe];
      }
      this.soundEngine.unlockAndStartBgm();
      this.soundEngine.playSfx("calibrate");
      this.hud.setAudioLabels(
        this.soundEngine.isMuted(),
        this.soundEngine.isPitchAudioEnabled()
      );
      this.clearDynamicEntities();
      this.screenState = "playing";
      this.tutorialStep = "repair_antenna";
      this.distanceAu = this.probeConfig.startAu;
      this.score = 0;
      this.integrity = 100;
      this.shieldActive = false;
      this.shieldEnergy = 100;
      this.terminationShockLogged = false;
      this.heliopauseLogged = false;
      this.popupOpen = false;
      this.paused = false;
      this.shownConcepts.clear();
      this.turbulenceBoost = 0;
      this.shieldRipple = 0;
      this.hitFlashTimer = 0;
      this.eddySpawnTimer = 1.4;
      this.pickupSpawnTimer = 2;
      this.tutorialBurstSpawned = false;
      if (this.probeSprite) {
        this.probeSprite.setTexture(this.probeConfig.spriteKey);
        this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        this.probeSprite.setPosition(this.scale.width * 0.28, this.scale.height * 0.46);
      }
      this.probeVx = 0;
      this.probeVy = 0;
      this.lastTelemetry = sampleTelemetry(this.probeConfig, this.distanceAu, this.simTime, 0);
      this.hud.hideEducationalPopup();
      this.hud.updateFromState(this.getSnapshot(), 0);
      this.hud.showToast(`${this.probeConfig.name} CALIBRATION INITIATED`);
    }
    skipTutorial() {
      if (this.screenState !== "playing") return;
      this.tutorialStep = "complete";
      this.clearDynamicEntities();
      this.soundEngine.playSfx("calibrate");
      this.hud.showToast("CALIBRATION COMPLETE \u2022 FULL THRUST!");
    }
    completeAntennaRepair() {
      this.soundEngine.playSfx("calibrate");
      this.score += 100;
      this.tutorialStep = "pitch_calibration";
      this.hud.showToast("PWS ANTENNA ONLINE! OSCILLOSCOPE UNLOCKED");
      this.soundEngine.setPlasmaWaveTarget(0.45, 0.1, true, 1.3);
    }
    setShield(active) {
      if (active && this.shieldEnergy < 12) return;
      if (active && !this.shieldActive) {
        this.soundEngine.playSfx("shieldOn");
      }
      this.shieldActive = active;
    }
    triggerConceptPopup(conceptId) {
      if (this.shownConcepts.has(conceptId)) return;
      const concept = EDUCATIONAL_CONCEPTS[conceptId];
      if (!concept) return;
      this.shownConcepts.add(conceptId);
      this.popupOpen = true;
      this.pointerDragActive = false;
      this.hud.showEducationalPopup(concept);
    }
    tryLogBoundary() {
      if (this.screenState !== "playing" || this.tutorialStep !== "complete") return;
      const bw = this.lastTelemetry.boundaryWindow;
      if (bw === "termination_shock" && !this.terminationShockLogged) {
        this.terminationShockLogged = true;
        const err = Math.abs(this.distanceAu - this.probeConfig.terminationShockAu);
        const bonus = Math.round(350 + Math.max(0, 150 - err * 40));
        this.score += bonus;
        this.integrity = Math.min(100, this.integrity + 15);
        this.soundEngine.playSfx("discovery");
        this.hud.showToast(`TERMINATION SHOCK LOGGED! +${bonus} PTS`, 2600);
        if (navigator.vibrate) navigator.vibrate(25);
      } else if (bw === "heliopause" && !this.heliopauseLogged) {
        this.heliopauseLogged = true;
        const err = Math.abs(this.distanceAu - this.probeConfig.heliopauseAu);
        const bonus = Math.round(500 + Math.max(0, 200 - err * 50));
        this.score += bonus;
        this.integrity = Math.min(100, this.integrity + 20);
        this.soundEngine.playSfx("discovery");
        this.hud.showToast(
          `${this.probeConfig.crossingYear} HELIOPAUSE CONFIRMED! +${bonus} PTS`,
          2800
        );
        if (navigator.vibrate) navigator.vibrate([20, 30, 30]);
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.simTime += dt;
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      if (this.screenState === "title") {
        if (this.bgTile) this.bgTile.tilePositionX += dt * 36;
        if (this.probeSprite) {
          this.probeSprite.x = w * 0.25 + Math.sin(this.simTime * 0.9) * 14;
          this.probeSprite.y = h * 0.44 + Math.cos(this.simTime * 1.2) * 16;
          this.probeSprite.setRotation(Math.sin(this.simTime * 0.8) * 0.03);
        }
        this.updateStreaks(dt, 400, 12, 0.1);
        this.renderVectorEffects();
        return;
      }
      if (this.screenState !== "playing") {
        this.updateStreaks(dt, 0, 190, 0.05);
        this.renderVectorEffects();
        return;
      }
      if (this.popupOpen) {
        this.soundEngine.setPlasmaWaveTarget(this.lastTelemetry.plasmaFreqKhz, 0.05, false);
        this.hud.updateFromState(this.getSnapshot(), dt);
        return;
      }
      this.updateProbeSteering(dt);
      if (this.shieldActive) {
        this.shieldEnergy = Math.max(0, this.shieldEnergy - dt * 22);
        if (this.shieldEnergy <= 0) {
          this.shieldActive = false;
        }
      } else {
        this.shieldEnergy = Math.min(100, this.shieldEnergy + dt * 16);
      }
      if (this.shieldRipple > 0) this.shieldRipple = Math.max(0, this.shieldRipple - dt * 2.8);
      if (this.turbulenceBoost > 0) this.turbulenceBoost = Math.max(0, this.turbulenceBoost - dt * 0.9);
      if (this.hitFlashTimer > 0) {
        this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
        if (this.hitFlashTimer === 0 && this.probeSprite) {
          this.probeSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      if (this.tutorialStep === "shield_test") {
        if (!this.tutorialBurstSpawned) {
          this.tutorialBurstSpawned = true;
          this.spawnEddy(this.probeSprite.y, 190);
        }
      }
      let cruiseRateAuPerSec = 0;
      if (this.tutorialStep === "complete") {
        const inZone = this.lastTelemetry.zone;
        cruiseRateAuPerSec = inZone === "termination_shock" || inZone === "heliopause" ? 0.62 : inZone === "heliosheath" ? 0.85 : 1.05;
        this.distanceAu += cruiseRateAuPerSec * dt;
        this.score += dt * 6;
      }
      if (this.bgTile) {
        this.bgTile.tilePositionX += dt * (42 + cruiseRateAuPerSec * 78);
      }
      this.lastTelemetry = sampleTelemetry(
        this.probeConfig,
        this.distanceAu,
        this.simTime,
        this.turbulenceBoost
      );
      if (this.tutorialStep === "complete") {
        this.soundEngine.setPlasmaWaveTarget(
          this.lastTelemetry.plasmaFreqKhz,
          this.lastTelemetry.turbulence,
          true,
          1
        );
      } else if (this.tutorialStep === "repair_antenna") {
        this.soundEngine.setPlasmaWaveTarget(0.4, 0, false);
      }
      if (this.tutorialStep === "complete") {
        if (this.distanceAu >= this.probeConfig.startAu + 1.2) {
          this.triggerConceptPopup("heliosphere");
        }
        if (this.distanceAu >= this.probeConfig.terminationShockAu - 2.2) {
          this.triggerConceptPopup("termination_shock");
        }
        if (this.distanceAu >= this.probeConfig.terminationShockAu + 3.2) {
          this.triggerConceptPopup("heliosheath");
        }
        if (this.distanceAu >= this.probeConfig.heliopauseAu - 2.2) {
          this.triggerConceptPopup("heliopause");
        }
        if (this.distanceAu >= this.probeConfig.heliopauseAu + 2.6) {
          this.triggerConceptPopup("interstellar");
        }
      }
      this.updateSpawnersAndEntities(dt);
      this.updateStreaks(
        dt,
        this.lastTelemetry.solarWindKmS,
        this.lastTelemetry.cosmicRayCtsS,
        this.lastTelemetry.turbulence
      );
      this.renderVectorEffects();
      if (this.integrity <= 0) {
        this.finishMission(false);
      } else if (this.distanceAu >= this.probeConfig.endAu) {
        this.score += 300;
        this.finishMission(true);
      }
      this.hud.updateFromState(this.getSnapshot(), dt);
    }
    updateProbeSteering(dt) {
      if (!this.probeSprite) return;
      let ix = 0;
      let iy = 0;
      if (this.cursors?.left.isDown || this.keys?.a.isDown) ix -= 1;
      if (this.cursors?.right.isDown || this.keys?.d.isDown) ix += 1;
      if (this.cursors?.up.isDown || this.keys?.w.isDown) iy -= 1;
      if (this.cursors?.down.isDown || this.keys?.s.isDown) iy += 1;
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          if (Math.abs(pad.axes[0] ?? 0) > 0.2) ix += pad.axes[0];
          if (Math.abs(pad.axes[1] ?? 0) > 0.2) iy += pad.axes[1];
          if (pad.buttons[0]?.pressed && this.tutorialStep === "complete") {
            this.setShield(true);
          }
          if (pad.buttons[1]?.pressed) {
            this.tryLogBoundary();
          }
        }
      }
      const speed = 340;
      if (ix !== 0 || iy !== 0) {
        const len = Math.hypot(ix, iy);
        const targetVx = ix / Math.max(1, len) * speed;
        const targetVy = iy / Math.max(1, len) * speed;
        this.probeVx = import_phaser.default.Math.Linear(this.probeVx, targetVx, Math.min(1, dt * 10));
        this.probeVy = import_phaser.default.Math.Linear(this.probeVy, targetVy, Math.min(1, dt * 10));
        this.pointerDragActive = false;
      } else if (this.pointerDragActive) {
        const dx = this.pointerTargetX - this.probeSprite.x;
        const dy = this.pointerTargetY - this.probeSprite.y;
        this.probeVx = import_phaser.default.Math.Clamp(dx * 6, -speed * 1.15, speed * 1.15);
        this.probeVy = import_phaser.default.Math.Clamp(dy * 6, -speed * 1.15, speed * 1.15);
      } else {
        this.probeVx *= Math.pow(0.06, dt);
        this.probeVy *= Math.pow(0.06, dt);
      }
      const buffet = this.tutorialStep === "complete" && !this.shieldActive ? this.lastTelemetry.turbulence * Math.sin(this.simTime * 7.5) * 28 : 0;
      const bounds = this.getPlayBounds();
      this.probeSprite.x = import_phaser.default.Math.Clamp(
        this.probeSprite.x + this.probeVx * dt,
        bounds.left,
        bounds.right
      );
      this.probeSprite.y = import_phaser.default.Math.Clamp(
        this.probeSprite.y + (this.probeVy + buffet) * dt,
        bounds.top,
        bounds.bottom
      );
      const targetRot = import_phaser.default.Math.Clamp(this.probeVy / 1500, -0.18, 0.18);
      this.probeSprite.setRotation(
        import_phaser.default.Math.Linear(this.probeSprite.rotation, targetRot, Math.min(1, dt * 10))
      );
    }
    spawnEddy(yOverride, speedOverride) {
      const w = this.scale.width;
      const bounds = this.getPlayBounds();
      const y = yOverride !== void 0 ? import_phaser.default.Math.Clamp(yOverride, bounds.top + 20, bounds.bottom - 20) : import_phaser.default.Math.Between(bounds.top + 24, bounds.bottom - 24);
      const scale = import_phaser.default.Math.FloatBetween(0.24, 0.36);
      const sprite = this.add.image(w + 70, y, "plasma_eddy").setScale(scale).setDepth(8);
      this.eddies.push({
        sprite,
        vx: -(speedOverride ?? import_phaser.default.Math.Between(165, 255)),
        vy: import_phaser.default.Math.Between(-35, 35),
        radius: 108 * scale,
        spin: import_phaser.default.Math.FloatBetween(-2.2, 2.2),
        deflected: false
      });
    }
    spawnPickup() {
      const w = this.scale.width;
      const bounds = this.getPlayBounds();
      const y = import_phaser.default.Math.Between(bounds.top + 28, bounds.bottom - 28);
      const scale = 0.25;
      const sprite = this.add.image(w + 60, y, "data_packet").setScale(scale).setDepth(8);
      this.pickups.push({
        sprite,
        vx: -145,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        radius: 90 * scale
      });
    }
    updateSpawnersAndEntities(dt) {
      const bounds = this.getPlayBounds();
      const zone = this.lastTelemetry.zone;
      if (this.tutorialStep === "complete") {
        this.eddySpawnTimer -= dt;
        if (this.eddySpawnTimer <= 0) {
          if (zone === "heliosheath") {
            this.spawnEddy();
            this.eddySpawnTimer = import_phaser.default.Math.FloatBetween(1.15, 1.85);
          } else if (zone === "termination_shock" || zone === "heliopause") {
            this.spawnEddy();
            this.eddySpawnTimer = import_phaser.default.Math.FloatBetween(1.9, 2.6);
          } else {
            this.eddySpawnTimer = 1.6;
          }
        }
        this.pickupSpawnTimer -= dt;
        if (this.pickupSpawnTimer <= 0) {
          this.spawnPickup();
          this.pickupSpawnTimer = import_phaser.default.Math.FloatBetween(2.6, 3.8);
        }
      }
      const probeRadius = 42 * (this.probeBaseScale / 0.42);
      const shieldRadius = 74 * (this.probeBaseScale / 0.42);
      for (let i = this.eddies.length - 1; i >= 0; i--) {
        const e = this.eddies[i];
        e.sprite.x += e.vx * dt;
        e.sprite.y += e.vy * dt;
        e.sprite.rotation += e.spin * dt;
        if (e.sprite.y < bounds.top + 16 || e.sprite.y > bounds.bottom - 16) {
          e.vy *= -1;
        }
        const dist = import_phaser.default.Math.Distance.Between(
          this.probeSprite.x,
          this.probeSprite.y,
          e.sprite.x,
          e.sprite.y
        );
        if (!e.deflected && this.shieldActive && dist < shieldRadius + e.radius) {
          e.deflected = true;
          e.vx = Math.abs(e.vx) * 1.4;
          e.vy = (e.sprite.y - this.probeSprite.y) * 5;
          this.shieldRipple = 1;
          this.score += 75;
          this.soundEngine.playSfx("deflect");
          if (navigator.vibrate) navigator.vibrate(15);
          if (this.tutorialStep === "shield_test") {
            this.tutorialStep = "complete";
            this.shieldActive = false;
            this.soundEngine.playSfx("calibrate");
            this.hud.showToast("SHIELD VERIFIED! BEGINNING OUTER VOYAGE", 2500);
          }
        } else if (!e.deflected && !this.shieldActive && dist < probeRadius + e.radius * 0.72) {
          e.deflected = true;
          this.turbulenceBoost = 1;
          this.hitFlashTimer = 0.28;
          this.probeSprite.setTint(16735610).setTintMode(import_phaser.default.TintModes.FILL);
          this.soundEngine.playSfx("hit");
          if (navigator.vibrate) navigator.vibrate(30);
          if (this.tutorialStep === "shield_test") {
            this.hud.showToast("ACTIVATE MAG SHIELD TO DEFLECT!");
            this.tutorialBurstSpawned = false;
          } else {
            this.integrity = Math.max(0, this.integrity - 16);
          }
          e.sprite.destroy();
          this.eddies.splice(i, 1);
          continue;
        }
        if (e.sprite.x < -120 || e.sprite.x > this.scale.width + 240) {
          if (this.tutorialStep === "shield_test" && !e.deflected) {
            this.tutorialBurstSpawned = false;
          }
          e.sprite.destroy();
          this.eddies.splice(i, 1);
        }
      }
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const p = this.pickups[i];
        p.sprite.x += p.vx * dt;
        p.sprite.y = p.baseY + Math.sin(this.simTime * 3 + p.phase) * 14;
        p.sprite.rotation += dt * 0.9;
        const dist = import_phaser.default.Math.Distance.Between(
          this.probeSprite.x,
          this.probeSprite.y,
          p.sprite.x,
          p.sprite.y
        );
        if (dist < probeRadius + p.radius) {
          this.score += 120;
          this.shieldEnergy = Math.min(100, this.shieldEnergy + 28);
          this.integrity = Math.min(100, this.integrity + 8);
          this.soundEngine.playSfx("pickup");
          this.hud.showToast("+120 SCIENCE DATA \u2022 SHIELD CHARGED", 1300);
          p.sprite.destroy();
          this.pickups.splice(i, 1);
          continue;
        }
        if (p.sprite.x < -90) {
          p.sprite.destroy();
          this.pickups.splice(i, 1);
        }
      }
    }
    updateStreaks(dt, solarWindKmS, cosmicRayCtsS, turbulence) {
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      const solarRatio = import_phaser.default.Math.Clamp(solarWindKmS / 400, 0, 1.1);
      const gcrRatio = import_phaser.default.Math.Clamp(cosmicRayCtsS / 200, 0.08, 1.15);
      for (const s of this.streaks) {
        if (s.kind === "solar") {
          const speedMult = 0.15 + solarRatio * 1.15;
          s.x += s.vx * speedMult * dt;
          s.y += (s.vy + Math.sin(this.simTime * 3 + s.x * 0.01) * turbulence * 55) * dt;
          s.alpha = 0.08 + solarRatio * 0.55;
          if (s.x > w + 60) {
            s.x = -40;
            s.y = Math.random() * h;
          }
        } else {
          s.x -= (260 + gcrRatio * 340) * dt;
          s.y += (45 + s.vy * 1.2) * dt;
          s.alpha = 0.06 + gcrRatio * 0.72;
          if (s.x < -60 || s.y > h + 40) {
            s.x = w + Math.random() * 140;
            s.y = Math.random() * h * 0.85;
          }
        }
      }
    }
    renderVectorEffects() {
      const g = this.effectsGfx;
      if (!g) return;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const s of this.streaks) {
        if (s.kind === "solar") {
          if (s.alpha < 0.09) continue;
          g.lineStyle(1.8, 16769149, s.alpha);
          g.beginPath();
          g.moveTo(s.x - s.len, s.y);
          g.lineTo(s.x, s.y);
          g.strokePath();
        } else {
          g.lineStyle(1.8, 13208319, s.alpha);
          g.beginPath();
          g.moveTo(s.x + s.len * 1.25, s.y - s.len * 0.22);
          g.lineTo(s.x, s.y);
          g.strokePath();
        }
      }
      const auPerScreenWidth = 14;
      const probeScreenX = this.probeSprite ? this.probeSprite.x : w * 0.28;
      const drawBoundaryArc = (targetAu, outerColor, coreColor, radiusScale) => {
        const deltaAu = targetAu - this.distanceAu;
        const screenX = probeScreenX + deltaAu / auPerScreenWidth * w;
        if (screenX < -w * 0.45 || screenX > w * 1.45) return;
        const arcRadius = Math.max(w, h) * radiusScale;
        const centerX = screenX - arcRadius;
        const centerY = h * 0.5;
        g.lineStyle(34, outerColor, 0.08);
        g.strokeCircle(centerX, centerY, arcRadius);
        g.lineStyle(14, outerColor, 0.22);
        g.strokeCircle(centerX, centerY, arcRadius);
        g.lineStyle(3.5, coreColor, 0.88);
        g.strokeCircle(centerX, centerY, arcRadius);
      };
      if (this.screenState === "title") {
        const arcR = Math.max(w, h) * 0.95;
        g.lineStyle(36, 3729663, 0.09);
        g.strokeCircle(w * 0.68 - arcR, h * 0.5, arcR);
        g.lineStyle(10, 3729663, 0.24);
        g.strokeCircle(w * 0.68 - arcR, h * 0.5, arcR);
        g.lineStyle(3, 11958527, 0.82);
        g.strokeCircle(w * 0.68 - arcR, h * 0.5, arcR);
      } else {
        drawBoundaryArc(this.probeConfig.terminationShockAu, 16763735, 16773299, 1.15);
        drawBoundaryArc(this.probeConfig.heliopauseAu, 3729663, 14198527, 1.35);
      }
      if (this.screenState === "playing" && this.tutorialStep === "repair_antenna" && this.probeSprite) {
        const pulse = 1 + Math.sin(this.simTime * 6.5) * 0.14;
        const r = 46 * pulse;
        g.lineStyle(3, 16763735, 0.9);
        g.strokeCircle(this.probeSprite.x, this.probeSprite.y, r);
        g.lineStyle(1.5, 3729663, 0.55);
        g.strokeCircle(this.probeSprite.x, this.probeSprite.y, r * 1.35);
      }
      if (this.screenState === "playing" && this.shieldActive && this.probeSprite) {
        const baseR = 72 * (this.probeBaseScale / 0.42);
        const pulseR = baseR + Math.sin(this.simTime * 9) * 3 + this.shieldRipple * 12;
        g.fillStyle(3729663, 0.1 + this.shieldRipple * 0.15);
        g.fillCircle(this.probeSprite.x, this.probeSprite.y, pulseR);
        g.lineStyle(8, 4125362, 0.24 + this.shieldRipple * 0.25);
        g.strokeCircle(this.probeSprite.x, this.probeSprite.y, pulseR);
        g.lineStyle(2.5, 8321791, 0.92);
        g.strokeCircle(this.probeSprite.x, this.probeSprite.y, pulseR);
      }
    }
    finishMission(victory) {
      this.screenState = "gameover";
      this.shieldActive = false;
      this.soundEngine.setPlasmaWaveTarget(this.lastTelemetry.plasmaFreqKhz, 0, false);
      this.soundEngine.playSfx(victory ? "discovery" : "hit");
      const snap = this.getSnapshot();
      this.hud.updateFromState(snap, 0);
      this.hud.showDebrief(snap, victory);
    }
    getSnapshot() {
      return {
        screen: this.screenState,
        probe: this.probeId,
        score: Math.round(this.score),
        lives: Math.max(0, Math.ceil(this.integrity / 25)),
        integrity: Math.round(this.integrity),
        distanceAu: Number(this.distanceAu.toFixed(2)),
        zone: this.lastTelemetry.zone,
        tutorialStep: this.tutorialStep,
        shieldActive: this.shieldActive,
        shieldEnergy: Math.round(this.shieldEnergy),
        terminationShockLogged: this.terminationShockLogged,
        heliopauseLogged: this.heliopauseLogged,
        popupOpen: this.popupOpen,
        player: {
          x: Math.round(this.probeSprite?.x ?? 0),
          y: Math.round(this.probeSprite?.y ?? 0),
          vx: Math.round(this.probeVx),
          vy: Math.round(this.probeVy)
        },
        telemetry: this.lastTelemetry
      };
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/ui/HudController.ts
  var HudController = class extends eventemitter3_default {
    selectedProbe = "voyager1";
    isCoarsePointer = false;
    // DOM references
    overlayTitle;
    overlayEdu;
    overlayDebrief;
    topHud;
    bottomDeck;
    calDock;
    statusToast;
    hudProbe;
    hudAu;
    hudZone;
    hudScore;
    hudIntegrity;
    btnPitchAudio;
    btnMute;
    cardOscilloscope;
    cardCounters;
    oscCanvas;
    oscCtx;
    oscFreqLabel;
    counterModeLabel;
    valGcr;
    barGcr;
    lblSolar;
    valSolar;
    barSolar;
    btnShield;
    shieldHint;
    barShield;
    btnLog;
    btnLogLabel;
    logHint;
    calStepTag;
    calTitle;
    calDesc;
    calControls;
    eduBadge;
    eduTitle;
    eduBody;
    eduVocab;
    debriefKicker;
    debriefTitle;
    debriefSummary;
    statScore;
    statCrossings;
    statMaxAu;
    btnSwitchProbe;
    renderedTutorialStep = null;
    toastTimer = null;
    oscPhase = 0;
    pitchSliderValue = 0.42;
    pitchCalibrated = false;
    constructor() {
      super();
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.overlayTitle = document.getElementById("overlay-title");
      this.overlayEdu = document.getElementById("overlay-edu");
      this.overlayDebrief = document.getElementById("overlay-debrief");
      this.topHud = document.getElementById("top-hud");
      this.bottomDeck = document.getElementById("bottom-deck");
      this.calDock = document.getElementById("calibration-dock");
      this.statusToast = document.getElementById("status-toast");
      this.hudProbe = document.getElementById("hud-probe");
      this.hudAu = document.getElementById("hud-au");
      this.hudZone = document.getElementById("hud-zone");
      this.hudScore = document.getElementById("hud-score");
      this.hudIntegrity = document.getElementById("hud-integrity");
      this.btnPitchAudio = document.getElementById("btn-pitch-audio");
      this.btnMute = document.getElementById("btn-mute");
      this.cardOscilloscope = document.getElementById("card-oscilloscope");
      this.cardCounters = document.getElementById("card-counters");
      this.oscCanvas = document.getElementById("oscilloscope-canvas");
      this.oscCtx = this.oscCanvas.getContext("2d");
      this.oscFreqLabel = document.getElementById("osc-freq-label");
      this.counterModeLabel = document.getElementById("counter-mode-label");
      this.valGcr = document.getElementById("val-gcr");
      this.barGcr = document.getElementById("bar-gcr");
      this.lblSolar = document.getElementById("lbl-solar");
      this.valSolar = document.getElementById("val-solar");
      this.barSolar = document.getElementById("bar-solar");
      this.btnShield = document.getElementById("btn-shield");
      this.shieldHint = document.getElementById("shield-hint");
      this.barShield = document.getElementById("bar-shield");
      this.btnLog = document.getElementById("btn-log");
      this.btnLogLabel = document.getElementById("btn-log-label");
      this.logHint = document.getElementById("log-hint");
      this.calStepTag = document.getElementById("cal-step-tag");
      this.calTitle = document.getElementById("cal-title");
      this.calDesc = document.getElementById("cal-desc");
      this.calControls = document.getElementById("cal-controls");
      this.eduBadge = document.getElementById("edu-badge");
      this.eduTitle = document.getElementById("edu-title");
      this.eduBody = document.getElementById("edu-body");
      this.eduVocab = document.getElementById("edu-vocab");
      this.debriefKicker = document.getElementById("debrief-kicker");
      this.debriefTitle = document.getElementById("debrief-title");
      this.debriefSummary = document.getElementById("debrief-summary");
      this.statScore = document.getElementById("stat-score");
      this.statCrossings = document.getElementById("stat-crossings");
      this.statMaxAu = document.getElementById("stat-max-au");
      this.btnSwitchProbe = document.getElementById("btn-switch-probe");
      this.bindEvents();
      this.applyDeviceCopy();
    }
    applyDeviceCopy() {
      const titleHint = document.getElementById("title-controls-hint");
      if (this.isCoarsePointer) {
        if (titleHint) {
          titleHint.textContent = "Drag Space to Steer \u2022 Tap Mag Shield \u2022 Tap Log Boundary";
        }
        this.shieldHint.textContent = "TAP TO TOGGLE";
      } else {
        if (titleHint) {
          titleHint.textContent = "WASD / Arrows or Drag to Steer \u2022 Space for Shield \u2022 E to Log Boundary";
        }
        this.shieldHint.textContent = "HOLD / TAP SPACE";
      }
    }
    bindEvents() {
      const opt1 = document.getElementById("opt-voyager1");
      const opt2 = document.getElementById("opt-voyager2");
      const selectProbe = (probe) => {
        this.selectedProbe = probe;
        opt1.classList.toggle("selected", probe === "voyager1");
        opt2.classList.toggle("selected", probe === "voyager2");
        this.emit("selectProbe", probe);
      };
      opt1.addEventListener("click", () => selectProbe("voyager1"));
      opt2.addEventListener("click", () => selectProbe("voyager2"));
      document.getElementById("btn-start").addEventListener("click", () => {
        this.emit("startMission", this.selectedProbe);
      });
      this.btnPitchAudio.addEventListener("click", () => {
        this.emit("togglePitchAudio");
      });
      this.btnMute.addEventListener("click", () => {
        this.emit("toggleMute");
      });
      document.getElementById("btn-skip-tutorial").addEventListener("click", () => {
        this.emit("skipTutorial");
      });
      this.btnShield.addEventListener("click", () => {
        const next = !this.btnShield.classList.contains("shield-active");
        this.emit("toggleShield", next);
      });
      this.btnLog.addEventListener("click", () => {
        if (!this.btnLog.disabled) {
          this.emit("logBoundary");
        }
      });
      document.getElementById("btn-edu-continue").addEventListener("click", () => {
        this.emit("dismissPopup");
      });
      this.btnSwitchProbe.addEventListener("click", () => {
        const other = this.selectedProbe === "voyager1" ? "voyager2" : "voyager1";
        this.selectedProbe = other;
        this.emit("replayMission", other);
      });
      document.getElementById("btn-replay").addEventListener("click", () => {
        this.emit("replayMission", this.selectedProbe);
      });
    }
    setAudioLabels(muted, pitchOn) {
      this.btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
      this.btnPitchAudio.textContent = pitchOn ? "WAVE AUDIO: ON" : "WAVE AUDIO: OFF";
    }
    showToast(message, durationMs = 2100) {
      if (!this.calDock.classList.contains("hidden")) {
        this.statusToast.classList.remove("visible");
        return;
      }
      this.statusToast.textContent = message;
      this.statusToast.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.statusToast.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    showEducationalPopup(concept) {
      this.eduBadge.textContent = concept.badge;
      this.eduTitle.textContent = concept.title;
      this.eduBody.textContent = concept.body;
      this.eduVocab.innerHTML = `<strong>${concept.vocabTerm}:</strong> ${concept.vocabDefinition}`;
      this.overlayEdu.classList.remove("hidden");
    }
    hideEducationalPopup() {
      this.overlayEdu.classList.add("hidden");
    }
    showDebrief(state, victory) {
      const cfg = PROBE_CONFIGS[state.probe];
      const crossings = (state.terminationShockLogged ? 1 : 0) + (state.heliopauseLogged ? 1 : 0);
      const otherName = state.probe === "voyager1" ? "Voyager 2 (2018)" : "Voyager 1 (2012)";
      this.debriefKicker.textContent = victory ? `${cfg.name} \u2022 ${cfg.crossingYear} INTERSTELLAR CROSSING` : `${cfg.name} \u2022 SIGNAL LOST`;
      this.debriefTitle.textContent = victory ? "BEYOND THE SOLAR BUBBLE!" : "TELEMETRY INTERRUPTED";
      this.debriefSummary.textContent = victory ? `Outstanding heliospheric physics! ${cfg.name} crossed the Termination Shock (${cfg.terminationShockAu.toFixed(1)} AU) and Heliopause (${cfg.heliopauseAu.toFixed(1)} AU), confirming cold, dense interstellar plasma beyond the Sun's magnetic shield.` : `Heliosheath turbulence overwhelmed ${cfg.name}'s telemetry dish. Use your Magnetic Deflection Shield during plasma gusts and weave around swirling eddies!`;
      this.statScore.textContent = String(Math.round(state.score));
      this.statCrossings.textContent = `${crossings} / 2`;
      this.statMaxAu.textContent = `${state.distanceAu.toFixed(1)} AU`;
      this.btnSwitchProbe.textContent = `Fly ${otherName}`;
      this.overlayDebrief.classList.remove("hidden");
    }
    updateFromState(state, dt) {
      const isTitle = state.screen === "title";
      const isPlaying = state.screen === "playing";
      const isGameOver = state.screen === "gameover";
      this.overlayTitle.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", !isPlaying);
      this.bottomDeck.classList.toggle("hidden", !isPlaying);
      if (!isGameOver) {
        this.overlayDebrief.classList.add("hidden");
      }
      if (!isPlaying) {
        this.calDock.classList.add("hidden");
        return;
      }
      const cfg = PROBE_CONFIGS[state.probe];
      const t = state.telemetry;
      this.hudProbe.textContent = cfg.name;
      this.hudAu.textContent = `${t.distanceAu.toFixed(1)} AU`;
      this.hudScore.textContent = String(Math.round(state.score));
      this.hudZone.textContent = t.zoneLabel;
      this.hudZone.className = "zone-pill";
      if (t.zone === "termination_shock") this.hudZone.classList.add("shock");
      else if (t.zone === "heliosheath") this.hudZone.classList.add("sheath");
      else if (t.zone === "heliopause" || t.zone === "interstellar") this.hudZone.classList.add("heliopause");
      this.hudIntegrity.style.width = `${Math.max(0, Math.min(100, state.integrity))}%`;
      if (state.integrity < 35) {
        this.hudIntegrity.style.background = "linear-gradient(90deg, #ff5d7a, #ff9d3b)";
      } else {
        this.hudIntegrity.style.background = "linear-gradient(90deg, var(--emerald), var(--cyan))";
      }
      const oscUnlocked = state.tutorialStep !== "repair_antenna";
      const countersUnlocked = state.tutorialStep === "shield_test" || state.tutorialStep === "complete";
      this.cardOscilloscope.classList.toggle("locked", !oscUnlocked);
      this.cardCounters.classList.toggle("locked", !countersUnlocked);
      if (state.tutorialStep !== "complete" && !state.popupOpen) {
        this.calDock.classList.remove("hidden");
        if (this.renderedTutorialStep !== state.tutorialStep) {
          this.renderTutorialStep(state.tutorialStep);
          this.renderedTutorialStep = state.tutorialStep;
        }
      } else {
        this.calDock.classList.add("hidden");
        if (state.tutorialStep === "complete") {
          this.renderedTutorialStep = "complete";
        }
      }
      const displayFreq = state.tutorialStep === "pitch_calibration" ? this.pitchSliderValue : t.plasmaFreqKhz;
      if (!oscUnlocked) {
        this.oscFreqLabel.textContent = "SENSOR OFFLINE";
      } else if (state.tutorialStep === "pitch_calibration") {
        this.oscFreqLabel.textContent = `TEST ${displayFreq.toFixed(2)} kHz`;
      } else {
        this.oscFreqLabel.textContent = `${displayFreq.toFixed(2)} kHz \u2022 ${t.plasmaDensityCm3.toFixed(3)} cm\u207B\xB3`;
      }
      this.drawOscilloscope(oscUnlocked, displayFreq, t.turbulence, t.zone, dt);
      if (!countersUnlocked) {
        this.counterModeLabel.textContent = "CALIBRATING...";
        this.valGcr.textContent = "-- cts/s";
        this.barGcr.style.width = "4%";
        this.valSolar.textContent = "-- km/s";
        this.barSolar.style.width = "4%";
      } else {
        this.counterModeLabel.textContent = cfg.hasDirectPlasmaSensor ? "PLS + PWS ACTIVE" : "PWS + GCR ACTIVE";
        this.valGcr.textContent = `${Math.round(t.cosmicRayCtsS)} cts/s`;
        this.barGcr.style.width = `${Math.min(100, t.cosmicRayCtsS / 220 * 100)}%`;
        if (cfg.hasDirectPlasmaSensor) {
          this.lblSolar.textContent = "Solar Wind (PLS)";
          this.valSolar.textContent = `${Math.round(t.solarWindKmS)} km/s`;
        } else {
          this.lblSolar.textContent = "Solar Wind (Est)";
          this.valSolar.textContent = `${Math.round(t.solarWindKmS)} km/s`;
        }
        this.barSolar.style.width = `${Math.min(100, t.solarWindKmS / 440 * 100)}%`;
      }
      this.btnShield.classList.toggle("shield-active", state.shieldActive);
      this.barShield.style.width = `${Math.max(0, Math.min(100, state.shieldEnergy))}%`;
      this.btnShield.disabled = state.tutorialStep === "repair_antenna" || state.tutorialStep === "pitch_calibration";
      const canLogTs = t.boundaryWindow === "termination_shock" && !state.terminationShockLogged && state.tutorialStep === "complete";
      const canLogHp = t.boundaryWindow === "heliopause" && !state.heliopauseLogged && state.tutorialStep === "complete";
      if (canLogTs) {
        this.btnLog.disabled = false;
        this.btnLog.classList.add("log-ready");
        this.btnLogLabel.textContent = "LOG SHOCK!";
        this.logHint.textContent = this.isCoarsePointer ? "TAP NOW!" : "PRESS E / CLICK";
      } else if (canLogHp) {
        this.btnLog.disabled = false;
        this.btnLog.classList.add("log-ready");
        this.btnLogLabel.textContent = "LOG HELIOPAUSE!";
        this.logHint.textContent = this.isCoarsePointer ? "TAP NOW!" : "PRESS E / CLICK";
      } else {
        this.btnLog.disabled = true;
        this.btnLog.classList.remove("log-ready");
        this.btnLogLabel.textContent = "LOG BOUNDARY";
        if (state.terminationShockLogged && state.heliopauseLogged) {
          this.logHint.textContent = "ALL LOGGED \u2713";
        } else if (state.terminationShockLogged) {
          this.logHint.textContent = "SEEK HELIOPAUSE";
        } else {
          this.logHint.textContent = "MONITOR GAUGES";
        }
      }
    }
    renderTutorialStep(step) {
      this.calControls.innerHTML = "";
      if (step === "repair_antenna") {
        this.calStepTag.textContent = "CALIBRATION 1 / 3 \u2022 SENSOR REPAIR";
        this.calTitle.textContent = "Repair Plasma-Wave Antenna (PWS)";
        this.calDesc.textContent = "Tap the pulsing golden ring on Voyager (or click Repair Antenna below) to bring the Plasma-Wave Oscilloscope online.";
        const btn = document.createElement("button");
        btn.className = "primary-cta";
        btn.style.minWidth = "175px";
        btn.style.minHeight = "44px";
        btn.style.fontSize = "14px";
        btn.style.padding = "8px 18px";
        btn.textContent = "Repair Antenna";
        btn.addEventListener("click", () => this.emit("repairAntenna"));
        this.calControls.appendChild(btn);
      } else if (step === "pitch_calibration") {
        this.pitchSliderValue = 0.45;
        this.pitchCalibrated = false;
        this.calStepTag.textContent = "CALIBRATION 2 / 3 \u2022 AUDIO PITCH SHIFT";
        this.calTitle.textContent = "Test Plasma-Wave Audio Pitch";
        this.calDesc.textContent = "Slide right above 2.0 kHz to hear how thin solar wind (low hum) jumps to a high whistle in dense interstellar plasma!";
        const wrap = document.createElement("div");
        wrap.className = "pitch-slider-wrap";
        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = "0.35";
        slider.max = "2.75";
        slider.step = "0.05";
        slider.value = String(this.pitchSliderValue);
        const labels = document.createElement("div");
        labels.className = "pitch-readout-row";
        labels.innerHTML = '<span>Solar Wind (0.4 kHz)</span><span id="cal-pitch-val">0.45 kHz</span><span>Interstellar (2.5 kHz)</span>';
        const confirmBtn = document.createElement("button");
        confirmBtn.className = "primary-cta";
        confirmBtn.style.minWidth = "155px";
        confirmBtn.style.minHeight = "44px";
        confirmBtn.style.fontSize = "14px";
        confirmBtn.style.padding = "8px 16px";
        confirmBtn.textContent = "Lock Pitch";
        slider.addEventListener("input", () => {
          const val = parseFloat(slider.value);
          this.pitchSliderValue = val;
          const readout = document.getElementById("cal-pitch-val");
          if (readout) readout.textContent = `${val.toFixed(2)} kHz`;
          this.emit("pitchSliderChanged", val);
          if (val >= 2) {
            this.pitchCalibrated = true;
            confirmBtn.textContent = "Confirm Lock \u2713";
          }
        });
        confirmBtn.addEventListener("click", () => {
          if (!this.pitchCalibrated) {
            this.pitchSliderValue = 2.4;
            slider.value = "2.4";
            this.emit("pitchSliderChanged", 2.4);
            this.pitchCalibrated = true;
          }
          this.emit("confirmPitchTest");
        });
        wrap.appendChild(slider);
        wrap.appendChild(labels);
        this.calControls.appendChild(wrap);
        this.calControls.appendChild(confirmBtn);
      } else if (step === "shield_test") {
        this.calStepTag.textContent = "CALIBRATION 3 / 3 \u2022 MAGNETIC SHIELD";
        this.calTitle.textContent = "Test Magnetic Deflection Shield";
        this.calDesc.textContent = "High-energy particles incoming! Activate MAG SHIELD (press Space or tap the Mag Shield button) to deflect the test plasma burst.";
      }
    }
    drawOscilloscope(unlocked, freqKhz, turbulence, zone, dt) {
      const ctx = this.oscCtx;
      if (!ctx) return;
      const w = this.oscCanvas.width;
      const h = this.oscCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 232, 255, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      for (let x = 0; x < w; x += 42) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      ctx.stroke();
      if (!unlocked) {
        ctx.strokeStyle = "rgba(255, 93, 122, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
        return;
      }
      this.oscPhase += dt * (4.5 + freqKhz * 4.2);
      let strokeColor = "#38e8ff";
      if (freqKhz >= 1.8 || zone === "heliopause" || zone === "interstellar") {
        strokeColor = "#c98aff";
      } else if (zone === "termination_shock" || zone === "heliosheath") {
        strokeColor = "#ffcb57";
      }
      const cycles = 2.2 + freqKhz * 5.2;
      const amp = h * (0.28 + Math.min(0.14, turbulence * 0.14));
      ctx.save();
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const nx = x / w;
        const envelope = Math.sin(nx * Math.PI);
        const mainWave = Math.sin(nx * Math.PI * 2 * cycles - this.oscPhase);
        const harmonic = Math.sin(nx * Math.PI * 2 * cycles * 2.1 + this.oscPhase * 1.4) * (0.15 + turbulence * 0.45);
        const y = h / 2 + (mainWave + harmonic) * amp * (0.45 + 0.55 * envelope);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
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
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const hud = new HudController();
    const soundEngine = new SoundEngine();
    soundEngine.preload().catch(() => {
    });
    const scene = new HeliosphereScene();
    scene.attachControllers(hud, soundEngine);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#040816",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          const canvas = g.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [scene]
    });
    window.game = {
      get state() {
        return scene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startMission(probe) {
        scene.startMission(probe);
      },
      skipTutorial() {
        scene.skipTutorial();
      }
    };
    void game;
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWdENmhsei9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kRW5naW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvSGVsaW9zcGhlcmVTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9taXNzaW9uRGF0YS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4vYXVkaW8vU291bmRFbmdpbmUnO1xuaW1wb3J0IHsgSGVsaW9zcGhlcmVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0hlbGlvc3BoZXJlU2NlbmUnO1xuaW1wb3J0IHsgUHJvYmVJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbi8qKlxuICogUGhhc2VyIDQgVGlsZVNwcml0ZSBoYXJkd2FyZS1yZXBlYXQgc2FmZWd1YXJkIHRvIGVsaW1pbmF0ZSBXZWJHTDEgbWlwbWFwIHNlYW1zXG4gKiB3aGVuIExJTkVBUl9NSVBNQVBfTElORUFSIGlzIGFjdGl2ZS5cbiAqL1xuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgZm9udCBsb2FkaW5nIHRpbWVvdXRcbiAgICB9XG4gIH1cblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcigpO1xuICBjb25zdCBzb3VuZEVuZ2luZSA9IG5ldyBTb3VuZEVuZ2luZSgpO1xuICBzb3VuZEVuZ2luZS5wcmVsb2FkKCkuY2F0Y2goKCkgPT4ge1xuICAgIC8vIE5vbi1mYXRhbCBpZiBhdWRpbyBkZWNvZGUgd2FpdHMgZm9yIGdlc3R1cmVcbiAgfSk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgSGVsaW9zcGhlcmVTY2VuZSgpO1xuICBzY2VuZS5hdHRhY2hDb250cm9sbGVycyhodWQsIHNvdW5kRW5naW5lKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDQwODE2JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZyk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGcuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDE2KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydE1pc3Npb24ocHJvYmU/OiBQcm9iZUlkKSB7XG4gICAgICBzY2VuZS5zdGFydE1pc3Npb24ocHJvYmUpO1xuICAgIH0sXG4gICAgc2tpcFR1dG9yaWFsKCkge1xuICAgICAgc2NlbmUuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSxcbiAgfTtcblxuICAvLyBFeHBvc2UgZ2FtZSBpbnN0YW5jZSBjbGVhbmx5IGZvciBkZWJ1Z2dpbmcgaWYgbmVlZGVkXG4gIHZvaWQgZ2FtZTtcbn1cblxuYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwaXRjaEVuYWJsZWQgPSB0cnVlO1xuXG4gIC8vIFJlYWwtdGltZSBQbGFzbWEtV2F2ZSBQaXRjaC1TaGlmdCBTeW50aGVzaXplciBub2RlcyAoYXR0YWNoZWQgdG8gYXVkaW8uY29udGV4dCAtPiBhdWRpby5zZnhHYWluKVxuICBwcml2YXRlIHBsYXNtYU9zY01haW46IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGxhc21hT3NjSGFybTogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwbGFzbWFMZm86IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGxhc21hTGZvR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwbGFzbWFGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwbGFzbWFHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBsYXNtYVJ1bm5pbmcgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdiZXlvbmRfc29sYXJfYnViYmxlX211dGUnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2hlbGlvc3BoZXJlX2JnbS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBjYWxpYnJhdGU6ICdhc3NldHMvYXVkaW8vc2Z4X2NhbGlicmF0ZS53YXYnLFxuICAgICAgc2hpZWxkT246ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZF9vbi53YXYnLFxuICAgICAgZGVmbGVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfZGVmbGVjdC53YXYnLFxuICAgICAgaGl0OiAnYXNzZXRzL2F1ZGlvL3NmeF9oaXQud2F2JyxcbiAgICAgIHBpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicsXG4gICAgICBkaXNjb3Zlcnk6ICdhc3NldHMvYXVkaW8vc2Z4X2Rpc2NvdmVyeS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQsIGZhZGVNczogNjUwIH0pO1xuICAgIH1cbiAgICB0aGlzLmVuc3VyZVBsYXNtYVN5bnRoKCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChcbiAgICBrZXk6ICdjbGljaycgfCAnY2FsaWJyYXRlJyB8ICdzaGllbGRPbicgfCAnZGVmbGVjdCcgfCAnaGl0JyB8ICdwaWNrdXAnIHwgJ2Rpc2NvdmVyeScsXG4gICAgcmF0ZSA9IDEuMFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgcmF0ZSwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmIChuZXh0KSB7XG4gICAgICB0aGlzLnNldFBsYXNtYVdhdmVUYXJnZXQoMC40LCAwLCBmYWxzZSk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzUGl0Y2hBdWRpb0VuYWJsZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucGl0Y2hFbmFibGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVBpdGNoQXVkaW8oKTogYm9vbGVhbiB7XG4gICAgdGhpcy5waXRjaEVuYWJsZWQgPSAhdGhpcy5waXRjaEVuYWJsZWQ7XG4gICAgaWYgKCF0aGlzLnBpdGNoRW5hYmxlZCkge1xuICAgICAgdGhpcy5zZXRQbGFzbWFXYXZlVGFyZ2V0KDAuNCwgMCwgZmFsc2UpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5waXRjaEVuYWJsZWQ7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVBsYXNtYVN5bnRoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBsYXNtYVJ1bm5pbmcpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4R2FpbiA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG9zY01haW4gPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgb3NjTWFpbi50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjTWFpbi5mcmVxdWVuY3kudmFsdWUgPSAzNDA7XG5cbiAgICAgIGNvbnN0IG9zY0hhcm0gPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgb3NjSGFybS50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zY0hhcm0uZnJlcXVlbmN5LnZhbHVlID0gNjgwO1xuXG4gICAgICBjb25zdCBoYXJtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBoYXJtR2Fpbi5nYWluLnZhbHVlID0gMC4yMjtcblxuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDYwMDtcbiAgICAgIGZpbHRlci5RLnZhbHVlID0gMi40O1xuXG4gICAgICBjb25zdCBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDAwMTtcblxuICAgICAgY29uc3QgbGZvID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGxmby50eXBlID0gJ3NpbmUnO1xuICAgICAgbGZvLmZyZXF1ZW5jeS52YWx1ZSA9IDUuNTtcblxuICAgICAgY29uc3QgbGZvR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBsZm9HYWluLmdhaW4udmFsdWUgPSA2O1xuXG4gICAgICBsZm8uY29ubmVjdChsZm9HYWluKTtcbiAgICAgIGxmb0dhaW4uY29ubmVjdChvc2NNYWluLmZyZXF1ZW5jeSk7XG5cbiAgICAgIG9zY01haW4uY29ubmVjdChmaWx0ZXIpO1xuICAgICAgb3NjSGFybS5jb25uZWN0KGhhcm1HYWluKTtcbiAgICAgIGhhcm1HYWluLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuXG4gICAgICBvc2NNYWluLnN0YXJ0KCk7XG4gICAgICBvc2NIYXJtLnN0YXJ0KCk7XG4gICAgICBsZm8uc3RhcnQoKTtcblxuICAgICAgdGhpcy5wbGFzbWFPc2NNYWluID0gb3NjTWFpbjtcbiAgICAgIHRoaXMucGxhc21hT3NjSGFybSA9IG9zY0hhcm07XG4gICAgICB0aGlzLnBsYXNtYUxmbyA9IGxmbztcbiAgICAgIHRoaXMucGxhc21hTGZvR2FpbiA9IGxmb0dhaW47XG4gICAgICB0aGlzLnBsYXNtYUZpbHRlciA9IGZpbHRlcjtcbiAgICAgIHRoaXMucGxhc21hR2FpbiA9IG1hc3RlckdhaW47XG4gICAgICB0aGlzLnBsYXNtYVJ1bm5pbmcgPSB0cnVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIFdlYkF1ZGlvIGNyZWF0aW9uIGZhaWx1cmVzIG9uIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTbW9vdGhseSB1cGRhdGVzIHRoZSByZWFsLXRpbWUgUGxhc21hLVdhdmUgYXVkaW8gcGl0Y2ggdG8gcmVmbGVjdCBsb2NhbCBwbGFzbWEgZnJlcXVlbmN5IChrSHopXG4gICAqIGFuZCB0dXJidWxlbmNlICgwLi4xKSwgbWltaWNraW5nIE5BU0EncyBWb3lhZ2VyIFBXUyBzb25pZmljYXRpb24hXG4gICAqL1xuICBwdWJsaWMgc2V0UGxhc21hV2F2ZVRhcmdldChcbiAgICBwbGFzbWFGcmVxS2h6OiBudW1iZXIsXG4gICAgdHVyYnVsZW5jZTogbnVtYmVyLFxuICAgIGFjdGl2ZTogYm9vbGVhbixcbiAgICB2b2x1bWVCb29zdCA9IDEuMFxuICApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGxhc21hUnVubmluZykge1xuICAgICAgaWYgKGFjdGl2ZSAmJiB0aGlzLnBpdGNoRW5hYmxlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgdGhpcy5lbnN1cmVQbGFzbWFTeW50aCgpO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLnBsYXNtYVJ1bm5pbmcpIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgaWYgKCFjdHggfHwgIXRoaXMucGxhc21hT3NjTWFpbiB8fCAhdGhpcy5wbGFzbWFPc2NIYXJtIHx8ICF0aGlzLnBsYXNtYUZpbHRlciB8fCAhdGhpcy5wbGFzbWFHYWluIHx8ICF0aGlzLnBsYXNtYUxmbyB8fCAhdGhpcy5wbGFzbWFMZm9HYWluKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIC8vIE1hcCBwbGFzbWFGcmVxS2h6ICh+MC4zNSBrSHogc29sYXIgd2luZCAuLiB+Mi42IGtIeiBpbnRlcnN0ZWxsYXIpIHRvIGF1ZGlibGUgbXVzaWNhbCBwaXRjaCAofjI0MCBIeiAuLiB+MTc1MCBIeilcbiAgICBjb25zdCBjbGFtcGVkS2h6ID0gTWF0aC5tYXgoMC4yNSwgTWF0aC5taW4oMy4yLCBwbGFzbWFGcmVxS2h6KSk7XG4gICAgY29uc3QgYXVkaWJsZUh6ID0gMTgwICsgY2xhbXBlZEtoeiAqIDU2MDtcblxuICAgIHRoaXMucGxhc21hT3NjTWFpbi5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKGF1ZGlibGVIeiwgbm93LCAwLjA4KTtcbiAgICB0aGlzLnBsYXNtYU9zY0hhcm0uZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShhdWRpYmxlSHogKiAxLjUsIG5vdywgMC4wOCk7XG4gICAgdGhpcy5wbGFzbWFGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShhdWRpYmxlSHogKiAxLjI1LCBub3csIDAuMDgpO1xuXG4gICAgLy8gVHVyYnVsZW5jZSBhZGRzIHN1YnRsZSBwbGFzbWEtd2F2ZSBzaGltbWVyXG4gICAgdGhpcy5wbGFzbWFMZm8uZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSg0LjAgKyB0dXJidWxlbmNlICogMTIuMCwgbm93LCAwLjEpO1xuICAgIHRoaXMucGxhc21hTGZvR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgzLjAgKyB0dXJidWxlbmNlICogMzIuMCwgbm93LCAwLjEpO1xuXG4gICAgY29uc3Qgc2hvdWxkU291bmQgPSBhY3RpdmUgJiYgdGhpcy5waXRjaEVuYWJsZWQgJiYgIXRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIGNvbnN0IHRhcmdldFZvbCA9IHNob3VsZFNvdW5kID8gTWF0aC5taW4oMC4xNiwgMC4wNzUgKiB2b2x1bWVCb29zdCkgOiAwLjAwMDE7XG4gICAgdGhpcy5wbGFzbWFHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRhcmdldFZvbCwgbm93LCAwLjEpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucGxhc21hT3NjTWFpbj8uc3RvcCgpO1xuICAgICAgdGhpcy5wbGFzbWFPc2NIYXJtPy5zdG9wKCk7XG4gICAgICB0aGlzLnBsYXNtYUxmbz8uc3RvcCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICAgIHRoaXMucGxhc21hUnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpby9Tb3VuZEVuZ2luZSc7XG5pbXBvcnQge1xuICBFRFVDQVRJT05BTF9DT05DRVBUUyxcbiAgUFJPQkVfQ09ORklHUyxcbiAgc2FtcGxlVGVsZW1ldHJ5LFxufSBmcm9tICcuLi9kYXRhL21pc3Npb25EYXRhJztcbmltcG9ydCB7XG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBQcm9iZUNvbmZpZyxcbiAgUHJvYmVJZCxcbiAgU2NyZWVuU3RhdGUsXG4gIFRlbGVtZXRyeVNhbXBsZSxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmludGVyZmFjZSBQYXJ0aWNsZVN0cmVhayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAga2luZDogJ3NvbGFyJyB8ICdjb3NtaWMnO1xufVxuXG5pbnRlcmZhY2UgRWRkeUhhemFyZCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgc3BpbjogbnVtYmVyO1xuICBkZWZsZWN0ZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBEYXRhUGlja3VwIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgSGVsaW9zcGhlcmVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgaHVkITogSHVkQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBzb3VuZEVuZ2luZSE6IFNvdW5kRW5naW5lO1xuXG4gIC8vIENvcmUgZ2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlblN0YXRlOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcHJvYmVJZDogUHJvYmVJZCA9ICd2b3lhZ2VyMSc7XG4gIHByaXZhdGUgcHJvYmVDb25maWc6IFByb2JlQ29uZmlnID0gUFJPQkVfQ09ORklHUy52b3lhZ2VyMTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXA6IFR1dG9yaWFsU3RlcCA9ICdyZXBhaXJfYW50ZW5uYSc7XG4gIHByaXZhdGUgZGlzdGFuY2VBdSA9IDc4LjA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGludGVncml0eSA9IDEwMDtcbiAgcHJpdmF0ZSBzaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaGllbGRFbmVyZ3kgPSAxMDA7XG4gIHByaXZhdGUgdGVybWluYXRpb25TaG9ja0xvZ2dlZCA9IGZhbHNlO1xuICBwcml2YXRlIGhlbGlvcGF1c2VMb2dnZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb3B1cE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaG93bkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgdHVyYnVsZW5jZUJvb3N0ID0gMDtcbiAgcHJpdmF0ZSBzaGllbGRSaXBwbGUgPSAwO1xuICBwcml2YXRlIGhpdEZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIGxhc3RUZWxlbWV0cnk6IFRlbGVtZXRyeVNhbXBsZTtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBlZmZlY3RzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByb2JlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHByb2JlVnggPSAwO1xuICBwcml2YXRlIHByb2JlVnkgPSAwO1xuICBwcml2YXRlIHByb2JlQmFzZVNjYWxlID0gMC40MjtcblxuICAvLyBEeW5hbWljIGVudGl0aWVzXG4gIHByaXZhdGUgc3RyZWFrczogUGFydGljbGVTdHJlYWtbXSA9IFtdO1xuICBwcml2YXRlIGVkZGllczogRWRkeUhhemFyZFtdID0gW107XG4gIHByaXZhdGUgcGlja3VwczogRGF0YVBpY2t1cFtdID0gW107XG4gIHByaXZhdGUgZWRkeVNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHBpY2t1cFNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHR1dG9yaWFsQnVyc3RTcGF3bmVkID0gZmFsc2U7XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5cz86IHtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNoaWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgcG9pbnRlckRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyVGFyZ2V0WCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlclRhcmdldFkgPSAwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgbGlzdGVuZXJzQm91bmQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0hlbGlvc3BoZXJlU2NlbmUnIH0pO1xuICAgIHRoaXMubGFzdFRlbGVtZXRyeSA9IHNhbXBsZVRlbGVtZXRyeSh0aGlzLnByb2JlQ29uZmlnLCB0aGlzLmRpc3RhbmNlQXUsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIGF0dGFjaENvbnRyb2xsZXJzKGh1ZDogSHVkQ29udHJvbGxlciwgc291bmRFbmdpbmU6IFNvdW5kRW5naW5lKTogdm9pZCB7XG4gICAgdGhpcy5odWQgPSBodWQ7XG4gICAgdGhpcy5zb3VuZEVuZ2luZSA9IHNvdW5kRW5naW5lO1xuICAgIGlmICghdGhpcy5saXN0ZW5lcnNCb3VuZCkge1xuICAgICAgdGhpcy5saXN0ZW5lcnNCb3VuZCA9IHRydWU7XG4gICAgICB0aGlzLmJpbmRIdWRFdmVudHMoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBvaW50ZXJEcmFnQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wb2ludGVyVGFyZ2V0WCA9IDA7XG4gICAgdGhpcy5wb2ludGVyVGFyZ2V0WSA9IDA7XG4gICAgdGhpcy5lZGRpZXMgPSBbXTtcbiAgICB0aGlzLnBpY2t1cHMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVlcF9zcGFjZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvZGVlcF9zcGFjZV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZveWFnZXIxJywgJ2Fzc2V0cy9zcHJpdGVzL3ZveWFnZXIxLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndm95YWdlcjInLCAnYXNzZXRzL3Nwcml0ZXMvdm95YWdlcjIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFzbWFfZWRkeScsICdhc3NldHMvc3ByaXRlcy9wbGFzbWFfZWRkeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RhdGFfcGFja2V0JywgJ2Fzc2V0cy9zcHJpdGVzL2RhdGFfcGFja2V0LnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdywgaCwgJ2RlZXBfc3BhY2VfYmcnKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLmVmZmVjdHNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy5wcm9iZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodyAqIDAuMjgsIGggKiAwLjQ2LCB0aGlzLnByb2JlQ29uZmlnLnNwcml0ZUtleSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAncmVwYWlyX2FudGVubmEnICYmICF0aGlzLnBvcHVwT3Blbikge1xuICAgICAgICB0aGlzLmNvbXBsZXRlQW50ZW5uYVJlcGFpcigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbml0U3RyZWFrcygpO1xuICAgIHRoaXMuc2V0dXBJbnB1dHMoKTtcbiAgICB0aGlzLmxheW91dEZvclZpZXdwb3J0KHcsIGgpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dEZvclZpZXdwb3J0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTeW5jIEhVRCBpbml0aWFsbHkgb24gdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5odWQ/LnVwZGF0ZUZyb21TdGF0ZSh0aGlzLmdldFNuYXBzaG90KCksIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSHVkRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkLm9uKCdzZWxlY3RQcm9iZScsIChwcm9iZSkgPT4ge1xuICAgICAgdGhpcy5wcm9iZUlkID0gcHJvYmU7XG4gICAgICB0aGlzLnByb2JlQ29uZmlnID0gUFJPQkVfQ09ORklHU1twcm9iZV07XG4gICAgICBpZiAodGhpcy5wcm9iZVNwcml0ZSkge1xuICAgICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFRleHR1cmUodGhpcy5wcm9iZUNvbmZpZy5zcHJpdGVLZXkpO1xuICAgICAgfVxuICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5U2Z4KCdjbGljaycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWQub24oJ3N0YXJ0TWlzc2lvbicsIChwcm9iZSkgPT4ge1xuICAgICAgdGhpcy5zdGFydE1pc3Npb24ocHJvYmUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWQub24oJ3JlcGxheU1pc3Npb24nLCAocHJvYmUpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKHByb2JlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLm9uKCd0b2dnbGVTaGllbGQnLCAoYWN0aXZlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucG9wdXBPcGVuKSByZXR1cm47XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdyZXBhaXJfYW50ZW5uYScgfHwgdGhpcy50dXRvcmlhbFN0ZXAgPT09ICdwaXRjaF9jYWxpYnJhdGlvbicpIHJldHVybjtcbiAgICAgIHRoaXMuc2V0U2hpZWxkKGFjdGl2ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZC5vbignbG9nQm91bmRhcnknLCAoKSA9PiB7XG4gICAgICB0aGlzLnRyeUxvZ0JvdW5kYXJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZC5vbigncmVwYWlyQW50ZW5uYScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09ICdyZXBhaXJfYW50ZW5uYScpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZUFudGVubmFSZXBhaXIoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLm9uKCdwaXRjaFNsaWRlckNoYW5nZWQnLCAoa2h6KSA9PiB7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnNldFBsYXNtYVdhdmVUYXJnZXQoa2h6LCAwLjE1LCB0cnVlLCAxLjQ1KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLm9uKCdjb25maXJtUGl0Y2hUZXN0JywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ3BpdGNoX2NhbGlicmF0aW9uJykge1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlTZngoJ2NhbGlicmF0ZScpO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAnc2hpZWxkX3Rlc3QnO1xuICAgICAgICB0aGlzLnR1dG9yaWFsQnVyc3RTcGF3bmVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnQ09VTlRFUlMgVU5MT0NLRUQhIFRFU1QgTUFHIFNISUVMRCcpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5odWQub24oJ3NraXBUdXRvcmlhbCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZC5vbignZGlzbWlzc1BvcHVwJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucG9wdXBPcGVuKSB7XG4gICAgICAgIHRoaXMucG9wdXBPcGVuID0gZmFsc2U7XG4gICAgICAgIHRoaXMuaHVkLmhpZGVFZHVjYXRpb25hbFBvcHVwKCk7XG4gICAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLm9uKCd0b2dnbGVNdXRlJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kRW5naW5lLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuaHVkLnNldEF1ZGlvTGFiZWxzKG11dGVkLCB0aGlzLnNvdW5kRW5naW5lLmlzUGl0Y2hBdWRpb0VuYWJsZWQoKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZC5vbigndG9nZ2xlUGl0Y2hBdWRpbycsICgpID0+IHtcbiAgICAgIGNvbnN0IHBpdGNoT24gPSB0aGlzLnNvdW5kRW5naW5lLnRvZ2dsZVBpdGNoQXVkaW8oKTtcbiAgICAgIHRoaXMuaHVkLnNldEF1ZGlvTGFiZWxzKHRoaXMuc291bmRFbmdpbmUuaXNNdXRlZCgpLCBwaXRjaE9uKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dHMoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmIChrYikge1xuICAgICAgdGhpcy5jdXJzb3JzID0ga2IuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICB3OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBhOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBzOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBkOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBzcGFjZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIHNoaWZ0OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNISUZUKSxcbiAgICAgICAgZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKSxcbiAgICAgICAgZW50ZXI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5rZXlzLnNwYWNlLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5wb3B1cE9wZW4pIHtcbiAgICAgICAgICB0aGlzLnBvcHVwT3BlbiA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuaHVkLmhpZGVFZHVjYXRpb25hbFBvcHVwKCk7XG4gICAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKHRoaXMucHJvYmVJZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdyZXBhaXJfYW50ZW5uYScpIHtcbiAgICAgICAgICAgIHRoaXMuY29tcGxldGVBbnRlbm5hUmVwYWlyKCk7XG4gICAgICAgICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ3NoaWVsZF90ZXN0JyB8fCB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ2NvbXBsZXRlJykge1xuICAgICAgICAgICAgdGhpcy5zZXRTaGllbGQoIXRoaXMuc2hpZWxkQWN0aXZlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmtleXMuZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wb3B1cE9wZW4pIHtcbiAgICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdyZXBhaXJfYW50ZW5uYScpIHtcbiAgICAgICAgICAgIHRoaXMuY29tcGxldGVBbnRlbm5hUmVwYWlyKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMudHJ5TG9nQm91bmRhcnkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmtleXMuZW50ZXIub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnBvcHVwT3Blbikge1xuICAgICAgICAgIHRoaXMucG9wdXBPcGVuID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5odWQuaGlkZUVkdWNhdGlvbmFsUG9wdXAoKTtcbiAgICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKHRoaXMucHJvYmVJZCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy50cnlMb2dCb3VuZGFyeSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBEaXJlY3QgdG91Y2ggLyBtb3VzZSBzdGVlcmluZyBhbnl3aGVyZSBvbiB0aGUgc3BhY2UgY2FudmFzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBvcHVwT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5zb3VuZEVuZ2luZS51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXRYID0gcHRyLng7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXRZID0gcHRyLnk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSAmJiBwdHIuaXNEb3duKSB7XG4gICAgICAgIHRoaXMucG9pbnRlclRhcmdldFggPSBwdHIueDtcbiAgICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0WSA9IHB0ci55O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRGb3JWaWV3cG9ydCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGggLyAxMDI0O1xuICAgICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKHNjYWxlWSwgc2NhbGVZKTtcbiAgICB9XG5cbiAgICAvLyBTY2FsZSBWb3lhZ2VyIGNsZWFubHkgcmVsYXRpdmUgdG8gdmlld3BvcnQgaGVpZ2h0L3dpZHRoXG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4odywgaCk7XG4gICAgdGhpcy5wcm9iZUJhc2VTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKG1pbkRpbSAvIDEzMjAsIDAuMzQsIDAuNTYpO1xuICAgIGlmICh0aGlzLnByb2JlU3ByaXRlKSB7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFNjYWxlKHRoaXMucHJvYmVCYXNlU2NhbGUpO1xuICAgICAgY29uc3QgYm91bmRzID0gdGhpcy5nZXRQbGF5Qm91bmRzKCk7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnByb2JlU3ByaXRlLngsIGJvdW5kcy5sZWZ0LCBib3VuZHMucmlnaHQpO1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS55ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wcm9iZVNwcml0ZS55LCBib3VuZHMudG9wLCBib3VuZHMuYm90dG9tKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFBsYXlCb3VuZHMoKTogeyBsZWZ0OiBudW1iZXI7IHJpZ2h0OiBudW1iZXI7IHRvcDogbnVtYmVyOyBib3R0b206IG51bWJlciB9IHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgaXNOYXJyb3cgPSB3IDwgNzYwO1xuICAgIHJldHVybiB7XG4gICAgICBsZWZ0OiBNYXRoLm1heCg2OCwgdyAqIDAuMSksXG4gICAgICByaWdodDogTWF0aC5taW4odyAtIDY4LCB3ICogMC44NCksXG4gICAgICB0b3A6IE1hdGgubWF4KDgyLCBoICogMC4xNSksXG4gICAgICBib3R0b206IGlzTmFycm93ID8gaCAtIDIyMCA6IGggLSAxNDgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN0cmVha3MoKTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWtzID0gW107XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQgfHwgNzIwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5zdHJlYWtzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdyxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIGgsXG4gICAgICAgIHZ4OiAyMjAgKyBNYXRoLnJhbmRvbSgpICogMjQwLFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgsXG4gICAgICAgIGxlbjogMTYgKyBNYXRoLnJhbmRvbSgpICogMzQsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICAgIGtpbmQ6IGkgPCA0OCA/ICdzb2xhcicgOiAnY29zbWljJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEeW5hbWljRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZWRkaWVzKSBlLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGlja3VwcykgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHRoaXMuZWRkaWVzID0gW107XG4gICAgdGhpcy5waWNrdXBzID0gW107XG4gIH1cblxuICBwdWJsaWMgc3RhcnRNaXNzaW9uKHByb2JlPzogUHJvYmVJZCk6IHZvaWQge1xuICAgIGlmIChwcm9iZSkge1xuICAgICAgdGhpcy5wcm9iZUlkID0gcHJvYmU7XG4gICAgICB0aGlzLnByb2JlQ29uZmlnID0gUFJPQkVfQ09ORklHU1twcm9iZV07XG4gICAgfVxuXG4gICAgdGhpcy5zb3VuZEVuZ2luZS51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmRFbmdpbmUucGxheVNmeCgnY2FsaWJyYXRlJyk7XG4gICAgdGhpcy5odWQuc2V0QXVkaW9MYWJlbHMoXG4gICAgICB0aGlzLnNvdW5kRW5naW5lLmlzTXV0ZWQoKSxcbiAgICAgIHRoaXMuc291bmRFbmdpbmUuaXNQaXRjaEF1ZGlvRW5hYmxlZCgpXG4gICAgKTtcblxuICAgIHRoaXMuY2xlYXJEeW5hbWljRW50aXRpZXMoKTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gJ3JlcGFpcl9hbnRlbm5hJztcbiAgICB0aGlzLmRpc3RhbmNlQXUgPSB0aGlzLnByb2JlQ29uZmlnLnN0YXJ0QXU7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5pbnRlZ3JpdHkgPSAxMDA7XG4gICAgdGhpcy5zaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNoaWVsZEVuZXJneSA9IDEwMDtcbiAgICB0aGlzLnRlcm1pbmF0aW9uU2hvY2tMb2dnZWQgPSBmYWxzZTtcbiAgICB0aGlzLmhlbGlvcGF1c2VMb2dnZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBvcHVwT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaG93bkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgdGhpcy50dXJidWxlbmNlQm9vc3QgPSAwO1xuICAgIHRoaXMuc2hpZWxkUmlwcGxlID0gMDtcbiAgICB0aGlzLmhpdEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuZWRkeVNwYXduVGltZXIgPSAxLjQ7XG4gICAgdGhpcy5waWNrdXBTcGF3blRpbWVyID0gMi4wO1xuICAgIHRoaXMudHV0b3JpYWxCdXJzdFNwYXduZWQgPSBmYWxzZTtcblxuICAgIGlmICh0aGlzLnByb2JlU3ByaXRlKSB7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFRleHR1cmUodGhpcy5wcm9iZUNvbmZpZy5zcHJpdGVLZXkpO1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5zY2FsZS53aWR0aCAqIDAuMjgsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40Nik7XG4gICAgfVxuICAgIHRoaXMucHJvYmVWeCA9IDA7XG4gICAgdGhpcy5wcm9iZVZ5ID0gMDtcblxuICAgIHRoaXMubGFzdFRlbGVtZXRyeSA9IHNhbXBsZVRlbGVtZXRyeSh0aGlzLnByb2JlQ29uZmlnLCB0aGlzLmRpc3RhbmNlQXUsIHRoaXMuc2ltVGltZSwgMCk7XG4gICAgdGhpcy5odWQuaGlkZUVkdWNhdGlvbmFsUG9wdXAoKTtcbiAgICB0aGlzLmh1ZC51cGRhdGVGcm9tU3RhdGUodGhpcy5nZXRTbmFwc2hvdCgpLCAwKTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYCR7dGhpcy5wcm9iZUNvbmZpZy5uYW1lfSBDQUxJQlJBVElPTiBJTklUSUFURURgKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gJ2NvbXBsZXRlJztcbiAgICB0aGlzLmNsZWFyRHluYW1pY0VudGl0aWVzKCk7XG4gICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5U2Z4KCdjYWxpYnJhdGUnKTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ0NBTElCUkFUSU9OIENPTVBMRVRFIFx1MjAyMiBGVUxMIFRIUlVTVCEnKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVBbnRlbm5hUmVwYWlyKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmRFbmdpbmUucGxheVNmeCgnY2FsaWJyYXRlJyk7XG4gICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAncGl0Y2hfY2FsaWJyYXRpb24nO1xuICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnUFdTIEFOVEVOTkEgT05MSU5FISBPU0NJTExPU0NPUEUgVU5MT0NLRUQnKTtcbiAgICB0aGlzLnNvdW5kRW5naW5lLnNldFBsYXNtYVdhdmVUYXJnZXQoMC40NSwgMC4xLCB0cnVlLCAxLjMpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTaGllbGQoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKGFjdGl2ZSAmJiB0aGlzLnNoaWVsZEVuZXJneSA8IDEyKSByZXR1cm47XG4gICAgaWYgKGFjdGl2ZSAmJiAhdGhpcy5zaGllbGRBY3RpdmUpIHtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheVNmeCgnc2hpZWxkT24nKTtcbiAgICB9XG4gICAgdGhpcy5zaGllbGRBY3RpdmUgPSBhY3RpdmU7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0UG9wdXAoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaG93bkNvbmNlcHRzLmhhcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgY29uc3QgY29uY2VwdCA9IEVEVUNBVElPTkFMX0NPTkNFUFRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFjb25jZXB0KSByZXR1cm47XG4gICAgdGhpcy5zaG93bkNvbmNlcHRzLmFkZChjb25jZXB0SWQpO1xuICAgIHRoaXMucG9wdXBPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLnBvaW50ZXJEcmFnQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5odWQuc2hvd0VkdWNhdGlvbmFsUG9wdXAoY29uY2VwdCk7XG4gIH1cblxuICBwcml2YXRlIHRyeUxvZ0JvdW5kYXJ5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy50dXRvcmlhbFN0ZXAgIT09ICdjb21wbGV0ZScpIHJldHVybjtcbiAgICBjb25zdCBidyA9IHRoaXMubGFzdFRlbGVtZXRyeS5ib3VuZGFyeVdpbmRvdztcbiAgICBpZiAoYncgPT09ICd0ZXJtaW5hdGlvbl9zaG9jaycgJiYgIXRoaXMudGVybWluYXRpb25TaG9ja0xvZ2dlZCkge1xuICAgICAgdGhpcy50ZXJtaW5hdGlvblNob2NrTG9nZ2VkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGVyciA9IE1hdGguYWJzKHRoaXMuZGlzdGFuY2VBdSAtIHRoaXMucHJvYmVDb25maWcudGVybWluYXRpb25TaG9ja0F1KTtcbiAgICAgIGNvbnN0IGJvbnVzID0gTWF0aC5yb3VuZCgzNTAgKyBNYXRoLm1heCgwLCAxNTAgLSBlcnIgKiA0MCkpO1xuICAgICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmludGVncml0eSArIDE1KTtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheVNmeCgnZGlzY292ZXJ5Jyk7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYFRFUk1JTkFUSU9OIFNIT0NLIExPR0dFRCEgKyR7Ym9udXN9IFBUU2AsIDI2MDApO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgyNSk7XG4gICAgfSBlbHNlIGlmIChidyA9PT0gJ2hlbGlvcGF1c2UnICYmICF0aGlzLmhlbGlvcGF1c2VMb2dnZWQpIHtcbiAgICAgIHRoaXMuaGVsaW9wYXVzZUxvZ2dlZCA9IHRydWU7XG4gICAgICBjb25zdCBlcnIgPSBNYXRoLmFicyh0aGlzLmRpc3RhbmNlQXUgLSB0aGlzLnByb2JlQ29uZmlnLmhlbGlvcGF1c2VBdSk7XG4gICAgICBjb25zdCBib251cyA9IE1hdGgucm91bmQoNTAwICsgTWF0aC5tYXgoMCwgMjAwIC0gZXJyICogNTApKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5pbnRlZ3JpdHkgKyAyMCk7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlTZngoJ2Rpc2NvdmVyeScpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICBgJHt0aGlzLnByb2JlQ29uZmlnLmNyb3NzaW5nWWVhcn0gSEVMSU9QQVVTRSBDT05GSVJNRUQhICske2JvbnVzfSBQVFNgLFxuICAgICAgICAyODAwXG4gICAgICApO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZShbMjAsIDMwLCAzMF0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQgfHwgNzIwO1xuXG4gICAgLy8gQmFja2dyb3VuZCAmIGFtYmllbnQgdGl0bGUgZHJpZnRcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKHRoaXMuYmdUaWxlKSB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9IGR0ICogMzY7XG4gICAgICBpZiAodGhpcy5wcm9iZVNwcml0ZSkge1xuICAgICAgICB0aGlzLnByb2JlU3ByaXRlLnggPSB3ICogMC4yNSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuOSkgKiAxNDtcbiAgICAgICAgdGhpcy5wcm9iZVNwcml0ZS55ID0gaCAqIDAuNDQgKyBNYXRoLmNvcyh0aGlzLnNpbVRpbWUgKiAxLjIpICogMTY7XG4gICAgICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC44KSAqIDAuMDMpO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVTdHJlYWtzKGR0LCA0MDAsIDEyLCAwLjEpO1xuICAgICAgdGhpcy5yZW5kZXJWZWN0b3JFZmZlY3RzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51cGRhdGVTdHJlYWtzKGR0LCAwLCAxOTAsIDAuMDUpO1xuICAgICAgdGhpcy5yZW5kZXJWZWN0b3JFZmZlY3RzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRnJlZXplIHNpbXVsYXRpb24gd2hpbGUgZWR1Y2F0aW9uYWwgcG9wdXAgaXMgb3BlblxuICAgIGlmICh0aGlzLnBvcHVwT3Blbikge1xuICAgICAgdGhpcy5zb3VuZEVuZ2luZS5zZXRQbGFzbWFXYXZlVGFyZ2V0KHRoaXMubGFzdFRlbGVtZXRyeS5wbGFzbWFGcmVxS2h6LCAwLjA1LCBmYWxzZSk7XG4gICAgICB0aGlzLmh1ZC51cGRhdGVGcm9tU3RhdGUodGhpcy5nZXRTbmFwc2hvdCgpLCBkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVhZCBzdGVlcmluZyAmIHNoaWVsZCBpbnB1dHNcbiAgICB0aGlzLnVwZGF0ZVByb2JlU3RlZXJpbmcoZHQpO1xuXG4gICAgLy8gU2hpZWxkIGVuZXJneSBtYW5hZ2VtZW50XG4gICAgaWYgKHRoaXMuc2hpZWxkQWN0aXZlKSB7XG4gICAgICB0aGlzLnNoaWVsZEVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkRW5lcmd5IC0gZHQgKiAyMik7XG4gICAgICBpZiAodGhpcy5zaGllbGRFbmVyZ3kgPD0gMCkge1xuICAgICAgICB0aGlzLnNoaWVsZEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNoaWVsZEVuZXJneSA9IE1hdGgubWluKDEwMCwgdGhpcy5zaGllbGRFbmVyZ3kgKyBkdCAqIDE2KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaGllbGRSaXBwbGUgPiAwKSB0aGlzLnNoaWVsZFJpcHBsZSA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkUmlwcGxlIC0gZHQgKiAyLjgpO1xuICAgIGlmICh0aGlzLnR1cmJ1bGVuY2VCb29zdCA+IDApIHRoaXMudHVyYnVsZW5jZUJvb3N0ID0gTWF0aC5tYXgoMCwgdGhpcy50dXJidWxlbmNlQm9vc3QgLSBkdCAqIDAuOSk7XG4gICAgaWYgKHRoaXMuaGl0Rmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaGl0Rmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaGl0Rmxhc2hUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLmhpdEZsYXNoVGltZXIgPT09IDAgJiYgdGhpcy5wcm9iZVNwcml0ZSkge1xuICAgICAgICB0aGlzLnByb2JlU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFR1dG9yaWFsIHN0ZXAgMyBzcGF3bnMgYSBzaW5nbGUgZnJpZW5kbHkgdGVzdCBwbGFzbWEgZ3VzdCBzbyBwbGF5ZXIgY2FuIGRlZmxlY3QgaXQhXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAnc2hpZWxkX3Rlc3QnKSB7XG4gICAgICBpZiAoIXRoaXMudHV0b3JpYWxCdXJzdFNwYXduZWQpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEJ1cnN0U3Bhd25lZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3Bhd25FZGR5KHRoaXMucHJvYmVTcHJpdGUueSwgMTkwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIEFVIGRpc3RhbmNlIG9uY2UgY2FsaWJyYXRpb24gaXMgY29tcGxldGVcbiAgICBsZXQgY3J1aXNlUmF0ZUF1UGVyU2VjID0gMDtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdjb21wbGV0ZScpIHtcbiAgICAgIC8vIFNsaWdodGx5IGZhc3RlciBpbiBvcGVuIHNvbGFyIHdpbmQgJiBJU00sIG1lYXN1cmVkIGluIGhlbGlvc2hlYXRoXG4gICAgICBjb25zdCBpblpvbmUgPSB0aGlzLmxhc3RUZWxlbWV0cnkuem9uZTtcbiAgICAgIGNydWlzZVJhdGVBdVBlclNlYyA9XG4gICAgICAgIGluWm9uZSA9PT0gJ3Rlcm1pbmF0aW9uX3Nob2NrJyB8fCBpblpvbmUgPT09ICdoZWxpb3BhdXNlJ1xuICAgICAgICAgID8gMC42MlxuICAgICAgICAgIDogaW5ab25lID09PSAnaGVsaW9zaGVhdGgnXG4gICAgICAgICAgPyAwLjg1XG4gICAgICAgICAgOiAxLjA1O1xuICAgICAgdGhpcy5kaXN0YW5jZUF1ICs9IGNydWlzZVJhdGVBdVBlclNlYyAqIGR0O1xuICAgICAgdGhpcy5zY29yZSArPSBkdCAqIDY7XG4gICAgfVxuXG4gICAgLy8gU2Nyb2xsIGRlZXAgc3BhY2UgYmFja2dyb3VuZCBzbW9vdGhseVxuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqICg0MiArIGNydWlzZVJhdGVBdVBlclNlYyAqIDc4KTtcbiAgICB9XG5cbiAgICAvLyBDb21wdXRlIGxpdmUgdGVsZW1ldHJ5XG4gICAgdGhpcy5sYXN0VGVsZW1ldHJ5ID0gc2FtcGxlVGVsZW1ldHJ5KFxuICAgICAgdGhpcy5wcm9iZUNvbmZpZyxcbiAgICAgIHRoaXMuZGlzdGFuY2VBdSxcbiAgICAgIHRoaXMuc2ltVGltZSxcbiAgICAgIHRoaXMudHVyYnVsZW5jZUJvb3N0XG4gICAgKTtcblxuICAgIC8vIFVwZGF0ZSByZWFsLXRpbWUgUGxhc21hLVdhdmUgYXVkaW8gcGl0Y2ggKGV4Y2VwdCBkdXJpbmcgc3RlcCAyIHdoZXJlIHNsaWRlciBjb250cm9scyBpdClcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdjb21wbGV0ZScpIHtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUuc2V0UGxhc21hV2F2ZVRhcmdldChcbiAgICAgICAgdGhpcy5sYXN0VGVsZW1ldHJ5LnBsYXNtYUZyZXFLaHosXG4gICAgICAgIHRoaXMubGFzdFRlbGVtZXRyeS50dXJidWxlbmNlLFxuICAgICAgICB0cnVlLFxuICAgICAgICAxLjBcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ3JlcGFpcl9hbnRlbm5hJykge1xuICAgICAgdGhpcy5zb3VuZEVuZ2luZS5zZXRQbGFzbWFXYXZlVGFyZ2V0KDAuNCwgMCwgZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgY29udGV4dHVhbCBLXHUyMDEzMTIgZWR1Y2F0aW9uYWwgcG9wdXBzIHJpZ2h0IGFzIGNvbmNlcHRzIGFwcGVhclxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ2NvbXBsZXRlJykge1xuICAgICAgaWYgKHRoaXMuZGlzdGFuY2VBdSA+PSB0aGlzLnByb2JlQ29uZmlnLnN0YXJ0QXUgKyAxLjIpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdFBvcHVwKCdoZWxpb3NwaGVyZScpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZGlzdGFuY2VBdSA+PSB0aGlzLnByb2JlQ29uZmlnLnRlcm1pbmF0aW9uU2hvY2tBdSAtIDIuMikge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0UG9wdXAoJ3Rlcm1pbmF0aW9uX3Nob2NrJyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kaXN0YW5jZUF1ID49IHRoaXMucHJvYmVDb25maWcudGVybWluYXRpb25TaG9ja0F1ICsgMy4yKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cCgnaGVsaW9zaGVhdGgnKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmRpc3RhbmNlQXUgPj0gdGhpcy5wcm9iZUNvbmZpZy5oZWxpb3BhdXNlQXUgLSAyLjIpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdFBvcHVwKCdoZWxpb3BhdXNlJyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kaXN0YW5jZUF1ID49IHRoaXMucHJvYmVDb25maWcuaGVsaW9wYXVzZUF1ICsgMi42KSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cCgnaW50ZXJzdGVsbGFyJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gJiB1cGRhdGUgaGF6YXJkcyBhbmQgZGF0YSBiZWFjb25zXG4gICAgdGhpcy51cGRhdGVTcGF3bmVyc0FuZEVudGl0aWVzKGR0KTtcblxuICAgIC8vIFVwZGF0ZSBzb2xhciB3aW5kICYgY29zbWljIHJheSBwYXJ0aWNsZSBzdHJlYWtzXG4gICAgdGhpcy51cGRhdGVTdHJlYWtzKFxuICAgICAgZHQsXG4gICAgICB0aGlzLmxhc3RUZWxlbWV0cnkuc29sYXJXaW5kS21TLFxuICAgICAgdGhpcy5sYXN0VGVsZW1ldHJ5LmNvc21pY1JheUN0c1MsXG4gICAgICB0aGlzLmxhc3RUZWxlbWV0cnkudHVyYnVsZW5jZVxuICAgICk7XG5cbiAgICAvLyBEcmF3IGdsb3dpbmcgdmVjdG9yIGJvdW5kYXJpZXMsIHNoaWVsZCwgYW5kIHBhcnRpY2xlIHN0cmVhbXNcbiAgICB0aGlzLnJlbmRlclZlY3RvckVmZmVjdHMoKTtcblxuICAgIC8vIENoZWNrIG1pc3Npb24gY29tcGxldGlvbiBvciBpbnRlZ3JpdHkgbG9zc1xuICAgIGlmICh0aGlzLmludGVncml0eSA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaE1pc3Npb24oZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5kaXN0YW5jZUF1ID49IHRoaXMucHJvYmVDb25maWcuZW5kQXUpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgICAgdGhpcy5maW5pc2hNaXNzaW9uKHRydWUpO1xuICAgIH1cblxuICAgIC8vIFB1c2ggc3RhdGUgdG8gSFVEICYgb3NjaWxsb3Njb3BlXG4gICAgdGhpcy5odWQudXBkYXRlRnJvbVN0YXRlKHRoaXMuZ2V0U25hcHNob3QoKSwgZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQcm9iZVN0ZWVyaW5nKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucHJvYmVTcHJpdGUpIHJldHVybjtcblxuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duIHx8IHRoaXMua2V5cz8uYS5pc0Rvd24pIGl4IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cz8uZC5pc0Rvd24pIGl4ICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5cz8udy5pc0Rvd24pIGl5IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlzPy5zLmlzRG93bikgaXkgKz0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmIChwYWRzKSB7XG4gICAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4yKSBpeCArPSBwYWQuYXhlc1swXTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yKSBpeSArPSBwYWQuYXhlc1sxXTtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAnY29tcGxldGUnKSB7XG4gICAgICAgICAgdGhpcy5zZXRTaGllbGQodHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgdGhpcy50cnlMb2dCb3VuZGFyeSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgc3BlZWQgPSAzNDA7XG4gICAgaWYgKGl4ICE9PSAwIHx8IGl5ICE9PSAwKSB7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGl4LCBpeSk7XG4gICAgICBjb25zdCB0YXJnZXRWeCA9IChpeCAvIE1hdGgubWF4KDEsIGxlbikpICogc3BlZWQ7XG4gICAgICBjb25zdCB0YXJnZXRWeSA9IChpeSAvIE1hdGgubWF4KDEsIGxlbikpICogc3BlZWQ7XG4gICAgICB0aGlzLnByb2JlVnggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5wcm9iZVZ4LCB0YXJnZXRWeCwgTWF0aC5taW4oMSwgZHQgKiAxMCkpO1xuICAgICAgdGhpcy5wcm9iZVZ5ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucHJvYmVWeSwgdGFyZ2V0VnksIE1hdGgubWluKDEsIGR0ICogMTApKTtcbiAgICAgIHRoaXMucG9pbnRlckRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucG9pbnRlckRyYWdBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5wb2ludGVyVGFyZ2V0WCAtIHRoaXMucHJvYmVTcHJpdGUueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5wb2ludGVyVGFyZ2V0WSAtIHRoaXMucHJvYmVTcHJpdGUueTtcbiAgICAgIHRoaXMucHJvYmVWeCA9IFBoYXNlci5NYXRoLkNsYW1wKGR4ICogNi4wLCAtc3BlZWQgKiAxLjE1LCBzcGVlZCAqIDEuMTUpO1xuICAgICAgdGhpcy5wcm9iZVZ5ID0gUGhhc2VyLk1hdGguQ2xhbXAoZHkgKiA2LjAsIC1zcGVlZCAqIDEuMTUsIHNwZWVkICogMS4xNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJvYmVWeCAqPSBNYXRoLnBvdygwLjA2LCBkdCk7XG4gICAgICB0aGlzLnByb2JlVnkgKj0gTWF0aC5wb3coMC4wNiwgZHQpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBoZWxpb3NoZWF0aCB0dXJidWxlbmNlIGJ1ZmZldGluZyB3aGVuIHVuc2hpZWxkZWRcbiAgICBjb25zdCBidWZmZXQgPVxuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPT09ICdjb21wbGV0ZScgJiYgIXRoaXMuc2hpZWxkQWN0aXZlXG4gICAgICAgID8gdGhpcy5sYXN0VGVsZW1ldHJ5LnR1cmJ1bGVuY2UgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA3LjUpICogMjhcbiAgICAgICAgOiAwO1xuXG4gICAgY29uc3QgYm91bmRzID0gdGhpcy5nZXRQbGF5Qm91bmRzKCk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS54ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnggKyB0aGlzLnByb2JlVnggKiBkdCxcbiAgICAgIGJvdW5kcy5sZWZ0LFxuICAgICAgYm91bmRzLnJpZ2h0XG4gICAgKTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnkgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIHRoaXMucHJvYmVTcHJpdGUueSArICh0aGlzLnByb2JlVnkgKyBidWZmZXQpICogZHQsXG4gICAgICBib3VuZHMudG9wLFxuICAgICAgYm91bmRzLmJvdHRvbVxuICAgICk7XG5cbiAgICAvLyBTdWJ0bGUgcGl0Y2ggdGlsdCBiYXNlZCBvbiB2ZXJ0aWNhbCB2ZWxvY2l0eVxuICAgIGNvbnN0IHRhcmdldFJvdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucHJvYmVWeSAvIDE1MDAsIC0wLjE4LCAwLjE4KTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFJvdGF0aW9uKFxuICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucHJvYmVTcHJpdGUucm90YXRpb24sIHRhcmdldFJvdCwgTWF0aC5taW4oMSwgZHQgKiAxMCkpXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25FZGR5KHlPdmVycmlkZT86IG51bWJlciwgc3BlZWRPdmVycmlkZT86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGJvdW5kcyA9IHRoaXMuZ2V0UGxheUJvdW5kcygpO1xuICAgIGNvbnN0IHkgPVxuICAgICAgeU92ZXJyaWRlICE9PSB1bmRlZmluZWRcbiAgICAgICAgPyBQaGFzZXIuTWF0aC5DbGFtcCh5T3ZlcnJpZGUsIGJvdW5kcy50b3AgKyAyMCwgYm91bmRzLmJvdHRvbSAtIDIwKVxuICAgICAgICA6IFBoYXNlci5NYXRoLkJldHdlZW4oYm91bmRzLnRvcCArIDI0LCBib3VuZHMuYm90dG9tIC0gMjQpO1xuICAgIGNvbnN0IHNjYWxlID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMjQsIDAuMzYpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHcgKyA3MCwgeSwgJ3BsYXNtYV9lZGR5Jykuc2V0U2NhbGUoc2NhbGUpLnNldERlcHRoKDgpO1xuICAgIHRoaXMuZWRkaWVzLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAgdng6IC0oc3BlZWRPdmVycmlkZSA/PyBQaGFzZXIuTWF0aC5CZXR3ZWVuKDE2NSwgMjU1KSksXG4gICAgICB2eTogUGhhc2VyLk1hdGguQmV0d2VlbigtMzUsIDM1KSxcbiAgICAgIHJhZGl1czogMTA4ICogc2NhbGUsXG4gICAgICBzcGluOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTIuMiwgMi4yKSxcbiAgICAgIGRlZmxlY3RlZDogZmFsc2UsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGlja3VwKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGJvdW5kcyA9IHRoaXMuZ2V0UGxheUJvdW5kcygpO1xuICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKGJvdW5kcy50b3AgKyAyOCwgYm91bmRzLmJvdHRvbSAtIDI4KTtcbiAgICBjb25zdCBzY2FsZSA9IDAuMjU7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UodyArIDYwLCB5LCAnZGF0YV9wYWNrZXQnKS5zZXRTY2FsZShzY2FsZSkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5waWNrdXBzLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAgdng6IC0xNDUsXG4gICAgICBiYXNlWTogeSxcbiAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICByYWRpdXM6IDkwICogc2NhbGUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNwYXduZXJzQW5kRW50aXRpZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kcyA9IHRoaXMuZ2V0UGxheUJvdW5kcygpO1xuICAgIGNvbnN0IHpvbmUgPSB0aGlzLmxhc3RUZWxlbWV0cnkuem9uZTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ2NvbXBsZXRlJykge1xuICAgICAgLy8gU3Bhd24gcGxhc21hIGVkZGllcyBwcmltYXJpbHkgaW4gVGVybWluYXRpb24gU2hvY2sgJiBIZWxpb3NoZWF0aCFcbiAgICAgIHRoaXMuZWRkeVNwYXduVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5lZGR5U3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgIGlmICh6b25lID09PSAnaGVsaW9zaGVhdGgnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkVkZHkoKTtcbiAgICAgICAgICB0aGlzLmVkZHlTcGF3blRpbWVyID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuMTUsIDEuODUpO1xuICAgICAgICB9IGVsc2UgaWYgKHpvbmUgPT09ICd0ZXJtaW5hdGlvbl9zaG9jaycgfHwgem9uZSA9PT0gJ2hlbGlvcGF1c2UnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkVkZHkoKTtcbiAgICAgICAgICB0aGlzLmVkZHlTcGF3blRpbWVyID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuOSwgMi42KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmVkZHlTcGF3blRpbWVyID0gMS42O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFNwYXduIGNhbGlicmF0aW9uIGRhdGEgYmVhY29ucyBhY3Jvc3MgYWxsIHpvbmVzXG4gICAgICB0aGlzLnBpY2t1cFNwYXduVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5waWNrdXBTcGF3blRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGF3blBpY2t1cCgpO1xuICAgICAgICB0aGlzLnBpY2t1cFNwYXduVGltZXIgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMi42LCAzLjgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHByb2JlUmFkaXVzID0gNDIgKiAodGhpcy5wcm9iZUJhc2VTY2FsZSAvIDAuNDIpO1xuICAgIGNvbnN0IHNoaWVsZFJhZGl1cyA9IDc0ICogKHRoaXMucHJvYmVCYXNlU2NhbGUgLyAwLjQyKTtcblxuICAgIC8vIFVwZGF0ZSBlZGRpZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5lZGRpZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGUgPSB0aGlzLmVkZGllc1tpXTtcbiAgICAgIGUuc3ByaXRlLnggKz0gZS52eCAqIGR0O1xuICAgICAgZS5zcHJpdGUueSArPSBlLnZ5ICogZHQ7XG4gICAgICBlLnNwcml0ZS5yb3RhdGlvbiArPSBlLnNwaW4gKiBkdDtcblxuICAgICAgaWYgKGUuc3ByaXRlLnkgPCBib3VuZHMudG9wICsgMTYgfHwgZS5zcHJpdGUueSA+IGJvdW5kcy5ib3R0b20gLSAxNikge1xuICAgICAgICBlLnZ5ICo9IC0xO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgICAgdGhpcy5wcm9iZVNwcml0ZS54LFxuICAgICAgICB0aGlzLnByb2JlU3ByaXRlLnksXG4gICAgICAgIGUuc3ByaXRlLngsXG4gICAgICAgIGUuc3ByaXRlLnlcbiAgICAgICk7XG5cbiAgICAgIGlmICghZS5kZWZsZWN0ZWQgJiYgdGhpcy5zaGllbGRBY3RpdmUgJiYgZGlzdCA8IHNoaWVsZFJhZGl1cyArIGUucmFkaXVzKSB7XG4gICAgICAgIGUuZGVmbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgZS52eCA9IE1hdGguYWJzKGUudngpICogMS40O1xuICAgICAgICBlLnZ5ID0gKGUuc3ByaXRlLnkgLSB0aGlzLnByb2JlU3ByaXRlLnkpICogNTtcbiAgICAgICAgdGhpcy5zaGllbGRSaXBwbGUgPSAxLjA7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNzU7XG4gICAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheVNmeCgnZGVmbGVjdCcpO1xuICAgICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKDE1KTtcblxuICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdzaGllbGRfdGVzdCcpIHtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9ICdjb21wbGV0ZSc7XG4gICAgICAgICAgdGhpcy5zaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlTZngoJ2NhbGlicmF0ZScpO1xuICAgICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnU0hJRUxEIFZFUklGSUVEISBCRUdJTk5JTkcgT1VURVIgVk9ZQUdFJywgMjUwMCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoIWUuZGVmbGVjdGVkICYmICF0aGlzLnNoaWVsZEFjdGl2ZSAmJiBkaXN0IDwgcHJvYmVSYWRpdXMgKyBlLnJhZGl1cyAqIDAuNzIpIHtcbiAgICAgICAgZS5kZWZsZWN0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnR1cmJ1bGVuY2VCb29zdCA9IDEuMDtcbiAgICAgICAgdGhpcy5oaXRGbGFzaFRpbWVyID0gMC4yODtcbiAgICAgICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRUaW50KDB4ZmY1ZDdhKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlTZngoJ2hpdCcpO1xuICAgICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKDMwKTtcblxuICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdzaGllbGRfdGVzdCcpIHtcbiAgICAgICAgICAvLyBSZXNwYXduIHRlc3QgZ3VzdCBnZW50bHkgaWYgcGxheWVyIG1pc3NlZCB0aGUgdHV0b3JpYWwgc2hpZWxkIHRlc3RcbiAgICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ0FDVElWQVRFIE1BRyBTSElFTEQgVE8gREVGTEVDVCEnKTtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsQnVyc3RTcGF3bmVkID0gZmFsc2U7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLmludGVncml0eSAtIDE2KTtcbiAgICAgICAgfVxuICAgICAgICBlLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZWRkaWVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChlLnNwcml0ZS54IDwgLTEyMCB8fCBlLnNwcml0ZS54ID4gdGhpcy5zY2FsZS53aWR0aCArIDI0MCkge1xuICAgICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdzaGllbGRfdGVzdCcgJiYgIWUuZGVmbGVjdGVkKSB7XG4gICAgICAgICAgdGhpcy50dXRvcmlhbEJ1cnN0U3Bhd25lZCA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5lZGRpZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBkYXRhIHBpY2t1cHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5waWNrdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5waWNrdXBzW2ldO1xuICAgICAgcC5zcHJpdGUueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnNwcml0ZS55ID0gcC5iYXNlWSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuMCArIHAucGhhc2UpICogMTQ7XG4gICAgICBwLnNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuOTtcblxuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgIHRoaXMucHJvYmVTcHJpdGUueCxcbiAgICAgICAgdGhpcy5wcm9iZVNwcml0ZS55LFxuICAgICAgICBwLnNwcml0ZS54LFxuICAgICAgICBwLnNwcml0ZS55XG4gICAgICApO1xuXG4gICAgICBpZiAoZGlzdCA8IHByb2JlUmFkaXVzICsgcC5yYWRpdXMpIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxMjA7XG4gICAgICAgIHRoaXMuc2hpZWxkRW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnNoaWVsZEVuZXJneSArIDI4KTtcbiAgICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuaW50ZWdyaXR5ICsgOCk7XG4gICAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheVNmeCgncGlja3VwJyk7XG4gICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnKzEyMCBTQ0lFTkNFIERBVEEgXHUyMDIyIFNISUVMRCBDSEFSR0VEJywgMTMwMCk7XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5waWNrdXBzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChwLnNwcml0ZS54IDwgLTkwKSB7XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5waWNrdXBzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0cmVha3MoXG4gICAgZHQ6IG51bWJlcixcbiAgICBzb2xhcldpbmRLbVM6IG51bWJlcixcbiAgICBjb3NtaWNSYXlDdHNTOiBudW1iZXIsXG4gICAgdHVyYnVsZW5jZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoIHx8IDEyODA7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0IHx8IDcyMDtcbiAgICBjb25zdCBzb2xhclJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoc29sYXJXaW5kS21TIC8gNDAwLCAwLCAxLjEpO1xuICAgIGNvbnN0IGdjclJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoY29zbWljUmF5Q3RzUyAvIDIwMCwgMC4wOCwgMS4xNSk7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdHJlYWtzKSB7XG4gICAgICBpZiAocy5raW5kID09PSAnc29sYXInKSB7XG4gICAgICAgIGNvbnN0IHNwZWVkTXVsdCA9IDAuMTUgKyBzb2xhclJhdGlvICogMS4xNTtcbiAgICAgICAgcy54ICs9IHMudnggKiBzcGVlZE11bHQgKiBkdDtcbiAgICAgICAgcy55ICs9IChzLnZ5ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMyArIHMueCAqIDAuMDEpICogdHVyYnVsZW5jZSAqIDU1KSAqIGR0O1xuICAgICAgICBzLmFscGhhID0gMC4wOCArIHNvbGFyUmF0aW8gKiAwLjU1O1xuICAgICAgICBpZiAocy54ID4gdyArIDYwKSB7XG4gICAgICAgICAgcy54ID0gLTQwO1xuICAgICAgICAgIHMueSA9IE1hdGgucmFuZG9tKCkgKiBoO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBHYWxhY3RpYyBjb3NtaWMgcmF5cyBzdHJlYW0gaW53YXJkIGZyb20gaW50ZXJzdGVsbGFyIHNwYWNlIChyaWdodC10by1sZWZ0IGRpYWdvbmFsKVxuICAgICAgICBzLnggLT0gKDI2MCArIGdjclJhdGlvICogMzQwKSAqIGR0O1xuICAgICAgICBzLnkgKz0gKDQ1ICsgKHMudnkgKiAxLjIpKSAqIGR0O1xuICAgICAgICBzLmFscGhhID0gMC4wNiArIGdjclJhdGlvICogMC43MjtcbiAgICAgICAgaWYgKHMueCA8IC02MCB8fCBzLnkgPiBoICsgNDApIHtcbiAgICAgICAgICBzLnggPSB3ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgICAgICBzLnkgPSBNYXRoLnJhbmRvbSgpICogaCAqIDAuODU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclZlY3RvckVmZmVjdHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZWZmZWN0c0dmeDtcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBEcmF3IGdsb3dpbmcgc29sYXIgd2luZCAmIGdhbGFjdGljIGNvc21pYyByYXkgc3RyZWFrc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0cmVha3MpIHtcbiAgICAgIGlmIChzLmtpbmQgPT09ICdzb2xhcicpIHtcbiAgICAgICAgaWYgKHMuYWxwaGEgPCAwLjA5KSBjb250aW51ZTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS44LCAweGZmZTA3ZCwgcy5hbHBoYSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHMueCAtIHMubGVuLCBzLnkpO1xuICAgICAgICBnLmxpbmVUbyhzLngsIHMueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMS44LCAweGM5OGFmZiwgcy5hbHBoYSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHMueCArIHMubGVuICogMS4yNSwgcy55IC0gcy5sZW4gKiAwLjIyKTtcbiAgICAgICAgZy5saW5lVG8ocy54LCBzLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBEcmF3IGdpYW50IGx1bWlub3VzIFRlcm1pbmF0aW9uIFNob2NrICYgSGVsaW9wYXVzZSBjdXJ2ZWQgbWFnbmV0aWMgYm91bmRhcnkgYXJjcyFcbiAgICBjb25zdCBhdVBlclNjcmVlbldpZHRoID0gMTQuMDtcbiAgICBjb25zdCBwcm9iZVNjcmVlblggPSB0aGlzLnByb2JlU3ByaXRlID8gdGhpcy5wcm9iZVNwcml0ZS54IDogdyAqIDAuMjg7XG5cbiAgICBjb25zdCBkcmF3Qm91bmRhcnlBcmMgPSAoXG4gICAgICB0YXJnZXRBdTogbnVtYmVyLFxuICAgICAgb3V0ZXJDb2xvcjogbnVtYmVyLFxuICAgICAgY29yZUNvbG9yOiBudW1iZXIsXG4gICAgICByYWRpdXNTY2FsZTogbnVtYmVyXG4gICAgKSA9PiB7XG4gICAgICBjb25zdCBkZWx0YUF1ID0gdGFyZ2V0QXUgLSB0aGlzLmRpc3RhbmNlQXU7XG4gICAgICBjb25zdCBzY3JlZW5YID0gcHJvYmVTY3JlZW5YICsgKGRlbHRhQXUgLyBhdVBlclNjcmVlbldpZHRoKSAqIHc7XG4gICAgICBpZiAoc2NyZWVuWCA8IC13ICogMC40NSB8fCBzY3JlZW5YID4gdyAqIDEuNDUpIHJldHVybjtcblxuICAgICAgY29uc3QgYXJjUmFkaXVzID0gTWF0aC5tYXgodywgaCkgKiByYWRpdXNTY2FsZTtcbiAgICAgIGNvbnN0IGNlbnRlclggPSBzY3JlZW5YIC0gYXJjUmFkaXVzO1xuICAgICAgY29uc3QgY2VudGVyWSA9IGggKiAwLjU7XG5cbiAgICAgIC8vIE11bHRpLWxheWVyZWQgbHVtaW5vdXMgdmVjdG9yIGdsb3dcbiAgICAgIGcubGluZVN0eWxlKDM0LCBvdXRlckNvbG9yLCAwLjA4KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGNlbnRlclgsIGNlbnRlclksIGFyY1JhZGl1cyk7XG5cbiAgICAgIGcubGluZVN0eWxlKDE0LCBvdXRlckNvbG9yLCAwLjIyKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGNlbnRlclgsIGNlbnRlclksIGFyY1JhZGl1cyk7XG5cbiAgICAgIGcubGluZVN0eWxlKDMuNSwgY29yZUNvbG9yLCAwLjg4KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGNlbnRlclgsIGNlbnRlclksIGFyY1JhZGl1cyk7XG4gICAgfTtcblxuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBJY29uaWMgZ2xvd2luZyBzb2xhciBidWJibGUgZWRnZSBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgICBjb25zdCBhcmNSID0gTWF0aC5tYXgodywgaCkgKiAwLjk1O1xuICAgICAgZy5saW5lU3R5bGUoMzYsIDB4MzhlOGZmLCAwLjA5KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHcgKiAwLjY4IC0gYXJjUiwgaCAqIDAuNSwgYXJjUik7XG4gICAgICBnLmxpbmVTdHlsZSgxMCwgMHgzOGU4ZmYsIDAuMjQpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodyAqIDAuNjggLSBhcmNSLCBoICogMC41LCBhcmNSKTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4YjY3OGZmLCAwLjgyKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHcgKiAwLjY4IC0gYXJjUiwgaCAqIDAuNSwgYXJjUik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRyYXdCb3VuZGFyeUFyYyh0aGlzLnByb2JlQ29uZmlnLnRlcm1pbmF0aW9uU2hvY2tBdSwgMHhmZmNiNTcsIDB4ZmZmMGIzLCAxLjE1KTtcbiAgICAgIGRyYXdCb3VuZGFyeUFyYyh0aGlzLnByb2JlQ29uZmlnLmhlbGlvcGF1c2VBdSwgMHgzOGU4ZmYsIDB4ZDhhNmZmLCAxLjM1KTtcbiAgICB9XG5cbiAgICAvLyAzLiBUdXRvcmlhbCBTdGVwIDEgZ2xvd2luZyBzZW5zb3IgcmVwYWlyIHJpbmcgb24gVm95YWdlclxuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09ICdyZXBhaXJfYW50ZW5uYScgJiYgdGhpcy5wcm9iZVNwcml0ZSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNi41KSAqIDAuMTQ7XG4gICAgICBjb25zdCByID0gNDYgKiBwdWxzZTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmZjYjU3LCAwLjkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy5wcm9iZVNwcml0ZS54LCB0aGlzLnByb2JlU3ByaXRlLnksIHIpO1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC41NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLnByb2JlU3ByaXRlLngsIHRoaXMucHJvYmVTcHJpdGUueSwgciAqIDEuMzUpO1xuICAgIH1cblxuICAgIC8vIDQuIE1hZ25ldGljIERlZmxlY3Rpb24gU2hpZWxkIGJ1YmJsZSBhcm91bmQgVm95YWdlclxuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgdGhpcy5zaGllbGRBY3RpdmUgJiYgdGhpcy5wcm9iZVNwcml0ZSkge1xuICAgICAgY29uc3QgYmFzZVIgPSA3MiAqICh0aGlzLnByb2JlQmFzZVNjYWxlIC8gMC40Mik7XG4gICAgICBjb25zdCBwdWxzZVIgPSBiYXNlUiArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDkpICogMyArIHRoaXMuc2hpZWxkUmlwcGxlICogMTI7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4MzhlOGZmLCAwLjEgKyB0aGlzLnNoaWVsZFJpcHBsZSAqIDAuMTUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHRoaXMucHJvYmVTcHJpdGUueCwgdGhpcy5wcm9iZVNwcml0ZS55LCBwdWxzZVIpO1xuXG4gICAgICBnLmxpbmVTdHlsZSg4LCAweDNlZjJiMiwgMC4yNCArIHRoaXMuc2hpZWxkUmlwcGxlICogMC4yNSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLnByb2JlU3ByaXRlLngsIHRoaXMucHJvYmVTcHJpdGUueSwgcHVsc2VSKTtcblxuICAgICAgZy5saW5lU3R5bGUoMi41LCAweDdlZmFmZiwgMC45Mik7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLnByb2JlU3ByaXRlLngsIHRoaXMucHJvYmVTcHJpdGUueSwgcHVsc2VSKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaE1pc3Npb24odmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc2hpZWxkQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zb3VuZEVuZ2luZS5zZXRQbGFzbWFXYXZlVGFyZ2V0KHRoaXMubGFzdFRlbGVtZXRyeS5wbGFzbWFGcmVxS2h6LCAwLCBmYWxzZSk7XG4gICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5U2Z4KHZpY3RvcnkgPyAnZGlzY292ZXJ5JyA6ICdoaXQnKTtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUZyb21TdGF0ZShzbmFwLCAwKTtcbiAgICB0aGlzLmh1ZC5zaG93RGVicmllZihzbmFwLCB2aWN0b3J5KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIHByb2JlOiB0aGlzLnByb2JlSWQsXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy5pbnRlZ3JpdHkgLyAyNSkpLFxuICAgICAgaW50ZWdyaXR5OiBNYXRoLnJvdW5kKHRoaXMuaW50ZWdyaXR5KSxcbiAgICAgIGRpc3RhbmNlQXU6IE51bWJlcih0aGlzLmRpc3RhbmNlQXUudG9GaXhlZCgyKSksXG4gICAgICB6b25lOiB0aGlzLmxhc3RUZWxlbWV0cnkuem9uZSxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBzaGllbGRBY3RpdmU6IHRoaXMuc2hpZWxkQWN0aXZlLFxuICAgICAgc2hpZWxkRW5lcmd5OiBNYXRoLnJvdW5kKHRoaXMuc2hpZWxkRW5lcmd5KSxcbiAgICAgIHRlcm1pbmF0aW9uU2hvY2tMb2dnZWQ6IHRoaXMudGVybWluYXRpb25TaG9ja0xvZ2dlZCxcbiAgICAgIGhlbGlvcGF1c2VMb2dnZWQ6IHRoaXMuaGVsaW9wYXVzZUxvZ2dlZCxcbiAgICAgIHBvcHVwT3BlbjogdGhpcy5wb3B1cE9wZW4sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnByb2JlU3ByaXRlPy54ID8/IDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVTcHJpdGU/LnkgPz8gMCksXG4gICAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVWeCksXG4gICAgICAgIHZ5OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVWeSksXG4gICAgICB9LFxuICAgICAgdGVsZW1ldHJ5OiB0aGlzLmxhc3RUZWxlbWV0cnksXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEVkdWNhdGlvbmFsQ29uY2VwdCwgUHJvYmVDb25maWcsIFByb2JlSWQsIFRlbGVtZXRyeVNhbXBsZSwgWm9uZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUFJPQkVfQ09ORklHUzogUmVjb3JkPFByb2JlSWQsIFByb2JlQ29uZmlnPiA9IHtcbiAgdm95YWdlcjE6IHtcbiAgICBpZDogJ3ZveWFnZXIxJyxcbiAgICBuYW1lOiAnVk9ZQUdFUiAxJyxcbiAgICBzcHJpdGVLZXk6ICd2b3lhZ2VyMScsXG4gICAgY3Jvc3NpbmdZZWFyOiAyMDEyLFxuICAgIHN0YXJ0QXU6IDc4LjAsXG4gICAgdGVybWluYXRpb25TaG9ja0F1OiA5NC4wLFxuICAgIGhlbGlvcGF1c2VBdTogMTIxLjYsXG4gICAgZW5kQXU6IDEzMS4wLFxuICAgIGhhc0RpcmVjdFBsYXNtYVNlbnNvcjogZmFsc2UsXG4gICAgYWNjZW50Q29sb3I6IDB4ZmZjYjU3LFxuICAgIGFjY2VudEhleDogJyNmZmNiNTcnLFxuICB9LFxuICB2b3lhZ2VyMjoge1xuICAgIGlkOiAndm95YWdlcjInLFxuICAgIG5hbWU6ICdWT1lBR0VSIDInLFxuICAgIHNwcml0ZUtleTogJ3ZveWFnZXIyJyxcbiAgICBjcm9zc2luZ1llYXI6IDIwMTgsXG4gICAgc3RhcnRBdTogNzIuMCxcbiAgICB0ZXJtaW5hdGlvblNob2NrQXU6IDg0LjAsXG4gICAgaGVsaW9wYXVzZUF1OiAxMTkuMCxcbiAgICBlbmRBdTogMTI5LjAsXG4gICAgaGFzRGlyZWN0UGxhc21hU2Vuc29yOiB0cnVlLFxuICAgIGFjY2VudENvbG9yOiAweDNlZjJiMixcbiAgICBhY2NlbnRIZXg6ICcjM2VmMmIyJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBaT05FX0xBQkVMUzogUmVjb3JkPFpvbmVJZCwgc3RyaW5nPiA9IHtcbiAgc29sYXJfd2luZDogJ1NPTEFSIFdJTkQnLFxuICB0ZXJtaW5hdGlvbl9zaG9jazogJ1RFUk1JTkFUSU9OIFNIT0NLJyxcbiAgaGVsaW9zaGVhdGg6ICdIRUxJT1NIRUFUSCcsXG4gIGhlbGlvcGF1c2U6ICdIRUxJT1BBVVNFJyxcbiAgaW50ZXJzdGVsbGFyOiAnSU5URVJTVEVMTEFSIE1FRElVTScsXG59O1xuXG5leHBvcnQgY29uc3QgRURVQ0FUSU9OQUxfQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIEVkdWNhdGlvbmFsQ29uY2VwdD4gPSB7XG4gIGhlbGlvc3BoZXJlOiB7XG4gICAgaWQ6ICdoZWxpb3NwaGVyZScsXG4gICAgYmFkZ2U6ICdTWVNURU0gT05MSU5FIFx1MjAyMiBTT0xBUiBCVUJCTEUnLFxuICAgIHRpdGxlOiAnV2VsY29tZSB0byB0aGUgT3V0ZXIgSGVsaW9zcGhlcmUnLFxuICAgIGJvZHk6ICdPdXIgU3VuIGNvbnN0YW50bHkgYmxvd3MgYSBzdXBlcnNvbmljIHN0cmVhbSBvZiBjaGFyZ2VkIHBhcnRpY2xlcyBjYWxsZWQgdGhlIHNvbGFyIHdpbmQuIEl0IGluZmxhdGVzIGEgZ2lhbnQgcHJvdGVjdGl2ZSBtYWduZXRpYyBidWJibGUgYXJvdW5kIG91ciBlbnRpcmUgU29sYXIgU3lzdGVtIFx1MjAxNCBvdmVyIDEyMCBBc3Ryb25vbWljYWwgVW5pdHMgKEFVKSB3aWRlIScsXG4gICAgdm9jYWJUZXJtOiAnQXN0cm9ub21pY2FsIFVuaXQgKEFVKScsXG4gICAgdm9jYWJEZWZpbml0aW9uOiAnVGhlIGF2ZXJhZ2UgZGlzdGFuY2UgZnJvbSBFYXJ0aCB0byB0aGUgU3VuIChhYm91dCAxNTAgbWlsbGlvbiBrbSkuIFBsdXRvIG9yYml0cyBhcm91bmQgMzkgQVU7IFZveWFnZXIgaXMgZmx5aW5nIGJleW9uZCAxMjAgQVUhJyxcbiAgfSxcbiAgdGVybWluYXRpb25fc2hvY2s6IHtcbiAgICBpZDogJ3Rlcm1pbmF0aW9uX3Nob2NrJyxcbiAgICBiYWRnZTogJ0JPVU5EQVJZIERFVEVDVEVEIFx1MjAyMiBTSE9DS1dBVkUnLFxuICAgIHRpdGxlOiAnVGhlIFRlcm1pbmF0aW9uIFNob2NrJyxcbiAgICBib2R5OiAnV2F0Y2ggeW91ciBnYXVnZXMhIFRoZSBzdXBlcnNvbmljIHNvbGFyIHdpbmQganVzdCBzbGFtbWVkIGludG8gdGhlIHByZXNzdXJlIG9mIGludGVyc3RlbGxhciBzcGFjZSBhbmQgc3VkZGVubHkgc2xvd2VkIGRvd24sIGp1c3QgbGlrZSB0YXAgd2F0ZXIgc3ByZWFkaW5nIG91dCBhbmQgcGlsaW5nIHVwIGluIGEgcmluZyBpbnNpZGUgYSBraXRjaGVuIHNpbmsuIENsaWNrIExPRyBCT1VOREFSWSB3aGVuIHlvdSBzcG90IHRoZSBzdWRkZW4gZHJvcCEnLFxuICAgIHZvY2FiVGVybTogJ1Rlcm1pbmF0aW9uIFNob2NrJyxcbiAgICB2b2NhYkRlZmluaXRpb246ICdUaGUgZ2xvd2luZyBib3VuZGFyeSB3aGVyZSBzb2xhciB3aW5kIHNsb3dzIGFicnVwdGx5IGZyb20gc3VwZXJzb25pYyBzcGVlZCAofjQwMCBrbS9zKSB0byBzdWJzb25pYyBzcGVlZCAofjEzMCBrbS9zKSwgaGVhdGluZyB1cCBhbmQgdHVybmluZyB0dXJidWxlbnQuJyxcbiAgfSxcbiAgaGVsaW9zaGVhdGg6IHtcbiAgICBpZDogJ2hlbGlvc2hlYXRoJyxcbiAgICBiYWRnZTogJ1RVUkJVTEVOQ0UgQUhFQUQgXHUyMDIyIFNISUVMRCBSRUFEWScsXG4gICAgdGl0bGU6ICdFbnRlcmluZyB0aGUgSGVsaW9zaGVhdGgnLFxuICAgIGJvZHk6ICdZb3UgYXJlIG5vdyBpbnNpZGUgdGhlIGJ1bXB5LCBjb21wcmVzc2VkIG91dGVyIGN1c2hpb24gb2YgdGhlIFN1blx1MjAxOXMgbWFnbmV0aWMgYnViYmxlLiBTd2lybGluZyBwbGFzbWEgZWRkaWVzIGFuZCBoaWdoLWVuZXJneSBndXN0cyBmaWxsIHRoaXMgcmVnaW9uLiBTdGVlciBhcm91bmQgZWRkaWVzIGFuZCBlbmdhZ2UgeW91ciBNYWduZXRpYyBEZWZsZWN0aW9uIFNoaWVsZCB0byBwcm90ZWN0IFZveWFnZXJcdTIwMTlzIGluc3RydW1lbnRzIScsXG4gICAgdm9jYWJUZXJtOiAnSGVsaW9zaGVhdGgnLFxuICAgIHZvY2FiRGVmaW5pdGlvbjogJ1RoZSB0dXJidWxlbnQgb3V0ZXIgbGF5ZXIgb2YgdGhlIEhlbGlvc3BoZXJlIGJldHdlZW4gdGhlIFRlcm1pbmF0aW9uIFNob2NrIGFuZCB0aGUgSGVsaW9wYXVzZSB3aGVyZSBzbG93ZWQgc29sYXIgd2luZCBwaWxlcyB1cCBhZ2FpbnN0IGdhbGFjdGljIHdpbmQuJyxcbiAgfSxcbiAgaGVsaW9wYXVzZToge1xuICAgIGlkOiAnaGVsaW9wYXVzZScsXG4gICAgYmFkZ2U6ICdISVNUT1JJQyBDUk9TU0lORyBcdTIwMjIgRURHRSBPRiBUSEUgU1VOJyxcbiAgICB0aXRsZTogJ1RoZSBIZWxpb3BhdXNlICYgR2FsYWN0aWMgQ29zbWljIFJheXMnLFxuICAgIGJvZHk6ICdMb29rIGF0IHlvdXIgT3NjaWxsb3Njb3BlIGFuZCBDb3NtaWMtUmF5IENvdW50ZXIhIFNvbGFyIHdpbmQgZHJvcHMgdG8gemVybyB3aGlsZSBjb2xkLCBkZW5zZSBpbnRlcnN0ZWxsYXIgcGxhc21hIG1ha2VzIHRoZSBQbGFzbWEtV2F2ZSBwaXRjaCBqdW1wIGhpZ2gsIGFuZCBHYWxhY3RpYyBDb3NtaWMgUmF5cyBzdXJnZSB3aXRob3V0IHRoZSBTdW5cdTIwMTlzIHNoaWVsZC4gQ2xpY2sgTE9HIEJPVU5EQVJZIHRvIGNvbmZpcm0gdGhlIGNyb3NzaW5nIScsXG4gICAgdm9jYWJUZXJtOiAnSGVsaW9wYXVzZSAmIENvc21pYyBSYXlzJyxcbiAgICB2b2NhYkRlZmluaXRpb246ICdUaGUgSGVsaW9wYXVzZSBpcyB0aGUgdHJ1ZSBlZGdlIG9mIHRoZSBTdW5cdTIwMTlzIG1hZ25ldGljIGJ1YmJsZS4gR2FsYWN0aWMgQ29zbWljIFJheXMgYXJlIHVsdHJhLWZhc3QgcGFydGljbGVzIGZyb20gZGlzdGFudCBleHBsb2Rpbmcgc3RhcnMgdGhhdCBmbG9vZCBpbiBvbmNlIHlvdSBsZWF2ZSB0aGUgYnViYmxlLicsXG4gIH0sXG4gIGludGVyc3RlbGxhcjoge1xuICAgIGlkOiAnaW50ZXJzdGVsbGFyJyxcbiAgICBiYWRnZTogJ0JFWU9ORCBUSEUgQlVCQkxFIFx1MjAyMiBERUVQIFNQQUNFJyxcbiAgICB0aXRsZTogJ0ludGVyc3RlbGxhciBTcGFjZSBSZWFjaGVkIScsXG4gICAgYm9keTogJ1lvdSBjcm9zc2VkIHRoZSBIZWxpb3BhdXNlISBPdXRzaWRlIHRoZSBTdW5cdTIwMTlzIG1hZ25ldGljIGJ1YmJsZSwgc3BhY2UgaXMgZmlsbGVkIHdpdGggY29sZCwgNDBcdTAwRDcgZGVuc2VyIGludGVyc3RlbGxhciBwbGFzbWEgZnJvbSB0aGUgTWlsa3kgV2F5IGdhbGF4eS4gTGlzdGVuIHRvIHRoZSBjbGVhciBoaWdoLXBpdGNoZWQgcGxhc21hIHdhdmUgaHVtIGFzIHlvdSBjb2xsZWN0IGZpbmFsIGludGVyc3RlbGxhciByZWFkaW5ncy4nLFxuICAgIHZvY2FiVGVybTogJ0ludGVyc3RlbGxhciBNZWRpdW0gKElTTSknLFxuICAgIHZvY2FiRGVmaW5pdGlvbjogJ1RoZSBjb2xkLCBkZW5zZSBnYXMsIG1hZ25ldGljIGZpZWxkcywgYW5kIGNvc21pYyByYXlzIGRyaWZ0aW5nIGluIHRoZSB2YXN0IHNwYWNlIGJldHdlZW4gc3RhcnMgYWNyb3NzIG91ciBnYWxheHkuJyxcbiAgfSxcbn07XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmZ1bmN0aW9uIHNtb290aHN0ZXAoZWRnZTA6IG51bWJlciwgZWRnZTE6IG51bWJlciwgeDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgdCA9IGNsYW1wKCh4IC0gZWRnZTApIC8gKGVkZ2UxIC0gZWRnZTApLCAwLCAxKTtcbiAgcmV0dXJuIHQgKiB0ICogKDMgLSAyICogdCk7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgcmVhbGlzdGljLCByZWFkYWJsZSBoZWxpb3NwaGVyaWMgdGVsZW1ldHJ5IGZvciBhbnkgQVUgYWxvbmcgVm95YWdlciAxIG9yIDIncyB0cmFqZWN0b3J5LlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2FtcGxlVGVsZW1ldHJ5KFxuICBwcm9iZTogUHJvYmVDb25maWcsXG4gIGF1OiBudW1iZXIsXG4gIHRpbWVTZWM6IG51bWJlcixcbiAgdHVyYnVsZW5jZUJvb3N0ID0gMFxuKTogVGVsZW1ldHJ5U2FtcGxlIHtcbiAgY29uc3QgdHMgPSBwcm9iZS50ZXJtaW5hdGlvblNob2NrQXU7XG4gIGNvbnN0IGhwID0gcHJvYmUuaGVsaW9wYXVzZUF1O1xuXG4gIGNvbnN0IHRzQmxlbmQgPSBzbW9vdGhzdGVwKHRzIC0gMS42LCB0cyArIDEuNiwgYXUpO1xuICBjb25zdCBocEJsZW5kID0gc21vb3Roc3RlcChocCAtIDEuNiwgaHAgKyAxLjYsIGF1KTtcblxuICAvLyBEZXRlcm1pbmUgem9uZVxuICBsZXQgem9uZTogWm9uZUlkID0gJ3NvbGFyX3dpbmQnO1xuICBpZiAoTWF0aC5hYnMoYXUgLSB0cykgPD0gMi4zKSB7XG4gICAgem9uZSA9ICd0ZXJtaW5hdGlvbl9zaG9jayc7XG4gIH0gZWxzZSBpZiAoYXUgPiB0cyArIDIuMyAmJiBhdSA8IGhwIC0gMi4zKSB7XG4gICAgem9uZSA9ICdoZWxpb3NoZWF0aCc7XG4gIH0gZWxzZSBpZiAoTWF0aC5hYnMoYXUgLSBocCkgPD0gMi4zKSB7XG4gICAgem9uZSA9ICdoZWxpb3BhdXNlJztcbiAgfSBlbHNlIGlmIChhdSA+IGhwICsgMi4zKSB7XG4gICAgem9uZSA9ICdpbnRlcnN0ZWxsYXInO1xuICB9XG5cbiAgLy8gU3VidGxlIHJlYWxpc3RpYyBpbnN0cnVtZW50IGppdHRlclxuICBjb25zdCB3YXZlMSA9IE1hdGguc2luKHRpbWVTZWMgKiAzLjEpICogMC41ICsgTWF0aC5jb3ModGltZVNlYyAqIDUuNykgKiAwLjU7XG4gIGNvbnN0IHdhdmUyID0gTWF0aC5zaW4odGltZVNlYyAqIDQuMyArIDEuNCk7XG5cbiAgLy8gU29sYXIgd2luZCBzcGVlZDogfjQwNSBrbS9zIC0+IGRyb3BzIHRvIH4xMzAga20vcyBhdCBUUyAtPiBkcm9wcyB0byAwIGttL3MgYXQgSFBcbiAgY29uc3QgYmFzZVNvbGFyV2luZCA9XG4gICAgNDA1ICogKDEgLSB0c0JsZW5kKSArIDEzMiAqIHRzQmxlbmQgKiAoMSAtIGhwQmxlbmQpO1xuICBjb25zdCBzb2xhcldpbmRLbVMgPSBNYXRoLm1heChcbiAgICAwLFxuICAgIGJhc2VTb2xhcldpbmQgKyB3YXZlMSAqICgxMiAqICgxIC0gaHBCbGVuZCkgKyB0dXJidWxlbmNlQm9vc3QgKiAxOClcbiAgKTtcblxuICAvLyBQbGFzbWEgZGVuc2l0eSAoY21eLTMpOiB0aGluIDAuMDAyIGluIHNvbGFyIHdpbmQgLT4gMC4wMDYgaW4gaGVsaW9zaGVhdGggLT4ganVtcHMgNDB4IHRvIH4wLjA4IGluIElTTVxuICBjb25zdCBiYXNlRGVuc2l0eSA9XG4gICAgMC4wMDIgKiAoMSAtIHRzQmxlbmQpICtcbiAgICAwLjAwNTUgKiB0c0JsZW5kICogKDEgLSBocEJsZW5kKSArXG4gICAgMC4wODIgKiBocEJsZW5kO1xuICBjb25zdCBwbGFzbWFEZW5zaXR5Q20zID0gTWF0aC5tYXgoXG4gICAgMC4wMDEsXG4gICAgYmFzZURlbnNpdHkgKiAoMSArIHdhdmUyICogMC4wOCArIHR1cmJ1bGVuY2VCb29zdCAqIDAuMTQpXG4gICk7XG5cbiAgLy8gRWxlY3Ryb24gcGxhc21hIGZyZXF1ZW5jeSBmX3AgXHUyMjQ4IDguOTggKiBzcXJ0KG5fZSkga0h6IChyZWFsIHBoeXNpY3MgZm9ybXVsYSEpXG4gIGNvbnN0IHBsYXNtYUZyZXFLaHogPVxuICAgIDguOTggKiBNYXRoLnNxcnQocGxhc21hRGVuc2l0eUNtMykgK1xuICAgIHR1cmJ1bGVuY2VCb29zdCAqIDAuMTggKiBNYXRoLnNpbih0aW1lU2VjICogMTIpO1xuXG4gIC8vIEdhbGFjdGljIENvc21pYyBSYXkgZmx1eCAoY3RzL3MpOiBsb3cgfjEyIGluc2lkZSBidWJibGUsIHJpc2VzIHNsaWdodGx5IGluIGhlbGlvc2hlYXRoICh+NDIpLCBzcGlrZXMgdG8gfjE5NSBvdXRzaWRlIEhlbGlvcGF1c2UhXG4gIGNvbnN0IGJhc2VHY3IgPVxuICAgIDEyICogKDEgLSB0c0JsZW5kKSArXG4gICAgNDQgKiB0c0JsZW5kICogKDEgLSBocEJsZW5kKSArXG4gICAgMTk2ICogaHBCbGVuZDtcbiAgY29uc3QgY29zbWljUmF5Q3RzUyA9IE1hdGgubWF4KFxuICAgIDUsXG4gICAgYmFzZUdjciArIHdhdmUxICogKDQgKyBocEJsZW5kICogMTEpICsgdHVyYnVsZW5jZUJvb3N0ICogOVxuICApO1xuXG4gIC8vIFR1cmJ1bGVuY2UgaW50ZW5zaXR5ICgwLi4xKTogY2FsbSBpbiBzb2xhciB3aW5kLCBoaWdoIGluIGhlbGlvc2hlYXRoLCBjYWxtIGluIElTTVxuICBjb25zdCBzaGVhdGhGYWN0b3IgPSBzbW9vdGhzdGVwKHRzIC0gMS41LCB0cyArIDIuMCwgYXUpICogKDEgLSBzbW9vdGhzdGVwKGhwIC0gMS41LCBocCArIDIuMCwgYXUpKTtcbiAgY29uc3QgdHVyYnVsZW5jZSA9IGNsYW1wKDAuMSArIHNoZWF0aEZhY3RvciAqIDAuNzggKyB0dXJidWxlbmNlQm9vc3QgKiAwLjQsIDAsIDEpO1xuXG4gIC8vIEJvdW5kYXJ5IGxvZ2dpbmcgd2luZG93c1xuICBsZXQgYm91bmRhcnlXaW5kb3c6ICdub25lJyB8ICd0ZXJtaW5hdGlvbl9zaG9jaycgfCAnaGVsaW9wYXVzZScgPSAnbm9uZSc7XG4gIGlmIChNYXRoLmFicyhhdSAtIHRzKSA8PSAzLjApIHtcbiAgICBib3VuZGFyeVdpbmRvdyA9ICd0ZXJtaW5hdGlvbl9zaG9jayc7XG4gIH0gZWxzZSBpZiAoTWF0aC5hYnMoYXUgLSBocCkgPD0gMy4wKSB7XG4gICAgYm91bmRhcnlXaW5kb3cgPSAnaGVsaW9wYXVzZSc7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGRpc3RhbmNlQXU6IGF1LFxuICAgIHpvbmUsXG4gICAgem9uZUxhYmVsOiBaT05FX0xBQkVMU1t6b25lXSxcbiAgICBzb2xhcldpbmRLbVMsXG4gICAgcGxhc21hRGVuc2l0eUNtMyxcbiAgICBwbGFzbWFGcmVxS2h6LFxuICAgIGNvc21pY1JheUN0c1MsXG4gICAgdHVyYnVsZW5jZSxcbiAgICBib3VuZGFyeVdpbmRvdyxcbiAgfTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgUFJPQkVfQ09ORklHUyB9IGZyb20gJy4uL2RhdGEvbWlzc2lvbkRhdGEnO1xuaW1wb3J0IHsgRWR1Y2F0aW9uYWxDb25jZXB0LCBHYW1lU3RhdGVTbmFwc2hvdCwgUHJvYmVJZCwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZEV2ZW50cyB7XG4gIHN0YXJ0TWlzc2lvbjogKHByb2JlOiBQcm9iZUlkKSA9PiB2b2lkO1xuICBzZWxlY3RQcm9iZTogKHByb2JlOiBQcm9iZUlkKSA9PiB2b2lkO1xuICB0b2dnbGVTaGllbGQ6IChhY3RpdmU6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIGxvZ0JvdW5kYXJ5OiAoKSA9PiB2b2lkO1xuICByZXBhaXJBbnRlbm5hOiAoKSA9PiB2b2lkO1xuICBwaXRjaFNsaWRlckNoYW5nZWQ6IChraHo6IG51bWJlcikgPT4gdm9pZDtcbiAgY29uZmlybVBpdGNoVGVzdDogKCkgPT4gdm9pZDtcbiAgc2tpcFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBkaXNtaXNzUG9wdXA6ICgpID0+IHZvaWQ7XG4gIHRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIHRvZ2dsZVBpdGNoQXVkaW86ICgpID0+IHZvaWQ7XG4gIHJlcGxheU1pc3Npb246IChwcm9iZTogUHJvYmVJZCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8SHVkRXZlbnRzPiB7XG4gIHByaXZhdGUgc2VsZWN0ZWRQcm9iZTogUHJvYmVJZCA9ICd2b3lhZ2VyMSc7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBvdmVybGF5VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG92ZXJsYXlFZHU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG92ZXJsYXlEZWJyaWVmOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b3BIdWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJvdHRvbURlY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhbERvY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXR1c1RvYXN0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFByb2JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRBdTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkWm9uZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEludGVncml0eTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGl0Y2hBdWRpbzogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjYXJkT3NjaWxsb3Njb3BlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXJkQ291bnRlcnM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9zY0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgb3NjQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuICBwcml2YXRlIG9zY0ZyZXFMYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY291bnRlck1vZGVMYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsR2NyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJHY3I6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxibFNvbGFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxTb2xhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyU29sYXI6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuU2hpZWxkOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzaGllbGRIaW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJTaGllbGQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkxvZzogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTG9nTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxvZ0hpbnQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY2FsU3RlcFRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FsVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhbERlc2M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhbENvbnRyb2xzOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVkdUJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlZHVUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWR1Qm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWR1Vm9jYWI6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZGVicmllZktpY2tlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVicmllZlRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWJyaWVmU3VtbWFyeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0Q3Jvc3NpbmdzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0TWF4QXU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blN3aXRjaFByb2JlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlbmRlcmVkVHV0b3JpYWxTdGVwOiBUdXRvcmlhbFN0ZXAgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvc2NQaGFzZSA9IDA7XG4gIHByaXZhdGUgcGl0Y2hTbGlkZXJWYWx1ZSA9IDAuNDI7XG4gIHByaXZhdGUgcGl0Y2hDYWxpYnJhdGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcblxuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMub3ZlcmxheVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktdGl0bGUnKSE7XG4gICAgdGhpcy5vdmVybGF5RWR1ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktZWR1JykhO1xuICAgIHRoaXMub3ZlcmxheURlYnJpZWYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1kZWJyaWVmJykhO1xuICAgIHRoaXMudG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gICAgdGhpcy5ib3R0b21EZWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1kZWNrJykhO1xuICAgIHRoaXMuY2FsRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWxpYnJhdGlvbi1kb2NrJykhO1xuICAgIHRoaXMuc3RhdHVzVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdHVzLXRvYXN0JykhO1xuXG4gICAgdGhpcy5odWRQcm9iZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvYmUnKSE7XG4gICAgdGhpcy5odWRBdSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYXUnKSE7XG4gICAgdGhpcy5odWRab25lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC16b25lJykhO1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuaHVkSW50ZWdyaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1pbnRlZ3JpdHknKSE7XG4gICAgdGhpcy5idG5QaXRjaEF1ZGlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1waXRjaC1hdWRpbycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5jYXJkT3NjaWxsb3Njb3BlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtb3NjaWxsb3Njb3BlJykhO1xuICAgIHRoaXMuY2FyZENvdW50ZXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtY291bnRlcnMnKSE7XG4gICAgdGhpcy5vc2NDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3NjaWxsb3Njb3BlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMub3NjQ3R4ID0gdGhpcy5vc2NDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICB0aGlzLm9zY0ZyZXFMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvc2MtZnJlcS1sYWJlbCcpITtcbiAgICB0aGlzLmNvdW50ZXJNb2RlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY291bnRlci1tb2RlLWxhYmVsJykhO1xuICAgIHRoaXMudmFsR2NyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1nY3InKSE7XG4gICAgdGhpcy5iYXJHY3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWdjcicpITtcbiAgICB0aGlzLmxibFNvbGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1zb2xhcicpITtcbiAgICB0aGlzLnZhbFNvbGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zb2xhcicpITtcbiAgICB0aGlzLmJhclNvbGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1zb2xhcicpITtcblxuICAgIHRoaXMuYnRuU2hpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaGllbGQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNoaWVsZEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZWxkLWhpbnQnKSE7XG4gICAgdGhpcy5iYXJTaGllbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXNoaWVsZCcpITtcbiAgICB0aGlzLmJ0bkxvZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9nJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5Mb2dMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9nLWxhYmVsJykhO1xuICAgIHRoaXMubG9nSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2ctaGludCcpITtcblxuICAgIHRoaXMuY2FsU3RlcFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWwtc3RlcC10YWcnKSE7XG4gICAgdGhpcy5jYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWwtdGl0bGUnKSE7XG4gICAgdGhpcy5jYWxEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbC1kZXNjJykhO1xuICAgIHRoaXMuY2FsQ29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsLWNvbnRyb2xzJykhO1xuXG4gICAgdGhpcy5lZHVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtYmFkZ2UnKSE7XG4gICAgdGhpcy5lZHVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtdGl0bGUnKSE7XG4gICAgdGhpcy5lZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICAgIHRoaXMuZWR1Vm9jYWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LXZvY2FiJykhO1xuXG4gICAgdGhpcy5kZWJyaWVmS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYta2lja2VyJykhO1xuICAgIHRoaXMuZGVicmllZlRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtdGl0bGUnKSE7XG4gICAgdGhpcy5kZWJyaWVmU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLXN1bW1hcnknKSE7XG4gICAgdGhpcy5zdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgICB0aGlzLnN0YXRDcm9zc2luZ3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1jcm9zc2luZ3MnKSE7XG4gICAgdGhpcy5zdGF0TWF4QXUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1tYXgtYXUnKSE7XG4gICAgdGhpcy5idG5Td2l0Y2hQcm9iZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3dpdGNoLXByb2JlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmFwcGx5RGV2aWNlQ29weSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseURldmljZUNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgdGl0bGVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKTtcbiAgICBpZiAodGhpcy5pc0NvYXJzZVBvaW50ZXIpIHtcbiAgICAgIGlmICh0aXRsZUhpbnQpIHtcbiAgICAgICAgdGl0bGVIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgU3BhY2UgdG8gU3RlZXIgXHUyMDIyIFRhcCBNYWcgU2hpZWxkIFx1MjAyMiBUYXAgTG9nIEJvdW5kYXJ5JztcbiAgICAgIH1cbiAgICAgIHRoaXMuc2hpZWxkSGludC50ZXh0Q29udGVudCA9ICdUQVAgVE8gVE9HR0xFJztcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRpdGxlSGludCkge1xuICAgICAgICB0aXRsZUhpbnQudGV4dENvbnRlbnQgPSAnV0FTRCAvIEFycm93cyBvciBEcmFnIHRvIFN0ZWVyIFx1MjAyMiBTcGFjZSBmb3IgU2hpZWxkIFx1MjAyMiBFIHRvIExvZyBCb3VuZGFyeSc7XG4gICAgICB9XG4gICAgICB0aGlzLnNoaWVsZEhpbnQudGV4dENvbnRlbnQgPSAnSE9MRCAvIFRBUCBTUEFDRSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFByb2JlIHNlbGVjdG9yXG4gICAgY29uc3Qgb3B0MSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcHQtdm95YWdlcjEnKSE7XG4gICAgY29uc3Qgb3B0MiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcHQtdm95YWdlcjInKSE7XG4gICAgY29uc3Qgc2VsZWN0UHJvYmUgPSAocHJvYmU6IFByb2JlSWQpID0+IHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRQcm9iZSA9IHByb2JlO1xuICAgICAgb3B0MS5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIHByb2JlID09PSAndm95YWdlcjEnKTtcbiAgICAgIG9wdDIuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBwcm9iZSA9PT0gJ3ZveWFnZXIyJyk7XG4gICAgICB0aGlzLmVtaXQoJ3NlbGVjdFByb2JlJywgcHJvYmUpO1xuICAgIH07XG4gICAgb3B0MS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHNlbGVjdFByb2JlKCd2b3lhZ2VyMScpKTtcbiAgICBvcHQyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2VsZWN0UHJvYmUoJ3ZveWFnZXIyJykpO1xuXG4gICAgLy8gU3RhcnQgTWlzc2lvblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXJ0TWlzc2lvbicsIHRoaXMuc2VsZWN0ZWRQcm9iZSk7XG4gICAgfSk7XG5cbiAgICAvLyBBdWRpbyB0b2dnbGVzXG4gICAgdGhpcy5idG5QaXRjaEF1ZGlvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCd0b2dnbGVQaXRjaEF1ZGlvJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCd0b2dnbGVNdXRlJyk7XG4gICAgfSk7XG5cbiAgICAvLyBTa2lwIFR1dG9yaWFsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1za2lwLXR1dG9yaWFsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCdza2lwVHV0b3JpYWwnKTtcbiAgICB9KTtcblxuICAgIC8vIFNoaWVsZCBidXR0b24gKGNsaWNrL3RhcCB0b2dnbGVzIHNoaWVsZCBjbGVhbmx5IGZvciBib3RoIHRvdWNoIGFuZCBtb3VzZSlcbiAgICB0aGlzLmJ0blNoaWVsZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSAhdGhpcy5idG5TaGllbGQuY2xhc3NMaXN0LmNvbnRhaW5zKCdzaGllbGQtYWN0aXZlJyk7XG4gICAgICB0aGlzLmVtaXQoJ3RvZ2dsZVNoaWVsZCcsIG5leHQpO1xuICAgIH0pO1xuXG4gICAgLy8gTG9nIEJvdW5kYXJ5IGJ1dHRvblxuICAgIHRoaXMuYnRuTG9nLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmJ0bkxvZy5kaXNhYmxlZCkge1xuICAgICAgICB0aGlzLmVtaXQoJ2xvZ0JvdW5kYXJ5Jyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBFZHVjYXRpb25hbCBDb250aW51ZVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZWR1LWNvbnRpbnVlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCdkaXNtaXNzUG9wdXAnKTtcbiAgICB9KTtcblxuICAgIC8vIERlYnJpZWYgYWN0aW9uc1xuICAgIHRoaXMuYnRuU3dpdGNoUHJvYmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBvdGhlcjogUHJvYmVJZCA9IHRoaXMuc2VsZWN0ZWRQcm9iZSA9PT0gJ3ZveWFnZXIxJyA/ICd2b3lhZ2VyMicgOiAndm95YWdlcjEnO1xuICAgICAgdGhpcy5zZWxlY3RlZFByb2JlID0gb3RoZXI7XG4gICAgICB0aGlzLmVtaXQoJ3JlcGxheU1pc3Npb24nLCBvdGhlcik7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgncmVwbGF5TWlzc2lvbicsIHRoaXMuc2VsZWN0ZWRQcm9iZSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0QXVkaW9MYWJlbHMobXV0ZWQ6IGJvb2xlYW4sIHBpdGNoT246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlg6IE9GRicgOiAnU0ZYOiBPTic7XG4gICAgdGhpcy5idG5QaXRjaEF1ZGlvLnRleHRDb250ZW50ID0gcGl0Y2hPbiA/ICdXQVZFIEFVRElPOiBPTicgOiAnV0FWRSBBVURJTzogT0ZGJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBkdXJhdGlvbk1zID0gMjEwMCk6IHZvaWQge1xuICAgIC8vIERvIG5vdCBvdmVybGFwIHRoZSBDYWxpYnJhdGlvbiBXaXphcmQgZG9jayB3aGlsZSBvbmJvYXJkaW5nIGlzIHZpc2libGVcbiAgICBpZiAoIXRoaXMuY2FsRG9jay5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLnN0YXR1c1RvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zdGF0dXNUb2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5zdGF0dXNUb2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnN0YXR1c1RvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0VkdWNhdGlvbmFsUG9wdXAoY29uY2VwdDogRWR1Y2F0aW9uYWxDb25jZXB0KTogdm9pZCB7XG4gICAgdGhpcy5lZHVCYWRnZS50ZXh0Q29udGVudCA9IGNvbmNlcHQuYmFkZ2U7XG4gICAgdGhpcy5lZHVUaXRsZS50ZXh0Q29udGVudCA9IGNvbmNlcHQudGl0bGU7XG4gICAgdGhpcy5lZHVCb2R5LnRleHRDb250ZW50ID0gY29uY2VwdC5ib2R5O1xuICAgIHRoaXMuZWR1Vm9jYWIuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtjb25jZXB0LnZvY2FiVGVybX06PC9zdHJvbmc+ICR7Y29uY2VwdC52b2NhYkRlZmluaXRpb259YDtcbiAgICB0aGlzLm92ZXJsYXlFZHUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZUVkdWNhdGlvbmFsUG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5vdmVybGF5RWR1LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dEZWJyaWVmKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCwgdmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IFBST0JFX0NPTkZJR1Nbc3RhdGUucHJvYmVdO1xuICAgIGNvbnN0IGNyb3NzaW5ncyA9XG4gICAgICAoc3RhdGUudGVybWluYXRpb25TaG9ja0xvZ2dlZCA/IDEgOiAwKSArIChzdGF0ZS5oZWxpb3BhdXNlTG9nZ2VkID8gMSA6IDApO1xuICAgIGNvbnN0IG90aGVyTmFtZSA9IHN0YXRlLnByb2JlID09PSAndm95YWdlcjEnID8gJ1ZveWFnZXIgMiAoMjAxOCknIDogJ1ZveWFnZXIgMSAoMjAxMiknO1xuXG4gICAgdGhpcy5kZWJyaWVmS2lja2VyLnRleHRDb250ZW50ID0gdmljdG9yeVxuICAgICAgPyBgJHtjZmcubmFtZX0gXHUyMDIyICR7Y2ZnLmNyb3NzaW5nWWVhcn0gSU5URVJTVEVMTEFSIENST1NTSU5HYFxuICAgICAgOiBgJHtjZmcubmFtZX0gXHUyMDIyIFNJR05BTCBMT1NUYDtcbiAgICB0aGlzLmRlYnJpZWZUaXRsZS50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnQkVZT05EIFRIRSBTT0xBUiBCVUJCTEUhJyA6ICdURUxFTUVUUlkgSU5URVJSVVBURUQnO1xuICAgIHRoaXMuZGVicmllZlN1bW1hcnkudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/IGBPdXRzdGFuZGluZyBoZWxpb3NwaGVyaWMgcGh5c2ljcyEgJHtjZmcubmFtZX0gY3Jvc3NlZCB0aGUgVGVybWluYXRpb24gU2hvY2sgKCR7Y2ZnLnRlcm1pbmF0aW9uU2hvY2tBdS50b0ZpeGVkKDEpfSBBVSkgYW5kIEhlbGlvcGF1c2UgKCR7Y2ZnLmhlbGlvcGF1c2VBdS50b0ZpeGVkKDEpfSBBVSksIGNvbmZpcm1pbmcgY29sZCwgZGVuc2UgaW50ZXJzdGVsbGFyIHBsYXNtYSBiZXlvbmQgdGhlIFN1bidzIG1hZ25ldGljIHNoaWVsZC5gXG4gICAgICA6IGBIZWxpb3NoZWF0aCB0dXJidWxlbmNlIG92ZXJ3aGVsbWVkICR7Y2ZnLm5hbWV9J3MgdGVsZW1ldHJ5IGRpc2guIFVzZSB5b3VyIE1hZ25ldGljIERlZmxlY3Rpb24gU2hpZWxkIGR1cmluZyBwbGFzbWEgZ3VzdHMgYW5kIHdlYXZlIGFyb3VuZCBzd2lybGluZyBlZGRpZXMhYDtcblxuICAgIHRoaXMuc3RhdFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUuc2NvcmUpKTtcbiAgICB0aGlzLnN0YXRDcm9zc2luZ3MudGV4dENvbnRlbnQgPSBgJHtjcm9zc2luZ3N9IC8gMmA7XG4gICAgdGhpcy5zdGF0TWF4QXUudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5kaXN0YW5jZUF1LnRvRml4ZWQoMSl9IEFVYDtcbiAgICB0aGlzLmJ0blN3aXRjaFByb2JlLnRleHRDb250ZW50ID0gYEZseSAke290aGVyTmFtZX1gO1xuXG4gICAgdGhpcy5vdmVybGF5RGVicmllZi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVGcm9tU3RhdGUoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90LCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNUaXRsZSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBpc0dhbWVPdmVyID0gc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgdGhpcy5vdmVybGF5VGl0bGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuYm90dG9tRGVjay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICBpZiAoIWlzR2FtZU92ZXIpIHtcbiAgICAgIHRoaXMub3ZlcmxheURlYnJpZWYuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgaWYgKCFpc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMuY2FsRG9jay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjZmcgPSBQUk9CRV9DT05GSUdTW3N0YXRlLnByb2JlXTtcbiAgICBjb25zdCB0ID0gc3RhdGUudGVsZW1ldHJ5O1xuXG4gICAgLy8gVG9wIEhVRFxuICAgIHRoaXMuaHVkUHJvYmUudGV4dENvbnRlbnQgPSBjZmcubmFtZTtcbiAgICB0aGlzLmh1ZEF1LnRleHRDb250ZW50ID0gYCR7dC5kaXN0YW5jZUF1LnRvRml4ZWQoMSl9IEFVYDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUuc2NvcmUpKTtcblxuICAgIHRoaXMuaHVkWm9uZS50ZXh0Q29udGVudCA9IHQuem9uZUxhYmVsO1xuICAgIHRoaXMuaHVkWm9uZS5jbGFzc05hbWUgPSAnem9uZS1waWxsJztcbiAgICBpZiAodC56b25lID09PSAndGVybWluYXRpb25fc2hvY2snKSB0aGlzLmh1ZFpvbmUuY2xhc3NMaXN0LmFkZCgnc2hvY2snKTtcbiAgICBlbHNlIGlmICh0LnpvbmUgPT09ICdoZWxpb3NoZWF0aCcpIHRoaXMuaHVkWm9uZS5jbGFzc0xpc3QuYWRkKCdzaGVhdGgnKTtcbiAgICBlbHNlIGlmICh0LnpvbmUgPT09ICdoZWxpb3BhdXNlJyB8fCB0LnpvbmUgPT09ICdpbnRlcnN0ZWxsYXInKSB0aGlzLmh1ZFpvbmUuY2xhc3NMaXN0LmFkZCgnaGVsaW9wYXVzZScpO1xuXG4gICAgdGhpcy5odWRJbnRlZ3JpdHkuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHN0YXRlLmludGVncml0eSkpfSVgO1xuICAgIGlmIChzdGF0ZS5pbnRlZ3JpdHkgPCAzNSkge1xuICAgICAgdGhpcy5odWRJbnRlZ3JpdHkuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjVkN2EsICNmZjlkM2IpJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRJbnRlZ3JpdHkuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsIHZhcigtLWVtZXJhbGQpLCB2YXIoLS1jeWFuKSknO1xuICAgIH1cblxuICAgIC8vIFByb2dyZXNzaXZlIHVubG9jayB2aXN1YWwgc3RhdGUgZHVyaW5nIHR1dG9yaWFsXG4gICAgY29uc3Qgb3NjVW5sb2NrZWQgPSBzdGF0ZS50dXRvcmlhbFN0ZXAgIT09ICdyZXBhaXJfYW50ZW5uYSc7XG4gICAgY29uc3QgY291bnRlcnNVbmxvY2tlZCA9XG4gICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09ICdzaGllbGRfdGVzdCcgfHwgc3RhdGUudHV0b3JpYWxTdGVwID09PSAnY29tcGxldGUnO1xuICAgIHRoaXMuY2FyZE9zY2lsbG9zY29wZS5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhb3NjVW5sb2NrZWQpO1xuICAgIHRoaXMuY2FyZENvdW50ZXJzLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFjb3VudGVyc1VubG9ja2VkKTtcblxuICAgIC8vIENhbGlicmF0aW9uIFdpemFyZCBVSVxuICAgIGlmIChzdGF0ZS50dXRvcmlhbFN0ZXAgIT09ICdjb21wbGV0ZScgJiYgIXN0YXRlLnBvcHVwT3Blbikge1xuICAgICAgdGhpcy5jYWxEb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgaWYgKHRoaXMucmVuZGVyZWRUdXRvcmlhbFN0ZXAgIT09IHN0YXRlLnR1dG9yaWFsU3RlcCkge1xuICAgICAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcChzdGF0ZS50dXRvcmlhbFN0ZXApO1xuICAgICAgICB0aGlzLnJlbmRlcmVkVHV0b3JpYWxTdGVwID0gc3RhdGUudHV0b3JpYWxTdGVwO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbERvY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBpZiAoc3RhdGUudHV0b3JpYWxTdGVwID09PSAnY29tcGxldGUnKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZWRUdXRvcmlhbFN0ZXAgPSAnY29tcGxldGUnO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE9zY2lsbG9zY29wZSAmIGNvdW50ZXJzXG4gICAgY29uc3QgZGlzcGxheUZyZXEgPVxuICAgICAgc3RhdGUudHV0b3JpYWxTdGVwID09PSAncGl0Y2hfY2FsaWJyYXRpb24nXG4gICAgICAgID8gdGhpcy5waXRjaFNsaWRlclZhbHVlXG4gICAgICAgIDogdC5wbGFzbWFGcmVxS2h6O1xuXG4gICAgaWYgKCFvc2NVbmxvY2tlZCkge1xuICAgICAgdGhpcy5vc2NGcmVxTGFiZWwudGV4dENvbnRlbnQgPSAnU0VOU09SIE9GRkxJTkUnO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUudHV0b3JpYWxTdGVwID09PSAncGl0Y2hfY2FsaWJyYXRpb24nKSB7XG4gICAgICB0aGlzLm9zY0ZyZXFMYWJlbC50ZXh0Q29udGVudCA9IGBURVNUICR7ZGlzcGxheUZyZXEudG9GaXhlZCgyKX0ga0h6YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vc2NGcmVxTGFiZWwudGV4dENvbnRlbnQgPSBgJHtkaXNwbGF5RnJlcS50b0ZpeGVkKDIpfSBrSHogXHUyMDIyICR7dC5wbGFzbWFEZW5zaXR5Q20zLnRvRml4ZWQoMyl9IGNtXHUyMDdCXHUwMEIzYDtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdPc2NpbGxvc2NvcGUob3NjVW5sb2NrZWQsIGRpc3BsYXlGcmVxLCB0LnR1cmJ1bGVuY2UsIHQuem9uZSwgZHQpO1xuXG4gICAgLy8gQ29zbWljIFJheXMgJiBTb2xhciBXaW5kXG4gICAgaWYgKCFjb3VudGVyc1VubG9ja2VkKSB7XG4gICAgICB0aGlzLmNvdW50ZXJNb2RlTGFiZWwudGV4dENvbnRlbnQgPSAnQ0FMSUJSQVRJTkcuLi4nO1xuICAgICAgdGhpcy52YWxHY3IudGV4dENvbnRlbnQgPSAnLS0gY3RzL3MnO1xuICAgICAgdGhpcy5iYXJHY3Iuc3R5bGUud2lkdGggPSAnNCUnO1xuICAgICAgdGhpcy52YWxTb2xhci50ZXh0Q29udGVudCA9ICctLSBrbS9zJztcbiAgICAgIHRoaXMuYmFyU29sYXIuc3R5bGUud2lkdGggPSAnNCUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvdW50ZXJNb2RlTGFiZWwudGV4dENvbnRlbnQgPSBjZmcuaGFzRGlyZWN0UGxhc21hU2Vuc29yXG4gICAgICAgID8gJ1BMUyArIFBXUyBBQ1RJVkUnXG4gICAgICAgIDogJ1BXUyArIEdDUiBBQ1RJVkUnO1xuICAgICAgdGhpcy52YWxHY3IudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHQuY29zbWljUmF5Q3RzUyl9IGN0cy9zYDtcbiAgICAgIHRoaXMuYmFyR2NyLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCAodC5jb3NtaWNSYXlDdHNTIC8gMjIwKSAqIDEwMCl9JWA7XG5cbiAgICAgIGlmIChjZmcuaGFzRGlyZWN0UGxhc21hU2Vuc29yKSB7XG4gICAgICAgIHRoaXMubGJsU29sYXIudGV4dENvbnRlbnQgPSAnU29sYXIgV2luZCAoUExTKSc7XG4gICAgICAgIHRoaXMudmFsU29sYXIudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHQuc29sYXJXaW5kS21TKX0ga20vc2A7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxibFNvbGFyLnRleHRDb250ZW50ID0gJ1NvbGFyIFdpbmQgKEVzdCknO1xuICAgICAgICB0aGlzLnZhbFNvbGFyLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0LnNvbGFyV2luZEttUyl9IGttL3NgO1xuICAgICAgfVxuICAgICAgdGhpcy5iYXJTb2xhci5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKHQuc29sYXJXaW5kS21TIC8gNDQwKSAqIDEwMCl9JWA7XG4gICAgfVxuXG4gICAgLy8gU2hpZWxkIEJ1dHRvblxuICAgIHRoaXMuYnRuU2hpZWxkLmNsYXNzTGlzdC50b2dnbGUoJ3NoaWVsZC1hY3RpdmUnLCBzdGF0ZS5zaGllbGRBY3RpdmUpO1xuICAgIHRoaXMuYmFyU2hpZWxkLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBzdGF0ZS5zaGllbGRFbmVyZ3kpKX0lYDtcbiAgICB0aGlzLmJ0blNoaWVsZC5kaXNhYmxlZCA9XG4gICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09ICdyZXBhaXJfYW50ZW5uYScgfHwgc3RhdGUudHV0b3JpYWxTdGVwID09PSAncGl0Y2hfY2FsaWJyYXRpb24nO1xuXG4gICAgLy8gTG9nIEJvdW5kYXJ5IEJ1dHRvblxuICAgIGNvbnN0IGNhbkxvZ1RzID1cbiAgICAgIHQuYm91bmRhcnlXaW5kb3cgPT09ICd0ZXJtaW5hdGlvbl9zaG9jaycgJiZcbiAgICAgICFzdGF0ZS50ZXJtaW5hdGlvblNob2NrTG9nZ2VkICYmXG4gICAgICBzdGF0ZS50dXRvcmlhbFN0ZXAgPT09ICdjb21wbGV0ZSc7XG4gICAgY29uc3QgY2FuTG9nSHAgPVxuICAgICAgdC5ib3VuZGFyeVdpbmRvdyA9PT0gJ2hlbGlvcGF1c2UnICYmXG4gICAgICAhc3RhdGUuaGVsaW9wYXVzZUxvZ2dlZCAmJlxuICAgICAgc3RhdGUudHV0b3JpYWxTdGVwID09PSAnY29tcGxldGUnO1xuXG4gICAgaWYgKGNhbkxvZ1RzKSB7XG4gICAgICB0aGlzLmJ0bkxvZy5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5Mb2cuY2xhc3NMaXN0LmFkZCgnbG9nLXJlYWR5Jyk7XG4gICAgICB0aGlzLmJ0bkxvZ0xhYmVsLnRleHRDb250ZW50ID0gJ0xPRyBTSE9DSyEnO1xuICAgICAgdGhpcy5sb2dIaW50LnRleHRDb250ZW50ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnVEFQIE5PVyEnIDogJ1BSRVNTIEUgLyBDTElDSyc7XG4gICAgfSBlbHNlIGlmIChjYW5Mb2dIcCkge1xuICAgICAgdGhpcy5idG5Mb2cuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuTG9nLmNsYXNzTGlzdC5hZGQoJ2xvZy1yZWFkeScpO1xuICAgICAgdGhpcy5idG5Mb2dMYWJlbC50ZXh0Q29udGVudCA9ICdMT0cgSEVMSU9QQVVTRSEnO1xuICAgICAgdGhpcy5sb2dIaW50LnRleHRDb250ZW50ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnVEFQIE5PVyEnIDogJ1BSRVNTIEUgLyBDTElDSyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuTG9nLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuTG9nLmNsYXNzTGlzdC5yZW1vdmUoJ2xvZy1yZWFkeScpO1xuICAgICAgdGhpcy5idG5Mb2dMYWJlbC50ZXh0Q29udGVudCA9ICdMT0cgQk9VTkRBUlknO1xuICAgICAgaWYgKHN0YXRlLnRlcm1pbmF0aW9uU2hvY2tMb2dnZWQgJiYgc3RhdGUuaGVsaW9wYXVzZUxvZ2dlZCkge1xuICAgICAgICB0aGlzLmxvZ0hpbnQudGV4dENvbnRlbnQgPSAnQUxMIExPR0dFRCBcdTI3MTMnO1xuICAgICAgfSBlbHNlIGlmIChzdGF0ZS50ZXJtaW5hdGlvblNob2NrTG9nZ2VkKSB7XG4gICAgICAgIHRoaXMubG9nSGludC50ZXh0Q29udGVudCA9ICdTRUVLIEhFTElPUEFVU0UnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5sb2dIaW50LnRleHRDb250ZW50ID0gJ01PTklUT1IgR0FVR0VTJztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsU3RlcChzdGVwOiBUdXRvcmlhbFN0ZXApOiB2b2lkIHtcbiAgICB0aGlzLmNhbENvbnRyb2xzLmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKHN0ZXAgPT09ICdyZXBhaXJfYW50ZW5uYScpIHtcbiAgICAgIHRoaXMuY2FsU3RlcFRhZy50ZXh0Q29udGVudCA9ICdDQUxJQlJBVElPTiAxIC8gMyBcdTIwMjIgU0VOU09SIFJFUEFJUic7XG4gICAgICB0aGlzLmNhbFRpdGxlLnRleHRDb250ZW50ID0gJ1JlcGFpciBQbGFzbWEtV2F2ZSBBbnRlbm5hIChQV1MpJztcbiAgICAgIHRoaXMuY2FsRGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdUYXAgdGhlIHB1bHNpbmcgZ29sZGVuIHJpbmcgb24gVm95YWdlciAob3IgY2xpY2sgUmVwYWlyIEFudGVubmEgYmVsb3cpIHRvIGJyaW5nIHRoZSBQbGFzbWEtV2F2ZSBPc2NpbGxvc2NvcGUgb25saW5lLic7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdwcmltYXJ5LWN0YSc7XG4gICAgICBidG4uc3R5bGUubWluV2lkdGggPSAnMTc1cHgnO1xuICAgICAgYnRuLnN0eWxlLm1pbkhlaWdodCA9ICc0NHB4JztcbiAgICAgIGJ0bi5zdHlsZS5mb250U2l6ZSA9ICcxNHB4JztcbiAgICAgIGJ0bi5zdHlsZS5wYWRkaW5nID0gJzhweCAxOHB4JztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdSZXBhaXIgQW50ZW5uYSc7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3JlcGFpckFudGVubmEnKSk7XG4gICAgICB0aGlzLmNhbENvbnRyb2xzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSBlbHNlIGlmIChzdGVwID09PSAncGl0Y2hfY2FsaWJyYXRpb24nKSB7XG4gICAgICB0aGlzLnBpdGNoU2xpZGVyVmFsdWUgPSAwLjQ1O1xuICAgICAgdGhpcy5waXRjaENhbGlicmF0ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuY2FsU3RlcFRhZy50ZXh0Q29udGVudCA9ICdDQUxJQlJBVElPTiAyIC8gMyBcdTIwMjIgQVVESU8gUElUQ0ggU0hJRlQnO1xuICAgICAgdGhpcy5jYWxUaXRsZS50ZXh0Q29udGVudCA9ICdUZXN0IFBsYXNtYS1XYXZlIEF1ZGlvIFBpdGNoJztcbiAgICAgIHRoaXMuY2FsRGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdTbGlkZSByaWdodCBhYm92ZSAyLjAga0h6IHRvIGhlYXIgaG93IHRoaW4gc29sYXIgd2luZCAobG93IGh1bSkganVtcHMgdG8gYSBoaWdoIHdoaXN0bGUgaW4gZGVuc2UgaW50ZXJzdGVsbGFyIHBsYXNtYSEnO1xuXG4gICAgICBjb25zdCB3cmFwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB3cmFwLmNsYXNzTmFtZSA9ICdwaXRjaC1zbGlkZXItd3JhcCc7XG5cbiAgICAgIGNvbnN0IHNsaWRlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2lucHV0Jyk7XG4gICAgICBzbGlkZXIudHlwZSA9ICdyYW5nZSc7XG4gICAgICBzbGlkZXIubWluID0gJzAuMzUnO1xuICAgICAgc2xpZGVyLm1heCA9ICcyLjc1JztcbiAgICAgIHNsaWRlci5zdGVwID0gJzAuMDUnO1xuICAgICAgc2xpZGVyLnZhbHVlID0gU3RyaW5nKHRoaXMucGl0Y2hTbGlkZXJWYWx1ZSk7XG5cbiAgICAgIGNvbnN0IGxhYmVscyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgbGFiZWxzLmNsYXNzTmFtZSA9ICdwaXRjaC1yZWFkb3V0LXJvdyc7XG4gICAgICBsYWJlbHMuaW5uZXJIVE1MID0gJzxzcGFuPlNvbGFyIFdpbmQgKDAuNCBrSHopPC9zcGFuPjxzcGFuIGlkPVwiY2FsLXBpdGNoLXZhbFwiPjAuNDUga0h6PC9zcGFuPjxzcGFuPkludGVyc3RlbGxhciAoMi41IGtIeik8L3NwYW4+JztcblxuICAgICAgY29uc3QgY29uZmlybUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY29uZmlybUJ0bi5jbGFzc05hbWUgPSAncHJpbWFyeS1jdGEnO1xuICAgICAgY29uZmlybUJ0bi5zdHlsZS5taW5XaWR0aCA9ICcxNTVweCc7XG4gICAgICBjb25maXJtQnRuLnN0eWxlLm1pbkhlaWdodCA9ICc0NHB4JztcbiAgICAgIGNvbmZpcm1CdG4uc3R5bGUuZm9udFNpemUgPSAnMTRweCc7XG4gICAgICBjb25maXJtQnRuLnN0eWxlLnBhZGRpbmcgPSAnOHB4IDE2cHgnO1xuICAgICAgY29uZmlybUJ0bi50ZXh0Q29udGVudCA9ICdMb2NrIFBpdGNoJztcblxuICAgICAgc2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICBjb25zdCB2YWwgPSBwYXJzZUZsb2F0KHNsaWRlci52YWx1ZSk7XG4gICAgICAgIHRoaXMucGl0Y2hTbGlkZXJWYWx1ZSA9IHZhbDtcbiAgICAgICAgY29uc3QgcmVhZG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWwtcGl0Y2gtdmFsJyk7XG4gICAgICAgIGlmIChyZWFkb3V0KSByZWFkb3V0LnRleHRDb250ZW50ID0gYCR7dmFsLnRvRml4ZWQoMil9IGtIemA7XG4gICAgICAgIHRoaXMuZW1pdCgncGl0Y2hTbGlkZXJDaGFuZ2VkJywgdmFsKTtcbiAgICAgICAgaWYgKHZhbCA+PSAyLjApIHtcbiAgICAgICAgICB0aGlzLnBpdGNoQ2FsaWJyYXRlZCA9IHRydWU7XG4gICAgICAgICAgY29uZmlybUJ0bi50ZXh0Q29udGVudCA9ICdDb25maXJtIExvY2sgXHUyNzEzJztcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGNvbmZpcm1CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5waXRjaENhbGlicmF0ZWQpIHtcbiAgICAgICAgICB0aGlzLnBpdGNoU2xpZGVyVmFsdWUgPSAyLjQ7XG4gICAgICAgICAgc2xpZGVyLnZhbHVlID0gJzIuNCc7XG4gICAgICAgICAgdGhpcy5lbWl0KCdwaXRjaFNsaWRlckNoYW5nZWQnLCAyLjQpO1xuICAgICAgICAgIHRoaXMucGl0Y2hDYWxpYnJhdGVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVtaXQoJ2NvbmZpcm1QaXRjaFRlc3QnKTtcbiAgICAgIH0pO1xuXG4gICAgICB3cmFwLmFwcGVuZENoaWxkKHNsaWRlcik7XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKGxhYmVscyk7XG4gICAgICB0aGlzLmNhbENvbnRyb2xzLmFwcGVuZENoaWxkKHdyYXApO1xuICAgICAgdGhpcy5jYWxDb250cm9scy5hcHBlbmRDaGlsZChjb25maXJtQnRuKTtcbiAgICB9IGVsc2UgaWYgKHN0ZXAgPT09ICdzaGllbGRfdGVzdCcpIHtcbiAgICAgIHRoaXMuY2FsU3RlcFRhZy50ZXh0Q29udGVudCA9ICdDQUxJQlJBVElPTiAzIC8gMyBcdTIwMjIgTUFHTkVUSUMgU0hJRUxEJztcbiAgICAgIHRoaXMuY2FsVGl0bGUudGV4dENvbnRlbnQgPSAnVGVzdCBNYWduZXRpYyBEZWZsZWN0aW9uIFNoaWVsZCc7XG4gICAgICB0aGlzLmNhbERlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICAnSGlnaC1lbmVyZ3kgcGFydGljbGVzIGluY29taW5nISBBY3RpdmF0ZSBNQUcgU0hJRUxEIChwcmVzcyBTcGFjZSBvciB0YXAgdGhlIE1hZyBTaGllbGQgYnV0dG9uKSB0byBkZWZsZWN0IHRoZSB0ZXN0IHBsYXNtYSBidXJzdC4nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd09zY2lsbG9zY29wZShcbiAgICB1bmxvY2tlZDogYm9vbGVhbixcbiAgICBmcmVxS2h6OiBudW1iZXIsXG4gICAgdHVyYnVsZW5jZTogbnVtYmVyLFxuICAgIHpvbmU6IHN0cmluZyxcbiAgICBkdDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMub3NjQ3R4O1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBjb25zdCB3ID0gdGhpcy5vc2NDYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMub3NjQ2FudmFzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIG9zY2lsbG9zY29wZSBncmlkXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDIzMiwgMjU1LCAwLjEyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgaCAvIDIpO1xuICAgIGN0eC5saW5lVG8odywgaCAvIDIpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDwgdzsgeCArPSA0Mikge1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgOTMsIDEyMiwgMC41NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIGggLyAyKTtcbiAgICAgIGN0eC5saW5lVG8odywgaCAvIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMub3NjUGhhc2UgKz0gZHQgKiAoNC41ICsgZnJlcUtoeiAqIDQuMik7XG5cbiAgICAvLyBDaG9vc2UgbHVtaW5vdXMgd2F2ZWZvcm0gY29sb3IgYnkgem9uZSAvIGZyZXF1ZW5jeVxuICAgIGxldCBzdHJva2VDb2xvciA9ICcjMzhlOGZmJztcbiAgICBpZiAoZnJlcUtoeiA+PSAxLjggfHwgem9uZSA9PT0gJ2hlbGlvcGF1c2UnIHx8IHpvbmUgPT09ICdpbnRlcnN0ZWxsYXInKSB7XG4gICAgICBzdHJva2VDb2xvciA9ICcjYzk4YWZmJztcbiAgICB9IGVsc2UgaWYgKHpvbmUgPT09ICd0ZXJtaW5hdGlvbl9zaG9jaycgfHwgem9uZSA9PT0gJ2hlbGlvc2hlYXRoJykge1xuICAgICAgc3Ryb2tlQ29sb3IgPSAnI2ZmY2I1Nyc7XG4gICAgfVxuXG4gICAgY29uc3QgY3ljbGVzID0gMi4yICsgZnJlcUtoeiAqIDUuMjtcbiAgICBjb25zdCBhbXAgPSBoICogKDAuMjggKyBNYXRoLm1pbigwLjE0LCB0dXJidWxlbmNlICogMC4xNCkpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBzdHJva2VDb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZUNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuXG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAzKSB7XG4gICAgICBjb25zdCBueCA9IHggLyB3O1xuICAgICAgY29uc3QgZW52ZWxvcGUgPSBNYXRoLnNpbihueCAqIE1hdGguUEkpO1xuICAgICAgY29uc3QgbWFpbldhdmUgPSBNYXRoLnNpbihueCAqIE1hdGguUEkgKiAyICogY3ljbGVzIC0gdGhpcy5vc2NQaGFzZSk7XG4gICAgICBjb25zdCBoYXJtb25pYyA9XG4gICAgICAgIE1hdGguc2luKG54ICogTWF0aC5QSSAqIDIgKiBjeWNsZXMgKiAyLjEgKyB0aGlzLm9zY1BoYXNlICogMS40KSAqXG4gICAgICAgICgwLjE1ICsgdHVyYnVsZW5jZSAqIDAuNDUpO1xuICAgICAgY29uc3QgeSA9IGggLyAyICsgKG1haW5XYXZlICsgaGFybW9uaWMpICogYW1wICogKDAuNDUgKyAwLjU1ICogZW52ZWxvcGUpO1xuICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxHQUFHLFFBQVE7QUFFM0QsZUFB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
