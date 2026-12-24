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

  // ../tmp/pf-build-phaser-shim-3Vch0z/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3Vch0z/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/DescentScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "huygens_titan_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/titan_descent_bgm.mp3",
        chute: "assets/audio/sfx_chute_deploy.wav",
        lock: "assets/audio/sfx_sensor_lock.wav",
        static: "assets/audio/sfx_thermal_static.wav",
        impact: "assets/audio/sfx_penetrometer_thud.wav",
        success: "assets/audio/sfx_success.wav",
        warn: "assets/audio/sfx_warning.wav",
        click: "assets/audio/sfx_ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      void this.mgr.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 800 });
        }
      });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    playChute() {
      this.mgr.playSfx("chute", { volume: 0.85 });
    }
    playLock() {
      this.mgr.playSfx("lock", { volume: 0.6, minGapMs: 350 });
    }
    playThermalStatic() {
      this.mgr.playSfx("static", { volume: 0.7, minGapMs: 400 });
    }
    playImpact() {
      this.mgr.playSfx("impact", { volume: 0.9 });
    }
    playSuccess() {
      this.mgr.playSfx("success", { volume: 0.75 });
    }
    playWarn() {
      this.mgr.playSfx("warn", { volume: 0.6, minGapMs: 250 });
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.45, minGapMs: 60 });
    }
  };

  // src/scienceContent.ts
  var CHUTE_WINDOWS = [
    {
      stage: "drogue",
      label: "Drogue Chute",
      minAltKm: 132,
      maxAltKm: 155,
      idealAltKm: 146,
      targetSpeedMs: 115,
      hint: "Deploy Drogue Chute between 155\u2013132 km to stabilize supersonic entry."
    },
    {
      stage: "main",
      label: "Main Chute",
      minAltKm: 96,
      maxAltKm: 126,
      idealAltKm: 114,
      targetSpeedMs: 42,
      hint: "Deploy Main Chute between 126\u201396 km to slow down and jettison the heat shield."
    },
    {
      stage: "stabilizer",
      label: "Stabilizer Chute",
      minAltKm: 36,
      maxAltKm: 64,
      idealAltKm: 52,
      targetSpeedMs: 6.2,
      hint: "Deploy Stabilizer Chute between 64\u201336 km for a steady final landing."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      kicker: "Mission Briefing \u2022 Step 1 of 3",
      title: "Welcome to Huygens Mission Control",
      body: "On January 14, 2005, the Huygens probe plunged into the thick, orange smog of Saturn\u2019s largest moon, Titan. Your job is to guide the 2.5-hour descent (compressed into ~2 minutes), protect the probe, and beam scientific data back to the Cassini orbiter overhead.",
      vocabTerm: "Nitrogen-Methane Smog",
      vocabDef: "Titan\u2019s air is mostly nitrogen (like Earth!) mixed with methane gas that sunlight turns into thick, burnt-orange haze."
    },
    {
      kicker: "Mission Briefing \u2022 Step 2 of 3",
      title: "Time Your Three Parachutes",
      body: "Watch your Altitude meter and the Parachute Staging panel on the bottom-left. When the probe enters each green target altitude window, tap the Deploy button (or press SPACE). Deploying in the window keeps the canopy intact and earns bonus research points!",
      vocabTerm: "Parachute Staging",
      vocabDef: "Using a sequence of parachutes\u2014first a small strong Drogue, then a huge Main canopy, then a steady Stabilizer\u2014so the probe slows down safely without tearing."
    },
    {
      kicker: "Mission Briefing \u2022 Step 3 of 3",
      title: "Decode Sensors & Analyze Touchdown",
      body: "On the bottom-right, slide the tuner (or press UP/DOWN / W/S) to match your blue line to the glowing amber temperature/pressure waveform. Watch out for shimmering Thermal Inversion pockets that scramble the signal\u2014hit Recalibrate (or R) to clear them! At 0 km, you will inspect the landing ripples.",
      vocabTerm: "Telemetry Data Link",
      vocabDef: "The radio connection sending measurements from the probe up to the orbiting spacecraft. Matching the sensor graph keeps the link strong!"
    }
  ];
  var SCIENCE_CARDS = {
    upper_haze: {
      id: "upper_haze",
      kicker: "154 km Altitude \u2022 Entry Sequence",
      title: "Entering Titan\u2019s Thick Orange Haze",
      body: "Your heat shield just survived blazing entry friction! Now you are falling through Titan\u2019s upper stratosphere at over 300 m/s. Wait for the green window and deploy the Drogue Chute to pull off the back cover and steady the probe.",
      vocabTerm: "Drogue Parachute",
      vocabDef: "A compact, super-strong starter parachute built to open at high speed and stabilize a spacecraft before the giant main chute opens.",
      realWorldNote: "Real Mission: Huygens deployed its 2.6-meter drogue chute at ~155 km altitude."
    },
    hasi_sensors: {
      id: "hasi_sensors",
      kicker: "136 km Altitude \u2022 HASI Instrument",
      title: "Decoding Temperature & Pressure Profiles",
      body: "Now that the probe is steady, the Atmospheric Structure Instrument (HASI) is measuring Titan\u2019s freezing air (-180\xB0C!). Match your blue tuner curve to the shifting amber sensor line on the bottom-right to lock the radio link and collect Research Points.",
      vocabTerm: "Atmospheric Profile",
      vocabDef: "A vertical graph showing how temperature and air pressure change as you drop from high in the sky down to the ground.",
      realWorldNote: "Real Mission: Titan\u2019s surface air pressure is 1.5 times Earth\u2019s\u2014thick enough that humans could fly with strap-on wings!"
    },
    main_chute: {
      id: "main_chute",
      kicker: "122 km Altitude \u2022 Main Canopy Window",
      title: "Main Parachute & Heat Shield Release",
      body: "You are entering the Main Chute window! Deploying the 8.3-meter Main Chute slows Huygens sharply and lets the scorched bottom heat shield drop away so the descent camera and temperature booms can view Titan directly.",
      vocabTerm: "Aeroshell Heat Shield",
      vocabDef: "The dish-shaped protective shell on the bottom of the probe that absorbs intense entry heat, then drops off once the air slows the probe.",
      realWorldNote: "Real Mission: Releasing the heat shield uncovered the DISR descent camera lens."
    },
    thermal_inversion: {
      id: "thermal_inversion",
      kicker: "Atmospheric Hazard \u2022 Signal Scramble",
      title: "Thermal Inversion Pocket Detected!",
      body: "You just flew into a shimmering Thermal Inversion band! Sudden shifts in air density and temperature temporarily scramble your HASI sensor graph. Tap RECALIBRATE (or press R) to clear the static and re-lock the signal.",
      vocabTerm: "Thermal Inversion",
      vocabDef: "An atmospheric layer where warmer air sits on top of cooler air\u2014the opposite of normal\u2014which traps haze and bends sensor readings.",
      realWorldNote: "Real Mission: Titan\u2019s dense methane haze absorbs sunlight high up, creating a strong stratospheric thermal inversion."
    },
    stabilizer_channels: {
      id: "stabilizer_channels",
      kicker: "62 km Altitude \u2022 Haze Clearing",
      title: "Stabilizer Chute & Dendritic Channels",
      body: "Look below\u2014the orange smog is parting to reveal dark, branching river valleys carved into icy highlands! Deploy the smaller Stabilizer Chute so Huygens descends briskly enough to reach the surface before its batteries run low.",
      vocabTerm: "Dendritic Channels",
      vocabDef: "Tree-like branching river networks carved into solid ice bedrock by liquid methane rain flowing downhill toward dark seas.",
      realWorldNote: "Real Mission: At 40 km, Huygens photographed river channels and shorelines that looked startlingly like Earth\u2019s."
    },
    touchdown_penetrometer: {
      id: "touchdown_penetrometer",
      kicker: "0.0 km \u2022 First Touchdown in the Outer Solar System!",
      title: "Penetrometer Surface Analysis",
      body: "Huygens has touched down safely on Titan! A small rod on the bottom called a penetrometer poked into the ground on impact, recording sound and force ripples. Categorize the 3 impact waveforms to discover what Titan\u2019s surface is made of!",
      vocabTerm: "Penetrometer & Hydrocarbons",
      vocabDef: "A penetrometer measures how hard or squishy the ground is on impact. Hydrocarbons (like liquid methane and ethane) act like water on Titan, soaking its ice-sand soil.",
      realWorldNote: "Real Mission: Scientists compared Titan\u2019s landing site to damp sand or cr\xE8me br\xFBl\xE9e\u2014a thin crust over soft methane-soaked ice grains!"
    }
  };
  var PENETROMETER_SAMPLES = [
    {
      id: "sample_cobble",
      material: "ice_cobble",
      label: "Impact Spike A \u2014 Rigid Contact",
      hint: "Look at the tall, sharp initial force peak followed by crisp, rapid ringing. That happens when the spike strikes a rock-hard object!",
      explanation: "Correct! At -179\xB0C, frozen water ice is as hard as granite rock. Liquid methane rivers tumbled these water-ice cobbles until they became smooth and rounded.",
      peakAmplitude: 0.94,
      ringFrequency: 28,
      decayRate: 4.5,
      secondaryBump: 0.1
    },
    {
      id: "sample_sand",
      material: "methane_sand",
      label: "Impact Spike B \u2014 Crust & Cushion",
      hint: "Notice a medium first crunch that quickly gives way to a soft, cushioned second hump\u2014just like stepping onto damp beach sand.",
      explanation: "Correct! Huygens broke through a thin crust into damp, methane-soaked sand made of tiny frozen ice and hydrocarbon grains.",
      peakAmplitude: 0.56,
      ringFrequency: 13,
      decayRate: 2.6,
      secondaryBump: 0.42
    },
    {
      id: "sample_mud",
      material: "hydrocarbon_mud",
      label: "Impact Spike C \u2014 Soft Shoreline Silt",
      hint: "This waveform has a low, gentle, slow-moving ripple with no sharp spike\u2014typical of very soft, liquid-saturated sediment.",
      explanation: "Correct! Near Titan\u2019s dark hydrocarbon lakeshores, fine methane-soaked silt absorbs impact softly with a broad low-frequency wave.",
      peakAmplitude: 0.32,
      ringFrequency: 7,
      decayRate: 1.8,
      secondaryBump: 0.28
    }
  ];

  // src/storage.ts
  var STORAGE_KEY = "huygens_titan_records";
  var DEFAULT_RECORDS = {
    schemaVersion: 1,
    bestScore: 0,
    bestGrade: "",
    missionsCompleted: 0,
    tutorialSeen: false
  };
  async function loadMissionRecords() {
    const raw = await loadState(STORAGE_KEY, DEFAULT_RECORDS);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_RECORDS };
    }
    return {
      ...DEFAULT_RECORDS,
      ...raw,
      bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
      missionsCompleted: Number.isFinite(raw.missionsCompleted) ? Number(raw.missionsCompleted) : 0,
      bestGrade: typeof raw.bestGrade === "string" ? raw.bestGrade : "",
      tutorialSeen: Boolean(raw.tutorialSeen)
    };
  }
  async function saveMissionRecords(records) {
    await saveState(STORAGE_KEY, records);
  }

  // src/uiManager.ts
  var UIManager = class {
    cb;
    isTouchDevice;
    // Title
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-mission");
    titleRecord = document.getElementById("title-record");
    // HUD
    hudOverlay = document.getElementById("hud-overlay");
    hudAlt = document.getElementById("hud-altitude");
    hudSpeed = document.getElementById("hud-speed");
    hudLinkText = document.getElementById("hud-link-text");
    hudLinkBar = document.getElementById("hud-link-bar");
    hudScore = document.getElementById("hud-score");
    hudTime = document.getElementById("hud-time");
    hudAlert = document.getElementById("hud-alert");
    btnMute = document.getElementById("btn-mute");
    btnGlossary = document.getElementById("btn-glossary");
    // Chute panel
    chuteStatusTag = document.getElementById("chute-status-tag");
    chuteHint = document.getElementById("chute-hint");
    btnDeployChute = document.getElementById("btn-deploy-chute");
    pillDrogue = document.getElementById("pill-drogue");
    pillMain = document.getElementById("pill-main");
    pillStabilizer = document.getElementById("pill-stabilizer");
    // Sensor panel
    sensorPanel = document.getElementById("sensor-panel");
    sensorLockBadge = document.getElementById("sensor-lock-badge");
    sensorCanvas = document.getElementById("sensor-canvas");
    sensorCtx;
    sensorSlider = document.getElementById("sensor-slider");
    sensorReadout = document.getElementById("sensor-readout");
    btnRecalibrate = document.getElementById("btn-recalibrate");
    // Tutorial modal
    tutModal = document.getElementById("tutorial-modal");
    tutKicker = document.getElementById("tut-step-kicker");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutVocab = document.getElementById("tut-vocab");
    btnTutSkip = document.getElementById("btn-tut-skip");
    btnTutNext = document.getElementById("btn-tut-next");
    tutStepIndex = 0;
    // Science pop-up modal
    sciModal = document.getElementById("science-modal");
    sciKicker = document.getElementById("sci-kicker");
    sciTitle = document.getElementById("sci-title");
    sciBody = document.getElementById("sci-body");
    sciVocab = document.getElementById("sci-vocab");
    sciRealWorld = document.getElementById("sci-realworld");
    btnSciContinue = document.getElementById("btn-sci-continue");
    // Penetrometer modal
    penModal = document.getElementById("penetrometer-modal");
    penKicker = document.getElementById("pen-kicker");
    penCanvas = document.getElementById("penetrometer-canvas");
    penCtx;
    penHint = document.getElementById("pen-hint");
    penFeedback = document.getElementById("pen-feedback");
    penButtons;
    penIndex = 0;
    penAnimTime = 0;
    penLocked = false;
    // Summary modal
    sumModal = document.getElementById("summary-modal");
    sumTitle = document.getElementById("sum-title");
    sumScore = document.getElementById("sum-score");
    sumGrade = document.getElementById("sum-grade");
    sumSpeed = document.getElementById("sum-speed");
    sumLink = document.getElementById("sum-link");
    sumPen = document.getElementById("sum-pen");
    sumDebrief = document.getElementById("sum-debrief");
    sumBest = document.getElementById("sum-best");
    btnReplay = document.getElementById("btn-replay");
    alertTimer = 0;
    constructor(callbacks) {
      this.cb = callbacks;
      this.isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.sensorCtx = this.sensorCanvas.getContext("2d");
      this.penCtx = this.penCanvas.getContext("2d");
      this.penButtons = Array.from(
        this.penModal.querySelectorAll(".pen-choice-btn")
      );
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.cb.onStartClicked());
      this.btnDeployChute.addEventListener("click", () => this.cb.onDeployChute());
      this.sensorSlider.addEventListener("input", () => {
        this.cb.onSensorChange(Number(this.sensorSlider.value));
      });
      this.btnRecalibrate.addEventListener("click", () => this.cb.onRecalibrate());
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.updateMuteLabel(muted);
      });
      this.btnGlossary.addEventListener("click", () => this.cb.onOpenGuide());
      this.btnTutSkip.addEventListener("click", () => {
        this.tutModal.classList.add("hidden");
        this.cb.onTutorialComplete();
      });
      this.btnTutNext.addEventListener("click", () => {
        if (this.tutStepIndex < TUTORIAL_STEPS.length - 1) {
          this.tutStepIndex += 1;
          this.renderTutorialStep();
        } else {
          this.tutModal.classList.add("hidden");
          this.cb.onTutorialComplete();
        }
      });
      this.btnSciContinue.addEventListener("click", () => {
        this.sciModal.classList.add("hidden");
        this.cb.onScienceContinue();
      });
      this.penButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.penLocked) return;
          const choice = btn.dataset.choice;
          this.handlePenetrometerChoice(choice, btn);
        });
      });
      this.btnReplay.addEventListener("click", () => {
        this.sumModal.classList.add("hidden");
        this.cb.onReplay();
      });
    }
    setReadyForStart(records, muted) {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Descent";
      this.updateMuteLabel(muted);
      if (records.missionsCompleted > 0) {
        this.titleRecord.classList.remove("hidden");
        this.titleRecord.textContent = `Best Research Score: ${records.bestScore} pts (Grade ${records.bestGrade || "A"}) \u2022 Missions: ${records.missionsCompleted}`;
      }
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudOverlay.classList.add("hidden");
      this.tutModal.classList.add("hidden");
      this.sciModal.classList.add("hidden");
      this.penModal.classList.add("hidden");
      this.sumModal.classList.add("hidden");
    }
    showTutorial() {
      this.titleOverlay.classList.add("hidden");
      this.hudOverlay.classList.add("hidden");
      this.tutStepIndex = 0;
      this.renderTutorialStep();
      this.tutModal.classList.remove("hidden");
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutStepIndex];
      this.tutKicker.textContent = step.kicker;
      this.tutTitle.textContent = step.title;
      let body = step.body;
      if (this.isTouchDevice) {
        body = body.replace("(or press SPACE)", "at the bottom-left").replace("(or press UP/DOWN / W/S)", "with your thumb").replace("(or R)", "button");
      }
      this.tutBody.textContent = body;
      this.tutVocab.innerHTML = `<span class="vocab-term">${step.vocabTerm}:</span> ${step.vocabDef}`;
      this.btnTutNext.textContent = this.tutStepIndex === TUTORIAL_STEPS.length - 1 ? "Begin Descent!" : "Next Step \u2192";
    }
    showGameplayHUD() {
      this.titleOverlay.classList.add("hidden");
      this.tutModal.classList.add("hidden");
      this.sciModal.classList.add("hidden");
      this.penModal.classList.add("hidden");
      this.sumModal.classList.add("hidden");
      this.hudOverlay.classList.remove("hidden");
    }
    showScienceCard(card) {
      this.hudOverlay.classList.add("hidden");
      this.sciKicker.textContent = card.kicker;
      this.sciTitle.textContent = card.title;
      this.sciBody.textContent = card.body;
      this.sciVocab.innerHTML = `<span class="vocab-term">${card.vocabTerm}:</span> ${card.vocabDef}`;
      this.sciRealWorld.textContent = card.realWorldNote;
      this.sciModal.classList.remove("hidden");
    }
    isModalOpen() {
      return !this.tutModal.classList.contains("hidden") || !this.sciModal.classList.contains("hidden") || !this.penModal.classList.contains("hidden") || !this.sumModal.classList.contains("hidden");
    }
    dismissActiveScienceCard() {
      if (!this.sciModal.classList.contains("hidden")) {
        this.sciModal.classList.add("hidden");
        this.cb.onScienceContinue();
        return true;
      }
      if (!this.tutModal.classList.contains("hidden")) {
        this.btnTutNext.click();
        return true;
      }
      return false;
    }
    showAlert(message, isInversion = false, durationSec = 2.6) {
      this.hudAlert.textContent = message;
      this.hudAlert.classList.toggle("alert-inversion", isInversion);
      this.hudAlert.classList.remove("hidden");
      this.alertTimer = durationSec;
    }
    syncSliderValue(val) {
      this.sensorSlider.value = String(Math.round(val));
    }
    updateHUD(stats, targetWaveVal, playerWaveVal, wavePhase, dtSec) {
      if (this.alertTimer > 0) {
        this.alertTimer -= dtSec;
        if (this.alertTimer <= 0) {
          this.hudAlert.classList.add("hidden");
        }
      }
      this.hudAlt.textContent = `${stats.altitudeKm.toFixed(1)} km`;
      this.hudSpeed.textContent = `${Math.round(stats.verticalSpeedMs)} m/s`;
      const linkPct = Math.round(stats.dataLinkPct);
      this.hudLinkText.textContent = `${linkPct}%`;
      this.hudLinkBar.style.width = `${linkPct}%`;
      this.hudLinkBar.style.backgroundColor = linkPct >= 65 ? "#6ee7a0" : linkPct >= 35 ? "#fbbf24" : "#f87171";
      this.hudScore.textContent = `${Math.round(stats.score)} pts`;
      const totalMin = Math.floor(stats.missionClockMinutes);
      const hrs = Math.floor(totalMin / 60);
      const mins = totalMin % 60;
      this.hudTime.textContent = `${hrs}h ${String(mins).padStart(2, "0")}m`;
      this.updateChutePanel(stats.chuteStage, stats.altitudeKm);
      this.sensorReadout.textContent = `${Math.round(stats.temperatureC)}\xB0C`;
      this.sensorPanel.classList.toggle("scrambled", stats.sensorScrambled);
      if (stats.sensorScrambled) {
        this.sensorLockBadge.textContent = "INVERSION!";
        this.sensorLockBadge.style.color = "#e879f9";
        this.btnRecalibrate.classList.remove("hidden");
        this.btnRecalibrate.textContent = this.isTouchDevice ? "Recalibrate Sensor" : "Recalibrate Sensor [R]";
      } else if (stats.sensorMatchQuality >= 0.72) {
        this.sensorLockBadge.textContent = "LOCKED \u2713";
        this.sensorLockBadge.style.color = "#6ee7a0";
        this.btnRecalibrate.classList.add("hidden");
      } else {
        this.sensorLockBadge.textContent = "TUNE GRAPH";
        this.sensorLockBadge.style.color = "#fbbf24";
        this.btnRecalibrate.classList.add("hidden");
      }
      this.drawSensorWaveform(targetWaveVal, playerWaveVal, wavePhase, stats.sensorScrambled);
    }
    updateChutePanel(currentStage, altKm) {
      const order = ["none", "drogue", "main", "stabilizer"];
      const idx = order.indexOf(currentStage);
      this.pillDrogue.className = `stage-pill ${idx >= 1 ? "done" : "next"}`;
      this.pillMain.className = `stage-pill ${idx >= 2 ? "done" : idx === 1 ? "next" : ""}`;
      this.pillStabilizer.className = `stage-pill ${idx >= 3 ? "done" : idx === 2 ? "next" : ""}`;
      const nextWindow = CHUTE_WINDOWS[idx];
      const keyHint = this.isTouchDevice ? "" : " [Space]";
      if (!nextWindow) {
        this.chuteStatusTag.textContent = "ALL DEPLOYED";
        this.chuteStatusTag.style.color = "#6ee7a0";
        this.chuteHint.textContent = "Stabilizer canopy steady for soft touchdown on ice cobbles.";
        this.btnDeployChute.disabled = true;
        this.btnDeployChute.classList.remove("btn-ready");
        this.btnDeployChute.textContent = "Final Descent Active";
        return;
      }
      const inWindow = altKm <= nextWindow.maxAltKm && altKm >= nextWindow.minAltKm;
      const tooHigh = altKm > nextWindow.maxAltKm;
      this.btnDeployChute.disabled = false;
      if (inWindow) {
        this.chuteStatusTag.textContent = "OPTIMAL WINDOW";
        this.chuteStatusTag.style.color = "#6ee7a0";
        this.chuteHint.textContent = `In target zone (${nextWindow.maxAltKm}\u2013${nextWindow.minAltKm} km)! Deploy now!`;
        this.btnDeployChute.classList.add("btn-ready");
        this.btnDeployChute.textContent = `Deploy ${nextWindow.label}${keyHint}`;
      } else if (tooHigh) {
        this.chuteStatusTag.textContent = `WAIT (${nextWindow.maxAltKm} km)`;
        this.chuteStatusTag.style.color = "#fbbf24";
        this.chuteHint.textContent = nextWindow.hint;
        this.btnDeployChute.classList.remove("btn-ready");
        this.btnDeployChute.textContent = `Arm ${nextWindow.label}${keyHint}`;
      } else {
        this.chuteStatusTag.textContent = "OVERDUE!";
        this.chuteStatusTag.style.color = "#f87171";
        this.chuteHint.textContent = `Below ${nextWindow.minAltKm} km \u2014 deploy immediately!`;
        this.btnDeployChute.classList.add("btn-ready");
        this.btnDeployChute.textContent = `Deploy ${nextWindow.label} NOW!`;
      }
    }
    drawSensorWaveform(targetVal, playerVal, phase, scrambled) {
      const ctx = this.sensorCtx;
      const w = this.sensorCanvas.width;
      const h = this.sensorCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(244, 162, 76, 0.14)";
      ctx.lineWidth = 1;
      for (let y = 16; y < h; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let x = 36; x < w; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      const drawCurve = (val, color, width, noiseAmp) => {
        const centerY = h - 10 - val / 100 * (h - 20);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const nx = x / w;
          let y = centerY + Math.sin(nx * Math.PI * 3.5 + phase) * 8 + Math.cos(nx * Math.PI * 1.8 - phase * 0.6) * 4;
          if (noiseAmp > 0) {
            y += Math.sin(x * 0.7 + phase * 11) * noiseAmp;
          }
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };
      drawCurve(targetVal, scrambled ? "#c084fc" : "#f4a24c", 3, scrambled ? 11 : 0);
      drawCurve(playerVal, "#8ecae6", 2.5, scrambled ? 3 : 0);
    }
    // Penetrometer Lab Phase
    startPenetrometerLab() {
      this.penIndex = 0;
      this.penAnimTime = 0;
      this.penLocked = false;
      this.loadPenetrometerSample();
      this.penModal.classList.remove("hidden");
    }
    loadPenetrometerSample() {
      const sample = PENETROMETER_SAMPLES[this.penIndex];
      this.penKicker.textContent = `Touchdown! \u2022 Penetrometer Lab (Sample ${this.penIndex + 1} of ${PENETROMETER_SAMPLES.length})`;
      this.penHint.innerHTML = `<span class="vocab-term">${sample.label}:</span> ${sample.hint}`;
      this.penFeedback.textContent = "";
      this.penLocked = false;
      this.penButtons.forEach((b) => {
        b.classList.remove("correct", "wrong");
        b.disabled = false;
      });
    }
    handlePenetrometerChoice(choice, btn) {
      const sample = PENETROMETER_SAMPLES[this.penIndex];
      const isCorrect = choice === sample.material;
      this.penLocked = true;
      this.cb.onPenetrometerAnswer(isCorrect);
      if (isCorrect) {
        btn.classList.add("correct");
        this.penFeedback.style.color = "#6ee7a0";
        this.penFeedback.textContent = sample.explanation;
      } else {
        btn.classList.add("wrong");
        const rightBtn = this.penButtons.find((b) => b.dataset.choice === sample.material);
        rightBtn?.classList.add("correct");
        this.penFeedback.style.color = "#fbbf24";
        this.penFeedback.textContent = `Close! ${sample.explanation}`;
      }
      window.setTimeout(() => {
        this.penIndex += 1;
        if (this.penIndex < PENETROMETER_SAMPLES.length) {
          this.loadPenetrometerSample();
        } else {
          this.penModal.classList.add("hidden");
          this.cb.onPenetrometerComplete();
        }
      }, 1850);
    }
    updatePenetrometerAnimation(dtSec) {
      if (this.penModal.classList.contains("hidden")) return;
      const sample = PENETROMETER_SAMPLES[this.penIndex];
      if (!sample) return;
      this.penAnimTime += dtSec;
      const ctx = this.penCtx;
      const w = this.penCanvas.width;
      const h = this.penCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(142, 202, 230, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.lineTo(w, h * 0.72);
      ctx.stroke();
      const cycle = this.penAnimTime * 0.75 % 1;
      const baseline = h * 0.72;
      ctx.strokeStyle = "#8ecae6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const t = x / w;
        const dt = t - 0.12;
        let val = 0;
        if (dt > 0) {
          const primary = sample.peakAmplitude * Math.exp(-dt * sample.decayRate * 4.2) * Math.sin(dt * sample.ringFrequency * Math.PI);
          const cushion = sample.secondaryBump * Math.exp(-Math.pow((dt - 0.28) / 0.14, 2));
          val = primary + cushion;
        }
        const reveal = t <= Math.min(1, cycle * 1.4 + 0.35) ? 1 : 0.22;
        const y = baseline - val * (h * 0.56) * reveal;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = "#d6bca3";
      ctx.font = '12px "Space Mono", monospace';
      ctx.fillText("FORCE (N)", 10, 18);
      ctx.fillText("IMPACT TIME (ms) \u2192", w - 148, h - 10);
    }
    showSummary(stats, records) {
      this.hudOverlay.classList.add("hidden");
      this.penModal.classList.add("hidden");
      this.sciModal.classList.add("hidden");
      this.sumTitle.textContent = stats.landingGrade === "S" || stats.landingGrade === "A" ? "Historic Touchdown on Titan!" : "Touchdown Complete \u2014 Surface Data Recovered!";
      this.sumScore.textContent = `${Math.round(stats.score)} pts`;
      this.sumGrade.textContent = stats.landingGrade;
      this.sumSpeed.textContent = `${stats.touchdownSpeedMs.toFixed(1)} m/s`;
      this.sumLink.textContent = `${Math.round(stats.avgDataLinkPct)}%`;
      this.sumPen.textContent = `${stats.penetrometerCorrect} / ${stats.penetrometerTotal}`;
      this.sumDebrief.textContent = `Your descent mosaic unlocked Titan\u2019s landing zone! Even at -179\xB0C, liquid methane rain carves tree-like dendritic channels through water-ice hills, washing smooth rounded water-ice cobbles onto damp methane-soaked sand near dark hydrocarbon seas.`;
      this.sumBest.textContent = `Personal Best: ${records.bestScore} pts \u2022 Missions Flown: ${records.missionsCompleted}`;
      this.sumModal.classList.remove("hidden");
    }
    getGlossaryCard() {
      return SCIENCE_CARDS.stabilizer_channels;
    }
  };

  // src/scenes/DescentScene.ts
  var DescentScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    records = {
      schemaVersion: 1,
      bestScore: 0,
      bestGrade: "",
      missionsCompleted: 0,
      tutorialSeen: false
    };
    // Visual layers
    bgHaze;
    bgClouds;
    bgTerrainFar;
    bgGround;
    hazeOverlay;
    // Probe & chutes
    probeContainer;
    probeSprite;
    activeChute;
    jettisonedShield;
    windStreaks = [];
    inversionBands = [];
    dustParticles = [];
    // Input
    cursors;
    keys;
    dragPointerX = null;
    // Mission state
    screen = "title";
    pausedForModal = false;
    seenCards = /* @__PURE__ */ new Set();
    stats;
    // Sensor & physics tracking
    targetWaveVal = 50;
    playerWaveVal = 50;
    wavePhase = 0;
    probeDriftX = 0;
    // -1..1 normalized offset
    probeVelX = 0;
    swayAngle = 0;
    linkSampleSum = 0;
    linkSampleCount = 0;
    touchdownAnimTimer = 0;
    isTouchdownSettling = false;
    lockBeepCooldown = 0;
    resizeHandler;
    constructor() {
      super({ key: "DescentScene" });
    }
    init() {
      this.screen = "title";
      this.pausedForModal = false;
      this.seenCards = /* @__PURE__ */ new Set();
      this.activeChute = null;
      this.jettisonedShield = null;
      this.windStreaks = [];
      this.inversionBands = [];
      this.dustParticles = [];
      this.isTouchdownSettling = false;
      this.touchdownAnimTimer = 0;
      this.resetStats();
    }
    resetStats() {
      this.stats = {
        altitudeKm: 160,
        verticalSpeedMs: 310,
        dataLinkPct: 100,
        avgDataLinkPct: 100,
        score: 0,
        chuteStage: "none",
        chuteTimings: {},
        inversionActive: false,
        sensorScrambled: false,
        sensorMatchQuality: 1,
        temperatureC: -120,
        pressureBar: 0.02,
        missionClockMinutes: 0,
        penetrometerCorrect: 0,
        penetrometerTotal: PENETROMETER_SAMPLES.length,
        touchdownSpeedMs: 0,
        landingGrade: "A"
      };
      this.targetWaveVal = 50;
      this.playerWaveVal = 50;
      this.wavePhase = 0;
      this.probeDriftX = 0;
      this.probeVelX = 0;
      this.linkSampleSum = 100;
      this.linkSampleCount = 1;
    }
    preload() {
      this.load.image("bg_haze", "assets/backgrounds/titan_upper_haze.png");
      this.load.image("bg_clouds", "assets/backgrounds/titan_cloud_layer.png");
      this.load.image("bg_terrain_far", "assets/backgrounds/titan_terrain_far.png");
      this.load.image("bg_ground", "assets/backgrounds/titan_surface_ground.png");
      this.load.image("probe", "assets/sprites/huygens_probe.png");
      this.load.image("chute_drogue", "assets/sprites/chute_drogue.png");
      this.load.image("chute_main", "assets/sprites/chute_main.png");
      this.load.image("chute_stabilizer", "assets/sprites/chute_stabilizer.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (!this.audio) {
        this.audio = new MissionAudio();
        void this.audio.init();
      }
      if (!this.ui) {
        this.ui = new UIManager({
          onStartClicked: () => this.handleStartClicked(),
          onTutorialComplete: () => this.beginActiveDescent(),
          onScienceContinue: () => this.handleScienceContinue(),
          onDeployChute: () => this.deployNextChute(),
          onSensorChange: (val) => {
            this.playerWaveVal = import_phaser.default.Math.Clamp(val, 0, 100);
          },
          onRecalibrate: () => this.recalibrateSensor(),
          onToggleMute: () => this.audio.toggleMute(),
          onOpenGuide: () => {
            if (this.screen === "playing" && !this.pausedForModal) {
              this.audio.playClick();
              this.pausedForModal = true;
              this.ui.showScienceCard(this.ui.getGlossaryCard());
            }
          },
          onPenetrometerAnswer: (correct) => {
            if (correct) {
              this.stats.penetrometerCorrect += 1;
              this.stats.score += 300;
              this.audio.playSuccess();
            } else {
              this.stats.score += 75;
              this.audio.playWarn();
            }
          },
          onPenetrometerComplete: () => this.finishMission(),
          onReplay: () => this.restartMission()
        });
      }
      this.bgHaze = this.add.tileSprite(w / 2, h / 2, w, h, "bg_haze").setDepth(0);
      this.bgClouds = this.add.tileSprite(w / 2, h * 0.52, w, h, "bg_clouds").setDepth(2).setAlpha(0.78);
      this.bgTerrainFar = this.add.tileSprite(w / 2, h + h * 0.45, w, h, "bg_terrain_far").setDepth(4).setAlpha(0);
      this.bgGround = this.add.tileSprite(w / 2, h + h * 0.6, w, h, "bg_ground").setDepth(6).setAlpha(0);
      this.hazeOverlay = this.add.rectangle(w / 2, h / 2, w, h, 13197860, 0.14).setDepth(7);
      for (let i = 0; i < 18; i++) {
        const streak = this.add.rectangle(
          import_phaser.default.Math.Between(0, w),
          import_phaser.default.Math.Between(0, h),
          import_phaser.default.Math.Between(2, 4),
          import_phaser.default.Math.Between(28, 74),
          16766888,
          import_phaser.default.Math.FloatBetween(0.08, 0.22)
        ).setDepth(5);
        this.windStreaks.push(streak);
      }
      const inversionAlts = [106, 76, 44];
      for (const altKm of inversionAlts) {
        const rect = this.add.rectangle(w / 2, -200, w, 92, 11032055, 0.2).setDepth(8).setVisible(false);
        const waveGfx = this.add.graphics().setDepth(9).setVisible(false);
        this.inversionBands.push({ altKm, triggered: false, rect, waveGfx });
      }
      this.probeContainer = this.add.container(w * 0.5, h * 0.42).setDepth(12);
      this.probeSprite = this.add.image(0, 0, "probe").setOrigin(0.5, 0.72);
      this.probeContainer.add(this.probeSprite);
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
        w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
        s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
        a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
        d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
        r: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R),
        m: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M),
        enter: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
      };
      this.input.on("pointerdown", (ptr) => {
        if (this.screen === "playing" && !this.pausedForModal) {
          this.dragPointerX = ptr.x;
        }
      });
      this.input.on("pointermove", (ptr) => {
        if (this.dragPointerX !== null && ptr.isDown && this.screen === "playing" && !this.pausedForModal) {
          const dx = ptr.x - this.dragPointerX;
          this.dragPointerX = ptr.x;
          this.probeDriftX = import_phaser.default.Math.Clamp(this.probeDriftX + dx / Math.max(300, this.scale.width * 0.6), -0.85, 0.85);
        }
      });
      this.input.on("pointerup", () => {
        this.dragPointerX = null;
      });
      this.applyLayout(w, h);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.registerWindowHandle();
      void loadMissionRecords().then((rec) => {
        this.records = rec;
        this.ui.setReadyForStart(this.records, this.audio.isMuted());
      });
    }
    applyLayout(w, h) {
      const scaleH = Math.max(h / 1024, w / 2048);
      this.bgHaze.setPosition(w / 2, h / 2).setSize(w, h).setTileScale(scaleH, scaleH);
      this.bgClouds.setPosition(w / 2, h * 0.5).setSize(w, h).setTileScale(scaleH * 0.9, scaleH * 0.9);
      this.bgTerrainFar.setSize(w, h).setTileScale(scaleH, scaleH);
      this.bgGround.setSize(w, h).setTileScale(scaleH, scaleH);
      this.hazeOverlay.setPosition(w / 2, h / 2).setSize(w, h);
      const minDim = Math.min(w, h);
      const probeScale = import_phaser.default.Math.Clamp(minDim * 0.19 / 258, 0.24, 0.48);
      this.probeSprite.setScale(probeScale);
      if (this.activeChute) {
        this.positionActiveChute();
      }
      for (const band of this.inversionBands) {
        band.rect.setSize(w, 92).setX(w / 2);
      }
    }
    handleStartClicked() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.resetStats();
      this.screen = "tutorial";
      this.pausedForModal = true;
      this.ui.showTutorial();
    }
    beginActiveDescent() {
      this.audio.playClick();
      this.screen = "playing";
      this.pausedForModal = false;
      this.ui.showGameplayHUD();
      this.ui.syncSliderValue(this.playerWaveVal);
      this.triggerScienceCard("upper_haze");
    }
    handleScienceContinue() {
      this.audio.playClick();
      this.pausedForModal = false;
      if (this.screen === "penetrometer") {
        this.ui.startPenetrometerLab();
      } else if (this.screen === "playing") {
        this.ui.showGameplayHUD();
      }
    }
    triggerScienceCard(cardId) {
      if (this.seenCards.has(cardId)) return;
      const card = SCIENCE_CARDS[cardId];
      if (!card) return;
      this.seenCards.add(cardId);
      this.pausedForModal = true;
      this.ui.showScienceCard(card);
    }
    deployNextChute() {
      if (this.screen !== "playing" || this.pausedForModal || this.isTouchdownSettling) return;
      const order = ["none", "drogue", "main", "stabilizer"];
      const idx = order.indexOf(this.stats.chuteStage);
      const win = CHUTE_WINDOWS[idx];
      if (!win) return;
      const alt = this.stats.altitudeKm;
      let timing;
      if (Math.abs(alt - win.idealAltKm) <= 7) {
        timing = "perfect";
        this.stats.score += 250;
        this.ui.showAlert(`Perfect ${win.label} Timing! +250 Research`, false, 2.4);
        this.audio.playSuccess();
      } else if (alt <= win.maxAltKm && alt >= win.minAltKm) {
        timing = "good";
        this.stats.score += 150;
        this.ui.showAlert(`${win.label} Deployed in Window! +150 Research`, false, 2.2);
        this.audio.playChute();
      } else if (alt > win.maxAltKm) {
        timing = "early";
        this.stats.score += 60;
        this.stats.dataLinkPct = Math.max(25, this.stats.dataLinkPct - 6);
        this.ui.showAlert(`Deployed ${win.label} Early \u2014 High Dynamic Pressure!`, false, 2.5);
        this.audio.playWarn();
      } else {
        timing = "late";
        this.stats.score += 80;
        this.ui.showAlert(`${win.label} Deployed Late \u2014 Braking Hard!`, false, 2.4);
        this.audio.playChute();
      }
      this.audio.playChute();
      this.stats.chuteStage = win.stage;
      this.stats.chuteTimings[win.stage] = timing;
      this.attachChuteSprite(win.stage);
      if (win.stage === "main") {
        this.spawnHeatShieldJettison();
      }
    }
    attachChuteSprite(stage) {
      if (this.activeChute) {
        this.activeChute.destroy();
        this.activeChute = null;
      }
      const key = stage === "drogue" ? "chute_drogue" : stage === "main" ? "chute_main" : "chute_stabilizer";
      const chute = this.add.image(0, 0, key).setOrigin(0.5, 0.96);
      this.probeContainer.addAt(chute, 0);
      this.activeChute = chute;
      const targetScale = this.positionActiveChute();
      chute.setScale(targetScale * 0.2, targetScale * 0.1);
      this.tweens.add({
        targets: chute,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 380,
        ease: "Back.easeOut"
      });
    }
    positionActiveChute() {
      if (!this.activeChute) return 0.35;
      const probeH = this.probeSprite.displayHeight;
      this.activeChute.setPosition(0, -probeH * 0.24);
      const stageMult = this.stats.chuteStage === "main" ? 0.62 : this.stats.chuteStage === "stabilizer" ? 0.5 : 0.72;
      const targetScale = this.probeSprite.scale * stageMult;
      this.activeChute.setScale(targetScale);
      return targetScale;
    }
    spawnHeatShieldJettison() {
      if (this.jettisonedShield) {
        this.jettisonedShield.destroy();
      }
      const g = this.add.graphics().setDepth(11);
      g.fillStyle(4934221, 1);
      g.lineStyle(2, 1840144, 1);
      g.fillEllipse(0, 0, this.probeSprite.displayWidth * 0.62, 18);
      g.strokeEllipse(0, 0, this.probeSprite.displayWidth * 0.62, 18);
      g.setPosition(this.probeContainer.x, this.probeContainer.y + this.probeSprite.displayHeight * 0.22);
      this.jettisonedShield = g;
      this.tweens.add({
        targets: g,
        y: this.scale.height + 120,
        x: g.x - 90,
        angle: -35,
        alpha: 0.2,
        duration: 1800,
        ease: "Quad.easeIn",
        onComplete: () => {
          g.destroy();
          if (this.jettisonedShield === g) this.jettisonedShield = null;
        }
      });
    }
    recalibrateSensor() {
      if (this.screen !== "playing" || !this.stats.sensorScrambled) return;
      this.stats.sensorScrambled = false;
      this.stats.score += 100;
      this.stats.dataLinkPct = Math.min(100, this.stats.dataLinkPct + 12);
      this.audio.playLock();
      this.ui.showAlert("Sensor Recalibrated! +100 Research", false, 2);
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.m)) {
        const muted = this.audio.toggleMute();
        this.ui.updateMuteLabel(muted);
      }
      if (this.pausedForModal) {
        if (import_phaser.default.Input.Keyboard.JustDown(this.keys.enter) || import_phaser.default.Input.Keyboard.JustDown(this.keys.space)) {
          this.ui.dismissActiveScienceCard();
        }
        if (this.screen === "penetrometer") {
          this.ui.updatePenetrometerAnimation(dt);
        }
        return;
      }
      if (this.screen === "title") {
        this.wavePhase += dt * 1.4;
        this.bgHaze.tilePositionX += dt * 12;
        this.bgClouds.tilePositionX += dt * 28;
        const sideX = w > 760 ? w * 0.14 : w * 0.5;
        const sideY = w > 760 ? h * 0.34 : h * 0.12;
        this.probeContainer.setPosition(
          sideX + Math.sin(this.wavePhase * 0.7) * 14,
          sideY + Math.cos(this.wavePhase) * 9
        );
        this.probeContainer.setRotation(Math.sin(this.wavePhase * 0.9) * 0.06);
        return;
      }
      if (this.screen === "penetrometer") {
        this.ui.updatePenetrometerAnimation(dt);
        return;
      }
      if (this.screen !== "playing") return;
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.space)) {
        this.deployNextChute();
      }
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys.r)) {
        this.recalibrateSensor();
      }
      const tuneSpeed = 52;
      if (this.cursors.up.isDown || this.keys.w.isDown) {
        this.playerWaveVal = import_phaser.default.Math.Clamp(this.playerWaveVal + tuneSpeed * dt, 0, 100);
        this.ui.syncSliderValue(this.playerWaveVal);
      } else if (this.cursors.down.isDown || this.keys.s.isDown) {
        this.playerWaveVal = import_phaser.default.Math.Clamp(this.playerWaveVal - tuneSpeed * dt, 0, 100);
        this.ui.syncSliderValue(this.playerWaveVal);
      }
      let steerInput = 0;
      if (this.cursors.left.isDown || this.keys.a.isDown) steerInput -= 1;
      if (this.cursors.right.isDown || this.keys.d.isDown) steerInput += 1;
      if (this.isTouchdownSettling) {
        this.touchdownAnimTimer += dt;
        this.updateDustParticles(dt);
        if (this.touchdownAnimTimer >= 1.25) {
          this.isTouchdownSettling = false;
          this.screen = "penetrometer";
          this.triggerScienceCard("touchdown_penetrometer");
        }
        this.ui.updateHUD(this.stats, this.targetWaveVal, this.playerWaveVal, this.wavePhase, dt);
        return;
      }
      const targetSpeedByStage = {
        none: 290,
        drogue: 112,
        main: 38,
        stabilizer: 5.4
      };
      const desiredSpeed = targetSpeedByStage[this.stats.chuteStage];
      this.stats.verticalSpeedMs = import_phaser.default.Math.Linear(
        this.stats.verticalSpeedMs,
        desiredSpeed,
        Math.min(1, dt * 1.9)
      );
      const altRateByStage = {
        none: 2.65,
        drogue: 1.85,
        main: 1.45,
        stabilizer: 0.95
      };
      const altDrop = altRateByStage[this.stats.chuteStage] * dt;
      this.stats.altitudeKm = Math.max(0, this.stats.altitudeKm - altDrop);
      const progress = 1 - this.stats.altitudeKm / 160;
      this.stats.missionClockMinutes = progress * 147;
      if (this.stats.chuteStage === "none" && this.stats.altitudeKm < 128) {
        this.deployNextChute();
      } else if (this.stats.chuteStage === "drogue" && this.stats.altitudeKm < 90) {
        this.deployNextChute();
      } else if (this.stats.chuteStage === "main" && this.stats.altitudeKm < 26) {
        this.deployNextChute();
      }
      if (this.stats.altitudeKm <= 138 && !this.seenCards.has("hasi_sensors")) {
        this.triggerScienceCard("hasi_sensors");
      } else if (this.stats.altitudeKm <= 124 && !this.seenCards.has("main_chute")) {
        this.triggerScienceCard("main_chute");
      } else if (this.stats.altitudeKm <= 62 && !this.seenCards.has("stabilizer_channels")) {
        this.triggerScienceCard("stabilizer_channels");
      }
      const alt = this.stats.altitudeKm;
      if (alt > 42) {
        this.stats.temperatureC = -201 + (alt - 42) / 118 * 81;
      } else {
        this.stats.temperatureC = -179 - alt / 42 * 22;
      }
      this.stats.pressureBar = Number((1.47 * Math.exp(-alt / 42)).toFixed(2));
      this.wavePhase += dt * 3.1;
      this.targetWaveVal = 50 + Math.sin(progress * Math.PI * 6.5 + 0.4) * 28 + Math.cos(progress * Math.PI * 13) * 11;
      let insideBand = false;
      for (const band of this.inversionBands) {
        const distKm = alt - band.altKm;
        if (Math.abs(distKm) < 10) {
          band.rect.setVisible(true);
          band.waveGfx.setVisible(true);
          const bandY = h * 0.46 + distKm * (h * 0.055);
          band.rect.setY(bandY);
          this.drawInversionShimmer(band.waveGfx, w, bandY);
          if (Math.abs(distKm) < 2.4) {
            insideBand = true;
            if (!band.triggered) {
              band.triggered = true;
              this.stats.sensorScrambled = true;
              this.audio.playThermalStatic();
              this.ui.showAlert("Thermal Inversion Pocket! Recalibrate Sensor!", true, 3);
              this.triggerScienceCard("thermal_inversion");
            }
          }
        } else {
          band.rect.setVisible(false);
          band.waveGfx.setVisible(false);
        }
      }
      this.stats.inversionActive = insideBand;
      const diff = Math.abs(this.targetWaveVal - this.playerWaveVal);
      this.stats.sensorMatchQuality = this.stats.sensorScrambled ? 0.15 : import_phaser.default.Math.Clamp(1 - diff / 34, 0, 1);
      if (this.stats.sensorScrambled) {
        this.stats.dataLinkPct = Math.max(15, this.stats.dataLinkPct - 7.5 * dt);
      } else if (this.stats.sensorMatchQuality >= 0.68) {
        this.stats.dataLinkPct = Math.min(100, this.stats.dataLinkPct + 6.5 * dt);
        this.stats.score += 18 * dt;
        this.lockBeepCooldown -= dt;
        if (this.lockBeepCooldown <= 0) {
          this.lockBeepCooldown = 3.2;
          this.audio.playLock();
        }
      } else {
        this.stats.dataLinkPct = Math.max(20, this.stats.dataLinkPct - 4.2 * dt);
      }
      this.linkSampleSum += this.stats.dataLinkPct;
      this.linkSampleCount += 1;
      this.stats.avgDataLinkPct = this.linkSampleSum / this.linkSampleCount;
      const windGust = Math.sin(this.wavePhase * 0.45) * 0.24;
      this.probeVelX = import_phaser.default.Math.Linear(this.probeVelX, windGust + steerInput * 0.72, dt * 3);
      this.probeDriftX = import_phaser.default.Math.Clamp(this.probeDriftX + this.probeVelX * dt, -0.78, 0.78);
      this.swayAngle = import_phaser.default.Math.Linear(
        this.swayAngle,
        -this.probeVelX * 0.18 + Math.sin(this.wavePhase * 1.1) * 0.04,
        dt * 4
      );
      const probeX = w * 0.5 + this.probeDriftX * (w * 0.26);
      let probeY = h * 0.39 + Math.sin(this.wavePhase * 0.8) * 6;
      const scrollHoriz = (26 + this.probeVelX * 38) * dt;
      this.bgHaze.tilePositionX += scrollHoriz * 0.22;
      this.bgClouds.tilePositionX += scrollHoriz * 0.85;
      this.bgClouds.tilePositionY -= this.stats.verticalSpeedMs * 0.16 * dt;
      const tintR = Math.round(import_phaser.default.Math.Linear(215, 255, progress));
      const tintG = Math.round(import_phaser.default.Math.Linear(195, 225, progress));
      const tintB = Math.round(import_phaser.default.Math.Linear(180, 195, progress));
      this.bgHaze.setTint(import_phaser.default.Display.Color.GetColor(tintR, tintG, tintB));
      this.hazeOverlay.setAlpha(import_phaser.default.Math.Linear(0.08, 0.22, progress));
      if (alt < 68) {
        const tProg = import_phaser.default.Math.Clamp((68 - alt) / 68, 0, 1);
        this.bgTerrainFar.setAlpha(import_phaser.default.Math.Clamp(tProg * 1.5, 0, 0.95));
        this.bgTerrainFar.setY(import_phaser.default.Math.Linear(h * 1.18, h * 0.56, tProg));
        this.bgTerrainFar.tilePositionX += scrollHoriz * 0.55;
      } else {
        this.bgTerrainFar.setAlpha(0);
      }
      if (alt < 22) {
        const gProg = import_phaser.default.Math.Clamp((22 - alt) / 22, 0, 1);
        this.bgGround.setAlpha(import_phaser.default.Math.Clamp(gProg * 2.2, 0, 1));
        this.bgGround.setY(import_phaser.default.Math.Linear(h * 1.28, h * 0.54, gProg));
        this.bgGround.tilePositionX += scrollHoriz * 1.25;
        if (gProg > 0.65) {
          const landT = (gProg - 0.65) / 0.35;
          probeY = import_phaser.default.Math.Linear(h * 0.39, h * 0.64, landT);
        }
      } else {
        this.bgGround.setAlpha(0);
      }
      this.probeContainer.setPosition(probeX, probeY);
      this.probeContainer.setRotation(this.swayAngle);
      const streakSpeed = Math.max(90, this.stats.verticalSpeedMs * 2.1);
      for (const s of this.windStreaks) {
        s.y -= streakSpeed * dt;
        s.x -= scrollHoriz * 1.1;
        if (s.y < -80) {
          s.y = h + 60;
          s.x = import_phaser.default.Math.Between(0, w);
        }
      }
      if (this.stats.altitudeKm <= 0) {
        this.triggerTouchdown();
      }
      this.ui.updateHUD(this.stats, this.targetWaveVal, this.playerWaveVal, this.wavePhase, dt);
    }
    drawInversionShimmer(g, w, centerY) {
      g.clear();
      g.lineStyle(2.5, 15235577, 0.65);
      for (let row = -1; row <= 1; row++) {
        g.beginPath();
        const baseY = centerY + row * 24;
        for (let x = 0; x <= w; x += 28) {
          const y = baseY + Math.sin(x * 0.025 + this.wavePhase * 3 + row) * 7;
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.strokePath();
      }
    }
    triggerTouchdown() {
      this.isTouchdownSettling = true;
      this.touchdownAnimTimer = 0;
      this.stats.touchdownSpeedMs = Math.max(3.8, Math.min(18, this.stats.verticalSpeedMs));
      this.audio.playImpact();
      const groundY = this.probeContainer.y;
      this.tweens.add({
        targets: this.probeContainer,
        y: groundY - 14,
        rotation: 0.08,
        duration: 180,
        yoyo: true,
        ease: "Quad.easeOut",
        onComplete: () => {
          this.probeContainer.setRotation(0.03);
        }
      });
      for (let i = 0; i < 16; i++) {
        const p = this.add.circle(
          this.probeContainer.x + import_phaser.default.Math.Between(-36, 36),
          this.probeContainer.y + this.probeSprite.displayHeight * 0.24,
          import_phaser.default.Math.Between(4, 10),
          i % 3 === 0 ? 9358054 : 14251830,
          0.75
        ).setDepth(13);
        p.setData("vx", import_phaser.default.Math.FloatBetween(-95, 95));
        p.setData("vy", import_phaser.default.Math.FloatBetween(-80, -20));
        this.dustParticles.push(p);
      }
      if (this.activeChute) {
        this.tweens.add({
          targets: this.activeChute,
          alpha: 0.35,
          angle: 28,
          y: this.activeChute.y + 24,
          duration: 900,
          ease: "Quad.easeOut"
        });
      }
    }
    updateDustParticles(dt) {
      for (const p of this.dustParticles) {
        if (!p.active) continue;
        const vx = p.getData("vx") || 0;
        const vy = (p.getData("vy") || 0) + 120 * dt;
        p.setData("vy", vy);
        p.x += vx * dt;
        p.y += vy * dt;
        p.alpha = Math.max(0, p.alpha - dt * 0.75);
      }
    }
    finishMission() {
      this.screen = "gameover";
      this.pausedForModal = true;
      if (this.stats.touchdownSpeedMs <= 7.5) this.stats.score += 350;
      this.stats.score += Math.round(this.stats.avgDataLinkPct * 3);
      const s = this.stats.score;
      this.stats.landingGrade = s >= 2300 ? "S" : s >= 1800 ? "A" : s >= 1300 ? "B" : "C";
      this.records = {
        schemaVersion: 1,
        bestScore: Math.max(this.records.bestScore, Math.round(s)),
        bestGrade: !this.records.bestGrade || this.stats.landingGrade < this.records.bestGrade ? this.stats.landingGrade : this.records.bestGrade,
        missionsCompleted: this.records.missionsCompleted + 1,
        tutorialSeen: true
      };
      void saveMissionRecords(this.records);
      this.audio.playSuccess();
      this.ui.showSummary(this.stats, this.records);
    }
    restartMission() {
      this.audio.playClick();
      this.dustParticles.forEach((p) => p.destroy());
      this.dustParticles = [];
      if (this.activeChute) {
        this.activeChute.destroy();
        this.activeChute = null;
      }
      this.seenCards.clear();
      this.inversionBands.forEach((b) => {
        b.triggered = false;
        b.rect.setVisible(false);
        b.waveGfx.setVisible(false);
      });
      this.resetStats();
      this.isTouchdownSettling = false;
      this.screen = "playing";
      this.pausedForModal = false;
      this.ui.showGameplayHUD();
      this.ui.syncSliderValue(this.playerWaveVal);
      this.ui.showAlert("New Descent Initiated \u2014 Watch Altitude for Drogue Chute!", false, 2.5);
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.screen,
            score: Math.round(self.stats.score),
            lives: 1,
            altitudeKm: Number(self.stats.altitudeKm.toFixed(1)),
            chuteStage: self.stats.chuteStage,
            dataLinkPct: Math.round(self.stats.dataLinkPct),
            paused: self.pausedForModal,
            player: {
              x: Math.round(self.probeContainer?.x ?? 0),
              y: Math.round(self.probeContainer?.y ?? 0)
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.pausedForModal = true;
        },
        resume() {
          self.pausedForModal = false;
        },
        deployChute() {
          self.deployNextChute();
        },
        setSensorValue(val) {
          self.playerWaveVal = import_phaser.default.Math.Clamp(val, 0, 100);
          self.ui.syncSliderValue(self.playerWaveVal);
        },
        recalibrateSensor() {
          self.recalibrateSensor();
        },
        skipToTouchdown() {
          self.seenCards.add("upper_haze");
          self.seenCards.add("hasi_sensors");
          self.seenCards.add("main_chute");
          self.seenCards.add("thermal_inversion");
          self.seenCards.add("stabilizer_channels");
          self.pausedForModal = false;
          self.stats.chuteStage = "stabilizer";
          self.attachChuteSprite("stabilizer");
          self.stats.altitudeKm = 1.2;
          self.stats.verticalSpeedMs = 5.4;
        }
      };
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
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a0c06",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [DescentScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTNWY2gwei9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGVzY2VudFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjaWVuY2VDb250ZW50LnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aU1hbmFnZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRGVzY2VudFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRGVzY2VudFNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gdW5rbm93biB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7IF9yZW5kZXJPcHRpb25zPzogeyB3cmFwRnJhbWU/OiBib29sZWFuIH0gfVxuICAgIHwgdW5kZWZpbmVkO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7XG4gICAgICAgIF9od1JlcGVhdFBhdGNoZWQ/OiBib29sZWFuO1xuICAgICAgICBydW46IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICAgIGZyYW1lPzoge1xuICAgICAgICAgIHUwOiBudW1iZXI7XG4gICAgICAgICAgdjA6IG51bWJlcjtcbiAgICAgICAgICB1MTogbnVtYmVyO1xuICAgICAgICAgIHYxOiBudW1iZXI7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTOiBudW1iZXI7IHdyYXBUOiBudW1iZXIgfSB9O1xuICAgICAgICB9O1xuICAgICAgICB1dk1hdHJpeD86IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcblxuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eCwgZ28sIGVsKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIGlmIChzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMpIHtcbiAgICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgfVxuICAgIGlmIChod1JlcGVhdCAmJiB0aGlzLnV2TWF0cml4KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgaWYgZm9udHMgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMGMwNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW0Rlc2NlbnRTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTWlzc2lvbkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQ0hVVEVfV0lORE9XUywgUEVORVRST01FVEVSX1NBTVBMRVMsIFNDSUVOQ0VfQ0FSRFMgfSBmcm9tICcuLi9zY2llbmNlQ29udGVudCc7XG5pbXBvcnQgeyBsb2FkTWlzc2lvblJlY29yZHMsIHNhdmVNaXNzaW9uUmVjb3JkcyB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBDaHV0ZVN0YWdlLCBNaXNzaW9uU2NyZWVuLCBNaXNzaW9uU3RhdHMsIFNhdmVkUmVjb3JkcyB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFVJTWFuYWdlciB9IGZyb20gJy4uL3VpTWFuYWdlcic7XG5cbmludGVyZmFjZSBJbnZlcnNpb25CYW5kIHtcbiAgYWx0S206IG51bWJlcjtcbiAgdHJpZ2dlcmVkOiBib29sZWFuO1xuICByZWN0OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICB3YXZlR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG59XG5cbmV4cG9ydCBjbGFzcyBEZXNjZW50U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogTWlzc2lvbkF1ZGlvO1xuICBwcml2YXRlIHVpITogVUlNYW5hZ2VyO1xuICBwcml2YXRlIHJlY29yZHM6IFNhdmVkUmVjb3JkcyA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGJlc3RTY29yZTogMCxcbiAgICBiZXN0R3JhZGU6ICcnLFxuICAgIG1pc3Npb25zQ29tcGxldGVkOiAwLFxuICAgIHR1dG9yaWFsU2VlbjogZmFsc2UsXG4gIH07XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGJnSGF6ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGJnQ2xvdWRzITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYmdUZXJyYWluRmFyITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYmdHcm91bmQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBoYXplT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgLy8gUHJvYmUgJiBjaHV0ZXNcbiAgcHJpdmF0ZSBwcm9iZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHJvYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYWN0aXZlQ2h1dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsO1xuICBwcml2YXRlIGpldHRpc29uZWRTaGllbGQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MgfCBudWxsO1xuICBwcml2YXRlIHdpbmRTdHJlYWtzOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBpbnZlcnNpb25CYW5kczogSW52ZXJzaW9uQmFuZFtdID0gW107XG4gIHByaXZhdGUgZHVzdFBhcnRpY2xlczogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdID0gW107XG5cbiAgLy8gSW5wdXRcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBlbnRlcjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSBkcmFnUG9pbnRlclg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIE1pc3Npb24gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IE1pc3Npb25TY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gIHByaXZhdGUgc2VlbkNhcmRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc3RhdHMhOiBNaXNzaW9uU3RhdHM7XG5cbiAgLy8gU2Vuc29yICYgcGh5c2ljcyB0cmFja2luZ1xuICBwcml2YXRlIHRhcmdldFdhdmVWYWwgPSA1MDtcbiAgcHJpdmF0ZSBwbGF5ZXJXYXZlVmFsID0gNTA7XG4gIHByaXZhdGUgd2F2ZVBoYXNlID0gMDtcbiAgcHJpdmF0ZSBwcm9iZURyaWZ0WCA9IDA7IC8vIC0xLi4xIG5vcm1hbGl6ZWQgb2Zmc2V0XG4gIHByaXZhdGUgcHJvYmVWZWxYID0gMDtcbiAgcHJpdmF0ZSBzd2F5QW5nbGUgPSAwO1xuICBwcml2YXRlIGxpbmtTYW1wbGVTdW0gPSAwO1xuICBwcml2YXRlIGxpbmtTYW1wbGVDb3VudCA9IDA7XG4gIHByaXZhdGUgdG91Y2hkb3duQW5pbVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBpc1RvdWNoZG93blNldHRsaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgbG9ja0JlZXBDb29sZG93biA9IDA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Rlc2NlbnRTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgdGhpcy5zZWVuQ2FyZHMgPSBuZXcgU2V0KCk7XG4gICAgdGhpcy5hY3RpdmVDaHV0ZSA9IG51bGw7XG4gICAgdGhpcy5qZXR0aXNvbmVkU2hpZWxkID0gbnVsbDtcbiAgICB0aGlzLndpbmRTdHJlYWtzID0gW107XG4gICAgdGhpcy5pbnZlcnNpb25CYW5kcyA9IFtdO1xuICAgIHRoaXMuZHVzdFBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuaXNUb3VjaGRvd25TZXR0bGluZyA9IGZhbHNlO1xuICAgIHRoaXMudG91Y2hkb3duQW5pbVRpbWVyID0gMDtcbiAgICB0aGlzLnJlc2V0U3RhdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRTdGF0cygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRzID0ge1xuICAgICAgYWx0aXR1ZGVLbTogMTYwLjAsXG4gICAgICB2ZXJ0aWNhbFNwZWVkTXM6IDMxMCxcbiAgICAgIGRhdGFMaW5rUGN0OiAxMDAsXG4gICAgICBhdmdEYXRhTGlua1BjdDogMTAwLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBjaHV0ZVN0YWdlOiAnbm9uZScsXG4gICAgICBjaHV0ZVRpbWluZ3M6IHt9LFxuICAgICAgaW52ZXJzaW9uQWN0aXZlOiBmYWxzZSxcbiAgICAgIHNlbnNvclNjcmFtYmxlZDogZmFsc2UsXG4gICAgICBzZW5zb3JNYXRjaFF1YWxpdHk6IDEsXG4gICAgICB0ZW1wZXJhdHVyZUM6IC0xMjAsXG4gICAgICBwcmVzc3VyZUJhcjogMC4wMixcbiAgICAgIG1pc3Npb25DbG9ja01pbnV0ZXM6IDAsXG4gICAgICBwZW5ldHJvbWV0ZXJDb3JyZWN0OiAwLFxuICAgICAgcGVuZXRyb21ldGVyVG90YWw6IFBFTkVUUk9NRVRFUl9TQU1QTEVTLmxlbmd0aCxcbiAgICAgIHRvdWNoZG93blNwZWVkTXM6IDAsXG4gICAgICBsYW5kaW5nR3JhZGU6ICdBJyxcbiAgICB9O1xuICAgIHRoaXMudGFyZ2V0V2F2ZVZhbCA9IDUwO1xuICAgIHRoaXMucGxheWVyV2F2ZVZhbCA9IDUwO1xuICAgIHRoaXMud2F2ZVBoYXNlID0gMDtcbiAgICB0aGlzLnByb2JlRHJpZnRYID0gMDtcbiAgICB0aGlzLnByb2JlVmVsWCA9IDA7XG4gICAgdGhpcy5saW5rU2FtcGxlU3VtID0gMTAwO1xuICAgIHRoaXMubGlua1NhbXBsZUNvdW50ID0gMTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19oYXplJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aXRhbl91cHBlcl9oYXplLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfY2xvdWRzJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aXRhbl9jbG91ZF9sYXllci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3RlcnJhaW5fZmFyJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aXRhbl90ZXJyYWluX2Zhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2dyb3VuZCcsICdhc3NldHMvYmFja2dyb3VuZHMvdGl0YW5fc3VyZmFjZV9ncm91bmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZScsICdhc3NldHMvc3ByaXRlcy9odXlnZW5zX3Byb2JlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2h1dGVfZHJvZ3VlJywgJ2Fzc2V0cy9zcHJpdGVzL2NodXRlX2Ryb2d1ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NodXRlX21haW4nLCAnYXNzZXRzL3Nwcml0ZXMvY2h1dGVfbWFpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NodXRlX3N0YWJpbGl6ZXInLCAnYXNzZXRzL3Nwcml0ZXMvY2h1dGVfc3RhYmlsaXplci5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBJbml0aWFsaXplIEF1ZGlvICYgVUkgb25jZSAoc2luZ2xldG9uLXNhZmUgYWNyb3NzIHJlc3RhcnRzKVxuICAgIGlmICghdGhpcy5hdWRpbykge1xuICAgICAgdGhpcy5hdWRpbyA9IG5ldyBNaXNzaW9uQXVkaW8oKTtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby5pbml0KCk7XG4gICAgfVxuICAgIGlmICghdGhpcy51aSkge1xuICAgICAgdGhpcy51aSA9IG5ldyBVSU1hbmFnZXIoe1xuICAgICAgICBvblN0YXJ0Q2xpY2tlZDogKCkgPT4gdGhpcy5oYW5kbGVTdGFydENsaWNrZWQoKSxcbiAgICAgICAgb25UdXRvcmlhbENvbXBsZXRlOiAoKSA9PiB0aGlzLmJlZ2luQWN0aXZlRGVzY2VudCgpLFxuICAgICAgICBvblNjaWVuY2VDb250aW51ZTogKCkgPT4gdGhpcy5oYW5kbGVTY2llbmNlQ29udGludWUoKSxcbiAgICAgICAgb25EZXBsb3lDaHV0ZTogKCkgPT4gdGhpcy5kZXBsb3lOZXh0Q2h1dGUoKSxcbiAgICAgICAgb25TZW5zb3JDaGFuZ2U6ICh2YWwpID0+IHtcbiAgICAgICAgICB0aGlzLnBsYXllcldhdmVWYWwgPSBQaGFzZXIuTWF0aC5DbGFtcCh2YWwsIDAsIDEwMCk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uUmVjYWxpYnJhdGU6ICgpID0+IHRoaXMucmVjYWxpYnJhdGVTZW5zb3IoKSxcbiAgICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICAgICAgb25PcGVuR3VpZGU6ICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWRGb3JNb2RhbCkge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgICAgIHRoaXMucGF1c2VkRm9yTW9kYWwgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy51aS5zaG93U2NpZW5jZUNhcmQodGhpcy51aS5nZXRHbG9zc2FyeUNhcmQoKSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICBvblBlbmV0cm9tZXRlckFuc3dlcjogKGNvcnJlY3QpID0+IHtcbiAgICAgICAgICBpZiAoY29ycmVjdCkge1xuICAgICAgICAgICAgdGhpcy5zdGF0cy5wZW5ldHJvbWV0ZXJDb3JyZWN0ICs9IDE7XG4gICAgICAgICAgICB0aGlzLnN0YXRzLnNjb3JlICs9IDMwMDtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVN1Y2Nlc3MoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5zdGF0cy5zY29yZSArPSA3NTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVdhcm4oKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIG9uUGVuZXRyb21ldGVyQ29tcGxldGU6ICgpID0+IHRoaXMuZmluaXNoTWlzc2lvbigpLFxuICAgICAgICBvblJlcGxheTogKCkgPT4gdGhpcy5yZXN0YXJ0TWlzc2lvbigpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgbGF5ZXJlZCBUaXRhbiBhdG1vc3BoZXJpYyBzY2VuZVxuICAgIHRoaXMuYmdIYXplID0gdGhpcy5hZGQudGlsZVNwcml0ZSh3IC8gMiwgaCAvIDIsIHcsIGgsICdiZ19oYXplJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ0Nsb3VkcyA9IHRoaXMuYWRkLnRpbGVTcHJpdGUodyAvIDIsIGggKiAwLjUyLCB3LCBoLCAnYmdfY2xvdWRzJykuc2V0RGVwdGgoMikuc2V0QWxwaGEoMC43OCk7XG4gICAgdGhpcy5iZ1RlcnJhaW5GYXIgPSB0aGlzLmFkZC50aWxlU3ByaXRlKHcgLyAyLCBoICsgaCAqIDAuNDUsIHcsIGgsICdiZ190ZXJyYWluX2ZhcicpLnNldERlcHRoKDQpLnNldEFscGhhKDApO1xuICAgIHRoaXMuYmdHcm91bmQgPSB0aGlzLmFkZC50aWxlU3ByaXRlKHcgLyAyLCBoICsgaCAqIDAuNiwgdywgaCwgJ2JnX2dyb3VuZCcpLnNldERlcHRoKDYpLnNldEFscGhhKDApO1xuXG4gICAgLy8gU3VidGxlIGF0bW9zcGhlcmljIGhhemUgdGludCB2ZWlsXG4gICAgdGhpcy5oYXplT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHhjOTYyMjQsIDAuMTQpXG4gICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICAvLyBXaW5kIHN0cmVha3MgZm9yIG1vdGlvbiBmZWVsXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICBjb25zdCBzdHJlYWsgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgdyksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCBoKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIsIDQpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMjgsIDc0KSxcbiAgICAgICAgICAweGZmZDdhOCxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4wOCwgMC4yMilcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgICB0aGlzLndpbmRTdHJlYWtzLnB1c2goc3RyZWFrKTtcbiAgICB9XG5cbiAgICAvLyBUaGVybWFsIEludmVyc2lvbiBhdG1vc3BoZXJpYyBzaGltbWVyIGJhbmRzXG4gICAgY29uc3QgaW52ZXJzaW9uQWx0cyA9IFsxMDYsIDc2LCA0NF07XG4gICAgZm9yIChjb25zdCBhbHRLbSBvZiBpbnZlcnNpb25BbHRzKSB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSh3IC8gMiwgLTIwMCwgdywgOTIsIDB4YTg1NWY3LCAwLjIpXG4gICAgICAgIC5zZXREZXB0aCg4KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCB3YXZlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuaW52ZXJzaW9uQmFuZHMucHVzaCh7IGFsdEttLCB0cmlnZ2VyZWQ6IGZhbHNlLCByZWN0LCB3YXZlR2Z4IH0pO1xuICAgIH1cblxuICAgIC8vIEh1eWdlbnMgUHJvYmUgQ29udGFpbmVyXG4gICAgdGhpcy5wcm9iZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih3ICogMC41LCBoICogMC40Mikuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJvYmUnKS5zZXRPcmlnaW4oMC41LCAwLjcyKTtcbiAgICB0aGlzLnByb2JlQ29udGFpbmVyLmFkZCh0aGlzLnByb2JlU3ByaXRlKTtcblxuICAgIC8vIEtleWJvYXJkICYgcG9pbnRlciBiaW5kaW5nc1xuICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQhLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICB0aGlzLmtleXMgPSB7XG4gICAgICBzcGFjZTogdGhpcy5pbnB1dC5rZXlib2FyZCEuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICB3OiB0aGlzLmlucHV0LmtleWJvYXJkIS5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgczogdGhpcy5pbnB1dC5rZXlib2FyZCEuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgIGE6IHRoaXMuaW5wdXQua2V5Ym9hcmQhLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICBkOiB0aGlzLmlucHV0LmtleWJvYXJkIS5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgcjogdGhpcy5pbnB1dC5rZXlib2FyZCEuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKSxcbiAgICAgIG06IHRoaXMuaW5wdXQua2V5Ym9hcmQhLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTSksXG4gICAgICBlbnRlcjogdGhpcy5pbnB1dC5rZXlib2FyZCEuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUiksXG4gICAgfTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZEZvck1vZGFsKSB7XG4gICAgICAgIHRoaXMuZHJhZ1BvaW50ZXJYID0gcHRyLng7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ1BvaW50ZXJYICE9PSBudWxsICYmIHB0ci5pc0Rvd24gJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWRGb3JNb2RhbCkge1xuICAgICAgICBjb25zdCBkeCA9IHB0ci54IC0gdGhpcy5kcmFnUG9pbnRlclg7XG4gICAgICAgIHRoaXMuZHJhZ1BvaW50ZXJYID0gcHRyLng7XG4gICAgICAgIHRoaXMucHJvYmVEcmlmdFggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnByb2JlRHJpZnRYICsgZHggLyBNYXRoLm1heCgzMDAsIHRoaXMuc2NhbGUud2lkdGggKiAwLjYpLCAtMC44NSwgMC44NSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5kcmFnUG9pbnRlclggPSBudWxsO1xuICAgIH0pO1xuXG4gICAgLy8gTGF5b3V0ICYgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5hcHBseUxheW91dCh3LCBoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHJlY29yZHMgYW5kIGVuYWJsZSBTdGFydCBDVEFcbiAgICB2b2lkIGxvYWRNaXNzaW9uUmVjb3JkcygpLnRoZW4oKHJlYykgPT4ge1xuICAgICAgdGhpcy5yZWNvcmRzID0gcmVjO1xuICAgICAgdGhpcy51aS5zZXRSZWFkeUZvclN0YXJ0KHRoaXMucmVjb3JkcywgdGhpcy5hdWRpby5pc011dGVkKCkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlSCA9IE1hdGgubWF4KGggLyAxMDI0LCB3IC8gMjA0OCk7XG5cbiAgICB0aGlzLmJnSGF6ZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCkuc2V0VGlsZVNjYWxlKHNjYWxlSCwgc2NhbGVIKTtcbiAgICB0aGlzLmJnQ2xvdWRzLnNldFBvc2l0aW9uKHcgLyAyLCBoICogMC41KS5zZXRTaXplKHcsIGgpLnNldFRpbGVTY2FsZShzY2FsZUggKiAwLjksIHNjYWxlSCAqIDAuOSk7XG4gICAgdGhpcy5iZ1RlcnJhaW5GYXIuc2V0U2l6ZSh3LCBoKS5zZXRUaWxlU2NhbGUoc2NhbGVILCBzY2FsZUgpO1xuICAgIHRoaXMuYmdHcm91bmQuc2V0U2l6ZSh3LCBoKS5zZXRUaWxlU2NhbGUoc2NhbGVILCBzY2FsZUgpO1xuICAgIHRoaXMuaGF6ZU92ZXJsYXkuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTaXplKHcsIGgpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBwcm9iZSBzY2FsZVxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIGgpO1xuICAgIGNvbnN0IHByb2JlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgobWluRGltICogMC4xOSkgLyAyNTgsIDAuMjQsIDAuNDgpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0U2NhbGUocHJvYmVTY2FsZSk7XG5cbiAgICBpZiAodGhpcy5hY3RpdmVDaHV0ZSkge1xuICAgICAgdGhpcy5wb3NpdGlvbkFjdGl2ZUNodXRlKCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBiYW5kIG9mIHRoaXMuaW52ZXJzaW9uQmFuZHMpIHtcbiAgICAgIGJhbmQucmVjdC5zZXRTaXplKHcsIDkyKS5zZXRYKHcgLyAyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN0YXJ0Q2xpY2tlZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnJlc2V0U3RhdHMoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICd0dXRvcmlhbCc7XG4gICAgdGhpcy5wYXVzZWRGb3JNb2RhbCA9IHRydWU7XG4gICAgdGhpcy51aS5zaG93VHV0b3JpYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5BY3RpdmVEZXNjZW50KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWRGb3JNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMudWkuc2hvd0dhbWVwbGF5SFVEKCk7XG4gICAgdGhpcy51aS5zeW5jU2xpZGVyVmFsdWUodGhpcy5wbGF5ZXJXYXZlVmFsKTtcbiAgICB0aGlzLnRyaWdnZXJTY2llbmNlQ2FyZCgndXBwZXJfaGF6ZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTY2llbmNlQ29udGludWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGVuZXRyb21ldGVyJykge1xuICAgICAgdGhpcy51aS5zdGFydFBlbmV0cm9tZXRlckxhYigpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51aS5zaG93R2FtZXBsYXlIVUQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTY2llbmNlQ2FyZChjYXJkSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5DYXJkcy5oYXMoY2FyZElkKSkgcmV0dXJuO1xuICAgIGNvbnN0IGNhcmQgPSBTQ0lFTkNFX0NBUkRTW2NhcmRJZF07XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ2FyZHMuYWRkKGNhcmRJZCk7XG4gICAgdGhpcy5wYXVzZWRGb3JNb2RhbCA9IHRydWU7XG4gICAgdGhpcy51aS5zaG93U2NpZW5jZUNhcmQoY2FyZCk7XG4gIH1cblxuICBwdWJsaWMgZGVwbG95TmV4dENodXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkRm9yTW9kYWwgfHwgdGhpcy5pc1RvdWNoZG93blNldHRsaW5nKSByZXR1cm47XG5cbiAgICBjb25zdCBvcmRlcjogQ2h1dGVTdGFnZVtdID0gWydub25lJywgJ2Ryb2d1ZScsICdtYWluJywgJ3N0YWJpbGl6ZXInXTtcbiAgICBjb25zdCBpZHggPSBvcmRlci5pbmRleE9mKHRoaXMuc3RhdHMuY2h1dGVTdGFnZSk7XG4gICAgY29uc3Qgd2luID0gQ0hVVEVfV0lORE9XU1tpZHhdO1xuICAgIGlmICghd2luKSByZXR1cm47XG5cbiAgICBjb25zdCBhbHQgPSB0aGlzLnN0YXRzLmFsdGl0dWRlS207XG4gICAgbGV0IHRpbWluZzogJ3BlcmZlY3QnIHwgJ2dvb2QnIHwgJ2Vhcmx5JyB8ICdsYXRlJztcbiAgICBpZiAoTWF0aC5hYnMoYWx0IC0gd2luLmlkZWFsQWx0S20pIDw9IDcpIHtcbiAgICAgIHRpbWluZyA9ICdwZXJmZWN0JztcbiAgICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy51aS5zaG93QWxlcnQoYFBlcmZlY3QgJHt3aW4ubGFiZWx9IFRpbWluZyEgKzI1MCBSZXNlYXJjaGAsIGZhbHNlLCAyLjQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3VjY2VzcygpO1xuICAgIH0gZWxzZSBpZiAoYWx0IDw9IHdpbi5tYXhBbHRLbSAmJiBhbHQgPj0gd2luLm1pbkFsdEttKSB7XG4gICAgICB0aW1pbmcgPSAnZ29vZCc7XG4gICAgICB0aGlzLnN0YXRzLnNjb3JlICs9IDE1MDtcbiAgICAgIHRoaXMudWkuc2hvd0FsZXJ0KGAke3dpbi5sYWJlbH0gRGVwbG95ZWQgaW4gV2luZG93ISArMTUwIFJlc2VhcmNoYCwgZmFsc2UsIDIuMik7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDaHV0ZSgpO1xuICAgIH0gZWxzZSBpZiAoYWx0ID4gd2luLm1heEFsdEttKSB7XG4gICAgICB0aW1pbmcgPSAnZWFybHknO1xuICAgICAgdGhpcy5zdGF0cy5zY29yZSArPSA2MDtcbiAgICAgIHRoaXMuc3RhdHMuZGF0YUxpbmtQY3QgPSBNYXRoLm1heCgyNSwgdGhpcy5zdGF0cy5kYXRhTGlua1BjdCAtIDYpO1xuICAgICAgdGhpcy51aS5zaG93QWxlcnQoYERlcGxveWVkICR7d2luLmxhYmVsfSBFYXJseSBcdTIwMTQgSGlnaCBEeW5hbWljIFByZXNzdXJlIWAsIGZhbHNlLCAyLjUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5V2FybigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aW1pbmcgPSAnbGF0ZSc7XG4gICAgICB0aGlzLnN0YXRzLnNjb3JlICs9IDgwO1xuICAgICAgdGhpcy51aS5zaG93QWxlcnQoYCR7d2luLmxhYmVsfSBEZXBsb3llZCBMYXRlIFx1MjAxNCBCcmFraW5nIEhhcmQhYCwgZmFsc2UsIDIuNCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDaHV0ZSgpO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheUNodXRlKCk7XG4gICAgdGhpcy5zdGF0cy5jaHV0ZVN0YWdlID0gd2luLnN0YWdlO1xuICAgIHRoaXMuc3RhdHMuY2h1dGVUaW1pbmdzW3dpbi5zdGFnZV0gPSB0aW1pbmc7XG4gICAgdGhpcy5hdHRhY2hDaHV0ZVNwcml0ZSh3aW4uc3RhZ2UpO1xuXG4gICAgaWYgKHdpbi5zdGFnZSA9PT0gJ21haW4nKSB7XG4gICAgICB0aGlzLnNwYXduSGVhdFNoaWVsZEpldHRpc29uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhdHRhY2hDaHV0ZVNwcml0ZShzdGFnZTogRXhjbHVkZTxDaHV0ZVN0YWdlLCAnbm9uZSc+KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlQ2h1dGUpIHtcbiAgICAgIHRoaXMuYWN0aXZlQ2h1dGUuZGVzdHJveSgpO1xuICAgICAgdGhpcy5hY3RpdmVDaHV0ZSA9IG51bGw7XG4gICAgfVxuICAgIGNvbnN0IGtleSA9XG4gICAgICBzdGFnZSA9PT0gJ2Ryb2d1ZSdcbiAgICAgICAgPyAnY2h1dGVfZHJvZ3VlJ1xuICAgICAgICA6IHN0YWdlID09PSAnbWFpbidcbiAgICAgICAgICA/ICdjaHV0ZV9tYWluJ1xuICAgICAgICAgIDogJ2NodXRlX3N0YWJpbGl6ZXInO1xuXG4gICAgY29uc3QgY2h1dGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBrZXkpLnNldE9yaWdpbigwLjUsIDAuOTYpO1xuICAgIHRoaXMucHJvYmVDb250YWluZXIuYWRkQXQoY2h1dGUsIDApO1xuICAgIHRoaXMuYWN0aXZlQ2h1dGUgPSBjaHV0ZTtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IHRoaXMucG9zaXRpb25BY3RpdmVDaHV0ZSgpO1xuXG4gICAgLy8gU3ByaW5neSBpbmZsYXRpb24ganVpY2VcbiAgICBjaHV0ZS5zZXRTY2FsZSh0YXJnZXRTY2FsZSAqIDAuMiwgdGFyZ2V0U2NhbGUgKiAwLjEpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjaHV0ZSxcbiAgICAgIHNjYWxlWDogdGFyZ2V0U2NhbGUsXG4gICAgICBzY2FsZVk6IHRhcmdldFNjYWxlLFxuICAgICAgZHVyYXRpb246IDM4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvbkFjdGl2ZUNodXRlKCk6IG51bWJlciB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNodXRlKSByZXR1cm4gMC4zNTtcbiAgICBjb25zdCBwcm9iZUggPSB0aGlzLnByb2JlU3ByaXRlLmRpc3BsYXlIZWlnaHQ7XG4gICAgLy8gQXR0YWNoIG5lYXRseSB0byB0b3Agb2YgSHV5Z2VucyBwcm9iZSBib2R5XG4gICAgdGhpcy5hY3RpdmVDaHV0ZS5zZXRQb3NpdGlvbigwLCAtcHJvYmVIICogMC4yNCk7XG4gICAgY29uc3Qgc3RhZ2VNdWx0ID1cbiAgICAgIHRoaXMuc3RhdHMuY2h1dGVTdGFnZSA9PT0gJ21haW4nXG4gICAgICAgID8gMC42MlxuICAgICAgICA6IHRoaXMuc3RhdHMuY2h1dGVTdGFnZSA9PT0gJ3N0YWJpbGl6ZXInXG4gICAgICAgICAgPyAwLjVcbiAgICAgICAgICA6IDAuNzI7XG4gICAgY29uc3QgdGFyZ2V0U2NhbGUgPSB0aGlzLnByb2JlU3ByaXRlLnNjYWxlICogc3RhZ2VNdWx0O1xuICAgIHRoaXMuYWN0aXZlQ2h1dGUuc2V0U2NhbGUodGFyZ2V0U2NhbGUpO1xuICAgIHJldHVybiB0YXJnZXRTY2FsZTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25IZWF0U2hpZWxkSmV0dGlzb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuamV0dGlzb25lZFNoaWVsZCkge1xuICAgICAgdGhpcy5qZXR0aXNvbmVkU2hpZWxkLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTEpO1xuICAgIGcuZmlsbFN0eWxlKDB4NGI0YTRkLCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDFjMTQxMCwgMSk7XG4gICAgZy5maWxsRWxsaXBzZSgwLCAwLCB0aGlzLnByb2JlU3ByaXRlLmRpc3BsYXlXaWR0aCAqIDAuNjIsIDE4KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoMCwgMCwgdGhpcy5wcm9iZVNwcml0ZS5kaXNwbGF5V2lkdGggKiAwLjYyLCAxOCk7XG4gICAgZy5zZXRQb3NpdGlvbih0aGlzLnByb2JlQ29udGFpbmVyLngsIHRoaXMucHJvYmVDb250YWluZXIueSArIHRoaXMucHJvYmVTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuMjIpO1xuICAgIHRoaXMuamV0dGlzb25lZFNoaWVsZCA9IGc7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGcsXG4gICAgICB5OiB0aGlzLnNjYWxlLmhlaWdodCArIDEyMCxcbiAgICAgIHg6IGcueCAtIDkwLFxuICAgICAgYW5nbGU6IC0zNSxcbiAgICAgIGFscGhhOiAwLjIsXG4gICAgICBkdXJhdGlvbjogMTgwMCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbicsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGcuZGVzdHJveSgpO1xuICAgICAgICBpZiAodGhpcy5qZXR0aXNvbmVkU2hpZWxkID09PSBnKSB0aGlzLmpldHRpc29uZWRTaGllbGQgPSBudWxsO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyByZWNhbGlicmF0ZVNlbnNvcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5zdGF0cy5zZW5zb3JTY3JhbWJsZWQpIHJldHVybjtcbiAgICB0aGlzLnN0YXRzLnNlbnNvclNjcmFtYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gMTAwO1xuICAgIHRoaXMuc3RhdHMuZGF0YUxpbmtQY3QgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdHMuZGF0YUxpbmtQY3QgKyAxMik7XG4gICAgdGhpcy5hdWRpby5wbGF5TG9jaygpO1xuICAgIHRoaXMudWkuc2hvd0FsZXJ0KCdTZW5zb3IgUmVjYWxpYnJhdGVkISArMTAwIFJlc2VhcmNoJywgZmFsc2UsIDIuMCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIEdsb2JhbCBrZXlib2FyZCBzaG9ydGN1dHNcbiAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5tKSkge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudWkudXBkYXRlTXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wYXVzZWRGb3JNb2RhbCkge1xuICAgICAgaWYgKFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMuZW50ZXIpIHx8IFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMuc3BhY2UpKSB7XG4gICAgICAgIHRoaXMudWkuZGlzbWlzc0FjdGl2ZVNjaWVuY2VDYXJkKCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwZW5ldHJvbWV0ZXInKSB7XG4gICAgICAgIHRoaXMudWkudXBkYXRlUGVuZXRyb21ldGVyQW5pbWF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJZGxlIGF0bW9zcGhlcmljIGRyaWZ0IG9uIHRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy53YXZlUGhhc2UgKz0gZHQgKiAxLjQ7XG4gICAgICB0aGlzLmJnSGF6ZS50aWxlUG9zaXRpb25YICs9IGR0ICogMTI7XG4gICAgICB0aGlzLmJnQ2xvdWRzLnRpbGVQb3NpdGlvblggKz0gZHQgKiAyODtcbiAgICAgIGNvbnN0IHNpZGVYID0gdyA+IDc2MCA/IHcgKiAwLjE0IDogdyAqIDAuNTtcbiAgICAgIGNvbnN0IHNpZGVZID0gdyA+IDc2MCA/IGggKiAwLjM0IDogaCAqIDAuMTI7XG4gICAgICB0aGlzLnByb2JlQ29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICBzaWRlWCArIE1hdGguc2luKHRoaXMud2F2ZVBoYXNlICogMC43KSAqIDE0LFxuICAgICAgICBzaWRlWSArIE1hdGguY29zKHRoaXMud2F2ZVBoYXNlKSAqIDlcbiAgICAgICk7XG4gICAgICB0aGlzLnByb2JlQ29udGFpbmVyLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMud2F2ZVBoYXNlICogMC45KSAqIDAuMDYpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BlbmV0cm9tZXRlcicpIHtcbiAgICAgIHRoaXMudWkudXBkYXRlUGVuZXRyb21ldGVyQW5pbWF0aW9uKGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gSGFuZGxlIGFjdGl2ZSBnYW1lcGxheSBrZXlib2FyZCBpbnB1dFxuICAgIGlmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLnNwYWNlKSkge1xuICAgICAgdGhpcy5kZXBsb3lOZXh0Q2h1dGUoKTtcbiAgICB9XG4gICAgaWYgKFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMucikpIHtcbiAgICAgIHRoaXMucmVjYWxpYnJhdGVTZW5zb3IoKTtcbiAgICB9XG5cbiAgICBjb25zdCB0dW5lU3BlZWQgPSA1MjtcbiAgICBpZiAodGhpcy5jdXJzb3JzLnVwLmlzRG93biB8fCB0aGlzLmtleXMudy5pc0Rvd24pIHtcbiAgICAgIHRoaXMucGxheWVyV2F2ZVZhbCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyV2F2ZVZhbCArIHR1bmVTcGVlZCAqIGR0LCAwLCAxMDApO1xuICAgICAgdGhpcy51aS5zeW5jU2xpZGVyVmFsdWUodGhpcy5wbGF5ZXJXYXZlVmFsKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMucy5pc0Rvd24pIHtcbiAgICAgIHRoaXMucGxheWVyV2F2ZVZhbCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyV2F2ZVZhbCAtIHR1bmVTcGVlZCAqIGR0LCAwLCAxMDApO1xuICAgICAgdGhpcy51aS5zeW5jU2xpZGVyVmFsdWUodGhpcy5wbGF5ZXJXYXZlVmFsKTtcbiAgICB9XG5cbiAgICBsZXQgc3RlZXJJbnB1dCA9IDA7XG4gICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuYS5pc0Rvd24pIHN0ZWVySW5wdXQgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzLnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXMuZC5pc0Rvd24pIHN0ZWVySW5wdXQgKz0gMTtcblxuICAgIC8vIFRvdWNoZG93biBzZXR0bGUgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuaXNUb3VjaGRvd25TZXR0bGluZykge1xuICAgICAgdGhpcy50b3VjaGRvd25BbmltVGltZXIgKz0gZHQ7XG4gICAgICB0aGlzLnVwZGF0ZUR1c3RQYXJ0aWNsZXMoZHQpO1xuICAgICAgaWYgKHRoaXMudG91Y2hkb3duQW5pbVRpbWVyID49IDEuMjUpIHtcbiAgICAgICAgdGhpcy5pc1RvdWNoZG93blNldHRsaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3BlbmV0cm9tZXRlcic7XG4gICAgICAgIHRoaXMudHJpZ2dlclNjaWVuY2VDYXJkKCd0b3VjaGRvd25fcGVuZXRyb21ldGVyJyk7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnVwZGF0ZUhVRCh0aGlzLnN0YXRzLCB0aGlzLnRhcmdldFdhdmVWYWwsIHRoaXMucGxheWVyV2F2ZVZhbCwgdGhpcy53YXZlUGhhc2UsIGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAxLiBEZXNjZW50IFBoeXNpY3MgKDE2MCBrbSAtPiAwIGttIG92ZXIgfjExNXMgY29tcHJlc3NlZClcbiAgICBjb25zdCB0YXJnZXRTcGVlZEJ5U3RhZ2U6IFJlY29yZDxDaHV0ZVN0YWdlLCBudW1iZXI+ID0ge1xuICAgICAgbm9uZTogMjkwLFxuICAgICAgZHJvZ3VlOiAxMTIsXG4gICAgICBtYWluOiAzOCxcbiAgICAgIHN0YWJpbGl6ZXI6IDUuNCxcbiAgICB9O1xuICAgIGNvbnN0IGRlc2lyZWRTcGVlZCA9IHRhcmdldFNwZWVkQnlTdGFnZVt0aGlzLnN0YXRzLmNodXRlU3RhZ2VdO1xuICAgIHRoaXMuc3RhdHMudmVydGljYWxTcGVlZE1zID0gUGhhc2VyLk1hdGguTGluZWFyKFxuICAgICAgdGhpcy5zdGF0cy52ZXJ0aWNhbFNwZWVkTXMsXG4gICAgICBkZXNpcmVkU3BlZWQsXG4gICAgICBNYXRoLm1pbigxLCBkdCAqIDEuOSlcbiAgICApO1xuXG4gICAgLy8gQ29tcHJlc3NlZCBhbHRpdHVkZSBkcm9wIHJhdGUgKGttL3NlYykgdHVuZWQgZm9yIH4yIG1pbiB0b3RhbCBkZXNjZW50XG4gICAgY29uc3QgYWx0UmF0ZUJ5U3RhZ2U6IFJlY29yZDxDaHV0ZVN0YWdlLCBudW1iZXI+ID0ge1xuICAgICAgbm9uZTogMi42NSxcbiAgICAgIGRyb2d1ZTogMS44NSxcbiAgICAgIG1haW46IDEuNDUsXG4gICAgICBzdGFiaWxpemVyOiAwLjk1LFxuICAgIH07XG4gICAgY29uc3QgYWx0RHJvcCA9IGFsdFJhdGVCeVN0YWdlW3RoaXMuc3RhdHMuY2h1dGVTdGFnZV0gKiBkdDtcbiAgICB0aGlzLnN0YXRzLmFsdGl0dWRlS20gPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRzLmFsdGl0dWRlS20gLSBhbHREcm9wKTtcbiAgICBjb25zdCBwcm9ncmVzcyA9IDEgLSB0aGlzLnN0YXRzLmFsdGl0dWRlS20gLyAxNjA7XG4gICAgdGhpcy5zdGF0cy5taXNzaW9uQ2xvY2tNaW51dGVzID0gcHJvZ3Jlc3MgKiAxNDc7IC8vIDJoIDI3bSByZWFsIGRlc2NlbnQgdGltZVxuXG4gICAgLy8gQXV0by1iYWNrdXAgcGFyYWNodXRlIGRlcGxveW1lbnQgaWYgcGxheWVyIGNvbXBsZXRlbHkgbWlzc2VkIGEgd2luZG93XG4gICAgaWYgKHRoaXMuc3RhdHMuY2h1dGVTdGFnZSA9PT0gJ25vbmUnICYmIHRoaXMuc3RhdHMuYWx0aXR1ZGVLbSA8IDEyOCkge1xuICAgICAgdGhpcy5kZXBsb3lOZXh0Q2h1dGUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdHMuY2h1dGVTdGFnZSA9PT0gJ2Ryb2d1ZScgJiYgdGhpcy5zdGF0cy5hbHRpdHVkZUttIDwgOTApIHtcbiAgICAgIHRoaXMuZGVwbG95TmV4dENodXRlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRzLmNodXRlU3RhZ2UgPT09ICdtYWluJyAmJiB0aGlzLnN0YXRzLmFsdGl0dWRlS20gPCAyNikge1xuICAgICAgdGhpcy5kZXBsb3lOZXh0Q2h1dGUoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBFZHVjYXRpb25hbCBtaWxlc3RvbmUgcG9wLXVwc1xuICAgIGlmICh0aGlzLnN0YXRzLmFsdGl0dWRlS20gPD0gMTM4ICYmICF0aGlzLnNlZW5DYXJkcy5oYXMoJ2hhc2lfc2Vuc29ycycpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTY2llbmNlQ2FyZCgnaGFzaV9zZW5zb3JzJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRzLmFsdGl0dWRlS20gPD0gMTI0ICYmICF0aGlzLnNlZW5DYXJkcy5oYXMoJ21haW5fY2h1dGUnKSkge1xuICAgICAgdGhpcy50cmlnZ2VyU2NpZW5jZUNhcmQoJ21haW5fY2h1dGUnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdHMuYWx0aXR1ZGVLbSA8PSA2MiAmJiAhdGhpcy5zZWVuQ2FyZHMuaGFzKCdzdGFiaWxpemVyX2NoYW5uZWxzJykpIHtcbiAgICAgIHRoaXMudHJpZ2dlclNjaWVuY2VDYXJkKCdzdGFiaWxpemVyX2NoYW5uZWxzJyk7XG4gICAgfVxuXG4gICAgLy8gMy4gQXRtb3NwaGVyaWMgdGVtcGVyYXR1cmUgJiBwcmVzc3VyZSBwcm9maWxlIChyZWFsaXN0aWMgVGl0YW4gY3VydmUpXG4gICAgY29uc3QgYWx0ID0gdGhpcy5zdGF0cy5hbHRpdHVkZUttO1xuICAgIC8vIFVwcGVyIHN0cmF0b3NwaGVyZSB+LTEyMEMsIHRyb3BvcGF1c2UgKH40MCBrbSkgfi0yMDFDLCBzdXJmYWNlIH4tMTc5Q1xuICAgIGlmIChhbHQgPiA0Mikge1xuICAgICAgdGhpcy5zdGF0cy50ZW1wZXJhdHVyZUMgPSAtMjAxICsgKChhbHQgLSA0MikgLyAxMTgpICogODE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHMudGVtcGVyYXR1cmVDID0gLTE3OSAtIChhbHQgLyA0MikgKiAyMjtcbiAgICB9XG4gICAgdGhpcy5zdGF0cy5wcmVzc3VyZUJhciA9IE51bWJlcigoMS40NyAqIE1hdGguZXhwKC1hbHQgLyA0MikpLnRvRml4ZWQoMikpO1xuXG4gICAgLy8gNC4gU2Vuc29yIHdhdmVmb3JtIHRhcmdldCAmIG1hdGNoaW5nXG4gICAgdGhpcy53YXZlUGhhc2UgKz0gZHQgKiAzLjE7XG4gICAgdGhpcy50YXJnZXRXYXZlVmFsID1cbiAgICAgIDUwICtcbiAgICAgIE1hdGguc2luKHByb2dyZXNzICogTWF0aC5QSSAqIDYuNSArIDAuNCkgKiAyOCArXG4gICAgICBNYXRoLmNvcyhwcm9ncmVzcyAqIE1hdGguUEkgKiAxMykgKiAxMTtcblxuICAgIC8vIFRoZXJtYWwgaW52ZXJzaW9uIHBvY2tldCBjaGVja3NcbiAgICBsZXQgaW5zaWRlQmFuZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgYmFuZCBvZiB0aGlzLmludmVyc2lvbkJhbmRzKSB7XG4gICAgICBjb25zdCBkaXN0S20gPSBhbHQgLSBiYW5kLmFsdEttO1xuICAgICAgaWYgKE1hdGguYWJzKGRpc3RLbSkgPCAxMCkge1xuICAgICAgICBiYW5kLnJlY3Quc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgYmFuZC53YXZlR2Z4LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGNvbnN0IGJhbmRZID0gaCAqIDAuNDYgKyBkaXN0S20gKiAoaCAqIDAuMDU1KTtcbiAgICAgICAgYmFuZC5yZWN0LnNldFkoYmFuZFkpO1xuICAgICAgICB0aGlzLmRyYXdJbnZlcnNpb25TaGltbWVyKGJhbmQud2F2ZUdmeCwgdywgYmFuZFkpO1xuXG4gICAgICAgIGlmIChNYXRoLmFicyhkaXN0S20pIDwgMi40KSB7XG4gICAgICAgICAgaW5zaWRlQmFuZCA9IHRydWU7XG4gICAgICAgICAgaWYgKCFiYW5kLnRyaWdnZXJlZCkge1xuICAgICAgICAgICAgYmFuZC50cmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5zdGF0cy5zZW5zb3JTY3JhbWJsZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5VGhlcm1hbFN0YXRpYygpO1xuICAgICAgICAgICAgdGhpcy51aS5zaG93QWxlcnQoJ1RoZXJtYWwgSW52ZXJzaW9uIFBvY2tldCEgUmVjYWxpYnJhdGUgU2Vuc29yIScsIHRydWUsIDMuMCk7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJTY2llbmNlQ2FyZCgndGhlcm1hbF9pbnZlcnNpb24nKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJhbmQucmVjdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgYmFuZC53YXZlR2Z4LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN0YXRzLmludmVyc2lvbkFjdGl2ZSA9IGluc2lkZUJhbmQ7XG5cbiAgICAvLyBNYXRjaCBhY2N1cmFjeSAmIGRhdGEgbGlua1xuICAgIGNvbnN0IGRpZmYgPSBNYXRoLmFicyh0aGlzLnRhcmdldFdhdmVWYWwgLSB0aGlzLnBsYXllcldhdmVWYWwpO1xuICAgIHRoaXMuc3RhdHMuc2Vuc29yTWF0Y2hRdWFsaXR5ID0gdGhpcy5zdGF0cy5zZW5zb3JTY3JhbWJsZWRcbiAgICAgID8gMC4xNVxuICAgICAgOiBQaGFzZXIuTWF0aC5DbGFtcCgxIC0gZGlmZiAvIDM0LCAwLCAxKTtcblxuICAgIGlmICh0aGlzLnN0YXRzLnNlbnNvclNjcmFtYmxlZCkge1xuICAgICAgdGhpcy5zdGF0cy5kYXRhTGlua1BjdCA9IE1hdGgubWF4KDE1LCB0aGlzLnN0YXRzLmRhdGFMaW5rUGN0IC0gNy41ICogZHQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0cy5zZW5zb3JNYXRjaFF1YWxpdHkgPj0gMC42OCkge1xuICAgICAgdGhpcy5zdGF0cy5kYXRhTGlua1BjdCA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0cy5kYXRhTGlua1BjdCArIDYuNSAqIGR0KTtcbiAgICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gMTggKiBkdDtcbiAgICAgIHRoaXMubG9ja0JlZXBDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmxvY2tCZWVwQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmxvY2tCZWVwQ29vbGRvd24gPSAzLjI7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUxvY2soKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0cy5kYXRhTGlua1BjdCA9IE1hdGgubWF4KDIwLCB0aGlzLnN0YXRzLmRhdGFMaW5rUGN0IC0gNC4yICogZHQpO1xuICAgIH1cblxuICAgIHRoaXMubGlua1NhbXBsZVN1bSArPSB0aGlzLnN0YXRzLmRhdGFMaW5rUGN0O1xuICAgIHRoaXMubGlua1NhbXBsZUNvdW50ICs9IDE7XG4gICAgdGhpcy5zdGF0cy5hdmdEYXRhTGlua1BjdCA9IHRoaXMubGlua1NhbXBsZVN1bSAvIHRoaXMubGlua1NhbXBsZUNvdW50O1xuXG4gICAgLy8gNS4gUHJvYmUgbW90aW9uLCB3aW5kIGRyaWZ0ICYgcGFyYWxsYXggdmlzdWFsc1xuICAgIGNvbnN0IHdpbmRHdXN0ID0gTWF0aC5zaW4odGhpcy53YXZlUGhhc2UgKiAwLjQ1KSAqIDAuMjQ7XG4gICAgdGhpcy5wcm9iZVZlbFggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5wcm9iZVZlbFgsIHdpbmRHdXN0ICsgc3RlZXJJbnB1dCAqIDAuNzIsIGR0ICogMyk7XG4gICAgdGhpcy5wcm9iZURyaWZ0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucHJvYmVEcmlmdFggKyB0aGlzLnByb2JlVmVsWCAqIGR0LCAtMC43OCwgMC43OCk7XG4gICAgdGhpcy5zd2F5QW5nbGUgPSBQaGFzZXIuTWF0aC5MaW5lYXIoXG4gICAgICB0aGlzLnN3YXlBbmdsZSxcbiAgICAgIC10aGlzLnByb2JlVmVsWCAqIDAuMTggKyBNYXRoLnNpbih0aGlzLndhdmVQaGFzZSAqIDEuMSkgKiAwLjA0LFxuICAgICAgZHQgKiA0XG4gICAgKTtcblxuICAgIGNvbnN0IHByb2JlWCA9IHcgKiAwLjUgKyB0aGlzLnByb2JlRHJpZnRYICogKHcgKiAwLjI2KTtcbiAgICAvLyBLZWVwIHByb2JlIG5pY2VseSBmcmFtZWQgaW4gdGhlIHVwcGVyLW1pZGRsZSBwbGF5ZmllbGQgYWJvdmUgYm90dG9tIEhVRCBwYW5lbHNcbiAgICBsZXQgcHJvYmVZID0gaCAqIDAuMzkgKyBNYXRoLnNpbih0aGlzLndhdmVQaGFzZSAqIDAuOCkgKiA2O1xuXG4gICAgLy8gU2Nyb2xsIGJhY2tncm91bmQgcGFyYWxsYXhcbiAgICBjb25zdCBzY3JvbGxIb3JpeiA9ICgyNiArIHRoaXMucHJvYmVWZWxYICogMzgpICogZHQ7XG4gICAgdGhpcy5iZ0hhemUudGlsZVBvc2l0aW9uWCArPSBzY3JvbGxIb3JpeiAqIDAuMjI7XG4gICAgdGhpcy5iZ0Nsb3Vkcy50aWxlUG9zaXRpb25YICs9IHNjcm9sbEhvcml6ICogMC44NTtcbiAgICB0aGlzLmJnQ2xvdWRzLnRpbGVQb3NpdGlvblkgLT0gdGhpcy5zdGF0cy52ZXJ0aWNhbFNwZWVkTXMgKiAwLjE2ICogZHQ7XG5cbiAgICAvLyBBdG1vc3BoZXJpYyBjb2xvciBzaGlmdDogZGVlcCBhbWJlciB1cHBlciBoYXplIC0+IG11cmt5IGJ1cm50IG9yYW5nZSBuZWFyIHN1cmZhY2VcbiAgICBjb25zdCB0aW50UiA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguTGluZWFyKDIxNSwgMjU1LCBwcm9ncmVzcykpO1xuICAgIGNvbnN0IHRpbnRHID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoMTk1LCAyMjUsIHByb2dyZXNzKSk7XG4gICAgY29uc3QgdGludEIgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkxpbmVhcigxODAsIDE5NSwgcHJvZ3Jlc3MpKTtcbiAgICB0aGlzLmJnSGF6ZS5zZXRUaW50KFBoYXNlci5EaXNwbGF5LkNvbG9yLkdldENvbG9yKHRpbnRSLCB0aW50RywgdGludEIpKTtcbiAgICB0aGlzLmhhemVPdmVybGF5LnNldEFscGhhKFBoYXNlci5NYXRoLkxpbmVhcigwLjA4LCAwLjIyLCBwcm9ncmVzcykpO1xuXG4gICAgLy8gRGlzdGFudCBkZW5kcml0aWMgdGVycmFpbiByaXNlcyBpbnRvIHZpZXcgYmVsb3cgNjgga21cbiAgICBpZiAoYWx0IDwgNjgpIHtcbiAgICAgIGNvbnN0IHRQcm9nID0gUGhhc2VyLk1hdGguQ2xhbXAoKDY4IC0gYWx0KSAvIDY4LCAwLCAxKTtcbiAgICAgIHRoaXMuYmdUZXJyYWluRmFyLnNldEFscGhhKFBoYXNlci5NYXRoLkNsYW1wKHRQcm9nICogMS41LCAwLCAwLjk1KSk7XG4gICAgICB0aGlzLmJnVGVycmFpbkZhci5zZXRZKFBoYXNlci5NYXRoLkxpbmVhcihoICogMS4xOCwgaCAqIDAuNTYsIHRQcm9nKSk7XG4gICAgICB0aGlzLmJnVGVycmFpbkZhci50aWxlUG9zaXRpb25YICs9IHNjcm9sbEhvcml6ICogMC41NTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iZ1RlcnJhaW5GYXIuc2V0QWxwaGEoMCk7XG4gICAgfVxuXG4gICAgLy8gQ2xvc2UtdXAgaWNlLWNvYmJsZSBncm91bmQgcmlzZXMgaW50byB2aWV3IGJlbG93IDIyIGttXG4gICAgaWYgKGFsdCA8IDIyKSB7XG4gICAgICBjb25zdCBnUHJvZyA9IFBoYXNlci5NYXRoLkNsYW1wKCgyMiAtIGFsdCkgLyAyMiwgMCwgMSk7XG4gICAgICB0aGlzLmJnR3JvdW5kLnNldEFscGhhKFBoYXNlci5NYXRoLkNsYW1wKGdQcm9nICogMi4yLCAwLCAxKSk7XG4gICAgICB0aGlzLmJnR3JvdW5kLnNldFkoUGhhc2VyLk1hdGguTGluZWFyKGggKiAxLjI4LCBoICogMC41NCwgZ1Byb2cpKTtcbiAgICAgIHRoaXMuYmdHcm91bmQudGlsZVBvc2l0aW9uWCArPSBzY3JvbGxIb3JpeiAqIDEuMjU7XG4gICAgICBpZiAoZ1Byb2cgPiAwLjY1KSB7XG4gICAgICAgIGNvbnN0IGxhbmRUID0gKGdQcm9nIC0gMC42NSkgLyAwLjM1O1xuICAgICAgICBwcm9iZVkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoaCAqIDAuMzksIGggKiAwLjY0LCBsYW5kVCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmdHcm91bmQuc2V0QWxwaGEoMCk7XG4gICAgfVxuXG4gICAgdGhpcy5wcm9iZUNvbnRhaW5lci5zZXRQb3NpdGlvbihwcm9iZVgsIHByb2JlWSk7XG4gICAgdGhpcy5wcm9iZUNvbnRhaW5lci5zZXRSb3RhdGlvbih0aGlzLnN3YXlBbmdsZSk7XG5cbiAgICAvLyBVcGRhdGUgZmFsbGluZyB3aW5kIHN0cmVha3NcbiAgICBjb25zdCBzdHJlYWtTcGVlZCA9IE1hdGgubWF4KDkwLCB0aGlzLnN0YXRzLnZlcnRpY2FsU3BlZWRNcyAqIDIuMSk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgIHMueSAtPSBzdHJlYWtTcGVlZCAqIGR0O1xuICAgICAgcy54IC09IHNjcm9sbEhvcml6ICogMS4xO1xuICAgICAgaWYgKHMueSA8IC04MCkge1xuICAgICAgICBzLnkgPSBoICsgNjA7XG4gICAgICAgIHMueCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMCwgdyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gQ2hlY2sgVG91Y2hkb3duIVxuICAgIGlmICh0aGlzLnN0YXRzLmFsdGl0dWRlS20gPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyVG91Y2hkb3duKCk7XG4gICAgfVxuXG4gICAgdGhpcy51aS51cGRhdGVIVUQodGhpcy5zdGF0cywgdGhpcy50YXJnZXRXYXZlVmFsLCB0aGlzLnBsYXllcldhdmVWYWwsIHRoaXMud2F2ZVBoYXNlLCBkdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdJbnZlcnNpb25TaGltbWVyKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgdzogbnVtYmVyLCBjZW50ZXJZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweGU4NzlmOSwgMC42NSk7XG4gICAgZm9yIChsZXQgcm93ID0gLTE7IHJvdyA8PSAxOyByb3crKykge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IGJhc2VZID0gY2VudGVyWSArIHJvdyAqIDI0O1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAyOCkge1xuICAgICAgICBjb25zdCB5ID0gYmFzZVkgKyBNYXRoLnNpbih4ICogMC4wMjUgKyB0aGlzLndhdmVQaGFzZSAqIDMgKyByb3cpICogNztcbiAgICAgICAgaWYgKHggPT09IDApIGcubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyVG91Y2hkb3duKCk6IHZvaWQge1xuICAgIHRoaXMuaXNUb3VjaGRvd25TZXR0bGluZyA9IHRydWU7XG4gICAgdGhpcy50b3VjaGRvd25BbmltVGltZXIgPSAwO1xuICAgIHRoaXMuc3RhdHMudG91Y2hkb3duU3BlZWRNcyA9IE1hdGgubWF4KDMuOCwgTWF0aC5taW4oMTgsIHRoaXMuc3RhdHMudmVydGljYWxTcGVlZE1zKSk7XG4gICAgdGhpcy5hdWRpby5wbGF5SW1wYWN0KCk7XG5cbiAgICAvLyBHZW50bGUgbGFuZGluZyBib3VuY2UgdHdlZW5cbiAgICBjb25zdCBncm91bmRZID0gdGhpcy5wcm9iZUNvbnRhaW5lci55O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnByb2JlQ29udGFpbmVyLFxuICAgICAgeTogZ3JvdW5kWSAtIDE0LFxuICAgICAgcm90YXRpb246IDAuMDgsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnByb2JlQ29udGFpbmVyLnNldFJvdGF0aW9uKDAuMDMpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIFNwYXduIG1ldGhhbmUtc2FuZCBkdXN0IHB1ZmYgb24gaW1wYWN0XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICB0aGlzLnByb2JlQ29udGFpbmVyLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0zNiwgMzYpLFxuICAgICAgICAgIHRoaXMucHJvYmVDb250YWluZXIueSArIHRoaXMucHJvYmVTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuMjQsXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig0LCAxMCksXG4gICAgICAgICAgaSAlIDMgPT09IDAgPyAweDhlY2FlNiA6IDB4ZDk3NzM2LFxuICAgICAgICAgIDAuNzVcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMTMpO1xuICAgICAgcC5zZXREYXRhKCd2eCcsIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtOTUsIDk1KSk7XG4gICAgICBwLnNldERhdGEoJ3Z5JywgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC04MCwgLTIwKSk7XG4gICAgICB0aGlzLmR1c3RQYXJ0aWNsZXMucHVzaChwKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVDaHV0ZSkge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5hY3RpdmVDaHV0ZSxcbiAgICAgICAgYWxwaGE6IDAuMzUsXG4gICAgICAgIGFuZ2xlOiAyOCxcbiAgICAgICAgeTogdGhpcy5hY3RpdmVDaHV0ZS55ICsgMjQsXG4gICAgICAgIGR1cmF0aW9uOiA5MDAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEdXN0UGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5kdXN0UGFydGljbGVzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHZ4ID0gKHAuZ2V0RGF0YSgndngnKSBhcyBudW1iZXIpIHx8IDA7XG4gICAgICBjb25zdCB2eSA9ICgocC5nZXREYXRhKCd2eScpIGFzIG51bWJlcikgfHwgMCkgKyAxMjAgKiBkdDtcbiAgICAgIHAuc2V0RGF0YSgndnknLCB2eSk7XG4gICAgICBwLnggKz0gdnggKiBkdDtcbiAgICAgIHAueSArPSB2eSAqIGR0O1xuICAgICAgcC5hbHBoYSA9IE1hdGgubWF4KDAsIHAuYWxwaGEgLSBkdCAqIDAuNzUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoTWlzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5wYXVzZWRGb3JNb2RhbCA9IHRydWU7XG5cbiAgICAvLyBCb251cyBwb2ludHMgZm9yIHNhZmUgdG91Y2hkb3duICYgaGlnaCBkYXRhIGxpbmtcbiAgICBpZiAodGhpcy5zdGF0cy50b3VjaGRvd25TcGVlZE1zIDw9IDcuNSkgdGhpcy5zdGF0cy5zY29yZSArPSAzNTA7XG4gICAgdGhpcy5zdGF0cy5zY29yZSArPSBNYXRoLnJvdW5kKHRoaXMuc3RhdHMuYXZnRGF0YUxpbmtQY3QgKiAzKTtcblxuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRzLnNjb3JlO1xuICAgIHRoaXMuc3RhdHMubGFuZGluZ0dyYWRlID0gcyA+PSAyMzAwID8gJ1MnIDogcyA+PSAxODAwID8gJ0EnIDogcyA+PSAxMzAwID8gJ0InIDogJ0MnO1xuXG4gICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RTY29yZSwgTWF0aC5yb3VuZChzKSksXG4gICAgICBiZXN0R3JhZGU6XG4gICAgICAgICF0aGlzLnJlY29yZHMuYmVzdEdyYWRlIHx8IHRoaXMuc3RhdHMubGFuZGluZ0dyYWRlIDwgdGhpcy5yZWNvcmRzLmJlc3RHcmFkZVxuICAgICAgICAgID8gdGhpcy5zdGF0cy5sYW5kaW5nR3JhZGVcbiAgICAgICAgICA6IHRoaXMucmVjb3Jkcy5iZXN0R3JhZGUsXG4gICAgICBtaXNzaW9uc0NvbXBsZXRlZDogdGhpcy5yZWNvcmRzLm1pc3Npb25zQ29tcGxldGVkICsgMSxcbiAgICAgIHR1dG9yaWFsU2VlbjogdHJ1ZSxcbiAgICB9O1xuICAgIHZvaWQgc2F2ZU1pc3Npb25SZWNvcmRzKHRoaXMucmVjb3Jkcyk7XG4gICAgdGhpcy5hdWRpby5wbGF5U3VjY2VzcygpO1xuICAgIHRoaXMudWkuc2hvd1N1bW1hcnkodGhpcy5zdGF0cywgdGhpcy5yZWNvcmRzKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzdGFydE1pc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMuZm9yRWFjaCgocCkgPT4gcC5kZXN0cm95KCkpO1xuICAgIHRoaXMuZHVzdFBhcnRpY2xlcyA9IFtdO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNodXRlKSB7XG4gICAgICB0aGlzLmFjdGl2ZUNodXRlLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYWN0aXZlQ2h1dGUgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLnNlZW5DYXJkcy5jbGVhcigpO1xuICAgIHRoaXMuaW52ZXJzaW9uQmFuZHMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgYi50cmlnZ2VyZWQgPSBmYWxzZTtcbiAgICAgIGIucmVjdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGIud2F2ZUdmeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9KTtcbiAgICB0aGlzLnJlc2V0U3RhdHMoKTtcbiAgICB0aGlzLmlzVG91Y2hkb3duU2V0dGxpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXlIVUQoKTtcbiAgICB0aGlzLnVpLnN5bmNTbGlkZXJWYWx1ZSh0aGlzLnBsYXllcldhdmVWYWwpO1xuICAgIHRoaXMudWkuc2hvd0FsZXJ0KCdOZXcgRGVzY2VudCBJbml0aWF0ZWQgXHUyMDE0IFdhdGNoIEFsdGl0dWRlIGZvciBEcm9ndWUgQ2h1dGUhJywgZmFsc2UsIDIuNSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IE1hdGgucm91bmQoc2VsZi5zdGF0cy5zY29yZSksXG4gICAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgICAgYWx0aXR1ZGVLbTogTnVtYmVyKHNlbGYuc3RhdHMuYWx0aXR1ZGVLbS50b0ZpeGVkKDEpKSxcbiAgICAgICAgICBjaHV0ZVN0YWdlOiBzZWxmLnN0YXRzLmNodXRlU3RhZ2UsXG4gICAgICAgICAgZGF0YUxpbmtQY3Q6IE1hdGgucm91bmQoc2VsZi5zdGF0cy5kYXRhTGlua1BjdCksXG4gICAgICAgICAgcGF1c2VkOiBzZWxmLnBhdXNlZEZvck1vZGFsLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgeDogTWF0aC5yb3VuZChzZWxmLnByb2JlQ29udGFpbmVyPy54ID8/IDApLFxuICAgICAgICAgICAgeTogTWF0aC5yb3VuZChzZWxmLnByb2JlQ29udGFpbmVyPy55ID8/IDApLFxuICAgICAgICAgIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkRm9yTW9kYWwgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWRGb3JNb2RhbCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIGRlcGxveUNodXRlKCkge1xuICAgICAgICBzZWxmLmRlcGxveU5leHRDaHV0ZSgpO1xuICAgICAgfSxcbiAgICAgIHNldFNlbnNvclZhbHVlKHZhbDogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYucGxheWVyV2F2ZVZhbCA9IFBoYXNlci5NYXRoLkNsYW1wKHZhbCwgMCwgMTAwKTtcbiAgICAgICAgc2VsZi51aS5zeW5jU2xpZGVyVmFsdWUoc2VsZi5wbGF5ZXJXYXZlVmFsKTtcbiAgICAgIH0sXG4gICAgICByZWNhbGlicmF0ZVNlbnNvcigpIHtcbiAgICAgICAgc2VsZi5yZWNhbGlicmF0ZVNlbnNvcigpO1xuICAgICAgfSxcbiAgICAgIHNraXBUb1RvdWNoZG93bigpIHtcbiAgICAgICAgc2VsZi5zZWVuQ2FyZHMuYWRkKCd1cHBlcl9oYXplJyk7XG4gICAgICAgIHNlbGYuc2VlbkNhcmRzLmFkZCgnaGFzaV9zZW5zb3JzJyk7XG4gICAgICAgIHNlbGYuc2VlbkNhcmRzLmFkZCgnbWFpbl9jaHV0ZScpO1xuICAgICAgICBzZWxmLnNlZW5DYXJkcy5hZGQoJ3RoZXJtYWxfaW52ZXJzaW9uJyk7XG4gICAgICAgIHNlbGYuc2VlbkNhcmRzLmFkZCgnc3RhYmlsaXplcl9jaGFubmVscycpO1xuICAgICAgICBzZWxmLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgICAgIHNlbGYuc3RhdHMuY2h1dGVTdGFnZSA9ICdzdGFiaWxpemVyJztcbiAgICAgICAgc2VsZi5hdHRhY2hDaHV0ZVNwcml0ZSgnc3RhYmlsaXplcicpO1xuICAgICAgICBzZWxmLnN0YXRzLmFsdGl0dWRlS20gPSAxLjI7XG4gICAgICAgIHNlbGYuc3RhdHMudmVydGljYWxTcGVlZE1zID0gNS40O1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgTWlzc2lvbkF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2h1eWdlbnNfdGl0YW5fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3RpdGFuX2Rlc2NlbnRfYmdtLm1wMycsXG4gICAgICBjaHV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2h1dGVfZGVwbG95LndhdicsXG4gICAgICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9zZW5zb3JfbG9jay53YXYnLFxuICAgICAgc3RhdGljOiAnYXNzZXRzL2F1ZGlvL3NmeF90aGVybWFsX3N0YXRpYy53YXYnLFxuICAgICAgaW1wYWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9wZW5ldHJvbWV0ZXJfdGh1ZC53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzcy53YXYnLFxuICAgICAgd2FybjogJ2Fzc2V0cy9hdWRpby9zZnhfd2FybmluZy53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMubWdyLnVubG9jaygpLnRoZW4oKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogODAwIH0pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHBsYXlDaHV0ZSgpOiB2b2lkIHsgdGhpcy5tZ3IucGxheVNmeCgnY2h1dGUnLCB7IHZvbHVtZTogMC44NSB9KTsgfVxuICBwbGF5TG9jaygpOiB2b2lkIHsgdGhpcy5tZ3IucGxheVNmeCgnbG9jaycsIHsgdm9sdW1lOiAwLjYsIG1pbkdhcE1zOiAzNTAgfSk7IH1cbiAgcGxheVRoZXJtYWxTdGF0aWMoKTogdm9pZCB7IHRoaXMubWdyLnBsYXlTZngoJ3N0YXRpYycsIHsgdm9sdW1lOiAwLjcsIG1pbkdhcE1zOiA0MDAgfSk7IH1cbiAgcGxheUltcGFjdCgpOiB2b2lkIHsgdGhpcy5tZ3IucGxheVNmeCgnaW1wYWN0JywgeyB2b2x1bWU6IDAuOSB9KTsgfVxuICBwbGF5U3VjY2VzcygpOiB2b2lkIHsgdGhpcy5tZ3IucGxheVNmeCgnc3VjY2VzcycsIHsgdm9sdW1lOiAwLjc1IH0pOyB9XG4gIHBsYXlXYXJuKCk6IHZvaWQgeyB0aGlzLm1nci5wbGF5U2Z4KCd3YXJuJywgeyB2b2x1bWU6IDAuNiwgbWluR2FwTXM6IDI1MCB9KTsgfVxuICBwbGF5Q2xpY2soKTogdm9pZCB7IHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNDUsIG1pbkdhcE1zOiA2MCB9KTsgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ2h1dGVXaW5kb3csIFBlbmV0cm9tZXRlclNhbXBsZSwgU2NpZW5jZUNhcmQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENIVVRFX1dJTkRPV1M6IENodXRlV2luZG93W10gPSBbXG4gIHtcbiAgICBzdGFnZTogJ2Ryb2d1ZScsXG4gICAgbGFiZWw6ICdEcm9ndWUgQ2h1dGUnLFxuICAgIG1pbkFsdEttOiAxMzIsXG4gICAgbWF4QWx0S206IDE1NSxcbiAgICBpZGVhbEFsdEttOiAxNDYsXG4gICAgdGFyZ2V0U3BlZWRNczogMTE1LFxuICAgIGhpbnQ6ICdEZXBsb3kgRHJvZ3VlIENodXRlIGJldHdlZW4gMTU1XHUyMDEzMTMyIGttIHRvIHN0YWJpbGl6ZSBzdXBlcnNvbmljIGVudHJ5LicsXG4gIH0sXG4gIHtcbiAgICBzdGFnZTogJ21haW4nLFxuICAgIGxhYmVsOiAnTWFpbiBDaHV0ZScsXG4gICAgbWluQWx0S206IDk2LFxuICAgIG1heEFsdEttOiAxMjYsXG4gICAgaWRlYWxBbHRLbTogMTE0LFxuICAgIHRhcmdldFNwZWVkTXM6IDQyLFxuICAgIGhpbnQ6ICdEZXBsb3kgTWFpbiBDaHV0ZSBiZXR3ZWVuIDEyNlx1MjAxMzk2IGttIHRvIHNsb3cgZG93biBhbmQgamV0dGlzb24gdGhlIGhlYXQgc2hpZWxkLicsXG4gIH0sXG4gIHtcbiAgICBzdGFnZTogJ3N0YWJpbGl6ZXInLFxuICAgIGxhYmVsOiAnU3RhYmlsaXplciBDaHV0ZScsXG4gICAgbWluQWx0S206IDM2LFxuICAgIG1heEFsdEttOiA2NCxcbiAgICBpZGVhbEFsdEttOiA1MixcbiAgICB0YXJnZXRTcGVlZE1zOiA2LjIsXG4gICAgaGludDogJ0RlcGxveSBTdGFiaWxpemVyIENodXRlIGJldHdlZW4gNjRcdTIwMTMzNiBrbSBmb3IgYSBzdGVhZHkgZmluYWwgbGFuZGluZy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBBcnJheTx7XG4gIGtpY2tlcjogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIHZvY2FiVGVybTogc3RyaW5nO1xuICB2b2NhYkRlZjogc3RyaW5nO1xufT4gPSBbXG4gIHtcbiAgICBraWNrZXI6ICdNaXNzaW9uIEJyaWVmaW5nIFx1MjAyMiBTdGVwIDEgb2YgMycsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIEh1eWdlbnMgTWlzc2lvbiBDb250cm9sJyxcbiAgICBib2R5OiAnT24gSmFudWFyeSAxNCwgMjAwNSwgdGhlIEh1eWdlbnMgcHJvYmUgcGx1bmdlZCBpbnRvIHRoZSB0aGljaywgb3JhbmdlIHNtb2cgb2YgU2F0dXJuXHUyMDE5cyBsYXJnZXN0IG1vb24sIFRpdGFuLiBZb3VyIGpvYiBpcyB0byBndWlkZSB0aGUgMi41LWhvdXIgZGVzY2VudCAoY29tcHJlc3NlZCBpbnRvIH4yIG1pbnV0ZXMpLCBwcm90ZWN0IHRoZSBwcm9iZSwgYW5kIGJlYW0gc2NpZW50aWZpYyBkYXRhIGJhY2sgdG8gdGhlIENhc3Npbmkgb3JiaXRlciBvdmVyaGVhZC4nLFxuICAgIHZvY2FiVGVybTogJ05pdHJvZ2VuLU1ldGhhbmUgU21vZycsXG4gICAgdm9jYWJEZWY6ICdUaXRhblx1MjAxOXMgYWlyIGlzIG1vc3RseSBuaXRyb2dlbiAobGlrZSBFYXJ0aCEpIG1peGVkIHdpdGggbWV0aGFuZSBnYXMgdGhhdCBzdW5saWdodCB0dXJucyBpbnRvIHRoaWNrLCBidXJudC1vcmFuZ2UgaGF6ZS4nLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnTWlzc2lvbiBCcmllZmluZyBcdTIwMjIgU3RlcCAyIG9mIDMnLFxuICAgIHRpdGxlOiAnVGltZSBZb3VyIFRocmVlIFBhcmFjaHV0ZXMnLFxuICAgIGJvZHk6ICdXYXRjaCB5b3VyIEFsdGl0dWRlIG1ldGVyIGFuZCB0aGUgUGFyYWNodXRlIFN0YWdpbmcgcGFuZWwgb24gdGhlIGJvdHRvbS1sZWZ0LiBXaGVuIHRoZSBwcm9iZSBlbnRlcnMgZWFjaCBncmVlbiB0YXJnZXQgYWx0aXR1ZGUgd2luZG93LCB0YXAgdGhlIERlcGxveSBidXR0b24gKG9yIHByZXNzIFNQQUNFKS4gRGVwbG95aW5nIGluIHRoZSB3aW5kb3cga2VlcHMgdGhlIGNhbm9weSBpbnRhY3QgYW5kIGVhcm5zIGJvbnVzIHJlc2VhcmNoIHBvaW50cyEnLFxuICAgIHZvY2FiVGVybTogJ1BhcmFjaHV0ZSBTdGFnaW5nJyxcbiAgICB2b2NhYkRlZjogJ1VzaW5nIGEgc2VxdWVuY2Ugb2YgcGFyYWNodXRlc1x1MjAxNGZpcnN0IGEgc21hbGwgc3Ryb25nIERyb2d1ZSwgdGhlbiBhIGh1Z2UgTWFpbiBjYW5vcHksIHRoZW4gYSBzdGVhZHkgU3RhYmlsaXplclx1MjAxNHNvIHRoZSBwcm9iZSBzbG93cyBkb3duIHNhZmVseSB3aXRob3V0IHRlYXJpbmcuJyxcbiAgfSxcbiAge1xuICAgIGtpY2tlcjogJ01pc3Npb24gQnJpZWZpbmcgXHUyMDIyIFN0ZXAgMyBvZiAzJyxcbiAgICB0aXRsZTogJ0RlY29kZSBTZW5zb3JzICYgQW5hbHl6ZSBUb3VjaGRvd24nLFxuICAgIGJvZHk6ICdPbiB0aGUgYm90dG9tLXJpZ2h0LCBzbGlkZSB0aGUgdHVuZXIgKG9yIHByZXNzIFVQL0RPV04gLyBXL1MpIHRvIG1hdGNoIHlvdXIgYmx1ZSBsaW5lIHRvIHRoZSBnbG93aW5nIGFtYmVyIHRlbXBlcmF0dXJlL3ByZXNzdXJlIHdhdmVmb3JtLiBXYXRjaCBvdXQgZm9yIHNoaW1tZXJpbmcgVGhlcm1hbCBJbnZlcnNpb24gcG9ja2V0cyB0aGF0IHNjcmFtYmxlIHRoZSBzaWduYWxcdTIwMTRoaXQgUmVjYWxpYnJhdGUgKG9yIFIpIHRvIGNsZWFyIHRoZW0hIEF0IDAga20sIHlvdSB3aWxsIGluc3BlY3QgdGhlIGxhbmRpbmcgcmlwcGxlcy4nLFxuICAgIHZvY2FiVGVybTogJ1RlbGVtZXRyeSBEYXRhIExpbmsnLFxuICAgIHZvY2FiRGVmOiAnVGhlIHJhZGlvIGNvbm5lY3Rpb24gc2VuZGluZyBtZWFzdXJlbWVudHMgZnJvbSB0aGUgcHJvYmUgdXAgdG8gdGhlIG9yYml0aW5nIHNwYWNlY3JhZnQuIE1hdGNoaW5nIHRoZSBzZW5zb3IgZ3JhcGgga2VlcHMgdGhlIGxpbmsgc3Ryb25nIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU0NJRU5DRV9DQVJEUzogUmVjb3JkPHN0cmluZywgU2NpZW5jZUNhcmQ+ID0ge1xuICB1cHBlcl9oYXplOiB7XG4gICAgaWQ6ICd1cHBlcl9oYXplJyxcbiAgICBraWNrZXI6ICcxNTQga20gQWx0aXR1ZGUgXHUyMDIyIEVudHJ5IFNlcXVlbmNlJyxcbiAgICB0aXRsZTogJ0VudGVyaW5nIFRpdGFuXHUyMDE5cyBUaGljayBPcmFuZ2UgSGF6ZScsXG4gICAgYm9keTogJ1lvdXIgaGVhdCBzaGllbGQganVzdCBzdXJ2aXZlZCBibGF6aW5nIGVudHJ5IGZyaWN0aW9uISBOb3cgeW91IGFyZSBmYWxsaW5nIHRocm91Z2ggVGl0YW5cdTIwMTlzIHVwcGVyIHN0cmF0b3NwaGVyZSBhdCBvdmVyIDMwMCBtL3MuIFdhaXQgZm9yIHRoZSBncmVlbiB3aW5kb3cgYW5kIGRlcGxveSB0aGUgRHJvZ3VlIENodXRlIHRvIHB1bGwgb2ZmIHRoZSBiYWNrIGNvdmVyIGFuZCBzdGVhZHkgdGhlIHByb2JlLicsXG4gICAgdm9jYWJUZXJtOiAnRHJvZ3VlIFBhcmFjaHV0ZScsXG4gICAgdm9jYWJEZWY6ICdBIGNvbXBhY3QsIHN1cGVyLXN0cm9uZyBzdGFydGVyIHBhcmFjaHV0ZSBidWlsdCB0byBvcGVuIGF0IGhpZ2ggc3BlZWQgYW5kIHN0YWJpbGl6ZSBhIHNwYWNlY3JhZnQgYmVmb3JlIHRoZSBnaWFudCBtYWluIGNodXRlIG9wZW5zLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1JlYWwgTWlzc2lvbjogSHV5Z2VucyBkZXBsb3llZCBpdHMgMi42LW1ldGVyIGRyb2d1ZSBjaHV0ZSBhdCB+MTU1IGttIGFsdGl0dWRlLicsXG4gIH0sXG4gIGhhc2lfc2Vuc29yczoge1xuICAgIGlkOiAnaGFzaV9zZW5zb3JzJyxcbiAgICBraWNrZXI6ICcxMzYga20gQWx0aXR1ZGUgXHUyMDIyIEhBU0kgSW5zdHJ1bWVudCcsXG4gICAgdGl0bGU6ICdEZWNvZGluZyBUZW1wZXJhdHVyZSAmIFByZXNzdXJlIFByb2ZpbGVzJyxcbiAgICBib2R5OiAnTm93IHRoYXQgdGhlIHByb2JlIGlzIHN0ZWFkeSwgdGhlIEF0bW9zcGhlcmljIFN0cnVjdHVyZSBJbnN0cnVtZW50IChIQVNJKSBpcyBtZWFzdXJpbmcgVGl0YW5cdTIwMTlzIGZyZWV6aW5nIGFpciAoLTE4MFx1MDBCMEMhKS4gTWF0Y2ggeW91ciBibHVlIHR1bmVyIGN1cnZlIHRvIHRoZSBzaGlmdGluZyBhbWJlciBzZW5zb3IgbGluZSBvbiB0aGUgYm90dG9tLXJpZ2h0IHRvIGxvY2sgdGhlIHJhZGlvIGxpbmsgYW5kIGNvbGxlY3QgUmVzZWFyY2ggUG9pbnRzLicsXG4gICAgdm9jYWJUZXJtOiAnQXRtb3NwaGVyaWMgUHJvZmlsZScsXG4gICAgdm9jYWJEZWY6ICdBIHZlcnRpY2FsIGdyYXBoIHNob3dpbmcgaG93IHRlbXBlcmF0dXJlIGFuZCBhaXIgcHJlc3N1cmUgY2hhbmdlIGFzIHlvdSBkcm9wIGZyb20gaGlnaCBpbiB0aGUgc2t5IGRvd24gdG8gdGhlIGdyb3VuZC4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdSZWFsIE1pc3Npb246IFRpdGFuXHUyMDE5cyBzdXJmYWNlIGFpciBwcmVzc3VyZSBpcyAxLjUgdGltZXMgRWFydGhcdTIwMTlzXHUyMDE0dGhpY2sgZW5vdWdoIHRoYXQgaHVtYW5zIGNvdWxkIGZseSB3aXRoIHN0cmFwLW9uIHdpbmdzIScsXG4gIH0sXG4gIG1haW5fY2h1dGU6IHtcbiAgICBpZDogJ21haW5fY2h1dGUnLFxuICAgIGtpY2tlcjogJzEyMiBrbSBBbHRpdHVkZSBcdTIwMjIgTWFpbiBDYW5vcHkgV2luZG93JyxcbiAgICB0aXRsZTogJ01haW4gUGFyYWNodXRlICYgSGVhdCBTaGllbGQgUmVsZWFzZScsXG4gICAgYm9keTogJ1lvdSBhcmUgZW50ZXJpbmcgdGhlIE1haW4gQ2h1dGUgd2luZG93ISBEZXBsb3lpbmcgdGhlIDguMy1tZXRlciBNYWluIENodXRlIHNsb3dzIEh1eWdlbnMgc2hhcnBseSBhbmQgbGV0cyB0aGUgc2NvcmNoZWQgYm90dG9tIGhlYXQgc2hpZWxkIGRyb3AgYXdheSBzbyB0aGUgZGVzY2VudCBjYW1lcmEgYW5kIHRlbXBlcmF0dXJlIGJvb21zIGNhbiB2aWV3IFRpdGFuIGRpcmVjdGx5LicsXG4gICAgdm9jYWJUZXJtOiAnQWVyb3NoZWxsIEhlYXQgU2hpZWxkJyxcbiAgICB2b2NhYkRlZjogJ1RoZSBkaXNoLXNoYXBlZCBwcm90ZWN0aXZlIHNoZWxsIG9uIHRoZSBib3R0b20gb2YgdGhlIHByb2JlIHRoYXQgYWJzb3JicyBpbnRlbnNlIGVudHJ5IGhlYXQsIHRoZW4gZHJvcHMgb2ZmIG9uY2UgdGhlIGFpciBzbG93cyB0aGUgcHJvYmUuJyxcbiAgICByZWFsV29ybGROb3RlOiAnUmVhbCBNaXNzaW9uOiBSZWxlYXNpbmcgdGhlIGhlYXQgc2hpZWxkIHVuY292ZXJlZCB0aGUgRElTUiBkZXNjZW50IGNhbWVyYSBsZW5zLicsXG4gIH0sXG4gIHRoZXJtYWxfaW52ZXJzaW9uOiB7XG4gICAgaWQ6ICd0aGVybWFsX2ludmVyc2lvbicsXG4gICAga2lja2VyOiAnQXRtb3NwaGVyaWMgSGF6YXJkIFx1MjAyMiBTaWduYWwgU2NyYW1ibGUnLFxuICAgIHRpdGxlOiAnVGhlcm1hbCBJbnZlcnNpb24gUG9ja2V0IERldGVjdGVkIScsXG4gICAgYm9keTogJ1lvdSBqdXN0IGZsZXcgaW50byBhIHNoaW1tZXJpbmcgVGhlcm1hbCBJbnZlcnNpb24gYmFuZCEgU3VkZGVuIHNoaWZ0cyBpbiBhaXIgZGVuc2l0eSBhbmQgdGVtcGVyYXR1cmUgdGVtcG9yYXJpbHkgc2NyYW1ibGUgeW91ciBIQVNJIHNlbnNvciBncmFwaC4gVGFwIFJFQ0FMSUJSQVRFIChvciBwcmVzcyBSKSB0byBjbGVhciB0aGUgc3RhdGljIGFuZCByZS1sb2NrIHRoZSBzaWduYWwuJyxcbiAgICB2b2NhYlRlcm06ICdUaGVybWFsIEludmVyc2lvbicsXG4gICAgdm9jYWJEZWY6ICdBbiBhdG1vc3BoZXJpYyBsYXllciB3aGVyZSB3YXJtZXIgYWlyIHNpdHMgb24gdG9wIG9mIGNvb2xlciBhaXJcdTIwMTR0aGUgb3Bwb3NpdGUgb2Ygbm9ybWFsXHUyMDE0d2hpY2ggdHJhcHMgaGF6ZSBhbmQgYmVuZHMgc2Vuc29yIHJlYWRpbmdzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1JlYWwgTWlzc2lvbjogVGl0YW5cdTIwMTlzIGRlbnNlIG1ldGhhbmUgaGF6ZSBhYnNvcmJzIHN1bmxpZ2h0IGhpZ2ggdXAsIGNyZWF0aW5nIGEgc3Ryb25nIHN0cmF0b3NwaGVyaWMgdGhlcm1hbCBpbnZlcnNpb24uJyxcbiAgfSxcbiAgc3RhYmlsaXplcl9jaGFubmVsczoge1xuICAgIGlkOiAnc3RhYmlsaXplcl9jaGFubmVscycsXG4gICAga2lja2VyOiAnNjIga20gQWx0aXR1ZGUgXHUyMDIyIEhhemUgQ2xlYXJpbmcnLFxuICAgIHRpdGxlOiAnU3RhYmlsaXplciBDaHV0ZSAmIERlbmRyaXRpYyBDaGFubmVscycsXG4gICAgYm9keTogJ0xvb2sgYmVsb3dcdTIwMTR0aGUgb3JhbmdlIHNtb2cgaXMgcGFydGluZyB0byByZXZlYWwgZGFyaywgYnJhbmNoaW5nIHJpdmVyIHZhbGxleXMgY2FydmVkIGludG8gaWN5IGhpZ2hsYW5kcyEgRGVwbG95IHRoZSBzbWFsbGVyIFN0YWJpbGl6ZXIgQ2h1dGUgc28gSHV5Z2VucyBkZXNjZW5kcyBicmlza2x5IGVub3VnaCB0byByZWFjaCB0aGUgc3VyZmFjZSBiZWZvcmUgaXRzIGJhdHRlcmllcyBydW4gbG93LicsXG4gICAgdm9jYWJUZXJtOiAnRGVuZHJpdGljIENoYW5uZWxzJyxcbiAgICB2b2NhYkRlZjogJ1RyZWUtbGlrZSBicmFuY2hpbmcgcml2ZXIgbmV0d29ya3MgY2FydmVkIGludG8gc29saWQgaWNlIGJlZHJvY2sgYnkgbGlxdWlkIG1ldGhhbmUgcmFpbiBmbG93aW5nIGRvd25oaWxsIHRvd2FyZCBkYXJrIHNlYXMuJyxcbiAgICByZWFsV29ybGROb3RlOiAnUmVhbCBNaXNzaW9uOiBBdCA0MCBrbSwgSHV5Z2VucyBwaG90b2dyYXBoZWQgcml2ZXIgY2hhbm5lbHMgYW5kIHNob3JlbGluZXMgdGhhdCBsb29rZWQgc3RhcnRsaW5nbHkgbGlrZSBFYXJ0aFx1MjAxOXMuJyxcbiAgfSxcbiAgdG91Y2hkb3duX3BlbmV0cm9tZXRlcjoge1xuICAgIGlkOiAndG91Y2hkb3duX3BlbmV0cm9tZXRlcicsXG4gICAga2lja2VyOiAnMC4wIGttIFx1MjAyMiBGaXJzdCBUb3VjaGRvd24gaW4gdGhlIE91dGVyIFNvbGFyIFN5c3RlbSEnLFxuICAgIHRpdGxlOiAnUGVuZXRyb21ldGVyIFN1cmZhY2UgQW5hbHlzaXMnLFxuICAgIGJvZHk6ICdIdXlnZW5zIGhhcyB0b3VjaGVkIGRvd24gc2FmZWx5IG9uIFRpdGFuISBBIHNtYWxsIHJvZCBvbiB0aGUgYm90dG9tIGNhbGxlZCBhIHBlbmV0cm9tZXRlciBwb2tlZCBpbnRvIHRoZSBncm91bmQgb24gaW1wYWN0LCByZWNvcmRpbmcgc291bmQgYW5kIGZvcmNlIHJpcHBsZXMuIENhdGVnb3JpemUgdGhlIDMgaW1wYWN0IHdhdmVmb3JtcyB0byBkaXNjb3ZlciB3aGF0IFRpdGFuXHUyMDE5cyBzdXJmYWNlIGlzIG1hZGUgb2YhJyxcbiAgICB2b2NhYlRlcm06ICdQZW5ldHJvbWV0ZXIgJiBIeWRyb2NhcmJvbnMnLFxuICAgIHZvY2FiRGVmOiAnQSBwZW5ldHJvbWV0ZXIgbWVhc3VyZXMgaG93IGhhcmQgb3Igc3F1aXNoeSB0aGUgZ3JvdW5kIGlzIG9uIGltcGFjdC4gSHlkcm9jYXJib25zIChsaWtlIGxpcXVpZCBtZXRoYW5lIGFuZCBldGhhbmUpIGFjdCBsaWtlIHdhdGVyIG9uIFRpdGFuLCBzb2FraW5nIGl0cyBpY2Utc2FuZCBzb2lsLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1JlYWwgTWlzc2lvbjogU2NpZW50aXN0cyBjb21wYXJlZCBUaXRhblx1MjAxOXMgbGFuZGluZyBzaXRlIHRvIGRhbXAgc2FuZCBvciBjclx1MDBFOG1lIGJyXHUwMEZCbFx1MDBFOWVcdTIwMTRhIHRoaW4gY3J1c3Qgb3ZlciBzb2Z0IG1ldGhhbmUtc29ha2VkIGljZSBncmFpbnMhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBQRU5FVFJPTUVURVJfU0FNUExFUzogUGVuZXRyb21ldGVyU2FtcGxlW10gPSBbXG4gIHtcbiAgICBpZDogJ3NhbXBsZV9jb2JibGUnLFxuICAgIG1hdGVyaWFsOiAnaWNlX2NvYmJsZScsXG4gICAgbGFiZWw6ICdJbXBhY3QgU3Bpa2UgQSBcdTIwMTQgUmlnaWQgQ29udGFjdCcsXG4gICAgaGludDogJ0xvb2sgYXQgdGhlIHRhbGwsIHNoYXJwIGluaXRpYWwgZm9yY2UgcGVhayBmb2xsb3dlZCBieSBjcmlzcCwgcmFwaWQgcmluZ2luZy4gVGhhdCBoYXBwZW5zIHdoZW4gdGhlIHNwaWtlIHN0cmlrZXMgYSByb2NrLWhhcmQgb2JqZWN0IScsXG4gICAgZXhwbGFuYXRpb246ICdDb3JyZWN0ISBBdCAtMTc5XHUwMEIwQywgZnJvemVuIHdhdGVyIGljZSBpcyBhcyBoYXJkIGFzIGdyYW5pdGUgcm9jay4gTGlxdWlkIG1ldGhhbmUgcml2ZXJzIHR1bWJsZWQgdGhlc2Ugd2F0ZXItaWNlIGNvYmJsZXMgdW50aWwgdGhleSBiZWNhbWUgc21vb3RoIGFuZCByb3VuZGVkLicsXG4gICAgcGVha0FtcGxpdHVkZTogMC45NCxcbiAgICByaW5nRnJlcXVlbmN5OiAyOCxcbiAgICBkZWNheVJhdGU6IDQuNSxcbiAgICBzZWNvbmRhcnlCdW1wOiAwLjEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhbXBsZV9zYW5kJyxcbiAgICBtYXRlcmlhbDogJ21ldGhhbmVfc2FuZCcsXG4gICAgbGFiZWw6ICdJbXBhY3QgU3Bpa2UgQiBcdTIwMTQgQ3J1c3QgJiBDdXNoaW9uJyxcbiAgICBoaW50OiAnTm90aWNlIGEgbWVkaXVtIGZpcnN0IGNydW5jaCB0aGF0IHF1aWNrbHkgZ2l2ZXMgd2F5IHRvIGEgc29mdCwgY3VzaGlvbmVkIHNlY29uZCBodW1wXHUyMDE0anVzdCBsaWtlIHN0ZXBwaW5nIG9udG8gZGFtcCBiZWFjaCBzYW5kLicsXG4gICAgZXhwbGFuYXRpb246ICdDb3JyZWN0ISBIdXlnZW5zIGJyb2tlIHRocm91Z2ggYSB0aGluIGNydXN0IGludG8gZGFtcCwgbWV0aGFuZS1zb2FrZWQgc2FuZCBtYWRlIG9mIHRpbnkgZnJvemVuIGljZSBhbmQgaHlkcm9jYXJib24gZ3JhaW5zLicsXG4gICAgcGVha0FtcGxpdHVkZTogMC41NixcbiAgICByaW5nRnJlcXVlbmN5OiAxMyxcbiAgICBkZWNheVJhdGU6IDIuNixcbiAgICBzZWNvbmRhcnlCdW1wOiAwLjQyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYW1wbGVfbXVkJyxcbiAgICBtYXRlcmlhbDogJ2h5ZHJvY2FyYm9uX211ZCcsXG4gICAgbGFiZWw6ICdJbXBhY3QgU3Bpa2UgQyBcdTIwMTQgU29mdCBTaG9yZWxpbmUgU2lsdCcsXG4gICAgaGludDogJ1RoaXMgd2F2ZWZvcm0gaGFzIGEgbG93LCBnZW50bGUsIHNsb3ctbW92aW5nIHJpcHBsZSB3aXRoIG5vIHNoYXJwIHNwaWtlXHUyMDE0dHlwaWNhbCBvZiB2ZXJ5IHNvZnQsIGxpcXVpZC1zYXR1cmF0ZWQgc2VkaW1lbnQuJyxcbiAgICBleHBsYW5hdGlvbjogJ0NvcnJlY3QhIE5lYXIgVGl0YW5cdTIwMTlzIGRhcmsgaHlkcm9jYXJib24gbGFrZXNob3JlcywgZmluZSBtZXRoYW5lLXNvYWtlZCBzaWx0IGFic29yYnMgaW1wYWN0IHNvZnRseSB3aXRoIGEgYnJvYWQgbG93LWZyZXF1ZW5jeSB3YXZlLicsXG4gICAgcGVha0FtcGxpdHVkZTogMC4zMixcbiAgICByaW5nRnJlcXVlbmN5OiA3LFxuICAgIGRlY2F5UmF0ZTogMS44LFxuICAgIHNlY29uZGFyeUJ1bXA6IDAuMjgsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVkUmVjb3JkcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdodXlnZW5zX3RpdGFuX3JlY29yZHMnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9SRUNPUkRTOiBTYXZlZFJlY29yZHMgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdEdyYWRlOiAnJyxcbiAgbWlzc2lvbnNDb21wbGV0ZWQ6IDAsXG4gIHR1dG9yaWFsU2VlbjogZmFsc2UsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZE1pc3Npb25SZWNvcmRzKCk6IFByb21pc2U8U2F2ZWRSZWNvcmRzPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVkUmVjb3Jkcz4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1JFQ09SRFMpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgLi4uREVGQVVMVF9SRUNPUkRTLFxuICAgIC4uLnJhdyxcbiAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSA/IE51bWJlcihyYXcuYmVzdFNjb3JlKSA6IDAsXG4gICAgbWlzc2lvbnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcubWlzc2lvbnNDb21wbGV0ZWQpID8gTnVtYmVyKHJhdy5taXNzaW9uc0NvbXBsZXRlZCkgOiAwLFxuICAgIGJlc3RHcmFkZTogdHlwZW9mIHJhdy5iZXN0R3JhZGUgPT09ICdzdHJpbmcnID8gcmF3LmJlc3RHcmFkZSA6ICcnLFxuICAgIHR1dG9yaWFsU2VlbjogQm9vbGVhbihyYXcudHV0b3JpYWxTZWVuKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVNaXNzaW9uUmVjb3JkcyhyZWNvcmRzOiBTYXZlZFJlY29yZHMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCByZWNvcmRzKTtcbn1cbiIsICJpbXBvcnQge1xuICBDSFVURV9XSU5ET1dTLFxuICBQRU5FVFJPTUVURVJfU0FNUExFUyxcbiAgU0NJRU5DRV9DQVJEUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4vc2NpZW5jZUNvbnRlbnQnO1xuaW1wb3J0IHR5cGUge1xuICBDaHV0ZVN0YWdlLFxuICBNaXNzaW9uU3RhdHMsXG4gIFBlbmV0cm9tZXRlclNhbXBsZSxcbiAgU2F2ZWRSZWNvcmRzLFxuICBTY2llbmNlQ2FyZCxcbiAgU3VyZmFjZU1hdGVyaWFsLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRDbGlja2VkOiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsQ29tcGxldGU6ICgpID0+IHZvaWQ7XG4gIG9uU2NpZW5jZUNvbnRpbnVlOiAoKSA9PiB2b2lkO1xuICBvbkRlcGxveUNodXRlOiAoKSA9PiB2b2lkO1xuICBvblNlbnNvckNoYW5nZTogKHZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUmVjYWxpYnJhdGU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25PcGVuR3VpZGU6ICgpID0+IHZvaWQ7XG4gIG9uUGVuZXRyb21ldGVyQW5zd2VyOiAoY29ycmVjdDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25QZW5ldHJvbWV0ZXJDb21wbGV0ZTogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXk6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBVSU1hbmFnZXIge1xuICBwcml2YXRlIGNiOiBVSUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlOiBib29sZWFuO1xuXG4gIC8vIFRpdGxlXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LW1pc3Npb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZVJlY29yZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1yZWNvcmQnKSE7XG5cbiAgLy8gSFVEXG4gIHByaXZhdGUgaHVkT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBodWRBbHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFsdGl0dWRlJykhO1xuICBwcml2YXRlIGh1ZFNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zcGVlZCcpITtcbiAgcHJpdmF0ZSBodWRMaW5rVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGluay10ZXh0JykhO1xuICBwcml2YXRlIGh1ZExpbmtCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpbmstYmFyJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBodWRUaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lJykhO1xuICBwcml2YXRlIGh1ZEFsZXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hbGVydCcpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gQ2h1dGUgcGFuZWxcbiAgcHJpdmF0ZSBjaHV0ZVN0YXR1c1RhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaHV0ZS1zdGF0dXMtdGFnJykhO1xuICBwcml2YXRlIGNodXRlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaHV0ZS1oaW50JykhO1xuICBwcml2YXRlIGJ0bkRlcGxveUNodXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZXBsb3ktY2h1dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBwaWxsRHJvZ3VlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpbGwtZHJvZ3VlJykhO1xuICBwcml2YXRlIHBpbGxNYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpbGwtbWFpbicpITtcbiAgcHJpdmF0ZSBwaWxsU3RhYmlsaXplciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWxsLXN0YWJpbGl6ZXInKSE7XG5cbiAgLy8gU2Vuc29yIHBhbmVsXG4gIHByaXZhdGUgc2Vuc29yUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2Vuc29yLXBhbmVsJykhO1xuICBwcml2YXRlIHNlbnNvckxvY2tCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZW5zb3ItbG9jay1iYWRnZScpITtcbiAgcHJpdmF0ZSBzZW5zb3JDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2Vuc29yLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHNlbnNvckN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHNlbnNvclNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZW5zb3Itc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzZW5zb3JSZWFkb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbnNvci1yZWFkb3V0JykhO1xuICBwcml2YXRlIGJ0blJlY2FsaWJyYXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWNhbGlicmF0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIFR1dG9yaWFsIG1vZGFsXG4gIHByaXZhdGUgdHV0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtbW9kYWwnKSE7XG4gIHByaXZhdGUgdHV0S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWtpY2tlcicpITtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgcHJpdmF0ZSB0dXRWb2NhYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdm9jYWInKSE7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHR1dFN0ZXBJbmRleCA9IDA7XG5cbiAgLy8gU2NpZW5jZSBwb3AtdXAgbW9kYWxcbiAgcHJpdmF0ZSBzY2lNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2llbmNlLW1vZGFsJykhO1xuICBwcml2YXRlIHNjaUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2kta2lja2VyJykhO1xuICBwcml2YXRlIHNjaVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjaS10aXRsZScpITtcbiAgcHJpdmF0ZSBzY2lCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjaS1ib2R5JykhO1xuICBwcml2YXRlIHNjaVZvY2FiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjaS12b2NhYicpITtcbiAgcHJpdmF0ZSBzY2lSZWFsV29ybGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NpLXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSBidG5TY2lDb250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2NpLWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gUGVuZXRyb21ldGVyIG1vZGFsXG4gIHByaXZhdGUgcGVuTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGVuZXRyb21ldGVyLW1vZGFsJykhO1xuICBwcml2YXRlIHBlbktpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZW4ta2lja2VyJykhO1xuICBwcml2YXRlIHBlbkNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZW5ldHJvbWV0ZXItY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcGVuQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgcGVuSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZW4taGludCcpITtcbiAgcHJpdmF0ZSBwZW5GZWVkYmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZW4tZmVlZGJhY2snKSE7XG4gIHByaXZhdGUgcGVuQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXTtcbiAgcHJpdmF0ZSBwZW5JbmRleCA9IDA7XG4gIHByaXZhdGUgcGVuQW5pbVRpbWUgPSAwO1xuICBwcml2YXRlIHBlbkxvY2tlZCA9IGZhbHNlO1xuXG4gIC8vIFN1bW1hcnkgbW9kYWxcbiAgcHJpdmF0ZSBzdW1Nb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIHN1bVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS10aXRsZScpITtcbiAgcHJpdmF0ZSBzdW1TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc2NvcmUnKSE7XG4gIHByaXZhdGUgc3VtR3JhZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWdyYWRlJykhO1xuICBwcml2YXRlIHN1bVNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1zcGVlZCcpITtcbiAgcHJpdmF0ZSBzdW1MaW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1saW5rJykhO1xuICBwcml2YXRlIHN1bVBlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tcGVuJykhO1xuICBwcml2YXRlIHN1bURlYnJpZWYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWRlYnJpZWYnKSE7XG4gIHByaXZhdGUgc3VtQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYmVzdCcpITtcbiAgcHJpdmF0ZSBidG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYWxlcnRUaW1lciA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuICAgIHRoaXMuc2Vuc29yQ3R4ID0gdGhpcy5zZW5zb3JDYW52YXMuZ2V0Q29udGV4dCgnMmQnKSE7XG4gICAgdGhpcy5wZW5DdHggPSB0aGlzLnBlbkNhbnZhcy5nZXRDb250ZXh0KCcyZCcpITtcbiAgICB0aGlzLnBlbkJ1dHRvbnMgPSBBcnJheS5mcm9tKFxuICAgICAgdGhpcy5wZW5Nb2RhbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnBlbi1jaG9pY2UtYnRuJylcbiAgICApO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydENsaWNrZWQoKSk7XG4gICAgdGhpcy5idG5EZXBsb3lDaHV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25EZXBsb3lDaHV0ZSgpKTtcbiAgICB0aGlzLnNlbnNvclNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TZW5zb3JDaGFuZ2UoTnVtYmVyKHRoaXMuc2Vuc29yU2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5SZWNhbGlicmF0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZWNhbGlicmF0ZSgpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbChtdXRlZCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25PcGVuR3VpZGUoKSk7XG5cbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnR1dE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYi5vblR1dG9yaWFsQ29tcGxldGUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy50dXRTdGVwSW5kZXggPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICAgIHRoaXMudHV0U3RlcEluZGV4ICs9IDE7XG4gICAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnR1dE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmNiLm9uVHV0b3JpYWxDb21wbGV0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TY2lDb250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NpTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNiLm9uU2NpZW5jZUNvbnRpbnVlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBlbkJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnBlbkxvY2tlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBjaG9pY2UgPSBidG4uZGF0YXNldC5jaG9pY2UgYXMgU3VyZmFjZU1hdGVyaWFsO1xuICAgICAgICB0aGlzLmhhbmRsZVBlbmV0cm9tZXRlckNob2ljZShjaG9pY2UsIGJ0bik7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdW1Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25SZXBsYXkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHNldFJlYWR5Rm9yU3RhcnQocmVjb3JkczogU2F2ZWRSZWNvcmRzLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ1N0YXJ0IERlc2NlbnQnO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKG11dGVkKTtcbiAgICBpZiAocmVjb3Jkcy5taXNzaW9uc0NvbXBsZXRlZCA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVSZWNvcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRpdGxlUmVjb3JkLnRleHRDb250ZW50ID0gYEJlc3QgUmVzZWFyY2ggU2NvcmU6ICR7cmVjb3Jkcy5iZXN0U2NvcmV9IHB0cyAoR3JhZGUgJHtyZWNvcmRzLmJlc3RHcmFkZSB8fCAnQSd9KSBcdTIwMjIgTWlzc2lvbnM6ICR7cmVjb3Jkcy5taXNzaW9uc0NvbXBsZXRlZH1gO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZU11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gIH1cblxuICBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zY2lNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnBlbk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93VHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0U3RlcEluZGV4ID0gMDtcbiAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICAgIHRoaXMudHV0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRTdGVwSW5kZXhdO1xuICAgIHRoaXMudHV0S2lja2VyLnRleHRDb250ZW50ID0gc3RlcC5raWNrZXI7XG4gICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgbGV0IGJvZHkgPSBzdGVwLmJvZHk7XG4gICAgaWYgKHRoaXMuaXNUb3VjaERldmljZSkge1xuICAgICAgYm9keSA9IGJvZHlcbiAgICAgICAgLnJlcGxhY2UoJyhvciBwcmVzcyBTUEFDRSknLCAnYXQgdGhlIGJvdHRvbS1sZWZ0JylcbiAgICAgICAgLnJlcGxhY2UoJyhvciBwcmVzcyBVUC9ET1dOIC8gVy9TKScsICd3aXRoIHlvdXIgdGh1bWInKVxuICAgICAgICAucmVwbGFjZSgnKG9yIFIpJywgJ2J1dHRvbicpO1xuICAgIH1cbiAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSBib2R5O1xuICAgIHRoaXMudHV0Vm9jYWIuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiPiR7c3RlcC52b2NhYlRlcm19Ojwvc3Bhbj4gJHtzdGVwLnZvY2FiRGVmfWA7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMudHV0U3RlcEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0JlZ2luIERlc2NlbnQhJyA6ICdOZXh0IFN0ZXAgXHUyMTkyJztcbiAgfVxuXG4gIHNob3dHYW1lcGxheUhVRCgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NpTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5wZW5Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dTY2llbmNlQ2FyZChjYXJkOiBTY2llbmNlQ2FyZCk6IHZvaWQge1xuICAgIHRoaXMuaHVkT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjaUtpY2tlci50ZXh0Q29udGVudCA9IGNhcmQua2lja2VyO1xuICAgIHRoaXMuc2NpVGl0bGUudGV4dENvbnRlbnQgPSBjYXJkLnRpdGxlO1xuICAgIHRoaXMuc2NpQm9keS50ZXh0Q29udGVudCA9IGNhcmQuYm9keTtcbiAgICB0aGlzLnNjaVZvY2FiLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIj4ke2NhcmQudm9jYWJUZXJtfTo8L3NwYW4+ICR7Y2FyZC52b2NhYkRlZn1gO1xuICAgIHRoaXMuc2NpUmVhbFdvcmxkLnRleHRDb250ZW50ID0gY2FyZC5yZWFsV29ybGROb3RlO1xuICAgIHRoaXMuc2NpTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMudHV0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuc2NpTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMucGVuTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSB8fFxuICAgICAgIXRoaXMuc3VtTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBkaXNtaXNzQWN0aXZlU2NpZW5jZUNhcmQoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLnNjaU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuc2NpTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNiLm9uU2NpZW5jZUNvbnRpbnVlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnR1dE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuYnRuVHV0TmV4dC5jbGljaygpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHNob3dBbGVydChtZXNzYWdlOiBzdHJpbmcsIGlzSW52ZXJzaW9uID0gZmFsc2UsIGR1cmF0aW9uU2VjID0gMi42KTogdm9pZCB7XG4gICAgdGhpcy5odWRBbGVydC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5odWRBbGVydC5jbGFzc0xpc3QudG9nZ2xlKCdhbGVydC1pbnZlcnNpb24nLCBpc0ludmVyc2lvbik7XG4gICAgdGhpcy5odWRBbGVydC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFsZXJ0VGltZXIgPSBkdXJhdGlvblNlYztcbiAgfVxuXG4gIHN5bmNTbGlkZXJWYWx1ZSh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2Vuc29yU2xpZGVyLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodmFsKSk7XG4gIH1cblxuICB1cGRhdGVIVUQoXG4gICAgc3RhdHM6IE1pc3Npb25TdGF0cyxcbiAgICB0YXJnZXRXYXZlVmFsOiBudW1iZXIsXG4gICAgcGxheWVyV2F2ZVZhbDogbnVtYmVyLFxuICAgIHdhdmVQaGFzZTogbnVtYmVyLFxuICAgIGR0U2VjOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gQWxlcnQgZGVjYXlcbiAgICBpZiAodGhpcy5hbGVydFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5hbGVydFRpbWVyIC09IGR0U2VjO1xuICAgICAgaWYgKHRoaXMuYWxlcnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuaHVkQWxlcnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVG9wIHRlbGVtZXRyeSBzdHJpcFxuICAgIHRoaXMuaHVkQWx0LnRleHRDb250ZW50ID0gYCR7c3RhdHMuYWx0aXR1ZGVLbS50b0ZpeGVkKDEpfSBrbWA7XG4gICAgdGhpcy5odWRTcGVlZC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdHMudmVydGljYWxTcGVlZE1zKX0gbS9zYDtcbiAgICBjb25zdCBsaW5rUGN0ID0gTWF0aC5yb3VuZChzdGF0cy5kYXRhTGlua1BjdCk7XG4gICAgdGhpcy5odWRMaW5rVGV4dC50ZXh0Q29udGVudCA9IGAke2xpbmtQY3R9JWA7XG4gICAgdGhpcy5odWRMaW5rQmFyLnN0eWxlLndpZHRoID0gYCR7bGlua1BjdH0lYDtcbiAgICB0aGlzLmh1ZExpbmtCYXIuc3R5bGUuYmFja2dyb3VuZENvbG9yID1cbiAgICAgIGxpbmtQY3QgPj0gNjUgPyAnIzZlZTdhMCcgOiBsaW5rUGN0ID49IDM1ID8gJyNmYmJmMjQnIDogJyNmODcxNzEnO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRzLnNjb3JlKX0gcHRzYDtcblxuICAgIGNvbnN0IHRvdGFsTWluID0gTWF0aC5mbG9vcihzdGF0cy5taXNzaW9uQ2xvY2tNaW51dGVzKTtcbiAgICBjb25zdCBocnMgPSBNYXRoLmZsb29yKHRvdGFsTWluIC8gNjApO1xuICAgIGNvbnN0IG1pbnMgPSB0b3RhbE1pbiAlIDYwO1xuICAgIHRoaXMuaHVkVGltZS50ZXh0Q29udGVudCA9IGAke2hyc31oICR7U3RyaW5nKG1pbnMpLnBhZFN0YXJ0KDIsICcwJyl9bWA7XG5cbiAgICAvLyBQYXJhY2h1dGUgU3RhZ2luZyBwYW5lbFxuICAgIHRoaXMudXBkYXRlQ2h1dGVQYW5lbChzdGF0cy5jaHV0ZVN0YWdlLCBzdGF0cy5hbHRpdHVkZUttKTtcblxuICAgIC8vIFNlbnNvciBwYW5lbFxuICAgIHRoaXMuc2Vuc29yUmVhZG91dC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdHMudGVtcGVyYXR1cmVDKX1cdTAwQjBDYDtcbiAgICB0aGlzLnNlbnNvclBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ3NjcmFtYmxlZCcsIHN0YXRzLnNlbnNvclNjcmFtYmxlZCk7XG4gICAgaWYgKHN0YXRzLnNlbnNvclNjcmFtYmxlZCkge1xuICAgICAgdGhpcy5zZW5zb3JMb2NrQmFkZ2UudGV4dENvbnRlbnQgPSAnSU5WRVJTSU9OISc7XG4gICAgICB0aGlzLnNlbnNvckxvY2tCYWRnZS5zdHlsZS5jb2xvciA9ICcjZTg3OWY5JztcbiAgICAgIHRoaXMuYnRuUmVjYWxpYnJhdGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0blJlY2FsaWJyYXRlLnRleHRDb250ZW50ID0gdGhpcy5pc1RvdWNoRGV2aWNlXG4gICAgICAgID8gJ1JlY2FsaWJyYXRlIFNlbnNvcidcbiAgICAgICAgOiAnUmVjYWxpYnJhdGUgU2Vuc29yIFtSXSc7XG4gICAgfSBlbHNlIGlmIChzdGF0cy5zZW5zb3JNYXRjaFF1YWxpdHkgPj0gMC43Mikge1xuICAgICAgdGhpcy5zZW5zb3JMb2NrQmFkZ2UudGV4dENvbnRlbnQgPSAnTE9DS0VEIFx1MjcxMyc7XG4gICAgICB0aGlzLnNlbnNvckxvY2tCYWRnZS5zdHlsZS5jb2xvciA9ICcjNmVlN2EwJztcbiAgICAgIHRoaXMuYnRuUmVjYWxpYnJhdGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2Vuc29yTG9ja0JhZGdlLnRleHRDb250ZW50ID0gJ1RVTkUgR1JBUEgnO1xuICAgICAgdGhpcy5zZW5zb3JMb2NrQmFkZ2Uuc3R5bGUuY29sb3IgPSAnI2ZiYmYyNCc7XG4gICAgICB0aGlzLmJ0blJlY2FsaWJyYXRlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd1NlbnNvcldhdmVmb3JtKHRhcmdldFdhdmVWYWwsIHBsYXllcldhdmVWYWwsIHdhdmVQaGFzZSwgc3RhdHMuc2Vuc29yU2NyYW1ibGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2h1dGVQYW5lbChjdXJyZW50U3RhZ2U6IENodXRlU3RhZ2UsIGFsdEttOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBvcmRlcjogQ2h1dGVTdGFnZVtdID0gWydub25lJywgJ2Ryb2d1ZScsICdtYWluJywgJ3N0YWJpbGl6ZXInXTtcbiAgICBjb25zdCBpZHggPSBvcmRlci5pbmRleE9mKGN1cnJlbnRTdGFnZSk7XG5cbiAgICB0aGlzLnBpbGxEcm9ndWUuY2xhc3NOYW1lID0gYHN0YWdlLXBpbGwgJHtpZHggPj0gMSA/ICdkb25lJyA6ICduZXh0J31gO1xuICAgIHRoaXMucGlsbE1haW4uY2xhc3NOYW1lID0gYHN0YWdlLXBpbGwgJHtpZHggPj0gMiA/ICdkb25lJyA6IGlkeCA9PT0gMSA/ICduZXh0JyA6ICcnfWA7XG4gICAgdGhpcy5waWxsU3RhYmlsaXplci5jbGFzc05hbWUgPSBgc3RhZ2UtcGlsbCAke2lkeCA+PSAzID8gJ2RvbmUnIDogaWR4ID09PSAyID8gJ25leHQnIDogJyd9YDtcblxuICAgIGNvbnN0IG5leHRXaW5kb3cgPSBDSFVURV9XSU5ET1dTW2lkeF07XG4gICAgY29uc3Qga2V5SGludCA9IHRoaXMuaXNUb3VjaERldmljZSA/ICcnIDogJyBbU3BhY2VdJztcblxuICAgIGlmICghbmV4dFdpbmRvdykge1xuICAgICAgdGhpcy5jaHV0ZVN0YXR1c1RhZy50ZXh0Q29udGVudCA9ICdBTEwgREVQTE9ZRUQnO1xuICAgICAgdGhpcy5jaHV0ZVN0YXR1c1RhZy5zdHlsZS5jb2xvciA9ICcjNmVlN2EwJztcbiAgICAgIHRoaXMuY2h1dGVIaW50LnRleHRDb250ZW50ID0gJ1N0YWJpbGl6ZXIgY2Fub3B5IHN0ZWFkeSBmb3Igc29mdCB0b3VjaGRvd24gb24gaWNlIGNvYmJsZXMuJztcbiAgICAgIHRoaXMuYnRuRGVwbG95Q2h1dGUuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5idG5EZXBsb3lDaHV0ZS5jbGFzc0xpc3QucmVtb3ZlKCdidG4tcmVhZHknKTtcbiAgICAgIHRoaXMuYnRuRGVwbG95Q2h1dGUudGV4dENvbnRlbnQgPSAnRmluYWwgRGVzY2VudCBBY3RpdmUnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGluV2luZG93ID0gYWx0S20gPD0gbmV4dFdpbmRvdy5tYXhBbHRLbSAmJiBhbHRLbSA+PSBuZXh0V2luZG93Lm1pbkFsdEttO1xuICAgIGNvbnN0IHRvb0hpZ2ggPSBhbHRLbSA+IG5leHRXaW5kb3cubWF4QWx0S207XG4gICAgdGhpcy5idG5EZXBsb3lDaHV0ZS5kaXNhYmxlZCA9IGZhbHNlO1xuXG4gICAgaWYgKGluV2luZG93KSB7XG4gICAgICB0aGlzLmNodXRlU3RhdHVzVGFnLnRleHRDb250ZW50ID0gJ09QVElNQUwgV0lORE9XJztcbiAgICAgIHRoaXMuY2h1dGVTdGF0dXNUYWcuc3R5bGUuY29sb3IgPSAnIzZlZTdhMCc7XG4gICAgICB0aGlzLmNodXRlSGludC50ZXh0Q29udGVudCA9IGBJbiB0YXJnZXQgem9uZSAoJHtuZXh0V2luZG93Lm1heEFsdEttfVx1MjAxMyR7bmV4dFdpbmRvdy5taW5BbHRLbX0ga20pISBEZXBsb3kgbm93IWA7XG4gICAgICB0aGlzLmJ0bkRlcGxveUNodXRlLmNsYXNzTGlzdC5hZGQoJ2J0bi1yZWFkeScpO1xuICAgICAgdGhpcy5idG5EZXBsb3lDaHV0ZS50ZXh0Q29udGVudCA9IGBEZXBsb3kgJHtuZXh0V2luZG93LmxhYmVsfSR7a2V5SGludH1gO1xuICAgIH0gZWxzZSBpZiAodG9vSGlnaCkge1xuICAgICAgdGhpcy5jaHV0ZVN0YXR1c1RhZy50ZXh0Q29udGVudCA9IGBXQUlUICgke25leHRXaW5kb3cubWF4QWx0S219IGttKWA7XG4gICAgICB0aGlzLmNodXRlU3RhdHVzVGFnLnN0eWxlLmNvbG9yID0gJyNmYmJmMjQnO1xuICAgICAgdGhpcy5jaHV0ZUhpbnQudGV4dENvbnRlbnQgPSBuZXh0V2luZG93LmhpbnQ7XG4gICAgICB0aGlzLmJ0bkRlcGxveUNodXRlLmNsYXNzTGlzdC5yZW1vdmUoJ2J0bi1yZWFkeScpO1xuICAgICAgdGhpcy5idG5EZXBsb3lDaHV0ZS50ZXh0Q29udGVudCA9IGBBcm0gJHtuZXh0V2luZG93LmxhYmVsfSR7a2V5SGludH1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNodXRlU3RhdHVzVGFnLnRleHRDb250ZW50ID0gJ09WRVJEVUUhJztcbiAgICAgIHRoaXMuY2h1dGVTdGF0dXNUYWcuc3R5bGUuY29sb3IgPSAnI2Y4NzE3MSc7XG4gICAgICB0aGlzLmNodXRlSGludC50ZXh0Q29udGVudCA9IGBCZWxvdyAke25leHRXaW5kb3cubWluQWx0S219IGttIFx1MjAxNCBkZXBsb3kgaW1tZWRpYXRlbHkhYDtcbiAgICAgIHRoaXMuYnRuRGVwbG95Q2h1dGUuY2xhc3NMaXN0LmFkZCgnYnRuLXJlYWR5Jyk7XG4gICAgICB0aGlzLmJ0bkRlcGxveUNodXRlLnRleHRDb250ZW50ID0gYERlcGxveSAke25leHRXaW5kb3cubGFiZWx9IE5PVyFgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NlbnNvcldhdmVmb3JtKFxuICAgIHRhcmdldFZhbDogbnVtYmVyLFxuICAgIHBsYXllclZhbDogbnVtYmVyLFxuICAgIHBoYXNlOiBudW1iZXIsXG4gICAgc2NyYW1ibGVkOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuc2Vuc29yQ3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLnNlbnNvckNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zZW5zb3JDYW52YXMuaGVpZ2h0O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBGYWludCB0ZWxlbWV0cnkgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NCwgMTYyLCA3NiwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IHkgPSAxNjsgeSA8IGg7IHkgKz0gMTYpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB4ID0gMzY7IHggPCB3OyB4ICs9IDM2KSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCBkcmF3Q3VydmUgPSAodmFsOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIHdpZHRoOiBudW1iZXIsIG5vaXNlQW1wOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGNlbnRlclkgPSBoIC0gMTAgLSAodmFsIC8gMTAwKSAqIChoIC0gMjApO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gd2lkdGg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDQpIHtcbiAgICAgICAgY29uc3QgbnggPSB4IC8gdztcbiAgICAgICAgbGV0IHkgPVxuICAgICAgICAgIGNlbnRlclkgK1xuICAgICAgICAgIE1hdGguc2luKG54ICogTWF0aC5QSSAqIDMuNSArIHBoYXNlKSAqIDggK1xuICAgICAgICAgIE1hdGguY29zKG54ICogTWF0aC5QSSAqIDEuOCAtIHBoYXNlICogMC42KSAqIDQ7XG4gICAgICAgIGlmIChub2lzZUFtcCA+IDApIHtcbiAgICAgICAgICB5ICs9IE1hdGguc2luKHggKiAwLjcgKyBwaGFzZSAqIDExKSAqIG5vaXNlQW1wO1xuICAgICAgICB9XG4gICAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfTtcblxuICAgIC8vIFRhcmdldCBhdG1vc3BoZXJpYyBwcm9maWxlIChhbWJlcilcbiAgICBkcmF3Q3VydmUodGFyZ2V0VmFsLCBzY3JhbWJsZWQgPyAnI2MwODRmYycgOiAnI2Y0YTI0YycsIDMsIHNjcmFtYmxlZCA/IDExIDogMCk7XG5cbiAgICAvLyBQbGF5ZXIgdHVuZXIgY3VydmUgKGNvb2wgaWNlIGJsdWUpXG4gICAgZHJhd0N1cnZlKHBsYXllclZhbCwgJyM4ZWNhZTYnLCAyLjUsIHNjcmFtYmxlZCA/IDMgOiAwKTtcbiAgfVxuXG4gIC8vIFBlbmV0cm9tZXRlciBMYWIgUGhhc2VcbiAgc3RhcnRQZW5ldHJvbWV0ZXJMYWIoKTogdm9pZCB7XG4gICAgdGhpcy5wZW5JbmRleCA9IDA7XG4gICAgdGhpcy5wZW5BbmltVGltZSA9IDA7XG4gICAgdGhpcy5wZW5Mb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxvYWRQZW5ldHJvbWV0ZXJTYW1wbGUoKTtcbiAgICB0aGlzLnBlbk1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkUGVuZXRyb21ldGVyU2FtcGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhbXBsZSA9IFBFTkVUUk9NRVRFUl9TQU1QTEVTW3RoaXMucGVuSW5kZXhdO1xuICAgIHRoaXMucGVuS2lja2VyLnRleHRDb250ZW50ID0gYFRvdWNoZG93biEgXHUyMDIyIFBlbmV0cm9tZXRlciBMYWIgKFNhbXBsZSAke3RoaXMucGVuSW5kZXggKyAxfSBvZiAke1BFTkVUUk9NRVRFUl9TQU1QTEVTLmxlbmd0aH0pYDtcbiAgICB0aGlzLnBlbkhpbnQuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiPiR7c2FtcGxlLmxhYmVsfTo8L3NwYW4+ICR7c2FtcGxlLmhpbnR9YDtcbiAgICB0aGlzLnBlbkZlZWRiYWNrLnRleHRDb250ZW50ID0gJyc7XG4gICAgdGhpcy5wZW5Mb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBlbkJ1dHRvbnMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgYi5jbGFzc0xpc3QucmVtb3ZlKCdjb3JyZWN0JywgJ3dyb25nJyk7XG4gICAgICBiLmRpc2FibGVkID0gZmFsc2U7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBlbmV0cm9tZXRlckNob2ljZShjaG9pY2U6IFN1cmZhY2VNYXRlcmlhbCwgYnRuOiBIVE1MQnV0dG9uRWxlbWVudCk6IHZvaWQge1xuICAgIGNvbnN0IHNhbXBsZSA9IFBFTkVUUk9NRVRFUl9TQU1QTEVTW3RoaXMucGVuSW5kZXhdO1xuICAgIGNvbnN0IGlzQ29ycmVjdCA9IGNob2ljZSA9PT0gc2FtcGxlLm1hdGVyaWFsO1xuICAgIHRoaXMucGVuTG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLmNiLm9uUGVuZXRyb21ldGVyQW5zd2VyKGlzQ29ycmVjdCk7XG5cbiAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICBidG4uY2xhc3NMaXN0LmFkZCgnY29ycmVjdCcpO1xuICAgICAgdGhpcy5wZW5GZWVkYmFjay5zdHlsZS5jb2xvciA9ICcjNmVlN2EwJztcbiAgICAgIHRoaXMucGVuRmVlZGJhY2sudGV4dENvbnRlbnQgPSBzYW1wbGUuZXhwbGFuYXRpb247XG4gICAgfSBlbHNlIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgY29uc3QgcmlnaHRCdG4gPSB0aGlzLnBlbkJ1dHRvbnMuZmluZCgoYikgPT4gYi5kYXRhc2V0LmNob2ljZSA9PT0gc2FtcGxlLm1hdGVyaWFsKTtcbiAgICAgIHJpZ2h0QnRuPy5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICB0aGlzLnBlbkZlZWRiYWNrLnN0eWxlLmNvbG9yID0gJyNmYmJmMjQnO1xuICAgICAgdGhpcy5wZW5GZWVkYmFjay50ZXh0Q29udGVudCA9IGBDbG9zZSEgJHtzYW1wbGUuZXhwbGFuYXRpb259YDtcbiAgICB9XG5cbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnBlbkluZGV4ICs9IDE7XG4gICAgICBpZiAodGhpcy5wZW5JbmRleCA8IFBFTkVUUk9NRVRFUl9TQU1QTEVTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmxvYWRQZW5ldHJvbWV0ZXJTYW1wbGUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGVuTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuY2Iub25QZW5ldHJvbWV0ZXJDb21wbGV0ZSgpO1xuICAgICAgfVxuICAgIH0sIDE4NTApO1xuICB9XG5cbiAgdXBkYXRlUGVuZXRyb21ldGVyQW5pbWF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wZW5Nb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgY29uc3Qgc2FtcGxlOiBQZW5ldHJvbWV0ZXJTYW1wbGUgfCB1bmRlZmluZWQgPSBQRU5FVFJPTUVURVJfU0FNUExFU1t0aGlzLnBlbkluZGV4XTtcbiAgICBpZiAoIXNhbXBsZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5wZW5BbmltVGltZSArPSBkdFNlYztcbiAgICBjb25zdCBjdHggPSB0aGlzLnBlbkN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy5wZW5DYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMucGVuQ2FudmFzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gQmFzZWxpbmUgJiBncmlkXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQyLCAyMDIsIDIzMCwgMC4xNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGggKiAwLjcyKTtcbiAgICBjdHgubGluZVRvKHcsIGggKiAwLjcyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBBbmltYXRlZCBpbXBhY3QgcHVsc2VcbiAgICBjb25zdCBjeWNsZSA9ICh0aGlzLnBlbkFuaW1UaW1lICogMC43NSkgJSAxLjA7XG4gICAgY29uc3QgYmFzZWxpbmUgPSBoICogMC43MjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzhlY2FlNic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gMykge1xuICAgICAgY29uc3QgdCA9IHggLyB3O1xuICAgICAgY29uc3QgZHQgPSB0IC0gMC4xMjtcbiAgICAgIGxldCB2YWwgPSAwO1xuICAgICAgaWYgKGR0ID4gMCkge1xuICAgICAgICBjb25zdCBwcmltYXJ5ID1cbiAgICAgICAgICBzYW1wbGUucGVha0FtcGxpdHVkZSAqXG4gICAgICAgICAgTWF0aC5leHAoLWR0ICogc2FtcGxlLmRlY2F5UmF0ZSAqIDQuMikgKlxuICAgICAgICAgIE1hdGguc2luKGR0ICogc2FtcGxlLnJpbmdGcmVxdWVuY3kgKiBNYXRoLlBJKTtcbiAgICAgICAgY29uc3QgY3VzaGlvbiA9XG4gICAgICAgICAgc2FtcGxlLnNlY29uZGFyeUJ1bXAgKlxuICAgICAgICAgIE1hdGguZXhwKC1NYXRoLnBvdygoZHQgLSAwLjI4KSAvIDAuMTQsIDIpKTtcbiAgICAgICAgdmFsID0gcHJpbWFyeSArIGN1c2hpb247XG4gICAgICB9XG4gICAgICAvLyBTdWJ0bGUgbGl2ZSBzaGltbWVyIHB1bHNlXG4gICAgICBjb25zdCByZXZlYWwgPSB0IDw9IE1hdGgubWluKDEsIGN5Y2xlICogMS40ICsgMC4zNSkgPyAxIDogMC4yMjtcbiAgICAgIGNvbnN0IHkgPSBiYXNlbGluZSAtIHZhbCAqIChoICogMC41NikgKiByZXZlYWw7XG4gICAgICBpZiAoeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQXhpcyBsYWJlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q2YmNhMyc7XG4gICAgY3R4LmZvbnQgPSAnMTJweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoJ0ZPUkNFIChOKScsIDEwLCAxOCk7XG4gICAgY3R4LmZpbGxUZXh0KCdJTVBBQ1QgVElNRSAobXMpIFx1MjE5MicsIHcgLSAxNDgsIGggLSAxMCk7XG4gIH1cblxuICBzaG93U3VtbWFyeShzdGF0czogTWlzc2lvblN0YXRzLCByZWNvcmRzOiBTYXZlZFJlY29yZHMpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5wZW5Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjaU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5zdW1UaXRsZS50ZXh0Q29udGVudCA9XG4gICAgICBzdGF0cy5sYW5kaW5nR3JhZGUgPT09ICdTJyB8fCBzdGF0cy5sYW5kaW5nR3JhZGUgPT09ICdBJ1xuICAgICAgICA/ICdIaXN0b3JpYyBUb3VjaGRvd24gb24gVGl0YW4hJ1xuICAgICAgICA6ICdUb3VjaGRvd24gQ29tcGxldGUgXHUyMDE0IFN1cmZhY2UgRGF0YSBSZWNvdmVyZWQhJztcbiAgICB0aGlzLnN1bVNjb3JlLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0cy5zY29yZSl9IHB0c2A7XG4gICAgdGhpcy5zdW1HcmFkZS50ZXh0Q29udGVudCA9IHN0YXRzLmxhbmRpbmdHcmFkZTtcbiAgICB0aGlzLnN1bVNwZWVkLnRleHRDb250ZW50ID0gYCR7c3RhdHMudG91Y2hkb3duU3BlZWRNcy50b0ZpeGVkKDEpfSBtL3NgO1xuICAgIHRoaXMuc3VtTGluay50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdHMuYXZnRGF0YUxpbmtQY3QpfSVgO1xuICAgIHRoaXMuc3VtUGVuLnRleHRDb250ZW50ID0gYCR7c3RhdHMucGVuZXRyb21ldGVyQ29ycmVjdH0gLyAke3N0YXRzLnBlbmV0cm9tZXRlclRvdGFsfWA7XG5cbiAgICB0aGlzLnN1bURlYnJpZWYudGV4dENvbnRlbnQgPVxuICAgICAgYFlvdXIgZGVzY2VudCBtb3NhaWMgdW5sb2NrZWQgVGl0YW5cdTIwMTlzIGxhbmRpbmcgem9uZSEgRXZlbiBhdCAtMTc5XHUwMEIwQywgbGlxdWlkIG1ldGhhbmUgcmFpbiBjYXJ2ZXMgdHJlZS1saWtlIGRlbmRyaXRpYyBjaGFubmVscyB0aHJvdWdoIHdhdGVyLWljZSBoaWxscywgd2FzaGluZyBzbW9vdGggcm91bmRlZCB3YXRlci1pY2UgY29iYmxlcyBvbnRvIGRhbXAgbWV0aGFuZS1zb2FrZWQgc2FuZCBuZWFyIGRhcmsgaHlkcm9jYXJib24gc2Vhcy5gO1xuICAgIHRoaXMuc3VtQmVzdC50ZXh0Q29udGVudCA9IGBQZXJzb25hbCBCZXN0OiAke3JlY29yZHMuYmVzdFNjb3JlfSBwdHMgXHUyMDIyIE1pc3Npb25zIEZsb3duOiAke3JlY29yZHMubWlzc2lvbnNDb21wbGV0ZWR9YDtcbiAgICB0aGlzLnN1bU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgZ2V0R2xvc3NhcnlDYXJkKCk6IFNjaWVuY2VDYXJkIHtcbiAgICByZXR1cm4gU0NJRU5DRV9DQVJEUy5zdGFiaWxpemVyX2NoYW5uZWxzO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1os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
