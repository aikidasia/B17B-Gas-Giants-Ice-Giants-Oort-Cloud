(() => {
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
  var LabAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.68,
        muteStorageKey: "cosmic_channel_mixer_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_space_lab.mp3",
        click: "assets/audio/sfx_click.wav",
        slider: "assets/audio/sfx_slider.wav",
        lock: "assets/audio/sfx_lock.wav",
        chime: "assets/audio/sfx_chime.wav",
        blink: "assets/audio/sfx_blink.wav",
        popup: "assets/audio/sfx_popup.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playClick() {
      this.audio.unlock();
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.04, minGapMs: 30 });
    }
    playSliderTick() {
      this.audio.unlock();
      this.audio.playSfx("slider", { volume: 0.32, jitter: 0.06, minGapMs: 55 });
    }
    playLock() {
      this.audio.unlock();
      this.audio.playSfx("lock", { volume: 0.65, minGapMs: 120 });
    }
    playChime() {
      this.audio.unlock();
      this.audio.playSfx("chime", { volume: 0.78, minGapMs: 250 });
    }
    playBlink() {
      this.audio.unlock();
      this.audio.playSfx("blink", { volume: 0.5, minGapMs: 60 });
    }
    playPopup() {
      this.audio.unlock();
      this.audio.playSfx("popup", { volume: 0.52, minGapMs: 100 });
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/missions.ts
  var MISSIONS = [
    {
      id: "jupiter",
      index: 0,
      planetName: "Jupiter",
      subtitle: "Great Red Spot & Ammonia Clouds",
      probeName: "Probe J-7 Optical Imager",
      initialMode: "true",
      targetMode: "true",
      objectiveText: "Align the Red, Green, and Blue grayscale frames and fix exposure drift to reveal Jupiter in True Human-Eye Color.",
      trueGlowColor: "rgba(244, 186, 120, 0.34)",
      falseGlowColor: "rgba(84, 214, 255, 0.38)",
      channels: [
        {
          id: "red",
          label: "Red Filter",
          wavelength: "650 nm",
          shortCode: "R",
          swatchColor: "#ff5d6c",
          trueColorTint: [1, 0.06, 0.02],
          falseColorTint: [1, 0.35, 0.1],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: -14,
          initialOffsetY: 9,
          targetExposure: 1,
          initialExposure: 0.62,
          plainExplanation: "Captures red light bouncing off Jupiter\u2019s rust-colored storm clouds and bright ammonia bands.",
          scienceDetail: "Spacecraft shoot sharp black-and-white pictures through a rotating glass red filter, then scientists tint it red on Earth."
        },
        {
          id: "green",
          label: "Green Filter",
          wavelength: "550 nm",
          shortCode: "G",
          swatchColor: "#4be38a",
          trueColorTint: [0.05, 1, 0.04],
          falseColorTint: [0.15, 0.95, 0.85],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: 11,
          initialOffsetY: -10,
          targetExposure: 1,
          initialExposure: 1.38,
          plainExplanation: "Measures middle-spectrum green light, balancing the warm cream cloud zones and darker belts.",
          scienceDetail: "Because Jupiter spins once every 10 hours, the probe shifts between snapshots\u2014causing green and red fringes until aligned."
        },
        {
          id: "blue",
          label: "Blue Filter",
          wavelength: "450 nm",
          shortCode: "B",
          swatchColor: "#4fa8ff",
          trueColorTint: [0.02, 0.08, 1],
          falseColorTint: [0.62, 0.25, 1],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: 8,
          initialOffsetY: 13,
          targetExposure: 1,
          initialExposure: 0.68,
          plainExplanation: "Picks up short blue wavelengths. The Great Red Spot looks very dark here because it absorbs blue light!",
          scienceDetail: "When Red, Green, and Blue grayscale frames line up pixel-for-pixel, they recreate what human eyes would see from space."
        }
      ],
      introConcept: {
        id: "concept_grayscale",
        badge: "SPACE CAMERA BASICS",
        title: "Why Do Space Probes Shoot in Grayscale?",
        body: "Deep-space cameras don\u2019t use normal phone color sensors. Instead, they snap ultra-sharp black-and-white photos through separate color filters. Combining those frames lets scientists make both natural True Color portraits and special chemistry maps!",
        tip: "Line up the shifted R, G, and B channels and tune their Exposure until each channel locks green."
      },
      trivia: {
        planetId: "jupiter",
        title: "Jupiter\u2019s Giant Storm & Ammonia Swirls",
        subtitle: "Unlocked by High-Accuracy True Color Calibration",
        imagePath: "assets/trivia_jupiter.png",
        facts: [
          "The Great Red Spot is a raging high-pressure storm wider than Earth that has been swirling for over 300 years.",
          "Jupiter\u2019s striped cream and rust bands are made of frozen ammonia crystals whipped around the planet by jet streams faster than 350 mph.",
          "In blue-filter raw frames, the Great Red Spot looks nearly black because its chemical compounds soak up blue sunlight!"
        ],
        realWorldNote: "Real mission teams at NASA and ESA align raw filter frames from probes like Juno and Cassini using this exact workflow."
      }
    },
    {
      id: "uranus",
      index: 1,
      planetName: "Uranus",
      subtitle: "Hidden Methane Haze & Polar Hood",
      probeName: "Probe U-4 Spectral Imager",
      initialMode: "true",
      targetMode: "false",
      objectiveText: "Switch to False-Color Science mode, then align Red, Methane (890nm), and Infrared channels to uncover Uranus\u2019s hidden polar hood and storm bands.",
      trueGlowColor: "rgba(130, 224, 232, 0.32)",
      falseGlowColor: "rgba(232, 114, 255, 0.42)",
      channels: [
        {
          id: "red",
          label: "Red Filter",
          wavelength: "650 nm",
          shortCode: "R",
          swatchColor: "#ff6b78",
          trueColorTint: [0.52, 0.86, 0.9],
          falseColorTint: [0.06, 0.56, 0.78],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: -12,
          initialOffsetY: -9,
          targetExposure: 1,
          initialExposure: 1.35,
          plainExplanation: "Shows the smooth aquamarine upper atmosphere that human eyes see from space.",
          scienceDetail: "Methane gas in Uranus\u2019s sky absorbs red sunlight, leaving the planet looking like a pale blue-green marble in True Color."
        },
        {
          id: "methane",
          label: "Methane Band",
          wavelength: "890 nm",
          shortCode: "CH4",
          swatchColor: "#e86bff",
          trueColorTint: [0.16, 0.22, 0.26],
          falseColorTint: [0.85, 0.14, 0.72],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: 15,
          initialOffsetY: 11,
          targetExposure: 1,
          initialExposure: 0.56,
          plainExplanation: "A special invisible-light filter tuned to methane gas! Deep clouds look dark while high-altitude polar haze glows bright.",
          scienceDetail: "At 890 nanometers, methane molecules soak up almost all sunlight\u2014so only the highest ice clouds and polar hood reflect light back."
        },
        {
          id: "ir",
          label: "Infrared Filter",
          wavelength: "1600 nm",
          shortCode: "IR",
          swatchColor: "#ffb347",
          trueColorTint: [0.08, 0.12, 0.16],
          falseColorTint: [0.76, 0.44, 0.08],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: -9,
          initialOffsetY: 14,
          targetExposure: 1,
          initialExposure: 1.42,
          plainExplanation: "Peers deeper through the chilly haze to spotlight hidden storm belts and Uranus\u2019s faint tilted rings.",
          scienceDetail: "Because human eyes cannot see infrared or 890nm methane light, scientists assign bright false colors so our brains can spot patterns."
        }
      ],
      introConcept: {
        id: "concept_false_color",
        badge: "NEW SYSTEM: FALSE-COLOR SCIENCE",
        title: "Seeing the Invisible with Methane & Infrared",
        body: "In True Color, Uranus looks like a smooth pale-blue billiard ball! Its storms are hidden under chilly methane haze. Switch to False-Color Science mode to map invisible Methane (890 nm) and Infrared light into vivid colors our eyes can read.",
        tip: 'Click "False-Color Science" in the top bar first, then align all 3 filters!'
      },
      trivia: {
        planetId: "uranus",
        title: "Uranus\u2019s Sideways Spin & Methane Polar Hood",
        subtitle: "Unlocked by High-Accuracy False-Color Calibration",
        imagePath: "assets/trivia_uranus.png",
        facts: [
          "Uranus is tipped 98 degrees on its side\u2014it rolls around the Sun like a giant bowling ball, giving each pole 42 years of nonstop sunlight!",
          "When spring arrives at a pole, sunlight triggers a bright glowing cap of frozen methane haze called the Polar Hood.",
          "False-color infrared and methane images revealed huge hidden storm clouds and delicate vertical rings that looked invisible in early snapshots."
        ],
        realWorldNote: "Astronomers using the Hubble and Webb space telescopes rely on 890 nm methane filters to track Uranus\u2019s seasonal weather."
      }
    },
    {
      id: "neptune",
      index: 2,
      planetName: "Neptune",
      subtitle: "Deep Supersonic Storms & Methane-Ice Clouds",
      probeName: "Probe N-9 Deep-Space Imager",
      initialMode: "false",
      targetMode: "false",
      objectiveText: "Calibrate all 4 spectral channels (UV, Red, Methane, Infrared) in False-Color Science mode to map Neptune\u2019s supersonic dark vortex and high methane-ice clouds.",
      trueGlowColor: "rgba(72, 130, 255, 0.36)",
      falseGlowColor: "rgba(110, 240, 255, 0.42)",
      channels: [
        {
          id: "uv",
          label: "Ultraviolet",
          wavelength: "340 nm",
          shortCode: "UV",
          swatchColor: "#9b7bff",
          trueColorTint: [0.12, 0.22, 0.48],
          falseColorTint: [0.58, 0.32, 1],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: -15,
          initialOffsetY: -11,
          targetExposure: 1,
          initialExposure: 0.6,
          plainExplanation: "Detects high-energy ultraviolet light scattered by thin upper-atmosphere haze around Neptune\u2019s storms.",
          scienceDetail: "UV frames highlight the bright icy collar ringing Neptune\u2019s dark vortices and show where upper haze thickens near the poles."
        },
        {
          id: "red",
          label: "Red Filter",
          wavelength: "650 nm",
          shortCode: "R",
          swatchColor: "#ff6472",
          trueColorTint: [0.16, 0.42, 0.88],
          falseColorTint: [0.12, 0.48, 1],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: 13,
          initialOffsetY: -8,
          targetExposure: 1,
          initialExposure: 1.36,
          plainExplanation: "Anchors the deep royal-blue atmosphere and sharply outlines the swirling Dark Vortex.",
          scienceDetail: "Deep inside the dark vortex, fewer bright cloud decks block the view, creating a dramatic oval hole in the atmosphere."
        },
        {
          id: "methane",
          label: "Methane Band",
          wavelength: "890 nm",
          shortCode: "CH4",
          swatchColor: "#36f2e6",
          trueColorTint: [0.22, 0.32, 0.42],
          falseColorTint: [0.18, 1, 0.96],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: 10,
          initialOffsetY: 15,
          targetExposure: 1,
          initialExposure: 0.58,
          plainExplanation: "Makes high-altitude frozen methane-ice cirrus streaks glow like neon ribbons against the dark sky!",
          scienceDetail: "These companion clouds form like mountain wave clouds on Earth as supersonic winds rush up and over the dark storm."
        },
        {
          id: "ir",
          label: "Infrared Filter",
          wavelength: "1600 nm",
          shortCode: "IR",
          swatchColor: "#ffaa44",
          trueColorTint: [0.06, 0.1, 0.18],
          falseColorTint: [1, 0.52, 0.18],
          targetOffsetX: 0,
          targetOffsetY: 0,
          initialOffsetX: -11,
          initialOffsetY: 12,
          targetExposure: 1,
          initialExposure: 1.4,
          plainExplanation: "Maps warmer deep cloud bands and bright equatorial energy rising from inside Neptune.",
          scienceDetail: "Neptune radiates more than twice as much heat from its interior as it receives from the distant Sun, powering extreme weather."
        }
      ],
      introConcept: {
        id: "concept_multispectral",
        badge: "NEW FILTER: ULTRAVIOLET 340 nm",
        title: "Full Multi-Spectral Storm Mapping",
        body: "Welcome to the outer Solar System! You now have 4 spacecraft filters\u2014including Ultraviolet (340 nm) to spot upper haze, Methane (890 nm) for bright ice streaks, and Infrared (1600 nm) for deep thermal bands.",
        tip: "Align all 4 filters in False-Color Science mode\u2014try dragging directly on Neptune to line up each layer!"
      },
      trivia: {
        planetId: "neptune",
        title: "Supersonic Winds & Methane-Ice Clouds",
        subtitle: "Unlocked by High-Accuracy Multi-Spectral Calibration",
        imagePath: "assets/trivia_neptune.png",
        facts: [
          "Neptune has the fastest winds in our Solar System\u2014screaming at over 1,200 mph, faster than the speed of sound on Earth!",
          "Bright white-cyan streaks spotted in 890 nm Methane frames are frozen methane-ice clouds floating high above the deep dark vortex.",
          "Unlike Jupiter\u2019s centuries-old Great Red Spot, Neptune\u2019s giant Dark Spots appear, drift across the planet, and vanish over a few years."
        ],
        realWorldNote: "Combining UV, Visible, Methane, and Infrared filters lets planetary scientists build 3D weather maps of alien atmospheres."
      }
    }
  ];

  // src/planetRenderer.ts
  var TEX_SIZE = 256;
  var HALF = TEX_SIZE / 2;
  var PLANET_R = 104;
  function clamp012(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function smoothstep(edge0, edge1, x) {
    const t = clamp012((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }
  function hash2(ix, iy, seed) {
    let n = ix * 374761393 + iy * 668265263 + seed * 1442695041;
    n = (n ^ n >> 13) * 1274126177;
    return ((n ^ n >> 16) >>> 0) / 4294967295;
  }
  function noise2(x, y, seed) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed);
    const b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed);
    const d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, seed, octaves = 4) {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < octaves; i++) {
      val += amp * noise2(x * freq, y * freq, seed + i * 31);
      freq *= 2.05;
      amp *= 0.5;
    }
    return val;
  }
  var PlanetCompositor = class {
    cache = /* @__PURE__ */ new Map();
    offscreen;
    offCtx;
    imageData;
    bgImage;
    bgReady = false;
    stars = [];
    lockPulse = 0;
    lockPulseColor = "#4ef2a1";
    time = 0;
    constructor() {
      this.offscreen = document.createElement("canvas");
      this.offscreen.width = TEX_SIZE;
      this.offscreen.height = TEX_SIZE;
      const ctx = this.offscreen.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.offCtx = ctx;
      this.imageData = ctx.createImageData(TEX_SIZE, TEX_SIZE);
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/bg_observatory.png";
      for (let i = 0; i < 55; i++) {
        this.stars.push({
          x: hash2(i, 1, 901),
          y: hash2(i, 2, 901),
          r: 0.7 + hash2(i, 3, 901) * 1.5,
          phase: hash2(i, 4, 901) * Math.PI * 2,
          speed: 0.8 + hash2(i, 5, 901) * 1.8
        });
      }
    }
    triggerLockPulse(color = "#4ef2a1") {
      this.lockPulse = 1;
      this.lockPulseColor = color;
    }
    step(dt) {
      this.time += dt;
      if (this.lockPulse > 0) {
        this.lockPulse = Math.max(0, this.lockPulse - dt * 1.9);
      }
    }
    getBakedPlanet(id) {
      const existing = this.cache.get(id);
      if (existing) return existing;
      const total = TEX_SIZE * TEX_SIZE;
      const alpha = new Float32Array(total);
      const baked = { id, channels: {}, alpha };
      if (id === "jupiter") {
        const rBuf = new Float32Array(total);
        const gBuf = new Float32Array(total);
        const bBuf = new Float32Array(total);
        for (let py = 0; py < TEX_SIZE; py++) {
          for (let px = 0; px < TEX_SIZE; px++) {
            const idx = py * TEX_SIZE + px;
            const dx = (px - HALF) / PLANET_R;
            const dy = (py - HALF) / (PLANET_R * 0.935);
            const r2 = dx * dx + dy * dy;
            if (r2 > 1.02) continue;
            const edge = 1 - smoothstep(0.96, 1.01, Math.sqrt(r2));
            alpha[idx] = edge;
            const z = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
            const lon = Math.atan2(dx, Math.max(0.08, z));
            const lat = Math.asin(Math.max(-1, Math.min(1, dy)));
            const sun = clamp012(0.32 + 0.78 * (dx * -0.35 + dy * -0.22 + z * 0.92));
            const limb = Math.pow(z, 0.38);
            const warp = (fbm(lon * 2.2 + 4, lat * 4.5 + 2, 17, 4) - 0.5) * 0.24;
            const fineTurb = (fbm(lon * 6.5, lat * 11, 43, 3) - 0.5) * 0.14;
            const bandLat = lat + warp;
            const eqZone = Math.exp(-Math.pow((bandLat - 0) / 0.17, 2));
            const seb = Math.exp(-Math.pow((bandLat - 0.3) / 0.14, 2));
            const neb = Math.exp(-Math.pow((bandLat + 0.28) / 0.13, 2));
            const stz = Math.exp(-Math.pow((bandLat - 0.54) / 0.12, 2));
            const ntz = Math.exp(-Math.pow((bandLat + 0.52) / 0.12, 2));
            const polar = smoothstep(0.75, 1.25, Math.abs(lat));
            const ripples = Math.sin(bandLat * 24 + fineTurb * 14) * 0.08;
            const gx = (lon - 0.28) / 0.3;
            const gy = (lat - 0.34) / 0.16;
            const gr = Math.sqrt(gx * gx + gy * gy);
            const grsMask = 1 - smoothstep(0.62, 1.05, gr);
            const grsSwirl = Math.sin(gr * 14 - Math.atan2(gy, gx) * 2) * 0.12 * grsMask;
            const ox = (lon + 0.42) / 0.11;
            const oy = (lat - 0.56) / 0.08;
            const oval = 1 - smoothstep(0.5, 1, Math.sqrt(ox * ox + oy * oy));
            const grain = (hash2(px, py, 101) - 0.5) * 0.025;
            const baseBright = 0.72 + eqZone * 0.22 + stz * 0.14 + ntz * 0.12 - seb * 0.26 - neb * 0.24 - polar * 0.22 + ripples + fineTurb * 0.45 + oval * 0.22;
            const rVal = (baseBright + seb * 0.12 + neb * 0.1 + grsMask * (0.28 + grsSwirl) + grain) * sun * limb;
            const gVal = (baseBright * 0.9 - seb * 0.04 - grsMask * (0.14 - grsSwirl * 0.7) + grain) * sun * limb;
            const bVal = (baseBright * 0.76 - seb * 0.12 - neb * 0.1 - grsMask * 0.42 + polar * 0.08 + grain) * sun * limb;
            rBuf[idx] = clamp012(rVal * 1.18);
            gBuf[idx] = clamp012(gVal * 1.14);
            bBuf[idx] = clamp012(bVal * 1.12);
          }
        }
        baked.channels.red = rBuf;
        baked.channels.green = gBuf;
        baked.channels.blue = bBuf;
      } else if (id === "uranus") {
        const rBuf = new Float32Array(total);
        const ch4Buf = new Float32Array(total);
        const irBuf = new Float32Array(total);
        for (let py = 0; py < TEX_SIZE; py++) {
          for (let px = 0; px < TEX_SIZE; px++) {
            const idx = py * TEX_SIZE + px;
            const dx = (px - HALF) / PLANET_R;
            const dy = (py - HALF) / PLANET_R;
            const r2 = dx * dx + dy * dy;
            const ringX = dx * 0.96 - dy * 0.28;
            const ringY = dx * 0.28 + dy * 0.96;
            const ringDist = Math.sqrt((ringX / 0.38) ** 2 + (ringY / 1.24) ** 2);
            const ringBand = Math.exp(-Math.pow((ringDist - 1) / 0.045, 2)) * 0.75 + Math.exp(-Math.pow((ringDist - 0.91) / 0.025, 2)) * 0.35;
            const inFrontOfPlanet = ringX > 0;
            if (r2 > 1.02) {
              if (ringBand > 0.03) {
                alpha[idx] = clamp012(ringBand * 0.85);
                rBuf[idx] = clamp012(ringBand * 0.22);
                ch4Buf[idx] = clamp012(ringBand * 0.42);
                irBuf[idx] = clamp012(ringBand * 0.92);
              }
              continue;
            }
            const edge = 1 - smoothstep(0.96, 1.01, Math.sqrt(r2));
            alpha[idx] = Math.max(edge, ringBand * 0.8);
            const z = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
            const sun = clamp012(0.38 + 0.72 * (dx * -0.32 + dy * -0.18 + z * 0.93));
            const limb = Math.pow(z, 0.34);
            const lat = Math.asin(Math.max(-1, Math.min(1, dx * 0.92 + dy * 0.34)));
            const lon = Math.atan2(dy * 0.92 - dx * 0.34, Math.max(0.08, z));
            const turb = (fbm(lon * 3 + 9, lat * 5 + 3, 211, 4) - 0.5) * 0.16;
            const polarHood = smoothstep(0.32, 0.92, lat + turb * 0.5);
            const hiddenBands = Math.sin((lat + turb * 0.35) * 18) * 0.5 + 0.5;
            const s1 = 1 - smoothstep(0.35, 1, Math.hypot((lat + 0.22) / 0.14, (lon - 0.24) / 0.2));
            const s2 = 1 - smoothstep(0.35, 1, Math.hypot((lat - 0.12) / 0.11, (lon + 0.35) / 0.16));
            const grain = (hash2(px, py, 202) - 0.5) * 0.025;
            const rVal = (0.68 + polarHood * 0.12 + hiddenBands * 0.05 + grain) * sun * limb;
            const ch4Val = (0.16 + polarHood * 0.72 + s1 * 0.58 + s2 * 0.44 + hiddenBands * 0.14 + grain) * sun * limb;
            const irVal = (0.24 + hiddenBands * 0.42 + polarHood * 0.26 + s1 * 0.38 + s2 * 0.52 + grain) * sun * limb;
            const frontRingBoost = inFrontOfPlanet ? ringBand : 0;
            rBuf[idx] = clamp012(rVal * 1.12 + frontRingBoost * 0.15);
            ch4Buf[idx] = clamp012(ch4Val * 1.18 + frontRingBoost * 0.28);
            irBuf[idx] = clamp012(irVal * 1.18 + frontRingBoost * 0.75);
          }
        }
        baked.channels.red = rBuf;
        baked.channels.methane = ch4Buf;
        baked.channels.ir = irBuf;
      } else {
        const uvBuf = new Float32Array(total);
        const rBuf = new Float32Array(total);
        const ch4Buf = new Float32Array(total);
        const irBuf = new Float32Array(total);
        for (let py = 0; py < TEX_SIZE; py++) {
          for (let px = 0; px < TEX_SIZE; px++) {
            const idx = py * TEX_SIZE + px;
            const dx = (px - HALF) / PLANET_R;
            const dy = (py - HALF) / (PLANET_R * 0.98);
            const r2 = dx * dx + dy * dy;
            if (r2 > 1.02) continue;
            const edge = 1 - smoothstep(0.96, 1.01, Math.sqrt(r2));
            alpha[idx] = edge;
            const z = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
            const lon = Math.atan2(dx, Math.max(0.08, z));
            const lat = Math.asin(Math.max(-1, Math.min(1, dy)));
            const sun = clamp012(0.3 + 0.78 * (dx * -0.34 + dy * -0.2 + z * 0.92));
            const limb = Math.pow(z, 0.36);
            const warp = (fbm(lon * 2.6 + 2, lat * 5.2 + 7, 307, 4) - 0.5) * 0.22;
            const jets = Math.sin((lat + warp * 0.45) * 20) * 0.5 + 0.5;
            const vx = (lon + 0.24) / 0.28;
            const vy = (lat - 0.18) / 0.15;
            const vr = Math.sqrt(vx * vx + vy * vy);
            const darkSpot = 1 - smoothstep(0.55, 1.02, vr);
            const vortexRim = Math.exp(-Math.pow((vr - 0.95) / 0.22, 2));
            const streak1 = 1 - smoothstep(0.3, 1, Math.hypot((lon + 0.2) / 0.34, (lat - 0.34) / 0.055));
            const streak2 = 1 - smoothstep(0.3, 1, Math.hypot((lon - 0.34) / 0.28, (lat + 0.26) / 0.05));
            const streak3 = 1 - smoothstep(0.3, 1, Math.hypot((lon - 0.12) / 0.22, (lat - 0.54) / 0.065));
            const iceClouds = clamp012(streak1 * 1 + streak2 * 0.85 + streak3 * 0.75 + vortexRim * 0.35);
            const southPole = smoothstep(0.55, 1.05, lat);
            const northCollar = smoothstep(0.55, 1.05, -lat);
            const grain = (hash2(px, py, 303) - 0.5) * 0.025;
            const uvVal = (0.36 + northCollar * 0.38 + southPole * 0.24 + vortexRim * 0.42 + jets * 0.18 - darkSpot * 0.24 + grain) * sun * limb;
            const rVal = (0.62 + jets * 0.18 - darkSpot * 0.48 + iceClouds * 0.22 + grain) * sun * limb;
            const ch4Val = (0.12 + iceClouds * 0.86 + jets * 0.12 - darkSpot * 0.1 + grain) * sun * limb;
            const irVal = (0.18 + southPole * 0.58 + jets * 0.34 + vortexRim * 0.28 + grain) * sun * limb;
            uvBuf[idx] = clamp012(uvVal * 1.15);
            rBuf[idx] = clamp012(rVal * 1.15);
            ch4Buf[idx] = clamp012(ch4Val * 1.22);
            irBuf[idx] = clamp012(irVal * 1.16);
          }
        }
        baked.channels.uv = uvBuf;
        baked.channels.red = rBuf;
        baked.channels.methane = ch4Buf;
        baked.channels.ir = irBuf;
      }
      this.cache.set(id, baked);
      return baked;
    }
    /** Render a single filter's raw grayscale probe thumbnail onto a small canvas */
    renderChannelThumbnail(canvas, planetId, filterId) {
      const baked = this.getBakedPlanet(planetId);
      const buf = baked.channels[filterId];
      if (!buf) return;
      const w = canvas.width;
      const h = canvas.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let y = 0; y < h; y++) {
        const sy = Math.floor(y / h * TEX_SIZE);
        for (let x = 0; x < w; x++) {
          const sx = Math.floor(x / w * TEX_SIZE);
          const sIdx = sy * TEX_SIZE + sx;
          const a = baked.alpha[sIdx];
          const v = Math.round(clamp012(buf[sIdx] * 1.08) * 255);
          const dIdx = (y * w + x) * 4;
          if (a > 0.02) {
            data[dIdx] = v;
            data[dIdx + 1] = v;
            data[dIdx + 2] = v;
            data[dIdx + 3] = Math.round(a * 255);
          } else {
            data[dIdx] = 10;
            data[dIdx + 1] = 15;
            data[dIdx + 2] = 28;
            data[dIdx + 3] = 255;
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    /** Composite all active channels and draw the full Planetary Viewport */
    renderViewport(canvas, mission, channels, mode, blinking, selectedChannelId, overallAccuracy, showReticle) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.fillStyle = "#070b18";
      ctx.fillRect(0, 0, cw, ch);
      if (this.bgReady) {
        const imgAspect = this.bgImage.width / this.bgImage.height;
        const canAspect = cw / ch;
        let dw = cw;
        let dh = ch;
        let dx = 0;
        let dy = 0;
        if (canAspect > imgAspect) {
          dh = cw / imgAspect;
          dy = (ch - dh) * 0.5;
        } else {
          dw = ch * imgAspect;
          dx = (cw - dw) * 0.5;
        }
        ctx.globalAlpha = 0.65;
        ctx.drawImage(this.bgImage, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
      for (const s of this.stars) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
        ctx.fillStyle = `rgba(215, 238, 255, ${(twinkle * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * cw, s.y * ch, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.25, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.7);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(3,6,14,0.62)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, cw, ch);
      const baked = this.getBakedPlanet(mission.id);
      const out = this.imageData.data;
      out.fill(0);
      const activeEntries = mission.channels.map((cfg) => {
        const st = channels.find((c) => c.id === cfg.id);
        const enabled = blinking ? true : st ? st.enabled : true;
        const ox = blinking ? cfg.initialOffsetX : st ? st.offsetX : 0;
        const oy = blinking ? cfg.initialOffsetY : st ? st.offsetY : 0;
        const exp = blinking ? cfg.initialExposure : st ? st.exposure : 1;
        const tint = blinking ? [0.45, 0.45, 0.45] : mode === "true" ? cfg.trueColorTint : cfg.falseColorTint;
        return {
          cfg,
          buf: baked.channels[cfg.id],
          enabled,
          ox: Math.round(ox),
          oy: Math.round(oy),
          exp,
          tint
        };
      });
      for (let py = 0; py < TEX_SIZE; py++) {
        for (let px = 0; px < TEX_SIZE; px++) {
          let rAcc = 0;
          let gAcc = 0;
          let bAcc = 0;
          let aAcc = 0;
          for (let i = 0; i < activeEntries.length; i++) {
            const entry = activeEntries[i];
            if (!entry.enabled || !entry.buf) continue;
            const sx = px - entry.ox;
            const sy = py - entry.oy;
            if (sx < 0 || sx >= TEX_SIZE || sy < 0 || sy >= TEX_SIZE) continue;
            const sIdx = sy * TEX_SIZE + sx;
            const a = baked.alpha[sIdx];
            if (a <= 5e-3) continue;
            const lum = clamp012(entry.buf[sIdx] * entry.exp);
            rAcc += lum * entry.tint[0];
            gAcc += lum * entry.tint[1];
            bAcc += lum * entry.tint[2];
            if (a > aAcc) aAcc = a;
          }
          if (aAcc > 5e-3) {
            const oIdx = (py * TEX_SIZE + px) * 4;
            out[oIdx] = Math.round(clamp012(rAcc) * 255);
            out[oIdx + 1] = Math.round(clamp012(gAcc) * 255);
            out[oIdx + 2] = Math.round(clamp012(bAcc) * 255);
            out[oIdx + 3] = Math.round(clamp012(aAcc) * 255);
          }
        }
      }
      this.offCtx.putImageData(this.imageData, 0, 0);
      const cx = cw * 0.5;
      const cy = ch * 0.5;
      const drawSize = Math.min(cw, ch) * 0.8;
      const planetRadiusPx = PLANET_R / TEX_SIZE * drawSize;
      const glowStrength = blinking ? 0.15 : 0.45 + 0.55 * (overallAccuracy / 100);
      const glowGrad = ctx.createRadialGradient(cx, cy, planetRadiusPx * 0.78, cx, cy, planetRadiusPx * 1.24);
      const glowCol = mode === "true" ? mission.trueGlowColor : mission.falseGlowColor;
      glowGrad.addColorStop(0, glowCol);
      glowGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = glowStrength;
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, planetRadiusPx * 1.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.offscreen, cx - drawSize * 0.5, cy - drawSize * 0.5, drawSize, drawSize);
      if (showReticle) {
        ctx.save();
        const targetR = planetRadiusPx + 3;
        ctx.strokeStyle = overallAccuracy >= 90 ? "rgba(78, 242, 161, 0.55)" : "rgba(116, 212, 255, 0.34)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, targetR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const ticks = 4;
        for (let i = 0; i < ticks; i++) {
          const ang = i * Math.PI / 2;
          const x1 = cx + Math.cos(ang) * (targetR + 6);
          const y1 = cy + Math.sin(ang) * (targetR + 6);
          const x2 = cx + Math.cos(ang) * (targetR + 14);
          const y2 = cy + Math.sin(ang) * (targetR + 14);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        if (!blinking) {
          const selState = channels.find((c) => c.id === selectedChannelId);
          const selCfg = mission.channels.find((c) => c.id === selectedChannelId);
          if (selState && selCfg && selState.enabled) {
            const pxScale = drawSize / TEX_SIZE;
            const offX = selState.offsetX * pxScale;
            const offY = selState.offsetY * pxScale;
            const dist = Math.hypot(selState.offsetX, selState.offsetY);
            if (dist > 1.8) {
              ctx.strokeStyle = selCfg.swatchColor;
              ctx.fillStyle = selCfg.swatchColor;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(cx + offX, cy + offY);
              ctx.lineTo(cx, cy);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(cx + offX, cy + offY, 4.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "rgba(255,255,255,0.75)";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(cx - 6, cy);
              ctx.lineTo(cx + 6, cy);
              ctx.moveTo(cx, cy - 6);
              ctx.lineTo(cx, cy + 6);
              ctx.stroke();
            }
          }
        }
        if (this.lockPulse > 0) {
          const expand = (1 - this.lockPulse) * 28;
          ctx.strokeStyle = this.lockPulseColor;
          ctx.globalAlpha = this.lockPulse * 0.85;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, targetR + expand, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  };

  // src/tutorial.ts
  var MISSION1_TUTORIAL_STEPS = [
    {
      id: "welcome",
      title: "Step 1/4: Raw Spacecraft Filters",
      body: "Space probes take sharp grayscale photos through Red, Green, and Blue glass filters. Look at the planet\u2014the 3 frames drifted while the probe flew past Jupiter!",
      highlightSelector: "#viewport-panel",
      actionHint: "Click Next to start aligning the Red filter."
    },
    {
      id: "align",
      title: "Step 2/4: Fix Spacecraft Drift",
      body: "Use the X / Y Drift sliders\u2014or drag directly on Jupiter\u2014until the Red frame lines up cleanly with the planet edge.",
      highlightSelector: ".channel-card.selected .align-group",
      actionHint: "Try moving the X & Y sliders toward 0 px."
    },
    {
      id: "exposure",
      title: "Step 3/4: Correct Exposure Drift",
      body: "Sometimes a filter snapshot is too dim or too bright. Slide Exposure into the green optimal zone until the channel badge locks green!",
      highlightSelector: ".channel-card.selected .exposure-group",
      actionHint: "Tune Exposure near 1.00\xD7 until LOCKED appears."
    },
    {
      id: "calibrate",
      title: "Step 4/4: Calibrate & Unlock Trivia",
      body: "Lock all channels to push Calibration Accuracy above 90%, test the Blink button to compare Raw vs. Calibrated, then press Calibrate & Analyze!",
      highlightSelector: "#calibrate-btn",
      actionHint: "Reach 90%+ accuracy for Gold Bonus & Jupiter Trivia!"
    }
  ];
  var GLOSSARY = {
    true_color: {
      id: "true_color",
      badge: "VIEW MODE",
      title: "True Human-Eye Color",
      body: "Combines Red, Green, and Blue filters the same way human eyes see light. It shows what an astronaut looking out a spaceship window would naturally see.",
      tip: "Great for Jupiter\u2019s warm rust and cream clouds!"
    },
    false_color: {
      id: "false_color",
      badge: "VIEW MODE",
      title: "False-Color Science Map",
      body: 'Assigns bright colors to invisible wavelengths like Ultraviolet (340 nm), Methane-Band (890 nm), and Infrared (1600 nm). It isn\u2019t "fake"\u2014it translates hidden chemistry and cloud heights into colors our eyes can study!',
      tip: "Essential for spotting hidden storms on Uranus and Neptune."
    },
    blink: {
      id: "blink",
      badge: "LAB TOOL",
      title: "Compare / Blink Comparator",
      body: 'Astronomers rapidly flip ("blink") between raw uncalibrated probe data and their calibrated composite to double-check that storm bands and edges are sharper.',
      tip: "Tap Blink (or press B) anytime to compare before and after."
    },
    drift: {
      id: "drift",
      badge: "CALIBRATION TERM",
      title: "Spacecraft Motion Drift",
      body: "Spacecraft zoom past planets at tens of thousands of miles per hour while the planet spins beneath them. Each filter snapshot lands a few pixels shifted and must be aligned.",
      tip: "Drag on the planet or nudge X/Y sliders to align each channel."
    },
    exposure: {
      id: "exposure",
      badge: "CALIBRATION TERM",
      title: "Exposure Drift",
      body: "Filters let different amounts of sunlight through, so one raw frame can look washed-out while another looks dim. Adjusting Exposure balances brightness accurately.",
      tip: "Watch the channel readout change from DIM or BRIGHT to OPTIMAL."
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestAccuracy: { jupiter: 0, uranus: 0, neptune: 0 },
    completedMissions: [],
    unlockedTrivia: []
  };
  var MAX_OFFSET = 20;
  var LOCK_POS_TOL = 2.4;
  var LOCK_EXP_TOL = 0.08;
  var CosmicChannelMixer = class {
    audio = new LabAudio();
    compositor = new PlanetCompositor();
    saveData = structuredClone(DEFAULT_SAVE);
    screen = "title";
    missionIndex = 0;
    mode = "true";
    channels = [];
    selectedChannelId = "red";
    blinking = false;
    showReticle = true;
    overallAccuracy = 0;
    score = 0;
    tutorialStep = 0;
    // 0..3 active on Mission 1, -1 dismissed
    shownConcepts = /* @__PURE__ */ new Set();
    paused = false;
    // Drag-to-align state
    dragging = false;
    dragStartX = 0;
    dragStartY = 0;
    dragOrigOffX = 0;
    dragOrigOffY = 0;
    // DOM references
    topBar = document.getElementById("top-bar");
    missionTabs = document.getElementById("mission-tabs");
    modeTrueBtn = document.getElementById("mode-true-btn");
    modeFalseBtn = document.getElementById("mode-false-btn");
    modeHelpBtn = document.getElementById("mode-help-btn");
    accuracyValueEl = document.getElementById("accuracy-value");
    scoreValueEl = document.getElementById("score-value");
    triviaCountEl = document.getElementById("trivia-count");
    triviaGalleryBtn = document.getElementById("trivia-gallery-btn");
    muteBtn = document.getElementById("mute-btn");
    workspaceEl = document.getElementById("workspace");
    canvas = document.getElementById("planet-canvas");
    vpTopHud = document.getElementById("vp-top-hud");
    vpBottomHud = document.getElementById("vp-bottom-hud");
    vpPlanetName = document.getElementById("vp-planet-name");
    vpPlanetSub = document.getElementById("vp-planet-sub");
    vpModeTag = document.getElementById("vp-mode-tag");
    vpDragHint = document.getElementById("vp-drag-hint");
    blinkBtn = document.getElementById("blink-btn");
    reticleBtn = document.getElementById("reticle-btn");
    resetMissionBtn = document.getElementById("reset-mission-btn");
    channelRack = document.getElementById("channel-rack");
    rackObjective = document.getElementById("rack-objective");
    rackHelpBtn = document.getElementById("rack-help-btn");
    channelList = document.getElementById("channel-list");
    accuracyBarLabel = document.getElementById("accuracy-bar-label");
    accuracyFill = document.getElementById("accuracy-fill");
    calibrateBtn = document.getElementById("calibrate-btn");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutHint = document.getElementById("tut-hint");
    tutNextBtn = document.getElementById("tut-next-btn");
    tutSkipBtn = document.getElementById("tut-skip-btn");
    titleOverlay = document.getElementById("title-overlay");
    startBtn = document.getElementById("start-btn");
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptTip = document.getElementById("concept-tip");
    conceptCloseBtn = document.getElementById("concept-close-btn");
    resultModal = document.getElementById("result-modal");
    resultBadge = document.getElementById("result-badge");
    resultTitle = document.getElementById("result-title");
    resultAccuracy = document.getElementById("result-accuracy");
    resultPoints = document.getElementById("result-points");
    resultRating = document.getElementById("result-rating");
    resultTriviaBox = document.getElementById("result-trivia-box");
    resultTriviaImg = document.getElementById("result-trivia-img");
    resultTriviaTitle = document.getElementById("result-trivia-title");
    resultTriviaFacts = document.getElementById("result-trivia-facts");
    resultTriviaNote = document.getElementById("result-trivia-note");
    resultNudge = document.getElementById("result-nudge");
    resultRetryBtn = document.getElementById("result-retry-btn");
    resultNextBtn = document.getElementById("result-next-btn");
    galleryModal = document.getElementById("gallery-modal");
    galleryBadge = document.getElementById("gallery-badge");
    galleryTitle = document.getElementById("gallery-title");
    gallerySummary = document.getElementById("gallery-summary");
    galleryGrid = document.getElementById("gallery-grid");
    galleryCloseBtn = document.getElementById("gallery-close-btn");
    galleryRestartBtn = document.getElementById("gallery-restart-btn");
    lastRafTime = 0;
    gamepadCooldown = 0;
    async init() {
      await this.hydrateSave();
      this.audio.init().catch(() => {
      });
      this.bindEvents();
      this.workspaceEl.classList.add("title-mode");
      this.vpTopHud.classList.add("hidden");
      this.vpBottomHud.classList.add("hidden");
      this.loadMission(0, false);
      this.handleResize();
      this.exposeWindowGame();
      registerAutoSave(() => ({
        cosmic_channel_mixer_save: this.saveData,
        high_score: Math.max(this.saveData.highScore, this.score)
      }), { intervalMs: 1e4 });
      this.lastRafTime = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }
    async hydrateSave() {
      try {
        const raw = await loadState("cosmic_channel_mixer_save", DEFAULT_SAVE);
        const best = raw?.bestAccuracy ?? {};
        this.saveData = {
          schemaVersion: 1,
          highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
          bestAccuracy: {
            jupiter: Number.isFinite(best.jupiter) ? best.jupiter : 0,
            uranus: Number.isFinite(best.uranus) ? best.uranus : 0,
            neptune: Number.isFinite(best.neptune) ? best.neptune : 0
          },
          completedMissions: Array.isArray(raw?.completedMissions) ? raw.completedMissions : [],
          unlockedTrivia: Array.isArray(raw?.unlockedTrivia) ? raw.unlockedTrivia : []
        };
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      this.updateTriviaBadge();
    }
    persistSave() {
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      saveState("cosmic_channel_mixer_save", this.saveData).catch(() => {
      });
      saveState("high_score", this.saveData.highScore).catch(() => {
      });
    }
    getCurrentMission() {
      return MISSIONS[this.missionIndex] ?? MISSIONS[0];
    }
    bindEvents() {
      window.addEventListener("resize", () => this.handleResize());
      this.startBtn.addEventListener("click", () => this.startGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) this.startGame();
      });
      this.modeTrueBtn.addEventListener("click", () => this.setMode("true"));
      this.modeFalseBtn.addEventListener("click", () => this.setMode("false"));
      this.modeHelpBtn.addEventListener("click", () => {
        this.audio.playPopup();
        this.openConceptModal(this.mode === "true" ? GLOSSARY.false_color : GLOSSARY.true_color);
      });
      this.rackHelpBtn.addEventListener("click", () => {
        this.audio.playPopup();
        this.openConceptModal(GLOSSARY.drift);
      });
      this.blinkBtn.addEventListener("click", () => this.toggleBlink());
      this.reticleBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.showReticle = !this.showReticle;
        this.reticleBtn.classList.toggle("active", this.showReticle);
      });
      this.resetMissionBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.loadMission(this.missionIndex, false);
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? "Muted" : "SFX On";
      });
      this.triviaGalleryBtn.addEventListener("click", () => {
        this.audio.playPopup();
        this.openGalleryModal(false);
      });
      this.calibrateBtn.addEventListener("click", () => this.submitCalibration());
      this.tutNextBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.advanceTutorial();
      });
      this.tutSkipBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.tutorialStep = -1;
        this.renderTutorial();
      });
      this.conceptCloseBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.conceptModal.classList.add("hidden");
      });
      this.resultRetryBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.resultModal.classList.add("hidden");
      });
      this.resultNextBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.resultModal.classList.add("hidden");
        if (this.missionIndex < MISSIONS.length - 1) {
          this.loadMission(this.missionIndex + 1, true);
        } else {
          this.screen = "gameover";
          this.openGalleryModal(true);
        }
      });
      this.galleryCloseBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.galleryModal.classList.add("hidden");
        if (this.screen === "gameover") {
          this.screen = "playing";
        }
      });
      this.galleryRestartBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.galleryModal.classList.add("hidden");
        this.score = 0;
        this.scoreValueEl.textContent = "0";
        this.screen = "playing";
        this.loadMission(0, false);
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing" || this.blinking) return;
        const ch = this.channels.find((c) => c.id === this.selectedChannelId);
        if (!ch || !ch.enabled) return;
        this.dragging = true;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragOrigOffX = ch.offsetX;
        this.dragOrigOffY = ch.offsetY;
        this.canvas.classList.add("dragging");
        this.canvas.setPointerCapture(e.pointerId);
        this.audio.unlockAndStartBgm();
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.dragging) return;
        const ch = this.channels.find((c) => c.id === this.selectedChannelId);
        if (!ch) return;
        const rect = this.canvas.getBoundingClientRect();
        const drawSize = Math.min(rect.width, rect.height) * 0.8;
        const scale = 256 / Math.max(120, drawSize);
        const nx = Math.round(this.clamp(this.dragOrigOffX + (e.clientX - this.dragStartX) * scale, -MAX_OFFSET, MAX_OFFSET));
        const ny = Math.round(this.clamp(this.dragOrigOffY + (e.clientY - this.dragStartY) * scale, -MAX_OFFSET, MAX_OFFSET));
        if (nx !== ch.offsetX || ny !== ch.offsetY) {
          ch.offsetX = nx;
          ch.offsetY = ny;
          this.audio.playSliderTick();
          this.onChannelChanged(ch.id);
        }
      });
      const endDrag = () => {
        this.dragging = false;
        this.canvas.classList.remove("dragging");
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (!this.conceptModal.classList.contains("hidden") && (e.key === "Escape" || e.key === "Enter")) {
          this.conceptModal.classList.add("hidden");
          return;
        }
        if (e.key === "b" || e.key === "B") {
          this.toggleBlink();
        } else if (e.key === "m" || e.key === "M") {
          this.setMode(this.mode === "true" ? "false" : "true");
        } else if (e.key >= "1" && e.key <= "4") {
          const idx = Number(e.key) - 1;
          const m = this.getCurrentMission();
          if (m.channels[idx]) {
            this.selectChannel(m.channels[idx].id);
          }
        } else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
          const ch = this.channels.find((c) => c.id === this.selectedChannelId);
          if (!ch || !ch.enabled) return;
          e.preventDefault();
          if (e.key === "ArrowLeft") ch.offsetX = this.clamp(ch.offsetX - 1, -MAX_OFFSET, MAX_OFFSET);
          if (e.key === "ArrowRight") ch.offsetX = this.clamp(ch.offsetX + 1, -MAX_OFFSET, MAX_OFFSET);
          if (e.key === "ArrowUp") ch.offsetY = this.clamp(ch.offsetY - 1, -MAX_OFFSET, MAX_OFFSET);
          if (e.key === "ArrowDown") ch.offsetY = this.clamp(ch.offsetY + 1, -MAX_OFFSET, MAX_OFFSET);
          this.audio.playSliderTick();
          this.onChannelChanged(ch.id);
        }
      });
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        this.vpDragHint.textContent = "Drag planet with finger to align channel";
      }
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.workspaceEl.classList.remove("title-mode");
      this.vpTopHud.classList.remove("hidden");
      this.vpBottomHud.classList.remove("hidden");
      this.topBar.classList.remove("hidden");
      this.channelRack.classList.remove("hidden");
      this.handleResize();
      this.tutorialStep = 0;
      this.renderTutorial();
    }
    loadMission(index, showConceptPopup = true) {
      this.missionIndex = Math.max(0, Math.min(MISSIONS.length - 1, index));
      const mission = this.getCurrentMission();
      this.mode = mission.initialMode;
      this.blinking = false;
      this.blinkBtn.classList.remove("blinking");
      this.blinkBtn.textContent = "Compare / Blink";
      this.channels = mission.channels.map((cfg) => ({
        id: cfg.id,
        enabled: true,
        offsetX: cfg.initialOffsetX,
        offsetY: cfg.initialOffsetY,
        exposure: cfg.initialExposure,
        locked: false,
        accuracy: 0
      }));
      this.selectedChannelId = mission.channels[0].id;
      this.vpPlanetName.textContent = mission.planetName;
      this.vpPlanetSub.textContent = mission.subtitle;
      this.rackObjective.textContent = mission.objectiveText;
      this.renderMissionTabs();
      this.renderModeUI();
      this.buildChannelCards();
      this.recomputeAccuracy(false);
      if (this.missionIndex === 0 && this.screen === "playing" && this.tutorialStep >= 0) {
        this.renderTutorial();
      } else {
        this.tutorialBanner.classList.add("hidden");
        this.clearTutorialHighlights();
      }
      if (showConceptPopup && this.screen === "playing" && !this.shownConcepts.has(mission.introConcept.id)) {
        this.shownConcepts.add(mission.introConcept.id);
        this.audio.playPopup();
        this.openConceptModal(mission.introConcept);
      }
    }
    renderMissionTabs() {
      this.missionTabs.innerHTML = "";
      MISSIONS.forEach((m, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mission-tab";
        if (idx === this.missionIndex) btn.classList.add("active");
        if (this.saveData.completedMissions.includes(m.id)) btn.classList.add("done");
        btn.textContent = `${idx + 1}. ${m.planetName}`;
        btn.addEventListener("click", () => {
          this.audio.playClick();
          this.loadMission(idx, true);
        });
        this.missionTabs.appendChild(btn);
      });
    }
    setMode(next) {
      if (this.mode === next) return;
      this.audio.playClick();
      this.mode = next;
      this.renderModeUI();
      this.recomputeAccuracy(false);
    }
    renderModeUI() {
      const mission = this.getCurrentMission();
      this.modeTrueBtn.classList.toggle("active", this.mode === "true");
      this.modeFalseBtn.classList.toggle("active", this.mode === "false");
      const needsFalseHint = mission.targetMode === "false" && this.mode === "true";
      this.modeFalseBtn.classList.toggle("pulse-hint", needsFalseHint);
      if (this.blinking) {
        this.vpModeTag.textContent = "RAW PROBE FRAMES";
        this.vpModeTag.className = "vp-mode-tag blink-mode";
      } else if (this.mode === "true") {
        this.vpModeTag.textContent = "TRUE COLOR";
        this.vpModeTag.className = "vp-mode-tag";
      } else {
        this.vpModeTag.textContent = "FALSE-COLOR SCIENCE";
        this.vpModeTag.className = "vp-mode-tag false-mode";
      }
    }
    toggleBlink() {
      this.audio.playBlink();
      this.blinking = !this.blinking;
      this.blinkBtn.classList.toggle("blinking", this.blinking);
      this.blinkBtn.textContent = this.blinking ? "Viewing Raw (Blink)" : "Compare / Blink";
      this.renderModeUI();
    }
    buildChannelCards() {
      const mission = this.getCurrentMission();
      this.channelList.innerHTML = "";
      mission.channels.forEach((cfg) => {
        const st = this.channels.find((c) => c.id === cfg.id);
        const card = document.createElement("div");
        card.className = "channel-card";
        card.dataset.channelId = cfg.id;
        if (cfg.id === this.selectedChannelId) card.classList.add("selected");
        card.innerHTML = `
        <div class="ch-top">
          <canvas class="ch-thumb" width="56" height="56"></canvas>
          <div class="ch-meta">
            <div class="ch-name-row">
              <span class="ch-swatch" style="background:${cfg.swatchColor}"></span>
              <span class="ch-label">${cfg.label}</span>
              <span class="ch-wave">${cfg.wavelength}</span>
            </div>
            <div class="ch-status-row">
              <span class="ch-badge" data-role="badge">DRIFTING</span>
            </div>
          </div>
          <div class="ch-actions">
            <button type="button" class="icon-help-btn" data-role="info" title="About ${cfg.label}">?</button>
            <button type="button" class="ch-toggle" data-role="toggle">ON</button>
          </div>
        </div>
        <div class="slider-group align-group">
          <div class="slider-row">
            <span class="slider-label">X Drift</span>
            <input type="range" min="${-MAX_OFFSET}" max="${MAX_OFFSET}" step="1" value="${st.offsetX}" data-role="ox" aria-label="${cfg.label} X Drift" />
            <span class="slider-val" data-role="ox-val">${st.offsetX} px</span>
          </div>
          <div class="slider-row">
            <span class="slider-label">Y Drift</span>
            <input type="range" min="${-MAX_OFFSET}" max="${MAX_OFFSET}" step="1" value="${st.offsetY}" data-role="oy" aria-label="${cfg.label} Y Drift" />
            <span class="slider-val" data-role="oy-val">${st.offsetY} px</span>
          </div>
        </div>
        <div class="slider-group exposure-group">
          <div class="slider-row">
            <span class="slider-label">Exposure</span>
            <input type="range" min="0.45" max="1.60" step="0.02" value="${st.exposure.toFixed(2)}" data-role="exp" aria-label="${cfg.label} Exposure" />
            <span class="slider-val" data-role="exp-val">${st.exposure.toFixed(2)}\xD7</span>
          </div>
        </div>
      `;
        const thumb = card.querySelector(".ch-thumb");
        this.compositor.renderChannelThumbnail(thumb, mission.id, cfg.id);
        card.querySelector(".ch-top").addEventListener("click", (e) => {
          if (e.target.closest("button")) return;
          this.audio.playClick();
          this.selectChannel(cfg.id);
        });
        card.querySelector('[data-role="info"]').addEventListener("click", () => {
          this.audio.playPopup();
          this.openConceptModal({
            id: `filter_${cfg.id}`,
            badge: `${cfg.wavelength.toUpperCase()} FILTER`,
            title: cfg.label,
            body: cfg.plainExplanation,
            tip: cfg.scienceDetail
          });
        });
        card.querySelector('[data-role="toggle"]').addEventListener("click", () => {
          this.audio.playClick();
          st.enabled = !st.enabled;
          this.onChannelChanged(cfg.id);
        });
        const oxInput = card.querySelector('[data-role="ox"]');
        const oyInput = card.querySelector('[data-role="oy"]');
        const expInput = card.querySelector('[data-role="exp"]');
        oxInput.addEventListener("input", () => {
          this.selectChannel(cfg.id, false);
          st.offsetX = Number(oxInput.value);
          this.audio.playSliderTick();
          this.onChannelChanged(cfg.id);
        });
        oyInput.addEventListener("input", () => {
          this.selectChannel(cfg.id, false);
          st.offsetY = Number(oyInput.value);
          this.audio.playSliderTick();
          this.onChannelChanged(cfg.id);
        });
        expInput.addEventListener("input", () => {
          this.selectChannel(cfg.id, false);
          st.exposure = Number(expInput.value);
          this.audio.playSliderTick();
          this.onChannelChanged(cfg.id);
        });
        this.channelList.appendChild(card);
      });
      this.syncChannelCardsUI();
    }
    selectChannel(id, updateTut = true) {
      this.selectedChannelId = id;
      this.channelList.querySelectorAll(".channel-card").forEach((el) => {
        el.classList.toggle("selected", el.dataset.channelId === id);
      });
      if (updateTut && this.tutorialStep >= 0 && this.missionIndex === 0) {
        this.renderTutorial();
      }
    }
    onChannelChanged(id) {
      this.recomputeAccuracy(true, id);
      this.syncChannelCardsUI();
      if (this.missionIndex === 0 && this.tutorialStep >= 0) {
        const sel = this.channels.find((c) => c.id === this.selectedChannelId);
        if (this.tutorialStep === 1 && sel && Math.hypot(sel.offsetX, sel.offsetY) <= LOCK_POS_TOL) {
          this.tutorialStep = 2;
          this.renderTutorial();
        } else if (this.tutorialStep === 2 && sel && sel.locked) {
          this.tutorialStep = 3;
          this.renderTutorial();
        }
      }
    }
    recomputeAccuracy(playLockSound, changedId) {
      const mission = this.getCurrentMission();
      let totalScore = 0;
      for (const cfg of mission.channels) {
        const st = this.channels.find((c) => c.id === cfg.id);
        if (!st.enabled) {
          st.accuracy = 0;
          st.locked = false;
          continue;
        }
        const posErr = Math.hypot(st.offsetX - cfg.targetOffsetX, st.offsetY - cfg.targetOffsetY);
        const expErr = Math.abs(st.exposure - cfg.targetExposure);
        const posScore = Math.max(0, 1 - posErr / 18);
        const expScore = Math.max(0, 1 - expErr / 0.52);
        const chAcc = Math.round((posScore * 0.62 + expScore * 0.38) * 100);
        st.accuracy = chAcc;
        const wasLocked = st.locked;
        st.locked = posErr <= LOCK_POS_TOL && expErr <= LOCK_EXP_TOL;
        if (st.locked && !wasLocked && playLockSound && (!changedId || changedId === cfg.id)) {
          this.audio.playLock();
          this.compositor.triggerLockPulse(cfg.swatchColor);
        }
        totalScore += chAcc;
      }
      let avg = totalScore / Math.max(1, mission.channels.length);
      if (mission.targetMode === "false" && this.mode !== "false") {
        avg = Math.min(avg, 68);
      }
      this.overallAccuracy = Math.round(avg);
      this.accuracyValueEl.textContent = `${this.overallAccuracy}%`;
      this.accuracyValueEl.classList.toggle("gold", this.overallAccuracy >= 90);
      this.accuracyFill.style.width = `${this.overallAccuracy}%`;
      if (mission.targetMode === "false" && this.mode !== "false") {
        this.accuracyBarLabel.textContent = `${this.overallAccuracy}% \xB7 Switch to False-Color Science!`;
      } else if (this.overallAccuracy >= 90) {
        this.accuracyBarLabel.textContent = `${this.overallAccuracy}% \xB7 GOLD CALIBRATION READY!`;
      } else if (this.overallAccuracy >= 75) {
        this.accuracyBarLabel.textContent = `${this.overallAccuracy}% \xB7 Ready (90%+ unlocks Trivia)`;
      } else {
        this.accuracyBarLabel.textContent = `${this.overallAccuracy}% (Need 75% \xB7 Gold 90%+)`;
      }
      this.calibrateBtn.disabled = this.overallAccuracy < 75;
    }
    syncChannelCardsUI() {
      const mission = this.getCurrentMission();
      for (const cfg of mission.channels) {
        const st = this.channels.find((c) => c.id === cfg.id);
        const card = this.channelList.querySelector(`[data-channel-id="${cfg.id}"]`);
        if (!card) continue;
        card.classList.toggle("locked", st.locked);
        card.classList.toggle("disabled", !st.enabled);
        const toggleBtn = card.querySelector('[data-role="toggle"]');
        toggleBtn.textContent = st.enabled ? "ON" : "OFF";
        toggleBtn.classList.toggle("off", !st.enabled);
        const badge = card.querySelector('[data-role="badge"]');
        if (!st.enabled) {
          badge.textContent = "OFF";
          badge.classList.remove("locked");
        } else if (st.locked) {
          badge.textContent = "LOCKED \u2713";
          badge.classList.add("locked");
        } else {
          const expErr = st.exposure - cfg.targetExposure;
          const posErr = Math.hypot(st.offsetX, st.offsetY);
          if (posErr > LOCK_POS_TOL) {
            badge.textContent = `DRIFT ${Math.round(posErr)}px`;
          } else if (expErr < -LOCK_EXP_TOL) {
            badge.textContent = "UNDEREXPOSED";
          } else if (expErr > LOCK_EXP_TOL) {
            badge.textContent = "OVEREXPOSED";
          } else {
            badge.textContent = `${st.accuracy}%`;
          }
          badge.classList.remove("locked");
        }
        const oxInput = card.querySelector('[data-role="ox"]');
        const oyInput = card.querySelector('[data-role="oy"]');
        const expInput = card.querySelector('[data-role="exp"]');
        const oxVal = card.querySelector('[data-role="ox-val"]');
        const oyVal = card.querySelector('[data-role="oy-val"]');
        const expVal = card.querySelector('[data-role="exp-val"]');
        oxInput.value = String(st.offsetX);
        oyInput.value = String(st.offsetY);
        expInput.value = st.exposure.toFixed(2);
        oxVal.textContent = `${st.offsetX > 0 ? "+" : ""}${st.offsetX} px`;
        oyVal.textContent = `${st.offsetY > 0 ? "+" : ""}${st.offsetY} px`;
        expVal.textContent = `${st.exposure.toFixed(2)}\xD7`;
        oxVal.classList.toggle("ok", Math.abs(st.offsetX) <= LOCK_POS_TOL);
        oyVal.classList.toggle("ok", Math.abs(st.offsetY) <= LOCK_POS_TOL);
        expVal.classList.toggle("ok", Math.abs(st.exposure - cfg.targetExposure) <= LOCK_EXP_TOL);
      }
    }
    clearTutorialHighlights() {
      document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
    }
    renderTutorial() {
      this.clearTutorialHighlights();
      if (this.screen !== "playing" || this.missionIndex !== 0 || this.tutorialStep < 0 || this.tutorialStep >= MISSION1_TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const step = MISSION1_TUTORIAL_STEPS[this.tutorialStep];
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutHint.textContent = step.actionHint;
      this.tutNextBtn.textContent = this.tutorialStep === MISSION1_TUTORIAL_STEPS.length - 1 ? "Done" : "Next";
      this.tutorialBanner.classList.remove("hidden");
      const target = document.querySelector(step.highlightSelector);
      if (target) target.classList.add("tut-highlight");
    }
    advanceTutorial() {
      if (this.tutorialStep < MISSION1_TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
      } else {
        this.tutorialStep = -1;
      }
      this.renderTutorial();
    }
    openConceptModal(card) {
      this.conceptBadge.textContent = card.badge;
      this.conceptTitle.textContent = card.title;
      this.conceptBody.textContent = card.body;
      this.conceptTip.textContent = `Lab Tip: ${card.tip}`;
      this.conceptModal.classList.remove("hidden");
    }
    submitCalibration() {
      if (this.overallAccuracy < 75) return;
      const mission = this.getCurrentMission();
      this.audio.playChime();
      this.compositor.triggerLockPulse("#4ef2a1");
      if (this.missionIndex === 0) {
        this.tutorialStep = -1;
        this.renderTutorial();
      }
      const isGold = this.overallAccuracy >= 90;
      const basePoints = this.overallAccuracy * 10;
      const goldBonus = isGold ? 350 : 0;
      const earned = basePoints + goldBonus;
      this.score += earned;
      this.scoreValueEl.textContent = this.score.toLocaleString();
      if (!this.saveData.completedMissions.includes(mission.id)) {
        this.saveData.completedMissions.push(mission.id);
      }
      this.saveData.bestAccuracy[mission.id] = Math.max(
        this.saveData.bestAccuracy[mission.id] || 0,
        this.overallAccuracy
      );
      if (isGold && !this.saveData.unlockedTrivia.includes(mission.id)) {
        this.saveData.unlockedTrivia.push(mission.id);
      }
      this.persistSave();
      this.renderMissionTabs();
      this.updateTriviaBadge();
      this.resultBadge.textContent = isGold ? "GOLD CALIBRATION ACHIEVED" : "CALIBRATION COMPLETE";
      this.resultTitle.textContent = `${mission.planetName} Calibrated!`;
      this.resultAccuracy.textContent = `${this.overallAccuracy}%`;
      this.resultPoints.textContent = `+${earned.toLocaleString()}`;
      this.resultRating.textContent = isGold ? "GOLD \u2605" : "PASS";
      if (isGold) {
        this.resultTriviaImg.src = mission.trivia.imagePath;
        this.resultTriviaTitle.textContent = mission.trivia.title;
        this.resultTriviaFacts.innerHTML = mission.trivia.facts.map((f) => `<li>${f}</li>`).join("");
        this.resultTriviaNote.textContent = mission.trivia.realWorldNote;
        this.resultTriviaBox.classList.remove("hidden");
        this.resultNudge.classList.add("hidden");
      } else {
        this.resultTriviaBox.classList.add("hidden");
        this.resultNudge.classList.remove("hidden");
      }
      this.resultNextBtn.textContent = this.missionIndex < MISSIONS.length - 1 ? `Next: ${MISSIONS[this.missionIndex + 1].planetName}` : "View Observatory Report";
      this.resultModal.classList.remove("hidden");
    }
    openGalleryModal(isFinalReport) {
      const unlockedCount = this.saveData.unlockedTrivia.length;
      this.galleryBadge.textContent = isFinalReport ? "ALL MISSIONS COMPLETE" : "OBSERVATORY ARCHIVE";
      this.galleryTitle.textContent = isFinalReport ? `Observatory Report \xB7 Score ${this.score.toLocaleString()}` : "Unlocked Planetary Science Trivia";
      this.gallerySummary.textContent = isFinalReport ? `Outstanding work, Planetary Scientist! You calibrated gas giant filter channels across the outer Solar System and unlocked ${unlockedCount} of 3 Science Trivia Cards.` : `Earn 90%+ Gold Calibration on each planet to unlock its illustrated atmospheric chemistry fact card (${unlockedCount}/3 unlocked).`;
      this.galleryGrid.innerHTML = "";
      for (const m of MISSIONS) {
        const unlocked = this.saveData.unlockedTrivia.includes(m.id);
        const best = this.saveData.bestAccuracy[m.id] || 0;
        const item = document.createElement("div");
        item.className = `gallery-item ${unlocked ? "" : "locked"}`;
        item.innerHTML = unlocked ? `<img src="${m.trivia.imagePath}" alt="${m.planetName} illustration" />
           <div class="gallery-item-body">
             <h4>${m.planetName}: ${m.trivia.title}</h4>
             <p>${m.trivia.facts[0]}</p>
             <p style="color:var(--accent-green);margin:4px 0 0;">Best Accuracy: ${best}%</p>
           </div>` : `<div class="gallery-item-body" style="padding:18px 12px;">
             <h4>${m.planetName} (Locked)</h4>
             <p>Calibrate ${m.planetName} to 90%+ accuracy to unlock this atmospheric science card.</p>
             <p style="color:var(--text-dim);margin:4px 0 0;">Best Accuracy: ${best}%</p>
           </div>`;
        this.galleryGrid.appendChild(item);
      }
      this.galleryRestartBtn.classList.toggle("hidden", !isFinalReport);
      this.galleryModal.classList.remove("hidden");
    }
    updateTriviaBadge() {
      this.triviaCountEl.textContent = `${this.saveData.unlockedTrivia.length}/${MISSIONS.length}`;
    }
    handleResize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads[0];
      if (!gp) return;
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      if (this.gamepadCooldown > 0) return;
      const ch = this.channels.find((c) => c.id === this.selectedChannelId);
      if (!ch) return;
      const ax = gp.axes[0] ?? 0;
      const ay = gp.axes[1] ?? 0;
      if (Math.abs(ax) > 0.35 || Math.abs(ay) > 0.35) {
        ch.offsetX = this.clamp(ch.offsetX + (ax > 0.35 ? 1 : ax < -0.35 ? -1 : 0), -MAX_OFFSET, MAX_OFFSET);
        ch.offsetY = this.clamp(ch.offsetY + (ay > 0.35 ? 1 : ay < -0.35 ? -1 : 0), -MAX_OFFSET, MAX_OFFSET);
        this.onChannelChanged(ch.id);
        this.gamepadCooldown = 0.08;
      } else if (gp.buttons[0]?.pressed && this.overallAccuracy >= 75) {
        this.submitCalibration();
        this.gamepadCooldown = 0.35;
      } else if (gp.buttons[2]?.pressed) {
        this.toggleBlink();
        this.gamepadCooldown = 0.25;
      }
    }
    stepSimulation(dt) {
      this.compositor.step(dt);
      this.pollGamepad(dt);
      this.compositor.renderViewport(
        this.canvas,
        this.getCurrentMission(),
        this.channels,
        this.mode,
        this.blinking,
        this.selectedChannelId,
        this.overallAccuracy,
        this.showReticle && this.screen === "playing"
      );
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastRafTime) / 1e3));
      this.lastRafTime = now;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      requestAnimationFrame((t) => this.loop(t));
    }
    clamp(v, min, max) {
      return v < min ? min : v > max ? max : v;
    }
    getSnapshot() {
      const m = this.getCurrentMission();
      const sel = this.channels.find((c) => c.id === this.selectedChannelId);
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.saveData.highScore,
        lives: 3,
        missionIndex: this.missionIndex,
        missionId: m.id,
        mode: this.mode,
        accuracy: this.overallAccuracy,
        blinking: this.blinking,
        selectedChannelId: this.selectedChannelId,
        tutorialStep: this.tutorialStep,
        completedMissions: [...this.saveData.completedMissions],
        unlockedTrivia: [...this.saveData.unlockedTrivia],
        player: { x: sel?.offsetX ?? 0, y: sel?.offsetY ?? 0 }
      };
    }
    exposeWindowGame() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(1 / 60);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startMission(index) {
          if (self.screen === "title") self.startGame();
          self.loadMission(index, false);
        },
        autoCalibrateForTest() {
          const m = self.getCurrentMission();
          self.mode = m.targetMode;
          self.renderModeUI();
          for (const cfg of m.channels) {
            const st = self.channels.find((c) => c.id === cfg.id);
            if (st) {
              st.enabled = true;
              st.offsetX = cfg.targetOffsetX;
              st.offsetY = cfg.targetOffsetY;
              st.exposure = cfg.targetExposure;
            }
          }
          self.recomputeAccuracy(true);
          self.syncChannelCardsUI();
        },
        submitCalibration() {
          self.submitCalibration();
        }
      };
    }
  };
  document.fonts?.ready.finally(() => {
    const app = new CosmicChannelMixer();
    app.init();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWlzc2lvbnMudHMiLCAiLi4vc3JjL3BsYW5ldFJlbmRlcmVyLnRzIiwgIi4uL3NyYy90dXRvcmlhbC50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNjgsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2Nvc21pY19jaGFubmVsX21peGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zcGFjZV9sYWIubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgc2xpZGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbGlkZXIud2F2JyxcbiAgICAgIGxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2sud2F2JyxcbiAgICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGltZS53YXYnLFxuICAgICAgYmxpbms6ICdhc3NldHMvYXVkaW8vc2Z4X2JsaW5rLndhdicsXG4gICAgICBwb3B1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcG9wdXAud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNCwgbWluR2FwTXM6IDMwIH0pO1xuICB9XG5cbiAgcGxheVNsaWRlclRpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NsaWRlcicsIHsgdm9sdW1lOiAwLjMyLCBqaXR0ZXI6IDAuMDYsIG1pbkdhcE1zOiA1NSB9KTtcbiAgfVxuXG4gIHBsYXlMb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsb2NrJywgeyB2b2x1bWU6IDAuNjUsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5Q2hpbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJywgeyB2b2x1bWU6IDAuNzgsIG1pbkdhcE1zOiAyNTAgfSk7XG4gIH1cblxuICBwbGF5QmxpbmsoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JsaW5rJywgeyB2b2x1bWU6IDAuNSwgbWluR2FwTXM6IDYwIH0pO1xuICB9XG5cbiAgcGxheVBvcHVwKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwb3B1cCcsIHsgdm9sdW1lOiAwLjUyLCBtaW5HYXBNczogMTAwIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBNaXNzaW9uQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdqdXBpdGVyJyxcbiAgICBpbmRleDogMCxcbiAgICBwbGFuZXROYW1lOiAnSnVwaXRlcicsXG4gICAgc3VidGl0bGU6ICdHcmVhdCBSZWQgU3BvdCAmIEFtbW9uaWEgQ2xvdWRzJyxcbiAgICBwcm9iZU5hbWU6ICdQcm9iZSBKLTcgT3B0aWNhbCBJbWFnZXInLFxuICAgIGluaXRpYWxNb2RlOiAndHJ1ZScsXG4gICAgdGFyZ2V0TW9kZTogJ3RydWUnLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdBbGlnbiB0aGUgUmVkLCBHcmVlbiwgYW5kIEJsdWUgZ3JheXNjYWxlIGZyYW1lcyBhbmQgZml4IGV4cG9zdXJlIGRyaWZ0IHRvIHJldmVhbCBKdXBpdGVyIGluIFRydWUgSHVtYW4tRXllIENvbG9yLicsXG4gICAgdHJ1ZUdsb3dDb2xvcjogJ3JnYmEoMjQ0LCAxODYsIDEyMCwgMC4zNCknLFxuICAgIGZhbHNlR2xvd0NvbG9yOiAncmdiYSg4NCwgMjE0LCAyNTUsIDAuMzgpJyxcbiAgICBjaGFubmVsczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3JlZCcsXG4gICAgICAgIGxhYmVsOiAnUmVkIEZpbHRlcicsXG4gICAgICAgIHdhdmVsZW5ndGg6ICc2NTAgbm0nLFxuICAgICAgICBzaG9ydENvZGU6ICdSJyxcbiAgICAgICAgc3dhdGNoQ29sb3I6ICcjZmY1ZDZjJyxcbiAgICAgICAgdHJ1ZUNvbG9yVGludDogWzEuMCwgMC4wNiwgMC4wMl0sXG4gICAgICAgIGZhbHNlQ29sb3JUaW50OiBbMS4wLCAwLjM1LCAwLjFdLFxuICAgICAgICB0YXJnZXRPZmZzZXRYOiAwLFxuICAgICAgICB0YXJnZXRPZmZzZXRZOiAwLFxuICAgICAgICBpbml0aWFsT2Zmc2V0WDogLTE0LFxuICAgICAgICBpbml0aWFsT2Zmc2V0WTogOSxcbiAgICAgICAgdGFyZ2V0RXhwb3N1cmU6IDEuMCxcbiAgICAgICAgaW5pdGlhbEV4cG9zdXJlOiAwLjYyLFxuICAgICAgICBwbGFpbkV4cGxhbmF0aW9uOiAnQ2FwdHVyZXMgcmVkIGxpZ2h0IGJvdW5jaW5nIG9mZiBKdXBpdGVyXHUyMDE5cyBydXN0LWNvbG9yZWQgc3Rvcm0gY2xvdWRzIGFuZCBicmlnaHQgYW1tb25pYSBiYW5kcy4nLFxuICAgICAgICBzY2llbmNlRGV0YWlsOiAnU3BhY2VjcmFmdCBzaG9vdCBzaGFycCBibGFjay1hbmQtd2hpdGUgcGljdHVyZXMgdGhyb3VnaCBhIHJvdGF0aW5nIGdsYXNzIHJlZCBmaWx0ZXIsIHRoZW4gc2NpZW50aXN0cyB0aW50IGl0IHJlZCBvbiBFYXJ0aC4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dyZWVuJyxcbiAgICAgICAgbGFiZWw6ICdHcmVlbiBGaWx0ZXInLFxuICAgICAgICB3YXZlbGVuZ3RoOiAnNTUwIG5tJyxcbiAgICAgICAgc2hvcnRDb2RlOiAnRycsXG4gICAgICAgIHN3YXRjaENvbG9yOiAnIzRiZTM4YScsXG4gICAgICAgIHRydWVDb2xvclRpbnQ6IFswLjA1LCAxLjAsIDAuMDRdLFxuICAgICAgICBmYWxzZUNvbG9yVGludDogWzAuMTUsIDAuOTUsIDAuODVdLFxuICAgICAgICB0YXJnZXRPZmZzZXRYOiAwLFxuICAgICAgICB0YXJnZXRPZmZzZXRZOiAwLFxuICAgICAgICBpbml0aWFsT2Zmc2V0WDogMTEsXG4gICAgICAgIGluaXRpYWxPZmZzZXRZOiAtMTAsXG4gICAgICAgIHRhcmdldEV4cG9zdXJlOiAxLjAsXG4gICAgICAgIGluaXRpYWxFeHBvc3VyZTogMS4zOCxcbiAgICAgICAgcGxhaW5FeHBsYW5hdGlvbjogJ01lYXN1cmVzIG1pZGRsZS1zcGVjdHJ1bSBncmVlbiBsaWdodCwgYmFsYW5jaW5nIHRoZSB3YXJtIGNyZWFtIGNsb3VkIHpvbmVzIGFuZCBkYXJrZXIgYmVsdHMuJyxcbiAgICAgICAgc2NpZW5jZURldGFpbDogJ0JlY2F1c2UgSnVwaXRlciBzcGlucyBvbmNlIGV2ZXJ5IDEwIGhvdXJzLCB0aGUgcHJvYmUgc2hpZnRzIGJldHdlZW4gc25hcHNob3RzXHUyMDE0Y2F1c2luZyBncmVlbiBhbmQgcmVkIGZyaW5nZXMgdW50aWwgYWxpZ25lZC4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JsdWUnLFxuICAgICAgICBsYWJlbDogJ0JsdWUgRmlsdGVyJyxcbiAgICAgICAgd2F2ZWxlbmd0aDogJzQ1MCBubScsXG4gICAgICAgIHNob3J0Q29kZTogJ0InLFxuICAgICAgICBzd2F0Y2hDb2xvcjogJyM0ZmE4ZmYnLFxuICAgICAgICB0cnVlQ29sb3JUaW50OiBbMC4wMiwgMC4wOCwgMS4wXSxcbiAgICAgICAgZmFsc2VDb2xvclRpbnQ6IFswLjYyLCAwLjI1LCAxLjBdLFxuICAgICAgICB0YXJnZXRPZmZzZXRYOiAwLFxuICAgICAgICB0YXJnZXRPZmZzZXRZOiAwLFxuICAgICAgICBpbml0aWFsT2Zmc2V0WDogOCxcbiAgICAgICAgaW5pdGlhbE9mZnNldFk6IDEzLFxuICAgICAgICB0YXJnZXRFeHBvc3VyZTogMS4wLFxuICAgICAgICBpbml0aWFsRXhwb3N1cmU6IDAuNjgsXG4gICAgICAgIHBsYWluRXhwbGFuYXRpb246ICdQaWNrcyB1cCBzaG9ydCBibHVlIHdhdmVsZW5ndGhzLiBUaGUgR3JlYXQgUmVkIFNwb3QgbG9va3MgdmVyeSBkYXJrIGhlcmUgYmVjYXVzZSBpdCBhYnNvcmJzIGJsdWUgbGlnaHQhJyxcbiAgICAgICAgc2NpZW5jZURldGFpbDogJ1doZW4gUmVkLCBHcmVlbiwgYW5kIEJsdWUgZ3JheXNjYWxlIGZyYW1lcyBsaW5lIHVwIHBpeGVsLWZvci1waXhlbCwgdGhleSByZWNyZWF0ZSB3aGF0IGh1bWFuIGV5ZXMgd291bGQgc2VlIGZyb20gc3BhY2UuJ1xuICAgICAgfVxuICAgIF0sXG4gICAgaW50cm9Db25jZXB0OiB7XG4gICAgICBpZDogJ2NvbmNlcHRfZ3JheXNjYWxlJyxcbiAgICAgIGJhZGdlOiAnU1BBQ0UgQ0FNRVJBIEJBU0lDUycsXG4gICAgICB0aXRsZTogJ1doeSBEbyBTcGFjZSBQcm9iZXMgU2hvb3QgaW4gR3JheXNjYWxlPycsXG4gICAgICBib2R5OiAnRGVlcC1zcGFjZSBjYW1lcmFzIGRvblx1MjAxOXQgdXNlIG5vcm1hbCBwaG9uZSBjb2xvciBzZW5zb3JzLiBJbnN0ZWFkLCB0aGV5IHNuYXAgdWx0cmEtc2hhcnAgYmxhY2stYW5kLXdoaXRlIHBob3RvcyB0aHJvdWdoIHNlcGFyYXRlIGNvbG9yIGZpbHRlcnMuIENvbWJpbmluZyB0aG9zZSBmcmFtZXMgbGV0cyBzY2llbnRpc3RzIG1ha2UgYm90aCBuYXR1cmFsIFRydWUgQ29sb3IgcG9ydHJhaXRzIGFuZCBzcGVjaWFsIGNoZW1pc3RyeSBtYXBzIScsXG4gICAgICB0aXA6ICdMaW5lIHVwIHRoZSBzaGlmdGVkIFIsIEcsIGFuZCBCIGNoYW5uZWxzIGFuZCB0dW5lIHRoZWlyIEV4cG9zdXJlIHVudGlsIGVhY2ggY2hhbm5lbCBsb2NrcyBncmVlbi4nXG4gICAgfSxcbiAgICB0cml2aWE6IHtcbiAgICAgIHBsYW5ldElkOiAnanVwaXRlcicsXG4gICAgICB0aXRsZTogJ0p1cGl0ZXJcdTIwMTlzIEdpYW50IFN0b3JtICYgQW1tb25pYSBTd2lybHMnLFxuICAgICAgc3VidGl0bGU6ICdVbmxvY2tlZCBieSBIaWdoLUFjY3VyYWN5IFRydWUgQ29sb3IgQ2FsaWJyYXRpb24nLFxuICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3RyaXZpYV9qdXBpdGVyLnBuZycsXG4gICAgICBmYWN0czogW1xuICAgICAgICAnVGhlIEdyZWF0IFJlZCBTcG90IGlzIGEgcmFnaW5nIGhpZ2gtcHJlc3N1cmUgc3Rvcm0gd2lkZXIgdGhhbiBFYXJ0aCB0aGF0IGhhcyBiZWVuIHN3aXJsaW5nIGZvciBvdmVyIDMwMCB5ZWFycy4nLFxuICAgICAgICAnSnVwaXRlclx1MjAxOXMgc3RyaXBlZCBjcmVhbSBhbmQgcnVzdCBiYW5kcyBhcmUgbWFkZSBvZiBmcm96ZW4gYW1tb25pYSBjcnlzdGFscyB3aGlwcGVkIGFyb3VuZCB0aGUgcGxhbmV0IGJ5IGpldCBzdHJlYW1zIGZhc3RlciB0aGFuIDM1MCBtcGguJyxcbiAgICAgICAgJ0luIGJsdWUtZmlsdGVyIHJhdyBmcmFtZXMsIHRoZSBHcmVhdCBSZWQgU3BvdCBsb29rcyBuZWFybHkgYmxhY2sgYmVjYXVzZSBpdHMgY2hlbWljYWwgY29tcG91bmRzIHNvYWsgdXAgYmx1ZSBzdW5saWdodCEnXG4gICAgICBdLFxuICAgICAgcmVhbFdvcmxkTm90ZTogJ1JlYWwgbWlzc2lvbiB0ZWFtcyBhdCBOQVNBIGFuZCBFU0EgYWxpZ24gcmF3IGZpbHRlciBmcmFtZXMgZnJvbSBwcm9iZXMgbGlrZSBKdW5vIGFuZCBDYXNzaW5pIHVzaW5nIHRoaXMgZXhhY3Qgd29ya2Zsb3cuJ1xuICAgIH1cbiAgfSxcbiAge1xuICAgIGlkOiAndXJhbnVzJyxcbiAgICBpbmRleDogMSxcbiAgICBwbGFuZXROYW1lOiAnVXJhbnVzJyxcbiAgICBzdWJ0aXRsZTogJ0hpZGRlbiBNZXRoYW5lIEhhemUgJiBQb2xhciBIb29kJyxcbiAgICBwcm9iZU5hbWU6ICdQcm9iZSBVLTQgU3BlY3RyYWwgSW1hZ2VyJyxcbiAgICBpbml0aWFsTW9kZTogJ3RydWUnLFxuICAgIHRhcmdldE1vZGU6ICdmYWxzZScsXG4gICAgb2JqZWN0aXZlVGV4dDogJ1N3aXRjaCB0byBGYWxzZS1Db2xvciBTY2llbmNlIG1vZGUsIHRoZW4gYWxpZ24gUmVkLCBNZXRoYW5lICg4OTBubSksIGFuZCBJbmZyYXJlZCBjaGFubmVscyB0byB1bmNvdmVyIFVyYW51c1x1MjAxOXMgaGlkZGVuIHBvbGFyIGhvb2QgYW5kIHN0b3JtIGJhbmRzLicsXG4gICAgdHJ1ZUdsb3dDb2xvcjogJ3JnYmEoMTMwLCAyMjQsIDIzMiwgMC4zMiknLFxuICAgIGZhbHNlR2xvd0NvbG9yOiAncmdiYSgyMzIsIDExNCwgMjU1LCAwLjQyKScsXG4gICAgY2hhbm5lbHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZWQnLFxuICAgICAgICBsYWJlbDogJ1JlZCBGaWx0ZXInLFxuICAgICAgICB3YXZlbGVuZ3RoOiAnNjUwIG5tJyxcbiAgICAgICAgc2hvcnRDb2RlOiAnUicsXG4gICAgICAgIHN3YXRjaENvbG9yOiAnI2ZmNmI3OCcsXG4gICAgICAgIHRydWVDb2xvclRpbnQ6IFswLjUyLCAwLjg2LCAwLjkwXSxcbiAgICAgICAgZmFsc2VDb2xvclRpbnQ6IFswLjA2LCAwLjU2LCAwLjc4XSxcbiAgICAgICAgdGFyZ2V0T2Zmc2V0WDogMCxcbiAgICAgICAgdGFyZ2V0T2Zmc2V0WTogMCxcbiAgICAgICAgaW5pdGlhbE9mZnNldFg6IC0xMixcbiAgICAgICAgaW5pdGlhbE9mZnNldFk6IC05LFxuICAgICAgICB0YXJnZXRFeHBvc3VyZTogMS4wLFxuICAgICAgICBpbml0aWFsRXhwb3N1cmU6IDEuMzUsXG4gICAgICAgIHBsYWluRXhwbGFuYXRpb246ICdTaG93cyB0aGUgc21vb3RoIGFxdWFtYXJpbmUgdXBwZXIgYXRtb3NwaGVyZSB0aGF0IGh1bWFuIGV5ZXMgc2VlIGZyb20gc3BhY2UuJyxcbiAgICAgICAgc2NpZW5jZURldGFpbDogJ01ldGhhbmUgZ2FzIGluIFVyYW51c1x1MjAxOXMgc2t5IGFic29yYnMgcmVkIHN1bmxpZ2h0LCBsZWF2aW5nIHRoZSBwbGFuZXQgbG9va2luZyBsaWtlIGEgcGFsZSBibHVlLWdyZWVuIG1hcmJsZSBpbiBUcnVlIENvbG9yLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWV0aGFuZScsXG4gICAgICAgIGxhYmVsOiAnTWV0aGFuZSBCYW5kJyxcbiAgICAgICAgd2F2ZWxlbmd0aDogJzg5MCBubScsXG4gICAgICAgIHNob3J0Q29kZTogJ0NINCcsXG4gICAgICAgIHN3YXRjaENvbG9yOiAnI2U4NmJmZicsXG4gICAgICAgIHRydWVDb2xvclRpbnQ6IFswLjE2LCAwLjIyLCAwLjI2XSxcbiAgICAgICAgZmFsc2VDb2xvclRpbnQ6IFswLjg1LCAwLjE0LCAwLjcyXSxcbiAgICAgICAgdGFyZ2V0T2Zmc2V0WDogMCxcbiAgICAgICAgdGFyZ2V0T2Zmc2V0WTogMCxcbiAgICAgICAgaW5pdGlhbE9mZnNldFg6IDE1LFxuICAgICAgICBpbml0aWFsT2Zmc2V0WTogMTEsXG4gICAgICAgIHRhcmdldEV4cG9zdXJlOiAxLjAsXG4gICAgICAgIGluaXRpYWxFeHBvc3VyZTogMC41NixcbiAgICAgICAgcGxhaW5FeHBsYW5hdGlvbjogJ0Egc3BlY2lhbCBpbnZpc2libGUtbGlnaHQgZmlsdGVyIHR1bmVkIHRvIG1ldGhhbmUgZ2FzISBEZWVwIGNsb3VkcyBsb29rIGRhcmsgd2hpbGUgaGlnaC1hbHRpdHVkZSBwb2xhciBoYXplIGdsb3dzIGJyaWdodC4nLFxuICAgICAgICBzY2llbmNlRGV0YWlsOiAnQXQgODkwIG5hbm9tZXRlcnMsIG1ldGhhbmUgbW9sZWN1bGVzIHNvYWsgdXAgYWxtb3N0IGFsbCBzdW5saWdodFx1MjAxNHNvIG9ubHkgdGhlIGhpZ2hlc3QgaWNlIGNsb3VkcyBhbmQgcG9sYXIgaG9vZCByZWZsZWN0IGxpZ2h0IGJhY2suJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpcicsXG4gICAgICAgIGxhYmVsOiAnSW5mcmFyZWQgRmlsdGVyJyxcbiAgICAgICAgd2F2ZWxlbmd0aDogJzE2MDAgbm0nLFxuICAgICAgICBzaG9ydENvZGU6ICdJUicsXG4gICAgICAgIHN3YXRjaENvbG9yOiAnI2ZmYjM0NycsXG4gICAgICAgIHRydWVDb2xvclRpbnQ6IFswLjA4LCAwLjEyLCAwLjE2XSxcbiAgICAgICAgZmFsc2VDb2xvclRpbnQ6IFswLjc2LCAwLjQ0LCAwLjA4XSxcbiAgICAgICAgdGFyZ2V0T2Zmc2V0WDogMCxcbiAgICAgICAgdGFyZ2V0T2Zmc2V0WTogMCxcbiAgICAgICAgaW5pdGlhbE9mZnNldFg6IC05LFxuICAgICAgICBpbml0aWFsT2Zmc2V0WTogMTQsXG4gICAgICAgIHRhcmdldEV4cG9zdXJlOiAxLjAsXG4gICAgICAgIGluaXRpYWxFeHBvc3VyZTogMS40MixcbiAgICAgICAgcGxhaW5FeHBsYW5hdGlvbjogJ1BlZXJzIGRlZXBlciB0aHJvdWdoIHRoZSBjaGlsbHkgaGF6ZSB0byBzcG90bGlnaHQgaGlkZGVuIHN0b3JtIGJlbHRzIGFuZCBVcmFudXNcdTIwMTlzIGZhaW50IHRpbHRlZCByaW5ncy4nLFxuICAgICAgICBzY2llbmNlRGV0YWlsOiAnQmVjYXVzZSBodW1hbiBleWVzIGNhbm5vdCBzZWUgaW5mcmFyZWQgb3IgODkwbm0gbWV0aGFuZSBsaWdodCwgc2NpZW50aXN0cyBhc3NpZ24gYnJpZ2h0IGZhbHNlIGNvbG9ycyBzbyBvdXIgYnJhaW5zIGNhbiBzcG90IHBhdHRlcm5zLidcbiAgICAgIH1cbiAgICBdLFxuICAgIGludHJvQ29uY2VwdDoge1xuICAgICAgaWQ6ICdjb25jZXB0X2ZhbHNlX2NvbG9yJyxcbiAgICAgIGJhZGdlOiAnTkVXIFNZU1RFTTogRkFMU0UtQ09MT1IgU0NJRU5DRScsXG4gICAgICB0aXRsZTogJ1NlZWluZyB0aGUgSW52aXNpYmxlIHdpdGggTWV0aGFuZSAmIEluZnJhcmVkJyxcbiAgICAgIGJvZHk6ICdJbiBUcnVlIENvbG9yLCBVcmFudXMgbG9va3MgbGlrZSBhIHNtb290aCBwYWxlLWJsdWUgYmlsbGlhcmQgYmFsbCEgSXRzIHN0b3JtcyBhcmUgaGlkZGVuIHVuZGVyIGNoaWxseSBtZXRoYW5lIGhhemUuIFN3aXRjaCB0byBGYWxzZS1Db2xvciBTY2llbmNlIG1vZGUgdG8gbWFwIGludmlzaWJsZSBNZXRoYW5lICg4OTAgbm0pIGFuZCBJbmZyYXJlZCBsaWdodCBpbnRvIHZpdmlkIGNvbG9ycyBvdXIgZXllcyBjYW4gcmVhZC4nLFxuICAgICAgdGlwOiAnQ2xpY2sgXCJGYWxzZS1Db2xvciBTY2llbmNlXCIgaW4gdGhlIHRvcCBiYXIgZmlyc3QsIHRoZW4gYWxpZ24gYWxsIDMgZmlsdGVycyEnXG4gICAgfSxcbiAgICB0cml2aWE6IHtcbiAgICAgIHBsYW5ldElkOiAndXJhbnVzJyxcbiAgICAgIHRpdGxlOiAnVXJhbnVzXHUyMDE5cyBTaWRld2F5cyBTcGluICYgTWV0aGFuZSBQb2xhciBIb29kJyxcbiAgICAgIHN1YnRpdGxlOiAnVW5sb2NrZWQgYnkgSGlnaC1BY2N1cmFjeSBGYWxzZS1Db2xvciBDYWxpYnJhdGlvbicsXG4gICAgICBpbWFnZVBhdGg6ICdhc3NldHMvdHJpdmlhX3VyYW51cy5wbmcnLFxuICAgICAgZmFjdHM6IFtcbiAgICAgICAgJ1VyYW51cyBpcyB0aXBwZWQgOTggZGVncmVlcyBvbiBpdHMgc2lkZVx1MjAxNGl0IHJvbGxzIGFyb3VuZCB0aGUgU3VuIGxpa2UgYSBnaWFudCBib3dsaW5nIGJhbGwsIGdpdmluZyBlYWNoIHBvbGUgNDIgeWVhcnMgb2Ygbm9uc3RvcCBzdW5saWdodCEnLFxuICAgICAgICAnV2hlbiBzcHJpbmcgYXJyaXZlcyBhdCBhIHBvbGUsIHN1bmxpZ2h0IHRyaWdnZXJzIGEgYnJpZ2h0IGdsb3dpbmcgY2FwIG9mIGZyb3plbiBtZXRoYW5lIGhhemUgY2FsbGVkIHRoZSBQb2xhciBIb29kLicsXG4gICAgICAgICdGYWxzZS1jb2xvciBpbmZyYXJlZCBhbmQgbWV0aGFuZSBpbWFnZXMgcmV2ZWFsZWQgaHVnZSBoaWRkZW4gc3Rvcm0gY2xvdWRzIGFuZCBkZWxpY2F0ZSB2ZXJ0aWNhbCByaW5ncyB0aGF0IGxvb2tlZCBpbnZpc2libGUgaW4gZWFybHkgc25hcHNob3RzLidcbiAgICAgIF0sXG4gICAgICByZWFsV29ybGROb3RlOiAnQXN0cm9ub21lcnMgdXNpbmcgdGhlIEh1YmJsZSBhbmQgV2ViYiBzcGFjZSB0ZWxlc2NvcGVzIHJlbHkgb24gODkwIG5tIG1ldGhhbmUgZmlsdGVycyB0byB0cmFjayBVcmFudXNcdTIwMTlzIHNlYXNvbmFsIHdlYXRoZXIuJ1xuICAgIH1cbiAgfSxcbiAge1xuICAgIGlkOiAnbmVwdHVuZScsXG4gICAgaW5kZXg6IDIsXG4gICAgcGxhbmV0TmFtZTogJ05lcHR1bmUnLFxuICAgIHN1YnRpdGxlOiAnRGVlcCBTdXBlcnNvbmljIFN0b3JtcyAmIE1ldGhhbmUtSWNlIENsb3VkcycsXG4gICAgcHJvYmVOYW1lOiAnUHJvYmUgTi05IERlZXAtU3BhY2UgSW1hZ2VyJyxcbiAgICBpbml0aWFsTW9kZTogJ2ZhbHNlJyxcbiAgICB0YXJnZXRNb2RlOiAnZmFsc2UnLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdDYWxpYnJhdGUgYWxsIDQgc3BlY3RyYWwgY2hhbm5lbHMgKFVWLCBSZWQsIE1ldGhhbmUsIEluZnJhcmVkKSBpbiBGYWxzZS1Db2xvciBTY2llbmNlIG1vZGUgdG8gbWFwIE5lcHR1bmVcdTIwMTlzIHN1cGVyc29uaWMgZGFyayB2b3J0ZXggYW5kIGhpZ2ggbWV0aGFuZS1pY2UgY2xvdWRzLicsXG4gICAgdHJ1ZUdsb3dDb2xvcjogJ3JnYmEoNzIsIDEzMCwgMjU1LCAwLjM2KScsXG4gICAgZmFsc2VHbG93Q29sb3I6ICdyZ2JhKDExMCwgMjQwLCAyNTUsIDAuNDIpJyxcbiAgICBjaGFubmVsczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3V2JyxcbiAgICAgICAgbGFiZWw6ICdVbHRyYXZpb2xldCcsXG4gICAgICAgIHdhdmVsZW5ndGg6ICczNDAgbm0nLFxuICAgICAgICBzaG9ydENvZGU6ICdVVicsXG4gICAgICAgIHN3YXRjaENvbG9yOiAnIzliN2JmZicsXG4gICAgICAgIHRydWVDb2xvclRpbnQ6IFswLjEyLCAwLjIyLCAwLjQ4XSxcbiAgICAgICAgZmFsc2VDb2xvclRpbnQ6IFswLjU4LCAwLjMyLCAxLjBdLFxuICAgICAgICB0YXJnZXRPZmZzZXRYOiAwLFxuICAgICAgICB0YXJnZXRPZmZzZXRZOiAwLFxuICAgICAgICBpbml0aWFsT2Zmc2V0WDogLTE1LFxuICAgICAgICBpbml0aWFsT2Zmc2V0WTogLTExLFxuICAgICAgICB0YXJnZXRFeHBvc3VyZTogMS4wLFxuICAgICAgICBpbml0aWFsRXhwb3N1cmU6IDAuNixcbiAgICAgICAgcGxhaW5FeHBsYW5hdGlvbjogJ0RldGVjdHMgaGlnaC1lbmVyZ3kgdWx0cmF2aW9sZXQgbGlnaHQgc2NhdHRlcmVkIGJ5IHRoaW4gdXBwZXItYXRtb3NwaGVyZSBoYXplIGFyb3VuZCBOZXB0dW5lXHUyMDE5cyBzdG9ybXMuJyxcbiAgICAgICAgc2NpZW5jZURldGFpbDogJ1VWIGZyYW1lcyBoaWdobGlnaHQgdGhlIGJyaWdodCBpY3kgY29sbGFyIHJpbmdpbmcgTmVwdHVuZVx1MjAxOXMgZGFyayB2b3J0aWNlcyBhbmQgc2hvdyB3aGVyZSB1cHBlciBoYXplIHRoaWNrZW5zIG5lYXIgdGhlIHBvbGVzLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncmVkJyxcbiAgICAgICAgbGFiZWw6ICdSZWQgRmlsdGVyJyxcbiAgICAgICAgd2F2ZWxlbmd0aDogJzY1MCBubScsXG4gICAgICAgIHNob3J0Q29kZTogJ1InLFxuICAgICAgICBzd2F0Y2hDb2xvcjogJyNmZjY0NzInLFxuICAgICAgICB0cnVlQ29sb3JUaW50OiBbMC4xNiwgMC40MiwgMC44OF0sXG4gICAgICAgIGZhbHNlQ29sb3JUaW50OiBbMC4xMiwgMC40OCwgMS4wXSxcbiAgICAgICAgdGFyZ2V0T2Zmc2V0WDogMCxcbiAgICAgICAgdGFyZ2V0T2Zmc2V0WTogMCxcbiAgICAgICAgaW5pdGlhbE9mZnNldFg6IDEzLFxuICAgICAgICBpbml0aWFsT2Zmc2V0WTogLTgsXG4gICAgICAgIHRhcmdldEV4cG9zdXJlOiAxLjAsXG4gICAgICAgIGluaXRpYWxFeHBvc3VyZTogMS4zNixcbiAgICAgICAgcGxhaW5FeHBsYW5hdGlvbjogJ0FuY2hvcnMgdGhlIGRlZXAgcm95YWwtYmx1ZSBhdG1vc3BoZXJlIGFuZCBzaGFycGx5IG91dGxpbmVzIHRoZSBzd2lybGluZyBEYXJrIFZvcnRleC4nLFxuICAgICAgICBzY2llbmNlRGV0YWlsOiAnRGVlcCBpbnNpZGUgdGhlIGRhcmsgdm9ydGV4LCBmZXdlciBicmlnaHQgY2xvdWQgZGVja3MgYmxvY2sgdGhlIHZpZXcsIGNyZWF0aW5nIGEgZHJhbWF0aWMgb3ZhbCBob2xlIGluIHRoZSBhdG1vc3BoZXJlLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWV0aGFuZScsXG4gICAgICAgIGxhYmVsOiAnTWV0aGFuZSBCYW5kJyxcbiAgICAgICAgd2F2ZWxlbmd0aDogJzg5MCBubScsXG4gICAgICAgIHNob3J0Q29kZTogJ0NINCcsXG4gICAgICAgIHN3YXRjaENvbG9yOiAnIzM2ZjJlNicsXG4gICAgICAgIHRydWVDb2xvclRpbnQ6IFswLjIyLCAwLjMyLCAwLjQyXSxcbiAgICAgICAgZmFsc2VDb2xvclRpbnQ6IFswLjE4LCAxLjAsIDAuOTZdLFxuICAgICAgICB0YXJnZXRPZmZzZXRYOiAwLFxuICAgICAgICB0YXJnZXRPZmZzZXRZOiAwLFxuICAgICAgICBpbml0aWFsT2Zmc2V0WDogMTAsXG4gICAgICAgIGluaXRpYWxPZmZzZXRZOiAxNSxcbiAgICAgICAgdGFyZ2V0RXhwb3N1cmU6IDEuMCxcbiAgICAgICAgaW5pdGlhbEV4cG9zdXJlOiAwLjU4LFxuICAgICAgICBwbGFpbkV4cGxhbmF0aW9uOiAnTWFrZXMgaGlnaC1hbHRpdHVkZSBmcm96ZW4gbWV0aGFuZS1pY2UgY2lycnVzIHN0cmVha3MgZ2xvdyBsaWtlIG5lb24gcmliYm9ucyBhZ2FpbnN0IHRoZSBkYXJrIHNreSEnLFxuICAgICAgICBzY2llbmNlRGV0YWlsOiAnVGhlc2UgY29tcGFuaW9uIGNsb3VkcyBmb3JtIGxpa2UgbW91bnRhaW4gd2F2ZSBjbG91ZHMgb24gRWFydGggYXMgc3VwZXJzb25pYyB3aW5kcyBydXNoIHVwIGFuZCBvdmVyIHRoZSBkYXJrIHN0b3JtLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaXInLFxuICAgICAgICBsYWJlbDogJ0luZnJhcmVkIEZpbHRlcicsXG4gICAgICAgIHdhdmVsZW5ndGg6ICcxNjAwIG5tJyxcbiAgICAgICAgc2hvcnRDb2RlOiAnSVInLFxuICAgICAgICBzd2F0Y2hDb2xvcjogJyNmZmFhNDQnLFxuICAgICAgICB0cnVlQ29sb3JUaW50OiBbMC4wNiwgMC4xLCAwLjE4XSxcbiAgICAgICAgZmFsc2VDb2xvclRpbnQ6IFsxLjAsIDAuNTIsIDAuMThdLFxuICAgICAgICB0YXJnZXRPZmZzZXRYOiAwLFxuICAgICAgICB0YXJnZXRPZmZzZXRZOiAwLFxuICAgICAgICBpbml0aWFsT2Zmc2V0WDogLTExLFxuICAgICAgICBpbml0aWFsT2Zmc2V0WTogMTIsXG4gICAgICAgIHRhcmdldEV4cG9zdXJlOiAxLjAsXG4gICAgICAgIGluaXRpYWxFeHBvc3VyZTogMS40LFxuICAgICAgICBwbGFpbkV4cGxhbmF0aW9uOiAnTWFwcyB3YXJtZXIgZGVlcCBjbG91ZCBiYW5kcyBhbmQgYnJpZ2h0IGVxdWF0b3JpYWwgZW5lcmd5IHJpc2luZyBmcm9tIGluc2lkZSBOZXB0dW5lLicsXG4gICAgICAgIHNjaWVuY2VEZXRhaWw6ICdOZXB0dW5lIHJhZGlhdGVzIG1vcmUgdGhhbiB0d2ljZSBhcyBtdWNoIGhlYXQgZnJvbSBpdHMgaW50ZXJpb3IgYXMgaXQgcmVjZWl2ZXMgZnJvbSB0aGUgZGlzdGFudCBTdW4sIHBvd2VyaW5nIGV4dHJlbWUgd2VhdGhlci4nXG4gICAgICB9XG4gICAgXSxcbiAgICBpbnRyb0NvbmNlcHQ6IHtcbiAgICAgIGlkOiAnY29uY2VwdF9tdWx0aXNwZWN0cmFsJyxcbiAgICAgIGJhZGdlOiAnTkVXIEZJTFRFUjogVUxUUkFWSU9MRVQgMzQwIG5tJyxcbiAgICAgIHRpdGxlOiAnRnVsbCBNdWx0aS1TcGVjdHJhbCBTdG9ybSBNYXBwaW5nJyxcbiAgICAgIGJvZHk6ICdXZWxjb21lIHRvIHRoZSBvdXRlciBTb2xhciBTeXN0ZW0hIFlvdSBub3cgaGF2ZSA0IHNwYWNlY3JhZnQgZmlsdGVyc1x1MjAxNGluY2x1ZGluZyBVbHRyYXZpb2xldCAoMzQwIG5tKSB0byBzcG90IHVwcGVyIGhhemUsIE1ldGhhbmUgKDg5MCBubSkgZm9yIGJyaWdodCBpY2Ugc3RyZWFrcywgYW5kIEluZnJhcmVkICgxNjAwIG5tKSBmb3IgZGVlcCB0aGVybWFsIGJhbmRzLicsXG4gICAgICB0aXA6ICdBbGlnbiBhbGwgNCBmaWx0ZXJzIGluIEZhbHNlLUNvbG9yIFNjaWVuY2UgbW9kZVx1MjAxNHRyeSBkcmFnZ2luZyBkaXJlY3RseSBvbiBOZXB0dW5lIHRvIGxpbmUgdXAgZWFjaCBsYXllciEnXG4gICAgfSxcbiAgICB0cml2aWE6IHtcbiAgICAgIHBsYW5ldElkOiAnbmVwdHVuZScsXG4gICAgICB0aXRsZTogJ1N1cGVyc29uaWMgV2luZHMgJiBNZXRoYW5lLUljZSBDbG91ZHMnLFxuICAgICAgc3VidGl0bGU6ICdVbmxvY2tlZCBieSBIaWdoLUFjY3VyYWN5IE11bHRpLVNwZWN0cmFsIENhbGlicmF0aW9uJyxcbiAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy90cml2aWFfbmVwdHVuZS5wbmcnLFxuICAgICAgZmFjdHM6IFtcbiAgICAgICAgJ05lcHR1bmUgaGFzIHRoZSBmYXN0ZXN0IHdpbmRzIGluIG91ciBTb2xhciBTeXN0ZW1cdTIwMTRzY3JlYW1pbmcgYXQgb3ZlciAxLDIwMCBtcGgsIGZhc3RlciB0aGFuIHRoZSBzcGVlZCBvZiBzb3VuZCBvbiBFYXJ0aCEnLFxuICAgICAgICAnQnJpZ2h0IHdoaXRlLWN5YW4gc3RyZWFrcyBzcG90dGVkIGluIDg5MCBubSBNZXRoYW5lIGZyYW1lcyBhcmUgZnJvemVuIG1ldGhhbmUtaWNlIGNsb3VkcyBmbG9hdGluZyBoaWdoIGFib3ZlIHRoZSBkZWVwIGRhcmsgdm9ydGV4LicsXG4gICAgICAgICdVbmxpa2UgSnVwaXRlclx1MjAxOXMgY2VudHVyaWVzLW9sZCBHcmVhdCBSZWQgU3BvdCwgTmVwdHVuZVx1MjAxOXMgZ2lhbnQgRGFyayBTcG90cyBhcHBlYXIsIGRyaWZ0IGFjcm9zcyB0aGUgcGxhbmV0LCBhbmQgdmFuaXNoIG92ZXIgYSBmZXcgeWVhcnMuJ1xuICAgICAgXSxcbiAgICAgIHJlYWxXb3JsZE5vdGU6ICdDb21iaW5pbmcgVVYsIFZpc2libGUsIE1ldGhhbmUsIGFuZCBJbmZyYXJlZCBmaWx0ZXJzIGxldHMgcGxhbmV0YXJ5IHNjaWVudGlzdHMgYnVpbGQgM0Qgd2VhdGhlciBtYXBzIG9mIGFsaWVuIGF0bW9zcGhlcmVzLidcbiAgICB9XG4gIH1cbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBDaGFubmVsU3RhdGUsIENvbG9yTW9kZSwgRmlsdGVySWQsIE1pc3Npb25Db25maWcsIFBsYW5ldElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFRFWF9TSVpFID0gMjU2O1xuY29uc3QgSEFMRiA9IFRFWF9TSVpFIC8gMjtcbmNvbnN0IFBMQU5FVF9SID0gMTA0O1xuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiB2IDwgMCA/IDAgOiB2ID4gMSA/IDEgOiB2O1xufVxuXG5mdW5jdGlvbiBzbW9vdGhzdGVwKGVkZ2UwOiBudW1iZXIsIGVkZ2UxOiBudW1iZXIsIHg6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHQgPSBjbGFtcDAxKCh4IC0gZWRnZTApIC8gKGVkZ2UxIC0gZWRnZTApKTtcbiAgcmV0dXJuIHQgKiB0ICogKDMgLSAyICogdCk7XG59XG5cbi8qKiBGYXN0IGRldGVybWluaXN0aWMgMkQgdmFsdWUgbm9pc2UgKi9cbmZ1bmN0aW9uIGhhc2gyKGl4OiBudW1iZXIsIGl5OiBudW1iZXIsIHNlZWQ6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBuID0gaXggKiAzNzQ3NjEzOTMgKyBpeSAqIDY2ODI2NTI2MyArIHNlZWQgKiAxNDQyNjk1MDQxO1xuICBuID0gKG4gXiAobiA+PiAxMykpICogMTI3NDEyNjE3NztcbiAgcmV0dXJuICgobiBeIChuID4+IDE2KSkgPj4+IDApIC8gNDI5NDk2NzI5NTtcbn1cblxuZnVuY3Rpb24gbm9pc2UyKHg6IG51bWJlciwgeTogbnVtYmVyLCBzZWVkOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBpeCA9IE1hdGguZmxvb3IoeCk7XG4gIGNvbnN0IGl5ID0gTWF0aC5mbG9vcih5KTtcbiAgY29uc3QgZnggPSB4IC0gaXg7XG4gIGNvbnN0IGZ5ID0geSAtIGl5O1xuICBjb25zdCB1eCA9IGZ4ICogZnggKiAoMyAtIDIgKiBmeCk7XG4gIGNvbnN0IHV5ID0gZnkgKiBmeSAqICgzIC0gMiAqIGZ5KTtcbiAgY29uc3QgYSA9IGhhc2gyKGl4LCBpeSwgc2VlZCk7XG4gIGNvbnN0IGIgPSBoYXNoMihpeCArIDEsIGl5LCBzZWVkKTtcbiAgY29uc3QgYyA9IGhhc2gyKGl4LCBpeSArIDEsIHNlZWQpO1xuICBjb25zdCBkID0gaGFzaDIoaXggKyAxLCBpeSArIDEsIHNlZWQpO1xuICByZXR1cm4gYSArIChiIC0gYSkgKiB1eCArIChjIC0gYSkgKiB1eSArIChhIC0gYiAtIGMgKyBkKSAqIHV4ICogdXk7XG59XG5cbmZ1bmN0aW9uIGZibSh4OiBudW1iZXIsIHk6IG51bWJlciwgc2VlZDogbnVtYmVyLCBvY3RhdmVzID0gNCk6IG51bWJlciB7XG4gIGxldCB2YWwgPSAwO1xuICBsZXQgYW1wID0gMC41O1xuICBsZXQgZnJlcSA9IDE7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgb2N0YXZlczsgaSsrKSB7XG4gICAgdmFsICs9IGFtcCAqIG5vaXNlMih4ICogZnJlcSwgeSAqIGZyZXEsIHNlZWQgKyBpICogMzEpO1xuICAgIGZyZXEgKj0gMi4wNTtcbiAgICBhbXAgKj0gMC41O1xuICB9XG4gIHJldHVybiB2YWw7XG59XG5cbmludGVyZmFjZSBCYWtlZFBsYW5ldCB7XG4gIGlkOiBQbGFuZXRJZDtcbiAgY2hhbm5lbHM6IFBhcnRpYWw8UmVjb3JkPEZpbHRlcklkLCBGbG9hdDMyQXJyYXk+PjtcbiAgYWxwaGE6IEZsb2F0MzJBcnJheTtcbn1cblxuZXhwb3J0IGNsYXNzIFBsYW5ldENvbXBvc2l0b3Ige1xuICBwcml2YXRlIGNhY2hlID0gbmV3IE1hcDxQbGFuZXRJZCwgQmFrZWRQbGFuZXQ+KCk7XG4gIHByaXZhdGUgb2Zmc2NyZWVuOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBvZmZDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBpbWFnZURhdGE6IEltYWdlRGF0YTtcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdGFyczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyOyBwaGFzZTogbnVtYmVyOyBzcGVlZDogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgbG9ja1B1bHNlID0gMDtcbiAgcHJpdmF0ZSBsb2NrUHVsc2VDb2xvciA9ICcjNGVmMmExJztcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm9mZnNjcmVlbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIHRoaXMub2Zmc2NyZWVuLndpZHRoID0gVEVYX1NJWkU7XG4gICAgdGhpcy5vZmZzY3JlZW4uaGVpZ2h0ID0gVEVYX1NJWkU7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5vZmZzY3JlZW4uZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5vZmZDdHggPSBjdHg7XG4gICAgdGhpcy5pbWFnZURhdGEgPSBjdHguY3JlYXRlSW1hZ2VEYXRhKFRFWF9TSVpFLCBURVhfU0laRSk7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ1JlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWFnZS5zcmMgPSAnYXNzZXRzL2JnX29ic2VydmF0b3J5LnBuZyc7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU1OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IGhhc2gyKGksIDEsIDkwMSksXG4gICAgICAgIHk6IGhhc2gyKGksIDIsIDkwMSksXG4gICAgICAgIHI6IDAuNyArIGhhc2gyKGksIDMsIDkwMSkgKiAxLjUsXG4gICAgICAgIHBoYXNlOiBoYXNoMihpLCA0LCA5MDEpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAwLjggKyBoYXNoMihpLCA1LCA5MDEpICogMS44LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlckxvY2tQdWxzZShjb2xvciA9ICcjNGVmMmExJyk6IHZvaWQge1xuICAgIHRoaXMubG9ja1B1bHNlID0gMS4wO1xuICAgIHRoaXMubG9ja1B1bHNlQ29sb3IgPSBjb2xvcjtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5sb2NrUHVsc2UgPiAwKSB7XG4gICAgICB0aGlzLmxvY2tQdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMubG9ja1B1bHNlIC0gZHQgKiAxLjkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0QmFrZWRQbGFuZXQoaWQ6IFBsYW5ldElkKTogQmFrZWRQbGFuZXQge1xuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5jYWNoZS5nZXQoaWQpO1xuICAgIGlmIChleGlzdGluZykgcmV0dXJuIGV4aXN0aW5nO1xuXG4gICAgY29uc3QgdG90YWwgPSBURVhfU0laRSAqIFRFWF9TSVpFO1xuICAgIGNvbnN0IGFscGhhID0gbmV3IEZsb2F0MzJBcnJheSh0b3RhbCk7XG4gICAgY29uc3QgYmFrZWQ6IEJha2VkUGxhbmV0ID0geyBpZCwgY2hhbm5lbHM6IHt9LCBhbHBoYSB9O1xuXG4gICAgaWYgKGlkID09PSAnanVwaXRlcicpIHtcbiAgICAgIGNvbnN0IHJCdWYgPSBuZXcgRmxvYXQzMkFycmF5KHRvdGFsKTtcbiAgICAgIGNvbnN0IGdCdWYgPSBuZXcgRmxvYXQzMkFycmF5KHRvdGFsKTtcbiAgICAgIGNvbnN0IGJCdWYgPSBuZXcgRmxvYXQzMkFycmF5KHRvdGFsKTtcblxuICAgICAgZm9yIChsZXQgcHkgPSAwOyBweSA8IFRFWF9TSVpFOyBweSsrKSB7XG4gICAgICAgIGZvciAobGV0IHB4ID0gMDsgcHggPCBURVhfU0laRTsgcHgrKykge1xuICAgICAgICAgIGNvbnN0IGlkeCA9IHB5ICogVEVYX1NJWkUgKyBweDtcbiAgICAgICAgICBjb25zdCBkeCA9IChweCAtIEhBTEYpIC8gUExBTkVUX1I7XG4gICAgICAgICAgY29uc3QgZHkgPSAocHkgLSBIQUxGKSAvIChQTEFORVRfUiAqIDAuOTM1KTsgLy8gSnVwaXRlciBvYmxhdGVuZXNzXG4gICAgICAgICAgY29uc3QgcjIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgICAgICBpZiAocjIgPiAxLjAyKSBjb250aW51ZTtcblxuICAgICAgICAgIGNvbnN0IGVkZ2UgPSAxIC0gc21vb3Roc3RlcCgwLjk2LCAxLjAxLCBNYXRoLnNxcnQocjIpKTtcbiAgICAgICAgICBhbHBoYVtpZHhdID0gZWRnZTtcbiAgICAgICAgICBjb25zdCB6ID0gTWF0aC5zcXJ0KE1hdGgubWF4KDAsIDEgLSBNYXRoLm1pbigxLCByMikpKTtcblxuICAgICAgICAgIC8vIFNwaGVyaWNhbCBjb29yZGluYXRlcyAmIGxpZ2h0aW5nXG4gICAgICAgICAgY29uc3QgbG9uID0gTWF0aC5hdGFuMihkeCwgTWF0aC5tYXgoMC4wOCwgeikpO1xuICAgICAgICAgIGNvbnN0IGxhdCA9IE1hdGguYXNpbihNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgZHkpKSk7XG4gICAgICAgICAgY29uc3Qgc3VuID0gY2xhbXAwMSgwLjMyICsgMC43OCAqIChkeCAqIC0wLjM1ICsgZHkgKiAtMC4yMiArIHogKiAwLjkyKSk7XG4gICAgICAgICAgY29uc3QgbGltYiA9IE1hdGgucG93KHosIDAuMzgpO1xuXG4gICAgICAgICAgLy8gVHVyYnVsZW50IHpvbmFsIGJhbmRzXG4gICAgICAgICAgY29uc3Qgd2FycCA9IChmYm0obG9uICogMi4yICsgNCwgbGF0ICogNC41ICsgMiwgMTcsIDQpIC0gMC41KSAqIDAuMjQ7XG4gICAgICAgICAgY29uc3QgZmluZVR1cmIgPSAoZmJtKGxvbiAqIDYuNSwgbGF0ICogMTEuMCwgNDMsIDMpIC0gMC41KSAqIDAuMTQ7XG4gICAgICAgICAgY29uc3QgYmFuZExhdCA9IGxhdCArIHdhcnA7XG5cbiAgICAgICAgICAvLyBEaXN0aW5jdCBiZWx0cyAmIHpvbmVzXG4gICAgICAgICAgY29uc3QgZXFab25lID0gTWF0aC5leHAoLU1hdGgucG93KChiYW5kTGF0IC0gMC4wKSAvIDAuMTcsIDIpKTtcbiAgICAgICAgICBjb25zdCBzZWIgPSBNYXRoLmV4cCgtTWF0aC5wb3coKGJhbmRMYXQgLSAwLjMwKSAvIDAuMTQsIDIpKTtcbiAgICAgICAgICBjb25zdCBuZWIgPSBNYXRoLmV4cCgtTWF0aC5wb3coKGJhbmRMYXQgKyAwLjI4KSAvIDAuMTMsIDIpKTtcbiAgICAgICAgICBjb25zdCBzdHogPSBNYXRoLmV4cCgtTWF0aC5wb3coKGJhbmRMYXQgLSAwLjU0KSAvIDAuMTIsIDIpKTtcbiAgICAgICAgICBjb25zdCBudHogPSBNYXRoLmV4cCgtTWF0aC5wb3coKGJhbmRMYXQgKyAwLjUyKSAvIDAuMTIsIDIpKTtcbiAgICAgICAgICBjb25zdCBwb2xhciA9IHNtb290aHN0ZXAoMC43NSwgMS4yNSwgTWF0aC5hYnMobGF0KSk7XG5cbiAgICAgICAgICBjb25zdCByaXBwbGVzID0gTWF0aC5zaW4oYmFuZExhdCAqIDI0ICsgZmluZVR1cmIgKiAxNCkgKiAwLjA4O1xuXG4gICAgICAgICAgLy8gR3JlYXQgUmVkIFNwb3QgYXQgc291dGgtZWFzdCBxdWFkcmFudFxuICAgICAgICAgIGNvbnN0IGd4ID0gKGxvbiAtIDAuMjgpIC8gMC4zMDtcbiAgICAgICAgICBjb25zdCBneSA9IChsYXQgLSAwLjM0KSAvIDAuMTY7XG4gICAgICAgICAgY29uc3QgZ3IgPSBNYXRoLnNxcnQoZ3ggKiBneCArIGd5ICogZ3kpO1xuICAgICAgICAgIGNvbnN0IGdyc01hc2sgPSAxIC0gc21vb3Roc3RlcCgwLjYyLCAxLjA1LCBncik7XG4gICAgICAgICAgY29uc3QgZ3JzU3dpcmwgPSBNYXRoLnNpbihnciAqIDE0IC0gTWF0aC5hdGFuMihneSwgZ3gpICogMi4wKSAqIDAuMTIgKiBncnNNYXNrO1xuXG4gICAgICAgICAgLy8gU21hbGwgd2hpdGUgb3ZhbCBzdG9ybVxuICAgICAgICAgIGNvbnN0IG94ID0gKGxvbiArIDAuNDIpIC8gMC4xMTtcbiAgICAgICAgICBjb25zdCBveSA9IChsYXQgLSAwLjU2KSAvIDAuMDg7XG4gICAgICAgICAgY29uc3Qgb3ZhbCA9IDEgLSBzbW9vdGhzdGVwKDAuNSwgMS4wLCBNYXRoLnNxcnQob3ggKiBveCArIG95ICogb3kpKTtcblxuICAgICAgICAgIC8vIFN1YnRsZSBzcGFjZWNyYWZ0IENDRCBncmFpblxuICAgICAgICAgIGNvbnN0IGdyYWluID0gKGhhc2gyKHB4LCBweSwgMTAxKSAtIDAuNSkgKiAwLjAyNTtcblxuICAgICAgICAgIGNvbnN0IGJhc2VCcmlnaHQgPSAwLjcyICsgZXFab25lICogMC4yMiArIHN0eiAqIDAuMTQgKyBudHogKiAwLjEyIC0gc2ViICogMC4yNiAtIG5lYiAqIDAuMjQgLSBwb2xhciAqIDAuMjIgKyByaXBwbGVzICsgZmluZVR1cmIgKiAwLjQ1ICsgb3ZhbCAqIDAuMjI7XG5cbiAgICAgICAgICAvLyBQaHlzaWNhbCBmaWx0ZXIgcmVmbGVjdGFuY2U6XG4gICAgICAgICAgLy8gUmVkICg2NTBubSk6IEdSUyBpcyBicmlnaHQgdGVycmFjb3R0YTsgYmVsdHMgbW9kZXJhdGVseSB3YXJtXG4gICAgICAgICAgY29uc3QgclZhbCA9IChiYXNlQnJpZ2h0ICsgc2ViICogMC4xMiArIG5lYiAqIDAuMTAgKyBncnNNYXNrICogKDAuMjggKyBncnNTd2lybCkgKyBncmFpbikgKiBzdW4gKiBsaW1iO1xuICAgICAgICAgIC8vIEdyZWVuICg1NTBubSk6IEdSUyBpcyBub3RpY2VhYmx5IGRhcmtlcjsgd2FybSBvY2hyZSB6b25lc1xuICAgICAgICAgIGNvbnN0IGdWYWwgPSAoYmFzZUJyaWdodCAqIDAuOTAgLSBzZWIgKiAwLjA0IC0gZ3JzTWFzayAqICgwLjE0IC0gZ3JzU3dpcmwgKiAwLjcpICsgZ3JhaW4pICogc3VuICogbGltYjtcbiAgICAgICAgICAvLyBCbHVlICg0NTBubSk6IEdSUyBhYnNvcmJzIGJsdWUgZGVlcGx5ICh2ZXJ5IGRhcmshKTsgYmVsdHMgZGFyazsgcG9sYXIgaGF6ZSBzbGlnaHRseSBibHVpc2hcbiAgICAgICAgICBjb25zdCBiVmFsID0gKGJhc2VCcmlnaHQgKiAwLjc2IC0gc2ViICogMC4xMiAtIG5lYiAqIDAuMTAgLSBncnNNYXNrICogMC40MiArIHBvbGFyICogMC4wOCArIGdyYWluKSAqIHN1biAqIGxpbWI7XG5cbiAgICAgICAgICByQnVmW2lkeF0gPSBjbGFtcDAxKHJWYWwgKiAxLjE4KTtcbiAgICAgICAgICBnQnVmW2lkeF0gPSBjbGFtcDAxKGdWYWwgKiAxLjE0KTtcbiAgICAgICAgICBiQnVmW2lkeF0gPSBjbGFtcDAxKGJWYWwgKiAxLjEyKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgYmFrZWQuY2hhbm5lbHMucmVkID0gckJ1ZjtcbiAgICAgIGJha2VkLmNoYW5uZWxzLmdyZWVuID0gZ0J1ZjtcbiAgICAgIGJha2VkLmNoYW5uZWxzLmJsdWUgPSBiQnVmO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICd1cmFudXMnKSB7XG4gICAgICBjb25zdCByQnVmID0gbmV3IEZsb2F0MzJBcnJheSh0b3RhbCk7XG4gICAgICBjb25zdCBjaDRCdWYgPSBuZXcgRmxvYXQzMkFycmF5KHRvdGFsKTtcbiAgICAgIGNvbnN0IGlyQnVmID0gbmV3IEZsb2F0MzJBcnJheSh0b3RhbCk7XG5cbiAgICAgIGZvciAobGV0IHB5ID0gMDsgcHkgPCBURVhfU0laRTsgcHkrKykge1xuICAgICAgICBmb3IgKGxldCBweCA9IDA7IHB4IDwgVEVYX1NJWkU7IHB4KyspIHtcbiAgICAgICAgICBjb25zdCBpZHggPSBweSAqIFRFWF9TSVpFICsgcHg7XG4gICAgICAgICAgY29uc3QgZHggPSAocHggLSBIQUxGKSAvIFBMQU5FVF9SO1xuICAgICAgICAgIGNvbnN0IGR5ID0gKHB5IC0gSEFMRikgLyBQTEFORVRfUjtcbiAgICAgICAgICBjb25zdCByMiA9IGR4ICogZHggKyBkeSAqIGR5O1xuXG4gICAgICAgICAgLy8gRGVsaWNhdGUgdGlsdGVkIHZlcnRpY2FsIHJpbmcgYXJvdW5kIFVyYW51cyAoOTggZGVnIGF4aWFsIHRpbHQpXG4gICAgICAgICAgY29uc3QgcmluZ1ggPSBkeCAqIDAuOTYgLSBkeSAqIDAuMjg7XG4gICAgICAgICAgY29uc3QgcmluZ1kgPSBkeCAqIDAuMjggKyBkeSAqIDAuOTY7XG4gICAgICAgICAgY29uc3QgcmluZ0Rpc3QgPSBNYXRoLnNxcnQoKHJpbmdYIC8gMC4zOCkgKiogMiArIChyaW5nWSAvIDEuMjQpICoqIDIpO1xuICAgICAgICAgIGNvbnN0IHJpbmdCYW5kID0gTWF0aC5leHAoLU1hdGgucG93KChyaW5nRGlzdCAtIDEuMCkgLyAwLjA0NSwgMikpICogMC43NVxuICAgICAgICAgICAgICAgICAgICAgICAgICsgTWF0aC5leHAoLU1hdGgucG93KChyaW5nRGlzdCAtIDAuOTEpIC8gMC4wMjUsIDIpKSAqIDAuMzU7XG4gICAgICAgICAgY29uc3QgaW5Gcm9udE9mUGxhbmV0ID0gcmluZ1ggPiAwO1xuXG4gICAgICAgICAgaWYgKHIyID4gMS4wMikge1xuICAgICAgICAgICAgaWYgKHJpbmdCYW5kID4gMC4wMykge1xuICAgICAgICAgICAgICBhbHBoYVtpZHhdID0gY2xhbXAwMShyaW5nQmFuZCAqIDAuODUpO1xuICAgICAgICAgICAgICByQnVmW2lkeF0gPSBjbGFtcDAxKHJpbmdCYW5kICogMC4yMik7XG4gICAgICAgICAgICAgIGNoNEJ1ZltpZHhdID0gY2xhbXAwMShyaW5nQmFuZCAqIDAuNDIpO1xuICAgICAgICAgICAgICBpckJ1ZltpZHhdID0gY2xhbXAwMShyaW5nQmFuZCAqIDAuOTIpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgY29uc3QgZWRnZSA9IDEgLSBzbW9vdGhzdGVwKDAuOTYsIDEuMDEsIE1hdGguc3FydChyMikpO1xuICAgICAgICAgIGFscGhhW2lkeF0gPSBNYXRoLm1heChlZGdlLCByaW5nQmFuZCAqIDAuOCk7XG4gICAgICAgICAgY29uc3QgeiA9IE1hdGguc3FydChNYXRoLm1heCgwLCAxIC0gTWF0aC5taW4oMSwgcjIpKSk7XG4gICAgICAgICAgY29uc3Qgc3VuID0gY2xhbXAwMSgwLjM4ICsgMC43MiAqIChkeCAqIC0wLjMyICsgZHkgKiAtMC4xOCArIHogKiAwLjkzKSk7XG4gICAgICAgICAgY29uc3QgbGltYiA9IE1hdGgucG93KHosIDAuMzQpO1xuXG4gICAgICAgICAgLy8gU2lkZXdheXMgdGlsdGVkIGxhdGl0dWRlIChuZWFybHkgbGVmdC10by1yaWdodCBiYW5kcyEpXG4gICAgICAgICAgY29uc3QgbGF0ID0gTWF0aC5hc2luKE1hdGgubWF4KC0xLCBNYXRoLm1pbigxLCBkeCAqIDAuOTIgKyBkeSAqIDAuMzQpKSk7XG4gICAgICAgICAgY29uc3QgbG9uID0gTWF0aC5hdGFuMihkeSAqIDAuOTIgLSBkeCAqIDAuMzQsIE1hdGgubWF4KDAuMDgsIHopKTtcbiAgICAgICAgICBjb25zdCB0dXJiID0gKGZibShsb24gKiAzLjAgKyA5LCBsYXQgKiA1LjAgKyAzLCAyMTEsIDQpIC0gMC41KSAqIDAuMTY7XG5cbiAgICAgICAgICAvLyBCcmlnaHQgTm9ydGggUG9sYXIgTWV0aGFuZSBIb29kIG9uIHRoZSByaWdodC1pc2ggcG9sZVxuICAgICAgICAgIGNvbnN0IHBvbGFySG9vZCA9IHNtb290aHN0ZXAoMC4zMiwgMC45MiwgbGF0ICsgdHVyYiAqIDAuNSk7XG4gICAgICAgICAgLy8gSGlkZGVuIHN0b3JtIGJhbmRzICYgZGlzY3JldGUgc3Rvcm0ga25vdHNcbiAgICAgICAgICBjb25zdCBoaWRkZW5CYW5kcyA9IE1hdGguc2luKChsYXQgKyB0dXJiICogMC4zNSkgKiAxOCkgKiAwLjUgKyAwLjU7XG4gICAgICAgICAgY29uc3QgczEgPSAxIC0gc21vb3Roc3RlcCgwLjM1LCAxLjAsIE1hdGguaHlwb3QoKGxhdCArIDAuMjIpIC8gMC4xNCwgKGxvbiAtIDAuMjQpIC8gMC4yMCkpO1xuICAgICAgICAgIGNvbnN0IHMyID0gMSAtIHNtb290aHN0ZXAoMC4zNSwgMS4wLCBNYXRoLmh5cG90KChsYXQgLSAwLjEyKSAvIDAuMTEsIChsb24gKyAwLjM1KSAvIDAuMTYpKTtcbiAgICAgICAgICBjb25zdCBncmFpbiA9IChoYXNoMihweCwgcHksIDIwMikgLSAwLjUpICogMC4wMjU7XG5cbiAgICAgICAgICAvLyBSZWQgKDY1MG5tKTogc21vb3RoIHBhbGUgY3lhbiBtYXJibGUgaW4gdHJ1ZSBjb2xvclxuICAgICAgICAgIGNvbnN0IHJWYWwgPSAoMC42OCArIHBvbGFySG9vZCAqIDAuMTIgKyBoaWRkZW5CYW5kcyAqIDAuMDUgKyBncmFpbikgKiBzdW4gKiBsaW1iO1xuICAgICAgICAgIC8vIE1ldGhhbmUgODkwbm06IGRlZXAgYXRtb3NwaGVyZSBhYnNvcmJzIDg5MG5tIGhlYXZpbHk7IHBvbGFyIGhvb2QgJiBoaWdoIHN0b3JtcyBzaGluZSFcbiAgICAgICAgICBjb25zdCBjaDRWYWwgPSAoMC4xNiArIHBvbGFySG9vZCAqIDAuNzIgKyBzMSAqIDAuNTggKyBzMiAqIDAuNDQgKyBoaWRkZW5CYW5kcyAqIDAuMTQgKyBncmFpbikgKiBzdW4gKiBsaW1iO1xuICAgICAgICAgIC8vIEluZnJhcmVkIDE2MDBubTogcmV2ZWFscyBkZWVwIGNsb3VkIGJlbHRzLCBicmlnaHQgZXF1YXRvcmlhbCBiYW5kcywgYW5kIHJpbmcgYXJjXG4gICAgICAgICAgY29uc3QgaXJWYWwgPSAoMC4yNCArIGhpZGRlbkJhbmRzICogMC40MiArIHBvbGFySG9vZCAqIDAuMjYgKyBzMSAqIDAuMzggKyBzMiAqIDAuNTIgKyBncmFpbikgKiBzdW4gKiBsaW1iO1xuXG4gICAgICAgICAgY29uc3QgZnJvbnRSaW5nQm9vc3QgPSBpbkZyb250T2ZQbGFuZXQgPyByaW5nQmFuZCA6IDA7XG4gICAgICAgICAgckJ1ZltpZHhdID0gY2xhbXAwMShyVmFsICogMS4xMiArIGZyb250UmluZ0Jvb3N0ICogMC4xNSk7XG4gICAgICAgICAgY2g0QnVmW2lkeF0gPSBjbGFtcDAxKGNoNFZhbCAqIDEuMTggKyBmcm9udFJpbmdCb29zdCAqIDAuMjgpO1xuICAgICAgICAgIGlyQnVmW2lkeF0gPSBjbGFtcDAxKGlyVmFsICogMS4xOCArIGZyb250UmluZ0Jvb3N0ICogMC43NSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJha2VkLmNoYW5uZWxzLnJlZCA9IHJCdWY7XG4gICAgICBiYWtlZC5jaGFubmVscy5tZXRoYW5lID0gY2g0QnVmO1xuICAgICAgYmFrZWQuY2hhbm5lbHMuaXIgPSBpckJ1ZjtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTmVwdHVuZVxuICAgICAgY29uc3QgdXZCdWYgPSBuZXcgRmxvYXQzMkFycmF5KHRvdGFsKTtcbiAgICAgIGNvbnN0IHJCdWYgPSBuZXcgRmxvYXQzMkFycmF5KHRvdGFsKTtcbiAgICAgIGNvbnN0IGNoNEJ1ZiA9IG5ldyBGbG9hdDMyQXJyYXkodG90YWwpO1xuICAgICAgY29uc3QgaXJCdWYgPSBuZXcgRmxvYXQzMkFycmF5KHRvdGFsKTtcblxuICAgICAgZm9yIChsZXQgcHkgPSAwOyBweSA8IFRFWF9TSVpFOyBweSsrKSB7XG4gICAgICAgIGZvciAobGV0IHB4ID0gMDsgcHggPCBURVhfU0laRTsgcHgrKykge1xuICAgICAgICAgIGNvbnN0IGlkeCA9IHB5ICogVEVYX1NJWkUgKyBweDtcbiAgICAgICAgICBjb25zdCBkeCA9IChweCAtIEhBTEYpIC8gUExBTkVUX1I7XG4gICAgICAgICAgY29uc3QgZHkgPSAocHkgLSBIQUxGKSAvIChQTEFORVRfUiAqIDAuOTgpO1xuICAgICAgICAgIGNvbnN0IHIyID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgICAgICAgaWYgKHIyID4gMS4wMikgY29udGludWU7XG5cbiAgICAgICAgICBjb25zdCBlZGdlID0gMSAtIHNtb290aHN0ZXAoMC45NiwgMS4wMSwgTWF0aC5zcXJ0KHIyKSk7XG4gICAgICAgICAgYWxwaGFbaWR4XSA9IGVkZ2U7XG4gICAgICAgICAgY29uc3QgeiA9IE1hdGguc3FydChNYXRoLm1heCgwLCAxIC0gTWF0aC5taW4oMSwgcjIpKSk7XG4gICAgICAgICAgY29uc3QgbG9uID0gTWF0aC5hdGFuMihkeCwgTWF0aC5tYXgoMC4wOCwgeikpO1xuICAgICAgICAgIGNvbnN0IGxhdCA9IE1hdGguYXNpbihNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgZHkpKSk7XG4gICAgICAgICAgY29uc3Qgc3VuID0gY2xhbXAwMSgwLjMwICsgMC43OCAqIChkeCAqIC0wLjM0ICsgZHkgKiAtMC4yMCArIHogKiAwLjkyKSk7XG4gICAgICAgICAgY29uc3QgbGltYiA9IE1hdGgucG93KHosIDAuMzYpO1xuXG4gICAgICAgICAgY29uc3Qgd2FycCA9IChmYm0obG9uICogMi42ICsgMiwgbGF0ICogNS4yICsgNywgMzA3LCA0KSAtIDAuNSkgKiAwLjIyO1xuICAgICAgICAgIGNvbnN0IGpldHMgPSBNYXRoLnNpbigobGF0ICsgd2FycCAqIDAuNDUpICogMjApICogMC41ICsgMC41O1xuXG4gICAgICAgICAgLy8gR3JlYXQgRGFyayBTcG90IHZvcnRleFxuICAgICAgICAgIGNvbnN0IHZ4ID0gKGxvbiArIDAuMjQpIC8gMC4yODtcbiAgICAgICAgICBjb25zdCB2eSA9IChsYXQgLSAwLjE4KSAvIDAuMTU7XG4gICAgICAgICAgY29uc3QgdnIgPSBNYXRoLnNxcnQodnggKiB2eCArIHZ5ICogdnkpO1xuICAgICAgICAgIGNvbnN0IGRhcmtTcG90ID0gMSAtIHNtb290aHN0ZXAoMC41NSwgMS4wMiwgdnIpO1xuICAgICAgICAgIGNvbnN0IHZvcnRleFJpbSA9IE1hdGguZXhwKC1NYXRoLnBvdygodnIgLSAwLjk1KSAvIDAuMjIsIDIpKTtcblxuICAgICAgICAgIC8vIEJyaWdodCBoaWdoLWFsdGl0dWRlIG1ldGhhbmUtaWNlIGNvbXBhbmlvbiBjbG91ZHMgKFwiU2Nvb3RlclwiICYgY2lycnVzIHN0cmVha3MpXG4gICAgICAgICAgY29uc3Qgc3RyZWFrMSA9IDEgLSBzbW9vdGhzdGVwKDAuMywgMS4wLCBNYXRoLmh5cG90KChsb24gKyAwLjIwKSAvIDAuMzQsIChsYXQgLSAwLjM0KSAvIDAuMDU1KSk7XG4gICAgICAgICAgY29uc3Qgc3RyZWFrMiA9IDEgLSBzbW9vdGhzdGVwKDAuMywgMS4wLCBNYXRoLmh5cG90KChsb24gLSAwLjM0KSAvIDAuMjgsIChsYXQgKyAwLjI2KSAvIDAuMDUpKTtcbiAgICAgICAgICBjb25zdCBzdHJlYWszID0gMSAtIHNtb290aHN0ZXAoMC4zLCAxLjAsIE1hdGguaHlwb3QoKGxvbiAtIDAuMTIpIC8gMC4yMiwgKGxhdCAtIDAuNTQpIC8gMC4wNjUpKTtcbiAgICAgICAgICBjb25zdCBpY2VDbG91ZHMgPSBjbGFtcDAxKHN0cmVhazEgKiAxLjAgKyBzdHJlYWsyICogMC44NSArIHN0cmVhazMgKiAwLjc1ICsgdm9ydGV4UmltICogMC4zNSk7XG5cbiAgICAgICAgICAvLyBTb3V0aCBwb2xhciB3YXJtIHRoZXJtYWwgY29sbGFyXG4gICAgICAgICAgY29uc3Qgc291dGhQb2xlID0gc21vb3Roc3RlcCgwLjU1LCAxLjA1LCBsYXQpO1xuICAgICAgICAgIGNvbnN0IG5vcnRoQ29sbGFyID0gc21vb3Roc3RlcCgwLjU1LCAxLjA1LCAtbGF0KTtcbiAgICAgICAgICBjb25zdCBncmFpbiA9IChoYXNoMihweCwgcHksIDMwMykgLSAwLjUpICogMC4wMjU7XG5cbiAgICAgICAgICAvLyBVViAzNDBubTogYnJpZ2h0IHVwcGVyIGhhemUgY29sbGFyICsgdm9ydGV4IHJpbVxuICAgICAgICAgIGNvbnN0IHV2VmFsID0gKDAuMzYgKyBub3J0aENvbGxhciAqIDAuMzggKyBzb3V0aFBvbGUgKiAwLjI0ICsgdm9ydGV4UmltICogMC40MiArIGpldHMgKiAwLjE4IC0gZGFya1Nwb3QgKiAwLjI0ICsgZ3JhaW4pICogc3VuICogbGltYjtcbiAgICAgICAgICAvLyBSZWQgNjUwbm06IHJpY2ggYXRtb3NwaGVyZSArIHN0cm9uZyBkYXJrIHNwb3QgaG9sZVxuICAgICAgICAgIGNvbnN0IHJWYWwgPSAoMC42MiArIGpldHMgKiAwLjE4IC0gZGFya1Nwb3QgKiAwLjQ4ICsgaWNlQ2xvdWRzICogMC4yMiArIGdyYWluKSAqIHN1biAqIGxpbWI7XG4gICAgICAgICAgLy8gTWV0aGFuZSA4OTBubTogZGVlcCBza3kgZGFyazsgaGlnaC1hbHRpdHVkZSBtZXRoYW5lLWljZSBzdHJlYWtzIGJsYXplIGJyaWdodGx5IVxuICAgICAgICAgIGNvbnN0IGNoNFZhbCA9ICgwLjEyICsgaWNlQ2xvdWRzICogMC44NiArIGpldHMgKiAwLjEyIC0gZGFya1Nwb3QgKiAwLjEwICsgZ3JhaW4pICogc3VuICogbGltYjtcbiAgICAgICAgICAvLyBJbmZyYXJlZCAxNjAwbm06IHdhcm0gZGVlcCBzb3V0aCBwb2xhciBjb2xsYXIgJiBzdXBlcnNvbmljIGpldCBzaGVhciBiYW5kc1xuICAgICAgICAgIGNvbnN0IGlyVmFsID0gKDAuMTggKyBzb3V0aFBvbGUgKiAwLjU4ICsgamV0cyAqIDAuMzQgKyB2b3J0ZXhSaW0gKiAwLjI4ICsgZ3JhaW4pICogc3VuICogbGltYjtcblxuICAgICAgICAgIHV2QnVmW2lkeF0gPSBjbGFtcDAxKHV2VmFsICogMS4xNSk7XG4gICAgICAgICAgckJ1ZltpZHhdID0gY2xhbXAwMShyVmFsICogMS4xNSk7XG4gICAgICAgICAgY2g0QnVmW2lkeF0gPSBjbGFtcDAxKGNoNFZhbCAqIDEuMjIpO1xuICAgICAgICAgIGlyQnVmW2lkeF0gPSBjbGFtcDAxKGlyVmFsICogMS4xNik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGJha2VkLmNoYW5uZWxzLnV2ID0gdXZCdWY7XG4gICAgICBiYWtlZC5jaGFubmVscy5yZWQgPSByQnVmO1xuICAgICAgYmFrZWQuY2hhbm5lbHMubWV0aGFuZSA9IGNoNEJ1ZjtcbiAgICAgIGJha2VkLmNoYW5uZWxzLmlyID0gaXJCdWY7XG4gICAgfVxuXG4gICAgdGhpcy5jYWNoZS5zZXQoaWQsIGJha2VkKTtcbiAgICByZXR1cm4gYmFrZWQ7XG4gIH1cblxuICAvKiogUmVuZGVyIGEgc2luZ2xlIGZpbHRlcidzIHJhdyBncmF5c2NhbGUgcHJvYmUgdGh1bWJuYWlsIG9udG8gYSBzbWFsbCBjYW52YXMgKi9cbiAgcmVuZGVyQ2hhbm5lbFRodW1ibmFpbChjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBwbGFuZXRJZDogUGxhbmV0SWQsIGZpbHRlcklkOiBGaWx0ZXJJZCk6IHZvaWQge1xuICAgIGNvbnN0IGJha2VkID0gdGhpcy5nZXRCYWtlZFBsYW5ldChwbGFuZXRJZCk7XG4gICAgY29uc3QgYnVmID0gYmFrZWQuY2hhbm5lbHNbZmlsdGVySWRdO1xuICAgIGlmICghYnVmKSByZXR1cm47XG5cbiAgICBjb25zdCB3ID0gY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSBjYW52YXMuaGVpZ2h0O1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBjb25zdCBpbWcgPSBjdHguY3JlYXRlSW1hZ2VEYXRhKHcsIGgpO1xuICAgIGNvbnN0IGRhdGEgPSBpbWcuZGF0YTtcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IGg7IHkrKykge1xuICAgICAgY29uc3Qgc3kgPSBNYXRoLmZsb29yKCh5IC8gaCkgKiBURVhfU0laRSk7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHc7IHgrKykge1xuICAgICAgICBjb25zdCBzeCA9IE1hdGguZmxvb3IoKHggLyB3KSAqIFRFWF9TSVpFKTtcbiAgICAgICAgY29uc3Qgc0lkeCA9IHN5ICogVEVYX1NJWkUgKyBzeDtcbiAgICAgICAgY29uc3QgYSA9IGJha2VkLmFscGhhW3NJZHhdO1xuICAgICAgICBjb25zdCB2ID0gTWF0aC5yb3VuZChjbGFtcDAxKGJ1ZltzSWR4XSAqIDEuMDgpICogMjU1KTtcbiAgICAgICAgY29uc3QgZElkeCA9ICh5ICogdyArIHgpICogNDtcbiAgICAgICAgaWYgKGEgPiAwLjAyKSB7XG4gICAgICAgICAgZGF0YVtkSWR4XSA9IHY7XG4gICAgICAgICAgZGF0YVtkSWR4ICsgMV0gPSB2O1xuICAgICAgICAgIGRhdGFbZElkeCArIDJdID0gdjtcbiAgICAgICAgICBkYXRhW2RJZHggKyAzXSA9IE1hdGgucm91bmQoYSAqIDI1NSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZGF0YVtkSWR4XSA9IDEwO1xuICAgICAgICAgIGRhdGFbZElkeCArIDFdID0gMTU7XG4gICAgICAgICAgZGF0YVtkSWR4ICsgMl0gPSAyODtcbiAgICAgICAgICBkYXRhW2RJZHggKyAzXSA9IDI1NTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBjdHgucHV0SW1hZ2VEYXRhKGltZywgMCwgMCk7XG4gIH1cblxuICAvKiogQ29tcG9zaXRlIGFsbCBhY3RpdmUgY2hhbm5lbHMgYW5kIGRyYXcgdGhlIGZ1bGwgUGxhbmV0YXJ5IFZpZXdwb3J0ICovXG4gIHJlbmRlclZpZXdwb3J0KFxuICAgIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyxcbiAgICBjaGFubmVsczogQ2hhbm5lbFN0YXRlW10sXG4gICAgbW9kZTogQ29sb3JNb2RlLFxuICAgIGJsaW5raW5nOiBib29sZWFuLFxuICAgIHNlbGVjdGVkQ2hhbm5lbElkOiBGaWx0ZXJJZCxcbiAgICBvdmVyYWxsQWNjdXJhY3k6IG51bWJlcixcbiAgICBzaG93UmV0aWNsZTogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBjdyA9IGNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBjaCA9IGNhbnZhcy5oZWlnaHQ7XG5cbiAgICAvLyAxLiBEZWVwLXNwYWNlIG9ic2VydmF0b3J5IGJhY2tkcm9wXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcwYjE4JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgY3csIGNoKTtcblxuICAgIGlmICh0aGlzLmJnUmVhZHkpIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWFnZS53aWR0aCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICBjb25zdCBjYW5Bc3BlY3QgPSBjdyAvIGNoO1xuICAgICAgbGV0IGR3ID0gY3c7XG4gICAgICBsZXQgZGggPSBjaDtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKGNhbkFzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkaCA9IGN3IC8gaW1nQXNwZWN0O1xuICAgICAgICBkeSA9IChjaCAtIGRoKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGR3ID0gY2ggKiBpbWdBc3BlY3Q7XG4gICAgICAgIGR4ID0gKGN3IC0gZHcpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC42NTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSB0d2lua2xpbmcgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuMzUgKyAwLjY1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMudGltZSAqIHMuc3BlZWQgKyBzLnBoYXNlKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjE1LCAyMzgsIDI1NSwgJHsodHdpbmtsZSAqIDAuNzIpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIGN3LCBzLnkgKiBjaCwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBzdHVkaW8gdmlnbmV0dGVcbiAgICBjb25zdCB2aWcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3cgKiAwLjUsIGNoICogMC41LCBNYXRoLm1pbihjdywgY2gpICogMC4yNSwgY3cgKiAwLjUsIGNoICogMC41LCBNYXRoLm1heChjdywgY2gpICogMC43KTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzLDYsMTQsMC42MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBjdywgY2gpO1xuXG4gICAgLy8gMi4gQ29tcG9zaXRlIHBsYW5ldCBwaXhlbHMgaW50byBvZmZzY3JlZW4gYnVmZmVyXG4gICAgY29uc3QgYmFrZWQgPSB0aGlzLmdldEJha2VkUGxhbmV0KG1pc3Npb24uaWQpO1xuICAgIGNvbnN0IG91dCA9IHRoaXMuaW1hZ2VEYXRhLmRhdGE7XG4gICAgb3V0LmZpbGwoMCk7XG5cbiAgICAvLyBEZXRlcm1pbmUgZWZmZWN0aXZlIGNoYW5uZWwgcGFyYW1ldGVycyAod2hlbiBibGlua2luZywgc2hvdyByYXcgdW5jYWxpYnJhdGVkIHByb2JlIHN0YXRlKVxuICAgIGNvbnN0IGFjdGl2ZUVudHJpZXMgPSBtaXNzaW9uLmNoYW5uZWxzLm1hcCgoY2ZnKSA9PiB7XG4gICAgICBjb25zdCBzdCA9IGNoYW5uZWxzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNmZy5pZCk7XG4gICAgICBjb25zdCBlbmFibGVkID0gYmxpbmtpbmcgPyB0cnVlIDogKHN0ID8gc3QuZW5hYmxlZCA6IHRydWUpO1xuICAgICAgY29uc3Qgb3ggPSBibGlua2luZyA/IGNmZy5pbml0aWFsT2Zmc2V0WCA6IChzdCA/IHN0Lm9mZnNldFggOiAwKTtcbiAgICAgIGNvbnN0IG95ID0gYmxpbmtpbmcgPyBjZmcuaW5pdGlhbE9mZnNldFkgOiAoc3QgPyBzdC5vZmZzZXRZIDogMCk7XG4gICAgICBjb25zdCBleHAgPSBibGlua2luZyA/IGNmZy5pbml0aWFsRXhwb3N1cmUgOiAoc3QgPyBzdC5leHBvc3VyZSA6IDEpO1xuICAgICAgY29uc3QgdGludCA9IGJsaW5raW5nXG4gICAgICAgID8gKFswLjQ1LCAwLjQ1LCAwLjQ1XSBhcyBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0pIC8vIFJhdyBncmF5c2NhbGUgYmxlbmQgZHVyaW5nIEJsaW5rIVxuICAgICAgICA6IG1vZGUgPT09ICd0cnVlJ1xuICAgICAgICAgID8gY2ZnLnRydWVDb2xvclRpbnRcbiAgICAgICAgICA6IGNmZy5mYWxzZUNvbG9yVGludDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGNmZyxcbiAgICAgICAgYnVmOiBiYWtlZC5jaGFubmVsc1tjZmcuaWRdLFxuICAgICAgICBlbmFibGVkLFxuICAgICAgICBveDogTWF0aC5yb3VuZChveCksXG4gICAgICAgIG95OiBNYXRoLnJvdW5kKG95KSxcbiAgICAgICAgZXhwLFxuICAgICAgICB0aW50LFxuICAgICAgfTtcbiAgICB9KTtcblxuICAgIGZvciAobGV0IHB5ID0gMDsgcHkgPCBURVhfU0laRTsgcHkrKykge1xuICAgICAgZm9yIChsZXQgcHggPSAwOyBweCA8IFRFWF9TSVpFOyBweCsrKSB7XG4gICAgICAgIGxldCByQWNjID0gMDtcbiAgICAgICAgbGV0IGdBY2MgPSAwO1xuICAgICAgICBsZXQgYkFjYyA9IDA7XG4gICAgICAgIGxldCBhQWNjID0gMDtcblxuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFjdGl2ZUVudHJpZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBlbnRyeSA9IGFjdGl2ZUVudHJpZXNbaV07XG4gICAgICAgICAgaWYgKCFlbnRyeS5lbmFibGVkIHx8ICFlbnRyeS5idWYpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHN4ID0gcHggLSBlbnRyeS5veDtcbiAgICAgICAgICBjb25zdCBzeSA9IHB5IC0gZW50cnkub3k7XG4gICAgICAgICAgaWYgKHN4IDwgMCB8fCBzeCA+PSBURVhfU0laRSB8fCBzeSA8IDAgfHwgc3kgPj0gVEVYX1NJWkUpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHNJZHggPSBzeSAqIFRFWF9TSVpFICsgc3g7XG4gICAgICAgICAgY29uc3QgYSA9IGJha2VkLmFscGhhW3NJZHhdO1xuICAgICAgICAgIGlmIChhIDw9IDAuMDA1KSBjb250aW51ZTtcblxuICAgICAgICAgIGNvbnN0IGx1bSA9IGNsYW1wMDEoZW50cnkuYnVmW3NJZHhdICogZW50cnkuZXhwKTtcbiAgICAgICAgICByQWNjICs9IGx1bSAqIGVudHJ5LnRpbnRbMF07XG4gICAgICAgICAgZ0FjYyArPSBsdW0gKiBlbnRyeS50aW50WzFdO1xuICAgICAgICAgIGJBY2MgKz0gbHVtICogZW50cnkudGludFsyXTtcbiAgICAgICAgICBpZiAoYSA+IGFBY2MpIGFBY2MgPSBhO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGFBY2MgPiAwLjAwNSkge1xuICAgICAgICAgIGNvbnN0IG9JZHggPSAocHkgKiBURVhfU0laRSArIHB4KSAqIDQ7XG4gICAgICAgICAgb3V0W29JZHhdID0gTWF0aC5yb3VuZChjbGFtcDAxKHJBY2MpICogMjU1KTtcbiAgICAgICAgICBvdXRbb0lkeCArIDFdID0gTWF0aC5yb3VuZChjbGFtcDAxKGdBY2MpICogMjU1KTtcbiAgICAgICAgICBvdXRbb0lkeCArIDJdID0gTWF0aC5yb3VuZChjbGFtcDAxKGJBY2MpICogMjU1KTtcbiAgICAgICAgICBvdXRbb0lkeCArIDNdID0gTWF0aC5yb3VuZChjbGFtcDAxKGFBY2MpICogMjU1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMub2ZmQ3R4LnB1dEltYWdlRGF0YSh0aGlzLmltYWdlRGF0YSwgMCwgMCk7XG5cbiAgICAvLyAzLiBEcmF3IGF0bW9zcGhlcmljIGdsb3cgKyBjb21wb3NpdGVkIHBsYW5ldCBjZW50ZXJlZCBpbiB2aWV3cG9ydFxuICAgIGNvbnN0IGN4ID0gY3cgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBjaCAqIDAuNTtcbiAgICBjb25zdCBkcmF3U2l6ZSA9IE1hdGgubWluKGN3LCBjaCkgKiAwLjgwO1xuICAgIGNvbnN0IHBsYW5ldFJhZGl1c1B4ID0gKFBMQU5FVF9SIC8gVEVYX1NJWkUpICogZHJhd1NpemU7XG5cbiAgICAvLyBBdG1vc3BoZXJpYyBsaW1iIGhhbG8gKGJyaWdodGVucyBhcyBjYWxpYnJhdGlvbiBpbXByb3ZlcylcbiAgICBjb25zdCBnbG93U3RyZW5ndGggPSBibGlua2luZyA/IDAuMTUgOiAwLjQ1ICsgMC41NSAqIChvdmVyYWxsQWNjdXJhY3kgLyAxMDApO1xuICAgIGNvbnN0IGdsb3dHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgcGxhbmV0UmFkaXVzUHggKiAwLjc4LCBjeCwgY3ksIHBsYW5ldFJhZGl1c1B4ICogMS4yNCk7XG4gICAgY29uc3QgZ2xvd0NvbCA9IG1vZGUgPT09ICd0cnVlJyA/IG1pc3Npb24udHJ1ZUdsb3dDb2xvciA6IG1pc3Npb24uZmFsc2VHbG93Q29sb3I7XG4gICAgZ2xvd0dyYWQuYWRkQ29sb3JTdG9wKDAsIGdsb3dDb2wpO1xuICAgIGdsb3dHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gZ2xvd1N0cmVuZ3RoO1xuICAgIGN0eC5maWxsU3R5bGUgPSBnbG93R3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHBsYW5ldFJhZGl1c1B4ICogMS4yNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGN0eC5pbWFnZVNtb290aGluZ0VuYWJsZWQgPSB0cnVlO1xuICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5vZmZzY3JlZW4sIGN4IC0gZHJhd1NpemUgKiAwLjUsIGN5IC0gZHJhd1NpemUgKiAwLjUsIGRyYXdTaXplLCBkcmF3U2l6ZSk7XG5cbiAgICAvLyA0LiBTY2llbnRpZmljIEZpZHVjaWFsIFJldGljbGUgJiBBY3RpdmUgQ2hhbm5lbCBEcmlmdCBWZWN0b3JcbiAgICBpZiAoc2hvd1JldGljbGUpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjb25zdCB0YXJnZXRSID0gcGxhbmV0UmFkaXVzUHggKyAzO1xuXG4gICAgICAvLyBEYXNoZWQgdGFyZ2V0IGxpbWIgcmVmZXJlbmNlIHJpbmdcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IG92ZXJhbGxBY2N1cmFjeSA+PSA5MCA/ICdyZ2JhKDc4LCAyNDIsIDE2MSwgMC41NSknIDogJ3JnYmEoMTE2LCAyMTIsIDI1NSwgMC4zNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHRhcmdldFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIFN1YnRsZSBjb3JuZXIgdGljayBtYXJrcyBhcm91bmQgdGhlIGxpbWJcbiAgICAgIGNvbnN0IHRpY2tzID0gNDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGlja3M7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAoaSAqIE1hdGguUEkpIC8gMjtcbiAgICAgICAgY29uc3QgeDEgPSBjeCArIE1hdGguY29zKGFuZykgKiAodGFyZ2V0UiArIDYpO1xuICAgICAgICBjb25zdCB5MSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqICh0YXJnZXRSICsgNik7XG4gICAgICAgIGNvbnN0IHgyID0gY3ggKyBNYXRoLmNvcyhhbmcpICogKHRhcmdldFIgKyAxNCk7XG4gICAgICAgIGNvbnN0IHkyID0gY3kgKyBNYXRoLnNpbihhbmcpICogKHRhcmdldFIgKyAxNCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4MSwgeTEpO1xuICAgICAgICBjdHgubGluZVRvKHgyLCB5Mik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBhY3RpdmUgY2hhbm5lbCdzIGN1cnJlbnQgb2Zmc2V0IG1hcmtlciBpZiBub3QgbG9ja2VkICYgbm90IGJsaW5raW5nXG4gICAgICBpZiAoIWJsaW5raW5nKSB7XG4gICAgICAgIGNvbnN0IHNlbFN0YXRlID0gY2hhbm5lbHMuZmluZCgoYykgPT4gYy5pZCA9PT0gc2VsZWN0ZWRDaGFubmVsSWQpO1xuICAgICAgICBjb25zdCBzZWxDZmcgPSBtaXNzaW9uLmNoYW5uZWxzLmZpbmQoKGMpID0+IGMuaWQgPT09IHNlbGVjdGVkQ2hhbm5lbElkKTtcbiAgICAgICAgaWYgKHNlbFN0YXRlICYmIHNlbENmZyAmJiBzZWxTdGF0ZS5lbmFibGVkKSB7XG4gICAgICAgICAgY29uc3QgcHhTY2FsZSA9IGRyYXdTaXplIC8gVEVYX1NJWkU7XG4gICAgICAgICAgY29uc3Qgb2ZmWCA9IHNlbFN0YXRlLm9mZnNldFggKiBweFNjYWxlO1xuICAgICAgICAgIGNvbnN0IG9mZlkgPSBzZWxTdGF0ZS5vZmZzZXRZICogcHhTY2FsZTtcbiAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChzZWxTdGF0ZS5vZmZzZXRYLCBzZWxTdGF0ZS5vZmZzZXRZKTtcbiAgICAgICAgICBpZiAoZGlzdCA+IDEuOCkge1xuICAgICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc2VsQ2ZnLnN3YXRjaENvbG9yO1xuICAgICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHNlbENmZy5zd2F0Y2hDb2xvcjtcbiAgICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgY3R4Lm1vdmVUbyhjeCArIG9mZlgsIGN5ICsgb2ZmWSk7XG4gICAgICAgICAgICBjdHgubGluZVRvKGN4LCBjeSk7XG4gICAgICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIGN0eC5hcmMoY3ggKyBvZmZYLCBjeSArIG9mZlksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAgICAgLy8gVGFyZ2V0IGNlbnRlciBjcm9zc2hhaXJcbiAgICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuNzUpJztcbiAgICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgICBjdHgubW92ZVRvKGN4IC0gNiwgY3kpO1xuICAgICAgICAgICAgY3R4LmxpbmVUbyhjeCArIDYsIGN5KTtcbiAgICAgICAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gNik7XG4gICAgICAgICAgICBjdHgubGluZVRvKGN4LCBjeSArIDYpO1xuICAgICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBMb2NrLWluIGNlbGVicmF0aW9uIHB1bHNlIHJpbmdcbiAgICAgIGlmICh0aGlzLmxvY2tQdWxzZSA+IDApIHtcbiAgICAgICAgY29uc3QgZXhwYW5kID0gKDEgLSB0aGlzLmxvY2tQdWxzZSkgKiAyODtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5sb2NrUHVsc2VDb2xvcjtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gdGhpcy5sb2NrUHVsc2UgKiAwLjg1O1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgdGFyZ2V0UiArIGV4cGFuZCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0Q2FyZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcCB7XG4gIGlkOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbiAgaGlnaGxpZ2h0U2VsZWN0b3I6IHN0cmluZztcbiAgYWN0aW9uSGludDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgTUlTU0lPTjFfVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6ICd3ZWxjb21lJyxcbiAgICB0aXRsZTogJ1N0ZXAgMS80OiBSYXcgU3BhY2VjcmFmdCBGaWx0ZXJzJyxcbiAgICBib2R5OiAnU3BhY2UgcHJvYmVzIHRha2Ugc2hhcnAgZ3JheXNjYWxlIHBob3RvcyB0aHJvdWdoIFJlZCwgR3JlZW4sIGFuZCBCbHVlIGdsYXNzIGZpbHRlcnMuIExvb2sgYXQgdGhlIHBsYW5ldFx1MjAxNHRoZSAzIGZyYW1lcyBkcmlmdGVkIHdoaWxlIHRoZSBwcm9iZSBmbGV3IHBhc3QgSnVwaXRlciEnLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnI3ZpZXdwb3J0LXBhbmVsJyxcbiAgICBhY3Rpb25IaW50OiAnQ2xpY2sgTmV4dCB0byBzdGFydCBhbGlnbmluZyB0aGUgUmVkIGZpbHRlci4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FsaWduJyxcbiAgICB0aXRsZTogJ1N0ZXAgMi80OiBGaXggU3BhY2VjcmFmdCBEcmlmdCcsXG4gICAgYm9keTogJ1VzZSB0aGUgWCAvIFkgRHJpZnQgc2xpZGVyc1x1MjAxNG9yIGRyYWcgZGlyZWN0bHkgb24gSnVwaXRlclx1MjAxNHVudGlsIHRoZSBSZWQgZnJhbWUgbGluZXMgdXAgY2xlYW5seSB3aXRoIHRoZSBwbGFuZXQgZWRnZS4nLFxuICAgIGhpZ2hsaWdodFNlbGVjdG9yOiAnLmNoYW5uZWwtY2FyZC5zZWxlY3RlZCAuYWxpZ24tZ3JvdXAnLFxuICAgIGFjdGlvbkhpbnQ6ICdUcnkgbW92aW5nIHRoZSBYICYgWSBzbGlkZXJzIHRvd2FyZCAwIHB4LidcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhwb3N1cmUnLFxuICAgIHRpdGxlOiAnU3RlcCAzLzQ6IENvcnJlY3QgRXhwb3N1cmUgRHJpZnQnLFxuICAgIGJvZHk6ICdTb21ldGltZXMgYSBmaWx0ZXIgc25hcHNob3QgaXMgdG9vIGRpbSBvciB0b28gYnJpZ2h0LiBTbGlkZSBFeHBvc3VyZSBpbnRvIHRoZSBncmVlbiBvcHRpbWFsIHpvbmUgdW50aWwgdGhlIGNoYW5uZWwgYmFkZ2UgbG9ja3MgZ3JlZW4hJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJy5jaGFubmVsLWNhcmQuc2VsZWN0ZWQgLmV4cG9zdXJlLWdyb3VwJyxcbiAgICBhY3Rpb25IaW50OiAnVHVuZSBFeHBvc3VyZSBuZWFyIDEuMDBcdTAwRDcgdW50aWwgTE9DS0VEIGFwcGVhcnMuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdjYWxpYnJhdGUnLFxuICAgIHRpdGxlOiAnU3RlcCA0LzQ6IENhbGlicmF0ZSAmIFVubG9jayBUcml2aWEnLFxuICAgIGJvZHk6ICdMb2NrIGFsbCBjaGFubmVscyB0byBwdXNoIENhbGlicmF0aW9uIEFjY3VyYWN5IGFib3ZlIDkwJSwgdGVzdCB0aGUgQmxpbmsgYnV0dG9uIHRvIGNvbXBhcmUgUmF3IHZzLiBDYWxpYnJhdGVkLCB0aGVuIHByZXNzIENhbGlicmF0ZSAmIEFuYWx5emUhJyxcbiAgICBoaWdobGlnaHRTZWxlY3RvcjogJyNjYWxpYnJhdGUtYnRuJyxcbiAgICBhY3Rpb25IaW50OiAnUmVhY2ggOTAlKyBhY2N1cmFjeSBmb3IgR29sZCBCb251cyAmIEp1cGl0ZXIgVHJpdmlhISdcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0Q2FyZD4gPSB7XG4gIHRydWVfY29sb3I6IHtcbiAgICBpZDogJ3RydWVfY29sb3InLFxuICAgIGJhZGdlOiAnVklFVyBNT0RFJyxcbiAgICB0aXRsZTogJ1RydWUgSHVtYW4tRXllIENvbG9yJyxcbiAgICBib2R5OiAnQ29tYmluZXMgUmVkLCBHcmVlbiwgYW5kIEJsdWUgZmlsdGVycyB0aGUgc2FtZSB3YXkgaHVtYW4gZXllcyBzZWUgbGlnaHQuIEl0IHNob3dzIHdoYXQgYW4gYXN0cm9uYXV0IGxvb2tpbmcgb3V0IGEgc3BhY2VzaGlwIHdpbmRvdyB3b3VsZCBuYXR1cmFsbHkgc2VlLicsXG4gICAgdGlwOiAnR3JlYXQgZm9yIEp1cGl0ZXJcdTIwMTlzIHdhcm0gcnVzdCBhbmQgY3JlYW0gY2xvdWRzISdcbiAgfSxcbiAgZmFsc2VfY29sb3I6IHtcbiAgICBpZDogJ2ZhbHNlX2NvbG9yJyxcbiAgICBiYWRnZTogJ1ZJRVcgTU9ERScsXG4gICAgdGl0bGU6ICdGYWxzZS1Db2xvciBTY2llbmNlIE1hcCcsXG4gICAgYm9keTogJ0Fzc2lnbnMgYnJpZ2h0IGNvbG9ycyB0byBpbnZpc2libGUgd2F2ZWxlbmd0aHMgbGlrZSBVbHRyYXZpb2xldCAoMzQwIG5tKSwgTWV0aGFuZS1CYW5kICg4OTAgbm0pLCBhbmQgSW5mcmFyZWQgKDE2MDAgbm0pLiBJdCBpc25cdTIwMTl0IFwiZmFrZVwiXHUyMDE0aXQgdHJhbnNsYXRlcyBoaWRkZW4gY2hlbWlzdHJ5IGFuZCBjbG91ZCBoZWlnaHRzIGludG8gY29sb3JzIG91ciBleWVzIGNhbiBzdHVkeSEnLFxuICAgIHRpcDogJ0Vzc2VudGlhbCBmb3Igc3BvdHRpbmcgaGlkZGVuIHN0b3JtcyBvbiBVcmFudXMgYW5kIE5lcHR1bmUuJ1xuICB9LFxuICBibGluazoge1xuICAgIGlkOiAnYmxpbmsnLFxuICAgIGJhZGdlOiAnTEFCIFRPT0wnLFxuICAgIHRpdGxlOiAnQ29tcGFyZSAvIEJsaW5rIENvbXBhcmF0b3InLFxuICAgIGJvZHk6ICdBc3Ryb25vbWVycyByYXBpZGx5IGZsaXAgKFwiYmxpbmtcIikgYmV0d2VlbiByYXcgdW5jYWxpYnJhdGVkIHByb2JlIGRhdGEgYW5kIHRoZWlyIGNhbGlicmF0ZWQgY29tcG9zaXRlIHRvIGRvdWJsZS1jaGVjayB0aGF0IHN0b3JtIGJhbmRzIGFuZCBlZGdlcyBhcmUgc2hhcnBlci4nLFxuICAgIHRpcDogJ1RhcCBCbGluayAob3IgcHJlc3MgQikgYW55dGltZSB0byBjb21wYXJlIGJlZm9yZSBhbmQgYWZ0ZXIuJ1xuICB9LFxuICBkcmlmdDoge1xuICAgIGlkOiAnZHJpZnQnLFxuICAgIGJhZGdlOiAnQ0FMSUJSQVRJT04gVEVSTScsXG4gICAgdGl0bGU6ICdTcGFjZWNyYWZ0IE1vdGlvbiBEcmlmdCcsXG4gICAgYm9keTogJ1NwYWNlY3JhZnQgem9vbSBwYXN0IHBsYW5ldHMgYXQgdGVucyBvZiB0aG91c2FuZHMgb2YgbWlsZXMgcGVyIGhvdXIgd2hpbGUgdGhlIHBsYW5ldCBzcGlucyBiZW5lYXRoIHRoZW0uIEVhY2ggZmlsdGVyIHNuYXBzaG90IGxhbmRzIGEgZmV3IHBpeGVscyBzaGlmdGVkIGFuZCBtdXN0IGJlIGFsaWduZWQuJyxcbiAgICB0aXA6ICdEcmFnIG9uIHRoZSBwbGFuZXQgb3IgbnVkZ2UgWC9ZIHNsaWRlcnMgdG8gYWxpZ24gZWFjaCBjaGFubmVsLidcbiAgfSxcbiAgZXhwb3N1cmU6IHtcbiAgICBpZDogJ2V4cG9zdXJlJyxcbiAgICBiYWRnZTogJ0NBTElCUkFUSU9OIFRFUk0nLFxuICAgIHRpdGxlOiAnRXhwb3N1cmUgRHJpZnQnLFxuICAgIGJvZHk6ICdGaWx0ZXJzIGxldCBkaWZmZXJlbnQgYW1vdW50cyBvZiBzdW5saWdodCB0aHJvdWdoLCBzbyBvbmUgcmF3IGZyYW1lIGNhbiBsb29rIHdhc2hlZC1vdXQgd2hpbGUgYW5vdGhlciBsb29rcyBkaW0uIEFkanVzdGluZyBFeHBvc3VyZSBiYWxhbmNlcyBicmlnaHRuZXNzIGFjY3VyYXRlbHkuJyxcbiAgICB0aXA6ICdXYXRjaCB0aGUgY2hhbm5lbCByZWFkb3V0IGNoYW5nZSBmcm9tIERJTSBvciBCUklHSFQgdG8gT1BUSU1BTC4nXG4gIH1cbn07XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBNSVNTSU9OUyB9IGZyb20gJy4vbWlzc2lvbnMnO1xuaW1wb3J0IHsgUGxhbmV0Q29tcG9zaXRvciB9IGZyb20gJy4vcGxhbmV0UmVuZGVyZXInO1xuaW1wb3J0IHsgR0xPU1NBUlksIE1JU1NJT04xX1RVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi90dXRvcmlhbCc7XG5pbXBvcnQgdHlwZSB7XG4gIENoYW5uZWxTdGF0ZSxcbiAgQ29sb3JNb2RlLFxuICBDb25jZXB0Q2FyZCxcbiAgRmlsdGVySWQsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNaXNzaW9uQ29uZmlnLFxuICBQbGFuZXRJZCxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0QWNjdXJhY3k6IHsganVwaXRlcjogMCwgdXJhbnVzOiAwLCBuZXB0dW5lOiAwIH0sXG4gIGNvbXBsZXRlZE1pc3Npb25zOiBbXSxcbiAgdW5sb2NrZWRUcml2aWE6IFtdLFxufTtcblxuY29uc3QgTUFYX09GRlNFVCA9IDIwO1xuY29uc3QgTE9DS19QT1NfVE9MID0gMi40O1xuY29uc3QgTE9DS19FWFBfVE9MID0gMC4wODtcblxuY2xhc3MgQ29zbWljQ2hhbm5lbE1peGVyIHtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuICBwcml2YXRlIGNvbXBvc2l0b3IgPSBuZXcgUGxhbmV0Q29tcG9zaXRvcigpO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbWlzc2lvbkluZGV4ID0gMDtcbiAgcHJpdmF0ZSBtb2RlOiBDb2xvck1vZGUgPSAndHJ1ZSc7XG4gIHByaXZhdGUgY2hhbm5lbHM6IENoYW5uZWxTdGF0ZVtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRDaGFubmVsSWQ6IEZpbHRlcklkID0gJ3JlZCc7XG4gIHByaXZhdGUgYmxpbmtpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaG93UmV0aWNsZSA9IHRydWU7XG4gIHByaXZhdGUgb3ZlcmFsbEFjY3VyYWN5ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDsgLy8gMC4uMyBhY3RpdmUgb24gTWlzc2lvbiAxLCAtMSBkaXNtaXNzZWRcbiAgcHJpdmF0ZSBzaG93bkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gRHJhZy10by1hbGlnbiBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ09yaWdPZmZYID0gMDtcbiAgcHJpdmF0ZSBkcmFnT3JpZ09mZlkgPSAwO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSE7XG4gIHByaXZhdGUgbWlzc2lvblRhYnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlzc2lvbi10YWJzJykhO1xuICBwcml2YXRlIG1vZGVUcnVlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGUtdHJ1ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RlRmFsc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kZS1mYWxzZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RlSGVscEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RlLWhlbHAtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYWNjdXJhY3lWYWx1ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjY3VyYWN5LXZhbHVlJykhO1xuICBwcml2YXRlIHNjb3JlVmFsdWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS12YWx1ZScpITtcbiAgcHJpdmF0ZSB0cml2aWFDb3VudEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyaXZpYS1jb3VudCcpITtcbiAgcHJpdmF0ZSB0cml2aWFHYWxsZXJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyaXZpYS1nYWxsZXJ5LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHdvcmtzcGFjZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvcmtzcGFjZScpITtcbiAgcHJpdmF0ZSBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhbmV0LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHZwVG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZwLXRvcC1odWQnKSE7XG4gIHByaXZhdGUgdnBCb3R0b21IdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndnAtYm90dG9tLWh1ZCcpITtcbiAgcHJpdmF0ZSB2cFBsYW5ldE5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndnAtcGxhbmV0LW5hbWUnKSE7XG4gIHByaXZhdGUgdnBQbGFuZXRTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndnAtcGxhbmV0LXN1YicpITtcbiAgcHJpdmF0ZSB2cE1vZGVUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndnAtbW9kZS10YWcnKSE7XG4gIHByaXZhdGUgdnBEcmFnSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2cC1kcmFnLWhpbnQnKSE7XG4gIHByaXZhdGUgYmxpbmtCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmxpbmstYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmV0aWNsZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXRpY2xlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlc2V0TWlzc2lvbkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNldC1taXNzaW9uLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY2hhbm5lbFJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhbm5lbC1yYWNrJykhO1xuICBwcml2YXRlIHJhY2tPYmplY3RpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFjay1vYmplY3RpdmUnKSE7XG4gIHByaXZhdGUgcmFja0hlbHBCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFjay1oZWxwLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNoYW5uZWxMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYW5uZWwtbGlzdCcpITtcbiAgcHJpdmF0ZSBhY2N1cmFjeUJhckxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjY3VyYWN5LWJhci1sYWJlbCcpITtcbiAgcHJpdmF0ZSBhY2N1cmFjeUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWNjdXJhY3ktZmlsbCcpITtcbiAgcHJpdmF0ZSBjYWxpYnJhdGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsaWJyYXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIHR1dEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWhpbnQnKSE7XG4gIHByaXZhdGUgdHV0TmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtbmV4dC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRTa2lwQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1za2lwLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWRnZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpcCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0Q2xvc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1jbG9zZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlc3VsdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZXN1bHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1hY2N1cmFjeScpITtcbiAgcHJpdmF0ZSByZXN1bHRQb2ludHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXBvaW50cycpITtcbiAgcHJpdmF0ZSByZXN1bHRSYXRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXJhdGluZycpITtcbiAgcHJpdmF0ZSByZXN1bHRUcml2aWFCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRyaXZpYS1ib3gnKSE7XG4gIHByaXZhdGUgcmVzdWx0VHJpdmlhSW1nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC10cml2aWEtaW1nJykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRUcml2aWFUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdHJpdmlhLXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFRyaXZpYUZhY3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC10cml2aWEtZmFjdHMnKSE7XG4gIHByaXZhdGUgcmVzdWx0VHJpdmlhTm90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdHJpdmlhLW5vdGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0TnVkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW51ZGdlJykhO1xuICBwcml2YXRlIHJlc3VsdFJldHJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1yZXRyeS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHROZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1uZXh0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2FsbGVyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2FsbGVyeUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktYmFkZ2UnKSE7XG4gIHByaXZhdGUgZ2FsbGVyeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgZ2FsbGVyeVN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FsbGVyeS1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGdhbGxlcnlHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktZ3JpZCcpITtcbiAgcHJpdmF0ZSBnYWxsZXJ5Q2xvc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FsbGVyeS1jbG9zZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBnYWxsZXJ5UmVzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYWxsZXJ5LXJlc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXN0UmFmVGltZSA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLmF1ZGlvLmluaXQoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy53b3Jrc3BhY2VFbC5jbGFzc0xpc3QuYWRkKCd0aXRsZS1tb2RlJyk7XG4gICAgdGhpcy52cFRvcEh1ZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZwQm90dG9tSHVkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubG9hZE1pc3Npb24oMCwgZmFsc2UpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dHYW1lKCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7XG4gICAgICBjb3NtaWNfY2hhbm5lbF9taXhlcl9zYXZlOiB0aGlzLnNhdmVEYXRhLFxuICAgICAgaGlnaF9zY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgIH0pLCB7IGludGVydmFsTXM6IDEwMDAwIH0pO1xuXG4gICAgdGhpcy5sYXN0UmFmVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ2Nvc21pY19jaGFubmVsX21peGVyX3NhdmUnLCBERUZBVUxUX1NBVkUpO1xuICAgICAgY29uc3QgYmVzdCA9IHJhdz8uYmVzdEFjY3VyYWN5ID8/ICh7fSBhcyBSZWNvcmQ8UGxhbmV0SWQsIG51bWJlcj4pO1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5oaWdoU2NvcmUpID8gTnVtYmVyKHJhdy5oaWdoU2NvcmUpIDogMCxcbiAgICAgICAgYmVzdEFjY3VyYWN5OiB7XG4gICAgICAgICAganVwaXRlcjogTnVtYmVyLmlzRmluaXRlKGJlc3QuanVwaXRlcikgPyBiZXN0Lmp1cGl0ZXIgOiAwLFxuICAgICAgICAgIHVyYW51czogTnVtYmVyLmlzRmluaXRlKGJlc3QudXJhbnVzKSA/IGJlc3QudXJhbnVzIDogMCxcbiAgICAgICAgICBuZXB0dW5lOiBOdW1iZXIuaXNGaW5pdGUoYmVzdC5uZXB0dW5lKSA/IGJlc3QubmVwdHVuZSA6IDAsXG4gICAgICAgIH0sXG4gICAgICAgIGNvbXBsZXRlZE1pc3Npb25zOiBBcnJheS5pc0FycmF5KHJhdz8uY29tcGxldGVkTWlzc2lvbnMpID8gcmF3LmNvbXBsZXRlZE1pc3Npb25zIDogW10sXG4gICAgICAgIHVubG9ja2VkVHJpdmlhOiBBcnJheS5pc0FycmF5KHJhdz8udW5sb2NrZWRUcml2aWEpID8gcmF3LnVubG9ja2VkVHJpdmlhIDogW10sXG4gICAgICB9O1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVRyaXZpYUJhZGdlKCk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHNhdmVTdGF0ZSgnY29zbWljX2NoYW5uZWxfbWl4ZXJfc2F2ZScsIHRoaXMuc2F2ZURhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgICBzYXZlU3RhdGUoJ2hpZ2hfc2NvcmUnLCB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50TWlzc2lvbigpOiBNaXNzaW9uQ29uZmlnIHtcbiAgICByZXR1cm4gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXhdID8/IE1JU1NJT05TWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcblxuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RlVHJ1ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2V0TW9kZSgndHJ1ZScpKTtcbiAgICB0aGlzLm1vZGVGYWxzZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2V0TW9kZSgnZmFsc2UnKSk7XG4gICAgdGhpcy5tb2RlSGVscEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcHVwKCk7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwodGhpcy5tb2RlID09PSAndHJ1ZScgPyBHTE9TU0FSWS5mYWxzZV9jb2xvciA6IEdMT1NTQVJZLnRydWVfY29sb3IpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yYWNrSGVscEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcHVwKCk7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoR0xPU1NBUlkuZHJpZnQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ibGlua0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlQmxpbmsoKSk7XG4gICAgdGhpcy5yZXRpY2xlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2hvd1JldGljbGUgPSAhdGhpcy5zaG93UmV0aWNsZTtcbiAgICAgIHRoaXMucmV0aWNsZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNob3dSZXRpY2xlKTtcbiAgICB9KTtcbiAgICB0aGlzLnJlc2V0TWlzc2lvbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmxvYWRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4LCBmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NGWCBPbic7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRyaXZpYUdhbGxlcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlQb3B1cCgpO1xuICAgICAgdGhpcy5vcGVuR2FsbGVyeU1vZGFsKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FsaWJyYXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdWJtaXRDYWxpYnJhdGlvbigpKTtcblxuICAgIHRoaXMudHV0TmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMudHV0U2tpcEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jb25jZXB0Q2xvc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc3VsdFJldHJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc3VsdE5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLm1pc3Npb25JbmRleCA8IE1JU1NJT05TLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5sb2FkTWlzc2lvbih0aGlzLm1pc3Npb25JbmRleCArIDEsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLm9wZW5HYWxsZXJ5TW9kYWwodHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmdhbGxlcnlDbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdhbGxlcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZ2FsbGVyeVJlc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5nYWxsZXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMuc2NvcmVWYWx1ZUVsLnRleHRDb250ZW50ID0gJzAnO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRNaXNzaW9uKDAsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIERpcmVjdCBkcmFnLXRvLWFsaWduIG9uIHBsYW5ldGFyeSBjYW52YXNcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJsaW5raW5nKSByZXR1cm47XG4gICAgICBjb25zdCBjaCA9IHRoaXMuY2hhbm5lbHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5zZWxlY3RlZENoYW5uZWxJZCk7XG4gICAgICBpZiAoIWNoIHx8ICFjaC5lbmFibGVkKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGUuY2xpZW50WDtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IGUuY2xpZW50WTtcbiAgICAgIHRoaXMuZHJhZ09yaWdPZmZYID0gY2gub2Zmc2V0WDtcbiAgICAgIHRoaXMuZHJhZ09yaWdPZmZZID0gY2gub2Zmc2V0WTtcbiAgICAgIHRoaXMuY2FudmFzLmNsYXNzTGlzdC5hZGQoJ2RyYWdnaW5nJyk7XG4gICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmcpIHJldHVybjtcbiAgICAgIGNvbnN0IGNoID0gdGhpcy5jaGFubmVscy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLnNlbGVjdGVkQ2hhbm5lbElkKTtcbiAgICAgIGlmICghY2gpIHJldHVybjtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGRyYXdTaXplID0gTWF0aC5taW4ocmVjdC53aWR0aCwgcmVjdC5oZWlnaHQpICogMC44O1xuICAgICAgY29uc3Qgc2NhbGUgPSAyNTYgLyBNYXRoLm1heCgxMjAsIGRyYXdTaXplKTtcbiAgICAgIGNvbnN0IG54ID0gTWF0aC5yb3VuZCh0aGlzLmNsYW1wKHRoaXMuZHJhZ09yaWdPZmZYICsgKGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WCkgKiBzY2FsZSwgLU1BWF9PRkZTRVQsIE1BWF9PRkZTRVQpKTtcbiAgICAgIGNvbnN0IG55ID0gTWF0aC5yb3VuZCh0aGlzLmNsYW1wKHRoaXMuZHJhZ09yaWdPZmZZICsgKGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0WSkgKiBzY2FsZSwgLU1BWF9PRkZTRVQsIE1BWF9PRkZTRVQpKTtcbiAgICAgIGlmIChueCAhPT0gY2gub2Zmc2V0WCB8fCBueSAhPT0gY2gub2Zmc2V0WSkge1xuICAgICAgICBjaC5vZmZzZXRYID0gbng7XG4gICAgICAgIGNoLm9mZnNldFkgPSBueTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljaygpO1xuICAgICAgICB0aGlzLm9uQ2hhbm5lbENoYW5nZWQoY2guaWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuY2FudmFzLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWdnaW5nJyk7XG4gICAgfTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICghdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSAmJiAoZS5rZXkgPT09ICdFc2NhcGUnIHx8IGUua2V5ID09PSAnRW50ZXInKSkge1xuICAgICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnYicgfHwgZS5rZXkgPT09ICdCJykge1xuICAgICAgICB0aGlzLnRvZ2dsZUJsaW5rKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLnNldE1vZGUodGhpcy5tb2RlID09PSAndHJ1ZScgPyAnZmFsc2UnIDogJ3RydWUnKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc0Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgY29uc3QgbSA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICAgICAgaWYgKG0uY2hhbm5lbHNbaWR4XSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0Q2hhbm5lbChtLmNoYW5uZWxzW2lkeF0uaWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKFsnQXJyb3dMZWZ0JywgJ0Fycm93UmlnaHQnLCAnQXJyb3dVcCcsICdBcnJvd0Rvd24nXS5pbmNsdWRlcyhlLmtleSkpIHtcbiAgICAgICAgY29uc3QgY2ggPSB0aGlzLmNoYW5uZWxzLmZpbmQoKGMpID0+IGMuaWQgPT09IHRoaXMuc2VsZWN0ZWRDaGFubmVsSWQpO1xuICAgICAgICBpZiAoIWNoIHx8ICFjaC5lbmFibGVkKSByZXR1cm47XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JykgY2gub2Zmc2V0WCA9IHRoaXMuY2xhbXAoY2gub2Zmc2V0WCAtIDEsIC1NQVhfT0ZGU0VULCBNQVhfT0ZGU0VUKTtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcpIGNoLm9mZnNldFggPSB0aGlzLmNsYW1wKGNoLm9mZnNldFggKyAxLCAtTUFYX09GRlNFVCwgTUFYX09GRlNFVCk7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnKSBjaC5vZmZzZXRZID0gdGhpcy5jbGFtcChjaC5vZmZzZXRZIC0gMSwgLU1BWF9PRkZTRVQsIE1BWF9PRkZTRVQpO1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nKSBjaC5vZmZzZXRZID0gdGhpcy5jbGFtcChjaC5vZmZzZXRZICsgMSwgLU1BWF9PRkZTRVQsIE1BWF9PRkZTRVQpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTbGlkZXJUaWNrKCk7XG4gICAgICAgIHRoaXMub25DaGFubmVsQ2hhbmdlZChjaC5pZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBVcGRhdGUgZHJhZyBoaW50IGZvciB0b3VjaCB2cyBkZXNrdG9wXG4gICAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgdGhpcy52cERyYWdIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgcGxhbmV0IHdpdGggZmluZ2VyIHRvIGFsaWduIGNoYW5uZWwnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMud29ya3NwYWNlRWwuY2xhc3NMaXN0LnJlbW92ZSgndGl0bGUtbW9kZScpO1xuICAgIHRoaXMudnBUb3BIdWQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy52cEJvdHRvbUh1ZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNoYW5uZWxSYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMucmVuZGVyVHV0b3JpYWwoKTtcbiAgfVxuXG4gIGxvYWRNaXNzaW9uKGluZGV4OiBudW1iZXIsIHNob3dDb25jZXB0UG9wdXAgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihNSVNTSU9OUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgdGhpcy5tb2RlID0gbWlzc2lvbi5pbml0aWFsTW9kZTtcbiAgICB0aGlzLmJsaW5raW5nID0gZmFsc2U7XG4gICAgdGhpcy5ibGlua0J0bi5jbGFzc0xpc3QucmVtb3ZlKCdibGlua2luZycpO1xuICAgIHRoaXMuYmxpbmtCdG4udGV4dENvbnRlbnQgPSAnQ29tcGFyZSAvIEJsaW5rJztcblxuICAgIHRoaXMuY2hhbm5lbHMgPSBtaXNzaW9uLmNoYW5uZWxzLm1hcCgoY2ZnKSA9PiAoe1xuICAgICAgaWQ6IGNmZy5pZCxcbiAgICAgIGVuYWJsZWQ6IHRydWUsXG4gICAgICBvZmZzZXRYOiBjZmcuaW5pdGlhbE9mZnNldFgsXG4gICAgICBvZmZzZXRZOiBjZmcuaW5pdGlhbE9mZnNldFksXG4gICAgICBleHBvc3VyZTogY2ZnLmluaXRpYWxFeHBvc3VyZSxcbiAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICBhY2N1cmFjeTogMCxcbiAgICB9KSk7XG4gICAgdGhpcy5zZWxlY3RlZENoYW5uZWxJZCA9IG1pc3Npb24uY2hhbm5lbHNbMF0uaWQ7XG5cbiAgICB0aGlzLnZwUGxhbmV0TmFtZS50ZXh0Q29udGVudCA9IG1pc3Npb24ucGxhbmV0TmFtZTtcbiAgICB0aGlzLnZwUGxhbmV0U3ViLnRleHRDb250ZW50ID0gbWlzc2lvbi5zdWJ0aXRsZTtcbiAgICB0aGlzLnJhY2tPYmplY3RpdmUudGV4dENvbnRlbnQgPSBtaXNzaW9uLm9iamVjdGl2ZVRleHQ7XG5cbiAgICB0aGlzLnJlbmRlck1pc3Npb25UYWJzKCk7XG4gICAgdGhpcy5yZW5kZXJNb2RlVUkoKTtcbiAgICB0aGlzLmJ1aWxkQ2hhbm5lbENhcmRzKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVBY2N1cmFjeShmYWxzZSk7XG5cbiAgICBpZiAodGhpcy5taXNzaW9uSW5kZXggPT09IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnR1dG9yaWFsU3RlcCA+PSAwKSB7XG4gICAgICB0aGlzLnJlbmRlclR1dG9yaWFsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNsZWFyVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgfVxuXG4gICAgaWYgKHNob3dDb25jZXB0UG9wdXAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zaG93bkNvbmNlcHRzLmhhcyhtaXNzaW9uLmludHJvQ29uY2VwdC5pZCkpIHtcbiAgICAgIHRoaXMuc2hvd25Db25jZXB0cy5hZGQobWlzc2lvbi5pbnRyb0NvbmNlcHQuaWQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UG9wdXAoKTtcbiAgICAgIHRoaXMub3BlbkNvbmNlcHRNb2RhbChtaXNzaW9uLmludHJvQ29uY2VwdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNaXNzaW9uVGFicygpOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Npb25UYWJzLmlubmVySFRNTCA9ICcnO1xuICAgIE1JU1NJT05TLmZvckVhY2goKG0sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdtaXNzaW9uLXRhYic7XG4gICAgICBpZiAoaWR4ID09PSB0aGlzLm1pc3Npb25JbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgaWYgKHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTWlzc2lvbnMuaW5jbHVkZXMobS5pZCkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdkb25lJyk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgJHtpZHggKyAxfS4gJHttLnBsYW5ldE5hbWV9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5sb2FkTWlzc2lvbihpZHgsIHRydWUpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLm1pc3Npb25UYWJzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldE1vZGUobmV4dDogQ29sb3JNb2RlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gbmV4dCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5tb2RlID0gbmV4dDtcbiAgICB0aGlzLnJlbmRlck1vZGVVSSgpO1xuICAgIHRoaXMucmVjb21wdXRlQWNjdXJhY3koZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJNb2RlVUkoKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICB0aGlzLm1vZGVUcnVlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMubW9kZSA9PT0gJ3RydWUnKTtcbiAgICB0aGlzLm1vZGVGYWxzZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLm1vZGUgPT09ICdmYWxzZScpO1xuXG4gICAgLy8gR2VudGx5IGhpbnQgRmFsc2UtQ29sb3IgU2NpZW5jZSBvbiBVcmFudXMgd2hlbiBzdGlsbCBpbiBUcnVlIENvbG9yXG4gICAgY29uc3QgbmVlZHNGYWxzZUhpbnQgPSBtaXNzaW9uLnRhcmdldE1vZGUgPT09ICdmYWxzZScgJiYgdGhpcy5tb2RlID09PSAndHJ1ZSc7XG4gICAgdGhpcy5tb2RlRmFsc2VCdG4uY2xhc3NMaXN0LnRvZ2dsZSgncHVsc2UtaGludCcsIG5lZWRzRmFsc2VIaW50KTtcblxuICAgIGlmICh0aGlzLmJsaW5raW5nKSB7XG4gICAgICB0aGlzLnZwTW9kZVRhZy50ZXh0Q29udGVudCA9ICdSQVcgUFJPQkUgRlJBTUVTJztcbiAgICAgIHRoaXMudnBNb2RlVGFnLmNsYXNzTmFtZSA9ICd2cC1tb2RlLXRhZyBibGluay1tb2RlJztcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ3RydWUnKSB7XG4gICAgICB0aGlzLnZwTW9kZVRhZy50ZXh0Q29udGVudCA9ICdUUlVFIENPTE9SJztcbiAgICAgIHRoaXMudnBNb2RlVGFnLmNsYXNzTmFtZSA9ICd2cC1tb2RlLXRhZyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudnBNb2RlVGFnLnRleHRDb250ZW50ID0gJ0ZBTFNFLUNPTE9SIFNDSUVOQ0UnO1xuICAgICAgdGhpcy52cE1vZGVUYWcuY2xhc3NOYW1lID0gJ3ZwLW1vZGUtdGFnIGZhbHNlLW1vZGUnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlQmxpbmsoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5QmxpbmsoKTtcbiAgICB0aGlzLmJsaW5raW5nID0gIXRoaXMuYmxpbmtpbmc7XG4gICAgdGhpcy5ibGlua0J0bi5jbGFzc0xpc3QudG9nZ2xlKCdibGlua2luZycsIHRoaXMuYmxpbmtpbmcpO1xuICAgIHRoaXMuYmxpbmtCdG4udGV4dENvbnRlbnQgPSB0aGlzLmJsaW5raW5nID8gJ1ZpZXdpbmcgUmF3IChCbGluayknIDogJ0NvbXBhcmUgLyBCbGluayc7XG4gICAgdGhpcy5yZW5kZXJNb2RlVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDaGFubmVsQ2FyZHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICB0aGlzLmNoYW5uZWxMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgbWlzc2lvbi5jaGFubmVscy5mb3JFYWNoKChjZmcpID0+IHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5jaGFubmVscy5maW5kKChjKSA9PiBjLmlkID09PSBjZmcuaWQpITtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2NoYW5uZWwtY2FyZCc7XG4gICAgICBjYXJkLmRhdGFzZXQuY2hhbm5lbElkID0gY2ZnLmlkO1xuICAgICAgaWYgKGNmZy5pZCA9PT0gdGhpcy5zZWxlY3RlZENoYW5uZWxJZCkgY2FyZC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuXG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNoLXRvcFwiPlxuICAgICAgICAgIDxjYW52YXMgY2xhc3M9XCJjaC10aHVtYlwiIHdpZHRoPVwiNTZcIiBoZWlnaHQ9XCI1NlwiPjwvY2FudmFzPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaC1tZXRhXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2gtbmFtZS1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaC1zd2F0Y2hcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjZmcuc3dhdGNoQ29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoLWxhYmVsXCI+JHtjZmcubGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoLXdhdmVcIj4ke2NmZy53YXZlbGVuZ3RofTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNoLXN0YXR1cy1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaC1iYWRnZVwiIGRhdGEtcm9sZT1cImJhZGdlXCI+RFJJRlRJTkc8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2gtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJpY29uLWhlbHAtYnRuXCIgZGF0YS1yb2xlPVwiaW5mb1wiIHRpdGxlPVwiQWJvdXQgJHtjZmcubGFiZWx9XCI+PzwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJjaC10b2dnbGVcIiBkYXRhLXJvbGU9XCJ0b2dnbGVcIj5PTjwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cCBhbGlnbi1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPlggRHJpZnQ8L3NwYW4+XG4gICAgICAgICAgICA8aW5wdXQgdHlwZT1cInJhbmdlXCIgbWluPVwiJHstTUFYX09GRlNFVH1cIiBtYXg9XCIke01BWF9PRkZTRVR9XCIgc3RlcD1cIjFcIiB2YWx1ZT1cIiR7c3Qub2Zmc2V0WH1cIiBkYXRhLXJvbGU9XCJveFwiIGFyaWEtbGFiZWw9XCIke2NmZy5sYWJlbH0gWCBEcmlmdFwiIC8+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci12YWxcIiBkYXRhLXJvbGU9XCJveC12YWxcIj4ke3N0Lm9mZnNldFh9IHB4PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPlkgRHJpZnQ8L3NwYW4+XG4gICAgICAgICAgICA8aW5wdXQgdHlwZT1cInJhbmdlXCIgbWluPVwiJHstTUFYX09GRlNFVH1cIiBtYXg9XCIke01BWF9PRkZTRVR9XCIgc3RlcD1cIjFcIiB2YWx1ZT1cIiR7c3Qub2Zmc2V0WX1cIiBkYXRhLXJvbGU9XCJveVwiIGFyaWEtbGFiZWw9XCIke2NmZy5sYWJlbH0gWSBEcmlmdFwiIC8+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci12YWxcIiBkYXRhLXJvbGU9XCJveS12YWxcIj4ke3N0Lm9mZnNldFl9IHB4PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cCBleHBvc3VyZS1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPkV4cG9zdXJlPC9zcGFuPlxuICAgICAgICAgICAgPGlucHV0IHR5cGU9XCJyYW5nZVwiIG1pbj1cIjAuNDVcIiBtYXg9XCIxLjYwXCIgc3RlcD1cIjAuMDJcIiB2YWx1ZT1cIiR7c3QuZXhwb3N1cmUudG9GaXhlZCgyKX1cIiBkYXRhLXJvbGU9XCJleHBcIiBhcmlhLWxhYmVsPVwiJHtjZmcubGFiZWx9IEV4cG9zdXJlXCIgLz5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiIGRhdGEtcm9sZT1cImV4cC12YWxcIj4ke3N0LmV4cG9zdXJlLnRvRml4ZWQoMil9XHUwMEQ3PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIC8vIFJlbmRlciByZWFsIGdyYXlzY2FsZSByYXcgcHJvYmUgdGh1bWJuYWlsXG4gICAgICBjb25zdCB0aHVtYiA9IGNhcmQucXVlcnlTZWxlY3RvcignLmNoLXRodW1iJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgICB0aGlzLmNvbXBvc2l0b3IucmVuZGVyQ2hhbm5lbFRodW1ibmFpbCh0aHVtYiwgbWlzc2lvbi5pZCwgY2ZnLmlkKTtcblxuICAgICAgLy8gU2VsZWN0IGNhcmQgb24gaGVhZGVyIGNsaWNrXG4gICAgICBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy5jaC10b3AnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBpZiAoKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0KCdidXR0b24nKSkgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnNlbGVjdENoYW5uZWwoY2ZnLmlkKTtcbiAgICAgIH0pO1xuXG4gICAgICAvLyBJbmZvIGJ1dHRvblxuICAgICAgY2FyZC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1yb2xlPVwiaW5mb1wiXScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UG9wdXAoKTtcbiAgICAgICAgdGhpcy5vcGVuQ29uY2VwdE1vZGFsKHtcbiAgICAgICAgICBpZDogYGZpbHRlcl8ke2NmZy5pZH1gLFxuICAgICAgICAgIGJhZGdlOiBgJHtjZmcud2F2ZWxlbmd0aC50b1VwcGVyQ2FzZSgpfSBGSUxURVJgLFxuICAgICAgICAgIHRpdGxlOiBjZmcubGFiZWwsXG4gICAgICAgICAgYm9keTogY2ZnLnBsYWluRXhwbGFuYXRpb24sXG4gICAgICAgICAgdGlwOiBjZmcuc2NpZW5jZURldGFpbCxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgLy8gVG9nZ2xlIE9OL09GRlxuICAgICAgY2FyZC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1yb2xlPVwidG9nZ2xlXCJdJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBzdC5lbmFibGVkID0gIXN0LmVuYWJsZWQ7XG4gICAgICAgIHRoaXMub25DaGFubmVsQ2hhbmdlZChjZmcuaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIC8vIFNsaWRlcnNcbiAgICAgIGNvbnN0IG94SW5wdXQgPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXJvbGU9XCJveFwiXScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgICBjb25zdCBveUlucHV0ID0gY2FyZC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1yb2xlPVwib3lcIl0nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgICAgY29uc3QgZXhwSW5wdXQgPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXJvbGU9XCJleHBcIl0nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuXG4gICAgICBveElucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNlbGVjdENoYW5uZWwoY2ZnLmlkLCBmYWxzZSk7XG4gICAgICAgIHN0Lm9mZnNldFggPSBOdW1iZXIob3hJbnB1dC52YWx1ZSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNsaWRlclRpY2soKTtcbiAgICAgICAgdGhpcy5vbkNoYW5uZWxDaGFuZ2VkKGNmZy5pZCk7XG4gICAgICB9KTtcblxuICAgICAgb3lJbnB1dC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RDaGFubmVsKGNmZy5pZCwgZmFsc2UpO1xuICAgICAgICBzdC5vZmZzZXRZID0gTnVtYmVyKG95SW5wdXQudmFsdWUpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTbGlkZXJUaWNrKCk7XG4gICAgICAgIHRoaXMub25DaGFubmVsQ2hhbmdlZChjZmcuaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIGV4cElucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNlbGVjdENoYW5uZWwoY2ZnLmlkLCBmYWxzZSk7XG4gICAgICAgIHN0LmV4cG9zdXJlID0gTnVtYmVyKGV4cElucHV0LnZhbHVlKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljaygpO1xuICAgICAgICB0aGlzLm9uQ2hhbm5lbENoYW5nZWQoY2ZnLmlkKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmNoYW5uZWxMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jQ2hhbm5lbENhcmRzVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0Q2hhbm5lbChpZDogRmlsdGVySWQsIHVwZGF0ZVR1dCA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkQ2hhbm5lbElkID0gaWQ7XG4gICAgdGhpcy5jaGFubmVsTGlzdC5xdWVyeVNlbGVjdG9yQWxsKCcuY2hhbm5lbC1jYXJkJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgKGVsIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LmNoYW5uZWxJZCA9PT0gaWQpO1xuICAgIH0pO1xuICAgIGlmICh1cGRhdGVUdXQgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPj0gMCAmJiB0aGlzLm1pc3Npb25JbmRleCA9PT0gMCkge1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25DaGFubmVsQ2hhbmdlZChpZDogRmlsdGVySWQpOiB2b2lkIHtcbiAgICB0aGlzLnJlY29tcHV0ZUFjY3VyYWN5KHRydWUsIGlkKTtcbiAgICB0aGlzLnN5bmNDaGFubmVsQ2FyZHNVSSgpO1xuXG4gICAgLy8gQXV0by1wcm9ncmVzcyB0dXRvcmlhbCBzdGVwcyBvcmdhbmljYWxseSB3aGVuIHBsYXllciBwZXJmb3JtcyB0aGUgYWN0aW9uXG4gICAgaWYgKHRoaXMubWlzc2lvbkluZGV4ID09PSAwICYmIHRoaXMudHV0b3JpYWxTdGVwID49IDApIHtcbiAgICAgIGNvbnN0IHNlbCA9IHRoaXMuY2hhbm5lbHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5zZWxlY3RlZENoYW5uZWxJZCk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgJiYgc2VsICYmIE1hdGguaHlwb3Qoc2VsLm9mZnNldFgsIHNlbC5vZmZzZXRZKSA8PSBMT0NLX1BPU19UT0wpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgICB0aGlzLnJlbmRlclR1dG9yaWFsKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyICYmIHNlbCAmJiBzZWwubG9ja2VkKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQWNjdXJhY3kocGxheUxvY2tTb3VuZDogYm9vbGVhbiwgY2hhbmdlZElkPzogRmlsdGVySWQpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgIGxldCB0b3RhbFNjb3JlID0gMDtcblxuICAgIGZvciAoY29uc3QgY2ZnIG9mIG1pc3Npb24uY2hhbm5lbHMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5jaGFubmVscy5maW5kKChjKSA9PiBjLmlkID09PSBjZmcuaWQpITtcbiAgICAgIGlmICghc3QuZW5hYmxlZCkge1xuICAgICAgICBzdC5hY2N1cmFjeSA9IDA7XG4gICAgICAgIHN0LmxvY2tlZCA9IGZhbHNlO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcG9zRXJyID0gTWF0aC5oeXBvdChzdC5vZmZzZXRYIC0gY2ZnLnRhcmdldE9mZnNldFgsIHN0Lm9mZnNldFkgLSBjZmcudGFyZ2V0T2Zmc2V0WSk7XG4gICAgICBjb25zdCBleHBFcnIgPSBNYXRoLmFicyhzdC5leHBvc3VyZSAtIGNmZy50YXJnZXRFeHBvc3VyZSk7XG5cbiAgICAgIGNvbnN0IHBvc1Njb3JlID0gTWF0aC5tYXgoMCwgMSAtIHBvc0VyciAvIDE4KTtcbiAgICAgIGNvbnN0IGV4cFNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIGV4cEVyciAvIDAuNTIpO1xuICAgICAgY29uc3QgY2hBY2MgPSBNYXRoLnJvdW5kKChwb3NTY29yZSAqIDAuNjIgKyBleHBTY29yZSAqIDAuMzgpICogMTAwKTtcbiAgICAgIHN0LmFjY3VyYWN5ID0gY2hBY2M7XG5cbiAgICAgIGNvbnN0IHdhc0xvY2tlZCA9IHN0LmxvY2tlZDtcbiAgICAgIHN0LmxvY2tlZCA9IHBvc0VyciA8PSBMT0NLX1BPU19UT0wgJiYgZXhwRXJyIDw9IExPQ0tfRVhQX1RPTDtcbiAgICAgIGlmIChzdC5sb2NrZWQgJiYgIXdhc0xvY2tlZCAmJiBwbGF5TG9ja1NvdW5kICYmICghY2hhbmdlZElkIHx8IGNoYW5nZWRJZCA9PT0gY2ZnLmlkKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlMb2NrKCk7XG4gICAgICAgIHRoaXMuY29tcG9zaXRvci50cmlnZ2VyTG9ja1B1bHNlKGNmZy5zd2F0Y2hDb2xvcik7XG4gICAgICB9XG5cbiAgICAgIHRvdGFsU2NvcmUgKz0gY2hBY2M7XG4gICAgfVxuXG4gICAgbGV0IGF2ZyA9IHRvdGFsU2NvcmUgLyBNYXRoLm1heCgxLCBtaXNzaW9uLmNoYW5uZWxzLmxlbmd0aCk7XG5cbiAgICAvLyBJZiBtaXNzaW9uIHJlcXVpcmVzIEZhbHNlLUNvbG9yIFNjaWVuY2UgbW9kZSwgY2FwIGFjY3VyYWN5IGF0IDY4JSB3aGlsZSBzdGlsbCBpbiBUcnVlIENvbG9yXG4gICAgaWYgKG1pc3Npb24udGFyZ2V0TW9kZSA9PT0gJ2ZhbHNlJyAmJiB0aGlzLm1vZGUgIT09ICdmYWxzZScpIHtcbiAgICAgIGF2ZyA9IE1hdGgubWluKGF2ZywgNjgpO1xuICAgIH1cblxuICAgIHRoaXMub3ZlcmFsbEFjY3VyYWN5ID0gTWF0aC5yb3VuZChhdmcpO1xuICAgIHRoaXMuYWNjdXJhY3lWYWx1ZUVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5vdmVyYWxsQWNjdXJhY3l9JWA7XG4gICAgdGhpcy5hY2N1cmFjeVZhbHVlRWwuY2xhc3NMaXN0LnRvZ2dsZSgnZ29sZCcsIHRoaXMub3ZlcmFsbEFjY3VyYWN5ID49IDkwKTtcbiAgICB0aGlzLmFjY3VyYWN5RmlsbC5zdHlsZS53aWR0aCA9IGAke3RoaXMub3ZlcmFsbEFjY3VyYWN5fSVgO1xuXG4gICAgaWYgKG1pc3Npb24udGFyZ2V0TW9kZSA9PT0gJ2ZhbHNlJyAmJiB0aGlzLm1vZGUgIT09ICdmYWxzZScpIHtcbiAgICAgIHRoaXMuYWNjdXJhY3lCYXJMYWJlbC50ZXh0Q29udGVudCA9IGAke3RoaXMub3ZlcmFsbEFjY3VyYWN5fSUgXHUwMEI3IFN3aXRjaCB0byBGYWxzZS1Db2xvciBTY2llbmNlIWA7XG4gICAgfSBlbHNlIGlmICh0aGlzLm92ZXJhbGxBY2N1cmFjeSA+PSA5MCkge1xuICAgICAgdGhpcy5hY2N1cmFjeUJhckxhYmVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5vdmVyYWxsQWNjdXJhY3l9JSBcdTAwQjcgR09MRCBDQUxJQlJBVElPTiBSRUFEWSFgO1xuICAgIH0gZWxzZSBpZiAodGhpcy5vdmVyYWxsQWNjdXJhY3kgPj0gNzUpIHtcbiAgICAgIHRoaXMuYWNjdXJhY3lCYXJMYWJlbC50ZXh0Q29udGVudCA9IGAke3RoaXMub3ZlcmFsbEFjY3VyYWN5fSUgXHUwMEI3IFJlYWR5ICg5MCUrIHVubG9ja3MgVHJpdmlhKWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWNjdXJhY3lCYXJMYWJlbC50ZXh0Q29udGVudCA9IGAke3RoaXMub3ZlcmFsbEFjY3VyYWN5fSUgKE5lZWQgNzUlIFx1MDBCNyBHb2xkIDkwJSspYDtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGlicmF0ZUJ0bi5kaXNhYmxlZCA9IHRoaXMub3ZlcmFsbEFjY3VyYWN5IDwgNzU7XG4gIH1cblxuICBwcml2YXRlIHN5bmNDaGFubmVsQ2FyZHNVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIG1pc3Npb24uY2hhbm5lbHMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5jaGFubmVscy5maW5kKChjKSA9PiBjLmlkID09PSBjZmcuaWQpITtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNoYW5uZWxMaXN0LnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLWNoYW5uZWwtaWQ9XCIke2NmZy5pZH1cIl1gKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoIWNhcmQpIGNvbnRpbnVlO1xuXG4gICAgICBjYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIHN0LmxvY2tlZCk7XG4gICAgICBjYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2Rpc2FibGVkJywgIXN0LmVuYWJsZWQpO1xuXG4gICAgICBjb25zdCB0b2dnbGVCdG4gPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXJvbGU9XCJ0b2dnbGVcIl0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICAgIHRvZ2dsZUJ0bi50ZXh0Q29udGVudCA9IHN0LmVuYWJsZWQgPyAnT04nIDogJ09GRic7XG4gICAgICB0b2dnbGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnb2ZmJywgIXN0LmVuYWJsZWQpO1xuXG4gICAgICBjb25zdCBiYWRnZSA9IGNhcmQucXVlcnlTZWxlY3RvcignW2RhdGEtcm9sZT1cImJhZGdlXCJdJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBpZiAoIXN0LmVuYWJsZWQpIHtcbiAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnT0ZGJztcbiAgICAgICAgYmFkZ2UuY2xhc3NMaXN0LnJlbW92ZSgnbG9ja2VkJyk7XG4gICAgICB9IGVsc2UgaWYgKHN0LmxvY2tlZCkge1xuICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9ICdMT0NLRUQgXHUyNzEzJztcbiAgICAgICAgYmFkZ2UuY2xhc3NMaXN0LmFkZCgnbG9ja2VkJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBleHBFcnIgPSBzdC5leHBvc3VyZSAtIGNmZy50YXJnZXRFeHBvc3VyZTtcbiAgICAgICAgY29uc3QgcG9zRXJyID0gTWF0aC5oeXBvdChzdC5vZmZzZXRYLCBzdC5vZmZzZXRZKTtcbiAgICAgICAgaWYgKHBvc0VyciA+IExPQ0tfUE9TX1RPTCkge1xuICAgICAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gYERSSUZUICR7TWF0aC5yb3VuZChwb3NFcnIpfXB4YDtcbiAgICAgICAgfSBlbHNlIGlmIChleHBFcnIgPCAtTE9DS19FWFBfVE9MKSB7XG4gICAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnVU5ERVJFWFBPU0VEJztcbiAgICAgICAgfSBlbHNlIGlmIChleHBFcnIgPiBMT0NLX0VYUF9UT0wpIHtcbiAgICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9ICdPVkVSRVhQT1NFRCc7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBgJHtzdC5hY2N1cmFjeX0lYDtcbiAgICAgICAgfVxuICAgICAgICBiYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdsb2NrZWQnKTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgb3hJbnB1dCA9IGNhcmQucXVlcnlTZWxlY3RvcignW2RhdGEtcm9sZT1cIm94XCJdJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICAgIGNvbnN0IG95SW5wdXQgPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXJvbGU9XCJveVwiXScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgICBjb25zdCBleHBJbnB1dCA9IGNhcmQucXVlcnlTZWxlY3RvcignW2RhdGEtcm9sZT1cImV4cFwiXScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgICBjb25zdCBveFZhbCA9IGNhcmQucXVlcnlTZWxlY3RvcignW2RhdGEtcm9sZT1cIm94LXZhbFwiXScpIGFzIEhUTUxFbGVtZW50O1xuICAgICAgY29uc3Qgb3lWYWwgPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXJvbGU9XCJveS12YWxcIl0nKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGNvbnN0IGV4cFZhbCA9IGNhcmQucXVlcnlTZWxlY3RvcignW2RhdGEtcm9sZT1cImV4cC12YWxcIl0nKSBhcyBIVE1MRWxlbWVudDtcblxuICAgICAgb3hJbnB1dC52YWx1ZSA9IFN0cmluZyhzdC5vZmZzZXRYKTtcbiAgICAgIG95SW5wdXQudmFsdWUgPSBTdHJpbmcoc3Qub2Zmc2V0WSk7XG4gICAgICBleHBJbnB1dC52YWx1ZSA9IHN0LmV4cG9zdXJlLnRvRml4ZWQoMik7XG4gICAgICBveFZhbC50ZXh0Q29udGVudCA9IGAke3N0Lm9mZnNldFggPiAwID8gJysnIDogJyd9JHtzdC5vZmZzZXRYfSBweGA7XG4gICAgICBveVZhbC50ZXh0Q29udGVudCA9IGAke3N0Lm9mZnNldFkgPiAwID8gJysnIDogJyd9JHtzdC5vZmZzZXRZfSBweGA7XG4gICAgICBleHBWYWwudGV4dENvbnRlbnQgPSBgJHtzdC5leHBvc3VyZS50b0ZpeGVkKDIpfVx1MDBEN2A7XG5cbiAgICAgIG94VmFsLmNsYXNzTGlzdC50b2dnbGUoJ29rJywgTWF0aC5hYnMoc3Qub2Zmc2V0WCkgPD0gTE9DS19QT1NfVE9MKTtcbiAgICAgIG95VmFsLmNsYXNzTGlzdC50b2dnbGUoJ29rJywgTWF0aC5hYnMoc3Qub2Zmc2V0WSkgPD0gTE9DS19QT1NfVE9MKTtcbiAgICAgIGV4cFZhbC5jbGFzc0xpc3QudG9nZ2xlKCdvaycsIE1hdGguYWJzKHN0LmV4cG9zdXJlIC0gY2ZnLnRhcmdldEV4cG9zdXJlKSA8PSBMT0NLX0VYUF9UT0wpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnR1dC1oaWdobGlnaHQnKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgndHV0LWhpZ2hsaWdodCcpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclR1dG9yaWFsSGlnaGxpZ2h0cygpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubWlzc2lvbkluZGV4ICE9PSAwIHx8IHRoaXMudHV0b3JpYWxTdGVwIDwgMCB8fCB0aGlzLnR1dG9yaWFsU3RlcCA+PSBNSVNTSU9OMV9UVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc3RlcCA9IE1JU1NJT04xX1RVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICB0aGlzLnR1dFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgdGhpcy50dXRIaW50LnRleHRDb250ZW50ID0gc3RlcC5hY3Rpb25IaW50O1xuICAgIHRoaXMudHV0TmV4dEJ0bi50ZXh0Q29udGVudCA9IHRoaXMudHV0b3JpYWxTdGVwID09PSBNSVNTSU9OMV9UVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0RvbmUnIDogJ05leHQnO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCB0YXJnZXQgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKHN0ZXAuaGlnaGxpZ2h0U2VsZWN0b3IpO1xuICAgIGlmICh0YXJnZXQpIHRhcmdldC5jbGFzc0xpc3QuYWRkKCd0dXQtaGlnaGxpZ2h0Jyk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCBNSVNTSU9OMV9UVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCsrO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlclR1dG9yaWFsKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db25jZXB0TW9kYWwoY2FyZDogQ29uY2VwdENhcmQpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRCYWRnZS50ZXh0Q29udGVudCA9IGNhcmQuYmFkZ2U7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBjYXJkLnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBjYXJkLmJvZHk7XG4gICAgdGhpcy5jb25jZXB0VGlwLnRleHRDb250ZW50ID0gYExhYiBUaXA6ICR7Y2FyZC50aXB9YDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHN1Ym1pdENhbGlicmF0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm92ZXJhbGxBY2N1cmFjeSA8IDc1KSByZXR1cm47XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDaGltZSgpO1xuICAgIHRoaXMuY29tcG9zaXRvci50cmlnZ2VyTG9ja1B1bHNlKCcjNGVmMmExJyk7XG5cbiAgICBpZiAodGhpcy5taXNzaW9uSW5kZXggPT09IDApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgICB0aGlzLnJlbmRlclR1dG9yaWFsKCk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNHb2xkID0gdGhpcy5vdmVyYWxsQWNjdXJhY3kgPj0gOTA7XG4gICAgY29uc3QgYmFzZVBvaW50cyA9IHRoaXMub3ZlcmFsbEFjY3VyYWN5ICogMTA7XG4gICAgY29uc3QgZ29sZEJvbnVzID0gaXNHb2xkID8gMzUwIDogMDtcbiAgICBjb25zdCBlYXJuZWQgPSBiYXNlUG9pbnRzICsgZ29sZEJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgIHRoaXMuc2NvcmVWYWx1ZUVsLnRleHRDb250ZW50ID0gdGhpcy5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuXG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZE1pc3Npb25zLmluY2x1ZGVzKG1pc3Npb24uaWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZE1pc3Npb25zLnB1c2gobWlzc2lvbi5pZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEuYmVzdEFjY3VyYWN5W21pc3Npb24uaWRdID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RBY2N1cmFjeVttaXNzaW9uLmlkXSB8fCAwLFxuICAgICAgdGhpcy5vdmVyYWxsQWNjdXJhY3ksXG4gICAgKTtcbiAgICBpZiAoaXNHb2xkICYmICF0aGlzLnNhdmVEYXRhLnVubG9ja2VkVHJpdmlhLmluY2x1ZGVzKG1pc3Npb24uaWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkVHJpdmlhLnB1c2gobWlzc2lvbi5pZCk7XG4gICAgfVxuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB0aGlzLnJlbmRlck1pc3Npb25UYWJzKCk7XG4gICAgdGhpcy51cGRhdGVUcml2aWFCYWRnZSgpO1xuXG4gICAgLy8gUG9wdWxhdGUgUmVzdWx0IE1vZGFsXG4gICAgdGhpcy5yZXN1bHRCYWRnZS50ZXh0Q29udGVudCA9IGlzR29sZCA/ICdHT0xEIENBTElCUkFUSU9OIEFDSElFVkVEJyA6ICdDQUxJQlJBVElPTiBDT01QTEVURSc7XG4gICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IGAke21pc3Npb24ucGxhbmV0TmFtZX0gQ2FsaWJyYXRlZCFgO1xuICAgIHRoaXMucmVzdWx0QWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHt0aGlzLm92ZXJhbGxBY2N1cmFjeX0lYDtcbiAgICB0aGlzLnJlc3VsdFBvaW50cy50ZXh0Q29udGVudCA9IGArJHtlYXJuZWQudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgIHRoaXMucmVzdWx0UmF0aW5nLnRleHRDb250ZW50ID0gaXNHb2xkID8gJ0dPTEQgXHUyNjA1JyA6ICdQQVNTJztcblxuICAgIGlmIChpc0dvbGQpIHtcbiAgICAgIHRoaXMucmVzdWx0VHJpdmlhSW1nLnNyYyA9IG1pc3Npb24udHJpdmlhLmltYWdlUGF0aDtcbiAgICAgIHRoaXMucmVzdWx0VHJpdmlhVGl0bGUudGV4dENvbnRlbnQgPSBtaXNzaW9uLnRyaXZpYS50aXRsZTtcbiAgICAgIHRoaXMucmVzdWx0VHJpdmlhRmFjdHMuaW5uZXJIVE1MID0gbWlzc2lvbi50cml2aWEuZmFjdHMubWFwKChmKSA9PiBgPGxpPiR7Zn08L2xpPmApLmpvaW4oJycpO1xuICAgICAgdGhpcy5yZXN1bHRUcml2aWFOb3RlLnRleHRDb250ZW50ID0gbWlzc2lvbi50cml2aWEucmVhbFdvcmxkTm90ZTtcbiAgICAgIHRoaXMucmVzdWx0VHJpdmlhQm94LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZXN1bHROdWRnZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZXN1bHRUcml2aWFCb3guY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlc3VsdE51ZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMucmVzdWx0TmV4dEJ0bi50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLm1pc3Npb25JbmRleCA8IE1JU1NJT05TLmxlbmd0aCAtIDFcbiAgICAgICAgPyBgTmV4dDogJHtNSVNTSU9OU1t0aGlzLm1pc3Npb25JbmRleCArIDFdLnBsYW5ldE5hbWV9YFxuICAgICAgICA6ICdWaWV3IE9ic2VydmF0b3J5IFJlcG9ydCc7XG5cbiAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2FsbGVyeU1vZGFsKGlzRmluYWxSZXBvcnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tlZENvdW50ID0gdGhpcy5zYXZlRGF0YS51bmxvY2tlZFRyaXZpYS5sZW5ndGg7XG4gICAgdGhpcy5nYWxsZXJ5QmFkZ2UudGV4dENvbnRlbnQgPSBpc0ZpbmFsUmVwb3J0ID8gJ0FMTCBNSVNTSU9OUyBDT01QTEVURScgOiAnT0JTRVJWQVRPUlkgQVJDSElWRSc7XG4gICAgdGhpcy5nYWxsZXJ5VGl0bGUudGV4dENvbnRlbnQgPSBpc0ZpbmFsUmVwb3J0XG4gICAgICA/IGBPYnNlcnZhdG9yeSBSZXBvcnQgXHUwMEI3IFNjb3JlICR7dGhpcy5zY29yZS50b0xvY2FsZVN0cmluZygpfWBcbiAgICAgIDogJ1VubG9ja2VkIFBsYW5ldGFyeSBTY2llbmNlIFRyaXZpYSc7XG4gICAgdGhpcy5nYWxsZXJ5U3VtbWFyeS50ZXh0Q29udGVudCA9IGlzRmluYWxSZXBvcnRcbiAgICAgID8gYE91dHN0YW5kaW5nIHdvcmssIFBsYW5ldGFyeSBTY2llbnRpc3QhIFlvdSBjYWxpYnJhdGVkIGdhcyBnaWFudCBmaWx0ZXIgY2hhbm5lbHMgYWNyb3NzIHRoZSBvdXRlciBTb2xhciBTeXN0ZW0gYW5kIHVubG9ja2VkICR7dW5sb2NrZWRDb3VudH0gb2YgMyBTY2llbmNlIFRyaXZpYSBDYXJkcy5gXG4gICAgICA6IGBFYXJuIDkwJSsgR29sZCBDYWxpYnJhdGlvbiBvbiBlYWNoIHBsYW5ldCB0byB1bmxvY2sgaXRzIGlsbHVzdHJhdGVkIGF0bW9zcGhlcmljIGNoZW1pc3RyeSBmYWN0IGNhcmQgKCR7dW5sb2NrZWRDb3VudH0vMyB1bmxvY2tlZCkuYDtcblxuICAgIHRoaXMuZ2FsbGVyeUdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtIG9mIE1JU1NJT05TKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRUcml2aWEuaW5jbHVkZXMobS5pZCk7XG4gICAgICBjb25zdCBiZXN0ID0gdGhpcy5zYXZlRGF0YS5iZXN0QWNjdXJhY3lbbS5pZF0gfHwgMDtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gYGdhbGxlcnktaXRlbSAke3VubG9ja2VkID8gJycgOiAnbG9ja2VkJ31gO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSB1bmxvY2tlZFxuICAgICAgICA/IGA8aW1nIHNyYz1cIiR7bS50cml2aWEuaW1hZ2VQYXRofVwiIGFsdD1cIiR7bS5wbGFuZXROYW1lfSBpbGx1c3RyYXRpb25cIiAvPlxuICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2FsbGVyeS1pdGVtLWJvZHlcIj5cbiAgICAgICAgICAgICA8aDQ+JHttLnBsYW5ldE5hbWV9OiAke20udHJpdmlhLnRpdGxlfTwvaDQ+XG4gICAgICAgICAgICAgPHA+JHttLnRyaXZpYS5mYWN0c1swXX08L3A+XG4gICAgICAgICAgICAgPHAgc3R5bGU9XCJjb2xvcjp2YXIoLS1hY2NlbnQtZ3JlZW4pO21hcmdpbjo0cHggMCAwO1wiPkJlc3QgQWNjdXJhY3k6ICR7YmVzdH0lPC9wPlxuICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgIDogYDxkaXYgY2xhc3M9XCJnYWxsZXJ5LWl0ZW0tYm9keVwiIHN0eWxlPVwicGFkZGluZzoxOHB4IDEycHg7XCI+XG4gICAgICAgICAgICAgPGg0PiR7bS5wbGFuZXROYW1lfSAoTG9ja2VkKTwvaDQ+XG4gICAgICAgICAgICAgPHA+Q2FsaWJyYXRlICR7bS5wbGFuZXROYW1lfSB0byA5MCUrIGFjY3VyYWN5IHRvIHVubG9jayB0aGlzIGF0bW9zcGhlcmljIHNjaWVuY2UgY2FyZC48L3A+XG4gICAgICAgICAgICAgPHAgc3R5bGU9XCJjb2xvcjp2YXIoLS10ZXh0LWRpbSk7bWFyZ2luOjRweCAwIDA7XCI+QmVzdCBBY2N1cmFjeTogJHtiZXN0fSU8L3A+XG4gICAgICAgICAgIDwvZGl2PmA7XG4gICAgICB0aGlzLmdhbGxlcnlHcmlkLmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH1cblxuICAgIHRoaXMuZ2FsbGVyeVJlc3RhcnRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzRmluYWxSZXBvcnQpO1xuICAgIHRoaXMuZ2FsbGVyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUcml2aWFCYWRnZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRyaXZpYUNvdW50RWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNhdmVEYXRhLnVubG9ja2VkVHJpdmlhLmxlbmd0aH0vJHtNSVNTSU9OUy5sZW5ndGh9YDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8PSAwIHx8IHJlY3QuaGVpZ2h0IDw9IDApIHJldHVybjtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCB0YXJnZXRXID0gTWF0aC5yb3VuZChyZWN0LndpZHRoICogZHByKTtcbiAgICBjb25zdCB0YXJnZXRIID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCAqIGRwcik7XG4gICAgaWYgKHRoaXMuY2FudmFzLndpZHRoICE9PSB0YXJnZXRXIHx8IHRoaXMuY2FudmFzLmhlaWdodCAhPT0gdGFyZ2V0SCkge1xuICAgICAgdGhpcy5jYW52YXMud2lkdGggPSB0YXJnZXRXO1xuICAgICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gdGFyZ2V0SDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IGdwID0gcGFkc1swXTtcbiAgICBpZiAoIWdwKSByZXR1cm47XG5cbiAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZ2FtZXBhZENvb2xkb3duIC0gZHQpO1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IGNoID0gdGhpcy5jaGFubmVscy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLnNlbGVjdGVkQ2hhbm5lbElkKTtcbiAgICBpZiAoIWNoKSByZXR1cm47XG5cbiAgICBjb25zdCBheCA9IGdwLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBheSA9IGdwLmF4ZXNbMV0gPz8gMDtcbiAgICBpZiAoTWF0aC5hYnMoYXgpID4gMC4zNSB8fCBNYXRoLmFicyhheSkgPiAwLjM1KSB7XG4gICAgICBjaC5vZmZzZXRYID0gdGhpcy5jbGFtcChjaC5vZmZzZXRYICsgKGF4ID4gMC4zNSA/IDEgOiBheCA8IC0wLjM1ID8gLTEgOiAwKSwgLU1BWF9PRkZTRVQsIE1BWF9PRkZTRVQpO1xuICAgICAgY2gub2Zmc2V0WSA9IHRoaXMuY2xhbXAoY2gub2Zmc2V0WSArIChheSA+IDAuMzUgPyAxIDogYXkgPCAtMC4zNSA/IC0xIDogMCksIC1NQVhfT0ZGU0VULCBNQVhfT0ZGU0VUKTtcbiAgICAgIHRoaXMub25DaGFubmVsQ2hhbmdlZChjaC5pZCk7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMDg7XG4gICAgfSBlbHNlIGlmIChncC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMub3ZlcmFsbEFjY3VyYWN5ID49IDc1KSB7XG4gICAgICB0aGlzLnN1Ym1pdENhbGlicmF0aW9uKCk7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMzU7XG4gICAgfSBlbHNlIGlmIChncC5idXR0b25zWzJdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLnRvZ2dsZUJsaW5rKCk7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jb21wb3NpdG9yLnN0ZXAoZHQpO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuICAgIHRoaXMuY29tcG9zaXRvci5yZW5kZXJWaWV3cG9ydChcbiAgICAgIHRoaXMuY2FudmFzLFxuICAgICAgdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpLFxuICAgICAgdGhpcy5jaGFubmVscyxcbiAgICAgIHRoaXMubW9kZSxcbiAgICAgIHRoaXMuYmxpbmtpbmcsXG4gICAgICB0aGlzLnNlbGVjdGVkQ2hhbm5lbElkLFxuICAgICAgdGhpcy5vdmVyYWxsQWNjdXJhY3ksXG4gICAgICB0aGlzLnNob3dSZXRpY2xlICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSB0aGlzLmxhc3RSYWZUaW1lKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gbm93O1xuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIH1cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdiA8IG1pbiA/IG1pbiA6IHYgPiBtYXggPyBtYXggOiB2O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgbSA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICBjb25zdCBzZWwgPSB0aGlzLmNoYW5uZWxzLmZpbmQoKGMpID0+IGMuaWQgPT09IHRoaXMuc2VsZWN0ZWRDaGFubmVsSWQpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBtaXNzaW9uSW5kZXg6IHRoaXMubWlzc2lvbkluZGV4LFxuICAgICAgbWlzc2lvbklkOiBtLmlkLFxuICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgYWNjdXJhY3k6IHRoaXMub3ZlcmFsbEFjY3VyYWN5LFxuICAgICAgYmxpbmtpbmc6IHRoaXMuYmxpbmtpbmcsXG4gICAgICBzZWxlY3RlZENoYW5uZWxJZDogdGhpcy5zZWxlY3RlZENoYW5uZWxJZCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBjb21wbGV0ZWRNaXNzaW9uczogWy4uLnRoaXMuc2F2ZURhdGEuY29tcGxldGVkTWlzc2lvbnNdLFxuICAgICAgdW5sb2NrZWRUcml2aWE6IFsuLi50aGlzLnNhdmVEYXRhLnVubG9ja2VkVHJpdmlhXSxcbiAgICAgIHBsYXllcjogeyB4OiBzZWw/Lm9mZnNldFggPz8gMCwgeTogc2VsPy5vZmZzZXRZID8/IDAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VXaW5kb3dHYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKDEgLyA2MCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb24oaW5kZXg6IG51bWJlcikge1xuICAgICAgICBpZiAoc2VsZi5zY3JlZW4gPT09ICd0aXRsZScpIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICAgIHNlbGYubG9hZE1pc3Npb24oaW5kZXgsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBhdXRvQ2FsaWJyYXRlRm9yVGVzdCgpIHtcbiAgICAgICAgY29uc3QgbSA9IHNlbGYuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICAgICAgc2VsZi5tb2RlID0gbS50YXJnZXRNb2RlO1xuICAgICAgICBzZWxmLnJlbmRlck1vZGVVSSgpO1xuICAgICAgICBmb3IgKGNvbnN0IGNmZyBvZiBtLmNoYW5uZWxzKSB7XG4gICAgICAgICAgY29uc3Qgc3QgPSBzZWxmLmNoYW5uZWxzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNmZy5pZCk7XG4gICAgICAgICAgaWYgKHN0KSB7XG4gICAgICAgICAgICBzdC5lbmFibGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHN0Lm9mZnNldFggPSBjZmcudGFyZ2V0T2Zmc2V0WDtcbiAgICAgICAgICAgIHN0Lm9mZnNldFkgPSBjZmcudGFyZ2V0T2Zmc2V0WTtcbiAgICAgICAgICAgIHN0LmV4cG9zdXJlID0gY2ZnLnRhcmdldEV4cG9zdXJlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlY29tcHV0ZUFjY3VyYWN5KHRydWUpO1xuICAgICAgICBzZWxmLnN5bmNDaGFubmVsQ2FyZHNVSSgpO1xuICAgICAgfSxcbiAgICAgIHN1Ym1pdENhbGlicmF0aW9uKCkge1xuICAgICAgICBzZWxmLnN1Ym1pdENhbGlicmF0aW9uKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuZG9jdW1lbnQuZm9udHM/LnJlYWR5LmZpbmFsbHkoKCkgPT4ge1xuICBjb25zdCBhcHAgPSBuZXcgQ29zbWljQ2hhbm5lbE1peGVyKCk7XG4gIGFwcC5pbml0KCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFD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
