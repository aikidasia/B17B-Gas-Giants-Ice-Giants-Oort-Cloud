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
  var SFX_TRACKS = {
    bgm: "assets/audio/pluto_ambient.mp3",
    chime: "assets/audio/docent_chime.wav",
    click: "assets/audio/ui_click.wav",
    tick: "assets/audio/slider_tick.wav",
    lock: "assets/audio/scan_lock.wav",
    freeze: "assets/audio/freeze_alert.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "pluto_heart_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async initAndUnlock() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load(SFX_TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.04, minGapMs: 40 });
    }
    playTick() {
      this.audio.playSfx("tick", { volume: 0.38, jitter: 0.06, minGapMs: 65 });
    }
    playDocentChime() {
      this.audio.playSfx("chime", { volume: 0.85, minGapMs: 180 });
    }
    playScanLock() {
      this.audio.playSfx("lock", { volume: 0.75, minGapMs: 150 });
    }
    playFreezeAlert() {
      this.audio.playSfx("freeze", { volume: 0.85, minGapMs: 500 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/data/education.ts
  var TUTORIAL_STEPS = [
    {
      kicker: "Step 1 of 3 \u2022 Mission Welcome",
      title: "Welcome, Planetary Geologist!",
      body: "Scientists once expected Pluto to be a frozen, cratered, geologically dead world. Instead, the 2015 flyby revealed a bright ivory heart called Sputnik Planitia \u2014 a vast basin of slowly churning nitrogen glaciers!",
      term: "Sputnik Planitia",
      definition: "A 1,000-kilometer-wide basin forming the left lobe of Pluto\u2019s heart, filled with soft, slowly overturning solid nitrogen ice."
    },
    {
      kicker: "Step 2 of 3 \u2022 Keep the Heart Beating",
      title: "Balance the Convection Sliders",
      body: "Use the three geology sliders to tune Internal Heat Flux, Nitrogen Ice Depth, and Sublimation Rate into the active green zone. When cells stabilize, you unlock Docent Field Logs! Careful: if heat drops too low or stalls for too long, a Glacial Freeze will lock the heart.",
      term: "Convection Cell",
      definition: "A slow thermal loop where warmer ice rises in the center of a polygon, spreads outward, cools, and sinks along the edges \u2014 like a giant planetary lava lamp."
    },
    {
      kicker: "Step 3 of 3 \u2022 Three Science Instruments",
      title: "Explore All Three Lab Modes",
      body: "Switch tabs anytime between (1) Convection Cells, (2) Charon\u2019s Barycenter Orbit Mapper, and (3) the Blue Tholin Haze Decoder. You can also drag the floating water-ice mountains, drag Charon in orbit, and scan Pluto\u2019s glowing blue sky!",
      term: "Docent Field Logs",
      definition: "Collect all 8 real-world planetary geology logs by completing discoveries across all three lab instruments."
    }
  ];
  var CONCEPT_BRIEFINGS = {
    convection: {
      id: "convection",
      kicker: "Instrument 1 \u2022 Surface Geology",
      title: "Nitrogen-Ice Convection Cells",
      body: "At -230\xB0C, solid nitrogen behaves like soft putty. Gentle heat from Pluto\u2019s rocky core warms the bottom of the 4-km-thick glacier, making warm nitrogen rise in the center of giant polygons and sink at the edges.",
      term: "Sublimation",
      definition: "When a solid turns directly into gas (skipping the liquid phase), or freezes straight from gas back into frost on Pluto\u2019s icy plains.",
      buttonLabel: "Start Mapping Cells"
    },
    mountains: {
      id: "mountains",
      kicker: "Geology Discovery \u2022 Buoyancy",
      title: "Floating 3-km Water-Ice Mountains",
      body: "You moved a water-ice mountain block! At Pluto\u2019s frigid temperatures, ordinary water ice (H\u2082O) is as hard as granite rock \u2014 yet it is less dense than solid nitrogen ice, so entire 3-km mountain ranges float and drift like icebergs!",
      term: "Buoyancy",
      definition: "The upward force that makes a less-dense material (water-ice mountains) float on top of a denser material (solid nitrogen glaciers).",
      buttonLabel: "Keep Exploring"
    },
    barycenter: {
      id: "barycenter",
      kicker: "Instrument 2 \u2022 Orbital Mechanics",
      title: "Charon & The Binary Barycenter",
      body: "Charon is half as wide as Pluto \u2014 huge for a moon! Drag Charon or slide the distance and mass controls to locate the barycenter (shared balance point). Notice how the barycenter moves completely OUTSIDE Pluto\u2019s surface!",
      term: "Barycenter",
      definition: "The center of mass that two objects in space orbit around. Because Pluto and Charon\u2019s barycenter sits in empty space between them, many scientists call them a binary planet system.",
      buttonLabel: "Map the Orbit"
    },
    atmosphere: {
      id: "atmosphere",
      kicker: "Instrument 3 \u2022 Atmospheric Spectrometer",
      title: "Pluto\u2019s Layered Blue Tholin Haze",
      body: "Even though Pluto\u2019s air is 100,000 times thinner than Earth\u2019s, sunlight reveals ~20 delicate pale-blue haze layers! Slide the Altitude Scanner and UV Filter (or drag directly on the sky) to decode all three atmospheric layers.",
      term: "Tholins",
      definition: "Complex organic molecules created when ultraviolet sunlight breaks apart nitrogen and methane gas. Tiny tholin particles scatter blue light in the sky and settle as rust-red snow on the ground!",
      buttonLabel: "Scan the Haze"
    }
  };
  var FIELD_LOGS = [
    {
      id: "log_heart_convection",
      title: "The Beating Nitrogen Heart",
      mode: "convection",
      unlockHint: "Stabilize your first nitrogen-ice convection cell in Sputnik Planitia.",
      fact: "Sputnik Planitia\u2019s polygonal cells are 20\u201340 km wide. Warm solid nitrogen slowly rises in each cell\u2019s center and sinks along its margins, completing one full overturn every ~500,000 years.",
      vocabTerm: "Solid-State Convection",
      vocabDef: "Slow churning motion inside a solid material heated from below, without ever melting into a liquid."
    },
    {
      id: "log_no_craters",
      title: "Pluto\u2019s Crater Eraser",
      mode: "convection",
      unlockHint: "Stabilize 3 convection cells in Sputnik Planitia.",
      fact: "Scientists counted zero impact craters on Sputnik Planitia! That proves the surface is geologically young (under 10 million years old), constantly erased and renewed by convecting nitrogen ice.",
      vocabTerm: "Resurfacing",
      vocabDef: "Geological activity like glaciers, volcanoes, or convection that wipes away old craters and creates fresh terrain."
    },
    {
      id: "log_ice_mountains",
      title: "Floating Water-Ice Mountains",
      mode: "convection",
      unlockHint: "Drag or inspect a floating 3-km water-ice mountain block on the heart.",
      fact: "Al-Idrisi and Norgay Montes rise 3\u20135 km high \u2014 as tall as the Rocky Mountains! Made of rock-hard water ice, they are less dense than nitrogen ice, so convecting glaciers push them into floating coastal ranges.",
      vocabTerm: "Water-Ice Bedrock",
      vocabDef: "At -230\xB0C, frozen water is as rigid as stone and forms Pluto\u2019s crust and towering mountain chains."
    },
    {
      id: "log_sublimation_breath",
      title: "Pluto\u2019s Seasonal Breath",
      mode: "convection",
      unlockHint: "Stabilize all 7 convection cells across Sputnik Planitia.",
      fact: "As Pluto orbits the Sun over 248 Earth years, sunlight warms Sputnik Planitia enough to sublimate nitrogen ice into thin atmosphere, which later refreezes as bright ivory frost across the basin.",
      vocabTerm: "Thermal Equilibrium",
      vocabDef: "A steady balance between incoming heat, internal warmth, and surface cooling that keeps geological cycles active."
    },
    {
      id: "log_barycenter_outside",
      title: "The Binary Planet Dance",
      mode: "barycenter",
      unlockHint: "Move the barycenter outside Pluto\u2019s 1,188 km radius in the Barycenter Mapper.",
      fact: "Charon has 12.2% of Pluto\u2019s mass \u2014 about 10\xD7 heavier relative to its planet than Earth\u2019s Moon! That pulls their shared barycenter ~960 km above Pluto\u2019s surface into open space.",
      vocabTerm: "Binary System",
      vocabDef: "Two worlds that orbit a shared center of mass located outside both bodies."
    },
    {
      id: "log_tidal_lock",
      title: "Face-to-Face Forever",
      mode: "barycenter",
      unlockHint: "Calibrate Pluto\u2013Charon to real orbital values (~19,600 km & ~12% mass) and lock the survey.",
      fact: "Pluto and Charon are mutually tidally locked: both spin once every 6.39 Earth days. If you stood on Sputnik Planitia, Charon would hang motionless in the exact same spot in the sky forever!",
      vocabTerm: "Tidal Locking",
      vocabDef: "When gravity synchronizes a world\u2019s rotation period with its orbital period so the same side always faces its partner."
    },
    {
      id: "log_blue_haze",
      title: "20 Layers of Blue Tholin Haze",
      mode: "atmosphere",
      unlockHint: "Decode the Stratospheric Blue Tholin Haze band in the Haze Decoder.",
      fact: "Backlit by the distant Sun, Pluto glows with a striking pale-blue ring made of ~20 thin haze layers stretching 200 km high. Tiny tholin particles scatter blue sunlight just like Earth\u2019s nitrogen sky.",
      vocabTerm: "Rayleigh Scattering",
      vocabDef: "The way tiny gas molecules and haze particles scatter short blue wavelengths of sunlight more strongly than red light."
    },
    {
      id: "log_rust_snow",
      title: "Rust-Red Tholin Snow",
      mode: "atmosphere",
      unlockHint: "Decode all 3 atmospheric layers in the Blue Haze Decoder.",
      fact: "As tholin haze particles clump together and grow heavier, they gently snow down onto Pluto\u2019s surface \u2014 painting dark equatorial regions like Cthulhu Macula a deep rust-red color!",
      vocabTerm: "Photochemistry",
      vocabDef: "Chemical reactions powered by sunlight, such as UV rays transforming methane gas into reddish organic tholins."
    }
  ];

  // src/sim/atmosphere.ts
  function createInitialAtmosphereState() {
    const layers = [
      {
        id: "troposphere",
        name: "N\u2082 / CH\u2084 Troposphere",
        altMin: 8,
        altMax: 42,
        uvMin: 330,
        uvMax: 430,
        color: "#D8EEFF",
        decoded: false,
        scanProgress: 0,
        summary: "Thin nitrogen-methane mist fed by daily sublimation from Sputnik Planitia."
      },
      {
        id: "tholin_haze",
        name: "Blue Tholin Haze Strata",
        altMin: 55,
        altMax: 120,
        uvMin: 220,
        uvMax: 310,
        color: "#7CC6FE",
        decoded: false,
        scanProgress: 0,
        summary: "~20 layered organic haze bands scattering pale-blue sunlight across Pluto\u2019s limb."
      },
      {
        id: "exosphere",
        name: "Escaping Upper Exosphere",
        altMin: 135,
        altMax: 192,
        uvMin: 155,
        uvMax: 230,
        color: "#5B9BE6",
        decoded: false,
        scanProgress: 0,
        summary: "UV-warmed upper gas gently escaping into space while heavy tholins snow downward."
      }
    ];
    return {
      altitudeKm: 85,
      uvFilterNm: 265,
      activeLayerId: "tholin_haze",
      layers
    };
  }
  function getAlignedLayer(state) {
    for (const layer of state.layers) {
      const altMatch = state.altitudeKm >= layer.altMin && state.altitudeKm <= layer.altMax;
      const uvMatch = state.uvFilterNm >= layer.uvMin && state.uvFilterNm <= layer.uvMax;
      if (altMatch && uvMatch) return layer;
    }
    return null;
  }
  function stepAtmosphere(state, dt, onLayerDecoded) {
    const aligned = getAlignedLayer(state);
    state.activeLayerId = aligned ? aligned.id : null;
    for (const layer of state.layers) {
      if (layer.decoded) {
        layer.scanProgress = 100;
        continue;
      }
      if (aligned && aligned.id === layer.id) {
        layer.scanProgress = Math.min(100, layer.scanProgress + 42 * dt);
        if (layer.scanProgress >= 100) {
          layer.decoded = true;
          const allDecoded = state.layers.every((l) => l.decoded);
          onLayerDecoded(layer, allDecoded);
        }
      } else {
        layer.scanProgress = Math.max(0, layer.scanProgress - 18 * dt);
      }
    }
  }
  function renderAtmosphereScene(ctx, vp, state, time) {
    const cx = vp.x + vp.w * 0.5;
    const horizonR = Math.max(vp.w, vp.h) * 1.15;
    const horizonCy = vp.y + vp.h * 0.8 + horizonR;
    const skyHeight = vp.h * 0.62;
    const altToY = (altKm) => vp.y + vp.h * 0.8 - altKm / 200 * skyHeight;
    ctx.save();
    const atmGrad = ctx.createRadialGradient(
      cx,
      horizonCy,
      horizonR,
      cx,
      horizonCy,
      horizonR + skyHeight * 1.12
    );
    atmGrad.addColorStop(0, "rgba(168, 220, 255, 0.58)");
    atmGrad.addColorStop(0.28, "rgba(124, 198, 254, 0.34)");
    atmGrad.addColorStop(0.65, "rgba(72, 136, 212, 0.14)");
    atmGrad.addColorStop(1, "rgba(7, 11, 20, 0)");
    ctx.fillStyle = atmGrad;
    ctx.beginPath();
    ctx.arc(cx, horizonCy, horizonR + skyHeight * 1.12, Math.PI * 1.1, Math.PI * 1.9);
    ctx.lineTo(cx, horizonCy);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 18; i++) {
      const alt = 12 + i * 10.2;
      const r = horizonR + alt / 200 * skyHeight;
      const shimmer = 0.08 + 0.08 * Math.sin(time * 1.2 + i * 0.7);
      const inTholinBand = alt >= 50 && alt <= 125;
      ctx.beginPath();
      ctx.arc(cx, horizonCy, r, Math.PI * 1.22, Math.PI * 1.78);
      ctx.strokeStyle = inTholinBand ? `rgba(168, 220, 255, ${(0.24 + shimmer).toFixed(3)})` : `rgba(124, 198, 254, ${(0.12 + shimmer * 0.6).toFixed(3)})`;
      ctx.lineWidth = inTholinBand ? 2 : 1.1;
      ctx.stroke();
    }
    for (let i = 0; i < 28; i++) {
      const seed = i * 19.37;
      const px = vp.x + ((Math.sin(seed) * 0.5 + 0.5) * 0.8 + 0.1) * vp.w;
      const fallProg = ((time * 0.06 + i % 7 * 0.14) % 1 + 1) % 1;
      const py = altToY(185 - fallProg * 175);
      ctx.fillStyle = fallProg > 0.65 ? "rgba(184, 83, 50, 0.65)" : "rgba(168, 220, 255, 0.68)";
      ctx.beginPath();
      ctx.arc(px + Math.sin(time + seed) * 6, py, fallProg > 0.65 ? 2.2 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    const surfGrad = ctx.createRadialGradient(cx, horizonCy - horizonR * 0.02, horizonR * 0.9, cx, horizonCy, horizonR);
    surfGrad.addColorStop(0, "#4E1F17");
    surfGrad.addColorStop(0.75, "#8C3B2B");
    surfGrad.addColorStop(0.96, "#B85332");
    surfGrad.addColorStop(1, "#F4EFE6");
    ctx.fillStyle = surfGrad;
    ctx.beginPath();
    ctx.arc(cx, horizonCy, horizonR, Math.PI * 1.15, Math.PI * 1.85);
    ctx.lineTo(vp.x + vp.w, vp.y + vp.h);
    ctx.lineTo(vp.x, vp.y + vp.h);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, horizonCy, horizonR, Math.PI * 1.18, Math.PI * 1.82);
    ctx.strokeStyle = "#A8DCFF";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (const layer of state.layers) {
      const yMid = altToY((layer.altMin + layer.altMax) * 0.5);
      const isAligned = state.activeLayerId === layer.id;
      ctx.save();
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.textAlign = "left";
      const lx = vp.x + 18;
      ctx.fillStyle = layer.decoded ? "#6FE3B0" : isAligned ? "#FAF6EE" : "rgba(168, 220, 255, 0.72)";
      const label = `${layer.decoded ? "\u2713 " : ""}${layer.name} (${layer.altMin}-${layer.altMax} km)`;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = "rgba(7, 11, 20, 0.74)";
      ctx.beginPath();
      ctx.roundRect(lx - 6, yMid - 10, tw + 12, 18, 5);
      ctx.fill();
      ctx.fillStyle = layer.decoded ? "#6FE3B0" : isAligned ? "#FAF6EE" : "#A8DCFF";
      ctx.fillText(label, lx, yMid + 3);
      ctx.restore();
    }
    const scanY = altToY(state.altitudeKm);
    const aligned = getAlignedLayer(state);
    const beamColor = aligned ? "#6FE3B0" : "#7CC6FE";
    ctx.beginPath();
    ctx.moveTo(vp.x + 12, scanY);
    ctx.lineTo(vp.x + vp.w - 12, scanY);
    ctx.strokeStyle = beamColor;
    ctx.lineWidth = aligned ? 2.6 : 1.6;
    ctx.setLineDash(aligned ? [] : [8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    const reticleText = aligned ? `SIGNAL LOCKED: ${aligned.name.toUpperCase()} (${Math.round(aligned.scanProgress)}%)` : `SCAN ALT: ${Math.round(state.altitudeKm)} km \u2022 UV: ${Math.round(state.uvFilterNm)} nm`;
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.textAlign = "center";
    const rw = ctx.measureText(reticleText).width;
    ctx.fillStyle = "rgba(7, 11, 20, 0.88)";
    ctx.strokeStyle = beamColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - rw / 2 - 12, scanY - 26, rw + 24, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = aligned ? "#6FE3B0" : "#FAF6EE";
    ctx.fillText(reticleText, cx, scanY - 11);
    ctx.restore();
  }
  function handleAtmospherePointer(py, vp, state) {
    const skyHeight = vp.h * 0.62;
    const horizonY = vp.y + vp.h * 0.8;
    const alt = (horizonY - py) / skyHeight * 200;
    state.altitudeKm = Math.round(Math.max(0, Math.min(200, alt)));
  }

  // src/sim/barycenter.ts
  var PLUTO_RADIUS_KM = 1188;
  var REAL_CHARON_DIST_KM = 19591;
  var REAL_MASS_RATIO_PCT = 12.2;
  function createInitialBarycenterState() {
    const distanceKm = 13500;
    const massRatioPct = 6;
    const barycenterKm = computeBarycenterKm(distanceKm, massRatioPct);
    return {
      distanceKm,
      massRatioPct,
      barycenterKm,
      outsidePluto: barycenterKm > PLUTO_RADIUS_KM,
      orbitAngle: 0.4,
      surveyLocked: false,
      draggingCharon: false
    };
  }
  function computeBarycenterKm(distanceKm, massRatioPct) {
    const q = massRatioPct / 100;
    return distanceKm * (q / (1 + q));
  }
  function isRealSurveyCalibrated(state) {
    return Math.abs(state.distanceKm - REAL_CHARON_DIST_KM) <= 2800 && Math.abs(state.massRatioPct - REAL_MASS_RATIO_PCT) <= 2.6;
  }
  function stepBarycenter(state, dt, onUnlockLog) {
    state.barycenterKm = computeBarycenterKm(state.distanceKm, state.massRatioPct);
    state.outsidePluto = state.barycenterKm > PLUTO_RADIUS_KM;
    if (state.outsidePluto) {
      onUnlockLog("log_barycenter_outside");
    }
    if (!state.draggingCharon) {
      const speed = 0.52 * Math.pow(REAL_CHARON_DIST_KM / Math.max(6e3, state.distanceKm), 0.7);
      state.orbitAngle = (state.orbitAngle + speed * dt) % (Math.PI * 2);
    }
  }
  function getBarycenterLayout(vp, state) {
    const cx = vp.x + vp.w * 0.5;
    const cy = vp.y + vp.h * 0.5;
    const maxSpan = Math.min(vp.w, vp.h) * 0.42;
    const pxPerKm = maxSpan * 1.28 / 26e3;
    const plutoR = Math.max(24, Math.min(44, PLUTO_RADIUS_KM * pxPerKm * 4.2));
    const charonR = Math.max(13, plutoR * Math.pow(state.massRatioPct / 12.2, 0.33) * 0.52);
    const plutoOrbitPx = state.barycenterKm / PLUTO_RADIUS_KM * plutoR;
    const totalSepPx = Math.max(plutoR + charonR + 28, state.distanceKm * pxPerKm);
    const charonOrbitPx = Math.max(totalSepPx - plutoOrbitPx, plutoR + charonR + 14);
    const cos = Math.cos(state.orbitAngle);
    const sin = Math.sin(state.orbitAngle);
    const plutoX = cx - cos * plutoOrbitPx;
    const plutoY = cy - sin * plutoOrbitPx;
    const charonX = cx + cos * charonOrbitPx;
    const charonY = cy + sin * charonOrbitPx;
    return { cx, cy, plutoR, charonR, plutoOrbitPx, charonOrbitPx, plutoX, plutoY, charonX, charonY, pxPerKm };
  }
  function renderBarycenterScene(ctx, vp, state, images) {
    const layout = getBarycenterLayout(vp, state);
    const { cx, cy, plutoR, charonR, plutoOrbitPx, charonOrbitPx, plutoX, plutoY, charonX, charonY } = layout;
    ctx.save();
    ctx.strokeStyle = "rgba(124, 198, 254, 0.09)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, i * Math.min(vp.w, vp.h) * 0.11, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, charonOrbitPx, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(168, 220, 255, 0.42)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(cx, cy, plutoOrbitPx, 0, Math.PI * 2);
    ctx.strokeStyle = state.outsidePluto ? "rgba(111, 227, 176, 0.78)" : "rgba(245, 185, 98, 0.65)";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(plutoX, plutoY);
    ctx.lineTo(charonX, charonY);
    ctx.strokeStyle = "rgba(250, 246, 238, 0.25)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(plutoX, plutoY);
    ctx.rotate(state.orbitAngle);
    if (images.pluto && images.pluto.complete && images.pluto.naturalWidth > 0) {
      ctx.drawImage(images.pluto, -plutoR * 1.1, -plutoR * 1.1, plutoR * 2.2, plutoR * 2.2);
    } else {
      ctx.fillStyle = "#B85332";
      ctx.beginPath();
      ctx.arc(0, 0, plutoR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, plutoR, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(124, 198, 254, 0.7)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(charonX, charonY);
    ctx.rotate(state.orbitAngle + Math.PI);
    if (images.charon && images.charon.complete && images.charon.naturalWidth > 0) {
      ctx.drawImage(images.charon, -charonR * 1.06, -charonR * 1.06, charonR * 2.12, charonR * 2.12);
    } else {
      ctx.fillStyle = "#C9CFD6";
      ctx.beginPath();
      ctx.arc(0, 0, charonR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, charonR + 6, 0, Math.PI * 2);
    ctx.strokeStyle = state.draggingCharon ? "#FAF6EE" : "rgba(124, 198, 254, 0.55)";
    ctx.lineWidth = state.draggingCharon ? 2.5 : 1.4;
    ctx.stroke();
    ctx.restore();
    const crossColor = state.outsidePluto ? "#6FE3B0" : "#F5B962";
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = crossColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(11, 0);
    ctx.moveTo(0, -11);
    ctx.lineTo(0, 11);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = crossColor;
    ctx.fill();
    ctx.restore();
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.textAlign = "center";
    drawTag(ctx, plutoX, plutoY + plutoR + 16, "PLUTO", "#FAF6EE");
    drawTag(ctx, charonX, charonY + charonR + 18, "CHARON (DRAG)", "#A8DCFF");
    drawTag(
      ctx,
      cx,
      cy - 20,
      state.outsidePluto ? "\u2605 BARYCENTER (OUTSIDE PLUTO!)" : "BARYCENTER (INSIDE PLUTO)",
      crossColor
    );
    ctx.restore();
  }
  function drawTag(ctx, x, y, text, color) {
    const w = ctx.measureText(text).width;
    ctx.fillStyle = "rgba(7, 11, 20, 0.8)";
    ctx.beginPath();
    ctx.roundRect(x - w / 2 - 7, y - 11, w + 14, 18, 5);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillText(text, x, y + 2);
  }
  function handleBarycenterPointerDown(px, py, vp, state) {
    const { charonX, charonY, charonR } = getBarycenterLayout(vp, state);
    if (Math.hypot(px - charonX, py - charonY) <= Math.max(36, charonR + 18)) {
      state.draggingCharon = true;
      return true;
    }
    return false;
  }
  function handleBarycenterPointerMove(px, py, vp, state) {
    if (!state.draggingCharon) return false;
    const { cx, cy, pxPerKm } = getBarycenterLayout(vp, state);
    const dx = px - cx;
    const dy = py - cy;
    state.orbitAngle = Math.atan2(dy, dx);
    const distPx = Math.hypot(dx, dy);
    const estKm = Math.round(Math.max(6e3, Math.min(3e4, distPx / pxPerKm)));
    state.distanceKm = estKm;
    state.barycenterKm = computeBarycenterKm(state.distanceKm, state.massRatioPct);
    state.outsidePluto = state.barycenterKm > PLUTO_RADIUS_KM;
    return true;
  }
  function handleBarycenterPointerUp(state) {
    state.draggingCharon = false;
  }

  // src/sim/convection.ts
  function makeHexPolygon(cx, cy, r, sides, seed) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = i / sides * Math.PI * 2 + seed * 0.45;
      const jitter = 0.88 + 0.2 * Math.sin(seed * 3.1 + i * 2.3);
      pts.push({
        x: cx + Math.cos(a) * r * jitter,
        y: cy + Math.sin(a) * r * jitter
      });
    }
    return pts;
  }
  function createInitialConvectionState() {
    const cellSpecs = [
      [-0.28, -0.3, 0.27, 6],
      [0.14, -0.34, 0.25, 6],
      [-0.44, 0.04, 0.26, 6],
      [-0.04, -0.02, 0.28, 7],
      [0.34, -0.02, 0.24, 6],
      [-0.18, 0.34, 0.26, 6],
      [0.16, 0.32, 0.24, 6]
    ];
    const cells = cellSpecs.map(([cx, cy, radius, sides], idx) => ({
      id: idx,
      cx,
      cy,
      radius,
      vertices: makeHexPolygon(cx, cy, radius, sides, idx + 1.2),
      stability: 18 + idx % 3 * 6,
      stabilized: false,
      phase: idx * 0.9,
      tempK: 37.2
    }));
    const mountains = [
      { id: 0, name: "Al-Idrisi Montes", x: -0.52, y: -0.2, vx: 0, vy: 0, scale: 0.92, rot: -0.25, dragging: false },
      { id: 1, name: "Norgay Montes", x: -0.46, y: 0.32, vx: 0, vy: 0, scale: 1, rot: 0.18, dragging: false },
      { id: 2, name: "Hillary Montes", x: -0.56, y: 0.06, vx: 0, vy: 0, scale: 0.82, rot: 0.45, dragging: false },
      { id: 3, name: "Tenzing Montes", x: -0.26, y: 0.56, vx: 0, vy: 0, scale: 0.88, rot: -0.38, dragging: false }
    ];
    return {
      heatFlux: 56,
      iceDepth: 58,
      sublimation: 46,
      health: 72,
      freezeProgress: 0,
      rayleighNumber: 1450,
      stabilizedCount: 0,
      selectedCellId: 3,
      mountainInspected: false,
      cells,
      mountains
    };
  }
  function traceHeartPath(ctx, cx, cy, scale) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + scale * 0.82);
    ctx.bezierCurveTo(
      cx - scale * 0.98,
      cy + scale * 0.38,
      cx - scale * 1.02,
      cy - scale * 0.52,
      cx - scale * 0.42,
      cy - scale * 0.72
    );
    ctx.bezierCurveTo(
      cx - scale * 0.12,
      cy - scale * 0.82,
      cx + scale * 0.02,
      cy - scale * 0.56,
      cx + scale * 0.06,
      cy - scale * 0.46
    );
    ctx.bezierCurveTo(
      cx + scale * 0.2,
      cy - scale * 0.78,
      cx + scale * 0.84,
      cy - scale * 0.7,
      cx + scale * 0.78,
      cy - scale * 0.1
    );
    ctx.bezierCurveTo(
      cx + scale * 0.74,
      cy + scale * 0.36,
      cx + scale * 0.34,
      cy + scale * 0.66,
      cx,
      cy + scale * 0.82
    );
    ctx.closePath();
  }
  function stepConvection(state, dt, time, cb, isPlaying) {
    const heatScore = 1 - Math.min(1, Math.abs(state.heatFlux - 64) / 36);
    const depthScore = 1 - Math.min(1, Math.abs(state.iceDepth - 62) / 38);
    const subScore = 1 - Math.min(1, Math.abs(state.sublimation - 46) / 36);
    const lowHeatPenalty = state.heatFlux < 20 ? (20 - state.heatFlux) * 2.4 : 0;
    const shallowIcePenalty = state.iceDepth < 16 ? (16 - state.iceDepth) * 2 : 0;
    const subPenalty = state.sublimation > 86 ? (state.sublimation - 86) * 2.2 : 0;
    const rawHealth = Math.max(
      0,
      Math.min(100, (heatScore * 0.44 + depthScore * 0.32 + subScore * 0.24) * 108 - lowHeatPenalty - shallowIcePenalty - subPenalty)
    );
    state.health += (rawHealth - state.health) * Math.min(1, dt * 3.5);
    const targetRa = Math.round(
      Math.max(120, (state.heatFlux * 22 + state.iceDepth * 16) * (1 - Math.abs(state.sublimation - 48) / 140))
    );
    state.rayleighNumber += (targetRa - state.rayleighNumber) * Math.min(1, dt * 4);
    if (!isPlaying) {
      for (const c of state.cells) {
        c.phase += dt * 0.85;
      }
      return;
    }
    const freezing = state.heatFlux < 18 || state.health < 26;
    if (freezing) {
      const rate = state.heatFlux < 12 ? 15.5 : 10.5;
      state.freezeProgress = Math.min(100, state.freezeProgress + rate * dt);
      if (state.freezeProgress >= 100) {
        const reason = state.heatFlux < 18 ? "Internal Heat Flux dropped too low! Without radioactive warmth from Pluto\u2019s rocky core, solid nitrogen stopped rising and froze solid." : state.iceDepth < 20 ? "The nitrogen ice layer became too thin and rigid to sustain convective plumes, locking Sputnik Planitia into a stagnant freeze." : "Extreme sublimation imbalance cooled the surface too rapidly, shutting down nitrogen glacier overturn.";
        cb.onGlacialFreeze(reason);
        return;
      }
    } else {
      state.freezeProgress = Math.max(0, state.freezeProgress - 14 * dt);
    }
    let stabilizedCount = 0;
    const flowSpeed = (0.35 + state.health / 100 * 1.45) * (1 - state.freezeProgress / 115);
    for (const cell of state.cells) {
      cell.phase += dt * flowSpeed;
      cell.tempK = 35.5 + state.heatFlux / 100 * 4.8 - state.freezeProgress / 100 * 3.2;
      if (state.health >= 66 && state.freezeProgress < 15) {
        const gain = cell.id === state.selectedCellId ? 15.5 : 9.2;
        cell.stability = Math.min(100, cell.stability + gain * dt);
        if (cell.stability >= 100 && !cell.stabilized) {
          cell.stabilized = true;
        }
      } else if (state.health < 35) {
        cell.stability = Math.max(0, cell.stability - 8.5 * dt);
        if (cell.stability < 40) {
          cell.stabilized = false;
        }
      }
      if (cell.stabilized) stabilizedCount++;
    }
    const prevCount = state.stabilizedCount;
    state.stabilizedCount = stabilizedCount;
    if (stabilizedCount >= 1 && prevCount < 1) {
      cb.onUnlockLog("log_heart_convection");
    }
    if (stabilizedCount >= 3 && prevCount < 3) {
      cb.onUnlockLog("log_no_craters");
    }
    if (stabilizedCount >= state.cells.length && prevCount < state.cells.length) {
      cb.onUnlockLog("log_sublimation_breath");
    }
    for (const m of state.mountains) {
      if (m.dragging) continue;
      const drift = 8e-3 * flowSpeed;
      m.x += Math.cos(time * 0.45 + m.id * 1.7) * drift * dt;
      m.y += Math.sin(time * 0.38 + m.id * 2.1) * drift * dt;
      const dist = Math.hypot(m.x, m.y);
      if (dist > 0.74) {
        m.x *= 0.74 / dist;
        m.y *= 0.74 / dist;
      }
    }
  }
  function getConvectionGeometry(vp) {
    const cx = vp.x + vp.w * 0.5;
    const cy = vp.y + vp.h * 0.46;
    const planetR = Math.min(vp.w, vp.h) * 0.4;
    const heartScale = planetR * 0.72;
    return { cx, cy, planetR, heartScale };
  }
  function renderConvectionScene(ctx, vp, state, time, images, isTitle) {
    const { cx, cy, planetR, heartScale } = getConvectionGeometry(vp);
    const rimGrad = ctx.createRadialGradient(cx, cy, planetR * 0.88, cx, cy, planetR * 1.24);
    rimGrad.addColorStop(0, "rgba(124, 198, 254, 0.48)");
    rimGrad.addColorStop(0.45, "rgba(168, 220, 255, 0.20)");
    rimGrad.addColorStop(1, "rgba(7, 11, 20, 0)");
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, planetR * 1.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
    ctx.clip();
    if (images.pluto && images.pluto.complete && images.pluto.naturalWidth > 0) {
      const drawSize = planetR * 2.18;
      ctx.drawImage(images.pluto, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
      const glaze = ctx.createRadialGradient(cx, cy, planetR * 0.45, cx, cy, planetR);
      glaze.addColorStop(0, "rgba(140, 59, 43, 0.14)");
      glaze.addColorStop(1, "rgba(54, 19, 14, 0.52)");
      ctx.fillStyle = glaze;
      ctx.fillRect(cx - planetR, cy - planetR, planetR * 2, planetR * 2);
    } else {
      const baseGrad = ctx.createRadialGradient(cx - planetR * 0.25, cy - planetR * 0.25, planetR * 0.1, cx, cy, planetR);
      baseGrad.addColorStop(0, "#B85332");
      baseGrad.addColorStop(0.65, "#8C3B2B");
      baseGrad.addColorStop(1, "#3D1914");
      ctx.fillStyle = baseGrad;
      ctx.fillRect(cx - planetR, cy - planetR, planetR * 2, planetR * 2);
    }
    ctx.save();
    traceHeartPath(ctx, cx + planetR * 0.04, cy + planetR * 0.03, heartScale);
    const heartGrad = ctx.createRadialGradient(cx, cy, heartScale * 0.08, cx, cy, heartScale * 0.95);
    heartGrad.addColorStop(0, "#FAF6EE");
    heartGrad.addColorStop(0.7, "#F4EFE6");
    heartGrad.addColorStop(1, "#DFD4C3");
    ctx.fillStyle = heartGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(140, 59, 43, 0.55)";
    ctx.stroke();
    ctx.clip();
    const hx = cx + planetR * 0.04;
    const hy = cy + planetR * 0.03;
    for (const cell of state.cells) {
      const cellX = hx + cell.cx * heartScale;
      const cellY = hy + cell.cy * heartScale;
      const cellR = cell.radius * heartScale;
      ctx.beginPath();
      cell.vertices.forEach((v, i) => {
        const vx = hx + v.x * heartScale;
        const vy = hy + v.y * heartScale;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      const pulse = 0.5 + 0.5 * Math.sin(cell.phase * 1.4);
      const cellGrad = ctx.createRadialGradient(cellX, cellY, cellR * 0.06, cellX, cellY, cellR * 1.05);
      if (cell.stabilized) {
        cellGrad.addColorStop(0, `rgba(255, 249, 232, ${0.95})`);
        cellGrad.addColorStop(0.55, `rgba(244, 234, 212, ${0.85})`);
        cellGrad.addColorStop(1, "rgba(184, 152, 126, 0.58)");
      } else {
        cellGrad.addColorStop(0, `rgba(250, 246, 238, ${0.86 + pulse * 0.1})`);
        cellGrad.addColorStop(0.6, "rgba(232, 224, 212, 0.72)");
        cellGrad.addColorStop(1, "rgba(154, 139, 128, 0.55)");
      }
      ctx.fillStyle = cellGrad;
      ctx.fill();
      ctx.lineWidth = cell.id === state.selectedCellId && !isTitle ? 2.6 : 1.5;
      ctx.strokeStyle = cell.stabilized ? "rgba(111, 200, 156, 0.85)" : cell.id === state.selectedCellId && !isTitle ? "rgba(184, 83, 50, 0.88)" : "rgba(140, 59, 43, 0.34)";
      ctx.stroke();
      const ringCount = 2;
      for (let rIdx = 0; rIdx < ringCount; rIdx++) {
        const prog = ((cell.phase * 0.35 + rIdx / ringCount) % 1 + 1) % 1;
        const rr = prog * cellR * 0.78;
        const alpha = (1 - prog) * (0.22 + state.health / 100 * 0.35) * (1 - state.freezeProgress / 110);
        if (alpha > 0.02) {
          ctx.beginPath();
          ctx.arc(cellX, cellY, rr, 0, Math.PI * 2);
          ctx.strokeStyle = cell.stabilized ? `rgba(74, 186, 140, ${alpha.toFixed(3)})` : `rgba(184, 83, 50, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
      if (!isTitle) {
        ctx.beginPath();
        ctx.arc(cellX, cellY, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = cell.stabilized ? "#2FA877" : "#B85332";
        ctx.fill();
        if (cell.stability > 5 && !cell.stabilized) {
          ctx.beginPath();
          ctx.arc(cellX, cellY, 10, -Math.PI / 2, -Math.PI / 2 + cell.stability / 100 * Math.PI * 2);
          ctx.strokeStyle = "#B85332";
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }
    }
    for (const m of state.mountains) {
      const mx = hx + m.x * heartScale;
      const my = hy + m.y * heartScale;
      const mSize = Math.max(36, heartScale * 0.26 * m.scale);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(m.rot + Math.sin(time * 0.7 + m.id) * 0.03);
      ctx.fillStyle = "rgba(20, 34, 58, 0.25)";
      ctx.beginPath();
      ctx.ellipse(3, 5, mSize * 0.42, mSize * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      if (images.mountain && images.mountain.complete && images.mountain.naturalWidth > 0) {
        ctx.drawImage(images.mountain, -mSize / 2, -mSize / 2, mSize, mSize);
      } else {
        ctx.fillStyle = "#D9ECFF";
        ctx.beginPath();
        ctx.moveTo(0, -mSize * 0.4);
        ctx.lineTo(mSize * 0.4, mSize * 0.3);
        ctx.lineTo(-mSize * 0.4, mSize * 0.3);
        ctx.closePath();
        ctx.fill();
      }
      if (m.dragging) {
        ctx.strokeStyle = "#7CC6FE";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, mSize * 0.54, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (state.freezeProgress > 1) {
      const f = state.freezeProgress / 100;
      const frostGrad = ctx.createRadialGradient(hx, hy, heartScale * (0.9 - f * 0.8), hx, hy, heartScale * 1.15);
      frostGrad.addColorStop(0, `rgba(124, 198, 254, ${(f * 0.25).toFixed(3)})`);
      frostGrad.addColorStop(1, `rgba(168, 226, 255, ${(f * 0.85).toFixed(3)})`);
      ctx.fillStyle = frostGrad;
      ctx.fillRect(hx - heartScale * 1.2, hy - heartScale * 1.2, heartScale * 2.4, heartScale * 2.4);
    }
    ctx.restore();
    const limbGrad = ctx.createRadialGradient(cx, cy, planetR * 0.78, cx, cy, planetR);
    limbGrad.addColorStop(0, "rgba(7, 11, 20, 0)");
    limbGrad.addColorStop(0.82, "rgba(7, 11, 20, 0.28)");
    limbGrad.addColorStop(1, "rgba(124, 198, 254, 0.65)");
    ctx.fillStyle = limbGrad;
    ctx.fillRect(cx - planetR, cy - planetR, planetR * 2, planetR * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(168, 220, 255, 0.72)";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    if (!isTitle) {
      ctx.save();
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.textAlign = "center";
      const labelText = state.freezeProgress > 25 ? "\u26A0 GLACIAL FREEZE WARNING" : "SPUTNIK PLANITIA \u2022 N\u2082 GLACIER BASIN";
      const tw = ctx.measureText(labelText).width;
      const ly = cy + planetR + 22;
      ctx.fillStyle = "rgba(7, 11, 20, 0.78)";
      ctx.strokeStyle = state.freezeProgress > 25 ? "#8FE4FF" : "rgba(124, 198, 254, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx - tw / 2 - 12, ly - 13, tw + 24, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = state.freezeProgress > 25 ? "#8FE4FF" : "#FAF6EE";
      ctx.fillText(labelText, cx, ly + 2);
      ctx.restore();
    }
  }
  function handleConvectionPointerDown(px, py, vp, state, cb) {
    const { cx, cy, planetR, heartScale } = getConvectionGeometry(vp);
    const hx = cx + planetR * 0.04;
    const hy = cy + planetR * 0.03;
    for (let i = state.mountains.length - 1; i >= 0; i--) {
      const m = state.mountains[i];
      const mx = hx + m.x * heartScale;
      const my = hy + m.y * heartScale;
      const hitR = Math.max(26, heartScale * 0.16);
      if (Math.hypot(px - mx, py - my) <= hitR) {
        m.dragging = true;
        if (!state.mountainInspected) {
          state.mountainInspected = true;
          cb.onUnlockLog("log_ice_mountains");
          cb.onMountainFirstDrag();
        }
        return true;
      }
    }
    let bestCell = -1;
    let bestDist = Infinity;
    for (const cell of state.cells) {
      const cellX = hx + cell.cx * heartScale;
      const cellY = hy + cell.cy * heartScale;
      const d = Math.hypot(px - cellX, py - cellY);
      if (d < cell.radius * heartScale * 0.95 && d < bestDist) {
        bestDist = d;
        bestCell = cell.id;
      }
    }
    if (bestCell >= 0) {
      state.selectedCellId = bestCell;
      return true;
    }
    return false;
  }
  function handleConvectionPointerMove(px, py, vp, state) {
    const dragging = state.mountains.find((m) => m.dragging);
    if (!dragging) return;
    const { cx, cy, planetR, heartScale } = getConvectionGeometry(vp);
    const hx = cx + planetR * 0.04;
    const hy = cy + planetR * 0.03;
    let nx = (px - hx) / heartScale;
    let ny = (py - hy) / heartScale;
    const dist = Math.hypot(nx, ny);
    if (dist > 0.72) {
      nx *= 0.72 / dist;
      ny *= 0.72 / dist;
    }
    dragging.x = nx;
    dragging.y = ny;
  }
  function handleConvectionPointerUp(state) {
    for (const m of state.mountains) {
      m.dragging = false;
    }
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLogs: [],
    seenBriefings: [],
    tutorialCompleted: false,
    highScore: 0
  };
  var PlutoHeartApp = class {
    canvas;
    ctx;
    sound = new SoundController();
    images = {};
    screen = "title";
    mode = "convection";
    paused = false;
    modalOpen = false;
    simTime = 0;
    lastRafMs = 0;
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    pointerDown = false;
    convection = createInitialConvectionState();
    barycenter = createInitialBarycenterState();
    atmosphere = createInitialAtmosphereState();
    unlockedLogs = /* @__PURE__ */ new Set();
    seenBriefings = /* @__PURE__ */ new Set();
    tutorialCompleted = false;
    tutorialIndex = 0;
    highScore = 0;
    toastTimer = null;
    dockNeedsRebuild = true;
    // DOM references
    uiRoot = document.getElementById("ui-root");
    titleOverlay = document.getElementById("title-overlay");
    startBtn = document.getElementById("start-btn");
    topHud = document.getElementById("top-hud");
    workspaceRow = document.getElementById("workspace-row");
    hudModeTitle = document.getElementById("hud-mode-title");
    hudLogCount = document.getElementById("hud-log-count");
    statusLabel = document.getElementById("status-label");
    statusText = document.getElementById("status-text");
    tutorialDockBar = document.getElementById("tutorial-dock-bar");
    tutorialTermChip = document.getElementById("tutorial-term-chip");
    btnTutSkip = document.getElementById("btn-tut-skip");
    btnTutNext = document.getElementById("btn-tut-next");
    controlDock = document.getElementById("control-dock");
    badgeToast = document.getElementById("badge-toast");
    toastTitle = document.getElementById("toast-title");
    btnLogs = document.getElementById("btn-logs");
    btnHelp = document.getElementById("btn-help");
    btnMute = document.getElementById("btn-mute");
    conceptModal = document.getElementById("concept-modal");
    cmKicker = document.getElementById("cm-kicker");
    cmTitle = document.getElementById("cm-title");
    cmBody = document.getElementById("cm-body");
    cmGlossary = document.getElementById("cm-glossary");
    cmTerm = document.getElementById("cm-term");
    cmDef = document.getElementById("cm-def");
    cmFooter = document.getElementById("cm-footer");
    logsModal = document.getElementById("logs-modal");
    journalCount = document.getElementById("journal-count");
    logList = document.getElementById("log-list");
    btnCloseLogs = document.getElementById("btn-close-logs");
    freezeModal = document.getElementById("freeze-modal");
    freezeReasonEl = document.getElementById("freeze-reason");
    btnRestartFreeze = document.getElementById("btn-restart-freeze");
    modeTabs;
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      const context = this.canvas.getContext("2d");
      if (!context) throw new Error("Could not acquire 2D canvas context");
      this.ctx = context;
      this.modeTabs = document.querySelectorAll(".mode-tab");
      this.loadImages();
      this.bindEvents();
      this.handleResize();
      this.exposeWindowGame();
      this.hydrateSave();
      const hint = document.getElementById("title-input-hint");
      if (hint && window.matchMedia("(pointer: coarse)").matches) {
        hint.textContent = "Touch-Ready \u2022 Drag Mountains, Charon & Haze Scanner";
      }
      document.fonts?.ready.catch(() => void 0);
      this.lastRafMs = performance.now();
      requestAnimationFrame(this.loop);
    }
    loadImages() {
      const loadImg = (src, key) => {
        const img = new Image();
        img.src = src;
        img.onload = () => {
          this.images[key] = img;
        };
      };
      loadImg("assets/backgrounds/deep_space.png", "space");
      loadImg("assets/sprites/pluto_globe.png", "pluto");
      loadImg("assets/sprites/charon_moon.png", "charon");
      loadImg("assets/sprites/ice_mountain.png", "mountain");
    }
    async hydrateSave() {
      try {
        const saved = await loadState("pluto_heart_save_v1", DEFAULT_SAVE);
        if (saved && typeof saved === "object") {
          if (Array.isArray(saved.unlockedLogs)) {
            for (const id of saved.unlockedLogs) this.unlockedLogs.add(id);
          }
          if (Array.isArray(saved.seenBriefings)) {
            for (const id of saved.seenBriefings) this.seenBriefings.add(id);
          }
          this.tutorialCompleted = Boolean(saved.tutorialCompleted);
          this.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
          this.updateLogCountUI();
        }
      } catch {
      }
      registerAutoSave(
        () => ({
          pluto_heart_save_v1: this.buildSaveSnapshot()
        }),
        { intervalMs: 12e3 }
      );
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        unlockedLogs: Array.from(this.unlockedLogs),
        seenBriefings: Array.from(this.seenBriefings),
        tutorialCompleted: this.tutorialCompleted,
        highScore: Math.max(this.highScore, this.computeScore())
      };
    }
    persistSave() {
      saveState("pluto_heart_save_v1", this.buildSaveSnapshot()).catch(() => void 0);
    }
    computeScore() {
      const logPts = this.unlockedLogs.size * 150;
      const cellPts = this.convection.stabilizedCount * 40;
      const baryPts = this.barycenter.surveyLocked ? 200 : this.barycenter.outsidePluto ? 75 : 0;
      const atmPts = this.atmosphere.layers.filter((l) => l.decoded).length * 80;
      return logPts + cellPts + baryPts + atmPts;
    }
    bindEvents() {
      window.addEventListener("resize", () => this.handleResize());
      this.startBtn.addEventListener("click", () => {
        this.startExpedition();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.startExpedition();
        }
      });
      this.modeTabs.forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextMode = btn.dataset.mode;
          if (nextMode) {
            this.sound.playClick();
            this.setMode(nextMode);
          }
        });
      });
      this.btnLogs.addEventListener("click", () => {
        this.sound.playClick();
        this.openJournalModal();
      });
      this.btnCloseLogs.addEventListener("click", () => {
        this.sound.playClick();
        this.closeJournalModal();
      });
      this.btnHelp.addEventListener("click", () => {
        this.sound.playClick();
        const briefing = CONCEPT_BRIEFINGS[this.mode];
        if (briefing) this.openConceptBriefing(briefing);
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
        if (!muted) this.sound.playClick();
      });
      this.btnRestartFreeze.addEventListener("click", () => {
        this.sound.playClick();
        this.restartAfterFreeze();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.sound.playClick();
        this.completeTutorial();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.sound.playClick();
        if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
          this.tutorialIndex += 1;
          this.renderDockedTutorial();
        } else {
          this.completeTutorial();
        }
      });
      this.canvas.addEventListener("pointerdown", (e) => this.onCanvasPointerDown(e));
      window.addEventListener("pointermove", (e) => this.onCanvasPointerMove(e));
      window.addEventListener("pointerup", () => this.onCanvasPointerUp());
      window.addEventListener("pointercancel", () => this.onCanvasPointerUp());
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startExpedition();
          return;
        }
        if (this.screen !== "playing" || this.modalOpen) return;
        const key = e.key.toLowerCase();
        if (key === "1") this.setMode("convection");
        else if (key === "2") this.setMode("barycenter");
        else if (key === "3") this.setMode("atmosphere");
        else if (key === "m") {
          const muted = this.sound.toggleMute();
          this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
        } else if (key === "j") {
          this.openJournalModal();
        } else if (key === "arrowright" || key === "d") {
          this.nudgePrimaryControl(1, 0);
        } else if (key === "arrowleft" || key === "a") {
          this.nudgePrimaryControl(-1, 0);
        } else if (key === "arrowup" || key === "w") {
          this.nudgePrimaryControl(0, 1);
        } else if (key === "arrowdown" || key === "s") {
          this.nudgePrimaryControl(0, -1);
        }
      });
    }
    setModalOpen(open) {
      this.modalOpen = open;
      this.uiRoot.classList.toggle("modal-hidden", open);
      if (open) {
        this.badgeToast.classList.remove("show");
      }
    }
    nudgePrimaryControl(dx, dy) {
      this.sound.playTick();
      if (this.mode === "convection") {
        if (dx !== 0) {
          this.convection.heatFlux = Math.max(0, Math.min(100, this.convection.heatFlux + dx * 4));
          const sl = document.getElementById("sl-heat");
          if (sl) sl.value = String(Math.round(this.convection.heatFlux));
        }
        if (dy !== 0) {
          this.convection.iceDepth = Math.max(5, Math.min(100, this.convection.iceDepth + dy * 4));
          const sl = document.getElementById("sl-depth");
          if (sl) sl.value = String(Math.round(this.convection.iceDepth));
        }
      } else if (this.mode === "barycenter") {
        if (dx !== 0) {
          this.barycenter.distanceKm = Math.max(6e3, Math.min(3e4, this.barycenter.distanceKm + dx * 800));
          const sl = document.getElementById("sl-dist");
          if (sl) sl.value = String(Math.round(this.barycenter.distanceKm));
        }
        if (dy !== 0) {
          this.barycenter.massRatioPct = Math.max(1, Math.min(30, this.barycenter.massRatioPct + dy * 1));
          const sl = document.getElementById("sl-mass");
          if (sl) sl.value = String(this.barycenter.massRatioPct.toFixed(1));
        }
      } else if (this.mode === "atmosphere") {
        if (dy !== 0) {
          this.atmosphere.altitudeKm = Math.max(0, Math.min(200, this.atmosphere.altitudeKm + dy * 8));
          const sl = document.getElementById("sl-alt");
          if (sl) sl.value = String(Math.round(this.atmosphere.altitudeKm));
        }
        if (dx !== 0) {
          this.atmosphere.uvFilterNm = Math.max(150, Math.min(450, this.atmosphere.uvFilterNm + dx * 12));
          const sl = document.getElementById("sl-uv");
          if (sl) sl.value = String(Math.round(this.atmosphere.uvFilterNm));
        }
      }
      this.syncWindowState();
    }
    handleResize() {
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.floor(this.viewW * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.viewH * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    getSimViewport() {
      if (this.screen === "title") {
        return { x: 0, y: 0, w: this.viewW, h: this.viewH };
      }
      const isPortrait = this.viewW <= 680 || this.viewH > this.viewW;
      if (isPortrait) {
        const topPad2 = 68;
        const bottomDock = Math.min(this.viewH * 0.42, 310);
        return {
          x: 8,
          y: topPad2,
          w: Math.max(200, this.viewW - 16),
          h: Math.max(200, this.viewH - topPad2 - bottomDock)
        };
      }
      const dockW = this.viewW <= 820 ? 286 : 330;
      const topPad = 66;
      return {
        x: 16,
        y: topPad,
        w: Math.max(280, this.viewW - dockW - 24),
        h: Math.max(260, this.viewH - topPad - 24)
      };
    }
    startExpedition() {
      if (this.screen !== "title") return;
      this.sound.initAndUnlock().then(() => {
        this.btnMute.textContent = this.sound.isMuted() ? "MUTED" : "SFX ON";
        this.sound.playClick();
      });
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.add("active");
      this.topHud.classList.add("visible");
      this.workspaceRow.classList.add("visible");
      this.dockNeedsRebuild = true;
      this.rebuildControlDock();
      this.updateLogCountUI();
      this.syncWindowState();
      if (!this.tutorialCompleted) {
        this.tutorialIndex = 0;
        this.renderDockedTutorial();
      }
    }
    setMode(nextMode) {
      this.mode = nextMode;
      this.modeTabs.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === nextMode);
      });
      const titles = {
        convection: "Convection Cells",
        barycenter: "Charon Barycenter",
        atmosphere: "Blue Tholin Haze"
      };
      this.hudModeTitle.textContent = titles[nextMode];
      this.dockNeedsRebuild = true;
      this.rebuildControlDock();
      this.syncWindowState();
      if (this.screen === "playing" && !this.seenBriefings.has(nextMode)) {
        this.seenBriefings.add(nextMode);
        this.persistSave();
        const briefing = CONCEPT_BRIEFINGS[nextMode];
        if (briefing) this.openConceptBriefing(briefing);
      }
    }
    renderDockedTutorial() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      if (!step) {
        this.completeTutorial();
        return;
      }
      this.statusLabel.textContent = step.kicker.toUpperCase();
      this.statusText.textContent = `${step.title} \u2014 ${step.body}`;
      this.tutorialTermChip.textContent = `Term: ${step.term}`;
      this.btnTutNext.textContent = this.tutorialIndex < TUTORIAL_STEPS.length - 1 ? "Next \u2192" : "Got It!";
      this.tutorialDockBar.style.display = "flex";
    }
    completeTutorial() {
      this.tutorialCompleted = true;
      this.seenBriefings.add("convection");
      this.tutorialDockBar.style.display = "none";
      this.persistSave();
    }
    openConceptBriefing(briefing) {
      this.setModalOpen(true);
      this.cmKicker.textContent = briefing.kicker;
      this.cmTitle.textContent = briefing.title;
      this.cmBody.textContent = briefing.body;
      this.cmGlossary.style.display = "block";
      this.cmTerm.textContent = `Key Term: ${briefing.term}`;
      this.cmDef.textContent = briefing.definition;
      this.cmFooter.innerHTML = "";
      const okBtn = document.createElement("button");
      okBtn.className = "action-btn";
      okBtn.type = "button";
      okBtn.textContent = briefing.buttonLabel;
      okBtn.onclick = () => {
        this.sound.playClick();
        this.setModalOpen(false);
        this.conceptModal.classList.remove("open");
      };
      this.cmFooter.appendChild(okBtn);
      this.conceptModal.classList.add("open");
    }
    openJournalModal() {
      this.setModalOpen(true);
      this.journalCount.textContent = `${this.unlockedLogs.size} / ${FIELD_LOGS.length}`;
      this.logList.innerHTML = "";
      for (const log of FIELD_LOGS) {
        const unlocked = this.unlockedLogs.has(log.id);
        const item = document.createElement("div");
        item.className = `log-item ${unlocked ? "unlocked" : "locked"}`;
        item.innerHTML = `
        <div class="log-item-head">
          <div class="log-item-title">${unlocked ? "\u2605 " : "LOCKED: "}${log.title}</div>
          <div class="log-item-badge">${unlocked ? "UNLOCKED" : "LOCKED"}</div>
        </div>
        <div class="log-item-fact">
          ${unlocked ? `${log.fact}<br><strong style="color:var(--rim-pale)">${log.vocabTerm}:</strong> ${log.vocabDef}` : `<em>How to unlock:</em> ${log.unlockHint}`}
        </div>
      `;
        this.logList.appendChild(item);
      }
      this.logsModal.classList.add("open");
    }
    closeJournalModal() {
      this.setModalOpen(false);
      this.logsModal.classList.remove("open");
    }
    unlockLog(logId) {
      if (this.unlockedLogs.has(logId)) return;
      const log = FIELD_LOGS.find((l) => l.id === logId);
      if (!log) return;
      this.unlockedLogs.add(logId);
      this.updateLogCountUI();
      this.sound.playDocentChime();
      this.showBadgeToast(log.title);
      this.persistSave();
      this.syncWindowState();
    }
    showBadgeToast(title) {
      if (this.modalOpen) return;
      this.toastTitle.textContent = title;
      this.badgeToast.classList.add("show");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.badgeToast.classList.remove("show");
      }, 3600);
    }
    updateLogCountUI() {
      this.hudLogCount.textContent = `${this.unlockedLogs.size}/${FIELD_LOGS.length}`;
    }
    triggerGlacialFreeze(reason) {
      if (this.screen === "gameover") return;
      this.screen = "gameover";
      this.setModalOpen(true);
      this.freezeReasonEl.textContent = reason;
      this.freezeModal.classList.add("open");
      this.sound.playFreezeAlert();
      this.syncWindowState();
    }
    restartAfterFreeze() {
      this.freezeModal.classList.remove("open");
      this.setModalOpen(false);
      this.screen = "playing";
      this.convection = createInitialConvectionState();
      this.mode = "convection";
      this.setMode("convection");
      this.syncWindowState();
    }
    // Build instrument controls for the currently active mode
    rebuildControlDock() {
      if (!this.dockNeedsRebuild) return;
      this.dockNeedsRebuild = false;
      if (this.mode === "convection") {
        this.controlDock.innerHTML = `
        <div class="dock-header">
          <h2>Convection Controls</h2>
          <span class="dock-tag" id="dock-cells-tag">0 / 7 CELLS</span>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Internal Heat Flux</span>
            <span class="slider-val" id="val-heat">${this.convection.heatFlux} mW/m\xB2</span>
          </div>
          <input id="sl-heat" class="sci-slider" type="range" min="0" max="100" value="${this.convection.heatFlux}" />
          <div class="slider-hint">Sweet spot: 48\u201378. Below 18 risks Glacial Freeze!</div>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Nitrogen Ice Depth</span>
            <span class="slider-val" id="val-depth">${(this.convection.iceDepth * 0.08).toFixed(1)} km</span>
          </div>
          <input id="sl-depth" class="sci-slider" type="range" min="5" max="100" value="${this.convection.iceDepth}" />
          <div class="slider-hint">Thick soft N\u2082 ice (3.6\u20136.4 km) overturns cleanly.</div>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Surface Sublimation</span>
            <span class="slider-val" id="val-sub">${this.convection.sublimation} \xB5m/yr</span>
          </div>
          <input id="sl-sub" class="sci-slider" type="range" min="0" max="100" value="${this.convection.sublimation}" />
          <div class="slider-hint">Moderate frost cycle (30\u201365) keeps cell tops active.</div>
        </div>

        <div class="meter-box">
          <div class="meter-row">
            <span>Convection Health</span>
            <span id="val-health">72%</span>
          </div>
          <div class="meter-bar-bg"><div class="meter-bar-fill" id="bar-health"></div></div>

          <div class="meter-row" style="margin-top:4px;">
            <span>Glacial Freeze Risk</span>
            <span id="val-freeze">0%</span>
          </div>
          <div class="meter-bar-bg"><div class="meter-bar-fill" id="bar-freeze"></div></div>

          <div class="meter-row" style="margin-top:4px; color: var(--text-muted);">
            <span>Rayleigh Number</span>
            <span id="val-ra">Ra 1450</span>
          </div>
        </div>
      `;
        const slHeat = document.getElementById("sl-heat");
        const slDepth = document.getElementById("sl-depth");
        const slSub = document.getElementById("sl-sub");
        slHeat.addEventListener("input", () => {
          this.convection.heatFlux = Number(slHeat.value);
          this.sound.playTick();
        });
        slDepth.addEventListener("input", () => {
          this.convection.iceDepth = Number(slDepth.value);
          this.sound.playTick();
        });
        slSub.addEventListener("input", () => {
          this.convection.sublimation = Number(slSub.value);
          this.sound.playTick();
        });
      } else if (this.mode === "barycenter") {
        this.controlDock.innerHTML = `
        <div class="dock-header">
          <h2>Barycenter Mapper</h2>
          <span class="dock-tag" id="dock-bary-tag">INSIDE</span>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Charon Orbital Distance</span>
            <span class="slider-val" id="val-dist">${Math.round(this.barycenter.distanceKm).toLocaleString()} km</span>
          </div>
          <input id="sl-dist" class="sci-slider" type="range" min="6000" max="30000" step="100" value="${this.barycenter.distanceKm}" />
          <div class="slider-hint">Real Pluto\u2013Charon distance: ~19,591 km (or drag Charon!).</div>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Charon / Pluto Mass Ratio</span>
            <span class="slider-val" id="val-mass">${this.barycenter.massRatioPct.toFixed(1)}%</span>
          </div>
          <input id="sl-mass" class="sci-slider" type="range" min="1" max="30" step="0.2" value="${this.barycenter.massRatioPct}" />
          <div class="slider-hint">Real Charon mass ratio: 12.2% (Earth\u2019s Moon is only 1.2%!).</div>
        </div>

        <div class="meter-box">
          <div class="meter-row">
            <span>Barycenter Offset</span>
            <span id="val-bary-km">0 km</span>
          </div>
          <div class="meter-row" style="color: var(--text-muted);">
            <span>Pluto Radius</span>
            <span>${PLUTO_RADIUS_KM.toLocaleString()} km</span>
          </div>
          <div class="meter-row" style="margin-top:2px;">
            <span>System Type</span>
            <span id="val-sys-type" style="color:var(--warn-amber);">Standard Moon</span>
          </div>
        </div>

        <button class="action-btn" id="btn-lock-survey" type="button">Lock Real Orbital Survey</button>
        <button class="action-btn secondary" id="btn-snap-real" type="button">Load Real Pluto\u2013Charon Data</button>
      `;
        const slDist = document.getElementById("sl-dist");
        const slMass = document.getElementById("sl-mass");
        const btnLock = document.getElementById("btn-lock-survey");
        const btnSnap = document.getElementById("btn-snap-real");
        slDist.addEventListener("input", () => {
          this.barycenter.distanceKm = Number(slDist.value);
          this.sound.playTick();
        });
        slMass.addEventListener("input", () => {
          this.barycenter.massRatioPct = Number(slMass.value);
          this.sound.playTick();
        });
        btnSnap.addEventListener("click", () => {
          this.sound.playClick();
          this.barycenter.distanceKm = REAL_CHARON_DIST_KM;
          this.barycenter.massRatioPct = REAL_MASS_RATIO_PCT;
          slDist.value = String(REAL_CHARON_DIST_KM);
          slMass.value = String(REAL_MASS_RATIO_PCT);
        });
        btnLock.addEventListener("click", () => {
          if (isRealSurveyCalibrated(this.barycenter)) {
            this.barycenter.surveyLocked = true;
            this.sound.playScanLock();
            this.unlockLog("log_barycenter_outside");
            this.unlockLog("log_tidal_lock");
          } else {
            this.sound.playClick();
          }
        });
      } else if (this.mode === "atmosphere") {
        this.controlDock.innerHTML = `
        <div class="dock-header">
          <h2>Tholin Haze Decoder</h2>
          <span class="dock-tag" id="dock-atm-tag">0 / 3 LAYERS</span>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">Altitude Scanner</span>
            <span class="slider-val" id="val-alt">${Math.round(this.atmosphere.altitudeKm)} km</span>
          </div>
          <input id="sl-alt" class="sci-slider" type="range" min="0" max="200" value="${this.atmosphere.altitudeKm}" />
          <div class="slider-hint">Drag directly on Pluto\u2019s sky or slide to scan 0\u2013200 km.</div>
        </div>

        <div class="slider-block">
          <div class="slider-label-row">
            <span class="slider-name">UV Scattering Filter</span>
            <span class="slider-val" id="val-uv">${Math.round(this.atmosphere.uvFilterNm)} nm</span>
          </div>
          <input id="sl-uv" class="sci-slider" type="range" min="150" max="450" value="${this.atmosphere.uvFilterNm}" />
          <div class="slider-hint">Tune UV wavelength: Troposphere ~380nm, Tholins ~260nm, Exosphere ~190nm.</div>
        </div>

        <div class="layer-pills" id="layer-pills">
          ${this.atmosphere.layers.map(
          (l) => `
            <div class="layer-pill ${l.decoded ? "decoded" : ""}" id="lp-${l.id}">
              <span>${l.name}</span>
              <span class="lp-status" id="lps-${l.id}">${l.decoded ? "DECODED" : "0%"}</span>
            </div>`
        ).join("")}
        </div>
      `;
        const slAlt = document.getElementById("sl-alt");
        const slUv = document.getElementById("sl-uv");
        slAlt.addEventListener("input", () => {
          this.atmosphere.altitudeKm = Number(slAlt.value);
          this.sound.playTick();
        });
        slUv.addEventListener("input", () => {
          this.atmosphere.uvFilterNm = Number(slUv.value);
          this.sound.playTick();
        });
      }
      this.updateDockTelemetry();
    }
    updateDockTelemetry() {
      if (this.screen !== "playing") return;
      if (this.mode === "convection") {
        const cellsTag = document.getElementById("dock-cells-tag");
        const valHeat = document.getElementById("val-heat");
        const valDepth = document.getElementById("val-depth");
        const valSub = document.getElementById("val-sub");
        const valHealth = document.getElementById("val-health");
        const barHealth = document.getElementById("bar-health");
        const valFreeze = document.getElementById("val-freeze");
        const barFreeze = document.getElementById("bar-freeze");
        const valRa = document.getElementById("val-ra");
        if (cellsTag) cellsTag.textContent = `${this.convection.stabilizedCount} / ${this.convection.cells.length} CELLS`;
        if (valHeat) valHeat.textContent = `${Math.round(this.convection.heatFlux)} mW/m\xB2`;
        if (valDepth) valDepth.textContent = `${(this.convection.iceDepth * 0.08).toFixed(1)} km`;
        if (valSub) valSub.textContent = `${Math.round(this.convection.sublimation)} \xB5m/yr`;
        const h = Math.round(this.convection.health);
        if (valHealth) valHealth.textContent = `${h}%`;
        if (barHealth) {
          barHealth.style.width = `${h}%`;
          barHealth.style.background = h >= 66 ? "var(--ok-green)" : h >= 35 ? "var(--warn-amber)" : "var(--danger-red)";
        }
        const f = Math.round(this.convection.freezeProgress);
        if (valFreeze) valFreeze.textContent = `${f}%`;
        if (barFreeze) {
          barFreeze.style.width = `${f}%`;
          barFreeze.style.background = f > 55 ? "var(--danger-ice)" : "var(--rim-blue)";
        }
        if (valRa) valRa.textContent = `Ra ${Math.round(this.convection.rayleighNumber)}`;
        this.statusLabel.textContent = f > 20 ? "\u26A0 THERMAL WARNING" : "SPUTNIK PLANITIA MISSION";
        this.statusText.textContent = f > 20 ? "Heat flux is too low! Raise Internal Heat Flux above 45 to stop a Glacial Freeze." : this.convection.stabilizedCount < this.convection.cells.length ? "Keep Convection Health above 66% to stabilize all 7 cells. Try dragging a floating water-ice mountain!" : "All 7 nitrogen cells stabilized! Switch to Barycenter or Blue Haze tabs to finish your Field Logs.";
      } else if (this.mode === "barycenter") {
        const slDist = document.getElementById("sl-dist");
        if (slDist && this.barycenter.draggingCharon) {
          slDist.value = String(Math.round(this.barycenter.distanceKm));
        }
        const tag = document.getElementById("dock-bary-tag");
        const valDist = document.getElementById("val-dist");
        const valMass = document.getElementById("val-mass");
        const valBaryKm = document.getElementById("val-bary-km");
        const valSys = document.getElementById("val-sys-type");
        const btnLock = document.getElementById("btn-lock-survey");
        if (tag) {
          tag.textContent = this.barycenter.outsidePluto ? "OUTSIDE PLUTO!" : "INSIDE PLUTO";
          tag.style.color = this.barycenter.outsidePluto ? "var(--ok-green)" : "var(--warn-amber)";
        }
        if (valDist) valDist.textContent = `${Math.round(this.barycenter.distanceKm).toLocaleString()} km`;
        if (valMass) valMass.textContent = `${this.barycenter.massRatioPct.toFixed(1)}%`;
        if (valBaryKm) valBaryKm.textContent = `${Math.round(this.barycenter.barycenterKm).toLocaleString()} km`;
        if (valSys) {
          valSys.textContent = this.barycenter.outsidePluto ? "Binary Planet System \u2605" : "Standard Planet\u2013Moon";
          valSys.style.color = this.barycenter.outsidePluto ? "var(--ok-green)" : "var(--warn-amber)";
        }
        if (btnLock) {
          const calibrated = isRealSurveyCalibrated(this.barycenter);
          btnLock.disabled = !calibrated || this.barycenter.surveyLocked;
          btnLock.textContent = this.barycenter.surveyLocked ? "\u2713 Orbital Survey Locked" : calibrated ? "Lock Real Orbital Survey \u2605" : "Tune Near ~19,600 km & ~12%";
        }
        this.statusLabel.textContent = "BINARY ORBITAL SURVEY";
        this.statusText.textContent = this.barycenter.outsidePluto ? "The barycenter lies OUTSIDE Pluto\u2019s 1,188 km surface! Match ~19,600 km & 12.2% mass to lock the survey." : "Increase Charon\u2019s distance or mass ratio to pull the barycenter outside Pluto\u2019s surface!";
      } else if (this.mode === "atmosphere") {
        const slAlt = document.getElementById("sl-alt");
        if (slAlt && this.pointerDown) {
          slAlt.value = String(Math.round(this.atmosphere.altitudeKm));
        }
        const decodedCount = this.atmosphere.layers.filter((l) => l.decoded).length;
        const tag = document.getElementById("dock-atm-tag");
        const valAlt = document.getElementById("val-alt");
        const valUv = document.getElementById("val-uv");
        if (tag) tag.textContent = `${decodedCount} / ${this.atmosphere.layers.length} LAYERS`;
        if (valAlt) valAlt.textContent = `${Math.round(this.atmosphere.altitudeKm)} km`;
        if (valUv) valUv.textContent = `${Math.round(this.atmosphere.uvFilterNm)} nm`;
        for (const l of this.atmosphere.layers) {
          const pill = document.getElementById(`lp-${l.id}`);
          const st = document.getElementById(`lps-${l.id}`);
          if (pill) pill.classList.toggle("decoded", l.decoded);
          if (st) st.textContent = l.decoded ? "DECODED \u2713" : `${Math.round(l.scanProgress)}%`;
        }
        const aligned = getAlignedLayer(this.atmosphere);
        this.statusLabel.textContent = "UV HAZE SPECTROMETER";
        this.statusText.textContent = aligned ? `Signal locked on ${aligned.name}! ${aligned.summary}` : "Slide Altitude & UV Filter (or drag on the blue sky) to lock onto each atmospheric layer.";
      }
    }
    onCanvasPointerDown(e) {
      if (this.screen !== "playing" || this.modalOpen) return;
      this.pointerDown = true;
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const vp = this.getSimViewport();
      if (this.mode === "convection") {
        const hit = handleConvectionPointerDown(px, py, vp, this.convection, this.getConvectionCallbacks());
        if (hit) this.sound.playClick();
      } else if (this.mode === "barycenter") {
        const hit = handleBarycenterPointerDown(px, py, vp, this.barycenter);
        if (hit) this.sound.playClick();
      } else if (this.mode === "atmosphere") {
        if (px >= vp.x && px <= vp.x + vp.w && py >= vp.y && py <= vp.y + vp.h) {
          handleAtmospherePointer(py, vp, this.atmosphere);
          this.sound.playTick();
        }
      }
    }
    onCanvasPointerMove(e) {
      if (!this.pointerDown || this.screen !== "playing" || this.modalOpen) return;
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const vp = this.getSimViewport();
      if (this.mode === "convection") {
        handleConvectionPointerMove(px, py, vp, this.convection);
      } else if (this.mode === "barycenter") {
        handleBarycenterPointerMove(px, py, vp, this.barycenter);
      } else if (this.mode === "atmosphere") {
        handleAtmospherePointer(py, vp, this.atmosphere);
      }
    }
    onCanvasPointerUp() {
      this.pointerDown = false;
      handleConvectionPointerUp(this.convection);
      handleBarycenterPointerUp(this.barycenter);
    }
    getConvectionCallbacks() {
      return {
        onUnlockLog: (id) => this.unlockLog(id),
        onMountainFirstDrag: () => {
          if (!this.seenBriefings.has("mountains")) {
            this.seenBriefings.add("mountains");
            this.persistSave();
            this.openConceptBriefing(CONCEPT_BRIEFINGS.mountains);
          }
        },
        onGlacialFreeze: (reason) => this.triggerGlacialFreeze(reason)
      };
    }
    step(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.simTime += clampedDt;
      const isActivelyPlaying = this.screen === "playing" && !this.modalOpen && !this.paused;
      if (this.screen === "title" || this.mode === "convection") {
        stepConvection(
          this.convection,
          clampedDt,
          this.simTime,
          this.getConvectionCallbacks(),
          isActivelyPlaying
        );
      }
      if (this.screen === "playing" && this.mode === "barycenter" && !this.modalOpen && !this.paused) {
        stepBarycenter(this.barycenter, clampedDt, (id) => this.unlockLog(id));
      }
      if (this.screen === "playing" && this.mode === "atmosphere" && !this.modalOpen && !this.paused) {
        stepAtmosphere(this.atmosphere, clampedDt, (layer, allDecoded) => {
          this.sound.playScanLock();
          if (layer.id === "tholin_haze") {
            this.unlockLog("log_blue_haze");
          }
          if (allDecoded) {
            this.unlockLog("log_rust_snow");
          }
        });
      }
      this.updateDockTelemetry();
      this.syncWindowState();
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.viewW, this.viewH);
      ctx.fillStyle = "#070B14";
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      if (this.images.space && this.images.space.complete && this.images.space.naturalWidth > 0) {
        const img = this.images.space;
        const scale = Math.max(this.viewW / img.naturalWidth, this.viewH / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.globalAlpha = 0.88;
        ctx.drawImage(img, (this.viewW - dw) / 2, (this.viewH - dh) / 2, dw, dh);
        ctx.globalAlpha = 1;
      }
      const vp = this.getSimViewport();
      if (this.screen === "title") {
        renderConvectionScene(ctx, vp, this.convection, this.simTime, this.images, true);
        if (this.images.charon && this.images.charon.complete && this.images.charon.naturalWidth > 0) {
          const orbitR = Math.min(this.viewW, this.viewH) * 0.42;
          const cx = this.viewW * 0.5 + Math.cos(this.simTime * 0.25) * orbitR * 1.15;
          const cy = this.viewH * 0.5 + Math.sin(this.simTime * 0.25) * orbitR * 0.48;
          const size = Math.max(36, Math.min(this.viewW, this.viewH) * 0.085);
          ctx.drawImage(this.images.charon, cx - size / 2, cy - size / 2, size, size);
        }
        return;
      }
      if (this.mode === "convection") {
        renderConvectionScene(ctx, vp, this.convection, this.simTime, this.images, false);
      } else if (this.mode === "barycenter") {
        renderBarycenterScene(ctx, vp, this.barycenter, this.images);
      } else if (this.mode === "atmosphere") {
        renderAtmosphereScene(ctx, vp, this.atmosphere, this.simTime);
      }
    }
    loop = (nowMs) => {
      const dt = (nowMs - this.lastRafMs) / 1e3;
      this.lastRafMs = nowMs;
      this.step(dt);
      this.render();
      requestAnimationFrame(this.loop);
    };
    syncWindowState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.mode = this.mode;
      window.game.state.score = this.computeScore();
      window.game.state.lives = this.screen === "gameover" ? 0 : 1;
      window.game.state.player = {
        mode: this.mode,
        heatFlux: Math.round(this.convection.heatFlux),
        iceDepth: Math.round(this.convection.iceDepth),
        stabilizedCells: this.convection.stabilizedCount,
        unlockedLogs: this.unlockedLogs.size,
        freezeProgress: Math.round(this.convection.freezeProgress),
        barycenterOutside: this.barycenter.outsidePluto,
        decodedLayers: this.atmosphere.layers.filter((l) => l.decoded).length
      };
    }
    exposeWindowGame() {
      window.game = {
        state: {
          screen: this.screen,
          mode: this.mode,
          score: 0,
          lives: 1,
          player: {
            mode: this.mode,
            heatFlux: Math.round(this.convection.heatFlux),
            iceDepth: Math.round(this.convection.iceDepth),
            stabilizedCells: 0,
            unlockedLogs: 0,
            freezeProgress: 0,
            barycenterOutside: false,
            decodedLayers: 0
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.render();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        setMode: (mode) => {
          this.setMode(mode);
          this.render();
        },
        triggerFreezeTest: () => {
          this.convection.heatFlux = 5;
          this.convection.freezeProgress = 99;
          this.step(0.2);
          this.render();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new PlutoHeartApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3NpbS9hdG1vc3BoZXJlLnRzIiwgIi4uL3NyYy9zaW0vYmFyeWNlbnRlci50cyIsICIuLi9zcmMvc2ltL2NvbnZlY3Rpb24udHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgU0ZYX1RSQUNLUyA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL3BsdXRvX2FtYmllbnQubXAzJyxcbiAgY2hpbWU6ICdhc3NldHMvYXVkaW8vZG9jZW50X2NoaW1lLndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gIHRpY2s6ICdhc3NldHMvYXVkaW8vc2xpZGVyX3RpY2sud2F2JyxcbiAgbG9jazogJ2Fzc2V0cy9hdWRpby9zY2FuX2xvY2sud2F2JyxcbiAgZnJlZXplOiAnYXNzZXRzL2F1ZGlvL2ZyZWV6ZV9hbGVydC53YXYnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGx1dG9faGVhcnRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFNGWF9UUkFDS1MpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQsIG1pbkdhcE1zOiA0MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4zOCwgaml0dGVyOiAwLjA2LCBtaW5HYXBNczogNjUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheURvY2VudENoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hpbWUnLCB7IHZvbHVtZTogMC44NSwgbWluR2FwTXM6IDE4MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2NhbkxvY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsb2NrJywgeyB2b2x1bWU6IDAuNzUsIG1pbkdhcE1zOiAxNTAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZyZWV6ZUFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZnJlZXplJywgeyB2b2x1bWU6IDAuODUsIG1pbkdhcE1zOiA1MDAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0QnJpZWZpbmcsIEZpZWxkTG9nLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBraWNrZXI6ICdTdGVwIDEgb2YgMyBcdTIwMjIgTWlzc2lvbiBXZWxjb21lJyxcbiAgICB0aXRsZTogJ1dlbGNvbWUsIFBsYW5ldGFyeSBHZW9sb2dpc3QhJyxcbiAgICBib2R5OiAnU2NpZW50aXN0cyBvbmNlIGV4cGVjdGVkIFBsdXRvIHRvIGJlIGEgZnJvemVuLCBjcmF0ZXJlZCwgZ2VvbG9naWNhbGx5IGRlYWQgd29ybGQuIEluc3RlYWQsIHRoZSAyMDE1IGZseWJ5IHJldmVhbGVkIGEgYnJpZ2h0IGl2b3J5IGhlYXJ0IGNhbGxlZCBTcHV0bmlrIFBsYW5pdGlhIFx1MjAxNCBhIHZhc3QgYmFzaW4gb2Ygc2xvd2x5IGNodXJuaW5nIG5pdHJvZ2VuIGdsYWNpZXJzIScsXG4gICAgdGVybTogJ1NwdXRuaWsgUGxhbml0aWEnLFxuICAgIGRlZmluaXRpb246ICdBIDEsMDAwLWtpbG9tZXRlci13aWRlIGJhc2luIGZvcm1pbmcgdGhlIGxlZnQgbG9iZSBvZiBQbHV0b1x1MjAxOXMgaGVhcnQsIGZpbGxlZCB3aXRoIHNvZnQsIHNsb3dseSBvdmVydHVybmluZyBzb2xpZCBuaXRyb2dlbiBpY2UuJyxcbiAgfSxcbiAge1xuICAgIGtpY2tlcjogJ1N0ZXAgMiBvZiAzIFx1MjAyMiBLZWVwIHRoZSBIZWFydCBCZWF0aW5nJyxcbiAgICB0aXRsZTogJ0JhbGFuY2UgdGhlIENvbnZlY3Rpb24gU2xpZGVycycsXG4gICAgYm9keTogJ1VzZSB0aGUgdGhyZWUgZ2VvbG9neSBzbGlkZXJzIHRvIHR1bmUgSW50ZXJuYWwgSGVhdCBGbHV4LCBOaXRyb2dlbiBJY2UgRGVwdGgsIGFuZCBTdWJsaW1hdGlvbiBSYXRlIGludG8gdGhlIGFjdGl2ZSBncmVlbiB6b25lLiBXaGVuIGNlbGxzIHN0YWJpbGl6ZSwgeW91IHVubG9jayBEb2NlbnQgRmllbGQgTG9ncyEgQ2FyZWZ1bDogaWYgaGVhdCBkcm9wcyB0b28gbG93IG9yIHN0YWxscyBmb3IgdG9vIGxvbmcsIGEgR2xhY2lhbCBGcmVlemUgd2lsbCBsb2NrIHRoZSBoZWFydC4nLFxuICAgIHRlcm06ICdDb252ZWN0aW9uIENlbGwnLFxuICAgIGRlZmluaXRpb246ICdBIHNsb3cgdGhlcm1hbCBsb29wIHdoZXJlIHdhcm1lciBpY2UgcmlzZXMgaW4gdGhlIGNlbnRlciBvZiBhIHBvbHlnb24sIHNwcmVhZHMgb3V0d2FyZCwgY29vbHMsIGFuZCBzaW5rcyBhbG9uZyB0aGUgZWRnZXMgXHUyMDE0IGxpa2UgYSBnaWFudCBwbGFuZXRhcnkgbGF2YSBsYW1wLicsXG4gIH0sXG4gIHtcbiAgICBraWNrZXI6ICdTdGVwIDMgb2YgMyBcdTIwMjIgVGhyZWUgU2NpZW5jZSBJbnN0cnVtZW50cycsXG4gICAgdGl0bGU6ICdFeHBsb3JlIEFsbCBUaHJlZSBMYWIgTW9kZXMnLFxuICAgIGJvZHk6ICdTd2l0Y2ggdGFicyBhbnl0aW1lIGJldHdlZW4gKDEpIENvbnZlY3Rpb24gQ2VsbHMsICgyKSBDaGFyb25cdTIwMTlzIEJhcnljZW50ZXIgT3JiaXQgTWFwcGVyLCBhbmQgKDMpIHRoZSBCbHVlIFRob2xpbiBIYXplIERlY29kZXIuIFlvdSBjYW4gYWxzbyBkcmFnIHRoZSBmbG9hdGluZyB3YXRlci1pY2UgbW91bnRhaW5zLCBkcmFnIENoYXJvbiBpbiBvcmJpdCwgYW5kIHNjYW4gUGx1dG9cdTIwMTlzIGdsb3dpbmcgYmx1ZSBza3khJyxcbiAgICB0ZXJtOiAnRG9jZW50IEZpZWxkIExvZ3MnLFxuICAgIGRlZmluaXRpb246ICdDb2xsZWN0IGFsbCA4IHJlYWwtd29ybGQgcGxhbmV0YXJ5IGdlb2xvZ3kgbG9ncyBieSBjb21wbGV0aW5nIGRpc2NvdmVyaWVzIGFjcm9zcyBhbGwgdGhyZWUgbGFiIGluc3RydW1lbnRzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9CUklFRklOR1M6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRCcmllZmluZz4gPSB7XG4gIGNvbnZlY3Rpb246IHtcbiAgICBpZDogJ2NvbnZlY3Rpb24nLFxuICAgIGtpY2tlcjogJ0luc3RydW1lbnQgMSBcdTIwMjIgU3VyZmFjZSBHZW9sb2d5JyxcbiAgICB0aXRsZTogJ05pdHJvZ2VuLUljZSBDb252ZWN0aW9uIENlbGxzJyxcbiAgICBib2R5OiAnQXQgLTIzMFx1MDBCMEMsIHNvbGlkIG5pdHJvZ2VuIGJlaGF2ZXMgbGlrZSBzb2Z0IHB1dHR5LiBHZW50bGUgaGVhdCBmcm9tIFBsdXRvXHUyMDE5cyByb2NreSBjb3JlIHdhcm1zIHRoZSBib3R0b20gb2YgdGhlIDQta20tdGhpY2sgZ2xhY2llciwgbWFraW5nIHdhcm0gbml0cm9nZW4gcmlzZSBpbiB0aGUgY2VudGVyIG9mIGdpYW50IHBvbHlnb25zIGFuZCBzaW5rIGF0IHRoZSBlZGdlcy4nLFxuICAgIHRlcm06ICdTdWJsaW1hdGlvbicsXG4gICAgZGVmaW5pdGlvbjogJ1doZW4gYSBzb2xpZCB0dXJucyBkaXJlY3RseSBpbnRvIGdhcyAoc2tpcHBpbmcgdGhlIGxpcXVpZCBwaGFzZSksIG9yIGZyZWV6ZXMgc3RyYWlnaHQgZnJvbSBnYXMgYmFjayBpbnRvIGZyb3N0IG9uIFBsdXRvXHUyMDE5cyBpY3kgcGxhaW5zLicsXG4gICAgYnV0dG9uTGFiZWw6ICdTdGFydCBNYXBwaW5nIENlbGxzJyxcbiAgfSxcbiAgbW91bnRhaW5zOiB7XG4gICAgaWQ6ICdtb3VudGFpbnMnLFxuICAgIGtpY2tlcjogJ0dlb2xvZ3kgRGlzY292ZXJ5IFx1MjAyMiBCdW95YW5jeScsXG4gICAgdGl0bGU6ICdGbG9hdGluZyAzLWttIFdhdGVyLUljZSBNb3VudGFpbnMnLFxuICAgIGJvZHk6ICdZb3UgbW92ZWQgYSB3YXRlci1pY2UgbW91bnRhaW4gYmxvY2shIEF0IFBsdXRvXHUyMDE5cyBmcmlnaWQgdGVtcGVyYXR1cmVzLCBvcmRpbmFyeSB3YXRlciBpY2UgKEhcdTIwODJPKSBpcyBhcyBoYXJkIGFzIGdyYW5pdGUgcm9jayBcdTIwMTQgeWV0IGl0IGlzIGxlc3MgZGVuc2UgdGhhbiBzb2xpZCBuaXRyb2dlbiBpY2UsIHNvIGVudGlyZSAzLWttIG1vdW50YWluIHJhbmdlcyBmbG9hdCBhbmQgZHJpZnQgbGlrZSBpY2ViZXJncyEnLFxuICAgIHRlcm06ICdCdW95YW5jeScsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSB1cHdhcmQgZm9yY2UgdGhhdCBtYWtlcyBhIGxlc3MtZGVuc2UgbWF0ZXJpYWwgKHdhdGVyLWljZSBtb3VudGFpbnMpIGZsb2F0IG9uIHRvcCBvZiBhIGRlbnNlciBtYXRlcmlhbCAoc29saWQgbml0cm9nZW4gZ2xhY2llcnMpLicsXG4gICAgYnV0dG9uTGFiZWw6ICdLZWVwIEV4cGxvcmluZycsXG4gIH0sXG4gIGJhcnljZW50ZXI6IHtcbiAgICBpZDogJ2JhcnljZW50ZXInLFxuICAgIGtpY2tlcjogJ0luc3RydW1lbnQgMiBcdTIwMjIgT3JiaXRhbCBNZWNoYW5pY3MnLFxuICAgIHRpdGxlOiAnQ2hhcm9uICYgVGhlIEJpbmFyeSBCYXJ5Y2VudGVyJyxcbiAgICBib2R5OiAnQ2hhcm9uIGlzIGhhbGYgYXMgd2lkZSBhcyBQbHV0byBcdTIwMTQgaHVnZSBmb3IgYSBtb29uISBEcmFnIENoYXJvbiBvciBzbGlkZSB0aGUgZGlzdGFuY2UgYW5kIG1hc3MgY29udHJvbHMgdG8gbG9jYXRlIHRoZSBiYXJ5Y2VudGVyIChzaGFyZWQgYmFsYW5jZSBwb2ludCkuIE5vdGljZSBob3cgdGhlIGJhcnljZW50ZXIgbW92ZXMgY29tcGxldGVseSBPVVRTSURFIFBsdXRvXHUyMDE5cyBzdXJmYWNlIScsXG4gICAgdGVybTogJ0JhcnljZW50ZXInLFxuICAgIGRlZmluaXRpb246ICdUaGUgY2VudGVyIG9mIG1hc3MgdGhhdCB0d28gb2JqZWN0cyBpbiBzcGFjZSBvcmJpdCBhcm91bmQuIEJlY2F1c2UgUGx1dG8gYW5kIENoYXJvblx1MjAxOXMgYmFyeWNlbnRlciBzaXRzIGluIGVtcHR5IHNwYWNlIGJldHdlZW4gdGhlbSwgbWFueSBzY2llbnRpc3RzIGNhbGwgdGhlbSBhIGJpbmFyeSBwbGFuZXQgc3lzdGVtLicsXG4gICAgYnV0dG9uTGFiZWw6ICdNYXAgdGhlIE9yYml0JyxcbiAgfSxcbiAgYXRtb3NwaGVyZToge1xuICAgIGlkOiAnYXRtb3NwaGVyZScsXG4gICAga2lja2VyOiAnSW5zdHJ1bWVudCAzIFx1MjAyMiBBdG1vc3BoZXJpYyBTcGVjdHJvbWV0ZXInLFxuICAgIHRpdGxlOiAnUGx1dG9cdTIwMTlzIExheWVyZWQgQmx1ZSBUaG9saW4gSGF6ZScsXG4gICAgYm9keTogJ0V2ZW4gdGhvdWdoIFBsdXRvXHUyMDE5cyBhaXIgaXMgMTAwLDAwMCB0aW1lcyB0aGlubmVyIHRoYW4gRWFydGhcdTIwMTlzLCBzdW5saWdodCByZXZlYWxzIH4yMCBkZWxpY2F0ZSBwYWxlLWJsdWUgaGF6ZSBsYXllcnMhIFNsaWRlIHRoZSBBbHRpdHVkZSBTY2FubmVyIGFuZCBVViBGaWx0ZXIgKG9yIGRyYWcgZGlyZWN0bHkgb24gdGhlIHNreSkgdG8gZGVjb2RlIGFsbCB0aHJlZSBhdG1vc3BoZXJpYyBsYXllcnMuJyxcbiAgICB0ZXJtOiAnVGhvbGlucycsXG4gICAgZGVmaW5pdGlvbjogJ0NvbXBsZXggb3JnYW5pYyBtb2xlY3VsZXMgY3JlYXRlZCB3aGVuIHVsdHJhdmlvbGV0IHN1bmxpZ2h0IGJyZWFrcyBhcGFydCBuaXRyb2dlbiBhbmQgbWV0aGFuZSBnYXMuIFRpbnkgdGhvbGluIHBhcnRpY2xlcyBzY2F0dGVyIGJsdWUgbGlnaHQgaW4gdGhlIHNreSBhbmQgc2V0dGxlIGFzIHJ1c3QtcmVkIHNub3cgb24gdGhlIGdyb3VuZCEnLFxuICAgIGJ1dHRvbkxhYmVsOiAnU2NhbiB0aGUgSGF6ZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRklFTERfTE9HUzogRmllbGRMb2dbXSA9IFtcbiAge1xuICAgIGlkOiAnbG9nX2hlYXJ0X2NvbnZlY3Rpb24nLFxuICAgIHRpdGxlOiAnVGhlIEJlYXRpbmcgTml0cm9nZW4gSGVhcnQnLFxuICAgIG1vZGU6ICdjb252ZWN0aW9uJyxcbiAgICB1bmxvY2tIaW50OiAnU3RhYmlsaXplIHlvdXIgZmlyc3Qgbml0cm9nZW4taWNlIGNvbnZlY3Rpb24gY2VsbCBpbiBTcHV0bmlrIFBsYW5pdGlhLicsXG4gICAgZmFjdDogJ1NwdXRuaWsgUGxhbml0aWFcdTIwMTlzIHBvbHlnb25hbCBjZWxscyBhcmUgMjBcdTIwMTM0MCBrbSB3aWRlLiBXYXJtIHNvbGlkIG5pdHJvZ2VuIHNsb3dseSByaXNlcyBpbiBlYWNoIGNlbGxcdTIwMTlzIGNlbnRlciBhbmQgc2lua3MgYWxvbmcgaXRzIG1hcmdpbnMsIGNvbXBsZXRpbmcgb25lIGZ1bGwgb3ZlcnR1cm4gZXZlcnkgfjUwMCwwMDAgeWVhcnMuJyxcbiAgICB2b2NhYlRlcm06ICdTb2xpZC1TdGF0ZSBDb252ZWN0aW9uJyxcbiAgICB2b2NhYkRlZjogJ1Nsb3cgY2h1cm5pbmcgbW90aW9uIGluc2lkZSBhIHNvbGlkIG1hdGVyaWFsIGhlYXRlZCBmcm9tIGJlbG93LCB3aXRob3V0IGV2ZXIgbWVsdGluZyBpbnRvIGEgbGlxdWlkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvZ19ub19jcmF0ZXJzJyxcbiAgICB0aXRsZTogJ1BsdXRvXHUyMDE5cyBDcmF0ZXIgRXJhc2VyJyxcbiAgICBtb2RlOiAnY29udmVjdGlvbicsXG4gICAgdW5sb2NrSGludDogJ1N0YWJpbGl6ZSAzIGNvbnZlY3Rpb24gY2VsbHMgaW4gU3B1dG5payBQbGFuaXRpYS4nLFxuICAgIGZhY3Q6ICdTY2llbnRpc3RzIGNvdW50ZWQgemVybyBpbXBhY3QgY3JhdGVycyBvbiBTcHV0bmlrIFBsYW5pdGlhISBUaGF0IHByb3ZlcyB0aGUgc3VyZmFjZSBpcyBnZW9sb2dpY2FsbHkgeW91bmcgKHVuZGVyIDEwIG1pbGxpb24geWVhcnMgb2xkKSwgY29uc3RhbnRseSBlcmFzZWQgYW5kIHJlbmV3ZWQgYnkgY29udmVjdGluZyBuaXRyb2dlbiBpY2UuJyxcbiAgICB2b2NhYlRlcm06ICdSZXN1cmZhY2luZycsXG4gICAgdm9jYWJEZWY6ICdHZW9sb2dpY2FsIGFjdGl2aXR5IGxpa2UgZ2xhY2llcnMsIHZvbGNhbm9lcywgb3IgY29udmVjdGlvbiB0aGF0IHdpcGVzIGF3YXkgb2xkIGNyYXRlcnMgYW5kIGNyZWF0ZXMgZnJlc2ggdGVycmFpbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfaWNlX21vdW50YWlucycsXG4gICAgdGl0bGU6ICdGbG9hdGluZyBXYXRlci1JY2UgTW91bnRhaW5zJyxcbiAgICBtb2RlOiAnY29udmVjdGlvbicsXG4gICAgdW5sb2NrSGludDogJ0RyYWcgb3IgaW5zcGVjdCBhIGZsb2F0aW5nIDMta20gd2F0ZXItaWNlIG1vdW50YWluIGJsb2NrIG9uIHRoZSBoZWFydC4nLFxuICAgIGZhY3Q6ICdBbC1JZHJpc2kgYW5kIE5vcmdheSBNb250ZXMgcmlzZSAzXHUyMDEzNSBrbSBoaWdoIFx1MjAxNCBhcyB0YWxsIGFzIHRoZSBSb2NreSBNb3VudGFpbnMhIE1hZGUgb2Ygcm9jay1oYXJkIHdhdGVyIGljZSwgdGhleSBhcmUgbGVzcyBkZW5zZSB0aGFuIG5pdHJvZ2VuIGljZSwgc28gY29udmVjdGluZyBnbGFjaWVycyBwdXNoIHRoZW0gaW50byBmbG9hdGluZyBjb2FzdGFsIHJhbmdlcy4nLFxuICAgIHZvY2FiVGVybTogJ1dhdGVyLUljZSBCZWRyb2NrJyxcbiAgICB2b2NhYkRlZjogJ0F0IC0yMzBcdTAwQjBDLCBmcm96ZW4gd2F0ZXIgaXMgYXMgcmlnaWQgYXMgc3RvbmUgYW5kIGZvcm1zIFBsdXRvXHUyMDE5cyBjcnVzdCBhbmQgdG93ZXJpbmcgbW91bnRhaW4gY2hhaW5zLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvZ19zdWJsaW1hdGlvbl9icmVhdGgnLFxuICAgIHRpdGxlOiAnUGx1dG9cdTIwMTlzIFNlYXNvbmFsIEJyZWF0aCcsXG4gICAgbW9kZTogJ2NvbnZlY3Rpb24nLFxuICAgIHVubG9ja0hpbnQ6ICdTdGFiaWxpemUgYWxsIDcgY29udmVjdGlvbiBjZWxscyBhY3Jvc3MgU3B1dG5payBQbGFuaXRpYS4nLFxuICAgIGZhY3Q6ICdBcyBQbHV0byBvcmJpdHMgdGhlIFN1biBvdmVyIDI0OCBFYXJ0aCB5ZWFycywgc3VubGlnaHQgd2FybXMgU3B1dG5payBQbGFuaXRpYSBlbm91Z2ggdG8gc3VibGltYXRlIG5pdHJvZ2VuIGljZSBpbnRvIHRoaW4gYXRtb3NwaGVyZSwgd2hpY2ggbGF0ZXIgcmVmcmVlemVzIGFzIGJyaWdodCBpdm9yeSBmcm9zdCBhY3Jvc3MgdGhlIGJhc2luLicsXG4gICAgdm9jYWJUZXJtOiAnVGhlcm1hbCBFcXVpbGlicml1bScsXG4gICAgdm9jYWJEZWY6ICdBIHN0ZWFkeSBiYWxhbmNlIGJldHdlZW4gaW5jb21pbmcgaGVhdCwgaW50ZXJuYWwgd2FybXRoLCBhbmQgc3VyZmFjZSBjb29saW5nIHRoYXQga2VlcHMgZ2VvbG9naWNhbCBjeWNsZXMgYWN0aXZlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvZ19iYXJ5Y2VudGVyX291dHNpZGUnLFxuICAgIHRpdGxlOiAnVGhlIEJpbmFyeSBQbGFuZXQgRGFuY2UnLFxuICAgIG1vZGU6ICdiYXJ5Y2VudGVyJyxcbiAgICB1bmxvY2tIaW50OiAnTW92ZSB0aGUgYmFyeWNlbnRlciBvdXRzaWRlIFBsdXRvXHUyMDE5cyAxLDE4OCBrbSByYWRpdXMgaW4gdGhlIEJhcnljZW50ZXIgTWFwcGVyLicsXG4gICAgZmFjdDogJ0NoYXJvbiBoYXMgMTIuMiUgb2YgUGx1dG9cdTIwMTlzIG1hc3MgXHUyMDE0IGFib3V0IDEwXHUwMEQ3IGhlYXZpZXIgcmVsYXRpdmUgdG8gaXRzIHBsYW5ldCB0aGFuIEVhcnRoXHUyMDE5cyBNb29uISBUaGF0IHB1bGxzIHRoZWlyIHNoYXJlZCBiYXJ5Y2VudGVyIH45NjAga20gYWJvdmUgUGx1dG9cdTIwMTlzIHN1cmZhY2UgaW50byBvcGVuIHNwYWNlLicsXG4gICAgdm9jYWJUZXJtOiAnQmluYXJ5IFN5c3RlbScsXG4gICAgdm9jYWJEZWY6ICdUd28gd29ybGRzIHRoYXQgb3JiaXQgYSBzaGFyZWQgY2VudGVyIG9mIG1hc3MgbG9jYXRlZCBvdXRzaWRlIGJvdGggYm9kaWVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvZ190aWRhbF9sb2NrJyxcbiAgICB0aXRsZTogJ0ZhY2UtdG8tRmFjZSBGb3JldmVyJyxcbiAgICBtb2RlOiAnYmFyeWNlbnRlcicsXG4gICAgdW5sb2NrSGludDogJ0NhbGlicmF0ZSBQbHV0b1x1MjAxM0NoYXJvbiB0byByZWFsIG9yYml0YWwgdmFsdWVzICh+MTksNjAwIGttICYgfjEyJSBtYXNzKSBhbmQgbG9jayB0aGUgc3VydmV5LicsXG4gICAgZmFjdDogJ1BsdXRvIGFuZCBDaGFyb24gYXJlIG11dHVhbGx5IHRpZGFsbHkgbG9ja2VkOiBib3RoIHNwaW4gb25jZSBldmVyeSA2LjM5IEVhcnRoIGRheXMuIElmIHlvdSBzdG9vZCBvbiBTcHV0bmlrIFBsYW5pdGlhLCBDaGFyb24gd291bGQgaGFuZyBtb3Rpb25sZXNzIGluIHRoZSBleGFjdCBzYW1lIHNwb3QgaW4gdGhlIHNreSBmb3JldmVyIScsXG4gICAgdm9jYWJUZXJtOiAnVGlkYWwgTG9ja2luZycsXG4gICAgdm9jYWJEZWY6ICdXaGVuIGdyYXZpdHkgc3luY2hyb25pemVzIGEgd29ybGRcdTIwMTlzIHJvdGF0aW9uIHBlcmlvZCB3aXRoIGl0cyBvcmJpdGFsIHBlcmlvZCBzbyB0aGUgc2FtZSBzaWRlIGFsd2F5cyBmYWNlcyBpdHMgcGFydG5lci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfYmx1ZV9oYXplJyxcbiAgICB0aXRsZTogJzIwIExheWVycyBvZiBCbHVlIFRob2xpbiBIYXplJyxcbiAgICBtb2RlOiAnYXRtb3NwaGVyZScsXG4gICAgdW5sb2NrSGludDogJ0RlY29kZSB0aGUgU3RyYXRvc3BoZXJpYyBCbHVlIFRob2xpbiBIYXplIGJhbmQgaW4gdGhlIEhhemUgRGVjb2Rlci4nLFxuICAgIGZhY3Q6ICdCYWNrbGl0IGJ5IHRoZSBkaXN0YW50IFN1biwgUGx1dG8gZ2xvd3Mgd2l0aCBhIHN0cmlraW5nIHBhbGUtYmx1ZSByaW5nIG1hZGUgb2YgfjIwIHRoaW4gaGF6ZSBsYXllcnMgc3RyZXRjaGluZyAyMDAga20gaGlnaC4gVGlueSB0aG9saW4gcGFydGljbGVzIHNjYXR0ZXIgYmx1ZSBzdW5saWdodCBqdXN0IGxpa2UgRWFydGhcdTIwMTlzIG5pdHJvZ2VuIHNreS4nLFxuICAgIHZvY2FiVGVybTogJ1JheWxlaWdoIFNjYXR0ZXJpbmcnLFxuICAgIHZvY2FiRGVmOiAnVGhlIHdheSB0aW55IGdhcyBtb2xlY3VsZXMgYW5kIGhhemUgcGFydGljbGVzIHNjYXR0ZXIgc2hvcnQgYmx1ZSB3YXZlbGVuZ3RocyBvZiBzdW5saWdodCBtb3JlIHN0cm9uZ2x5IHRoYW4gcmVkIGxpZ2h0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvZ19ydXN0X3Nub3cnLFxuICAgIHRpdGxlOiAnUnVzdC1SZWQgVGhvbGluIFNub3cnLFxuICAgIG1vZGU6ICdhdG1vc3BoZXJlJyxcbiAgICB1bmxvY2tIaW50OiAnRGVjb2RlIGFsbCAzIGF0bW9zcGhlcmljIGxheWVycyBpbiB0aGUgQmx1ZSBIYXplIERlY29kZXIuJyxcbiAgICBmYWN0OiAnQXMgdGhvbGluIGhhemUgcGFydGljbGVzIGNsdW1wIHRvZ2V0aGVyIGFuZCBncm93IGhlYXZpZXIsIHRoZXkgZ2VudGx5IHNub3cgZG93biBvbnRvIFBsdXRvXHUyMDE5cyBzdXJmYWNlIFx1MjAxNCBwYWludGluZyBkYXJrIGVxdWF0b3JpYWwgcmVnaW9ucyBsaWtlIEN0aHVsaHUgTWFjdWxhIGEgZGVlcCBydXN0LXJlZCBjb2xvciEnLFxuICAgIHZvY2FiVGVybTogJ1Bob3RvY2hlbWlzdHJ5JyxcbiAgICB2b2NhYkRlZjogJ0NoZW1pY2FsIHJlYWN0aW9ucyBwb3dlcmVkIGJ5IHN1bmxpZ2h0LCBzdWNoIGFzIFVWIHJheXMgdHJhbnNmb3JtaW5nIG1ldGhhbmUgZ2FzIGludG8gcmVkZGlzaCBvcmdhbmljIHRob2xpbnMuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQXRtb3NwaGVyZUxheWVyLCBBdG1vc3BoZXJlU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBWaWV3cG9ydFJlY3QgfSBmcm9tICcuL2NvbnZlY3Rpb24nO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbEF0bW9zcGhlcmVTdGF0ZSgpOiBBdG1vc3BoZXJlU3RhdGUge1xuICBjb25zdCBsYXllcnM6IEF0bW9zcGhlcmVMYXllcltdID0gW1xuICAgIHtcbiAgICAgIGlkOiAndHJvcG9zcGhlcmUnLFxuICAgICAgbmFtZTogJ05cdTIwODIgLyBDSFx1MjA4NCBUcm9wb3NwaGVyZScsXG4gICAgICBhbHRNaW46IDgsXG4gICAgICBhbHRNYXg6IDQyLFxuICAgICAgdXZNaW46IDMzMCxcbiAgICAgIHV2TWF4OiA0MzAsXG4gICAgICBjb2xvcjogJyNEOEVFRkYnLFxuICAgICAgZGVjb2RlZDogZmFsc2UsXG4gICAgICBzY2FuUHJvZ3Jlc3M6IDAsXG4gICAgICBzdW1tYXJ5OiAnVGhpbiBuaXRyb2dlbi1tZXRoYW5lIG1pc3QgZmVkIGJ5IGRhaWx5IHN1YmxpbWF0aW9uIGZyb20gU3B1dG5payBQbGFuaXRpYS4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICd0aG9saW5faGF6ZScsXG4gICAgICBuYW1lOiAnQmx1ZSBUaG9saW4gSGF6ZSBTdHJhdGEnLFxuICAgICAgYWx0TWluOiA1NSxcbiAgICAgIGFsdE1heDogMTIwLFxuICAgICAgdXZNaW46IDIyMCxcbiAgICAgIHV2TWF4OiAzMTAsXG4gICAgICBjb2xvcjogJyM3Q0M2RkUnLFxuICAgICAgZGVjb2RlZDogZmFsc2UsXG4gICAgICBzY2FuUHJvZ3Jlc3M6IDAsXG4gICAgICBzdW1tYXJ5OiAnfjIwIGxheWVyZWQgb3JnYW5pYyBoYXplIGJhbmRzIHNjYXR0ZXJpbmcgcGFsZS1ibHVlIHN1bmxpZ2h0IGFjcm9zcyBQbHV0b1x1MjAxOXMgbGltYi4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdleG9zcGhlcmUnLFxuICAgICAgbmFtZTogJ0VzY2FwaW5nIFVwcGVyIEV4b3NwaGVyZScsXG4gICAgICBhbHRNaW46IDEzNSxcbiAgICAgIGFsdE1heDogMTkyLFxuICAgICAgdXZNaW46IDE1NSxcbiAgICAgIHV2TWF4OiAyMzAsXG4gICAgICBjb2xvcjogJyM1QjlCRTYnLFxuICAgICAgZGVjb2RlZDogZmFsc2UsXG4gICAgICBzY2FuUHJvZ3Jlc3M6IDAsXG4gICAgICBzdW1tYXJ5OiAnVVYtd2FybWVkIHVwcGVyIGdhcyBnZW50bHkgZXNjYXBpbmcgaW50byBzcGFjZSB3aGlsZSBoZWF2eSB0aG9saW5zIHNub3cgZG93bndhcmQuJyxcbiAgICB9LFxuICBdO1xuXG4gIHJldHVybiB7XG4gICAgYWx0aXR1ZGVLbTogODUsXG4gICAgdXZGaWx0ZXJObTogMjY1LFxuICAgIGFjdGl2ZUxheWVySWQ6ICd0aG9saW5faGF6ZScsXG4gICAgbGF5ZXJzLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QWxpZ25lZExheWVyKHN0YXRlOiBBdG1vc3BoZXJlU3RhdGUpOiBBdG1vc3BoZXJlTGF5ZXIgfCBudWxsIHtcbiAgZm9yIChjb25zdCBsYXllciBvZiBzdGF0ZS5sYXllcnMpIHtcbiAgICBjb25zdCBhbHRNYXRjaCA9IHN0YXRlLmFsdGl0dWRlS20gPj0gbGF5ZXIuYWx0TWluICYmIHN0YXRlLmFsdGl0dWRlS20gPD0gbGF5ZXIuYWx0TWF4O1xuICAgIGNvbnN0IHV2TWF0Y2ggPSBzdGF0ZS51dkZpbHRlck5tID49IGxheWVyLnV2TWluICYmIHN0YXRlLnV2RmlsdGVyTm0gPD0gbGF5ZXIudXZNYXg7XG4gICAgaWYgKGFsdE1hdGNoICYmIHV2TWF0Y2gpIHJldHVybiBsYXllcjtcbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBBdG1vc3BoZXJlKFxuICBzdGF0ZTogQXRtb3NwaGVyZVN0YXRlLFxuICBkdDogbnVtYmVyLFxuICBvbkxheWVyRGVjb2RlZDogKGxheWVyOiBBdG1vc3BoZXJlTGF5ZXIsIGFsbERlY29kZWQ6IGJvb2xlYW4pID0+IHZvaWRcbik6IHZvaWQge1xuICBjb25zdCBhbGlnbmVkID0gZ2V0QWxpZ25lZExheWVyKHN0YXRlKTtcbiAgc3RhdGUuYWN0aXZlTGF5ZXJJZCA9IGFsaWduZWQgPyBhbGlnbmVkLmlkIDogbnVsbDtcblxuICBmb3IgKGNvbnN0IGxheWVyIG9mIHN0YXRlLmxheWVycykge1xuICAgIGlmIChsYXllci5kZWNvZGVkKSB7XG4gICAgICBsYXllci5zY2FuUHJvZ3Jlc3MgPSAxMDA7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgaWYgKGFsaWduZWQgJiYgYWxpZ25lZC5pZCA9PT0gbGF5ZXIuaWQpIHtcbiAgICAgIGxheWVyLnNjYW5Qcm9ncmVzcyA9IE1hdGgubWluKDEwMCwgbGF5ZXIuc2NhblByb2dyZXNzICsgNDIgKiBkdCk7XG4gICAgICBpZiAobGF5ZXIuc2NhblByb2dyZXNzID49IDEwMCkge1xuICAgICAgICBsYXllci5kZWNvZGVkID0gdHJ1ZTtcbiAgICAgICAgY29uc3QgYWxsRGVjb2RlZCA9IHN0YXRlLmxheWVycy5ldmVyeSgobCkgPT4gbC5kZWNvZGVkKTtcbiAgICAgICAgb25MYXllckRlY29kZWQobGF5ZXIsIGFsbERlY29kZWQpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBsYXllci5zY2FuUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCBsYXllci5zY2FuUHJvZ3Jlc3MgLSAxOCAqIGR0KTtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlckF0bW9zcGhlcmVTY2VuZShcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHZwOiBWaWV3cG9ydFJlY3QsXG4gIHN0YXRlOiBBdG1vc3BoZXJlU3RhdGUsXG4gIHRpbWU6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IGN4ID0gdnAueCArIHZwLncgKiAwLjU7XG4gIC8vIExhcmdlIGN1cnZlZCBob3Jpem9uIG9mIFBsdXRvIGF0IHRoZSBib3R0b20gb2YgdGhlIHZpZXdwb3J0XG4gIGNvbnN0IGhvcml6b25SID0gTWF0aC5tYXgodnAudywgdnAuaCkgKiAxLjE1O1xuICBjb25zdCBob3Jpem9uQ3kgPSB2cC55ICsgdnAuaCAqIDAuODAgKyBob3Jpem9uUjtcbiAgY29uc3Qgc2t5SGVpZ2h0ID0gdnAuaCAqIDAuNjI7IC8vIDAuLjIwMCBrbSBtYXBwZWQgdmVydGljYWxseSBhYm92ZSBob3Jpem9uXG5cbiAgY29uc3QgYWx0VG9ZID0gKGFsdEttOiBudW1iZXIpID0+IHZwLnkgKyB2cC5oICogMC44MCAtIChhbHRLbSAvIDIwMCkgKiBza3lIZWlnaHQ7XG5cbiAgY3R4LnNhdmUoKTtcblxuICAvLyAxLiBMYXllcmVkIHBhbGUtYmx1ZSBhdG1vc3BoZXJpYyBnbG93IGFyY2hpbmcgb3ZlciB0aGUgbGltYlxuICBjb25zdCBhdG1HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgIGN4LFxuICAgIGhvcml6b25DeSxcbiAgICBob3Jpem9uUixcbiAgICBjeCxcbiAgICBob3Jpem9uQ3ksXG4gICAgaG9yaXpvblIgKyBza3lIZWlnaHQgKiAxLjEyXG4gICk7XG4gIGF0bUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE2OCwgMjIwLCAyNTUsIDAuNTgpJyk7XG4gIGF0bUdyYWQuYWRkQ29sb3JTdG9wKDAuMjgsICdyZ2JhKDEyNCwgMTk4LCAyNTQsIDAuMzQpJyk7XG4gIGF0bUdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICdyZ2JhKDcyLCAxMzYsIDIxMiwgMC4xNCknKTtcbiAgYXRtR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNywgMTEsIDIwLCAwKScpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBhdG1HcmFkO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGhvcml6b25DeSwgaG9yaXpvblIgKyBza3lIZWlnaHQgKiAxLjEyLCBNYXRoLlBJICogMS4xLCBNYXRoLlBJICogMS45KTtcbiAgY3R4LmxpbmVUbyhjeCwgaG9yaXpvbkN5KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIDIuIH4xOCBkZWxpY2F0ZSBjb25jZW50cmljIHRob2xpbiBoYXplIHN0cmF0YSBhcmNzXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgIGNvbnN0IGFsdCA9IDEyICsgaSAqIDEwLjI7XG4gICAgY29uc3QgciA9IGhvcml6b25SICsgKGFsdCAvIDIwMCkgKiBza3lIZWlnaHQ7XG4gICAgY29uc3Qgc2hpbW1lciA9IDAuMDggKyAwLjA4ICogTWF0aC5zaW4odGltZSAqIDEuMiArIGkgKiAwLjcpO1xuICAgIGNvbnN0IGluVGhvbGluQmFuZCA9IGFsdCA+PSA1MCAmJiBhbHQgPD0gMTI1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBob3Jpem9uQ3ksIHIsIE1hdGguUEkgKiAxLjIyLCBNYXRoLlBJICogMS43OCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaW5UaG9saW5CYW5kXG4gICAgICA/IGByZ2JhKDE2OCwgMjIwLCAyNTUsICR7KDAuMjQgKyBzaGltbWVyKS50b0ZpeGVkKDMpfSlgXG4gICAgICA6IGByZ2JhKDEyNCwgMTk4LCAyNTQsICR7KDAuMTIgKyBzaGltbWVyICogMC42KS50b0ZpeGVkKDMpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSBpblRob2xpbkJhbmQgPyAyLjAgOiAxLjE7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gMy4gRHJpZnRpbmcgb3JnYW5pYyB0aG9saW4gcGFydGljbGVzIHNldHRsaW5nIHRvd2FyZCB0aGUgcnVzdC10aG9saW4gc3VyZmFjZVxuICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICBjb25zdCBzZWVkID0gaSAqIDE5LjM3O1xuICAgIGNvbnN0IHB4ID0gdnAueCArICgoTWF0aC5zaW4oc2VlZCkgKiAwLjUgKyAwLjUpICogMC44ICsgMC4xKSAqIHZwLnc7XG4gICAgY29uc3QgZmFsbFByb2cgPSAoKHRpbWUgKiAwLjA2ICsgKGkgJSA3KSAqIDAuMTQpICUgMSArIDEpICUgMTtcbiAgICBjb25zdCBweSA9IGFsdFRvWSgxODUgLSBmYWxsUHJvZyAqIDE3NSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGZhbGxQcm9nID4gMC42NSA/ICdyZ2JhKDE4NCwgODMsIDUwLCAwLjY1KScgOiAncmdiYSgxNjgsIDIyMCwgMjU1LCAwLjY4KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocHggKyBNYXRoLnNpbih0aW1lICsgc2VlZCkgKiA2LCBweSwgZmFsbFByb2cgPiAwLjY1ID8gMi4yIDogMS43LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIC8vIDQuIEN1cnZlZCBydXN0LXRob2xpbiAmIGl2b3J5LWZyb3N0IHN1cmZhY2Ugb2YgUGx1dG8gYXQgYm90dG9tXG4gIGNvbnN0IHN1cmZHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBob3Jpem9uQ3kgLSBob3Jpem9uUiAqIDAuMDIsIGhvcml6b25SICogMC45LCBjeCwgaG9yaXpvbkN5LCBob3Jpem9uUik7XG4gIHN1cmZHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzRFMUYxNycpO1xuICBzdXJmR3JhZC5hZGRDb2xvclN0b3AoMC43NSwgJyM4QzNCMkInKTtcbiAgc3VyZkdyYWQuYWRkQ29sb3JTdG9wKDAuOTYsICcjQjg1MzMyJyk7XG4gIHN1cmZHcmFkLmFkZENvbG9yU3RvcCgxLCAnI0Y0RUZFNicpO1xuICBjdHguZmlsbFN0eWxlID0gc3VyZkdyYWQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhjeCwgaG9yaXpvbkN5LCBob3Jpem9uUiwgTWF0aC5QSSAqIDEuMTUsIE1hdGguUEkgKiAxLjg1KTtcbiAgY3R4LmxpbmVUbyh2cC54ICsgdnAudywgdnAueSArIHZwLmgpO1xuICBjdHgubGluZVRvKHZwLngsIHZwLnkgKyB2cC5oKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIEJyaWdodCBiYWNrbGl0IHBhbGUtYmx1ZSBob3Jpem9uIHJpbVxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGhvcml6b25DeSwgaG9yaXpvblIsIE1hdGguUEkgKiAxLjE4LCBNYXRoLlBJICogMS44Mik7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjQThEQ0ZGJztcbiAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyA1LiBIaWdobGlnaHQgZGVjb2RlZCAmIHRhcmdldCBhdG1vc3BoZXJpYyBhbHRpdHVkZSBiYW5kcyBvbiBsZWZ0IGF4aXNcbiAgZm9yIChjb25zdCBsYXllciBvZiBzdGF0ZS5sYXllcnMpIHtcbiAgICBjb25zdCB5TWlkID0gYWx0VG9ZKChsYXllci5hbHRNaW4gKyBsYXllci5hbHRNYXgpICogMC41KTtcbiAgICBjb25zdCBpc0FsaWduZWQgPSBzdGF0ZS5hY3RpdmVMYXllcklkID09PSBsYXllci5pZDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY29uc3QgbHggPSB2cC54ICsgMTg7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGxheWVyLmRlY29kZWQgPyAnIzZGRTNCMCcgOiBpc0FsaWduZWQgPyAnI0ZBRjZFRScgOiAncmdiYSgxNjgsIDIyMCwgMjU1LCAwLjcyKSc7XG4gICAgY29uc3QgbGFiZWwgPSBgJHtsYXllci5kZWNvZGVkID8gJ1x1MjcxMyAnIDogJyd9JHtsYXllci5uYW1lfSAoJHtsYXllci5hbHRNaW59LSR7bGF5ZXIuYWx0TWF4fSBrbSlgO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aDtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTEsIDIwLCAwLjc0KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QobHggLSA2LCB5TWlkIC0gMTAsIHR3ICsgMTIsIDE4LCA1KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsYXllci5kZWNvZGVkID8gJyM2RkUzQjAnIDogaXNBbGlnbmVkID8gJyNGQUY2RUUnIDogJyNBOERDRkYnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgbHgsIHlNaWQgKyAzKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gNi4gQWN0aXZlIFVWIFNwZWN0cm9tZXRlciBTY2FuIExpbmUgYXQgc3RhdGUuYWx0aXR1ZGVLbVxuICBjb25zdCBzY2FuWSA9IGFsdFRvWShzdGF0ZS5hbHRpdHVkZUttKTtcbiAgY29uc3QgYWxpZ25lZCA9IGdldEFsaWduZWRMYXllcihzdGF0ZSk7XG4gIGNvbnN0IGJlYW1Db2xvciA9IGFsaWduZWQgPyAnIzZGRTNCMCcgOiAnIzdDQzZGRSc7XG5cbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHZwLnggKyAxMiwgc2NhblkpO1xuICBjdHgubGluZVRvKHZwLnggKyB2cC53IC0gMTIsIHNjYW5ZKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gYmVhbUNvbG9yO1xuICBjdHgubGluZVdpZHRoID0gYWxpZ25lZCA/IDIuNiA6IDEuNjtcbiAgY3R4LnNldExpbmVEYXNoKGFsaWduZWQgPyBbXSA6IFs4LCA2XSk7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAvLyBTY2FubmVyIHJldGljbGUgcGlsbCBhdCBjZW50ZXJcbiAgY29uc3QgcmV0aWNsZVRleHQgPSBhbGlnbmVkXG4gICAgPyBgU0lHTkFMIExPQ0tFRDogJHthbGlnbmVkLm5hbWUudG9VcHBlckNhc2UoKX0gKCR7TWF0aC5yb3VuZChhbGlnbmVkLnNjYW5Qcm9ncmVzcyl9JSlgXG4gICAgOiBgU0NBTiBBTFQ6ICR7TWF0aC5yb3VuZChzdGF0ZS5hbHRpdHVkZUttKX0ga20gXHUyMDIyIFVWOiAke01hdGgucm91bmQoc3RhdGUudXZGaWx0ZXJObSl9IG5tYDtcbiAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY29uc3QgcncgPSBjdHgubWVhc3VyZVRleHQocmV0aWNsZVRleHQpLndpZHRoO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTEsIDIwLCAwLjg4KSc7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGJlYW1Db2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgucm91bmRSZWN0KGN4IC0gcncgLyAyIC0gMTIsIHNjYW5ZIC0gMjYsIHJ3ICsgMjQsIDIyLCA2KTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHguZmlsbFN0eWxlID0gYWxpZ25lZCA/ICcjNkZFM0IwJyA6ICcjRkFGNkVFJztcbiAgY3R4LmZpbGxUZXh0KHJldGljbGVUZXh0LCBjeCwgc2NhblkgLSAxMSk7XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZUF0bW9zcGhlcmVQb2ludGVyKFxuICBweTogbnVtYmVyLFxuICB2cDogVmlld3BvcnRSZWN0LFxuICBzdGF0ZTogQXRtb3NwaGVyZVN0YXRlXG4pOiB2b2lkIHtcbiAgY29uc3Qgc2t5SGVpZ2h0ID0gdnAuaCAqIDAuNjI7XG4gIGNvbnN0IGhvcml6b25ZID0gdnAueSArIHZwLmggKiAwLjgwO1xuICBjb25zdCBhbHQgPSAoKGhvcml6b25ZIC0gcHkpIC8gc2t5SGVpZ2h0KSAqIDIwMDtcbiAgc3RhdGUuYWx0aXR1ZGVLbSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oMjAwLCBhbHQpKSk7XG59XG4iLCAiaW1wb3J0IHsgQmFyeWNlbnRlclN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgVmlld3BvcnRSZWN0IH0gZnJvbSAnLi9jb252ZWN0aW9uJztcblxuZXhwb3J0IGNvbnN0IFBMVVRPX1JBRElVU19LTSA9IDExODg7XG5leHBvcnQgY29uc3QgUkVBTF9DSEFST05fRElTVF9LTSA9IDE5NTkxO1xuZXhwb3J0IGNvbnN0IFJFQUxfTUFTU19SQVRJT19QQ1QgPSAxMi4yO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbEJhcnljZW50ZXJTdGF0ZSgpOiBCYXJ5Y2VudGVyU3RhdGUge1xuICAvLyBTdGFydCBzbGlnaHRseSBvZmYtdGFyZ2V0IHNvIHRoZSBzdHVkZW50IGFjdGl2ZWx5IGRpc2NvdmVycyB0aGUgYmluYXJ5IGJhcnljZW50ZXIhXG4gIGNvbnN0IGRpc3RhbmNlS20gPSAxMzUwMDtcbiAgY29uc3QgbWFzc1JhdGlvUGN0ID0gNi4wO1xuICBjb25zdCBiYXJ5Y2VudGVyS20gPSBjb21wdXRlQmFyeWNlbnRlckttKGRpc3RhbmNlS20sIG1hc3NSYXRpb1BjdCk7XG4gIHJldHVybiB7XG4gICAgZGlzdGFuY2VLbSxcbiAgICBtYXNzUmF0aW9QY3QsXG4gICAgYmFyeWNlbnRlckttLFxuICAgIG91dHNpZGVQbHV0bzogYmFyeWNlbnRlckttID4gUExVVE9fUkFESVVTX0tNLFxuICAgIG9yYml0QW5nbGU6IDAuNCxcbiAgICBzdXJ2ZXlMb2NrZWQ6IGZhbHNlLFxuICAgIGRyYWdnaW5nQ2hhcm9uOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVCYXJ5Y2VudGVyS20oZGlzdGFuY2VLbTogbnVtYmVyLCBtYXNzUmF0aW9QY3Q6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHEgPSBtYXNzUmF0aW9QY3QgLyAxMDA7XG4gIHJldHVybiBkaXN0YW5jZUttICogKHEgLyAoMSArIHEpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUmVhbFN1cnZleUNhbGlicmF0ZWQoc3RhdGU6IEJhcnljZW50ZXJTdGF0ZSk6IGJvb2xlYW4ge1xuICByZXR1cm4gKFxuICAgIE1hdGguYWJzKHN0YXRlLmRpc3RhbmNlS20gLSBSRUFMX0NIQVJPTl9ESVNUX0tNKSA8PSAyODAwICYmXG4gICAgTWF0aC5hYnMoc3RhdGUubWFzc1JhdGlvUGN0IC0gUkVBTF9NQVNTX1JBVElPX1BDVCkgPD0gMi42XG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGVwQmFyeWNlbnRlcihcbiAgc3RhdGU6IEJhcnljZW50ZXJTdGF0ZSxcbiAgZHQ6IG51bWJlcixcbiAgb25VbmxvY2tMb2c6IChsb2dJZDogc3RyaW5nKSA9PiB2b2lkXG4pOiB2b2lkIHtcbiAgc3RhdGUuYmFyeWNlbnRlckttID0gY29tcHV0ZUJhcnljZW50ZXJLbShzdGF0ZS5kaXN0YW5jZUttLCBzdGF0ZS5tYXNzUmF0aW9QY3QpO1xuICBzdGF0ZS5vdXRzaWRlUGx1dG8gPSBzdGF0ZS5iYXJ5Y2VudGVyS20gPiBQTFVUT19SQURJVVNfS007XG5cbiAgaWYgKHN0YXRlLm91dHNpZGVQbHV0bykge1xuICAgIG9uVW5sb2NrTG9nKCdsb2dfYmFyeWNlbnRlcl9vdXRzaWRlJyk7XG4gIH1cblxuICBpZiAoIXN0YXRlLmRyYWdnaW5nQ2hhcm9uKSB7XG4gICAgLy8gRmFzdGVyIHZpc3VhbCBvcmJpdCB3aGVuIGNsb3NlciAoS2VwbGVyLWluc3BpcmVkIGZlZWwpXG4gICAgY29uc3Qgc3BlZWQgPSAwLjUyICogTWF0aC5wb3coUkVBTF9DSEFST05fRElTVF9LTSAvIE1hdGgubWF4KDYwMDAsIHN0YXRlLmRpc3RhbmNlS20pLCAwLjcpO1xuICAgIHN0YXRlLm9yYml0QW5nbGUgPSAoc3RhdGUub3JiaXRBbmdsZSArIHNwZWVkICogZHQpICUgKE1hdGguUEkgKiAyKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QmFyeWNlbnRlckxheW91dCh2cDogVmlld3BvcnRSZWN0LCBzdGF0ZTogQmFyeWNlbnRlclN0YXRlKSB7XG4gIGNvbnN0IGN4ID0gdnAueCArIHZwLncgKiAwLjU7XG4gIGNvbnN0IGN5ID0gdnAueSArIHZwLmggKiAwLjU7XG4gIGNvbnN0IG1heFNwYW4gPSBNYXRoLm1pbih2cC53LCB2cC5oKSAqIDAuNDI7XG5cbiAgLy8gTWFwIDMwLDAwMCBrbSAtPiBtYXhTcGFuICogMS40NSBzbyBib3RoIG9yYml0cyBmaXQgY2xlYW5seSBvbiBzY3JlZW5cbiAgY29uc3QgcHhQZXJLbSA9IChtYXhTcGFuICogMS4yOCkgLyAyNjAwMDtcbiAgY29uc3QgcGx1dG9SID0gTWF0aC5tYXgoMjQsIE1hdGgubWluKDQ0LCBQTFVUT19SQURJVVNfS00gKiBweFBlckttICogNC4yKSk7XG4gIGNvbnN0IGNoYXJvblIgPSBNYXRoLm1heCgxMywgcGx1dG9SICogTWF0aC5wb3coc3RhdGUubWFzc1JhdGlvUGN0IC8gMTIuMiwgMC4zMykgKiAwLjUyKTtcblxuICAvLyBWaXN1YWxseSBleGFnZ2VyYXRlIGJhcnljZW50ZXIgb2Zmc2V0IHByb3BvcnRpb25hbGx5IHRvIHBsdXRvUiBzbyB0aGUgc3R1ZGVudCBjbGVhcmx5IHNlZXNcbiAgLy8gd2hlbiB0aGUgYmFyeWNlbnRlciBjcm9zc2VzIG91dHNpZGUgUGx1dG8ncyBzdXJmYWNlIGF0IDEsMTg4IGttIVxuICBjb25zdCBwbHV0b09yYml0UHggPSAoc3RhdGUuYmFyeWNlbnRlckttIC8gUExVVE9fUkFESVVTX0tNKSAqIHBsdXRvUjtcbiAgY29uc3QgdG90YWxTZXBQeCA9IE1hdGgubWF4KHBsdXRvUiArIGNoYXJvblIgKyAyOCwgc3RhdGUuZGlzdGFuY2VLbSAqIHB4UGVyS20pO1xuICBjb25zdCBjaGFyb25PcmJpdFB4ID0gTWF0aC5tYXgodG90YWxTZXBQeCAtIHBsdXRvT3JiaXRQeCwgcGx1dG9SICsgY2hhcm9uUiArIDE0KTtcblxuICBjb25zdCBjb3MgPSBNYXRoLmNvcyhzdGF0ZS5vcmJpdEFuZ2xlKTtcbiAgY29uc3Qgc2luID0gTWF0aC5zaW4oc3RhdGUub3JiaXRBbmdsZSk7XG5cbiAgLy8gUGx1dG8gc2l0cyBvcHBvc2l0ZSBDaGFyb24gYWNyb3NzIHRoZSBiYXJ5Y2VudGVyIChjeCwgY3kpXG4gIGNvbnN0IHBsdXRvWCA9IGN4IC0gY29zICogcGx1dG9PcmJpdFB4O1xuICBjb25zdCBwbHV0b1kgPSBjeSAtIHNpbiAqIHBsdXRvT3JiaXRQeDtcbiAgY29uc3QgY2hhcm9uWCA9IGN4ICsgY29zICogY2hhcm9uT3JiaXRQeDtcbiAgY29uc3QgY2hhcm9uWSA9IGN5ICsgc2luICogY2hhcm9uT3JiaXRQeDtcblxuICByZXR1cm4geyBjeCwgY3ksIHBsdXRvUiwgY2hhcm9uUiwgcGx1dG9PcmJpdFB4LCBjaGFyb25PcmJpdFB4LCBwbHV0b1gsIHBsdXRvWSwgY2hhcm9uWCwgY2hhcm9uWSwgcHhQZXJLbSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyQmFyeWNlbnRlclNjZW5lKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgdnA6IFZpZXdwb3J0UmVjdCxcbiAgc3RhdGU6IEJhcnljZW50ZXJTdGF0ZSxcbiAgaW1hZ2VzOiB7IHBsdXRvPzogSFRNTEltYWdlRWxlbWVudDsgY2hhcm9uPzogSFRNTEltYWdlRWxlbWVudCB9XG4pOiB2b2lkIHtcbiAgY29uc3QgbGF5b3V0ID0gZ2V0QmFyeWNlbnRlckxheW91dCh2cCwgc3RhdGUpO1xuICBjb25zdCB7IGN4LCBjeSwgcGx1dG9SLCBjaGFyb25SLCBwbHV0b09yYml0UHgsIGNoYXJvbk9yYml0UHgsIHBsdXRvWCwgcGx1dG9ZLCBjaGFyb25YLCBjaGFyb25ZIH0gPSBsYXlvdXQ7XG5cbiAgY3R4LnNhdmUoKTtcblxuICAvLyBTdWJ0bGUgcG9sYXIgY29vcmRpbmF0ZSBncmlkIGNlbnRlcmVkIG9uIHRoZSBCYXJ5Y2VudGVyXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNCwgMTk4LCAyNTQsIDAuMDkpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGZvciAobGV0IGkgPSAxOyBpIDw9IDQ7IGkrKykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgaSAqIE1hdGgubWluKHZwLncsIHZwLmgpICogMC4xMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIENoYXJvbiBvcmJpdGFsIHBhdGhcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSwgY2hhcm9uT3JiaXRQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjgsIDIyMCwgMjU1LCAwLjQyKSc7XG4gIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICBjdHgubGluZVdpZHRoID0gMS44O1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgLy8gUGx1dG8gb3JiaXRhbCBwYXRoIGFyb3VuZCB0aGUgYmFyeWNlbnRlclxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCBwbHV0b09yYml0UHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUub3V0c2lkZVBsdXRvID8gJ3JnYmEoMTExLCAyMjcsIDE3NiwgMC43OCknIDogJ3JnYmEoMjQ1LCAxODUsIDk4LCAwLjY1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBUaWRhbCBsb2NraW5nIGF4aXMgbGluZSBiZXR3ZWVuIFBsdXRvICYgQ2hhcm9uXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhwbHV0b1gsIHBsdXRvWSk7XG4gIGN0eC5saW5lVG8oY2hhcm9uWCwgY2hhcm9uWSk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MCwgMjQ2LCAyMzgsIDAuMjUpJztcbiAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAvLyBEcmF3IFBsdXRvXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUocGx1dG9YLCBwbHV0b1kpO1xuICAvLyBQbHV0byByb3RhdGVzIHN5bmNocm9ub3VzbHkgKHRpZGFsbHkgbG9ja2VkKSB0byBmYWNlIENoYXJvblxuICBjdHgucm90YXRlKHN0YXRlLm9yYml0QW5nbGUpO1xuICBpZiAoaW1hZ2VzLnBsdXRvICYmIGltYWdlcy5wbHV0by5jb21wbGV0ZSAmJiBpbWFnZXMucGx1dG8ubmF0dXJhbFdpZHRoID4gMCkge1xuICAgIGN0eC5kcmF3SW1hZ2UoaW1hZ2VzLnBsdXRvLCAtcGx1dG9SICogMS4xLCAtcGx1dG9SICogMS4xLCBwbHV0b1IgKiAyLjIsIHBsdXRvUiAqIDIuMik7XG4gIH0gZWxzZSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjQjg1MzMyJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBwbHV0b1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG4gIC8vIFN1cmZhY2UgcmFkaXVzIHJpbmcgKDEsMTg4IGttKVxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoMCwgMCwgcGx1dG9SLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNCwgMTk4LCAyNTQsIDAuNyknO1xuICBjdHgubGluZVdpZHRoID0gMS44O1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gRHJhdyBDaGFyb25cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZShjaGFyb25YLCBjaGFyb25ZKTtcbiAgY3R4LnJvdGF0ZShzdGF0ZS5vcmJpdEFuZ2xlICsgTWF0aC5QSSk7XG4gIGlmIChpbWFnZXMuY2hhcm9uICYmIGltYWdlcy5jaGFyb24uY29tcGxldGUgJiYgaW1hZ2VzLmNoYXJvbi5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgY3R4LmRyYXdJbWFnZShpbWFnZXMuY2hhcm9uLCAtY2hhcm9uUiAqIDEuMDYsIC1jaGFyb25SICogMS4wNiwgY2hhcm9uUiAqIDIuMTIsIGNoYXJvblIgKiAyLjEyKTtcbiAgfSBlbHNlIHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNDOUNGRDYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIGNoYXJvblIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG4gIC8vIEludGVyYWN0aXZlIGRyYWcgaGFsbyBvbiBDaGFyb25cbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKDAsIDAsIGNoYXJvblIgKyA2LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLmRyYWdnaW5nQ2hhcm9uID8gJyNGQUY2RUUnIDogJ3JnYmEoMTI0LCAxOTgsIDI1NCwgMC41NSknO1xuICBjdHgubGluZVdpZHRoID0gc3RhdGUuZHJhZ2dpbmdDaGFyb24gPyAyLjUgOiAxLjQ7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyBEcmF3IGdsb3dpbmcgQmFyeWNlbnRlciBDcm9zc2hhaXIgKCspXG4gIGNvbnN0IGNyb3NzQ29sb3IgPSBzdGF0ZS5vdXRzaWRlUGx1dG8gPyAnIzZGRTNCMCcgOiAnI0Y1Qjk2Mic7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gY3Jvc3NDb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKC0xMSwgMCk7XG4gIGN0eC5saW5lVG8oMTEsIDApO1xuICBjdHgubW92ZVRvKDAsIC0xMSk7XG4gIGN0eC5saW5lVG8oMCwgMTEpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKDAsIDAsIDUuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbFN0eWxlID0gY3Jvc3NDb2xvcjtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyBDcmlzcCBsYWJlbHMgZm9yIFBsdXRvLCBDaGFyb24sIGFuZCBCYXJ5Y2VudGVyXG4gIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG5cbiAgZHJhd1RhZyhjdHgsIHBsdXRvWCwgcGx1dG9ZICsgcGx1dG9SICsgMTYsICdQTFVUTycsICcjRkFGNkVFJyk7XG4gIGRyYXdUYWcoY3R4LCBjaGFyb25YLCBjaGFyb25ZICsgY2hhcm9uUiArIDE4LCAnQ0hBUk9OIChEUkFHKScsICcjQThEQ0ZGJyk7XG4gIGRyYXdUYWcoXG4gICAgY3R4LFxuICAgIGN4LFxuICAgIGN5IC0gMjAsXG4gICAgc3RhdGUub3V0c2lkZVBsdXRvID8gJ1x1MjYwNSBCQVJZQ0VOVEVSIChPVVRTSURFIFBMVVRPISknIDogJ0JBUllDRU5URVIgKElOU0lERSBQTFVUTyknLFxuICAgIGNyb3NzQ29sb3JcbiAgKTtcblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3VGFnKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gIGNvbnN0IHcgPSBjdHgubWVhc3VyZVRleHQodGV4dCkud2lkdGg7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxMSwgMjAsIDAuOCknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5yb3VuZFJlY3QoeCAtIHcgLyAyIC0gNywgeSAtIDExLCB3ICsgMTQsIDE4LCA1KTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICBjdHguZmlsbFRleHQodGV4dCwgeCwgeSArIDIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlQmFyeWNlbnRlclBvaW50ZXJEb3duKFxuICBweDogbnVtYmVyLFxuICBweTogbnVtYmVyLFxuICB2cDogVmlld3BvcnRSZWN0LFxuICBzdGF0ZTogQmFyeWNlbnRlclN0YXRlXG4pOiBib29sZWFuIHtcbiAgY29uc3QgeyBjaGFyb25YLCBjaGFyb25ZLCBjaGFyb25SIH0gPSBnZXRCYXJ5Y2VudGVyTGF5b3V0KHZwLCBzdGF0ZSk7XG4gIGlmIChNYXRoLmh5cG90KHB4IC0gY2hhcm9uWCwgcHkgLSBjaGFyb25ZKSA8PSBNYXRoLm1heCgzNiwgY2hhcm9uUiArIDE4KSkge1xuICAgIHN0YXRlLmRyYWdnaW5nQ2hhcm9uID0gdHJ1ZTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuICByZXR1cm4gZmFsc2U7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVCYXJ5Y2VudGVyUG9pbnRlck1vdmUoXG4gIHB4OiBudW1iZXIsXG4gIHB5OiBudW1iZXIsXG4gIHZwOiBWaWV3cG9ydFJlY3QsXG4gIHN0YXRlOiBCYXJ5Y2VudGVyU3RhdGVcbik6IGJvb2xlYW4ge1xuICBpZiAoIXN0YXRlLmRyYWdnaW5nQ2hhcm9uKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHsgY3gsIGN5LCBweFBlckttIH0gPSBnZXRCYXJ5Y2VudGVyTGF5b3V0KHZwLCBzdGF0ZSk7XG4gIGNvbnN0IGR4ID0gcHggLSBjeDtcbiAgY29uc3QgZHkgPSBweSAtIGN5O1xuICBzdGF0ZS5vcmJpdEFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICBjb25zdCBkaXN0UHggPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gIGNvbnN0IGVzdEttID0gTWF0aC5yb3VuZChNYXRoLm1heCg2MDAwLCBNYXRoLm1pbigzMDAwMCwgZGlzdFB4IC8gcHhQZXJLbSkpKTtcbiAgc3RhdGUuZGlzdGFuY2VLbSA9IGVzdEttO1xuICBzdGF0ZS5iYXJ5Y2VudGVyS20gPSBjb21wdXRlQmFyeWNlbnRlckttKHN0YXRlLmRpc3RhbmNlS20sIHN0YXRlLm1hc3NSYXRpb1BjdCk7XG4gIHN0YXRlLm91dHNpZGVQbHV0byA9IHN0YXRlLmJhcnljZW50ZXJLbSA+IFBMVVRPX1JBRElVU19LTTtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVCYXJ5Y2VudGVyUG9pbnRlclVwKHN0YXRlOiBCYXJ5Y2VudGVyU3RhdGUpOiB2b2lkIHtcbiAgc3RhdGUuZHJhZ2dpbmdDaGFyb24gPSBmYWxzZTtcbn1cbiIsICJpbXBvcnQgeyBDb252ZWN0aW9uQ2VsbCwgQ29udmVjdGlvblN0YXRlLCBNb3VudGFpbkJsb2NrIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbnZlY3Rpb25DYWxsYmFja3Mge1xuICBvblVubG9ja0xvZzogKGxvZ0lkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uTW91bnRhaW5GaXJzdERyYWc6ICgpID0+IHZvaWQ7XG4gIG9uR2xhY2lhbEZyZWV6ZTogKHJlYXNvbjogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFZpZXdwb3J0UmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZnVuY3Rpb24gbWFrZUhleFBvbHlnb24oY3g6IG51bWJlciwgY3k6IG51bWJlciwgcjogbnVtYmVyLCBzaWRlczogbnVtYmVyLCBzZWVkOiBudW1iZXIpOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+IHtcbiAgY29uc3QgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc2lkZXM7IGkrKykge1xuICAgIGNvbnN0IGEgPSAoaSAvIHNpZGVzKSAqIE1hdGguUEkgKiAyICsgc2VlZCAqIDAuNDU7XG4gICAgY29uc3Qgaml0dGVyID0gMC44OCArIDAuMiAqIE1hdGguc2luKHNlZWQgKiAzLjEgKyBpICogMi4zKTtcbiAgICBwdHMucHVzaCh7XG4gICAgICB4OiBjeCArIE1hdGguY29zKGEpICogciAqIGppdHRlcixcbiAgICAgIHk6IGN5ICsgTWF0aC5zaW4oYSkgKiByICogaml0dGVyLFxuICAgIH0pO1xuICB9XG4gIHJldHVybiBwdHM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsQ29udmVjdGlvblN0YXRlKCk6IENvbnZlY3Rpb25TdGF0ZSB7XG4gIGNvbnN0IGNlbGxTcGVjczogQXJyYXk8W251bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgIFstMC4yOCwgLTAuMzAsIDAuMjcsIDZdLFxuICAgIFswLjE0LCAtMC4zNCwgMC4yNSwgNl0sXG4gICAgWy0wLjQ0LCAwLjA0LCAwLjI2LCA2XSxcbiAgICBbLTAuMDQsIC0wLjAyLCAwLjI4LCA3XSxcbiAgICBbMC4zNCwgLTAuMDIsIDAuMjQsIDZdLFxuICAgIFstMC4xOCwgMC4zNCwgMC4yNiwgNl0sXG4gICAgWzAuMTYsIDAuMzIsIDAuMjQsIDZdLFxuICBdO1xuXG4gIGNvbnN0IGNlbGxzOiBDb252ZWN0aW9uQ2VsbFtdID0gY2VsbFNwZWNzLm1hcCgoW2N4LCBjeSwgcmFkaXVzLCBzaWRlc10sIGlkeCkgPT4gKHtcbiAgICBpZDogaWR4LFxuICAgIGN4LFxuICAgIGN5LFxuICAgIHJhZGl1cyxcbiAgICB2ZXJ0aWNlczogbWFrZUhleFBvbHlnb24oY3gsIGN5LCByYWRpdXMsIHNpZGVzLCBpZHggKyAxLjIpLFxuICAgIHN0YWJpbGl0eTogMTggKyAoaWR4ICUgMykgKiA2LFxuICAgIHN0YWJpbGl6ZWQ6IGZhbHNlLFxuICAgIHBoYXNlOiBpZHggKiAwLjksXG4gICAgdGVtcEs6IDM3LjIsXG4gIH0pKTtcblxuICBjb25zdCBtb3VudGFpbnM6IE1vdW50YWluQmxvY2tbXSA9IFtcbiAgICB7IGlkOiAwLCBuYW1lOiAnQWwtSWRyaXNpIE1vbnRlcycsIHg6IC0wLjUyLCB5OiAtMC4yMCwgdng6IDAsIHZ5OiAwLCBzY2FsZTogMC45Miwgcm90OiAtMC4yNSwgZHJhZ2dpbmc6IGZhbHNlIH0sXG4gICAgeyBpZDogMSwgbmFtZTogJ05vcmdheSBNb250ZXMnLCB4OiAtMC40NiwgeTogMC4zMiwgdng6IDAsIHZ5OiAwLCBzY2FsZTogMS4wLCByb3Q6IDAuMTgsIGRyYWdnaW5nOiBmYWxzZSB9LFxuICAgIHsgaWQ6IDIsIG5hbWU6ICdIaWxsYXJ5IE1vbnRlcycsIHg6IC0wLjU2LCB5OiAwLjA2LCB2eDogMCwgdnk6IDAsIHNjYWxlOiAwLjgyLCByb3Q6IDAuNDUsIGRyYWdnaW5nOiBmYWxzZSB9LFxuICAgIHsgaWQ6IDMsIG5hbWU6ICdUZW56aW5nIE1vbnRlcycsIHg6IC0wLjI2LCB5OiAwLjU2LCB2eDogMCwgdnk6IDAsIHNjYWxlOiAwLjg4LCByb3Q6IC0wLjM4LCBkcmFnZ2luZzogZmFsc2UgfSxcbiAgXTtcblxuICByZXR1cm4ge1xuICAgIGhlYXRGbHV4OiA1NixcbiAgICBpY2VEZXB0aDogNTgsXG4gICAgc3VibGltYXRpb246IDQ2LFxuICAgIGhlYWx0aDogNzIsXG4gICAgZnJlZXplUHJvZ3Jlc3M6IDAsXG4gICAgcmF5bGVpZ2hOdW1iZXI6IDE0NTAsXG4gICAgc3RhYmlsaXplZENvdW50OiAwLFxuICAgIHNlbGVjdGVkQ2VsbElkOiAzLFxuICAgIG1vdW50YWluSW5zcGVjdGVkOiBmYWxzZSxcbiAgICBjZWxscyxcbiAgICBtb3VudGFpbnMsXG4gIH07XG59XG5cbi8vIEhlYXJ0LXNoYXBlZCBTcHV0bmlrIFBsYW5pdGlhIGJhc2luIGJvdW5kYXJ5IGluIG5vcm1hbGl6ZWQgY29vcmRzIFstMSwgMV1cbmZ1bmN0aW9uIHRyYWNlSGVhcnRQYXRoKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBzY2FsZTogbnVtYmVyKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeCwgY3kgKyBzY2FsZSAqIDAuODIpO1xuICBjdHguYmV6aWVyQ3VydmVUbyhcbiAgICBjeCAtIHNjYWxlICogMC45OCwgY3kgKyBzY2FsZSAqIDAuMzgsXG4gICAgY3ggLSBzY2FsZSAqIDEuMDIsIGN5IC0gc2NhbGUgKiAwLjUyLFxuICAgIGN4IC0gc2NhbGUgKiAwLjQyLCBjeSAtIHNjYWxlICogMC43MlxuICApO1xuICBjdHguYmV6aWVyQ3VydmVUbyhcbiAgICBjeCAtIHNjYWxlICogMC4xMiwgY3kgLSBzY2FsZSAqIDAuODIsXG4gICAgY3ggKyBzY2FsZSAqIDAuMDIsIGN5IC0gc2NhbGUgKiAwLjU2LFxuICAgIGN4ICsgc2NhbGUgKiAwLjA2LCBjeSAtIHNjYWxlICogMC40NlxuICApO1xuICBjdHguYmV6aWVyQ3VydmVUbyhcbiAgICBjeCArIHNjYWxlICogMC4yMCwgY3kgLSBzY2FsZSAqIDAuNzgsXG4gICAgY3ggKyBzY2FsZSAqIDAuODQsIGN5IC0gc2NhbGUgKiAwLjcwLFxuICAgIGN4ICsgc2NhbGUgKiAwLjc4LCBjeSAtIHNjYWxlICogMC4xMFxuICApO1xuICBjdHguYmV6aWVyQ3VydmVUbyhcbiAgICBjeCArIHNjYWxlICogMC43NCwgY3kgKyBzY2FsZSAqIDAuMzYsXG4gICAgY3ggKyBzY2FsZSAqIDAuMzQsIGN5ICsgc2NhbGUgKiAwLjY2LFxuICAgIGN4LCBjeSArIHNjYWxlICogMC44MlxuICApO1xuICBjdHguY2xvc2VQYXRoKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGVwQ29udmVjdGlvbihcbiAgc3RhdGU6IENvbnZlY3Rpb25TdGF0ZSxcbiAgZHQ6IG51bWJlcixcbiAgdGltZTogbnVtYmVyLFxuICBjYjogQ29udmVjdGlvbkNhbGxiYWNrcyxcbiAgaXNQbGF5aW5nOiBib29sZWFuXG4pOiB2b2lkIHtcbiAgLy8gSWRlYWwgcGFyYW1ldGVyIHdpbmRvd3MgZm9yIGFjdGl2ZSBuaXRyb2dlbi1pY2UgY29udmVjdGlvblxuICBjb25zdCBoZWF0U2NvcmUgPSAxIC0gTWF0aC5taW4oMSwgTWF0aC5hYnMoc3RhdGUuaGVhdEZsdXggLSA2NCkgLyAzNik7XG4gIGNvbnN0IGRlcHRoU2NvcmUgPSAxIC0gTWF0aC5taW4oMSwgTWF0aC5hYnMoc3RhdGUuaWNlRGVwdGggLSA2MikgLyAzOCk7XG4gIGNvbnN0IHN1YlNjb3JlID0gMSAtIE1hdGgubWluKDEsIE1hdGguYWJzKHN0YXRlLnN1YmxpbWF0aW9uIC0gNDYpIC8gMzYpO1xuXG4gIC8vIENyaXRpY2FsIGxvdy1oZWF0IG9yIGV4dHJlbWUtaW1iYWxhbmNlIHBlbmFsdHlcbiAgY29uc3QgbG93SGVhdFBlbmFsdHkgPSBzdGF0ZS5oZWF0Rmx1eCA8IDIwID8gKDIwIC0gc3RhdGUuaGVhdEZsdXgpICogMi40IDogMDtcbiAgY29uc3Qgc2hhbGxvd0ljZVBlbmFsdHkgPSBzdGF0ZS5pY2VEZXB0aCA8IDE2ID8gKDE2IC0gc3RhdGUuaWNlRGVwdGgpICogMi4wIDogMDtcbiAgY29uc3Qgc3ViUGVuYWx0eSA9IHN0YXRlLnN1YmxpbWF0aW9uID4gODYgPyAoc3RhdGUuc3VibGltYXRpb24gLSA4NikgKiAyLjIgOiAwO1xuXG4gIGNvbnN0IHJhd0hlYWx0aCA9IE1hdGgubWF4KFxuICAgIDAsXG4gICAgTWF0aC5taW4oMTAwLCAoaGVhdFNjb3JlICogMC40NCArIGRlcHRoU2NvcmUgKiAwLjMyICsgc3ViU2NvcmUgKiAwLjI0KSAqIDEwOCAtIGxvd0hlYXRQZW5hbHR5IC0gc2hhbGxvd0ljZVBlbmFsdHkgLSBzdWJQZW5hbHR5KVxuICApO1xuICBzdGF0ZS5oZWFsdGggKz0gKHJhd0hlYWx0aCAtIHN0YXRlLmhlYWx0aCkgKiBNYXRoLm1pbigxLCBkdCAqIDMuNSk7XG5cbiAgLy8gUmF5bGVpZ2ggbnVtYmVyIGVzdGltYXRlIChjcml0aWNhbCBSYSB+IDExMDAgZm9yIHNvbGlkIE4yIGNvbnZlY3Rpb24pXG4gIGNvbnN0IHRhcmdldFJhID0gTWF0aC5yb3VuZChcbiAgICBNYXRoLm1heCgxMjAsIChzdGF0ZS5oZWF0Rmx1eCAqIDIyICsgc3RhdGUuaWNlRGVwdGggKiAxNikgKiAoMSAtIE1hdGguYWJzKHN0YXRlLnN1YmxpbWF0aW9uIC0gNDgpIC8gMTQwKSlcbiAgKTtcbiAgc3RhdGUucmF5bGVpZ2hOdW1iZXIgKz0gKHRhcmdldFJhIC0gc3RhdGUucmF5bGVpZ2hOdW1iZXIpICogTWF0aC5taW4oMSwgZHQgKiA0KTtcblxuICBpZiAoIWlzUGxheWluZykge1xuICAgIC8vIEdlbnRsZSBpZGxlIGFuaW1hdGlvbiBvbiB0aXRsZSBzY3JlZW5cbiAgICBmb3IgKGNvbnN0IGMgb2Ygc3RhdGUuY2VsbHMpIHtcbiAgICAgIGMucGhhc2UgKz0gZHQgKiAwLjg1O1xuICAgIH1cbiAgICByZXR1cm47XG4gIH1cblxuICAvLyBGcmVlemUgYWNjdW11bGF0aW9uIGlmIGhlYXQgaXMgdG9vIGxvdyBvciBoZWFsdGggY3JpdGljYWxseSBwb29yXG4gIGNvbnN0IGZyZWV6aW5nID0gc3RhdGUuaGVhdEZsdXggPCAxOCB8fCBzdGF0ZS5oZWFsdGggPCAyNjtcbiAgaWYgKGZyZWV6aW5nKSB7XG4gICAgY29uc3QgcmF0ZSA9IHN0YXRlLmhlYXRGbHV4IDwgMTIgPyAxNS41IDogMTAuNTtcbiAgICBzdGF0ZS5mcmVlemVQcm9ncmVzcyA9IE1hdGgubWluKDEwMCwgc3RhdGUuZnJlZXplUHJvZ3Jlc3MgKyByYXRlICogZHQpO1xuICAgIGlmIChzdGF0ZS5mcmVlemVQcm9ncmVzcyA+PSAxMDApIHtcbiAgICAgIGNvbnN0IHJlYXNvbiA9XG4gICAgICAgIHN0YXRlLmhlYXRGbHV4IDwgMThcbiAgICAgICAgICA/ICdJbnRlcm5hbCBIZWF0IEZsdXggZHJvcHBlZCB0b28gbG93ISBXaXRob3V0IHJhZGlvYWN0aXZlIHdhcm10aCBmcm9tIFBsdXRvXHUyMDE5cyByb2NreSBjb3JlLCBzb2xpZCBuaXRyb2dlbiBzdG9wcGVkIHJpc2luZyBhbmQgZnJvemUgc29saWQuJ1xuICAgICAgICAgIDogc3RhdGUuaWNlRGVwdGggPCAyMFxuICAgICAgICAgID8gJ1RoZSBuaXRyb2dlbiBpY2UgbGF5ZXIgYmVjYW1lIHRvbyB0aGluIGFuZCByaWdpZCB0byBzdXN0YWluIGNvbnZlY3RpdmUgcGx1bWVzLCBsb2NraW5nIFNwdXRuaWsgUGxhbml0aWEgaW50byBhIHN0YWduYW50IGZyZWV6ZS4nXG4gICAgICAgICAgOiAnRXh0cmVtZSBzdWJsaW1hdGlvbiBpbWJhbGFuY2UgY29vbGVkIHRoZSBzdXJmYWNlIHRvbyByYXBpZGx5LCBzaHV0dGluZyBkb3duIG5pdHJvZ2VuIGdsYWNpZXIgb3ZlcnR1cm4uJztcbiAgICAgIGNiLm9uR2xhY2lhbEZyZWV6ZShyZWFzb24pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS5mcmVlemVQcm9ncmVzcyA9IE1hdGgubWF4KDAsIHN0YXRlLmZyZWV6ZVByb2dyZXNzIC0gMTQgKiBkdCk7XG4gIH1cblxuICAvLyBVcGRhdGUgZWFjaCBjb252ZWN0aW9uIGNlbGxcbiAgbGV0IHN0YWJpbGl6ZWRDb3VudCA9IDA7XG4gIGNvbnN0IGZsb3dTcGVlZCA9ICgwLjM1ICsgKHN0YXRlLmhlYWx0aCAvIDEwMCkgKiAxLjQ1KSAqICgxIC0gc3RhdGUuZnJlZXplUHJvZ3Jlc3MgLyAxMTUpO1xuXG4gIGZvciAoY29uc3QgY2VsbCBvZiBzdGF0ZS5jZWxscykge1xuICAgIGNlbGwucGhhc2UgKz0gZHQgKiBmbG93U3BlZWQ7XG4gICAgY2VsbC50ZW1wSyA9IDM1LjUgKyAoc3RhdGUuaGVhdEZsdXggLyAxMDApICogNC44IC0gKHN0YXRlLmZyZWV6ZVByb2dyZXNzIC8gMTAwKSAqIDMuMjtcblxuICAgIGlmIChzdGF0ZS5oZWFsdGggPj0gNjYgJiYgc3RhdGUuZnJlZXplUHJvZ3Jlc3MgPCAxNSkge1xuICAgICAgLy8gU3RhYmlsaXplIGFjdGl2ZSBjZWxsIHNsaWdodGx5IGZhc3RlciBpZiBzZWxlY3RlZCwgb3RoZXJ3aXNlIGdyYWR1YWxseSBhY3Jvc3MgYWxsIGNlbGxzXG4gICAgICBjb25zdCBnYWluID0gY2VsbC5pZCA9PT0gc3RhdGUuc2VsZWN0ZWRDZWxsSWQgPyAxNS41IDogOS4yO1xuICAgICAgY2VsbC5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIGNlbGwuc3RhYmlsaXR5ICsgZ2FpbiAqIGR0KTtcbiAgICAgIGlmIChjZWxsLnN0YWJpbGl0eSA+PSAxMDAgJiYgIWNlbGwuc3RhYmlsaXplZCkge1xuICAgICAgICBjZWxsLnN0YWJpbGl6ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc3RhdGUuaGVhbHRoIDwgMzUpIHtcbiAgICAgIGNlbGwuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgY2VsbC5zdGFiaWxpdHkgLSA4LjUgKiBkdCk7XG4gICAgICBpZiAoY2VsbC5zdGFiaWxpdHkgPCA0MCkge1xuICAgICAgICBjZWxsLnN0YWJpbGl6ZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGNlbGwuc3RhYmlsaXplZCkgc3RhYmlsaXplZENvdW50Kys7XG4gIH1cblxuICBjb25zdCBwcmV2Q291bnQgPSBzdGF0ZS5zdGFiaWxpemVkQ291bnQ7XG4gIHN0YXRlLnN0YWJpbGl6ZWRDb3VudCA9IHN0YWJpbGl6ZWRDb3VudDtcblxuICBpZiAoc3RhYmlsaXplZENvdW50ID49IDEgJiYgcHJldkNvdW50IDwgMSkge1xuICAgIGNiLm9uVW5sb2NrTG9nKCdsb2dfaGVhcnRfY29udmVjdGlvbicpO1xuICB9XG4gIGlmIChzdGFiaWxpemVkQ291bnQgPj0gMyAmJiBwcmV2Q291bnQgPCAzKSB7XG4gICAgY2Iub25VbmxvY2tMb2coJ2xvZ19ub19jcmF0ZXJzJyk7XG4gIH1cbiAgaWYgKHN0YWJpbGl6ZWRDb3VudCA+PSBzdGF0ZS5jZWxscy5sZW5ndGggJiYgcHJldkNvdW50IDwgc3RhdGUuY2VsbHMubGVuZ3RoKSB7XG4gICAgY2Iub25VbmxvY2tMb2coJ2xvZ19zdWJsaW1hdGlvbl9icmVhdGgnKTtcbiAgfVxuXG4gIC8vIEdlbnRseSByYWZ0IGZsb2F0aW5nIHdhdGVyLWljZSBtb3VudGFpbnMgYWxvbmcgY2VsbCBtYXJnaW5zIHdoZW4gbm90IGRyYWdnZWRcbiAgZm9yIChjb25zdCBtIG9mIHN0YXRlLm1vdW50YWlucykge1xuICAgIGlmIChtLmRyYWdnaW5nKSBjb250aW51ZTtcbiAgICBjb25zdCBkcmlmdCA9IDAuMDA4ICogZmxvd1NwZWVkO1xuICAgIG0ueCArPSBNYXRoLmNvcyh0aW1lICogMC40NSArIG0uaWQgKiAxLjcpICogZHJpZnQgKiBkdDtcbiAgICBtLnkgKz0gTWF0aC5zaW4odGltZSAqIDAuMzggKyBtLmlkICogMi4xKSAqIGRyaWZ0ICogZHQ7XG4gICAgLy8gS2VlcCBtb3VudGFpbnMgbmVhciB0aGUgd2VzdGVybi9zb3V0aGVybiBpY3kgbWFyZ2luIG9mIHRoZSBoZWFydFxuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KG0ueCwgbS55KTtcbiAgICBpZiAoZGlzdCA+IDAuNzQpIHtcbiAgICAgIG0ueCAqPSAwLjc0IC8gZGlzdDtcbiAgICAgIG0ueSAqPSAwLjc0IC8gZGlzdDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldENvbnZlY3Rpb25HZW9tZXRyeSh2cDogVmlld3BvcnRSZWN0KTogeyBjeDogbnVtYmVyOyBjeTogbnVtYmVyOyBwbGFuZXRSOiBudW1iZXI7IGhlYXJ0U2NhbGU6IG51bWJlciB9IHtcbiAgY29uc3QgY3ggPSB2cC54ICsgdnAudyAqIDAuNTtcbiAgY29uc3QgY3kgPSB2cC55ICsgdnAuaCAqIDAuNDY7XG4gIGNvbnN0IHBsYW5ldFIgPSBNYXRoLm1pbih2cC53LCB2cC5oKSAqIDAuNDA7XG4gIGNvbnN0IGhlYXJ0U2NhbGUgPSBwbGFuZXRSICogMC43MjtcbiAgcmV0dXJuIHsgY3gsIGN5LCBwbGFuZXRSLCBoZWFydFNjYWxlIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJDb252ZWN0aW9uU2NlbmUoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB2cDogVmlld3BvcnRSZWN0LFxuICBzdGF0ZTogQ29udmVjdGlvblN0YXRlLFxuICB0aW1lOiBudW1iZXIsXG4gIGltYWdlczogeyBwbHV0bz86IEhUTUxJbWFnZUVsZW1lbnQ7IG1vdW50YWluPzogSFRNTEltYWdlRWxlbWVudCB9LFxuICBpc1RpdGxlOiBib29sZWFuXG4pOiB2b2lkIHtcbiAgY29uc3QgeyBjeCwgY3ksIHBsYW5ldFIsIGhlYXJ0U2NhbGUgfSA9IGdldENvbnZlY3Rpb25HZW9tZXRyeSh2cCk7XG5cbiAgLy8gMS4gUGFsZS1ibHVlIGF0bW9zcGhlcmljIHJpbSBoYWxvICgjN0NDNkZFIC8gI0E4RENGRilcbiAgY29uc3QgcmltR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHBsYW5ldFIgKiAwLjg4LCBjeCwgY3ksIHBsYW5ldFIgKiAxLjI0KTtcbiAgcmltR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTI0LCAxOTgsIDI1NCwgMC40OCknKTtcbiAgcmltR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMTY4LCAyMjAsIDI1NSwgMC4yMCknKTtcbiAgcmltR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNywgMTEsIDIwLCAwKScpO1xuICBjdHguZmlsbFN0eWxlID0gcmltR3JhZDtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSwgcGxhbmV0UiAqIDEuMjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcblxuICAvLyAyLiBQbHV0bydzIHJ1c3QtdGhvbGluIHBsYW5ldGFyeSBib2R5XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhjeCwgY3ksIHBsYW5ldFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmNsaXAoKTtcblxuICBpZiAoaW1hZ2VzLnBsdXRvICYmIGltYWdlcy5wbHV0by5jb21wbGV0ZSAmJiBpbWFnZXMucGx1dG8ubmF0dXJhbFdpZHRoID4gMCkge1xuICAgIC8vIERyYXcgcmFzdGVyIFBsdXRvIGdsb2JlIHNsaWdodGx5IGVubGFyZ2VkIHNvIGl0cyByaW0gYWxpZ25zIHRpZ2h0bHlcbiAgICBjb25zdCBkcmF3U2l6ZSA9IHBsYW5ldFIgKiAyLjE4O1xuICAgIGN0eC5kcmF3SW1hZ2UoaW1hZ2VzLnBsdXRvLCBjeCAtIGRyYXdTaXplIC8gMiwgY3kgLSBkcmF3U2l6ZSAvIDIsIGRyYXdTaXplLCBkcmF3U2l6ZSk7XG4gICAgLy8gV2FybSBydXN0LXRob2xpbiB0aW50IGdsYXplIGFyb3VuZCBvdXRlciB0ZXJyYWluIGZvciBzdHJvbmcgZmlndXJlLWdyb3VuZCBjb250cmFzdCB3aXRoIHRoZSBhY3RpdmUgaGVhcnRcbiAgICBjb25zdCBnbGF6ZSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHBsYW5ldFIgKiAwLjQ1LCBjeCwgY3ksIHBsYW5ldFIpO1xuICAgIGdsYXplLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNDAsIDU5LCA0MywgMC4xNCknKTtcbiAgICBnbGF6ZS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTQsIDE5LCAxNCwgMC41MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xhemU7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gcGxhbmV0UiwgY3kgLSBwbGFuZXRSLCBwbGFuZXRSICogMiwgcGxhbmV0UiAqIDIpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGJhc2VHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4IC0gcGxhbmV0UiAqIDAuMjUsIGN5IC0gcGxhbmV0UiAqIDAuMjUsIHBsYW5ldFIgKiAwLjEsIGN4LCBjeSwgcGxhbmV0Uik7XG4gICAgYmFzZUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjQjg1MzMyJyk7XG4gICAgYmFzZUdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICcjOEMzQjJCJyk7XG4gICAgYmFzZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjM0QxOTE0Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJhc2VHcmFkO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHBsYW5ldFIsIGN5IC0gcGxhbmV0UiwgcGxhbmV0UiAqIDIsIHBsYW5ldFIgKiAyKTtcbiAgfVxuXG4gIC8vIDMuIFNwdXRuaWsgUGxhbml0aWEgSXZvcnkgSGVhcnQgQmFzaW4gKCNGNEVGRTYgLyAjRkFGNkVFKVxuICBjdHguc2F2ZSgpO1xuICB0cmFjZUhlYXJ0UGF0aChjdHgsIGN4ICsgcGxhbmV0UiAqIDAuMDQsIGN5ICsgcGxhbmV0UiAqIDAuMDMsIGhlYXJ0U2NhbGUpO1xuICBjb25zdCBoZWFydEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBoZWFydFNjYWxlICogMC4wOCwgY3gsIGN5LCBoZWFydFNjYWxlICogMC45NSk7XG4gIGhlYXJ0R3JhZC5hZGRDb2xvclN0b3AoMCwgJyNGQUY2RUUnKTtcbiAgaGVhcnRHcmFkLmFkZENvbG9yU3RvcCgwLjcsICcjRjRFRkU2Jyk7XG4gIGhlYXJ0R3JhZC5hZGRDb2xvclN0b3AoMSwgJyNERkQ0QzMnKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGhlYXJ0R3JhZDtcbiAgY3R4LmZpbGwoKTtcblxuICAvLyBTdWJ0bGUgcnVzdC10aG9saW4gcmltIGFyb3VuZCB0aGUgYmFzaW5cbiAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0MCwgNTksIDQzLCAwLjU1KSc7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBDbGlwIGluc2lkZSBoZWFydCBmb3IgY29udmVjdGlvbiBjZWxscyAmIHRoZXJtYWwgc3RyZWFtbGluZXNcbiAgY3R4LmNsaXAoKTtcblxuICBjb25zdCBoeCA9IGN4ICsgcGxhbmV0UiAqIDAuMDQ7XG4gIGNvbnN0IGh5ID0gY3kgKyBwbGFuZXRSICogMC4wMztcblxuICAvLyA0LiBQb2x5Z29uYWwgTml0cm9nZW4tSWNlIENvbnZlY3Rpb24gQ2VsbHNcbiAgZm9yIChjb25zdCBjZWxsIG9mIHN0YXRlLmNlbGxzKSB7XG4gICAgY29uc3QgY2VsbFggPSBoeCArIGNlbGwuY3ggKiBoZWFydFNjYWxlO1xuICAgIGNvbnN0IGNlbGxZID0gaHkgKyBjZWxsLmN5ICogaGVhcnRTY2FsZTtcbiAgICBjb25zdCBjZWxsUiA9IGNlbGwucmFkaXVzICogaGVhcnRTY2FsZTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjZWxsLnZlcnRpY2VzLmZvckVhY2goKHYsIGkpID0+IHtcbiAgICAgIGNvbnN0IHZ4ID0gaHggKyB2LnggKiBoZWFydFNjYWxlO1xuICAgICAgY29uc3QgdnkgPSBoeSArIHYueSAqIGhlYXJ0U2NhbGU7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh2eCwgdnkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHZ4LCB2eSk7XG4gICAgfSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgLy8gV2FybSB1cHdlbGxpbmcgZG9tZSBjZW50ZXIgdnMgc3Vua2VuIGNvb2wgbWFyZ2luXG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihjZWxsLnBoYXNlICogMS40KTtcbiAgICBjb25zdCBjZWxsR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjZWxsWCwgY2VsbFksIGNlbGxSICogMC4wNiwgY2VsbFgsIGNlbGxZLCBjZWxsUiAqIDEuMDUpO1xuICAgIGlmIChjZWxsLnN0YWJpbGl6ZWQpIHtcbiAgICAgIGNlbGxHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDI0OSwgMjMyLCAkezAuOTV9KWApO1xuICAgICAgY2VsbEdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDI0NCwgMjM0LCAyMTIsICR7MC44NX0pYCk7XG4gICAgICBjZWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTg0LCAxNTIsIDEyNiwgMC41OCknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2VsbEdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1MCwgMjQ2LCAyMzgsICR7MC44NiArIHB1bHNlICogMC4xfSlgKTtcbiAgICAgIGNlbGxHcmFkLmFkZENvbG9yU3RvcCgwLjYsICdyZ2JhKDIzMiwgMjI0LCAyMTIsIDAuNzIpJyk7XG4gICAgICBjZWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTU0LCAxMzksIDEyOCwgMC41NSknKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNlbGxHcmFkO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTdW5rZW4gcG9seWdvbiB0cm91Z2ggb3V0bGluZVxuICAgIGN0eC5saW5lV2lkdGggPSBjZWxsLmlkID09PSBzdGF0ZS5zZWxlY3RlZENlbGxJZCAmJiAhaXNUaXRsZSA/IDIuNiA6IDEuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgY2VsbC5zdGFiaWxpemVkXG4gICAgICAgID8gJ3JnYmEoMTExLCAyMDAsIDE1NiwgMC44NSknXG4gICAgICAgIDogY2VsbC5pZCA9PT0gc3RhdGUuc2VsZWN0ZWRDZWxsSWQgJiYgIWlzVGl0bGVcbiAgICAgICAgPyAncmdiYSgxODQsIDgzLCA1MCwgMC44OCknXG4gICAgICAgIDogJ3JnYmEoMTQwLCA1OSwgNDMsIDAuMzQpJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBVcHdlbGxpbmcgdGhlcm1hbCBmbG93IHJpbmdzIGV4cGFuZGluZyBmcm9tIGNlbGwgY2VudGVyIHRvIG1hcmdpblxuICAgIGNvbnN0IHJpbmdDb3VudCA9IDI7XG4gICAgZm9yIChsZXQgcklkeCA9IDA7IHJJZHggPCByaW5nQ291bnQ7IHJJZHgrKykge1xuICAgICAgY29uc3QgcHJvZyA9ICgoY2VsbC5waGFzZSAqIDAuMzUgKyBySWR4IC8gcmluZ0NvdW50KSAlIDEgKyAxKSAlIDE7XG4gICAgICBjb25zdCByciA9IHByb2cgKiBjZWxsUiAqIDAuNzg7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcHJvZykgKiAoMC4yMiArIChzdGF0ZS5oZWFsdGggLyAxMDApICogMC4zNSkgKiAoMSAtIHN0YXRlLmZyZWV6ZVByb2dyZXNzIC8gMTEwKTtcbiAgICAgIGlmIChhbHBoYSA+IDAuMDIpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGNlbGxYLCBjZWxsWSwgcnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY2VsbC5zdGFiaWxpemVkXG4gICAgICAgICAgPyBgcmdiYSg3NCwgMTg2LCAxNDAsICR7YWxwaGEudG9GaXhlZCgzKX0pYFxuICAgICAgICAgIDogYHJnYmEoMTg0LCA4MywgNTAsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENlbnRlciB1cHdlbGxpbmcgZG90ICYgc3RhYmlsaXphdGlvbiByaW5nXG4gICAgaWYgKCFpc1RpdGxlKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGNlbGxYLCBjZWxsWSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY2VsbC5zdGFiaWxpemVkID8gJyMyRkE4NzcnIDogJyNCODUzMzInO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgaWYgKGNlbGwuc3RhYmlsaXR5ID4gNSAmJiAhY2VsbC5zdGFiaWxpemVkKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjZWxsWCwgY2VsbFksIDEwLCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIChjZWxsLnN0YWJpbGl0eSAvIDEwMCkgKiBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjQjg1MzMyJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIDUuIEZsb2F0aW5nIDMta20gV2F0ZXItSWNlIE1vdW50YWluIEJsb2NrcyAoZHJhZ2dhYmxlISlcbiAgZm9yIChjb25zdCBtIG9mIHN0YXRlLm1vdW50YWlucykge1xuICAgIGNvbnN0IG14ID0gaHggKyBtLnggKiBoZWFydFNjYWxlO1xuICAgIGNvbnN0IG15ID0gaHkgKyBtLnkgKiBoZWFydFNjYWxlO1xuICAgIGNvbnN0IG1TaXplID0gTWF0aC5tYXgoMzYsIGhlYXJ0U2NhbGUgKiAwLjI2ICogbS5zY2FsZSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUobXgsIG15KTtcbiAgICBjdHgucm90YXRlKG0ucm90ICsgTWF0aC5zaW4odGltZSAqIDAuNyArIG0uaWQpICogMC4wMyk7XG5cbiAgICAvLyBTdWJ0bGUgc29mdCBzaGFkb3cgb24gbml0cm9nZW4gaWNlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIwLCAzNCwgNTgsIDAuMjUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoMywgNSwgbVNpemUgKiAwLjQyLCBtU2l6ZSAqIDAuMjgsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgaWYgKGltYWdlcy5tb3VudGFpbiAmJiBpbWFnZXMubW91bnRhaW4uY29tcGxldGUgJiYgaW1hZ2VzLm1vdW50YWluLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoaW1hZ2VzLm1vdW50YWluLCAtbVNpemUgLyAyLCAtbVNpemUgLyAyLCBtU2l6ZSwgbVNpemUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNEOUVDRkYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCAtbVNpemUgKiAwLjQpO1xuICAgICAgY3R4LmxpbmVUbyhtU2l6ZSAqIDAuNCwgbVNpemUgKiAwLjMpO1xuICAgICAgY3R4LmxpbmVUbygtbVNpemUgKiAwLjQsIG1TaXplICogMC4zKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgaWYgKG0uZHJhZ2dpbmcpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjN0NDNkZFJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCBtU2l6ZSAqIDAuNTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIDYuIEdsYWNpYWwgRnJlZXplIGNyeXN0YWxsaW5lIGZyb3N0IG92ZXJsYXkgaWYgZnJlZXplUHJvZ3Jlc3MgPiAwXG4gIGlmIChzdGF0ZS5mcmVlemVQcm9ncmVzcyA+IDEpIHtcbiAgICBjb25zdCBmID0gc3RhdGUuZnJlZXplUHJvZ3Jlc3MgLyAxMDA7XG4gICAgY29uc3QgZnJvc3RHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGh4LCBoeSwgaGVhcnRTY2FsZSAqICgwLjkgLSBmICogMC44KSwgaHgsIGh5LCBoZWFydFNjYWxlICogMS4xNSk7XG4gICAgZnJvc3RHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgxMjQsIDE5OCwgMjU0LCAkeyhmICogMC4yNSkudG9GaXhlZCgzKX0pYCk7XG4gICAgZnJvc3RHcmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgxNjgsIDIyNiwgMjU1LCAkeyhmICogMC44NSkudG9GaXhlZCgzKX0pYCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGZyb3N0R3JhZDtcbiAgICBjdHguZmlsbFJlY3QoaHggLSBoZWFydFNjYWxlICogMS4yLCBoeSAtIGhlYXJ0U2NhbGUgKiAxLjIsIGhlYXJ0U2NhbGUgKiAyLjQsIGhlYXJ0U2NhbGUgKiAyLjQpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTsgLy8gZW5kIGhlYXJ0IGNsaXBcblxuICAvLyBTdWJ0bGUgbGltYiBkYXJrZW5pbmcgJiBwYWxlLWJsdWUgaW5uZXIgYXRtb3NwaGVyaWMgcmltXG4gIGNvbnN0IGxpbWJHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgcGxhbmV0UiAqIDAuNzgsIGN4LCBjeSwgcGxhbmV0Uik7XG4gIGxpbWJHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg3LCAxMSwgMjAsIDApJyk7XG4gIGxpbWJHcmFkLmFkZENvbG9yU3RvcCgwLjgyLCAncmdiYSg3LCAxMSwgMjAsIDAuMjgpJyk7XG4gIGxpbWJHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMjQsIDE5OCwgMjU0LCAwLjY1KScpO1xuICBjdHguZmlsbFN0eWxlID0gbGltYkdyYWQ7XG4gIGN0eC5maWxsUmVjdChjeCAtIHBsYW5ldFIsIGN5IC0gcGxhbmV0UiwgcGxhbmV0UiAqIDIsIHBsYW5ldFIgKiAyKTtcblxuICBjdHgucmVzdG9yZSgpOyAvLyBlbmQgcGxhbmV0IGNsaXBcblxuICAvLyBDcmlzcCBvdXRlciBwYWxlLWJsdWUgcmltIHN0cm9rZVxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCBwbGFuZXRSLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE2OCwgMjIwLCAyNTUsIDAuNzIpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEluLXdvcmxkIGNyaXNwIGxhYmVsIGZvciBTcHV0bmlrIFBsYW5pdGlhIChvbmx5IGR1cmluZyBnYW1lcGxheSwgbm90IHRpdGxlKVxuICBpZiAoIWlzVGl0bGUpIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjb25zdCBsYWJlbFRleHQgPSBzdGF0ZS5mcmVlemVQcm9ncmVzcyA+IDI1ID8gJ1x1MjZBMCBHTEFDSUFMIEZSRUVaRSBXQVJOSU5HJyA6ICdTUFVUTklLIFBMQU5JVElBIFx1MjAyMiBOXHUyMDgyIEdMQUNJRVIgQkFTSU4nO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsVGV4dCkud2lkdGg7XG4gICAgY29uc3QgbHkgPSBjeSArIHBsYW5ldFIgKyAyMjtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTEsIDIwLCAwLjc4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuZnJlZXplUHJvZ3Jlc3MgPiAyNSA/ICcjOEZFNEZGJyA6ICdyZ2JhKDEyNCwgMTk4LCAyNTQsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChjeCAtIHR3IC8gMiAtIDEyLCBseSAtIDEzLCB0dyArIDI0LCAyMiwgNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLmZyZWV6ZVByb2dyZXNzID4gMjUgPyAnIzhGRTRGRicgOiAnI0ZBRjZFRSc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsVGV4dCwgY3gsIGx5ICsgMik7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlQ29udmVjdGlvblBvaW50ZXJEb3duKFxuICBweDogbnVtYmVyLFxuICBweTogbnVtYmVyLFxuICB2cDogVmlld3BvcnRSZWN0LFxuICBzdGF0ZTogQ29udmVjdGlvblN0YXRlLFxuICBjYjogQ29udmVjdGlvbkNhbGxiYWNrc1xuKTogYm9vbGVhbiB7XG4gIGNvbnN0IHsgY3gsIGN5LCBwbGFuZXRSLCBoZWFydFNjYWxlIH0gPSBnZXRDb252ZWN0aW9uR2VvbWV0cnkodnApO1xuICBjb25zdCBoeCA9IGN4ICsgcGxhbmV0UiAqIDAuMDQ7XG4gIGNvbnN0IGh5ID0gY3kgKyBwbGFuZXRSICogMC4wMztcblxuICAvLyBDaGVjayB3YXRlci1pY2UgbW91bnRhaW5zIGZpcnN0IChkcmFnZ2FibGUpXG4gIGZvciAobGV0IGkgPSBzdGF0ZS5tb3VudGFpbnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICBjb25zdCBtID0gc3RhdGUubW91bnRhaW5zW2ldO1xuICAgIGNvbnN0IG14ID0gaHggKyBtLnggKiBoZWFydFNjYWxlO1xuICAgIGNvbnN0IG15ID0gaHkgKyBtLnkgKiBoZWFydFNjYWxlO1xuICAgIGNvbnN0IGhpdFIgPSBNYXRoLm1heCgyNiwgaGVhcnRTY2FsZSAqIDAuMTYpO1xuICAgIGlmIChNYXRoLmh5cG90KHB4IC0gbXgsIHB5IC0gbXkpIDw9IGhpdFIpIHtcbiAgICAgIG0uZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgaWYgKCFzdGF0ZS5tb3VudGFpbkluc3BlY3RlZCkge1xuICAgICAgICBzdGF0ZS5tb3VudGFpbkluc3BlY3RlZCA9IHRydWU7XG4gICAgICAgIGNiLm9uVW5sb2NrTG9nKCdsb2dfaWNlX21vdW50YWlucycpO1xuICAgICAgICBjYi5vbk1vdW50YWluRmlyc3REcmFnKCk7XG4gICAgICB9XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICAvLyBPdGhlcndpc2Ugc2VsZWN0IG5lYXJlc3QgY29udmVjdGlvbiBjZWxsIGluc2lkZSBoZWFydFxuICBsZXQgYmVzdENlbGwgPSAtMTtcbiAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gIGZvciAoY29uc3QgY2VsbCBvZiBzdGF0ZS5jZWxscykge1xuICAgIGNvbnN0IGNlbGxYID0gaHggKyBjZWxsLmN4ICogaGVhcnRTY2FsZTtcbiAgICBjb25zdCBjZWxsWSA9IGh5ICsgY2VsbC5jeSAqIGhlYXJ0U2NhbGU7XG4gICAgY29uc3QgZCA9IE1hdGguaHlwb3QocHggLSBjZWxsWCwgcHkgLSBjZWxsWSk7XG4gICAgaWYgKGQgPCBjZWxsLnJhZGl1cyAqIGhlYXJ0U2NhbGUgKiAwLjk1ICYmIGQgPCBiZXN0RGlzdCkge1xuICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgYmVzdENlbGwgPSBjZWxsLmlkO1xuICAgIH1cbiAgfVxuICBpZiAoYmVzdENlbGwgPj0gMCkge1xuICAgIHN0YXRlLnNlbGVjdGVkQ2VsbElkID0gYmVzdENlbGw7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cbiAgcmV0dXJuIGZhbHNlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlQ29udmVjdGlvblBvaW50ZXJNb3ZlKFxuICBweDogbnVtYmVyLFxuICBweTogbnVtYmVyLFxuICB2cDogVmlld3BvcnRSZWN0LFxuICBzdGF0ZTogQ29udmVjdGlvblN0YXRlXG4pOiB2b2lkIHtcbiAgY29uc3QgZHJhZ2dpbmcgPSBzdGF0ZS5tb3VudGFpbnMuZmluZCgobSkgPT4gbS5kcmFnZ2luZyk7XG4gIGlmICghZHJhZ2dpbmcpIHJldHVybjtcbiAgY29uc3QgeyBjeCwgY3ksIHBsYW5ldFIsIGhlYXJ0U2NhbGUgfSA9IGdldENvbnZlY3Rpb25HZW9tZXRyeSh2cCk7XG4gIGNvbnN0IGh4ID0gY3ggKyBwbGFuZXRSICogMC4wNDtcbiAgY29uc3QgaHkgPSBjeSArIHBsYW5ldFIgKiAwLjAzO1xuXG4gIGxldCBueCA9IChweCAtIGh4KSAvIGhlYXJ0U2NhbGU7XG4gIGxldCBueSA9IChweSAtIGh5KSAvIGhlYXJ0U2NhbGU7XG4gIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KG54LCBueSk7XG4gIGlmIChkaXN0ID4gMC43Mikge1xuICAgIG54ICo9IDAuNzIgLyBkaXN0O1xuICAgIG55ICo9IDAuNzIgLyBkaXN0O1xuICB9XG4gIGRyYWdnaW5nLnggPSBueDtcbiAgZHJhZ2dpbmcueSA9IG55O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlQ29udmVjdGlvblBvaW50ZXJVcChzdGF0ZTogQ29udmVjdGlvblN0YXRlKTogdm9pZCB7XG4gIGZvciAoY29uc3QgbSBvZiBzdGF0ZS5tb3VudGFpbnMpIHtcbiAgICBtLmRyYWdnaW5nID0gZmFsc2U7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDT05DRVBUX0JSSUVGSU5HUywgRklFTERfTE9HUywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB7XG4gIGNyZWF0ZUluaXRpYWxBdG1vc3BoZXJlU3RhdGUsXG4gIGdldEFsaWduZWRMYXllcixcbiAgaGFuZGxlQXRtb3NwaGVyZVBvaW50ZXIsXG4gIHJlbmRlckF0bW9zcGhlcmVTY2VuZSxcbiAgc3RlcEF0bW9zcGhlcmUsXG59IGZyb20gJy4vc2ltL2F0bW9zcGhlcmUnO1xuaW1wb3J0IHtcbiAgY3JlYXRlSW5pdGlhbEJhcnljZW50ZXJTdGF0ZSxcbiAgaGFuZGxlQmFyeWNlbnRlclBvaW50ZXJEb3duLFxuICBoYW5kbGVCYXJ5Y2VudGVyUG9pbnRlck1vdmUsXG4gIGhhbmRsZUJhcnljZW50ZXJQb2ludGVyVXAsXG4gIGlzUmVhbFN1cnZleUNhbGlicmF0ZWQsXG4gIFBMVVRPX1JBRElVU19LTSxcbiAgUkVBTF9DSEFST05fRElTVF9LTSxcbiAgUkVBTF9NQVNTX1JBVElPX1BDVCxcbiAgcmVuZGVyQmFyeWNlbnRlclNjZW5lLFxuICBzdGVwQmFyeWNlbnRlcixcbn0gZnJvbSAnLi9zaW0vYmFyeWNlbnRlcic7XG5pbXBvcnQge1xuICBDb252ZWN0aW9uQ2FsbGJhY2tzLFxuICBjcmVhdGVJbml0aWFsQ29udmVjdGlvblN0YXRlLFxuICBoYW5kbGVDb252ZWN0aW9uUG9pbnRlckRvd24sXG4gIGhhbmRsZUNvbnZlY3Rpb25Qb2ludGVyTW92ZSxcbiAgaGFuZGxlQ29udmVjdGlvblBvaW50ZXJVcCxcbiAgcmVuZGVyQ29udmVjdGlvblNjZW5lLFxuICBzdGVwQ29udmVjdGlvbixcbiAgVmlld3BvcnRSZWN0LFxufSBmcm9tICcuL3NpbS9jb252ZWN0aW9uJztcbmltcG9ydCB7XG4gIEF0bW9zcGhlcmVTdGF0ZSxcbiAgQmFyeWNlbnRlclN0YXRlLFxuICBDb25jZXB0QnJpZWZpbmcsXG4gIENvbnZlY3Rpb25TdGF0ZSxcbiAgR2FtZU1vZGUsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkTG9nczogW10sXG4gIHNlZW5CcmllZmluZ3M6IFtdLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gIGhpZ2hTY29yZTogMCxcbn07XG5cbmludGVyZmFjZSBMb2FkZWRJbWFnZXMge1xuICBzcGFjZT86IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHBsdXRvPzogSFRNTEltYWdlRWxlbWVudDtcbiAgY2hhcm9uPzogSFRNTEltYWdlRWxlbWVudDtcbiAgbW91bnRhaW4/OiBIVE1MSW1hZ2VFbGVtZW50O1xufVxuXG5jbGFzcyBQbHV0b0hlYXJ0QXBwIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICBwcml2YXRlIGltYWdlczogTG9hZGVkSW1hZ2VzID0ge307XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtb2RlOiBHYW1lTW9kZSA9ICdjb252ZWN0aW9uJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtb2RhbE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0UmFmTXMgPSAwO1xuICBwcml2YXRlIHZpZXdXID0gd2luZG93LmlubmVyV2lkdGg7XG4gIHByaXZhdGUgdmlld0ggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gIHByaXZhdGUgcG9pbnRlckRvd24gPSBmYWxzZTtcblxuICBwcml2YXRlIGNvbnZlY3Rpb246IENvbnZlY3Rpb25TdGF0ZSA9IGNyZWF0ZUluaXRpYWxDb252ZWN0aW9uU3RhdGUoKTtcbiAgcHJpdmF0ZSBiYXJ5Y2VudGVyOiBCYXJ5Y2VudGVyU3RhdGUgPSBjcmVhdGVJbml0aWFsQmFyeWNlbnRlclN0YXRlKCk7XG4gIHByaXZhdGUgYXRtb3NwaGVyZTogQXRtb3NwaGVyZVN0YXRlID0gY3JlYXRlSW5pdGlhbEF0bW9zcGhlcmVTdGF0ZSgpO1xuXG4gIHByaXZhdGUgdW5sb2NrZWRMb2dzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2VlbkJyaWVmaW5ncyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHR1dG9yaWFsQ29tcGxldGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkb2NrTmVlZHNSZWJ1aWxkID0gdHJ1ZTtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHdvcmtzcGFjZVJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3Jrc3BhY2Utcm93JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTW9kZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb2RlLXRpdGxlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTG9nQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxvZy1jb3VudCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0dXNMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtbGFiZWwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0dXNUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy10ZXh0JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxEb2NrQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWRvY2stYmFyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXJtQ2hpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10ZXJtLWNoaXAnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtZG9jaycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhZGdlVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFkZ2UtdG9hc3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LXRpdGxlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTG9ncyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9ncycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkhlbHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlbHAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGNtS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NtLWtpY2tlcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGNtVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY20tdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG4gIHByaXZhdGUgY21Cb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NtLWJvZHknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjbUdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NtLWdsb3NzYXJ5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgY21UZXJtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NtLXRlcm0nKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjbURlZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbS1kZWYnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjbUZvb3RlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbS1mb290ZXInKSBhcyBIVE1MRGl2RWxlbWVudDtcblxuICBwcml2YXRlIGxvZ3NNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2dzLW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgam91cm5hbENvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtY291bnQnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgbG9nTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2ctbGlzdCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlTG9ncyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbG9ncycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZnJlZXplTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnJlZXplLW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZnJlZXplUmVhc29uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnJlZXplLXJlYXNvbicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnRGcmVlemUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQtZnJlZXplJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RlVGFiczogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICBjb25zdCBjb250ZXh0ID0gdGhpcy5jYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG4gICAgdGhpcy5tb2RlVGFicyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5tb2RlLXRhYicpIGFzIE5vZGVMaXN0T2Y8SFRNTEJ1dHRvbkVsZW1lbnQ+O1xuXG4gICAgdGhpcy5sb2FkSW1hZ2VzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0dhbWUoKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICAvLyBVcGRhdGUgdG91Y2ggaGludCBvbiBjb2Fyc2UgcG9pbnRlciBkZXZpY2VzXG4gICAgY29uc3QgaGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1pbnB1dC1oaW50Jyk7XG4gICAgaWYgKGhpbnQgJiYgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgaGludC50ZXh0Q29udGVudCA9ICdUb3VjaC1SZWFkeSBcdTIwMjIgRHJhZyBNb3VudGFpbnMsIENoYXJvbiAmIEhhemUgU2Nhbm5lcic7XG4gICAgfVxuXG4gICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgdGhpcy5sYXN0UmFmTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltYWdlcygpOiB2b2lkIHtcbiAgICBjb25zdCBsb2FkSW1nID0gKHNyYzogc3RyaW5nLCBrZXk6IGtleW9mIExvYWRlZEltYWdlcykgPT4ge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcuc3JjID0gc3JjO1xuICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgICAgdGhpcy5pbWFnZXNba2V5XSA9IGltZztcbiAgICAgIH07XG4gICAgfTtcbiAgICBsb2FkSW1nKCdhc3NldHMvYmFja2dyb3VuZHMvZGVlcF9zcGFjZS5wbmcnLCAnc3BhY2UnKTtcbiAgICBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9wbHV0b19nbG9iZS5wbmcnLCAncGx1dG8nKTtcbiAgICBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9jaGFyb25fbW9vbi5wbmcnLCAnY2hhcm9uJyk7XG4gICAgbG9hZEltZygnYXNzZXRzL3Nwcml0ZXMvaWNlX21vdW50YWluLnBuZycsICdtb3VudGFpbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGE+KCdwbHV0b19oZWFydF9zYXZlX3YxJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIGlmIChBcnJheS5pc0FycmF5KHNhdmVkLnVubG9ja2VkTG9ncykpIHtcbiAgICAgICAgICBmb3IgKGNvbnN0IGlkIG9mIHNhdmVkLnVubG9ja2VkTG9ncykgdGhpcy51bmxvY2tlZExvZ3MuYWRkKGlkKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoQXJyYXkuaXNBcnJheShzYXZlZC5zZWVuQnJpZWZpbmdzKSkge1xuICAgICAgICAgIGZvciAoY29uc3QgaWQgb2Ygc2F2ZWQuc2VlbkJyaWVmaW5ncykgdGhpcy5zZWVuQnJpZWZpbmdzLmFkZChpZCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy50dXRvcmlhbENvbXBsZXRlZCA9IEJvb2xlYW4oc2F2ZWQudHV0b3JpYWxDb21wbGV0ZWQpO1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShzYXZlZC5oaWdoU2NvcmUpID8gc2F2ZWQuaGlnaFNjb3JlIDogMDtcbiAgICAgICAgdGhpcy51cGRhdGVMb2dDb3VudFVJKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBlcnJvcnMgZ3JhY2VmdWxseVxuICAgIH1cblxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBwbHV0b19oZWFydF9zYXZlX3YxOiB0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZVNuYXBzaG90KCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIHVubG9ja2VkTG9nczogQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkTG9ncyksXG4gICAgICBzZWVuQnJpZWZpbmdzOiBBcnJheS5mcm9tKHRoaXMuc2VlbkJyaWVmaW5ncyksXG4gICAgICB0dXRvcmlhbENvbXBsZXRlZDogdGhpcy50dXRvcmlhbENvbXBsZXRlZCxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuY29tcHV0ZVNjb3JlKCkpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHNhdmVTdGF0ZSgncGx1dG9faGVhcnRfc2F2ZV92MScsIHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVNjb3JlKCk6IG51bWJlciB7XG4gICAgY29uc3QgbG9nUHRzID0gdGhpcy51bmxvY2tlZExvZ3Muc2l6ZSAqIDE1MDtcbiAgICBjb25zdCBjZWxsUHRzID0gdGhpcy5jb252ZWN0aW9uLnN0YWJpbGl6ZWRDb3VudCAqIDQwO1xuICAgIGNvbnN0IGJhcnlQdHMgPSB0aGlzLmJhcnljZW50ZXIuc3VydmV5TG9ja2VkID8gMjAwIDogdGhpcy5iYXJ5Y2VudGVyLm91dHNpZGVQbHV0byA/IDc1IDogMDtcbiAgICBjb25zdCBhdG1QdHMgPSB0aGlzLmF0bW9zcGhlcmUubGF5ZXJzLmZpbHRlcigobCkgPT4gbC5kZWNvZGVkKS5sZW5ndGggKiA4MDtcbiAgICByZXR1cm4gbG9nUHRzICsgY2VsbFB0cyArIGJhcnlQdHMgKyBhdG1QdHM7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBBbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIG92ZXJsYXkgdG8gc3RhcnQgY2xlYW5seVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHtcbiAgICAgICAgdGhpcy5zdGFydEV4cGVkaXRpb24oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubW9kZVRhYnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG5leHRNb2RlID0gYnRuLmRhdGFzZXQubW9kZSBhcyBHYW1lTW9kZTtcbiAgICAgICAgaWYgKG5leHRNb2RlKSB7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLnNldE1vZGUobmV4dE1vZGUpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTG9ncy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5Kb3VybmFsTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VMb2dzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VKb3VybmFsTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICBjb25zdCBicmllZmluZyA9IENPTkNFUFRfQlJJRUZJTkdTW3RoaXMubW9kZV07XG4gICAgICBpZiAoYnJpZWZpbmcpIHRoaXMub3BlbkNvbmNlcHRCcmllZmluZyhicmllZmluZyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTic7XG4gICAgICBpZiAoIW11dGVkKSB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0RnJlZXplLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmVzdGFydEFmdGVyRnJlZXplKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEluZGV4ICs9IDE7XG4gICAgICAgIHRoaXMucmVuZGVyRG9ja2VkVHV0b3JpYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVUdXRvcmlhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUG9pbnRlciBpbnRlcmFjdGlvbnMgb24gY2FudmFzXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4gdGhpcy5vbkNhbnZhc1BvaW50ZXJEb3duKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4gdGhpcy5vbkNhbnZhc1BvaW50ZXJNb3ZlKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKCkgPT4gdGhpcy5vbkNhbnZhc1BvaW50ZXJVcCgpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHRoaXMub25DYW52YXNQb2ludGVyVXAoKSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKyBBcnJvdy9XQVNEIGxpdmUgc2xpZGVyIHR1bmluZ1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0RXhwZWRpdGlvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrZXkgPT09ICcxJykgdGhpcy5zZXRNb2RlKCdjb252ZWN0aW9uJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICcyJykgdGhpcy5zZXRNb2RlKCdiYXJ5Y2VudGVyJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICczJykgdGhpcy5zZXRNb2RlKCdhdG1vc3BoZXJlJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnaicpIHtcbiAgICAgICAgdGhpcy5vcGVuSm91cm5hbE1vZGFsKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2Fycm93cmlnaHQnIHx8IGtleSA9PT0gJ2QnKSB7XG4gICAgICAgIHRoaXMubnVkZ2VQcmltYXJ5Q29udHJvbCgxLCAwKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnYXJyb3dsZWZ0JyB8fCBrZXkgPT09ICdhJykge1xuICAgICAgICB0aGlzLm51ZGdlUHJpbWFyeUNvbnRyb2woLTEsIDApO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdhcnJvd3VwJyB8fCBrZXkgPT09ICd3Jykge1xuICAgICAgICB0aGlzLm51ZGdlUHJpbWFyeUNvbnRyb2woMCwgMSk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2Fycm93ZG93bicgfHwga2V5ID09PSAncycpIHtcbiAgICAgICAgdGhpcy5udWRnZVByaW1hcnlDb250cm9sKDAsIC0xKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0TW9kYWxPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IG9wZW47XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnbW9kYWwtaGlkZGVuJywgb3Blbik7XG4gICAgaWYgKG9wZW4pIHtcbiAgICAgIHRoaXMuYmFkZ2VUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBudWRnZVByaW1hcnlDb250cm9sKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NvbnZlY3Rpb24nKSB7XG4gICAgICBpZiAoZHggIT09IDApIHtcbiAgICAgICAgdGhpcy5jb252ZWN0aW9uLmhlYXRGbHV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLmNvbnZlY3Rpb24uaGVhdEZsdXggKyBkeCAqIDQpKTtcbiAgICAgICAgY29uc3Qgc2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtaGVhdCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsO1xuICAgICAgICBpZiAoc2wpIHNsLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodGhpcy5jb252ZWN0aW9uLmhlYXRGbHV4KSk7XG4gICAgICB9XG4gICAgICBpZiAoZHkgIT09IDApIHtcbiAgICAgICAgdGhpcy5jb252ZWN0aW9uLmljZURlcHRoID0gTWF0aC5tYXgoNSwgTWF0aC5taW4oMTAwLCB0aGlzLmNvbnZlY3Rpb24uaWNlRGVwdGggKyBkeSAqIDQpKTtcbiAgICAgICAgY29uc3Qgc2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtZGVwdGgnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgICAgaWYgKHNsKSBzbC52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHRoaXMuY29udmVjdGlvbi5pY2VEZXB0aCkpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnYmFyeWNlbnRlcicpIHtcbiAgICAgIGlmIChkeCAhPT0gMCkge1xuICAgICAgICB0aGlzLmJhcnljZW50ZXIuZGlzdGFuY2VLbSA9IE1hdGgubWF4KDYwMDAsIE1hdGgubWluKDMwMDAwLCB0aGlzLmJhcnljZW50ZXIuZGlzdGFuY2VLbSArIGR4ICogODAwKSk7XG4gICAgICAgIGNvbnN0IHNsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLWRpc3QnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgICAgaWYgKHNsKSBzbC52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHRoaXMuYmFyeWNlbnRlci5kaXN0YW5jZUttKSk7XG4gICAgICB9XG4gICAgICBpZiAoZHkgIT09IDApIHtcbiAgICAgICAgdGhpcy5iYXJ5Y2VudGVyLm1hc3NSYXRpb1BjdCA9IE1hdGgubWF4KDEsIE1hdGgubWluKDMwLCB0aGlzLmJhcnljZW50ZXIubWFzc1JhdGlvUGN0ICsgZHkgKiAxLjApKTtcbiAgICAgICAgY29uc3Qgc2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtbWFzcycpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsO1xuICAgICAgICBpZiAoc2wpIHNsLnZhbHVlID0gU3RyaW5nKHRoaXMuYmFyeWNlbnRlci5tYXNzUmF0aW9QY3QudG9GaXhlZCgxKSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLm1vZGUgPT09ICdhdG1vc3BoZXJlJykge1xuICAgICAgaWYgKGR5ICE9PSAwKSB7XG4gICAgICAgIHRoaXMuYXRtb3NwaGVyZS5hbHRpdHVkZUttID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMjAwLCB0aGlzLmF0bW9zcGhlcmUuYWx0aXR1ZGVLbSArIGR5ICogOCkpO1xuICAgICAgICBjb25zdCBzbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1hbHQnKSBhcyBIVE1MSW5wdXRFbGVtZW50IHwgbnVsbDtcbiAgICAgICAgaWYgKHNsKSBzbC52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHRoaXMuYXRtb3NwaGVyZS5hbHRpdHVkZUttKSk7XG4gICAgICB9XG4gICAgICBpZiAoZHggIT09IDApIHtcbiAgICAgICAgdGhpcy5hdG1vc3BoZXJlLnV2RmlsdGVyTm0gPSBNYXRoLm1heCgxNTAsIE1hdGgubWluKDQ1MCwgdGhpcy5hdG1vc3BoZXJlLnV2RmlsdGVyTm0gKyBkeCAqIDEyKSk7XG4gICAgICAgIGNvbnN0IHNsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLXV2JykgYXMgSFRNTElucHV0RWxlbWVudCB8IG51bGw7XG4gICAgICAgIGlmIChzbCkgc2wudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLmF0bW9zcGhlcmUudXZGaWx0ZXJObSkpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMudmlld0ggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMudmlld1cgKiBkcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMudmlld0ggKiBkcHIpKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTaW1WaWV3cG9ydCgpOiBWaWV3cG9ydFJlY3Qge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgcmV0dXJuIHsgeDogMCwgeTogMCwgdzogdGhpcy52aWV3VywgaDogdGhpcy52aWV3SCB9O1xuICAgIH1cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdGhpcy52aWV3VyA8PSA2ODAgfHwgdGhpcy52aWV3SCA+IHRoaXMudmlld1c7XG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIGNvbnN0IHRvcFBhZCA9IDY4O1xuICAgICAgY29uc3QgYm90dG9tRG9jayA9IE1hdGgubWluKHRoaXMudmlld0ggKiAwLjQyLCAzMTApO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogOCxcbiAgICAgICAgeTogdG9wUGFkLFxuICAgICAgICB3OiBNYXRoLm1heCgyMDAsIHRoaXMudmlld1cgLSAxNiksXG4gICAgICAgIGg6IE1hdGgubWF4KDIwMCwgdGhpcy52aWV3SCAtIHRvcFBhZCAtIGJvdHRvbURvY2spLFxuICAgICAgfTtcbiAgICB9XG4gICAgY29uc3QgZG9ja1cgPSB0aGlzLnZpZXdXIDw9IDgyMCA/IDI4NiA6IDMzMDtcbiAgICBjb25zdCB0b3BQYWQgPSA2NjtcbiAgICByZXR1cm4ge1xuICAgICAgeDogMTYsXG4gICAgICB5OiB0b3BQYWQsXG4gICAgICB3OiBNYXRoLm1heCgyODAsIHRoaXMudmlld1cgLSBkb2NrVyAtIDI0KSxcbiAgICAgIGg6IE1hdGgubWF4KDI2MCwgdGhpcy52aWV3SCAtIHRvcFBhZCAtIDI0KSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEV4cGVkaXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAndGl0bGUnKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC5pbml0QW5kVW5sb2NrKCkudGhlbigoKSA9PiB7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKSA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy53b3Jrc3BhY2VSb3cuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMuZG9ja05lZWRzUmVidWlsZCA9IHRydWU7XG4gICAgdGhpcy5yZWJ1aWxkQ29udHJvbERvY2soKTtcbiAgICB0aGlzLnVwZGF0ZUxvZ0NvdW50VUkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuXG4gICAgLy8gTGF1bmNoIG5vbi1ibG9ja2luZyBkb2NrZWQgaW50ZXJhY3RpdmUgdHV0b3JpYWwgc28gbGl2ZSBnYW1lcGxheSBzdGFydHMgaW1tZWRpYXRlbHlcbiAgICBpZiAoIXRoaXMudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IDA7XG4gICAgICB0aGlzLnJlbmRlckRvY2tlZFR1dG9yaWFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE1vZGUobmV4dE1vZGU6IEdhbWVNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gbmV4dE1vZGU7XG4gICAgdGhpcy5tb2RlVGFicy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC5tb2RlID09PSBuZXh0TW9kZSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0aXRsZXM6IFJlY29yZDxHYW1lTW9kZSwgc3RyaW5nPiA9IHtcbiAgICAgIGNvbnZlY3Rpb246ICdDb252ZWN0aW9uIENlbGxzJyxcbiAgICAgIGJhcnljZW50ZXI6ICdDaGFyb24gQmFyeWNlbnRlcicsXG4gICAgICBhdG1vc3BoZXJlOiAnQmx1ZSBUaG9saW4gSGF6ZScsXG4gICAgfTtcbiAgICB0aGlzLmh1ZE1vZGVUaXRsZS50ZXh0Q29udGVudCA9IHRpdGxlc1tuZXh0TW9kZV07XG4gICAgdGhpcy5kb2NrTmVlZHNSZWJ1aWxkID0gdHJ1ZTtcbiAgICB0aGlzLnJlYnVpbGRDb250cm9sRG9jaygpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICAvLyBBdXRvbWF0aWNhbGx5IHRyaWdnZXIgYXBwcm9hY2hhYmxlIEstMTIgZXhwbGFuYXRpb24gZGlhbG9ndWUgb24gZmlyc3QgdmlzaXQgdG8gYSBuZXcgc3lzdGVtXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2VlbkJyaWVmaW5ncy5oYXMobmV4dE1vZGUpKSB7XG4gICAgICB0aGlzLnNlZW5CcmllZmluZ3MuYWRkKG5leHRNb2RlKTtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgIGNvbnN0IGJyaWVmaW5nID0gQ09OQ0VQVF9CUklFRklOR1NbbmV4dE1vZGVdO1xuICAgICAgaWYgKGJyaWVmaW5nKSB0aGlzLm9wZW5Db25jZXB0QnJpZWZpbmcoYnJpZWZpbmcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRG9ja2VkVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxJbmRleF07XG4gICAgaWYgKCFzdGVwKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zdGF0dXNMYWJlbC50ZXh0Q29udGVudCA9IHN0ZXAua2lja2VyLnRvVXBwZXJDYXNlKCk7XG4gICAgdGhpcy5zdGF0dXNUZXh0LnRleHRDb250ZW50ID0gYCR7c3RlcC50aXRsZX0gXHUyMDE0ICR7c3RlcC5ib2R5fWA7XG4gICAgdGhpcy50dXRvcmlhbFRlcm1DaGlwLnRleHRDb250ZW50ID0gYFRlcm06ICR7c3RlcC50ZXJtfWA7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gdGhpcy50dXRvcmlhbEluZGV4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdOZXh0IFx1MjE5MicgOiAnR290IEl0ISc7XG4gICAgdGhpcy50dXRvcmlhbERvY2tCYXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNlZW5CcmllZmluZ3MuYWRkKCdjb252ZWN0aW9uJyk7XG4gICAgdGhpcy50dXRvcmlhbERvY2tCYXIuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db25jZXB0QnJpZWZpbmcoYnJpZWZpbmc6IENvbmNlcHRCcmllZmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2V0TW9kYWxPcGVuKHRydWUpO1xuICAgIHRoaXMuY21LaWNrZXIudGV4dENvbnRlbnQgPSBicmllZmluZy5raWNrZXI7XG4gICAgdGhpcy5jbVRpdGxlLnRleHRDb250ZW50ID0gYnJpZWZpbmcudGl0bGU7XG4gICAgdGhpcy5jbUJvZHkudGV4dENvbnRlbnQgPSBicmllZmluZy5ib2R5O1xuICAgIHRoaXMuY21HbG9zc2FyeS5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICB0aGlzLmNtVGVybS50ZXh0Q29udGVudCA9IGBLZXkgVGVybTogJHticmllZmluZy50ZXJtfWA7XG4gICAgdGhpcy5jbURlZi50ZXh0Q29udGVudCA9IGJyaWVmaW5nLmRlZmluaXRpb247XG5cbiAgICB0aGlzLmNtRm9vdGVyLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IG9rQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgb2tCdG4uY2xhc3NOYW1lID0gJ2FjdGlvbi1idG4nO1xuICAgIG9rQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBva0J0bi50ZXh0Q29udGVudCA9IGJyaWVmaW5nLmJ1dHRvbkxhYmVsO1xuICAgIG9rQnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zZXRNb2RhbE9wZW4oZmFsc2UpO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgIH07XG4gICAgdGhpcy5jbUZvb3Rlci5hcHBlbmRDaGlsZChva0J0bik7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuSm91cm5hbE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2V0TW9kYWxPcGVuKHRydWUpO1xuICAgIHRoaXMuam91cm5hbENvdW50LnRleHRDb250ZW50ID0gYCR7dGhpcy51bmxvY2tlZExvZ3Muc2l6ZX0gLyAke0ZJRUxEX0xPR1MubGVuZ3RofWA7XG4gICAgdGhpcy5sb2dMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBsb2cgb2YgRklFTERfTE9HUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnVubG9ja2VkTG9ncy5oYXMobG9nLmlkKTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGl0ZW0uY2xhc3NOYW1lID0gYGxvZy1pdGVtICR7dW5sb2NrZWQgPyAndW5sb2NrZWQnIDogJ2xvY2tlZCd9YDtcbiAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibG9nLWl0ZW0taGVhZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctaXRlbS10aXRsZVwiPiR7dW5sb2NrZWQgPyAnXHUyNjA1ICcgOiAnTE9DS0VEOiAnfSR7bG9nLnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctaXRlbS1iYWRnZVwiPiR7dW5sb2NrZWQgPyAnVU5MT0NLRUQnIDogJ0xPQ0tFRCd9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibG9nLWl0ZW0tZmFjdFwiPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICB1bmxvY2tlZFxuICAgICAgICAgICAgICA/IGAke2xvZy5mYWN0fTxicj48c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tcmltLXBhbGUpXCI+JHtsb2cudm9jYWJUZXJtfTo8L3N0cm9uZz4gJHtsb2cudm9jYWJEZWZ9YFxuICAgICAgICAgICAgICA6IGA8ZW0+SG93IHRvIHVubG9jazo8L2VtPiAke2xvZy51bmxvY2tIaW50fWBcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMubG9nTGlzdC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG5cbiAgICB0aGlzLmxvZ3NNb2RhbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlSm91cm5hbE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2V0TW9kYWxPcGVuKGZhbHNlKTtcbiAgICB0aGlzLmxvZ3NNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHVubG9ja0xvZyhsb2dJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWRMb2dzLmhhcyhsb2dJZCkpIHJldHVybjtcbiAgICBjb25zdCBsb2cgPSBGSUVMRF9MT0dTLmZpbmQoKGwpID0+IGwuaWQgPT09IGxvZ0lkKTtcbiAgICBpZiAoIWxvZykgcmV0dXJuO1xuXG4gICAgdGhpcy51bmxvY2tlZExvZ3MuYWRkKGxvZ0lkKTtcbiAgICB0aGlzLnVwZGF0ZUxvZ0NvdW50VUkoKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlEb2NlbnRDaGltZSgpO1xuICAgIHRoaXMuc2hvd0JhZGdlVG9hc3QobG9nLnRpdGxlKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0JhZGdlVG9hc3QodGl0bGU6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgIHRoaXMudG9hc3RUaXRsZS50ZXh0Q29udGVudCA9IHRpdGxlO1xuICAgIHRoaXMuYmFkZ2VUb2FzdC5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuYmFkZ2VUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfSwgMzYwMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxvZ0NvdW50VUkoKTogdm9pZCB7XG4gICAgdGhpcy5odWRMb2dDb3VudC50ZXh0Q29udGVudCA9IGAke3RoaXMudW5sb2NrZWRMb2dzLnNpemV9LyR7RklFTERfTE9HUy5sZW5ndGh9YDtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdsYWNpYWxGcmVlemUocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zZXRNb2RhbE9wZW4odHJ1ZSk7XG4gICAgdGhpcy5mcmVlemVSZWFzb25FbC50ZXh0Q29udGVudCA9IHJlYXNvbjtcbiAgICB0aGlzLmZyZWV6ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlGcmVlemVBbGVydCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc3RhcnRBZnRlckZyZWV6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmZyZWV6ZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB0aGlzLnNldE1vZGFsT3BlbihmYWxzZSk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5jb252ZWN0aW9uID0gY3JlYXRlSW5pdGlhbENvbnZlY3Rpb25TdGF0ZSgpO1xuICAgIHRoaXMubW9kZSA9ICdjb252ZWN0aW9uJztcbiAgICB0aGlzLnNldE1vZGUoJ2NvbnZlY3Rpb24nKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgLy8gQnVpbGQgaW5zdHJ1bWVudCBjb250cm9scyBmb3IgdGhlIGN1cnJlbnRseSBhY3RpdmUgbW9kZVxuICBwcml2YXRlIHJlYnVpbGRDb250cm9sRG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZG9ja05lZWRzUmVidWlsZCkgcmV0dXJuO1xuICAgIHRoaXMuZG9ja05lZWRzUmVidWlsZCA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NvbnZlY3Rpb24nKSB7XG4gICAgICB0aGlzLmNvbnRyb2xEb2NrLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImRvY2staGVhZGVyXCI+XG4gICAgICAgICAgPGgyPkNvbnZlY3Rpb24gQ29udHJvbHM8L2gyPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZG9jay10YWdcIiBpZD1cImRvY2stY2VsbHMtdGFnXCI+MCAvIDcgQ0VMTFM8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItYmxvY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItbmFtZVwiPkludGVybmFsIEhlYXQgRmx1eDwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiIGlkPVwidmFsLWhlYXRcIj4ke3RoaXMuY29udmVjdGlvbi5oZWF0Rmx1eH0gbVcvbVx1MDBCMjwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1oZWF0XCIgY2xhc3M9XCJzY2ktc2xpZGVyXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjEwMFwiIHZhbHVlPVwiJHt0aGlzLmNvbnZlY3Rpb24uaGVhdEZsdXh9XCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWhpbnRcIj5Td2VldCBzcG90OiA0OFx1MjAxMzc4LiBCZWxvdyAxOCByaXNrcyBHbGFjaWFsIEZyZWV6ZSE8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ibG9ja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWwtcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1uYW1lXCI+Tml0cm9nZW4gSWNlIERlcHRoPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItdmFsXCIgaWQ9XCJ2YWwtZGVwdGhcIj4keyh0aGlzLmNvbnZlY3Rpb24uaWNlRGVwdGggKiAwLjA4KS50b0ZpeGVkKDEpfSBrbTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1kZXB0aFwiIGNsYXNzPVwic2NpLXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjVcIiBtYXg9XCIxMDBcIiB2YWx1ZT1cIiR7dGhpcy5jb252ZWN0aW9uLmljZURlcHRofVwiIC8+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1oaW50XCI+VGhpY2sgc29mdCBOXHUyMDgyIGljZSAoMy42XHUyMDEzNi40IGttKSBvdmVydHVybnMgY2xlYW5seS48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ibG9ja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWwtcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1uYW1lXCI+U3VyZmFjZSBTdWJsaW1hdGlvbjwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiIGlkPVwidmFsLXN1YlwiPiR7dGhpcy5jb252ZWN0aW9uLnN1YmxpbWF0aW9ufSBcdTAwQjVtL3lyPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxpbnB1dCBpZD1cInNsLXN1YlwiIGNsYXNzPVwic2NpLXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIxMDBcIiB2YWx1ZT1cIiR7dGhpcy5jb252ZWN0aW9uLnN1YmxpbWF0aW9ufVwiIC8+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1oaW50XCI+TW9kZXJhdGUgZnJvc3QgY3ljbGUgKDMwXHUyMDEzNjUpIGtlZXBzIGNlbGwgdG9wcyBhY3RpdmUuPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItcm93XCI+XG4gICAgICAgICAgICA8c3Bhbj5Db252ZWN0aW9uIEhlYWx0aDwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwidmFsLWhlYWx0aFwiPjcyJTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItYmFyLWJnXCI+PGRpdiBjbGFzcz1cIm1ldGVyLWJhci1maWxsXCIgaWQ9XCJiYXItaGVhbHRoXCI+PC9kaXY+PC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItcm93XCIgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDtcIj5cbiAgICAgICAgICAgIDxzcGFuPkdsYWNpYWwgRnJlZXplIFJpc2s8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBpZD1cInZhbC1mcmVlemVcIj4wJTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItYmFyLWJnXCI+PGRpdiBjbGFzcz1cIm1ldGVyLWJhci1maWxsXCIgaWQ9XCJiYXItZnJlZXplXCI+PC9kaXY+PC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItcm93XCIgc3R5bGU9XCJtYXJnaW4tdG9wOjRweDsgY29sb3I6IHZhcigtLXRleHQtbXV0ZWQpO1wiPlxuICAgICAgICAgICAgPHNwYW4+UmF5bGVpZ2ggTnVtYmVyPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJ2YWwtcmFcIj5SYSAxNDUwPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGNvbnN0IHNsSGVhdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1oZWF0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICAgIGNvbnN0IHNsRGVwdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtZGVwdGgnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgICAgY29uc3Qgc2xTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtc3ViJykgYXMgSFRNTElucHV0RWxlbWVudDtcblxuICAgICAgc2xIZWF0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNvbnZlY3Rpb24uaGVhdEZsdXggPSBOdW1iZXIoc2xIZWF0LnZhbHVlKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5VGljaygpO1xuICAgICAgfSk7XG4gICAgICBzbERlcHRoLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNvbnZlY3Rpb24uaWNlRGVwdGggPSBOdW1iZXIoc2xEZXB0aC52YWx1ZSk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVRpY2soKTtcbiAgICAgIH0pO1xuICAgICAgc2xTdWIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY29udmVjdGlvbi5zdWJsaW1hdGlvbiA9IE51bWJlcihzbFN1Yi52YWx1ZSk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVRpY2soKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnYmFyeWNlbnRlcicpIHtcbiAgICAgIHRoaXMuY29udHJvbERvY2suaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9jay1oZWFkZXJcIj5cbiAgICAgICAgICA8aDI+QmFyeWNlbnRlciBNYXBwZXI8L2gyPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZG9jay10YWdcIiBpZD1cImRvY2stYmFyeS10YWdcIj5JTlNJREU8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItYmxvY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItbmFtZVwiPkNoYXJvbiBPcmJpdGFsIERpc3RhbmNlPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItdmFsXCIgaWQ9XCJ2YWwtZGlzdFwiPiR7TWF0aC5yb3VuZCh0aGlzLmJhcnljZW50ZXIuZGlzdGFuY2VLbSkudG9Mb2NhbGVTdHJpbmcoKX0ga208L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGlucHV0IGlkPVwic2wtZGlzdFwiIGNsYXNzPVwic2NpLXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjYwMDBcIiBtYXg9XCIzMDAwMFwiIHN0ZXA9XCIxMDBcIiB2YWx1ZT1cIiR7dGhpcy5iYXJ5Y2VudGVyLmRpc3RhbmNlS219XCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWhpbnRcIj5SZWFsIFBsdXRvXHUyMDEzQ2hhcm9uIGRpc3RhbmNlOiB+MTksNTkxIGttIChvciBkcmFnIENoYXJvbiEpLjwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWJsb2NrXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbC1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLW5hbWVcIj5DaGFyb24gLyBQbHV0byBNYXNzIFJhdGlvPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItdmFsXCIgaWQ9XCJ2YWwtbWFzc1wiPiR7dGhpcy5iYXJ5Y2VudGVyLm1hc3NSYXRpb1BjdC50b0ZpeGVkKDEpfSU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGlucHV0IGlkPVwic2wtbWFzc1wiIGNsYXNzPVwic2NpLXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjFcIiBtYXg9XCIzMFwiIHN0ZXA9XCIwLjJcIiB2YWx1ZT1cIiR7dGhpcy5iYXJ5Y2VudGVyLm1hc3NSYXRpb1BjdH1cIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItaGludFwiPlJlYWwgQ2hhcm9uIG1hc3MgcmF0aW86IDEyLjIlIChFYXJ0aFx1MjAxOXMgTW9vbiBpcyBvbmx5IDEuMiUhKS48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuPkJhcnljZW50ZXIgT2Zmc2V0PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJ2YWwtYmFyeS1rbVwiPjAga208L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXJvd1wiIHN0eWxlPVwiY29sb3I6IHZhcigtLXRleHQtbXV0ZWQpO1wiPlxuICAgICAgICAgICAgPHNwYW4+UGx1dG8gUmFkaXVzPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+JHtQTFVUT19SQURJVVNfS00udG9Mb2NhbGVTdHJpbmcoKX0ga208L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXJvd1wiIHN0eWxlPVwibWFyZ2luLXRvcDoycHg7XCI+XG4gICAgICAgICAgICA8c3Bhbj5TeXN0ZW0gVHlwZTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwidmFsLXN5cy10eXBlXCIgc3R5bGU9XCJjb2xvcjp2YXIoLS13YXJuLWFtYmVyKTtcIj5TdGFuZGFyZCBNb29uPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0blwiIGlkPVwiYnRuLWxvY2stc3VydmV5XCIgdHlwZT1cImJ1dHRvblwiPkxvY2sgUmVhbCBPcmJpdGFsIFN1cnZleTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYWN0aW9uLWJ0biBzZWNvbmRhcnlcIiBpZD1cImJ0bi1zbmFwLXJlYWxcIiB0eXBlPVwiYnV0dG9uXCI+TG9hZCBSZWFsIFBsdXRvXHUyMDEzQ2hhcm9uIERhdGE8L2J1dHRvbj5cbiAgICAgIGA7XG5cbiAgICAgIGNvbnN0IHNsRGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1kaXN0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICAgIGNvbnN0IHNsTWFzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1tYXNzJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICAgIGNvbnN0IGJ0bkxvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2stc3VydmV5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgICBjb25zdCBidG5TbmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zbmFwLXJlYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgICAgc2xEaXN0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmJhcnljZW50ZXIuZGlzdGFuY2VLbSA9IE51bWJlcihzbERpc3QudmFsdWUpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB9KTtcbiAgICAgIHNsTWFzcy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5iYXJ5Y2VudGVyLm1hc3NSYXRpb1BjdCA9IE51bWJlcihzbE1hc3MudmFsdWUpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB9KTtcbiAgICAgIGJ0blNuYXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuYmFyeWNlbnRlci5kaXN0YW5jZUttID0gUkVBTF9DSEFST05fRElTVF9LTTtcbiAgICAgICAgdGhpcy5iYXJ5Y2VudGVyLm1hc3NSYXRpb1BjdCA9IFJFQUxfTUFTU19SQVRJT19QQ1Q7XG4gICAgICAgIHNsRGlzdC52YWx1ZSA9IFN0cmluZyhSRUFMX0NIQVJPTl9ESVNUX0tNKTtcbiAgICAgICAgc2xNYXNzLnZhbHVlID0gU3RyaW5nKFJFQUxfTUFTU19SQVRJT19QQ1QpO1xuICAgICAgfSk7XG4gICAgICBidG5Mb2NrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoaXNSZWFsU3VydmV5Q2FsaWJyYXRlZCh0aGlzLmJhcnljZW50ZXIpKSB7XG4gICAgICAgICAgdGhpcy5iYXJ5Y2VudGVyLnN1cnZleUxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5U2NhbkxvY2soKTtcbiAgICAgICAgICB0aGlzLnVubG9ja0xvZygnbG9nX2JhcnljZW50ZXJfb3V0c2lkZScpO1xuICAgICAgICAgIHRoaXMudW5sb2NrTG9nKCdsb2dfdGlkYWxfbG9jaycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnYXRtb3NwaGVyZScpIHtcbiAgICAgIHRoaXMuY29udHJvbERvY2suaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9jay1oZWFkZXJcIj5cbiAgICAgICAgICA8aDI+VGhvbGluIEhhemUgRGVjb2RlcjwvaDI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJkb2NrLXRhZ1wiIGlkPVwiZG9jay1hdG0tdGFnXCI+MCAvIDMgTEFZRVJTPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWJsb2NrXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbC1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLW5hbWVcIj5BbHRpdHVkZSBTY2FubmVyPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItdmFsXCIgaWQ9XCJ2YWwtYWx0XCI+JHtNYXRoLnJvdW5kKHRoaXMuYXRtb3NwaGVyZS5hbHRpdHVkZUttKX0ga208L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGlucHV0IGlkPVwic2wtYWx0XCIgY2xhc3M9XCJzY2ktc2xpZGVyXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjIwMFwiIHZhbHVlPVwiJHt0aGlzLmF0bW9zcGhlcmUuYWx0aXR1ZGVLbX1cIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItaGludFwiPkRyYWcgZGlyZWN0bHkgb24gUGx1dG9cdTIwMTlzIHNreSBvciBzbGlkZSB0byBzY2FuIDBcdTIwMTMyMDAga20uPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItYmxvY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsLXJvd1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItbmFtZVwiPlVWIFNjYXR0ZXJpbmcgRmlsdGVyPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItdmFsXCIgaWQ9XCJ2YWwtdXZcIj4ke01hdGgucm91bmQodGhpcy5hdG1vc3BoZXJlLnV2RmlsdGVyTm0pfSBubTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC11dlwiIGNsYXNzPVwic2NpLXNsaWRlclwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjE1MFwiIG1heD1cIjQ1MFwiIHZhbHVlPVwiJHt0aGlzLmF0bW9zcGhlcmUudXZGaWx0ZXJObX1cIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItaGludFwiPlR1bmUgVVYgd2F2ZWxlbmd0aDogVHJvcG9zcGhlcmUgfjM4MG5tLCBUaG9saW5zIH4yNjBubSwgRXhvc3BoZXJlIH4xOTBubS48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImxheWVyLXBpbGxzXCIgaWQ9XCJsYXllci1waWxsc1wiPlxuICAgICAgICAgICR7dGhpcy5hdG1vc3BoZXJlLmxheWVyc1xuICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgKGwpID0+IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsYXllci1waWxsICR7bC5kZWNvZGVkID8gJ2RlY29kZWQnIDogJyd9XCIgaWQ9XCJscC0ke2wuaWR9XCI+XG4gICAgICAgICAgICAgIDxzcGFuPiR7bC5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJscC1zdGF0dXNcIiBpZD1cImxwcy0ke2wuaWR9XCI+JHtsLmRlY29kZWQgPyAnREVDT0RFRCcgOiAnMCUnfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgIClcbiAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBzbEFsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1hbHQnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgICAgY29uc3Qgc2xVdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC11dicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgICBzbEFsdC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdG1vc3BoZXJlLmFsdGl0dWRlS20gPSBOdW1iZXIoc2xBbHQudmFsdWUpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB9KTtcbiAgICAgIHNsVXYuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXRtb3NwaGVyZS51dkZpbHRlck5tID0gTnVtYmVyKHNsVXYudmFsdWUpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZURvY2tUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRG9ja1RlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NvbnZlY3Rpb24nKSB7XG4gICAgICBjb25zdCBjZWxsc1RhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLWNlbGxzLXRhZycpO1xuICAgICAgY29uc3QgdmFsSGVhdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaGVhdCcpO1xuICAgICAgY29uc3QgdmFsRGVwdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWRlcHRoJyk7XG4gICAgICBjb25zdCB2YWxTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXN1YicpO1xuICAgICAgY29uc3QgdmFsSGVhbHRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1oZWFsdGgnKTtcbiAgICAgIGNvbnN0IGJhckhlYWx0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItaGVhbHRoJyk7XG4gICAgICBjb25zdCB2YWxGcmVlemUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZyZWV6ZScpO1xuICAgICAgY29uc3QgYmFyRnJlZXplID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1mcmVlemUnKTtcbiAgICAgIGNvbnN0IHZhbFJhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1yYScpO1xuXG4gICAgICBpZiAoY2VsbHNUYWcpIGNlbGxzVGFnLnRleHRDb250ZW50ID0gYCR7dGhpcy5jb252ZWN0aW9uLnN0YWJpbGl6ZWRDb3VudH0gLyAke3RoaXMuY29udmVjdGlvbi5jZWxscy5sZW5ndGh9IENFTExTYDtcbiAgICAgIGlmICh2YWxIZWF0KSB2YWxIZWF0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLmNvbnZlY3Rpb24uaGVhdEZsdXgpfSBtVy9tXHUwMEIyYDtcbiAgICAgIGlmICh2YWxEZXB0aCkgdmFsRGVwdGgudGV4dENvbnRlbnQgPSBgJHsodGhpcy5jb252ZWN0aW9uLmljZURlcHRoICogMC4wOCkudG9GaXhlZCgxKX0ga21gO1xuICAgICAgaWYgKHZhbFN1YikgdmFsU3ViLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLmNvbnZlY3Rpb24uc3VibGltYXRpb24pfSBcdTAwQjVtL3lyYDtcblxuICAgICAgY29uc3QgaCA9IE1hdGgucm91bmQodGhpcy5jb252ZWN0aW9uLmhlYWx0aCk7XG4gICAgICBpZiAodmFsSGVhbHRoKSB2YWxIZWFsdGgudGV4dENvbnRlbnQgPSBgJHtofSVgO1xuICAgICAgaWYgKGJhckhlYWx0aCkge1xuICAgICAgICBiYXJIZWFsdGguc3R5bGUud2lkdGggPSBgJHtofSVgO1xuICAgICAgICBiYXJIZWFsdGguc3R5bGUuYmFja2dyb3VuZCA9IGggPj0gNjYgPyAndmFyKC0tb2stZ3JlZW4pJyA6IGggPj0gMzUgPyAndmFyKC0td2Fybi1hbWJlciknIDogJ3ZhcigtLWRhbmdlci1yZWQpJztcbiAgICAgIH1cblxuICAgICAgY29uc3QgZiA9IE1hdGgucm91bmQodGhpcy5jb252ZWN0aW9uLmZyZWV6ZVByb2dyZXNzKTtcbiAgICAgIGlmICh2YWxGcmVlemUpIHZhbEZyZWV6ZS50ZXh0Q29udGVudCA9IGAke2Z9JWA7XG4gICAgICBpZiAoYmFyRnJlZXplKSB7XG4gICAgICAgIGJhckZyZWV6ZS5zdHlsZS53aWR0aCA9IGAke2Z9JWA7XG4gICAgICAgIGJhckZyZWV6ZS5zdHlsZS5iYWNrZ3JvdW5kID0gZiA+IDU1ID8gJ3ZhcigtLWRhbmdlci1pY2UpJyA6ICd2YXIoLS1yaW0tYmx1ZSknO1xuICAgICAgfVxuXG4gICAgICBpZiAodmFsUmEpIHZhbFJhLnRleHRDb250ZW50ID0gYFJhICR7TWF0aC5yb3VuZCh0aGlzLmNvbnZlY3Rpb24ucmF5bGVpZ2hOdW1iZXIpfWA7XG5cbiAgICAgIHRoaXMuc3RhdHVzTGFiZWwudGV4dENvbnRlbnQgPSBmID4gMjAgPyAnXHUyNkEwIFRIRVJNQUwgV0FSTklORycgOiAnU1BVVE5JSyBQTEFOSVRJQSBNSVNTSU9OJztcbiAgICAgIHRoaXMuc3RhdHVzVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgIGYgPiAyMFxuICAgICAgICAgID8gJ0hlYXQgZmx1eCBpcyB0b28gbG93ISBSYWlzZSBJbnRlcm5hbCBIZWF0IEZsdXggYWJvdmUgNDUgdG8gc3RvcCBhIEdsYWNpYWwgRnJlZXplLidcbiAgICAgICAgICA6IHRoaXMuY29udmVjdGlvbi5zdGFiaWxpemVkQ291bnQgPCB0aGlzLmNvbnZlY3Rpb24uY2VsbHMubGVuZ3RoXG4gICAgICAgICAgPyAnS2VlcCBDb252ZWN0aW9uIEhlYWx0aCBhYm92ZSA2NiUgdG8gc3RhYmlsaXplIGFsbCA3IGNlbGxzLiBUcnkgZHJhZ2dpbmcgYSBmbG9hdGluZyB3YXRlci1pY2UgbW91bnRhaW4hJ1xuICAgICAgICAgIDogJ0FsbCA3IG5pdHJvZ2VuIGNlbGxzIHN0YWJpbGl6ZWQhIFN3aXRjaCB0byBCYXJ5Y2VudGVyIG9yIEJsdWUgSGF6ZSB0YWJzIHRvIGZpbmlzaCB5b3VyIEZpZWxkIExvZ3MuJztcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ2JhcnljZW50ZXInKSB7XG4gICAgICBjb25zdCBzbERpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtZGlzdCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHNsRGlzdCAmJiB0aGlzLmJhcnljZW50ZXIuZHJhZ2dpbmdDaGFyb24pIHtcbiAgICAgICAgc2xEaXN0LnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodGhpcy5iYXJ5Y2VudGVyLmRpc3RhbmNlS20pKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLWJhcnktdGFnJyk7XG4gICAgICBjb25zdCB2YWxEaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kaXN0Jyk7XG4gICAgICBjb25zdCB2YWxNYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1tYXNzJyk7XG4gICAgICBjb25zdCB2YWxCYXJ5S20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJhcnkta20nKTtcbiAgICAgIGNvbnN0IHZhbFN5cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc3lzLXR5cGUnKTtcbiAgICAgIGNvbnN0IGJ0bkxvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2stc3VydmV5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuXG4gICAgICBpZiAodGFnKSB7XG4gICAgICAgIHRhZy50ZXh0Q29udGVudCA9IHRoaXMuYmFyeWNlbnRlci5vdXRzaWRlUGx1dG8gPyAnT1VUU0lERSBQTFVUTyEnIDogJ0lOU0lERSBQTFVUTyc7XG4gICAgICAgIHRhZy5zdHlsZS5jb2xvciA9IHRoaXMuYmFyeWNlbnRlci5vdXRzaWRlUGx1dG8gPyAndmFyKC0tb2stZ3JlZW4pJyA6ICd2YXIoLS13YXJuLWFtYmVyKSc7XG4gICAgICB9XG4gICAgICBpZiAodmFsRGlzdCkgdmFsRGlzdC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodGhpcy5iYXJ5Y2VudGVyLmRpc3RhbmNlS20pLnRvTG9jYWxlU3RyaW5nKCl9IGttYDtcbiAgICAgIGlmICh2YWxNYXNzKSB2YWxNYXNzLnRleHRDb250ZW50ID0gYCR7dGhpcy5iYXJ5Y2VudGVyLm1hc3NSYXRpb1BjdC50b0ZpeGVkKDEpfSVgO1xuICAgICAgaWYgKHZhbEJhcnlLbSkgdmFsQmFyeUttLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLmJhcnljZW50ZXIuYmFyeWNlbnRlckttKS50b0xvY2FsZVN0cmluZygpfSBrbWA7XG4gICAgICBpZiAodmFsU3lzKSB7XG4gICAgICAgIHZhbFN5cy50ZXh0Q29udGVudCA9IHRoaXMuYmFyeWNlbnRlci5vdXRzaWRlUGx1dG8gPyAnQmluYXJ5IFBsYW5ldCBTeXN0ZW0gXHUyNjA1JyA6ICdTdGFuZGFyZCBQbGFuZXRcdTIwMTNNb29uJztcbiAgICAgICAgdmFsU3lzLnN0eWxlLmNvbG9yID0gdGhpcy5iYXJ5Y2VudGVyLm91dHNpZGVQbHV0byA/ICd2YXIoLS1vay1ncmVlbiknIDogJ3ZhcigtLXdhcm4tYW1iZXIpJztcbiAgICAgIH1cbiAgICAgIGlmIChidG5Mb2NrKSB7XG4gICAgICAgIGNvbnN0IGNhbGlicmF0ZWQgPSBpc1JlYWxTdXJ2ZXlDYWxpYnJhdGVkKHRoaXMuYmFyeWNlbnRlcik7XG4gICAgICAgIGJ0bkxvY2suZGlzYWJsZWQgPSAhY2FsaWJyYXRlZCB8fCB0aGlzLmJhcnljZW50ZXIuc3VydmV5TG9ja2VkO1xuICAgICAgICBidG5Mb2NrLnRleHRDb250ZW50ID0gdGhpcy5iYXJ5Y2VudGVyLnN1cnZleUxvY2tlZFxuICAgICAgICAgID8gJ1x1MjcxMyBPcmJpdGFsIFN1cnZleSBMb2NrZWQnXG4gICAgICAgICAgOiBjYWxpYnJhdGVkXG4gICAgICAgICAgPyAnTG9jayBSZWFsIE9yYml0YWwgU3VydmV5IFx1MjYwNSdcbiAgICAgICAgICA6ICdUdW5lIE5lYXIgfjE5LDYwMCBrbSAmIH4xMiUnO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnN0YXR1c0xhYmVsLnRleHRDb250ZW50ID0gJ0JJTkFSWSBPUkJJVEFMIFNVUlZFWSc7XG4gICAgICB0aGlzLnN0YXR1c1RleHQudGV4dENvbnRlbnQgPSB0aGlzLmJhcnljZW50ZXIub3V0c2lkZVBsdXRvXG4gICAgICAgID8gJ1RoZSBiYXJ5Y2VudGVyIGxpZXMgT1VUU0lERSBQbHV0b1x1MjAxOXMgMSwxODgga20gc3VyZmFjZSEgTWF0Y2ggfjE5LDYwMCBrbSAmIDEyLjIlIG1hc3MgdG8gbG9jayB0aGUgc3VydmV5LidcbiAgICAgICAgOiAnSW5jcmVhc2UgQ2hhcm9uXHUyMDE5cyBkaXN0YW5jZSBvciBtYXNzIHJhdGlvIHRvIHB1bGwgdGhlIGJhcnljZW50ZXIgb3V0c2lkZSBQbHV0b1x1MjAxOXMgc3VyZmFjZSEnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnYXRtb3NwaGVyZScpIHtcbiAgICAgIGNvbnN0IHNsQWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLWFsdCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHNsQWx0ICYmIHRoaXMucG9pbnRlckRvd24pIHtcbiAgICAgICAgc2xBbHQudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLmF0bW9zcGhlcmUuYWx0aXR1ZGVLbSkpO1xuICAgICAgfVxuICAgICAgY29uc3QgZGVjb2RlZENvdW50ID0gdGhpcy5hdG1vc3BoZXJlLmxheWVycy5maWx0ZXIoKGwpID0+IGwuZGVjb2RlZCkubGVuZ3RoO1xuICAgICAgY29uc3QgdGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvY2stYXRtLXRhZycpO1xuICAgICAgY29uc3QgdmFsQWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbHQnKTtcbiAgICAgIGNvbnN0IHZhbFV2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC11dicpO1xuXG4gICAgICBpZiAodGFnKSB0YWcudGV4dENvbnRlbnQgPSBgJHtkZWNvZGVkQ291bnR9IC8gJHt0aGlzLmF0bW9zcGhlcmUubGF5ZXJzLmxlbmd0aH0gTEFZRVJTYDtcbiAgICAgIGlmICh2YWxBbHQpIHZhbEFsdC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodGhpcy5hdG1vc3BoZXJlLmFsdGl0dWRlS20pfSBrbWA7XG4gICAgICBpZiAodmFsVXYpIHZhbFV2LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLmF0bW9zcGhlcmUudXZGaWx0ZXJObSl9IG5tYDtcblxuICAgICAgZm9yIChjb25zdCBsIG9mIHRoaXMuYXRtb3NwaGVyZS5sYXllcnMpIHtcbiAgICAgICAgY29uc3QgcGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBscC0ke2wuaWR9YCk7XG4gICAgICAgIGNvbnN0IHN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGxwcy0ke2wuaWR9YCk7XG4gICAgICAgIGlmIChwaWxsKSBwaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2RlY29kZWQnLCBsLmRlY29kZWQpO1xuICAgICAgICBpZiAoc3QpIHN0LnRleHRDb250ZW50ID0gbC5kZWNvZGVkID8gJ0RFQ09ERUQgXHUyNzEzJyA6IGAke01hdGgucm91bmQobC5zY2FuUHJvZ3Jlc3MpfSVgO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBhbGlnbmVkID0gZ2V0QWxpZ25lZExheWVyKHRoaXMuYXRtb3NwaGVyZSk7XG4gICAgICB0aGlzLnN0YXR1c0xhYmVsLnRleHRDb250ZW50ID0gJ1VWIEhBWkUgU1BFQ1RST01FVEVSJztcbiAgICAgIHRoaXMuc3RhdHVzVGV4dC50ZXh0Q29udGVudCA9IGFsaWduZWRcbiAgICAgICAgPyBgU2lnbmFsIGxvY2tlZCBvbiAke2FsaWduZWQubmFtZX0hICR7YWxpZ25lZC5zdW1tYXJ5fWBcbiAgICAgICAgOiAnU2xpZGUgQWx0aXR1ZGUgJiBVViBGaWx0ZXIgKG9yIGRyYWcgb24gdGhlIGJsdWUgc2t5KSB0byBsb2NrIG9udG8gZWFjaCBhdG1vc3BoZXJpYyBsYXllci4nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25DYW52YXNQb2ludGVyRG93bihlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgIHRoaXMucG9pbnRlckRvd24gPSB0cnVlO1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBweCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBweSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IHZwID0gdGhpcy5nZXRTaW1WaWV3cG9ydCgpO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NvbnZlY3Rpb24nKSB7XG4gICAgICBjb25zdCBoaXQgPSBoYW5kbGVDb252ZWN0aW9uUG9pbnRlckRvd24ocHgsIHB5LCB2cCwgdGhpcy5jb252ZWN0aW9uLCB0aGlzLmdldENvbnZlY3Rpb25DYWxsYmFja3MoKSk7XG4gICAgICBpZiAoaGl0KSB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAnYmFyeWNlbnRlcicpIHtcbiAgICAgIGNvbnN0IGhpdCA9IGhhbmRsZUJhcnljZW50ZXJQb2ludGVyRG93bihweCwgcHksIHZwLCB0aGlzLmJhcnljZW50ZXIpO1xuICAgICAgaWYgKGhpdCkgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ2F0bW9zcGhlcmUnKSB7XG4gICAgICBpZiAocHggPj0gdnAueCAmJiBweCA8PSB2cC54ICsgdnAudyAmJiBweSA+PSB2cC55ICYmIHB5IDw9IHZwLnkgKyB2cC5oKSB7XG4gICAgICAgIGhhbmRsZUF0bW9zcGhlcmVQb2ludGVyKHB5LCB2cCwgdGhpcy5hdG1vc3BoZXJlKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5VGljaygpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25DYW52YXNQb2ludGVyTW92ZShlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucG9pbnRlckRvd24gfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBweCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBweSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IHZwID0gdGhpcy5nZXRTaW1WaWV3cG9ydCgpO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NvbnZlY3Rpb24nKSB7XG4gICAgICBoYW5kbGVDb252ZWN0aW9uUG9pbnRlck1vdmUocHgsIHB5LCB2cCwgdGhpcy5jb252ZWN0aW9uKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ2JhcnljZW50ZXInKSB7XG4gICAgICBoYW5kbGVCYXJ5Y2VudGVyUG9pbnRlck1vdmUocHgsIHB5LCB2cCwgdGhpcy5iYXJ5Y2VudGVyKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ2F0bW9zcGhlcmUnKSB7XG4gICAgICBoYW5kbGVBdG1vc3BoZXJlUG9pbnRlcihweSwgdnAsIHRoaXMuYXRtb3NwaGVyZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkNhbnZhc1BvaW50ZXJVcCgpOiB2b2lkIHtcbiAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgaGFuZGxlQ29udmVjdGlvblBvaW50ZXJVcCh0aGlzLmNvbnZlY3Rpb24pO1xuICAgIGhhbmRsZUJhcnljZW50ZXJQb2ludGVyVXAodGhpcy5iYXJ5Y2VudGVyKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q29udmVjdGlvbkNhbGxiYWNrcygpOiBDb252ZWN0aW9uQ2FsbGJhY2tzIHtcbiAgICByZXR1cm4ge1xuICAgICAgb25VbmxvY2tMb2c6IChpZCkgPT4gdGhpcy51bmxvY2tMb2coaWQpLFxuICAgICAgb25Nb3VudGFpbkZpcnN0RHJhZzogKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuc2VlbkJyaWVmaW5ncy5oYXMoJ21vdW50YWlucycpKSB7XG4gICAgICAgICAgdGhpcy5zZWVuQnJpZWZpbmdzLmFkZCgnbW91bnRhaW5zJyk7XG4gICAgICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgICAgIHRoaXMub3BlbkNvbmNlcHRCcmllZmluZyhDT05DRVBUX0JSSUVGSU5HUy5tb3VudGFpbnMpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25HbGFjaWFsRnJlZXplOiAocmVhc29uKSA9PiB0aGlzLnRyaWdnZXJHbGFjaWFsRnJlZXplKHJlYXNvbiksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy5zaW1UaW1lICs9IGNsYW1wZWREdDtcblxuICAgIGNvbnN0IGlzQWN0aXZlbHlQbGF5aW5nID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5tb2RhbE9wZW4gJiYgIXRoaXMucGF1c2VkO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMubW9kZSA9PT0gJ2NvbnZlY3Rpb24nKSB7XG4gICAgICBzdGVwQ29udmVjdGlvbihcbiAgICAgICAgdGhpcy5jb252ZWN0aW9uLFxuICAgICAgICBjbGFtcGVkRHQsXG4gICAgICAgIHRoaXMuc2ltVGltZSxcbiAgICAgICAgdGhpcy5nZXRDb252ZWN0aW9uQ2FsbGJhY2tzKCksXG4gICAgICAgIGlzQWN0aXZlbHlQbGF5aW5nXG4gICAgICApO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm1vZGUgPT09ICdiYXJ5Y2VudGVyJyAmJiAhdGhpcy5tb2RhbE9wZW4gJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICBzdGVwQmFyeWNlbnRlcih0aGlzLmJhcnljZW50ZXIsIGNsYW1wZWREdCwgKGlkKSA9PiB0aGlzLnVubG9ja0xvZyhpZCkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm1vZGUgPT09ICdhdG1vc3BoZXJlJyAmJiAhdGhpcy5tb2RhbE9wZW4gJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICBzdGVwQXRtb3NwaGVyZSh0aGlzLmF0bW9zcGhlcmUsIGNsYW1wZWREdCwgKGxheWVyLCBhbGxEZWNvZGVkKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNjYW5Mb2NrKCk7XG4gICAgICAgIGlmIChsYXllci5pZCA9PT0gJ3Rob2xpbl9oYXplJykge1xuICAgICAgICAgIHRoaXMudW5sb2NrTG9nKCdsb2dfYmx1ZV9oYXplJyk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGFsbERlY29kZWQpIHtcbiAgICAgICAgICB0aGlzLnVubG9ja0xvZygnbG9nX3J1c3Rfc25vdycpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZURvY2tUZWxlbWV0cnkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIERlZXAgc3BhY2UgYmFja2dyb3VuZCAoIzA3MEIxNClcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzBCMTQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIGlmICh0aGlzLmltYWdlcy5zcGFjZSAmJiB0aGlzLmltYWdlcy5zcGFjZS5jb21wbGV0ZSAmJiB0aGlzLmltYWdlcy5zcGFjZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmltYWdlcy5zcGFjZTtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy52aWV3VyAvIGltZy5uYXR1cmFsV2lkdGgsIHRoaXMudmlld0ggLyBpbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGltZy5uYXR1cmFsV2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaW1nLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODg7XG4gICAgICBjdHguZHJhd0ltYWdlKGltZywgKHRoaXMudmlld1cgLSBkdykgLyAyLCAodGhpcy52aWV3SCAtIGRoKSAvIDIsIGR3LCBkaCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIGNvbnN0IHZwID0gdGhpcy5nZXRTaW1WaWV3cG9ydCgpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBMaXZlIGFuaW1hdGVkIFBsdXRvIGhlcm8gaW4gY2VudGVyICsgZGlzdGFudCBDaGFyb24gb3JiaXRpbmcgc29mdGx5XG4gICAgICByZW5kZXJDb252ZWN0aW9uU2NlbmUoY3R4LCB2cCwgdGhpcy5jb252ZWN0aW9uLCB0aGlzLnNpbVRpbWUsIHRoaXMuaW1hZ2VzLCB0cnVlKTtcbiAgICAgIGlmICh0aGlzLmltYWdlcy5jaGFyb24gJiYgdGhpcy5pbWFnZXMuY2hhcm9uLmNvbXBsZXRlICYmIHRoaXMuaW1hZ2VzLmNoYXJvbi5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICAgIGNvbnN0IG9yYml0UiA9IE1hdGgubWluKHRoaXMudmlld1csIHRoaXMudmlld0gpICogMC40MjtcbiAgICAgICAgY29uc3QgY3ggPSB0aGlzLnZpZXdXICogMC41ICsgTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMC4yNSkgKiBvcmJpdFIgKiAxLjE1O1xuICAgICAgICBjb25zdCBjeSA9IHRoaXMudmlld0ggKiAwLjUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAwLjI1KSAqIG9yYml0UiAqIDAuNDg7XG4gICAgICAgIGNvbnN0IHNpemUgPSBNYXRoLm1heCgzNiwgTWF0aC5taW4odGhpcy52aWV3VywgdGhpcy52aWV3SCkgKiAwLjA4NSk7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5pbWFnZXMuY2hhcm9uLCBjeCAtIHNpemUgLyAyLCBjeSAtIHNpemUgLyAyLCBzaXplLCBzaXplKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5tb2RlID09PSAnY29udmVjdGlvbicpIHtcbiAgICAgIHJlbmRlckNvbnZlY3Rpb25TY2VuZShjdHgsIHZwLCB0aGlzLmNvbnZlY3Rpb24sIHRoaXMuc2ltVGltZSwgdGhpcy5pbWFnZXMsIGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ2JhcnljZW50ZXInKSB7XG4gICAgICByZW5kZXJCYXJ5Y2VudGVyU2NlbmUoY3R4LCB2cCwgdGhpcy5iYXJ5Y2VudGVyLCB0aGlzLmltYWdlcyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1vZGUgPT09ICdhdG1vc3BoZXJlJykge1xuICAgICAgcmVuZGVyQXRtb3NwaGVyZVNjZW5lKGN0eCwgdnAsIHRoaXMuYXRtb3NwaGVyZSwgdGhpcy5zaW1UaW1lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAobm93TXM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gKG5vd01zIC0gdGhpcy5sYXN0UmFmTXMpIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RSYWZNcyA9IG5vd01zO1xuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUubW9kZSA9IHRoaXMubW9kZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHRoaXMuY29tcHV0ZVNjb3JlKCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IHtcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIGhlYXRGbHV4OiBNYXRoLnJvdW5kKHRoaXMuY29udmVjdGlvbi5oZWF0Rmx1eCksXG4gICAgICBpY2VEZXB0aDogTWF0aC5yb3VuZCh0aGlzLmNvbnZlY3Rpb24uaWNlRGVwdGgpLFxuICAgICAgc3RhYmlsaXplZENlbGxzOiB0aGlzLmNvbnZlY3Rpb24uc3RhYmlsaXplZENvdW50LFxuICAgICAgdW5sb2NrZWRMb2dzOiB0aGlzLnVubG9ja2VkTG9ncy5zaXplLFxuICAgICAgZnJlZXplUHJvZ3Jlc3M6IE1hdGgucm91bmQodGhpcy5jb252ZWN0aW9uLmZyZWV6ZVByb2dyZXNzKSxcbiAgICAgIGJhcnljZW50ZXJPdXRzaWRlOiB0aGlzLmJhcnljZW50ZXIub3V0c2lkZVBsdXRvLFxuICAgICAgZGVjb2RlZExheWVyczogdGhpcy5hdG1vc3BoZXJlLmxheWVycy5maWx0ZXIoKGwpID0+IGwuZGVjb2RlZCkubGVuZ3RoLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0dhbWUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogMSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgICAgIGhlYXRGbHV4OiBNYXRoLnJvdW5kKHRoaXMuY29udmVjdGlvbi5oZWF0Rmx1eCksXG4gICAgICAgICAgaWNlRGVwdGg6IE1hdGgucm91bmQodGhpcy5jb252ZWN0aW9uLmljZURlcHRoKSxcbiAgICAgICAgICBzdGFiaWxpemVkQ2VsbHM6IDAsXG4gICAgICAgICAgdW5sb2NrZWRMb2dzOiAwLFxuICAgICAgICAgIGZyZWV6ZVByb2dyZXNzOiAwLFxuICAgICAgICAgIGJhcnljZW50ZXJPdXRzaWRlOiBmYWxzZSxcbiAgICAgICAgICBkZWNvZGVkTGF5ZXJzOiAwLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc2V0TW9kZTogKG1vZGU6IEdhbWVNb2RlKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0TW9kZShtb2RlKTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyRnJlZXplVGVzdDogKCkgPT4ge1xuICAgICAgICB0aGlzLmNvbnZlY3Rpb24uaGVhdEZsdXggPSA1O1xuICAgICAgICB0aGlzLmNvbnZlY3Rpb24uZnJlZXplUHJvZ3Jlc3MgPSA5OTtcbiAgICAgICAgdGhpcy5zdGVwKDAuMik7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBQbHV0b0hlYXJ0QXBwKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FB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QUssTUFBTSxLQUFLLFdBQVcsUUFBUTtBQUFBLFFBQzdDLGlCQUFpQixLQUFLLFdBQVc7QUFBQSxRQUNqQyxjQUFjLEtBQUssYUFBYTtBQUFBLFFBQ2hDLGdCQUFnQixLQUFLLE1BQU0sS0FBSyxXQUFXLGNBQWM7QUFBQSxRQUN6RCxtQkFBbUIsS0FBSyxXQUFXO0FBQUEsUUFDbkMsZUFBZSxLQUFLLFdBQVcsT0FBTyxPQUFPLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRTtBQUFBLE1BQ2pFO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLGFBQU8sT0FBTztBQUFBLFFBQ1osT0FBTztBQUFBLFVBQ0wsUUFBUSxLQUFLO0FBQUEsVUFDYixNQUFNLEtBQUs7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxZQUNOLE1BQU0sS0FBSztBQUFBLFlBQ1gsVUFBVSxLQUFLLE1BQU0sS0FBSyxXQUFXLFFBQVE7QUFBQSxZQUM3QyxVQUFVLEtBQUssTUFBTSxLQUFLLFdBQVcsUUFBUTtBQUFBLFlBQzdDLGlCQUFpQjtBQUFBLFlBQ2pCLGNBQWM7QUFBQSxZQUNkLGdCQUFnQjtBQUFBLFlBQ2hCLG1CQUFtQjtBQUFBLFlBQ25CLGVBQWU7QUFBQSxVQUNqQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxXQUFXLElBQUksR0FBRyxDQUFDO0FBQ3ZELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssS0FBSyxFQUFFO0FBQUEsVUFDZDtBQUNBLGVBQUssT0FBTztBQUFBLFFBQ2Q7QUFBQSxRQUNBLE9BQU8sTUFBTTtBQUNYLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxRQUFRLE1BQU07QUFDWixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsU0FBUyxDQUFDLFNBQW1CO0FBQzNCLGVBQUssUUFBUSxJQUFJO0FBQ2pCLGVBQUssT0FBTztBQUFBLFFBQ2Q7QUFBQSxRQUNBLG1CQUFtQixNQUFNO0FBQ3ZCLGVBQUssV0FBVyxXQUFXO0FBQzNCLGVBQUssV0FBVyxpQkFBaUI7QUFDakMsZUFBSyxLQUFLLEdBQUc7QUFDYixlQUFLLE9BQU87QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsU0FBTyxpQkFBaUIsb0JBQW9CLE1BQU07QUFDaEQsUUFBSSxjQUFjO0FBQUEsRUFDcEIsQ0FBQzsiLAogICJuYW1lcyI6IFsidG9wUGFkIl0KfQo=
