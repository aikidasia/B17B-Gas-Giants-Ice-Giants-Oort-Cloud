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

  // ../tmp/pf-build-phaser-shim-qU74zg/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-qU74zg/phaser-global-shim.cjs"(exports, module) {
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

  // src/data.ts
  var WORLDS = {
    ceres: {
      id: "ceres",
      name: "Ceres",
      volcanoName: "Ahuna Mons",
      subtitle: "Dwarf Planet \u2022 Asteroid Belt",
      gravityMs2: 0.28,
      crustTempC: -105,
      targetPressureMpa: 18,
      idealAmmoniaMin: 18,
      idealAmmoniaMax: 32,
      idealSaltMin: 6,
      idealSaltMax: 16,
      coldFlashIntervalSec: 26,
      quakeIntervalSec: 18,
      bgKey: "space_ceres",
      surfaceColor: 3886458,
      bedrockTopColor: 1979742,
      bedrockMidColor: 1582413,
      bedrockDeepColor: 1446971,
      accentColor: 6809849,
      baseRpReward: 120,
      volcanoShape: "dome"
    },
    pluto: {
      id: "pluto",
      name: "Pluto",
      volcanoName: "Wright Mons",
      subtitle: "Dwarf Planet \u2022 Kuiper Belt",
      gravityMs2: 0.62,
      crustTempC: -229,
      targetPressureMpa: 26,
      idealAmmoniaMin: 26,
      idealAmmoniaMax: 38,
      idealSaltMin: 8,
      idealSaltMax: 18,
      coldFlashIntervalSec: 18,
      quakeIntervalSec: 14,
      bgKey: "space_pluto",
      surfaceColor: 4995955,
      bedrockTopColor: 2958169,
      bedrockMidColor: 1972549,
      bedrockDeepColor: 1248816,
      accentColor: 12616956,
      baseRpReward: 180,
      volcanoShape: "shield"
    },
    enceladus: {
      id: "enceladus",
      name: "Enceladus",
      volcanoName: "Tiger Stripes",
      subtitle: "Icy Moon of Saturn",
      gravityMs2: 0.11,
      crustTempC: -198,
      targetPressureMpa: 22,
      idealAmmoniaMin: 22,
      idealAmmoniaMax: 36,
      idealSaltMin: 10,
      idealSaltMax: 20,
      coldFlashIntervalSec: 20,
      quakeIntervalSec: 11,
      bgKey: "space_enceladus",
      surfaceColor: 3562365,
      bedrockTopColor: 1917030,
      bedrockMidColor: 1387602,
      bedrockDeepColor: 1055805,
      accentColor: 3718648,
      baseRpReward: 210,
      volcanoShape: "ridge"
    }
  };
  var TECH_UPGRADES = [
    {
      id: "heated_conduit",
      name: "Heated Conduit Lining",
      costRp: 100,
      description: "Insulated cryogenic heaters along the vent wall slow down premature Frost-Lock by 35%.",
      shortBonus: "-35% Frost-Lock Rate"
    },
    {
      id: "advanced_drill",
      name: "Advanced Drill Head",
      costRp: 140,
      description: "High-torque cryogenic bit widens the injection channel for +35% faster pumping on high-gravity worlds.",
      shortBonus: "+35% Pump Speed"
    },
    {
      id: "cryo_aegis",
      name: "Cryo-Thermal Aegis",
      costRp: 170,
      description: "Upgrades the Thermal Shield dome to last twice as long and recharge 50% faster during Cold Flashes.",
      shortBonus: "2\xD7 Shield Duration"
    },
    {
      id: "alloy_tanks",
      name: "High-Pressure Alloy Tanks",
      costRp: 220,
      description: "Reinforced amethyst-titanium tanks hold higher peak pressure and boost Research Point rewards by 40%.",
      shortBonus: "+40% Research RP"
    },
    {
      id: "nanofoam_seal",
      name: "Auto-Seal Nanofoam",
      costRp: 260,
      description: "Smart polymer lining slows Ice Quake pressure leaks by 50% and makes fractures easier to patch.",
      shortBonus: "-50% Quake Leak"
    }
  ];
  var CONCEPTS = {
    cryovolcanism: {
      id: "cryovolcanism",
      tag: "Core Science",
      title: "What Is Cryovolcanism?",
      body: "On freezing outer Solar System worlds, solid water ice is as hard as rock! Instead of red-hot lava, ice volcanoes erupt warm, salty water-ammonia slush called cryomagma.",
      realWorld: "NASA spacecraft like Dawn (at Ceres), New Horizons (at Pluto), and Cassini (at Enceladus) discovered real ice mountains and towering water-ice plumes!"
    },
    eutectic: {
      id: "eutectic",
      tag: "Chemistry Lab",
      title: "The Eutectic Point",
      body: 'Pure water freezes at 0\xB0C, which is way too warm for deep space. Mixing in Ammonia and Salts creates a "eutectic mixture" that stays liquid and slushy down to nearly -100\xB0C!',
      realWorld: "This is the exact same science behind putting salt on icy winter sidewalks so snow melts below freezing."
    },
    expansion: {
      id: "expansion",
      tag: "Physics Lab",
      title: "Freezing Expansion Pressure",
      body: "Water is special: when it freezes into ice, it expands by about 9%! As the outer rim of your underground chamber freezes, it squeezes the liquid slush inside\u2014building huge eruption pressure.",
      realWorld: "That same freezing-expansion force is why a forgotten water bottle can crack open if left in a freezer."
    },
    frost_lock: {
      id: "frost_lock",
      tag: "Lab Hazard",
      title: "Frost-Lock Warning!",
      body: 'If your mix has too little Ammonia or Salt\u2014or gets chilled too fast\u2014the slush freezes solid inside the vent before eruption. Raise Ammonia/Salt and hit "Flush & Thaw" to clear the ice plug!',
      realWorld: "Real cryovolcanoes can go dormant for millions of years when their underground conduits freeze shut."
    },
    cold_flash: {
      id: "cold_flash",
      tag: "Space Weather",
      title: "Deep Space Cold Flash",
      body: "A freezing cryogenic front is sweeping across the surface! Activate your Thermal Shield right away to keep your pump rig warm and stop the conduit from freezing solid.",
      realWorld: "Outer Solar System landers use thermal blankets and radioisotope heaters to survive temperatures below -200\xB0C."
    },
    ice_quake: {
      id: "ice_quake",
      tag: "Seismic Hazard",
      title: "Ice Quake Fractures!",
      body: "High underground pressure just cracked the icy bedrock walls! Tap or click directly on the glowing cyan-pink fractures in the volcano wall to seal them before pressure leaks away.",
      realWorld: 'Cryoseisms ("ice quakes") happen right here on Earth too, when frozen ground cracks under sudden stress.'
    },
    gravity_shift: {
      id: "gravity_shift",
      tag: "Planetary Physics",
      title: "Gravity Shifts Across Worlds",
      body: "Every outer world has different gravity! Stronger gravity (like Pluto) pushes down harder on your slush, so you need higher pump speed. Tiny gravity (like Enceladus) lets icy plumes shoot far higher into space!",
      realWorld: "Enceladus has only ~1% of Earth\u2019s gravity, allowing its ice geysers to blast snow hundreds of kilometers into Saturn\u2019s E-ring."
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Step 1: Mix Eutectic Slush",
      text: 'Slide Ammonia (NH\u2083) to ~25% and Salts to ~10% until the mixer reads "OPTIMAL SLUSH". This lowers the freezing point so it stays fluid!',
      highlightId: "sec-mixer"
    },
    {
      title: "Step 2: Pump & Pressurize",
      text: "Tap MED or HIGH on the Pump controls. As slush fills the chamber, its outer rim freezes and expands\u2014building eruption pressure!",
      highlightId: "pump-controls"
    },
    {
      title: "Step 3: Launch the Plume!",
      text: "Keep pressure rising to 18 MPa (tap any glowing cracks if an Ice Quake hits!), then press OPEN VENT to erupt Ahuna Mons!",
      highlightId: "btn-erupt"
    }
  ];
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    researchPoints: 0,
    totalEruptions: 0,
    highScore: 0,
    unlockedTech: [],
    seenConcepts: [],
    tutorialCompleted: false,
    completedWorlds: []
  };

  // src/scenes/CryoLabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var CryoLabScene = class extends import_phaser.default.Scene {
    sim;
    onReadyCallback;
    // Layout geometry (recomputed on resize)
    viewW = 1280;
    viewH = 720;
    volcanoX = 460;
    surfaceY = 310;
    chamberY = 540;
    chamberRx = 115;
    chamberRy = 72;
    conduitW = 34;
    summitY = 200;
    // Display objects
    bgImage;
    cutawayGfx;
    slushGfx;
    fxGfx;
    pumpRig;
    worldLabel;
    chamberLabel;
    // Interactive fracture overlays
    fractureVisuals = /* @__PURE__ */ new Map();
    // Ambient particles
    bubbles = [];
    plumeParticles = [];
    coldCrystals = [];
    animTime = 0;
    // Listeners to clean up on shutdown
    boundResize;
    boundIceQuake;
    boundEruption;
    constructor() {
      super("CryoLabScene");
    }
    bindSimulation(sim, onReady) {
      this.sim = sim;
      this.onReadyCallback = onReady;
    }
    preload() {
      this.load.image("space_ceres", "assets/backgrounds/space_ceres.png");
      this.load.image("space_pluto", "assets/backgrounds/space_pluto.png");
      this.load.image("space_enceladus", "assets/backgrounds/space_enceladus.png");
      this.load.image("pump_rig", "assets/sprites/pump_rig.png");
    }
    create() {
      this.fractureVisuals.clear();
      this.bubbles = [];
      this.plumeParticles = [];
      this.coldCrystals = [];
      this.animTime = 0;
      for (let i = 0; i < 22; i++) {
        this.bubbles.push({
          x: (Math.random() - 0.5) * 1.4,
          y: Math.random(),
          r: 2.5 + Math.random() * 4.5,
          speed: 0.15 + Math.random() * 0.25,
          alpha: 0.35 + Math.random() * 0.45
        });
      }
      for (let i = 0; i < 36; i++) {
        this.coldCrystals.push({
          x: Math.random(),
          y: Math.random(),
          vx: -0.06 - Math.random() * 0.08,
          vy: 0.12 + Math.random() * 0.14,
          size: 2 + Math.random() * 3.5,
          alpha: 0.35 + Math.random() * 0.5
        });
      }
      this.bgImage = this.add.image(0, 0, this.sim ? this.sim.world.bgKey : "space_ceres").setOrigin(0.5, 0.5);
      this.cutawayGfx = this.add.graphics();
      this.slushGfx = this.add.graphics();
      this.pumpRig = this.add.image(0, 0, "pump_rig").setOrigin(0.5, 0.88);
      this.fxGfx = this.add.graphics();
      this.worldLabel = this.add.text(0, 0, "AHUNA MONS \u2022 CERES", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#a5f3fc",
        stroke: "#070b1a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.chamberLabel = this.add.text(0, 0, "SUBSURFACE CRYOMAGMA CHAMBER", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e9d5ff",
        stroke: "#070b1a",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.updateLayout(this.scale.width, this.scale.height);
      this.boundResize = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      if (this.sim) {
        this.boundIceQuake = () => {
          this.cameras.main.shake(320, 8e-3);
        };
        this.boundEruption = () => {
          this.cameras.main.shake(480, 0.012);
        };
        this.sim.on("iceQuake", this.boundIceQuake);
        this.sim.on("eruptionStarted", this.boundEruption);
      }
      this.events.once("shutdown", () => {
        if (this.boundResize) this.scale.off("resize", this.boundResize);
        if (this.sim && this.boundIceQuake) this.sim.off("iceQuake", this.boundIceQuake);
        if (this.sim && this.boundEruption) this.sim.off("eruptionStarted", this.boundEruption);
        for (const fv of this.fractureVisuals.values()) {
          fv.zone.destroy();
          fv.label.destroy();
        }
        this.fractureVisuals.clear();
      });
      if (this.onReadyCallback) {
        this.onReadyCallback();
      }
    }
    updateLayout(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(320, height);
      const isPortraitPhone = this.viewW <= 760 && this.viewH > this.viewW;
      const consoleReserveW = isPortraitPhone ? 0 : Math.min(352, this.viewW * 0.34);
      const consoleReserveH = isPortraitPhone ? this.viewH * 0.48 : 0;
      const stageW = this.viewW - consoleReserveW;
      const stageH = this.viewH - consoleReserveH;
      this.volcanoX = stageW * (isPortraitPhone ? 0.56 : 0.52);
      if (isPortraitPhone) {
        this.surfaceY = Math.max(175, stageH * 0.52);
        this.summitY = this.surfaceY - Math.min(68, stageH * 0.16);
        this.chamberY = Math.min(stageH - 36, this.surfaceY + Math.max(82, stageH * 0.28));
        this.chamberRx = Math.max(54, Math.min(82, stageW * 0.19));
        this.chamberRy = Math.max(32, Math.min(46, stageH * 0.11));
      } else {
        this.surfaceY = stageH * 0.47;
        this.summitY = this.surfaceY - Math.min(110, stageH * 0.17);
        this.chamberY = Math.min(stageH - 68, this.surfaceY + Math.max(125, stageH * 0.31));
        this.chamberRx = Math.max(66, Math.min(130, stageW * 0.15));
        this.chamberRy = Math.max(44, Math.min(80, stageH * 0.12));
      }
      this.conduitW = Math.max(20, Math.min(38, this.chamberRx * 0.3));
      if (this.bgImage) {
        this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.44);
        const scaleX = this.viewW / Math.max(1, this.bgImage.width);
        const scaleY = this.viewH / Math.max(1, this.bgImage.height);
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      if (this.pumpRig) {
        const rigScale = isPortraitPhone ? 0.32 : Math.max(0.32, Math.min(0.56, stageW / 1450));
        const rigX = Math.max(52, this.volcanoX - this.chamberRx * 1.48);
        this.pumpRig.setPosition(rigX, this.surfaceY + 6);
        this.pumpRig.setScale(rigScale);
      }
      if (this.worldLabel) {
        this.worldLabel.setPosition(this.volcanoX, Math.max(isPortraitPhone ? 96 : 62, this.summitY - 22));
      }
      if (this.chamberLabel) {
        this.chamberLabel.setPosition(this.volcanoX, this.chamberY + this.chamberRy + 16);
        this.chamberLabel.setVisible(!isPortraitPhone);
      }
      this.syncFractureZones();
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.animTime += dt;
      if (this.sim) {
        this.sim.step(dt);
        const targetBg = this.sim.world.bgKey;
        if (this.bgImage && this.bgImage.texture.key !== targetBg) {
          this.bgImage.setTexture(targetBg);
        }
        if (this.worldLabel) {
          this.worldLabel.setText(
            `${this.sim.world.volcanoName.toUpperCase()} \u2022 ${this.sim.world.name.toUpperCase()}`
          );
        }
      }
      this.drawCutawayWorld();
      this.drawSlushAndConduit(dt);
      this.drawHazardsAndPlume(dt);
      this.syncFractureZones();
    }
    drawCutawayWorld() {
      const g = this.cutawayGfx;
      g.clear();
      const w = this.sim ? this.sim.world : null;
      const surfaceCol = w ? w.surfaceColor : 3886458;
      const topCol = w ? w.bedrockTopColor : 1979742;
      const midCol = w ? w.bedrockMidColor : 1582413;
      const deepCol = w ? w.bedrockDeepColor : 1446971;
      const accentCol = w ? w.accentColor : 6809849;
      const shape = w ? w.volcanoShape : "dome";
      g.fillStyle(topCol, 0.96);
      g.fillRect(0, this.surfaceY, this.viewW, this.viewH - this.surfaceY);
      g.fillStyle(midCol, 0.96);
      g.fillRect(0, this.surfaceY + 46, this.viewW, this.viewH - (this.surfaceY + 46));
      g.fillStyle(deepCol, 0.98);
      g.fillRect(0, this.chamberY - 20, this.viewW, this.viewH - (this.chamberY - 20));
      g.lineStyle(1.5, accentCol, 0.22);
      for (let i = 0; i < 4; i++) {
        const y = this.surfaceY + 34 + i * 54;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= this.viewW; x += 64) {
          g.lineTo(x, y + Math.sin(x * 0.012 + i * 1.4) * 6);
        }
        g.strokePath();
      }
      const baseHalfW = this.chamberRx * 1.75;
      const craterHalfW = this.conduitW * 0.85;
      g.fillStyle(surfaceCol, 1);
      g.beginPath();
      if (shape === "dome") {
        g.moveTo(this.volcanoX - baseHalfW, this.surfaceY + 4);
        g.lineTo(this.volcanoX - baseHalfW * 0.62, this.summitY + 18);
        g.lineTo(this.volcanoX - craterHalfW, this.summitY);
        g.lineTo(this.volcanoX + craterHalfW, this.summitY);
        g.lineTo(this.volcanoX + baseHalfW * 0.62, this.summitY + 18);
        g.lineTo(this.volcanoX + baseHalfW, this.surfaceY + 4);
      } else if (shape === "shield") {
        g.moveTo(this.volcanoX - baseHalfW * 1.18, this.surfaceY + 4);
        g.lineTo(this.volcanoX - baseHalfW * 0.55, this.summitY + 8);
        g.lineTo(this.volcanoX - craterHalfW * 1.3, this.summitY);
        g.lineTo(this.volcanoX + craterHalfW * 1.3, this.summitY);
        g.lineTo(this.volcanoX + baseHalfW * 0.55, this.summitY + 8);
        g.lineTo(this.volcanoX + baseHalfW * 1.18, this.surfaceY + 4);
      } else {
        g.moveTo(this.volcanoX - baseHalfW * 1.05, this.surfaceY + 4);
        g.lineTo(this.volcanoX - baseHalfW * 0.7, this.summitY + 26);
        g.lineTo(this.volcanoX - craterHalfW * 1.5, this.summitY + 4);
        g.lineTo(this.volcanoX - craterHalfW, this.summitY + 14);
        g.lineTo(this.volcanoX + craterHalfW, this.summitY + 14);
        g.lineTo(this.volcanoX + craterHalfW * 1.5, this.summitY + 4);
        g.lineTo(this.volcanoX + baseHalfW * 0.7, this.summitY + 26);
        g.lineTo(this.volcanoX + baseHalfW * 1.05, this.surfaceY + 4);
      }
      g.closePath();
      g.fillPath();
      g.lineStyle(2.5, accentCol, 0.72);
      g.beginPath();
      g.moveTo(0, this.surfaceY);
      g.lineTo(this.volcanoX - baseHalfW, this.surfaceY);
      g.moveTo(this.volcanoX + baseHalfW, this.surfaceY);
      g.lineTo(this.viewW, this.surfaceY);
      g.strokePath();
      if (this.pumpRig) {
        const pipeStartX = this.pumpRig.x + 12;
        const pipeStartY = this.surfaceY + 2;
        const pipeEndX = this.volcanoX - this.chamberRx * 0.72;
        const pipeEndY = this.chamberY - this.chamberRy * 0.15;
        g.lineStyle(10, 1976635, 1);
        g.beginPath();
        g.moveTo(pipeStartX, pipeStartY);
        g.lineTo(pipeStartX, pipeEndY);
        g.lineTo(pipeEndX, pipeEndY);
        g.strokePath();
        g.lineStyle(4, accentCol, 0.55);
        g.beginPath();
        g.moveTo(pipeStartX, pipeStartY);
        g.lineTo(pipeStartX, pipeEndY);
        g.lineTo(pipeEndX, pipeEndY);
        g.strokePath();
        if (this.sim && this.sim.pumpLevel > 0 && !this.sim.isFrostLocked) {
          const pulseSpeed = 0.8 + this.sim.pumpLevel * 0.55;
          for (let i = 0; i < 4; i++) {
            const p = (this.animTime * pulseSpeed + i * 0.25) % 1;
            let px;
            let py;
            if (p < 0.65) {
              const t = p / 0.65;
              px = pipeStartX;
              py = pipeStartY + (pipeEndY - pipeStartY) * t;
            } else {
              const t = (p - 0.65) / 0.35;
              px = pipeStartX + (pipeEndX - pipeStartX) * t;
              py = pipeEndY;
            }
            g.fillStyle(10875900, 0.92);
            g.fillCircle(px, py, 4.5);
          }
        }
      }
      g.fillStyle(593188, 0.96);
      g.fillRect(
        this.volcanoX - this.conduitW * 0.5,
        this.summitY + 4,
        this.conduitW,
        this.chamberY - this.summitY
      );
      g.fillEllipse(this.volcanoX, this.chamberY, this.chamberRx * 2, this.chamberRy * 2);
      g.lineStyle(2.5, accentCol, 0.5);
      g.strokeEllipse(this.volcanoX, this.chamberY, this.chamberRx * 2, this.chamberRy * 2);
    }
    drawSlushAndConduit(dt) {
      const g = this.slushGfx;
      g.clear();
      const fill = this.sim ? this.sim.chamberFill : 38;
      const rim = this.sim ? this.sim.rimExpansion : 20;
      const pressureRatio = this.sim ? Math.min(1.2, this.sim.pressureMpa / Math.max(1, this.sim.world.targetPressureMpa)) : 0.25;
      const frostLock = this.sim ? this.sim.frostLock : 0;
      const ammonia = this.sim ? this.sim.mix.ammonia : 25;
      const slushColor = frostLock > 70 ? 9684477 : ammonia >= 18 ? 3718648 : 6809849;
      const glowColor = ammonia >= 18 ? 12616956 : 3718648;
      if (rim > 2) {
        const rimScale = Math.min(1, rim / 100);
        g.lineStyle(4 + rimScale * 14, 12248829, 0.26 + rimScale * 0.32);
        g.strokeEllipse(
          this.volcanoX,
          this.chamberY,
          this.chamberRx * 1.92,
          this.chamberRy * 1.9
        );
      }
      const fillFrac = Math.max(0.08, fill / 100);
      const rx = this.chamberRx * (0.35 + fillFrac * 0.56);
      const ry = this.chamberRy * (0.32 + fillFrac * 0.56);
      g.fillStyle(glowColor, 0.24 + pressureRatio * 0.25);
      g.fillEllipse(this.volcanoX, this.chamberY + this.chamberRy * (1 - fillFrac) * 0.28, rx * 2.15, ry * 2.1);
      g.fillStyle(slushColor, 0.85);
      g.fillEllipse(this.volcanoX, this.chamberY + this.chamberRy * (1 - fillFrac) * 0.28, rx * 1.85, ry * 1.8);
      const conduitHeight = this.chamberY - this.chamberRy * 0.65 - (this.summitY + 6);
      const columnH = conduitHeight * Math.min(1, Math.max(0.06, pressureRatio));
      const colTopY = this.chamberY - this.chamberRy * 0.65 - columnH;
      g.fillStyle(glowColor, 0.35);
      g.fillRect(
        this.volcanoX - this.conduitW * 0.44,
        colTopY,
        this.conduitW * 0.88,
        columnH + 14
      );
      g.fillStyle(slushColor, 0.9);
      g.fillRect(
        this.volcanoX - this.conduitW * 0.28,
        colTopY,
        this.conduitW * 0.56,
        columnH + 14
      );
      for (const b of this.bubbles) {
        b.y -= b.speed * dt * (1 + pressureRatio * 1.4);
        if (b.y < 0) {
          b.y = 1;
          b.x = (Math.random() - 0.5) * 1.3;
        }
        const bx = this.volcanoX + b.x * rx * 0.72;
        const by = this.chamberY + (b.y - 0.5) * ry * 1.3;
        g.fillStyle(14742270, b.alpha * fillFrac);
        g.fillCircle(bx, by, b.r * (0.7 + 0.3 * Math.sin(this.animTime * 4 + b.r)));
      }
      if (frostLock > 15) {
        const fFrac = Math.min(1, frostLock / 100);
        const spikeCount = Math.floor(3 + fFrac * 7);
        g.fillStyle(14742270, 0.45 + fFrac * 0.48);
        for (let i = 0; i < spikeCount; i++) {
          const sy = this.summitY + 26 + i / Math.max(1, spikeCount) * (conduitHeight - 20);
          const side = i % 2 === 0 ? -1 : 1;
          const spikeLen = this.conduitW * (0.35 + fFrac * 0.52);
          const baseX = this.volcanoX + side * (this.conduitW * 0.5);
          g.fillTriangle(baseX, sy - 8, baseX, sy + 8, baseX - side * spikeLen, sy);
        }
      }
    }
    drawHazardsAndPlume(dt) {
      const g = this.fxGfx;
      g.clear();
      if (this.sim && this.sim.thermalShieldActive && this.pumpRig) {
        const pulse = 0.88 + 0.12 * Math.sin(this.animTime * 7);
        const domeR = Math.max(52, this.pumpRig.displayWidth * 0.65);
        g.fillStyle(3718648, 0.16 * pulse);
        g.fillCircle(this.pumpRig.x, this.pumpRig.y - domeR * 0.25, domeR);
        g.lineStyle(3, 6809849, 0.85 * pulse);
        g.strokeCircle(this.pumpRig.x, this.pumpRig.y - domeR * 0.25, domeR);
        g.lineStyle(1.5, 15324671, 0.65 * pulse);
        g.strokeCircle(this.pumpRig.x, this.pumpRig.y - domeR * 0.25, domeR * 0.86);
      }
      if (this.sim) {
        for (const f of this.sim.fractures) {
          const pos = this.getFractureWorldPos(f);
          const pulse = 0.7 + 0.3 * Math.sin(this.animTime * 9 + f.id);
          g.lineStyle(2.5, 16478597, 0.75 * pulse);
          g.strokeCircle(pos.x, pos.y, 26 + pulse * 6);
          g.fillStyle(16478597, 0.16 * pulse);
          g.fillCircle(pos.x, pos.y, 24);
          const dir = f.side === "left" ? -1 : 1;
          g.lineStyle(3.5, 16707722, 0.95);
          g.beginPath();
          g.moveTo(pos.x - dir * 14, pos.y - 4);
          g.lineTo(pos.x - dir * 2, pos.y + 4);
          g.lineTo(pos.x + dir * 10, pos.y - 6);
          g.lineTo(pos.x + dir * 20, pos.y + 5);
          g.strokePath();
          g.fillStyle(10875900, 0.55 * pulse);
          for (let k = 0; k < 3; k++) {
            const drift = (this.animTime * 40 + k * 14) % 36 * dir;
            g.fillCircle(pos.x + drift, pos.y - k * 4, 3 + k);
          }
        }
      }
      if (this.sim && this.sim.coldFlashActive) {
        g.fillStyle(165063, 0.14 + 0.05 * Math.sin(this.animTime * 6));
        g.fillRect(0, 0, this.viewW, this.viewH);
        g.fillStyle(14742270, 0.85);
        for (const c of this.coldCrystals) {
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          if (c.x < 0) c.x += 1;
          if (c.y > 1) c.y -= 1;
          g.fillCircle(c.x * this.viewW, c.y * this.viewH, c.size);
        }
      }
      if (this.sim && this.sim.erupting) {
        const intensity = this.sim.currentPlumeIntensity || 1.1;
        const worldG = this.sim.world.gravityMs2;
        const gravAccel = 95 + worldG * 340;
        const spawnCount = Math.ceil(6 * intensity);
        for (let i = 0; i < spawnCount; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.48;
          const speed = (220 + Math.random() * 190) * Math.min(1.45, intensity);
          this.plumeParticles.push({
            x: this.volcanoX + (Math.random() - 0.5) * this.conduitW * 0.65,
            y: this.summitY + 4,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 4 + Math.random() * 7,
            alpha: 0.95,
            life: 0,
            maxLife: 1.2 + Math.random() * 1.1,
            color: Math.random() < 0.35 ? 14202110 : Math.random() < 0.7 ? 6809849 : 15792639
          });
        }
        g.fillStyle(10875900, 0.55);
        g.fillTriangle(
          this.volcanoX - this.conduitW * 0.45,
          this.summitY + 6,
          this.volcanoX + this.conduitW * 0.45,
          this.summitY + 6,
          this.volcanoX,
          this.summitY - 95 * intensity
        );
        this.updatePlumeParticles(dt, gravAccel);
      } else if (this.plumeParticles.length > 0) {
        const worldG = this.sim ? this.sim.world.gravityMs2 : 0.28;
        this.updatePlumeParticles(dt, 95 + worldG * 340);
      } else if (this.sim && this.sim.canErupt()) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 8);
        g.fillStyle(10875900, 0.35 + pulse * 0.35);
        g.fillCircle(this.volcanoX, this.summitY - 6 - pulse * 10, 10 + pulse * 5);
      }
    }
    updatePlumeParticles(dt, gravAccel) {
      const g = this.fxGfx;
      for (let i = this.plumeParticles.length - 1; i >= 0; i--) {
        const p = this.plumeParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.plumeParticles.splice(i, 1);
          continue;
        }
        p.vy += gravAccel * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const frac = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, frac * p.alpha);
        g.fillCircle(p.x, p.y, p.size * (0.6 + (1 - frac) * 1.1));
      }
    }
    getFractureWorldPos(f) {
      const dir = f.side === "left" ? -1 : 1;
      const x = this.volcanoX + dir * (this.conduitW * 0.5 + 24 + (1 - f.normY) * 18);
      const y = this.summitY + 40 + f.normY * (this.chamberY - this.summitY - 40);
      return { x, y };
    }
    syncFractureZones() {
      if (!this.sim) return;
      const activeIds = new Set(this.sim.fractures.map((f) => f.id));
      for (const [id, vis] of this.fractureVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.zone.destroy();
          vis.label.destroy();
          this.fractureVisuals.delete(id);
        }
      }
      for (const f of this.sim.fractures) {
        const pos = this.getFractureWorldPos(f);
        let vis = this.fractureVisuals.get(f.id);
        if (!vis) {
          const hitRadius = this.sim.hasTech("nanofoam_seal") ? 68 : 56;
          const zone = this.add.zone(pos.x, pos.y, hitRadius * 2, hitRadius * 2).setInteractive({ useHandCursor: true });
          zone.on("pointerdown", () => {
            this.sim.patchFracture(f.id);
          });
          const label = this.add.text(pos.x, pos.y - 34, "SEAL CRACK!", {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: "12px",
            fontStyle: "bold",
            color: "#fef08a",
            backgroundColor: "rgba(159, 18, 57, 0.88)",
            padding: { x: 6, y: 2 }
          }).setOrigin(0.5, 0.5);
          vis = { id: f.id, zone, label, x: pos.x, y: pos.y };
          this.fractureVisuals.set(f.id, vis);
        } else {
          vis.x = pos.x;
          vis.y = pos.y;
          vis.zone.setPosition(pos.x, pos.y);
          vis.label.setPosition(pos.x, pos.y - 34);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var CryoSimulation = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    modalOpen = false;
    worldId = "ceres";
    mix = { water: 85, ammonia: 10, salt: 5 };
    pumpLevel = 0;
    // 0=OFF, 1=LOW, 2=MED, 3=HIGH
    chamberFill = 0;
    // 0..100
    rimExpansion = 0;
    // 0..100 (visual freezing rim thickness)
    pressureMpa = 0;
    frostLock = 0;
    // 0..100
    isFrostLocked = false;
    // Hazards & Defense
    coldFlashActive = false;
    coldFlashTimer = 0;
    nextColdFlashIn = 22;
    thermalShieldActive = false;
    thermalShieldEnergy = 100;
    // 0..100
    fractures = [];
    nextFractureId = 1;
    nextQuakeIn = 14;
    // Eruption state
    erupting = false;
    eruptionTimer = 0;
    currentPlumeIntensity = 0;
    pendingSummary = null;
    // Progression & Save
    save = structuredClone(DEFAULT_SAVE);
    score = 0;
    tutorialStep = 0;
    // 0, 1, 2, or 3 (done)
    expansionConceptShownThisRun = false;
    pumpSfxAccum = 0;
    get world() {
      return WORLDS[this.worldId];
    }
    hydrateSave(loaded) {
      if (!loaded || typeof loaded !== "object") {
        this.save = structuredClone(DEFAULT_SAVE);
      } else {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          researchPoints: Number.isFinite(loaded.researchPoints) ? Math.max(0, loaded.researchPoints) : 0,
          totalEruptions: Number.isFinite(loaded.totalEruptions) ? Math.max(0, loaded.totalEruptions) : 0,
          highScore: Number.isFinite(loaded.highScore) ? Math.max(0, loaded.highScore) : 0,
          unlockedTech: Array.isArray(loaded.unlockedTech) ? [...loaded.unlockedTech] : [],
          seenConcepts: Array.isArray(loaded.seenConcepts) ? [...loaded.seenConcepts] : [],
          completedWorlds: Array.isArray(loaded.completedWorlds) ? [...loaded.completedWorlds] : [],
          tutorialCompleted: Boolean(loaded.tutorialCompleted)
        };
      }
      this.score = this.save.highScore;
      this.tutorialStep = this.save.tutorialCompleted ? TUTORIAL_STEPS.length : 0;
      this.emit("stateChanged");
    }
    hasTech(id) {
      return this.save.unlockedTech.includes(id);
    }
    startLab() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.paused = false;
      this.modalOpen = false;
      this.resetChamber();
      if (!this.save.tutorialCompleted) {
        this.tutorialStep = 0;
        this.mix = { water: 85, ammonia: 10, salt: 5 };
      }
      this.emit("stateChanged");
    }
    selectWorld(id) {
      if (!WORLDS[id]) return;
      const changed = this.worldId !== id;
      this.worldId = id;
      this.resetChamber();
      if (changed) {
        this.emit("sfx", "ui");
        if (id !== "ceres") {
          this.maybeTriggerConcept("gravity_shift");
        }
      }
      this.emit("stateChanged");
    }
    resetChamber() {
      this.pumpLevel = 0;
      this.chamberFill = 0;
      this.rimExpansion = 0;
      this.pressureMpa = 0;
      this.frostLock = 0;
      this.isFrostLocked = false;
      this.coldFlashActive = false;
      this.coldFlashTimer = 0;
      this.nextColdFlashIn = this.world.coldFlashIntervalSec;
      this.thermalShieldActive = false;
      this.thermalShieldEnergy = 100;
      this.fractures = [];
      this.nextQuakeIn = this.world.quakeIntervalSec;
      this.erupting = false;
      this.eruptionTimer = 0;
      this.currentPlumeIntensity = 0;
      this.pendingSummary = null;
      this.expansionConceptShownThisRun = false;
    }
    setMixChannel(channel, rawVal) {
      let { water, ammonia, salt } = this.mix;
      const val = Math.round(rawVal);
      if (channel === "ammonia") {
        ammonia = Math.max(0, Math.min(45, val));
        const rem = 100 - ammonia;
        salt = Math.max(0, Math.min(25, Math.min(salt, rem - 40)));
        water = 100 - ammonia - salt;
      } else if (channel === "salt") {
        salt = Math.max(0, Math.min(25, val));
        const rem = 100 - salt;
        ammonia = Math.max(0, Math.min(45, Math.min(ammonia, rem - 40)));
        water = 100 - ammonia - salt;
      } else {
        water = Math.max(40, Math.min(95, val));
        const other = 100 - water;
        const prevOther = ammonia + salt;
        if (prevOther <= 0) {
          ammonia = Math.round(other * 0.72);
          salt = other - ammonia;
        } else {
          ammonia = Math.max(0, Math.min(45, Math.round(ammonia / prevOther * other)));
          salt = Math.max(0, Math.min(25, other - ammonia));
          water = 100 - ammonia - salt;
        }
      }
      this.mix = { water, ammonia, salt };
      this.emit("sfx", "bubble");
      if (this.tutorialStep === 0 && this.getMixStatus() === "optimal") {
        this.tutorialStep = 1;
        this.maybeTriggerConcept("eutectic");
      }
      this.emit("stateChanged");
    }
    setMixDirect(water, ammonia, salt) {
      const sum = Math.max(1, water + ammonia + salt);
      const a = Math.round(ammonia / sum * 100);
      const s = Math.round(salt / sum * 100);
      const w = 100 - a - s;
      this.mix = { water: w, ammonia: a, salt: s };
      if (this.tutorialStep === 0 && this.getMixStatus() === "optimal") {
        this.tutorialStep = 1;
      }
      this.emit("stateChanged");
    }
    getFreezingPointC() {
      const a = this.mix.ammonia;
      const s = this.mix.salt;
      const nh3Drop = a <= 34 ? a * 2.85 : 34 * 2.85 - (a - 34) * 1.4;
      const saltDrop = Math.min(22, s) * 1.45;
      return Math.round(Math.max(-128, -(nh3Drop + saltDrop)));
    }
    getEffectiveCrustTempC() {
      return this.world.crustTempC - (this.coldFlashActive && !this.thermalShieldActive ? 45 : 0);
    }
    getMixStatus() {
      const w = this.world;
      const { ammonia, salt } = this.mix;
      if (ammonia < w.idealAmmoniaMin || salt < w.idealSaltMin) {
        return "frost_risk";
      }
      if (ammonia > w.idealAmmoniaMax || salt > w.idealSaltMax) {
        return "too_fluid";
      }
      return "optimal";
    }
    getMixEfficiencyPct() {
      const w = this.world;
      const midA = (w.idealAmmoniaMin + w.idealAmmoniaMax) * 0.5;
      const midS = (w.idealSaltMin + w.idealSaltMax) * 0.5;
      const errA = Math.abs(this.mix.ammonia - midA);
      const errS = Math.abs(this.mix.salt - midS);
      return Math.max(45, Math.min(100, Math.round(100 - errA * 1.7 - errS * 2.1)));
    }
    setPumpLevel(level) {
      const clamped = Math.max(0, Math.min(3, Math.round(level)));
      if (this.pumpLevel === clamped) return;
      this.pumpLevel = clamped;
      this.emit("sfx", clamped > 0 ? "pump" : "ui");
      if (this.tutorialStep === 1 && clamped >= 2) {
        this.tutorialStep = 2;
      }
      this.emit("stateChanged");
    }
    toggleThermalShield() {
      if (this.thermalShieldActive) {
        this.thermalShieldActive = false;
        this.emit("sfx", "ui");
      } else if (this.thermalShieldEnergy >= 25) {
        this.thermalShieldActive = true;
        this.emit("sfx", "shield");
      }
      this.emit("stateChanged");
    }
    flushFrostLock() {
      if (!this.isFrostLocked && this.frostLock < 20) return;
      this.isFrostLocked = false;
      this.frostLock = 0;
      this.pressureMpa = Math.max(0, this.pressureMpa * 0.55);
      this.emit("sfx", "patch");
      this.emit("stateChanged");
    }
    patchFracture(id) {
      const idx = this.fractures.findIndex((f) => f.id === id);
      if (idx === -1) return false;
      const [removed] = this.fractures.splice(idx, 1);
      this.emit("sfx", "patch");
      this.emit("fracturePatched", removed);
      this.emit("stateChanged");
      return true;
    }
    patchAllFractures() {
      while (this.fractures.length > 0) {
        const f = this.fractures.pop();
        this.emit("fracturePatched", f);
      }
      this.emit("sfx", "patch");
      this.emit("stateChanged");
    }
    canErupt() {
      return !this.erupting && !this.isFrostLocked && this.pressureMpa >= this.world.targetPressureMpa;
    }
    triggerEruption() {
      if (!this.canErupt()) return false;
      this.erupting = true;
      this.eruptionTimer = 4.2;
      this.pumpLevel = 0;
      const eff = this.getMixEfficiencyPct();
      const pressureRatio = this.pressureMpa / this.world.targetPressureMpa;
      const rawHeight = 12.5 * pressureRatio * (0.7 + 0.3 * (eff / 100)) / Math.max(0.09, this.world.gravityMs2);
      const plumeHeightKm = Math.round(rawHeight * 10) / 10;
      const techMult = this.hasTech("alloy_tanks") ? 1.4 : 1;
      const rpEarned = Math.round(this.world.baseRpReward * (0.75 + 0.35 * (eff / 100)) * techMult);
      this.currentPlumeIntensity = Math.min(2.2, 0.9 + plumeHeightKm / 60);
      this.save.researchPoints += rpEarned;
      this.save.totalEruptions += 1;
      this.score += Math.round(plumeHeightKm * 10 + rpEarned);
      this.save.highScore = Math.max(this.save.highScore, this.score);
      if (!this.save.completedWorlds.includes(this.worldId)) {
        this.save.completedWorlds.push(this.worldId);
      }
      if (this.tutorialStep < TUTORIAL_STEPS.length) {
        this.tutorialStep = TUTORIAL_STEPS.length;
        this.save.tutorialCompleted = true;
      }
      const gravityNote = this.worldId === "enceladus" ? `Enceladus's tiny gravity (0.11 m/s\xB2) let your icy plume soar ${plumeHeightKm} km into Saturn's E-ring!` : this.worldId === "pluto" ? `Pluto's stronger gravity (0.62 m/s\xB2) and frigid -229\xB0C crust tested your eutectic mix, launching a ${plumeHeightKm} km cryo-plume!` : `Water expansion inside Ahuna Mons blasted a ${plumeHeightKm} km icy slush plume above Ceres!`;
      this.pendingSummary = {
        worldId: this.worldId,
        volcanoName: `${this.world.name} \u2014 ${this.world.volcanoName}`,
        plumeHeightKm,
        mixEfficiencyPct: eff,
        rpEarned,
        pressureMpa: Math.round(this.pressureMpa * 10) / 10,
        note: gravityNote
      };
      this.fractures = [];
      this.coldFlashActive = false;
      this.emit("sfx", "eruption");
      this.emit("eruptionStarted", this.currentPlumeIntensity);
      this.emit("saveRequested");
      this.emit("stateChanged");
      return true;
    }
    unlockTech(id) {
      if (this.hasTech(id)) return false;
      const upgrade = TECH_UPGRADES.find((t) => t.id === id);
      if (!upgrade || this.save.researchPoints < upgrade.costRp) return false;
      this.save.researchPoints -= upgrade.costRp;
      this.save.unlockedTech.push(id);
      this.emit("sfx", "unlock");
      this.emit("saveRequested");
      this.emit("stateChanged");
      return true;
    }
    skipTutorial() {
      this.tutorialStep = TUTORIAL_STEPS.length;
      this.save.tutorialCompleted = true;
      this.emit("sfx", "ui");
      this.emit("saveRequested");
      this.emit("stateChanged");
    }
    maybeTriggerConcept(id) {
      if (this.save.seenConcepts.includes(id)) return;
      if (!CONCEPTS[id]) return;
      this.save.seenConcepts.push(id);
      this.modalOpen = true;
      this.emit("conceptTriggered", id);
      this.emit("saveRequested");
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.paused || this.modalOpen) return;
      const dt = Math.min(0.1, Math.max(0, dtSeconds));
      if (dt <= 0) return;
      if (this.erupting) {
        this.eruptionTimer -= dt;
        this.pressureMpa = Math.max(0, this.pressureMpa - this.world.targetPressureMpa * 0.22 * dt);
        this.chamberFill = Math.max(12, this.chamberFill - 18 * dt);
        this.rimExpansion = Math.max(0, this.rimExpansion - 24 * dt);
        if (this.eruptionTimer <= 0) {
          this.erupting = false;
          const summary = this.pendingSummary;
          this.pendingSummary = null;
          this.resetChamber();
          if (summary) {
            this.modalOpen = true;
            this.emit("eruptionComplete", summary);
          }
        }
        this.emit("stateChanged");
        return;
      }
      const aegisBonus = this.hasTech("cryo_aegis");
      if (this.thermalShieldActive) {
        const drainRate = aegisBonus ? 7.5 : 15;
        this.thermalShieldEnergy = Math.max(0, this.thermalShieldEnergy - drainRate * dt);
        if (this.thermalShieldEnergy <= 0) {
          this.thermalShieldActive = false;
        }
      } else {
        const rechargeRate = aegisBonus ? 14 : 9;
        this.thermalShieldEnergy = Math.min(100, this.thermalShieldEnergy + rechargeRate * dt);
      }
      const drillBonus = this.hasTech("advanced_drill") ? 1.35 : 1;
      const gravityResistance = 1 / (0.68 + this.world.gravityMs2 * 1.15);
      const pumpRates = [0, 5.2, 10.5, 16.5];
      const fillRate = pumpRates[this.pumpLevel] * drillBonus * gravityResistance;
      if (!this.isFrostLocked && this.pumpLevel > 0) {
        this.chamberFill = Math.min(100, this.chamberFill + fillRate * dt);
        this.pumpSfxAccum += dt;
        if (this.pumpSfxAccum >= 0.72) {
          this.pumpSfxAccum = 0;
          this.emit("sfx", "pump");
        }
      } else {
        this.pumpSfxAccum = 0;
      }
      const mixStatus = this.getMixStatus();
      if (!this.isFrostLocked && this.chamberFill > 10) {
        const expansionMult = mixStatus === "optimal" ? 1 : mixStatus === "too_fluid" ? 0.42 : 0.75;
        const pressureGain = (0.85 + this.chamberFill / 100 * 1.75 + this.pumpLevel * 0.45) * expansionMult * (this.hasTech("alloy_tanks") ? 1.15 : 1);
        this.pressureMpa += pressureGain * dt;
        this.rimExpansion = Math.min(100, this.rimExpansion + 9.5 * expansionMult * dt);
        if (!this.expansionConceptShownThisRun && this.pressureMpa >= this.world.targetPressureMpa * 0.35) {
          this.expansionConceptShownThisRun = true;
          this.maybeTriggerConcept("expansion");
        }
      } else if (this.chamberFill <= 10) {
        this.pressureMpa = Math.max(0, this.pressureMpa - 0.6 * dt);
      }
      const heatedMult = this.hasTech("heated_conduit") ? 0.65 : 1;
      let frostDelta = 0;
      if (mixStatus === "frost_risk" && (this.pumpLevel > 0 || this.chamberFill > 8)) {
        frostDelta += 14.5 * heatedMult;
      } else if (mixStatus === "optimal") {
        frostDelta -= 8;
      } else if (mixStatus === "too_fluid") {
        frostDelta -= 12;
      }
      if (this.coldFlashActive && !this.thermalShieldActive) {
        frostDelta += 16.5 * heatedMult;
      }
      this.frostLock = Math.max(0, Math.min(100, this.frostLock + frostDelta * dt));
      if (this.frostLock >= 100 && !this.isFrostLocked) {
        this.isFrostLocked = true;
        this.pumpLevel = 0;
        this.emit("sfx", "frostlock");
        this.emit("frostLocked");
        this.maybeTriggerConcept("frost_lock");
      }
      const hazardsEnabled = this.tutorialStep >= 2 && this.chamberFill >= 18;
      if (hazardsEnabled) {
        if (this.coldFlashActive) {
          this.coldFlashTimer -= dt;
          if (this.coldFlashTimer <= 0) {
            this.coldFlashActive = false;
            this.nextColdFlashIn = this.world.coldFlashIntervalSec;
          }
        } else {
          this.nextColdFlashIn -= dt;
          if (this.nextColdFlashIn <= 0) {
            this.coldFlashActive = true;
            this.coldFlashTimer = 7.5;
            this.emit("sfx", "coldflash");
            this.emit("coldFlashStarted");
            this.maybeTriggerConcept("cold_flash");
          }
        }
        if (this.pressureMpa >= this.world.targetPressureMpa * 0.42 && this.fractures.length < 2) {
          this.nextQuakeIn -= dt;
          if (this.nextQuakeIn <= 0) {
            this.nextQuakeIn = this.world.quakeIntervalSec;
            const side = this.fractures.length === 0 ? Math.random() < 0.5 ? "left" : "right" : this.fractures[0].side === "left" ? "right" : "left";
            const fracture = {
              id: this.nextFractureId++,
              side,
              normY: 0.28 + Math.random() * 0.48,
              severity: 0.8 + Math.random() * 0.4,
              age: 0
            };
            this.fractures.push(fracture);
            this.emit("sfx", "crack");
            this.emit("iceQuake", fracture);
            this.maybeTriggerConcept("ice_quake");
          }
        }
      }
      if (this.fractures.length > 0) {
        const leakMult = this.hasTech("nanofoam_seal") ? 0.5 : 1;
        let totalLeak = 0;
        for (const f of this.fractures) {
          f.age += dt;
          totalLeak += 1.65 * f.severity * leakMult;
        }
        this.pressureMpa = Math.max(0, this.pressureMpa - totalLeak * dt);
      }
      const maxCap = this.world.targetPressureMpa * 1.22;
      if (this.pressureMpa >= maxCap) {
        this.pressureMpa = maxCap;
        this.triggerEruption();
        return;
      }
      this.emit("stateChanged");
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        worldId: this.worldId,
        researchPoints: this.save.researchPoints,
        totalEruptions: this.save.totalEruptions,
        pressureMpa: Math.round(this.pressureMpa * 10) / 10,
        targetPressureMpa: this.world.targetPressureMpa,
        chamberFill: Math.round(this.chamberFill),
        frostLock: Math.round(this.frostLock),
        isFrostLocked: this.isFrostLocked,
        pumpLevel: this.pumpLevel,
        coldFlashActive: this.coldFlashActive,
        thermalShieldActive: this.thermalShieldActive,
        activeFractures: this.fractures.length,
        erupting: this.erupting,
        tutorialStep: this.tutorialStep,
        player: { ...this.mix }
      };
    }
  };

  // src/ui/LabUI.ts
  var LabUI = class {
    sim;
    audio;
    // DOM Elements
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    uiRoot = document.getElementById("ui-root");
    worldTabs = Array.from(document.querySelectorAll(".world-tab"));
    hudGravity = document.getElementById("hud-gravity");
    hudRp = document.getElementById("hud-rp");
    hudEruptions = document.getElementById("hud-eruptions");
    btnTechTree = document.getElementById("btn-tech-tree");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    alertStack = document.getElementById("alert-stack");
    tutCard = document.getElementById("tutorial-card");
    tutStepLabel = document.getElementById("tut-step-label");
    tutTitle = document.getElementById("tut-title");
    tutText = document.getElementById("tut-text");
    btnTutSkip = document.getElementById("btn-tut-skip");
    secMixer = document.getElementById("sec-mixer");
    mixStatusChip = document.getElementById("mix-status-chip");
    sliderWater = document.getElementById("slider-water");
    sliderAmmonia = document.getElementById("slider-ammonia");
    sliderSalt = document.getElementById("slider-salt");
    valWater = document.getElementById("val-water");
    valAmmonia = document.getElementById("val-ammonia");
    valSalt = document.getElementById("val-salt");
    valFreezePt = document.getElementById("val-freeze-pt");
    valCrustTemp = document.getElementById("val-crust-temp");
    chamberStatusChip = document.getElementById("chamber-status-chip");
    valPressure = document.getElementById("val-pressure");
    barPressure = document.getElementById("bar-pressure");
    valFrost = document.getElementById("val-frost");
    barFrost = document.getElementById("bar-frost");
    pumpControls = document.getElementById("pump-controls");
    pumpButtons = Array.from(document.querySelectorAll(".pump-btn"));
    btnShield = document.getElementById("btn-shield");
    shieldSub = document.getElementById("shield-sub");
    btnErupt = document.getElementById("btn-erupt");
    eruptSub = document.getElementById("erupt-sub");
    btnDeice = document.getElementById("btn-deice");
    // Modals
    conceptModal = document.getElementById("concept-modal");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptRealWorld = document.getElementById("concept-realworld");
    btnConceptClose = document.getElementById("btn-concept-close");
    techModal = document.getElementById("tech-modal");
    techRpDisplay = document.getElementById("tech-rp-display");
    techList = document.getElementById("tech-list");
    btnTechClose = document.getElementById("btn-tech-close");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    summaryModal = document.getElementById("summary-modal");
    summaryWorldTag = document.getElementById("summary-world-tag");
    summaryText = document.getElementById("summary-text");
    sumHeight = document.getElementById("sum-height");
    sumEfficiency = document.getElementById("sum-efficiency");
    sumRp = document.getElementById("sum-rp");
    btnSummaryTech = document.getElementById("btn-summary-tech");
    btnSummaryContinue = document.getElementById("btn-summary-continue");
    bgmStarted = false;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.populateGlossary();
      this.bindEvents();
      this.render();
    }
    enableStartButton() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Launch Cryovolcano Lab";
    }
    ensureAudioUnlocked() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("ui");
        this.sim.startLab();
        this.titleOverlay.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
        this.render();
      });
      for (const tab of this.worldTabs) {
        tab.addEventListener("click", () => {
          this.ensureAudioUnlocked();
          const wid = tab.dataset.world;
          this.sim.selectWorld(wid);
        });
      }
      this.sliderWater.addEventListener("input", () => {
        this.ensureAudioUnlocked();
        this.sim.setMixChannel("water", Number(this.sliderWater.value));
      });
      this.sliderAmmonia.addEventListener("input", () => {
        this.ensureAudioUnlocked();
        this.sim.setMixChannel("ammonia", Number(this.sliderAmmonia.value));
      });
      this.sliderSalt.addEventListener("input", () => {
        this.ensureAudioUnlocked();
        this.sim.setMixChannel("salt", Number(this.sliderSalt.value));
      });
      for (const btn of this.pumpButtons) {
        btn.addEventListener("click", () => {
          this.ensureAudioUnlocked();
          this.sim.setPumpLevel(Number(btn.dataset.pump || 0));
        });
      }
      this.btnShield.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.sim.toggleThermalShield();
      });
      this.btnErupt.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.sim.triggerEruption();
      });
      this.btnDeice.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.sim.flushFrostLock();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.sim.skipTutorial();
      });
      this.btnMute.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "SFX: Off" : "SFX: On";
      });
      this.btnTechTree.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("ui");
        this.openTechModal();
      });
      this.btnTechClose.addEventListener("click", () => {
        this.audio.playSfx("ui");
        this.closeAllModals();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.ensureAudioUnlocked();
        this.audio.playSfx("ui");
        this.sim.modalOpen = true;
        this.glossaryModal.classList.remove("hidden");
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playSfx("ui");
        this.closeAllModals();
      });
      this.btnConceptClose.addEventListener("click", () => {
        this.audio.playSfx("ui");
        this.closeAllModals();
      });
      this.btnSummaryTech.addEventListener("click", () => {
        this.audio.playSfx("ui");
        this.summaryModal.classList.add("hidden");
        this.openTechModal();
      });
      this.btnSummaryContinue.addEventListener("click", () => {
        this.audio.playSfx("ui");
        this.closeAllModals();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen !== "playing") return;
        if (e.key === "Escape") {
          this.closeAllModals();
        } else if (e.key === " " && !this.sim.modalOpen) {
          e.preventDefault();
          if (this.sim.canErupt()) {
            this.sim.triggerEruption();
          } else {
            this.sim.setPumpLevel(this.sim.pumpLevel === 0 ? 2 : 0);
          }
        } else if ((e.key === "s" || e.key === "S") && !this.sim.modalOpen) {
          this.sim.toggleThermalShield();
        }
      });
      this.sim.on("stateChanged", () => this.render());
      this.sim.on("conceptTriggered", (id) => this.showConceptModal(id));
      this.sim.on("eruptionComplete", (summary) => this.showSummaryModal(summary));
      this.sim.on("sfx", (name) => {
        this.audio.playSfx(name, { volume: name === "eruption" ? 0.85 : 0.65 });
      });
    }
    closeAllModals() {
      this.conceptModal.classList.add("hidden");
      this.techModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.summaryModal.classList.add("hidden");
      this.sim.modalOpen = false;
      this.render();
    }
    showConceptModal(id) {
      const entry = CONCEPTS[id];
      if (!entry) return;
      this.conceptTag.textContent = entry.tag;
      this.conceptTitle.textContent = entry.title;
      this.conceptBody.textContent = entry.body;
      this.conceptRealWorld.textContent = `Real-World Science: ${entry.realWorld}`;
      this.conceptModal.classList.remove("hidden");
    }
    showSummaryModal(summary) {
      this.summaryWorldTag.textContent = summary.volcanoName;
      this.summaryText.textContent = summary.note;
      this.sumHeight.textContent = `${summary.plumeHeightKm} km`;
      this.sumEfficiency.textContent = `${summary.mixEfficiencyPct}%`;
      this.sumRp.textContent = `+${summary.rpEarned} RP`;
      this.summaryModal.classList.remove("hidden");
    }
    openTechModal() {
      this.sim.modalOpen = true;
      this.renderTechList();
      this.techModal.classList.remove("hidden");
    }
    renderTechList() {
      this.techRpDisplay.textContent = String(this.sim.save.researchPoints);
      this.techList.innerHTML = "";
      for (const tech of TECH_UPGRADES) {
        const owned = this.sim.hasTech(tech.id);
        const canAfford = this.sim.save.researchPoints >= tech.costRp;
        const row = document.createElement("div");
        row.className = `tech-item${owned ? " owned" : ""}`;
        const info = document.createElement("div");
        info.className = "tech-info";
        info.innerHTML = `<h4>${tech.name} <span style="color:#a5f3fc;font-size:12px;">(${tech.shortBonus})</span></h4><p>${tech.description}</p>`;
        const btn = document.createElement("button");
        if (owned) {
          btn.className = "btn-secondary";
          btn.textContent = "Installed";
          btn.disabled = true;
        } else {
          btn.className = "btn-primary";
          btn.style.minHeight = "38px";
          btn.style.padding = "6px 12px";
          btn.style.fontSize = "13px";
          btn.textContent = `${tech.costRp} RP`;
          btn.disabled = !canAfford;
          btn.addEventListener("click", () => {
            if (this.sim.unlockTech(tech.id)) {
              this.renderTechList();
            }
          });
        }
        row.appendChild(info);
        row.appendChild(btn);
        this.techList.appendChild(row);
      }
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of Object.values(CONCEPTS)) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.innerHTML = `<h4>${entry.title}</h4><p>${entry.body}</p><p style="margin-top:4px;color:#a5f3fc;font-size:12px;"><strong>Real World:</strong> ${entry.realWorld}</p>`;
        this.glossaryList.appendChild(card);
      }
    }
    render() {
      const sim = this.sim;
      const world = WORLDS[sim.worldId];
      if (sim.screen === "playing") {
        this.titleOverlay.classList.add("hidden");
        this.uiRoot.classList.remove("hidden");
      }
      for (const tab of this.worldTabs) {
        tab.classList.toggle("active", tab.dataset.world === sim.worldId);
      }
      this.hudGravity.textContent = `${world.gravityMs2.toFixed(2)} m/s\xB2`;
      this.hudRp.textContent = String(sim.save.researchPoints);
      this.hudEruptions.textContent = String(sim.save.totalEruptions);
      this.btnMute.textContent = this.audio.isMuted() ? "SFX: Off" : "SFX: On";
      this.sliderWater.value = String(sim.mix.water);
      this.sliderAmmonia.value = String(sim.mix.ammonia);
      this.sliderSalt.value = String(sim.mix.salt);
      this.valWater.textContent = `${sim.mix.water}%`;
      this.valAmmonia.textContent = `${sim.mix.ammonia}%`;
      this.valSalt.textContent = `${sim.mix.salt}%`;
      this.valFreezePt.textContent = `${sim.getFreezingPointC()}\xB0C`;
      this.valCrustTemp.textContent = `${sim.getEffectiveCrustTempC()}\xB0C`;
      const mixStatus = sim.getMixStatus();
      if (mixStatus === "optimal") {
        this.mixStatusChip.className = "status-chip chip-ok";
        this.mixStatusChip.textContent = "Optimal Slush";
      } else if (mixStatus === "too_fluid") {
        this.mixStatusChip.className = "status-chip chip-warn";
        this.mixStatusChip.textContent = "Too Fluid";
      } else {
        this.mixStatusChip.className = "status-chip chip-danger";
        this.mixStatusChip.textContent = "Frost-Lock Risk";
      }
      const pPct = Math.min(100, sim.pressureMpa / world.targetPressureMpa * 100);
      this.valPressure.textContent = `${sim.pressureMpa.toFixed(1)} / ${world.targetPressureMpa.toFixed(1)} MPa`;
      this.barPressure.style.width = `${pPct}%`;
      this.valFrost.textContent = `${Math.round(sim.frostLock)}%`;
      this.barFrost.style.width = `${Math.min(100, sim.frostLock)}%`;
      if (sim.erupting) {
        this.chamberStatusChip.className = "status-chip chip-ok";
        this.chamberStatusChip.textContent = "Erupting!";
      } else if (sim.isFrostLocked) {
        this.chamberStatusChip.className = "status-chip chip-danger";
        this.chamberStatusChip.textContent = "Frost-Locked!";
      } else if (sim.canErupt()) {
        this.chamberStatusChip.className = "status-chip chip-ok";
        this.chamberStatusChip.textContent = "Ready to Erupt";
      } else if (sim.pumpLevel > 0) {
        this.chamberStatusChip.className = "status-chip chip-ok";
        this.chamberStatusChip.textContent = "Pressurizing";
      } else {
        this.chamberStatusChip.className = "status-chip chip-warn";
        this.chamberStatusChip.textContent = "Standby";
      }
      for (const btn of this.pumpButtons) {
        btn.classList.toggle("active", Number(btn.dataset.pump) === sim.pumpLevel);
      }
      this.btnShield.classList.toggle("active-shield", sim.thermalShieldActive);
      this.shieldSub.textContent = sim.thermalShieldActive ? `Active (${Math.round(sim.thermalShieldEnergy)}%)` : `Ready (${Math.round(sim.thermalShieldEnergy)}%)`;
      const ready = sim.canErupt();
      this.btnErupt.classList.toggle("ready", ready);
      this.eruptSub.textContent = sim.erupting ? "Plume Active!" : ready ? "LAUNCH PLUME!" : `${Math.round(pPct)}% Pressure`;
      this.btnDeice.classList.toggle("hidden", !sim.isFrostLocked);
      const alerts = [];
      if (sim.coldFlashActive) {
        alerts.push(
          `<div class="alert-banner alert-cold">\u2744\uFE0F COLD FLASH! ${sim.thermalShieldActive ? "Thermal Shield Holding!" : "Activate Thermal Shield!"}</div>`
        );
      }
      if (sim.fractures.length > 0) {
        alerts.push(
          `<div class="alert-banner alert-quake">\u26A1 ICE QUAKE! Tap glowing crack${sim.fractures.length > 1 ? "s" : ""} on the volcano wall to seal!</div>`
        );
      }
      if (sim.isFrostLocked) {
        alerts.push(
          `<div class="alert-banner alert-frostlock">\u{1F9CA} FROST-LOCK! Increase Ammonia/Salt and press Flush &amp; Thaw.</div>`
        );
      }
      this.alertStack.innerHTML = alerts.join("");
      this.secMixer.classList.remove("tut-highlight");
      this.pumpControls.classList.remove("tut-highlight");
      this.btnErupt.classList.remove("tut-highlight");
      if (sim.screen === "playing" && sim.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[sim.tutorialStep];
        this.tutCard.classList.remove("hidden");
        this.tutStepLabel.textContent = `Step ${sim.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
        this.tutTitle.textContent = step.title;
        this.tutText.textContent = step.text;
        const targetEl = document.getElementById(step.highlightId);
        if (targetEl) targetEl.classList.add("tut-highlight");
      } else {
        this.tutCard.classList.add("hidden");
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "cryovolcano_lab_v1";
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: "cryovolcano_lab_mute",
      defaultSfxMinGapMs: 70
    });
    audio.load({
      bgm: "assets/audio/bgm_cryolab.mp3",
      ui: "assets/audio/sfx_ui.wav",
      bubble: "assets/audio/sfx_bubble.wav",
      pump: "assets/audio/sfx_pump.wav",
      crack: "assets/audio/sfx_crack.wav",
      patch: "assets/audio/sfx_patch.wav",
      shield: "assets/audio/sfx_shield.wav",
      coldflash: "assets/audio/sfx_coldflash.wav",
      frostlock: "assets/audio/sfx_frostlock.wav",
      eruption: "assets/audio/sfx_eruption.wav",
      unlock: "assets/audio/sfx_unlock.wav"
    });
    const sim = new CryoSimulation();
    try {
      const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
      sim.hydrateSave(loaded);
    } catch {
      sim.hydrateSave(DEFAULT_SAVE);
    }
    sim.on("saveRequested", () => {
      saveState(SAVE_KEY, sim.save).catch(() => {
      });
    });
    registerAutoSave(() => ({ [SAVE_KEY]: sim.save }), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
    const ui = new LabUI(sim, audio);
    const labScene = new CryoLabScene();
    labScene.bindSimulation(sim, () => {
      ui.enableStartButton();
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#070b1a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const handle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startLab() {
        sim.startLab();
        ui.render();
      },
      selectWorld(id) {
        sim.selectWorld(id);
      },
      setMix(water, ammonia, salt) {
        sim.setMixDirect(water, ammonia, salt);
      },
      setPump(level) {
        sim.setPumpLevel(level);
      },
      activateShield() {
        sim.toggleThermalShield();
      },
      triggerEruption() {
        sim.triggerEruption();
      },
      patchAllFractures() {
        sim.patchAllFractures();
      }
    };
    window.game = handle;
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXFVNzR6Zy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3NjZW5lcy9DcnlvTGFiU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkvTGFiVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IENyeW9MYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NyeW9MYWJTY2VuZSc7XG5pbXBvcnQgeyBDcnlvU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBHYW1lSGFuZGxlLCBTYXZlRGF0YSwgV29ybGRJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTGFiVUkgfSBmcm9tICcuL3VpL0xhYlVJJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY3J5b3ZvbGNhbm9fbGFiX3YxJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBQaGFzZXIgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCAxMjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IGxvYWRpbmcgdGltZXMgb3V0XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgIHNmeFZvbHVtZTogMC43MixcbiAgICBtdXRlU3RvcmFnZUtleTogJ2NyeW92b2xjYW5vX2xhYl9tdXRlJyxcbiAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICB9KTtcblxuICAvLyBQcmVsb2FkIEJHTSArIGFsbCAxMCBzeW50aGVzaXplZCBTRlggaW4gYmFja2dyb3VuZFxuICBhdWRpby5sb2FkKHtcbiAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NyeW9sYWIubXAzJyxcbiAgICB1aTogJ2Fzc2V0cy9hdWRpby9zZnhfdWkud2F2JyxcbiAgICBidWJibGU6ICdhc3NldHMvYXVkaW8vc2Z4X2J1YmJsZS53YXYnLFxuICAgIHB1bXA6ICdhc3NldHMvYXVkaW8vc2Z4X3B1bXAud2F2JyxcbiAgICBjcmFjazogJ2Fzc2V0cy9hdWRpby9zZnhfY3JhY2sud2F2JyxcbiAgICBwYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfcGF0Y2gud2F2JyxcbiAgICBzaGllbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZC53YXYnLFxuICAgIGNvbGRmbGFzaDogJ2Fzc2V0cy9hdWRpby9zZnhfY29sZGZsYXNoLndhdicsXG4gICAgZnJvc3Rsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9mcm9zdGxvY2sud2F2JyxcbiAgICBlcnVwdGlvbjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJ1cHRpb24ud2F2JyxcbiAgICB1bmxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VubG9jay53YXYnLFxuICB9KTtcblxuICBjb25zdCBzaW0gPSBuZXcgQ3J5b1NpbXVsYXRpb24oKTtcblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlbnQgcHJvZ3Jlc3MgZnJvbSBQaWxsb3dmb3J0IHN0b3JhZ2VcbiAgdHJ5IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGE+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIHNpbS5oeWRyYXRlU2F2ZShsb2FkZWQpO1xuICB9IGNhdGNoIHtcbiAgICBzaW0uaHlkcmF0ZVNhdmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuXG4gIC8vIEV2ZW50LWRyaXZlbiBtaWxlc3RvbmUgc2F2ZSArIHBlcmlvZGljL3RhYi1jbG9zZSBhdXRvLXNhdmVcbiAgc2ltLm9uKCdzYXZlUmVxdWVzdGVkJywgKCkgPT4ge1xuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwgc2ltLnNhdmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSk7XG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogc2ltLnNhdmUgfSksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICBrZXk6IFNBVkVfS0VZLFxuICB9KTtcblxuICBjb25zdCB1aSA9IG5ldyBMYWJVSShzaW0sIGF1ZGlvKTtcblxuICBjb25zdCBsYWJTY2VuZSA9IG5ldyBDcnlvTGFiU2NlbmUoKTtcbiAgbGFiU2NlbmUuYmluZFNpbXVsYXRpb24oc2ltLCAoKSA9PiB7XG4gICAgdWkuZW5hYmxlU3RhcnRCdXR0b24oKTtcbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MGIxYScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgaGVpZ2h0OiAnMTAwJScsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbGFiU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0TGFiKCkge1xuICAgICAgc2ltLnN0YXJ0TGFiKCk7XG4gICAgICB1aS5yZW5kZXIoKTtcbiAgICB9LFxuICAgIHNlbGVjdFdvcmxkKGlkOiBXb3JsZElkKSB7XG4gICAgICBzaW0uc2VsZWN0V29ybGQoaWQpO1xuICAgIH0sXG4gICAgc2V0TWl4KHdhdGVyOiBudW1iZXIsIGFtbW9uaWE6IG51bWJlciwgc2FsdDogbnVtYmVyKSB7XG4gICAgICBzaW0uc2V0TWl4RGlyZWN0KHdhdGVyLCBhbW1vbmlhLCBzYWx0KTtcbiAgICB9LFxuICAgIHNldFB1bXAobGV2ZWw6IG51bWJlcikge1xuICAgICAgc2ltLnNldFB1bXBMZXZlbChsZXZlbCk7XG4gICAgfSxcbiAgICBhY3RpdmF0ZVNoaWVsZCgpIHtcbiAgICAgIHNpbS50b2dnbGVUaGVybWFsU2hpZWxkKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyRXJ1cHRpb24oKSB7XG4gICAgICBzaW0udHJpZ2dlckVydXB0aW9uKCk7XG4gICAgfSxcbiAgICBwYXRjaEFsbEZyYWN0dXJlcygpIHtcbiAgICAgIHNpbS5wYXRjaEFsbEZyYWN0dXJlcygpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbmJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdEVudHJ5LCBDb25jZXB0SWQsIFNhdmVEYXRhLCBUZWNoVXBncmFkZSwgV29ybGRDb25maWcsIFdvcmxkSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEUzogUmVjb3JkPFdvcmxkSWQsIFdvcmxkQ29uZmlnPiA9IHtcbiAgY2VyZXM6IHtcbiAgICBpZDogJ2NlcmVzJyxcbiAgICBuYW1lOiAnQ2VyZXMnLFxuICAgIHZvbGNhbm9OYW1lOiAnQWh1bmEgTW9ucycsXG4gICAgc3VidGl0bGU6ICdEd2FyZiBQbGFuZXQgXHUyMDIyIEFzdGVyb2lkIEJlbHQnLFxuICAgIGdyYXZpdHlNczI6IDAuMjgsXG4gICAgY3J1c3RUZW1wQzogLTEwNSxcbiAgICB0YXJnZXRQcmVzc3VyZU1wYTogMTgsXG4gICAgaWRlYWxBbW1vbmlhTWluOiAxOCxcbiAgICBpZGVhbEFtbW9uaWFNYXg6IDMyLFxuICAgIGlkZWFsU2FsdE1pbjogNixcbiAgICBpZGVhbFNhbHRNYXg6IDE2LFxuICAgIGNvbGRGbGFzaEludGVydmFsU2VjOiAyNixcbiAgICBxdWFrZUludGVydmFsU2VjOiAxOCxcbiAgICBiZ0tleTogJ3NwYWNlX2NlcmVzJyxcbiAgICBzdXJmYWNlQ29sb3I6IDB4M2I0ZDdhLFxuICAgIGJlZHJvY2tUb3BDb2xvcjogMHgxZTM1NWUsXG4gICAgYmVkcm9ja01pZENvbG9yOiAweDE4MjU0ZCxcbiAgICBiZWRyb2NrRGVlcENvbG9yOiAweDE2MTQzYixcbiAgICBhY2NlbnRDb2xvcjogMHg2N2U4ZjksXG4gICAgYmFzZVJwUmV3YXJkOiAxMjAsXG4gICAgdm9sY2Fub1NoYXBlOiAnZG9tZScsXG4gIH0sXG4gIHBsdXRvOiB7XG4gICAgaWQ6ICdwbHV0bycsXG4gICAgbmFtZTogJ1BsdXRvJyxcbiAgICB2b2xjYW5vTmFtZTogJ1dyaWdodCBNb25zJyxcbiAgICBzdWJ0aXRsZTogJ0R3YXJmIFBsYW5ldCBcdTIwMjIgS3VpcGVyIEJlbHQnLFxuICAgIGdyYXZpdHlNczI6IDAuNjIsXG4gICAgY3J1c3RUZW1wQzogLTIyOSxcbiAgICB0YXJnZXRQcmVzc3VyZU1wYTogMjYsXG4gICAgaWRlYWxBbW1vbmlhTWluOiAyNixcbiAgICBpZGVhbEFtbW9uaWFNYXg6IDM4LFxuICAgIGlkZWFsU2FsdE1pbjogOCxcbiAgICBpZGVhbFNhbHRNYXg6IDE4LFxuICAgIGNvbGRGbGFzaEludGVydmFsU2VjOiAxOCxcbiAgICBxdWFrZUludGVydmFsU2VjOiAxNCxcbiAgICBiZ0tleTogJ3NwYWNlX3BsdXRvJyxcbiAgICBzdXJmYWNlQ29sb3I6IDB4NGMzYjczLFxuICAgIGJlZHJvY2tUb3BDb2xvcjogMHgyZDIzNTksXG4gICAgYmVkcm9ja01pZENvbG9yOiAweDFlMTk0NSxcbiAgICBiZWRyb2NrRGVlcENvbG9yOiAweDEzMGUzMCxcbiAgICBhY2NlbnRDb2xvcjogMHhjMDg0ZmMsXG4gICAgYmFzZVJwUmV3YXJkOiAxODAsXG4gICAgdm9sY2Fub1NoYXBlOiAnc2hpZWxkJyxcbiAgfSxcbiAgZW5jZWxhZHVzOiB7XG4gICAgaWQ6ICdlbmNlbGFkdXMnLFxuICAgIG5hbWU6ICdFbmNlbGFkdXMnLFxuICAgIHZvbGNhbm9OYW1lOiAnVGlnZXIgU3RyaXBlcycsXG4gICAgc3VidGl0bGU6ICdJY3kgTW9vbiBvZiBTYXR1cm4nLFxuICAgIGdyYXZpdHlNczI6IDAuMTEsXG4gICAgY3J1c3RUZW1wQzogLTE5OCxcbiAgICB0YXJnZXRQcmVzc3VyZU1wYTogMjIsXG4gICAgaWRlYWxBbW1vbmlhTWluOiAyMixcbiAgICBpZGVhbEFtbW9uaWFNYXg6IDM2LFxuICAgIGlkZWFsU2FsdE1pbjogMTAsXG4gICAgaWRlYWxTYWx0TWF4OiAyMCxcbiAgICBjb2xkRmxhc2hJbnRlcnZhbFNlYzogMjAsXG4gICAgcXVha2VJbnRlcnZhbFNlYzogMTEsXG4gICAgYmdLZXk6ICdzcGFjZV9lbmNlbGFkdXMnLFxuICAgIHN1cmZhY2VDb2xvcjogMHgzNjViN2QsXG4gICAgYmVkcm9ja1RvcENvbG9yOiAweDFkNDA2NixcbiAgICBiZWRyb2NrTWlkQ29sb3I6IDB4MTUyYzUyLFxuICAgIGJlZHJvY2tEZWVwQ29sb3I6IDB4MTAxYzNkLFxuICAgIGFjY2VudENvbG9yOiAweDM4YmRmOCxcbiAgICBiYXNlUnBSZXdhcmQ6IDIxMCxcbiAgICB2b2xjYW5vU2hhcGU6ICdyaWRnZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgV09STERfT1JERVI6IFdvcmxkSWRbXSA9IFsnY2VyZXMnLCAncGx1dG8nLCAnZW5jZWxhZHVzJ107XG5cbmV4cG9ydCBjb25zdCBURUNIX1VQR1JBREVTOiBUZWNoVXBncmFkZVtdID0gW1xuICB7XG4gICAgaWQ6ICdoZWF0ZWRfY29uZHVpdCcsXG4gICAgbmFtZTogJ0hlYXRlZCBDb25kdWl0IExpbmluZycsXG4gICAgY29zdFJwOiAxMDAsXG4gICAgZGVzY3JpcHRpb246ICdJbnN1bGF0ZWQgY3J5b2dlbmljIGhlYXRlcnMgYWxvbmcgdGhlIHZlbnQgd2FsbCBzbG93IGRvd24gcHJlbWF0dXJlIEZyb3N0LUxvY2sgYnkgMzUlLicsXG4gICAgc2hvcnRCb251czogJy0zNSUgRnJvc3QtTG9jayBSYXRlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWR2YW5jZWRfZHJpbGwnLFxuICAgIG5hbWU6ICdBZHZhbmNlZCBEcmlsbCBIZWFkJyxcbiAgICBjb3N0UnA6IDE0MCxcbiAgICBkZXNjcmlwdGlvbjogJ0hpZ2gtdG9ycXVlIGNyeW9nZW5pYyBiaXQgd2lkZW5zIHRoZSBpbmplY3Rpb24gY2hhbm5lbCBmb3IgKzM1JSBmYXN0ZXIgcHVtcGluZyBvbiBoaWdoLWdyYXZpdHkgd29ybGRzLicsXG4gICAgc2hvcnRCb251czogJyszNSUgUHVtcCBTcGVlZCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyeW9fYWVnaXMnLFxuICAgIG5hbWU6ICdDcnlvLVRoZXJtYWwgQWVnaXMnLFxuICAgIGNvc3RScDogMTcwLFxuICAgIGRlc2NyaXB0aW9uOiAnVXBncmFkZXMgdGhlIFRoZXJtYWwgU2hpZWxkIGRvbWUgdG8gbGFzdCB0d2ljZSBhcyBsb25nIGFuZCByZWNoYXJnZSA1MCUgZmFzdGVyIGR1cmluZyBDb2xkIEZsYXNoZXMuJyxcbiAgICBzaG9ydEJvbnVzOiAnMlx1MDBENyBTaGllbGQgRHVyYXRpb24nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbGxveV90YW5rcycsXG4gICAgbmFtZTogJ0hpZ2gtUHJlc3N1cmUgQWxsb3kgVGFua3MnLFxuICAgIGNvc3RScDogMjIwLFxuICAgIGRlc2NyaXB0aW9uOiAnUmVpbmZvcmNlZCBhbWV0aHlzdC10aXRhbml1bSB0YW5rcyBob2xkIGhpZ2hlciBwZWFrIHByZXNzdXJlIGFuZCBib29zdCBSZXNlYXJjaCBQb2ludCByZXdhcmRzIGJ5IDQwJS4nLFxuICAgIHNob3J0Qm9udXM6ICcrNDAlIFJlc2VhcmNoIFJQJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmFub2ZvYW1fc2VhbCcsXG4gICAgbmFtZTogJ0F1dG8tU2VhbCBOYW5vZm9hbScsXG4gICAgY29zdFJwOiAyNjAsXG4gICAgZGVzY3JpcHRpb246ICdTbWFydCBwb2x5bWVyIGxpbmluZyBzbG93cyBJY2UgUXVha2UgcHJlc3N1cmUgbGVha3MgYnkgNTAlIGFuZCBtYWtlcyBmcmFjdHVyZXMgZWFzaWVyIHRvIHBhdGNoLicsXG4gICAgc2hvcnRCb251czogJy01MCUgUXVha2UgTGVhaycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRFbnRyeT4gPSB7XG4gIGNyeW92b2xjYW5pc206IHtcbiAgICBpZDogJ2NyeW92b2xjYW5pc20nLFxuICAgIHRhZzogJ0NvcmUgU2NpZW5jZScsXG4gICAgdGl0bGU6ICdXaGF0IElzIENyeW92b2xjYW5pc20/JyxcbiAgICBib2R5OiAnT24gZnJlZXppbmcgb3V0ZXIgU29sYXIgU3lzdGVtIHdvcmxkcywgc29saWQgd2F0ZXIgaWNlIGlzIGFzIGhhcmQgYXMgcm9jayEgSW5zdGVhZCBvZiByZWQtaG90IGxhdmEsIGljZSB2b2xjYW5vZXMgZXJ1cHQgd2FybSwgc2FsdHkgd2F0ZXItYW1tb25pYSBzbHVzaCBjYWxsZWQgY3J5b21hZ21hLicsXG4gICAgcmVhbFdvcmxkOiAnTkFTQSBzcGFjZWNyYWZ0IGxpa2UgRGF3biAoYXQgQ2VyZXMpLCBOZXcgSG9yaXpvbnMgKGF0IFBsdXRvKSwgYW5kIENhc3NpbmkgKGF0IEVuY2VsYWR1cykgZGlzY292ZXJlZCByZWFsIGljZSBtb3VudGFpbnMgYW5kIHRvd2VyaW5nIHdhdGVyLWljZSBwbHVtZXMhJyxcbiAgfSxcbiAgZXV0ZWN0aWM6IHtcbiAgICBpZDogJ2V1dGVjdGljJyxcbiAgICB0YWc6ICdDaGVtaXN0cnkgTGFiJyxcbiAgICB0aXRsZTogJ1RoZSBFdXRlY3RpYyBQb2ludCcsXG4gICAgYm9keTogJ1B1cmUgd2F0ZXIgZnJlZXplcyBhdCAwXHUwMEIwQywgd2hpY2ggaXMgd2F5IHRvbyB3YXJtIGZvciBkZWVwIHNwYWNlLiBNaXhpbmcgaW4gQW1tb25pYSBhbmQgU2FsdHMgY3JlYXRlcyBhIFwiZXV0ZWN0aWMgbWl4dHVyZVwiIHRoYXQgc3RheXMgbGlxdWlkIGFuZCBzbHVzaHkgZG93biB0byBuZWFybHkgLTEwMFx1MDBCMEMhJyxcbiAgICByZWFsV29ybGQ6ICdUaGlzIGlzIHRoZSBleGFjdCBzYW1lIHNjaWVuY2UgYmVoaW5kIHB1dHRpbmcgc2FsdCBvbiBpY3kgd2ludGVyIHNpZGV3YWxrcyBzbyBzbm93IG1lbHRzIGJlbG93IGZyZWV6aW5nLicsXG4gIH0sXG4gIGV4cGFuc2lvbjoge1xuICAgIGlkOiAnZXhwYW5zaW9uJyxcbiAgICB0YWc6ICdQaHlzaWNzIExhYicsXG4gICAgdGl0bGU6ICdGcmVlemluZyBFeHBhbnNpb24gUHJlc3N1cmUnLFxuICAgIGJvZHk6ICdXYXRlciBpcyBzcGVjaWFsOiB3aGVuIGl0IGZyZWV6ZXMgaW50byBpY2UsIGl0IGV4cGFuZHMgYnkgYWJvdXQgOSUhIEFzIHRoZSBvdXRlciByaW0gb2YgeW91ciB1bmRlcmdyb3VuZCBjaGFtYmVyIGZyZWV6ZXMsIGl0IHNxdWVlemVzIHRoZSBsaXF1aWQgc2x1c2ggaW5zaWRlXHUyMDE0YnVpbGRpbmcgaHVnZSBlcnVwdGlvbiBwcmVzc3VyZS4nLFxuICAgIHJlYWxXb3JsZDogJ1RoYXQgc2FtZSBmcmVlemluZy1leHBhbnNpb24gZm9yY2UgaXMgd2h5IGEgZm9yZ290dGVuIHdhdGVyIGJvdHRsZSBjYW4gY3JhY2sgb3BlbiBpZiBsZWZ0IGluIGEgZnJlZXplci4nLFxuICB9LFxuICBmcm9zdF9sb2NrOiB7XG4gICAgaWQ6ICdmcm9zdF9sb2NrJyxcbiAgICB0YWc6ICdMYWIgSGF6YXJkJyxcbiAgICB0aXRsZTogJ0Zyb3N0LUxvY2sgV2FybmluZyEnLFxuICAgIGJvZHk6ICdJZiB5b3VyIG1peCBoYXMgdG9vIGxpdHRsZSBBbW1vbmlhIG9yIFNhbHRcdTIwMTRvciBnZXRzIGNoaWxsZWQgdG9vIGZhc3RcdTIwMTR0aGUgc2x1c2ggZnJlZXplcyBzb2xpZCBpbnNpZGUgdGhlIHZlbnQgYmVmb3JlIGVydXB0aW9uLiBSYWlzZSBBbW1vbmlhL1NhbHQgYW5kIGhpdCBcIkZsdXNoICYgVGhhd1wiIHRvIGNsZWFyIHRoZSBpY2UgcGx1ZyEnLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwgY3J5b3ZvbGNhbm9lcyBjYW4gZ28gZG9ybWFudCBmb3IgbWlsbGlvbnMgb2YgeWVhcnMgd2hlbiB0aGVpciB1bmRlcmdyb3VuZCBjb25kdWl0cyBmcmVlemUgc2h1dC4nLFxuICB9LFxuICBjb2xkX2ZsYXNoOiB7XG4gICAgaWQ6ICdjb2xkX2ZsYXNoJyxcbiAgICB0YWc6ICdTcGFjZSBXZWF0aGVyJyxcbiAgICB0aXRsZTogJ0RlZXAgU3BhY2UgQ29sZCBGbGFzaCcsXG4gICAgYm9keTogJ0EgZnJlZXppbmcgY3J5b2dlbmljIGZyb250IGlzIHN3ZWVwaW5nIGFjcm9zcyB0aGUgc3VyZmFjZSEgQWN0aXZhdGUgeW91ciBUaGVybWFsIFNoaWVsZCByaWdodCBhd2F5IHRvIGtlZXAgeW91ciBwdW1wIHJpZyB3YXJtIGFuZCBzdG9wIHRoZSBjb25kdWl0IGZyb20gZnJlZXppbmcgc29saWQuJyxcbiAgICByZWFsV29ybGQ6ICdPdXRlciBTb2xhciBTeXN0ZW0gbGFuZGVycyB1c2UgdGhlcm1hbCBibGFua2V0cyBhbmQgcmFkaW9pc290b3BlIGhlYXRlcnMgdG8gc3Vydml2ZSB0ZW1wZXJhdHVyZXMgYmVsb3cgLTIwMFx1MDBCMEMuJyxcbiAgfSxcbiAgaWNlX3F1YWtlOiB7XG4gICAgaWQ6ICdpY2VfcXVha2UnLFxuICAgIHRhZzogJ1NlaXNtaWMgSGF6YXJkJyxcbiAgICB0aXRsZTogJ0ljZSBRdWFrZSBGcmFjdHVyZXMhJyxcbiAgICBib2R5OiAnSGlnaCB1bmRlcmdyb3VuZCBwcmVzc3VyZSBqdXN0IGNyYWNrZWQgdGhlIGljeSBiZWRyb2NrIHdhbGxzISBUYXAgb3IgY2xpY2sgZGlyZWN0bHkgb24gdGhlIGdsb3dpbmcgY3lhbi1waW5rIGZyYWN0dXJlcyBpbiB0aGUgdm9sY2FubyB3YWxsIHRvIHNlYWwgdGhlbSBiZWZvcmUgcHJlc3N1cmUgbGVha3MgYXdheS4nLFxuICAgIHJlYWxXb3JsZDogJ0NyeW9zZWlzbXMgKFwiaWNlIHF1YWtlc1wiKSBoYXBwZW4gcmlnaHQgaGVyZSBvbiBFYXJ0aCB0b28sIHdoZW4gZnJvemVuIGdyb3VuZCBjcmFja3MgdW5kZXIgc3VkZGVuIHN0cmVzcy4nLFxuICB9LFxuICBncmF2aXR5X3NoaWZ0OiB7XG4gICAgaWQ6ICdncmF2aXR5X3NoaWZ0JyxcbiAgICB0YWc6ICdQbGFuZXRhcnkgUGh5c2ljcycsXG4gICAgdGl0bGU6ICdHcmF2aXR5IFNoaWZ0cyBBY3Jvc3MgV29ybGRzJyxcbiAgICBib2R5OiAnRXZlcnkgb3V0ZXIgd29ybGQgaGFzIGRpZmZlcmVudCBncmF2aXR5ISBTdHJvbmdlciBncmF2aXR5IChsaWtlIFBsdXRvKSBwdXNoZXMgZG93biBoYXJkZXIgb24geW91ciBzbHVzaCwgc28geW91IG5lZWQgaGlnaGVyIHB1bXAgc3BlZWQuIFRpbnkgZ3Jhdml0eSAobGlrZSBFbmNlbGFkdXMpIGxldHMgaWN5IHBsdW1lcyBzaG9vdCBmYXIgaGlnaGVyIGludG8gc3BhY2UhJyxcbiAgICByZWFsV29ybGQ6ICdFbmNlbGFkdXMgaGFzIG9ubHkgfjElIG9mIEVhcnRoXHUyMDE5cyBncmF2aXR5LCBhbGxvd2luZyBpdHMgaWNlIGdleXNlcnMgdG8gYmxhc3Qgc25vdyBodW5kcmVkcyBvZiBraWxvbWV0ZXJzIGludG8gU2F0dXJuXHUyMDE5cyBFLXJpbmcuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHV0b3JpYWxTdGVwRGVmIHtcbiAgdGl0bGU6IHN0cmluZztcbiAgdGV4dDogc3RyaW5nO1xuICBoaWdobGlnaHRJZDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcERlZltdID0gW1xuICB7XG4gICAgdGl0bGU6ICdTdGVwIDE6IE1peCBFdXRlY3RpYyBTbHVzaCcsXG4gICAgdGV4dDogJ1NsaWRlIEFtbW9uaWEgKE5IXHUyMDgzKSB0byB+MjUlIGFuZCBTYWx0cyB0byB+MTAlIHVudGlsIHRoZSBtaXhlciByZWFkcyBcIk9QVElNQUwgU0xVU0hcIi4gVGhpcyBsb3dlcnMgdGhlIGZyZWV6aW5nIHBvaW50IHNvIGl0IHN0YXlzIGZsdWlkIScsXG4gICAgaGlnaGxpZ2h0SWQ6ICdzZWMtbWl4ZXInLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdTdGVwIDI6IFB1bXAgJiBQcmVzc3VyaXplJyxcbiAgICB0ZXh0OiAnVGFwIE1FRCBvciBISUdIIG9uIHRoZSBQdW1wIGNvbnRyb2xzLiBBcyBzbHVzaCBmaWxscyB0aGUgY2hhbWJlciwgaXRzIG91dGVyIHJpbSBmcmVlemVzIGFuZCBleHBhbmRzXHUyMDE0YnVpbGRpbmcgZXJ1cHRpb24gcHJlc3N1cmUhJyxcbiAgICBoaWdobGlnaHRJZDogJ3B1bXAtY29udHJvbHMnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdTdGVwIDM6IExhdW5jaCB0aGUgUGx1bWUhJyxcbiAgICB0ZXh0OiAnS2VlcCBwcmVzc3VyZSByaXNpbmcgdG8gMTggTVBhICh0YXAgYW55IGdsb3dpbmcgY3JhY2tzIGlmIGFuIEljZSBRdWFrZSBoaXRzISksIHRoZW4gcHJlc3MgT1BFTiBWRU5UIHRvIGVydXB0IEFodW5hIE1vbnMhJyxcbiAgICBoaWdobGlnaHRJZDogJ2J0bi1lcnVwdCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgcmVzZWFyY2hQb2ludHM6IDAsXG4gIHRvdGFsRXJ1cHRpb25zOiAwLFxuICBoaWdoU2NvcmU6IDAsXG4gIHVubG9ja2VkVGVjaDogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgY29tcGxldGVkV29ybGRzOiBbXSxcbn07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ3J5b1NpbXVsYXRpb24gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEZyYWN0dXJlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQnViYmxlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBsdW1lUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIENvbGRDcnlzdGFsIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZyYWN0dXJlVmlzdWFsIHtcbiAgaWQ6IG51bWJlcjtcbiAgem9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDcnlvTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IENyeW9TaW11bGF0aW9uO1xuICBwcml2YXRlIG9uUmVhZHlDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5IChyZWNvbXB1dGVkIG9uIHJlc2l6ZSlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgdm9sY2Fub1ggPSA0NjA7XG4gIHByaXZhdGUgc3VyZmFjZVkgPSAzMTA7XG4gIHByaXZhdGUgY2hhbWJlclkgPSA1NDA7XG4gIHByaXZhdGUgY2hhbWJlclJ4ID0gMTE1O1xuICBwcml2YXRlIGNoYW1iZXJSeSA9IDcyO1xuICBwcml2YXRlIGNvbmR1aXRXID0gMzQ7XG4gIHByaXZhdGUgc3VtbWl0WSA9IDIwMDtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGN1dGF3YXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2x1c2hHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHVtcFJpZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3b3JsZExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2hhbWJlckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gSW50ZXJhY3RpdmUgZnJhY3R1cmUgb3ZlcmxheXNcbiAgcHJpdmF0ZSBmcmFjdHVyZVZpc3VhbHMgPSBuZXcgTWFwPG51bWJlciwgRnJhY3R1cmVWaXN1YWw+KCk7XG5cbiAgLy8gQW1iaWVudCBwYXJ0aWNsZXNcbiAgcHJpdmF0ZSBidWJibGVzOiBCdWJibGVbXSA9IFtdO1xuICBwcml2YXRlIHBsdW1lUGFydGljbGVzOiBQbHVtZVBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBjb2xkQ3J5c3RhbHM6IENvbGRDcnlzdGFsW10gPSBbXTtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG5cbiAgLy8gTGlzdGVuZXJzIHRvIGNsZWFuIHVwIG9uIHNodXRkb3duXG4gIHByaXZhdGUgYm91bmRSZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRJY2VRdWFrZT86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRFcnVwdGlvbj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0NyeW9MYWJTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGJpbmRTaW11bGF0aW9uKHNpbTogQ3J5b1NpbXVsYXRpb24sIG9uUmVhZHk/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2sgPSBvblJlYWR5O1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZV9jZXJlcycsICdhc3NldHMvYmFja2dyb3VuZHMvc3BhY2VfY2VyZXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZV9wbHV0bycsICdhc3NldHMvYmFja2dyb3VuZHMvc3BhY2VfcGx1dG8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZV9lbmNlbGFkdXMnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2VuY2VsYWR1cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3B1bXBfcmlnJywgJ2Fzc2V0cy9zcHJpdGVzL3B1bXBfcmlnLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmZyYWN0dXJlVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIHRoaXMucGx1bWVQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmNvbGRDcnlzdGFscyA9IFtdO1xuICAgIHRoaXMuYW5pbVRpbWUgPSAwO1xuXG4gICAgLy8gU2VlZCBhbWJpZW50IGJ1YmJsZXMgZm9yIHRoZSBtYWdtYSBjaGFtYmVyXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMjsgaSsrKSB7XG4gICAgICB0aGlzLmJ1YmJsZXMucHVzaCh7XG4gICAgICAgIHg6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuNCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcjogMi41ICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgc3BlZWQ6IDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgYWxwaGE6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlZWQgYW1iaWVudCBjb2xkIGZsYXNoIGNyeXN0YWxzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICB0aGlzLmNvbGRDcnlzdGFscy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IC0wLjA2IC0gTWF0aC5yYW5kb20oKSAqIDAuMDgsXG4gICAgICAgIHZ5OiAwLjEyICsgTWF0aC5yYW5kb20oKSAqIDAuMTQsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICBhbHBoYTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0aGlzLnNpbSA/IHRoaXMuc2ltLndvcmxkLmJnS2V5IDogJ3NwYWNlX2NlcmVzJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmN1dGF3YXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2x1c2hHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHVtcFJpZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwdW1wX3JpZycpLnNldE9yaWdpbigwLjUsIDAuODgpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy53b3JsZExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBSFVOQSBNT05TIFx1MjAyMiBDRVJFUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjYTVmM2ZjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MGIxYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuY2hhbWJlckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVUJTVVJGQUNFIENSWU9NQUdNQSBDSEFNQkVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOWQ1ZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDcwYjFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5ib3VuZFJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy51cGRhdGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcblxuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5ib3VuZEljZVF1YWtlID0gKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgzMjAsIDAuMDA4KTtcbiAgICAgIH07XG4gICAgICB0aGlzLmJvdW5kRXJ1cHRpb24gPSAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDQ4MCwgMC4wMTIpO1xuICAgICAgfTtcbiAgICAgIHRoaXMuc2ltLm9uKCdpY2VRdWFrZScsIHRoaXMuYm91bmRJY2VRdWFrZSk7XG4gICAgICB0aGlzLnNpbS5vbignZXJ1cHRpb25TdGFydGVkJywgdGhpcy5ib3VuZEVydXB0aW9uKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgICBpZiAodGhpcy5zaW0gJiYgdGhpcy5ib3VuZEljZVF1YWtlKSB0aGlzLnNpbS5vZmYoJ2ljZVF1YWtlJywgdGhpcy5ib3VuZEljZVF1YWtlKTtcbiAgICAgIGlmICh0aGlzLnNpbSAmJiB0aGlzLmJvdW5kRXJ1cHRpb24pIHRoaXMuc2ltLm9mZignZXJ1cHRpb25TdGFydGVkJywgdGhpcy5ib3VuZEVydXB0aW9uKTtcbiAgICAgIGZvciAoY29uc3QgZnYgb2YgdGhpcy5mcmFjdHVyZVZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgICAgZnYuem9uZS5kZXN0cm95KCk7XG4gICAgICAgIGZ2LmxhYmVsLmRlc3Ryb3koKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZnJhY3R1cmVWaXN1YWxzLmNsZWFyKCk7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5vblJlYWR5Q2FsbGJhY2spIHtcbiAgICAgIHRoaXMub25SZWFkeUNhbGxiYWNrKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDMyMCwgaGVpZ2h0KTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXRQaG9uZSA9IHRoaXMudmlld1cgPD0gNzYwICYmIHRoaXMudmlld0ggPiB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGNvbnNvbGVSZXNlcnZlVyA9IGlzUG9ydHJhaXRQaG9uZSA/IDAgOiBNYXRoLm1pbigzNTIsIHRoaXMudmlld1cgKiAwLjM0KTtcbiAgICBjb25zdCBjb25zb2xlUmVzZXJ2ZUggPSBpc1BvcnRyYWl0UGhvbmUgPyB0aGlzLnZpZXdIICogMC40OCA6IDA7XG5cbiAgICBjb25zdCBzdGFnZVcgPSB0aGlzLnZpZXdXIC0gY29uc29sZVJlc2VydmVXO1xuICAgIGNvbnN0IHN0YWdlSCA9IHRoaXMudmlld0ggLSBjb25zb2xlUmVzZXJ2ZUg7XG5cbiAgICB0aGlzLnZvbGNhbm9YID0gc3RhZ2VXICogKGlzUG9ydHJhaXRQaG9uZSA/IDAuNTYgOiAwLjUyKTtcbiAgICBpZiAoaXNQb3J0cmFpdFBob25lKSB7XG4gICAgICB0aGlzLnN1cmZhY2VZID0gTWF0aC5tYXgoMTc1LCBzdGFnZUggKiAwLjUyKTtcbiAgICAgIHRoaXMuc3VtbWl0WSA9IHRoaXMuc3VyZmFjZVkgLSBNYXRoLm1pbig2OCwgc3RhZ2VIICogMC4xNik7XG4gICAgICB0aGlzLmNoYW1iZXJZID0gTWF0aC5taW4oc3RhZ2VIIC0gMzYsIHRoaXMuc3VyZmFjZVkgKyBNYXRoLm1heCg4Miwgc3RhZ2VIICogMC4yOCkpO1xuICAgICAgdGhpcy5jaGFtYmVyUnggPSBNYXRoLm1heCg1NCwgTWF0aC5taW4oODIsIHN0YWdlVyAqIDAuMTkpKTtcbiAgICAgIHRoaXMuY2hhbWJlclJ5ID0gTWF0aC5tYXgoMzIsIE1hdGgubWluKDQ2LCBzdGFnZUggKiAwLjExKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3VyZmFjZVkgPSBzdGFnZUggKiAwLjQ3O1xuICAgICAgdGhpcy5zdW1taXRZID0gdGhpcy5zdXJmYWNlWSAtIE1hdGgubWluKDExMCwgc3RhZ2VIICogMC4xNyk7XG4gICAgICB0aGlzLmNoYW1iZXJZID0gTWF0aC5taW4oc3RhZ2VIIC0gNjgsIHRoaXMuc3VyZmFjZVkgKyBNYXRoLm1heCgxMjUsIHN0YWdlSCAqIDAuMzEpKTtcbiAgICAgIHRoaXMuY2hhbWJlclJ4ID0gTWF0aC5tYXgoNjYsIE1hdGgubWluKDEzMCwgc3RhZ2VXICogMC4xNSkpO1xuICAgICAgdGhpcy5jaGFtYmVyUnkgPSBNYXRoLm1heCg0NCwgTWF0aC5taW4oODAsIHN0YWdlSCAqIDAuMTIpKTtcbiAgICB9XG4gICAgdGhpcy5jb25kdWl0VyA9IE1hdGgubWF4KDIwLCBNYXRoLm1pbigzOCwgdGhpcy5jaGFtYmVyUnggKiAwLjMpKTtcblxuICAgIC8vIFNjYWxlIGJhY2tncm91bmQgdG8gY292ZXIgZnVsbCB2aWV3cG9ydCBjbGVhbmx5XG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjQ0KTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHRoaXMudmlld1cgLyBNYXRoLm1heCgxLCB0aGlzLmJnSW1hZ2Uud2lkdGgpO1xuICAgICAgY29uc3Qgc2NhbGVZID0gdGhpcy52aWV3SCAvIE1hdGgubWF4KDEsIHRoaXMuYmdJbWFnZS5oZWlnaHQpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gY3J5b2dlbmljIHB1bXAgcmlnIGJlc2lkZSB0aGUgdm9sY2FubyBzbG9wZVxuICAgIGlmICh0aGlzLnB1bXBSaWcpIHtcbiAgICAgIGNvbnN0IHJpZ1NjYWxlID0gaXNQb3J0cmFpdFBob25lID8gMC4zMiA6IE1hdGgubWF4KDAuMzIsIE1hdGgubWluKDAuNTYsIHN0YWdlVyAvIDE0NTApKTtcbiAgICAgIGNvbnN0IHJpZ1ggPSBNYXRoLm1heCg1MiwgdGhpcy52b2xjYW5vWCAtIHRoaXMuY2hhbWJlclJ4ICogMS40OCk7XG4gICAgICB0aGlzLnB1bXBSaWcuc2V0UG9zaXRpb24ocmlnWCwgdGhpcy5zdXJmYWNlWSArIDYpO1xuICAgICAgdGhpcy5wdW1wUmlnLnNldFNjYWxlKHJpZ1NjYWxlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy53b3JsZExhYmVsKSB7XG4gICAgICB0aGlzLndvcmxkTGFiZWwuc2V0UG9zaXRpb24odGhpcy52b2xjYW5vWCwgTWF0aC5tYXgoaXNQb3J0cmFpdFBob25lID8gOTYgOiA2MiwgdGhpcy5zdW1taXRZIC0gMjIpKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jaGFtYmVyTGFiZWwpIHtcbiAgICAgIHRoaXMuY2hhbWJlckxhYmVsLnNldFBvc2l0aW9uKHRoaXMudm9sY2Fub1gsIHRoaXMuY2hhbWJlclkgKyB0aGlzLmNoYW1iZXJSeSArIDE2KTtcbiAgICAgIHRoaXMuY2hhbWJlckxhYmVsLnNldFZpc2libGUoIWlzUG9ydHJhaXRQaG9uZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jRnJhY3R1cmVab25lcygpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgICAgY29uc3QgdGFyZ2V0QmcgPSB0aGlzLnNpbS53b3JsZC5iZ0tleTtcbiAgICAgIGlmICh0aGlzLmJnSW1hZ2UgJiYgdGhpcy5iZ0ltYWdlLnRleHR1cmUua2V5ICE9PSB0YXJnZXRCZykge1xuICAgICAgICB0aGlzLmJnSW1hZ2Uuc2V0VGV4dHVyZSh0YXJnZXRCZyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy53b3JsZExhYmVsKSB7XG4gICAgICAgIHRoaXMud29ybGRMYWJlbC5zZXRUZXh0KFxuICAgICAgICAgIGAke3RoaXMuc2ltLndvcmxkLnZvbGNhbm9OYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAyMiAke3RoaXMuc2ltLndvcmxkLm5hbWUudG9VcHBlckNhc2UoKX1gXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Q3V0YXdheVdvcmxkKCk7XG4gICAgdGhpcy5kcmF3U2x1c2hBbmRDb25kdWl0KGR0KTtcbiAgICB0aGlzLmRyYXdIYXphcmRzQW5kUGx1bWUoZHQpO1xuICAgIHRoaXMuc3luY0ZyYWN0dXJlWm9uZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0N1dGF3YXlXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5jdXRhd2F5R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNpbSA/IHRoaXMuc2ltLndvcmxkIDogbnVsbDtcbiAgICBjb25zdCBzdXJmYWNlQ29sID0gdyA/IHcuc3VyZmFjZUNvbG9yIDogMHgzYjRkN2E7XG4gICAgY29uc3QgdG9wQ29sID0gdyA/IHcuYmVkcm9ja1RvcENvbG9yIDogMHgxZTM1NWU7XG4gICAgY29uc3QgbWlkQ29sID0gdyA/IHcuYmVkcm9ja01pZENvbG9yIDogMHgxODI1NGQ7XG4gICAgY29uc3QgZGVlcENvbCA9IHcgPyB3LmJlZHJvY2tEZWVwQ29sb3IgOiAweDE2MTQzYjtcbiAgICBjb25zdCBhY2NlbnRDb2wgPSB3ID8gdy5hY2NlbnRDb2xvciA6IDB4NjdlOGY5O1xuICAgIGNvbnN0IHNoYXBlID0gdyA/IHcudm9sY2Fub1NoYXBlIDogJ2RvbWUnO1xuXG4gICAgLy8gMS4gRGVlcCBpY2UgYmVkcm9jayBsYXllcnMgKGZ1bGwgd2lkdGggY3V0YXdheSlcbiAgICBnLmZpbGxTdHlsZSh0b3BDb2wsIDAuOTYpO1xuICAgIGcuZmlsbFJlY3QoMCwgdGhpcy5zdXJmYWNlWSwgdGhpcy52aWV3VywgdGhpcy52aWV3SCAtIHRoaXMuc3VyZmFjZVkpO1xuXG4gICAgZy5maWxsU3R5bGUobWlkQ29sLCAwLjk2KTtcbiAgICBnLmZpbGxSZWN0KDAsIHRoaXMuc3VyZmFjZVkgKyA0NiwgdGhpcy52aWV3VywgdGhpcy52aWV3SCAtICh0aGlzLnN1cmZhY2VZICsgNDYpKTtcblxuICAgIGcuZmlsbFN0eWxlKGRlZXBDb2wsIDAuOTgpO1xuICAgIGcuZmlsbFJlY3QoMCwgdGhpcy5jaGFtYmVyWSAtIDIwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIIC0gKHRoaXMuY2hhbWJlclkgLSAyMCkpO1xuXG4gICAgLy8gTHVtaW5vdXMgY3J5c3RhbGxpbmUgc3RyYXRhIGxpbmVzIGluc2lkZSB0aGUgaWN5IGJlZHJvY2tcbiAgICBnLmxpbmVTdHlsZSgxLjUsIGFjY2VudENvbCwgMC4yMik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLnN1cmZhY2VZICsgMzQgKyBpICogNTQ7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oMCwgeSk7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB0aGlzLnZpZXdXOyB4ICs9IDY0KSB7XG4gICAgICAgIGcubGluZVRvKHgsIHkgKyBNYXRoLnNpbih4ICogMC4wMTIgKyBpICogMS40KSAqIDYpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gQ3J5b3ZvbGNhbm8gQ29uZSBTaWxob3VldHRlXG4gICAgY29uc3QgYmFzZUhhbGZXID0gdGhpcy5jaGFtYmVyUnggKiAxLjc1O1xuICAgIGNvbnN0IGNyYXRlckhhbGZXID0gdGhpcy5jb25kdWl0VyAqIDAuODU7XG4gICAgZy5maWxsU3R5bGUoc3VyZmFjZUNvbCwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBpZiAoc2hhcGUgPT09ICdkb21lJykge1xuICAgICAgLy8gQWh1bmEgTW9uczogc3RlZXAtc2lkZWQgY3J5b3ZvbGNhbmljIGRvbWVcbiAgICAgIGcubW92ZVRvKHRoaXMudm9sY2Fub1ggLSBiYXNlSGFsZlcsIHRoaXMuc3VyZmFjZVkgKyA0KTtcbiAgICAgIGcubGluZVRvKHRoaXMudm9sY2Fub1ggLSBiYXNlSGFsZlcgKiAwLjYyLCB0aGlzLnN1bW1pdFkgKyAxOCk7XG4gICAgICBnLmxpbmVUbyh0aGlzLnZvbGNhbm9YIC0gY3JhdGVySGFsZlcsIHRoaXMuc3VtbWl0WSk7XG4gICAgICBnLmxpbmVUbyh0aGlzLnZvbGNhbm9YICsgY3JhdGVySGFsZlcsIHRoaXMuc3VtbWl0WSk7XG4gICAgICBnLmxpbmVUbyh0aGlzLnZvbGNhbm9YICsgYmFzZUhhbGZXICogMC42MiwgdGhpcy5zdW1taXRZICsgMTgpO1xuICAgICAgZy5saW5lVG8odGhpcy52b2xjYW5vWCArIGJhc2VIYWxmVywgdGhpcy5zdXJmYWNlWSArIDQpO1xuICAgIH0gZWxzZSBpZiAoc2hhcGUgPT09ICdzaGllbGQnKSB7XG4gICAgICAvLyBXcmlnaHQgTW9uczogYnJvYWQgaWN5IHNoaWVsZCBtb3VudGFpbiB3aXRoIGNlbnRyYWwgZGVwcmVzc2lvblxuICAgICAgZy5tb3ZlVG8odGhpcy52b2xjYW5vWCAtIGJhc2VIYWxmVyAqIDEuMTgsIHRoaXMuc3VyZmFjZVkgKyA0KTtcbiAgICAgIGcubGluZVRvKHRoaXMudm9sY2Fub1ggLSBiYXNlSGFsZlcgKiAwLjU1LCB0aGlzLnN1bW1pdFkgKyA4KTtcbiAgICAgIGcubGluZVRvKHRoaXMudm9sY2Fub1ggLSBjcmF0ZXJIYWxmVyAqIDEuMywgdGhpcy5zdW1taXRZKTtcbiAgICAgIGcubGluZVRvKHRoaXMudm9sY2Fub1ggKyBjcmF0ZXJIYWxmVyAqIDEuMywgdGhpcy5zdW1taXRZKTtcbiAgICAgIGcubGluZVRvKHRoaXMudm9sY2Fub1ggKyBiYXNlSGFsZlcgKiAwLjU1LCB0aGlzLnN1bW1pdFkgKyA4KTtcbiAgICAgIGcubGluZVRvKHRoaXMudm9sY2Fub1ggKyBiYXNlSGFsZlcgKiAxLjE4LCB0aGlzLnN1cmZhY2VZICsgNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEVuY2VsYWR1cyBUaWdlciBTdHJpcGVzOiBqYWdnZWQgY3J5c3RhbGxpbmUgaWN5IHJpZGdlXG4gICAgICBnLm1vdmVUbyh0aGlzLnZvbGNhbm9YIC0gYmFzZUhhbGZXICogMS4wNSwgdGhpcy5zdXJmYWNlWSArIDQpO1xuICAgICAgZy5saW5lVG8odGhpcy52b2xjYW5vWCAtIGJhc2VIYWxmVyAqIDAuNywgdGhpcy5zdW1taXRZICsgMjYpO1xuICAgICAgZy5saW5lVG8odGhpcy52b2xjYW5vWCAtIGNyYXRlckhhbGZXICogMS41LCB0aGlzLnN1bW1pdFkgKyA0KTtcbiAgICAgIGcubGluZVRvKHRoaXMudm9sY2Fub1ggLSBjcmF0ZXJIYWxmVywgdGhpcy5zdW1taXRZICsgMTQpO1xuICAgICAgZy5saW5lVG8odGhpcy52b2xjYW5vWCArIGNyYXRlckhhbGZXLCB0aGlzLnN1bW1pdFkgKyAxNCk7XG4gICAgICBnLmxpbmVUbyh0aGlzLnZvbGNhbm9YICsgY3JhdGVySGFsZlcgKiAxLjUsIHRoaXMuc3VtbWl0WSArIDQpO1xuICAgICAgZy5saW5lVG8odGhpcy52b2xjYW5vWCArIGJhc2VIYWxmVyAqIDAuNywgdGhpcy5zdW1taXRZICsgMjYpO1xuICAgICAgZy5saW5lVG8odGhpcy52b2xjYW5vWCArIGJhc2VIYWxmVyAqIDEuMDUsIHRoaXMuc3VyZmFjZVkgKyA0KTtcbiAgICB9XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBSaW0gZnJvc3QgaGlnaGxpZ2h0IGFsb25nIGhvcml6b24gYW5kIGNvbmVcbiAgICBnLmxpbmVTdHlsZSgyLjUsIGFjY2VudENvbCwgMC43Mik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygwLCB0aGlzLnN1cmZhY2VZKTtcbiAgICBnLmxpbmVUbyh0aGlzLnZvbGNhbm9YIC0gYmFzZUhhbGZXLCB0aGlzLnN1cmZhY2VZKTtcbiAgICBnLm1vdmVUbyh0aGlzLnZvbGNhbm9YICsgYmFzZUhhbGZXLCB0aGlzLnN1cmZhY2VZKTtcbiAgICBnLmxpbmVUbyh0aGlzLnZpZXdXLCB0aGlzLnN1cmZhY2VZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIDMuIEluamVjdGlvbiBQaXBlIGZyb20gUHVtcCBSaWcgaW50byB0aGUgU3Vic3VyZmFjZSBDaGFtYmVyXG4gICAgaWYgKHRoaXMucHVtcFJpZykge1xuICAgICAgY29uc3QgcGlwZVN0YXJ0WCA9IHRoaXMucHVtcFJpZy54ICsgMTI7XG4gICAgICBjb25zdCBwaXBlU3RhcnRZID0gdGhpcy5zdXJmYWNlWSArIDI7XG4gICAgICBjb25zdCBwaXBlRW5kWCA9IHRoaXMudm9sY2Fub1ggLSB0aGlzLmNoYW1iZXJSeCAqIDAuNzI7XG4gICAgICBjb25zdCBwaXBlRW5kWSA9IHRoaXMuY2hhbWJlclkgLSB0aGlzLmNoYW1iZXJSeSAqIDAuMTU7XG5cbiAgICAgIGcubGluZVN0eWxlKDEwLCAweDFlMjkzYiwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocGlwZVN0YXJ0WCwgcGlwZVN0YXJ0WSk7XG4gICAgICBnLmxpbmVUbyhwaXBlU3RhcnRYLCBwaXBlRW5kWSk7XG4gICAgICBnLmxpbmVUbyhwaXBlRW5kWCwgcGlwZUVuZFkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGcubGluZVN0eWxlKDQsIGFjY2VudENvbCwgMC41NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocGlwZVN0YXJ0WCwgcGlwZVN0YXJ0WSk7XG4gICAgICBnLmxpbmVUbyhwaXBlU3RhcnRYLCBwaXBlRW5kWSk7XG4gICAgICBnLmxpbmVUbyhwaXBlRW5kWCwgcGlwZUVuZFkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGZsdWlkIHB1bHNlcyBhbG9uZyB0aGUgaW5qZWN0aW9uIHBpcGUgd2hpbGUgcHVtcGluZ1xuICAgICAgaWYgKHRoaXMuc2ltICYmIHRoaXMuc2ltLnB1bXBMZXZlbCA+IDAgJiYgIXRoaXMuc2ltLmlzRnJvc3RMb2NrZWQpIHtcbiAgICAgICAgY29uc3QgcHVsc2VTcGVlZCA9IDAuOCArIHRoaXMuc2ltLnB1bXBMZXZlbCAqIDAuNTU7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgcCA9ICh0aGlzLmFuaW1UaW1lICogcHVsc2VTcGVlZCArIGkgKiAwLjI1KSAlIDE7XG4gICAgICAgICAgbGV0IHB4OiBudW1iZXI7XG4gICAgICAgICAgbGV0IHB5OiBudW1iZXI7XG4gICAgICAgICAgaWYgKHAgPCAwLjY1KSB7XG4gICAgICAgICAgICBjb25zdCB0ID0gcCAvIDAuNjU7XG4gICAgICAgICAgICBweCA9IHBpcGVTdGFydFg7XG4gICAgICAgICAgICBweSA9IHBpcGVTdGFydFkgKyAocGlwZUVuZFkgLSBwaXBlU3RhcnRZKSAqIHQ7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IHQgPSAocCAtIDAuNjUpIC8gMC4zNTtcbiAgICAgICAgICAgIHB4ID0gcGlwZVN0YXJ0WCArIChwaXBlRW5kWCAtIHBpcGVTdGFydFgpICogdDtcbiAgICAgICAgICAgIHB5ID0gcGlwZUVuZFk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4YTVmM2ZjLCAwLjkyKTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCA0LjUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQ3V0YXdheSBDb25kdWl0ICYgU3Vic3VyZmFjZSBDaGFtYmVyIENhdml0eVxuICAgIGcuZmlsbFN0eWxlKDB4MDkwZDI0LCAwLjk2KTtcbiAgICBnLmZpbGxSZWN0KFxuICAgICAgdGhpcy52b2xjYW5vWCAtIHRoaXMuY29uZHVpdFcgKiAwLjUsXG4gICAgICB0aGlzLnN1bW1pdFkgKyA0LFxuICAgICAgdGhpcy5jb25kdWl0VyxcbiAgICAgIHRoaXMuY2hhbWJlclkgLSB0aGlzLnN1bW1pdFlcbiAgICApO1xuICAgIGcuZmlsbEVsbGlwc2UodGhpcy52b2xjYW5vWCwgdGhpcy5jaGFtYmVyWSwgdGhpcy5jaGFtYmVyUnggKiAyLCB0aGlzLmNoYW1iZXJSeSAqIDIpO1xuXG4gICAgLy8gU3VidGxlIGNyeXN0YWxsaW5lIGNoYW1iZXIgd2FsbCBvdXRsaW5lXG4gICAgZy5saW5lU3R5bGUoMi41LCBhY2NlbnRDb2wsIDAuNSk7XG4gICAgZy5zdHJva2VFbGxpcHNlKHRoaXMudm9sY2Fub1gsIHRoaXMuY2hhbWJlclksIHRoaXMuY2hhbWJlclJ4ICogMiwgdGhpcy5jaGFtYmVyUnkgKiAyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NsdXNoQW5kQ29uZHVpdChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuc2x1c2hHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgZmlsbCA9IHRoaXMuc2ltID8gdGhpcy5zaW0uY2hhbWJlckZpbGwgOiAzODtcbiAgICBjb25zdCByaW0gPSB0aGlzLnNpbSA/IHRoaXMuc2ltLnJpbUV4cGFuc2lvbiA6IDIwO1xuICAgIGNvbnN0IHByZXNzdXJlUmF0aW8gPSB0aGlzLnNpbVxuICAgICAgPyBNYXRoLm1pbigxLjIsIHRoaXMuc2ltLnByZXNzdXJlTXBhIC8gTWF0aC5tYXgoMSwgdGhpcy5zaW0ud29ybGQudGFyZ2V0UHJlc3N1cmVNcGEpKVxuICAgICAgOiAwLjI1O1xuICAgIGNvbnN0IGZyb3N0TG9jayA9IHRoaXMuc2ltID8gdGhpcy5zaW0uZnJvc3RMb2NrIDogMDtcbiAgICBjb25zdCBhbW1vbmlhID0gdGhpcy5zaW0gPyB0aGlzLnNpbS5taXguYW1tb25pYSA6IDI1O1xuXG4gICAgLy8gU2x1c2ggY29sb3Igc2hpZnRzIGZyb20gaWN5IHBhbGUgYmx1ZSAobG93IGFtbW9uaWEpIC0+IGx1bWlub3VzIGN5YW4tYW1ldGh5c3QgKG9wdGltYWwgZXV0ZWN0aWMhKVxuICAgIGNvbnN0IHNsdXNoQ29sb3IgPVxuICAgICAgZnJvc3RMb2NrID4gNzBcbiAgICAgICAgPyAweDkzYzVmZFxuICAgICAgICA6IGFtbW9uaWEgPj0gMThcbiAgICAgICAgICA/IDB4MzhiZGY4XG4gICAgICAgICAgOiAweDY3ZThmOTtcbiAgICBjb25zdCBnbG93Q29sb3IgPSBhbW1vbmlhID49IDE4ID8gMHhjMDg0ZmMgOiAweDM4YmRmODtcblxuICAgIC8vIDEuIEV4cGFuZGluZyBXYXRlci1JY2UgUmltIGFyb3VuZCB0aGUgY2hhbWJlciBpbnRlcmlvciAoZGVtb25zdHJhdGluZyBmcmVlemluZyBleHBhbnNpb24hKVxuICAgIGlmIChyaW0gPiAyKSB7XG4gICAgICBjb25zdCByaW1TY2FsZSA9IE1hdGgubWluKDEsIHJpbSAvIDEwMCk7XG4gICAgICBnLmxpbmVTdHlsZSg0ICsgcmltU2NhbGUgKiAxNCwgMHhiYWU2ZmQsIDAuMjYgKyByaW1TY2FsZSAqIDAuMzIpO1xuICAgICAgZy5zdHJva2VFbGxpcHNlKFxuICAgICAgICB0aGlzLnZvbGNhbm9YLFxuICAgICAgICB0aGlzLmNoYW1iZXJZLFxuICAgICAgICB0aGlzLmNoYW1iZXJSeCAqIDEuOTIsXG4gICAgICAgIHRoaXMuY2hhbWJlclJ5ICogMS45XG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDIuIENoYW1iZXIgU2x1c2ggR2xvdyAmIEZpbGxcbiAgICBjb25zdCBmaWxsRnJhYyA9IE1hdGgubWF4KDAuMDgsIGZpbGwgLyAxMDApO1xuICAgIGNvbnN0IHJ4ID0gdGhpcy5jaGFtYmVyUnggKiAoMC4zNSArIGZpbGxGcmFjICogMC41Nik7XG4gICAgY29uc3QgcnkgPSB0aGlzLmNoYW1iZXJSeSAqICgwLjMyICsgZmlsbEZyYWMgKiAwLjU2KTtcblxuICAgIC8vIE91dGVyIGx1bWlub3VzIGFtZXRoeXN0IGF1cmFcbiAgICBnLmZpbGxTdHlsZShnbG93Q29sb3IsIDAuMjQgKyBwcmVzc3VyZVJhdGlvICogMC4yNSk7XG4gICAgZy5maWxsRWxsaXBzZSh0aGlzLnZvbGNhbm9YLCB0aGlzLmNoYW1iZXJZICsgdGhpcy5jaGFtYmVyUnkgKiAoMSAtIGZpbGxGcmFjKSAqIDAuMjgsIHJ4ICogMi4xNSwgcnkgKiAyLjEpO1xuXG4gICAgLy8gQ29yZSBjcnlvbWFnbWEgc2x1c2hcbiAgICBnLmZpbGxTdHlsZShzbHVzaENvbG9yLCAwLjg1KTtcbiAgICBnLmZpbGxFbGxpcHNlKHRoaXMudm9sY2Fub1gsIHRoaXMuY2hhbWJlclkgKyB0aGlzLmNoYW1iZXJSeSAqICgxIC0gZmlsbEZyYWMpICogMC4yOCwgcnggKiAxLjg1LCByeSAqIDEuOCk7XG5cbiAgICAvLyAzLiBSaXNpbmcgQ29uZHVpdCBTbHVzaCBDb2x1bW4gKHJpc2VzIHdpdGggcHJlc3N1cmUhKVxuICAgIGNvbnN0IGNvbmR1aXRIZWlnaHQgPSB0aGlzLmNoYW1iZXJZIC0gdGhpcy5jaGFtYmVyUnkgKiAwLjY1IC0gKHRoaXMuc3VtbWl0WSArIDYpO1xuICAgIGNvbnN0IGNvbHVtbkggPSBjb25kdWl0SGVpZ2h0ICogTWF0aC5taW4oMSwgTWF0aC5tYXgoMC4wNiwgcHJlc3N1cmVSYXRpbykpO1xuICAgIGNvbnN0IGNvbFRvcFkgPSB0aGlzLmNoYW1iZXJZIC0gdGhpcy5jaGFtYmVyUnkgKiAwLjY1IC0gY29sdW1uSDtcblxuICAgIGcuZmlsbFN0eWxlKGdsb3dDb2xvciwgMC4zNSk7XG4gICAgZy5maWxsUmVjdChcbiAgICAgIHRoaXMudm9sY2Fub1ggLSB0aGlzLmNvbmR1aXRXICogMC40NCxcbiAgICAgIGNvbFRvcFksXG4gICAgICB0aGlzLmNvbmR1aXRXICogMC44OCxcbiAgICAgIGNvbHVtbkggKyAxNFxuICAgICk7XG4gICAgZy5maWxsU3R5bGUoc2x1c2hDb2xvciwgMC45KTtcbiAgICBnLmZpbGxSZWN0KFxuICAgICAgdGhpcy52b2xjYW5vWCAtIHRoaXMuY29uZHVpdFcgKiAwLjI4LFxuICAgICAgY29sVG9wWSxcbiAgICAgIHRoaXMuY29uZHVpdFcgKiAwLjU2LFxuICAgICAgY29sdW1uSCArIDE0XG4gICAgKTtcblxuICAgIC8vIDQuIFJpc2luZyBDb252ZWN0aW9uIEJ1YmJsZXMgaW5zaWRlIGNoYW1iZXIgJiBjb25kdWl0XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnViYmxlcykge1xuICAgICAgYi55IC09IGIuc3BlZWQgKiBkdCAqICgxICsgcHJlc3N1cmVSYXRpbyAqIDEuNCk7XG4gICAgICBpZiAoYi55IDwgMCkge1xuICAgICAgICBiLnkgPSAxO1xuICAgICAgICBiLnggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjM7XG4gICAgICB9XG4gICAgICBjb25zdCBieCA9IHRoaXMudm9sY2Fub1ggKyBiLnggKiByeCAqIDAuNzI7XG4gICAgICBjb25zdCBieSA9IHRoaXMuY2hhbWJlclkgKyAoYi55IC0gMC41KSAqIHJ5ICogMS4zO1xuICAgICAgZy5maWxsU3R5bGUoMHhlMGYyZmUsIGIuYWxwaGEgKiBmaWxsRnJhYyk7XG4gICAgICBnLmZpbGxDaXJjbGUoYngsIGJ5LCBiLnIgKiAoMC43ICsgMC4zICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQgKyBiLnIpKSk7XG4gICAgfVxuXG4gICAgLy8gNS4gRnJvc3QtTG9jayBKYWdnZWQgSWNlIENyeXN0YWxzIGluc2lkZSB0aGUgY29uZHVpdCBpZiBmcmVlemluZyFcbiAgICBpZiAoZnJvc3RMb2NrID4gMTUpIHtcbiAgICAgIGNvbnN0IGZGcmFjID0gTWF0aC5taW4oMSwgZnJvc3RMb2NrIC8gMTAwKTtcbiAgICAgIGNvbnN0IHNwaWtlQ291bnQgPSBNYXRoLmZsb29yKDMgKyBmRnJhYyAqIDcpO1xuICAgICAgZy5maWxsU3R5bGUoMHhlMGYyZmUsIDAuNDUgKyBmRnJhYyAqIDAuNDgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzcGlrZUNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3kgPSB0aGlzLnN1bW1pdFkgKyAyNiArIChpIC8gTWF0aC5tYXgoMSwgc3Bpa2VDb3VudCkpICogKGNvbmR1aXRIZWlnaHQgLSAyMCk7XG4gICAgICAgIGNvbnN0IHNpZGUgPSBpICUgMiA9PT0gMCA/IC0xIDogMTtcbiAgICAgICAgY29uc3Qgc3Bpa2VMZW4gPSB0aGlzLmNvbmR1aXRXICogKDAuMzUgKyBmRnJhYyAqIDAuNTIpO1xuICAgICAgICBjb25zdCBiYXNlWCA9IHRoaXMudm9sY2Fub1ggKyBzaWRlICogKHRoaXMuY29uZHVpdFcgKiAwLjUpO1xuICAgICAgICBnLmZpbGxUcmlhbmdsZShiYXNlWCwgc3kgLSA4LCBiYXNlWCwgc3kgKyA4LCBiYXNlWCAtIHNpZGUgKiBzcGlrZUxlbiwgc3kpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hhemFyZHNBbmRQbHVtZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMS4gVGhlcm1hbCBTaGllbGQgRG9tZSBhcm91bmQgUHVtcCBSaWdcbiAgICBpZiAodGhpcy5zaW0gJiYgdGhpcy5zaW0udGhlcm1hbFNoaWVsZEFjdGl2ZSAmJiB0aGlzLnB1bXBSaWcpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC44OCArIDAuMTIgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNyk7XG4gICAgICBjb25zdCBkb21lUiA9IE1hdGgubWF4KDUyLCB0aGlzLnB1bXBSaWcuZGlzcGxheVdpZHRoICogMC42NSk7XG4gICAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC4xNiAqIHB1bHNlKTtcbiAgICAgIGcuZmlsbENpcmNsZSh0aGlzLnB1bXBSaWcueCwgdGhpcy5wdW1wUmlnLnkgLSBkb21lUiAqIDAuMjUsIGRvbWVSKTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4NjdlOGY5LCAwLjg1ICogcHVsc2UpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy5wdW1wUmlnLngsIHRoaXMucHVtcFJpZy55IC0gZG9tZVIgKiAwLjI1LCBkb21lUik7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZTlkNWZmLCAwLjY1ICogcHVsc2UpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy5wdW1wUmlnLngsIHRoaXMucHVtcFJpZy55IC0gZG9tZVIgKiAwLjI1LCBkb21lUiAqIDAuODYpO1xuICAgIH1cblxuICAgIC8vIDIuIEljZSBRdWFrZSBCZWRyb2NrIEZyYWN0dXJlcyAoZ2xvd2luZyBjcmFja3MgKyBsZWFraW5nIHZhcG9yIGpldHMpXG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5zaW0uZnJhY3R1cmVzKSB7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0RnJhY3R1cmVXb3JsZFBvcyhmKTtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjcgKyAwLjMgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogOSArIGYuaWQpO1xuXG4gICAgICAgIC8vIFB1bHNpbmcgdGFyZ2V0IHJpbmdcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZiNzE4NSwgMC43NSAqIHB1bHNlKTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCAyNiArIHB1bHNlICogNik7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmI3MTg1LCAwLjE2ICogcHVsc2UpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCAyNCk7XG5cbiAgICAgICAgLy8gSmFnZ2VkIGdsb3dpbmcgY3JhY2tcbiAgICAgICAgY29uc3QgZGlyID0gZi5zaWRlID09PSAnbGVmdCcgPyAtMSA6IDE7XG4gICAgICAgIGcubGluZVN0eWxlKDMuNSwgMHhmZWYwOGEsIDAuOTUpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwb3MueCAtIGRpciAqIDE0LCBwb3MueSAtIDQpO1xuICAgICAgICBnLmxpbmVUbyhwb3MueCAtIGRpciAqIDIsIHBvcy55ICsgNCk7XG4gICAgICAgIGcubGluZVRvKHBvcy54ICsgZGlyICogMTAsIHBvcy55IC0gNik7XG4gICAgICAgIGcubGluZVRvKHBvcy54ICsgZGlyICogMjAsIHBvcy55ICsgNSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIEVzY2FwaW5nIHZhcG9yIHdpc3BzXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4YTVmM2ZjLCAwLjU1ICogcHVsc2UpO1xuICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IDM7IGsrKykge1xuICAgICAgICAgIGNvbnN0IGRyaWZ0ID0gKCh0aGlzLmFuaW1UaW1lICogNDAgKyBrICogMTQpICUgMzYpICogZGlyO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShwb3MueCArIGRyaWZ0LCBwb3MueSAtIGsgKiA0LCAzICsgayk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBDb2xkIEZsYXNoIENyeW9nZW5pYyBTbm93c3Rvcm1cbiAgICBpZiAodGhpcy5zaW0gJiYgdGhpcy5zaW0uY29sZEZsYXNoQWN0aXZlKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDAyODRjNywgMC4xNCArIDAuMDUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNikpO1xuICAgICAgZy5maWxsUmVjdCgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgICAgZy5maWxsU3R5bGUoMHhlMGYyZmUsIDAuODUpO1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29sZENyeXN0YWxzKSB7XG4gICAgICAgIGMueCArPSBjLnZ4ICogZHQ7XG4gICAgICAgIGMueSArPSBjLnZ5ICogZHQ7XG4gICAgICAgIGlmIChjLnggPCAwKSBjLnggKz0gMTtcbiAgICAgICAgaWYgKGMueSA+IDEpIGMueSAtPSAxO1xuICAgICAgICBnLmZpbGxDaXJjbGUoYy54ICogdGhpcy52aWV3VywgYy55ICogdGhpcy52aWV3SCwgYy5zaXplKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBDcnlvdm9sY2FuaWMgRXJ1cHRpb24gUGx1bWUgUGFydGljbGVzIChncmF2aXR5LXJlc3BvbnNpdmUhKVxuICAgIGlmICh0aGlzLnNpbSAmJiB0aGlzLnNpbS5lcnVwdGluZykge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gdGhpcy5zaW0uY3VycmVudFBsdW1lSW50ZW5zaXR5IHx8IDEuMTtcbiAgICAgIGNvbnN0IHdvcmxkRyA9IHRoaXMuc2ltLndvcmxkLmdyYXZpdHlNczI7XG4gICAgICAvLyBMb3dlciBncmF2aXR5ID0gc2xvd2VyIGZhbGwgJiB0YWxsZXIgcGx1bWUhXG4gICAgICBjb25zdCBncmF2QWNjZWwgPSA5NSArIHdvcmxkRyAqIDM0MDtcbiAgICAgIGNvbnN0IHNwYXduQ291bnQgPSBNYXRoLmNlaWwoNiAqIGludGVuc2l0eSk7XG5cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3Bhd25Db3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZ2xlID0gLU1hdGguUEkgLyAyICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40ODtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAoMjIwICsgTWF0aC5yYW5kb20oKSAqIDE5MCkgKiBNYXRoLm1pbigxLjQ1LCBpbnRlbnNpdHkpO1xuICAgICAgICB0aGlzLnBsdW1lUGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHRoaXMudm9sY2Fub1ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLmNvbmR1aXRXICogMC42NSxcbiAgICAgICAgICB5OiB0aGlzLnN1bW1pdFkgKyA0LFxuICAgICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA3LFxuICAgICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMS4yICsgTWF0aC5yYW5kb20oKSAqIDEuMSxcbiAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA8IDAuMzUgPyAweGQ4YjRmZSA6IE1hdGgucmFuZG9tKCkgPCAwLjcgPyAweDY3ZThmOSA6IDB4ZjBmOWZmLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTHVtaW5vdXMgc3VtbWl0IGpldCBjb3JlXG4gICAgICBnLmZpbGxTdHlsZSgweGE1ZjNmYywgMC41NSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShcbiAgICAgICAgdGhpcy52b2xjYW5vWCAtIHRoaXMuY29uZHVpdFcgKiAwLjQ1LFxuICAgICAgICB0aGlzLnN1bW1pdFkgKyA2LFxuICAgICAgICB0aGlzLnZvbGNhbm9YICsgdGhpcy5jb25kdWl0VyAqIDAuNDUsXG4gICAgICAgIHRoaXMuc3VtbWl0WSArIDYsXG4gICAgICAgIHRoaXMudm9sY2Fub1gsXG4gICAgICAgIHRoaXMuc3VtbWl0WSAtIDk1ICogaW50ZW5zaXR5XG4gICAgICApO1xuXG4gICAgICAvLyBVcGRhdGUgcGFydGljbGVzIHdpdGggd29ybGQgZ3Jhdml0eVxuICAgICAgdGhpcy51cGRhdGVQbHVtZVBhcnRpY2xlcyhkdCwgZ3JhdkFjY2VsKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGx1bWVQYXJ0aWNsZXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3Qgd29ybGRHID0gdGhpcy5zaW0gPyB0aGlzLnNpbS53b3JsZC5ncmF2aXR5TXMyIDogMC4yODtcbiAgICAgIHRoaXMudXBkYXRlUGx1bWVQYXJ0aWNsZXMoZHQsIDk1ICsgd29ybGRHICogMzQwKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltICYmIHRoaXMuc2ltLmNhbkVydXB0KCkpIHtcbiAgICAgIC8vIEdlbnRsZSBwcmUtZXJ1cHRpb24gc3RlYW0gd2lzcHMgZnJvbSBzdW1taXQgdmVudCB3aGVuIHJlYWR5IVxuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogOCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGE1ZjNmYywgMC4zNSArIHB1bHNlICogMC4zNSk7XG4gICAgICBnLmZpbGxDaXJjbGUodGhpcy52b2xjYW5vWCwgdGhpcy5zdW1taXRZIC0gNiAtIHB1bHNlICogMTAsIDEwICsgcHVsc2UgKiA1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsdW1lUGFydGljbGVzKGR0OiBudW1iZXIsIGdyYXZBY2NlbDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGx1bWVQYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBsdW1lUGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wbHVtZVBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eSArPSBncmF2QWNjZWwgKiBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgY29uc3QgZnJhYyA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBmcmFjICogcC5hbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjYgKyAoMSAtIGZyYWMpICogMS4xKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRGcmFjdHVyZVdvcmxkUG9zKGY6IEZyYWN0dXJlKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBkaXIgPSBmLnNpZGUgPT09ICdsZWZ0JyA/IC0xIDogMTtcbiAgICBjb25zdCB4ID0gdGhpcy52b2xjYW5vWCArIGRpciAqICh0aGlzLmNvbmR1aXRXICogMC41ICsgMjQgKyAoMSAtIGYubm9ybVkpICogMTgpO1xuICAgIGNvbnN0IHkgPSB0aGlzLnN1bW1pdFkgKyA0MCArIGYubm9ybVkgKiAodGhpcy5jaGFtYmVyWSAtIHRoaXMuc3VtbWl0WSAtIDQwKTtcbiAgICByZXR1cm4geyB4LCB5IH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNGcmFjdHVyZVpvbmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0KHRoaXMuc2ltLmZyYWN0dXJlcy5tYXAoKGYpID0+IGYuaWQpKTtcblxuICAgIC8vIFJlbW92ZSBwYXRjaGVkIGZyYWN0dXJlc1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMuZnJhY3R1cmVWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICB2aXMuem9uZS5kZXN0cm95KCk7XG4gICAgICAgIHZpcy5sYWJlbC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZnJhY3R1cmVWaXN1YWxzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWRkIG9yIHJlcG9zaXRpb24gYWN0aXZlIGZyYWN0dXJlc1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLnNpbS5mcmFjdHVyZXMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0RnJhY3R1cmVXb3JsZFBvcyhmKTtcbiAgICAgIGxldCB2aXMgPSB0aGlzLmZyYWN0dXJlVmlzdWFscy5nZXQoZi5pZCk7XG4gICAgICBpZiAoIXZpcykge1xuICAgICAgICBjb25zdCBoaXRSYWRpdXMgPSB0aGlzLnNpbS5oYXNUZWNoKCduYW5vZm9hbV9zZWFsJykgPyA2OCA6IDU2O1xuICAgICAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgICAgICAuem9uZShwb3MueCwgcG9zLnksIGhpdFJhZGl1cyAqIDIsIGhpdFJhZGl1cyAqIDIpXG4gICAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNpbS5wYXRjaEZyYWN0dXJlKGYuaWQpO1xuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQocG9zLngsIHBvcy55IC0gMzQsICdTRUFMIENSQUNLIScsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDE1OSwgMTgsIDU3LCAwLjg4KScsXG4gICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICAgIHZpcyA9IHsgaWQ6IGYuaWQsIHpvbmUsIGxhYmVsLCB4OiBwb3MueCwgeTogcG9zLnkgfTtcbiAgICAgICAgdGhpcy5mcmFjdHVyZVZpc3VhbHMuc2V0KGYuaWQsIHZpcyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMueCA9IHBvcy54O1xuICAgICAgICB2aXMueSA9IHBvcy55O1xuICAgICAgICB2aXMuem9uZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgICB2aXMubGFiZWwuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55IC0gMzQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDT05DRVBUUywgREVGQVVMVF9TQVZFLCBURUNIX1VQR1JBREVTLCBUVVRPUklBTF9TVEVQUywgV09STERTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7XG4gIENvbmNlcHRJZCxcbiAgRXJ1cHRpb25TdW1tYXJ5LFxuICBGcmFjdHVyZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1peFN0YXRlLFxuICBTYXZlRGF0YSxcbiAgVGVjaElkLFxuICBXb3JsZENvbmZpZyxcbiAgV29ybGRJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCB0eXBlIE1peFN0YXR1cyA9ICdvcHRpbWFsJyB8ICdmcm9zdF9yaXNrJyB8ICd0b29fZmx1aWQnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbiAgY29uY2VwdFRyaWdnZXJlZDogKGlkOiBDb25jZXB0SWQpID0+IHZvaWQ7XG4gIHNmeDogKG5hbWU6IHN0cmluZykgPT4gdm9pZDtcbiAgZXJ1cHRpb25TdGFydGVkOiAoaW50ZW5zaXR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIGVydXB0aW9uQ29tcGxldGU6IChzdW1tYXJ5OiBFcnVwdGlvblN1bW1hcnkpID0+IHZvaWQ7XG4gIGljZVF1YWtlOiAoZnJhY3R1cmU6IEZyYWN0dXJlKSA9PiB2b2lkO1xuICBmcmFjdHVyZVBhdGNoZWQ6IChmcmFjdHVyZTogRnJhY3R1cmUpID0+IHZvaWQ7XG4gIGNvbGRGbGFzaFN0YXJ0ZWQ6ICgpID0+IHZvaWQ7XG4gIGZyb3N0TG9ja2VkOiAoKSA9PiB2b2lkO1xuICBzYXZlUmVxdWVzdGVkOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQ3J5b1NpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuICBwdWJsaWMgbW9kYWxPcGVuID0gZmFsc2U7XG5cbiAgcHVibGljIHdvcmxkSWQ6IFdvcmxkSWQgPSAnY2VyZXMnO1xuICBwdWJsaWMgbWl4OiBNaXhTdGF0ZSA9IHsgd2F0ZXI6IDg1LCBhbW1vbmlhOiAxMCwgc2FsdDogNSB9O1xuICBwdWJsaWMgcHVtcExldmVsID0gMDsgLy8gMD1PRkYsIDE9TE9XLCAyPU1FRCwgMz1ISUdIXG5cbiAgcHVibGljIGNoYW1iZXJGaWxsID0gMDsgLy8gMC4uMTAwXG4gIHB1YmxpYyByaW1FeHBhbnNpb24gPSAwOyAvLyAwLi4xMDAgKHZpc3VhbCBmcmVlemluZyByaW0gdGhpY2tuZXNzKVxuICBwdWJsaWMgcHJlc3N1cmVNcGEgPSAwO1xuICBwdWJsaWMgZnJvc3RMb2NrID0gMDsgLy8gMC4uMTAwXG4gIHB1YmxpYyBpc0Zyb3N0TG9ja2VkID0gZmFsc2U7XG5cbiAgLy8gSGF6YXJkcyAmIERlZmVuc2VcbiAgcHVibGljIGNvbGRGbGFzaEFjdGl2ZSA9IGZhbHNlO1xuICBwdWJsaWMgY29sZEZsYXNoVGltZXIgPSAwO1xuICBwdWJsaWMgbmV4dENvbGRGbGFzaEluID0gMjI7XG5cbiAgcHVibGljIHRoZXJtYWxTaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgcHVibGljIHRoZXJtYWxTaGllbGRFbmVyZ3kgPSAxMDA7IC8vIDAuLjEwMFxuXG4gIHB1YmxpYyBmcmFjdHVyZXM6IEZyYWN0dXJlW10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0RnJhY3R1cmVJZCA9IDE7XG4gIHByaXZhdGUgbmV4dFF1YWtlSW4gPSAxNDtcblxuICAvLyBFcnVwdGlvbiBzdGF0ZVxuICBwdWJsaWMgZXJ1cHRpbmcgPSBmYWxzZTtcbiAgcHVibGljIGVydXB0aW9uVGltZXIgPSAwO1xuICBwdWJsaWMgY3VycmVudFBsdW1lSW50ZW5zaXR5ID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nU3VtbWFyeTogRXJ1cHRpb25TdW1tYXJ5IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gUHJvZ3Jlc3Npb24gJiBTYXZlXG4gIHB1YmxpYyBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwID0gMDsgLy8gMCwgMSwgMiwgb3IgMyAoZG9uZSlcbiAgcHJpdmF0ZSBleHBhbnNpb25Db25jZXB0U2hvd25UaGlzUnVuID0gZmFsc2U7XG4gIHByaXZhdGUgcHVtcFNmeEFjY3VtID0gMDtcblxuICBwdWJsaWMgZ2V0IHdvcmxkKCk6IFdvcmxkQ29uZmlnIHtcbiAgICByZXR1cm4gV09STERTW3RoaXMud29ybGRJZF07XG4gIH1cblxuICBwdWJsaWMgaHlkcmF0ZVNhdmUobG9hZGVkOiBQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGwgfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgICBpZiAoIWxvYWRlZCB8fCB0eXBlb2YgbG9hZGVkICE9PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5zYXZlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgIC4uLmxvYWRlZCxcbiAgICAgICAgcmVzZWFyY2hQb2ludHM6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQucmVzZWFyY2hQb2ludHMpID8gTWF0aC5tYXgoMCwgbG9hZGVkLnJlc2VhcmNoUG9pbnRzISkgOiAwLFxuICAgICAgICB0b3RhbEVydXB0aW9uczogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC50b3RhbEVydXB0aW9ucykgPyBNYXRoLm1heCgwLCBsb2FkZWQudG90YWxFcnVwdGlvbnMhKSA6IDAsXG4gICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgbG9hZGVkLmhpZ2hTY29yZSEpIDogMCxcbiAgICAgICAgdW5sb2NrZWRUZWNoOiBBcnJheS5pc0FycmF5KGxvYWRlZC51bmxvY2tlZFRlY2gpID8gWy4uLmxvYWRlZC51bmxvY2tlZFRlY2hdIDogW10sXG4gICAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShsb2FkZWQuc2VlbkNvbmNlcHRzKSA/IFsuLi5sb2FkZWQuc2VlbkNvbmNlcHRzXSA6IFtdLFxuICAgICAgICBjb21wbGV0ZWRXb3JsZHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmNvbXBsZXRlZFdvcmxkcykgPyBbLi4ubG9hZGVkLmNvbXBsZXRlZFdvcmxkc10gOiBbXSxcbiAgICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4obG9hZGVkLnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICAgIH07XG4gICAgfVxuICAgIHRoaXMuc2NvcmUgPSB0aGlzLnNhdmUuaGlnaFNjb3JlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID8gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIDogMDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGhhc1RlY2goaWQ6IFRlY2hJZCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnNhdmUudW5sb2NrZWRUZWNoLmluY2x1ZGVzKGlkKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydExhYigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnJlc2V0Q2hhbWJlcigpO1xuICAgIGlmICghdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLm1peCA9IHsgd2F0ZXI6IDg1LCBhbW1vbmlhOiAxMCwgc2FsdDogNSB9O1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFdvcmxkKGlkOiBXb3JsZElkKTogdm9pZCB7XG4gICAgaWYgKCFXT1JMRFNbaWRdKSByZXR1cm47XG4gICAgY29uc3QgY2hhbmdlZCA9IHRoaXMud29ybGRJZCAhPT0gaWQ7XG4gICAgdGhpcy53b3JsZElkID0gaWQ7XG4gICAgdGhpcy5yZXNldENoYW1iZXIoKTtcbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndWknKTtcbiAgICAgIGlmIChpZCAhPT0gJ2NlcmVzJykge1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2dyYXZpdHlfc2hpZnQnKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldENoYW1iZXIoKTogdm9pZCB7XG4gICAgdGhpcy5wdW1wTGV2ZWwgPSAwO1xuICAgIHRoaXMuY2hhbWJlckZpbGwgPSAwO1xuICAgIHRoaXMucmltRXhwYW5zaW9uID0gMDtcbiAgICB0aGlzLnByZXNzdXJlTXBhID0gMDtcbiAgICB0aGlzLmZyb3N0TG9jayA9IDA7XG4gICAgdGhpcy5pc0Zyb3N0TG9ja2VkID0gZmFsc2U7XG4gICAgdGhpcy5jb2xkRmxhc2hBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmNvbGRGbGFzaFRpbWVyID0gMDtcbiAgICB0aGlzLm5leHRDb2xkRmxhc2hJbiA9IHRoaXMud29ybGQuY29sZEZsYXNoSW50ZXJ2YWxTZWM7XG4gICAgdGhpcy50aGVybWFsU2hpZWxkQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50aGVybWFsU2hpZWxkRW5lcmd5ID0gMTAwO1xuICAgIHRoaXMuZnJhY3R1cmVzID0gW107XG4gICAgdGhpcy5uZXh0UXVha2VJbiA9IHRoaXMud29ybGQucXVha2VJbnRlcnZhbFNlYztcbiAgICB0aGlzLmVydXB0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5lcnVwdGlvblRpbWVyID0gMDtcbiAgICB0aGlzLmN1cnJlbnRQbHVtZUludGVuc2l0eSA9IDA7XG4gICAgdGhpcy5wZW5kaW5nU3VtbWFyeSA9IG51bGw7XG4gICAgdGhpcy5leHBhbnNpb25Db25jZXB0U2hvd25UaGlzUnVuID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgc2V0TWl4Q2hhbm5lbChjaGFubmVsOiAnd2F0ZXInIHwgJ2FtbW9uaWEnIHwgJ3NhbHQnLCByYXdWYWw6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCB7IHdhdGVyLCBhbW1vbmlhLCBzYWx0IH0gPSB0aGlzLm1peDtcbiAgICBjb25zdCB2YWwgPSBNYXRoLnJvdW5kKHJhd1ZhbCk7XG5cbiAgICBpZiAoY2hhbm5lbCA9PT0gJ2FtbW9uaWEnKSB7XG4gICAgICBhbW1vbmlhID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oNDUsIHZhbCkpO1xuICAgICAgY29uc3QgcmVtID0gMTAwIC0gYW1tb25pYTtcbiAgICAgIHNhbHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigyNSwgTWF0aC5taW4oc2FsdCwgcmVtIC0gNDApKSk7XG4gICAgICB3YXRlciA9IDEwMCAtIGFtbW9uaWEgLSBzYWx0O1xuICAgIH0gZWxzZSBpZiAoY2hhbm5lbCA9PT0gJ3NhbHQnKSB7XG4gICAgICBzYWx0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMjUsIHZhbCkpO1xuICAgICAgY29uc3QgcmVtID0gMTAwIC0gc2FsdDtcbiAgICAgIGFtbW9uaWEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig0NSwgTWF0aC5taW4oYW1tb25pYSwgcmVtIC0gNDApKSk7XG4gICAgICB3YXRlciA9IDEwMCAtIGFtbW9uaWEgLSBzYWx0O1xuICAgIH0gZWxzZSB7XG4gICAgICB3YXRlciA9IE1hdGgubWF4KDQwLCBNYXRoLm1pbig5NSwgdmFsKSk7XG4gICAgICBjb25zdCBvdGhlciA9IDEwMCAtIHdhdGVyO1xuICAgICAgY29uc3QgcHJldk90aGVyID0gYW1tb25pYSArIHNhbHQ7XG4gICAgICBpZiAocHJldk90aGVyIDw9IDApIHtcbiAgICAgICAgYW1tb25pYSA9IE1hdGgucm91bmQob3RoZXIgKiAwLjcyKTtcbiAgICAgICAgc2FsdCA9IG90aGVyIC0gYW1tb25pYTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFtbW9uaWEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig0NSwgTWF0aC5yb3VuZCgoYW1tb25pYSAvIHByZXZPdGhlcikgKiBvdGhlcikpKTtcbiAgICAgICAgc2FsdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDI1LCBvdGhlciAtIGFtbW9uaWEpKTtcbiAgICAgICAgd2F0ZXIgPSAxMDAgLSBhbW1vbmlhIC0gc2FsdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLm1peCA9IHsgd2F0ZXIsIGFtbW9uaWEsIHNhbHQgfTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdidWJibGUnKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiB0aGlzLmdldE1peFN0YXR1cygpID09PSAnb3B0aW1hbCcpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnZXV0ZWN0aWMnKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNldE1peERpcmVjdCh3YXRlcjogbnVtYmVyLCBhbW1vbmlhOiBudW1iZXIsIHNhbHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN1bSA9IE1hdGgubWF4KDEsIHdhdGVyICsgYW1tb25pYSArIHNhbHQpO1xuICAgIGNvbnN0IGEgPSBNYXRoLnJvdW5kKChhbW1vbmlhIC8gc3VtKSAqIDEwMCk7XG4gICAgY29uc3QgcyA9IE1hdGgucm91bmQoKHNhbHQgLyBzdW0pICogMTAwKTtcbiAgICBjb25zdCB3ID0gMTAwIC0gYSAtIHM7XG4gICAgdGhpcy5taXggPSB7IHdhdGVyOiB3LCBhbW1vbmlhOiBhLCBzYWx0OiBzIH07XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAwICYmIHRoaXMuZ2V0TWl4U3RhdHVzKCkgPT09ICdvcHRpbWFsJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGdldEZyZWV6aW5nUG9pbnRDKCk6IG51bWJlciB7XG4gICAgLy8gUmVhbGlzdGljIHdhdGVyLWFtbW9uaWEtc2FsdCBldXRlY3RpYyBjdXJ2ZTpcbiAgICAvLyBXYXRlciBmcmVlemVzIGF0IDBDOyBBbW1vbmlhIGRyb3BzIGZyZWV6aW5nIHBvaW50IGRvd24gdG8gfi05N0MgYXJvdW5kIDMzJSBOSDM7XG4gICAgLy8gU2FsdCBhZGRzIGV4dHJhIGRlcHJlc3Npb24gKH4xLjVDIHBlciAlKS5cbiAgICBjb25zdCBhID0gdGhpcy5taXguYW1tb25pYTtcbiAgICBjb25zdCBzID0gdGhpcy5taXguc2FsdDtcbiAgICBjb25zdCBuaDNEcm9wID0gYSA8PSAzNCA/IGEgKiAyLjg1IDogMzQgKiAyLjg1IC0gKGEgLSAzNCkgKiAxLjQ7XG4gICAgY29uc3Qgc2FsdERyb3AgPSBNYXRoLm1pbigyMiwgcykgKiAxLjQ1O1xuICAgIHJldHVybiBNYXRoLnJvdW5kKE1hdGgubWF4KC0xMjgsIC0obmgzRHJvcCArIHNhbHREcm9wKSkpO1xuICB9XG5cbiAgcHVibGljIGdldEVmZmVjdGl2ZUNydXN0VGVtcEMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy53b3JsZC5jcnVzdFRlbXBDIC0gKHRoaXMuY29sZEZsYXNoQWN0aXZlICYmICF0aGlzLnRoZXJtYWxTaGllbGRBY3RpdmUgPyA0NSA6IDApO1xuICB9XG5cbiAgcHVibGljIGdldE1peFN0YXR1cygpOiBNaXhTdGF0dXMge1xuICAgIGNvbnN0IHcgPSB0aGlzLndvcmxkO1xuICAgIGNvbnN0IHsgYW1tb25pYSwgc2FsdCB9ID0gdGhpcy5taXg7XG4gICAgaWYgKGFtbW9uaWEgPCB3LmlkZWFsQW1tb25pYU1pbiB8fCBzYWx0IDwgdy5pZGVhbFNhbHRNaW4pIHtcbiAgICAgIHJldHVybiAnZnJvc3Rfcmlzayc7XG4gICAgfVxuICAgIGlmIChhbW1vbmlhID4gdy5pZGVhbEFtbW9uaWFNYXggfHwgc2FsdCA+IHcuaWRlYWxTYWx0TWF4KSB7XG4gICAgICByZXR1cm4gJ3Rvb19mbHVpZCc7XG4gICAgfVxuICAgIHJldHVybiAnb3B0aW1hbCc7XG4gIH1cblxuICBwdWJsaWMgZ2V0TWl4RWZmaWNpZW5jeVBjdCgpOiBudW1iZXIge1xuICAgIGNvbnN0IHcgPSB0aGlzLndvcmxkO1xuICAgIGNvbnN0IG1pZEEgPSAody5pZGVhbEFtbW9uaWFNaW4gKyB3LmlkZWFsQW1tb25pYU1heCkgKiAwLjU7XG4gICAgY29uc3QgbWlkUyA9ICh3LmlkZWFsU2FsdE1pbiArIHcuaWRlYWxTYWx0TWF4KSAqIDAuNTtcbiAgICBjb25zdCBlcnJBID0gTWF0aC5hYnModGhpcy5taXguYW1tb25pYSAtIG1pZEEpO1xuICAgIGNvbnN0IGVyclMgPSBNYXRoLmFicyh0aGlzLm1peC5zYWx0IC0gbWlkUyk7XG4gICAgcmV0dXJuIE1hdGgubWF4KDQ1LCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoMTAwIC0gZXJyQSAqIDEuNyAtIGVyclMgKiAyLjEpKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UHVtcExldmVsKGxldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgTWF0aC5yb3VuZChsZXZlbCkpKTtcbiAgICBpZiAodGhpcy5wdW1wTGV2ZWwgPT09IGNsYW1wZWQpIHJldHVybjtcbiAgICB0aGlzLnB1bXBMZXZlbCA9IGNsYW1wZWQ7XG4gICAgdGhpcy5lbWl0KCdzZngnLCBjbGFtcGVkID4gMCA/ICdwdW1wJyA6ICd1aScpO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSAmJiBjbGFtcGVkID49IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVUaGVybWFsU2hpZWxkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRoZXJtYWxTaGllbGRBY3RpdmUpIHtcbiAgICAgIHRoaXMudGhlcm1hbFNoaWVsZEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndWknKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudGhlcm1hbFNoaWVsZEVuZXJneSA+PSAyNSkge1xuICAgICAgdGhpcy50aGVybWFsU2hpZWxkQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3NoaWVsZCcpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIGZsdXNoRnJvc3RMb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc0Zyb3N0TG9ja2VkICYmIHRoaXMuZnJvc3RMb2NrIDwgMjApIHJldHVybjtcbiAgICB0aGlzLmlzRnJvc3RMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZyb3N0TG9jayA9IDA7XG4gICAgdGhpcy5wcmVzc3VyZU1wYSA9IE1hdGgubWF4KDAsIHRoaXMucHJlc3N1cmVNcGEgKiAwLjU1KTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdwYXRjaCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgcGF0Y2hGcmFjdHVyZShpZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5mcmFjdHVyZXMuZmluZEluZGV4KChmKSA9PiBmLmlkID09PSBpZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBbcmVtb3ZlZF0gPSB0aGlzLmZyYWN0dXJlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdwYXRjaCcpO1xuICAgIHRoaXMuZW1pdCgnZnJhY3R1cmVQYXRjaGVkJywgcmVtb3ZlZCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBwYXRjaEFsbEZyYWN0dXJlcygpOiB2b2lkIHtcbiAgICB3aGlsZSAodGhpcy5mcmFjdHVyZXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgZiA9IHRoaXMuZnJhY3R1cmVzLnBvcCgpITtcbiAgICAgIHRoaXMuZW1pdCgnZnJhY3R1cmVQYXRjaGVkJywgZik7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3BhdGNoJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5FcnVwdCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMuZXJ1cHRpbmcgJiZcbiAgICAgICF0aGlzLmlzRnJvc3RMb2NrZWQgJiZcbiAgICAgIHRoaXMucHJlc3N1cmVNcGEgPj0gdGhpcy53b3JsZC50YXJnZXRQcmVzc3VyZU1wYVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckVydXB0aW9uKCk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5jYW5FcnVwdCgpKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5lcnVwdGluZyA9IHRydWU7XG4gICAgdGhpcy5lcnVwdGlvblRpbWVyID0gNC4yO1xuICAgIHRoaXMucHVtcExldmVsID0gMDtcblxuICAgIGNvbnN0IGVmZiA9IHRoaXMuZ2V0TWl4RWZmaWNpZW5jeVBjdCgpO1xuICAgIGNvbnN0IHByZXNzdXJlUmF0aW8gPSB0aGlzLnByZXNzdXJlTXBhIC8gdGhpcy53b3JsZC50YXJnZXRQcmVzc3VyZU1wYTtcbiAgICAvLyBQbHVtZSBoZWlnaHQgc2NhbGVzIGludmVyc2VseSB3aXRoIHdvcmxkIGdyYXZpdHkhXG4gICAgY29uc3QgcmF3SGVpZ2h0ID0gKDEyLjUgKiBwcmVzc3VyZVJhdGlvICogKDAuNyArIDAuMyAqIChlZmYgLyAxMDApKSkgLyBNYXRoLm1heCgwLjA5LCB0aGlzLndvcmxkLmdyYXZpdHlNczIpO1xuICAgIGNvbnN0IHBsdW1lSGVpZ2h0S20gPSBNYXRoLnJvdW5kKHJhd0hlaWdodCAqIDEwKSAvIDEwO1xuXG4gICAgY29uc3QgdGVjaE11bHQgPSB0aGlzLmhhc1RlY2goJ2FsbG95X3RhbmtzJykgPyAxLjQgOiAxLjA7XG4gICAgY29uc3QgcnBFYXJuZWQgPSBNYXRoLnJvdW5kKHRoaXMud29ybGQuYmFzZVJwUmV3YXJkICogKDAuNzUgKyAwLjM1ICogKGVmZiAvIDEwMCkpICogdGVjaE11bHQpO1xuXG4gICAgdGhpcy5jdXJyZW50UGx1bWVJbnRlbnNpdHkgPSBNYXRoLm1pbigyLjIsIDAuOSArIChwbHVtZUhlaWdodEttIC8gNjApKTtcblxuICAgIHRoaXMuc2F2ZS5yZXNlYXJjaFBvaW50cyArPSBycEVhcm5lZDtcbiAgICB0aGlzLnNhdmUudG90YWxFcnVwdGlvbnMgKz0gMTtcbiAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQocGx1bWVIZWlnaHRLbSAqIDEwICsgcnBFYXJuZWQpO1xuICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRXb3JsZHMuaW5jbHVkZXModGhpcy53b3JsZElkKSkge1xuICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZFdvcmxkcy5wdXNoKHRoaXMud29ybGRJZCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IFRVVE9SSUFMX1NURVBTLmxlbmd0aDtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgY29uc3QgZ3Jhdml0eU5vdGUgPVxuICAgICAgdGhpcy53b3JsZElkID09PSAnZW5jZWxhZHVzJ1xuICAgICAgICA/IGBFbmNlbGFkdXMncyB0aW55IGdyYXZpdHkgKDAuMTEgbS9zXHUwMEIyKSBsZXQgeW91ciBpY3kgcGx1bWUgc29hciAke3BsdW1lSGVpZ2h0S219IGttIGludG8gU2F0dXJuJ3MgRS1yaW5nIWBcbiAgICAgICAgOiB0aGlzLndvcmxkSWQgPT09ICdwbHV0bydcbiAgICAgICAgICA/IGBQbHV0bydzIHN0cm9uZ2VyIGdyYXZpdHkgKDAuNjIgbS9zXHUwMEIyKSBhbmQgZnJpZ2lkIC0yMjlcdTAwQjBDIGNydXN0IHRlc3RlZCB5b3VyIGV1dGVjdGljIG1peCwgbGF1bmNoaW5nIGEgJHtwbHVtZUhlaWdodEttfSBrbSBjcnlvLXBsdW1lIWBcbiAgICAgICAgICA6IGBXYXRlciBleHBhbnNpb24gaW5zaWRlIEFodW5hIE1vbnMgYmxhc3RlZCBhICR7cGx1bWVIZWlnaHRLbX0ga20gaWN5IHNsdXNoIHBsdW1lIGFib3ZlIENlcmVzIWA7XG5cbiAgICB0aGlzLnBlbmRpbmdTdW1tYXJ5ID0ge1xuICAgICAgd29ybGRJZDogdGhpcy53b3JsZElkLFxuICAgICAgdm9sY2Fub05hbWU6IGAke3RoaXMud29ybGQubmFtZX0gXHUyMDE0ICR7dGhpcy53b3JsZC52b2xjYW5vTmFtZX1gLFxuICAgICAgcGx1bWVIZWlnaHRLbSxcbiAgICAgIG1peEVmZmljaWVuY3lQY3Q6IGVmZixcbiAgICAgIHJwRWFybmVkLFxuICAgICAgcHJlc3N1cmVNcGE6IE1hdGgucm91bmQodGhpcy5wcmVzc3VyZU1wYSAqIDEwKSAvIDEwLFxuICAgICAgbm90ZTogZ3Jhdml0eU5vdGUsXG4gICAgfTtcblxuICAgIHRoaXMuZnJhY3R1cmVzID0gW107XG4gICAgdGhpcy5jb2xkRmxhc2hBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdlcnVwdGlvbicpO1xuICAgIHRoaXMuZW1pdCgnZXJ1cHRpb25TdGFydGVkJywgdGhpcy5jdXJyZW50UGx1bWVJbnRlbnNpdHkpO1xuICAgIHRoaXMuZW1pdCgnc2F2ZVJlcXVlc3RlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrVGVjaChpZDogVGVjaElkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuaGFzVGVjaChpZCkpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB1cGdyYWRlID0gVEVDSF9VUEdSQURFUy5maW5kKCh0KSA9PiB0LmlkID09PSBpZCk7XG4gICAgaWYgKCF1cGdyYWRlIHx8IHRoaXMuc2F2ZS5yZXNlYXJjaFBvaW50cyA8IHVwZ3JhZGUuY29zdFJwKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zYXZlLnJlc2VhcmNoUG9pbnRzIC09IHVwZ3JhZGUuY29zdFJwO1xuICAgIHRoaXMuc2F2ZS51bmxvY2tlZFRlY2gucHVzaChpZCk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAndW5sb2NrJyk7XG4gICAgdGhpcy5lbWl0KCdzYXZlUmVxdWVzdGVkJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBUVVRPUklBTF9TVEVQUy5sZW5ndGg7XG4gICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICd1aScpO1xuICAgIHRoaXMuZW1pdCgnc2F2ZVJlcXVlc3RlZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgbWF5YmVUcmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgaWYgKCFDT05DRVBUU1tpZF0pIHJldHVybjtcbiAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLnB1c2goaWQpO1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2NvbmNlcHRUcmlnZ2VyZWQnLCBpZCk7XG4gICAgdGhpcy5lbWl0KCdzYXZlUmVxdWVzdGVkJyk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMubW9kYWxPcGVuKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0U2Vjb25kcykpO1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyAxLiBFcnVwdGlvbiBhbmltYXRpb24gcGhhc2VcbiAgICBpZiAodGhpcy5lcnVwdGluZykge1xuICAgICAgdGhpcy5lcnVwdGlvblRpbWVyIC09IGR0O1xuICAgICAgdGhpcy5wcmVzc3VyZU1wYSA9IE1hdGgubWF4KDAsIHRoaXMucHJlc3N1cmVNcGEgLSB0aGlzLndvcmxkLnRhcmdldFByZXNzdXJlTXBhICogMC4yMiAqIGR0KTtcbiAgICAgIHRoaXMuY2hhbWJlckZpbGwgPSBNYXRoLm1heCgxMiwgdGhpcy5jaGFtYmVyRmlsbCAtIDE4ICogZHQpO1xuICAgICAgdGhpcy5yaW1FeHBhbnNpb24gPSBNYXRoLm1heCgwLCB0aGlzLnJpbUV4cGFuc2lvbiAtIDI0ICogZHQpO1xuICAgICAgaWYgKHRoaXMuZXJ1cHRpb25UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZXJ1cHRpbmcgPSBmYWxzZTtcbiAgICAgICAgY29uc3Qgc3VtbWFyeSA9IHRoaXMucGVuZGluZ1N1bW1hcnk7XG4gICAgICAgIHRoaXMucGVuZGluZ1N1bW1hcnkgPSBudWxsO1xuICAgICAgICB0aGlzLnJlc2V0Q2hhbWJlcigpO1xuICAgICAgICBpZiAoc3VtbWFyeSkge1xuICAgICAgICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2VydXB0aW9uQ29tcGxldGUnLCBzdW1tYXJ5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBUaGVybWFsIFNoaWVsZCBFbmVyZ3lcbiAgICBjb25zdCBhZWdpc0JvbnVzID0gdGhpcy5oYXNUZWNoKCdjcnlvX2FlZ2lzJyk7XG4gICAgaWYgKHRoaXMudGhlcm1hbFNoaWVsZEFjdGl2ZSkge1xuICAgICAgY29uc3QgZHJhaW5SYXRlID0gYWVnaXNCb251cyA/IDcuNSA6IDE1O1xuICAgICAgdGhpcy50aGVybWFsU2hpZWxkRW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy50aGVybWFsU2hpZWxkRW5lcmd5IC0gZHJhaW5SYXRlICogZHQpO1xuICAgICAgaWYgKHRoaXMudGhlcm1hbFNoaWVsZEVuZXJneSA8PSAwKSB7XG4gICAgICAgIHRoaXMudGhlcm1hbFNoaWVsZEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCByZWNoYXJnZVJhdGUgPSBhZWdpc0JvbnVzID8gMTQgOiA5O1xuICAgICAgdGhpcy50aGVybWFsU2hpZWxkRW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRoZXJtYWxTaGllbGRFbmVyZ3kgKyByZWNoYXJnZVJhdGUgKiBkdCk7XG4gICAgfVxuXG4gICAgLy8gMy4gUHVtcGluZyAmIENoYW1iZXIgRmlsbCAoYWZmZWN0ZWQgYnkgR3Jhdml0eSEpXG4gICAgY29uc3QgZHJpbGxCb251cyA9IHRoaXMuaGFzVGVjaCgnYWR2YW5jZWRfZHJpbGwnKSA/IDEuMzUgOiAxLjA7XG4gICAgLy8gSGlnaGVyIGdyYXZpdHkgbWFrZXMgcHVtcGluZyBoYXJkZXIsIGVuY291cmFnaW5nIE1FRC9ISUdIIHB1bXAgb24gUGx1dG9cbiAgICBjb25zdCBncmF2aXR5UmVzaXN0YW5jZSA9IDEgLyAoMC42OCArIHRoaXMud29ybGQuZ3Jhdml0eU1zMiAqIDEuMTUpO1xuICAgIGNvbnN0IHB1bXBSYXRlcyA9IFswLCA1LjIsIDEwLjUsIDE2LjVdO1xuICAgIGNvbnN0IGZpbGxSYXRlID0gcHVtcFJhdGVzW3RoaXMucHVtcExldmVsXSAqIGRyaWxsQm9udXMgKiBncmF2aXR5UmVzaXN0YW5jZTtcblxuICAgIGlmICghdGhpcy5pc0Zyb3N0TG9ja2VkICYmIHRoaXMucHVtcExldmVsID4gMCkge1xuICAgICAgdGhpcy5jaGFtYmVyRmlsbCA9IE1hdGgubWluKDEwMCwgdGhpcy5jaGFtYmVyRmlsbCArIGZpbGxSYXRlICogZHQpO1xuICAgICAgdGhpcy5wdW1wU2Z4QWNjdW0gKz0gZHQ7XG4gICAgICBpZiAodGhpcy5wdW1wU2Z4QWNjdW0gPj0gMC43Mikge1xuICAgICAgICB0aGlzLnB1bXBTZnhBY2N1bSA9IDA7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3B1bXAnKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wdW1wU2Z4QWNjdW0gPSAwO1xuICAgIH1cblxuICAgIC8vIDQuIEZyZWV6aW5nIEV4cGFuc2lvbiAmIFByZXNzdXJlIEJ1aWxkXG4gICAgY29uc3QgbWl4U3RhdHVzID0gdGhpcy5nZXRNaXhTdGF0dXMoKTtcbiAgICBpZiAoIXRoaXMuaXNGcm9zdExvY2tlZCAmJiB0aGlzLmNoYW1iZXJGaWxsID4gMTApIHtcbiAgICAgIC8vIFdhdGVyLXJpY2ggcmltIGZyZWV6ZXMgJiBleHBhbmRzLCBwcmVzc3VyaXppbmcgdGhlIGNoYW1iZXJcbiAgICAgIGNvbnN0IGV4cGFuc2lvbk11bHQgPVxuICAgICAgICBtaXhTdGF0dXMgPT09ICdvcHRpbWFsJyA/IDEuMCA6IG1peFN0YXR1cyA9PT0gJ3Rvb19mbHVpZCcgPyAwLjQyIDogMC43NTtcbiAgICAgIGNvbnN0IHByZXNzdXJlR2FpbiA9XG4gICAgICAgICgwLjg1ICsgKHRoaXMuY2hhbWJlckZpbGwgLyAxMDApICogMS43NSArIHRoaXMucHVtcExldmVsICogMC40NSkgKlxuICAgICAgICBleHBhbnNpb25NdWx0ICpcbiAgICAgICAgKHRoaXMuaGFzVGVjaCgnYWxsb3lfdGFua3MnKSA/IDEuMTUgOiAxLjApO1xuXG4gICAgICB0aGlzLnByZXNzdXJlTXBhICs9IHByZXNzdXJlR2FpbiAqIGR0O1xuICAgICAgdGhpcy5yaW1FeHBhbnNpb24gPSBNYXRoLm1pbigxMDAsIHRoaXMucmltRXhwYW5zaW9uICsgOS41ICogZXhwYW5zaW9uTXVsdCAqIGR0KTtcblxuICAgICAgaWYgKFxuICAgICAgICAhdGhpcy5leHBhbnNpb25Db25jZXB0U2hvd25UaGlzUnVuICYmXG4gICAgICAgIHRoaXMucHJlc3N1cmVNcGEgPj0gdGhpcy53b3JsZC50YXJnZXRQcmVzc3VyZU1wYSAqIDAuMzVcbiAgICAgICkge1xuICAgICAgICB0aGlzLmV4cGFuc2lvbkNvbmNlcHRTaG93blRoaXNSdW4gPSB0cnVlO1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2V4cGFuc2lvbicpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5jaGFtYmVyRmlsbCA8PSAxMCkge1xuICAgICAgdGhpcy5wcmVzc3VyZU1wYSA9IE1hdGgubWF4KDAsIHRoaXMucHJlc3N1cmVNcGEgLSAwLjYgKiBkdCk7XG4gICAgfVxuXG4gICAgLy8gNS4gRnJvc3QtTG9jayBCdWlsZHVwXG4gICAgY29uc3QgaGVhdGVkTXVsdCA9IHRoaXMuaGFzVGVjaCgnaGVhdGVkX2NvbmR1aXQnKSA/IDAuNjUgOiAxLjA7XG4gICAgbGV0IGZyb3N0RGVsdGEgPSAwO1xuICAgIGlmIChtaXhTdGF0dXMgPT09ICdmcm9zdF9yaXNrJyAmJiAodGhpcy5wdW1wTGV2ZWwgPiAwIHx8IHRoaXMuY2hhbWJlckZpbGwgPiA4KSkge1xuICAgICAgZnJvc3REZWx0YSArPSAxNC41ICogaGVhdGVkTXVsdDtcbiAgICB9IGVsc2UgaWYgKG1peFN0YXR1cyA9PT0gJ29wdGltYWwnKSB7XG4gICAgICBmcm9zdERlbHRhIC09IDguMDtcbiAgICB9IGVsc2UgaWYgKG1peFN0YXR1cyA9PT0gJ3Rvb19mbHVpZCcpIHtcbiAgICAgIGZyb3N0RGVsdGEgLT0gMTIuMDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jb2xkRmxhc2hBY3RpdmUgJiYgIXRoaXMudGhlcm1hbFNoaWVsZEFjdGl2ZSkge1xuICAgICAgZnJvc3REZWx0YSArPSAxNi41ICogaGVhdGVkTXVsdDtcbiAgICB9XG5cbiAgICB0aGlzLmZyb3N0TG9jayA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5mcm9zdExvY2sgKyBmcm9zdERlbHRhICogZHQpKTtcbiAgICBpZiAodGhpcy5mcm9zdExvY2sgPj0gMTAwICYmICF0aGlzLmlzRnJvc3RMb2NrZWQpIHtcbiAgICAgIHRoaXMuaXNGcm9zdExvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnB1bXBMZXZlbCA9IDA7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdmcm9zdGxvY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnZnJvc3RMb2NrZWQnKTtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnZnJvc3RfbG9jaycpO1xuICAgIH1cblxuICAgIC8vIDYuIEFjdGl2ZSBIYXphcmRzIChvbmNlIHBsYXllciBoYXMgc3RhcnRlZCBwcmVzc3VyaXppbmcgcGFzdCB0dXRvcmlhbCBzdGVwIDEpXG4gICAgY29uc3QgaGF6YXJkc0VuYWJsZWQgPSB0aGlzLnR1dG9yaWFsU3RlcCA+PSAyICYmIHRoaXMuY2hhbWJlckZpbGwgPj0gMTg7XG4gICAgaWYgKGhhemFyZHNFbmFibGVkKSB7XG4gICAgICAvLyBDb2xkIEZsYXNoIHRpbWVyXG4gICAgICBpZiAodGhpcy5jb2xkRmxhc2hBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5jb2xkRmxhc2hUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuY29sZEZsYXNoVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuY29sZEZsYXNoQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5uZXh0Q29sZEZsYXNoSW4gPSB0aGlzLndvcmxkLmNvbGRGbGFzaEludGVydmFsU2VjO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm5leHRDb2xkRmxhc2hJbiAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMubmV4dENvbGRGbGFzaEluIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmNvbGRGbGFzaEFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5jb2xkRmxhc2hUaW1lciA9IDcuNTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjb2xkZmxhc2gnKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2NvbGRGbGFzaFN0YXJ0ZWQnKTtcbiAgICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2NvbGRfZmxhc2gnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJY2UgUXVha2UgRnJhY3R1cmUgU3Bhd25pbmdcbiAgICAgIGlmICh0aGlzLnByZXNzdXJlTXBhID49IHRoaXMud29ybGQudGFyZ2V0UHJlc3N1cmVNcGEgKiAwLjQyICYmIHRoaXMuZnJhY3R1cmVzLmxlbmd0aCA8IDIpIHtcbiAgICAgICAgdGhpcy5uZXh0UXVha2VJbiAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMubmV4dFF1YWtlSW4gPD0gMCkge1xuICAgICAgICAgIHRoaXMubmV4dFF1YWtlSW4gPSB0aGlzLndvcmxkLnF1YWtlSW50ZXJ2YWxTZWM7XG4gICAgICAgICAgY29uc3Qgc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0JyA9XG4gICAgICAgICAgICB0aGlzLmZyYWN0dXJlcy5sZW5ndGggPT09IDBcbiAgICAgICAgICAgICAgPyBNYXRoLnJhbmRvbSgpIDwgMC41XG4gICAgICAgICAgICAgICAgPyAnbGVmdCdcbiAgICAgICAgICAgICAgICA6ICdyaWdodCdcbiAgICAgICAgICAgICAgOiB0aGlzLmZyYWN0dXJlc1swXS5zaWRlID09PSAnbGVmdCdcbiAgICAgICAgICAgICAgICA/ICdyaWdodCdcbiAgICAgICAgICAgICAgICA6ICdsZWZ0JztcbiAgICAgICAgICBjb25zdCBmcmFjdHVyZTogRnJhY3R1cmUgPSB7XG4gICAgICAgICAgICBpZDogdGhpcy5uZXh0RnJhY3R1cmVJZCsrLFxuICAgICAgICAgICAgc2lkZSxcbiAgICAgICAgICAgIG5vcm1ZOiAwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuNDgsXG4gICAgICAgICAgICBzZXZlcml0eTogMC44ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICB9O1xuICAgICAgICAgIHRoaXMuZnJhY3R1cmVzLnB1c2goZnJhY3R1cmUpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NyYWNrJyk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdpY2VRdWFrZScsIGZyYWN0dXJlKTtcbiAgICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2ljZV9xdWFrZScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNy4gRnJhY3R1cmUgUHJlc3N1cmUgTGVha3NcbiAgICBpZiAodGhpcy5mcmFjdHVyZXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbGVha011bHQgPSB0aGlzLmhhc1RlY2goJ25hbm9mb2FtX3NlYWwnKSA/IDAuNSA6IDEuMDtcbiAgICAgIGxldCB0b3RhbExlYWsgPSAwO1xuICAgICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZnJhY3R1cmVzKSB7XG4gICAgICAgIGYuYWdlICs9IGR0O1xuICAgICAgICB0b3RhbExlYWsgKz0gMS42NSAqIGYuc2V2ZXJpdHkgKiBsZWFrTXVsdDtcbiAgICAgIH1cbiAgICAgIHRoaXMucHJlc3N1cmVNcGEgPSBNYXRoLm1heCgwLCB0aGlzLnByZXNzdXJlTXBhIC0gdG90YWxMZWFrICogZHQpO1xuICAgIH1cblxuICAgIC8vIENhcCBwcmVzc3VyZSBzbGlnaHRseSBhYm92ZSB0YXJnZXQgJiBhdXRvLWJsb3dvdXQgYXQgMTIyJSB0YXJnZXRcbiAgICBjb25zdCBtYXhDYXAgPSB0aGlzLndvcmxkLnRhcmdldFByZXNzdXJlTXBhICogMS4yMjtcbiAgICBpZiAodGhpcy5wcmVzc3VyZU1wYSA+PSBtYXhDYXApIHtcbiAgICAgIHRoaXMucHJlc3N1cmVNcGEgPSBtYXhDYXA7XG4gICAgICB0aGlzLnRyaWdnZXJFcnVwdGlvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHdvcmxkSWQ6IHRoaXMud29ybGRJZCxcbiAgICAgIHJlc2VhcmNoUG9pbnRzOiB0aGlzLnNhdmUucmVzZWFyY2hQb2ludHMsXG4gICAgICB0b3RhbEVydXB0aW9uczogdGhpcy5zYXZlLnRvdGFsRXJ1cHRpb25zLFxuICAgICAgcHJlc3N1cmVNcGE6IE1hdGgucm91bmQodGhpcy5wcmVzc3VyZU1wYSAqIDEwKSAvIDEwLFxuICAgICAgdGFyZ2V0UHJlc3N1cmVNcGE6IHRoaXMud29ybGQudGFyZ2V0UHJlc3N1cmVNcGEsXG4gICAgICBjaGFtYmVyRmlsbDogTWF0aC5yb3VuZCh0aGlzLmNoYW1iZXJGaWxsKSxcbiAgICAgIGZyb3N0TG9jazogTWF0aC5yb3VuZCh0aGlzLmZyb3N0TG9jayksXG4gICAgICBpc0Zyb3N0TG9ja2VkOiB0aGlzLmlzRnJvc3RMb2NrZWQsXG4gICAgICBwdW1wTGV2ZWw6IHRoaXMucHVtcExldmVsLFxuICAgICAgY29sZEZsYXNoQWN0aXZlOiB0aGlzLmNvbGRGbGFzaEFjdGl2ZSxcbiAgICAgIHRoZXJtYWxTaGllbGRBY3RpdmU6IHRoaXMudGhlcm1hbFNoaWVsZEFjdGl2ZSxcbiAgICAgIGFjdGl2ZUZyYWN0dXJlczogdGhpcy5mcmFjdHVyZXMubGVuZ3RoLFxuICAgICAgZXJ1cHRpbmc6IHRoaXMuZXJ1cHRpbmcsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgcGxheWVyOiB7IC4uLnRoaXMubWl4IH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBDT05DRVBUUywgVEVDSF9VUEdSQURFUywgVFVUT1JJQUxfU1RFUFMsIFdPUkxEUyB9IGZyb20gJy4uL2RhdGEnO1xuaW1wb3J0IHsgQ3J5b1NpbXVsYXRpb24gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IENvbmNlcHRJZCwgRXJ1cHRpb25TdW1tYXJ5LCBXb3JsZElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgTGFiVUkge1xuICBwcml2YXRlIHNpbTogQ3J5b1NpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuXG4gIHByaXZhdGUgd29ybGRUYWJzID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLndvcmxkLXRhYicpKTtcbiAgcHJpdmF0ZSBodWRHcmF2aXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ncmF2aXR5JykhO1xuICBwcml2YXRlIGh1ZFJwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ycCcpITtcbiAgcHJpdmF0ZSBodWRFcnVwdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVydXB0aW9ucycpITtcbiAgcHJpdmF0ZSBidG5UZWNoVHJlZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGVjaC10cmVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYWxlcnRTdGFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1zdGFjaycpITtcbiAgcHJpdmF0ZSB0dXRDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWNhcmQnKSE7XG4gIHByaXZhdGUgdHV0U3RlcExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWxhYmVsJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10ZXh0JykhO1xuICBwcml2YXRlIGJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzZWNNaXhlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWMtbWl4ZXInKSE7XG4gIHByaXZhdGUgbWl4U3RhdHVzQ2hpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXgtc3RhdHVzLWNoaXAnKSE7XG4gIHByaXZhdGUgc2xpZGVyV2F0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXdhdGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJBbW1vbmlhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hbW1vbmlhJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJTYWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1zYWx0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxXYXRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtd2F0ZXInKSE7XG4gIHByaXZhdGUgdmFsQW1tb25pYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYW1tb25pYScpITtcbiAgcHJpdmF0ZSB2YWxTYWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zYWx0JykhO1xuICBwcml2YXRlIHZhbEZyZWV6ZVB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1mcmVlemUtcHQnKSE7XG4gIHByaXZhdGUgdmFsQ3J1c3RUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1jcnVzdC10ZW1wJykhO1xuXG4gIHByaXZhdGUgY2hhbWJlclN0YXR1c0NoaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhbWJlci1zdGF0dXMtY2hpcCcpITtcbiAgcHJpdmF0ZSB2YWxQcmVzc3VyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcHJlc3N1cmUnKSE7XG4gIHByaXZhdGUgYmFyUHJlc3N1cmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXByZXNzdXJlJykhO1xuICBwcml2YXRlIHZhbEZyb3N0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1mcm9zdCcpITtcbiAgcHJpdmF0ZSBiYXJGcm9zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZnJvc3QnKSE7XG4gIHByaXZhdGUgcHVtcENvbnRyb2xzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1bXAtY29udHJvbHMnKSE7XG4gIHByaXZhdGUgcHVtcEJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucHVtcC1idG4nKSk7XG4gIHByaXZhdGUgYnRuU2hpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaGllbGQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzaGllbGRTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZWxkLXN1YicpITtcbiAgcHJpdmF0ZSBidG5FcnVwdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXJ1cHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlcnVwdFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcnVwdC1zdWInKSE7XG4gIHByaXZhdGUgYnRuRGVpY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRlaWNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRhZycpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdFJlYWxXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSBidG5Db25jZXB0Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRlY2hNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWNoLW1vZGFsJykhO1xuICBwcml2YXRlIHRlY2hScERpc3BsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVjaC1ycC1kaXNwbGF5JykhO1xuICBwcml2YXRlIHRlY2hMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlY2gtbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5UZWNoQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRlY2gtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnlDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN1bW1hcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIHN1bW1hcnlXb3JsZFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXdvcmxkLXRhZycpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRleHQnKSE7XG4gIHByaXZhdGUgc3VtSGVpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1oZWlnaHQnKSE7XG4gIHByaXZhdGUgc3VtRWZmaWNpZW5jeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tZWZmaWNpZW5jeScpITtcbiAgcHJpdmF0ZSBzdW1ScCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tcnAnKSE7XG4gIHByaXZhdGUgYnRuU3VtbWFyeVRlY2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1bW1hcnktdGVjaCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN1bW1hcnlDb250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VtbWFyeS1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogQ3J5b1NpbXVsYXRpb24sIGF1ZGlvOiBBdWRpb01hbmFnZXIpIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG5cbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIGVuYWJsZVN0YXJ0QnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ0xhdW5jaCBDcnlvdm9sY2FubyBMYWInO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVBdWRpb1VubG9ja2VkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gU3RhcnQgTGFiXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRMYWIoKTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgLy8gV29ybGQgVGFic1xuICAgIGZvciAoY29uc3QgdGFiIG9mIHRoaXMud29ybGRUYWJzKSB7XG4gICAgICB0YWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgICBjb25zdCB3aWQgPSB0YWIuZGF0YXNldC53b3JsZCBhcyBXb3JsZElkO1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RXb3JsZCh3aWQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU2xpZGVyc1xuICAgIHRoaXMuc2xpZGVyV2F0ZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgIHRoaXMuc2ltLnNldE1peENoYW5uZWwoJ3dhdGVyJywgTnVtYmVyKHRoaXMuc2xpZGVyV2F0ZXIudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckFtbW9uaWEuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgIHRoaXMuc2ltLnNldE1peENoYW5uZWwoJ2FtbW9uaWEnLCBOdW1iZXIodGhpcy5zbGlkZXJBbW1vbmlhLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5zbGlkZXJTYWx0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLnNpbS5zZXRNaXhDaGFubmVsKCdzYWx0JywgTnVtYmVyKHRoaXMuc2xpZGVyU2FsdC52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgLy8gUHVtcCBidXR0b25zXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5wdW1wQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgICAgdGhpcy5zaW0uc2V0UHVtcExldmVsKE51bWJlcihidG4uZGF0YXNldC5wdW1wIHx8IDApKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNoaWVsZCwgRXJ1cHQsIERlLUljZVxuICAgIHRoaXMuYnRuU2hpZWxkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVUaGVybWFsU2hpZWxkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkVydXB0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLnNpbS50cmlnZ2VyRXJ1cHRpb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRGVpY2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICAgIHRoaXMuc2ltLmZsdXNoRnJvc3RMb2NrKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCBTa2lwXG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2tpcFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBBdWRpbyBNdXRlXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYOiBPZmYnIDogJ1NGWDogT24nO1xuICAgIH0pO1xuXG4gICAgLy8gTW9kYWxzXG4gICAgdGhpcy5idG5UZWNoVHJlZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgICAgdGhpcy5vcGVuVGVjaE1vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5UZWNoQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgICB0aGlzLmNsb3NlQWxsTW9kYWxzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnN1cmVBdWRpb1VubG9ja2VkKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgICB0aGlzLnNpbS5tb2RhbE9wZW4gPSB0cnVlO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWknKTtcbiAgICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29uY2VwdENsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aScpO1xuICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdW1tYXJ5VGVjaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWknKTtcbiAgICAgIHRoaXMuc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vcGVuVGVjaE1vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5TdW1tYXJ5Q29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpJyk7XG4gICAgICB0aGlzLmNsb3NlQWxsTW9kYWxzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBTaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnICYmICF0aGlzLnNpbS5tb2RhbE9wZW4pIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBpZiAodGhpcy5zaW0uY2FuRXJ1cHQoKSkge1xuICAgICAgICAgIHRoaXMuc2ltLnRyaWdnZXJFcnVwdGlvbigpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2ltLnNldFB1bXBMZXZlbCh0aGlzLnNpbS5wdW1wTGV2ZWwgPT09IDAgPyAyIDogMCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoKGUua2V5ID09PSAncycgfHwgZS5rZXkgPT09ICdTJykgJiYgIXRoaXMuc2ltLm1vZGFsT3Blbikge1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVUaGVybWFsU2hpZWxkKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTaW11bGF0aW9uIEV2ZW50c1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoKSA9PiB0aGlzLnJlbmRlcigpKTtcbiAgICB0aGlzLnNpbS5vbignY29uY2VwdFRyaWdnZXJlZCcsIChpZCkgPT4gdGhpcy5zaG93Q29uY2VwdE1vZGFsKGlkKSk7XG4gICAgdGhpcy5zaW0ub24oJ2VydXB0aW9uQ29tcGxldGUnLCAoc3VtbWFyeSkgPT4gdGhpcy5zaG93U3VtbWFyeU1vZGFsKHN1bW1hcnkpKTtcbiAgICB0aGlzLnNpbS5vbignc2Z4JywgKG5hbWUpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChuYW1lLCB7IHZvbHVtZTogbmFtZSA9PT0gJ2VydXB0aW9uJyA/IDAuODUgOiAwLjY1IH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUFsbE1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRlY2hNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0ubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRNb2RhbChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSBDT05DRVBUU1tpZF07XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdFRhZy50ZXh0Q29udGVudCA9IGVudHJ5LnRhZztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGVudHJ5LnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBlbnRyeS5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZC50ZXh0Q29udGVudCA9IGBSZWFsLVdvcmxkIFNjaWVuY2U6ICR7ZW50cnkucmVhbFdvcmxkfWA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dTdW1tYXJ5TW9kYWwoc3VtbWFyeTogRXJ1cHRpb25TdW1tYXJ5KTogdm9pZCB7XG4gICAgdGhpcy5zdW1tYXJ5V29ybGRUYWcudGV4dENvbnRlbnQgPSBzdW1tYXJ5LnZvbGNhbm9OYW1lO1xuICAgIHRoaXMuc3VtbWFyeVRleHQudGV4dENvbnRlbnQgPSBzdW1tYXJ5Lm5vdGU7XG4gICAgdGhpcy5zdW1IZWlnaHQudGV4dENvbnRlbnQgPSBgJHtzdW1tYXJ5LnBsdW1lSGVpZ2h0S219IGttYDtcbiAgICB0aGlzLnN1bUVmZmljaWVuY3kudGV4dENvbnRlbnQgPSBgJHtzdW1tYXJ5Lm1peEVmZmljaWVuY3lQY3R9JWA7XG4gICAgdGhpcy5zdW1ScC50ZXh0Q29udGVudCA9IGArJHtzdW1tYXJ5LnJwRWFybmVkfSBSUGA7XG4gICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5UZWNoTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlclRlY2hMaXN0KCk7XG4gICAgdGhpcy50ZWNoTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRlY2hMaXN0KCk6IHZvaWQge1xuICAgIHRoaXMudGVjaFJwRGlzcGxheS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5zYXZlLnJlc2VhcmNoUG9pbnRzKTtcbiAgICB0aGlzLnRlY2hMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCB0ZWNoIG9mIFRFQ0hfVVBHUkFERVMpIHtcbiAgICAgIGNvbnN0IG93bmVkID0gdGhpcy5zaW0uaGFzVGVjaCh0ZWNoLmlkKTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHRoaXMuc2ltLnNhdmUucmVzZWFyY2hQb2ludHMgPj0gdGVjaC5jb3N0UnA7XG5cbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9IGB0ZWNoLWl0ZW0ke293bmVkID8gJyBvd25lZCcgOiAnJ31gO1xuXG4gICAgICBjb25zdCBpbmZvID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpbmZvLmNsYXNzTmFtZSA9ICd0ZWNoLWluZm8nO1xuICAgICAgaW5mby5pbm5lckhUTUwgPSBgPGg0PiR7dGVjaC5uYW1lfSA8c3BhbiBzdHlsZT1cImNvbG9yOiNhNWYzZmM7Zm9udC1zaXplOjEycHg7XCI+KCR7dGVjaC5zaG9ydEJvbnVzfSk8L3NwYW4+PC9oND48cD4ke3RlY2guZGVzY3JpcHRpb259PC9wPmA7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgaWYgKG93bmVkKSB7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLXNlY29uZGFyeSc7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdJbnN0YWxsZWQnO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgICAgIGJ0bi5zdHlsZS5taW5IZWlnaHQgPSAnMzhweCc7XG4gICAgICAgIGJ0bi5zdHlsZS5wYWRkaW5nID0gJzZweCAxMnB4JztcbiAgICAgICAgYnRuLnN0eWxlLmZvbnRTaXplID0gJzEzcHgnO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBgJHt0ZWNoLmNvc3RScH0gUlBgO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2ltLnVubG9ja1RlY2godGVjaC5pZCkpIHtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyVGVjaExpc3QoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByb3cuYXBwZW5kQ2hpbGQoaW5mbyk7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudGVjaExpc3QuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBPYmplY3QudmFsdWVzKENPTkNFUFRTKSkge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGA8aDQ+JHtlbnRyeS50aXRsZX08L2g0PjxwPiR7ZW50cnkuYm9keX08L3A+PHAgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDtjb2xvcjojYTVmM2ZjO2ZvbnQtc2l6ZToxMnB4O1wiPjxzdHJvbmc+UmVhbCBXb3JsZDo8L3N0cm9uZz4gJHtlbnRyeS5yZWFsV29ybGR9PC9wPmA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHNpbSA9IHRoaXMuc2ltO1xuICAgIGNvbnN0IHdvcmxkID0gV09STERTW3NpbS53b3JsZElkXTtcblxuICAgIC8vIFN5bmMgdGl0bGUgb3ZlcmxheSB2aXNpYmlsaXR5IHdoZW4gc3RhcnRlZCBwcm9ncmFtbWF0aWNhbGx5IHZpYSB3aW5kb3cuZ2FtZS5zdGFydExhYigpXG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBUb3AgSFVEXG4gICAgZm9yIChjb25zdCB0YWIgb2YgdGhpcy53b3JsZFRhYnMpIHtcbiAgICAgIHRhYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0YWIuZGF0YXNldC53b3JsZCA9PT0gc2ltLndvcmxkSWQpO1xuICAgIH1cbiAgICB0aGlzLmh1ZEdyYXZpdHkudGV4dENvbnRlbnQgPSBgJHt3b3JsZC5ncmF2aXR5TXMyLnRvRml4ZWQoMil9IG0vc1x1MDBCMmA7XG4gICAgdGhpcy5odWRScC50ZXh0Q29udGVudCA9IFN0cmluZyhzaW0uc2F2ZS5yZXNlYXJjaFBvaW50cyk7XG4gICAgdGhpcy5odWRFcnVwdGlvbnMudGV4dENvbnRlbnQgPSBTdHJpbmcoc2ltLnNhdmUudG90YWxFcnVwdGlvbnMpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NGWDogT2ZmJyA6ICdTRlg6IE9uJztcblxuICAgIC8vIFNsaWRlcnMgJiBNaXhlciBTdGF0dXNcbiAgICB0aGlzLnNsaWRlcldhdGVyLnZhbHVlID0gU3RyaW5nKHNpbS5taXgud2F0ZXIpO1xuICAgIHRoaXMuc2xpZGVyQW1tb25pYS52YWx1ZSA9IFN0cmluZyhzaW0ubWl4LmFtbW9uaWEpO1xuICAgIHRoaXMuc2xpZGVyU2FsdC52YWx1ZSA9IFN0cmluZyhzaW0ubWl4LnNhbHQpO1xuICAgIHRoaXMudmFsV2F0ZXIudGV4dENvbnRlbnQgPSBgJHtzaW0ubWl4LndhdGVyfSVgO1xuICAgIHRoaXMudmFsQW1tb25pYS50ZXh0Q29udGVudCA9IGAke3NpbS5taXguYW1tb25pYX0lYDtcbiAgICB0aGlzLnZhbFNhbHQudGV4dENvbnRlbnQgPSBgJHtzaW0ubWl4LnNhbHR9JWA7XG4gICAgdGhpcy52YWxGcmVlemVQdC50ZXh0Q29udGVudCA9IGAke3NpbS5nZXRGcmVlemluZ1BvaW50QygpfVx1MDBCMENgO1xuICAgIHRoaXMudmFsQ3J1c3RUZW1wLnRleHRDb250ZW50ID0gYCR7c2ltLmdldEVmZmVjdGl2ZUNydXN0VGVtcEMoKX1cdTAwQjBDYDtcblxuICAgIGNvbnN0IG1peFN0YXR1cyA9IHNpbS5nZXRNaXhTdGF0dXMoKTtcbiAgICBpZiAobWl4U3RhdHVzID09PSAnb3B0aW1hbCcpIHtcbiAgICAgIHRoaXMubWl4U3RhdHVzQ2hpcC5jbGFzc05hbWUgPSAnc3RhdHVzLWNoaXAgY2hpcC1vayc7XG4gICAgICB0aGlzLm1peFN0YXR1c0NoaXAudGV4dENvbnRlbnQgPSAnT3B0aW1hbCBTbHVzaCc7XG4gICAgfSBlbHNlIGlmIChtaXhTdGF0dXMgPT09ICd0b29fZmx1aWQnKSB7XG4gICAgICB0aGlzLm1peFN0YXR1c0NoaXAuY2xhc3NOYW1lID0gJ3N0YXR1cy1jaGlwIGNoaXAtd2Fybic7XG4gICAgICB0aGlzLm1peFN0YXR1c0NoaXAudGV4dENvbnRlbnQgPSAnVG9vIEZsdWlkJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5taXhTdGF0dXNDaGlwLmNsYXNzTmFtZSA9ICdzdGF0dXMtY2hpcCBjaGlwLWRhbmdlcic7XG4gICAgICB0aGlzLm1peFN0YXR1c0NoaXAudGV4dENvbnRlbnQgPSAnRnJvc3QtTG9jayBSaXNrJztcbiAgICB9XG5cbiAgICAvLyBQcmVzc3VyZSAmIEZyb3N0LUxvY2sgTWV0ZXJzXG4gICAgY29uc3QgcFBjdCA9IE1hdGgubWluKDEwMCwgKHNpbS5wcmVzc3VyZU1wYSAvIHdvcmxkLnRhcmdldFByZXNzdXJlTXBhKSAqIDEwMCk7XG4gICAgdGhpcy52YWxQcmVzc3VyZS50ZXh0Q29udGVudCA9IGAke3NpbS5wcmVzc3VyZU1wYS50b0ZpeGVkKDEpfSAvICR7d29ybGQudGFyZ2V0UHJlc3N1cmVNcGEudG9GaXhlZCgxKX0gTVBhYDtcbiAgICB0aGlzLmJhclByZXNzdXJlLnN0eWxlLndpZHRoID0gYCR7cFBjdH0lYDtcblxuICAgIHRoaXMudmFsRnJvc3QudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNpbS5mcm9zdExvY2spfSVgO1xuICAgIHRoaXMuYmFyRnJvc3Quc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIHNpbS5mcm9zdExvY2spfSVgO1xuXG4gICAgaWYgKHNpbS5lcnVwdGluZykge1xuICAgICAgdGhpcy5jaGFtYmVyU3RhdHVzQ2hpcC5jbGFzc05hbWUgPSAnc3RhdHVzLWNoaXAgY2hpcC1vayc7XG4gICAgICB0aGlzLmNoYW1iZXJTdGF0dXNDaGlwLnRleHRDb250ZW50ID0gJ0VydXB0aW5nISc7XG4gICAgfSBlbHNlIGlmIChzaW0uaXNGcm9zdExvY2tlZCkge1xuICAgICAgdGhpcy5jaGFtYmVyU3RhdHVzQ2hpcC5jbGFzc05hbWUgPSAnc3RhdHVzLWNoaXAgY2hpcC1kYW5nZXInO1xuICAgICAgdGhpcy5jaGFtYmVyU3RhdHVzQ2hpcC50ZXh0Q29udGVudCA9ICdGcm9zdC1Mb2NrZWQhJztcbiAgICB9IGVsc2UgaWYgKHNpbS5jYW5FcnVwdCgpKSB7XG4gICAgICB0aGlzLmNoYW1iZXJTdGF0dXNDaGlwLmNsYXNzTmFtZSA9ICdzdGF0dXMtY2hpcCBjaGlwLW9rJztcbiAgICAgIHRoaXMuY2hhbWJlclN0YXR1c0NoaXAudGV4dENvbnRlbnQgPSAnUmVhZHkgdG8gRXJ1cHQnO1xuICAgIH0gZWxzZSBpZiAoc2ltLnB1bXBMZXZlbCA+IDApIHtcbiAgICAgIHRoaXMuY2hhbWJlclN0YXR1c0NoaXAuY2xhc3NOYW1lID0gJ3N0YXR1cy1jaGlwIGNoaXAtb2snO1xuICAgICAgdGhpcy5jaGFtYmVyU3RhdHVzQ2hpcC50ZXh0Q29udGVudCA9ICdQcmVzc3VyaXppbmcnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoYW1iZXJTdGF0dXNDaGlwLmNsYXNzTmFtZSA9ICdzdGF0dXMtY2hpcCBjaGlwLXdhcm4nO1xuICAgICAgdGhpcy5jaGFtYmVyU3RhdHVzQ2hpcC50ZXh0Q29udGVudCA9ICdTdGFuZGJ5JztcbiAgICB9XG5cbiAgICAvLyBQdW1wIEJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnB1bXBCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTnVtYmVyKGJ0bi5kYXRhc2V0LnB1bXApID09PSBzaW0ucHVtcExldmVsKTtcbiAgICB9XG5cbiAgICAvLyBTaGllbGQgQnV0dG9uXG4gICAgdGhpcy5idG5TaGllbGQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLXNoaWVsZCcsIHNpbS50aGVybWFsU2hpZWxkQWN0aXZlKTtcbiAgICB0aGlzLnNoaWVsZFN1Yi50ZXh0Q29udGVudCA9IHNpbS50aGVybWFsU2hpZWxkQWN0aXZlXG4gICAgICA/IGBBY3RpdmUgKCR7TWF0aC5yb3VuZChzaW0udGhlcm1hbFNoaWVsZEVuZXJneSl9JSlgXG4gICAgICA6IGBSZWFkeSAoJHtNYXRoLnJvdW5kKHNpbS50aGVybWFsU2hpZWxkRW5lcmd5KX0lKWA7XG5cbiAgICAvLyBFcnVwdCBCdXR0b25cbiAgICBjb25zdCByZWFkeSA9IHNpbS5jYW5FcnVwdCgpO1xuICAgIHRoaXMuYnRuRXJ1cHQuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCByZWFkeSk7XG4gICAgdGhpcy5lcnVwdFN1Yi50ZXh0Q29udGVudCA9IHNpbS5lcnVwdGluZ1xuICAgICAgPyAnUGx1bWUgQWN0aXZlISdcbiAgICAgIDogcmVhZHlcbiAgICAgICAgPyAnTEFVTkNIIFBMVU1FISdcbiAgICAgICAgOiBgJHtNYXRoLnJvdW5kKHBQY3QpfSUgUHJlc3N1cmVgO1xuXG4gICAgLy8gRGUtSWNlIEJ1dHRvblxuICAgIHRoaXMuYnRuRGVpY2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNpbS5pc0Zyb3N0TG9ja2VkKTtcblxuICAgIC8vIEhhemFyZCBBbGVydCBCYW5uZXJzXG4gICAgY29uc3QgYWxlcnRzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGlmIChzaW0uY29sZEZsYXNoQWN0aXZlKSB7XG4gICAgICBhbGVydHMucHVzaChcbiAgICAgICAgYDxkaXYgY2xhc3M9XCJhbGVydC1iYW5uZXIgYWxlcnQtY29sZFwiPlx1Mjc0NFx1RkUwRiBDT0xEIEZMQVNIISAke1xuICAgICAgICAgIHNpbS50aGVybWFsU2hpZWxkQWN0aXZlID8gJ1RoZXJtYWwgU2hpZWxkIEhvbGRpbmchJyA6ICdBY3RpdmF0ZSBUaGVybWFsIFNoaWVsZCEnXG4gICAgICAgIH08L2Rpdj5gXG4gICAgICApO1xuICAgIH1cbiAgICBpZiAoc2ltLmZyYWN0dXJlcy5sZW5ndGggPiAwKSB7XG4gICAgICBhbGVydHMucHVzaChcbiAgICAgICAgYDxkaXYgY2xhc3M9XCJhbGVydC1iYW5uZXIgYWxlcnQtcXVha2VcIj5cdTI2QTEgSUNFIFFVQUtFISBUYXAgZ2xvd2luZyBjcmFjayR7XG4gICAgICAgICAgc2ltLmZyYWN0dXJlcy5sZW5ndGggPiAxID8gJ3MnIDogJydcbiAgICAgICAgfSBvbiB0aGUgdm9sY2FubyB3YWxsIHRvIHNlYWwhPC9kaXY+YFxuICAgICAgKTtcbiAgICB9XG4gICAgaWYgKHNpbS5pc0Zyb3N0TG9ja2VkKSB7XG4gICAgICBhbGVydHMucHVzaChcbiAgICAgICAgYDxkaXYgY2xhc3M9XCJhbGVydC1iYW5uZXIgYWxlcnQtZnJvc3Rsb2NrXCI+XHVEODNFXHVERENBIEZST1NULUxPQ0shIEluY3JlYXNlIEFtbW9uaWEvU2FsdCBhbmQgcHJlc3MgRmx1c2ggJmFtcDsgVGhhdy48L2Rpdj5gXG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLmFsZXJ0U3RhY2suaW5uZXJIVE1MID0gYWxlcnRzLmpvaW4oJycpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgQ2FyZCAmIEhpZ2hsaWdodHNcbiAgICB0aGlzLnNlY01peGVyLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dC1oaWdobGlnaHQnKTtcbiAgICB0aGlzLnB1bXBDb250cm9scy5jbGFzc0xpc3QucmVtb3ZlKCd0dXQtaGlnaGxpZ2h0Jyk7XG4gICAgdGhpcy5idG5FcnVwdC5jbGFzc0xpc3QucmVtb3ZlKCd0dXQtaGlnaGxpZ2h0Jyk7XG5cbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHNpbS50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzaW0udHV0b3JpYWxTdGVwXTtcbiAgICAgIHRoaXMudHV0Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudHV0U3RlcExhYmVsLnRleHRDb250ZW50ID0gYFN0ZXAgJHtzaW0udHV0b3JpYWxTdGVwICsgMX0gb2YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgICAgdGhpcy50dXRUZXh0LnRleHRDb250ZW50ID0gc3RlcC50ZXh0O1xuICAgICAgY29uc3QgdGFyZ2V0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChzdGVwLmhpZ2hsaWdodElkKTtcbiAgICAgIGlmICh0YXJnZXRFbCkgdGFyZ2V0RWwuY2xhc3NMaXN0LmFkZCgndHV0LWhpZ2hsaWdodCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FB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
