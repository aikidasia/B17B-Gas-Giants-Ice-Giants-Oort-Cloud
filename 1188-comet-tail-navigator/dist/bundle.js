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

  // ../tmp/pf-build-phaser-shim-CuHn13/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-CuHn13/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/OrbitScene.ts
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

  // src/audioManager.ts
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "comet_tail_nav_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/space_bgm.mp3",
        lock: "assets/audio/sfx_lock.wav",
        spectra: "assets/audio/sfx_spectra.wav",
        flare_warn: "assets/audio/sfx_flare_warn.wav",
        flare_hit: "assets/audio/sfx_flare_hit.wav",
        puzzle_win: "assets/audio/sfx_puzzle_win.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmStarted) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 300 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/orbitPhysics.ts
  var ORBIT_ECCENTRICITY = 0.62;
  function computeOrbitGeometry(width, height) {
    const isPortrait = height > width;
    const topSafe = isPortrait ? 132 : 116;
    const bottomSafe = isPortrait ? 156 : 124;
    const sideSafe = isPortrait ? 54 : 110;
    const usableW = Math.max(200, width - sideSafe * 2);
    const usableH = Math.max(180, height - topSafe - bottomSafe);
    const e = ORBIT_ECCENTRICITY;
    const bOverA = Math.sqrt(1 - e * e);
    let a = Math.min(usableW * 0.38, usableH / (2 * bOverA) * 0.78);
    a = Math.max(90, Math.min(a, 330));
    const b = a * bOverA;
    const c = a * e;
    const cx = width * 0.5 - (isPortrait ? 0 : a * 0.04);
    const cy = topSafe + usableH * 0.52;
    const sunX = cx - c;
    const sunY = cy;
    const perihelionX = cx - a;
    const perihelionY = cy;
    const aphelionX = cx + a;
    const aphelionY = cy;
    const scale = Math.max(0.56, Math.min(1.08, a / 275));
    return {
      width,
      height,
      cx,
      cy,
      a,
      b,
      e,
      c,
      sunX,
      sunY,
      perihelionX,
      perihelionY,
      aphelionX,
      aphelionY,
      scale
    };
  }
  function getOrbitPoint(geom, E) {
    return {
      x: geom.cx + geom.a * Math.cos(E),
      y: geom.cy - geom.b * Math.sin(E)
    };
  }
  function advanceOrbitAngle(E, dt, baseAngularSpeed) {
    const rNorm = 1 + ORBIT_ECCENTRICITY * Math.cos(E);
    const speedMult = 1 / Math.max(0.42, rNorm);
    return wrapAnglePos(E + baseAngularSpeed * speedMult * dt);
  }
  function evaluateCometKinematics(geom, E, solarWindGustOffset) {
    const pos = getOrbitPoint(geom, E);
    const tx = -geom.a * Math.sin(E);
    const ty = -geom.b * Math.cos(E);
    const tLen = Math.hypot(tx, ty) || 1;
    const vx = tx / tLen;
    const vy = ty / tLen;
    const motionAngle = Math.atan2(vy, vx);
    const antiSunAngle = Math.atan2(pos.y - geom.sunY, pos.x - geom.sunX);
    const distanceRatio = (1 + Math.cos(E)) * 0.5;
    const normE = wrapAnglePos(E);
    let phase;
    if (normE >= Math.PI * 0.78 && normE <= Math.PI * 1.24) {
      phase = "perihelion";
    } else if (normE > Math.PI * 1.24 && normE < Math.PI * 1.82) {
      phase = "outbound";
    } else if (normE >= Math.PI * 0.18 && normE < Math.PI * 0.78) {
      phase = "inbound";
    } else {
      phase = "aphelion";
    }
    const targetIonAngle = wrapAngleSigned(antiSunAngle + solarWindGustOffset);
    const ax = Math.cos(antiSunAngle);
    const ay = Math.sin(antiSunAngle);
    const cross = ax * vy - ay * vx;
    const lagSign = cross >= 0 ? -1 : 1;
    const lagMagnitude = 0.34 + (1 - distanceRatio) * 0.16;
    const targetDustAngle = wrapAngleSigned(antiSunAngle + lagSign * lagMagnitude + solarWindGustOffset * 0.35);
    const tailLengthFactor = 0.74 + (1 - distanceRatio) * 0.42;
    return {
      x: pos.x,
      y: pos.y,
      vx,
      vy,
      motionAngle,
      antiSunAngle,
      targetIonAngle,
      targetDustAngle,
      distanceRatio,
      phase,
      tailLengthFactor
    };
  }
  function wrapAnglePos(rad) {
    const twoPi = Math.PI * 2;
    return (rad % twoPi + twoPi) % twoPi;
  }
  function wrapAngleSigned(rad) {
    let a = wrapAnglePos(rad);
    if (a > Math.PI) a -= Math.PI * 2;
    return a;
  }
  function angleDiff(a, b) {
    return wrapAngleSigned(a - b);
  }
  function alignmentPercent(actualAngle, targetAngle) {
    const err = Math.abs(angleDiff(actualAngle, targetAngle));
    const perfectThreshold = 0.12;
    const zeroThreshold = 1.08;
    if (err <= perfectThreshold) return 100;
    if (err >= zeroThreshold) return 0;
    const t = (err - perfectThreshold) / (zeroThreshold - perfectThreshold);
    return Math.round((1 - t) * 100);
  }

  // src/scienceData.ts
  var SCIENCE_CONCEPTS = {
    ion_tail: {
      id: "ion_tail",
      tag: "COMET TAIL #1",
      title: "Blue Ion Tail",
      plainExplanation: "Sunlight strips electrons off gas escaping the comet, creating glowing blue charged gas (ions). Fast solar wind blasts this tail straight away from the Sun like a windsock in a gale!",
      realWorldConnection: "Astronomers look for glowing ionized carbon monoxide (CO+) in blue ion tails to measure how fast the solar wind is blowing across deep space."
    },
    dust_tail: {
      id: "dust_tail",
      tag: "COMET TAIL #2",
      title: "Golden Dust Tail",
      plainExplanation: "As the comet warms, tiny rocky dust grains drift off its icy surface. Gentle sunlight pushes these heavier grains away from the Sun more slowly, so they lag slightly behind and form a sweeping golden curve.",
      realWorldConnection: "Every time Earth crosses a comet\u2019s ancient golden dust trail, those tiny grains burn up in our sky as a meteor shower!"
    },
    solar_wind: {
      id: "solar_wind",
      tag: "SPACE WEATHER",
      title: "Solar Wind",
      plainExplanation: "The Sun constantly blows an invisible stream of super-fast charged particles outward in every direction at over 400 kilometers per second. That wind forces the comet\u2019s Ion Tail to point directly away from the Sun.",
      realWorldConnection: "Spacecraft like the Solar Orbiter and Parker Solar Probe carry plasma sensors to track solar wind gusts that can also trigger auroras on Earth."
    },
    photon_pressure: {
      id: "photon_pressure",
      tag: "LIGHT PHYSICS",
      title: "Photon Pressure",
      plainExplanation: "Even though light has no weight, packets of sunlight (photons) still carry momentum! Billions of photons gently nudge microscopic comet dust away from the Sun into a wide golden arc.",
      realWorldConnection: 'Engineers use the exact same photon pressure to steer real "solar sail" spacecraft across the solar system without burning rocket fuel!'
    },
    coma_spectra: {
      id: "coma_spectra",
      tag: "SPECTROSCOPY",
      title: "Coma Spectra",
      plainExplanation: "A comet\u2019s glowing gas cloud (the coma) shines in specific rainbow wavelengths called a spectrum. Each chemical leaves its own light fingerprint\u2014telling scientists what frozen ingredients are inside.",
      realWorldConnection: "Observatories and comet missions like ESA\u2019s Rosetta use spectrometers to discover water vapor, carbon dioxide, and organic molecules preserved since the birth of our solar system."
    },
    perihelion: {
      id: "perihelion",
      tag: "ORBITAL MILESTONE",
      title: "Perihelion Swing",
      plainExplanation: "Perihelion is the closest point in a comet\u2019s orbit to the Sun. Gravity pulls hardest here, whipping the comet to top speed while intense solar heat makes both tails grow longest and brightest!",
      realWorldConnection: "Because the comet rounds the Sun so quickly at perihelion, the anti-sunward direction swings rapidly\u2014making vector tracking a fast-paced challenge for real mission navigators."
    },
    outbound_tails: {
      id: "outbound_tails",
      tag: "KEY DISCOVERY!",
      title: "Why Tails Point Ahead!",
      plainExplanation: "Look at the motion arrow! The comet is now racing AWAY from the Sun, yet both tails stream straight AHEAD of it. Comet tails are NOT smoke trails behind motion\u2014they are wind socks blown away from the Sun!",
      realWorldConnection: "In the 1500s, astronomers first noticed comet tails always pointed away from the Sun, giving humanity one of the earliest clues that space is filled with solar wind and radiation pressure."
    },
    solar_flare: {
      id: "solar_flare",
      tag: "HAZARD ALERT",
      title: "Magnetic Solar Flare",
      plainExplanation: "When twisted magnetic fields on the Sun snap, they launch a dense shockwave of plasma outward. When a flare slams into a comet, it can kink, scramble, or even temporarily tear off its blue Ion Tail!",
      realWorldConnection: "In 2007, NASA\u2019s STEREO spacecraft famously filmed a solar storm ripping the entire Ion Tail off Comet Encke before the comet quickly grew a brand-new tail."
    }
  };
  var COMA_MOLECULES = [
    {
      formula: "H\u2082O",
      name: "Water Vapor",
      color: 6087167,
      fact: "Frozen water ice sublimates straight into vapor as the comet warms near the Sun."
    },
    {
      formula: "CO\u207A",
      name: "Carbon Monoxide Ion",
      color: 4172287,
      fact: "Glows electric blue in sunlight, giving the straight Ion Tail its signature color!"
    },
    {
      formula: "CN",
      name: "Cyanogen Gas",
      color: 6488020,
      fact: "Emits a bright violet-teal glow in the coma when excited by ultraviolet sunlight."
    },
    {
      formula: "SiO\u2082",
      name: "Silicate Dust",
      color: 16763750,
      fact: "Tiny mineral grains that reflect warm golden sunlight along the curved Dust Tail."
    },
    {
      formula: "CO\u2082",
      name: "Dry Ice Vapor",
      color: 10671359,
      fact: "Frozen carbon dioxide vents in active jets even far out in the chilly outer orbit."
    },
    {
      formula: "Na",
      name: "Sodium Atoms",
      color: 16754253,
      fact: "Bright golden-orange sodium atoms sometimes form a delicate third tail near perihelion."
    }
  ];

  // src/uiManager.ts
  var PHASE_LABELS = {
    inbound: "INBOUND",
    perihelion: "PERIHELION",
    outbound: "OUTBOUND",
    aphelion: "APHELION"
  };
  var UIManager = class {
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudPhase = document.getElementById("hud-phase");
    hudAccuracy = document.getElementById("hud-accuracy");
    hudSpectra = document.getElementById("hud-spectra");
    hudIntegrityFill = document.getElementById("hud-integrity-fill");
    hudScore = document.getElementById("hud-score");
    flareBanner = document.getElementById("flare-banner");
    puzzleBanner = document.getElementById("puzzle-banner");
    puzzleTimer = document.getElementById("puzzle-timer");
    puzzleFill = document.getElementById("puzzle-fill");
    tutorialCard = document.getElementById("tutorial-card");
    tutStepBadge = document.getElementById("tut-step-badge");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutActions = document.getElementById("tut-actions");
    controlHint = document.getElementById("control-hint");
    titleOverlay = document.getElementById("title-overlay");
    titleBest = document.getElementById("title-best");
    btnStart = document.getElementById("btn-start");
    conceptOverlay = document.getElementById("concept-overlay");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptPlain = document.getElementById("concept-plain");
    conceptRealWorld = document.getElementById("concept-realworld");
    btnConceptOk = document.getElementById("btn-concept-ok");
    guideOverlay = document.getElementById("guide-overlay");
    guideSpectra = document.getElementById("guide-spectra");
    guideConcepts = document.getElementById("guide-concepts");
    btnGuide = document.getElementById("btn-guide");
    btnGuideClose = document.getElementById("btn-guide-close");
    gameoverOverlay = document.getElementById("gameover-overlay");
    goEyebrow = document.getElementById("go-eyebrow");
    goTitle = document.getElementById("go-title");
    goSubtitle = document.getElementById("go-subtitle");
    goScore = document.getElementById("go-score");
    goBest = document.getElementById("go-best");
    goSpectra = document.getElementById("go-spectra");
    goPuzzles = document.getElementById("go-puzzles");
    btnRestart = document.getElementById("btn-restart");
    btnSkipTut = document.getElementById("btn-skip-tut");
    btnTutNext = document.getElementById("btn-tut-next");
    btnMute = document.getElementById("btn-mute");
    callbacks;
    isCoarsePointer;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      this.updateControlHint();
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnSkipTut.addEventListener("click", () => this.callbacks.onSkipTutorial());
      this.btnTutNext.addEventListener("click", () => this.callbacks.onFinishTutorial());
      this.btnConceptOk.addEventListener("click", () => this.callbacks.onDismissConcept());
      this.btnGuide.addEventListener("click", () => this.callbacks.onToggleGuide(true));
      this.btnGuideClose.addEventListener("click", () => this.callbacks.onToggleGuide(false));
      this.btnRestart.addEventListener("click", () => this.callbacks.onRestart());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMutedState(muted);
      });
    }
    updateControlHint() {
      if (this.isCoarsePointer) {
        this.controlHint.innerHTML = 'Drag <strong class="cyan">Blue ION</strong> &amp; <strong class="gold">Gold DUST</strong> rings to point tails away from the Sun &bull; Tap glowing prisms to scan';
      } else {
        this.controlHint.innerHTML = 'Drag <strong class="cyan">Blue ION</strong> &amp; <strong class="gold">Gold DUST</strong> rings (or A/D &amp; &larr;/&rarr;) away from the Sun &bull; Click prisms or lock tails to scan';
      }
    }
    setMutedState(muted) {
      this.btnMute.textContent = muted ? "Muted" : "SFX On";
    }
    showTitle(highScore) {
      this.titleOverlay.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.conceptOverlay.classList.add("hidden");
      this.guideOverlay.classList.add("hidden");
      this.gameoverOverlay.classList.add("hidden");
      this.flareBanner.classList.add("hidden");
      this.puzzleBanner.classList.add("hidden");
      if (highScore > 0) {
        this.titleBest.textContent = `Best Score: ${highScore}`;
        this.titleBest.classList.remove("hidden");
      } else {
        this.titleBest.classList.add("hidden");
      }
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.gameoverOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
    }
    updateHUD(snap, puzzle) {
      this.hudPhase.textContent = PHASE_LABELS[snap.phase];
      this.hudPhase.className = "hud-val " + (snap.phase === "perihelion" ? "gold" : snap.phase === "outbound" ? "ok" : "cyan");
      this.hudAccuracy.textContent = `${snap.accuracy}%`;
      this.hudAccuracy.className = "hud-val " + (snap.accuracy >= 80 ? "ok" : snap.accuracy >= 50 ? "gold" : "warn");
      this.hudSpectra.textContent = `${snap.spectraCollected}`;
      this.hudScore.textContent = `${snap.orbit}/${snap.maxOrbits} \xB7 ${snap.score}`;
      const pct = Math.max(0, Math.min(100, snap.integrity));
      this.hudIntegrityFill.style.width = `${pct}%`;
      if (pct < 35) {
        this.hudIntegrityFill.style.background = "linear-gradient(90deg, #ff5b7f, #ff9966)";
      } else if (pct < 65) {
        this.hudIntegrityFill.style.background = "linear-gradient(90deg, #ffcb66, #5ce1ff)";
      } else {
        this.hudIntegrityFill.style.background = "linear-gradient(90deg, #5ef2a5, #5ce1ff)";
      }
      if (snap.flarePhase === "warning") {
        this.flareBanner.textContent = "MAGNETIC SOLAR FLARE INCOMING! BRACE TAIL VECTORS";
        this.flareBanner.classList.remove("hidden");
      } else if (snap.flarePhase === "wave") {
        this.flareBanner.textContent = "SOLAR FLARE IMPACT! REALIGN SCRAMBLED TAILS!";
        this.flareBanner.classList.remove("hidden");
      } else {
        this.flareBanner.classList.add("hidden");
      }
      if (puzzle.active) {
        this.puzzleBanner.classList.remove("hidden");
        this.puzzleTimer.textContent = `${Math.max(0, puzzle.timeRemaining).toFixed(1)}s`;
        this.puzzleFill.style.width = `${Math.round(puzzle.lockProgress * 100)}%`;
      } else {
        this.puzzleBanner.classList.add("hidden");
      }
    }
    showTutorialStep(info) {
      if (!info) {
        this.tutorialCard.classList.add("hidden");
        this.controlHint.classList.remove("hidden");
        return;
      }
      this.tutorialCard.classList.remove("hidden");
      this.controlHint.classList.add("hidden");
      this.tutStepBadge.textContent = `TUTORIAL ${info.step} / ${info.total}`;
      this.tutTitle.textContent = info.title;
      this.tutBody.textContent = info.body;
      if (info.showLaunchButton) {
        this.tutActions.classList.remove("hidden");
      } else {
        this.tutActions.classList.add("hidden");
      }
    }
    showConceptModal(concept) {
      this.conceptTag.textContent = concept.tag;
      this.conceptTitle.textContent = concept.title;
      this.conceptPlain.textContent = concept.plainExplanation;
      this.conceptRealWorld.textContent = concept.realWorldConnection;
      this.conceptOverlay.classList.remove("hidden");
    }
    hideConceptModal() {
      this.conceptOverlay.classList.add("hidden");
    }
    showFieldGuide(unlockedIds, collectedMolecules) {
      this.guideSpectra.innerHTML = "";
      if (collectedMolecules.length === 0) {
        const empty = document.createElement("span");
        empty.style.fontSize = "13px";
        empty.style.color = "#9db8d8";
        empty.textContent = "No coma spectra scanned yet. Lock tails or tap glowing crystals!";
        this.guideSpectra.appendChild(empty);
      } else {
        const counts = /* @__PURE__ */ new Map();
        for (const m of collectedMolecules) {
          const prev = counts.get(m.formula);
          if (prev) prev.count++;
          else counts.set(m.formula, { mol: m, count: 1 });
        }
        for (const { mol, count } of counts.values()) {
          const badge = document.createElement("div");
          badge.className = "spectra-badge";
          badge.textContent = `${mol.formula} ${mol.name} \xD7${count}`;
          this.guideSpectra.appendChild(badge);
        }
      }
      this.guideConcepts.innerHTML = "";
      const list = unlockedIds.length > 0 ? unlockedIds : ["ion_tail", "dust_tail", "solar_wind"];
      for (const id of list) {
        const c = SCIENCE_CONCEPTS[id];
        if (!c) continue;
        const item = document.createElement("div");
        item.className = "guide-item";
        item.innerHTML = `<h4>${c.title}</h4><p>${c.plainExplanation}</p>`;
        this.guideConcepts.appendChild(item);
      }
      this.guideOverlay.classList.remove("hidden");
    }
    hideFieldGuide() {
      this.guideOverlay.classList.add("hidden");
    }
    showGameOver(victory, snap) {
      this.flareBanner.classList.add("hidden");
      this.puzzleBanner.classList.add("hidden");
      this.conceptOverlay.classList.add("hidden");
      this.guideOverlay.classList.add("hidden");
      this.tutorialCard.classList.add("hidden");
      if (victory) {
        this.goEyebrow.textContent = "3 ORBITS CHARTED \xB7 MISSION COMPLETE";
        this.goTitle.textContent = "Master Comet Navigator!";
        this.goSubtitle.textContent = "You tracked both anti-sunward tails through perihelion swings, outbound retreats, and magnetic solar flares\u2014proving comet tails always point away from the Sun!";
      } else {
        this.goEyebrow.textContent = "TELEMETRY SIGNAL LOST";
        this.goTitle.textContent = "Mission Interrupted";
        this.goSubtitle.textContent = "Solar flares scrambled your comet tail alignment! Remember: keep the Blue Ion Tail straight anti-sunward and the Golden Dust Tail curved slightly behind the orbit.";
      }
      this.goScore.textContent = `${snap.score}`;
      this.goBest.textContent = `${snap.highScore}`;
      this.goSpectra.textContent = `${snap.spectraCollected}`;
      this.goPuzzles.textContent = `${snap.puzzlesCompleted}`;
      this.gameoverOverlay.classList.remove("hidden");
    }
  };

  // src/scenes/OrbitScene.ts
  var DEFAULT_PROFILE = {
    schemaVersion: 1,
    highScore: 0,
    bestSpectra: 0,
    completedMissions: 0
  };
  var MAX_ORBITS = 3;
  var OrbitScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    geom;
    bgImage;
    orbitGfx;
    windGfx;
    flareGfx;
    tailGfx;
    particleGfx;
    uiCanvasGfx;
    sunSprite;
    cometSprite;
    periLabel;
    apheLabel;
    motionLabel;
    ionHandleLabel;
    dustHandleLabel;
    // Game State
    screen = "title";
    pausedByModal = false;
    manualPaused = false;
    score = 0;
    profile = { ...DEFAULT_PROFILE };
    integrity = 100;
    orbitNumber = 1;
    prevOrbitE = Math.PI * 0.42;
    orbitE = Math.PI * 0.42;
    // Starts on Inbound approach (top-right moving toward left perihelion)
    prevPhase = "inbound";
    simTime = 0;
    solarWindGustOffset = 0;
    // Player-controlled tail angles (radians)
    playerIonAngle = 0;
    playerDustAngle = 0;
    activeDrag = null;
    ionHandlePos = { x: 0, y: 0 };
    dustHandlePos = { x: 0, y: 0 };
    ionLockedPrev = false;
    dustLockedPrev = false;
    // Interactive Tutorial (0 = inactive/complete, 1..4 = active steps)
    tutorialStep = 0;
    tutorialHoldTimer = 0;
    // Educational Concepts unlocked & queue
    seenConcepts = /* @__PURE__ */ new Set();
    conceptQueue = [];
    activeConcept = null;
    // Spectra collectibles
    spectraNodes = [];
    nextSpectrumId = 1;
    collectedMolecules = [];
    spectraCollected = 0;
    // Perihelion Timed Vector Puzzle
    puzzle = {
      active: false,
      timeRemaining: 0,
      totalTime: 14,
      lockProgress: 0,
      completedThisOrbit: false
    };
    puzzlesCompleted = 0;
    // Magnetic Solar Flare
    flare = {
      phase: "idle",
      timer: 14,
      waveRadius: 0,
      maxRadius: 900,
      hasHitComet: false
    };
    // Particles & ambient streaks
    particles = [];
    windStreaks = [];
    floatingTexts = [];
    particleEmitAccum = 0;
    hudSyncAccum = 0;
    scoreTickAccum = 0;
    // Keyboard cursors
    keys;
    lastKinematics;
    constructor() {
      super({ key: "OrbitScene" });
    }
    init() {
      this.screen = "title";
      this.pausedByModal = false;
      this.manualPaused = false;
      this.activeDrag = null;
      this.particles = [];
      this.floatingTexts = [];
      this.spectraNodes = [];
      this.collectedMolecules = [];
      this.seenConcepts.clear();
      this.conceptQueue = [];
      this.activeConcept = null;
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_bg.png");
      this.load.image("sun", "assets/sprites/sun.png");
      this.load.image("comet_nucleus", "assets/sprites/comet_nucleus.png");
      this.load.image("spectrum_sample", "assets/sprites/spectrum_sample.png");
    }
    create() {
      this.audio = new GameAudio();
      void this.audio.preload();
      this.ui = new UIManager({
        onStart: () => this.startMission(),
        onSkipTutorial: () => this.skipTutorial(),
        onFinishTutorial: () => this.finishTutorial(),
        onDismissConcept: () => this.dismissConceptModal(),
        onToggleGuide: (open) => this.toggleFieldGuide(open),
        onToggleMute: () => this.audio.toggleMute(),
        onRestart: () => this.startMission()
      });
      this.ui.setMutedState(this.audio.isMuted());
      void loadState("comet_profile_v1", DEFAULT_PROFILE).then((saved) => {
        if (saved && typeof saved === "object") {
          this.profile = {
            schemaVersion: 1,
            highScore: Number.isFinite(saved.highScore) ? saved.highScore : 0,
            bestSpectra: Number.isFinite(saved.bestSpectra) ? saved.bestSpectra : 0,
            completedMissions: Number.isFinite(saved.completedMissions) ? saved.completedMissions : 0
          };
          if (this.screen === "title") {
            this.ui.showTitle(this.profile.highScore);
          }
        }
      });
      this.bgImage = this.add.image(0, 0, "space_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.windGfx = this.add.graphics().setDepth(1);
      this.orbitGfx = this.add.graphics().setDepth(2);
      this.flareGfx = this.add.graphics().setDepth(3);
      this.tailGfx = this.add.graphics().setDepth(4);
      this.particleGfx = this.add.graphics().setDepth(5);
      this.sunSprite = this.add.image(0, 0, "sun").setDepth(6);
      this.cometSprite = this.add.image(0, 0, "comet_nucleus").setDepth(9);
      this.uiCanvasGfx = this.add.graphics().setDepth(10);
      const labelStyle = {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#cfe7ff",
        stroke: "#040a18",
        strokeThickness: 3
      };
      this.periLabel = this.add.text(0, 0, "PERIHELION", {
        ...labelStyle,
        color: "#ffcb66"
      }).setOrigin(0.5, 0).setDepth(7);
      this.apheLabel = this.add.text(0, 0, "APHELION", {
        ...labelStyle,
        color: "#88b4e6"
      }).setOrigin(0.5, 0).setDepth(7);
      this.motionLabel = this.add.text(0, 0, "MOTION", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#9ef5c7",
        stroke: "#040a18",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.ionHandleLabel = this.add.text(0, 0, "ION", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#e8fbff",
        stroke: "#06203c",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.dustHandleLabel = this.add.text(0, 0, "DUST", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#fff6df",
        stroke: "#3a2204",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.initWindStreaks();
      if (this.input.keyboard) {
        this.keys = {
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          q: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
          e: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          j: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.J),
          l: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.L)
        };
      }
      this.input.on("pointerdown", (pointer) => this.handlePointerDown(pointer));
      this.input.on("pointermove", (pointer) => this.handlePointerMove(pointer));
      this.input.on("pointerup", () => {
        this.activeDrag = null;
      });
      this.applyLayout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.lastKinematics = evaluateCometKinematics(this.geom, this.orbitE, 0);
      this.playerIonAngle = this.lastKinematics.targetIonAngle;
      this.playerDustAngle = this.lastKinematics.targetDustAngle;
      this.ui.showTitle(this.profile.highScore);
      this.renderFrame();
    }
    initWindStreaks() {
      this.windStreaks = [];
      for (let i = 0; i < 36; i++) {
        this.windStreaks.push({
          angle: i / 36 * Math.PI * 2 + (Math.random() - 0.5) * 0.14,
          dist: 45 + Math.random() * 520,
          speed: 55 + Math.random() * 55,
          length: 18 + Math.random() * 26,
          alpha: 0.12 + Math.random() * 0.16
        });
      }
    }
    applyLayout(width, height) {
      this.geom = computeOrbitGeometry(width, height);
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      this.sunSprite.setPosition(this.geom.sunX, this.geom.sunY).setScale(0.36 * this.geom.scale);
      this.cometSprite.setScale(0.22 * this.geom.scale);
      this.periLabel.setPosition(this.geom.perihelionX, this.geom.perihelionY + 26 * this.geom.scale);
      this.apheLabel.setPosition(this.geom.aphelionX, this.geom.aphelionY + 22 * this.geom.scale);
      this.flare.maxRadius = Math.hypot(width, height) * 0.85;
      for (const node of this.spectraNodes) {
        if (!node.collected) {
          const pt = this.getSpectrumPosition(node);
          node.sprite.setPosition(pt.x, pt.y).setScale(0.15 * this.geom.scale);
          node.ring.setPosition(pt.x, pt.y);
          node.label.setPosition(pt.x, pt.y + 22 * this.geom.scale);
        }
      }
    }
    // ---- Public Control API (also wired to window.game) ----
    startMission() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("click");
      this.screen = "playing";
      this.pausedByModal = false;
      this.manualPaused = false;
      this.score = 0;
      this.integrity = 100;
      this.orbitNumber = 1;
      this.orbitE = Math.PI * 0.45;
      this.prevOrbitE = this.orbitE;
      this.prevPhase = "inbound";
      this.simTime = 0;
      this.solarWindGustOffset = 0;
      this.spectraCollected = 0;
      this.collectedMolecules = [];
      this.puzzlesCompleted = 0;
      this.particles = [];
      this.clearSpectraNodes();
      this.seenConcepts.clear();
      this.conceptQueue = [];
      this.activeConcept = null;
      this.puzzle = {
        active: false,
        timeRemaining: 0,
        totalTime: 14,
        lockProgress: 0,
        completedThisOrbit: false
      };
      this.flare = {
        phase: "idle",
        timer: 16,
        waveRadius: 0,
        maxRadius: Math.hypot(this.geom.width, this.geom.height) * 0.85,
        hasHitComet: false
      };
      this.lastKinematics = evaluateCometKinematics(this.geom, this.orbitE, 0);
      this.tutorialStep = 1;
      this.tutorialHoldTimer = 0;
      this.playerIonAngle = wrapAngleSigned(this.lastKinematics.targetIonAngle + 0.72);
      this.playerDustAngle = wrapAngleSigned(this.lastKinematics.targetDustAngle + 0.95);
      this.ionLockedPrev = false;
      this.dustLockedPrev = false;
      this.ui.showPlaying();
      this.ui.showTutorialStep(this.getTutorialStepInfo(1));
      this.syncHUD();
    }
    skipTutorial() {
      this.audio.playSfx("click");
      this.finishTutorial();
    }
    finishTutorial() {
      this.tutorialStep = 0;
      this.ui.showTutorialStep(null);
      this.seenConcepts.add("ion_tail");
      this.seenConcepts.add("dust_tail");
      this.seenConcepts.add("solar_wind");
      this.seenConcepts.add("photon_pressure");
      this.spawnOrbitSpectra();
      this.syncHUD();
    }
    triggerFlareNow() {
      if (this.screen !== "playing") return;
      this.flare.phase = "warning";
      this.flare.timer = 2.4;
      this.flare.waveRadius = 35 * this.geom.scale;
      this.flare.hasHitComet = false;
      this.audio.playSfx("flare_warn");
      this.queueConcept("solar_flare");
    }
    setPaused(paused) {
      this.manualPaused = paused;
    }
    toggleFieldGuide(open) {
      this.audio.playSfx("click");
      if (open) {
        this.pausedByModal = true;
        this.ui.showFieldGuide(Array.from(this.seenConcepts), this.collectedMolecules);
      } else {
        this.ui.hideFieldGuide();
        this.pausedByModal = this.activeConcept !== null;
      }
    }
    queueConcept(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      this.conceptQueue.push(id);
      if (!this.activeConcept && this.screen === "playing") {
        this.showNextConcept();
      }
    }
    showNextConcept() {
      if (this.conceptQueue.length === 0) {
        this.activeConcept = null;
        this.pausedByModal = false;
        return;
      }
      const nextId = this.conceptQueue.shift();
      this.activeConcept = nextId;
      this.pausedByModal = true;
      this.ui.showConceptModal(SCIENCE_CONCEPTS[nextId]);
    }
    dismissConceptModal() {
      this.audio.playSfx("click");
      this.ui.hideConceptModal();
      this.activeConcept = null;
      this.showNextConcept();
    }
    getTutorialStepInfo(step) {
      switch (step) {
        case 1:
          return {
            step: 1,
            total: 4,
            title: "Step 1: Aim the Blue Ion Tail",
            body: "Fast solar wind blows charged blue gas straight away from the Sun. Drag the glowing Blue ION ring (or press A / D) onto the dotted cyan guide line!",
            showLaunchButton: false
          };
        case 2:
          return {
            step: 2,
            total: 4,
            title: "Step 2: Curve the Golden Dust Tail",
            body: "Gentle sunlight (photon pressure) pushes heavier dust away from the Sun, curving slightly behind the comet\u2019s path. Drag the Gold DUST ring (or \u2190 / \u2192) onto the golden arc!",
            showLaunchButton: false
          };
        case 3:
          return {
            step: 3,
            total: 4,
            title: "Step 3: Scan Coma Spectra",
            body: "Glowing crystal prisms hold chemical fingerprints from the comet\u2019s icy coma! Tap/click the floating crystal\u2014or hold both tails locked\u2014to scan it.",
            showLaunchButton: false
          };
        default:
          return {
            step: 4,
            total: 4,
            title: "Step 4: Ready for Perihelion!",
            body: "Keep both tails pointed away from the Sun through Perihelion puzzles, watch them point AHEAD on the outbound leg, and realign fast after Magnetic Solar Flares!",
            showLaunchButton: true
          };
      }
    }
    // ---- Input Handling ----
    handlePointerDown(pointer) {
      if (this.screen !== "playing" || this.pausedByModal) return;
      this.audio.unlockAndStartBgm();
      const px = pointer.x;
      const py = pointer.y;
      for (const node of this.spectraNodes) {
        if (node.collected) continue;
        const dist = import_phaser.default.Math.Distance.Between(px, py, node.sprite.x, node.sprite.y);
        if (dist <= 44) {
          this.collectSpectrum(node);
          return;
        }
      }
      const dIon = import_phaser.default.Math.Distance.Between(px, py, this.ionHandlePos.x, this.ionHandlePos.y);
      const dDust = import_phaser.default.Math.Distance.Between(px, py, this.dustHandlePos.x, this.dustHandlePos.y);
      const grabRadius = 64;
      if (dIon <= grabRadius || dDust <= grabRadius) {
        this.activeDrag = dIon <= dDust ? "ion" : "dust";
        this.updateDragAngle(px, py);
        return;
      }
      const dComet = import_phaser.default.Math.Distance.Between(px, py, this.lastKinematics.x, this.lastKinematics.y);
      if (dComet <= 220 * this.geom.scale) {
        const ptrAngle = Math.atan2(py - this.lastKinematics.y, px - this.lastKinematics.x);
        const errIon = Math.abs(angleDiff(ptrAngle, this.playerIonAngle));
        const errDust = Math.abs(angleDiff(ptrAngle, this.playerDustAngle));
        this.activeDrag = errIon <= errDust ? "ion" : "dust";
        this.updateDragAngle(px, py);
      }
    }
    handlePointerMove(pointer) {
      if (!this.activeDrag || !pointer.isDown || this.screen !== "playing" || this.pausedByModal) return;
      this.updateDragAngle(pointer.x, pointer.y);
    }
    updateDragAngle(px, py) {
      const angle = Math.atan2(py - this.lastKinematics.y, px - this.lastKinematics.x);
      if (this.activeDrag === "ion") {
        this.playerIonAngle = wrapAngleSigned(angle);
      } else if (this.activeDrag === "dust") {
        this.playerDustAngle = wrapAngleSigned(angle);
      }
    }
    pollKeyboardAndGamepad(dt) {
      if (this.screen !== "playing" || this.pausedByModal) return;
      const rotSpeed = 2.45;
      if (this.keys) {
        if (this.keys.a.isDown || this.keys.q.isDown) {
          this.playerIonAngle = wrapAngleSigned(this.playerIonAngle - rotSpeed * dt);
        }
        if (this.keys.d.isDown || this.keys.e.isDown) {
          this.playerIonAngle = wrapAngleSigned(this.playerIonAngle + rotSpeed * dt);
        }
        if (this.keys.left.isDown || this.keys.j.isDown) {
          this.playerDustAngle = wrapAngleSigned(this.playerDustAngle - rotSpeed * dt);
        }
        if (this.keys.right.isDown || this.keys.l.isDown) {
          this.playerDustAngle = wrapAngleSigned(this.playerDustAngle + rotSpeed * dt);
        }
      }
      if (typeof navigator !== "undefined" && navigator.getGamepads) {
        const pads = navigator.getGamepads();
        const pad = pads && pads[0];
        if (pad) {
          const lx = pad.axes[0] ?? 0;
          const ly = pad.axes[1] ?? 0;
          if (Math.hypot(lx, ly) > 0.35) {
            this.playerIonAngle = Math.atan2(ly, lx);
          }
          const rx = pad.axes[2] ?? 0;
          const ry = pad.axes[3] ?? 0;
          if (Math.hypot(rx, ry) > 0.35) {
            this.playerDustAngle = Math.atan2(ry, rx);
          }
        }
      }
    }
    // ---- Main Loop & Deterministic Simulation Step ----
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (dt <= 0) return;
      this.sunSprite.rotation += dt * 0.12;
      this.cometSprite.rotation += dt * 0.35;
      this.updateWindStreaks(dt);
      this.updateFloatingTexts(dt);
      if (this.screen === "title") {
        this.simTime += dt;
        this.orbitE = advanceOrbitAngle(this.orbitE, dt, 0.22);
        this.lastKinematics = evaluateCometKinematics(this.geom, this.orbitE, 0);
        this.playerIonAngle = this.lastKinematics.targetIonAngle;
        this.playerDustAngle = this.lastKinematics.targetDustAngle;
        this.emitAndUpdateParticles(dt, 100, 100);
        this.renderFrame();
        return;
      }
      if (this.screen !== "playing" || this.pausedByModal || this.manualPaused) {
        this.renderFrame();
        return;
      }
      this.pollKeyboardAndGamepad(dt);
      this.simTime += dt;
      const gustAmp = this.tutorialStep > 0 ? 0 : 0.08 + (this.orbitNumber - 1) * 0.04;
      this.solarWindGustOffset = Math.sin(this.simTime * 0.95) * gustAmp;
      if (this.tutorialStep === 0) {
        const baseSpeed = 0.145 + (this.orbitNumber - 1) * 0.025;
        this.prevOrbitE = this.orbitE;
        this.orbitE = advanceOrbitAngle(this.orbitE, dt, baseSpeed);
      }
      this.lastKinematics = evaluateCometKinematics(this.geom, this.orbitE, this.solarWindGustOffset);
      const ionAcc = alignmentPercent(this.playerIonAngle, this.lastKinematics.targetIonAngle);
      const dustAcc = alignmentPercent(this.playerDustAngle, this.lastKinematics.targetDustAngle);
      const avgAcc = Math.round((ionAcc + dustAcc) * 0.5);
      const ionLocked = ionAcc >= 82;
      const dustLocked = dustAcc >= 82;
      if (ionLocked && !this.ionLockedPrev || dustLocked && !this.dustLockedPrev) {
        this.audio.playSfx("lock", { volume: 0.55, jitter: 0.05 });
      }
      this.ionLockedPrev = ionLocked;
      this.dustLockedPrev = dustLocked;
      if (this.tutorialStep > 0) {
        this.updateTutorial(dt, ionAcc, dustAcc);
      } else {
        this.updateOrbitProgression(dt, avgAcc);
        this.updatePerihelionPuzzle(dt, avgAcc);
        this.updateSolarFlare(dt);
        this.updateSpectraNodes(dt, avgAcc);
        this.scoreTickAccum += dt;
        if (this.scoreTickAccum >= 0.25) {
          this.scoreTickAccum -= 0.25;
          if (avgAcc >= 78) {
            this.score += Math.round(4 + (avgAcc - 75) * 0.35);
            this.integrity = Math.min(100, this.integrity + 0.35);
          } else if (avgAcc < 45) {
            const drain = this.flare.phase === "wave" ? 3.2 : this.puzzle.active ? 2.4 : 1.1;
            this.integrity = Math.max(0, this.integrity - drain);
            if (this.integrity <= 0) {
              this.endMission(false);
              return;
            }
          }
        }
      }
      this.emitAndUpdateParticles(dt, ionAcc, dustAcc);
      this.renderFrame();
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.066) {
        this.hudSyncAccum = 0;
        this.syncHUD();
      }
    }
    updateTutorial(dt, ionAcc, dustAcc) {
      if (this.tutorialStep === 1) {
        if (ionAcc >= 80) {
          this.tutorialHoldTimer += dt;
          if (this.tutorialHoldTimer >= 0.45) {
            this.tutorialStep = 2;
            this.tutorialHoldTimer = 0;
            this.audio.playSfx("puzzle_win", { volume: 0.5 });
            this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 34, "ION TAIL LOCKED!", "#5ce1ff");
            this.ui.showTutorialStep(this.getTutorialStepInfo(2));
          }
        } else {
          this.tutorialHoldTimer = 0;
        }
      } else if (this.tutorialStep === 2) {
        if (dustAcc >= 80) {
          this.tutorialHoldTimer += dt;
          if (this.tutorialHoldTimer >= 0.45) {
            this.tutorialStep = 3;
            this.tutorialHoldTimer = 0;
            this.audio.playSfx("puzzle_win", { volume: 0.5 });
            this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 34, "DUST ARC LOCKED!", "#ffcb66");
            this.spawnTutorialSpectrum();
            this.ui.showTutorialStep(this.getTutorialStepInfo(3));
          }
        } else {
          this.tutorialHoldTimer = 0;
        }
      } else if (this.tutorialStep === 3) {
        this.updateSpectraNodes(dt, Math.round((ionAcc + dustAcc) * 0.5));
        if (this.spectraCollected >= 1) {
          this.tutorialStep = 4;
          this.ui.showTutorialStep(this.getTutorialStepInfo(4));
        }
      }
    }
    updateOrbitProgression(_dt, _avgAcc) {
      const phase = this.lastKinematics.phase;
      if (this.prevOrbitE > 5.4 && this.orbitE < 1) {
        this.score += 300;
        this.integrity = Math.min(100, this.integrity + 20);
        this.audio.playSfx("puzzle_win");
        this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 36, `ORBIT ${this.orbitNumber} COMPLETE! +300`, "#5ef2a5");
        if (this.orbitNumber >= MAX_ORBITS) {
          this.endMission(true);
          return;
        }
        this.orbitNumber++;
        this.puzzle.completedThisOrbit = false;
        this.spawnOrbitSpectra();
      }
      if (phase !== this.prevPhase) {
        if (phase === "perihelion") {
          this.queueConcept("perihelion");
          if (!this.puzzle.completedThisOrbit) {
            this.startPerihelionPuzzle();
          }
        } else if (phase === "outbound") {
          this.queueConcept("outbound_tails");
        }
        this.prevPhase = phase;
      }
    }
    startPerihelionPuzzle() {
      this.puzzle = {
        active: true,
        totalTime: Math.max(10, 14 - (this.orbitNumber - 1) * 1.5),
        timeRemaining: Math.max(10, 14 - (this.orbitNumber - 1) * 1.5),
        lockProgress: 0,
        completedThisOrbit: false
      };
    }
    updatePerihelionPuzzle(dt, avgAcc) {
      if (!this.puzzle.active) return;
      this.puzzle.timeRemaining -= dt;
      if (avgAcc >= 80) {
        this.puzzle.lockProgress = Math.min(1, this.puzzle.lockProgress + dt / 2.4);
      } else {
        this.puzzle.lockProgress = Math.max(0, this.puzzle.lockProgress - dt * 0.25);
      }
      if (this.puzzle.lockProgress >= 1) {
        this.puzzle.active = false;
        this.puzzle.completedThisOrbit = true;
        this.puzzlesCompleted++;
        this.score += 250;
        this.integrity = Math.min(100, this.integrity + 15);
        this.audio.playSfx("puzzle_win");
        this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 42, "PERIHELION CALIBRATED! +250", "#ffcb66");
        return;
      }
      if (this.puzzle.timeRemaining <= 0) {
        this.puzzle.active = false;
        this.puzzle.completedThisOrbit = true;
        this.integrity = Math.max(10, this.integrity - 12);
        this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 42, "PERIHELION WINDOW MISSED", "#ff5b7f");
      }
    }
    updateSolarFlare(dt) {
      if (this.flare.phase === "idle") {
        this.flare.timer -= dt;
        if (this.flare.timer <= 0) {
          this.flare.phase = "warning";
          this.flare.timer = 2.6;
          this.flare.waveRadius = 35 * this.geom.scale;
          this.flare.hasHitComet = false;
          this.audio.playSfx("flare_warn");
          this.queueConcept("solar_flare");
        }
      } else if (this.flare.phase === "warning") {
        this.flare.timer -= dt;
        if (this.flare.timer <= 0) {
          this.flare.phase = "wave";
          this.flare.waveRadius = 40 * this.geom.scale;
          this.audio.playSfx("flare_hit");
        }
      } else if (this.flare.phase === "wave") {
        const waveSpeed = 340 * this.geom.scale;
        this.flare.waveRadius += waveSpeed * dt;
        const cometDist = import_phaser.default.Math.Distance.Between(
          this.geom.sunX,
          this.geom.sunY,
          this.lastKinematics.x,
          this.lastKinematics.y
        );
        if (!this.flare.hasHitComet && this.flare.waveRadius >= cometDist) {
          this.flare.hasHitComet = true;
          const dir = Math.random() < 0.5 ? 1 : -1;
          const ionKick = dir * (0.78 + Math.random() * 0.45);
          const dustKick = -dir * (0.65 + Math.random() * 0.42);
          this.playerIonAngle = wrapAngleSigned(this.playerIonAngle + ionKick);
          this.playerDustAngle = wrapAngleSigned(this.playerDustAngle + dustKick);
          this.cameras.main.shake(260, 8e-3);
          this.spawnFloatingText(this.lastKinematics.x, this.lastKinematics.y - 36, "FLARE PUSHBACK! REALIGN!", "#ff5b7f");
        }
        if (this.flare.waveRadius >= this.flare.maxRadius) {
          this.flare.phase = "idle";
          this.flare.timer = Math.max(11, 19 - (this.orbitNumber - 1) * 3);
        }
      }
    }
    // ---- Coma Spectra Collectibles ----
    clearSpectraNodes() {
      for (const node of this.spectraNodes) {
        node.sprite.destroy();
        node.ring.destroy();
        node.label.destroy();
      }
      this.spectraNodes = [];
    }
    spawnTutorialSpectrum() {
      this.clearSpectraNodes();
      this.createSpectrumNode(this.orbitE + 0.18, 44 * this.geom.scale, COMA_MOLECULES[0]);
    }
    spawnOrbitSpectra() {
      this.clearSpectraNodes();
      const angles = [Math.PI * 0.65, Math.PI * 0.96, Math.PI * 1.38, Math.PI * 1.74, Math.PI * 0.22];
      for (let i = 0; i < angles.length; i++) {
        const mol = COMA_MOLECULES[(this.orbitNumber * 2 + i) % COMA_MOLECULES.length];
        const offset = -(18 + i % 2 * 14) * this.geom.scale;
        this.createSpectrumNode(angles[i], offset, mol);
      }
    }
    createSpectrumNode(orbitE, radialOffset, molecule) {
      const id = this.nextSpectrumId++;
      const stubNode = { orbitE, radialOffset };
      const pt = this.getSpectrumPosition(stubNode);
      const ring = this.add.circle(pt.x, pt.y, 24 * this.geom.scale, molecule.color, 0.14).setStrokeStyle(2, molecule.color, 0.85).setDepth(6);
      const sprite = this.add.image(pt.x, pt.y, "spectrum_sample").setScale(0.15 * this.geom.scale).setDepth(7);
      const label = this.add.text(pt.x, pt.y + 22 * this.geom.scale, molecule.formula, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#fff3cf",
        stroke: "#040a18",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(8);
      this.spectraNodes.push({
        id,
        orbitE,
        radialOffset,
        molecule,
        sprite,
        ring,
        label,
        collected: false,
        scanCharge: 0,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }
    getSpectrumPosition(node) {
      const pt = getOrbitPoint(this.geom, node.orbitE);
      const antiAngle = Math.atan2(pt.y - this.geom.sunY, pt.x - this.geom.sunX);
      return {
        x: pt.x + Math.cos(antiAngle) * node.radialOffset,
        y: pt.y + Math.sin(antiAngle) * node.radialOffset
      };
    }
    updateSpectraNodes(dt, avgAcc) {
      for (const node of this.spectraNodes) {
        if (node.collected) continue;
        node.pulsePhase += dt * 3.2;
        const pulse = 1 + Math.sin(node.pulsePhase) * 0.12;
        node.ring.setScale(pulse);
        node.sprite.setScale(0.15 * this.geom.scale * (0.95 + Math.sin(node.pulsePhase) * 0.06));
        const dist = import_phaser.default.Math.Distance.Between(
          this.lastKinematics.x,
          this.lastKinematics.y,
          node.sprite.x,
          node.sprite.y
        );
        if (dist <= 130 * this.geom.scale && avgAcc >= 75) {
          node.scanCharge += dt * 1.65;
          if (node.scanCharge >= 1) {
            this.collectSpectrum(node);
          }
        }
      }
    }
    collectSpectrum(node) {
      if (node.collected) return;
      node.collected = true;
      this.spectraCollected++;
      this.collectedMolecules.push(node.molecule);
      this.score += 120;
      this.integrity = Math.min(100, this.integrity + 8);
      this.audio.playSfx("spectra");
      this.spawnFloatingText(
        node.sprite.x,
        node.sprite.y - 14,
        `${node.molecule.formula} ${node.molecule.name} +120`,
        "#ffcb66"
      );
      node.sprite.destroy();
      node.ring.destroy();
      node.label.destroy();
      if (this.tutorialStep === 0 && !this.seenConcepts.has("coma_spectra")) {
        this.queueConcept("coma_spectra");
      }
      this.syncHUD();
    }
    spawnFloatingText(x, y, message, color) {
      const text = this.add.text(x, y, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#040a18",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(14);
      this.floatingTexts.push({ text, vy: -28, life: 0, maxLife: 1.45 });
    }
    updateFloatingTexts(dt) {
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life += dt;
        ft.text.y += ft.vy * dt;
        ft.text.setAlpha(Math.max(0, 1 - ft.life / ft.maxLife));
        if (ft.life >= ft.maxLife) {
          ft.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
    }
    endMission(victory) {
      this.screen = "gameover";
      this.activeDrag = null;
      this.puzzle.active = false;
      this.flare.phase = "idle";
      const newBest = Math.max(this.profile.highScore, this.score);
      this.profile = {
        schemaVersion: 1,
        highScore: newBest,
        bestSpectra: Math.max(this.profile.bestSpectra, this.spectraCollected),
        completedMissions: this.profile.completedMissions + (victory ? 1 : 0)
      };
      void saveState("comet_profile_v1", this.profile);
      if (victory) {
        this.audio.playSfx("puzzle_win");
      } else {
        this.audio.playSfx("flare_hit");
      }
      this.ui.showGameOver(victory, this.getSnapshot());
    }
    // ---- Particles & Wind Streaks ----
    updateWindStreaks(dt) {
      const maxDist = Math.hypot(this.geom.width, this.geom.height) * 0.65;
      for (const s of this.windStreaks) {
        s.dist += s.speed * dt;
        if (s.dist > maxDist) {
          s.dist = 38 * this.geom.scale;
          s.angle = Math.random() * Math.PI * 2;
        }
      }
    }
    emitAndUpdateParticles(dt, ionAcc, dustAcc) {
      const k = this.lastKinematics;
      const tailLen = 116 * this.geom.scale * k.tailLengthFactor;
      this.particleEmitAccum += dt;
      const emitInterval = 0.022;
      while (this.particleEmitAccum >= emitInterval) {
        this.particleEmitAccum -= emitInterval;
        const ionSpread = (Math.random() - 0.5) * 0.09;
        const ionSpd = (180 + Math.random() * 110) * this.geom.scale;
        this.particles.push({
          x: k.x + (Math.random() - 0.5) * 6,
          y: k.y + (Math.random() - 0.5) * 6,
          vx: Math.cos(this.playerIonAngle + ionSpread) * ionSpd,
          vy: Math.sin(this.playerIonAngle + ionSpread) * ionSpd,
          life: 0,
          maxLife: tailLen / ionSpd * (0.75 + Math.random() * 0.45),
          size: (ionAcc >= 80 ? 3.2 : 2.3) * this.geom.scale,
          kind: "ion"
        });
        const dustSpread = (Math.random() - 0.5) * 0.22;
        const dustSpd = (95 + Math.random() * 65) * this.geom.scale;
        this.particles.push({
          x: k.x + (Math.random() - 0.5) * 8,
          y: k.y + (Math.random() - 0.5) * 8,
          vx: Math.cos(this.playerDustAngle + dustSpread) * dustSpd,
          vy: Math.sin(this.playerDustAngle + dustSpread) * dustSpd,
          life: 0,
          maxLife: tailLen * 0.9 / dustSpd * (0.7 + Math.random() * 0.45),
          size: (dustAcc >= 80 ? 3.6 : 2.5) * this.geom.scale,
          kind: "dust"
        });
      }
      if (this.particles.length > 260) {
        this.particles.splice(0, this.particles.length - 260);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "dust") {
          p.vx -= k.vx * 18 * dt;
          p.vy -= k.vy * 18 * dt;
        }
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    // ---- Rendering ----
    renderFrame() {
      const g = this.geom;
      const k = this.lastKinematics;
      this.cometSprite.setPosition(k.x, k.y);
      this.windGfx.clear();
      for (const s of this.windStreaks) {
        const x1 = g.sunX + Math.cos(s.angle) * s.dist;
        const y1 = g.sunY + Math.sin(s.angle) * s.dist;
        const x2 = g.sunX + Math.cos(s.angle) * (s.dist + s.length * g.scale);
        const y2 = g.sunY + Math.sin(s.angle) * (s.dist + s.length * g.scale);
        this.windGfx.lineStyle(1.4, 7330303, s.alpha);
        this.windGfx.beginPath();
        this.windGfx.moveTo(x1, y1);
        this.windGfx.lineTo(x2, y2);
        this.windGfx.strokePath();
      }
      this.orbitGfx.clear();
      const pulse = 1 + Math.sin(this.simTime * 2.5) * 0.06;
      this.orbitGfx.fillStyle(16755251, 0.11);
      this.orbitGfx.fillCircle(g.sunX, g.sunY, 68 * g.scale * pulse);
      this.orbitGfx.fillStyle(16765557, 0.16);
      this.orbitGfx.fillCircle(g.sunX, g.sunY, 46 * g.scale * pulse);
      this.orbitGfx.lineStyle(2, 5155071, 0.36);
      this.orbitGfx.strokeEllipse(g.cx, g.cy, g.a * 2, g.b * 2);
      this.orbitGfx.fillStyle(16763750, 0.95);
      this.orbitGfx.fillCircle(g.perihelionX, g.perihelionY, 5 * g.scale);
      this.orbitGfx.fillStyle(8173823, 0.75);
      this.orbitGfx.fillCircle(g.aphelionX, g.aphelionY, 4 * g.scale);
      this.orbitGfx.lineStyle(1.2, 16765557, 0.22);
      this.orbitGfx.beginPath();
      this.orbitGfx.moveTo(g.sunX, g.sunY);
      this.orbitGfx.lineTo(k.x, k.y);
      this.orbitGfx.strokePath();
      this.flareGfx.clear();
      if (this.flare.phase === "warning") {
        const warnPulse = 0.5 + 0.5 * Math.sin(this.simTime * 16);
        this.flareGfx.lineStyle(4, 16735103, 0.45 + warnPulse * 0.45);
        this.flareGfx.strokeCircle(g.sunX, g.sunY, (52 + warnPulse * 18) * g.scale);
        this.flareGfx.fillStyle(16735103, 0.14 + warnPulse * 0.12);
        this.flareGfx.fillCircle(g.sunX, g.sunY, 58 * g.scale);
      } else if (this.flare.phase === "wave") {
        this.flareGfx.lineStyle(6, 16735103, 0.78);
        this.flareGfx.strokeCircle(g.sunX, g.sunY, this.flare.waveRadius);
        this.flareGfx.lineStyle(14, 16747084, 0.25);
        this.flareGfx.strokeCircle(g.sunX, g.sunY, Math.max(10, this.flare.waveRadius - 8));
      }
      this.tailGfx.clear();
      const tailLen = 116 * g.scale * k.tailLengthFactor;
      const ionAcc = alignmentPercent(this.playerIonAngle, k.targetIonAngle);
      const dustAcc = alignmentPercent(this.playerDustAngle, k.targetDustAngle);
      if (this.screen === "playing") {
        const guideAlpha = this.tutorialStep > 0 ? 0.78 : Math.max(0.28, 0.55 - (this.orbitNumber - 1) * 0.1);
        this.drawDashedLine(
          this.tailGfx,
          k.x,
          k.y,
          k.x + Math.cos(k.targetIonAngle) * tailLen,
          k.y + Math.sin(k.targetIonAngle) * tailLen,
          6087167,
          guideAlpha,
          2
        );
        this.drawDashedDustArc(this.tailGfx, k.x, k.y, k.targetDustAngle, tailLen * 0.92, k.vx, k.vy, 16763750, guideAlpha);
      }
      const ionEndX = k.x + Math.cos(this.playerIonAngle) * tailLen;
      const ionEndY = k.y + Math.sin(this.playerIonAngle) * tailLen;
      this.ionHandlePos.x = ionEndX;
      this.ionHandlePos.y = ionEndY;
      const ionGlowAlpha = ionAcc >= 80 ? 0.55 : 0.28;
      this.drawIonBeam(this.tailGfx, k.x, k.y, this.playerIonAngle, tailLen, 16 * g.scale, 2795775, ionGlowAlpha * 0.55);
      this.drawIonBeam(this.tailGfx, k.x, k.y, this.playerIonAngle, tailLen * 0.96, 6 * g.scale, 10285823, ionGlowAlpha + 0.3);
      const dustLen = tailLen * 0.92;
      const dustTip = this.drawDustArc(
        this.tailGfx,
        k.x,
        k.y,
        this.playerDustAngle,
        dustLen,
        k.vx,
        k.vy,
        dustAcc >= 80 ? 0.58 : 0.3
      );
      this.dustHandlePos.x = dustTip.x;
      this.dustHandlePos.y = dustTip.y;
      this.particleGfx.clear();
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        const color = p.kind === "ion" ? 8122111 : 16765040;
        this.particleGfx.fillStyle(color, alpha * 0.85);
        this.particleGfx.fillCircle(p.x, p.y, p.size * (0.4 + alpha * 0.6));
      }
      this.uiCanvasGfx.clear();
      const arrowDist = 42 * g.scale;
      const ax1 = k.x + k.vx * (22 * g.scale);
      const ay1 = k.y + k.vy * (22 * g.scale);
      const ax2 = k.x + k.vx * arrowDist;
      const ay2 = k.y + k.vy * arrowDist;
      this.uiCanvasGfx.lineStyle(2.5, 6222501, 0.9);
      this.uiCanvasGfx.beginPath();
      this.uiCanvasGfx.moveTo(ax1, ay1);
      this.uiCanvasGfx.lineTo(ax2, ay2);
      this.uiCanvasGfx.strokePath();
      const headLen = 8 * g.scale;
      this.uiCanvasGfx.fillStyle(6222501, 0.95);
      this.uiCanvasGfx.fillTriangle(
        ax2 + Math.cos(k.motionAngle) * 5,
        ay2 + Math.sin(k.motionAngle) * 5,
        ax2 + Math.cos(k.motionAngle + 2.5) * headLen,
        ay2 + Math.sin(k.motionAngle + 2.5) * headLen,
        ax2 + Math.cos(k.motionAngle - 2.5) * headLen,
        ay2 + Math.sin(k.motionAngle - 2.5) * headLen
      );
      this.motionLabel.setPosition(ax2 + k.vx * 18, ay2 + k.vy * 14).setVisible(this.screen === "playing");
      const showHandles = this.screen === "playing";
      this.ionHandleLabel.setVisible(showHandles);
      this.dustHandleLabel.setVisible(showHandles);
      if (showHandles) {
        const handleR = (this.activeDrag === "ion" ? 22 : 19) * Math.max(0.85, g.scale);
        const ionColor = ionAcc >= 80 ? 6222501 : 6087167;
        this.uiCanvasGfx.fillStyle(400438, 0.85);
        this.uiCanvasGfx.fillCircle(this.ionHandlePos.x, this.ionHandlePos.y, handleR);
        this.uiCanvasGfx.lineStyle(3, ionColor, 0.98);
        this.uiCanvasGfx.strokeCircle(this.ionHandlePos.x, this.ionHandlePos.y, handleR);
        this.ionHandleLabel.setPosition(this.ionHandlePos.x, this.ionHandlePos.y);
        const dustR = (this.activeDrag === "dust" ? 22 : 19) * Math.max(0.85, g.scale);
        const dustColor = dustAcc >= 80 ? 6222501 : 16763750;
        this.uiCanvasGfx.fillStyle(2956037, 0.85);
        this.uiCanvasGfx.fillCircle(this.dustHandlePos.x, this.dustHandlePos.y, dustR);
        this.uiCanvasGfx.lineStyle(3, dustColor, 0.98);
        this.uiCanvasGfx.strokeCircle(this.dustHandlePos.x, this.dustHandlePos.y, dustR);
        this.dustHandleLabel.setPosition(this.dustHandlePos.x, this.dustHandlePos.y);
      }
    }
    drawIonBeam(gfx, sx, sy, angle, length, halfWidth, color, alpha) {
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);
      const ex = sx + Math.cos(angle) * length;
      const ey = sy + Math.sin(angle) * length;
      gfx.fillStyle(color, alpha);
      gfx.beginPath();
      gfx.moveTo(sx + nx * (halfWidth * 0.35), sy + ny * (halfWidth * 0.35));
      gfx.lineTo(ex + nx * halfWidth, ey + ny * halfWidth);
      gfx.lineTo(ex - nx * halfWidth, ey - ny * halfWidth);
      gfx.lineTo(sx - nx * (halfWidth * 0.35), sy - ny * (halfWidth * 0.35));
      gfx.closePath();
      gfx.fillPath();
    }
    drawDustArc(gfx, sx, sy, angle, length, vx, vy, alpha) {
      const endX = sx + Math.cos(angle) * length;
      const endY = sy + Math.sin(angle) * length;
      const ctrlX = sx + Math.cos(angle) * (length * 0.52) - vx * (length * 0.14);
      const ctrlY = sy + Math.sin(angle) * (length * 0.52) - vy * (length * 0.14);
      const steps = 14;
      const leftPts = [];
      const rightPts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const mt = 1 - t;
        const x = mt * mt * sx + 2 * mt * t * ctrlX + t * t * endX;
        const y = mt * mt * sy + 2 * mt * t * ctrlY + t * t * endY;
        const dtx = 2 * mt * (ctrlX - sx) + 2 * t * (endX - ctrlX);
        const dty = 2 * mt * (ctrlY - sy) + 2 * t * (endY - ctrlY);
        const len = Math.hypot(dtx, dty) || 1;
        const nx = -dty / len;
        const ny = dtx / len;
        const w = (4 + t * 22) * this.geom.scale;
        leftPts.push({ x: x + nx * w, y: y + ny * w });
        rightPts.push({ x: x - nx * w, y: y - ny * w });
      }
      gfx.fillStyle(16758853, alpha * 0.55);
      gfx.beginPath();
      gfx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i <= steps; i++) gfx.lineTo(leftPts[i].x, leftPts[i].y);
      for (let i = steps; i >= 0; i--) gfx.lineTo(rightPts[i].x, rightPts[i].y);
      gfx.closePath();
      gfx.fillPath();
      gfx.lineStyle(5 * this.geom.scale, 16769172, alpha + 0.25);
      gfx.beginPath();
      gfx.moveTo(sx, sy);
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const mt = 1 - t;
        gfx.lineTo(
          mt * mt * sx + 2 * mt * t * ctrlX + t * t * endX,
          mt * mt * sy + 2 * mt * t * ctrlY + t * t * endY
        );
      }
      gfx.strokePath();
      return { x: endX, y: endY };
    }
    drawDashedLine(gfx, x1, y1, x2, y2, color, alpha, width) {
      const dist = import_phaser.default.Math.Distance.Between(x1, y1, x2, y2);
      const dashLen = 8;
      const gapLen = 7;
      const dx = (x2 - x1) / (dist || 1);
      const dy = (y2 - y1) / (dist || 1);
      gfx.lineStyle(width, color, alpha);
      for (let d = 14; d < dist; d += dashLen + gapLen) {
        const end = Math.min(d + dashLen, dist);
        gfx.beginPath();
        gfx.moveTo(x1 + dx * d, y1 + dy * d);
        gfx.lineTo(x1 + dx * end, y1 + dy * end);
        gfx.strokePath();
      }
      gfx.lineStyle(2, color, alpha);
      gfx.strokeCircle(x2, y2, 13 * this.geom.scale);
    }
    drawDashedDustArc(gfx, sx, sy, angle, length, vx, vy, color, alpha) {
      const endX = sx + Math.cos(angle) * length;
      const endY = sy + Math.sin(angle) * length;
      const ctrlX = sx + Math.cos(angle) * (length * 0.52) - vx * (length * 0.14);
      const ctrlY = sy + Math.sin(angle) * (length * 0.52) - vy * (length * 0.14);
      gfx.lineStyle(2, color, alpha);
      const segs = 14;
      for (let i = 1; i < segs; i += 2) {
        const t0 = i / segs;
        const t1 = Math.min(1, (i + 1) / segs);
        const p0x = (1 - t0) * (1 - t0) * sx + 2 * (1 - t0) * t0 * ctrlX + t0 * t0 * endX;
        const p0y = (1 - t0) * (1 - t0) * sy + 2 * (1 - t0) * t0 * ctrlY + t0 * t0 * endY;
        const p1x = (1 - t1) * (1 - t1) * sx + 2 * (1 - t1) * t1 * ctrlX + t1 * t1 * endX;
        const p1y = (1 - t1) * (1 - t1) * sy + 2 * (1 - t1) * t1 * ctrlY + t1 * t1 * endY;
        gfx.beginPath();
        gfx.moveTo(p0x, p0y);
        gfx.lineTo(p1x, p1y);
        gfx.strokePath();
      }
      gfx.strokeCircle(endX, endY, 13 * this.geom.scale);
    }
    syncHUD() {
      this.ui.updateHUD(this.getSnapshot(), this.puzzle);
    }
    getSnapshot() {
      const k = this.lastKinematics ?? evaluateCometKinematics(this.geom, this.orbitE, 0);
      const ionAcc = alignmentPercent(this.playerIonAngle, k.targetIonAngle);
      const dustAcc = alignmentPercent(this.playerDustAngle, k.targetDustAngle);
      const avgAcc = Math.round((ionAcc + dustAcc) * 0.5);
      return {
        screen: this.screen,
        score: this.score,
        highScore: Math.max(this.profile.highScore, this.score),
        lives: Math.ceil(this.integrity / 34),
        integrity: Math.round(this.integrity),
        orbit: this.orbitNumber,
        maxOrbits: MAX_ORBITS,
        phase: k.phase,
        accuracy: avgAcc,
        ionAccuracy: ionAcc,
        dustAccuracy: dustAcc,
        spectraCollected: this.spectraCollected,
        puzzlesCompleted: this.puzzlesCompleted,
        tutorialStep: this.tutorialStep,
        flarePhase: this.flare.phase,
        puzzleActive: this.puzzle.active,
        pausedByModal: this.pausedByModal,
        player: {
          x: Math.round(k.x),
          y: Math.round(k.y),
          ionAngle: Number(this.playerIonAngle.toFixed(3)),
          dustAngle: Number(this.playerDustAngle.toFixed(3)),
          targetIonAngle: Number(k.targetIonAngle.toFixed(3)),
          targetDustAngle: Number(k.targetDustAngle.toFixed(3))
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const container = document.getElementById("game-container");
    const orbitScene = new OrbitScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050b1a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [orbitScene]
    });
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
        return orbitScene.getSnapshot();
      },
      sim(seconds) {
        const step = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 1e-4) {
          const dt = Math.min(step, remaining);
          orbitScene.stepSimulation(dt);
          remaining -= dt;
        }
      },
      pause() {
        orbitScene.setPaused(true);
      },
      resume() {
        orbitScene.setPaused(false);
      },
      startMission() {
        orbitScene.startMission();
      },
      skipTutorial() {
        orbitScene.skipTutorial();
      },
      triggerFlareNow() {
        orbitScene.triggerFlareNow();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUN1SG4xMy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvT3JiaXRTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvTWFuYWdlci50cyIsICIuLi9zcmMvb3JiaXRQaHlzaWNzLnRzIiwgIi4uL3NyYy9zY2llbmNlRGF0YS50cyIsICIuLi9zcmMvdWlNYW5hZ2VyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE9yYml0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PcmJpdFNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSE7XG4gIGNvbnN0IG9yYml0U2NlbmUgPSBuZXcgT3JiaXRTY2VuZSgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDUwYjFhJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbb3JiaXRTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBvcmJpdFNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgd2hpbGUgKHJlbWFpbmluZyA+IDAuMDAwMSkge1xuICAgICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICAgIG9yYml0U2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIG9yYml0U2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgb3JiaXRTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRNaXNzaW9uKCkge1xuICAgICAgb3JiaXRTY2VuZS5zdGFydE1pc3Npb24oKTtcbiAgICB9LFxuICAgIHNraXBUdXRvcmlhbCgpIHtcbiAgICAgIG9yYml0U2NlbmUuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyRmxhcmVOb3coKSB7XG4gICAgICBvcmJpdFNjZW5lLnRyaWdnZXJGbGFyZU5vdygpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpb01hbmFnZXInO1xuaW1wb3J0IHtcbiAgYWR2YW5jZU9yYml0QW5nbGUsXG4gIGFsaWdubWVudFBlcmNlbnQsXG4gIGFuZ2xlRGlmZixcbiAgQ29tZXRLaW5lbWF0aWNzLFxuICBjb21wdXRlT3JiaXRHZW9tZXRyeSxcbiAgZXZhbHVhdGVDb21ldEtpbmVtYXRpY3MsXG4gIGdldE9yYml0UG9pbnQsXG4gIE9yYml0R2VvbWV0cnksXG4gIHdyYXBBbmdsZVNpZ25lZCxcbn0gZnJvbSAnLi4vb3JiaXRQaHlzaWNzJztcbmltcG9ydCB7IENPTUFfTU9MRUNVTEVTLCBTQ0lFTkNFX0NPTkNFUFRTIH0gZnJvbSAnLi4vc2NpZW5jZURhdGEnO1xuaW1wb3J0IHtcbiAgQ29uY2VwdElkLFxuICBGbGFyZVN0YXRlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU25hcHNob3QsXG4gIE9yYml0YWxQaGFzZSxcbiAgUHV6emxlU3RhdGUsXG4gIFNhdmVkUHJvZmlsZSxcbiAgU3BlY3RydW1Nb2xlY3VsZSxcbiAgVHV0b3JpYWxTdGVwSW5mbyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgVUlNYW5hZ2VyIH0gZnJvbSAnLi4vdWlNYW5hZ2VyJztcblxuaW50ZXJmYWNlIFRhaWxQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBraW5kOiAnaW9uJyB8ICdkdXN0Jztcbn1cblxuaW50ZXJmYWNlIFNvbGFyV2luZFN0cmVhayB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGRpc3Q6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgbGVuZ3RoOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGVjdHJ1bU5vZGUge1xuICBpZDogbnVtYmVyO1xuICBvcmJpdEU6IG51bWJlcjtcbiAgcmFkaWFsT2Zmc2V0OiBudW1iZXI7XG4gIG1vbGVjdWxlOiBTcGVjdHJ1bU1vbGVjdWxlO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBjb2xsZWN0ZWQ6IGJvb2xlYW47XG4gIHNjYW5DaGFyZ2U6IG51bWJlcjsgLy8gMC4uMSB3aGVuIGF1dG8tc2Nhbm5pbmcgdmlhIGxvY2tlZCB0YWlsc1xuICBwdWxzZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1RleHQge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmNvbnN0IERFRkFVTFRfUFJPRklMRTogU2F2ZWRQcm9maWxlID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTcGVjdHJhOiAwLFxuICBjb21wbGV0ZWRNaXNzaW9uczogMCxcbn07XG5cbmNvbnN0IE1BWF9PUkJJVFMgPSAzO1xuXG5leHBvcnQgY2xhc3MgT3JiaXRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgdWkhOiBVSU1hbmFnZXI7XG5cbiAgcHJpdmF0ZSBnZW9tITogT3JiaXRHZW9tZXRyeTtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG9yYml0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdpbmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmxhcmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGFpbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXJ0aWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB1aUNhbnZhc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHN1blNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb21ldFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIHBlcmlMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFwaGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1vdGlvbkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaW9uSGFuZGxlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkdXN0SGFuZGxlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBHYW1lIFN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWRCeU1vZGFsID0gZmFsc2U7XG4gIHByaXZhdGUgbWFudWFsUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHByb2ZpbGU6IFNhdmVkUHJvZmlsZSA9IHsgLi4uREVGQVVMVF9QUk9GSUxFIH07XG4gIHByaXZhdGUgaW50ZWdyaXR5ID0gMTAwO1xuICBwcml2YXRlIG9yYml0TnVtYmVyID0gMTtcbiAgcHJpdmF0ZSBwcmV2T3JiaXRFID0gTWF0aC5QSSAqIDAuNDI7XG4gIHByaXZhdGUgb3JiaXRFID0gTWF0aC5QSSAqIDAuNDI7IC8vIFN0YXJ0cyBvbiBJbmJvdW5kIGFwcHJvYWNoICh0b3AtcmlnaHQgbW92aW5nIHRvd2FyZCBsZWZ0IHBlcmloZWxpb24pXG4gIHByaXZhdGUgcHJldlBoYXNlOiBPcmJpdGFsUGhhc2UgPSAnaW5ib3VuZCc7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgc29sYXJXaW5kR3VzdE9mZnNldCA9IDA7XG5cbiAgLy8gUGxheWVyLWNvbnRyb2xsZWQgdGFpbCBhbmdsZXMgKHJhZGlhbnMpXG4gIHByaXZhdGUgcGxheWVySW9uQW5nbGUgPSAwO1xuICBwcml2YXRlIHBsYXllckR1c3RBbmdsZSA9IDA7XG4gIHByaXZhdGUgYWN0aXZlRHJhZzogJ2lvbicgfCAnZHVzdCcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpb25IYW5kbGVQb3MgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSBkdXN0SGFuZGxlUG9zID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgaW9uTG9ja2VkUHJldiA9IGZhbHNlO1xuICBwcml2YXRlIGR1c3RMb2NrZWRQcmV2ID0gZmFsc2U7XG5cbiAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgKDAgPSBpbmFjdGl2ZS9jb21wbGV0ZSwgMS4uNCA9IGFjdGl2ZSBzdGVwcylcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwcml2YXRlIHR1dG9yaWFsSG9sZFRpbWVyID0gMDtcblxuICAvLyBFZHVjYXRpb25hbCBDb25jZXB0cyB1bmxvY2tlZCAmIHF1ZXVlXG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFNwZWN0cmEgY29sbGVjdGlibGVzXG4gIHByaXZhdGUgc3BlY3RyYU5vZGVzOiBTcGVjdHJ1bU5vZGVbXSA9IFtdO1xuICBwcml2YXRlIG5leHRTcGVjdHJ1bUlkID0gMTtcbiAgcHJpdmF0ZSBjb2xsZWN0ZWRNb2xlY3VsZXM6IFNwZWN0cnVtTW9sZWN1bGVbXSA9IFtdO1xuICBwcml2YXRlIHNwZWN0cmFDb2xsZWN0ZWQgPSAwO1xuXG4gIC8vIFBlcmloZWxpb24gVGltZWQgVmVjdG9yIFB1enpsZVxuICBwcml2YXRlIHB1enpsZTogUHV6emxlU3RhdGUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICB0aW1lUmVtYWluaW5nOiAwLFxuICAgIHRvdGFsVGltZTogMTQsXG4gICAgbG9ja1Byb2dyZXNzOiAwLFxuICAgIGNvbXBsZXRlZFRoaXNPcmJpdDogZmFsc2UsXG4gIH07XG4gIHByaXZhdGUgcHV6emxlc0NvbXBsZXRlZCA9IDA7XG5cbiAgLy8gTWFnbmV0aWMgU29sYXIgRmxhcmVcbiAgcHJpdmF0ZSBmbGFyZTogRmxhcmVTdGF0ZSA9IHtcbiAgICBwaGFzZTogJ2lkbGUnLFxuICAgIHRpbWVyOiAxNCxcbiAgICB3YXZlUmFkaXVzOiAwLFxuICAgIG1heFJhZGl1czogOTAwLFxuICAgIGhhc0hpdENvbWV0OiBmYWxzZSxcbiAgfTtcblxuICAvLyBQYXJ0aWNsZXMgJiBhbWJpZW50IHN0cmVha3NcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFRhaWxQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgd2luZFN0cmVha3M6IFNvbGFyV2luZFN0cmVha1tdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdUZXh0czogRmxvYXRpbmdUZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZUVtaXRBY2N1bSA9IDA7XG4gIHByaXZhdGUgaHVkU3luY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSBzY29yZVRpY2tBY2N1bSA9IDA7XG5cbiAgLy8gS2V5Ym9hcmQgY3Vyc29yc1xuICBwcml2YXRlIGtleXMhOiB7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGo6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcblxuICBwcml2YXRlIGxhc3RLaW5lbWF0aWNzITogQ29tZXRLaW5lbWF0aWNzO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT3JiaXRTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcbiAgICB0aGlzLm1hbnVhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlRHJhZyA9IG51bGw7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSBbXTtcbiAgICB0aGlzLnNwZWN0cmFOb2RlcyA9IFtdO1xuICAgIHRoaXMuY29sbGVjdGVkTW9sZWN1bGVzID0gW107XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuY2xlYXIoKTtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BhY2VfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VuJywgJ2Fzc2V0cy9zcHJpdGVzL3N1bi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbWV0X251Y2xldXMnLCAnYXNzZXRzL3Nwcml0ZXMvY29tZXRfbnVjbGV1cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwZWN0cnVtX3NhbXBsZScsICdhc3NldHMvc3ByaXRlcy9zcGVjdHJ1bV9zYW1wbGUucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgICB2b2lkIHRoaXMuYXVkaW8ucHJlbG9hZCgpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBVSU1hbmFnZXIoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydE1pc3Npb24oKSxcbiAgICAgIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiB0aGlzLnNraXBUdXRvcmlhbCgpLFxuICAgICAgb25GaW5pc2hUdXRvcmlhbDogKCkgPT4gdGhpcy5maW5pc2hUdXRvcmlhbCgpLFxuICAgICAgb25EaXNtaXNzQ29uY2VwdDogKCkgPT4gdGhpcy5kaXNtaXNzQ29uY2VwdE1vZGFsKCksXG4gICAgICBvblRvZ2dsZUd1aWRlOiAob3BlbikgPT4gdGhpcy50b2dnbGVGaWVsZEd1aWRlKG9wZW4pLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uUmVzdGFydDogKCkgPT4gdGhpcy5zdGFydE1pc3Npb24oKSxcbiAgICB9KTtcbiAgICB0aGlzLnVpLnNldE11dGVkU3RhdGUodGhpcy5hdWRpby5pc011dGVkKCkpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBwcm9maWxlIGFzeW5jaHJvbm91c2x5XG4gICAgdm9pZCBsb2FkU3RhdGU8U2F2ZWRQcm9maWxlPignY29tZXRfcHJvZmlsZV92MScsIERFRkFVTFRfUFJPRklMRSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMucHJvZmlsZSA9IHtcbiAgICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyBzYXZlZC5oaWdoU2NvcmUgOiAwLFxuICAgICAgICAgIGJlc3RTcGVjdHJhOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFNwZWN0cmEpID8gc2F2ZWQuYmVzdFNwZWN0cmEgOiAwLFxuICAgICAgICAgIGNvbXBsZXRlZE1pc3Npb25zOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuY29tcGxldGVkTWlzc2lvbnMpID8gc2F2ZWQuY29tcGxldGVkTWlzc2lvbnMgOiAwLFxuICAgICAgICB9O1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnVpLnNob3dUaXRsZSh0aGlzLnByb2ZpbGUuaGlnaFNjb3JlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCBpbWFnZVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzcGFjZV9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBMYXllcmVkIEdyYXBoaWNzIG9iamVjdHNcbiAgICB0aGlzLndpbmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMub3JiaXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZmxhcmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuICAgIHRoaXMudGFpbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5wYXJ0aWNsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBTcHJpdGVzXG4gICAgdGhpcy5zdW5TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3VuJykuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5jb21ldFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb21ldF9udWNsZXVzJykuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSB2ZWN0b3IgaGFuZGxlIGdyYXBoaWNzICYgY2FudmFzIGxhYmVsc1xuICAgIHRoaXMudWlDYW52YXNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcblxuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyNjZmU3ZmYnLFxuICAgICAgc3Ryb2tlOiAnIzA0MGExOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfTtcblxuICAgIHRoaXMucGVyaUxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUEVSSUhFTElPTicsIHtcbiAgICAgIC4uLmxhYmVsU3R5bGUsXG4gICAgICBjb2xvcjogJyNmZmNiNjYnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5hcGhlTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBUEhFTElPTicsIHtcbiAgICAgIC4uLmxhYmVsU3R5bGUsXG4gICAgICBjb2xvcjogJyM4OGI0ZTYnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5tb3Rpb25MYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ01PVElPTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzllZjVjNycsXG4gICAgICBzdHJva2U6ICcjMDQwYTE4JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuaW9uSGFuZGxlTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdJT04nLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNlOGZiZmYnLFxuICAgICAgc3Ryb2tlOiAnIzA2MjAzYycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLmR1c3RIYW5kbGVMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0RVU1QnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZGYnLFxuICAgICAgc3Ryb2tlOiAnIzNhMjIwNCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyBJbml0aWFsaXplIGFtYmllbnQgc29sYXIgd2luZCBzdHJlYWtzXG4gICAgdGhpcy5pbml0V2luZFN0cmVha3MoKTtcblxuICAgIC8vIEtleWJvYXJkIGJpbmRpbmdzXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgYTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBkOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIHE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RKSxcbiAgICAgICAgZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgICAgICBsZWZ0OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTEVGVCksXG4gICAgICAgIHJpZ2h0OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUklHSFQpLFxuICAgICAgICBqOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuSiksXG4gICAgICAgIGw6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5MKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gRGlyZWN0IFBvaW50ZXIgLyBUb3VjaCBEcmFnIENvbnRyb2xzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHRoaXMuaGFuZGxlUG9pbnRlckRvd24ocG9pbnRlcikpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKHBvaW50ZXIpKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGl2ZURyYWcgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBMYXlvdXRcbiAgICB0aGlzLmFwcGx5TGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsaXplIGF0dHJhY3QtbW9kZSBraW5lbWF0aWNzIG9uIHRpdGxlIHNjcmVlblxuICAgIHRoaXMubGFzdEtpbmVtYXRpY3MgPSBldmFsdWF0ZUNvbWV0S2luZW1hdGljcyh0aGlzLmdlb20sIHRoaXMub3JiaXRFLCAwKTtcbiAgICB0aGlzLnBsYXllcklvbkFuZ2xlID0gdGhpcy5sYXN0S2luZW1hdGljcy50YXJnZXRJb25BbmdsZTtcbiAgICB0aGlzLnBsYXllckR1c3RBbmdsZSA9IHRoaXMubGFzdEtpbmVtYXRpY3MudGFyZ2V0RHVzdEFuZ2xlO1xuXG4gICAgdGhpcy51aS5zaG93VGl0bGUodGhpcy5wcm9maWxlLmhpZ2hTY29yZSk7XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0V2luZFN0cmVha3MoKTogdm9pZCB7XG4gICAgdGhpcy53aW5kU3RyZWFrcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgdGhpcy53aW5kU3RyZWFrcy5wdXNoKHtcbiAgICAgICAgYW5nbGU6IChpIC8gMzYpICogTWF0aC5QSSAqIDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjE0LFxuICAgICAgICBkaXN0OiA0NSArIE1hdGgucmFuZG9tKCkgKiA1MjAsXG4gICAgICAgIHNwZWVkOiA1NSArIE1hdGgucmFuZG9tKCkgKiA1NSxcbiAgICAgICAgbGVuZ3RoOiAxOCArIE1hdGgucmFuZG9tKCkgKiAyNixcbiAgICAgICAgYWxwaGE6IDAuMTIgKyBNYXRoLnJhbmRvbSgpICogMC4xNixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdlb20gPSBjb21wdXRlT3JiaXRHZW9tZXRyeSh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIFN1blxuICAgIHRoaXMuc3VuU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5nZW9tLnN1blgsIHRoaXMuZ2VvbS5zdW5ZKVxuICAgICAgLnNldFNjYWxlKDAuMzYgKiB0aGlzLmdlb20uc2NhbGUpO1xuXG4gICAgLy8gQ29tZXQgYmFzZSBzY2FsZVxuICAgIHRoaXMuY29tZXRTcHJpdGUuc2V0U2NhbGUoMC4yMiAqIHRoaXMuZ2VvbS5zY2FsZSk7XG5cbiAgICAvLyBQZXJpaGVsaW9uICYgQXBoZWxpb24gbGFiZWxzXG4gICAgdGhpcy5wZXJpTGFiZWwuc2V0UG9zaXRpb24odGhpcy5nZW9tLnBlcmloZWxpb25YLCB0aGlzLmdlb20ucGVyaWhlbGlvblkgKyAyNiAqIHRoaXMuZ2VvbS5zY2FsZSk7XG4gICAgdGhpcy5hcGhlTGFiZWwuc2V0UG9zaXRpb24odGhpcy5nZW9tLmFwaGVsaW9uWCwgdGhpcy5nZW9tLmFwaGVsaW9uWSArIDIyICogdGhpcy5nZW9tLnNjYWxlKTtcblxuICAgIHRoaXMuZmxhcmUubWF4UmFkaXVzID0gTWF0aC5oeXBvdCh3aWR0aCwgaGVpZ2h0KSAqIDAuODU7XG5cbiAgICAvLyBSZXBvc2l0aW9uIGFjdGl2ZSBzcGVjdHJhIG5vZGVzIHRvIG1hdGNoIG5ldyBvcmJpdCBnZW9tZXRyeVxuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnNwZWN0cmFOb2Rlcykge1xuICAgICAgaWYgKCFub2RlLmNvbGxlY3RlZCkge1xuICAgICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0U3BlY3RydW1Qb3NpdGlvbihub2RlKTtcbiAgICAgICAgbm9kZS5zcHJpdGUuc2V0UG9zaXRpb24ocHQueCwgcHQueSkuc2V0U2NhbGUoMC4xNSAqIHRoaXMuZ2VvbS5zY2FsZSk7XG4gICAgICAgIG5vZGUucmluZy5zZXRQb3NpdGlvbihwdC54LCBwdC55KTtcbiAgICAgICAgbm9kZS5sYWJlbC5zZXRQb3NpdGlvbihwdC54LCBwdC55ICsgMjIgKiB0aGlzLmdlb20uc2NhbGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0gUHVibGljIENvbnRyb2wgQVBJIChhbHNvIHdpcmVkIHRvIHdpbmRvdy5nYW1lKSAtLS0tXG5cbiAgcHVibGljIHN0YXJ0TWlzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWRCeU1vZGFsID0gZmFsc2U7XG4gICAgdGhpcy5tYW51YWxQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmludGVncml0eSA9IDEwMDtcbiAgICB0aGlzLm9yYml0TnVtYmVyID0gMTtcbiAgICB0aGlzLm9yYml0RSA9IE1hdGguUEkgKiAwLjQ1OyAvLyBJbmJvdW5kIGFwcHJvYWNoXG4gICAgdGhpcy5wcmV2T3JiaXRFID0gdGhpcy5vcmJpdEU7XG4gICAgdGhpcy5wcmV2UGhhc2UgPSAnaW5ib3VuZCc7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnNvbGFyV2luZEd1c3RPZmZzZXQgPSAwO1xuICAgIHRoaXMuc3BlY3RyYUNvbGxlY3RlZCA9IDA7XG4gICAgdGhpcy5jb2xsZWN0ZWRNb2xlY3VsZXMgPSBbXTtcbiAgICB0aGlzLnB1enpsZXNDb21wbGV0ZWQgPSAwO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5jbGVhclNwZWN0cmFOb2RlcygpO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmNsZWFyKCk7XG4gICAgdGhpcy5jb25jZXB0UXVldWUgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuXG4gICAgdGhpcy5wdXp6bGUgPSB7XG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgdGltZVJlbWFpbmluZzogMCxcbiAgICAgIHRvdGFsVGltZTogMTQsXG4gICAgICBsb2NrUHJvZ3Jlc3M6IDAsXG4gICAgICBjb21wbGV0ZWRUaGlzT3JiaXQ6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLmZsYXJlID0ge1xuICAgICAgcGhhc2U6ICdpZGxlJyxcbiAgICAgIHRpbWVyOiAxNixcbiAgICAgIHdhdmVSYWRpdXM6IDAsXG4gICAgICBtYXhSYWRpdXM6IE1hdGguaHlwb3QodGhpcy5nZW9tLndpZHRoLCB0aGlzLmdlb20uaGVpZ2h0KSAqIDAuODUsXG4gICAgICBoYXNIaXRDb21ldDogZmFsc2UsXG4gICAgfTtcblxuICAgIHRoaXMubGFzdEtpbmVtYXRpY3MgPSBldmFsdWF0ZUNvbWV0S2luZW1hdGljcyh0aGlzLmdlb20sIHRoaXMub3JiaXRFLCAwKTtcblxuICAgIC8vIFN0YXJ0IEludGVyYWN0aXZlIFR1dG9yaWFsIFN0ZXAgMSB3aXRoIGJvdGggaGFuZGxlcyBjbGVhcmx5IHZpc2libGUgaW5zaWRlIHRoZSB2aWV3cG9ydFxuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICB0aGlzLnR1dG9yaWFsSG9sZFRpbWVyID0gMDtcbiAgICB0aGlzLnBsYXllcklvbkFuZ2xlID0gd3JhcEFuZ2xlU2lnbmVkKHRoaXMubGFzdEtpbmVtYXRpY3MudGFyZ2V0SW9uQW5nbGUgKyAwLjcyKTtcbiAgICB0aGlzLnBsYXllckR1c3RBbmdsZSA9IHdyYXBBbmdsZVNpZ25lZCh0aGlzLmxhc3RLaW5lbWF0aWNzLnRhcmdldER1c3RBbmdsZSArIDAuOTUpO1xuICAgIHRoaXMuaW9uTG9ja2VkUHJldiA9IGZhbHNlO1xuICAgIHRoaXMuZHVzdExvY2tlZFByZXYgPSBmYWxzZTtcblxuICAgIHRoaXMudWkuc2hvd1BsYXlpbmcoKTtcbiAgICB0aGlzLnVpLnNob3dUdXRvcmlhbFN0ZXAodGhpcy5nZXRUdXRvcmlhbFN0ZXBJbmZvKDEpKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMudWkuc2hvd1R1dG9yaWFsU3RlcChudWxsKTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoJ2lvbl90YWlsJyk7XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKCdkdXN0X3RhaWwnKTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoJ3NvbGFyX3dpbmQnKTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoJ3Bob3Rvbl9wcmVzc3VyZScpO1xuICAgIHRoaXMuc3Bhd25PcmJpdFNwZWN0cmEoKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRmxhcmVOb3coKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmZsYXJlLnBoYXNlID0gJ3dhcm5pbmcnO1xuICAgIHRoaXMuZmxhcmUudGltZXIgPSAyLjQ7XG4gICAgdGhpcy5mbGFyZS53YXZlUmFkaXVzID0gMzUgKiB0aGlzLmdlb20uc2NhbGU7XG4gICAgdGhpcy5mbGFyZS5oYXNIaXRDb21ldCA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZmxhcmVfd2FybicpO1xuICAgIHRoaXMucXVldWVDb25jZXB0KCdzb2xhcl9mbGFyZScpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1hbnVhbFBhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlRmllbGRHdWlkZShvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIGlmIChvcGVuKSB7XG4gICAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSB0cnVlO1xuICAgICAgdGhpcy51aS5zaG93RmllbGRHdWlkZShBcnJheS5mcm9tKHRoaXMuc2VlbkNvbmNlcHRzKSwgdGhpcy5jb2xsZWN0ZWRNb2xlY3VsZXMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnVpLmhpZGVGaWVsZEd1aWRlKCk7XG4gICAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSB0aGlzLmFjdGl2ZUNvbmNlcHQgIT09IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBxdWV1ZUNvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Db25jZXB0cy5oYXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKGlkKTtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGlkKTtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ29uY2VwdCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNob3dOZXh0Q29uY2VwdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd05leHRDb25jZXB0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbmNlcHRRdWV1ZS5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgICB0aGlzLnBhdXNlZEJ5TW9kYWwgPSBmYWxzZTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgbmV4dElkID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKSE7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbmV4dElkO1xuICAgIHRoaXMucGF1c2VkQnlNb2RhbCA9IHRydWU7XG4gICAgdGhpcy51aS5zaG93Q29uY2VwdE1vZGFsKFNDSUVOQ0VfQ09OQ0VQVFNbbmV4dElkXSk7XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NDb25jZXB0TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMudWkuaGlkZUNvbmNlcHRNb2RhbCgpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy5zaG93TmV4dENvbmNlcHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VHV0b3JpYWxTdGVwSW5mbyhzdGVwOiBudW1iZXIpOiBUdXRvcmlhbFN0ZXBJbmZvIHtcbiAgICBzd2l0Y2ggKHN0ZXApIHtcbiAgICAgIGNhc2UgMTpcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzdGVwOiAxLFxuICAgICAgICAgIHRvdGFsOiA0LFxuICAgICAgICAgIHRpdGxlOiAnU3RlcCAxOiBBaW0gdGhlIEJsdWUgSW9uIFRhaWwnLFxuICAgICAgICAgIGJvZHk6ICdGYXN0IHNvbGFyIHdpbmQgYmxvd3MgY2hhcmdlZCBibHVlIGdhcyBzdHJhaWdodCBhd2F5IGZyb20gdGhlIFN1bi4gRHJhZyB0aGUgZ2xvd2luZyBCbHVlIElPTiByaW5nIChvciBwcmVzcyBBIC8gRCkgb250byB0aGUgZG90dGVkIGN5YW4gZ3VpZGUgbGluZSEnLFxuICAgICAgICAgIHNob3dMYXVuY2hCdXR0b246IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgY2FzZSAyOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHN0ZXA6IDIsXG4gICAgICAgICAgdG90YWw6IDQsXG4gICAgICAgICAgdGl0bGU6ICdTdGVwIDI6IEN1cnZlIHRoZSBHb2xkZW4gRHVzdCBUYWlsJyxcbiAgICAgICAgICBib2R5OiAnR2VudGxlIHN1bmxpZ2h0IChwaG90b24gcHJlc3N1cmUpIHB1c2hlcyBoZWF2aWVyIGR1c3QgYXdheSBmcm9tIHRoZSBTdW4sIGN1cnZpbmcgc2xpZ2h0bHkgYmVoaW5kIHRoZSBjb21ldFx1MjAxOXMgcGF0aC4gRHJhZyB0aGUgR29sZCBEVVNUIHJpbmcgKG9yIFx1MjE5MCAvIFx1MjE5Mikgb250byB0aGUgZ29sZGVuIGFyYyEnLFxuICAgICAgICAgIHNob3dMYXVuY2hCdXR0b246IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgY2FzZSAzOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHN0ZXA6IDMsXG4gICAgICAgICAgdG90YWw6IDQsXG4gICAgICAgICAgdGl0bGU6ICdTdGVwIDM6IFNjYW4gQ29tYSBTcGVjdHJhJyxcbiAgICAgICAgICBib2R5OiAnR2xvd2luZyBjcnlzdGFsIHByaXNtcyBob2xkIGNoZW1pY2FsIGZpbmdlcnByaW50cyBmcm9tIHRoZSBjb21ldFx1MjAxOXMgaWN5IGNvbWEhIFRhcC9jbGljayB0aGUgZmxvYXRpbmcgY3J5c3RhbFx1MjAxNG9yIGhvbGQgYm90aCB0YWlscyBsb2NrZWRcdTIwMTR0byBzY2FuIGl0LicsXG4gICAgICAgICAgc2hvd0xhdW5jaEJ1dHRvbjogZmFsc2UsXG4gICAgICAgIH07XG4gICAgICBkZWZhdWx0OlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHN0ZXA6IDQsXG4gICAgICAgICAgdG90YWw6IDQsXG4gICAgICAgICAgdGl0bGU6ICdTdGVwIDQ6IFJlYWR5IGZvciBQZXJpaGVsaW9uIScsXG4gICAgICAgICAgYm9keTogJ0tlZXAgYm90aCB0YWlscyBwb2ludGVkIGF3YXkgZnJvbSB0aGUgU3VuIHRocm91Z2ggUGVyaWhlbGlvbiBwdXp6bGVzLCB3YXRjaCB0aGVtIHBvaW50IEFIRUFEIG9uIHRoZSBvdXRib3VuZCBsZWcsIGFuZCByZWFsaWduIGZhc3QgYWZ0ZXIgTWFnbmV0aWMgU29sYXIgRmxhcmVzIScsXG4gICAgICAgICAgc2hvd0xhdW5jaEJ1dHRvbjogdHJ1ZSxcbiAgICAgICAgfTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0tIElucHV0IEhhbmRsaW5nIC0tLS1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJEb3duKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRCeU1vZGFsKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgcHggPSBwb2ludGVyLng7XG4gICAgY29uc3QgcHkgPSBwb2ludGVyLnk7XG5cbiAgICAvLyAxLiBDaGVjayBpZiBjbGlja2luZy90YXBwaW5nIGEgZmxvYXRpbmcgQ29tYSBTcGVjdHJ1bSBjcnlzdGFsXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuc3BlY3RyYU5vZGVzKSB7XG4gICAgICBpZiAobm9kZS5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHgsIHB5LCBub2RlLnNwcml0ZS54LCBub2RlLnNwcml0ZS55KTtcbiAgICAgIGlmIChkaXN0IDw9IDQ0KSB7XG4gICAgICAgIHRoaXMuY29sbGVjdFNwZWN0cnVtKG5vZGUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gR3JhYiBuZWFyZXN0IHRhaWwgdmVjdG9yIGhhbmRsZSAoZ2VuZXJvdXMgNTZweCBoaXQgem9uZSBmb3IgdG91Y2gpXG4gICAgY29uc3QgZElvbiA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHgsIHB5LCB0aGlzLmlvbkhhbmRsZVBvcy54LCB0aGlzLmlvbkhhbmRsZVBvcy55KTtcbiAgICBjb25zdCBkRHVzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHgsIHB5LCB0aGlzLmR1c3RIYW5kbGVQb3MueCwgdGhpcy5kdXN0SGFuZGxlUG9zLnkpO1xuICAgIGNvbnN0IGdyYWJSYWRpdXMgPSA2NDtcblxuICAgIGlmIChkSW9uIDw9IGdyYWJSYWRpdXMgfHwgZER1c3QgPD0gZ3JhYlJhZGl1cykge1xuICAgICAgdGhpcy5hY3RpdmVEcmFnID0gZElvbiA8PSBkRHVzdCA/ICdpb24nIDogJ2R1c3QnO1xuICAgICAgdGhpcy51cGRhdGVEcmFnQW5nbGUocHgsIHB5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAzLiBGYWxsYmFjazogaWYgcGxheWVyIGRyYWdzIGFueXdoZXJlIG5lYXIgdGhlIGNvbWV0LCBwaWNrIHRoZSBjbG9zZXN0IGhhbmRsZSBhbmdsZVxuICAgIGNvbnN0IGRDb21ldCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHgsIHB5LCB0aGlzLmxhc3RLaW5lbWF0aWNzLngsIHRoaXMubGFzdEtpbmVtYXRpY3MueSk7XG4gICAgaWYgKGRDb21ldCA8PSAyMjAgKiB0aGlzLmdlb20uc2NhbGUpIHtcbiAgICAgIGNvbnN0IHB0ckFuZ2xlID0gTWF0aC5hdGFuMihweSAtIHRoaXMubGFzdEtpbmVtYXRpY3MueSwgcHggLSB0aGlzLmxhc3RLaW5lbWF0aWNzLngpO1xuICAgICAgY29uc3QgZXJySW9uID0gTWF0aC5hYnMoYW5nbGVEaWZmKHB0ckFuZ2xlLCB0aGlzLnBsYXllcklvbkFuZ2xlKSk7XG4gICAgICBjb25zdCBlcnJEdXN0ID0gTWF0aC5hYnMoYW5nbGVEaWZmKHB0ckFuZ2xlLCB0aGlzLnBsYXllckR1c3RBbmdsZSkpO1xuICAgICAgdGhpcy5hY3RpdmVEcmFnID0gZXJySW9uIDw9IGVyckR1c3QgPyAnaW9uJyA6ICdkdXN0JztcbiAgICAgIHRoaXMudXBkYXRlRHJhZ0FuZ2xlKHB4LCBweSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZShwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVEcmFnIHx8ICFwb2ludGVyLmlzRG93biB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkQnlNb2RhbCkgcmV0dXJuO1xuICAgIHRoaXMudXBkYXRlRHJhZ0FuZ2xlKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRHJhZ0FuZ2xlKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIocHkgLSB0aGlzLmxhc3RLaW5lbWF0aWNzLnksIHB4IC0gdGhpcy5sYXN0S2luZW1hdGljcy54KTtcbiAgICBpZiAodGhpcy5hY3RpdmVEcmFnID09PSAnaW9uJykge1xuICAgICAgdGhpcy5wbGF5ZXJJb25BbmdsZSA9IHdyYXBBbmdsZVNpZ25lZChhbmdsZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZURyYWcgPT09ICdkdXN0Jykge1xuICAgICAgdGhpcy5wbGF5ZXJEdXN0QW5nbGUgPSB3cmFwQW5nbGVTaWduZWQoYW5nbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEtleWJvYXJkQW5kR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRCeU1vZGFsKSByZXR1cm47XG4gICAgY29uc3Qgcm90U3BlZWQgPSAyLjQ1OyAvLyByYWQvc1xuXG4gICAgaWYgKHRoaXMua2V5cykge1xuICAgICAgaWYgKHRoaXMua2V5cy5hLmlzRG93biB8fCB0aGlzLmtleXMucS5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJJb25BbmdsZSA9IHdyYXBBbmdsZVNpZ25lZCh0aGlzLnBsYXllcklvbkFuZ2xlIC0gcm90U3BlZWQgKiBkdCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5rZXlzLmQuaXNEb3duIHx8IHRoaXMua2V5cy5lLmlzRG93bikge1xuICAgICAgICB0aGlzLnBsYXllcklvbkFuZ2xlID0gd3JhcEFuZ2xlU2lnbmVkKHRoaXMucGxheWVySW9uQW5nbGUgKyByb3RTcGVlZCAqIGR0KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmtleXMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmouaXNEb3duKSB7XG4gICAgICAgIHRoaXMucGxheWVyRHVzdEFuZ2xlID0gd3JhcEFuZ2xlU2lnbmVkKHRoaXMucGxheWVyRHVzdEFuZ2xlIC0gcm90U3BlZWQgKiBkdCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5rZXlzLnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXMubC5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJEdXN0QW5nbGUgPSB3cmFwQW5nbGVTaWduZWQodGhpcy5wbGF5ZXJEdXN0QW5nbGUgKyByb3RTcGVlZCAqIGR0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnQgKExlZnQgU3RpY2sgYWltcyBJb24sIFJpZ2h0IFN0aWNrIGFpbXMgRHVzdClcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLmdldEdhbWVwYWRzKSB7XG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgICBjb25zdCBwYWQgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgICBpZiAocGFkKSB7XG4gICAgICAgIGNvbnN0IGx4ID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgICAgY29uc3QgbHkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChseCwgbHkpID4gMC4zNSkge1xuICAgICAgICAgIHRoaXMucGxheWVySW9uQW5nbGUgPSBNYXRoLmF0YW4yKGx5LCBseCk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgcnggPSBwYWQuYXhlc1syXSA/PyAwO1xuICAgICAgICBjb25zdCByeSA9IHBhZC5heGVzWzNdID8/IDA7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KHJ4LCByeSkgPiAwLjM1KSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJEdXN0QW5nbGUgPSBNYXRoLmF0YW4yKHJ5LCByeCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAtLS0tIE1haW4gTG9vcCAmIERldGVybWluaXN0aWMgU2ltdWxhdGlvbiBTdGVwIC0tLS1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBBbHdheXMgYW5pbWF0ZSBhbWJpZW50IHNvbGFyIHdpbmQgJiBTdW4gcm90YXRpb24gZXZlbiBvbiB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLnN1blNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMTI7XG4gICAgdGhpcy5jb21ldFNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMzU7XG4gICAgdGhpcy51cGRhdGVXaW5kU3RyZWFrcyhkdCk7XG4gICAgdGhpcy51cGRhdGVGbG9hdGluZ1RleHRzKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gTGl2ZSBhdHRyYWN0LW1vZGUgb3JiaXQgb24gdGl0bGUgc2NyZWVuIVxuICAgICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgICAgdGhpcy5vcmJpdEUgPSBhZHZhbmNlT3JiaXRBbmdsZSh0aGlzLm9yYml0RSwgZHQsIDAuMjIpO1xuICAgICAgdGhpcy5sYXN0S2luZW1hdGljcyA9IGV2YWx1YXRlQ29tZXRLaW5lbWF0aWNzKHRoaXMuZ2VvbSwgdGhpcy5vcmJpdEUsIDApO1xuICAgICAgdGhpcy5wbGF5ZXJJb25BbmdsZSA9IHRoaXMubGFzdEtpbmVtYXRpY3MudGFyZ2V0SW9uQW5nbGU7XG4gICAgICB0aGlzLnBsYXllckR1c3RBbmdsZSA9IHRoaXMubGFzdEtpbmVtYXRpY3MudGFyZ2V0RHVzdEFuZ2xlO1xuICAgICAgdGhpcy5lbWl0QW5kVXBkYXRlUGFydGljbGVzKGR0LCAxMDAsIDEwMCk7XG4gICAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWRCeU1vZGFsIHx8IHRoaXMubWFudWFsUGF1c2VkKSB7XG4gICAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wb2xsS2V5Ym9hcmRBbmRHYW1lcGFkKGR0KTtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgZHluYW1pYyBzb2xhciB3aW5kIGd1c3Qgb3NjaWxsYXRpb24gKHN0cm9uZ2VyIG9uIGhpZ2hlciBvcmJpdHMgJiBwZXJpaGVsaW9uKVxuICAgIGNvbnN0IGd1c3RBbXAgPSB0aGlzLnR1dG9yaWFsU3RlcCA+IDAgPyAwIDogMC4wOCArICh0aGlzLm9yYml0TnVtYmVyIC0gMSkgKiAwLjA0O1xuICAgIHRoaXMuc29sYXJXaW5kR3VzdE9mZnNldCA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuOTUpICogZ3VzdEFtcDtcblxuICAgIC8vIEFkdmFuY2UgY29tZXQgYWxvbmcgZWxsaXB0aWNhbCBvcmJpdCAocGF1c2VkIGR1cmluZyBpbnRlcmFjdGl2ZSB0dXRvcmlhbCBzdGVwcyAxLi40KVxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgY29uc3QgYmFzZVNwZWVkID0gMC4xNDUgKyAodGhpcy5vcmJpdE51bWJlciAtIDEpICogMC4wMjU7XG4gICAgICB0aGlzLnByZXZPcmJpdEUgPSB0aGlzLm9yYml0RTtcbiAgICAgIHRoaXMub3JiaXRFID0gYWR2YW5jZU9yYml0QW5nbGUodGhpcy5vcmJpdEUsIGR0LCBiYXNlU3BlZWQpO1xuICAgIH1cblxuICAgIHRoaXMubGFzdEtpbmVtYXRpY3MgPSBldmFsdWF0ZUNvbWV0S2luZW1hdGljcyh0aGlzLmdlb20sIHRoaXMub3JiaXRFLCB0aGlzLnNvbGFyV2luZEd1c3RPZmZzZXQpO1xuXG4gICAgY29uc3QgaW9uQWNjID0gYWxpZ25tZW50UGVyY2VudCh0aGlzLnBsYXllcklvbkFuZ2xlLCB0aGlzLmxhc3RLaW5lbWF0aWNzLnRhcmdldElvbkFuZ2xlKTtcbiAgICBjb25zdCBkdXN0QWNjID0gYWxpZ25tZW50UGVyY2VudCh0aGlzLnBsYXllckR1c3RBbmdsZSwgdGhpcy5sYXN0S2luZW1hdGljcy50YXJnZXREdXN0QW5nbGUpO1xuICAgIGNvbnN0IGF2Z0FjYyA9IE1hdGgucm91bmQoKGlvbkFjYyArIGR1c3RBY2MpICogMC41KTtcblxuICAgIC8vIExvY2staW4gY2hpbWUgZmVlZGJhY2tcbiAgICBjb25zdCBpb25Mb2NrZWQgPSBpb25BY2MgPj0gODI7XG4gICAgY29uc3QgZHVzdExvY2tlZCA9IGR1c3RBY2MgPj0gODI7XG4gICAgaWYgKChpb25Mb2NrZWQgJiYgIXRoaXMuaW9uTG9ja2VkUHJldikgfHwgKGR1c3RMb2NrZWQgJiYgIXRoaXMuZHVzdExvY2tlZFByZXYpKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xvY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1IH0pO1xuICAgIH1cbiAgICB0aGlzLmlvbkxvY2tlZFByZXYgPSBpb25Mb2NrZWQ7XG4gICAgdGhpcy5kdXN0TG9ja2VkUHJldiA9IGR1c3RMb2NrZWQ7XG5cbiAgICAvLyBIYW5kbGUgVHV0b3JpYWwgUHJvZ3Jlc3Npb25cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPiAwKSB7XG4gICAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsKGR0LCBpb25BY2MsIGR1c3RBY2MpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnVwZGF0ZU9yYml0UHJvZ3Jlc3Npb24oZHQsIGF2Z0FjYyk7XG4gICAgICB0aGlzLnVwZGF0ZVBlcmloZWxpb25QdXp6bGUoZHQsIGF2Z0FjYyk7XG4gICAgICB0aGlzLnVwZGF0ZVNvbGFyRmxhcmUoZHQpO1xuICAgICAgdGhpcy51cGRhdGVTcGVjdHJhTm9kZXMoZHQsIGF2Z0FjYyk7XG5cbiAgICAgIC8vIFNjb3JlICYgSW50ZWdyaXR5IHRpY2tcbiAgICAgIHRoaXMuc2NvcmVUaWNrQWNjdW0gKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zY29yZVRpY2tBY2N1bSA+PSAwLjI1KSB7XG4gICAgICAgIHRoaXMuc2NvcmVUaWNrQWNjdW0gLT0gMC4yNTtcbiAgICAgICAgaWYgKGF2Z0FjYyA+PSA3OCkge1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZCg0ICsgKGF2Z0FjYyAtIDc1KSAqIDAuMzUpO1xuICAgICAgICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmludGVncml0eSArIDAuMzUpO1xuICAgICAgICB9IGVsc2UgaWYgKGF2Z0FjYyA8IDQ1KSB7XG4gICAgICAgICAgY29uc3QgZHJhaW4gPSB0aGlzLmZsYXJlLnBoYXNlID09PSAnd2F2ZScgPyAzLjIgOiB0aGlzLnB1enpsZS5hY3RpdmUgPyAyLjQgOiAxLjE7XG4gICAgICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLmludGVncml0eSAtIGRyYWluKTtcbiAgICAgICAgICBpZiAodGhpcy5pbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5lbmRNaXNzaW9uKGZhbHNlKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmVtaXRBbmRVcGRhdGVQYXJ0aWNsZXMoZHQsIGlvbkFjYywgZHVzdEFjYyk7XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuXG4gICAgLy8gU3luYyBET00gSFVEIGF0IH4xNSBIelxuICAgIHRoaXMuaHVkU3luY0FjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLmh1ZFN5bmNBY2N1bSA+PSAwLjA2Nikge1xuICAgICAgdGhpcy5odWRTeW5jQWNjdW0gPSAwO1xuICAgICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbChkdDogbnVtYmVyLCBpb25BY2M6IG51bWJlciwgZHVzdEFjYzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAxKSB7XG4gICAgICBpZiAoaW9uQWNjID49IDgwKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxIb2xkVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnR1dG9yaWFsSG9sZFRpbWVyID49IDAuNDUpIHtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICAgICAgdGhpcy50dXRvcmlhbEhvbGRUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwdXp6bGVfd2luJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMubGFzdEtpbmVtYXRpY3MueCwgdGhpcy5sYXN0S2luZW1hdGljcy55IC0gMzQsICdJT04gVEFJTCBMT0NLRUQhJywgJyM1Y2UxZmYnKTtcbiAgICAgICAgICB0aGlzLnVpLnNob3dUdXRvcmlhbFN0ZXAodGhpcy5nZXRUdXRvcmlhbFN0ZXBJbmZvKDIpKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEhvbGRUaW1lciA9IDA7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMikge1xuICAgICAgaWYgKGR1c3RBY2MgPj0gODApIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEhvbGRUaW1lciArPSBkdDtcbiAgICAgICAgaWYgKHRoaXMudHV0b3JpYWxIb2xkVGltZXIgPj0gMC40NSkge1xuICAgICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsSG9sZFRpbWVyID0gMDtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3B1enpsZV93aW4nLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5sYXN0S2luZW1hdGljcy54LCB0aGlzLmxhc3RLaW5lbWF0aWNzLnkgLSAzNCwgJ0RVU1QgQVJDIExPQ0tFRCEnLCAnI2ZmY2I2NicpO1xuICAgICAgICAgIHRoaXMuc3Bhd25UdXRvcmlhbFNwZWN0cnVtKCk7XG4gICAgICAgICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKHRoaXMuZ2V0VHV0b3JpYWxTdGVwSW5mbygzKSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxIb2xkVGltZXIgPSAwO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDMpIHtcbiAgICAgIHRoaXMudXBkYXRlU3BlY3RyYU5vZGVzKGR0LCBNYXRoLnJvdW5kKChpb25BY2MgKyBkdXN0QWNjKSAqIDAuNSkpO1xuICAgICAgaWYgKHRoaXMuc3BlY3RyYUNvbGxlY3RlZCA+PSAxKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gNDtcbiAgICAgICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKHRoaXMuZ2V0VHV0b3JpYWxTdGVwSW5mbyg0KSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVPcmJpdFByb2dyZXNzaW9uKF9kdDogbnVtYmVyLCBfYXZnQWNjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwaGFzZSA9IHRoaXMubGFzdEtpbmVtYXRpY3MucGhhc2U7XG5cbiAgICAvLyBEZXRlY3QgY3Jvc3NpbmcgYXBoZWxpb24gKEUgd3JhcHMgZnJvbSA+IDUuNSBiYWNrIHRvIDwgMS4wKSAtPiBDb21wbGV0ZWQgYW4gT3JiaXQhXG4gICAgaWYgKHRoaXMucHJldk9yYml0RSA+IDUuNCAmJiB0aGlzLm9yYml0RSA8IDEuMCkge1xuICAgICAgdGhpcy5zY29yZSArPSAzMDA7XG4gICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5pbnRlZ3JpdHkgKyAyMCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3B1enpsZV93aW4nKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5sYXN0S2luZW1hdGljcy54LCB0aGlzLmxhc3RLaW5lbWF0aWNzLnkgLSAzNiwgYE9SQklUICR7dGhpcy5vcmJpdE51bWJlcn0gQ09NUExFVEUhICszMDBgLCAnIzVlZjJhNScpO1xuXG4gICAgICBpZiAodGhpcy5vcmJpdE51bWJlciA+PSBNQVhfT1JCSVRTKSB7XG4gICAgICAgIHRoaXMuZW5kTWlzc2lvbih0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5vcmJpdE51bWJlcisrO1xuICAgICAgdGhpcy5wdXp6bGUuY29tcGxldGVkVGhpc09yYml0ID0gZmFsc2U7XG4gICAgICB0aGlzLnNwYXduT3JiaXRTcGVjdHJhKCk7XG4gICAgfVxuXG4gICAgLy8gVHJpZ2dlciBwaGFzZS1iYXNlZCBlZHVjYXRpb25hbCBwb3AtdXBzICYgUGVyaWhlbGlvbiBUaW1lZCBWZWN0b3IgUHV6emxlXG4gICAgaWYgKHBoYXNlICE9PSB0aGlzLnByZXZQaGFzZSkge1xuICAgICAgaWYgKHBoYXNlID09PSAncGVyaWhlbGlvbicpIHtcbiAgICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ3BlcmloZWxpb24nKTtcbiAgICAgICAgaWYgKCF0aGlzLnB1enpsZS5jb21wbGV0ZWRUaGlzT3JiaXQpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0UGVyaWhlbGlvblB1enpsZSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHBoYXNlID09PSAnb3V0Ym91bmQnKSB7XG4gICAgICAgIHRoaXMucXVldWVDb25jZXB0KCdvdXRib3VuZF90YWlscycpO1xuICAgICAgfVxuICAgICAgdGhpcy5wcmV2UGhhc2UgPSBwaGFzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0UGVyaWhlbGlvblB1enpsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnB1enpsZSA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIHRvdGFsVGltZTogTWF0aC5tYXgoMTAsIDE0IC0gKHRoaXMub3JiaXROdW1iZXIgLSAxKSAqIDEuNSksXG4gICAgICB0aW1lUmVtYWluaW5nOiBNYXRoLm1heCgxMCwgMTQgLSAodGhpcy5vcmJpdE51bWJlciAtIDEpICogMS41KSxcbiAgICAgIGxvY2tQcm9ncmVzczogMCxcbiAgICAgIGNvbXBsZXRlZFRoaXNPcmJpdDogZmFsc2UsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGVyaWhlbGlvblB1enpsZShkdDogbnVtYmVyLCBhdmdBY2M6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5wdXp6bGUuYWN0aXZlKSByZXR1cm47XG5cbiAgICB0aGlzLnB1enpsZS50aW1lUmVtYWluaW5nIC09IGR0O1xuICAgIGlmIChhdmdBY2MgPj0gODApIHtcbiAgICAgIHRoaXMucHV6emxlLmxvY2tQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMucHV6emxlLmxvY2tQcm9ncmVzcyArIGR0IC8gMi40KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wdXp6bGUubG9ja1Byb2dyZXNzID0gTWF0aC5tYXgoMCwgdGhpcy5wdXp6bGUubG9ja1Byb2dyZXNzIC0gZHQgKiAwLjI1KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wdXp6bGUubG9ja1Byb2dyZXNzID49IDEpIHtcbiAgICAgIHRoaXMucHV6emxlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5wdXp6bGUuY29tcGxldGVkVGhpc09yYml0ID0gdHJ1ZTtcbiAgICAgIHRoaXMucHV6emxlc0NvbXBsZXRlZCsrO1xuICAgICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5pbnRlZ3JpdHkgKyAxNSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3B1enpsZV93aW4nKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5sYXN0S2luZW1hdGljcy54LCB0aGlzLmxhc3RLaW5lbWF0aWNzLnkgLSA0MiwgJ1BFUklIRUxJT04gQ0FMSUJSQVRFRCEgKzI1MCcsICcjZmZjYjY2Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucHV6emxlLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgdGhpcy5wdXp6bGUuYWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnB1enpsZS5jb21wbGV0ZWRUaGlzT3JiaXQgPSB0cnVlO1xuICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1heCgxMCwgdGhpcy5pbnRlZ3JpdHkgLSAxMik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMubGFzdEtpbmVtYXRpY3MueCwgdGhpcy5sYXN0S2luZW1hdGljcy55IC0gNDIsICdQRVJJSEVMSU9OIFdJTkRPVyBNSVNTRUQnLCAnI2ZmNWI3ZicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU29sYXJGbGFyZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmxhcmUucGhhc2UgPT09ICdpZGxlJykge1xuICAgICAgdGhpcy5mbGFyZS50aW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmZsYXJlLnRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5mbGFyZS5waGFzZSA9ICd3YXJuaW5nJztcbiAgICAgICAgdGhpcy5mbGFyZS50aW1lciA9IDIuNjtcbiAgICAgICAgdGhpcy5mbGFyZS53YXZlUmFkaXVzID0gMzUgKiB0aGlzLmdlb20uc2NhbGU7XG4gICAgICAgIHRoaXMuZmxhcmUuaGFzSGl0Q29tZXQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmbGFyZV93YXJuJyk7XG4gICAgICAgIHRoaXMucXVldWVDb25jZXB0KCdzb2xhcl9mbGFyZScpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5mbGFyZS5waGFzZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICB0aGlzLmZsYXJlLnRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZmxhcmUudGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmZsYXJlLnBoYXNlID0gJ3dhdmUnO1xuICAgICAgICB0aGlzLmZsYXJlLndhdmVSYWRpdXMgPSA0MCAqIHRoaXMuZ2VvbS5zY2FsZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmbGFyZV9oaXQnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuZmxhcmUucGhhc2UgPT09ICd3YXZlJykge1xuICAgICAgY29uc3Qgd2F2ZVNwZWVkID0gMzQwICogdGhpcy5nZW9tLnNjYWxlO1xuICAgICAgdGhpcy5mbGFyZS53YXZlUmFkaXVzICs9IHdhdmVTcGVlZCAqIGR0O1xuXG4gICAgICAvLyBDaGVjayBpbXBhY3QgYWdhaW5zdCBjb21ldCBkaXN0YW5jZSBmcm9tIFN1blxuICAgICAgY29uc3QgY29tZXREaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgICAgdGhpcy5nZW9tLnN1blgsXG4gICAgICAgIHRoaXMuZ2VvbS5zdW5ZLFxuICAgICAgICB0aGlzLmxhc3RLaW5lbWF0aWNzLngsXG4gICAgICAgIHRoaXMubGFzdEtpbmVtYXRpY3MueVxuICAgICAgKTtcbiAgICAgIGlmICghdGhpcy5mbGFyZS5oYXNIaXRDb21ldCAmJiB0aGlzLmZsYXJlLndhdmVSYWRpdXMgPj0gY29tZXREaXN0KSB7XG4gICAgICAgIHRoaXMuZmxhcmUuaGFzSGl0Q29tZXQgPSB0cnVlO1xuICAgICAgICAvLyBTY3JhbWJsZSBib3RoIHRhaWwgdmVjdG9ycyBkcmFtYXRpY2FsbHkhXG4gICAgICAgIGNvbnN0IGRpciA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxIDogLTE7XG4gICAgICAgIGNvbnN0IGlvbktpY2sgPSBkaXIgKiAoMC43OCArIE1hdGgucmFuZG9tKCkgKiAwLjQ1KTtcbiAgICAgICAgY29uc3QgZHVzdEtpY2sgPSAtZGlyICogKDAuNjUgKyBNYXRoLnJhbmRvbSgpICogMC40Mik7XG4gICAgICAgIHRoaXMucGxheWVySW9uQW5nbGUgPSB3cmFwQW5nbGVTaWduZWQodGhpcy5wbGF5ZXJJb25BbmdsZSArIGlvbktpY2spO1xuICAgICAgICB0aGlzLnBsYXllckR1c3RBbmdsZSA9IHdyYXBBbmdsZVNpZ25lZCh0aGlzLnBsYXllckR1c3RBbmdsZSArIGR1c3RLaWNrKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAwOCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5sYXN0S2luZW1hdGljcy54LCB0aGlzLmxhc3RLaW5lbWF0aWNzLnkgLSAzNiwgJ0ZMQVJFIFBVU0hCQUNLISBSRUFMSUdOIScsICcjZmY1YjdmJyk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmZsYXJlLndhdmVSYWRpdXMgPj0gdGhpcy5mbGFyZS5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5mbGFyZS5waGFzZSA9ICdpZGxlJztcbiAgICAgICAgLy8gTmV4dCBmbGFyZSBjb21lcyBzb29uZXIgb24gaGlnaGVyIG9yYml0c1xuICAgICAgICB0aGlzLmZsYXJlLnRpbWVyID0gTWF0aC5tYXgoMTEsIDE5IC0gKHRoaXMub3JiaXROdW1iZXIgLSAxKSAqIDMpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0gQ29tYSBTcGVjdHJhIENvbGxlY3RpYmxlcyAtLS0tXG5cbiAgcHJpdmF0ZSBjbGVhclNwZWN0cmFOb2RlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5zcGVjdHJhTm9kZXMpIHtcbiAgICAgIG5vZGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIG5vZGUucmluZy5kZXN0cm95KCk7XG4gICAgICBub2RlLmxhYmVsLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5zcGVjdHJhTm9kZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25UdXRvcmlhbFNwZWN0cnVtKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJTcGVjdHJhTm9kZXMoKTtcbiAgICB0aGlzLmNyZWF0ZVNwZWN0cnVtTm9kZSh0aGlzLm9yYml0RSArIDAuMTgsIDQ0ICogdGhpcy5nZW9tLnNjYWxlLCBDT01BX01PTEVDVUxFU1swXSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduT3JiaXRTcGVjdHJhKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJTcGVjdHJhTm9kZXMoKTtcbiAgICBjb25zdCBhbmdsZXMgPSBbTWF0aC5QSSAqIDAuNjUsIE1hdGguUEkgKiAwLjk2LCBNYXRoLlBJICogMS4zOCwgTWF0aC5QSSAqIDEuNzQsIE1hdGguUEkgKiAwLjIyXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFuZ2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbW9sID0gQ09NQV9NT0xFQ1VMRVNbKHRoaXMub3JiaXROdW1iZXIgKiAyICsgaSkgJSBDT01BX01PTEVDVUxFUy5sZW5ndGhdO1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gLSgxOCArIChpICUgMikgKiAxNCkgKiB0aGlzLmdlb20uc2NhbGU7XG4gICAgICB0aGlzLmNyZWF0ZVNwZWN0cnVtTm9kZShhbmdsZXNbaV0sIG9mZnNldCwgbW9sKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNwZWN0cnVtTm9kZShvcmJpdEU6IG51bWJlciwgcmFkaWFsT2Zmc2V0OiBudW1iZXIsIG1vbGVjdWxlOiBTcGVjdHJ1bU1vbGVjdWxlKTogdm9pZCB7XG4gICAgY29uc3QgaWQgPSB0aGlzLm5leHRTcGVjdHJ1bUlkKys7XG4gICAgY29uc3Qgc3R1Yk5vZGUgPSB7IG9yYml0RSwgcmFkaWFsT2Zmc2V0IH07XG4gICAgY29uc3QgcHQgPSB0aGlzLmdldFNwZWN0cnVtUG9zaXRpb24oc3R1Yk5vZGUpO1xuXG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHB0LngsIHB0LnksIDI0ICogdGhpcy5nZW9tLnNjYWxlLCBtb2xlY3VsZS5jb2xvciwgMC4xNClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBtb2xlY3VsZS5jb2xvciwgMC44NSlcbiAgICAgIC5zZXREZXB0aCg2KTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UocHQueCwgcHQueSwgJ3NwZWN0cnVtX3NhbXBsZScpXG4gICAgICAuc2V0U2NhbGUoMC4xNSAqIHRoaXMuZ2VvbS5zY2FsZSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHB0LngsIHB0LnkgKyAyMiAqIHRoaXMuZ2VvbS5zY2FsZSwgbW9sZWN1bGUuZm9ybXVsYSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmYzY2YnLFxuICAgICAgICBzdHJva2U6ICcjMDQwYTE4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgdGhpcy5zcGVjdHJhTm9kZXMucHVzaCh7XG4gICAgICBpZCxcbiAgICAgIG9yYml0RSxcbiAgICAgIHJhZGlhbE9mZnNldCxcbiAgICAgIG1vbGVjdWxlLFxuICAgICAgc3ByaXRlLFxuICAgICAgcmluZyxcbiAgICAgIGxhYmVsLFxuICAgICAgY29sbGVjdGVkOiBmYWxzZSxcbiAgICAgIHNjYW5DaGFyZ2U6IDAsXG4gICAgICBwdWxzZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldFNwZWN0cnVtUG9zaXRpb24obm9kZTogeyBvcmJpdEU6IG51bWJlcjsgcmFkaWFsT2Zmc2V0OiBudW1iZXIgfSk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcHQgPSBnZXRPcmJpdFBvaW50KHRoaXMuZ2VvbSwgbm9kZS5vcmJpdEUpO1xuICAgIGNvbnN0IGFudGlBbmdsZSA9IE1hdGguYXRhbjIocHQueSAtIHRoaXMuZ2VvbS5zdW5ZLCBwdC54IC0gdGhpcy5nZW9tLnN1blgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBwdC54ICsgTWF0aC5jb3MoYW50aUFuZ2xlKSAqIG5vZGUucmFkaWFsT2Zmc2V0LFxuICAgICAgeTogcHQueSArIE1hdGguc2luKGFudGlBbmdsZSkgKiBub2RlLnJhZGlhbE9mZnNldCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGVjdHJhTm9kZXMoZHQ6IG51bWJlciwgYXZnQWNjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5zcGVjdHJhTm9kZXMpIHtcbiAgICAgIGlmIChub2RlLmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICBub2RlLnB1bHNlUGhhc2UgKz0gZHQgKiAzLjI7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbihub2RlLnB1bHNlUGhhc2UpICogMC4xMjtcbiAgICAgIG5vZGUucmluZy5zZXRTY2FsZShwdWxzZSk7XG4gICAgICBub2RlLnNwcml0ZS5zZXRTY2FsZSgwLjE1ICogdGhpcy5nZW9tLnNjYWxlICogKDAuOTUgKyBNYXRoLnNpbihub2RlLnB1bHNlUGhhc2UpICogMC4wNikpO1xuXG4gICAgICAvLyBBdXRvLXNjYW4gaWYgY29tZXQgaXMgbmVhciBBTkQgdGFpbHMgYXJlIHdlbGwgYWxpZ25lZCAoPj0gNzUlKVxuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgIHRoaXMubGFzdEtpbmVtYXRpY3MueCxcbiAgICAgICAgdGhpcy5sYXN0S2luZW1hdGljcy55LFxuICAgICAgICBub2RlLnNwcml0ZS54LFxuICAgICAgICBub2RlLnNwcml0ZS55XG4gICAgICApO1xuICAgICAgaWYgKGRpc3QgPD0gMTMwICogdGhpcy5nZW9tLnNjYWxlICYmIGF2Z0FjYyA+PSA3NSkge1xuICAgICAgICBub2RlLnNjYW5DaGFyZ2UgKz0gZHQgKiAxLjY1O1xuICAgICAgICBpZiAobm9kZS5zY2FuQ2hhcmdlID49IDEpIHtcbiAgICAgICAgICB0aGlzLmNvbGxlY3RTcGVjdHJ1bShub2RlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29sbGVjdFNwZWN0cnVtKG5vZGU6IFNwZWN0cnVtTm9kZSk6IHZvaWQge1xuICAgIGlmIChub2RlLmNvbGxlY3RlZCkgcmV0dXJuO1xuICAgIG5vZGUuY29sbGVjdGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNwZWN0cmFDb2xsZWN0ZWQrKztcbiAgICB0aGlzLmNvbGxlY3RlZE1vbGVjdWxlcy5wdXNoKG5vZGUubW9sZWN1bGUpO1xuICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmludGVncml0eSArIDgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3BlY3RyYScpO1xuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIG5vZGUuc3ByaXRlLngsXG4gICAgICBub2RlLnNwcml0ZS55IC0gMTQsXG4gICAgICBgJHtub2RlLm1vbGVjdWxlLmZvcm11bGF9ICR7bm9kZS5tb2xlY3VsZS5uYW1lfSArMTIwYCxcbiAgICAgICcjZmZjYjY2J1xuICAgICk7XG5cbiAgICBub2RlLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgbm9kZS5yaW5nLmRlc3Ryb3koKTtcbiAgICBub2RlLmxhYmVsLmRlc3Ryb3koKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiAhdGhpcy5zZWVuQ29uY2VwdHMuaGFzKCdjb21hX3NwZWN0cmEnKSkge1xuICAgICAgdGhpcy5xdWV1ZUNvbmNlcHQoJ2NvbWFfc3BlY3RyYScpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA0MGExOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7IHRleHQsIHZ5OiAtMjgsIGxpZmU6IDAsIG1heExpZmU6IDEuNDUgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsb2F0aW5nVGV4dHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nVGV4dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZ0ID0gdGhpcy5mbG9hdGluZ1RleHRzW2ldO1xuICAgICAgZnQubGlmZSArPSBkdDtcbiAgICAgIGZ0LnRleHQueSArPSBmdC52eSAqIGR0O1xuICAgICAgZnQudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gZnQubGlmZSAvIGZ0Lm1heExpZmUpKTtcbiAgICAgIGlmIChmdC5saWZlID49IGZ0Lm1heExpZmUpIHtcbiAgICAgICAgZnQudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbmRNaXNzaW9uKHZpY3Rvcnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5hY3RpdmVEcmFnID0gbnVsbDtcbiAgICB0aGlzLnB1enpsZS5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmZsYXJlLnBoYXNlID0gJ2lkbGUnO1xuXG4gICAgY29uc3QgbmV3QmVzdCA9IE1hdGgubWF4KHRoaXMucHJvZmlsZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMucHJvZmlsZSA9IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IG5ld0Jlc3QsXG4gICAgICBiZXN0U3BlY3RyYTogTWF0aC5tYXgodGhpcy5wcm9maWxlLmJlc3RTcGVjdHJhLCB0aGlzLnNwZWN0cmFDb2xsZWN0ZWQpLFxuICAgICAgY29tcGxldGVkTWlzc2lvbnM6IHRoaXMucHJvZmlsZS5jb21wbGV0ZWRNaXNzaW9ucyArICh2aWN0b3J5ID8gMSA6IDApLFxuICAgIH07XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2NvbWV0X3Byb2ZpbGVfdjEnLCB0aGlzLnByb2ZpbGUpO1xuXG4gICAgaWYgKHZpY3RvcnkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncHV6emxlX3dpbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2ZsYXJlX2hpdCcpO1xuICAgIH1cblxuICAgIHRoaXMudWkuc2hvd0dhbWVPdmVyKHZpY3RvcnksIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICAvLyAtLS0tIFBhcnRpY2xlcyAmIFdpbmQgU3RyZWFrcyAtLS0tXG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kU3RyZWFrcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbWF4RGlzdCA9IE1hdGguaHlwb3QodGhpcy5nZW9tLndpZHRoLCB0aGlzLmdlb20uaGVpZ2h0KSAqIDAuNjU7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgIHMuZGlzdCArPSBzLnNwZWVkICogZHQ7XG4gICAgICBpZiAocy5kaXN0ID4gbWF4RGlzdCkge1xuICAgICAgICBzLmRpc3QgPSAzOCAqIHRoaXMuZ2VvbS5zY2FsZTtcbiAgICAgICAgcy5hbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRBbmRVcGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlciwgaW9uQWNjOiBudW1iZXIsIGR1c3RBY2M6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGsgPSB0aGlzLmxhc3RLaW5lbWF0aWNzO1xuICAgIGNvbnN0IHRhaWxMZW4gPSAxMTYgKiB0aGlzLmdlb20uc2NhbGUgKiBrLnRhaWxMZW5ndGhGYWN0b3I7XG5cbiAgICB0aGlzLnBhcnRpY2xlRW1pdEFjY3VtICs9IGR0O1xuICAgIGNvbnN0IGVtaXRJbnRlcnZhbCA9IDAuMDIyO1xuICAgIHdoaWxlICh0aGlzLnBhcnRpY2xlRW1pdEFjY3VtID49IGVtaXRJbnRlcnZhbCkge1xuICAgICAgdGhpcy5wYXJ0aWNsZUVtaXRBY2N1bSAtPSBlbWl0SW50ZXJ2YWw7XG5cbiAgICAgIC8vIFN0cmFpZ2h0IEJsdWUgSW9uIFRhaWwgcGFydGljbGVzIChmYXN0ISlcbiAgICAgIGNvbnN0IGlvblNwcmVhZCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDk7XG4gICAgICBjb25zdCBpb25TcGQgPSAoMTgwICsgTWF0aC5yYW5kb20oKSAqIDExMCkgKiB0aGlzLmdlb20uc2NhbGU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogay54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNixcbiAgICAgICAgeTogay55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNixcbiAgICAgICAgdng6IE1hdGguY29zKHRoaXMucGxheWVySW9uQW5nbGUgKyBpb25TcHJlYWQpICogaW9uU3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4odGhpcy5wbGF5ZXJJb25BbmdsZSArIGlvblNwcmVhZCkgKiBpb25TcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6ICh0YWlsTGVuIC8gaW9uU3BkKSAqICgwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUpLFxuICAgICAgICBzaXplOiAoaW9uQWNjID49IDgwID8gMy4yIDogMi4zKSAqIHRoaXMuZ2VvbS5zY2FsZSxcbiAgICAgICAga2luZDogJ2lvbicsXG4gICAgICB9KTtcblxuICAgICAgLy8gQ3VydmVkIEdvbGRlbiBEdXN0IFRhaWwgcGFydGljbGVzIChzbG93ZXIsIHdpZGVyIGZhbiEpXG4gICAgICBjb25zdCBkdXN0U3ByZWFkID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yMjtcbiAgICAgIGNvbnN0IGR1c3RTcGQgPSAoOTUgKyBNYXRoLnJhbmRvbSgpICogNjUpICogdGhpcy5nZW9tLnNjYWxlO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGsueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIHk6IGsueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyh0aGlzLnBsYXllckR1c3RBbmdsZSArIGR1c3RTcHJlYWQpICogZHVzdFNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKHRoaXMucGxheWVyRHVzdEFuZ2xlICsgZHVzdFNwcmVhZCkgKiBkdXN0U3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAodGFpbExlbiAqIDAuOSAvIGR1c3RTcGQpICogKDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjQ1KSxcbiAgICAgICAgc2l6ZTogKGR1c3RBY2MgPj0gODAgPyAzLjYgOiAyLjUpICogdGhpcy5nZW9tLnNjYWxlLFxuICAgICAgICBraW5kOiAnZHVzdCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDYXAgcGFydGljbGUgcG9vbCBmb3Igc21vb3RoIDYwZnBzIG9uIHBob25lc1xuICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPiAyNjApIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZSgwLCB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAyNjApO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBpZiAocC5raW5kID09PSAnZHVzdCcpIHtcbiAgICAgICAgLy8gR2VudGxlIG9yYml0YWwgbGFnIGRyaWZ0IG9uIGR1c3QgZ3JhaW5zXG4gICAgICAgIHAudnggLT0gay52eCAqIDE4ICogZHQ7XG4gICAgICAgIHAudnkgLT0gay52eSAqIDE4ICogZHQ7XG4gICAgICB9XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLSBSZW5kZXJpbmcgLS0tLVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2VvbTtcbiAgICBjb25zdCBrID0gdGhpcy5sYXN0S2luZW1hdGljcztcblxuICAgIHRoaXMuY29tZXRTcHJpdGUuc2V0UG9zaXRpb24oay54LCBrLnkpO1xuXG4gICAgLy8gMS4gUmFkaWFsIFNvbGFyIFdpbmQgRmxvdyBTdHJlYWtzIChtYWtlcyBvdXR3YXJkIHB1c2ggZnJvbSBTdW4gdW5taXN0YWthYmxlISlcbiAgICB0aGlzLndpbmRHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy53aW5kU3RyZWFrcykge1xuICAgICAgY29uc3QgeDEgPSBnLnN1blggKyBNYXRoLmNvcyhzLmFuZ2xlKSAqIHMuZGlzdDtcbiAgICAgIGNvbnN0IHkxID0gZy5zdW5ZICsgTWF0aC5zaW4ocy5hbmdsZSkgKiBzLmRpc3Q7XG4gICAgICBjb25zdCB4MiA9IGcuc3VuWCArIE1hdGguY29zKHMuYW5nbGUpICogKHMuZGlzdCArIHMubGVuZ3RoICogZy5zY2FsZSk7XG4gICAgICBjb25zdCB5MiA9IGcuc3VuWSArIE1hdGguc2luKHMuYW5nbGUpICogKHMuZGlzdCArIHMubGVuZ3RoICogZy5zY2FsZSk7XG4gICAgICB0aGlzLndpbmRHZngubGluZVN0eWxlKDEuNCwgMHg2ZmQ5ZmYsIHMuYWxwaGEpO1xuICAgICAgdGhpcy53aW5kR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy53aW5kR2Z4Lm1vdmVUbyh4MSwgeTEpO1xuICAgICAgdGhpcy53aW5kR2Z4LmxpbmVUbyh4MiwgeTIpO1xuICAgICAgdGhpcy53aW5kR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBFbGxpcHRpY2FsIE9yYml0IFBhdGggKyBTdW4gQ29yb25hIEdsb3cgKyBQZXJpaGVsaW9uL0FwaGVsaW9uIE1hcmtlcnNcbiAgICB0aGlzLm9yYml0R2Z4LmNsZWFyKCk7XG4gICAgLy8gU29mdCBTdW4gb3V0ZXIgYXVyYVxuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuNSkgKiAwLjA2O1xuICAgIHRoaXMub3JiaXRHZnguZmlsbFN0eWxlKDB4ZmZhYTMzLCAwLjExKTtcbiAgICB0aGlzLm9yYml0R2Z4LmZpbGxDaXJjbGUoZy5zdW5YLCBnLnN1blksIDY4ICogZy5zY2FsZSAqIHB1bHNlKTtcbiAgICB0aGlzLm9yYml0R2Z4LmZpbGxTdHlsZSgweGZmZDI3NSwgMC4xNik7XG4gICAgdGhpcy5vcmJpdEdmeC5maWxsQ2lyY2xlKGcuc3VuWCwgZy5zdW5ZLCA0NiAqIGcuc2NhbGUgKiBwdWxzZSk7XG5cbiAgICAvLyBDcmlzcCBsdW1pbm91cyBlbGxpcHRpY2FsIG9yYml0IHRyYWNrXG4gICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoMiwgMHg0ZWE4ZmYsIDAuMzYpO1xuICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlRWxsaXBzZShnLmN4LCBnLmN5LCBnLmEgKiAyLCBnLmIgKiAyKTtcblxuICAgIC8vIFBlcmloZWxpb24gJiBBcGhlbGlvbiBtaWxlc3RvbmUgZG90c1xuICAgIHRoaXMub3JiaXRHZnguZmlsbFN0eWxlKDB4ZmZjYjY2LCAwLjk1KTtcbiAgICB0aGlzLm9yYml0R2Z4LmZpbGxDaXJjbGUoZy5wZXJpaGVsaW9uWCwgZy5wZXJpaGVsaW9uWSwgNSAqIGcuc2NhbGUpO1xuICAgIHRoaXMub3JiaXRHZnguZmlsbFN0eWxlKDB4N2NiOGZmLCAwLjc1KTtcbiAgICB0aGlzLm9yYml0R2Z4LmZpbGxDaXJjbGUoZy5hcGhlbGlvblgsIGcuYXBoZWxpb25ZLCA0ICogZy5zY2FsZSk7XG5cbiAgICAvLyBTdWJ0bGUgcmFkaWFsIGxpbmUgZnJvbSBTdW4gdG8gQ29tZXQgc28gYW50aS1zdW53YXJkIGdlb21ldHJ5IGlzIGNyeXN0YWwgY2xlYXIhXG4gICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoMS4yLCAweGZmZDI3NSwgMC4yMik7XG4gICAgdGhpcy5vcmJpdEdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLm9yYml0R2Z4Lm1vdmVUbyhnLnN1blgsIGcuc3VuWSk7XG4gICAgdGhpcy5vcmJpdEdmeC5saW5lVG8oay54LCBrLnkpO1xuICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gMy4gTWFnbmV0aWMgU29sYXIgRmxhcmUgVmlzdWFsc1xuICAgIHRoaXMuZmxhcmVHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5mbGFyZS5waGFzZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICBjb25zdCB3YXJuUHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxNik7XG4gICAgICB0aGlzLmZsYXJlR2Z4LmxpbmVTdHlsZSg0LCAweGZmNWI3ZiwgMC40NSArIHdhcm5QdWxzZSAqIDAuNDUpO1xuICAgICAgdGhpcy5mbGFyZUdmeC5zdHJva2VDaXJjbGUoZy5zdW5YLCBnLnN1blksICg1MiArIHdhcm5QdWxzZSAqIDE4KSAqIGcuc2NhbGUpO1xuICAgICAgdGhpcy5mbGFyZUdmeC5maWxsU3R5bGUoMHhmZjViN2YsIDAuMTQgKyB3YXJuUHVsc2UgKiAwLjEyKTtcbiAgICAgIHRoaXMuZmxhcmVHZnguZmlsbENpcmNsZShnLnN1blgsIGcuc3VuWSwgNTggKiBnLnNjYWxlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZmxhcmUucGhhc2UgPT09ICd3YXZlJykge1xuICAgICAgdGhpcy5mbGFyZUdmeC5saW5lU3R5bGUoNiwgMHhmZjViN2YsIDAuNzgpO1xuICAgICAgdGhpcy5mbGFyZUdmeC5zdHJva2VDaXJjbGUoZy5zdW5YLCBnLnN1blksIHRoaXMuZmxhcmUud2F2ZVJhZGl1cyk7XG4gICAgICB0aGlzLmZsYXJlR2Z4LmxpbmVTdHlsZSgxNCwgMHhmZjhhNGMsIDAuMjUpO1xuICAgICAgdGhpcy5mbGFyZUdmeC5zdHJva2VDaXJjbGUoZy5zdW5YLCBnLnN1blksIE1hdGgubWF4KDEwLCB0aGlzLmZsYXJlLndhdmVSYWRpdXMgLSA4KSk7XG4gICAgfVxuXG4gICAgLy8gNC4gVHdpbiBDb21ldCBUYWlscyArIFRhcmdldCBHdWlkZSBWZWN0b3JzXG4gICAgdGhpcy50YWlsR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgdGFpbExlbiA9IDExNiAqIGcuc2NhbGUgKiBrLnRhaWxMZW5ndGhGYWN0b3I7XG4gICAgY29uc3QgaW9uQWNjID0gYWxpZ25tZW50UGVyY2VudCh0aGlzLnBsYXllcklvbkFuZ2xlLCBrLnRhcmdldElvbkFuZ2xlKTtcbiAgICBjb25zdCBkdXN0QWNjID0gYWxpZ25tZW50UGVyY2VudCh0aGlzLnBsYXllckR1c3RBbmdsZSwgay50YXJnZXREdXN0QW5nbGUpO1xuXG4gICAgLy8gRHJhdyBUYXJnZXQgR3VpZGUgTGluZXMgZHVyaW5nIGFjdGl2ZSBwbGF5IChzdHJvbmdlciBpbiB0dXRvcmlhbCwgc3VidGxlciBpbiBsYXRlciBvcmJpdHMpXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGd1aWRlQWxwaGEgPSB0aGlzLnR1dG9yaWFsU3RlcCA+IDAgPyAwLjc4IDogTWF0aC5tYXgoMC4yOCwgMC41NSAtICh0aGlzLm9yYml0TnVtYmVyIC0gMSkgKiAwLjEpO1xuICAgICAgLy8gVGFyZ2V0IElvbiBzdHJhaWdodCBkb3R0ZWQgZ3VpZGVcbiAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoXG4gICAgICAgIHRoaXMudGFpbEdmeCxcbiAgICAgICAgay54LFxuICAgICAgICBrLnksXG4gICAgICAgIGsueCArIE1hdGguY29zKGsudGFyZ2V0SW9uQW5nbGUpICogdGFpbExlbixcbiAgICAgICAgay55ICsgTWF0aC5zaW4oay50YXJnZXRJb25BbmdsZSkgKiB0YWlsTGVuLFxuICAgICAgICAweDVjZTFmZixcbiAgICAgICAgZ3VpZGVBbHBoYSxcbiAgICAgICAgMlxuICAgICAgKTtcbiAgICAgIC8vIFRhcmdldCBEdXN0IGN1cnZlZCBkb3R0ZWQgZ3VpZGVcbiAgICAgIHRoaXMuZHJhd0Rhc2hlZER1c3RBcmModGhpcy50YWlsR2Z4LCBrLngsIGsueSwgay50YXJnZXREdXN0QW5nbGUsIHRhaWxMZW4gKiAwLjkyLCBrLnZ4LCBrLnZ5LCAweGZmY2I2NiwgZ3VpZGVBbHBoYSk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBQbGF5ZXIncyBTdHJhaWdodCBCbHVlIElvbiBUYWlsXG4gICAgY29uc3QgaW9uRW5kWCA9IGsueCArIE1hdGguY29zKHRoaXMucGxheWVySW9uQW5nbGUpICogdGFpbExlbjtcbiAgICBjb25zdCBpb25FbmRZID0gay55ICsgTWF0aC5zaW4odGhpcy5wbGF5ZXJJb25BbmdsZSkgKiB0YWlsTGVuO1xuICAgIHRoaXMuaW9uSGFuZGxlUG9zLnggPSBpb25FbmRYO1xuICAgIHRoaXMuaW9uSGFuZGxlUG9zLnkgPSBpb25FbmRZO1xuXG4gICAgY29uc3QgaW9uR2xvd0FscGhhID0gaW9uQWNjID49IDgwID8gMC41NSA6IDAuMjg7XG4gICAgLy8gT3V0ZXIgcGxhc21hIGdsb3cgd2VkZ2VcbiAgICB0aGlzLmRyYXdJb25CZWFtKHRoaXMudGFpbEdmeCwgay54LCBrLnksIHRoaXMucGxheWVySW9uQW5nbGUsIHRhaWxMZW4sIDE2ICogZy5zY2FsZSwgMHgyYWE4ZmYsIGlvbkdsb3dBbHBoYSAqIDAuNTUpO1xuICAgIC8vIElubmVyIGJyaWdodCBwbGFzbWEgY29yZVxuICAgIHRoaXMuZHJhd0lvbkJlYW0odGhpcy50YWlsR2Z4LCBrLngsIGsueSwgdGhpcy5wbGF5ZXJJb25BbmdsZSwgdGFpbExlbiAqIDAuOTYsIDYgKiBnLnNjYWxlLCAweDljZjJmZiwgaW9uR2xvd0FscGhhICsgMC4zKTtcblxuICAgIC8vIERyYXcgUGxheWVyJ3MgQ3VydmVkIEdvbGRlbiBEdXN0IFRhaWxcbiAgICBjb25zdCBkdXN0TGVuID0gdGFpbExlbiAqIDAuOTI7XG4gICAgY29uc3QgZHVzdFRpcCA9IHRoaXMuZHJhd0R1c3RBcmMoXG4gICAgICB0aGlzLnRhaWxHZngsXG4gICAgICBrLngsXG4gICAgICBrLnksXG4gICAgICB0aGlzLnBsYXllckR1c3RBbmdsZSxcbiAgICAgIGR1c3RMZW4sXG4gICAgICBrLnZ4LFxuICAgICAgay52eSxcbiAgICAgIGR1c3RBY2MgPj0gODAgPyAwLjU4IDogMC4zXG4gICAgKTtcbiAgICB0aGlzLmR1c3RIYW5kbGVQb3MueCA9IGR1c3RUaXAueDtcbiAgICB0aGlzLmR1c3RIYW5kbGVQb3MueSA9IGR1c3RUaXAueTtcblxuICAgIC8vIDUuIFJlbmRlciBQYXJ0aWNsZXNcbiAgICB0aGlzLnBhcnRpY2xlR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgY29uc3QgY29sb3IgPSBwLmtpbmQgPT09ICdpb24nID8gMHg3YmVlZmYgOiAweGZmZDA3MDtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSAqIDAuODUpO1xuICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiAoMC40ICsgYWxwaGEgKiAwLjYpKTtcbiAgICB9XG5cbiAgICAvLyA2LiBSZW5kZXIgSW50ZXJhY3RpdmUgVmVjdG9yIEhhbmRsZXMgJiBDb21ldCBNb3Rpb24gRGlyZWN0aW9uIEFycm93XG4gICAgdGhpcy51aUNhbnZhc0dmeC5jbGVhcigpO1xuXG4gICAgLy8gQ29tZXQgTW90aW9uIEFycm93IChjbGVhcmx5IHNob3dzIGNvbWV0IHZlbG9jaXR5IHZlY3RvciEpXG4gICAgY29uc3QgYXJyb3dEaXN0ID0gNDIgKiBnLnNjYWxlO1xuICAgIGNvbnN0IGF4MSA9IGsueCArIGsudnggKiAoMjIgKiBnLnNjYWxlKTtcbiAgICBjb25zdCBheTEgPSBrLnkgKyBrLnZ5ICogKDIyICogZy5zY2FsZSk7XG4gICAgY29uc3QgYXgyID0gay54ICsgay52eCAqIGFycm93RGlzdDtcbiAgICBjb25zdCBheTIgPSBrLnkgKyBrLnZ5ICogYXJyb3dEaXN0O1xuICAgIHRoaXMudWlDYW52YXNHZngubGluZVN0eWxlKDIuNSwgMHg1ZWYyYTUsIDAuOSk7XG4gICAgdGhpcy51aUNhbnZhc0dmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnVpQ2FudmFzR2Z4Lm1vdmVUbyhheDEsIGF5MSk7XG4gICAgdGhpcy51aUNhbnZhc0dmeC5saW5lVG8oYXgyLCBheTIpO1xuICAgIHRoaXMudWlDYW52YXNHZnguc3Ryb2tlUGF0aCgpO1xuICAgIC8vIEFycm93aGVhZFxuICAgIGNvbnN0IGhlYWRMZW4gPSA4ICogZy5zY2FsZTtcbiAgICB0aGlzLnVpQ2FudmFzR2Z4LmZpbGxTdHlsZSgweDVlZjJhNSwgMC45NSk7XG4gICAgdGhpcy51aUNhbnZhc0dmeC5maWxsVHJpYW5nbGUoXG4gICAgICBheDIgKyBNYXRoLmNvcyhrLm1vdGlvbkFuZ2xlKSAqIDUsXG4gICAgICBheTIgKyBNYXRoLnNpbihrLm1vdGlvbkFuZ2xlKSAqIDUsXG4gICAgICBheDIgKyBNYXRoLmNvcyhrLm1vdGlvbkFuZ2xlICsgMi41KSAqIGhlYWRMZW4sXG4gICAgICBheTIgKyBNYXRoLnNpbihrLm1vdGlvbkFuZ2xlICsgMi41KSAqIGhlYWRMZW4sXG4gICAgICBheDIgKyBNYXRoLmNvcyhrLm1vdGlvbkFuZ2xlIC0gMi41KSAqIGhlYWRMZW4sXG4gICAgICBheTIgKyBNYXRoLnNpbihrLm1vdGlvbkFuZ2xlIC0gMi41KSAqIGhlYWRMZW5cbiAgICApO1xuICAgIHRoaXMubW90aW9uTGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbihheDIgKyBrLnZ4ICogMTgsIGF5MiArIGsudnkgKiAxNClcbiAgICAgIC5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgR3JhYiBIYW5kbGVzICh2aXNpYmxlIGR1cmluZyBnYW1lcGxheSlcbiAgICBjb25zdCBzaG93SGFuZGxlcyA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5pb25IYW5kbGVMYWJlbC5zZXRWaXNpYmxlKHNob3dIYW5kbGVzKTtcbiAgICB0aGlzLmR1c3RIYW5kbGVMYWJlbC5zZXRWaXNpYmxlKHNob3dIYW5kbGVzKTtcblxuICAgIGlmIChzaG93SGFuZGxlcykge1xuICAgICAgY29uc3QgaGFuZGxlUiA9ICh0aGlzLmFjdGl2ZURyYWcgPT09ICdpb24nID8gMjIgOiAxOSkgKiBNYXRoLm1heCgwLjg1LCBnLnNjYWxlKTtcbiAgICAgIGNvbnN0IGlvbkNvbG9yID0gaW9uQWNjID49IDgwID8gMHg1ZWYyYTUgOiAweDVjZTFmZjtcbiAgICAgIHRoaXMudWlDYW52YXNHZnguZmlsbFN0eWxlKDB4MDYxYzM2LCAwLjg1KTtcbiAgICAgIHRoaXMudWlDYW52YXNHZnguZmlsbENpcmNsZSh0aGlzLmlvbkhhbmRsZVBvcy54LCB0aGlzLmlvbkhhbmRsZVBvcy55LCBoYW5kbGVSKTtcbiAgICAgIHRoaXMudWlDYW52YXNHZngubGluZVN0eWxlKDMsIGlvbkNvbG9yLCAwLjk4KTtcbiAgICAgIHRoaXMudWlDYW52YXNHZnguc3Ryb2tlQ2lyY2xlKHRoaXMuaW9uSGFuZGxlUG9zLngsIHRoaXMuaW9uSGFuZGxlUG9zLnksIGhhbmRsZVIpO1xuICAgICAgdGhpcy5pb25IYW5kbGVMYWJlbC5zZXRQb3NpdGlvbih0aGlzLmlvbkhhbmRsZVBvcy54LCB0aGlzLmlvbkhhbmRsZVBvcy55KTtcblxuICAgICAgY29uc3QgZHVzdFIgPSAodGhpcy5hY3RpdmVEcmFnID09PSAnZHVzdCcgPyAyMiA6IDE5KSAqIE1hdGgubWF4KDAuODUsIGcuc2NhbGUpO1xuICAgICAgY29uc3QgZHVzdENvbG9yID0gZHVzdEFjYyA+PSA4MCA/IDB4NWVmMmE1IDogMHhmZmNiNjY7XG4gICAgICB0aGlzLnVpQ2FudmFzR2Z4LmZpbGxTdHlsZSgweDJkMWIwNSwgMC44NSk7XG4gICAgICB0aGlzLnVpQ2FudmFzR2Z4LmZpbGxDaXJjbGUodGhpcy5kdXN0SGFuZGxlUG9zLngsIHRoaXMuZHVzdEhhbmRsZVBvcy55LCBkdXN0Uik7XG4gICAgICB0aGlzLnVpQ2FudmFzR2Z4LmxpbmVTdHlsZSgzLCBkdXN0Q29sb3IsIDAuOTgpO1xuICAgICAgdGhpcy51aUNhbnZhc0dmeC5zdHJva2VDaXJjbGUodGhpcy5kdXN0SGFuZGxlUG9zLngsIHRoaXMuZHVzdEhhbmRsZVBvcy55LCBkdXN0Uik7XG4gICAgICB0aGlzLmR1c3RIYW5kbGVMYWJlbC5zZXRQb3NpdGlvbih0aGlzLmR1c3RIYW5kbGVQb3MueCwgdGhpcy5kdXN0SGFuZGxlUG9zLnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0lvbkJlYW0oXG4gICAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgc3g6IG51bWJlcixcbiAgICBzeTogbnVtYmVyLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgbGVuZ3RoOiBudW1iZXIsXG4gICAgaGFsZldpZHRoOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG54ID0gLU1hdGguc2luKGFuZ2xlKTtcbiAgICBjb25zdCBueSA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICBjb25zdCBleCA9IHN4ICsgTWF0aC5jb3MoYW5nbGUpICogbGVuZ3RoO1xuICAgIGNvbnN0IGV5ID0gc3kgKyBNYXRoLnNpbihhbmdsZSkgKiBsZW5ndGg7XG5cbiAgICBnZnguZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8oc3ggKyBueCAqIChoYWxmV2lkdGggKiAwLjM1KSwgc3kgKyBueSAqIChoYWxmV2lkdGggKiAwLjM1KSk7XG4gICAgZ2Z4LmxpbmVUbyhleCArIG54ICogaGFsZldpZHRoLCBleSArIG55ICogaGFsZldpZHRoKTtcbiAgICBnZngubGluZVRvKGV4IC0gbnggKiBoYWxmV2lkdGgsIGV5IC0gbnkgKiBoYWxmV2lkdGgpO1xuICAgIGdmeC5saW5lVG8oc3ggLSBueCAqIChoYWxmV2lkdGggKiAwLjM1KSwgc3kgLSBueSAqIChoYWxmV2lkdGggKiAwLjM1KSk7XG4gICAgZ2Z4LmNsb3NlUGF0aCgpO1xuICAgIGdmeC5maWxsUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHVzdEFyYyhcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBzeDogbnVtYmVyLFxuICAgIHN5OiBudW1iZXIsXG4gICAgYW5nbGU6IG51bWJlcixcbiAgICBsZW5ndGg6IG51bWJlcixcbiAgICB2eDogbnVtYmVyLFxuICAgIHZ5OiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlclxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGVuZFggPSBzeCArIE1hdGguY29zKGFuZ2xlKSAqIGxlbmd0aDtcbiAgICBjb25zdCBlbmRZID0gc3kgKyBNYXRoLnNpbihhbmdsZSkgKiBsZW5ndGg7XG4gICAgLy8gQ29udHJvbCBwb2ludCBjdXJ2ZXMgZ2VudGx5IGJhY2sgb3Bwb3NpdGUgdmVsb2NpdHkgdmVjdG9yIHRvIGNyZWF0ZSBhIG5hdHVyYWwgZHVzdCBmYW4hXG4gICAgY29uc3QgY3RybFggPSBzeCArIE1hdGguY29zKGFuZ2xlKSAqIChsZW5ndGggKiAwLjUyKSAtIHZ4ICogKGxlbmd0aCAqIDAuMTQpO1xuICAgIGNvbnN0IGN0cmxZID0gc3kgKyBNYXRoLnNpbihhbmdsZSkgKiAobGVuZ3RoICogMC41MikgLSB2eSAqIChsZW5ndGggKiAwLjE0KTtcblxuICAgIGNvbnN0IHN0ZXBzID0gMTQ7XG4gICAgY29uc3QgbGVmdFB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXTtcbiAgICBjb25zdCByaWdodFB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBtdCA9IDEgLSB0O1xuICAgICAgY29uc3QgeCA9IG10ICogbXQgKiBzeCArIDIgKiBtdCAqIHQgKiBjdHJsWCArIHQgKiB0ICogZW5kWDtcbiAgICAgIGNvbnN0IHkgPSBtdCAqIG10ICogc3kgKyAyICogbXQgKiB0ICogY3RybFkgKyB0ICogdCAqIGVuZFk7XG4gICAgICAvLyBUYW5nZW50XG4gICAgICBjb25zdCBkdHggPSAyICogbXQgKiAoY3RybFggLSBzeCkgKyAyICogdCAqIChlbmRYIC0gY3RybFgpO1xuICAgICAgY29uc3QgZHR5ID0gMiAqIG10ICogKGN0cmxZIC0gc3kpICsgMiAqIHQgKiAoZW5kWSAtIGN0cmxZKTtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHR4LCBkdHkpIHx8IDE7XG4gICAgICBjb25zdCBueCA9IC1kdHkgLyBsZW47XG4gICAgICBjb25zdCBueSA9IGR0eCAvIGxlbjtcbiAgICAgIGNvbnN0IHcgPSAoNCArIHQgKiAyMikgKiB0aGlzLmdlb20uc2NhbGU7XG4gICAgICBsZWZ0UHRzLnB1c2goeyB4OiB4ICsgbnggKiB3LCB5OiB5ICsgbnkgKiB3IH0pO1xuICAgICAgcmlnaHRQdHMucHVzaCh7IHg6IHggLSBueCAqIHcsIHk6IHkgLSBueSAqIHcgfSk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgd2FybSBhbWJlciBmYW5cbiAgICBnZnguZmlsbFN0eWxlKDB4ZmZiODQ1LCBhbHBoYSAqIDAuNTUpO1xuICAgIGdmeC5iZWdpblBhdGgoKTtcbiAgICBnZngubW92ZVRvKGxlZnRQdHNbMF0ueCwgbGVmdFB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBzdGVwczsgaSsrKSBnZngubGluZVRvKGxlZnRQdHNbaV0ueCwgbGVmdFB0c1tpXS55KTtcbiAgICBmb3IgKGxldCBpID0gc3RlcHM7IGkgPj0gMDsgaS0tKSBnZngubGluZVRvKHJpZ2h0UHRzW2ldLngsIHJpZ2h0UHRzW2ldLnkpO1xuICAgIGdmeC5jbG9zZVBhdGgoKTtcbiAgICBnZnguZmlsbFBhdGgoKTtcblxuICAgIC8vIElubmVyIGdvbGRlbiBjb3JlIHN0cm9rZVxuICAgIGdmeC5saW5lU3R5bGUoNSAqIHRoaXMuZ2VvbS5zY2FsZSwgMHhmZmUwOTQsIGFscGhhICsgMC4yNSk7XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8oc3gsIHN5KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgbXQgPSAxIC0gdDtcbiAgICAgIGdmeC5saW5lVG8oXG4gICAgICAgIG10ICogbXQgKiBzeCArIDIgKiBtdCAqIHQgKiBjdHJsWCArIHQgKiB0ICogZW5kWCxcbiAgICAgICAgbXQgKiBtdCAqIHN5ICsgMiAqIG10ICogdCAqIGN0cmxZICsgdCAqIHQgKiBlbmRZXG4gICAgICApO1xuICAgIH1cbiAgICBnZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgcmV0dXJuIHsgeDogZW5kWCwgeTogZW5kWSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICB3aWR0aDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcbiAgICBjb25zdCBkYXNoTGVuID0gODtcbiAgICBjb25zdCBnYXBMZW4gPSA3O1xuICAgIGNvbnN0IGR4ID0gKHgyIC0geDEpIC8gKGRpc3QgfHwgMSk7XG4gICAgY29uc3QgZHkgPSAoeTIgLSB5MSkgLyAoZGlzdCB8fCAxKTtcblxuICAgIGdmeC5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgZm9yIChsZXQgZCA9IDE0OyBkIDwgZGlzdDsgZCArPSBkYXNoTGVuICsgZ2FwTGVuKSB7XG4gICAgICBjb25zdCBlbmQgPSBNYXRoLm1pbihkICsgZGFzaExlbiwgZGlzdCk7XG4gICAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgICBnZngubW92ZVRvKHgxICsgZHggKiBkLCB5MSArIGR5ICogZCk7XG4gICAgICBnZngubGluZVRvKHgxICsgZHggKiBlbmQsIHkxICsgZHkgKiBlbmQpO1xuICAgICAgZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gICAgLy8gU21hbGwgdGFyZ2V0IHJpbmcgYXQgdGlwXG4gICAgZ2Z4LmxpbmVTdHlsZSgyLCBjb2xvciwgYWxwaGEpO1xuICAgIGdmeC5zdHJva2VDaXJjbGUoeDIsIHkyLCAxMyAqIHRoaXMuZ2VvbS5zY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEYXNoZWREdXN0QXJjKFxuICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHN4OiBudW1iZXIsXG4gICAgc3k6IG51bWJlcixcbiAgICBhbmdsZTogbnVtYmVyLFxuICAgIGxlbmd0aDogbnVtYmVyLFxuICAgIHZ4OiBudW1iZXIsXG4gICAgdnk6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZW5kWCA9IHN4ICsgTWF0aC5jb3MoYW5nbGUpICogbGVuZ3RoO1xuICAgIGNvbnN0IGVuZFkgPSBzeSArIE1hdGguc2luKGFuZ2xlKSAqIGxlbmd0aDtcbiAgICBjb25zdCBjdHJsWCA9IHN4ICsgTWF0aC5jb3MoYW5nbGUpICogKGxlbmd0aCAqIDAuNTIpIC0gdnggKiAobGVuZ3RoICogMC4xNCk7XG4gICAgY29uc3QgY3RybFkgPSBzeSArIE1hdGguc2luKGFuZ2xlKSAqIChsZW5ndGggKiAwLjUyKSAtIHZ5ICogKGxlbmd0aCAqIDAuMTQpO1xuXG4gICAgZ2Z4LmxpbmVTdHlsZSgyLCBjb2xvciwgYWxwaGEpO1xuICAgIGNvbnN0IHNlZ3MgPSAxNDtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHNlZ3M7IGkgKz0gMikge1xuICAgICAgY29uc3QgdDAgPSBpIC8gc2VncztcbiAgICAgIGNvbnN0IHQxID0gTWF0aC5taW4oMSwgKGkgKyAxKSAvIHNlZ3MpO1xuICAgICAgY29uc3QgcDB4ID0gKDEgLSB0MCkgKiAoMSAtIHQwKSAqIHN4ICsgMiAqICgxIC0gdDApICogdDAgKiBjdHJsWCArIHQwICogdDAgKiBlbmRYO1xuICAgICAgY29uc3QgcDB5ID0gKDEgLSB0MCkgKiAoMSAtIHQwKSAqIHN5ICsgMiAqICgxIC0gdDApICogdDAgKiBjdHJsWSArIHQwICogdDAgKiBlbmRZO1xuICAgICAgY29uc3QgcDF4ID0gKDEgLSB0MSkgKiAoMSAtIHQxKSAqIHN4ICsgMiAqICgxIC0gdDEpICogdDEgKiBjdHJsWCArIHQxICogdDEgKiBlbmRYO1xuICAgICAgY29uc3QgcDF5ID0gKDEgLSB0MSkgKiAoMSAtIHQxKSAqIHN5ICsgMiAqICgxIC0gdDEpICogdDEgKiBjdHJsWSArIHQxICogdDEgKiBlbmRZO1xuICAgICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgZ2Z4Lm1vdmVUbyhwMHgsIHAweSk7XG4gICAgICBnZngubGluZVRvKHAxeCwgcDF5KTtcbiAgICAgIGdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICAgIGdmeC5zdHJva2VDaXJjbGUoZW5kWCwgZW5kWSwgMTMgKiB0aGlzLmdlb20uc2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSFVEKCk6IHZvaWQge1xuICAgIHRoaXMudWkudXBkYXRlSFVEKHRoaXMuZ2V0U25hcHNob3QoKSwgdGhpcy5wdXp6bGUpO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgY29uc3QgayA9IHRoaXMubGFzdEtpbmVtYXRpY3MgPz8gZXZhbHVhdGVDb21ldEtpbmVtYXRpY3ModGhpcy5nZW9tLCB0aGlzLm9yYml0RSwgMCk7XG4gICAgY29uc3QgaW9uQWNjID0gYWxpZ25tZW50UGVyY2VudCh0aGlzLnBsYXllcklvbkFuZ2xlLCBrLnRhcmdldElvbkFuZ2xlKTtcbiAgICBjb25zdCBkdXN0QWNjID0gYWxpZ25tZW50UGVyY2VudCh0aGlzLnBsYXllckR1c3RBbmdsZSwgay50YXJnZXREdXN0QW5nbGUpO1xuICAgIGNvbnN0IGF2Z0FjYyA9IE1hdGgucm91bmQoKGlvbkFjYyArIGR1c3RBY2MpICogMC41KTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMucHJvZmlsZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IE1hdGguY2VpbCh0aGlzLmludGVncml0eSAvIDM0KSxcbiAgICAgIGludGVncml0eTogTWF0aC5yb3VuZCh0aGlzLmludGVncml0eSksXG4gICAgICBvcmJpdDogdGhpcy5vcmJpdE51bWJlcixcbiAgICAgIG1heE9yYml0czogTUFYX09SQklUUyxcbiAgICAgIHBoYXNlOiBrLnBoYXNlLFxuICAgICAgYWNjdXJhY3k6IGF2Z0FjYyxcbiAgICAgIGlvbkFjY3VyYWN5OiBpb25BY2MsXG4gICAgICBkdXN0QWNjdXJhY3k6IGR1c3RBY2MsXG4gICAgICBzcGVjdHJhQ29sbGVjdGVkOiB0aGlzLnNwZWN0cmFDb2xsZWN0ZWQsXG4gICAgICBwdXp6bGVzQ29tcGxldGVkOiB0aGlzLnB1enpsZXNDb21wbGV0ZWQsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgZmxhcmVQaGFzZTogdGhpcy5mbGFyZS5waGFzZSxcbiAgICAgIHB1enpsZUFjdGl2ZTogdGhpcy5wdXp6bGUuYWN0aXZlLFxuICAgICAgcGF1c2VkQnlNb2RhbDogdGhpcy5wYXVzZWRCeU1vZGFsLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQoay54KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZChrLnkpLFxuICAgICAgICBpb25BbmdsZTogTnVtYmVyKHRoaXMucGxheWVySW9uQW5nbGUudG9GaXhlZCgzKSksXG4gICAgICAgIGR1c3RBbmdsZTogTnVtYmVyKHRoaXMucGxheWVyRHVzdEFuZ2xlLnRvRml4ZWQoMykpLFxuICAgICAgICB0YXJnZXRJb25BbmdsZTogTnVtYmVyKGsudGFyZ2V0SW9uQW5nbGUudG9GaXhlZCgzKSksXG4gICAgICAgIHRhcmdldER1c3RBbmdsZTogTnVtYmVyKGsudGFyZ2V0RHVzdEFuZ2xlLnRvRml4ZWQoMykpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdsb2NrJ1xuICB8ICdzcGVjdHJhJ1xuICB8ICdmbGFyZV93YXJuJ1xuICB8ICdmbGFyZV9oaXQnXG4gIHwgJ3B1enpsZV93aW4nXG4gIHwgJ2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY29tZXRfdGFpbF9uYXZfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vc3BhY2VfYmdtLm1wMycsXG4gICAgICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9sb2NrLndhdicsXG4gICAgICBzcGVjdHJhOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcGVjdHJhLndhdicsXG4gICAgICBmbGFyZV93YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF9mbGFyZV93YXJuLndhdicsXG4gICAgICBmbGFyZV9oaXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2ZsYXJlX2hpdC53YXYnLFxuICAgICAgcHV6emxlX3dpbjogJ2Fzc2V0cy9hdWRpby9zZnhfcHV6emxlX3dpbi53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNmeChrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogMzAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IE9yYml0YWxQaGFzZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE9yYml0R2VvbWV0cnkge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgYTogbnVtYmVyOyAvLyBzZW1pLW1ham9yIGF4aXNcbiAgYjogbnVtYmVyOyAvLyBzZW1pLW1pbm9yIGF4aXNcbiAgZTogbnVtYmVyOyAvLyBlY2NlbnRyaWNpdHlcbiAgYzogbnVtYmVyOyAvLyBmb2NhbCBkaXN0YW5jZSAoYSAqIGUpXG4gIHN1blg6IG51bWJlcjtcbiAgc3VuWTogbnVtYmVyO1xuICBwZXJpaGVsaW9uWDogbnVtYmVyO1xuICBwZXJpaGVsaW9uWTogbnVtYmVyO1xuICBhcGhlbGlvblg6IG51bWJlcjtcbiAgYXBoZWxpb25ZOiBudW1iZXI7XG4gIHNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29tZXRLaW5lbWF0aWNzIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIG1vdGlvbkFuZ2xlOiBudW1iZXI7XG4gIGFudGlTdW5BbmdsZTogbnVtYmVyO1xuICB0YXJnZXRJb25BbmdsZTogbnVtYmVyO1xuICB0YXJnZXREdXN0QW5nbGU6IG51bWJlcjtcbiAgZGlzdGFuY2VSYXRpbzogbnVtYmVyOyAvLyAwIG5lYXIgcGVyaWhlbGlvbiwgMSBuZWFyIGFwaGVsaW9uXG4gIHBoYXNlOiBPcmJpdGFsUGhhc2U7XG4gIHRhaWxMZW5ndGhGYWN0b3I6IG51bWJlcjsgLy8gbG9uZ2VyIG5lYXIgcGVyaWhlbGlvblxufVxuXG5leHBvcnQgY29uc3QgT1JCSVRfRUNDRU5UUklDSVRZID0gMC42MjtcblxuLyoqXG4gKiBDb21wdXRlcyByZXNwb25zaXZlIGVsbGlwdGljYWwgb3JiaXQgZ2VvbWV0cnkgdGhhdCBmaXRzIGNsZWFubHkgaW5zaWRlIGFueSB2aWV3cG9ydFxuICogKGRlc2t0b3AgMTI4MHg3MjAsIGVkaXRvciB+ODIwcHgsIGxhbmRzY2FwZSBwaG9uZSA4NDR4MzkwLCBwb3J0cmFpdCBwaG9uZSAzOTB4ODQ0KSxcbiAqIGxlYXZpbmcgY29tZm9ydGFibGUgYnJlYXRoaW5nIHJvb20gZm9yIHRoZSB0b3AgSFVEIGFuZCBib3R0b20gdHV0b3JpYWwvaGludCBzdHJpcC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVPcmJpdEdlb21ldHJ5KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogT3JiaXRHZW9tZXRyeSB7XG4gIGNvbnN0IGlzUG9ydHJhaXQgPSBoZWlnaHQgPiB3aWR0aDtcbiAgY29uc3QgdG9wU2FmZSA9IGlzUG9ydHJhaXQgPyAxMzIgOiAxMTY7XG4gIGNvbnN0IGJvdHRvbVNhZmUgPSBpc1BvcnRyYWl0ID8gMTU2IDogMTI0O1xuICBjb25zdCBzaWRlU2FmZSA9IGlzUG9ydHJhaXQgPyA1NCA6IDExMDtcblxuICBjb25zdCB1c2FibGVXID0gTWF0aC5tYXgoMjAwLCB3aWR0aCAtIHNpZGVTYWZlICogMik7XG4gIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxODAsIGhlaWdodCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcblxuICBjb25zdCBlID0gT1JCSVRfRUNDRU5UUklDSVRZO1xuICBjb25zdCBiT3ZlckEgPSBNYXRoLnNxcnQoMSAtIGUgKiBlKTsgLy8gfjAuNzg0NlxuXG4gIC8vIExlYXZlIGFtcGxlIG91dGVyIGNsZWFyYW5jZSBmb3IgYW50aS1zdW53YXJkIHRhaWxzICYgaW50ZXJhY3RpdmUgZ3JhYiByaW5ncyBvbiBhbGwgNCBzaWRlc1xuICBsZXQgYSA9IE1hdGgubWluKHVzYWJsZVcgKiAwLjM4LCAodXNhYmxlSCAvICgyICogYk92ZXJBKSkgKiAwLjc4KTtcbiAgYSA9IE1hdGgubWF4KDkwLCBNYXRoLm1pbihhLCAzMzApKTtcbiAgY29uc3QgYiA9IGEgKiBiT3ZlckE7XG4gIGNvbnN0IGMgPSBhICogZTtcblxuICAvLyBDZW50ZXIgZWxsaXBzZSB3aXRoIHNsaWdodCB2ZXJ0aWNhbCBvZmZzZXQgZG93bndhcmQgc28gdG9wLW9mLW9yYml0IHRhaWxzIGhhdmUgZXh0cmEgaGVhZHJvb21cbiAgY29uc3QgY3ggPSB3aWR0aCAqIDAuNSAtIChpc1BvcnRyYWl0ID8gMCA6IGEgKiAwLjA0KTtcbiAgY29uc3QgY3kgPSB0b3BTYWZlICsgdXNhYmxlSCAqIDAuNTI7XG5cbiAgLy8gU3VuIHNpdHMgYXQgdGhlIExFRlQgZm9jdXM6XG4gIC8vIFBlcmloZWxpb24gaXMgYXQgYW5nbGUgUEkgKGxlZnRtb3N0IHRpcCksIEFwaGVsaW9uIGlzIGF0IGFuZ2xlIDAgKHJpZ2h0bW9zdCB0aXApLlxuICBjb25zdCBzdW5YID0gY3ggLSBjO1xuICBjb25zdCBzdW5ZID0gY3k7XG5cbiAgY29uc3QgcGVyaWhlbGlvblggPSBjeCAtIGE7XG4gIGNvbnN0IHBlcmloZWxpb25ZID0gY3k7XG4gIGNvbnN0IGFwaGVsaW9uWCA9IGN4ICsgYTtcbiAgY29uc3QgYXBoZWxpb25ZID0gY3k7XG5cbiAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCgwLjU2LCBNYXRoLm1pbigxLjA4LCBhIC8gMjc1KSk7XG5cbiAgcmV0dXJuIHtcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgY3gsXG4gICAgY3ksXG4gICAgYSxcbiAgICBiLFxuICAgIGUsXG4gICAgYyxcbiAgICBzdW5YLFxuICAgIHN1blksXG4gICAgcGVyaWhlbGlvblgsXG4gICAgcGVyaWhlbGlvblksXG4gICAgYXBoZWxpb25YLFxuICAgIGFwaGVsaW9uWSxcbiAgICBzY2FsZSxcbiAgfTtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgYSBwb2ludCBvbiB0aGUgZWxsaXBzZSBmb3IgZWNjZW50cmljLWxpa2UgcGFyYW1ldGVyIEUgaW4gWzAsIDIqUEkpLlxuICogRSA9IDAgLT4gYXBoZWxpb24gKHJpZ2h0KSwgRSA9IFBJLzIgLT4gdG9wIChpbmJvdW5kKSwgRSA9IFBJIC0+IHBlcmloZWxpb24gKGxlZnQpLFxuICogRSA9IDMqUEkvMiAtPiBib3R0b20gKG91dGJvdW5kLCByYWNpbmcgYXdheSBmcm9tIFN1biEpLlxuICogTm90ZTogc2NyZWVuIFkgaW5jcmVhc2VzIGRvd253YXJkLCBzbyB3ZSBuZWdhdGUgc2luKEUpIHRvIGdvIGNvdW50ZXItY2xvY2t3aXNlIG9uIHNjcmVlbjpcbiAqIEU9MCAocmlnaHQpIC0+IEU9UEkvMiAodG9wKSAtPiBFPVBJIChsZWZ0IHBlcmloZWxpb24pIC0+IEU9M1BJLzIgKGJvdHRvbSkgLT4gRT0yUEkgKHJpZ2h0KS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldE9yYml0UG9pbnQoZ2VvbTogT3JiaXRHZW9tZXRyeSwgRTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgcmV0dXJuIHtcbiAgICB4OiBnZW9tLmN4ICsgZ2VvbS5hICogTWF0aC5jb3MoRSksXG4gICAgeTogZ2VvbS5jeSAtIGdlb20uYiAqIE1hdGguc2luKEUpLFxuICB9O1xufVxuXG4vKipcbiAqIEFkdmFuY2VzIG9yYml0YWwgcGFyYW1ldGVyIEUgYWNjb3JkaW5nIHRvIEtlcGxlcidzIFNlY29uZCBMYXcgKGRFL2R0IHByb3BvcnRpb25hbCB0byAxIC8gKDEgKyBlIGNvcyBFKSksXG4gKiBiZWNhdXNlIHBlcmloZWxpb24gaXMgYXQgRSA9IFBJIHdoZXJlIHIgPSBhKDEgKyBlIGNvcyBQSSkgPSBhKDEgLSBlKSBpcyBtaW5pbXVtIVxuICovXG5leHBvcnQgZnVuY3Rpb24gYWR2YW5jZU9yYml0QW5nbGUoRTogbnVtYmVyLCBkdDogbnVtYmVyLCBiYXNlQW5ndWxhclNwZWVkOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCByTm9ybSA9IDEgKyBPUkJJVF9FQ0NFTlRSSUNJVFkgKiBNYXRoLmNvcyhFKTsgLy8gMC4zOCBhdCBwZXJpaGVsaW9uIChFPVBJKSwgMS42MiBhdCBhcGhlbGlvbiAoRT0wKVxuICAvLyBDbGFtcCBzcGVlZCBtdWx0aXBsaWVyIHNvIHBlcmloZWxpb24gZmVlbHMgZXhjaXRpbmcgeWV0IHJlYWRhYmxlICYgcGxheWFibGVcbiAgY29uc3Qgc3BlZWRNdWx0ID0gMSAvIE1hdGgubWF4KDAuNDIsIHJOb3JtKTtcbiAgcmV0dXJuIHdyYXBBbmdsZVBvcyhFICsgYmFzZUFuZ3VsYXJTcGVlZCAqIHNwZWVkTXVsdCAqIGR0KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQ29tZXRLaW5lbWF0aWNzKFxuICBnZW9tOiBPcmJpdEdlb21ldHJ5LFxuICBFOiBudW1iZXIsXG4gIHNvbGFyV2luZEd1c3RPZmZzZXQ6IG51bWJlclxuKTogQ29tZXRLaW5lbWF0aWNzIHtcbiAgY29uc3QgcG9zID0gZ2V0T3JiaXRQb2ludChnZW9tLCBFKTtcbiAgLy8gVGFuZ2VudCB2ZWN0b3IgZC9kRSBvZiAoY3ggKyBhIGNvcyBFLCBjeSAtIGIgc2luIEUpID0gKC1hIHNpbiBFLCAtYiBjb3MgRSlcbiAgY29uc3QgdHggPSAtZ2VvbS5hICogTWF0aC5zaW4oRSk7XG4gIGNvbnN0IHR5ID0gLWdlb20uYiAqIE1hdGguY29zKEUpO1xuICBjb25zdCB0TGVuID0gTWF0aC5oeXBvdCh0eCwgdHkpIHx8IDE7XG4gIGNvbnN0IHZ4ID0gdHggLyB0TGVuO1xuICBjb25zdCB2eSA9IHR5IC8gdExlbjtcbiAgY29uc3QgbW90aW9uQW5nbGUgPSBNYXRoLmF0YW4yKHZ5LCB2eCk7XG5cbiAgLy8gRGlyZWN0IGFudGktc3Vud2FyZCB2ZWN0b3IgKGZyb20gU3VuIHRocm91Z2ggY29tZXQgb3V0d2FyZClcbiAgY29uc3QgYW50aVN1bkFuZ2xlID0gTWF0aC5hdGFuMihwb3MueSAtIGdlb20uc3VuWSwgcG9zLnggLSBnZW9tLnN1blgpO1xuXG4gIC8vIERpc3RhbmNlIHJhdGlvOiAwIGF0IHBlcmloZWxpb24gKEUgPSBQSSksIDEgYXQgYXBoZWxpb24gKEUgPSAwKVxuICBjb25zdCBkaXN0YW5jZVJhdGlvID0gKDEgKyBNYXRoLmNvcyhFKSkgKiAwLjU7XG5cbiAgLy8gT3JiaXRhbCBwaGFzZSBjbGFzc2lmaWNhdGlvblxuICBjb25zdCBub3JtRSA9IHdyYXBBbmdsZVBvcyhFKTtcbiAgbGV0IHBoYXNlOiBPcmJpdGFsUGhhc2U7XG4gIGlmIChub3JtRSA+PSBNYXRoLlBJICogMC43OCAmJiBub3JtRSA8PSBNYXRoLlBJICogMS4yNCkge1xuICAgIHBoYXNlID0gJ3BlcmloZWxpb24nO1xuICB9IGVsc2UgaWYgKG5vcm1FID4gTWF0aC5QSSAqIDEuMjQgJiYgbm9ybUUgPCBNYXRoLlBJICogMS44Mikge1xuICAgIHBoYXNlID0gJ291dGJvdW5kJztcbiAgfSBlbHNlIGlmIChub3JtRSA+PSBNYXRoLlBJICogMC4xOCAmJiBub3JtRSA8IE1hdGguUEkgKiAwLjc4KSB7XG4gICAgcGhhc2UgPSAnaW5ib3VuZCc7XG4gIH0gZWxzZSB7XG4gICAgcGhhc2UgPSAnYXBoZWxpb24nO1xuICB9XG5cbiAgLy8gQmx1ZSBJb24gVGFpbDogcHVzaGVkIHN0cmFpZ2h0IGFudGktc3Vud2FyZCArIHN1YnRsZSBzb2xhciB3aW5kIGd1c3RcbiAgY29uc3QgdGFyZ2V0SW9uQW5nbGUgPSB3cmFwQW5nbGVTaWduZWQoYW50aVN1bkFuZ2xlICsgc29sYXJXaW5kR3VzdE9mZnNldCk7XG5cbiAgLy8gR29sZGVuIER1c3QgVGFpbDogcHVzaGVkIGJ5IHBob3RvbiBwcmVzc3VyZSBhd2F5IGZyb20gU3VuLCBidXQgbGFncyBiZWhpbmQgb3JiaXRhbCBtb3Rpb24uXG4gIC8vIENvbXB1dGUgc2lnbmVkIGNyb3NzIHByb2R1Y3QgYmV0d2VlbiBhbnRpLXN1bndhcmQgdW5pdCB2ZWN0b3IgYW5kIHZlbG9jaXR5IHVuaXQgdmVjdG9yXG4gIC8vIHNvIGR1c3QgYWx3YXlzIGJlbmRzIHNtb290aGx5IG9wcG9zaXRlIHRoZSBjb21ldCdzIGRpcmVjdGlvbiBvZiB0cmF2ZWwhXG4gIGNvbnN0IGF4ID0gTWF0aC5jb3MoYW50aVN1bkFuZ2xlKTtcbiAgY29uc3QgYXkgPSBNYXRoLnNpbihhbnRpU3VuQW5nbGUpO1xuICBjb25zdCBjcm9zcyA9IGF4ICogdnkgLSBheSAqIHZ4O1xuICAvLyBCZW5kIG9wcG9zaXRlIHRvIHZlbG9jaXR5IGRpcmVjdGlvbiAodG93YXJkcyAtdiksIHNjYWxlZCB+MC4zNi4uMC41MiByYWQgKH4yMS4uMzAgZGVnKVxuICBjb25zdCBsYWdTaWduID0gY3Jvc3MgPj0gMCA/IC0xIDogMTtcbiAgY29uc3QgbGFnTWFnbml0dWRlID0gMC4zNCArICgxIC0gZGlzdGFuY2VSYXRpbykgKiAwLjE2O1xuICBjb25zdCB0YXJnZXREdXN0QW5nbGUgPSB3cmFwQW5nbGVTaWduZWQoYW50aVN1bkFuZ2xlICsgbGFnU2lnbiAqIGxhZ01hZ25pdHVkZSArIHNvbGFyV2luZEd1c3RPZmZzZXQgKiAwLjM1KTtcblxuICAvLyBUYWlscyBncm93IGxvbmdlc3QgYW5kIGJyaWdodGVzdCBuZWFyIHBlcmloZWxpb25cbiAgY29uc3QgdGFpbExlbmd0aEZhY3RvciA9IDAuNzQgKyAoMSAtIGRpc3RhbmNlUmF0aW8pICogMC40MjtcblxuICByZXR1cm4ge1xuICAgIHg6IHBvcy54LFxuICAgIHk6IHBvcy55LFxuICAgIHZ4LFxuICAgIHZ5LFxuICAgIG1vdGlvbkFuZ2xlLFxuICAgIGFudGlTdW5BbmdsZSxcbiAgICB0YXJnZXRJb25BbmdsZSxcbiAgICB0YXJnZXREdXN0QW5nbGUsXG4gICAgZGlzdGFuY2VSYXRpbyxcbiAgICBwaGFzZSxcbiAgICB0YWlsTGVuZ3RoRmFjdG9yLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd3JhcEFuZ2xlUG9zKHJhZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgdHdvUGkgPSBNYXRoLlBJICogMjtcbiAgcmV0dXJuICgocmFkICUgdHdvUGkpICsgdHdvUGkpICUgdHdvUGk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB3cmFwQW5nbGVTaWduZWQocmFkOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgYSA9IHdyYXBBbmdsZVBvcyhyYWQpO1xuICBpZiAoYSA+IE1hdGguUEkpIGEgLT0gTWF0aC5QSSAqIDI7XG4gIHJldHVybiBhO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYW5nbGVEaWZmKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIHdyYXBBbmdsZVNpZ25lZChhIC0gYik7XG59XG5cbi8qKlxuICogQ29udmVydHMgYW5ndWxhciBlcnJvciAocmFkaWFucykgdG8gYSAwLi4xMDAlIGFsaWdubWVudCBzY29yZS5cbiAqIFdpdGhpbiB+MC4xMiByYWQgKH43IGRlZykgPSAxMDAlLCBmYWxscyBzbW9vdGhseSB0byAwJSBhdCB+MS4xIHJhZCAofjYzIGRlZykuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBhbGlnbm1lbnRQZXJjZW50KGFjdHVhbEFuZ2xlOiBudW1iZXIsIHRhcmdldEFuZ2xlOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBlcnIgPSBNYXRoLmFicyhhbmdsZURpZmYoYWN0dWFsQW5nbGUsIHRhcmdldEFuZ2xlKSk7XG4gIGNvbnN0IHBlcmZlY3RUaHJlc2hvbGQgPSAwLjEyO1xuICBjb25zdCB6ZXJvVGhyZXNob2xkID0gMS4wODtcbiAgaWYgKGVyciA8PSBwZXJmZWN0VGhyZXNob2xkKSByZXR1cm4gMTAwO1xuICBpZiAoZXJyID49IHplcm9UaHJlc2hvbGQpIHJldHVybiAwO1xuICBjb25zdCB0ID0gKGVyciAtIHBlcmZlY3RUaHJlc2hvbGQpIC8gKHplcm9UaHJlc2hvbGQgLSBwZXJmZWN0VGhyZXNob2xkKTtcbiAgcmV0dXJuIE1hdGgucm91bmQoKDEgLSB0KSAqIDEwMCk7XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdElkLCBTY2llbmNlQ29uY2VwdCwgU3BlY3RydW1Nb2xlY3VsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0NJRU5DRV9DT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgU2NpZW5jZUNvbmNlcHQ+ID0ge1xuICBpb25fdGFpbDoge1xuICAgIGlkOiAnaW9uX3RhaWwnLFxuICAgIHRhZzogJ0NPTUVUIFRBSUwgIzEnLFxuICAgIHRpdGxlOiAnQmx1ZSBJb24gVGFpbCcsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdTdW5saWdodCBzdHJpcHMgZWxlY3Ryb25zIG9mZiBnYXMgZXNjYXBpbmcgdGhlIGNvbWV0LCBjcmVhdGluZyBnbG93aW5nIGJsdWUgY2hhcmdlZCBnYXMgKGlvbnMpLiBGYXN0IHNvbGFyIHdpbmQgYmxhc3RzIHRoaXMgdGFpbCBzdHJhaWdodCBhd2F5IGZyb20gdGhlIFN1biBsaWtlIGEgd2luZHNvY2sgaW4gYSBnYWxlIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdBc3Ryb25vbWVycyBsb29rIGZvciBnbG93aW5nIGlvbml6ZWQgY2FyYm9uIG1vbm94aWRlIChDTyspIGluIGJsdWUgaW9uIHRhaWxzIHRvIG1lYXN1cmUgaG93IGZhc3QgdGhlIHNvbGFyIHdpbmQgaXMgYmxvd2luZyBhY3Jvc3MgZGVlcCBzcGFjZS4nLFxuICB9LFxuICBkdXN0X3RhaWw6IHtcbiAgICBpZDogJ2R1c3RfdGFpbCcsXG4gICAgdGFnOiAnQ09NRVQgVEFJTCAjMicsXG4gICAgdGl0bGU6ICdHb2xkZW4gRHVzdCBUYWlsJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0FzIHRoZSBjb21ldCB3YXJtcywgdGlueSByb2NreSBkdXN0IGdyYWlucyBkcmlmdCBvZmYgaXRzIGljeSBzdXJmYWNlLiBHZW50bGUgc3VubGlnaHQgcHVzaGVzIHRoZXNlIGhlYXZpZXIgZ3JhaW5zIGF3YXkgZnJvbSB0aGUgU3VuIG1vcmUgc2xvd2x5LCBzbyB0aGV5IGxhZyBzbGlnaHRseSBiZWhpbmQgYW5kIGZvcm0gYSBzd2VlcGluZyBnb2xkZW4gY3VydmUuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0V2ZXJ5IHRpbWUgRWFydGggY3Jvc3NlcyBhIGNvbWV0XHUyMDE5cyBhbmNpZW50IGdvbGRlbiBkdXN0IHRyYWlsLCB0aG9zZSB0aW55IGdyYWlucyBidXJuIHVwIGluIG91ciBza3kgYXMgYSBtZXRlb3Igc2hvd2VyIScsXG4gIH0sXG4gIHNvbGFyX3dpbmQ6IHtcbiAgICBpZDogJ3NvbGFyX3dpbmQnLFxuICAgIHRhZzogJ1NQQUNFIFdFQVRIRVInLFxuICAgIHRpdGxlOiAnU29sYXIgV2luZCcsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdUaGUgU3VuIGNvbnN0YW50bHkgYmxvd3MgYW4gaW52aXNpYmxlIHN0cmVhbSBvZiBzdXBlci1mYXN0IGNoYXJnZWQgcGFydGljbGVzIG91dHdhcmQgaW4gZXZlcnkgZGlyZWN0aW9uIGF0IG92ZXIgNDAwIGtpbG9tZXRlcnMgcGVyIHNlY29uZC4gVGhhdCB3aW5kIGZvcmNlcyB0aGUgY29tZXRcdTIwMTlzIElvbiBUYWlsIHRvIHBvaW50IGRpcmVjdGx5IGF3YXkgZnJvbSB0aGUgU3VuLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdTcGFjZWNyYWZ0IGxpa2UgdGhlIFNvbGFyIE9yYml0ZXIgYW5kIFBhcmtlciBTb2xhciBQcm9iZSBjYXJyeSBwbGFzbWEgc2Vuc29ycyB0byB0cmFjayBzb2xhciB3aW5kIGd1c3RzIHRoYXQgY2FuIGFsc28gdHJpZ2dlciBhdXJvcmFzIG9uIEVhcnRoLicsXG4gIH0sXG4gIHBob3Rvbl9wcmVzc3VyZToge1xuICAgIGlkOiAncGhvdG9uX3ByZXNzdXJlJyxcbiAgICB0YWc6ICdMSUdIVCBQSFlTSUNTJyxcbiAgICB0aXRsZTogJ1Bob3RvbiBQcmVzc3VyZScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdFdmVuIHRob3VnaCBsaWdodCBoYXMgbm8gd2VpZ2h0LCBwYWNrZXRzIG9mIHN1bmxpZ2h0IChwaG90b25zKSBzdGlsbCBjYXJyeSBtb21lbnR1bSEgQmlsbGlvbnMgb2YgcGhvdG9ucyBnZW50bHkgbnVkZ2UgbWljcm9zY29waWMgY29tZXQgZHVzdCBhd2F5IGZyb20gdGhlIFN1biBpbnRvIGEgd2lkZSBnb2xkZW4gYXJjLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdFbmdpbmVlcnMgdXNlIHRoZSBleGFjdCBzYW1lIHBob3RvbiBwcmVzc3VyZSB0byBzdGVlciByZWFsIFwic29sYXIgc2FpbFwiIHNwYWNlY3JhZnQgYWNyb3NzIHRoZSBzb2xhciBzeXN0ZW0gd2l0aG91dCBidXJuaW5nIHJvY2tldCBmdWVsIScsXG4gIH0sXG4gIGNvbWFfc3BlY3RyYToge1xuICAgIGlkOiAnY29tYV9zcGVjdHJhJyxcbiAgICB0YWc6ICdTUEVDVFJPU0NPUFknLFxuICAgIHRpdGxlOiAnQ29tYSBTcGVjdHJhJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0EgY29tZXRcdTIwMTlzIGdsb3dpbmcgZ2FzIGNsb3VkICh0aGUgY29tYSkgc2hpbmVzIGluIHNwZWNpZmljIHJhaW5ib3cgd2F2ZWxlbmd0aHMgY2FsbGVkIGEgc3BlY3RydW0uIEVhY2ggY2hlbWljYWwgbGVhdmVzIGl0cyBvd24gbGlnaHQgZmluZ2VycHJpbnRcdTIwMTR0ZWxsaW5nIHNjaWVudGlzdHMgd2hhdCBmcm96ZW4gaW5ncmVkaWVudHMgYXJlIGluc2lkZS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnT2JzZXJ2YXRvcmllcyBhbmQgY29tZXQgbWlzc2lvbnMgbGlrZSBFU0FcdTIwMTlzIFJvc2V0dGEgdXNlIHNwZWN0cm9tZXRlcnMgdG8gZGlzY292ZXIgd2F0ZXIgdmFwb3IsIGNhcmJvbiBkaW94aWRlLCBhbmQgb3JnYW5pYyBtb2xlY3VsZXMgcHJlc2VydmVkIHNpbmNlIHRoZSBiaXJ0aCBvZiBvdXIgc29sYXIgc3lzdGVtLicsXG4gIH0sXG4gIHBlcmloZWxpb246IHtcbiAgICBpZDogJ3BlcmloZWxpb24nLFxuICAgIHRhZzogJ09SQklUQUwgTUlMRVNUT05FJyxcbiAgICB0aXRsZTogJ1BlcmloZWxpb24gU3dpbmcnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnUGVyaWhlbGlvbiBpcyB0aGUgY2xvc2VzdCBwb2ludCBpbiBhIGNvbWV0XHUyMDE5cyBvcmJpdCB0byB0aGUgU3VuLiBHcmF2aXR5IHB1bGxzIGhhcmRlc3QgaGVyZSwgd2hpcHBpbmcgdGhlIGNvbWV0IHRvIHRvcCBzcGVlZCB3aGlsZSBpbnRlbnNlIHNvbGFyIGhlYXQgbWFrZXMgYm90aCB0YWlscyBncm93IGxvbmdlc3QgYW5kIGJyaWdodGVzdCEnLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnQmVjYXVzZSB0aGUgY29tZXQgcm91bmRzIHRoZSBTdW4gc28gcXVpY2tseSBhdCBwZXJpaGVsaW9uLCB0aGUgYW50aS1zdW53YXJkIGRpcmVjdGlvbiBzd2luZ3MgcmFwaWRseVx1MjAxNG1ha2luZyB2ZWN0b3IgdHJhY2tpbmcgYSBmYXN0LXBhY2VkIGNoYWxsZW5nZSBmb3IgcmVhbCBtaXNzaW9uIG5hdmlnYXRvcnMuJyxcbiAgfSxcbiAgb3V0Ym91bmRfdGFpbHM6IHtcbiAgICBpZDogJ291dGJvdW5kX3RhaWxzJyxcbiAgICB0YWc6ICdLRVkgRElTQ09WRVJZIScsXG4gICAgdGl0bGU6ICdXaHkgVGFpbHMgUG9pbnQgQWhlYWQhJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0xvb2sgYXQgdGhlIG1vdGlvbiBhcnJvdyEgVGhlIGNvbWV0IGlzIG5vdyByYWNpbmcgQVdBWSBmcm9tIHRoZSBTdW4sIHlldCBib3RoIHRhaWxzIHN0cmVhbSBzdHJhaWdodCBBSEVBRCBvZiBpdC4gQ29tZXQgdGFpbHMgYXJlIE5PVCBzbW9rZSB0cmFpbHMgYmVoaW5kIG1vdGlvblx1MjAxNHRoZXkgYXJlIHdpbmQgc29ja3MgYmxvd24gYXdheSBmcm9tIHRoZSBTdW4hJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0luIHRoZSAxNTAwcywgYXN0cm9ub21lcnMgZmlyc3Qgbm90aWNlZCBjb21ldCB0YWlscyBhbHdheXMgcG9pbnRlZCBhd2F5IGZyb20gdGhlIFN1biwgZ2l2aW5nIGh1bWFuaXR5IG9uZSBvZiB0aGUgZWFybGllc3QgY2x1ZXMgdGhhdCBzcGFjZSBpcyBmaWxsZWQgd2l0aCBzb2xhciB3aW5kIGFuZCByYWRpYXRpb24gcHJlc3N1cmUuJyxcbiAgfSxcbiAgc29sYXJfZmxhcmU6IHtcbiAgICBpZDogJ3NvbGFyX2ZsYXJlJyxcbiAgICB0YWc6ICdIQVpBUkQgQUxFUlQnLFxuICAgIHRpdGxlOiAnTWFnbmV0aWMgU29sYXIgRmxhcmUnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnV2hlbiB0d2lzdGVkIG1hZ25ldGljIGZpZWxkcyBvbiB0aGUgU3VuIHNuYXAsIHRoZXkgbGF1bmNoIGEgZGVuc2Ugc2hvY2t3YXZlIG9mIHBsYXNtYSBvdXR3YXJkLiBXaGVuIGEgZmxhcmUgc2xhbXMgaW50byBhIGNvbWV0LCBpdCBjYW4ga2luaywgc2NyYW1ibGUsIG9yIGV2ZW4gdGVtcG9yYXJpbHkgdGVhciBvZmYgaXRzIGJsdWUgSW9uIFRhaWwhJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0luIDIwMDcsIE5BU0FcdTIwMTlzIFNURVJFTyBzcGFjZWNyYWZ0IGZhbW91c2x5IGZpbG1lZCBhIHNvbGFyIHN0b3JtIHJpcHBpbmcgdGhlIGVudGlyZSBJb24gVGFpbCBvZmYgQ29tZXQgRW5ja2UgYmVmb3JlIHRoZSBjb21ldCBxdWlja2x5IGdyZXcgYSBicmFuZC1uZXcgdGFpbC4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENPTUFfTU9MRUNVTEVTOiBTcGVjdHJ1bU1vbGVjdWxlW10gPSBbXG4gIHtcbiAgICBmb3JtdWxhOiAnSFx1MjA4Mk8nLFxuICAgIG5hbWU6ICdXYXRlciBWYXBvcicsXG4gICAgY29sb3I6IDB4NWNlMWZmLFxuICAgIGZhY3Q6ICdGcm96ZW4gd2F0ZXIgaWNlIHN1YmxpbWF0ZXMgc3RyYWlnaHQgaW50byB2YXBvciBhcyB0aGUgY29tZXQgd2FybXMgbmVhciB0aGUgU3VuLicsXG4gIH0sXG4gIHtcbiAgICBmb3JtdWxhOiAnQ09cdTIwN0EnLFxuICAgIG5hbWU6ICdDYXJib24gTW9ub3hpZGUgSW9uJyxcbiAgICBjb2xvcjogMHgzZmE5ZmYsXG4gICAgZmFjdDogJ0dsb3dzIGVsZWN0cmljIGJsdWUgaW4gc3VubGlnaHQsIGdpdmluZyB0aGUgc3RyYWlnaHQgSW9uIFRhaWwgaXRzIHNpZ25hdHVyZSBjb2xvciEnLFxuICB9LFxuICB7XG4gICAgZm9ybXVsYTogJ0NOJyxcbiAgICBuYW1lOiAnQ3lhbm9nZW4gR2FzJyxcbiAgICBjb2xvcjogMHg2MmZmZDQsXG4gICAgZmFjdDogJ0VtaXRzIGEgYnJpZ2h0IHZpb2xldC10ZWFsIGdsb3cgaW4gdGhlIGNvbWEgd2hlbiBleGNpdGVkIGJ5IHVsdHJhdmlvbGV0IHN1bmxpZ2h0LicsXG4gIH0sXG4gIHtcbiAgICBmb3JtdWxhOiAnU2lPXHUyMDgyJyxcbiAgICBuYW1lOiAnU2lsaWNhdGUgRHVzdCcsXG4gICAgY29sb3I6IDB4ZmZjYjY2LFxuICAgIGZhY3Q6ICdUaW55IG1pbmVyYWwgZ3JhaW5zIHRoYXQgcmVmbGVjdCB3YXJtIGdvbGRlbiBzdW5saWdodCBhbG9uZyB0aGUgY3VydmVkIER1c3QgVGFpbC4nLFxuICB9LFxuICB7XG4gICAgZm9ybXVsYTogJ0NPXHUyMDgyJyxcbiAgICBuYW1lOiAnRHJ5IEljZSBWYXBvcicsXG4gICAgY29sb3I6IDB4YTJkNGZmLFxuICAgIGZhY3Q6ICdGcm96ZW4gY2FyYm9uIGRpb3hpZGUgdmVudHMgaW4gYWN0aXZlIGpldHMgZXZlbiBmYXIgb3V0IGluIHRoZSBjaGlsbHkgb3V0ZXIgb3JiaXQuJyxcbiAgfSxcbiAge1xuICAgIGZvcm11bGE6ICdOYScsXG4gICAgbmFtZTogJ1NvZGl1bSBBdG9tcycsXG4gICAgY29sb3I6IDB4ZmZhNjRkLFxuICAgIGZhY3Q6ICdCcmlnaHQgZ29sZGVuLW9yYW5nZSBzb2RpdW0gYXRvbXMgc29tZXRpbWVzIGZvcm0gYSBkZWxpY2F0ZSB0aGlyZCB0YWlsIG5lYXIgcGVyaWhlbGlvbi4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBTQ0lFTkNFX0NPTkNFUFRTIH0gZnJvbSAnLi9zY2llbmNlRGF0YSc7XG5pbXBvcnQge1xuICBDb25jZXB0SWQsXG4gIEdhbWVTbmFwc2hvdCxcbiAgT3JiaXRhbFBoYXNlLFxuICBQdXp6bGVTdGF0ZSxcbiAgU2NpZW5jZUNvbmNlcHQsXG4gIFNwZWN0cnVtTW9sZWN1bGUsXG4gIFR1dG9yaWFsU3RlcEluZm8sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHZvaWQ7XG4gIG9uRmluaXNoVHV0b3JpYWw6ICgpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc0NvbmNlcHQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlR3VpZGU6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbn1cblxuY29uc3QgUEhBU0VfTEFCRUxTOiBSZWNvcmQ8T3JiaXRhbFBoYXNlLCBzdHJpbmc+ID0ge1xuICBpbmJvdW5kOiAnSU5CT1VORCcsXG4gIHBlcmloZWxpb246ICdQRVJJSEVMSU9OJyxcbiAgb3V0Ym91bmQ6ICdPVVRCT1VORCcsXG4gIGFwaGVsaW9uOiAnQVBIRUxJT04nLFxufTtcblxuZXhwb3J0IGNsYXNzIFVJTWFuYWdlciB7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gIHByaXZhdGUgaHVkUGhhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBoYXNlJykhO1xuICBwcml2YXRlIGh1ZEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hY2N1cmFjeScpITtcbiAgcHJpdmF0ZSBodWRTcGVjdHJhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zcGVjdHJhJykhO1xuICBwcml2YXRlIGh1ZEludGVncml0eUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWludGVncml0eS1maWxsJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcblxuICBwcml2YXRlIGZsYXJlQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZsYXJlLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBwdXp6bGVCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHV6emxlLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBwdXp6bGVUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdXp6bGUtdGltZXInKSE7XG4gIHByaXZhdGUgcHV6emxlRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdXp6bGUtZmlsbCcpITtcblxuICBwcml2YXRlIHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykhO1xuICBwcml2YXRlIHR1dFN0ZXBCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1iYWRnZScpITtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgcHJpdmF0ZSB0dXRBY3Rpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1hY3Rpb25zJykhO1xuICBwcml2YXRlIGNvbnRyb2xIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtaGludCcpITtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRpdGxlQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY29uY2VwdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1vdmVybGF5JykhO1xuICBwcml2YXRlIGNvbmNlcHRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10YWcnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgY29uY2VwdFBsYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtcGxhaW4nKSE7XG4gIHByaXZhdGUgY29uY2VwdFJlYWxXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSBidG5Db25jZXB0T2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGd1aWRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGd1aWRlU3BlY3RyYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1zcGVjdHJhJykhO1xuICBwcml2YXRlIGd1aWRlQ29uY2VwdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtY29uY2VwdHMnKSE7XG4gIHByaXZhdGUgYnRuR3VpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR3VpZGVDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuICBwcml2YXRlIGdvRXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1leWVicm93JykhO1xuICBwcml2YXRlIGdvVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tdGl0bGUnKSE7XG4gIHByaXZhdGUgZ29TdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zdWJ0aXRsZScpITtcbiAgcHJpdmF0ZSBnb1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICBwcml2YXRlIGdvQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1iZXN0JykhO1xuICBwcml2YXRlIGdvU3BlY3RyYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zcGVjdHJhJykhO1xuICBwcml2YXRlIGdvUHV6emxlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1wdXp6bGVzJykhO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blNraXBUdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlcjogYm9vbGVhbjtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuXG4gICAgdGhpcy51cGRhdGVDb250cm9sSGludCgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuU2tpcFR1dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU2tpcFR1dG9yaWFsKCkpO1xuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uRmluaXNoVHV0b3JpYWwoKSk7XG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkRpc21pc3NDb25jZXB0KCkpO1xuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZUd1aWRlKHRydWUpKTtcbiAgICB0aGlzLmJ0bkd1aWRlQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZUd1aWRlKGZhbHNlKSk7XG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNldE11dGVkU3RhdGUobXV0ZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb250cm9sSGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0NvYXJzZVBvaW50ZXIpIHtcbiAgICAgIHRoaXMuY29udHJvbEhpbnQuaW5uZXJIVE1MID1cbiAgICAgICAgJ0RyYWcgPHN0cm9uZyBjbGFzcz1cImN5YW5cIj5CbHVlIElPTjwvc3Ryb25nPiAmYW1wOyA8c3Ryb25nIGNsYXNzPVwiZ29sZFwiPkdvbGQgRFVTVDwvc3Ryb25nPiByaW5ncyB0byBwb2ludCB0YWlscyBhd2F5IGZyb20gdGhlIFN1biAmYnVsbDsgVGFwIGdsb3dpbmcgcHJpc21zIHRvIHNjYW4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50LmlubmVySFRNTCA9XG4gICAgICAgICdEcmFnIDxzdHJvbmcgY2xhc3M9XCJjeWFuXCI+Qmx1ZSBJT048L3N0cm9uZz4gJmFtcDsgPHN0cm9uZyBjbGFzcz1cImdvbGRcIj5Hb2xkIERVU1Q8L3N0cm9uZz4gcmluZ3MgKG9yIEEvRCAmYW1wOyAmbGFycjsvJnJhcnI7KSBhd2F5IGZyb20gdGhlIFN1biAmYnVsbDsgQ2xpY2sgcHJpc21zIG9yIGxvY2sgdGFpbHMgdG8gc2Nhbic7XG4gICAgfVxuICB9XG5cbiAgc2V0TXV0ZWRTdGF0ZShtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlggT24nO1xuICB9XG5cbiAgc2hvd1RpdGxlKGhpZ2hTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb25jZXB0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmZsYXJlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucHV6emxlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgaWYgKGhpZ2hTY29yZSA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0LnRleHRDb250ZW50ID0gYEJlc3QgU2NvcmU6ICR7aGlnaFNjb3JlfWA7XG4gICAgICB0aGlzLnRpdGxlQmVzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUJlc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgc2hvd1BsYXlpbmcoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICB1cGRhdGVIVUQoc25hcDogR2FtZVNuYXBzaG90LCBwdXp6bGU6IFB1enpsZVN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5odWRQaGFzZS50ZXh0Q29udGVudCA9IFBIQVNFX0xBQkVMU1tzbmFwLnBoYXNlXTtcbiAgICB0aGlzLmh1ZFBoYXNlLmNsYXNzTmFtZSA9XG4gICAgICAnaHVkLXZhbCAnICsgKHNuYXAucGhhc2UgPT09ICdwZXJpaGVsaW9uJyA/ICdnb2xkJyA6IHNuYXAucGhhc2UgPT09ICdvdXRib3VuZCcgPyAnb2snIDogJ2N5YW4nKTtcblxuICAgIHRoaXMuaHVkQWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHtzbmFwLmFjY3VyYWN5fSVgO1xuICAgIHRoaXMuaHVkQWNjdXJhY3kuY2xhc3NOYW1lID1cbiAgICAgICdodWQtdmFsICcgKyAoc25hcC5hY2N1cmFjeSA+PSA4MCA/ICdvaycgOiBzbmFwLmFjY3VyYWN5ID49IDUwID8gJ2dvbGQnIDogJ3dhcm4nKTtcblxuICAgIHRoaXMuaHVkU3BlY3RyYS50ZXh0Q29udGVudCA9IGAke3NuYXAuc3BlY3RyYUNvbGxlY3RlZH1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLm9yYml0fS8ke3NuYXAubWF4T3JiaXRzfSBcdTAwQjcgJHtzbmFwLnNjb3JlfWA7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHNuYXAuaW50ZWdyaXR5KSk7XG4gICAgdGhpcy5odWRJbnRlZ3JpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIGlmIChwY3QgPCAzNSkge1xuICAgICAgdGhpcy5odWRJbnRlZ3JpdHlGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmY1YjdmLCAjZmY5OTY2KSc7XG4gICAgfSBlbHNlIGlmIChwY3QgPCA2NSkge1xuICAgICAgdGhpcy5odWRJbnRlZ3JpdHlGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmZjYjY2LCAjNWNlMWZmKSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkSW50ZWdyaXR5RmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzVlZjJhNSwgIzVjZTFmZiknO1xuICAgIH1cblxuICAgIC8vIEZsYXJlIGFsZXJ0IGJhbm5lclxuICAgIGlmIChzbmFwLmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgdGhpcy5mbGFyZUJhbm5lci50ZXh0Q29udGVudCA9ICdNQUdORVRJQyBTT0xBUiBGTEFSRSBJTkNPTUlORyEgQlJBQ0UgVEFJTCBWRUNUT1JTJztcbiAgICAgIHRoaXMuZmxhcmVCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIGlmIChzbmFwLmZsYXJlUGhhc2UgPT09ICd3YXZlJykge1xuICAgICAgdGhpcy5mbGFyZUJhbm5lci50ZXh0Q29udGVudCA9ICdTT0xBUiBGTEFSRSBJTVBBQ1QhIFJFQUxJR04gU0NSQU1CTEVEIFRBSUxTISc7XG4gICAgICB0aGlzLmZsYXJlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZsYXJlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFBlcmloZWxpb24gdGltZWQgdmVjdG9yIHB1enpsZSBiYW5uZXJcbiAgICBpZiAocHV6emxlLmFjdGl2ZSkge1xuICAgICAgdGhpcy5wdXp6bGVCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnB1enpsZVRpbWVyLnRleHRDb250ZW50ID0gYCR7TWF0aC5tYXgoMCwgcHV6emxlLnRpbWVSZW1haW5pbmcpLnRvRml4ZWQoMSl9c2A7XG4gICAgICB0aGlzLnB1enpsZUZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHB1enpsZS5sb2NrUHJvZ3Jlc3MgKiAxMDApfSVgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnB1enpsZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBzaG93VHV0b3JpYWxTdGVwKGluZm86IFR1dG9yaWFsU3RlcEluZm8gfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKCFpbmZvKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY29udHJvbEhpbnQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29udHJvbEhpbnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50dXRTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBgVFVUT1JJQUwgJHtpbmZvLnN0ZXB9IC8gJHtpbmZvLnRvdGFsfWA7XG4gICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IGluZm8udGl0bGU7XG4gICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gaW5mby5ib2R5O1xuICAgIGlmIChpbmZvLnNob3dMYXVuY2hCdXR0b24pIHtcbiAgICAgIHRoaXMudHV0QWN0aW9ucy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRBY3Rpb25zLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHNob3dDb25jZXB0TW9kYWwoY29uY2VwdDogU2NpZW5jZUNvbmNlcHQpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRUYWcudGV4dENvbnRlbnQgPSBjb25jZXB0LnRhZztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGNvbmNlcHQudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0UGxhaW4udGV4dENvbnRlbnQgPSBjb25jZXB0LnBsYWluRXhwbGFuYXRpb247XG4gICAgdGhpcy5jb25jZXB0UmVhbFdvcmxkLnRleHRDb250ZW50ID0gY29uY2VwdC5yZWFsV29ybGRDb25uZWN0aW9uO1xuICAgIHRoaXMuY29uY2VwdE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBoaWRlQ29uY2VwdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuY29uY2VwdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93RmllbGRHdWlkZSh1bmxvY2tlZElkczogQ29uY2VwdElkW10sIGNvbGxlY3RlZE1vbGVjdWxlczogU3BlY3RydW1Nb2xlY3VsZVtdKTogdm9pZCB7XG4gICAgdGhpcy5ndWlkZVNwZWN0cmEuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKGNvbGxlY3RlZE1vbGVjdWxlcy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IGVtcHR5ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZW1wdHkuc3R5bGUuZm9udFNpemUgPSAnMTNweCc7XG4gICAgICBlbXB0eS5zdHlsZS5jb2xvciA9ICcjOWRiOGQ4JztcbiAgICAgIGVtcHR5LnRleHRDb250ZW50ID0gJ05vIGNvbWEgc3BlY3RyYSBzY2FubmVkIHlldC4gTG9jayB0YWlscyBvciB0YXAgZ2xvd2luZyBjcnlzdGFscyEnO1xuICAgICAgdGhpcy5ndWlkZVNwZWN0cmEuYXBwZW5kQ2hpbGQoZW1wdHkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjb3VudHMgPSBuZXcgTWFwPHN0cmluZywgeyBtb2w6IFNwZWN0cnVtTW9sZWN1bGU7IGNvdW50OiBudW1iZXIgfT4oKTtcbiAgICAgIGZvciAoY29uc3QgbSBvZiBjb2xsZWN0ZWRNb2xlY3VsZXMpIHtcbiAgICAgICAgY29uc3QgcHJldiA9IGNvdW50cy5nZXQobS5mb3JtdWxhKTtcbiAgICAgICAgaWYgKHByZXYpIHByZXYuY291bnQrKztcbiAgICAgICAgZWxzZSBjb3VudHMuc2V0KG0uZm9ybXVsYSwgeyBtb2w6IG0sIGNvdW50OiAxIH0pO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCB7IG1vbCwgY291bnQgfSBvZiBjb3VudHMudmFsdWVzKCkpIHtcbiAgICAgICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gJ3NwZWN0cmEtYmFkZ2UnO1xuICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGAke21vbC5mb3JtdWxhfSAke21vbC5uYW1lfSBcdTAwRDcke2NvdW50fWA7XG4gICAgICAgIHRoaXMuZ3VpZGVTcGVjdHJhLmFwcGVuZENoaWxkKGJhZGdlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmd1aWRlQ29uY2VwdHMuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgbGlzdDogQ29uY2VwdElkW10gPVxuICAgICAgdW5sb2NrZWRJZHMubGVuZ3RoID4gMCA/IHVubG9ja2VkSWRzIDogWydpb25fdGFpbCcsICdkdXN0X3RhaWwnLCAnc29sYXJfd2luZCddO1xuICAgIGZvciAoY29uc3QgaWQgb2YgbGlzdCkge1xuICAgICAgY29uc3QgYyA9IFNDSUVOQ0VfQ09OQ0VQVFNbaWRdO1xuICAgICAgaWYgKCFjKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gJ2d1aWRlLWl0ZW0nO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgPGg0PiR7Yy50aXRsZX08L2g0PjxwPiR7Yy5wbGFpbkV4cGxhbmF0aW9ufTwvcD5gO1xuICAgICAgdGhpcy5ndWlkZUNvbmNlcHRzLmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cblxuICAgIHRoaXMuZ3VpZGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgaGlkZUZpZWxkR3VpZGUoKTogdm9pZCB7XG4gICAgdGhpcy5ndWlkZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93R2FtZU92ZXIodmljdG9yeTogYm9vbGVhbiwgc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5mbGFyZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnB1enpsZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ3VpZGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHZpY3RvcnkpIHtcbiAgICAgIHRoaXMuZ29FeWVicm93LnRleHRDb250ZW50ID0gJzMgT1JCSVRTIENIQVJURUQgXHUwMEI3IE1JU1NJT04gQ09NUExFVEUnO1xuICAgICAgdGhpcy5nb1RpdGxlLnRleHRDb250ZW50ID0gJ01hc3RlciBDb21ldCBOYXZpZ2F0b3IhJztcbiAgICAgIHRoaXMuZ29TdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgICdZb3UgdHJhY2tlZCBib3RoIGFudGktc3Vud2FyZCB0YWlscyB0aHJvdWdoIHBlcmloZWxpb24gc3dpbmdzLCBvdXRib3VuZCByZXRyZWF0cywgYW5kIG1hZ25ldGljIHNvbGFyIGZsYXJlc1x1MjAxNHByb3ZpbmcgY29tZXQgdGFpbHMgYWx3YXlzIHBvaW50IGF3YXkgZnJvbSB0aGUgU3VuISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ29FeWVicm93LnRleHRDb250ZW50ID0gJ1RFTEVNRVRSWSBTSUdOQUwgTE9TVCc7XG4gICAgICB0aGlzLmdvVGl0bGUudGV4dENvbnRlbnQgPSAnTWlzc2lvbiBJbnRlcnJ1cHRlZCc7XG4gICAgICB0aGlzLmdvU3VidGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgICAnU29sYXIgZmxhcmVzIHNjcmFtYmxlZCB5b3VyIGNvbWV0IHRhaWwgYWxpZ25tZW50ISBSZW1lbWJlcjoga2VlcCB0aGUgQmx1ZSBJb24gVGFpbCBzdHJhaWdodCBhbnRpLXN1bndhcmQgYW5kIHRoZSBHb2xkZW4gRHVzdCBUYWlsIGN1cnZlZCBzbGlnaHRseSBiZWhpbmQgdGhlIG9yYml0Lic7XG4gICAgfVxuXG4gICAgdGhpcy5nb1Njb3JlLnRleHRDb250ZW50ID0gYCR7c25hcC5zY29yZX1gO1xuICAgIHRoaXMuZ29CZXN0LnRleHRDb250ZW50ID0gYCR7c25hcC5oaWdoU2NvcmV9YDtcbiAgICB0aGlzLmdvU3BlY3RyYS50ZXh0Q29udGVudCA9IGAke3NuYXAuc3BlY3RyYUNvbGxlY3RlZH1gO1xuICAgIHRoaXMuZ29QdXp6bGVzLnRleHRDb250ZW50ID0gYCR7c25hcC5wdXp6bGVzQ29tcGxldGVkfWA7XG5cbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFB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QWdCO0FBQzFELFVBQU0sYUFBYSxJQUFJLFdBQVc7QUFFbEMsVUFBTSxPQUFPLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxVQUFVO0FBQUEsSUFDcEIsQ0FBQztBQUdELFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBRUQsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLElBQUksUUFBUTtBQUNWLGVBQU8sV0FBVyxZQUFZO0FBQUEsTUFDaEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxPQUFPLElBQUk7QUFDakIsWUFBSSxZQUFZLEtBQUssSUFBSSxHQUFHLE9BQU87QUFDbkMsZUFBTyxZQUFZLE1BQVE7QUFDekIsZ0JBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxTQUFTO0FBQ25DLHFCQUFXLGVBQWUsRUFBRTtBQUM1Qix1QkFBYTtBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsVUFBVSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxVQUFVLEtBQUs7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsZUFBZTtBQUNiLG1CQUFXLGFBQWE7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsZUFBZTtBQUNiLG1CQUFXLGFBQWE7QUFBQSxNQUMxQjtBQUFBLE1BQ0Esa0JBQWtCO0FBQ2hCLG1CQUFXLGdCQUFnQjtBQUFBLE1BQzdCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
