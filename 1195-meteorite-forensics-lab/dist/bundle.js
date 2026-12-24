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
        const loaded2 = [];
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
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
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
        return { loaded: loaded2, failed };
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
  var audioManager = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: "meteorite_forensics_mute",
    defaultSfxMinGapMs: 45
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudio() {
    if (loaded) return;
    loaded = true;
    try {
      await audioManager.load({
        bgm: "assets/audio/lab_bgm.mp3",
        click: "assets/audio/click.wav",
        focus: "assets/audio/focus.wav",
        tag: "assets/audio/tag.wav",
        magnet: "assets/audio/magnet.wav",
        splash: "assets/audio/splash.wav",
        scan: "assets/audio/scan.wav",
        stamp: "assets/audio/stamp.wav",
        error: "assets/audio/error.wav"
      });
    } catch {
    }
  }
  function unlockAndStartBgm() {
    audioManager.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audioManager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }
  function playSfx(key, rate = 1) {
    try {
      audioManager.playSfx(key, { rate, jitter: 0.04 });
    } catch {
    }
  }
  function toggleMute() {
    return audioManager.toggleMute();
  }
  function isMuted() {
    return audioManager.isMuted();
  }

  // src/data/glossary.ts
  var GLOSSARY = {
    chondrule: {
      id: "chondrule",
      term: "Chondrule",
      definition: "Tiny, round glassy droplets of melted rock (smaller than a pea) that formed in fiery dust clouds 4.56 billion years ago \u2014 before Earth even existed! Rocks packed with them are called Chondrites.",
      realWorld: "NASA and museum cosmochemists slice meteorites paper-thin (30 micrometers) to spot chondrules under polarized light, using them as time capsules from the birth of our Solar System."
    },
    cai: {
      id: "cai",
      term: "CAI (Calcium-Aluminum Inclusion)",
      definition: "Irregular white mineral specks inside ancient meteorites. CAIs were the very first solid crystals to condense from hot gas around the newborn Sun, making them the oldest known solids in the Solar System.",
      realWorld: "By measuring radioactive decay inside CAIs, scientists pinned down the exact age of our Solar System: 4.567 billion years old."
    },
    polarized_light: {
      id: "polarized_light",
      term: "Polarized Light (XPL)",
      definition: "A special microscope filter setting (Cross-Polarized Light) that makes colorless rock crystals glow in vivid rainbow hues depending on their crystal structure and thickness.",
      realWorld: "Geologists use petrographic microscopes with PPL (plain light) and XPL (cross-polarized light) toggles every day to tell olivine, pyroxene, and feldspar apart without destroying the rock."
    },
    widmanstatten: {
      id: "widmanstatten",
      term: "Widmanst\xE4tten Pattern",
      definition: "A dazzling criss-cross geometric pattern of iron-nickel crystals (kamacite and taenite) that only grows when molten metal cools insanely slowly \u2014 just a few degrees every million years inside a shattered asteroid core!",
      realWorld: "No human furnace can wait millions of years to grow Widmanst\xE4tten crystals, so seeing this pattern is 100% proof that an iron rock came from outer space."
    },
    snc_martian: {
      id: "snc_martian",
      term: "Martian SNC Meteorite",
      definition: 'A rare volcanic basalt meteorite blasted off Mars by a giant asteroid impact. "SNC" stands for Shergotty, Nakhla, and Chassigny \u2014 the three classic towns where the first Martian meteorites fell.',
      realWorld: "Scientists proved SNC rocks came from Mars when they cracked open tiny glassy shock bubbles inside them and found trapped gas matching NASA\u2019s Viking lander measurements of Mars\u2019s atmosphere."
    },
    anorthosite: {
      id: "anorthosite",
      term: "Lunar Anorthosite Breccia",
      definition: "A pale, chalky rock made of striped plagioclase feldspar crystals that floated to the top of the Moon\u2019s ancient magma ocean, then got smashed and welded into angular chunks (breccia) by meteorite impacts.",
      realWorld: "The bright white highlands you see when you look up at the full Moon are made of anorthosite \u2014 the exact same rock brought back by Apollo astronauts!"
    },
    magnetism: {
      id: "magnetism",
      term: "Magnetic Susceptibility",
      definition: "How strongly a rock pulls on a magnet. Solid iron-nickel cores snap strongly to a magnet, stony chondrites have a moderate tug from tiny metal flecks, and Moon/Mars volcanic rocks barely pull at all.",
      realWorld: "Meteorite hunters in Antarctica carry pocket neodymium magnets and handheld susceptibility meters as their quickest first field test on the ice."
    },
    density: {
      id: "density",
      term: "Density (Mass \xF7 Volume)",
      definition: "How tightly packed the matter inside a rock is, measured in grams per cubic centimeter (g/cm\xB3). We measure mass on a scale and volume by seeing how much water the rock pushes aside (displacement).",
      realWorld: "Iron meteorites (~7.8 g/cm\xB3) feel surprisingly heavy in your hand \u2014 nearly three times denser than ordinary Earth crust or Lunar highland rock (~2.75 g/cm\xB3)!"
    },
    noble_gas: {
      id: "noble_gas",
      term: "Noble-Gas Mass Spectrum",
      definition: 'A chemical "fingerprint" of trapped gases like Argon (Ar), Nitrogen (N), and Xenon (Xe) sealed inside tiny bubbles of a meteorite. Heating the sample with a laser releases the gas so a spectrometer can weigh each isotope.',
      realWorld: "Because Mars, the Moon, and the ancient Solar Nebula each have totally different gas ratios, noble-gas mass spectrometry is the ultimate forensic DNA test for a meteorite\u2019s home world."
    }
  };
  var GLOSSARY_LIST = Object.values(GLOSSARY);

  // src/data/specimens.ts
  var METEORITE_TYPES = [
    { id: "carbonaceous_chondrite", label: "Carbonaceous Chondrite", hint: "Primitive stone with glassy chondrules" },
    { id: "iron_core", label: "Iron-Nickel Core (Octahedrite)", hint: "Solid metal with Widmanst\xE4tten bands" },
    { id: "martian_snc", label: "Martian Basalt (SNC)", hint: "Volcanic pyroxene + shocked glass bubbles" },
    { id: "lunar_anorthosite", label: "Lunar Anorthosite Breccia", hint: "Shattered pale feldspar highland rock" }
  ];
  var PARENT_WORLDS = [
    { id: "asteroid_belt", label: "Asteroid Belt" },
    { id: "mars", label: "Mars" },
    { id: "moon", label: "The Moon" }
  ];
  var REFERENCE_SPECTRA = {
    solar_nebula: {
      id: "solar_nebula",
      label: "Solar Nebula / Primitive Asteroid",
      shortLabel: "Solar Nebula",
      description: "Rich in primordial \xB3\u2076Ar and planetary Xenon trapped 4.56 billion years ago.",
      peaks: [
        { label: "\xB2\u2070Ne", x: 0.14, height: 0.42, color: "#3ec4b8" },
        { label: "\xB3\u2076Ar", x: 0.34, height: 0.88, color: "#f0b34b" },
        { label: "\u2074\u2070Ar", x: 0.56, height: 0.28, color: "#8ab4f8" },
        { label: "\xB9\xB2\u2079Xe", x: 0.74, height: 0.65, color: "#c89b54" },
        { label: "\xB9\xB3\xB2Xe", x: 0.88, height: 0.78, color: "#e58e73" }
      ]
    },
    cosmic_core: {
      id: "cosmic_core",
      label: "Airless Core (Cosmic-Ray Spallation)",
      shortLabel: "Airless Core",
      description: "Almost no trapped atmosphere; sharp \xB3\u2078Ar & \xB2\xB9Ne spikes created by cosmic rays in space.",
      peaks: [
        { label: "\xB2\xB9Ne", x: 0.18, height: 0.72, color: "#3ec4b8" },
        { label: "\xB3\u2076Ar", x: 0.34, height: 0.32, color: "#f0b34b" },
        { label: "\xB3\u2078Ar", x: 0.46, height: 0.84, color: "#7dd3fc" },
        { label: "\u2074\u2070Ar", x: 0.56, height: 0.12, color: "#8ab4f8" },
        { label: "\xB9\xB3\xB2Xe", x: 0.88, height: 0.14, color: "#e58e73" }
      ]
    },
    mars_atmosphere: {
      id: "mars_atmosphere",
      label: "Martian Atmosphere (Viking/Curiosity)",
      shortLabel: "Mars Atmos.",
      description: "Unmistakable towering \u2074\u2070Ar and \xB9\xB2\u2079Xe spikes matching NASA measurements of Mars\u2019s air!",
      peaks: [
        { label: "\xB2\u2070Ne", x: 0.14, height: 0.15, color: "#3ec4b8" },
        { label: "\xB3\u2076Ar", x: 0.34, height: 0.18, color: "#f0b34b" },
        { label: "\u2074\u2070Ar", x: 0.56, height: 0.94, color: "#f97316" },
        { label: "\xB9\xB2\u2079Xe", x: 0.74, height: 0.86, color: "#f43f5e" },
        { label: "\xB9\xB3\xB2Xe", x: 0.88, height: 0.32, color: "#e58e73" }
      ]
    },
    lunar_regolith: {
      id: "lunar_regolith",
      label: "Lunar Regolith (Solar Wind)",
      shortLabel: "Lunar Wind",
      description: "Packed with light solar-wind \u2074He & \xB2\u2070Ne blasted directly into the airless Moon\u2019s surface.",
      peaks: [
        { label: "\u2074He", x: 0.08, height: 0.92, color: "#a7f3d0" },
        { label: "\xB2\u2070Ne", x: 0.22, height: 0.85, color: "#3ec4b8" },
        { label: "\xB3\u2076Ar", x: 0.34, height: 0.48, color: "#f0b34b" },
        { label: "\u2074\u2070Ar", x: 0.56, height: 0.24, color: "#8ab4f8" },
        { label: "\xB9\xB3\xB2Xe", x: 0.88, height: 0.12, color: "#e58e73" }
      ]
    }
  };
  var SPECIMENS = [
    {
      id: "alh01",
      code: "ALH-01",
      findLocation: "Allan Hills Blue Ice Field, Antarctica",
      fieldDescription: "Dark charcoal stone with a smooth matte black fusion crust and tiny pale speckles peeking from a chipped edge.",
      spritePath: "assets/sprites/spec_chondrite.png",
      thinSectionPath: "assets/textures/thin_chondrite.png",
      correctType: "carbonaceous_chondrite",
      correctWorld: "asteroid_belt",
      museumTitle: "ALH-01 \u2022 Carbonaceous Chondrite",
      ageLabel: "Age: 4.567 Billion Years (Older than Earth)",
      originStory: "ALH-01 is an untouched relic from the Asteroid Belt \u2014 a cosmic time capsule assembled from hot glassy droplets (chondrules) and carbon-rich dust before any planet finished forming.",
      realWorldTakeaway: "Real carbonaceous chondrites like Murchison even contain organic amino acids and ancient water-bearing clays, showing how asteroids helped deliver the ingredients of life to young Earth.",
      microscopeTargets: [
        {
          id: "t1",
          label: "Barred-Olivine Chondrule",
          nx: 0.61,
          ny: 0.17,
          radius: 0.09,
          note: "Round glassy droplet crystallized in zero gravity 4.56 billion years ago!",
          glossaryId: "chondrule"
        },
        {
          id: "t2",
          label: "Calcium-Aluminum Inclusion (CAI)",
          nx: 0.27,
          ny: 0.36,
          radius: 0.08,
          note: "Bright ivory mineral speck \u2014 the oldest solid matter in our Solar System.",
          glossaryId: "cai"
        },
        {
          id: "t3",
          label: "Amber Concentric Chondrule",
          nx: 0.34,
          ny: 0.72,
          radius: 0.09,
          note: "Classic spherical chondrule rimmed by dark carbon-rich nebula dust.",
          glossaryId: "chondrule"
        }
      ],
      microscopeSummary: "Dark carbon matrix packed with glassy chondrules & white CAIs.",
      magnetismMT: 24,
      magnetismCategory: "Moderate",
      magnetismSummary: "24 mT (Moderate) \u2014 tiny scattered flecks of nickel-iron metal.",
      massGrams: 85.5,
      volumeCm3: 30,
      densityGcm3: 2.85,
      densitySummary: "2.85 g/cm\xB3 \u2014 lightweight, slightly porous primitive space stone.",
      correctSpectrumRef: "solar_nebula",
      spectrumPeaks: REFERENCE_SPECTRA.solar_nebula.peaks,
      spectrumSummary: "Matches Solar Nebula (high primordial \xB3\u2076Ar & planetary Xe)."
    },
    {
      id: "gib04",
      code: "GIB-04",
      findLocation: "Grosvenor Mountains Ice Sheet, Antarctica",
      fieldDescription: "Unusually heavy silver-bronze metallic mass sculpted with thumbprint-like hollows (regmaglypts) from blazing through Earth\u2019s sky.",
      spritePath: "assets/sprites/spec_iron.png",
      thinSectionPath: "assets/textures/thin_iron.png",
      correctType: "iron_core",
      correctWorld: "asteroid_belt",
      museumTitle: "GIB-04 \u2022 Octahedrite Iron-Nickel Core",
      ageLabel: "Age: ~4.55 Billion Years (Shattered Protoplanet Core)",
      originStory: "GIB-04 was once the molten metallic heart of a small planet in the Asteroid Belt. After cooling for millions of years, a colossal collision shattered the world and flung its iron core into space.",
      realWorldTakeaway: "Studying iron meteorites is the closest humans can get to holding a planet\u2019s core \u2014 like the inaccessible iron heart deep beneath Earth\u2019s own mantle!",
      microscopeTargets: [
        {
          id: "i1",
          label: "Kamacite Iron-Nickel Band",
          nx: 0.31,
          ny: 0.28,
          radius: 0.09,
          note: "Broad low-nickel iron crystal band intersecting at sharp geometric angles.",
          glossaryId: "widmanstatten"
        },
        {
          id: "i2",
          label: "Widmanst\xE4tten Lattice Junction",
          nx: 0.66,
          ny: 0.46,
          radius: 0.09,
          note: "Interlocking octahedral crystal grid that required millions of years to cool!",
          glossaryId: "widmanstatten"
        },
        {
          id: "i3",
          label: "Taenite High-Nickel Rim",
          nx: 0.44,
          ny: 0.74,
          radius: 0.09,
          note: "Bright silvery high-nickel ribbon bordering the kamacite plates.",
          glossaryId: "widmanstatten"
        }
      ],
      microscopeSummary: "Criss-crossing geometric Widmanst\xE4tten iron-nickel crystal bands.",
      magnetismMT: 92,
      magnetismCategory: "Very High",
      magnetismSummary: "92 mT (Very High) \u2014 snaps strongly to a magnet! Nearly pure iron-nickel.",
      massGrams: 234,
      volumeCm3: 30,
      densityGcm3: 7.8,
      densitySummary: "7.80 g/cm\xB3 \u2014 ultra-dense solid iron-nickel metal alloy.",
      correctSpectrumRef: "cosmic_core",
      spectrumPeaks: REFERENCE_SPECTRA.cosmic_core.peaks,
      spectrumSummary: "Matches Airless Core (cosmic-ray \xB3\u2078Ar & \xB2\xB9Ne spallation spikes)."
    },
    {
      id: "eet79",
      code: "EET-79",
      findLocation: "Elephant Moraine, Antarctica",
      fieldDescription: "Olive-gray volcanic crystalline stone wrapped in a glossy black fusion crust and laced with dark glassy shock veins.",
      spritePath: "assets/sprites/spec_martian.png",
      thinSectionPath: "assets/textures/thin_martian.png",
      correctType: "martian_snc",
      correctWorld: "mars",
      museumTitle: "EET-79 \u2022 Shergottite Martian Basalt (SNC)",
      ageLabel: "Age: ~180 Million Years (Young Martian Volcano)",
      originStory: "EET-79 erupted from a massive volcano on Mars. Millions of years later, a giant asteroid slammed into the Red Planet, melting shock-glass veins that sealed tiny bubbles of Martian air inside before launching the rock to Earth!",
      realWorldTakeaway: "Out of over 70,000 meteorites found on Earth, fewer than 400 come from Mars \u2014 making Antarctic Martian rocks priceless free sample-return missions.",
      microscopeTargets: [
        {
          id: "m1",
          label: "Volcanic Pyroxene Crystal Lath",
          nx: 0.44,
          ny: 0.25,
          radius: 0.09,
          note: "Elongated lava-cooled crystal glowing bright teal and gold under polarized light.",
          glossaryId: "snc_martian"
        },
        {
          id: "m2",
          label: "Shock-Melt Maskelynite Vein",
          nx: 0.29,
          ny: 0.56,
          radius: 0.09,
          note: "Dark glass formed in a split second by the extreme shock of blasting off Mars.",
          glossaryId: "snc_martian"
        },
        {
          id: "m3",
          label: "Trapped-Gas Micro-Vesicle",
          nx: 0.67,
          ny: 0.69,
          radius: 0.09,
          note: "Tiny sealed gas pocket inside shock glass \u2014 ready for the Noble-Gas Spectrometer!",
          glossaryId: "noble_gas"
        }
      ],
      microscopeSummary: "Volcanic pyroxene basalt cut by dark shock-glass veins & gas bubbles.",
      magnetismMT: 6,
      magnetismCategory: "Low",
      magnetismSummary: "6 mT (Low) \u2014 only trace volcanic iron oxide (no free metal).",
      massGrams: 99,
      volumeCm3: 30,
      densityGcm3: 3.3,
      densitySummary: "3.30 g/cm\xB3 \u2014 classic dense volcanic basalt rock.",
      correctSpectrumRef: "mars_atmosphere",
      spectrumPeaks: REFERENCE_SPECTRA.mars_atmosphere.peaks,
      spectrumSummary: "Exact match to Martian Atmosphere (towering \u2074\u2070Ar & \xB9\xB2\u2079Xe peaks!)."
    },
    {
      id: "ymt82",
      code: "YMT-82",
      findLocation: "Yamato Mountains Ice Field, Antarctica",
      fieldDescription: "Pale ash-gray and chalky-white speckled rock made of angular light clasts welded into a darker gray matrix.",
      spritePath: "assets/sprites/spec_lunar.png",
      thinSectionPath: "assets/textures/thin_lunar.png",
      correctType: "lunar_anorthosite",
      correctWorld: "moon",
      museumTitle: "YMT-82 \u2022 Lunar Highland Anorthosite Breccia",
      ageLabel: "Age: ~4.4 Billion Years (Ancient Lunar Crust)",
      originStory: "YMT-82 was chipped from the bright, heavily cratered highlands of the Moon. Billions of years of impacts shattered its pale feldspar crust and welded it into a breccia soaked in solar wind.",
      realWorldTakeaway: "Comparing Antarctic lunar meteorites with Apollo Moon rocks proved they came from the far side of the Moon \u2014 places astronauts have never even visited yet!",
      microscopeTargets: [
        {
          id: "l1",
          label: "Striped Plagioclase Clast",
          nx: 0.64,
          ny: 0.25,
          radius: 0.09,
          note: "Pale calcium-rich feldspar crystal with classic zebra-like twinning stripes.",
          glossaryId: "anorthosite"
        },
        {
          id: "l2",
          label: "Shattered Highland Fragment",
          nx: 0.36,
          ny: 0.45,
          radius: 0.09,
          note: "Angular white rock chunk fractured by ancient Moon-cratering impacts.",
          glossaryId: "anorthosite"
        },
        {
          id: "l3",
          label: "Impact-Melt Breccia Matrix",
          nx: 0.52,
          ny: 0.72,
          radius: 0.09,
          note: "Fine-grained dark gray melted dust gluing the highland fragments together.",
          glossaryId: "anorthosite"
        }
      ],
      microscopeSummary: "Angular pale striped plagioclase feldspar clasts in impact breccia.",
      magnetismMT: 1.5,
      magnetismCategory: "None / Trace",
      magnetismSummary: "1.5 mT (None / Trace) \u2014 virtually non-magnetic highland silicate.",
      massGrams: 82.5,
      volumeCm3: 30,
      densityGcm3: 2.75,
      densitySummary: "2.75 g/cm\xB3 \u2014 light feldspar crust matching Apollo Moon rocks.",
      correctSpectrumRef: "lunar_regolith",
      spectrumPeaks: REFERENCE_SPECTRA.lunar_regolith.peaks,
      spectrumSummary: "Matches Lunar Regolith (solar-wind implanted \u2074He & \xB2\u2070Ne)."
    }
  ];
  function getSpecimenById(id) {
    return SPECIMENS.find((s) => s.id === id) ?? SPECIMENS[0];
  }

  // src/data/tutorial.ts
  function getTutorialStep(specimenId, activeTool2, progress, tutorialDone) {
    if (tutorialDone || specimenId !== "alh01" || progress.classified) {
      return null;
    }
    if (!progress.microscopeDone) {
      if (activeTool2 !== "microscope") {
        return {
          stepIndex: 1,
          totalSteps: 5,
          highlightTool: "microscope",
          message: "Select 1. Microscope to inspect the paper-thin slice of ALH-01."
        };
      }
      const found = progress.taggedTargetIds.length;
      return {
        stepIndex: 1,
        totalSteps: 5,
        highlightTool: "microscope",
        message: `Drag to scan the thin section & click the glowing rings to tag 3 micro-inclusions (${found}/3 found). Try toggling Polarized Light (XPL)!`
      };
    }
    if (!progress.magnetismDone) {
      return {
        stepIndex: 2,
        totalSteps: 5,
        highlightTool: "magnetism",
        message: activeTool2 === "magnetism" ? 'Drag the neodymium magnet close to ALH-01 (or click "Run Magnetic Test") to measure its pull!' : "Great eye! Next, open 2. Magnetism to test how much metal is hidden inside ALH-01."
      };
    }
    if (!progress.densityDone) {
      return {
        stepIndex: 3,
        totalSteps: 5,
        highlightTool: "density",
        message: activeTool2 === "density" ? 'Click "1. Weigh Specimen" on the brass scale, then "2. Submerge in Water" to compute its density!' : "Nice reading! Now open 3. Density to weigh ALH-01 and measure its water displacement."
      };
    }
    if (!progress.spectrometerDone) {
      return {
        stepIndex: 4,
        totalSteps: 5,
        highlightTool: "spectrometer",
        message: activeTool2 === "spectrometer" ? 'Click "Fire Extraction Laser", then compare reference worlds below and click "Log Matching World"!' : "Almost done! Open 4. Gas Spec to analyze trapped ancient gas bubbles inside ALH-01."
      };
    }
    return {
      stepIndex: 5,
      totalSteps: 5,
      highlightClassify: true,
      message: 'All 4 lab clues logged in your Journal! Click "Classify & Publish Report" to trace ALH-01 to its parent world.'
    };
  }

  // src/instruments/density.ts
  function createDensityState(alreadyDone, specimen) {
    return {
      phase: alreadyDone ? "submerged" : "idle",
      animProgress: alreadyDone ? 1 : 0,
      waterLevelMl: alreadyDone ? 100 + specimen.volumeCm3 : 100,
      bubbles: []
    };
  }
  function triggerWeigh(state) {
    if (state.phase === "idle") {
      state.phase = "weighed";
      state.animProgress = 0;
      return true;
    }
    return false;
  }
  function triggerSubmerge(state) {
    if (state.phase === "weighed") {
      state.phase = "submerged";
      state.animProgress = 0;
      state.bubbles = Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.5) * 44,
        y: 0,
        r: 2 + Math.random() * 3.5,
        speed: 28 + Math.random() * 35
      }));
      return true;
    }
    return false;
  }
  function updateDensity(state, dt, specimen, progress, onComplete) {
    if (state.phase !== "idle" && state.animProgress < 1) {
      state.animProgress = Math.min(1, state.animProgress + dt * 1.9);
    }
    const targetWater = state.phase === "submerged" ? 100 + specimen.volumeCm3 : 100;
    state.waterLevelMl += (targetWater - state.waterLevelMl) * Math.min(1, dt * 5);
    for (const b of state.bubbles) {
      b.y -= b.speed * dt;
    }
    state.bubbles = state.bubbles.filter((b) => b.y > -120);
    if (state.phase === "submerged" && state.animProgress >= 0.85 && !progress.densityDone) {
      onComplete();
    }
  }
  function handleDensityClick(state, x, w, onWeigh, onSubmerge) {
    if (x < w * 0.5) {
      if (state.phase === "idle") onWeigh();
    } else {
      if (state.phase === "weighed") onSubmerge();
    }
  }
  function renderDensity(ctx, w, h, time, specimen, progress, state, specImg) {
    ctx.fillStyle = "rgba(15, 21, 27, 0.45)";
    ctx.fillRect(0, 0, w, h);
    const scaleX = w * 0.28;
    const scaleBaseY = h * 0.72;
    const cylX = w * 0.72;
    const cylBottomY = h * 0.76;
    const cylH = Math.min(200, h * 0.5);
    const cylW = 86;
    ctx.save();
    ctx.fillStyle = "#222b35";
    ctx.strokeStyle = "#c89b54";
    ctx.lineWidth = 2;
    ctx.fillRect(scaleX - 78, scaleBaseY - 12, 156, 46);
    ctx.strokeRect(scaleX - 78, scaleBaseY - 12, 156, 46);
    ctx.fillStyle = "#0e1918";
    ctx.fillRect(scaleX - 58, scaleBaseY - 2, 116, 26);
    ctx.strokeStyle = "#3ec4b8";
    ctx.lineWidth = 1;
    ctx.strokeRect(scaleX - 58, scaleBaseY - 2, 116, 26);
    const shownMass = state.phase === "idle" ? 0 : state.phase === "weighed" ? specimen.massGrams * Math.min(1, state.animProgress * 1.3) : specimen.massGrams;
    ctx.fillStyle = "#3ec4b8";
    ctx.font = "700 15px SpaceMono, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${shownMass.toFixed(1)} g`, scaleX, scaleBaseY + 16);
    const panDrop = state.phase === "weighed" ? 5 * Math.sin(Math.min(1, state.animProgress) * Math.PI * 0.5) : 0;
    ctx.fillStyle = "#9aa6b2";
    ctx.fillRect(scaleX - 62, scaleBaseY - 24 + panDrop, 124, 8);
    ctx.fillStyle = "#c89b54";
    ctx.fillRect(scaleX - 10, scaleBaseY - 16 + panDrop, 20, 8);
    ctx.fillStyle = "#e5c382";
    ctx.font = "700 12px SpaceMono, monospace";
    ctx.fillText("1. MASS SCALE", scaleX, scaleBaseY + 54);
    ctx.restore();
    ctx.save();
    const waterFrac = Math.min(0.88, state.waterLevelMl / 160);
    const waterH = cylH * waterFrac;
    const waterTopY = cylBottomY - waterH;
    const waterGrad = ctx.createLinearGradient(cylX, waterTopY, cylX, cylBottomY);
    waterGrad.addColorStop(0, "rgba(62, 196, 184, 0.58)");
    waterGrad.addColorStop(1, "rgba(26, 108, 122, 0.72)");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(cylX - cylW * 0.5 + 3, waterTopY, cylW - 6, waterH);
    ctx.strokeStyle = "#9ef5ec";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cylX - cylW * 0.5 + 4, waterTopY + Math.sin(time * 3) * 1.2);
    ctx.lineTo(cylX + cylW * 0.5 - 4, waterTopY - Math.sin(time * 3) * 1.2);
    ctx.stroke();
    ctx.fillStyle = "rgba(215, 252, 248, 0.75)";
    for (const b of state.bubbles) {
      ctx.beginPath();
      ctx.arc(cylX + b.x, cylBottomY - 22 + b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (specImg && specImg.complete && specImg.naturalWidth > 0) {
      const size = Math.min(84, Math.min(w, h) * 0.24);
      let sx = scaleX;
      let sy = scaleBaseY - 90;
      if (state.phase === "idle") {
        sx = scaleX;
        sy = scaleBaseY - 105 + Math.sin(time * 2.5) * 3;
      } else if (state.phase === "weighed") {
        const t = Math.min(1, state.animProgress);
        sx = scaleX;
        sy = scaleBaseY - 105 + t * 45;
      } else if (state.phase === "submerged") {
        const t = Math.min(1, state.animProgress);
        sx = cylX;
        sy = cylBottomY - cylH - 18 + t * (cylH - 16);
      }
      ctx.drawImage(specImg, sx - size * 0.5, sy - size * 0.5, size, size);
    }
    ctx.strokeStyle = "rgba(220, 238, 248, 0.75)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cylX - cylW * 0.5, cylBottomY - cylH);
    ctx.lineTo(cylX - cylW * 0.5, cylBottomY);
    ctx.lineTo(cylX + cylW * 0.5, cylBottomY);
    ctx.lineTo(cylX + cylW * 0.5, cylBottomY - cylH);
    ctx.stroke();
    ctx.fillStyle = "#334150";
    ctx.fillRect(cylX - cylW * 0.65, cylBottomY, cylW * 1.3, 8);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "400 10px SpaceMono, monospace";
    ctx.textAlign = "left";
    for (const ml of [50, 100, 130, 150]) {
      const ty = cylBottomY - cylH * (ml / 160);
      ctx.beginPath();
      ctx.moveTo(cylX + cylW * 0.5 - 12, ty);
      ctx.lineTo(cylX + cylW * 0.5, ty);
      ctx.stroke();
      ctx.fillText(`${ml}mL`, cylX + cylW * 0.5 + 6, ty + 3);
    }
    ctx.fillStyle = "#e5c382";
    ctx.font = "700 12px SpaceMono, monospace";
    ctx.textAlign = "center";
    const displaced = Math.max(0, state.waterLevelMl - 100);
    ctx.fillText(`2. VOLUME (+${displaced.toFixed(1)} cm\xB3)`, cylX, cylBottomY + 26);
    ctx.restore();
    ctx.save();
    const boxW = Math.min(w - 24, 440);
    const boxX = (w - boxW) * 0.5;
    ctx.fillStyle = "rgba(18, 24, 30, 0.88)";
    ctx.strokeStyle = progress.densityDone ? "#4ec47d" : "rgba(200, 155, 84, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(boxX, 12, boxW, 56);
    ctx.strokeRect(boxX, 12, boxW, 56);
    ctx.textAlign = "center";
    ctx.font = "700 13px SpaceMono, monospace";
    if (progress.densityDone || state.phase === "submerged") {
      ctx.fillStyle = "#4ec47d";
      ctx.fillText(
        `DENSITY = ${specimen.massGrams.toFixed(1)} g \xF7 ${specimen.volumeCm3.toFixed(1)} cm\xB3 = ${specimen.densityGcm3.toFixed(2)} g/cm\xB3`,
        w * 0.5,
        33
      );
    } else if (state.phase === "weighed") {
      ctx.fillStyle = "#f0b34b";
      ctx.fillText(`MASS: ${specimen.massGrams.toFixed(1)} g \u2022 NOW SUBMERGE IN WATER`, w * 0.5, 33);
    } else {
      ctx.fillStyle = "#aab6c2";
      ctx.fillText("DENSITY = MASS \xF7 VOLUME \u2022 WEIGH ROCK FIRST", w * 0.5, 33);
    }
    const barX = boxX + 20;
    const barW = boxW - 40;
    const barY = 48;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(barX, barY, barW, 6);
    const refs = [
      { label: "Moon 2.7", v: 2.75 },
      { label: "Mars 3.3", v: 3.3 },
      { label: "Iron 7.8", v: 7.8 }
    ];
    ctx.font = "400 10px SpaceMono, monospace";
    for (const r of refs) {
      const rx = barX + (r.v - 2) / 6.5 * barW;
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(rx - 1, barY - 2, 2, 10);
      ctx.fillText(r.label, rx, barY + 17);
    }
    if (progress.densityDone || state.phase === "submerged") {
      const mx = barX + (specimen.densityGcm3 - 2) / 6.5 * barW;
      ctx.fillStyle = "#4ec47d";
      ctx.beginPath();
      ctx.arc(mx, barY + 3, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // src/instruments/magnetism.ts
  function createMagnetismState() {
    return {
      magnetNormX: 0.78,
      magnetNormY: 0.56,
      dragging: false,
      autoTesting: false,
      autoTimer: 0,
      needleMT: 0,
      peakMT: 0,
      holdTimer: 0,
      clinked: false
    };
  }
  function triggerAutoMagnetTest(state) {
    state.autoTesting = true;
    state.autoTimer = 0;
    state.clinked = false;
  }
  function handleMagnetPointerDown(state, x, y, w, h) {
    const mx = state.magnetNormX * w;
    const my = state.magnetNormY * h;
    if (Math.hypot(x - mx, y - my) <= 64) {
      state.dragging = true;
      state.autoTesting = false;
    }
  }
  function handleMagnetPointerMove(state, x, y, w, h) {
    if (!state.dragging) return;
    state.magnetNormX = Math.max(0.36, Math.min(0.86, x / w));
    state.magnetNormY = Math.max(0.34, Math.min(0.78, y / h));
  }
  function handleMagnetPointerUp(state) {
    state.dragging = false;
  }
  function updateMagnetism(state, dt, specimen, progress, onClink, onComplete) {
    if (state.autoTesting) {
      state.autoTimer += dt;
      if (state.autoTimer < 0.75) {
        const t = state.autoTimer / 0.75;
        state.magnetNormX = 0.78 - 0.39 * (t * t * (3 - 2 * t));
        state.magnetNormY = 0.56;
      } else if (state.autoTimer < 1.5) {
        state.magnetNormX = 0.39;
      } else {
        state.autoTesting = false;
      }
    } else if (!state.dragging) {
      state.magnetNormX += (0.76 - state.magnetNormX) * Math.min(1, dt * 2.5);
      state.magnetNormY += (0.56 - state.magnetNormY) * Math.min(1, dt * 2.5);
    }
    const dist = Math.hypot(state.magnetNormX - 0.28, (state.magnetNormY - 0.56) * 0.8);
    const proximity = Math.max(0, Math.min(1, 1 - (dist - 0.12) / 0.36));
    const targetMT = specimen.magnetismMT * proximity * proximity;
    state.needleMT += (targetMT - state.needleMT) * Math.min(1, dt * 10);
    if (proximity > 0.78) {
      if (!state.clinked) {
        state.clinked = true;
        onClink();
      }
      state.peakMT = Math.max(state.peakMT, specimen.magnetismMT);
      state.holdTimer += dt;
      if (state.holdTimer >= 0.45 && !progress.magnetismDone) {
        onComplete();
      }
    } else {
      state.clinked = false;
    }
  }
  function renderMagnetism(ctx, w, h, time, specimen, progress, state, specImg) {
    ctx.fillStyle = "rgba(15, 21, 27, 0.45)";
    ctx.fillRect(0, 0, w, h);
    const rockX = w * 0.28;
    const rockY = h * 0.56;
    const magX = state.magnetNormX * w;
    const magY = state.magnetNormY * h;
    const dist = Math.hypot(state.magnetNormX - 0.28, (state.magnetNormY - 0.56) * 0.8);
    const proximity = Math.max(0, Math.min(1, 1 - (dist - 0.12) / 0.36));
    const pullJitter = specimen.magnetismMT > 50 && proximity > 0.65 ? Math.sin(time * 42) * 2.2 * proximity : 0;
    ctx.save();
    ctx.fillStyle = "rgba(20, 26, 33, 0.85)";
    ctx.strokeStyle = "rgba(200, 155, 84, 0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(rockX, rockY + 58, 72, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const tugX = specimen.magnetismMT / 100 * proximity * 10 + pullJitter;
    if (specImg && specImg.complete && specImg.naturalWidth > 0) {
      const size = Math.min(155, Math.min(w, h) * 0.38);
      ctx.drawImage(specImg, rockX - size * 0.5 + tugX, rockY - size * 0.5, size, size);
    }
    ctx.restore();
    if (proximity > 0.15) {
      const lineCount = specimen.magnetismMT > 60 ? 5 : specimen.magnetismMT > 15 ? 3 : 1;
      ctx.save();
      for (let i = 0; i < lineCount; i++) {
        const spread = (i - (lineCount - 1) * 0.5) * 24;
        const alpha = proximity * (0.25 + specimen.magnetismMT / 100 * 0.65);
        ctx.strokeStyle = `rgba(62, 196, 184, ${alpha.toFixed(2)})`;
        ctx.lineWidth = specimen.magnetismMT > 60 ? 2.5 : 1.5;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -time * 40;
        ctx.beginPath();
        ctx.moveTo(magX - 36, magY);
        ctx.quadraticCurveTo((rockX + magX) * 0.5, rockY + spread * 1.4, rockX + 34, rockY + spread * 0.4);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(magX, magY);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(-38, -14, 78, 34);
    ctx.fillStyle = "#3b6ea5";
    ctx.fillRect(0, -16, 38, 32);
    ctx.fillStyle = "#c94a44";
    ctx.fillRect(-38, -16, 38, 32);
    ctx.fillStyle = "#c89b54";
    ctx.fillRect(-4, -18, 8, 36);
    ctx.strokeStyle = "#f2ede3";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-38, -16, 76, 32);
    ctx.fillStyle = "#fff";
    ctx.font = "700 13px SpaceMono, monospace";
    ctx.textAlign = "center";
    ctx.fillText("N", -20, 5);
    ctx.fillText("S", 20, 5);
    if (!state.dragging && !progress.magnetismDone) {
      ctx.fillStyle = "#f0b34b";
      ctx.font = "700 11px SpaceMono, monospace";
      ctx.fillText("\u25C4 DRAG TO ROCK", 0, -26);
    }
    ctx.restore();
    const dialX = w * 0.56;
    const dialY = Math.max(76, h * 0.24);
    const dialR = Math.min(72, Math.max(52, h * 0.18));
    ctx.save();
    ctx.beginPath();
    ctx.arc(dialX, dialY, dialR + 8, Math.PI, 0);
    ctx.lineTo(dialX + dialR + 8, dialY + 26);
    ctx.lineTo(dialX - dialR - 8, dialY + 26);
    ctx.closePath();
    ctx.fillStyle = "#1c232b";
    ctx.fill();
    ctx.strokeStyle = "#c89b54";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const drawArc = (startFrac, endFrac, color) => {
      ctx.beginPath();
      ctx.arc(dialX, dialY, dialR - 8, Math.PI + startFrac * Math.PI, Math.PI + endFrac * Math.PI);
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.stroke();
    };
    drawArc(0, 0.15, "#64748b");
    drawArc(0.15, 0.45, "#f0b34b");
    drawArc(0.45, 1, "#d95d54");
    const frac = Math.max(0, Math.min(1, state.needleMT / 100));
    const angle = Math.PI + frac * Math.PI;
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(dialX, dialY);
    ctx.lineTo(dialX + Math.cos(angle) * (dialR - 14), dialY + Math.sin(angle) * (dialR - 14));
    ctx.stroke();
    ctx.fillStyle = "#c89b54";
    ctx.beginPath();
    ctx.arc(dialX, dialY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3ec4b8";
    ctx.font = "700 13px SpaceMono, monospace";
    ctx.textAlign = "center";
    const shownMT = progress.magnetismDone ? specimen.magnetismMT : state.needleMT;
    ctx.fillText(`${shownMT.toFixed(1)} mT`, dialX, dialY + 19);
    if (progress.magnetismDone) {
      ctx.fillStyle = "#4ec47d";
      ctx.font = "700 12px SpaceMono, monospace";
      ctx.fillText(`LOGGED: ${specimen.magnetismCategory.toUpperCase()}`, dialX, dialY + 42);
    }
    ctx.restore();
  }

  // src/instruments/microscope.ts
  function createMicroscopeState() {
    return {
      panX: 0,
      panY: 0,
      zoom: 1,
      polarizedXPL: true,
      dragging: false,
      dragStartX: 0,
      dragStartY: 0,
      dragMoved: false,
      lastPanX: 0,
      lastPanY: 0,
      pointerX: 0,
      pointerY: 0,
      pointerInLens: false,
      ripples: [],
      lastTaggedNote: ""
    };
  }
  function getLensGeometry(w, h) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const radius = Math.max(42, Math.min(w, h) * 0.43);
    return { cx, cy, radius };
  }
  function normalizedToCanvas(nx, ny, w, h, state) {
    const { cx, cy, radius } = getLensGeometry(w, h);
    const imgSize = radius * 2.35 * state.zoom;
    const maxPan = Math.max(0, (imgSize - radius * 2) * 0.5);
    const ox = cx - imgSize * 0.5 - state.panX * maxPan;
    const oy = cy - imgSize * 0.5 - state.panY * maxPan;
    return {
      x: ox + nx * imgSize,
      y: oy + ny * imgSize,
      imgSize
    };
  }
  function updateMicroscope(state, dt) {
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      state.ripples[i].age += dt;
      if (state.ripples[i].age > 0.9) {
        state.ripples.splice(i, 1);
      }
    }
  }
  function handleMicroscopePointerDown(state, x, y, w, h) {
    const { cx, cy, radius } = getLensGeometry(w, h);
    const dist = Math.hypot(x - cx, y - cy);
    if (dist > radius) return;
    state.dragging = true;
    state.dragMoved = false;
    state.dragStartX = x;
    state.dragStartY = y;
    state.lastPanX = state.panX;
    state.lastPanY = state.panY;
    state.pointerX = x;
    state.pointerY = y;
    state.pointerInLens = true;
  }
  function handleMicroscopePointerMove(state, x, y, w, h) {
    const { cx, cy, radius } = getLensGeometry(w, h);
    state.pointerX = x;
    state.pointerY = y;
    state.pointerInLens = Math.hypot(x - cx, y - cy) <= radius;
    if (!state.dragging) return;
    const dx = x - state.dragStartX;
    const dy = y - state.dragStartY;
    if (Math.hypot(dx, dy) > 6) {
      state.dragMoved = true;
    }
    const imgSize = radius * 2.35 * state.zoom;
    const maxPan = Math.max(1, (imgSize - radius * 2) * 0.5);
    state.panX = Math.max(-1, Math.min(1, state.lastPanX - dx / maxPan));
    state.panY = Math.max(-1, Math.min(1, state.lastPanY - dy / maxPan));
  }
  function handleMicroscopePointerUp(state, x, y, w, h, specimen, progress, onTagTarget) {
    const wasDragging = state.dragging;
    const moved = state.dragMoved;
    state.dragging = false;
    if (!wasDragging || moved) return;
    const { cx, cy, radius } = getLensGeometry(w, h);
    if (Math.hypot(x - cx, y - cy) > radius) return;
    for (const target of specimen.microscopeTargets) {
      const pos = normalizedToCanvas(target.nx, target.ny, w, h, state);
      const hitR = Math.max(28, target.radius * pos.imgSize * 0.8);
      if (Math.hypot(x - pos.x, y - pos.y) <= hitR) {
        if (!progress.taggedTargetIds.includes(target.id)) {
          state.ripples.push({ nx: target.nx, ny: target.ny, age: 0 });
          state.lastTaggedNote = `${target.label}: ${target.note}`;
          onTagTarget(target.id);
        } else {
          state.lastTaggedNote = `${target.label}: ${target.note}`;
        }
        return;
      }
    }
  }
  function renderMicroscope(ctx, w, h, time, specimen, progress, state, thinImg) {
    const { cx, cy, radius } = getLensGeometry(w, h);
    const bgGrad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, Math.max(w, h) * 0.72);
    bgGrad.addColorStop(0, "rgba(30, 38, 46, 0.35)");
    bgGrad.addColorStop(1, "rgba(10, 14, 18, 0.85)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 12, 0, Math.PI * 2);
    const bezelGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    bezelGrad.addColorStop(0, "#e5c382");
    bezelGrad.addColorStop(0.45, "#8a662f");
    bezelGrad.addColorStop(0.75, "#4c381b");
    bezelGrad.addColorStop(1, "#c89b54");
    ctx.fillStyle = bezelGrad;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
    ctx.fillStyle = "#11161c";
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    const imgSize = radius * 2.35 * state.zoom;
    const maxPan = Math.max(0, (imgSize - radius * 2) * 0.5);
    const ox = cx - imgSize * 0.5 - state.panX * maxPan;
    const oy = cy - imgSize * 0.5 - state.panY * maxPan;
    if (thinImg && thinImg.complete && thinImg.naturalWidth > 0) {
      ctx.save();
      if (!state.polarizedXPL) {
        ctx.filter = "saturate(0.32) sepia(0.28) brightness(1.04) contrast(0.92)";
      } else {
        ctx.filter = "saturate(1.18) contrast(1.08)";
      }
      ctx.drawImage(thinImg, ox, oy, imgSize, imgSize);
      ctx.restore();
    } else {
      ctx.fillStyle = "#1e262e";
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }
    for (const target of specimen.microscopeTargets) {
      const tx = ox + target.nx * imgSize;
      const ty = oy + target.ny * imgSize;
      const tagged = progress.taggedTargetIds.includes(target.id);
      const pulse = 0.5 + 0.5 * Math.sin(time * 4.2 + target.nx * 10);
      ctx.save();
      if (tagged) {
        ctx.strokeStyle = "#4ec47d";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(tx, ty, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(20, 42, 30, 0.88)";
        ctx.font = "700 11px SpaceMono, monospace";
        const tw = ctx.measureText(target.label).width;
        const lx = Math.max(cx - radius + 14, Math.min(cx + radius - tw - 22, tx - tw * 0.5 - 6));
        const ly = ty + 26;
        ctx.fillRect(lx, ly - 12, tw + 12, 18);
        ctx.strokeStyle = "#4ec47d";
        ctx.lineWidth = 1;
        ctx.strokeRect(lx, ly - 12, tw + 12, 18);
        ctx.fillStyle = "#c8ffe0";
        ctx.fillText(target.label, lx + 6, ly + 1);
      } else {
        const r = 22 + pulse * 5;
        ctx.strokeStyle = "rgba(8, 12, 16, 0.85)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(tx, ty, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(110, 245, 238, ${0.75 + pulse * 0.25})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        ctx.arc(tx, ty, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#0c1319";
        ctx.beginPath();
        ctx.arc(tx, ty, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#7ef9ff";
        ctx.beginPath();
        ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    for (const rip of state.ripples) {
      const rx = ox + rip.nx * imgSize;
      const ry = oy + rip.ny * imgSize;
      ctx.save();
      ctx.strokeStyle = `rgba(78, 196, 125, ${Math.max(0, 1 - rip.age / 0.9)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rx, ry, 18 + rip.age * 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    const lensVig = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius);
    lensVig.addColorStop(0, "rgba(0,0,0,0)");
    lensVig.addColorStop(1, "rgba(0,0,0,0.58)");
    ctx.fillStyle = lensVig;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.stroke();
    if (state.pointerInLens && !state.dragging) {
      ctx.strokeStyle = "rgba(62, 196, 184, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(state.pointerX, state.pointerY, 16, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.font = "700 12px SpaceMono, monospace";
    const modeLabel = state.polarizedXPL ? "XPL (CROSS-POLARIZED)" : "PPL (PLAIN LIGHT)";
    ctx.fillStyle = "rgba(18, 24, 30, 0.84)";
    ctx.fillRect(12, 12, 196, 26);
    ctx.strokeStyle = "rgba(200, 155, 84, 0.5)";
    ctx.strokeRect(12, 12, 196, 26);
    ctx.fillStyle = state.polarizedXPL ? "#3ec4b8" : "#e5c382";
    ctx.fillText(modeLabel, 20, 29);
    const found = progress.taggedTargetIds.length;
    const total = specimen.microscopeTargets.length;
    const countText = `INCLUSIONS: ${found}/${total}`;
    const cw = ctx.measureText(countText).width + 20;
    ctx.fillStyle = "rgba(18, 24, 30, 0.84)";
    ctx.fillRect(w - cw - 12, 12, cw, 26);
    ctx.strokeStyle = found >= total ? "#4ec47d" : "rgba(200, 155, 84, 0.5)";
    ctx.strokeRect(w - cw - 12, 12, cw, 26);
    ctx.fillStyle = found >= total ? "#4ec47d" : "#f0b34b";
    ctx.fillText(countText, w - cw - 2, 29);
    ctx.fillStyle = "rgba(18, 24, 30, 0.8)";
    ctx.fillRect(w - 110, h - 34, 98, 22);
    ctx.fillStyle = "#f2ede3";
    ctx.fillRect(w - 102, h - 19, 44, 2);
    ctx.font = "400 11px SpaceMono, monospace";
    ctx.fillText(state.zoom > 1.2 ? "250 \u03BCm" : "500 \u03BCm", w - 53, h - 16);
    if (state.lastTaggedNote) {
      ctx.font = "400 12px Spectral, Georgia, serif";
      const maxW = Math.max(180, w - 135);
      let note = state.lastTaggedNote;
      if (ctx.measureText(note).width > maxW - 16) {
        while (note.length > 10 && ctx.measureText(note + "\u2026").width > maxW - 16) {
          note = note.slice(0, -1);
        }
        note += "\u2026";
      }
      const nw = Math.min(maxW, ctx.measureText(note).width + 18);
      ctx.fillStyle = "rgba(18, 24, 30, 0.88)";
      ctx.fillRect(12, h - 38, nw, 26);
      ctx.strokeStyle = "rgba(78, 196, 125, 0.6)";
      ctx.strokeRect(12, h - 38, nw, 26);
      ctx.fillStyle = "#d7f7e4";
      ctx.fillText(note, 20, h - 21);
    }
    ctx.restore();
  }

  // src/instruments/spectrometer.ts
  function createSpectrometerState(alreadyDone, specimen) {
    return {
      extracted: alreadyDone,
      laserAnim: alreadyDone ? 1 : 0,
      selectedRef: alreadyDone ? specimen.correctSpectrumRef : null,
      mismatchMsg: ""
    };
  }
  function triggerLaserExtraction(state) {
    state.extracted = true;
    state.laserAnim = 0.01;
    state.mismatchMsg = "";
  }
  function updateSpectrometer(state, dt) {
    if (state.extracted && state.laserAnim < 1) {
      state.laserAnim = Math.min(1, state.laserAnim + dt * 1.4);
    }
  }
  function computeCorrelation(specimen, refId) {
    if (!refId) return 0;
    if (refId === specimen.correctSpectrumRef) return 99;
    const ref = REFERENCE_SPECTRA[refId];
    let sumDiff = 0;
    for (const sp of specimen.spectrumPeaks) {
      const match = ref.peaks.find((p) => p.label === sp.label);
      const rh = match ? match.height : 0.08;
      sumDiff += Math.abs(sp.height - rh);
    }
    return Math.max(18, Math.min(64, Math.round(78 - sumDiff * 24)));
  }
  function renderSpectrometer(ctx, w, h, time, specimen, progress, state, specImg) {
    ctx.fillStyle = "rgba(13, 18, 24, 0.6)";
    ctx.fillRect(0, 0, w, h);
    const chamberH = Math.min(82, h * 0.24);
    const pad = 16;
    ctx.save();
    ctx.fillStyle = "rgba(19, 27, 35, 0.92)";
    ctx.strokeStyle = "rgba(200, 155, 84, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(pad, 12, w - pad * 2, chamberH);
    ctx.strokeRect(pad, 12, w - pad * 2, chamberH);
    const rockX = pad + 56;
    const rockY = 12 + chamberH * 0.5;
    if (specImg && specImg.complete && specImg.naturalWidth > 0) {
      const s = Math.min(54, chamberH - 14);
      ctx.drawImage(specImg, rockX - s * 0.5, rockY - s * 0.5, s, s);
    }
    if (state.extracted && state.laserAnim < 0.92) {
      const pulse = 0.6 + 0.4 * Math.sin(time * 40);
      ctx.strokeStyle = `rgba(249, 115, 22, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pad + 12, 16);
      ctx.lineTo(rockX, rockY);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 220, 130, 0.9)";
      ctx.beginPath();
      ctx.arc(rockX, rockY, 8 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = "left";
    ctx.font = "700 12px SpaceMono, monospace";
    ctx.fillStyle = state.extracted ? "#3ec4b8" : "#f0b34b";
    const statusText = !state.extracted ? "VACUUM CHAMBER READY \u2022 FIRE LASER TO RELEASE TRAPPED GASES" : state.laserAnim < 0.95 ? "LASER HEATING SAMPLE \u2022 EXTRACTING NOBLE-GAS ISOTOPES..." : progress.spectrometerDone ? `MATCH CONFIRMED: ${REFERENCE_SPECTRA[specimen.correctSpectrumRef].label.toUpperCase()}` : "GAS SPECTRUM CAPTURED \u2022 SELECT A REFERENCE OVERLAY BELOW TO MATCH";
    ctx.fillText(statusText, pad + 102, 12 + chamberH * 0.42);
    if (state.selectedRef) {
      const corr = computeCorrelation(specimen, state.selectedRef);
      ctx.font = "700 12px SpaceMono, monospace";
      ctx.fillStyle = corr >= 90 ? "#4ec47d" : "#f0b34b";
      ctx.fillText(
        `OVERLAY: ${REFERENCE_SPECTRA[state.selectedRef].shortLabel.toUpperCase()}  |  MATCH CORRELATION: ${corr}%`,
        pad + 102,
        12 + chamberH * 0.74
      );
    } else if (state.mismatchMsg) {
      ctx.fillStyle = "#f87171";
      ctx.fillText(state.mismatchMsg, pad + 102, 12 + chamberH * 0.74);
    }
    ctx.restore();
    const chartX = pad;
    const chartY = 24 + chamberH;
    const chartW = w - pad * 2;
    const chartH = Math.max(120, h - chartY - 16);
    ctx.save();
    ctx.fillStyle = "#0c1319";
    ctx.strokeStyle = "rgba(62, 196, 184, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(chartX, chartY, chartW, chartH);
    ctx.strokeRect(chartX, chartY, chartW, chartH);
    ctx.strokeStyle = "rgba(62, 196, 184, 0.12)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const gy = chartY + (chartH - 30) * (i / 4);
      ctx.beginPath();
      ctx.moveTo(chartX, gy);
      ctx.lineTo(chartX + chartW, gy);
      ctx.stroke();
    }
    const baseLineY = chartY + chartH - 28;
    const maxBarH = chartH - 54;
    if (state.extracted) {
      const grow = Math.min(1, state.laserAnim * 1.15);
      for (const peak of specimen.spectrumPeaks) {
        const px = chartX + 26 + peak.x * (chartW - 52);
        const bh = peak.height * maxBarH * grow;
        const barW = Math.max(18, Math.min(34, chartW * 0.055));
        const grad = ctx.createLinearGradient(px, baseLineY - bh, px, baseLineY);
        grad.addColorStop(0, peak.color);
        grad.addColorStop(1, "rgba(20, 35, 45, 0.3)");
        ctx.fillStyle = grad;
        ctx.fillRect(px - barW * 0.5, baseLineY - bh, barW, bh);
        ctx.strokeStyle = peak.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px - barW * 0.5, baseLineY - bh, barW, bh);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "700 11px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(peak.label, px, baseLineY + 16);
      }
    } else {
      ctx.fillStyle = "rgba(170, 182, 194, 0.55)";
      ctx.font = "700 13px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("AWAITING GAS EXTRACTION...", chartX + chartW * 0.5, chartY + chartH * 0.5);
    }
    if (state.extracted && state.selectedRef) {
      const ref = REFERENCE_SPECTRA[state.selectedRef];
      const isMatch = state.selectedRef === specimen.correctSpectrumRef;
      ctx.strokeStyle = isMatch ? "#4ec47d" : "#f87171";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      for (const rp of ref.peaks) {
        const px = chartX + 26 + rp.x * (chartW - 52);
        const ry = baseLineY - rp.height * maxBarH;
        const halfW = Math.max(14, Math.min(24, chartW * 0.04));
        ctx.beginPath();
        ctx.moveTo(px - halfW, ry);
        ctx.lineTo(px + halfW, ry);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isMatch ? "#4ec47d" : "#f87171";
        ctx.beginPath();
        ctx.arc(px, ry, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.setLineDash([5, 4]);
      }
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // src/main.ts
  var SAVE_KEY = "meteorite_forensics_save_v1";
  function createEmptyProgress() {
    return {
      taggedTargetIds: [],
      microscopeDone: false,
      magnetismDone: false,
      densityDone: false,
      spectrometerDone: false,
      classified: false
    };
  }
  function createDefaultSave() {
    const progress = {};
    for (const s of SPECIMENS) {
      progress[s.id] = createEmptyProgress();
    }
    return {
      schemaVersion: 1,
      activeSpecimenId: SPECIMENS[0].id,
      tutorialDone: false,
      seenConcepts: [],
      progress,
      score: 0
    };
  }
  function hydrateSave(raw) {
    const base = createDefaultSave();
    if (!raw || typeof raw !== "object") return base;
    const r = raw;
    const validSpec = SPECIMENS.some((s) => s.id === r.activeSpecimenId) ? r.activeSpecimenId : base.activeSpecimenId;
    const mergedProgress = {};
    for (const s of SPECIMENS) {
      const p = r.progress?.[s.id];
      mergedProgress[s.id] = {
        taggedTargetIds: Array.isArray(p?.taggedTargetIds) ? p.taggedTargetIds : [],
        microscopeDone: Boolean(p?.microscopeDone),
        magnetismDone: Boolean(p?.magnetismDone),
        densityDone: Boolean(p?.densityDone),
        spectrometerDone: Boolean(p?.spectrometerDone),
        classified: Boolean(p?.classified)
      };
    }
    return {
      schemaVersion: 1,
      activeSpecimenId: validSpec,
      tutorialDone: Boolean(r.tutorialDone),
      seenConcepts: Array.isArray(r.seenConcepts) ? r.seenConcepts : [],
      progress: mergedProgress,
      score: Number.isFinite(r.score) ? r.score : 0
    };
  }
  var images = {};
  function loadImage(key, src) {
    const img = new Image();
    img.src = src;
    images[key] = img;
  }
  var save = createDefaultSave();
  var screen = "title";
  var activeTool = "microscope";
  var paused = false;
  var simTime = 0;
  var lastFrameTs = 0;
  var microState = createMicroscopeState();
  var magState = createMagnetismState();
  var densState = createDensityState(false, SPECIMENS[0]);
  var specState = createSpectrometerState(false, SPECIMENS[0]);
  var selectedTypeChoice = null;
  var selectedWorldChoice = null;
  var dustMotes = Array.from({ length: 28 }, (_, i) => ({
    x: i * 0.137 % 1,
    y: i * 0.293 % 1,
    r: 1.1 + i % 3 * 0.8,
    vx: (i % 2 === 0 ? 1 : -1) * (4e-3 + i % 5 * 2e-3),
    vy: -3e-3 - i % 4 * 2e-3,
    phase: i * 1.1
  }));
  var bgCanvas = document.getElementById("bg-canvas");
  var bgCtx = bgCanvas.getContext("2d");
  var stageCanvas = document.getElementById("stage-canvas");
  var stageCtx = stageCanvas.getContext("2d");
  var titleOverlay = document.getElementById("title-overlay");
  var labShell = document.getElementById("lab-shell");
  var labBody = document.getElementById("lab-body");
  var btnStart = document.getElementById("btn-start");
  var specimenPillsEl = document.getElementById("specimen-pills");
  var scoreChipEl = document.getElementById("score-chip");
  var btnGlossary = document.getElementById("btn-glossary");
  var btnMute = document.getElementById("btn-mute");
  var instrumentDock = document.getElementById("instrument-dock");
  var tutorialBanner = document.getElementById("tutorial-banner");
  var tutStepTag = document.getElementById("tut-step-tag");
  var tutMsg = document.getElementById("tut-msg");
  var btnSkipTut = document.getElementById("btn-skip-tut");
  var controlStrip = document.getElementById("control-strip");
  var journalThumbImg = document.getElementById("journal-thumb-img");
  var journalSpecCode = document.getElementById("journal-spec-code");
  var journalSpecLoc = document.getElementById("journal-spec-loc");
  var journalScroll = document.getElementById("journal-scroll");
  var btnClassify = document.getElementById("btn-classify");
  var mobTabWorkstation = document.getElementById("mob-tab-workstation");
  var mobTabJournal = document.getElementById("mob-tab-journal");
  var conceptModal = document.getElementById("concept-modal");
  var conceptEyebrow = document.getElementById("concept-eyebrow");
  var conceptTitle = document.getElementById("concept-title");
  var conceptBody = document.getElementById("concept-body");
  var conceptRealworld = document.getElementById("concept-realworld");
  var btnConceptOk = document.getElementById("btn-concept-ok");
  var classifyModal = document.getElementById("classify-modal");
  var classifyHeading = document.getElementById("classify-heading");
  var typeChoicesEl = document.getElementById("type-choices");
  var worldChoicesEl = document.getElementById("world-choices");
  var classifyFeedback = document.getElementById("classify-feedback");
  var btnClassifyCancel = document.getElementById("btn-classify-cancel");
  var btnClassifySubmit = document.getElementById("btn-classify-submit");
  var reportModal = document.getElementById("report-modal");
  var reportTitle = document.getElementById("report-title");
  var reportImg = document.getElementById("report-img");
  var reportLabel = document.getElementById("report-label");
  var reportOrigin = document.getElementById("report-origin");
  var reportAge = document.getElementById("report-age");
  var reportStory = document.getElementById("report-story");
  var reportTakeaway = document.getElementById("report-takeaway");
  var btnReportClose = document.getElementById("btn-report-close");
  var btnReportNext = document.getElementById("btn-report-next");
  var glossaryModal = document.getElementById("glossary-modal");
  var glossaryListEl = document.getElementById("glossary-list");
  var btnGlossaryClose = document.getElementById("btn-glossary-close");
  function getActiveSpecimen() {
    return getSpecimenById(save.activeSpecimenId);
  }
  function getActiveProgress() {
    const id = save.activeSpecimenId;
    if (!save.progress[id]) {
      save.progress[id] = createEmptyProgress();
    }
    return save.progress[id];
  }
  function countEvidence(p) {
    return (p.microscopeDone ? 1 : 0) + (p.magnetismDone ? 1 : 0) + (p.densityDone ? 1 : 0) + (p.spectrometerDone ? 1 : 0);
  }
  function countCompletedSpecimens() {
    return SPECIMENS.filter((s) => save.progress[s.id]?.classified).length;
  }
  function persistProgress() {
    void saveState(SAVE_KEY, save);
  }
  function showConceptPopup(glossaryId, force = false) {
    const entry = GLOSSARY[glossaryId];
    if (!entry) return;
    if (!force && save.seenConcepts.includes(glossaryId)) return;
    if (!save.seenConcepts.includes(glossaryId)) {
      save.seenConcepts.push(glossaryId);
      persistProgress();
    }
    conceptEyebrow.textContent = force ? "Science Reference" : "Field Note \u2022 New Concept Unlocked";
    conceptTitle.textContent = entry.term;
    conceptBody.textContent = entry.definition;
    conceptRealworld.innerHTML = `<strong>Real-World Lab Connection:</strong> ${entry.realWorld}`;
    conceptModal.classList.remove("hidden");
  }
  function resetInstrumentsForActiveSpecimen() {
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    microState = createMicroscopeState();
    magState = createMagnetismState();
    densState = createDensityState(prog.densityDone, spec);
    specState = createSpectrometerState(prog.spectrometerDone, spec);
  }
  function selectSpecimen(id) {
    if (!SPECIMENS.some((s) => s.id === id)) return;
    save.activeSpecimenId = id;
    activeTool = "microscope";
    resetInstrumentsForActiveSpecimen();
    renderAllUI();
    persistProgress();
  }
  function setTool(tool) {
    activeTool = tool;
    playSfx("click");
    if (tool === "magnetism") showConceptPopup("magnetism");
    if (tool === "density") showConceptPopup("density");
    if (tool === "spectrometer") showConceptPopup("noble_gas");
    renderAllUI();
  }
  function renderSpecimenPills() {
    specimenPillsEl.innerHTML = "";
    for (const s of SPECIMENS) {
      const done = save.progress[s.id]?.classified;
      const btn = document.createElement("button");
      btn.className = `spec-pill${s.id === save.activeSpecimenId ? " active" : ""}${done ? " done" : ""}`;
      btn.textContent = done ? `\u2713 ${s.code}` : s.code;
      btn.addEventListener("click", () => {
        playSfx("click");
        selectSpecimen(s.id);
      });
      specimenPillsEl.appendChild(btn);
    }
    const doneCount = countCompletedSpecimens();
    scoreChipEl.textContent = `${doneCount}/${SPECIMENS.length} Curated`;
  }
  function renderInstrumentDock() {
    const prog = getActiveProgress();
    const tut = getTutorialStep(save.activeSpecimenId, activeTool, prog, save.tutorialDone);
    const buttons = instrumentDock.querySelectorAll(".tool-tab");
    buttons.forEach((btn) => {
      const tool = btn.dataset.tool;
      btn.classList.toggle("active", tool === activeTool);
      const logged = tool === "microscope" && prog.microscopeDone || tool === "magnetism" && prog.magnetismDone || tool === "density" && prog.densityDone || tool === "spectrometer" && prog.spectrometerDone;
      btn.classList.toggle("logged", logged);
      btn.classList.toggle("pulse-guide", Boolean(tut && tut.highlightTool === tool && tool !== activeTool));
    });
  }
  function renderTutorialBanner() {
    const prog = getActiveProgress();
    const tut = getTutorialStep(save.activeSpecimenId, activeTool, prog, save.tutorialDone);
    if (!tut) {
      tutorialBanner.classList.add("hidden");
      btnClassify.classList.remove("pulse-guide");
      return;
    }
    tutorialBanner.classList.remove("hidden");
    tutStepTag.textContent = `Step ${tut.stepIndex}/${tut.totalSteps}`;
    tutMsg.textContent = tut.message;
    btnClassify.classList.toggle("pulse-guide", Boolean(tut.highlightClassify));
  }
  function renderControlStrip() {
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    controlStrip.innerHTML = "";
    const leftGroup = document.createElement("div");
    leftGroup.className = "control-group";
    const rightGroup = document.createElement("div");
    rightGroup.className = "control-group";
    if (activeTool === "microscope") {
      const btnPol = document.createElement("button");
      btnPol.className = `btn-secondary${microState.polarizedXPL ? " active" : ""}`;
      btnPol.textContent = microState.polarizedXPL ? "Light: Polarized (XPL)" : "Light: Plain (PPL)";
      btnPol.addEventListener("click", () => {
        microState.polarizedXPL = !microState.polarizedXPL;
        playSfx("focus");
        showConceptPopup("polarized_light");
        renderControlStrip();
      });
      const btnZoom = document.createElement("button");
      btnZoom.className = `btn-secondary${microState.zoom > 1.2 ? " active" : ""}`;
      btnZoom.textContent = microState.zoom > 1.2 ? "Zoom: 60\xD7" : "Zoom: 40\xD7";
      btnZoom.addEventListener("click", () => {
        microState.zoom = microState.zoom > 1.2 ? 1 : 1.45;
        playSfx("focus", 1.1);
        renderControlStrip();
      });
      const btnCenter = document.createElement("button");
      btnCenter.className = "btn-secondary";
      btnCenter.textContent = "Center Slide";
      btnCenter.addEventListener("click", () => {
        microState.panX = 0;
        microState.panY = 0;
        playSfx("click");
      });
      leftGroup.append(btnPol, btnZoom, btnCenter);
      const badge = document.createElement("span");
      badge.className = "readout-badge";
      badge.textContent = prog.microscopeDone ? "Thin Section Logged \u2713" : `Drag to pan \u2022 Tap glowing rings (${prog.taggedTargetIds.length}/${spec.microscopeTargets.length})`;
      rightGroup.append(badge);
    } else if (activeTool === "magnetism") {
      const btnTest = document.createElement("button");
      btnTest.className = "btn-primary";
      btnTest.style.minHeight = "40px";
      btnTest.style.padding = "6px 16px";
      btnTest.style.fontSize = "15px";
      btnTest.textContent = prog.magnetismDone ? "Retest Magnet Pull" : "Run Magnetic Test";
      btnTest.addEventListener("click", () => {
        playSfx("click");
        triggerAutoMagnetTest(magState);
      });
      leftGroup.append(btnTest);
      const badge = document.createElement("span");
      badge.className = "readout-badge";
      badge.textContent = prog.magnetismDone ? `${spec.magnetismMT} mT (${spec.magnetismCategory}) \u2713` : "Drag magnet to rock or press Run Test";
      rightGroup.append(badge);
    } else if (activeTool === "density") {
      const btnWeigh = document.createElement("button");
      btnWeigh.className = `btn-secondary${densState.phase !== "idle" ? " active" : ""}`;
      btnWeigh.textContent = "1. Weigh Specimen";
      btnWeigh.disabled = densState.phase !== "idle";
      btnWeigh.addEventListener("click", () => {
        if (triggerWeigh(densState)) {
          playSfx("click");
          renderControlStrip();
        }
      });
      const btnSub = document.createElement("button");
      btnSub.className = `btn-primary`;
      btnSub.style.minHeight = "40px";
      btnSub.style.padding = "6px 16px";
      btnSub.style.fontSize = "15px";
      btnSub.textContent = "2. Submerge in Water";
      btnSub.disabled = densState.phase !== "weighed";
      btnSub.addEventListener("click", () => {
        if (triggerSubmerge(densState)) {
          playSfx("splash");
          renderControlStrip();
        }
      });
      leftGroup.append(btnWeigh, btnSub);
      const badge = document.createElement("span");
      badge.className = "readout-badge";
      badge.textContent = prog.densityDone ? `${spec.densityGcm3.toFixed(2)} g/cm\xB3 \u2713` : densState.phase === "weighed" ? `Mass: ${spec.massGrams} g \u2022 Ready to submerge` : "Step 1: Weigh rock on brass scale";
      rightGroup.append(badge);
    } else if (activeTool === "spectrometer") {
      if (!specState.extracted) {
        const btnLaser = document.createElement("button");
        btnLaser.className = "btn-primary";
        btnLaser.style.minHeight = "40px";
        btnLaser.style.padding = "6px 16px";
        btnLaser.style.fontSize = "15px";
        btnLaser.textContent = "Fire Extraction Laser";
        btnLaser.addEventListener("click", () => {
          triggerLaserExtraction(specState);
          playSfx("scan");
          renderControlStrip();
        });
        leftGroup.append(btnLaser);
      } else {
        const refs = ["solar_nebula", "cosmic_core", "mars_atmosphere", "lunar_regolith"];
        for (const refId of refs) {
          const ref = REFERENCE_SPECTRA[refId];
          const btnRef = document.createElement("button");
          btnRef.className = `btn-secondary${specState.selectedRef === refId ? " active" : ""}`;
          btnRef.textContent = ref.shortLabel;
          btnRef.addEventListener("click", () => {
            specState.selectedRef = refId;
            specState.mismatchMsg = "";
            playSfx("click");
            renderControlStrip();
          });
          leftGroup.append(btnRef);
        }
        if (!prog.spectrometerDone) {
          const btnConfirm = document.createElement("button");
          btnConfirm.className = "btn-primary";
          btnConfirm.style.minHeight = "40px";
          btnConfirm.style.padding = "6px 14px";
          btnConfirm.style.fontSize = "14px";
          btnConfirm.textContent = "Log Matching World";
          btnConfirm.disabled = !specState.selectedRef;
          btnConfirm.addEventListener("click", () => {
            if (specState.selectedRef === spec.correctSpectrumRef) {
              prog.spectrometerDone = true;
              save.score += 100;
              playSfx("tag", 1.1);
              persistProgress();
              renderAllUI();
            } else {
              specState.mismatchMsg = "Peaks do not align! Try another reference atmosphere.";
              playSfx("error");
            }
          });
          rightGroup.append(btnConfirm);
        } else {
          const badge = document.createElement("span");
          badge.className = "readout-badge";
          badge.textContent = `Matched: ${REFERENCE_SPECTRA[spec.correctSpectrumRef].shortLabel} \u2713`;
          rightGroup.append(badge);
        }
      }
    }
    controlStrip.append(leftGroup, rightGroup);
  }
  function renderJournal() {
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    const evCount = countEvidence(prog);
    journalThumbImg.src = spec.spritePath;
    journalSpecCode.textContent = prog.classified ? spec.museumTitle : `Mystery Rock ${spec.code}`;
    journalSpecLoc.textContent = spec.findLocation;
    mobTabJournal.textContent = `Journal (${evCount}/4)`;
    const clueSlots = [
      {
        label: "1. Thin-Section Microscope",
        done: prog.microscopeDone,
        value: prog.microscopeDone ? spec.microscopeSummary : `${prog.taggedTargetIds.length}/${spec.microscopeTargets.length} micro-inclusions tagged`,
        glossaryId: spec.id === "alh01" ? "chondrule" : spec.id === "gib04" ? "widmanstatten" : spec.id === "eet79" ? "snc_martian" : "anorthosite"
      },
      {
        label: "2. Magnetism Pull",
        done: prog.magnetismDone,
        value: prog.magnetismDone ? spec.magnetismSummary : "Not measured yet",
        glossaryId: "magnetism"
      },
      {
        label: "3. Density (Mass \xF7 Vol)",
        done: prog.densityDone,
        value: prog.densityDone ? spec.densitySummary : "Not weighed or submerged yet",
        glossaryId: "density"
      },
      {
        label: "4. Noble-Gas Spectrum",
        done: prog.spectrometerDone,
        value: prog.spectrometerDone ? spec.spectrumSummary : "Trapped gases not extracted yet",
        glossaryId: "noble_gas"
      }
    ];
    journalScroll.innerHTML = "";
    const obs = document.createElement("div");
    obs.className = "clue-card";
    obs.innerHTML = `<div class="clue-title"><span>Field Observation</span><span>Antarctica</span></div><div class="clue-val">${spec.fieldDescription}</div>`;
    journalScroll.appendChild(obs);
    for (const slot of clueSlots) {
      const card = document.createElement("div");
      card.className = `clue-card${slot.done ? " found" : ""}`;
      const termName = GLOSSARY[slot.glossaryId]?.term ?? "Learn more";
      card.innerHTML = `
      <div class="clue-title">
        <span>${slot.label}</span>
        <span>${slot.done ? "LOGGED \u2713" : "PENDING"}</span>
      </div>
      <div class="clue-val">${slot.value}</div>
      ${slot.done ? `<div style="margin-top:4px; font-size:12px;"><span class="term-link" data-glossary="${slot.glossaryId}">Field Note: ${termName}</span></div>` : ""}
    `;
      journalScroll.appendChild(card);
    }
    journalScroll.querySelectorAll(".term-link").forEach((el) => {
      el.addEventListener("click", () => {
        const gid = el.dataset.glossary;
        if (gid) showConceptPopup(gid, true);
      });
    });
    if (prog.classified) {
      btnClassify.textContent = "View Published Report";
      btnClassify.disabled = false;
    } else if (evCount >= 3) {
      btnClassify.textContent = `Classify & Publish (${evCount}/4 Clues)`;
      btnClassify.disabled = false;
    } else {
      btnClassify.textContent = `Gather Evidence (${evCount}/4 Clues)`;
      btnClassify.disabled = evCount < 2;
    }
  }
  function renderAllUI() {
    renderSpecimenPills();
    renderInstrumentDock();
    renderTutorialBanner();
    renderControlStrip();
    renderJournal();
    btnMute.textContent = isMuted() ? "SFX: OFF" : "SFX: ON";
  }
  function openClassificationModal() {
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    if (prog.classified) {
      openReportModal(spec);
      return;
    }
    selectedTypeChoice = null;
    selectedWorldChoice = null;
    classifyHeading.textContent = `Classify Specimen ${spec.code}`;
    classifyFeedback.classList.add("hidden");
    classifyFeedback.textContent = "";
    typeChoicesEl.innerHTML = "";
    for (const t of METEORITE_TYPES) {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.innerHTML = `<div>${t.label}</div><div style="font-weight:400; font-size:12px; opacity:0.8;">${t.hint}</div>`;
      btn.addEventListener("click", () => {
        selectedTypeChoice = t.id;
        playSfx("click");
        typeChoicesEl.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
      });
      typeChoicesEl.appendChild(btn);
    }
    worldChoicesEl.innerHTML = "";
    for (const w of PARENT_WORLDS) {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = w.label;
      btn.addEventListener("click", () => {
        selectedWorldChoice = w.id;
        playSfx("click");
        worldChoicesEl.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
      });
      worldChoicesEl.appendChild(btn);
    }
    classifyModal.classList.remove("hidden");
  }
  function submitClassification() {
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    if (!selectedTypeChoice || !selectedWorldChoice) {
      classifyFeedback.textContent = "Please choose both a Meteorite Type and a Parent World first.";
      classifyFeedback.classList.remove("hidden");
      playSfx("error");
      return;
    }
    const typeOk = selectedTypeChoice === spec.correctType;
    const worldOk = selectedWorldChoice === spec.correctWorld;
    if (typeOk && worldOk) {
      prog.classified = true;
      save.score += 250;
      if (spec.id === "alh01") {
        save.tutorialDone = true;
      }
      playSfx("stamp");
      classifyModal.classList.add("hidden");
      persistProgress();
      renderAllUI();
      openReportModal(spec);
    } else {
      playSfx("error");
      const hints = [];
      if (!typeOk) {
        hints.push(`Check the Microscope & Density clues: ${spec.microscopeSummary} (${spec.densityGcm3.toFixed(2)} g/cm\xB3).`);
      }
      if (!worldOk) {
        hints.push(`Check the Noble-Gas Spectrometer clue: ${spec.spectrumSummary}`);
      }
      classifyFeedback.textContent = `Not quite! ${hints.join(" ")}`;
      classifyFeedback.classList.remove("hidden");
    }
  }
  function openReportModal(spec) {
    const worldLabel = PARENT_WORLDS.find((w) => w.id === spec.correctWorld)?.label ?? "Space";
    const allDone = countCompletedSpecimens() === SPECIMENS.length;
    reportTitle.textContent = allDone ? "All 4 Antarctic Specimens Curated!" : `Research Report Published: ${spec.code}`;
    reportImg.src = spec.spritePath;
    reportLabel.textContent = spec.museumTitle;
    reportOrigin.textContent = `PARENT WORLD: ${worldLabel.toUpperCase()}`;
    reportAge.textContent = spec.ageLabel;
    reportStory.textContent = spec.originStory;
    reportTakeaway.innerHTML = `<strong>Museum Exhibit Note:</strong> ${spec.realWorldTakeaway}`;
    const nextUnsolved = SPECIMENS.find((s) => !save.progress[s.id]?.classified);
    btnReportNext.textContent = nextUnsolved ? `Analyze Next: ${nextUnsolved.code}` : "Continue Exploring Lab";
    reportModal.classList.remove("hidden");
  }
  function openGlossaryModal() {
    glossaryListEl.innerHTML = "";
    for (const item of GLOSSARY_LIST) {
      const div = document.createElement("div");
      div.className = "glossary-item";
      div.innerHTML = `
      <h4>${item.term}</h4>
      <p style="margin:0 0 6px; font-size:14.5px;">${item.definition}</p>
      <div style="font-size:13px; color:#5a4f42;"><strong>In Real Labs:</strong> ${item.realWorld}</div>
    `;
      glossaryListEl.appendChild(div);
    }
    glossaryModal.classList.remove("hidden");
  }
  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = window.innerWidth;
    const bh = window.innerHeight;
    if (bgCanvas.width !== Math.round(bw * dpr) || bgCanvas.height !== Math.round(bh * dpr)) {
      bgCanvas.width = Math.round(bw * dpr);
      bgCanvas.height = Math.round(bh * dpr);
    }
    const rect = stageCanvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const sw = Math.round(rect.width * dpr);
      const sh = Math.round(rect.height * dpr);
      if (stageCanvas.width !== sw || stageCanvas.height !== sh) {
        stageCanvas.width = sw;
        stageCanvas.height = sh;
      }
    }
  }
  function renderBackgroundCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = bgCanvas.width / dpr;
    const h = bgCanvas.height / dpr;
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const desk = images["desk"];
    if (desk && desk.complete && desk.naturalWidth > 0) {
      const scale = Math.max(w / desk.naturalWidth, h / desk.naturalHeight);
      const dw = desk.naturalWidth * scale;
      const dh = desk.naturalHeight * scale;
      bgCtx.drawImage(desk, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
    } else {
      bgCtx.fillStyle = "#182028";
      bgCtx.fillRect(0, 0, w, h);
    }
    const glowPulse = 0.08 + 0.03 * Math.sin(simTime * 1.4);
    const lampGrad = bgCtx.createRadialGradient(w * 0.5, h * 0.15, 20, w * 0.5, h * 0.35, Math.max(w, h) * 0.7);
    lampGrad.addColorStop(0, `rgba(240, 195, 115, ${glowPulse})`);
    lampGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    bgCtx.fillStyle = lampGrad;
    bgCtx.fillRect(0, 0, w, h);
    for (const m of dustMotes) {
      const x = ((m.x + simTime * m.vx) % 1 + 1) % 1;
      const y = ((m.y + simTime * m.vy) % 1 + 1) % 1;
      const alpha = 0.14 + 0.12 * Math.sin(simTime * 2 + m.phase);
      bgCtx.fillStyle = `rgba(245, 224, 178, ${alpha.toFixed(2)})`;
      bgCtx.beginPath();
      bgCtx.arc(x * w, y * h, m.r, 0, Math.PI * 2);
      bgCtx.fill();
    }
  }
  function renderStageCanvas() {
    if (screen !== "playing") return;
    const rect = stageCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stageCtx.clearRect(0, 0, w, h);
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    const specImg = images[`spec_${spec.id}`];
    const thinImg = images[`thin_${spec.id}`];
    if (activeTool === "microscope") {
      renderMicroscope(stageCtx, w, h, simTime, spec, prog, microState, thinImg);
    } else if (activeTool === "magnetism") {
      renderMagnetism(stageCtx, w, h, simTime, spec, prog, magState, specImg);
    } else if (activeTool === "density") {
      renderDensity(stageCtx, w, h, simTime, spec, prog, densState, specImg);
    } else if (activeTool === "spectrometer") {
      renderSpectrometer(stageCtx, w, h, simTime, spec, prog, specState, specImg);
    }
  }
  function stepSimulation(dt) {
    if (paused) return;
    simTime += dt;
    if (screen !== "playing") return;
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    if (activeTool === "microscope") {
      updateMicroscope(microState, dt);
    } else if (activeTool === "magnetism") {
      updateMagnetism(
        magState,
        dt,
        spec,
        prog,
        () => playSfx("magnet"),
        () => {
          prog.magnetismDone = true;
          save.score += 75;
          playSfx("tag");
          persistProgress();
          renderAllUI();
        }
      );
    } else if (activeTool === "density") {
      updateDensity(densState, dt, spec, prog, () => {
        prog.densityDone = true;
        save.score += 75;
        playSfx("tag");
        persistProgress();
        renderAllUI();
      });
    } else if (activeTool === "spectrometer") {
      updateSpectrometer(specState, dt);
    }
  }
  function frameLoop(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const dt = Math.min(0.05, Math.max(1e-3, (ts - lastFrameTs) / 1e3));
    lastFrameTs = ts;
    resizeCanvases();
    stepSimulation(dt);
    renderBackgroundCanvas();
    renderStageCanvas();
    updateGameHandle();
    requestAnimationFrame(frameLoop);
  }
  function getStagePointerCoords(ev) {
    const rect = stageCanvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
      w: rect.width,
      h: rect.height
    };
  }
  stageCanvas.addEventListener("pointerdown", (ev) => {
    if (screen !== "playing") return;
    stageCanvas.setPointerCapture(ev.pointerId);
    const { x, y, w, h } = getStagePointerCoords(ev);
    if (activeTool === "microscope") {
      handleMicroscopePointerDown(microState, x, y, w, h);
    } else if (activeTool === "magnetism") {
      handleMagnetPointerDown(magState, x, y, w, h);
    } else if (activeTool === "density") {
      handleDensityClick(
        densState,
        x,
        w,
        () => {
          if (triggerWeigh(densState)) {
            playSfx("click");
            renderControlStrip();
          }
        },
        () => {
          if (triggerSubmerge(densState)) {
            playSfx("splash");
            renderControlStrip();
          }
        }
      );
    }
  });
  stageCanvas.addEventListener("pointermove", (ev) => {
    if (screen !== "playing") return;
    const { x, y, w, h } = getStagePointerCoords(ev);
    if (activeTool === "microscope") {
      handleMicroscopePointerMove(microState, x, y, w, h);
    } else if (activeTool === "magnetism") {
      handleMagnetPointerMove(magState, x, y, w, h);
    }
  });
  stageCanvas.addEventListener("pointerup", (ev) => {
    if (screen !== "playing") return;
    const { x, y, w, h } = getStagePointerCoords(ev);
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    if (activeTool === "microscope") {
      handleMicroscopePointerUp(microState, x, y, w, h, spec, prog, (targetId) => {
        if (!prog.taggedTargetIds.includes(targetId)) {
          prog.taggedTargetIds.push(targetId);
          save.score += 35;
          playSfx("tag");
          if (prog.taggedTargetIds.length >= spec.microscopeTargets.length) {
            prog.microscopeDone = true;
          }
          const target = spec.microscopeTargets.find((t) => t.id === targetId);
          if (target?.glossaryId) {
            showConceptPopup(target.glossaryId);
          }
          persistProgress();
          renderAllUI();
        }
      });
    } else if (activeTool === "magnetism") {
      handleMagnetPointerUp(magState);
    }
  });
  function startGame() {
    unlockAndStartBgm();
    playSfx("click");
    screen = "playing";
    titleOverlay.classList.add("hidden");
    labShell.classList.remove("hidden");
    resetInstrumentsForActiveSpecimen();
    renderAllUI();
    resizeCanvases();
  }
  btnStart.addEventListener("click", startGame);
  instrumentDock.querySelectorAll(".tool-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tool = btn.dataset.tool;
      if (tool) setTool(tool);
    });
  });
  btnSkipTut.addEventListener("click", () => {
    save.tutorialDone = true;
    playSfx("click");
    persistProgress();
    renderAllUI();
  });
  btnGlossary.addEventListener("click", () => {
    playSfx("click");
    openGlossaryModal();
  });
  btnGlossaryClose.addEventListener("click", () => {
    playSfx("click");
    glossaryModal.classList.add("hidden");
  });
  btnMute.addEventListener("click", () => {
    toggleMute();
    btnMute.textContent = isMuted() ? "SFX: OFF" : "SFX: ON";
  });
  btnConceptOk.addEventListener("click", () => {
    playSfx("click");
    conceptModal.classList.add("hidden");
  });
  btnClassify.addEventListener("click", () => {
    playSfx("click");
    openClassificationModal();
  });
  btnClassifyCancel.addEventListener("click", () => {
    playSfx("click");
    classifyModal.classList.add("hidden");
  });
  btnClassifySubmit.addEventListener("click", submitClassification);
  btnReportClose.addEventListener("click", () => {
    playSfx("click");
    reportModal.classList.add("hidden");
  });
  btnReportNext.addEventListener("click", () => {
    playSfx("click");
    reportModal.classList.add("hidden");
    const nextUnsolved = SPECIMENS.find((s) => !save.progress[s.id]?.classified);
    if (nextUnsolved) {
      selectSpecimen(nextUnsolved.id);
      labBody.setAttribute("data-mobile-view", "workstation");
      mobTabWorkstation.classList.add("active");
      mobTabJournal.classList.remove("active");
    }
  });
  mobTabWorkstation.addEventListener("click", () => {
    playSfx("click");
    labBody.setAttribute("data-mobile-view", "workstation");
    mobTabWorkstation.classList.add("active");
    mobTabJournal.classList.remove("active");
    resizeCanvases();
  });
  mobTabJournal.addEventListener("click", () => {
    playSfx("click");
    labBody.setAttribute("data-mobile-view", "journal");
    mobTabJournal.classList.add("active");
    mobTabWorkstation.classList.remove("active");
  });
  window.addEventListener("keydown", (ev) => {
    if (screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
      ev.preventDefault();
      startGame();
      return;
    }
    if (ev.key === "Escape") {
      conceptModal.classList.add("hidden");
      classifyModal.classList.add("hidden");
      reportModal.classList.add("hidden");
      glossaryModal.classList.add("hidden");
    }
    if (screen === "playing" && conceptModal.classList.contains("hidden") && classifyModal.classList.contains("hidden")) {
      if (ev.key === "1") setTool("microscope");
      if (ev.key === "2") setTool("magnetism");
      if (ev.key === "3") setTool("density");
      if (ev.key === "4") setTool("spectrometer");
    }
  });
  window.addEventListener("resize", resizeCanvases);
  function updateGameHandle() {
    const prog = getActiveProgress();
    const tut = getTutorialStep(save.activeSpecimenId, activeTool, prog, save.tutorialDone);
    if (!window.game) return;
    window.game.state = {
      screen,
      score: save.score,
      lives: 1,
      player: { x: Math.round(microState.panX * 100), y: Math.round(microState.panY * 100) },
      specimenId: save.activeSpecimenId,
      activeTool,
      completedCount: countCompletedSpecimens(),
      evidenceCount: countEvidence(prog),
      tutorialStep: tut ? tut.stepIndex : 0
    };
  }
  window.game = {
    state: {
      screen: "title",
      score: 0,
      lives: 1,
      player: { x: 0, y: 0 },
      specimenId: SPECIMENS[0].id,
      activeTool: "microscope",
      completedCount: 0,
      evidenceCount: 0,
      tutorialStep: 1
    },
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stepSimulation(dt);
      }
      renderBackgroundCanvas();
      renderStageCanvas();
      updateGameHandle();
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    selectSpecimen(id) {
      selectSpecimen(id);
    },
    setTool(tool) {
      setTool(tool);
    },
    completeActiveSpecimen() {
      const spec = getActiveSpecimen();
      const prog = getActiveProgress();
      prog.taggedTargetIds = spec.microscopeTargets.map((t) => t.id);
      prog.microscopeDone = true;
      prog.magnetismDone = true;
      prog.densityDone = true;
      prog.spectrometerDone = true;
      renderAllUI();
      updateGameHandle();
    }
  };
  async function boot() {
    loadImage("desk", "assets/backgrounds/lab_desk.png");
    for (const s of SPECIMENS) {
      loadImage(`spec_${s.id}`, s.spritePath);
      loadImage(`thin_${s.id}`, s.thinSectionPath);
    }
    void initAudio();
    const loaded2 = await loadState(SAVE_KEY, null);
    save = hydrateSave(loaded2);
    if (countCompletedSpecimens() > 0) {
      btnStart.textContent = `Continue Investigation (${countCompletedSpecimens()}/${SPECIMENS.length})`;
    }
    registerAutoSave(() => ({ [SAVE_KEY]: save }), { intervalMs: 12e3 });
    await document.fonts.ready;
    resizeCanvases();
    renderAllUI();
    updateGameHandle();
    requestAnimationFrame(frameLoop);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9nbG9zc2FyeS50cyIsICIuLi9zcmMvZGF0YS9zcGVjaW1lbnMudHMiLCAiLi4vc3JjL2RhdGEvdHV0b3JpYWwudHMiLCAiLi4vc3JjL2luc3RydW1lbnRzL2RlbnNpdHkudHMiLCAiLi4vc3JjL2luc3RydW1lbnRzL21hZ25ldGlzbS50cyIsICIuLi9zcmMvaW5zdHJ1bWVudHMvbWljcm9zY29wZS50cyIsICIuLi9zcmMvaW5zdHJ1bWVudHMvc3BlY3Ryb21ldGVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID0gJ2NsaWNrJyB8ICdmb2N1cycgfCAndGFnJyB8ICdtYWduZXQnIHwgJ3NwbGFzaCcgfCAnc2NhbicgfCAnc3RhbXAnIHwgJ2Vycm9yJztcblxuY29uc3QgYXVkaW9NYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzQsXG4gIHNmeFZvbHVtZTogMC43MixcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdtZXRlb3JpdGVfZm9yZW5zaWNzX211dGUnLFxuICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxufSk7XG5cbmxldCBsb2FkZWQgPSBmYWxzZTtcbmxldCBiZ21TdGFydGVkID0gZmFsc2U7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBpbml0QXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChsb2FkZWQpIHJldHVybjtcbiAgbG9hZGVkID0gdHJ1ZTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBhdWRpb01hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vbGFiX2JnbS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vY2xpY2sud2F2JyxcbiAgICAgIGZvY3VzOiAnYXNzZXRzL2F1ZGlvL2ZvY3VzLndhdicsXG4gICAgICB0YWc6ICdhc3NldHMvYXVkaW8vdGFnLndhdicsXG4gICAgICBtYWduZXQ6ICdhc3NldHMvYXVkaW8vbWFnbmV0LndhdicsXG4gICAgICBzcGxhc2g6ICdhc3NldHMvYXVkaW8vc3BsYXNoLndhdicsXG4gICAgICBzY2FuOiAnYXNzZXRzL2F1ZGlvL3NjYW4ud2F2JyxcbiAgICAgIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3N0YW1wLndhdicsXG4gICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9lcnJvci53YXYnLFxuICAgIH0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBBdWRpbyBsb2FkaW5nIGNhbiBmYWlsIGhhcm1sZXNzbHkgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzIHdpdGhvdXQgY29kZWMgc3VwcG9ydFxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICBpZiAoIWJnbVN0YXJ0ZWQpIHtcbiAgICBiZ21TdGFydGVkID0gdHJ1ZTtcbiAgICBhdWRpb01hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5U2Z4KGtleTogU2Z4S2V5LCByYXRlID0gMS4wKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlcjogMC4wNCB9KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIGF1ZGlvIGNvbnRleHQgaXMgbm90IHVubG9ja2VkIHlldFxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYXVkaW9NYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gIHJldHVybiBhdWRpb01hbmFnZXIuaXNNdXRlZCgpO1xufVxuIiwgImltcG9ydCB7IEdsb3NzYXJ5RW50cnkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogUmVjb3JkPHN0cmluZywgR2xvc3NhcnlFbnRyeT4gPSB7XG4gIGNob25kcnVsZToge1xuICAgIGlkOiAnY2hvbmRydWxlJyxcbiAgICB0ZXJtOiAnQ2hvbmRydWxlJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RpbnksIHJvdW5kIGdsYXNzeSBkcm9wbGV0cyBvZiBtZWx0ZWQgcm9jayAoc21hbGxlciB0aGFuIGEgcGVhKSB0aGF0IGZvcm1lZCBpbiBmaWVyeSBkdXN0IGNsb3VkcyA0LjU2IGJpbGxpb24geWVhcnMgYWdvIFx1MjAxNCBiZWZvcmUgRWFydGggZXZlbiBleGlzdGVkISBSb2NrcyBwYWNrZWQgd2l0aCB0aGVtIGFyZSBjYWxsZWQgQ2hvbmRyaXRlcy4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdOQVNBIGFuZCBtdXNldW0gY29zbW9jaGVtaXN0cyBzbGljZSBtZXRlb3JpdGVzIHBhcGVyLXRoaW4gKDMwIG1pY3JvbWV0ZXJzKSB0byBzcG90IGNob25kcnVsZXMgdW5kZXIgcG9sYXJpemVkIGxpZ2h0LCB1c2luZyB0aGVtIGFzIHRpbWUgY2Fwc3VsZXMgZnJvbSB0aGUgYmlydGggb2Ygb3VyIFNvbGFyIFN5c3RlbS4nLFxuICB9LFxuICBjYWk6IHtcbiAgICBpZDogJ2NhaScsXG4gICAgdGVybTogJ0NBSSAoQ2FsY2l1bS1BbHVtaW51bSBJbmNsdXNpb24pJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0lycmVndWxhciB3aGl0ZSBtaW5lcmFsIHNwZWNrcyBpbnNpZGUgYW5jaWVudCBtZXRlb3JpdGVzLiBDQUlzIHdlcmUgdGhlIHZlcnkgZmlyc3Qgc29saWQgY3J5c3RhbHMgdG8gY29uZGVuc2UgZnJvbSBob3QgZ2FzIGFyb3VuZCB0aGUgbmV3Ym9ybiBTdW4sIG1ha2luZyB0aGVtIHRoZSBvbGRlc3Qga25vd24gc29saWRzIGluIHRoZSBTb2xhciBTeXN0ZW0uJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnQnkgbWVhc3VyaW5nIHJhZGlvYWN0aXZlIGRlY2F5IGluc2lkZSBDQUlzLCBzY2llbnRpc3RzIHBpbm5lZCBkb3duIHRoZSBleGFjdCBhZ2Ugb2Ygb3VyIFNvbGFyIFN5c3RlbTogNC41NjcgYmlsbGlvbiB5ZWFycyBvbGQuJyxcbiAgfSxcbiAgcG9sYXJpemVkX2xpZ2h0OiB7XG4gICAgaWQ6ICdwb2xhcml6ZWRfbGlnaHQnLFxuICAgIHRlcm06ICdQb2xhcml6ZWQgTGlnaHQgKFhQTCknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBzcGVjaWFsIG1pY3Jvc2NvcGUgZmlsdGVyIHNldHRpbmcgKENyb3NzLVBvbGFyaXplZCBMaWdodCkgdGhhdCBtYWtlcyBjb2xvcmxlc3Mgcm9jayBjcnlzdGFscyBnbG93IGluIHZpdmlkIHJhaW5ib3cgaHVlcyBkZXBlbmRpbmcgb24gdGhlaXIgY3J5c3RhbCBzdHJ1Y3R1cmUgYW5kIHRoaWNrbmVzcy4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdHZW9sb2dpc3RzIHVzZSBwZXRyb2dyYXBoaWMgbWljcm9zY29wZXMgd2l0aCBQUEwgKHBsYWluIGxpZ2h0KSBhbmQgWFBMIChjcm9zcy1wb2xhcml6ZWQgbGlnaHQpIHRvZ2dsZXMgZXZlcnkgZGF5IHRvIHRlbGwgb2xpdmluZSwgcHlyb3hlbmUsIGFuZCBmZWxkc3BhciBhcGFydCB3aXRob3V0IGRlc3Ryb3lpbmcgdGhlIHJvY2suJyxcbiAgfSxcbiAgd2lkbWFuc3RhdHRlbjoge1xuICAgIGlkOiAnd2lkbWFuc3RhdHRlbicsXG4gICAgdGVybTogJ1dpZG1hbnN0XHUwMEU0dHRlbiBQYXR0ZXJuJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgZGF6emxpbmcgY3Jpc3MtY3Jvc3MgZ2VvbWV0cmljIHBhdHRlcm4gb2YgaXJvbi1uaWNrZWwgY3J5c3RhbHMgKGthbWFjaXRlIGFuZCB0YWVuaXRlKSB0aGF0IG9ubHkgZ3Jvd3Mgd2hlbiBtb2x0ZW4gbWV0YWwgY29vbHMgaW5zYW5lbHkgc2xvd2x5IFx1MjAxNCBqdXN0IGEgZmV3IGRlZ3JlZXMgZXZlcnkgbWlsbGlvbiB5ZWFycyBpbnNpZGUgYSBzaGF0dGVyZWQgYXN0ZXJvaWQgY29yZSEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdObyBodW1hbiBmdXJuYWNlIGNhbiB3YWl0IG1pbGxpb25zIG9mIHllYXJzIHRvIGdyb3cgV2lkbWFuc3RcdTAwRTR0dGVuIGNyeXN0YWxzLCBzbyBzZWVpbmcgdGhpcyBwYXR0ZXJuIGlzIDEwMCUgcHJvb2YgdGhhdCBhbiBpcm9uIHJvY2sgY2FtZSBmcm9tIG91dGVyIHNwYWNlLicsXG4gIH0sXG4gIHNuY19tYXJ0aWFuOiB7XG4gICAgaWQ6ICdzbmNfbWFydGlhbicsXG4gICAgdGVybTogJ01hcnRpYW4gU05DIE1ldGVvcml0ZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHJhcmUgdm9sY2FuaWMgYmFzYWx0IG1ldGVvcml0ZSBibGFzdGVkIG9mZiBNYXJzIGJ5IGEgZ2lhbnQgYXN0ZXJvaWQgaW1wYWN0LiBcIlNOQ1wiIHN0YW5kcyBmb3IgU2hlcmdvdHR5LCBOYWtobGEsIGFuZCBDaGFzc2lnbnkgXHUyMDE0IHRoZSB0aHJlZSBjbGFzc2ljIHRvd25zIHdoZXJlIHRoZSBmaXJzdCBNYXJ0aWFuIG1ldGVvcml0ZXMgZmVsbC4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdTY2llbnRpc3RzIHByb3ZlZCBTTkMgcm9ja3MgY2FtZSBmcm9tIE1hcnMgd2hlbiB0aGV5IGNyYWNrZWQgb3BlbiB0aW55IGdsYXNzeSBzaG9jayBidWJibGVzIGluc2lkZSB0aGVtIGFuZCBmb3VuZCB0cmFwcGVkIGdhcyBtYXRjaGluZyBOQVNBXHUyMDE5cyBWaWtpbmcgbGFuZGVyIG1lYXN1cmVtZW50cyBvZiBNYXJzXHUyMDE5cyBhdG1vc3BoZXJlLicsXG4gIH0sXG4gIGFub3J0aG9zaXRlOiB7XG4gICAgaWQ6ICdhbm9ydGhvc2l0ZScsXG4gICAgdGVybTogJ0x1bmFyIEFub3J0aG9zaXRlIEJyZWNjaWEnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBwYWxlLCBjaGFsa3kgcm9jayBtYWRlIG9mIHN0cmlwZWQgcGxhZ2lvY2xhc2UgZmVsZHNwYXIgY3J5c3RhbHMgdGhhdCBmbG9hdGVkIHRvIHRoZSB0b3Agb2YgdGhlIE1vb25cdTIwMTlzIGFuY2llbnQgbWFnbWEgb2NlYW4sIHRoZW4gZ290IHNtYXNoZWQgYW5kIHdlbGRlZCBpbnRvIGFuZ3VsYXIgY2h1bmtzIChicmVjY2lhKSBieSBtZXRlb3JpdGUgaW1wYWN0cy4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdUaGUgYnJpZ2h0IHdoaXRlIGhpZ2hsYW5kcyB5b3Ugc2VlIHdoZW4geW91IGxvb2sgdXAgYXQgdGhlIGZ1bGwgTW9vbiBhcmUgbWFkZSBvZiBhbm9ydGhvc2l0ZSBcdTIwMTQgdGhlIGV4YWN0IHNhbWUgcm9jayBicm91Z2h0IGJhY2sgYnkgQXBvbGxvIGFzdHJvbmF1dHMhJyxcbiAgfSxcbiAgbWFnbmV0aXNtOiB7XG4gICAgaWQ6ICdtYWduZXRpc20nLFxuICAgIHRlcm06ICdNYWduZXRpYyBTdXNjZXB0aWJpbGl0eScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIb3cgc3Ryb25nbHkgYSByb2NrIHB1bGxzIG9uIGEgbWFnbmV0LiBTb2xpZCBpcm9uLW5pY2tlbCBjb3JlcyBzbmFwIHN0cm9uZ2x5IHRvIGEgbWFnbmV0LCBzdG9ueSBjaG9uZHJpdGVzIGhhdmUgYSBtb2RlcmF0ZSB0dWcgZnJvbSB0aW55IG1ldGFsIGZsZWNrcywgYW5kIE1vb24vTWFycyB2b2xjYW5pYyByb2NrcyBiYXJlbHkgcHVsbCBhdCBhbGwuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnTWV0ZW9yaXRlIGh1bnRlcnMgaW4gQW50YXJjdGljYSBjYXJyeSBwb2NrZXQgbmVvZHltaXVtIG1hZ25ldHMgYW5kIGhhbmRoZWxkIHN1c2NlcHRpYmlsaXR5IG1ldGVycyBhcyB0aGVpciBxdWlja2VzdCBmaXJzdCBmaWVsZCB0ZXN0IG9uIHRoZSBpY2UuJyxcbiAgfSxcbiAgZGVuc2l0eToge1xuICAgIGlkOiAnZGVuc2l0eScsXG4gICAgdGVybTogJ0RlbnNpdHkgKE1hc3MgXHUwMEY3IFZvbHVtZSknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnSG93IHRpZ2h0bHkgcGFja2VkIHRoZSBtYXR0ZXIgaW5zaWRlIGEgcm9jayBpcywgbWVhc3VyZWQgaW4gZ3JhbXMgcGVyIGN1YmljIGNlbnRpbWV0ZXIgKGcvY21cdTAwQjMpLiBXZSBtZWFzdXJlIG1hc3Mgb24gYSBzY2FsZSBhbmQgdm9sdW1lIGJ5IHNlZWluZyBob3cgbXVjaCB3YXRlciB0aGUgcm9jayBwdXNoZXMgYXNpZGUgKGRpc3BsYWNlbWVudCkuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnSXJvbiBtZXRlb3JpdGVzICh+Ny44IGcvY21cdTAwQjMpIGZlZWwgc3VycHJpc2luZ2x5IGhlYXZ5IGluIHlvdXIgaGFuZCBcdTIwMTQgbmVhcmx5IHRocmVlIHRpbWVzIGRlbnNlciB0aGFuIG9yZGluYXJ5IEVhcnRoIGNydXN0IG9yIEx1bmFyIGhpZ2hsYW5kIHJvY2sgKH4yLjc1IGcvY21cdTAwQjMpIScsXG4gIH0sXG4gIG5vYmxlX2dhczoge1xuICAgIGlkOiAnbm9ibGVfZ2FzJyxcbiAgICB0ZXJtOiAnTm9ibGUtR2FzIE1hc3MgU3BlY3RydW0nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBjaGVtaWNhbCBcImZpbmdlcnByaW50XCIgb2YgdHJhcHBlZCBnYXNlcyBsaWtlIEFyZ29uIChBciksIE5pdHJvZ2VuIChOKSwgYW5kIFhlbm9uIChYZSkgc2VhbGVkIGluc2lkZSB0aW55IGJ1YmJsZXMgb2YgYSBtZXRlb3JpdGUuIEhlYXRpbmcgdGhlIHNhbXBsZSB3aXRoIGEgbGFzZXIgcmVsZWFzZXMgdGhlIGdhcyBzbyBhIHNwZWN0cm9tZXRlciBjYW4gd2VpZ2ggZWFjaCBpc290b3BlLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0JlY2F1c2UgTWFycywgdGhlIE1vb24sIGFuZCB0aGUgYW5jaWVudCBTb2xhciBOZWJ1bGEgZWFjaCBoYXZlIHRvdGFsbHkgZGlmZmVyZW50IGdhcyByYXRpb3MsIG5vYmxlLWdhcyBtYXNzIHNwZWN0cm9tZXRyeSBpcyB0aGUgdWx0aW1hdGUgZm9yZW5zaWMgRE5BIHRlc3QgZm9yIGEgbWV0ZW9yaXRlXHUyMDE5cyBob21lIHdvcmxkLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfTElTVDogR2xvc3NhcnlFbnRyeVtdID0gT2JqZWN0LnZhbHVlcyhHTE9TU0FSWSk7XG4iLCAiaW1wb3J0IHsgTWV0ZW9yaXRlVHlwZUlkLCBQYXJlbnRXb3JsZElkLCBTcGVjaW1lbkRhdGEsIFNwZWN0cnVtUGVhaywgU3BlY3RydW1SZWZJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1FVEVPUklURV9UWVBFUzogeyBpZDogTWV0ZW9yaXRlVHlwZUlkOyBsYWJlbDogc3RyaW5nOyBoaW50OiBzdHJpbmcgfVtdID0gW1xuICB7IGlkOiAnY2FyYm9uYWNlb3VzX2Nob25kcml0ZScsIGxhYmVsOiAnQ2FyYm9uYWNlb3VzIENob25kcml0ZScsIGhpbnQ6ICdQcmltaXRpdmUgc3RvbmUgd2l0aCBnbGFzc3kgY2hvbmRydWxlcycgfSxcbiAgeyBpZDogJ2lyb25fY29yZScsIGxhYmVsOiAnSXJvbi1OaWNrZWwgQ29yZSAoT2N0YWhlZHJpdGUpJywgaGludDogJ1NvbGlkIG1ldGFsIHdpdGggV2lkbWFuc3RcdTAwRTR0dGVuIGJhbmRzJyB9LFxuICB7IGlkOiAnbWFydGlhbl9zbmMnLCBsYWJlbDogJ01hcnRpYW4gQmFzYWx0IChTTkMpJywgaGludDogJ1ZvbGNhbmljIHB5cm94ZW5lICsgc2hvY2tlZCBnbGFzcyBidWJibGVzJyB9LFxuICB7IGlkOiAnbHVuYXJfYW5vcnRob3NpdGUnLCBsYWJlbDogJ0x1bmFyIEFub3J0aG9zaXRlIEJyZWNjaWEnLCBoaW50OiAnU2hhdHRlcmVkIHBhbGUgZmVsZHNwYXIgaGlnaGxhbmQgcm9jaycgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBQQVJFTlRfV09STERTOiB7IGlkOiBQYXJlbnRXb3JsZElkOyBsYWJlbDogc3RyaW5nIH1bXSA9IFtcbiAgeyBpZDogJ2FzdGVyb2lkX2JlbHQnLCBsYWJlbDogJ0FzdGVyb2lkIEJlbHQnIH0sXG4gIHsgaWQ6ICdtYXJzJywgbGFiZWw6ICdNYXJzJyB9LFxuICB7IGlkOiAnbW9vbicsIGxhYmVsOiAnVGhlIE1vb24nIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUkVGRVJFTkNFX1NQRUNUUkE6IFJlY29yZDxcbiAgU3BlY3RydW1SZWZJZCxcbiAgeyBpZDogU3BlY3RydW1SZWZJZDsgbGFiZWw6IHN0cmluZzsgc2hvcnRMYWJlbDogc3RyaW5nOyBkZXNjcmlwdGlvbjogc3RyaW5nOyBwZWFrczogU3BlY3RydW1QZWFrW10gfVxuPiA9IHtcbiAgc29sYXJfbmVidWxhOiB7XG4gICAgaWQ6ICdzb2xhcl9uZWJ1bGEnLFxuICAgIGxhYmVsOiAnU29sYXIgTmVidWxhIC8gUHJpbWl0aXZlIEFzdGVyb2lkJyxcbiAgICBzaG9ydExhYmVsOiAnU29sYXIgTmVidWxhJyxcbiAgICBkZXNjcmlwdGlvbjogJ1JpY2ggaW4gcHJpbW9yZGlhbCBcdTAwQjNcdTIwNzZBciBhbmQgcGxhbmV0YXJ5IFhlbm9uIHRyYXBwZWQgNC41NiBiaWxsaW9uIHllYXJzIGFnby4nLFxuICAgIHBlYWtzOiBbXG4gICAgICB7IGxhYmVsOiAnXHUwMEIyXHUyMDcwTmUnLCB4OiAwLjE0LCBoZWlnaHQ6IDAuNDIsIGNvbG9yOiAnIzNlYzRiOCcgfSxcbiAgICAgIHsgbGFiZWw6ICdcdTAwQjNcdTIwNzZBcicsIHg6IDAuMzQsIGhlaWdodDogMC44OCwgY29sb3I6ICcjZjBiMzRiJyB9LFxuICAgICAgeyBsYWJlbDogJ1x1MjA3NFx1MjA3MEFyJywgeDogMC41NiwgaGVpZ2h0OiAwLjI4LCBjb2xvcjogJyM4YWI0ZjgnIH0sXG4gICAgICB7IGxhYmVsOiAnXHUwMEI5XHUwMEIyXHUyMDc5WGUnLCB4OiAwLjc0LCBoZWlnaHQ6IDAuNjUsIGNvbG9yOiAnI2M4OWI1NCcgfSxcbiAgICAgIHsgbGFiZWw6ICdcdTAwQjlcdTAwQjNcdTAwQjJYZScsIHg6IDAuODgsIGhlaWdodDogMC43OCwgY29sb3I6ICcjZTU4ZTczJyB9LFxuICAgIF0sXG4gIH0sXG4gIGNvc21pY19jb3JlOiB7XG4gICAgaWQ6ICdjb3NtaWNfY29yZScsXG4gICAgbGFiZWw6ICdBaXJsZXNzIENvcmUgKENvc21pYy1SYXkgU3BhbGxhdGlvbiknLFxuICAgIHNob3J0TGFiZWw6ICdBaXJsZXNzIENvcmUnLFxuICAgIGRlc2NyaXB0aW9uOiAnQWxtb3N0IG5vIHRyYXBwZWQgYXRtb3NwaGVyZTsgc2hhcnAgXHUwMEIzXHUyMDc4QXIgJiBcdTAwQjJcdTAwQjlOZSBzcGlrZXMgY3JlYXRlZCBieSBjb3NtaWMgcmF5cyBpbiBzcGFjZS4nLFxuICAgIHBlYWtzOiBbXG4gICAgICB7IGxhYmVsOiAnXHUwMEIyXHUwMEI5TmUnLCB4OiAwLjE4LCBoZWlnaHQ6IDAuNzIsIGNvbG9yOiAnIzNlYzRiOCcgfSxcbiAgICAgIHsgbGFiZWw6ICdcdTAwQjNcdTIwNzZBcicsIHg6IDAuMzQsIGhlaWdodDogMC4zMiwgY29sb3I6ICcjZjBiMzRiJyB9LFxuICAgICAgeyBsYWJlbDogJ1x1MDBCM1x1MjA3OEFyJywgeDogMC40NiwgaGVpZ2h0OiAwLjg0LCBjb2xvcjogJyM3ZGQzZmMnIH0sXG4gICAgICB7IGxhYmVsOiAnXHUyMDc0XHUyMDcwQXInLCB4OiAwLjU2LCBoZWlnaHQ6IDAuMTIsIGNvbG9yOiAnIzhhYjRmOCcgfSxcbiAgICAgIHsgbGFiZWw6ICdcdTAwQjlcdTAwQjNcdTAwQjJYZScsIHg6IDAuODgsIGhlaWdodDogMC4xNCwgY29sb3I6ICcjZTU4ZTczJyB9LFxuICAgIF0sXG4gIH0sXG4gIG1hcnNfYXRtb3NwaGVyZToge1xuICAgIGlkOiAnbWFyc19hdG1vc3BoZXJlJyxcbiAgICBsYWJlbDogJ01hcnRpYW4gQXRtb3NwaGVyZSAoVmlraW5nL0N1cmlvc2l0eSknLFxuICAgIHNob3J0TGFiZWw6ICdNYXJzIEF0bW9zLicsXG4gICAgZGVzY3JpcHRpb246ICdVbm1pc3Rha2FibGUgdG93ZXJpbmcgXHUyMDc0XHUyMDcwQXIgYW5kIFx1MDBCOVx1MDBCMlx1MjA3OVhlIHNwaWtlcyBtYXRjaGluZyBOQVNBIG1lYXN1cmVtZW50cyBvZiBNYXJzXHUyMDE5cyBhaXIhJyxcbiAgICBwZWFrczogW1xuICAgICAgeyBsYWJlbDogJ1x1MDBCMlx1MjA3ME5lJywgeDogMC4xNCwgaGVpZ2h0OiAwLjE1LCBjb2xvcjogJyMzZWM0YjgnIH0sXG4gICAgICB7IGxhYmVsOiAnXHUwMEIzXHUyMDc2QXInLCB4OiAwLjM0LCBoZWlnaHQ6IDAuMTgsIGNvbG9yOiAnI2YwYjM0YicgfSxcbiAgICAgIHsgbGFiZWw6ICdcdTIwNzRcdTIwNzBBcicsIHg6IDAuNTYsIGhlaWdodDogMC45NCwgY29sb3I6ICcjZjk3MzE2JyB9LFxuICAgICAgeyBsYWJlbDogJ1x1MDBCOVx1MDBCMlx1MjA3OVhlJywgeDogMC43NCwgaGVpZ2h0OiAwLjg2LCBjb2xvcjogJyNmNDNmNWUnIH0sXG4gICAgICB7IGxhYmVsOiAnXHUwMEI5XHUwMEIzXHUwMEIyWGUnLCB4OiAwLjg4LCBoZWlnaHQ6IDAuMzIsIGNvbG9yOiAnI2U1OGU3MycgfSxcbiAgICBdLFxuICB9LFxuICBsdW5hcl9yZWdvbGl0aDoge1xuICAgIGlkOiAnbHVuYXJfcmVnb2xpdGgnLFxuICAgIGxhYmVsOiAnTHVuYXIgUmVnb2xpdGggKFNvbGFyIFdpbmQpJyxcbiAgICBzaG9ydExhYmVsOiAnTHVuYXIgV2luZCcsXG4gICAgZGVzY3JpcHRpb246ICdQYWNrZWQgd2l0aCBsaWdodCBzb2xhci13aW5kIFx1MjA3NEhlICYgXHUwMEIyXHUyMDcwTmUgYmxhc3RlZCBkaXJlY3RseSBpbnRvIHRoZSBhaXJsZXNzIE1vb25cdTIwMTlzIHN1cmZhY2UuJyxcbiAgICBwZWFrczogW1xuICAgICAgeyBsYWJlbDogJ1x1MjA3NEhlJywgeDogMC4wOCwgaGVpZ2h0OiAwLjkyLCBjb2xvcjogJyNhN2YzZDAnIH0sXG4gICAgICB7IGxhYmVsOiAnXHUwMEIyXHUyMDcwTmUnLCB4OiAwLjIyLCBoZWlnaHQ6IDAuODUsIGNvbG9yOiAnIzNlYzRiOCcgfSxcbiAgICAgIHsgbGFiZWw6ICdcdTAwQjNcdTIwNzZBcicsIHg6IDAuMzQsIGhlaWdodDogMC40OCwgY29sb3I6ICcjZjBiMzRiJyB9LFxuICAgICAgeyBsYWJlbDogJ1x1MjA3NFx1MjA3MEFyJywgeDogMC41NiwgaGVpZ2h0OiAwLjI0LCBjb2xvcjogJyM4YWI0ZjgnIH0sXG4gICAgICB7IGxhYmVsOiAnXHUwMEI5XHUwMEIzXHUwMEIyWGUnLCB4OiAwLjg4LCBoZWlnaHQ6IDAuMTIsIGNvbG9yOiAnI2U1OGU3MycgfSxcbiAgICBdLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNQRUNJTUVOUzogU3BlY2ltZW5EYXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ2FsaDAxJyxcbiAgICBjb2RlOiAnQUxILTAxJyxcbiAgICBmaW5kTG9jYXRpb246ICdBbGxhbiBIaWxscyBCbHVlIEljZSBGaWVsZCwgQW50YXJjdGljYScsXG4gICAgZmllbGREZXNjcmlwdGlvbjpcbiAgICAgICdEYXJrIGNoYXJjb2FsIHN0b25lIHdpdGggYSBzbW9vdGggbWF0dGUgYmxhY2sgZnVzaW9uIGNydXN0IGFuZCB0aW55IHBhbGUgc3BlY2tsZXMgcGVla2luZyBmcm9tIGEgY2hpcHBlZCBlZGdlLicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3NwZWNfY2hvbmRyaXRlLnBuZycsXG4gICAgdGhpblNlY3Rpb25QYXRoOiAnYXNzZXRzL3RleHR1cmVzL3RoaW5fY2hvbmRyaXRlLnBuZycsXG4gICAgY29ycmVjdFR5cGU6ICdjYXJib25hY2VvdXNfY2hvbmRyaXRlJyxcbiAgICBjb3JyZWN0V29ybGQ6ICdhc3Rlcm9pZF9iZWx0JyxcbiAgICBtdXNldW1UaXRsZTogJ0FMSC0wMSBcdTIwMjIgQ2FyYm9uYWNlb3VzIENob25kcml0ZScsXG4gICAgYWdlTGFiZWw6ICdBZ2U6IDQuNTY3IEJpbGxpb24gWWVhcnMgKE9sZGVyIHRoYW4gRWFydGgpJyxcbiAgICBvcmlnaW5TdG9yeTpcbiAgICAgICdBTEgtMDEgaXMgYW4gdW50b3VjaGVkIHJlbGljIGZyb20gdGhlIEFzdGVyb2lkIEJlbHQgXHUyMDE0IGEgY29zbWljIHRpbWUgY2Fwc3VsZSBhc3NlbWJsZWQgZnJvbSBob3QgZ2xhc3N5IGRyb3BsZXRzIChjaG9uZHJ1bGVzKSBhbmQgY2FyYm9uLXJpY2ggZHVzdCBiZWZvcmUgYW55IHBsYW5ldCBmaW5pc2hlZCBmb3JtaW5nLicsXG4gICAgcmVhbFdvcmxkVGFrZWF3YXk6XG4gICAgICAnUmVhbCBjYXJib25hY2VvdXMgY2hvbmRyaXRlcyBsaWtlIE11cmNoaXNvbiBldmVuIGNvbnRhaW4gb3JnYW5pYyBhbWlubyBhY2lkcyBhbmQgYW5jaWVudCB3YXRlci1iZWFyaW5nIGNsYXlzLCBzaG93aW5nIGhvdyBhc3Rlcm9pZHMgaGVscGVkIGRlbGl2ZXIgdGhlIGluZ3JlZGllbnRzIG9mIGxpZmUgdG8geW91bmcgRWFydGguJyxcbiAgICBtaWNyb3Njb3BlVGFyZ2V0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3QxJyxcbiAgICAgICAgbGFiZWw6ICdCYXJyZWQtT2xpdmluZSBDaG9uZHJ1bGUnLFxuICAgICAgICBueDogMC42MSxcbiAgICAgICAgbnk6IDAuMTcsXG4gICAgICAgIHJhZGl1czogMC4wOSxcbiAgICAgICAgbm90ZTogJ1JvdW5kIGdsYXNzeSBkcm9wbGV0IGNyeXN0YWxsaXplZCBpbiB6ZXJvIGdyYXZpdHkgNC41NiBiaWxsaW9uIHllYXJzIGFnbyEnLFxuICAgICAgICBnbG9zc2FyeUlkOiAnY2hvbmRydWxlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDInLFxuICAgICAgICBsYWJlbDogJ0NhbGNpdW0tQWx1bWludW0gSW5jbHVzaW9uIChDQUkpJyxcbiAgICAgICAgbng6IDAuMjcsXG4gICAgICAgIG55OiAwLjM2LFxuICAgICAgICByYWRpdXM6IDAuMDgsXG4gICAgICAgIG5vdGU6ICdCcmlnaHQgaXZvcnkgbWluZXJhbCBzcGVjayBcdTIwMTQgdGhlIG9sZGVzdCBzb2xpZCBtYXR0ZXIgaW4gb3VyIFNvbGFyIFN5c3RlbS4nLFxuICAgICAgICBnbG9zc2FyeUlkOiAnY2FpJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDMnLFxuICAgICAgICBsYWJlbDogJ0FtYmVyIENvbmNlbnRyaWMgQ2hvbmRydWxlJyxcbiAgICAgICAgbng6IDAuMzQsXG4gICAgICAgIG55OiAwLjcyLFxuICAgICAgICByYWRpdXM6IDAuMDksXG4gICAgICAgIG5vdGU6ICdDbGFzc2ljIHNwaGVyaWNhbCBjaG9uZHJ1bGUgcmltbWVkIGJ5IGRhcmsgY2FyYm9uLXJpY2ggbmVidWxhIGR1c3QuJyxcbiAgICAgICAgZ2xvc3NhcnlJZDogJ2Nob25kcnVsZScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWljcm9zY29wZVN1bW1hcnk6ICdEYXJrIGNhcmJvbiBtYXRyaXggcGFja2VkIHdpdGggZ2xhc3N5IGNob25kcnVsZXMgJiB3aGl0ZSBDQUlzLicsXG4gICAgbWFnbmV0aXNtTVQ6IDI0LFxuICAgIG1hZ25ldGlzbUNhdGVnb3J5OiAnTW9kZXJhdGUnLFxuICAgIG1hZ25ldGlzbVN1bW1hcnk6ICcyNCBtVCAoTW9kZXJhdGUpIFx1MjAxNCB0aW55IHNjYXR0ZXJlZCBmbGVja3Mgb2Ygbmlja2VsLWlyb24gbWV0YWwuJyxcbiAgICBtYXNzR3JhbXM6IDg1LjUsXG4gICAgdm9sdW1lQ20zOiAzMC4wLFxuICAgIGRlbnNpdHlHY20zOiAyLjg1LFxuICAgIGRlbnNpdHlTdW1tYXJ5OiAnMi44NSBnL2NtXHUwMEIzIFx1MjAxNCBsaWdodHdlaWdodCwgc2xpZ2h0bHkgcG9yb3VzIHByaW1pdGl2ZSBzcGFjZSBzdG9uZS4nLFxuICAgIGNvcnJlY3RTcGVjdHJ1bVJlZjogJ3NvbGFyX25lYnVsYScsXG4gICAgc3BlY3RydW1QZWFrczogUkVGRVJFTkNFX1NQRUNUUkEuc29sYXJfbmVidWxhLnBlYWtzLFxuICAgIHNwZWN0cnVtU3VtbWFyeTogJ01hdGNoZXMgU29sYXIgTmVidWxhIChoaWdoIHByaW1vcmRpYWwgXHUwMEIzXHUyMDc2QXIgJiBwbGFuZXRhcnkgWGUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dpYjA0JyxcbiAgICBjb2RlOiAnR0lCLTA0JyxcbiAgICBmaW5kTG9jYXRpb246ICdHcm9zdmVub3IgTW91bnRhaW5zIEljZSBTaGVldCwgQW50YXJjdGljYScsXG4gICAgZmllbGREZXNjcmlwdGlvbjpcbiAgICAgICdVbnVzdWFsbHkgaGVhdnkgc2lsdmVyLWJyb256ZSBtZXRhbGxpYyBtYXNzIHNjdWxwdGVkIHdpdGggdGh1bWJwcmludC1saWtlIGhvbGxvd3MgKHJlZ21hZ2x5cHRzKSBmcm9tIGJsYXppbmcgdGhyb3VnaCBFYXJ0aFx1MjAxOXMgc2t5LicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3NwZWNfaXJvbi5wbmcnLFxuICAgIHRoaW5TZWN0aW9uUGF0aDogJ2Fzc2V0cy90ZXh0dXJlcy90aGluX2lyb24ucG5nJyxcbiAgICBjb3JyZWN0VHlwZTogJ2lyb25fY29yZScsXG4gICAgY29ycmVjdFdvcmxkOiAnYXN0ZXJvaWRfYmVsdCcsXG4gICAgbXVzZXVtVGl0bGU6ICdHSUItMDQgXHUyMDIyIE9jdGFoZWRyaXRlIElyb24tTmlja2VsIENvcmUnLFxuICAgIGFnZUxhYmVsOiAnQWdlOiB+NC41NSBCaWxsaW9uIFllYXJzIChTaGF0dGVyZWQgUHJvdG9wbGFuZXQgQ29yZSknLFxuICAgIG9yaWdpblN0b3J5OlxuICAgICAgJ0dJQi0wNCB3YXMgb25jZSB0aGUgbW9sdGVuIG1ldGFsbGljIGhlYXJ0IG9mIGEgc21hbGwgcGxhbmV0IGluIHRoZSBBc3Rlcm9pZCBCZWx0LiBBZnRlciBjb29saW5nIGZvciBtaWxsaW9ucyBvZiB5ZWFycywgYSBjb2xvc3NhbCBjb2xsaXNpb24gc2hhdHRlcmVkIHRoZSB3b3JsZCBhbmQgZmx1bmcgaXRzIGlyb24gY29yZSBpbnRvIHNwYWNlLicsXG4gICAgcmVhbFdvcmxkVGFrZWF3YXk6XG4gICAgICAnU3R1ZHlpbmcgaXJvbiBtZXRlb3JpdGVzIGlzIHRoZSBjbG9zZXN0IGh1bWFucyBjYW4gZ2V0IHRvIGhvbGRpbmcgYSBwbGFuZXRcdTIwMTlzIGNvcmUgXHUyMDE0IGxpa2UgdGhlIGluYWNjZXNzaWJsZSBpcm9uIGhlYXJ0IGRlZXAgYmVuZWF0aCBFYXJ0aFx1MjAxOXMgb3duIG1hbnRsZSEnLFxuICAgIG1pY3Jvc2NvcGVUYXJnZXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnaTEnLFxuICAgICAgICBsYWJlbDogJ0thbWFjaXRlIElyb24tTmlja2VsIEJhbmQnLFxuICAgICAgICBueDogMC4zMSxcbiAgICAgICAgbnk6IDAuMjgsXG4gICAgICAgIHJhZGl1czogMC4wOSxcbiAgICAgICAgbm90ZTogJ0Jyb2FkIGxvdy1uaWNrZWwgaXJvbiBjcnlzdGFsIGJhbmQgaW50ZXJzZWN0aW5nIGF0IHNoYXJwIGdlb21ldHJpYyBhbmdsZXMuJyxcbiAgICAgICAgZ2xvc3NhcnlJZDogJ3dpZG1hbnN0YXR0ZW4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpMicsXG4gICAgICAgIGxhYmVsOiAnV2lkbWFuc3RcdTAwRTR0dGVuIExhdHRpY2UgSnVuY3Rpb24nLFxuICAgICAgICBueDogMC42NixcbiAgICAgICAgbnk6IDAuNDYsXG4gICAgICAgIHJhZGl1czogMC4wOSxcbiAgICAgICAgbm90ZTogJ0ludGVybG9ja2luZyBvY3RhaGVkcmFsIGNyeXN0YWwgZ3JpZCB0aGF0IHJlcXVpcmVkIG1pbGxpb25zIG9mIHllYXJzIHRvIGNvb2whJyxcbiAgICAgICAgZ2xvc3NhcnlJZDogJ3dpZG1hbnN0YXR0ZW4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpMycsXG4gICAgICAgIGxhYmVsOiAnVGFlbml0ZSBIaWdoLU5pY2tlbCBSaW0nLFxuICAgICAgICBueDogMC40NCxcbiAgICAgICAgbnk6IDAuNzQsXG4gICAgICAgIHJhZGl1czogMC4wOSxcbiAgICAgICAgbm90ZTogJ0JyaWdodCBzaWx2ZXJ5IGhpZ2gtbmlja2VsIHJpYmJvbiBib3JkZXJpbmcgdGhlIGthbWFjaXRlIHBsYXRlcy4nLFxuICAgICAgICBnbG9zc2FyeUlkOiAnd2lkbWFuc3RhdHRlbicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWljcm9zY29wZVN1bW1hcnk6ICdDcmlzcy1jcm9zc2luZyBnZW9tZXRyaWMgV2lkbWFuc3RcdTAwRTR0dGVuIGlyb24tbmlja2VsIGNyeXN0YWwgYmFuZHMuJyxcbiAgICBtYWduZXRpc21NVDogOTIsXG4gICAgbWFnbmV0aXNtQ2F0ZWdvcnk6ICdWZXJ5IEhpZ2gnLFxuICAgIG1hZ25ldGlzbVN1bW1hcnk6ICc5MiBtVCAoVmVyeSBIaWdoKSBcdTIwMTQgc25hcHMgc3Ryb25nbHkgdG8gYSBtYWduZXQhIE5lYXJseSBwdXJlIGlyb24tbmlja2VsLicsXG4gICAgbWFzc0dyYW1zOiAyMzQuMCxcbiAgICB2b2x1bWVDbTM6IDMwLjAsXG4gICAgZGVuc2l0eUdjbTM6IDcuOCxcbiAgICBkZW5zaXR5U3VtbWFyeTogJzcuODAgZy9jbVx1MDBCMyBcdTIwMTQgdWx0cmEtZGVuc2Ugc29saWQgaXJvbi1uaWNrZWwgbWV0YWwgYWxsb3kuJyxcbiAgICBjb3JyZWN0U3BlY3RydW1SZWY6ICdjb3NtaWNfY29yZScsXG4gICAgc3BlY3RydW1QZWFrczogUkVGRVJFTkNFX1NQRUNUUkEuY29zbWljX2NvcmUucGVha3MsXG4gICAgc3BlY3RydW1TdW1tYXJ5OiAnTWF0Y2hlcyBBaXJsZXNzIENvcmUgKGNvc21pYy1yYXkgXHUwMEIzXHUyMDc4QXIgJiBcdTAwQjJcdTAwQjlOZSBzcGFsbGF0aW9uIHNwaWtlcykuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWV0NzknLFxuICAgIGNvZGU6ICdFRVQtNzknLFxuICAgIGZpbmRMb2NhdGlvbjogJ0VsZXBoYW50IE1vcmFpbmUsIEFudGFyY3RpY2EnLFxuICAgIGZpZWxkRGVzY3JpcHRpb246XG4gICAgICAnT2xpdmUtZ3JheSB2b2xjYW5pYyBjcnlzdGFsbGluZSBzdG9uZSB3cmFwcGVkIGluIGEgZ2xvc3N5IGJsYWNrIGZ1c2lvbiBjcnVzdCBhbmQgbGFjZWQgd2l0aCBkYXJrIGdsYXNzeSBzaG9jayB2ZWlucy4nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9zcGVjX21hcnRpYW4ucG5nJyxcbiAgICB0aGluU2VjdGlvblBhdGg6ICdhc3NldHMvdGV4dHVyZXMvdGhpbl9tYXJ0aWFuLnBuZycsXG4gICAgY29ycmVjdFR5cGU6ICdtYXJ0aWFuX3NuYycsXG4gICAgY29ycmVjdFdvcmxkOiAnbWFycycsXG4gICAgbXVzZXVtVGl0bGU6ICdFRVQtNzkgXHUyMDIyIFNoZXJnb3R0aXRlIE1hcnRpYW4gQmFzYWx0IChTTkMpJyxcbiAgICBhZ2VMYWJlbDogJ0FnZTogfjE4MCBNaWxsaW9uIFllYXJzIChZb3VuZyBNYXJ0aWFuIFZvbGNhbm8pJyxcbiAgICBvcmlnaW5TdG9yeTpcbiAgICAgICdFRVQtNzkgZXJ1cHRlZCBmcm9tIGEgbWFzc2l2ZSB2b2xjYW5vIG9uIE1hcnMuIE1pbGxpb25zIG9mIHllYXJzIGxhdGVyLCBhIGdpYW50IGFzdGVyb2lkIHNsYW1tZWQgaW50byB0aGUgUmVkIFBsYW5ldCwgbWVsdGluZyBzaG9jay1nbGFzcyB2ZWlucyB0aGF0IHNlYWxlZCB0aW55IGJ1YmJsZXMgb2YgTWFydGlhbiBhaXIgaW5zaWRlIGJlZm9yZSBsYXVuY2hpbmcgdGhlIHJvY2sgdG8gRWFydGghJyxcbiAgICByZWFsV29ybGRUYWtlYXdheTpcbiAgICAgICdPdXQgb2Ygb3ZlciA3MCwwMDAgbWV0ZW9yaXRlcyBmb3VuZCBvbiBFYXJ0aCwgZmV3ZXIgdGhhbiA0MDAgY29tZSBmcm9tIE1hcnMgXHUyMDE0IG1ha2luZyBBbnRhcmN0aWMgTWFydGlhbiByb2NrcyBwcmljZWxlc3MgZnJlZSBzYW1wbGUtcmV0dXJuIG1pc3Npb25zLicsXG4gICAgbWljcm9zY29wZVRhcmdldHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMScsXG4gICAgICAgIGxhYmVsOiAnVm9sY2FuaWMgUHlyb3hlbmUgQ3J5c3RhbCBMYXRoJyxcbiAgICAgICAgbng6IDAuNDQsXG4gICAgICAgIG55OiAwLjI1LFxuICAgICAgICByYWRpdXM6IDAuMDksXG4gICAgICAgIG5vdGU6ICdFbG9uZ2F0ZWQgbGF2YS1jb29sZWQgY3J5c3RhbCBnbG93aW5nIGJyaWdodCB0ZWFsIGFuZCBnb2xkIHVuZGVyIHBvbGFyaXplZCBsaWdodC4nLFxuICAgICAgICBnbG9zc2FyeUlkOiAnc25jX21hcnRpYW4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMicsXG4gICAgICAgIGxhYmVsOiAnU2hvY2stTWVsdCBNYXNrZWx5bml0ZSBWZWluJyxcbiAgICAgICAgbng6IDAuMjksXG4gICAgICAgIG55OiAwLjU2LFxuICAgICAgICByYWRpdXM6IDAuMDksXG4gICAgICAgIG5vdGU6ICdEYXJrIGdsYXNzIGZvcm1lZCBpbiBhIHNwbGl0IHNlY29uZCBieSB0aGUgZXh0cmVtZSBzaG9jayBvZiBibGFzdGluZyBvZmYgTWFycy4nLFxuICAgICAgICBnbG9zc2FyeUlkOiAnc25jX21hcnRpYW4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMycsXG4gICAgICAgIGxhYmVsOiAnVHJhcHBlZC1HYXMgTWljcm8tVmVzaWNsZScsXG4gICAgICAgIG54OiAwLjY3LFxuICAgICAgICBueTogMC42OSxcbiAgICAgICAgcmFkaXVzOiAwLjA5LFxuICAgICAgICBub3RlOiAnVGlueSBzZWFsZWQgZ2FzIHBvY2tldCBpbnNpZGUgc2hvY2sgZ2xhc3MgXHUyMDE0IHJlYWR5IGZvciB0aGUgTm9ibGUtR2FzIFNwZWN0cm9tZXRlciEnLFxuICAgICAgICBnbG9zc2FyeUlkOiAnbm9ibGVfZ2FzJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBtaWNyb3Njb3BlU3VtbWFyeTogJ1ZvbGNhbmljIHB5cm94ZW5lIGJhc2FsdCBjdXQgYnkgZGFyayBzaG9jay1nbGFzcyB2ZWlucyAmIGdhcyBidWJibGVzLicsXG4gICAgbWFnbmV0aXNtTVQ6IDYsXG4gICAgbWFnbmV0aXNtQ2F0ZWdvcnk6ICdMb3cnLFxuICAgIG1hZ25ldGlzbVN1bW1hcnk6ICc2IG1UIChMb3cpIFx1MjAxNCBvbmx5IHRyYWNlIHZvbGNhbmljIGlyb24gb3hpZGUgKG5vIGZyZWUgbWV0YWwpLicsXG4gICAgbWFzc0dyYW1zOiA5OS4wLFxuICAgIHZvbHVtZUNtMzogMzAuMCxcbiAgICBkZW5zaXR5R2NtMzogMy4zLFxuICAgIGRlbnNpdHlTdW1tYXJ5OiAnMy4zMCBnL2NtXHUwMEIzIFx1MjAxNCBjbGFzc2ljIGRlbnNlIHZvbGNhbmljIGJhc2FsdCByb2NrLicsXG4gICAgY29ycmVjdFNwZWN0cnVtUmVmOiAnbWFyc19hdG1vc3BoZXJlJyxcbiAgICBzcGVjdHJ1bVBlYWtzOiBSRUZFUkVOQ0VfU1BFQ1RSQS5tYXJzX2F0bW9zcGhlcmUucGVha3MsXG4gICAgc3BlY3RydW1TdW1tYXJ5OiAnRXhhY3QgbWF0Y2ggdG8gTWFydGlhbiBBdG1vc3BoZXJlICh0b3dlcmluZyBcdTIwNzRcdTIwNzBBciAmIFx1MDBCOVx1MDBCMlx1MjA3OVhlIHBlYWtzISkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAneW10ODInLFxuICAgIGNvZGU6ICdZTVQtODInLFxuICAgIGZpbmRMb2NhdGlvbjogJ1lhbWF0byBNb3VudGFpbnMgSWNlIEZpZWxkLCBBbnRhcmN0aWNhJyxcbiAgICBmaWVsZERlc2NyaXB0aW9uOlxuICAgICAgJ1BhbGUgYXNoLWdyYXkgYW5kIGNoYWxreS13aGl0ZSBzcGVja2xlZCByb2NrIG1hZGUgb2YgYW5ndWxhciBsaWdodCBjbGFzdHMgd2VsZGVkIGludG8gYSBkYXJrZXIgZ3JheSBtYXRyaXguJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvc3BlY19sdW5hci5wbmcnLFxuICAgIHRoaW5TZWN0aW9uUGF0aDogJ2Fzc2V0cy90ZXh0dXJlcy90aGluX2x1bmFyLnBuZycsXG4gICAgY29ycmVjdFR5cGU6ICdsdW5hcl9hbm9ydGhvc2l0ZScsXG4gICAgY29ycmVjdFdvcmxkOiAnbW9vbicsXG4gICAgbXVzZXVtVGl0bGU6ICdZTVQtODIgXHUyMDIyIEx1bmFyIEhpZ2hsYW5kIEFub3J0aG9zaXRlIEJyZWNjaWEnLFxuICAgIGFnZUxhYmVsOiAnQWdlOiB+NC40IEJpbGxpb24gWWVhcnMgKEFuY2llbnQgTHVuYXIgQ3J1c3QpJyxcbiAgICBvcmlnaW5TdG9yeTpcbiAgICAgICdZTVQtODIgd2FzIGNoaXBwZWQgZnJvbSB0aGUgYnJpZ2h0LCBoZWF2aWx5IGNyYXRlcmVkIGhpZ2hsYW5kcyBvZiB0aGUgTW9vbi4gQmlsbGlvbnMgb2YgeWVhcnMgb2YgaW1wYWN0cyBzaGF0dGVyZWQgaXRzIHBhbGUgZmVsZHNwYXIgY3J1c3QgYW5kIHdlbGRlZCBpdCBpbnRvIGEgYnJlY2NpYSBzb2FrZWQgaW4gc29sYXIgd2luZC4nLFxuICAgIHJlYWxXb3JsZFRha2Vhd2F5OlxuICAgICAgJ0NvbXBhcmluZyBBbnRhcmN0aWMgbHVuYXIgbWV0ZW9yaXRlcyB3aXRoIEFwb2xsbyBNb29uIHJvY2tzIHByb3ZlZCB0aGV5IGNhbWUgZnJvbSB0aGUgZmFyIHNpZGUgb2YgdGhlIE1vb24gXHUyMDE0IHBsYWNlcyBhc3Ryb25hdXRzIGhhdmUgbmV2ZXIgZXZlbiB2aXNpdGVkIHlldCEnLFxuICAgIG1pY3Jvc2NvcGVUYXJnZXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDEnLFxuICAgICAgICBsYWJlbDogJ1N0cmlwZWQgUGxhZ2lvY2xhc2UgQ2xhc3QnLFxuICAgICAgICBueDogMC42NCxcbiAgICAgICAgbnk6IDAuMjUsXG4gICAgICAgIHJhZGl1czogMC4wOSxcbiAgICAgICAgbm90ZTogJ1BhbGUgY2FsY2l1bS1yaWNoIGZlbGRzcGFyIGNyeXN0YWwgd2l0aCBjbGFzc2ljIHplYnJhLWxpa2UgdHdpbm5pbmcgc3RyaXBlcy4nLFxuICAgICAgICBnbG9zc2FyeUlkOiAnYW5vcnRob3NpdGUnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMicsXG4gICAgICAgIGxhYmVsOiAnU2hhdHRlcmVkIEhpZ2hsYW5kIEZyYWdtZW50JyxcbiAgICAgICAgbng6IDAuMzYsXG4gICAgICAgIG55OiAwLjQ1LFxuICAgICAgICByYWRpdXM6IDAuMDksXG4gICAgICAgIG5vdGU6ICdBbmd1bGFyIHdoaXRlIHJvY2sgY2h1bmsgZnJhY3R1cmVkIGJ5IGFuY2llbnQgTW9vbi1jcmF0ZXJpbmcgaW1wYWN0cy4nLFxuICAgICAgICBnbG9zc2FyeUlkOiAnYW5vcnRob3NpdGUnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMycsXG4gICAgICAgIGxhYmVsOiAnSW1wYWN0LU1lbHQgQnJlY2NpYSBNYXRyaXgnLFxuICAgICAgICBueDogMC41MixcbiAgICAgICAgbnk6IDAuNzIsXG4gICAgICAgIHJhZGl1czogMC4wOSxcbiAgICAgICAgbm90ZTogJ0ZpbmUtZ3JhaW5lZCBkYXJrIGdyYXkgbWVsdGVkIGR1c3QgZ2x1aW5nIHRoZSBoaWdobGFuZCBmcmFnbWVudHMgdG9nZXRoZXIuJyxcbiAgICAgICAgZ2xvc3NhcnlJZDogJ2Fub3J0aG9zaXRlJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBtaWNyb3Njb3BlU3VtbWFyeTogJ0FuZ3VsYXIgcGFsZSBzdHJpcGVkIHBsYWdpb2NsYXNlIGZlbGRzcGFyIGNsYXN0cyBpbiBpbXBhY3QgYnJlY2NpYS4nLFxuICAgIG1hZ25ldGlzbU1UOiAxLjUsXG4gICAgbWFnbmV0aXNtQ2F0ZWdvcnk6ICdOb25lIC8gVHJhY2UnLFxuICAgIG1hZ25ldGlzbVN1bW1hcnk6ICcxLjUgbVQgKE5vbmUgLyBUcmFjZSkgXHUyMDE0IHZpcnR1YWxseSBub24tbWFnbmV0aWMgaGlnaGxhbmQgc2lsaWNhdGUuJyxcbiAgICBtYXNzR3JhbXM6IDgyLjUsXG4gICAgdm9sdW1lQ20zOiAzMC4wLFxuICAgIGRlbnNpdHlHY20zOiAyLjc1LFxuICAgIGRlbnNpdHlTdW1tYXJ5OiAnMi43NSBnL2NtXHUwMEIzIFx1MjAxNCBsaWdodCBmZWxkc3BhciBjcnVzdCBtYXRjaGluZyBBcG9sbG8gTW9vbiByb2Nrcy4nLFxuICAgIGNvcnJlY3RTcGVjdHJ1bVJlZjogJ2x1bmFyX3JlZ29saXRoJyxcbiAgICBzcGVjdHJ1bVBlYWtzOiBSRUZFUkVOQ0VfU1BFQ1RSQS5sdW5hcl9yZWdvbGl0aC5wZWFrcyxcbiAgICBzcGVjdHJ1bVN1bW1hcnk6ICdNYXRjaGVzIEx1bmFyIFJlZ29saXRoIChzb2xhci13aW5kIGltcGxhbnRlZCBcdTIwNzRIZSAmIFx1MDBCMlx1MjA3ME5lKS4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNwZWNpbWVuQnlJZChpZDogc3RyaW5nKTogU3BlY2ltZW5EYXRhIHtcbiAgcmV0dXJuIFNQRUNJTUVOUy5maW5kKChzKSA9PiBzLmlkID09PSBpZCkgPz8gU1BFQ0lNRU5TWzBdO1xufVxuIiwgImltcG9ydCB7IFNwZWNpbWVuUHJvZ3Jlc3MsIFRvb2xJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBUdXRvcmlhbFN0ZXBJbmZvIHtcbiAgc3RlcEluZGV4OiBudW1iZXI7XG4gIHRvdGFsU3RlcHM6IG51bWJlcjtcbiAgaGlnaGxpZ2h0VG9vbD86IFRvb2xJZDtcbiAgaGlnaGxpZ2h0Q2xhc3NpZnk/OiBib29sZWFuO1xuICBtZXNzYWdlOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUdXRvcmlhbFN0ZXAoXG4gIHNwZWNpbWVuSWQ6IHN0cmluZyxcbiAgYWN0aXZlVG9vbDogVG9vbElkLFxuICBwcm9ncmVzczogU3BlY2ltZW5Qcm9ncmVzcyxcbiAgdHV0b3JpYWxEb25lOiBib29sZWFuXG4pOiBUdXRvcmlhbFN0ZXBJbmZvIHwgbnVsbCB7XG4gIGlmICh0dXRvcmlhbERvbmUgfHwgc3BlY2ltZW5JZCAhPT0gJ2FsaDAxJyB8fCBwcm9ncmVzcy5jbGFzc2lmaWVkKSB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBpZiAoIXByb2dyZXNzLm1pY3Jvc2NvcGVEb25lKSB7XG4gICAgaWYgKGFjdGl2ZVRvb2wgIT09ICdtaWNyb3Njb3BlJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc3RlcEluZGV4OiAxLFxuICAgICAgICB0b3RhbFN0ZXBzOiA1LFxuICAgICAgICBoaWdobGlnaHRUb29sOiAnbWljcm9zY29wZScsXG4gICAgICAgIG1lc3NhZ2U6ICdTZWxlY3QgMS4gTWljcm9zY29wZSB0byBpbnNwZWN0IHRoZSBwYXBlci10aGluIHNsaWNlIG9mIEFMSC0wMS4nLFxuICAgICAgfTtcbiAgICB9XG4gICAgY29uc3QgZm91bmQgPSBwcm9ncmVzcy50YWdnZWRUYXJnZXRJZHMubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzdGVwSW5kZXg6IDEsXG4gICAgICB0b3RhbFN0ZXBzOiA1LFxuICAgICAgaGlnaGxpZ2h0VG9vbDogJ21pY3Jvc2NvcGUnLFxuICAgICAgbWVzc2FnZTogYERyYWcgdG8gc2NhbiB0aGUgdGhpbiBzZWN0aW9uICYgY2xpY2sgdGhlIGdsb3dpbmcgcmluZ3MgdG8gdGFnIDMgbWljcm8taW5jbHVzaW9ucyAoJHtmb3VuZH0vMyBmb3VuZCkuIFRyeSB0b2dnbGluZyBQb2xhcml6ZWQgTGlnaHQgKFhQTCkhYCxcbiAgICB9O1xuICB9XG5cbiAgaWYgKCFwcm9ncmVzcy5tYWduZXRpc21Eb25lKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN0ZXBJbmRleDogMixcbiAgICAgIHRvdGFsU3RlcHM6IDUsXG4gICAgICBoaWdobGlnaHRUb29sOiAnbWFnbmV0aXNtJyxcbiAgICAgIG1lc3NhZ2U6XG4gICAgICAgIGFjdGl2ZVRvb2wgPT09ICdtYWduZXRpc20nXG4gICAgICAgICAgPyAnRHJhZyB0aGUgbmVvZHltaXVtIG1hZ25ldCBjbG9zZSB0byBBTEgtMDEgKG9yIGNsaWNrIFwiUnVuIE1hZ25ldGljIFRlc3RcIikgdG8gbWVhc3VyZSBpdHMgcHVsbCEnXG4gICAgICAgICAgOiAnR3JlYXQgZXllISBOZXh0LCBvcGVuIDIuIE1hZ25ldGlzbSB0byB0ZXN0IGhvdyBtdWNoIG1ldGFsIGlzIGhpZGRlbiBpbnNpZGUgQUxILTAxLicsXG4gICAgfTtcbiAgfVxuXG4gIGlmICghcHJvZ3Jlc3MuZGVuc2l0eURvbmUpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc3RlcEluZGV4OiAzLFxuICAgICAgdG90YWxTdGVwczogNSxcbiAgICAgIGhpZ2hsaWdodFRvb2w6ICdkZW5zaXR5JyxcbiAgICAgIG1lc3NhZ2U6XG4gICAgICAgIGFjdGl2ZVRvb2wgPT09ICdkZW5zaXR5J1xuICAgICAgICAgID8gJ0NsaWNrIFwiMS4gV2VpZ2ggU3BlY2ltZW5cIiBvbiB0aGUgYnJhc3Mgc2NhbGUsIHRoZW4gXCIyLiBTdWJtZXJnZSBpbiBXYXRlclwiIHRvIGNvbXB1dGUgaXRzIGRlbnNpdHkhJ1xuICAgICAgICAgIDogJ05pY2UgcmVhZGluZyEgTm93IG9wZW4gMy4gRGVuc2l0eSB0byB3ZWlnaCBBTEgtMDEgYW5kIG1lYXN1cmUgaXRzIHdhdGVyIGRpc3BsYWNlbWVudC4nLFxuICAgIH07XG4gIH1cblxuICBpZiAoIXByb2dyZXNzLnNwZWN0cm9tZXRlckRvbmUpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc3RlcEluZGV4OiA0LFxuICAgICAgdG90YWxTdGVwczogNSxcbiAgICAgIGhpZ2hsaWdodFRvb2w6ICdzcGVjdHJvbWV0ZXInLFxuICAgICAgbWVzc2FnZTpcbiAgICAgICAgYWN0aXZlVG9vbCA9PT0gJ3NwZWN0cm9tZXRlcidcbiAgICAgICAgICA/ICdDbGljayBcIkZpcmUgRXh0cmFjdGlvbiBMYXNlclwiLCB0aGVuIGNvbXBhcmUgcmVmZXJlbmNlIHdvcmxkcyBiZWxvdyBhbmQgY2xpY2sgXCJMb2cgTWF0Y2hpbmcgV29ybGRcIiEnXG4gICAgICAgICAgOiAnQWxtb3N0IGRvbmUhIE9wZW4gNC4gR2FzIFNwZWMgdG8gYW5hbHl6ZSB0cmFwcGVkIGFuY2llbnQgZ2FzIGJ1YmJsZXMgaW5zaWRlIEFMSC0wMS4nLFxuICAgIH07XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHN0ZXBJbmRleDogNSxcbiAgICB0b3RhbFN0ZXBzOiA1LFxuICAgIGhpZ2hsaWdodENsYXNzaWZ5OiB0cnVlLFxuICAgIG1lc3NhZ2U6XG4gICAgICAnQWxsIDQgbGFiIGNsdWVzIGxvZ2dlZCBpbiB5b3VyIEpvdXJuYWwhIENsaWNrIFwiQ2xhc3NpZnkgJiBQdWJsaXNoIFJlcG9ydFwiIHRvIHRyYWNlIEFMSC0wMSB0byBpdHMgcGFyZW50IHdvcmxkLicsXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgU3BlY2ltZW5EYXRhLCBTcGVjaW1lblByb2dyZXNzIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgdHlwZSBEZW5zaXR5UGhhc2UgPSAnaWRsZScgfCAnd2VpZ2hlZCcgfCAnc3VibWVyZ2VkJztcblxuZXhwb3J0IGludGVyZmFjZSBEZW5zaXR5U3RhdGUge1xuICBwaGFzZTogRGVuc2l0eVBoYXNlO1xuICBhbmltUHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMSB0cmFuc2l0aW9uIGZvciBjdXJyZW50IHBoYXNlXG4gIHdhdGVyTGV2ZWxNbDogbnVtYmVyOyAvLyBhbmltYXRlcyAxMDAgLT4gMTAwICsgdm9sdW1lQ20zXG4gIGJ1YmJsZXM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgc3BlZWQ6IG51bWJlciB9W107XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZW5zaXR5U3RhdGUoYWxyZWFkeURvbmU6IGJvb2xlYW4sIHNwZWNpbWVuOiBTcGVjaW1lbkRhdGEpOiBEZW5zaXR5U3RhdGUge1xuICByZXR1cm4ge1xuICAgIHBoYXNlOiBhbHJlYWR5RG9uZSA/ICdzdWJtZXJnZWQnIDogJ2lkbGUnLFxuICAgIGFuaW1Qcm9ncmVzczogYWxyZWFkeURvbmUgPyAxIDogMCxcbiAgICB3YXRlckxldmVsTWw6IGFscmVhZHlEb25lID8gMTAwICsgc3BlY2ltZW4udm9sdW1lQ20zIDogMTAwLFxuICAgIGJ1YmJsZXM6IFtdLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlcldlaWdoKHN0YXRlOiBEZW5zaXR5U3RhdGUpOiBib29sZWFuIHtcbiAgaWYgKHN0YXRlLnBoYXNlID09PSAnaWRsZScpIHtcbiAgICBzdGF0ZS5waGFzZSA9ICd3ZWlnaGVkJztcbiAgICBzdGF0ZS5hbmltUHJvZ3Jlc3MgPSAwO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG4gIHJldHVybiBmYWxzZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyaWdnZXJTdWJtZXJnZShzdGF0ZTogRGVuc2l0eVN0YXRlKTogYm9vbGVhbiB7XG4gIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3dlaWdoZWQnKSB7XG4gICAgc3RhdGUucGhhc2UgPSAnc3VibWVyZ2VkJztcbiAgICBzdGF0ZS5hbmltUHJvZ3Jlc3MgPSAwO1xuICAgIHN0YXRlLmJ1YmJsZXMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAxMCB9LCAoKSA9PiAoe1xuICAgICAgeDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDQsXG4gICAgICB5OiAwLFxuICAgICAgcjogMiArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICBzcGVlZDogMjggKyBNYXRoLnJhbmRvbSgpICogMzUsXG4gICAgfSkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG4gIHJldHVybiBmYWxzZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVwZGF0ZURlbnNpdHkoXG4gIHN0YXRlOiBEZW5zaXR5U3RhdGUsXG4gIGR0OiBudW1iZXIsXG4gIHNwZWNpbWVuOiBTcGVjaW1lbkRhdGEsXG4gIHByb2dyZXNzOiBTcGVjaW1lblByb2dyZXNzLFxuICBvbkNvbXBsZXRlOiAoKSA9PiB2b2lkXG4pOiB2b2lkIHtcbiAgaWYgKHN0YXRlLnBoYXNlICE9PSAnaWRsZScgJiYgc3RhdGUuYW5pbVByb2dyZXNzIDwgMSkge1xuICAgIHN0YXRlLmFuaW1Qcm9ncmVzcyA9IE1hdGgubWluKDEsIHN0YXRlLmFuaW1Qcm9ncmVzcyArIGR0ICogMS45KTtcbiAgfVxuICBjb25zdCB0YXJnZXRXYXRlciA9IHN0YXRlLnBoYXNlID09PSAnc3VibWVyZ2VkJyA/IDEwMCArIHNwZWNpbWVuLnZvbHVtZUNtMyA6IDEwMDtcbiAgc3RhdGUud2F0ZXJMZXZlbE1sICs9ICh0YXJnZXRXYXRlciAtIHN0YXRlLndhdGVyTGV2ZWxNbCkgKiBNYXRoLm1pbigxLCBkdCAqIDUpO1xuXG4gIGZvciAoY29uc3QgYiBvZiBzdGF0ZS5idWJibGVzKSB7XG4gICAgYi55IC09IGIuc3BlZWQgKiBkdDtcbiAgfVxuICBzdGF0ZS5idWJibGVzID0gc3RhdGUuYnViYmxlcy5maWx0ZXIoKGIpID0+IGIueSA+IC0xMjApO1xuXG4gIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3N1Ym1lcmdlZCcgJiYgc3RhdGUuYW5pbVByb2dyZXNzID49IDAuODUgJiYgIXByb2dyZXNzLmRlbnNpdHlEb25lKSB7XG4gICAgb25Db21wbGV0ZSgpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVEZW5zaXR5Q2xpY2soXG4gIHN0YXRlOiBEZW5zaXR5U3RhdGUsXG4gIHg6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBvbldlaWdoOiAoKSA9PiB2b2lkLFxuICBvblN1Ym1lcmdlOiAoKSA9PiB2b2lkXG4pOiB2b2lkIHtcbiAgaWYgKHggPCB3ICogMC41KSB7XG4gICAgaWYgKHN0YXRlLnBoYXNlID09PSAnaWRsZScpIG9uV2VpZ2goKTtcbiAgfSBlbHNlIHtcbiAgICBpZiAoc3RhdGUucGhhc2UgPT09ICd3ZWlnaGVkJykgb25TdWJtZXJnZSgpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJEZW5zaXR5KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHRpbWU6IG51bWJlcixcbiAgc3BlY2ltZW46IFNwZWNpbWVuRGF0YSxcbiAgcHJvZ3Jlc3M6IFNwZWNpbWVuUHJvZ3Jlc3MsXG4gIHN0YXRlOiBEZW5zaXR5U3RhdGUsXG4gIHNwZWNJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCB1bmRlZmluZWRcbik6IHZvaWQge1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIxLCAyNywgMC40NSknO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgY29uc3Qgc2NhbGVYID0gdyAqIDAuMjg7XG4gIGNvbnN0IHNjYWxlQmFzZVkgPSBoICogMC43MjtcbiAgY29uc3QgY3lsWCA9IHcgKiAwLjcyO1xuICBjb25zdCBjeWxCb3R0b21ZID0gaCAqIDAuNzY7XG4gIGNvbnN0IGN5bEggPSBNYXRoLm1pbigyMDAsIGggKiAwLjUpO1xuICBjb25zdCBjeWxXID0gODY7XG5cbiAgLy8gMS4gTGVmdDogQnJhc3MgJiBTbGF0ZSBEaWdpdGFsIFByZWNpc2lvbiBTY2FsZVxuICBjdHguc2F2ZSgpO1xuICAvLyBCYXNlIGJvZHlcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMjIyYjM1JztcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyNjODliNTQnO1xuICBjdHgubGluZVdpZHRoID0gMjtcbiAgY3R4LmZpbGxSZWN0KHNjYWxlWCAtIDc4LCBzY2FsZUJhc2VZIC0gMTIsIDE1NiwgNDYpO1xuICBjdHguc3Ryb2tlUmVjdChzY2FsZVggLSA3OCwgc2NhbGVCYXNlWSAtIDEyLCAxNTYsIDQ2KTtcblxuICAvLyBEaWdpdGFsIExDRFxuICBjdHguZmlsbFN0eWxlID0gJyMwZTE5MTgnO1xuICBjdHguZmlsbFJlY3Qoc2NhbGVYIC0gNTgsIHNjYWxlQmFzZVkgLSAyLCAxMTYsIDI2KTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyMzZWM0YjgnO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgY3R4LnN0cm9rZVJlY3Qoc2NhbGVYIC0gNTgsIHNjYWxlQmFzZVkgLSAyLCAxMTYsIDI2KTtcblxuICBjb25zdCBzaG93bk1hc3MgPVxuICAgIHN0YXRlLnBoYXNlID09PSAnaWRsZSdcbiAgICAgID8gMFxuICAgICAgOiBzdGF0ZS5waGFzZSA9PT0gJ3dlaWdoZWQnXG4gICAgICA/IHNwZWNpbWVuLm1hc3NHcmFtcyAqIE1hdGgubWluKDEsIHN0YXRlLmFuaW1Qcm9ncmVzcyAqIDEuMylcbiAgICAgIDogc3BlY2ltZW4ubWFzc0dyYW1zO1xuXG4gIGN0eC5maWxsU3R5bGUgPSAnIzNlYzRiOCc7XG4gIGN0eC5mb250ID0gJzcwMCAxNXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBjdHguZmlsbFRleHQoYCR7c2hvd25NYXNzLnRvRml4ZWQoMSl9IGdgLCBzY2FsZVgsIHNjYWxlQmFzZVkgKyAxNik7XG5cbiAgLy8gV2VpZ2hpbmcgcGFuXG4gIGNvbnN0IHBhbkRyb3AgPSBzdGF0ZS5waGFzZSA9PT0gJ3dlaWdoZWQnID8gNSAqIE1hdGguc2luKE1hdGgubWluKDEsIHN0YXRlLmFuaW1Qcm9ncmVzcykgKiBNYXRoLlBJICogMC41KSA6IDA7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzlhYTZiMic7XG4gIGN0eC5maWxsUmVjdChzY2FsZVggLSA2Miwgc2NhbGVCYXNlWSAtIDI0ICsgcGFuRHJvcCwgMTI0LCA4KTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjYzg5YjU0JztcbiAgY3R4LmZpbGxSZWN0KHNjYWxlWCAtIDEwLCBzY2FsZUJhc2VZIC0gMTYgKyBwYW5Ecm9wLCAyMCwgOCk7XG5cbiAgLy8gTGFiZWxcbiAgY3R4LmZpbGxTdHlsZSA9ICcjZTVjMzgyJztcbiAgY3R4LmZvbnQgPSAnNzAwIDEycHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICBjdHguZmlsbFRleHQoJzEuIE1BU1MgU0NBTEUnLCBzY2FsZVgsIHNjYWxlQmFzZVkgKyA1NCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gMi4gUmlnaHQ6IEdyYWR1YXRlZCBXYXRlciBEaXNwbGFjZW1lbnQgQ3lsaW5kZXJcbiAgY3R4LnNhdmUoKTtcbiAgLy8gV2F0ZXIgZmlsbFxuICBjb25zdCB3YXRlckZyYWMgPSBNYXRoLm1pbigwLjg4LCAoc3RhdGUud2F0ZXJMZXZlbE1sIC8gMTYwKSk7XG4gIGNvbnN0IHdhdGVySCA9IGN5bEggKiB3YXRlckZyYWM7XG4gIGNvbnN0IHdhdGVyVG9wWSA9IGN5bEJvdHRvbVkgLSB3YXRlckg7XG5cbiAgY29uc3Qgd2F0ZXJHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGN5bFgsIHdhdGVyVG9wWSwgY3lsWCwgY3lsQm90dG9tWSk7XG4gIHdhdGVyR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNjIsIDE5NiwgMTg0LCAwLjU4KScpO1xuICB3YXRlckdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI2LCAxMDgsIDEyMiwgMC43MiknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IHdhdGVyR3JhZDtcbiAgY3R4LmZpbGxSZWN0KGN5bFggLSBjeWxXICogMC41ICsgMywgd2F0ZXJUb3BZLCBjeWxXIC0gNiwgd2F0ZXJIKTtcblxuICAvLyBNZW5pc2N1cyBzaGltbWVyXG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjOWVmNWVjJztcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeWxYIC0gY3lsVyAqIDAuNSArIDQsIHdhdGVyVG9wWSArIE1hdGguc2luKHRpbWUgKiAzKSAqIDEuMik7XG4gIGN0eC5saW5lVG8oY3lsWCArIGN5bFcgKiAwLjUgLSA0LCB3YXRlclRvcFkgLSBNYXRoLnNpbih0aW1lICogMykgKiAxLjIpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gQnViYmxlc1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjE1LCAyNTIsIDI0OCwgMC43NSknO1xuICBmb3IgKGNvbnN0IGIgb2Ygc3RhdGUuYnViYmxlcykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN5bFggKyBiLngsIGN5bEJvdHRvbVkgLSAyMiArIGIueSwgYi5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIC8vIFNwZWNpbWVuIHNwcml0ZSBwb3NpdGlvbiBkZXBlbmRpbmcgb24gcGhhc2VcbiAgaWYgKHNwZWNJbWcgJiYgc3BlY0ltZy5jb21wbGV0ZSAmJiBzcGVjSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICBjb25zdCBzaXplID0gTWF0aC5taW4oODQsIE1hdGgubWluKHcsIGgpICogMC4yNCk7XG4gICAgbGV0IHN4ID0gc2NhbGVYO1xuICAgIGxldCBzeSA9IHNjYWxlQmFzZVkgLSA5MDtcbiAgICBpZiAoc3RhdGUucGhhc2UgPT09ICdpZGxlJykge1xuICAgICAgc3ggPSBzY2FsZVg7XG4gICAgICBzeSA9IHNjYWxlQmFzZVkgLSAxMDUgKyBNYXRoLnNpbih0aW1lICogMi41KSAqIDM7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3dlaWdoZWQnKSB7XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgc3RhdGUuYW5pbVByb2dyZXNzKTtcbiAgICAgIHN4ID0gc2NhbGVYO1xuICAgICAgc3kgPSBzY2FsZUJhc2VZIC0gMTA1ICsgdCAqICg0NSk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3N1Ym1lcmdlZCcpIHtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCBzdGF0ZS5hbmltUHJvZ3Jlc3MpO1xuICAgICAgc3ggPSBjeWxYO1xuICAgICAgc3kgPSBjeWxCb3R0b21ZIC0gY3lsSCAtIDE4ICsgdCAqIChjeWxIIC0gMTYpO1xuICAgIH1cbiAgICBjdHguZHJhd0ltYWdlKHNwZWNJbWcsIHN4IC0gc2l6ZSAqIDAuNSwgc3kgLSBzaXplICogMC41LCBzaXplLCBzaXplKTtcbiAgfVxuXG4gIC8vIEN5bGluZGVyIGdsYXNzIHdhbGxzICYgZ3JhZHVhdGlvbiB0aWNrc1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjAsIDIzOCwgMjQ4LCAwLjc1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeWxYIC0gY3lsVyAqIDAuNSwgY3lsQm90dG9tWSAtIGN5bEgpO1xuICBjdHgubGluZVRvKGN5bFggLSBjeWxXICogMC41LCBjeWxCb3R0b21ZKTtcbiAgY3R4LmxpbmVUbyhjeWxYICsgY3lsVyAqIDAuNSwgY3lsQm90dG9tWSk7XG4gIGN0eC5saW5lVG8oY3lsWCArIGN5bFcgKiAwLjUsIGN5bEJvdHRvbVkgLSBjeWxIKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEJhc2UgZm9vdFxuICBjdHguZmlsbFN0eWxlID0gJyMzMzQxNTAnO1xuICBjdHguZmlsbFJlY3QoY3lsWCAtIGN5bFcgKiAwLjY1LCBjeWxCb3R0b21ZLCBjeWxXICogMS4zLCA4KTtcblxuICAvLyBUaWNrIG1hcmtzXG4gIGN0eC5maWxsU3R5bGUgPSAnI2NiZDVlMSc7XG4gIGN0eC5mb250ID0gJzQwMCAxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgZm9yIChjb25zdCBtbCBvZiBbNTAsIDEwMCwgMTMwLCAxNTBdKSB7XG4gICAgY29uc3QgdHkgPSBjeWxCb3R0b21ZIC0gY3lsSCAqIChtbCAvIDE2MCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3lsWCArIGN5bFcgKiAwLjUgLSAxMiwgdHkpO1xuICAgIGN0eC5saW5lVG8oY3lsWCArIGN5bFcgKiAwLjUsIHR5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxUZXh0KGAke21sfW1MYCwgY3lsWCArIGN5bFcgKiAwLjUgKyA2LCB0eSArIDMpO1xuICB9XG5cbiAgY3R4LmZpbGxTdHlsZSA9ICcjZTVjMzgyJztcbiAgY3R4LmZvbnQgPSAnNzAwIDEycHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGNvbnN0IGRpc3BsYWNlZCA9IE1hdGgubWF4KDAsIHN0YXRlLndhdGVyTGV2ZWxNbCAtIDEwMCk7XG4gIGN0eC5maWxsVGV4dChgMi4gVk9MVU1FICgrJHtkaXNwbGFjZWQudG9GaXhlZCgxKX0gY21cdTAwQjMpYCwgY3lsWCwgY3lsQm90dG9tWSArIDI2KTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyAzLiBUb3AgRGVuc2l0eSBGb3JtdWxhICYgUmVmZXJlbmNlIENvbXBhcmlzb24gU3RyaXBcbiAgY3R4LnNhdmUoKTtcbiAgY29uc3QgYm94VyA9IE1hdGgubWluKHcgLSAyNCwgNDQwKTtcbiAgY29uc3QgYm94WCA9ICh3IC0gYm94VykgKiAwLjU7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOCwgMjQsIDMwLCAwLjg4KSc7XG4gIGN0eC5zdHJva2VTdHlsZSA9IHByb2dyZXNzLmRlbnNpdHlEb25lID8gJyM0ZWM0N2QnIDogJ3JnYmEoMjAwLCAxNTUsIDg0LCAwLjU1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gIGN0eC5maWxsUmVjdChib3hYLCAxMiwgYm94VywgNTYpO1xuICBjdHguc3Ryb2tlUmVjdChib3hYLCAxMiwgYm94VywgNTYpO1xuXG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICBpZiAocHJvZ3Jlc3MuZGVuc2l0eURvbmUgfHwgc3RhdGUucGhhc2UgPT09ICdzdWJtZXJnZWQnKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNGVjNDdkJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgREVOU0lUWSA9ICR7c3BlY2ltZW4ubWFzc0dyYW1zLnRvRml4ZWQoMSl9IGcgXHUwMEY3ICR7c3BlY2ltZW4udm9sdW1lQ20zLnRvRml4ZWQoMSl9IGNtXHUwMEIzID0gJHtzcGVjaW1lbi5kZW5zaXR5R2NtMy50b0ZpeGVkKDIpfSBnL2NtXHUwMEIzYCxcbiAgICAgIHcgKiAwLjUsXG4gICAgICAzM1xuICAgICk7XG4gIH0gZWxzZSBpZiAoc3RhdGUucGhhc2UgPT09ICd3ZWlnaGVkJykge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2YwYjM0Yic7XG4gICAgY3R4LmZpbGxUZXh0KGBNQVNTOiAke3NwZWNpbWVuLm1hc3NHcmFtcy50b0ZpeGVkKDEpfSBnIFx1MjAyMiBOT1cgU1VCTUVSR0UgSU4gV0FURVJgLCB3ICogMC41LCAzMyk7XG4gIH0gZWxzZSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYWFiNmMyJztcbiAgICBjdHguZmlsbFRleHQoJ0RFTlNJVFkgPSBNQVNTIFx1MDBGNyBWT0xVTUUgXHUyMDIyIFdFSUdIIFJPQ0sgRklSU1QnLCB3ICogMC41LCAzMyk7XG4gIH1cblxuICAvLyBNaW5pIHJlZmVyZW5jZSBzY2FsZSBiYXIgKDIuMCB0byA4LjUgZy9jbTMpXG4gIGNvbnN0IGJhclggPSBib3hYICsgMjA7XG4gIGNvbnN0IGJhclcgPSBib3hXIC0gNDA7XG4gIGNvbnN0IGJhclkgPSA0ODtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuMTIpJztcbiAgY3R4LmZpbGxSZWN0KGJhclgsIGJhclksIGJhclcsIDYpO1xuICBjb25zdCByZWZzID0gW1xuICAgIHsgbGFiZWw6ICdNb29uIDIuNycsIHY6IDIuNzUgfSxcbiAgICB7IGxhYmVsOiAnTWFycyAzLjMnLCB2OiAzLjMgfSxcbiAgICB7IGxhYmVsOiAnSXJvbiA3LjgnLCB2OiA3LjggfSxcbiAgXTtcbiAgY3R4LmZvbnQgPSAnNDAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICBmb3IgKGNvbnN0IHIgb2YgcmVmcykge1xuICAgIGNvbnN0IHJ4ID0gYmFyWCArICgoci52IC0gMi4wKSAvIDYuNSkgKiBiYXJXO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZpbGxSZWN0KHJ4IC0gMSwgYmFyWSAtIDIsIDIsIDEwKTtcbiAgICBjdHguZmlsbFRleHQoci5sYWJlbCwgcngsIGJhclkgKyAxNyk7XG4gIH1cbiAgaWYgKHByb2dyZXNzLmRlbnNpdHlEb25lIHx8IHN0YXRlLnBoYXNlID09PSAnc3VibWVyZ2VkJykge1xuICAgIGNvbnN0IG14ID0gYmFyWCArICgoc3BlY2ltZW4uZGVuc2l0eUdjbTMgLSAyLjApIC8gNi41KSAqIGJhclc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNGVjNDdkJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhteCwgYmFyWSArIDMsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHsgU3BlY2ltZW5EYXRhLCBTcGVjaW1lblByb2dyZXNzIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE1hZ25ldGlzbVN0YXRlIHtcbiAgbWFnbmV0Tm9ybVg6IG51bWJlcjsgLy8gMC4zNSAodG91Y2hpbmcgc3BlY2ltZW4pIHRvIDAuODIgKHJlc3RpbmcgcmlnaHQpXG4gIG1hZ25ldE5vcm1ZOiBudW1iZXI7XG4gIGRyYWdnaW5nOiBib29sZWFuO1xuICBhdXRvVGVzdGluZzogYm9vbGVhbjtcbiAgYXV0b1RpbWVyOiBudW1iZXI7XG4gIG5lZWRsZU1UOiBudW1iZXI7XG4gIHBlYWtNVDogbnVtYmVyO1xuICBob2xkVGltZXI6IG51bWJlcjtcbiAgY2xpbmtlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZU1hZ25ldGlzbVN0YXRlKCk6IE1hZ25ldGlzbVN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICBtYWduZXROb3JtWDogMC43OCxcbiAgICBtYWduZXROb3JtWTogMC41NixcbiAgICBkcmFnZ2luZzogZmFsc2UsXG4gICAgYXV0b1Rlc3Rpbmc6IGZhbHNlLFxuICAgIGF1dG9UaW1lcjogMCxcbiAgICBuZWVkbGVNVDogMCxcbiAgICBwZWFrTVQ6IDAsXG4gICAgaG9sZFRpbWVyOiAwLFxuICAgIGNsaW5rZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlckF1dG9NYWduZXRUZXN0KHN0YXRlOiBNYWduZXRpc21TdGF0ZSk6IHZvaWQge1xuICBzdGF0ZS5hdXRvVGVzdGluZyA9IHRydWU7XG4gIHN0YXRlLmF1dG9UaW1lciA9IDA7XG4gIHN0YXRlLmNsaW5rZWQgPSBmYWxzZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZU1hZ25ldFBvaW50ZXJEb3duKFxuICBzdGF0ZTogTWFnbmV0aXNtU3RhdGUsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IG14ID0gc3RhdGUubWFnbmV0Tm9ybVggKiB3O1xuICBjb25zdCBteSA9IHN0YXRlLm1hZ25ldE5vcm1ZICogaDtcbiAgaWYgKE1hdGguaHlwb3QoeCAtIG14LCB5IC0gbXkpIDw9IDY0KSB7XG4gICAgc3RhdGUuZHJhZ2dpbmcgPSB0cnVlO1xuICAgIHN0YXRlLmF1dG9UZXN0aW5nID0gZmFsc2U7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZU1hZ25ldFBvaW50ZXJNb3ZlKFxuICBzdGF0ZTogTWFnbmV0aXNtU3RhdGUsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlclxuKTogdm9pZCB7XG4gIGlmICghc3RhdGUuZHJhZ2dpbmcpIHJldHVybjtcbiAgc3RhdGUubWFnbmV0Tm9ybVggPSBNYXRoLm1heCgwLjM2LCBNYXRoLm1pbigwLjg2LCB4IC8gdykpO1xuICBzdGF0ZS5tYWduZXROb3JtWSA9IE1hdGgubWF4KDAuMzQsIE1hdGgubWluKDAuNzgsIHkgLyBoKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVNYWduZXRQb2ludGVyVXAoc3RhdGU6IE1hZ25ldGlzbVN0YXRlKTogdm9pZCB7XG4gIHN0YXRlLmRyYWdnaW5nID0gZmFsc2U7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1cGRhdGVNYWduZXRpc20oXG4gIHN0YXRlOiBNYWduZXRpc21TdGF0ZSxcbiAgZHQ6IG51bWJlcixcbiAgc3BlY2ltZW46IFNwZWNpbWVuRGF0YSxcbiAgcHJvZ3Jlc3M6IFNwZWNpbWVuUHJvZ3Jlc3MsXG4gIG9uQ2xpbms6ICgpID0+IHZvaWQsXG4gIG9uQ29tcGxldGU6ICgpID0+IHZvaWRcbik6IHZvaWQge1xuICBpZiAoc3RhdGUuYXV0b1Rlc3RpbmcpIHtcbiAgICBzdGF0ZS5hdXRvVGltZXIgKz0gZHQ7XG4gICAgLy8gU21vb3RoIGFwcHJvYWNoIHRvIHJvY2ssIGhvbGQsIHRoZW4gcmVsYXhcbiAgICBpZiAoc3RhdGUuYXV0b1RpbWVyIDwgMC43NSkge1xuICAgICAgY29uc3QgdCA9IHN0YXRlLmF1dG9UaW1lciAvIDAuNzU7XG4gICAgICBzdGF0ZS5tYWduZXROb3JtWCA9IDAuNzggLSAwLjM5ICogKHQgKiB0ICogKDMgLSAyICogdCkpO1xuICAgICAgc3RhdGUubWFnbmV0Tm9ybVkgPSAwLjU2O1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuYXV0b1RpbWVyIDwgMS41KSB7XG4gICAgICBzdGF0ZS5tYWduZXROb3JtWCA9IDAuMzk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXRlLmF1dG9UZXN0aW5nID0gZmFsc2U7XG4gICAgfVxuICB9IGVsc2UgaWYgKCFzdGF0ZS5kcmFnZ2luZykge1xuICAgIC8vIEdlbnRsZSBzcHJpbmcgcmV0dXJuIHNsaWdodGx5IHJpZ2h0IHdoZW4gcmVsZWFzZWRcbiAgICBzdGF0ZS5tYWduZXROb3JtWCArPSAoMC43NiAtIHN0YXRlLm1hZ25ldE5vcm1YKSAqIE1hdGgubWluKDEsIGR0ICogMi41KTtcbiAgICBzdGF0ZS5tYWduZXROb3JtWSArPSAoMC41NiAtIHN0YXRlLm1hZ25ldE5vcm1ZKSAqIE1hdGgubWluKDEsIGR0ICogMi41KTtcbiAgfVxuXG4gIC8vIENvbXB1dGUgcHJveGltaXR5IFswLi4xXSB0byBzcGVjaW1lbiBjZW50ZXJlZCBhdCAoMC4yOCwgMC41NilcbiAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3Qoc3RhdGUubWFnbmV0Tm9ybVggLSAwLjI4LCAoc3RhdGUubWFnbmV0Tm9ybVkgLSAwLjU2KSAqIDAuOCk7XG4gIGNvbnN0IHByb3hpbWl0eSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIDEgLSAoZGlzdCAtIDAuMTIpIC8gMC4zNikpO1xuXG4gIGNvbnN0IHRhcmdldE1UID0gc3BlY2ltZW4ubWFnbmV0aXNtTVQgKiBwcm94aW1pdHkgKiBwcm94aW1pdHk7XG4gIHN0YXRlLm5lZWRsZU1UICs9ICh0YXJnZXRNVCAtIHN0YXRlLm5lZWRsZU1UKSAqIE1hdGgubWluKDEsIGR0ICogMTApO1xuXG4gIGlmIChwcm94aW1pdHkgPiAwLjc4KSB7XG4gICAgaWYgKCFzdGF0ZS5jbGlua2VkKSB7XG4gICAgICBzdGF0ZS5jbGlua2VkID0gdHJ1ZTtcbiAgICAgIG9uQ2xpbmsoKTtcbiAgICB9XG4gICAgc3RhdGUucGVha01UID0gTWF0aC5tYXgoc3RhdGUucGVha01ULCBzcGVjaW1lbi5tYWduZXRpc21NVCk7XG4gICAgc3RhdGUuaG9sZFRpbWVyICs9IGR0O1xuICAgIGlmIChzdGF0ZS5ob2xkVGltZXIgPj0gMC40NSAmJiAhcHJvZ3Jlc3MubWFnbmV0aXNtRG9uZSkge1xuICAgICAgb25Db21wbGV0ZSgpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS5jbGlua2VkID0gZmFsc2U7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlck1hZ25ldGlzbShcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICB0aW1lOiBudW1iZXIsXG4gIHNwZWNpbWVuOiBTcGVjaW1lbkRhdGEsXG4gIHByb2dyZXNzOiBTcGVjaW1lblByb2dyZXNzLFxuICBzdGF0ZTogTWFnbmV0aXNtU3RhdGUsXG4gIHNwZWNJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCB1bmRlZmluZWRcbik6IHZvaWQge1xuICAvLyBTdWJ0bGUgc3RhZ2UgZ3JpZFxuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIxLCAyNywgMC40NSknO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgY29uc3Qgcm9ja1ggPSB3ICogMC4yODtcbiAgY29uc3Qgcm9ja1kgPSBoICogMC41NjtcbiAgY29uc3QgbWFnWCA9IHN0YXRlLm1hZ25ldE5vcm1YICogdztcbiAgY29uc3QgbWFnWSA9IHN0YXRlLm1hZ25ldE5vcm1ZICogaDtcblxuICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChzdGF0ZS5tYWduZXROb3JtWCAtIDAuMjgsIChzdGF0ZS5tYWduZXROb3JtWSAtIDAuNTYpICogMC44KTtcbiAgY29uc3QgcHJveGltaXR5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIChkaXN0IC0gMC4xMikgLyAwLjM2KSk7XG4gIGNvbnN0IHB1bGxKaXR0ZXIgPVxuICAgIHNwZWNpbWVuLm1hZ25ldGlzbU1UID4gNTAgJiYgcHJveGltaXR5ID4gMC42NVxuICAgICAgPyBNYXRoLnNpbih0aW1lICogNDIpICogMi4yICogcHJveGltaXR5XG4gICAgICA6IDA7XG5cbiAgLy8gRHJhdyBCcmFzcyBTcGVjaW1lbiBDcmFkbGVcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIwLCAyNiwgMzMsIDAuODUpJztcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjAwLCAxNTUsIDg0LCAwLjYpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2Uocm9ja1gsIHJvY2tZICsgNTgsIDcyLCAxOCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gU3BlY2ltZW4gc3ByaXRlIChzbGlnaHQgbWFnbmV0aWMgdHVnIHdoZW4gaXJvbi1yaWNoKVxuICBjb25zdCB0dWdYID0gKHNwZWNpbWVuLm1hZ25ldGlzbU1UIC8gMTAwKSAqIHByb3hpbWl0eSAqIDEwICsgcHVsbEppdHRlcjtcbiAgaWYgKHNwZWNJbWcgJiYgc3BlY0ltZy5jb21wbGV0ZSAmJiBzcGVjSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICBjb25zdCBzaXplID0gTWF0aC5taW4oMTU1LCBNYXRoLm1pbih3LCBoKSAqIDAuMzgpO1xuICAgIGN0eC5kcmF3SW1hZ2Uoc3BlY0ltZywgcm9ja1ggLSBzaXplICogMC41ICsgdHVnWCwgcm9ja1kgLSBzaXplICogMC41LCBzaXplLCBzaXplKTtcbiAgfVxuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIE1hZ25ldGljIGZpZWxkIGZsdXggYXJjcyB3aGVuIG1hZ25ldCBpcyBuZWFyXG4gIGlmIChwcm94aW1pdHkgPiAwLjE1KSB7XG4gICAgY29uc3QgbGluZUNvdW50ID0gc3BlY2ltZW4ubWFnbmV0aXNtTVQgPiA2MCA/IDUgOiBzcGVjaW1lbi5tYWduZXRpc21NVCA+IDE1ID8gMyA6IDE7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxpbmVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJlYWQgPSAoaSAtIChsaW5lQ291bnQgLSAxKSAqIDAuNSkgKiAyNDtcbiAgICAgIGNvbnN0IGFscGhhID0gcHJveGltaXR5ICogKDAuMjUgKyAoc3BlY2ltZW4ubWFnbmV0aXNtTVQgLyAxMDApICogMC42NSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg2MiwgMTk2LCAxODQsICR7YWxwaGEudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBzcGVjaW1lbi5tYWduZXRpc21NVCA+IDYwID8gMi41IDogMS41O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA2XSk7XG4gICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGltZSAqIDQwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhtYWdYIC0gMzYsIG1hZ1kpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oKHJvY2tYICsgbWFnWCkgKiAwLjUsIHJvY2tZICsgc3ByZWFkICogMS40LCByb2NrWCArIDM0LCByb2NrWSArIHNwcmVhZCAqIDAuNCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIERyYXcgRHJhZ2dhYmxlIE5lb2R5bWl1bSBQcm9iZSBNYWduZXRcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZShtYWdYLCBtYWdZKTtcbiAgLy8gU2hhZG93XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgwLDAsMCwwLjQ1KSc7XG4gIGN0eC5maWxsUmVjdCgtMzgsIC0xNCwgNzgsIDM0KTtcbiAgLy8gU291dGggKGJsdWUvc3RlZWwgcmlnaHQpXG4gIGN0eC5maWxsU3R5bGUgPSAnIzNiNmVhNSc7XG4gIGN0eC5maWxsUmVjdCgwLCAtMTYsIDM4LCAzMik7XG4gIC8vIE5vcnRoIChjcmltc29uIGxlZnQpXG4gIGN0eC5maWxsU3R5bGUgPSAnI2M5NGE0NCc7XG4gIGN0eC5maWxsUmVjdCgtMzgsIC0xNiwgMzgsIDMyKTtcbiAgLy8gQnJhc3MgY29sbGFyXG4gIGN0eC5maWxsU3R5bGUgPSAnI2M4OWI1NCc7XG4gIGN0eC5maWxsUmVjdCgtNCwgLTE4LCA4LCAzNik7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjZjJlZGUzJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgY3R4LnN0cm9rZVJlY3QoLTM4LCAtMTYsIDc2LCAzMik7XG5cbiAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmJztcbiAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC5maWxsVGV4dCgnTicsIC0yMCwgNSk7XG4gIGN0eC5maWxsVGV4dCgnUycsIDIwLCA1KTtcblxuICBpZiAoIXN0YXRlLmRyYWdnaW5nICYmICFwcm9ncmVzcy5tYWduZXRpc21Eb25lKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjBiMzRiJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdcdTI1QzQgRFJBRyBUTyBST0NLJywgMCwgLTI2KTtcbiAgfVxuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIFRvcC1DZW50ZXIgQW5hbG9nIEJyYXNzIEdhdXNzbWV0ZXIgRGlhbFxuICBjb25zdCBkaWFsWCA9IHcgKiAwLjU2O1xuICBjb25zdCBkaWFsWSA9IE1hdGgubWF4KDc2LCBoICogMC4yNCk7XG4gIGNvbnN0IGRpYWxSID0gTWF0aC5taW4oNzIsIE1hdGgubWF4KDUyLCBoICogMC4xOCkpO1xuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhkaWFsWCwgZGlhbFksIGRpYWxSICsgOCwgTWF0aC5QSSwgMCk7XG4gIGN0eC5saW5lVG8oZGlhbFggKyBkaWFsUiArIDgsIGRpYWxZICsgMjYpO1xuICBjdHgubGluZVRvKGRpYWxYIC0gZGlhbFIgLSA4LCBkaWFsWSArIDI2KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gJyMxYzIzMmInO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2M4OWI1NCc7XG4gIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBDb2xvciBzY2FsZSBhcmNzXG4gIGNvbnN0IGRyYXdBcmMgPSAoc3RhcnRGcmFjOiBudW1iZXIsIGVuZEZyYWM6IG51bWJlciwgY29sb3I6IHN0cmluZykgPT4ge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGRpYWxYLCBkaWFsWSwgZGlhbFIgLSA4LCBNYXRoLlBJICsgc3RhcnRGcmFjICogTWF0aC5QSSwgTWF0aC5QSSArIGVuZEZyYWMgKiBNYXRoLlBJKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH07XG4gIGRyYXdBcmMoMCwgMC4xNSwgJyM2NDc0OGInKTtcbiAgZHJhd0FyYygwLjE1LCAwLjQ1LCAnI2YwYjM0YicpO1xuICBkcmF3QXJjKDAuNDUsIDEuMCwgJyNkOTVkNTQnKTtcblxuICAvLyBOZWVkbGVcbiAgY29uc3QgZnJhYyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHN0YXRlLm5lZWRsZU1UIC8gMTAwKSk7XG4gIGNvbnN0IGFuZ2xlID0gTWF0aC5QSSArIGZyYWMgKiBNYXRoLlBJO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhkaWFsWCwgZGlhbFkpO1xuICBjdHgubGluZVRvKGRpYWxYICsgTWF0aC5jb3MoYW5nbGUpICogKGRpYWxSIC0gMTQpLCBkaWFsWSArIE1hdGguc2luKGFuZ2xlKSAqIChkaWFsUiAtIDE0KSk7XG4gIGN0eC5zdHJva2UoKTtcblxuICBjdHguZmlsbFN0eWxlID0gJyNjODliNTQnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoZGlhbFgsIGRpYWxZLCA2LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gRGlnaXRhbCBSZWFkb3V0IGluc2lkZSBtZXRlciBiYXNlXG4gIGN0eC5maWxsU3R5bGUgPSAnIzNlYzRiOCc7XG4gIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBjb25zdCBzaG93bk1UID0gcHJvZ3Jlc3MubWFnbmV0aXNtRG9uZSA/IHNwZWNpbWVuLm1hZ25ldGlzbU1UIDogc3RhdGUubmVlZGxlTVQ7XG4gIGN0eC5maWxsVGV4dChgJHtzaG93bk1ULnRvRml4ZWQoMSl9IG1UYCwgZGlhbFgsIGRpYWxZICsgMTkpO1xuXG4gIGlmIChwcm9ncmVzcy5tYWduZXRpc21Eb25lKSB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNGVjNDdkJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxUZXh0KGBMT0dHRUQ6ICR7c3BlY2ltZW4ubWFnbmV0aXNtQ2F0ZWdvcnkudG9VcHBlckNhc2UoKX1gLCBkaWFsWCwgZGlhbFkgKyA0Mik7XG4gIH1cbiAgY3R4LnJlc3RvcmUoKTtcbn1cbiIsICJpbXBvcnQgeyBTcGVjaW1lbkRhdGEsIFNwZWNpbWVuUHJvZ3Jlc3MgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWljcm9zY29wZVN0YXRlIHtcbiAgcGFuWDogbnVtYmVyOyAvLyBbLTEsIDFdIG5vcm1hbGl6ZWQgb2Zmc2V0XG4gIHBhblk6IG51bWJlcjtcbiAgem9vbTogbnVtYmVyOyAvLyAxLjAgb3IgMS40NVxuICBwb2xhcml6ZWRYUEw6IGJvb2xlYW47XG4gIGRyYWdnaW5nOiBib29sZWFuO1xuICBkcmFnU3RhcnRYOiBudW1iZXI7XG4gIGRyYWdTdGFydFk6IG51bWJlcjtcbiAgZHJhZ01vdmVkOiBib29sZWFuO1xuICBsYXN0UGFuWDogbnVtYmVyO1xuICBsYXN0UGFuWTogbnVtYmVyO1xuICBwb2ludGVyWDogbnVtYmVyO1xuICBwb2ludGVyWTogbnVtYmVyO1xuICBwb2ludGVySW5MZW5zOiBib29sZWFuO1xuICByaXBwbGVzOiB7IG54OiBudW1iZXI7IG55OiBudW1iZXI7IGFnZTogbnVtYmVyIH1bXTtcbiAgbGFzdFRhZ2dlZE5vdGU6IHN0cmluZztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZU1pY3Jvc2NvcGVTdGF0ZSgpOiBNaWNyb3Njb3BlU3RhdGUge1xuICByZXR1cm4ge1xuICAgIHBhblg6IDAsXG4gICAgcGFuWTogMCxcbiAgICB6b29tOiAxLjAsXG4gICAgcG9sYXJpemVkWFBMOiB0cnVlLFxuICAgIGRyYWdnaW5nOiBmYWxzZSxcbiAgICBkcmFnU3RhcnRYOiAwLFxuICAgIGRyYWdTdGFydFk6IDAsXG4gICAgZHJhZ01vdmVkOiBmYWxzZSxcbiAgICBsYXN0UGFuWDogMCxcbiAgICBsYXN0UGFuWTogMCxcbiAgICBwb2ludGVyWDogMCxcbiAgICBwb2ludGVyWTogMCxcbiAgICBwb2ludGVySW5MZW5zOiBmYWxzZSxcbiAgICByaXBwbGVzOiBbXSxcbiAgICBsYXN0VGFnZ2VkTm90ZTogJycsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGdldExlbnNHZW9tZXRyeSh3OiBudW1iZXIsIGg6IG51bWJlcikge1xuICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gIGNvbnN0IGN5ID0gaCAqIDAuNTtcbiAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgoNDIsIE1hdGgubWluKHcsIGgpICogMC40Myk7XG4gIHJldHVybiB7IGN4LCBjeSwgcmFkaXVzIH07XG59XG5cbmZ1bmN0aW9uIG5vcm1hbGl6ZWRUb0NhbnZhcyhcbiAgbng6IG51bWJlcixcbiAgbnk6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHN0YXRlOiBNaWNyb3Njb3BlU3RhdGVcbikge1xuICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSBnZXRMZW5zR2VvbWV0cnkodywgaCk7XG4gIGNvbnN0IGltZ1NpemUgPSByYWRpdXMgKiAyLjM1ICogc3RhdGUuem9vbTtcbiAgY29uc3QgbWF4UGFuID0gTWF0aC5tYXgoMCwgKGltZ1NpemUgLSByYWRpdXMgKiAyKSAqIDAuNSk7XG4gIGNvbnN0IG94ID0gY3ggLSBpbWdTaXplICogMC41IC0gc3RhdGUucGFuWCAqIG1heFBhbjtcbiAgY29uc3Qgb3kgPSBjeSAtIGltZ1NpemUgKiAwLjUgLSBzdGF0ZS5wYW5ZICogbWF4UGFuO1xuICByZXR1cm4ge1xuICAgIHg6IG94ICsgbnggKiBpbWdTaXplLFxuICAgIHk6IG95ICsgbnkgKiBpbWdTaXplLFxuICAgIGltZ1NpemUsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1cGRhdGVNaWNyb3Njb3BlKHN0YXRlOiBNaWNyb3Njb3BlU3RhdGUsIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgZm9yIChsZXQgaSA9IHN0YXRlLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICBzdGF0ZS5yaXBwbGVzW2ldLmFnZSArPSBkdDtcbiAgICBpZiAoc3RhdGUucmlwcGxlc1tpXS5hZ2UgPiAwLjkpIHtcbiAgICAgIHN0YXRlLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlTWljcm9zY29wZVBvaW50ZXJEb3duKFxuICBzdGF0ZTogTWljcm9zY29wZVN0YXRlLFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXJcbik6IHZvaWQge1xuICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSBnZXRMZW5zR2VvbWV0cnkodywgaCk7XG4gIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHggLSBjeCwgeSAtIGN5KTtcbiAgaWYgKGRpc3QgPiByYWRpdXMpIHJldHVybjtcbiAgc3RhdGUuZHJhZ2dpbmcgPSB0cnVlO1xuICBzdGF0ZS5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgc3RhdGUuZHJhZ1N0YXJ0WCA9IHg7XG4gIHN0YXRlLmRyYWdTdGFydFkgPSB5O1xuICBzdGF0ZS5sYXN0UGFuWCA9IHN0YXRlLnBhblg7XG4gIHN0YXRlLmxhc3RQYW5ZID0gc3RhdGUucGFuWTtcbiAgc3RhdGUucG9pbnRlclggPSB4O1xuICBzdGF0ZS5wb2ludGVyWSA9IHk7XG4gIHN0YXRlLnBvaW50ZXJJbkxlbnMgPSB0cnVlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlTWljcm9zY29wZVBvaW50ZXJNb3ZlKFxuICBzdGF0ZTogTWljcm9zY29wZVN0YXRlLFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXJcbik6IHZvaWQge1xuICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSBnZXRMZW5zR2VvbWV0cnkodywgaCk7XG4gIHN0YXRlLnBvaW50ZXJYID0geDtcbiAgc3RhdGUucG9pbnRlclkgPSB5O1xuICBzdGF0ZS5wb2ludGVySW5MZW5zID0gTWF0aC5oeXBvdCh4IC0gY3gsIHkgLSBjeSkgPD0gcmFkaXVzO1xuXG4gIGlmICghc3RhdGUuZHJhZ2dpbmcpIHJldHVybjtcbiAgY29uc3QgZHggPSB4IC0gc3RhdGUuZHJhZ1N0YXJ0WDtcbiAgY29uc3QgZHkgPSB5IC0gc3RhdGUuZHJhZ1N0YXJ0WTtcbiAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDYpIHtcbiAgICBzdGF0ZS5kcmFnTW92ZWQgPSB0cnVlO1xuICB9XG4gIGNvbnN0IGltZ1NpemUgPSByYWRpdXMgKiAyLjM1ICogc3RhdGUuem9vbTtcbiAgY29uc3QgbWF4UGFuID0gTWF0aC5tYXgoMSwgKGltZ1NpemUgLSByYWRpdXMgKiAyKSAqIDAuNSk7XG4gIHN0YXRlLnBhblggPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgc3RhdGUubGFzdFBhblggLSBkeCAvIG1heFBhbikpO1xuICBzdGF0ZS5wYW5ZID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIHN0YXRlLmxhc3RQYW5ZIC0gZHkgLyBtYXhQYW4pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZU1pY3Jvc2NvcGVQb2ludGVyVXAoXG4gIHN0YXRlOiBNaWNyb3Njb3BlU3RhdGUsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgc3BlY2ltZW46IFNwZWNpbWVuRGF0YSxcbiAgcHJvZ3Jlc3M6IFNwZWNpbWVuUHJvZ3Jlc3MsXG4gIG9uVGFnVGFyZ2V0OiAodGFyZ2V0SWQ6IHN0cmluZykgPT4gdm9pZFxuKTogdm9pZCB7XG4gIGNvbnN0IHdhc0RyYWdnaW5nID0gc3RhdGUuZHJhZ2dpbmc7XG4gIGNvbnN0IG1vdmVkID0gc3RhdGUuZHJhZ01vdmVkO1xuICBzdGF0ZS5kcmFnZ2luZyA9IGZhbHNlO1xuICBpZiAoIXdhc0RyYWdnaW5nIHx8IG1vdmVkKSByZXR1cm47XG5cbiAgY29uc3QgeyBjeCwgY3ksIHJhZGl1cyB9ID0gZ2V0TGVuc0dlb21ldHJ5KHcsIGgpO1xuICBpZiAoTWF0aC5oeXBvdCh4IC0gY3gsIHkgLSBjeSkgPiByYWRpdXMpIHJldHVybjtcblxuICBmb3IgKGNvbnN0IHRhcmdldCBvZiBzcGVjaW1lbi5taWNyb3Njb3BlVGFyZ2V0cykge1xuICAgIGNvbnN0IHBvcyA9IG5vcm1hbGl6ZWRUb0NhbnZhcyh0YXJnZXQubngsIHRhcmdldC5ueSwgdywgaCwgc3RhdGUpO1xuICAgIGNvbnN0IGhpdFIgPSBNYXRoLm1heCgyOCwgdGFyZ2V0LnJhZGl1cyAqIHBvcy5pbWdTaXplICogMC44KTtcbiAgICBpZiAoTWF0aC5oeXBvdCh4IC0gcG9zLngsIHkgLSBwb3MueSkgPD0gaGl0Uikge1xuICAgICAgaWYgKCFwcm9ncmVzcy50YWdnZWRUYXJnZXRJZHMuaW5jbHVkZXModGFyZ2V0LmlkKSkge1xuICAgICAgICBzdGF0ZS5yaXBwbGVzLnB1c2goeyBueDogdGFyZ2V0Lm54LCBueTogdGFyZ2V0Lm55LCBhZ2U6IDAgfSk7XG4gICAgICAgIHN0YXRlLmxhc3RUYWdnZWROb3RlID0gYCR7dGFyZ2V0LmxhYmVsfTogJHt0YXJnZXQubm90ZX1gO1xuICAgICAgICBvblRhZ1RhcmdldCh0YXJnZXQuaWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3RhdGUubGFzdFRhZ2dlZE5vdGUgPSBgJHt0YXJnZXQubGFiZWx9OiAke3RhcmdldC5ub3RlfWA7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJNaWNyb3Njb3BlKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHRpbWU6IG51bWJlcixcbiAgc3BlY2ltZW46IFNwZWNpbWVuRGF0YSxcbiAgcHJvZ3Jlc3M6IFNwZWNpbWVuUHJvZ3Jlc3MsXG4gIHN0YXRlOiBNaWNyb3Njb3BlU3RhdGUsXG4gIHRoaW5JbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCB1bmRlZmluZWRcbik6IHZvaWQge1xuICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSBnZXRMZW5zR2VvbWV0cnkodywgaCk7XG5cbiAgLy8gU3VidGxlIGFtYmllbnQgbGFiIHN0YWdlIHZpZ25ldHRlXG4gIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHJhZGl1cyAqIDAuNiwgY3gsIGN5LCBNYXRoLm1heCh3LCBoKSAqIDAuNzIpO1xuICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDMwLCAzOCwgNDYsIDAuMzUpJyk7XG4gIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTAsIDE0LCAxOCwgMC44NSknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gIC8vIE91dGVyIGJyYXNzIG1pY3Jvc2NvcGUgYmV6ZWxcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzICsgMTIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY29uc3QgYmV6ZWxHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGN4IC0gcmFkaXVzLCBjeSAtIHJhZGl1cywgY3ggKyByYWRpdXMsIGN5ICsgcmFkaXVzKTtcbiAgYmV6ZWxHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2U1YzM4MicpO1xuICBiZXplbEdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsICcjOGE2NjJmJyk7XG4gIGJlemVsR3JhZC5hZGRDb2xvclN0b3AoMC43NSwgJyM0YzM4MWInKTtcbiAgYmV6ZWxHcmFkLmFkZENvbG9yU3RvcCgxLCAnI2M4OWI1NCcpO1xuICBjdHguZmlsbFN0eWxlID0gYmV6ZWxHcmFkO1xuICBjdHguZmlsbCgpO1xuXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cyArIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMTExNjFjJztcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyBDbGlwcGVkIG9jdWxhciBpbnRlcmlvclxuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmNsaXAoKTtcblxuICBjb25zdCBpbWdTaXplID0gcmFkaXVzICogMi4zNSAqIHN0YXRlLnpvb207XG4gIGNvbnN0IG1heFBhbiA9IE1hdGgubWF4KDAsIChpbWdTaXplIC0gcmFkaXVzICogMikgKiAwLjUpO1xuICBjb25zdCBveCA9IGN4IC0gaW1nU2l6ZSAqIDAuNSAtIHN0YXRlLnBhblggKiBtYXhQYW47XG4gIGNvbnN0IG95ID0gY3kgLSBpbWdTaXplICogMC41IC0gc3RhdGUucGFuWSAqIG1heFBhbjtcblxuICBpZiAodGhpbkltZyAmJiB0aGluSW1nLmNvbXBsZXRlICYmIHRoaW5JbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgaWYgKCFzdGF0ZS5wb2xhcml6ZWRYUEwpIHtcbiAgICAgIC8vIFBsYWluIFBvbGFyaXplZCBMaWdodCAoUFBMKTogbXV0ZWQgZWFydGh5IG1pbmVyYWwgdG9uZVxuICAgICAgY3R4LmZpbHRlciA9ICdzYXR1cmF0ZSgwLjMyKSBzZXBpYSgwLjI4KSBicmlnaHRuZXNzKDEuMDQpIGNvbnRyYXN0KDAuOTIpJztcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ3Jvc3MtUG9sYXJpemVkIExpZ2h0IChYUEwpOiB2aXZpZCBjcnlzdGFsIGJpcmVmcmluZ2VuY2VcbiAgICAgIGN0eC5maWx0ZXIgPSAnc2F0dXJhdGUoMS4xOCkgY29udHJhc3QoMS4wOCknO1xuICAgIH1cbiAgICBjdHguZHJhd0ltYWdlKHRoaW5JbWcsIG94LCBveSwgaW1nU2l6ZSwgaW1nU2l6ZSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfSBlbHNlIHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxZTI2MmUnO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHJhZGl1cywgY3kgLSByYWRpdXMsIHJhZGl1cyAqIDIsIHJhZGl1cyAqIDIpO1xuICB9XG5cbiAgLy8gRHJhdyBkaXNjb3ZlcnkgdGFyZ2V0c1xuICBmb3IgKGNvbnN0IHRhcmdldCBvZiBzcGVjaW1lbi5taWNyb3Njb3BlVGFyZ2V0cykge1xuICAgIGNvbnN0IHR4ID0gb3ggKyB0YXJnZXQubnggKiBpbWdTaXplO1xuICAgIGNvbnN0IHR5ID0gb3kgKyB0YXJnZXQubnkgKiBpbWdTaXplO1xuICAgIGNvbnN0IHRhZ2dlZCA9IHByb2dyZXNzLnRhZ2dlZFRhcmdldElkcy5pbmNsdWRlcyh0YXJnZXQuaWQpO1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIDQuMiArIHRhcmdldC5ueCAqIDEwKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgaWYgKHRhZ2dlZCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM0ZWM0N2QnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModHgsIHR5LCAyMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjAsIDQyLCAzMCwgMC44OCknO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQodGFyZ2V0LmxhYmVsKS53aWR0aDtcbiAgICAgIGNvbnN0IGx4ID0gTWF0aC5tYXgoY3ggLSByYWRpdXMgKyAxNCwgTWF0aC5taW4oY3ggKyByYWRpdXMgLSB0dyAtIDIyLCB0eCAtIHR3ICogMC41IC0gNikpO1xuICAgICAgY29uc3QgbHkgPSB0eSArIDI2O1xuICAgICAgY3R4LmZpbGxSZWN0KGx4LCBseSAtIDEyLCB0dyArIDEyLCAxOCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzRlYzQ3ZCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KGx4LCBseSAtIDEyLCB0dyArIDEyLCAxOCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjOGZmZTAnO1xuICAgICAgY3R4LmZpbGxUZXh0KHRhcmdldC5sYWJlbCwgbHggKyA2LCBseSArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBIaWdoLWNvbnRyYXN0IHB1bHNpbmcgc2NpZW50aWZpYyBzY2FuIHJpbmcgKGRhcmsgaGFsbyArIGx1bWlub3VzIGN5YW4tZ29sZCByaW5nKVxuICAgICAgY29uc3QgciA9IDIyICsgcHVsc2UgKiA1O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoOCwgMTIsIDE2LCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModHgsIHR5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDExMCwgMjQ1LCAyMzgsICR7MC43NSArIHB1bHNlICogMC4yNX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguc2V0TGluZURhc2goWzcsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModHgsIHR5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwYzEzMTknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0eCwgdHksIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3ZWY5ZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0eCwgdHksIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIERpc2NvdmVyeSByaXBwbGVzXG4gIGZvciAoY29uc3QgcmlwIG9mIHN0YXRlLnJpcHBsZXMpIHtcbiAgICBjb25zdCByeCA9IG94ICsgcmlwLm54ICogaW1nU2l6ZTtcbiAgICBjb25zdCByeSA9IG95ICsgcmlwLm55ICogaW1nU2l6ZTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDc4LCAxOTYsIDEyNSwgJHtNYXRoLm1heCgwLCAxIC0gcmlwLmFnZSAvIDAuOSl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocngsIHJ5LCAxOCArIHJpcC5hZ2UgKiA1MiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gT2N1bGFyIGNyb3NzaGFpciAmIHN1YnRsZSBvcHRpY2FsIHZpZ25ldHRlXG4gIGNvbnN0IGxlbnNWaWcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCByYWRpdXMgKiAwLjcyLCBjeCwgY3ksIHJhZGl1cyk7XG4gIGxlbnNWaWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsMCwwLDApJyk7XG4gIGxlbnNWaWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDAuNTgpJyk7XG4gIGN0eC5maWxsU3R5bGUgPSBsZW5zVmlnO1xuICBjdHguZmlsbFJlY3QoY3ggLSByYWRpdXMsIGN5IC0gcmFkaXVzLCByYWRpdXMgKiAyLCByYWRpdXMgKiAyKTtcblxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjIyKSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oY3ggLSByYWRpdXMsIGN5KTtcbiAgY3R4LmxpbmVUbyhjeCArIHJhZGl1cywgY3kpO1xuICBjdHgubW92ZVRvKGN4LCBjeSAtIHJhZGl1cyk7XG4gIGN0eC5saW5lVG8oY3gsIGN5ICsgcmFkaXVzKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFBvaW50ZXIgcmV0aWNsZSBpbnNpZGUgbGVuc1xuICBpZiAoc3RhdGUucG9pbnRlckluTGVucyAmJiAhc3RhdGUuZHJhZ2dpbmcpIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg2MiwgMTk2LCAxODQsIDAuNzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN0YXRlLnBvaW50ZXJYLCBzdGF0ZS5wb2ludGVyWSwgMTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIEhVRCBDb3JuZXIgUmVhZG91dHMgb24gU3RhZ2VcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmZvbnQgPSAnNzAwIDEycHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICBjb25zdCBtb2RlTGFiZWwgPSBzdGF0ZS5wb2xhcml6ZWRYUEwgPyAnWFBMIChDUk9TUy1QT0xBUklaRUQpJyA6ICdQUEwgKFBMQUlOIExJR0hUKSc7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOCwgMjQsIDMwLCAwLjg0KSc7XG4gIGN0eC5maWxsUmVjdCgxMiwgMTIsIDE5NiwgMjYpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMDAsIDE1NSwgODQsIDAuNSknO1xuICBjdHguc3Ryb2tlUmVjdCgxMiwgMTIsIDE5NiwgMjYpO1xuICBjdHguZmlsbFN0eWxlID0gc3RhdGUucG9sYXJpemVkWFBMID8gJyMzZWM0YjgnIDogJyNlNWMzODInO1xuICBjdHguZmlsbFRleHQobW9kZUxhYmVsLCAyMCwgMjkpO1xuXG4gIC8vIFRhcmdldCBjb3VudGVyIHRvcC1yaWdodFxuICBjb25zdCBmb3VuZCA9IHByb2dyZXNzLnRhZ2dlZFRhcmdldElkcy5sZW5ndGg7XG4gIGNvbnN0IHRvdGFsID0gc3BlY2ltZW4ubWljcm9zY29wZVRhcmdldHMubGVuZ3RoO1xuICBjb25zdCBjb3VudFRleHQgPSBgSU5DTFVTSU9OUzogJHtmb3VuZH0vJHt0b3RhbH1gO1xuICBjb25zdCBjdyA9IGN0eC5tZWFzdXJlVGV4dChjb3VudFRleHQpLndpZHRoICsgMjA7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOCwgMjQsIDMwLCAwLjg0KSc7XG4gIGN0eC5maWxsUmVjdCh3IC0gY3cgLSAxMiwgMTIsIGN3LCAyNik7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGZvdW5kID49IHRvdGFsID8gJyM0ZWM0N2QnIDogJ3JnYmEoMjAwLCAxNTUsIDg0LCAwLjUpJztcbiAgY3R4LnN0cm9rZVJlY3QodyAtIGN3IC0gMTIsIDEyLCBjdywgMjYpO1xuICBjdHguZmlsbFN0eWxlID0gZm91bmQgPj0gdG90YWwgPyAnIzRlYzQ3ZCcgOiAnI2YwYjM0Yic7XG4gIGN0eC5maWxsVGV4dChjb3VudFRleHQsIHcgLSBjdyAtIDIsIDI5KTtcblxuICAvLyBTY2FsZSBiYXIgYm90dG9tLXJpZ2h0XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOCwgMjQsIDMwLCAwLjgpJztcbiAgY3R4LmZpbGxSZWN0KHcgLSAxMTAsIGggLSAzNCwgOTgsIDIyKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjZjJlZGUzJztcbiAgY3R4LmZpbGxSZWN0KHcgLSAxMDIsIGggLSAxOSwgNDQsIDIpO1xuICBjdHguZm9udCA9ICc0MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gIGN0eC5maWxsVGV4dChzdGF0ZS56b29tID4gMS4yID8gJzI1MCBcdTAzQkNtJyA6ICc1MDAgXHUwM0JDbScsIHcgLSA1MywgaCAtIDE2KTtcblxuICAvLyBMYXN0IHRhZ2dlZCBtaWNyby1ub3RlIGJhbm5lciBib3R0b20tbGVmdFxuICBpZiAoc3RhdGUubGFzdFRhZ2dlZE5vdGUpIHtcbiAgICBjdHguZm9udCA9ICc0MDAgMTJweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgIGNvbnN0IG1heFcgPSBNYXRoLm1heCgxODAsIHcgLSAxMzUpO1xuICAgIGxldCBub3RlID0gc3RhdGUubGFzdFRhZ2dlZE5vdGU7XG4gICAgaWYgKGN0eC5tZWFzdXJlVGV4dChub3RlKS53aWR0aCA+IG1heFcgLSAxNikge1xuICAgICAgd2hpbGUgKG5vdGUubGVuZ3RoID4gMTAgJiYgY3R4Lm1lYXN1cmVUZXh0KG5vdGUgKyAnXHUyMDI2Jykud2lkdGggPiBtYXhXIC0gMTYpIHtcbiAgICAgICAgbm90ZSA9IG5vdGUuc2xpY2UoMCwgLTEpO1xuICAgICAgfVxuICAgICAgbm90ZSArPSAnXHUyMDI2JztcbiAgICB9XG4gICAgY29uc3QgbncgPSBNYXRoLm1pbihtYXhXLCBjdHgubWVhc3VyZVRleHQobm90ZSkud2lkdGggKyAxOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4LCAyNCwgMzAsIDAuODgpJztcbiAgICBjdHguZmlsbFJlY3QoMTIsIGggLSAzOCwgbncsIDI2KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3OCwgMTk2LCAxMjUsIDAuNiknO1xuICAgIGN0eC5zdHJva2VSZWN0KDEyLCBoIC0gMzgsIG53LCAyNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZDdmN2U0JztcbiAgICBjdHguZmlsbFRleHQobm90ZSwgMjAsIGggLSAyMSk7XG4gIH1cbiAgY3R4LnJlc3RvcmUoKTtcbn1cbiIsICJpbXBvcnQgeyBSRUZFUkVOQ0VfU1BFQ1RSQSB9IGZyb20gJy4uL2RhdGEvc3BlY2ltZW5zJztcbmltcG9ydCB7IFNwZWNpbWVuRGF0YSwgU3BlY2ltZW5Qcm9ncmVzcywgU3BlY3RydW1SZWZJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTcGVjdHJvbWV0ZXJTdGF0ZSB7XG4gIGV4dHJhY3RlZDogYm9vbGVhbjtcbiAgbGFzZXJBbmltOiBudW1iZXI7IC8vIDAuLjFcbiAgc2VsZWN0ZWRSZWY6IFNwZWN0cnVtUmVmSWQgfCBudWxsO1xuICBtaXNtYXRjaE1zZzogc3RyaW5nO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlU3BlY3Ryb21ldGVyU3RhdGUoYWxyZWFkeURvbmU6IGJvb2xlYW4sIHNwZWNpbWVuOiBTcGVjaW1lbkRhdGEpOiBTcGVjdHJvbWV0ZXJTdGF0ZSB7XG4gIHJldHVybiB7XG4gICAgZXh0cmFjdGVkOiBhbHJlYWR5RG9uZSxcbiAgICBsYXNlckFuaW06IGFscmVhZHlEb25lID8gMSA6IDAsXG4gICAgc2VsZWN0ZWRSZWY6IGFscmVhZHlEb25lID8gc3BlY2ltZW4uY29ycmVjdFNwZWN0cnVtUmVmIDogbnVsbCxcbiAgICBtaXNtYXRjaE1zZzogJycsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmlnZ2VyTGFzZXJFeHRyYWN0aW9uKHN0YXRlOiBTcGVjdHJvbWV0ZXJTdGF0ZSk6IHZvaWQge1xuICBzdGF0ZS5leHRyYWN0ZWQgPSB0cnVlO1xuICBzdGF0ZS5sYXNlckFuaW0gPSAwLjAxO1xuICBzdGF0ZS5taXNtYXRjaE1zZyA9ICcnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdXBkYXRlU3BlY3Ryb21ldGVyKHN0YXRlOiBTcGVjdHJvbWV0ZXJTdGF0ZSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICBpZiAoc3RhdGUuZXh0cmFjdGVkICYmIHN0YXRlLmxhc2VyQW5pbSA8IDEpIHtcbiAgICBzdGF0ZS5sYXNlckFuaW0gPSBNYXRoLm1pbigxLCBzdGF0ZS5sYXNlckFuaW0gKyBkdCAqIDEuNCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVDb3JyZWxhdGlvbihzcGVjaW1lbjogU3BlY2ltZW5EYXRhLCByZWZJZDogU3BlY3RydW1SZWZJZCB8IG51bGwpOiBudW1iZXIge1xuICBpZiAoIXJlZklkKSByZXR1cm4gMDtcbiAgaWYgKHJlZklkID09PSBzcGVjaW1lbi5jb3JyZWN0U3BlY3RydW1SZWYpIHJldHVybiA5OTtcbiAgY29uc3QgcmVmID0gUkVGRVJFTkNFX1NQRUNUUkFbcmVmSWRdO1xuICBsZXQgc3VtRGlmZiA9IDA7XG4gIGZvciAoY29uc3Qgc3Agb2Ygc3BlY2ltZW4uc3BlY3RydW1QZWFrcykge1xuICAgIGNvbnN0IG1hdGNoID0gcmVmLnBlYWtzLmZpbmQoKHApID0+IHAubGFiZWwgPT09IHNwLmxhYmVsKTtcbiAgICBjb25zdCByaCA9IG1hdGNoID8gbWF0Y2guaGVpZ2h0IDogMC4wODtcbiAgICBzdW1EaWZmICs9IE1hdGguYWJzKHNwLmhlaWdodCAtIHJoKTtcbiAgfVxuICByZXR1cm4gTWF0aC5tYXgoMTgsIE1hdGgubWluKDY0LCBNYXRoLnJvdW5kKDc4IC0gc3VtRGlmZiAqIDI0KSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyU3BlY3Ryb21ldGVyKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHRpbWU6IG51bWJlcixcbiAgc3BlY2ltZW46IFNwZWNpbWVuRGF0YSxcbiAgcHJvZ3Jlc3M6IFNwZWNpbWVuUHJvZ3Jlc3MsXG4gIHN0YXRlOiBTcGVjdHJvbWV0ZXJTdGF0ZSxcbiAgc3BlY0ltZzogSFRNTEltYWdlRWxlbWVudCB8IHVuZGVmaW5lZFxuKTogdm9pZCB7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMywgMTgsIDI0LCAwLjYpJztcbiAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gIC8vIFRvcCBWYWN1dW0gTGFzZXIgRXh0cmFjdGlvbiBDaGFtYmVyXG4gIGNvbnN0IGNoYW1iZXJIID0gTWF0aC5taW4oODIsIGggKiAwLjI0KTtcbiAgY29uc3QgcGFkID0gMTY7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOSwgMjcsIDM1LCAwLjkyKSc7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwMCwgMTU1LCA4NCwgMC41NSknO1xuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBjdHguZmlsbFJlY3QocGFkLCAxMiwgdyAtIHBhZCAqIDIsIGNoYW1iZXJIKTtcbiAgY3R4LnN0cm9rZVJlY3QocGFkLCAxMiwgdyAtIHBhZCAqIDIsIGNoYW1iZXJIKTtcblxuICBjb25zdCByb2NrWCA9IHBhZCArIDU2O1xuICBjb25zdCByb2NrWSA9IDEyICsgY2hhbWJlckggKiAwLjU7XG4gIGlmIChzcGVjSW1nICYmIHNwZWNJbWcuY29tcGxldGUgJiYgc3BlY0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgY29uc3QgcyA9IE1hdGgubWluKDU0LCBjaGFtYmVySCAtIDE0KTtcbiAgICBjdHguZHJhd0ltYWdlKHNwZWNJbWcsIHJvY2tYIC0gcyAqIDAuNSwgcm9ja1kgLSBzICogMC41LCBzLCBzKTtcbiAgfVxuXG4gIC8vIExhc2VyIGJlYW0gZHVyaW5nIGV4dHJhY3Rpb25cbiAgaWYgKHN0YXRlLmV4dHJhY3RlZCAmJiBzdGF0ZS5sYXNlckFuaW0gPCAwLjkyKSB7XG4gICAgY29uc3QgcHVsc2UgPSAwLjYgKyAwLjQgKiBNYXRoLnNpbih0aW1lICogNDApO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI0OSwgMTE1LCAyMiwgJHtwdWxzZX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWQgKyAxMiwgMTYpO1xuICAgIGN0eC5saW5lVG8ocm9ja1gsIHJvY2tZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyMjAsIDEzMCwgMC45KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocm9ja1gsIHJvY2tZLCA4ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9XG5cbiAgLy8gQ2hhbWJlciBzdGF0dXMgdGV4dFxuICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICBjdHguZm9udCA9ICc3MDAgMTJweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gIGN0eC5maWxsU3R5bGUgPSBzdGF0ZS5leHRyYWN0ZWQgPyAnIzNlYzRiOCcgOiAnI2YwYjM0Yic7XG4gIGNvbnN0IHN0YXR1c1RleHQgPSAhc3RhdGUuZXh0cmFjdGVkXG4gICAgPyAnVkFDVVVNIENIQU1CRVIgUkVBRFkgXHUyMDIyIEZJUkUgTEFTRVIgVE8gUkVMRUFTRSBUUkFQUEVEIEdBU0VTJ1xuICAgIDogc3RhdGUubGFzZXJBbmltIDwgMC45NVxuICAgID8gJ0xBU0VSIEhFQVRJTkcgU0FNUExFIFx1MjAyMiBFWFRSQUNUSU5HIE5PQkxFLUdBUyBJU09UT1BFUy4uLidcbiAgICA6IHByb2dyZXNzLnNwZWN0cm9tZXRlckRvbmVcbiAgICA/IGBNQVRDSCBDT05GSVJNRUQ6ICR7UkVGRVJFTkNFX1NQRUNUUkFbc3BlY2ltZW4uY29ycmVjdFNwZWN0cnVtUmVmXS5sYWJlbC50b1VwcGVyQ2FzZSgpfWBcbiAgICA6ICdHQVMgU1BFQ1RSVU0gQ0FQVFVSRUQgXHUyMDIyIFNFTEVDVCBBIFJFRkVSRU5DRSBPVkVSTEFZIEJFTE9XIFRPIE1BVENIJztcbiAgY3R4LmZpbGxUZXh0KHN0YXR1c1RleHQsIHBhZCArIDEwMiwgMTIgKyBjaGFtYmVySCAqIDAuNDIpO1xuXG4gIGlmIChzdGF0ZS5zZWxlY3RlZFJlZikge1xuICAgIGNvbnN0IGNvcnIgPSBjb21wdXRlQ29ycmVsYXRpb24oc3BlY2ltZW4sIHN0YXRlLnNlbGVjdGVkUmVmKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvcnIgPj0gOTAgPyAnIzRlYzQ3ZCcgOiAnI2YwYjM0Yic7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgYE9WRVJMQVk6ICR7UkVGRVJFTkNFX1NQRUNUUkFbc3RhdGUuc2VsZWN0ZWRSZWZdLnNob3J0TGFiZWwudG9VcHBlckNhc2UoKX0gIHwgIE1BVENIIENPUlJFTEFUSU9OOiAke2NvcnJ9JWAsXG4gICAgICBwYWQgKyAxMDIsXG4gICAgICAxMiArIGNoYW1iZXJIICogMC43NFxuICAgICk7XG4gIH0gZWxzZSBpZiAoc3RhdGUubWlzbWF0Y2hNc2cpIHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmODcxNzEnO1xuICAgIGN0eC5maWxsVGV4dChzdGF0ZS5taXNtYXRjaE1zZywgcGFkICsgMTAyLCAxMiArIGNoYW1iZXJIICogMC43NCk7XG4gIH1cbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyBNYWluIE1hc3MgU3BlY3RydW0gT3NjaWxsb3Njb3BlIENoYXJ0XG4gIGNvbnN0IGNoYXJ0WCA9IHBhZDtcbiAgY29uc3QgY2hhcnRZID0gMjQgKyBjaGFtYmVySDtcbiAgY29uc3QgY2hhcnRXID0gdyAtIHBhZCAqIDI7XG4gIGNvbnN0IGNoYXJ0SCA9IE1hdGgubWF4KDEyMCwgaCAtIGNoYXJ0WSAtIDE2KTtcblxuICBjdHguc2F2ZSgpO1xuICBjdHguZmlsbFN0eWxlID0gJyMwYzEzMTknO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg2MiwgMTk2LCAxODQsIDAuNSknO1xuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBjdHguZmlsbFJlY3QoY2hhcnRYLCBjaGFydFksIGNoYXJ0VywgY2hhcnRIKTtcbiAgY3R4LnN0cm9rZVJlY3QoY2hhcnRYLCBjaGFydFksIGNoYXJ0VywgY2hhcnRIKTtcblxuICAvLyBHcmlkbGluZXNcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNjIsIDE5NiwgMTg0LCAwLjEyKSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBmb3IgKGxldCBpID0gMTsgaSA8PSA0OyBpKyspIHtcbiAgICBjb25zdCBneSA9IGNoYXJ0WSArIChjaGFydEggLSAzMCkgKiAoaSAvIDQpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGNoYXJ0WCwgZ3kpO1xuICAgIGN0eC5saW5lVG8oY2hhcnRYICsgY2hhcnRXLCBneSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgY29uc3QgYmFzZUxpbmVZID0gY2hhcnRZICsgY2hhcnRIIC0gMjg7XG4gIGNvbnN0IG1heEJhckggPSBjaGFydEggLSA1NDtcblxuICAvLyBEcmF3IG1lYXN1cmVkIHNwZWNpbWVuIHBlYWtzIGlmIGV4dHJhY3RlZFxuICBpZiAoc3RhdGUuZXh0cmFjdGVkKSB7XG4gICAgY29uc3QgZ3JvdyA9IE1hdGgubWluKDEsIHN0YXRlLmxhc2VyQW5pbSAqIDEuMTUpO1xuICAgIGZvciAoY29uc3QgcGVhayBvZiBzcGVjaW1lbi5zcGVjdHJ1bVBlYWtzKSB7XG4gICAgICBjb25zdCBweCA9IGNoYXJ0WCArIDI2ICsgcGVhay54ICogKGNoYXJ0VyAtIDUyKTtcbiAgICAgIGNvbnN0IGJoID0gcGVhay5oZWlnaHQgKiBtYXhCYXJIICogZ3JvdztcbiAgICAgIGNvbnN0IGJhclcgPSBNYXRoLm1heCgxOCwgTWF0aC5taW4oMzQsIGNoYXJ0VyAqIDAuMDU1KSk7XG5cbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQocHgsIGJhc2VMaW5lWSAtIGJoLCBweCwgYmFzZUxpbmVZKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHBlYWsuY29sb3IpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjAsIDM1LCA0NSwgMC4zKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QocHggLSBiYXJXICogMC41LCBiYXNlTGluZVkgLSBiaCwgYmFyVywgYmgpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwZWFrLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KHB4IC0gYmFyVyAqIDAuNSwgYmFzZUxpbmVZIC0gYmgsIGJhclcsIGJoKTtcblxuICAgICAgLy8gSXNvdG9wZSBsYWJlbFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZTJlOGYwJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChwZWFrLmxhYmVsLCBweCwgYmFzZUxpbmVZICsgMTYpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTcwLCAxODIsIDE5NCwgMC41NSknO1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdBV0FJVElORyBHQVMgRVhUUkFDVElPTi4uLicsIGNoYXJ0WCArIGNoYXJ0VyAqIDAuNSwgY2hhcnRZICsgY2hhcnRIICogMC41KTtcbiAgfVxuXG4gIC8vIERyYXcgUmVmZXJlbmNlIE92ZXJsYXkgRGFzaGVkIE1hcmtlcnMgaWYgc2VsZWN0ZWRcbiAgaWYgKHN0YXRlLmV4dHJhY3RlZCAmJiBzdGF0ZS5zZWxlY3RlZFJlZikge1xuICAgIGNvbnN0IHJlZiA9IFJFRkVSRU5DRV9TUEVDVFJBW3N0YXRlLnNlbGVjdGVkUmVmXTtcbiAgICBjb25zdCBpc01hdGNoID0gc3RhdGUuc2VsZWN0ZWRSZWYgPT09IHNwZWNpbWVuLmNvcnJlY3RTcGVjdHJ1bVJlZjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc01hdGNoID8gJyM0ZWM0N2QnIDogJyNmODcxNzEnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgZm9yIChjb25zdCBycCBvZiByZWYucGVha3MpIHtcbiAgICAgIGNvbnN0IHB4ID0gY2hhcnRYICsgMjYgKyBycC54ICogKGNoYXJ0VyAtIDUyKTtcbiAgICAgIGNvbnN0IHJ5ID0gYmFzZUxpbmVZIC0gcnAuaGVpZ2h0ICogbWF4QmFySDtcbiAgICAgIGNvbnN0IGhhbGZXID0gTWF0aC5tYXgoMTQsIE1hdGgubWluKDI0LCBjaGFydFcgKiAwLjA0KSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4IC0gaGFsZlcsIHJ5KTtcbiAgICAgIGN0eC5saW5lVG8ocHggKyBoYWxmVywgcnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTbWFsbCBkaWFtb25kIG1hcmtlclxuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc01hdGNoID8gJyM0ZWM0N2QnIDogJyNmODcxNzEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcnksIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICB9XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IGluaXRBdWRpbywgaXNNdXRlZCwgcGxheVNmeCwgdG9nZ2xlTXV0ZSwgdW5sb2NrQW5kU3RhcnRCZ20gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEdMT1NTQVJZLCBHTE9TU0FSWV9MSVNUIH0gZnJvbSAnLi9kYXRhL2dsb3NzYXJ5JztcbmltcG9ydCB7XG4gIE1FVEVPUklURV9UWVBFUyxcbiAgUEFSRU5UX1dPUkxEUyxcbiAgUkVGRVJFTkNFX1NQRUNUUkEsXG4gIFNQRUNJTUVOUyxcbiAgZ2V0U3BlY2ltZW5CeUlkLFxufSBmcm9tICcuL2RhdGEvc3BlY2ltZW5zJztcbmltcG9ydCB7IGdldFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vZGF0YS90dXRvcmlhbCc7XG5pbXBvcnQge1xuICBEZW5zaXR5U3RhdGUsXG4gIGNyZWF0ZURlbnNpdHlTdGF0ZSxcbiAgaGFuZGxlRGVuc2l0eUNsaWNrLFxuICByZW5kZXJEZW5zaXR5LFxuICB0cmlnZ2VyU3VibWVyZ2UsXG4gIHRyaWdnZXJXZWlnaCxcbiAgdXBkYXRlRGVuc2l0eSxcbn0gZnJvbSAnLi9pbnN0cnVtZW50cy9kZW5zaXR5JztcbmltcG9ydCB7XG4gIE1hZ25ldGlzbVN0YXRlLFxuICBjcmVhdGVNYWduZXRpc21TdGF0ZSxcbiAgaGFuZGxlTWFnbmV0UG9pbnRlckRvd24sXG4gIGhhbmRsZU1hZ25ldFBvaW50ZXJNb3ZlLFxuICBoYW5kbGVNYWduZXRQb2ludGVyVXAsXG4gIHJlbmRlck1hZ25ldGlzbSxcbiAgdHJpZ2dlckF1dG9NYWduZXRUZXN0LFxuICB1cGRhdGVNYWduZXRpc20sXG59IGZyb20gJy4vaW5zdHJ1bWVudHMvbWFnbmV0aXNtJztcbmltcG9ydCB7XG4gIE1pY3Jvc2NvcGVTdGF0ZSxcbiAgY3JlYXRlTWljcm9zY29wZVN0YXRlLFxuICBoYW5kbGVNaWNyb3Njb3BlUG9pbnRlckRvd24sXG4gIGhhbmRsZU1pY3Jvc2NvcGVQb2ludGVyTW92ZSxcbiAgaGFuZGxlTWljcm9zY29wZVBvaW50ZXJVcCxcbiAgcmVuZGVyTWljcm9zY29wZSxcbiAgdXBkYXRlTWljcm9zY29wZSxcbn0gZnJvbSAnLi9pbnN0cnVtZW50cy9taWNyb3Njb3BlJztcbmltcG9ydCB7XG4gIFNwZWN0cm9tZXRlclN0YXRlLFxuICBjb21wdXRlQ29ycmVsYXRpb24sXG4gIGNyZWF0ZVNwZWN0cm9tZXRlclN0YXRlLFxuICByZW5kZXJTcGVjdHJvbWV0ZXIsXG4gIHRyaWdnZXJMYXNlckV4dHJhY3Rpb24sXG4gIHVwZGF0ZVNwZWN0cm9tZXRlcixcbn0gZnJvbSAnLi9pbnN0cnVtZW50cy9zcGVjdHJvbWV0ZXInO1xuaW1wb3J0IHtcbiAgTWV0ZW9yaXRlVHlwZUlkLFxuICBQYXJlbnRXb3JsZElkLFxuICBTYXZlU3RhdGUsXG4gIFNwZWNpbWVuRGF0YSxcbiAgU3BlY2ltZW5Qcm9ncmVzcyxcbiAgU3BlY3RydW1SZWZJZCxcbiAgVG9vbElkLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnbWV0ZW9yaXRlX2ZvcmVuc2ljc19zYXZlX3YxJztcblxuZnVuY3Rpb24gY3JlYXRlRW1wdHlQcm9ncmVzcygpOiBTcGVjaW1lblByb2dyZXNzIHtcbiAgcmV0dXJuIHtcbiAgICB0YWdnZWRUYXJnZXRJZHM6IFtdLFxuICAgIG1pY3Jvc2NvcGVEb25lOiBmYWxzZSxcbiAgICBtYWduZXRpc21Eb25lOiBmYWxzZSxcbiAgICBkZW5zaXR5RG9uZTogZmFsc2UsXG4gICAgc3BlY3Ryb21ldGVyRG9uZTogZmFsc2UsXG4gICAgY2xhc3NpZmllZDogZmFsc2UsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRTYXZlKCk6IFNhdmVTdGF0ZSB7XG4gIGNvbnN0IHByb2dyZXNzOiBSZWNvcmQ8c3RyaW5nLCBTcGVjaW1lblByb2dyZXNzPiA9IHt9O1xuICBmb3IgKGNvbnN0IHMgb2YgU1BFQ0lNRU5TKSB7XG4gICAgcHJvZ3Jlc3Nbcy5pZF0gPSBjcmVhdGVFbXB0eVByb2dyZXNzKCk7XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGFjdGl2ZVNwZWNpbWVuSWQ6IFNQRUNJTUVOU1swXS5pZCxcbiAgICB0dXRvcmlhbERvbmU6IGZhbHNlLFxuICAgIHNlZW5Db25jZXB0czogW10sXG4gICAgcHJvZ3Jlc3MsXG4gICAgc2NvcmU6IDAsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVTdGF0ZSB7XG4gIGNvbnN0IGJhc2UgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIGJhc2U7XG4gIGNvbnN0IHIgPSByYXcgYXMgUGFydGlhbDxTYXZlU3RhdGU+O1xuICBjb25zdCB2YWxpZFNwZWMgPSBTUEVDSU1FTlMuc29tZSgocykgPT4gcy5pZCA9PT0gci5hY3RpdmVTcGVjaW1lbklkKVxuICAgID8gKHIuYWN0aXZlU3BlY2ltZW5JZCBhcyBzdHJpbmcpXG4gICAgOiBiYXNlLmFjdGl2ZVNwZWNpbWVuSWQ7XG4gIGNvbnN0IG1lcmdlZFByb2dyZXNzOiBSZWNvcmQ8c3RyaW5nLCBTcGVjaW1lblByb2dyZXNzPiA9IHt9O1xuICBmb3IgKGNvbnN0IHMgb2YgU1BFQ0lNRU5TKSB7XG4gICAgY29uc3QgcCA9IHIucHJvZ3Jlc3M/LltzLmlkXTtcbiAgICBtZXJnZWRQcm9ncmVzc1tzLmlkXSA9IHtcbiAgICAgIHRhZ2dlZFRhcmdldElkczogQXJyYXkuaXNBcnJheShwPy50YWdnZWRUYXJnZXRJZHMpID8gcC50YWdnZWRUYXJnZXRJZHMgOiBbXSxcbiAgICAgIG1pY3Jvc2NvcGVEb25lOiBCb29sZWFuKHA/Lm1pY3Jvc2NvcGVEb25lKSxcbiAgICAgIG1hZ25ldGlzbURvbmU6IEJvb2xlYW4ocD8ubWFnbmV0aXNtRG9uZSksXG4gICAgICBkZW5zaXR5RG9uZTogQm9vbGVhbihwPy5kZW5zaXR5RG9uZSksXG4gICAgICBzcGVjdHJvbWV0ZXJEb25lOiBCb29sZWFuKHA/LnNwZWN0cm9tZXRlckRvbmUpLFxuICAgICAgY2xhc3NpZmllZDogQm9vbGVhbihwPy5jbGFzc2lmaWVkKSxcbiAgICB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBhY3RpdmVTcGVjaW1lbklkOiB2YWxpZFNwZWMsXG4gICAgdHV0b3JpYWxEb25lOiBCb29sZWFuKHIudHV0b3JpYWxEb25lKSxcbiAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkoci5zZWVuQ29uY2VwdHMpID8gci5zZWVuQ29uY2VwdHMgOiBbXSxcbiAgICBwcm9ncmVzczogbWVyZ2VkUHJvZ3Jlc3MsXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyLnNjb3JlKSA/IChyLnNjb3JlIGFzIG51bWJlcikgOiAwLFxuICB9O1xufVxuXG4vLyBJbWFnZSBjYWNoZVxuY29uc3QgaW1hZ2VzOiBSZWNvcmQ8c3RyaW5nLCBIVE1MSW1hZ2VFbGVtZW50PiA9IHt9O1xuZnVuY3Rpb24gbG9hZEltYWdlKGtleTogc3RyaW5nLCBzcmM6IHN0cmluZyk6IHZvaWQge1xuICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgaW1nLnNyYyA9IHNyYztcbiAgaW1hZ2VzW2tleV0gPSBpbWc7XG59XG5cbi8vIEFwcGxpY2F0aW9uIHJ1bnRpbWUgc3RhdGVcbmxldCBzYXZlOiBTYXZlU3RhdGUgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xubGV0IHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xubGV0IGFjdGl2ZVRvb2w6IFRvb2xJZCA9ICdtaWNyb3Njb3BlJztcbmxldCBwYXVzZWQgPSBmYWxzZTtcbmxldCBzaW1UaW1lID0gMDtcbmxldCBsYXN0RnJhbWVUcyA9IDA7XG5cbmxldCBtaWNyb1N0YXRlOiBNaWNyb3Njb3BlU3RhdGUgPSBjcmVhdGVNaWNyb3Njb3BlU3RhdGUoKTtcbmxldCBtYWdTdGF0ZTogTWFnbmV0aXNtU3RhdGUgPSBjcmVhdGVNYWduZXRpc21TdGF0ZSgpO1xubGV0IGRlbnNTdGF0ZTogRGVuc2l0eVN0YXRlID0gY3JlYXRlRGVuc2l0eVN0YXRlKGZhbHNlLCBTUEVDSU1FTlNbMF0pO1xubGV0IHNwZWNTdGF0ZTogU3BlY3Ryb21ldGVyU3RhdGUgPSBjcmVhdGVTcGVjdHJvbWV0ZXJTdGF0ZShmYWxzZSwgU1BFQ0lNRU5TWzBdKTtcblxubGV0IHNlbGVjdGVkVHlwZUNob2ljZTogTWV0ZW9yaXRlVHlwZUlkIHwgbnVsbCA9IG51bGw7XG5sZXQgc2VsZWN0ZWRXb3JsZENob2ljZTogUGFyZW50V29ybGRJZCB8IG51bGwgPSBudWxsO1xuXG4vLyBBbWJpZW50IGR1c3QgbW90ZXMgZm9yIHRoZSB3YXJtIGxhYiBkZXNrIGNhbnZhc1xuY29uc3QgZHVzdE1vdGVzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogMjggfSwgKF8sIGkpID0+ICh7XG4gIHg6IChpICogMC4xMzcpICUgMSxcbiAgeTogKGkgKiAwLjI5MykgJSAxLFxuICByOiAxLjEgKyAoaSAlIDMpICogMC44LFxuICB2eDogKGkgJSAyID09PSAwID8gMSA6IC0xKSAqICgwLjAwNCArIChpICUgNSkgKiAwLjAwMiksXG4gIHZ5OiAtMC4wMDMgLSAoaSAlIDQpICogMC4wMDIsXG4gIHBoYXNlOiBpICogMS4xLFxufSkpO1xuXG4vLyBET00gcmVmZXJlbmNlc1xuY29uc3QgYmdDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmctY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCBiZ0N0eCA9IGJnQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuY29uc3Qgc3RhZ2VDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCBzdGFnZUN0eCA9IHN0YWdlQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuXG5jb25zdCB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbmNvbnN0IGxhYlNoZWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1zaGVsbCcpITtcbmNvbnN0IGxhYkJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFiLWJvZHknKSE7XG5jb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IHNwZWNpbWVuUGlsbHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjaW1lbi1waWxscycpITtcbmNvbnN0IHNjb3JlQ2hpcEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLWNoaXAnKSE7XG5jb25zdCBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGluc3RydW1lbnREb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3RydW1lbnQtZG9jaycpITtcbmNvbnN0IHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbmNvbnN0IHR1dFN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtdGFnJykhO1xuY29uc3QgdHV0TXNnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1tc2cnKSE7XG5jb25zdCBidG5Ta2lwVHV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1za2lwLXR1dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgY29udHJvbFN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtc3RyaXAnKSE7XG5jb25zdCBqb3VybmFsVGh1bWJJbWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC10aHVtYi1pbWcnKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuY29uc3Qgam91cm5hbFNwZWNDb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtc3BlYy1jb2RlJykhO1xuY29uc3Qgam91cm5hbFNwZWNMb2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1zcGVjLWxvYycpITtcbmNvbnN0IGpvdXJuYWxTY3JvbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1zY3JvbGwnKSE7XG5jb25zdCBidG5DbGFzc2lmeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xhc3NpZnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IG1vYlRhYldvcmtzdGF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vYi10YWItd29ya3N0YXRpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IG1vYlRhYkpvdXJuYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9iLXRhYi1qb3VybmFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbi8vIE1vZGFsc1xuY29uc3QgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG5jb25zdCBjb25jZXB0RXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWV5ZWJyb3cnKSE7XG5jb25zdCBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbmNvbnN0IGNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbmNvbnN0IGNvbmNlcHRSZWFsd29ybGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1yZWFsd29ybGQnKSE7XG5jb25zdCBidG5Db25jZXB0T2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuY29uc3QgY2xhc3NpZnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFzc2lmeS1tb2RhbCcpITtcbmNvbnN0IGNsYXNzaWZ5SGVhZGluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFzc2lmeS1oZWFkaW5nJykhO1xuY29uc3QgdHlwZUNob2ljZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0eXBlLWNob2ljZXMnKSE7XG5jb25zdCB3b3JsZENob2ljZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JsZC1jaG9pY2VzJykhO1xuY29uc3QgY2xhc3NpZnlGZWVkYmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFzc2lmeS1mZWVkYmFjaycpITtcbmNvbnN0IGJ0bkNsYXNzaWZ5Q2FuY2VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGFzc2lmeS1jYW5jZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0bkNsYXNzaWZ5U3VibWl0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGFzc2lmeS1zdWJtaXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuY29uc3QgcmVwb3J0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LW1vZGFsJykhO1xuY29uc3QgcmVwb3J0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LXRpdGxlJykhO1xuY29uc3QgcmVwb3J0SW1nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1pbWcnKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuY29uc3QgcmVwb3J0TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LWxhYmVsJykhO1xuY29uc3QgcmVwb3J0T3JpZ2luID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1vcmlnaW4nKSE7XG5jb25zdCByZXBvcnRBZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LWFnZScpITtcbmNvbnN0IHJlcG9ydFN0b3J5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1zdG9yeScpITtcbmNvbnN0IHJlcG9ydFRha2Vhd2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC10YWtlYXdheScpITtcbmNvbnN0IGJ0blJlcG9ydENsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBvcnQtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blJlcG9ydE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcG9ydC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbmNvbnN0IGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG5jb25zdCBnbG9zc2FyeUxpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuY29uc3QgYnRuR2xvc3NhcnlDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuZnVuY3Rpb24gZ2V0QWN0aXZlU3BlY2ltZW4oKTogU3BlY2ltZW5EYXRhIHtcbiAgcmV0dXJuIGdldFNwZWNpbWVuQnlJZChzYXZlLmFjdGl2ZVNwZWNpbWVuSWQpO1xufVxuXG5mdW5jdGlvbiBnZXRBY3RpdmVQcm9ncmVzcygpOiBTcGVjaW1lblByb2dyZXNzIHtcbiAgY29uc3QgaWQgPSBzYXZlLmFjdGl2ZVNwZWNpbWVuSWQ7XG4gIGlmICghc2F2ZS5wcm9ncmVzc1tpZF0pIHtcbiAgICBzYXZlLnByb2dyZXNzW2lkXSA9IGNyZWF0ZUVtcHR5UHJvZ3Jlc3MoKTtcbiAgfVxuICByZXR1cm4gc2F2ZS5wcm9ncmVzc1tpZF07XG59XG5cbmZ1bmN0aW9uIGNvdW50RXZpZGVuY2UocDogU3BlY2ltZW5Qcm9ncmVzcyk6IG51bWJlciB7XG4gIHJldHVybiAoXG4gICAgKHAubWljcm9zY29wZURvbmUgPyAxIDogMCkgK1xuICAgIChwLm1hZ25ldGlzbURvbmUgPyAxIDogMCkgK1xuICAgIChwLmRlbnNpdHlEb25lID8gMSA6IDApICtcbiAgICAocC5zcGVjdHJvbWV0ZXJEb25lID8gMSA6IDApXG4gICk7XG59XG5cbmZ1bmN0aW9uIGNvdW50Q29tcGxldGVkU3BlY2ltZW5zKCk6IG51bWJlciB7XG4gIHJldHVybiBTUEVDSU1FTlMuZmlsdGVyKChzKSA9PiBzYXZlLnByb2dyZXNzW3MuaWRdPy5jbGFzc2lmaWVkKS5sZW5ndGg7XG59XG5cbmZ1bmN0aW9uIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHNhdmUpO1xufVxuXG5mdW5jdGlvbiBzaG93Q29uY2VwdFBvcHVwKGdsb3NzYXJ5SWQ6IHN0cmluZywgZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICBjb25zdCBlbnRyeSA9IEdMT1NTQVJZW2dsb3NzYXJ5SWRdO1xuICBpZiAoIWVudHJ5KSByZXR1cm47XG4gIGlmICghZm9yY2UgJiYgc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoZ2xvc3NhcnlJZCkpIHJldHVybjtcbiAgaWYgKCFzYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhnbG9zc2FyeUlkKSkge1xuICAgIHNhdmUuc2VlbkNvbmNlcHRzLnB1c2goZ2xvc3NhcnlJZCk7XG4gICAgcGVyc2lzdFByb2dyZXNzKCk7XG4gIH1cbiAgY29uY2VwdEV5ZWJyb3cudGV4dENvbnRlbnQgPSBmb3JjZSA/ICdTY2llbmNlIFJlZmVyZW5jZScgOiAnRmllbGQgTm90ZSBcdTIwMjIgTmV3IENvbmNlcHQgVW5sb2NrZWQnO1xuICBjb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBlbnRyeS50ZXJtO1xuICBjb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGVudHJ5LmRlZmluaXRpb247XG4gIGNvbmNlcHRSZWFsd29ybGQuaW5uZXJIVE1MID0gYDxzdHJvbmc+UmVhbC1Xb3JsZCBMYWIgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtlbnRyeS5yZWFsV29ybGR9YDtcbiAgY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xufVxuXG5mdW5jdGlvbiByZXNldEluc3RydW1lbnRzRm9yQWN0aXZlU3BlY2ltZW4oKTogdm9pZCB7XG4gIGNvbnN0IHNwZWMgPSBnZXRBY3RpdmVTcGVjaW1lbigpO1xuICBjb25zdCBwcm9nID0gZ2V0QWN0aXZlUHJvZ3Jlc3MoKTtcbiAgbWljcm9TdGF0ZSA9IGNyZWF0ZU1pY3Jvc2NvcGVTdGF0ZSgpO1xuICBtYWdTdGF0ZSA9IGNyZWF0ZU1hZ25ldGlzbVN0YXRlKCk7XG4gIGRlbnNTdGF0ZSA9IGNyZWF0ZURlbnNpdHlTdGF0ZShwcm9nLmRlbnNpdHlEb25lLCBzcGVjKTtcbiAgc3BlY1N0YXRlID0gY3JlYXRlU3BlY3Ryb21ldGVyU3RhdGUocHJvZy5zcGVjdHJvbWV0ZXJEb25lLCBzcGVjKTtcbn1cblxuZnVuY3Rpb24gc2VsZWN0U3BlY2ltZW4oaWQ6IHN0cmluZyk6IHZvaWQge1xuICBpZiAoIVNQRUNJTUVOUy5zb21lKChzKSA9PiBzLmlkID09PSBpZCkpIHJldHVybjtcbiAgc2F2ZS5hY3RpdmVTcGVjaW1lbklkID0gaWQ7XG4gIGFjdGl2ZVRvb2wgPSAnbWljcm9zY29wZSc7XG4gIHJlc2V0SW5zdHJ1bWVudHNGb3JBY3RpdmVTcGVjaW1lbigpO1xuICByZW5kZXJBbGxVSSgpO1xuICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbn1cblxuZnVuY3Rpb24gc2V0VG9vbCh0b29sOiBUb29sSWQpOiB2b2lkIHtcbiAgYWN0aXZlVG9vbCA9IHRvb2w7XG4gIHBsYXlTZngoJ2NsaWNrJyk7XG4gIGlmICh0b29sID09PSAnbWFnbmV0aXNtJykgc2hvd0NvbmNlcHRQb3B1cCgnbWFnbmV0aXNtJyk7XG4gIGlmICh0b29sID09PSAnZGVuc2l0eScpIHNob3dDb25jZXB0UG9wdXAoJ2RlbnNpdHknKTtcbiAgaWYgKHRvb2wgPT09ICdzcGVjdHJvbWV0ZXInKSBzaG93Q29uY2VwdFBvcHVwKCdub2JsZV9nYXMnKTtcbiAgcmVuZGVyQWxsVUkoKTtcbn1cblxuZnVuY3Rpb24gcmVuZGVyU3BlY2ltZW5QaWxscygpOiB2b2lkIHtcbiAgc3BlY2ltZW5QaWxsc0VsLmlubmVySFRNTCA9ICcnO1xuICBmb3IgKGNvbnN0IHMgb2YgU1BFQ0lNRU5TKSB7XG4gICAgY29uc3QgZG9uZSA9IHNhdmUucHJvZ3Jlc3Nbcy5pZF0/LmNsYXNzaWZpZWQ7XG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuLmNsYXNzTmFtZSA9IGBzcGVjLXBpbGwke3MuaWQgPT09IHNhdmUuYWN0aXZlU3BlY2ltZW5JZCA/ICcgYWN0aXZlJyA6ICcnfSR7ZG9uZSA/ICcgZG9uZScgOiAnJ31gO1xuICAgIGJ0bi50ZXh0Q29udGVudCA9IGRvbmUgPyBgXHUyNzEzICR7cy5jb2RlfWAgOiBzLmNvZGU7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHNlbGVjdFNwZWNpbWVuKHMuaWQpO1xuICAgIH0pO1xuICAgIHNwZWNpbWVuUGlsbHNFbC5hcHBlbmRDaGlsZChidG4pO1xuICB9XG4gIGNvbnN0IGRvbmVDb3VudCA9IGNvdW50Q29tcGxldGVkU3BlY2ltZW5zKCk7XG4gIHNjb3JlQ2hpcEVsLnRleHRDb250ZW50ID0gYCR7ZG9uZUNvdW50fS8ke1NQRUNJTUVOUy5sZW5ndGh9IEN1cmF0ZWRgO1xufVxuXG5mdW5jdGlvbiByZW5kZXJJbnN0cnVtZW50RG9jaygpOiB2b2lkIHtcbiAgY29uc3QgcHJvZyA9IGdldEFjdGl2ZVByb2dyZXNzKCk7XG4gIGNvbnN0IHR1dCA9IGdldFR1dG9yaWFsU3RlcChzYXZlLmFjdGl2ZVNwZWNpbWVuSWQsIGFjdGl2ZVRvb2wsIHByb2csIHNhdmUudHV0b3JpYWxEb25lKTtcbiAgY29uc3QgYnV0dG9ucyA9IGluc3RydW1lbnREb2NrLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudG9vbC10YWInKTtcbiAgYnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICBjb25zdCB0b29sID0gYnRuLmRhdGFzZXQudG9vbCBhcyBUb29sSWQ7XG4gICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRvb2wgPT09IGFjdGl2ZVRvb2wpO1xuICAgIGNvbnN0IGxvZ2dlZCA9XG4gICAgICAodG9vbCA9PT0gJ21pY3Jvc2NvcGUnICYmIHByb2cubWljcm9zY29wZURvbmUpIHx8XG4gICAgICAodG9vbCA9PT0gJ21hZ25ldGlzbScgJiYgcHJvZy5tYWduZXRpc21Eb25lKSB8fFxuICAgICAgKHRvb2wgPT09ICdkZW5zaXR5JyAmJiBwcm9nLmRlbnNpdHlEb25lKSB8fFxuICAgICAgKHRvb2wgPT09ICdzcGVjdHJvbWV0ZXInICYmIHByb2cuc3BlY3Ryb21ldGVyRG9uZSk7XG4gICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2xvZ2dlZCcsIGxvZ2dlZCk7XG4gICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3B1bHNlLWd1aWRlJywgQm9vbGVhbih0dXQgJiYgdHV0LmhpZ2hsaWdodFRvb2wgPT09IHRvb2wgJiYgdG9vbCAhPT0gYWN0aXZlVG9vbCkpO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVuZGVyVHV0b3JpYWxCYW5uZXIoKTogdm9pZCB7XG4gIGNvbnN0IHByb2cgPSBnZXRBY3RpdmVQcm9ncmVzcygpO1xuICBjb25zdCB0dXQgPSBnZXRUdXRvcmlhbFN0ZXAoc2F2ZS5hY3RpdmVTcGVjaW1lbklkLCBhY3RpdmVUb29sLCBwcm9nLCBzYXZlLnR1dG9yaWFsRG9uZSk7XG4gIGlmICghdHV0KSB7XG4gICAgdHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgYnRuQ2xhc3NpZnkuY2xhc3NMaXN0LnJlbW92ZSgncHVsc2UtZ3VpZGUnKTtcbiAgICByZXR1cm47XG4gIH1cbiAgdHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIHR1dFN0ZXBUYWcudGV4dENvbnRlbnQgPSBgU3RlcCAke3R1dC5zdGVwSW5kZXh9LyR7dHV0LnRvdGFsU3RlcHN9YDtcbiAgdHV0TXNnLnRleHRDb250ZW50ID0gdHV0Lm1lc3NhZ2U7XG4gIGJ0bkNsYXNzaWZ5LmNsYXNzTGlzdC50b2dnbGUoJ3B1bHNlLWd1aWRlJywgQm9vbGVhbih0dXQuaGlnaGxpZ2h0Q2xhc3NpZnkpKTtcbn1cblxuZnVuY3Rpb24gcmVuZGVyQ29udHJvbFN0cmlwKCk6IHZvaWQge1xuICBjb25zdCBzcGVjID0gZ2V0QWN0aXZlU3BlY2ltZW4oKTtcbiAgY29uc3QgcHJvZyA9IGdldEFjdGl2ZVByb2dyZXNzKCk7XG4gIGNvbnRyb2xTdHJpcC5pbm5lckhUTUwgPSAnJztcblxuICBjb25zdCBsZWZ0R3JvdXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgbGVmdEdyb3VwLmNsYXNzTmFtZSA9ICdjb250cm9sLWdyb3VwJztcbiAgY29uc3QgcmlnaHRHcm91cCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICByaWdodEdyb3VwLmNsYXNzTmFtZSA9ICdjb250cm9sLWdyb3VwJztcblxuICBpZiAoYWN0aXZlVG9vbCA9PT0gJ21pY3Jvc2NvcGUnKSB7XG4gICAgY29uc3QgYnRuUG9sID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuUG9sLmNsYXNzTmFtZSA9IGBidG4tc2Vjb25kYXJ5JHttaWNyb1N0YXRlLnBvbGFyaXplZFhQTCA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgYnRuUG9sLnRleHRDb250ZW50ID0gbWljcm9TdGF0ZS5wb2xhcml6ZWRYUEwgPyAnTGlnaHQ6IFBvbGFyaXplZCAoWFBMKScgOiAnTGlnaHQ6IFBsYWluIChQUEwpJztcbiAgICBidG5Qb2wuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBtaWNyb1N0YXRlLnBvbGFyaXplZFhQTCA9ICFtaWNyb1N0YXRlLnBvbGFyaXplZFhQTDtcbiAgICAgIHBsYXlTZngoJ2ZvY3VzJyk7XG4gICAgICBzaG93Q29uY2VwdFBvcHVwKCdwb2xhcml6ZWRfbGlnaHQnKTtcbiAgICAgIHJlbmRlckNvbnRyb2xTdHJpcCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYnRuWm9vbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGJ0blpvb20uY2xhc3NOYW1lID0gYGJ0bi1zZWNvbmRhcnkke21pY3JvU3RhdGUuem9vbSA+IDEuMiA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgYnRuWm9vbS50ZXh0Q29udGVudCA9IG1pY3JvU3RhdGUuem9vbSA+IDEuMiA/ICdab29tOiA2MFx1MDBENycgOiAnWm9vbTogNDBcdTAwRDcnO1xuICAgIGJ0blpvb20uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBtaWNyb1N0YXRlLnpvb20gPSBtaWNyb1N0YXRlLnpvb20gPiAxLjIgPyAxLjAgOiAxLjQ1O1xuICAgICAgcGxheVNmeCgnZm9jdXMnLCAxLjEpO1xuICAgICAgcmVuZGVyQ29udHJvbFN0cmlwKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBidG5DZW50ZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG5DZW50ZXIuY2xhc3NOYW1lID0gJ2J0bi1zZWNvbmRhcnknO1xuICAgIGJ0bkNlbnRlci50ZXh0Q29udGVudCA9ICdDZW50ZXIgU2xpZGUnO1xuICAgIGJ0bkNlbnRlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG1pY3JvU3RhdGUucGFuWCA9IDA7XG4gICAgICBtaWNyb1N0YXRlLnBhblkgPSAwO1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICB9KTtcblxuICAgIGxlZnRHcm91cC5hcHBlbmQoYnRuUG9sLCBidG5ab29tLCBidG5DZW50ZXIpO1xuXG4gICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgYmFkZ2UuY2xhc3NOYW1lID0gJ3JlYWRvdXQtYmFkZ2UnO1xuICAgIGJhZGdlLnRleHRDb250ZW50ID0gcHJvZy5taWNyb3Njb3BlRG9uZVxuICAgICAgPyAnVGhpbiBTZWN0aW9uIExvZ2dlZCBcdTI3MTMnXG4gICAgICA6IGBEcmFnIHRvIHBhbiBcdTIwMjIgVGFwIGdsb3dpbmcgcmluZ3MgKCR7cHJvZy50YWdnZWRUYXJnZXRJZHMubGVuZ3RofS8ke3NwZWMubWljcm9zY29wZVRhcmdldHMubGVuZ3RofSlgO1xuICAgIHJpZ2h0R3JvdXAuYXBwZW5kKGJhZGdlKTtcbiAgfSBlbHNlIGlmIChhY3RpdmVUb29sID09PSAnbWFnbmV0aXNtJykge1xuICAgIGNvbnN0IGJ0blRlc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG5UZXN0LmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgYnRuVGVzdC5zdHlsZS5taW5IZWlnaHQgPSAnNDBweCc7XG4gICAgYnRuVGVzdC5zdHlsZS5wYWRkaW5nID0gJzZweCAxNnB4JztcbiAgICBidG5UZXN0LnN0eWxlLmZvbnRTaXplID0gJzE1cHgnO1xuICAgIGJ0blRlc3QudGV4dENvbnRlbnQgPSBwcm9nLm1hZ25ldGlzbURvbmUgPyAnUmV0ZXN0IE1hZ25ldCBQdWxsJyA6ICdSdW4gTWFnbmV0aWMgVGVzdCc7XG4gICAgYnRuVGVzdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0cmlnZ2VyQXV0b01hZ25ldFRlc3QobWFnU3RhdGUpO1xuICAgIH0pO1xuICAgIGxlZnRHcm91cC5hcHBlbmQoYnRuVGVzdCk7XG5cbiAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBiYWRnZS5jbGFzc05hbWUgPSAncmVhZG91dC1iYWRnZSc7XG4gICAgYmFkZ2UudGV4dENvbnRlbnQgPSBwcm9nLm1hZ25ldGlzbURvbmVcbiAgICAgID8gYCR7c3BlYy5tYWduZXRpc21NVH0gbVQgKCR7c3BlYy5tYWduZXRpc21DYXRlZ29yeX0pIFx1MjcxM2BcbiAgICAgIDogJ0RyYWcgbWFnbmV0IHRvIHJvY2sgb3IgcHJlc3MgUnVuIFRlc3QnO1xuICAgIHJpZ2h0R3JvdXAuYXBwZW5kKGJhZGdlKTtcbiAgfSBlbHNlIGlmIChhY3RpdmVUb29sID09PSAnZGVuc2l0eScpIHtcbiAgICBjb25zdCBidG5XZWlnaCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGJ0bldlaWdoLmNsYXNzTmFtZSA9IGBidG4tc2Vjb25kYXJ5JHtkZW5zU3RhdGUucGhhc2UgIT09ICdpZGxlJyA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgYnRuV2VpZ2gudGV4dENvbnRlbnQgPSAnMS4gV2VpZ2ggU3BlY2ltZW4nO1xuICAgIGJ0bldlaWdoLmRpc2FibGVkID0gZGVuc1N0YXRlLnBoYXNlICE9PSAnaWRsZSc7XG4gICAgYnRuV2VpZ2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodHJpZ2dlcldlaWdoKGRlbnNTdGF0ZSkpIHtcbiAgICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgcmVuZGVyQ29udHJvbFN0cmlwKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBidG5TdWIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG5TdWIuY2xhc3NOYW1lID0gYGJ0bi1wcmltYXJ5YDtcbiAgICBidG5TdWIuc3R5bGUubWluSGVpZ2h0ID0gJzQwcHgnO1xuICAgIGJ0blN1Yi5zdHlsZS5wYWRkaW5nID0gJzZweCAxNnB4JztcbiAgICBidG5TdWIuc3R5bGUuZm9udFNpemUgPSAnMTVweCc7XG4gICAgYnRuU3ViLnRleHRDb250ZW50ID0gJzIuIFN1Ym1lcmdlIGluIFdhdGVyJztcbiAgICBidG5TdWIuZGlzYWJsZWQgPSBkZW5zU3RhdGUucGhhc2UgIT09ICd3ZWlnaGVkJztcbiAgICBidG5TdWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodHJpZ2dlclN1Ym1lcmdlKGRlbnNTdGF0ZSkpIHtcbiAgICAgICAgcGxheVNmeCgnc3BsYXNoJyk7XG4gICAgICAgIHJlbmRlckNvbnRyb2xTdHJpcCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgbGVmdEdyb3VwLmFwcGVuZChidG5XZWlnaCwgYnRuU3ViKTtcblxuICAgIGNvbnN0IGJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdyZWFkb3V0LWJhZGdlJztcbiAgICBiYWRnZS50ZXh0Q29udGVudCA9IHByb2cuZGVuc2l0eURvbmVcbiAgICAgID8gYCR7c3BlYy5kZW5zaXR5R2NtMy50b0ZpeGVkKDIpfSBnL2NtXHUwMEIzIFx1MjcxM2BcbiAgICAgIDogZGVuc1N0YXRlLnBoYXNlID09PSAnd2VpZ2hlZCdcbiAgICAgID8gYE1hc3M6ICR7c3BlYy5tYXNzR3JhbXN9IGcgXHUyMDIyIFJlYWR5IHRvIHN1Ym1lcmdlYFxuICAgICAgOiAnU3RlcCAxOiBXZWlnaCByb2NrIG9uIGJyYXNzIHNjYWxlJztcbiAgICByaWdodEdyb3VwLmFwcGVuZChiYWRnZSk7XG4gIH0gZWxzZSBpZiAoYWN0aXZlVG9vbCA9PT0gJ3NwZWN0cm9tZXRlcicpIHtcbiAgICBpZiAoIXNwZWNTdGF0ZS5leHRyYWN0ZWQpIHtcbiAgICAgIGNvbnN0IGJ0bkxhc2VyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG5MYXNlci5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgICAgYnRuTGFzZXIuc3R5bGUubWluSGVpZ2h0ID0gJzQwcHgnO1xuICAgICAgYnRuTGFzZXIuc3R5bGUucGFkZGluZyA9ICc2cHggMTZweCc7XG4gICAgICBidG5MYXNlci5zdHlsZS5mb250U2l6ZSA9ICcxNXB4JztcbiAgICAgIGJ0bkxhc2VyLnRleHRDb250ZW50ID0gJ0ZpcmUgRXh0cmFjdGlvbiBMYXNlcic7XG4gICAgICBidG5MYXNlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdHJpZ2dlckxhc2VyRXh0cmFjdGlvbihzcGVjU3RhdGUpO1xuICAgICAgICBwbGF5U2Z4KCdzY2FuJyk7XG4gICAgICAgIHJlbmRlckNvbnRyb2xTdHJpcCgpO1xuICAgICAgfSk7XG4gICAgICBsZWZ0R3JvdXAuYXBwZW5kKGJ0bkxhc2VyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcmVmczogU3BlY3RydW1SZWZJZFtdID0gWydzb2xhcl9uZWJ1bGEnLCAnY29zbWljX2NvcmUnLCAnbWFyc19hdG1vc3BoZXJlJywgJ2x1bmFyX3JlZ29saXRoJ107XG4gICAgICBmb3IgKGNvbnN0IHJlZklkIG9mIHJlZnMpIHtcbiAgICAgICAgY29uc3QgcmVmID0gUkVGRVJFTkNFX1NQRUNUUkFbcmVmSWRdO1xuICAgICAgICBjb25zdCBidG5SZWYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuUmVmLmNsYXNzTmFtZSA9IGBidG4tc2Vjb25kYXJ5JHtzcGVjU3RhdGUuc2VsZWN0ZWRSZWYgPT09IHJlZklkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgICAgYnRuUmVmLnRleHRDb250ZW50ID0gcmVmLnNob3J0TGFiZWw7XG4gICAgICAgIGJ0blJlZi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBzcGVjU3RhdGUuc2VsZWN0ZWRSZWYgPSByZWZJZDtcbiAgICAgICAgICBzcGVjU3RhdGUubWlzbWF0Y2hNc2cgPSAnJztcbiAgICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICAgIHJlbmRlckNvbnRyb2xTdHJpcCgpO1xuICAgICAgICB9KTtcbiAgICAgICAgbGVmdEdyb3VwLmFwcGVuZChidG5SZWYpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXByb2cuc3BlY3Ryb21ldGVyRG9uZSkge1xuICAgICAgICBjb25zdCBidG5Db25maXJtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bkNvbmZpcm0uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICAgICAgYnRuQ29uZmlybS5zdHlsZS5taW5IZWlnaHQgPSAnNDBweCc7XG4gICAgICAgIGJ0bkNvbmZpcm0uc3R5bGUucGFkZGluZyA9ICc2cHggMTRweCc7XG4gICAgICAgIGJ0bkNvbmZpcm0uc3R5bGUuZm9udFNpemUgPSAnMTRweCc7XG4gICAgICAgIGJ0bkNvbmZpcm0udGV4dENvbnRlbnQgPSAnTG9nIE1hdGNoaW5nIFdvcmxkJztcbiAgICAgICAgYnRuQ29uZmlybS5kaXNhYmxlZCA9ICFzcGVjU3RhdGUuc2VsZWN0ZWRSZWY7XG4gICAgICAgIGJ0bkNvbmZpcm0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHNwZWNTdGF0ZS5zZWxlY3RlZFJlZiA9PT0gc3BlYy5jb3JyZWN0U3BlY3RydW1SZWYpIHtcbiAgICAgICAgICAgIHByb2cuc3BlY3Ryb21ldGVyRG9uZSA9IHRydWU7XG4gICAgICAgICAgICBzYXZlLnNjb3JlICs9IDEwMDtcbiAgICAgICAgICAgIHBsYXlTZngoJ3RhZycsIDEuMSk7XG4gICAgICAgICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgICAgICAgIHJlbmRlckFsbFVJKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNwZWNTdGF0ZS5taXNtYXRjaE1zZyA9ICdQZWFrcyBkbyBub3QgYWxpZ24hIFRyeSBhbm90aGVyIHJlZmVyZW5jZSBhdG1vc3BoZXJlLic7XG4gICAgICAgICAgICBwbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIHJpZ2h0R3JvdXAuYXBwZW5kKGJ0bkNvbmZpcm0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdyZWFkb3V0LWJhZGdlJztcbiAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBgTWF0Y2hlZDogJHtSRUZFUkVOQ0VfU1BFQ1RSQVtzcGVjLmNvcnJlY3RTcGVjdHJ1bVJlZl0uc2hvcnRMYWJlbH0gXHUyNzEzYDtcbiAgICAgICAgcmlnaHRHcm91cC5hcHBlbmQoYmFkZ2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnRyb2xTdHJpcC5hcHBlbmQobGVmdEdyb3VwLCByaWdodEdyb3VwKTtcbn1cblxuZnVuY3Rpb24gcmVuZGVySm91cm5hbCgpOiB2b2lkIHtcbiAgY29uc3Qgc3BlYyA9IGdldEFjdGl2ZVNwZWNpbWVuKCk7XG4gIGNvbnN0IHByb2cgPSBnZXRBY3RpdmVQcm9ncmVzcygpO1xuICBjb25zdCBldkNvdW50ID0gY291bnRFdmlkZW5jZShwcm9nKTtcblxuICBqb3VybmFsVGh1bWJJbWcuc3JjID0gc3BlYy5zcHJpdGVQYXRoO1xuICBqb3VybmFsU3BlY0NvZGUudGV4dENvbnRlbnQgPSBwcm9nLmNsYXNzaWZpZWQgPyBzcGVjLm11c2V1bVRpdGxlIDogYE15c3RlcnkgUm9jayAke3NwZWMuY29kZX1gO1xuICBqb3VybmFsU3BlY0xvYy50ZXh0Q29udGVudCA9IHNwZWMuZmluZExvY2F0aW9uO1xuICBtb2JUYWJKb3VybmFsLnRleHRDb250ZW50ID0gYEpvdXJuYWwgKCR7ZXZDb3VudH0vNClgO1xuXG4gIGNvbnN0IGNsdWVTbG90cyA9IFtcbiAgICB7XG4gICAgICBsYWJlbDogJzEuIFRoaW4tU2VjdGlvbiBNaWNyb3Njb3BlJyxcbiAgICAgIGRvbmU6IHByb2cubWljcm9zY29wZURvbmUsXG4gICAgICB2YWx1ZTogcHJvZy5taWNyb3Njb3BlRG9uZVxuICAgICAgICA/IHNwZWMubWljcm9zY29wZVN1bW1hcnlcbiAgICAgICAgOiBgJHtwcm9nLnRhZ2dlZFRhcmdldElkcy5sZW5ndGh9LyR7c3BlYy5taWNyb3Njb3BlVGFyZ2V0cy5sZW5ndGh9IG1pY3JvLWluY2x1c2lvbnMgdGFnZ2VkYCxcbiAgICAgIGdsb3NzYXJ5SWQ6XG4gICAgICAgIHNwZWMuaWQgPT09ICdhbGgwMSdcbiAgICAgICAgICA/ICdjaG9uZHJ1bGUnXG4gICAgICAgICAgOiBzcGVjLmlkID09PSAnZ2liMDQnXG4gICAgICAgICAgPyAnd2lkbWFuc3RhdHRlbidcbiAgICAgICAgICA6IHNwZWMuaWQgPT09ICdlZXQ3OSdcbiAgICAgICAgICA/ICdzbmNfbWFydGlhbidcbiAgICAgICAgICA6ICdhbm9ydGhvc2l0ZScsXG4gICAgfSxcbiAgICB7XG4gICAgICBsYWJlbDogJzIuIE1hZ25ldGlzbSBQdWxsJyxcbiAgICAgIGRvbmU6IHByb2cubWFnbmV0aXNtRG9uZSxcbiAgICAgIHZhbHVlOiBwcm9nLm1hZ25ldGlzbURvbmUgPyBzcGVjLm1hZ25ldGlzbVN1bW1hcnkgOiAnTm90IG1lYXN1cmVkIHlldCcsXG4gICAgICBnbG9zc2FyeUlkOiAnbWFnbmV0aXNtJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGxhYmVsOiAnMy4gRGVuc2l0eSAoTWFzcyBcdTAwRjcgVm9sKScsXG4gICAgICBkb25lOiBwcm9nLmRlbnNpdHlEb25lLFxuICAgICAgdmFsdWU6IHByb2cuZGVuc2l0eURvbmUgPyBzcGVjLmRlbnNpdHlTdW1tYXJ5IDogJ05vdCB3ZWlnaGVkIG9yIHN1Ym1lcmdlZCB5ZXQnLFxuICAgICAgZ2xvc3NhcnlJZDogJ2RlbnNpdHknLFxuICAgIH0sXG4gICAge1xuICAgICAgbGFiZWw6ICc0LiBOb2JsZS1HYXMgU3BlY3RydW0nLFxuICAgICAgZG9uZTogcHJvZy5zcGVjdHJvbWV0ZXJEb25lLFxuICAgICAgdmFsdWU6IHByb2cuc3BlY3Ryb21ldGVyRG9uZSA/IHNwZWMuc3BlY3RydW1TdW1tYXJ5IDogJ1RyYXBwZWQgZ2FzZXMgbm90IGV4dHJhY3RlZCB5ZXQnLFxuICAgICAgZ2xvc3NhcnlJZDogJ25vYmxlX2dhcycsXG4gICAgfSxcbiAgXTtcblxuICBqb3VybmFsU2Nyb2xsLmlubmVySFRNTCA9ICcnO1xuXG4gIC8vIEZpZWxkIG9ic2VydmF0aW9uIGNhcmRcbiAgY29uc3Qgb2JzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gIG9icy5jbGFzc05hbWUgPSAnY2x1ZS1jYXJkJztcbiAgb2JzLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwiY2x1ZS10aXRsZVwiPjxzcGFuPkZpZWxkIE9ic2VydmF0aW9uPC9zcGFuPjxzcGFuPkFudGFyY3RpY2E8L3NwYW4+PC9kaXY+PGRpdiBjbGFzcz1cImNsdWUtdmFsXCI+JHtzcGVjLmZpZWxkRGVzY3JpcHRpb259PC9kaXY+YDtcbiAgam91cm5hbFNjcm9sbC5hcHBlbmRDaGlsZChvYnMpO1xuXG4gIGZvciAoY29uc3Qgc2xvdCBvZiBjbHVlU2xvdHMpIHtcbiAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgY2FyZC5jbGFzc05hbWUgPSBgY2x1ZS1jYXJkJHtzbG90LmRvbmUgPyAnIGZvdW5kJyA6ICcnfWA7XG4gICAgY29uc3QgdGVybU5hbWUgPSBHTE9TU0FSWVtzbG90Lmdsb3NzYXJ5SWRdPy50ZXJtID8/ICdMZWFybiBtb3JlJztcbiAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJjbHVlLXRpdGxlXCI+XG4gICAgICAgIDxzcGFuPiR7c2xvdC5sYWJlbH08L3NwYW4+XG4gICAgICAgIDxzcGFuPiR7c2xvdC5kb25lID8gJ0xPR0dFRCBcdTI3MTMnIDogJ1BFTkRJTkcnfTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNsdWUtdmFsXCI+JHtzbG90LnZhbHVlfTwvZGl2PlxuICAgICAgJHtcbiAgICAgICAgc2xvdC5kb25lXG4gICAgICAgICAgPyBgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6NHB4OyBmb250LXNpemU6MTJweDtcIj48c3BhbiBjbGFzcz1cInRlcm0tbGlua1wiIGRhdGEtZ2xvc3Nhcnk9XCIke3Nsb3QuZ2xvc3NhcnlJZH1cIj5GaWVsZCBOb3RlOiAke3Rlcm1OYW1lfTwvc3Bhbj48L2Rpdj5gXG4gICAgICAgICAgOiAnJ1xuICAgICAgfVxuICAgIGA7XG4gICAgam91cm5hbFNjcm9sbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgfVxuXG4gIGpvdXJuYWxTY3JvbGwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy50ZXJtLWxpbmsnKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgZ2lkID0gZWwuZGF0YXNldC5nbG9zc2FyeTtcbiAgICAgIGlmIChnaWQpIHNob3dDb25jZXB0UG9wdXAoZ2lkLCB0cnVlKTtcbiAgICB9KTtcbiAgfSk7XG5cbiAgaWYgKHByb2cuY2xhc3NpZmllZCkge1xuICAgIGJ0bkNsYXNzaWZ5LnRleHRDb250ZW50ID0gJ1ZpZXcgUHVibGlzaGVkIFJlcG9ydCc7XG4gICAgYnRuQ2xhc3NpZnkuZGlzYWJsZWQgPSBmYWxzZTtcbiAgfSBlbHNlIGlmIChldkNvdW50ID49IDMpIHtcbiAgICBidG5DbGFzc2lmeS50ZXh0Q29udGVudCA9IGBDbGFzc2lmeSAmIFB1Ymxpc2ggKCR7ZXZDb3VudH0vNCBDbHVlcylgO1xuICAgIGJ0bkNsYXNzaWZ5LmRpc2FibGVkID0gZmFsc2U7XG4gIH0gZWxzZSB7XG4gICAgYnRuQ2xhc3NpZnkudGV4dENvbnRlbnQgPSBgR2F0aGVyIEV2aWRlbmNlICgke2V2Q291bnR9LzQgQ2x1ZXMpYDtcbiAgICBidG5DbGFzc2lmeS5kaXNhYmxlZCA9IGV2Q291bnQgPCAyO1xuICB9XG59XG5cbmZ1bmN0aW9uIHJlbmRlckFsbFVJKCk6IHZvaWQge1xuICByZW5kZXJTcGVjaW1lblBpbGxzKCk7XG4gIHJlbmRlckluc3RydW1lbnREb2NrKCk7XG4gIHJlbmRlclR1dG9yaWFsQmFubmVyKCk7XG4gIHJlbmRlckNvbnRyb2xTdHJpcCgpO1xuICByZW5kZXJKb3VybmFsKCk7XG4gIGJ0bk11dGUudGV4dENvbnRlbnQgPSBpc011dGVkKCkgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nO1xufVxuXG5mdW5jdGlvbiBvcGVuQ2xhc3NpZmljYXRpb25Nb2RhbCgpOiB2b2lkIHtcbiAgY29uc3Qgc3BlYyA9IGdldEFjdGl2ZVNwZWNpbWVuKCk7XG4gIGNvbnN0IHByb2cgPSBnZXRBY3RpdmVQcm9ncmVzcygpO1xuICBpZiAocHJvZy5jbGFzc2lmaWVkKSB7XG4gICAgb3BlblJlcG9ydE1vZGFsKHNwZWMpO1xuICAgIHJldHVybjtcbiAgfVxuICBzZWxlY3RlZFR5cGVDaG9pY2UgPSBudWxsO1xuICBzZWxlY3RlZFdvcmxkQ2hvaWNlID0gbnVsbDtcbiAgY2xhc3NpZnlIZWFkaW5nLnRleHRDb250ZW50ID0gYENsYXNzaWZ5IFNwZWNpbWVuICR7c3BlYy5jb2RlfWA7XG4gIGNsYXNzaWZ5RmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIGNsYXNzaWZ5RmVlZGJhY2sudGV4dENvbnRlbnQgPSAnJztcblxuICB0eXBlQ2hvaWNlc0VsLmlubmVySFRNTCA9ICcnO1xuICBmb3IgKGNvbnN0IHQgb2YgTUVURU9SSVRFX1RZUEVTKSB7XG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2UtYnRuJztcbiAgICBidG4uaW5uZXJIVE1MID0gYDxkaXY+JHt0LmxhYmVsfTwvZGl2PjxkaXYgc3R5bGU9XCJmb250LXdlaWdodDo0MDA7IGZvbnQtc2l6ZToxMnB4OyBvcGFjaXR5OjAuODtcIj4ke3QuaGludH08L2Rpdj5gO1xuICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNlbGVjdGVkVHlwZUNob2ljZSA9IHQuaWQ7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdHlwZUNob2ljZXNFbC5xdWVyeVNlbGVjdG9yQWxsKCcuY2hvaWNlLWJ0bicpLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKSk7XG4gICAgICBidG4uY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICB9KTtcbiAgICB0eXBlQ2hvaWNlc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gIH1cblxuICB3b3JsZENob2ljZXNFbC5pbm5lckhUTUwgPSAnJztcbiAgZm9yIChjb25zdCB3IG9mIFBBUkVOVF9XT1JMRFMpIHtcbiAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBidG4uY2xhc3NOYW1lID0gJ2Nob2ljZS1idG4nO1xuICAgIGJ0bi50ZXh0Q29udGVudCA9IHcubGFiZWw7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc2VsZWN0ZWRXb3JsZENob2ljZSA9IHcuaWQ7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgd29ybGRDaG9pY2VzRWwucXVlcnlTZWxlY3RvckFsbCgnLmNob2ljZS1idG4nKS5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJykpO1xuICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgfSk7XG4gICAgd29ybGRDaG9pY2VzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgfVxuXG4gIGNsYXNzaWZ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG59XG5cbmZ1bmN0aW9uIHN1Ym1pdENsYXNzaWZpY2F0aW9uKCk6IHZvaWQge1xuICBjb25zdCBzcGVjID0gZ2V0QWN0aXZlU3BlY2ltZW4oKTtcbiAgY29uc3QgcHJvZyA9IGdldEFjdGl2ZVByb2dyZXNzKCk7XG4gIGlmICghc2VsZWN0ZWRUeXBlQ2hvaWNlIHx8ICFzZWxlY3RlZFdvcmxkQ2hvaWNlKSB7XG4gICAgY2xhc3NpZnlGZWVkYmFjay50ZXh0Q29udGVudCA9ICdQbGVhc2UgY2hvb3NlIGJvdGggYSBNZXRlb3JpdGUgVHlwZSBhbmQgYSBQYXJlbnQgV29ybGQgZmlyc3QuJztcbiAgICBjbGFzc2lmeUZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHBsYXlTZngoJ2Vycm9yJyk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgY29uc3QgdHlwZU9rID0gc2VsZWN0ZWRUeXBlQ2hvaWNlID09PSBzcGVjLmNvcnJlY3RUeXBlO1xuICBjb25zdCB3b3JsZE9rID0gc2VsZWN0ZWRXb3JsZENob2ljZSA9PT0gc3BlYy5jb3JyZWN0V29ybGQ7XG5cbiAgaWYgKHR5cGVPayAmJiB3b3JsZE9rKSB7XG4gICAgcHJvZy5jbGFzc2lmaWVkID0gdHJ1ZTtcbiAgICBzYXZlLnNjb3JlICs9IDI1MDtcbiAgICBpZiAoc3BlYy5pZCA9PT0gJ2FsaDAxJykge1xuICAgICAgc2F2ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIH1cbiAgICBwbGF5U2Z4KCdzdGFtcCcpO1xuICAgIGNsYXNzaWZ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgcGVyc2lzdFByb2dyZXNzKCk7XG4gICAgcmVuZGVyQWxsVUkoKTtcbiAgICBvcGVuUmVwb3J0TW9kYWwoc3BlYyk7XG4gIH0gZWxzZSB7XG4gICAgcGxheVNmeCgnZXJyb3InKTtcbiAgICBjb25zdCBoaW50czogc3RyaW5nW10gPSBbXTtcbiAgICBpZiAoIXR5cGVPaykge1xuICAgICAgaGludHMucHVzaChgQ2hlY2sgdGhlIE1pY3Jvc2NvcGUgJiBEZW5zaXR5IGNsdWVzOiAke3NwZWMubWljcm9zY29wZVN1bW1hcnl9ICgke3NwZWMuZGVuc2l0eUdjbTMudG9GaXhlZCgyKX0gZy9jbVx1MDBCMykuYCk7XG4gICAgfVxuICAgIGlmICghd29ybGRPaykge1xuICAgICAgaGludHMucHVzaChgQ2hlY2sgdGhlIE5vYmxlLUdhcyBTcGVjdHJvbWV0ZXIgY2x1ZTogJHtzcGVjLnNwZWN0cnVtU3VtbWFyeX1gKTtcbiAgICB9XG4gICAgY2xhc3NpZnlGZWVkYmFjay50ZXh0Q29udGVudCA9IGBOb3QgcXVpdGUhICR7aGludHMuam9pbignICcpfWA7XG4gICAgY2xhc3NpZnlGZWVkYmFjay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBvcGVuUmVwb3J0TW9kYWwoc3BlYzogU3BlY2ltZW5EYXRhKTogdm9pZCB7XG4gIGNvbnN0IHdvcmxkTGFiZWwgPSBQQVJFTlRfV09STERTLmZpbmQoKHcpID0+IHcuaWQgPT09IHNwZWMuY29ycmVjdFdvcmxkKT8ubGFiZWwgPz8gJ1NwYWNlJztcbiAgY29uc3QgYWxsRG9uZSA9IGNvdW50Q29tcGxldGVkU3BlY2ltZW5zKCkgPT09IFNQRUNJTUVOUy5sZW5ndGg7XG5cbiAgcmVwb3J0VGl0bGUudGV4dENvbnRlbnQgPSBhbGxEb25lXG4gICAgPyAnQWxsIDQgQW50YXJjdGljIFNwZWNpbWVucyBDdXJhdGVkISdcbiAgICA6IGBSZXNlYXJjaCBSZXBvcnQgUHVibGlzaGVkOiAke3NwZWMuY29kZX1gO1xuICByZXBvcnRJbWcuc3JjID0gc3BlYy5zcHJpdGVQYXRoO1xuICByZXBvcnRMYWJlbC50ZXh0Q29udGVudCA9IHNwZWMubXVzZXVtVGl0bGU7XG4gIHJlcG9ydE9yaWdpbi50ZXh0Q29udGVudCA9IGBQQVJFTlQgV09STEQ6ICR7d29ybGRMYWJlbC50b1VwcGVyQ2FzZSgpfWA7XG4gIHJlcG9ydEFnZS50ZXh0Q29udGVudCA9IHNwZWMuYWdlTGFiZWw7XG4gIHJlcG9ydFN0b3J5LnRleHRDb250ZW50ID0gc3BlYy5vcmlnaW5TdG9yeTtcbiAgcmVwb3J0VGFrZWF3YXkuaW5uZXJIVE1MID0gYDxzdHJvbmc+TXVzZXVtIEV4aGliaXQgTm90ZTo8L3N0cm9uZz4gJHtzcGVjLnJlYWxXb3JsZFRha2Vhd2F5fWA7XG5cbiAgY29uc3QgbmV4dFVuc29sdmVkID0gU1BFQ0lNRU5TLmZpbmQoKHMpID0+ICFzYXZlLnByb2dyZXNzW3MuaWRdPy5jbGFzc2lmaWVkKTtcbiAgYnRuUmVwb3J0TmV4dC50ZXh0Q29udGVudCA9IG5leHRVbnNvbHZlZFxuICAgID8gYEFuYWx5emUgTmV4dDogJHtuZXh0VW5zb2x2ZWQuY29kZX1gXG4gICAgOiAnQ29udGludWUgRXhwbG9yaW5nIExhYic7XG5cbiAgcmVwb3J0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG59XG5cbmZ1bmN0aW9uIG9wZW5HbG9zc2FyeU1vZGFsKCk6IHZvaWQge1xuICBnbG9zc2FyeUxpc3RFbC5pbm5lckhUTUwgPSAnJztcbiAgZm9yIChjb25zdCBpdGVtIG9mIEdMT1NTQVJZX0xJU1QpIHtcbiAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICA8aDQ+JHtpdGVtLnRlcm19PC9oND5cbiAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjAgMCA2cHg7IGZvbnQtc2l6ZToxNC41cHg7XCI+JHtpdGVtLmRlZmluaXRpb259PC9wPlxuICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4OyBjb2xvcjojNWE0ZjQyO1wiPjxzdHJvbmc+SW4gUmVhbCBMYWJzOjwvc3Ryb25nPiAke2l0ZW0ucmVhbFdvcmxkfTwvZGl2PlxuICAgIGA7XG4gICAgZ2xvc3NhcnlMaXN0RWwuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgfVxuICBnbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xufVxuXG4vLyBDYW52YXMgcmVzaXplICYgcmVuZGVyaW5nXG5mdW5jdGlvbiByZXNpemVDYW52YXNlcygpOiB2b2lkIHtcbiAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gIGNvbnN0IGJ3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gIGNvbnN0IGJoID0gd2luZG93LmlubmVySGVpZ2h0O1xuICBpZiAoYmdDYW52YXMud2lkdGggIT09IE1hdGgucm91bmQoYncgKiBkcHIpIHx8IGJnQ2FudmFzLmhlaWdodCAhPT0gTWF0aC5yb3VuZChiaCAqIGRwcikpIHtcbiAgICBiZ0NhbnZhcy53aWR0aCA9IE1hdGgucm91bmQoYncgKiBkcHIpO1xuICAgIGJnQ2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoYmggKiBkcHIpO1xuICB9XG5cbiAgY29uc3QgcmVjdCA9IHN0YWdlQ2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBpZiAocmVjdC53aWR0aCA+IDAgJiYgcmVjdC5oZWlnaHQgPiAwKSB7XG4gICAgY29uc3Qgc3cgPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGggKiBkcHIpO1xuICAgIGNvbnN0IHNoID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCAqIGRwcik7XG4gICAgaWYgKHN0YWdlQ2FudmFzLndpZHRoICE9PSBzdyB8fCBzdGFnZUNhbnZhcy5oZWlnaHQgIT09IHNoKSB7XG4gICAgICBzdGFnZUNhbnZhcy53aWR0aCA9IHN3O1xuICAgICAgc3RhZ2VDYW52YXMuaGVpZ2h0ID0gc2g7XG4gICAgfVxuICB9XG59XG5cbmZ1bmN0aW9uIHJlbmRlckJhY2tncm91bmRDYW52YXMoKTogdm9pZCB7XG4gIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICBjb25zdCB3ID0gYmdDYW52YXMud2lkdGggLyBkcHI7XG4gIGNvbnN0IGggPSBiZ0NhbnZhcy5oZWlnaHQgLyBkcHI7XG4gIGJnQ3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG5cbiAgY29uc3QgZGVzayA9IGltYWdlc1snZGVzayddO1xuICBpZiAoZGVzayAmJiBkZXNrLmNvbXBsZXRlICYmIGRlc2submF0dXJhbFdpZHRoID4gMCkge1xuICAgIC8vIENvdmVyLWZpdCBsYWIgZGVza1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIGRlc2submF0dXJhbFdpZHRoLCBoIC8gZGVzay5uYXR1cmFsSGVpZ2h0KTtcbiAgICBjb25zdCBkdyA9IGRlc2submF0dXJhbFdpZHRoICogc2NhbGU7XG4gICAgY29uc3QgZGggPSBkZXNrLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICBiZ0N0eC5kcmF3SW1hZ2UoZGVzaywgKHcgLSBkdykgKiAwLjUsIChoIC0gZGgpICogMC41LCBkdywgZGgpO1xuICB9IGVsc2Uge1xuICAgIGJnQ3R4LmZpbGxTdHlsZSA9ICcjMTgyMDI4JztcbiAgICBiZ0N0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgfVxuXG4gIC8vIFNvZnQgd2FybSBkZXNrIGxhbXAgYnJlYXRoaW5nIGdsb3dcbiAgY29uc3QgZ2xvd1B1bHNlID0gMC4wOCArIDAuMDMgKiBNYXRoLnNpbihzaW1UaW1lICogMS40KTtcbiAgY29uc3QgbGFtcEdyYWQgPSBiZ0N0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC4xNSwgMjAsIHcgKiAwLjUsIGggKiAwLjM1LCBNYXRoLm1heCh3LCBoKSAqIDAuNyk7XG4gIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNDAsIDE5NSwgMTE1LCAke2dsb3dQdWxzZX0pYCk7XG4gIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICBiZ0N0eC5maWxsU3R5bGUgPSBsYW1wR3JhZDtcbiAgYmdDdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgLy8gU3VidGxlIGZsb2F0aW5nIGR1c3QgbW90ZXMgaW4gZGVzayBsYW1wIGxpZ2h0XG4gIGZvciAoY29uc3QgbSBvZiBkdXN0TW90ZXMpIHtcbiAgICBjb25zdCB4ID0gKChtLnggKyBzaW1UaW1lICogbS52eCkgJSAxICsgMSkgJSAxO1xuICAgIGNvbnN0IHkgPSAoKG0ueSArIHNpbVRpbWUgKiBtLnZ5KSAlIDEgKyAxKSAlIDE7XG4gICAgY29uc3QgYWxwaGEgPSAwLjE0ICsgMC4xMiAqIE1hdGguc2luKHNpbVRpbWUgKiAyICsgbS5waGFzZSk7XG4gICAgYmdDdHguZmlsbFN0eWxlID0gYHJnYmEoMjQ1LCAyMjQsIDE3OCwgJHthbHBoYS50b0ZpeGVkKDIpfSlgO1xuICAgIGJnQ3R4LmJlZ2luUGF0aCgpO1xuICAgIGJnQ3R4LmFyYyh4ICogdywgeSAqIGgsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGJnQ3R4LmZpbGwoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJTdGFnZUNhbnZhcygpOiB2b2lkIHtcbiAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gIGNvbnN0IHJlY3QgPSBzdGFnZUNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG5cbiAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gIGNvbnN0IHcgPSByZWN0LndpZHRoO1xuICBjb25zdCBoID0gcmVjdC5oZWlnaHQ7XG4gIHN0YWdlQ3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIHN0YWdlQ3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICBjb25zdCBzcGVjID0gZ2V0QWN0aXZlU3BlY2ltZW4oKTtcbiAgY29uc3QgcHJvZyA9IGdldEFjdGl2ZVByb2dyZXNzKCk7XG4gIGNvbnN0IHNwZWNJbWcgPSBpbWFnZXNbYHNwZWNfJHtzcGVjLmlkfWBdO1xuICBjb25zdCB0aGluSW1nID0gaW1hZ2VzW2B0aGluXyR7c3BlYy5pZH1gXTtcblxuICBpZiAoYWN0aXZlVG9vbCA9PT0gJ21pY3Jvc2NvcGUnKSB7XG4gICAgcmVuZGVyTWljcm9zY29wZShzdGFnZUN0eCwgdywgaCwgc2ltVGltZSwgc3BlYywgcHJvZywgbWljcm9TdGF0ZSwgdGhpbkltZyk7XG4gIH0gZWxzZSBpZiAoYWN0aXZlVG9vbCA9PT0gJ21hZ25ldGlzbScpIHtcbiAgICByZW5kZXJNYWduZXRpc20oc3RhZ2VDdHgsIHcsIGgsIHNpbVRpbWUsIHNwZWMsIHByb2csIG1hZ1N0YXRlLCBzcGVjSW1nKTtcbiAgfSBlbHNlIGlmIChhY3RpdmVUb29sID09PSAnZGVuc2l0eScpIHtcbiAgICByZW5kZXJEZW5zaXR5KHN0YWdlQ3R4LCB3LCBoLCBzaW1UaW1lLCBzcGVjLCBwcm9nLCBkZW5zU3RhdGUsIHNwZWNJbWcpO1xuICB9IGVsc2UgaWYgKGFjdGl2ZVRvb2wgPT09ICdzcGVjdHJvbWV0ZXInKSB7XG4gICAgcmVuZGVyU3BlY3Ryb21ldGVyKHN0YWdlQ3R4LCB3LCBoLCBzaW1UaW1lLCBzcGVjLCBwcm9nLCBzcGVjU3RhdGUsIHNwZWNJbWcpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgaWYgKHBhdXNlZCkgcmV0dXJuO1xuICBzaW1UaW1lICs9IGR0O1xuICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICBjb25zdCBzcGVjID0gZ2V0QWN0aXZlU3BlY2ltZW4oKTtcbiAgY29uc3QgcHJvZyA9IGdldEFjdGl2ZVByb2dyZXNzKCk7XG5cbiAgaWYgKGFjdGl2ZVRvb2wgPT09ICdtaWNyb3Njb3BlJykge1xuICAgIHVwZGF0ZU1pY3Jvc2NvcGUobWljcm9TdGF0ZSwgZHQpO1xuICB9IGVsc2UgaWYgKGFjdGl2ZVRvb2wgPT09ICdtYWduZXRpc20nKSB7XG4gICAgdXBkYXRlTWFnbmV0aXNtKFxuICAgICAgbWFnU3RhdGUsXG4gICAgICBkdCxcbiAgICAgIHNwZWMsXG4gICAgICBwcm9nLFxuICAgICAgKCkgPT4gcGxheVNmeCgnbWFnbmV0JyksXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHByb2cubWFnbmV0aXNtRG9uZSA9IHRydWU7XG4gICAgICAgIHNhdmUuc2NvcmUgKz0gNzU7XG4gICAgICAgIHBsYXlTZngoJ3RhZycpO1xuICAgICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgICAgcmVuZGVyQWxsVUkoKTtcbiAgICAgIH1cbiAgICApO1xuICB9IGVsc2UgaWYgKGFjdGl2ZVRvb2wgPT09ICdkZW5zaXR5Jykge1xuICAgIHVwZGF0ZURlbnNpdHkoZGVuc1N0YXRlLCBkdCwgc3BlYywgcHJvZywgKCkgPT4ge1xuICAgICAgcHJvZy5kZW5zaXR5RG9uZSA9IHRydWU7XG4gICAgICBzYXZlLnNjb3JlICs9IDc1O1xuICAgICAgcGxheVNmeCgndGFnJyk7XG4gICAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIHJlbmRlckFsbFVJKCk7XG4gICAgfSk7XG4gIH0gZWxzZSBpZiAoYWN0aXZlVG9vbCA9PT0gJ3NwZWN0cm9tZXRlcicpIHtcbiAgICB1cGRhdGVTcGVjdHJvbWV0ZXIoc3BlY1N0YXRlLCBkdCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZnJhbWVMb29wKHRzOiBudW1iZXIpOiB2b2lkIHtcbiAgaWYgKCFsYXN0RnJhbWVUcykgbGFzdEZyYW1lVHMgPSB0cztcbiAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKHRzIC0gbGFzdEZyYW1lVHMpIC8gMTAwMCkpO1xuICBsYXN0RnJhbWVUcyA9IHRzO1xuXG4gIHJlc2l6ZUNhbnZhc2VzKCk7XG4gIHN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgcmVuZGVyQmFja2dyb3VuZENhbnZhcygpO1xuICByZW5kZXJTdGFnZUNhbnZhcygpO1xuICB1cGRhdGVHYW1lSGFuZGxlKCk7XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZUxvb3ApO1xufVxuXG4vLyBTdGFnZSBDYW52YXMgUG9pbnRlciBFdmVudHNcbmZ1bmN0aW9uIGdldFN0YWdlUG9pbnRlckNvb3JkcyhldjogUG9pbnRlckV2ZW50KTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSB7XG4gIGNvbnN0IHJlY3QgPSBzdGFnZUNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgcmV0dXJuIHtcbiAgICB4OiBldi5jbGllbnRYIC0gcmVjdC5sZWZ0LFxuICAgIHk6IGV2LmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICB3OiByZWN0LndpZHRoLFxuICAgIGg6IHJlY3QuaGVpZ2h0LFxuICB9O1xufVxuXG5zdGFnZUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgc3RhZ2VDYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZXYucG9pbnRlcklkKTtcbiAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSBnZXRTdGFnZVBvaW50ZXJDb29yZHMoZXYpO1xuICBpZiAoYWN0aXZlVG9vbCA9PT0gJ21pY3Jvc2NvcGUnKSB7XG4gICAgaGFuZGxlTWljcm9zY29wZVBvaW50ZXJEb3duKG1pY3JvU3RhdGUsIHgsIHksIHcsIGgpO1xuICB9IGVsc2UgaWYgKGFjdGl2ZVRvb2wgPT09ICdtYWduZXRpc20nKSB7XG4gICAgaGFuZGxlTWFnbmV0UG9pbnRlckRvd24obWFnU3RhdGUsIHgsIHksIHcsIGgpO1xuICB9IGVsc2UgaWYgKGFjdGl2ZVRvb2wgPT09ICdkZW5zaXR5Jykge1xuICAgIGhhbmRsZURlbnNpdHlDbGljayhcbiAgICAgIGRlbnNTdGF0ZSxcbiAgICAgIHgsXG4gICAgICB3LFxuICAgICAgKCkgPT4ge1xuICAgICAgICBpZiAodHJpZ2dlcldlaWdoKGRlbnNTdGF0ZSkpIHtcbiAgICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICAgIHJlbmRlckNvbnRyb2xTdHJpcCgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgKCkgPT4ge1xuICAgICAgICBpZiAodHJpZ2dlclN1Ym1lcmdlKGRlbnNTdGF0ZSkpIHtcbiAgICAgICAgICBwbGF5U2Z4KCdzcGxhc2gnKTtcbiAgICAgICAgICByZW5kZXJDb250cm9sU3RyaXAoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICk7XG4gIH1cbn0pO1xuXG5zdGFnZUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChldikgPT4ge1xuICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSBnZXRTdGFnZVBvaW50ZXJDb29yZHMoZXYpO1xuICBpZiAoYWN0aXZlVG9vbCA9PT0gJ21pY3Jvc2NvcGUnKSB7XG4gICAgaGFuZGxlTWljcm9zY29wZVBvaW50ZXJNb3ZlKG1pY3JvU3RhdGUsIHgsIHksIHcsIGgpO1xuICB9IGVsc2UgaWYgKGFjdGl2ZVRvb2wgPT09ICdtYWduZXRpc20nKSB7XG4gICAgaGFuZGxlTWFnbmV0UG9pbnRlck1vdmUobWFnU3RhdGUsIHgsIHksIHcsIGgpO1xuICB9XG59KTtcblxuc3RhZ2VDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGV2KSA9PiB7XG4gIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICBjb25zdCB7IHgsIHksIHcsIGggfSA9IGdldFN0YWdlUG9pbnRlckNvb3Jkcyhldik7XG4gIGNvbnN0IHNwZWMgPSBnZXRBY3RpdmVTcGVjaW1lbigpO1xuICBjb25zdCBwcm9nID0gZ2V0QWN0aXZlUHJvZ3Jlc3MoKTtcbiAgaWYgKGFjdGl2ZVRvb2wgPT09ICdtaWNyb3Njb3BlJykge1xuICAgIGhhbmRsZU1pY3Jvc2NvcGVQb2ludGVyVXAobWljcm9TdGF0ZSwgeCwgeSwgdywgaCwgc3BlYywgcHJvZywgKHRhcmdldElkKSA9PiB7XG4gICAgICBpZiAoIXByb2cudGFnZ2VkVGFyZ2V0SWRzLmluY2x1ZGVzKHRhcmdldElkKSkge1xuICAgICAgICBwcm9nLnRhZ2dlZFRhcmdldElkcy5wdXNoKHRhcmdldElkKTtcbiAgICAgICAgc2F2ZS5zY29yZSArPSAzNTtcbiAgICAgICAgcGxheVNmeCgndGFnJyk7XG4gICAgICAgIGlmIChwcm9nLnRhZ2dlZFRhcmdldElkcy5sZW5ndGggPj0gc3BlYy5taWNyb3Njb3BlVGFyZ2V0cy5sZW5ndGgpIHtcbiAgICAgICAgICBwcm9nLm1pY3Jvc2NvcGVEb25lID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCB0YXJnZXQgPSBzcGVjLm1pY3Jvc2NvcGVUYXJnZXRzLmZpbmQoKHQpID0+IHQuaWQgPT09IHRhcmdldElkKTtcbiAgICAgICAgaWYgKHRhcmdldD8uZ2xvc3NhcnlJZCkge1xuICAgICAgICAgIHNob3dDb25jZXB0UG9wdXAodGFyZ2V0Lmdsb3NzYXJ5SWQpO1xuICAgICAgICB9XG4gICAgICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgICByZW5kZXJBbGxVSSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9IGVsc2UgaWYgKGFjdGl2ZVRvb2wgPT09ICdtYWduZXRpc20nKSB7XG4gICAgaGFuZGxlTWFnbmV0UG9pbnRlclVwKG1hZ1N0YXRlKTtcbiAgfVxufSk7XG5cbi8vIFVJIEV2ZW50IFdpcmluZ1xuZnVuY3Rpb24gc3RhcnRHYW1lKCk6IHZvaWQge1xuICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICBwbGF5U2Z4KCdjbGljaycpO1xuICBzY3JlZW4gPSAncGxheWluZyc7XG4gIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgbGFiU2hlbGwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIHJlc2V0SW5zdHJ1bWVudHNGb3JBY3RpdmVTcGVjaW1lbigpO1xuICByZW5kZXJBbGxVSSgpO1xuICByZXNpemVDYW52YXNlcygpO1xufVxuXG5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0R2FtZSk7XG5cbmluc3RydW1lbnREb2NrLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudG9vbC10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGNvbnN0IHRvb2wgPSBidG4uZGF0YXNldC50b29sIGFzIFRvb2xJZDtcbiAgICBpZiAodG9vbCkgc2V0VG9vbCh0b29sKTtcbiAgfSk7XG59KTtcblxuYnRuU2tpcFR1dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgc2F2ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICBwbGF5U2Z4KCdjbGljaycpO1xuICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgcmVuZGVyQWxsVUkoKTtcbn0pO1xuXG5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgcGxheVNmeCgnY2xpY2snKTtcbiAgb3Blbkdsb3NzYXJ5TW9kYWwoKTtcbn0pO1xuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgcGxheVNmeCgnY2xpY2snKTtcbiAgZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbn0pO1xuXG5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICB0b2dnbGVNdXRlKCk7XG4gIGJ0bk11dGUudGV4dENvbnRlbnQgPSBpc011dGVkKCkgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nO1xufSk7XG5cbmJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgcGxheVNmeCgnY2xpY2snKTtcbiAgY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xufSk7XG5cbmJ0bkNsYXNzaWZ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBwbGF5U2Z4KCdjbGljaycpO1xuICBvcGVuQ2xhc3NpZmljYXRpb25Nb2RhbCgpO1xufSk7XG5idG5DbGFzc2lmeUNhbmNlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgcGxheVNmeCgnY2xpY2snKTtcbiAgY2xhc3NpZnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbn0pO1xuYnRuQ2xhc3NpZnlTdWJtaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdWJtaXRDbGFzc2lmaWNhdGlvbik7XG5cbmJ0blJlcG9ydENsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBwbGF5U2Z4KCdjbGljaycpO1xuICByZXBvcnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbn0pO1xuYnRuUmVwb3J0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgcGxheVNmeCgnY2xpY2snKTtcbiAgcmVwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIGNvbnN0IG5leHRVbnNvbHZlZCA9IFNQRUNJTUVOUy5maW5kKChzKSA9PiAhc2F2ZS5wcm9ncmVzc1tzLmlkXT8uY2xhc3NpZmllZCk7XG4gIGlmIChuZXh0VW5zb2x2ZWQpIHtcbiAgICBzZWxlY3RTcGVjaW1lbihuZXh0VW5zb2x2ZWQuaWQpO1xuICAgIGxhYkJvZHkuc2V0QXR0cmlidXRlKCdkYXRhLW1vYmlsZS12aWV3JywgJ3dvcmtzdGF0aW9uJyk7XG4gICAgbW9iVGFiV29ya3N0YXRpb24uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgbW9iVGFiSm91cm5hbC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgfVxufSk7XG5cbi8vIE1vYmlsZSB0YWJzXG5tb2JUYWJXb3Jrc3RhdGlvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgcGxheVNmeCgnY2xpY2snKTtcbiAgbGFiQm9keS5zZXRBdHRyaWJ1dGUoJ2RhdGEtbW9iaWxlLXZpZXcnLCAnd29ya3N0YXRpb24nKTtcbiAgbW9iVGFiV29ya3N0YXRpb24uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gIG1vYlRhYkpvdXJuYWwuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gIHJlc2l6ZUNhbnZhc2VzKCk7XG59KTtcbm1vYlRhYkpvdXJuYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIHBsYXlTZngoJ2NsaWNrJyk7XG4gIGxhYkJvZHkuc2V0QXR0cmlidXRlKCdkYXRhLW1vYmlsZS12aWV3JywgJ2pvdXJuYWwnKTtcbiAgbW9iVGFiSm91cm5hbC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgbW9iVGFiV29ya3N0YXRpb24uY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG59KTtcblxuLy8gS2V5Ym9hcmQgYWNjZXNzaWJpbGl0eSBzaG9ydGN1dHNcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gIGlmIChzY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykpIHtcbiAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIHN0YXJ0R2FtZSgpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAoZXYua2V5ID09PSAnRXNjYXBlJykge1xuICAgIGNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBjbGFzc2lmeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHJlcG9ydE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cbiAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIGNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmIGNsYXNzaWZ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgIGlmIChldi5rZXkgPT09ICcxJykgc2V0VG9vbCgnbWljcm9zY29wZScpO1xuICAgIGlmIChldi5rZXkgPT09ICcyJykgc2V0VG9vbCgnbWFnbmV0aXNtJyk7XG4gICAgaWYgKGV2LmtleSA9PT0gJzMnKSBzZXRUb29sKCdkZW5zaXR5Jyk7XG4gICAgaWYgKGV2LmtleSA9PT0gJzQnKSBzZXRUb29sKCdzcGVjdHJvbWV0ZXInKTtcbiAgfVxufSk7XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCByZXNpemVDYW52YXNlcyk7XG5cbi8vIEV4cG9zZSB3aW5kb3cuZ2FtZSBkZWJ1ZyAmIHBsYXl0ZXN0IGhhbmRsZVxuZnVuY3Rpb24gdXBkYXRlR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgY29uc3QgcHJvZyA9IGdldEFjdGl2ZVByb2dyZXNzKCk7XG4gIGNvbnN0IHR1dCA9IGdldFR1dG9yaWFsU3RlcChzYXZlLmFjdGl2ZVNwZWNpbWVuSWQsIGFjdGl2ZVRvb2wsIHByb2csIHNhdmUudHV0b3JpYWxEb25lKTtcbiAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICBzY3JlZW4sXG4gICAgc2NvcmU6IHNhdmUuc2NvcmUsXG4gICAgbGl2ZXM6IDEsXG4gICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQobWljcm9TdGF0ZS5wYW5YICogMTAwKSwgeTogTWF0aC5yb3VuZChtaWNyb1N0YXRlLnBhblkgKiAxMDApIH0sXG4gICAgc3BlY2ltZW5JZDogc2F2ZS5hY3RpdmVTcGVjaW1lbklkLFxuICAgIGFjdGl2ZVRvb2wsXG4gICAgY29tcGxldGVkQ291bnQ6IGNvdW50Q29tcGxldGVkU3BlY2ltZW5zKCksXG4gICAgZXZpZGVuY2VDb3VudDogY291bnRFdmlkZW5jZShwcm9nKSxcbiAgICB0dXRvcmlhbFN0ZXA6IHR1dCA/IHR1dC5zdGVwSW5kZXggOiAwLFxuICB9O1xufVxuXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDEsXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICBzcGVjaW1lbklkOiBTUEVDSU1FTlNbMF0uaWQsXG4gICAgYWN0aXZlVG9vbDogJ21pY3Jvc2NvcGUnLFxuICAgIGNvbXBsZXRlZENvdW50OiAwLFxuICAgIGV2aWRlbmNlQ291bnQ6IDAsXG4gICAgdHV0b3JpYWxTdGVwOiAxLFxuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIH1cbiAgICByZW5kZXJCYWNrZ3JvdW5kQ2FudmFzKCk7XG4gICAgcmVuZGVyU3RhZ2VDYW52YXMoKTtcbiAgICB1cGRhdGVHYW1lSGFuZGxlKCk7XG4gIH0sXG4gIHBhdXNlKCkge1xuICAgIHBhdXNlZCA9IHRydWU7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBwYXVzZWQgPSBmYWxzZTtcbiAgfSxcbiAgc2VsZWN0U3BlY2ltZW4oaWQ6IHN0cmluZykge1xuICAgIHNlbGVjdFNwZWNpbWVuKGlkKTtcbiAgfSxcbiAgc2V0VG9vbCh0b29sOiBUb29sSWQpIHtcbiAgICBzZXRUb29sKHRvb2wpO1xuICB9LFxuICBjb21wbGV0ZUFjdGl2ZVNwZWNpbWVuKCkge1xuICAgIGNvbnN0IHNwZWMgPSBnZXRBY3RpdmVTcGVjaW1lbigpO1xuICAgIGNvbnN0IHByb2cgPSBnZXRBY3RpdmVQcm9ncmVzcygpO1xuICAgIHByb2cudGFnZ2VkVGFyZ2V0SWRzID0gc3BlYy5taWNyb3Njb3BlVGFyZ2V0cy5tYXAoKHQpID0+IHQuaWQpO1xuICAgIHByb2cubWljcm9zY29wZURvbmUgPSB0cnVlO1xuICAgIHByb2cubWFnbmV0aXNtRG9uZSA9IHRydWU7XG4gICAgcHJvZy5kZW5zaXR5RG9uZSA9IHRydWU7XG4gICAgcHJvZy5zcGVjdHJvbWV0ZXJEb25lID0gdHJ1ZTtcbiAgICByZW5kZXJBbGxVSSgpO1xuICAgIHVwZGF0ZUdhbWVIYW5kbGUoKTtcbiAgfSxcbn07XG5cbi8vIEJvb3RzdHJhcFxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbG9hZEltYWdlKCdkZXNrJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfZGVzay5wbmcnKTtcbiAgZm9yIChjb25zdCBzIG9mIFNQRUNJTUVOUykge1xuICAgIGxvYWRJbWFnZShgc3BlY18ke3MuaWR9YCwgcy5zcHJpdGVQYXRoKTtcbiAgICBsb2FkSW1hZ2UoYHRoaW5fJHtzLmlkfWAsIHMudGhpblNlY3Rpb25QYXRoKTtcbiAgfVxuXG4gIHZvaWQgaW5pdEF1ZGlvKCk7XG4gIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlU3RhdGUgfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIHNhdmUgPSBoeWRyYXRlU2F2ZShsb2FkZWQpO1xuXG4gIGlmIChjb3VudENvbXBsZXRlZFNwZWNpbWVucygpID4gMCkge1xuICAgIGJ0blN0YXJ0LnRleHRDb250ZW50ID0gYENvbnRpbnVlIEludmVzdGlnYXRpb24gKCR7Y291bnRDb21wbGV0ZWRTcGVjaW1lbnMoKX0vJHtTUEVDSU1FTlMubGVuZ3RofSlgO1xuICB9XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBzYXZlIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICByZXNpemVDYW52YXNlcygpO1xuICByZW5kZXJBbGxVSSgpO1xuICB1cGRhdGVHYW1lSGFuZGxlKCk7XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZUxvb3ApO1xufVxuXG52b2lkIGJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUO0FBb0JBLFdBQVMsNkJBQ1AsTUFDQSxTQUNNO0FBQ04sUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2Ysd0JBQWtCLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDckMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsaUJBQVcsQ0FBQyxHQUFHLENBQUMsS0FBSyxPQUFPLFFBQVEsSUFBK0IsR0FBRztBQUNwRSxZQUFJLE1BQU0sT0FBVyxtQkFBa0IsR0FBRyxDQUFDO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLHNCQUNiLE1BQ0EsU0FDZTtBQUNmLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLFlBQU0sVUFBVSxRQUFRLEtBQUssSUFBSTtBQUFBLElBQ25DLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELFlBQU0sUUFBUTtBQUFBLFFBQ1osT0FBTyxRQUFRLElBQStCLEVBQzNDLE9BQU8sQ0FBQyxDQUFDLEVBQUUsQ0FBQyxNQUFNLE1BQU0sTUFBUyxFQUNqQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsTUFBTSxVQUFVLEdBQUcsQ0FBQyxDQUFDO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQU9PLFdBQVMsaUJBQ2QsVUFDQSxVQUEyQixDQUFDLEdBQ2hCO0FBQ1osVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsY0FBYyxDQUFDLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUN6RCxhQUFPLFFBQVEsV0FBVyxPQUFPLFdBQVc7QUFDMUMsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLFlBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGdCQUFNLHNCQUFzQixNQUFNLE9BQU87QUFDekMsaUJBQU87QUFBQSxRQUNUO0FBSUEscUNBQTZCLE1BQU0sT0FBTztBQUMxQyxlQUFPO0FBQUEsTUFDVCxHQUFHLE9BQU87QUFBQSxJQUNaO0FBRUEsUUFBSSxXQUFXO0FBQ2YsVUFBTSxNQUFNLE9BQU8sV0FBbUI7QUFDcEMsVUFBSSxTQUFVO0FBQ2QsVUFBSTtBQUNGLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxjQUFNLHNCQUFzQixNQUFNLE9BQU87QUFBQSxNQUMzQyxTQUFTLE9BQU87QUFDZCxnQkFBUSxNQUFNLHdCQUF3QixLQUFLO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sZUFBZSxFQUFDLFFBQVEsTUFBTSxPQUFNO0FBQzFDLFVBQU0sTUFBTyxXQUFxQztBQUNsRCxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsU0FBSztBQUFBLE1BQ0g7QUFBQSxNQUNBLE1BQU07QUFDSixZQUFJLEtBQUssb0JBQW9CLFNBQVUsTUFBSyxJQUFJLGtCQUFrQjtBQUFBLE1BQ3BFO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFDQSxTQUFLLGlCQUFpQixZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxZQUFZO0FBRTFFLFVBQU0sY0FBYyxRQUFRLGNBQWM7QUFDMUMsUUFBSSxRQUErQztBQUNuRCxRQUFJLE9BQU8sU0FBUyxXQUFXLEtBQUssY0FBYyxHQUFHO0FBQ25ELFlBQU0sWUFBWSxLQUFLLElBQUksS0FBTSxXQUFXO0FBQzVDLGNBQVEsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsU0FBUztBQUFBLElBQzNEO0FBRUEsV0FBTyxNQUFNO0FBQ1gsaUJBQVc7QUFDWCxZQUFNLE1BQU07QUFDWixVQUFJLFVBQVUsS0FBTSxlQUFjLEtBQUs7QUFBQSxJQUN6QztBQUFBLEVBQ0Y7OztBQ3ZNQSxXQUFTLFFBQVEsR0FBbUI7QUFDbEMsV0FBTyxPQUFPLFNBQVMsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQyxJQUFJO0FBQUEsRUFDNUQ7QUFFQSxpQkFBZSxjQUFjLEtBQXNDO0FBQ2pFLFVBQU0sTUFBTSxNQUFNLFVBQTBCLEtBQUssSUFBSTtBQUNyRCxXQUFPLE9BQU8sUUFBUSxZQUFZLE1BQU07QUFBQSxFQUMxQztBQUVBLFdBQVMsZUFBZSxLQUFhLE9BQXNCO0FBQ3pELFNBQUssVUFBVSxLQUFLLEtBQUs7QUFBQSxFQUMzQjtBQUdPLFdBQVMsWUFBWSxVQUF3QixDQUFDLEdBQWlCO0FBQ3BFLFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksUUFBUSxRQUFRLFFBQVEsU0FBUyxLQUFLO0FBQzFDLFVBQU0saUJBQWlCLFFBQVE7QUFDL0IsVUFBTSxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsUUFBUSxzQkFBc0IsRUFBRTtBQUN2RSxVQUFNLE1BQU0sUUFBUSxRQUFRLE1BQU0sWUFBWSxJQUFJO0FBRWxELFFBQUksTUFBMkI7QUFDL0IsUUFBSSxhQUE4QjtBQUNsQyxRQUFJLFVBQTJCO0FBQy9CLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxXQUFXO0FBQ2YsUUFBSSxvQkFBb0I7QUFFeEIsVUFBTSxXQUFXLG9CQUFJLElBQXlCO0FBQzlDLFVBQU0sVUFBVSxvQkFBSSxJQUF5QjtBQUM3QyxVQUFNLGVBQWUsb0JBQUksSUFBMkI7QUFDcEQsVUFBTSxpQkFBaUIsb0JBQUksSUFBWTtBQUN2QyxVQUFNLGlCQUFpQixvQkFBSSxJQUF5QztBQUNwRSxVQUFNLFlBQVksb0JBQUksSUFBb0I7QUFFMUMsUUFBSSxhQUlPO0FBQ1gsUUFBSSxhQUF5RDtBQUM3RCxRQUFJLGdCQUErQjtBQUNuQyxRQUFJLGdCQUFnQjtBQUVwQixRQUFJLGdCQUFnQjtBQUNsQixXQUFLLGNBQWMsY0FBYyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ2pELFlBQUksQ0FBQyxZQUFZLENBQUMscUJBQXFCLFVBQVUsTUFBTTtBQUNyRCxrQkFBUTtBQUNSLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFlBQWtCO0FBQ3pCLFVBQUksV0FBWSxZQUFXLEtBQUssUUFBUSxRQUFRLElBQUk7QUFDcEQsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQ2xDLFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUFBLElBQ3BDO0FBRUEsYUFBUyxnQkFBcUM7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFDckIsVUFBSSxJQUFLLFFBQU87QUFDaEIsWUFBTSxPQUNKLFFBQVEsa0JBQ1AsTUFBTTtBQUNMLGNBQU0sV0FDSixXQUFXLGdCQUNWLFdBQ0U7QUFDTCxZQUFJLENBQUMsU0FBVSxPQUFNLElBQUksTUFBTSwwQkFBMEI7QUFDekQsZUFBTyxJQUFJLFNBQVM7QUFBQSxNQUN0QjtBQUNGLFVBQUk7QUFDRixjQUFNLEtBQUs7QUFDWCxxQkFBYSxJQUFJLFdBQVc7QUFDNUIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGtCQUFVLElBQUksV0FBVztBQUN6QixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLG1CQUFXLFFBQVEsSUFBSSxXQUFXO0FBQ2xDLGtCQUFVO0FBQ1YsZUFBTztBQUFBLE1BQ1QsUUFBUTtBQUNOLGNBQU07QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxXQUFXLEtBQWdEO0FBQ3hFLFVBQUk7QUFFRixjQUFNLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQ25DLFlBQUksQ0FBQyxJQUFJLEdBQUksUUFBTztBQUNwQixlQUFPLE1BQU0sSUFBSSxZQUFZO0FBQUEsTUFDL0IsUUFBUTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLGNBQWMsVUFBK0M7QUFDMUUsVUFBSSxTQUFVLFFBQU87QUFDckIsWUFBTSxTQUFTLFFBQVEsSUFBSSxRQUFRO0FBQ25DLFVBQUksT0FBUSxRQUFPO0FBQ25CLFlBQU0sV0FBVyxlQUFlLElBQUksUUFBUTtBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUVyQixZQUFNLFFBQVEsWUFBWTtBQUN4QixZQUFJO0FBQ0YsZ0JBQU0sY0FBYyxhQUFhLElBQUksUUFBUTtBQUM3QyxjQUFJLGFBQWE7QUFDZixrQkFBTTtBQUNOLGdCQUFJLFNBQVUsUUFBTztBQUNyQixrQkFBTSxZQUFZLFFBQVEsSUFBSSxRQUFRO0FBQ3RDLGdCQUFJLFVBQVcsUUFBTztBQUFBLFVBQ3hCO0FBQ0EsZ0JBQU0sV0FBVyxjQUFjO0FBQy9CLGNBQUksQ0FBQyxTQUFVLFFBQU87QUFDdEIsY0FBSSxRQUFRLFNBQVMsSUFBSSxRQUFRO0FBQ2pDLGNBQUksQ0FBQyxPQUFPO0FBQ1YsZ0JBQUksZUFBZSxJQUFJLFFBQVEsRUFBRyxRQUFPO0FBQ3pDLGtCQUFNLFVBQVUsTUFBTSxXQUFXLFFBQVE7QUFDekMsZ0JBQUksQ0FBQyxXQUFXLFNBQVUsUUFBTztBQUNqQyxvQkFBUTtBQUFBLFVBQ1Y7QUFFQSxnQkFBTSxNQUFNLE1BQU0sU0FBUyxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUN6RCxjQUFJLFNBQVUsUUFBTztBQUNyQixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsa0JBQVEsSUFBSSxVQUFVLEdBQUc7QUFDekIsaUJBQU87QUFBQSxRQUNULFFBQVE7QUFDTixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsaUJBQU87QUFBQSxRQUNULFVBQUU7QUFDQSx5QkFBZSxPQUFPLFFBQVE7QUFBQSxRQUNoQztBQUFBLE1BQ0YsR0FBRztBQUNILHFCQUFlLElBQUksVUFBVSxJQUFJO0FBQ2pDLGFBQU87QUFBQSxJQUNUO0FBRUEsYUFBUyxRQUFRLFNBQVMsR0FBUztBQUNqQztBQUNBLG1CQUFhO0FBQ2Isc0JBQWdCO0FBQ2hCLFVBQUksQ0FBQyxXQUFZO0FBQ2pCLFlBQU0sU0FBUztBQUNmLG1CQUFhO0FBQ2IsVUFBSTtBQUNGLFlBQUksU0FBUyxLQUFLLE9BQU8sT0FBTyxLQUFLLEtBQUsseUJBQXlCO0FBQ2pFLGdCQUFNLElBQUksSUFBSTtBQUNkLGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsQ0FBQztBQUMxQyxpQkFBTyxLQUFLLEtBQUssaUJBQWlCLE9BQU8sS0FBSyxLQUFLLE9BQU8sQ0FBQztBQUMzRCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLEdBQUcsSUFBSSxTQUFTLEdBQUk7QUFDN0QsaUJBQU8sT0FBTyxLQUFLLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDdEMsT0FBTztBQUNMLGlCQUFPLE9BQU8sS0FBSztBQUFBLFFBQ3JCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxhQUFTLFlBQVksS0FBYSxNQUFzQixLQUFtQjtBQUN6RSxzQkFBZ0I7QUFDaEIsV0FBSyxjQUFjLEdBQUcsRUFBRSxLQUFLLENBQUMsV0FBVztBQUN2QyxZQUFJLFFBQVEsaUJBQWlCLGtCQUFrQixLQUFLO0FBQ2xELDBCQUFnQjtBQUFBLFFBQ2xCO0FBQ0EsWUFBSSxZQUFZLFFBQVEsaUJBQWlCLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxTQUFTO0FBQ3BFO0FBQUEsUUFDRjtBQUNBLFlBQUksSUFBSSxVQUFVLGFBQWE7QUFDN0IsdUJBQWEsRUFBQyxLQUFLLEtBQUk7QUFDdkI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsY0FBTSxZQUFZLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsZUFBTyxTQUFTO0FBQ2hCLGVBQU8sT0FBTyxLQUFLLFFBQVE7QUFDM0IsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsY0FBTSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQzNDLFlBQUksU0FBUyxLQUFLLEtBQUssS0FBSyx5QkFBeUI7QUFDbkQsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZUFBSyxLQUFLLGlCQUFpQixHQUFHLENBQUM7QUFDL0IsZUFBSyxLQUFLLHdCQUF3QixXQUFXLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDaEUsT0FBTztBQUNMLGVBQUssS0FBSyxRQUFRO0FBQUEsUUFDcEI7QUFDQSxlQUFPLFVBQVUsTUFBTTtBQUNyQixjQUFJLFlBQVksV0FBVyxRQUFRO0FBQ2pDLHlCQUFhO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLE1BQU07QUFDYixxQkFBYSxFQUFDLEtBQUssUUFBUSxLQUFJO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFFBQVEsVUFBa0IsT0FBdUIsQ0FBQyxHQUFTO0FBQ2xFLFVBQUksU0FBVTtBQUNkLFVBQUksWUFBWSxRQUFRLFlBQVksa0JBQWtCLFNBQVU7QUFDaEUsY0FBUSxLQUFLLFVBQVUsQ0FBQztBQUN4QixZQUFNLE1BQU0sRUFBRTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxhQUFhO0FBQy9DLHFCQUFhLEVBQUMsS0FBSyxVQUFVLEtBQUk7QUFDakM7QUFBQSxNQUNGO0FBQ0Esa0JBQVksVUFBVSxNQUFNLEdBQUc7QUFBQSxJQUNqQztBQUVBLG1CQUFlLFNBQXdCO0FBQ3JDLFVBQUksU0FBVTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxTQUFVO0FBQ2YsVUFBSSxTQUFTLFVBQVUsYUFBYTtBQUNsQyxZQUFJO0FBQ0YsZ0JBQU0sU0FBUyxPQUFPO0FBQUEsUUFDeEIsUUFBUTtBQUNOO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFNBQVMsVUFBVSxXQUFXO0FBQ2hDLGNBQU0sTUFBTTtBQUNaLFlBQUksY0FBYyxDQUFDLFVBQVU7QUFDM0IsZ0JBQU0sRUFBQyxLQUFLLEtBQUksSUFBSTtBQUNwQix1QkFBYTtBQUNiLHNCQUFZLEtBQUssTUFBTSxhQUFhO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsUUFBSSxLQUFLLGtCQUFrQjtBQUN6QixZQUFNLFlBQVksTUFBTTtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkO0FBQ0EsVUFBSSxpQkFBaUIsZUFBZSxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUNyRSxVQUFJLGlCQUFpQixXQUFXLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQUEsSUFDbkU7QUFFQSxXQUFPO0FBQUEsTUFDTCxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQTtBQUFBLE1BQ0EsTUFBTSxLQUFLLFFBQVE7QUFDakIsWUFBSSxTQUFVLFFBQU8sRUFBQyxRQUFRLENBQUMsR0FBRyxRQUFRLE9BQU8sS0FBSyxNQUFNLEVBQUM7QUFDN0QsY0FBTUEsVUFBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLGtCQUFBQSxRQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIsY0FBQUEsUUFBTyxLQUFLLEdBQUc7QUFBQSxZQUNqQixHQUFHO0FBQ0gsa0JBQU0sVUFBVSxLQUFLLFFBQVEsTUFBTTtBQUNqQyxrQkFBSSxhQUFhLElBQUksR0FBRyxNQUFNLFNBQVM7QUFDckMsNkJBQWEsT0FBTyxHQUFHO0FBQUEsY0FDekI7QUFBQSxZQUNGLENBQUM7QUFDRCx5QkFBYSxJQUFJLEtBQUssT0FBTztBQUM3QixtQkFBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFDQSxlQUFPLEVBQUMsUUFBQUEsU0FBUSxPQUFNO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsUUFBUSxVQUFVLE9BQU8sQ0FBQyxHQUFHO0FBQzNCLFlBQUksWUFBWSxNQUFPO0FBQ3ZCLGNBQU0sV0FBVyxjQUFjO0FBQy9CLFlBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxlQUFlLENBQUMsUUFBUztBQUM3RCxjQUFNLFNBQVMsS0FBSyxZQUFZO0FBQ2hDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxPQUFPLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFlBQUksU0FBUyxLQUFLLFNBQVMsVUFBYSxJQUFJLE9BQU8sT0FBUTtBQUMzRCxrQkFBVSxJQUFJLFVBQVUsQ0FBQztBQUV6QixhQUFLLGNBQWMsUUFBUSxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQzVDLGNBQUksWUFBWSxTQUFTLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxRQUFTO0FBQ3RELGdCQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZ0JBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsaUJBQU8sU0FBUztBQUNoQixnQkFBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixnQkFBTSxTQUFTLEtBQUssVUFBVTtBQUM5QixjQUFJLE9BQU8sY0FBYztBQUN2QixtQkFBTyxhQUFhLFFBQ2xCLFNBQVMsSUFDTCxLQUFLLElBQUksTUFBTSxZQUFZLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxNQUFNLElBQzFEO0FBQUEsVUFDUjtBQUNBLGVBQUssS0FBSyxRQUFRLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsaUJBQU8sUUFBUSxJQUFJO0FBQ25CLGVBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFPLE1BQU07QUFBQSxRQUNmLENBQUM7QUFBQSxNQUNIO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFDYiw0QkFBb0I7QUFDcEIsZ0JBQVEsUUFBUSxJQUFJO0FBQ3BCLGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUFBLE1BQzFEO0FBQUEsTUFDQSxhQUFhO0FBQ1gsNEJBQW9CO0FBQ3BCLGdCQUFRLENBQUM7QUFDVCxrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFDeEQsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUFBLE1BQ2YsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsbUJBQVc7QUFDWCxnQkFBUTtBQUNSLGNBQU0sTUFBTTtBQUNaLGNBQU0sVUFBVTtBQUNoQixjQUFNO0FBQ04scUJBQWE7QUFDYixrQkFBVTtBQUNWLGtCQUFVO0FBQ1YsYUFBSyxTQUFTLFFBQVEsRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUN4QztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUN4YkEsTUFBTSxlQUFlLFlBQVk7QUFBQSxJQUMvQixXQUFXO0FBQUEsSUFDWCxXQUFXO0FBQUEsSUFDWCxnQkFBZ0I7QUFBQSxJQUNoQixvQkFBb0I7QUFBQSxFQUN0QixDQUFDO0FBRUQsTUFBSSxTQUFTO0FBQ2IsTUFBSSxhQUFhO0FBRWpCLGlCQUFzQixZQUEyQjtBQUMvQyxRQUFJLE9BQVE7QUFDWixhQUFTO0FBQ1QsUUFBSTtBQUNGLFlBQU0sYUFBYSxLQUFLO0FBQUEsUUFDdEIsS0FBSztBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsS0FBSztBQUFBLFFBQ0wsUUFBUTtBQUFBLFFBQ1IsUUFBUTtBQUFBLFFBQ1IsTUFBTTtBQUFBLFFBQ04sT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUFBLElBQ0gsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBRU8sV0FBUyxvQkFBMEI7QUFDeEMsaUJBQWEsT0FBTztBQUNwQixRQUFJLENBQUMsWUFBWTtBQUNmLG1CQUFhO0FBQ2IsbUJBQWEsUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLElBQ3ZFO0FBQUEsRUFDRjtBQUVPLFdBQVMsUUFBUSxLQUFhLE9BQU8sR0FBVztBQUNyRCxRQUFJO0FBQ0YsbUJBQWEsUUFBUSxLQUFLLEVBQUUsTUFBTSxRQUFRLEtBQUssQ0FBQztBQUFBLElBQ2xELFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQUVPLFdBQVMsYUFBc0I7QUFDcEMsV0FBTyxhQUFhLFdBQVc7QUFBQSxFQUNqQztBQUVPLFdBQVMsVUFBbUI7QUFDakMsV0FBTyxhQUFhLFFBQVE7QUFBQSxFQUM5Qjs7O0FDdERPLE1BQU0sV0FBMEM7QUFBQSxJQUNyRCxXQUFXO0FBQUEsTUFDVCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUNFO0FBQUEsTUFDRixXQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsS0FBSztBQUFBLE1BQ0gsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsV0FDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLGlCQUFpQjtBQUFBLE1BQ2YsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsV0FDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLGVBQWU7QUFBQSxNQUNiLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLFdBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxhQUFhO0FBQUEsTUFDWCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUNFO0FBQUEsTUFDRixXQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsYUFBYTtBQUFBLE1BQ1gsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsV0FDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFlBQ0U7QUFBQSxNQUNGLFdBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixZQUNFO0FBQUEsTUFDRixXQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsV0FDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBRU8sTUFBTSxnQkFBaUMsT0FBTyxPQUFPLFFBQVE7OztBQzNFN0QsTUFBTSxrQkFBMEU7QUFBQSxJQUNyRixFQUFFLElBQUksMEJBQTBCLE9BQU8sMEJBQTBCLE1BQU0seUNBQXlDO0FBQUEsSUFDaEgsRUFBRSxJQUFJLGFBQWEsT0FBTyxrQ0FBa0MsTUFBTSwwQ0FBdUM7QUFBQSxJQUN6RyxFQUFFLElBQUksZUFBZSxPQUFPLHdCQUF3QixNQUFNLDRDQUE0QztBQUFBLElBQ3RHLEVBQUUsSUFBSSxxQkFBcUIsT0FBTyw2QkFBNkIsTUFBTSx3Q0FBd0M7QUFBQSxFQUMvRztBQUVPLE1BQU0sZ0JBQXdEO0FBQUEsSUFDbkUsRUFBRSxJQUFJLGlCQUFpQixPQUFPLGdCQUFnQjtBQUFBLElBQzlDLEVBQUUsSUFBSSxRQUFRLE9BQU8sT0FBTztBQUFBLElBQzVCLEVBQUUsSUFBSSxRQUFRLE9BQU8sV0FBVztBQUFBLEVBQ2xDO0FBRU8sTUFBTSxvQkFHVDtBQUFBLElBQ0YsY0FBYztBQUFBLE1BQ1osSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsT0FBTztBQUFBLFFBQ0wsRUFBRSxPQUFPLGdCQUFRLEdBQUcsTUFBTSxRQUFRLE1BQU0sT0FBTyxVQUFVO0FBQUEsUUFDekQsRUFBRSxPQUFPLGdCQUFRLEdBQUcsTUFBTSxRQUFRLE1BQU0sT0FBTyxVQUFVO0FBQUEsUUFDekQsRUFBRSxPQUFPLGtCQUFRLEdBQUcsTUFBTSxRQUFRLE1BQU0sT0FBTyxVQUFVO0FBQUEsUUFDekQsRUFBRSxPQUFPLG9CQUFTLEdBQUcsTUFBTSxRQUFRLE1BQU0sT0FBTyxVQUFVO0FBQUEsUUFDMUQsRUFBRSxPQUFPLGtCQUFTLEdBQUcsTUFBTSxRQUFRLE1BQU0sT0FBTyxVQUFVO0FBQUEsTUFDNUQ7QUFBQSxJQUNGO0FBQUEsSUFDQSxhQUFhO0FBQUEsTUFDWCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixPQUFPO0FBQUEsUUFDTCxFQUFFLE9BQU8sY0FBUSxHQUFHLE1BQU0sUUFBUSxNQUFNLE9BQU8sVUFBVTtBQUFBLFFBQ3pELEVBQUUsT0FBTyxnQkFBUSxHQUFHLE1BQU0sUUFBUSxNQUFNLE9BQU8sVUFBVTtBQUFBLFFBQ3pELEVBQUUsT0FBTyxnQkFBUSxHQUFHLE1BQU0sUUFBUSxNQUFNLE9BQU8sVUFBVTtBQUFBLFFBQ3pELEVBQUUsT0FBTyxrQkFBUSxHQUFHLE1BQU0sUUFBUSxNQUFNLE9BQU8sVUFBVTtBQUFBLFFBQ3pELEVBQUUsT0FBTyxrQkFBUyxHQUFHLE1BQU0sUUFBUSxNQUFNLE9BQU8sVUFBVTtBQUFBLE1BQzVEO0FBQUEsSUFDRjtBQUFBLElBQ0EsaUJBQWlCO0FBQUEsTUFDZixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixPQUFPO0FBQUEsUUFDTCxFQUFFLE9BQU8sZ0JBQVEsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUN6RCxFQUFFLE9BQU8sZ0JBQVEsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUN6RCxFQUFFLE9BQU8sa0JBQVEsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUN6RCxFQUFFLE9BQU8sb0JBQVMsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUMxRCxFQUFFLE9BQU8sa0JBQVMsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxNQUM1RDtBQUFBLElBQ0Y7QUFBQSxJQUNBLGdCQUFnQjtBQUFBLE1BQ2QsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsT0FBTztBQUFBLFFBQ0wsRUFBRSxPQUFPLFlBQU8sR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUN4RCxFQUFFLE9BQU8sZ0JBQVEsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUN6RCxFQUFFLE9BQU8sZ0JBQVEsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUN6RCxFQUFFLE9BQU8sa0JBQVEsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxRQUN6RCxFQUFFLE9BQU8sa0JBQVMsR0FBRyxNQUFNLFFBQVEsTUFBTSxPQUFPLFVBQVU7QUFBQSxNQUM1RDtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxZQUE0QjtBQUFBLElBQ3ZDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixjQUFjO0FBQUEsTUFDZCxrQkFDRTtBQUFBLE1BQ0YsWUFBWTtBQUFBLE1BQ1osaUJBQWlCO0FBQUEsTUFDakIsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFDRTtBQUFBLE1BQ0YsbUJBQ0U7QUFBQSxNQUNGLG1CQUFtQjtBQUFBLFFBQ2pCO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixRQUFRO0FBQUEsVUFDUixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLFFBQVE7QUFBQSxVQUNSLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osUUFBUTtBQUFBLFVBQ1IsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsTUFDQSxtQkFBbUI7QUFBQSxNQUNuQixhQUFhO0FBQUEsTUFDYixtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixnQkFBZ0I7QUFBQSxNQUNoQixvQkFBb0I7QUFBQSxNQUNwQixlQUFlLGtCQUFrQixhQUFhO0FBQUEsTUFDOUMsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixjQUFjO0FBQUEsTUFDZCxrQkFDRTtBQUFBLE1BQ0YsWUFBWTtBQUFBLE1BQ1osaUJBQWlCO0FBQUEsTUFDakIsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFDRTtBQUFBLE1BQ0YsbUJBQ0U7QUFBQSxNQUNGLG1CQUFtQjtBQUFBLFFBQ2pCO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixRQUFRO0FBQUEsVUFDUixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLFFBQVE7QUFBQSxVQUNSLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osUUFBUTtBQUFBLFVBQ1IsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsTUFDQSxtQkFBbUI7QUFBQSxNQUNuQixhQUFhO0FBQUEsTUFDYixtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixnQkFBZ0I7QUFBQSxNQUNoQixvQkFBb0I7QUFBQSxNQUNwQixlQUFlLGtCQUFrQixZQUFZO0FBQUEsTUFDN0MsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixjQUFjO0FBQUEsTUFDZCxrQkFDRTtBQUFBLE1BQ0YsWUFBWTtBQUFBLE1BQ1osaUJBQWlCO0FBQUEsTUFDakIsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFDRTtBQUFBLE1BQ0YsbUJBQ0U7QUFBQSxNQUNGLG1CQUFtQjtBQUFBLFFBQ2pCO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixRQUFRO0FBQUEsVUFDUixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLFFBQVE7QUFBQSxVQUNSLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osUUFBUTtBQUFBLFVBQ1IsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsTUFDQSxtQkFBbUI7QUFBQSxNQUNuQixhQUFhO0FBQUEsTUFDYixtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixnQkFBZ0I7QUFBQSxNQUNoQixvQkFBb0I7QUFBQSxNQUNwQixlQUFlLGtCQUFrQixnQkFBZ0I7QUFBQSxNQUNqRCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGNBQWM7QUFBQSxNQUNkLGtCQUNFO0FBQUEsTUFDRixZQUFZO0FBQUEsTUFDWixpQkFBaUI7QUFBQSxNQUNqQixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixtQkFDRTtBQUFBLE1BQ0YsbUJBQW1CO0FBQUEsUUFDakI7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLFFBQVE7QUFBQSxVQUNSLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osUUFBUTtBQUFBLFVBQ1IsTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixRQUFRO0FBQUEsVUFDUixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLG1CQUFtQjtBQUFBLE1BQ25CLGFBQWE7QUFBQSxNQUNiLG1CQUFtQjtBQUFBLE1BQ25CLGtCQUFrQjtBQUFBLE1BQ2xCLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLE1BQ2hCLG9CQUFvQjtBQUFBLE1BQ3BCLGVBQWUsa0JBQWtCLGVBQWU7QUFBQSxNQUNoRCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLGdCQUFnQixJQUEwQjtBQUN4RCxXQUFPLFVBQVUsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsS0FBSyxVQUFVLENBQUM7QUFBQSxFQUMxRDs7O0FDeFNPLFdBQVMsZ0JBQ2QsWUFDQUMsYUFDQSxVQUNBLGNBQ3lCO0FBQ3pCLFFBQUksZ0JBQWdCLGVBQWUsV0FBVyxTQUFTLFlBQVk7QUFDakUsYUFBTztBQUFBLElBQ1Q7QUFFQSxRQUFJLENBQUMsU0FBUyxnQkFBZ0I7QUFDNUIsVUFBSUEsZ0JBQWUsY0FBYztBQUMvQixlQUFPO0FBQUEsVUFDTCxXQUFXO0FBQUEsVUFDWCxZQUFZO0FBQUEsVUFDWixlQUFlO0FBQUEsVUFDZixTQUFTO0FBQUEsUUFDWDtBQUFBLE1BQ0Y7QUFDQSxZQUFNLFFBQVEsU0FBUyxnQkFBZ0I7QUFDdkMsYUFBTztBQUFBLFFBQ0wsV0FBVztBQUFBLFFBQ1gsWUFBWTtBQUFBLFFBQ1osZUFBZTtBQUFBLFFBQ2YsU0FBUyxzRkFBc0YsS0FBSztBQUFBLE1BQ3RHO0FBQUEsSUFDRjtBQUVBLFFBQUksQ0FBQyxTQUFTLGVBQWU7QUFDM0IsYUFBTztBQUFBLFFBQ0wsV0FBVztBQUFBLFFBQ1gsWUFBWTtBQUFBLFFBQ1osZUFBZTtBQUFBLFFBQ2YsU0FDRUEsZ0JBQWUsY0FDWCxrR0FDQTtBQUFBLE1BQ1I7QUFBQSxJQUNGO0FBRUEsUUFBSSxDQUFDLFNBQVMsYUFBYTtBQUN6QixhQUFPO0FBQUEsUUFDTCxXQUFXO0FBQUEsUUFDWCxZQUFZO0FBQUEsUUFDWixlQUFlO0FBQUEsUUFDZixTQUNFQSxnQkFBZSxZQUNYLHNHQUNBO0FBQUEsTUFDUjtBQUFBLElBQ0Y7QUFFQSxRQUFJLENBQUMsU0FBUyxrQkFBa0I7QUFDOUIsYUFBTztBQUFBLFFBQ0wsV0FBVztBQUFBLFFBQ1gsWUFBWTtBQUFBLFFBQ1osZUFBZTtBQUFBLFFBQ2YsU0FDRUEsZ0JBQWUsaUJBQ1gsdUdBQ0E7QUFBQSxNQUNSO0FBQUEsSUFDRjtBQUVBLFdBQU87QUFBQSxNQUNMLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLG1CQUFtQjtBQUFBLE1BQ25CLFNBQ0U7QUFBQSxJQUNKO0FBQUEsRUFDRjs7O0FDdEVPLFdBQVMsbUJBQW1CLGFBQXNCLFVBQXNDO0FBQzdGLFdBQU87QUFBQSxNQUNMLE9BQU8sY0FBYyxjQUFjO0FBQUEsTUFDbkMsY0FBYyxjQUFjLElBQUk7QUFBQSxNQUNoQyxjQUFjLGNBQWMsTUFBTSxTQUFTLFlBQVk7QUFBQSxNQUN2RCxTQUFTLENBQUM7QUFBQSxJQUNaO0FBQUEsRUFDRjtBQUVPLFdBQVMsYUFBYSxPQUE4QjtBQUN6RCxRQUFJLE1BQU0sVUFBVSxRQUFRO0FBQzFCLFlBQU0sUUFBUTtBQUNkLFlBQU0sZUFBZTtBQUNyQixhQUFPO0FBQUEsSUFDVDtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRU8sV0FBUyxnQkFBZ0IsT0FBOEI7QUFDNUQsUUFBSSxNQUFNLFVBQVUsV0FBVztBQUM3QixZQUFNLFFBQVE7QUFDZCxZQUFNLGVBQWU7QUFDckIsWUFBTSxVQUFVLE1BQU0sS0FBSyxFQUFFLFFBQVEsR0FBRyxHQUFHLE9BQU87QUFBQSxRQUNoRCxJQUFJLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxRQUMzQixHQUFHO0FBQUEsUUFDSCxHQUFHLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxRQUN2QixPQUFPLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxNQUM5QixFQUFFO0FBQ0YsYUFBTztBQUFBLElBQ1Q7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsY0FDZCxPQUNBLElBQ0EsVUFDQSxVQUNBLFlBQ007QUFDTixRQUFJLE1BQU0sVUFBVSxVQUFVLE1BQU0sZUFBZSxHQUFHO0FBQ3BELFlBQU0sZUFBZSxLQUFLLElBQUksR0FBRyxNQUFNLGVBQWUsS0FBSyxHQUFHO0FBQUEsSUFDaEU7QUFDQSxVQUFNLGNBQWMsTUFBTSxVQUFVLGNBQWMsTUFBTSxTQUFTLFlBQVk7QUFDN0UsVUFBTSxpQkFBaUIsY0FBYyxNQUFNLGdCQUFnQixLQUFLLElBQUksR0FBRyxLQUFLLENBQUM7QUFFN0UsZUFBVyxLQUFLLE1BQU0sU0FBUztBQUM3QixRQUFFLEtBQUssRUFBRSxRQUFRO0FBQUEsSUFDbkI7QUFDQSxVQUFNLFVBQVUsTUFBTSxRQUFRLE9BQU8sQ0FBQyxNQUFNLEVBQUUsSUFBSSxJQUFJO0FBRXRELFFBQUksTUFBTSxVQUFVLGVBQWUsTUFBTSxnQkFBZ0IsUUFBUSxDQUFDLFNBQVMsYUFBYTtBQUN0RixpQkFBVztBQUFBLElBQ2I7QUFBQSxFQUNGO0FBRU8sV0FBUyxtQkFDZCxPQUNBLEdBQ0EsR0FDQSxTQUNBLFlBQ007QUFDTixRQUFJLElBQUksSUFBSSxLQUFLO0FBQ2YsVUFBSSxNQUFNLFVBQVUsT0FBUSxTQUFRO0FBQUEsSUFDdEMsT0FBTztBQUNMLFVBQUksTUFBTSxVQUFVLFVBQVcsWUFBVztBQUFBLElBQzVDO0FBQUEsRUFDRjtBQUVPLFdBQVMsY0FDZCxLQUNBLEdBQ0EsR0FDQSxNQUNBLFVBQ0EsVUFDQSxPQUNBLFNBQ007QUFDTixRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFdkIsVUFBTSxTQUFTLElBQUk7QUFDbkIsVUFBTSxhQUFhLElBQUk7QUFDdkIsVUFBTSxPQUFPLElBQUk7QUFDakIsVUFBTSxhQUFhLElBQUk7QUFDdkIsVUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRztBQUNsQyxVQUFNLE9BQU87QUFHYixRQUFJLEtBQUs7QUFFVCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsU0FBUyxJQUFJLGFBQWEsSUFBSSxLQUFLLEVBQUU7QUFDbEQsUUFBSSxXQUFXLFNBQVMsSUFBSSxhQUFhLElBQUksS0FBSyxFQUFFO0FBR3BELFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsU0FBUyxJQUFJLGFBQWEsR0FBRyxLQUFLLEVBQUU7QUFDakQsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixRQUFJLFdBQVcsU0FBUyxJQUFJLGFBQWEsR0FBRyxLQUFLLEVBQUU7QUFFbkQsVUFBTSxZQUNKLE1BQU0sVUFBVSxTQUNaLElBQ0EsTUFBTSxVQUFVLFlBQ2hCLFNBQVMsWUFBWSxLQUFLLElBQUksR0FBRyxNQUFNLGVBQWUsR0FBRyxJQUN6RCxTQUFTO0FBRWYsUUFBSSxZQUFZO0FBQ2hCLFFBQUksT0FBTztBQUNYLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsR0FBRyxVQUFVLFFBQVEsQ0FBQyxDQUFDLE1BQU0sUUFBUSxhQUFhLEVBQUU7QUFHakUsVUFBTSxVQUFVLE1BQU0sVUFBVSxZQUFZLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLE1BQU0sWUFBWSxJQUFJLEtBQUssS0FBSyxHQUFHLElBQUk7QUFDNUcsUUFBSSxZQUFZO0FBQ2hCLFFBQUksU0FBUyxTQUFTLElBQUksYUFBYSxLQUFLLFNBQVMsS0FBSyxDQUFDO0FBQzNELFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsU0FBUyxJQUFJLGFBQWEsS0FBSyxTQUFTLElBQUksQ0FBQztBQUcxRCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxPQUFPO0FBQ1gsUUFBSSxTQUFTLGlCQUFpQixRQUFRLGFBQWEsRUFBRTtBQUNyRCxRQUFJLFFBQVE7QUFHWixRQUFJLEtBQUs7QUFFVCxVQUFNLFlBQVksS0FBSyxJQUFJLE1BQU8sTUFBTSxlQUFlLEdBQUk7QUFDM0QsVUFBTSxTQUFTLE9BQU87QUFDdEIsVUFBTSxZQUFZLGFBQWE7QUFFL0IsVUFBTSxZQUFZLElBQUkscUJBQXFCLE1BQU0sV0FBVyxNQUFNLFVBQVU7QUFDNUUsY0FBVSxhQUFhLEdBQUcsMEJBQTBCO0FBQ3BELGNBQVUsYUFBYSxHQUFHLDBCQUEwQjtBQUNwRCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLE9BQU8sT0FBTyxNQUFNLEdBQUcsV0FBVyxPQUFPLEdBQUcsTUFBTTtBQUcvRCxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksT0FBTyxPQUFPLE9BQU8sTUFBTSxHQUFHLFlBQVksS0FBSyxJQUFJLE9BQU8sQ0FBQyxJQUFJLEdBQUc7QUFDdEUsUUFBSSxPQUFPLE9BQU8sT0FBTyxNQUFNLEdBQUcsWUFBWSxLQUFLLElBQUksT0FBTyxDQUFDLElBQUksR0FBRztBQUN0RSxRQUFJLE9BQU87QUFHWCxRQUFJLFlBQVk7QUFDaEIsZUFBVyxLQUFLLE1BQU0sU0FBUztBQUM3QixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksT0FBTyxFQUFFLEdBQUcsYUFBYSxLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM5RCxVQUFJLEtBQUs7QUFBQSxJQUNYO0FBR0EsUUFBSSxXQUFXLFFBQVEsWUFBWSxRQUFRLGVBQWUsR0FBRztBQUMzRCxZQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJLElBQUk7QUFDL0MsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLLGFBQWE7QUFDdEIsVUFBSSxNQUFNLFVBQVUsUUFBUTtBQUMxQixhQUFLO0FBQ0wsYUFBSyxhQUFhLE1BQU0sS0FBSyxJQUFJLE9BQU8sR0FBRyxJQUFJO0FBQUEsTUFDakQsV0FBVyxNQUFNLFVBQVUsV0FBVztBQUNwQyxjQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsTUFBTSxZQUFZO0FBQ3hDLGFBQUs7QUFDTCxhQUFLLGFBQWEsTUFBTSxJQUFLO0FBQUEsTUFDL0IsV0FBVyxNQUFNLFVBQVUsYUFBYTtBQUN0QyxjQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsTUFBTSxZQUFZO0FBQ3hDLGFBQUs7QUFDTCxhQUFLLGFBQWEsT0FBTyxLQUFLLEtBQUssT0FBTztBQUFBLE1BQzVDO0FBQ0EsVUFBSSxVQUFVLFNBQVMsS0FBSyxPQUFPLEtBQUssS0FBSyxPQUFPLEtBQUssTUFBTSxJQUFJO0FBQUEsSUFDckU7QUFHQSxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksT0FBTyxPQUFPLE9BQU8sS0FBSyxhQUFhLElBQUk7QUFDL0MsUUFBSSxPQUFPLE9BQU8sT0FBTyxLQUFLLFVBQVU7QUFDeEMsUUFBSSxPQUFPLE9BQU8sT0FBTyxLQUFLLFVBQVU7QUFDeEMsUUFBSSxPQUFPLE9BQU8sT0FBTyxLQUFLLGFBQWEsSUFBSTtBQUMvQyxRQUFJLE9BQU87QUFHWCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLE9BQU8sT0FBTyxNQUFNLFlBQVksT0FBTyxLQUFLLENBQUM7QUFHMUQsUUFBSSxZQUFZO0FBQ2hCLFFBQUksT0FBTztBQUNYLFFBQUksWUFBWTtBQUNoQixlQUFXLE1BQU0sQ0FBQyxJQUFJLEtBQUssS0FBSyxHQUFHLEdBQUc7QUFDcEMsWUFBTSxLQUFLLGFBQWEsUUFBUSxLQUFLO0FBQ3JDLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxPQUFPLE9BQU8sTUFBTSxJQUFJLEVBQUU7QUFDckMsVUFBSSxPQUFPLE9BQU8sT0FBTyxLQUFLLEVBQUU7QUFDaEMsVUFBSSxPQUFPO0FBQ1gsVUFBSSxTQUFTLEdBQUcsRUFBRSxNQUFNLE9BQU8sT0FBTyxNQUFNLEdBQUcsS0FBSyxDQUFDO0FBQUEsSUFDdkQ7QUFFQSxRQUFJLFlBQVk7QUFDaEIsUUFBSSxPQUFPO0FBQ1gsUUFBSSxZQUFZO0FBQ2hCLFVBQU0sWUFBWSxLQUFLLElBQUksR0FBRyxNQUFNLGVBQWUsR0FBRztBQUN0RCxRQUFJLFNBQVMsZUFBZSxVQUFVLFFBQVEsQ0FBQyxDQUFDLFlBQVMsTUFBTSxhQUFhLEVBQUU7QUFDOUUsUUFBSSxRQUFRO0FBR1osUUFBSSxLQUFLO0FBQ1QsVUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLElBQUksR0FBRztBQUNqQyxVQUFNLFFBQVEsSUFBSSxRQUFRO0FBQzFCLFFBQUksWUFBWTtBQUNoQixRQUFJLGNBQWMsU0FBUyxjQUFjLFlBQVk7QUFDckQsUUFBSSxZQUFZO0FBQ2hCLFFBQUksU0FBUyxNQUFNLElBQUksTUFBTSxFQUFFO0FBQy9CLFFBQUksV0FBVyxNQUFNLElBQUksTUFBTSxFQUFFO0FBRWpDLFFBQUksWUFBWTtBQUNoQixRQUFJLE9BQU87QUFDWCxRQUFJLFNBQVMsZUFBZSxNQUFNLFVBQVUsYUFBYTtBQUN2RCxVQUFJLFlBQVk7QUFDaEIsVUFBSTtBQUFBLFFBQ0YsYUFBYSxTQUFTLFVBQVUsUUFBUSxDQUFDLENBQUMsV0FBUSxTQUFTLFVBQVUsUUFBUSxDQUFDLENBQUMsYUFBVSxTQUFTLFlBQVksUUFBUSxDQUFDLENBQUM7QUFBQSxRQUN4SCxJQUFJO0FBQUEsUUFDSjtBQUFBLE1BQ0Y7QUFBQSxJQUNGLFdBQVcsTUFBTSxVQUFVLFdBQVc7QUFDcEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxTQUFTLFNBQVMsVUFBVSxRQUFRLENBQUMsQ0FBQyxtQ0FBOEIsSUFBSSxLQUFLLEVBQUU7QUFBQSxJQUM5RixPQUFPO0FBQ0wsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxzREFBOEMsSUFBSSxLQUFLLEVBQUU7QUFBQSxJQUN4RTtBQUdBLFVBQU0sT0FBTyxPQUFPO0FBQ3BCLFVBQU0sT0FBTyxPQUFPO0FBQ3BCLFVBQU0sT0FBTztBQUNiLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsTUFBTSxNQUFNLE1BQU0sQ0FBQztBQUNoQyxVQUFNLE9BQU87QUFBQSxNQUNYLEVBQUUsT0FBTyxZQUFZLEdBQUcsS0FBSztBQUFBLE1BQzdCLEVBQUUsT0FBTyxZQUFZLEdBQUcsSUFBSTtBQUFBLE1BQzVCLEVBQUUsT0FBTyxZQUFZLEdBQUcsSUFBSTtBQUFBLElBQzlCO0FBQ0EsUUFBSSxPQUFPO0FBQ1gsZUFBVyxLQUFLLE1BQU07QUFDcEIsWUFBTSxLQUFLLFFBQVMsRUFBRSxJQUFJLEtBQU8sTUFBTztBQUN4QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEtBQUssR0FBRyxPQUFPLEdBQUcsR0FBRyxFQUFFO0FBQ3BDLFVBQUksU0FBUyxFQUFFLE9BQU8sSUFBSSxPQUFPLEVBQUU7QUFBQSxJQUNyQztBQUNBLFFBQUksU0FBUyxlQUFlLE1BQU0sVUFBVSxhQUFhO0FBQ3ZELFlBQU0sS0FBSyxRQUFTLFNBQVMsY0FBYyxLQUFPLE1BQU87QUFDekQsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxJQUFJLE9BQU8sR0FBRyxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdkMsVUFBSSxLQUFLO0FBQUEsSUFDWDtBQUNBLFFBQUksUUFBUTtBQUFBLEVBQ2Q7OztBQ3hRTyxXQUFTLHVCQUF1QztBQUNyRCxXQUFPO0FBQUEsTUFDTCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxTQUFTO0FBQUEsSUFDWDtBQUFBLEVBQ0Y7QUFFTyxXQUFTLHNCQUFzQixPQUE2QjtBQUNqRSxVQUFNLGNBQWM7QUFDcEIsVUFBTSxZQUFZO0FBQ2xCLFVBQU0sVUFBVTtBQUFBLEVBQ2xCO0FBRU8sV0FBUyx3QkFDZCxPQUNBLEdBQ0EsR0FDQSxHQUNBLEdBQ007QUFDTixVQUFNLEtBQUssTUFBTSxjQUFjO0FBQy9CLFVBQU0sS0FBSyxNQUFNLGNBQWM7QUFDL0IsUUFBSSxLQUFLLE1BQU0sSUFBSSxJQUFJLElBQUksRUFBRSxLQUFLLElBQUk7QUFDcEMsWUFBTSxXQUFXO0FBQ2pCLFlBQU0sY0FBYztBQUFBLElBQ3RCO0FBQUEsRUFDRjtBQUVPLFdBQVMsd0JBQ2QsT0FDQSxHQUNBLEdBQ0EsR0FDQSxHQUNNO0FBQ04sUUFBSSxDQUFDLE1BQU0sU0FBVTtBQUNyQixVQUFNLGNBQWMsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU0sSUFBSSxDQUFDLENBQUM7QUFDeEQsVUFBTSxjQUFjLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxNQUFNLElBQUksQ0FBQyxDQUFDO0FBQUEsRUFDMUQ7QUFFTyxXQUFTLHNCQUFzQixPQUE2QjtBQUNqRSxVQUFNLFdBQVc7QUFBQSxFQUNuQjtBQUVPLFdBQVMsZ0JBQ2QsT0FDQSxJQUNBLFVBQ0EsVUFDQSxTQUNBLFlBQ007QUFDTixRQUFJLE1BQU0sYUFBYTtBQUNyQixZQUFNLGFBQWE7QUFFbkIsVUFBSSxNQUFNLFlBQVksTUFBTTtBQUMxQixjQUFNLElBQUksTUFBTSxZQUFZO0FBQzVCLGNBQU0sY0FBYyxPQUFPLFFBQVEsSUFBSSxLQUFLLElBQUksSUFBSTtBQUNwRCxjQUFNLGNBQWM7QUFBQSxNQUN0QixXQUFXLE1BQU0sWUFBWSxLQUFLO0FBQ2hDLGNBQU0sY0FBYztBQUFBLE1BQ3RCLE9BQU87QUFDTCxjQUFNLGNBQWM7QUFBQSxNQUN0QjtBQUFBLElBQ0YsV0FBVyxDQUFDLE1BQU0sVUFBVTtBQUUxQixZQUFNLGdCQUFnQixPQUFPLE1BQU0sZUFBZSxLQUFLLElBQUksR0FBRyxLQUFLLEdBQUc7QUFDdEUsWUFBTSxnQkFBZ0IsT0FBTyxNQUFNLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxHQUFHO0FBQUEsSUFDeEU7QUFHQSxVQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU0sY0FBYyxPQUFPLE1BQU0sY0FBYyxRQUFRLEdBQUc7QUFDbEYsVUFBTSxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLEtBQUssT0FBTyxRQUFRLElBQUksQ0FBQztBQUVuRSxVQUFNLFdBQVcsU0FBUyxjQUFjLFlBQVk7QUFDcEQsVUFBTSxhQUFhLFdBQVcsTUFBTSxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssRUFBRTtBQUVuRSxRQUFJLFlBQVksTUFBTTtBQUNwQixVQUFJLENBQUMsTUFBTSxTQUFTO0FBQ2xCLGNBQU0sVUFBVTtBQUNoQixnQkFBUTtBQUFBLE1BQ1Y7QUFDQSxZQUFNLFNBQVMsS0FBSyxJQUFJLE1BQU0sUUFBUSxTQUFTLFdBQVc7QUFDMUQsWUFBTSxhQUFhO0FBQ25CLFVBQUksTUFBTSxhQUFhLFFBQVEsQ0FBQyxTQUFTLGVBQWU7QUFDdEQsbUJBQVc7QUFBQSxNQUNiO0FBQUEsSUFDRixPQUFPO0FBQ0wsWUFBTSxVQUFVO0FBQUEsSUFDbEI7QUFBQSxFQUNGO0FBRU8sV0FBUyxnQkFDZCxLQUNBLEdBQ0EsR0FDQSxNQUNBLFVBQ0EsVUFDQSxPQUNBLFNBQ007QUFFTixRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFdkIsVUFBTSxRQUFRLElBQUk7QUFDbEIsVUFBTSxRQUFRLElBQUk7QUFDbEIsVUFBTSxPQUFPLE1BQU0sY0FBYztBQUNqQyxVQUFNLE9BQU8sTUFBTSxjQUFjO0FBRWpDLFVBQU0sT0FBTyxLQUFLLE1BQU0sTUFBTSxjQUFjLE9BQU8sTUFBTSxjQUFjLFFBQVEsR0FBRztBQUNsRixVQUFNLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsS0FBSyxPQUFPLFFBQVEsSUFBSSxDQUFDO0FBQ25FLFVBQU0sYUFDSixTQUFTLGNBQWMsTUFBTSxZQUFZLE9BQ3JDLEtBQUssSUFBSSxPQUFPLEVBQUUsSUFBSSxNQUFNLFlBQzVCO0FBR04sUUFBSSxLQUFLO0FBQ1QsUUFBSSxZQUFZO0FBQ2hCLFFBQUksY0FBYztBQUNsQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxVQUFVO0FBQ2QsUUFBSSxRQUFRLE9BQU8sUUFBUSxJQUFJLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDeEQsUUFBSSxLQUFLO0FBQ1QsUUFBSSxPQUFPO0FBR1gsVUFBTSxPQUFRLFNBQVMsY0FBYyxNQUFPLFlBQVksS0FBSztBQUM3RCxRQUFJLFdBQVcsUUFBUSxZQUFZLFFBQVEsZUFBZSxHQUFHO0FBQzNELFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxDQUFDLElBQUksSUFBSTtBQUNoRCxVQUFJLFVBQVUsU0FBUyxRQUFRLE9BQU8sTUFBTSxNQUFNLFFBQVEsT0FBTyxLQUFLLE1BQU0sSUFBSTtBQUFBLElBQ2xGO0FBQ0EsUUFBSSxRQUFRO0FBR1osUUFBSSxZQUFZLE1BQU07QUFDcEIsWUFBTSxZQUFZLFNBQVMsY0FBYyxLQUFLLElBQUksU0FBUyxjQUFjLEtBQUssSUFBSTtBQUNsRixVQUFJLEtBQUs7QUFDVCxlQUFTLElBQUksR0FBRyxJQUFJLFdBQVcsS0FBSztBQUNsQyxjQUFNLFVBQVUsS0FBSyxZQUFZLEtBQUssT0FBTztBQUM3QyxjQUFNLFFBQVEsYUFBYSxPQUFRLFNBQVMsY0FBYyxNQUFPO0FBQ2pFLFlBQUksY0FBYyxzQkFBc0IsTUFBTSxRQUFRLENBQUMsQ0FBQztBQUN4RCxZQUFJLFlBQVksU0FBUyxjQUFjLEtBQUssTUFBTTtBQUNsRCxZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixZQUFJLGlCQUFpQixDQUFDLE9BQU87QUFDN0IsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLE9BQU8sSUFBSSxJQUFJO0FBQzFCLFlBQUksa0JBQWtCLFFBQVEsUUFBUSxLQUFLLFFBQVEsU0FBUyxLQUFLLFFBQVEsSUFBSSxRQUFRLFNBQVMsR0FBRztBQUNqRyxZQUFJLE9BQU87QUFBQSxNQUNiO0FBQ0EsVUFBSSxZQUFZLENBQUMsQ0FBQztBQUNsQixVQUFJLFFBQVE7QUFBQSxJQUNkO0FBR0EsUUFBSSxLQUFLO0FBQ1QsUUFBSSxVQUFVLE1BQU0sSUFBSTtBQUV4QixRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFFN0IsUUFBSSxZQUFZO0FBQ2hCLFFBQUksU0FBUyxHQUFHLEtBQUssSUFBSSxFQUFFO0FBRTNCLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsS0FBSyxLQUFLLElBQUksRUFBRTtBQUU3QixRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLElBQUksS0FBSyxHQUFHLEVBQUU7QUFDM0IsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixRQUFJLFdBQVcsS0FBSyxLQUFLLElBQUksRUFBRTtBQUUvQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxPQUFPO0FBQ1gsUUFBSSxZQUFZO0FBQ2hCLFFBQUksU0FBUyxLQUFLLEtBQUssQ0FBQztBQUN4QixRQUFJLFNBQVMsS0FBSyxJQUFJLENBQUM7QUFFdkIsUUFBSSxDQUFDLE1BQU0sWUFBWSxDQUFDLFNBQVMsZUFBZTtBQUM5QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxTQUFTLHVCQUFrQixHQUFHLEdBQUc7QUFBQSxJQUN2QztBQUNBLFFBQUksUUFBUTtBQUdaLFVBQU0sUUFBUSxJQUFJO0FBQ2xCLFVBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLElBQUk7QUFDbkMsVUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDO0FBRWpELFFBQUksS0FBSztBQUNULFFBQUksVUFBVTtBQUNkLFFBQUksSUFBSSxPQUFPLE9BQU8sUUFBUSxHQUFHLEtBQUssSUFBSSxDQUFDO0FBQzNDLFFBQUksT0FBTyxRQUFRLFFBQVEsR0FBRyxRQUFRLEVBQUU7QUFDeEMsUUFBSSxPQUFPLFFBQVEsUUFBUSxHQUFHLFFBQVEsRUFBRTtBQUN4QyxRQUFJLFVBQVU7QUFDZCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxLQUFLO0FBQ1QsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixRQUFJLE9BQU87QUFHWCxVQUFNLFVBQVUsQ0FBQyxXQUFtQixTQUFpQixVQUFrQjtBQUNyRSxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksT0FBTyxPQUFPLFFBQVEsR0FBRyxLQUFLLEtBQUssWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLFVBQVUsS0FBSyxFQUFFO0FBQzNGLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQUEsSUFDYjtBQUNBLFlBQVEsR0FBRyxNQUFNLFNBQVM7QUFDMUIsWUFBUSxNQUFNLE1BQU0sU0FBUztBQUM3QixZQUFRLE1BQU0sR0FBSyxTQUFTO0FBRzVCLFVBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxNQUFNLFdBQVcsR0FBRyxDQUFDO0FBQzFELFVBQU0sUUFBUSxLQUFLLEtBQUssT0FBTyxLQUFLO0FBQ3BDLFFBQUksY0FBYztBQUNsQixRQUFJLFlBQVk7QUFDaEIsUUFBSSxVQUFVO0FBQ2QsUUFBSSxPQUFPLE9BQU8sS0FBSztBQUN2QixRQUFJLE9BQU8sUUFBUSxLQUFLLElBQUksS0FBSyxLQUFLLFFBQVEsS0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUSxHQUFHO0FBQ3pGLFFBQUksT0FBTztBQUVYLFFBQUksWUFBWTtBQUNoQixRQUFJLFVBQVU7QUFDZCxRQUFJLElBQUksT0FBTyxPQUFPLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN2QyxRQUFJLEtBQUs7QUFHVCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxPQUFPO0FBQ1gsUUFBSSxZQUFZO0FBQ2hCLFVBQU0sVUFBVSxTQUFTLGdCQUFnQixTQUFTLGNBQWMsTUFBTTtBQUN0RSxRQUFJLFNBQVMsR0FBRyxRQUFRLFFBQVEsQ0FBQyxDQUFDLE9BQU8sT0FBTyxRQUFRLEVBQUU7QUFFMUQsUUFBSSxTQUFTLGVBQWU7QUFDMUIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUNYLFVBQUksU0FBUyxXQUFXLFNBQVMsa0JBQWtCLFlBQVksQ0FBQyxJQUFJLE9BQU8sUUFBUSxFQUFFO0FBQUEsSUFDdkY7QUFDQSxRQUFJLFFBQVE7QUFBQSxFQUNkOzs7QUN0UE8sV0FBUyx3QkFBeUM7QUFDdkQsV0FBTztBQUFBLE1BQ0wsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sY0FBYztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsU0FBUyxDQUFDO0FBQUEsTUFDVixnQkFBZ0I7QUFBQSxJQUNsQjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGdCQUFnQixHQUFXLEdBQVc7QUFDN0MsVUFBTSxLQUFLLElBQUk7QUFDZixVQUFNLEtBQUssSUFBSTtBQUNmLFVBQU0sU0FBUyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxDQUFDLElBQUksSUFBSTtBQUNqRCxXQUFPLEVBQUUsSUFBSSxJQUFJLE9BQU87QUFBQSxFQUMxQjtBQUVBLFdBQVMsbUJBQ1AsSUFDQSxJQUNBLEdBQ0EsR0FDQSxPQUNBO0FBQ0EsVUFBTSxFQUFFLElBQUksSUFBSSxPQUFPLElBQUksZ0JBQWdCLEdBQUcsQ0FBQztBQUMvQyxVQUFNLFVBQVUsU0FBUyxPQUFPLE1BQU07QUFDdEMsVUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLFVBQVUsU0FBUyxLQUFLLEdBQUc7QUFDdkQsVUFBTSxLQUFLLEtBQUssVUFBVSxNQUFNLE1BQU0sT0FBTztBQUM3QyxVQUFNLEtBQUssS0FBSyxVQUFVLE1BQU0sTUFBTSxPQUFPO0FBQzdDLFdBQU87QUFBQSxNQUNMLEdBQUcsS0FBSyxLQUFLO0FBQUEsTUFDYixHQUFHLEtBQUssS0FBSztBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLFdBQVMsaUJBQWlCLE9BQXdCLElBQWtCO0FBQ3pFLGFBQVMsSUFBSSxNQUFNLFFBQVEsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2xELFlBQU0sUUFBUSxDQUFDLEVBQUUsT0FBTztBQUN4QixVQUFJLE1BQU0sUUFBUSxDQUFDLEVBQUUsTUFBTSxLQUFLO0FBQzlCLGNBQU0sUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUFBLE1BQzNCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLDRCQUNkLE9BQ0EsR0FDQSxHQUNBLEdBQ0EsR0FDTTtBQUNOLFVBQU0sRUFBRSxJQUFJLElBQUksT0FBTyxJQUFJLGdCQUFnQixHQUFHLENBQUM7QUFDL0MsVUFBTSxPQUFPLEtBQUssTUFBTSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ3RDLFFBQUksT0FBTyxPQUFRO0FBQ25CLFVBQU0sV0FBVztBQUNqQixVQUFNLFlBQVk7QUFDbEIsVUFBTSxhQUFhO0FBQ25CLFVBQU0sYUFBYTtBQUNuQixVQUFNLFdBQVcsTUFBTTtBQUN2QixVQUFNLFdBQVcsTUFBTTtBQUN2QixVQUFNLFdBQVc7QUFDakIsVUFBTSxXQUFXO0FBQ2pCLFVBQU0sZ0JBQWdCO0FBQUEsRUFDeEI7QUFFTyxXQUFTLDRCQUNkLE9BQ0EsR0FDQSxHQUNBLEdBQ0EsR0FDTTtBQUNOLFVBQU0sRUFBRSxJQUFJLElBQUksT0FBTyxJQUFJLGdCQUFnQixHQUFHLENBQUM7QUFDL0MsVUFBTSxXQUFXO0FBQ2pCLFVBQU0sV0FBVztBQUNqQixVQUFNLGdCQUFnQixLQUFLLE1BQU0sSUFBSSxJQUFJLElBQUksRUFBRSxLQUFLO0FBRXBELFFBQUksQ0FBQyxNQUFNLFNBQVU7QUFDckIsVUFBTSxLQUFLLElBQUksTUFBTTtBQUNyQixVQUFNLEtBQUssSUFBSSxNQUFNO0FBQ3JCLFFBQUksS0FBSyxNQUFNLElBQUksRUFBRSxJQUFJLEdBQUc7QUFDMUIsWUFBTSxZQUFZO0FBQUEsSUFDcEI7QUFDQSxVQUFNLFVBQVUsU0FBUyxPQUFPLE1BQU07QUFDdEMsVUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLFVBQVUsU0FBUyxLQUFLLEdBQUc7QUFDdkQsVUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLE1BQU0sV0FBVyxLQUFLLE1BQU0sQ0FBQztBQUNuRSxVQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEdBQUcsTUFBTSxXQUFXLEtBQUssTUFBTSxDQUFDO0FBQUEsRUFDckU7QUFFTyxXQUFTLDBCQUNkLE9BQ0EsR0FDQSxHQUNBLEdBQ0EsR0FDQSxVQUNBLFVBQ0EsYUFDTTtBQUNOLFVBQU0sY0FBYyxNQUFNO0FBQzFCLFVBQU0sUUFBUSxNQUFNO0FBQ3BCLFVBQU0sV0FBVztBQUNqQixRQUFJLENBQUMsZUFBZSxNQUFPO0FBRTNCLFVBQU0sRUFBRSxJQUFJLElBQUksT0FBTyxJQUFJLGdCQUFnQixHQUFHLENBQUM7QUFDL0MsUUFBSSxLQUFLLE1BQU0sSUFBSSxJQUFJLElBQUksRUFBRSxJQUFJLE9BQVE7QUFFekMsZUFBVyxVQUFVLFNBQVMsbUJBQW1CO0FBQy9DLFlBQU0sTUFBTSxtQkFBbUIsT0FBTyxJQUFJLE9BQU8sSUFBSSxHQUFHLEdBQUcsS0FBSztBQUNoRSxZQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksT0FBTyxTQUFTLElBQUksVUFBVSxHQUFHO0FBQzNELFVBQUksS0FBSyxNQUFNLElBQUksSUFBSSxHQUFHLElBQUksSUFBSSxDQUFDLEtBQUssTUFBTTtBQUM1QyxZQUFJLENBQUMsU0FBUyxnQkFBZ0IsU0FBUyxPQUFPLEVBQUUsR0FBRztBQUNqRCxnQkFBTSxRQUFRLEtBQUssRUFBRSxJQUFJLE9BQU8sSUFBSSxJQUFJLE9BQU8sSUFBSSxLQUFLLEVBQUUsQ0FBQztBQUMzRCxnQkFBTSxpQkFBaUIsR0FBRyxPQUFPLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDdEQsc0JBQVksT0FBTyxFQUFFO0FBQUEsUUFDdkIsT0FBTztBQUNMLGdCQUFNLGlCQUFpQixHQUFHLE9BQU8sS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ3hEO0FBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLGlCQUNkLEtBQ0EsR0FDQSxHQUNBLE1BQ0EsVUFDQSxVQUNBLE9BQ0EsU0FDTTtBQUNOLFVBQU0sRUFBRSxJQUFJLElBQUksT0FBTyxJQUFJLGdCQUFnQixHQUFHLENBQUM7QUFHL0MsVUFBTSxTQUFTLElBQUkscUJBQXFCLElBQUksSUFBSSxTQUFTLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSSxJQUFJO0FBQzNGLFdBQU8sYUFBYSxHQUFHLHdCQUF3QjtBQUMvQyxXQUFPLGFBQWEsR0FBRyx3QkFBd0I7QUFDL0MsUUFBSSxZQUFZO0FBQ2hCLFFBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBR3ZCLFFBQUksS0FBSztBQUNULFFBQUksVUFBVTtBQUNkLFFBQUksSUFBSSxJQUFJLElBQUksU0FBUyxJQUFJLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDM0MsVUFBTSxZQUFZLElBQUkscUJBQXFCLEtBQUssUUFBUSxLQUFLLFFBQVEsS0FBSyxRQUFRLEtBQUssTUFBTTtBQUM3RixjQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLGNBQVUsYUFBYSxNQUFNLFNBQVM7QUFDdEMsY0FBVSxhQUFhLE1BQU0sU0FBUztBQUN0QyxjQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLFFBQUksWUFBWTtBQUNoQixRQUFJLEtBQUs7QUFFVCxRQUFJLFVBQVU7QUFDZCxRQUFJLElBQUksSUFBSSxJQUFJLFNBQVMsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzFDLFFBQUksWUFBWTtBQUNoQixRQUFJLEtBQUs7QUFDVCxRQUFJLFFBQVE7QUFHWixRQUFJLEtBQUs7QUFDVCxRQUFJLFVBQVU7QUFDZCxRQUFJLElBQUksSUFBSSxJQUFJLFFBQVEsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN0QyxRQUFJLEtBQUs7QUFFVCxVQUFNLFVBQVUsU0FBUyxPQUFPLE1BQU07QUFDdEMsVUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLFVBQVUsU0FBUyxLQUFLLEdBQUc7QUFDdkQsVUFBTSxLQUFLLEtBQUssVUFBVSxNQUFNLE1BQU0sT0FBTztBQUM3QyxVQUFNLEtBQUssS0FBSyxVQUFVLE1BQU0sTUFBTSxPQUFPO0FBRTdDLFFBQUksV0FBVyxRQUFRLFlBQVksUUFBUSxlQUFlLEdBQUc7QUFDM0QsVUFBSSxLQUFLO0FBQ1QsVUFBSSxDQUFDLE1BQU0sY0FBYztBQUV2QixZQUFJLFNBQVM7QUFBQSxNQUNmLE9BQU87QUFFTCxZQUFJLFNBQVM7QUFBQSxNQUNmO0FBQ0EsVUFBSSxVQUFVLFNBQVMsSUFBSSxJQUFJLFNBQVMsT0FBTztBQUMvQyxVQUFJLFFBQVE7QUFBQSxJQUNkLE9BQU87QUFDTCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEtBQUssUUFBUSxLQUFLLFFBQVEsU0FBUyxHQUFHLFNBQVMsQ0FBQztBQUFBLElBQy9EO0FBR0EsZUFBVyxVQUFVLFNBQVMsbUJBQW1CO0FBQy9DLFlBQU0sS0FBSyxLQUFLLE9BQU8sS0FBSztBQUM1QixZQUFNLEtBQUssS0FBSyxPQUFPLEtBQUs7QUFDNUIsWUFBTSxTQUFTLFNBQVMsZ0JBQWdCLFNBQVMsT0FBTyxFQUFFO0FBQzFELFlBQU0sUUFBUSxNQUFNLE1BQU0sS0FBSyxJQUFJLE9BQU8sTUFBTSxPQUFPLEtBQUssRUFBRTtBQUU5RCxVQUFJLEtBQUs7QUFDVCxVQUFJLFFBQVE7QUFDVixZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2xDLFlBQUksT0FBTztBQUVYLFlBQUksWUFBWTtBQUNoQixZQUFJLE9BQU87QUFDWCxjQUFNLEtBQUssSUFBSSxZQUFZLE9BQU8sS0FBSyxFQUFFO0FBQ3pDLGNBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxTQUFTLElBQUksS0FBSyxJQUFJLEtBQUssU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sQ0FBQyxDQUFDO0FBQ3hGLGNBQU0sS0FBSyxLQUFLO0FBQ2hCLFlBQUksU0FBUyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksRUFBRTtBQUNyQyxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksV0FBVyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksRUFBRTtBQUN2QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLE9BQU8sT0FBTyxLQUFLLEdBQUcsS0FBSyxDQUFDO0FBQUEsTUFDM0MsT0FBTztBQUVMLGNBQU0sSUFBSSxLQUFLLFFBQVE7QUFDdkIsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNqQyxZQUFJLE9BQU87QUFFWCxZQUFJLGNBQWMsdUJBQXVCLE9BQU8sUUFBUSxJQUFJO0FBQzVELFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNqQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksQ0FBQyxDQUFDO0FBRWxCLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNqQyxZQUFJLEtBQUs7QUFDVCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbkMsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUNBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFHQSxlQUFXLE9BQU8sTUFBTSxTQUFTO0FBQy9CLFlBQU0sS0FBSyxLQUFLLElBQUksS0FBSztBQUN6QixZQUFNLEtBQUssS0FBSyxJQUFJLEtBQUs7QUFDekIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxjQUFjLHNCQUFzQixLQUFLLElBQUksR0FBRyxJQUFJLElBQUksTUFBTSxHQUFHLENBQUM7QUFDdEUsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJLE1BQU0sSUFBSSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2pELFVBQUksT0FBTztBQUNYLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFHQSxVQUFNLFVBQVUsSUFBSSxxQkFBcUIsSUFBSSxJQUFJLFNBQVMsTUFBTSxJQUFJLElBQUksTUFBTTtBQUM5RSxZQUFRLGFBQWEsR0FBRyxlQUFlO0FBQ3ZDLFlBQVEsYUFBYSxHQUFHLGtCQUFrQjtBQUMxQyxRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLEtBQUssUUFBUSxLQUFLLFFBQVEsU0FBUyxHQUFHLFNBQVMsQ0FBQztBQUU3RCxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksT0FBTyxLQUFLLFFBQVEsRUFBRTtBQUMxQixRQUFJLE9BQU8sS0FBSyxRQUFRLEVBQUU7QUFDMUIsUUFBSSxPQUFPLElBQUksS0FBSyxNQUFNO0FBQzFCLFFBQUksT0FBTyxJQUFJLEtBQUssTUFBTTtBQUMxQixRQUFJLE9BQU87QUFHWCxRQUFJLE1BQU0saUJBQWlCLENBQUMsTUFBTSxVQUFVO0FBQzFDLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLE1BQU0sVUFBVSxNQUFNLFVBQVUsSUFBSSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzFELFVBQUksT0FBTztBQUFBLElBQ2I7QUFFQSxRQUFJLFFBQVE7QUFHWixRQUFJLEtBQUs7QUFDVCxRQUFJLE9BQU87QUFDWCxVQUFNLFlBQVksTUFBTSxlQUFlLDBCQUEwQjtBQUNqRSxRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLElBQUksSUFBSSxLQUFLLEVBQUU7QUFDNUIsUUFBSSxjQUFjO0FBQ2xCLFFBQUksV0FBVyxJQUFJLElBQUksS0FBSyxFQUFFO0FBQzlCLFFBQUksWUFBWSxNQUFNLGVBQWUsWUFBWTtBQUNqRCxRQUFJLFNBQVMsV0FBVyxJQUFJLEVBQUU7QUFHOUIsVUFBTSxRQUFRLFNBQVMsZ0JBQWdCO0FBQ3ZDLFVBQU0sUUFBUSxTQUFTLGtCQUFrQjtBQUN6QyxVQUFNLFlBQVksZUFBZSxLQUFLLElBQUksS0FBSztBQUMvQyxVQUFNLEtBQUssSUFBSSxZQUFZLFNBQVMsRUFBRSxRQUFRO0FBQzlDLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDcEMsUUFBSSxjQUFjLFNBQVMsUUFBUSxZQUFZO0FBQy9DLFFBQUksV0FBVyxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksRUFBRTtBQUN0QyxRQUFJLFlBQVksU0FBUyxRQUFRLFlBQVk7QUFDN0MsUUFBSSxTQUFTLFdBQVcsSUFBSSxLQUFLLEdBQUcsRUFBRTtBQUd0QyxRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ3BDLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLENBQUM7QUFDbkMsUUFBSSxPQUFPO0FBQ1gsUUFBSSxTQUFTLE1BQU0sT0FBTyxNQUFNLGdCQUFXLGVBQVUsSUFBSSxJQUFJLElBQUksRUFBRTtBQUduRSxRQUFJLE1BQU0sZ0JBQWdCO0FBQ3hCLFVBQUksT0FBTztBQUNYLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUc7QUFDbEMsVUFBSSxPQUFPLE1BQU07QUFDakIsVUFBSSxJQUFJLFlBQVksSUFBSSxFQUFFLFFBQVEsT0FBTyxJQUFJO0FBQzNDLGVBQU8sS0FBSyxTQUFTLE1BQU0sSUFBSSxZQUFZLE9BQU8sUUFBRyxFQUFFLFFBQVEsT0FBTyxJQUFJO0FBQ3hFLGlCQUFPLEtBQUssTUFBTSxHQUFHLEVBQUU7QUFBQSxRQUN6QjtBQUNBLGdCQUFRO0FBQUEsTUFDVjtBQUNBLFlBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLFlBQVksSUFBSSxFQUFFLFFBQVEsRUFBRTtBQUMxRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUMvQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxXQUFXLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUNqQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLE1BQU0sSUFBSSxJQUFJLEVBQUU7QUFBQSxJQUMvQjtBQUNBLFFBQUksUUFBUTtBQUFBLEVBQ2Q7OztBQ2xXTyxXQUFTLHdCQUF3QixhQUFzQixVQUEyQztBQUN2RyxXQUFPO0FBQUEsTUFDTCxXQUFXO0FBQUEsTUFDWCxXQUFXLGNBQWMsSUFBSTtBQUFBLE1BQzdCLGFBQWEsY0FBYyxTQUFTLHFCQUFxQjtBQUFBLE1BQ3pELGFBQWE7QUFBQSxJQUNmO0FBQUEsRUFDRjtBQUVPLFdBQVMsdUJBQXVCLE9BQWdDO0FBQ3JFLFVBQU0sWUFBWTtBQUNsQixVQUFNLFlBQVk7QUFDbEIsVUFBTSxjQUFjO0FBQUEsRUFDdEI7QUFFTyxXQUFTLG1CQUFtQixPQUEwQixJQUFrQjtBQUM3RSxRQUFJLE1BQU0sYUFBYSxNQUFNLFlBQVksR0FBRztBQUMxQyxZQUFNLFlBQVksS0FBSyxJQUFJLEdBQUcsTUFBTSxZQUFZLEtBQUssR0FBRztBQUFBLElBQzFEO0FBQUEsRUFDRjtBQUVPLFdBQVMsbUJBQW1CLFVBQXdCLE9BQXFDO0FBQzlGLFFBQUksQ0FBQyxNQUFPLFFBQU87QUFDbkIsUUFBSSxVQUFVLFNBQVMsbUJBQW9CLFFBQU87QUFDbEQsVUFBTSxNQUFNLGtCQUFrQixLQUFLO0FBQ25DLFFBQUksVUFBVTtBQUNkLGVBQVcsTUFBTSxTQUFTLGVBQWU7QUFDdkMsWUFBTSxRQUFRLElBQUksTUFBTSxLQUFLLENBQUMsTUFBTSxFQUFFLFVBQVUsR0FBRyxLQUFLO0FBQ3hELFlBQU0sS0FBSyxRQUFRLE1BQU0sU0FBUztBQUNsQyxpQkFBVyxLQUFLLElBQUksR0FBRyxTQUFTLEVBQUU7QUFBQSxJQUNwQztBQUNBLFdBQU8sS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLEtBQUssVUFBVSxFQUFFLENBQUMsQ0FBQztBQUFBLEVBQ2pFO0FBRU8sV0FBUyxtQkFDZCxLQUNBLEdBQ0EsR0FDQSxNQUNBLFVBQ0EsVUFDQSxPQUNBLFNBQ007QUFDTixRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFHdkIsVUFBTSxXQUFXLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSTtBQUN0QyxVQUFNLE1BQU07QUFDWixRQUFJLEtBQUs7QUFDVCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsS0FBSyxJQUFJLElBQUksTUFBTSxHQUFHLFFBQVE7QUFDM0MsUUFBSSxXQUFXLEtBQUssSUFBSSxJQUFJLE1BQU0sR0FBRyxRQUFRO0FBRTdDLFVBQU0sUUFBUSxNQUFNO0FBQ3BCLFVBQU0sUUFBUSxLQUFLLFdBQVc7QUFDOUIsUUFBSSxXQUFXLFFBQVEsWUFBWSxRQUFRLGVBQWUsR0FBRztBQUMzRCxZQUFNLElBQUksS0FBSyxJQUFJLElBQUksV0FBVyxFQUFFO0FBQ3BDLFVBQUksVUFBVSxTQUFTLFFBQVEsSUFBSSxLQUFLLFFBQVEsSUFBSSxLQUFLLEdBQUcsQ0FBQztBQUFBLElBQy9EO0FBR0EsUUFBSSxNQUFNLGFBQWEsTUFBTSxZQUFZLE1BQU07QUFDN0MsWUFBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksT0FBTyxFQUFFO0FBQzVDLFVBQUksY0FBYyxzQkFBc0IsS0FBSztBQUM3QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLE1BQU0sSUFBSSxFQUFFO0FBQ3ZCLFVBQUksT0FBTyxPQUFPLEtBQUs7QUFDdkIsVUFBSSxPQUFPO0FBRVgsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxPQUFPLE9BQU8sSUFBSSxPQUFPLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDL0MsVUFBSSxLQUFLO0FBQUEsSUFDWDtBQUdBLFFBQUksWUFBWTtBQUNoQixRQUFJLE9BQU87QUFDWCxRQUFJLFlBQVksTUFBTSxZQUFZLFlBQVk7QUFDOUMsVUFBTSxhQUFhLENBQUMsTUFBTSxZQUN0QixvRUFDQSxNQUFNLFlBQVksT0FDbEIsaUVBQ0EsU0FBUyxtQkFDVCxvQkFBb0Isa0JBQWtCLFNBQVMsa0JBQWtCLEVBQUUsTUFBTSxZQUFZLENBQUMsS0FDdEY7QUFDSixRQUFJLFNBQVMsWUFBWSxNQUFNLEtBQUssS0FBSyxXQUFXLElBQUk7QUFFeEQsUUFBSSxNQUFNLGFBQWE7QUFDckIsWUFBTSxPQUFPLG1CQUFtQixVQUFVLE1BQU0sV0FBVztBQUMzRCxVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVksUUFBUSxLQUFLLFlBQVk7QUFDekMsVUFBSTtBQUFBLFFBQ0YsWUFBWSxrQkFBa0IsTUFBTSxXQUFXLEVBQUUsV0FBVyxZQUFZLENBQUMsMkJBQTJCLElBQUk7QUFBQSxRQUN4RyxNQUFNO0FBQUEsUUFDTixLQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUFBLElBQ0YsV0FBVyxNQUFNLGFBQWE7QUFDNUIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxNQUFNLGFBQWEsTUFBTSxLQUFLLEtBQUssV0FBVyxJQUFJO0FBQUEsSUFDakU7QUFDQSxRQUFJLFFBQVE7QUFHWixVQUFNLFNBQVM7QUFDZixVQUFNLFNBQVMsS0FBSztBQUNwQixVQUFNLFNBQVMsSUFBSSxNQUFNO0FBQ3pCLFVBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLFNBQVMsRUFBRTtBQUU1QyxRQUFJLEtBQUs7QUFDVCxRQUFJLFlBQVk7QUFDaEIsUUFBSSxjQUFjO0FBQ2xCLFFBQUksWUFBWTtBQUNoQixRQUFJLFNBQVMsUUFBUSxRQUFRLFFBQVEsTUFBTTtBQUMzQyxRQUFJLFdBQVcsUUFBUSxRQUFRLFFBQVEsTUFBTTtBQUc3QyxRQUFJLGNBQWM7QUFDbEIsUUFBSSxZQUFZO0FBQ2hCLGFBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQzNCLFlBQU0sS0FBSyxVQUFVLFNBQVMsT0FBTyxJQUFJO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxRQUFRLEVBQUU7QUFDckIsVUFBSSxPQUFPLFNBQVMsUUFBUSxFQUFFO0FBQzlCLFVBQUksT0FBTztBQUFBLElBQ2I7QUFFQSxVQUFNLFlBQVksU0FBUyxTQUFTO0FBQ3BDLFVBQU0sVUFBVSxTQUFTO0FBR3pCLFFBQUksTUFBTSxXQUFXO0FBQ25CLFlBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxNQUFNLFlBQVksSUFBSTtBQUMvQyxpQkFBVyxRQUFRLFNBQVMsZUFBZTtBQUN6QyxjQUFNLEtBQUssU0FBUyxLQUFLLEtBQUssS0FBSyxTQUFTO0FBQzVDLGNBQU0sS0FBSyxLQUFLLFNBQVMsVUFBVTtBQUNuQyxjQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksU0FBUyxLQUFLLENBQUM7QUFFdEQsY0FBTSxPQUFPLElBQUkscUJBQXFCLElBQUksWUFBWSxJQUFJLElBQUksU0FBUztBQUN2RSxhQUFLLGFBQWEsR0FBRyxLQUFLLEtBQUs7QUFDL0IsYUFBSyxhQUFhLEdBQUcsdUJBQXVCO0FBQzVDLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsS0FBSyxPQUFPLEtBQUssWUFBWSxJQUFJLE1BQU0sRUFBRTtBQUV0RCxZQUFJLGNBQWMsS0FBSztBQUN2QixZQUFJLFlBQVk7QUFDaEIsWUFBSSxXQUFXLEtBQUssT0FBTyxLQUFLLFlBQVksSUFBSSxNQUFNLEVBQUU7QUFHeEQsWUFBSSxZQUFZO0FBQ2hCLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsS0FBSyxPQUFPLElBQUksWUFBWSxFQUFFO0FBQUEsTUFDN0M7QUFBQSxJQUNGLE9BQU87QUFDTCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyw4QkFBOEIsU0FBUyxTQUFTLEtBQUssU0FBUyxTQUFTLEdBQUc7QUFBQSxJQUN6RjtBQUdBLFFBQUksTUFBTSxhQUFhLE1BQU0sYUFBYTtBQUN4QyxZQUFNLE1BQU0sa0JBQWtCLE1BQU0sV0FBVztBQUMvQyxZQUFNLFVBQVUsTUFBTSxnQkFBZ0IsU0FBUztBQUMvQyxVQUFJLGNBQWMsVUFBVSxZQUFZO0FBQ3hDLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixpQkFBVyxNQUFNLElBQUksT0FBTztBQUMxQixjQUFNLEtBQUssU0FBUyxLQUFLLEdBQUcsS0FBSyxTQUFTO0FBQzFDLGNBQU0sS0FBSyxZQUFZLEdBQUcsU0FBUztBQUNuQyxjQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksU0FBUyxJQUFJLENBQUM7QUFDdEQsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLEtBQUssT0FBTyxFQUFFO0FBQ3pCLFlBQUksT0FBTyxLQUFLLE9BQU8sRUFBRTtBQUN6QixZQUFJLE9BQU87QUFHWCxZQUFJLFlBQVksQ0FBQyxDQUFDO0FBQ2xCLFlBQUksWUFBWSxVQUFVLFlBQVk7QUFDdEMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDakMsWUFBSSxLQUFLO0FBQ1QsWUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFBQSxNQUN4QjtBQUNBLFVBQUksWUFBWSxDQUFDLENBQUM7QUFBQSxJQUNwQjtBQUVBLFFBQUksUUFBUTtBQUFBLEVBQ2Q7OztBQ25KQSxNQUFNLFdBQVc7QUFFakIsV0FBUyxzQkFBd0M7QUFDL0MsV0FBTztBQUFBLE1BQ0wsaUJBQWlCLENBQUM7QUFBQSxNQUNsQixnQkFBZ0I7QUFBQSxNQUNoQixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixrQkFBa0I7QUFBQSxNQUNsQixZQUFZO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLG9CQUErQjtBQUN0QyxVQUFNLFdBQTZDLENBQUM7QUFDcEQsZUFBVyxLQUFLLFdBQVc7QUFDekIsZUFBUyxFQUFFLEVBQUUsSUFBSSxvQkFBb0I7QUFBQSxJQUN2QztBQUNBLFdBQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxNQUNmLGtCQUFrQixVQUFVLENBQUMsRUFBRTtBQUFBLE1BQy9CLGNBQWM7QUFBQSxNQUNkLGNBQWMsQ0FBQztBQUFBLE1BQ2Y7QUFBQSxNQUNBLE9BQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsWUFBWSxLQUF5QjtBQUM1QyxVQUFNLE9BQU8sa0JBQWtCO0FBQy9CLFFBQUksQ0FBQyxPQUFPLE9BQU8sUUFBUSxTQUFVLFFBQU87QUFDNUMsVUFBTSxJQUFJO0FBQ1YsVUFBTSxZQUFZLFVBQVUsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsZ0JBQWdCLElBQzlELEVBQUUsbUJBQ0gsS0FBSztBQUNULFVBQU0saUJBQW1ELENBQUM7QUFDMUQsZUFBVyxLQUFLLFdBQVc7QUFDekIsWUFBTSxJQUFJLEVBQUUsV0FBVyxFQUFFLEVBQUU7QUFDM0IscUJBQWUsRUFBRSxFQUFFLElBQUk7QUFBQSxRQUNyQixpQkFBaUIsTUFBTSxRQUFRLEdBQUcsZUFBZSxJQUFJLEVBQUUsa0JBQWtCLENBQUM7QUFBQSxRQUMxRSxnQkFBZ0IsUUFBUSxHQUFHLGNBQWM7QUFBQSxRQUN6QyxlQUFlLFFBQVEsR0FBRyxhQUFhO0FBQUEsUUFDdkMsYUFBYSxRQUFRLEdBQUcsV0FBVztBQUFBLFFBQ25DLGtCQUFrQixRQUFRLEdBQUcsZ0JBQWdCO0FBQUEsUUFDN0MsWUFBWSxRQUFRLEdBQUcsVUFBVTtBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUNBLFdBQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxNQUNmLGtCQUFrQjtBQUFBLE1BQ2xCLGNBQWMsUUFBUSxFQUFFLFlBQVk7QUFBQSxNQUNwQyxjQUFjLE1BQU0sUUFBUSxFQUFFLFlBQVksSUFBSSxFQUFFLGVBQWUsQ0FBQztBQUFBLE1BQ2hFLFVBQVU7QUFBQSxNQUNWLE9BQU8sT0FBTyxTQUFTLEVBQUUsS0FBSyxJQUFLLEVBQUUsUUFBbUI7QUFBQSxJQUMxRDtBQUFBLEVBQ0Y7QUFHQSxNQUFNLFNBQTJDLENBQUM7QUFDbEQsV0FBUyxVQUFVLEtBQWEsS0FBbUI7QUFDakQsVUFBTSxNQUFNLElBQUksTUFBTTtBQUN0QixRQUFJLE1BQU07QUFDVixXQUFPLEdBQUcsSUFBSTtBQUFBLEVBQ2hCO0FBR0EsTUFBSSxPQUFrQixrQkFBa0I7QUFDeEMsTUFBSSxTQUEyQztBQUMvQyxNQUFJLGFBQXFCO0FBQ3pCLE1BQUksU0FBUztBQUNiLE1BQUksVUFBVTtBQUNkLE1BQUksY0FBYztBQUVsQixNQUFJLGFBQThCLHNCQUFzQjtBQUN4RCxNQUFJLFdBQTJCLHFCQUFxQjtBQUNwRCxNQUFJLFlBQTBCLG1CQUFtQixPQUFPLFVBQVUsQ0FBQyxDQUFDO0FBQ3BFLE1BQUksWUFBK0Isd0JBQXdCLE9BQU8sVUFBVSxDQUFDLENBQUM7QUFFOUUsTUFBSSxxQkFBNkM7QUFDakQsTUFBSSxzQkFBNEM7QUFHaEQsTUFBTSxZQUFZLE1BQU0sS0FBSyxFQUFFLFFBQVEsR0FBRyxHQUFHLENBQUMsR0FBRyxPQUFPO0FBQUEsSUFDdEQsR0FBSSxJQUFJLFFBQVM7QUFBQSxJQUNqQixHQUFJLElBQUksUUFBUztBQUFBLElBQ2pCLEdBQUcsTUFBTyxJQUFJLElBQUs7QUFBQSxJQUNuQixLQUFLLElBQUksTUFBTSxJQUFJLElBQUksT0FBTyxPQUFTLElBQUksSUFBSztBQUFBLElBQ2hELElBQUksUUFBVSxJQUFJLElBQUs7QUFBQSxJQUN2QixPQUFPLElBQUk7QUFBQSxFQUNiLEVBQUU7QUFHRixNQUFNLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDcEQsTUFBTSxRQUFRLFNBQVMsV0FBVyxJQUFJO0FBQ3RDLE1BQU0sY0FBYyxTQUFTLGVBQWUsY0FBYztBQUMxRCxNQUFNLFdBQVcsWUFBWSxXQUFXLElBQUk7QUFFNUMsTUFBTSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzVELE1BQU0sV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNwRCxNQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDbEQsTUFBTSxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ3BELE1BQU0sa0JBQWtCLFNBQVMsZUFBZSxnQkFBZ0I7QUFDaEUsTUFBTSxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQ3hELE1BQU0sY0FBYyxTQUFTLGVBQWUsY0FBYztBQUMxRCxNQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDbEQsTUFBTSxpQkFBaUIsU0FBUyxlQUFlLGlCQUFpQjtBQUNoRSxNQUFNLGlCQUFpQixTQUFTLGVBQWUsaUJBQWlCO0FBQ2hFLE1BQU0sYUFBYSxTQUFTLGVBQWUsY0FBYztBQUN6RCxNQUFNLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFDaEQsTUFBTSxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQ3pELE1BQU0sZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUM1RCxNQUFNLGtCQUFrQixTQUFTLGVBQWUsbUJBQW1CO0FBQ25FLE1BQU0sa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFDbkUsTUFBTSxpQkFBaUIsU0FBUyxlQUFlLGtCQUFrQjtBQUNqRSxNQUFNLGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQzlELE1BQU0sY0FBYyxTQUFTLGVBQWUsY0FBYztBQUMxRCxNQUFNLG9CQUFvQixTQUFTLGVBQWUscUJBQXFCO0FBQ3ZFLE1BQU0sZ0JBQWdCLFNBQVMsZUFBZSxpQkFBaUI7QUFHL0QsTUFBTSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzVELE1BQU0saUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFDaEUsTUFBTSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzVELE1BQU0sY0FBYyxTQUFTLGVBQWUsY0FBYztBQUMxRCxNQUFNLG1CQUFtQixTQUFTLGVBQWUsbUJBQW1CO0FBQ3BFLE1BQU0sZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBRTdELE1BQU0sZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFDOUQsTUFBTSxrQkFBa0IsU0FBUyxlQUFlLGtCQUFrQjtBQUNsRSxNQUFNLGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUM1RCxNQUFNLGlCQUFpQixTQUFTLGVBQWUsZUFBZTtBQUM5RCxNQUFNLG1CQUFtQixTQUFTLGVBQWUsbUJBQW1CO0FBQ3BFLE1BQU0sb0JBQW9CLFNBQVMsZUFBZSxxQkFBcUI7QUFDdkUsTUFBTSxvQkFBb0IsU0FBUyxlQUFlLHFCQUFxQjtBQUV2RSxNQUFNLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFDMUQsTUFBTSxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQzFELE1BQU0sWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUN0RCxNQUFNLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFDMUQsTUFBTSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzVELE1BQU0sWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUN0RCxNQUFNLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFDMUQsTUFBTSxpQkFBaUIsU0FBUyxlQUFlLGlCQUFpQjtBQUNoRSxNQUFNLGlCQUFpQixTQUFTLGVBQWUsa0JBQWtCO0FBQ2pFLE1BQU0sZ0JBQWdCLFNBQVMsZUFBZSxpQkFBaUI7QUFFL0QsTUFBTSxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUM5RCxNQUFNLGlCQUFpQixTQUFTLGVBQWUsZUFBZTtBQUM5RCxNQUFNLG1CQUFtQixTQUFTLGVBQWUsb0JBQW9CO0FBRXJFLFdBQVMsb0JBQWtDO0FBQ3pDLFdBQU8sZ0JBQWdCLEtBQUssZ0JBQWdCO0FBQUEsRUFDOUM7QUFFQSxXQUFTLG9CQUFzQztBQUM3QyxVQUFNLEtBQUssS0FBSztBQUNoQixRQUFJLENBQUMsS0FBSyxTQUFTLEVBQUUsR0FBRztBQUN0QixXQUFLLFNBQVMsRUFBRSxJQUFJLG9CQUFvQjtBQUFBLElBQzFDO0FBQ0EsV0FBTyxLQUFLLFNBQVMsRUFBRTtBQUFBLEVBQ3pCO0FBRUEsV0FBUyxjQUFjLEdBQTZCO0FBQ2xELFlBQ0csRUFBRSxpQkFBaUIsSUFBSSxNQUN2QixFQUFFLGdCQUFnQixJQUFJLE1BQ3RCLEVBQUUsY0FBYyxJQUFJLE1BQ3BCLEVBQUUsbUJBQW1CLElBQUk7QUFBQSxFQUU5QjtBQUVBLFdBQVMsMEJBQWtDO0FBQ3pDLFdBQU8sVUFBVSxPQUFPLENBQUMsTUFBTSxLQUFLLFNBQVMsRUFBRSxFQUFFLEdBQUcsVUFBVSxFQUFFO0FBQUEsRUFDbEU7QUFFQSxXQUFTLGtCQUF3QjtBQUMvQixTQUFLLFVBQVUsVUFBVSxJQUFJO0FBQUEsRUFDL0I7QUFFQSxXQUFTLGlCQUFpQixZQUFvQixRQUFRLE9BQWE7QUFDakUsVUFBTSxRQUFRLFNBQVMsVUFBVTtBQUNqQyxRQUFJLENBQUMsTUFBTztBQUNaLFFBQUksQ0FBQyxTQUFTLEtBQUssYUFBYSxTQUFTLFVBQVUsRUFBRztBQUN0RCxRQUFJLENBQUMsS0FBSyxhQUFhLFNBQVMsVUFBVSxHQUFHO0FBQzNDLFdBQUssYUFBYSxLQUFLLFVBQVU7QUFDakMsc0JBQWdCO0FBQUEsSUFDbEI7QUFDQSxtQkFBZSxjQUFjLFFBQVEsc0JBQXNCO0FBQzNELGlCQUFhLGNBQWMsTUFBTTtBQUNqQyxnQkFBWSxjQUFjLE1BQU07QUFDaEMscUJBQWlCLFlBQVksK0NBQStDLE1BQU0sU0FBUztBQUMzRixpQkFBYSxVQUFVLE9BQU8sUUFBUTtBQUFBLEVBQ3hDO0FBRUEsV0FBUyxvQ0FBMEM7QUFDakQsVUFBTSxPQUFPLGtCQUFrQjtBQUMvQixVQUFNLE9BQU8sa0JBQWtCO0FBQy9CLGlCQUFhLHNCQUFzQjtBQUNuQyxlQUFXLHFCQUFxQjtBQUNoQyxnQkFBWSxtQkFBbUIsS0FBSyxhQUFhLElBQUk7QUFDckQsZ0JBQVksd0JBQXdCLEtBQUssa0JBQWtCLElBQUk7QUFBQSxFQUNqRTtBQUVBLFdBQVMsZUFBZSxJQUFrQjtBQUN4QyxRQUFJLENBQUMsVUFBVSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRSxFQUFHO0FBQ3pDLFNBQUssbUJBQW1CO0FBQ3hCLGlCQUFhO0FBQ2Isc0NBQWtDO0FBQ2xDLGdCQUFZO0FBQ1osb0JBQWdCO0FBQUEsRUFDbEI7QUFFQSxXQUFTLFFBQVEsTUFBb0I7QUFDbkMsaUJBQWE7QUFDYixZQUFRLE9BQU87QUFDZixRQUFJLFNBQVMsWUFBYSxrQkFBaUIsV0FBVztBQUN0RCxRQUFJLFNBQVMsVUFBVyxrQkFBaUIsU0FBUztBQUNsRCxRQUFJLFNBQVMsZUFBZ0Isa0JBQWlCLFdBQVc7QUFDekQsZ0JBQVk7QUFBQSxFQUNkO0FBRUEsV0FBUyxzQkFBNEI7QUFDbkMsb0JBQWdCLFlBQVk7QUFDNUIsZUFBVyxLQUFLLFdBQVc7QUFDekIsWUFBTSxPQUFPLEtBQUssU0FBUyxFQUFFLEVBQUUsR0FBRztBQUNsQyxZQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsVUFBSSxZQUFZLFlBQVksRUFBRSxPQUFPLEtBQUssbUJBQW1CLFlBQVksRUFBRSxHQUFHLE9BQU8sVUFBVSxFQUFFO0FBQ2pHLFVBQUksY0FBYyxPQUFPLFVBQUssRUFBRSxJQUFJLEtBQUssRUFBRTtBQUMzQyxVQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZ0JBQVEsT0FBTztBQUNmLHVCQUFlLEVBQUUsRUFBRTtBQUFBLE1BQ3JCLENBQUM7QUFDRCxzQkFBZ0IsWUFBWSxHQUFHO0FBQUEsSUFDakM7QUFDQSxVQUFNLFlBQVksd0JBQXdCO0FBQzFDLGdCQUFZLGNBQWMsR0FBRyxTQUFTLElBQUksVUFBVSxNQUFNO0FBQUEsRUFDNUQ7QUFFQSxXQUFTLHVCQUE2QjtBQUNwQyxVQUFNLE9BQU8sa0JBQWtCO0FBQy9CLFVBQU0sTUFBTSxnQkFBZ0IsS0FBSyxrQkFBa0IsWUFBWSxNQUFNLEtBQUssWUFBWTtBQUN0RixVQUFNLFVBQVUsZUFBZSxpQkFBb0MsV0FBVztBQUM5RSxZQUFRLFFBQVEsQ0FBQyxRQUFRO0FBQ3ZCLFlBQU0sT0FBTyxJQUFJLFFBQVE7QUFDekIsVUFBSSxVQUFVLE9BQU8sVUFBVSxTQUFTLFVBQVU7QUFDbEQsWUFBTSxTQUNILFNBQVMsZ0JBQWdCLEtBQUssa0JBQzlCLFNBQVMsZUFBZSxLQUFLLGlCQUM3QixTQUFTLGFBQWEsS0FBSyxlQUMzQixTQUFTLGtCQUFrQixLQUFLO0FBQ25DLFVBQUksVUFBVSxPQUFPLFVBQVUsTUFBTTtBQUNyQyxVQUFJLFVBQVUsT0FBTyxlQUFlLFFBQVEsT0FBTyxJQUFJLGtCQUFrQixRQUFRLFNBQVMsVUFBVSxDQUFDO0FBQUEsSUFDdkcsQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLHVCQUE2QjtBQUNwQyxVQUFNLE9BQU8sa0JBQWtCO0FBQy9CLFVBQU0sTUFBTSxnQkFBZ0IsS0FBSyxrQkFBa0IsWUFBWSxNQUFNLEtBQUssWUFBWTtBQUN0RixRQUFJLENBQUMsS0FBSztBQUNSLHFCQUFlLFVBQVUsSUFBSSxRQUFRO0FBQ3JDLGtCQUFZLFVBQVUsT0FBTyxhQUFhO0FBQzFDO0FBQUEsSUFDRjtBQUNBLG1CQUFlLFVBQVUsT0FBTyxRQUFRO0FBQ3hDLGVBQVcsY0FBYyxRQUFRLElBQUksU0FBUyxJQUFJLElBQUksVUFBVTtBQUNoRSxXQUFPLGNBQWMsSUFBSTtBQUN6QixnQkFBWSxVQUFVLE9BQU8sZUFBZSxRQUFRLElBQUksaUJBQWlCLENBQUM7QUFBQSxFQUM1RTtBQUVBLFdBQVMscUJBQTJCO0FBQ2xDLFVBQU0sT0FBTyxrQkFBa0I7QUFDL0IsVUFBTSxPQUFPLGtCQUFrQjtBQUMvQixpQkFBYSxZQUFZO0FBRXpCLFVBQU0sWUFBWSxTQUFTLGNBQWMsS0FBSztBQUM5QyxjQUFVLFlBQVk7QUFDdEIsVUFBTSxhQUFhLFNBQVMsY0FBYyxLQUFLO0FBQy9DLGVBQVcsWUFBWTtBQUV2QixRQUFJLGVBQWUsY0FBYztBQUMvQixZQUFNLFNBQVMsU0FBUyxjQUFjLFFBQVE7QUFDOUMsYUFBTyxZQUFZLGdCQUFnQixXQUFXLGVBQWUsWUFBWSxFQUFFO0FBQzNFLGFBQU8sY0FBYyxXQUFXLGVBQWUsMkJBQTJCO0FBQzFFLGFBQU8saUJBQWlCLFNBQVMsTUFBTTtBQUNyQyxtQkFBVyxlQUFlLENBQUMsV0FBVztBQUN0QyxnQkFBUSxPQUFPO0FBQ2YseUJBQWlCLGlCQUFpQjtBQUNsQywyQkFBbUI7QUFBQSxNQUNyQixDQUFDO0FBRUQsWUFBTSxVQUFVLFNBQVMsY0FBYyxRQUFRO0FBQy9DLGNBQVEsWUFBWSxnQkFBZ0IsV0FBVyxPQUFPLE1BQU0sWUFBWSxFQUFFO0FBQzFFLGNBQVEsY0FBYyxXQUFXLE9BQU8sTUFBTSxpQkFBYztBQUM1RCxjQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDdEMsbUJBQVcsT0FBTyxXQUFXLE9BQU8sTUFBTSxJQUFNO0FBQ2hELGdCQUFRLFNBQVMsR0FBRztBQUNwQiwyQkFBbUI7QUFBQSxNQUNyQixDQUFDO0FBRUQsWUFBTSxZQUFZLFNBQVMsY0FBYyxRQUFRO0FBQ2pELGdCQUFVLFlBQVk7QUFDdEIsZ0JBQVUsY0FBYztBQUN4QixnQkFBVSxpQkFBaUIsU0FBUyxNQUFNO0FBQ3hDLG1CQUFXLE9BQU87QUFDbEIsbUJBQVcsT0FBTztBQUNsQixnQkFBUSxPQUFPO0FBQUEsTUFDakIsQ0FBQztBQUVELGdCQUFVLE9BQU8sUUFBUSxTQUFTLFNBQVM7QUFFM0MsWUFBTSxRQUFRLFNBQVMsY0FBYyxNQUFNO0FBQzNDLFlBQU0sWUFBWTtBQUNsQixZQUFNLGNBQWMsS0FBSyxpQkFDckIsK0JBQ0EseUNBQW9DLEtBQUssZ0JBQWdCLE1BQU0sSUFBSSxLQUFLLGtCQUFrQixNQUFNO0FBQ3BHLGlCQUFXLE9BQU8sS0FBSztBQUFBLElBQ3pCLFdBQVcsZUFBZSxhQUFhO0FBQ3JDLFlBQU0sVUFBVSxTQUFTLGNBQWMsUUFBUTtBQUMvQyxjQUFRLFlBQVk7QUFDcEIsY0FBUSxNQUFNLFlBQVk7QUFDMUIsY0FBUSxNQUFNLFVBQVU7QUFDeEIsY0FBUSxNQUFNLFdBQVc7QUFDekIsY0FBUSxjQUFjLEtBQUssZ0JBQWdCLHVCQUF1QjtBQUNsRSxjQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDdEMsZ0JBQVEsT0FBTztBQUNmLDhCQUFzQixRQUFRO0FBQUEsTUFDaEMsQ0FBQztBQUNELGdCQUFVLE9BQU8sT0FBTztBQUV4QixZQUFNLFFBQVEsU0FBUyxjQUFjLE1BQU07QUFDM0MsWUFBTSxZQUFZO0FBQ2xCLFlBQU0sY0FBYyxLQUFLLGdCQUNyQixHQUFHLEtBQUssV0FBVyxRQUFRLEtBQUssaUJBQWlCLGFBQ2pEO0FBQ0osaUJBQVcsT0FBTyxLQUFLO0FBQUEsSUFDekIsV0FBVyxlQUFlLFdBQVc7QUFDbkMsWUFBTSxXQUFXLFNBQVMsY0FBYyxRQUFRO0FBQ2hELGVBQVMsWUFBWSxnQkFBZ0IsVUFBVSxVQUFVLFNBQVMsWUFBWSxFQUFFO0FBQ2hGLGVBQVMsY0FBYztBQUN2QixlQUFTLFdBQVcsVUFBVSxVQUFVO0FBQ3hDLGVBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUN2QyxZQUFJLGFBQWEsU0FBUyxHQUFHO0FBQzNCLGtCQUFRLE9BQU87QUFDZiw2QkFBbUI7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsQ0FBQztBQUVELFlBQU0sU0FBUyxTQUFTLGNBQWMsUUFBUTtBQUM5QyxhQUFPLFlBQVk7QUFDbkIsYUFBTyxNQUFNLFlBQVk7QUFDekIsYUFBTyxNQUFNLFVBQVU7QUFDdkIsYUFBTyxNQUFNLFdBQVc7QUFDeEIsYUFBTyxjQUFjO0FBQ3JCLGFBQU8sV0FBVyxVQUFVLFVBQVU7QUFDdEMsYUFBTyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3JDLFlBQUksZ0JBQWdCLFNBQVMsR0FBRztBQUM5QixrQkFBUSxRQUFRO0FBQ2hCLDZCQUFtQjtBQUFBLFFBQ3JCO0FBQUEsTUFDRixDQUFDO0FBRUQsZ0JBQVUsT0FBTyxVQUFVLE1BQU07QUFFakMsWUFBTSxRQUFRLFNBQVMsY0FBYyxNQUFNO0FBQzNDLFlBQU0sWUFBWTtBQUNsQixZQUFNLGNBQWMsS0FBSyxjQUNyQixHQUFHLEtBQUssWUFBWSxRQUFRLENBQUMsQ0FBQyxxQkFDOUIsVUFBVSxVQUFVLFlBQ3BCLFNBQVMsS0FBSyxTQUFTLGdDQUN2QjtBQUNKLGlCQUFXLE9BQU8sS0FBSztBQUFBLElBQ3pCLFdBQVcsZUFBZSxnQkFBZ0I7QUFDeEMsVUFBSSxDQUFDLFVBQVUsV0FBVztBQUN4QixjQUFNLFdBQVcsU0FBUyxjQUFjLFFBQVE7QUFDaEQsaUJBQVMsWUFBWTtBQUNyQixpQkFBUyxNQUFNLFlBQVk7QUFDM0IsaUJBQVMsTUFBTSxVQUFVO0FBQ3pCLGlCQUFTLE1BQU0sV0FBVztBQUMxQixpQkFBUyxjQUFjO0FBQ3ZCLGlCQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDdkMsaUNBQXVCLFNBQVM7QUFDaEMsa0JBQVEsTUFBTTtBQUNkLDZCQUFtQjtBQUFBLFFBQ3JCLENBQUM7QUFDRCxrQkFBVSxPQUFPLFFBQVE7QUFBQSxNQUMzQixPQUFPO0FBQ0wsY0FBTSxPQUF3QixDQUFDLGdCQUFnQixlQUFlLG1CQUFtQixnQkFBZ0I7QUFDakcsbUJBQVcsU0FBUyxNQUFNO0FBQ3hCLGdCQUFNLE1BQU0sa0JBQWtCLEtBQUs7QUFDbkMsZ0JBQU0sU0FBUyxTQUFTLGNBQWMsUUFBUTtBQUM5QyxpQkFBTyxZQUFZLGdCQUFnQixVQUFVLGdCQUFnQixRQUFRLFlBQVksRUFBRTtBQUNuRixpQkFBTyxjQUFjLElBQUk7QUFDekIsaUJBQU8saUJBQWlCLFNBQVMsTUFBTTtBQUNyQyxzQkFBVSxjQUFjO0FBQ3hCLHNCQUFVLGNBQWM7QUFDeEIsb0JBQVEsT0FBTztBQUNmLCtCQUFtQjtBQUFBLFVBQ3JCLENBQUM7QUFDRCxvQkFBVSxPQUFPLE1BQU07QUFBQSxRQUN6QjtBQUVBLFlBQUksQ0FBQyxLQUFLLGtCQUFrQjtBQUMxQixnQkFBTSxhQUFhLFNBQVMsY0FBYyxRQUFRO0FBQ2xELHFCQUFXLFlBQVk7QUFDdkIscUJBQVcsTUFBTSxZQUFZO0FBQzdCLHFCQUFXLE1BQU0sVUFBVTtBQUMzQixxQkFBVyxNQUFNLFdBQVc7QUFDNUIscUJBQVcsY0FBYztBQUN6QixxQkFBVyxXQUFXLENBQUMsVUFBVTtBQUNqQyxxQkFBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3pDLGdCQUFJLFVBQVUsZ0JBQWdCLEtBQUssb0JBQW9CO0FBQ3JELG1CQUFLLG1CQUFtQjtBQUN4QixtQkFBSyxTQUFTO0FBQ2Qsc0JBQVEsT0FBTyxHQUFHO0FBQ2xCLDhCQUFnQjtBQUNoQiwwQkFBWTtBQUFBLFlBQ2QsT0FBTztBQUNMLHdCQUFVLGNBQWM7QUFDeEIsc0JBQVEsT0FBTztBQUFBLFlBQ2pCO0FBQUEsVUFDRixDQUFDO0FBQ0QscUJBQVcsT0FBTyxVQUFVO0FBQUEsUUFDOUIsT0FBTztBQUNMLGdCQUFNLFFBQVEsU0FBUyxjQUFjLE1BQU07QUFDM0MsZ0JBQU0sWUFBWTtBQUNsQixnQkFBTSxjQUFjLFlBQVksa0JBQWtCLEtBQUssa0JBQWtCLEVBQUUsVUFBVTtBQUNyRixxQkFBVyxPQUFPLEtBQUs7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsaUJBQWEsT0FBTyxXQUFXLFVBQVU7QUFBQSxFQUMzQztBQUVBLFdBQVMsZ0JBQXNCO0FBQzdCLFVBQU0sT0FBTyxrQkFBa0I7QUFDL0IsVUFBTSxPQUFPLGtCQUFrQjtBQUMvQixVQUFNLFVBQVUsY0FBYyxJQUFJO0FBRWxDLG9CQUFnQixNQUFNLEtBQUs7QUFDM0Isb0JBQWdCLGNBQWMsS0FBSyxhQUFhLEtBQUssY0FBYyxnQkFBZ0IsS0FBSyxJQUFJO0FBQzVGLG1CQUFlLGNBQWMsS0FBSztBQUNsQyxrQkFBYyxjQUFjLFlBQVksT0FBTztBQUUvQyxVQUFNLFlBQVk7QUFBQSxNQUNoQjtBQUFBLFFBQ0UsT0FBTztBQUFBLFFBQ1AsTUFBTSxLQUFLO0FBQUEsUUFDWCxPQUFPLEtBQUssaUJBQ1IsS0FBSyxvQkFDTCxHQUFHLEtBQUssZ0JBQWdCLE1BQU0sSUFBSSxLQUFLLGtCQUFrQixNQUFNO0FBQUEsUUFDbkUsWUFDRSxLQUFLLE9BQU8sVUFDUixjQUNBLEtBQUssT0FBTyxVQUNaLGtCQUNBLEtBQUssT0FBTyxVQUNaLGdCQUNBO0FBQUEsTUFDUjtBQUFBLE1BQ0E7QUFBQSxRQUNFLE9BQU87QUFBQSxRQUNQLE1BQU0sS0FBSztBQUFBLFFBQ1gsT0FBTyxLQUFLLGdCQUFnQixLQUFLLG1CQUFtQjtBQUFBLFFBQ3BELFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQTtBQUFBLFFBQ0UsT0FBTztBQUFBLFFBQ1AsTUFBTSxLQUFLO0FBQUEsUUFDWCxPQUFPLEtBQUssY0FBYyxLQUFLLGlCQUFpQjtBQUFBLFFBQ2hELFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQTtBQUFBLFFBQ0UsT0FBTztBQUFBLFFBQ1AsTUFBTSxLQUFLO0FBQUEsUUFDWCxPQUFPLEtBQUssbUJBQW1CLEtBQUssa0JBQWtCO0FBQUEsUUFDdEQsWUFBWTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBRUEsa0JBQWMsWUFBWTtBQUcxQixVQUFNLE1BQU0sU0FBUyxjQUFjLEtBQUs7QUFDeEMsUUFBSSxZQUFZO0FBQ2hCLFFBQUksWUFBWSw0R0FBNEcsS0FBSyxnQkFBZ0I7QUFDakosa0JBQWMsWUFBWSxHQUFHO0FBRTdCLGVBQVcsUUFBUSxXQUFXO0FBQzVCLFlBQU0sT0FBTyxTQUFTLGNBQWMsS0FBSztBQUN6QyxXQUFLLFlBQVksWUFBWSxLQUFLLE9BQU8sV0FBVyxFQUFFO0FBQ3RELFlBQU0sV0FBVyxTQUFTLEtBQUssVUFBVSxHQUFHLFFBQVE7QUFDcEQsV0FBSyxZQUFZO0FBQUE7QUFBQSxnQkFFTCxLQUFLLEtBQUs7QUFBQSxnQkFDVixLQUFLLE9BQU8sa0JBQWEsU0FBUztBQUFBO0FBQUEsOEJBRXBCLEtBQUssS0FBSztBQUFBLFFBRWhDLEtBQUssT0FDRCx1RkFBdUYsS0FBSyxVQUFVLGlCQUFpQixRQUFRLGtCQUMvSCxFQUNOO0FBQUE7QUFFRixvQkFBYyxZQUFZLElBQUk7QUFBQSxJQUNoQztBQUVBLGtCQUFjLGlCQUE4QixZQUFZLEVBQUUsUUFBUSxDQUFDLE9BQU87QUFDeEUsU0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ2pDLGNBQU0sTUFBTSxHQUFHLFFBQVE7QUFDdkIsWUFBSSxJQUFLLGtCQUFpQixLQUFLLElBQUk7QUFBQSxNQUNyQyxDQUFDO0FBQUEsSUFDSCxDQUFDO0FBRUQsUUFBSSxLQUFLLFlBQVk7QUFDbkIsa0JBQVksY0FBYztBQUMxQixrQkFBWSxXQUFXO0FBQUEsSUFDekIsV0FBVyxXQUFXLEdBQUc7QUFDdkIsa0JBQVksY0FBYyx1QkFBdUIsT0FBTztBQUN4RCxrQkFBWSxXQUFXO0FBQUEsSUFDekIsT0FBTztBQUNMLGtCQUFZLGNBQWMsb0JBQW9CLE9BQU87QUFDckQsa0JBQVksV0FBVyxVQUFVO0FBQUEsSUFDbkM7QUFBQSxFQUNGO0FBRUEsV0FBUyxjQUFvQjtBQUMzQix3QkFBb0I7QUFDcEIseUJBQXFCO0FBQ3JCLHlCQUFxQjtBQUNyQix1QkFBbUI7QUFDbkIsa0JBQWM7QUFDZCxZQUFRLGNBQWMsUUFBUSxJQUFJLGFBQWE7QUFBQSxFQUNqRDtBQUVBLFdBQVMsMEJBQWdDO0FBQ3ZDLFVBQU0sT0FBTyxrQkFBa0I7QUFDL0IsVUFBTSxPQUFPLGtCQUFrQjtBQUMvQixRQUFJLEtBQUssWUFBWTtBQUNuQixzQkFBZ0IsSUFBSTtBQUNwQjtBQUFBLElBQ0Y7QUFDQSx5QkFBcUI7QUFDckIsMEJBQXNCO0FBQ3RCLG9CQUFnQixjQUFjLHFCQUFxQixLQUFLLElBQUk7QUFDNUQscUJBQWlCLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLHFCQUFpQixjQUFjO0FBRS9CLGtCQUFjLFlBQVk7QUFDMUIsZUFBVyxLQUFLLGlCQUFpQjtBQUMvQixZQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWSxRQUFRLEVBQUUsS0FBSyxvRUFBb0UsRUFBRSxJQUFJO0FBQ3pHLFVBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyw2QkFBcUIsRUFBRTtBQUN2QixnQkFBUSxPQUFPO0FBQ2Ysc0JBQWMsaUJBQWlCLGFBQWEsRUFBRSxRQUFRLENBQUMsTUFBTSxFQUFFLFVBQVUsT0FBTyxVQUFVLENBQUM7QUFDM0YsWUFBSSxVQUFVLElBQUksVUFBVTtBQUFBLE1BQzlCLENBQUM7QUFDRCxvQkFBYyxZQUFZLEdBQUc7QUFBQSxJQUMvQjtBQUVBLG1CQUFlLFlBQVk7QUFDM0IsZUFBVyxLQUFLLGVBQWU7QUFDN0IsWUFBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFVBQUksWUFBWTtBQUNoQixVQUFJLGNBQWMsRUFBRTtBQUNwQixVQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsOEJBQXNCLEVBQUU7QUFDeEIsZ0JBQVEsT0FBTztBQUNmLHVCQUFlLGlCQUFpQixhQUFhLEVBQUUsUUFBUSxDQUFDLE1BQU0sRUFBRSxVQUFVLE9BQU8sVUFBVSxDQUFDO0FBQzVGLFlBQUksVUFBVSxJQUFJLFVBQVU7QUFBQSxNQUM5QixDQUFDO0FBQ0QscUJBQWUsWUFBWSxHQUFHO0FBQUEsSUFDaEM7QUFFQSxrQkFBYyxVQUFVLE9BQU8sUUFBUTtBQUFBLEVBQ3pDO0FBRUEsV0FBUyx1QkFBNkI7QUFDcEMsVUFBTSxPQUFPLGtCQUFrQjtBQUMvQixVQUFNLE9BQU8sa0JBQWtCO0FBQy9CLFFBQUksQ0FBQyxzQkFBc0IsQ0FBQyxxQkFBcUI7QUFDL0MsdUJBQWlCLGNBQWM7QUFDL0IsdUJBQWlCLFVBQVUsT0FBTyxRQUFRO0FBQzFDLGNBQVEsT0FBTztBQUNmO0FBQUEsSUFDRjtBQUVBLFVBQU0sU0FBUyx1QkFBdUIsS0FBSztBQUMzQyxVQUFNLFVBQVUsd0JBQXdCLEtBQUs7QUFFN0MsUUFBSSxVQUFVLFNBQVM7QUFDckIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssU0FBUztBQUNkLFVBQUksS0FBSyxPQUFPLFNBQVM7QUFDdkIsYUFBSyxlQUFlO0FBQUEsTUFDdEI7QUFDQSxjQUFRLE9BQU87QUFDZixvQkFBYyxVQUFVLElBQUksUUFBUTtBQUNwQyxzQkFBZ0I7QUFDaEIsa0JBQVk7QUFDWixzQkFBZ0IsSUFBSTtBQUFBLElBQ3RCLE9BQU87QUFDTCxjQUFRLE9BQU87QUFDZixZQUFNLFFBQWtCLENBQUM7QUFDekIsVUFBSSxDQUFDLFFBQVE7QUFDWCxjQUFNLEtBQUsseUNBQXlDLEtBQUssaUJBQWlCLEtBQUssS0FBSyxZQUFZLFFBQVEsQ0FBQyxDQUFDLGFBQVU7QUFBQSxNQUN0SDtBQUNBLFVBQUksQ0FBQyxTQUFTO0FBQ1osY0FBTSxLQUFLLDBDQUEwQyxLQUFLLGVBQWUsRUFBRTtBQUFBLE1BQzdFO0FBQ0EsdUJBQWlCLGNBQWMsY0FBYyxNQUFNLEtBQUssR0FBRyxDQUFDO0FBQzVELHVCQUFpQixVQUFVLE9BQU8sUUFBUTtBQUFBLElBQzVDO0FBQUEsRUFDRjtBQUVBLFdBQVMsZ0JBQWdCLE1BQTBCO0FBQ2pELFVBQU0sYUFBYSxjQUFjLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLFlBQVksR0FBRyxTQUFTO0FBQ25GLFVBQU0sVUFBVSx3QkFBd0IsTUFBTSxVQUFVO0FBRXhELGdCQUFZLGNBQWMsVUFDdEIsdUNBQ0EsOEJBQThCLEtBQUssSUFBSTtBQUMzQyxjQUFVLE1BQU0sS0FBSztBQUNyQixnQkFBWSxjQUFjLEtBQUs7QUFDL0IsaUJBQWEsY0FBYyxpQkFBaUIsV0FBVyxZQUFZLENBQUM7QUFDcEUsY0FBVSxjQUFjLEtBQUs7QUFDN0IsZ0JBQVksY0FBYyxLQUFLO0FBQy9CLG1CQUFlLFlBQVkseUNBQXlDLEtBQUssaUJBQWlCO0FBRTFGLFVBQU0sZUFBZSxVQUFVLEtBQUssQ0FBQyxNQUFNLENBQUMsS0FBSyxTQUFTLEVBQUUsRUFBRSxHQUFHLFVBQVU7QUFDM0Usa0JBQWMsY0FBYyxlQUN4QixpQkFBaUIsYUFBYSxJQUFJLEtBQ2xDO0FBRUosZ0JBQVksVUFBVSxPQUFPLFFBQVE7QUFBQSxFQUN2QztBQUVBLFdBQVMsb0JBQTBCO0FBQ2pDLG1CQUFlLFlBQVk7QUFDM0IsZUFBVyxRQUFRLGVBQWU7QUFDaEMsWUFBTSxNQUFNLFNBQVMsY0FBYyxLQUFLO0FBQ3hDLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFBQSxZQUNSLEtBQUssSUFBSTtBQUFBLHFEQUNnQyxLQUFLLFVBQVU7QUFBQSxtRkFDZSxLQUFLLFNBQVM7QUFBQTtBQUU3RixxQkFBZSxZQUFZLEdBQUc7QUFBQSxJQUNoQztBQUNBLGtCQUFjLFVBQVUsT0FBTyxRQUFRO0FBQUEsRUFDekM7QUFHQSxXQUFTLGlCQUF1QjtBQUM5QixVQUFNLE1BQU0sS0FBSyxJQUFJLE9BQU8sb0JBQW9CLEdBQUcsQ0FBQztBQUNwRCxVQUFNLEtBQUssT0FBTztBQUNsQixVQUFNLEtBQUssT0FBTztBQUNsQixRQUFJLFNBQVMsVUFBVSxLQUFLLE1BQU0sS0FBSyxHQUFHLEtBQUssU0FBUyxXQUFXLEtBQUssTUFBTSxLQUFLLEdBQUcsR0FBRztBQUN2RixlQUFTLFFBQVEsS0FBSyxNQUFNLEtBQUssR0FBRztBQUNwQyxlQUFTLFNBQVMsS0FBSyxNQUFNLEtBQUssR0FBRztBQUFBLElBQ3ZDO0FBRUEsVUFBTSxPQUFPLFlBQVksc0JBQXNCO0FBQy9DLFFBQUksS0FBSyxRQUFRLEtBQUssS0FBSyxTQUFTLEdBQUc7QUFDckMsWUFBTSxLQUFLLEtBQUssTUFBTSxLQUFLLFFBQVEsR0FBRztBQUN0QyxZQUFNLEtBQUssS0FBSyxNQUFNLEtBQUssU0FBUyxHQUFHO0FBQ3ZDLFVBQUksWUFBWSxVQUFVLE1BQU0sWUFBWSxXQUFXLElBQUk7QUFDekQsb0JBQVksUUFBUTtBQUNwQixvQkFBWSxTQUFTO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLFdBQVMseUJBQStCO0FBQ3RDLFVBQU0sTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBQ3BELFVBQU0sSUFBSSxTQUFTLFFBQVE7QUFDM0IsVUFBTSxJQUFJLFNBQVMsU0FBUztBQUM1QixVQUFNLGFBQWEsS0FBSyxHQUFHLEdBQUcsS0FBSyxHQUFHLENBQUM7QUFFdkMsVUFBTSxPQUFPLE9BQU8sTUFBTTtBQUMxQixRQUFJLFFBQVEsS0FBSyxZQUFZLEtBQUssZUFBZSxHQUFHO0FBRWxELFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxLQUFLLGNBQWMsSUFBSSxLQUFLLGFBQWE7QUFDcEUsWUFBTSxLQUFLLEtBQUssZUFBZTtBQUMvQixZQUFNLEtBQUssS0FBSyxnQkFBZ0I7QUFDaEMsWUFBTSxVQUFVLE9BQU8sSUFBSSxNQUFNLE1BQU0sSUFBSSxNQUFNLEtBQUssSUFBSSxFQUFFO0FBQUEsSUFDOUQsT0FBTztBQUNMLFlBQU0sWUFBWTtBQUNsQixZQUFNLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLElBQzNCO0FBR0EsVUFBTSxZQUFZLE9BQU8sT0FBTyxLQUFLLElBQUksVUFBVSxHQUFHO0FBQ3RELFVBQU0sV0FBVyxNQUFNLHFCQUFxQixJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSSxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksR0FBRyxDQUFDLElBQUksR0FBRztBQUMxRyxhQUFTLGFBQWEsR0FBRyx1QkFBdUIsU0FBUyxHQUFHO0FBQzVELGFBQVMsYUFBYSxHQUFHLGtCQUFrQjtBQUMzQyxVQUFNLFlBQVk7QUFDbEIsVUFBTSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFHekIsZUFBVyxLQUFLLFdBQVc7QUFDekIsWUFBTSxNQUFNLEVBQUUsSUFBSSxVQUFVLEVBQUUsTUFBTSxJQUFJLEtBQUs7QUFDN0MsWUFBTSxNQUFNLEVBQUUsSUFBSSxVQUFVLEVBQUUsTUFBTSxJQUFJLEtBQUs7QUFDN0MsWUFBTSxRQUFRLE9BQU8sT0FBTyxLQUFLLElBQUksVUFBVSxJQUFJLEVBQUUsS0FBSztBQUMxRCxZQUFNLFlBQVksdUJBQXVCLE1BQU0sUUFBUSxDQUFDLENBQUM7QUFDekQsWUFBTSxVQUFVO0FBQ2hCLFlBQU0sSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUUsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzNDLFlBQU0sS0FBSztBQUFBLElBQ2I7QUFBQSxFQUNGO0FBRUEsV0FBUyxvQkFBMEI7QUFDakMsUUFBSSxXQUFXLFVBQVc7QUFDMUIsVUFBTSxPQUFPLFlBQVksc0JBQXNCO0FBQy9DLFFBQUksS0FBSyxTQUFTLEtBQUssS0FBSyxVQUFVLEVBQUc7QUFFekMsVUFBTSxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDcEQsVUFBTSxJQUFJLEtBQUs7QUFDZixVQUFNLElBQUksS0FBSztBQUNmLGFBQVMsYUFBYSxLQUFLLEdBQUcsR0FBRyxLQUFLLEdBQUcsQ0FBQztBQUMxQyxhQUFTLFVBQVUsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUU3QixVQUFNLE9BQU8sa0JBQWtCO0FBQy9CLFVBQU0sT0FBTyxrQkFBa0I7QUFDL0IsVUFBTSxVQUFVLE9BQU8sUUFBUSxLQUFLLEVBQUUsRUFBRTtBQUN4QyxVQUFNLFVBQVUsT0FBTyxRQUFRLEtBQUssRUFBRSxFQUFFO0FBRXhDLFFBQUksZUFBZSxjQUFjO0FBQy9CLHVCQUFpQixVQUFVLEdBQUcsR0FBRyxTQUFTLE1BQU0sTUFBTSxZQUFZLE9BQU87QUFBQSxJQUMzRSxXQUFXLGVBQWUsYUFBYTtBQUNyQyxzQkFBZ0IsVUFBVSxHQUFHLEdBQUcsU0FBUyxNQUFNLE1BQU0sVUFBVSxPQUFPO0FBQUEsSUFDeEUsV0FBVyxlQUFlLFdBQVc7QUFDbkMsb0JBQWMsVUFBVSxHQUFHLEdBQUcsU0FBUyxNQUFNLE1BQU0sV0FBVyxPQUFPO0FBQUEsSUFDdkUsV0FBVyxlQUFlLGdCQUFnQjtBQUN4Qyx5QkFBbUIsVUFBVSxHQUFHLEdBQUcsU0FBUyxNQUFNLE1BQU0sV0FBVyxPQUFPO0FBQUEsSUFDNUU7QUFBQSxFQUNGO0FBRUEsV0FBUyxlQUFlLElBQWtCO0FBQ3hDLFFBQUksT0FBUTtBQUNaLGVBQVc7QUFDWCxRQUFJLFdBQVcsVUFBVztBQUUxQixVQUFNLE9BQU8sa0JBQWtCO0FBQy9CLFVBQU0sT0FBTyxrQkFBa0I7QUFFL0IsUUFBSSxlQUFlLGNBQWM7QUFDL0IsdUJBQWlCLFlBQVksRUFBRTtBQUFBLElBQ2pDLFdBQVcsZUFBZSxhQUFhO0FBQ3JDO0FBQUEsUUFDRTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsTUFBTSxRQUFRLFFBQVE7QUFBQSxRQUN0QixNQUFNO0FBQ0osZUFBSyxnQkFBZ0I7QUFDckIsZUFBSyxTQUFTO0FBQ2Qsa0JBQVEsS0FBSztBQUNiLDBCQUFnQjtBQUNoQixzQkFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRixXQUFXLGVBQWUsV0FBVztBQUNuQyxvQkFBYyxXQUFXLElBQUksTUFBTSxNQUFNLE1BQU07QUFDN0MsYUFBSyxjQUFjO0FBQ25CLGFBQUssU0FBUztBQUNkLGdCQUFRLEtBQUs7QUFDYix3QkFBZ0I7QUFDaEIsb0JBQVk7QUFBQSxNQUNkLENBQUM7QUFBQSxJQUNILFdBQVcsZUFBZSxnQkFBZ0I7QUFDeEMseUJBQW1CLFdBQVcsRUFBRTtBQUFBLElBQ2xDO0FBQUEsRUFDRjtBQUVBLFdBQVMsVUFBVSxJQUFrQjtBQUNuQyxRQUFJLENBQUMsWUFBYSxlQUFjO0FBQ2hDLFVBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksT0FBUSxLQUFLLGVBQWUsR0FBSSxDQUFDO0FBQ3BFLGtCQUFjO0FBRWQsbUJBQWU7QUFDZixtQkFBZSxFQUFFO0FBQ2pCLDJCQUF1QjtBQUN2QixzQkFBa0I7QUFDbEIscUJBQWlCO0FBQ2pCLDBCQUFzQixTQUFTO0FBQUEsRUFDakM7QUFHQSxXQUFTLHNCQUFzQixJQUFrRTtBQUMvRixVQUFNLE9BQU8sWUFBWSxzQkFBc0I7QUFDL0MsV0FBTztBQUFBLE1BQ0wsR0FBRyxHQUFHLFVBQVUsS0FBSztBQUFBLE1BQ3JCLEdBQUcsR0FBRyxVQUFVLEtBQUs7QUFBQSxNQUNyQixHQUFHLEtBQUs7QUFBQSxNQUNSLEdBQUcsS0FBSztBQUFBLElBQ1Y7QUFBQSxFQUNGO0FBRUEsY0FBWSxpQkFBaUIsZUFBZSxDQUFDLE9BQU87QUFDbEQsUUFBSSxXQUFXLFVBQVc7QUFDMUIsZ0JBQVksa0JBQWtCLEdBQUcsU0FBUztBQUMxQyxVQUFNLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxJQUFJLHNCQUFzQixFQUFFO0FBQy9DLFFBQUksZUFBZSxjQUFjO0FBQy9CLGtDQUE0QixZQUFZLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxJQUNwRCxXQUFXLGVBQWUsYUFBYTtBQUNyQyw4QkFBd0IsVUFBVSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsSUFDOUMsV0FBVyxlQUFlLFdBQVc7QUFDbkM7QUFBQSxRQUNFO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLE1BQU07QUFDSixjQUFJLGFBQWEsU0FBUyxHQUFHO0FBQzNCLG9CQUFRLE9BQU87QUFDZiwrQkFBbUI7QUFBQSxVQUNyQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLE1BQU07QUFDSixjQUFJLGdCQUFnQixTQUFTLEdBQUc7QUFDOUIsb0JBQVEsUUFBUTtBQUNoQiwrQkFBbUI7QUFBQSxVQUNyQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0YsQ0FBQztBQUVELGNBQVksaUJBQWlCLGVBQWUsQ0FBQyxPQUFPO0FBQ2xELFFBQUksV0FBVyxVQUFXO0FBQzFCLFVBQU0sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLElBQUksc0JBQXNCLEVBQUU7QUFDL0MsUUFBSSxlQUFlLGNBQWM7QUFDL0Isa0NBQTRCLFlBQVksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLElBQ3BELFdBQVcsZUFBZSxhQUFhO0FBQ3JDLDhCQUF3QixVQUFVLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxJQUM5QztBQUFBLEVBQ0YsQ0FBQztBQUVELGNBQVksaUJBQWlCLGFBQWEsQ0FBQyxPQUFPO0FBQ2hELFFBQUksV0FBVyxVQUFXO0FBQzFCLFVBQU0sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLElBQUksc0JBQXNCLEVBQUU7QUFDL0MsVUFBTSxPQUFPLGtCQUFrQjtBQUMvQixVQUFNLE9BQU8sa0JBQWtCO0FBQy9CLFFBQUksZUFBZSxjQUFjO0FBQy9CLGdDQUEwQixZQUFZLEdBQUcsR0FBRyxHQUFHLEdBQUcsTUFBTSxNQUFNLENBQUMsYUFBYTtBQUMxRSxZQUFJLENBQUMsS0FBSyxnQkFBZ0IsU0FBUyxRQUFRLEdBQUc7QUFDNUMsZUFBSyxnQkFBZ0IsS0FBSyxRQUFRO0FBQ2xDLGVBQUssU0FBUztBQUNkLGtCQUFRLEtBQUs7QUFDYixjQUFJLEtBQUssZ0JBQWdCLFVBQVUsS0FBSyxrQkFBa0IsUUFBUTtBQUNoRSxpQkFBSyxpQkFBaUI7QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFNBQVMsS0FBSyxrQkFBa0IsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLFFBQVE7QUFDbkUsY0FBSSxRQUFRLFlBQVk7QUFDdEIsNkJBQWlCLE9BQU8sVUFBVTtBQUFBLFVBQ3BDO0FBQ0EsMEJBQWdCO0FBQ2hCLHNCQUFZO0FBQUEsUUFDZDtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0gsV0FBVyxlQUFlLGFBQWE7QUFDckMsNEJBQXNCLFFBQVE7QUFBQSxJQUNoQztBQUFBLEVBQ0YsQ0FBQztBQUdELFdBQVMsWUFBa0I7QUFDekIsc0JBQWtCO0FBQ2xCLFlBQVEsT0FBTztBQUNmLGFBQVM7QUFDVCxpQkFBYSxVQUFVLElBQUksUUFBUTtBQUNuQyxhQUFTLFVBQVUsT0FBTyxRQUFRO0FBQ2xDLHNDQUFrQztBQUNsQyxnQkFBWTtBQUNaLG1CQUFlO0FBQUEsRUFDakI7QUFFQSxXQUFTLGlCQUFpQixTQUFTLFNBQVM7QUFFNUMsaUJBQWUsaUJBQW9DLFdBQVcsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUMvRSxRQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsWUFBTSxPQUFPLElBQUksUUFBUTtBQUN6QixVQUFJLEtBQU0sU0FBUSxJQUFJO0FBQUEsSUFDeEIsQ0FBQztBQUFBLEVBQ0gsQ0FBQztBQUVELGFBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUN6QyxTQUFLLGVBQWU7QUFDcEIsWUFBUSxPQUFPO0FBQ2Ysb0JBQWdCO0FBQ2hCLGdCQUFZO0FBQUEsRUFDZCxDQUFDO0FBRUQsY0FBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQzFDLFlBQVEsT0FBTztBQUNmLHNCQUFrQjtBQUFBLEVBQ3BCLENBQUM7QUFDRCxtQkFBaUIsaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxZQUFRLE9BQU87QUFDZixrQkFBYyxVQUFVLElBQUksUUFBUTtBQUFBLEVBQ3RDLENBQUM7QUFFRCxVQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDdEMsZUFBVztBQUNYLFlBQVEsY0FBYyxRQUFRLElBQUksYUFBYTtBQUFBLEVBQ2pELENBQUM7QUFFRCxlQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsWUFBUSxPQUFPO0FBQ2YsaUJBQWEsVUFBVSxJQUFJLFFBQVE7QUFBQSxFQUNyQyxDQUFDO0FBRUQsY0FBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQzFDLFlBQVEsT0FBTztBQUNmLDRCQUF3QjtBQUFBLEVBQzFCLENBQUM7QUFDRCxvQkFBa0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxZQUFRLE9BQU87QUFDZixrQkFBYyxVQUFVLElBQUksUUFBUTtBQUFBLEVBQ3RDLENBQUM7QUFDRCxvQkFBa0IsaUJBQWlCLFNBQVMsb0JBQW9CO0FBRWhFLGlCQUFlLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsWUFBUSxPQUFPO0FBQ2YsZ0JBQVksVUFBVSxJQUFJLFFBQVE7QUFBQSxFQUNwQyxDQUFDO0FBQ0QsZ0JBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxZQUFRLE9BQU87QUFDZixnQkFBWSxVQUFVLElBQUksUUFBUTtBQUNsQyxVQUFNLGVBQWUsVUFBVSxLQUFLLENBQUMsTUFBTSxDQUFDLEtBQUssU0FBUyxFQUFFLEVBQUUsR0FBRyxVQUFVO0FBQzNFLFFBQUksY0FBYztBQUNoQixxQkFBZSxhQUFhLEVBQUU7QUFDOUIsY0FBUSxhQUFhLG9CQUFvQixhQUFhO0FBQ3RELHdCQUFrQixVQUFVLElBQUksUUFBUTtBQUN4QyxvQkFBYyxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQ3pDO0FBQUEsRUFDRixDQUFDO0FBR0Qsb0JBQWtCLGlCQUFpQixTQUFTLE1BQU07QUFDaEQsWUFBUSxPQUFPO0FBQ2YsWUFBUSxhQUFhLG9CQUFvQixhQUFhO0FBQ3RELHNCQUFrQixVQUFVLElBQUksUUFBUTtBQUN4QyxrQkFBYyxVQUFVLE9BQU8sUUFBUTtBQUN2QyxtQkFBZTtBQUFBLEVBQ2pCLENBQUM7QUFDRCxnQkFBYyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLFlBQVEsT0FBTztBQUNmLFlBQVEsYUFBYSxvQkFBb0IsU0FBUztBQUNsRCxrQkFBYyxVQUFVLElBQUksUUFBUTtBQUNwQyxzQkFBa0IsVUFBVSxPQUFPLFFBQVE7QUFBQSxFQUM3QyxDQUFDO0FBR0QsU0FBTyxpQkFBaUIsV0FBVyxDQUFDLE9BQU87QUFDekMsUUFBSSxXQUFXLFlBQVksR0FBRyxRQUFRLFdBQVcsR0FBRyxRQUFRLE1BQU07QUFDaEUsU0FBRyxlQUFlO0FBQ2xCLGdCQUFVO0FBQ1Y7QUFBQSxJQUNGO0FBQ0EsUUFBSSxHQUFHLFFBQVEsVUFBVTtBQUN2QixtQkFBYSxVQUFVLElBQUksUUFBUTtBQUNuQyxvQkFBYyxVQUFVLElBQUksUUFBUTtBQUNwQyxrQkFBWSxVQUFVLElBQUksUUFBUTtBQUNsQyxvQkFBYyxVQUFVLElBQUksUUFBUTtBQUFBLElBQ3RDO0FBQ0EsUUFBSSxXQUFXLGFBQWEsYUFBYSxVQUFVLFNBQVMsUUFBUSxLQUFLLGNBQWMsVUFBVSxTQUFTLFFBQVEsR0FBRztBQUNuSCxVQUFJLEdBQUcsUUFBUSxJQUFLLFNBQVEsWUFBWTtBQUN4QyxVQUFJLEdBQUcsUUFBUSxJQUFLLFNBQVEsV0FBVztBQUN2QyxVQUFJLEdBQUcsUUFBUSxJQUFLLFNBQVEsU0FBUztBQUNyQyxVQUFJLEdBQUcsUUFBUSxJQUFLLFNBQVEsY0FBYztBQUFBLElBQzVDO0FBQUEsRUFDRixDQUFDO0FBRUQsU0FBTyxpQkFBaUIsVUFBVSxjQUFjO0FBR2hELFdBQVMsbUJBQXlCO0FBQ2hDLFVBQU0sT0FBTyxrQkFBa0I7QUFDL0IsVUFBTSxNQUFNLGdCQUFnQixLQUFLLGtCQUFrQixZQUFZLE1BQU0sS0FBSyxZQUFZO0FBQ3RGLFFBQUksQ0FBQyxPQUFPLEtBQU07QUFDbEIsV0FBTyxLQUFLLFFBQVE7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsT0FBTyxLQUFLO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxRQUFRLEVBQUUsR0FBRyxLQUFLLE1BQU0sV0FBVyxPQUFPLEdBQUcsR0FBRyxHQUFHLEtBQUssTUFBTSxXQUFXLE9BQU8sR0FBRyxFQUFFO0FBQUEsTUFDckYsWUFBWSxLQUFLO0FBQUEsTUFDakI7QUFBQSxNQUNBLGdCQUFnQix3QkFBd0I7QUFBQSxNQUN4QyxlQUFlLGNBQWMsSUFBSTtBQUFBLE1BQ2pDLGNBQWMsTUFBTSxJQUFJLFlBQVk7QUFBQSxJQUN0QztBQUFBLEVBQ0Y7QUFFQSxTQUFPLE9BQU87QUFBQSxJQUNaLE9BQU87QUFBQSxNQUNMLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDckIsWUFBWSxVQUFVLENBQUMsRUFBRTtBQUFBLE1BQ3pCLFlBQVk7QUFBQSxNQUNaLGdCQUFnQjtBQUFBLE1BQ2hCLGVBQWU7QUFBQSxNQUNmLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsSUFBSSxTQUFpQjtBQUNuQixZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFdBQVcsSUFBSSxHQUFHLENBQUM7QUFDeEQsWUFBTSxLQUFLLFVBQVU7QUFDckIsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsdUJBQWUsRUFBRTtBQUFBLE1BQ25CO0FBQ0EsNkJBQXVCO0FBQ3ZCLHdCQUFrQjtBQUNsQix1QkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0EsUUFBUTtBQUNOLGVBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxTQUFTO0FBQ1AsZUFBUztBQUFBLElBQ1g7QUFBQSxJQUNBLGVBQWUsSUFBWTtBQUN6QixxQkFBZSxFQUFFO0FBQUEsSUFDbkI7QUFBQSxJQUNBLFFBQVEsTUFBYztBQUNwQixjQUFRLElBQUk7QUFBQSxJQUNkO0FBQUEsSUFDQSx5QkFBeUI7QUFDdkIsWUFBTSxPQUFPLGtCQUFrQjtBQUMvQixZQUFNLE9BQU8sa0JBQWtCO0FBQy9CLFdBQUssa0JBQWtCLEtBQUssa0JBQWtCLElBQUksQ0FBQyxNQUFNLEVBQUUsRUFBRTtBQUM3RCxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxtQkFBbUI7QUFDeEIsa0JBQVk7QUFDWix1QkFBaUI7QUFBQSxJQUNuQjtBQUFBLEVBQ0Y7QUFHQSxpQkFBZSxPQUFzQjtBQUNuQyxjQUFVLFFBQVEsaUNBQWlDO0FBQ25ELGVBQVcsS0FBSyxXQUFXO0FBQ3pCLGdCQUFVLFFBQVEsRUFBRSxFQUFFLElBQUksRUFBRSxVQUFVO0FBQ3RDLGdCQUFVLFFBQVEsRUFBRSxFQUFFLElBQUksRUFBRSxlQUFlO0FBQUEsSUFDN0M7QUFFQSxTQUFLLFVBQVU7QUFDZixVQUFNQyxVQUFTLE1BQU0sVUFBNEIsVUFBVSxJQUFJO0FBQy9ELFdBQU8sWUFBWUEsT0FBTTtBQUV6QixRQUFJLHdCQUF3QixJQUFJLEdBQUc7QUFDakMsZUFBUyxjQUFjLDJCQUEyQix3QkFBd0IsQ0FBQyxJQUFJLFVBQVUsTUFBTTtBQUFBLElBQ2pHO0FBRUEscUJBQWlCLE9BQU8sRUFBRSxDQUFDLFFBQVEsR0FBRyxLQUFLLElBQUksRUFBRSxZQUFZLEtBQU0sQ0FBQztBQUVwRSxVQUFNLFNBQVMsTUFBTTtBQUNyQixtQkFBZTtBQUNmLGdCQUFZO0FBQ1oscUJBQWlCO0FBQ2pCLDBCQUFzQixTQUFTO0FBQUEsRUFDakM7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImxvYWRlZCIsICJhY3RpdmVUb29sIiwgImxvYWRlZCJdCn0K
