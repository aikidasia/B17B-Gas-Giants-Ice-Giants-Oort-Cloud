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

  // ../tmp/pf-build-phaser-shim-xyCYEc/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-xyCYEc/phaser-global-shim.cjs"(exports, module) {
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
  var SoundController = class {
    audio;
    loaded = false;
    bgmRequested = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "dsfg_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      await this.audio.load({
        bgm: "assets/audio/deep_space_bgm.mp3",
        bit_flip: "assets/audio/sfx_bit_flip.wav",
        vote_ok: "assets/audio/sfx_vote_ok.wav",
        vote_repair: "assets/audio/sfx_vote_repair.wav",
        scrub: "assets/audio/sfx_scrub.wav",
        safe_mode: "assets/audio/sfx_safe_mode.wav",
        reboot: "assets/audio/sfx_reboot.wav",
        antenna_lock: "assets/audio/sfx_antenna_lock.wav",
        ui_click: "assets/audio/sfx_ui_click.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
      this.loaded = true;
      if (this.bgmRequested) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    unlock() {
      this.audio.unlock();
      if (!this.loaded) {
        void this.preload();
      }
    }
    startBgm() {
      this.bgmRequested = true;
      this.unlock();
      if (this.loaded) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    playBitFlip() {
      if (!this.loaded) return;
      this.audio.playSfx("bit_flip", { volume: 0.72, jitter: 0.08 });
    }
    playVoteOk() {
      if (!this.loaded) return;
      this.audio.playSfx("vote_ok", { volume: 0.22, jitter: 0.04, minGapMs: 320 });
    }
    playVoteRepair() {
      if (!this.loaded) return;
      this.audio.playSfx("vote_repair", { volume: 0.62, jitter: 0.05 });
    }
    playScrub() {
      if (!this.loaded) return;
      this.audio.playSfx("scrub", { volume: 0.65, jitter: 0.05 });
    }
    playSafeMode() {
      if (!this.loaded) return;
      this.audio.playSfx("safe_mode", { volume: 0.78, minGapMs: 400 });
    }
    playReboot() {
      if (!this.loaded) return;
      this.audio.playSfx("reboot", { volume: 0.75 });
    }
    playAntennaLock() {
      if (!this.loaded) return;
      this.audio.playSfx("antenna_lock", { volume: 0.72 });
    }
    playUiClick() {
      if (!this.loaded) return;
      this.audio.playSfx("ui_click", { volume: 0.5, jitter: 0.04 });
    }
    playVictory() {
      if (!this.loaded) return;
      this.audio.playSfx("victory", { volume: 0.8 });
    }
  };

  // src/education.ts
  var CONCEPT_ORDER = [
    "bit_flip",
    "tmr",
    "majority_voter",
    "watchdog",
    "safe_mode"
  ];
  var CONCEPTS = {
    bit_flip: {
      id: "bit_flip",
      shortLabel: "Bit Flip",
      tag: "SPACE RADIATION HAZARD",
      title: "Cosmic-Ray Bit Flip",
      body: "Computers store every instruction as tiny 1s and 0s called bits. Deep in space, high-energy cosmic rays zip right through spacecraft shielding and can knock a memory bit from a 1 into a 0 (or 0 into a 1)!",
      howItWorks: 'In the game: Watch for glowing magenta cosmic rays striking Channels A, B, or C. A flipped channel turns red and sends scrambled data like "1010" instead of "1011". Tap a flipped CPU anytime to manually scrub it clean!',
      realWorld: "Real-World Link: Scientists call this a Single-Event Upset (SEU). Near Pluto, radio signals take over 9 hours round-trip to Earth, so a probe cannot wait for human engineers to fix a flipped bit."
    },
    tmr: {
      id: "tmr",
      shortLabel: "Triple Redundancy",
      tag: "FAULT-TOLERANT DESIGN",
      title: "Triple-Modular Redundancy (TMR)",
      body: "Instead of trusting just one flight computer, deep-space probes run three identical computers (Channels A, B, and C) side by side doing the exact same math at the exact same time.",
      howItWorks: "In the game: All three CPU modules send matching binary packets across the circuit board. If one computer gets hit by a cosmic ray, the other two still hold the true answer.",
      realWorld: "Real-World Link: Aerospace engineers build triple redundancy into rockets, satellites, and deep-space probes so a single radiation strike never ruins a billion-dollar mission."
    },
    majority_voter: {
      id: "majority_voter",
      shortLabel: "Majority Voter",
      tag: "ERROR-CORRECTION GATE",
      title: "Majority Voter & Auto-Scrub",
      body: "A Majority Voter compares the answers from Channels A, B, and C. If two computers agree and one disagrees, the Voter picks the 2-to-1 majority answer and ignores the flipped bit!",
      howItWorks: "In the game: When the Voter Gate is ON, single-bit flips are automatically outvoted and earn bonus points. With Auto-Scrub ON, the Voter also sends a green repair pulse back to heal the flipped CPU.",
      realWorld: 'Real-World Link: Hardware voters check signals millions of times per second. Memory "scrubbing" rewrites the corrected value back into RAM before a second cosmic ray can hit another channel.'
    },
    watchdog: {
      id: "watchdog",
      shortLabel: "Watchdog Timer",
      tag: "AUTONOMOUS GUARDIAN",
      title: "Watchdog Timer",
      body: 'What if two channels flip at the same time and fool the Voter? A Watchdog Timer constantly listens for a healthy "heartbeat" from the flight computer. If the computer freezes or sends corrupted commands, the Watchdog steps in!',
      howItWorks: "In the game: Keep the Watchdog armed! When a critical error slips past the Voter, the Watchdog automatically catches it and triggers a protected Safe-Mode Reboot instead of letting the probe lose control.",
      realWorld: "Real-World Link: Watchdog timers are simple, ultra-reliable hardware countdown clocks used in spacecraft, medical devices, and cars to automatically restart frozen software."
    },
    safe_mode: {
      id: "safe_mode",
      shortLabel: "Safe Mode",
      tag: "AUTONOMOUS RECOVERY",
      title: "Safe Mode & Earth Antenna Lock",
      body: "When a serious fault happens billions of miles from home, the probe enters Safe Mode: it pauses science cameras, rotates its High-Gain Antenna to point straight at Earth, and runs a clean memory reboot.",
      howItWorks: "In the game: During Safe Mode, tap the High-Gain Antenna (or the amber button) to lock onto Earth\u2014or enable the Auto Earth-Lock script so the spacecraft aims itself automatically while rebooting!",
      realWorld: "Real-World Link: Real outer-planet flyby probes have survived sudden Safe-Mode reboots days before closest approach, automatically re-pointing at Earth and returning to peak science right on schedule."
    }
  };
  var TUTORIAL_STEPS = [
    {
      index: 0,
      tag: "TUTORIAL 1 / 5 \u2022 COSMIC-RAY BIT FLIPS",
      body: "A cosmic ray just flipped a bit on Channel B! Look at the red CPU module\u2014click or tap CPU B directly on the board to scrub it clean.",
      conceptToShow: "bit_flip"
    },
    {
      index: 1,
      tag: "TUTORIAL 2 / 5 \u2022 MAJORITY VOTER GATE",
      body: "Now turn ON the Voter Gate (bottom bar or tap the hexagonal Voter module) so Channels A, B, and C can outvote single-bit flips 2-to-1!",
      conceptToShow: "majority_voter",
      highlightToggle: "voterEnabled"
    },
    {
      index: 2,
      tag: "TUTORIAL 3 / 5 \u2022 WATCH TMR IN ACTION",
      body: "Great! A cosmic ray is incoming. Watch the Majority Voter outvote the bad bit automatically and send a green Auto-Scrub pulse back to heal the CPU.",
      conceptToShow: "tmr"
    },
    {
      index: 3,
      tag: "TUTORIAL 4 / 5 \u2022 WATCHDOG & SAFE MODE",
      body: "Turn ON the Watchdog Timer so your probe can survive a critical Dual-Bit Storm when two channels flip at once!",
      conceptToShow: "watchdog",
      highlightToggle: "watchdogEnabled"
    },
    {
      index: 4,
      tag: "TUTORIAL 5 / 5 \u2022 SAFE-MODE RECOVERY",
      body: "Dual-Bit Storm! Safe Mode activated. Point the High-Gain Antenna at Earth (tap the Antenna or amber button) to finish the Clean Reboot!",
      conceptToShow: "safe_mode"
    }
  ];

  // src/scenes/AvionicsScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var NOMINAL_WORDS = ["1011", "0110", "1101", "1001", "0101", "1110"];
  var CHANNELS = ["A", "B", "C"];
  function flipOneBit(word) {
    const chars = word.split("");
    const idx = chars.length - 1;
    chars[idx] = chars[idx] === "1" ? "0" : "1";
    return chars.join("");
  }
  var AvionicsScene = class extends import_phaser.default.Scene {
    soundCtrl;
    hooks;
    screen = "title";
    mode = "tutorial";
    simPaused = false;
    tutorialStep = 0;
    tutorialFinished = false;
    config = {
      voterEnabled: true,
      autoScrubEnabled: true,
      watchdogEnabled: true,
      autoEarthLockEnabled: false
    };
    stats = {
      score: 0,
      science: 0,
      integrity: 100,
      bitFlipsOutvoted: 0,
      manualScrubs: 0,
      cleanReboots: 0,
      phase: 1,
      victory: false
    };
    safeMode = {
      active: false,
      antennaLocked: false,
      antennaAngle: -0.9,
      targetAngle: -0.35,
      rebootProgress: 0,
      reason: "CRITICAL FAULT"
    };
    channels = {
      A: { id: "A", corrupted: false, bits: "1011", scrubTimer: 0, hitFlash: 0 },
      B: { id: "B", corrupted: false, bits: "1011", scrubTimer: 0, hitFlash: 0 },
      C: { id: "C", corrupted: false, bits: "1011", scrubTimer: 0, hitFlash: 0 }
    };
    lastTelemetry = {
      bitsA: "1011",
      bitsB: "1011",
      bitsC: "1011",
      corruptedA: false,
      corruptedB: false,
      corruptedC: false,
      voteOutput: "1011",
      voteStatus: "clean",
      voteDetail: "3/3 CLEAN"
    };
    // Visual objects
    bgImage;
    traceGfx;
    fxGfx;
    cpuSprites;
    cpuLabels;
    cpuBitLabels;
    voterSprite;
    voterLabel;
    watchdogSprite;
    watchdogLabel;
    scienceSprite;
    scienceLabel;
    antennaSprite;
    antennaLabel;
    earthLabel;
    layout;
    packets = [];
    cosmicRays = [];
    floatingLabels = [];
    ripples = [];
    nextPacketId = 1;
    wordIndex = 0;
    emitTimer = 0;
    radiationTimer = 2.4;
    elapsedTime = 0;
    tutorialStepTimer = 0;
    tutorialRaySent = false;
    voterFlash = 0;
    watchdogPulse = 0;
    scienceFlash = 0;
    safeModeAutoTimer = 0;
    rebootSweep = -1;
    resizeBound;
    constructor() {
      super({ key: "AvionicsScene" });
    }
    bindExternal(soundCtrl, hooks) {
      this.soundCtrl = soundCtrl;
      this.hooks = hooks;
    }
    preload() {
      this.load.image("bg_pcb", "assets/backgrounds/avionics_pcb.png");
      this.load.image("cpu_module", "assets/sprites/cpu_module.png");
      this.load.image("voter_gate", "assets/sprites/voter_gate.png");
      this.load.image("watchdog_module", "assets/sprites/watchdog_module.png");
      this.load.image("antenna_module", "assets/sprites/antenna_module.png");
      this.load.image("science_payload", "assets/sprites/science_payload.png");
      this.load.image("cosmic_ray", "assets/sprites/cosmic_ray.png");
    }
    create() {
      this.packets = [];
      this.cosmicRays = [];
      this.floatingLabels = [];
      this.ripples = [];
      this.bgImage = this.add.image(0, 0, "bg_pcb").setOrigin(0.5, 0.5).setDepth(0);
      this.traceGfx = this.add.graphics().setDepth(2);
      this.fxGfx = this.add.graphics().setDepth(15);
      const fontStyle = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e2e8f0",
        stroke: "#060c18",
        strokeThickness: 4
      };
      const bitStyle = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#7dd3fc",
        backgroundColor: "#091528",
        padding: { x: 6, y: 2 }
      };
      this.cpuSprites = {};
      this.cpuLabels = {};
      this.cpuBitLabels = {};
      for (const ch of CHANNELS) {
        const sp = this.add.image(0, 0, "cpu_module").setDepth(6).setInteractive({ useHandCursor: true });
        sp.on("pointerdown", () => this.handleCpuClick(ch));
        this.cpuSprites[ch] = sp;
        this.cpuLabels[ch] = this.add.text(0, 0, `CPU ${ch}`, fontStyle).setOrigin(0.5).setDepth(10);
        this.cpuBitLabels[ch] = this.add.text(0, 0, "1011", bitStyle).setOrigin(0.5).setDepth(11);
      }
      this.voterSprite = this.add.image(0, 0, "voter_gate").setDepth(7).setInteractive({ useHandCursor: true });
      this.voterSprite.on("pointerdown", () => {
        if (this.screen !== "playing" || this.simPaused) return;
        this.soundCtrl?.playUiClick();
        this.toggleConfig("voterEnabled");
      });
      this.voterLabel = this.add.text(0, 0, "TMR VOTER", fontStyle).setOrigin(0.5).setDepth(10);
      this.watchdogSprite = this.add.image(0, 0, "watchdog_module").setDepth(7).setInteractive({ useHandCursor: true });
      this.watchdogSprite.on("pointerdown", () => {
        if (this.screen !== "playing" || this.simPaused) return;
        this.soundCtrl?.playUiClick();
        this.toggleConfig("watchdogEnabled");
      });
      this.watchdogLabel = this.add.text(0, 0, "WATCHDOG", fontStyle).setOrigin(0.5).setDepth(10);
      this.scienceSprite = this.add.image(0, 0, "science_payload").setDepth(7);
      this.scienceLabel = this.add.text(0, 0, "SCIENCE PAYLOAD", fontStyle).setOrigin(0.5).setDepth(10);
      this.antennaSprite = this.add.image(0, 0, "antenna_module").setDepth(7).setInteractive({ useHandCursor: true });
      this.antennaSprite.on("pointerdown", () => {
        if (this.screen !== "playing" || this.simPaused) return;
        if (this.safeMode.active) {
          this.lockEarthAntenna();
        } else {
          this.soundCtrl?.playUiClick();
          this.toggleConfig("autoEarthLockEnabled");
        }
      });
      this.antennaLabel = this.add.text(0, 0, "EARTH ANTENNA", fontStyle).setOrigin(0.5).setDepth(10);
      this.earthLabel = this.add.text(0, 0, "EARTH\n(9H+)", {
        ...fontStyle,
        fontSize: "11px",
        color: "#7dd3fc",
        align: "center"
      }).setOrigin(0.5).setDepth(10);
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeBound = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeBound);
      this.events.once("shutdown", () => {
        if (this.resizeBound) {
          this.scale.off("resize", this.resizeBound);
        }
      });
      this.hooks?.onStateChanged();
    }
    applyLayout(width, height) {
      const compact = width < 720 || height < 500;
      const topSafe = compact ? 94 : 118;
      const bottomSafe = compact ? 116 : 96;
      const availH = Math.max(180, height - topSafe - bottomSafe);
      const centerY = topSafe + availH * 0.5;
      const spreadY = Math.min(availH * 0.36, compact ? 86 : 142);
      const padX = Math.max(46, width * 0.08);
      const usableW = Math.max(260, width - padX * 2);
      const cpuX = padX + usableW * 0.1;
      const voterX = padX + usableW * 0.38;
      const watchdogX = padX + usableW * 0.64;
      const rightX = padX + usableW * 0.87;
      const unitScale = import_phaser.default.Math.Clamp(
        Math.min(usableW / 860, availH / 420) * 0.4,
        0.18,
        0.42
      );
      this.layout = {
        width,
        height,
        compact,
        cpuX,
        voterX,
        watchdogX,
        rightX,
        yA: centerY - spreadY,
        yB: centerY,
        yC: centerY + spreadY,
        scienceY: centerY - spreadY * 0.56,
        antennaY: centerY + spreadY * 0.6,
        earthX: Math.min(width - 28, rightX + Math.max(54, usableW * 0.11)),
        earthY: centerY + spreadY * 0.35,
        unitScale
      };
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const ys = {
        A: this.layout.yA,
        B: this.layout.yB,
        C: this.layout.yC
      };
      const labelOffset = Math.max(28, 128 * unitScale + 10);
      const cpuTopOffset = Math.max(24, 92 * unitScale + 12);
      const cpuBotOffset = Math.max(24, 92 * unitScale + 14);
      for (const ch of CHANNELS) {
        this.cpuSprites[ch].setPosition(cpuX, ys[ch]).setScale(unitScale);
        this.cpuLabels[ch].setPosition(cpuX, ys[ch] - cpuTopOffset);
        this.cpuBitLabels[ch].setPosition(cpuX, ys[ch] + cpuBotOffset);
      }
      this.voterSprite.setPosition(voterX, centerY).setScale(unitScale * 1.18);
      this.voterLabel.setPosition(voterX, centerY + labelOffset * 1.12);
      this.watchdogSprite.setPosition(watchdogX, centerY).setScale(unitScale * 1.05);
      this.watchdogLabel.setPosition(watchdogX, centerY + labelOffset * 1.06);
      this.scienceSprite.setPosition(rightX, this.layout.scienceY).setScale(unitScale * 1.02);
      this.scienceLabel.setPosition(rightX, this.layout.scienceY - labelOffset * 0.88);
      this.antennaSprite.setPosition(rightX, this.layout.antennaY).setScale(unitScale * 0.98);
      this.antennaLabel.setPosition(rightX, this.layout.antennaY + labelOffset * 1.04);
      this.earthLabel.setPosition(this.layout.earthX, this.layout.earthY - 34);
      this.safeMode.targetAngle = import_phaser.default.Math.Angle.Between(
        rightX,
        this.layout.antennaY,
        this.layout.earthX,
        this.layout.earthY
      );
    }
    startMode(mode) {
      this.mode = mode;
      this.screen = "playing";
      this.simPaused = false;
      this.tutorialStep = 0;
      this.tutorialFinished = false;
      this.tutorialStepTimer = 0;
      this.tutorialRaySent = false;
      this.clearDynamicVisuals();
      this.resetChannels();
      this.stats = {
        score: 0,
        science: 0,
        integrity: 100,
        bitFlipsOutvoted: 0,
        manualScrubs: 0,
        cleanReboots: 0,
        phase: 1,
        victory: false
      };
      this.safeMode = {
        active: false,
        antennaLocked: false,
        antennaAngle: -0.9,
        targetAngle: this.safeMode.targetAngle,
        rebootProgress: 0,
        reason: "CRITICAL FAULT"
      };
      this.emitTimer = 0.25;
      this.radiationTimer = 2.6;
      this.rebootSweep = -1;
      if (mode === "tutorial") {
        this.config = {
          voterEnabled: false,
          autoScrubEnabled: true,
          watchdogEnabled: false,
          autoEarthLockEnabled: false
        };
        this.spawnCosmicRay("B", true);
        this.hooks?.onTriggerConcept("bit_flip");
      } else if (mode === "mission") {
        this.config = {
          voterEnabled: true,
          autoScrubEnabled: true,
          watchdogEnabled: true,
          autoEarthLockEnabled: false
        };
        this.radiationTimer = 2.2;
      } else {
        this.config = {
          voterEnabled: true,
          autoScrubEnabled: true,
          watchdogEnabled: true,
          autoEarthLockEnabled: false
        };
      }
      this.refreshTelemetry();
      this.hooks?.onStateChanged();
    }
    returnToTitle() {
      this.screen = "title";
      this.simPaused = false;
      this.clearDynamicVisuals();
      this.resetChannels();
      this.safeMode.active = false;
      this.config = {
        voterEnabled: true,
        autoScrubEnabled: true,
        watchdogEnabled: true,
        autoEarthLockEnabled: true
      };
      this.hooks?.onStateChanged();
    }
    clearDynamicVisuals() {
      for (const r of this.cosmicRays) {
        r.sprite.destroy();
      }
      this.cosmicRays = [];
      for (const fl of this.floatingLabels) {
        fl.text.destroy();
      }
      this.floatingLabels = [];
      this.packets = [];
      this.ripples = [];
    }
    resetChannels() {
      const word = NOMINAL_WORDS[this.wordIndex];
      for (const ch of CHANNELS) {
        this.channels[ch] = {
          id: ch,
          corrupted: false,
          bits: word,
          scrubTimer: 0,
          hitFlash: 0
        };
      }
    }
    toggleConfig(key) {
      this.config[key] = !this.config[key];
      this.addRipple(
        key === "watchdogEnabled" ? this.layout.watchdogX : this.layout.voterX,
        this.layout.yB,
        this.config[key] ? 3462041 : 9741240,
        58
      );
      if (this.mode === "tutorial" && !this.tutorialFinished) {
        if (this.tutorialStep === 1 && key === "voterEnabled" && this.config.voterEnabled) {
          this.advanceTutorialStep(2);
        } else if (this.tutorialStep === 3 && key === "watchdogEnabled" && this.config.watchdogEnabled) {
          this.advanceTutorialStep(4);
        }
      }
      this.refreshTelemetry();
      this.hooks?.onStateChanged();
    }
    handleCpuClick(ch) {
      if (this.screen !== "playing" || this.simPaused) return;
      if (this.safeMode.active) return;
      const state = this.channels[ch];
      if (state.corrupted) {
        this.scrubChannel(ch, true);
      } else if (this.mode === "sandbox") {
        this.spawnCosmicRay(ch, false);
      } else {
        this.soundCtrl?.playUiClick();
        this.spawnFloatingText(this.layout.cpuX, this.getChannelY(ch) - 12, "CHANNEL NOMINAL", "#7dd3fc");
      }
    }
    scrubChannel(ch, manual) {
      const state = this.channels[ch];
      if (!state.corrupted) return;
      state.corrupted = false;
      state.bits = NOMINAL_WORDS[this.wordIndex];
      state.scrubTimer = 0.7;
      const y = this.getChannelY(ch);
      this.addRipple(this.layout.cpuX, y, 3462041, 54);
      this.spawnFloatingText(
        this.layout.cpuX,
        y - 16,
        manual ? "SCRUBBED! +50" : "AUTO-REPAIRED",
        "#6ee7b7"
      );
      if (manual) {
        this.soundCtrl?.playScrub();
        this.stats.manualScrubs += 1;
        this.stats.score += 50;
        if (this.mode === "tutorial" && this.tutorialStep === 0) {
          this.advanceTutorialStep(1);
        }
      }
      this.refreshTelemetry();
      this.hooks?.onStateChanged();
    }
    injectBitFlip(ch) {
      if (this.screen !== "playing" || this.safeMode.active) return;
      this.spawnCosmicRay(ch, false);
    }
    injectDualStorm() {
      if (this.screen !== "playing" || this.safeMode.active) return;
      this.spawnCosmicRay("A", false);
      this.spawnCosmicRay("C", false);
    }
    triggerSafeMode(reason) {
      if (this.safeMode.active) return;
      this.safeMode.active = true;
      this.safeMode.antennaLocked = false;
      this.safeMode.antennaAngle = this.safeMode.targetAngle - 1.35;
      this.safeMode.rebootProgress = 0;
      this.safeMode.reason = reason;
      this.safeModeAutoTimer = 0;
      this.packets = [];
      this.soundCtrl?.playSafeMode();
      this.cameras.main.shake(220, 8e-3);
      this.spawnFloatingText(this.layout.watchdogX, this.layout.yB - 36, "SAFE MODE TRIGGERED!", "#fde68a");
      if (this.mode !== "sandbox") {
        this.hooks?.onTriggerConcept("safe_mode");
      }
      this.hooks?.onStateChanged();
    }
    lockEarthAntenna() {
      if (!this.safeMode.active || this.safeMode.antennaLocked) return;
      this.safeMode.antennaLocked = true;
      this.safeMode.antennaAngle = this.safeMode.targetAngle;
      this.soundCtrl?.playAntennaLock();
      this.addRipple(this.layout.rightX, this.layout.antennaY, 3718648, 72);
      this.spawnFloatingText(this.layout.rightX, this.layout.antennaY - 24, "EARTH LOCKED!", "#7dd3fc");
      this.hooks?.onStateChanged();
    }
    advanceTutorialStep(nextStep) {
      this.tutorialStep = nextStep;
      this.tutorialStepTimer = 0;
      this.tutorialRaySent = false;
      const def = TUTORIAL_STEPS[nextStep];
      if (def?.conceptToShow) {
        this.hooks?.onTriggerConcept(def.conceptToShow);
      }
      if (nextStep === 2) {
        this.spawnCosmicRay("A", true);
      } else if (nextStep === 4) {
        this.spawnCosmicRay("A", true);
        this.spawnCosmicRay("C", true);
      }
      this.hooks?.onStateChanged();
    }
    spawnCosmicRay(ch, immediateImpact) {
      const targetX = this.layout.cpuX;
      const targetY = this.getChannelY(ch);
      const startX = Math.max(10, targetX - 180);
      const startY = Math.max(10, targetY - 120);
      const sprite = this.add.image(startX, startY, "cosmic_ray").setDepth(14).setScale(this.layout.unitScale * 0.95);
      sprite.setRotation(import_phaser.default.Math.Angle.Between(startX, startY, targetX, targetY));
      this.cosmicRays.push({
        channel: ch,
        startX,
        startY,
        targetX,
        targetY,
        progress: immediateImpact ? 0.55 : 0,
        duration: 0.45,
        sprite
      });
    }
    applyBitFlipImpact(ch) {
      const state = this.channels[ch];
      const baseWord = NOMINAL_WORDS[this.wordIndex];
      state.corrupted = true;
      state.bits = flipOneBit(baseWord);
      state.hitFlash = 0.85;
      const y = this.getChannelY(ch);
      this.soundCtrl?.playBitFlip();
      this.addRipple(this.layout.cpuX, y, 16007006, 60);
      this.spawnFloatingText(this.layout.cpuX, y - 16, "BIT FLIP!", "#fda4af");
      this.cameras.main.shake(120, 4e-3);
      this.refreshTelemetry();
      this.hooks?.onStateChanged();
    }
    getChannelY(ch) {
      if (ch === "A") return this.layout.yA;
      if (ch === "B") return this.layout.yB;
      return this.layout.yC;
    }
    spawnFloatingText(x, y, msg, color) {
      const text = this.add.text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#040914",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(18);
      this.floatingLabels.push({ text, vy: -34, life: 0, maxLife: 1.15 });
    }
    addRipple(x, y, color, maxRadius) {
      this.ripples.push({ x, y, radius: 10, maxRadius, color, alpha: 0.9 });
    }
    refreshTelemetry() {
      const a = this.channels.A;
      const b = this.channels.B;
      const c = this.channels.C;
      const corruptedCount = (a.corrupted ? 1 : 0) + (b.corrupted ? 1 : 0) + (c.corrupted ? 1 : 0);
      const nominal = NOMINAL_WORDS[this.wordIndex];
      let voteOutput = nominal;
      let voteStatus = "clean";
      let voteDetail = "3/3 CLEAN";
      if (!this.config.voterEnabled) {
        if (corruptedCount > 0) {
          voteOutput = flipOneBit(nominal);
          voteStatus = "bypassed";
          voteDetail = "VOTER OFF \u2022 ERROR!";
        } else {
          voteDetail = "VOTER BYPASSED";
        }
      } else if (corruptedCount === 0) {
        voteStatus = "clean";
        voteDetail = "3/3 CLEAN";
      } else if (corruptedCount === 1) {
        voteStatus = "masked";
        voteDetail = "2/3 OUTVOTED!";
      } else {
        voteOutput = flipOneBit(nominal);
        voteStatus = "critical";
        voteDetail = `${corruptedCount}/3 CRITICAL!`;
      }
      this.lastTelemetry = {
        bitsA: a.bits,
        bitsB: b.bits,
        bitsC: c.bits,
        corruptedA: a.corrupted,
        corruptedB: b.corrupted,
        corruptedC: c.corrupted,
        voteOutput,
        voteStatus,
        voteDetail
      };
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.simStep(dt);
    }
    simStep(dt) {
      if (this.simPaused) {
        this.renderBoard();
        return;
      }
      this.elapsedTime += dt;
      this.voterFlash = Math.max(0, this.voterFlash - dt * 2.2);
      this.scienceFlash = Math.max(0, this.scienceFlash - dt * 2.2);
      this.watchdogPulse = (this.watchdogPulse + dt * 1.4) % 1;
      if (this.rebootSweep >= 0) {
        this.rebootSweep += dt * 1.4;
        if (this.rebootSweep > 1.2) this.rebootSweep = -1;
      }
      for (const ch of CHANNELS) {
        this.channels[ch].hitFlash = Math.max(0, this.channels[ch].hitFlash - dt * 2);
        this.channels[ch].scrubTimer = Math.max(0, this.channels[ch].scrubTimer - dt);
      }
      this.updateCosmicRays(dt);
      this.updateRipplesAndLabels(dt);
      if (this.screen === "title") {
        this.emitTimer -= dt;
        if (this.emitTimer <= 0) {
          this.emitTimer = 1.4;
          this.emitChannelBatch();
        }
        this.radiationTimer -= dt;
        if (this.radiationTimer <= 0) {
          this.radiationTimer = 5.2;
          const ch = CHANNELS[Math.floor(this.elapsedTime) % 3];
          this.spawnCosmicRay(ch, false);
        }
        this.updatePackets(dt);
        this.renderBoard();
        return;
      }
      if (this.screen === "gameover") {
        this.renderBoard();
        return;
      }
      if (this.safeMode.active) {
        this.updateSafeMode(dt);
        this.renderBoard();
        return;
      }
      this.emitTimer -= dt;
      if (this.emitTimer <= 0) {
        this.emitTimer = this.mode === "mission" ? 1.15 : 1.3;
        this.emitChannelBatch();
      }
      this.updatePackets(dt);
      if (this.mode === "mission") {
        this.updateMissionRadiation(dt);
      } else if (this.mode === "tutorial" && !this.tutorialFinished) {
        this.tutorialStepTimer += dt;
        if (this.tutorialStep === 2 && !this.tutorialRaySent && this.tutorialStepTimer > 2.2) {
          this.tutorialRaySent = true;
          this.advanceTutorialStep(3);
        }
      }
      this.renderBoard();
    }
    updateSafeMode(dt) {
      if (!this.safeMode.antennaLocked) {
        this.safeMode.antennaAngle = this.safeMode.targetAngle - 0.95 + Math.sin(this.elapsedTime * 2.8) * 0.35;
        if (this.config.autoEarthLockEnabled) {
          this.safeModeAutoTimer += dt;
          if (this.safeModeAutoTimer >= 1.25) {
            this.lockEarthAntenna();
          }
        }
      } else {
        this.safeMode.rebootProgress = Math.min(1, this.safeMode.rebootProgress + dt * 0.58);
        if (this.safeMode.rebootProgress >= 1) {
          this.completeCleanReboot();
        }
      }
      this.hooks?.onStateChanged();
    }
    completeCleanReboot() {
      this.safeMode.active = false;
      this.safeMode.rebootProgress = 0;
      this.rebootSweep = 0;
      this.resetChannels();
      this.stats.cleanReboots += 1;
      this.stats.score += 200;
      this.soundCtrl?.playReboot();
      this.spawnFloatingText(this.layout.voterX, this.layout.yB - 28, "CLEAN REBOOT COMPLETE!", "#34d399");
      if (this.mode === "tutorial" && this.tutorialStep === 4) {
        this.tutorialFinished = true;
        this.hooks?.onTutorialCompleted();
      }
      this.refreshTelemetry();
      this.hooks?.onStateChanged();
    }
    updateMissionRadiation(dt) {
      const prevPhase = this.stats.phase;
      if (this.stats.science >= 66) {
        this.stats.phase = 3;
      } else if (this.stats.science >= 33) {
        this.stats.phase = 2;
      } else {
        this.stats.phase = 1;
      }
      if (this.stats.phase !== prevPhase) {
        this.spawnFloatingText(
          this.layout.voterX,
          this.layout.yA - 28,
          this.stats.phase === 2 ? "PHASE 2: SOLAR SQUALL!" : "PHASE 3: PLUTO PEAK SCIENCE!",
          "#fbbf24"
        );
        this.hooks?.onStateChanged();
      }
      this.radiationTimer -= dt;
      if (this.radiationTimer <= 0) {
        const interval = this.stats.phase === 1 ? 3.4 : this.stats.phase === 2 ? 2.5 : 1.95;
        this.radiationTimer = interval;
        const cleanChannels = CHANNELS.filter((c) => !this.channels[c].corrupted);
        const target = cleanChannels.length > 0 ? cleanChannels[Math.floor(Math.random() * cleanChannels.length)] : CHANNELS[Math.floor(Math.random() * 3)];
        this.spawnCosmicRay(target, false);
        const dualChance = this.stats.phase === 1 ? 0 : this.stats.phase === 2 ? 0.24 : 0.36;
        if (Math.random() < dualChance) {
          const others = CHANNELS.filter((c) => c !== target);
          const second = others[Math.floor(Math.random() * others.length)];
          this.spawnCosmicRay(second, false);
        }
      }
    }
    emitChannelBatch() {
      this.wordIndex = (this.wordIndex + 1) % NOMINAL_WORDS.length;
      const baseWord = NOMINAL_WORDS[this.wordIndex];
      for (const ch of CHANNELS) {
        const st = this.channels[ch];
        st.bits = st.corrupted ? flipOneBit(baseWord) : baseWord;
        this.packets.push({
          id: this.nextPacketId++,
          channel: ch,
          corrupted: st.corrupted,
          bits: st.bits,
          progress: 0,
          speed: 0.92,
          segment: "cpu_to_voter",
          resolved: false
        });
      }
      this.refreshTelemetry();
      this.hooks?.onStateChanged();
    }
    updatePackets(dt) {
      const arrivedBatches = /* @__PURE__ */ new Set();
      for (const p of this.packets) {
        p.progress += p.speed * dt;
        if (p.progress >= 1 && !p.resolved) {
          p.resolved = true;
          if (p.segment === "cpu_to_voter" && p.channel === "B") {
            arrivedBatches.add(p.id);
          } else if (p.segment === "voter_to_watchdog") {
            this.handleWatchdogArrival(p);
          } else if (p.segment === "watchdog_to_science") {
            this.handleScienceArrival(p);
          } else if (p.segment === "voter_to_cpu" && p.targetChannel) {
            this.scrubChannel(p.targetChannel, false);
          }
        }
      }
      if (arrivedBatches.size > 0) {
        this.evaluateVoterGate();
      }
      this.packets = this.packets.filter((p) => !p.resolved);
    }
    evaluateVoterGate() {
      const corruptedList = CHANNELS.filter((c) => this.channels[c].corrupted);
      const count = corruptedList.length;
      const nominal = NOMINAL_WORDS[this.wordIndex];
      let outCorrupted = false;
      if (!this.config.voterEnabled) {
        outCorrupted = count > 0;
      } else if (count === 0) {
        outCorrupted = false;
      } else if (count === 1) {
        outCorrupted = false;
        this.voterFlash = 1;
        this.addRipple(this.layout.voterX, this.layout.yB, 3718648, 66);
        if (this.screen === "playing") {
          this.soundCtrl?.playVoteRepair();
          this.stats.bitFlipsOutvoted += 1;
          this.stats.score += 100;
          this.spawnFloatingText(this.layout.voterX, this.layout.yB - 28, "2/3 OUTVOTED! +100", "#38bdf8");
        }
        if (this.config.autoScrubEnabled) {
          this.packets.push({
            id: this.nextPacketId++,
            channel: "SCRUB",
            targetChannel: corruptedList[0],
            corrupted: false,
            bits: nominal,
            progress: 0,
            speed: 1.35,
            segment: "voter_to_cpu",
            resolved: false
          });
        }
      } else {
        outCorrupted = true;
        this.voterFlash = 1;
        this.addRipple(this.layout.voterX, this.layout.yB, 16007006, 70);
        if (this.screen === "playing") {
          this.spawnFloatingText(this.layout.voterX, this.layout.yB - 28, "VOTER OVERWHELMED!", "#fda4af");
        }
      }
      this.packets.push({
        id: this.nextPacketId++,
        channel: "VOTED",
        corrupted: outCorrupted,
        bits: outCorrupted ? flipOneBit(nominal) : nominal,
        progress: 0,
        speed: 1.25,
        segment: "voter_to_watchdog",
        resolved: false
      });
      this.refreshTelemetry();
      this.hooks?.onStateChanged();
    }
    handleWatchdogArrival(p) {
      if (p.corrupted) {
        if (this.screen === "playing" && this.config.watchdogEnabled) {
          this.triggerSafeMode("CRITICAL ERROR CAUGHT BY WATCHDOG");
          return;
        }
        if (this.screen === "playing" && this.mode === "mission") {
          this.applyIntegrityDamage(22);
        } else if (this.screen === "playing" && this.mode === "sandbox") {
          this.spawnFloatingText(
            this.layout.watchdogX,
            this.layout.yB - 24,
            "WATCHDOG OFF \u2022 FAULT PASSED!",
            "#fda4af"
          );
        }
      }
      this.packets.push({
        id: this.nextPacketId++,
        channel: "VOTED",
        corrupted: p.corrupted,
        bits: p.bits,
        progress: 0,
        speed: 1.35,
        segment: "watchdog_to_science",
        resolved: false
      });
    }
    handleScienceArrival(p) {
      if (this.screen !== "playing") return;
      if (!p.corrupted) {
        this.scienceFlash = 0.85;
        this.soundCtrl?.playVoteOk();
        if (this.mode === "mission") {
          this.stats.science = Math.min(100, this.stats.science + 3.4);
          this.stats.score += 25;
          if (this.stats.science >= 100) {
            this.finishMission(true);
            return;
          }
        } else if (this.mode === "sandbox") {
          this.stats.score += 10;
        }
      } else {
        this.addRipple(this.layout.rightX, this.layout.scienceY, 16007006, 58);
        this.spawnFloatingText(
          this.layout.rightX,
          this.layout.scienceY - 22,
          "CORRUPTED DATA!",
          "#fda4af"
        );
      }
      this.hooks?.onStateChanged();
    }
    applyIntegrityDamage(amount) {
      this.stats.integrity = Math.max(0, this.stats.integrity - amount);
      this.cameras.main.shake(200, 0.01);
      this.soundCtrl?.playBitFlip();
      this.spawnFloatingText(
        this.layout.rightX,
        this.layout.scienceY - 26,
        `-${amount}% INTEGRITY!`,
        "#fda4af"
      );
      if (this.stats.integrity <= 0) {
        this.finishMission(false);
      } else {
        this.hooks?.onStateChanged();
      }
    }
    finishMission(victory) {
      this.screen = "gameover";
      this.stats.victory = victory;
      if (victory) {
        this.stats.score += Math.round(this.stats.integrity * 10);
        this.soundCtrl?.playVictory();
      } else {
        this.soundCtrl?.playSafeMode();
      }
      this.hooks?.onGameOver({ ...this.stats });
      this.hooks?.onStateChanged();
    }
    updateCosmicRays(dt) {
      for (const r of this.cosmicRays) {
        r.progress += dt / r.duration;
        const t = Math.min(1, r.progress);
        r.sprite.setPosition(
          import_phaser.default.Math.Linear(r.startX, r.targetX, t),
          import_phaser.default.Math.Linear(r.startY, r.targetY, t)
        );
        if (t >= 1) {
          r.sprite.destroy();
          this.applyBitFlipImpact(r.channel);
        }
      }
      this.cosmicRays = this.cosmicRays.filter((r) => r.progress < 1);
    }
    updateRipplesAndLabels(dt) {
      for (const rp of this.ripples) {
        rp.radius += (rp.maxRadius - rp.radius) * Math.min(1, dt * 8);
        rp.alpha -= dt * 1.6;
      }
      this.ripples = this.ripples.filter((rp) => rp.alpha > 0.02);
      for (const fl of this.floatingLabels) {
        fl.life += dt;
        fl.text.y += fl.vy * dt;
        fl.text.setAlpha(Math.max(0, 1 - fl.life / fl.maxLife));
        if (fl.life >= fl.maxLife) {
          fl.text.destroy();
        }
      }
      this.floatingLabels = this.floatingLabels.filter((fl) => fl.life < fl.maxLife);
    }
    renderBoard() {
      const L = this.layout;
      this.traceGfx.clear();
      this.fxGfx.clear();
      const ys = { A: L.yA, B: L.yB, C: L.yC };
      const midX = (L.cpuX + L.voterX) * 0.54;
      for (const ch of CHANNELS) {
        const st = this.channels[ch];
        const traceColor = st.corrupted ? 16007006 : 3718648;
        const traceAlpha = st.corrupted ? 0.85 : 0.45;
        this.traceGfx.lineStyle(4, traceColor, traceAlpha);
        this.traceGfx.beginPath();
        this.traceGfx.moveTo(L.cpuX, ys[ch]);
        this.traceGfx.lineTo(midX, ys[ch]);
        this.traceGfx.lineTo(L.voterX, L.yB);
        this.traceGfx.strokePath();
      }
      const voterActiveColor = this.config.voterEnabled ? 3718648 : 6583435;
      this.traceGfx.lineStyle(5, voterActiveColor, 0.6);
      this.traceGfx.lineBetween(L.voterX, L.yB, L.watchdogX, L.yB);
      this.traceGfx.lineStyle(4, this.safeMode.active ? 4674921 : 3462041, 0.55);
      this.traceGfx.beginPath();
      this.traceGfx.moveTo(L.watchdogX, L.yB);
      this.traceGfx.lineTo((L.watchdogX + L.rightX) * 0.5, L.yB);
      this.traceGfx.lineTo((L.watchdogX + L.rightX) * 0.5, L.scienceY);
      this.traceGfx.lineTo(L.rightX, L.scienceY);
      this.traceGfx.strokePath();
      this.traceGfx.lineStyle(4, this.safeMode.active ? 16498468 : 6583435, this.safeMode.active ? 0.9 : 0.4);
      this.traceGfx.beginPath();
      this.traceGfx.moveTo(L.watchdogX, L.yB);
      this.traceGfx.lineTo((L.watchdogX + L.rightX) * 0.5, L.yB);
      this.traceGfx.lineTo((L.watchdogX + L.rightX) * 0.5, L.antennaY);
      this.traceGfx.lineTo(L.rightX, L.antennaY);
      this.traceGfx.strokePath();
      this.fxGfx.fillStyle(3718648, 0.95);
      this.fxGfx.fillCircle(L.earthX, L.earthY, 9);
      this.fxGfx.lineStyle(2, 8246268, 0.55 + Math.sin(this.elapsedTime * 4) * 0.25);
      this.fxGfx.strokeCircle(L.earthX, L.earthY, 15 + Math.sin(this.elapsedTime * 3) * 2);
      this.antennaSprite.setRotation(this.safeMode.active ? this.safeMode.antennaAngle : -0.35);
      if (this.safeMode.active) {
        const beamColor = this.safeMode.antennaLocked ? 3462041 : 16498468;
        const beamLen = import_phaser.default.Math.Distance.Between(L.rightX, L.antennaY, L.earthX, L.earthY);
        const bx = L.rightX + Math.cos(this.safeMode.antennaAngle) * beamLen;
        const by = L.antennaY + Math.sin(this.safeMode.antennaAngle) * beamLen;
        this.fxGfx.lineStyle(this.safeMode.antennaLocked ? 5 : 3, beamColor, 0.85);
        this.fxGfx.lineBetween(L.rightX, L.antennaY, bx, by);
      }
      for (const ch of CHANNELS) {
        const st = this.channels[ch];
        const sp = this.cpuSprites[ch];
        if (st.corrupted) {
          const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 10);
          sp.setTint(pulse > 0.5 ? 16478597 : 16007006);
          this.cpuBitLabels[ch].setText(`${st.bits} ERR`).setColor("#fecdd3");
        } else if (st.scrubTimer > 0) {
          sp.setTint(7268279);
          this.cpuBitLabels[ch].setText(`${st.bits} OK`).setColor("#6ee7b7");
        } else {
          sp.clearTint();
          this.cpuBitLabels[ch].setText(st.bits).setColor("#7dd3fc");
        }
      }
      if (!this.config.voterEnabled) {
        this.voterSprite.setTint(6583435);
        this.voterLabel.setText("VOTER (OFF)").setColor("#94a3b8");
      } else if (this.voterFlash > 0.1) {
        this.voterSprite.setTint(8246268);
        this.voterLabel.setText("TMR VOTER").setColor("#7dd3fc");
      } else {
        this.voterSprite.clearTint();
        this.voterLabel.setText("TMR VOTER").setColor("#e2e8f0");
      }
      if (!this.config.watchdogEnabled) {
        this.watchdogSprite.setTint(6583435);
        this.watchdogLabel.setText("WATCHDOG (OFF)").setColor("#94a3b8");
      } else {
        this.watchdogSprite.clearTint();
        this.watchdogLabel.setText("WATCHDOG").setColor(this.safeMode.active ? "#fde68a" : "#e2e8f0");
        const r = 105 * L.unitScale;
        this.fxGfx.lineStyle(3, this.safeMode.active ? 16498468 : 3462041, 0.8);
        this.fxGfx.beginPath();
        this.fxGfx.arc(
          L.watchdogX,
          L.yB,
          r,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * this.watchdogPulse,
          false
        );
        this.fxGfx.strokePath();
      }
      if (this.scienceFlash > 0.1) {
        this.scienceSprite.setTint(7268279);
      } else {
        this.scienceSprite.clearTint();
      }
      for (const p of this.packets) {
        const pos = this.getPacketPosition(p);
        const col = p.channel === "SCRUB" ? 3462041 : p.corrupted ? 16007006 : 3718648;
        this.fxGfx.fillStyle(col, 0.28);
        this.fxGfx.fillCircle(pos.x, pos.y, 12);
        this.fxGfx.fillStyle(col, 1);
        this.fxGfx.fillCircle(pos.x, pos.y, 6);
        this.fxGfx.fillStyle(16777215, 0.9);
        this.fxGfx.fillCircle(pos.x, pos.y, 2.5);
      }
      for (const rp of this.ripples) {
        this.fxGfx.lineStyle(3, rp.color, rp.alpha);
        this.fxGfx.strokeCircle(rp.x, rp.y, rp.radius);
      }
      if (this.rebootSweep >= 0 && this.rebootSweep <= 1) {
        const sx = import_phaser.default.Math.Linear(L.cpuX - 60, L.rightX + 60, this.rebootSweep);
        this.fxGfx.lineStyle(6, 3462041, 0.65 * (1 - this.rebootSweep));
        this.fxGfx.lineBetween(sx, L.yA - 60, sx, L.yC + 60);
      }
      if (this.safeMode.active) {
        const pulse = 0.25 + 0.25 * Math.sin(this.elapsedTime * 6);
        this.fxGfx.lineStyle(6, 16498468, pulse);
        this.fxGfx.strokeRect(4, 4, L.width - 8, L.height - 8);
      }
    }
    getPacketPosition(p) {
      const L = this.layout;
      const t = import_phaser.default.Math.Clamp(p.progress, 0, 1);
      if (p.segment === "cpu_to_voter" && p.channel !== "VOTED" && p.channel !== "SCRUB") {
        const startY = this.getChannelY(p.channel);
        const midX2 = (L.cpuX + L.voterX) * 0.54;
        if (t < 0.55) {
          const lt2 = t / 0.55;
          return { x: import_phaser.default.Math.Linear(L.cpuX, midX2, lt2), y: startY };
        }
        const lt = (t - 0.55) / 0.45;
        return {
          x: import_phaser.default.Math.Linear(midX2, L.voterX, lt),
          y: import_phaser.default.Math.Linear(startY, L.yB, lt)
        };
      }
      if (p.segment === "voter_to_cpu" && p.targetChannel) {
        const endY = this.getChannelY(p.targetChannel);
        const midX2 = (L.cpuX + L.voterX) * 0.54;
        if (t < 0.45) {
          const lt2 = t / 0.45;
          return {
            x: import_phaser.default.Math.Linear(L.voterX, midX2, lt2),
            y: import_phaser.default.Math.Linear(L.yB, endY, lt2)
          };
        }
        const lt = (t - 0.45) / 0.55;
        return { x: import_phaser.default.Math.Linear(midX2, L.cpuX, lt), y: endY };
      }
      if (p.segment === "voter_to_watchdog") {
        return { x: import_phaser.default.Math.Linear(L.voterX, L.watchdogX, t), y: L.yB };
      }
      const midX = (L.watchdogX + L.rightX) * 0.5;
      if (t < 0.35) {
        return { x: import_phaser.default.Math.Linear(L.watchdogX, midX, t / 0.35), y: L.yB };
      }
      if (t < 0.65) {
        return { x: midX, y: import_phaser.default.Math.Linear(L.yB, L.scienceY, (t - 0.35) / 0.3) };
      }
      return { x: import_phaser.default.Math.Linear(midX, L.rightX, (t - 0.65) / 0.35), y: L.scienceY };
    }
  };

  // src/storage.ts
  var SAVE_KEY = "dsfg_profile_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestScience: 0,
    tutorialCompleted: false,
    seenConcepts: []
  };
  async function loadProfile() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    const validConcepts = Array.isArray(raw?.seenConcepts) ? raw.seenConcepts.filter((c) => CONCEPT_ORDER.includes(c)) : [];
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Math.floor(raw.highScore)) : 0,
      bestScience: Number.isFinite(raw?.bestScience) ? Math.max(0, Math.min(100, Math.floor(raw.bestScience))) : 0,
      tutorialCompleted: Boolean(raw?.tutorialCompleted),
      seenConcepts: validConcepts
    };
  }
  async function saveProfile(data) {
    await saveState(SAVE_KEY, data);
  }
  function attachAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12e3 });
  }

  // src/ui/HudController.ts
  var HudController = class {
    cb;
    topHud = document.getElementById("top-hud");
    bottomDock = document.getElementById("bottom-dock");
    sandboxRow = document.getElementById("sandbox-row");
    titleOverlay = document.getElementById("title-overlay");
    conceptOverlay = document.getElementById("concept-overlay");
    endOverlay = document.getElementById("end-overlay");
    tutorialBanner = document.getElementById("tutorial-banner");
    safemodeBanner = document.getElementById("safemode-banner");
    modePill = document.getElementById("hud-mode-pill");
    scienceWrap = document.getElementById("science-meter-wrap");
    scienceVal = document.getElementById("hud-science-val");
    scienceBar = document.getElementById("hud-science-bar");
    integrityWrap = document.getElementById("integrity-meter-wrap");
    integrityVal = document.getElementById("hud-integrity-val");
    integrityBar = document.getElementById("hud-integrity-bar");
    scoreVal = document.getElementById("hud-score-val");
    btnSwitchMode = document.getElementById("btn-switch-mode");
    btnMute = document.getElementById("btn-mute");
    telemA = document.getElementById("telem-a");
    telemB = document.getElementById("telem-b");
    telemC = document.getElementById("telem-c");
    telemVote = document.getElementById("telem-vote");
    togVoter = document.getElementById("tog-voter");
    togScrub = document.getElementById("tog-scrub");
    togWatchdog = document.getElementById("tog-watchdog");
    togSafeScript = document.getElementById("tog-safe-script");
    tutStepTag = document.getElementById("tut-step-tag");
    tutBody = document.getElementById("tut-body");
    btnTutAction = document.getElementById("btn-tut-action");
    smTitle = document.getElementById("sm-title");
    smDesc = document.getElementById("sm-desc");
    smProgressBar = document.getElementById("sm-progress-bar");
    btnEarthLock = document.getElementById("btn-earth-lock");
    glossaryTabs = document.getElementById("glossary-tabs");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptHow = document.getElementById("concept-how");
    conceptReal = document.getElementById("concept-real");
    titleHighScore = document.getElementById("title-high-score");
    titleControlHint = document.getElementById("title-control-hint");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endDesc = document.getElementById("end-desc");
    endScience = document.getElementById("end-science");
    endOutvoted = document.getElementById("end-outvoted");
    endReboots = document.getElementById("end-reboots");
    endScore = document.getElementById("end-score");
    currentMode = "tutorial";
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindEvents();
      this.updatePointerHint();
    }
    updatePointerHint() {
      const coarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      this.titleControlHint.textContent = coarse ? "Tap hardware modules to scrub bits & configure circuits" : "Click or tap hardware modules to repair & configure circuits";
    }
    bindEvents() {
      document.getElementById("btn-start-tutorial").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onStartMode("tutorial");
      });
      document.getElementById("btn-start-mission").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onStartMode("mission");
      });
      document.getElementById("btn-start-sandbox").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onStartMode("sandbox");
      });
      this.btnSwitchMode.addEventListener("click", () => {
        this.cb.onPlayClick();
        const next = this.currentMode === "sandbox" ? "mission" : "sandbox";
        this.cb.onStartMode(next);
      });
      document.getElementById("btn-concepts").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onOpenConcepts();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMutedState(muted);
      });
      this.togVoter.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onToggleConfig("voterEnabled");
      });
      this.togScrub.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onToggleConfig("autoScrubEnabled");
      });
      this.togWatchdog.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onToggleConfig("watchdogEnabled");
      });
      this.togSafeScript.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onToggleConfig("autoEarthLockEnabled");
      });
      document.getElementById("btn-flip-a").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onInjectFlip("A");
      });
      document.getElementById("btn-flip-b").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onInjectFlip("B");
      });
      document.getElementById("btn-flip-c").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onInjectFlip("C");
      });
      document.getElementById("btn-flip-dual").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onInjectDualStorm();
      });
      document.getElementById("btn-force-safe").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onForceSafeMode();
      });
      this.btnEarthLock.addEventListener("click", () => {
        this.cb.onEarthLockClick();
      });
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onSkipTutorial();
      });
      this.btnTutAction.addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onTutorialAction();
      });
      document.getElementById("btn-concept-close").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.hideConceptModal();
        this.cb.onConceptClosed();
      });
      document.getElementById("btn-end-retry").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onStartMode("mission");
      });
      document.getElementById("btn-end-sandbox").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onStartMode("sandbox");
      });
      document.getElementById("btn-end-title").addEventListener("click", () => {
        this.cb.onPlayClick();
        this.cb.onReturnTitle();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (!this.titleOverlay.classList.contains("hidden")) {
            e.preventDefault();
            this.cb.onPlayClick();
            this.cb.onStartMode("tutorial");
          } else if (!this.conceptOverlay.classList.contains("hidden")) {
            e.preventDefault();
            this.cb.onPlayClick();
            this.hideConceptModal();
            this.cb.onConceptClosed();
          }
        }
      });
    }
    setMutedState(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    setHighScore(highScore) {
      this.titleHighScore.textContent = String(highScore);
    }
    setScreen(screen, mode) {
      this.currentMode = mode;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.endOverlay.classList.toggle("hidden", screen !== "gameover");
      const inGame = screen === "playing";
      this.topHud.classList.toggle("hidden", !inGame);
      this.bottomDock.classList.toggle("hidden", !inGame);
      if (inGame) {
        this.sandboxRow.classList.toggle("hidden", mode !== "sandbox");
        this.scienceWrap.classList.toggle("hidden", mode === "sandbox");
        this.integrityWrap.classList.toggle("hidden", mode === "sandbox");
        this.btnSwitchMode.textContent = mode === "sandbox" ? "Flyby Mission" : "Sandbox Lab";
        this.updateModePill(mode, false, 1);
      } else {
        this.tutorialBanner.classList.add("hidden");
        this.safemodeBanner.classList.add("hidden");
      }
    }
    updateModePill(mode, safeMode, phase) {
      this.modePill.classList.remove("sandbox", "safemode");
      if (safeMode) {
        this.modePill.classList.add("safemode");
        this.modePill.textContent = "SAFE MODE \u2022 REBOOTING";
        return;
      }
      if (mode === "sandbox") {
        this.modePill.classList.add("sandbox");
        this.modePill.textContent = "SANDBOX LAB";
      } else if (mode === "tutorial") {
        this.modePill.textContent = "INTERACTIVE TUTORIAL";
      } else {
        const names = ["PHASE 1: APPROACH", "PHASE 2: SOLAR SQUALL", "PHASE 3: PLUTO PEAK"];
        this.modePill.textContent = names[Math.min(2, Math.max(0, phase - 1))];
      }
    }
    updateStats(stats) {
      const sci = Math.round(Math.max(0, Math.min(100, stats.science)));
      const integ = Math.round(Math.max(0, Math.min(100, stats.integrity)));
      this.scienceVal.textContent = `${sci}%`;
      this.scienceBar.style.width = `${sci}%`;
      this.integrityVal.textContent = `${integ}%`;
      this.integrityBar.style.width = `${integ}%`;
      this.integrityBar.classList.toggle("warn", integ <= 60 && integ > 30);
      this.integrityBar.classList.toggle("crit", integ <= 30);
      this.scoreVal.textContent = String(Math.floor(stats.score));
    }
    updateConfig(config, highlightKey) {
      this.setToggleVisual(this.togVoter, config.voterEnabled, highlightKey === "voterEnabled");
      this.setToggleVisual(this.togScrub, config.autoScrubEnabled, highlightKey === "autoScrubEnabled");
      this.setToggleVisual(this.togWatchdog, config.watchdogEnabled, highlightKey === "watchdogEnabled");
      this.setToggleVisual(
        this.togSafeScript,
        config.autoEarthLockEnabled,
        highlightKey === "autoEarthLockEnabled"
      );
    }
    setToggleVisual(el, on, highlight) {
      el.classList.toggle("on", on);
      el.classList.toggle("highlight-pulse", highlight);
    }
    updateTelemetry(t) {
      this.telemA.textContent = `A: ${t.bitsA}`;
      this.telemA.classList.toggle("err", t.corruptedA);
      this.telemB.textContent = `B: ${t.bitsB}`;
      this.telemB.classList.toggle("err", t.corruptedB);
      this.telemC.textContent = `C: ${t.bitsC}`;
      this.telemC.classList.toggle("err", t.corruptedC);
      this.telemVote.textContent = `VOTE: ${t.voteOutput} (${t.voteDetail})`;
      this.telemVote.classList.remove("warn", "crit");
      if (t.voteStatus === "masked") {
        this.telemVote.classList.add("warn");
      } else if (t.voteStatus === "critical" || t.voteStatus === "bypassed") {
        this.telemVote.classList.add("crit");
      }
    }
    updateTutorial(active, stepIndex, completedBanner) {
      if (!active) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      this.tutorialBanner.classList.remove("hidden");
      if (completedBanner) {
        this.tutStepTag.textContent = "TUTORIAL COMPLETE!";
        this.tutBody.textContent = "Awesome work, Flight Architect! You mastered Bit Flips, TMR Voting, Watchdog Timers, and Safe-Mode Reboots. Ready for the Pluto Flyby?";
        this.btnTutAction.textContent = "Launch Flyby Mission";
        this.btnTutAction.classList.remove("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[Math.min(TUTORIAL_STEPS.length - 1, Math.max(0, stepIndex))];
      this.tutStepTag.textContent = step.tag;
      this.tutBody.textContent = step.body;
      if (step.actionButtonLabel) {
        this.btnTutAction.textContent = step.actionButtonLabel;
        this.btnTutAction.classList.remove("hidden");
      } else {
        this.btnTutAction.classList.add("hidden");
      }
    }
    updateSafeMode(state, autoEarthLock) {
      this.safemodeBanner.classList.toggle("hidden", !state.active);
      if (!state.active) return;
      const pct = Math.round(state.rebootProgress * 100);
      this.smProgressBar.style.width = `${pct}%`;
      if (!state.antennaLocked) {
        this.smTitle.textContent = `SAFE MODE: ${state.reason}`;
        this.smDesc.textContent = autoEarthLock ? "Autonomous Attitude Script slewing High-Gain Antenna toward Earth..." : "Click/tap the High-Gain Antenna or press the button to point at Earth and complete the Clean Reboot!";
        this.btnEarthLock.classList.toggle("hidden", autoEarthLock);
        this.btnEarthLock.textContent = "Point Antenna at Earth";
      } else {
        this.smTitle.textContent = `EARTH LOCKED \u2014 CLEAN REBOOT (${pct}%)`;
        this.smDesc.textContent = "Scrubbing Channels A, B, and C memory back to nominal state...";
        this.btnEarthLock.classList.add("hidden");
      }
    }
    showConceptModal(conceptId, showGlossaryTabs) {
      const entry = CONCEPTS[conceptId];
      this.conceptTag.textContent = entry.tag;
      this.conceptTitle.textContent = entry.title;
      this.conceptBody.textContent = entry.body;
      this.conceptHow.textContent = entry.howItWorks;
      this.conceptReal.textContent = entry.realWorld;
      if (showGlossaryTabs) {
        this.glossaryTabs.classList.remove("hidden");
        this.glossaryTabs.innerHTML = "";
        for (const id of CONCEPT_ORDER) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `glossary-tab${id === conceptId ? " active" : ""}`;
          btn.textContent = CONCEPTS[id].shortLabel;
          btn.addEventListener("click", () => {
            this.cb.onPlayClick();
            this.showConceptModal(id, true);
          });
          this.glossaryTabs.appendChild(btn);
        }
      } else {
        this.glossaryTabs.classList.add("hidden");
      }
      this.conceptOverlay.classList.remove("hidden");
    }
    hideConceptModal() {
      this.conceptOverlay.classList.add("hidden");
    }
    isConceptModalOpen() {
      return !this.conceptOverlay.classList.contains("hidden");
    }
    showEndScreen(stats) {
      this.endOverlay.classList.remove("hidden");
      if (stats.victory) {
        this.endKicker.textContent = "HORIZON-9 \u2022 PLUTO FLYBY SUCCESS";
        this.endTitle.textContent = "PEAK SCIENCE TRANSMITTED!";
        this.endDesc.textContent = "Your triple-redundant flight software survived deep-space radiation billions of miles from Earth and beamed back 100% of Pluto flyby science!";
      } else {
        this.endKicker.textContent = "HORIZON-9 \u2022 SIGNAL LOST";
        this.endTitle.textContent = "SPACECRAFT OFFLINE";
        this.endDesc.textContent = "Too many uncorrected errors slipped past the avionics circuit. Keep the Majority Voter and Watchdog Timer armed and scrub dual-bit storms quickly!";
      }
      this.endScience.textContent = `${Math.round(stats.science)}%`;
      this.endOutvoted.textContent = String(stats.bitFlipsOutvoted);
      this.endReboots.textContent = String(stats.cleanReboots);
      this.endScore.textContent = String(Math.floor(stats.score));
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    let profile = { ...DEFAULT_SAVE };
    try {
      profile = await loadProfile();
    } catch {
      profile = { ...DEFAULT_SAVE };
    }
    const soundCtrl = new SoundController();
    const scene = new AvionicsScene();
    let hud;
    const syncAllUi = () => {
      hud.setScreen(scene.screen, scene.mode);
      hud.updateModePill(scene.mode, scene.safeMode.active, scene.stats.phase);
      hud.updateStats(scene.stats);
      hud.updateTelemetry(scene.lastTelemetry);
      const highlightToggle = scene.mode === "tutorial" && !scene.tutorialFinished ? TUTORIAL_STEPS[scene.tutorialStep]?.highlightToggle : void 0;
      hud.updateConfig(scene.config, highlightToggle);
      hud.updateTutorial(
        scene.screen === "playing" && scene.mode === "tutorial",
        scene.tutorialStep,
        scene.tutorialFinished
      );
      hud.updateSafeMode(scene.safeMode, scene.config.autoEarthLockEnabled);
      syncWindowHandle();
    };
    const triggerConcept = (concept) => {
      if (profile.seenConcepts.includes(concept)) return;
      profile.seenConcepts.push(concept);
      void saveProfile(profile);
      scene.simPaused = true;
      hud.showConceptModal(concept, false);
      syncWindowHandle();
    };
    hud = new HudController({
      onStartMode: (mode) => {
        soundCtrl.startBgm();
        scene.startMode(mode);
        syncAllUi();
      },
      onToggleConfig: (key) => {
        if (scene.screen !== "playing" || scene.simPaused) return;
        scene.toggleConfig(key);
      },
      onInjectFlip: (ch) => {
        soundCtrl.unlock();
        scene.injectBitFlip(ch);
      },
      onInjectDualStorm: () => {
        soundCtrl.unlock();
        scene.injectDualStorm();
      },
      onForceSafeMode: () => {
        soundCtrl.unlock();
        scene.triggerSafeMode("MANUAL LAB SAFE-MODE TEST");
      },
      onEarthLockClick: () => {
        soundCtrl.unlock();
        scene.lockEarthAntenna();
      },
      onToggleMute: () => {
        return soundCtrl.toggleMute();
      },
      onSkipTutorial: () => {
        scene.startMode("mission");
        syncAllUi();
      },
      onTutorialAction: () => {
        if (scene.tutorialFinished) {
          scene.startMode("mission");
          syncAllUi();
        }
      },
      onConceptClosed: () => {
        scene.simPaused = false;
        syncWindowHandle();
      },
      onOpenConcepts: () => {
        soundCtrl.unlock();
        scene.simPaused = true;
        hud.showConceptModal("bit_flip", true);
        syncWindowHandle();
      },
      onReturnTitle: () => {
        scene.returnToTitle();
        syncAllUi();
      },
      onPlayClick: () => {
        soundCtrl.unlock();
        soundCtrl.playUiClick();
      }
    });
    hud.setHighScore(profile.highScore);
    hud.setMutedState(soundCtrl.isMuted());
    scene.bindExternal(soundCtrl, {
      onStateChanged: syncAllUi,
      onTriggerConcept: triggerConcept,
      onGameOver: (stats) => {
        if (stats.score > profile.highScore) {
          profile.highScore = Math.floor(stats.score);
        }
        if (stats.science > profile.bestScience) {
          profile.bestScience = Math.floor(stats.science);
        }
        hud.setHighScore(profile.highScore);
        void saveProfile(profile);
        hud.showEndScreen(stats);
      },
      onTutorialCompleted: () => {
        profile.tutorialCompleted = true;
        void saveProfile(profile);
      }
    });
    attachAutoSave(() => profile);
    const firstUnlock = () => {
      soundCtrl.unlock();
      window.removeEventListener("pointerdown", firstUnlock);
      window.removeEventListener("keydown", firstUnlock);
    };
    window.addEventListener("pointerdown", firstUnlock, { passive: true });
    window.addEventListener("keydown", firstUnlock, { passive: true });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#070b14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          scene.simPaused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.simPaused = false;
        });
      }
    });
    function syncWindowHandle() {
      window.game = {
        state: {
          screen: scene.screen,
          mode: scene.mode,
          score: Math.floor(scene.stats.score),
          lives: Math.max(0, Math.ceil(scene.stats.integrity / 25)),
          science: Math.round(scene.stats.science),
          integrity: Math.round(scene.stats.integrity),
          safeMode: scene.safeMode.active,
          tutorialStep: scene.tutorialStep,
          player: { x: 0, y: 0 },
          config: { ...scene.config }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.simStep(dt);
          }
          syncAllUi();
        },
        pause() {
          scene.simPaused = true;
        },
        resume() {
          scene.simPaused = false;
        },
        startMode(mode) {
          scene.startMode(mode);
          syncAllUi();
        },
        injectBitFlip(ch) {
          scene.injectBitFlip(ch);
        }
      };
    }
    syncWindowHandle();
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXh5Q1lFYy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvc2NlbmVzL0F2aW9uaWNzU2NlbmUudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZWR1Y2F0aW9uJztcbmltcG9ydCB7IEF2aW9uaWNzU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Bdmlvbmljc1NjZW5lJztcbmltcG9ydCB7IGF0dGFjaEF1dG9TYXZlLCBERUZBVUxUX1NBVkUsIGxvYWRQcm9maWxlLCBzYXZlUHJvZmlsZSB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgeyBDaGFubmVsSWQsIENpcmN1aXRDb25maWcsIENvbmNlcHRJZCwgR2FtZU1vZGUsIFJ1blN0YXRzLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIENvbnRpbnVlIHdpdGggZmFsbGJhY2sgZm9udHMgaWYgYnJvd3NlciByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgbGV0IHByb2ZpbGU6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgdHJ5IHtcbiAgICBwcm9maWxlID0gYXdhaXQgbG9hZFByb2ZpbGUoKTtcbiAgfSBjYXRjaCB7XG4gICAgcHJvZmlsZSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cblxuICBjb25zdCBzb3VuZEN0cmwgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IEF2aW9uaWNzU2NlbmUoKTtcbiAgbGV0IGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG5cbiAgY29uc3Qgc3luY0FsbFVpID0gKCk6IHZvaWQgPT4ge1xuICAgIGh1ZC5zZXRTY3JlZW4oc2NlbmUuc2NyZWVuLCBzY2VuZS5tb2RlKTtcbiAgICBodWQudXBkYXRlTW9kZVBpbGwoc2NlbmUubW9kZSwgc2NlbmUuc2FmZU1vZGUuYWN0aXZlLCBzY2VuZS5zdGF0cy5waGFzZSk7XG4gICAgaHVkLnVwZGF0ZVN0YXRzKHNjZW5lLnN0YXRzKTtcbiAgICBodWQudXBkYXRlVGVsZW1ldHJ5KHNjZW5lLmxhc3RUZWxlbWV0cnkpO1xuXG4gICAgY29uc3QgaGlnaGxpZ2h0VG9nZ2xlID1cbiAgICAgIHNjZW5lLm1vZGUgPT09ICd0dXRvcmlhbCcgJiYgIXNjZW5lLnR1dG9yaWFsRmluaXNoZWRcbiAgICAgICAgPyBUVVRPUklBTF9TVEVQU1tzY2VuZS50dXRvcmlhbFN0ZXBdPy5oaWdobGlnaHRUb2dnbGVcbiAgICAgICAgOiB1bmRlZmluZWQ7XG4gICAgaHVkLnVwZGF0ZUNvbmZpZyhzY2VuZS5jb25maWcsIGhpZ2hsaWdodFRvZ2dsZSk7XG4gICAgaHVkLnVwZGF0ZVR1dG9yaWFsKFxuICAgICAgc2NlbmUuc2NyZWVuID09PSAncGxheWluZycgJiYgc2NlbmUubW9kZSA9PT0gJ3R1dG9yaWFsJyxcbiAgICAgIHNjZW5lLnR1dG9yaWFsU3RlcCxcbiAgICAgIHNjZW5lLnR1dG9yaWFsRmluaXNoZWQsXG4gICAgKTtcbiAgICBodWQudXBkYXRlU2FmZU1vZGUoc2NlbmUuc2FmZU1vZGUsIHNjZW5lLmNvbmZpZy5hdXRvRWFydGhMb2NrRW5hYmxlZCk7XG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9O1xuXG4gIGNvbnN0IHRyaWdnZXJDb25jZXB0ID0gKGNvbmNlcHQ6IENvbmNlcHRJZCk6IHZvaWQgPT4ge1xuICAgIGlmIChwcm9maWxlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0KSkgcmV0dXJuO1xuICAgIHByb2ZpbGUuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdCk7XG4gICAgdm9pZCBzYXZlUHJvZmlsZShwcm9maWxlKTtcbiAgICBzY2VuZS5zaW1QYXVzZWQgPSB0cnVlO1xuICAgIGh1ZC5zaG93Q29uY2VwdE1vZGFsKGNvbmNlcHQsIGZhbHNlKTtcbiAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gIH07XG5cbiAgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgIG9uU3RhcnRNb2RlOiAobW9kZTogR2FtZU1vZGUpID0+IHtcbiAgICAgIHNvdW5kQ3RybC5zdGFydEJnbSgpO1xuICAgICAgc2NlbmUuc3RhcnRNb2RlKG1vZGUpO1xuICAgICAgc3luY0FsbFVpKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZUNvbmZpZzogKGtleToga2V5b2YgQ2lyY3VpdENvbmZpZykgPT4ge1xuICAgICAgaWYgKHNjZW5lLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNjZW5lLnNpbVBhdXNlZCkgcmV0dXJuO1xuICAgICAgc2NlbmUudG9nZ2xlQ29uZmlnKGtleSk7XG4gICAgfSxcbiAgICBvbkluamVjdEZsaXA6IChjaDogQ2hhbm5lbElkKSA9PiB7XG4gICAgICBzb3VuZEN0cmwudW5sb2NrKCk7XG4gICAgICBzY2VuZS5pbmplY3RCaXRGbGlwKGNoKTtcbiAgICB9LFxuICAgIG9uSW5qZWN0RHVhbFN0b3JtOiAoKSA9PiB7XG4gICAgICBzb3VuZEN0cmwudW5sb2NrKCk7XG4gICAgICBzY2VuZS5pbmplY3REdWFsU3Rvcm0oKTtcbiAgICB9LFxuICAgIG9uRm9yY2VTYWZlTW9kZTogKCkgPT4ge1xuICAgICAgc291bmRDdHJsLnVubG9jaygpO1xuICAgICAgc2NlbmUudHJpZ2dlclNhZmVNb2RlKCdNQU5VQUwgTEFCIFNBRkUtTU9ERSBURVNUJyk7XG4gICAgfSxcbiAgICBvbkVhcnRoTG9ja0NsaWNrOiAoKSA9PiB7XG4gICAgICBzb3VuZEN0cmwudW5sb2NrKCk7XG4gICAgICBzY2VuZS5sb2NrRWFydGhBbnRlbm5hKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIHJldHVybiBzb3VuZEN0cmwudG9nZ2xlTXV0ZSgpO1xuICAgIH0sXG4gICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHtcbiAgICAgIHNjZW5lLnN0YXJ0TW9kZSgnbWlzc2lvbicpO1xuICAgICAgc3luY0FsbFVpKCk7XG4gICAgfSxcbiAgICBvblR1dG9yaWFsQWN0aW9uOiAoKSA9PiB7XG4gICAgICBpZiAoc2NlbmUudHV0b3JpYWxGaW5pc2hlZCkge1xuICAgICAgICBzY2VuZS5zdGFydE1vZGUoJ21pc3Npb24nKTtcbiAgICAgICAgc3luY0FsbFVpKCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvbkNvbmNlcHRDbG9zZWQ6ICgpID0+IHtcbiAgICAgIHNjZW5lLnNpbVBhdXNlZCA9IGZhbHNlO1xuICAgICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIH0sXG4gICAgb25PcGVuQ29uY2VwdHM6ICgpID0+IHtcbiAgICAgIHNvdW5kQ3RybC51bmxvY2soKTtcbiAgICAgIHNjZW5lLnNpbVBhdXNlZCA9IHRydWU7XG4gICAgICBodWQuc2hvd0NvbmNlcHRNb2RhbCgnYml0X2ZsaXAnLCB0cnVlKTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIG9uUmV0dXJuVGl0bGU6ICgpID0+IHtcbiAgICAgIHNjZW5lLnJldHVyblRvVGl0bGUoKTtcbiAgICAgIHN5bmNBbGxVaSgpO1xuICAgIH0sXG4gICAgb25QbGF5Q2xpY2s6ICgpID0+IHtcbiAgICAgIHNvdW5kQ3RybC51bmxvY2soKTtcbiAgICAgIHNvdW5kQ3RybC5wbGF5VWlDbGljaygpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGh1ZC5zZXRIaWdoU2NvcmUocHJvZmlsZS5oaWdoU2NvcmUpO1xuICBodWQuc2V0TXV0ZWRTdGF0ZShzb3VuZEN0cmwuaXNNdXRlZCgpKTtcblxuICBzY2VuZS5iaW5kRXh0ZXJuYWwoc291bmRDdHJsLCB7XG4gICAgb25TdGF0ZUNoYW5nZWQ6IHN5bmNBbGxVaSxcbiAgICBvblRyaWdnZXJDb25jZXB0OiB0cmlnZ2VyQ29uY2VwdCxcbiAgICBvbkdhbWVPdmVyOiAoc3RhdHM6IFJ1blN0YXRzKSA9PiB7XG4gICAgICBpZiAoc3RhdHMuc2NvcmUgPiBwcm9maWxlLmhpZ2hTY29yZSkge1xuICAgICAgICBwcm9maWxlLmhpZ2hTY29yZSA9IE1hdGguZmxvb3Ioc3RhdHMuc2NvcmUpO1xuICAgICAgfVxuICAgICAgaWYgKHN0YXRzLnNjaWVuY2UgPiBwcm9maWxlLmJlc3RTY2llbmNlKSB7XG4gICAgICAgIHByb2ZpbGUuYmVzdFNjaWVuY2UgPSBNYXRoLmZsb29yKHN0YXRzLnNjaWVuY2UpO1xuICAgICAgfVxuICAgICAgaHVkLnNldEhpZ2hTY29yZShwcm9maWxlLmhpZ2hTY29yZSk7XG4gICAgICB2b2lkIHNhdmVQcm9maWxlKHByb2ZpbGUpO1xuICAgICAgaHVkLnNob3dFbmRTY3JlZW4oc3RhdHMpO1xuICAgIH0sXG4gICAgb25UdXRvcmlhbENvbXBsZXRlZDogKCkgPT4ge1xuICAgICAgcHJvZmlsZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICB2b2lkIHNhdmVQcm9maWxlKHByb2ZpbGUpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGF0dGFjaEF1dG9TYXZlKCgpID0+IHByb2ZpbGUpO1xuXG4gIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBnZXN0dXJlIGFueXdoZXJlXG4gIGNvbnN0IGZpcnN0VW5sb2NrID0gKCk6IHZvaWQgPT4ge1xuICAgIHNvdW5kQ3RybC51bmxvY2soKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBmaXJzdFVubG9jayk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBmaXJzdFVubG9jayk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIGZpcnN0VW5sb2NrLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgZmlyc3RVbmxvY2ssIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzBiMTQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIFdlYkdMIGNvbnRleHQgbG9zcyByZXNpbGllbmNlXG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzY2VuZS5zaW1QYXVzZWQgPSB0cnVlO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHNjZW5lLnNpbVBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBmdW5jdGlvbiBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiBzY2VuZS5zY3JlZW4sXG4gICAgICAgIG1vZGU6IHNjZW5lLm1vZGUsXG4gICAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHNjZW5lLnN0YXRzLnNjb3JlKSxcbiAgICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbChzY2VuZS5zdGF0cy5pbnRlZ3JpdHkgLyAyNSkpLFxuICAgICAgICBzY2llbmNlOiBNYXRoLnJvdW5kKHNjZW5lLnN0YXRzLnNjaWVuY2UpLFxuICAgICAgICBpbnRlZ3JpdHk6IE1hdGgucm91bmQoc2NlbmUuc3RhdHMuaW50ZWdyaXR5KSxcbiAgICAgICAgc2FmZU1vZGU6IHNjZW5lLnNhZmVNb2RlLmFjdGl2ZSxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiBzY2VuZS50dXRvcmlhbFN0ZXAsXG4gICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgICAgIGNvbmZpZzogeyAuLi5zY2VuZS5jb25maWcgfSxcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNjZW5lLnNpbVN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHN5bmNBbGxVaSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5zaW1QYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUuc2ltUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRNb2RlKG1vZGU6IEdhbWVNb2RlKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnN0YXJ0TW9kZShtb2RlKTtcbiAgICAgICAgc3luY0FsbFVpKCk7XG4gICAgICB9LFxuICAgICAgaW5qZWN0Qml0RmxpcChjaDogQ2hhbm5lbElkKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLmluamVjdEJpdEZsaXAoY2gpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgc3luY1dpbmRvd0hhbmRsZSgpO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21SZXF1ZXN0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkc2ZnX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vZGVlcF9zcGFjZV9iZ20ubXAzJyxcbiAgICAgIGJpdF9mbGlwOiAnYXNzZXRzL2F1ZGlvL3NmeF9iaXRfZmxpcC53YXYnLFxuICAgICAgdm90ZV9vazogJ2Fzc2V0cy9hdWRpby9zZnhfdm90ZV9vay53YXYnLFxuICAgICAgdm90ZV9yZXBhaXI6ICdhc3NldHMvYXVkaW8vc2Z4X3ZvdGVfcmVwYWlyLndhdicsXG4gICAgICBzY3J1YjogJ2Fzc2V0cy9hdWRpby9zZnhfc2NydWIud2F2JyxcbiAgICAgIHNhZmVfbW9kZTogJ2Fzc2V0cy9hdWRpby9zZnhfc2FmZV9tb2RlLndhdicsXG4gICAgICByZWJvb3Q6ICdhc3NldHMvYXVkaW8vc2Z4X3JlYm9vdC53YXYnLFxuICAgICAgYW50ZW5uYV9sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9hbnRlbm5hX2xvY2sud2F2JyxcbiAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxuICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5iZ21SZXF1ZXN0ZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHVubG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHZvaWQgdGhpcy5wcmVsb2FkKCk7XG4gICAgfVxuICB9XG5cbiAgc3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5iZ21SZXF1ZXN0ZWQgPSB0cnVlO1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwbGF5Qml0RmxpcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdiaXRfZmxpcCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwbGF5Vm90ZU9rKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3ZvdGVfb2snLCB7IHZvbHVtZTogMC4yMiwgaml0dGVyOiAwLjA0LCBtaW5HYXBNczogMzIwIH0pO1xuICB9XG5cbiAgcGxheVZvdGVSZXBhaXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndm90ZV9yZXBhaXInLCB7IHZvbHVtZTogMC42Miwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheVNjcnViKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NjcnViJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlTYWZlTW9kZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzYWZlX21vZGUnLCB7IHZvbHVtZTogMC43OCwgbWluR2FwTXM6IDQwMCB9KTtcbiAgfVxuXG4gIHBsYXlSZWJvb3QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmVib290JywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwbGF5QW50ZW5uYUxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYW50ZW5uYV9sb2NrJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlWaWN0b3J5KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdEVudHJ5LCBDb25jZXB0SWQsIFR1dG9yaWFsU3RlcERlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9PUkRFUjogQ29uY2VwdElkW10gPSBbXG4gICdiaXRfZmxpcCcsXG4gICd0bXInLFxuICAnbWFqb3JpdHlfdm90ZXInLFxuICAnd2F0Y2hkb2cnLFxuICAnc2FmZV9tb2RlJyxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdEVudHJ5PiA9IHtcbiAgYml0X2ZsaXA6IHtcbiAgICBpZDogJ2JpdF9mbGlwJyxcbiAgICBzaG9ydExhYmVsOiAnQml0IEZsaXAnLFxuICAgIHRhZzogJ1NQQUNFIFJBRElBVElPTiBIQVpBUkQnLFxuICAgIHRpdGxlOiAnQ29zbWljLVJheSBCaXQgRmxpcCcsXG4gICAgYm9keTogJ0NvbXB1dGVycyBzdG9yZSBldmVyeSBpbnN0cnVjdGlvbiBhcyB0aW55IDFzIGFuZCAwcyBjYWxsZWQgYml0cy4gRGVlcCBpbiBzcGFjZSwgaGlnaC1lbmVyZ3kgY29zbWljIHJheXMgemlwIHJpZ2h0IHRocm91Z2ggc3BhY2VjcmFmdCBzaGllbGRpbmcgYW5kIGNhbiBrbm9jayBhIG1lbW9yeSBiaXQgZnJvbSBhIDEgaW50byBhIDAgKG9yIDAgaW50byBhIDEpIScsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdJbiB0aGUgZ2FtZTogV2F0Y2ggZm9yIGdsb3dpbmcgbWFnZW50YSBjb3NtaWMgcmF5cyBzdHJpa2luZyBDaGFubmVscyBBLCBCLCBvciBDLiBBIGZsaXBwZWQgY2hhbm5lbCB0dXJucyByZWQgYW5kIHNlbmRzIHNjcmFtYmxlZCBkYXRhIGxpa2UgXCIxMDEwXCIgaW5zdGVhZCBvZiBcIjEwMTFcIi4gVGFwIGEgZmxpcHBlZCBDUFUgYW55dGltZSB0byBtYW51YWxseSBzY3J1YiBpdCBjbGVhbiEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IFNjaWVudGlzdHMgY2FsbCB0aGlzIGEgU2luZ2xlLUV2ZW50IFVwc2V0IChTRVUpLiBOZWFyIFBsdXRvLCByYWRpbyBzaWduYWxzIHRha2Ugb3ZlciA5IGhvdXJzIHJvdW5kLXRyaXAgdG8gRWFydGgsIHNvIGEgcHJvYmUgY2Fubm90IHdhaXQgZm9yIGh1bWFuIGVuZ2luZWVycyB0byBmaXggYSBmbGlwcGVkIGJpdC4nLFxuICB9LFxuICB0bXI6IHtcbiAgICBpZDogJ3RtcicsXG4gICAgc2hvcnRMYWJlbDogJ1RyaXBsZSBSZWR1bmRhbmN5JyxcbiAgICB0YWc6ICdGQVVMVC1UT0xFUkFOVCBERVNJR04nLFxuICAgIHRpdGxlOiAnVHJpcGxlLU1vZHVsYXIgUmVkdW5kYW5jeSAoVE1SKScsXG4gICAgYm9keTogJ0luc3RlYWQgb2YgdHJ1c3RpbmcganVzdCBvbmUgZmxpZ2h0IGNvbXB1dGVyLCBkZWVwLXNwYWNlIHByb2JlcyBydW4gdGhyZWUgaWRlbnRpY2FsIGNvbXB1dGVycyAoQ2hhbm5lbHMgQSwgQiwgYW5kIEMpIHNpZGUgYnkgc2lkZSBkb2luZyB0aGUgZXhhY3Qgc2FtZSBtYXRoIGF0IHRoZSBleGFjdCBzYW1lIHRpbWUuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ0luIHRoZSBnYW1lOiBBbGwgdGhyZWUgQ1BVIG1vZHVsZXMgc2VuZCBtYXRjaGluZyBiaW5hcnkgcGFja2V0cyBhY3Jvc3MgdGhlIGNpcmN1aXQgYm9hcmQuIElmIG9uZSBjb21wdXRlciBnZXRzIGhpdCBieSBhIGNvc21pYyByYXksIHRoZSBvdGhlciB0d28gc3RpbGwgaG9sZCB0aGUgdHJ1ZSBhbnN3ZXIuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnUmVhbC1Xb3JsZCBMaW5rOiBBZXJvc3BhY2UgZW5naW5lZXJzIGJ1aWxkIHRyaXBsZSByZWR1bmRhbmN5IGludG8gcm9ja2V0cywgc2F0ZWxsaXRlcywgYW5kIGRlZXAtc3BhY2UgcHJvYmVzIHNvIGEgc2luZ2xlIHJhZGlhdGlvbiBzdHJpa2UgbmV2ZXIgcnVpbnMgYSBiaWxsaW9uLWRvbGxhciBtaXNzaW9uLicsXG4gIH0sXG4gIG1ham9yaXR5X3ZvdGVyOiB7XG4gICAgaWQ6ICdtYWpvcml0eV92b3RlcicsXG4gICAgc2hvcnRMYWJlbDogJ01ham9yaXR5IFZvdGVyJyxcbiAgICB0YWc6ICdFUlJPUi1DT1JSRUNUSU9OIEdBVEUnLFxuICAgIHRpdGxlOiAnTWFqb3JpdHkgVm90ZXIgJiBBdXRvLVNjcnViJyxcbiAgICBib2R5OiAnQSBNYWpvcml0eSBWb3RlciBjb21wYXJlcyB0aGUgYW5zd2VycyBmcm9tIENoYW5uZWxzIEEsIEIsIGFuZCBDLiBJZiB0d28gY29tcHV0ZXJzIGFncmVlIGFuZCBvbmUgZGlzYWdyZWVzLCB0aGUgVm90ZXIgcGlja3MgdGhlIDItdG8tMSBtYWpvcml0eSBhbnN3ZXIgYW5kIGlnbm9yZXMgdGhlIGZsaXBwZWQgYml0IScsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdJbiB0aGUgZ2FtZTogV2hlbiB0aGUgVm90ZXIgR2F0ZSBpcyBPTiwgc2luZ2xlLWJpdCBmbGlwcyBhcmUgYXV0b21hdGljYWxseSBvdXR2b3RlZCBhbmQgZWFybiBib251cyBwb2ludHMuIFdpdGggQXV0by1TY3J1YiBPTiwgdGhlIFZvdGVyIGFsc28gc2VuZHMgYSBncmVlbiByZXBhaXIgcHVsc2UgYmFjayB0byBoZWFsIHRoZSBmbGlwcGVkIENQVS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IEhhcmR3YXJlIHZvdGVycyBjaGVjayBzaWduYWxzIG1pbGxpb25zIG9mIHRpbWVzIHBlciBzZWNvbmQuIE1lbW9yeSBcInNjcnViYmluZ1wiIHJld3JpdGVzIHRoZSBjb3JyZWN0ZWQgdmFsdWUgYmFjayBpbnRvIFJBTSBiZWZvcmUgYSBzZWNvbmQgY29zbWljIHJheSBjYW4gaGl0IGFub3RoZXIgY2hhbm5lbC4nLFxuICB9LFxuICB3YXRjaGRvZzoge1xuICAgIGlkOiAnd2F0Y2hkb2cnLFxuICAgIHNob3J0TGFiZWw6ICdXYXRjaGRvZyBUaW1lcicsXG4gICAgdGFnOiAnQVVUT05PTU9VUyBHVUFSRElBTicsXG4gICAgdGl0bGU6ICdXYXRjaGRvZyBUaW1lcicsXG4gICAgYm9keTogJ1doYXQgaWYgdHdvIGNoYW5uZWxzIGZsaXAgYXQgdGhlIHNhbWUgdGltZSBhbmQgZm9vbCB0aGUgVm90ZXI/IEEgV2F0Y2hkb2cgVGltZXIgY29uc3RhbnRseSBsaXN0ZW5zIGZvciBhIGhlYWx0aHkgXCJoZWFydGJlYXRcIiBmcm9tIHRoZSBmbGlnaHQgY29tcHV0ZXIuIElmIHRoZSBjb21wdXRlciBmcmVlemVzIG9yIHNlbmRzIGNvcnJ1cHRlZCBjb21tYW5kcywgdGhlIFdhdGNoZG9nIHN0ZXBzIGluIScsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdJbiB0aGUgZ2FtZTogS2VlcCB0aGUgV2F0Y2hkb2cgYXJtZWQhIFdoZW4gYSBjcml0aWNhbCBlcnJvciBzbGlwcyBwYXN0IHRoZSBWb3RlciwgdGhlIFdhdGNoZG9nIGF1dG9tYXRpY2FsbHkgY2F0Y2hlcyBpdCBhbmQgdHJpZ2dlcnMgYSBwcm90ZWN0ZWQgU2FmZS1Nb2RlIFJlYm9vdCBpbnN0ZWFkIG9mIGxldHRpbmcgdGhlIHByb2JlIGxvc2UgY29udHJvbC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IFdhdGNoZG9nIHRpbWVycyBhcmUgc2ltcGxlLCB1bHRyYS1yZWxpYWJsZSBoYXJkd2FyZSBjb3VudGRvd24gY2xvY2tzIHVzZWQgaW4gc3BhY2VjcmFmdCwgbWVkaWNhbCBkZXZpY2VzLCBhbmQgY2FycyB0byBhdXRvbWF0aWNhbGx5IHJlc3RhcnQgZnJvemVuIHNvZnR3YXJlLicsXG4gIH0sXG4gIHNhZmVfbW9kZToge1xuICAgIGlkOiAnc2FmZV9tb2RlJyxcbiAgICBzaG9ydExhYmVsOiAnU2FmZSBNb2RlJyxcbiAgICB0YWc6ICdBVVRPTk9NT1VTIFJFQ09WRVJZJyxcbiAgICB0aXRsZTogJ1NhZmUgTW9kZSAmIEVhcnRoIEFudGVubmEgTG9jaycsXG4gICAgYm9keTogJ1doZW4gYSBzZXJpb3VzIGZhdWx0IGhhcHBlbnMgYmlsbGlvbnMgb2YgbWlsZXMgZnJvbSBob21lLCB0aGUgcHJvYmUgZW50ZXJzIFNhZmUgTW9kZTogaXQgcGF1c2VzIHNjaWVuY2UgY2FtZXJhcywgcm90YXRlcyBpdHMgSGlnaC1HYWluIEFudGVubmEgdG8gcG9pbnQgc3RyYWlnaHQgYXQgRWFydGgsIGFuZCBydW5zIGEgY2xlYW4gbWVtb3J5IHJlYm9vdC4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnSW4gdGhlIGdhbWU6IER1cmluZyBTYWZlIE1vZGUsIHRhcCB0aGUgSGlnaC1HYWluIEFudGVubmEgKG9yIHRoZSBhbWJlciBidXR0b24pIHRvIGxvY2sgb250byBFYXJ0aFx1MjAxNG9yIGVuYWJsZSB0aGUgQXV0byBFYXJ0aC1Mb2NrIHNjcmlwdCBzbyB0aGUgc3BhY2VjcmFmdCBhaW1zIGl0c2VsZiBhdXRvbWF0aWNhbGx5IHdoaWxlIHJlYm9vdGluZyEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IFJlYWwgb3V0ZXItcGxhbmV0IGZseWJ5IHByb2JlcyBoYXZlIHN1cnZpdmVkIHN1ZGRlbiBTYWZlLU1vZGUgcmVib290cyBkYXlzIGJlZm9yZSBjbG9zZXN0IGFwcHJvYWNoLCBhdXRvbWF0aWNhbGx5IHJlLXBvaW50aW5nIGF0IEVhcnRoIGFuZCByZXR1cm5pbmcgdG8gcGVhayBzY2llbmNlIHJpZ2h0IG9uIHNjaGVkdWxlLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcERlZltdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgdGFnOiAnVFVUT1JJQUwgMSAvIDUgXHUyMDIyIENPU01JQy1SQVkgQklUIEZMSVBTJyxcbiAgICBib2R5OiAnQSBjb3NtaWMgcmF5IGp1c3QgZmxpcHBlZCBhIGJpdCBvbiBDaGFubmVsIEIhIExvb2sgYXQgdGhlIHJlZCBDUFUgbW9kdWxlXHUyMDE0Y2xpY2sgb3IgdGFwIENQVSBCIGRpcmVjdGx5IG9uIHRoZSBib2FyZCB0byBzY3J1YiBpdCBjbGVhbi4nLFxuICAgIGNvbmNlcHRUb1Nob3c6ICdiaXRfZmxpcCcsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICB0YWc6ICdUVVRPUklBTCAyIC8gNSBcdTIwMjIgTUFKT1JJVFkgVk9URVIgR0FURScsXG4gICAgYm9keTogJ05vdyB0dXJuIE9OIHRoZSBWb3RlciBHYXRlIChib3R0b20gYmFyIG9yIHRhcCB0aGUgaGV4YWdvbmFsIFZvdGVyIG1vZHVsZSkgc28gQ2hhbm5lbHMgQSwgQiwgYW5kIEMgY2FuIG91dHZvdGUgc2luZ2xlLWJpdCBmbGlwcyAyLXRvLTEhJyxcbiAgICBjb25jZXB0VG9TaG93OiAnbWFqb3JpdHlfdm90ZXInLFxuICAgIGhpZ2hsaWdodFRvZ2dsZTogJ3ZvdGVyRW5hYmxlZCcsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICB0YWc6ICdUVVRPUklBTCAzIC8gNSBcdTIwMjIgV0FUQ0ggVE1SIElOIEFDVElPTicsXG4gICAgYm9keTogJ0dyZWF0ISBBIGNvc21pYyByYXkgaXMgaW5jb21pbmcuIFdhdGNoIHRoZSBNYWpvcml0eSBWb3RlciBvdXR2b3RlIHRoZSBiYWQgYml0IGF1dG9tYXRpY2FsbHkgYW5kIHNlbmQgYSBncmVlbiBBdXRvLVNjcnViIHB1bHNlIGJhY2sgdG8gaGVhbCB0aGUgQ1BVLicsXG4gICAgY29uY2VwdFRvU2hvdzogJ3RtcicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICB0YWc6ICdUVVRPUklBTCA0IC8gNSBcdTIwMjIgV0FUQ0hET0cgJiBTQUZFIE1PREUnLFxuICAgIGJvZHk6ICdUdXJuIE9OIHRoZSBXYXRjaGRvZyBUaW1lciBzbyB5b3VyIHByb2JlIGNhbiBzdXJ2aXZlIGEgY3JpdGljYWwgRHVhbC1CaXQgU3Rvcm0gd2hlbiB0d28gY2hhbm5lbHMgZmxpcCBhdCBvbmNlIScsXG4gICAgY29uY2VwdFRvU2hvdzogJ3dhdGNoZG9nJyxcbiAgICBoaWdobGlnaHRUb2dnbGU6ICd3YXRjaGRvZ0VuYWJsZWQnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDQsXG4gICAgdGFnOiAnVFVUT1JJQUwgNSAvIDUgXHUyMDIyIFNBRkUtTU9ERSBSRUNPVkVSWScsXG4gICAgYm9keTogJ0R1YWwtQml0IFN0b3JtISBTYWZlIE1vZGUgYWN0aXZhdGVkLiBQb2ludCB0aGUgSGlnaC1HYWluIEFudGVubmEgYXQgRWFydGggKHRhcCB0aGUgQW50ZW5uYSBvciBhbWJlciBidXR0b24pIHRvIGZpbmlzaCB0aGUgQ2xlYW4gUmVib290IScsXG4gICAgY29uY2VwdFRvU2hvdzogJ3NhZmVfbW9kZScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vZWR1Y2F0aW9uJztcbmltcG9ydCB7XG4gIENoYW5uZWxJZCxcbiAgQ2hhbm5lbFN0YXRlLFxuICBDaXJjdWl0Q29uZmlnLFxuICBDb25jZXB0SWQsXG4gIEdhbWVNb2RlLFxuICBHYW1lU2NyZWVuLFxuICBSdW5TdGF0cyxcbiAgU2FmZU1vZGVTdGF0ZSxcbiAgVGVsZW1ldHJ5U25hcHNob3QsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIERhdGFQYWNrZXQge1xuICBpZDogbnVtYmVyO1xuICBjaGFubmVsOiBDaGFubmVsSWQgfCAnVk9URUQnIHwgJ1NDUlVCJztcbiAgdGFyZ2V0Q2hhbm5lbD86IENoYW5uZWxJZDtcbiAgY29ycnVwdGVkOiBib29sZWFuO1xuICBiaXRzOiBzdHJpbmc7XG4gIHByb2dyZXNzOiBudW1iZXI7IC8vIDAuLjEgYWxvbmcgc2VnbWVudFxuICBzcGVlZDogbnVtYmVyO1xuICBzZWdtZW50OiAnY3B1X3RvX3ZvdGVyJyB8ICd2b3Rlcl90b193YXRjaGRvZycgfCAnd2F0Y2hkb2dfdG9fc2NpZW5jZScgfCAndm90ZXJfdG9fY3B1JztcbiAgcmVzb2x2ZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBDb3NtaWNSYXlCb2x0IHtcbiAgY2hhbm5lbDogQ2hhbm5lbElkO1xuICBzdGFydFg6IG51bWJlcjtcbiAgc3RhcnRZOiBudW1iZXI7XG4gIHRhcmdldFg6IG51bWJlcjtcbiAgdGFyZ2V0WTogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xXG4gIGR1cmF0aW9uOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdMYWJlbCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJpcHBsZUVmZmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCb2FyZExheW91dCB7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBjb21wYWN0OiBib29sZWFuO1xuICBjcHVYOiBudW1iZXI7XG4gIHZvdGVyWDogbnVtYmVyO1xuICB3YXRjaGRvZ1g6IG51bWJlcjtcbiAgcmlnaHRYOiBudW1iZXI7XG4gIHlBOiBudW1iZXI7XG4gIHlCOiBudW1iZXI7XG4gIHlDOiBudW1iZXI7XG4gIHNjaWVuY2VZOiBudW1iZXI7XG4gIGFudGVubmFZOiBudW1iZXI7XG4gIGVhcnRoWDogbnVtYmVyO1xuICBlYXJ0aFk6IG51bWJlcjtcbiAgdW5pdFNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVIb29rcyB7XG4gIG9uU3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xuICBvblRyaWdnZXJDb25jZXB0OiAoY29uY2VwdDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICBvbkdhbWVPdmVyOiAoc3RhdHM6IFJ1blN0YXRzKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsQ29tcGxldGVkOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBOT01JTkFMX1dPUkRTID0gWycxMDExJywgJzAxMTAnLCAnMTEwMScsICcxMDAxJywgJzAxMDEnLCAnMTExMCddO1xuY29uc3QgQ0hBTk5FTFM6IENoYW5uZWxJZFtdID0gWydBJywgJ0InLCAnQyddO1xuXG5mdW5jdGlvbiBmbGlwT25lQml0KHdvcmQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IGNoYXJzID0gd29yZC5zcGxpdCgnJyk7XG4gIGNvbnN0IGlkeCA9IGNoYXJzLmxlbmd0aCAtIDE7XG4gIGNoYXJzW2lkeF0gPSBjaGFyc1tpZHhdID09PSAnMScgPyAnMCcgOiAnMSc7XG4gIHJldHVybiBjaGFycy5qb2luKCcnKTtcbn1cblxuZXhwb3J0IGNsYXNzIEF2aW9uaWNzU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNvdW5kQ3RybCE6IFNvdW5kQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBob29rcyE6IFNjZW5lSG9va3M7XG5cbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBtb2RlOiBHYW1lTW9kZSA9ICd0dXRvcmlhbCc7XG4gIHB1YmxpYyBzaW1QYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHB1YmxpYyB0dXRvcmlhbEZpbmlzaGVkID0gZmFsc2U7XG5cbiAgcHVibGljIGNvbmZpZzogQ2lyY3VpdENvbmZpZyA9IHtcbiAgICB2b3RlckVuYWJsZWQ6IHRydWUsXG4gICAgYXV0b1NjcnViRW5hYmxlZDogdHJ1ZSxcbiAgICB3YXRjaGRvZ0VuYWJsZWQ6IHRydWUsXG4gICAgYXV0b0VhcnRoTG9ja0VuYWJsZWQ6IGZhbHNlLFxuICB9O1xuXG4gIHB1YmxpYyBzdGF0czogUnVuU3RhdHMgPSB7XG4gICAgc2NvcmU6IDAsXG4gICAgc2NpZW5jZTogMCxcbiAgICBpbnRlZ3JpdHk6IDEwMCxcbiAgICBiaXRGbGlwc091dHZvdGVkOiAwLFxuICAgIG1hbnVhbFNjcnViczogMCxcbiAgICBjbGVhblJlYm9vdHM6IDAsXG4gICAgcGhhc2U6IDEsXG4gICAgdmljdG9yeTogZmFsc2UsXG4gIH07XG5cbiAgcHVibGljIHNhZmVNb2RlOiBTYWZlTW9kZVN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgYW50ZW5uYUxvY2tlZDogZmFsc2UsXG4gICAgYW50ZW5uYUFuZ2xlOiAtMC45LFxuICAgIHRhcmdldEFuZ2xlOiAtMC4zNSxcbiAgICByZWJvb3RQcm9ncmVzczogMCxcbiAgICByZWFzb246ICdDUklUSUNBTCBGQVVMVCcsXG4gIH07XG5cbiAgcHVibGljIGNoYW5uZWxzOiBSZWNvcmQ8Q2hhbm5lbElkLCBDaGFubmVsU3RhdGU+ID0ge1xuICAgIEE6IHsgaWQ6ICdBJywgY29ycnVwdGVkOiBmYWxzZSwgYml0czogJzEwMTEnLCBzY3J1YlRpbWVyOiAwLCBoaXRGbGFzaDogMCB9LFxuICAgIEI6IHsgaWQ6ICdCJywgY29ycnVwdGVkOiBmYWxzZSwgYml0czogJzEwMTEnLCBzY3J1YlRpbWVyOiAwLCBoaXRGbGFzaDogMCB9LFxuICAgIEM6IHsgaWQ6ICdDJywgY29ycnVwdGVkOiBmYWxzZSwgYml0czogJzEwMTEnLCBzY3J1YlRpbWVyOiAwLCBoaXRGbGFzaDogMCB9LFxuICB9O1xuXG4gIHB1YmxpYyBsYXN0VGVsZW1ldHJ5OiBUZWxlbWV0cnlTbmFwc2hvdCA9IHtcbiAgICBiaXRzQTogJzEwMTEnLFxuICAgIGJpdHNCOiAnMTAxMScsXG4gICAgYml0c0M6ICcxMDExJyxcbiAgICBjb3JydXB0ZWRBOiBmYWxzZSxcbiAgICBjb3JydXB0ZWRCOiBmYWxzZSxcbiAgICBjb3JydXB0ZWRDOiBmYWxzZSxcbiAgICB2b3RlT3V0cHV0OiAnMTAxMScsXG4gICAgdm90ZVN0YXR1czogJ2NsZWFuJyxcbiAgICB2b3RlRGV0YWlsOiAnMy8zIENMRUFOJyxcbiAgfTtcblxuICAvLyBWaXN1YWwgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHJhY2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3B1U3ByaXRlcyE6IFJlY29yZDxDaGFubmVsSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT47XG4gIHByaXZhdGUgY3B1TGFiZWxzITogUmVjb3JkPENoYW5uZWxJZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+O1xuICBwcml2YXRlIGNwdUJpdExhYmVscyE6IFJlY29yZDxDaGFubmVsSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PjtcbiAgcHJpdmF0ZSB2b3RlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB2b3RlckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2F0Y2hkb2dTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd2F0Y2hkb2dMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjaWVuY2VTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2NpZW5jZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYW50ZW5uYVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhbnRlbm5hTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlYXJ0aExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBsYXlvdXQhOiBCb2FyZExheW91dDtcbiAgcHJpdmF0ZSBwYWNrZXRzOiBEYXRhUGFja2V0W10gPSBbXTtcbiAgcHJpdmF0ZSBjb3NtaWNSYXlzOiBDb3NtaWNSYXlCb2x0W10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ0xhYmVsczogRmxvYXRpbmdMYWJlbFtdID0gW107XG4gIHByaXZhdGUgcmlwcGxlczogUmlwcGxlRWZmZWN0W10gPSBbXTtcblxuICBwcml2YXRlIG5leHRQYWNrZXRJZCA9IDE7XG4gIHByaXZhdGUgd29yZEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBlbWl0VGltZXIgPSAwO1xuICBwcml2YXRlIHJhZGlhdGlvblRpbWVyID0gMi40O1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXBUaW1lciA9IDA7XG4gIHByaXZhdGUgdHV0b3JpYWxSYXlTZW50ID0gZmFsc2U7XG4gIHByaXZhdGUgdm90ZXJGbGFzaCA9IDA7XG4gIHByaXZhdGUgd2F0Y2hkb2dQdWxzZSA9IDA7XG4gIHByaXZhdGUgc2NpZW5jZUZsYXNoID0gMDtcbiAgcHJpdmF0ZSBzYWZlTW9kZUF1dG9UaW1lciA9IDA7XG4gIHByaXZhdGUgcmVib290U3dlZXAgPSAtMTtcbiAgcHJpdmF0ZSByZXNpemVCb3VuZD86IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQXZpb25pY3NTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZEV4dGVybmFsKHNvdW5kQ3RybDogU291bmRDb250cm9sbGVyLCBob29rczogU2NlbmVIb29rcyk6IHZvaWQge1xuICAgIHRoaXMuc291bmRDdHJsID0gc291bmRDdHJsO1xuICAgIHRoaXMuaG9va3MgPSBob29rcztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19wY2InLCAnYXNzZXRzL2JhY2tncm91bmRzL2F2aW9uaWNzX3BjYi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NwdV9tb2R1bGUnLCAnYXNzZXRzL3Nwcml0ZXMvY3B1X21vZHVsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZvdGVyX2dhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvdm90ZXJfZ2F0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dhdGNoZG9nX21vZHVsZScsICdhc3NldHMvc3ByaXRlcy93YXRjaGRvZ19tb2R1bGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhbnRlbm5hX21vZHVsZScsICdhc3NldHMvc3ByaXRlcy9hbnRlbm5hX21vZHVsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NjaWVuY2VfcGF5bG9hZCcsICdhc3NldHMvc3ByaXRlcy9zY2llbmNlX3BheWxvYWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3NtaWNfcmF5JywgJ2Fzc2V0cy9zcHJpdGVzL2Nvc21pY19yYXkucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5wYWNrZXRzID0gW107XG4gICAgdGhpcy5jb3NtaWNSYXlzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ0xhYmVscyA9IFtdO1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JnX3BjYicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy50cmFjZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgY29uc3QgZm9udFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgIHN0cm9rZTogJyMwNjBjMTgnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH07XG5cbiAgICBjb25zdCBiaXRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDkxNTI4JyxcbiAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgIH07XG5cbiAgICB0aGlzLmNwdVNwcml0ZXMgPSB7fSBhcyBSZWNvcmQ8Q2hhbm5lbElkLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+O1xuICAgIHRoaXMuY3B1TGFiZWxzID0ge30gYXMgUmVjb3JkPENoYW5uZWxJZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+O1xuICAgIHRoaXMuY3B1Qml0TGFiZWxzID0ge30gYXMgUmVjb3JkPENoYW5uZWxJZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+O1xuXG4gICAgZm9yIChjb25zdCBjaCBvZiBDSEFOTkVMUykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ2NwdV9tb2R1bGUnKVxuICAgICAgICAuc2V0RGVwdGgoNilcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHNwLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuaGFuZGxlQ3B1Q2xpY2soY2gpKTtcbiAgICAgIHRoaXMuY3B1U3ByaXRlc1tjaF0gPSBzcDtcblxuICAgICAgdGhpcy5jcHVMYWJlbHNbY2hdID0gdGhpcy5hZGQudGV4dCgwLCAwLCBgQ1BVICR7Y2h9YCwgZm9udFN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMCk7XG4gICAgICB0aGlzLmNwdUJpdExhYmVsc1tjaF0gPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcxMDExJywgYml0U3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDExKTtcbiAgICB9XG5cbiAgICB0aGlzLnZvdGVyU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAndm90ZXJfZ2F0ZScpXG4gICAgICAuc2V0RGVwdGgoNylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy52b3RlclNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbVBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5zb3VuZEN0cmw/LnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnRvZ2dsZUNvbmZpZygndm90ZXJFbmFibGVkJyk7XG4gICAgfSk7XG4gICAgdGhpcy52b3RlckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUTVIgVk9URVInLCBmb250U3R5bGUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLndhdGNoZG9nU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnd2F0Y2hkb2dfbW9kdWxlJylcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLndhdGNoZG9nU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltUGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLnNvdW5kQ3RybD8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlQ29uZmlnKCd3YXRjaGRvZ0VuYWJsZWQnKTtcbiAgICB9KTtcbiAgICB0aGlzLndhdGNoZG9nTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1dBVENIRE9HJywgZm9udFN0eWxlKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5zY2llbmNlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NjaWVuY2VfcGF5bG9hZCcpLnNldERlcHRoKDcpO1xuICAgIHRoaXMuc2NpZW5jZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ0lFTkNFIFBBWUxPQUQnLCBmb250U3R5bGUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmFudGVubmFTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdhbnRlbm5hX21vZHVsZScpXG4gICAgICAuc2V0RGVwdGgoNylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5hbnRlbm5hU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltUGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zYWZlTW9kZS5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5sb2NrRWFydGhBbnRlbm5hKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNvdW5kQ3RybD8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy50b2dnbGVDb25maWcoJ2F1dG9FYXJ0aExvY2tFbmFibGVkJyk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5hbnRlbm5hTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VBUlRIIEFOVEVOTkEnLCBmb250U3R5bGUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmVhcnRoTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VBUlRIXFxuKDlIKyknLCB7XG4gICAgICAgIC4uLmZvbnRTdHlsZSxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5ob29rcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gd2lkdGggPCA3MjAgfHwgaGVpZ2h0IDwgNTAwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBjb21wYWN0ID8gOTQgOiAxMTg7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGNvbXBhY3QgPyAxMTYgOiA5NjtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGhlaWdodCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICBjb25zdCBjZW50ZXJZID0gdG9wU2FmZSArIGF2YWlsSCAqIDAuNTtcbiAgICBjb25zdCBzcHJlYWRZID0gTWF0aC5taW4oYXZhaWxIICogMC4zNiwgY29tcGFjdCA/IDg2IDogMTQyKTtcblxuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCg0Niwgd2lkdGggKiAwLjA4KTtcbiAgICBjb25zdCB1c2FibGVXID0gTWF0aC5tYXgoMjYwLCB3aWR0aCAtIHBhZFggKiAyKTtcblxuICAgIGNvbnN0IGNwdVggPSBwYWRYICsgdXNhYmxlVyAqIDAuMTtcbiAgICBjb25zdCB2b3RlclggPSBwYWRYICsgdXNhYmxlVyAqIDAuMzg7XG4gICAgY29uc3Qgd2F0Y2hkb2dYID0gcGFkWCArIHVzYWJsZVcgKiAwLjY0O1xuICAgIGNvbnN0IHJpZ2h0WCA9IHBhZFggKyB1c2FibGVXICogMC44NztcblxuICAgIGNvbnN0IHVuaXRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgTWF0aC5taW4odXNhYmxlVyAvIDg2MCwgYXZhaWxIIC8gNDIwKSAqIDAuNCxcbiAgICAgIDAuMTgsXG4gICAgICAwLjQyLFxuICAgICk7XG5cbiAgICB0aGlzLmxheW91dCA9IHtcbiAgICAgIHdpZHRoLFxuICAgICAgaGVpZ2h0LFxuICAgICAgY29tcGFjdCxcbiAgICAgIGNwdVgsXG4gICAgICB2b3RlclgsXG4gICAgICB3YXRjaGRvZ1gsXG4gICAgICByaWdodFgsXG4gICAgICB5QTogY2VudGVyWSAtIHNwcmVhZFksXG4gICAgICB5QjogY2VudGVyWSxcbiAgICAgIHlDOiBjZW50ZXJZICsgc3ByZWFkWSxcbiAgICAgIHNjaWVuY2VZOiBjZW50ZXJZIC0gc3ByZWFkWSAqIDAuNTYsXG4gICAgICBhbnRlbm5hWTogY2VudGVyWSArIHNwcmVhZFkgKiAwLjYsXG4gICAgICBlYXJ0aFg6IE1hdGgubWluKHdpZHRoIC0gMjgsIHJpZ2h0WCArIE1hdGgubWF4KDU0LCB1c2FibGVXICogMC4xMSkpLFxuICAgICAgZWFydGhZOiBjZW50ZXJZICsgc3ByZWFkWSAqIDAuMzUsXG4gICAgICB1bml0U2NhbGUsXG4gICAgfTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgod2lkdGggLyAyMDQ4LCBoZWlnaHQgLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCB5czogUmVjb3JkPENoYW5uZWxJZCwgbnVtYmVyPiA9IHtcbiAgICAgIEE6IHRoaXMubGF5b3V0LnlBLFxuICAgICAgQjogdGhpcy5sYXlvdXQueUIsXG4gICAgICBDOiB0aGlzLmxheW91dC55QyxcbiAgICB9O1xuXG4gICAgY29uc3QgbGFiZWxPZmZzZXQgPSBNYXRoLm1heCgyOCwgMTI4ICogdW5pdFNjYWxlICsgMTApO1xuICAgIGNvbnN0IGNwdVRvcE9mZnNldCA9IE1hdGgubWF4KDI0LCA5MiAqIHVuaXRTY2FsZSArIDEyKTtcbiAgICBjb25zdCBjcHVCb3RPZmZzZXQgPSBNYXRoLm1heCgyNCwgOTIgKiB1bml0U2NhbGUgKyAxNCk7XG5cbiAgICBmb3IgKGNvbnN0IGNoIG9mIENIQU5ORUxTKSB7XG4gICAgICB0aGlzLmNwdVNwcml0ZXNbY2hdLnNldFBvc2l0aW9uKGNwdVgsIHlzW2NoXSkuc2V0U2NhbGUodW5pdFNjYWxlKTtcbiAgICAgIHRoaXMuY3B1TGFiZWxzW2NoXS5zZXRQb3NpdGlvbihjcHVYLCB5c1tjaF0gLSBjcHVUb3BPZmZzZXQpO1xuICAgICAgdGhpcy5jcHVCaXRMYWJlbHNbY2hdLnNldFBvc2l0aW9uKGNwdVgsIHlzW2NoXSArIGNwdUJvdE9mZnNldCk7XG4gICAgfVxuXG4gICAgdGhpcy52b3RlclNwcml0ZS5zZXRQb3NpdGlvbih2b3RlclgsIGNlbnRlclkpLnNldFNjYWxlKHVuaXRTY2FsZSAqIDEuMTgpO1xuICAgIHRoaXMudm90ZXJMYWJlbC5zZXRQb3NpdGlvbih2b3RlclgsIGNlbnRlclkgKyBsYWJlbE9mZnNldCAqIDEuMTIpO1xuXG4gICAgdGhpcy53YXRjaGRvZ1Nwcml0ZS5zZXRQb3NpdGlvbih3YXRjaGRvZ1gsIGNlbnRlclkpLnNldFNjYWxlKHVuaXRTY2FsZSAqIDEuMDUpO1xuICAgIHRoaXMud2F0Y2hkb2dMYWJlbC5zZXRQb3NpdGlvbih3YXRjaGRvZ1gsIGNlbnRlclkgKyBsYWJlbE9mZnNldCAqIDEuMDYpO1xuXG4gICAgdGhpcy5zY2llbmNlU3ByaXRlLnNldFBvc2l0aW9uKHJpZ2h0WCwgdGhpcy5sYXlvdXQuc2NpZW5jZVkpLnNldFNjYWxlKHVuaXRTY2FsZSAqIDEuMDIpO1xuICAgIHRoaXMuc2NpZW5jZUxhYmVsLnNldFBvc2l0aW9uKHJpZ2h0WCwgdGhpcy5sYXlvdXQuc2NpZW5jZVkgLSBsYWJlbE9mZnNldCAqIDAuODgpO1xuXG4gICAgdGhpcy5hbnRlbm5hU3ByaXRlLnNldFBvc2l0aW9uKHJpZ2h0WCwgdGhpcy5sYXlvdXQuYW50ZW5uYVkpLnNldFNjYWxlKHVuaXRTY2FsZSAqIDAuOTgpO1xuICAgIHRoaXMuYW50ZW5uYUxhYmVsLnNldFBvc2l0aW9uKHJpZ2h0WCwgdGhpcy5sYXlvdXQuYW50ZW5uYVkgKyBsYWJlbE9mZnNldCAqIDEuMDQpO1xuXG4gICAgdGhpcy5lYXJ0aExhYmVsLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LmVhcnRoWCwgdGhpcy5sYXlvdXQuZWFydGhZIC0gMzQpO1xuICAgIHRoaXMuc2FmZU1vZGUudGFyZ2V0QW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5CZXR3ZWVuKFxuICAgICAgcmlnaHRYLFxuICAgICAgdGhpcy5sYXlvdXQuYW50ZW5uYVksXG4gICAgICB0aGlzLmxheW91dC5lYXJ0aFgsXG4gICAgICB0aGlzLmxheW91dC5lYXJ0aFksXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1vZGUobW9kZTogR2FtZU1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2ltUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMudHV0b3JpYWxGaW5pc2hlZCA9IGZhbHNlO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwVGltZXIgPSAwO1xuICAgIHRoaXMudHV0b3JpYWxSYXlTZW50ID0gZmFsc2U7XG5cbiAgICB0aGlzLmNsZWFyRHluYW1pY1Zpc3VhbHMoKTtcbiAgICB0aGlzLnJlc2V0Q2hhbm5lbHMoKTtcblxuICAgIHRoaXMuc3RhdHMgPSB7XG4gICAgICBzY29yZTogMCxcbiAgICAgIHNjaWVuY2U6IDAsXG4gICAgICBpbnRlZ3JpdHk6IDEwMCxcbiAgICAgIGJpdEZsaXBzT3V0dm90ZWQ6IDAsXG4gICAgICBtYW51YWxTY3J1YnM6IDAsXG4gICAgICBjbGVhblJlYm9vdHM6IDAsXG4gICAgICBwaGFzZTogMSxcbiAgICAgIHZpY3Rvcnk6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLnNhZmVNb2RlID0ge1xuICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIGFudGVubmFMb2NrZWQ6IGZhbHNlLFxuICAgICAgYW50ZW5uYUFuZ2xlOiAtMC45LFxuICAgICAgdGFyZ2V0QW5nbGU6IHRoaXMuc2FmZU1vZGUudGFyZ2V0QW5nbGUsXG4gICAgICByZWJvb3RQcm9ncmVzczogMCxcbiAgICAgIHJlYXNvbjogJ0NSSVRJQ0FMIEZBVUxUJyxcbiAgICB9O1xuXG4gICAgdGhpcy5lbWl0VGltZXIgPSAwLjI1O1xuICAgIHRoaXMucmFkaWF0aW9uVGltZXIgPSAyLjY7XG4gICAgdGhpcy5yZWJvb3RTd2VlcCA9IC0xO1xuXG4gICAgaWYgKG1vZGUgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIHRoaXMuY29uZmlnID0ge1xuICAgICAgICB2b3RlckVuYWJsZWQ6IGZhbHNlLFxuICAgICAgICBhdXRvU2NydWJFbmFibGVkOiB0cnVlLFxuICAgICAgICB3YXRjaGRvZ0VuYWJsZWQ6IGZhbHNlLFxuICAgICAgICBhdXRvRWFydGhMb2NrRW5hYmxlZDogZmFsc2UsXG4gICAgICB9O1xuICAgICAgLy8gVHJpZ2dlciBzdGVwIDEgc2NyaXB0ZWQgY29zbWljIHJheSBpbW1lZGlhdGVseVxuICAgICAgdGhpcy5zcGF3bkNvc21pY1JheSgnQicsIHRydWUpO1xuICAgICAgdGhpcy5ob29rcz8ub25UcmlnZ2VyQ29uY2VwdCgnYml0X2ZsaXAnKTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdtaXNzaW9uJykge1xuICAgICAgdGhpcy5jb25maWcgPSB7XG4gICAgICAgIHZvdGVyRW5hYmxlZDogdHJ1ZSxcbiAgICAgICAgYXV0b1NjcnViRW5hYmxlZDogdHJ1ZSxcbiAgICAgICAgd2F0Y2hkb2dFbmFibGVkOiB0cnVlLFxuICAgICAgICBhdXRvRWFydGhMb2NrRW5hYmxlZDogZmFsc2UsXG4gICAgICB9O1xuICAgICAgdGhpcy5yYWRpYXRpb25UaW1lciA9IDIuMjtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2FuZGJveCBMYWJcbiAgICAgIHRoaXMuY29uZmlnID0ge1xuICAgICAgICB2b3RlckVuYWJsZWQ6IHRydWUsXG4gICAgICAgIGF1dG9TY3J1YkVuYWJsZWQ6IHRydWUsXG4gICAgICAgIHdhdGNoZG9nRW5hYmxlZDogdHJ1ZSxcbiAgICAgICAgYXV0b0VhcnRoTG9ja0VuYWJsZWQ6IGZhbHNlLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgICB0aGlzLmhvb2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHVibGljIHJldHVyblRvVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2ltUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhckR5bmFtaWNWaXN1YWxzKCk7XG4gICAgdGhpcy5yZXNldENoYW5uZWxzKCk7XG4gICAgdGhpcy5zYWZlTW9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmNvbmZpZyA9IHtcbiAgICAgIHZvdGVyRW5hYmxlZDogdHJ1ZSxcbiAgICAgIGF1dG9TY3J1YkVuYWJsZWQ6IHRydWUsXG4gICAgICB3YXRjaGRvZ0VuYWJsZWQ6IHRydWUsXG4gICAgICBhdXRvRWFydGhMb2NrRW5hYmxlZDogdHJ1ZSxcbiAgICB9O1xuICAgIHRoaXMuaG9va3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRHluYW1pY1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMuY29zbWljUmF5cykge1xuICAgICAgci5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNvc21pY1JheXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGZsIG9mIHRoaXMuZmxvYXRpbmdMYWJlbHMpIHtcbiAgICAgIGZsLnRleHQuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmZsb2F0aW5nTGFiZWxzID0gW107XG4gICAgdGhpcy5wYWNrZXRzID0gW107XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG4gIH1cblxuICBwcml2YXRlIHJlc2V0Q2hhbm5lbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgd29yZCA9IE5PTUlOQUxfV09SRFNbdGhpcy53b3JkSW5kZXhdO1xuICAgIGZvciAoY29uc3QgY2ggb2YgQ0hBTk5FTFMpIHtcbiAgICAgIHRoaXMuY2hhbm5lbHNbY2hdID0ge1xuICAgICAgICBpZDogY2gsXG4gICAgICAgIGNvcnJ1cHRlZDogZmFsc2UsXG4gICAgICAgIGJpdHM6IHdvcmQsXG4gICAgICAgIHNjcnViVGltZXI6IDAsXG4gICAgICAgIGhpdEZsYXNoOiAwLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlQ29uZmlnKGtleToga2V5b2YgQ2lyY3VpdENvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuY29uZmlnW2tleV0gPSAhdGhpcy5jb25maWdba2V5XTtcbiAgICB0aGlzLmFkZFJpcHBsZShcbiAgICAgIGtleSA9PT0gJ3dhdGNoZG9nRW5hYmxlZCcgPyB0aGlzLmxheW91dC53YXRjaGRvZ1ggOiB0aGlzLmxheW91dC52b3RlclgsXG4gICAgICB0aGlzLmxheW91dC55QixcbiAgICAgIHRoaXMuY29uZmlnW2tleV0gPyAweDM0ZDM5OSA6IDB4OTRhM2I4LFxuICAgICAgNTgsXG4gICAgKTtcblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0dXRvcmlhbCcgJiYgIXRoaXMudHV0b3JpYWxGaW5pc2hlZCkge1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxICYmIGtleSA9PT0gJ3ZvdGVyRW5hYmxlZCcgJiYgdGhpcy5jb25maWcudm90ZXJFbmFibGVkKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsU3RlcCgyKTtcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID09PSAzICYmXG4gICAgICAgIGtleSA9PT0gJ3dhdGNoZG9nRW5hYmxlZCcgJiZcbiAgICAgICAgdGhpcy5jb25maWcud2F0Y2hkb2dFbmFibGVkXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWxTdGVwKDQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaFRlbGVtZXRyeSgpO1xuICAgIHRoaXMuaG9va3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNwdUNsaWNrKGNoOiBDaGFubmVsSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNpbVBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNhZmVNb2RlLmFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLmNoYW5uZWxzW2NoXTtcbiAgICBpZiAoc3RhdGUuY29ycnVwdGVkKSB7XG4gICAgICB0aGlzLnNjcnViQ2hhbm5lbChjaCwgdHJ1ZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1vZGUgPT09ICdzYW5kYm94Jykge1xuICAgICAgdGhpcy5zcGF3bkNvc21pY1JheShjaCwgZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kQ3RybD8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5sYXlvdXQuY3B1WCwgdGhpcy5nZXRDaGFubmVsWShjaCkgLSAxMiwgJ0NIQU5ORUwgTk9NSU5BTCcsICcjN2RkM2ZjJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNjcnViQ2hhbm5lbChjaDogQ2hhbm5lbElkLCBtYW51YWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMuY2hhbm5lbHNbY2hdO1xuICAgIGlmICghc3RhdGUuY29ycnVwdGVkKSByZXR1cm47XG4gICAgc3RhdGUuY29ycnVwdGVkID0gZmFsc2U7XG4gICAgc3RhdGUuYml0cyA9IE5PTUlOQUxfV09SRFNbdGhpcy53b3JkSW5kZXhdO1xuICAgIHN0YXRlLnNjcnViVGltZXIgPSAwLjc7XG5cbiAgICBjb25zdCB5ID0gdGhpcy5nZXRDaGFubmVsWShjaCk7XG4gICAgdGhpcy5hZGRSaXBwbGUodGhpcy5sYXlvdXQuY3B1WCwgeSwgMHgzNGQzOTksIDU0KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgdGhpcy5sYXlvdXQuY3B1WCxcbiAgICAgIHkgLSAxNixcbiAgICAgIG1hbnVhbCA/ICdTQ1JVQkJFRCEgKzUwJyA6ICdBVVRPLVJFUEFJUkVEJyxcbiAgICAgICcjNmVlN2I3JyxcbiAgICApO1xuXG4gICAgaWYgKG1hbnVhbCkge1xuICAgICAgdGhpcy5zb3VuZEN0cmw/LnBsYXlTY3J1YigpO1xuICAgICAgdGhpcy5zdGF0cy5tYW51YWxTY3J1YnMgKz0gMTtcbiAgICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gNTA7XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAndHV0b3JpYWwnICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsU3RlcCgxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgICB0aGlzLmhvb2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHVibGljIGluamVjdEJpdEZsaXAoY2g6IENoYW5uZWxJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2FmZU1vZGUuYWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy5zcGF3bkNvc21pY1JheShjaCwgZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIGluamVjdER1YWxTdG9ybSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNhZmVNb2RlLmFjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuc3Bhd25Db3NtaWNSYXkoJ0EnLCBmYWxzZSk7XG4gICAgdGhpcy5zcGF3bkNvc21pY1JheSgnQycsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2FmZU1vZGUocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYWZlTW9kZS5hY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnNhZmVNb2RlLmFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5zYWZlTW9kZS5hbnRlbm5hTG9ja2VkID0gZmFsc2U7XG4gICAgdGhpcy5zYWZlTW9kZS5hbnRlbm5hQW5nbGUgPSB0aGlzLnNhZmVNb2RlLnRhcmdldEFuZ2xlIC0gMS4zNTtcbiAgICB0aGlzLnNhZmVNb2RlLnJlYm9vdFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnNhZmVNb2RlLnJlYXNvbiA9IHJlYXNvbjtcbiAgICB0aGlzLnNhZmVNb2RlQXV0b1RpbWVyID0gMDtcbiAgICB0aGlzLnBhY2tldHMgPSBbXTtcblxuICAgIHRoaXMuc291bmRDdHJsPy5wbGF5U2FmZU1vZGUoKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMubGF5b3V0LndhdGNoZG9nWCwgdGhpcy5sYXlvdXQueUIgLSAzNiwgJ1NBRkUgTU9ERSBUUklHR0VSRUQhJywgJyNmZGU2OGEnKTtcblxuICAgIGlmICh0aGlzLm1vZGUgIT09ICdzYW5kYm94Jykge1xuICAgICAgdGhpcy5ob29rcz8ub25UcmlnZ2VyQ29uY2VwdCgnc2FmZV9tb2RlJyk7XG4gICAgfVxuICAgIHRoaXMuaG9va3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwdWJsaWMgbG9ja0VhcnRoQW50ZW5uYSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2FmZU1vZGUuYWN0aXZlIHx8IHRoaXMuc2FmZU1vZGUuYW50ZW5uYUxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMuc2FmZU1vZGUuYW50ZW5uYUxvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5zYWZlTW9kZS5hbnRlbm5hQW5nbGUgPSB0aGlzLnNhZmVNb2RlLnRhcmdldEFuZ2xlO1xuICAgIHRoaXMuc291bmRDdHJsPy5wbGF5QW50ZW5uYUxvY2soKTtcbiAgICB0aGlzLmFkZFJpcHBsZSh0aGlzLmxheW91dC5yaWdodFgsIHRoaXMubGF5b3V0LmFudGVubmFZLCAweDM4YmRmOCwgNzIpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5sYXlvdXQucmlnaHRYLCB0aGlzLmxheW91dC5hbnRlbm5hWSAtIDI0LCAnRUFSVEggTE9DS0VEIScsICcjN2RkM2ZjJyk7XG4gICAgdGhpcy5ob29rcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVR1dG9yaWFsU3RlcChuZXh0U3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSBuZXh0U3RlcDtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcFRpbWVyID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsUmF5U2VudCA9IGZhbHNlO1xuXG4gICAgY29uc3QgZGVmID0gVFVUT1JJQUxfU1RFUFNbbmV4dFN0ZXBdO1xuICAgIGlmIChkZWY/LmNvbmNlcHRUb1Nob3cpIHtcbiAgICAgIHRoaXMuaG9va3M/Lm9uVHJpZ2dlckNvbmNlcHQoZGVmLmNvbmNlcHRUb1Nob3cpO1xuICAgIH1cblxuICAgIGlmIChuZXh0U3RlcCA9PT0gMikge1xuICAgICAgLy8gU2VuZCBhIHNpbmdsZSBjb3NtaWMgcmF5IHRvIGRlbW9uc3RyYXRlIFRNUiBtYWpvcml0eSB2b3RpbmcgKyBhdXRvLXNjcnViXG4gICAgICB0aGlzLnNwYXduQ29zbWljUmF5KCdBJywgdHJ1ZSk7XG4gICAgfSBlbHNlIGlmIChuZXh0U3RlcCA9PT0gNCkge1xuICAgICAgLy8gVHJpZ2dlciBhIGR1YWwtYml0IHN0b3JtIHNvIFdhdGNoZG9nICsgU2FmZSBNb2RlIGFjdGl2YXRlcyFcbiAgICAgIHRoaXMuc3Bhd25Db3NtaWNSYXkoJ0EnLCB0cnVlKTtcbiAgICAgIHRoaXMuc3Bhd25Db3NtaWNSYXkoJ0MnLCB0cnVlKTtcbiAgICB9XG5cbiAgICB0aGlzLmhvb2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNvc21pY1JheShjaDogQ2hhbm5lbElkLCBpbW1lZGlhdGVJbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXRYID0gdGhpcy5sYXlvdXQuY3B1WDtcbiAgICBjb25zdCB0YXJnZXRZID0gdGhpcy5nZXRDaGFubmVsWShjaCk7XG4gICAgY29uc3Qgc3RhcnRYID0gTWF0aC5tYXgoMTAsIHRhcmdldFggLSAxODApO1xuICAgIGNvbnN0IHN0YXJ0WSA9IE1hdGgubWF4KDEwLCB0YXJnZXRZIC0gMTIwKTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc3RhcnRYLCBzdGFydFksICdjb3NtaWNfcmF5JylcbiAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgIC5zZXRTY2FsZSh0aGlzLmxheW91dC51bml0U2NhbGUgKiAwLjk1KTtcbiAgICBzcHJpdGUuc2V0Um90YXRpb24oUGhhc2VyLk1hdGguQW5nbGUuQmV0d2VlbihzdGFydFgsIHN0YXJ0WSwgdGFyZ2V0WCwgdGFyZ2V0WSkpO1xuXG4gICAgdGhpcy5jb3NtaWNSYXlzLnB1c2goe1xuICAgICAgY2hhbm5lbDogY2gsXG4gICAgICBzdGFydFgsXG4gICAgICBzdGFydFksXG4gICAgICB0YXJnZXRYLFxuICAgICAgdGFyZ2V0WSxcbiAgICAgIHByb2dyZXNzOiBpbW1lZGlhdGVJbXBhY3QgPyAwLjU1IDogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjQ1LFxuICAgICAgc3ByaXRlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUJpdEZsaXBJbXBhY3QoY2g6IENoYW5uZWxJZCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXRlID0gdGhpcy5jaGFubmVsc1tjaF07XG4gICAgY29uc3QgYmFzZVdvcmQgPSBOT01JTkFMX1dPUkRTW3RoaXMud29yZEluZGV4XTtcbiAgICBzdGF0ZS5jb3JydXB0ZWQgPSB0cnVlO1xuICAgIHN0YXRlLmJpdHMgPSBmbGlwT25lQml0KGJhc2VXb3JkKTtcbiAgICBzdGF0ZS5oaXRGbGFzaCA9IDAuODU7XG5cbiAgICBjb25zdCB5ID0gdGhpcy5nZXRDaGFubmVsWShjaCk7XG4gICAgdGhpcy5zb3VuZEN0cmw/LnBsYXlCaXRGbGlwKCk7XG4gICAgdGhpcy5hZGRSaXBwbGUodGhpcy5sYXlvdXQuY3B1WCwgeSwgMHhmNDNmNWUsIDYwKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMubGF5b3V0LmNwdVgsIHkgLSAxNiwgJ0JJVCBGTElQIScsICcjZmRhNGFmJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTIwLCAwLjAwNCk7XG5cbiAgICB0aGlzLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgICB0aGlzLmhvb2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHVibGljIGdldENoYW5uZWxZKGNoOiBDaGFubmVsSWQpOiBudW1iZXIge1xuICAgIGlmIChjaCA9PT0gJ0EnKSByZXR1cm4gdGhpcy5sYXlvdXQueUE7XG4gICAgaWYgKGNoID09PSAnQicpIHJldHVybiB0aGlzLmxheW91dC55QjtcbiAgICByZXR1cm4gdGhpcy5sYXlvdXQueUM7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQwOTE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLmZsb2F0aW5nTGFiZWxzLnB1c2goeyB0ZXh0LCB2eTogLTM0LCBsaWZlOiAwLCBtYXhMaWZlOiAxLjE1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRSaXBwbGUoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIG1heFJhZGl1czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goeyB4LCB5LCByYWRpdXM6IDEwLCBtYXhSYWRpdXMsIGNvbG9yLCBhbHBoYTogMC45IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmNoYW5uZWxzLkE7XG4gICAgY29uc3QgYiA9IHRoaXMuY2hhbm5lbHMuQjtcbiAgICBjb25zdCBjID0gdGhpcy5jaGFubmVscy5DO1xuICAgIGNvbnN0IGNvcnJ1cHRlZENvdW50ID0gKGEuY29ycnVwdGVkID8gMSA6IDApICsgKGIuY29ycnVwdGVkID8gMSA6IDApICsgKGMuY29ycnVwdGVkID8gMSA6IDApO1xuICAgIGNvbnN0IG5vbWluYWwgPSBOT01JTkFMX1dPUkRTW3RoaXMud29yZEluZGV4XTtcblxuICAgIGxldCB2b3RlT3V0cHV0ID0gbm9taW5hbDtcbiAgICBsZXQgdm90ZVN0YXR1czogVGVsZW1ldHJ5U25hcHNob3RbJ3ZvdGVTdGF0dXMnXSA9ICdjbGVhbic7XG4gICAgbGV0IHZvdGVEZXRhaWwgPSAnMy8zIENMRUFOJztcblxuICAgIGlmICghdGhpcy5jb25maWcudm90ZXJFbmFibGVkKSB7XG4gICAgICBpZiAoY29ycnVwdGVkQ291bnQgPiAwKSB7XG4gICAgICAgIHZvdGVPdXRwdXQgPSBmbGlwT25lQml0KG5vbWluYWwpO1xuICAgICAgICB2b3RlU3RhdHVzID0gJ2J5cGFzc2VkJztcbiAgICAgICAgdm90ZURldGFpbCA9ICdWT1RFUiBPRkYgXHUyMDIyIEVSUk9SISc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2b3RlRGV0YWlsID0gJ1ZPVEVSIEJZUEFTU0VEJztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNvcnJ1cHRlZENvdW50ID09PSAwKSB7XG4gICAgICB2b3RlU3RhdHVzID0gJ2NsZWFuJztcbiAgICAgIHZvdGVEZXRhaWwgPSAnMy8zIENMRUFOJztcbiAgICB9IGVsc2UgaWYgKGNvcnJ1cHRlZENvdW50ID09PSAxKSB7XG4gICAgICB2b3RlU3RhdHVzID0gJ21hc2tlZCc7XG4gICAgICB2b3RlRGV0YWlsID0gJzIvMyBPVVRWT1RFRCEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB2b3RlT3V0cHV0ID0gZmxpcE9uZUJpdChub21pbmFsKTtcbiAgICAgIHZvdGVTdGF0dXMgPSAnY3JpdGljYWwnO1xuICAgICAgdm90ZURldGFpbCA9IGAke2NvcnJ1cHRlZENvdW50fS8zIENSSVRJQ0FMIWA7XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0VGVsZW1ldHJ5ID0ge1xuICAgICAgYml0c0E6IGEuYml0cyxcbiAgICAgIGJpdHNCOiBiLmJpdHMsXG4gICAgICBiaXRzQzogYy5iaXRzLFxuICAgICAgY29ycnVwdGVkQTogYS5jb3JydXB0ZWQsXG4gICAgICBjb3JydXB0ZWRCOiBiLmNvcnJ1cHRlZCxcbiAgICAgIGNvcnJ1cHRlZEM6IGMuY29ycnVwdGVkLFxuICAgICAgdm90ZU91dHB1dCxcbiAgICAgIHZvdGVTdGF0dXMsXG4gICAgICB2b3RlRGV0YWlsLFxuICAgIH07XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnNpbVN0ZXAoZHQpO1xuICB9XG5cbiAgcHVibGljIHNpbVN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbVBhdXNlZCkge1xuICAgICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG4gICAgdGhpcy52b3RlckZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy52b3RlckZsYXNoIC0gZHQgKiAyLjIpO1xuICAgIHRoaXMuc2NpZW5jZUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5zY2llbmNlRmxhc2ggLSBkdCAqIDIuMik7XG4gICAgdGhpcy53YXRjaGRvZ1B1bHNlID0gKHRoaXMud2F0Y2hkb2dQdWxzZSArIGR0ICogMS40KSAlIDE7XG4gICAgaWYgKHRoaXMucmVib290U3dlZXAgPj0gMCkge1xuICAgICAgdGhpcy5yZWJvb3RTd2VlcCArPSBkdCAqIDEuNDtcbiAgICAgIGlmICh0aGlzLnJlYm9vdFN3ZWVwID4gMS4yKSB0aGlzLnJlYm9vdFN3ZWVwID0gLTE7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjaCBvZiBDSEFOTkVMUykge1xuICAgICAgdGhpcy5jaGFubmVsc1tjaF0uaGl0Rmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmNoYW5uZWxzW2NoXS5oaXRGbGFzaCAtIGR0ICogMik7XG4gICAgICB0aGlzLmNoYW5uZWxzW2NoXS5zY3J1YlRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jaGFubmVsc1tjaF0uc2NydWJUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUNvc21pY1JheXMoZHQpO1xuICAgIHRoaXMudXBkYXRlUmlwcGxlc0FuZExhYmVscyhkdCk7XG5cbiAgICAvLyBUaXRsZSBhdHRyYWN0IG1vZGU6IGdlbnRsZSBhdXRvbWF0ZWQgcGFja2V0cyArIG9jY2FzaW9uYWwgZGVtbyBiaXQgZmxpcFxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5lbWl0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5lbWl0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmVtaXRUaW1lciA9IDEuNDtcbiAgICAgICAgdGhpcy5lbWl0Q2hhbm5lbEJhdGNoKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJhZGlhdGlvblRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucmFkaWF0aW9uVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnJhZGlhdGlvblRpbWVyID0gNS4yO1xuICAgICAgICBjb25zdCBjaCA9IENIQU5ORUxTW01hdGguZmxvb3IodGhpcy5lbGFwc2VkVGltZSkgJSAzXTtcbiAgICAgICAgdGhpcy5zcGF3bkNvc21pY1JheShjaCwgZmFsc2UpO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVQYWNrZXRzKGR0KTtcbiAgICAgIHRoaXMucmVuZGVyQm9hcmQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyQm9hcmQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQbGF5aW5nIHN0YXRlXG4gICAgaWYgKHRoaXMuc2FmZU1vZGUuYWN0aXZlKSB7XG4gICAgICB0aGlzLnVwZGF0ZVNhZmVNb2RlKGR0KTtcbiAgICAgIHRoaXMucmVuZGVyQm9hcmQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBOb3JtYWwgcGFja2V0IGVtaXNzaW9uXG4gICAgdGhpcy5lbWl0VGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuZW1pdFRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuZW1pdFRpbWVyID0gdGhpcy5tb2RlID09PSAnbWlzc2lvbicgPyAxLjE1IDogMS4zO1xuICAgICAgdGhpcy5lbWl0Q2hhbm5lbEJhdGNoKCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYWNrZXRzKGR0KTtcblxuICAgIC8vIE1vZGUtc3BlY2lmaWMgcmFkaWF0aW9uIHNjaGVkdWxpbmdcbiAgICBpZiAodGhpcy5tb2RlID09PSAnbWlzc2lvbicpIHtcbiAgICAgIHRoaXMudXBkYXRlTWlzc2lvblJhZGlhdGlvbihkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1vZGUgPT09ICd0dXRvcmlhbCcgJiYgIXRoaXMudHV0b3JpYWxGaW5pc2hlZCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiAhdGhpcy50dXRvcmlhbFJheVNlbnQgJiYgdGhpcy50dXRvcmlhbFN0ZXBUaW1lciA+IDIuMikge1xuICAgICAgICB0aGlzLnR1dG9yaWFsUmF5U2VudCA9IHRydWU7XG4gICAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsU3RlcCgzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckJvYXJkKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNhZmVNb2RlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2FmZU1vZGUuYW50ZW5uYUxvY2tlZCkge1xuICAgICAgLy8gR2VudGx5IG9zY2lsbGF0ZSBhbnRlbm5hIHdoaWxlIHNlYXJjaGluZyBmb3IgRWFydGhcbiAgICAgIHRoaXMuc2FmZU1vZGUuYW50ZW5uYUFuZ2xlID1cbiAgICAgICAgdGhpcy5zYWZlTW9kZS50YXJnZXRBbmdsZSAtIDAuOTUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi44KSAqIDAuMzU7XG5cbiAgICAgIGlmICh0aGlzLmNvbmZpZy5hdXRvRWFydGhMb2NrRW5hYmxlZCkge1xuICAgICAgICB0aGlzLnNhZmVNb2RlQXV0b1RpbWVyICs9IGR0O1xuICAgICAgICBpZiAodGhpcy5zYWZlTW9kZUF1dG9UaW1lciA+PSAxLjI1KSB7XG4gICAgICAgICAgdGhpcy5sb2NrRWFydGhBbnRlbm5hKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU21vb3RobHkgYWR2YW5jZSBDbGVhbiBSZWJvb3QgcHJvZ3Jlc3NcbiAgICAgIHRoaXMuc2FmZU1vZGUucmVib290UHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnNhZmVNb2RlLnJlYm9vdFByb2dyZXNzICsgZHQgKiAwLjU4KTtcbiAgICAgIGlmICh0aGlzLnNhZmVNb2RlLnJlYm9vdFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZUNsZWFuUmVib290KCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuaG9va3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlQ2xlYW5SZWJvb3QoKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlTW9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNhZmVNb2RlLnJlYm9vdFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnJlYm9vdFN3ZWVwID0gMDtcbiAgICB0aGlzLnJlc2V0Q2hhbm5lbHMoKTtcbiAgICB0aGlzLnN0YXRzLmNsZWFuUmVib290cyArPSAxO1xuICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gMjAwO1xuICAgIHRoaXMuc291bmRDdHJsPy5wbGF5UmVib290KCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLmxheW91dC52b3RlclgsIHRoaXMubGF5b3V0LnlCIC0gMjgsICdDTEVBTiBSRUJPT1QgQ09NUExFVEUhJywgJyMzNGQzOTknKTtcblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0dXRvcmlhbCcgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxGaW5pc2hlZCA9IHRydWU7XG4gICAgICB0aGlzLmhvb2tzPy5vblR1dG9yaWFsQ29tcGxldGVkKCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoVGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5ob29rcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTWlzc2lvblJhZGlhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gVXBkYXRlIHBoYXNlIGJhc2VkIG9uIHNjaWVuY2UgJVxuICAgIGNvbnN0IHByZXZQaGFzZSA9IHRoaXMuc3RhdHMucGhhc2U7XG4gICAgaWYgKHRoaXMuc3RhdHMuc2NpZW5jZSA+PSA2Nikge1xuICAgICAgdGhpcy5zdGF0cy5waGFzZSA9IDM7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YXRzLnNjaWVuY2UgPj0gMzMpIHtcbiAgICAgIHRoaXMuc3RhdHMucGhhc2UgPSAyO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRzLnBoYXNlID0gMTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdHMucGhhc2UgIT09IHByZXZQaGFzZSkge1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgdGhpcy5sYXlvdXQudm90ZXJYLFxuICAgICAgICB0aGlzLmxheW91dC55QSAtIDI4LFxuICAgICAgICB0aGlzLnN0YXRzLnBoYXNlID09PSAyID8gJ1BIQVNFIDI6IFNPTEFSIFNRVUFMTCEnIDogJ1BIQVNFIDM6IFBMVVRPIFBFQUsgU0NJRU5DRSEnLFxuICAgICAgICAnI2ZiYmYyNCcsXG4gICAgICApO1xuICAgICAgdGhpcy5ob29rcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJhZGlhdGlvblRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnJhZGlhdGlvblRpbWVyIDw9IDApIHtcbiAgICAgIGNvbnN0IGludGVydmFsID0gdGhpcy5zdGF0cy5waGFzZSA9PT0gMSA/IDMuNCA6IHRoaXMuc3RhdHMucGhhc2UgPT09IDIgPyAyLjUgOiAxLjk1O1xuICAgICAgdGhpcy5yYWRpYXRpb25UaW1lciA9IGludGVydmFsO1xuXG4gICAgICBjb25zdCBjbGVhbkNoYW5uZWxzID0gQ0hBTk5FTFMuZmlsdGVyKChjKSA9PiAhdGhpcy5jaGFubmVsc1tjXS5jb3JydXB0ZWQpO1xuICAgICAgY29uc3QgdGFyZ2V0ID1cbiAgICAgICAgY2xlYW5DaGFubmVscy5sZW5ndGggPiAwXG4gICAgICAgICAgPyBjbGVhbkNoYW5uZWxzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNsZWFuQ2hhbm5lbHMubGVuZ3RoKV1cbiAgICAgICAgICA6IENIQU5ORUxTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDMpXTtcblxuICAgICAgdGhpcy5zcGF3bkNvc21pY1JheSh0YXJnZXQsIGZhbHNlKTtcblxuICAgICAgLy8gUGhhc2UgMiAmIDMgb2NjYXNpb25hbCBkdWFsLWJpdCBzdG9ybSFcbiAgICAgIGNvbnN0IGR1YWxDaGFuY2UgPSB0aGlzLnN0YXRzLnBoYXNlID09PSAxID8gMCA6IHRoaXMuc3RhdHMucGhhc2UgPT09IDIgPyAwLjI0IDogMC4zNjtcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZHVhbENoYW5jZSkge1xuICAgICAgICBjb25zdCBvdGhlcnMgPSBDSEFOTkVMUy5maWx0ZXIoKGMpID0+IGMgIT09IHRhcmdldCk7XG4gICAgICAgIGNvbnN0IHNlY29uZCA9IG90aGVyc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBvdGhlcnMubGVuZ3RoKV07XG4gICAgICAgIHRoaXMuc3Bhd25Db3NtaWNSYXkoc2Vjb25kLCBmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0Q2hhbm5lbEJhdGNoKCk6IHZvaWQge1xuICAgIHRoaXMud29yZEluZGV4ID0gKHRoaXMud29yZEluZGV4ICsgMSkgJSBOT01JTkFMX1dPUkRTLmxlbmd0aDtcbiAgICBjb25zdCBiYXNlV29yZCA9IE5PTUlOQUxfV09SRFNbdGhpcy53b3JkSW5kZXhdO1xuXG4gICAgZm9yIChjb25zdCBjaCBvZiBDSEFOTkVMUykge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmNoYW5uZWxzW2NoXTtcbiAgICAgIHN0LmJpdHMgPSBzdC5jb3JydXB0ZWQgPyBmbGlwT25lQml0KGJhc2VXb3JkKSA6IGJhc2VXb3JkO1xuICAgICAgdGhpcy5wYWNrZXRzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0UGFja2V0SWQrKyxcbiAgICAgICAgY2hhbm5lbDogY2gsXG4gICAgICAgIGNvcnJ1cHRlZDogc3QuY29ycnVwdGVkLFxuICAgICAgICBiaXRzOiBzdC5iaXRzLFxuICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgc3BlZWQ6IDAuOTIsXG4gICAgICAgIHNlZ21lbnQ6ICdjcHVfdG9fdm90ZXInLFxuICAgICAgICByZXNvbHZlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoVGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5ob29rcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFja2V0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYXJyaXZlZEJhdGNoZXMgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhY2tldHMpIHtcbiAgICAgIHAucHJvZ3Jlc3MgKz0gcC5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHAucHJvZ3Jlc3MgPj0gMSAmJiAhcC5yZXNvbHZlZCkge1xuICAgICAgICBwLnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgICAgaWYgKHAuc2VnbWVudCA9PT0gJ2NwdV90b192b3RlcicgJiYgcC5jaGFubmVsID09PSAnQicpIHtcbiAgICAgICAgICBhcnJpdmVkQmF0Y2hlcy5hZGQocC5pZCk7XG4gICAgICAgIH0gZWxzZSBpZiAocC5zZWdtZW50ID09PSAndm90ZXJfdG9fd2F0Y2hkb2cnKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVXYXRjaGRvZ0Fycml2YWwocCk7XG4gICAgICAgIH0gZWxzZSBpZiAocC5zZWdtZW50ID09PSAnd2F0Y2hkb2dfdG9fc2NpZW5jZScpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVNjaWVuY2VBcnJpdmFsKHApO1xuICAgICAgICB9IGVsc2UgaWYgKHAuc2VnbWVudCA9PT0gJ3ZvdGVyX3RvX2NwdScgJiYgcC50YXJnZXRDaGFubmVsKSB7XG4gICAgICAgICAgdGhpcy5zY3J1YkNoYW5uZWwocC50YXJnZXRDaGFubmVsLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYXJyaXZlZEJhdGNoZXMuc2l6ZSA+IDApIHtcbiAgICAgIHRoaXMuZXZhbHVhdGVWb3RlckdhdGUoKTtcbiAgICB9XG5cbiAgICB0aGlzLnBhY2tldHMgPSB0aGlzLnBhY2tldHMuZmlsdGVyKChwKSA9PiAhcC5yZXNvbHZlZCk7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlVm90ZXJHYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvcnJ1cHRlZExpc3QgPSBDSEFOTkVMUy5maWx0ZXIoKGMpID0+IHRoaXMuY2hhbm5lbHNbY10uY29ycnVwdGVkKTtcbiAgICBjb25zdCBjb3VudCA9IGNvcnJ1cHRlZExpc3QubGVuZ3RoO1xuICAgIGNvbnN0IG5vbWluYWwgPSBOT01JTkFMX1dPUkRTW3RoaXMud29yZEluZGV4XTtcblxuICAgIGxldCBvdXRDb3JydXB0ZWQgPSBmYWxzZTtcblxuICAgIGlmICghdGhpcy5jb25maWcudm90ZXJFbmFibGVkKSB7XG4gICAgICBvdXRDb3JydXB0ZWQgPSBjb3VudCA+IDA7XG4gICAgfSBlbHNlIGlmIChjb3VudCA9PT0gMCkge1xuICAgICAgb3V0Q29ycnVwdGVkID0gZmFsc2U7XG4gICAgfSBlbHNlIGlmIChjb3VudCA9PT0gMSkge1xuICAgICAgLy8gVE1SIDItdG8tMSBNYWpvcml0eSBWb3RlIVxuICAgICAgb3V0Q29ycnVwdGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnZvdGVyRmxhc2ggPSAxO1xuICAgICAgdGhpcy5hZGRSaXBwbGUodGhpcy5sYXlvdXQudm90ZXJYLCB0aGlzLmxheW91dC55QiwgMHgzOGJkZjgsIDY2KTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc291bmRDdHJsPy5wbGF5Vm90ZVJlcGFpcigpO1xuICAgICAgICB0aGlzLnN0YXRzLmJpdEZsaXBzT3V0dm90ZWQgKz0gMTtcbiAgICAgICAgdGhpcy5zdGF0cy5zY29yZSArPSAxMDA7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5sYXlvdXQudm90ZXJYLCB0aGlzLmxheW91dC55QiAtIDI4LCAnMi8zIE9VVFZPVEVEISArMTAwJywgJyMzOGJkZjgnKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuY29uZmlnLmF1dG9TY3J1YkVuYWJsZWQpIHtcbiAgICAgICAgdGhpcy5wYWNrZXRzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRQYWNrZXRJZCsrLFxuICAgICAgICAgIGNoYW5uZWw6ICdTQ1JVQicsXG4gICAgICAgICAgdGFyZ2V0Q2hhbm5lbDogY29ycnVwdGVkTGlzdFswXSxcbiAgICAgICAgICBjb3JydXB0ZWQ6IGZhbHNlLFxuICAgICAgICAgIGJpdHM6IG5vbWluYWwsXG4gICAgICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICAgICAgc3BlZWQ6IDEuMzUsXG4gICAgICAgICAgc2VnbWVudDogJ3ZvdGVyX3RvX2NwdScsXG4gICAgICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gMiBvciAzIGNoYW5uZWxzIGNvcnJ1cHRlZCAtPiBjcml0aWNhbCBlcnJvciBzbGlwcyBwYXN0IHZvdGVyIVxuICAgICAgb3V0Q29ycnVwdGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMudm90ZXJGbGFzaCA9IDE7XG4gICAgICB0aGlzLmFkZFJpcHBsZSh0aGlzLmxheW91dC52b3RlclgsIHRoaXMubGF5b3V0LnlCLCAweGY0M2Y1ZSwgNzApO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLmxheW91dC52b3RlclgsIHRoaXMubGF5b3V0LnlCIC0gMjgsICdWT1RFUiBPVkVSV0hFTE1FRCEnLCAnI2ZkYTRhZicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucGFja2V0cy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRQYWNrZXRJZCsrLFxuICAgICAgY2hhbm5lbDogJ1ZPVEVEJyxcbiAgICAgIGNvcnJ1cHRlZDogb3V0Q29ycnVwdGVkLFxuICAgICAgYml0czogb3V0Q29ycnVwdGVkID8gZmxpcE9uZUJpdChub21pbmFsKSA6IG5vbWluYWwsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIHNwZWVkOiAxLjI1LFxuICAgICAgc2VnbWVudDogJ3ZvdGVyX3RvX3dhdGNoZG9nJyxcbiAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICB9KTtcblxuICAgIHRoaXMucmVmcmVzaFRlbGVtZXRyeSgpO1xuICAgIHRoaXMuaG9va3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVdhdGNoZG9nQXJyaXZhbChwOiBEYXRhUGFja2V0KTogdm9pZCB7XG4gICAgaWYgKHAuY29ycnVwdGVkKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmNvbmZpZy53YXRjaGRvZ0VuYWJsZWQpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyU2FmZU1vZGUoJ0NSSVRJQ0FMIEVSUk9SIENBVUdIVCBCWSBXQVRDSERPRycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBXYXRjaGRvZyBkaXNhYmxlZCAtPiBjcml0aWNhbCBlcnJvciBoaXRzIHBheWxvYWQhXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm1vZGUgPT09ICdtaXNzaW9uJykge1xuICAgICAgICB0aGlzLmFwcGx5SW50ZWdyaXR5RGFtYWdlKDIyKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm1vZGUgPT09ICdzYW5kYm94Jykge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgIHRoaXMubGF5b3V0LndhdGNoZG9nWCxcbiAgICAgICAgICB0aGlzLmxheW91dC55QiAtIDI0LFxuICAgICAgICAgICdXQVRDSERPRyBPRkYgXHUyMDIyIEZBVUxUIFBBU1NFRCEnLFxuICAgICAgICAgICcjZmRhNGFmJyxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnBhY2tldHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0UGFja2V0SWQrKyxcbiAgICAgIGNoYW5uZWw6ICdWT1RFRCcsXG4gICAgICBjb3JydXB0ZWQ6IHAuY29ycnVwdGVkLFxuICAgICAgYml0czogcC5iaXRzLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBzcGVlZDogMS4zNSxcbiAgICAgIHNlZ21lbnQ6ICd3YXRjaGRvZ190b19zY2llbmNlJyxcbiAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2NpZW5jZUFycml2YWwocDogRGF0YVBhY2tldCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAoIXAuY29ycnVwdGVkKSB7XG4gICAgICB0aGlzLnNjaWVuY2VGbGFzaCA9IDAuODU7XG4gICAgICB0aGlzLnNvdW5kQ3RybD8ucGxheVZvdGVPaygpO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gJ21pc3Npb24nKSB7XG4gICAgICAgIHRoaXMuc3RhdHMuc2NpZW5jZSA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0cy5zY2llbmNlICsgMy40KTtcbiAgICAgICAgdGhpcy5zdGF0cy5zY29yZSArPSAyNTtcbiAgICAgICAgaWYgKHRoaXMuc3RhdHMuc2NpZW5jZSA+PSAxMDApIHtcbiAgICAgICAgICB0aGlzLmZpbmlzaE1pc3Npb24odHJ1ZSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnKSB7XG4gICAgICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gMTA7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWRkUmlwcGxlKHRoaXMubGF5b3V0LnJpZ2h0WCwgdGhpcy5sYXlvdXQuc2NpZW5jZVksIDB4ZjQzZjVlLCA1OCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICB0aGlzLmxheW91dC5yaWdodFgsXG4gICAgICAgIHRoaXMubGF5b3V0LnNjaWVuY2VZIC0gMjIsXG4gICAgICAgICdDT1JSVVBURUQgREFUQSEnLFxuICAgICAgICAnI2ZkYTRhZicsXG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLmhvb2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUludGVncml0eURhbWFnZShhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdHMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0cy5pbnRlZ3JpdHkgLSBhbW91bnQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIwMCwgMC4wMSk7XG4gICAgdGhpcy5zb3VuZEN0cmw/LnBsYXlCaXRGbGlwKCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIHRoaXMubGF5b3V0LnJpZ2h0WCxcbiAgICAgIHRoaXMubGF5b3V0LnNjaWVuY2VZIC0gMjYsXG4gICAgICBgLSR7YW1vdW50fSUgSU5URUdSSVRZIWAsXG4gICAgICAnI2ZkYTRhZicsXG4gICAgKTtcbiAgICBpZiAodGhpcy5zdGF0cy5pbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hNaXNzaW9uKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ob29rcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaE1pc3Npb24odmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnN0YXRzLnZpY3RvcnkgPSB2aWN0b3J5O1xuICAgIGlmICh2aWN0b3J5KSB7XG4gICAgICB0aGlzLnN0YXRzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy5zdGF0cy5pbnRlZ3JpdHkgKiAxMCk7XG4gICAgICB0aGlzLnNvdW5kQ3RybD8ucGxheVZpY3RvcnkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZEN0cmw/LnBsYXlTYWZlTW9kZSgpO1xuICAgIH1cbiAgICB0aGlzLmhvb2tzPy5vbkdhbWVPdmVyKHsgLi4udGhpcy5zdGF0cyB9KTtcbiAgICB0aGlzLmhvb2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb3NtaWNSYXlzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5jb3NtaWNSYXlzKSB7XG4gICAgICByLnByb2dyZXNzICs9IGR0IC8gci5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCByLnByb2dyZXNzKTtcbiAgICAgIHIuc3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIoci5zdGFydFgsIHIudGFyZ2V0WCwgdCksXG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihyLnN0YXJ0WSwgci50YXJnZXRZLCB0KSxcbiAgICAgICk7XG4gICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgIHIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5hcHBseUJpdEZsaXBJbXBhY3Qoci5jaGFubmVsKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5jb3NtaWNSYXlzID0gdGhpcy5jb3NtaWNSYXlzLmZpbHRlcigocikgPT4gci5wcm9ncmVzcyA8IDEpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSaXBwbGVzQW5kTGFiZWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHJwIG9mIHRoaXMucmlwcGxlcykge1xuICAgICAgcnAucmFkaXVzICs9IChycC5tYXhSYWRpdXMgLSBycC5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiA4KTtcbiAgICAgIHJwLmFscGhhIC09IGR0ICogMS42O1xuICAgIH1cbiAgICB0aGlzLnJpcHBsZXMgPSB0aGlzLnJpcHBsZXMuZmlsdGVyKChycCkgPT4gcnAuYWxwaGEgPiAwLjAyKTtcblxuICAgIGZvciAoY29uc3QgZmwgb2YgdGhpcy5mbG9hdGluZ0xhYmVscykge1xuICAgICAgZmwubGlmZSArPSBkdDtcbiAgICAgIGZsLnRleHQueSArPSBmbC52eSAqIGR0O1xuICAgICAgZmwudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gZmwubGlmZSAvIGZsLm1heExpZmUpKTtcbiAgICAgIGlmIChmbC5saWZlID49IGZsLm1heExpZmUpIHtcbiAgICAgICAgZmwudGV4dC5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMgPSB0aGlzLmZsb2F0aW5nTGFiZWxzLmZpbHRlcigoZmwpID0+IGZsLmxpZmUgPCBmbC5tYXhMaWZlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQm9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMudHJhY2VHZnguY2xlYXIoKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyAxLiBEcmF3IGNpcmN1aXQgdHJhY2VzIGJldHdlZW4gbW9kdWxlc1xuICAgIGNvbnN0IHlzOiBSZWNvcmQ8Q2hhbm5lbElkLCBudW1iZXI+ID0geyBBOiBMLnlBLCBCOiBMLnlCLCBDOiBMLnlDIH07XG4gICAgY29uc3QgbWlkWCA9IChMLmNwdVggKyBMLnZvdGVyWCkgKiAwLjU0O1xuXG4gICAgZm9yIChjb25zdCBjaCBvZiBDSEFOTkVMUykge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmNoYW5uZWxzW2NoXTtcbiAgICAgIGNvbnN0IHRyYWNlQ29sb3IgPSBzdC5jb3JydXB0ZWQgPyAweGY0M2Y1ZSA6IDB4MzhiZGY4O1xuICAgICAgY29uc3QgdHJhY2VBbHBoYSA9IHN0LmNvcnJ1cHRlZCA/IDAuODUgOiAwLjQ1O1xuICAgICAgdGhpcy50cmFjZUdmeC5saW5lU3R5bGUoNCwgdHJhY2VDb2xvciwgdHJhY2VBbHBoYSk7XG4gICAgICB0aGlzLnRyYWNlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy50cmFjZUdmeC5tb3ZlVG8oTC5jcHVYLCB5c1tjaF0pO1xuICAgICAgdGhpcy50cmFjZUdmeC5saW5lVG8obWlkWCwgeXNbY2hdKTtcbiAgICAgIHRoaXMudHJhY2VHZngubGluZVRvKEwudm90ZXJYLCBMLnlCKTtcbiAgICAgIHRoaXMudHJhY2VHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFZvdGVyIC0+IFdhdGNoZG9nIHRyYWNlXG4gICAgY29uc3Qgdm90ZXJBY3RpdmVDb2xvciA9IHRoaXMuY29uZmlnLnZvdGVyRW5hYmxlZCA/IDB4MzhiZGY4IDogMHg2NDc0OGI7XG4gICAgdGhpcy50cmFjZUdmeC5saW5lU3R5bGUoNSwgdm90ZXJBY3RpdmVDb2xvciwgMC42KTtcbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVCZXR3ZWVuKEwudm90ZXJYLCBMLnlCLCBMLndhdGNoZG9nWCwgTC55Qik7XG5cbiAgICAvLyBXYXRjaGRvZyAtPiBTY2llbmNlIFBheWxvYWQgdHJhY2VcbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVTdHlsZSg0LCB0aGlzLnNhZmVNb2RlLmFjdGl2ZSA/IDB4NDc1NTY5IDogMHgzNGQzOTksIDAuNTUpO1xuICAgIHRoaXMudHJhY2VHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy50cmFjZUdmeC5tb3ZlVG8oTC53YXRjaGRvZ1gsIEwueUIpO1xuICAgIHRoaXMudHJhY2VHZngubGluZVRvKChMLndhdGNoZG9nWCArIEwucmlnaHRYKSAqIDAuNSwgTC55Qik7XG4gICAgdGhpcy50cmFjZUdmeC5saW5lVG8oKEwud2F0Y2hkb2dYICsgTC5yaWdodFgpICogMC41LCBMLnNjaWVuY2VZKTtcbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVUbyhMLnJpZ2h0WCwgTC5zY2llbmNlWSk7XG4gICAgdGhpcy50cmFjZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBXYXRjaGRvZyAtPiBIaWdoLUdhaW4gQW50ZW5uYSB0cmFjZVxuICAgIHRoaXMudHJhY2VHZngubGluZVN0eWxlKDQsIHRoaXMuc2FmZU1vZGUuYWN0aXZlID8gMHhmYmJmMjQgOiAweDY0NzQ4YiwgdGhpcy5zYWZlTW9kZS5hY3RpdmUgPyAwLjkgOiAwLjQpO1xuICAgIHRoaXMudHJhY2VHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy50cmFjZUdmeC5tb3ZlVG8oTC53YXRjaGRvZ1gsIEwueUIpO1xuICAgIHRoaXMudHJhY2VHZngubGluZVRvKChMLndhdGNoZG9nWCArIEwucmlnaHRYKSAqIDAuNSwgTC55Qik7XG4gICAgdGhpcy50cmFjZUdmeC5saW5lVG8oKEwud2F0Y2hkb2dYICsgTC5yaWdodFgpICogMC41LCBMLmFudGVubmFZKTtcbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVUbyhMLnJpZ2h0WCwgTC5hbnRlbm5hWSk7XG4gICAgdGhpcy50cmFjZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyAyLiBFYXJ0aCBiZWFjb24gJiBhbnRlbm5hIGJlYW1cbiAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweDM4YmRmOCwgMC45NSk7XG4gICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKEwuZWFydGhYLCBMLmVhcnRoWSwgOSk7XG4gICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgMHg3ZGQzZmMsIDAuNTUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNCkgKiAwLjI1KTtcbiAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShMLmVhcnRoWCwgTC5lYXJ0aFksIDE1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDMpICogMik7XG5cbiAgICB0aGlzLmFudGVubmFTcHJpdGUuc2V0Um90YXRpb24odGhpcy5zYWZlTW9kZS5hY3RpdmUgPyB0aGlzLnNhZmVNb2RlLmFudGVubmFBbmdsZSA6IC0wLjM1KTtcblxuICAgIGlmICh0aGlzLnNhZmVNb2RlLmFjdGl2ZSkge1xuICAgICAgY29uc3QgYmVhbUNvbG9yID0gdGhpcy5zYWZlTW9kZS5hbnRlbm5hTG9ja2VkID8gMHgzNGQzOTkgOiAweGZiYmYyNDtcbiAgICAgIGNvbnN0IGJlYW1MZW4gPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKEwucmlnaHRYLCBMLmFudGVubmFZLCBMLmVhcnRoWCwgTC5lYXJ0aFkpO1xuICAgICAgY29uc3QgYnggPSBMLnJpZ2h0WCArIE1hdGguY29zKHRoaXMuc2FmZU1vZGUuYW50ZW5uYUFuZ2xlKSAqIGJlYW1MZW47XG4gICAgICBjb25zdCBieSA9IEwuYW50ZW5uYVkgKyBNYXRoLnNpbih0aGlzLnNhZmVNb2RlLmFudGVubmFBbmdsZSkgKiBiZWFtTGVuO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUodGhpcy5zYWZlTW9kZS5hbnRlbm5hTG9ja2VkID8gNSA6IDMsIGJlYW1Db2xvciwgMC44NSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKEwucmlnaHRYLCBMLmFudGVubmFZLCBieCwgYnkpO1xuICAgIH1cblxuICAgIC8vIDMuIFVwZGF0ZSBtb2R1bGUgdGludHMgJiBsYWJlbHNcbiAgICBmb3IgKGNvbnN0IGNoIG9mIENIQU5ORUxTKSB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuY2hhbm5lbHNbY2hdO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmNwdVNwcml0ZXNbY2hdO1xuICAgICAgaWYgKHN0LmNvcnJ1cHRlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxMCk7XG4gICAgICAgIHNwLnNldFRpbnQocHVsc2UgPiAwLjUgPyAweGZiNzE4NSA6IDB4ZjQzZjVlKTtcbiAgICAgICAgdGhpcy5jcHVCaXRMYWJlbHNbY2hdLnNldFRleHQoYCR7c3QuYml0c30gRVJSYCkuc2V0Q29sb3IoJyNmZWNkZDMnKTtcbiAgICAgIH0gZWxzZSBpZiAoc3Quc2NydWJUaW1lciA+IDApIHtcbiAgICAgICAgc3Auc2V0VGludCgweDZlZTdiNyk7XG4gICAgICAgIHRoaXMuY3B1Qml0TGFiZWxzW2NoXS5zZXRUZXh0KGAke3N0LmJpdHN9IE9LYCkuc2V0Q29sb3IoJyM2ZWU3YjcnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNwLmNsZWFyVGludCgpO1xuICAgICAgICB0aGlzLmNwdUJpdExhYmVsc1tjaF0uc2V0VGV4dChzdC5iaXRzKS5zZXRDb2xvcignIzdkZDNmYycpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy5jb25maWcudm90ZXJFbmFibGVkKSB7XG4gICAgICB0aGlzLnZvdGVyU3ByaXRlLnNldFRpbnQoMHg2NDc0OGIpO1xuICAgICAgdGhpcy52b3RlckxhYmVsLnNldFRleHQoJ1ZPVEVSIChPRkYpJykuc2V0Q29sb3IoJyM5NGEzYjgnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudm90ZXJGbGFzaCA+IDAuMSkge1xuICAgICAgdGhpcy52b3RlclNwcml0ZS5zZXRUaW50KDB4N2RkM2ZjKTtcbiAgICAgIHRoaXMudm90ZXJMYWJlbC5zZXRUZXh0KCdUTVIgVk9URVInKS5zZXRDb2xvcignIzdkZDNmYycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZvdGVyU3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgdGhpcy52b3RlckxhYmVsLnNldFRleHQoJ1RNUiBWT1RFUicpLnNldENvbG9yKCcjZTJlOGYwJyk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmNvbmZpZy53YXRjaGRvZ0VuYWJsZWQpIHtcbiAgICAgIHRoaXMud2F0Y2hkb2dTcHJpdGUuc2V0VGludCgweDY0NzQ4Yik7XG4gICAgICB0aGlzLndhdGNoZG9nTGFiZWwuc2V0VGV4dCgnV0FUQ0hET0cgKE9GRiknKS5zZXRDb2xvcignIzk0YTNiOCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndhdGNoZG9nU3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgdGhpcy53YXRjaGRvZ0xhYmVsLnNldFRleHQoJ1dBVENIRE9HJykuc2V0Q29sb3IodGhpcy5zYWZlTW9kZS5hY3RpdmUgPyAnI2ZkZTY4YScgOiAnI2UyZThmMCcpO1xuICAgICAgLy8gQW5pbWF0ZWQgYW1iZXIgaGVhcnRiZWF0IGFyY1xuICAgICAgY29uc3QgciA9IDEwNSAqIEwudW5pdFNjYWxlO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgdGhpcy5zYWZlTW9kZS5hY3RpdmUgPyAweGZiYmYyNCA6IDB4MzRkMzk5LCAwLjgpO1xuICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZnguYXJjKFxuICAgICAgICBMLndhdGNoZG9nWCxcbiAgICAgICAgTC55QixcbiAgICAgICAgcixcbiAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHRoaXMud2F0Y2hkb2dQdWxzZSxcbiAgICAgICAgZmFsc2UsXG4gICAgICApO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NpZW5jZUZsYXNoID4gMC4xKSB7XG4gICAgICB0aGlzLnNjaWVuY2VTcHJpdGUuc2V0VGludCgweDZlZTdiNyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NpZW5jZVNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBEcmF3IHRyYXZlbGxpbmcgZGF0YSBwYWNrZXRzICYgYXV0by1zY3J1YiBwdWxzZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYWNrZXRzKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFBhY2tldFBvc2l0aW9uKHApO1xuICAgICAgY29uc3QgY29sID1cbiAgICAgICAgcC5jaGFubmVsID09PSAnU0NSVUInID8gMHgzNGQzOTkgOiBwLmNvcnJ1cHRlZCA/IDB4ZjQzZjVlIDogMHgzOGJkZjg7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShjb2wsIDAuMjgpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgMTIpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoY29sLCAxKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDYpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCAyLjUpO1xuICAgIH1cblxuICAgIC8vIDUuIERyYXcgcmlwcGxlc1xuICAgIGZvciAoY29uc3QgcnAgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgzLCBycC5jb2xvciwgcnAuYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUocnAueCwgcnAueSwgcnAucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyA2LiBDbGVhbiByZWJvb3QgZW1lcmFsZCBzd2VlcCB3YXZlXG4gICAgaWYgKHRoaXMucmVib290U3dlZXAgPj0gMCAmJiB0aGlzLnJlYm9vdFN3ZWVwIDw9IDEpIHtcbiAgICAgIGNvbnN0IHN4ID0gUGhhc2VyLk1hdGguTGluZWFyKEwuY3B1WCAtIDYwLCBMLnJpZ2h0WCArIDYwLCB0aGlzLnJlYm9vdFN3ZWVwKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDYsIDB4MzRkMzk5LCAwLjY1ICogKDEgLSB0aGlzLnJlYm9vdFN3ZWVwKSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKHN4LCBMLnlBIC0gNjAsIHN4LCBMLnlDICsgNjApO1xuICAgIH1cblxuICAgIC8vIDcuIFNhZmUtTW9kZSBhbWJlciBhbGVydCBmcmFtZVxuICAgIGlmICh0aGlzLnNhZmVNb2RlLmFjdGl2ZSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjI1ICsgMC4yNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiA2KTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDYsIDB4ZmJiZjI0LCBwdWxzZSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVJlY3QoNCwgNCwgTC53aWR0aCAtIDgsIEwuaGVpZ2h0IC0gOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQYWNrZXRQb3NpdGlvbihwOiBEYXRhUGFja2V0KTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKHAucHJvZ3Jlc3MsIDAsIDEpO1xuXG4gICAgaWYgKHAuc2VnbWVudCA9PT0gJ2NwdV90b192b3RlcicgJiYgcC5jaGFubmVsICE9PSAnVk9URUQnICYmIHAuY2hhbm5lbCAhPT0gJ1NDUlVCJykge1xuICAgICAgY29uc3Qgc3RhcnRZID0gdGhpcy5nZXRDaGFubmVsWShwLmNoYW5uZWwpO1xuICAgICAgY29uc3QgbWlkWCA9IChMLmNwdVggKyBMLnZvdGVyWCkgKiAwLjU0O1xuICAgICAgaWYgKHQgPCAwLjU1KSB7XG4gICAgICAgIGNvbnN0IGx0ID0gdCAvIDAuNTU7XG4gICAgICAgIHJldHVybiB7IHg6IFBoYXNlci5NYXRoLkxpbmVhcihMLmNwdVgsIG1pZFgsIGx0KSwgeTogc3RhcnRZIH07XG4gICAgICB9XG4gICAgICBjb25zdCBsdCA9ICh0IC0gMC41NSkgLyAwLjQ1O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogUGhhc2VyLk1hdGguTGluZWFyKG1pZFgsIEwudm90ZXJYLCBsdCksXG4gICAgICAgIHk6IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFksIEwueUIsIGx0KSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKHAuc2VnbWVudCA9PT0gJ3ZvdGVyX3RvX2NwdScgJiYgcC50YXJnZXRDaGFubmVsKSB7XG4gICAgICBjb25zdCBlbmRZID0gdGhpcy5nZXRDaGFubmVsWShwLnRhcmdldENoYW5uZWwpO1xuICAgICAgY29uc3QgbWlkWCA9IChMLmNwdVggKyBMLnZvdGVyWCkgKiAwLjU0O1xuICAgICAgaWYgKHQgPCAwLjQ1KSB7XG4gICAgICAgIGNvbnN0IGx0ID0gdCAvIDAuNDU7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgeDogUGhhc2VyLk1hdGguTGluZWFyKEwudm90ZXJYLCBtaWRYLCBsdCksXG4gICAgICAgICAgeTogUGhhc2VyLk1hdGguTGluZWFyKEwueUIsIGVuZFksIGx0KSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGx0ID0gKHQgLSAwLjQ1KSAvIDAuNTU7XG4gICAgICByZXR1cm4geyB4OiBQaGFzZXIuTWF0aC5MaW5lYXIobWlkWCwgTC5jcHVYLCBsdCksIHk6IGVuZFkgfTtcbiAgICB9XG5cbiAgICBpZiAocC5zZWdtZW50ID09PSAndm90ZXJfdG9fd2F0Y2hkb2cnKSB7XG4gICAgICByZXR1cm4geyB4OiBQaGFzZXIuTWF0aC5MaW5lYXIoTC52b3RlclgsIEwud2F0Y2hkb2dYLCB0KSwgeTogTC55QiB9O1xuICAgIH1cblxuICAgIC8vIHdhdGNoZG9nX3RvX3NjaWVuY2VcbiAgICBjb25zdCBtaWRYID0gKEwud2F0Y2hkb2dYICsgTC5yaWdodFgpICogMC41O1xuICAgIGlmICh0IDwgMC4zNSkge1xuICAgICAgcmV0dXJuIHsgeDogUGhhc2VyLk1hdGguTGluZWFyKEwud2F0Y2hkb2dYLCBtaWRYLCB0IC8gMC4zNSksIHk6IEwueUIgfTtcbiAgICB9XG4gICAgaWYgKHQgPCAwLjY1KSB7XG4gICAgICByZXR1cm4geyB4OiBtaWRYLCB5OiBQaGFzZXIuTWF0aC5MaW5lYXIoTC55QiwgTC5zY2llbmNlWSwgKHQgLSAwLjM1KSAvIDAuMykgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgeDogUGhhc2VyLk1hdGguTGluZWFyKG1pZFgsIEwucmlnaHRYLCAodCAtIDAuNjUpIC8gMC4zNSksIHk6IEwuc2NpZW5jZVkgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDb25jZXB0SWQsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBDT05DRVBUX09SREVSIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdkc2ZnX3Byb2ZpbGVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U2NpZW5jZTogMCxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9maWxlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgY29uc3QgdmFsaWRDb25jZXB0cyA9IEFycmF5LmlzQXJyYXkocmF3Py5zZWVuQ29uY2VwdHMpXG4gICAgPyByYXcuc2VlbkNvbmNlcHRzLmZpbHRlcigoYyk6IGMgaXMgQ29uY2VwdElkID0+IENPTkNFUFRfT1JERVIuaW5jbHVkZXMoYyBhcyBDb25jZXB0SWQpKVxuICAgIDogW107XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXc/LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5oaWdoU2NvcmUhKSkgOiAwLFxuICAgIGJlc3RTY2llbmNlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5iZXN0U2NpZW5jZSlcbiAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLmZsb29yKHJhdy5iZXN0U2NpZW5jZSEpKSlcbiAgICAgIDogMCxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihyYXc/LnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICBzZWVuQ29uY2VwdHM6IHZhbGlkQ29uY2VwdHMsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUHJvZmlsZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXR0YWNoQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IGdldFNuYXBzaG90KCkgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIENPTkNFUFRfT1JERVIsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vZWR1Y2F0aW9uJztcbmltcG9ydCB7XG4gIENoYW5uZWxJZCxcbiAgQ2lyY3VpdENvbmZpZyxcbiAgQ29uY2VwdElkLFxuICBHYW1lTW9kZSxcbiAgR2FtZVNjcmVlbixcbiAgUnVuU3RhdHMsXG4gIFNhZmVNb2RlU3RhdGUsXG4gIFRlbGVtZXRyeVNuYXBzaG90LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydE1vZGU6IChtb2RlOiBHYW1lTW9kZSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVDb25maWc6IChrZXk6IGtleW9mIENpcmN1aXRDb25maWcpID0+IHZvaWQ7XG4gIG9uSW5qZWN0RmxpcDogKGNoYW5uZWw6IENoYW5uZWxJZCkgPT4gdm9pZDtcbiAgb25JbmplY3REdWFsU3Rvcm06ICgpID0+IHZvaWQ7XG4gIG9uRm9yY2VTYWZlTW9kZTogKCkgPT4gdm9pZDtcbiAgb25FYXJ0aExvY2tDbGljazogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvblNraXBUdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbEFjdGlvbjogKCkgPT4gdm9pZDtcbiAgb25Db25jZXB0Q2xvc2VkOiAoKSA9PiB2b2lkO1xuICBvbk9wZW5Db25jZXB0czogKCkgPT4gdm9pZDtcbiAgb25SZXR1cm5UaXRsZTogKCkgPT4gdm9pZDtcbiAgb25QbGF5Q2xpY2s6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIHRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICBwcml2YXRlIGJvdHRvbURvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWRvY2snKSE7XG4gIHByaXZhdGUgc2FuZGJveFJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzYW5kYm94LXJvdycpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBjb25jZXB0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgc2FmZW1vZGVCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2FmZW1vZGUtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgbW9kZVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1vZGUtcGlsbCcpITtcbiAgcHJpdmF0ZSBzY2llbmNlV3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2llbmNlLW1ldGVyLXdyYXAnKSE7XG4gIHByaXZhdGUgc2NpZW5jZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NpZW5jZS12YWwnKSE7XG4gIHByaXZhdGUgc2NpZW5jZUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NpZW5jZS1iYXInKSE7XG4gIHByaXZhdGUgaW50ZWdyaXR5V3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnRlZ3JpdHktbWV0ZXItd3JhcCcpITtcbiAgcHJpdmF0ZSBpbnRlZ3JpdHlWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWludGVncml0eS12YWwnKSE7XG4gIHByaXZhdGUgaW50ZWdyaXR5QmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1pbnRlZ3JpdHktYmFyJykhO1xuICBwcml2YXRlIHNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWwnKSE7XG4gIHByaXZhdGUgYnRuU3dpdGNoTW9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3dpdGNoLW1vZGUnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICBwcml2YXRlIHRlbGVtQSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlbS1hJykhO1xuICBwcml2YXRlIHRlbGVtQiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlbS1iJykhO1xuICBwcml2YXRlIHRlbGVtQyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlbS1jJykhO1xuICBwcml2YXRlIHRlbGVtVm90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlbS12b3RlJykhO1xuXG4gIHByaXZhdGUgdG9nVm90ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9nLXZvdGVyJykhO1xuICBwcml2YXRlIHRvZ1NjcnViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvZy1zY3J1YicpITtcbiAgcHJpdmF0ZSB0b2dXYXRjaGRvZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2ctd2F0Y2hkb2cnKSE7XG4gIHByaXZhdGUgdG9nU2FmZVNjcmlwdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2ctc2FmZS1zY3JpcHQnKSE7XG5cbiAgcHJpdmF0ZSB0dXRTdGVwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIGJ0blR1dEFjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LWFjdGlvbicpITtcblxuICBwcml2YXRlIHNtVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc20tdGl0bGUnKSE7XG4gIHByaXZhdGUgc21EZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NtLWRlc2MnKSE7XG4gIHByaXZhdGUgc21Qcm9ncmVzc0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbS1wcm9ncmVzcy1iYXInKSE7XG4gIHByaXZhdGUgYnRuRWFydGhMb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lYXJ0aC1sb2NrJykhO1xuXG4gIHByaXZhdGUgZ2xvc3NhcnlUYWJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LXRhYnMnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRhZycpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdEhvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWhvdycpITtcbiAgcHJpdmF0ZSBjb25jZXB0UmVhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWwnKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZUhpZ2hTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1oaWdoLXNjb3JlJykhO1xuICBwcml2YXRlIHRpdGxlQ29udHJvbEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbC1oaW50JykhO1xuXG4gIHByaXZhdGUgZW5kS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1raWNrZXInKSE7XG4gIHByaXZhdGUgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICBwcml2YXRlIGVuZERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKSE7XG4gIHByaXZhdGUgZW5kU2NpZW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2NpZW5jZScpITtcbiAgcHJpdmF0ZSBlbmRPdXR2b3RlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtb3V0dm90ZWQnKSE7XG4gIHByaXZhdGUgZW5kUmVib290cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtcmVib290cycpITtcbiAgcHJpdmF0ZSBlbmRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2NvcmUnKSE7XG5cbiAgcHJpdmF0ZSBjdXJyZW50TW9kZTogR2FtZU1vZGUgPSAndHV0b3JpYWwnO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJIaW50KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGNvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXM7XG4gICAgdGhpcy50aXRsZUNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gY29hcnNlXG4gICAgICA/ICdUYXAgaGFyZHdhcmUgbW9kdWxlcyB0byBzY3J1YiBiaXRzICYgY29uZmlndXJlIGNpcmN1aXRzJ1xuICAgICAgOiAnQ2xpY2sgb3IgdGFwIGhhcmR3YXJlIG1vZHVsZXMgdG8gcmVwYWlyICYgY29uZmlndXJlIGNpcmN1aXRzJztcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXR1dG9yaWFsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TW9kZSgndHV0b3JpYWwnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LW1pc3Npb24nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRNb2RlKCdtaXNzaW9uJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1zYW5kYm94JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TW9kZSgnc2FuZGJveCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Td2l0Y2hNb2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgY29uc3QgbmV4dDogR2FtZU1vZGUgPSB0aGlzLmN1cnJlbnRNb2RlID09PSAnc2FuZGJveCcgPyAnbWlzc2lvbicgOiAnc2FuZGJveCc7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRNb2RlKG5leHQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0cycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25PcGVuQ29uY2VwdHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRTdGF0ZShtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRvZ1ZvdGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblRvZ2dsZUNvbmZpZygndm90ZXJFbmFibGVkJyk7XG4gICAgfSk7XG4gICAgdGhpcy50b2dTY3J1Yi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25Ub2dnbGVDb25maWcoJ2F1dG9TY3J1YkVuYWJsZWQnKTtcbiAgICB9KTtcbiAgICB0aGlzLnRvZ1dhdGNoZG9nLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblRvZ2dsZUNvbmZpZygnd2F0Y2hkb2dFbmFibGVkJyk7XG4gICAgfSk7XG4gICAgdGhpcy50b2dTYWZlU2NyaXB0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblRvZ2dsZUNvbmZpZygnYXV0b0VhcnRoTG9ja0VuYWJsZWQnKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmxpcC1hJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vbkluamVjdEZsaXAoJ0EnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZsaXAtYicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25JbmplY3RGbGlwKCdCJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mbGlwLWMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uSW5qZWN0RmxpcCgnQycpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmxpcC1kdWFsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vbkluamVjdER1YWxTdG9ybSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZm9yY2Utc2FmZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25Gb3JjZVNhZmVNb2RlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkVhcnRoTG9jay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25FYXJ0aExvY2tDbGljaygpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25Ta2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0QWN0aW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblR1dG9yaWFsQWN0aW9uKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmhpZGVDb25jZXB0TW9kYWwoKTtcbiAgICAgIHRoaXMuY2Iub25Db25jZXB0Q2xvc2VkKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZC1yZXRyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydE1vZGUoJ21pc3Npb24nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZC1zYW5kYm94JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TW9kZSgnc2FuZGJveCcpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5kLXRpdGxlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblJldHVyblRpdGxlKCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBpZiAoIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5jYi5vblBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuY2Iub25TdGFydE1vZGUoJ3R1dG9yaWFsJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuY29uY2VwdE92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmNiLm9uUGxheUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5oaWRlQ29uY2VwdE1vZGFsKCk7XG4gICAgICAgICAgdGhpcy5jYi5vbkNvbmNlcHRDbG9zZWQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc2V0TXV0ZWRTdGF0ZShtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gIH1cblxuICBzZXRIaWdoU2NvcmUoaGlnaFNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlSGlnaFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKGhpZ2hTY29yZSk7XG4gIH1cblxuICBzZXRTY3JlZW4oc2NyZWVuOiBHYW1lU2NyZWVuLCBtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudE1vZGUgPSBtb2RlO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG5cbiAgICBjb25zdCBpbkdhbWUgPSBzY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaW5HYW1lKTtcbiAgICB0aGlzLmJvdHRvbURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWluR2FtZSk7XG5cbiAgICBpZiAoaW5HYW1lKSB7XG4gICAgICB0aGlzLnNhbmRib3hSb3cuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgbW9kZSAhPT0gJ3NhbmRib3gnKTtcbiAgICAgIHRoaXMuc2NpZW5jZVdyYXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgbW9kZSA9PT0gJ3NhbmRib3gnKTtcbiAgICAgIHRoaXMuaW50ZWdyaXR5V3JhcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBtb2RlID09PSAnc2FuZGJveCcpO1xuICAgICAgdGhpcy5idG5Td2l0Y2hNb2RlLnRleHRDb250ZW50ID0gbW9kZSA9PT0gJ3NhbmRib3gnID8gJ0ZseWJ5IE1pc3Npb24nIDogJ1NhbmRib3ggTGFiJztcbiAgICAgIHRoaXMudXBkYXRlTW9kZVBpbGwobW9kZSwgZmFsc2UsIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zYWZlbW9kZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGVNb2RlUGlsbChtb2RlOiBHYW1lTW9kZSwgc2FmZU1vZGU6IGJvb2xlYW4sIHBoYXNlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGVQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ3NhbmRib3gnLCAnc2FmZW1vZGUnKTtcbiAgICBpZiAoc2FmZU1vZGUpIHtcbiAgICAgIHRoaXMubW9kZVBpbGwuY2xhc3NMaXN0LmFkZCgnc2FmZW1vZGUnKTtcbiAgICAgIHRoaXMubW9kZVBpbGwudGV4dENvbnRlbnQgPSAnU0FGRSBNT0RFIFx1MjAyMiBSRUJPT1RJTkcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAobW9kZSA9PT0gJ3NhbmRib3gnKSB7XG4gICAgICB0aGlzLm1vZGVQaWxsLmNsYXNzTGlzdC5hZGQoJ3NhbmRib3gnKTtcbiAgICAgIHRoaXMubW9kZVBpbGwudGV4dENvbnRlbnQgPSAnU0FOREJPWCBMQUInO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ3R1dG9yaWFsJykge1xuICAgICAgdGhpcy5tb2RlUGlsbC50ZXh0Q29udGVudCA9ICdJTlRFUkFDVElWRSBUVVRPUklBTCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG5hbWVzID0gWydQSEFTRSAxOiBBUFBST0FDSCcsICdQSEFTRSAyOiBTT0xBUiBTUVVBTEwnLCAnUEhBU0UgMzogUExVVE8gUEVBSyddO1xuICAgICAgdGhpcy5tb2RlUGlsbC50ZXh0Q29udGVudCA9IG5hbWVzW01hdGgubWluKDIsIE1hdGgubWF4KDAsIHBoYXNlIC0gMSkpXTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGVTdGF0cyhzdGF0czogUnVuU3RhdHMpOiB2b2lkIHtcbiAgICBjb25zdCBzY2kgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc3RhdHMuc2NpZW5jZSkpKTtcbiAgICBjb25zdCBpbnRlZyA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBzdGF0cy5pbnRlZ3JpdHkpKSk7XG4gICAgdGhpcy5zY2llbmNlVmFsLnRleHRDb250ZW50ID0gYCR7c2NpfSVgO1xuICAgIHRoaXMuc2NpZW5jZUJhci5zdHlsZS53aWR0aCA9IGAke3NjaX0lYDtcblxuICAgIHRoaXMuaW50ZWdyaXR5VmFsLnRleHRDb250ZW50ID0gYCR7aW50ZWd9JWA7XG4gICAgdGhpcy5pbnRlZ3JpdHlCYXIuc3R5bGUud2lkdGggPSBgJHtpbnRlZ30lYDtcbiAgICB0aGlzLmludGVncml0eUJhci5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgaW50ZWcgPD0gNjAgJiYgaW50ZWcgPiAzMCk7XG4gICAgdGhpcy5pbnRlZ3JpdHlCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnY3JpdCcsIGludGVnIDw9IDMwKTtcblxuICAgIHRoaXMuc2NvcmVWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihzdGF0cy5zY29yZSkpO1xuICB9XG5cbiAgdXBkYXRlQ29uZmlnKGNvbmZpZzogQ2lyY3VpdENvbmZpZywgaGlnaGxpZ2h0S2V5Pzoga2V5b2YgQ2lyY3VpdENvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuc2V0VG9nZ2xlVmlzdWFsKHRoaXMudG9nVm90ZXIsIGNvbmZpZy52b3RlckVuYWJsZWQsIGhpZ2hsaWdodEtleSA9PT0gJ3ZvdGVyRW5hYmxlZCcpO1xuICAgIHRoaXMuc2V0VG9nZ2xlVmlzdWFsKHRoaXMudG9nU2NydWIsIGNvbmZpZy5hdXRvU2NydWJFbmFibGVkLCBoaWdobGlnaHRLZXkgPT09ICdhdXRvU2NydWJFbmFibGVkJyk7XG4gICAgdGhpcy5zZXRUb2dnbGVWaXN1YWwodGhpcy50b2dXYXRjaGRvZywgY29uZmlnLndhdGNoZG9nRW5hYmxlZCwgaGlnaGxpZ2h0S2V5ID09PSAnd2F0Y2hkb2dFbmFibGVkJyk7XG4gICAgdGhpcy5zZXRUb2dnbGVWaXN1YWwoXG4gICAgICB0aGlzLnRvZ1NhZmVTY3JpcHQsXG4gICAgICBjb25maWcuYXV0b0VhcnRoTG9ja0VuYWJsZWQsXG4gICAgICBoaWdobGlnaHRLZXkgPT09ICdhdXRvRWFydGhMb2NrRW5hYmxlZCcsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0VG9nZ2xlVmlzdWFsKGVsOiBIVE1MRWxlbWVudCwgb246IGJvb2xlYW4sIGhpZ2hsaWdodDogYm9vbGVhbik6IHZvaWQge1xuICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ29uJywgb24pO1xuICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZ2hsaWdodC1wdWxzZScsIGhpZ2hsaWdodCk7XG4gIH1cblxuICB1cGRhdGVUZWxlbWV0cnkodDogVGVsZW1ldHJ5U25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnRlbGVtQS50ZXh0Q29udGVudCA9IGBBOiAke3QuYml0c0F9YDtcbiAgICB0aGlzLnRlbGVtQS5jbGFzc0xpc3QudG9nZ2xlKCdlcnInLCB0LmNvcnJ1cHRlZEEpO1xuXG4gICAgdGhpcy50ZWxlbUIudGV4dENvbnRlbnQgPSBgQjogJHt0LmJpdHNCfWA7XG4gICAgdGhpcy50ZWxlbUIuY2xhc3NMaXN0LnRvZ2dsZSgnZXJyJywgdC5jb3JydXB0ZWRCKTtcblxuICAgIHRoaXMudGVsZW1DLnRleHRDb250ZW50ID0gYEM6ICR7dC5iaXRzQ31gO1xuICAgIHRoaXMudGVsZW1DLmNsYXNzTGlzdC50b2dnbGUoJ2VycicsIHQuY29ycnVwdGVkQyk7XG5cbiAgICB0aGlzLnRlbGVtVm90ZS50ZXh0Q29udGVudCA9IGBWT1RFOiAke3Qudm90ZU91dHB1dH0gKCR7dC52b3RlRGV0YWlsfSlgO1xuICAgIHRoaXMudGVsZW1Wb3RlLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm4nLCAnY3JpdCcpO1xuICAgIGlmICh0LnZvdGVTdGF0dXMgPT09ICdtYXNrZWQnKSB7XG4gICAgICB0aGlzLnRlbGVtVm90ZS5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgfSBlbHNlIGlmICh0LnZvdGVTdGF0dXMgPT09ICdjcml0aWNhbCcgfHwgdC52b3RlU3RhdHVzID09PSAnYnlwYXNzZWQnKSB7XG4gICAgICB0aGlzLnRlbGVtVm90ZS5jbGFzc0xpc3QuYWRkKCdjcml0Jyk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlVHV0b3JpYWwoYWN0aXZlOiBib29sZWFuLCBzdGVwSW5kZXg6IG51bWJlciwgY29tcGxldGVkQmFubmVyPzogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmIChjb21wbGV0ZWRCYW5uZXIpIHtcbiAgICAgIHRoaXMudHV0U3RlcFRhZy50ZXh0Q29udGVudCA9ICdUVVRPUklBTCBDT01QTEVURSEnO1xuICAgICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID1cbiAgICAgICAgJ0F3ZXNvbWUgd29yaywgRmxpZ2h0IEFyY2hpdGVjdCEgWW91IG1hc3RlcmVkIEJpdCBGbGlwcywgVE1SIFZvdGluZywgV2F0Y2hkb2cgVGltZXJzLCBhbmQgU2FmZS1Nb2RlIFJlYm9vdHMuIFJlYWR5IGZvciB0aGUgUGx1dG8gRmx5Ynk/JztcbiAgICAgIHRoaXMuYnRuVHV0QWN0aW9uLnRleHRDb250ZW50ID0gJ0xhdW5jaCBGbHlieSBNaXNzaW9uJztcbiAgICAgIHRoaXMuYnRuVHV0QWN0aW9uLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbTWF0aC5taW4oVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSwgTWF0aC5tYXgoMCwgc3RlcEluZGV4KSldO1xuICAgIHRoaXMudHV0U3RlcFRhZy50ZXh0Q29udGVudCA9IHN0ZXAudGFnO1xuICAgIHRoaXMudHV0Qm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICBpZiAoc3RlcC5hY3Rpb25CdXR0b25MYWJlbCkge1xuICAgICAgdGhpcy5idG5UdXRBY3Rpb24udGV4dENvbnRlbnQgPSBzdGVwLmFjdGlvbkJ1dHRvbkxhYmVsO1xuICAgICAgdGhpcy5idG5UdXRBY3Rpb24uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuVHV0QWN0aW9uLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZVNhZmVNb2RlKHN0YXRlOiBTYWZlTW9kZVN0YXRlLCBhdXRvRWFydGhMb2NrOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlbW9kZUJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc3RhdGUuYWN0aXZlKTtcbiAgICBpZiAoIXN0YXRlLmFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChzdGF0ZS5yZWJvb3RQcm9ncmVzcyAqIDEwMCk7XG4gICAgdGhpcy5zbVByb2dyZXNzQmFyLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuXG4gICAgaWYgKCFzdGF0ZS5hbnRlbm5hTG9ja2VkKSB7XG4gICAgICB0aGlzLnNtVGl0bGUudGV4dENvbnRlbnQgPSBgU0FGRSBNT0RFOiAke3N0YXRlLnJlYXNvbn1gO1xuICAgICAgdGhpcy5zbURlc2MudGV4dENvbnRlbnQgPSBhdXRvRWFydGhMb2NrXG4gICAgICAgID8gJ0F1dG9ub21vdXMgQXR0aXR1ZGUgU2NyaXB0IHNsZXdpbmcgSGlnaC1HYWluIEFudGVubmEgdG93YXJkIEVhcnRoLi4uJ1xuICAgICAgICA6ICdDbGljay90YXAgdGhlIEhpZ2gtR2FpbiBBbnRlbm5hIG9yIHByZXNzIHRoZSBidXR0b24gdG8gcG9pbnQgYXQgRWFydGggYW5kIGNvbXBsZXRlIHRoZSBDbGVhbiBSZWJvb3QhJztcbiAgICAgIHRoaXMuYnRuRWFydGhMb2NrLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGF1dG9FYXJ0aExvY2spO1xuICAgICAgdGhpcy5idG5FYXJ0aExvY2sudGV4dENvbnRlbnQgPSAnUG9pbnQgQW50ZW5uYSBhdCBFYXJ0aCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc21UaXRsZS50ZXh0Q29udGVudCA9IGBFQVJUSCBMT0NLRUQgXHUyMDE0IENMRUFOIFJFQk9PVCAoJHtwY3R9JSlgO1xuICAgICAgdGhpcy5zbURlc2MudGV4dENvbnRlbnQgPSAnU2NydWJiaW5nIENoYW5uZWxzIEEsIEIsIGFuZCBDIG1lbW9yeSBiYWNrIHRvIG5vbWluYWwgc3RhdGUuLi4nO1xuICAgICAgdGhpcy5idG5FYXJ0aExvY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgc2hvd0NvbmNlcHRNb2RhbChjb25jZXB0SWQ6IENvbmNlcHRJZCwgc2hvd0dsb3NzYXJ5VGFiczogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICB0aGlzLmNvbmNlcHRUYWcudGV4dENvbnRlbnQgPSBlbnRyeS50YWc7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBlbnRyeS50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gZW50cnkuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRIb3cudGV4dENvbnRlbnQgPSBlbnRyeS5ob3dJdFdvcmtzO1xuICAgIHRoaXMuY29uY2VwdFJlYWwudGV4dENvbnRlbnQgPSBlbnRyeS5yZWFsV29ybGQ7XG5cbiAgICBpZiAoc2hvd0dsb3NzYXJ5VGFicykge1xuICAgICAgdGhpcy5nbG9zc2FyeVRhYnMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5VGFicy5pbm5lckhUTUwgPSAnJztcbiAgICAgIGZvciAoY29uc3QgaWQgb2YgQ09OQ0VQVF9PUkRFUikge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGBnbG9zc2FyeS10YWIke2lkID09PSBjb25jZXB0SWQgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBDT05DRVBUU1tpZF0uc2hvcnRMYWJlbDtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuY2Iub25QbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLnNob3dDb25jZXB0TW9kYWwoaWQsIHRydWUpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5nbG9zc2FyeVRhYnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5nbG9zc2FyeVRhYnMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5jb25jZXB0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVDb25jZXB0TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGlzQ29uY2VwdE1vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gIXRoaXMuY29uY2VwdE92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dFbmRTY3JlZW4oc3RhdHM6IFJ1blN0YXRzKTogdm9pZCB7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmIChzdGF0cy52aWN0b3J5KSB7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9ICdIT1JJWk9OLTkgXHUyMDIyIFBMVVRPIEZMWUJZIFNVQ0NFU1MnO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdQRUFLIFNDSUVOQ0UgVFJBTlNNSVRURUQhJztcbiAgICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdZb3VyIHRyaXBsZS1yZWR1bmRhbnQgZmxpZ2h0IHNvZnR3YXJlIHN1cnZpdmVkIGRlZXAtc3BhY2UgcmFkaWF0aW9uIGJpbGxpb25zIG9mIG1pbGVzIGZyb20gRWFydGggYW5kIGJlYW1lZCBiYWNrIDEwMCUgb2YgUGx1dG8gZmx5Ynkgc2NpZW5jZSEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9ICdIT1JJWk9OLTkgXHUyMDIyIFNJR05BTCBMT1NUJztcbiAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSAnU1BBQ0VDUkFGVCBPRkZMSU5FJztcbiAgICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdUb28gbWFueSB1bmNvcnJlY3RlZCBlcnJvcnMgc2xpcHBlZCBwYXN0IHRoZSBhdmlvbmljcyBjaXJjdWl0LiBLZWVwIHRoZSBNYWpvcml0eSBWb3RlciBhbmQgV2F0Y2hkb2cgVGltZXIgYXJtZWQgYW5kIHNjcnViIGR1YWwtYml0IHN0b3JtcyBxdWlja2x5ISc7XG4gICAgfVxuICAgIHRoaXMuZW5kU2NpZW5jZS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdHMuc2NpZW5jZSl9JWA7XG4gICAgdGhpcy5lbmRPdXR2b3RlZC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5iaXRGbGlwc091dHZvdGVkKTtcbiAgICB0aGlzLmVuZFJlYm9vdHMudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdHMuY2xlYW5SZWJvb3RzKTtcbiAgICB0aGlzLmVuZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3Ioc3RhdHMuc2NvcmUpKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMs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
