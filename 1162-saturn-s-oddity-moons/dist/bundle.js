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

  // ../tmp/pf-build-phaser-shim-jJXAkp/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jJXAkp/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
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
  var MuseumAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "saturn_oddity_moons_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/museum_cosmic_bgm.mp3",
          pickup: "assets/audio/sfx_pickup.wav",
          correct: "assets/audio/sfx_correct.wav",
          rewind: "assets/audio/sfx_rewind.wav",
          levelup: "assets/audio/sfx_levelup.wav",
          scan: "assets/audio/sfx_scan.wav",
          click: "assets/audio/sfx_click.wav",
          tick: "assets/audio/sfx_conveyor_tick.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    playPickup() {
      this.audio.playSfx("pickup", { volume: 0.65, jitter: 0.08 });
    }
    playCorrect(streak) {
      const rate = Math.min(1.28, 0.96 + streak * 0.04);
      this.audio.playSfx("correct", { volume: 0.72, rate });
    }
    playRewind() {
      this.audio.playSfx("rewind", { volume: 0.65 });
    }
    playLevelUp() {
      this.audio.playSfx("levelup", { volume: 0.8 });
    }
    playScan() {
      this.audio.playSfx("scan", { volume: 0.6 });
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.05 });
    }
    playTick() {
      this.audio.playSfx("tick", { volume: 0.28, minGapMs: 300 });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/GalleryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/scienceData.ts
  var BINS = [
    {
      id: "dust_ice",
      moonId: "iapetus",
      title: "Dust & Ice Migration",
      shortTitle: "Dust & Ice",
      subtitle: "Phoebe Dust + Walnut Ridge",
      shortcutKey: "1",
      colorHex: "#f5c869",
      colorNum: 16107625,
      darkBgNum: 2498877,
      iconSymbol: "\u25D0"
    },
    {
      id: "impact_ocean",
      moonId: "mimas",
      title: "Giant Impact + Ocean",
      shortTitle: "Impact + Ocean",
      subtitle: "Herschel Crater + Tidal Sea",
      shortcutKey: "2",
      colorHex: "#58d5ff",
      colorNum: 5821951,
      darkBgNum: 1256264,
      iconSymbol: "\u25CE"
    },
    {
      id: "chaotic_tumble",
      moonId: "hyperion",
      title: "Chaotic Spin Tumble",
      shortTitle: "Chaotic Tumble",
      subtitle: "Sponge Pores + Titan Tugs",
      shortcutKey: "3",
      colorHex: "#ff8f5e",
      colorNum: 16748382,
      darkBgNum: 3678252,
      iconSymbol: "\u274B"
    }
  ];
  var MOON_PROFILES = {
    iapetus: {
      id: "iapetus",
      name: "Iapetus",
      nickname: "The Two-Tone Walnut Moon",
      spriteKey: "moon_iapetus",
      correctBin: "dust_ice",
      accentHex: "#f5c869",
      accentNum: 16107625,
      summary: "One half of Iapetus is dark like charcoal and the other half is bright like fresh snow\u2014with a 20-km-tall mountain ridge running right around its equator!",
      realScience: "As Iapetus orbits Saturn, its front side sweeps up dark dust from a distant ring made by another moon called Phoebe. Dark rock absorbs more sunlight, warming up so its water ice turns to vapor and refreezes on the cold bright side!",
      vocabTerm: "Thermal Ice Migration",
      vocabDefinition: "When sunlight warms a dark dusty surface enough for frozen ice to turn into gas and move over to a colder, brighter side where it freezes solid again.",
      rewindHint: "Look at the two-tone black-and-white halves and giant walnut ridge! That is Iapetus\u2014sort it into Dust & Ice Migration."
    },
    mimas: {
      id: "mimas",
      name: "Mimas",
      nickname: "The Giant-Crater Ocean Moon",
      spriteKey: "moon_mimas",
      correctBin: "impact_ocean",
      accentHex: "#58d5ff",
      accentNum: 5821951,
      summary: "Mimas is famous for Herschel, a massive bowl-shaped crater stretching a third of the way across the moon\u2014and astronomers discovered a young ocean hiding beneath its icy shell!",
      realScience: "A colossal ancient impact carved Herschel Crater without shattering Mimas. Meanwhile, Saturn\u2019s gravity stretches and squeezes Mimas along its slightly oval orbit, warming a hidden liquid ocean 20\u201330 km below the frozen crust.",
      vocabTerm: "Subsurface Ocean",
      vocabDefinition: "A hidden layer of liquid water trapped underneath a moon\u2019s thick frozen ice shell, kept warm by gentle gravitational squeezing (tidal heating).",
      rewindHint: "Spot that giant bowl-shaped Herschel crater and frosty blue cracks? That is Mimas\u2014sort it into Giant Impact + Ocean."
    },
    hyperion: {
      id: "hyperion",
      name: "Hyperion",
      nickname: "The Tumbling Cosmic Sponge",
      spriteKey: "moon_hyperion",
      correctBin: "chaotic_tumble",
      accentHex: "#ff8f5e",
      accentNum: 16748382,
      summary: "Shaped like a lumpy potato full of deep honeycomb pits, Hyperion is over 40% empty space inside\u2014and it tumbles unpredictably through space!",
      realScience: "Because Hyperion is lumpy instead of round and orbits in a 4:3 rhythm near Saturn\u2019s giant moon Titan, Titan\u2019s gravity tugs it differently on every pass. No one can predict which way Hyperion will spin next week!",
      vocabTerm: "Spin-Orbit Resonance",
      vocabDefinition: "A repeating gravitational tug-of-war between neighboring moons. On a lumpy moon like Hyperion, those tugs trigger chaotic, unpredictable tumbling.",
      rewindHint: "See the lumpy golden-tan sponge covered in deep honeycomb craters? That is Hyperion\u2014sort it into Chaotic Spin Tumble."
    }
  };
  var SPECIMEN_CLUES = [
    // Iapetus clues
    {
      id: "iapetus_yin_yang",
      moonId: "iapetus",
      correctBin: "dust_ice",
      shortLabel: "Two-Tone Coat",
      observation: "Half pitch-black dust, half snow-white ice!",
      spectroReadout: "SPEC: Phoebe Carbon Dust",
      tidalReadout: "ORBIT: Slow 79-Day Lock",
      thermalReadout: "HEAT: Dark Side Ice Vapor"
    },
    {
      id: "iapetus_ridge",
      moonId: "iapetus",
      correctBin: "dust_ice",
      shortLabel: "20-km Ridge",
      observation: "Giant mountain wall hugs its equator like a walnut.",
      spectroReadout: "SPEC: Dark Dust + Pure Ice",
      tidalReadout: "ORBIT: Equatorial Belt",
      thermalReadout: "HEAT: Sun-Baked Leading Half"
    },
    {
      id: "iapetus_ice_jump",
      moonId: "iapetus",
      correctBin: "dust_ice",
      shortLabel: "Migrating Frost",
      observation: "Ice evaporates off warm dark soil to refreeze on cold ice.",
      spectroReadout: "SPEC: Bright H2O Frost",
      tidalReadout: "ORBIT: Sweeps Dust Ring",
      thermalReadout: "HEAT: Thermal Ice Migration"
    },
    // Mimas clues
    {
      id: "mimas_herschel",
      moonId: "mimas",
      correctBin: "impact_ocean",
      shortLabel: "Herschel Crater",
      observation: "One giant 130-km impact bowl dominates its face!",
      spectroReadout: "SPEC: Clean Water-Ice Shell",
      tidalReadout: "ORBIT: Giant Impact Scar",
      thermalReadout: "HEAT: Warm Deep Interior"
    },
    {
      id: "mimas_wobble",
      moonId: "mimas",
      correctBin: "impact_ocean",
      shortLabel: "Ocean Wobble",
      observation: "Subtle rocking wobble proves liquid water sloshes inside.",
      spectroReadout: "SPEC: Frozen Crust + H2O",
      tidalReadout: "ORBIT: Liquid Core Libration",
      thermalReadout: "HEAT: Tidal Squeeze Warmth"
    },
    {
      id: "mimas_young_sea",
      moonId: "mimas",
      correctBin: "impact_ocean",
      shortLabel: "Hidden Sea",
      observation: "Young global ocean formed under 25 km of solid ice.",
      spectroReadout: "SPEC: Crystalline Ice Crust",
      tidalReadout: "ORBIT: Oval Tidal Stretch",
      thermalReadout: "HEAT: Subsurface Ocean Melt"
    },
    // Hyperion clues
    {
      id: "hyperion_sponge",
      moonId: "hyperion",
      correctBin: "chaotic_tumble",
      shortLabel: "Cosmic Sponge",
      observation: "Over 40% empty pore space inside this icy potato!",
      spectroReadout: "SPEC: Porous Ice + Tar Pits",
      tidalReadout: "ORBIT: Titan 4:3 Tug",
      thermalReadout: "HEAT: Cold Fluffy Sponge"
    },
    {
      id: "hyperion_tumble",
      moonId: "hyperion",
      correctBin: "chaotic_tumble",
      shortLabel: "Wild Tumble",
      observation: "Spin axis flips unpredictably every single orbit.",
      spectroReadout: "SPEC: Dusty Honeycomb",
      tidalReadout: "ORBIT: Chaotic Spin-Orbit",
      thermalReadout: "HEAT: Uneven Sun Flips"
    },
    {
      id: "hyperion_pits",
      moonId: "hyperion",
      correctBin: "chaotic_tumble",
      shortLabel: "Deep Honeycomb",
      observation: "Meteorites punch deep holes instead of blasting rock out.",
      spectroReadout: "SPEC: Low-Density Rubble",
      tidalReadout: "ORBIT: Lumpy Gravity Pull",
      thermalReadout: "HEAT: Shadowed Crater Pits"
    }
  ];
  var DETECTIVE_TOOLS = [
    {
      id: "spectroscopy",
      name: "Spectroscopy Scanner",
      shortName: "Spectro Scanner",
      unlockSorts: 3,
      icon: "\u{1F52C}",
      realWorldSummary: "Real spacecraft like Cassini split reflected starlight into a rainbow barcode to tell dark carbon dust apart from pure frozen water ice\u2014without ever touching the moon!",
      inGameEffect: "Incoming specimens now display a live SPEC chemical readout tag.",
      vocabTerm: "Spectroscopy",
      vocabDefinition: "Reading the colors of light bounced off a planet or moon to discover what materials and chemicals it is made of."
    },
    {
      id: "tidal_sensor",
      name: "Gravity & Tidal Sensor",
      shortName: "Tidal Sensor",
      unlockSorts: 6,
      icon: "\u{1F6F0}\uFE0F",
      realWorldSummary: "Planetary scientists track tiny radio shifts from orbiting probes to measure how strongly Saturn and giant Titan pull, stretch, or wobble each moon.",
      inGameEffect: "Incoming specimens now display live ORBIT & gravity motion clues.",
      vocabTerm: "Tidal Heating",
      vocabDefinition: "Warmth generated inside a moon when a giant planet\u2019s gravity gently stretches and flexes it along an oval orbit."
    },
    {
      id: "thermal_imager",
      name: "Thermal Infrared Imager",
      shortName: "Thermal Imager",
      unlockSorts: 9,
      icon: "\u{1F321}\uFE0F",
      realWorldSummary: "Infrared cameras map hot and cold spots across icy worlds\u2014revealing sun-baked dark dust on Iapetus and warm subsurface oceans on Mimas.",
      inGameEffect: "Specimens now glow with a color-coded diagnostic halo matching their physical cause!",
      vocabTerm: "Infrared Imaging",
      vocabDefinition: "A special camera that sees heat glow instead of visible light, helping astronomers measure temperatures in deep space."
    }
  ];
  var GLOSSARY = [
    {
      term: "Thermal Ice Migration",
      plainDefinition: "Sunlight heats dark dusty ground so frozen ice turns to gas, drifts to the colder side, and refreezes\u2014making Iapetus look half black and half white.",
      moonTag: "Iapetus"
    },
    {
      term: "Phoebe Dust Ring",
      plainDefinition: "A gigantic, faint dark dust ring around Saturn kicked up by impacts on outer moon Phoebe. Iapetus plows right through it like bugs on a windshield!",
      moonTag: "Iapetus"
    },
    {
      term: "Equatorial Ridge",
      plainDefinition: "A dramatic 20-kilometer-tall mountain range circling Iapetus\u2019s middle, giving it the silhouette of a giant cosmic walnut.",
      moonTag: "Iapetus"
    },
    {
      term: "Subsurface Ocean",
      plainDefinition: "A hidden sea of liquid water underneath a thick frozen ice shell\u2014found inside Mimas thanks to subtle orbital wobbles.",
      moonTag: "Mimas"
    },
    {
      term: "Tidal Heating",
      plainDefinition: "Internal warmth created when Saturn\u2019s strong gravity stretches and squeezes a moon along a slightly oval orbit.",
      moonTag: "Mimas"
    },
    {
      term: "Spin-Orbit Resonance",
      plainDefinition: "A rhythmic gravitational tug from a neighbor moon (like giant Titan) that sends lumpy Hyperion into an unpredictable chaotic tumble.",
      moonTag: "Hyperion"
    },
    {
      term: "Porosity (Sponge Density)",
      plainDefinition: "How much empty space sits inside a body. Hyperion is over 40% empty pockets, so impacts punch deep honeycomb craters instead of throwing debris far.",
      moonTag: "Hyperion"
    },
    {
      term: "Spectroscopy",
      plainDefinition: "Analyzing the rainbow light reflected by a moon so scientists can identify ice, rock, and dust from millions of kilometers away.",
      moonTag: "Detective Tool"
    }
  ];
  var DETECTIVE_RANKS = [
    { title: "Junior Stargazer", minScore: 0 },
    { title: "Ring Sleuth", minScore: 400 },
    { title: "Moon Detective", minScore: 1e3 },
    { title: "Cassini Curator", minScore: 2e3 },
    { title: "Master Oddities Curator", minScore: 3400 }
  ];
  function getRankForScore(score) {
    let current = DETECTIVE_RANKS[0];
    for (const r of DETECTIVE_RANKS) {
      if (score >= r.minScore) current = r;
    }
    return current;
  }

  // src/scenes/GalleryScene.ts
  var GalleryScene = class extends import_phaser.default.Scene {
    hooks;
    // Visual layers
    bgImage;
    saturnBadge;
    stars = [];
    beltGraphics;
    beltChevronGraphics;
    beltIntakeText;
    beltLoopText;
    guideArrowGraphics;
    bins = [];
    specimens = [];
    selectedSpecimenId = null;
    nextSpecimenId = 1;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    beltLeftX = 120;
    beltRightX = 1160;
    beltY = 300;
    beltHeight = 116;
    specimenScale = 0.23;
    isPortrait = false;
    isCoarsePointer = false;
    // Simulation state
    screen = "title";
    paused = false;
    modalPaused = false;
    score = 0;
    highScore = 0;
    streak = 0;
    bestStreak = 0;
    sortedCount = 0;
    shiftGoal = 15;
    endlessMode = false;
    tutorialStep = 1;
    // 1 = Iapetus, 2 = Mimas, 3 = Hyperion, 0 = complete
    unlockedTools = [];
    discoveredMoons = /* @__PURE__ */ new Set();
    beltScrollOffset = 0;
    spawnTimer = 0;
    simTime = 0;
    lastMoonSpawned = null;
    activeDragSpecimen = null;
    resizeHandler;
    keyHandler;
    constructor(hooks) {
      super({ key: "GalleryScene" });
      this.hooks = hooks;
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.modalPaused = false;
      this.score = 0;
      this.highScore = this.hooks.initialHighScore;
      this.streak = 0;
      this.bestStreak = this.hooks.initialBestStreak;
      this.sortedCount = 0;
      this.endlessMode = false;
      this.tutorialStep = 1;
      this.unlockedTools = [];
      this.discoveredMoons = /* @__PURE__ */ new Set(["iapetus"]);
      this.specimens = [];
      this.bins = [];
      this.stars = [];
      this.selectedSpecimenId = null;
      this.activeDragSpecimen = null;
      this.beltScrollOffset = 0;
      this.spawnTimer = 0;
      this.simTime = 0;
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
    }
    preload() {
      this.load.image("museum_gallery_bg", "assets/backgrounds/museum_gallery_bg.png");
      this.load.image("moon_iapetus", "assets/sprites/moon_iapetus.png");
      this.load.image("moon_mimas", "assets/sprites/moon_mimas.png");
      this.load.image("moon_hyperion", "assets/sprites/moon_hyperion.png");
      this.load.image("detective_badge", "assets/sprites/detective_badge.png");
      this.load.image("saturn_globe", "assets/sprites/saturn_globe.png");
    }
    create() {
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, "museum_gallery_bg").setDepth(0);
      for (let i = 0; i < 34; i++) {
        const r = import_phaser.default.Math.FloatBetween(1.2, 2.8);
        const color = i % 3 === 0 ? 16107625 : i % 3 === 1 ? 5821951 : 16775142;
        const dot = this.add.circle(
          import_phaser.default.Math.FloatBetween(0, this.viewW),
          import_phaser.default.Math.FloatBetween(0, this.viewH),
          r,
          color,
          0.6
        ).setDepth(1);
        this.stars.push({
          dot,
          baseAlpha: import_phaser.default.Math.FloatBetween(0.25, 0.85),
          speed: import_phaser.default.Math.FloatBetween(1.1, 2.8),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.saturnBadge = this.add.image(this.viewW - 80, 120, "saturn_globe").setDepth(2).setAlpha(0.88);
      this.beltGraphics = this.add.graphics().setDepth(5);
      this.beltChevronGraphics = this.add.graphics().setDepth(6);
      this.guideArrowGraphics = this.add.graphics().setDepth(14);
      this.beltIntakeText = this.add.text(0, 0, "SPECIMEN INTAKE", {
        fontFamily: "LilitaOne, Georgia, serif",
        fontSize: "13px",
        color: "#f5c869"
      }).setOrigin(0, 0.5).setDepth(7);
      this.beltLoopText = this.add.text(0, 0, "SAFE REWIND \u21BA", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#9db2e0"
      }).setOrigin(1, 0.5).setDepth(7);
      this.createBins();
      this.input.on("pointermove", (pointer) => {
        if (!this.activeDragSpecimen || this.screen !== "playing" || this.isSimPaused()) return;
        this.activeDragSpecimen.container.setPosition(pointer.x, pointer.y);
        this.updateBinHighlights(pointer.x, pointer.y);
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.activeDragSpecimen) return;
        const spec = this.activeDragSpecimen;
        this.activeDragSpecimen = null;
        this.finishSpecimenDrag(spec, pointer.x, pointer.y);
      });
      this.keyHandler = (e) => {
        if (this.screen !== "playing" || this.isSimPaused()) return;
        if (e.key === "1") this.sortFrontTo("dust_ice");
        else if (e.key === "2") this.sortFrontTo("impact_ocean");
        else if (e.key === "3") this.sortFrontTo("chaotic_tumble");
      };
      window.addEventListener("keydown", this.keyHandler);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.keyHandler) {
          window.removeEventListener("keydown", this.keyHandler);
        }
      });
      this.layoutScene(this.viewW, this.viewH);
      this.emitHud();
      this.hooks.onSceneReady();
    }
    createBins() {
      this.bins = BINS.map((cfg) => {
        const container = this.add.container(0, 0).setDepth(10);
        const glow = this.add.graphics();
        const bg = this.add.graphics();
        const titleText = this.add.text(0, -14, `${cfg.iconSymbol} ${cfg.title}`, {
          fontFamily: "LilitaOne, Georgia, serif",
          fontSize: "20px",
          color: "#fff7e6",
          align: "center",
          wordWrap: { width: 220 }
        }).setOrigin(0.5, 0.5);
        const subText = this.add.text(0, 22, cfg.subtitle, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: cfg.colorHex,
          align: "center",
          wordWrap: { width: 220 }
        }).setOrigin(0.5, 0.5);
        const keyBadge = this.add.text(0, 0, `[${cfg.shortcutKey}]`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#121836",
          backgroundColor: cfg.colorHex,
          padding: { left: 6, right: 6, top: 2, bottom: 2 }
        }).setOrigin(1, 0);
        const hitZone = this.add.rectangle(0, 0, 220, 120, 16777215, 1e-3).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          if (this.screen !== "playing" || this.isSimPaused()) return;
          this.hooks.audio.unlockAndStartBgm();
          this.sortSelectedOrFrontTo(cfg.id);
        });
        hitZone.on("pointerover", () => {
          if (this.screen !== "playing") return;
          const binView = this.bins.find((b) => b.config.id === cfg.id);
          if (binView) {
            binView.highlighted = true;
            this.redrawBin(binView);
          }
        });
        hitZone.on("pointerout", () => {
          const binView = this.bins.find((b) => b.config.id === cfg.id);
          if (binView && !this.activeDragSpecimen) {
            binView.highlighted = false;
            this.redrawBin(binView);
          }
        });
        container.add([glow, bg, titleText, subText, keyBadge, hitZone]);
        return {
          config: cfg,
          container,
          bg,
          glow,
          titleText,
          subText,
          keyBadge,
          hitZone,
          x: 0,
          y: 0,
          w: 220,
          h: 120,
          highlighted: false
        };
      });
    }
    layoutScene(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(320, h);
      this.isPortrait = this.viewH > this.viewW * 1.08;
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);
      const compact = this.viewW < 640 || this.viewH < 440;
      const saturnScale = compact ? 0.14 : 0.21;
      this.saturnBadge.setScale(saturnScale).setPosition(this.viewW - (compact ? 42 : 76), this.isPortrait ? 128 : compact ? 88 : 118).setVisible(!compact || this.isPortrait);
      const marginX = Math.max(16, Math.min(64, this.viewW * 0.05));
      this.beltLeftX = marginX;
      this.beltRightX = this.viewW - marginX;
      const topSafe = compact ? 114 : 148;
      const bottomSafe = compact ? 16 : 24;
      if (this.isPortrait) {
        this.beltY = Math.max(topSafe + 72, this.viewH * 0.34);
        this.beltHeight = Math.min(110, Math.max(88, this.viewH * 0.13));
        this.specimenScale = Math.min(0.24, Math.max(0.16, this.beltHeight * 0.98 / 512));
      } else {
        const availH = this.viewH - topSafe - bottomSafe;
        this.beltY = topSafe + availH * 0.34;
        this.beltHeight = Math.min(126, Math.max(82, availH * 0.28));
        this.specimenScale = Math.min(0.26, Math.max(0.15, this.beltHeight * 1.06 / 512));
      }
      this.drawBeltBase();
      this.beltIntakeText.setPosition(this.beltLeftX + 10, this.beltY - this.beltHeight / 2 - 14);
      this.beltLoopText.setPosition(this.beltRightX - 10, this.beltY - this.beltHeight / 2 - 14);
      if (this.isPortrait) {
        const binW = Math.min(360, this.viewW - 28);
        const startY = this.beltY + this.beltHeight / 2 + 54;
        const availBinH = Math.max(210, this.viewH - startY - bottomSafe);
        const gap = 12;
        const binH = Math.min(106, Math.max(66, (availBinH - gap * 2) / 3));
        this.bins.forEach((b, idx) => {
          b.w = binW;
          b.h = binH;
          b.x = this.viewW / 2;
          b.y = startY + binH / 2 + idx * (binH + gap);
          this.applyBinLayout(b, true);
        });
      } else {
        const gap = Math.max(12, Math.min(26, this.viewW * 0.02));
        const totalW = Math.min(1080, this.viewW - marginX * 2);
        const binW = (totalW - gap * 2) / 3;
        const binTop = this.beltY + this.beltHeight / 2 + (compact ? 26 : 44);
        const binH = Math.min(150, Math.max(88, this.viewH - binTop - bottomSafe));
        const startX = (this.viewW - totalW) / 2;
        this.bins.forEach((b, idx) => {
          b.w = binW;
          b.h = binH;
          b.x = startX + binW / 2 + idx * (binW + gap);
          b.y = binTop + binH / 2;
          this.applyBinLayout(b, false);
        });
      }
      for (const s of this.specimens) {
        if (!s.dragging && !s.resolving) {
          s.container.setPosition(this.beltTToX(s.beltT), this.beltY);
        }
        s.sprite.setScale(this.specimenScale);
        const haloR = 512 * this.specimenScale * 0.42;
        s.halo.setRadius(haloR);
        s.selectRing.setRadius(haloR + 6);
        const labelY = haloR + 14;
        s.labelText.setPosition(0, labelY);
        s.sensorText.setPosition(0, -haloR - 14);
        this.redrawSpecimenLabelBg(s);
      }
    }
    applyBinLayout(b, stackedPortrait) {
      b.container.setPosition(b.x, b.y);
      b.hitZone.setSize(b.w, b.h);
      const compact = b.h < 92 || b.w < 210;
      const titleSize = stackedPortrait ? 18 : compact ? 15 : 20;
      const subSize = stackedPortrait ? 13 : compact ? 11.5 : 13.5;
      b.titleText.setFontSize(`${titleSize}px`).setWordWrapWidth(b.w - 28).setText(b.w < 190 ? b.config.shortTitle : b.config.title).setPosition(0, stackedPortrait ? -12 : -15);
      b.subText.setFontSize(`${subSize}px`).setWordWrapWidth(b.w - 24).setPosition(0, stackedPortrait ? 14 : 20);
      b.keyBadge.setVisible(!this.isCoarsePointer && !stackedPortrait).setPosition(b.w / 2 - 10, -b.h / 2 + 10);
      this.redrawBin(b);
    }
    redrawBin(b) {
      const hw = b.w / 2;
      const hh = b.h / 2;
      const radius = 18;
      b.glow.clear();
      if (b.highlighted) {
        b.glow.lineStyle(6, b.config.colorNum, 0.45);
        b.glow.strokeRoundedRect(-hw - 3, -hh - 3, b.w + 6, b.h + 6, radius + 3);
      }
      b.bg.clear();
      b.bg.fillStyle(b.config.darkBgNum, b.highlighted ? 0.96 : 0.88);
      b.bg.fillRoundedRect(-hw, -hh, b.w, b.h, radius);
      b.bg.fillStyle(b.config.colorNum, b.highlighted ? 0.95 : 0.72);
      b.bg.fillRoundedRect(-hw + 14, -hh + 6, b.w - 28, 5, 3);
      b.bg.lineStyle(b.highlighted ? 3.5 : 2.2, b.config.colorNum, b.highlighted ? 1 : 0.8);
      b.bg.strokeRoundedRect(-hw, -hh, b.w, b.h, radius);
    }
    drawBeltBase() {
      const g = this.beltGraphics;
      g.clear();
      const left = this.beltLeftX;
      const width = this.beltRightX - this.beltLeftX;
      const top = this.beltY - this.beltHeight / 2;
      g.fillStyle(593186, 0.85);
      g.fillRoundedRect(left - 4, top - 6, width + 8, this.beltHeight + 12, 20);
      g.fillStyle(1450055, 0.92);
      g.fillRoundedRect(left, top, width, this.beltHeight, 16);
      g.lineStyle(3, 14264398, 0.9);
      g.strokeRoundedRect(left, top, width, this.beltHeight, 16);
      g.lineStyle(1.5, 16107625, 0.35);
      g.beginPath();
      g.moveTo(left + 16, this.beltY);
      g.lineTo(left + width - 16, this.beltY);
      g.strokePath();
    }
    drawBeltChevrons() {
      const g = this.beltChevronGraphics;
      g.clear();
      const spacing = 46;
      const left = this.beltLeftX + 18;
      const right = this.beltRightX - 18;
      const halfH = this.beltHeight * 0.28;
      const offset = this.beltScrollOffset % spacing;
      g.lineStyle(2.5, 3987144, 0.24);
      for (let x = left + offset; x < right; x += spacing) {
        g.beginPath();
        g.moveTo(x - 8, this.beltY - halfH);
        g.lineTo(x + 6, this.beltY);
        g.lineTo(x - 8, this.beltY + halfH);
        g.strokePath();
      }
    }
    drawTutorialGuideArrow() {
      const g = this.guideArrowGraphics;
      g.clear();
      if (this.screen !== "playing" || this.tutorialStep === 0 || this.isSimPaused()) return;
      if (this.specimens.length === 0) return;
      const spec = this.specimens[0];
      if (spec.dragging || spec.resolving) return;
      const targetBin = this.bins.find((b) => b.config.id === spec.clue.correctBin);
      if (!targetBin) return;
      const sx = spec.container.x;
      const sy = spec.container.y + 38;
      const tx = targetBin.x;
      const ty = targetBin.y - targetBin.h / 2 - 6;
      const pulse = 0.55 + 0.35 * Math.sin(this.simTime * 5.2);
      g.lineStyle(3, targetBin.config.colorNum, pulse);
      const steps = 9;
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const t1 = (i + 0.55) / steps;
        g.beginPath();
        g.moveTo(import_phaser.default.Math.Linear(sx, tx, t0), import_phaser.default.Math.Linear(sy, ty, t0));
        g.lineTo(import_phaser.default.Math.Linear(sx, tx, t1), import_phaser.default.Math.Linear(sy, ty, t1));
        g.strokePath();
      }
      g.fillStyle(targetBin.config.colorNum, pulse);
      g.fillTriangle(tx, ty + 6, tx - 8, ty - 7, tx + 8, ty - 7);
    }
    beltTToX(t) {
      const pad = Math.max(46, this.beltHeight * 0.45);
      return import_phaser.default.Math.Linear(this.beltLeftX + pad, this.beltRightX - pad, t);
    }
    // --- Public Game Lifecycle API ---
    startShift() {
      this.hooks.audio.unlockAndStartBgm();
      this.hooks.audio.playClick();
      this.clearSpecimens();
      this.screen = "playing";
      this.paused = false;
      this.modalPaused = false;
      this.score = 0;
      this.streak = 0;
      this.sortedCount = 0;
      this.endlessMode = false;
      this.tutorialStep = 1;
      this.unlockedTools = [];
      this.discoveredMoons = /* @__PURE__ */ new Set(["iapetus"]);
      this.spawnTimer = 0;
      this.selectedSpecimenId = null;
      this.spawnSpecimenForMoon("iapetus", 0.16);
      this.emitHud();
    }
    continueEndless() {
      this.hooks.audio.playClick();
      this.endlessMode = true;
      this.screen = "playing";
      this.modalPaused = false;
      this.spawnTimer = 0.6;
      this.emitHud();
    }
    setModalPaused(paused) {
      this.modalPaused = paused;
      this.emitHud();
    }
    setPaused(paused) {
      this.paused = paused;
      this.emitHud();
    }
    isSimPaused() {
      return this.paused || this.modalPaused;
    }
    // --- Specimen Spawning & Interaction ---
    spawnSpecimenForMoon(moonId, startT = 0) {
      const variants = SPECIMEN_CLUES.filter((c) => c.moonId === moonId);
      const clue = variants[import_phaser.default.Math.Between(0, variants.length - 1)];
      const profile = MOON_PROFILES[moonId];
      const startX = this.beltTToX(startT);
      const container = this.add.container(startX, this.beltY).setDepth(20);
      const haloR = 512 * this.specimenScale * 0.42;
      const halo = this.add.circle(0, 0, haloR, profile.accentNum, this.unlockedTools.includes("thermal_imager") ? 0.28 : 0).setStrokeStyle(
        3,
        profile.accentNum,
        this.unlockedTools.includes("thermal_imager") ? 0.9 : 0
      );
      const selectRing = this.add.circle(0, 0, haloR + 6, 0, 0).setStrokeStyle(3.5, 16770204, 0);
      const sprite = this.add.image(0, 0, profile.spriteKey).setScale(this.specimenScale).setInteractive({ useHandCursor: true });
      const labelBg = this.add.graphics();
      const labelText = this.add.text(0, haloR + 14, clue.shortLabel, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12.5px",
        color: "#fff7e6",
        align: "center"
      }).setOrigin(0.5, 0.5);
      const sensorText = this.add.text(0, -haloR - 14, this.getSensorReadout(clue), {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        color: "#8cf5ec",
        backgroundColor: "rgba(11, 20, 46, 0.88)",
        padding: { left: 6, right: 6, top: 2, bottom: 2 }
      }).setOrigin(0.5, 0.5);
      sensorText.setVisible(this.getSensorReadout(clue).length > 0);
      container.add([halo, selectRing, sprite, labelBg, labelText, sensorText]);
      const entity = {
        id: this.nextSpecimenId++,
        clue,
        container,
        sprite,
        halo,
        selectRing,
        labelBg,
        labelText,
        sensorText,
        beltT: startT,
        dragging: false,
        resolving: false,
        spinSpeed: moonId === "hyperion" ? 1.55 : moonId === "iapetus" ? 0.22 : 0.08,
        wobblePhase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
      };
      this.redrawSpecimenLabelBg(entity);
      sprite.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.isSimPaused() || entity.resolving) return;
        this.hooks.audio.unlockAndStartBgm();
        this.hooks.audio.playPickup();
        this.selectSpecimen(entity.id);
        entity.dragging = true;
        this.activeDragSpecimen = entity;
        entity.container.setDepth(35);
        this.tweens.add({
          targets: entity.container,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 110,
          ease: "Back.easeOut"
        });
        entity.container.setPosition(pointer.x, pointer.y);
        this.updateBinHighlights(pointer.x, pointer.y);
      });
      container.setScale(0.4);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 240,
        ease: "Back.easeOut"
      });
      this.specimens.push(entity);
      this.hooks.audio.playTick();
      if (this.selectedSpecimenId === null) {
        this.selectSpecimen(entity.id);
      }
      return entity;
    }
    getSensorReadout(clue) {
      if (this.unlockedTools.includes("thermal_imager")) return clue.thermalReadout;
      if (this.unlockedTools.includes("tidal_sensor")) return clue.tidalReadout;
      if (this.unlockedTools.includes("spectroscopy")) return clue.spectroReadout;
      return "";
    }
    refreshSpecimenSensors() {
      const hasThermal = this.unlockedTools.includes("thermal_imager");
      for (const s of this.specimens) {
        const readout = this.getSensorReadout(s.clue);
        s.sensorText.setText(readout).setVisible(readout.length > 0);
        const profile = MOON_PROFILES[s.clue.moonId];
        s.halo.setFillStyle(profile.accentNum, hasThermal ? 0.28 : 0);
        s.halo.setStrokeStyle(3, profile.accentNum, hasThermal ? 0.9 : 0);
      }
    }
    redrawSpecimenLabelBg(s) {
      const padX = 8;
      const padY = 4;
      const w = Math.max(82, s.labelText.width + padX * 2);
      const h = s.labelText.height + padY * 2;
      s.labelBg.clear();
      s.labelBg.fillStyle(857139, 0.9);
      s.labelBg.fillRoundedRect(-w / 2, s.labelText.y - h / 2, w, h, 8);
      s.labelBg.lineStyle(1.5, 14264398, 0.78);
      s.labelBg.strokeRoundedRect(-w / 2, s.labelText.y - h / 2, w, h, 8);
    }
    selectSpecimen(id) {
      this.selectedSpecimenId = id;
      for (const s of this.specimens) {
        const selected = s.id === id;
        s.selectRing.setStrokeStyle(3.5, 16770204, selected ? 0.95 : 0);
      }
    }
    updateBinHighlights(px, py) {
      for (const b of this.bins) {
        const inside = px >= b.x - b.w / 2 && px <= b.x + b.w / 2 && py >= b.y - b.h / 2 && py <= b.y + b.h / 2;
        if (b.highlighted !== inside) {
          b.highlighted = inside;
          this.redrawBin(b);
        }
      }
    }
    clearBinHighlights() {
      for (const b of this.bins) {
        if (b.highlighted) {
          b.highlighted = false;
          this.redrawBin(b);
        }
      }
    }
    finishSpecimenDrag(spec, px, py) {
      spec.dragging = false;
      spec.container.setDepth(20);
      this.clearBinHighlights();
      const targetBin = this.bins.find(
        (b) => px >= b.x - b.w / 2 - 12 && px <= b.x + b.w / 2 + 12 && py >= b.y - b.h / 2 - 12 && py <= b.y + b.h / 2 + 12
      );
      if (targetBin) {
        this.evaluateSort(spec, targetBin.config.id);
      } else {
        this.tweens.add({
          targets: spec.container,
          x: this.beltTToX(spec.beltT),
          y: this.beltY,
          scaleX: 1,
          scaleY: 1,
          duration: 180,
          ease: "Quad.easeOut"
        });
      }
    }
    sortSelectedOrFrontTo(binId) {
      if (this.screen !== "playing" || this.isSimPaused()) return false;
      const active = this.specimens.filter((s) => !s.resolving && !s.dragging);
      if (active.length === 0) return false;
      let target = active.find((s) => s.id === this.selectedSpecimenId);
      if (!target) {
        target = active.reduce((best, cur) => cur.beltT > best.beltT ? cur : best, active[0]);
      }
      this.evaluateSort(target, binId);
      return true;
    }
    sortFrontTo(binId) {
      return this.sortSelectedOrFrontTo(binId);
    }
    evaluateSort(spec, chosenBinId) {
      if (spec.resolving) return;
      spec.resolving = true;
      const binView = this.bins.find((b) => b.config.id === chosenBinId);
      if (!binView) {
        spec.resolving = false;
        return;
      }
      if (spec.clue.correctBin === chosenBinId) {
        this.streak += 1;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const mult = this.getMultiplier();
        const gained = 100 * mult;
        const prevRank = getRankForScore(this.score).title;
        this.score += gained;
        if (this.score > this.highScore) this.highScore = this.score;
        this.sortedCount += 1;
        const nextRank = getRankForScore(this.score).title;
        if (nextRank !== prevRank) {
          this.hooks.audio.playLevelUp();
        } else {
          this.hooks.audio.playCorrect(this.streak);
        }
        if (navigator.vibrate) {
          try {
            navigator.vibrate(14);
          } catch {
          }
        }
        this.tweens.add({
          targets: spec.container,
          x: binView.x,
          y: binView.y,
          scaleX: 0.35,
          scaleY: 0.35,
          alpha: 0,
          duration: 240,
          ease: "Back.easeIn",
          onComplete: () => {
            this.removeSpecimen(spec);
            this.spawnSuccessBurst(binView.x, binView.y, binView.config.colorNum);
            this.spawnFloatingText(
              binView.x,
              binView.y - 26,
              `+${gained}${mult > 1 ? ` (${mult}x!)` : ""}`,
              binView.config.colorHex
            );
            if (nextRank !== prevRank) {
              this.spawnFloatingText(this.viewW / 2, this.beltY - 56, `RANK UP: ${nextRank}!`, "#f5c869");
            }
            this.onAfterCorrectSort();
          }
        });
      } else {
        this.streak = 0;
        this.hooks.audio.playRewind();
        this.hooks.onShowRewindHint(spec.clue.moonId);
        this.emitHud();
        const rewindT = Math.max(0.08, spec.beltT - 0.32);
        spec.beltT = rewindT;
        this.spawnFloatingText(binView.x, binView.y - 22, "Gentle Rewind \u21BA", "#f5c869");
        this.tweens.add({
          targets: spec.container,
          x: this.beltTToX(rewindT),
          y: this.beltY,
          scaleX: 1,
          scaleY: 1,
          angle: -360,
          duration: 420,
          ease: "Cubic.easeInOut",
          onComplete: () => {
            spec.container.setAngle(0);
            spec.resolving = false;
            this.selectSpecimen(spec.id);
          }
        });
      }
    }
    onAfterCorrectSort() {
      this.hooks.onCheckpointSave(
        this.score,
        this.bestStreak,
        1,
        Array.from(this.discoveredMoons)
      );
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.discoveredMoons.add("mimas");
        this.spawnSpecimenForMoon("mimas", 0.14);
        this.modalPaused = true;
        this.hooks.onShowMoonDiscovery("mimas");
        this.emitHud();
        return;
      }
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.discoveredMoons.add("hyperion");
        this.spawnSpecimenForMoon("hyperion", 0.14);
        this.modalPaused = true;
        this.hooks.onShowMoonDiscovery("hyperion");
        this.emitHud();
        return;
      }
      if (this.tutorialStep === 3) {
        this.tutorialStep = 0;
        this.spawnTimer = 0.4;
      }
      for (const tool of DETECTIVE_TOOLS) {
        if (this.sortedCount >= tool.unlockSorts && !this.unlockedTools.includes(tool.id)) {
          this.unlockedTools.push(tool.id);
          this.hooks.audio.playScan();
          this.refreshSpecimenSensors();
          this.modalPaused = true;
          this.hooks.onShowToolUnlock(tool);
          this.emitHud();
          return;
        }
      }
      if (!this.endlessMode && this.sortedCount >= this.shiftGoal) {
        this.screen = "gameover";
        this.hooks.audio.playLevelUp();
        this.emitHud();
        this.hooks.onShiftComplete(this.buildHudSnapshot());
        return;
      }
      if (this.specimens.length === 0) {
        this.spawnTimer = Math.min(this.spawnTimer, 0.35);
      }
      this.emitHud();
    }
    removeSpecimen(spec) {
      const idx = this.specimens.indexOf(spec);
      if (idx !== -1) this.specimens.splice(idx, 1);
      spec.container.destroy(true);
      if (this.selectedSpecimenId === spec.id) {
        const next = this.specimens[0];
        this.selectSpecimen(next ? next.id : null);
      }
    }
    clearSpecimens() {
      for (const s of this.specimens) {
        s.container.destroy(true);
      }
      this.specimens = [];
      this.selectedSpecimenId = null;
      this.activeDragSpecimen = null;
    }
    spawnSuccessBurst(x, y, color) {
      for (let i = 0; i < 12; i++) {
        const angle = Math.PI * 2 * i / 12 + import_phaser.default.Math.FloatBetween(-0.18, 0.18);
        const dist = import_phaser.default.Math.FloatBetween(32, 74);
        const star = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(3, 5.5), color, 1).setDepth(32);
        this.tweens.add({
          targets: star,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scaleX: 0.2,
          scaleY: 0.2,
          duration: 420,
          ease: "Cubic.easeOut",
          onComplete: () => star.destroy()
        });
      }
    }
    spawnFloatingText(x, y, message, colorHex) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "LilitaOne, Georgia, serif",
        fontSize: "22px",
        color: colorHex,
        stroke: "#0b1028",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(36);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 820,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    // --- Update & Deterministic Simulation ---
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      for (const st of this.stars) {
        st.dot.setAlpha(st.baseAlpha * (0.6 + 0.4 * Math.sin(this.simTime * st.speed + st.phase)));
      }
      if (this.saturnBadge) {
        this.saturnBadge.setAngle(Math.sin(this.simTime * 0.9) * 4);
      }
      const activeBelt = this.screen === "playing" && !this.isSimPaused();
      const beltSpeedPx = activeBelt ? 46 + Math.min(34, this.sortedCount * 2.2) : 14;
      this.beltScrollOffset += beltSpeedPx * dt;
      this.drawBeltChevrons();
      if (!activeBelt) {
        this.guideArrowGraphics.clear();
        return;
      }
      const baseBeltRate = this.tutorialStep > 0 ? 0.045 : 0.075 + Math.min(0.045, this.sortedCount * 28e-4);
      for (const s of this.specimens) {
        if (s.dragging || s.resolving) continue;
        if (s.clue.moonId === "hyperion") {
          s.sprite.rotation += (s.spinSpeed + Math.sin(this.simTime * 3.1 + s.wobblePhase) * 1.1) * dt;
        } else if (s.clue.moonId === "mimas") {
          s.sprite.rotation = Math.sin(this.simTime * 2.8 + s.wobblePhase) * 0.14;
        } else {
          s.sprite.rotation += s.spinSpeed * dt;
        }
        s.beltT += baseBeltRate * dt;
        if (s.beltT >= 0.96) {
          s.beltT = 0.04;
          this.hooks.audio.playRewind();
          this.spawnFloatingText(this.beltRightX - 60, this.beltY - 36, "Belt Loop \u21BA", "#58d5ff");
        }
        s.container.setPosition(this.beltTToX(s.beltT), this.beltY);
      }
      if (this.tutorialStep === 0) {
        this.spawnTimer -= dt;
        const maxOnBelt = this.isPortrait ? 2 : 3;
        const leftmostT = this.specimens.reduce((min, s) => s.dragging ? min : Math.min(min, s.beltT), 1);
        if (this.spawnTimer <= 0 && this.specimens.length < maxOnBelt && leftmostT > 0.24) {
          const pool = ["iapetus", "mimas", "hyperion"];
          const filtered = pool.filter((m) => m !== this.lastMoonSpawned);
          const nextMoon = filtered[import_phaser.default.Math.Between(0, filtered.length - 1)];
          this.lastMoonSpawned = nextMoon;
          this.spawnSpecimenForMoon(nextMoon, 0.02);
          this.spawnTimer = Math.max(1.8, 3.1 - this.sortedCount * 0.06);
        }
      }
      this.drawTutorialGuideArrow();
    }
    getMultiplier() {
      return Math.min(5, 1 + Math.floor(this.streak / 2));
    }
    buildHudSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        streak: this.streak,
        bestStreak: this.bestStreak,
        multiplier: this.getMultiplier(),
        sortedCount: this.sortedCount,
        shiftGoal: this.shiftGoal,
        endlessMode: this.endlessMode,
        rankTitle: getRankForScore(this.score).title,
        unlockedTools: [...this.unlockedTools],
        tutorialStep: this.tutorialStep,
        muted: this.hooks.audio.isMuted(),
        isCoarsePointer: this.isCoarsePointer,
        paused: this.isSimPaused()
      };
    }
    emitHud() {
      this.hooks.onHudUpdate(this.buildHudSnapshot());
    }
    getDebugState() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        // Friendly museum mode (gentle rewind, never loses lives)
        streak: this.streak,
        multiplier: this.getMultiplier(),
        sortedCount: this.sortedCount,
        tutorialStep: this.tutorialStep,
        activeSpecimens: this.specimens.length,
        unlockedTools: [...this.unlockedTools],
        player: {
          x: Math.round(this.viewW / 2),
          y: Math.round(this.beltY),
          rank: getRankForScore(this.score).title
        }
      };
    }
  };

  // src/ui/OverlayManager.ts
  var OverlayManager = class {
    root;
    callbacks;
    titleEl;
    startBtn;
    titleBestEl;
    hudBarEl;
    badgeRankEl;
    badgeStreakEl;
    scoreValEl;
    progressValEl;
    muteBtn;
    toolStripEl;
    tutorialBannerEl;
    tutorialStepTagEl;
    tutorialTextEl;
    rewindToastEl;
    rewindImgEl;
    rewindTitleEl;
    rewindDescEl;
    rewindHideTimer = null;
    modalBackdropEl;
    modalCardEl;
    activeModalType = "none";
    guideTab = "moons";
    lastSnapshot = null;
    sceneReady = false;
    constructor(root, callbacks) {
      this.root = root;
      this.callbacks = callbacks;
      this.buildDom();
    }
    setSceneReady(ready) {
      this.sceneReady = ready;
      if (this.startBtn) {
        this.startBtn.disabled = !ready;
        this.startBtn.textContent = ready ? "Start Gallery Shift" : "Preparing Museum...";
      }
    }
    buildDom() {
      this.root.innerHTML = `
      <!-- Top HUD Bar -->
      <div class="hud-bar hidden" id="hud-bar">
        <div class="hud-group">
          <div class="hud-pill" aria-label="Detective Badge and Streak">
            <img class="hud-badge-icon" src="assets/sprites/detective_badge.png" alt="Detective Badge" />
            <div class="hud-stack">
              <span class="hud-label" id="hud-rank">Junior Stargazer</span>
              <span class="hud-value" id="hud-streak">1x \xB7 Streak 0</span>
            </div>
          </div>
          <div class="hud-pill" aria-label="Gallery Score">
            <div class="hud-stack">
              <span class="hud-label">Score</span>
              <span class="hud-value" id="hud-score">0</span>
            </div>
          </div>
          <div class="hud-pill hud-cases-pill" aria-label="Specimens Diagnosed">
            <div class="hud-stack">
              <span class="hud-label">Gallery Cases</span>
              <span class="hud-value" id="hud-progress">0 / 15</span>
            </div>
          </div>
        </div>
        <div class="hud-group">
          <button class="hud-btn" id="btn-guide" type="button" aria-label="Open Field Guide">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            <span class="hud-btn-text">Guide</span>
          </button>
          <button class="hud-btn" id="btn-mute" type="button" aria-label="Toggle Audio"></button>
        </div>
      </div>

      <!-- Unlocked Science Tools Strip -->
      <div class="tool-strip hidden" id="tool-strip"></div>

      <!-- Interactive Tutorial Banner -->
      <div class="tutorial-banner hidden" id="tutorial-banner" role="status">
        <div class="tutorial-body">
          <div class="tutorial-step-tag" id="tutorial-step-tag">Detective Onboarding \xB7 Step 1 of 3</div>
          <p class="tutorial-text" id="tutorial-text"></p>
        </div>
      </div>

      <!-- Gentle Rewind Encouraging Hint Toast -->
      <div class="rewind-toast hidden" id="rewind-toast" role="alert">
        <img class="rewind-icon" id="rewind-img" src="assets/sprites/moon_iapetus.png" alt="Moon clue" />
        <div class="rewind-content">
          <div class="rewind-title" id="rewind-title">Gentle Rewind \u2014 Try Again!</div>
          <p class="rewind-desc" id="rewind-desc"></p>
        </div>
        <button class="hud-btn" id="btn-rewind-close" type="button" aria-label="Dismiss hint">OK</button>
      </div>

      <!-- Title Overlay -->
      <div class="title-overlay" id="title-overlay">
        <div class="title-card">
          <div class="title-emblem-row">
            <img class="title-badge" src="assets/sprites/detective_badge.png" alt="Detective Emblem" />
            <img class="title-globe" src="assets/sprites/saturn_globe.png" alt="Saturn Museum Globe" />
          </div>
          <div class="title-kicker">Planetary Science Museum Gallery</div>
          <h1 class="title-heading">Saturn's Oddity Moons</h1>
          <p class="title-subtitle">
            Step in as Planetary-Oddities Detective! Diagnose Saturn's three wildest minor moons and sort them through the cosmic conveyor gates.
          </p>
          <div class="title-moon-preview">
            <div class="moon-chip"><img src="assets/sprites/moon_iapetus.png" alt="Iapetus" /><span>Iapetus</span></div>
            <div class="moon-chip"><img src="assets/sprites/moon_mimas.png" alt="Mimas" /><span>Mimas</span></div>
            <div class="moon-chip"><img src="assets/sprites/moon_hyperion.png" alt="Hyperion" /><span>Hyperion</span></div>
          </div>
          <button class="primary-cta" id="btn-start" type="button" disabled>Preparing Museum...</button>
          <div class="title-best" id="title-best">Best Gallery Score: 0</div>
        </div>
      </div>

      <!-- Shared Modal Backdrop (Discovery / Field Guide / Summary) -->
      <div class="modal-backdrop hidden" id="modal-backdrop">
        <div class="modal-card" id="modal-card" role="dialog" aria-modal="true"></div>
      </div>
    `;
      this.titleEl = this.root.querySelector("#title-overlay");
      this.startBtn = this.root.querySelector("#btn-start");
      this.titleBestEl = this.root.querySelector("#title-best");
      this.hudBarEl = this.root.querySelector("#hud-bar");
      this.badgeRankEl = this.root.querySelector("#hud-rank");
      this.badgeStreakEl = this.root.querySelector("#hud-streak");
      this.scoreValEl = this.root.querySelector("#hud-score");
      this.progressValEl = this.root.querySelector("#hud-progress");
      this.muteBtn = this.root.querySelector("#btn-mute");
      this.toolStripEl = this.root.querySelector("#tool-strip");
      this.tutorialBannerEl = this.root.querySelector("#tutorial-banner");
      this.tutorialStepTagEl = this.root.querySelector("#tutorial-step-tag");
      this.tutorialTextEl = this.root.querySelector("#tutorial-text");
      this.rewindToastEl = this.root.querySelector("#rewind-toast");
      this.rewindImgEl = this.root.querySelector("#rewind-img");
      this.rewindTitleEl = this.root.querySelector("#rewind-title");
      this.rewindDescEl = this.root.querySelector("#rewind-desc");
      this.modalBackdropEl = this.root.querySelector("#modal-backdrop");
      this.modalCardEl = this.root.querySelector("#modal-card");
      this.startBtn.addEventListener("click", () => {
        if (!this.sceneReady) return;
        this.callbacks.onStartShift();
      });
      this.root.querySelector("#btn-guide")?.addEventListener("click", () => {
        this.callbacks.onOpenGuide();
      });
      this.muteBtn.addEventListener("click", () => {
        this.callbacks.onToggleMute();
      });
      this.root.querySelector("#btn-rewind-close")?.addEventListener("click", () => {
        this.hideRewindHint();
      });
    }
    updateHud(snap) {
      this.lastSnapshot = snap;
      const onTitle = snap.screen === "title";
      this.titleEl.classList.toggle("hidden", !onTitle);
      this.hudBarEl.classList.toggle("hidden", onTitle);
      if (onTitle) {
        this.titleBestEl.textContent = snap.highScore > 0 ? `Best Gallery Score: ${snap.highScore.toLocaleString()} \xB7 Best Streak: ${snap.bestStreak}` : "Drag specimens or tap to sort \xB7 Mistakes gently rewind with free clues!";
      }
      this.badgeRankEl.textContent = snap.rankTitle;
      this.badgeStreakEl.textContent = `${snap.multiplier}x \xB7 Streak ${snap.streak}`;
      this.scoreValEl.textContent = snap.score.toLocaleString();
      this.progressValEl.textContent = snap.endlessMode ? `${snap.sortedCount} Sorted` : `${snap.sortedCount} / ${snap.shiftGoal}`;
      this.muteBtn.innerHTML = snap.muted ? '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ff8f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>' : '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#f5c869" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
      this.muteBtn.setAttribute("aria-label", snap.muted ? "Unmute Audio" : "Mute Audio");
      const showTutorial = snap.screen === "playing" && snap.tutorialStep > 0 && this.activeModalType === "none";
      this.tutorialBannerEl.classList.toggle("hidden", !showTutorial);
      if (showTutorial) {
        const actionVerb = snap.isCoarsePointer ? "Drag or tap" : "Drag (or click + press 1/2/3)";
        if (snap.tutorialStep === 1) {
          this.tutorialStepTagEl.textContent = "Detective Onboarding \xB7 Step 1 of 3";
          this.tutorialTextEl.textContent = `Meet Iapetus! ${actionVerb} this two-tone walnut-ridge moon into the "Dust & Ice Migration" gate below.`;
        } else if (snap.tutorialStep === 2) {
          this.tutorialStepTagEl.textContent = "Detective Onboarding \xB7 Step 2 of 3";
          this.tutorialTextEl.textContent = `Great catch! Next is Mimas with its giant Herschel crater. Sort it into "Giant Impact + Ocean".`;
        } else {
          this.tutorialStepTagEl.textContent = "Detective Onboarding \xB7 Step 3 of 3";
          this.tutorialTextEl.textContent = `Now sort lumpy sponge moon Hyperion into "Chaotic Spin Tumble". Build your Streak Multiplier for faster scoring!`;
        }
      }
      const showTools = snap.screen === "playing" && snap.tutorialStep === 0;
      this.toolStripEl.classList.toggle("hidden", !showTools);
      if (showTools) {
        this.toolStripEl.innerHTML = DETECTIVE_TOOLS.map((tool) => {
          const unlocked = snap.unlockedTools.includes(tool.id);
          return `<span class="tool-chip ${unlocked ? "" : "locked"}">${tool.icon} ${unlocked ? tool.shortName : `Unlocks at ${tool.unlockSorts}`}</span>`;
        }).join("");
      }
    }
    showRewindHint(moonId, customHint) {
      const profile = MOON_PROFILES[moonId];
      this.rewindImgEl.src = `assets/sprites/${profile.spriteKey}.png`;
      this.rewindTitleEl.textContent = `Gentle Rewind \xB7 Clue for ${profile.name}`;
      this.rewindDescEl.textContent = customHint ?? profile.rewindHint;
      this.rewindToastEl.classList.remove("hidden");
      if (this.rewindHideTimer !== null) {
        window.clearTimeout(this.rewindHideTimer);
      }
      this.rewindHideTimer = window.setTimeout(() => {
        this.hideRewindHint();
      }, 5500);
    }
    hideRewindHint() {
      this.rewindToastEl.classList.add("hidden");
      if (this.rewindHideTimer !== null) {
        window.clearTimeout(this.rewindHideTimer);
        this.rewindHideTimer = null;
      }
    }
    showMoonDiscovery(moonId) {
      const m = MOON_PROFILES[moonId];
      this.activeModalType = "discovery";
      this.tutorialBannerEl.classList.add("hidden");
      this.modalCardEl.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/${m.spriteKey}.png" alt="${m.name}" />
        <div>
          <div class="modal-kicker">New Moon Exhibit Discovered</div>
          <h2 class="modal-title">${m.name}: ${m.nickname}</h2>
        </div>
      </div>
      <p class="modal-body">${m.summary}</p>
      <p class="modal-body"><strong>Real Planetary Science:</strong> ${m.realScience}</p>
      <div class="vocab-box">
        <div class="vocab-term">Key Term: ${m.vocabTerm}</div>
        <p class="vocab-def">${m.vocabDefinition}</p>
      </div>
      <div class="modal-actions">
        <button class="primary-cta" id="btn-modal-continue" type="button">Got It! Continue</button>
      </div>
    `;
      this.modalBackdropEl.classList.remove("hidden");
      this.modalCardEl.querySelector("#btn-modal-continue")?.addEventListener("click", () => {
        this.closeModal();
        this.callbacks.onDismissDiscovery();
      });
    }
    showToolUnlock(tool) {
      this.activeModalType = "discovery";
      this.modalCardEl.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/detective_badge.png" alt="Detective Tool" />
        <div>
          <div class="modal-kicker">Real-World Science Tool Unlocked!</div>
          <h2 class="modal-title">${tool.icon} ${tool.name}</h2>
        </div>
      </div>
      <p class="modal-body">${tool.realWorldSummary}</p>
      <p class="modal-body"><strong>Gallery Upgrade:</strong> ${tool.inGameEffect}</p>
      <div class="vocab-box">
        <div class="vocab-term">Vocabulary: ${tool.vocabTerm}</div>
        <p class="vocab-def">${tool.vocabDefinition}</p>
      </div>
      <div class="modal-actions">
        <button class="primary-cta" id="btn-modal-continue" type="button">Activate Tool!</button>
      </div>
    `;
      this.modalBackdropEl.classList.remove("hidden");
      this.modalCardEl.querySelector("#btn-modal-continue")?.addEventListener("click", () => {
        this.closeModal();
        this.callbacks.onDismissDiscovery();
      });
    }
    showFieldGuide() {
      this.activeModalType = "guide";
      this.renderGuideContent();
      this.modalBackdropEl.classList.remove("hidden");
    }
    renderGuideContent() {
      const unlockedTools = this.lastSnapshot?.unlockedTools ?? [];
      let bodyHtml = "";
      if (this.guideTab === "moons") {
        bodyHtml = `<div class="guide-list">${["iapetus", "mimas", "hyperion"].map((id) => {
          const m = MOON_PROFILES[id];
          return `
            <div class="guide-item">
              <img src="assets/sprites/${m.spriteKey}.png" alt="${m.name}" />
              <div>
                <h4>${m.name} \u2014 ${m.nickname}</h4>
                <p>${m.realScience}</p>
              </div>
            </div>`;
        }).join("")}</div>`;
      } else if (this.guideTab === "glossary") {
        bodyHtml = `<div class="guide-list">${GLOSSARY.map(
          (entry) => `
          <div class="guide-item">
            <div>
              <h4>${entry.term} <span style="font-family: var(--font-body); font-size: 12px; color: var(--teal);">(${entry.moonTag})</span></h4>
              <p>${entry.plainDefinition}</p>
            </div>
          </div>`
        ).join("")}</div>`;
      } else {
        bodyHtml = `<div class="guide-list">${DETECTIVE_TOOLS.map((t) => {
          const unlocked = unlockedTools.includes(t.id);
          return `
          <div class="guide-item">
            <div style="font-size: 28px; line-height: 1; padding-top: 2px;">${t.icon}</div>
            <div>
              <h4>${t.name} ${unlocked ? "\u2713 Active" : `(Unlocks at ${t.unlockSorts} sorts)`}</h4>
              <p>${t.realWorldSummary}</p>
            </div>
          </div>`;
        }).join("")}</div>`;
      }
      this.modalCardEl.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/saturn_globe.png" alt="Field Guide" />
        <div>
          <div class="modal-kicker">K-12 & Parent Reference</div>
          <h2 class="modal-title">Planetary Field Guide</h2>
        </div>
      </div>
      <div class="guide-tabs">
        <button class="guide-tab ${this.guideTab === "moons" ? "active" : ""}" data-tab="moons" type="button">3 Oddity Moons</button>
        <button class="guide-tab ${this.guideTab === "glossary" ? "active" : ""}" data-tab="glossary" type="button">Science Glossary</button>
        <button class="guide-tab ${this.guideTab === "tools" ? "active" : ""}" data-tab="tools" type="button">Detective Tools</button>
      </div>
      ${bodyHtml}
      <div class="modal-actions">
        <button class="primary-cta" id="btn-guide-close" type="button">Back to Gallery</button>
      </div>
    `;
      this.modalCardEl.querySelectorAll(".guide-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.tab;
          this.guideTab = tab;
          this.renderGuideContent();
        });
      });
      this.modalCardEl.querySelector("#btn-guide-close")?.addEventListener("click", () => {
        this.closeModal();
        this.callbacks.onCloseGuide();
      });
    }
    showShiftComplete(snap) {
      this.activeModalType = "summary";
      this.hideRewindHint();
      this.modalCardEl.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/detective_badge.png" alt="Badge" />
        <div>
          <div class="modal-kicker">Museum Gallery Shift Complete!</div>
          <h2 class="modal-title">${snap.rankTitle}</h2>
        </div>
      </div>
      <p class="modal-body">
        Fantastic detective work! You diagnosed Saturn's weirdest minor moons\u2014connecting Iapetus's dark dust & ice migration, Mimas's hidden ocean, and Hyperion's chaotic sponge tumble.
      </p>
      <div class="summary-grid">
        <div class="summary-stat">
          <div class="summary-stat-val">${snap.score.toLocaleString()}</div>
          <div class="summary-stat-lbl">Gallery Score</div>
        </div>
        <div class="summary-stat">
          <div class="summary-stat-val">${snap.bestStreak}</div>
          <div class="summary-stat-lbl">Best Streak</div>
        </div>
        <div class="summary-stat">
          <div class="summary-stat-val">${snap.unlockedTools.length} / 3</div>
          <div class="summary-stat-lbl">Science Tools</div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="secondary-cta" id="btn-new-shift" type="button">New Shift</button>
        <button class="primary-cta" id="btn-endless" type="button">Endless Gallery</button>
      </div>
    `;
      this.modalBackdropEl.classList.remove("hidden");
      this.modalCardEl.querySelector("#btn-endless")?.addEventListener("click", () => {
        this.closeModal();
        this.callbacks.onContinueEndless();
      });
      this.modalCardEl.querySelector("#btn-new-shift")?.addEventListener("click", () => {
        this.closeModal();
        this.callbacks.onRestartShift();
      });
    }
    closeModal() {
      this.activeModalType = "none";
      this.modalBackdropEl.classList.add("hidden");
    }
    hasOpenModal() {
      return this.activeModalType !== "none";
    }
  };

  // src/main.ts
  var SAVE_KEY = "saturn_oddity_moons_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    totalSorted: 0,
    discoveredMoons: ["iapetus"]
  };
  async function hydrateSave() {
    try {
      const raw = await loadState(SAVE_KEY, null);
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE, discoveredMoons: [...DEFAULT_SAVE.discoveredMoons] };
      }
      return {
        schemaVersion: 1,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
        totalSorted: Number.isFinite(raw.totalSorted) ? Math.max(0, Number(raw.totalSorted)) : 0,
        discoveredMoons: Array.isArray(raw.discoveredMoons) ? raw.discoveredMoons.filter(
          (m) => m === "iapetus" || m === "mimas" || m === "hyperion"
        ) : ["iapetus"]
      };
    } catch {
      return { ...DEFAULT_SAVE, discoveredMoons: [...DEFAULT_SAVE.discoveredMoons] };
    }
  }
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200))
      ]);
    }
    const saved = await hydrateSave();
    const audio = new MuseumAudio();
    void audio.init();
    const uiRoot = document.getElementById("ui-root");
    if (!uiRoot) throw new Error("Missing #ui-root container");
    let galleryScene = null;
    let overlay;
    overlay = new OverlayManager(uiRoot, {
      onStartShift: () => {
        galleryScene?.startShift();
      },
      onToggleMute: () => {
        audio.toggleMute();
        galleryScene?.emitHud();
      },
      onOpenGuide: () => {
        audio.playClick();
        galleryScene?.setModalPaused(true);
        overlay.showFieldGuide();
      },
      onCloseGuide: () => {
        audio.playClick();
        galleryScene?.setModalPaused(false);
      },
      onDismissDiscovery: () => {
        audio.playClick();
        galleryScene?.setModalPaused(false);
      },
      onContinueEndless: () => {
        galleryScene?.continueEndless();
      },
      onRestartShift: () => {
        galleryScene?.startShift();
      }
    });
    galleryScene = new GalleryScene({
      audio,
      initialHighScore: saved.highScore,
      initialBestStreak: saved.bestStreak,
      onHudUpdate: (snap) => overlay.updateHud(snap),
      onSceneReady: () => overlay.setSceneReady(true),
      onShowMoonDiscovery: (moonId) => overlay.showMoonDiscovery(moonId),
      onShowToolUnlock: (tool) => overlay.showToolUnlock(tool),
      onShowRewindHint: (moonId, customHint) => overlay.showRewindHint(moonId, customHint),
      onShiftComplete: (snap) => overlay.showShiftComplete(snap),
      onCheckpointSave: (score, bestStreak, sortedDelta, discoveredMoons) => {
        saved.highScore = Math.max(saved.highScore, score);
        saved.bestStreak = Math.max(saved.bestStreak, bestStreak);
        saved.totalSorted += sortedDelta;
        saved.discoveredMoons = Array.from(/* @__PURE__ */ new Set([...saved.discoveredMoons, ...discoveredMoons]));
        void saveState(SAVE_KEY, saved);
      }
    });
    registerAutoSave(
      () => ({ [SAVE_KEY]: saved }),
      { intervalMs: 12e3, key: SAVE_KEY }
    );
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0e132b",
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
      scene: [galleryScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
          galleryScene?.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          galleryScene?.setPaused(false);
        });
      }
    });
    window.game = {
      get state() {
        return galleryScene?.getDebugState() ?? {
          screen: "title",
          score: 0,
          lives: 3,
          streak: 0,
          multiplier: 1,
          sortedCount: 0,
          tutorialStep: 1,
          activeSpecimens: 0,
          unlockedTools: [],
          player: { x: 0, y: 0, rank: "Junior Stargazer" }
        };
      },
      sim(seconds) {
        if (!galleryScene) return;
        const step = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 1e-4) {
          const dt = Math.min(step, remaining);
          galleryScene.stepSimulation(dt);
          remaining -= dt;
        }
      },
      pause() {
        galleryScene?.setPaused(true);
      },
      resume() {
        galleryScene?.setPaused(false);
      },
      startShift() {
        galleryScene?.startShift();
      },
      sortFrontTo(binId) {
        return galleryScene?.sortFrontTo(binId) ?? false;
      },
      dismissModal() {
        overlay.closeModal();
        galleryScene?.setModalPaused(false);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpKWEFrcC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9HYWxsZXJ5U2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvc2NpZW5jZURhdGEudHMiLCAiLi4vc3JjL3VpL092ZXJsYXlNYW5hZ2VyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE11c2V1bUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBHYWxsZXJ5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYWxsZXJ5U2NlbmUnO1xuaW1wb3J0IHsgQmluSWQsIE1vb25JZCwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IE92ZXJsYXlNYW5hZ2VyIH0gZnJvbSAnLi91aS9PdmVybGF5TWFuYWdlcic7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3NhdHVybl9vZGRpdHlfbW9vbnNfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgdG90YWxTb3J0ZWQ6IDAsXG4gIGRpc2NvdmVyZWRNb29uczogWydpYXBldHVzJ10sXG59O1xuXG5hc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICAgIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGRpc2NvdmVyZWRNb29uczogWy4uLkRFRkFVTFRfU0FWRS5kaXNjb3ZlcmVkTW9vbnNdIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFN0cmVhaykgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmJlc3RTdHJlYWspKSA6IDAsXG4gICAgICB0b3RhbFNvcnRlZDogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbFNvcnRlZCkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LnRvdGFsU29ydGVkKSkgOiAwLFxuICAgICAgZGlzY292ZXJlZE1vb25zOiBBcnJheS5pc0FycmF5KHJhdy5kaXNjb3ZlcmVkTW9vbnMpXG4gICAgICAgID8gKHJhdy5kaXNjb3ZlcmVkTW9vbnMuZmlsdGVyKChtKTogbSBpcyBNb29uSWQgPT5cbiAgICAgICAgICAgIG0gPT09ICdpYXBldHVzJyB8fCBtID09PSAnbWltYXMnIHx8IG0gPT09ICdoeXBlcmlvbidcbiAgICAgICAgICApIGFzIE1vb25JZFtdKVxuICAgICAgICA6IFsnaWFwZXR1cyddLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgZGlzY292ZXJlZE1vb25zOiBbLi4uREVGQVVMVF9TQVZFLmRpc2NvdmVyZWRNb29uc10gfTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIGJlZm9yZSBjcmVhdGluZyBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHdpbmRvdy5zZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICBdKTtcbiAgfVxuXG4gIGNvbnN0IHNhdmVkID0gYXdhaXQgaHlkcmF0ZVNhdmUoKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgTXVzZXVtQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgaWYgKCF1aVJvb3QpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjdWktcm9vdCBjb250YWluZXInKTtcblxuICBsZXQgZ2FsbGVyeVNjZW5lOiBHYWxsZXJ5U2NlbmUgfCBudWxsID0gbnVsbDtcbiAgbGV0IG92ZXJsYXkhOiBPdmVybGF5TWFuYWdlcjtcblxuICBvdmVybGF5ID0gbmV3IE92ZXJsYXlNYW5hZ2VyKHVpUm9vdCwge1xuICAgIG9uU3RhcnRTaGlmdDogKCkgPT4ge1xuICAgICAgZ2FsbGVyeVNjZW5lPy5zdGFydFNoaWZ0KCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIGdhbGxlcnlTY2VuZT8uZW1pdEh1ZCgpO1xuICAgIH0sXG4gICAgb25PcGVuR3VpZGU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgZ2FsbGVyeVNjZW5lPy5zZXRNb2RhbFBhdXNlZCh0cnVlKTtcbiAgICAgIG92ZXJsYXkuc2hvd0ZpZWxkR3VpZGUoKTtcbiAgICB9LFxuICAgIG9uQ2xvc2VHdWlkZTogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBnYWxsZXJ5U2NlbmU/LnNldE1vZGFsUGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIG9uRGlzbWlzc0Rpc2NvdmVyeTogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBnYWxsZXJ5U2NlbmU/LnNldE1vZGFsUGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIG9uQ29udGludWVFbmRsZXNzOiAoKSA9PiB7XG4gICAgICBnYWxsZXJ5U2NlbmU/LmNvbnRpbnVlRW5kbGVzcygpO1xuICAgIH0sXG4gICAgb25SZXN0YXJ0U2hpZnQ6ICgpID0+IHtcbiAgICAgIGdhbGxlcnlTY2VuZT8uc3RhcnRTaGlmdCgpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGdhbGxlcnlTY2VuZSA9IG5ldyBHYWxsZXJ5U2NlbmUoe1xuICAgIGF1ZGlvLFxuICAgIGluaXRpYWxIaWdoU2NvcmU6IHNhdmVkLmhpZ2hTY29yZSxcbiAgICBpbml0aWFsQmVzdFN0cmVhazogc2F2ZWQuYmVzdFN0cmVhayxcbiAgICBvbkh1ZFVwZGF0ZTogKHNuYXApID0+IG92ZXJsYXkudXBkYXRlSHVkKHNuYXApLFxuICAgIG9uU2NlbmVSZWFkeTogKCkgPT4gb3ZlcmxheS5zZXRTY2VuZVJlYWR5KHRydWUpLFxuICAgIG9uU2hvd01vb25EaXNjb3Zlcnk6IChtb29uSWQpID0+IG92ZXJsYXkuc2hvd01vb25EaXNjb3ZlcnkobW9vbklkKSxcbiAgICBvblNob3dUb29sVW5sb2NrOiAodG9vbCkgPT4gb3ZlcmxheS5zaG93VG9vbFVubG9jayh0b29sKSxcbiAgICBvblNob3dSZXdpbmRIaW50OiAobW9vbklkLCBjdXN0b21IaW50KSA9PiBvdmVybGF5LnNob3dSZXdpbmRIaW50KG1vb25JZCwgY3VzdG9tSGludCksXG4gICAgb25TaGlmdENvbXBsZXRlOiAoc25hcCkgPT4gb3ZlcmxheS5zaG93U2hpZnRDb21wbGV0ZShzbmFwKSxcbiAgICBvbkNoZWNrcG9pbnRTYXZlOiAoc2NvcmUsIGJlc3RTdHJlYWssIHNvcnRlZERlbHRhLCBkaXNjb3ZlcmVkTW9vbnMpID0+IHtcbiAgICAgIHNhdmVkLmhpZ2hTY29yZSA9IE1hdGgubWF4KHNhdmVkLmhpZ2hTY29yZSwgc2NvcmUpO1xuICAgICAgc2F2ZWQuYmVzdFN0cmVhayA9IE1hdGgubWF4KHNhdmVkLmJlc3RTdHJlYWssIGJlc3RTdHJlYWspO1xuICAgICAgc2F2ZWQudG90YWxTb3J0ZWQgKz0gc29ydGVkRGVsdGE7XG4gICAgICBzYXZlZC5kaXNjb3ZlcmVkTW9vbnMgPSBBcnJheS5mcm9tKG5ldyBTZXQoWy4uLnNhdmVkLmRpc2NvdmVyZWRNb29ucywgLi4uZGlzY292ZXJlZE1vb25zXSkpO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHNhdmVkKTtcbiAgICB9LFxuICB9KTtcblxuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+ICh7IFtTQVZFX0tFWV06IHNhdmVkIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAsIGtleTogU0FWRV9LRVkgfVxuICApO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGUxMzJiJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW2dhbGxlcnlTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBnYWxsZXJ5U2NlbmU/LnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBnYWxsZXJ5U2NlbmU/LnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiAoXG4gICAgICAgIGdhbGxlcnlTY2VuZT8uZ2V0RGVidWdTdGF0ZSgpID8/IHtcbiAgICAgICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgICAgc3RyZWFrOiAwLFxuICAgICAgICAgIG11bHRpcGxpZXI6IDEsXG4gICAgICAgICAgc29ydGVkQ291bnQ6IDAsXG4gICAgICAgICAgdHV0b3JpYWxTdGVwOiAxLFxuICAgICAgICAgIGFjdGl2ZVNwZWNpbWVuczogMCxcbiAgICAgICAgICB1bmxvY2tlZFRvb2xzOiBbXSxcbiAgICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgcmFuazogJ0p1bmlvciBTdGFyZ2F6ZXInIH0sXG4gICAgICAgIH1cbiAgICAgICk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBpZiAoIWdhbGxlcnlTY2VuZSkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgICBnYWxsZXJ5U2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbGxlcnlTY2VuZT8uc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FsbGVyeVNjZW5lPy5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRTaGlmdCgpIHtcbiAgICAgIGdhbGxlcnlTY2VuZT8uc3RhcnRTaGlmdCgpO1xuICAgIH0sXG4gICAgc29ydEZyb250VG8oYmluSWQ6IEJpbklkKSB7XG4gICAgICByZXR1cm4gZ2FsbGVyeVNjZW5lPy5zb3J0RnJvbnRUbyhiaW5JZCkgPz8gZmFsc2U7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICBvdmVybGF5LmNsb3NlTW9kYWwoKTtcbiAgICAgIGdhbGxlcnlTY2VuZT8uc2V0TW9kYWxQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE11c2V1bUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzYXR1cm5fb2RkaXR5X21vb25zX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL211c2V1bV9jb3NtaWNfYmdtLm1wMycsXG4gICAgICAgIHBpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicsXG4gICAgICAgIGNvcnJlY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2NvcnJlY3Qud2F2JyxcbiAgICAgICAgcmV3aW5kOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZXdpbmQud2F2JyxcbiAgICAgICAgbGV2ZWx1cDogJ2Fzc2V0cy9hdWRpby9zZnhfbGV2ZWx1cC53YXYnLFxuICAgICAgICBzY2FuOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY2FuLndhdicsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb252ZXlvcl90aWNrLndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIGZhaWx1cmUgaXMgbm9uLWZhdGFsXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHBsYXlQaWNrdXAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwaWNrdXAnLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA4IH0pO1xuICB9XG5cbiAgcGxheUNvcnJlY3Qoc3RyZWFrOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByYXRlID0gTWF0aC5taW4oMS4yOCwgMC45NiArIHN0cmVhayAqIDAuMDQpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29ycmVjdCcsIHsgdm9sdW1lOiAwLjcyLCByYXRlIH0pO1xuICB9XG5cbiAgcGxheVJld2luZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3Jld2luZCcsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICB9XG5cbiAgcGxheUxldmVsVXAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsZXZlbHVwJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHBsYXlTY2FuKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2NhbicsIHsgdm9sdW1lOiAwLjYgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5VGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4yOCwgbWluR2FwTXM6IDMwMCB9KTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNdXNldW1BdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIEJJTlMsXG4gIERFVEVDVElWRV9UT09MUyxcbiAgZ2V0QmluQnlJZCxcbiAgZ2V0UmFua0ZvclNjb3JlLFxuICBNT09OX1BST0ZJTEVTLFxuICBTUEVDSU1FTl9DTFVFUyxcbn0gZnJvbSAnLi4vZGF0YS9zY2llbmNlRGF0YSc7XG5pbXBvcnQge1xuICBCaW5Db25maWcsXG4gIEJpbklkLFxuICBEZXRlY3RpdmVUb29sLFxuICBHYW1lU2NyZWVuLFxuICBIdWRTbmFwc2hvdCxcbiAgTW9vbklkLFxuICBTcGVjaW1lbkNsdWUsXG4gIFRvb2xJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbGxlcnlTY2VuZUhvb2tzIHtcbiAgYXVkaW86IE11c2V1bUF1ZGlvO1xuICBvbkh1ZFVwZGF0ZTogKHNuYXA6IEh1ZFNuYXBzaG90KSA9PiB2b2lkO1xuICBvblNjZW5lUmVhZHk6ICgpID0+IHZvaWQ7XG4gIG9uU2hvd01vb25EaXNjb3Zlcnk6IChtb29uSWQ6IE1vb25JZCkgPT4gdm9pZDtcbiAgb25TaG93VG9vbFVubG9jazogKHRvb2w6IERldGVjdGl2ZVRvb2wpID0+IHZvaWQ7XG4gIG9uU2hvd1Jld2luZEhpbnQ6IChtb29uSWQ6IE1vb25JZCwgY3VzdG9tSGludD86IHN0cmluZykgPT4gdm9pZDtcbiAgb25TaGlmdENvbXBsZXRlOiAoc25hcDogSHVkU25hcHNob3QpID0+IHZvaWQ7XG4gIG9uQ2hlY2twb2ludFNhdmU6IChzY29yZTogbnVtYmVyLCBiZXN0U3RyZWFrOiBudW1iZXIsIHNvcnRlZERlbHRhOiBudW1iZXIsIGRpc2NvdmVyZWRNb29uczogTW9vbklkW10pID0+IHZvaWQ7XG4gIGluaXRpYWxIaWdoU2NvcmU6IG51bWJlcjtcbiAgaW5pdGlhbEJlc3RTdHJlYWs6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwZWNpbWVuRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgY2x1ZTogU3BlY2ltZW5DbHVlO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBoYWxvOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBzZWxlY3RSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHNlbnNvclRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBiZWx0VDogbnVtYmVyOyAvLyAwLi4xIGFsb25nIGNvbnZleW9yIHRyYWNrXG4gIGRyYWdnaW5nOiBib29sZWFuO1xuICByZXNvbHZpbmc6IGJvb2xlYW47XG4gIHNwaW5TcGVlZDogbnVtYmVyO1xuICB3b2JibGVQaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQmluVmlldyB7XG4gIGNvbmZpZzogQmluQ29uZmlnO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgdGl0bGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGtleUJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBoaWdobGlnaHRlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFN0YXJEb3Qge1xuICBkb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR2FsbGVyeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBob29rcyE6IEdhbGxlcnlTY2VuZUhvb2tzO1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNhdHVybkJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJzOiBTdGFyRG90W10gPSBbXTtcbiAgcHJpdmF0ZSBiZWx0R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmVsdENoZXZyb25HcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZWx0SW50YWtlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJlbHRMb29wVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGd1aWRlQXJyb3dHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGJpbnM6IEJpblZpZXdbXSA9IFtdO1xuICBwcml2YXRlIHNwZWNpbWVuczogU3BlY2ltZW5FbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkU3BlY2ltZW5JZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbmV4dFNwZWNpbWVuSWQgPSAxO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGJlbHRMZWZ0WCA9IDEyMDtcbiAgcHJpdmF0ZSBiZWx0UmlnaHRYID0gMTE2MDtcbiAgcHJpdmF0ZSBiZWx0WSA9IDMwMDtcbiAgcHJpdmF0ZSBiZWx0SGVpZ2h0ID0gMTE2O1xuICBwcml2YXRlIHNwZWNpbWVuU2NhbGUgPSAwLjIzO1xuICBwcml2YXRlIGlzUG9ydHJhaXQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtb2RhbFBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgc29ydGVkQ291bnQgPSAwO1xuICBwcml2YXRlIHJlYWRvbmx5IHNoaWZ0R29hbCA9IDE1O1xuICBwcml2YXRlIGVuZGxlc3NNb2RlID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMTsgLy8gMSA9IElhcGV0dXMsIDIgPSBNaW1hcywgMyA9IEh5cGVyaW9uLCAwID0gY29tcGxldGVcbiAgcHJpdmF0ZSB1bmxvY2tlZFRvb2xzOiBUb29sSWRbXSA9IFtdO1xuICBwcml2YXRlIGRpc2NvdmVyZWRNb29uczogU2V0PE1vb25JZD4gPSBuZXcgU2V0KCk7XG5cbiAgcHJpdmF0ZSBiZWx0U2Nyb2xsT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSBzcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0TW9vblNwYXduZWQ6IE1vb25JZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFjdGl2ZURyYWdTcGVjaW1lbjogU3BlY2ltZW5FbnRpdHkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUga2V5SGFuZGxlcj86IChlOiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGhvb2tzOiBHYWxsZXJ5U2NlbmVIb29rcykge1xuICAgIHN1cGVyKHsga2V5OiAnR2FsbGVyeVNjZW5lJyB9KTtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuaG9va3MuaW5pdGlhbEhpZ2hTY29yZTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gdGhpcy5ob29rcy5pbml0aWFsQmVzdFN0cmVhaztcbiAgICB0aGlzLnNvcnRlZENvdW50ID0gMDtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIHRoaXMudW5sb2NrZWRUb29scyA9IFtdO1xuICAgIHRoaXMuZGlzY292ZXJlZE1vb25zID0gbmV3IFNldChbJ2lhcGV0dXMnXSk7XG4gICAgdGhpcy5zcGVjaW1lbnMgPSBbXTtcbiAgICB0aGlzLmJpbnMgPSBbXTtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFNwZWNpbWVuSWQgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlRHJhZ1NwZWNpbWVuID0gbnVsbDtcbiAgICB0aGlzLmJlbHRTY3JvbGxPZmZzZXQgPSAwO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDA7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID09PSB0cnVlO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ211c2V1bV9nYWxsZXJ5X2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tdXNldW1fZ2FsbGVyeV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vb25faWFwZXR1cycsICdhc3NldHMvc3ByaXRlcy9tb29uX2lhcGV0dXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb29uX21pbWFzJywgJ2Fzc2V0cy9zcHJpdGVzL21vb25fbWltYXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb29uX2h5cGVyaW9uJywgJ2Fzc2V0cy9zcHJpdGVzL21vb25faHlwZXJpb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXRlY3RpdmVfYmFkZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvZGV0ZWN0aXZlX2JhZGdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2F0dXJuX2dsb2JlJywgJ2Fzc2V0cy9zcHJpdGVzL3NhdHVybl9nbG9iZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICB0aGlzLnZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGltYWdlXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCAnbXVzZXVtX2dhbGxlcnlfYmcnKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFR3aW5rbGluZyBzdGFybGlnaHQgbGF5ZXJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM0OyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS4yLCAyLjgpO1xuICAgICAgY29uc3QgY29sb3IgPSBpICUgMyA9PT0gMCA/IDB4ZjVjODY5IDogaSAlIDMgPT09IDEgPyAweDU4ZDVmZiA6IDB4ZmZmN2U2O1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgdGhpcy52aWV3VyksXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIHRoaXMudmlld0gpLFxuICAgICAgICAgIHIsXG4gICAgICAgICAgY29sb3IsXG4gICAgICAgICAgMC42XG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDEpO1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgZG90LFxuICAgICAgICBiYXNlQWxwaGE6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjI1LCAwLjg1KSxcbiAgICAgICAgc3BlZWQ6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjEsIDIuOCksXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gRGVjb3JhdGl2ZSBmbG9hdGluZyBTYXR1cm4gbXVzZXVtIGdsb2JlIGJhZGdlXG4gICAgdGhpcy5zYXR1cm5CYWRnZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy52aWV3VyAtIDgwLCAxMjAsICdzYXR1cm5fZ2xvYmUnKVxuICAgICAgLnNldERlcHRoKDIpXG4gICAgICAuc2V0QWxwaGEoMC44OCk7XG5cbiAgICAvLyA0LiBDb252ZXlvciBiZWx0IGdyYXBoaWNzXG4gICAgdGhpcy5iZWx0R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuYmVsdENoZXZyb25HcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5ndWlkZUFycm93R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcblxuICAgIHRoaXMuYmVsdEludGFrZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NQRUNJTUVOIElOVEFLRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWM4NjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5iZWx0TG9vcFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NBRkUgUkVXSU5EIFx1MjFCQScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjOWRiMmUwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIC8vIDUuIERpYWdub3N0aWMgc29ydGluZyBiaW5zXG4gICAgdGhpcy5jcmVhdGVCaW5zKCk7XG5cbiAgICAvLyA2LiBHbG9iYWwgcG9pbnRlciBkcmFnICYgcmVsZWFzZSBoYW5kbGVyc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYWN0aXZlRHJhZ1NwZWNpbWVuIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1NpbVBhdXNlZCgpKSByZXR1cm47XG4gICAgICB0aGlzLmFjdGl2ZURyYWdTcGVjaW1lbi5jb250YWluZXIuc2V0UG9zaXRpb24ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy51cGRhdGVCaW5IaWdobGlnaHRzKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmFjdGl2ZURyYWdTcGVjaW1lbikgcmV0dXJuO1xuICAgICAgY29uc3Qgc3BlYyA9IHRoaXMuYWN0aXZlRHJhZ1NwZWNpbWVuO1xuICAgICAgdGhpcy5hY3RpdmVEcmFnU3BlY2ltZW4gPSBudWxsO1xuICAgICAgdGhpcy5maW5pc2hTcGVjaW1lbkRyYWcoc3BlYywgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgLy8gNy4gS2V5Ym9hcmQgc2hvcnRjdXRzICgxLCAyLCAzIGZvciBiaW5zLCBNIGZvciBtdXRlKVxuICAgIHRoaXMua2V5SGFuZGxlciA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltUGF1c2VkKCkpIHJldHVybjtcbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnNvcnRGcm9udFRvKCdkdXN0X2ljZScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5zb3J0RnJvbnRUbygnaW1wYWN0X29jZWFuJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLnNvcnRGcm9udFRvKCdjaGFvdGljX3R1bWJsZScpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleUhhbmRsZXIpO1xuXG4gICAgLy8gOC4gUmVzcG9uc2l2ZSByZXNpemUgbGlzdGVuZXJcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMua2V5SGFuZGxlcikge1xuICAgICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5SGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsIGxheW91dFxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG5cbiAgICAvLyBTcGF3biBhIGdlbnRsZSBkZWNvcmF0aXZlIHByZXZpZXcgc3BlY2ltZW4gb24gdGl0bGUgc2NyZWVuPyBObywga2VlcCB0aXRsZSBjbGVhbiBvdmVyIHRoZSBtdXNldW0gZ2FsbGVyeSFcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICB0aGlzLmhvb2tzLm9uU2NlbmVSZWFkeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCaW5zKCk6IHZvaWQge1xuICAgIHRoaXMuYmlucyA9IEJJTlMubWFwKChjZmcpID0+IHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgICBjb25zdCBnbG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTE0LCBgJHtjZmcuaWNvblN5bWJvbH0gJHtjZmcudGl0bGV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjdlNicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAyMjAgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAyMiwgY2ZnLnN1YnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiBjZmcuY29sb3JIZXgsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAyMjAgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGtleUJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYFske2NmZy5zaG9ydGN1dEtleX1dYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMxMjE4MzYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogY2ZnLmNvbG9ySGV4LFxuICAgICAgICAgIHBhZGRpbmc6IHsgbGVmdDogNiwgcmlnaHQ6IDYsIHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDIyMCwgMTIwLCAweGZmZmZmZiwgMC4wMDEpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltUGF1c2VkKCkpIHJldHVybjtcbiAgICAgICAgdGhpcy5ob29rcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNvcnRTZWxlY3RlZE9yRnJvbnRUbyhjZmcuaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBjb25zdCBiaW5WaWV3ID0gdGhpcy5iaW5zLmZpbmQoKGIpID0+IGIuY29uZmlnLmlkID09PSBjZmcuaWQpO1xuICAgICAgICBpZiAoYmluVmlldykge1xuICAgICAgICAgIGJpblZpZXcuaGlnaGxpZ2h0ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMucmVkcmF3QmluKGJpblZpZXcpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgY29uc3QgYmluVmlldyA9IHRoaXMuYmlucy5maW5kKChiKSA9PiBiLmNvbmZpZy5pZCA9PT0gY2ZnLmlkKTtcbiAgICAgICAgaWYgKGJpblZpZXcgJiYgIXRoaXMuYWN0aXZlRHJhZ1NwZWNpbWVuKSB7XG4gICAgICAgICAgYmluVmlldy5oaWdobGlnaHRlZCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMucmVkcmF3QmluKGJpblZpZXcpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbZ2xvdywgYmcsIHRpdGxlVGV4dCwgc3ViVGV4dCwga2V5QmFkZ2UsIGhpdFpvbmVdKTtcblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgY29uZmlnOiBjZmcsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmcsXG4gICAgICAgIGdsb3csXG4gICAgICAgIHRpdGxlVGV4dCxcbiAgICAgICAgc3ViVGV4dCxcbiAgICAgICAga2V5QmFkZ2UsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIHc6IDIyMCxcbiAgICAgICAgaDogMTIwLFxuICAgICAgICBoaWdobGlnaHRlZDogZmFsc2UsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHcpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgzMjAsIGgpO1xuICAgIHRoaXMuaXNQb3J0cmFpdCA9IHRoaXMudmlld0ggPiB0aGlzLnZpZXdXICogMS4wODtcblxuICAgIC8vIDEuIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh0aGlzLnZpZXdXIC8gMjA0OCwgdGhpcy52aWV3SCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gMi4gU2F0dXJuIGdsb2JlIG9ybmFtZW50XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld1cgPCA2NDAgfHwgdGhpcy52aWV3SCA8IDQ0MDtcbiAgICBjb25zdCBzYXR1cm5TY2FsZSA9IGNvbXBhY3QgPyAwLjE0IDogMC4yMTtcbiAgICB0aGlzLnNhdHVybkJhZGdlXG4gICAgICAuc2V0U2NhbGUoc2F0dXJuU2NhbGUpXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy52aWV3VyAtIChjb21wYWN0ID8gNDIgOiA3NiksIHRoaXMuaXNQb3J0cmFpdCA/IDEyOCA6IGNvbXBhY3QgPyA4OCA6IDExOClcbiAgICAgIC5zZXRWaXNpYmxlKCFjb21wYWN0IHx8IHRoaXMuaXNQb3J0cmFpdCk7XG5cbiAgICAvLyAzLiBDb252ZXlvciBiZWx0IGdlb21ldHJ5XG4gICAgY29uc3QgbWFyZ2luWCA9IE1hdGgubWF4KDE2LCBNYXRoLm1pbig2NCwgdGhpcy52aWV3VyAqIDAuMDUpKTtcbiAgICB0aGlzLmJlbHRMZWZ0WCA9IG1hcmdpblg7XG4gICAgdGhpcy5iZWx0UmlnaHRYID0gdGhpcy52aWV3VyAtIG1hcmdpblg7XG4gICAgY29uc3QgdG9wU2FmZSA9IGNvbXBhY3QgPyAxMTQgOiAxNDg7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGNvbXBhY3QgPyAxNiA6IDI0O1xuXG4gICAgaWYgKHRoaXMuaXNQb3J0cmFpdCkge1xuICAgICAgdGhpcy5iZWx0WSA9IE1hdGgubWF4KHRvcFNhZmUgKyA3MiwgdGhpcy52aWV3SCAqIDAuMzQpO1xuICAgICAgdGhpcy5iZWx0SGVpZ2h0ID0gTWF0aC5taW4oMTEwLCBNYXRoLm1heCg4OCwgdGhpcy52aWV3SCAqIDAuMTMpKTtcbiAgICAgIHRoaXMuc3BlY2ltZW5TY2FsZSA9IE1hdGgubWluKDAuMjQsIE1hdGgubWF4KDAuMTYsICh0aGlzLmJlbHRIZWlnaHQgKiAwLjk4KSAvIDUxMikpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBhdmFpbEggPSB0aGlzLnZpZXdIIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmU7XG4gICAgICB0aGlzLmJlbHRZID0gdG9wU2FmZSArIGF2YWlsSCAqIDAuMzQ7XG4gICAgICB0aGlzLmJlbHRIZWlnaHQgPSBNYXRoLm1pbigxMjYsIE1hdGgubWF4KDgyLCBhdmFpbEggKiAwLjI4KSk7XG4gICAgICB0aGlzLnNwZWNpbWVuU2NhbGUgPSBNYXRoLm1pbigwLjI2LCBNYXRoLm1heCgwLjE1LCAodGhpcy5iZWx0SGVpZ2h0ICogMS4wNikgLyA1MTIpKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdCZWx0QmFzZSgpO1xuICAgIHRoaXMuYmVsdEludGFrZVRleHQuc2V0UG9zaXRpb24odGhpcy5iZWx0TGVmdFggKyAxMCwgdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEhlaWdodCAvIDIgLSAxNCk7XG4gICAgdGhpcy5iZWx0TG9vcFRleHQuc2V0UG9zaXRpb24odGhpcy5iZWx0UmlnaHRYIC0gMTAsIHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIZWlnaHQgLyAyIC0gMTQpO1xuXG4gICAgLy8gNC4gTGF5b3V0IDMgZGlhZ25vc3RpYyBzb3J0aW5nIGJpbnNcbiAgICBpZiAodGhpcy5pc1BvcnRyYWl0KSB7XG4gICAgICAvLyBTdGFjayAzIHNwYWNpb3VzIGhvcml6b250YWwgZ2F0ZSBiYXJzIGluIHBvcnRyYWl0IG1vZGUgZm9yIHN1cGVyIGVhc3kgdGh1bWIgdGFwcGluZyFcbiAgICAgIGNvbnN0IGJpblcgPSBNYXRoLm1pbigzNjAsIHRoaXMudmlld1cgLSAyOCk7XG4gICAgICBjb25zdCBzdGFydFkgPSB0aGlzLmJlbHRZICsgdGhpcy5iZWx0SGVpZ2h0IC8gMiArIDU0O1xuICAgICAgY29uc3QgYXZhaWxCaW5IID0gTWF0aC5tYXgoMjEwLCB0aGlzLnZpZXdIIC0gc3RhcnRZIC0gYm90dG9tU2FmZSk7XG4gICAgICBjb25zdCBnYXAgPSAxMjtcbiAgICAgIGNvbnN0IGJpbkggPSBNYXRoLm1pbigxMDYsIE1hdGgubWF4KDY2LCAoYXZhaWxCaW5IIC0gZ2FwICogMikgLyAzKSk7XG5cbiAgICAgIHRoaXMuYmlucy5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICAgICAgYi53ID0gYmluVztcbiAgICAgICAgYi5oID0gYmluSDtcbiAgICAgICAgYi54ID0gdGhpcy52aWV3VyAvIDI7XG4gICAgICAgIGIueSA9IHN0YXJ0WSArIGJpbkggLyAyICsgaWR4ICogKGJpbkggKyBnYXApO1xuICAgICAgICB0aGlzLmFwcGx5QmluTGF5b3V0KGIsIHRydWUpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIDMgc2lkZS1ieS1zaWRlIG11c2V1bSBzb3J0aW5nIGdhdGVzIGJlbG93IGNvbnZleW9yIGJlbHRcbiAgICAgIGNvbnN0IGdhcCA9IE1hdGgubWF4KDEyLCBNYXRoLm1pbigyNiwgdGhpcy52aWV3VyAqIDAuMDIpKTtcbiAgICAgIGNvbnN0IHRvdGFsVyA9IE1hdGgubWluKDEwODAsIHRoaXMudmlld1cgLSBtYXJnaW5YICogMik7XG4gICAgICBjb25zdCBiaW5XID0gKHRvdGFsVyAtIGdhcCAqIDIpIC8gMztcbiAgICAgIGNvbnN0IGJpblRvcCA9IHRoaXMuYmVsdFkgKyB0aGlzLmJlbHRIZWlnaHQgLyAyICsgKGNvbXBhY3QgPyAyNiA6IDQ0KTtcbiAgICAgIGNvbnN0IGJpbkggPSBNYXRoLm1pbigxNTAsIE1hdGgubWF4KDg4LCB0aGlzLnZpZXdIIC0gYmluVG9wIC0gYm90dG9tU2FmZSkpO1xuICAgICAgY29uc3Qgc3RhcnRYID0gKHRoaXMudmlld1cgLSB0b3RhbFcpIC8gMjtcblxuICAgICAgdGhpcy5iaW5zLmZvckVhY2goKGIsIGlkeCkgPT4ge1xuICAgICAgICBiLncgPSBiaW5XO1xuICAgICAgICBiLmggPSBiaW5IO1xuICAgICAgICBiLnggPSBzdGFydFggKyBiaW5XIC8gMiArIGlkeCAqIChiaW5XICsgZ2FwKTtcbiAgICAgICAgYi55ID0gYmluVG9wICsgYmluSCAvIDI7XG4gICAgICAgIHRoaXMuYXBwbHlCaW5MYXlvdXQoYiwgZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNS4gUmVwb3NpdGlvbiBleGlzdGluZyBzcGVjaW1lbnMgY2xlYW5seSBvbnRvIHJlc2l6ZWQgYmVsdFxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwZWNpbWVucykge1xuICAgICAgaWYgKCFzLmRyYWdnaW5nICYmICFzLnJlc29sdmluZykge1xuICAgICAgICBzLmNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmJlbHRUVG9YKHMuYmVsdFQpLCB0aGlzLmJlbHRZKTtcbiAgICAgIH1cbiAgICAgIHMuc3ByaXRlLnNldFNjYWxlKHRoaXMuc3BlY2ltZW5TY2FsZSk7XG4gICAgICBjb25zdCBoYWxvUiA9ICg1MTIgKiB0aGlzLnNwZWNpbWVuU2NhbGUpICogMC40MjtcbiAgICAgIHMuaGFsby5zZXRSYWRpdXMoaGFsb1IpO1xuICAgICAgcy5zZWxlY3RSaW5nLnNldFJhZGl1cyhoYWxvUiArIDYpO1xuICAgICAgY29uc3QgbGFiZWxZID0gaGFsb1IgKyAxNDtcbiAgICAgIHMubGFiZWxUZXh0LnNldFBvc2l0aW9uKDAsIGxhYmVsWSk7XG4gICAgICBzLnNlbnNvclRleHQuc2V0UG9zaXRpb24oMCwgLWhhbG9SIC0gMTQpO1xuICAgICAgdGhpcy5yZWRyYXdTcGVjaW1lbkxhYmVsQmcocyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUJpbkxheW91dChiOiBCaW5WaWV3LCBzdGFja2VkUG9ydHJhaXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihiLngsIGIueSk7XG4gICAgYi5oaXRab25lLnNldFNpemUoYi53LCBiLmgpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IGIuaCA8IDkyIHx8IGIudyA8IDIxMDtcbiAgICBjb25zdCB0aXRsZVNpemUgPSBzdGFja2VkUG9ydHJhaXQgPyAxOCA6IGNvbXBhY3QgPyAxNSA6IDIwO1xuICAgIGNvbnN0IHN1YlNpemUgPSBzdGFja2VkUG9ydHJhaXQgPyAxMyA6IGNvbXBhY3QgPyAxMS41IDogMTMuNTtcblxuICAgIGIudGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7dGl0bGVTaXplfXB4YClcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGIudyAtIDI4KVxuICAgICAgLnNldFRleHQoYi53IDwgMTkwID8gYi5jb25maWcuc2hvcnRUaXRsZSA6IGIuY29uZmlnLnRpdGxlKVxuICAgICAgLnNldFBvc2l0aW9uKDAsIHN0YWNrZWRQb3J0cmFpdCA/IC0xMiA6IC0xNSk7XG5cbiAgICBiLnN1YlRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtzdWJTaXplfXB4YClcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGIudyAtIDI0KVxuICAgICAgLnNldFBvc2l0aW9uKDAsIHN0YWNrZWRQb3J0cmFpdCA/IDE0IDogMjApO1xuXG4gICAgYi5rZXlCYWRnZVxuICAgICAgLnNldFZpc2libGUoIXRoaXMuaXNDb2Fyc2VQb2ludGVyICYmICFzdGFja2VkUG9ydHJhaXQpXG4gICAgICAuc2V0UG9zaXRpb24oYi53IC8gMiAtIDEwLCAtYi5oIC8gMiArIDEwKTtcblxuICAgIHRoaXMucmVkcmF3QmluKGIpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdCaW4oYjogQmluVmlldyk6IHZvaWQge1xuICAgIGNvbnN0IGh3ID0gYi53IC8gMjtcbiAgICBjb25zdCBoaCA9IGIuaCAvIDI7XG4gICAgY29uc3QgcmFkaXVzID0gMTg7XG5cbiAgICBiLmdsb3cuY2xlYXIoKTtcbiAgICBpZiAoYi5oaWdobGlnaHRlZCkge1xuICAgICAgYi5nbG93LmxpbmVTdHlsZSg2LCBiLmNvbmZpZy5jb2xvck51bSwgMC40NSk7XG4gICAgICBiLmdsb3cuc3Ryb2tlUm91bmRlZFJlY3QoLWh3IC0gMywgLWhoIC0gMywgYi53ICsgNiwgYi5oICsgNiwgcmFkaXVzICsgMyk7XG4gICAgfVxuXG4gICAgYi5iZy5jbGVhcigpO1xuICAgIGIuYmcuZmlsbFN0eWxlKGIuY29uZmlnLmRhcmtCZ051bSwgYi5oaWdobGlnaHRlZCA/IDAuOTYgOiAwLjg4KTtcbiAgICBiLmJnLmZpbGxSb3VuZGVkUmVjdCgtaHcsIC1oaCwgYi53LCBiLmgsIHJhZGl1cyk7XG5cbiAgICAvLyBUb3AgYWNjZW50IGJyYXNzL2NvbG9yIGJhclxuICAgIGIuYmcuZmlsbFN0eWxlKGIuY29uZmlnLmNvbG9yTnVtLCBiLmhpZ2hsaWdodGVkID8gMC45NSA6IDAuNzIpO1xuICAgIGIuYmcuZmlsbFJvdW5kZWRSZWN0KC1odyArIDE0LCAtaGggKyA2LCBiLncgLSAyOCwgNSwgMyk7XG5cbiAgICAvLyBPdXRlciBicmFzcy9jb2xvciBmcmFtZVxuICAgIGIuYmcubGluZVN0eWxlKGIuaGlnaGxpZ2h0ZWQgPyAzLjUgOiAyLjIsIGIuY29uZmlnLmNvbG9yTnVtLCBiLmhpZ2hsaWdodGVkID8gMSA6IDAuOCk7XG4gICAgYi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcsIC1oaCwgYi53LCBiLmgsIHJhZGl1cyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCZWx0QmFzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iZWx0R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgbGVmdCA9IHRoaXMuYmVsdExlZnRYO1xuICAgIGNvbnN0IHdpZHRoID0gdGhpcy5iZWx0UmlnaHRYIC0gdGhpcy5iZWx0TGVmdFg7XG4gICAgY29uc3QgdG9wID0gdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEhlaWdodCAvIDI7XG5cbiAgICAvLyBPdXRlciBicmFzcyByYWlsIHNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MDkwZDIyLCAwLjg1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0IC0gNCwgdG9wIC0gNiwgd2lkdGggKyA4LCB0aGlzLmJlbHRIZWlnaHQgKyAxMiwgMjApO1xuXG4gICAgLy8gVHJhY2sgYmVkXG4gICAgZy5maWxsU3R5bGUoMHgxNjIwNDcsIDAuOTIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgd2lkdGgsIHRoaXMuYmVsdEhlaWdodCwgMTYpO1xuXG4gICAgLy8gQnJhc3MgZ3VpZGUgcmFpbHMgdG9wIGFuZCBib3R0b21cbiAgICBnLmxpbmVTdHlsZSgzLCAweGQ5YTg0ZSwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnQsIHRvcCwgd2lkdGgsIHRoaXMuYmVsdEhlaWdodCwgMTYpO1xuXG4gICAgZy5saW5lU3R5bGUoMS41LCAweGY1Yzg2OSwgMC4zNSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhsZWZ0ICsgMTYsIHRoaXMuYmVsdFkpO1xuICAgIGcubGluZVRvKGxlZnQgKyB3aWR0aCAtIDE2LCB0aGlzLmJlbHRZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JlbHRDaGV2cm9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iZWx0Q2hldnJvbkdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHNwYWNpbmcgPSA0NjtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5iZWx0TGVmdFggKyAxODtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuYmVsdFJpZ2h0WCAtIDE4O1xuICAgIGNvbnN0IGhhbGZIID0gdGhpcy5iZWx0SGVpZ2h0ICogMC4yODtcbiAgICBjb25zdCBvZmZzZXQgPSB0aGlzLmJlbHRTY3JvbGxPZmZzZXQgJSBzcGFjaW5nO1xuXG4gICAgZy5saW5lU3R5bGUoMi41LCAweDNjZDZjOCwgMC4yNCk7XG4gICAgZm9yIChsZXQgeCA9IGxlZnQgKyBvZmZzZXQ7IHggPCByaWdodDsgeCArPSBzcGFjaW5nKSB7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeCAtIDgsIHRoaXMuYmVsdFkgLSBoYWxmSCk7XG4gICAgICBnLmxpbmVUbyh4ICsgNiwgdGhpcy5iZWx0WSk7XG4gICAgICBnLmxpbmVUbyh4IC0gOCwgdGhpcy5iZWx0WSArIGhhbGZIKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1R1dG9yaWFsR3VpZGVBcnJvdygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ndWlkZUFycm93R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudHV0b3JpYWxTdGVwID09PSAwIHx8IHRoaXMuaXNTaW1QYXVzZWQoKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNwZWNpbWVucy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHNwZWMgPSB0aGlzLnNwZWNpbWVuc1swXTtcbiAgICBpZiAoc3BlYy5kcmFnZ2luZyB8fCBzcGVjLnJlc29sdmluZykgcmV0dXJuO1xuXG4gICAgY29uc3QgdGFyZ2V0QmluID0gdGhpcy5iaW5zLmZpbmQoKGIpID0+IGIuY29uZmlnLmlkID09PSBzcGVjLmNsdWUuY29ycmVjdEJpbik7XG4gICAgaWYgKCF0YXJnZXRCaW4pIHJldHVybjtcblxuICAgIGNvbnN0IHN4ID0gc3BlYy5jb250YWluZXIueDtcbiAgICBjb25zdCBzeSA9IHNwZWMuY29udGFpbmVyLnkgKyAzODtcbiAgICBjb25zdCB0eCA9IHRhcmdldEJpbi54O1xuICAgIGNvbnN0IHR5ID0gdGFyZ2V0QmluLnkgLSB0YXJnZXRCaW4uaCAvIDIgLSA2O1xuXG4gICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUuMik7XG4gICAgZy5saW5lU3R5bGUoMywgdGFyZ2V0QmluLmNvbmZpZy5jb2xvck51bSwgcHVsc2UpO1xuXG4gICAgLy8gRG90dGVkL2Rhc2hlZCBndWlkZSBsaW5lIGZyb20gc3BlY2ltZW4gdG8gdGFyZ2V0IGJpblxuICAgIGNvbnN0IHN0ZXBzID0gOTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQwID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgdDEgPSAoaSArIDAuNTUpIC8gc3RlcHM7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oUGhhc2VyLk1hdGguTGluZWFyKHN4LCB0eCwgdDApLCBQaGFzZXIuTWF0aC5MaW5lYXIoc3ksIHR5LCB0MCkpO1xuICAgICAgZy5saW5lVG8oUGhhc2VyLk1hdGguTGluZWFyKHN4LCB0eCwgdDEpLCBQaGFzZXIuTWF0aC5MaW5lYXIoc3ksIHR5LCB0MSkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gU21hbGwgYXJyb3doZWFkIGF0IHRhcmdldCBiaW5cbiAgICBnLmZpbGxTdHlsZSh0YXJnZXRCaW4uY29uZmlnLmNvbG9yTnVtLCBwdWxzZSk7XG4gICAgZy5maWxsVHJpYW5nbGUodHgsIHR5ICsgNiwgdHggLSA4LCB0eSAtIDcsIHR4ICsgOCwgdHkgLSA3KTtcbiAgfVxuXG4gIHByaXZhdGUgYmVsdFRUb1godDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBwYWQgPSBNYXRoLm1heCg0NiwgdGhpcy5iZWx0SGVpZ2h0ICogMC40NSk7XG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmJlbHRMZWZ0WCArIHBhZCwgdGhpcy5iZWx0UmlnaHRYIC0gcGFkLCB0KTtcbiAgfVxuXG4gIC8vIC0tLSBQdWJsaWMgR2FtZSBMaWZlY3ljbGUgQVBJIC0tLVxuXG4gIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5ob29rcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheUNsaWNrKCk7XG5cbiAgICB0aGlzLmNsZWFyU3BlY2ltZW5zKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc29ydGVkQ291bnQgPSAwO1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgdGhpcy51bmxvY2tlZFRvb2xzID0gW107XG4gICAgdGhpcy5kaXNjb3ZlcmVkTW9vbnMgPSBuZXcgU2V0KFsnaWFwZXR1cyddKTtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRTcGVjaW1lbklkID0gbnVsbDtcblxuICAgIC8vIFNwYXduIHR1dG9yaWFsIHNwZWNpbWVuICMxIChJYXBldHVzKVxuICAgIHRoaXMuc3Bhd25TcGVjaW1lbkZvck1vb24oJ2lhcGV0dXMnLCAwLjE2KTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIGNvbnRpbnVlRW5kbGVzcygpOiB2b2lkIHtcbiAgICB0aGlzLmhvb2tzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSB0cnVlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjY7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBzZXRNb2RhbFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gcGF1c2VkO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcGF1c2VkO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpc1NpbVBhdXNlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5wYXVzZWQgfHwgdGhpcy5tb2RhbFBhdXNlZDtcbiAgfVxuXG4gIC8vIC0tLSBTcGVjaW1lbiBTcGF3bmluZyAmIEludGVyYWN0aW9uIC0tLVxuXG4gIHByaXZhdGUgc3Bhd25TcGVjaW1lbkZvck1vb24obW9vbklkOiBNb29uSWQsIHN0YXJ0VCA9IDApOiBTcGVjaW1lbkVudGl0eSB7XG4gICAgY29uc3QgdmFyaWFudHMgPSBTUEVDSU1FTl9DTFVFUy5maWx0ZXIoKGMpID0+IGMubW9vbklkID09PSBtb29uSWQpO1xuICAgIGNvbnN0IGNsdWUgPSB2YXJpYW50c1tQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHZhcmlhbnRzLmxlbmd0aCAtIDEpXTtcbiAgICBjb25zdCBwcm9maWxlID0gTU9PTl9QUk9GSUxFU1ttb29uSWRdO1xuXG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5iZWx0VFRvWChzdGFydFQpO1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihzdGFydFgsIHRoaXMuYmVsdFkpLnNldERlcHRoKDIwKTtcblxuICAgIGNvbnN0IGhhbG9SID0gNTEyICogdGhpcy5zcGVjaW1lblNjYWxlICogMC40MjtcbiAgICBjb25zdCBoYWxvID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgaGFsb1IsIHByb2ZpbGUuYWNjZW50TnVtLCB0aGlzLnVubG9ja2VkVG9vbHMuaW5jbHVkZXMoJ3RoZXJtYWxfaW1hZ2VyJykgPyAwLjI4IDogMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZShcbiAgICAgICAgMyxcbiAgICAgICAgcHJvZmlsZS5hY2NlbnROdW0sXG4gICAgICAgIHRoaXMudW5sb2NrZWRUb29scy5pbmNsdWRlcygndGhlcm1hbF9pbWFnZXInKSA/IDAuOSA6IDBcbiAgICAgICk7XG5cbiAgICBjb25zdCBzZWxlY3RSaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgaGFsb1IgKyA2LCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLjUsIDB4ZmZlNDljLCAwKTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgcHJvZmlsZS5zcHJpdGVLZXkpXG4gICAgICAuc2V0U2NhbGUodGhpcy5zcGVjaW1lblNjYWxlKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnN0IGxhYmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCBoYWxvUiArIDE0LCBjbHVlLnNob3J0TGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMi41cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY3ZTYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBzZW5zb3JUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1oYWxvUiAtIDE0LCB0aGlzLmdldFNlbnNvclJlYWRvdXQoY2x1ZSksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjOGNmNWVjJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMSwgMjAsIDQ2LCAwLjg4KScsXG4gICAgICAgIHBhZGRpbmc6IHsgbGVmdDogNiwgcmlnaHQ6IDYsIHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgc2Vuc29yVGV4dC5zZXRWaXNpYmxlKHRoaXMuZ2V0U2Vuc29yUmVhZG91dChjbHVlKS5sZW5ndGggPiAwKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2hhbG8sIHNlbGVjdFJpbmcsIHNwcml0ZSwgbGFiZWxCZywgbGFiZWxUZXh0LCBzZW5zb3JUZXh0XSk7XG5cbiAgICBjb25zdCBlbnRpdHk6IFNwZWNpbWVuRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFNwZWNpbWVuSWQrKyxcbiAgICAgIGNsdWUsXG4gICAgICBjb250YWluZXIsXG4gICAgICBzcHJpdGUsXG4gICAgICBoYWxvLFxuICAgICAgc2VsZWN0UmluZyxcbiAgICAgIGxhYmVsQmcsXG4gICAgICBsYWJlbFRleHQsXG4gICAgICBzZW5zb3JUZXh0LFxuICAgICAgYmVsdFQ6IHN0YXJ0VCxcbiAgICAgIGRyYWdnaW5nOiBmYWxzZSxcbiAgICAgIHJlc29sdmluZzogZmFsc2UsXG4gICAgICBzcGluU3BlZWQ6IG1vb25JZCA9PT0gJ2h5cGVyaW9uJyA/IDEuNTUgOiBtb29uSWQgPT09ICdpYXBldHVzJyA/IDAuMjIgOiAwLjA4LFxuICAgICAgd29iYmxlUGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgfTtcblxuICAgIHRoaXMucmVkcmF3U3BlY2ltZW5MYWJlbEJnKGVudGl0eSk7XG5cbiAgICBzcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltUGF1c2VkKCkgfHwgZW50aXR5LnJlc29sdmluZykgcmV0dXJuO1xuICAgICAgdGhpcy5ob29rcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5ob29rcy5hdWRpby5wbGF5UGlja3VwKCk7XG4gICAgICB0aGlzLnNlbGVjdFNwZWNpbWVuKGVudGl0eS5pZCk7XG4gICAgICBlbnRpdHkuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5hY3RpdmVEcmFnU3BlY2ltZW4gPSBlbnRpdHk7XG4gICAgICBlbnRpdHkuY29udGFpbmVyLnNldERlcHRoKDM1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGVudGl0eS5jb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogMS4xMixcbiAgICAgICAgc2NhbGVZOiAxLjEyLFxuICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgZW50aXR5LmNvbnRhaW5lci5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnVwZGF0ZUJpbkhpZ2hsaWdodHMocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgLy8gU3VidGxlIHBvcC1pbiBhbmltYXRpb25cbiAgICBjb250YWluZXIuc2V0U2NhbGUoMC40KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgc2NhbGVYOiAxLFxuICAgICAgc2NhbGVZOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zcGVjaW1lbnMucHVzaChlbnRpdHkpO1xuICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheVRpY2soKTtcblxuICAgIC8vIEF1dG8tc2VsZWN0IGZpcnN0IHNwZWNpbWVuIGlmIG5vbmUgc2VsZWN0ZWRcbiAgICBpZiAodGhpcy5zZWxlY3RlZFNwZWNpbWVuSWQgPT09IG51bGwpIHtcbiAgICAgIHRoaXMuc2VsZWN0U3BlY2ltZW4oZW50aXR5LmlkKTtcbiAgICB9XG5cbiAgICByZXR1cm4gZW50aXR5O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZW5zb3JSZWFkb3V0KGNsdWU6IFNwZWNpbWVuQ2x1ZSk6IHN0cmluZyB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWRUb29scy5pbmNsdWRlcygndGhlcm1hbF9pbWFnZXInKSkgcmV0dXJuIGNsdWUudGhlcm1hbFJlYWRvdXQ7XG4gICAgaWYgKHRoaXMudW5sb2NrZWRUb29scy5pbmNsdWRlcygndGlkYWxfc2Vuc29yJykpIHJldHVybiBjbHVlLnRpZGFsUmVhZG91dDtcbiAgICBpZiAodGhpcy51bmxvY2tlZFRvb2xzLmluY2x1ZGVzKCdzcGVjdHJvc2NvcHknKSkgcmV0dXJuIGNsdWUuc3BlY3Ryb1JlYWRvdXQ7XG4gICAgcmV0dXJuICcnO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoU3BlY2ltZW5TZW5zb3JzKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhc1RoZXJtYWwgPSB0aGlzLnVubG9ja2VkVG9vbHMuaW5jbHVkZXMoJ3RoZXJtYWxfaW1hZ2VyJyk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BlY2ltZW5zKSB7XG4gICAgICBjb25zdCByZWFkb3V0ID0gdGhpcy5nZXRTZW5zb3JSZWFkb3V0KHMuY2x1ZSk7XG4gICAgICBzLnNlbnNvclRleHQuc2V0VGV4dChyZWFkb3V0KS5zZXRWaXNpYmxlKHJlYWRvdXQubGVuZ3RoID4gMCk7XG4gICAgICBjb25zdCBwcm9maWxlID0gTU9PTl9QUk9GSUxFU1tzLmNsdWUubW9vbklkXTtcbiAgICAgIHMuaGFsby5zZXRGaWxsU3R5bGUocHJvZmlsZS5hY2NlbnROdW0sIGhhc1RoZXJtYWwgPyAwLjI4IDogMCk7XG4gICAgICBzLmhhbG8uc2V0U3Ryb2tlU3R5bGUoMywgcHJvZmlsZS5hY2NlbnROdW0sIGhhc1RoZXJtYWwgPyAwLjkgOiAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1NwZWNpbWVuTGFiZWxCZyhzOiBTcGVjaW1lbkVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IHBhZFggPSA4O1xuICAgIGNvbnN0IHBhZFkgPSA0O1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCg4Miwgcy5sYWJlbFRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgaCA9IHMubGFiZWxUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuICAgIHMubGFiZWxCZy5jbGVhcigpO1xuICAgIHMubGFiZWxCZy5maWxsU3R5bGUoMHgwZDE0MzMsIDAuOSk7XG4gICAgcy5sYWJlbEJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIHMubGFiZWxUZXh0LnkgLSBoIC8gMiwgdywgaCwgOCk7XG4gICAgcy5sYWJlbEJnLmxpbmVTdHlsZSgxLjUsIDB4ZDlhODRlLCAwLjc4KTtcbiAgICBzLmxhYmVsQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCBzLmxhYmVsVGV4dC55IC0gaCAvIDIsIHcsIGgsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RTcGVjaW1lbihpZDogbnVtYmVyIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRTcGVjaW1lbklkID0gaWQ7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BlY2ltZW5zKSB7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHMuaWQgPT09IGlkO1xuICAgICAgcy5zZWxlY3RSaW5nLnNldFN0cm9rZVN0eWxlKDMuNSwgMHhmZmU0OWMsIHNlbGVjdGVkID8gMC45NSA6IDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQmluSGlnaGxpZ2h0cyhweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmlucykge1xuICAgICAgY29uc3QgaW5zaWRlID1cbiAgICAgICAgcHggPj0gYi54IC0gYi53IC8gMiAmJlxuICAgICAgICBweCA8PSBiLnggKyBiLncgLyAyICYmXG4gICAgICAgIHB5ID49IGIueSAtIGIuaCAvIDIgJiZcbiAgICAgICAgcHkgPD0gYi55ICsgYi5oIC8gMjtcbiAgICAgIGlmIChiLmhpZ2hsaWdodGVkICE9PSBpbnNpZGUpIHtcbiAgICAgICAgYi5oaWdobGlnaHRlZCA9IGluc2lkZTtcbiAgICAgICAgdGhpcy5yZWRyYXdCaW4oYik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckJpbkhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmlucykge1xuICAgICAgaWYgKGIuaGlnaGxpZ2h0ZWQpIHtcbiAgICAgICAgYi5oaWdobGlnaHRlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlZHJhd0JpbihiKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNwZWNpbWVuRHJhZyhzcGVjOiBTcGVjaW1lbkVudGl0eSwgcHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIHNwZWMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICBzcGVjLmNvbnRhaW5lci5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5jbGVhckJpbkhpZ2hsaWdodHMoKTtcblxuICAgIGNvbnN0IHRhcmdldEJpbiA9IHRoaXMuYmlucy5maW5kKFxuICAgICAgKGIpID0+XG4gICAgICAgIHB4ID49IGIueCAtIGIudyAvIDIgLSAxMiAmJlxuICAgICAgICBweCA8PSBiLnggKyBiLncgLyAyICsgMTIgJiZcbiAgICAgICAgcHkgPj0gYi55IC0gYi5oIC8gMiAtIDEyICYmXG4gICAgICAgIHB5IDw9IGIueSArIGIuaCAvIDIgKyAxMlxuICAgICk7XG5cbiAgICBpZiAodGFyZ2V0QmluKSB7XG4gICAgICB0aGlzLmV2YWx1YXRlU29ydChzcGVjLCB0YXJnZXRCaW4uY29uZmlnLmlkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRHJvcHBlZCBvdXRzaWRlIGEgYmluIC0+IGdlbnRseSBzbmFwIGJhY2sgdG8gYmVsdCAoa2VlcHMgc3BlY2ltZW4gc2VsZWN0ZWQgZm9yIHRhcC10by1zb3J0ISlcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHNwZWMuY29udGFpbmVyLFxuICAgICAgICB4OiB0aGlzLmJlbHRUVG9YKHNwZWMuYmVsdFQpLFxuICAgICAgICB5OiB0aGlzLmJlbHRZLFxuICAgICAgICBzY2FsZVg6IDEsXG4gICAgICAgIHNjYWxlWTogMSxcbiAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzb3J0U2VsZWN0ZWRPckZyb250VG8oYmluSWQ6IEJpbklkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1NpbVBhdXNlZCgpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5zcGVjaW1lbnMuZmlsdGVyKChzKSA9PiAhcy5yZXNvbHZpbmcgJiYgIXMuZHJhZ2dpbmcpO1xuICAgIGlmIChhY3RpdmUubGVuZ3RoID09PSAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICBsZXQgdGFyZ2V0ID0gYWN0aXZlLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuc2VsZWN0ZWRTcGVjaW1lbklkKTtcbiAgICBpZiAoIXRhcmdldCkge1xuICAgICAgLy8gUGljayBmcm9udC1tb3N0IHNwZWNpbWVuIG9uIGNvbnZleW9yXG4gICAgICB0YXJnZXQgPSBhY3RpdmUucmVkdWNlKChiZXN0LCBjdXIpID0+IChjdXIuYmVsdFQgPiBiZXN0LmJlbHRUID8gY3VyIDogYmVzdCksIGFjdGl2ZVswXSk7XG4gICAgfVxuICAgIHRoaXMuZXZhbHVhdGVTb3J0KHRhcmdldCwgYmluSWQpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgc29ydEZyb250VG8oYmluSWQ6IEJpbklkKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc29ydFNlbGVjdGVkT3JGcm9udFRvKGJpbklkKTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVTb3J0KHNwZWM6IFNwZWNpbWVuRW50aXR5LCBjaG9zZW5CaW5JZDogQmluSWQpOiB2b2lkIHtcbiAgICBpZiAoc3BlYy5yZXNvbHZpbmcpIHJldHVybjtcbiAgICBzcGVjLnJlc29sdmluZyA9IHRydWU7XG4gICAgY29uc3QgYmluVmlldyA9IHRoaXMuYmlucy5maW5kKChiKSA9PiBiLmNvbmZpZy5pZCA9PT0gY2hvc2VuQmluSWQpO1xuICAgIGlmICghYmluVmlldykge1xuICAgICAgc3BlYy5yZXNvbHZpbmcgPSBmYWxzZTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc3BlYy5jbHVlLmNvcnJlY3RCaW4gPT09IGNob3NlbkJpbklkKSB7XG4gICAgICAvLyBDT1JSRUNUIERJQUdOT1NJUyFcbiAgICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgICBpZiAodGhpcy5zdHJlYWsgPiB0aGlzLmJlc3RTdHJlYWspIHRoaXMuYmVzdFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuICAgICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0TXVsdGlwbGllcigpO1xuICAgICAgY29uc3QgZ2FpbmVkID0gMTAwICogbXVsdDtcbiAgICAgIGNvbnN0IHByZXZSYW5rID0gZ2V0UmFua0ZvclNjb3JlKHRoaXMuc2NvcmUpLnRpdGxlO1xuICAgICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB0aGlzLnNvcnRlZENvdW50ICs9IDE7XG4gICAgICBjb25zdCBuZXh0UmFuayA9IGdldFJhbmtGb3JTY29yZSh0aGlzLnNjb3JlKS50aXRsZTtcblxuICAgICAgaWYgKG5leHRSYW5rICE9PSBwcmV2UmFuaykge1xuICAgICAgICB0aGlzLmhvb2tzLmF1ZGlvLnBsYXlMZXZlbFVwKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhvb2tzLmF1ZGlvLnBsYXlDb3JyZWN0KHRoaXMuc3RyZWFrKTtcbiAgICAgIH1cblxuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTQpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBpZ25vcmVcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHbGlkZSBpbnRvIGJpbiAmIGJ1cnN0IHN0YXJzXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcGVjLmNvbnRhaW5lcixcbiAgICAgICAgeDogYmluVmlldy54LFxuICAgICAgICB5OiBiaW5WaWV3LnksXG4gICAgICAgIHNjYWxlWDogMC4zNSxcbiAgICAgICAgc2NhbGVZOiAwLjM1LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZUluJyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMucmVtb3ZlU3BlY2ltZW4oc3BlYyk7XG4gICAgICAgICAgdGhpcy5zcGF3blN1Y2Nlc3NCdXJzdChiaW5WaWV3LngsIGJpblZpZXcueSwgYmluVmlldy5jb25maWcuY29sb3JOdW0pO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgICBiaW5WaWV3LngsXG4gICAgICAgICAgICBiaW5WaWV3LnkgLSAyNixcbiAgICAgICAgICAgIGArJHtnYWluZWR9JHttdWx0ID4gMSA/IGAgKCR7bXVsdH14ISlgIDogJyd9YCxcbiAgICAgICAgICAgIGJpblZpZXcuY29uZmlnLmNvbG9ySGV4XG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAobmV4dFJhbmsgIT09IHByZXZSYW5rKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMudmlld1cgLyAyLCB0aGlzLmJlbHRZIC0gNTYsIGBSQU5LIFVQOiAke25leHRSYW5rfSFgLCAnI2Y1Yzg2OScpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLm9uQWZ0ZXJDb3JyZWN0U29ydCgpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdFTlRMRSBSRVdJTkQgXHUyMDE0IE5vIFBlbmFsdHkhXG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmhvb2tzLmF1ZGlvLnBsYXlSZXdpbmQoKTtcbiAgICAgIHRoaXMuaG9va3Mub25TaG93UmV3aW5kSGludChzcGVjLmNsdWUubW9vbklkKTtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuXG4gICAgICAvLyBSZXdpbmQgc3BlY2ltZW4gc21vb3RobHkgYmFjayB0b3dhcmQgaW50YWtlIG9mIGNvbnZleW9yIGJlbHRcbiAgICAgIGNvbnN0IHJld2luZFQgPSBNYXRoLm1heCgwLjA4LCBzcGVjLmJlbHRUIC0gMC4zMik7XG4gICAgICBzcGVjLmJlbHRUID0gcmV3aW5kVDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoYmluVmlldy54LCBiaW5WaWV3LnkgLSAyMiwgJ0dlbnRsZSBSZXdpbmQgXHUyMUJBJywgJyNmNWM4NjknKTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3BlYy5jb250YWluZXIsXG4gICAgICAgIHg6IHRoaXMuYmVsdFRUb1gocmV3aW5kVCksXG4gICAgICAgIHk6IHRoaXMuYmVsdFksXG4gICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICBhbmdsZTogLTM2MCxcbiAgICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbk91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBzcGVjLmNvbnRhaW5lci5zZXRBbmdsZSgwKTtcbiAgICAgICAgICBzcGVjLnJlc29sdmluZyA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuc2VsZWN0U3BlY2ltZW4oc3BlYy5pZCk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uQWZ0ZXJDb3JyZWN0U29ydCgpOiB2b2lkIHtcbiAgICAvLyBTYXZlIGNoZWNrcG9pbnRcbiAgICB0aGlzLmhvb2tzLm9uQ2hlY2twb2ludFNhdmUoXG4gICAgICB0aGlzLnNjb3JlLFxuICAgICAgdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgMSxcbiAgICAgIEFycmF5LmZyb20odGhpcy5kaXNjb3ZlcmVkTW9vbnMpXG4gICAgKTtcblxuICAgIC8vIEhhbmRsZSB0dXRvcmlhbCBwcm9ncmVzc2lvblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgdGhpcy5kaXNjb3ZlcmVkTW9vbnMuYWRkKCdtaW1hcycpO1xuICAgICAgdGhpcy5zcGF3blNwZWNpbWVuRm9yTW9vbignbWltYXMnLCAwLjE0KTtcbiAgICAgIHRoaXMubW9kYWxQYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5ob29rcy5vblNob3dNb29uRGlzY292ZXJ5KCdtaW1hcycpO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDM7XG4gICAgICB0aGlzLmRpc2NvdmVyZWRNb29ucy5hZGQoJ2h5cGVyaW9uJyk7XG4gICAgICB0aGlzLnNwYXduU3BlY2ltZW5Gb3JNb29uKCdoeXBlcmlvbicsIDAuMTQpO1xuICAgICAgdGhpcy5tb2RhbFBhdXNlZCA9IHRydWU7XG4gICAgICB0aGlzLmhvb2tzLm9uU2hvd01vb25EaXNjb3ZlcnkoJ2h5cGVyaW9uJyk7XG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciA9IDAuNDtcbiAgICB9XG5cbiAgICAvLyBDaGVjayByZWFsLXdvcmxkIERldGVjdGl2ZSBUb29sIHVubG9ja3NcbiAgICBmb3IgKGNvbnN0IHRvb2wgb2YgREVURUNUSVZFX1RPT0xTKSB7XG4gICAgICBpZiAodGhpcy5zb3J0ZWRDb3VudCA+PSB0b29sLnVubG9ja1NvcnRzICYmICF0aGlzLnVubG9ja2VkVG9vbHMuaW5jbHVkZXModG9vbC5pZCkpIHtcbiAgICAgICAgdGhpcy51bmxvY2tlZFRvb2xzLnB1c2godG9vbC5pZCk7XG4gICAgICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheVNjYW4oKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoU3BlY2ltZW5TZW5zb3JzKCk7XG4gICAgICAgIHRoaXMubW9kYWxQYXVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmhvb2tzLm9uU2hvd1Rvb2xVbmxvY2sodG9vbCk7XG4gICAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgU2hpZnQgQ29tcGxldGUgbWlsZXN0b25lXG4gICAgaWYgKCF0aGlzLmVuZGxlc3NNb2RlICYmIHRoaXMuc29ydGVkQ291bnQgPj0gdGhpcy5zaGlmdEdvYWwpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheUxldmVsVXAoKTtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgICAgdGhpcy5ob29rcy5vblNoaWZ0Q29tcGxldGUodGhpcy5idWlsZEh1ZFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEtlZXAgY29udmV5b3IgbGl2ZWx5IGlmIGVtcHR5XG4gICAgaWYgKHRoaXMuc3BlY2ltZW5zLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zcGF3blRpbWVyID0gTWF0aC5taW4odGhpcy5zcGF3blRpbWVyLCAwLjM1KTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlU3BlY2ltZW4oc3BlYzogU3BlY2ltZW5FbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLnNwZWNpbWVucy5pbmRleE9mKHNwZWMpO1xuICAgIGlmIChpZHggIT09IC0xKSB0aGlzLnNwZWNpbWVucy5zcGxpY2UoaWR4LCAxKTtcbiAgICBzcGVjLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRTcGVjaW1lbklkID09PSBzcGVjLmlkKSB7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5zcGVjaW1lbnNbMF07XG4gICAgICB0aGlzLnNlbGVjdFNwZWNpbWVuKG5leHQgPyBuZXh0LmlkIDogbnVsbCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNwZWNpbWVucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGVjaW1lbnMpIHtcbiAgICAgIHMuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMuc3BlY2ltZW5zID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFNwZWNpbWVuSWQgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlRHJhZ1NwZWNpbWVuID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdWNjZXNzQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAxMiArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4xOCwgMC4xOCk7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDMyLCA3NCk7XG4gICAgICBjb25zdCBzdGFyID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLCA1LjUpLCBjb2xvciwgMSkuc2V0RGVwdGgoMzIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3RhcixcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGVYOiAwLjIsXG4gICAgICAgIHNjYWxlWTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHN0YXIuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nLCBjb2xvckhleDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogY29sb3JIZXgsXG4gICAgICAgIHN0cm9rZTogJyMwYjEwMjgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNik7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogODIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIC0tLSBVcGRhdGUgJiBEZXRlcm1pbmlzdGljIFNpbXVsYXRpb24gLS0tXG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGFNcyAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIFR3aW5rbGUgYmFja2dyb3VuZCBzdGFycyBldmVuIG9uIHRpdGxlIHNjcmVlblxuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zdGFycykge1xuICAgICAgc3QuZG90LnNldEFscGhhKHN0LmJhc2VBbHBoYSAqICgwLjYgKyAwLjQgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiBzdC5zcGVlZCArIHN0LnBoYXNlKSkpO1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBib2Igb24gZGVjb3JhdGl2ZSBTYXR1cm4gZ2xvYmVcbiAgICBpZiAodGhpcy5zYXR1cm5CYWRnZSkge1xuICAgICAgdGhpcy5zYXR1cm5CYWRnZS5zZXRBbmdsZShNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAwLjkpICogNCk7XG4gICAgfVxuXG4gICAgLy8gU2Nyb2xsIGNvbnZleW9yIGNoZXZyb25zIHNtb290aGx5XG4gICAgY29uc3QgYWN0aXZlQmVsdCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuaXNTaW1QYXVzZWQoKTtcbiAgICBjb25zdCBiZWx0U3BlZWRQeCA9IGFjdGl2ZUJlbHQgPyA0NiArIE1hdGgubWluKDM0LCB0aGlzLnNvcnRlZENvdW50ICogMi4yKSA6IDE0O1xuICAgIHRoaXMuYmVsdFNjcm9sbE9mZnNldCArPSBiZWx0U3BlZWRQeCAqIGR0O1xuICAgIHRoaXMuZHJhd0JlbHRDaGV2cm9ucygpO1xuXG4gICAgaWYgKCFhY3RpdmVCZWx0KSB7XG4gICAgICB0aGlzLmd1aWRlQXJyb3dHcmFwaGljcy5jbGVhcigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE1vdmUgc3BlY2ltZW5zIGFsb25nIGNvbnZleW9yIGJlbHRcbiAgICBjb25zdCBiYXNlQmVsdFJhdGUgPSB0aGlzLnR1dG9yaWFsU3RlcCA+IDAgPyAwLjA0NSA6IDAuMDc1ICsgTWF0aC5taW4oMC4wNDUsIHRoaXMuc29ydGVkQ291bnQgKiAwLjAwMjgpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwZWNpbWVucykge1xuICAgICAgaWYgKHMuZHJhZ2dpbmcgfHwgcy5yZXNvbHZpbmcpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBVbmlxdWUgcGxhbmV0YXJ5IHBoeXNpY3MgYW5pbWF0aW9uIG9uIGVhY2ggbW9vbiBwb3J0cmFpdCFcbiAgICAgIGlmIChzLmNsdWUubW9vbklkID09PSAnaHlwZXJpb24nKSB7XG4gICAgICAgIC8vIENoYW90aWMgaXJyZWd1bGFyIHNwaW4tb3JiaXQgdHVtYmxlXG4gICAgICAgIHMuc3ByaXRlLnJvdGF0aW9uICs9IChzLnNwaW5TcGVlZCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuMSArIHMud29iYmxlUGhhc2UpICogMS4xKSAqIGR0O1xuICAgICAgfSBlbHNlIGlmIChzLmNsdWUubW9vbklkID09PSAnbWltYXMnKSB7XG4gICAgICAgIC8vIFN1YnRsZSBvY2Vhbi1zbG9zaCBsaWJyYXRpb24gd29iYmxlXG4gICAgICAgIHMuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi44ICsgcy53b2JibGVQaGFzZSkgKiAwLjE0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU2xvdyBzdGVhZHkgdGlkYWxseSBsb2NrZWQgcm90YXRpb25cbiAgICAgICAgcy5zcHJpdGUucm90YXRpb24gKz0gcy5zcGluU3BlZWQgKiBkdDtcbiAgICAgIH1cblxuICAgICAgLy8gQWR2YW5jZSBhbG9uZyBjb252ZXlvclxuICAgICAgcy5iZWx0VCArPSBiYXNlQmVsdFJhdGUgKiBkdDtcbiAgICAgIGlmIChzLmJlbHRUID49IDAuOTYpIHtcbiAgICAgICAgLy8gR2VudGxlIGJlbHQtZW5kIHNhZmV0eSBsb29wIChubyBwZW5hbHR5ISlcbiAgICAgICAgcy5iZWx0VCA9IDAuMDQ7XG4gICAgICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheVJld2luZCgpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMuYmVsdFJpZ2h0WCAtIDYwLCB0aGlzLmJlbHRZIC0gMzYsICdCZWx0IExvb3AgXHUyMUJBJywgJyM1OGQ1ZmYnKTtcbiAgICAgIH1cbiAgICAgIHMuY29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuYmVsdFRUb1gocy5iZWx0VCksIHRoaXMuYmVsdFkpO1xuICAgIH1cblxuICAgIC8vIFNwYXduIGluY29taW5nIHNwZWNpbWVucyBhZnRlciB0dXRvcmlhbCBjb21wbGV0ZXNcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGNvbnN0IG1heE9uQmVsdCA9IHRoaXMuaXNQb3J0cmFpdCA/IDIgOiAzO1xuICAgICAgY29uc3QgbGVmdG1vc3RUID0gdGhpcy5zcGVjaW1lbnMucmVkdWNlKChtaW4sIHMpID0+IChzLmRyYWdnaW5nID8gbWluIDogTWF0aC5taW4obWluLCBzLmJlbHRUKSksIDEpO1xuXG4gICAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5zcGVjaW1lbnMubGVuZ3RoIDwgbWF4T25CZWx0ICYmIGxlZnRtb3N0VCA+IDAuMjQpIHtcbiAgICAgICAgY29uc3QgcG9vbDogTW9vbklkW10gPSBbJ2lhcGV0dXMnLCAnbWltYXMnLCAnaHlwZXJpb24nXTtcbiAgICAgICAgY29uc3QgZmlsdGVyZWQgPSBwb29sLmZpbHRlcigobSkgPT4gbSAhPT0gdGhpcy5sYXN0TW9vblNwYXduZWQpO1xuICAgICAgICBjb25zdCBuZXh0TW9vbiA9IGZpbHRlcmVkW1BoYXNlci5NYXRoLkJldHdlZW4oMCwgZmlsdGVyZWQubGVuZ3RoIC0gMSldO1xuICAgICAgICB0aGlzLmxhc3RNb29uU3Bhd25lZCA9IG5leHRNb29uO1xuICAgICAgICB0aGlzLnNwYXduU3BlY2ltZW5Gb3JNb29uKG5leHRNb29uLCAwLjAyKTtcbiAgICAgICAgdGhpcy5zcGF3blRpbWVyID0gTWF0aC5tYXgoMS44LCAzLjEgLSB0aGlzLnNvcnRlZENvdW50ICogMC4wNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3VHV0b3JpYWxHdWlkZUFycm93KCk7XG4gIH1cblxuICBnZXRNdWx0aXBsaWVyKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWluKDUsIDEgKyBNYXRoLmZsb29yKHRoaXMuc3RyZWFrIC8gMikpO1xuICB9XG5cbiAgYnVpbGRIdWRTbmFwc2hvdCgpOiBIdWRTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgbXVsdGlwbGllcjogdGhpcy5nZXRNdWx0aXBsaWVyKCksXG4gICAgICBzb3J0ZWRDb3VudDogdGhpcy5zb3J0ZWRDb3VudCxcbiAgICAgIHNoaWZ0R29hbDogdGhpcy5zaGlmdEdvYWwsXG4gICAgICBlbmRsZXNzTW9kZTogdGhpcy5lbmRsZXNzTW9kZSxcbiAgICAgIHJhbmtUaXRsZTogZ2V0UmFua0ZvclNjb3JlKHRoaXMuc2NvcmUpLnRpdGxlLFxuICAgICAgdW5sb2NrZWRUb29sczogWy4uLnRoaXMudW5sb2NrZWRUb29sc10sXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgbXV0ZWQ6IHRoaXMuaG9va3MuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgaXNDb2Fyc2VQb2ludGVyOiB0aGlzLmlzQ29hcnNlUG9pbnRlcixcbiAgICAgIHBhdXNlZDogdGhpcy5pc1NpbVBhdXNlZCgpLFxuICAgIH07XG4gIH1cblxuICBlbWl0SHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaG9va3Mub25IdWRVcGRhdGUodGhpcy5idWlsZEh1ZFNuYXBzaG90KCkpO1xuICB9XG5cbiAgZ2V0RGVidWdTdGF0ZSgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsIC8vIEZyaWVuZGx5IG11c2V1bSBtb2RlIChnZW50bGUgcmV3aW5kLCBuZXZlciBsb3NlcyBsaXZlcylcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBtdWx0aXBsaWVyOiB0aGlzLmdldE11bHRpcGxpZXIoKSxcbiAgICAgIHNvcnRlZENvdW50OiB0aGlzLnNvcnRlZENvdW50LFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIGFjdGl2ZVNwZWNpbWVuczogdGhpcy5zcGVjaW1lbnMubGVuZ3RoLFxuICAgICAgdW5sb2NrZWRUb29sczogWy4uLnRoaXMudW5sb2NrZWRUb29sc10sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnZpZXdXIC8gMiksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5iZWx0WSksXG4gICAgICAgIHJhbms6IGdldFJhbmtGb3JTY29yZSh0aGlzLnNjb3JlKS50aXRsZSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEJpbkNvbmZpZyxcbiAgQmluSWQsXG4gIERldGVjdGl2ZVJhbmssXG4gIERldGVjdGl2ZVRvb2wsXG4gIE1vb25JZCxcbiAgTW9vblByb2ZpbGUsXG4gIFNwZWNpbWVuQ2x1ZSxcbiAgVm9jYWJ1bGFyeUVudHJ5LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCSU5TOiBCaW5Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnZHVzdF9pY2UnLFxuICAgIG1vb25JZDogJ2lhcGV0dXMnLFxuICAgIHRpdGxlOiAnRHVzdCAmIEljZSBNaWdyYXRpb24nLFxuICAgIHNob3J0VGl0bGU6ICdEdXN0ICYgSWNlJyxcbiAgICBzdWJ0aXRsZTogJ1Bob2ViZSBEdXN0ICsgV2FsbnV0IFJpZGdlJyxcbiAgICBzaG9ydGN1dEtleTogJzEnLFxuICAgIGNvbG9ySGV4OiAnI2Y1Yzg2OScsXG4gICAgY29sb3JOdW06IDB4ZjVjODY5LFxuICAgIGRhcmtCZ051bTogMHgyNjIxM2QsXG4gICAgaWNvblN5bWJvbDogJ1x1MjVEMCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ltcGFjdF9vY2VhbicsXG4gICAgbW9vbklkOiAnbWltYXMnLFxuICAgIHRpdGxlOiAnR2lhbnQgSW1wYWN0ICsgT2NlYW4nLFxuICAgIHNob3J0VGl0bGU6ICdJbXBhY3QgKyBPY2VhbicsXG4gICAgc3VidGl0bGU6ICdIZXJzY2hlbCBDcmF0ZXIgKyBUaWRhbCBTZWEnLFxuICAgIHNob3J0Y3V0S2V5OiAnMicsXG4gICAgY29sb3JIZXg6ICcjNThkNWZmJyxcbiAgICBjb2xvck51bTogMHg1OGQ1ZmYsXG4gICAgZGFya0JnTnVtOiAweDEzMmI0OCxcbiAgICBpY29uU3ltYm9sOiAnXHUyNUNFJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hhb3RpY190dW1ibGUnLFxuICAgIG1vb25JZDogJ2h5cGVyaW9uJyxcbiAgICB0aXRsZTogJ0NoYW90aWMgU3BpbiBUdW1ibGUnLFxuICAgIHNob3J0VGl0bGU6ICdDaGFvdGljIFR1bWJsZScsXG4gICAgc3VidGl0bGU6ICdTcG9uZ2UgUG9yZXMgKyBUaXRhbiBUdWdzJyxcbiAgICBzaG9ydGN1dEtleTogJzMnLFxuICAgIGNvbG9ySGV4OiAnI2ZmOGY1ZScsXG4gICAgY29sb3JOdW06IDB4ZmY4ZjVlLFxuICAgIGRhcmtCZ051bTogMHgzODIwMmMsXG4gICAgaWNvblN5bWJvbDogJ1x1Mjc0QicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTU9PTl9QUk9GSUxFUzogUmVjb3JkPE1vb25JZCwgTW9vblByb2ZpbGU+ID0ge1xuICBpYXBldHVzOiB7XG4gICAgaWQ6ICdpYXBldHVzJyxcbiAgICBuYW1lOiAnSWFwZXR1cycsXG4gICAgbmlja25hbWU6ICdUaGUgVHdvLVRvbmUgV2FsbnV0IE1vb24nLFxuICAgIHNwcml0ZUtleTogJ21vb25faWFwZXR1cycsXG4gICAgY29ycmVjdEJpbjogJ2R1c3RfaWNlJyxcbiAgICBhY2NlbnRIZXg6ICcjZjVjODY5JyxcbiAgICBhY2NlbnROdW06IDB4ZjVjODY5LFxuICAgIHN1bW1hcnk6XG4gICAgICAnT25lIGhhbGYgb2YgSWFwZXR1cyBpcyBkYXJrIGxpa2UgY2hhcmNvYWwgYW5kIHRoZSBvdGhlciBoYWxmIGlzIGJyaWdodCBsaWtlIGZyZXNoIHNub3dcdTIwMTR3aXRoIGEgMjAta20tdGFsbCBtb3VudGFpbiByaWRnZSBydW5uaW5nIHJpZ2h0IGFyb3VuZCBpdHMgZXF1YXRvciEnLFxuICAgIHJlYWxTY2llbmNlOlxuICAgICAgJ0FzIElhcGV0dXMgb3JiaXRzIFNhdHVybiwgaXRzIGZyb250IHNpZGUgc3dlZXBzIHVwIGRhcmsgZHVzdCBmcm9tIGEgZGlzdGFudCByaW5nIG1hZGUgYnkgYW5vdGhlciBtb29uIGNhbGxlZCBQaG9lYmUuIERhcmsgcm9jayBhYnNvcmJzIG1vcmUgc3VubGlnaHQsIHdhcm1pbmcgdXAgc28gaXRzIHdhdGVyIGljZSB0dXJucyB0byB2YXBvciBhbmQgcmVmcmVlemVzIG9uIHRoZSBjb2xkIGJyaWdodCBzaWRlIScsXG4gICAgdm9jYWJUZXJtOiAnVGhlcm1hbCBJY2UgTWlncmF0aW9uJyxcbiAgICB2b2NhYkRlZmluaXRpb246XG4gICAgICAnV2hlbiBzdW5saWdodCB3YXJtcyBhIGRhcmsgZHVzdHkgc3VyZmFjZSBlbm91Z2ggZm9yIGZyb3plbiBpY2UgdG8gdHVybiBpbnRvIGdhcyBhbmQgbW92ZSBvdmVyIHRvIGEgY29sZGVyLCBicmlnaHRlciBzaWRlIHdoZXJlIGl0IGZyZWV6ZXMgc29saWQgYWdhaW4uJyxcbiAgICByZXdpbmRIaW50OlxuICAgICAgJ0xvb2sgYXQgdGhlIHR3by10b25lIGJsYWNrLWFuZC13aGl0ZSBoYWx2ZXMgYW5kIGdpYW50IHdhbG51dCByaWRnZSEgVGhhdCBpcyBJYXBldHVzXHUyMDE0c29ydCBpdCBpbnRvIER1c3QgJiBJY2UgTWlncmF0aW9uLicsXG4gIH0sXG4gIG1pbWFzOiB7XG4gICAgaWQ6ICdtaW1hcycsXG4gICAgbmFtZTogJ01pbWFzJyxcbiAgICBuaWNrbmFtZTogJ1RoZSBHaWFudC1DcmF0ZXIgT2NlYW4gTW9vbicsXG4gICAgc3ByaXRlS2V5OiAnbW9vbl9taW1hcycsXG4gICAgY29ycmVjdEJpbjogJ2ltcGFjdF9vY2VhbicsXG4gICAgYWNjZW50SGV4OiAnIzU4ZDVmZicsXG4gICAgYWNjZW50TnVtOiAweDU4ZDVmZixcbiAgICBzdW1tYXJ5OlxuICAgICAgJ01pbWFzIGlzIGZhbW91cyBmb3IgSGVyc2NoZWwsIGEgbWFzc2l2ZSBib3dsLXNoYXBlZCBjcmF0ZXIgc3RyZXRjaGluZyBhIHRoaXJkIG9mIHRoZSB3YXkgYWNyb3NzIHRoZSBtb29uXHUyMDE0YW5kIGFzdHJvbm9tZXJzIGRpc2NvdmVyZWQgYSB5b3VuZyBvY2VhbiBoaWRpbmcgYmVuZWF0aCBpdHMgaWN5IHNoZWxsIScsXG4gICAgcmVhbFNjaWVuY2U6XG4gICAgICAnQSBjb2xvc3NhbCBhbmNpZW50IGltcGFjdCBjYXJ2ZWQgSGVyc2NoZWwgQ3JhdGVyIHdpdGhvdXQgc2hhdHRlcmluZyBNaW1hcy4gTWVhbndoaWxlLCBTYXR1cm5cdTIwMTlzIGdyYXZpdHkgc3RyZXRjaGVzIGFuZCBzcXVlZXplcyBNaW1hcyBhbG9uZyBpdHMgc2xpZ2h0bHkgb3ZhbCBvcmJpdCwgd2FybWluZyBhIGhpZGRlbiBsaXF1aWQgb2NlYW4gMjBcdTIwMTMzMCBrbSBiZWxvdyB0aGUgZnJvemVuIGNydXN0LicsXG4gICAgdm9jYWJUZXJtOiAnU3Vic3VyZmFjZSBPY2VhbicsXG4gICAgdm9jYWJEZWZpbml0aW9uOlxuICAgICAgJ0EgaGlkZGVuIGxheWVyIG9mIGxpcXVpZCB3YXRlciB0cmFwcGVkIHVuZGVybmVhdGggYSBtb29uXHUyMDE5cyB0aGljayBmcm96ZW4gaWNlIHNoZWxsLCBrZXB0IHdhcm0gYnkgZ2VudGxlIGdyYXZpdGF0aW9uYWwgc3F1ZWV6aW5nICh0aWRhbCBoZWF0aW5nKS4nLFxuICAgIHJld2luZEhpbnQ6XG4gICAgICAnU3BvdCB0aGF0IGdpYW50IGJvd2wtc2hhcGVkIEhlcnNjaGVsIGNyYXRlciBhbmQgZnJvc3R5IGJsdWUgY3JhY2tzPyBUaGF0IGlzIE1pbWFzXHUyMDE0c29ydCBpdCBpbnRvIEdpYW50IEltcGFjdCArIE9jZWFuLicsXG4gIH0sXG4gIGh5cGVyaW9uOiB7XG4gICAgaWQ6ICdoeXBlcmlvbicsXG4gICAgbmFtZTogJ0h5cGVyaW9uJyxcbiAgICBuaWNrbmFtZTogJ1RoZSBUdW1ibGluZyBDb3NtaWMgU3BvbmdlJyxcbiAgICBzcHJpdGVLZXk6ICdtb29uX2h5cGVyaW9uJyxcbiAgICBjb3JyZWN0QmluOiAnY2hhb3RpY190dW1ibGUnLFxuICAgIGFjY2VudEhleDogJyNmZjhmNWUnLFxuICAgIGFjY2VudE51bTogMHhmZjhmNWUsXG4gICAgc3VtbWFyeTpcbiAgICAgICdTaGFwZWQgbGlrZSBhIGx1bXB5IHBvdGF0byBmdWxsIG9mIGRlZXAgaG9uZXljb21iIHBpdHMsIEh5cGVyaW9uIGlzIG92ZXIgNDAlIGVtcHR5IHNwYWNlIGluc2lkZVx1MjAxNGFuZCBpdCB0dW1ibGVzIHVucHJlZGljdGFibHkgdGhyb3VnaCBzcGFjZSEnLFxuICAgIHJlYWxTY2llbmNlOlxuICAgICAgJ0JlY2F1c2UgSHlwZXJpb24gaXMgbHVtcHkgaW5zdGVhZCBvZiByb3VuZCBhbmQgb3JiaXRzIGluIGEgNDozIHJoeXRobSBuZWFyIFNhdHVyblx1MjAxOXMgZ2lhbnQgbW9vbiBUaXRhbiwgVGl0YW5cdTIwMTlzIGdyYXZpdHkgdHVncyBpdCBkaWZmZXJlbnRseSBvbiBldmVyeSBwYXNzLiBObyBvbmUgY2FuIHByZWRpY3Qgd2hpY2ggd2F5IEh5cGVyaW9uIHdpbGwgc3BpbiBuZXh0IHdlZWshJyxcbiAgICB2b2NhYlRlcm06ICdTcGluLU9yYml0IFJlc29uYW5jZScsXG4gICAgdm9jYWJEZWZpbml0aW9uOlxuICAgICAgJ0EgcmVwZWF0aW5nIGdyYXZpdGF0aW9uYWwgdHVnLW9mLXdhciBiZXR3ZWVuIG5laWdoYm9yaW5nIG1vb25zLiBPbiBhIGx1bXB5IG1vb24gbGlrZSBIeXBlcmlvbiwgdGhvc2UgdHVncyB0cmlnZ2VyIGNoYW90aWMsIHVucHJlZGljdGFibGUgdHVtYmxpbmcuJyxcbiAgICByZXdpbmRIaW50OlxuICAgICAgJ1NlZSB0aGUgbHVtcHkgZ29sZGVuLXRhbiBzcG9uZ2UgY292ZXJlZCBpbiBkZWVwIGhvbmV5Y29tYiBjcmF0ZXJzPyBUaGF0IGlzIEh5cGVyaW9uXHUyMDE0c29ydCBpdCBpbnRvIENoYW90aWMgU3BpbiBUdW1ibGUuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTUEVDSU1FTl9DTFVFUzogU3BlY2ltZW5DbHVlW10gPSBbXG4gIC8vIElhcGV0dXMgY2x1ZXNcbiAge1xuICAgIGlkOiAnaWFwZXR1c195aW5feWFuZycsXG4gICAgbW9vbklkOiAnaWFwZXR1cycsXG4gICAgY29ycmVjdEJpbjogJ2R1c3RfaWNlJyxcbiAgICBzaG9ydExhYmVsOiAnVHdvLVRvbmUgQ29hdCcsXG4gICAgb2JzZXJ2YXRpb246ICdIYWxmIHBpdGNoLWJsYWNrIGR1c3QsIGhhbGYgc25vdy13aGl0ZSBpY2UhJyxcbiAgICBzcGVjdHJvUmVhZG91dDogJ1NQRUM6IFBob2ViZSBDYXJib24gRHVzdCcsXG4gICAgdGlkYWxSZWFkb3V0OiAnT1JCSVQ6IFNsb3cgNzktRGF5IExvY2snLFxuICAgIHRoZXJtYWxSZWFkb3V0OiAnSEVBVDogRGFyayBTaWRlIEljZSBWYXBvcicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2lhcGV0dXNfcmlkZ2UnLFxuICAgIG1vb25JZDogJ2lhcGV0dXMnLFxuICAgIGNvcnJlY3RCaW46ICdkdXN0X2ljZScsXG4gICAgc2hvcnRMYWJlbDogJzIwLWttIFJpZGdlJyxcbiAgICBvYnNlcnZhdGlvbjogJ0dpYW50IG1vdW50YWluIHdhbGwgaHVncyBpdHMgZXF1YXRvciBsaWtlIGEgd2FsbnV0LicsXG4gICAgc3BlY3Ryb1JlYWRvdXQ6ICdTUEVDOiBEYXJrIER1c3QgKyBQdXJlIEljZScsXG4gICAgdGlkYWxSZWFkb3V0OiAnT1JCSVQ6IEVxdWF0b3JpYWwgQmVsdCcsXG4gICAgdGhlcm1hbFJlYWRvdXQ6ICdIRUFUOiBTdW4tQmFrZWQgTGVhZGluZyBIYWxmJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaWFwZXR1c19pY2VfanVtcCcsXG4gICAgbW9vbklkOiAnaWFwZXR1cycsXG4gICAgY29ycmVjdEJpbjogJ2R1c3RfaWNlJyxcbiAgICBzaG9ydExhYmVsOiAnTWlncmF0aW5nIEZyb3N0JyxcbiAgICBvYnNlcnZhdGlvbjogJ0ljZSBldmFwb3JhdGVzIG9mZiB3YXJtIGRhcmsgc29pbCB0byByZWZyZWV6ZSBvbiBjb2xkIGljZS4nLFxuICAgIHNwZWN0cm9SZWFkb3V0OiAnU1BFQzogQnJpZ2h0IEgyTyBGcm9zdCcsXG4gICAgdGlkYWxSZWFkb3V0OiAnT1JCSVQ6IFN3ZWVwcyBEdXN0IFJpbmcnLFxuICAgIHRoZXJtYWxSZWFkb3V0OiAnSEVBVDogVGhlcm1hbCBJY2UgTWlncmF0aW9uJyxcbiAgfSxcbiAgLy8gTWltYXMgY2x1ZXNcbiAge1xuICAgIGlkOiAnbWltYXNfaGVyc2NoZWwnLFxuICAgIG1vb25JZDogJ21pbWFzJyxcbiAgICBjb3JyZWN0QmluOiAnaW1wYWN0X29jZWFuJyxcbiAgICBzaG9ydExhYmVsOiAnSGVyc2NoZWwgQ3JhdGVyJyxcbiAgICBvYnNlcnZhdGlvbjogJ09uZSBnaWFudCAxMzAta20gaW1wYWN0IGJvd2wgZG9taW5hdGVzIGl0cyBmYWNlIScsXG4gICAgc3BlY3Ryb1JlYWRvdXQ6ICdTUEVDOiBDbGVhbiBXYXRlci1JY2UgU2hlbGwnLFxuICAgIHRpZGFsUmVhZG91dDogJ09SQklUOiBHaWFudCBJbXBhY3QgU2NhcicsXG4gICAgdGhlcm1hbFJlYWRvdXQ6ICdIRUFUOiBXYXJtIERlZXAgSW50ZXJpb3InLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtaW1hc193b2JibGUnLFxuICAgIG1vb25JZDogJ21pbWFzJyxcbiAgICBjb3JyZWN0QmluOiAnaW1wYWN0X29jZWFuJyxcbiAgICBzaG9ydExhYmVsOiAnT2NlYW4gV29iYmxlJyxcbiAgICBvYnNlcnZhdGlvbjogJ1N1YnRsZSByb2NraW5nIHdvYmJsZSBwcm92ZXMgbGlxdWlkIHdhdGVyIHNsb3NoZXMgaW5zaWRlLicsXG4gICAgc3BlY3Ryb1JlYWRvdXQ6ICdTUEVDOiBGcm96ZW4gQ3J1c3QgKyBIMk8nLFxuICAgIHRpZGFsUmVhZG91dDogJ09SQklUOiBMaXF1aWQgQ29yZSBMaWJyYXRpb24nLFxuICAgIHRoZXJtYWxSZWFkb3V0OiAnSEVBVDogVGlkYWwgU3F1ZWV6ZSBXYXJtdGgnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtaW1hc195b3VuZ19zZWEnLFxuICAgIG1vb25JZDogJ21pbWFzJyxcbiAgICBjb3JyZWN0QmluOiAnaW1wYWN0X29jZWFuJyxcbiAgICBzaG9ydExhYmVsOiAnSGlkZGVuIFNlYScsXG4gICAgb2JzZXJ2YXRpb246ICdZb3VuZyBnbG9iYWwgb2NlYW4gZm9ybWVkIHVuZGVyIDI1IGttIG9mIHNvbGlkIGljZS4nLFxuICAgIHNwZWN0cm9SZWFkb3V0OiAnU1BFQzogQ3J5c3RhbGxpbmUgSWNlIENydXN0JyxcbiAgICB0aWRhbFJlYWRvdXQ6ICdPUkJJVDogT3ZhbCBUaWRhbCBTdHJldGNoJyxcbiAgICB0aGVybWFsUmVhZG91dDogJ0hFQVQ6IFN1YnN1cmZhY2UgT2NlYW4gTWVsdCcsXG4gIH0sXG4gIC8vIEh5cGVyaW9uIGNsdWVzXG4gIHtcbiAgICBpZDogJ2h5cGVyaW9uX3Nwb25nZScsXG4gICAgbW9vbklkOiAnaHlwZXJpb24nLFxuICAgIGNvcnJlY3RCaW46ICdjaGFvdGljX3R1bWJsZScsXG4gICAgc2hvcnRMYWJlbDogJ0Nvc21pYyBTcG9uZ2UnLFxuICAgIG9ic2VydmF0aW9uOiAnT3ZlciA0MCUgZW1wdHkgcG9yZSBzcGFjZSBpbnNpZGUgdGhpcyBpY3kgcG90YXRvIScsXG4gICAgc3BlY3Ryb1JlYWRvdXQ6ICdTUEVDOiBQb3JvdXMgSWNlICsgVGFyIFBpdHMnLFxuICAgIHRpZGFsUmVhZG91dDogJ09SQklUOiBUaXRhbiA0OjMgVHVnJyxcbiAgICB0aGVybWFsUmVhZG91dDogJ0hFQVQ6IENvbGQgRmx1ZmZ5IFNwb25nZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2h5cGVyaW9uX3R1bWJsZScsXG4gICAgbW9vbklkOiAnaHlwZXJpb24nLFxuICAgIGNvcnJlY3RCaW46ICdjaGFvdGljX3R1bWJsZScsXG4gICAgc2hvcnRMYWJlbDogJ1dpbGQgVHVtYmxlJyxcbiAgICBvYnNlcnZhdGlvbjogJ1NwaW4gYXhpcyBmbGlwcyB1bnByZWRpY3RhYmx5IGV2ZXJ5IHNpbmdsZSBvcmJpdC4nLFxuICAgIHNwZWN0cm9SZWFkb3V0OiAnU1BFQzogRHVzdHkgSG9uZXljb21iJyxcbiAgICB0aWRhbFJlYWRvdXQ6ICdPUkJJVDogQ2hhb3RpYyBTcGluLU9yYml0JyxcbiAgICB0aGVybWFsUmVhZG91dDogJ0hFQVQ6IFVuZXZlbiBTdW4gRmxpcHMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoeXBlcmlvbl9waXRzJyxcbiAgICBtb29uSWQ6ICdoeXBlcmlvbicsXG4gICAgY29ycmVjdEJpbjogJ2NoYW90aWNfdHVtYmxlJyxcbiAgICBzaG9ydExhYmVsOiAnRGVlcCBIb25leWNvbWInLFxuICAgIG9ic2VydmF0aW9uOiAnTWV0ZW9yaXRlcyBwdW5jaCBkZWVwIGhvbGVzIGluc3RlYWQgb2YgYmxhc3Rpbmcgcm9jayBvdXQuJyxcbiAgICBzcGVjdHJvUmVhZG91dDogJ1NQRUM6IExvdy1EZW5zaXR5IFJ1YmJsZScsXG4gICAgdGlkYWxSZWFkb3V0OiAnT1JCSVQ6IEx1bXB5IEdyYXZpdHkgUHVsbCcsXG4gICAgdGhlcm1hbFJlYWRvdXQ6ICdIRUFUOiBTaGFkb3dlZCBDcmF0ZXIgUGl0cycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgREVURUNUSVZFX1RPT0xTOiBEZXRlY3RpdmVUb29sW10gPSBbXG4gIHtcbiAgICBpZDogJ3NwZWN0cm9zY29weScsXG4gICAgbmFtZTogJ1NwZWN0cm9zY29weSBTY2FubmVyJyxcbiAgICBzaG9ydE5hbWU6ICdTcGVjdHJvIFNjYW5uZXInLFxuICAgIHVubG9ja1NvcnRzOiAzLFxuICAgIGljb246ICdcdUQ4M0RcdUREMkMnLFxuICAgIHJlYWxXb3JsZFN1bW1hcnk6XG4gICAgICAnUmVhbCBzcGFjZWNyYWZ0IGxpa2UgQ2Fzc2luaSBzcGxpdCByZWZsZWN0ZWQgc3RhcmxpZ2h0IGludG8gYSByYWluYm93IGJhcmNvZGUgdG8gdGVsbCBkYXJrIGNhcmJvbiBkdXN0IGFwYXJ0IGZyb20gcHVyZSBmcm96ZW4gd2F0ZXIgaWNlXHUyMDE0d2l0aG91dCBldmVyIHRvdWNoaW5nIHRoZSBtb29uIScsXG4gICAgaW5HYW1lRWZmZWN0OlxuICAgICAgJ0luY29taW5nIHNwZWNpbWVucyBub3cgZGlzcGxheSBhIGxpdmUgU1BFQyBjaGVtaWNhbCByZWFkb3V0IHRhZy4nLFxuICAgIHZvY2FiVGVybTogJ1NwZWN0cm9zY29weScsXG4gICAgdm9jYWJEZWZpbml0aW9uOlxuICAgICAgJ1JlYWRpbmcgdGhlIGNvbG9ycyBvZiBsaWdodCBib3VuY2VkIG9mZiBhIHBsYW5ldCBvciBtb29uIHRvIGRpc2NvdmVyIHdoYXQgbWF0ZXJpYWxzIGFuZCBjaGVtaWNhbHMgaXQgaXMgbWFkZSBvZi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aWRhbF9zZW5zb3InLFxuICAgIG5hbWU6ICdHcmF2aXR5ICYgVGlkYWwgU2Vuc29yJyxcbiAgICBzaG9ydE5hbWU6ICdUaWRhbCBTZW5zb3InLFxuICAgIHVubG9ja1NvcnRzOiA2LFxuICAgIGljb246ICdcdUQ4M0RcdURFRjBcdUZFMEYnLFxuICAgIHJlYWxXb3JsZFN1bW1hcnk6XG4gICAgICAnUGxhbmV0YXJ5IHNjaWVudGlzdHMgdHJhY2sgdGlueSByYWRpbyBzaGlmdHMgZnJvbSBvcmJpdGluZyBwcm9iZXMgdG8gbWVhc3VyZSBob3cgc3Ryb25nbHkgU2F0dXJuIGFuZCBnaWFudCBUaXRhbiBwdWxsLCBzdHJldGNoLCBvciB3b2JibGUgZWFjaCBtb29uLicsXG4gICAgaW5HYW1lRWZmZWN0OlxuICAgICAgJ0luY29taW5nIHNwZWNpbWVucyBub3cgZGlzcGxheSBsaXZlIE9SQklUICYgZ3Jhdml0eSBtb3Rpb24gY2x1ZXMuJyxcbiAgICB2b2NhYlRlcm06ICdUaWRhbCBIZWF0aW5nJyxcbiAgICB2b2NhYkRlZmluaXRpb246XG4gICAgICAnV2FybXRoIGdlbmVyYXRlZCBpbnNpZGUgYSBtb29uIHdoZW4gYSBnaWFudCBwbGFuZXRcdTIwMTlzIGdyYXZpdHkgZ2VudGx5IHN0cmV0Y2hlcyBhbmQgZmxleGVzIGl0IGFsb25nIGFuIG92YWwgb3JiaXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndGhlcm1hbF9pbWFnZXInLFxuICAgIG5hbWU6ICdUaGVybWFsIEluZnJhcmVkIEltYWdlcicsXG4gICAgc2hvcnROYW1lOiAnVGhlcm1hbCBJbWFnZXInLFxuICAgIHVubG9ja1NvcnRzOiA5LFxuICAgIGljb246ICdcdUQ4M0NcdURGMjFcdUZFMEYnLFxuICAgIHJlYWxXb3JsZFN1bW1hcnk6XG4gICAgICAnSW5mcmFyZWQgY2FtZXJhcyBtYXAgaG90IGFuZCBjb2xkIHNwb3RzIGFjcm9zcyBpY3kgd29ybGRzXHUyMDE0cmV2ZWFsaW5nIHN1bi1iYWtlZCBkYXJrIGR1c3Qgb24gSWFwZXR1cyBhbmQgd2FybSBzdWJzdXJmYWNlIG9jZWFucyBvbiBNaW1hcy4nLFxuICAgIGluR2FtZUVmZmVjdDpcbiAgICAgICdTcGVjaW1lbnMgbm93IGdsb3cgd2l0aCBhIGNvbG9yLWNvZGVkIGRpYWdub3N0aWMgaGFsbyBtYXRjaGluZyB0aGVpciBwaHlzaWNhbCBjYXVzZSEnLFxuICAgIHZvY2FiVGVybTogJ0luZnJhcmVkIEltYWdpbmcnLFxuICAgIHZvY2FiRGVmaW5pdGlvbjpcbiAgICAgICdBIHNwZWNpYWwgY2FtZXJhIHRoYXQgc2VlcyBoZWF0IGdsb3cgaW5zdGVhZCBvZiB2aXNpYmxlIGxpZ2h0LCBoZWxwaW5nIGFzdHJvbm9tZXJzIG1lYXN1cmUgdGVtcGVyYXR1cmVzIGluIGRlZXAgc3BhY2UuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogVm9jYWJ1bGFyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnVGhlcm1hbCBJY2UgTWlncmF0aW9uJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnU3VubGlnaHQgaGVhdHMgZGFyayBkdXN0eSBncm91bmQgc28gZnJvemVuIGljZSB0dXJucyB0byBnYXMsIGRyaWZ0cyB0byB0aGUgY29sZGVyIHNpZGUsIGFuZCByZWZyZWV6ZXNcdTIwMTRtYWtpbmcgSWFwZXR1cyBsb29rIGhhbGYgYmxhY2sgYW5kIGhhbGYgd2hpdGUuJyxcbiAgICBtb29uVGFnOiAnSWFwZXR1cycsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGhvZWJlIER1c3QgUmluZycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgZ2lnYW50aWMsIGZhaW50IGRhcmsgZHVzdCByaW5nIGFyb3VuZCBTYXR1cm4ga2lja2VkIHVwIGJ5IGltcGFjdHMgb24gb3V0ZXIgbW9vbiBQaG9lYmUuIElhcGV0dXMgcGxvd3MgcmlnaHQgdGhyb3VnaCBpdCBsaWtlIGJ1Z3Mgb24gYSB3aW5kc2hpZWxkIScsXG4gICAgbW9vblRhZzogJ0lhcGV0dXMnLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VxdWF0b3JpYWwgUmlkZ2UnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGRyYW1hdGljIDIwLWtpbG9tZXRlci10YWxsIG1vdW50YWluIHJhbmdlIGNpcmNsaW5nIElhcGV0dXNcdTIwMTlzIG1pZGRsZSwgZ2l2aW5nIGl0IHRoZSBzaWxob3VldHRlIG9mIGEgZ2lhbnQgY29zbWljIHdhbG51dC4nLFxuICAgIG1vb25UYWc6ICdJYXBldHVzJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTdWJzdXJmYWNlIE9jZWFuJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBoaWRkZW4gc2VhIG9mIGxpcXVpZCB3YXRlciB1bmRlcm5lYXRoIGEgdGhpY2sgZnJvemVuIGljZSBzaGVsbFx1MjAxNGZvdW5kIGluc2lkZSBNaW1hcyB0aGFua3MgdG8gc3VidGxlIG9yYml0YWwgd29iYmxlcy4nLFxuICAgIG1vb25UYWc6ICdNaW1hcycsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVGlkYWwgSGVhdGluZycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0ludGVybmFsIHdhcm10aCBjcmVhdGVkIHdoZW4gU2F0dXJuXHUyMDE5cyBzdHJvbmcgZ3Jhdml0eSBzdHJldGNoZXMgYW5kIHNxdWVlemVzIGEgbW9vbiBhbG9uZyBhIHNsaWdodGx5IG92YWwgb3JiaXQuJyxcbiAgICBtb29uVGFnOiAnTWltYXMnLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1NwaW4tT3JiaXQgUmVzb25hbmNlJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSByaHl0aG1pYyBncmF2aXRhdGlvbmFsIHR1ZyBmcm9tIGEgbmVpZ2hib3IgbW9vbiAobGlrZSBnaWFudCBUaXRhbikgdGhhdCBzZW5kcyBsdW1weSBIeXBlcmlvbiBpbnRvIGFuIHVucHJlZGljdGFibGUgY2hhb3RpYyB0dW1ibGUuJyxcbiAgICBtb29uVGFnOiAnSHlwZXJpb24nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1Bvcm9zaXR5IChTcG9uZ2UgRGVuc2l0eSknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdIb3cgbXVjaCBlbXB0eSBzcGFjZSBzaXRzIGluc2lkZSBhIGJvZHkuIEh5cGVyaW9uIGlzIG92ZXIgNDAlIGVtcHR5IHBvY2tldHMsIHNvIGltcGFjdHMgcHVuY2ggZGVlcCBob25leWNvbWIgY3JhdGVycyBpbnN0ZWFkIG9mIHRocm93aW5nIGRlYnJpcyBmYXIuJyxcbiAgICBtb29uVGFnOiAnSHlwZXJpb24nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1NwZWN0cm9zY29weScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0FuYWx5emluZyB0aGUgcmFpbmJvdyBsaWdodCByZWZsZWN0ZWQgYnkgYSBtb29uIHNvIHNjaWVudGlzdHMgY2FuIGlkZW50aWZ5IGljZSwgcm9jaywgYW5kIGR1c3QgZnJvbSBtaWxsaW9ucyBvZiBraWxvbWV0ZXJzIGF3YXkuJyxcbiAgICBtb29uVGFnOiAnRGV0ZWN0aXZlIFRvb2wnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IERFVEVDVElWRV9SQU5LUzogRGV0ZWN0aXZlUmFua1tdID0gW1xuICB7IHRpdGxlOiAnSnVuaW9yIFN0YXJnYXplcicsIG1pblNjb3JlOiAwIH0sXG4gIHsgdGl0bGU6ICdSaW5nIFNsZXV0aCcsIG1pblNjb3JlOiA0MDAgfSxcbiAgeyB0aXRsZTogJ01vb24gRGV0ZWN0aXZlJywgbWluU2NvcmU6IDEwMDAgfSxcbiAgeyB0aXRsZTogJ0Nhc3NpbmkgQ3VyYXRvcicsIG1pblNjb3JlOiAyMDAwIH0sXG4gIHsgdGl0bGU6ICdNYXN0ZXIgT2RkaXRpZXMgQ3VyYXRvcicsIG1pblNjb3JlOiAzNDAwIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmFua0ZvclNjb3JlKHNjb3JlOiBudW1iZXIpOiBEZXRlY3RpdmVSYW5rIHtcbiAgbGV0IGN1cnJlbnQgPSBERVRFQ1RJVkVfUkFOS1NbMF07XG4gIGZvciAoY29uc3QgciBvZiBERVRFQ1RJVkVfUkFOS1MpIHtcbiAgICBpZiAoc2NvcmUgPj0gci5taW5TY29yZSkgY3VycmVudCA9IHI7XG4gIH1cbiAgcmV0dXJuIGN1cnJlbnQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRCaW5CeUlkKGJpbklkOiBCaW5JZCk6IEJpbkNvbmZpZyB7XG4gIHJldHVybiBCSU5TLmZpbmQoKGIpID0+IGIuaWQgPT09IGJpbklkKSA/PyBCSU5TWzBdO1xufVxuIiwgImltcG9ydCB7XG4gIERFVEVDVElWRV9UT09MUyxcbiAgR0xPU1NBUlksXG4gIE1PT05fUFJPRklMRVMsXG59IGZyb20gJy4uL2RhdGEvc2NpZW5jZURhdGEnO1xuaW1wb3J0IHsgRGV0ZWN0aXZlVG9vbCwgSHVkU25hcHNob3QsIE1vb25JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBPdmVybGF5Q2FsbGJhY2tzIHtcbiAgb25TdGFydFNoaWZ0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uT3Blbkd1aWRlOiAoKSA9PiB2b2lkO1xuICBvbkNsb3NlR3VpZGU6ICgpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc0Rpc2NvdmVyeTogKCkgPT4gdm9pZDtcbiAgb25Db250aW51ZUVuZGxlc3M6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydFNoaWZ0OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT3ZlcmxheU1hbmFnZXIge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNhbGxiYWNrczogT3ZlcmxheUNhbGxiYWNrcztcblxuICBwcml2YXRlIHRpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQmVzdEVsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRCYXJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhZGdlUmFua0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFkZ2VTdHJlYWtFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9ncmVzc1ZhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRvb2xTdHJpcEVsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwVGFnRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRleHRFbCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmV3aW5kVG9hc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJld2luZEltZ0VsITogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSByZXdpbmRUaXRsZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmV3aW5kRGVzY0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmV3aW5kSGlkZVRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3BFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ2FyZEVsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBhY3RpdmVNb2RhbFR5cGU6ICdub25lJyB8ICdkaXNjb3ZlcnknIHwgJ2d1aWRlJyB8ICdzdW1tYXJ5JyA9ICdub25lJztcbiAgcHJpdmF0ZSBndWlkZVRhYjogJ21vb25zJyB8ICdnbG9zc2FyeScgfCAndG9vbHMnID0gJ21vb25zJztcbiAgcHJpdmF0ZSBsYXN0U25hcHNob3Q6IEh1ZFNuYXBzaG90IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2NlbmVSZWFkeSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBjYWxsYmFja3M6IE92ZXJsYXlDYWxsYmFja3MpIHtcbiAgICB0aGlzLnJvb3QgPSByb290O1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYnVpbGREb20oKTtcbiAgfVxuXG4gIHNldFNjZW5lUmVhZHkocmVhZHk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lUmVhZHkgPSByZWFkeTtcbiAgICBpZiAodGhpcy5zdGFydEJ0bikge1xuICAgICAgdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCA9ICFyZWFkeTtcbiAgICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSByZWFkeSA/ICdTdGFydCBHYWxsZXJ5IFNoaWZ0JyA6ICdQcmVwYXJpbmcgTXVzZXVtLi4uJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRG9tKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8IS0tIFRvcCBIVUQgQmFyIC0tPlxuICAgICAgPGRpdiBjbGFzcz1cImh1ZC1iYXIgaGlkZGVuXCIgaWQ9XCJodWQtYmFyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ3JvdXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGxcIiBhcmlhLWxhYmVsPVwiRGV0ZWN0aXZlIEJhZGdlIGFuZCBTdHJlYWtcIj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJodWQtYmFkZ2UtaWNvblwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2RldGVjdGl2ZV9iYWRnZS5wbmdcIiBhbHQ9XCJEZXRlY3RpdmUgQmFkZ2VcIiAvPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zdGFja1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1sYWJlbFwiIGlkPVwiaHVkLXJhbmtcIj5KdW5pb3IgU3RhcmdhemVyPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC12YWx1ZVwiIGlkPVwiaHVkLXN0cmVha1wiPjF4IFx1MDBCNyBTdHJlYWsgMDwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbFwiIGFyaWEtbGFiZWw9XCJHYWxsZXJ5IFNjb3JlXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXN0YWNrXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWxhYmVsXCI+U2NvcmU8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXZhbHVlXCIgaWQ9XCJodWQtc2NvcmVcIj4wPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1waWxsIGh1ZC1jYXNlcy1waWxsXCIgYXJpYS1sYWJlbD1cIlNwZWNpbWVucyBEaWFnbm9zZWRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtc3RhY2tcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtbGFiZWxcIj5HYWxsZXJ5IENhc2VzPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC12YWx1ZVwiIGlkPVwiaHVkLXByb2dyZXNzXCI+MCAvIDE1PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImh1ZC1idG5cIiBpZD1cImJ0bi1ndWlkZVwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiT3BlbiBGaWVsZCBHdWlkZVwiPlxuICAgICAgICAgICAgPHN2ZyB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMThcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48cGF0aCBkPVwiTTQgMTkuNUEyLjUgMi41IDAgMCAxIDYuNSAxN0gyMFwiLz48cGF0aCBkPVwiTTYuNSAySDIwdjIwSDYuNUEyLjUgMi41IDAgMCAxIDQgMTkuNXYtMTVBMi41IDIuNSAwIDAgMSA2LjUgMnpcIi8+PC9zdmc+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1idG4tdGV4dFwiPkd1aWRlPC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJodWQtYnRuXCIgaWQ9XCJidG4tbXV0ZVwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIEF1ZGlvXCI+PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gVW5sb2NrZWQgU2NpZW5jZSBUb29scyBTdHJpcCAtLT5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0b29sLXN0cmlwIGhpZGRlblwiIGlkPVwidG9vbC1zdHJpcFwiPjwvZGl2PlxuXG4gICAgICA8IS0tIEludGVyYWN0aXZlIFR1dG9yaWFsIEJhbm5lciAtLT5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1iYW5uZXIgaGlkZGVuXCIgaWQ9XCJ0dXRvcmlhbC1iYW5uZXJcIiByb2xlPVwic3RhdHVzXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0dXRvcmlhbC1ib2R5XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInR1dG9yaWFsLXN0ZXAtdGFnXCIgaWQ9XCJ0dXRvcmlhbC1zdGVwLXRhZ1wiPkRldGVjdGl2ZSBPbmJvYXJkaW5nIFx1MDBCNyBTdGVwIDEgb2YgMzwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwidHV0b3JpYWwtdGV4dFwiIGlkPVwidHV0b3JpYWwtdGV4dFwiPjwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBHZW50bGUgUmV3aW5kIEVuY291cmFnaW5nIEhpbnQgVG9hc3QgLS0+XG4gICAgICA8ZGl2IGNsYXNzPVwicmV3aW5kLXRvYXN0IGhpZGRlblwiIGlkPVwicmV3aW5kLXRvYXN0XCIgcm9sZT1cImFsZXJ0XCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJyZXdpbmQtaWNvblwiIGlkPVwicmV3aW5kLWltZ1wiIHNyYz1cImFzc2V0cy9zcHJpdGVzL21vb25faWFwZXR1cy5wbmdcIiBhbHQ9XCJNb29uIGNsdWVcIiAvPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmV3aW5kLWNvbnRlbnRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmV3aW5kLXRpdGxlXCIgaWQ9XCJyZXdpbmQtdGl0bGVcIj5HZW50bGUgUmV3aW5kIFx1MjAxNCBUcnkgQWdhaW4hPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJyZXdpbmQtZGVzY1wiIGlkPVwicmV3aW5kLWRlc2NcIj48L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaHVkLWJ0blwiIGlkPVwiYnRuLXJld2luZC1jbG9zZVwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiRGlzbWlzcyBoaW50XCI+T0s8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8IS0tIFRpdGxlIE92ZXJsYXkgLS0+XG4gICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtb3ZlcmxheVwiIGlkPVwidGl0bGUtb3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1lbWJsZW0tcm93XCI+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwidGl0bGUtYmFkZ2VcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9kZXRlY3RpdmVfYmFkZ2UucG5nXCIgYWx0PVwiRGV0ZWN0aXZlIEVtYmxlbVwiIC8+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwidGl0bGUtZ2xvYmVcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9zYXR1cm5fZ2xvYmUucG5nXCIgYWx0PVwiU2F0dXJuIE11c2V1bSBHbG9iZVwiIC8+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWtpY2tlclwiPlBsYW5ldGFyeSBTY2llbmNlIE11c2V1bSBHYWxsZXJ5PC9kaXY+XG4gICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPlNhdHVybidzIE9kZGl0eSBNb29uczwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJ0aXRsZVwiPlxuICAgICAgICAgICAgU3RlcCBpbiBhcyBQbGFuZXRhcnktT2RkaXRpZXMgRGV0ZWN0aXZlISBEaWFnbm9zZSBTYXR1cm4ncyB0aHJlZSB3aWxkZXN0IG1pbm9yIG1vb25zIGFuZCBzb3J0IHRoZW0gdGhyb3VnaCB0aGUgY29zbWljIGNvbnZleW9yIGdhdGVzLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtbW9vbi1wcmV2aWV3XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9vbi1jaGlwXCI+PGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9tb29uX2lhcGV0dXMucG5nXCIgYWx0PVwiSWFwZXR1c1wiIC8+PHNwYW4+SWFwZXR1czwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb29uLWNoaXBcIj48aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL21vb25fbWltYXMucG5nXCIgYWx0PVwiTWltYXNcIiAvPjxzcGFuPk1pbWFzPC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vb24tY2hpcFwiPjxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvbW9vbl9oeXBlcmlvbi5wbmdcIiBhbHQ9XCJIeXBlcmlvblwiIC8+PHNwYW4+SHlwZXJpb248L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tc3RhcnRcIiB0eXBlPVwiYnV0dG9uXCIgZGlzYWJsZWQ+UHJlcGFyaW5nIE11c2V1bS4uLjwvYnV0dG9uPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1iZXN0XCIgaWQ9XCJ0aXRsZS1iZXN0XCI+QmVzdCBHYWxsZXJ5IFNjb3JlOiAwPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gU2hhcmVkIE1vZGFsIEJhY2tkcm9wIChEaXNjb3ZlcnkgLyBGaWVsZCBHdWlkZSAvIFN1bW1hcnkpIC0tPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wIGhpZGRlblwiIGlkPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIiBpZD1cIm1vZGFsLWNhcmRcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1tb2RhbD1cInRydWVcIj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnRpdGxlRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlQmVzdEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0aXRsZS1iZXN0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICB0aGlzLmh1ZEJhckVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtYmFyJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5iYWRnZVJhbmtFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLXJhbmsnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmJhZGdlU3RyZWFrRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1zdHJlYWsnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnNjb3JlVmFsRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMucHJvZ3Jlc3NWYWxFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLXByb2dyZXNzJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudG9vbFN0cmlwRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3Rvb2wtc3RyaXAnKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIHRoaXMudHV0b3JpYWxCYW5uZXJFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdHV0b3JpYWwtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBUYWdFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdHV0b3JpYWwtc3RlcC10YWcnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnR1dG9yaWFsVGV4dEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0dXRvcmlhbC10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICB0aGlzLnJld2luZFRvYXN0RWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3Jld2luZC10b2FzdCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMucmV3aW5kSW1nRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3Jld2luZC1pbWcnKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICAgIHRoaXMucmV3aW5kVGl0bGVFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjcmV3aW5kLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5yZXdpbmREZXNjRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3Jld2luZC1kZXNjJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3BFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwtYmFja2Ryb3AnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLm1vZGFsQ2FyZEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1jYXJkJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkpIHJldHVybjtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk9wZW5HdWlkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1yZXdpbmQtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVSZXdpbmRIaW50KCk7XG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGVIdWQoc25hcDogSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTbmFwc2hvdCA9IHNuYXA7XG5cbiAgICBjb25zdCBvblRpdGxlID0gc25hcC5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgdGhpcy50aXRsZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFvblRpdGxlKTtcbiAgICB0aGlzLmh1ZEJhckVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG9uVGl0bGUpO1xuXG4gICAgaWYgKG9uVGl0bGUpIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0RWwudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLmhpZ2hTY29yZSA+IDBcbiAgICAgICAgICA/IGBCZXN0IEdhbGxlcnkgU2NvcmU6ICR7c25hcC5oaWdoU2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gXHUwMEI3IEJlc3QgU3RyZWFrOiAke3NuYXAuYmVzdFN0cmVha31gXG4gICAgICAgICAgOiAnRHJhZyBzcGVjaW1lbnMgb3IgdGFwIHRvIHNvcnQgXHUwMEI3IE1pc3Rha2VzIGdlbnRseSByZXdpbmQgd2l0aCBmcmVlIGNsdWVzISc7XG4gICAgfVxuXG4gICAgdGhpcy5iYWRnZVJhbmtFbC50ZXh0Q29udGVudCA9IHNuYXAucmFua1RpdGxlO1xuICAgIHRoaXMuYmFkZ2VTdHJlYWtFbC50ZXh0Q29udGVudCA9IGAke3NuYXAubXVsdGlwbGllcn14IFx1MDBCNyBTdHJlYWsgJHtzbmFwLnN0cmVha31gO1xuICAgIHRoaXMuc2NvcmVWYWxFbC50ZXh0Q29udGVudCA9IHNuYXAuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICB0aGlzLnByb2dyZXNzVmFsRWwudGV4dENvbnRlbnQgPSBzbmFwLmVuZGxlc3NNb2RlXG4gICAgICA/IGAke3NuYXAuc29ydGVkQ291bnR9IFNvcnRlZGBcbiAgICAgIDogYCR7c25hcC5zb3J0ZWRDb3VudH0gLyAke3NuYXAuc2hpZnRHb2FsfWA7XG4gICAgdGhpcy5tdXRlQnRuLmlubmVySFRNTCA9IHNuYXAubXV0ZWRcbiAgICAgID8gJzxzdmcgd2lkdGg9XCIxOVwiIGhlaWdodD1cIjE5XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2ZmOGY1ZVwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48bGluZSB4MT1cIjIzXCIgeTE9XCI5XCIgeDI9XCIxN1wiIHkyPVwiMTVcIi8+PGxpbmUgeDE9XCIxN1wiIHkxPVwiOVwiIHgyPVwiMjNcIiB5Mj1cIjE1XCIvPjwvc3ZnPidcbiAgICAgIDogJzxzdmcgd2lkdGg9XCIxOVwiIGhlaWdodD1cIjE5XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2Y1Yzg2OVwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48cGF0aCBkPVwiTTE1LjU0IDguNDZhNSA1IDAgMCAxIDAgNy4wN1wiLz48cGF0aCBkPVwiTTE5LjA3IDQuOTNhMTAgMTAgMCAwIDEgMCAxNC4xNFwiLz48L3N2Zz4nO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBzbmFwLm11dGVkID8gJ1VubXV0ZSBBdWRpbycgOiAnTXV0ZSBBdWRpbycpO1xuXG4gICAgLy8gVHV0b3JpYWwgYmFubmVyXG4gICAgY29uc3Qgc2hvd1R1dG9yaWFsID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzbmFwLnR1dG9yaWFsU3RlcCA+IDAgJiYgdGhpcy5hY3RpdmVNb2RhbFR5cGUgPT09ICdub25lJztcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dUdXRvcmlhbCk7XG4gICAgaWYgKHNob3dUdXRvcmlhbCkge1xuICAgICAgY29uc3QgYWN0aW9uVmVyYiA9IHNuYXAuaXNDb2Fyc2VQb2ludGVyID8gJ0RyYWcgb3IgdGFwJyA6ICdEcmFnIChvciBjbGljayArIHByZXNzIDEvMi8zKSc7XG4gICAgICBpZiAoc25hcC50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUYWdFbC50ZXh0Q29udGVudCA9ICdEZXRlY3RpdmUgT25ib2FyZGluZyBcdTAwQjcgU3RlcCAxIG9mIDMnO1xuICAgICAgICB0aGlzLnR1dG9yaWFsVGV4dEVsLnRleHRDb250ZW50ID0gYE1lZXQgSWFwZXR1cyEgJHthY3Rpb25WZXJifSB0aGlzIHR3by10b25lIHdhbG51dC1yaWRnZSBtb29uIGludG8gdGhlIFwiRHVzdCAmIEljZSBNaWdyYXRpb25cIiBnYXRlIGJlbG93LmA7XG4gICAgICB9IGVsc2UgaWYgKHNuYXAudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGFnRWwudGV4dENvbnRlbnQgPSAnRGV0ZWN0aXZlIE9uYm9hcmRpbmcgXHUwMEI3IFN0ZXAgMiBvZiAzJztcbiAgICAgICAgdGhpcy50dXRvcmlhbFRleHRFbC50ZXh0Q29udGVudCA9IGBHcmVhdCBjYXRjaCEgTmV4dCBpcyBNaW1hcyB3aXRoIGl0cyBnaWFudCBIZXJzY2hlbCBjcmF0ZXIuIFNvcnQgaXQgaW50byBcIkdpYW50IEltcGFjdCArIE9jZWFuXCIuYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGFnRWwudGV4dENvbnRlbnQgPSAnRGV0ZWN0aXZlIE9uYm9hcmRpbmcgXHUwMEI3IFN0ZXAgMyBvZiAzJztcbiAgICAgICAgdGhpcy50dXRvcmlhbFRleHRFbC50ZXh0Q29udGVudCA9IGBOb3cgc29ydCBsdW1weSBzcG9uZ2UgbW9vbiBIeXBlcmlvbiBpbnRvIFwiQ2hhb3RpYyBTcGluIFR1bWJsZVwiLiBCdWlsZCB5b3VyIFN0cmVhayBNdWx0aXBsaWVyIGZvciBmYXN0ZXIgc2NvcmluZyFgO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRvb2wgc3RyaXAgKGhpZGRlbiBkdXJpbmcgdHV0b3JpYWwgYmFubmVyIHRvIGtlZXAgc2NyZWVuIHNwYWNpb3VzKVxuICAgIGNvbnN0IHNob3dUb29scyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZycgJiYgc25hcC50dXRvcmlhbFN0ZXAgPT09IDA7XG4gICAgdGhpcy50b29sU3RyaXBFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd1Rvb2xzKTtcbiAgICBpZiAoc2hvd1Rvb2xzKSB7XG4gICAgICB0aGlzLnRvb2xTdHJpcEVsLmlubmVySFRNTCA9IERFVEVDVElWRV9UT09MUy5tYXAoKHRvb2wpID0+IHtcbiAgICAgICAgY29uc3QgdW5sb2NrZWQgPSBzbmFwLnVubG9ja2VkVG9vbHMuaW5jbHVkZXModG9vbC5pZCk7XG4gICAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJ0b29sLWNoaXAgJHt1bmxvY2tlZCA/ICcnIDogJ2xvY2tlZCd9XCI+JHt0b29sLmljb259ICR7XG4gICAgICAgICAgdW5sb2NrZWQgPyB0b29sLnNob3J0TmFtZSA6IGBVbmxvY2tzIGF0ICR7dG9vbC51bmxvY2tTb3J0c31gXG4gICAgICAgIH08L3NwYW4+YDtcbiAgICAgIH0pLmpvaW4oJycpO1xuICAgIH1cbiAgfVxuXG4gIHNob3dSZXdpbmRIaW50KG1vb25JZDogTW9vbklkLCBjdXN0b21IaW50Pzogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgcHJvZmlsZSA9IE1PT05fUFJPRklMRVNbbW9vbklkXTtcbiAgICB0aGlzLnJld2luZEltZ0VsLnNyYyA9IGBhc3NldHMvc3ByaXRlcy8ke3Byb2ZpbGUuc3ByaXRlS2V5fS5wbmdgO1xuICAgIHRoaXMucmV3aW5kVGl0bGVFbC50ZXh0Q29udGVudCA9IGBHZW50bGUgUmV3aW5kIFx1MDBCNyBDbHVlIGZvciAke3Byb2ZpbGUubmFtZX1gO1xuICAgIHRoaXMucmV3aW5kRGVzY0VsLnRleHRDb250ZW50ID0gY3VzdG9tSGludCA/PyBwcm9maWxlLnJld2luZEhpbnQ7XG4gICAgdGhpcy5yZXdpbmRUb2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHRoaXMucmV3aW5kSGlkZVRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMucmV3aW5kSGlkZVRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5yZXdpbmRIaWRlVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVSZXdpbmRIaW50KCk7XG4gICAgfSwgNTUwMCk7XG4gIH1cblxuICBoaWRlUmV3aW5kSGludCgpOiB2b2lkIHtcbiAgICB0aGlzLnJld2luZFRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMucmV3aW5kSGlkZVRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMucmV3aW5kSGlkZVRpbWVyKTtcbiAgICAgIHRoaXMucmV3aW5kSGlkZVRpbWVyID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBzaG93TW9vbkRpc2NvdmVyeShtb29uSWQ6IE1vb25JZCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSBNT09OX1BST0ZJTEVTW21vb25JZF07XG4gICAgdGhpcy5hY3RpdmVNb2RhbFR5cGUgPSAnZGlzY292ZXJ5JztcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENhcmRFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzLyR7bS5zcHJpdGVLZXl9LnBuZ1wiIGFsdD1cIiR7bS5uYW1lfVwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPk5ldyBNb29uIEV4aGliaXQgRGlzY292ZXJlZDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHttLm5hbWV9OiAke20ubmlja25hbWV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPiR7bS5zdW1tYXJ5fTwvcD5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPjxzdHJvbmc+UmVhbCBQbGFuZXRhcnkgU2NpZW5jZTo8L3N0cm9uZz4gJHttLnJlYWxTY2llbmNlfTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi1ib3hcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLXRlcm1cIj5LZXkgVGVybTogJHttLnZvY2FiVGVybX08L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJ2b2NhYi1kZWZcIj4ke20udm9jYWJEZWZpbml0aW9ufTwvcD5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tbW9kYWwtY29udGludWVcIiB0eXBlPVwiYnV0dG9uXCI+R290IEl0ISBDb250aW51ZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3BFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQ2FyZEVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tbW9kYWwtY29udGludWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRGlzbWlzc0Rpc2NvdmVyeSgpO1xuICAgIH0pO1xuICB9XG5cbiAgc2hvd1Rvb2xVbmxvY2sodG9vbDogRGV0ZWN0aXZlVG9vbCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxUeXBlID0gJ2Rpc2NvdmVyeSc7XG4gICAgdGhpcy5tb2RhbENhcmRFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2RldGVjdGl2ZV9iYWRnZS5wbmdcIiBhbHQ9XCJEZXRlY3RpdmUgVG9vbFwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPlJlYWwtV29ybGQgU2NpZW5jZSBUb29sIFVubG9ja2VkITwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHt0b29sLmljb259ICR7dG9vbC5uYW1lfTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke3Rvb2wucmVhbFdvcmxkU3VtbWFyeX08L3A+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj48c3Ryb25nPkdhbGxlcnkgVXBncmFkZTo8L3N0cm9uZz4gJHt0b29sLmluR2FtZUVmZmVjdH08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwidm9jYWItYm94XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi10ZXJtXCI+Vm9jYWJ1bGFyeTogJHt0b29sLnZvY2FiVGVybX08L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJ2b2NhYi1kZWZcIj4ke3Rvb2wudm9jYWJEZWZpbml0aW9ufTwvcD5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tbW9kYWwtY29udGludWVcIiB0eXBlPVwiYnV0dG9uXCI+QWN0aXZhdGUgVG9vbCE8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENhcmRFbC5xdWVyeVNlbGVjdG9yKCcjYnRuLW1vZGFsLWNvbnRpbnVlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkRpc21pc3NEaXNjb3ZlcnkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHNob3dGaWVsZEd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxUeXBlID0gJ2d1aWRlJztcbiAgICB0aGlzLnJlbmRlckd1aWRlQ29udGVudCgpO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHdWlkZUNvbnRlbnQoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWRUb29scyA9IHRoaXMubGFzdFNuYXBzaG90Py51bmxvY2tlZFRvb2xzID8/IFtdO1xuXG4gICAgbGV0IGJvZHlIdG1sID0gJyc7XG4gICAgaWYgKHRoaXMuZ3VpZGVUYWIgPT09ICdtb29ucycpIHtcbiAgICAgIGJvZHlIdG1sID0gYDxkaXYgY2xhc3M9XCJndWlkZS1saXN0XCI+JHsoWydpYXBldHVzJywgJ21pbWFzJywgJ2h5cGVyaW9uJ10gYXMgTW9vbklkW10pXG4gICAgICAgIC5tYXAoKGlkKSA9PiB7XG4gICAgICAgICAgY29uc3QgbSA9IE1PT05fUFJPRklMRVNbaWRdO1xuICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaXRlbVwiPlxuICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzLyR7bS5zcHJpdGVLZXl9LnBuZ1wiIGFsdD1cIiR7bS5uYW1lfVwiIC8+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGg0PiR7bS5uYW1lfSBcdTIwMTQgJHttLm5pY2tuYW1lfTwvaDQ+XG4gICAgICAgICAgICAgICAgPHA+JHttLnJlYWxTY2llbmNlfTwvcD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5gO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignJyl9PC9kaXY+YDtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZ3VpZGVUYWIgPT09ICdnbG9zc2FyeScpIHtcbiAgICAgIGJvZHlIdG1sID0gYDxkaXYgY2xhc3M9XCJndWlkZS1saXN0XCI+JHtHTE9TU0FSWS5tYXAoXG4gICAgICAgIChlbnRyeSkgPT4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1pdGVtXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8aDQ+JHtlbnRyeS50ZXJtfSA8c3BhbiBzdHlsZT1cImZvbnQtZmFtaWx5OiB2YXIoLS1mb250LWJvZHkpOyBmb250LXNpemU6IDEycHg7IGNvbG9yOiB2YXIoLS10ZWFsKTtcIj4oJHtlbnRyeS5tb29uVGFnfSk8L3NwYW4+PC9oND5cbiAgICAgICAgICAgICAgPHA+JHtlbnRyeS5wbGFpbkRlZmluaXRpb259PC9wPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+YFxuICAgICAgKS5qb2luKCcnKX08L2Rpdj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBib2R5SHRtbCA9IGA8ZGl2IGNsYXNzPVwiZ3VpZGUtbGlzdFwiPiR7REVURUNUSVZFX1RPT0xTLm1hcCgodCkgPT4ge1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHVubG9ja2VkVG9vbHMuaW5jbHVkZXModC5pZCk7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWl0ZW1cIj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6IDI4cHg7IGxpbmUtaGVpZ2h0OiAxOyBwYWRkaW5nLXRvcDogMnB4O1wiPiR7dC5pY29ufTwvZGl2PlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGg0PiR7dC5uYW1lfSAke3VubG9ja2VkID8gJ1x1MjcxMyBBY3RpdmUnIDogYChVbmxvY2tzIGF0ICR7dC51bmxvY2tTb3J0c30gc29ydHMpYH08L2g0PlxuICAgICAgICAgICAgICA8cD4ke3QucmVhbFdvcmxkU3VtbWFyeX08L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5gO1xuICAgICAgfSkuam9pbignJyl9PC9kaXY+YDtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQ2FyZEVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLXBvcnRyYWl0XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvc2F0dXJuX2dsb2JlLnBuZ1wiIGFsdD1cIkZpZWxkIEd1aWRlXCIgLz5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+Sy0xMiAmIFBhcmVudCBSZWZlcmVuY2U8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlBsYW5ldGFyeSBGaWVsZCBHdWlkZTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtdGFic1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZ3VpZGUtdGFiICR7dGhpcy5ndWlkZVRhYiA9PT0gJ21vb25zJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS10YWI9XCJtb29uc1wiIHR5cGU9XCJidXR0b25cIj4zIE9kZGl0eSBNb29uczwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZ3VpZGUtdGFiICR7dGhpcy5ndWlkZVRhYiA9PT0gJ2dsb3NzYXJ5JyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS10YWI9XCJnbG9zc2FyeVwiIHR5cGU9XCJidXR0b25cIj5TY2llbmNlIEdsb3NzYXJ5PC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJndWlkZS10YWIgJHt0aGlzLmd1aWRlVGFiID09PSAndG9vbHMnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLXRhYj1cInRvb2xzXCIgdHlwZT1cImJ1dHRvblwiPkRldGVjdGl2ZSBUb29sczwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICAke2JvZHlIdG1sfVxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tZ3VpZGUtY2xvc2VcIiB0eXBlPVwiYnV0dG9uXCI+QmFjayB0byBHYWxsZXJ5PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbENhcmRFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmd1aWRlLXRhYicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB0YWIgPSBidG4uZGF0YXNldC50YWIgYXMgJ21vb25zJyB8ICdnbG9zc2FyeScgfCAndG9vbHMnO1xuICAgICAgICB0aGlzLmd1aWRlVGFiID0gdGFiO1xuICAgICAgICB0aGlzLnJlbmRlckd1aWRlQ29udGVudCgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZEVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tZ3VpZGUtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xvc2VHdWlkZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgc2hvd1NoaWZ0Q29tcGxldGUoc25hcDogSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsVHlwZSA9ICdzdW1tYXJ5JztcbiAgICB0aGlzLmhpZGVSZXdpbmRIaW50KCk7XG4gICAgdGhpcy5tb2RhbENhcmRFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2RldGVjdGl2ZV9iYWRnZS5wbmdcIiBhbHQ9XCJCYWRnZVwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPk11c2V1bSBHYWxsZXJ5IFNoaWZ0IENvbXBsZXRlITwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtzbmFwLnJhbmtUaXRsZX08L2gyPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIEZhbnRhc3RpYyBkZXRlY3RpdmUgd29yayEgWW91IGRpYWdub3NlZCBTYXR1cm4ncyB3ZWlyZGVzdCBtaW5vciBtb29uc1x1MjAxNGNvbm5lY3RpbmcgSWFwZXR1cydzIGRhcmsgZHVzdCAmIGljZSBtaWdyYXRpb24sIE1pbWFzJ3MgaGlkZGVuIG9jZWFuLCBhbmQgSHlwZXJpb24ncyBjaGFvdGljIHNwb25nZSB0dW1ibGUuXG4gICAgICA8L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1ncmlkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LXZhbFwiPiR7c25hcC5zY29yZS50b0xvY2FsZVN0cmluZygpfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtbGJsXCI+R2FsbGVyeSBTY29yZTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtdmFsXCI+JHtzbmFwLmJlc3RTdHJlYWt9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdC1sYmxcIj5CZXN0IFN0cmVhazwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtdmFsXCI+JHtzbmFwLnVubG9ja2VkVG9vbHMubGVuZ3RofSAvIDM8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWxibFwiPlNjaWVuY2UgVG9vbHM8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJzZWNvbmRhcnktY3RhXCIgaWQ9XCJidG4tbmV3LXNoaWZ0XCIgdHlwZT1cImJ1dHRvblwiPk5ldyBTaGlmdDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1lbmRsZXNzXCIgdHlwZT1cImJ1dHRvblwiPkVuZGxlc3MgR2FsbGVyeTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3BFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMubW9kYWxDYXJkRWwucXVlcnlTZWxlY3RvcignI2J0bi1lbmRsZXNzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNvbnRpbnVlRW5kbGVzcygpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxDYXJkRWwucXVlcnlTZWxlY3RvcignI2J0bi1uZXctc2hpZnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydFNoaWZ0KCk7XG4gICAgfSk7XG4gIH1cblxuICBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWxUeXBlID0gJ25vbmUnO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgaGFzT3Blbk1vZGFsKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZU1vZGFsVHlwZSAhPT0gJ25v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VztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxZQUFZO0FBQUEsSUFDdEIsQ0FBQztBQUdELFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxPQUFPO0FBQ2xELGFBQUcsZUFBZTtBQUNsQix3QkFBYyxVQUFVLElBQUk7QUFBQSxRQUM5QixDQUFDO0FBQ0QsZUFBTyxpQkFBaUIsd0JBQXdCLE1BQU07QUFDcEQsd0JBQWMsVUFBVSxLQUFLO0FBQUEsUUFDL0IsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQ0UsY0FBYyxjQUFjLEtBQUs7QUFBQSxVQUMvQixRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixZQUFZO0FBQUEsVUFDWixhQUFhO0FBQUEsVUFDYixjQUFjO0FBQUEsVUFDZCxpQkFBaUI7QUFBQSxVQUNqQixlQUFlLENBQUM7QUFBQSxVQUNoQixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLG1CQUFtQjtBQUFBLFFBQ2pEO0FBQUEsTUFFSjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixZQUFJLENBQUMsYUFBYztBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixZQUFJLFlBQVksS0FBSyxJQUFJLEdBQUcsT0FBTztBQUNuQyxlQUFPLFlBQVksTUFBUTtBQUN6QixnQkFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLFNBQVM7QUFDbkMsdUJBQWEsZUFBZSxFQUFFO0FBQzlCLHVCQUFhO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixzQkFBYyxVQUFVLElBQUk7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsU0FBUztBQUNQLHNCQUFjLFVBQVUsS0FBSztBQUFBLE1BQy9CO0FBQUEsTUFDQSxhQUFhO0FBQ1gsc0JBQWMsV0FBVztBQUFBLE1BQzNCO0FBQUEsTUFDQSxZQUFZLE9BQWM7QUFDeEIsZUFBTyxjQUFjLFlBQVksS0FBSyxLQUFLO0FBQUEsTUFDN0M7QUFBQSxNQUNBLGVBQWU7QUFDYixnQkFBUSxXQUFXO0FBQ25CLHNCQUFjLGVBQWUsS0FBSztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
