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

  // ../tmp/pf-build-phaser-shim-2MLBju/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-2MLBju/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/OrbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var OrbitalScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    onSceneReady;
    onStateChanged;
    viewMode = "orbit";
    viewBlend = 0;
    // 0 = orbit, 1 = closeup
    isPlaying = false;
    // Layout coordinates
    centerX = 640;
    centerY = 360;
    orbitRadiusX = 240;
    orbitRadiusY = 180;
    uranusScreenX = 880;
    uranusScreenY = 360;
    uranusVisualRadius = 38;
    // Display objects
    bgImage;
    sunSprite;
    uranusSprite;
    backdropGfx;
    magnetBackGfx;
    ringBackGfx;
    planetOverlayGfx;
    ringFrontGfx;
    magnetFrontGfx;
    tracerGfx;
    labelNorth;
    labelSouth;
    labelTilt;
    labelSun;
    milestoneLabels = [];
    sensorSprites = /* @__PURE__ */ new Map();
    probeSprites = /* @__PURE__ */ new Map();
    // Pointer drag tracing
    isDraggingTrace = false;
    traceTrail = [];
    lastTraceDistCheck = 0;
    // Bound resize handler for clean teardown
    resizeHandler;
    keySpace;
    keyV;
    keyR;
    keyM;
    cursors;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    init(data) {
      if (data) {
        this.sim = data.sim;
        this.audio = data.audio;
        this.onSceneReady = data.onSceneReady;
        this.onStateChanged = data.onStateChanged;
      }
      this.isDraggingTrace = false;
      this.traceTrail = [];
      this.sensorSprites.clear();
      this.probeSprites.clear();
      this.milestoneLabels = [];
    }
    preload() {
      this.load.image("deep_space", "assets/backgrounds/deep_space.png");
      this.load.image("sun", "assets/sprites/sun.png");
      this.load.image("uranus", "assets/sprites/uranus.png");
      this.load.image("probe_methane", "assets/sprites/probe_methane.png");
      this.load.image("probe_solar", "assets/sprites/probe_solar.png");
      this.load.image("probe_mantle", "assets/sprites/probe_mantle.png");
      this.load.image("mag_sensor", "assets/sprites/mag_sensor.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "deep_space").setOrigin(0.5, 0.5).setDepth(0);
      this.backdropGfx = this.add.graphics().setDepth(2);
      this.sunSprite = this.add.image(0, 0, "sun").setOrigin(0.5, 0.5).setDepth(4);
      this.labelSun = this.add.text(0, 0, "SUN", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fde68a",
        stroke: "#04101d",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(6);
      const milestoneTexts = ["N. SUMMER (Yr 0)", "EQUINOX (Yr 21)", "S. SUMMER (Yr 42)", "EQUINOX (Yr 63)"];
      this.milestoneLabels = milestoneTexts.map(
        (txt) => this.add.text(0, 0, txt, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#7dd3fc",
          stroke: "#04101d",
          strokeThickness: 3
        }).setOrigin(0.5, 0.5).setDepth(5)
      );
      this.magnetBackGfx = this.add.graphics().setDepth(6);
      this.ringBackGfx = this.add.graphics().setDepth(8);
      this.uranusSprite = this.add.image(0, 0, "uranus").setOrigin(0.5, 0.5).setDepth(10);
      this.uranusSprite.setRotation(Math.PI / 2);
      this.planetOverlayGfx = this.add.graphics().setDepth(12);
      this.ringFrontGfx = this.add.graphics().setDepth(14);
      this.magnetFrontGfx = this.add.graphics().setDepth(16);
      this.tracerGfx = this.add.graphics().setDepth(22);
      this.labelNorth = this.add.text(0, 0, "N", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fef08a",
        stroke: "#04101d",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(24);
      this.labelSouth = this.add.text(0, 0, "S", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#a5f3fc",
        stroke: "#04101d",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(24);
      this.labelTilt = this.add.text(0, 0, "98\xB0 TILT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#99f6e4",
        stroke: "#04101d",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(24);
      this.setupInput();
      this.updateLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.sensorSprites.forEach((s) => s.destroy());
        this.sensorSprites.clear();
        this.probeSprites.forEach((p) => p.destroy());
        this.probeSprites.clear();
      });
      this.onSceneReady?.();
    }
    setupInput() {
      this.input.on("pointerdown", (pointer) => {
        if (!this.isPlaying) return;
        this.audio.unlock();
        const dx = pointer.x - this.uranusScreenX;
        const dy = pointer.y - this.uranusScreenY;
        const dist = Math.hypot(dx, dy);
        if (this.sim.activeTool === "tracer") {
          this.isDraggingTrace = true;
          this.lastTraceDistCheck = 0;
          this.traceTrail.push({ x: pointer.x, y: pointer.y, life: 1 });
          if (this.sim.recordFieldTrace(dx, dy, this.uranusVisualRadius)) {
            this.audio.playSfx("sensor", { rate: 0.95 + Math.random() * 0.15 });
            this.onStateChanged?.();
          } else if (dist > this.uranusVisualRadius * 5.2 && this.viewMode === "orbit") {
            const ang = Math.atan2(
              (pointer.y - this.centerY) / Math.max(this.orbitRadiusY, 1),
              (pointer.x - this.centerX) / Math.max(this.orbitRadiusX, 1)
            );
            const normAng = (ang + Math.PI * 2) % (Math.PI * 2);
            const year = normAng / (Math.PI * 2) * 84;
            const orbDist = Math.hypot(
              (pointer.x - this.centerX) / Math.max(this.orbitRadiusX, 1),
              (pointer.y - this.centerY) / Math.max(this.orbitRadiusY, 1)
            );
            if (Math.abs(orbDist - 1) < 0.24) {
              this.sim.setOrbitalYear(year);
              this.audio.playSfx("time");
              this.onStateChanged?.();
            }
          }
        } else {
          const probeType = this.sim.activeTool;
          if (this.sim.launchProbe(probeType, pointer.x, pointer.y)) {
            this.audio.playSfx("launch");
            this.onStateChanged?.();
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPlaying || !this.isDraggingTrace || !pointer.isDown) return;
        if (this.sim.activeTool !== "tracer") return;
        this.traceTrail.push({ x: pointer.x, y: pointer.y, life: 1 });
        if (this.traceTrail.length > 48) {
          this.traceTrail.shift();
        }
        this.lastTraceDistCheck += Math.hypot(pointer.x - pointer.prevPosition.x, pointer.y - pointer.prevPosition.y);
        if (this.lastTraceDistCheck >= 26) {
          this.lastTraceDistCheck = 0;
          const dx = pointer.x - this.uranusScreenX;
          const dy = pointer.y - this.uranusScreenY;
          if (this.sim.recordFieldTrace(dx, dy, this.uranusVisualRadius)) {
            this.audio.playSfx("trace", { rate: 0.9 + Math.random() * 0.25 });
            this.onStateChanged?.();
          }
        }
      });
      this.input.on("pointerup", () => {
        this.isDraggingTrace = false;
      });
      if (this.input.keyboard) {
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyV = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.V);
        this.keyR = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R);
        this.keyM = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M);
        this.cursors = this.input.keyboard.createCursorKeys();
      }
    }
    setPlaying(playing) {
      this.isPlaying = playing;
    }
    setViewMode(mode) {
      this.viewMode = mode;
      this.onStateChanged?.();
    }
    deploySensorOffset(offsetX, offsetY) {
      if (this.sim.recordFieldTrace(offsetX, offsetY, this.uranusVisualRadius)) {
        this.audio.playSfx("sensor");
        this.onStateChanged?.();
      }
    }
    launchProbeFromCenter(type) {
      const ok = this.sim.launchProbe(type, this.centerX, this.centerY);
      if (ok) {
        this.audio.playSfx("launch");
        this.onStateChanged?.();
      }
      return ok;
    }
    updateLayout(width, height) {
      if (!this.bgImage) return;
      const bgScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
      this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);
      const isWideDesktop = width >= 900 && height >= 520;
      const isCompact = width < 720 || height < 500;
      this.centerX = isWideDesktop ? width * 0.56 : width * 0.5;
      this.centerY = isCompact ? height * 0.43 : height * 0.47;
      const availW = isWideDesktop ? width * 0.66 : width * 0.84;
      const availH = isCompact ? height * 0.44 : height * 0.54;
      this.orbitRadiusX = Math.max(95, Math.min(availW * 0.44, 310));
      this.orbitRadiusY = Math.max(72, Math.min(availH * 0.44, 210));
    }
    stepSimulation(dtSeconds) {
      this.sim.step(dtSeconds, true);
      this.renderSimulation(dtSeconds);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      if (this.isPlaying) {
        this.handleKeyboardAndGamepad(dt);
      }
      this.sim.step(dt, this.isPlaying);
      this.renderSimulation(dt);
    }
    handleKeyboardAndGamepad(dt) {
      if (this.keySpace && import_phaser.default.Input.Keyboard.JustDown(this.keySpace)) {
        this.sim.paused = !this.sim.paused;
        this.audio.playSfx("click");
        this.onStateChanged?.();
      }
      if (this.keyV && import_phaser.default.Input.Keyboard.JustDown(this.keyV)) {
        this.viewMode = this.viewMode === "orbit" ? "closeup" : "orbit";
        this.audio.playSfx("click");
        this.onStateChanged?.();
      }
      if (this.keyR && import_phaser.default.Input.Keyboard.JustDown(this.keyR)) {
        this.sim.setRingScanner(!this.sim.ringScanner);
        this.audio.playSfx("scan");
        this.onStateChanged?.();
      }
      if (this.keyM && import_phaser.default.Input.Keyboard.JustDown(this.keyM)) {
        this.audio.toggleMute();
        this.onStateChanged?.();
      }
      if (this.cursors?.right?.isDown) {
        this.sim.setOrbitalYear(this.sim.orbitalYear + dt * 12);
        this.onStateChanged?.();
      } else if (this.cursors?.left?.isDown) {
        this.sim.setOrbitalYear(this.sim.orbitalYear - dt * 12);
        this.onStateChanged?.();
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const axisX = pad.axes[0] ?? 0;
        if (Math.abs(axisX) > 0.25) {
          this.sim.setOrbitalYear(this.sim.orbitalYear + axisX * dt * 14);
          this.onStateChanged?.();
        }
      }
    }
    renderSimulation(dt) {
      const tel = this.sim.getTelemetry();
      const targetBlend = this.viewMode === "closeup" ? 1 : 0;
      this.viewBlend += (targetBlend - this.viewBlend) * Math.min(1, dt * 6.5);
      const w = this.scale.width;
      const h = this.scale.height;
      const orbX = this.centerX + Math.cos(tel.orbitalAngle) * this.orbitRadiusX;
      const orbY = this.centerY + Math.sin(tel.orbitalAngle) * this.orbitRadiusY;
      const closeX = this.centerX;
      const closeY = this.centerY;
      this.uranusScreenX = import_phaser.default.Math.Linear(orbX, closeX, this.viewBlend);
      this.uranusScreenY = import_phaser.default.Math.Linear(orbY, closeY, this.viewBlend);
      const baseOrbitRadius = Math.max(26, Math.min(42, Math.min(w, h) * 0.056));
      const closeRadius = Math.max(66, Math.min(106, Math.min(w, h) * 0.145));
      this.uranusVisualRadius = import_phaser.default.Math.Linear(baseOrbitRadius, closeRadius, this.viewBlend);
      const sunDirX = -Math.cos(tel.orbitalAngle);
      const sunDirY = -Math.sin(tel.orbitalAngle);
      this.backdropGfx.clear();
      const orbitAlpha = Math.max(0, 1 - this.viewBlend * 1.25);
      if (orbitAlpha > 0.02) {
        this.backdropGfx.lineStyle(1.5, 6220500, 0.22 * orbitAlpha);
        this.backdropGfx.strokeEllipse(this.centerX, this.centerY, this.orbitRadiusX * 2, this.orbitRadiusY * 2);
        this.backdropGfx.lineStyle(1, 3718648, 0.1 * orbitAlpha);
        this.backdropGfx.strokeEllipse(
          this.centerX,
          this.centerY,
          this.orbitRadiusX * 1.15,
          this.orbitRadiusY * 1.15
        );
        const milestoneAngles = [0, Math.PI / 2, Math.PI, Math.PI * 3 / 2];
        milestoneAngles.forEach((ang, idx) => {
          const mx = this.centerX + Math.cos(ang) * this.orbitRadiusX;
          const my = this.centerY + Math.sin(ang) * this.orbitRadiusY;
          this.backdropGfx.fillStyle(idx % 2 === 0 ? 16569165 : 6220500, 0.7 * orbitAlpha);
          this.backdropGfx.fillCircle(mx, my, 4);
          const lbl = this.milestoneLabels[idx];
          if (lbl) {
            const offsetY = idx === 1 ? 18 : idx === 3 ? -18 : 26;
            const offsetX = idx === 0 ? 12 : idx === 2 ? -12 : 0;
            lbl.setPosition(mx + offsetX, my + offsetY);
            lbl.setAlpha(0.85 * orbitAlpha);
          }
        });
        this.backdropGfx.lineStyle(2, 16639626, 0.16 * orbitAlpha);
        this.backdropGfx.beginPath();
        this.backdropGfx.moveTo(this.centerX, this.centerY);
        this.backdropGfx.lineTo(orbX, orbY);
        this.backdropGfx.strokePath();
      } else {
        this.milestoneLabels.forEach((l) => l.setAlpha(0));
      }
      const sunVisibleAlpha = Math.max(0, 1 - this.viewBlend * 1.35);
      const sunPulse = 1 + Math.sin(this.sim.spinAngle * 0.7) * 0.03;
      const sunSize = Math.max(66, Math.min(96, Math.min(w, h) * 0.13)) * sunPulse;
      this.sunSprite.setPosition(this.centerX, this.centerY).setDisplaySize(sunSize, sunSize).setAlpha(sunVisibleAlpha);
      this.labelSun.setPosition(this.centerX, this.centerY + sunSize * 0.45).setAlpha(0.9 * sunVisibleAlpha);
      if (sunVisibleAlpha > 0.02) {
        this.backdropGfx.fillStyle(16569165, 0.08 * sunVisibleAlpha);
        this.backdropGfx.fillCircle(this.centerX, this.centerY, sunSize * 0.85);
        this.backdropGfx.fillStyle(16707722, 0.05 * sunVisibleAlpha);
        this.backdropGfx.fillCircle(this.centerX, this.centerY, sunSize * 1.25);
      }
      this.drawSolarWind(sunDirX, sunDirY, orbitAlpha);
      const uranusDisplaySize = this.uranusVisualRadius * 2 / 0.75;
      this.uranusSprite.setPosition(this.uranusScreenX, this.uranusScreenY).setDisplaySize(uranusDisplaySize, uranusDisplaySize);
      this.drawDarkRings();
      this.drawCorkscrewMagnetosphere(sunDirX, sunDirY);
      this.drawPlanetLightingAndAxis(sunDirX, sunDirY);
      this.syncSensorsAndProbes();
      this.drawTracerTrail(dt);
    }
    drawSolarWind(sunDirX, sunDirY, orbitAlpha) {
      const ux = this.uranusScreenX;
      const uy = this.uranusScreenY;
      const bowR = this.uranusVisualRadius * 2.15;
      for (const p of this.sim.windParticles) {
        let px;
        let py;
        let vx;
        let vy;
        if (this.viewBlend < 0.5) {
          px = this.centerX + Math.cos(p.angle) * this.orbitRadiusX * p.dist;
          py = this.centerY + Math.sin(p.angle) * this.orbitRadiusY * p.dist;
          vx = Math.cos(p.angle);
          vy = Math.sin(p.angle);
        } else {
          const flowX = -sunDirX;
          const flowY = -sunDirY;
          const perpX = -flowY;
          const perpY = flowX;
          const along = (p.dist - 0.8) * this.uranusVisualRadius * 7.5;
          const across = Math.sin(p.angle * 3) * this.uranusVisualRadius * 3.8;
          px = ux + flowX * along + perpX * across;
          py = uy + flowY * along + perpY * across;
          vx = flowX;
          vy = flowY;
        }
        const dx = px - ux;
        const dy = py - uy;
        const distU = Math.hypot(dx, dy);
        let color = 16639626;
        let alpha = p.alpha * (0.45 + 0.45 * (1 - orbitAlpha));
        if (distU < bowR && distU > 1) {
          const push = (bowR - distU) * 1.15;
          px += dx / distU * push;
          py += dy / distU * push;
          color = 6220500;
          alpha = Math.min(0.95, alpha + 0.38);
        }
        this.backdropGfx.lineStyle(p.size, color, alpha);
        this.backdropGfx.beginPath();
        this.backdropGfx.moveTo(px - vx * 7, py - vy * 7);
        this.backdropGfx.lineTo(px + vx * 5, py + vy * 5);
        this.backdropGfx.strokePath();
      }
    }
    drawDarkRings() {
      this.ringBackGfx.clear();
      this.ringFrontGfx.clear();
      const ux = this.uranusScreenX;
      const uy = this.uranusScreenY;
      const r = this.uranusVisualRadius;
      const ringScales = [1.34, 1.48, 1.66, 1.84];
      const highlighted = this.sim.ringScanner;
      for (let i = 0; i < ringScales.length; i++) {
        const ry = r * ringScales[i];
        const rx = ry * 0.24;
        const isEpsilon = i === ringScales.length - 1;
        const lineW = highlighted ? isEpsilon ? 2.6 : 1.7 : isEpsilon ? 1.5 : 1;
        const color = highlighted ? isEpsilon ? 10090212 : 6220500 : 6583435;
        const alpha = highlighted ? isEpsilon ? 0.88 : 0.62 : isEpsilon ? 0.34 : 0.22;
        this.ringBackGfx.lineStyle(lineW, color, alpha * 0.78);
        this.ringBackGfx.beginPath();
        for (let step = 0; step <= 24; step++) {
          const a = Math.PI / 2 + step / 24 * Math.PI;
          const x = ux + Math.cos(a) * rx;
          const y = uy + Math.sin(a) * ry;
          if (step === 0) this.ringBackGfx.moveTo(x, y);
          else this.ringBackGfx.lineTo(x, y);
        }
        this.ringBackGfx.strokePath();
        this.ringFrontGfx.lineStyle(lineW, color, alpha);
        this.ringFrontGfx.beginPath();
        for (let step = 0; step <= 24; step++) {
          const a = -Math.PI / 2 + step / 24 * Math.PI;
          const x = ux + Math.cos(a) * rx;
          const y = uy + Math.sin(a) * ry;
          if (step === 0) this.ringFrontGfx.moveTo(x, y);
          else this.ringFrontGfx.lineTo(x, y);
        }
        this.ringFrontGfx.strokePath();
      }
      if (highlighted) {
        const pulse = 0.5 + 0.5 * Math.sin(this.sim.spinAngle * 2.5);
        this.ringFrontGfx.lineStyle(1, 16569165, 0.35 + pulse * 0.3);
        this.ringFrontGfx.strokeEllipse(ux, uy, r * 1.84 * 0.48, r * 1.84 * 2);
      }
    }
    drawCorkscrewMagnetosphere(sunDirX, sunDirY) {
      this.magnetBackGfx.clear();
      this.magnetFrontGfx.clear();
      const ux = this.uranusScreenX;
      const uy = this.uranusScreenY;
      const r = this.uranusVisualRadius;
      const dipole = this.sim.getMagneticDipole();
      const mappedFactor = Math.max(0.18, this.sim.progress.magMappedPct / 100);
      const mx = ux + dipole.offsetX * r;
      const my = uy + dipole.offsetY * r;
      const bowAngle = Math.atan2(sunDirY, sunDirX);
      const bowRadius = r * 2.15;
      this.magnetBackGfx.lineStyle(1.6, 3718648, 0.16 + mappedFactor * 0.28);
      this.magnetBackGfx.beginPath();
      for (let i = -12; i <= 12; i++) {
        const a = bowAngle + i / 12 * 1.35;
        const distMod = bowRadius * (1 + Math.abs(i / 12) * 0.35);
        const bx = ux + Math.cos(a) * distMod;
        const by = uy + Math.sin(a) * distMod;
        if (i === -12) this.magnetBackGfx.moveTo(bx, by);
        else this.magnetBackGfx.lineTo(bx, by);
      }
      this.magnetBackGfx.strokePath();
      const dipoleAng = Math.atan2(dipole.axisY, dipole.axisX);
      const perpX = -Math.sin(dipoleAng);
      const perpY = Math.cos(dipoleAng);
      const dirX = Math.cos(dipoleAng);
      const dirY = Math.sin(dipoleAng);
      const loopRadii = [1.55, 2.25, 2.95];
      for (let li = 0; li < loopRadii.length; li++) {
        const lr = r * loopRadii[li];
        const baseAlpha = (0.14 + mappedFactor * 0.56) * (1 - li * 0.15);
        const gfx = dipole.tumbleZ >= 0 ? this.magnetFrontGfx : this.magnetBackGfx;
        for (const side of [-1, 1]) {
          gfx.lineStyle(1.4 + mappedFactor * 0.9, li === 0 ? 10090212 : 3003583, baseAlpha);
          gfx.beginPath();
          for (let s = 0; s <= 20; s++) {
            const t = s / 20 * Math.PI;
            const sinT = Math.sin(t);
            const along = Math.cos(t) * r * 0.72;
            const out = sinT * sinT * lr * side;
            const px = mx + dirX * along + perpX * out;
            const py = my + dirY * along + perpY * out;
            if (s === 0) gfx.moveTo(px, py);
            else gfx.lineTo(px, py);
          }
          gfx.strokePath();
        }
      }
      const tailDirX = -sunDirX;
      const tailDirY = -sunDirY;
      const tailPerpX = -tailDirY;
      const tailPerpY = tailDirX;
      const tailLen = r * (3.6 + mappedFactor * 2.2);
      for (let strand = 0; strand < 2; strand++) {
        const phaseShift = strand * Math.PI;
        const color = strand === 0 ? 6220500 : 8246268;
        this.magnetFrontGfx.lineStyle(1.5 + mappedFactor * 1.1, color, 0.22 + mappedFactor * 0.58);
        this.magnetFrontGfx.beginPath();
        for (let i = 0; i <= 28; i++) {
          const u = i / 28;
          const distAlong = r * 0.9 + u * tailLen;
          const helixPhase = u * Math.PI * 3.6 - this.sim.spinAngle * 1.5 + phaseShift;
          const helixAmp = r * (0.45 + u * 0.75);
          const hx = mx + tailDirX * distAlong + tailPerpX * Math.sin(helixPhase) * helixAmp;
          const hy = my + tailDirY * distAlong + tailPerpY * Math.sin(helixPhase) * helixAmp;
          if (i === 0) this.magnetFrontGfx.moveTo(hx, hy);
          else this.magnetFrontGfx.lineTo(hx, hy);
        }
        this.magnetFrontGfx.strokePath();
      }
      if (this.viewBlend > 0.35 || mappedFactor > 0.2) {
        const markerAlpha = Math.max(this.viewBlend * 0.75, mappedFactor * 0.65);
        this.magnetFrontGfx.lineStyle(2, 16020150, markerAlpha * 0.85);
        this.magnetFrontGfx.beginPath();
        this.magnetFrontGfx.moveTo(mx - dirX * r * 0.55, my - dirY * r * 0.55);
        this.magnetFrontGfx.lineTo(mx + dirX * r * 0.55, my + dirY * r * 0.55);
        this.magnetFrontGfx.strokePath();
        this.magnetFrontGfx.fillStyle(16020150, markerAlpha);
        this.magnetFrontGfx.fillCircle(mx, my, 3.5);
      }
    }
    drawPlanetLightingAndAxis(sunDirX, sunDirY) {
      this.planetOverlayGfx.clear();
      const ux = this.uranusScreenX;
      const uy = this.uranusScreenY;
      const r = this.uranusVisualRadius;
      const nightAngle = Math.atan2(-sunDirY, -sunDirX);
      this.planetOverlayGfx.fillStyle(199704, 0.56);
      this.planetOverlayGfx.beginPath();
      this.planetOverlayGfx.arc(ux, uy, r * 1.01, nightAngle - Math.PI / 2, nightAngle + Math.PI / 2, false);
      this.planetOverlayGfx.closePath();
      this.planetOverlayGfx.fillPath();
      const dayAngle = Math.atan2(sunDirY, sunDirX);
      this.planetOverlayGfx.lineStyle(2.2, 16707722, 0.45);
      this.planetOverlayGfx.beginPath();
      this.planetOverlayGfx.arc(ux, uy, r * 1.02, dayAngle - 0.95, dayAngle + 0.95, false);
      this.planetOverlayGfx.strokePath();
      const axisLen = r * 1.62;
      const nX = ux - axisLen;
      const nY = uy;
      const sX = ux + axisLen;
      const sY = uy;
      this.planetOverlayGfx.lineStyle(2.2, 16707722, 0.82);
      this.planetOverlayGfx.beginPath();
      this.planetOverlayGfx.moveTo(sX, sY);
      this.planetOverlayGfx.lineTo(nX, nY);
      this.planetOverlayGfx.strokePath();
      this.planetOverlayGfx.fillStyle(16707722, 0.95);
      this.planetOverlayGfx.fillTriangle(nX - 7, nY, nX + 5, nY - 5, nX + 5, nY + 5);
      this.planetOverlayGfx.lineStyle(1.4, 10090212, 0.55);
      this.planetOverlayGfx.beginPath();
      this.planetOverlayGfx.arc(ux - r * 1.24, uy, 8, -Math.PI * 0.65, Math.PI * 0.65, false);
      this.planetOverlayGfx.strokePath();
      this.labelNorth.setPosition(nX - 15, nY);
      this.labelSouth.setPosition(sX + 15, sY);
      this.labelTilt.setPosition(ux, uy - r * 1.18 - 10);
    }
    syncSensorsAndProbes() {
      const ux = this.uranusScreenX;
      const uy = this.uranusScreenY;
      const r = this.uranusVisualRadius;
      const activeSensorIds = /* @__PURE__ */ new Set();
      for (const s of this.sim.sensors) {
        activeSensorIds.add(s.id);
        let spr = this.sensorSprites.get(s.id);
        if (!spr) {
          spr = this.add.image(ux, uy, "mag_sensor").setDepth(18);
          this.sensorSprites.set(s.id, spr);
        }
        const orbitDrift = Math.sin(this.sim.spinAngle * 0.5 + s.phaseOffset) * 0.08;
        const sx = ux + Math.cos(s.localAngle + orbitDrift) * s.localDist * r;
        const sy = uy + Math.sin(s.localAngle + orbitDrift) * s.localDist * r;
        const sz = Math.max(18, Math.min(30, r * 0.44));
        spr.setPosition(sx, sy).setDisplaySize(sz, sz).setRotation(s.localAngle + Math.PI / 2);
        const pAlpha = 0.5 * (1 - s.pulse / (Math.PI * 2));
        const pRad = sz * (0.45 + s.pulse / (Math.PI * 2) * 0.9);
        this.magnetFrontGfx.lineStyle(1.4, 10090212, pAlpha);
        this.magnetFrontGfx.strokeCircle(sx, sy, pRad);
      }
      for (const [id, spr] of this.sensorSprites.entries()) {
        if (!activeSensorIds.has(id)) {
          spr.destroy();
          this.sensorSprites.delete(id);
        }
      }
      const activeProbeIds = /* @__PURE__ */ new Set();
      const texMap = {
        methane: "probe_methane",
        solar: "probe_solar",
        mantle: "probe_mantle"
      };
      for (const pr of this.sim.probes) {
        activeProbeIds.add(pr.id);
        let spr = this.probeSprites.get(pr.id);
        if (!spr) {
          spr = this.add.image(pr.startX, pr.startY, texMap[pr.type]).setDepth(20);
          this.probeSprites.set(pr.id, spr);
        }
        const targetX = ux + Math.cos(pr.orbitAngle) * r * pr.orbitRadius;
        const targetY = uy + Math.sin(pr.orbitAngle) * r * pr.orbitRadius;
        const t = import_phaser.default.Math.Easing.Cubic.Out(pr.progress);
        const px = import_phaser.default.Math.Linear(pr.startX, targetX, t);
        const py = import_phaser.default.Math.Linear(pr.startY, targetY, t);
        const sz = Math.max(28, Math.min(44, r * 0.65));
        const heading = pr.progress < 1 ? Math.atan2(targetY - pr.startY, targetX - pr.startX) + Math.PI / 2 : pr.orbitAngle + Math.PI;
        spr.setPosition(px, py).setDisplaySize(sz, sz).setRotation(heading);
        if (pr.progress < 1) {
          this.magnetFrontGfx.lineStyle(1.5, 16569165, 0.5);
          this.magnetFrontGfx.beginPath();
          this.magnetFrontGfx.moveTo(pr.startX, pr.startY);
          this.magnetFrontGfx.lineTo(px, py);
          this.magnetFrontGfx.strokePath();
        } else {
          const wave = pr.scanPulse / (Math.PI * 2) * sz * 1.1;
          this.magnetFrontGfx.lineStyle(1.6, 16569165, 0.65 * (1 - pr.scanPulse / (Math.PI * 2)));
          this.magnetFrontGfx.strokeCircle(px, py, sz * 0.35 + wave);
        }
      }
      for (const [id, spr] of this.probeSprites.entries()) {
        if (!activeProbeIds.has(id)) {
          spr.destroy();
          this.probeSprites.delete(id);
        }
      }
    }
    drawTracerTrail(dt) {
      this.tracerGfx.clear();
      for (let i = this.traceTrail.length - 1; i >= 0; i--) {
        this.traceTrail[i].life -= dt * 2.1;
        if (this.traceTrail[i].life <= 0) {
          this.traceTrail.splice(i, 1);
        }
      }
      if (this.traceTrail.length >= 2) {
        for (let i = 1; i < this.traceTrail.length; i++) {
          const a = this.traceTrail[i - 1];
          const b = this.traceTrail[i];
          this.tracerGfx.lineStyle(3.2 * b.life, 10090212, b.life * 0.85);
          this.tracerGfx.beginPath();
          this.tracerGfx.moveTo(a.x, a.y);
          this.tracerGfx.lineTo(b.x, b.y);
          this.tracerGfx.strokePath();
        }
      }
    }
  };

  // src/sim/UranusPhysics.ts
  var ORBITAL_PERIOD_YEARS = 84;
  var AXIAL_TILT_DEG = 98;
  var MAG_TILT_DEG = 59;
  var MAG_OFFSET_RATIO = 0.33;
  var UranusSimulation = class {
    orbitalYear = 0;
    // 0..84 (0 = North Pole Summer)
    spinAngle = 0;
    // radians
    paused = false;
    speedMultiplier = 1;
    // 1, 5, 20
    activeTool = "tracer";
    ringScanner = false;
    sensors = [];
    tracedArcs = [];
    probes = [];
    windParticles = [];
    progress = {
      score: 0,
      magMappedPct: 0,
      sensorsDeployed: 0,
      seasonsLogged: ["north_summer"],
      ringScannerUsed: false,
      probesUnlocked: {
        methane: false,
        solar: false,
        mantle: false
      },
      probesLaunched: {
        methane: false,
        solar: false,
        mantle: false
      },
      conceptsSeen: [],
      tutorialDone: false,
      missionCompleteShown: false
    };
    nextId = 1;
    onConceptTrigger;
    onToast;
    onUnlock;
    onScoreChange;
    constructor(callbacks) {
      this.onConceptTrigger = callbacks?.onConceptTrigger;
      this.onToast = callbacks?.onToast;
      this.onUnlock = callbacks?.onUnlock;
      this.onScoreChange = callbacks?.onScoreChange;
      this.initSolarWind();
    }
    initSolarWind() {
      this.windParticles = [];
      for (let i = 0; i < 64; i++) {
        this.windParticles.push({
          angle: i / 64 * Math.PI * 2 + i % 3 * 0.03,
          dist: 0.16 + i * 37 % 100 / 100 * 1.35,
          speed: 0.18 + i % 5 * 0.025,
          alpha: 0.25 + i % 4 * 0.12,
          size: 1.5 + i % 3 * 0.7,
          deflected: false
        });
      }
    }
    step(dtSeconds, allowOrbitAdvance = true) {
      const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
      const spinSpeed = this.paused ? 0.35 : 0.9 + this.speedMultiplier * 0.14;
      this.spinAngle = (this.spinAngle + dt * spinSpeed) % (Math.PI * 2);
      if (!this.paused && allowOrbitAdvance) {
        const yearsPerSec = 1.2 * this.speedMultiplier;
        this.orbitalYear = (this.orbitalYear + dt * yearsPerSec) % ORBITAL_PERIOD_YEARS;
        this.checkSeasonalMilestone();
      }
      for (const p of this.windParticles) {
        p.dist += dt * p.speed;
        if (p.dist > 1.52) {
          p.dist = 0.15;
          p.angle = (p.angle + 0.19) % (Math.PI * 2);
        }
      }
      for (const s of this.sensors) {
        s.pulse = (s.pulse + dt * 1.9) % (Math.PI * 2);
      }
      for (const pr of this.probes) {
        if (pr.progress < 1) {
          pr.progress = Math.min(1, pr.progress + dt * 0.65);
          if (pr.progress >= 1 && !pr.completed) {
            pr.completed = true;
            this.progress.score += 150;
            this.onScoreChange?.();
            const conceptMap = {
              methane: "probe_methane",
              solar: "probe_solar",
              mantle: "probe_mantle"
            };
            this.triggerConcept(conceptMap[pr.type]);
            this.checkUnlocks();
          }
        } else {
          pr.orbitAngle = (pr.orbitAngle + dt * (pr.type === "methane" ? 1.15 : 0.72)) % (Math.PI * 2);
          pr.scanPulse = (pr.scanPulse + dt * 2.2) % (Math.PI * 2);
        }
      }
    }
    setOrbitalYear(year) {
      const wrapped = (year % ORBITAL_PERIOD_YEARS + ORBITAL_PERIOD_YEARS) % ORBITAL_PERIOD_YEARS;
      this.orbitalYear = wrapped;
      this.checkSeasonalMilestone();
    }
    getTelemetry() {
      const orbitalAngle = this.orbitalYear / ORBITAL_PERIOD_YEARS * Math.PI * 2;
      const dirToSunX = -Math.cos(orbitalAngle);
      const dirToSunY = -Math.sin(orbitalAngle);
      const tiltFactor = Math.sin(AXIAL_TILT_DEG * Math.PI / 180);
      const subSolarCos = Math.max(-1, Math.min(1, -dirToSunX * -1 * tiltFactor));
      const northSunDot = Math.cos(orbitalAngle) * tiltFactor;
      const northIllum = Math.max(0, Math.min(1, northSunDot));
      const southIllum = Math.max(0, Math.min(1, -northSunDot));
      const eqIllum = Math.max(0.08, Math.sqrt(Math.max(0, 1 - northSunDot * northSunDot)));
      const northTemp = Math.round(-224 + northIllum * 28);
      const southTemp = Math.round(-224 + southIllum * 28);
      const eqTemp = Math.round(-220 + eqIllum * 16);
      const northState = northIllum > 0.65 ? "42-Yr Continuous Sunlight" : northIllum > 0.2 ? "Low Sun / Long Twilight" : "42-Yr Pitch-Black Winter";
      const southState = southIllum > 0.65 ? "42-Yr Continuous Sunlight" : southIllum > 0.2 ? "Low Sun / Long Twilight" : "42-Yr Pitch-Black Winter";
      const eqState = eqIllum > 0.72 ? "Direct 17-Hr Day/Night Cycle" : eqIllum > 0.38 ? "Angled Seasonal Sunlight" : "Grazing Horizon Sun";
      let seasonId;
      let seasonName;
      if (this.orbitalYear < 10.5 || this.orbitalYear >= 73.5) {
        seasonId = "north_summer";
        seasonName = "North Pole Summer (Solstice)";
      } else if (this.orbitalYear < 31.5) {
        seasonId = "spring_equinox";
        seasonName = "Equinox (Equator Sunlit)";
      } else if (this.orbitalYear < 52.5) {
        seasonId = "south_summer";
        seasonName = "South Pole Summer (Solstice)";
      } else {
        seasonId = "autumn_equinox";
        seasonName = "Equinox (Equator Sunlit)";
      }
      void dirToSunY;
      void subSolarCos;
      return {
        orbitalYear: this.orbitalYear,
        orbitalAngle,
        spinAngle: this.spinAngle,
        seasonId,
        seasonName,
        north: { illumination: northIllum, tempC: northTemp, stateLabel: northState },
        equator: { illumination: eqIllum, tempC: eqTemp, stateLabel: eqState },
        south: { illumination: southIllum, tempC: southTemp, stateLabel: southState }
      };
    }
    /**
     * Returns Uranus's 2D projected off-center magnetic dipole position and axis direction
     * in Uranus-local normalized radius units (planet radius = 1).
     */
    getMagneticDipole() {
      const magTiltRad = MAG_TILT_DEG * Math.PI / 180;
      const axisX = -Math.cos(magTiltRad);
      const axisY = Math.sin(magTiltRad) * Math.cos(this.spinAngle);
      const tumbleZ = Math.sin(magTiltRad) * Math.sin(this.spinAngle);
      const offsetX = 0.24;
      const offsetY = MAG_OFFSET_RATIO * Math.sin(this.spinAngle + 0.6) * 0.72;
      return { offsetX, offsetY, axisX, axisY, tumbleZ };
    }
    checkSeasonalMilestone() {
      const tel = this.getTelemetry();
      if (!this.progress.seasonsLogged.includes(tel.seasonId)) {
        this.progress.seasonsLogged.push(tel.seasonId);
        this.progress.score += 75;
        this.onScoreChange?.();
        this.onToast?.(`Season Logged: ${tel.seasonName} (+75 Data)`);
        if (tel.seasonId === "south_summer" || this.progress.seasonsLogged.length >= 2) {
          this.triggerConcept("polar_seasons");
        }
        this.checkUnlocks();
      }
    }
    recordFieldTrace(localDx, localDy, planetRadius) {
      const dist = Math.hypot(localDx, localDy);
      const normDist = dist / Math.max(planetRadius, 1);
      if (normDist < 0.8 || normDist > 5.4) return false;
      const angle = Math.atan2(localDy, localDx);
      const tooClose = this.sensors.some((s) => {
        const sx = Math.cos(s.localAngle) * s.localDist;
        const sy = Math.sin(s.localAngle) * s.localDist;
        const dx = Math.cos(angle) * normDist - sx;
        const dy = Math.sin(angle) * normDist - sy;
        return Math.hypot(dx, dy) < 0.72;
      });
      if (tooClose) return false;
      const clampedDist = Math.max(1.35, Math.min(3.6, normDist));
      this.sensors.push({
        id: this.nextId++,
        localAngle: angle,
        localDist: clampedDist,
        phaseOffset: this.spinAngle,
        pulse: 0
      });
      if (this.sensors.length > 10) {
        this.sensors.shift();
      }
      this.tracedArcs.push({
        id: this.nextId++,
        hemisphere: localDy >= 0 ? 1 : -1,
        shellRadius: Math.max(1.7, Math.min(3.8, clampedDist * 1.15)),
        azimuth: angle,
        strength: 1
      });
      if (this.tracedArcs.length > 14) {
        this.tracedArcs.shift();
      }
      this.progress.sensorsDeployed += 1;
      const prevPct = this.progress.magMappedPct;
      this.progress.magMappedPct = Math.min(100, this.progress.magMappedPct + 14);
      this.progress.score += 45;
      this.onScoreChange?.();
      if (prevPct === 0) {
        this.triggerConcept("corkscrew_field");
      } else if (prevPct < 50 && this.progress.magMappedPct >= 50) {
        this.triggerConcept("solar_wind");
      }
      this.checkUnlocks();
      return true;
    }
    setRingScanner(enabled) {
      this.ringScanner = enabled;
      if (enabled && !this.progress.ringScannerUsed) {
        this.progress.ringScannerUsed = true;
        this.progress.score += 60;
        this.onScoreChange?.();
        this.triggerConcept("dark_rings");
      }
    }
    launchProbe(type, startX, startY) {
      if (!this.progress.probesUnlocked[type]) {
        this.onToast?.("Complete mapping & seasonal goals to unlock this probe!");
        return false;
      }
      const alreadyLaunched = this.progress.probesLaunched[type];
      this.progress.probesLaunched[type] = true;
      const orbitRadiusMap = {
        methane: 1.32,
        solar: 2.35,
        mantle: 1.75
      };
      this.probes = this.probes.filter((p) => p.type !== type);
      this.probes.push({
        id: this.nextId++,
        type,
        progress: 0,
        orbitAngle: Math.random() * Math.PI * 2,
        orbitRadius: orbitRadiusMap[type],
        startX,
        startY,
        scanPulse: 0,
        completed: alreadyLaunched
      });
      if (!alreadyLaunched) {
        this.progress.score += 100;
        this.onScoreChange?.();
      }
      this.checkUnlocks();
      return true;
    }
    checkUnlocks() {
      if (!this.progress.probesUnlocked.methane && this.progress.magMappedPct >= 35) {
        this.progress.probesUnlocked.methane = true;
        this.onUnlock?.("methane");
        this.onToast?.("Unlocked: Methane Cloud Probe!");
      }
      if (!this.progress.probesUnlocked.solar && this.progress.magMappedPct >= 60 && this.progress.seasonsLogged.length >= 2) {
        this.progress.probesUnlocked.solar = true;
        this.onUnlock?.("solar");
        this.onToast?.("Unlocked: Solar Wind Analyzer!");
      }
      if (!this.progress.probesUnlocked.mantle && this.progress.probesLaunched.methane && this.progress.probesLaunched.solar) {
        this.progress.probesUnlocked.mantle = true;
        this.onUnlock?.("mantle");
        this.onToast?.("Unlocked: Deep Ice-Mantle Scanner!");
      }
      const allProbesDone = this.progress.probesLaunched.methane && this.progress.probesLaunched.solar && this.progress.probesLaunched.mantle;
      if (allProbesDone && this.progress.magMappedPct >= 80 && this.progress.seasonsLogged.length >= 3 && !this.progress.missionCompleteShown) {
        this.progress.missionCompleteShown = true;
        this.progress.score += 250;
        this.onScoreChange?.();
        this.triggerConcept("mission_complete");
      }
    }
    getCurrentObjectiveText() {
      if (this.progress.magMappedPct < 35) {
        return `Trace Uranus's corkscrew magnetic field (${this.progress.magMappedPct}% / 35%)`;
      }
      if (!this.progress.probesLaunched.methane) {
        return "Select Methane Probe & tap Uranus to launch!";
      }
      if (this.progress.seasonsLogged.length < 2) {
        return "Scrub or jump to Equinox / S. Summer to log 2 seasons";
      }
      if (this.progress.magMappedPct < 60) {
        return `Map more magnetic field lines (${this.progress.magMappedPct}% / 60%)`;
      }
      if (!this.progress.probesLaunched.solar) {
        return "Select Solar Analyzer & tap Uranus to launch!";
      }
      if (!this.progress.probesLaunched.mantle) {
        return "Select Ice Scanner & tap Uranus to scan the interior!";
      }
      if (this.progress.seasonsLogged.length < 3 || this.progress.magMappedPct < 80) {
        return "Observe all 3 seasonal phases & map 80% of the field!";
      }
      return "Master Scientist! Explore freely or check the Field Guide.";
    }
    triggerConcept(id) {
      if (this.progress.conceptsSeen.includes(id)) return;
      this.progress.conceptsSeen.push(id);
      this.onConceptTrigger?.(id);
    }
  };

  // src/data/education.ts
  var TUTORIAL_STEPS = [
    {
      step: 1,
      total: 4,
      kicker: "Mission Briefing 1/4",
      title: "Welcome to Uranus: The Sideways Ice Giant",
      body: "Billions of years ago, a colossal protoplanet slammed into young Uranus and knocked it onto its side! While Earth tilts at 23.5\xB0, Uranus tilts at an extreme 98\xB0\u2014so it rolls around the Sun like a barrel.",
      callout: "Look at the glowing N\u2013S arrow passing through Uranus. That is its sideways spin axis!",
      vocab: [
        {
          term: "Axial Tilt",
          definition: "The angle a planet leans over as it spins, like a tilted spinning top."
        },
        {
          term: "Ice Giant",
          definition: "A giant planet made mostly of dense, slushy water, ammonia, and methane ices."
        }
      ],
      actionLabel: "Next: 84-Year Seasons"
    },
    {
      step: 2,
      total: 4,
      kicker: "Mission Briefing 2/4",
      title: "84-Year Orbit & 42-Year Polar Seasons",
      body: "Uranus takes 84 Earth years to circle the Sun once. Because it stays tipped sideways the whole way around, its North Pole faces the Sun for 42 straight years of daylight, then plunges into 42 years of pitch-black winter!",
      callout: "Use the bottom Time Bar (1x, 5x, 20x, Scrubber, or N. Summer / Equinox / S. Summer buttons) to watch sunlight shift across the poles.",
      vocab: [
        {
          term: "Solstice",
          definition: "The point in orbit when one pole leans directly toward the Sun for continuous daylight."
        },
        {
          term: "Equinox",
          definition: "When the Sun shines directly over the equator, giving the whole planet rapid 17-hour days and nights."
        }
      ],
      actionLabel: "Next: Corkscrew Field"
    },
    {
      step: 3,
      total: 4,
      kicker: "Mission Briefing 3/4",
      title: "Map the Tumbling Corkscrew Magnetosphere",
      body: "Uranus has one of the wildest magnetic fields in the solar system: it is tilted 59\xB0 from the spin axis AND pushed off-center! As Uranus spins, its magnetic field tumbles end-over-end and twists into a giant corkscrew.",
      callout: "Tap or drag around Uranus with the Field Tracer tool to deploy magnetic buoys and trace the corkscrew field lines!",
      vocab: [
        {
          term: "Magnetosphere",
          definition: "An invisible magnetic bubble around a planet that deflects charged particles from the Sun."
        }
      ],
      actionLabel: "Next: Rings & Probes"
    },
    {
      step: 4,
      total: 4,
      kicker: "Mission Briefing 4/4",
      title: "Dark Rings & Real-World Atmospheric Probes",
      body: "Uranus is circled by 13 narrow, charcoal-dark rings that stand vertically because of its sideways tilt. Toggle Ring Scan anytime to illuminate them! Mapping the magnetic field and logging seasons unlocks 3 scientific probes to launch.",
      callout: "Your goal: Map 80%+ of the corkscrew field, observe all 3 seasonal phases, and launch all 3 atmospheric probes!",
      vocab: [
        {
          term: "Atmospheric Probe",
          definition: "A robotic spacecraft that dives into or orbits a planet to measure clouds, wind, and temperature."
        }
      ],
      actionLabel: "Begin Exploration"
    }
  ];
  var CONCEPTS = {
    axial_tilt: {
      id: "axial_tilt",
      kicker: "Planetary Science",
      title: "98\xB0 Sideways Axial Tilt",
      body: "Unlike Earth or Jupiter, Uranus spins almost completely on its side. Scientists believe one or more Earth-sized protoplanets collided with Uranus early in solar system history, knocking its spin axis over to 98 degrees.",
      callout: "Because its tilt is past 90\xB0, Uranus technically spins backward (retrograde) compared to most planets!",
      vocab: [
        {
          term: "Retrograde Spin",
          definition: "Spinning in the opposite direction from most other planets in the solar system."
        }
      ]
    },
    polar_seasons: {
      id: "polar_seasons",
      kicker: "Seasonal Milestone Logged",
      title: "42 Years of Sun, 42 Years of Night",
      body: "At Uranus\u2019s solstices, one pole stares almost straight at the Sun for 42 Earth years while the opposite pole stays in total darkness. Surprisingly, the poles actually receive slightly more total sunlight over an 84-year orbit than the equator does!",
      callout: "Watch the Solar Telemetry panel as you jump between North Summer, Equinox, and South Summer.",
      vocab: [
        {
          term: "Polar Night",
          definition: "A long stretch of darkness when a pole leans away from the Sun and never sees sunrise."
        },
        {
          term: "Solar Illumination",
          definition: "How much direct sunlight hits a region of a planet\u2019s surface or cloud tops."
        }
      ]
    },
    corkscrew_field: {
      id: "corkscrew_field",
      kicker: "Magnetosphere Discovery",
      title: "The Tumbling Corkscrew Magnetosphere",
      body: "Nice trace! Uranus\u2019s magnetic field is tilted 59\xB0 from its spin axis and shifted one-third of the way off-center. As the planet spins every 17.2 hours, the magnetic field wobbles wildly, twisting downstream into a corkscrew spiral.",
      callout: "Switch to Close-Up view to watch the off-center magnetic dipole tumble in real time!",
      vocab: [
        {
          term: "Magnetic Dipole",
          definition: "A magnetic field with a North and South pole, like a giant bar magnet inside a planet."
        },
        {
          term: "Salty Ocean Dynamo",
          definition: "Scientists think Uranus\u2019s weird field is generated in a shallow, electrically conducting icy-water layer rather than its deep core."
        }
      ]
    },
    solar_wind: {
      id: "solar_wind",
      kicker: "Space Weather",
      title: "Solar Wind Deflection & Bow Shock",
      body: "The Sun constantly blows a fast stream of charged particles called the solar wind. When that stream hits Uranus\u2019s tumbling corkscrew magnetosphere, the magnetic field deflects the particles around a curved shield called a bow shock\u2014opening and closing like a cosmic switch every day!",
      callout: "Real-world connection: Space weather scientists study planetary magnetospheres to protect satellites and astronauts from radiation.",
      vocab: [
        {
          term: "Solar Wind",
          definition: "A steady breeze of invisible, electrically charged particles streaming outward from the Sun."
        },
        {
          term: "Bow Shock",
          definition: "The curved front boundary where a planet\u2019s magnetic field slows down and bends the incoming solar wind."
        }
      ]
    },
    dark_rings: {
      id: "dark_rings",
      kicker: "Ring Scanner Active",
      title: "Faint Vertical Dark Rings",
      body: "Uranus has 13 narrow, delicate rings made of boulder-sized chunks of ice coated in dark, carbon-rich dust\u2014making them almost as dark as charcoal! Because they orbit around Uranus\u2019s tilted equator, they stand nearly vertical.",
      callout: "Real-world discovery: Astronomers first discovered Uranus\u2019s rings in 1977 when they watched a distant star blink out as the rings passed in front of it!",
      vocab: [
        {
          term: "Occultation",
          definition: "When a planet or its rings pass in front of a background star, briefly dimming its light."
        }
      ]
    },
    probe_methane: {
      id: "probe_methane",
      kicker: "Probe Deployed: Methane Cloud Probe",
      title: "Why Is Uranus Pale Cyan?",
      body: "Your Methane Cloud Probe dove into the upper atmosphere! Sunlight bounces off icy clouds below a layer of methane gas. Methane absorbs red light and reflects pale blue-cyan light back into space\u2014giving Uranus its serene aquamarine glow.",
      callout: "Real-world workflow: Planetary scientists use spectrometers on probes to identify gases by the exact colors of light they absorb.",
      vocab: [
        {
          term: "Methane (CH\u2084)",
          definition: "A natural gas in Uranus\u2019s atmosphere that soaks up red sunlight, leaving cyan and blue."
        },
        {
          term: "Spectrometer",
          definition: "A scientific instrument that splits light into colors to measure what an atmosphere is made of."
        }
      ]
    },
    probe_solar: {
      id: "probe_solar",
      kicker: "Probe Deployed: Solar Wind Analyzer",
      title: "Measuring the Magnetotail Corkscrew",
      body: "Your Solar Wind Analyzer is now orbiting outside the bow shock! It measures how the 59\xB0-tilted magnetic field twists the solar wind into a spiraling tail millions of kilometers long\u2014creating flickering polar auroras in unexpected places.",
      callout: "Real-world mission: Only one spacecraft\u2014Voyager 2 in 1986\u2014has ever flown past Uranus. NASA has prioritized a future Uranus Orbiter and Probe mission!",
      vocab: [
        {
          term: "Magnetometer",
          definition: "A sensitive compass-like sensor on a spacecraft that measures magnetic field strength and direction."
        }
      ]
    },
    probe_mantle: {
      id: "probe_mantle",
      kicker: "Probe Deployed: Deep Ice-Mantle Scanner",
      title: "Inside the Slushy Ice Giant",
      body: 'Your Deep Ice-Mantle Scanner peered beneath the pale clouds using gravity and radio waves! Unlike gas giants Jupiter and Saturn, most of Uranus\u2019s mass is a hot, dense, high-pressure ocean of water, ammonia, and methane "ices" swirling above a rocky core.',
      callout: "Real-world connection: Radio science tracks tiny shifts in a spacecraft\u2019s signal to map a planet\u2019s hidden interior without drilling.",
      vocab: [
        {
          term: "Superionic Ice",
          definition: "Water compressed so tightly inside ice giants that it stays hot and electrically conductive\u2014helping power the magnetic field!"
        }
      ]
    },
    mission_complete: {
      id: "mission_complete",
      kicker: "Mission Complete",
      title: "Ice-Giant Planetary Scientist!",
      body: "Outstanding work! You tracked Uranus across its extreme 84-year sideways seasons, mapped its tumbling corkscrew magnetosphere, scanned its vertical dark rings, and deployed all three real-world atmospheric probes.",
      callout: "Feel free to keep experimenting in Sandbox Mode\u2014scrub through all 84 years, zoom into Close-Up view, or open the Field Guide anytime!",
      vocab: [
        {
          term: "Key Takeaway",
          definition: "98\xB0 axial tilt = 42-year polar seasons; 59\xB0 off-center magnetic dipole = tumbling corkscrew magnetosphere."
        }
      ]
    }
  };
  var PROBE_SPECS = {
    methane: {
      name: "Methane Cloud Probe",
      shortName: "Methane Probe",
      unlockHint: "Map 35% field",
      conceptId: "probe_methane",
      textureKey: "probe_methane"
    },
    solar: {
      name: "Solar Wind Analyzer",
      shortName: "Solar Analyzer",
      unlockHint: "Map 60% + 2 seasons",
      conceptId: "probe_solar",
      textureKey: "probe_solar"
    },
    mantle: {
      name: "Deep Ice-Mantle Scanner",
      shortName: "Ice Scanner",
      unlockHint: "Launch 2 probes",
      conceptId: "probe_mantle",
      textureKey: "probe_mantle"
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    scene;
    audio;
    screen = "title";
    tutorialStepIndex = -1;
    // -1 = not showing tutorial, 0..3 = active step
    toastTimer = null;
    guideOpen = false;
    isCoarsePointer = false;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    btnStart = document.getElementById("btn-start");
    objectiveText = document.getElementById("objective-text");
    scoreVal = document.getElementById("score-val");
    probesVal = document.getElementById("probes-val");
    btnTeleToggle = document.getElementById("btn-tele-toggle");
    telemetryCard = document.getElementById("telemetry-card");
    btnView = document.getElementById("btn-view");
    btnRings = document.getElementById("btn-rings");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    teleYear = document.getElementById("tele-year");
    seasonBadge = document.getElementById("season-badge");
    northTemp = document.getElementById("north-temp");
    northBar = document.getElementById("north-bar");
    northState = document.getElementById("north-state");
    eqTemp = document.getElementById("eq-temp");
    eqBar = document.getElementById("eq-bar");
    eqState = document.getElementById("eq-state");
    southTemp = document.getElementById("south-temp");
    southBar = document.getElementById("south-bar");
    southState = document.getElementById("south-state");
    magPct = document.getElementById("mag-pct");
    magBar = document.getElementById("mag-bar");
    btnPlay = document.getElementById("btn-play");
    btnSpeed1 = document.getElementById("btn-speed-1");
    btnSpeed5 = document.getElementById("btn-speed-5");
    btnSpeed20 = document.getElementById("btn-speed-20");
    btnJumpNS = document.getElementById("btn-jump-ns");
    btnJumpEq = document.getElementById("btn-jump-eq");
    btnJumpSS = document.getElementById("btn-jump-ss");
    yearScrubber = document.getElementById("year-scrubber");
    toolsHint = document.getElementById("tools-hint");
    toolBtns = {
      tracer: document.getElementById("tool-tracer"),
      methane: document.getElementById("tool-methane"),
      solar: document.getElementById("tool-solar"),
      mantle: document.getElementById("tool-mantle")
    };
    toastBanner = document.getElementById("toast-banner");
    modalWrap = document.getElementById("edu-modal-wrap");
    eduKicker = document.getElementById("edu-kicker");
    eduTitle = document.getElementById("edu-title");
    eduBody = document.getElementById("edu-body");
    eduCallout = document.getElementById("edu-callout");
    eduVocab = document.getElementById("edu-vocab");
    eduActions = document.getElementById("edu-actions");
    btnEduClose = document.getElementById("btn-edu-close");
    onSyncWindowState;
    constructor(sim, scene, audio, onSyncWindowState) {
      this.sim = sim;
      this.scene = scene;
      this.audio = audio;
      this.onSyncWindowState = onSyncWindowState;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.bindEvents();
      this.updateStaticToolCopy();
    }
    updateStaticToolCopy() {
      this.toolsHint.textContent = this.isCoarsePointer ? "Tap/drag near Uranus to trace field" : "Click/drag near Uranus to trace field";
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.startMission());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.startMission();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startMission();
        }
      });
      this.btnTeleToggle.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("click");
        this.telemetryCard.classList.toggle("mobile-collapsed");
        this.btnTeleToggle.classList.toggle("active", !this.telemetryCard.classList.contains("mobile-collapsed"));
      });
      this.btnView.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("click");
        const next = this.scene.viewMode === "orbit" ? "closeup" : "orbit";
        this.scene.setViewMode(next);
        this.refresh();
      });
      this.btnRings.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("scan");
        this.sim.setRingScanner(!this.sim.ringScanner);
        this.refresh();
      });
      this.btnGuide.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("click");
        this.openFieldGuide();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.toggleMute();
        this.refresh();
      });
      this.btnPlay.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("click");
        this.sim.paused = !this.sim.paused;
        this.refresh();
      });
      const setSpeed = (mult) => {
        this.audio.unlock();
        this.audio.playSfx("click");
        this.sim.speedMultiplier = mult;
        this.sim.paused = false;
        this.refresh();
      };
      this.btnSpeed1.addEventListener("click", () => setSpeed(1));
      this.btnSpeed5.addEventListener("click", () => setSpeed(5));
      this.btnSpeed20.addEventListener("click", () => setSpeed(20));
      this.btnJumpNS.addEventListener("click", () => this.jumpToMilestone(0, "North Pole Summer (Year 0)"));
      this.btnJumpEq.addEventListener("click", () => this.jumpToMilestone(21, "Spring Equinox (Year 21)"));
      this.btnJumpSS.addEventListener("click", () => this.jumpToMilestone(42, "South Pole Summer (Year 42)"));
      this.yearScrubber.addEventListener("input", () => {
        this.audio.unlock();
        this.sim.setOrbitalYear(parseFloat(this.yearScrubber.value));
        this.refresh();
      });
      ["tracer", "methane", "solar", "mantle"].forEach((tool) => {
        this.toolBtns[tool].addEventListener("click", () => {
          this.audio.unlock();
          if (tool !== "tracer" && !this.sim.progress.probesUnlocked[tool]) {
            this.audio.playSfx("click", { rate: 0.75 });
            this.showToast(`Locked \u2014 ${PROBE_SPECS[tool].unlockHint}`);
            return;
          }
          this.audio.playSfx("click");
          this.sim.activeTool = tool;
          this.refresh();
        });
      });
      this.btnEduClose.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
    }
    jumpToMilestone(year, label) {
      this.audio.unlock();
      this.audio.playSfx("time");
      this.sim.setOrbitalYear(year);
      this.showToast(label);
      this.refresh();
    }
    startMission() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.audio.unlock();
      this.audio.playSfx("discovery");
      this.audio.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 1200 });
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.scene.setPlaying(true);
      if (!this.sim.progress.tutorialDone) {
        this.showTutorialStep(0);
      }
      this.refresh();
    }
    showTutorialStep(index) {
      if (index < 0 || index >= TUTORIAL_STEPS.length) {
        this.sim.progress.tutorialDone = true;
        this.tutorialStepIndex = -1;
        this.closeModal();
        return;
      }
      this.tutorialStepIndex = index;
      this.guideOpen = false;
      const step = TUTORIAL_STEPS[index];
      this.modalWrap.classList.remove("hidden");
      this.modalWrap.classList.add("tutorial-docked");
      this.eduKicker.textContent = step.kicker;
      this.eduTitle.textContent = step.title;
      this.eduBody.textContent = step.body;
      this.eduCallout.textContent = step.callout;
      this.renderVocab(step.vocab);
      this.eduActions.innerHTML = "";
      if (index > 0) {
        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "mini-btn";
        prevBtn.textContent = "Back";
        prevBtn.addEventListener("click", () => {
          this.audio.playSfx("click");
          this.showTutorialStep(index - 1);
        });
        this.eduActions.appendChild(prevBtn);
      }
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn-primary";
      nextBtn.style.minHeight = "40px";
      nextBtn.style.padding = "8px 18px";
      nextBtn.style.fontSize = "14px";
      nextBtn.textContent = step.actionLabel;
      nextBtn.addEventListener("click", () => {
        this.audio.playSfx("click");
        if (index + 1 < TUTORIAL_STEPS.length) {
          this.showTutorialStep(index + 1);
        } else {
          this.sim.progress.tutorialDone = true;
          this.tutorialStepIndex = -1;
          this.closeModal();
        }
      });
      this.eduActions.appendChild(nextBtn);
      this.onSyncWindowState?.();
    }
    showConceptPopup(id) {
      if (this.screen !== "playing") return;
      const card = CONCEPTS[id];
      if (!card) return;
      this.audio.playSfx("discovery");
      this.guideOpen = false;
      this.tutorialStepIndex = -1;
      this.modalWrap.classList.remove("hidden");
      this.modalWrap.classList.remove("tutorial-docked");
      this.eduKicker.textContent = card.kicker;
      this.eduTitle.textContent = card.title;
      this.eduBody.textContent = card.body;
      this.eduCallout.textContent = card.callout;
      this.renderVocab(card.vocab);
      this.eduActions.innerHTML = "";
      const okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = "btn-primary";
      okBtn.style.minHeight = "40px";
      okBtn.style.padding = "8px 20px";
      okBtn.style.fontSize = "14px";
      okBtn.textContent = id === "mission_complete" ? "Continue Sandbox" : "Got It!";
      okBtn.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
      this.eduActions.appendChild(okBtn);
    }
    openFieldGuide() {
      this.guideOpen = true;
      this.tutorialStepIndex = -1;
      this.modalWrap.classList.remove("hidden");
      this.modalWrap.classList.remove("tutorial-docked");
      this.eduKicker.textContent = "K-12 Planetary Field Guide";
      this.eduTitle.textContent = "Uranus Science Glossary & Replay";
      this.eduBody.textContent = "Review key planetary science concepts in plain language, or replay the introductory mission briefing anytime.";
      this.eduCallout.textContent = "Key Facts: 98\xB0 sideways axial tilt \u2022 84-Earth-year orbit \u2022 42-year polar seasons \u2022 59\xB0 off-center corkscrew magnetosphere \u2022 13 faint vertical dark rings.";
      const allVocab = [
        { term: "Axial Tilt (98\xB0)", definition: "Uranus rolls on its side around the Sun, likely from a giant early impact." },
        { term: "42-Year Polar Seasons", definition: "Each pole gets 42 continuous years of daylight followed by 42 years of pitch-black winter." },
        { term: "Corkscrew Magnetosphere", definition: "Tilted 59\xB0 and off-center, twisting into a spiral as Uranus spins every 17.2 hours." },
        { term: "Solar Wind & Bow Shock", definition: "Charged particles from the Sun deflected around Uranus\u2019s magnetic shield." },
        { term: "Faint Dark Rings", definition: "13 narrow vertical rings coated in charcoal-dark dust, found by starlight occultation." }
      ];
      this.renderVocab(allVocab);
      this.eduActions.innerHTML = "";
      const replayBtn = document.createElement("button");
      replayBtn.type = "button";
      replayBtn.className = "mini-btn";
      replayBtn.textContent = "Replay Tutorial";
      replayBtn.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.showTutorialStep(0);
      });
      this.eduActions.appendChild(replayBtn);
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "btn-primary";
      closeBtn.style.minHeight = "40px";
      closeBtn.style.padding = "8px 20px";
      closeBtn.style.fontSize = "14px";
      closeBtn.textContent = "Back to Lab";
      closeBtn.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
      this.eduActions.appendChild(closeBtn);
    }
    renderVocab(items) {
      this.eduVocab.innerHTML = "";
      for (const v of items) {
        const row = document.createElement("div");
        row.className = "vocab-item";
        row.innerHTML = `<strong>${v.term}:</strong> ${v.definition}`;
        this.eduVocab.appendChild(row);
      }
    }
    closeModal() {
      this.modalWrap.classList.add("hidden");
      this.modalWrap.classList.remove("tutorial-docked");
      this.guideOpen = false;
      this.tutorialStepIndex = -1;
      this.onSyncWindowState?.();
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.add("show");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
        this.toastTimer = null;
      }, 3200);
    }
    refresh() {
      const tel = this.sim.getTelemetry();
      const prog = this.sim.progress;
      this.objectiveText.textContent = this.sim.getCurrentObjectiveText();
      this.scoreVal.textContent = String(prog.score);
      const launchedCount = (prog.probesLaunched.methane ? 1 : 0) + (prog.probesLaunched.solar ? 1 : 0) + (prog.probesLaunched.mantle ? 1 : 0);
      this.probesVal.textContent = `${launchedCount}/3`;
      this.teleYear.textContent = `Year ${tel.orbitalYear.toFixed(1)} / 84`;
      this.seasonBadge.textContent = tel.seasonName;
      this.northTemp.textContent = `${tel.north.tempC}\xB0C`;
      this.northBar.style.width = `${Math.round(tel.north.illumination * 100)}%`;
      this.northState.textContent = tel.north.stateLabel;
      this.eqTemp.textContent = `${tel.equator.tempC}\xB0C`;
      this.eqBar.style.width = `${Math.round(tel.equator.illumination * 100)}%`;
      this.eqState.textContent = tel.equator.stateLabel;
      this.southTemp.textContent = `${tel.south.tempC}\xB0C`;
      this.southBar.style.width = `${Math.round(tel.south.illumination * 100)}%`;
      this.southState.textContent = tel.south.stateLabel;
      this.magPct.textContent = `${prog.magMappedPct}%`;
      this.magBar.style.width = `${prog.magMappedPct}%`;
      if (document.activeElement !== this.yearScrubber) {
        this.yearScrubber.value = tel.orbitalYear.toFixed(1);
      }
      this.btnPlay.textContent = this.sim.paused ? "Play" : "Pause";
      this.btnPlay.classList.toggle("active", !this.sim.paused);
      this.btnSpeed1.classList.toggle("active", this.sim.speedMultiplier === 1);
      this.btnSpeed5.classList.toggle("active", this.sim.speedMultiplier === 5);
      this.btnSpeed20.classList.toggle("active", this.sim.speedMultiplier === 20);
      this.btnView.textContent = this.scene.viewMode === "orbit" ? "Close-Up" : "Orbit View";
      this.btnView.classList.toggle("active", this.scene.viewMode === "closeup");
      this.btnRings.classList.toggle("gold-active", this.sim.ringScanner);
      this.btnRings.textContent = this.sim.ringScanner ? "Rings: ON" : "Ring Scan";
      this.btnMute.textContent = this.audio.isMuted() ? "Audio Off" : "Audio On";
      this.btnMute.classList.toggle("active", !this.audio.isMuted());
      ["tracer", "methane", "solar", "mantle"].forEach((tool) => {
        const btn = this.toolBtns[tool];
        const sub = btn.querySelector(".tool-sub");
        btn.classList.toggle("active", this.sim.activeTool === tool);
        if (tool === "tracer") {
          btn.classList.remove("locked");
          sub.textContent = `${this.sim.sensors.length} buoys`;
        } else {
          const pt = tool;
          const unlocked = prog.probesUnlocked[pt];
          const launched = prog.probesLaunched[pt];
          btn.classList.toggle("locked", !unlocked);
          sub.textContent = launched ? "Orbiting" : unlocked ? "Launch!" : PROBE_SPECS[pt].unlockHint;
        }
      });
      if (this.sim.activeTool === "tracer") {
        this.updateStaticToolCopy();
      } else {
        const spec = PROBE_SPECS[this.sim.activeTool];
        this.toolsHint.textContent = `Tap/click space to launch ${spec.shortName}`;
      }
      void this.guideOpen;
      this.onSyncWindowState?.();
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.65,
      muteStorageKey: "uranus_tilted_seasons_muted"
    });
    void audio.load({
      bgm: "assets/audio/bgm_space.mp3",
      click: "assets/audio/sfx_click.wav",
      time: "assets/audio/sfx_time.wav",
      sensor: "assets/audio/sfx_sensor.wav",
      trace: "assets/audio/sfx_trace.wav",
      launch: "assets/audio/sfx_launch.wav",
      discovery: "assets/audio/sfx_discovery.wav",
      scan: "assets/audio/sfx_scan.wav"
    });
    let hud = null;
    const sim = new UranusSimulation({
      onConceptTrigger: (id) => {
        hud?.showConceptPopup(id);
      },
      onToast: (msg) => {
        hud?.showToast(msg);
      },
      onUnlock: () => {
        audio.playSfx("discovery");
        hud?.refresh();
      },
      onScoreChange: () => {
        hud?.refresh();
      }
    });
    const scene = new OrbitalScene();
    const buildSnapshot = () => {
      const tel = sim.getTelemetry();
      const prog = sim.progress;
      const probesLaunchedCount = (prog.probesLaunched.methane ? 1 : 0) + (prog.probesLaunched.solar ? 1 : 0) + (prog.probesLaunched.mantle ? 1 : 0);
      return {
        screen: hud ? hud.screen : "title",
        score: prog.score,
        lives: 3,
        player: {
          activeTool: sim.activeTool,
          viewMode: scene.viewMode,
          ringScanner: sim.ringScanner,
          orbitalYear: Number(tel.orbitalYear.toFixed(2)),
          magMappedPct: prog.magMappedPct,
          probesLaunchedCount,
          seasonsLoggedCount: prog.seasonsLogged.length
        },
        paused: sim.paused,
        speedMultiplier: sim.speedMultiplier,
        seasonId: tel.seasonId,
        tutorialStep: hud ? hud.tutorialStepIndex : -1
      };
    };
    const syncWindowState = () => {
      if (window.game) {
        window.game.state = buildSnapshot();
      }
    };
    hud = new HudController(sim, scene, audio, syncWindowState);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#07111e",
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
    game.scene.start("OrbitalScene", {
      sim,
      audio,
      onSceneReady: () => {
        hud?.refresh();
      },
      onStateChanged: () => {
        hud?.refresh();
      }
    });
    window.setInterval(() => {
      if (hud && hud.screen === "playing") {
        hud.refresh();
      }
    }, 140);
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    const handle = {
      state: buildSnapshot(),
      sim: (seconds) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        hud?.refresh();
      },
      pause: () => {
        sim.paused = true;
        hud?.refresh();
      },
      resume: () => {
        sim.paused = false;
        hud?.refresh();
      },
      startMission: () => {
        hud?.startMission();
      },
      jumpToYear: (year) => {
        sim.setOrbitalYear(year);
        hud?.refresh();
      },
      setViewMode: (mode) => {
        scene.setViewMode(mode);
        hud?.refresh();
      },
      toggleRings: () => {
        sim.setRingScanner(!sim.ringScanner);
        hud?.refresh();
      },
      deploySensorAt: (offsetX, offsetY) => {
        scene.deploySensorOffset(offsetX, offsetY);
        hud?.refresh();
      },
      launchProbe: (type) => {
        const ok = scene.launchProbeFromCenter(type);
        hud?.refresh();
        return ok;
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTJNTEJqdS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL09yYml0YWxTY2VuZS50cyIsICIuLi9zcmMvc2ltL1VyYW51c1BoeXNpY3MudHMiLCAiLi4vc3JjL2RhdGEvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBPcmJpdGFsU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PcmJpdGFsU2NlbmUnO1xuaW1wb3J0IHsgVXJhbnVzU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltL1VyYW51c1BoeXNpY3MnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5pbXBvcnQgeyBHYW1lSGFuZGxlLCBHYW1lU3RhdGVTbmFwc2hvdCwgUHJvYmVUeXBlLCBWaWV3TW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIE9GTCBmb250cyBzbyBjYW52YXMgdGV4dCB1c2VzIENoYWtyYVBldGNoIGNsZWFubHlcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICBtdXRlU3RvcmFnZUtleTogJ3VyYW51c190aWx0ZWRfc2Vhc29uc19tdXRlZCdcbiAgfSk7XG5cbiAgLy8gUHJlbG9hZCBhdWRpbyBhc3NldHMgYXN5bmNocm9ub3VzbHlcbiAgdm9pZCBhdWRpby5sb2FkKHtcbiAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3NwYWNlLm1wMycsXG4gICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgdGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfdGltZS53YXYnLFxuICAgIHNlbnNvcjogJ2Fzc2V0cy9hdWRpby9zZnhfc2Vuc29yLndhdicsXG4gICAgdHJhY2U6ICdhc3NldHMvYXVkaW8vc2Z4X3RyYWNlLndhdicsXG4gICAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9sYXVuY2gud2F2JyxcbiAgICBkaXNjb3Zlcnk6ICdhc3NldHMvYXVkaW8vc2Z4X2Rpc2NvdmVyeS53YXYnLFxuICAgIHNjYW46ICdhc3NldHMvYXVkaW8vc2Z4X3NjYW4ud2F2J1xuICB9KTtcblxuICBsZXQgaHVkOiBIdWRDb250cm9sbGVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3Qgc2ltID0gbmV3IFVyYW51c1NpbXVsYXRpb24oe1xuICAgIG9uQ29uY2VwdFRyaWdnZXI6IChpZCkgPT4ge1xuICAgICAgaHVkPy5zaG93Q29uY2VwdFBvcHVwKGlkKTtcbiAgICB9LFxuICAgIG9uVG9hc3Q6IChtc2cpID0+IHtcbiAgICAgIGh1ZD8uc2hvd1RvYXN0KG1zZyk7XG4gICAgfSxcbiAgICBvblVubG9jazogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNmeCgnZGlzY292ZXJ5Jyk7XG4gICAgICBodWQ/LnJlZnJlc2goKTtcbiAgICB9LFxuICAgIG9uU2NvcmVDaGFuZ2U6ICgpID0+IHtcbiAgICAgIGh1ZD8ucmVmcmVzaCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgT3JiaXRhbFNjZW5lKCk7XG5cbiAgY29uc3QgYnVpbGRTbmFwc2hvdCA9ICgpOiBHYW1lU3RhdGVTbmFwc2hvdCA9PiB7XG4gICAgY29uc3QgdGVsID0gc2ltLmdldFRlbGVtZXRyeSgpO1xuICAgIGNvbnN0IHByb2cgPSBzaW0ucHJvZ3Jlc3M7XG4gICAgY29uc3QgcHJvYmVzTGF1bmNoZWRDb3VudCA9XG4gICAgICAocHJvZy5wcm9iZXNMYXVuY2hlZC5tZXRoYW5lID8gMSA6IDApICtcbiAgICAgIChwcm9nLnByb2Jlc0xhdW5jaGVkLnNvbGFyID8gMSA6IDApICtcbiAgICAgIChwcm9nLnByb2Jlc0xhdW5jaGVkLm1hbnRsZSA/IDEgOiAwKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IGh1ZCA/IGh1ZC5zY3JlZW4gOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IHByb2cuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBhY3RpdmVUb29sOiBzaW0uYWN0aXZlVG9vbCxcbiAgICAgICAgdmlld01vZGU6IHNjZW5lLnZpZXdNb2RlLFxuICAgICAgICByaW5nU2Nhbm5lcjogc2ltLnJpbmdTY2FubmVyLFxuICAgICAgICBvcmJpdGFsWWVhcjogTnVtYmVyKHRlbC5vcmJpdGFsWWVhci50b0ZpeGVkKDIpKSxcbiAgICAgICAgbWFnTWFwcGVkUGN0OiBwcm9nLm1hZ01hcHBlZFBjdCxcbiAgICAgICAgcHJvYmVzTGF1bmNoZWRDb3VudCxcbiAgICAgICAgc2Vhc29uc0xvZ2dlZENvdW50OiBwcm9nLnNlYXNvbnNMb2dnZWQubGVuZ3RoXG4gICAgICB9LFxuICAgICAgcGF1c2VkOiBzaW0ucGF1c2VkLFxuICAgICAgc3BlZWRNdWx0aXBsaWVyOiBzaW0uc3BlZWRNdWx0aXBsaWVyLFxuICAgICAgc2Vhc29uSWQ6IHRlbC5zZWFzb25JZCxcbiAgICAgIHR1dG9yaWFsU3RlcDogaHVkID8gaHVkLnR1dG9yaWFsU3RlcEluZGV4IDogLTFcbiAgICB9O1xuICB9O1xuXG4gIGNvbnN0IHN5bmNXaW5kb3dTdGF0ZSA9ICgpOiB2b2lkID0+IHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gYnVpbGRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfTtcblxuICBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIHNjZW5lLCBhdWRpbywgc3luY1dpbmRvd1N0YXRlKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzExMWUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUlxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUidcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdXG4gIH0pO1xuXG4gIC8vIFN0YXJ0IHNjZW5lIHdpdGggY2FsbGJhY2tzIG9uY2UgUGhhc2VyIGJvb3RzXG4gIGdhbWUuc2NlbmUuc3RhcnQoJ09yYml0YWxTY2VuZScsIHtcbiAgICBzaW0sXG4gICAgYXVkaW8sXG4gICAgb25TY2VuZVJlYWR5OiAoKSA9PiB7XG4gICAgICBodWQ/LnJlZnJlc2goKTtcbiAgICB9LFxuICAgIG9uU3RhdGVDaGFuZ2VkOiAoKSA9PiB7XG4gICAgICBodWQ/LnJlZnJlc2goKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFBlcmlvZGljIGxpZ2h0d2VpZ2h0IEhVRCBzeW5jIHdoaWxlIG9yYml0YWwgeWVhciBhZHZhbmNlc1xuICB3aW5kb3cuc2V0SW50ZXJ2YWwoKCkgPT4ge1xuICAgIGlmIChodWQgJiYgaHVkLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBodWQucmVmcmVzaCgpO1xuICAgIH1cbiAgfSwgMTQwKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgc3RhdGU6IGJ1aWxkU25hcHNob3QoKSxcbiAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgICBodWQ/LnJlZnJlc2goKTtcbiAgICB9LFxuICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICAgIGh1ZD8ucmVmcmVzaCgpO1xuICAgIH0sXG4gICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICBodWQ/LnJlZnJlc2goKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbjogKCkgPT4ge1xuICAgICAgaHVkPy5zdGFydE1pc3Npb24oKTtcbiAgICB9LFxuICAgIGp1bXBUb1llYXI6ICh5ZWFyOiBudW1iZXIpID0+IHtcbiAgICAgIHNpbS5zZXRPcmJpdGFsWWVhcih5ZWFyKTtcbiAgICAgIGh1ZD8ucmVmcmVzaCgpO1xuICAgIH0sXG4gICAgc2V0Vmlld01vZGU6IChtb2RlOiBWaWV3TW9kZSkgPT4ge1xuICAgICAgc2NlbmUuc2V0Vmlld01vZGUobW9kZSk7XG4gICAgICBodWQ/LnJlZnJlc2goKTtcbiAgICB9LFxuICAgIHRvZ2dsZVJpbmdzOiAoKSA9PiB7XG4gICAgICBzaW0uc2V0UmluZ1NjYW5uZXIoIXNpbS5yaW5nU2Nhbm5lcik7XG4gICAgICBodWQ/LnJlZnJlc2goKTtcbiAgICB9LFxuICAgIGRlcGxveVNlbnNvckF0OiAob2Zmc2V0WDogbnVtYmVyLCBvZmZzZXRZOiBudW1iZXIpID0+IHtcbiAgICAgIHNjZW5lLmRlcGxveVNlbnNvck9mZnNldChvZmZzZXRYLCBvZmZzZXRZKTtcbiAgICAgIGh1ZD8ucmVmcmVzaCgpO1xuICAgIH0sXG4gICAgbGF1bmNoUHJvYmU6ICh0eXBlOiBQcm9iZVR5cGUpID0+IHtcbiAgICAgIGNvbnN0IG9rID0gc2NlbmUubGF1bmNoUHJvYmVGcm9tQ2VudGVyKHR5cGUpO1xuICAgICAgaHVkPy5yZWZyZXNoKCk7XG4gICAgICByZXR1cm4gb2s7XG4gICAgfVxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IFVyYW51c1NpbXVsYXRpb24gfSBmcm9tICcuLi9zaW0vVXJhbnVzUGh5c2ljcyc7XG5pbXBvcnQgeyBQcm9iZVR5cGUsIFZpZXdNb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE9yYml0YWxTY2VuZUNhbGxiYWNrcyB7XG4gIHNpbTogVXJhbnVzU2ltdWxhdGlvbjtcbiAgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgb25TY2VuZVJlYWR5OiAoKSA9PiB2b2lkO1xuICBvblN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE9yYml0YWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogVXJhbnVzU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBvblNjZW5lUmVhZHk/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU3RhdGVDaGFuZ2VkPzogKCkgPT4gdm9pZDtcblxuICBwdWJsaWMgdmlld01vZGU6IFZpZXdNb2RlID0gJ29yYml0JztcbiAgcHJpdmF0ZSB2aWV3QmxlbmQgPSAwOyAvLyAwID0gb3JiaXQsIDEgPSBjbG9zZXVwXG4gIHByaXZhdGUgaXNQbGF5aW5nID0gZmFsc2U7XG5cbiAgLy8gTGF5b3V0IGNvb3JkaW5hdGVzXG4gIHByaXZhdGUgY2VudGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIG9yYml0UmFkaXVzWCA9IDI0MDtcbiAgcHJpdmF0ZSBvcmJpdFJhZGl1c1kgPSAxODA7XG4gIHByaXZhdGUgdXJhbnVzU2NyZWVuWCA9IDg4MDtcbiAgcHJpdmF0ZSB1cmFudXNTY3JlZW5ZID0gMzYwO1xuICBwcml2YXRlIHVyYW51c1Zpc3VhbFJhZGl1cyA9IDM4O1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3VuU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHVyYW51c1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiYWNrZHJvcEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtYWduZXRCYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJpbmdCYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsYW5ldE92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmluZ0Zyb250R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1hZ25ldEZyb250R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyYWNlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGxhYmVsTm9ydGghOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbFNvdXRoITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxUaWx0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxTdW4hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtaWxlc3RvbmVMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICBwcml2YXRlIHNlbnNvclNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIHByb2JlU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG5cbiAgLy8gUG9pbnRlciBkcmFnIHRyYWNpbmdcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nVHJhY2UgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0cmFjZVRyYWlsOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBsaWZlOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBsYXN0VHJhY2VEaXN0Q2hlY2sgPSAwO1xuXG4gIC8vIEJvdW5kIHJlc2l6ZSBoYW5kbGVyIGZvciBjbGVhbiB0ZWFyZG93blxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUga2V5U3BhY2U/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVY/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVI/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleU0/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ09yYml0YWxTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogT3JiaXRhbFNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgaWYgKGRhdGEpIHtcbiAgICAgIHRoaXMuc2ltID0gZGF0YS5zaW07XG4gICAgICB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICAgIHRoaXMub25TY2VuZVJlYWR5ID0gZGF0YS5vblNjZW5lUmVhZHk7XG4gICAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkID0gZGF0YS5vblN0YXRlQ2hhbmdlZDtcbiAgICB9XG4gICAgdGhpcy5pc0RyYWdnaW5nVHJhY2UgPSBmYWxzZTtcbiAgICB0aGlzLnRyYWNlVHJhaWwgPSBbXTtcbiAgICB0aGlzLnNlbnNvclNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnByb2JlU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMubWlsZXN0b25lTGFiZWxzID0gW107XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlZXBfc3BhY2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2RlZXBfc3BhY2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdW4nLCAnYXNzZXRzL3Nwcml0ZXMvc3VuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndXJhbnVzJywgJ2Fzc2V0cy9zcHJpdGVzL3VyYW51cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb2JlX21ldGhhbmUnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvYmVfbWV0aGFuZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb2JlX3NvbGFyJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb2JlX3NvbGFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvYmVfbWFudGxlJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb2JlX21hbnRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hZ19zZW5zb3InLCAnYXNzZXRzL3Nwcml0ZXMvbWFnX3NlbnNvci5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RlZXBfc3BhY2UnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmFja2Ryb3BHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgdGhpcy5zdW5TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3VuJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmxhYmVsU3VuID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgICBzdHJva2U6ICcjMDQxMDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICBjb25zdCBtaWxlc3RvbmVUZXh0cyA9IFsnTi4gU1VNTUVSIChZciAwKScsICdFUVVJTk9YIChZciAyMSknLCAnUy4gU1VNTUVSIChZciA0MiknLCAnRVFVSU5PWCAoWXIgNjMpJ107XG4gICAgdGhpcy5taWxlc3RvbmVMYWJlbHMgPSBtaWxlc3RvbmVUZXh0cy5tYXAoKHR4dCkgPT5cbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHR4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNDEwMWQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogM1xuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoNSlcbiAgICApO1xuXG4gICAgdGhpcy5tYWduZXRCYWNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnJpbmdCYWNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIFVyYW51cyBzcHJpdGUgcm90YXRlZCA5MFx1MDBCMCBzbyBpdHMgaG9yaXpvbnRhbCBjbG91ZCBiYW5kcyBydW4gdmVydGljYWxseSAocGVycGVuZGljdWxhciB0byB0aGUgaG9yaXpvbnRhbCBzaWRld2F5cyBzcGluIGF4aXMhKVxuICAgIHRoaXMudXJhbnVzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3VyYW51cycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMudXJhbnVzU3ByaXRlLnNldFJvdGF0aW9uKE1hdGguUEkgLyAyKTtcblxuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMucmluZ0Zyb250R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5tYWduZXRGcm9udEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMudHJhY2VyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLmxhYmVsTm9ydGggPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBzdHJva2U6ICcjMDQxMDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0XG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNCk7XG5cbiAgICB0aGlzLmxhYmVsU291dGggPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1MnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNhNWYzZmMnLFxuICAgICAgICBzdHJva2U6ICcjMDQxMDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0XG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNCk7XG5cbiAgICB0aGlzLmxhYmVsVGlsdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnOThcdTAwQjAgVElMVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzk5ZjZlNCcsXG4gICAgICAgIHN0cm9rZTogJyMwNDEwMWQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDNcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI0KTtcblxuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuICAgIHRoaXMudXBkYXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy51cGRhdGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5zZW5zb3JTcHJpdGVzLmZvckVhY2goKHMpID0+IHMuZGVzdHJveSgpKTtcbiAgICAgIHRoaXMuc2Vuc29yU3ByaXRlcy5jbGVhcigpO1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZXMuZm9yRWFjaCgocCkgPT4gcC5kZXN0cm95KCkpO1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZXMuY2xlYXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMub25TY2VuZVJlYWR5Py4oKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzUGxheWluZykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcblxuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLnVyYW51c1NjcmVlblg7XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMudXJhbnVzU2NyZWVuWTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICAgIGlmICh0aGlzLnNpbS5hY3RpdmVUb29sID09PSAndHJhY2VyJykge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdUcmFjZSA9IHRydWU7XG4gICAgICAgIHRoaXMubGFzdFRyYWNlRGlzdENoZWNrID0gMDtcbiAgICAgICAgdGhpcy50cmFjZVRyYWlsLnB1c2goeyB4OiBwb2ludGVyLngsIHk6IHBvaW50ZXIueSwgbGlmZTogMSB9KTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnJlY29yZEZpZWxkVHJhY2UoZHgsIGR5LCB0aGlzLnVyYW51c1Zpc3VhbFJhZGl1cykpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NlbnNvcicsIHsgcmF0ZTogMC45NSArIE1hdGgucmFuZG9tKCkgKiAwLjE1IH0pO1xuICAgICAgICAgIHRoaXMub25TdGF0ZUNoYW5nZWQ/LigpO1xuICAgICAgICB9IGVsc2UgaWYgKGRpc3QgPiB0aGlzLnVyYW51c1Zpc3VhbFJhZGl1cyAqIDUuMiAmJiB0aGlzLnZpZXdNb2RlID09PSAnb3JiaXQnKSB7XG4gICAgICAgICAgLy8gQ2xpY2tpbmcgbmVhciBVcmFudXMncyBvcmJpdCBqdW1wcyBVcmFudXMgZ2VudGx5IHRvd2FyZCB0aGF0IGFuZ2xlIVxuICAgICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoXG4gICAgICAgICAgICAocG9pbnRlci55IC0gdGhpcy5jZW50ZXJZKSAvIE1hdGgubWF4KHRoaXMub3JiaXRSYWRpdXNZLCAxKSxcbiAgICAgICAgICAgIChwb2ludGVyLnggLSB0aGlzLmNlbnRlclgpIC8gTWF0aC5tYXgodGhpcy5vcmJpdFJhZGl1c1gsIDEpXG4gICAgICAgICAgKTtcbiAgICAgICAgICBjb25zdCBub3JtQW5nID0gKGFuZyArIE1hdGguUEkgKiAyKSAlIChNYXRoLlBJICogMik7XG4gICAgICAgICAgY29uc3QgeWVhciA9IChub3JtQW5nIC8gKE1hdGguUEkgKiAyKSkgKiA4NDtcbiAgICAgICAgICBjb25zdCBvcmJEaXN0ID0gTWF0aC5oeXBvdChcbiAgICAgICAgICAgIChwb2ludGVyLnggLSB0aGlzLmNlbnRlclgpIC8gTWF0aC5tYXgodGhpcy5vcmJpdFJhZGl1c1gsIDEpLFxuICAgICAgICAgICAgKHBvaW50ZXIueSAtIHRoaXMuY2VudGVyWSkgLyBNYXRoLm1heCh0aGlzLm9yYml0UmFkaXVzWSwgMSlcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmIChNYXRoLmFicyhvcmJEaXN0IC0gMSkgPCAwLjI0KSB7XG4gICAgICAgICAgICB0aGlzLnNpbS5zZXRPcmJpdGFsWWVhcih5ZWFyKTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndGltZScpO1xuICAgICAgICAgICAgdGhpcy5vblN0YXRlQ2hhbmdlZD8uKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBMYXVuY2ggc2VsZWN0ZWQgYXRtb3NwaGVyaWMgcHJvYmUgdG93YXJkIFVyYW51c1xuICAgICAgICBjb25zdCBwcm9iZVR5cGUgPSB0aGlzLnNpbS5hY3RpdmVUb29sIGFzIFByb2JlVHlwZTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLmxhdW5jaFByb2JlKHByb2JlVHlwZSwgcG9pbnRlci54LCBwb2ludGVyLnkpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsYXVuY2gnKTtcbiAgICAgICAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkPy4oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1BsYXlpbmcgfHwgIXRoaXMuaXNEcmFnZ2luZ1RyYWNlIHx8ICFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2ltLmFjdGl2ZVRvb2wgIT09ICd0cmFjZXInKSByZXR1cm47XG5cbiAgICAgIHRoaXMudHJhY2VUcmFpbC5wdXNoKHsgeDogcG9pbnRlci54LCB5OiBwb2ludGVyLnksIGxpZmU6IDEgfSk7XG4gICAgICBpZiAodGhpcy50cmFjZVRyYWlsLmxlbmd0aCA+IDQ4KSB7XG4gICAgICAgIHRoaXMudHJhY2VUcmFpbC5zaGlmdCgpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmxhc3RUcmFjZURpc3RDaGVjayArPSBNYXRoLmh5cG90KHBvaW50ZXIueCAtIHBvaW50ZXIucHJldlBvc2l0aW9uLngsIHBvaW50ZXIueSAtIHBvaW50ZXIucHJldlBvc2l0aW9uLnkpO1xuICAgICAgaWYgKHRoaXMubGFzdFRyYWNlRGlzdENoZWNrID49IDI2KSB7XG4gICAgICAgIHRoaXMubGFzdFRyYWNlRGlzdENoZWNrID0gMDtcbiAgICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLnVyYW51c1NjcmVlblg7XG4gICAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy51cmFudXNTY3JlZW5ZO1xuICAgICAgICBpZiAodGhpcy5zaW0ucmVjb3JkRmllbGRUcmFjZShkeCwgZHksIHRoaXMudXJhbnVzVmlzdWFsUmFkaXVzKSkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndHJhY2UnLCB7IHJhdGU6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjI1IH0pO1xuICAgICAgICAgIHRoaXMub25TdGF0ZUNoYW5nZWQ/LigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdUcmFjZSA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMua2V5U3BhY2UgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgICAgdGhpcy5rZXlWID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlYpO1xuICAgICAgdGhpcy5rZXlSID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlIpO1xuICAgICAgdGhpcy5rZXlNID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk0pO1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBsYXlpbmcocGxheWluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNQbGF5aW5nID0gcGxheWluZztcbiAgfVxuXG4gIHB1YmxpYyBzZXRWaWV3TW9kZShtb2RlOiBWaWV3TW9kZSk6IHZvaWQge1xuICAgIHRoaXMudmlld01vZGUgPSBtb2RlO1xuICAgIHRoaXMub25TdGF0ZUNoYW5nZWQ/LigpO1xuICB9XG5cbiAgcHVibGljIGRlcGxveVNlbnNvck9mZnNldChvZmZzZXRYOiBudW1iZXIsIG9mZnNldFk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5yZWNvcmRGaWVsZFRyYWNlKG9mZnNldFgsIG9mZnNldFksIHRoaXMudXJhbnVzVmlzdWFsUmFkaXVzKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZW5zb3InKTtcbiAgICAgIHRoaXMub25TdGF0ZUNoYW5nZWQ/LigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hQcm9iZUZyb21DZW50ZXIodHlwZTogUHJvYmVUeXBlKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5sYXVuY2hQcm9iZSh0eXBlLCB0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSk7XG4gICAgaWYgKG9rKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xhdW5jaCcpO1xuICAgICAgdGhpcy5vblN0YXRlQ2hhbmdlZD8uKCk7XG4gICAgfVxuICAgIHJldHVybiBvaztcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UpIHJldHVybjtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIHRoaXMuYmdJbWFnZS53aWR0aCwgaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBPZmZzZXQgb3JiaXRhbCBjZW50ZXIgc2xpZ2h0bHkgcmlnaHQgb24gd2lkZSBkZXNrdG9wIHRvIGJhbGFuY2UgbGVmdCB0ZWxlbWV0cnkgY2FyZFxuICAgIGNvbnN0IGlzV2lkZURlc2t0b3AgPSB3aWR0aCA+PSA5MDAgJiYgaGVpZ2h0ID49IDUyMDtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3aWR0aCA8IDcyMCB8fCBoZWlnaHQgPCA1MDA7XG4gICAgdGhpcy5jZW50ZXJYID0gaXNXaWRlRGVza3RvcCA/IHdpZHRoICogMC41NiA6IHdpZHRoICogMC41O1xuICAgIHRoaXMuY2VudGVyWSA9IGlzQ29tcGFjdCA/IGhlaWdodCAqIDAuNDMgOiBoZWlnaHQgKiAwLjQ3O1xuXG4gICAgY29uc3QgYXZhaWxXID0gaXNXaWRlRGVza3RvcCA/IHdpZHRoICogMC42NiA6IHdpZHRoICogMC44NDtcbiAgICBjb25zdCBhdmFpbEggPSBpc0NvbXBhY3QgPyBoZWlnaHQgKiAwLjQ0IDogaGVpZ2h0ICogMC41NDtcbiAgICB0aGlzLm9yYml0UmFkaXVzWCA9IE1hdGgubWF4KDk1LCBNYXRoLm1pbihhdmFpbFcgKiAwLjQ0LCAzMTApKTtcbiAgICB0aGlzLm9yYml0UmFkaXVzWSA9IE1hdGgubWF4KDcyLCBNYXRoLm1pbihhdmFpbEggKiAwLjQ0LCAyMTApKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltLnN0ZXAoZHRTZWNvbmRzLCB0cnVlKTtcbiAgICB0aGlzLnJlbmRlclNpbXVsYXRpb24oZHRTZWNvbmRzKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcblxuICAgIGlmICh0aGlzLmlzUGxheWluZykge1xuICAgICAgdGhpcy5oYW5kbGVLZXlib2FyZEFuZEdhbWVwYWQoZHQpO1xuICAgIH1cblxuICAgIHRoaXMuc2ltLnN0ZXAoZHQsIHRoaXMuaXNQbGF5aW5nKTtcbiAgICB0aGlzLnJlbmRlclNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlib2FyZEFuZEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmtleVNwYWNlICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVNwYWNlKSkge1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gIXRoaXMuc2ltLnBhdXNlZDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub25TdGF0ZUNoYW5nZWQ/LigpO1xuICAgIH1cbiAgICBpZiAodGhpcy5rZXlWICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVYpKSB7XG4gICAgICB0aGlzLnZpZXdNb2RlID0gdGhpcy52aWV3TW9kZSA9PT0gJ29yYml0JyA/ICdjbG9zZXVwJyA6ICdvcmJpdCc7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkPy4oKTtcbiAgICB9XG4gICAgaWYgKHRoaXMua2V5UiAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlSKSkge1xuICAgICAgdGhpcy5zaW0uc2V0UmluZ1NjYW5uZXIoIXRoaXMuc2ltLnJpbmdTY2FubmVyKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2NhbicpO1xuICAgICAgdGhpcy5vblN0YXRlQ2hhbmdlZD8uKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmtleU0gJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5TSkpIHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5vblN0YXRlQ2hhbmdlZD8uKCk7XG4gICAgfVxuXG4gICAgLy8gTGVmdC9SaWdodCBhcnJvd3Mgc2NydWIgb3JiaXRhbCB5ZWFyIHNtb290aGx5XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQ/LmlzRG93bikge1xuICAgICAgdGhpcy5zaW0uc2V0T3JiaXRhbFllYXIodGhpcy5zaW0ub3JiaXRhbFllYXIgKyBkdCAqIDEyKTtcbiAgICAgIHRoaXMub25TdGF0ZUNoYW5nZWQ/LigpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0Py5pc0Rvd24pIHtcbiAgICAgIHRoaXMuc2ltLnNldE9yYml0YWxZZWFyKHRoaXMuc2ltLm9yYml0YWxZZWFyIC0gZHQgKiAxMik7XG4gICAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkPy4oKTtcbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgYXhpc1ggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgaWYgKE1hdGguYWJzKGF4aXNYKSA+IDAuMjUpIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0T3JiaXRhbFllYXIodGhpcy5zaW0ub3JiaXRhbFllYXIgKyBheGlzWCAqIGR0ICogMTQpO1xuICAgICAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkPy4oKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRlbCA9IHRoaXMuc2ltLmdldFRlbGVtZXRyeSgpO1xuICAgIGNvbnN0IHRhcmdldEJsZW5kID0gdGhpcy52aWV3TW9kZSA9PT0gJ2Nsb3NldXAnID8gMSA6IDA7XG4gICAgdGhpcy52aWV3QmxlbmQgKz0gKHRhcmdldEJsZW5kIC0gdGhpcy52aWV3QmxlbmQpICogTWF0aC5taW4oMSwgZHQgKiA2LjUpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gT3JiaXRhbCBjb29yZGluYXRlcyBvZiBVcmFudXNcbiAgICBjb25zdCBvcmJYID0gdGhpcy5jZW50ZXJYICsgTWF0aC5jb3ModGVsLm9yYml0YWxBbmdsZSkgKiB0aGlzLm9yYml0UmFkaXVzWDtcbiAgICBjb25zdCBvcmJZID0gdGhpcy5jZW50ZXJZICsgTWF0aC5zaW4odGVsLm9yYml0YWxBbmdsZSkgKiB0aGlzLm9yYml0UmFkaXVzWTtcblxuICAgIC8vIEJsZW5kIGJldHdlZW4gT3JiaXQgVmlldyBhbmQgQ2xvc2UtVXAgVmlld1xuICAgIGNvbnN0IGNsb3NlWCA9IHRoaXMuY2VudGVyWDtcbiAgICBjb25zdCBjbG9zZVkgPSB0aGlzLmNlbnRlclk7XG4gICAgdGhpcy51cmFudXNTY3JlZW5YID0gUGhhc2VyLk1hdGguTGluZWFyKG9yYlgsIGNsb3NlWCwgdGhpcy52aWV3QmxlbmQpO1xuICAgIHRoaXMudXJhbnVzU2NyZWVuWSA9IFBoYXNlci5NYXRoLkxpbmVhcihvcmJZLCBjbG9zZVksIHRoaXMudmlld0JsZW5kKTtcblxuICAgIGNvbnN0IGJhc2VPcmJpdFJhZGl1cyA9IE1hdGgubWF4KDI2LCBNYXRoLm1pbig0MiwgTWF0aC5taW4odywgaCkgKiAwLjA1NikpO1xuICAgIGNvbnN0IGNsb3NlUmFkaXVzID0gTWF0aC5tYXgoNjYsIE1hdGgubWluKDEwNiwgTWF0aC5taW4odywgaCkgKiAwLjE0NSkpO1xuICAgIHRoaXMudXJhbnVzVmlzdWFsUmFkaXVzID0gUGhhc2VyLk1hdGguTGluZWFyKGJhc2VPcmJpdFJhZGl1cywgY2xvc2VSYWRpdXMsIHRoaXMudmlld0JsZW5kKTtcblxuICAgIC8vIERpcmVjdGlvbiB2ZWN0b3IgZnJvbSBVcmFudXMgdG93YXJkIFN1blxuICAgIGNvbnN0IHN1bkRpclggPSAtTWF0aC5jb3ModGVsLm9yYml0YWxBbmdsZSk7XG4gICAgY29uc3Qgc3VuRGlyWSA9IC1NYXRoLnNpbih0ZWwub3JiaXRhbEFuZ2xlKTtcblxuICAgIC8vIDEuIEJhY2tkcm9wIGdyYXBoaWNzOiBPcmJpdGFsIHJpbmcsIHNvbGFyIHJheXMsIHNvbGFyIHdpbmQgc3RyZWFtXG4gICAgdGhpcy5iYWNrZHJvcEdmeC5jbGVhcigpO1xuXG4gICAgY29uc3Qgb3JiaXRBbHBoYSA9IE1hdGgubWF4KDAsIDEgLSB0aGlzLnZpZXdCbGVuZCAqIDEuMjUpO1xuICAgIGlmIChvcmJpdEFscGhhID4gMC4wMikge1xuICAgICAgLy8gU3VidGxlIG9yYml0YWwgdHJhY2tcbiAgICAgIHRoaXMuYmFja2Ryb3BHZngubGluZVN0eWxlKDEuNSwgMHg1ZWVhZDQsIDAuMjIgKiBvcmJpdEFscGhhKTtcbiAgICAgIHRoaXMuYmFja2Ryb3BHZnguc3Ryb2tlRWxsaXBzZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgdGhpcy5vcmJpdFJhZGl1c1ggKiAyLCB0aGlzLm9yYml0UmFkaXVzWSAqIDIpO1xuXG4gICAgICAvLyBGYWludCBpbm5lciByZWZlcmVuY2UgZ3JpZCBjaXJjbGVcbiAgICAgIHRoaXMuYmFja2Ryb3BHZngubGluZVN0eWxlKDEsIDB4MzhiZGY4LCAwLjEgKiBvcmJpdEFscGhhKTtcbiAgICAgIHRoaXMuYmFja2Ryb3BHZnguc3Ryb2tlRWxsaXBzZShcbiAgICAgICAgdGhpcy5jZW50ZXJYLFxuICAgICAgICB0aGlzLmNlbnRlclksXG4gICAgICAgIHRoaXMub3JiaXRSYWRpdXNYICogMS4xNSxcbiAgICAgICAgdGhpcy5vcmJpdFJhZGl1c1kgKiAxLjE1XG4gICAgICApO1xuXG4gICAgICAvLyBNaWxlc3RvbmUgZG90cyBvbiBvcmJpdFxuICAgICAgY29uc3QgbWlsZXN0b25lQW5nbGVzID0gWzAsIE1hdGguUEkgLyAyLCBNYXRoLlBJLCAoTWF0aC5QSSAqIDMpIC8gMl07XG4gICAgICBtaWxlc3RvbmVBbmdsZXMuZm9yRWFjaCgoYW5nLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgbXggPSB0aGlzLmNlbnRlclggKyBNYXRoLmNvcyhhbmcpICogdGhpcy5vcmJpdFJhZGl1c1g7XG4gICAgICAgIGNvbnN0IG15ID0gdGhpcy5jZW50ZXJZICsgTWF0aC5zaW4oYW5nKSAqIHRoaXMub3JiaXRSYWRpdXNZO1xuICAgICAgICB0aGlzLmJhY2tkcm9wR2Z4LmZpbGxTdHlsZShpZHggJSAyID09PSAwID8gMHhmY2QzNGQgOiAweDVlZWFkNCwgMC43ICogb3JiaXRBbHBoYSk7XG4gICAgICAgIHRoaXMuYmFja2Ryb3BHZnguZmlsbENpcmNsZShteCwgbXksIDQpO1xuXG4gICAgICAgIGNvbnN0IGxibCA9IHRoaXMubWlsZXN0b25lTGFiZWxzW2lkeF07XG4gICAgICAgIGlmIChsYmwpIHtcbiAgICAgICAgICBjb25zdCBvZmZzZXRZID0gaWR4ID09PSAxID8gMTggOiBpZHggPT09IDMgPyAtMTggOiAyNjtcbiAgICAgICAgICBjb25zdCBvZmZzZXRYID0gaWR4ID09PSAwID8gMTIgOiBpZHggPT09IDIgPyAtMTIgOiAwO1xuICAgICAgICAgIGxibC5zZXRQb3NpdGlvbihteCArIG9mZnNldFgsIG15ICsgb2Zmc2V0WSk7XG4gICAgICAgICAgbGJsLnNldEFscGhhKDAuODUgKiBvcmJpdEFscGhhKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIC8vIFNvZnQgc3VuYmVhbSBsaW5lIHRvd2FyZCBVcmFudXNcbiAgICAgIHRoaXMuYmFja2Ryb3BHZngubGluZVN0eWxlKDIsIDB4ZmRlNjhhLCAwLjE2ICogb3JiaXRBbHBoYSk7XG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5iYWNrZHJvcEdmeC5tb3ZlVG8odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkpO1xuICAgICAgdGhpcy5iYWNrZHJvcEdmeC5saW5lVG8ob3JiWCwgb3JiWSk7XG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5taWxlc3RvbmVMYWJlbHMuZm9yRWFjaCgobCkgPT4gbC5zZXRBbHBoYSgwKSk7XG4gICAgfVxuXG4gICAgLy8gU3VuIHNwcml0ZSAmIHJhZGlhbCBnbG93XG4gICAgY29uc3Qgc3VuVmlzaWJsZUFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHRoaXMudmlld0JsZW5kICogMS4zNSk7XG4gICAgY29uc3Qgc3VuUHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5zaW0uc3BpbkFuZ2xlICogMC43KSAqIDAuMDM7XG4gICAgY29uc3Qgc3VuU2l6ZSA9IE1hdGgubWF4KDY2LCBNYXRoLm1pbig5NiwgTWF0aC5taW4odywgaCkgKiAwLjEzKSkgKiBzdW5QdWxzZTtcbiAgICB0aGlzLnN1blNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZKVxuICAgICAgLnNldERpc3BsYXlTaXplKHN1blNpemUsIHN1blNpemUpXG4gICAgICAuc2V0QWxwaGEoc3VuVmlzaWJsZUFscGhhKTtcbiAgICB0aGlzLmxhYmVsU3VuLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZICsgc3VuU2l6ZSAqIDAuNDUpLnNldEFscGhhKDAuOSAqIHN1blZpc2libGVBbHBoYSk7XG5cbiAgICBpZiAoc3VuVmlzaWJsZUFscGhhID4gMC4wMikge1xuICAgICAgdGhpcy5iYWNrZHJvcEdmeC5maWxsU3R5bGUoMHhmY2QzNGQsIDAuMDggKiBzdW5WaXNpYmxlQWxwaGEpO1xuICAgICAgdGhpcy5iYWNrZHJvcEdmeC5maWxsQ2lyY2xlKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBzdW5TaXplICogMC44NSk7XG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LmZpbGxTdHlsZSgweGZlZjA4YSwgMC4wNSAqIHN1blZpc2libGVBbHBoYSk7XG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LmZpbGxDaXJjbGUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHN1blNpemUgKiAxLjI1KTtcbiAgICB9XG5cbiAgICAvLyBTb2xhciBXaW5kIFBhcnRpY2xlcyAocmFkaWFsIGluIE9yYml0IFZpZXc7IHN0cmVhbWluZyBmcm9tIFN1biBkaXJlY3Rpb24gaW4gQ2xvc2UtVXAgVmlldyEpXG4gICAgdGhpcy5kcmF3U29sYXJXaW5kKHN1bkRpclgsIHN1bkRpclksIG9yYml0QWxwaGEpO1xuXG4gICAgLy8gMi4gVXJhbnVzIHNwcml0ZSBwbGFjZW1lbnQgKGJvZHkgaXMgMzg0LzUxMiA9IDAuNzUgb2YgdGV4dHVyZSlcbiAgICBjb25zdCB1cmFudXNEaXNwbGF5U2l6ZSA9ICh0aGlzLnVyYW51c1Zpc3VhbFJhZGl1cyAqIDIpIC8gMC43NTtcbiAgICB0aGlzLnVyYW51c1Nwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMudXJhbnVzU2NyZWVuWCwgdGhpcy51cmFudXNTY3JlZW5ZKVxuICAgICAgLnNldERpc3BsYXlTaXplKHVyYW51c0Rpc3BsYXlTaXplLCB1cmFudXNEaXNwbGF5U2l6ZSk7XG5cbiAgICAvLyAzLiBGYWludCBWZXJ0aWNhbCBEYXJrIFJpbmdzIChCYWNrIGhhbGYgYmVoaW5kIFVyYW51cywgRnJvbnQgaGFsZiBpbiBmcm9udClcbiAgICB0aGlzLmRyYXdEYXJrUmluZ3MoKTtcblxuICAgIC8vIDQuIFR1bWJsaW5nIENvcmtzY3JldyBNYWduZXRvc3BoZXJlIChCYWNrICYgRnJvbnQgbGF5ZXJzKVxuICAgIHRoaXMuZHJhd0NvcmtzY3Jld01hZ25ldG9zcGhlcmUoc3VuRGlyWCwgc3VuRGlyWSk7XG5cbiAgICAvLyA1LiBQbGFuZXQgSWxsdW1pbmF0aW9uIFRlcm1pbmF0b3IgJiA5OFx1MDBCMCBTcGluIEF4aXMgQXJyb3cgKyBOL1MgTWFya2Vyc1xuICAgIHRoaXMuZHJhd1BsYW5ldExpZ2h0aW5nQW5kQXhpcyhzdW5EaXJYLCBzdW5EaXJZKTtcblxuICAgIC8vIDYuIFN5bmMgZGVwbG95ZWQgTWFnbmV0aWMgU2Vuc29yIGJ1b3lzICYgQXRtb3NwaGVyaWMgUHJvYmVzXG4gICAgdGhpcy5zeW5jU2Vuc29yc0FuZFByb2JlcygpO1xuXG4gICAgLy8gNy4gSW50ZXJhY3RpdmUgVHJhY2VyIFRyYWlsXG4gICAgdGhpcy5kcmF3VHJhY2VyVHJhaWwoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U29sYXJXaW5kKHN1bkRpclg6IG51bWJlciwgc3VuRGlyWTogbnVtYmVyLCBvcmJpdEFscGhhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB1eCA9IHRoaXMudXJhbnVzU2NyZWVuWDtcbiAgICBjb25zdCB1eSA9IHRoaXMudXJhbnVzU2NyZWVuWTtcbiAgICBjb25zdCBib3dSID0gdGhpcy51cmFudXNWaXN1YWxSYWRpdXMgKiAyLjE1O1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc2ltLndpbmRQYXJ0aWNsZXMpIHtcbiAgICAgIGxldCBweDogbnVtYmVyO1xuICAgICAgbGV0IHB5OiBudW1iZXI7XG4gICAgICBsZXQgdng6IG51bWJlcjtcbiAgICAgIGxldCB2eTogbnVtYmVyO1xuXG4gICAgICBpZiAodGhpcy52aWV3QmxlbmQgPCAwLjUpIHtcbiAgICAgICAgLy8gUmFkaWFsIGZyb20gU3VuXG4gICAgICAgIHB4ID0gdGhpcy5jZW50ZXJYICsgTWF0aC5jb3MocC5hbmdsZSkgKiB0aGlzLm9yYml0UmFkaXVzWCAqIHAuZGlzdDtcbiAgICAgICAgcHkgPSB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihwLmFuZ2xlKSAqIHRoaXMub3JiaXRSYWRpdXNZICogcC5kaXN0O1xuICAgICAgICB2eCA9IE1hdGguY29zKHAuYW5nbGUpO1xuICAgICAgICB2eSA9IE1hdGguc2luKHAuYW5nbGUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU3RyZWFtaW5nIGZyb20gU3VuIGRpcmVjdGlvbiBhY3Jvc3MgQ2xvc2UtVXAgdmlld1xuICAgICAgICBjb25zdCBmbG93WCA9IC1zdW5EaXJYO1xuICAgICAgICBjb25zdCBmbG93WSA9IC1zdW5EaXJZO1xuICAgICAgICBjb25zdCBwZXJwWCA9IC1mbG93WTtcbiAgICAgICAgY29uc3QgcGVycFkgPSBmbG93WDtcbiAgICAgICAgY29uc3QgYWxvbmcgPSAocC5kaXN0IC0gMC44KSAqIHRoaXMudXJhbnVzVmlzdWFsUmFkaXVzICogNy41O1xuICAgICAgICBjb25zdCBhY3Jvc3MgPSBNYXRoLnNpbihwLmFuZ2xlICogMykgKiB0aGlzLnVyYW51c1Zpc3VhbFJhZGl1cyAqIDMuODtcbiAgICAgICAgcHggPSB1eCArIGZsb3dYICogYWxvbmcgKyBwZXJwWCAqIGFjcm9zcztcbiAgICAgICAgcHkgPSB1eSArIGZsb3dZICogYWxvbmcgKyBwZXJwWSAqIGFjcm9zcztcbiAgICAgICAgdnggPSBmbG93WDtcbiAgICAgICAgdnkgPSBmbG93WTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVmbGVjdCBwYXJ0aWNsZXMgYXJvdW5kIFVyYW51cydzIG1hZ25ldG9zcGhlcmUgYm93IHNob2NrIVxuICAgICAgY29uc3QgZHggPSBweCAtIHV4O1xuICAgICAgY29uc3QgZHkgPSBweSAtIHV5O1xuICAgICAgY29uc3QgZGlzdFUgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBsZXQgY29sb3IgPSAweGZkZTY4YTtcbiAgICAgIGxldCBhbHBoYSA9IHAuYWxwaGEgKiAoMC40NSArIDAuNDUgKiAoMSAtIG9yYml0QWxwaGEpKTtcblxuICAgICAgaWYgKGRpc3RVIDwgYm93UiAmJiBkaXN0VSA+IDEpIHtcbiAgICAgICAgY29uc3QgcHVzaCA9IChib3dSIC0gZGlzdFUpICogMS4xNTtcbiAgICAgICAgcHggKz0gKGR4IC8gZGlzdFUpICogcHVzaDtcbiAgICAgICAgcHkgKz0gKGR5IC8gZGlzdFUpICogcHVzaDtcbiAgICAgICAgY29sb3IgPSAweDVlZWFkNDsgLy8gSGlnaGxpZ2h0ZWQgY3lhbiBkZWZsZWN0aW9uIGF0IGJvdyBzaG9jayFcbiAgICAgICAgYWxwaGEgPSBNYXRoLm1pbigwLjk1LCBhbHBoYSArIDAuMzgpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LmxpbmVTdHlsZShwLnNpemUsIGNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5iYWNrZHJvcEdmeC5tb3ZlVG8ocHggLSB2eCAqIDcsIHB5IC0gdnkgKiA3KTtcbiAgICAgIHRoaXMuYmFja2Ryb3BHZngubGluZVRvKHB4ICsgdnggKiA1LCBweSArIHZ5ICogNSk7XG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEYXJrUmluZ3MoKTogdm9pZCB7XG4gICAgdGhpcy5yaW5nQmFja0dmeC5jbGVhcigpO1xuICAgIHRoaXMucmluZ0Zyb250R2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCB1eCA9IHRoaXMudXJhbnVzU2NyZWVuWDtcbiAgICBjb25zdCB1eSA9IHRoaXMudXJhbnVzU2NyZWVuWTtcbiAgICBjb25zdCByID0gdGhpcy51cmFudXNWaXN1YWxSYWRpdXM7XG5cbiAgICAvLyBSaW5ncyBsaWUgaW4gVXJhbnVzJ3MgZXF1YXRvcmlhbCBwbGFuZSAodmVydGljYWwgc2luY2Ugc3BpbiBheGlzIGlzIGhvcml6b250YWwhKS5cbiAgICAvLyBEcmF3biBhcyB0aGluIHZlcnRpY2FsIGVsbGlwc2VzIHNsaWdodGx5IHRpbHRlZCBieSA4XHUwMEIwICg5OFx1MDBCMCBheGlhbCB0aWx0KS5cbiAgICBjb25zdCByaW5nU2NhbGVzID0gWzEuMzQsIDEuNDgsIDEuNjYsIDEuODRdO1xuICAgIGNvbnN0IGhpZ2hsaWdodGVkID0gdGhpcy5zaW0ucmluZ1NjYW5uZXI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJpbmdTY2FsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHJ5ID0gciAqIHJpbmdTY2FsZXNbaV07XG4gICAgICBjb25zdCByeCA9IHJ5ICogMC4yNDsgLy8gU2xpZ2h0IHBlcnNwZWN0aXZlIG9wZW5pbmdcbiAgICAgIGNvbnN0IGlzRXBzaWxvbiA9IGkgPT09IHJpbmdTY2FsZXMubGVuZ3RoIC0gMTtcbiAgICAgIGNvbnN0IGxpbmVXID0gaGlnaGxpZ2h0ZWQgPyAoaXNFcHNpbG9uID8gMi42IDogMS43KSA6IGlzRXBzaWxvbiA/IDEuNSA6IDEuMDtcbiAgICAgIGNvbnN0IGNvbG9yID0gaGlnaGxpZ2h0ZWQgPyAoaXNFcHNpbG9uID8gMHg5OWY2ZTQgOiAweDVlZWFkNCkgOiAweDY0NzQ4YjtcbiAgICAgIGNvbnN0IGFscGhhID0gaGlnaGxpZ2h0ZWQgPyAoaXNFcHNpbG9uID8gMC44OCA6IDAuNjIpIDogaXNFcHNpbG9uID8gMC4zNCA6IDAuMjI7XG5cbiAgICAgIC8vIEJhY2sgaGFsZiAobGVmdCBzaWRlIG9mIGVsbGlwc2U6IFBJLzIgdG8gMypQSS8yKVxuICAgICAgdGhpcy5yaW5nQmFja0dmeC5saW5lU3R5bGUobGluZVcsIGNvbG9yLCBhbHBoYSAqIDAuNzgpO1xuICAgICAgdGhpcy5yaW5nQmFja0dmeC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHN0ZXAgPSAwOyBzdGVwIDw9IDI0OyBzdGVwKyspIHtcbiAgICAgICAgY29uc3QgYSA9IE1hdGguUEkgLyAyICsgKHN0ZXAgLyAyNCkgKiBNYXRoLlBJO1xuICAgICAgICBjb25zdCB4ID0gdXggKyBNYXRoLmNvcyhhKSAqIHJ4O1xuICAgICAgICBjb25zdCB5ID0gdXkgKyBNYXRoLnNpbihhKSAqIHJ5O1xuICAgICAgICBpZiAoc3RlcCA9PT0gMCkgdGhpcy5yaW5nQmFja0dmeC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgdGhpcy5yaW5nQmFja0dmeC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJpbmdCYWNrR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gRnJvbnQgaGFsZiAocmlnaHQgc2lkZSBvZiBlbGxpcHNlOiAtUEkvMiB0byBQSS8yKVxuICAgICAgdGhpcy5yaW5nRnJvbnRHZngubGluZVN0eWxlKGxpbmVXLCBjb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5yaW5nRnJvbnRHZnguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBzdGVwID0gMDsgc3RlcCA8PSAyNDsgc3RlcCsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAtTWF0aC5QSSAvIDIgKyAoc3RlcCAvIDI0KSAqIE1hdGguUEk7XG4gICAgICAgIGNvbnN0IHggPSB1eCArIE1hdGguY29zKGEpICogcng7XG4gICAgICAgIGNvbnN0IHkgPSB1eSArIE1hdGguc2luKGEpICogcnk7XG4gICAgICAgIGlmIChzdGVwID09PSAwKSB0aGlzLnJpbmdGcm9udEdmeC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgdGhpcy5yaW5nRnJvbnRHZngubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgdGhpcy5yaW5nRnJvbnRHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIGlmIChoaWdobGlnaHRlZCkge1xuICAgICAgLy8gU3VidGxlIHNjYW5uaW5nIHNoaW1tZXIgcmluZ1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbS5zcGluQW5nbGUgKiAyLjUpO1xuICAgICAgdGhpcy5yaW5nRnJvbnRHZngubGluZVN0eWxlKDEsIDB4ZmNkMzRkLCAwLjM1ICsgcHVsc2UgKiAwLjMpO1xuICAgICAgdGhpcy5yaW5nRnJvbnRHZnguc3Ryb2tlRWxsaXBzZSh1eCwgdXksIHIgKiAxLjg0ICogMC40OCwgciAqIDEuODQgKiAyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb3Jrc2NyZXdNYWduZXRvc3BoZXJlKHN1bkRpclg6IG51bWJlciwgc3VuRGlyWTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tYWduZXRCYWNrR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5tYWduZXRGcm9udEdmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgdXggPSB0aGlzLnVyYW51c1NjcmVlblg7XG4gICAgY29uc3QgdXkgPSB0aGlzLnVyYW51c1NjcmVlblk7XG4gICAgY29uc3QgciA9IHRoaXMudXJhbnVzVmlzdWFsUmFkaXVzO1xuICAgIGNvbnN0IGRpcG9sZSA9IHRoaXMuc2ltLmdldE1hZ25ldGljRGlwb2xlKCk7XG4gICAgY29uc3QgbWFwcGVkRmFjdG9yID0gTWF0aC5tYXgoMC4xOCwgdGhpcy5zaW0ucHJvZ3Jlc3MubWFnTWFwcGVkUGN0IC8gMTAwKTtcblxuICAgIC8vIE9mZi1jZW50ZXIgbWFnbmV0aWMgZGlwb2xlIG9yaWdpblxuICAgIGNvbnN0IG14ID0gdXggKyBkaXBvbGUub2Zmc2V0WCAqIHI7XG4gICAgY29uc3QgbXkgPSB1eSArIGRpcG9sZS5vZmZzZXRZICogcjtcblxuICAgIC8vIERyYXcgYm93IHNob2NrIGN1cnZlIGZhY2luZyB0aGUgU3VuXG4gICAgY29uc3QgYm93QW5nbGUgPSBNYXRoLmF0YW4yKHN1bkRpclksIHN1bkRpclgpO1xuICAgIGNvbnN0IGJvd1JhZGl1cyA9IHIgKiAyLjE1O1xuICAgIHRoaXMubWFnbmV0QmFja0dmeC5saW5lU3R5bGUoMS42LCAweDM4YmRmOCwgMC4xNiArIG1hcHBlZEZhY3RvciAqIDAuMjgpO1xuICAgIHRoaXMubWFnbmV0QmFja0dmeC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gLTEyOyBpIDw9IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBib3dBbmdsZSArIChpIC8gMTIpICogMS4zNTtcbiAgICAgIGNvbnN0IGRpc3RNb2QgPSBib3dSYWRpdXMgKiAoMSArIE1hdGguYWJzKGkgLyAxMikgKiAwLjM1KTtcbiAgICAgIGNvbnN0IGJ4ID0gdXggKyBNYXRoLmNvcyhhKSAqIGRpc3RNb2Q7XG4gICAgICBjb25zdCBieSA9IHV5ICsgTWF0aC5zaW4oYSkgKiBkaXN0TW9kO1xuICAgICAgaWYgKGkgPT09IC0xMikgdGhpcy5tYWduZXRCYWNrR2Z4Lm1vdmVUbyhieCwgYnkpO1xuICAgICAgZWxzZSB0aGlzLm1hZ25ldEJhY2tHZngubGluZVRvKGJ4LCBieSk7XG4gICAgfVxuICAgIHRoaXMubWFnbmV0QmFja0dmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBEcmF3IHR1bWJsaW5nIGRpcG9sZSBsb29wcyAoNTlcdTAwQjAgdGlsdGVkICYgb2ZmLWNlbnRlciEpXG4gICAgY29uc3QgZGlwb2xlQW5nID0gTWF0aC5hdGFuMihkaXBvbGUuYXhpc1ksIGRpcG9sZS5heGlzWCk7XG4gICAgY29uc3QgcGVycFggPSAtTWF0aC5zaW4oZGlwb2xlQW5nKTtcbiAgICBjb25zdCBwZXJwWSA9IE1hdGguY29zKGRpcG9sZUFuZyk7XG4gICAgY29uc3QgZGlyWCA9IE1hdGguY29zKGRpcG9sZUFuZyk7XG4gICAgY29uc3QgZGlyWSA9IE1hdGguc2luKGRpcG9sZUFuZyk7XG5cbiAgICBjb25zdCBsb29wUmFkaWkgPSBbMS41NSwgMi4yNSwgMi45NV07XG4gICAgZm9yIChsZXQgbGkgPSAwOyBsaSA8IGxvb3BSYWRpaS5sZW5ndGg7IGxpKyspIHtcbiAgICAgIGNvbnN0IGxyID0gciAqIGxvb3BSYWRpaVtsaV07XG4gICAgICBjb25zdCBiYXNlQWxwaGEgPSAoMC4xNCArIG1hcHBlZEZhY3RvciAqIDAuNTYpICogKDEgLSBsaSAqIDAuMTUpO1xuICAgICAgY29uc3QgZ2Z4ID0gZGlwb2xlLnR1bWJsZVogPj0gMCA/IHRoaXMubWFnbmV0RnJvbnRHZnggOiB0aGlzLm1hZ25ldEJhY2tHZng7XG5cbiAgICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbLTEsIDFdKSB7XG4gICAgICAgIGdmeC5saW5lU3R5bGUoMS40ICsgbWFwcGVkRmFjdG9yICogMC45LCBsaSA9PT0gMCA/IDB4OTlmNmU0IDogMHgyZGQ0YmYsIGJhc2VBbHBoYSk7XG4gICAgICAgIGdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gMjA7IHMrKykge1xuICAgICAgICAgIGNvbnN0IHQgPSAocyAvIDIwKSAqIE1hdGguUEk7XG4gICAgICAgICAgY29uc3Qgc2luVCA9IE1hdGguc2luKHQpO1xuICAgICAgICAgIGNvbnN0IGFsb25nID0gTWF0aC5jb3ModCkgKiByICogMC43MjtcbiAgICAgICAgICBjb25zdCBvdXQgPSBzaW5UICogc2luVCAqIGxyICogc2lkZTtcbiAgICAgICAgICBjb25zdCBweCA9IG14ICsgZGlyWCAqIGFsb25nICsgcGVycFggKiBvdXQ7XG4gICAgICAgICAgY29uc3QgcHkgPSBteSArIGRpclkgKiBhbG9uZyArIHBlcnBZICogb3V0O1xuICAgICAgICAgIGlmIChzID09PSAwKSBnZngubW92ZVRvKHB4LCBweSk7XG4gICAgICAgICAgZWxzZSBnZngubGluZVRvKHB4LCBweSk7XG4gICAgICAgIH1cbiAgICAgICAgZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IHRoZSB0d2lzdGluZyBDT1JLU0NSRVcgbWFnbmV0b3RhaWwgc3RyZWFtaW5nIGF3YXkgZnJvbSB0aGUgU3VuIVxuICAgIGNvbnN0IHRhaWxEaXJYID0gLXN1bkRpclg7XG4gICAgY29uc3QgdGFpbERpclkgPSAtc3VuRGlyWTtcbiAgICBjb25zdCB0YWlsUGVycFggPSAtdGFpbERpclk7XG4gICAgY29uc3QgdGFpbFBlcnBZID0gdGFpbERpclg7XG4gICAgY29uc3QgdGFpbExlbiA9IHIgKiAoMy42ICsgbWFwcGVkRmFjdG9yICogMi4yKTtcblxuICAgIGZvciAobGV0IHN0cmFuZCA9IDA7IHN0cmFuZCA8IDI7IHN0cmFuZCsrKSB7XG4gICAgICBjb25zdCBwaGFzZVNoaWZ0ID0gc3RyYW5kICogTWF0aC5QSTtcbiAgICAgIGNvbnN0IGNvbG9yID0gc3RyYW5kID09PSAwID8gMHg1ZWVhZDQgOiAweDdkZDNmYztcbiAgICAgIHRoaXMubWFnbmV0RnJvbnRHZngubGluZVN0eWxlKDEuNSArIG1hcHBlZEZhY3RvciAqIDEuMSwgY29sb3IsIDAuMjIgKyBtYXBwZWRGYWN0b3IgKiAwLjU4KTtcbiAgICAgIHRoaXMubWFnbmV0RnJvbnRHZnguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAyODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHUgPSBpIC8gMjg7XG4gICAgICAgIGNvbnN0IGRpc3RBbG9uZyA9IHIgKiAwLjkgKyB1ICogdGFpbExlbjtcbiAgICAgICAgY29uc3QgaGVsaXhQaGFzZSA9IHUgKiBNYXRoLlBJICogMy42IC0gdGhpcy5zaW0uc3BpbkFuZ2xlICogMS41ICsgcGhhc2VTaGlmdDtcbiAgICAgICAgY29uc3QgaGVsaXhBbXAgPSByICogKDAuNDUgKyB1ICogMC43NSk7XG4gICAgICAgIGNvbnN0IGh4ID0gbXggKyB0YWlsRGlyWCAqIGRpc3RBbG9uZyArIHRhaWxQZXJwWCAqIE1hdGguc2luKGhlbGl4UGhhc2UpICogaGVsaXhBbXA7XG4gICAgICAgIGNvbnN0IGh5ID0gbXkgKyB0YWlsRGlyWSAqIGRpc3RBbG9uZyArIHRhaWxQZXJwWSAqIE1hdGguc2luKGhlbGl4UGhhc2UpICogaGVsaXhBbXA7XG4gICAgICAgIGlmIChpID09PSAwKSB0aGlzLm1hZ25ldEZyb250R2Z4Lm1vdmVUbyhoeCwgaHkpO1xuICAgICAgICBlbHNlIHRoaXMubWFnbmV0RnJvbnRHZngubGluZVRvKGh4LCBoeSk7XG4gICAgICB9XG4gICAgICB0aGlzLm1hZ25ldEZyb250R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgb2ZmLWNlbnRlciBtYWduZXRpYyBkaXBvbGUgYmFyIG1hcmtlciBpbiBDbG9zZS1VcCBvciBvbmNlIG1hcHBlZCA+IDE1JVxuICAgIGlmICh0aGlzLnZpZXdCbGVuZCA+IDAuMzUgfHwgbWFwcGVkRmFjdG9yID4gMC4yKSB7XG4gICAgICBjb25zdCBtYXJrZXJBbHBoYSA9IE1hdGgubWF4KHRoaXMudmlld0JsZW5kICogMC43NSwgbWFwcGVkRmFjdG9yICogMC42NSk7XG4gICAgICB0aGlzLm1hZ25ldEZyb250R2Z4LmxpbmVTdHlsZSgyLCAweGY0NzJiNiwgbWFya2VyQWxwaGEgKiAwLjg1KTtcbiAgICAgIHRoaXMubWFnbmV0RnJvbnRHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLm1hZ25ldEZyb250R2Z4Lm1vdmVUbyhteCAtIGRpclggKiByICogMC41NSwgbXkgLSBkaXJZICogciAqIDAuNTUpO1xuICAgICAgdGhpcy5tYWduZXRGcm9udEdmeC5saW5lVG8obXggKyBkaXJYICogciAqIDAuNTUsIG15ICsgZGlyWSAqIHIgKiAwLjU1KTtcbiAgICAgIHRoaXMubWFnbmV0RnJvbnRHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgdGhpcy5tYWduZXRGcm9udEdmeC5maWxsU3R5bGUoMHhmNDcyYjYsIG1hcmtlckFscGhhKTtcbiAgICAgIHRoaXMubWFnbmV0RnJvbnRHZnguZmlsbENpcmNsZShteCwgbXksIDMuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhbmV0TGlnaHRpbmdBbmRBeGlzKHN1bkRpclg6IG51bWJlciwgc3VuRGlyWTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wbGFuZXRPdmVybGF5R2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCB1eCA9IHRoaXMudXJhbnVzU2NyZWVuWDtcbiAgICBjb25zdCB1eSA9IHRoaXMudXJhbnVzU2NyZWVuWTtcbiAgICBjb25zdCByID0gdGhpcy51cmFudXNWaXN1YWxSYWRpdXM7XG5cbiAgICAvLyBOaWdodC1zaWRlIHRlcm1pbmF0b3Igc2hhZG93IChvcHBvc2l0ZSB0aGUgU3VuIGRpcmVjdGlvbilcbiAgICBjb25zdCBuaWdodEFuZ2xlID0gTWF0aC5hdGFuMigtc3VuRGlyWSwgLXN1bkRpclgpO1xuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5maWxsU3R5bGUoMHgwMzBjMTgsIDAuNTYpO1xuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnBsYW5ldE92ZXJsYXlHZnguYXJjKHV4LCB1eSwgciAqIDEuMDEsIG5pZ2h0QW5nbGUgLSBNYXRoLlBJIC8gMiwgbmlnaHRBbmdsZSArIE1hdGguUEkgLyAyLCBmYWxzZSk7XG4gICAgdGhpcy5wbGFuZXRPdmVybGF5R2Z4LmNsb3NlUGF0aCgpO1xuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5maWxsUGF0aCgpO1xuXG4gICAgLy8gU3VidGxlIHN1bmxpdCByaW0gaGlnaGxpZ2h0IG9uIGRheSBzaWRlXG4gICAgY29uc3QgZGF5QW5nbGUgPSBNYXRoLmF0YW4yKHN1bkRpclksIHN1bkRpclgpO1xuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5saW5lU3R5bGUoMi4yLCAweGZlZjA4YSwgMC40NSk7XG4gICAgdGhpcy5wbGFuZXRPdmVybGF5R2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5hcmModXgsIHV5LCByICogMS4wMiwgZGF5QW5nbGUgLSAwLjk1LCBkYXlBbmdsZSArIDAuOTUsIGZhbHNlKTtcbiAgICB0aGlzLnBsYW5ldE92ZXJsYXlHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gOThcdTAwQjAgU2lkZXdheXMgU3BpbiBBeGlzIEFycm93IChob3Jpem9udGFsIGluZXJ0aWFsIGF4aXM6IExlZnQgPSBOb3J0aCBQb2xlLCBSaWdodCA9IFNvdXRoIFBvbGUpXG4gICAgY29uc3QgYXhpc0xlbiA9IHIgKiAxLjYyO1xuICAgIGNvbnN0IG5YID0gdXggLSBheGlzTGVuO1xuICAgIGNvbnN0IG5ZID0gdXk7XG4gICAgY29uc3Qgc1ggPSB1eCArIGF4aXNMZW47XG4gICAgY29uc3Qgc1kgPSB1eTtcblxuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5saW5lU3R5bGUoMi4yLCAweGZlZjA4YSwgMC44Mik7XG4gICAgdGhpcy5wbGFuZXRPdmVybGF5R2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5tb3ZlVG8oc1gsIHNZKTtcbiAgICB0aGlzLnBsYW5ldE92ZXJsYXlHZngubGluZVRvKG5YLCBuWSk7XG4gICAgdGhpcy5wbGFuZXRPdmVybGF5R2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEFycm93aGVhZCBhdCBOb3J0aCBQb2xlXG4gICAgdGhpcy5wbGFuZXRPdmVybGF5R2Z4LmZpbGxTdHlsZSgweGZlZjA4YSwgMC45NSk7XG4gICAgdGhpcy5wbGFuZXRPdmVybGF5R2Z4LmZpbGxUcmlhbmdsZShuWCAtIDcsIG5ZLCBuWCArIDUsIG5ZIC0gNSwgblggKyA1LCBuWSArIDUpO1xuXG4gICAgLy8gU3VidGxlIHNwaW4tcm90YXRpb24gYXJjIGFyb3VuZCB0aGUgYXhpc1xuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5saW5lU3R5bGUoMS40LCAweDk5ZjZlNCwgMC41NSk7XG4gICAgdGhpcy5wbGFuZXRPdmVybGF5R2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucGxhbmV0T3ZlcmxheUdmeC5hcmModXggLSByICogMS4yNCwgdXksIDgsIC1NYXRoLlBJICogMC42NSwgTWF0aC5QSSAqIDAuNjUsIGZhbHNlKTtcbiAgICB0aGlzLnBsYW5ldE92ZXJsYXlHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgdGhpcy5sYWJlbE5vcnRoLnNldFBvc2l0aW9uKG5YIC0gMTUsIG5ZKTtcbiAgICB0aGlzLmxhYmVsU291dGguc2V0UG9zaXRpb24oc1ggKyAxNSwgc1kpO1xuICAgIHRoaXMubGFiZWxUaWx0LnNldFBvc2l0aW9uKHV4LCB1eSAtIHIgKiAxLjE4IC0gMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2Vuc29yc0FuZFByb2JlcygpOiB2b2lkIHtcbiAgICBjb25zdCB1eCA9IHRoaXMudXJhbnVzU2NyZWVuWDtcbiAgICBjb25zdCB1eSA9IHRoaXMudXJhbnVzU2NyZWVuWTtcbiAgICBjb25zdCByID0gdGhpcy51cmFudXNWaXN1YWxSYWRpdXM7XG5cbiAgICAvLyBTeW5jIE1hZ25ldGljIFNlbnNvciBzcHJpdGVzXG4gICAgY29uc3QgYWN0aXZlU2Vuc29ySWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2ltLnNlbnNvcnMpIHtcbiAgICAgIGFjdGl2ZVNlbnNvcklkcy5hZGQocy5pZCk7XG4gICAgICBsZXQgc3ByID0gdGhpcy5zZW5zb3JTcHJpdGVzLmdldChzLmlkKTtcbiAgICAgIGlmICghc3ByKSB7XG4gICAgICAgIHNwciA9IHRoaXMuYWRkLmltYWdlKHV4LCB1eSwgJ21hZ19zZW5zb3InKS5zZXREZXB0aCgxOCk7XG4gICAgICAgIHRoaXMuc2Vuc29yU3ByaXRlcy5zZXQocy5pZCwgc3ByKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9yYml0RHJpZnQgPSBNYXRoLnNpbih0aGlzLnNpbS5zcGluQW5nbGUgKiAwLjUgKyBzLnBoYXNlT2Zmc2V0KSAqIDAuMDg7XG4gICAgICBjb25zdCBzeCA9IHV4ICsgTWF0aC5jb3Mocy5sb2NhbEFuZ2xlICsgb3JiaXREcmlmdCkgKiBzLmxvY2FsRGlzdCAqIHI7XG4gICAgICBjb25zdCBzeSA9IHV5ICsgTWF0aC5zaW4ocy5sb2NhbEFuZ2xlICsgb3JiaXREcmlmdCkgKiBzLmxvY2FsRGlzdCAqIHI7XG4gICAgICBjb25zdCBzeiA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbigzMCwgciAqIDAuNDQpKTtcbiAgICAgIHNwci5zZXRQb3NpdGlvbihzeCwgc3kpLnNldERpc3BsYXlTaXplKHN6LCBzeikuc2V0Um90YXRpb24ocy5sb2NhbEFuZ2xlICsgTWF0aC5QSSAvIDIpO1xuXG4gICAgICAvLyBQdWxzZSByaW5nIGFyb3VuZCBzZW5zb3JcbiAgICAgIGNvbnN0IHBBbHBoYSA9IDAuNSAqICgxIC0gcy5wdWxzZSAvIChNYXRoLlBJICogMikpO1xuICAgICAgY29uc3QgcFJhZCA9IHN6ICogKDAuNDUgKyAocy5wdWxzZSAvIChNYXRoLlBJICogMikpICogMC45KTtcbiAgICAgIHRoaXMubWFnbmV0RnJvbnRHZngubGluZVN0eWxlKDEuNCwgMHg5OWY2ZTQsIHBBbHBoYSk7XG4gICAgICB0aGlzLm1hZ25ldEZyb250R2Z4LnN0cm9rZUNpcmNsZShzeCwgc3ksIHBSYWQpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgW2lkLCBzcHJdIG9mIHRoaXMuc2Vuc29yU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlU2Vuc29ySWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zZW5zb3JTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3luYyBBdG1vc3BoZXJpYyBQcm9iZSBzcHJpdGVzXG4gICAgY29uc3QgYWN0aXZlUHJvYmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBjb25zdCB0ZXhNYXA6IFJlY29yZDxQcm9iZVR5cGUsIHN0cmluZz4gPSB7XG4gICAgICBtZXRoYW5lOiAncHJvYmVfbWV0aGFuZScsXG4gICAgICBzb2xhcjogJ3Byb2JlX3NvbGFyJyxcbiAgICAgIG1hbnRsZTogJ3Byb2JlX21hbnRsZSdcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBwciBvZiB0aGlzLnNpbS5wcm9iZXMpIHtcbiAgICAgIGFjdGl2ZVByb2JlSWRzLmFkZChwci5pZCk7XG4gICAgICBsZXQgc3ByID0gdGhpcy5wcm9iZVNwcml0ZXMuZ2V0KHByLmlkKTtcbiAgICAgIGlmICghc3ByKSB7XG4gICAgICAgIHNwciA9IHRoaXMuYWRkLmltYWdlKHByLnN0YXJ0WCwgcHIuc3RhcnRZLCB0ZXhNYXBbcHIudHlwZV0pLnNldERlcHRoKDIwKTtcbiAgICAgICAgdGhpcy5wcm9iZVNwcml0ZXMuc2V0KHByLmlkLCBzcHIpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0YXJnZXRYID0gdXggKyBNYXRoLmNvcyhwci5vcmJpdEFuZ2xlKSAqIHIgKiBwci5vcmJpdFJhZGl1cztcbiAgICAgIGNvbnN0IHRhcmdldFkgPSB1eSArIE1hdGguc2luKHByLm9yYml0QW5nbGUpICogciAqIHByLm9yYml0UmFkaXVzO1xuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkVhc2luZy5DdWJpYy5PdXQocHIucHJvZ3Jlc3MpO1xuICAgICAgY29uc3QgcHggPSBQaGFzZXIuTWF0aC5MaW5lYXIocHIuc3RhcnRYLCB0YXJnZXRYLCB0KTtcbiAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHByLnN0YXJ0WSwgdGFyZ2V0WSwgdCk7XG4gICAgICBjb25zdCBzeiA9IE1hdGgubWF4KDI4LCBNYXRoLm1pbig0NCwgciAqIDAuNjUpKTtcblxuICAgICAgY29uc3QgaGVhZGluZyA9XG4gICAgICAgIHByLnByb2dyZXNzIDwgMVxuICAgICAgICAgID8gTWF0aC5hdGFuMih0YXJnZXRZIC0gcHIuc3RhcnRZLCB0YXJnZXRYIC0gcHIuc3RhcnRYKSArIE1hdGguUEkgLyAyXG4gICAgICAgICAgOiBwci5vcmJpdEFuZ2xlICsgTWF0aC5QSTtcblxuICAgICAgc3ByLnNldFBvc2l0aW9uKHB4LCBweSkuc2V0RGlzcGxheVNpemUoc3osIHN6KS5zZXRSb3RhdGlvbihoZWFkaW5nKTtcblxuICAgICAgLy8gRmxpZ2h0IHRyYWlsIG9yIGFjdGl2ZSBvcmJpdGFsIHNjYW5uZXIgcmluZ1xuICAgICAgaWYgKHByLnByb2dyZXNzIDwgMSkge1xuICAgICAgICB0aGlzLm1hZ25ldEZyb250R2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmNkMzRkLCAwLjUpO1xuICAgICAgICB0aGlzLm1hZ25ldEZyb250R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLm1hZ25ldEZyb250R2Z4Lm1vdmVUbyhwci5zdGFydFgsIHByLnN0YXJ0WSk7XG4gICAgICAgIHRoaXMubWFnbmV0RnJvbnRHZngubGluZVRvKHB4LCBweSk7XG4gICAgICAgIHRoaXMubWFnbmV0RnJvbnRHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgd2F2ZSA9IChwci5zY2FuUHVsc2UgLyAoTWF0aC5QSSAqIDIpKSAqIHN6ICogMS4xO1xuICAgICAgICB0aGlzLm1hZ25ldEZyb250R2Z4LmxpbmVTdHlsZSgxLjYsIDB4ZmNkMzRkLCAwLjY1ICogKDEgLSBwci5zY2FuUHVsc2UgLyAoTWF0aC5QSSAqIDIpKSk7XG4gICAgICAgIHRoaXMubWFnbmV0RnJvbnRHZnguc3Ryb2tlQ2lyY2xlKHB4LCBweSwgc3ogKiAwLjM1ICsgd2F2ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIHNwcl0gb2YgdGhpcy5wcm9iZVNwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZVByb2JlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wcm9iZVNwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmFjZXJUcmFpbChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50cmFjZXJHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy50cmFjZVRyYWlsLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnRyYWNlVHJhaWxbaV0ubGlmZSAtPSBkdCAqIDIuMTtcbiAgICAgIGlmICh0aGlzLnRyYWNlVHJhaWxbaV0ubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJhY2VUcmFpbC5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHJhY2VUcmFpbC5sZW5ndGggPj0gMikge1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCB0aGlzLnRyYWNlVHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMudHJhY2VUcmFpbFtpIC0gMV07XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLnRyYWNlVHJhaWxbaV07XG4gICAgICAgIHRoaXMudHJhY2VyR2Z4LmxpbmVTdHlsZSgzLjIgKiBiLmxpZmUsIDB4OTlmNmU0LCBiLmxpZmUgKiAwLjg1KTtcbiAgICAgICAgdGhpcy50cmFjZXJHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMudHJhY2VyR2Z4Lm1vdmVUbyhhLngsIGEueSk7XG4gICAgICAgIHRoaXMudHJhY2VyR2Z4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgICAgIHRoaXMudHJhY2VyR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBBY3RpdmVUb29sLFxuICBDb25jZXB0SWQsXG4gIExhdW5jaGVkUHJvYmUsXG4gIE1hZ1NlbnNvcixcbiAgTWlzc2lvblByb2dyZXNzLFxuICBPcmJpdGFsVGVsZW1ldHJ5LFxuICBQcm9iZVR5cGUsXG4gIFNlYXNvblBoYXNlSWQsXG4gIFRyYWNlZEZpZWxkQXJjXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE9SQklUQUxfUEVSSU9EX1lFQVJTID0gODQ7XG5leHBvcnQgY29uc3QgQVhJQUxfVElMVF9ERUcgPSA5ODtcbmV4cG9ydCBjb25zdCBNQUdfVElMVF9ERUcgPSA1OTtcbmV4cG9ydCBjb25zdCBNQUdfT0ZGU0VUX1JBVElPID0gMC4zMzsgLy8gT2ZmLWNlbnRlciBieSB+MS8zIHBsYW5ldCByYWRpdXNcblxuZXhwb3J0IGludGVyZmFjZSBTb2xhcldpbmRQYXJ0aWNsZSB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGRpc3Q6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBkZWZsZWN0ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBVcmFudXNTaW11bGF0aW9uIHtcbiAgcHVibGljIG9yYml0YWxZZWFyID0gMDsgLy8gMC4uODQgKDAgPSBOb3J0aCBQb2xlIFN1bW1lcilcbiAgcHVibGljIHNwaW5BbmdsZSA9IDA7IC8vIHJhZGlhbnNcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuICBwdWJsaWMgc3BlZWRNdWx0aXBsaWVyID0gMTsgLy8gMSwgNSwgMjBcbiAgcHVibGljIGFjdGl2ZVRvb2w6IEFjdGl2ZVRvb2wgPSAndHJhY2VyJztcbiAgcHVibGljIHJpbmdTY2FubmVyID0gZmFsc2U7XG5cbiAgcHVibGljIHNlbnNvcnM6IE1hZ1NlbnNvcltdID0gW107XG4gIHB1YmxpYyB0cmFjZWRBcmNzOiBUcmFjZWRGaWVsZEFyY1tdID0gW107XG4gIHB1YmxpYyBwcm9iZXM6IExhdW5jaGVkUHJvYmVbXSA9IFtdO1xuICBwdWJsaWMgd2luZFBhcnRpY2xlczogU29sYXJXaW5kUGFydGljbGVbXSA9IFtdO1xuXG4gIHB1YmxpYyBwcm9ncmVzczogTWlzc2lvblByb2dyZXNzID0ge1xuICAgIHNjb3JlOiAwLFxuICAgIG1hZ01hcHBlZFBjdDogMCxcbiAgICBzZW5zb3JzRGVwbG95ZWQ6IDAsXG4gICAgc2Vhc29uc0xvZ2dlZDogWydub3J0aF9zdW1tZXInXSxcbiAgICByaW5nU2Nhbm5lclVzZWQ6IGZhbHNlLFxuICAgIHByb2Jlc1VubG9ja2VkOiB7XG4gICAgICBtZXRoYW5lOiBmYWxzZSxcbiAgICAgIHNvbGFyOiBmYWxzZSxcbiAgICAgIG1hbnRsZTogZmFsc2VcbiAgICB9LFxuICAgIHByb2Jlc0xhdW5jaGVkOiB7XG4gICAgICBtZXRoYW5lOiBmYWxzZSxcbiAgICAgIHNvbGFyOiBmYWxzZSxcbiAgICAgIG1hbnRsZTogZmFsc2VcbiAgICB9LFxuICAgIGNvbmNlcHRzU2VlbjogW10sXG4gICAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbiAgICBtaXNzaW9uQ29tcGxldGVTaG93bjogZmFsc2VcbiAgfTtcblxuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgb25Db25jZXB0VHJpZ2dlcj86IChpZDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uVG9hc3Q/OiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25VbmxvY2s/OiAocHJvYmU6IFByb2JlVHlwZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblNjb3JlQ2hhbmdlPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M/OiB7XG4gICAgb25Db25jZXB0VHJpZ2dlcj86IChpZDogQ29uY2VwdElkKSA9PiB2b2lkO1xuICAgIG9uVG9hc3Q/OiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gICAgb25VbmxvY2s/OiAocHJvYmU6IFByb2JlVHlwZSkgPT4gdm9pZDtcbiAgICBvblNjb3JlQ2hhbmdlPzogKCkgPT4gdm9pZDtcbiAgfSkge1xuICAgIHRoaXMub25Db25jZXB0VHJpZ2dlciA9IGNhbGxiYWNrcz8ub25Db25jZXB0VHJpZ2dlcjtcbiAgICB0aGlzLm9uVG9hc3QgPSBjYWxsYmFja3M/Lm9uVG9hc3Q7XG4gICAgdGhpcy5vblVubG9jayA9IGNhbGxiYWNrcz8ub25VbmxvY2s7XG4gICAgdGhpcy5vblNjb3JlQ2hhbmdlID0gY2FsbGJhY2tzPy5vblNjb3JlQ2hhbmdlO1xuICAgIHRoaXMuaW5pdFNvbGFyV2luZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0U29sYXJXaW5kKCk6IHZvaWQge1xuICAgIHRoaXMud2luZFBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjQ7IGkrKykge1xuICAgICAgdGhpcy53aW5kUGFydGljbGVzLnB1c2goe1xuICAgICAgICBhbmdsZTogKGkgLyA2NCkgKiBNYXRoLlBJICogMiArIChpICUgMykgKiAwLjAzLFxuICAgICAgICBkaXN0OiAwLjE2ICsgKChpICogMzcpICUgMTAwKSAvIDEwMCAqIDEuMzUsXG4gICAgICAgIHNwZWVkOiAwLjE4ICsgKGkgJSA1KSAqIDAuMDI1LFxuICAgICAgICBhbHBoYTogMC4yNSArIChpICUgNCkgKiAwLjEyLFxuICAgICAgICBzaXplOiAxLjUgKyAoaSAlIDMpICogMC43LFxuICAgICAgICBkZWZsZWN0ZWQ6IGZhbHNlXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlciwgYWxsb3dPcmJpdEFkdmFuY2UgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihNYXRoLm1heChkdFNlY29uZHMsIDApLCAwLjEpO1xuXG4gICAgLy8gUGxhbmV0IHJvdGF0aW9uICgxNy4yNCBociBwZXJpb2QgdmlzdWFsaXplZCBzbW9vdGhseSBldmVuIGF0IDF4KVxuICAgIGNvbnN0IHNwaW5TcGVlZCA9IHRoaXMucGF1c2VkID8gMC4zNSA6IDAuOSArIHRoaXMuc3BlZWRNdWx0aXBsaWVyICogMC4xNDtcbiAgICB0aGlzLnNwaW5BbmdsZSA9ICh0aGlzLnNwaW5BbmdsZSArIGR0ICogc3BpblNwZWVkKSAlIChNYXRoLlBJICogMik7XG5cbiAgICAvLyBBZHZhbmNlIG9yYml0YWwgeWVhciB3aGVuIHJ1bm5pbmdcbiAgICBpZiAoIXRoaXMucGF1c2VkICYmIGFsbG93T3JiaXRBZHZhbmNlKSB7XG4gICAgICAvLyBCYXNlIHJhdGU6IDF4ID0gMS4yIEVhcnRoIHllYXJzIHBlciBzZWNvbmQgKGZ1bGwgODQteXIgb3JiaXQgaW4gNzBzIGF0IDF4LCAxNHMgYXQgNXgsIDMuNXMgYXQgMjB4KVxuICAgICAgY29uc3QgeWVhcnNQZXJTZWMgPSAxLjIgKiB0aGlzLnNwZWVkTXVsdGlwbGllcjtcbiAgICAgIHRoaXMub3JiaXRhbFllYXIgPSAodGhpcy5vcmJpdGFsWWVhciArIGR0ICogeWVhcnNQZXJTZWMpICUgT1JCSVRBTF9QRVJJT0RfWUVBUlM7XG4gICAgICB0aGlzLmNoZWNrU2Vhc29uYWxNaWxlc3RvbmUoKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc29sYXIgd2luZCBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy53aW5kUGFydGljbGVzKSB7XG4gICAgICBwLmRpc3QgKz0gZHQgKiBwLnNwZWVkO1xuICAgICAgaWYgKHAuZGlzdCA+IDEuNTIpIHtcbiAgICAgICAgcC5kaXN0ID0gMC4xNTtcbiAgICAgICAgcC5hbmdsZSA9IChwLmFuZ2xlICsgMC4xOSkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFB1bHNlIGRlcGxveWVkIG1hZ25ldGljIHNlbnNvcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zZW5zb3JzKSB7XG4gICAgICBzLnB1bHNlID0gKHMucHVsc2UgKyBkdCAqIDEuOSkgJSAoTWF0aC5QSSAqIDIpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgbGF1bmNoZWQgcHJvYmVzXG4gICAgZm9yIChjb25zdCBwciBvZiB0aGlzLnByb2Jlcykge1xuICAgICAgaWYgKHByLnByb2dyZXNzIDwgMSkge1xuICAgICAgICBwci5wcm9ncmVzcyA9IE1hdGgubWluKDEsIHByLnByb2dyZXNzICsgZHQgKiAwLjY1KTtcbiAgICAgICAgaWYgKHByLnByb2dyZXNzID49IDEgJiYgIXByLmNvbXBsZXRlZCkge1xuICAgICAgICAgIHByLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5wcm9ncmVzcy5zY29yZSArPSAxNTA7XG4gICAgICAgICAgdGhpcy5vblNjb3JlQ2hhbmdlPy4oKTtcbiAgICAgICAgICBjb25zdCBjb25jZXB0TWFwOiBSZWNvcmQ8UHJvYmVUeXBlLCBDb25jZXB0SWQ+ID0ge1xuICAgICAgICAgICAgbWV0aGFuZTogJ3Byb2JlX21ldGhhbmUnLFxuICAgICAgICAgICAgc29sYXI6ICdwcm9iZV9zb2xhcicsXG4gICAgICAgICAgICBtYW50bGU6ICdwcm9iZV9tYW50bGUnXG4gICAgICAgICAgfTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KGNvbmNlcHRNYXBbcHIudHlwZV0pO1xuICAgICAgICAgIHRoaXMuY2hlY2tVbmxvY2tzKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHByLm9yYml0QW5nbGUgPSAocHIub3JiaXRBbmdsZSArIGR0ICogKHByLnR5cGUgPT09ICdtZXRoYW5lJyA/IDEuMTUgOiAwLjcyKSkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgICBwci5zY2FuUHVsc2UgPSAocHIuc2NhblB1bHNlICsgZHQgKiAyLjIpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0T3JiaXRhbFllYXIoeWVhcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgd3JhcHBlZCA9ICgoeWVhciAlIE9SQklUQUxfUEVSSU9EX1lFQVJTKSArIE9SQklUQUxfUEVSSU9EX1lFQVJTKSAlIE9SQklUQUxfUEVSSU9EX1lFQVJTO1xuICAgIHRoaXMub3JiaXRhbFllYXIgPSB3cmFwcGVkO1xuICAgIHRoaXMuY2hlY2tTZWFzb25hbE1pbGVzdG9uZSgpO1xuICB9XG5cbiAgcHVibGljIGdldFRlbGVtZXRyeSgpOiBPcmJpdGFsVGVsZW1ldHJ5IHtcbiAgICBjb25zdCBvcmJpdGFsQW5nbGUgPSAodGhpcy5vcmJpdGFsWWVhciAvIE9SQklUQUxfUEVSSU9EX1lFQVJTKSAqIE1hdGguUEkgKiAyO1xuXG4gICAgLy8gU3BpbiBheGlzIHBvaW50cyBpbiBhIGZpeGVkIGluZXJ0aWFsIGRpcmVjdGlvbiAoLTEsIDApIGluIHRoZSBvcmJpdGFsIHBsYW5lXG4gICAgLy8gKHJlcHJlc2VudGluZyB0aGUgOThcdTAwQjAgc2lkZXdheXMgdGlsdDogYXQgYW5nbGU9MCwgVXJhbnVzIGlzIGF0ICgrUiwgMCkgc28gU3VuIGlzIGluICgtMSwgMCkgZGlyZWN0aW9uIC0+IE5vcnRoIFBvbGUgZmFjZXMgU3VuISlcbiAgICBjb25zdCBkaXJUb1N1blggPSAtTWF0aC5jb3Mob3JiaXRhbEFuZ2xlKTtcbiAgICBjb25zdCBkaXJUb1N1blkgPSAtTWF0aC5zaW4ob3JiaXRhbEFuZ2xlKTtcblxuICAgIC8vIEluZXJ0aWFsIE5vcnRoIFBvbGUgdW5pdCB2ZWN0b3IgKHNsaWdodGx5IGluY2xpbmVkIDhcdTAwQjAgZnJvbSBwdXJlIDkwXHUwMEIwIC0+IGNvcyg4XHUwMEIwKSA9IDAuOTkwMylcbiAgICBjb25zdCB0aWx0RmFjdG9yID0gTWF0aC5zaW4oKEFYSUFMX1RJTFRfREVHICogTWF0aC5QSSkgLyAxODApOyAvLyB+MC45OTAzXG4gICAgY29uc3Qgc3ViU29sYXJDb3MgPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgLWRpclRvU3VuWCAqIC0xICogdGlsdEZhY3RvcikpO1xuICAgIC8vIFdhaXQ6IGRpclRvU3VuWCA9IC1jb3Mob3JiaXRhbEFuZ2xlKS4gV2hlbiBvcmJpdGFsQW5nbGUgPSAwLCBkaXJUb1N1blggPSAtMS5cbiAgICAvLyBTcGluIGF4aXMgTiA9ICgtMSwgMCkuIERvdChOLCBkaXJUb1N1bikgPSAoLTEpKigtY29zKG9yYml0YWxBbmdsZSkpID0gK2NvcyhvcmJpdGFsQW5nbGUpLlxuICAgIGNvbnN0IG5vcnRoU3VuRG90ID0gTWF0aC5jb3Mob3JiaXRhbEFuZ2xlKSAqIHRpbHRGYWN0b3I7XG5cbiAgICBjb25zdCBub3J0aElsbHVtID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgbm9ydGhTdW5Eb3QpKTtcbiAgICBjb25zdCBzb3V0aElsbHVtID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgLW5vcnRoU3VuRG90KSk7XG4gICAgY29uc3QgZXFJbGx1bSA9IE1hdGgubWF4KDAuMDgsIE1hdGguc3FydChNYXRoLm1heCgwLCAxIC0gbm9ydGhTdW5Eb3QgKiBub3J0aFN1bkRvdCkpKTtcblxuICAgIC8vIFJlYWxpc3RpYyBVcmFudXMgY2xvdWQtdG9wIHRlbXBlcmF0dXJlcyAoLTIyNFx1MDBCMEMgZGVlcGVzdCB3aW50ZXIgdG8gLTE5NVx1MDBCMEMgc3VubGl0IHN1bW1lcilcbiAgICBjb25zdCBub3J0aFRlbXAgPSBNYXRoLnJvdW5kKC0yMjQgKyBub3J0aElsbHVtICogMjgpO1xuICAgIGNvbnN0IHNvdXRoVGVtcCA9IE1hdGgucm91bmQoLTIyNCArIHNvdXRoSWxsdW0gKiAyOCk7XG4gICAgY29uc3QgZXFUZW1wID0gTWF0aC5yb3VuZCgtMjIwICsgZXFJbGx1bSAqIDE2KTtcblxuICAgIGNvbnN0IG5vcnRoU3RhdGUgPVxuICAgICAgbm9ydGhJbGx1bSA+IDAuNjVcbiAgICAgICAgPyAnNDItWXIgQ29udGludW91cyBTdW5saWdodCdcbiAgICAgICAgOiBub3J0aElsbHVtID4gMC4yXG4gICAgICAgICAgPyAnTG93IFN1biAvIExvbmcgVHdpbGlnaHQnXG4gICAgICAgICAgOiAnNDItWXIgUGl0Y2gtQmxhY2sgV2ludGVyJztcblxuICAgIGNvbnN0IHNvdXRoU3RhdGUgPVxuICAgICAgc291dGhJbGx1bSA+IDAuNjVcbiAgICAgICAgPyAnNDItWXIgQ29udGludW91cyBTdW5saWdodCdcbiAgICAgICAgOiBzb3V0aElsbHVtID4gMC4yXG4gICAgICAgICAgPyAnTG93IFN1biAvIExvbmcgVHdpbGlnaHQnXG4gICAgICAgICAgOiAnNDItWXIgUGl0Y2gtQmxhY2sgV2ludGVyJztcblxuICAgIGNvbnN0IGVxU3RhdGUgPVxuICAgICAgZXFJbGx1bSA+IDAuNzJcbiAgICAgICAgPyAnRGlyZWN0IDE3LUhyIERheS9OaWdodCBDeWNsZSdcbiAgICAgICAgOiBlcUlsbHVtID4gMC4zOFxuICAgICAgICAgID8gJ0FuZ2xlZCBTZWFzb25hbCBTdW5saWdodCdcbiAgICAgICAgICA6ICdHcmF6aW5nIEhvcml6b24gU3VuJztcblxuICAgIGxldCBzZWFzb25JZDogU2Vhc29uUGhhc2VJZDtcbiAgICBsZXQgc2Vhc29uTmFtZTogc3RyaW5nO1xuICAgIGlmICh0aGlzLm9yYml0YWxZZWFyIDwgMTAuNSB8fCB0aGlzLm9yYml0YWxZZWFyID49IDczLjUpIHtcbiAgICAgIHNlYXNvbklkID0gJ25vcnRoX3N1bW1lcic7XG4gICAgICBzZWFzb25OYW1lID0gJ05vcnRoIFBvbGUgU3VtbWVyIChTb2xzdGljZSknO1xuICAgIH0gZWxzZSBpZiAodGhpcy5vcmJpdGFsWWVhciA8IDMxLjUpIHtcbiAgICAgIHNlYXNvbklkID0gJ3NwcmluZ19lcXVpbm94JztcbiAgICAgIHNlYXNvbk5hbWUgPSAnRXF1aW5veCAoRXF1YXRvciBTdW5saXQpJztcbiAgICB9IGVsc2UgaWYgKHRoaXMub3JiaXRhbFllYXIgPCA1Mi41KSB7XG4gICAgICBzZWFzb25JZCA9ICdzb3V0aF9zdW1tZXInO1xuICAgICAgc2Vhc29uTmFtZSA9ICdTb3V0aCBQb2xlIFN1bW1lciAoU29sc3RpY2UpJztcbiAgICB9IGVsc2Uge1xuICAgICAgc2Vhc29uSWQgPSAnYXV0dW1uX2VxdWlub3gnO1xuICAgICAgc2Vhc29uTmFtZSA9ICdFcXVpbm94IChFcXVhdG9yIFN1bmxpdCknO1xuICAgIH1cblxuICAgIC8vIEtlZXAgdW51c2VkIHZhcmlhYmxlIHdhcm5pbmcgYXdheSBpZiBkaXJUb1N1blkgaXMgbmVlZGVkIGV4dGVybmFsbHlcbiAgICB2b2lkIGRpclRvU3VuWTtcbiAgICB2b2lkIHN1YlNvbGFyQ29zO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIG9yYml0YWxZZWFyOiB0aGlzLm9yYml0YWxZZWFyLFxuICAgICAgb3JiaXRhbEFuZ2xlLFxuICAgICAgc3BpbkFuZ2xlOiB0aGlzLnNwaW5BbmdsZSxcbiAgICAgIHNlYXNvbklkLFxuICAgICAgc2Vhc29uTmFtZSxcbiAgICAgIG5vcnRoOiB7IGlsbHVtaW5hdGlvbjogbm9ydGhJbGx1bSwgdGVtcEM6IG5vcnRoVGVtcCwgc3RhdGVMYWJlbDogbm9ydGhTdGF0ZSB9LFxuICAgICAgZXF1YXRvcjogeyBpbGx1bWluYXRpb246IGVxSWxsdW0sIHRlbXBDOiBlcVRlbXAsIHN0YXRlTGFiZWw6IGVxU3RhdGUgfSxcbiAgICAgIHNvdXRoOiB7IGlsbHVtaW5hdGlvbjogc291dGhJbGx1bSwgdGVtcEM6IHNvdXRoVGVtcCwgc3RhdGVMYWJlbDogc291dGhTdGF0ZSB9XG4gICAgfTtcbiAgfVxuXG4gIC8qKlxuICAgKiBSZXR1cm5zIFVyYW51cydzIDJEIHByb2plY3RlZCBvZmYtY2VudGVyIG1hZ25ldGljIGRpcG9sZSBwb3NpdGlvbiBhbmQgYXhpcyBkaXJlY3Rpb25cbiAgICogaW4gVXJhbnVzLWxvY2FsIG5vcm1hbGl6ZWQgcmFkaXVzIHVuaXRzIChwbGFuZXQgcmFkaXVzID0gMSkuXG4gICAqL1xuICBwdWJsaWMgZ2V0TWFnbmV0aWNEaXBvbGUoKToge1xuICAgIG9mZnNldFg6IG51bWJlcjtcbiAgICBvZmZzZXRZOiBudW1iZXI7XG4gICAgYXhpc1g6IG51bWJlcjtcbiAgICBheGlzWTogbnVtYmVyO1xuICAgIHR1bWJsZVo6IG51bWJlcjtcbiAgfSB7XG4gICAgLy8gU3BpbiBheGlzIGlzIGFsb25nIC1YIChOb3J0aCkgdG8gK1ggKFNvdXRoKS5cbiAgICAvLyBNYWduZXRpYyBheGlzIGlzIHRpbHRlZCA1OVx1MDBCMCBmcm9tIHNwaW4gYXhpcyBhbmQgcm90YXRlcyBhcm91bmQgaXQgd2l0aCBzcGluQW5nbGUuXG4gICAgY29uc3QgbWFnVGlsdFJhZCA9IChNQUdfVElMVF9ERUcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBheGlzWCA9IC1NYXRoLmNvcyhtYWdUaWx0UmFkKTtcbiAgICBjb25zdCBheGlzWSA9IE1hdGguc2luKG1hZ1RpbHRSYWQpICogTWF0aC5jb3ModGhpcy5zcGluQW5nbGUpO1xuICAgIGNvbnN0IHR1bWJsZVogPSBNYXRoLnNpbihtYWdUaWx0UmFkKSAqIE1hdGguc2luKHRoaXMuc3BpbkFuZ2xlKTtcblxuICAgIC8vIE9mZi1jZW50ZXIgc2hpZnQgKH4wLjMzUiBhbG9uZyBzcGluIGF4aXMgKyBzbGlnaHQgcm90YXRpb25hbCB3b2JibGUpXG4gICAgY29uc3Qgb2Zmc2V0WCA9IDAuMjQ7XG4gICAgY29uc3Qgb2Zmc2V0WSA9IE1BR19PRkZTRVRfUkFUSU8gKiBNYXRoLnNpbih0aGlzLnNwaW5BbmdsZSArIDAuNikgKiAwLjcyO1xuXG4gICAgcmV0dXJuIHsgb2Zmc2V0WCwgb2Zmc2V0WSwgYXhpc1gsIGF4aXNZLCB0dW1ibGVaIH07XG4gIH1cblxuICBwdWJsaWMgY2hlY2tTZWFzb25hbE1pbGVzdG9uZSgpOiB2b2lkIHtcbiAgICBjb25zdCB0ZWwgPSB0aGlzLmdldFRlbGVtZXRyeSgpO1xuICAgIGlmICghdGhpcy5wcm9ncmVzcy5zZWFzb25zTG9nZ2VkLmluY2x1ZGVzKHRlbC5zZWFzb25JZCkpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3Muc2Vhc29uc0xvZ2dlZC5wdXNoKHRlbC5zZWFzb25JZCk7XG4gICAgICB0aGlzLnByb2dyZXNzLnNjb3JlICs9IDc1O1xuICAgICAgdGhpcy5vblNjb3JlQ2hhbmdlPy4oKTtcbiAgICAgIHRoaXMub25Ub2FzdD8uKGBTZWFzb24gTG9nZ2VkOiAke3RlbC5zZWFzb25OYW1lfSAoKzc1IERhdGEpYCk7XG5cbiAgICAgIGlmICh0ZWwuc2Vhc29uSWQgPT09ICdzb3V0aF9zdW1tZXInIHx8IHRoaXMucHJvZ3Jlc3Muc2Vhc29uc0xvZ2dlZC5sZW5ndGggPj0gMikge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdwb2xhcl9zZWFzb25zJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmNoZWNrVW5sb2NrcygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZWNvcmRGaWVsZFRyYWNlKGxvY2FsRHg6IG51bWJlciwgbG9jYWxEeTogbnVtYmVyLCBwbGFuZXRSYWRpdXM6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGxvY2FsRHgsIGxvY2FsRHkpO1xuICAgIGNvbnN0IG5vcm1EaXN0ID0gZGlzdCAvIE1hdGgubWF4KHBsYW5ldFJhZGl1cywgMSk7XG4gICAgaWYgKG5vcm1EaXN0IDwgMC44IHx8IG5vcm1EaXN0ID4gNS40KSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIobG9jYWxEeSwgbG9jYWxEeCk7XG5cbiAgICAvLyBBdm9pZCBzcGFtbWluZyBzZW5zb3JzIHJpZ2h0IG9uIHRvcCBvZiBhbiBleGlzdGluZyBvbmVcbiAgICBjb25zdCB0b29DbG9zZSA9IHRoaXMuc2Vuc29ycy5zb21lKChzKSA9PiB7XG4gICAgICBjb25zdCBzeCA9IE1hdGguY29zKHMubG9jYWxBbmdsZSkgKiBzLmxvY2FsRGlzdDtcbiAgICAgIGNvbnN0IHN5ID0gTWF0aC5zaW4ocy5sb2NhbEFuZ2xlKSAqIHMubG9jYWxEaXN0O1xuICAgICAgY29uc3QgZHggPSBNYXRoLmNvcyhhbmdsZSkgKiBub3JtRGlzdCAtIHN4O1xuICAgICAgY29uc3QgZHkgPSBNYXRoLnNpbihhbmdsZSkgKiBub3JtRGlzdCAtIHN5O1xuICAgICAgcmV0dXJuIE1hdGguaHlwb3QoZHgsIGR5KSA8IDAuNzI7XG4gICAgfSk7XG5cbiAgICBpZiAodG9vQ2xvc2UpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGNsYW1wZWREaXN0ID0gTWF0aC5tYXgoMS4zNSwgTWF0aC5taW4oMy42LCBub3JtRGlzdCkpO1xuICAgIHRoaXMuc2Vuc29ycy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgbG9jYWxBbmdsZTogYW5nbGUsXG4gICAgICBsb2NhbERpc3Q6IGNsYW1wZWREaXN0LFxuICAgICAgcGhhc2VPZmZzZXQ6IHRoaXMuc3BpbkFuZ2xlLFxuICAgICAgcHVsc2U6IDBcbiAgICB9KTtcblxuICAgIC8vIEtlZXAgbWF4IDEwIHNlbnNvcnMgY2xlYW5seSBzcGFjZWRcbiAgICBpZiAodGhpcy5zZW5zb3JzLmxlbmd0aCA+IDEwKSB7XG4gICAgICB0aGlzLnNlbnNvcnMuc2hpZnQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnRyYWNlZEFyY3MucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIGhlbWlzcGhlcmU6IGxvY2FsRHkgPj0gMCA/IDEgOiAtMSxcbiAgICAgIHNoZWxsUmFkaXVzOiBNYXRoLm1heCgxLjcsIE1hdGgubWluKDMuOCwgY2xhbXBlZERpc3QgKiAxLjE1KSksXG4gICAgICBhemltdXRoOiBhbmdsZSxcbiAgICAgIHN0cmVuZ3RoOiAxXG4gICAgfSk7XG4gICAgaWYgKHRoaXMudHJhY2VkQXJjcy5sZW5ndGggPiAxNCkge1xuICAgICAgdGhpcy50cmFjZWRBcmNzLnNoaWZ0KCk7XG4gICAgfVxuXG4gICAgdGhpcy5wcm9ncmVzcy5zZW5zb3JzRGVwbG95ZWQgKz0gMTtcbiAgICBjb25zdCBwcmV2UGN0ID0gdGhpcy5wcm9ncmVzcy5tYWdNYXBwZWRQY3Q7XG4gICAgdGhpcy5wcm9ncmVzcy5tYWdNYXBwZWRQY3QgPSBNYXRoLm1pbigxMDAsIHRoaXMucHJvZ3Jlc3MubWFnTWFwcGVkUGN0ICsgMTQpO1xuICAgIHRoaXMucHJvZ3Jlc3Muc2NvcmUgKz0gNDU7XG4gICAgdGhpcy5vblNjb3JlQ2hhbmdlPy4oKTtcblxuICAgIGlmIChwcmV2UGN0ID09PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdjb3Jrc2NyZXdfZmllbGQnKTtcbiAgICB9IGVsc2UgaWYgKHByZXZQY3QgPCA1MCAmJiB0aGlzLnByb2dyZXNzLm1hZ01hcHBlZFBjdCA+PSA1MCkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnc29sYXJfd2luZCcpO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tVbmxvY2tzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2V0UmluZ1NjYW5uZXIoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucmluZ1NjYW5uZXIgPSBlbmFibGVkO1xuICAgIGlmIChlbmFibGVkICYmICF0aGlzLnByb2dyZXNzLnJpbmdTY2FubmVyVXNlZCkge1xuICAgICAgdGhpcy5wcm9ncmVzcy5yaW5nU2Nhbm5lclVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5wcm9ncmVzcy5zY29yZSArPSA2MDtcbiAgICAgIHRoaXMub25TY29yZUNoYW5nZT8uKCk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdkYXJrX3JpbmdzJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxhdW5jaFByb2JlKHR5cGU6IFByb2JlVHlwZSwgc3RhcnRYOiBudW1iZXIsIHN0YXJ0WTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLnByb2dyZXNzLnByb2Jlc1VubG9ja2VkW3R5cGVdKSB7XG4gICAgICB0aGlzLm9uVG9hc3Q/LignQ29tcGxldGUgbWFwcGluZyAmIHNlYXNvbmFsIGdvYWxzIHRvIHVubG9jayB0aGlzIHByb2JlIScpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGFscmVhZHlMYXVuY2hlZCA9IHRoaXMucHJvZ3Jlc3MucHJvYmVzTGF1bmNoZWRbdHlwZV07XG4gICAgdGhpcy5wcm9ncmVzcy5wcm9iZXNMYXVuY2hlZFt0eXBlXSA9IHRydWU7XG5cbiAgICBjb25zdCBvcmJpdFJhZGl1c01hcDogUmVjb3JkPFByb2JlVHlwZSwgbnVtYmVyPiA9IHtcbiAgICAgIG1ldGhhbmU6IDEuMzIsXG4gICAgICBzb2xhcjogMi4zNSxcbiAgICAgIG1hbnRsZTogMS43NVxuICAgIH07XG5cbiAgICAvLyBSZXBsYWNlIGV4aXN0aW5nIHByb2JlIG9mIHNhbWUgdHlwZSBpZiByZS1sYXVuY2hlZCBpbiBzYW5kYm94XG4gICAgdGhpcy5wcm9iZXMgPSB0aGlzLnByb2Jlcy5maWx0ZXIoKHApID0+IHAudHlwZSAhPT0gdHlwZSk7XG4gICAgdGhpcy5wcm9iZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIHR5cGUsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIG9yYml0QW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIG9yYml0UmFkaXVzOiBvcmJpdFJhZGl1c01hcFt0eXBlXSxcbiAgICAgIHN0YXJ0WCxcbiAgICAgIHN0YXJ0WSxcbiAgICAgIHNjYW5QdWxzZTogMCxcbiAgICAgIGNvbXBsZXRlZDogYWxyZWFkeUxhdW5jaGVkXG4gICAgfSk7XG5cbiAgICBpZiAoIWFscmVhZHlMYXVuY2hlZCkge1xuICAgICAgdGhpcy5wcm9ncmVzcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLm9uU2NvcmVDaGFuZ2U/LigpO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tVbmxvY2tzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY2hlY2tVbmxvY2tzKCk6IHZvaWQge1xuICAgIC8vIDEuIE1ldGhhbmUgQ2xvdWQgUHJvYmU6IDM1JSBtYWduZXRvc3BoZXJlIG1hcHBlZFxuICAgIGlmICghdGhpcy5wcm9ncmVzcy5wcm9iZXNVbmxvY2tlZC5tZXRoYW5lICYmIHRoaXMucHJvZ3Jlc3MubWFnTWFwcGVkUGN0ID49IDM1KSB7XG4gICAgICB0aGlzLnByb2dyZXNzLnByb2Jlc1VubG9ja2VkLm1ldGhhbmUgPSB0cnVlO1xuICAgICAgdGhpcy5vblVubG9jaz8uKCdtZXRoYW5lJyk7XG4gICAgICB0aGlzLm9uVG9hc3Q/LignVW5sb2NrZWQ6IE1ldGhhbmUgQ2xvdWQgUHJvYmUhJyk7XG4gICAgfVxuXG4gICAgLy8gMi4gU29sYXIgV2luZCBBbmFseXplcjogNjAlIG1hcHBlZCBBTkQgMisgc2Vhc29ucyBsb2dnZWRcbiAgICBpZiAoXG4gICAgICAhdGhpcy5wcm9ncmVzcy5wcm9iZXNVbmxvY2tlZC5zb2xhciAmJlxuICAgICAgdGhpcy5wcm9ncmVzcy5tYWdNYXBwZWRQY3QgPj0gNjAgJiZcbiAgICAgIHRoaXMucHJvZ3Jlc3Muc2Vhc29uc0xvZ2dlZC5sZW5ndGggPj0gMlxuICAgICkge1xuICAgICAgdGhpcy5wcm9ncmVzcy5wcm9iZXNVbmxvY2tlZC5zb2xhciA9IHRydWU7XG4gICAgICB0aGlzLm9uVW5sb2NrPy4oJ3NvbGFyJyk7XG4gICAgICB0aGlzLm9uVG9hc3Q/LignVW5sb2NrZWQ6IFNvbGFyIFdpbmQgQW5hbHl6ZXIhJyk7XG4gICAgfVxuXG4gICAgLy8gMy4gRGVlcCBJY2UtTWFudGxlIFNjYW5uZXI6IGJvdGggTWV0aGFuZSAmIFNvbGFyIHByb2JlcyBsYXVuY2hlZFxuICAgIGlmIChcbiAgICAgICF0aGlzLnByb2dyZXNzLnByb2Jlc1VubG9ja2VkLm1hbnRsZSAmJlxuICAgICAgdGhpcy5wcm9ncmVzcy5wcm9iZXNMYXVuY2hlZC5tZXRoYW5lICYmXG4gICAgICB0aGlzLnByb2dyZXNzLnByb2Jlc0xhdW5jaGVkLnNvbGFyXG4gICAgKSB7XG4gICAgICB0aGlzLnByb2dyZXNzLnByb2Jlc1VubG9ja2VkLm1hbnRsZSA9IHRydWU7XG4gICAgICB0aGlzLm9uVW5sb2NrPy4oJ21hbnRsZScpO1xuICAgICAgdGhpcy5vblRvYXN0Py4oJ1VubG9ja2VkOiBEZWVwIEljZS1NYW50bGUgU2Nhbm5lciEnKTtcbiAgICB9XG5cbiAgICAvLyBNaXNzaW9uIENvbXBsZXRlIGNlbGVicmF0aW9uXG4gICAgY29uc3QgYWxsUHJvYmVzRG9uZSA9XG4gICAgICB0aGlzLnByb2dyZXNzLnByb2Jlc0xhdW5jaGVkLm1ldGhhbmUgJiZcbiAgICAgIHRoaXMucHJvZ3Jlc3MucHJvYmVzTGF1bmNoZWQuc29sYXIgJiZcbiAgICAgIHRoaXMucHJvZ3Jlc3MucHJvYmVzTGF1bmNoZWQubWFudGxlO1xuXG4gICAgaWYgKFxuICAgICAgYWxsUHJvYmVzRG9uZSAmJlxuICAgICAgdGhpcy5wcm9ncmVzcy5tYWdNYXBwZWRQY3QgPj0gODAgJiZcbiAgICAgIHRoaXMucHJvZ3Jlc3Muc2Vhc29uc0xvZ2dlZC5sZW5ndGggPj0gMyAmJlxuICAgICAgIXRoaXMucHJvZ3Jlc3MubWlzc2lvbkNvbXBsZXRlU2hvd25cbiAgICApIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3MubWlzc2lvbkNvbXBsZXRlU2hvd24gPSB0cnVlO1xuICAgICAgdGhpcy5wcm9ncmVzcy5zY29yZSArPSAyNTA7XG4gICAgICB0aGlzLm9uU2NvcmVDaGFuZ2U/LigpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnbWlzc2lvbl9jb21wbGV0ZScpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50T2JqZWN0aXZlVGV4dCgpOiBzdHJpbmcge1xuICAgIGlmICh0aGlzLnByb2dyZXNzLm1hZ01hcHBlZFBjdCA8IDM1KSB7XG4gICAgICByZXR1cm4gYFRyYWNlIFVyYW51cydzIGNvcmtzY3JldyBtYWduZXRpYyBmaWVsZCAoJHt0aGlzLnByb2dyZXNzLm1hZ01hcHBlZFBjdH0lIC8gMzUlKWA7XG4gICAgfVxuICAgIGlmICghdGhpcy5wcm9ncmVzcy5wcm9iZXNMYXVuY2hlZC5tZXRoYW5lKSB7XG4gICAgICByZXR1cm4gJ1NlbGVjdCBNZXRoYW5lIFByb2JlICYgdGFwIFVyYW51cyB0byBsYXVuY2ghJztcbiAgICB9XG4gICAgaWYgKHRoaXMucHJvZ3Jlc3Muc2Vhc29uc0xvZ2dlZC5sZW5ndGggPCAyKSB7XG4gICAgICByZXR1cm4gJ1NjcnViIG9yIGp1bXAgdG8gRXF1aW5veCAvIFMuIFN1bW1lciB0byBsb2cgMiBzZWFzb25zJztcbiAgICB9XG4gICAgaWYgKHRoaXMucHJvZ3Jlc3MubWFnTWFwcGVkUGN0IDwgNjApIHtcbiAgICAgIHJldHVybiBgTWFwIG1vcmUgbWFnbmV0aWMgZmllbGQgbGluZXMgKCR7dGhpcy5wcm9ncmVzcy5tYWdNYXBwZWRQY3R9JSAvIDYwJSlgO1xuICAgIH1cbiAgICBpZiAoIXRoaXMucHJvZ3Jlc3MucHJvYmVzTGF1bmNoZWQuc29sYXIpIHtcbiAgICAgIHJldHVybiAnU2VsZWN0IFNvbGFyIEFuYWx5emVyICYgdGFwIFVyYW51cyB0byBsYXVuY2ghJztcbiAgICB9XG4gICAgaWYgKCF0aGlzLnByb2dyZXNzLnByb2Jlc0xhdW5jaGVkLm1hbnRsZSkge1xuICAgICAgcmV0dXJuICdTZWxlY3QgSWNlIFNjYW5uZXIgJiB0YXAgVXJhbnVzIHRvIHNjYW4gdGhlIGludGVyaW9yISc7XG4gICAgfVxuICAgIGlmICh0aGlzLnByb2dyZXNzLnNlYXNvbnNMb2dnZWQubGVuZ3RoIDwgMyB8fCB0aGlzLnByb2dyZXNzLm1hZ01hcHBlZFBjdCA8IDgwKSB7XG4gICAgICByZXR1cm4gJ09ic2VydmUgYWxsIDMgc2Vhc29uYWwgcGhhc2VzICYgbWFwIDgwJSBvZiB0aGUgZmllbGQhJztcbiAgICB9XG4gICAgcmV0dXJuICdNYXN0ZXIgU2NpZW50aXN0ISBFeHBsb3JlIGZyZWVseSBvciBjaGVjayB0aGUgRmllbGQgR3VpZGUuJztcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucHJvZ3Jlc3MuY29uY2VwdHNTZWVuLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMucHJvZ3Jlc3MuY29uY2VwdHNTZWVuLnB1c2goaWQpO1xuICAgIHRoaXMub25Db25jZXB0VHJpZ2dlcj8uKGlkKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENvbmNlcHRDYXJkRGF0YSwgQ29uY2VwdElkLCBQcm9iZVR5cGUsIFR1dG9yaWFsU3RlcERhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwRGF0YVtdID0gW1xuICB7XG4gICAgc3RlcDogMSxcbiAgICB0b3RhbDogNCxcbiAgICBraWNrZXI6ICdNaXNzaW9uIEJyaWVmaW5nIDEvNCcsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIFVyYW51czogVGhlIFNpZGV3YXlzIEljZSBHaWFudCcsXG4gICAgYm9keTogJ0JpbGxpb25zIG9mIHllYXJzIGFnbywgYSBjb2xvc3NhbCBwcm90b3BsYW5ldCBzbGFtbWVkIGludG8geW91bmcgVXJhbnVzIGFuZCBrbm9ja2VkIGl0IG9udG8gaXRzIHNpZGUhIFdoaWxlIEVhcnRoIHRpbHRzIGF0IDIzLjVcdTAwQjAsIFVyYW51cyB0aWx0cyBhdCBhbiBleHRyZW1lIDk4XHUwMEIwXHUyMDE0c28gaXQgcm9sbHMgYXJvdW5kIHRoZSBTdW4gbGlrZSBhIGJhcnJlbC4nLFxuICAgIGNhbGxvdXQ6ICdMb29rIGF0IHRoZSBnbG93aW5nIE5cdTIwMTNTIGFycm93IHBhc3NpbmcgdGhyb3VnaCBVcmFudXMuIFRoYXQgaXMgaXRzIHNpZGV3YXlzIHNwaW4gYXhpcyEnLFxuICAgIHZvY2FiOiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdBeGlhbCBUaWx0JyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ1RoZSBhbmdsZSBhIHBsYW5ldCBsZWFucyBvdmVyIGFzIGl0IHNwaW5zLCBsaWtlIGEgdGlsdGVkIHNwaW5uaW5nIHRvcC4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXJtOiAnSWNlIEdpYW50JyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0EgZ2lhbnQgcGxhbmV0IG1hZGUgbW9zdGx5IG9mIGRlbnNlLCBzbHVzaHkgd2F0ZXIsIGFtbW9uaWEsIGFuZCBtZXRoYW5lIGljZXMuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgYWN0aW9uTGFiZWw6ICdOZXh0OiA4NC1ZZWFyIFNlYXNvbnMnXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAyLFxuICAgIHRvdGFsOiA0LFxuICAgIGtpY2tlcjogJ01pc3Npb24gQnJpZWZpbmcgMi80JyxcbiAgICB0aXRsZTogJzg0LVllYXIgT3JiaXQgJiA0Mi1ZZWFyIFBvbGFyIFNlYXNvbnMnLFxuICAgIGJvZHk6ICdVcmFudXMgdGFrZXMgODQgRWFydGggeWVhcnMgdG8gY2lyY2xlIHRoZSBTdW4gb25jZS4gQmVjYXVzZSBpdCBzdGF5cyB0aXBwZWQgc2lkZXdheXMgdGhlIHdob2xlIHdheSBhcm91bmQsIGl0cyBOb3J0aCBQb2xlIGZhY2VzIHRoZSBTdW4gZm9yIDQyIHN0cmFpZ2h0IHllYXJzIG9mIGRheWxpZ2h0LCB0aGVuIHBsdW5nZXMgaW50byA0MiB5ZWFycyBvZiBwaXRjaC1ibGFjayB3aW50ZXIhJyxcbiAgICBjYWxsb3V0OiAnVXNlIHRoZSBib3R0b20gVGltZSBCYXIgKDF4LCA1eCwgMjB4LCBTY3J1YmJlciwgb3IgTi4gU3VtbWVyIC8gRXF1aW5veCAvIFMuIFN1bW1lciBidXR0b25zKSB0byB3YXRjaCBzdW5saWdodCBzaGlmdCBhY3Jvc3MgdGhlIHBvbGVzLicsXG4gICAgdm9jYWI6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1NvbHN0aWNlJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ1RoZSBwb2ludCBpbiBvcmJpdCB3aGVuIG9uZSBwb2xlIGxlYW5zIGRpcmVjdGx5IHRvd2FyZCB0aGUgU3VuIGZvciBjb250aW51b3VzIGRheWxpZ2h0LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdFcXVpbm94JyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ1doZW4gdGhlIFN1biBzaGluZXMgZGlyZWN0bHkgb3ZlciB0aGUgZXF1YXRvciwgZ2l2aW5nIHRoZSB3aG9sZSBwbGFuZXQgcmFwaWQgMTctaG91ciBkYXlzIGFuZCBuaWdodHMuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgYWN0aW9uTGFiZWw6ICdOZXh0OiBDb3Jrc2NyZXcgRmllbGQnXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAzLFxuICAgIHRvdGFsOiA0LFxuICAgIGtpY2tlcjogJ01pc3Npb24gQnJpZWZpbmcgMy80JyxcbiAgICB0aXRsZTogJ01hcCB0aGUgVHVtYmxpbmcgQ29ya3NjcmV3IE1hZ25ldG9zcGhlcmUnLFxuICAgIGJvZHk6ICdVcmFudXMgaGFzIG9uZSBvZiB0aGUgd2lsZGVzdCBtYWduZXRpYyBmaWVsZHMgaW4gdGhlIHNvbGFyIHN5c3RlbTogaXQgaXMgdGlsdGVkIDU5XHUwMEIwIGZyb20gdGhlIHNwaW4gYXhpcyBBTkQgcHVzaGVkIG9mZi1jZW50ZXIhIEFzIFVyYW51cyBzcGlucywgaXRzIG1hZ25ldGljIGZpZWxkIHR1bWJsZXMgZW5kLW92ZXItZW5kIGFuZCB0d2lzdHMgaW50byBhIGdpYW50IGNvcmtzY3Jldy4nLFxuICAgIGNhbGxvdXQ6ICdUYXAgb3IgZHJhZyBhcm91bmQgVXJhbnVzIHdpdGggdGhlIEZpZWxkIFRyYWNlciB0b29sIHRvIGRlcGxveSBtYWduZXRpYyBidW95cyBhbmQgdHJhY2UgdGhlIGNvcmtzY3JldyBmaWVsZCBsaW5lcyEnLFxuICAgIHZvY2FiOiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdNYWduZXRvc3BoZXJlJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0FuIGludmlzaWJsZSBtYWduZXRpYyBidWJibGUgYXJvdW5kIGEgcGxhbmV0IHRoYXQgZGVmbGVjdHMgY2hhcmdlZCBwYXJ0aWNsZXMgZnJvbSB0aGUgU3VuLidcbiAgICAgIH1cbiAgICBdLFxuICAgIGFjdGlvbkxhYmVsOiAnTmV4dDogUmluZ3MgJiBQcm9iZXMnXG4gIH0sXG4gIHtcbiAgICBzdGVwOiA0LFxuICAgIHRvdGFsOiA0LFxuICAgIGtpY2tlcjogJ01pc3Npb24gQnJpZWZpbmcgNC80JyxcbiAgICB0aXRsZTogJ0RhcmsgUmluZ3MgJiBSZWFsLVdvcmxkIEF0bW9zcGhlcmljIFByb2JlcycsXG4gICAgYm9keTogJ1VyYW51cyBpcyBjaXJjbGVkIGJ5IDEzIG5hcnJvdywgY2hhcmNvYWwtZGFyayByaW5ncyB0aGF0IHN0YW5kIHZlcnRpY2FsbHkgYmVjYXVzZSBvZiBpdHMgc2lkZXdheXMgdGlsdC4gVG9nZ2xlIFJpbmcgU2NhbiBhbnl0aW1lIHRvIGlsbHVtaW5hdGUgdGhlbSEgTWFwcGluZyB0aGUgbWFnbmV0aWMgZmllbGQgYW5kIGxvZ2dpbmcgc2Vhc29ucyB1bmxvY2tzIDMgc2NpZW50aWZpYyBwcm9iZXMgdG8gbGF1bmNoLicsXG4gICAgY2FsbG91dDogJ1lvdXIgZ29hbDogTWFwIDgwJSsgb2YgdGhlIGNvcmtzY3JldyBmaWVsZCwgb2JzZXJ2ZSBhbGwgMyBzZWFzb25hbCBwaGFzZXMsIGFuZCBsYXVuY2ggYWxsIDMgYXRtb3NwaGVyaWMgcHJvYmVzIScsXG4gICAgdm9jYWI6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ0F0bW9zcGhlcmljIFByb2JlJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0Egcm9ib3RpYyBzcGFjZWNyYWZ0IHRoYXQgZGl2ZXMgaW50byBvciBvcmJpdHMgYSBwbGFuZXQgdG8gbWVhc3VyZSBjbG91ZHMsIHdpbmQsIGFuZCB0ZW1wZXJhdHVyZS4nXG4gICAgICB9XG4gICAgXSxcbiAgICBhY3Rpb25MYWJlbDogJ0JlZ2luIEV4cGxvcmF0aW9uJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRDYXJkRGF0YT4gPSB7XG4gIGF4aWFsX3RpbHQ6IHtcbiAgICBpZDogJ2F4aWFsX3RpbHQnLFxuICAgIGtpY2tlcjogJ1BsYW5ldGFyeSBTY2llbmNlJyxcbiAgICB0aXRsZTogJzk4XHUwMEIwIFNpZGV3YXlzIEF4aWFsIFRpbHQnLFxuICAgIGJvZHk6ICdVbmxpa2UgRWFydGggb3IgSnVwaXRlciwgVXJhbnVzIHNwaW5zIGFsbW9zdCBjb21wbGV0ZWx5IG9uIGl0cyBzaWRlLiBTY2llbnRpc3RzIGJlbGlldmUgb25lIG9yIG1vcmUgRWFydGgtc2l6ZWQgcHJvdG9wbGFuZXRzIGNvbGxpZGVkIHdpdGggVXJhbnVzIGVhcmx5IGluIHNvbGFyIHN5c3RlbSBoaXN0b3J5LCBrbm9ja2luZyBpdHMgc3BpbiBheGlzIG92ZXIgdG8gOTggZGVncmVlcy4nLFxuICAgIGNhbGxvdXQ6ICdCZWNhdXNlIGl0cyB0aWx0IGlzIHBhc3QgOTBcdTAwQjAsIFVyYW51cyB0ZWNobmljYWxseSBzcGlucyBiYWNrd2FyZCAocmV0cm9ncmFkZSkgY29tcGFyZWQgdG8gbW9zdCBwbGFuZXRzIScsXG4gICAgdm9jYWI6IFtcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1JldHJvZ3JhZGUgU3BpbicsXG4gICAgICAgIGRlZmluaXRpb246ICdTcGlubmluZyBpbiB0aGUgb3Bwb3NpdGUgZGlyZWN0aW9uIGZyb20gbW9zdCBvdGhlciBwbGFuZXRzIGluIHRoZSBzb2xhciBzeXN0ZW0uJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcbiAgcG9sYXJfc2Vhc29uczoge1xuICAgIGlkOiAncG9sYXJfc2Vhc29ucycsXG4gICAga2lja2VyOiAnU2Vhc29uYWwgTWlsZXN0b25lIExvZ2dlZCcsXG4gICAgdGl0bGU6ICc0MiBZZWFycyBvZiBTdW4sIDQyIFllYXJzIG9mIE5pZ2h0JyxcbiAgICBib2R5OiAnQXQgVXJhbnVzXHUyMDE5cyBzb2xzdGljZXMsIG9uZSBwb2xlIHN0YXJlcyBhbG1vc3Qgc3RyYWlnaHQgYXQgdGhlIFN1biBmb3IgNDIgRWFydGggeWVhcnMgd2hpbGUgdGhlIG9wcG9zaXRlIHBvbGUgc3RheXMgaW4gdG90YWwgZGFya25lc3MuIFN1cnByaXNpbmdseSwgdGhlIHBvbGVzIGFjdHVhbGx5IHJlY2VpdmUgc2xpZ2h0bHkgbW9yZSB0b3RhbCBzdW5saWdodCBvdmVyIGFuIDg0LXllYXIgb3JiaXQgdGhhbiB0aGUgZXF1YXRvciBkb2VzIScsXG4gICAgY2FsbG91dDogJ1dhdGNoIHRoZSBTb2xhciBUZWxlbWV0cnkgcGFuZWwgYXMgeW91IGp1bXAgYmV0d2VlbiBOb3J0aCBTdW1tZXIsIEVxdWlub3gsIGFuZCBTb3V0aCBTdW1tZXIuJyxcbiAgICB2b2NhYjogW1xuICAgICAge1xuICAgICAgICB0ZXJtOiAnUG9sYXIgTmlnaHQnLFxuICAgICAgICBkZWZpbml0aW9uOiAnQSBsb25nIHN0cmV0Y2ggb2YgZGFya25lc3Mgd2hlbiBhIHBvbGUgbGVhbnMgYXdheSBmcm9tIHRoZSBTdW4gYW5kIG5ldmVyIHNlZXMgc3VucmlzZS4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXJtOiAnU29sYXIgSWxsdW1pbmF0aW9uJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0hvdyBtdWNoIGRpcmVjdCBzdW5saWdodCBoaXRzIGEgcmVnaW9uIG9mIGEgcGxhbmV0XHUyMDE5cyBzdXJmYWNlIG9yIGNsb3VkIHRvcHMuJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcbiAgY29ya3NjcmV3X2ZpZWxkOiB7XG4gICAgaWQ6ICdjb3Jrc2NyZXdfZmllbGQnLFxuICAgIGtpY2tlcjogJ01hZ25ldG9zcGhlcmUgRGlzY292ZXJ5JyxcbiAgICB0aXRsZTogJ1RoZSBUdW1ibGluZyBDb3Jrc2NyZXcgTWFnbmV0b3NwaGVyZScsXG4gICAgYm9keTogJ05pY2UgdHJhY2UhIFVyYW51c1x1MjAxOXMgbWFnbmV0aWMgZmllbGQgaXMgdGlsdGVkIDU5XHUwMEIwIGZyb20gaXRzIHNwaW4gYXhpcyBhbmQgc2hpZnRlZCBvbmUtdGhpcmQgb2YgdGhlIHdheSBvZmYtY2VudGVyLiBBcyB0aGUgcGxhbmV0IHNwaW5zIGV2ZXJ5IDE3LjIgaG91cnMsIHRoZSBtYWduZXRpYyBmaWVsZCB3b2JibGVzIHdpbGRseSwgdHdpc3RpbmcgZG93bnN0cmVhbSBpbnRvIGEgY29ya3NjcmV3IHNwaXJhbC4nLFxuICAgIGNhbGxvdXQ6ICdTd2l0Y2ggdG8gQ2xvc2UtVXAgdmlldyB0byB3YXRjaCB0aGUgb2ZmLWNlbnRlciBtYWduZXRpYyBkaXBvbGUgdHVtYmxlIGluIHJlYWwgdGltZSEnLFxuICAgIHZvY2FiOiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdNYWduZXRpYyBEaXBvbGUnLFxuICAgICAgICBkZWZpbml0aW9uOiAnQSBtYWduZXRpYyBmaWVsZCB3aXRoIGEgTm9ydGggYW5kIFNvdXRoIHBvbGUsIGxpa2UgYSBnaWFudCBiYXIgbWFnbmV0IGluc2lkZSBhIHBsYW5ldC4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXJtOiAnU2FsdHkgT2NlYW4gRHluYW1vJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ1NjaWVudGlzdHMgdGhpbmsgVXJhbnVzXHUyMDE5cyB3ZWlyZCBmaWVsZCBpcyBnZW5lcmF0ZWQgaW4gYSBzaGFsbG93LCBlbGVjdHJpY2FsbHkgY29uZHVjdGluZyBpY3ktd2F0ZXIgbGF5ZXIgcmF0aGVyIHRoYW4gaXRzIGRlZXAgY29yZS4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICBzb2xhcl93aW5kOiB7XG4gICAgaWQ6ICdzb2xhcl93aW5kJyxcbiAgICBraWNrZXI6ICdTcGFjZSBXZWF0aGVyJyxcbiAgICB0aXRsZTogJ1NvbGFyIFdpbmQgRGVmbGVjdGlvbiAmIEJvdyBTaG9jaycsXG4gICAgYm9keTogJ1RoZSBTdW4gY29uc3RhbnRseSBibG93cyBhIGZhc3Qgc3RyZWFtIG9mIGNoYXJnZWQgcGFydGljbGVzIGNhbGxlZCB0aGUgc29sYXIgd2luZC4gV2hlbiB0aGF0IHN0cmVhbSBoaXRzIFVyYW51c1x1MjAxOXMgdHVtYmxpbmcgY29ya3NjcmV3IG1hZ25ldG9zcGhlcmUsIHRoZSBtYWduZXRpYyBmaWVsZCBkZWZsZWN0cyB0aGUgcGFydGljbGVzIGFyb3VuZCBhIGN1cnZlZCBzaGllbGQgY2FsbGVkIGEgYm93IHNob2NrXHUyMDE0b3BlbmluZyBhbmQgY2xvc2luZyBsaWtlIGEgY29zbWljIHN3aXRjaCBldmVyeSBkYXkhJyxcbiAgICBjYWxsb3V0OiAnUmVhbC13b3JsZCBjb25uZWN0aW9uOiBTcGFjZSB3ZWF0aGVyIHNjaWVudGlzdHMgc3R1ZHkgcGxhbmV0YXJ5IG1hZ25ldG9zcGhlcmVzIHRvIHByb3RlY3Qgc2F0ZWxsaXRlcyBhbmQgYXN0cm9uYXV0cyBmcm9tIHJhZGlhdGlvbi4nLFxuICAgIHZvY2FiOiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdTb2xhciBXaW5kJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0Egc3RlYWR5IGJyZWV6ZSBvZiBpbnZpc2libGUsIGVsZWN0cmljYWxseSBjaGFyZ2VkIHBhcnRpY2xlcyBzdHJlYW1pbmcgb3V0d2FyZCBmcm9tIHRoZSBTdW4uJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ0JvdyBTaG9jaycsXG4gICAgICAgIGRlZmluaXRpb246ICdUaGUgY3VydmVkIGZyb250IGJvdW5kYXJ5IHdoZXJlIGEgcGxhbmV0XHUyMDE5cyBtYWduZXRpYyBmaWVsZCBzbG93cyBkb3duIGFuZCBiZW5kcyB0aGUgaW5jb21pbmcgc29sYXIgd2luZC4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICBkYXJrX3JpbmdzOiB7XG4gICAgaWQ6ICdkYXJrX3JpbmdzJyxcbiAgICBraWNrZXI6ICdSaW5nIFNjYW5uZXIgQWN0aXZlJyxcbiAgICB0aXRsZTogJ0ZhaW50IFZlcnRpY2FsIERhcmsgUmluZ3MnLFxuICAgIGJvZHk6ICdVcmFudXMgaGFzIDEzIG5hcnJvdywgZGVsaWNhdGUgcmluZ3MgbWFkZSBvZiBib3VsZGVyLXNpemVkIGNodW5rcyBvZiBpY2UgY29hdGVkIGluIGRhcmssIGNhcmJvbi1yaWNoIGR1c3RcdTIwMTRtYWtpbmcgdGhlbSBhbG1vc3QgYXMgZGFyayBhcyBjaGFyY29hbCEgQmVjYXVzZSB0aGV5IG9yYml0IGFyb3VuZCBVcmFudXNcdTIwMTlzIHRpbHRlZCBlcXVhdG9yLCB0aGV5IHN0YW5kIG5lYXJseSB2ZXJ0aWNhbC4nLFxuICAgIGNhbGxvdXQ6ICdSZWFsLXdvcmxkIGRpc2NvdmVyeTogQXN0cm9ub21lcnMgZmlyc3QgZGlzY292ZXJlZCBVcmFudXNcdTIwMTlzIHJpbmdzIGluIDE5Nzcgd2hlbiB0aGV5IHdhdGNoZWQgYSBkaXN0YW50IHN0YXIgYmxpbmsgb3V0IGFzIHRoZSByaW5ncyBwYXNzZWQgaW4gZnJvbnQgb2YgaXQhJyxcbiAgICB2b2NhYjogW1xuICAgICAge1xuICAgICAgICB0ZXJtOiAnT2NjdWx0YXRpb24nLFxuICAgICAgICBkZWZpbml0aW9uOiAnV2hlbiBhIHBsYW5ldCBvciBpdHMgcmluZ3MgcGFzcyBpbiBmcm9udCBvZiBhIGJhY2tncm91bmQgc3RhciwgYnJpZWZseSBkaW1taW5nIGl0cyBsaWdodC4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICBwcm9iZV9tZXRoYW5lOiB7XG4gICAgaWQ6ICdwcm9iZV9tZXRoYW5lJyxcbiAgICBraWNrZXI6ICdQcm9iZSBEZXBsb3llZDogTWV0aGFuZSBDbG91ZCBQcm9iZScsXG4gICAgdGl0bGU6ICdXaHkgSXMgVXJhbnVzIFBhbGUgQ3lhbj8nLFxuICAgIGJvZHk6ICdZb3VyIE1ldGhhbmUgQ2xvdWQgUHJvYmUgZG92ZSBpbnRvIHRoZSB1cHBlciBhdG1vc3BoZXJlISBTdW5saWdodCBib3VuY2VzIG9mZiBpY3kgY2xvdWRzIGJlbG93IGEgbGF5ZXIgb2YgbWV0aGFuZSBnYXMuIE1ldGhhbmUgYWJzb3JicyByZWQgbGlnaHQgYW5kIHJlZmxlY3RzIHBhbGUgYmx1ZS1jeWFuIGxpZ2h0IGJhY2sgaW50byBzcGFjZVx1MjAxNGdpdmluZyBVcmFudXMgaXRzIHNlcmVuZSBhcXVhbWFyaW5lIGdsb3cuJyxcbiAgICBjYWxsb3V0OiAnUmVhbC13b3JsZCB3b3JrZmxvdzogUGxhbmV0YXJ5IHNjaWVudGlzdHMgdXNlIHNwZWN0cm9tZXRlcnMgb24gcHJvYmVzIHRvIGlkZW50aWZ5IGdhc2VzIGJ5IHRoZSBleGFjdCBjb2xvcnMgb2YgbGlnaHQgdGhleSBhYnNvcmIuJyxcbiAgICB2b2NhYjogW1xuICAgICAge1xuICAgICAgICB0ZXJtOiAnTWV0aGFuZSAoQ0hcdTIwODQpJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0EgbmF0dXJhbCBnYXMgaW4gVXJhbnVzXHUyMDE5cyBhdG1vc3BoZXJlIHRoYXQgc29ha3MgdXAgcmVkIHN1bmxpZ2h0LCBsZWF2aW5nIGN5YW4gYW5kIGJsdWUuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGVybTogJ1NwZWN0cm9tZXRlcicsXG4gICAgICAgIGRlZmluaXRpb246ICdBIHNjaWVudGlmaWMgaW5zdHJ1bWVudCB0aGF0IHNwbGl0cyBsaWdodCBpbnRvIGNvbG9ycyB0byBtZWFzdXJlIHdoYXQgYW4gYXRtb3NwaGVyZSBpcyBtYWRlIG9mLidcbiAgICAgIH1cbiAgICBdXG4gIH0sXG4gIHByb2JlX3NvbGFyOiB7XG4gICAgaWQ6ICdwcm9iZV9zb2xhcicsXG4gICAga2lja2VyOiAnUHJvYmUgRGVwbG95ZWQ6IFNvbGFyIFdpbmQgQW5hbHl6ZXInLFxuICAgIHRpdGxlOiAnTWVhc3VyaW5nIHRoZSBNYWduZXRvdGFpbCBDb3Jrc2NyZXcnLFxuICAgIGJvZHk6ICdZb3VyIFNvbGFyIFdpbmQgQW5hbHl6ZXIgaXMgbm93IG9yYml0aW5nIG91dHNpZGUgdGhlIGJvdyBzaG9jayEgSXQgbWVhc3VyZXMgaG93IHRoZSA1OVx1MDBCMC10aWx0ZWQgbWFnbmV0aWMgZmllbGQgdHdpc3RzIHRoZSBzb2xhciB3aW5kIGludG8gYSBzcGlyYWxpbmcgdGFpbCBtaWxsaW9ucyBvZiBraWxvbWV0ZXJzIGxvbmdcdTIwMTRjcmVhdGluZyBmbGlja2VyaW5nIHBvbGFyIGF1cm9yYXMgaW4gdW5leHBlY3RlZCBwbGFjZXMuJyxcbiAgICBjYWxsb3V0OiAnUmVhbC13b3JsZCBtaXNzaW9uOiBPbmx5IG9uZSBzcGFjZWNyYWZ0XHUyMDE0Vm95YWdlciAyIGluIDE5ODZcdTIwMTRoYXMgZXZlciBmbG93biBwYXN0IFVyYW51cy4gTkFTQSBoYXMgcHJpb3JpdGl6ZWQgYSBmdXR1cmUgVXJhbnVzIE9yYml0ZXIgYW5kIFByb2JlIG1pc3Npb24hJyxcbiAgICB2b2NhYjogW1xuICAgICAge1xuICAgICAgICB0ZXJtOiAnTWFnbmV0b21ldGVyJyxcbiAgICAgICAgZGVmaW5pdGlvbjogJ0Egc2Vuc2l0aXZlIGNvbXBhc3MtbGlrZSBzZW5zb3Igb24gYSBzcGFjZWNyYWZ0IHRoYXQgbWVhc3VyZXMgbWFnbmV0aWMgZmllbGQgc3RyZW5ndGggYW5kIGRpcmVjdGlvbi4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICBwcm9iZV9tYW50bGU6IHtcbiAgICBpZDogJ3Byb2JlX21hbnRsZScsXG4gICAga2lja2VyOiAnUHJvYmUgRGVwbG95ZWQ6IERlZXAgSWNlLU1hbnRsZSBTY2FubmVyJyxcbiAgICB0aXRsZTogJ0luc2lkZSB0aGUgU2x1c2h5IEljZSBHaWFudCcsXG4gICAgYm9keTogJ1lvdXIgRGVlcCBJY2UtTWFudGxlIFNjYW5uZXIgcGVlcmVkIGJlbmVhdGggdGhlIHBhbGUgY2xvdWRzIHVzaW5nIGdyYXZpdHkgYW5kIHJhZGlvIHdhdmVzISBVbmxpa2UgZ2FzIGdpYW50cyBKdXBpdGVyIGFuZCBTYXR1cm4sIG1vc3Qgb2YgVXJhbnVzXHUyMDE5cyBtYXNzIGlzIGEgaG90LCBkZW5zZSwgaGlnaC1wcmVzc3VyZSBvY2VhbiBvZiB3YXRlciwgYW1tb25pYSwgYW5kIG1ldGhhbmUgXCJpY2VzXCIgc3dpcmxpbmcgYWJvdmUgYSByb2NreSBjb3JlLicsXG4gICAgY2FsbG91dDogJ1JlYWwtd29ybGQgY29ubmVjdGlvbjogUmFkaW8gc2NpZW5jZSB0cmFja3MgdGlueSBzaGlmdHMgaW4gYSBzcGFjZWNyYWZ0XHUyMDE5cyBzaWduYWwgdG8gbWFwIGEgcGxhbmV0XHUyMDE5cyBoaWRkZW4gaW50ZXJpb3Igd2l0aG91dCBkcmlsbGluZy4nLFxuICAgIHZvY2FiOiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdTdXBlcmlvbmljIEljZScsXG4gICAgICAgIGRlZmluaXRpb246ICdXYXRlciBjb21wcmVzc2VkIHNvIHRpZ2h0bHkgaW5zaWRlIGljZSBnaWFudHMgdGhhdCBpdCBzdGF5cyBob3QgYW5kIGVsZWN0cmljYWxseSBjb25kdWN0aXZlXHUyMDE0aGVscGluZyBwb3dlciB0aGUgbWFnbmV0aWMgZmllbGQhJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcbiAgbWlzc2lvbl9jb21wbGV0ZToge1xuICAgIGlkOiAnbWlzc2lvbl9jb21wbGV0ZScsXG4gICAga2lja2VyOiAnTWlzc2lvbiBDb21wbGV0ZScsXG4gICAgdGl0bGU6ICdJY2UtR2lhbnQgUGxhbmV0YXJ5IFNjaWVudGlzdCEnLFxuICAgIGJvZHk6ICdPdXRzdGFuZGluZyB3b3JrISBZb3UgdHJhY2tlZCBVcmFudXMgYWNyb3NzIGl0cyBleHRyZW1lIDg0LXllYXIgc2lkZXdheXMgc2Vhc29ucywgbWFwcGVkIGl0cyB0dW1ibGluZyBjb3Jrc2NyZXcgbWFnbmV0b3NwaGVyZSwgc2Nhbm5lZCBpdHMgdmVydGljYWwgZGFyayByaW5ncywgYW5kIGRlcGxveWVkIGFsbCB0aHJlZSByZWFsLXdvcmxkIGF0bW9zcGhlcmljIHByb2Jlcy4nLFxuICAgIGNhbGxvdXQ6ICdGZWVsIGZyZWUgdG8ga2VlcCBleHBlcmltZW50aW5nIGluIFNhbmRib3ggTW9kZVx1MjAxNHNjcnViIHRocm91Z2ggYWxsIDg0IHllYXJzLCB6b29tIGludG8gQ2xvc2UtVXAgdmlldywgb3Igb3BlbiB0aGUgRmllbGQgR3VpZGUgYW55dGltZSEnLFxuICAgIHZvY2FiOiBbXG4gICAgICB7XG4gICAgICAgIHRlcm06ICdLZXkgVGFrZWF3YXknLFxuICAgICAgICBkZWZpbml0aW9uOiAnOThcdTAwQjAgYXhpYWwgdGlsdCA9IDQyLXllYXIgcG9sYXIgc2Vhc29uczsgNTlcdTAwQjAgb2ZmLWNlbnRlciBtYWduZXRpYyBkaXBvbGUgPSB0dW1ibGluZyBjb3Jrc2NyZXcgbWFnbmV0b3NwaGVyZS4nXG4gICAgICB9XG4gICAgXVxuICB9XG59O1xuXG5leHBvcnQgY29uc3QgUFJPQkVfU1BFQ1M6IFJlY29yZDxcbiAgUHJvYmVUeXBlLFxuICB7IG5hbWU6IHN0cmluZzsgc2hvcnROYW1lOiBzdHJpbmc7IHVubG9ja0hpbnQ6IHN0cmluZzsgY29uY2VwdElkOiBDb25jZXB0SWQ7IHRleHR1cmVLZXk6IHN0cmluZyB9XG4+ID0ge1xuICBtZXRoYW5lOiB7XG4gICAgbmFtZTogJ01ldGhhbmUgQ2xvdWQgUHJvYmUnLFxuICAgIHNob3J0TmFtZTogJ01ldGhhbmUgUHJvYmUnLFxuICAgIHVubG9ja0hpbnQ6ICdNYXAgMzUlIGZpZWxkJyxcbiAgICBjb25jZXB0SWQ6ICdwcm9iZV9tZXRoYW5lJyxcbiAgICB0ZXh0dXJlS2V5OiAncHJvYmVfbWV0aGFuZSdcbiAgfSxcbiAgc29sYXI6IHtcbiAgICBuYW1lOiAnU29sYXIgV2luZCBBbmFseXplcicsXG4gICAgc2hvcnROYW1lOiAnU29sYXIgQW5hbHl6ZXInLFxuICAgIHVubG9ja0hpbnQ6ICdNYXAgNjAlICsgMiBzZWFzb25zJyxcbiAgICBjb25jZXB0SWQ6ICdwcm9iZV9zb2xhcicsXG4gICAgdGV4dHVyZUtleTogJ3Byb2JlX3NvbGFyJ1xuICB9LFxuICBtYW50bGU6IHtcbiAgICBuYW1lOiAnRGVlcCBJY2UtTWFudGxlIFNjYW5uZXInLFxuICAgIHNob3J0TmFtZTogJ0ljZSBTY2FubmVyJyxcbiAgICB1bmxvY2tIaW50OiAnTGF1bmNoIDIgcHJvYmVzJyxcbiAgICBjb25jZXB0SWQ6ICdwcm9iZV9tYW50bGUnLFxuICAgIHRleHR1cmVLZXk6ICdwcm9iZV9tYW50bGUnXG4gIH1cbn07XG4iLCAiaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBDT05DRVBUUywgUFJPQkVfU1BFQ1MsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHsgT3JiaXRhbFNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL09yYml0YWxTY2VuZSc7XG5pbXBvcnQgeyBVcmFudXNTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltL1VyYW51c1BoeXNpY3MnO1xuaW1wb3J0IHsgQWN0aXZlVG9vbCwgQ29uY2VwdElkLCBHYW1lU2NyZWVuLCBQcm9iZVR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IFVyYW51c1NpbXVsYXRpb247XG4gIHByaXZhdGUgc2NlbmU6IE9yYml0YWxTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuXG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgdHV0b3JpYWxTdGVwSW5kZXggPSAtMTsgLy8gLTEgPSBub3Qgc2hvd2luZyB0dXRvcmlhbCwgMC4uMyA9IGFjdGl2ZSBzdGVwXG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBndWlkZU9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgb2JqZWN0aXZlVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmplY3RpdmUtdGV4dCcpITtcbiAgcHJpdmF0ZSBzY29yZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS12YWwnKSE7XG4gIHByaXZhdGUgcHJvYmVzVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb2Jlcy12YWwnKSE7XG5cbiAgcHJpdmF0ZSBidG5UZWxlVG9nZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10ZWxlLXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRlbGVtZXRyeUNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZW1ldHJ5LWNhcmQnKSE7XG4gIHByaXZhdGUgYnRuVmlldyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmlldycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJpbmdzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yaW5ncycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRlbGVZZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUteWVhcicpITtcbiAgcHJpdmF0ZSBzZWFzb25CYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWFzb24tYmFkZ2UnKSE7XG4gIHByaXZhdGUgbm9ydGhUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25vcnRoLXRlbXAnKSE7XG4gIHByaXZhdGUgbm9ydGhCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbm9ydGgtYmFyJykhO1xuICBwcml2YXRlIG5vcnRoU3RhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbm9ydGgtc3RhdGUnKSE7XG4gIHByaXZhdGUgZXFUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXRlbXAnKSE7XG4gIHByaXZhdGUgZXFCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtYmFyJykhO1xuICBwcml2YXRlIGVxU3RhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtc3RhdGUnKSE7XG4gIHByaXZhdGUgc291dGhUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NvdXRoLXRlbXAnKSE7XG4gIHByaXZhdGUgc291dGhCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc291dGgtYmFyJykhO1xuICBwcml2YXRlIHNvdXRoU3RhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc291dGgtc3RhdGUnKSE7XG4gIHByaXZhdGUgbWFnUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hZy1wY3QnKSE7XG4gIHByaXZhdGUgbWFnQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hZy1iYXInKSE7XG5cbiAgcHJpdmF0ZSBidG5QbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC0xJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQ1ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC01JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQyMCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMjAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5KdW1wTlMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWp1bXAtbnMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5KdW1wRXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWp1bXAtZXEnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5KdW1wU1MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWp1bXAtc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB5ZWFyU2NydWJiZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgneWVhci1zY3J1YmJlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b29sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbHMtaGludCcpITtcbiAgcHJpdmF0ZSB0b29sQnRuczogUmVjb3JkPEFjdGl2ZVRvb2wsIEhUTUxCdXR0b25FbGVtZW50PiA9IHtcbiAgICB0cmFjZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXRyYWNlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIG1ldGhhbmU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLW1ldGhhbmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBzb2xhcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtc29sYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBtYW50bGU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLW1hbnRsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50XG4gIH07XG5cbiAgcHJpdmF0ZSB0b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG4gIHByaXZhdGUgbW9kYWxXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1tb2RhbC13cmFwJykhO1xuICBwcml2YXRlIGVkdUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUta2lja2VyJykhO1xuICBwcml2YXRlIGVkdVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10aXRsZScpITtcbiAgcHJpdmF0ZSBlZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICBwcml2YXRlIGVkdUNhbGxvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LWNhbGxvdXQnKSE7XG4gIHByaXZhdGUgZWR1Vm9jYWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LXZvY2FiJykhO1xuICBwcml2YXRlIGVkdUFjdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LWFjdGlvbnMnKSE7XG4gIHByaXZhdGUgYnRuRWR1Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVkdS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgb25TeW5jV2luZG93U3RhdGU/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHNpbTogVXJhbnVzU2ltdWxhdGlvbixcbiAgICBzY2VuZTogT3JiaXRhbFNjZW5lLFxuICAgIGF1ZGlvOiBBdWRpb01hbmFnZXIsXG4gICAgb25TeW5jV2luZG93U3RhdGU/OiAoKSA9PiB2b2lkXG4gICkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblN5bmNXaW5kb3dTdGF0ZSA9IG9uU3luY1dpbmRvd1N0YXRlO1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcyA/PyBmYWxzZTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZVN0YXRpY1Rvb2xDb3B5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0YXRpY1Rvb2xDb3B5KCk6IHZvaWQge1xuICAgIHRoaXMudG9vbHNIaW50LnRleHRDb250ZW50ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgID8gJ1RhcC9kcmFnIG5lYXIgVXJhbnVzIHRvIHRyYWNlIGZpZWxkJ1xuICAgICAgOiAnQ2xpY2svZHJhZyBuZWFyIFVyYW51cyB0byB0cmFjZSBmaWVsZCc7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgc3RhcnQgYnV0dG9uICYgRW50ZXIvU3BhY2VcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydE1pc3Npb24oKSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLnN0YXJ0TWlzc2lvbigpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0TWlzc2lvbigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVG9wIGJhciBjb250cm9sc1xuICAgIHRoaXMuYnRuVGVsZVRvZ2dsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnRlbGVtZXRyeUNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnbW9iaWxlLWNvbGxhcHNlZCcpO1xuICAgICAgdGhpcy5idG5UZWxlVG9nZ2xlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICF0aGlzLnRlbGVtZXRyeUNhcmQuY2xhc3NMaXN0LmNvbnRhaW5zKCdtb2JpbGUtY29sbGFwc2VkJykpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WaWV3LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLnNjZW5lLnZpZXdNb2RlID09PSAnb3JiaXQnID8gJ2Nsb3NldXAnIDogJ29yYml0JztcbiAgICAgIHRoaXMuc2NlbmUuc2V0Vmlld01vZGUobmV4dCk7XG4gICAgICB0aGlzLnJlZnJlc2goKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmluZ3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzY2FuJyk7XG4gICAgICB0aGlzLnNpbS5zZXRSaW5nU2Nhbm5lcighdGhpcy5zaW0ucmluZ1NjYW5uZXIpO1xuICAgICAgdGhpcy5yZWZyZXNoKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkZpZWxkR3VpZGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucmVmcmVzaCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVGltZSBjb250cm9sc1xuICAgIHRoaXMuYnRuUGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSAhdGhpcy5zaW0ucGF1c2VkO1xuICAgICAgdGhpcy5yZWZyZXNoKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzZXRTcGVlZCA9IChtdWx0OiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zcGVlZE11bHRpcGxpZXIgPSBtdWx0O1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB0aGlzLnJlZnJlc2goKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuU3BlZWQxLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2V0U3BlZWQoMSkpO1xuICAgIHRoaXMuYnRuU3BlZWQ1LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2V0U3BlZWQoNSkpO1xuICAgIHRoaXMuYnRuU3BlZWQyMC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHNldFNwZWVkKDIwKSk7XG5cbiAgICB0aGlzLmJ0bkp1bXBOUy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuanVtcFRvTWlsZXN0b25lKDAsICdOb3J0aCBQb2xlIFN1bW1lciAoWWVhciAwKScpKTtcbiAgICB0aGlzLmJ0bkp1bXBFcS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuanVtcFRvTWlsZXN0b25lKDIxLCAnU3ByaW5nIEVxdWlub3ggKFllYXIgMjEpJykpO1xuICAgIHRoaXMuYnRuSnVtcFNTLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5qdW1wVG9NaWxlc3RvbmUoNDIsICdTb3V0aCBQb2xlIFN1bW1lciAoWWVhciA0MiknKSk7XG5cbiAgICB0aGlzLnllYXJTY3J1YmJlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNpbS5zZXRPcmJpdGFsWWVhcihwYXJzZUZsb2F0KHRoaXMueWVhclNjcnViYmVyLnZhbHVlKSk7XG4gICAgICB0aGlzLnJlZnJlc2goKTtcbiAgICB9KTtcblxuICAgIC8vIFRvb2xzICYgUHJvYmVzXG4gICAgKFsndHJhY2VyJywgJ21ldGhhbmUnLCAnc29sYXInLCAnbWFudGxlJ10gYXMgQWN0aXZlVG9vbFtdKS5mb3JFYWNoKCh0b29sKSA9PiB7XG4gICAgICB0aGlzLnRvb2xCdG5zW3Rvb2xdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBpZiAodG9vbCAhPT0gJ3RyYWNlcicgJiYgIXRoaXMuc2ltLnByb2dyZXNzLnByb2Jlc1VubG9ja2VkW3Rvb2wgYXMgUHJvYmVUeXBlXSkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHJhdGU6IDAuNzUgfSk7XG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QoYExvY2tlZCBcdTIwMTQgJHtQUk9CRV9TUEVDU1t0b29sIGFzIFByb2JlVHlwZV0udW5sb2NrSGludH1gKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNpbS5hY3RpdmVUb29sID0gdG9vbDtcbiAgICAgICAgdGhpcy5yZWZyZXNoKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIE1vZGFsIGNsb3NlXG4gICAgdGhpcy5idG5FZHVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBqdW1wVG9NaWxlc3RvbmUoeWVhcjogbnVtYmVyLCBsYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpbWUnKTtcbiAgICB0aGlzLnNpbS5zZXRPcmJpdGFsWWVhcih5ZWFyKTtcbiAgICB0aGlzLnNob3dUb2FzdChsYWJlbCk7XG4gICAgdGhpcy5yZWZyZXNoKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRNaXNzaW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Rpc2NvdmVyeScpO1xuICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDIsIGZhZGVNczogMTIwMCB9KTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NlbmUuc2V0UGxheWluZyh0cnVlKTtcblxuICAgIC8vIFN0YXJ0IGludGVyYWN0aXZlIDQtc3RlcCB0dXRvcmlhbCBvbiBmaXJzdCBydW5cbiAgICBpZiAoIXRoaXMuc2ltLnByb2dyZXNzLnR1dG9yaWFsRG9uZSkge1xuICAgICAgdGhpcy5zaG93VHV0b3JpYWxTdGVwKDApO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaCgpO1xuICB9XG5cbiAgcHVibGljIHNob3dUdXRvcmlhbFN0ZXAoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChpbmRleCA8IDAgfHwgaW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNpbS5wcm9ncmVzcy50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IC0xO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuZ3VpZGVPcGVuID0gZmFsc2U7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW2luZGV4XTtcblxuICAgIHRoaXMubW9kYWxXcmFwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxXcmFwLmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLWRvY2tlZCcpO1xuICAgIHRoaXMuZWR1S2lja2VyLnRleHRDb250ZW50ID0gc3RlcC5raWNrZXI7XG4gICAgdGhpcy5lZHVUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy5lZHVCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMuZWR1Q2FsbG91dC50ZXh0Q29udGVudCA9IHN0ZXAuY2FsbG91dDtcbiAgICB0aGlzLnJlbmRlclZvY2FiKHN0ZXAudm9jYWIpO1xuXG4gICAgdGhpcy5lZHVBY3Rpb25zLmlubmVySFRNTCA9ICcnO1xuICAgIGlmIChpbmRleCA+IDApIHtcbiAgICAgIGNvbnN0IHByZXZCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHByZXZCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgcHJldkJ0bi5jbGFzc05hbWUgPSAnbWluaS1idG4nO1xuICAgICAgcHJldkJ0bi50ZXh0Q29udGVudCA9ICdCYWNrJztcbiAgICAgIHByZXZCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zaG93VHV0b3JpYWxTdGVwKGluZGV4IC0gMSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWR1QWN0aW9ucy5hcHBlbmRDaGlsZChwcmV2QnRuKTtcbiAgICB9XG5cbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgbmV4dEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgbmV4dEJ0bi5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgIG5leHRCdG4uc3R5bGUubWluSGVpZ2h0ID0gJzQwcHgnO1xuICAgIG5leHRCdG4uc3R5bGUucGFkZGluZyA9ICc4cHggMThweCc7XG4gICAgbmV4dEJ0bi5zdHlsZS5mb250U2l6ZSA9ICcxNHB4JztcbiAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gc3RlcC5hY3Rpb25MYWJlbDtcbiAgICBuZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgaWYgKGluZGV4ICsgMSA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnNob3dUdXRvcmlhbFN0ZXAoaW5kZXggKyAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2ltLnByb2dyZXNzLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAtMTtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5lZHVBY3Rpb25zLmFwcGVuZENoaWxkKG5leHRCdG4pO1xuICAgIHRoaXMub25TeW5jV2luZG93U3RhdGU/LigpO1xuICB9XG5cbiAgcHVibGljIHNob3dDb25jZXB0UG9wdXAoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIC8vIERvbid0IGludGVycnVwdCBhY3RpdmUgdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUU1tpZF07XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Rpc2NvdmVyeScpO1xuICAgIHRoaXMuZ3VpZGVPcGVuID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IC0xO1xuXG4gICAgdGhpcy5tb2RhbFdyYXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFdyYXAuY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtZG9ja2VkJyk7XG4gICAgdGhpcy5lZHVLaWNrZXIudGV4dENvbnRlbnQgPSBjYXJkLmtpY2tlcjtcbiAgICB0aGlzLmVkdVRpdGxlLnRleHRDb250ZW50ID0gY2FyZC50aXRsZTtcbiAgICB0aGlzLmVkdUJvZHkudGV4dENvbnRlbnQgPSBjYXJkLmJvZHk7XG4gICAgdGhpcy5lZHVDYWxsb3V0LnRleHRDb250ZW50ID0gY2FyZC5jYWxsb3V0O1xuICAgIHRoaXMucmVuZGVyVm9jYWIoY2FyZC52b2NhYik7XG5cbiAgICB0aGlzLmVkdUFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3Qgb2tCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBva0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgb2tCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICBva0J0bi5zdHlsZS5taW5IZWlnaHQgPSAnNDBweCc7XG4gICAgb2tCdG4uc3R5bGUucGFkZGluZyA9ICc4cHggMjBweCc7XG4gICAgb2tCdG4uc3R5bGUuZm9udFNpemUgPSAnMTRweCc7XG4gICAgb2tCdG4udGV4dENvbnRlbnQgPSBpZCA9PT0gJ21pc3Npb25fY29tcGxldGUnID8gJ0NvbnRpbnVlIFNhbmRib3gnIDogJ0dvdCBJdCEnO1xuICAgIG9rQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5lZHVBY3Rpb25zLmFwcGVuZENoaWxkKG9rQnRuKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuRmllbGRHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLmd1aWRlT3BlbiA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IC0xO1xuICAgIHRoaXMubW9kYWxXcmFwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxXcmFwLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLWRvY2tlZCcpO1xuXG4gICAgdGhpcy5lZHVLaWNrZXIudGV4dENvbnRlbnQgPSAnSy0xMiBQbGFuZXRhcnkgRmllbGQgR3VpZGUnO1xuICAgIHRoaXMuZWR1VGl0bGUudGV4dENvbnRlbnQgPSAnVXJhbnVzIFNjaWVuY2UgR2xvc3NhcnkgJiBSZXBsYXknO1xuICAgIHRoaXMuZWR1Qm9keS50ZXh0Q29udGVudCA9XG4gICAgICAnUmV2aWV3IGtleSBwbGFuZXRhcnkgc2NpZW5jZSBjb25jZXB0cyBpbiBwbGFpbiBsYW5ndWFnZSwgb3IgcmVwbGF5IHRoZSBpbnRyb2R1Y3RvcnkgbWlzc2lvbiBicmllZmluZyBhbnl0aW1lLic7XG4gICAgdGhpcy5lZHVDYWxsb3V0LnRleHRDb250ZW50ID1cbiAgICAgICdLZXkgRmFjdHM6IDk4XHUwMEIwIHNpZGV3YXlzIGF4aWFsIHRpbHQgXHUyMDIyIDg0LUVhcnRoLXllYXIgb3JiaXQgXHUyMDIyIDQyLXllYXIgcG9sYXIgc2Vhc29ucyBcdTIwMjIgNTlcdTAwQjAgb2ZmLWNlbnRlciBjb3Jrc2NyZXcgbWFnbmV0b3NwaGVyZSBcdTIwMjIgMTMgZmFpbnQgdmVydGljYWwgZGFyayByaW5ncy4nO1xuXG4gICAgY29uc3QgYWxsVm9jYWIgPSBbXG4gICAgICB7IHRlcm06ICdBeGlhbCBUaWx0ICg5OFx1MDBCMCknLCBkZWZpbml0aW9uOiAnVXJhbnVzIHJvbGxzIG9uIGl0cyBzaWRlIGFyb3VuZCB0aGUgU3VuLCBsaWtlbHkgZnJvbSBhIGdpYW50IGVhcmx5IGltcGFjdC4nIH0sXG4gICAgICB7IHRlcm06ICc0Mi1ZZWFyIFBvbGFyIFNlYXNvbnMnLCBkZWZpbml0aW9uOiAnRWFjaCBwb2xlIGdldHMgNDIgY29udGludW91cyB5ZWFycyBvZiBkYXlsaWdodCBmb2xsb3dlZCBieSA0MiB5ZWFycyBvZiBwaXRjaC1ibGFjayB3aW50ZXIuJyB9LFxuICAgICAgeyB0ZXJtOiAnQ29ya3NjcmV3IE1hZ25ldG9zcGhlcmUnLCBkZWZpbml0aW9uOiAnVGlsdGVkIDU5XHUwMEIwIGFuZCBvZmYtY2VudGVyLCB0d2lzdGluZyBpbnRvIGEgc3BpcmFsIGFzIFVyYW51cyBzcGlucyBldmVyeSAxNy4yIGhvdXJzLicgfSxcbiAgICAgIHsgdGVybTogJ1NvbGFyIFdpbmQgJiBCb3cgU2hvY2snLCBkZWZpbml0aW9uOiAnQ2hhcmdlZCBwYXJ0aWNsZXMgZnJvbSB0aGUgU3VuIGRlZmxlY3RlZCBhcm91bmQgVXJhbnVzXHUyMDE5cyBtYWduZXRpYyBzaGllbGQuJyB9LFxuICAgICAgeyB0ZXJtOiAnRmFpbnQgRGFyayBSaW5ncycsIGRlZmluaXRpb246ICcxMyBuYXJyb3cgdmVydGljYWwgcmluZ3MgY29hdGVkIGluIGNoYXJjb2FsLWRhcmsgZHVzdCwgZm91bmQgYnkgc3RhcmxpZ2h0IG9jY3VsdGF0aW9uLicgfVxuICAgIF07XG4gICAgdGhpcy5yZW5kZXJWb2NhYihhbGxWb2NhYik7XG5cbiAgICB0aGlzLmVkdUFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgcmVwbGF5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgcmVwbGF5QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICByZXBsYXlCdG4uY2xhc3NOYW1lID0gJ21pbmktYnRuJztcbiAgICByZXBsYXlCdG4udGV4dENvbnRlbnQgPSAnUmVwbGF5IFR1dG9yaWFsJztcbiAgICByZXBsYXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNob3dUdXRvcmlhbFN0ZXAoMCk7XG4gICAgfSk7XG4gICAgdGhpcy5lZHVBY3Rpb25zLmFwcGVuZENoaWxkKHJlcGxheUJ0bik7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGNsb3NlQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBjbG9zZUJ0bi5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgIGNsb3NlQnRuLnN0eWxlLm1pbkhlaWdodCA9ICc0MHB4JztcbiAgICBjbG9zZUJ0bi5zdHlsZS5wYWRkaW5nID0gJzhweCAyMHB4JztcbiAgICBjbG9zZUJ0bi5zdHlsZS5mb250U2l6ZSA9ICcxNHB4JztcbiAgICBjbG9zZUJ0bi50ZXh0Q29udGVudCA9ICdCYWNrIHRvIExhYic7XG4gICAgY2xvc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVkdUFjdGlvbnMuYXBwZW5kQ2hpbGQoY2xvc2VCdG4pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJWb2NhYihpdGVtczogQXJyYXk8eyB0ZXJtOiBzdHJpbmc7IGRlZmluaXRpb246IHN0cmluZyB9Pik6IHZvaWQge1xuICAgIHRoaXMuZWR1Vm9jYWIuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB2IG9mIGl0ZW1zKSB7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAndm9jYWItaXRlbSc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHt2LnRlcm19Ojwvc3Ryb25nPiAke3YuZGVmaW5pdGlvbn1gO1xuICAgICAgdGhpcy5lZHVWb2NhYi5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxXcmFwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxXcmFwLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dG9yaWFsLWRvY2tlZCcpO1xuICAgIHRoaXMuZ3VpZGVPcGVuID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IC0xO1xuICAgIHRoaXMub25TeW5jV2luZG93U3RhdGU/LigpO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgMzIwMCk7XG4gIH1cblxuICBwdWJsaWMgcmVmcmVzaCgpOiB2b2lkIHtcbiAgICBjb25zdCB0ZWwgPSB0aGlzLnNpbS5nZXRUZWxlbWV0cnkoKTtcbiAgICBjb25zdCBwcm9nID0gdGhpcy5zaW0ucHJvZ3Jlc3M7XG5cbiAgICB0aGlzLm9iamVjdGl2ZVRleHQudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5nZXRDdXJyZW50T2JqZWN0aXZlVGV4dCgpO1xuICAgIHRoaXMuc2NvcmVWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcocHJvZy5zY29yZSk7XG4gICAgY29uc3QgbGF1bmNoZWRDb3VudCA9XG4gICAgICAocHJvZy5wcm9iZXNMYXVuY2hlZC5tZXRoYW5lID8gMSA6IDApICtcbiAgICAgIChwcm9nLnByb2Jlc0xhdW5jaGVkLnNvbGFyID8gMSA6IDApICtcbiAgICAgIChwcm9nLnByb2Jlc0xhdW5jaGVkLm1hbnRsZSA/IDEgOiAwKTtcbiAgICB0aGlzLnByb2Jlc1ZhbC50ZXh0Q29udGVudCA9IGAke2xhdW5jaGVkQ291bnR9LzNgO1xuXG4gICAgLy8gVGVsZW1ldHJ5IGNhcmRcbiAgICB0aGlzLnRlbGVZZWFyLnRleHRDb250ZW50ID0gYFllYXIgJHt0ZWwub3JiaXRhbFllYXIudG9GaXhlZCgxKX0gLyA4NGA7XG4gICAgdGhpcy5zZWFzb25CYWRnZS50ZXh0Q29udGVudCA9IHRlbC5zZWFzb25OYW1lO1xuXG4gICAgdGhpcy5ub3J0aFRlbXAudGV4dENvbnRlbnQgPSBgJHt0ZWwubm9ydGgudGVtcEN9XHUwMEIwQ2A7XG4gICAgdGhpcy5ub3J0aEJhci5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQodGVsLm5vcnRoLmlsbHVtaW5hdGlvbiAqIDEwMCl9JWA7XG4gICAgdGhpcy5ub3J0aFN0YXRlLnRleHRDb250ZW50ID0gdGVsLm5vcnRoLnN0YXRlTGFiZWw7XG5cbiAgICB0aGlzLmVxVGVtcC50ZXh0Q29udGVudCA9IGAke3RlbC5lcXVhdG9yLnRlbXBDfVx1MDBCMENgO1xuICAgIHRoaXMuZXFCYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHRlbC5lcXVhdG9yLmlsbHVtaW5hdGlvbiAqIDEwMCl9JWA7XG4gICAgdGhpcy5lcVN0YXRlLnRleHRDb250ZW50ID0gdGVsLmVxdWF0b3Iuc3RhdGVMYWJlbDtcblxuICAgIHRoaXMuc291dGhUZW1wLnRleHRDb250ZW50ID0gYCR7dGVsLnNvdXRoLnRlbXBDfVx1MDBCMENgO1xuICAgIHRoaXMuc291dGhCYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHRlbC5zb3V0aC5pbGx1bWluYXRpb24gKiAxMDApfSVgO1xuICAgIHRoaXMuc291dGhTdGF0ZS50ZXh0Q29udGVudCA9IHRlbC5zb3V0aC5zdGF0ZUxhYmVsO1xuXG4gICAgdGhpcy5tYWdQY3QudGV4dENvbnRlbnQgPSBgJHtwcm9nLm1hZ01hcHBlZFBjdH0lYDtcbiAgICB0aGlzLm1hZ0Jhci5zdHlsZS53aWR0aCA9IGAke3Byb2cubWFnTWFwcGVkUGN0fSVgO1xuXG4gICAgLy8gU2NydWJiZXJcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy55ZWFyU2NydWJiZXIpIHtcbiAgICAgIHRoaXMueWVhclNjcnViYmVyLnZhbHVlID0gdGVsLm9yYml0YWxZZWFyLnRvRml4ZWQoMSk7XG4gICAgfVxuXG4gICAgLy8gQnV0dG9ucyBzdGF0ZVxuICAgIHRoaXMuYnRuUGxheS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnBhdXNlZCA/ICdQbGF5JyA6ICdQYXVzZSc7XG4gICAgdGhpcy5idG5QbGF5LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICF0aGlzLnNpbS5wYXVzZWQpO1xuICAgIHRoaXMuYnRuU3BlZWQxLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnNwZWVkTXVsdGlwbGllciA9PT0gMSk7XG4gICAgdGhpcy5idG5TcGVlZDUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaW0uc3BlZWRNdWx0aXBsaWVyID09PSA1KTtcbiAgICB0aGlzLmJ0blNwZWVkMjAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaW0uc3BlZWRNdWx0aXBsaWVyID09PSAyMCk7XG5cbiAgICB0aGlzLmJ0blZpZXcudGV4dENvbnRlbnQgPSB0aGlzLnNjZW5lLnZpZXdNb2RlID09PSAnb3JiaXQnID8gJ0Nsb3NlLVVwJyA6ICdPcmJpdCBWaWV3JztcbiAgICB0aGlzLmJ0blZpZXcuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zY2VuZS52aWV3TW9kZSA9PT0gJ2Nsb3NldXAnKTtcblxuICAgIHRoaXMuYnRuUmluZ3MuY2xhc3NMaXN0LnRvZ2dsZSgnZ29sZC1hY3RpdmUnLCB0aGlzLnNpbS5yaW5nU2Nhbm5lcik7XG4gICAgdGhpcy5idG5SaW5ncy50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnJpbmdTY2FubmVyID8gJ1JpbmdzOiBPTicgOiAnUmluZyBTY2FuJztcblxuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ0F1ZGlvIE9mZicgOiAnQXVkaW8gT24nO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhdGhpcy5hdWRpby5pc011dGVkKCkpO1xuXG4gICAgLy8gVG9vbCBidXR0b25zXG4gICAgKFsndHJhY2VyJywgJ21ldGhhbmUnLCAnc29sYXInLCAnbWFudGxlJ10gYXMgQWN0aXZlVG9vbFtdKS5mb3JFYWNoKCh0b29sKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLnRvb2xCdG5zW3Rvb2xdO1xuICAgICAgY29uc3Qgc3ViID0gYnRuLnF1ZXJ5U2VsZWN0b3IoJy50b29sLXN1YicpITtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNpbS5hY3RpdmVUb29sID09PSB0b29sKTtcblxuICAgICAgaWYgKHRvb2wgPT09ICd0cmFjZXInKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdsb2NrZWQnKTtcbiAgICAgICAgc3ViLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uc2Vuc29ycy5sZW5ndGh9IGJ1b3lzYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHB0ID0gdG9vbCBhcyBQcm9iZVR5cGU7XG4gICAgICAgIGNvbnN0IHVubG9ja2VkID0gcHJvZy5wcm9iZXNVbmxvY2tlZFtwdF07XG4gICAgICAgIGNvbnN0IGxhdW5jaGVkID0gcHJvZy5wcm9iZXNMYXVuY2hlZFtwdF07XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhdW5sb2NrZWQpO1xuICAgICAgICBzdWIudGV4dENvbnRlbnQgPSBsYXVuY2hlZCA/ICdPcmJpdGluZycgOiB1bmxvY2tlZCA/ICdMYXVuY2ghJyA6IFBST0JFX1NQRUNTW3B0XS51bmxvY2tIaW50O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuc2ltLmFjdGl2ZVRvb2wgPT09ICd0cmFjZXInKSB7XG4gICAgICB0aGlzLnVwZGF0ZVN0YXRpY1Rvb2xDb3B5KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBQUk9CRV9TUEVDU1t0aGlzLnNpbS5hY3RpdmVUb29sIGFzIFByb2JlVHlwZV07XG4gICAgICB0aGlzLnRvb2xzSGludC50ZXh0Q29udGVudCA9IGBUYXAvY2xpY2sgc3BhY2UgdG8gbGF1bmNoICR7c3BlYy5zaG9ydE5hbWV9YDtcbiAgICB9XG5cbiAgICB2b2lkIHRoaXMuZ3VpZGVPcGVuO1xuICAgIHRoaXMub25TeW5jV2luZG93U3RhdGU/LigpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1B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TUFDTixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxZQUFZO0FBQUEsTUFDVixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxZQUFZO0FBQUEsTUFDVixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsZUFBZTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsYUFBYTtBQUFBLE1BQ1gsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLGNBQWM7QUFBQSxNQUNaLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxrQkFBa0I7QUFBQSxNQUNoQixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGNBR1Q7QUFBQSxJQUNGLFNBQVM7QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQSxPQUFPO0FBQUEsTUFDTCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLElBQ2Q7QUFBQSxFQUNGOzs7QUNwT08sTUFBTSxnQkFBTixNQUFvQjtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVELFNBQXFCO0FBQUEsSUFDckIsb0JBQW9CO0FBQUE7QUFBQSxJQUVuQixhQUE0QjtBQUFBLElBQzVCLFlBQVk7QUFBQSxJQUNaLGtCQUFrQjtBQUFBO0FBQUEsSUFHbEIsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFFOUMsZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN4RCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBRWhELGdCQUFnQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDekQsZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN4RCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFFNUMsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDMUMsUUFBUSxTQUFTLGVBQWUsUUFBUTtBQUFBLElBQ3hDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDMUMsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBRTFDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxZQUFZLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDakQsWUFBWSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2pELGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNuRCxZQUFZLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDakQsWUFBWSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2pELFlBQVksU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNqRCxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFFdEQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFdBQWtEO0FBQUEsTUFDeEQsUUFBUSxTQUFTLGVBQWUsYUFBYTtBQUFBLE1BQzdDLFNBQVMsU0FBUyxlQUFlLGNBQWM7QUFBQSxNQUMvQyxPQUFPLFNBQVMsZUFBZSxZQUFZO0FBQUEsTUFDM0MsUUFBUSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQy9DO0FBQUEsSUFFUSxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsWUFBWSxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDcEQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsY0FBYyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBRXJEO0FBQUEsSUFFUixZQUNFLEtBQ0EsT0FDQSxPQUNBLG1CQUNBO0FBQ0EsV0FBSyxNQUFNO0FBQ1gsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxrQkFBa0IsT0FBTyxhQUFhLG1CQUFtQixHQUFHLFdBQVc7QUFDNUUsV0FBSyxXQUFXO0FBQ2hCLFdBQUsscUJBQXFCO0FBQUEsSUFDNUI7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxXQUFLLFVBQVUsY0FBYyxLQUFLLGtCQUM5Qix3Q0FDQTtBQUFBLElBQ047QUFBQSxJQUVRLGFBQW1CO0FBRXpCLFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssYUFBYSxDQUFDO0FBQ2pFLFdBQUssYUFBYSxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDakQsWUFBSSxFQUFFLFdBQVcsS0FBSyxjQUFjO0FBQ2xDLGVBQUssYUFBYTtBQUFBLFFBQ3BCO0FBQUEsTUFDRixDQUFDO0FBQ0QsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsWUFBSSxLQUFLLFdBQVcsWUFBWSxFQUFFLFFBQVEsV0FBVyxFQUFFLFFBQVEsTUFBTTtBQUNuRSxZQUFFLGVBQWU7QUFDakIsZUFBSyxhQUFhO0FBQUEsUUFDcEI7QUFBQSxNQUNGLENBQUM7QUFHRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxhQUFLLE1BQU0sT0FBTztBQUNsQixhQUFLLE1BQU0sUUFBUSxPQUFPO0FBQzFCLGFBQUssY0FBYyxVQUFVLE9BQU8sa0JBQWtCO0FBQ3RELGFBQUssY0FBYyxVQUFVLE9BQU8sVUFBVSxDQUFDLEtBQUssY0FBYyxVQUFVLFNBQVMsa0JBQWtCLENBQUM7QUFBQSxNQUMxRyxDQUFDO0FBRUQsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxNQUFNLE9BQU87QUFDbEIsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixjQUFNLE9BQU8sS0FBSyxNQUFNLGFBQWEsVUFBVSxZQUFZO0FBQzNELGFBQUssTUFBTSxZQUFZLElBQUk7QUFDM0IsYUFBSyxRQUFRO0FBQUEsTUFDZixDQUFDO0FBRUQsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDNUMsYUFBSyxNQUFNLE9BQU87QUFDbEIsYUFBSyxNQUFNLFFBQVEsTUFBTTtBQUN6QixhQUFLLElBQUksZUFBZSxDQUFDLEtBQUssSUFBSSxXQUFXO0FBQzdDLGFBQUssUUFBUTtBQUFBLE1BQ2YsQ0FBQztBQUVELFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLGFBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsYUFBSyxlQUFlO0FBQUEsTUFDdEIsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGFBQUssUUFBUTtBQUFBLE1BQ2YsQ0FBQztBQUdELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssTUFBTSxPQUFPO0FBQ2xCLGFBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsYUFBSyxJQUFJLFNBQVMsQ0FBQyxLQUFLLElBQUk7QUFDNUIsYUFBSyxRQUFRO0FBQUEsTUFDZixDQUFDO0FBRUQsWUFBTSxXQUFXLENBQUMsU0FBaUI7QUFDakMsYUFBSyxNQUFNLE9BQU87QUFDbEIsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLElBQUksa0JBQWtCO0FBQzNCLGFBQUssSUFBSSxTQUFTO0FBQ2xCLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFDQSxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTSxTQUFTLENBQUMsQ0FBQztBQUMxRCxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTSxTQUFTLENBQUMsQ0FBQztBQUMxRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTSxTQUFTLEVBQUUsQ0FBQztBQUU1RCxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLGdCQUFnQixHQUFHLDRCQUE0QixDQUFDO0FBQ3BHLFdBQUssVUFBVSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssZ0JBQWdCLElBQUksMEJBQTBCLENBQUM7QUFDbkcsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxnQkFBZ0IsSUFBSSw2QkFBNkIsQ0FBQztBQUV0RyxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxhQUFLLE1BQU0sT0FBTztBQUNsQixhQUFLLElBQUksZUFBZSxXQUFXLEtBQUssYUFBYSxLQUFLLENBQUM7QUFDM0QsYUFBSyxRQUFRO0FBQUEsTUFDZixDQUFDO0FBR0QsTUFBQyxDQUFDLFVBQVUsV0FBVyxTQUFTLFFBQVEsRUFBbUIsUUFBUSxDQUFDLFNBQVM7QUFDM0UsYUFBSyxTQUFTLElBQUksRUFBRSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xELGVBQUssTUFBTSxPQUFPO0FBQ2xCLGNBQUksU0FBUyxZQUFZLENBQUMsS0FBSyxJQUFJLFNBQVMsZUFBZSxJQUFpQixHQUFHO0FBQzdFLGlCQUFLLE1BQU0sUUFBUSxTQUFTLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDMUMsaUJBQUssVUFBVSxpQkFBWSxZQUFZLElBQWlCLEVBQUUsVUFBVSxFQUFFO0FBQ3RFO0FBQUEsVUFDRjtBQUNBLGVBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsZUFBSyxJQUFJLGFBQWE7QUFDdEIsZUFBSyxRQUFRO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBR0QsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU07QUFDL0MsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLFdBQVc7QUFBQSxNQUNsQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQWdCLE1BQWMsT0FBcUI7QUFDekQsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxNQUFNLFFBQVEsTUFBTTtBQUN6QixXQUFLLElBQUksZUFBZSxJQUFJO0FBQzVCLFdBQUssVUFBVSxLQUFLO0FBQ3BCLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsV0FBSyxTQUFTO0FBQ2QsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxNQUFNLFFBQVEsV0FBVztBQUM5QixXQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLEtBQUssQ0FBQztBQUVwRSxXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxPQUFPLFVBQVUsT0FBTyxRQUFRO0FBQ3JDLFdBQUssTUFBTSxXQUFXLElBQUk7QUFHMUIsVUFBSSxDQUFDLEtBQUssSUFBSSxTQUFTLGNBQWM7QUFDbkMsYUFBSyxpQkFBaUIsQ0FBQztBQUFBLE1BQ3pCO0FBRUEsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8saUJBQWlCLE9BQXFCO0FBQzNDLFVBQUksUUFBUSxLQUFLLFNBQVMsZUFBZSxRQUFRO0FBQy9DLGFBQUssSUFBSSxTQUFTLGVBQWU7QUFDakMsYUFBSyxvQkFBb0I7QUFDekIsYUFBSyxXQUFXO0FBQ2hCO0FBQUEsTUFDRjtBQUVBLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssWUFBWTtBQUNqQixZQUFNLE9BQU8sZUFBZSxLQUFLO0FBRWpDLFdBQUssVUFBVSxVQUFVLE9BQU8sUUFBUTtBQUN4QyxXQUFLLFVBQVUsVUFBVSxJQUFJLGlCQUFpQjtBQUM5QyxXQUFLLFVBQVUsY0FBYyxLQUFLO0FBQ2xDLFdBQUssU0FBUyxjQUFjLEtBQUs7QUFDakMsV0FBSyxRQUFRLGNBQWMsS0FBSztBQUNoQyxXQUFLLFdBQVcsY0FBYyxLQUFLO0FBQ25DLFdBQUssWUFBWSxLQUFLLEtBQUs7QUFFM0IsV0FBSyxXQUFXLFlBQVk7QUFDNUIsVUFBSSxRQUFRLEdBQUc7QUFDYixjQUFNLFVBQVUsU0FBUyxjQUFjLFFBQVE7QUFDL0MsZ0JBQVEsT0FBTztBQUNmLGdCQUFRLFlBQVk7QUFDcEIsZ0JBQVEsY0FBYztBQUN0QixnQkFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQ3RDLGVBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsZUFBSyxpQkFBaUIsUUFBUSxDQUFDO0FBQUEsUUFDakMsQ0FBQztBQUNELGFBQUssV0FBVyxZQUFZLE9BQU87QUFBQSxNQUNyQztBQUVBLFlBQU0sVUFBVSxTQUFTLGNBQWMsUUFBUTtBQUMvQyxjQUFRLE9BQU87QUFDZixjQUFRLFlBQVk7QUFDcEIsY0FBUSxNQUFNLFlBQVk7QUFDMUIsY0FBUSxNQUFNLFVBQVU7QUFDeEIsY0FBUSxNQUFNLFdBQVc7QUFDekIsY0FBUSxjQUFjLEtBQUs7QUFDM0IsY0FBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQ3RDLGFBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsWUFBSSxRQUFRLElBQUksZUFBZSxRQUFRO0FBQ3JDLGVBQUssaUJBQWlCLFFBQVEsQ0FBQztBQUFBLFFBQ2pDLE9BQU87QUFDTCxlQUFLLElBQUksU0FBUyxlQUFlO0FBQ2pDLGVBQUssb0JBQW9CO0FBQ3pCLGVBQUssV0FBVztBQUFBLFFBQ2xCO0FBQUEsTUFDRixDQUFDO0FBQ0QsV0FBSyxXQUFXLFlBQVksT0FBTztBQUNuQyxXQUFLLG9CQUFvQjtBQUFBLElBQzNCO0FBQUEsSUFFTyxpQkFBaUIsSUFBcUI7QUFFM0MsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUUvQixZQUFNLE9BQU8sU0FBUyxFQUFFO0FBQ3hCLFVBQUksQ0FBQyxLQUFNO0FBRVgsV0FBSyxNQUFNLFFBQVEsV0FBVztBQUM5QixXQUFLLFlBQVk7QUFDakIsV0FBSyxvQkFBb0I7QUFFekIsV0FBSyxVQUFVLFVBQVUsT0FBTyxRQUFRO0FBQ3hDLFdBQUssVUFBVSxVQUFVLE9BQU8saUJBQWlCO0FBQ2pELFdBQUssVUFBVSxjQUFjLEtBQUs7QUFDbEMsV0FBSyxTQUFTLGNBQWMsS0FBSztBQUNqQyxXQUFLLFFBQVEsY0FBYyxLQUFLO0FBQ2hDLFdBQUssV0FBVyxjQUFjLEtBQUs7QUFDbkMsV0FBSyxZQUFZLEtBQUssS0FBSztBQUUzQixXQUFLLFdBQVcsWUFBWTtBQUM1QixZQUFNLFFBQVEsU0FBUyxjQUFjLFFBQVE7QUFDN0MsWUFBTSxPQUFPO0FBQ2IsWUFBTSxZQUFZO0FBQ2xCLFlBQU0sTUFBTSxZQUFZO0FBQ3hCLFlBQU0sTUFBTSxVQUFVO0FBQ3RCLFlBQU0sTUFBTSxXQUFXO0FBQ3ZCLFlBQU0sY0FBYyxPQUFPLHFCQUFxQixxQkFBcUI7QUFDckUsWUFBTSxpQkFBaUIsU0FBUyxNQUFNO0FBQ3BDLGFBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsYUFBSyxXQUFXO0FBQUEsTUFDbEIsQ0FBQztBQUNELFdBQUssV0FBVyxZQUFZLEtBQUs7QUFBQSxJQUNuQztBQUFBLElBRU8saUJBQXVCO0FBQzVCLFdBQUssWUFBWTtBQUNqQixXQUFLLG9CQUFvQjtBQUN6QixXQUFLLFVBQVUsVUFBVSxPQUFPLFFBQVE7QUFDeEMsV0FBSyxVQUFVLFVBQVUsT0FBTyxpQkFBaUI7QUFFakQsV0FBSyxVQUFVLGNBQWM7QUFDN0IsV0FBSyxTQUFTLGNBQWM7QUFDNUIsV0FBSyxRQUFRLGNBQ1g7QUFDRixXQUFLLFdBQVcsY0FDZDtBQUVGLFlBQU0sV0FBVztBQUFBLFFBQ2YsRUFBRSxNQUFNLHVCQUFvQixZQUFZLDZFQUE2RTtBQUFBLFFBQ3JILEVBQUUsTUFBTSx5QkFBeUIsWUFBWSw2RkFBNkY7QUFBQSxRQUMxSSxFQUFFLE1BQU0sMkJBQTJCLFlBQVkseUZBQXNGO0FBQUEsUUFDckksRUFBRSxNQUFNLDBCQUEwQixZQUFZLGlGQUE0RTtBQUFBLFFBQzFILEVBQUUsTUFBTSxvQkFBb0IsWUFBWSx5RkFBeUY7QUFBQSxNQUNuSTtBQUNBLFdBQUssWUFBWSxRQUFRO0FBRXpCLFdBQUssV0FBVyxZQUFZO0FBQzVCLFlBQU0sWUFBWSxTQUFTLGNBQWMsUUFBUTtBQUNqRCxnQkFBVSxPQUFPO0FBQ2pCLGdCQUFVLFlBQVk7QUFDdEIsZ0JBQVUsY0FBYztBQUN4QixnQkFBVSxpQkFBaUIsU0FBUyxNQUFNO0FBQ3hDLGFBQUssTUFBTSxRQUFRLE9BQU87QUFDMUIsYUFBSyxpQkFBaUIsQ0FBQztBQUFBLE1BQ3pCLENBQUM7QUFDRCxXQUFLLFdBQVcsWUFBWSxTQUFTO0FBRXJDLFlBQU0sV0FBVyxTQUFTLGNBQWMsUUFBUTtBQUNoRCxlQUFTLE9BQU87QUFDaEIsZUFBUyxZQUFZO0FBQ3JCLGVBQVMsTUFBTSxZQUFZO0FBQzNCLGVBQVMsTUFBTSxVQUFVO0FBQ3pCLGVBQVMsTUFBTSxXQUFXO0FBQzFCLGVBQVMsY0FBYztBQUN2QixlQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDdkMsYUFBSyxNQUFNLFFBQVEsT0FBTztBQUMxQixhQUFLLFdBQVc7QUFBQSxNQUNsQixDQUFDO0FBQ0QsV0FBSyxXQUFXLFlBQVksUUFBUTtBQUFBLElBQ3RDO0FBQUEsSUFFUSxZQUFZLE9BQTBEO0FBQzVFLFdBQUssU0FBUyxZQUFZO0FBQzFCLGlCQUFXLEtBQUssT0FBTztBQUNyQixjQUFNLE1BQU0sU0FBUyxjQUFjLEtBQUs7QUFDeEMsWUFBSSxZQUFZO0FBQ2hCLFlBQUksWUFBWSxXQUFXLEVBQUUsSUFBSSxjQUFjLEVBQUUsVUFBVTtBQUMzRCxhQUFLLFNBQVMsWUFBWSxHQUFHO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsSUFFTyxhQUFtQjtBQUN4QixXQUFLLFVBQVUsVUFBVSxJQUFJLFFBQVE7QUFDckMsV0FBSyxVQUFVLFVBQVUsT0FBTyxpQkFBaUI7QUFDakQsV0FBSyxZQUFZO0FBQ2pCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssb0JBQW9CO0FBQUEsSUFDM0I7QUFBQSxJQUVPLFVBQVUsS0FBbUI7QUFDbEMsV0FBSyxZQUFZLGNBQWM7QUFDL0IsV0FBSyxZQUFZLFVBQVUsSUFBSSxNQUFNO0FBQ3JDLFVBQUksS0FBSyxlQUFlLE1BQU07QUFDNUIsZUFBTyxhQUFhLEtBQUssVUFBVTtBQUFBLE1BQ3JDO0FBQ0EsV0FBSyxhQUFhLE9BQU8sV0FBVyxNQUFNO0FBQ3hDLGFBQUssWUFBWSxVQUFVLE9BQU8sTUFBTTtBQUN4QyxhQUFLLGFBQWE7QUFBQSxNQUNwQixHQUFHLElBQUk7QUFBQSxJQUNUO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixZQUFNLE1BQU0sS0FBSyxJQUFJLGFBQWE7QUFDbEMsWUFBTSxPQUFPLEtBQUssSUFBSTtBQUV0QixXQUFLLGNBQWMsY0FBYyxLQUFLLElBQUksd0JBQXdCO0FBQ2xFLFdBQUssU0FBUyxjQUFjLE9BQU8sS0FBSyxLQUFLO0FBQzdDLFlBQU0saUJBQ0gsS0FBSyxlQUFlLFVBQVUsSUFBSSxNQUNsQyxLQUFLLGVBQWUsUUFBUSxJQUFJLE1BQ2hDLEtBQUssZUFBZSxTQUFTLElBQUk7QUFDcEMsV0FBSyxVQUFVLGNBQWMsR0FBRyxhQUFhO0FBRzdDLFdBQUssU0FBUyxjQUFjLFFBQVEsSUFBSSxZQUFZLFFBQVEsQ0FBQyxDQUFDO0FBQzlELFdBQUssWUFBWSxjQUFjLElBQUk7QUFFbkMsV0FBSyxVQUFVLGNBQWMsR0FBRyxJQUFJLE1BQU0sS0FBSztBQUMvQyxXQUFLLFNBQVMsTUFBTSxRQUFRLEdBQUcsS0FBSyxNQUFNLElBQUksTUFBTSxlQUFlLEdBQUcsQ0FBQztBQUN2RSxXQUFLLFdBQVcsY0FBYyxJQUFJLE1BQU07QUFFeEMsV0FBSyxPQUFPLGNBQWMsR0FBRyxJQUFJLFFBQVEsS0FBSztBQUM5QyxXQUFLLE1BQU0sTUFBTSxRQUFRLEdBQUcsS0FBSyxNQUFNLElBQUksUUFBUSxlQUFlLEdBQUcsQ0FBQztBQUN0RSxXQUFLLFFBQVEsY0FBYyxJQUFJLFFBQVE7QUFFdkMsV0FBSyxVQUFVLGNBQWMsR0FBRyxJQUFJLE1BQU0sS0FBSztBQUMvQyxXQUFLLFNBQVMsTUFBTSxRQUFRLEdBQUcsS0FBSyxNQUFNLElBQUksTUFBTSxlQUFlLEdBQUcsQ0FBQztBQUN2RSxXQUFLLFdBQVcsY0FBYyxJQUFJLE1BQU07QUFFeEMsV0FBSyxPQUFPLGNBQWMsR0FBRyxLQUFLLFlBQVk7QUFDOUMsV0FBSyxPQUFPLE1BQU0sUUFBUSxHQUFHLEtBQUssWUFBWTtBQUc5QyxVQUFJLFNBQVMsa0JBQWtCLEtBQUssY0FBYztBQUNoRCxhQUFLLGFBQWEsUUFBUSxJQUFJLFlBQVksUUFBUSxDQUFDO0FBQUEsTUFDckQ7QUFHQSxXQUFLLFFBQVEsY0FBYyxLQUFLLElBQUksU0FBUyxTQUFTO0FBQ3RELFdBQUssUUFBUSxVQUFVLE9BQU8sVUFBVSxDQUFDLEtBQUssSUFBSSxNQUFNO0FBQ3hELFdBQUssVUFBVSxVQUFVLE9BQU8sVUFBVSxLQUFLLElBQUksb0JBQW9CLENBQUM7QUFDeEUsV0FBSyxVQUFVLFVBQVUsT0FBTyxVQUFVLEtBQUssSUFBSSxvQkFBb0IsQ0FBQztBQUN4RSxXQUFLLFdBQVcsVUFBVSxPQUFPLFVBQVUsS0FBSyxJQUFJLG9CQUFvQixFQUFFO0FBRTFFLFdBQUssUUFBUSxjQUFjLEtBQUssTUFBTSxhQUFhLFVBQVUsYUFBYTtBQUMxRSxXQUFLLFFBQVEsVUFBVSxPQUFPLFVBQVUsS0FBSyxNQUFNLGFBQWEsU0FBUztBQUV6RSxXQUFLLFNBQVMsVUFBVSxPQUFPLGVBQWUsS0FBSyxJQUFJLFdBQVc7QUFDbEUsV0FBSyxTQUFTLGNBQWMsS0FBSyxJQUFJLGNBQWMsY0FBYztBQUVqRSxXQUFLLFFBQVEsY0FBYyxLQUFLLE1BQU0sUUFBUSxJQUFJLGNBQWM7QUFDaEUsV0FBSyxRQUFRLFVBQVUsT0FBTyxVQUFVLENBQUMsS0FBSyxNQUFNLFFBQVEsQ0FBQztBQUc3RCxNQUFDLENBQUMsVUFBVSxXQUFXLFNBQVMsUUFBUSxFQUFtQixRQUFRLENBQUMsU0FBUztBQUMzRSxjQUFNLE1BQU0sS0FBSyxTQUFTLElBQUk7QUFDOUIsY0FBTSxNQUFNLElBQUksY0FBYyxXQUFXO0FBQ3pDLFlBQUksVUFBVSxPQUFPLFVBQVUsS0FBSyxJQUFJLGVBQWUsSUFBSTtBQUUzRCxZQUFJLFNBQVMsVUFBVTtBQUNyQixjQUFJLFVBQVUsT0FBTyxRQUFRO0FBQzdCLGNBQUksY0FBYyxHQUFHLEtBQUssSUFBSSxRQUFRLE1BQU07QUFBQSxRQUM5QyxPQUFPO0FBQ0wsZ0JBQU0sS0FBSztBQUNYLGdCQUFNLFdBQVcsS0FBSyxlQUFlLEVBQUU7QUFDdkMsZ0JBQU0sV0FBVyxLQUFLLGVBQWUsRUFBRTtBQUN2QyxjQUFJLFVBQVUsT0FBTyxVQUFVLENBQUMsUUFBUTtBQUN4QyxjQUFJLGNBQWMsV0FBVyxhQUFhLFdBQVcsWUFBWSxZQUFZLEVBQUUsRUFBRTtBQUFBLFFBQ25GO0FBQUEsTUFDRixDQUFDO0FBRUQsVUFBSSxLQUFLLElBQUksZUFBZSxVQUFVO0FBQ3BDLGFBQUsscUJBQXFCO0FBQUEsTUFDNUIsT0FBTztBQUNMLGNBQU0sT0FBTyxZQUFZLEtBQUssSUFBSSxVQUF1QjtBQUN6RCxhQUFLLFVBQVUsY0FBYyw2QkFBNkIsS0FBSyxTQUFTO0FBQUEsTUFDMUU7QUFFQSxXQUFLLEtBQUs7QUFDVixXQUFLLG9CQUFvQjtBQUFBLElBQzNCO0FBQUEsRUFDRjs7O0FOaGRBLGlCQUFlLFlBQTJCO0FBRXhDLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFlBQU0sU0FBUyxNQUFNLE1BQU0sTUFBTSxNQUFNO0FBQUEsTUFBQyxDQUFDO0FBQUEsSUFDM0M7QUFFQSxVQUFNLFFBQVEsWUFBWTtBQUFBLE1BQ3hCLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLGdCQUFnQjtBQUFBLElBQ2xCLENBQUM7QUFHRCxTQUFLLE1BQU0sS0FBSztBQUFBLE1BQ2QsS0FBSztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLElBQ1IsQ0FBQztBQUVELFFBQUksTUFBNEI7QUFFaEMsVUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQUEsTUFDL0Isa0JBQWtCLENBQUMsT0FBTztBQUN4QixhQUFLLGlCQUFpQixFQUFFO0FBQUEsTUFDMUI7QUFBQSxNQUNBLFNBQVMsQ0FBQyxRQUFRO0FBQ2hCLGFBQUssVUFBVSxHQUFHO0FBQUEsTUFDcEI7QUFBQSxNQUNBLFVBQVUsTUFBTTtBQUNkLGNBQU0sUUFBUSxXQUFXO0FBQ3pCLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLGVBQWUsTUFBTTtBQUNuQixhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsSUFDRixDQUFDO0FBRUQsVUFBTSxRQUFRLElBQUksYUFBYTtBQUUvQixVQUFNLGdCQUFnQixNQUF5QjtBQUM3QyxZQUFNLE1BQU0sSUFBSSxhQUFhO0FBQzdCLFlBQU0sT0FBTyxJQUFJO0FBQ2pCLFlBQU0sdUJBQ0gsS0FBSyxlQUFlLFVBQVUsSUFBSSxNQUNsQyxLQUFLLGVBQWUsUUFBUSxJQUFJLE1BQ2hDLEtBQUssZUFBZSxTQUFTLElBQUk7QUFFcEMsYUFBTztBQUFBLFFBQ0wsUUFBUSxNQUFNLElBQUksU0FBUztBQUFBLFFBQzNCLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFVBQ04sWUFBWSxJQUFJO0FBQUEsVUFDaEIsVUFBVSxNQUFNO0FBQUEsVUFDaEIsYUFBYSxJQUFJO0FBQUEsVUFDakIsYUFBYSxPQUFPLElBQUksWUFBWSxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQzlDLGNBQWMsS0FBSztBQUFBLFVBQ25CO0FBQUEsVUFDQSxvQkFBb0IsS0FBSyxjQUFjO0FBQUEsUUFDekM7QUFBQSxRQUNBLFFBQVEsSUFBSTtBQUFBLFFBQ1osaUJBQWlCLElBQUk7QUFBQSxRQUNyQixVQUFVLElBQUk7QUFBQSxRQUNkLGNBQWMsTUFBTSxJQUFJLG9CQUFvQjtBQUFBLE1BQzlDO0FBQUEsSUFDRjtBQUVBLFVBQU0sa0JBQWtCLE1BQVk7QUFDbEMsVUFBSSxPQUFPLE1BQU07QUFDZixlQUFPLEtBQUssUUFBUSxjQUFjO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBRUEsVUFBTSxJQUFJLGNBQWMsS0FBSyxPQUFPLE9BQU8sZUFBZTtBQUUxRCxVQUFNLE9BQU8sSUFBSSxlQUFBQyxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsTUFDZixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLEtBQUs7QUFBQSxJQUNmLENBQUM7QUFHRCxTQUFLLE1BQU0sTUFBTSxnQkFBZ0I7QUFBQSxNQUMvQjtBQUFBLE1BQ0E7QUFBQSxNQUNBLGNBQWMsTUFBTTtBQUNsQixhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsTUFDQSxnQkFBZ0IsTUFBTTtBQUNwQixhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsSUFDRixDQUFDO0FBR0QsV0FBTyxZQUFZLE1BQU07QUFDdkIsVUFBSSxPQUFPLElBQUksV0FBVyxXQUFXO0FBQ25DLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGLEdBQUcsR0FBRztBQUdOLFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsT0FBTztBQUN4RCxTQUFHLGVBQWU7QUFBQSxJQUNwQixDQUFDO0FBRUQsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLE9BQU8sY0FBYztBQUFBLE1BQ3JCLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixnQkFBTSxlQUFlLEVBQUU7QUFBQSxRQUN6QjtBQUNBLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLE9BQU8sTUFBTTtBQUNYLFlBQUksU0FBUztBQUNiLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFFBQVEsTUFBTTtBQUNaLFlBQUksU0FBUztBQUNiLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLGNBQWMsTUFBTTtBQUNsQixhQUFLLGFBQWE7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsWUFBWSxDQUFDLFNBQWlCO0FBQzVCLFlBQUksZUFBZSxJQUFJO0FBQ3ZCLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLGFBQWEsQ0FBQyxTQUFtQjtBQUMvQixjQUFNLFlBQVksSUFBSTtBQUN0QixhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsTUFDQSxhQUFhLE1BQU07QUFDakIsWUFBSSxlQUFlLENBQUMsSUFBSSxXQUFXO0FBQ25DLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLGdCQUFnQixDQUFDLFNBQWlCLFlBQW9CO0FBQ3BELGNBQU0sbUJBQW1CLFNBQVMsT0FBTztBQUN6QyxhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsTUFDQSxhQUFhLENBQUMsU0FBb0I7QUFDaEMsY0FBTSxLQUFLLE1BQU0sc0JBQXNCLElBQUk7QUFDM0MsYUFBSyxRQUFRO0FBQ2IsZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
